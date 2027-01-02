#!/usr/bin/env python3
"""bilan_travaux.py — classe les sources « en travaux » par CAUSE, pas par site.

Un canal de 321 sources en échec ne se traite pas source par source : il faut
savoir combien échouent pour la MÊME raison. Ce script lit les relevés du
harnais (`audit/*.tsv`) et produit un tableau groupé par cause, avec la liste
des sites et, pour chaque groupe, la marche à suivre.

    python3 tools/bilan_travaux.py \
        --releve ../../audit/diag-v175-321.tsv \
        --verifie ../../audit/diag-v174-131.tsv \
        --sortie ../../docs/TRAVAUX-RESTANTS.md

Les causes sont lues dans la colonne « raison » du diagnostic, qui est écrite par
`diagnostic_rapide.js` (verdict et message du moteur).
"""
from __future__ import annotations

import argparse
import collections
import re
from datetime import date
from pathlib import Path

CAUSES = [
    (
        "fiche sans aucun lecteur",
        re.compile(r"aucun flux direct, 0 lecteur"),
        "La fiche se charge mais ne contient ni `iframe` ni `<video>` : le lecteur est "
        "construit en JavaScript (React/Next) ou après une interaction. Vérifié sur "
        "123movies, aki, anichi, anikage, animecloud : ni `iframe` ni `.m3u8` dans le "
        "HTML natif. **Travail par site** : ouvrir la fiche, suivre le bouton/`data-*` "
        "qui monte le lecteur, ou l'API interne.",
    ),
    (
        "lecteur embarqué non résolu",
        re.compile(r"aucun flux direct, \d+ lecteur"),
        "Un lecteur tiers est présent mais son extracteur manque ou ne suit pas la "
        "redirection. **Travail par hébergeur** : un seul extracteur sert souvent "
        "plusieurs sites.",
    ),
    (
        "catalogue vide",
        re.compile(r"aucune carte"),
        "Aucune carte dans les trois premières rubriques. Vérifier d'abord que le site "
        "répond (522/403 = fermé, rien à faire), puis la rubrique et le sélecteur de "
        "carte.",
    ),
    (
        "bloqué (403 / captcha)",
        re.compile(r"CaptchaRequired|403|503"),
        "Le site refuse le harnais. L'application tente une WebView : ces sources "
        "peuvent fonctionner chez l'utilisateur même si la mesure échoue ici.",
    ),
    (
        "autre erreur",
        re.compile(r".*"),
        "Erreur non classée : à regarder au cas par cas.",
    ),
]


def lire(chemin: Path) -> list[dict]:
    lignes = chemin.read_text(encoding="utf-8").strip().split("\n")
    if not lignes:
        return []
    entetes = lignes[0].split("\t")
    out = []
    for ligne in lignes[1:]:
        champs = ligne.split("\t")
        if len(champs) < 2 or champs[0] == "slug":
            continue
        out.append(dict(zip(entetes, champs)))
    return out


def classer(releve: list[dict]) -> collections.OrderedDict:
    groupes = collections.OrderedDict((nom, []) for nom, _, _ in CAUSES)
    for r in releve:
        if r.get("verdict") == "OK":
            continue
        raison = r.get("raison", "") or ""
        for nom, motif, _ in CAUSES:
            if motif.search(raison):
                groupes[nom].append(r)
                break
    return groupes


def principal(releve: list[dict]) -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--releve", required=True)
    ap.add_argument("--verifie", default="")
    ap.add_argument("--sortie", required=True)
    args = ap.parse_args()

    releve = lire(Path(args.releve))
    groupes = classer(releve)
    ok = [r for r in releve if r.get("verdict") == "OK"]
    total = len(releve)

    lignes = []
    lignes.append("# Sources en travaux — bilan par cause")
    lignes.append("")
    lignes.append(f"Relevé du {date.today().isoformat()} : **{len(ok)} / {total}** rendent "
                  f"un flux, `{Path(args.releve).name}`.")
    if args.verifie:
        canal = lire(Path(args.verifie))
        canal_ok = [r for r in canal if r.get("verdict") == "OK"]
        lignes.append(f"Canal vérifié : **{len(canal_ok)} / {len(canal)}** "
                      f"(`{Path(args.verifie).name}`).")
    lignes.append("")
    lignes.append("| Cause | Sources | Part |")
    lignes.append("|---|---|---|")
    for nom, sites in groupes.items():
        lignes.append(f"| {nom} | {len(sites)} | {100 * len(sites) / max(total, 1):.0f} % |")
    lignes.append("")
    lignes.append("Les causes sont comptées sur les sources EN ÉCHEC ; les totaux ne "
                  "sont donc pas additifs avec les sources qui rendent un flux.")
    lignes.append("")

    for nom, motif, marche in CAUSES:
        sites = groupes[nom]
        if not sites:
            continue
        lignes.append(f"## {nom} — {len(sites)} source(s)")
        lignes.append("")
        lignes.append(marche)
        lignes.append("")
        noms = sorted(r["slug"] for r in sites)
        for i in range(0, len(noms), 6):
            lignes.append("- " + ", ".join(f"`{s}`" for s in noms[i:i + 6]))
        lignes.append("")

    if ok:
        lignes.append("## Rend déjà un flux (à promouvoir après la porte)")
        lignes.append("")
        noms = sorted(r["slug"] for r in ok)
        for i in range(0, len(noms), 6):
            lignes.append("- " + ", ".join(f"`{s}`" for s in noms[i:i + 6]))
        lignes.append("")
        lignes.append("Une source de cette liste ne sort des travaux qu'après "
                      "`tools/verifie_promotion.js` : playlist `#EXTM3U`, type "
                      "`video/*` ou frappe `ftyp` — jamais un simple 200.")
        lignes.append("")

    Path(args.sortie).write_text("\n".join(lignes) + "\n", encoding="utf-8")
    print(f"écrit : {args.sortie}")
    for nom, sites in groupes.items():
        print(f"  {len(sites):4d}  {nom}")
    print(f"  {len(ok):4d}  rendent déjà un flux")


if __name__ == "__main__":
    principal([])
