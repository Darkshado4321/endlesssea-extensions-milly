# Campagne multi-contenus — 2026-12-29

Chaque source jugée sur **plusieurs** contenus : 3 fiches prises dans des rubriques différentes, et jusqu'à 3 payloads par fiche (premier épisode, dernier épisode, épisode du milieu). Les liens sont revérifiés comme le fait l'application (requête `Range`, manifeste HLS ou type vidéo).

| source | verdict | fiches | saisons max | épisodes max | liens | vérifiés | types |
|---|---|---:|---:|---:|---:|---:|---|
| animegg | verifie | 3 | 5 | 863 | 20 | 13 | ANIME |
| animesama | verifie | 3 | 2 | 24 | 4 | 4 | ANIME |
| badtv | verifie | 3 | 1 | 10 | 7 | 7 | MOVIE |
| blogdepelis | verifie | 3 | 1 | 1 | 2 | 2 | MOVIE |
| coflix | verifie | 3 | 1 | 1 | 2 | 2 | MOVIE |
| cpasmieux | verifie | 3 | 1 | 16 | 5 | 5 | MOVIE,SERIES,ANIME |
| effedupmovies | casse | 0 | 0 | 0 | 0 | 0 | MOVIE |
| evooli | verifie | 3 | 1 | 1 | 3 | 3 | MOVIE |
| extractors-pack-milly | casse | 0 | 0 | 0 | 0 | 0 |  |
| fapgoat | verifie | 3 | 1 | 1 | 45 | 6 | MOVIE |
| freevideo | verifie | 3 | 1 | 1 | 23 | 6 | MOVIE |
| frembed | verifie | 3 | 1 | 8 | 7 | 7 | MOVIE,SERIES |
| frenchstream | verifie | 3 | 1 | 8 | 5 | 5 | MOVIE,SERIES,ANIME |
| fyptt | verifie | 3 | 1 | 1 | 1 | 1 | MOVIE |
| hdss | verifie | 3 | 1 | 8 | 14 | 8 | MOVIE,SERIES |
| hianime | verifie | 3 | 1 | 12 | 10 | 6 | ANIME |
| hiwebxseries | verifie | 3 | 1 | 1 | 4 | 3 | MOVIE |
| hobybuchanon | verifie | 3 | 1 | 1 | 6 | 6 | MOVIE |
| internetchicks | verifie | 3 | 1 | 1 | 6 | 3 | MOVIE |
| kinkyspa | verifie | 3 | 1 | 1 | 12 | 6 | MOVIE |
| kopeda | verifie | 3 | 1 | 1 | 3 | 3 | MOVIE |
| letmejerk | verifie | 3 | 1 | 1 | 6 | 3 | MOVIE |
| maheir | verifie | 3 | 1 | 1 | 3 | 3 | MOVIE |
| mofos | verifie | 3 | 1 | 1 | 24 | 4 | MOVIE |
| nekosama | verifie | 3 | 5 | 96 | 18 | 18 | ANIME |
| notmik | verifie | 3 | 1 | 1 | 3 | 3 | MOVIE |
| papystreaming | verifie | 3 | 1 | 1 | 3 | 3 | MOVIE |
| pinoymoviepedia | verifie | 3 | 1 | 4 | 4 | 4 | MOVIE |
| pmvhaven | verifie | 3 | 1 | 1 | 3 | 3 | MOVIE |
| rarefilmm | verifie | 3 | 1 | 7 | 28 | 10 | MOVIE |
| samehadaku | verifie | 3 | 1 | 13 | 9 | 9 | ANIME |
| toontales | verifie | 3 | 1 | 1 | 3 | 3 | ANIME |
| tubi | verifie | 1 | 1 | 1 | 12 | 2 | MOVIE |
| voiranime | verifie | 3 | 1 | 4 | 7 | 4 | ANIME |
| vostfree | verifie | 3 | 1 | 24 | 1 | 1 | ANIME,MOVIE,SERIES |
| xmoviesforyou | verifie | 3 | 1 | 15 | 2 | 1 | MOVIE |
| zdkserials | verifie | 3 | 1 | 38 | 13 | 9 | SERIES |

## Couverture des variantes

- fiches essayées : **103**
- films / one-shots (aucun épisode) : **1**
- fiches courtes (1 à 3 épisodes) : **74**
- fiches longues (> 50 épisodes) : **4**
- fiches multi-saisons (> 1 saison) : **5**
- épisode maximum rencontré : **863**

## Reprise après réparation du pont de rendu

Le premier passage a rendu `effedupmovies` en « cassé ». C'était un **faux négatif** : le serveur de rendu local (`tools/render_server.py`, port 8791) était en vie mais son navigateur était mort — `TargetClosedError`. Redémarré, la source rend 12 cartes et des flux vérifiés. Reprise ciblée sur 6 sources sensibles :

| source | verdict | fiches | épisodes max | liens | vérifiés |
|---|---|---:|---:|---:|---:|
| coflix | verifie | 3 | 1 | 3 | 3 |
| effedupmovies | verifie | 3 | 1 | 1 | 1 |
| rarefilmm | verifie | 3 | 7 | 28 | 10 |
| cpasmieux | verifie | 3 | 2 | 2 | 2 |
| xmoviesforyou | verifie | 3 | 15 | 2 | 1 |
| tubi | verifie | 3 | 48 | 59 | 10 |
