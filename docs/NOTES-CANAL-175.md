# Canal Milly v175 — deux de plus, et le chantier chiffré

Publié le 2027-01-02. Index `v175` : **161 sources vérifiées** (159 en v174),
**319 en travaux** (321).

## 1. Promotions

`freepornsex` (MP4 `bkcdn.net`) et `spicevids` (HLS
`mux.project1content.com/mediabook`), toutes deux passées par la porte :
playlist `#EXTM3U` pour l'une, frappe MP4 lue pour l'autre.

## 2. Ce qui a été essayé et n'a rien donné

Ces essais sont documentés pour qu'on ne les refasse pas :

- **Attendre plus longtemps le lecteur au rendu** (7 s au lieu de 3,5 s sur la
  fiche) : mesuré sur `123movies`, `1movies`, `animeflv`, `anikoto`,
  `animecloud`, `animefreak`, `animeheaven` — **aucun** gain. Le lecteur n'est
  pas « lent », il n'est monté qu'après une interaction. Correctif annulé.
- **Playlists `megakino`** : les 10 URL HLS sont bien extraites, mais le CDN
  répond 403 avec `Referer`, avec `Referer`+`Origin`, avec les cookies de la
  fiche, et sans aucun en-tête. Le jeton est lié à la session du lecteur :
  inutilisable hors navigateur.
- **`porngrey`** : `get_stream/…mp4?md5=…` répond **200** avec 5 octets — le
  `md5` est déjà consommé. `hclips` renvoie vers `xiaoshenke.net/vid/…` (404) et
  `txxx` ne rend aucun lien.
- **`animefox`** : racine en **522** (Cloudflare) — site fermé, `categories`
  auto-découvertes pointaient même vers des fiches.

## 3. Le chantier, chiffré par cause

`tools/bilan_travaux.py` classe les 319 sources en travaux par **cause** et non
par site ; le résultat est livré dans `docs/TRAVAUX-RESTANTS.md` :

| Cause | Sources | Part |
|---|---|---|
| fiche sans aucun lecteur (lecteur monté en JS, après interaction) | 145 | 45 % |
| catalogue vide | 83 | 26 % |
| lecteur embarqué non résolu (extracteur d'hébergeur manquant) | 44 | 14 % |
| bloqué (403 / captcha) | 7 | 2 % |
| autre erreur | 3 | 1 % |

Le premier groupe a été sondé à la main : sur `123movies`, `aki`, `anichi`,
`anikage`, `animecloud`, le HTML natif ne contient **ni `iframe` ni `.m3u8`** —
il n'y a pas de correctif transversal possible, c'est du travail par site
(quelle requête le bouton « play » déclenche). Le troisième groupe, lui, se
traite **par hébergeur** : un seul extracteur sert souvent plusieurs sites.

## 4. Vérifications

- 480 entrées (161 + 319), **0 doublon**, `sha256` et taille de chaque script
  comparés au fichier servi : **0 anomalie** ;
- `tools/bilan_travaux.py`, `tools/verifie_promotion.js` et
  `tools/render-service.py` livrés dans le dépôt.
