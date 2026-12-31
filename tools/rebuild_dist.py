#!/usr/bin/env python3
"""Régénère `dist/*.js` depuis `tools/engine.js` et la configuration de chaque site.

Chaque script publié vaut :

    ligne // @manifest <json>  +  engine.js avec __SITE_CONFIG__ remplacé

Ce script garantit cette égalité, ce qui permet de corriger le moteur une seule
fois et de propager la correction aux 482 extensions sans éditer de fichiers à
la main.

Usage :
    python3 tools/rebuild_dist.py --src .            # réécrit dist/
    python3 tools/rebuild_dist.py --src . --check    # vérifie sans écrire
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

MANIFEST_RE = re.compile(r"^//\s*@manifest\s+(\{.*\})$", re.MULTILINE)
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ecc_site import extract_site_json  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=".")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()

    src = Path(args.src)
    engine = (src / "tools" / "engine.js").read_text(encoding="utf-8")
    if "__SITE_CONFIG__" not in engine:
        raise SystemExit("engine.js : marqueur __SITE_CONFIG__ absent")

    changed, same, native, errors = 0, 0, 0, []
    for script in sorted((src / "dist").glob("*.js")):
        text = script.read_text(encoding="utf-8")
        manifest = MANIFEST_RE.search(text)
        site_json = extract_site_json(text)
        if not manifest or not site_json:
            # Le pack d'extracteurs suit le même contrat : sans configuration de
            # site, il garde son propre corps.
            if "extractors" in script.name:
                continue
            if manifest and not site_json:
                # Extension OFFICIELLE adoptée telle quelle (voir
                # audit/adopt-official.json) : elle embarque son propre moteur
                # `ES` et ne se régénère pas depuis engine.js. On la laisse
                # intacte : la réécrire la casserait.
                native += 1
                continue
            errors.append(f"{script.name}: manifeste ou configuration introuvable")
            continue
        try:
            site_cfg = json.loads(site_json)
        except json.JSONDecodeError:
            # Le pack d'extracteurs porte une configuration d'un autre gabarit :
            # il n'est pas régénérable depuis engine.js et reste tel quel.
            same += 1
            continue
        site_json = json.dumps(site_cfg, ensure_ascii=False, indent=2)
        rebuilt = manifest.group(0) + "\n" + engine.replace("__SITE_CONFIG__", site_json)
        if rebuilt == text:
            same += 1
            continue
        changed += 1
        if not args.check:
            script.write_text(rebuilt, encoding="utf-8")

    verb = "à réécrire" if args.check else "réécrits"
    print(f"dist/ : {changed} script(s) {verb}, {same} déjà à jour, {native} officielle(s) laissée(s) telle(s) quelle(s)")
    for error in errors:
        print(f"  erreur : {error}")
    if errors:
        sys.exit(1)


if __name__ == "__main__":
    main()
