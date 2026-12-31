#!/usr/bin/env python3
"""Génère docs/ETAT-DES-SOURCES.md à partir de la sonde réseau et de l'audit.

Usage :
    python3 tools/etat_des_sources.py --index index.json \
        --probe docs/verification-live.json --out docs/ETAT-DES-SOURCES.md
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path


def declared_catalogs(dist_dir: Path, slug: str) -> int:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from ecc_site import extract_site_json

    script = dist_dir / f"{slug}.js"
    if not script.is_file():
        return 0
    raw = extract_site_json(script.read_text(encoding="utf-8", errors="replace"))
    if not raw:
        return 0
    try:
        return len(json.loads(raw).get("categories") or [])
    except json.JSONDecodeError:
        return 0


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--index", default="index.json")
    ap.add_argument("--probe", default="docs/verification-live.json")
    ap.add_argument("--out", default="docs/ETAT-DES-SOURCES.md")
    ap.add_argument("--dist", default="dist")
    args = ap.parse_args()

    index = json.loads(Path(args.index).read_text(encoding="utf-8"))
    probe_path = Path(args.probe)
    probe = {}
    if probe_path.is_file():
        payload = json.loads(probe_path.read_text(encoding="utf-8"))
        probe = {r["slug"]: r for r in payload.get("results", [])}
    entries = index["extensions"]

    milly_entries = [
        e for e in entries
        if str(e.get("id", "")).startswith("dev.endlesssea.milly.")
        and "extractors-pack" not in str(e.get("id", ""))
    ]
    tally = Counter(
        (probe.get(e["apkUrl"].rsplit("/", 1)[-1].removesuffix(".js"), {}) or {}).get("verdict", "non testé")
        for e in milly_entries
    )
    lines = [
        "# État des sources — canal Milly",
        "",
        "Mesure automatique par `tools/live_probe.js` : chaque extension est chargée",
        "dans une VM Node avec un pont `http` compatible avec l'application, puis le",
        "parcours `categories → getMainPage → search → load → loadLinks` est joué sur",
        "le site réel. Aucun média n'est téléchargé.",
        "",
        "| Verdict | Extensions | Signification |",
        "|---|---:|---|",
        f"| OK | {tally.get('OK', 0)} | catalogue, recherche et au moins un flux |",
        f"| PARTIEL | {tally.get('PARTIEL', 0)} | catalogue lu, aucun flux résolu |",
        f"| BLOQUÉ | {tally.get('BLOQUÉ', 0)} | refus HTTP / Cloudflare depuis l'IP de mesure |",
        f"| CASSÉ | {tally.get('CASSÉ', 0)} | catalogue vide ou fonction en exception |",
        f"| non testé | {tally.get('non testé', 0)} | absent de la sonde |",
        f"| officiel | {len(entries) - len(milly_entries)} | extensions du dépôt officiel, importées telles quelles |",
        "",
        "> Un `BLOQUÉ` n'est pas une preuve que la source est morte : Cloudflare refuse",
        "> souvent les adresses d'hébergeur. Un `PARTIEL` peut simplement signifier que",
        "> le flux est délégué au pack d'extracteurs natif de l'application, non monté",
        "> dans la sonde.",
        "",
        "## Détail par extension",
        "",
        "| Extension | Verdict | Catalogues déclarés | Cartes au catalogue | Recherche | Serveurs (flux) | Étape en échec |",
        "|---|---|---:|---:|---:|---:|---|",
    ]
    rows = []
    for entry in entries:
        slug = entry["apkUrl"].rsplit("/", 1)[-1].removesuffix(".js")
        if not str(entry.get("id", "")).startswith("dev.endlesssea.milly."):
            rows.append((entry["name"], "officiel", "", "", "", "", "hors canal (vérifié à la main)"))
            continue
        catalogs = declared_catalogs(Path(args.dist), slug)
        r = probe.get(slug)
        if not r:
            rows.append((entry["name"], "non testé", declared_catalogs(Path(args.dist), slug), "", "", "", ""))
            continue
        failing = ""
        for step in ("categories", "catalogue", "recherche", "fiche", "liens"):
            outcome = str((r.get("steps") or {}).get(step, ""))
            if "échec" in outcome or "absent" in outcome:
                failing = f"{step} : {outcome}"
                break
        rows.append((
            entry["name"], r.get("verdict", ""), catalogs,
            r.get("catalogItems", ""), r.get("searchItems", ""), r.get("links", ""), failing,
        ))
    for row in sorted(rows, key=lambda x: ("OK PARTIEL BLOQUÉ CASSÉ non testé".split().index(x[1]) if x[1] in "OK PARTIEL BLOQUÉ CASSÉ non testé".split() else 9)):
        lines.append("| " + " | ".join(str(c).replace("|", "\\|") for c in row) + " |")

    lines += [
        "",
        "## Reproduire",
        "",
        "```bash",
        "node tools/live_probe.js --dir dist --concurrency 6 --json docs/verification-live.json",
        "python3 tools/etat_des_sources.py",
        "```",
        "",
    ]
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text("\n".join(lines), encoding="utf-8")
    print(f"{args.out} écrit — {dict(tally)}")


if __name__ == "__main__":
    main()
