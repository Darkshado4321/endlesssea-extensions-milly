# Canal Milly v172 — 21 sources sortent des « travaux »

Publié le 2027-01-02. Index `v172` : **152 sources vérifiées** (131 en v171),
**328 en travaux** (349 en v171). Aucun identifiant en double, empreintes des
480 scripts recalculées après construction.

## 1. Le bug trouvé en chemin : des gabarits d'URL vendus comme des flux

En repassant sur `asianpinay` (canal « en travaux »), la liste des serveurs
contenait ceci :

```
https://cdn.bokepindotv.com/${code}/master.m3u8
https://cdn.pinayporn.cc/${code}/master.m3u8
```

Ce ne sont pas des adresses : c'est le **texte du gabarit JavaScript** du
lecteur, recopié tel quel. Le lecteur en question (« pinay / geopf ») ne publie
aucune URL dans sa page : il assemble l'adresse à partir de son propre chemin.

Mesuré sur `player1.asianpinay.com/asianpinay/bHVub2tfMjAyNl8xMDgwcDo1MzA` :

```
/asianpinay/<code>  ->  https://cdn1.asianpinay.com/<code>/master.m3u8   (200, #EXTM3U)
```

Deux correctifs dans le moteur partagé (les 480 scripts en bénéficient) :

- **`geopfLinks()`** : reconnaît ce lecteur (sa page contient `finalSrc` **et**
  `cdn-downloads`/`cdn.geopf.com`/`HLS_SITES`), puis reconstruit l'adresse selon
  son propre routeur — `asianpinay`, `pinayflix`, `bokepindotv`, `pinayporn`,
  `sarapbabe`, `pinaytg`, `kaltokan`, `kantotin`, `katorsex` (HLS), `dramabox`
  (`/dramabox/<drama>/<ep>`), `<site>_<serveur>` (MP4 sur `cdn.geopf.com`, avec
  décodage du base64 qui porte parfois un `<video src="…">`) et le défaut
  `cdn-downloads`.
- **garde générique** dans `isNoiseUrl` : une URL qui contient encore
  `${…}`, `{{…}}`, `{mot}` ou `%s` n'est **jamais** proposée comme serveur.
  C'était la cause des 11 « liens » d'asianpinay ; il n'en reste qu'un, vrai.

## 2. La porte de promotion (`tools/verifie_promotion.js`)

Une source ne sort des travaux que si un lien **se comporte comme un flux** :

| Preuve acceptée | Preuve refusée |
|---|---|
| corps commençant par `#EXTM3U` (playlist HLS) | page HTML qui répond 200 (mirrored.to, page de téléchargement) |
| `content-type: video/*` ou `application/octet-stream` | publicité (`/ads/`, pré-roll) |
| premiers octets `ftyp` (MP4) ou `\x1aE\xdf\xa3` (MKV) | gabarit non interpolé (`${code}`) |

Le sondage lit **au plus 2 ko** puis coupe la connexion : `rawFetch` avalait le
corps entier, et sur le MP4 de `xmaza` le processus était tué par le noyau
(code 137) — la source paraissait plantée alors que son flux est bon.

## 3. Les 21 promues

`asianpinay`, `banglaplex`, `brazzers`, `freepornvideos`, `hentaibear`,
`justwatch`, `kalite18`, `mmsvibex`, `movieweb`, `oploverz`, `pimpbunny`,
`pornhub`, `pornoking`, `pornslash`, `redtube`, `seriestreaming`, `shesfreaky`,
`twistys`, `wookafr`, `xmaza`, `youporn`.

Preuves (dans `audit/verification-live.json`, champ `preuve`) : MP4 `phncdn`,
`ypncdn`, `rdtcdn` en 360p, HLS `vidzy.org` / `uqload.vc`, HLS
`cdn1.asianpinay.com`, page `esabyss` pour `banglaplex`.

Refusées malgré un lien qui répond : `abc`, `18eu`, `allclassicporn`, `4tube`,
`animeidhentai`, `animekai`, `animeplay`, `brazzpw`, `dudefilms`, `hentaiking`,
`hentaiwave`, `ixiporn` — la réponse n'est pas un flux (page ou 403 sans
`Referer`). Elles restent en travaux, ce qui est leur place.

## 4. Mesure des 480 sources

| Verdict | Sources |
|---|---|
| OK (`diag-v172-131.tsv`) | **124 / 131** du canal vérifié |
| OK (`diag-v172-travaux-tout.tsv`) | **53 / 349** des travaux |

Écarts avec v171 expliqués, aucun dû au moteur :

- `pornbimbo` : injoignable pendant la mesure (`fetch failed`, 20 s de délai) —
  mesuré deux fois, depuis deux chemins différents ;
- `coflix` : 1 lien sur certaines fiches, 0 sur d'autres (source irrégulière) ;
- `desisins` : repasse OK (intermittence du résolveur `myupload.us`) ;
- `asianpinay` : 11 gabarits → **1 vrai flux HLS**.

## 5. Vérifications avant publication

- `node --check` sur les 469 scripts régénérés ; 13 extensions officielles
  autonomes laissées telles quelles.
- Index : 152 `VERIFIED` + 328 en travaux = 480 entrées, **0 doublon**, `sha256`
  et taille de chaque script comparés au fichier servi : **0 anomalie**.
- Nouvel outil livré dans le dépôt : `tools/verifie_promotion.js`.
