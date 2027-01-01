#!/usr/bin/env python3
"""ajoute_hotes.py — ajoute des domaines à un extracteur du pack, sans réécrire de code.

Un hébergeur « non listé » est souvent le **même lecteur** qu'un extracteur
déjà écrit, servi sous un autre domaine (DoodStream change de domaine toutes
les semaines, Voe aussi). Dans ce cas il n'y a pas de code à écrire : il faut
déclarer le domaine dans la ligne `@extractors` **et** dans `PACK_HOST_MAP`,
les deux étant utilisées à des moments différents (l'application lit
`@extractors`, le pack lit `PACK_HOST_MAP`). Oublier l'une des deux donne un
domaine « reconnu » mais jamais résolu — d'où ce script.

    python3 tools/ajoute_hotes.py --extracteur DoodStream --hotes my3cloud.com,playmogo.com
    python3 tools/ajoute_hotes.py --extracteur Voe --hotes brittanytotalunder.com --verifier
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

PACK = Path(__file__).resolve().parent.parent / "dist" / "extractors-pack-milly.js"
LIGNE = re.compile(r"^//\s*@extractors\s+(\[.*\])$", re.M)


def charge(source: str) -> tuple[list[dict], str]:
    m = LIGNE.search(source)
    if not m:
        sys.exit("ligne @extractors introuvable dans le pack")
    return json.loads(m.group(1)), m.group(0)


def principal() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--extracteur", required=True)
    ap.add_argument("--hotes", required=True, help="domaines séparés par des virgules")
    ap.add_argument("--pack", default=str(PACK))
    ap.add_argument("--verifier", action="store_true", help="contrôle final (taille, sha256, syntaxe)")
    args = ap.parse_args()

    chemin = Path(args.pack)
    source = chemin.read_text(encoding="utf-8")
    desc, ligne = charge(source)
    cible = next((d for d in desc if d["name"].lower() == args.extracteur.lower()), None)
    if cible is None:
        sys.exit(f"extracteur inconnu : {args.extracteur} (connus : {', '.join(d['name'] for d in desc)})")

    nouveaux = [h.strip().lower() for h in args.hotes.split(",") if h.strip()]
    ajoutes = [h for h in nouveaux if h not in [x.lower() for x in cible["hosts"]]]
    if not ajoutes:
        print("rien à faire : domaines déjà déclarés")
        return
    cible["hosts"] = list(cible["hosts"]) + ajoutes
    nouvelle_ligne = "// @extractors " + json.dumps(desc, ensure_ascii=False)
    source = source.replace(ligne, nouvelle_ligne, 1)

    # PACK_HOST_MAP : la table hôte -> nom d'extracteur, régénérée à partir de
    # la description (même règle que build_channel.py).
    table = {}
    for d in desc:
        for h in d["hosts"]:
            table[h.lower()] = d["name"]
    m = re.search(r"^const PACK_HOST_MAP = (\{.*\});$", source, re.M)
    if not m:
        sys.exit("PACK_HOST_MAP introuvable")
    source = source.replace(m.group(0), "const PACK_HOST_MAP = " + json.dumps(table, ensure_ascii=False, sort_keys=True) + ";", 1)

    chemin.write_text(source, encoding="utf-8")
    data = chemin.read_bytes()
    print(f"{chemin.name} : +{len(ajoutes)} domaine(s) pour {cible['name']} → {', '.join(ajoutes)}")
    print(f"   taille {len(data)} o · sha256 {hashlib.sha256(data).hexdigest()}")

    if args.verifier:
        import subprocess
        r = subprocess.run(["node", "--check", str(chemin)], capture_output=True, text=True)
        print("   syntaxe :", "ok" if r.returncode == 0 else r.stderr.strip()[:200])


if __name__ == "__main__":
    principal()
