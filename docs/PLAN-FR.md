# Priorité : le français d'abord, puis les gros catalogues

Décidé le 2026-12-31, sur demande : « **je veux que tu fasses les sources
françaises avant les autres, ou les extensions qui ont beaucoup de catalogue** ».

Ce document est la file d'attente de travail, dans l'ordre, avec pour chaque
source ce qui est mesuré aujourd'hui et ce qui bloque. Aucune ligne ne
s'appuie sur une impression : tout vient de `audit/` (sondes réseau) et du code
de `dist/`.

## Règle de mesure changée (à lire avant les chiffres)

Depuis l'application **2.0.35**, l'hôte fournit une vraie horloge
(`__host.sleep`, donc `setTimeout`/`clearTimeout`/`queueMicrotask`). Ma sonde
tournait jusqu'ici dans un bac à sable **sans horloge** — plus dur que
l'application : une source qui attend 300 ms avant de relire une page y était
déclarée morte à tort.

La sonde a donc un mode fidèle : `--inject timers` (horloge réelle, **et rien de
plus** : pas d'`URL`, pas de `Buffer`, pas de `TextDecoder`, que l'application
n'a toujours pas). C'est ce mode qui fait foi à partir d'ici.

Effet immédiat, mesuré : `hdss` **0 → 1 flux** et `animesama` **0 → 2 flux**
(elle rendait 2 serveurs mais un plafond de 4 lecteurs et une échéance à
minuterie cassée lui en faisaient perdre un).

## 1. Français — 30 sources, **10 rendent maintenant un flux vérifié** (contre 6)

### Réparé dans cette passe

| Source | Avant | Après | Ce qui a changé |
|---|---|---|---|
| **Anime-Sama** | 1 serveur (Vidmoly) | **2 serveurs vérifiés** (Vidmoly + SendVid) | le site déclare **5** lecteurs, la boucle s'arrêtait à 4 ; le code ne reconnaissait que le code `cv=` de Vidmoly. Chaque lecteur est maintenant identifié par son hôte (Vidmoly, SendVid, Sibnet, Voe, Lulu, VK…) avant résolution |
| **HDSS** | 0 flux (faux négatif) | **1 flux vérifié** (Uqload, VF) | mesure avec l'horloge de la 2.0.35 |
| **Coflix** | 0 flux | **2 flux vérifiés** | son API `playback?mode=server` répond de nouveau |
| **CpasMieux** | CASSÉ | **1 flux vérifié** | site revenu + horloge réelle |
| **Frembed** | 0 flux | **1 flux vérifié** | extension officielle : elle attendait un vrai minuteur |
| **FrenchStream** | 0 flux | **1 flux vérifié** | idem |
| **VostFree** | 0 flux | **1 flux vérifié** | idem |
| **Xalaflix** | PARTIEL | toujours PARTIEL | 1 lien, non vérifiable hors WebView |

### À faire, dans cet ordre (catalogue mesuré, puis blocage)

| # | Source | Cartes | Blocage constaté | Effort |
|---:|---|---:|---|---|
| 1 | **ADKami** | 200 | l'épisode ne publie qu'une redirection Crunchyroll : le site n'héberge plus de lecteur | fermé côté site |
| 2 | **CinemaFlix** | 56 | **site de téléchargement, pas de streaming** : aucune fiche ne porte de lecteur (seulement des liens de téléchargement derrière un compte à rebours) | fermé |
| 3 | **Papadustream** | 40 | lecteurs présents (`player-doodstream`, `player-filemoon`) mais derrière un **captcha d'intégration** révélé en JS | fermé |
| 4 | **Wiflix** | 52 | **le domaine a changé de site** : `wiflix.al` est un site de séances (aucun lecteur), l'ancien Wiflix s'appelle Flemmix et ses miroirs sont des copies | adresse à retrouver |
| 5 | **Molotov** | 43 | catalogue OK, fiche sans lecteur (compte requis) | bloqué |
| 6 | **FilmStreaming** | 30 | fiche sans lecteur dans le HTML | à investiguer |
| 7 | **ScanVF** | 38 | fiche sans lecteur | à investiguer |
| 8 | **AnimeVost** | 60 | catalogue seul, aucun lecteur publié | à investiguer |
| 9 | **MangaKawaii** | 24 | lecteur réservé aux comptes | bloqué |
| 10 | **VostFree** | 21 | lecteur en JS | à investiguer |
| 11 | **FrenchStream** | 18 | lecteur en JS | à investiguer |
| 12 | **Cinetimes**, **VoirFilm**, **Frembed**, **Xalaflix**, **M6+** | 12–20 | lecteurs non résolus par le pack | à investiguer |
| — | **Desicinemas**, **EmpireStreaming**, **FMTeam**, **HDS Streaming**, **AnimoFlix**, **SerieStreaming** | 0 | site en panne, captcha, Turnstile, ou accueil vide | fermé |

## 2. Gros catalogues (toutes langues), après le français

Tri par nombre de cartes mesurées : la priorité suit le volume de catalogue que
l'utilisateur voit, pas la popularité supposée du site.

| Source | Cartes | Verdict | Note |
|---|---:|---|---|
| `aniworld` | 52 | PARTIEL | catalogue de référence, 0 flux |
| `daddylive` | 57 | OK | direct, jeton qui expire |
| `documentaryworld` | 27 | PARTIEL | 33 cartes fantômes retirées en v158 |
| **Movix** | 43 | PARTIEL | **23 liens trouvés par l'API, 0 vérifié** : c'est le prochain gros gain possible |

## 3. La question des « 5 » (sources trop petites)

Constaté sans le comprendre encore : quelques sources n'affichent presque rien
(1 à 5 cartes). Liste mesurée, à traiter au cas par cas :

| Source | Cartes | Verdict |
|---|---:|---|
| AnimeDekho, Animesalt, DudeFilms, ixiporn, Nkiri, Piratexplay, KinkySpa, PMVHaven | 1 | la page d'accueil ne rend qu'une carte |
| Anichi, Hindmoviez, SoundCloud, EroticTube, Fulltube | 2 | idem |
| ABC, JAVHd, Oneplay, TopCartoons | 3 | idem |
| FreeDocumentaryVault, Free Music Archive | 4 | idem |
| MovieWeb, XHamster | 5 | idem |

Hypothèse à vérifier pour chacune : soit la source n'a qu'une rubrique (et la
rubrique ne contient qu'un élément), soit la pagination n'est pas lue
(`pageMode`), soit le sélecteur ne prend que la première rangée.

## 4. Deux sources trop lentes pour la sonde (et pour l'utilisateur)

`movix` (43 cartes) et `voirfilm` (20 cartes) **ne sont pas cassées** : avec
l'horloge réelle, leur catalogue passe par un rendu de page **par rubrique**
(11 rubriques pour Movix), et la sonde — comme l'application — dépasse le
plafond. Leur verdict mesuré est conservé tel quel, et ils passent en tête de la
file après le français :

1. rendre **une seule fois** la page d'accueil et en déduire toutes les rubriques,
   au lieu d'un rendu par rubrique ;
2. ou lire le catalogue par l'API quand le site en a une (Movix en a une pour ses
   fiches, pas encore pour son catalogue).

## 5. Faux flux écartés (passe BI)

Trois familles de liens ne doivent plus jamais compter comme un flux, et sont
maintenant filtrées dans le moteur :

- **chemins d'aperçu** des CMS (`/media/videos/tmb/…`, `/previews/`, `/samples/`,
  `/trailers/`) — boucles de trois secondes de 130 à 260 ko (drtuber, iceporn, hd21) ;
- **CDN publicitaires** (`adtng.com`, `exoclick`, `trafficjunky`, `juicyads`,
  `adsterra`…) — la page publie une pub vidéo au milieu du contenu
  (jizzbunker, underhentai, xmoviesforyou) ;
- **vidéos d'exemple** (`vjs.zencdn.net`, `test-videos.co.uk`).

S'y ajoute la règle de taille (seuil 900 ko) déjà en place. Sources remontées
grâce à ces filtres : `eporner` et `xmoviesforyou` (vrais fichiers vérifiés).
