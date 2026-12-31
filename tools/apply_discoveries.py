#!/usr/bin/env python3
"""Applique les rubriques découvertes (`tools/discovered_categories.json`) aux scripts.

Le script réécrit chaque `dist/<slug>.js` comme :

    ligne @manifest  +  tools/engine.js avec la configuration SITE mise à jour

donc sans jamais toucher au moteur, et sans laisser de script à moitié édité.

Usage :
    python3 tools/apply_discoveries.py --src . [--dry-run]
"""
from __future__ import annotations

import argparse
import json
import sys
import re
from pathlib import Path

MANIFEST_RE = re.compile(r"^//\s*@manifest\s+(\{.*\})$", re.MULTILINE)
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ecc_site import extract_site_json  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=".")
    ap.add_argument("--discoveries", default="tools/discovered_categories.json")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    src = Path(args.src)
    discoveries_path = src / args.discoveries
    if not discoveries_path.is_file():
        raise SystemExit(f"{discoveries_path} absent")
    discoveries = json.loads(discoveries_path.read_text(encoding="utf-8"))
    engine = (src / "tools" / "engine.js").read_text(encoding="utf-8")

    applied = 0
    for slug, data in sorted(discoveries.items()):
        script = src / "dist" / f"{slug}.js"
        if not script.is_file():
            print(f"  {slug}: script absent, ignoré")
            continue
        text = script.read_text(encoding="utf-8")
        manifest = MANIFEST_RE.search(text)
        site_json = extract_site_json(text)
        if not manifest or not site_json:
            print(f"  {slug}: manifeste ou configuration introuvable, ignoré")
            continue
        config = json.loads(site_json)
        existing = list(config.get("categories") or [])
        old_titles = [c.get("title") for c in existing]
        # FUSION, pas remplacement : les rubriques déjà déclarées passent en
        # premier (elles ont été mesurées), les découvertes s'ajoutent derrière.
        # Remplacer une rubrique qui marchait par une rubrique déduite a fait
        # régresser 20 sources lors de la première campagne.
        seen_urls = {str(c.get("url", "")).rstrip("/") for c in existing}
        merged = existing
        for cat in data["categories"]:
            key_url = str(cat.get("url", "")).rstrip("/")
            if key_url in seen_urls:
                continue
            seen_urls.add(key_url)
            merged.append(cat)
            if len(merged) >= 6:
                break
        config["categories"] = merged
        if data.get("pageMode"):
            config["pageMode"] = data["pageMode"]
        rebuilt = (
            manifest.group(0)
            + "\n"
            + engine.replace("__SITE_CONFIG__", json.dumps(config, ensure_ascii=False, indent=2))
        )
        if rebuilt == text:
            continue
        applied += 1
        print(
            f"  {slug:<24} {len(old_titles)} → {len(config['categories'])} rubriques "
            f"({', '.join(c['title'] for c in config['categories'])})"
        )
        if not args.dry_run:
            script.write_text(rebuilt, encoding="utf-8")

    verb = "à appliquer" if args.dry_run else "appliquées"
    print(f"Découvertes {verb} : {applied} script(s)")


if __name__ == "__main__":
    main()
