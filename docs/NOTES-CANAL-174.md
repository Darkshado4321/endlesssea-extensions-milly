# Canal Milly v174 — bangbros, tubi et effedupmovies repassent en marche

Publié le 2027-01-02. Index `v174` : **159 sources vérifiées** (158 en v173),
**321 en travaux** (322). Mesure du canal vérifié : **128 / 131** (127 en v173).

## 1. Deux blocages de plus levés, tous deux invisibles jusqu'ici

**Un `Referer` non latin faisait échouer la requête avant le réseau.** La fiche
d'aflamk1 s'appelle `/التجول-بدون-قميص…/` : le `Referer` portait de l'arabe et le
pont levait

```
Cannot convert argument to a ByteString because the character at index 24
has a value of 1575…
```

La requête ne partait tout simplement pas — la source paraissait morte. Les
valeurs d'en-tête sont désormais pourcent-encodées (`enteteSur`) dans
`headersFor` **et** `linkHeaders`. Côté application, un en-tête non latin est
refusé de la même façon : le correctif profite aux deux.

**Les CDN « KVS » refusent le `Referer`.** Sur `aflamk1`, la route
`/get_file/…` finit sur `cd5.aflamk1.net/remote_control.php` :

| En-têtes envoyés | Réponse |
|---|---|
| `Referer` de la fiche | **403** |
| `Referer` + `Origin` | **403** |
| aucun `Referer` | **206 `video/mp4`** |

`refererUtile()` exclut donc les chemins `/get_file/…` et `remote_control.php`.
C'est l'inverse de la règle habituelle (le CDN de xmoviesforyou, lui, exige
`Origin`) : chaque famille de CDN a sa politique, on ne peut pas généraliser.

Effet : `aflamk1` passe de « lien sans flux » à **promue** (2 liens MP4 lus).

## 2. Le service de rendu porte ses fruits

Avec `tools/render-service.py` en marche (livré en v173), trois sources
classées « fermées » depuis plusieurs canaux repassent en marche :

| Source | Avant | v174 | Preuve |
|---|---|---|---|
| `bangbros` | sans lien (`contentUrl: null`) | **6 liens, 4 vérifiés** | lecteur monté en JS, rendu lisible |
| `tubi` | catalogue vide | **12 liens, 4 vérifiés** | catalogue + manifeste rendus |
| `effedupmovies` | 401 + défi JS | **1 lien vérifié** | la WebView passe le défi |

`sextube`, sorti « aucune carte » sur le premier passage, rend bien 20 fiches en
reprise (source irrégulière). `turkporno` reste intermittent : le défi Adscore
de `veev.to` passe parfois, pas toujours.

## 3. Promotion

`aflamk1` (MP4 `get_file` → `remote_control.php`, 206). Les autres tubes KVS
restent en travaux : catalogue réparé, mais flux protégé par session
(`tuberculosis`-style `get_file` sans jeton valide, Cloudflare ou site mort).

## 4. Vérifications

- 480 entrées (159 + 321), **0 doublon**, `sha256` et taille de chaque script
  comparés au fichier servi : **0 anomalie** ;
- relevés : `audit/diag-v174-131.tsv` (canal vérifié) et
  `audit/promotion-v175.tsv` (321 sources en travaux).
