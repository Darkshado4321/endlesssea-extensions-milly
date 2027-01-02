# Canal Milly v173 — le service de rendu qui manquait, et six sources de plus

Publié le 2027-01-02. Index `v173` : **158 sources vérifiées** (152 en v172),
**322 en travaux** (328 en v172).

## 1. Ce qui bloquait vraiment : le service de rendu n'existait pas

Le harnais appelle `http.getRendered(url, …)`, qui interroge
`ES_RENDER_URL` — par défaut `http://127.0.0.1:8791/render?url=…`. **Ce service
n'était pas dans l'atelier.** Toutes les sources dont le catalogue ou le lecteur
est monté en JavaScript étaient donc mesurées « aucune carte » / « aucun lien »,
alors que l'application, elle, rend la page dans une WebView. Trente-huit sources
du canal « en travaux » étaient dans ce cas.

`tools/render-service.py` comble ce trou : Playwright + Chromium, agent
utilisateur de l'application, images/polices/médias non téléchargés (trois fois
plus rapide). Playwright **sync** est lié à son fil de création et le serveur est
multi-fils — d'où un fil unique propriétaire du navigateur et une file de
requêtes (première version : `cannot switch to a different thread`, 100 % des
rendus en erreur).

Effet mesuré : `animedekho`, `anipm`, `anisnatch` passent de « aucune carte » à
« fiche sans lien » ; plus aucun `RENDU 85o` (la taille d'un message d'erreur).

## 2. Deux correctifs de fond dans le moteur

**Comparaison par domaine, pas par hôte.** `aflamk1` sert sa page sur
`ar.aflamk1.net` et ses fiches sur `www.aflamk1.net` : comparés à la lettre,
*aucun* lien ne passait et le catalogue restait vide. Les hôtes sont désormais
comparés sur le domaine d'enregistrement (`exemple.tld`) — les alias
`www.` / `ar.` / `fr.` d'un même site sont donc acceptés. `aflamk1` :
**24 fiches** au lieu de 0.

**Catalogues chargés en AJAX (famille KVS).** La page d'accueil d'un tube KVS ne
contient aucune vignette : les fiches arrivent par
`/?mode=async&function=get_block&block_id=list_videos_…&from=1`. Nouveau repli
`kvsCards()` : quand aucun sélecteur ne rend de carte et que la page porte un
`data-block-id`, le bloc est demandé directement (32 ko, 24 fiches sur
`aflamk1`). C'est un gabarit partagé par des centaines de tubes, pas un cas
particulier.

Limite honnête : sur ces sites les liens `get_file/…` redirigent vers l'accueil
sans session (vérifié avec `Referer` de fiche, `Origin`, et sans en-tête) — le
catalogue s'affiche, la lecture reste protégée. `aflamk1` reste donc **en
travaux**, avec un catalogue qui fonctionne.

## 3. Six promotions

`adulttube` (MP4 `wtfpass`), `fapality` (`m.fapality.com/get_file`), `netfapx`
(`videos.netfapx.com`), `nudevista` (HLS `bcvcdn.com/playlist.m3u8`), `sxyprn`
(MP4 `bkcdn.net`), `tubepornclassic` (`get_file`). Toutes passées par
`tools/verifie_promotion.js` : playlist `#EXTM3U`, type `video/*` ou frappe
`ftyp` — jamais un simple 200.

Refusées malgré un lien qui répond : `aflamk1`, `anipm`, `animedekho`,
`anisnatch`, `pornhub`-like déjà promues, plus 37 « LIEN-SANS-FLUX » (pages de
téléchargement, flux protégés par session).

## 4. Mesure

| Canal | OK | Total |
|---|---|---|
| vérifié (`audit/diag-v173-131.tsv`) | **127** | 131 |
| travaux (`audit/promotion-v174.tsv`) | 9 promouvables | 328 |

Le canal vérifié gagne trois sources par rapport à v172 — `coflix` repasse
(irrégulière), `pornbimbo` est de nouveau joignable, et **`turkporno` rend un
lien** (la page Veev a répondu une fois sans défi). Aucune régression.

## 5. Outils livrés

- `tools/render-service.py` — le service de rendu attendu par le harnais ;
- `tools/verifie_promotion.js` — porte de promotion (sondage borné à 2 ko,
  seconde chance avec `Origin` pour les CDN qui l'exigent) ;
- `tools/diagnostic_rapide.js` — sondage borné : `rawFetch` avalait le corps
  entier et le processus était tué par le noyau (code 137) sur les gros MP4 ;
  trois relevés ont été interrompus avant ce correctif.

## 6. Vérifications avant publication

- 480 entrées (158 + 322), **0 doublon**, `sha256` et taille de chaque script
  comparés au fichier servi : **0 anomalie**.
