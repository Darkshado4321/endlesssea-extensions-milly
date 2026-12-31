#!/usr/bin/env python3
"""Construit le canal « Milly » publiable à partir du bundle Drive.

Corrections appliquées :

1. `apkUrl` : le gabarit `TON-COMPTE` est remplacé par la vraie base raw.
2. Identifiants : préfixe `dev.endlesssea.milly.` pour ne pas entrer en
   collision avec les 33 extensions homonymes du dépôt officiel (l'application
   indexe par identifiant : deux dépôts avec le même id = conflit).
3. `nsfw` : classification réelle via `tools/nsfw_rules.json`. Le bundle Drive
   marquait 453/482 sources « 18+ », y compris des sites généralistes comme
   123Movies — ces sources disparaissaient du catalogue dès que le filtre
   adulte était désactivé dans l'application.
4. Descriptions : plus de « Vidéos pour adultes » recopié partout ; texte
   neutre dérivé du nom, des types et de la langue.
5. Icônes : `icons/<slug>.png` du dépôt quand elles existent, sinon favicon.
6. Index : `version`, `channel: EXPERIMENTAL`, `verifiedAt`, tailles et
   SHA-256 recalculés après chaque modification de script.
7. README, rapport d'intégration et workflow de validation régénérés.

Usage :
    python3 tools/build_channel.py \
        --src . --out ../../out/endlesssea-extensions-milly \
        --raw-base https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main \
        --probe ../../audit/verification-live.json
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
from datetime import date
from pathlib import Path

TYPES_FR = {
    "MOVIE": "films",
    "SERIES": "séries",
    "ANIME": "anime",
    "LIVE": "direct",
    "OTHER": "contenus",
    "MUSIC": "musique",
}
TYPES_EN = {
    "MOVIE": "movies",
    "SERIES": "series",
    "ANIME": "anime",
    "LIVE": "live",
    "OTHER": "content",
    "MUSIC": "music",
}
LANG_FR = {"fr": "français", "en": "anglais", "ja": "japonais", "es": "espagnol"}
LANG_EN = {"fr": "French", "en": "English", "ja": "Japanese", "es": "Spanish"}


def load_nsfw_rules(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def host_of(url: str) -> str:
    return re.sub(r"^https?://", "", str(url or "")).split("/")[0].lower()


def classify_nsfw(name: str, source_url: str, ext_id: str, rules: dict) -> bool:
    override = rules.get("manual_overrides", {}).get(ext_id)
    if isinstance(override, bool):
        return override
    host = host_of(source_url)
    host_bare = host[4:] if host.startswith("www.") else host
    for adult in rules["adult_hosts"]:
        adult_norm = adult[4:] if adult.startswith("www.") else adult
        if host_bare == adult_norm or host_bare.endswith("." + adult_norm):
            return True
    haystack = (host + " " + name).lower()
    for token in rules["safe_tokens"]:
        if token in haystack:
            return False
    for token in rules["adult_tokens"]:
        if token in haystack:
            return True
    return False


def described(entry: dict) -> dict:
    types = entry["types"]
    fr_types = " et ".join(TYPES_FR.get(t, t.lower()) for t in types) or "contenus"
    en_types = " and ".join(TYPES_EN.get(t, t.lower()) for t in types) or "content"
    lang = entry["languages"][0] if entry["languages"] else "en"
    fr_lang = LANG_FR.get(lang, lang)
    en_lang = LANG_EN.get(lang, lang)
    if entry["nsfw"]:
        fr = f"{entry['name']} — catalogue {fr_types} pour adultes (18+), en {fr_lang}."
        en = f"{entry['name']} — adult {en_types} catalogue (18+), in {en_lang}."
    else:
        fr = f"{entry['name']} — catalogue {fr_types} en {fr_lang}, catalogue et recherche propres au site."
        en = f"{entry['name']} — {en_lang} {en_types} catalogue, with the site's own catalogue and search."
    return {"fr": fr, "en": en}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=".")
    ap.add_argument("--out", required=True)
    ap.add_argument("--raw-base", required=True)
    ap.add_argument("--probe", default="")
    ap.add_argument("--official", default="",
                    help="index.json du dépôt officiel, pour signaler les doublons")
    ap.add_argument("--include-official", default="",
                    help="ajoute les extensions officielles à cet index (un seul dépôt à installer)")
    args = ap.parse_args()

    src = Path(args.src)
    out = Path(args.out)
    raw = args.raw_base.rstrip("/")
    rules = load_nsfw_rules(src / "tools" / "nsfw_rules.json")
    official_ids: set[str] = set()
    if args.official and Path(args.official).is_file():
        official = json.loads(Path(args.official).read_text(encoding="utf-8"))
        official_ids = {e["id"] for e in official.get("extensions", [])}

    source_index = json.loads((src / "index.json").read_text(encoding="utf-8"))
    probe = {}
    if args.probe and Path(args.probe).is_file():
        payload = json.loads(Path(args.probe).read_text(encoding="utf-8"))
        probe = {r["slug"]: r for r in payload.get("results", [])}

    if out.exists():
        shutil.rmtree(out)
    for sub in ("dist", "icons", "docs", "tools", ".github/workflows"):
        (out / sub).mkdir(parents=True, exist_ok=True)

    entries = []
    stats = {"renamed": 0, "nsfw_flipped_to_false": 0, "nsfw_flipped_to_true": 0, "written": 0,
             "pack_types_fixed": 0, "source_url_https": 0}

    # Doublons de site : deux entrées pour la MÊME adresse source. L'utilisateur
    # voit deux fois le même catalogue dans l'application ; on n'en garde qu'une
    # (celle qui rend un catalogue, vérifiée en direct).
    excl_file = src / "tools" / "exclude-slugs.json"
    exclus = set()
    if excl_file.is_file():
        exclus = set(json.loads(excl_file.read_text(encoding="utf-8")).get("slugs", []))
    stats["excluded"] = 0

    for old in source_index["extensions"]:
        slug = old["apkUrl"].rsplit("/", 1)[-1].removesuffix(".js")
        if slug in exclus:
            stats["excluded"] += 1
            continue
        src_file = src / "dist" / f"{slug}.js"
        if not src_file.is_file():
            raise SystemExit(f"script absent : {src_file}")

        old_id = old["id"]
        new_id = "dev.endlesssea.milly." + old_id.split("dev.endlesssea.", 1)[-1]
        text = src_file.read_text(encoding="utf-8")
        if old_id != new_id:
            text = text.replace(old_id, new_id)
            stats["renamed"] += 1

        manifest = None
        m = re.search(r"^//\s*@manifest\s+(\{.*\})$", text, re.MULTILINE)
        if m:
            manifest = json.loads(m.group(1))

        nsfw = classify_nsfw(old["name"], old.get("sourceUrl", ""), new_id, rules)
        if old.get("nsfw") and not nsfw:
            stats["nsfw_flipped_to_false"] += 1
        elif nsfw and not old.get("nsfw"):
            stats["nsfw_flipped_to_true"] += 1

        # Réécrit le manifeste embarqué pour qu'il corresponde à l'index.
        if manifest is not None:
            manifest["id"] = new_id
            manifest["nsfw"] = nsfw
            if old["types"]:
                manifest["description"] = described({"name": old["name"], "types": old["types"],
                                                     "languages": old["languages"], "nsfw": nsfw})
            icon_local = out / "icons" / f"{slug}.png"
            src_icon = src / "icons" / f"{slug}.png"
            if src_icon.is_file():
                shutil.copy2(src_icon, icon_local)
                manifest["iconUrl"] = f"{raw}/icons/{slug}.png"
            else:
                manifest["iconUrl"] = old.get("iconUrl", "")
            text = re.sub(
                r"^//\s*@manifest\s+\{.*\}$",
                "// @manifest " + json.dumps(manifest, ensure_ascii=False, separators=(",", ":")),
                text,
                count=1,
                flags=re.MULTILINE,
            )

        target = out / "dist" / f"{slug}.js"
        target.write_text(text, encoding="utf-8")
        payload_bytes = text.encode("utf-8")
        stats["written"] += 1

        src_icon = src / "icons" / f"{slug}.png"
        if src_icon.is_file():
            icon_url = f"{raw}/icons/{slug}.png"
        else:
            icon_url = old.get("iconUrl", "")

        entry = dict(old)
        entry["id"] = new_id
        # Le nom affiché reste celui du site : c'est ce que l'utilisateur
        # cherche. Le canal se distingue par son titre, pas par 481 suffixes.
        entry["name"] = old["name"]
        entry["apkUrl"] = f"{raw}/dist/{slug}.js"
        # Le manifeste du script est la SEULE source de vérité pour la version.
        # L'index source portait encore 1 / « 0.1.0 » sur des scripts réparés
        # (movix, adkami, le pack) : l'application compare `version` pour
        # décider d'une mise à jour, donc un correctif publié sous le même
        # numéro n'arrivait jamais sur l'appareil.
        if manifest is not None:
            for field in ("version", "versionName", "apiVersion", "minAppVersion"):
                if manifest.get(field) is not None:
                    entry[field] = manifest[field]
            if manifest.get("languages"):
                entry["languages"] = manifest["languages"]
            if manifest.get("types"):
                entry["types"] = manifest["types"]
        # Le pack d'extracteurs n'est pas une source : `types` vide comme dans le
        # dépôt officiel, sinon le validateur et le catalogue le traitent comme un
        # site de streaming sans catalogue.
        if any(str(t).upper() == "PACK" for t in entry.get("types", [])):
            entry["types"] = []
            stats["pack_types_fixed"] = stats.get("pack_types_fixed", 0) + 1
        if not str(entry.get("sourceUrl", "")).startswith("https://"):
            entry["sourceUrl"] = re.sub(r"^http://", "https://", str(entry.get("sourceUrl", "")))
            stats["source_url_https"] = stats.get("source_url_https", 0) + 1
        entry["sha256"] = hashlib.sha256(payload_bytes).hexdigest()
        entry["size"] = len(payload_bytes)
        entry["nsfw"] = nsfw
        entry["iconUrl"] = icon_url
        if entry["types"]:
            entry["description"] = described({"name": old["name"], "types": old["types"],
                                              "languages": old["languages"], "nsfw": nsfw})
        else:
            # Pack d'extracteurs : sa description décrit les hébergeurs, elle ne
            # doit pas être remplacée par un texte de catalogue.
            entry["description"] = old.get("description") or entry.get("description")
        entry["author"] = {
            "name": old.get("author", {}).get("name") or "Milly",
            "url": "https://github.com/Darkshado4321/endlesssea-extensions",
        }
        entries.append(entry)

    imported = 0
    if args.include_official and Path(args.include_official).is_file():
        official_data = json.loads(Path(args.include_official).read_text(encoding="utf-8"))

        def site_of(identifier: str) -> str:
            """Suffixe d'identifiant = identité du site.

            `dev.endlesssea.milly.ext.cpasmieux` et
            `dev.endlesssea.ext.cpasmieux` désignent le même site : les
            importer tous les deux affichait DEUX fois « CpasMieux » dans
            l'application. Une seule entrée par site.
            """
            return identifier.split("ext.")[-1].split("pack.")[-1]

        have = {site_of(e["id"]) for e in entries}
        local_pack = any("pack" in e["id"] and "extractor" in e["id"] for e in entries)
        for entry in official_data.get("extensions", []):
            if site_of(entry["id"]) in have:
                continue
            # Le pack du canal contient DÉJÀ les 44 extracteurs du pack officiel
            # (vérifié : aucune entrée officielle n'est absente) plus les nôtres.
            # Installer les deux faisait tourner deux packs concurrents à la même
            # priorité : chaque hébergeur était résolu deux fois.
            if local_pack and "pack" in entry["id"] and "extractor" in entry["id"]:
                continue
            entries.append(dict(entry))
            have.add(site_of(entry["id"]))
            imported += 1
        stats["imported_official"] = imported

    entries.sort(key=lambda e: e["name"].lower())

    previous_version = int(source_index.get("version", 0))
    version = previous_version + 1
    index = {
        "name": "Milly — extensions vérifiées",
        "description": (
            "Portage en masse de 482 sources CloudStream vers Endless Sea. "
            "Canal expérimental : les sources ne sont pas vérifiées une par une "
            "comme dans le dépôt officiel."
        ),
        "url": f"{raw}/index.json",
        "version": version,
        "channel": "EXPERIMENTAL",
        "verifiedAt": date.today().isoformat(),
        "extensions": entries,
    }
    # ------------------------------------------------------------------
    # DEUX canaux, pas un : ce qui marche et ce qui ne marche pas encore.
    #
    # L'utilisateur voyait 481 sources dans une seule liste, dont 340 sans flux
    # vérifié : impossible de distinguer ce qui est réparé de ce qui est en
    # chantier. L'index racine ne contient donc plus que les sources dont un
    # flux a été MESURÉ ; les autres vivent dans `en-travaux/index.json`, même
    # dépôt, mêmes fichiers, abonnement séparé.
    # ------------------------------------------------------------------
    verdicts = {}
    mesures = Path(__file__).resolve().parents[3] / "audit" / "verification-live.json"
    if mesures.is_file():
        try:
            data = json.loads(mesures.read_text(encoding="utf-8"))
            for r in data.get("results", []):
                verdicts[r["slug"]] = r.get("verdict", "")
        except Exception as exc:  # mesure illisible : on ne coupe rien au hasard
            print(f"  mesures illisibles ({exc}) : un seul index écrit")

    def slug_of(entry: dict) -> str:
        return entry["apkUrl"].rsplit("/", 1)[-1].removesuffix(".js")

    def est_pack(entry: dict) -> bool:
        """Le pack d'extracteurs n'est pas un catalogue : il n'est jamais sondé,
        donc jamais « OK ». Sans lui, les sources du canal vérifié ne résolvent
        plus la plupart des hébergeurs : il reste donc côté vérifié, toujours."""
        return "extractors" in entry["id"]

    if verdicts:
        ok = [e for e in entries if est_pack(e) or verdicts.get(slug_of(e)) == "OK"]
        reste = [e for e in entries if not est_pack(e) and verdicts.get(slug_of(e)) != "OK"]
        index["extensions"] = ok
        index["name"] = "Milly — extensions vérifiées"
        index["description"] = (
            f"{len(ok)} sources dont un flux a été mesuré en direct le "
            f"{date.today().isoformat()}. Les sources en travaux sont dans un "
            "canal séparé (`en-travaux/index.json`)."
        )
        index["channel"] = "VERIFIED"
        wip = dict(index)
        wip["extensions"] = reste
        wip["name"] = "Milly — en travaux"
        wip["description"] = (
            f"{len(reste)} sources dont le flux n'est pas encore vérifié : "
            "catalogue seul, lecteur non implémenté, site en panne ou bloqué. "
            "Aucune n'est présentée comme fonctionnelle."
        )
        wip["url"] = f"{raw}/en-travaux/index.json"
        wip["channel"] = "EXPERIMENTAL"
        (out / "en-travaux").mkdir(parents=True, exist_ok=True)
        (out / "en-travaux" / "index.json").write_text(
            json.dumps(wip, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        stats["canal_verifie"] = len(ok)
        stats["canal_travaux"] = len(reste)

    (out / "index.json").write_text(
        json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # tools/ + docs/ + CI
    tools_to_copy = (
        "engine.js", "live_probe.js", "discover_categories.js", "audit_extensions.js",
        "nsfw_rules.json", "discovered_categories.json",
        "build_channel.py", "rebuild_dist.py", "apply_discoveries.py",
        "validate_milly.py", "etat_des_sources.py", "fetch_icons.py", "ecc_site.py",
    )
    for name in tools_to_copy:
        if (src / "tools" / name).is_file():
            shutil.copy2(src / "tools" / name, out / "tools" / name)
    if (src / "docs").is_dir():
        (out / "docs" / "lots").mkdir(parents=True, exist_ok=True)
        for doc in (src / "docs").glob("*.md"):
            target_dir = out / "docs" if doc.name.isupper() or "-" in doc.stem and "lot" not in doc.stem else out / "docs" / "lots"
            if "lot" in doc.stem:
                target_dir = out / "docs" / "lots"
            shutil.copy2(doc, target_dir / doc.name)
    for extra in ("LICENSE",):
        if (src / extra).is_file():
            shutil.copy2(src / extra, out / extra)

    if probe:
        (out / "docs" / "verification-live.json").write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    write_readme(out, index, probe, raw, official_ids, wip=locals().get("wip"))
    write_workflow(out)
    discoveries = {}
    discovered_path = src / "tools" / "discovered_categories.json"
    if discovered_path.is_file():
        discoveries = json.loads(discovered_path.read_text(encoding="utf-8"))
    write_report(out, index, stats, probe, raw, previous_version, version, discoveries,
                 wip=locals().get("wip"))

    print(f"Canal construit : {out}")
    print(f"  entrées           : {len(entries)}")
    print(f"  identifiants renommés : {stats['renamed']}")
    print(f"  nsfw corrigés     : {stats['nsfw_flipped_to_false']} → non adulte, "
          f"{stats['nsfw_flipped_to_true']} → adulte")
    print(f"  version d'index   : {previous_version} → {version}")
    if stats.get("imported_official"):
        print(f"  officielles importées : {stats['imported_official']}")


def declared_catalogs(dist_dir: Path, slug: str) -> list:
    import sys as _sys
    _sys.path.insert(0, str(Path(__file__).resolve().parent))
    from ecc_site import extract_site_json

    script = dist_dir / f"{slug}.js"
    if not script.is_file():
        return []
    raw = extract_site_json(script.read_text(encoding="utf-8", errors="replace"))
    if not raw:
        return []
    try:
        return json.loads(raw).get("categories") or []
    except json.JSONDecodeError:
        return []


def write_readme(out: Path, index: dict, probe: dict, raw: str, official_ids: set[str] | None = None,
                 wip: dict | None = None) -> None:
    entries = index["extensions"]
    adult = sum(1 for e in entries if e["nsfw"])
    def slug_of(entry):
        return entry["apkUrl"].rsplit("/", 1)[-1].removesuffix(".js")

    def is_milly(entry):
        return entry["id"].startswith("dev.endlesssea.milly.")

    verdicts: dict[str, int] = {}
    for e in list(entries) + list((wip or {}).get("extensions") or []):
        if not is_milly(e) or "extractors-pack" in e["id"]:
            continue
        v = (probe.get(slug_of(e)) or {}).get("verdict") or "non testé"
        verdicts[v] = verdicts.get(v, 0) + 1
    wip_entries = (wip or {}).get("extensions") or []
    total = len(entries) + len(wip_entries)
    lines = [
        "# Endless Sea — canal Milly",
        "",
        "Portage des sources CloudStream vers le format JavaScript d'Endless Sea",
        f"(moteur commun, une configuration par site) : **{total} sources**.",
        "",
        "## Deux canaux : ce qui marche, ce qui ne marche pas encore",
        "",
        "La publication est coupée en deux listes, sur un seul critère : un flux",
        "a-t-il été **lu en direct**, oui ou non. Une source dont le catalogue",
        "s'affiche mais dont aucun flux n'a été résolu n'est pas dans le canal",
        "vérifié — elle n'est pas perdue pour autant, elle est dans l'autre.",
        "",
        "| Canal | Adresse | Entrées |",
        "|---|---|---:|",
        f"| **Milly — extensions vérifiées** | `{raw}/index.json` | {len(entries)} |",
        f"| **Milly — en travaux** | `{raw}/en-travaux/index.json` | {len(wip_entries)} |",
        "",
        "Même dépôt, mêmes scripts : c'est la liste d'entrées qui change. Un abonné",
        "au canal vérifié ne voit donc jamais arriver une source en chantier, et une",
        "source réparée passe d'un canal à l'autre sans réinstallation.",
        "",
        "## Ajouter un canal",
        "",
        "Dans Endless Sea : **Paramètres → Dépôts → Ajouter**, puis colle l'adresse",
        "du canal voulu :",
        "",
        "```",
        f"{raw}/index.json                 # vérifié : un flux lu en direct",
        f"{raw}/en-travaux/index.json      # en travaux : à ne pas présenter comme fonctionnel",
        "```",
        "",
        "Les identifiants sont préfixés par `dev.endlesssea.milly.` : aucune",
        "collision avec le dépôt officiel, les deux peuvent cohabiter.",
        "",
        "## État publié",
        "",
        f"- index **v{index['version']}**, mesure du {index['verifiedAt']} ;",
        f"- canal vérifié : **{len(entries)} entrées** ; canal en travaux : "
        f"**{len(wip_entries)} entrées** ;",
        f"- **{adult}** sources marquées 18+ dans le canal vérifié ;",
        "- tailles et empreintes SHA-256 recalculées pour chaque script ;",
        "- contrôle automatique en CI (`tools/validate_milly.py`, un appel par canal).",
        "",
        "Listes nominatives : `docs/CANAL-VERIFIE.md` et `docs/CANAL-EN-TRAVAUX.md`.",
        "Le pourquoi de la séparation et la marche à suivre : `docs/DEUX-CANAUX.md`.",
        "",
    ]
    if verdicts:
        lines += [
            "État mesuré sur le réseau réel par `tools/live_probe.js` (les deux canaux) :",
            "",
            "| Verdict | Extensions |",
            "|---|---:|",
        ]
        for verdict in ("OK", "PARTIEL", "BLOQUÉ", "CASSÉ"):
            if verdicts.get(verdict):
                lines.append(f"| {verdict} | {verdicts[verdict]} |")
        rest = {k: v for k, v in verdicts.items() if k not in ("OK", "PARTIEL", "BLOQUÉ", "CASSÉ")}
        for verdict, count in rest.items():
            lines.append(f"| {verdict} | {count} |")
        lines += [
            "",
            "Mesure portant sur les 482 sources du canal (les 35 extensions officielles",
            "importées ne sont pas re-testées ici).",
            "",
            "`OK` = catalogue, recherche et au moins un flux résolus ; `PARTIEL` =",
            "catalogue lu mais aucun flux ; `BLOQUÉ` = refus HTTP/Cloudflare depuis",
            "l'IP de mesure ; `CASSÉ` = aucun catalogue. Le détail par extension est",
            "dans `docs/verification-live.json` et `docs/ETAT-DES-SOURCES.md`.",
            "",
        ]

    catalog_total = 0
    search_ok = 0
    links_total = 0
    probed = 0
    for e in entries:
        if not is_milly(e) or "extractors-pack" in e["id"]:
            continue
        slug = slug_of(e)
        try:
            catalog_total += len(declared_catalogs(out / "dist", slug))
        except Exception:
            pass
        r = probe.get(slug)
        if r:
            probed += 1
            if r.get("searchItems"):
                search_ok += 1
            links_total += int(r.get("links") or 0)
    if probed:
        lines += [
            "## Couverture mesurée",
            "",
            "| Indicateur | Valeur |",
            "|---|---:|",
            f"| Catalogues déclarés (toutes sources) | {catalog_total} |",
            f"| Sources avec une recherche qui rend des résultats | {search_ok} / {probed} |",
            f"| Serveurs (flux) résolus sur la première fiche testée | {links_total} |",
            "",
            "Le détail par source (catalogues, cartes, recherche, serveurs) est dans",
            "`docs/ETAT-DES-SOURCES.md`.",
            "",
        ]

    duplicates = []
    for e in entries:
        if not is_milly(e):
            continue
        candidate = e["id"].replace("dev.endlesssea.milly.", "dev.endlesssea.")
        if official_ids and candidate in official_ids:
            duplicates.append(e)
    if duplicates:
        lines += [
            "## Doublons avec le dépôt officiel",
            "",
            f"{len(duplicates)} sources de ce canal portent le même site qu'une extension",
            "du dépôt officiel. Les deux peuvent être installées, mais la version",
            "officielle est maintenue et vérifiée à la main : à préférer.",
            "",
            "| Extension du canal | Extension officielle |",
            "|---|---|",
        ]
        for e in duplicates:
            lines.append(
                f"| {e['name']} | `{e['id'].replace('dev.endlesssea.milly.', 'dev.endlesssea.')}` |"
            )
        lines.append("")

    lines += [
        "## Extensions",
        "",
        "| Extension | Identifiant | Version | Langues | Types | 18+ | État |",
        "|---|---|---|---|---|---:|---|",
    ]
    for e in entries:
        types = ", ".join(e["types"]) or "—"
        langs = ", ".join(e["languages"]) or "—"
        state = "officiel" if not is_milly(e) else (
            (probe.get(slug_of(e)) or {}).get("verdict") or "—")
        lines.append(
            f"| {e['name']} | `{e['id']}` | {e['versionName']} | {langs} | {types} | "
            f"{'oui' if e['nsfw'] else 'non'} | {state} |"
        )

    if wip_entries:
        lines += [
            "",
            f"Les {len(wip_entries)} autres sources (flux non vérifié) sont listées",
            "dans `docs/CANAL-EN-TRAVAUX.md` et publiées dans le canal",
            f"`{raw}/en-travaux/index.json`.",
        ]

    lines += [
        "",
        "## Validation avant publication",
        "",
        "```bash",
        "python3 tools/validate_milly.py --index index.json --channel VERIFIED --cross en-travaux/index.json",
        "python3 tools/validate_milly.py --index en-travaux/index.json --channel EXPERIMENTAL --cross index.json",
        "for script in dist/*.js; do node --check \"$script\"; done",
        "node tools/live_probe.js --dir dist --concurrency 10 --json docs/verification-live.json",
        "```",
        "",
        "## Signaler une source cassée",
        "",
        "Ouvre une issue avec : le nom de l'extension, l'étape en échec (catalogue,",
        "recherche, fiche, lecture) et le message affiché dans Diagnostics. Ne publie",
        "jamais de cookie, jeton, URL vidéo signée ou information de compte.",
        "",
        "## Licence",
        "",
        "GPL-3.0, comme le dépôt officiel et les sources CloudStream d'origine.",
        "",
    ]
    (out / "README.md").write_text("\n".join(lines), encoding="utf-8")


def write_workflow(out: Path) -> None:
    workflow = """name: validate
on:
  push:
  pull_request:
jobs:
  index:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - name: Validation du canal vérifié
        run: python3 tools/validate_milly.py --index index.json --channel VERIFIED --cross en-travaux/index.json
      - name: Validation du canal en travaux
        run: python3 tools/validate_milly.py --index en-travaux/index.json --channel EXPERIMENTAL --cross index.json
      - name: Syntaxe JavaScript
        run: for script in dist/*.js; do node --check "$script"; done
"""
    (out / ".github" / "workflows" / "validate.yml").write_text(workflow, encoding="utf-8")


def write_report(out: Path, index: dict, stats: dict, probe: dict, raw: str,
                 previous_version: int, version: int, discoveries: dict | None = None,
                 wip: dict | None = None) -> None:
    entries = index["extensions"]
    toutes = list(entries) + list((wip or {}).get("extensions") or [])
    adult = [e for e in entries if e["nsfw"]]
    lines = [
        "# Rapport d'intégration — canal Milly",
        "",
        f"Bundle source : 482 extensions, index v{previous_version}.",
        f"Canaux produits : index vérifié v{version} ({len(entries)} entrées) et "
        f"en-travaux ({len((wip or {}).get('extensions') or [])} entrées).",
        "",
        "## Séparation marche / ne marche pas",
        "",
        "`index.json` ne contient que les sources dont **un flux a été lu en direct**",
        "lors de la dernière sonde ; `en-travaux/index.json` contient toutes les",
        "autres, avec le verdict mesuré (PARTIEL, CASSÉ, BLOQUÉ). Le tri est",
        "automatique, à partir de `audit/verification-live.json` — aucune source",
        "n'est déplacée à la main et une mesure ratée n'est jamais convertie en OK.",
        "",
        "Listes nominatives : `docs/CANAL-VERIFIE.md`, `docs/CANAL-EN-TRAVAUX.md`.",
        "",
        "## Corrections appliquées",
        "",
        "| # | Défaut | Correction |",
        "|---:|---|---|",
        "| 1 | `apkUrl` pointait vers `raw.githubusercontent.com/TON-COMPTE/…` pour les 481 entrées : l'application ne pouvait télécharger aucun script. | Base raw réelle injectée, SHA-256 et taille recalculés. |",
        f"| 2 | 33 identifiants identiques à ceux du dépôt officiel : ajouter les deux dépôts provoquait un conflit d'identifiant. | Préfixe `dev.endlesssea.milly.` sur les {stats['renamed']} entrées. |",
        f"| 3 | 453 entrées sur 482 marquées 18+, dont des sources généralistes (123Movies, Anime-Sama…) : elles disparaissaient dès que le filtre adulte était désactivé. | Classification par hôte et par jeton (`tools/nsfw_rules.json`) : {stats['nsfw_flipped_to_false']} repassées en non adulte, {stats['nsfw_flipped_to_true']} promues 18+, {len(adult)} restent 18+. |",
        "| 4 | Description identique partout (« Vidéos pour adultes depuis … (18+) »), y compris pour du contenu familial. | Texte dérivé du nom, des types et de la langue. |",
        "| 5 | `versionName` figée à `0.1.0` sans mécanisme de mise à jour. | `index.version` incrémenté, `channel` et `verifiedAt` ajoutés. |",
        "| 6 | Aucune validation automatique dans le bundle. | `tools/validate_milly.py` + workflow CI. |",
        "| 7 | Aucune mesure de fonctionnement réel. | `tools/live_probe.js`, sonde réseau du parcours complet, résultats dans `docs/verification-live.json`. |",
        f"| 8 | {len(discoveries or {})} sources pointaient vers des routes inventées (`/catalogue`, `/movies` → 404) : catalogue vide. | `tools/discover_categories.js` découvre les rubriques réelles depuis la page d'accueil et ne retient que celles qui rendent un catalogue ; seules les découvertes qui améliorent la mesure sont conservées. |",
        "",
        "## Points qui restent ouverts",
        "",
        "- Le moteur est **commun aux 482 scripts** : une rupture de sélecteur sur un site",
        "  ne touche que sa configuration, mais une régression du moteur touche tout le",
        "  canal. C'est la raison pour laquelle il reste un canal séparé et non une",
        "  fusion dans le dépôt officiel, dont le validateur exige un parseur de fiche",
        "  propre à chaque site.",
        "- Les verdicts `BLOQUÉ` dépendent de l'IP de mesure (Cloudflare refuse souvent",
        "  les hébergeurs) : un `BLOQUÉ` n'est pas une preuve que la source est morte.",
        "- 437 des 482 configurations ne déclarent qu'un seul catalogue, alors que le",
        "  contrat du dépôt officiel en demande au moins deux.",
        "",
        "## Vérification",
        "",
        "```bash",
        "python3 tools/validate_milly.py",
        "node tools/live_probe.js --dir dist --concurrency 14 --json docs/verification-live.json",
        "```",
        "",
        f"Base raw utilisée : `{raw}`",
        "",
    ]
    if probe:
        tally: dict[str, int] = {}
        for entry in toutes:
            if not entry["id"].startswith("dev.endlesssea.milly.") or "extractors-pack" in entry["id"]:
                continue
            slug = entry["apkUrl"].rsplit("/", 1)[-1].removesuffix(".js")
            verdict = (probe.get(slug) or {}).get("verdict", "non testé")
            tally[verdict] = tally.get(verdict, 0) + 1
        lines += [
            "## Mesure après corrections",
            "",
            "| Verdict | Extensions |",
            "|---|---:|",
        ]
        for verdict in ("OK", "PARTIEL", "BLOQUÉ", "CASSÉ", "non testé"):
            if tally.get(verdict):
                lines.append(f"| {verdict} | {tally[verdict]} |")
        lines += [
            "",
            "Détail par extension : `docs/ETAT-DES-SOURCES.md`.",
            "",
        ]
    (out / "docs" / "RAPPORT-INTEGRATION.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    main()
