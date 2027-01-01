# Serveurs non listés — état des lieux

Relevé du 2026-12-29 sur les sources du canal (hors 18+), 3 fiches et 3 payloads par source (`tools/essai_multi.js`), puis sonde de chaque hôte inconnu (`tools/sonde_hotes.js`).

Le harnais compte **24 hôtes** que le pack ne reconnaît pas. Aucun n'est un extracteur à ajouter tel quel : la moitié sont morts, quatre sont des régies publicitaires, le reste demande une ingénierie inverse (plateforme Byse, Abyssplayer) ou passe par Cloudflare.

| hôte | vu | classe | code | constat |
|---|---:|---|---|---|
| `trakx.lol` | 33 | **analysé — mur d'attestation** | 200,200 | plateforme « Byse ». Chaîne relevée : `/api/videos/<code>/embed/details` → `embed_frame_url` + `direct_base_url` → `/api/videos/access/challenge` → réponse attendue = **signature ECDSA P-256** du nonce avec une clé d'appareil, puis `/embed/captcha` et `/embed/playback`. Inatteignable avec `http.get` seul (`tools/byse_sonde.js`). |
| `playmogo.com` | 30 | bloqué / à construire | 200,200 | clone DoodStream derrière Cloudflare ; répond « Video embed restricted for this domain » à une requête sans son origine. 0 lien mesuré. |
| `vudeo.io` | 24 | site mort | 0,0 | Aucune réponse (code 0,0). Rien à construire : le domaine ne répond plus. |
| `kokoflix.lol` | 20 | bloqué / à construire | 200,200 | protégé par Cloudflare (`window.__CF`), défi JS ; le pont de rendu de l'application peut le passer, une requête simple non. |
| `tryembed.site` | 16 | bloqué / à construire | 200,200 | anti-intégration : la page appelle `window.stop()` et se remplace par une page « 410 Gone ». Inexploitable hors WebView. |
| `brittanytotalunder.com` | 16 | bloqué / à construire | 200,200 | n'est pas un lecteur : interstitiel « please wait… » qui renvoie vers `voe.sx/api2/session/generate-token`. Page de garde, pas de flux. |
| `upvid.co` | 15 | site mort | 0,0 | Aucune réponse (code 0,0). Rien à construire : le domaine ne répond plus. |
| `my3cloud.com` | 10 | bloqué / à construire | 200,200 | clone DoodStream (titre `DoodStream.com`), derrière Cloudflare : 4,3 ko de page, aucun `/pass_md5/` servi. 0 lien mesuré. |
| `player.abyssplayer.com` | 10 | **déchiffré — non lisible** | 200,200 | Abyssplayer. Format **résolu** : blob `datas` → AES-256-CTR, clé `md5("user_id:slug:md5_id")`, IV = 16 premiers octets de la clé → JSON `mp4.sources[]` (`label`, `size`, `path`, `url`). Média = `url + "/" + path`, vérifié 206 `application/octet-stream`. Mais la **tête du fichier est chiffrée** (clé `md5(nom du fichier)`, même mode, vérifié : `ftyp` en clair après déchiffrement) : sans mandataire qui déchiffre à la volée, le lecteur de l'application voit des octets aléatoires. Non livré (`tools/abyss_decode.js`). |
| `ninjastream.to` | 10 | site mort | 0,0 | Aucune réponse (code 0,0). Rien à construire : le domaine ne répond plus. |
| `sbfull.com` | 9 | site mort | 0 | Aucune réponse (code 0). Rien à construire : le domaine ne répond plus. |
| `vudeo.net` | 9 | site mort | 0,0 | Aucune réponse (code 0,0). Rien à construire : le domaine ne répond plus. |
| `sbspeed.com` | 8 | site mort | 0 | Aucune réponse (code 0). Rien à construire : le domaine ne répond plus. |
| `a.adtng.com` | 8 | régie publicitaire | 200,200 | À ignorer : jamais un flux. La résoudre reviendrait à proposer une publicité comme serveur. |
| `sbthe.com` | 7 | site mort | 0 | Aucune réponse (code 0). Rien à construire : le domaine ne répond plus. |
| `fapgoat.com` | 6 | régie publicitaire | 400 | À ignorer : jamais un flux. La résoudre reviendrait à proposer une publicité comme serveur. |
| `creative.whitetrafsa.com` | 6 | régie publicitaire | 200 | À ignorer : jamais un flux. La résoudre reviendrait à proposer une publicité comme serveur. |
| `engine.sadbaguette.com` | 6 | régie publicitaire | 200 | À ignorer : jamais un flux. La résoudre reviendrait à proposer une publicité comme serveur. |
| `bysezejataos.com` | 6 | **analysé — même mur** | 200,200 | même plateforme Byse que trakx.lol (même bundle `polyfills-D0Hh1EQe.js`). |
| `vudeo.co` | 4 | site mort | 0,0 | Aucune réponse (code 0,0). Rien à construire : le domaine ne répond plus. |
| `ashleyhardat.com` | 3 | bloqué / à construire | 200,200 | 302 Cloudflare vers une page de garde (755 o). Aucun lecteur. |
| `vudeo.ws` | 2 | site mort | 0 | Aucune réponse (code 0). Rien à construire : le domaine ne répond plus. |
| `openload.co` | 1 | site mort | 0 | Aucune réponse (code 0). Rien à construire : le domaine ne répond plus. |
| `streamango.com` | 1 | site mort | 0 | Aucune réponse (code 0). Rien à construire : le domaine ne répond plus. |

## Ce que ça change dans le pack

Rien : ces hôtes ne coûtent **aucun temps** aujourd'hui. Le pack ne les reconnaît pas, donc `extractors.resolve` rend `[]` immédiatement (`aucun extracteur pour …`). Les ajouter à une liste noire n'apporterait aucun gain — c'est une erreur de diagnostic tentante, et c'est pourquoi elle est notée ici.

## Les construire, dans quel ordre

1. **Byse** (`trakx.lol`, `bysezejataos.com`) — 39 occurrences, la plus grosse masse. Il faut lire le bundle `index-*.js` (308 ko) et reproduire l'appel signé de `/e/<id>`. Faisable, mais c'est du travail d'ingénierie inverse, pas un correctif.

2. **Abyssplayer** (`player.abyssplayer.com`) — 10 occurrences. Le blob `datas` est déchiffré par `iamcdn.net/player-v5/abyssplayer.stream.js` ; il faut porter ce déchiffrement dans le pack.

3. **Rien** pour `vudeo.*`, `upvid.co`, `ninjastream.to`, `sbfull.com`, `sbspeed.com`, `sbthe.com` : domaines morts, vérifiés sans réponse.

4. **Jamais** `a.adtng.com`, `creative.whitetrafsa.com`, `engine.sadbaguette.com`, `fapgoat.com` : régies publicitaires.

## Serveurs « oubliés » (vérifiés à part)

`tools/serveurs_oublies.js` relit la page de l'épisode et résout **tous** ses lecteurs, y compris ceux que `loadLinks` ne rend pas. Sur `hdss` et `frembed`, les seuls lecteurs en plus sont le **même** embed Frembed répété (avec et sans barre oblique finale) : aucune omission réelle. Le plafond « arrêt à trois flux » n'a donc rien coupé sur ces deux sources.

## Ce que l'ingénierie inverse a donné (2026-12-29)

### Abyssplayer — format résolu, lien non livrable

`tools/abyss_decode.js` fait tout le chemin, hors application :

```
datas (base64) → texte JSON {slug, md5_id, user_id, media:"<chiffré>"}
               → media : AES-256-CTR, clé md5(hex) de "user_id:slug:md5_id",
                 IV = les 16 premiers octets de la clé
               → clair : {"mp4":{"sources":[{label,res_id,size,codec,path,url}],
                          "domains":[…],"fristDatas":[…],"services":[…]}}
               → URL : sources[].url + "/" + sources[].path
```

Exécution réelle sur `player.abyssplayer.com/hnDtmYuKhP` : clé
`md5("231153:hnDtmYuKhP:33264368") = 230c91073911a4903d3492a07c139dd6`,
deux sources (480p, 375 Mo ; 720p, 803 Mo), URLs en 206.

Le blocage n'est pas l'adresse, c'est le contenu : les premiers 64 Kio du
fichier sont chiffrés avec `md5(nom du fichier)` (même mode, même IV). Le
déchiffrement est vérifié — on retrouve `00 00 00 20 66 74 79 70` (`ftyp`) et
`mp42` — mais l'application n'a **aucun mandataire** pour réinjecter ces octets
dans le flux. Servir l'URL nue donnerait un lecteur qui cale sur une tête
illisible : exactement le « mauvais lien » que le pack s'interdit.

### Byse — le mur est l'attestation, pas les sélecteurs

`tools/byse_sonde.js` déroule la chaîne en direct (exemple réel sur
`bysezejataos.com/e/qx7q3w51mwvx`) :

```
1. page        HTTP 200, 5 064 o, aucun média dans le HTML
2. details     HTTP 200 → frame ahetxy.org/z01/…, direct_base hello.ahetxy.org
3. settings    HTTP 403 sans les en-têtes de la frame
4. challenge   HTTP 200 → challenge_id + nonce (24 o), operation access_challenge
5. → il faut une signature ECDSA P-256 du nonce avec une clé d'appareil,
   puis /embed/captcha et /embed/playback
```

Ce n'est pas une question de motifs : l'étape 5 lie la requête à une empreinte
d'appareil et à un captcha. Rien de tout cela n'est faisable depuis une
extension qui ne dispose que de `http.get`. Conclusion : **on ne livre pas**, et
c'est écrit ici pour que personne ne refasse le chemin.
