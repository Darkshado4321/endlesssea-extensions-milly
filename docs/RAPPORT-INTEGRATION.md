# Rapport d'intégration — canal Milly

Bundle source : 482 extensions, index v166.
Canaux produits : index vérifié v167 (131 entrées) et en-travaux (349 entrées).

## Séparation marche / ne marche pas

`index.json` ne contient que les sources dont **un flux a été lu en direct**
lors de la dernière sonde ; `en-travaux/index.json` contient toutes les
autres, avec le verdict mesuré (PARTIEL, CASSÉ, BLOQUÉ). Le tri est
automatique, à partir de `audit/verification-live.json` — aucune source
n'est déplacée à la main et une mesure ratée n'est jamais convertie en OK.

Listes nominatives : `docs/CANAL-VERIFIE.md`, `docs/CANAL-EN-TRAVAUX.md`.

## Corrections appliquées

| # | Défaut | Correction |
|---:|---|---|
| 1 | `apkUrl` pointait vers `raw.githubusercontent.com/TON-COMPTE/…` pour les 481 entrées : l'application ne pouvait télécharger aucun script. | Base raw réelle injectée, SHA-256 et taille recalculés. |
| 2 | 33 identifiants identiques à ceux du dépôt officiel : ajouter les deux dépôts provoquait un conflit d'identifiant. | Préfixe `dev.endlesssea.milly.` sur les 480 entrées. |
| 3 | 453 entrées sur 482 marquées 18+, dont des sources généralistes (123Movies, Anime-Sama…) : elles disparaissaient dès que le filtre adulte était désactivé. | Classification par hôte et par jeton (`tools/nsfw_rules.json`) : 250 repassées en non adulte, 0 promues 18+, 93 restent 18+. |
| 4 | Description identique partout (« Vidéos pour adultes depuis … (18+) »), y compris pour du contenu familial. | Texte dérivé du nom, des types et de la langue. |
| 5 | `versionName` figée à `0.1.0` sans mécanisme de mise à jour. | `index.version` incrémenté, `channel` et `verifiedAt` ajoutés. |
| 6 | Aucune validation automatique dans le bundle. | `tools/validate_milly.py` + workflow CI. |
| 7 | Aucune mesure de fonctionnement réel. | `tools/live_probe.js`, sonde réseau du parcours complet, résultats dans `docs/verification-live.json`. |
| 8 | 211 sources pointaient vers des routes inventées (`/catalogue`, `/movies` → 404) : catalogue vide. | `tools/discover_categories.js` découvre les rubriques réelles depuis la page d'accueil et ne retient que celles qui rendent un catalogue ; seules les découvertes qui améliorent la mesure sont conservées. |

## Points qui restent ouverts

- Le moteur est **commun aux 482 scripts** : une rupture de sélecteur sur un site
  ne touche que sa configuration, mais une régression du moteur touche tout le
  canal. C'est la raison pour laquelle il reste un canal séparé et non une
  fusion dans le dépôt officiel, dont le validateur exige un parseur de fiche
  propre à chaque site.
- Les verdicts `BLOQUÉ` dépendent de l'IP de mesure (Cloudflare refuse souvent
  les hébergeurs) : un `BLOQUÉ` n'est pas une preuve que la source est morte.
- 437 des 482 configurations ne déclarent qu'un seul catalogue, alors que le
  contrat du dépôt officiel en demande au moins deux.

## Vérification

```bash
python3 tools/validate_milly.py
node tools/live_probe.js --dir dist --concurrency 14 --json docs/verification-live.json
```

Base raw utilisée : `https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main`

## Mesure après corrections

| Verdict | Extensions |
|---|---:|
| OK | 130 |
| PARTIEL | 244 |
| BLOQUÉ | 38 |
| CASSÉ | 68 |

Détail par extension : `docs/ETAT-DES-SOURCES.md`.
