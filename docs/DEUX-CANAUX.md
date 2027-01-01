# Deux canaux : ce qui marche, ce qui ne marche pas encore

Mesure du **2027-01-01** — 481 sources sondées en direct.

Jusqu'ici les 481 sources arrivaient dans une seule liste : celles dont un
flux venait d'être lu comme celles qui ne rendent qu'un catalogue vide.
La publication est donc coupée en deux, sur un critère unique et vérifiable :
**un flux a-t-il été lu en direct par un lecteur, oui ou non.**

| Canal | Adresse à coller dans l'application | Entrées |
|---|---|---|
| **Milly — extensions vérifiées** | `https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/index.json` | 129 |
| **Milly — en travaux** | `https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/en-travaux/index.json` | 352 |

Le pack d'extracteurs (`dev.endlesssea.milly.pack.extractors.milly`) est publié
en plus, toujours dans le canal vérifié : ce n'est pas un catalogue, il n'est
jamais sondé, mais la plupart des hébergeurs ne se résolvent que par lui.
`index.json` compte donc **130 entrées**, `en-travaux/index.json` **352**.
Les deux vivent dans le **même dépôt** et le même `dist/` : c'est la liste
d'entrées qui change, pas les fichiers. Une source peut donc passer de l'un à
l'autre sans que rien d'autre ne bouge, et un abonné au canal vérifié ne se
retrouve jamais avec une source en chantier dans son catalogue.

## Ce que contient chaque canal

### Canal vérifié — 129 sources

Un flux a été **lu** (URL de flux ou d'iframe récupérée, langue identifiée)
lors de la dernière sonde. C'est le seul critère d'entrée. Liste complète :
[CANAL-VERIFIE.md](CANAL-VERIFIE.md).

### Canal en travaux — 352 sources

| Verdict mesuré | Nombre | Signification |
|---|---|---|
| PARTIEL | 245 | catalogue/recherche/fiche OK, flux non obtenu |
| CASSÉ | 69 | le site ne rend rien d'exploitable |
| BLOQUÉ | 38 | fermé à la mesure : challenge anti-bot, zone géo, lecteur en JS impossible à suivre |

Rien n'y est présenté comme fonctionnel : une source du canal en travaux peut
afficher des cartes et ne rien lire. Liste complète avec la raison mesurée :
[CANAL-EN-TRAVAUX.md](CANAL-EN-TRAVAUX.md).

## Comment la séparation est calculée

```bash
# 1. mesurer toutes les sources en direct (le seul juge)
node tools/live_probe.js --dir dist --concurrency 4 --json ../../audit/probe-<lot>.json

# 2. fusionner les mesures dans le barème
python3 tools/merge_probe.py --tranches "..." --out ../../audit/verification-live.json

# 3. construire les deux canaux (le tri se fait tout seul sur le verdict)
python3 tools/build_channel.py --src . --out ../../out/endlesssea-extensions-milly \
  --raw-base https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main

# 4. valider les deux index séparément
python3 tools/validate_milly.py --index index.json --channel VERIFIED --cross en-travaux/index.json
python3 tools/validate_milly.py --index en-travaux/index.json --channel EXPERIMENTAL --cross index.json

# 5. régénérer cette documentation
python3 tools/gen_docs_canaux.py
```

Aucune source ne passe dans le canal vérifié à la main : c'est le verdict de
la sonde qui décide, et une mesure ratée n'est jamais convertie en OK.
