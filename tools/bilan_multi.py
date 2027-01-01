#!/usr/bin/env python3
"""bilan_multi.py — lit le rapport de `essai_multi.js` et en tire un bilan.

Sortie :
  1. tableau par source (verdict, fiches, variantes courtes/longues, liens) ;
  2. bilan par type de contenu (film, série, animé, direct…) ;
  3. hébergeurs rencontrés hors pack, classés ;
  4. hébergeurs que le pack ne reconnaît pas du tout (à construire).

    python3 tools/bilan_multi.py ../../audit/multi-v165.json
"""
from __future__ import annotations

import json
import sys
from collections import Counter, defaultdict
from pathlib import Path


def principal(chemin: str) -> None:
    d = json.loads(Path(chemin).read_text(encoding="utf-8"))
    res = d["resultats"]
    print(f"rapport : {chemin}")
    print(f"{len(res)} sources · {d['cartes']} fiches · {d['liaisons']} payloads · verdicts {d['tally']}")
    print()

    # 1. par source
    entete = f"{'source':20s} {'verdict':9s} {'fiches':>6s} {'ép.max':>6s} {'liens':>6s} {'vérif':>6s}  types"
    print(entete)
    print("-" * len(entete))
    vides, partiels = [], []
    for r in res:
        liens = sum(f["liens"] for f in r["flux"])
        ver = sum(f["verifies"] for f in r["flux"])
        epmax = max([c["episodes"] for c in r["cartes"]] or [0])
        marque = "" if r["verdict"] == "verifie" else ("  ← " + (r["motif"] or "")[:60])
        print(
            f"{r['slug']:20s} {r['verdict']:9s} {len(r['cartes']):6d} {epmax:6d} {liens:6d} {ver:6d}"
            f"  {','.join(r['types'])}{marque}"
        )
        if r["verdict"] in ("vide", "casse"):
            vides.append(r)
        elif r["verdict"] == "partiel":
            partiels.append(r)

    print()
    # 2. par type
    par_type: dict[str, Counter] = defaultdict(Counter)
    for r in res:
        for t in r["types"] or ["?"]:
            par_type[t][r["verdict"]] += 1
    print("bilan par type de contenu")
    for t, c in sorted(par_type.items()):
        total = sum(c.values())
        print(f"   {t:10s} {total:4d} sources · " + " · ".join(f"{k} {v}" for k, v in c.most_common()))

    # variantes : fiches sans épisode (film) vs longues
    cartes = [c for r in res for c in r["cartes"]]
    sans_ep = sum(1 for c in cartes if c["episodes"] == 0)
    courts = sum(1 for c in cartes if 1 <= c["episodes"] <= 3)
    longs = sum(1 for c in cartes if c["episodes"] > 50)
    multi = sum(1 for c in cartes if c["saisons"] > 1)
    print()
    print(f"fiches essayées : {len(cartes)}")
    print(f"   sans épisode (film, direct, one-shot) : {sans_ep}")
    print(f"   courtes (1 à 3 épisodes)              : {courts}")
    print(f"   longues (> 50 épisodes)               : {longs}")
    print(f"   multi-saisons (> 1 saison)            : {multi}")

    # 3 & 4. hébergeurs
    print()
    print("hébergeurs de flux hors pack (les plus vus)")
    for h, n in (d.get("nonCouverts") or [])[:25]:
        print(f"   {n:5d}  {h}")
    manq = d.get("manquants") or {}
    if manq:
        print()
        print(f"hébergeurs SANS extracteur dans le pack ({len(manq)})")
        for h, n in sorted(manq.items(), key=lambda x: -x[1])[:25]:
            urls = (d.get("manquantsUrl") or {}).get(h, [])
            print(f"   {n:5d}  {h}")
            for u in urls[:2]:
                print(f"          {u}")
    brutes = d.get("brutes") or {}
    if brutes:
        print()
        print(f"pages d'embed rendues telles quelles au lieu d'un flux ({len(brutes)})")
        for h, n in sorted(brutes.items(), key=lambda x: -x[1])[:20]:
            print(f"   {n:5d}  {h}")

    if vides or partiels:
        print()
        print("à reprendre")
        for r in vides + partiels:
            print(f"   {r['slug']:20s} {r['verdict']:8s} {r.get('motif', '')[:80]}")


if __name__ == "__main__":
    principal(sys.argv[1] if len(sys.argv) > 1 else "../../audit/multi-v165.json")
