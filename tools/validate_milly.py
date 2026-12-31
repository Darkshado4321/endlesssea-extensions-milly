#!/usr/bin/env python3
"""Valide le canal Milly sans accès réseau.

Contrôles, dans l'ordre où ils cassent réellement l'application :

1. schéma de l'index (champs obligatoires, types, dates) ;
2. identifiants uniques, préfixe `dev.endlesssea.milly.`, aucun doublon avec
   le dépôt officiel si `--official` est fourni ;
3. `apkUrl` vers un script réellement présent dans `dist/` ;
4. `size` et `sha256` à jour ;
5. les cinq fonctions attendues par l'application ;
6. cohérence de `nsfw` avec `tools/nsfw_rules.json` (le bug d'origine : 453
   sources marquées 18+ par défaut) ;
7. scripts orphelins.

Usage :
    python3 tools/validate_milly.py
    python3 tools/validate_milly.py --official /chemin/index-officiel.json
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = {
    "id", "name", "version", "versionName", "apiVersion", "minAppVersion",
    "kind", "apkUrl", "size", "sha256", "languages", "types", "description",
    "nsfw", "sourceUrl",
}
ALLOWED_TYPES = {"MOVIE", "SERIES", "ANIME", "LIVE", "OTHER", "MUSIC"}
ID_PREFIX = "dev.endlesssea.milly."
REQUIRED_FUNCTIONS = ("categories", "getMainPage", "search", "load", "loadLinks")
# Un pack d'extracteurs n'est pas un catalogue : l'application ne l'appelle que
# par `resolveExtractor`. Le pack officiel ne définit d'ailleurs ni `categories`
# ni `getMainPage` (leurs exports sont dans un try/catch silencieux).
PACK_FUNCTIONS = ("resolveExtractor", "loadLinks")


def host_of(url: str) -> str:
    return re.sub(r"^https?://", "", str(url or "")).split("/")[0].lower()


def classify_nsfw(name: str, source_url: str, ext_id: str, rules: dict) -> bool:
    override = rules.get("manual_overrides", {}).get(ext_id)
    if isinstance(override, bool):
        return override
    host = host_of(source_url)
    bare = host[4:] if host.startswith("www.") else host
    for adult in rules.get("adult_hosts", []):
        norm = adult[4:] if adult.startswith("www.") else adult
        if bare == norm or bare.endswith("." + norm):
            return True
    haystack = (host + " " + name).lower()
    if any(t in haystack for t in rules.get("safe_tokens", [])):
        return False
    return any(t in haystack for t in rules.get("adult_tokens", []))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--official", default="")
    ap.add_argument("--root", default="",
                    help="racine à valider (par défaut l'atelier ; passer le "
                         "canal construit pour vérifier le livrable)")
    ap.add_argument("--index", default="index.json",
                    help="index à valider (index.json = canal vérifié, "
                         "en-travaux/index.json = canal en travaux)")
    ap.add_argument("--channel", default="EXPERIMENTAL",
                    help="canaux admis dans index.channel, séparés par des virgules")
    ap.add_argument("--cross", default="",
                    help="index(s) complémentaire(s), séparés par des virgules : "
                         "leurs scripts comptent comme référencés (les deux canaux "
                         "partagent le même dist/)")
    args = ap.parse_args()
    global ROOT
    if args.root:
        ROOT = Path(args.root).resolve()

    errors: list[str] = []
    warnings: list[str] = []

    index_path = ROOT / args.index
    if not index_path.is_file():
        raise SystemExit("index.json absent")
    data = json.loads(index_path.read_text(encoding="utf-8"))
    version = data.get("version")
    entries = data.get("extensions")

    if not isinstance(version, int) or version < 1:
        errors.append("index.version doit être un entier positif")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(data.get("verifiedAt", ""))):
        errors.append("index.verifiedAt doit être une date ISO YYYY-MM-DD")
    allowed_channels = {c.strip() for c in args.channel.split(",") if c.strip()}
    if data.get("channel") not in allowed_channels:
        errors.append(
            f"index.channel={data.get('channel')!r} hors canaux admis "
            f"({', '.join(sorted(allowed_channels))})"
        )
    if not isinstance(entries, list) or not entries:
        errors.append("index.extensions doit être une liste non vide")
        entries = []

    rules_path = ROOT / "tools" / "nsfw_rules.json"
    if not rules_path.is_file():
        rules_path = Path(__file__).resolve().parents[1] / "tools" / "nsfw_rules.json"
    rules = json.loads(rules_path.read_text(encoding="utf-8")) if rules_path.is_file() else {}
    if not rules:
        warnings.append("tools/nsfw_rules.json absent : contrôle 18+ ignoré")

    official_ids: set[str] = set()
    official_entries: dict[str, dict] = {}
    if args.official and Path(args.official).is_file():
        official = json.loads(Path(args.official).read_text(encoding="utf-8"))
        official_entries = {e["id"]: e for e in official.get("extensions", [])}
        official_ids = set(official_entries)

    seen: set[str] = set()
    referenced: set[Path] = set()

    for position, entry in enumerate(entries, 1):
        label = entry.get("id") or f"entrée #{position}"
        missing = sorted(REQUIRED - entry.keys())
        if missing:
            errors.append(f"{label}: champs manquants: {', '.join(missing)}")
        ext_id = str(entry.get("id", ""))
        imported = ext_id in official_entries and not ext_id.startswith(ID_PREFIX)
        if not ext_id.startswith(ID_PREFIX) and not imported:
            errors.append(f"{label}: l'identifiant doit commencer par {ID_PREFIX}")
        if ext_id in seen:
            errors.append(f"{label}: identifiant dupliqué")
        seen.add(ext_id)
        if ext_id in official_ids and not imported:
            errors.append(f"{label}: identifiant déjà publié dans le dépôt officiel")
        if entry.get("kind") != "JS":
            errors.append(f"{label}: kind doit valoir JS")
        if not isinstance(entry.get("version"), int) or entry.get("version", 0) < 1:
            errors.append(f"{label}: version invalide")
        if not isinstance(entry.get("versionName"), str) or not entry.get("versionName"):
            errors.append(f"{label}: versionName manquante")
        if not isinstance(entry.get("languages"), list) or not entry["languages"]:
            errors.append(f"{label}: languages doit être une liste non vide")
        types = entry.get("types")
        if not isinstance(types, list) or any(t not in ALLOWED_TYPES for t in types or []):
            errors.append(f"{label}: types invalides: {types!r}")
        if not isinstance(entry.get("nsfw"), bool):
            errors.append(f"{label}: nsfw doit être booléen")
        if urlsplit(str(entry.get("sourceUrl", ""))).scheme != "https":
            errors.append(f"{label}: sourceUrl doit être une URL https")
        desc = entry.get("description") or {}
        if not isinstance(desc, dict) or not desc.get("fr") or not desc.get("en"):
            errors.append(f"{label}: description fr/en incomplète")

        path_part = urlsplit(str(entry.get("apkUrl", ""))).path
        if imported:
            if not re.search(r"/main/dist/[^/]+\.js$", path_part):
                errors.append(f"{label}: entrée officielle importée sans apkUrl dist/*.js")
            continue
        script = (ROOT / path_part.split("/main/", 1)[-1]).resolve() if "/main/" in path_part else None
        if script is None or script.parent != ROOT / "dist" or script.suffix != ".js":
            errors.append(f"{label}: apkUrl ne vise pas dist/*.js sur la branche main")
            continue
        referenced.add(script)
        if not script.is_file():
            errors.append(f"{label}: script absent: {script.relative_to(ROOT)}")
            continue
        payload = script.read_bytes()
        if entry.get("size") != len(payload):
            errors.append(f"{label}: size={entry.get('size')} mais fichier={len(payload)}")
        if entry.get("sha256") != hashlib.sha256(payload).hexdigest():
            errors.append(f"{label}: sha256 ne correspond pas au script publié")

        text = payload.decode("utf-8", errors="replace")
        required = REQUIRED_FUNCTIONS if types else PACK_FUNCTIONS
        for exported in required:
            if not re.search(rf"(?:async\s+)?function\s+{exported}\s*\(", text):
                errors.append(f"{label}: fonction obligatoire absente: {exported}")
        if types and not re.search(r"<script|globalThis", text):
            pass
        manifest = re.search(r"^//\s*@manifest\s+(\{.*\})$", text, re.MULTILINE)
        if not manifest:
            errors.append(f"{label}: manifeste embarqué absent")
        else:
            try:
                embedded = json.loads(manifest.group(1))
                if embedded.get("id") != ext_id:
                    errors.append(f"{label}: manifeste embarqué id={embedded.get('id')}")
                if embedded.get("nsfw") != entry.get("nsfw"):
                    errors.append(
                        f"{label}: nsfw divergent (index={entry.get('nsfw')}, "
                        f"manifeste={embedded.get('nsfw')})"
                    )
            except json.JSONDecodeError as exc:
                errors.append(f"{label}: manifeste embarqué illisible: {exc}")

        if rules and not imported:
            expected = classify_nsfw(entry.get("name", ""), entry.get("sourceUrl", ""), ext_id, rules)
            if expected != entry.get("nsfw"):
                errors.append(
                    f"{label}: nsfw={entry.get('nsfw')} incohérent avec la classification "
                    f"({expected}) — corriger index et manifeste, ou la règle"
                )

    for extra in [x.strip() for x in args.cross.split(",") if x.strip()]:
        extra_path = ROOT / extra
        if not extra_path.is_file():
            continue
        extra_data = json.loads(extra_path.read_text(encoding="utf-8"))
        for entry in extra_data.get("extensions", []):
            part = urlsplit(str(entry.get("apkUrl", ""))).path
            if "/main/" in part:
                referenced.add((ROOT / part.split("/main/", 1)[-1]).resolve())

    for orphan in sorted(set((ROOT / "dist").glob("*.js")) - referenced):
        errors.append(f"script orphelin absent de l'index : {orphan.relative_to(ROOT)}")

    if errors:
        print(f"Canal invalide ({len(errors)} erreur(s)) :")
        for error in errors[:60]:
            print(f"- {error}")
        if len(errors) > 60:
            print(f"… et {len(errors) - 60} autres")
        raise SystemExit(1)

    nsfw_count = sum(1 for e in entries if e.get("nsfw"))
    imported_count = sum(1 for e in entries if e.get("id") in official_entries
                         and not str(e.get("id", "")).startswith(ID_PREFIX))
    print(
        f"Canal {data.get('channel')} v{version} ({args.index}) valide : {len(entries)} entrées "
        f"({nsfw_count} en 18+, dont {imported_count} importées du dépôt officiel), "
        "tailles et SHA-256 conformes."
    )
    for warning in warnings:
        print(f"avertissement : {warning}")


if __name__ == "__main__":
    main()
