# Canal Milly v171 — XMoviesForYou repasse en marche

Publié le 2027-01-02. Index `v171` : **131 sources vérifiées**, mêmes
identifiants, mêmes empreintes que les scripts servis (vérifié après
publication).

## 1. Le cas XMoviesForYou

En v170 la source était classée « sans lien » : les quatre `iframe` de la fiche
sont des wrappers publicitaires (`creative.septaent.com`) et le lecteur ne
publie **rien** dans la page.

Ce qui a été mesuré, dans l'ordre :

1. Le script `app.js` (32 777 o) ne contient **aucune** logique de flux : ni
   `m3u8`, ni `hls`, ni `fetch` de vidéo. Chercher le flux dans le HTML ou dans
   le JS du site est une impasse.
2. Le seul porteur d'information est un script **inline** :
   `STREAM = { videoId: "179837529694360", target: "dedi_1" }`, suivi d'un
   `fetchStream()` qui appelle `/api/stream/<videoId>?target=<target>&server=<n>`.
3. `GET /api/stream/<id>?target=dedi_1&server=1` ⇒ **200**, JSON
   `{"node":"https://node4.eternalslumber.online","url":"…/hls/vid_<id>/index.m3u8"}`.
   `server=2` répond **503 « not configured »** sur certaines fiches, mais sert
   un HLS sur d'autres (`node11.freedomofspeech.forum`).
4. Le master `.m3u8` du nœud **exige `Origin`** : sans en-tête, avec un
   `Referer` de fiche ou de racine ⇒ **403** ; avec
   `Origin: https://xmoviesforyou.com` ⇒ **200** (`#EXTM3U`). Les URL signées du
   nœud `r3.bestcdnfree.shop` rendent **400 « Invalid ID »** quel que soit
   l'en-tête : inutilisables, on passe par `eternalslumber`.

Correctif (moteur partagé, donc les 480 scripts du dépôt en bénéficient) :

- nouvelle fonction `xmfuLinks(page, pageUrl)` : lit `videoId`/`target` dans le
  script inline, interroge les serveurs 1 puis 2, rend
  `linkObject(url, "", pageUrl, "HLS")` — le Referer posé par `linkObject` fait
  envoyer l'`Origin` attendu par le CDN ;
- `NAV_PATH` et la liste de slugs génériques de `looksLikeVideoUrl` élargies
  (`pictures?`, `galleries`, `photos?`, `pages?`, `live`, `trending`, `latest`,
  `newest`, `popular`, `random`, `top`) : sans cela, `/pictures` passait pour une
  fiche et devenait la « carte » de test — 0 lien, fausse conclusion « source
  morte ». **Toujours élargir les deux listes ensemble.**

Mesure après correctif, sur trois fiches différentes : **3 liens à chaque fois**
(HLS du nœud + serveur 2 + `streamtape`).

## 2. Les bandeaux publicitaires écartés

La même source servait `xmoviescdn.online/ads/stripchat-preroll-christmas.mp4`
en tête de liste, en qualité « inconnue » : l'application lançait la **publicité**
en croyant lire l'épisode. Nouvelle garde dans `ecarterExtraits` :

```
const CHEMIN_PUB = /\/(ads?|adv|advert\w*|promos?|banners?|prerolls?|pre-rolls?)\//i;
```

Complément de `isNoiseUrl`, qui ne voit que l'hôte et l'extension : ici le
fichier est **sur le CDN de la source elle-même**.

## 3. Mesure sur les 131 sources vérifiées

`tools/diagnostic_rapide.js` (une fiche par source, écriture au fil de l'eau),
relevé complet `audit/diag-v171-final.tsv` :

| Version | OK | restantes |
|---|---|---|
| v169 | 121 / 131 | 10 |
| v170 | 125 / 131 | 6 |
| **v171** | **125 / 131** | 6 |

`xmoviesforyou` passe de « sans lien » à **OK (3 liens)** ; `desisins`, sorti
« sans lien » sur une première passe, rend bien son HLS `watchnow7.space` en
reprise (source intermittente, pas une régression). Les écarts de nombre de liens
sur les autres sources viennent du fait que la première carte change d'un relevé
à l'autre.

## 4. Les cinq qui restent, et pourquoi

| Source | Verdict | Cause mesurée |
|---|---|---|
| `bangbros` | sans lien | page servie en Nuxt : `contentUrl` du JSON-LD = **`null`**, flux derrière compte |
| `turkporno` | sans lien | n'embarque qu'un `veev.to` ; la page Veev rendue est **entièrement le défi anti-bot Adscore** (`/dl?op=aa&cmd=ga`), aucun `m3u8`, aucun `__NUXT__` exploitable |
| `effedupmovies` | catalogue vide | accueil **401**, 73 298 o de page de défi JavaScript |
| `tubi` | catalogue vide | catalogue rendu en JavaScript, flux protégés (DRM) |
| `desisins` | intermittent | résolveur `myupload.us` : HLS servi une fois sur deux |

Rappel : un `SANS-LIEN` au harnais n'est pas une condamnation — l'application
tente la page **rendue** (WebView), ce que le diagnostic ne fait pas.

## 5. Vérifications avant publication

- `node --check` sur les 469 scripts régénérés par `rebuild_dist.py` ; les 13
  extensions officielles (autonomes, sans moteur partagé) restent telles quelles.
- Empreintes de l'index recalculées : **480 entrées**, 0 anomalie
  (`sha256` et taille de chaque script comparés au fichier servi).
- `index.json` = 131 entrées `VERIFIED`, `en-travaux/index.json` = 349 entrées,
  aucun identifiant en double entre les deux.
