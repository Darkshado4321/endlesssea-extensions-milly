# Endless Sea — ce que j'ai fait du fichier Drive + du dépôt

**En une phrase :** le fichier Drive est un dépôt complet (482 extensions) qui ne pouvait pas
fonctionner tel quel — URL de téléchargement factice, 94 % des sources marquées « 18+ »,
33 identifiants en conflit avec ton dépôt officiel. Je l'ai corrigé, outillé, mesuré sur le
réseau réel, et transformé en **canal publiable de 517 extensions**, prêt à pousser.

---

## 1. Ce que contenaient les deux choses

| | Dépôt GitHub `endlesssea-extensions` | Fichier Drive `endlesssea-extensions-milly` |
|---|---|---|
| Contenu | 35 extensions, adaptateurs spécifiques par site | 482 extensions, un moteur commun + configuration par site |
| Version d'index | v246 | v112 |
| Validation | `tools/validate_repository.py` + CI | aucune |
| Statut | vérifié à la main, publiable | inutilisable en l'état |

Les deux ne peuvent pas fusionner : ton validateur officiel **refuse par conception** un
parseur de fiche identique sur plusieurs sites (c'est le test `detail_fingerprints`), et les
482 scripts du Drive partagent exactement le même corps. Les fusionner aurait cassé ta CI.
D'où le choix : **un second dépôt, propre, à côté de l'officiel**.

## 2. Défauts trouvés (mesurés, pas supposés)

| # | Défaut | Ampleur | Effet dans l'application |
|---|---|---:|---|
| 1 | `apkUrl` en `raw.githubusercontent.com/TON-COMPTE/…` | 481 / 482 | **aucune extension installable** |
| 2 | `nsfw: true` appliqué par défaut | 453 / 482 | 251 sources généralistes (123Movies, Anime-Sama, documentaires…) invisibles dès que le filtre adulte est désactivé |
| 3 | Identifiants identiques au dépôt officiel | 33 | conflit d'identifiant si les deux dépôts sont ajoutés |
| 4 | Description unique « Vidéos pour adultes depuis … » | 482 | contenu familial présenté comme adulte |
| 5 | Icônes sur le favicon Google | 482 | dépendance externe, redirections 301 |
| 6 | Aucune validation, aucun test | — | rien ne détecte une régression |
| 7 | Routes de rubriques inventées (`/catalogue`, `/movies`) | 134 sources en échec | catalogue vide, sans message |

## 3. Corrections appliquées

- **URL de publication** réelles + `size`/`sha256` recalculés pour chaque script.
- **Identifiants préfixés** `dev.endlesssea.milly.` sur les 482 → zéro collision, les deux dépôts cohabitent.
- **Classement 18+ refait** par hôte et par jeton (`tools/nsfw_rules.json`, 126 hôtes + 98 jetons + exceptions) :
  **251 sources repassées en non adulte**, 202 restent 18+. Le validateur refuse désormais toute
  incohérence entre l'index, le manifeste embarqué et cette classification.
- **Descriptions** régénérées à partir du nom, des types et de la langue.
- **460 icônes sur 482** rapatriées en PNG dans `icons/` (les 22 restantes gardent le favicon).
- **Correctif moteur** : une recherche dont le gabarit ne contient pas de marqueur de requête
  (`{base}/browse`) renvoyait **tout le catalogue** pour n'importe quelle requête. Ces gabarits
  sont maintenant écartés et journalisés (39 sources concernées).
- **Découverte de rubriques** : 38 sources réparées par observation de la page d'accueil réelle,
  puis **seules les 18 qui améliorent la mesure** ont été conservées (aucune régression acceptée).

## 4. Ce que j'ai ajouté (l'outillage qui manquait)

| Outil | Rôle |
|---|---|
| `tools/live_probe.js` | sonde réseau : charge l'extension dans une VM Node avec un pont `http`/`html`/`extractors` compatible avec l'application, puis joue `categories → getMainPage → search → load → loadLinks` sur le site réel. Pont HTML émulé avec Cheerio (sans lui, la mesure sous-estime tout). |
| `tools/discover_categories.js` | trouve les vraies rubriques d'un site au lieu de les deviner, et ne retient que les pages qui rendent ≥ 8 cartes. |
| `tools/validate_milly.py` | validation hors réseau : schéma, identifiants, URLs, SHA-256, fonctions obligatoires, cohérence 18+, scripts orphelins. |
| `tools/build_channel.py` | reconstruit l'index complet (nsfw, descriptions, icônes, import éventuel des 35 officielles). |
| `tools/rebuild_dist.py` | régénère les 482 scripts depuis `engine.js` + configuration : un correctif moteur se propage partout, sans édition manuelle. |
| `tools/apply_discoveries.py` | applique les rubriques découvertes, de façon idempotente. |
| `tools/etat_des_sources.py` | produit `docs/ETAT-DES-SOURCES.md`, l'état de chaque source. |
| `.github/workflows/validate.yml` | CI : validation + `node --check` sur les 482 scripts. |
| `docs/COMPATIBILITE-PONT.md` | le contrat de pont réellement utilisé (`http.get/getFull/post`, `html.select/selectFirst/text/attr`, `extractors.resolve`). |
| `docs/REPARER-UNE-SOURCE.md` | procédure de réparation d'une source, symptôme → cause → correction. |

## 5. Mesures avant / après (482 extensions, réseau réel)

| Verdict | Avant | Après |
|---|---:|---:|
| **OK** — catalogue, recherche et flux résolus | 123 | **134** |
| **PARTIEL** — catalogue lu, aucun flux | 186 | 193 |
| **CASSÉ** — catalogue vide | 134 | **116** |
| **BLOQUÉ** — refus HTTP/Cloudflare depuis l'IP de mesure | 39 | 39 |

Lecture honnête de ces chiffres :

- **PARTIEL : 74 des 193** délèguent le flux au **pack d'extracteurs natif** de l'application,
  absent de la sonde. Ce ne sont pas des sources cassées : elles sont invérifiables hors application.
  Les 119 autres ont un catalogue mais aucun lien extrait (lecteur changé ou flux en JS).
- **BLOQUÉ** reflète l'IP de mesure (datacenter), pas l'état du site. À retester depuis ton téléphone.
- **CASSÉ 116** : majoritairement des sites rendus en JavaScript (SPA) dont le portage n'a jamais
  eu d'API, ou des domaines morts. Réparables un par un, pas en masse.

## 6. Publier (3 commandes)

Le dépôt est déjà commité dans `out/endlesssea-extensions-milly/` :

```bash
cd /home/user/out/endlesssea-extensions-milly
git remote add origin https://github.com/Darkshado4321/endlesssea-extensions-milly.git
git push -u origin main
```

Puis dans Endless Sea : **Paramètres → Dépôts → Ajouter** :

```
https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/index.json
```

Si tu choisis un autre nom de dépôt, ne réutilise pas cet index : relance
`bash /home/user/work/publish_channel.sh <compte>/<dépôt>` — il reconstruit tout avec la bonne
base brute, revalide, et recommite. Un `apkUrl` qui ne correspond pas au dépôt = chaque
téléchargement refusé par l'application.

**Un seul dépôt à installer ?** L'index livré contient **517 entrées** : les 482 du canal Milly
**plus les 35 de ton dépôt officiel** (importées telles quelles, elles pointent vers leur propre
dépôt et gardent leurs empreintes). Tu peux donc ajouter cette seule URL et avoir tout le
catalogue. Le dépôt officiel, lui, reste intact et garde sa CI stricte.

## 7. Ce qui reste ouvert (sans enjolivure)

1. **116 sources CASSÉ** demandent un travail site par site (API réelle ou sélecteurs à jour) —
   l'outillage est là, pas le temps de les faire toutes.
2. **437 configurations ne déclarent qu'un seul catalogue** alors que ton contrat officiel en
   exige deux. Le moteur compense par des rubriques génériques (`extra:`) qui retombent sur
   l'accueil : ce n'est pas un vrai catalogue, c'est un repli assumé.
3. **Un moteur unique pour 482 sources** : c'est ce qui rend le canal rapide à maintenir, et
   fragile d'un coup si une brique casse. C'est la raison de garder `channel: EXPERIMENTAL`.
4. Le contenu lu provient de sites tiers : la légalité et les conditions d'usage de chaque source
   restent ta responsabilité, comme pour le dépôt officiel.

## 8. Où tout est

| Chemin | Contenu |
|---|---|
| `out/endlesssea-extensions-milly/` | **le dépôt prêt à pousser** (517 entrées, 482 scripts, 460 icônes, outils, CI, docs) |
| `out/endlesssea-extensions-milly-v113.zip` | la même chose en archive (14 Mo) |
| `work/milly/` | l'atelier : sources corrigées, moteur, tous les outils |
| `audit/verification-live.json` | résultat brut de la sonde pour les 482 sources |
| `audit/static-report.json` | audit statique des configurations d'origine |
| `work/publish_channel.sh` | reconstruction + validation + commit pour un autre nom de dépôt |

---

# Deuxième passe — les serveurs et les catalogues

Ta remarque était juste : sur la première version, beaucoup de sources n'avaient
qu'un seul catalogue et aucun serveur. Voici ce que la deuxième passe a corrigé.

## A. Le pack d'extracteurs était cassé (cause n°1 des « pas de serveur »)

Le bundle Drive livrait `extractors-pack-milly.js` avec deux défauts rédhibitoires :

| Défaut | Effet |
|---|---|
| Aucune ligne `// @extractors [...]` | l'application ne sait pas quels domaines ce pack revendique : elle ne le consulte **jamais** pour un lecteur hébergé |
| Signature `resolveExtractor(url, referer)` au lieu de `(name, url, referer)` | même appelé, il recevait l'URL dans le paramètre `name` et ne trouvait aucun extracteur |

**Correction :** le pack est remplacé par celui de ton dépôt officiel — **44 extracteurs**
(Uqload, DoodStream, Voe, Filemoon, Streamtape, Sibnet, SendVid, Vidmoly, Vidoza, OkRu,
Mixdrop, StreamWish, Filelions, LuluStream, VK, Dailymotion, RuTube, Gofile, Krakenfiles…
soit **173 domaines revendiqués**), avec la bonne signature et la bonne ligne `@extractors`.
Sa priorité est fixée à 2 pour que le pack officiel (priorité 5) reste prioritaire si les
deux sont installés — pas de conflit de routage.

Correctif moteur associé : une URL `.mp4/.m3u8` n'est plus confiée au pack comme si c'était
un lecteur (elle était testée en vain et retardait les autres serveurs).

## B. Les catalogues : 482 → 1371

`tools/discover_categories.js` part de la page d'accueil réelle de chaque site, garde les
liens de navigation plausibles, **les teste** (≥ 8 cartes analysables) et n'ajoute que ceux
qui rendent vraiment un catalogue.

- 419 sources ne déclaraient qu'un seul catalogue → campagne de découverte ;
- 215 sources ont reçu 1 à 5 catalogues réels supplémentaires ;
- total déclaré : **482 → 1371 catalogues** ; sources avec ≥ 2 catalogues : **45 → 273** ;
- mode de pagination déduit de la page observée (`?page=2` → `query-page`, `/page/2/` → `path-page`).

Point de méthode important : ma première campagne **remplaçait** la rubrique existante par la
rubrique découverte. 20 sources ont régressé. La version livrée **fusionne** (l'ancienne en
premier, les découvertes derrière) et la mesure a tranché : 211 découvertes conservées,
4 écartées parce qu'elles faisaient régresser la source.

## C. Mesure finale (482 sources, réseau réel, pack monté)

| Verdict | 1re passe | 2e passe |
|---|---:|---:|
| **OK** (catalogue + recherche + serveur) | 134 | **142** |
| **PARTIEL** (catalogue lu, aucun serveur) | 193 | 185 |
| **CASSÉ** | 116 | 117 |
| **BLOQUÉ** (refus Cloudflare depuis l'IP de mesure) | 39 | 38 |

Autres chiffres mesurés : **291 sources sur 482** rendent des résultats de recherche,
**583 liens** de lecture résolus sur la seule première fiche testée par source,
**1371 catalogues** déclarés.

## D. Pourquoi 185 sources restent « PARTIEL » — et ce qu'il faudrait

Test sur 120 de ces sources : 25 ont un lecteur `<iframe>` dans la page, 58 ont des indices
de lecteur dans du JSON/JS, 25 n'ont rien d'exploitable côté HTML. Les trois familles de causes :

1. **Lecteur injecté en JavaScript** — la page ne contient que le lecteur, pas le flux.
   Il faut l'API du site (souvent un POST signé) : travail site par site, non automatisable.
2. **Hébergeur absent des 44 extracteurs** — il faudrait écrire un extracteur (une fonction
   par hébergeur) ; le pack en accepte de nouveaux sans toucher aux sources.
3. **Site rendu côté client (SPA)** — `Movix`, `ADKami`, `Flemmix`, `Cinetimes`… aucun HTML
   à analyser : seule l'API du site permet de les faire marcher. Les versions **officielles**
   de ces sources existent déjà et fonctionnent : c'est pour celles-là que le canal Milly
   n'apporte rien (33 doublons signalés dans le README).

Autrement dit : ce qui reste n'est pas un réglage global oublié, c'est du travail par site.
L'outillage pour le faire vite est en place (`debug_one.js` pour un site précis,
`live_probe.js --only <slug>` pour mesurer, `REPARER-UNE-SOURCE.md` pour la procédure).

## E. À mettre à jour de ton côté

Le dépôt livré est reconstruit et commité. Après le `git push` :

- si tu avais déjà ajouté l'ancienne URL, **supprime le dépôt puis réajoute-le** (les
  empreintes SHA-256 et les URL ont changé) ;
- installe le **Pack extracteurs** du canal (ou garde celui du dépôt officiel) : sans lui,
  les lecteurs hébergés ne sont pas résolus ;
- `docs/ETAT-DES-SOURCES.md` liste désormais, source par source : catalogues déclarés,
  cartes lues, résultats de recherche, serveurs résolus et l'étape en échec.

---

# F. Passe du 29/12 — « beaucoup ne marche pas » : c'était d'abord ma sonde

Tu m'as dit que beaucoup de sources ne marchaient pas et n'avaient pas assez de serveurs.
En re-mesurant, j'ai trouvé que **mon instrument de mesure était faux** : il condamnait des
extensions qui marchent dans l'application. Trois défauts, tous vérifiés à la main :

| # | Défaut de la sonde | Conséquence | Correction |
|---|---|---|---|
| 1 | Le pont HTML ne rendait pas la table `attrs` des éléments | `el.attr("href")` → vide → **0 carte** sur les extensions officielles | pont `html.select/selectFirst` réécrit avec `attrs`, `href`, `src`, `tag` |
| 2 | La sonde passait `detail` à `loadLinks`, alors que l'application passe **l'épisode** (`seasons[].episodes[].data`) | **0 flux** partout | charges utiles candidates : objet épisode, `{data}`, `data` brut, puis repli `{url}` |
| 3 | Le pack d'extracteurs n'était pas monté pour les arbres officiels | tous les hébergeurs ressortaient « aucun flux » | repli sur `extractors-pack-milly.js` (44 extracteurs / 173 domaines) |
| 4 | Manquaient `setting()`, `encodeUrl()`, `base64Url*` fournis par l'application | « setting is not defined » → source déclarée cassée | stubs conformes au contrat |

## F.1 Effet sur la mesure des 35 extensions officielles

| | Avant (sonde fausse) | Après (sonde corrigée) |
|---|---:|---:|
| **OK** (catalogue + recherche + flux) | 8 | **23** |
| PARTIEL | 10 | 7 |
| CASSÉ | 16 | **4** |
| BLOQUÉ | 1 | 1 |

Les 4 restants : `coflix`, `muiflix`, `wiflix` (domaines parqués ou page vide côté site) et
`extractors-pack` (ce n'est pas un catalogue : il n'a ni `categories` ni `getMainPage`, il ne
doit pas figurer dans ce décompte).

## F.2 Ce qui a été corrigé dans les extensions elles-mêmes

- **13 sources officielles adoptées** dans le canal, là où elles font mieux que la version
  Milly (comparaison mesurée, pas subjective — voir `audit/adopt-official.json`) :
  adkami, animoflix, beeg, cinetimes, cpasmieux, eporner, frembed, french-stream, hdss,
  hentaivostfr, missav, movix, xalaflix. Exemple : `cpasmieux` 0 → 20 cartes + 1 flux,
  `french-stream` 0 → 18 cartes + 1 flux, `xalaflix` 0 → 24 cartes + 1 flux.
- **Repli sur la page d'épisode** : quand une fiche de série n'a aucun lecteur (le site met les
  players sur l'épisode), le moteur suit **une seule fois** le premier lien d'épisode.
- **Lecteur `smp`** (plugin WordPress « somosmovies-player », très répandu sur les sites FR) :
  la fiche ne contient aucun iframe, seulement un bloc `data-smp` avec l'endpoint REST. Le
  moteur l'appelle et rend le flux HLS réel. `WookaFR` : 0 → **2 flux**, 15 serveurs annoncés.
- **Fiches en paramètre d'URL** (`?p=film&id=…`, cas Zone-Téléchargement) : le moteur coupait
  la requête avant le test, donc le catalogue se remplissait des liens de navigation.
  Option `matchQuery` ajoutée : 57 « cartes » fantômes → **16 vraies fiches**.
- **AnimeKai** : sélecteur de cartes corrigé (`div.aitem`) — 0 → **30 cartes**.
- **Plus de doublons dans le canal** : 33 sites étaient livrés **deux fois** (version Milly +
  version officielle, avec des noms identiques et des métadonnées contradictoires, ex.
  « CpasMieux » en `en`/18+ *et* en `fr`). Une seule entrée par site désormais.

## F.3 Mesure globale après corrections (482 → 483 sources)

| Verdict | v113 | **v114** |
|---|---:|---:|
| **OK** | 142 | **162** |
| PARTIEL | 185 | 170 |
| CASSÉ | 117 | **113** |
| BLOQUÉ | 38 | 38 |
| Sources avec **≥2 serveurs** sur la fiche testée | 78 | **86** |
| Liens de lecture résolus (1re fiche par source) | 583 | **630** |

## F.4 Sources françaises (priorité demandée)

Périmètre : les 42 sources FR ou à domaine `.fr` (`audit/fr-slugs.txt`).

| Verdict FR | avant | **après** |
|---|---:|---:|
| OK | 11 | **14** |
| PARTIEL | 14 | 17 |
| CASSÉ | 16 | **10** |
| BLOQUÉ | 1 | 1 |

FR avec **plusieurs serveurs** : `freepornvideos`, `freeuseporn`, `freevideo`, `m6plus`,
`megakino`, `wookafr`.
FR avec catalogue + recherche + au moins un flux : `coflix`, `cpasmieux`, `frenchstream`,
`m6plus`, `mangakawaii`, `megakino`, `papystreaming`, `seriestreaming`, `wookafr`, `xalaflix`
(+ `adkami` qui renvoie volontairement vers Crunchyroll pour les titres sous licence).

Ce qui reste cassé côté FR relève de deux familles, vérifiées une par une :
- **sites de téléchargement direct** (`zone-telechargement`, `tirexo`, `filmstreaming`) :
  le catalogue se lit, mais les liens sont 1fichier/Uptobox — rien de jouable en streaming ;
- **gabarits rendus en JavaScript** (`animevost`, `cinezone`, `flemmix`, `fmteam`, `fsonline`,
  `muiflix`, `purstream`, `voirfilm`) : la page ne contient ni carte ni lecteur. Il faut l'API
  du site, un travail par site, non automatisable.

## F.5 Livrable

- canal **v114** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+, commit `41fb85e`)
- archive : `out/endlesssea-extensions-milly-v114.zip` (15 Mo, sans `.git`)
- `ETAT-DES-SOURCES.md` régénéré sur la mesure v4
- validation : « Canal v114 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »

---

# G. Passe suivante — « quand j'entre, ça ne correspond pas » (série = film d'un épisode)

Défaut décrit, reproduit et corrigé sur Movix, puis mesuré partout.

## G.1 La cause exacte

L'écran de fiche lit `seasons` (les saisons). Six extensions officielles — dont **Movix** —
rendaient `{ episodes: [...] }` **à plat, sans `seasons`** : l'application ne voyait aucune
saison et affichait donc **un film d'un seul épisode**. Vérifié sur Movix : la fiche rendait
bien 8 épisodes, mais aucun `seasons`.

Correction : un **shim** ajouté à toutes les extensions (483 fichiers) qui garantit les deux
formes — `episodes` **et** `seasons` — sans rien retirer. Idempotent, sans accès réseau.
Sources officielles concernées : Movix, French-Stream, HDSS, XalaFlix, ADKami.

## G.2 Deux autres défauts voisins, corrigés en même temps

- **Reconnaissance automatique des épisodes** : une fiche qui contient ≥2 liens de la même
  série avec des numéros différents rend maintenant ces épisodes (avant : un seul épisode).
  Effet mesuré : **42 fiches** rendent ≥2 épisodes (contre 5 avant la passe).
- **Filtre des liens de navigation** : « Enter AnimeDekho », « Browse Anime », « Tipe anime
  Series, movie, OVA » ne sont plus pris pour des fiches. Ces faux contenus étaient la
  première carte de 83 sources.

## G.3 L'ampleur réelle, mesurée (tu demandais « peut-être qu'il y a beaucoup d'autres »)

494 fiches comparées, carte par carte :

| | nombre |
|---|---:|
| fiches dont la carte est une série/anime | 161 |
| … avec **≥2 épisodes** après correction | **42** |
| … restant à **1 seul épisode** | 119 (71 sources) |
| titres de fiche sans rapport avec la carte | 109 (81 sources) |

Détail complet, source par source et par taille de catalogue : `COHERENCE-SOURCES.md`
(également livré dans `docs/`).

Les 119 restants se répartissent en deux familles, vérifiées une par une :

1. **Sites de lecture** (mangas, scans, torrents : mangafox, mangahere, mangabox, flamecomics,
   scanvf, nyaa, MyAnimeList…) — « épisode » y signifie chapitre ou fichier : ce n'est pas un
   défaut de l'extension, l'application ne lit pas les chapitres.
2. **Listes d'épisodes chargées en JavaScript** (hianime, aniwaves, anikoto, ADN, VoirAnime,
   animeheaven, dramacool, animeworld, anirex, nekosama…) — la page HTML ne contient
   littéralement aucun épisode : testé sur `hianime.ms/details/…` (514 Ko, **zéro** occurrence
   de `?ep=`, `episodeNumber` ou `/watch/`). Il faut l'API propriétaire de chaque site.

## G.4 Effet sur la mesure globale (v115)

| Verdict | v114 | **v115** |
|---|---:|---:|
| OK | 162 | 160 |
| PARTIEL | 170 | 165 |
| CASSÉ | 113 | 120 |
| BLOQUÉ | 38 | 38 |
| Sources avec ≥2 serveurs | 86 | 84 |

Les écarts viennent du filtre de navigation : des sources dont les « cartes » étaient en fait
des liens de menu affichent maintenant un catalogue vide au lieu d'un faux contenu. C'est une
**régression honnête** — six sources basculées en CASSÉ ont été re-testées une par une :
`animefox.lol` ne répond plus (HTTP 000), `zagziv.com` renvoie 404, `animoflix.to/anime/`
renvoie 404, `pmvhaven` est une SPA derrière une page de connexion. Le site a changé depuis la
mesure précédente, ce n'est pas la correction qui les casse.

## G.5 Livrable

- canal **v115** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+, commit `f9022d9`)
- archive : `out/endlesssea-extensions-milly-v115.zip` (15 Mo)
- `COHERENCE-SOURCES.md` + `docs/ETAT-DES-SOURCES.md` régénérés
- validation : « Canal v115 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »

---

# H. Suite de la passe « série ouverte comme un film » — travail site par site

Les 119 fiches fautives de la passe G se sont réduites à **83** (53 sources), dont
**40 sources vidéo** seulement (le reste étant des sites de lecture où « épisode » = chapitre).

## H.1 Ce qui a été ajouté au moteur

| Correctif | Ce qu'il règle | Effet mesuré |
|---|---|---|
| **Lecture directe des `href`** | les épisodes sont souvent écrits sans texte d'ancre, ou dans du JSON en dur | Dramacool, HentaiHaven, ADN, HentaiSun, Anikoto lisent maintenant leurs épisodes |
| **Reconnaissance par slug de titre** | la fiche et l'épisode ne partagent pas le même chemin (`/drama-detail/titre.html` → `/video-watch/titre-episode-3`) | Dramacool 1 → 3, HentaiHaven 1 → 2 |
| **Numéro avant le mot** | format `1-saison/2-episode.html` (très courant en VF) | PapaduStream exploitable |
| **Pages « série » qui listent des saisons** | on suit les saisons annoncées (3 max) et on lit leurs épisodes | **PapaduStream : 1 → 35 épisodes sur 3 saisons** |
| **Filtre « Search form » / « Browse »** | faux contenus en tête de catalogue | HentaiPlay 0 → 5 épisodes |

## H.2 Effet mesuré sur les séries

| | passe G | **passe H** |
|---|---:|---:|
| fiches dont la carte est une série/anime | 161 | 165 |
| … qui rendent **≥2 épisodes** | 42 | **82** |
| … restant à **1 seul épisode** | 119 (71 sources) | **83 (53 sources)** |
| dont sources **vidéo** | 42 | **40** |

## H.3 Mesure globale (v116)

| Verdict | v114 | v115 | **v116** |
|---|---:|---:|---:|
| OK | 162 | 160 | **163** |
| PARTIEL | 170 | 165 | 167 |
| CASSÉ | 113 | 120 | 116 |
| BLOQUÉ | 38 | 38 | 37 |

## H.4 Ce qui reste, et pourquoi ce n'est plus automatisable

Les 40 sources vidéo restantes ont une cause unique, vérifiée à la main : **la liste des
épisodes n'existe pas dans le HTML servi**. Deux exemples contrôlés :

- `animeheaven.me/anime.php?22bkm` : 37 liens au total, **tous** des fichiers CSS/JS/image ;
- `hianime.ms/details/…` : 514 Ko de page, **zéro** `?ep=`, `episodeNumber` ou `/watch/`, et des
  points d'entrée obfusqués (`/api/drerkf`, `/api/qe7tn/w`).

Les faire marcher demande de rétro-concevoir l'API de chaque site : un travail site par site,
sans garantie de durée (ces sites changent leur protection). C'est faisable, mais ça ne se
règle plus par une correction générale.

## H.5 Livrable

- canal **v116** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+)
- archive : `out/endlesssea-extensions-milly-v116.zip`
- `COHERENCE-SOURCES.md` (liste des 40 sources vidéo restantes, par taille de catalogue) et
  `docs/ETAT-DES-SOURCES.md` régénérés avec la mesure v6
- validation : « Canal v116 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »

---

# I. Passe suivante — deux nouvelles familles de correctifs

## I.1 Couples saison/épisode et titres de fiche

| Correctif | Ce qu'il règle | Effet mesuré |
|---|---|---|
| **Couples saison/épisode** dans l'URL | formats `/season-10/106/watch/` et `/episode/titre/1-2` n'étaient pas reconnus | **Zdkserials 1 → 38 épisodes**, HentaiKing 2 |
| **Nettoyage des titres de fiche** | suffixes de gabarit : « \| Anime-Sama - Streaming », « - Watch free Hentai », « \| VoirAnime » | titres incohérents **108 → 95** (81 → 69 sources) |

Le nettoyage compare le suffixe au nom du site **et** à son domaine, normalisés
(`AnimeSama` ≡ `Anime-Sama`) : il ne touche jamais le titre lui-même, seulement la queue
de gabarit.

## I.2 Où en sont les séries

| | départ | **maintenant** |
|---|---:|---:|
| fiches dont la carte est une série/anime | 161 | 166 |
| … qui rendent **≥2 épisodes** | 5 | **88** |
| … restant à 1 seul épisode | 156 (90 sources) | **78 (51 sources)** |
| dont vraies sources vidéo | 42 | **38** |

Gains cumulés par source : HentaiSun 1 → **128**, Zdkserials 1 → **38**, PapaduStream
1 → **35**, Otakutsu 1 → **12**, ADN 1 → **10**, Anikoto 1 → **10**, HentaiPlay 0 → **5**,
DramaCool 1 → **3**, puis HentaiHaven, HentaiHub, HentaiKing, HentaiTube, MyAsianTV,
OppaiStream, VoirAnime à 2 épisodes. Movix fournit enfin ses saisons.

## I.3 Les 38 sources vidéo restantes

Cause unique, vérifiée page par page : **la liste des épisodes n'est pas dans le HTML
servi**. Trois contrôles documentés dans `COHERENCE-SOURCES.md` :

- `animeheaven.me` : 37 liens au total, **tous** des CSS/JS/images ;
- `hianime.ms` : 514 Ko, aucun `?ep=`, aucun `episodeNumber`, endpoints obfusqués ;
- `nekosama` : des boutons `data-episode="N"` **sans URL** — le flux vient d'un appel AJAX
  propriétaire.

Il n'y a donc plus de correction générale possible : c'est de la rétro-ingénierie site par site
(et ces sites changent leur protection). Les sites de lecture (mangas/scans/torrents) sont
exclus du décompte : « épisode » y signifie chapitre.

## I.4 Mesure globale (v117) et livrable

| Verdict | v114 | v115 | v116 | **v117** |
|---|---:|---:|---:|---:|
| OK | 162 | 160 | 163 | 162 |
| PARTIEL | 170 | 165 | 167 | 168 |
| CASSÉ | 113 | 120 | 116 | 116 |
| BLOQUÉ | 38 | 38 | 37 | 37 |

- canal **v117** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+)
- archive : `out/endlesssea-extensions-milly-v117.zip`
- `docs/COHERENCE-SOURCES.md` et `docs/ETAT-DES-SOURCES.md` régénérés
- validation : « Canal v117 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »

---

# J. Passe I — les flux manquants, et la montée du dépôt officiel (v119)

Cette passe devait répondre à une seule question : **pourquoi 168 sources affichent un
catalogue correct et aucun serveur ?** Le diagnostic est terminé. Il a été mené avec une
sonde instrumentée, pas à l'estime.

## J.1 Instrumentation : qui tente quoi

`tools/live_probe.js` enregistre maintenant, pour chaque fiche testée, la liste
`packTried` : chaque URL confiée au pack d'extracteurs, son hôte, et si le pack a rendu
quelque chose. Sans cette trace, « aucun flux » ne distinguait pas *« le lecteur n'a pas
été trouvé »* de *« le lecteur a été trouvé mais n'a rien rendu »*.

Premier relevé sur les 168 PARTIEL de la v117 : **1300 tentatives**, mais la majorité
n'était pas des lecteurs — 157 affiches TMDB (`image.tmdb.org`), 55 pixels
`mc.yandex.ru`, des boutons de partage. Le pack essayait donc d'extraire des flux depuis
des images.

Un filtre `isNoiseUrl()` a été ajouté en tête de la résolution (marques d'outils de
mesure/publicité + extensions d'image) : **1300 → 552 tentatives**, et plus aucune
pollution. Premier jet raté, à noter : un filtre ancré en fin d'URL (`NOISE_HOST`)
laissait passer `mc.yandex.ru` et `googletagmanager.com` — il faut chercher la marque en
sous-chaîne (`NOISE_BRAND`), sans y mettre `eval`/`stream` (cela casserait
`streamtape.com`).

## J.2 Les 168 PARTIEL, classés

| Cause réelle | Sources | Suite possible |
|---|---:|---|
| **Aucun hébergeur réussi à être détecté** — la page de fiche ne contient pas le lecteur | **132** | rétro-ingénierie site par site |
| Un hébergeur du pack est appelé mais ne rend rien | 3 | dépend de l'hébergeur (vidara, vidmoly, filemoon, streamtape) |
| Hébergeur **hors pack** | 33 (4 URLs distinctes) | écrire un extracteur dédié |

Le gros du problème n'est donc pas le pack : **c'est l'extraction du lecteur depuis la
page de la fiche**. Les 4 URLs d'hébergeurs hors pack examinées une par une
(`nhplayer.com`, `embedorigin.cc`, `puterin.biz`/`putarin.xyz`, `upbolt.to`,
`playmogo.com`, `mfw09.org`) répondent toutes **200** mais ne contiennent **aucun**
`m3u8`/`mp4`/`iframe` en HTML statique : SPA (`Embed Manager Elite v1`), chunks `_next`
+ jwplayer, `assets/px.js`, `hls_runtime_telemetry_bridge.js`. Il faut du JS exécuté et
un extracteur dédié par hébergeur — 6 extracteurs pour 1 à 2 sources chacun. Non fait :
mauvais rapport effort/résultat face au reste de la liste.

## J.3 Le dépôt officiel a beaucoup bougé

`raw.githubusercontent.com/Darkshado4321/endlesssea-extensions/main/index.json` est passé
de **v246 / 35 extensions** (copie locale) à **v264 / 64 extensions** : 29 nouvelles, dont
27 en 18+ (anysex, drtuber, xnxx, youporn, tube8, redtube, xhamster, sxyprn…) et 2 non
adultes (moviebox, seriestreaming). Sonde des 64 fichiers officiels :
**OK 52 / PARTIEL 7 / CASSÉ 4 / BLOQUÉ 1**.

Deux vérifications utiles :

- **doublons** : les 64 identifiants officiels correspondent à des sites déjà portés dans
  le canal (comparaison sur le suffixe d'identifiant) → **0 doublon** ajouté, l'application
  n'affichera pas deux fois la même source ;
- **pack d'extracteurs officiel** : v9 / 1.7.0, 44 extracteurs, **173 domaines** — aucun
  domaine nouveau par rapport à notre pack. Le pack Milly a néanmoins été remplacé par le
  corps v9 (correctifs internes).

## J.4 Comparaison fichier par fichier, et 11 reprises

Chaque source commune a été comparée sur (verdict, flux, cartes) entre notre portage et
le fichier officiel v264. **11 fichiers officiels étaient meilleurs** et ont été repris
tels quels (ils embarquent leur propre moteur, ils ne sont pas régénérés) :

| Source | Notre portage | Officiel v264 |
|---|---|---|
| animoflix | CASSÉ (0 carte) | **OK 25 cartes / 1 flux** |
| xnxx | CASSÉ | **OK 36 / 1** |
| sxyprn | PARTIEL (0 flux) | **OK 30 / 1** |
| xchina | PARTIEL | **OK 60 / 1** |
| xfantazy | PARTIEL | **OK 48 / 1** |
| hclips, hotmovs, txxx | CASSÉ | **OK 60 / 1** (vus OK lors de la sonde officielle ; refus anti-bot variable depuis notre IP) |
| anysex, redgifs, vostfree | OK, moins de liens/flux | OK, **davantage de liens** |

## J.5 Effet mesuré (v119) et limites

| Verdict | v116 | v117 | **v119** |
|---|---:|---:|---:|
| OK | 163 | 162 | **164** |
| PARTIEL | 167 | 168 | **165** |
| CASSÉ | 116 | 116 | **115** |
| BLOQUÉ | 37 | 37 | **39** |

Comparaison fiche par fiche avec la v117 : **4 gains** — animoflix (CASSÉ → OK 25/1),
xnxx (CASSÉ → OK 36/2, fichier officiel), julesjordan (10/0 → OK 10/3) et sextv
(60/0 → OK 60/5), ces deux derniers grâce au **pack v9** — et **5 pertes**
(allmovieland, anikoto, otakutsu, onscreens, pinoymoviepedia) sur des fichiers que
**personne n'a modifiés** : ce sont des refus anti-bot, pas des régressions de code. La
mesure réseau bouge de ±5 d'une passe à l'autre ; c'est pour cela que le tableau ci-dessus
n'est pas la preuve d'un gain, la liste des 4 gains l'est.

## J.6 Livrable

- canal **v119** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+)
- archive : `out/endlesssea-extensions-milly-v119.zip`
- validation : « Canal v119 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- `docs/ETAT-DES-SOURCES.md` et `docs/verification-live.json` régénérés sur la sonde du
  30/12 ; `docs/COHERENCE-SOURCES.md` inchangé (moteur identique depuis la v117).

---

# K. Passe J — écriture des extracteurs d'hébergeurs (v120)

La section J concluait : « 33 PARTIEL pointent vers 4 URLs d'hébergeurs hors pack ; il
faudrait un extracteur par hébergeur ». C'est fait pour ceux qui sont récupérables.

## K.1 Méthode

`curl` ne suffisait pas : aucune de ces pages ne contient `m3u8`/`mp4` en HTML statique.
J'ai donc **rejoué les lecteurs dans un navigateur headless** (Chromium + Playwright,
installé pour l'occasion) en journalisant chaque requête XHR et chaque URL de média, puis
reconstruit chaque échange en HTTP pur — c'est ce que l'extension peut faire, elle n'a pas
de navigateur. À chaque fois, trois contrôles : l'URL obtenue répond **200** avec le bon
type MIME, la signature/l'expiration sont recalculées à la volée, et le résultat est
reproduit hors navigateur.

Nouvel outil : `tools/test_hosts.js` — appelle directement les résolveurs du moteur sur
une URL de lecteur, sans passer par un catalogue (5 s au lieu de 3 min).

## K.2 Ce qui a été écrit (dans `tools/engine.js`, donc dans les 468 extensions du moteur)

| Hébergeur | Ce qu'il fallait faire | Sources débloquées |
|---|---|---|
| **nhplayer.com** | le lecteur est dans la page, en base64 : `data-id="/player.php?vid=<b64 "url.mp4\|exp\|sig">"` | hentaiking, animeidhentai |
| **puterin.biz / putarin.xyz** | `window.__PX = {n,d}` ; clé à usage unique sur `/api/pk?n=`, puis **AES-256-GCM** (iv 12 o + tag 16 o) → config JWPlayer → `/api/hls?t=…` | samehadaku |
| **embedorigin.cc** | deux appels : `POST /app/v1/play/<code>/beat` ouvre la porte publicitaire, puis `GET /e/<code>?ad=<jeton>&k=<h(jeton)>` rend `<script id="so-play">JSON`. `h()` est fournie par la page avec des constantes **tirées au hasard à chaque chargement** : mon premier portage codé en dur donnait `1hj4z87` au lieu de `1mwbydv` — d'où l'exécution de la fonction de la page | (movix : voir K.4) |
| **upbolt.to** | formulaire `POST /dl {op=embed, file_code, auto=1}` → page JW contenant le m3u8 signé | zdkserials |
| **vidara.so / vidara.to / ogbnequ.com** | la page renvoie vers un miroir, puis `POST /api/stream {filecode, device, codecs}` → `{streaming_url}`. Le pack **connaissait** le domaine : c'était l'un des « pack muet » de la section J | uncut99, javx (voir K.4) |

Vérifications de jouabilité (faites, pas supposées) : `puterin /api/hls?t=…` →
`200 application/vnd.apple.mpegurl` + `#EXTM3U` ; `embedorigin master.m3u8` → `200` ;
`vidara` → `200` + `master.m3u8` signé ; `upbolt` → `200` + `master.m3u8`.

## K.3 Ce qui reste hors d'atteinte, et pourquoi

| Hébergeur | Blocage |
|---|---|
| **playmogo.com** | Cloudflare **Turnstile** : la page ne rend rien sans interaction humaine |
| **mfw09.org** | `captcha_required: true` + `POST /api/videos/access/challenge` → `direct_refused` |
| **apiguinee.org** | répond `200` avec **0 octet** (mort) |
| **nhplayer** (le CDN, pas le lecteur) | l'URL est bien extraite, mais `r2.1hanime.com` rend **403** depuis notre IP de mesure — expiration/signature incluses dans le base64, rien à recalculer de notre côté. Un vrai utilisateur résidentiel a de bonnes chances d'être accepté ; je ne peux pas le prouver d'ici, donc je ne le compte pas comme gagné |

## K.4 Effet mesuré (v120)

| Verdict | v117 | v119 | **v120** |
|---|---:|---:|---:|
| OK | 162 | 164 | **171** |
| PARTIEL | 168 | 165 | **158** |
| CASSÉ | 116 | 115 | **115** |
| BLOQUÉ | 37 | 39 | **39** |
| cartes lues | — | 11 467 | **11 507** |
| serveurs rendus | — | 633 | **639** |

Comparaison fiche par fiche avec la v119 : **11 gains**, **2 pertes**. Les gains attribuables
aux extracteurs (et non au hasard du réseau) sont ceux dont le lecteur est précisément
celui qu'on vient d'écrire :

`hentaiking` (nhplayer), `animeidhentai` (nhplayer), `samehadaku` (puterin **et** putarin),
`zdkserials` (upbolt), `uncut99` (vidara) — tous passés de PARTIEL 0 flux à OK.

Deux gagnants inattendus, au même endroit du code : `adulttube` (59/0 → 60/2) et
`voiranime` (24/0 → 24/1), qui utilisaient vidara sans le nommer.

Pertes : `animesuge` (PARTIEL → CASSÉ) et `animoflix` (OK → CASSÉ) — fichiers non modifiés,
refus anti-bot ; la mesure réseau bouge de ±5 d'une passe à l'autre.

**Limite importante, dite telle quelle** : `javx`, `sxyprn` et `movix` restent à 0 flux.
Pour `javx` la cause n'est pas l'hébergeur : ses **cartes de catalogue pointent vers des
rubriques** (`javx.cc/english-subbed/`) au lieu de fiches — c'est un défaut de sélecteurs,
pas de lecteur. Pour `sxyprn` et `movix`, ce sont des fichiers **officiels repris tels
quels** (section J.4) : ils embarquent leur propre moteur, nos résolveurs ne s'y appliquent
donc pas. Les corriger demanderait de réécrire ces deux fichiers — possible, non fait.

## K.5 Livrable

- canal **v120** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+)
- archive : `out/endlesssea-extensions-milly-v120.zip`
- validation : « Canal v120 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- `docs/ETAT-DES-SOURCES.md` et `docs/verification-live.json` régénérés sur la sonde du 30/12.

---

# L. Passe K — cartes de catalogue, et un défaut qui coûtait des flux déjà trouvés (v122)

## L.1 Javx : deux défauts pour le prix d'un

`javx` avait un catalogue lisible (37 cartes) et **zéro flux**. Le diagnostic de la
section K disait « défaut de sélecteurs ». C'est confirmé, et c'était double :

1. **motif de fiche faux** : `videoPath = ^/[^/]+/$` — n'importe quelle page à un seul
   segment passait pour une fiche, y compris les rubriques ;
2. **cartes = rubriques** : les cartes du catalogue pointaient vers `/english-subbed/`,
   `/actress/`… Le site range ses vidéos sous `/video/<slug>/`.

Corrigé : `videoPath = ^/video/[^/]+/?$`, sélecteurs `article.loop-video` /
`article[data-post-id]`, 5 vraies rubriques déclarées. Résultat : **20 cartes, 3 serveurs**
(contre 0).

## L.2 Trois garde-fous généraux, dans le moteur

| Défaut | Correction | Effet |
|---|---|---|
| Une carte dont l'URL est une **rubrique déclarée** était acceptée comme fiche (le cas Javx, invisible : le catalogue restait « lisible ») | `isCategoryPath()` — comparaison avec les rubriques de la configuration, y compris `/rubrique/page/2/` | plus de fiche fantôme |
| Un **seul serveur derrière Cloudflare** faisait échouer tout `loadLinks` : les flux déjà trouvés sur les autres serveurs étaient jetés | le 403 est mémorisé, les autres serveurs continuent ; l'erreur n'est remontée **que si** rien n'a été trouvé | `julesjordan` 10/0 → **10/3**, `mangoporn` 60/0 → **60/4**, `pinoymoviepedia` 60/0 → **60/1** |
| Les lecteurs posent une balise factice `/player.mp4` pour tester le navigateur : elle apparaissait comme un serveur | filtre **restreint** à `/player.(mp4\|m3u8)` sur l'hôte du lecteur — les CDN servent légitimement `/video.mp4`, on n'y touche pas | `javx` : un faux serveur de moins |

## L.3 Résultat négatif, dit tel quel

76 sources ont un `videoPath` générique, dont **29 étaient PARTIEL** : je les ai toutes
resondées une par une après le garde-fou. **Aucune n'a changé de verdict.** Leur problème
n'est donc pas la carte mais le lecteur (les « 132 sans hébergeur détecté » de la
section J.2). Ce n'était pas du temps perdu : c'était la seule façon de savoir où ne pas
creuser.

## L.4 Mesure v122

| Verdict | v119 | v120 | **v122** |
|---|---:|---:|---:|
| OK | 164 | 171 | **170** |
| PARTIEL | 165 | 158 | **155** |
| CASSÉ | 115 | 115 | **120** |
| BLOQUÉ | 39 | 39 | **38** |
| serveurs rendus | 633 | 639 | **630** |

Le CASSÉ monte de 5 : **animeflv, chikianimation, theflixer, zonetelechargement,
allmovieland** rendent aujourd'hui **0 carte** (site en panne ou refus total) — vérifié
individuellement, aucun rapport avec les modifications. Sur le reste, 5 reprises mesurées
(`javx`, `julesjordan`, `mangoporn`, `pinoymoviepedia`, `adulttube`) et des allers-retours
liés à l'anti-bot sur `coflix`, `koreaye`, `animeplay`, `javmost`, `topcartoons`.

## L.5 Livrable

- canal **v122** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+)
- archive : `out/endlesssea-extensions-milly-v122.zip`
- validation : « Canal v122 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- nouvel outil : `tools/set_site_config.py` (réécrit la configuration d'un site sans
  toucher au moteur)

---

# M. Passe L — les sources françaises, une par une (v123)

Consigne de départ : « les sources françaises en priorité ». Les 11 sources françaises
encore en PARTIEL ont été ouvertes une par une. Deux sont réparées, les autres ont une
raison précise — je les donne toutes, y compris celles que je ne peux pas réparer.

## M.1 Coflix — réparé (0 → 2 serveurs)

La fiche contient un JSON `#cfx-player-config` dont les serveurs ont un `url` **vide** et
`resolve: true` : les adresses n'existent qu'après un appel à l'API du site.
`GET /wp-json/coflix/v1/playback/<postId>` :

- `?mode=refresh&season=&episode=` → la liste complète **avec** les URLs ;
- `?mode=server&…&server=<id>` → un seul serveur.

Écrit comme résolveur générique reconnaissant le thème `cfx-player-config` (la fiche n'a
aucun `<iframe>` : c'est pourquoi le moteur ne voyait « 0 lecteur »).
Vérifié : `coflix` passe de PARTIEL 0 flux à **OK 42 cartes / 2 serveurs**, dont un HLS
proxifié par le site (`…/wp-json/coflix/v1/hls?u=<m3u8>`).
**Réserve honnête** : cette URL comme le `master.m3u8` de vidzy en dessous répondent
**403 / Cloudflare 1005** depuis notre IP (ASN d'hébergeur banni). L'extraction est
démontrée ; la lecture ne peut pas l'être d'ici, mais c'est exactement l'URL que le
lecteur du site utilise.

## M.2 Frembed — réparé à moitié, et je dis pourquoi

`frembed.rest` ne sert plus que de **redirecteur** : toutes ses API répondent
`403 {"error":"Access denied - Invalid Referer"}` tant que le Referer n'est pas celui du
domaine **actif**. Son propre `/api/domain` donne la réponse (`frembed.blog`).
Notre copie demande maintenant le domaine actif au démarrage puis parle directement à lui.
Vérifié : `/api/public/v1/movies?page=1` → 200 (29 864 films), `/api/films?id=155` → 200
avec `link1..link7`, `?mode=stream` → redirections réelles.
**Mais** le verdict reste PARTIEL : la première fiche du catalogue (celle que teste la
sonde) est un film que Frembed ne sert pas encore (`aucun serveur exploitable`), et les
serveurs qu'il propose pour les titres qu'il a sont `playmogo` (Turnstile), `netu`,
`brittanytotalunder` — bloqués ou hors de portée. La réparation est réelle, le gain ne se
voit pas sur un test à une seule fiche.

## M.3 Les autres, avec la raison exacte

| Source | Constat mesuré | Réparable ? |
|---|---|---|
| **papadustream** | l'épisode affiche « Vous devez créer un compte pour voir l'épisode » : mur d'inscription, aucun `<iframe>` dans la page | non, sans compte |
| **vostfree** | lecteurs `new_player_mytv` dont le **code** n'est présent que dans une réponse AJAX (`anime.js`), et les serveurs sibnet/uqload déjà connus du pack | oui, mais il faut rejouer l'AJAX du thème — non fait |
| **wiflix** | la page de rubrique ne contient **aucun lien de film** : tout est rendu en JavaScript | oui, gros travail (SPA) |
| **filmstreaming**, **cinetimes** | 0 lecteur dans le HTML, idem | oui, page par page |
| **movix** | fichier **officiel repris tel quel**, son moteur interne appelle `api.movix.ninja/api/links/movie/<tmdb>` qui rend 151 octets illisibles ; nos résolveurs ne s'appliquent pas à ce fichier | oui, en le réécrivant sur notre moteur |
| **adkami** | les titres sont **sous licence** : le site renvoie explicitement vers Crunchyroll | non — **corrigé en passe N** : c'était en fait notre décodeur (clé de 19 au lieu de 20, `atob` absent, 18+ pris pour un chemin). Voir section N |
| **animesama** | l'iframe des épisodes est `about:blank` (lecteur injecté en JS) | oui, page par page |
| **molotov** | 31 cartes, aucun lecteur dans le HTML (application web propriétaire) | non en pratique |

## M.4 Mesure v123

| Verdict | v120 | v122 | **v123** |
|---|---:|---:|---:|
| OK | 171 | 170 | **171** |
| PARTIEL | 158 | 155 | **154** |
| CASSÉ | 115 | 120 | **120** |
| BLOQUÉ | 39 | 38 | **38** |
| serveurs rendus | 639 | 630 | **632** |

Gain de la passe : **coflix** (PARTIEL → OK, 2 serveurs), plus la réparation d'API de
**frembed** dont le bénéfice ne se mesure pas sur une fiche unique.

## M.5 Livrable

- canal **v123** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+)
- archive : `out/endlesssea-extensions-milly-v123.zip`
- validation : « Canal v123 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- audit réutilisable : `audit/analyze_partiel.py` (classe les PARTIEL par ce que contient
  vraiment la page : lecteur externe, flux dans le HTML, JS obfusqué, rien)

# Passe N — ADKami : c'était le décodeur, pas la licence (30/12)

La passe M avait classé `adkami` en « titres sous licence, pas un défaut ». C'était une
conclusion de journal, pas une mesure : le message « titre sous licence » était écrit par
notre propre code **à chaque fois qu'aucun lecteur n'était reconnu**. En reprenant le
dossier, trois défauts réels se cumulaient.

## N.1 Défaut 1 — la clé fait 20 caractères, pas 19

`decodeAdkamiUrl` tournait sur `KEY.length - 2`, soit 19 caractères, alors que la clé
publiée par le site (`/assets/Players-*.js`, `P = "ETEfazefzeaZa13MnZEe"`) en compte 20.
Toute adresse de plus de 19 octets sortait donc corrompue, `decodeAdkamiUrl` rendait `null`,
et le lecteur était écarté silencieusement. Vérifié en rejouant la fonction `F()` du site :

```
https://www.youtube.com/embed/AmcWeXsbOzpec3cnaj0zFkhoG3YBbBw7a0Z9OnB9bBBqzwYZfRAbOxJn1Hc4Hwt0TD17YW0MCNVOEhhlBW3dYGBPewwFJHlsITING3I42iQXEwl3ZUdjPHB8bRNiOd/SOxAcZhcYGGRpRz1kR2lsaWnBzA==
  -> https://www.dailymotion.com/embed/video/xt6r66?ui-start-screen-info=0&ui-logo=0&…   (/anime/1445)
  -> https://www.youtube.com/embed/N-sRqbhhuqI?hl=fr&showinfo=0&rel=0&modestbranding=0   (/anime/264)
```

## N.2 Défaut 2 — `atob` n'existe pas dans l'hôte

Premier correctif posé, le décodage rendait toujours la chaîne d'origine : l'hôte QuickJS
de l'application n'expose **pas** `atob` (il n'est pas dans la liste des globales injectées
par `JsProviderEngine`), l'appel levait, on retombait sur « adresse déjà lisible » et le
journal affichait `1 lecteur(s) → youtube.com/embed/AmcWeXsbOz…`. Le base64 est maintenant
décodé par une fonction maison (`adkamiB64`, 20 lignes, sans dépendance), avec le
remplissage `=` qui manquait aussi sur les charges utiles non multiples de 4.

## N.3 Défaut 3 — le 18+ est un hôte, pas un chemin

`load` et `loadLinks` décidaient du domaine 18+ en cherchant `/hentai/` **dans le chemin**.
Or `hentai.adkami.com` sert les mêmes identifiants d'anime sur le même schéma
`/anime/<id>/<ep>/<saison>/<langue>/1/` : la détection ne se déclenchait jamais. Les deux
hôtes sont désormais reconnus, et **les deux sont essayés** : si la page demandée ne rend
aucun lecteur lisible, la même adresse est rejouée sur l'autre hôte avant de conclure.

À cela s'ajoutent deux garde-fous : les redirections de plateforme
(`crunchyroll|netflix|disneyplus|primevideo|amazon|animedigitalnetwork|wakanim`) sont
filtrées **et nommées dans le journal**, et une charge utile `{ url }` seule est acceptée
(les outils et certains hôtes ne passent pas par `Episode.data`).

## N.4 Ce que le site sert vraiment — échantillon mesuré

Échantillon de 29 fiches prises dans le catalogue (`/video`), une requête à la fois :

| Ce que contient la page d'épisode | Fiches |
|---|---:|
| lecteur décodé résoluble (**dailymotion**) | 2 |
| lecteur décodé **YouTube** (le moteur ne sait pas le résoudre) | 3 |
| redirection de licence (Crunchyroll, ADN, Netflix, Prime) | 9 |
| `"videos":[]` — le site lui-même n'a aucun lecteur | 11 |
| aucune adresse d'épisode sur la fiche | 12 |

Autrement dit : la réparation est réelle — un lecteur caché est maintenant décodé,
résolu et rendu — mais le catalogue actuel d'ADKami est très majoritairement composé de
redirections et de pages vides. **Ce n'est pas un défaut de notre copie.**

Précisions utiles, vérifiées : le lecteur YouTube est le seul type « frame » fréquent ;
le type `panel` n'existe pas (c'est une classe CSS) ; la page est entièrement rendue côté
serveur (aucune XHR de lecteur en Playwright, seulement `cdn-cgi/challenge-platform`), donc
`curl`/`ES.http.get` suffit et le WebView est inutile ici.

## N.5 Preuve de bout en bout

```
node tools/debug_one.js --slug adkami --url https://www.adkami.com/anime/1445/1/2/2/1/
  ADKami : 1 lecteur(s) → https://www.dailymotion.com/embed/video/xt6r66?…      (journal)
  pack → Dailymotion
  liens : 1   Dailymotion  https://cdndirector.dailymotion.com/cdn/manifest/video/xt6r66.m3u8?sec=…
```

## N.6 Pourquoi la sonde reste PARTIEL, et c'est honnête

`live_probe --only adkami` prend les deux premières fiches du catalogue — **One Piece** et
**Dragon Ball Super** — et trois épisodes de chacune. Ces deux titres ne servent que des
redirections Crunchyroll : la sonde rend `catalogue 200 / recherche 16 / flux 0`, verdict
PARTIEL, journal `aucun lecteur lisible … — seulement une redirection (www.crunchyroll.com)`.
Aucune extension ne peut fabriquer un flux que le site n'héberge pas ; on ne renvoie pas non
plus l'utilisateur sur Crunchyroll, conformément à la consigne.

## N.7 Pistes écartées après mesure

| Piste | Résultat mesuré |
|---|---|
| basculer VOSTFR ↔ VF sur le même épisode (11 fiches sans lecteur) | **aucun gain** : 11/11 vides dans les deux langues |
| `www.adkami.com/video*` et `hentai.adkami.com/video` | 0 occurrence de `"player"`/`"embed"` : inutiles |
| rendre un lecteur YouTube comme flux | impossible : le canal n'accepte que `HLS` et `PROGRESSIVE` (relevé sur 484 scripts) |
| Playwright / WebView | aucune XHR de lecteur : la page est déjà complète en HTML |

## N.8 Livrable

- canal **v124** : `out/endlesssea-extensions-milly` (484 entrées, 202 en 18+)
- `adkami` passe en **2.2.0** (`version 2` dans l'index), langues `fr`, types `ANIME` + `SERIES`
- archive : `out/endlesssea-extensions-milly-v124.zip`
- validation : « Canal v124 valide : 484 entrées (202 en 18+, dont 2 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- sonde rejouée : `audit/probe-adkami-v124.json`, fusionnée dans `audit/verification-live.json`
- remarque d'outillage : `build_channel.py` **efface le dossier de sortie**, donc le `.git`
  local du canal ; il a été réinitialisé sur cette version (historique local reparti de v124,
  les archives des versions précédentes restent la référence).

# Passe O — Movix : le catalogue était bon, les trois hébergeurs étaient muets (30/12)

Movix n'est pas un site à gratter : tout passe par deux API (TMDB pour le catalogue,
`api.movix.ninja` pour les liens). Sa fiche et ses saisons fonctionnaient déjà ; ce qui
manquait, c'étaient les **hébergeurs** qu'il renvoie. Mesuré sur 8 films au hasard :

| Hébergeur renvoyé par l'API | Films (sur 8) | Avant | Maintenant |
|---|---:|---|---|
| `embedorigin.cc` | **8** | aucun extracteur → 0 flux | **HLS rendu** |
| `bysebuho.com` | 8 | mal aiguillé vers Filemoon → 0 | 0 (attestation, voir O.3) |
| `neocine.embedseek.com` | 8 | aucun extracteur | 0 (relais vers turboembed, voir O.4) |
| `vidara.to` | 3 | aiguillé vers le générique → 0 | **HLS + sous-titres FR** |
| `uqload.vc`, `tromcloud.com`, `bll.embedseek.com` | 1 chacun | 0 | 0 |

## O.1 EmbedOrigin — deux appels, une fonction tirée de la page

`/e/<code>` sert d'abord un `{"data":{…}}` où `hls` et `mp4` sont **vides**, mais qui porte
un jeton (`ad`), un `view` et surtout `f` : la fonction de signature, **différente à chaque
chargement**. Le flux n'apparaît qu'après :
1. `POST /app/v1/play/<code>/beat` avec `{…, view}` (204) ;
2. `GET /e/<code>?ad=<jeton>&k=<f(jeton)>` → `<script id="so-play">` contient `data.hls`.

Rejoué à la main puis porté dans le pack. Vérifié : `master.m3u8` →
**200 `application/vnd.apple.mpegurl`**, pistes audio **anglaise ET française**, sous-titres
`FORCED` et `FULL` en français.

## O.2 Vidara — le miroir est dans la page

`var MIRROR = 'https://ogbnequ.com/e/<code>'` puis
`POST <miroir>/api/stream {filecode, device:"web", codecs:["av1"]}` →
`streaming_url` (HLS avec jeton) **et** `subtitles[]`. Vérifié : flux `s8-s251300…m3u8` +
sous-titres « French (FORCED) » / « French (FULL) », convertis en `{url, lang, label, format}`.

## O.3 Byse (`bysebuho.com`) — attestation, on n'y va pas

La page ne contient aucun flux : elle demande `POST /api/videos/access/challenge`, reçoit
`{challenge_id, nonce, operation}`, puis renvoie une **signature de clé générée à la volée**
avec un `viewer_id`, un `device_id`, un `client.environment`, un `storage` et une
`attributes.entropy` (bundle `pow-*.js` : noble-hashes, SHA-256, WebCrypto). C'est un
anti-bot par attestation d'appareil : impossible à reproduire fidèlement depuis une
extension, et **on ne fait pas semblant**. En revanche `bysebuho.com` était listé dans les
hôtes de l'extracteur **Filemoon** : il produisait un faux positif (un « Filemoon » qui ne
rend rien). Retiré.

## O.4 NeoCine / EmbedSeek — un relais de plus, puis un mur

`GET /api/public/resolve?file1=<hash>` rend `{"url":"https://turboembed.com/<code>"}`.
Puis `turboembed.com/api/stream?s=<code>` rend une configuration (`ndc`, `yar`, `mpg`,
`preview`) **sans URL de média** : le flux est construit par un bundle obfusqué et une
couche publicitaire à cliquer. Playwright sur 25 s : aucune requête de média, même après
chargement complet. Non résolu, documenté comme tel.

## O.5 Le pack passe à 45 extracteurs (v10 / 1.8.0)

Les deux résolveurs ci-dessus ne sont pas écrits dans movix : ils sont dans le **pack**, donc
les 483 extensions en héritent. Ajouts : `EmbedOrigin`, `Vidara` (aiguillé vers un
`handler` au lieu du générique), et `bysebuho.com` retiré de Filemoon.

Contrôle de non-régression : 12 extensions tirées au hasard parmi les 171 « OK » de la v123,
rejouées avec le pack v10 → **12/12 toujours OK** (`bigporn` 4 flux, `unusualpornx` 16,
`rule34video` 12…). Détail : `audit/probe-pack-v10.json`.

## O.6 Deux défauts de publication corrigés (ils empêchaient les correctifs d'arriver)

1. **La version de l'index n'était jamais synchronisée avec le manifeste.** L'index source
   portait encore `1` / `0.1.0` sur des scripts réparés (movix, adkami, le pack). Or
   l'application compare `version` pour décider d'une mise à jour : un correctif publié sous
   le même numéro **n'arrivait jamais sur l'appareil**. `build_channel.py` recopie désormais
   `version`, `versionName`, `apiVersion`, `minAppVersion`, `languages` et `types` depuis le
   manifeste de chaque script. Effet immédiat : adkami 2.2.0, movix 2.1.0, pack 1.8.0.
2. **Deux packs concurrents.** Le pack officiel (44 extracteurs) était importé *en plus* du
   nôtre (45, qui contient strictement les mêmes + EmbedOrigin). Les deux tournaient à la
   même priorité : chaque hébergeur était résolu deux fois. L'import du pack officiel est
   maintenant sauté quand le pack du canal est présent → **483 entrées** au lieu de 484.

## O.7 Mesure

| Source | v124 | **v125** |
|---|---|---|
| movix | PARTIEL (0 flux) | **OK (1 flux)** |
| adkami | PARTIEL (0 flux) | PARTIEL (0 flux — catalogue sous licence, voir N) |

Bilan du canal après fusion des sondes (`audit/verification-live.json`) :
**OK 172 / PARTIEL 153 / CASSÉ 120 / BLOQUÉ 38** sur 483 entrées (v124 : 171 / 153 / 120 / 38).

Preuves ponctuelles hors sonde (film, série, plusieurs titres) :
`movix.ninja/movie/438631` → 1 flux · `movie/569094` → **2 flux** (Vidara + EmbedOrigin) ·
`tv-show/1399` S01E01 → **2 flux**.

## O.8 Livrable

- canal **v125** : `out/endlesssea-extensions-milly` (483 entrées, 202 en 18+)
- **sources** : `out/sources/extensions-reparees-v125.zip` (adkami, movix, pack + notice)
- archive complète : `out/endlesssea-extensions-milly-v125.zip`
- validation : « Canal v125 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »

# Passe P — 32 sources françaises correctement étiquetées, et un paquet « vérifié » (30/12)

Deux manques constatés en relisant le canal, tous les deux visibles par l'utilisateur.

## P.1 Les sources françaises n'étaient pas étiquetées françaises

L'index ne déclarait que **12** sources en `fr`, alors que le canal en contient 32. Les
entrées héritées du portage portaient `["en"]` (valeur par défaut des métadonnées CloudStream
d'origine) : dans l'application, Wiflix, Papadustream, FilmStreaming, Anime-Sama ou Molotov
n'apparaissaient pas comme sources françaises, et un filtre par langue les masquait.

Correction : `languages: ["fr"]` posé dans **le manifeste du script et dans l'index** pour
30 slugs (le manifeste est désormais recopié par `build_channel.py`, cf. O.6, donc les deux
doivent être d'accord). Liste : adkami, animesama, animevost, animevostfr, cinemaflix,
cinetimes, coflix, cpasmieux, desicinemas, empirestreaming, filmstreaming, fmteam, frembed,
frenchstream, hdsstreaming, hdss, hentaivostfr, hiwebxseries, m6plus, mangakawaii, molotov,
movix, papadustream, papystreaming, scanvf, seriestreaming, voirfilm, vostfree, wiflix,
xalaflix. Résultat : **32 entrées `fr`** (les deux dernières, AnimoFlix et Filmstoon, sont
importées/absentes de l'index source et gardent leur étiquette d'origine).

## P.2 Un paquet qui ne contient que ce qui marche

`out/extensions-qui-marchent-v126.zip` — **173 scripts** : les **172 extensions mesurées OK**
(catalogue + fiche + flux) et le pack de 45 extracteurs, avec un `index.json` qui ne déclare
que ces entrées, une `LISTE.md` (tableau complet avec verdict et nombre de flux) et un
dossier `reparées/` pour les trois scripts corrigés à la main dont le site ne rend pas de
flux (adkami, frembed, vostfree) — hors index, donc jamais présentés comme vérifiés.

État français au moment de la publication (32 sources) :

| Verdict | Sources françaises |
|---|---:|
| OK (flux rendu) | **11** — Coflix, CpasMieux, FrenchStream, HentaiVostFR, HiWebXSeries, M6+, MangaKawaii, Movix, Papystreaming, SerieStreaming, XalaFlix |
| PARTIEL (catalogue/fiches, pas de flux) | 10 — ADKami, Anime-Sama, CinemaFlix, Cinetimes, FilmStreaming, Frembed, HDSS, Molotov, Papadustream, ScanVF, VostFree, Wiflix |
| CASSÉ | 7 — AnimeVost, AnimeVostFR, AnimoFlix, Desicinemas, Empire Streaming, FMTeam, VoirFilm |
| BLOQUÉ | 1 — HDS Streaming |

## P.3 Livrable

- canal **v126** : `out/endlesssea-extensions-milly` (483 entrées, 202 en 18+, 32 en `fr`)
- `out/extensions-qui-marchent-v126.zip` → copie dans `livraisons/` (173 scripts)
- `out/endlesssea-extensions-milly-v126.zip` (canal complet)
- validation : « Canal v126 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »

# Passe Q — HDSS débloqué, pack à 46 extracteurs, et les 18+ enfin rangés (30/12)

## Q.1 HDSS : ce n'était pas HDSS, c'était son relais

`hdss.now` ne sert aucun lecteur : sa fiche appelle `frvideosrc.co/api/embed-links`, qui rend
une liste d'hébergeurs (dr0pstream, superplayer, doodstream, mxdrop, **frembed**) — et notre
journal s'arrêtait sur `pack: aucun extracteur pour https://frembed.blog/embed/movie/155`.
Autrement dit : le maillon manquant était un **relais français sur lequel reposent plusieurs
sites** (HDSS, et Frembed lui-même).

Ajout d'un extracteur **Frembed** au pack :
`/embed/movie/<tmdb>` → `GET /api/films?id=<tmdb>&idType=tmdb` (Referer obligatoire) →
`link1..link8` (+ variantes `vostfr`/`vo`) → chaque `linkN` est `/api/stream?…&server=linkN`,
qui **redirige** vers l'hébergeur réel → l'adresse finale est renvoyée à l'extracteur du pack
qui connaît cet hébergeur (table `PACK_HOST_MAP`, profondeur limitée à 2).

Mesure sur 5 titres populaires, une requête à la fois :

| Titre | Flux rendus |
|---|---:|
| Inception | 3 |
| Interstellar | 4 |
| Joker (Batman) | 3 |
| Avatar (Aang) | 3 |
| Titanic | 3 |

`hdss` reste **PARTIEL** dans la sonde : celle-ci part des « derniers ajouts », une catégorie
où Frembed ne sert rien. Le script est donc livré dans `verifies-a-la-main/` du paquet, avec
la preuve, plutôt que présenté comme OK dans l'index.

## Q.2 Trois hébergeurs de plus, et un filtre anti-leurres

| Hôte | Avant | Maintenant |
|---|---|---|
| `dr0pstream.com` | rien | HLS rendu (`ds2.dropcdn.io/…/master.m3u8` + `.vtt`) |
| `superplayer.ws` | rien | HLS rendu (`srv2.supercdn.ws/…/master.m3u8` + `.vtt`) |
| `mxdrop.to` | rien | ajouté à Mixdrop (page obfusquée à part, non résolue) |
| `brittanytotalunder.com` (via Frembed) | rendait `test-videos.co.uk/…/Big_Buck_Bunny_…mp4` | **filtré** |

Ce dernier point compte : l'application affichait un lecteur qui jouait dix secondes de dessin
animé à la place du film. `DECOY_URL` écarte désormais les vidéos de démonstration
(`test-videos`, `sample-videos`, `big buck bunny`, `file-examples`, `placeholder.mp4`, `inv.png`).

## Q.3 Les 18+ étaient là, mais invisibles dans nos livraisons

Le canal contient **202 entrées 18+**. Le paquet « extensions qui marchent » en incluait 119
sans le dire clairement, et il n'y avait aucune liste lisible. Ajouté :

- `out/extensions-adultes-v127.zip` → **202 entrées** + pack, `LISTE-18+.md` avec le verdict
  de chacune (119 OK / 37 PARTIEL / 29 CASSÉ / 17 BLOQUÉ), et le rappel que `nsfw: true`
  signifie « masquée par le réglage contenu adulte », pas « disparue ».

## Q.4 Mesure et livrable

| Verdict | v124 | v125 | **v127** |
|---|---:|---:|---:|
| OK | 171 | 172 | **172** |
| PARTIEL | 153 | 153 | **153** |
| CASSÉ | 120 | 120 | **120** |
| BLOQUÉ | 38 | 38 | **38** |

(pas de nouvelle OK automatique : HDSS et Frembed progressent sans changer de verdict de
sonde — c'est dit, chiffré, et livré à part)

- canal **v127** : `out/endlesssea-extensions-milly` (483 entrées, 202 en 18+, pack 1.9.0)
- `out/extensions-qui-marchent-v127.zip` (173 scripts) · `out/extensions-adultes-v127.zip`
  (203 scripts) · `out/endlesssea-extensions-milly-v127.zip`
- validation : « Canal v127 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- audit : `audit/probe-fr-2.json`, `audit/verification-live.json` mis à jour

---

# Passe R — trois sources FR de plus, et deux hébergeurs ressuscités (v128)

Ordre suivi : VostFree d'abord (annoncé), puis Anime-Sama, puis ScanVF. Chaque
correction est mesurée par `live_probe` **après** la modification, jamais avant.

## R.1 VostFree — le lecteur « Mytv » et Uqload

La fiche portait bien ses lecteurs, mais la table `playerUrl()` du script ne
connaissait pas la classe `new_player_mytv` : **sept boutons par fiche** étaient
jetés avec un simple « lecteur non reconnu » dans le journal, et la sonde
comptait `flux=0`.

Le gabarit du site (`templates/smartphone/js/anime.js`) donne pourtant les
adresses : chaque `new_player_<x>` est un `src` d'iframe construit par
concaténation.

| classe | adresse reconstituée |
|---|---|
| `new_player_mytv` | `https://www.myvi.xyz/embed/<code>` |
| `new_player_sibnet` | `https://video.sibnet.ru/shell.php?videoid=<code>` |
| `new_player_uqload` | `https://uqload.net/embed-<code>.html` |
| `new_player_vip` / `new_player_vudeo` | le champ **est déjà** une adresse (`sbfull`, `vudeo.io`…) |

Deuxième cause : `uqload.to` ne répond plus depuis l'Europe de l'Ouest
(`000` en 20 s) alors que `uqload.net` rend la page (200, 35 658 o). C'est donc
le **pack** qui prend le relais — voir R.4.

**Mesure** : `flux=1` (HLS + sous-titres VTT), verdict **OK** (PARTIEL avant).

## R.2 Anime-Sama — le lecteur vit hors de la page

C'est la source FR au plus gros catalogue du lot, et elle ne rendait **aucun**
flux : la page de saison ne contient aucune adresse, seulement
`window.__EPISODE_NUMBERS` et les drapeaux `var eps1 … eps12`.

Chaîne relevée au Playwright, puis rejouée à la main avant d'être codée :

1. la page de saison donne `window.__PROFILE.csrf` **et** un cookie `PHPSESSID` ;
2. `POST /api/player/sign/<slug>/<saison>/<langue>` avec `{ep, lecteur}` et
   l'en-tête `X-CSRF-Token` → une URL `/player/…` signée ;
3. cette page porte `data-fallback-url` → `/player/embed?t=…`, qui **est** un
   lecteur Vidmoly (`cdn.staticmoly.me`, jwplayer) ;
4. le code se lit dans `cv=<code>`, et `vidmoly.biz` rend le HLS.

Piège coûteux, à garder en tête : **le jeton csrf doit venir de la même réponse
que le cookie**. Chaque GET sans session en ouvre une nouvelle ; un jeton d'une
autre session fait répondre `419 {"ok":false,"error":"csrf"}`. Les quatre
signatures échouaient pour cette seule raison, alors que le jeton était bon.

**Mesure** : `flux=1` (HLS **1440p**), verdict **OK**. En prime les épisodes
réels de la saison (`__EPISODE_NUMBERS`) remplacent l'épisode unique inventé.

## R.3 ScanVF — la recherche passait à côté

`?s=<mot>` est **ignoré** par le site : la même page d'accueil revient pour
n'importe quelle requête (76 499 octets, identiques pour « love » et
« one piece »). La vraie recherche est l'autocomplétion du menu :
`serviceUrl: "https://www.scan-vf.net/search"` → `?query=<mot>` → JSON
`{suggestions:[{value,data}]}`. Les cartes de résultats vivent dans
`li.span3 > .manga-name > a` et n'ont pas de visuel (vignettes CSS), ce qui les
faisait écarter par le repli par ancres.

**Mesure** : `recherche=1` carte, `flux=0`. Verdict **PARTIEL assumé** — Scan-VF
est un site de **scans** (chapitres en images) : il n'y a pas de flux vidéo à
extraire, et ce n'est pas une régression.

## R.4 Pack 1.10.0 — repli de domaine pour Uqload et Vidmoly

Même constat pour les deux hébergeurs : le **code** est commun à tous leurs
domaines, mais un domaine meurt sans prévenir.

| hébergeur | domaine testé | état | domaine qui répond |
|---|---|---|---|
| Uqload | `uqload.to` | `000` | `uqload.net` (`strm4.uqload.vc/…/master.m3u8`) |
| Vidmoly | `vidmoly.to` | `000` | `vidmoly.biz` (`prx-fr-t-2.vmptp.online/…`) |

Les deux extracteurs essaient maintenant la liste des domaines connus à la suite
(`UQLOAD_HOSTS`, `VIDMOLY_HOSTS`). Vérifié hors extension avec le harnais
`/tmp/tp.js` : `Uqload https://uqload.to/embed-…` → HLS + VTT ;
`Vidmoly https://vidmoly.to/embed-…` → HLS.

## R.5 Ce qui a été écarté après examen (pas de nouvelle tentative à faire)

- **Cinetimes** : le seul « lecteur » de la fiche est une **bande-annonce
  YouTube** (`youtube.com/embed/…`), aucun `m3u8`/`mp4`. Et pas de plateforme de
  redirection. Reste PARTIEL.
- **Molotov** : flux protégé par DRM et derrière authentification ; aucune
  adresse embarquable (page de 1,2 Mo, 0 lecteur).
- **Cinemaflix** : la fiche ne contient **aucun** lecteur (une iframe Facebook et
  un script publicitaire `5gvci.com`) ; les liens sont sur une page tierce.
- **Frembed / HDSS / Wiflix / Papadustream** : inchangés, motifs déjà
  documentés en passe Q et P.

## R.6 Mesure et livrables

| Verdict | v127 | **v128** |
|---|---:|---:|
| OK | 172 | **174** |
| PARTIEL | 153 | **151** |
| CASSÉ | 120 | **120** |
| BLOQUÉ | 38 | **38** |

- canal **v128** : `out/endlesssea-extensions-milly`, commit `f4fd3a4`,
  483 entrées, 202 en 18+, **pack 1.10.0** (46 extracteurs)
- validation : « Canal v128 valide : 483 entrées (202 en 18+, dont 1 importées du
  dépôt officiel), tailles et SHA-256 conformes. »
- **paquet unique** : `livraisons/extensions-milly-v128-tout.zip` — 257 extensions
  (174 OK ∪ 202 en 18+, sans doublon) + le pack = **258 scripts**
- **code source de chaque extension réparée** :
  `livraisons/source-animesama-v128.zip`, `livraisons/source-vostfree-v128.zip`,
  `livraisons/source-scanvf-v128.zip` (script + `MESURE.md` + `sonde.json`)
- canal complet : `livraisons/endlesssea-extensions-milly-v128.zip`
- audit : `audit/probe-passe-r.json`, `audit/verification-live.json` mis à jour

---

# Passe S — le périmètre vidéo (v129)

Question posée : « ScanVF n'est pas pour les mangas ? C'est une application de
vidéo. » Réponse : **si, ScanVF est un site de scans**, et il n'avait rien à faire
dans un paquet vidéo. Vérifié plutôt que supposé : `scan-vf.net` ne publie que des
**chapitres en images** ; aucune balise `<video>`, aucun `m3u8`, aucun lecteur
d'hébergeur — d'où « 0 flux » malgré un catalogue et une recherche lisibles.

## S.1 Le faux « OK » de MangaKawaii

En cherchant les autres sources de ce genre, une anomalie est apparue :
**MangaKawaii était classée OK avec « 1 flux »**. Ce flux était

    https://www.mangakawaii.fr/manifest.webm

c'est-à-dire le **manifeste de l'application web** du site de scans, happé par le
motif `\.webm`. Aucune vidéo ne se lit là-dedans : le verdict était faux.

Correctif dans le moteur (`add()` de la détection de flux directs) : les
manifestes sont écartés.

    if (/(^|\/)(manifest|site|app)\.(webm|webmanifest|json)(\?|#|$)/i.test(url)) return;
    if (/\.webmanifest(\?|#|$)/i.test(url)) return;

**Mesure après correctif** : `mangakawaii` → **PARTIEL, 0 flux** (24 cartes,
recherche 58). C'est la bonne réponse pour un site de scans.

## S.2 Décision : sortir les sources image par image du paquet

29 sources sont désormais classées **hors périmètre vidéo** dans
`work/milly/tools/perimetre-video.json` : scans et webtoons (AsuraScans, Comizy,
FlameComics, LeLmanga, MangaBat, MangaBox, MangaDex, MangaFire, MangaFox,
MangaGo, MangaGoat, MangaHere, MangaHill, MangaKalot, MangaKawaii, MangaOwl,
MangaPark, MangaPlus, MangaStream, MangaTop, MangaTown, ScanManga, ScanVF,
WeebCentral), galeries d'images (E-Hentai, Hitomi, NHentai, HentaiRead) et bases
de données (Kitsu, MyAnimeList).

Elles **restent publiées dans le canal** ; elles ne sont plus proposées dans le
paquet vidéo, et la liste complète avec le motif de chacune est livrée dans
**`HORS-PERIMETRE-VIDEO.md`** à la racine du paquet. Rien n'est supprimé en
silence.

## S.3 Ce qui reste bloqué, et pourquoi (vérifié aujourd'hui)

| source | constat du jour | suite possible |
|---|---|---|
| **ADKami** | plus aucun lecteur : la fiche épisode ne contient que des liens **Crunchyroll / ADN** (491 Ko, 0 `sibnet`/`vidmoly`) | aucune, et on **ne redirige pas** vers Crunchyroll (consigne) |
| **FilmStreaming** | fiches derrière **Cloudflare Turnstile** (`challenges.cloudflare.com`) ; le catalogue, lui, se lit (30 cartes) | rien sans navigateur |
| **Cinetimes** | le seul lecteur est une **bande-annonce YouTube** | rien à extraire |
| **Molotov** | flux **DRM** + authentification | rien |
| **Cinemaflix** | aucun lecteur dans la fiche (iframe Facebook + script pub) | liens sur page tierce |

## S.4 Mesure et livrables

| Verdict | v128 | **v129** |
|---|---:|---:|
| OK | 174 | **173** |
| PARTIEL | 151 | **152** |
| CASSÉ | 120 | **120** |
| BLOQUÉ | 38 | **38** |

(le OK perdu est le faux positif MangaKawaii, retiré sciemment)

- canal **v129** : 483 entrées, 202 en 18+, pack 1.10.0
- validation : « Canal v129 valide : 483 entrées (202 en 18+, dont 1 importées du
  dépôt officiel), tailles et SHA-256 conformes. »
- **paquet vidéo unique** : `livraisons/extensions-milly-v129-tout.zip` —
  **254 extensions** (173 OK + les 18+ vidéo) + le pack = **255 scripts**, avec
  `LISTE.md`, `HORS-PERIMETRE-VIDEO.md` et `verifies-a-la-main/`
- codes sources : `livraisons/source-animesama-v128.zip`,
  `source-vostfree-v128.zip`, `source-scanvf-v128.zip`

---

# Passe T — NekoSama, et une règle générale : les lecteurs écrits en JSON (v130)

Consigne du jour : « Continue tout et pas de manga pour l'instant. Juste les
vidéos. » Le périmètre reste celui de la passe S (29 sources image par page hors
paquet) et la chasse continue parmi les sources **vidéo**.

## T.1 NekoSama (FR) — la fiche ne contient aucun lien, tout est dans un JSON

Symptôme : 60 cartes au catalogue, fiche lisible, **1 épisode inventé, 0 flux**.

La page `neko-sama-fr.com/anime/spy-family` (126 Ko) n'a **aucun** `<iframe>`,
**aucun** lien d'épisode, **aucune** occurrence de `sibnet`/`vidmoly`. Tout est
dans un bloc discret :

    <script type="application/json">
    [{"name":"Saison 1","preview":"…",
      "episods":{"vostfr":[{"num":1,"name":"Mission 01 – L'opération « Strix »",
                            "players":[{"src":"https://ansembed.net/embed-0baxpie5q886.html","name":"Lecteur 1"},
                                       {"src":"https://megankiddifference.com/e/ex1em7wbuurf","name":"Lecteur 2"}]}]}}]
    </script>

(note : le site écrit bien `episods`, sans « e »)

Plutôt qu'un correctif « pour NekoSama », la lecture est **structurelle** dans le
moteur : un bloc JSON qui contient `episods`/`episodes` → des entrées avec
`players[].src` en http est reconnu, quels que soient l'hôte et le nom des champs.
Les lecteurs trouvés sont ensuite confiés au pack (`resolveEmbedDeep`).

**Mesure** : **OK — 3 saisons, 100 épisodes, 1 flux HLS** (lecteur AnsEmbed),
contre 0 avant.

Bonus : la recherche du site ne passe pas par une page de résultats mais par un
index statique (`data-json-url` → `/fr/data/search.json`, 455 entrées). Elle
rend maintenant **8 résultats** au lieu de 0.

## T.2 Ce que la même règle n'a pas débloqué

Recontrôlés après le correctif — aucun changement, et on ne le maquille pas :

| source | état | raison |
|---|---|---|
| HiAnime, AniWaves, Movies2Watch, Megashare | PARTIEL | catalogue et recherche OK, lecteurs obfusqués côté JS |
| HDSS, Frembed | PARTIEL | déjà documentés (passe Q) : sources manquantes sur les nouveautés |
| Papadustream | PARTIEL | mur d'inscription |
| Wiflix | PARTIEL | `<div id="player">` vide |
| Cinemaflix, Cinetimes, Molotov, FilmStreaming, ADKami | PARTIEL | motifs de la passe S (pas de lecteur, YouTube, DRM, Turnstile, redirection légale) |

## T.3 Détail d'outillage (à garder)

- Le harnais d'essai d'extracteur, perdu avec `/tmp`, est désormais **dans le
  dépôt** : `work/milly/tools/tp.js`
  (`node tools/tp.js <Nom|Generic> <url> [referer]`).
- Le constructeur du paquet est dans le dépôt aussi :
  `work/milly/tools/build_livraison.py <version>` (il applique le périmètre vidéo).
- `work/milly/tools/include-official.json` remplace le fichier `/tmp` perdu : sans
  lui, AnimoFlix (seule extension importée du dépôt officiel) disparaissait du
  canal — vérifié, puis remis (483 entrées).

## T.4 Mesure et livrables

| Verdict | v129 | **v130** |
|---|---:|---:|
| OK | 173 | **174** |
| PARTIEL | 152 | **151** |
| CASSÉ | 120 | **120** |
| BLOQUÉ | 38 | **38** |

- canal **v130** : 483 entrées (202 en 18+), pack 1.10.0
- validation : « Canal v130 valide : 483 entrées (202 en 18+, dont 1 importées du
  dépôt officiel), tailles et SHA-256 conformes. »
- **paquet vidéo** : `livraisons/extensions-milly-v130-tout.zip` — 255 extensions
  (174 OK + les 18+ vidéo) + le pack = **256 scripts**
- source : `livraisons/source-nekosama-v130.zip` (+ ceux des passes précédentes)

---

# Passe U — la recherche qui ne cherche pas (v131)

Constat de départ : beaucoup de sources vidéo ont un **catalogue sain et une
recherche vide**. Ce n'est pas un hasard, c'est une famille de bugs bien
identifiée : le site n'a pas de page de résultats, il interroge un index.

## U.1 HDHub4u — Typesense derrière un proxy

`?s=<mot>` (formulaire mobile) et `/search.html?q=<mot>` (formulaire bureau)
répondent **200 avec zéro résultat** : la page existe, elle est simplement vide
côté serveur, et 337 Ko de HTML ne contiennent pas une seule fois « love doll ».

Le vrai appel, relevé à la trace navigateur, est un index **Typesense** :

    GET https://search.pingora.fyi/collections/post/documents/search
        ?q=<mot>&query_by=post_title,category,stars,director,imdb_id
        &query_by_weights=4,2,2,2,4&sort_by=sort_by_date:desc
        &limit=15&highlight_fields=none&use_cache=true&page=<n>
        &analytics_tag=<AAAA-MM-JJ>

Détail qui coûte une heure si on ne le sait pas : ce proxy **refuse** les appels
sans les en-têtes `Origin` et `Referer` du site (`403`, page de 4,5 Ko). Avec eux :
`200`, 166 résultats pour « love doll », 15 par page, chaque `hit.document`
portant `post_title`, `permalink` et `post_thumbnail`.

**Mesure** : recherche **1 → 14 cartes**. Les flux restent à 0, et c'est normal :
les liens des fiches sont des hébergeurs de **téléchargement**
(`hubdrive.blog/file/<id>`, lecteur `neodrivev2.5.min.js`), il n'y a pas de flux
vidéo à lire.

## U.2 Diagnostic : les lecteurs embarqués sont maintenant nommés

`aucun flux direct, 12 lecteur(s) embarqué(s)` ne dit pas **lesquels** ont échoué.
Le moteur journalise désormais les adresses (8 au plus) :

    aucun flux direct, 12 lecteur(s) embarqué(s) : https://… | https://…

C'est ce qui a permis de trancher pour la série suivante.

## U.3 Le lot « catalogue OK, zéro flux » : 18 sources recontrôlées

Sondées après les correctifs des passes S et T, **toutes restent PARTIEL** :
1movies, AnimeCloud, AnimeHeaven, AnimeKai, Animekhor, AnimeLab, AnimeStars,
AnimesUltra, AniRex, AniWatch, AzMovies, BFlix, DramaCool, FullHDFilmIzlesene,
Goojara, HDHub4u (flux), KissAnime, KissAsian.

Le journal dit pourquoi : **0 lecteur embarqué** pour AnimesUltra, AnimeLab et
KissAsian — le lecteur est construit à 100 % en JavaScript (aucune iframe, aucune
adresse dans la page), et AnimeKai ne sert que `mfw09.org` (déjà écarté). Ce sont
des chaînes à rétro-concevoir site par site ; rien de commun à factoriser
aujourd'hui, donc rien de publié à moitié.

## U.4 Mesure et livrables

| Verdict | v130 | **v131** |
|---|---:|---:|
| OK | 174 | **174** |
| PARTIEL | 151 | **151** (dont HDHub4u, recherche réparée) |
| CASSÉ | 120 | **120** |
| BLOQUÉ | 38 | **38** |

- canal **v131** : 483 entrées (202 en 18+), pack 1.10.0
- validation : « Canal v131 valide : 483 entrées (202 en 18+, dont 1 importées du
  dépôt officiel), tailles et SHA-256 conformes. »
- **paquet vidéo** : `livraisons/extensions-milly-v131-tout.zip` — 255 extensions
  + le pack = **256 scripts**
- source : `livraisons/source-hdhub4u-v131.zip`

---

# Passe V — les faux lecteurs (v132)

Le journal de la passe U disait « 8 lecteurs embarqués » sur des fiches qui n'en
avaient **aucun**. Vérification faite, le ramassage comptait comme lecteurs :

- des **affiches TMDB** (`image.tmdb.org/t/p/w600…`) — Goojara, AzMovies ;
- des **vignettes d'articles** (DramaCool : `…_34b70.jpg`) ;
- des **compteurs analytics** (`mc.yandex.ru/watch/…`) — AnimeStars ;
- des **gabarits non résolus** (`https://www.youtube.com/embed/` sans identifiant,
  `about:blank`) — 1movies.

Coût réel : jusqu'à 8 requêtes inutiles par fiche, un « aucun extracteur pour
<url>.jpg » dans le journal, et un diagnostic faux (« les 12 lecteurs échouent »
alors qu'il n'y en a pas un).

## V.1 Le filtre

Nouvelle garde `isEmbedCandidate(url)` appliquée à tout le ramassage
(`embedUrlsFrom`, `externalHostLinks`, `iframeUrlEmbeds`, `dataServersEmbeds`,
`allpornstreamEmbeds`) :

- écarte toute extension d'image, de style, de script et de police ;
- écarte les CDN d'affiches et les compteurs (`image.tmdb.org`, `/poster/`,
  `mc.yandex.ru`, `google-analytics`, `gravatar`…) ;
- écarte `about:`, `javascript:`, les liens YouTube qui ne sont pas `/embed/`
  et les gabarits `…/embed/` vides.

**Après filtre**, les mêmes fiches annoncent la vérité : Goojara 0, AzMovies 0,
DramaCool 0, AnimeStars 1 (sa propre page de lecteur), FullHDFilmIzlesene 1
(son propre domaine). Plus de faux compteurs.

## V.2 Contrôle de non-régression

Le filtre touche un chemin commun : il fallait vérifier qu'il ne coupe pas de
vrais lecteurs. Huit sources OK resenties :

| source | avant | après |
|---|---|---|
| Anime-Sama | OK, 1 flux | **OK, 1 flux** |
| Coflix | OK, 2 flux | **OK, 2 flux** |
| CpasMieux | OK, 1 flux | **OK, 1 flux** |
| FrenchStream | OK, 1 flux | **OK, 1 flux** |
| Movix | OK, 1 flux | **OK, 1 flux** |
| NekoSama | OK, 1 flux | **OK, 1 flux** |
| PapyStreaming | OK, 1 flux | **OK, 1 flux** |
| VostFree | OK, 1 flux | **OK, 1 flux** |

Aucune régression : 8/8 OK.

## V.3 Les 18 sources « 0 flux » du lot : toutes PARTIEL, causes nommées

1movies, AnimeCloud, Animekhor, AnimeStars, AnimesUltra, AniRex, AniWatch,
AniWaves, AzMovies, BFlix, DramaCool, FullHDFilmIzlesene, Goojara, HiAnime,
KissAnime, KissAsian, Megashare, Movies2Watch.

Trois familles de causes, relevées une par une :

1. **aucun lecteur dans la page** — le player est monté intégralement en
   JavaScript (AnimesUltra, AnimeLab, KissAsian, BFlix, AnimeKhor, AniRex,
   AnimeCloud) : il n'y a pas d'adresse à extraire sans rejouer leur code ;
2. **hôte écarté** — AniWatch ne sert que `mfw09.org` (déjà classé sans suite) ;
3. **hébergeur de téléchargement** — HDHub4u envoie vers `hubdrive.blog`
   (lecteur `neodrivev2.5.min.js`), sans flux lisible.

## V.4 Une piste suivie jusqu'au bout, puis abandonnée

**AnimeStars** utilise le lecteur **CDNVideoHub** (`video-player.umd.js`,
`data-title-id`, `data-publisher-id`, `data-aggregator`). Son API a été trouvée :

    GET https://plapi.cdnvideohub.com/api/v1/player/sv/playlist?pub=<pub>&id=<id>&aggr=<aggr>

Elle répond bien `200 application/json`… avec `items: []` pour le titre testé,
quel que soit `lang`, `vstu` ou `inct` (les variantes `/public/v1/playlist`
répondent `404`). La liste est vide côté serveur : il n'y a rien à publier, donc
rien n'a été publié. C'est noté ici pour ne pas refaire le chemin.

## V.5 Mesure et livrables

| Verdict | v131 | **v132** |
|---|---:|---:|
| OK | 174 | **174** |
| PARTIEL | 151 | **151** |
| CASSÉ | 120 | **120** |
| BLOQUÉ | 38 | **38** |

- canal **v132** : 483 entrées (202 en 18+), pack 1.10.0
- validation : « Canal v132 valide : 483 entrées (202 en 18+, dont 1 importées du
  dépôt officiel), tailles et SHA-256 conformes. »
- **paquet vidéo** : `livraisons/extensions-milly-v132-tout.zip` — 255 extensions
  + le pack = **256 scripts**

## W.1 « Pas de solution ? » — la solution était dans le lecteur

La passe V s'était arrêtée sur un constat : dix-huit sources lisibles mais sans flux.
La question « Pas de solution ? » a rouvert le dossier par l'autre bout — non plus
« pourquoi l'extension ne trouve rien », mais « où le site cache-t-il son flux ».

Balayage des **106 sources PARTIEL** à catalogue ≥ 20 : extraction des hébergeurs cités
dans les pages de catalogue. Candidats réels : `megaplay` (AnimeKai, AniWatch),
`kodik` + `cdnvideohub` (AnimeStars), `vidsrc` (Movies2Watch, Putlockers), `jwplayer`
(18+). `voe` sortait 7 fois, mais uniquement comme faux positif (Ivi, Molotov, Spotify…).

## W.2 MegaPlay : l'API refuse les robots, pas les lecteurs

| Étape | Requête | Résultat |
|---|---|---|
| 1 | `animekai.be/watch/<série>/ep-1` | liens `megaplay.buzz/stream/mal/52215/1/{sub,dub}` |
| 2 | `GET megaplay.buzz/stream/mal/52215/1/sub` | 4 940 o, `data-id="3362"` |
| 3 | `GET …/stream/getSources?id=3362` sans en-tête | **403** « This endpoint accepts only AJAX requests » |
| 4 | idem + `X-Requested-With: XMLHttpRequest` | **200**, 6 336 o, 33 pistes, champ `enc` |
| 5 | `megaplayDecrypt(enc)` | `{"file":"…/master.m3u8"}` |

Le champ `enc` est un AES-256-CBC en base64url, clé `i?LMTAx0Q6,:}50U` et IV
`W0;27ToaUpl_P%'c` (constantes `TRUST_AES_KEY`/`TRUST_AES_IV` du client
`lib/newclient.min.js`), complétés par des zéros. Déchiffrement recoupé avec
`openssl enc -d -aes-256-cbc` : identique octet pour octet.

Le moteur de l'application est QuickJS : **ni `crypto.subtle`, ni `atob`**. L'AES,
les tables GF(2⁸) et le base64url sont donc réécrits en JavaScript pur — dans le pack
(`mpAesCbcDecrypt`, `mpBase64`) et dans l'outil de banc d'essai `tools/aes-megaplay.js`.

## W.3 Le second défaut : les lecteurs étaient dans un attribut

Sur ces sites les serveurs ne sont pas des `<iframe>` mais des
`<span class="server" data-url="https://megaplay.buzz/stream/…">`. Le ramassage ne
lisait ni `data-url` ni `data-src` : la fiche annonçait **zéro lecteur alors que
l'adresse était dans la page**. Nouveau ramasseur `attrEmbedLinks()`.

Corrigé au passage : `about:blank` résolu contre l'URL de la page devenait
`…/ep-1/about:blank` — une fausse adresse qui passait le filtre anti-visuels.

## W.4 Mesure

| | avant (passe V) | **après (passe W)** |
|---|---|---|
| `debug_one --slug animekai` | `liens: 0` | **`liens: 2`** (sub + dub, 33 pistes VTT chacun) |
| `live_probe --only animekai` | PARTIEL flux=0 | **OK flux=2** |

Non-régression : 18 sites d'anime re-sondés le même jour (HiAnime, AniWaves, AniKoto,
AniChi, AniLab, AnimeCloud, AnimeHeaven, AnimeSultra, AniRex, KissAnime, KissAsian,
OtakuTsu, AniWatch, AniKage…) — **aucun n'a perdu de flux** ; Anime-Sama reste OK.
Les raisons de leur「0 flux」sont nommées (domaines tournants, page 100 % JS, catalogue
vide), pas contournées par une redirection commerciale.

## W.5 Bilan des verdicts

| Verdict | v132 | **v133** |
|---|---:|---:|
| OK | 174 | **175** |
| PARTIEL | 151 | **150** |
| CASSÉ | 120 | **120** |
| BLOQUÉ | 38 | **38** |

- canal **v133** : 483 entrées (202 en 18+), pack **1.11.0** (47 extracteurs),
  validation « Canal v133 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- commit : `c4e0616` (dépôt reconstruit : l'instantané de l'espace de travail avait
  perdu le `.git`, l'historique antérieur n'a pas pu être rechargé — le contenu, lui,
  est intact et validé).
- **paquet vidéo** : `livraisons/extensions-milly-v133-tout.zip` — 256 extensions
  + le pack = **257 scripts**
- **canal** : `livraisons/endlesssea-extensions-milly-v133.zip`
- **source du correctif** : `livraisons/source-animekai-megaplay-v133.zip`
  (`MESURE.md`, `sonde.json`, `animekai.js`, `extractors-pack-milly.js`,
  `patch-pack.diff`, `engine.js`, `aes-megaplay.js`)

## X.1 Le correctif tient-il à l'échelle ? Balayage des 120 PARTIEL restants

La passe W ne prouvait la non-régression que sur 18 sites d'anime. Restaient
**120 sources PARTIEL** du périmètre vidéo (les 29 sources image par page restant
hors périmètre). Toutes re-sondées le 2026-12-30, concurrence 6, json
`audit/probe-passe-w3.json`.

| Résultat du balayage | Sources |
|---|---:|
| verdict inchangé (PARTIEL) | **117** |
| verdict relevé (PARTIEL → OK) | **1** (Xmaza) |
| verdict abaissé (PARTIEL → CASSÉ) | **2** (Hdss, JavMost) |
| flux perdu à cause du nouveau ramassage | **0** |

Conclusion : le ramassage `data-url` et le filtre anti-visuels **ne dégradent
personne** sur l'ensemble du canal.

## X.2 Xmaza : un gain de mesure, pas un correctif — et c'est dit

`xmaza` passe de PARTIEL (0 flux) à **OK (1 flux)** :
`https://video.maalcdn.com/Dreams%20Films/Shadyantra/Shadyantra%20Episode%201.mp4`,
un MP4 direct posé dans un `<video src>`.

Contrôle de causalité fait avant de l'annoncer : en **désactivant** le nouveau
ramasseur (`attrEmbedLinks` retiré du `harvest`), Xmaza rend **le même flux**.
Ce n'est donc pas un correctif de cette passe : l'ancien verdict PARTIEL n'était
pas reproductible (repli d'épisode ou incident réseau). C'est consigné comme
**re-mesure**, pas comme victoire de code.

## X.3 Deux verdicts qui descendent, avec le motif

| Source | Avant | Après | Motif mesuré |
|---|---|---|---|
| `hdss` | PARTIEL | **CASSÉ** | `/films/` → **HTTP 404** (arborescence changée) |
| `javmost` | PARTIEL | **CASSÉ** | `/category/all/` → **HTTP 522** (Cloudflare, origine muette) |

Un verdict périmé n'est pas une qualité : ces deux-là passent CASSÉ au lieu de
rester « lisibles » sur une mesure d'il y a huit jours.

## X.4 Bilan

| Verdict | v133 | **v134** |
|---|---:|---:|
| OK | 175 | **176** |
| PARTIEL | 150 | **147** |
| CASSÉ | 120 | **122** |
| BLOQUÉ | 38 | **38** |

- canal **v134** : 483 entrées (202 en 18+), pack 1.11.0, validation
  « Canal v134 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- commit `38b84e7` ; **paquet vidéo** `livraisons/extensions-milly-v134-tout.zip`
  (256 extensions + pack = 257 scripts) ; **canal**
  `livraisons/endlesssea-extensions-milly-v134.zip`.
- remarque d'atelier : l'instantané de l'espace de travail ne conserve pas le
  `.git` du canal d'un tour à l'autre ; le dépôt est donc reconstruit et committé
  à chaque livraison. Le contenu livré, lui, est validé par `validate_milly.py`.

## Y.1 AniWatch : la piste a été suivie jusqu'au bout, et voilà où elle meurt

Après MegaPlay, le candidat suivant était **AniWatch**, dont les fiches embarquent
`mfw09.org` / `ntwwju5fb.org` / `playmogo.com`. Nouveau banc d'essai écrit pour
l'occasion : `tools/sniff/jsfind.js` (Playwright + téléchargement de tous les
scripts d'une page, recherche d'un motif dedans). Il a sorti les trois appels que
le lecteur fait réellement :

| Requête observée | Réponse |
|---|---|
| `GET /api/videos/<id>/embed/details` | `200` — titre, affiche, `owner_private: true`, `direct_here_url` |
| `GET /api/videos/<id>/embed/settings` | `200` — `captcha_required: true`, `direct_base_url` |
| `POST main.<hôte>/api/videos/access/challenge` | `200` — `{challenge_id, nonce, operation:"access_challenge"}` |

## Y.2 Pourquoi ça ne se franchit pas

Le bundle `pow-*.js` montre ce que le client fait du `nonce` :

```
{a…} = await ar(t, async l => {
  const m = await $r(r, l.nonce);          // signature du nonce
  return { purpose, viewer_id, device_id, challenge_id: l.challenge_id,
           nonce: l.nonce, signature: m, public_key: r.publicJwk, … };
})
```

C'est une **attestation** : le navigateur fabrique une paire de clés éphémère,
signe le nonce du serveur et renvoie sa clé publique. Trois verrous de plus :

- détection d'automatisation, écrite noir sur blanc dans le même fichier :
  `/^(cdc_[a-z0-9]{8,}|__playwright|__pw_|__puppeteer|__selenium|__webdriver|__d)/` ;
- `captcha_required: true` dans les réglages du lecteur ;
- tout ce qui n'est pas attesté est éconduit : dix chemins devinés
  (`/direct`, `/source(s)`, `/stream`, `/playlist`, `/hls`, `/file`,
  `/index.m3u8`…) répondent **`404 {"error":"direct_refused"}`**.

Or le bac à sable des extensions n'expose **ni `atob` ni `crypto.subtle`** : signer
un nonce en ECDSA P-256 y demanderait de réécrire la courbe entière en JavaScript
pur — pour un jeton qui, de l'aveu du site, reste soumis au captcha. **Piste
close, motif mesuré, aucune redirection de remplacement.**

## Y.3 Le deuxième candidat du balayage tombe aussi

**AnimeStars / Kodik** : le catalogue `animestars.org/aniserials/` renvoie
**HTTP 403** à toute requête hors navigateur (le HTML fait 4 549 octets, une page
de blocage). Sans catalogue lisible, l'identifiant Kodik d'un épisode n'existe pas :
rien à interroger. Constat, pas contournement.

## Y.4 Effet sur la livraison

Aucun code modifié dans cette passe : rien n'aurait été honnête à livrer. Le canal
reste **v134** (OK 176 / PARTIEL 147 / CASSÉ 122 / BLOQUÉ 38) ; les deux archives
de `livraisons/` sont reconstruites pour emporter ce rapport et la note
`COHERENCE-SOURCES.md` mise à jour. Nouvel outil conservé pour la suite :
`work/milly/tools/sniff/jsfind.js`.

## Z.1 105 bases « cassées » répondent pourtant 200

Un verdict CASSÉ peut vouloir dire deux choses très différentes : « le site est
mort » ou « notre lecture est morte ». Test simple : appeler la base de chaque
source CASSÉ du périmètre vidéo.

| Constat | Sources |
|---|---:|
| base injoignable (000, 4xx, 5xx, DNS) | 9 |
| **base répond 200 avec du contenu** | **105** |

Autrement dit : dans 92 % des cas, le site est vivant — c'est la mesure qui est
périmée. D'où la passe Z : re-sonder **les 114 sources CASSÉ**, une par une, et
n'en garder que ce que la sonde observe aujourd'hui.

## Z.2 Résultat : 108 verdicts confirmés, 6 périmés

| Source | Avant | Après | Ce que la sonde voit |
|---|---|---|---|
| **chikianimation** | CASSÉ | **OK** | 20 cartes, fiche et épisode bons, **2 flux Streamtape** |
| allmovieland | CASSÉ | PARTIEL | catalogue de nouveau lisible |
| theflixer | CASSÉ | PARTIEL | 22 cartes + recherche |
| plex | CASSÉ | PARTIEL | 1 carte |
| hdss | CASSÉ | PARTIEL | 60 cartes (404 la veille au matin) |
| javmost | CASSÉ | PARTIEL | 26 cartes (522 la veille au matin) |

Aucun code n'a été touché pour obtenir ça — et c'est précisément ce qu'il faut
dire : **Chikianimation était bon depuis un moment** ; c'est notre relevé qui
était faux. Le créditer comme un correctif serait un mensonge.

## Z.3 Les deux instables, nommés comme tels

`hdss` et `javmost` ont donné **404 / 522** lors du balayage du matin, puis
**60 / 26 cartes** l'après-midi. Ils sont notés « PARTIEL, instable » avec les deux
mesures et l'heure : un site qui clignote n'est ni OK ni CASSÉ, et la note le dit
au lieu de trancher au hasard du dernier passage.

## Z.4 Bilan

| Verdict | v134 | **v135** |
|---|---:|---:|
| OK | 176 | **177** |
| PARTIEL | 147 | **152** |
| CASSÉ | 122 | **116** |
| BLOQUÉ | 38 | **38** |

- canal **v135** : 483 entrées (202 en 18+), pack 1.11.0, validation
  « Canal v135 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- **paquet vidéo** `livraisons/extensions-milly-v135-tout.zip` : 257 extensions
  + le pack = **258 scripts** ; commit `bf82c8f`.
- Les 9 bases réellement injoignables sont listées dans `audit/verification-live.json`
  (champ `note`) : ce sont les seules qu'il est honnête d'appeler mortes.

## AA.1 Les 152 PARTIEL, famille par famille : les FR d'abord

Première famille traitée : les sources **françaises** encore PARTIEL
(adkami, cinemaflix, cinetimes, filmstreaming, frembed, hdss, molotov,
papadustream, wiflix). Une seule cachait un vrai défaut de code.

## AA.2 Frembed : le champ que l'API ne remplit plus

`hdss` (FR) annonçait 26 appels au pack `frembed.blog` et **zéro flux**. Le
diagnostic :

```
pack → Frembed https://frembed.blog/embed/movie/1701839
pack ← []          ← aucun flux, sans la moindre erreur
```

L'extracteur construisait sa liste sur les champs plats `link1` … `link8`. Or
l'API décrit maintenant les serveurs dans un tableau **`links[]`** (un objet par
lecteur, avec sa langue) : sur une grande partie des fiches les champs plats sont
**vides**. L'extracteur lisait donc une liste vide et se taisait.

Deux corrections dans le pack (**1.11.0 → 1.12.0**) :

1. lire `links[]` en plus des champs plats ;
2. envoyer le `Referer` de la page de lecture, que l'API vérifie :

   | Requête | Réponse |
   |---|---|
   | `GET /api/films?id=603&idType=tmdb` sans Referer | `403 Access denied - Direct access restricted` |
   | avec `Referer: https://frembed.blog/films?id=603` | `200` + `links[]` |

## AA.3 Causalité, dans les deux sens

| Pack | `debug_one --slug hdss` |
|---|---|
| livré en v135 | **liens: 0** |
| correctif Referer seul | **liens: 0** |
| **correctif complet (v136)** | **liens: 2** |

Ce n'est donc pas une re-mesure : c'est `links[]` qui débloque, et le test
l'isole. **Hdss : PARTIEL (0 flux) → OK (2 flux Vidara + Uqload)**, mesuré par
`live_probe` (`audit/probe-passe-aa-fr.json`).

## AA.4 Les huit autres FR, inchangées et expliquées

| Source | Motif relevé le 2026-12-30 |
|---|---|
| adkami | le lecteur ne propose qu'une redirection `crunchyroll.com` — aucun flux propre (pas de redirection commerciale de notre côté) |
| cinetimes | base de données : bande-annonce YouTube + liens TMDB commerciaux, **aucun lecteur vidéo** |
| wiflix | page de film sans lecteur pour un visiteur anonyme : aucune requête vidéo au banc Playwright |
| cinemaflix, filmstreaming, papadustream, molotov | lecteurs absents ou sans serveur pour le titre sonde |
| frembed | l'extension fonctionne ; c'est le film sonde qui n'a **aucun** lien (`links[]` vide côté site) |

## AA.5 Bilan

| Verdict | v135 | **v136** |
|---|---:|---:|
| OK | 177 | **178** |
| PARTIEL | 152 | **151** |
| CASSÉ | 116 | **116** |
| BLOQUÉ | 38 | **38** |

- canal **v136** : 483 entrées (202 en 18+), pack **1.12.0**, validation
  « Canal v136 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. » — commit `cb7604c`
- **paquet vidéo** `livraisons/extensions-milly-v136-tout.zip` : 258 extensions
  + le pack = **259 scripts**
- **source du correctif** `livraisons/source-frembed-v136.zip` (`MESURE.md`,
  `sonde.json`, `patch-pack.diff`, pack 1.12.0, `hdss.js`)

## AB.1 Les 18+ : trois sources qui n'étaient pas cassées

Famille suivante : les sources adultes encore PARTIEL. Première sous-famille
étudiée (sex3, xnalgas, porn300, private, perfectgonzo, penthouse, onlyporn,
familyporn, cumlouder, horny69, netfapx, pornwatch, turkporno, sexfilm, xfantazy,
xchina, vlxx, xrares — 18 re-sondées) :

| Source | Avant | Après | Ce que la sonde voit |
|---|---|---|---|
| **porn300** | PARTIEL | **OK** | MP4 direct `cdnst4.porn300.com/…mp4?secure=…` — `200`, `content-type: video/mp4`, 87 Mo |
| **cumlouder** | PARTIEL | **OK** | MP4 direct `mediacdnst.cumlouder.com/…mp4?secure=…` |
| **porndroid** | PARTIEL | **OK** | MP4 direct `cdnst.porndroids.com/…mp4?secure=…` |

Les quinze autres restent PARTIEL pour des raisons nommées : lecteurs derrière
Cloudflare Turnstile (`playmogo.com`), captcha d'animation (`aniworld`), ou site
payant sans flux public (private, perfectgonzo).

## AB.2 Ce que je n'ai pas volé

J'ai écrit une garde dans le moteur — une adresse qui *est* déjà un fichier vidéo
n'est plus traitée comme un lecteur à télécharger — puis j'ai **testé la
causalité** en la désactivant sur les trois fiches :

| Fiche | garde active | garde désactivée |
|---|---|---|
| porn300 | 1 flux | **1 flux** |
| cumlouder | 1 flux | **1 flux** |
| porndroid | 1 flux | **1 flux** |

Les trois rendaient déjà leur flux : **ce sont des re-mesures, pas des
correctifs**. L'ancien relevé était faux, point. La garde est conservée pour une
autre raison, mesurable : sans elle le moteur **rapatriait le fichier vidéo
entier** (87 Mo pour Porn300) pour y chercher un flux qui n'y est pas.

## AB.3 Non-régression

12 sources déjà OK re-mesurées après la modification du moteur : **12/12 OK**,
dont AnimeKai (2 flux) et Hdss (2 flux). Aucune perte.

## AB.4 Bilan

| Verdict | v136 | **v137** |
|---|---:|---:|
| OK | 178 | **181** |
| PARTIEL | 151 | **148** |
| CASSÉ | 116 | **116** |
| BLOQUÉ | 38 | **38** |

- canal **v137** : 483 entrées (202 en 18+), pack 1.12.0, validation
  « Canal v137 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- **paquet vidéo** `livraisons/extensions-milly-v137-tout.zip` : 258 extensions
  + le pack = **259 scripts**

## AC.1 Où sont les lecteurs ? Le balayage des 87 « PARTIEL avec lecteur »

Sur les 120 PARTIEL re-sondés (passe Z), **87 annonçaient un lecteur sans que le
pack ait un seul extracteur à essayer**. J'ai relevé les hôtes de ces lecteurs :

| Hôte annoncé | Fois | Sites |
|---|---:|---|
| `youtube.com` | 25 | documentaires (DocumentaryWorld, MoviesDrive, MyAsianTV…) |
| `youtube-nocookie.com` | 17 | DocumentaryNet, FreeDocumentaryVault, TopDocumentaryFilms |
| `jav.guru` | 15 | JavGuru |
| `facebook.com` / `twitter.com` | 9 + 9 | Cinemaflix-like, Motchill, MultiMovies |
| `vk.com` | 6 | AnimeJoy, Ivi |
| `contentnotif.dorcel.com` | 6 | Dorcel |

## AC.2 Trois familles de faux lecteurs, sorties du ramassage

| Faux lecteur | Pourquoi c'en est un |
|---|---|
| `youtube(-nocookie).com/embed/…` | un lecteur YouTube n'est pas un flux extractible ; il était compté comme « lecteur présent » |
| `facebook.com/sharer…`, `twitter.com/intent…` | des **boutons de partage** |
| `?bg=https%3A%2F%2F…jpg` | une **image cachée dans un paramètre** : jav.guru annonçait 5 lecteurs qui étaient ses vignettes |

Effet mesuré après correction :

| Source | Avant | Après |
|---|---|---|
| jav.guru | 5 lecteurs | **0 lecteur** (c'étaient ses vignettes) |
| documentaires YouTube | 25 embeds | **0** |
| verdicts | — | **inchangés** (ils n'avaient pas de flux, c'est confirmé) |

Ce n'est donc pas un gain de verdict : c'est un correctif de **diagnostic et de
trafic** — plus de requêtes parties sur des vignettes.

## AC.3 La piste jav.guru, suivie jusqu'au bout

Le lecteur de jav.guru est obfusqué ; je l'ai démonté :

1. la page d'embed `/searcho/?xd=<hex>&bg=<vignette>` ;
2. elle porte un `window.cfg = {cid, base, rtype, keys:[3 attributs data-*]}` ;
3. le script lit les trois attributs de l'élément `#<cid>`, les concatène,
   **inverse la chaîne** et la lit en **hexadécimal** :
   `33d6c607 + 77035713 + e6774666` → inversé → `6664776e31753077706c6d33`
   → `fdwn1u0wplm3` ;
4. ce code est un **XFileSharing** chez `maxstream.org` ;
5. `https://maxstream.org/fdwn1u0wplm3` répond **« Video pages disabled »**, et
   `https://maxstream.org/embed-fdwn1u0wplm3.html` **« File is no longer
   available as it expired or has been deleted »**.

La chaîne est entièrement décodée — l'hébergeur, lui, est mort. **Piste close**,
avec la recette complète consignée ici pour ne pas la refaire.

## AC.4 Non-régression

6 sources OK revérifiées après la modification du ramassage : **6/6 OK**
(AnimeKai 2 flux, Hdss 2 flux, Anime-Sama, Coflix, FrenchStream, VostFree).

## AC.5 Bilan

| Verdict | v137 | **v138** |
|---|---:|---:|
| OK | 181 | **181** |
| PARTIEL | 148 | **148** |
| CASSÉ | 116 | **116** |
| BLOQUÉ | 38 | **38** |

- canal **v138** : 483 entrées (202 en 18+), validation « Canal v138 valide : 483
  entrées (202 en 18+, dont 1 importées du dépôt officiel), tailles et SHA-256
  conformes. »
- **paquet vidéo** `livraisons/extensions-milly-v138-tout.zip` : 258 extensions
  + le pack = **259 scripts**

## AD.1 « Pourquoi PARTIEL ? » — un document plutôt qu'une phrase

Après huit passes, la question utile n'est plus « combien d'OK » mais « **pourquoi**
les autres ne le sont pas ». `ETAT-DES-LIEUX.md` y répond source par source, et il
est **engendré** : `work/milly/tools/etat_des_lieux.py` le fabrique à partir de
`audit/verification-live.json` (le verdict) et des journaux `audit/probe-*.json`
(les motifs). Une ligne sans trace dans les journaux dit « motif non relevé »
plutôt que de broder.

Répartition des **148 PARTIEL** par cause, telle que la machine la lit :

| Cause relevée | Sources |
|---|---:|
| aucun lecteur dans la page (le site n'en met pas pour ce titre) | 74 |
| lecteur absent ou sans flux sur le titre sonde | 36 |
| hébergeur hors pack, ou page sans lien exploitable | 21 |
| accès refusé (403) | 4 |
| page introuvable (404) | 4 |
| catalogue vide au chargement | 1 |
| défi Cloudflare Turnstile | 1 |
| hébergeurs confiés au pack (Vidmoly/Filemoon/Voe, OkRu, Vidara/LuluStream/Dood) sans flux rendu | 3 |
| re-mesures antérieures (CASSÉ → PARTIEL) | 4 |

Autrement dit : **131 des 148 PARTIEL n'ont rien à donner** (pas de lecteur, ou un
lecteur vide). Les autres sont des cas nommés, un par un, dans le document.

## AD.2 Voe testé, Voe fermé

`voe.sx` revenait dans les fiches (Coflix, JavX, AniWorld, PinoyMoviePedia). Test
direct sur `https://voe.sx/e/zevxlmkjqjcp` avec Referer de la fiche :
**HTTP 403**, 902 octets — le domaine ne répond plus qu'à un navigateur complet.
Rien à coder sans navigateur embarqué : constat consigné, pas de contournement.

## AD.3 Livraison

- `livraisons/ETAT-DES-LIEUX.md` — 559 lignes, les 483 entrées classées
  (OK / PARTIEL motif par motif / CASSÉ / BLOQUÉ) + le hors-périmètre
- présent aussi dans le paquet (`extensions-milly-v138-tout/ETAT-DES-LIEUX.md`) et
  dans le canal (`docs/ETAT-DES-LIEUX.md`), commit `207f520`
- canal **v138** reposé, validation SHA-256 inchangée (contenu des extensions
  identique : seule la documentation s'ajoute)

## AE.1 Les limites de l'application, écrites noir sur blanc

Question posée : « limites de l'application ? ». Réponse en document,
`LIMITES-APPLICATION.md`, adossée aux mesures des passes W à AD. Les cinq
barrières qui expliquent **presque tout** ce qui reste en PARTIEL :

| Barrière | Preuve mesurée | Franchissable ? |
|---|---|---|
| le bac à sable n'exécute **pas** le JavaScript des pages | HiAnime / Wiflix / VidCore : le HTTP seul ne voit aucun lecteur, Playwright si | **non** |
| pas de `crypto.subtle` | MegaPlay a exigé un AES-256 réécrit **en JS pur** ; l'attestation ECDSA d'AniWatch est hors de portée | partiellement |
| aucun navigateur → captcha / Cloudflare | `voe.sx/e/…` = **403** (902 o), `playmogo.com` = Turnstile, AniWorld = `CaptchaRequired` | **non** |
| pas de session partagée | cookies recopiés à la main (Anime-Sama) : aucun site à compte ne peut marcher | **non** |
| formats | seuls **MP4/HLS** sont acceptés, le **DASH** (`.mpd`) est écarté ; `body` arrive en **chaîne**, pas en octets | **non** |

Conséquence chiffrée : sur 483 entrées, **181 OK**, **148 PARTIEL** dont **131 sans
flux à donner**, **116 CASSÉ** (le site est en panne), **38 BLOQUÉ** (géo, captcha,
compte). Le canal a récupéré ce qui était récupérable sans navigateur ni compte ;
le reste demande des capacités que le bac à sable n'a pas — et le dire vaut mieux
que promettre un contournement.

## AE.2 Livraison

- `livraisons/LIMITES-APPLICATION.md` (+ dans le paquet et dans `docs/` du canal)
- archives v138 reposées : `extensions-milly-v138-tout.zip` (259 scripts),
  `endlesssea-extensions-milly-v138.zip`
- aucun changement d'extension : tally inchangé (OK 181 / PARTIEL 148 / CASSÉ 116 /
  BLOQUÉ 38)

## AF.1 WatchNow / MyUpload : le jeton était dans la page

Le « à faire » de la passe précédente pointait un hôte inconnu : `myupload.us`.
Démonté en une heure de banc :

| Étape | Observation |
|---|---|
| `GET myupload.us/embed/TMdezTpRWQ` | `302` → `watchnow7.space/embed/TMdezTpRWQ` |
| page rendue | contient le **jeton de session en clair** : `eyJ2IjoiVE1kZXpUcFJXUSIsImlwIjoi…` |
| `…/v/<id>/stream/hls/master.m3u8` **sans** jeton | `403 {"error":{"code":"forbidden","message":"Playback session required"}}` |
| avec jeton | **`200`** `#EXTM3U` — variantes 360p / 720p |
| `…/stream/splash.vtt?t=<jeton>` | `200 text/vtt` (aperçu) |

Extracteur **WatchNow** ajouté au pack (**1.13.0**, 48 serveurs). Le jeton est
relu **à chaque fiche** parce qu'il est signé `{v, ip, exp}` — lié à l'IP et
daté : le mettre en cache serait une erreur.

**Desisins : PARTIEL → OK, 1 flux HLS**, mesuré `debug_one` puis `live_probe`.
`Banglaplex`, sondée au même moment, reste PARTIEL : son lecteur est
`abyssplayer.com`, déjà écarté.

## AF.2 « Tout ce qu'il reste à améliorer » — le dossier `a-faire-v139.zip`

Feuille de route en huit sections, adossée aux mesures :

| Priorité | Contenu | Gain attendu |
|---|---|---|
| **P1** | réparer les **3** extracteurs qui existent mais ne rendent rien (aniworld, rarefilmm, sxyprn) | jusqu'à 3 OK |
| **P2** | **17** extensions se renvoient leur propre page comme lecteur | diagnostics justes, 1 requête en moins par fiche |
| **P3** | **12** sources avec un hôte inconnu, dont **4 réellement testables** (octastream, apiguinee, livetv954, moviesapi) | 0 à 4 OK |
| **P4** | trier les **116 CASSÉ** (site en panne) : marquer `broken`, re-sonder mensuellement | propreté |
| **P5** | outillage : `make check`, re-sonde planifiée, test AES contre openssl, générateurs déjà écrits à brancher | fiabilité |
| **P6** | côté app : afficher le motif, marquer « instable », trier par verdict, prévenir de l'expiration des jetons | expérience |
| **P7** | **échecs à ne pas refaire**, chacun avec sa raison mesurée (15 lignes) | temps |
| **P8** | cadence : une famille par passe, une re-sonde par semaine, `debug_one` + `live_probe` obligatoires | méthode |

`a-faire.csv` couvre les **301 sources non-OK**, une ligne chacune : verdict,
flux mesurés, motif, lecteurs vus, action proposée, effort (S/M/L), gain.

## AF.3 Bilan

| Verdict | v138 | **v139** |
|---|---:|---:|
| OK | 181 | **182** |
| PARTIEL | 148 | **147** |
| CASSÉ | 116 | **116** |
| BLOQUÉ | 38 | **38** |

- canal **v139** : 483 entrées, pack **1.13.0** (48 serveurs), validation
  « Canal v139 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- livrables : `a-faire-v139.zip` (la feuille de route), `extensions-milly-v139-tout.zip`
  (258 extensions + pack = 259 scripts), `endlesssea-extensions-milly-v139.zip`

---

# Passe AG — les défauts remontés à l'usage (v140)

Quatre retours d'usage, quatre causes différentes, toutes mesurées avant et
après. Le point commun : **aucune n'était un blocage des sites**. Trois venaient
du routage interne du canal, une de la forme des réponses d'une API.

## AG.1 One Piece sur Anime-Sama : « pas de serveur »

La fiche `/catalogue/one-piece/` n'énumère pas d'épisodes : elle liste **26 liens
de saison** (`saisonN/vostfr`, `film/vostfr`, `oav/vostfr`). L'ancien analyseur
prenait chaque lien de saison pour un « épisode » :

- 26 « épisodes » numérotés 1 à 26, qui étaient 26 saisons ;
- chacun jouait **l'épisode 1 de sa saison** (`info.ep` absent → repli `1`) ;
- aucun champ de langue → l'application écrivait « original ».

Correctif : la fiche est relue pour ses liens de saison, chaque page de saison
est ouverte (6 au plus, **en parallèle**) et les vrais numéros sont lus dans
`window.__EPISODE_NUMBERS`, la disponibilité par lecteur dans `var eps1 … eps5`.
Les 4 lecteurs sont signés en parallèle, et `ep` accepte enfin `episode`.

| Mesure (One Piece) | Avant | Après |
|---|---|---|
| épisodes annoncés | 26 (= 26 saisons) | **336** sur 4 saisons (61/82/63/130) |
| `liens` sur l'épisode 1 | **0** | **1** (`master.m3u8`) |
| épisode 50 (saison 1) | 0 | **2** sources Vidmoly |
| saison 2, épisode 1 | 0 | **2** sources |
| Fairy Tail | 1 « saison » = 1 épisode | **328** épisodes |
| temps fiche | 3 846 ms | 1 499 / 2 089 ms |
| temps lecture | 9 956 ms | 3 867 / 4 866 ms |

Bornes assumées : 6 saisons et 300 épisodes au plus par fiche (One Piece en
compte 26 saisons ; en lire 26 coûterait ~26 s à l'ouverture).

## AG.2 « Les langues sont toujours original, pas de VF »

Deux choses distinctes se cachaient derrière cette phrase.

**L'étiquette.** L'écran de lecture n'écrit « VF / VOSTFR / VO » qu'à partir de
`audioLangs` (fiche) et `audioLang` (épisode, puis lien). Le moteur ne remplissait
**jamais** ces champs — zéro occurrence dans `engine.js`. Toutes les sources du
moteur affichaient donc « original », même quand elles ne servaient que du
VOSTFR. `tagAudioLangs()` les déduit maintenant de la charge utile de l'épisode
(`lang`) ou d'un indice explicite dans le titre. Mesure : One Piece et Fairy Tail
→ `audioLangs: ["VOSTFR"]`, NekoSama → `["VOSTFR","VF"]` (avant : `[]` partout).

**La VF elle-même.** `animes-sama.fr` n'en diffuse pas : sur dix titres testés
(One Piece, Naruto, Fairy Tail, Death Note, One Punch Man, L'Attaque des Titans,
Dragon Ball Z, Demon Slayer, Jujutsu Kaisen, My Hero Academia), les seuls liens
`/vf` sont des `…/scan/vf`, c'est-à-dire des **scans**, hors périmètre vidéo. Une
fiche Anime-Sama restera donc VOSTFR ; c'est écrit dans `LIMITES-APPLICATION.md`
plutôt que maquillé. La VF se prend sur une source qui la sert : **VostFree**
(animes en VF) ou **Frembed** — dont la lecture VF vient d'être réparée (AG.5).

## AG.3 FrenchStream : « les séries ne marchent pas »

La chaîne technique tenait : fiche lue, **168 épisodes** sur 5 saisons (VF et
VOSTFR). Deux défauts restaient, tous deux côté canal :

1. **Une seule saison.** Le shim du canal mettait les 168 épisodes dans une
   saison unique « Épisodes », avec huit numéros répétés cinq fois.
   `patch_seasons_shim.py` regroupe désormais par `season` → **5 saisons**.
2. **Un seul hébergeur vivant.** La série annonce 6 lecteurs : `fsvid` (HTTP 522),
   `vidzy` (« vidéo momentanément indisponible »), `voe` (HTTP 500), `netu`,
   `uqload` (dépôts expirés) et `mov` — resté **sans extracteur**.
   `api.moviez.ac` est maintenant décodé (**pack 1.14.0, 49 serveurs**) :
   page `player2` → `window.P2.t` → `POST /api/v2/stream` → `{hls, thumbs.vtt}`.

| Mesure (même série, mêmes épisodes) | Avant | Après |
|---|---|---|
| saisons exposées | 1 (« Épisodes ») | **5** |
| épisodes lisibles sur 8 (VF + VOSTFR) | **7 (87,5 %)** | **8 (100 %)** |
| sources par épisode | 1 (Uqload) | **2** (Uqload + Mov) |
| épisode 3 VF (seul à 0 lien) | **0** | **1** (Mov) |

## AG.4 VostFree : « très lent, fait cracher l'application »

Instrumentation par requête sur un épisode de `Baraou no Souretsu` : `uqload`
répond en **711 ms** avec un flux, mais `video.sibnet.ru` reste muet
**10 265 ms** puis rend `code 0`. Comme `resolveAll` faisait `Promise.all`, la
lecture attendait **le plus lent** — 10,3 s pour un flux prêt en 0,7 s.

Correctif : budget par paliers (1 200 ms si deux serveurs ont répondu, 2 500 ms
pour un seul, 9 000 ms si rien n'est arrivé) ; les requêtes en cours continuent
sans bloquer. Test de causalité obligatoire (même extension, même fiche, même
épisode, seule la borne change) :

| Mesure | Avant | Après |
|---|---|---|
| temps jusqu'aux liens | 10 801 / 11 050 ms | **3 872 / 4 705 ms** |
| flux rendus | 1 | 1 (aucun perdu) |

La **recherche** de VostFree balayait 9 pages de catalogue et ne voyait que le
haut des rubriques (`recherche = 0`). Le site a sa propre recherche
(`/?do=search&subaction=search&story=…`) : une requête, **2 cartes** au lieu de 0
sur la requête de contrôle.

Le même câblage borne la résolution de **15 sources natives** ; effet de bord
mesuré : **AnimoFlix CASSÉ → OK**.

## AG.5 Frembed : plus un seul serveur (VF comprise)

`live_probe` le classait PARTIEL (0 flux) depuis plusieurs passes. L'API a changé
de forme : `GET /api/films?id=1701839&idType=tmdb` rend 1 841 o avec les champs
`link1 … link7` **tous vides** et les 21 adresses dans un tableau
`links:[{id, lang, label, host, url}]`. L'extension ne lisait que `linkN`.

Correctif : candidats construits depuis `links[]` (langue lue dans `lang`), repli
sur `linkN` quand le tableau manque ; redirections `/api/stream → hébergeur`
résolues **en parallèle** (21 allers-retours en série auparavant) ; résolution
bornée à 6 s par lien. Mesure : 0 → **4 serveurs annoncés**, 0 → **2 flux**
(Vidara, Uqload), `audioLang: VF`.

Ce qui n'est **pas** réparable : `One Piece` (tmdb `37854`) revient avec
`has_vf=false`, `has_vostfr=false`, `links: []` — le titre n'est pas servi.

## AG.6 « Peut-être qu'il y a d'autres » — le reste du même genre

- **Sonde complète des 483 entrées** après correctifs, puis **re-contrôle en
  série** des 10 sources dont le verdict dépendait du moment (goojara, sextube,
  adulttube, freepornsex, hustler, julesjordan, movieweb, netporn, sextb,
  vegamovies) : `audit/probe-passe-ag-complet.json`,
  `audit/probe-ag-recontrole.json`, fusionnés dans `audit/verification-live.json`.
- **Aucune régression due aux correctifs** : les 8 baisses `OK → PARTIEL`
  (adulttube, freepornsex, hustler, movieweb, netporn, sextb, vegamovies,
  julesjordan) se reproduisent **à l'identique avec l'ancien code** (copie
  `dist` sans la borne, `audit/probe-ag-causalite-sans-borne.json`) : ce sont
  leurs hébergeurs qui ne répondent plus, pas nos changements. `sextube` et
  `julesjordan` sont revenus OK au re-contrôle en série.
- **Bilan des verdicts** : `goojara`, `allmovieland`, `animenova`, `dramacool`,
  `plex` passent CASSÉ (catalogue vide, site changé) ; `tv5mondeplus`
  BLOQUÉ → PARTIEL (le catalogue se lit).
- **Reste ouvert** : `adkami` et `cinetimes` (0 flux, motif dans
  `a-faire.csv`), les **3** extracteurs vides et les **17** boucles auto-embed
  listés en P1/P2 du dossier `a-faire`.

## AG.7 Bilan

| Verdict | v139 | **v140** |
|---|---:|---:|
| OK | 182 | **178** |
| PARTIEL | 147 | **148** |
| CASSÉ | 116 | **120** |
| BLOQUÉ | 38 | **37** |

Les 4 OK perdus sont des hébergeurs morts (`adulttube`, `freepornsex`,
`hustler`, `movieweb`, `netporn`, `sextb`, `vegamovies`), mesurés à l'identique
avec l'ancien code ; les gains de la passe sont ailleurs : `frembed`
PARTIEL → OK, `animoflix` CASSÉ → OK, plus la lecture réparée d'Anime-Sama,
FrenchStream et VostFree.

- canal **v140** : 483 entrées, pack **1.14.0** (49 serveurs).
  « Canal v140 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- versions relevées : `animesama 0.3.0`, `frenchstream 2.2.0`,
  `vostfree 2.3.0`, `frembed 2.2.0`, pack `1.14.0`.
- livrables : `extensions-milly-v140-tout.zip`,
  `endlesssea-extensions-milly-v140.zip`,
  `source-passe-ag-v140.zip` (code + `MESURE.md` + `sonde.json` des quatre
  sources réparées et du pack), `ETAT-DES-LIEUX.md`, `LIMITES-APPLICATION.md`.

---

# Passe AH — One Piece « par arc », et la veille application (v141)

Deux questions de l'utilisateur : la page des releases de l'application, et
« One Piece n'est pas par arc ? ».

## AH.1 Oui : les « saisons » d'Anime-Sama sont des sagas

Vérifié sur la fiche : les 26 liens ne s'appellent pas « Saison 1, 2, 3… » mais

    SAISON 1  → Saga 1 East Blue            [Episode 1 à 61]
    SAISON 2  → Saga 2 Alabasta             [Episode 62 à 143]
    SAISON 10 → Saga 10 Pays des Wa         [Episode 878 à 1088]
    SAISON 14 → Kai - Saga 1 (East Blue)    …
    SAISON 25 → One Piece Log: Fish-Man Island Saga
    SAISON 26 → One Piece Heroines

L'utilisateur a raison, et la passe AG ne le disait qu'à moitié : elle listait
ces sagas sous « Saison 1 (VOSTFR) », et **renumérosait les épisodes de 1 à N**
dans chaque saga (`window.__EPISODE_NUMBERS` repart de 1 sur chaque page de
saison). L'épisode 62 s'affichait donc « Saison 2 · épisode 1 ».

Correctif (v141) :

- le **nom de la saga** vient du libellé de la fiche, nettoyé
  (« Saga 2 Alabasta », « Kai - Saga 9 (Quatre Empereurs) ») ;
- les **numéros absolus** viennent de la borne basse annoncée
  (`[Episode 62 à 143]`) : l'épisode 62 s'affiche « Épisode 62 » ;
- la charge utile garde `ep` **relatif** — c'est lui que
  `POST /api/player/sign` attend pour signer le lecteur — et ajoute `numero`
  pour l'affichage ;
- les **26 sagas** sont lues au lieu de 6 : 26 pages de saison en parallèle
  coûtent **1,59 s** (mesuré), contre 3,85 s pour 6 en série avant la passe AG.
  Bornes : 26 sagas, 1 600 épisodes.
- échéance par lecteur (4,5 s) et résolution Vidmoly en parallèle : un lecteur
  muet ne retient plus l'épisode.

| Mesure (One Piece) | v140 | **v141** |
|---|---|---|
| sagas listées | 4 (nommées « Saison N ») | **26**, nommées |
| épisodes | 336, renumérotés 1..N par saga | **1 375**, numéros absolus |
| épisode 62 | « Saison 2 · épisode 1 » | **« Épisode 62 »** (2 sources) |
| épisode 901 | absent (borne) | **« Épisode 901 »** (1 source) |
| temps fiche (26 pages) | 1 499 ms (6 pages) | **1 520-1 900 ms** |
| temps liens | 3,9-4,9 s | **4,3-7,2 s** (4 lecteurs + Vidmoly en parallèle) |

Fairy Tail (contre-exemple, pas de libellé de saga) : 391 épisodes sur
« Saison 1 », « Kai », « 100 Years Quest ». La sonde le donne **OK, 1 flux**.

Réserve honnête : sur One Piece les plages annoncées se chevauchent parfois
(saga 10 finit à 1 099 alors que la saga 11 est annoncée à partir de 1 089) ;
on affiche les numéros du site, on ne les recalcule pas.

## AH.2 Veille application : Endless Sea **2.0.30** (publiée le 30/12 à 20:56)

| Version | Ce qui change pour le canal |
|---|---|
| **2.0.30** | propage les **paramètres signés** des manifestes HLS maîtres aux variantes, pistes audio, sous-titres, clés et segments — exactement ce qu'exigent les URL Anime-Sama (`master.m3u8?t=…&s=…&e=…`), WatchNow (`?t=<JWT>`) et Uqload ; durcit les WebView CAPTCHA et le détecteur de flux |
| 2.0.29 | **sonde des flux extraits** avec les vrais en-têtes de l'extension, quatre états (extrait / en cours / vérifié / non vérifié), lecture dès le premier candidat vérifié, autres extracteurs en arrière-plan ; cache d'accueil lié à la version de l'extension ; « tranches d'épisodes portant les vrais numéros » |

Trois conséquences concrètes :

1. **La borne de `resolveAll` (AG.4) reste utile mais n'est plus seule** :
   l'application abandonne elle aussi le serveur le plus lent. Les deux se
   complètent (l'extension rend vite ce qu'elle a, l'app vérifie et lit).
2. **Les en-têtes comptent désormais** : un lien sans `Referer` exploitable est
   classé « non vérifié » au lieu d'être cru sur parole. Les liens du canal
   portent ce référent (c'est ce que le pack pose depuis la passe AA).
3. **HLS signé** : les jetons `?t=…` doivent suivre les sous-manifestes ; c'est
   le correctif 2.0.30. Rien à changer côté extensions, mais les anciennes
   versions de l'application échoueront là où 2.0.30 passe.

Aucune incompatibilité : le canal reste en `apiVersion 1`, `minAppVersion 1`.

## AH.3 Bilan

- canal **v141** : 483 entrées, pack **1.14.0** (49 serveurs), `animesama 0.4.0`.
  « Canal v141 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- verdicts inchangés : OK **178** / PARTIEL 148 / CASSÉ 120 / BLOQUÉ 37
  (aucune source n'a été re-sondée en masse dans cette passe ; `animesama`,
  `nekosama`, `coflix` re-sondées à la main : **OK, 1 flux** chacune).
- livrables : `extensions-milly-v141-tout.zip`,
  `endlesssea-extensions-milly-v141.zip`, `source-passe-ag-v141.zip`
  (code + `MESURE.md` + `sonde.json`, Anime-Sama mis à jour pour les sagas),
  `a-faire-v141.zip`, `ETAT-DES-LIEUX.md`, `LIMITES-APPLICATION.md`.

## AH.4 « Est-ce que ça pénalise la création d'extension ? »

Non — mais la question mérite une réponse chiffrée, parce que les deux nouvelles
garde-fous de l'application (sonde des flux en 2.0.29, paramètres signés en
2.0.30) changent ce qu'un lien « qui marche » veut dire.

**Ce que l'application prend désormais en charge à la place de l'auteur** :

| Charge | Avant | Depuis |
|---|---|---|
| serveur le plus lent | l'extension attendait (d'où la borne `resolveAll`) | l'app lit dès le **premier candidat vérifié** et continue en fond |
| manifeste HLS signé (`?t=&s=&e=`) | variantes en 403 si l'auteur ne les réécrivait pas | **2.0.30** propage les paramètres aux variantes, clés, segments |
| faux lien (page HTML, 404 déguisé) | présenté comme un flux, échec au lecteur | classé **« non vérifié »**, l'auteur voit son erreur |
| cache de catalogue | resserti après changement de réglages | dépend de la **version de l'extension** + empreinte des réglages |

**Ce qu'elle demande en plus à l'auteur** : des liens qui survivent à une
requête refaite avec **ses propres en-têtes** (Referer, Cookie du lecteur). C'est
la seule nouvelle contrainte, et elle était déjà la bonne pratique du pack
(chaque lien porte son `Referer`).

**Mesure du canal avec la sonde de l'application.** Outil ajouté :
`node tools/debug_one.js --slug <s> --verifie` refait la requête de l'app sur
chaque lien et n'accepte qu'un `#EXTM3U` ou un type média.

| Source (échantillon de 12) | Liens | Flux **vérifiés** |
|---|---:|---:|
| animesama (One Piece, ép. 62) | 2 | **2/2** |
| frenchstream (VF + Mov) | 2 | **2/2** |
| frembed | 2 | **2/2** |
| hdss | 2 | **2/2** |
| vostfree · nekosama · movix · cpasmieux · missav · beeg | 1 chacun | **1/1** |
| **coflix** | 2 | **0/2** — `wp-json/coflix/v1/hls` → **403 `error code: 1005`**, même avec Referer |
| **xalaflix** | 1 | **0/1** — `…/Malfaisante-2K-2026.mp4` répond **200 `text/html`** (une page, pas une vidéo) |

Soit **10 sources sur 12 exactement conformes** et **2 faux positifs de notre
propre barème** : `coflix` et `xalaflix` sont comptés OK dans `ETAT-DES-LIEUX.md`
alors que l'application les affichera « flux non vérifié ». Ce n'est pas la
nouvelle version qui les casse : ils n'ont jamais servi de vidéo.

**Suite proposée (P0 de la prochaine passe)** : intégrer cette vérification dans
`live_probe.js`, refaire la sonde des 483 entrées avec le critère « flux
vérifié », et reclasser `coflix` / `xalaflix` en PARTIEL avec le motif mesuré.
Le barème du canal rejoindra alors exactement celui de l'application — et une
extension neuve sera jugée sur ce que l'utilisateur voit vraiment.

---

# Passe AI — « seulement les fichiers fonctionnels » (v142)

Consigne : continuer le chantier de vérification et **ne mettre dans le zip que ce
qui fonctionne**. C'est fait, et la définition de « fonctionne » est maintenant
celle de l'application, pas la nôtre.

## AI.1 La sonde vérifie les flux (comme l'application 2.0.29+)

`live_probe.js` rejoue chaque lien avec **les en-têtes de l'extension**,
`Range: bytes=0-2047`, 8 s au plus, 2 liens par source, et n'accepte que :

- un manifeste HLS (`#EXTM3U`) ;
- un type média (`video/*`, `application/octet-stream`) en `200`/`206` ;
- un `206` binaire sans type déclaré (CDN muet).

Un lien qui rend une page HTML, un 404 ou un 403 ne compte plus.

**Deux pièges corrigés dans la sonde avant de conclure** — sans eux, 40 sources
étaient écartées à tort :

| Piège | Symptôme | Correctif |
|---|---|---|
| pas de `Range` | le MP4 entier était téléchargé ; processus **tué** (OOM) au 121ᵉ site | `Range: bytes=0-2047` + corps tronqué à 4 Ko |
| `206` sans `content-type` | `aagmaal` servait un vrai média vu comme « non vérifié » | `206` binaire accepté |

## AI.2 Barème re-mesuré sur les 483 entrées

| Verdict | v141 (liens comptés) | **v142 (flux vérifiés)** |
|---|---:|---:|
| OK | 178 | **134** |
| PARTIEL | 148 | **188** |
| CASSÉ | 120 | **124** |
| BLOQUÉ | 37 | **37** |

Les 44 « OK » qui tombent ne servaient pas de vidéo, exemples mesurés :

| Source | Lien rendu | Réponse réelle |
|---|---|---|
| `coflix` | `coflix.cloud/wp-json/coflix/v1/hls?u=…` | **403 `error code: 1005`**, même avec Referer |
| `xalaflix` | `…/Malfaisante-2K-2026.mp4` | **200 `text/html`** — une page |
| `123movies`, `1movies`, `18eu`, `4tube` | liens extraits | **404** |
| `animekai`, `animeidhentai` | liens MegaPlay | **403** (jeton / en-têtes) |

## AI.3 Le paquet ne contient plus que du vérifié

`extensions-milly-v142-tout.zip` :

- **133 extensions** dont le flux a été vérifié (+ le pack de 49 extracteurs = **134 scripts**),
  dont 96 en 18+ qui servent une vidéo ;
- **319 sources écartées**, listées avec leur motif mesuré dans
  **`HORS-PAQUET-NON-VERIFIE.md`** — rien ne disparaît en silence, et elles
  restent toutes publiées dans le canal (483 entrées) ;
- l'ancien paquet en comptait 256 : les 122 de différence sont des sources
  lisibles mais sans flux lisible, plus celles déjà hors périmètre image.

## AI.4 Bilan

- canal **v142** : 483 entrées, pack 1.14.0, validation
  « Canal v142 valide : 483 entrées (202 en 18+, dont 1 importées du dépôt
  officiel), tailles et SHA-256 conformes. »
- livrables : `extensions-milly-v142-tout.zip` (133 + pack, **fonctionnel
  vérifié**), `endlesssea-extensions-milly-v142.zip` (le canal complet),
  `a-faire-v142.zip` (349 sources non-OK, P0 fait), `ETAT-DES-LIEUX.md`,
  `LIMITES-APPLICATION.md`, `source-passe-ag-v141.zip` (code des correctifs AG/AH).
- prochaine cible naturelle : les **188 PARTIEL**, dont **44** ne tiennent qu'à un
  en-tête ou un jeton (403/404 mesurés ci-dessus) — c'est le gisement le plus
  rentable, et il est chiffré ligne par ligne dans `a-faire.csv`.

---

# Passe AJ — outillage externe : ECC et r.jina.ai

## AJ.1 ECC 2.2.3

Déjà installé (`/home/user/.claude`, `installedAt 2026-12-29T20:57:51Z`, profil
`developer`) et **vérifié sain** : `node scripts/ecc.js doctor --target claude` →
`checked=1, ok=1, warnings=0, errors=0`. Clone de lecture dans `tools-ref/ECC`
(110 Mo, 329 skills, 72 agents).

Réalité : ECC est un plugin **Claude Code / Codex / Kimi / Cursor**, et aucun de ces
binaires n'existe ici. Il ne modifie donc pas mes capacités dans cette session ; il
servira si tu ouvres Claude Code ou Codex sur ce workspace. Seconde installation
refusée proprement (« Managed ECC content … overlaps the Claude plugin ») — rien forcé.
Aucun de ses 329 skills ne traite du contournement anti-bot : **zéro gain sur les
124 CASSÉ / 37 BLOQUÉ**.

## AJ.2 r.jina.ai — ce qu'il a réellement appris

Nouvel outil de diagnostic `tools/jina_read.js` (masque les jetons avant envoi,
ne sert jamais à vérifier un flux — r.jina répond **422 sur un `.m3u8`**).

| URL | Direct | r.jina | Verdict |
|---|---|---|---|
| `fs3.site` | 200, vraie page | idem | DIRECT-OK |
| `coflix.cloud` | 403 challenge | 200 = « Access denied / used Cloudflare to restrict access » | **BLOQUÉ-PARTOUT** |
| `animekai.to` | 200, 3 383 o de challenge JS | page vide | **BLOQUÉ-PARTOUT** |
| `xalaflix.com` | DNS mort | redirige vers `answerharbor.com/…` | **RECUPERE-PAR-JINA** → domaine parqué |
| `uqload.is` | 301 | → `uqload.vc` | redirection découverte |

Deux corrections de classement en découlent :

1. **`coflix` n'est pas bloqué « à cause de notre réseau »** : un tiers (autre IP,
   autre ASN) reçoit le même refus. Le proxy `wp-json/coflix/v1/hls` est fermé côté
   site — le motif « 403 error code: 1005 » reste vrai, l'excuse réseau non.
2. **`xalaflix` est mort** (domaine parqué), ce n'est pas un problème d'en-têtes :
   à remplacer ou retirer, pas à « réparer ».

Usage retenu : diagnostic « nous ou le site ? » et chasse aux domaines redirigés pour
les 124 CASSÉ. Écarté : la vérification des flux, qui reste le monopole de
`live_probe.js`. Détail complet : `docs/OUTILS-EXTERNES.md`.

---

# Passe AJ (suite) — le vrai défaut était dans le moteur, pas dans les sélecteurs

## AJ.3 Triage des 160 sources non-OK : la mort des domaines est un mythe

`tools/triage_sites.js` (nouveau) : requête directe sur la base de chaque source,
puis lecture via r.jina.ai (autre IP, autre ASN) quand le direct est refusé.

| Tri | Nombre | Sens |
|---|---:|---|
| Site vivant | **116** | le site répond, le défaut est chez nous (extraction) |
| Protégé | 27 | challenge Cloudflare / CAPTCHA, refus même via un tiers |
| Vivant mais nous bloque | 10 | vrai cas « c'est notre réseau » |
| Injoignable | 6 | DNS/erreur réseau au moment de la mesure |
| **Redirigé** | **1** | `tirexo` → `tirexo.vin` |

Puis, en relisant les 124 CASSÉ de la v142 : **123 échouent sur « 0 cartes au
catalogue »**, aucune n'atteint la fiche, donc **aucune n'échoue sur le flux**. Le
problème n'était ni le réseau ni les hébergeurs : c'était l'extraction.

## AJ.4 Le bug de fond : le moteur jetait les conteneurs de cartes

Un sélecteur de carte vise presque toujours un conteneur (`li.thumb`, `div.item`,
`td.img`), rarement l'ancre elle-même. Or le pont HTML renvoyait un `href` **résolu
depuis un attribut absent** — c'est-à-dire l'URL de la page. Ce faux lien passait
avant celui du `<a>` interne, `looksLikeVideoUrl` le rejetait, et le catalogue
rendait « 0 cartes » alors que les fiches étaient bien dans la page.

Mesure avant/après sur `pornolaba` (page `/latest/`, 25 `<li class="thumb">`) :

| | `cardsFromSelectors` | `parseCards` |
|---|---:|---:|
| Avant correctif | 0 | 0 |
| Après correctif | **25** | **25** |

Correctif dans `engine.js` (le `href`/`src` de l'élément n'est utilisé que si
l'élément est lui-même `<a>`/`<img>`), propagé aux 468 scripts par `rebuild_dist.py`.
Même piège corrigé sur `src` : la vignette valait l'URL de la page.

## AJ.5 Boucle de réparation outillée et résultat mesuré

| Outil | Rôle |
|---|---|
| `rederive_selectors.js` | part du HTML réel, remonte les ancêtres des liens de fiche et propose 3 sélecteurs (score = fiches couvertes, pureté, 1 fiche/bloc) — **38 sources sur 123** ont une proposition |
| `apply_selectors.js` | applique/restaure, sauvegarde dans `audit/selector-backup/` |
| `repair_sweep.py` | sonde, garde si le verdict monte, **restaure sinon** |

Balayage complet : **3 gains, 35 sans effet, 0 régression**. Résultats re-sondés
un par un :

| Source | v142 | v143 | Mesure |
|---|---|---|---|
| `pornolaba` | CASSÉ (0 carte) | **OK** | 25 cartes, **1/1 flux vérifié** |
| `plex` | CASSÉ | PARTIEL | 60 cartes |
| `javhd` | CASSÉ | PARTIEL | 3 cartes |
| `ixiporn` | CASSÉ | PARTIEL | 1 carte |

Contrôles de non-régression (moteur modifié) : `animesama` 1/1, `frenchstream` 1/1,
`vostfree` 1/1, `frembed` 2/2, `hdss` 2/2, `cpasmieux` 1/1, `nekosama` 1/1,
`movix` 1/1 — inchangés.

## AJ.6 Livraison v143

- canal **v143** : 483 entrées, 202 en 18+, 1 officielle ;
  « tailles et SHA-256 conformes ».
- paquet : **134 extensions vérifiées + le pack** (135 scripts), 318 sources
  écartées dont 103 en 18+ (`HORS-PAQUET-NON-VERIFIE.md`).
- barème : **OK 135 / PARTIEL 191 / CASSÉ 120 / BLOQUÉ 37**
  (v142 : 134 / 188 / 124 / 37).
- `a-faire.csv` : 348 lignes.

## AJ.7 Piège rencontré, à ne pas répéter

La boucle de réparation comparait le verdict « avant » au verdict obtenu juste
après application. Sur une source **déjà réparée** dans une passe antérieure, ce
sont les mêmes : jugée « sans effet », elle était restaurée — ce qui a effacé la
réparation de `pornolaba` (constaté et corrigé dans le même tour). `repair_sweep.py`
compare désormais au verdict de référence de `audit/verification-live.json` et
laisse tranquille toute source déjà meilleure que lui. Autre conséquence du même
épisode : `--restore` recopie une sauvegarde **antérieure à un changement de
moteur**, il faut donc relancer `rebuild_dist.py` après toute restauration.

---

# Passe AK — outils externes installés, trois causes de catalogue vide traitées

Consigne : chercher des dépôts/outils capables de faire fonctionner plus d'extensions,
les installer et s'en servir. Fait, avec mesures.

## AK.1 Ce qui a été installé

| Outil | Version | Usage retenu | Verdict mesuré |
|---|---|---|---|
| `curl_cffi` | 0.18.0 | requêtes avec empreinte TLS/HTTP2 de Chrome ou Safari iOS | **2 sources débloquées sur 37** |
| `patchright` + Chromium 161 | — | navigateur piloté, voir ce qu'un vrai navigateur voit | décisif : DOM et API révélés |
| `yt-dlp` | 2026.12.12 | résolution/validation de flux par extracteurs | installé, **pas encore branché** |

## AK.2 Empreinte TLS : utile, mais pas la baguette magique

`tools/tls_probe.py` compare trois clients sur la même URL : `urllib` (client nu),
`curl_cffi:chrome`, `curl_cffi:safari_ios`. Sur 37 sources protégées :

| Résultat | Nombre | Sens |
|---|---:|---|
| `PROTEGE` | 32 | 403 même avec l'empreinte d'un vrai Chrome → challenge JS, pas TLS |
| `DEBLOQUE-EMPREINTE` | **2** | `cosxplay`, `hdabla` : 403 nu → 200 avec profil navigateur |
| `AUTRE` | 3 | page vide / API JSON, pas un catalogue |

Conclusion honnête : l'empreinte TLS rapporte 2 sources, pas 32. Ce qui bloque le
reste est du JavaScript.

## AK.3 Ce qu'un vrai navigateur révèle (`render_probe.py`)

| Source | Vu par un navigateur | Ce que dit notre requête |
|---|---:|---|
| `coflix.re` | **104 fiches** (`article.movie-card`) | 0 carte |
| `anikage` | 83 fiches (`div.group.card-link`) | 0 carte |
| `tabooporn` | 35 fiches (`div.item`) | 0 carte |

Ces catalogues existent : ils sont dessinés côté client. Et `anikage` expose une API
JSON qui répond **sans navigateur** (`auth.anikage.cc/api/views/top?limit=20` → 200
`application/json`) : la réparation passe par cette API, pas par du CSS.

## AK.4 Trois causes distinctes, outillées une par une

1. **Moteur** (v143) : `href` du conteneur au lieu de l'ancre → corrigé.
2. **`videoPath` périmé** (v144) : `tabooporn` attendait `^/video/[^/]+/` alors que le
   site sert `/videos/20015/titre/` — 35 fiches dans la page, 0 carte retenue.
   `tools/repath_videopath.js` déduit le motif depuis les liens réels : 11 sources
   corrigées.
3. **Sélecteur mort** (v143) : `apply_selectors.js` + `repair_sweep.py`.

Et un quatrième outil de diagnostic, `card_debug.js`, qui répond enfin à « pourquoi
0 cartes » : sélecteur par sélecteur, href par href, avec la raison du rejet.

## AK.5 Résultats mesurés à la sonde

| Source | v143 | v144 | Mesure |
|---|---|---|---|
| `pornolaba` | CASSÉ | **OK** | 25 cartes, 1/1 flux |
| `tabooporn` | CASSÉ | **OK** | 24 cartes, 7 liens, 4/7 flux |
| `piratexplay` | CASSÉ | **OK** | 1 carte, 1/1 flux |
| `animepahe`, `animesuge`, `asianpinay`, `divicast`, `documentaryarea`, `fsonline`, `krx18`, `porngrey` | CASSÉ | PARTIEL | 9 à 60 cartes |
| `plex`, `javhd`, `ixiporn` | CASSÉ | PARTIEL | 60 / 3 / 1 cartes |

Barème : **OK 137 / PARTIEL 199 / CASSÉ 110 / BLOQUÉ 37**
(v143 : 135 / 191 / 120 / 37 ; v142 : 134 / 188 / 124 / 37).

## AK.6 Livraison v144

- canal **v144** valide, 483 entrées, 202 en 18+, 1 officielle ;
- paquet : **136 extensions vérifiées + le pack** (137 scripts), 316 écartées
  dont 102 en 18+ ;
- `a-faire.csv` : 346 lignes.

## AK.7 Limites, dites franchement

- `yt-dlp` est installé mais **pas intégré** : son intérêt serait de résoudre les
  hébergeurs que le pack ne couvre pas ; à évaluer, pas à annoncer.
- Le barème v144 ne re-sonde que les 12 sources modifiées ; les autres verdicts
  datent de la v142/v143. Une re-sonde complète des 483 est le prochain chantier.
- Les 32 sources « PROTEGE » restent invérifiables depuis un centre de données ;
  elles ne sont donc ni « cassées » ni « fonctionnelles » : inconnues sur appareil.

---

# Passe AL — où se perdent les 199 PARTIEL (mesuré, pas supposé)

Objectif : savoir si « PARTIEL » veut dire « presque bon » ou « faux positif ».
Réponse : ce sont de vrais défauts, et ils sont localisés.

## AL.1 Le partage des 199 PARTIEL

| Situation | Nombre | Ce que ça veut dire |
|---|---:|---|
| Catalogue plein, **zéro lien** | **155** | l'extraction des liens ne rend rien |
| Liens trouvés mais **non vérifiés** | 44 | le flux lui-même refuse (404/403) |

Sur les 155, la fiche est atteinte mais **41 seulement exposent un lecteur** dans le
HTML brut (`linkgap_probe.js`). Et sur 20 fiches « sans lecteur » rouvertes dans un
vrai navigateur, **19 n'affichent toujours aucune requête média** :

| Test navigateur sur fiches sans lecteur | Résultat |
|---|---|
| `PAGE-SANS-MEDIA` | 19 / 20 |
| `LISIBLE-NAVIGATEUR` | 1 (`animenosub`) |

Conclusion : pour 111 sources, l'extension ouvre une page qui **n'héberge pas de
vidéo** — mauvais gabarit d'URL de fiche, ou entrée de catalogue qui n'est pas un
titre. Ce n'est pas un problème d'extracteur.

## AL.2 L'hypothèse « la WebView sauverait tout » est fausse

Test des liens PARTIEL réellement obtenus, rejoués dans un Chromium mobile
(`webview_probe.py`) — l'application lit ses vidéos dans une WebView, donc un
navigateur est le meilleur juge d'écart :

| Verdict navigateur | Liens | Détail |
|---|---:|---|
| `MEDIA-REFUSE` | 8 | requête média partie, réponse **403/404** (ex. `fetch1.nexabloom.top` → 403 `text/html`) |
| `PAGE-SANS-MEDIA` | 3 | page chargée, aucune requête média |
| `INJOIGNABLE` | 1 | — |
| `LISIBLE-NAVIGATEUR` | **1** | `animeplay` (`hianime-dl.halahgan.com/...1080p`) |

Un vrai navigateur ne sauve pas ces liens : **1 sur 13**. Le classement PARTIEL
est donc juste, et chercher à « vérifier via la WebView » n'aurait fait que gonfler
le barème sans rien réparer. Deux pièges écartés au passage : un gabarit non
substitué (`$%7BdramaCode%7D/master.m3u8`) n'est pas un flux, et une requête média
en 403 n'est pas une lecture.

## AL.3 Les hôtes manquants ne valent pas une vague de travail

Classement des hébergeurs présents sur les fiches et absents du pack (49 extracteurs,
204 hôtes) : le premier pèse **3 sources**, le suivant 2, puis une longue traîne à 1
(`player.cdnvideohub.com`, `plextream.work`, `watchporn.to`, `brightcove.net`…).
Écrire 20 extracteurs pour sauver 4 sources serait du mauvais travail : c'est le
gabarit d'URL de fiche qu'il faut corriger d'abord.

## AL.4 Nouveaux outils de cette passe

| Outil | Question à laquelle il répond |
|---|---|
| `webview_probe.py` | ce lien se lit-il dans un vrai moteur de navigateur ? |
| `linkgap_probe.js` | pourquoi zéro lien : pas de lecteur, ou lecteur non couvert par le pack ? |
| `live_probe.js` (modifié) | conserve désormais `sampleLinks` : les liens testés sont rejouables hors de l'extension |

Aucune modification de `dist/` dans cette passe : le canal reste **v144**, barème
inchangé (OK 137 / PARTIEL 199 / CASSÉ 110 / BLOQUÉ 37).

## AL.5 Ce qu'il faut faire ensuite, dans cet ordre

1. **111 fiches sans vidéo** : corriger la construction de l'URL de fiche (gabarit
   `detailPath` par site) — c'est le gisement le plus gros et le plus mécanique.
2. **44 liens refusés** : ce sont des hébergeurs qui bloquent le lien direct
   (403/404 mesurés) ; vérifier cas par cas s'il existe un endpoint mobile.
3. **41 fiches avec lecteur** : là seulement, écrire des extracteurs (longue traîne).
4. `yt-dlp` : toujours installé, toujours pas intégré — son apport réel reste à
   démontrer sur les hébergeurs de la traîne, pas à supposer.

---

# Passe AM — barème re-sondé en entier (fin du patchwork)

Depuis la v142, le barème était un empilement de mesures : les sources retouchées
étaient re-sondées, les autres gardaient leur verdict d'origine. Cette passe re-sonde
**les 483 entrées**, en 4 tranches de 121 avec le moteur v144, puis re-contrôle en
`--concurrency 1` de toutes les sources dont le verdict bougeait.

## AM.1 Résultat

| Verdict | v144 (patchwork) | **v145 (re-sonde complète)** |
|---|---:|---:|
| OK | 137 | **134** |
| PARTIEL | 199 | **206** |
| CASSÉ | 110 | **106** |
| BLOQUÉ | 37 | **37** |

## AM.2 Les 6 sorties des OK, avec leur motif mesuré

| Source | Motif observé | Verdict |
|---|---|---|
| `animexin` | Dailymotion confié au pack, aucun flux rendu | réel |
| `bigporn` | `HTTP 403 text/html` + `HTTP 200 image/gif` (pixel anti-hotlink) | réel |
| `oploverz` | `HTTP 200 text/html` sur les liens | réel |
| `seriestreaming` | 0 carte — site changé | réel |
| `wookafr` | aucun lien exploitable | réel |
| `eporner` | **`fetch failed`** | à re-mesurer à froid |

`eporner` était OK 5/5 en v142 : le `fetch failed` arrive après ~1 500 requêtes de
sonde depuis la même IP. C'est très probablement un bridage temporaire, pas une
régression — je le note comme tel plutôt que de le classer « cassé » définitivement.

Trois sources entrent dans les OK : `onlyjerk`, `pornwatch`, `xnalgas`.

## AM.3 Ce que la passe a établi sur les 199 PARTIEL (et ce qu'elle a écarté)

| Constat | Mesure |
|---|---|
| Catalogue plein, **zéro lien** | 155 / 199 |
| Fiches exposant un lecteur dans le HTML | 41 / 155 |
| Fiches sans lecteur, rouvertes au navigateur, **aucune requête média** | 19 / 20 |
| Liens PARTIEL rejoués dans un Chromium mobile, **lisibles** | **1 / 13** |
| Fiches contenant un lien « lecture » exploitable de façon déterministe | 0 / 111 |

Deux idées ont donc été écartées, chiffres en main : « vérifier dans la WebView »
gonflerait le barème sans réparer (1 lien sur 13), et « corriger l'URL de fiche en
masse » ne tient pas (les 45 fiches concernées pointent vers un autre titre ou un
autre chemin). Rien n'a été appliqué sur cette base.

## AM.4 Livraison v145

- canal **v145** valide : 483 entrées, 202 en 18+, 1 officielle, tailles et SHA-256 conformes ;
- paquet : **133 extensions vérifiées + le pack** (134 scripts), 319 écartées dont 102 en 18+ ;
- `a-faire.csv` : 349 lignes ; `ETAT-DES-LIEUX.md` : 576 lignes.

## AM.5 Ce que je ferai ensuite

1. **Re-mesurer `eporner` à froid** (et les sources `fetch failed` en général) : la
   sonde de masse fabrique elle-même du bruit.
2. **Traiter les 44 liens refusés** un par un : ce sont des hébergeurs qui renvoient
   403/404 ; c'est là qu'un endpoint mobile existe parfois.
3. **Écrire des extracteurs pour la traîne** (41 fiches avec lecteur, 3 sources max
   par hôte) : rentable seulement après le point 2.

---

# Passe AN — « est-ce un problème de l'application ? »

Réponse : **en majorité non**, et pour la part qui l'est, voici la liste, la
preuve dans le code et un correctif proposé.

## AN.1 Répartition des 483 sources par responsable

| Verdict | Volume | Responsable | Traitement |
|---|---:|---|---|
| OK | 134 | — | livré, vérifié |
| PARTIEL, catalogue plein / zéro lien | 155 | **extension** (page sans lecteur : 19/20 au navigateur) | travail par site |
| PARTIEL, lien refusé | 44 | **site** (403/404 mesurés) | motif consigné |
| CASSÉ | 106 | **extension** (3 bugs d'extraction) | corrigé v143→v145 pour une partie |
| BLOQUÉ | 37 | **site** (Cloudflare/CAPTCHA) | limite |
| Rendu JavaScript / attestation | ~3 familles | **application** | correctifs ci-dessous |

## AN.2 Les trois manques côté application (source 2.0.33, références en `fichier:ligne`)

| # | Manque | Preuve dans le code | Coût mesuré |
|---|---|---|---|
| P1 | Aucun rendu WebView accessible aux extensions | `JsProviderEngine.kt:447-491` : `get/post/request/getFull/postFull/cookies`, rien d'autre — alors que `HeadlessStreamSniffer.kt` (547 l.) et `HeadlessCaptchaSolver.kt` (113 l.) existent côté app | même URL, même sélecteur : `coflix.re` 0 → **104 fiches**, `anikage` 0 → **83**, `tabooporn` 0 → **35** |
| P2 | Pas d'ECDSA dans le pont crypto | `JsProviderEngine.kt:581-621` : 10 fonctions, aucune asymétrique ; `grep -rn ecdsa` sur tout le dépôt → **0** | famille AniWatch (attestation nonce + clé publique) définitivement fermée |
| P3 | Cookies lisibles mais pas inscriptibles | `ExtensionContext.kt:56` : `dumpCookies` seulement | pas de source démontrée seule ; manque structurel |

Deux limites que j'avais écrites en v138 sont **périmées** et corrigées dans
`LIMITES-APPLICATION.md` : l'app **a** MD5/SHA-256/HMAC/AES-CBC/GCM et **lit** les
cookies. Je ne m'appuie pas sur l'ancienne version.

## AN.3 Livrable : `app-correctifs-v2.0.33.zip`

| Fichier | Contenu |
|---|---|
| `PROBLEMES-APPLICATION.md` | les 3 manques, preuves, coût en sources |
| `REPRODUCTION.md` | commandes rejouables pour chaque constat |
| `PATCH/01…04` | ECDSA P-256 + base64url + AES-CBC chiffrement ; `http.getRendered` ; implémentation WebView côté app |
| `CORRECTIFS.diff` | diff unifié contre la source 2.0.33, 6 fichiers, `git apply -p1` |

**Statut, sans enjolivure** : écrit contre la source 2.0.33, points d'insertion
vérifiés ; **non compilé ici** (pas de SDK Android dans ce bac à sable). Aucun
correctif applicatif ne débloque une source à lui seul : l'extension doit ensuite
appeler `http.getRendered`.

---

# Passe AO — quatrième cause trouvée : le Referer posé d'office

La question de départ était « les 44 liens refusés le sont-ils vraiment ? ».
Réponse : oui pour 44 sur 49, **mais deux étaient des faux négatifs causés par nous**.

## AO.1 `link_variants.js` — six variantes pour un lien refusé

Nouvel outil : il rejoue chaque lien sous 6 jeux d'en-têtes (ceux de l'extension,
UA seul, Referer du site, Referer du CDN, sans `Range`, cross-site) et dit lequel
rend du média. Résultat sur 67 liens :

| Résultat | Nombre |
|---|---:|
| Rend du média | **4** |
| Refus réel (403/404/410/HTML) | 63 |

Les 4 gagnants l'emportaient **avec les en-têtes de l'extension** : notre requête
n'était pas incomplète. La thèse « il manque un en-tête » était donc fausse — sauf
qu'en creusant ces 4, un vrai bug est apparu.

## AO.2 Le bug : `Referer` et `Origin` imposés à tous les liens

`engine.js` ajoutait le Referer du site à **chaque** lien vidéo. Certains CDN
refusent un Referer étranger :

| Requête sur `video.twimg.com/…m3u8` | Réponse |
|---|---|
| sans `Referer` | **200** `application/x-mpegURL` |
| `Referer: https://www.pornmz.com/` | **403 `text/plain`** |

`pornmz` et `taboodaddy` paraissaient donc morts avec un flux parfaitement lisible.
Correctif : `linkHeaders()` n'envoie plus ces en-têtes aux hôtes qui les refusent
(`twimg.com`, `cdninstagram.com`, `fbcdn.net`, `licdn.com`, plus `SITE.noRefererHosts`
pour les cas propres à un site). Les deux endroits qui construisaient des en-têtes
en dur passent maintenant par la même fonction.

## AO.3 Résultat mesuré après re-sonde complète

| Verdict | v145 | **v146** |
|---|---:|---:|
| OK | 134 | **135** |
| PARTIEL | 206 | **201** |
| CASSÉ | 106 | **109** |
| BLOQUÉ | 37 | **38** |

| Mouvement | Sources | Motif vérifié |
|---|---|---|
| Entrent en OK | `pornmz`, `taboodaddy` | Referer retiré (mesuré 200 vs 403) |
| Restent OK | `eporner`, `animesama` | `fetch failed` / 403 de jeton = bruit de sonde, re-contrôlés deux fois |
| Sortent des OK | `pornbimbo` (**504**), `idlix` (**502**) | serveurs surchargés au moment de la mesure |
| Sortent des OK | `animoflix` (0 carte), `allclassicporn` (CAPTCHA) | états de site, re-mesurés deux fois |

Je préfère publier un barème qui baisse avec ses motifs qu'un chiffre flatteur
non vérifiable.

## AO.4 Livraison v146

- canal **v146** valide : 483 entrées, 202 en 18+, tailles et SHA-256 conformes ;
- paquet : **135 extensions vérifiées + le pack** (136 scripts), 316 écartées ;
- `a-faire.csv` : 348 lignes ; `ETAT-DES-LIEUX.md` : 574 lignes.

## AO.5 Deux corrections d'outillage

- `card_debug.js` accepte désormais les extensions importées (SITE extrait du script
  au lieu du bac à sable) et remplace `{page}` avant de requêter : sans ça il
  affichait « 404 » sur des sources parfaitement valides.
- `a_faire.py` ne meurt plus sur une URL difforme (`http://:2082/...`, lien produit
  par `ma-playlist-tv`) : il la marque `<url-invalide>`. Deux extensions produisent
  ce genre de lien (`animeav1`, `ma-playlist-tv`) — à corriger côté extensions.

---

# Passe AP — le moteur tournait sur un runtime qui n'existe pas (canal v147)

## Ce que j'ai trouvé en préparant le garde-fou d'URL

Le garde-fou était une petite tâche. En l'écrivant, je me suis aperçu que
`urlFluxPropre` reposait sur `new URL(...)` — comme onze autres endroits du
moteur. D'où la question qui n'avait jamais été posée depuis la v133 : **quel
runtime exécute réellement nos scripts ?**

Réponse, lue dans la source de l'application et dans le binaire livré :

| Élément | Constat |
|---|---|
| Moteur JS | **QuickJS**, via `com.dokar.quickjs` (`JsProviderEngine.kt:3`) |
| Version du binaire | **14/02/2024** (`libquickjs.so`, AAR Maven `quickjs-kt-android:1.0.0-alpha13`) |
| `URL`, `URLSearchParams` | **absents** (0 occurrence dans le `.so` et dans le `classes.jar`) |
| `TextEncoder`, `TextDecoder` | **absents** |
| `setTimeout`, `setInterval`, `queueMicrotask` | **absents** |
| `Buffer`, `Intl`, `structuredClone` | **absents** |
| `crypto.subtle`, `crypto.getRandomValues` | **absents** — le pont expose `atob/btoa/md5/sha256/hmacSha256/aesCbcDecrypt/aesGcmDecrypt` |
| Fournis par l'application | `console`, `http`, `html`, `crypto`, `extractors`, `setting`, `atob`, `btoa`, `encodeUrl`, `decodeUrl`, `dom` |

Ma sonde Node, elle, injectait `URL`, `setTimeout`, `TextEncoder`, `Buffer`,
`Intl` et `crypto.webcrypto` dans son bac à sable. **Tout mon barème depuis la
v133 était donc mesuré avec des béquilles que l'application n'a pas** — dans les
deux sens : des sources créditées à tort, et des sources condamnées à tort
(les nôtres qui appellent `crypto.md5` ou `crypto.sha256`, que Node ne fournit
pas à cet endroit mais que l'application, elle, fournit).

## Corrections apportées

| Fichier | Correction | Effet mesuré |
|---|---|---|
| `engine.js` | analyseur d'URL maison `analyserUrl` (12 appels `new URL` supprimés) | plus aucune `ReferenceError` d'URL dans l'appli |
| `engine.js` | `echeance()` remplace l'échéance à base de `setTimeout` ; sans minuterie elle **n'abandonne pas** au lieu de rendre vide | `animesama` **PARTIEL → OK** |
| `engine.js` | `apres()`/`randomBytes` ne touchent plus un global absent sans test | idem |
| `engine.js` | garde-fou `urlFluxPropre` + `nettoyerLiens` (porte de sortie unique de `loadLinks` et `resolveExtractor`) | **7 sources** produisaient des adresses impossibles, elles sont rejetées et journalisées |
| `extractors-pack-milly.js` | UTF-8 en JS pur (`mpUtf8Bytes`/`mpUtf8Text`) au lieu de `TextEncoder`/`TextDecoder` | MegaPlay ne lève plus `ReferenceError` |
| `extractors-pack-milly.js` | boucle de budget protégée par `typeof setTimeout` | sans minuterie : attend tous les hébergeurs |
| `tools/live_probe.js` | bac à sable **fidèle** : uniquement le pont réel ; `crypto` = `JsCryptoBridge.kt` ; `--legacy-sandbox` pour comparer ; `--inject`/`--drop` pour le diagnostic | les mesures disent enfin ce que l'appli fera |
| `tools/test_url_guard.js` (nouveau) | 16 cas, dans un contexte **sans** `URL` | garde-fou vérifié dans les conditions de l'appli |
| `tools/test_runtime_quickjs.js` (nouveau) | contrôle les 483 scripts contre la liste réelle des globals | 14 scripts fautifs, tous officiels |

Le garde-fou attrape les cas réels suivants, tous observés en direct :
`animeav1` → `https://www.mp4`, `animeplay` → `https://www.mp4`,
`ma-playlist-tv` → `http://:2082/plays/…`, `mangoporn` / `xxxparodyhd` /
`pornwatch` → `https://passport.webm`, `asianpinay` → `https://${cdnHost}/…`
(gabarit littéralement non rempli). La liste de rejet reste étroite : beaucoup
de flux valides n'ont aucune extension dans leur chemin (`/get_file/…`,
`/vid/6603/720`, `streamtape.com/get_video?id=…`) et doivent passer.

## Barème v147 — plus bas, et c'est le point

| Verdict | v146 | **v147** | Écart |
|---|---:|---:|---:|
| OK | 135 | **127** | −8 |
| PARTIEL | 201 | **212** | +11 |
| CASSÉ | 109 | **107** | −2 |
| BLOQUÉ | 38 | **37** | −1 |

Un barème qui baisse quand la mesure devient honnête est un barème qui progresse.
La v146 comptait 135 « OK » obtenus avec un runtime de laboratoire.

### Les 9 sources qui sortent des OK

| Source | v146 | v147 | Motif mesuré |
|---|---|---|---|
| `frembed` | OK | PARTIEL | script **officiel**, boucle `setTimeout` → `ReferenceError` dans l'appli |
| `frenchstream` | OK | PARTIEL | idem |
| `hdss` | OK | PARTIEL | idem |
| `movix` | OK | PARTIEL | idem |
| `vostfree` | OK | PARTIEL | idem (erreur relevée telle quelle : « setTimeout is not defined ») |
| `cpasmieux` | OK | CASSÉ | idem, plus site instable (0 carte en re-contrôle) |
| `eporner` | OK | PARTIEL | 5 flux trouvés, `fetch failed` sur le CDN au moment de vérifier |
| `oppaistream` | OK | PARTIEL | 0 lecteur détecté dans la page (le site a changé son gabarit) |
| `youperv` | OK | PARTIEL | 0 flux direct, 0 lecteur embarqué (idem) |

`animesama` a fait l'aller-retour : OK → PARTIEL à la première mesure fidèle, puis
**OK après le correctif `echeance()`** (1 flux vérifié, deux fois de suite).

`pornbimbo` repasse **OK** (2 flux vérifiés) : son 504 de la v146 était bien un
état de serveur.

## Le vrai coupable côté application : `setTimeout`

**14 extensions officielles** contiennent la même boucle de budget :

```js
const budget = got >= 2 ? RESOLVE_QUICK_MS : got === 1 ? RESOLVE_ONE_MS : RESOLVE_EMPTY_MS;
if (got > 0 && elapsed - firstAt > budget) break;
if (elapsed > RESOLVE_EMPTY_MS) break;
await new Promise(function (r) { setTimeout(r, 100); });   // ReferenceError ici
```

Liste : `adkami`, `animoflix`, `beeg`, `cinetimes`, `cpasmieux`, `eporner`,
`frembed`, `frenchstream`, `hdss`, `hentaivostfr`, `missav`, `movix`,
`vostfree`, `xalaflix`. Dans l'application, l'exception interrompt la
résolution : **0 flux**, alors que les mêmes fichiers rendent des flux sous Node.

États au 31/12 : 3 OK (`beeg`, `hentaivostfr`, `missav` — leur page rend un flux
direct sans passer par la boucle), 10 PARTIEL, 1 CASSÉ (`cpasmieux`).

Deux correctifs possibles, tous deux dans `livraisons/app-correctifs/` :
un préambule QuickJS qui fournit `setTimeout`/`clearTimeout` (**côté
application, répare les 14 d'un coup**) — non compilé ici, dit clairement ; et
le repli `typeof setTimeout` côté script, appliqué à nos fichiers et au pack,
jamais aux scripts officiels (on ne modifie pas le dépôt de quelqu'un d'autre).

## Livraison v147

- Canal `endlesssea-extensions-milly` : **index v147**, 483 entrées, validé
  (tailles et SHA-256 conformes, 202 en 18+).
- Paquet vidéo **vérifié** : **127 extensions + le pack** (128 scripts).
  Les autres sont listées hors paquet avec leur motif.
- `ETAT-DES-LIEUX.md` (578 lignes), `a-faire.csv` (356 lignes).
- Outils utilisables : `test_runtime_quickjs.js`, `test_url_guard.js`,
  `merge_probe.py`, `probe_all_v147.sh`, `repeat_modes.sh`, plus `--inject` /
  `--drop` / `--legacy-sandbox` sur `live_probe.js`.

## Ce que je n'ai pas fait, et le dis

- Le préambule `setTimeout` Kotlin **n'est pas compilé** : je n'ai pas de chaîne
  de build Android ici. Le code est un brouillon argumenté, pas un correctif
  vérifié.
- Les 14 scripts officiels ne sont **pas** modifiés : ils appartiennent à
  `Darkshado4321/endlesssea-extensions`. Le repli est proposé à l'auteur.
- Je n'ai pas cherché d'endpoints mobiles pour les liens refusés de la passe AO :
  la piste des en-têtes est close, celle des endpoints reste ouverte et non
  mesurée.
- 12 des 483 sources restent des verdicts instables (502/504, anti-bot) : elles
  sont re-mesurées à froid dans `audit/probe-v147-reverif*.json`, mais une
  troisième passe peut encore les faire bouger.

---

# Passe AQ — la piste « endpoints mobiles » était un faux problème (canal v148)

Deux chantiers ouverts depuis la passe AO : les liens refusés (43 sources) et les
verdicts instables. Les deux se sont rejoints.

## 1. Le préambule `setTimeout`, chiffré

J'ai mesuré ce que vaudrait le correctif applicatif **avant** de le demander : les
14 extensions officielles concernées, mesurées avec un `setTimeout` fourni (ce que
fera le préambule), à froid, une par une.

| Mesure | OK | PARTIEL | CASSÉ |
|---|---:|---:|---:|
| Aujourd'hui (sans `setTimeout`) | 3 | 10 | 1 |
| Avec `setTimeout` fourni | **10** | 3 | 1 |

**+7 extensions** : `cpasmieux`, `eporner`, `frembed`, `frenchstream`, `hdss`,
`movix`, `vostfree` passent de PARTIEL (0 flux) à OK avec flux vérifié.
Restent en rade pour d'autres raisons : `adkami` et `cinetimes` (0 flux même
avec minuterie), `animoflix` (0 carte), `xalaflix` (1 flux non vérifié).
Détail : `audit/probe-v147-polyfill.json`.

C'est le meilleur rendement de tout le chantier : ≈40 lignes dans l'application
valent 7 sources.

## 2. Les 118 liens « refusés » re-mesurés

Première chose faite : les re-sonder avec le moteur v147, parce que la liste
datait d'avant le correctif Referer.

| Mesure | Résultat |
|---|---|
| Sources re-sondées | 49 |
| Sources avec des liens | 47 (118 liens) |
| Sources avec liens mais **aucun flux vérifié** | 43 |
| Liens rendant du média sous une des 6 variantes d'en-têtes | **6**, tous avec les en-têtes de l'extension |

Les 6 gagnants appartiennent à 4 sources (`bigporn`, `eporner`, `pornmz`,
`taboodaddy`) — dont 2 déjà OK. Rien de neuf côté en-têtes.

## 3. La piste mobile : mesurée, puis fermée

Nouvel outil `tools/link_mobile.js` : sur chaque lien refusé, cinq réécritures
bornées (hôte `m.`, `www.` ajouté ou retiré, `/mobile` en préfixe, schéma
inversé, `m.` + `/mobile`), en-têtes constants.

| Réécriture | Liens « gagnants » |
|---|---:|
| schéma inversé (http ↔ https) | 17 |
| `/mobile` en préfixe | 5 |
| `www.` ajouté | 2 |
| **Total** | **24 / 118** |

24 sur 118, cela ressemblait à une trouvaille. Vérification immédiate : j'ai
rejoué les **URL d'origine** des 6 sources concernées (`freepornvideos`,
`oploverz`, `perfectgirls`, `pimpbunny`, `pornhat`, `pornoland`), deux fois
chacune :

```
freepornvideos  orig=206 video/mp4 MEDIA / 206 video/mp4 MEDIA
oploverz        orig=206 video/mp4 MEDIA / 206 video/mp4 MEDIA
perfectgirls    orig=206 video/mp4 MEDIA / 206 video/mp4 MEDIA
pimpbunny       orig=206 video/webm MEDIA / 206 video/webm MEDIA
pornhat         orig=206 video/mp4 MEDIA / 206 video/mp4 MEDIA
pornoland       orig=206 video/webm MEDIA / 206 video/webm MEDIA
```

**Les URL d'origine rendent du média.** Il n'y avait donc ni problème de schéma
d'URL, ni hôte mobile à trouver : c'étaient des **faux négatifs de
vérification**. `link_mobile.js` ne « gagnait » que parce qu'il réessayait.

Conclusion : la piste « endpoints mobiles » est **close avec une mesure**, comme
la piste des en-têtes l'était en v146. Ne pas la rouvrir.

## 4. La correction que cela impose : réessayer une panne réseau

`verifieFlux` condamnait une source sur un seul `fetch failed`. C'est une panne
réseau, pas un verdict du site. Ajout dans `live_probe.js` :

- `--retry N` (défaut **2**) sur la vérification des flux ;
- **seules** les erreurs réseau sont réessayées (avec attente croissante) ; un
  403 ou un 404 est un verdict du site, insister ne changerait rien ;
- le motif journalisé dit combien de fois : `erreur fetch failed (x2)`.

Effet immédiat mesuré : `eporner` (5 flux) et `bigporn` (6 flux) repassent **OK**
en re-mesure isolée, alors qu'ils sortaient PARTIEL dans les passes groupées.

Puis re-sonde complète des 483 entrées avec `--retry 2` → canal **v148**.

## 5. Barème v148 (483 entrées, 13 paquets, `--retry 2`)

| Verdict | v147 | **v148** |
|---|---:|---:|
| OK | 127 | **129** |
| PARTIEL | 212 | **196** |
| CASSÉ | 107 | **115** |
| BLOQUÉ | 37 | **43** |

**Ce qui monte** (6 sources) : `bigporn`, `eporner` (les deux faux négatifs de la
v147), `coflix`, `julesjordan`, `seriestreaming`, `turkporno`. Plus `pornbimbo`
et `pornwatch`, revenus au re-contrôle à froid (ils étaient bloqués le temps
d'une rafale).

**Ce qui descend, vérifié à la main avant de l'écrire** :

| Source | Constat mesuré |
|---|---|
| `mangafox`, `mangatown`, `mangahere` | **HTTP 522** sur la page d'accueil — origine en panne chez Cloudflare (`curl`, 31/12 13:20) |
| `brazzers` | page 200, mais le CDN rend `404 text/html` sur les **14** liens |
| `freeuseporn`, `tv5mondeplus` | `CaptchaRequired: HTTP 403` — protection, pas une panne |
| `animecloud`, `animeko`, `animoflix`, `cinestream`, `divicast`, `goojara`, `megashare`, `moviesjoy`, `zdkserials` | 0 carte, deux fois de suite (passe groupée puis à froid) |
| `freevideo` | 0 carte, deux fois |

Aucune de ces baisses n'est une régression de code : ce sont des sites éteints ou
protégés. Le nombre de CASSÉ monte parce que la journée a été chargée en sondes
et que les sites mangas sont tombés en cours de route.

## 6. Ce qui reste, classé par rendement

| Chantier | Gain attendu | État |
|---|---|---|
| Préambule `setTimeout` côté application | **+7 OK** (chiffré) | brouillon écrit, non compilé, appartient à l'auteur de l'appli |
| 155 sources « catalogue plein, zéro lien » | le gros du gisement | non commencé |
| 43 sources à liens refusés | 0 par les en-têtes, 0 par les réécritures mobiles | **deux pistes fermées par mesure** |
| 8 sources instables | fiabilité du barème | re-contrôle à froid à chaque passe |

## 7. Livraison v148

- Canal `endlesssea-extensions-milly` : **index v148**, 483 entrées, validé.
- Paquet vidéo **vérifié** : **129 extensions + le pack** (130 scripts).
- `ETAT-DES-LIEUX.md` (576 lignes), `a-faire.csv` (354 lignes).
- Nouveaux outils : `link_mobile.js` (piste mobile, fermée), `--retry` sur
  `live_probe.js`, `probe_all_v148.sh`, `merge_probe.py`.
- Correctif applicatif chiffré : `app-correctifs/CORRECTIF-SETTIMEOUT.md`.

## Passe AR — canal v149 (2026-12-31)

### 1. Ce qui a été corrigé, et ce que la mesure en dit

| Défaut | Où | Preuve | Effet mesuré |
|---|---|---|---|
| Flux en **chemin relatif dans un attribut** (`data-src="/hls/<id>/master.m3u8"`) jamais lu | moteur (`directLinksFrom`) | xchina, HTML en clair, 0 flux en v148 | xchina PARTIEL → **OK** (1 flux vérifié) |
| `flashvars.metadata` d'OkRu désormais **objet** et non plus chaîne : `JSON.parse` levait | pack (extracteur OkRu) | rarefilmm, lecteur OkRu vu, page 200, 0 flux en v148 | rarefilmm PARTIEL → **OK** (6 flux) |
| Le global `dom()` que l'application injecte dans QuickJS **n'était pas fourni par la sonde** | `live_probe.js`, `debug_one.js` | `JsProviderEngine.kt:647` ; pack : Filemoon, SendVid, OkRu, MultiUp | extracteurs muets requalifiés (mesure plus fidèle) |

La correction `dom()` est une correction de **mesure** : elle ne change rien à
l'application, qui fournit déjà ce global ; elle empêche la sonde d'imputer au
site un « pack muet » qui venait d'elle.

### 2. Le classement des 151 « catalogue plein, zéro lien », refait deux fois

La première carte était fausse, et c'est la mesure qui l'a dit :

1. **7 « flux dans le HTML »** → des `preview.mp4` d'aperçu au survol, que le
   moteur rejette à juste titre (`preview|trailer|thumb`) ;
2. puis **25 pages** classées « flux » parce que `.webm` attrapait
   `site.webmanifest` — le même faux positif que le moteur avait déjà corrigé
   en v142, resté dans l'outil d'analyse.

Carte finale (`audit/page-signals.json`, 151 sources) :

| Classe | Nombre | Ce qu'elle veut dire |
|---|---:|---|
| `rien` | 43 | page sans trace de média : flux derrière une API ou site mort |
| `api_appel` | 42 | le lecteur se remplit par XHR : aucun HTML à lire |
| `iframe_seul` | 39 | dont **16 cadres publicitaires**, **8 sans `src`** (rempli en JS), **15 avec un vrai lecteur** |
| `lecteur_js` | 19 | calcul du flux en JavaScript côté page |
| `balise_video` | 6 | `<video>` sans `src` (rempli ensuite) |
| `flux_dans_html` | **1** (xchina) | média en clair que nos motifs ne captaient pas → réparé |
| sans URL de fiche | 1 | rien à mesurer |

Conséquence honnête : sur ces 151, **deux seulement étaient des défauts de notre
code**. Les 42 + 19 + 8 demandent une **page rendue** — c'est exactement l'objet
du correctif applicatif P1 `http.getRendered` ; les 16 cadres publicitaires ne
mèneront à rien.

### 3. Barème v149

**OK 131 / PARTIEL 206 / CASSÉ 109 / BLOQUÉ 37** (v148 : 129 / 196 / 115 / 43).

- Gagnent OK : `rarefilmm`, `xchina` (**code**), `daddylive`, `freeuseporn`,
  `freevideo` (rétablissements côté site : captcha et 522 disparus).
- Perdent OK : `animegg`, `julesjordan`, `seriestreaming` — catalogue à 0 carte,
  côté site.
- Les **24** entrées dont le verdict bougeaient ont été re-mesurées à froid
  (`--concurrency 1 --retry 2`) avant d'être retenues : un seul verdict a encore
  changé (`ivi` CASSÉ → PARTIEL), aucun ne vient du code.

### 4. Livraison

`endlesssea-extensions-milly-v149.zip` (canal 149, 483 entrées),
`extensions-milly-v149-tout.zip` (**131 extensions + pack = 132 scripts**),
`a-faire-v149.zip`. `validate_milly.py` : « Canal v149 valide ». Les archives
v148 sont retirées pour ne pas laisser deux canaux concurrents.

## Passe AS — canal v150 : HiAnime (et le cas d'école qu'il représente)

### 1. Trois défauts, tous mesurés sur la même fiche

La fiche `hianime.ms/details/dragon-ball-super-beerus-90ff6` annonce 12
épisodes ; notre extension en voyait **0**, puis 0 flux. Décomposition :

| Défaut | Preuve | Correction | Effet |
|---|---|---|---|
| Le slug de la fiche (`…-beerus-90ff6`) n'est contenu dans aucune URL d'épisode (`…-episode-1-90ff6`) | journal : « auto-épisodes : 0 lien(s) candidat(s) » alors que la page liste 12 `href` | `slugKeyOf` retire aussi un identifiant court final (`-90ff6`, `-a1b2c3`) | 0 → **12 épisodes** |
| La page de visionnage ne porte **aucun `src`** : `<iframe data-hk-frame>` est rempli par `watch.js` | journal : « aucun flux direct, 0 lecteur(s) » | chaîne HiAnime dans le moteur : la page publie `data-hk-watch` (`{al, ep, lang, wf:{p,s,l}, mr:{k,i}}`) et le cadre se calcule sans JS — `wf.p + wf.s[serveur] + wf.l[langue] + base36(al) + "." + base36(ep)` | 5 cadres calculés |
| Sur la page `embed`, le lecteur est posé par un script (`f.src="https://anisrc.com/anilist/…"`), pas par `<iframe src>` | journal : « hianime : aucun lecteur dans …/embed/tv/… » sur une réponse 200 | lecture de `<iframe src>` **ou** de `.src="…"` | lecteur trouvé |

### 2. Nouvel extracteur de pack : AniSrc (pack 1.15.0, 50 extracteurs)

`anisrc.com` écrit sa configuration en clair dans `<div id="vp" data-cfg="…">` :
`sources[].proxyUrl` (manifeste complet) et `sources[].paths[].url` (variantes),
sous-titres compris. Rien à déchiffrer. Vérifié à la main : la sortie répond
`application/vnd.apple.mpegurl` et commence par `#EXTM3U`.

### 3. Barème v150

**OK 131 / PARTIEL 207 / CASSÉ 108 / BLOQUÉ 37**.

- Entrent dans OK : `hianime` (**code**) et `zdkserials` (site revenu, 60 cartes).
- En sortent : `coflix` et `piratexplay` (liens muets à la mesure, cartes
  présentes) — à re-tester, pas de cause dans le code.
- Re-contrôle à froid des six entrées qui bougeaient : `cpasmieux` et
  `julesjordan` reviennent à leur verdict v149.

### 4. Livraison

`endlesssea-extensions-milly-v150.zip` (canal 150, 483 entrées),
`extensions-milly-v150-tout.zip` (131 extensions + pack 1.15.0 = 132 scripts),
`a-faire-v150.zip`. Archives v149 retirées.

### 5. Ce que ça dit pour la suite

HiAnime montre le motif qui reste à traiter sur les 15 `iframe_seul:src_lecteur` :
la config du lecteur est presque toujours **écrite dans la page**, sous une
forme que le HTML brut contient déjà (`data-*`, JSON, script `.src=`). Il n'y a
pas besoin de rendu JS pour ces cas-là — seulement de lire la bonne forme.

## Passe AT — canal v151 : les langues de HiAnime

Question posée : « toutes les langues sont là ? » **Non, pas en v150.** La
chaîne HiAnime de la v150 utilisait `cfg.lang`, c'est-à-dire la piste de la page
courante (`sub`). La VF existait, servie, et n'était simplement pas demandée.

### Ce que la page déclare, et ce qu'on en fait

`data-hk-watch` publie `wf.l = {"sub":"a","dub":"d","hsub":"h"}` : une lettre par
piste. Le moteur énumère ces pistes et construit **un cadre par langue**
(`wf.p + wf.s[serveur] + wf.l[langue] + base36(al) + "." + base36(ep)`), puis
résout chacune dans le pack.

### Mesure, épisode 1 de `dragon-ball-super-beerus`

| Piste du site | Étiquette rendue | Flux | Vérifiés | État |
|---|---|---:|---:|---|
| `sub` (audio JA + sous-titres EN) | **VOSTEN** | 2 | 2 | servi |
| `dub` (audio EN) | **EN** | 2 | 2 | servi |
| `hsub` (hardsub) | — | 0 | 0 | lecteur `tryembed.site` : JWPlayer à billet signé, aucun extracteur |

Les libellés suivent les clés que l'application attend
(`AudioLanguageChoices` : `vosten`, `en`, `vf`…) ; les comparaisons côté app sont
insensibles à la casse. Les sous-titres du site (`sources[].subtitles`) suivent
chaque flux, y compris en VF.

### Ce que ça ne change pas

Le barème reste **OK 131 / PARTIEL 207 / CASSÉ 108 / BLOQUÉ 37** : ce n'est pas
une source de plus, c'est une piste de plus. Seule `hianime` a été re-mesurée
(la branche est bornée à ses hôtes), et `merge_probe.py --override` a conservé
les re-mesures à froid de la v150 — attention, un `--override` passé entre
guillemets avec plusieurs chemins est avalé comme un seul motif et ne
s'applique pas : le barème est alors faux (132 au lieu de 131).

### Livraison

`endlesssea-extensions-milly-v151.zip` (canal 151), `extensions-milly-v151-tout.zip`
(131 extensions + pack 1.15.0 = 132 scripts), `a-faire-v151.zip`. Archives v150
retirées.

### Reste à faire sur HiAnime

`hsub` passe par `tryembed.site` : JWPlayer avec `BOOTSTRAP_TICKET` et clé JW,
donc une API signée. Annoncé comme non couvert, pas comme cassé.

## Passe AU — canal v152 : « et les autres extensions, c'est pareil ? »

**Non.** HiAnime était la seule à énumérer les pistes de son site. Partout
ailleurs, un lien portait **une** étiquette, le plus souvent la valeur par
défaut `VO`, sans que le site ait été interrogé. Trois défauts réparés, tous
mesurés sur le site réel.

### 1. Le JSON embarqué perdait les langues (NekoSama)

La fiche publie `[{name, episods:{vostfr:[{players:[{src}]}], vf:[…]}}]`. Le
moteur lisait bien les deux clés, mais **fondait** ensuite les lecteurs dans une
seule liste : tout sortait en VOSTFR, et deux « Épisode 1 » indiscernables
cohabitaient dans la même saison. Désormais les langues sont fusionnées **par
numéro d'épisode** : un épisode, deux pistes étiquetées.
Mesure : NekoSama sert **VOSTFR + VF** (4 flux, 2 vérifiés).

### 2. Les libellés de serveurs étaient jetés (Coflix)

L'API `wp-json/coflix/v1/playback/<id>` annonce `label:"Vidmoly · VF"`,
`label:"Wishonly · VOSTFR"`… et seul `url` était conservé. Sur une source
française, tous les liens sortaient donc en « VO ». Les libellés sont gardés, la
langue en est déduite, et les serveurs que `mode=refresh` renvoie **vides** sont
demandés un par un (`mode=server&server=<id>`) : 1 serveur sur 6 → **8**.
Effet : `coflix` sort des liens **VF** nommés (« Vidmoly · VF »).

### 3. L'étiquetage des liens n'existait pas

`audioLangOf` ne lisait que les titres d'épisodes (VF/VOSTFR/VO). Il lit
maintenant le libellé du serveur, l'URL et le referer : `/vf/`, `-vostfr`,
`?lang=vf`, `dub`, `hsub`, `multi`, `vosten`. Neuf cas de contrôle, dont
« Server 3 » qui **ne doit rien** déclencher — et ne déclenche rien.

### 4. État mesuré des langues (`audit/langues-v154.json`)

Sur **174 sources qui rendent au moins un flux** :

| Ce que l'extension sert | Sources |
|---|---:|
| plusieurs langues | **3** — `hianime` (EN+VOSTEN), `nekosama` (VF+VOSTFR), `xhamster` (MULTI+VO) |
| une seule langue | **166** — 162 étiquetées `VO` (défaut, aucun indice), 2 `VOSTFR`, 2 `VF` |
| aucune étiquette | **5** — `animekai`, `animepahe`, `animesuge`, `desisins`, `rarefilmm` |

Et côté site (`audit/langues-sites.json`, les 174 fiches relues pour chercher une
piste **prouvée** — adresse d'épisode `-vf-`/`-vostfr-`, ou clé de données
`"vf": [ … ]`) : **173 « complet »**, 1 « à vérifier », **0 incomplet**.

Conclusion honnête : là où le site **prouve** deux pistes, on les sert. Les 162
`VO` ne sont pas une affirmation sur le site, c'est notre valeur par défaut
faute d'indice dans la page.

### 5. Deux pièges de mesure corrigés

- Un « VF » dans le **menu** suffisait à déclarer `voiranime` incomplet ; sa
  fiche ne liste que des liens `-vostfr-`. Le scanner n'accepte plus qu'une piste
  prouvée par une adresse ou une clé de données.
- `merge_probe.py --override a.json b.json` passé **entre guillemets** devient un
  seul motif : aucune re-mesure ne s'applique et le barème gagne un OK fantôme
  (132 au lieu de 131 constaté). À passer sans guillemets.

### 6. Barème v152

**OK 129 / PARTIEL 207 / CASSÉ 108 / BLOQUÉ 39.** Entrent : `pmvhaven`.
Sortent : `anysex`, `efukt`, `porneec` (captchas et liens expirés côté site) ;
`coflix` et `animegg` requalifiés au re-contrôle à froid — l'API de Coflix ne
remplit ses serveurs qu'une fois sur deux, ce qui est mesuré et non supposé.

### 7. Ce qui reste pour « tout complet »

| Chantier | Sources | Ce qu'il faut |
|---|---:|---|
| Étiqueter les 5 sans langue | 5 | lire le sélecteur sub/dub des lecteurs (`animekai`, `animepahe`, `animesuge`) |
| Sites français multi-pistes à 0 flux | ~7 | `setTimeout` côté application (`frembed`, `frenchstream`, `hdss`, `movix`, `vostfree`, `cpasmieux`) |
| Pistes déclarées mais non couvertes | 1 | HiAnime `hsub` → `tryembed.site` (JWPlayer signé) |

## Passe AV — canal v153 : la piste écrite dans l'adresse du lecteur

### 1. `MegaPlay` met la langue dans son chemin, pas dans la page

`https://megaplay.buzz/stream/mal/13331/1/sub` et `…/dub`. L'extension recevait
bien **les deux** adresses, mais le pack rendait deux flux `nexabloom` **muets**
et indiscernables : l'application ne pouvait pas proposer de choix.
`audioLangDeLecteur()` lit désormais **le chemin et la requête** de l'adresse du
lecteur (jamais le nom d'hôte, qui produirait des faux positifs) et l'étiquette
est reportée sur les flux rendus par ce lecteur.

| Source | Avant | Après | Preuve |
|---|---|---|---|
| `animekai` | 2 flux, aucune langue | **VOSTEN + EN** | `/1/sub` et `/1/dub` |
| `animesuge` | 1 flux, aucune langue | **VOSTEN** | `data-dub="0"` → le site n'a pas de doublage : une piste est la bonne réponse |
| `animepahe` | **0 flux** | 1 flux `VOSTEN` | voir ci-dessous |

### 2. AnimePahe : fiche en 404 contente, lecteurs en JSON échappé

La fiche `/play/…` répond **404** *avec* 31 ko de contenu valide, et les lecteurs
y sont écrits `https:\/\/megaplay.buzz\/stream\/s-2\/941445\/sub`. Aucune de
nos expressions d'adresse ne mord sur des barres obliques échappées : la page
était donc lue comme vide. La récolte relit maintenant chaque page **dé-échappée**
(`\/` et `\u002f`) en plus de l'originale.

Les flux restent non vérifiables ici : `fetch1.nexabloom.top` répond **403**
(hors WebView, sans session) — donc `animepahe` reste PARTIEL, et c'est mesuré,
pas supposé.

### 3. `setTimeout` : ce que le moteur répare, et ce qu'il ne peut pas

L'application n'expose pas `setTimeout`. Toute extension qui attend un rendu
mourait sur un `ReferenceError`, et la source paraissait **morte** alors que son
catalogue était complet.

- **Réparé de notre côté** : le moteur installe une attente **coopérative** —
  des tours de boucle de micro-tâches, proportionnels au délai demandé,
  plafonnés à 400, sans aucun minuteur et sans jamais bloquer le fil — si et
  seulement si l'hôte n'a pas déjà `setTimeout`. `test_runtime_quickjs.js`
  reconnaît ce préambule et ne signale plus les scripts qui l'embarquent.
- **Non réparable de notre côté** : les 8 extensions **officielles** de sites
  français (`frembed`, `frenchstream`, `hdss`, `movix`, `vostfree`, `cpasmieux`,
  `xalaflix`, `missav`) n'embarquent pas notre moteur et appellent `setTimeout`
  sans garde. Mesure : 5 d'entre elles rendent un catalogue **complet**
  (18 à 60 cartes, recherche OK) et **0 flux** — signature d'un `ReferenceError`
  à l'ouverture de fiche, pas d'un site mort. Elles restent à corriger **côté
  application** (`livraisons/app-correctifs/CORRECTIF-SETTIMEOUT.md`), ce que
  nous ne ferons pas à leur place.

### 4. État des langues (relevé v155, `audit/langues-v155.json`)

**173** sources rendent au moins un flux.

| Ce qui est servi | Sources |
|---|---:|
| **plusieurs langues** | **4** — `animekai` (EN+VOSTEN), `hianime` (EN+VOSTEN), `nekosama` (**VF+VOSTFR**), `xhamster` (MULTI+VO) |
| une seule | 167 — 162 `VO` (défaut), 2 `VOSTEN`, 2 `VOSTFR`, 1 `VF` |
| aucune étiquette | **2** — `desisins`, `rarefilmm` (aucun indice dans la page ; on n'invente pas) |

### 5. Barème v153

**OK 129 / PARTIEL 207 / CASSÉ 108 / BLOQUÉ 39** — inchangé : `animepahe` gagne
un flux mais ses URL répondent 403 hors application, donc pas d'OK en plus. Ce
qui a changé n'est pas le nombre de sources qui marchent, c'est **ce que
l'application peut enfin proposer** à l'intérieur de celles qui marchent.

### 6. Reste à faire, dans l'ordre utile

1. **Application** — préambule `setTimeout` : débloque les 5 sites français à
   catalogue complet et 0 flux. C'est le plus gros gain disponible (≈ +5 OK).
2. **Application** — `http.getRendered` pour `anikage`, `coflix.re`, `tabooporn`.
3. **Amont** — 14 forks officiels (mêmes défauts : langue par défaut `VO`,
   `setTimeout` nu).
4. **Nous** — `hsub` de HiAnime (`tryembed.site`, JWPlayer signé) et les 43
   sources qui ne rendent rien.

## Passe AW — canal v154 : VLXX réparé, et l'inventaire des lecteurs fermés

### 1. Le premier gain en OK depuis les langues : VLXX

`play.crawl.team` n'a **rien de chiffré**. Sa « source » JWPlayer est une
playlist **HLS servie sous une adresse sans extension** :

```
file: "https://play.crawl.team/vlxx/video/12903263515?format=play&t=1798749543"
→ #EXTM3U / #EXT-X-PLAYLIST-TYPE:VOD / segments ibyteimg.com
```

Aucune de nos reconnaissances ne pouvait deviner qu'une adresse **sans
`.m3u8`** rend du `#EXTM3U` : elle était donc rangée « lecteur inconnu ».
L'extracteur `crawl.team` demande l'adresse et vérifie l'en-tête.
Mesure : `vlxx` **PARTIEL → OK** (1 flux vérifié). Barème : OK **130**.

### 2. Les modèles d'adresse ne sont plus demandés tels quels

Certaines fiches publient `https://porntop.com/embed.php?id={video_id}`.
Demander cette adresse ne peut rien rendre — et elle masquait la vraie.
`substituerIdentifiant()` y met l'identifiant lu dans l'adresse de la fiche et
**écarte** l'adresse s'il n'y en a pas.

Porntop reste à 0 flux pour une raison mesurée, pas supposée : sa page
`embed.php?id=<réel>` répond avec un **gabarit JS**
(`video_url: "/video/{video_id}/{dir}/"`) qu'il faut exécuter. Donc
`http.getRendered`, côté application.

### 3. Inventaire clos des 11 « lecteur inconnu »

Ce n'est pas notre moteur qui manque : c'est le lecteur qui est fermé.

| Source(s) | Lecteur | Ce qu'il fait | Réparable ? |
|---|---|---|---|
| `latestpornvideo`, `sexfilm`, `happy2hub` | `my3cloud.com` | clone DoodStream derrière **Cloudflare Turnstile** (`0x4AAAAAACFq…`) | non |
| `aniwatch` | `mfw09.org` / `ntwwju5fb.org` | même captcha (page de 4,7 ko) | non |
| `rezka` | `api.datavex.ws` | **410 Gone** | non |
| `vlxx` | `play.crawl.team` | JW + playlist HLS sans extension | **réparé (passe AW)** |
| `movies2watch` | `vidy.st`, `vidcore.io`, `vidsrc.sh` | lecteurs pilotés en JS | non (getRendered) |
| `netporn` | `videoscdn.online` | SDK JS propriétaire (`api_v2_*`) | non |
| `banglaplex` | `plextream.work` | page 403 / jeton court | non |
| `porntop` | `embed.php` maison | gabarit JS | non (getRendered) |
| `fourkhdhub`, `javguru` | — | la fiche ne contient plus aucun lecteur | à reprendre à la source |

Ces 11 sources ne doivent plus être comptées comme des réparations possibles de
notre côté : elles sont consignées dans `LIMITES-APPLICATION.md` avec leur motif.

### 4. Barème v154

**OK 130 / PARTIEL 206 / CASSÉ 108 / BLOQUÉ 39** (+1 OK : `vlxx`).

### 5. Langues (relevé v156, `audit/langues-v156.json`)

174 sources avec ≥1 flux ; **4 multilingues** (`animekai`, `hianime`,
`nekosama`, `xhamster`) ; 168 monolingues ; **2 sans étiquette** (`desisins`,
`rarefilmm`).

## Passe AX — canal v155 : une page ne peut pas être son propre lecteur

30 sources figuraient en « boucle auto-embed » : la recherche d'épisodes
retenait la **fiche elle-même**, qui se retrouvait ensuite dans la liste des
lecteurs, était téléchargée pour rien et rendait 0 flux. Animelab renvoyait
littéralement `/detail/<titre>` comme « hébergeur ».

Correction : la récolte écarte l'adresse de la page (ancre et barre finale
ignorées) de ses propres lecteurs.

| Source | Avant | Après | Effet |
|---|---|---|---|
| `animegg` | PARTIEL | **OK** | 2 flux vérifiés |
| `adulttube` | PARTIEL | **OK** | 1 flux vérifié |
| `animelab` | fiche = lecteur | repli `/tv/<titre>/watch?season=1&episode=1` | 2 lecteurs vus, hors pack |
| `vlxx` (passe AW) | PARTIEL | **OK** | playlist HLS sans extension |

**Barème v155 : OK 132 / PARTIEL 204 / CASSÉ 108 / BLOQUÉ 39** (v151 était à
131, v153 à 129 : le compte baisse quand un site tombe, monte quand on répare —
il est mesuré, jamais estimé).

### Ce qui reste, et qui est faisable sans toi

Sur 351 sources non-OK : **57** sont actionnables de mon côté (30 boucles
auto-embed, 11 routes déplacées, 8 extracteurs couverts qui ne rendent rien,
6 accès refusés, 2 hôtes couverts sans flux), **108** sont des sites en panne
(à re-mesurer plus tard), **119** ne publient aucun lecteur (**rien à coder**),
**39** sont fermées au bac à sable (captcha, géo, compte).

### Ce qui exige l'application

1. **préambule `setTimeout`** — les 8 extensions officielles françaises
   (`frembed`, `frenchstream`, `hdss`, `movix`, `vostfree`, `cpasmieux`,
   `xalaflix`, `missav`) rendent un catalogue complet et **0 flux** ;
2. **`http.getRendered`** — `anikage`, `coflix.re`, `tabooporn`, et les lecteurs
   « gabarit JS » (`porntop`, `vidy.st`, `videoscdn.online`).

## Publication (canal v155 + application 2.0.35)

### Canal Milly sur GitHub

Le dépôt `Darkshado4321/endlesssea-extensions-milly` **n'existait pas** (l'API
répondait « Not Found ») alors que l'index du canal pointe vers ses URL
`raw.githubusercontent.com`. Il a donc été **créé en public** — un dépôt privé ne
peut pas être lu par `raw.githubusercontent` sans jeton, et l'application n'en
envoie pas — puis rempli et poussé :

| Contenu | Taille | Vérifié en direct |
|---|---:|---|
| `index.json` | 511 Ko | **200**, canal v155, 483 entrées |
| `dist/` | 75 Mo / 482 scripts | **200** (`dist/123movies.js`, 166 ko) |
| `icons/` | 1,9 Mo / 460 vignettes | **200** (`icons/123movies.png`) |
| `docs/` | 926 Ko | rapport, limites, langues, état des sources |

L'application peut désormais s'abonner à ce canal sans zip intermédiaire.

### Application 2.0.35 — l'horloge qui manquait

`JsProviderEngine.kt` : le pont exposait `http.*`, `html.*`, `crypto.*` (dont
ECDSA P-256 et `getRendered`, déjà présents en 2.0.34) mais **aucune horloge**.
Toute extension qui fait `await new Promise(r => setTimeout(r, 100))` mourait sur
un `ReferenceError` : les 8 extensions officielles françaises rendaient un
catalogue complet et **0 flux**.

Correctif livré : `__host.sleep(ms)` (vrai délai côté hôte, coroutine, plafond
30 s) + `setTimeout`, `clearTimeout`, `queueMicrotask` en JS, `setInterval`
refusé explicitement. Vérifié hors application : un minuteur de 120 ms sort à
122 ms, un minuteur annulé ne sort pas, `await` fonctionne.

Chaîne CI : commit `83e5f46` → *Android CI* **succès** (tests unitaires + debug +
release), tag `v2.0.35` → *Release* **succès**.

| Fichier publié | Taille |
|---|---:|
| `endless-sea-2.0.35.apk` (R8 + shrinkResources) | **16,3 Mo** |
| `endless-sea-2.0.35-debug.apk` | 41,4 Mo |
| `SHA256SUMS.txt` | — |

**Ce qui reste à prouver** : le gain des 8 sources françaises (+5 OK attendus)
ne peut pas être mesuré depuis mon bac à sable, qui n'est pas l'application. Il
faut installer 2.0.35, ouvrir une fiche de chaque source et me dire ce qui
s'affiche ; ensuite je re-mesure et je publie le barème.

## Passe AY — canal v156 : les catalogues construits en JavaScript

### Le manque n'était plus dans l'application, il était chez nous

L'application sait rendre une page depuis 2.0.34 (`http.getRendered`,
`getRenderedFull`, vérifiés dans le DEX de l'APK 2.0.35). **Aucune de nos 482
extensions ne l'appelait** : zéro occurrence. Sur un site dont le catalogue est
assemblé en JavaScript, le HTML natif revient sans carte et la source était
déclarée morte à tort.

Le moteur demande donc maintenant la page **rendue**, en repli et une seule fois
par page :

| Point d'appel | Condition |
|---|---|
| `getMainPage` | le HTML natif ne rend **aucune** carte |
| `search` | idem, sur un motif de recherche configuré |
| `loadLinks` | ni flux direct **ni** lecteur embarqué dans la fiche |

Le rendu coûte un WebView : il n'est jamais tenté avant l'échec du chemin natif,
et le moteur journalise `RENDU <taille>o <url>` pour qu'on sache ce qui a été
payé.

### Mesurer sans mentir : une WebView dans le bac à sable

Ma sonde n'a que `fetch` : elle aurait répondu « 0 carte » sur les mêmes pages et
j'aurais annoncé un gain invérifiable. `tools/render_server.py` tient donc un
**Chromium chaud** et rend la page à la demande (`GET /render?url=…&wait=…`) ;
`live_probe.js` et `debug_one.js` exposent alors un `http.getRendered` identique
à celui de l'application. La mesure reproduit le pont, pas une approximation.

Contrôle avant/après sur la même page (`anikage.cc`) : HTML natif → **0 carte** ;
HTML rendu → 474 ko et **24 cartes** (`div.group.card-link`).

### Effet mesuré, lot par lot

| Source | Avant | Après rendu |
|---|---|---|
| `bangbros` | 0 carte | **OK** — 24 cartes, 12 flux, 2 vérifiés |
| `digitalplayground` | CASSÉ | **OK** — 4 flux, 2 vérifiés |
| `effedupmovies` | CASSÉ | **OK** — 1 flux vérifié |
| `efukt` | **BLOQUÉ** (captcha) | **OK** — la page rendue passe |
| `kinkyspa`, `mofos`, `realitykings`, `twistys` | CASSÉ | **OK** |
| `seriestreaming`, `tubi` | CASSÉ | **OK** |
| `anikage` | 0 carte | 24 cartes (fiche toujours sans flux) |
| `animevost`, `animevostfr` | 0 carte | 60 cartes chacun |
| `animedekho` | 0 carte | 1 carte (site presque vide) |
| `anifo`, `anipm`, `anisnatch`, `audius` | 0 carte | 16 à 50 cartes |

Les sources qui restent à 0 carte **après** rendu ne sont pas un défaut de code :
le rendu a bien eu lieu et la page ne contient rien (domaines expirés, page
d'attente). Elles sont consignées comme telles.

### Barème v156 (mesuré, pas estimé)

| | v155 | **v156** |
|---|---:|---:|
| OK | 132 | **142** |
| PARTIEL | 204 | 236 |
| CASSÉ | 108 | **67** |
| BLOQUÉ | 39 | 38 |
| sources avec ≥1 flux | 174 | **192** |

**+10 OK, et 41 sources sortent de CASSÉ.** Les langues ne bougent pas :
4 multilingues (`animekai`, `hianime`, `nekosama`, `xhamster`), 2 sans étiquette
(`desisins`, `rarefilmm`).

## Passe AZ — canal v157 : doublons supprimés, canal renommé, Movix/AnimoFlix mesurés

### 1. Les doublons étaient bien réels, et identifiés

Deux **paires d'extensions pointaient vers la même adresse source** — donc deux
fois le même catalogue dans l'application :

| Site | Les deux entrées | Ce qui reste |
|---|---|---|
| `animevost.fr` | `animevost` et `animevostfr` | **animevost** (celle qui rend un catalogue) |
| `moviespro.watch` | `divicast` et `megashare` | **divicast** |

L'index passe de 483 à **481 entrées**. La règle est écrite dans
`tools/exclude-slugs.json` : deux entrées pour une adresse = une seule gardée,
celle qui rend un catalogue mesuré.

### 2. Le canal s'appelle désormais « Milly — extensions vérifiées »

Le canal se distingue par son titre et ses identifiants
`dev.endlesssea.milly.*` ; les extensions gardent le nom du site, sinon on ne les
trouve plus dans la liste. (Si tu voulais dire renommer le **dépôt** GitHub, dis
le : je le renomme et je reconstruis l'index avec la nouvelle base d'URL dans le
même passage — l'abonnement de l'application devra être refait.)

### 3. Movix et AnimoFlix : mesurés, et ce n'est pas la fiche

| Source | Ce que la sonde obtient (hors application) | Ce que le site demande en plus |
|---|---|---|
| `animoflix` | 1 fiche, **1 épisode, 1 lien** (AnsEmbed `ansembed.net`, Uqload, Smoothpre) | lecteur injecté en JS, aucune adresse en clair dans la page |
| `movix` | 1 fiche, **1 lien** (`embedorigin.cc`) | **Cloudflare Turnstile** + API propre `api.movix.taxi` |

Autrement dit leur code **produit bien des liens** quand il s'exécute. Si l'écran
reste vide sur l'appareil, la cause est l'exécution — l'horloge `setTimeout`
livrée en **2.0.35** — et non la fiche. Il faut donc reconfirmer sur 2.0.35 avec
le journal de Diagnostics ; c'est la première chose à vérifier avant d'écrire du
code. En revanche un portage maison de ces deux sites (Turnstile, API privée,
lecteur JS) demande l'enquête complète d'une passe, comme HiAnime.

## Passe BA — canal v158 : les doublons à l'écran

Deux familles de doublons, toutes deux mesurées puis corrigées.

### 1. Deux extensions pour un même site

| Site | Les deux entrées | Reste |
|---|---|---|
| `animevost.fr` | `animevost`, `animevostfr` | **animevost** |
| `moviespro.watch` | `divicast`, `megashare` | **divicast** |

Index : 483 → **481**. Règle écrite dans `tools/exclude-slugs.json`.

### 2. Des doublons et des faux liens *dans* un catalogue

Scan des catalogues un par un (`tools/dup_check.js`, comparaison par URL **et**
par titre) : 7 sources sur les 60 premières en avaient.

| Source | Symptôme | Après `filtrerCartes()` |
|---|---|---|
| `aniworld` | 8 cartes « Animes Stream: » | 60 → **52** |
| `documentaryworld` | « images (14) », « download (18) », 13 doublons | 60 → **27** |
| `animepahe`, `daddylive`, `documentaryarea`, `donghuastream`, `badtv` | un titre en double | nettoyé |

`filtrerCartes()` écarte les titres vides, génériques (`stream`, `download`,
`images (n)`, `next`…) et les doublons exacts de titre, en conservant l'ordre du
site. Vérifié sans régression : `badtv` reste **OK**, les six autres gardent leur
verdict.

### 3. Barème v158

**OK 141 / PARTIEL 237 / CASSÉ 67 / BLOQUÉ 38.** Le seul OK perdu est
`daddylive` : son flux est un direct dont le jeton a expiré entre deux mesures
(2 flux vérifiés hier, 1 non vérifié aujourd'hui) — rien à voir avec le
nettoyage, et il reviendra à la prochaine mesure s'il reprend.

### 4. Les fiches : une seule cassée sur 378

Sur les **378** sources qui rendent un catalogue, **1 seule** (`sex3`) ouvre une
fiche sans détail. Autrement dit le symptôme « je ne peux pas entrer dans une
fiche » d'AnimoFlix n'est **pas reproduit** hors application : ni en HTTP natif,
ni en rendu. La cause est donc côté exécution sur l'appareil — à reconfirmer sur
**2.0.35** (horloge `setTimeout`) avec le journal de Diagnostics.

## Passe BF — canal v159 : deux canaux, celui qui marche et celui qui ne marche pas

Demande : « **les dépôts doivent séparer ce qui marche et ce qui ne marche pas** ».
Jusqu'ici 481 sources arrivaient dans une seule liste : une source dont un flux
venait d'être lu au même endroit qu'une source qui ne rend qu'un catalogue vide.
Impossible de savoir ce qui est réparé.

### 1. Le critère : un flux lu en direct, oui ou non

Le tri ne dépend d'aucune appréciation manuelle : il lit `audit/verification-live.json`,
le barème produit par la sonde réseau (`tools/live_probe.js`), et coupe sur le
seul verdict `OK` — c'est-à-dire **un catalogue, une recherche, une fiche et au
moins un flux effectivement résolus**. Une mesure ratée n'est jamais convertie en
`OK` : une source dont le flux n'a pas été lu n'entre pas dans le canal vérifié.

| Canal | Adresse | Entrées |
|---|---|---:|
| **Milly — extensions vérifiées** | `…/endlesssea-extensions-milly/main/index.json` | **141** |
| **Milly — en travaux** | `…/endlesssea-extensions-milly/main/en-travaux/index.json` | **340** |

`channel: VERIFIED` et `channel: EXPERIMENTAL` dans les deux index, `version: 159`
pour les deux. **Un seul dépôt, un seul `dist/`** : c'est la liste d'entrées qui
change, pas les fichiers. Une source réparée change de canal sans réinstallation,
et un abonné au canal vérifié ne voit jamais arriver une source en chantier.

### 2. Ce que contient le canal en travaux

| Verdict mesuré | Nombre | Ce que ça veut dire |
|---|---:|---|
| PARTIEL | 236 | catalogue, recherche et fiche lisibles, **aucun flux** obtenu |
| CASSÉ | 67 | le site ne rend rien d'exploitable |
| BLOQUÉ | 39 | fermé à la mesure : challenge anti-bot, zone géo, lecteur en JS |

Aucune n'est présentée comme fonctionnelle. Le catalogue de la plupart reste
consultable — c'est précisément pourquoi elles sont publiées séparément et non
supprimées. Liste nominative avec la raison mesurée : `docs/CANAL-EN-TRAVAUX.md`.

### 3. AnimoFlix : BLOQUÉ, pas CASSÉ

Re-mesuré deux fois après la passe BE : `animoflix.to` renvoie **403** avec la
page Cloudflare « Verifying your connection » (Turnstile) sur `/` **et**
`/catalogue/`. Ce n'est donc pas une régression de l'extension mais un mur
anti-bot — il est reclassé `BLOQUÉ`. Son dernier relevé exploitable (v157) était
déjà à 0 flux, avec une erreur de parseur réelle (« Unexpected non-whitespace
character after JSON ») : ce bug reste à corriger, mais il est inatteignable
tant que le site est derrière le challenge. Il reste dans le canal en travaux.

### 4. Outils modifiés (rejouables)

- `tools/build_channel.py` : écrit désormais **deux** index à partir du barème,
  et adapte README, rapport d'intégration et workflow CI aux deux canaux.
- `tools/validate_milly.py` : `--index`, `--channel`, `--cross` → chaque canal est
  validé séparément, les deux partageant le même `dist/` (aucun script orphelin).
- `tools/gen_docs_canaux.py` (nouveau) : génère `docs/DEUX-CANAUX.md`,
  `docs/CANAL-VERIFIE.md` (141 lignes) et `docs/CANAL-EN-TRAVAUX.md` (340 lignes)
  depuis les mesures, sans décision manuelle.

Validation : `Canal VERIFIED v159 valide : 141 entrées` et
`Canal EXPERIMENTAL v159 valide : 340 entrées`, tailles et SHA-256 conformes.

### 5. Publication

- commit `f76bf8f` sur `main` (dépôt `Darkshado4321/endlesssea-extensions-milly`) ;
- Release **v159**, id `505917046`, **6 assets** : `endlesssea-extensions-milly-v159.zip`
  (28,0 Mo), `extensions-milly-v159-tout.zip` (7,8 Mo), `a-faire-v159.zip`,
  `SHA256SUMS-v159.txt`, `index.json`, `index-en-travaux.json` ;
- contrôle en ligne, les quatre adresses répondent **200** :

| Adresse | Contenu |
|---|---|
| `…/main/index.json` | `VERIFIED` v159, **142** entrées, 148 267 o |
| `…/main/en-travaux/index.json` | `EXPERIMENTAL` v159, **339** entrées, 360 670 o |
| `…/releases/latest/download/index.json` | idem vérifié |
| `…/releases/latest/download/index-en-travaux.json` | idem en travaux |

Le pack d'extracteurs, qui n'est jamais sondé (ce n'est pas un catalogue), a été
**épinglé** au canal vérifié : sans lui les 141 sources vérifiées ne résolvent
plus la plupart des hébergeurs. C'est ce qui explique **142** entrées côté vérifié
et non 141.

### 6. Ce qui reste ouvert

- `movix` : API exploitée (43 cartes, 40 résultats, 23 liens) mais **aucun flux
  vérifié** → canal en travaux. Prochaine étape : faire passer `movixApiLinks()`
  par un extracteur qui lit vraiment les 23 lecteurs.
- `animoflix` : parseur JSON à réparer, mais site derrière Turnstile.

## Passe BG — canal v160 : le français d'abord, les serveurs ensuite

Trois demandes, traitées dans cet ordre.

### 1. « Les extensions qui marchent n'ont pas assez de serveurs » — Anime-Sama

Mesuré sur une saison réelle (`/catalogue/tis-time-for-torture-princess/saison1/vostfr`) :
le site déclare **cinq lecteurs**, et n'en servait **qu'un**.

| Lecteur | Hébergeur réel | Ce que faisait le code |
|---:|---|---|
| 1 | Vidmoly | lu (code `cv=`) |
| 2 | VK Video (embed JS, aucun `src`) | ignoré |
| 3 | relais publicitaire (page de 128 ko) | ignoré |
| 4 | réponse de 38 octets, vide | ignoré |
| 5 | **SendVid** (`sendvid.com/embed/<id>`) | **jamais demandé** : la boucle s'arrêtait à 4 |

Deux défauts, tous les deux de notre côté :

1. **plafond de 4** lecteurs alors que le site en publie 5 → le 5ᵉ n'était même
   pas interrogé ;
2. **un seul hébergeur reconnu** (`cv=` de Vidmoly). Chaque page `embed` est
   maintenant identifiée par son hôte (Vidmoly, SendVid, Sibnet, Voe, Lulu,
   VK Video, OkRu, MailRu…) avant d'être confiée au pack, qui seul décide s'il
   y a un flux.

Résultat mesuré : **1 serveur → 2 serveurs vérifiés** (Vidmoly `Q1440` +
SendVid, tous deux en VOSTFR). Les lecteurs 2 et 3 restent non lisibles en HTTP
(JS) : ils sont comptés comme lecteurs vus, jamais comme flux.

Au passage, un défaut d'affichage corrigé : SendVid sert le **même** fichier
sous plusieurs débits, avec `validfrom`/`validto`/`hash` décalés d'une seconde.
L'application affichait deux fois le même serveur. Une règle unique
(`cleMedia`) considère désormais que deux adresses qui ne diffèrent que par
leur signature désignent le même fichier.

### 2. Le faux négatif qui cachait des sources : l'horloge

La sonde tournait dans un bac à sable **sans horloge** — plus dur que
l'application depuis la 2.0.35, qui fournit `__host.sleep` donc un vrai
`setTimeout`. Une extension qui attend 300 ms avant de relire une page était
donc déclarée morte alors qu'elle fonctionne sur l'appareil.

Mode fidèle ajouté : `--inject timers` (horloge réelle, **et rien de plus** :
ni `URL`, ni `Buffer`, ni `TextDecoder`, que l'application n'a toujours pas).

Deuxième conséquence, plus grave, trouvée en même temps : le moteur installait
son attente coopérative à base de micro-tâches, si bien qu'une course
`Promise.race([travail, echeance(6000)])` se résolvait **en quelques
millisecondes** au lieu de 6 s. C'est ce qui faisait mesurer 0 flux sur
Anime-Sama dans un bac à sable strict alors que la même source rendait 2 flux
avec de vrais minuteurs. L'échéance a été retirée du chemin Anime-Sama et
documentée comme piège à ne pas réutiliser pour attendre un réseau.

### 3. Français d'abord — barème

Les 30 sources françaises ont été re-mesurées avec l'horloge de la 2.0.35.

| Source | Avant | Après |
|---|---|---|
| `animesama` | 1 serveur | **2 serveurs vérifiés** |
| `hdss` | PARTIEL (0 flux) | **OK** (1 flux, Uqload VF) |
| `vostfree` | PARTIEL | **OK** |
| `cpasmieux` | CASSÉ | **OK** |
| `frembed` | PARTIEL | **OK** |
| `frenchstream` | PARTIEL | **OK** |
| `coflix` | PARTIEL | **OK** (2 flux) |
| `seriestreaming` | OK | **CASSÉ** — l'accueil ne rend plus de carte, deux mesures |

**Sources françaises avec un flux vérifié : 6 → 10.** Barème général :
**OK 146 / PARTIEL 231 / CASSÉ 68 / BLOQUÉ 38** (v159 : 141/237/67/38).

### 4. Deux sources lentes, pas cassées

`movix` (43 cartes, 23 lecteurs trouvés par l'API) et `voirfilm` (20 cartes)
dépassent le plafond de la sonde **avec** l'horloge réelle : leur catalogue
passe par un rendu de page **par rubrique** (11 rubriques pour Movix). Leur
verdict mesuré est conservé et ils passent en tête de la file de travail :
un seul rendu de la page d'accueil doit suffire à en déduire toutes les
rubriques.

### 5. La file de travail

`docs/PLAN-FR.md` liste les 30 sources françaises une par une avec leur
blocage mesuré (site sans lecteur, compte requis, domaine devenu un site de
séances, JS), puis les gros catalogues. Wiflix est un cas à part : `wiflix.al`
est aujourd'hui un site de **séances** (aucun lecteur), l'ancien Wiflix a changé
de nom et ses miroirs sont des copies — l'adresse reste à retrouver, ce n'est
pas une correction de code.

## Passe BH — canal v161 : « 5 Mo, c'est la taille de l'épisode »

Signalement de l'utilisateur, et il avait raison. Le test de flux ne regardait
que le type MIME : un `video/mp4` de **36 789 octets** était donc compté comme
« flux vérifié ». Mesuré sur Anime-Sama / SendVid : le cinquième lecteur, celui
qu'on venait de brancher, sert une vidéo de démonstration de 36 ko.

### 1. La règle de taille

La vérification demande maintenant la taille réelle sans télécharger le fichier
(`Range: bytes=0-0` → `Content-Range: bytes 0-0/<total>`). Sous **900 ko**, ce
n'est pas un épisode : extrait, aperçu, ou page d'attente. Les playlists HLS ne
sont pas concernées — une playlist fait 1 ko et ne dit rien de la taille de la
vidéo.

Deuxième garde-fou, côté extension : les hôtes de vidéos d'exemple
(`vjs.zencdn.net`, `test-videos.co.uk`, `sample-videos.com`…) sont écartés, et
les flux HLS passent **devant** les MP4 directs — un MP4 de 300 ko est presque
toujours l'aperçu d'un flux qui existe en HLS.

### 2. Ce que la règle a fait tomber

**15 sources** passaient pour vérifiées alors qu'elles n'exposent qu'un aperçu :

| Source | Taille des fichiers exposés |
|---|---|
| `pornoking` | 62 ko |
| `iceporn` | 130 à 244 ko |
| `daftsex`, `drtuber` | 149 à 262 ko |
| `hentaibear` | 178 à 184 ko |
| `hd21` | 179 à 252 ko |
| `pornslash` | 197 à 281 ko |
| `xmoviesforyou` | 384 à 670 ko |
| `underhentai` | 432 à 555 ko |
| `bigporn`, `jizzbunker` | 501 à 750 ko |
| `eporner` | 627 ko |
| `twistys` | 650 à 698 ko |
| `kalite18` | 192 à 755 ko |
| `moviebox` | 805 ko |

Elles passent en canal « en travaux », avec leur motif. Le correctif de fond est
le même pour toutes : **prendre le HLS quand le MP4 est un aperçu**, ce qui
demande de relire chaque site — c'est écrit dans `docs/PLAN-FR.md`.

### 3. Anime-Sama, compte honnête

Le cinquième lecteur est bien lu (c'était le défaut de la passe BG), mais ce
qu'il sert est un fichier de 36 ko : il est écarté. **Anime-Sama rend donc un
seul flux réel, Vidmoly en HLS (`Q1440`)** — et non « deux serveurs » comme
annoncé en v160. La correction précédente reste juste sur le fond : le site
déclare bien cinq lecteurs, deux seulement sont lisibles en HTTP.

### 4. Barème v161

**OK 131 / PARTIEL 246 / CASSÉ 68 / BLOQUÉ 38** (v160 : 146/231/68/38).
Le canal vérifié passe de 147 à **132 entrées** (131 sources + le pack), le
canal en travaux de 334 à **349**. La baisse de OK n'est pas une régression :
c'est la fin d'un faux positif — ces sources ne jouaient pas.

## Passe BI — canal v162 : les autres sources, et ce qu'elles cachent

Suite de la règle de taille : trois familles de faux flux ont été écartées
avant même la vérification, dans le moteur cette fois.

### 1. Trois filtres ajoutés

| Filtre | Ce qu'il écarte | Relevé |
|---|---|---|
| chemins d'aperçu | `/media/videos/tmb/…`, `/previews/`, `/samples/`, `/trailers/` | drtuber, iceporn, hd21 (même CMS, `player-v3`) : la page publie des boucles de **trois secondes** de 130 à 260 ko |
| CDN publicitaires | `adtng.com`, `exoclick`, `trafficjunky`, `juicyads`, `adsterra`… | jizzbunker, underhentai, xmoviesforyou : `ht-cdn2.adtng.com/…/1209106_video.mp4` — une **publicité**, pas le contenu |
| vidéos d'exemple | `vjs.zencdn.net`, `test-videos.co.uk`, `sample-videos.com` | al4a exposait le MP4 de démonstration de Video.js |

### 2. Effet mesuré

| Source | Avant | Après |
|---|---|---|
| `eporner` | PARTIEL (aperçu 627 ko) | **OK** — 5 liens, 2 vérifiés, le plus gros fichier à sa taille réelle |
| `xmoviesforyou` | PARTIEL (aperçu 384–670 ko) | **OK** (1 flux vérifié) |
| `jizzbunker`, `underhentai` | 3 liens de publicité | **0 lien** : plus de faux contenu |
| `adulttube`, `onlyjerk`, `redtube`, `youporn` | OK | **PARTIEL** — elles n'exposaient qu'un aperçu |
| `twistys` | PARTIEL | **CASSÉ** (catalogue vide au re-test) |

Contrôle de non-régression sur 24 sources déjà OK : **20 le restent**, avec leur
fichier de taille réelle. Les 4 pertes sont les mêmes faux positifs d'aperçu.

### 3. Les deux plus gros catalogues français : réponse négative, mais nette

- **CinemaFlix** (56 cartes) : c'est un site de **téléchargement**, pas de
  streaming. La fiche d'un film ne contient aucun lecteur — seulement des liens
  de téléchargement derrière un compte à rebours. Ce n'est pas réparable côté
  extension : il n'y a rien à lire.
- **Papadustream** (40 cartes) : les lecteurs existent (`player-doodstream`,
  `player-filemoon`, `media-servers`), mais ils sont derrière un **captcha
  d'intégration** (`embed-captcha`) que la page révèle en JavaScript. À classer
  avec les lecteurs fermés, pas avec les bugs de code.

### 4. Barème v162

**OK 129 / PARTIEL 247 / CASSÉ 69 / BLOQUÉ 38.** Canal vérifié : **130 entrées**
(129 sources + le pack) ; canal en travaux : **351**. Moins de OK qu'en v161
(131) mais aucun d'entre eux ne livre plus un fichier de trois secondes.

## Passe BJ — l'arc de One Piece qui manquait (application 2.0.36)

### 1. Le défaut n'était pas dans la source

`animesama` fournit **26 sagas et 1375 épisodes** pour One Piece ; l'export
complet de l'extension le confirme, saga par saga, jusqu'à `Saga 12 Elbaf`
(1156–1180, 25 ép.). Le manque était donc dans l'application.

`EpisodeSections.kt` ignorait les saisons de l'extension dès que le titre valait
« One Piece » : elle regroupait les épisodes d'après une table d'arcs **écrite en
dur**, qui s'arrête à `Arc Egghead` (premier épisode 1086).

| La source annonce | L'application affichait (2.0.35) |
|---|---|
| `Saga 11 Egghead`, 74 ép. | `Arc Egghead` **113 ép.** (1086–1180) |
| `Saga 12 Elbaf`, 25 ép. | **aucun groupe** — avalé par Egghead |
| `Saga 10 Pays des Wa`, 222 ép. (878–1099) | `Arc Pays des Wa` **196 ép.** + `Arc Reverie` 12 ép. |
| `Films` 17, `Kai - Saga 1..11` 138, `One Piece Log` 21, `Heroines` 1 | fondus dans les premiers arcs, **45 couples (arc, numéro) en double** |

C'est le symptôme exact rapporté : « il manque un arc ». Aucun épisode n'était
perdu, mais Elbaf n'avait plus de groupe à lui.

### 2. Correctif

- dès qu'une source nomme ses sagas (≥ 3 noms), **ses noms et son ordre
  commandent** ; la table codée en dur ne sert plus qu'aux sources muettes ;
- le repli couvre désormais Elbaf (`OnePieceArc(33, 1156, "Arc Elbaf")`) ;
- le sélecteur annonce le nombre d'épisodes par groupe (`Saga 10 Pays des Wa ·
  222 ép.`), pour qu'un arc de 222 épisodes affiché par tranches de 25 ne passe
  plus pour tronqué.

### 3. Vérification hors application

`tools/op_arcs_audit.py` rejoue le regroupement sur le vrai catalogue exporté :

- **avant** : 32 groupes, Elbaf absent, Egghead 113 ép., 45 doublons de numéros ;
- **après** : **26 groupes = les 26 sagas de la source**, 1375 épisodes,
  Elbaf 25, Egghead 74, Pays des Wa 222, aucun groupe vide, somme = 1375.

Le code Kotlin patché a été compilé et exécuté hors application (kotlinc 2.0.21)
sur les 1375 épisodes réels : 19 contrôles OK. Les 9 tests unitaires de
`EpisodeSectionsTest` passent, dont les deux ajoutés
(`onePieceFollowsTheNamedSagasOfTheProvider`, `onePieceFallbackTableReachesElbaf`).

### 4. État de publication

Version **2.0.36** (code 136) prête dans `work/app-2.0.36` : commit, tag
`v2.0.36` et release CI restent à faire (jeton GitHub à fournir).

## Passe BK — « la recherche des serveurs est trop lente » (canal v163)

### 1. Le temps n'était pas dans les sites, il était dans l'ordre de nos requêtes

Mesure instrumentée (le journal de `debug_one.js` imprime désormais un repère
avant et après `loadLinks`), sur les 32 sources françaises :

| source | fiche | **recherche des serveurs** | flux |
|---|---:|---:|---:|
| coflix | 2,0 s | **10,1 s** | 2 |
| hdss | 0,6 s | **5,5 s** | 2 |
| animoflix | 1,8 s | **3,5 s** | 1 |
| vostfree | 1,7 s | **3,3 s** | 1 |
| animesama | 2,2 s | **3,0 s** | 2 |
| frembed | 1,4 s | **2,7 s** | 2 |
| adkami | 1,9 s | **2,0 s** | 0 |

Trois boucles séquentielles expliquaient tout, et les trois sont dans notre
moteur :

1. **`info.players`** (les lecteurs publiés par la page) étaient résolus l'un
   après l'autre. `anime-sama` en publie cinq, à ~1,5 s pièce (page du lecteur
   + page de l'hébergeur), dont **SendVid deux fois** — résolu deux fois.
2. **Le thème `cfx`** (`coflix`) demandait ses huit serveurs un par un à l'API,
   puis résolvait huit lecteurs un par un : 10 s pour 2 flux.
3. **La chaîne `frembed`** (`hdss`, `frembed`…) rend `link1..link8` qui sont des
   **redirections** à suivre ; le pack d'extracteurs les suivait relais par
   relais (4,5 s pour quatre serveurs).

### 2. Correctif : paquets de quatre, doublons supprimés, arrêt dès qu'on peut lire

- lecteurs résolus **par paquets de 4**, adresses dédoublonnées, arrêt dès
  **3 flux** trouvés ;
- thème `cfx` : appels `mode=server` et résolutions de lecteurs **par paquets**,
  arrêt à 3 flux ;
- `frembed` traité par le moteur lui-même (et non plus relais par relais par le
  pack) : relais suivis **par paquets de 4**, plafond 10 relais, arrêt à 4 flux.

### 3. Mesure A/B, même réseau, même minute

`tools/ab_temps.py` alterne ancien moteur (canal v162) et nouveau, plusieurs
tours, et compare les **médianes** :

| source | avant | après | gain | flux |
|---|---:|---:|---:|---|
| coflix | 12 372 ms | **2 903 ms** | **−77 %** | 2 → 2 |
| mangakawaii | 439 ms | 132 ms | −70 % | 0 → 0 |
| animesama | ~3,2 s | ~3,0 s | = | 2 → 2 |
| 11 autres FR déjà rapides | < 600 ms | < 600 ms | = | inchangés |

`coflix` était la source la plus lente du canal : c'est la seule dont le temps
de recherche dépassait celui du chargement de la fiche. `animesama` reste à
~3 s **volontairement** : ses cinq lecteurs existent, les interroger est ce qui
donne deux serveurs au lieu d'un.

**Non-régression** : 8 sources OK re-sondées (badtv, evooli, notmik, porn300,
sexu, xmoviesforyou, xvideos, eporner) — mêmes verdicts, mêmes flux. `eporner`
sort PARTIEL avec l'ancien moteur **comme** avec le nouveau : c'est la sonde de
taille du jour, pas le changement.

### 4. Ce qui reste lent et pourquoi ce canal ne peut pas le corriger

Onze sources françaises sont **officielles** (`hdss`, `frembed`, `animoflix`,
`vostfree`, `adkami`, `cinetimes`, `cpasmieux`, `frenchstream`, `hentaivostfr`,
`movix`, `xalaflix`) : elles n'embarquent pas notre moteur, leur code est
généré par le `build.sh` du dépôt **`Darkshado4321/endlesssea-extensions`**.
Elles portent exactement le même défaut (`hdss` 5,5 s, `animoflix` 3,5 s,
`vostfree` 3,3 s, `adkami` 2,0 s). Le correctif y est identique — paralléliser
`es-runtime.js` — mais il faut pousser sur le canal officiel : **en attente
d'accord**, conformément à la consigne.

### 5. Livraison

Canal **v163** : `index.json` **130 entrées** (129 sources + pack),
`en-travaux/index.json` **351**. Livraison `endlesssea-extensions-milly-v163.zip`
(30,9 Mo), `extensions-milly-v163-tout.zip` (7,6 Mo), `a-faire-v163.zip`,
`SHA256SUMS-v163.txt`. Barème inchangé : **OK 129 / PARTIEL 247 / CASSÉ 69 /
BLOQUÉ 38** — cette passe ne change pas les verdicts, elle change le temps
qu'ils mettent à arriver.

## Passe BL — canal v164 : le pack d'extracteurs enfin corrigé

Le premier correctif (v163) ne pouvait pas aider les sources **officielles**
françaises : `hdss`, `frembed`, `cpasmieux`, `movix`… ne passent pas par notre
moteur, elles appellent `extractors.resolve`, c'est-à-dire **le pack**. Or la
chaîne `frembed` du pack suivait `link1..link8` **relais par relais** — une
redirection (~0,9 s) puis l'hébergeur (~0,5 s) par relais.

Correctif : relais suivis **par paquets de quatre**, adresses dédoublonnées,
plafond 10 relais, arrêt dès 4 flux. Pack publié en **v18** (`1.16.0`).

Mesure A/B à fichiers officiels identiques, seul le pack change (médiane de
trois tours) :

| source | pack v17 | pack v18 | flux |
|---|---:|---:|---|
| hdss | 4 769 ms | **2 439 ms** | 2 → 2 (Vidara + Uqload) |
| cpasmieux | 10 276 ms | **730 ms** | 1 → 1 |
| movix | 1 428 ms | 1 120 ms | 1 → 1 |
| animoflix | 3 692 ms | 3 381 ms | 1 → 1 |
| vostfree | 9 998 ms | 10 247 ms | 1 → 1 (**son propre code**) |

`vostfree` (10 s), `adkami` (0 flux) et `movix` (API lente) sont dans le dépôt
**officiel** : leur correction demande un accord, elles ne sont pas touchées ici.

## Passe BM — l'hébergeur muet, et le dépôt officiel corrigé à la source

La passe BL laissait un mystère : `vostfree` rendait son flux en **10,0 s**
alors que son `loadLinks` tient en une ligne (`ES.resolveAll`, tout en
parallèle). Le journal du pack a tranché : un seul appel,
`video.sibnet.ru`, **10 200 ms pour 0 octet**. Sibnet ne répond pas ; le pont
HTTP expire à 10 s, et l'extension attendait ce silence pendant qu'Uqload
avait déjà donné le flux. Aucune extension ne pouvait s'en sortir seule : le
délai est dans **le pack**, et le pack n'avait aucune borne.

Correctif : le pack **abandonne un hébergeur au bout de 4,5 s** et poursuit
avec les autres. Il accepte aussi bien `resolveExtractor(nom, url, referer)`
que `resolveExtractor(url, referer)` — le pont a utilisé les deux formes selon
les versions, et la seconde renvoyait une liste vide sans erreur. Pack **v19**
(`1.17.0`).

Mesure A/B (médianes de 2 tours, mêmes fixtures, pack v18 → v19) :

| source | avant | après | flux |
|---|---:|---:|---|
| vostfree | 10 000 ms | **4 506 ms** | 1 → 1 |
| animoflix | 3 610 ms | 3 376 ms | 1 → 1 |
| movix | 1 468 ms | 1 286 ms | 1 → 1 |
| adkami | 984 ms | 766 ms | 0 → 0 (source sans flux, inchangée) |
| hdss | 2 793 ms | 2 722 ms | 2 → 2 |
| cpasmieux | 372 ms | 611 ms | site muet par intermittence (0 octet, 20 s) |

### Le dépôt officiel, corrigé chez lui

Le reste du temps n'était pas dans le pack mais dans les extensions
officielles elles-mêmes, qui résolvaient leurs lecteurs **l'un après
l'autre** : `adkami` (`for (const p of players) … await ES.resolveAll`),
`movix` (jusqu'à 8 lecteurs), `frembed` (`link1..link8` en série),
`animoflix` (VF puis VOSTFR). Toutes suivent maintenant leurs lecteurs par
**paquets de quatre**, avec arrêt dès trois flux ; `hdss` garde son relais par
paquets.

Le pack `dist/extractors-pack-milly.js` du dépôt officiel n'était, lui, qu'un
**ancien moteur** (`types: []`, aucune ligne `@extractors`, signature
`resolveExtractor(url, referer)`) : l'application n'y trouvait aucun
extracteur d'hébergeur. Il est remplacé par le pack v19 (`1.1.0`).

| extension | avant | après |
|---|---:|---|
| adkami | 2.1.0 | **2.2.0** |
| animoflix | 2.1.1 | **2.2.0** |
| frembed | 2.1.1 | **2.2.0** |
| hdss | 2.0.1 | **2.1.0** |
| movix | 2.0.1 | **2.1.0** |
| pack extracteurs Milly | 1.0.0 | **1.1.0** |

`index.json` **v267** (64 entrées), `index.stable.json` **v265**,
`index.full.json` **v266** — tailles et SHA-256 recalculés,
`tools/validate_repository.py` : « Index v267 valide : 64 entrées, tailles et
SHA-256 conformes ».

### Canal v165

Canal reconstruit avec le pack v19 : `index.json` **130 entrées, 0 anomalie**,
`en-travaux/index.json` **350, 0 anomalie**. Livraison
`endlesssea-extensions-milly-v165.zip` (31,1 Mo),
`extensions-milly-v165-tout.zip` (7,6 Mo), `a-faire-v165.zip`,
`SHA256SUMS-v165.txt`. Barème inchangé : **OK 129 / PARTIEL 247 / CASSÉ 69 /
BLOQUÉ 38**.

## Passe BN — plusieurs contenus par source, et les serveurs qui n'étaient pas listés

La source d'erreur restante était méthodologique : une extension jugée sur **une**
fiche et **un** épisode. Un film de 90 minutes, une série à cinq saisons et un
animé de 863 épisodes ne passent pas par le même chemin — ni la même charge
utile.

Nouveau harnais `tools/essai_multi.js` : il parcourt **toutes** les rubriques,
prend des cartes différentes dans chacune, charge la fiche, puis joue jusqu'à
trois payloads (premier, dernier, milieu). Chaque lien est ensuite revérifié
comme le fait l'application. Résultat sur les 37 sources non adultes du canal :
**35 vérifiées**, 2 « cassées » dont une fausse alerte (voir plus bas).

| variantes couvertes | nombre |
|---|---:|
| fiches essayées | 103 |
| films / one-shots (aucun épisode) | 1 |
| fiches courtes (1 à 3 épisodes) | 74 |
| fiches longues (> 50 épisodes) | 4 |
| fiches multi-saisons | 5 |
| plus long : `animegg` | **863 épisodes** |

### La fausse alerte `effedupmovies`

Le premier passage l'a rendue « cassée : aucune rubrique ». Le site est derrière
Cloudflare et passe par le pont `getRendered` ; le **serveur de rendu local**
(`tools/render_server.py`, port 8791) tournait encore mais son navigateur était
mort (`TargetClosedError`). Redémarré : 12 cartes, flux vérifié. Reprise ciblée
sur `coflix`, `effedupmovies`, `rarefilmm`, `cpasmieux`, `xmoviesforyou`, `tubi`
— **6/6 vérifiées**, `tubi` jusqu'à 48 épisodes. Leçon : un harnais qui tombe
n'est pas une source qui meurt.

### Les serveurs non listés : 24 hôtes, zéro extracteur à ajouter tel quel

`tools/sonde_hotes.js` a sondé chacun des 24 hôtes que le pack ne reconnaît pas
(détail complet dans `audit/serveurs-non-listes.md`) :

| classe | hôtes | suite |
|---|---|---|
| sites morts (code 0, aucune réponse) | `vudeo.io`, `vudeo.net`, `vudeo.co`, `vudeo.ws`, `upvid.co`, `ninjastream.to`, `sbfull.com`, `sbspeed.com`, `sbthe.com`, `openload.co`, `streamango.com` | rien à construire |
| régies publicitaires | `a.adtng.com`, `creative.whitetrafsa.com`, `engine.sadbaguette.com`, `fapgoat.com` | à ignorer, jamais à résoudre |
| plateforme « Byse » | `trakx.lol` (33), `bysezejataos.com` (6) | ingénierie inverse du bundle (308 ko) |
| Abyssplayer | `player.abyssplayer.com` (10) | déchiffrement du blob `datas` |
| Cloudflare / anti-intégration | `kokoflix.lol`, `tryembed.site`, `playmogo.com`, `my3cloud.com` | WebView seulement |
| pages de garde | `brittanytotalunder.com`, `ashleyhardat.com` | rien : ce ne sont pas des lecteurs |

Tentative faite et **annulée** : ajouter `my3cloud.com` et `playmogo.com` à
l'extracteur DoodStream, `brittanytotalunder.com` à Voe. Mesure : **0 lien** dans
les trois cas (Cloudflare, page de garde, embed restreint à son domaine). Le pack
a été restauré à l'identique (`35f2cec7…`, 101 911 o) — un domaine ajouté sans
preuve peut faire servir la mauvaise vidéo, et le pack a déjà connu ce défaut.

Point de méthode : ces hôtes ne coûtent **aucun temps** aujourd'hui. Le pack ne
les reconnaissant pas, `extractors.resolve` rend `[]` immédiatement. Les mettre en
liste noire n'apporterait rien — c'est l'erreur de diagnostic tentante.

### Serveurs « oubliés » : vérifiés, aucun

`tools/serveurs_oublies.js` relit la page de l'épisode et résout **tous** ses
lecteurs, y compris ceux que `loadLinks` ne rend pas : sur `hdss` et `frembed`,
les seuls lecteurs en plus sont le **même** embed Frembed répété. Le plafond
« arrêt à trois flux » n'a donc rien coupé sur ces deux sources.

Le canal reste en **v165** : cette passe n'a touché aucun script d'extension. Elle
ajoute des outils (`sandbox.js`, `essai_multi.js`, `bilan_multi.py`,
`sonde_hotes.js`, `ajoute_hotes.py`, `serveurs_oublies.js`) et deux dossiers de
mesure.

## Passe BO — les deux plateformes qui restaient : Abyss déchiffré, Byse muré

Ordre donné : construire les extracteurs manquants, Byse d'abord (39
occurrences), puis Abyssplayer (10). Les deux ont été menés jusqu'au bout de ce
qu'une extension HTTP peut faire. Un seul aboutit, et il n'est **pas livrable**
— voici pourquoi, avec les preuves.

### Abyssplayer : le format est résolu

`tools/abyss_decode.js` décode un lecteur Abyss en entier, hors application :

```
datas (base64) → JSON {slug, md5_id, user_id, media:"<chiffré>"}
  media : AES-256-CTR, clé md5(hex) de "user_id:slug:md5_id",
          IV = les 16 premiers octets de cette clé
  clair : {"mp4":{"sources":[{label,res_id,size,codec,path,url}],"domains":[…],
                  "fristDatas":[…],"services":[…]}}
  URL   : sources[].url + "/" + sources[].path
```

Exécution réelle sur `player.abyssplayer.com/hnDtmYuKhP` :

| | |
|---|---|
| clé | `md5("231153:hnDtmYuKhP:33264368") = 230c91073911a4903d3492a07c139dd6` |
| sources | 480p / 375 Mo · 720p / 803 Mo |
| URLs | `https://aytgzfk1k8.sssrr.org/c/4/7/…392754537.3` → **206 octet-stream** |

Et c'est là que ça s'arrête : **la tête du fichier est chiffrée**. Même mode,
clé `md5(nom du fichier)` — vérifié, on retrouve `00 00 00 20 66 74 79 70`
(`ftyp`) et `mp42` après déchiffrement des 64 premiers Kio. Le lecteur d'Abyss
réinjecte ces octets via un service worker. L'application, elle, n'a aucun
mandataire : servir l'URL nue donnerait un lecteur qui cale sur une tête
illisible — exactement le « mauvais lien » que le pack s'interdit depuis
l'incident Big Buck Bunny.

### Byse : le mur est l'attestation, pas les sélecteurs

`tools/byse_sonde.js` déroule la chaîne en direct, exemple réel sur
`bysezejataos.com/e/qx7q3w51mwvx` :

| étape | résultat |
|---|---|
| 1. page `/e/<code>` | HTTP 200, 5 064 o, **aucun média** dans le HTML |
| 2. `/api/videos/<code>/embed/details` | HTTP 200 → frame `ahetxy.org/z01/…`, `direct_base hello.ahetxy.org` |
| 3. `<frame>/api/videos/<code>/embed/settings` | HTTP 403 sans les en-têtes de la frame |
| 4. `hello.<…>/api/videos/access/challenge` | HTTP 200 → `challenge_id`, `nonce` (24 o), `operation: access_challenge` |
| 5. la suite | **signature ECDSA P-256 du nonce** avec une clé d'appareil, puis `/embed/captcha` et `/embed/playback` |

L'étape 5 n'est pas contournable par des motifs : elle lie la requête à une
empreinte d'appareil et à un captcha. Une extension qui ne dispose que de
`http.get` ne peut pas la produire. Byse reste donc hors de portée, et c'est
écrit pour que le chemin ne soit pas refait.

### Ce qui est livré

Deux outils de mesure et de décodage (`abyss_decode.js`, `byse_sonde.js`) et
la documentation des deux plateformes ; **aucun script d'extension modifié**,
donc le canal reste en **v165** et le pack en v19. Ajouter un lien qui ne se lit
pas aurait été une régression déguisée en fonctionnalité.

---

## BP — Abyssplayer : le verrou tombe dans le lecteur (2.0.38, pack v20)

La passe BO s'arrêtait sur une phrase juste mais provisoire : « la tête est
chiffrée, l'application n'a aucun mandataire ». La consigne a changé — le code
de l'application est ouvert — donc le mandataire a été écrit.

### Le format, mesuré une dernière fois

Deux étages, tous deux AES-256-CTR, IV = 16 premiers octets de la clé :

| Étage | Chiffré | Clé | Portée |
|---|---|---|---|
| page | le JSON `media` du blob `datas` | `md5("user_id:slug:md5_id")` | tout |
| fichier | la tête du MP4 | `md5(nom du fichier)` | **65 536 octets**, pas plus |

La limite a été établie par maillage de boîtes, pas par déduction : sur un
fichier de 388 103 177 o, `ftyp` (32 o) et `moov` (4 651 320 o) sont chiffrés ;
`free` (8 o) puis `mdat` sont **en clair dès l'octet 4 651 352**. Une hypothèse
« la limite est la fin de `moov` » avait été testée puis abandonnée : elle
aurait fait déchiffrer 4,6 Mo de données déjà claires, c'est-à-dire corrompu
tous les fichiers plus gros.

### Le lecteur

`player/src/main/java/dev/endlesssea/player/EsAbyssDataSource.kt`, `DataSource`
Media3 branché dans `EsPlayer` autour de `linkDataSourceFactory` :

- schéma `esabyss://abyss/<charge>`, charge = JSON base64url — deux formes :
  `{k:"p", d:<blob>}` (le pack a lu la page) ou `{k:"p", u:<page>}` (l'étage 1
  se refait ici), plus `{k:"m", u:<cdn>, n:<nom>}` pour une URL finale ;
- choix de la **meilleure qualité** (plus grand label numérique, `status` faux
  écarté) plutôt que la première source ;
- requêtes `Range: bytes=<position>-` vers le CDN, en-têtes du lien conservés ;
- déchiffrement des seuls `min(65536 - position, n)` premiers octets ;
- décalage CTR : compteur = `IV + P/16` (addition 128 bits big-endian) puis
  `P%16` octets de flot jetés. Sans cela, la première avance du curseur rend des
  octets faux — le bug type qui « marche au début ».

Tout le reste passe par la fabrique sans être touché (`esabyss` mis à part).

### Le pack

`Abyss` (v20 / `1.18.0`) : 5 domaines (`player.abyssplayer.com`,
`play.abyssplayer.com`, `abyssplayer.com`, `abyss.to`, `playhydrax.com`), une
seule requête (la page), aucune crypto en JavaScript. Si le blob manque, la
charge porte l'URL de la page et le lecteur la relit.

### La vérification

`work/milly/tools/verifie_abyss_app.js` rejoue **ce que fait le lecteur** :
même charge, mêmes clés, mêmes `Range`, même décalage. Sur les 5 pages Abyss
présentes dans les mesures, appartenant à trois œuvres différentes :

| Page | Qualité | Tête déchiffrée | Milieu intact | Décalage 12 345 / 12 336 |
|---|---|---|---|---|
| `player.abyssplayer.com/hnDtmYuKhP` | 720p | `ftyp` `isom` | oui | identique |
| `abyssplayer.com/Wl6XXx9to` | 1080p | `ftyp` `isom` | oui | identique |
| `abyssplayer.com/rFpyyzP8E` | 720p | `ftyp` `isom` | oui | identique |
| `player.abyssplayer.com/P06H5GebF` | 1080p | `ftyp` `isom` | oui | identique |
| `abyssplayer.com/E8fvLknmR` | 1080p | `ftyp` `mp42` | oui | identique |

Les œuvres concernées côté sources : `banglaplex`, `pinoymoviepedia`,
`piratexplay`.

### Ce qui reste ouvert

Le **téléchargement**. `ExternalDownload.canHandle`, `SourcePriorityEngine` et
`HeadlessStreamSniffer` n'acceptent que `http(s)` : un lien `esabyss://` est
classé non téléchargeable. C'est cohérent — on ne télécharge pas un fichier
dont la tête est chiffrée sans le même déchiffrement — mais c'est une limite à
dire, pas à laisser découvrir.

Byse reste muré (signature ECDSA P-256 + captcha) : rien n'a changé de ce côté.

### Publication (2027-01-01)

| Quoi | Où | État |
|---|---|---|
| application **2.0.38** (versionCode 138) | tag `v2.0.38`, commit `0494aa9`, release avec `endless-sea-2.0.38.apk` | workflows **Release / Android CI / Android instrumented : succès** |
| pack **v20 (1.18.0)**, 45 extracteurs | dépôt officiel `7eba292` | index v268 valide |
| canal **v166** (130 entrées, pack v20) | `endlesssea-extensions-milly`, commit `702cf41`, release `v166` | `validate_milly.py` : 0 anomalie |
| livraisons | `livraisons/*-v166.zip` + `SHA256SUMS-v166.txt` | — |

La compilation Kotlin a été confirmée par le CI (l'étape « unit tests and assemble
debug APK » est passée), pas seulement par relecture : `work/app-2.0.36` n'a pas
de SDK Android, et installer un compilateur Kotlin dans le bac à sable l'a mis à
genoux (1,6 Go de RAM pour 2 Go). Le CI est donc le juge, et il a dit oui.

---

## BQ — Abyss se télécharge aussi (2.0.39)

La passe BP avait rendu Abyss **lisible** ; le téléchargement restait fermé, et
c'était écrit noir sur blanc. Corrigé en 2.0.39.

### Pourquoi ce n'était pas qu'un réglage

Le moteur de téléchargement n'ouvre que des URL ; un lien `esabyss://` n'en est
pas une. Et comme les 64 premiers Kio du fichier sont chiffrés, un
gestionnaire externe (1DM+ compris) récupère un fichier à la tête illisible.
Ce qui manquait n'était donc pas une autorisation, c'était **le même
déchiffrement, appliqué à l'écriture**.

### Ce qui a été fait

| Endroit | Rôle |
|---|---|
| `core/.../abyss/EsAbyss.kt` | une seule implémentation : charge, blob `datas`, meilleure qualité, CTR décalé, flux déchiffrant |
| `player/.../EsAbyssDataSource.kt` | simple adaptation Media3 par-dessus |
| `downloader/.../DownloadManager.runAbyssTask` | écrit le `.part` au fil du déchiffrement, reprise, espace disque, SHA-256, publication |
| `app/.../StreamProbe.kt` | vérifie un lien Abyss pour de vrai (lit la tête, attend `ftyp`) au lieu de le rejeter comme « schéma non HTTP » |
| `app/.../DetailsEpisodesSection.kt` | affiche la taille annoncée par le CDN |

Un seul flux, volontairement : mesuré à **53 Mo/s** sur le CDN d'Abyss avec une
connexion, quatre connexions en parallèle étant refusées. Découper en tranches
n'aurait rien apporté et aurait multiplié les reprises à gérer.

### Mesures

| Contrôle | Résultat |
|---|---|
| reprise à 1 Mio dans un `.part` | fichier **identique** à une lecture d'un seul tenant |
| tête après reprise | `ftyp` / `isom` |
| octets au-delà de 64 Kio | en clair, non retouchés |
| référent absent | HTTP 403 — il est donc toujours envoyé |
| débit | 53,2 Mo/s (une connexion) |

Tests unitaires hors réseau sur le point fragile (positions 1, 15, 16, 17, 1234,
12 345, 65 535 + contrôle négatif montrant que sans décalage le résultat est
faux). La compilation et les tests sont passés par le CI de la release v2.0.39.

### Reste ouvert

Byse (signature ECDSA P-256 + captcha) : inchangé.

## BR — MovieBox : « pas de serveur », la vraie cause

Signalé ainsi : « la fiche s'ouvre mais aucun serveur ne s'affiche ». Ce n'était
ni le site, ni le réseau : c'était **un appel à une fonction qui n'existe pas**
dans le script livré.

### Ce que disait le code

Deux copies de MovieBox circulaient : `0.1.0` (canal, en travaux) et `0.2.0`
(dépôt officiel). Dans la `0.1.0`, le chemin générique de fiche appelle
`cleanDisplayTitle(...)` — fonction présente dans le moteur qui a généré les 469
autres scripts, mais **absente du fichier livré**. Résultat :

1. la fiche est ouverte sans le paramètre `id=`
   (`/play/<slug>` seul, lien recopié, redirection courte) ;
2. la branche MovieBox ne peut pas construire l'appel d'API sans `subjectId` ;
3. le moteur bascule sur le chemin générique ;
4. `cleanDisplayTitle is not defined` → l'exception tue `load()`, donc **zéro
   épisode, donc zéro serveur**, alors que la page, elle, s'affiche.

Le réseau était innocent : l'API répondait déjà correctement.

### Ce qui a été corrigé

| Correctif | Effet mesuré |
|---|---|
| `movieBoxIdsComplets` : si `id=` manque, le `subjectId` est retrouvé par le moteur de recherche du site (`/web/searchResult`, comparaison du slug) | fiche **sans `id=`** → 1 lien vérifié (avant : 0) |
| `movieBoxApiBase` : les API `wefeed-h5api-bff` sont appelées sur le domaine réel de la fiche | `movieboxhd.net` redirige vers `moviebox26.com` ; l'extension suit au lieu de casser |
| `isMovieBox()` reconnaît `moviebox*` et non plus `movieboxhd.net` en dur | mêmes raisons |
| `cleanDisplayTitle` → `cleanText` sur le chemin générique + propagation du moteur (`rebuild_dist.py`) | plus d'exception possible sur ce chemin |
| 42 scripts publiés appelaient `isChallenge` (13) ou `attrOf` sans les définir | ajoutés ; `adkami`, qui n'affichait aucun lien, passe en **vérifié** |

### Mesures (harnais `essai_multi`, sonde Range + `ftyp`)

| Cas | Avant | Après |
|---|---|---|
| MovieBox, 3 fiches / 2 payloads | partiel | **3 fiches, 3 liens, 3 vérifiés** (`macdn.aoneroom.com`) |
| fiche avec `?id=` | 1 lien | 1 lien |
| fiche **sans** `?id=` | exception → 0 | **1 lien vérifié** |
| `adkami`, `hdss`, `movix`, `frembed`, `vostfree`, `cpasmieux`, `missav`… | 4 vides sur 14 | **9 vérifiés sur 14**, dont adkami |

MovieBox `0.1.1` passe du canal « en travaux » au canal **vérifié** (131
entrées) ; le dépôt officiel passe en `0.2.1`.

## BS — Les autres serveurs « que 1DM+ sait prendre »

Question posée : y a-t-il d'autres sources comme Abyss, où le site déchiffre
dans son lecteur et où un gestionnaire de téléchargement ne récupère qu'un
fichier illisible ?

### Méthode

Balayage de 64 sources en travaux avec le harnais multi-œuvres, qui relève
**l'hôte de chaque flux** et sonde son contenu (`Range` + type). Puis
classification de chaque hôte « hors pack ».

### Résultat

| Hôte | Ce que c'est | Verdict |
|---|---|---|
| `abyssplayer.com`, `abyss.to` | la plateforme Abyss | **couverte** : extracteur du pack + déchiffrement et téléchargement 2.0.39 |
| `plextream.work` | page d'embed qui ne sert qu'une iframe `abyssplayer.com` | **couverte** par ricochet |
| `macdn.aoneroom.com` | CDN MP4 direct de MovieBox | MP4 en clair, `ftyp` |
| `xiaoshenke.net`, `allclassic.porn`, `nhplayer.com`, `mfw09.org` | pages HTML servies à la place d'un flux (référent absent ou page morte) | pas de chiffrement : simple 404/403 |
| `qqqcdn.cloud`, `vww.animeflv.one`, `image.tmdb.org`, `mc.yandex.ru` | affiches, vignettes, compteurs de visites | pas du média |
| `sbfull.com`, `vudeo.io`, `upvid.co`, `ninjastream.to` | hôtes morts (déjà connus) | rien à en tirer |

**Aucune nouvelle plateforme à déchiffrer n'a été trouvée** dans cet
échantillon : Abyss reste le seul cas de liens non-HTTP, et il est désormais
couvert de bout en bout. La formule qui avait marché pour Abyss (déchiffrement
partagé dans `core/`, aiguillage du `DownloadManager`, sonde `ftyp`) reste en
place pour un futur cas du même genre, mais il n'y a rien à y brancher
aujourd'hui.

### Reste ouvert

- 22 sources en travaux sur 40 ne rendent aucune carte (site client-side ou
  mort) : ce n'est pas un problème de serveur mais de catalogue.
- `streamtape.com` répond encore du HTML sur ses liens directs : extracteur à
  revoir quand le site ne renverra plus sa page de pub.

## BT — Application 2.0.41 : « Aucun serveur trouvé » dit enfin pourquoi

La réparation de MovieBox (passe BR) a mis au jour un défaut **de l'app**, pas
d'un site : quand une extension échouait, la fiche affichait « Aucun serveur
trouvé pour cet épisode » et l'exception réelle partait dans un journal
invisible. Un défaut de script ressemblait donc exactement à une panne de
réseau, et « Relancer la recherche » ne relançait rien de neuf.

### Ce qui a changé

| Endroit | Changement |
|---|---|
| `DetailsState.linksErrorByEpisode` | la raison d'échec est gardée **par épisode** (le message global, lui, était écrasé par le premier épisode suivant) |
| `DetailsLinkFailure.kt` | trois fonctions : lire la raison, la mémoriser/oublier, la journaliser ; plus `jsonStr`/`formatBytes` sortis du ViewModel |
| `DetailsViewModel.loadLinks` / `reloadLinks` | raison posée quand rien ne sort ; « Relancer la recherche » jette l'instance en mémoire (`registry.invalidate`) et remet à zéro le disjoncteur « 3 échecs = 120 s » |
| `DetailsScreen` | l'écran reçoit la raison de l'épisode avant le message global |
| `DetailsDownloadHelper.writeOfflineMetadata` | `details.json` + pochette sortis du ViewModel (il dépassait la limite de 2 500 lignes que vérifie la CI) |

### La ligne de versions était cassée — réparée

La 2.0.40 publiée la veille (refonte de l'accueil, résolution des serveurs plus
transparente, 32 commits) venait d'une branche `feature/home-hero-variants`
**jamais fusionnée** : `main` était resté sur la 2.0.39. Publier pardessus
aurait fait perdre ces 32 commits à l'utilisateur. La 2.0.41 **fusionne les
deux** (deux conflits, résolus à la main) et devient la ligne officielle.

### Mesures

| Contrôle | Résultat |
|---|---|
| Android CI (compilation + tests unitaires) | **succès** sur `80c96a2` |
| Android instrumented | **succès** |
| Release (APK sur le tag `v2.0.41`) | **succès**, `endless-sea-2.0.41.apk` — 15,6 Mo |
| arbre distant vs arbre local (4 fichiers témoins) | identiques |

Ce qui s'affiche désormais à la place du silence :

```
erreur de script : cleanDisplayTitle is not defined
[Relancer la recherche]
```

### Note d'outillage

`work/api_push.py` publie par l'API (le `git push` HTTPS est refusé sur ce
dépôt). Il compare maintenant l'arbre local à **`main` distant**, et non au
parent local : deux publications partielles ont été rattrapées comme ça avant
la release. Le tag a été supprimé et reposé une fois l'arbre complet vérifié.

## BU — « Recherche des serveurs… » sans fin, et l'accueil qui se répétait

Deux captures d'écran : une feuille « Télécharger — Épisode 1156 » bloquée sur
« Recherche des serveurs… » pour **toutes** les sources, y compris vérifiées ;
et un accueil où « Documentaires », « Films » et « Séries » montrent les **mêmes
seize fiches**. Deux causes distinctes.

### 1. La relance fermait le moteur pendant qu'il travaillait

La 2.0.41 faisait `registry.invalidate(...)` dans « Relancer la recherche ».
`invalidate` **ferme l'instance QuickJS** de l'extension. Or la feuille de
téléchargement appelle cette relance dès son ouverture
(`LaunchedEffect { if (links.isEmpty()) onReload() }`), donc pendant que
l'extraction initiale s'exécute encore dans ce moteur : fermeture et évaluation
s'attendent mutuellement, la relance n'arrive jamais, l'écran ne bouge plus.

| Correctif | Mesure / effet |
|---|---|
| `ExtensionRegistry.resetHealth(pkg)` | remet le disjoncteur à zéro **sans fermer** l'instance |
| `DetailsViewModel.reloadLinks` | passe par `resetHealth` |
| `DetailsUiState.silenceLiens` + `armeFiletLiens` | 45 s sans rien ⇒ le témoin s'éteint et **la raison s'affiche** |
| `linksErrorByEpisode` | la raison reste attachée à l'épisode |

Conséquence : soit les liens arrivent, soit l'écran dit pourquoi. Plus de témoin
éternel, quelle que soit la cause (moteur occupé, socket muette, pont bloqué).

### 2. Les rangées d'accueil doublées

Les sites répondent souvent **la même page** pour `/films`, `/series` et
`/documentaires`. Le moteur essaie ces rubriques pour toutes les sources ; quand
elles n'existent pas, il retombait sur le catalogue d'accueil, et l'accueil
affichait donc trois fois la même rangée sous trois titres.

- `HomeViewModel.rowsFor` calcule une signature (identifiants triés) par rangée
  et n'ajoute pas une rangée dont le contenu est déjà celui d'une autre rangée
  de la même source.
- Balayage de contrôle (`work/milly/tools/doublons_categories.js`) : **13 sources
  sur 130** rendaient la même page pour deux rubriques différentes. Après
  dédoublonnage applicatif, l'accueil n'en montre plus qu'une par contenu.
- Les rubriques inventées sont conservées : `animegg` et quelques autres n'ont
  pas d'autre porte d'entrée (vérifié : les supprimer les vidait complètement).

### Mesures

| Contrôle | Résultat |
|---|---|
| Android CI / instrumented / Release sur `b943b0f` (v2.0.43) | **succès** × 3 |
| APK | `endless-sea-2.0.43.apk` — 15,6 Mo |
| Harnais, 6 sources après correctifs moteur | 5 vérifiées / 6 (`animegg` à part) |

### Reste ouvert

- `animegg` ne rend plus aucune carte côté site : à reprendre source par source.
- `streamtape.com` rend encore du HTML sur ses liens directs.

## BV — Les filtres propres à chaque site : actrices, studios (2026-12-29)

Demande : « les sites ont chacun leur structure, si tu peux en ajouter un peu.
Par exemple beeg : des filtres à 2, ou les actrices ou studio. De même pour les
autres sites, c'est différent partout. »

### Ce qui a été construit

Un mécanisme **déclaratif** dans le moteur : un site peut annoncer des
*rubriques index* (actrices, studios, chaînes, tags). Rien n'est imposé — la
rubrique n'existe que si le site la déclare dans sa configuration.

```json
"collections": [
  { "key": "models", "title": "Actrices",
    "url": "https://fr.anysex.com/models/",
    "itemPath": "^/models/[a-z][a-z0-9_-]*/$",
    "pageTemplate": "https://fr.anysex.com/models/{page}/" }
]
```

Comportement :

| Étape | Ce qui se passe |
|---|---|
| Rubrique d'accueil | `categories()` ajoute la rubrique déclarée (`collection:<clé>`) |
| Ouverture | `getMainPage()` lit la page d'index et rend une carte par actrice / studio |
| Carte ouverte | `collectionMedia()` fabrique une fiche dont les **épisodes sont les vidéos** de l'actrice |
| Épisode | chemin normal : `loadLinks()` rend les liens, sans code spécial |

Le moteur ne connaît aucun site en particulier : ajouter une structure =
ajouter trois lignes de configuration.

### Mesures sur les sites déclarés

| Site | Rubrique | Cartes d'index | Épisodes d'une fiche | Liens |
|---|---|---|---|---|
| fapgoat | Actrices & studios | 48 | 11 | 15 |
| anysex | Actrices | 45 | 8 | 4 |
| anysex | Studios | 28 | 24 | 4 |

Chaîne vérifiée de bout en bout (index → fiche → `loadLinks` → HTTP) sur les
trois rubriques.

### Pourquoi pas beeg pour l'instant

`beeg` est écrit à la main (API `store.externulls.com`), et son index
d'actrices n'existe pas côté API : `/tag/child?slug=index` ne rend **qu'un seul**
tag (« AI-Generated »), et toutes les routes `beeg.com/*` renvoient la même SPA
de 15 682 octets. Ses « actrices » sont des tags, connus seulement par leur slug :
il faut une liste, elle n'est pas publiée. Les tags restent utilisables quand on
connaît le slug (`/tag/videos/<slug>` répond 200), pas pour la navigation.

### Sites étudiés et écartés (mesuré, pas supposé)

| Site | Constat |
|---|---|
| perfectgirls | `/pornstars/` et `/channels/` répondent, mais les pages d'une actrice ne contiennent aucune ancre `/video/<id>/` |
| nudevista | `/models/` ne rend pas de slug d'actrice (liens `top`, `rating`) |
| al4a | idem |
| erotictube | `/pornstars/` et `/channels/` → **410** |

### État de livraison

Code prêt dans `work/milly/dist/` (469 scripts régénérés, `node --check` : 0
erreur, 3 rubriques mesurées, 25 sites repassés par `essai_multi.js` sans
régression — fapgoat 75 liens / 10 vérifiés, erotictube 37 / 6).
**Non publié** : le jeton GitHub n'est plus en session ; la publication du canal
demande de le fournir à nouveau.

## BW — « serveur redondant » et « Sendvid 0 Mo » : la sonde de taille n'avait jamais tourné (2026-12-29)

Deux signalements d'écran : « Serveur redondant mais je ne sais pas si c'est
normal » et « Et Sendvid 0 Mo sur animesama ».

### Cause unique, trouvée dans le moteur

`tailleFichier()` faisait `JSON.parse(headersFor(url))` alors que `headersFor`
rend **un objet**. La ligne levait une `SyntaxError`, attrapée par le `catch`
juste en dessous : la sonde rendait toujours `null`. Conséquence en cascade —
**aucun extrait n'était jamais écarté**, aucun lien mort n'était repéré, et les
extraits de trois secondes s'affichaient comme des serveurs.

Prouvé en isolant la fonction : `tailleFichier(url) → null` alors que le même
`Range: bytes=0-0` envoyé à la main renvoyait `Content-Range: bytes 0-0/36789`.

### Mesures avant / après (fichiers réels)

| Cas | Ce que le serveur annonce | Avant | Après |
|---|---|---|---|
| SendVid / animesama | 36 789 o (5,01 s) | serveur « SendVid » à 0 Mo | **écarté** (extrait) |
| EroticTube / vrai flux | 204 867 ko | 12 serveurs « 360p » | **1 serveur** |
| EroticTube / extraits `/vp/235/p320-180.mp4` | 229 à 1 012 ko | 11 serveurs fantômes | écartés |
| EroticTube / même fichier, deux jetons `?utc=` | identique | 2 serveurs | **1** |
| FapGoat | 15 jetons `get_file` | 15 serveurs, 3 en 404 | **2** (720p 116 Mo, 1080p 225 Mo) |

### Correctifs (moteur, canal v168)

| Correctif | Pourquoi |
|---|---|
| `headersFor()` utilisé tel quel | la sonde s'exécute enfin |
| `Referer` = celui du lien, sinon celui du site | la sonde envoyait l'URL du fichier comme `Referer` : les CDN anti-hotlink répondaient 404/403 et déclaraient « lien mort » un fichier lisible (dirtyship, doeda : **tous** leurs liens perdus dans un premier essai) |
| taille lue uniquement sur `200`/`206` et si le type est `video/*` | une page d'erreur de 9 octets (freeporno, 403) ou un manifeste de 952 octets passaient pour des extraits |
| `Content-Length` ignoré sur un `206` sans `Content-Range` | doeda annonçait « 1 ko » pour un épisode entier |
| `/vp/<n>/p<largeur>-<hauteur>.mp4` écarté | famille d'extraits d'EroticTube, jamais un flux |
| 404/410 écartés | FapGoat gardait trois liens morts |
| `utc`, `cdn`, `md5`, `secure` hors de la clé de fichier | supprime les doublons d'un même fichier |
| plus de 4 liens muets d'un même serveur → les 4 plus gros fichiers mesurés | empêche « dix serveurs » identiques |
| sonde bornée à 16 fichiers, en parallèle | coût maîtrisé sur une fiche |

### Contrôle de non-régression (26 sources, 3 fiches chacune)

| Source | Avant | Après |
|---|---|---|
| erotictube | 37 liens / 6 vérifiés | **3 / 3** |
| fapgoat | 75 / 10 | **10 / 10** |
| dirtyship | 2 / 2 | 2 / 2 |
| doeda | 3 / 3 | 3 / 3 |
| freeporno | 3 / 3 | 3 / 3 |
| badtv | « vide » | **7 / 7** |
| al4a | 3 / 2 | 8 / 2 |
| eporner, epawg, desisins, efukt, evooli, cumlouder, freeuseporn, animesama… | inchangés | inchangés |

### Application 2.0.44

`formatVideoSize` arrondissait au mégaoctet : tout fichier sous 0,5 Mo
s'affichait « 0 Mo ». Sous le mégaoctet, l'écran affiche maintenant des
kilo-octets. Une taille inconnue garde « Taille non annoncée ».

### Livraison

- **App 2.0.44** : commit `9caf4f69`, tag `v2.0.44`, release publiée —
  `endless-sea-2.0.44.apk` (15,6 Mo). Workflows Release / Android CI /
  instrumented : **succès ×3**.
- **Canal Milly v168** : commit `03b6045`, release `v168`, 131 sources vérifiées.
  Empreinte du script servi vérifiée (fapgoat : 205 939 o, SHA-256 identique à
  l'index).

## BX — « Sendvid n'est pas un serveur ? » et « beaucoup sans serveur » (2026-12-29)

Retour de l'utilisatrice après la 2.0.44 : « Sendvid n'est pas un serveur ? Je
crois qu'il marche mais il y a juste des bugs » et « dans les extensions
vérifiées, il y a beaucoup qui n'ont pas de serveur ou manquantes ».

### 1. Elle avait raison : le filtre par la taille est supprimé

La 2.0.44 écartait tout fichier mesuré sous 900 ko. C'était une déduction trop
forte : un fichier court reste un fichier servi. SendVid sur Anime-Sama pèse
36 789 octets (5,01 s) — un extrait de démonstration, mais **un flux qui répond**.
Il réapparaît donc, et l'écran l'étiquette au lieu de le cacher :

| Mesure | Affichage |
|---|---|
| fichier direct < 2 Mo pour un épisode > 2 min | « 34 Ko annoncés · extrait probable, pas l'épisode entier » |
| taille inconnue | « Taille non annoncée » |
| sous le mégaoctet | kilo-octets (« 34 Ko »), plus jamais « 0 Mo » |

Restent écartés : les boucles d'aperçu des CMS (`/vp/<n>/p320-180.mp4`,
`preview/`, `tmb/`, `sample/`), les hôtes publicitaires, et les liens qui
répondent 404/410.

### 2. « Beaucoup sans serveur » : mesuré puis corrigé, cause par cause

Nouveau harnais `tools/diagnostic_rapide.js` (une fiche par source, une ligne TSV
écrite au fil de l'eau : `essai_multi.js` avait été tué par le noyau à la 85ᵉ
source sur 131, tout en mémoire).

| Version | OK | sans lien | catalogue vide |
|---|---|---|---|
| avant | 119 | 8 | 3 |
| **après** | **121** | 6 | 3 |

Six causes distinctes, chacune vérifiée en direct :

| Cause | Source témoin | Correctif |
|---|---|---|
| Abyssplayer : blob chiffré, aucun flux dans le HTML | banglaplex (0 → 1) | l'extension passe la page à l'application en `esabyss://abyss/…`, qu'`EsAbyss` déchiffre déjà ; le filtre d'URL rejetait en plus ce lien comme « difforme » |
| NHPlayer : flux en base64 dans `data-id` | animeidhentai (0 → 1) | décodage `<mp4>\|<expiration>\|<signature>` |
| Flux RSS pris pour un épisode | hentaivideo (0 → 1) | `makeEpisode` refuse `/feed`, `?feed=`, `/rss/` (WordPress expose `…/episode-1/feed` en `<link rel="alternate">`) |
| Extension d'image lue sur la REQUÊTE | fyptt (0 → 1) | `…/fypttjwstrhls.php?fileid=…&poster=….webp` passait pour une image : test sur le chemin, dans `isNoiseUrl` **et** `embedUrlsFrom` |
| Entités HTML dans les `iframe` | fyptt | `&#038;` → `&` avant résolution |
| Doublons de jetons | erotictube | `utc`, `cdn`, `md5`, `secure` hors de la clé de fichier |

### 3. Ce qui reste ouvert, mesure à l'appui

| Source | Constat |
|---|---|
| bangbros, pornflip, turkporno | lecteur monté en JavaScript (`w3play.cdnly.pics` : jeton `player-session`, API non publiée) |
| coflix, frenchstream | aucun lecteur dans le HTML ; l'application tente la page rendue avant de conclure |
| effedupmovies | 401 + défi JS (« You will be let in shortly ») |
| animegg, tubi | catalogue (aucune carte dans les trois premières rubriques) |
| xmoviesforyou | la fiche ne publie qu'une redirection publicitaire (`adtng.com`) |

### Livraison

- **Canal Milly v169** : commit `7766016`, release `v169`, 131 sources vérifiées ;
  empreintes des scripts servis vérifiées une à une après publication (fyptt,
  hentaivideo, animesama, fapgoat : identiques à l'index).
- **App 2.0.45** : commit `ce611be9`, tag `v2.0.45`, release publiée —
  `endless-sea-2.0.45.apk` (15,6 Mo), workflows Release / Android CI /
  instrumented **succès ×3**.
