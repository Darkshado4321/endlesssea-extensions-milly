# Série ouverte comme un « film d’un épisode » — état mesuré

Mesure du 29/12 (501 fiches comparées carte par carte).

| | départ | maintenant |
|---|---:|---:|
| fiches dont la carte est une série/anime | 161 | 166 |
| … qui rendent **≥2 épisodes** | 5 | **88** |
| … restant à **1 seul épisode** | 156 (90 sources) | **78 (51 sources)** |
| dont vraies sources **vidéo** | 42 | **38** |
| titres de fiche sans rapport avec la carte | 108 | **95** |

## Corrections successives

1. **Shim `episodes` → `seasons`** sur les 483 extensions : l’écran de fiche lit `seasons` ;
   six extensions officielles rendaient `episodes` à plat (Movix, French-Stream, HDSS,
   XalaFlix, ADKami). **Movix est corrigé.**
2. **Lecture directe des attributs `href`** : les épisodes sont souvent écrits sans texte
   d’ancre (ou dans du JSON en dur) ; une lecture par `<a>…</a>` n’en voyait aucun.
3. **Même titre reconnu par slug** : `…/drama-detail/titre.html` → `…/video-watch/titre-episode-3`.
4. **Numéro avant le mot** : `1-saison/2-episode.html` (format VF courant).
5. **Couples saison/épisode** : `/season-10/106/watch/` (Zdkserials 1 → **38 épisodes**),
   `/episode/titre/1-2` (HentaiKing).
6. **Pages « série » qui listent des saisons** : saisons suivies (3 max) et leurs épisodes lus
   → PapaduStream 1 → **35 épisodes** sur 3 saisons.
7. **Nettoyage des titres de fiche** : les suffixes de gabarit (« | Anime-Sama - Streaming »,
   « - Watch free Hentai », « | VoirAnime ») sont retirés — 108 → **95** titres incohérents.

## Gains par source (mesurés)

| Source | Avant | Après |
|---|---:|---:|
| `hentaisun` | 1 | **128** |
| `zdkserials` | 1 | **38** |
| `papadustream` | 1 | **35** |
| `otakutsu` | 1 | **12** |
| `adn` | 1 | **10** |
| `anikoto` | 1 | **10** |
| `hentaiplay` | 0 | **5** |
| `dramacool` | 1 | **3** |
| `hentaihaven`, `hentaihub`, `hentaiking`, `hentaitube`, `myasiantv`, `oppaistream`, `voiranime` | 1 | **2** |
| `movix` | aucune saison | saisons fournies |

## Sources vidéo encore à un seul épisode

| Source | Cartes | Type | Exemple de carte |
|---|---:|---|---|
| `animeheaven` | 60 | ANIME | Mashle: Magic and Muscles 2nd Season | 
| `hentaibee` | 60 | ANIME | [Azlight] Nami (One Piece) | 
| `hentaihaven` | 60 | ANIME | Karada ni Ii Otoko cover | 
| `hianime` | 60 | ANIME | Dragon Ball Super: Beerus | 
| `nekosama` | 60 | ANIME | SPY x FAMILY | 
| `aniwaves` | 57 | ANIME | A Will Eternal Final Season | 
| `hentaiking` | 57 | ANIME | Gals` Fiction The Animation | 
| `adn` | 50 | ANIME | Dreamland | 
| `watchhentai` | 42 | ANIME | Hitozuma to Netorare Ryokou | 
| `animeworld` | 39 | ANIME | .hack//G.U. Returner | 
| `dramacool` | 39 | SERIES | Guardian: The Lonely And Great God 1 | 
| `animestars` | 38 | ANIME | Боевой континент 2: Непревзойдённый  | 
| `anirex` | 38 | ANIME | Nasu: Summer in Andalusia | 
| `reanime` | 36 | ANIME | Demon Slayer: Kimetsu no Yaiba | 
| `hentaicity` | 34 | ANIME | Gals Fiction 1 - Trap gets hentai bo | 
| `hentaihub` | 33 | ANIME | Karada ni Ii Otoko | 
| `hentainexus` | 30 | ANIME | Taiko Cock | 
| `latanime` | 30 | ANIME | Ver Zenki Latino online | 
| `otakutsu` | 30 | ANIME | Black Clover Season 2 | 
| `animeidhentai` | 28 | ANIME | Sakura Saku Chiru Hanabira Episode 2 | 
| `ehentai` | 25 | ANIME | 【naspot】莫加多尔（有文字版） [AI Generated] ch | 
| `animesultra` | 24 | ANIME | Black Summoner | 
| `hentaivostfr` | 24 | ANIME | Class de Otoko wa Boku Hitori 1 Vost | 
| `kissasian` | 24 | SERIES | We Live in Nanjing (2026) poster | 
| `toontales` | 24 | ANIME | Carrot Rabbit 7:14 | 
| `animelab` | 23 | ANIME | D.Gray-man | 
| `hentaipro` | 21 | ANIME | Cover for Nagachichi Nagai-san The A | 
| `animenova` | 20 | ANIME | Overgeared Overgeared | 
| `animesama` | 20 | ANIME | #Zombie Sagashitemasu | 
| `chikianimation` | 20 | ANIME | I Cook My Way to Becoming the Suprem | 
| `hentainest` | 20 | ANIME | Kyoudai Nakayoku | Intimate Step-sib | 
| `vostfree` | 20 | ANIME | Helck VOSTFR | 
| `frenchstream` | 18 | SERIES | La fabrique de la magie - Saison 1 | 
| `animejoy` | 16 | ANIME | Читать подробнее: Соцсети | 
| `hentaifox` | 15 | ANIME | Ane to no Nichijō Kaiwa | Everyday C | 
| `abc` | 3 | SERIES | The milestone 30th season of "The Vi | 
| `animeflv` | 1 | ANIME | Ver One Piece Sub español latino Onl | 
| `animesalt` | 1 | ANIME | KONOSUBA – God’s blessing on this wo | 

> Cause unique restante, vérifiée page par page : la liste des épisodes **n’est pas dans
> le HTML servi**. Trois contrôles : `animeheaven.me` (37 liens, tous des CSS/JS/images),
> `hianime.ms` (514 Ko, aucun `?ep=`, endpoints obfusqués `/api/<jeton>`), `nekosama` (boutons
> `data-episode="N"` sans URL : le flux vient d’un appel AJAX propriétaire).

> Les sites de lecture (mangas/scans/torrents) sont exclus de ce tableau : chez eux « épisode »
> signifie chapitre, ce n’est pas un défaut.

## Note de passe (v119, 30/12)

Aucune ligne de moteur n'a changé depuis cette mesure : les chiffres ci-dessus restent
ceux de la v117. La passe I a porté sur l'autre volet — les **flux manquants** — et sur la
reprise de 11 fichiers du dépôt officiel v264 ; le détail est dans
`RAPPORT-ENDLESSSEA.md`, section J.

## Note de passe (v120, 30/12)

L'axe « série ouverte comme un film » est inchangé (aucune modification du code des
épisodes). La passe J a porté sur l'autre volet : **écriture de 5 extracteurs
d'hébergeurs** (nhplayer, puterin/putarin, embedorigin, upbolt, vidara) — détail et mesures
dans `RAPPORT-ENDLESSSEA.md`, section K.

## Note de passe (v122, 30/12)

Aucune modification du code des épisodes. Trois garde-fous généraux ont été ajoutés au
moteur (carte = rubrique, 403 d'un serveur isolé, balise `/player.mp4` factice) — détail
et mesures dans `RAPPORT-ENDLESSSEA.md`, section L.

## Note de passe (v123, 30/12)

Aucune modification du code des épisodes. Passe « sources françaises » : résolveur du
thème `cfx-player-config` (coflix) et domaine actif de Frembed — détail dans
`RAPPORT-ENDLESSSEA.md`, section M.

## Note de passe (v124, 30/12)

Rien ne change dans la façon dont une fiche devient une liste d'épisodes (aucune
modification du shim `episodes → seasons`). La passe N a porté sur la **lecture d'un
lecteur chiffré** : ADKami cache ses adresses derrière un base64 xoré, et notre décodeur
tournait sur une clé de 19 caractères au lieu de 20 — d'où un « titre sous licence »
inventé par notre propre journal. Corrigé, plus le décodage base64 écrit à la main
(`atob` n'existe pas dans l'hôte) et la bascule entre `www.adkami.com` et
`hentai.adkami.com`. Détail, échantillon et preuve de flux : `RAPPORT-ENDLESSSEA.md`,
section N.

## Note de passe (v125, 30/12)

Aucune modification du chemin « fiche → épisodes ». La passe O a porté sur les **flux** :
deux extracteurs ajoutés au pack (`EmbedOrigin`, `Vidara` réécrit), un faux positif retiré
(`bysebuho.com` n'est pas Filemoon), et deux défauts de **publication** corrigés — la version
de l'index est désormais recopiée depuis le manifeste (sinon un correctif n'arrivait jamais
sur l'appareil) et le pack officiel n'est plus installé en double. Détail et mesures :
`RAPPORT-ENDLESSSEA.md`, section O.

## Note de passe (v126, 30/12)

Aucun changement de code de lecture. Deux corrections d'étiquetage et de livraison : les
**32 sources françaises** sont désormais déclarées `fr` (elles portaient `en`, hérité du
portage, et disparaissaient d'un filtre par langue), et un paquet séparé ne contient plus
que les **172 extensions mesurées OK** plus le pack, avec les scripts réparés mais non
concluants rangés à part. Détail : `RAPPORT-ENDLESSSEA.md`, section P.

## Note de passe (v127, 30/12)

Chemin « fiche → épisodes » inchangé. Passe Q sur les **flux** : extracteur **Frembed** ajouté
au pack (relais `/api/films` → `linkN` → redirection → hébergeur), qui débloque HDSS et tous
les sites utilisant ce relais ; trois hébergeurs de plus (`dr0pstream`, `superplayer`,
`mxdrop`) ; **filtre anti-leurres** (fini les vidéos de démonstration à la place du film) ;
et livraison séparée des **202 entrées 18+** avec leur liste. Détail : section Q du rapport.

## Note v128 (passe R)

Trois sources FR de plus mesurées, deux hébergeurs ressuscités.

| source | avant | après | cause |
|---|---|---|---|
| VostFree | PARTIEL, 0 flux | **OK, 1 flux** | `new_player_mytv` absent de la table ; `uqload.to` mort |
| Anime-Sama | PARTIEL, 0 flux | **OK, 1 flux 1440p** | lecteur derrière csrf + session + signature, puis Vidmoly |
| ScanVF | PARTIEL, recherche 0 | PARTIEL, recherche OK | vraie recherche = `/search?query=` (autocomplétion), `?s=` ignoré |

- Pack **1.10.0** : repli de domaine `UQLOAD_HOSTS` / `VIDMOLY_HOSTS` (le code est
  commun, les domaines meurent un par un).
- Le correctif Anime-Sama et le correctif ScanVF vivent dans `tools/engine.js`
  (gardés par hôte) : `rebuild_dist.py` reste idempotent, aucune extension
  n'est réécrite à la main.
- Tally v128 : OK 174 / PARTIEL 151 / CASSÉ 120 / BLOQUÉ 38.
- Livrables : paquet unique `extensions-milly-v128-tout.zip` (258 scripts) +
  un zip de code source par extension réparée.

## Note v129 (passe S) — périmètre vidéo

- **ScanVF est un site de scans** (chapitres en images) : il sort du paquet vidéo,
  comme 28 autres sources image par image, listées dans `HORS-PERIMETRE-VIDEO.md`
  et classées dans `tools/perimetre-video.json`. Elles restent dans le canal.
- **Faux positif corrigé** : MangaKawaii était OK pour `/manifest.webm` (le
  manifeste PWA du site). Le moteur écarte maintenant les manifestes → PARTIEL.
- **ADKami** ne diffuse plus : la fiche épisode ne contient que des liens
  Crunchyroll/ADN (relevé le 30/12). On ne redirige pas (consigne).
- Tally v129 : OK 173 / PARTIEL 152 / CASSÉ 120 / BLOQUÉ 38.
- Paquet vidéo : 254 extensions + pack = 255 scripts.

## Note v130 (passe T) — lecteurs en JSON

- **NekoSama (FR)** : saisons/épisodes/lecteurs sont dans un
  `<script type="application/json">` (`episods[lang][].players[].src`). Le moteur
  lit désormais ce bloc par **structure** (pas par hôte) → 3 saisons, 100 épisodes,
  **1 flux**, et la recherche via `/fr/data/search.json` (455 entrées).
- Recontrôlées sans changement : HiAnime, AniWaves, Movies2Watch, Megashare,
  HDSS, Frembed, Papadustream, Wiflix, Cinemaflix, Cinetimes, Molotov,
  FilmStreaming, ADKami.
- Outils désormais **dans le dépôt** : `tools/tp.js` (harnais extracteur) et
  `tools/build_livraison.py` (paquet vidéo), `tools/include-official.json`
  (sans lui, AnimoFlix sortait du canal).
- Tally v130 : OK 174 / PARTIEL 151 / CASSÉ 120 / BLOQUÉ 38.
- Paquet vidéo : 255 extensions + pack = 256 scripts (29 sources image hors paquet).

## Note v131 (passe U) — recherches et diagnostic

- **HDHub4u** : la recherche du site passe par un index **Typesense** derrière un
  proxy (`search.pingora.fyi`), qui exige `Origin`/`Referer` du site (sinon 403).
  `?s=` et `/search.html?q=` sont vides côté serveur. Recherche **1 → 14 cartes** ;
  flux toujours 0 (hébergeurs de téléchargement `hubdrive.blog`, pas de flux).
- Le moteur **nomme désormais les lecteurs embarqués** dans son journal
  (`aucun flux direct, N lecteur(s) : url | url`), indispensable pour savoir quel
  hébergeur corriger.
- 18 sources « catalogue OK / 0 flux » recontrôlées : toutes PARTIEL, causes
  relevées (lecteur 100 % JS, ou hôte écarté type `mfw09.org`).
- Tally v131 inchangé : OK 174 / PARTIEL 151 / CASSÉ 120 / BLOQUÉ 38.

## Note v132 (passe V) — faux lecteurs

- Le ramassage comptait comme « lecteurs » des affiches TMDB, des vignettes, des
  compteurs analytics et des gabarits vides (`youtube.com/embed/`, `about:blank`).
  Nouvelle garde `isEmbedCandidate()` : images/styles/scripts/polices, CDN
  d'affiches, analytics, `about:`/`javascript:` et gabarits `…/embed/` sont
  écartés avant toute résolution.
- Effet : diagnostic honnête (Goojara 0, AzMovies 0, DramaCool 0 lecteur) et
  jusqu'à 8 requêtes inutiles en moins par fiche.
- Non-régression vérifiée sur 8 OK (Anime-Sama, Coflix, CpasMieux, FrenchStream,
  Movix, NekoSama, PapyStreaming, VostFree) : 8/8 OK avec flux.
- Piste suivie puis abandonnée : API **CDNVideoHub** (`plapi.cdnvideohub.com`)
  répond 200 mais `items: []` → rien à publier.
- Tally v132 inchangé : OK 174 / PARTIEL 151 / CASSÉ 120 / BLOQUÉ 38.

## Note v133 (passe W) — MegaPlay déchiffré, AnimeKai passe OK

- Les sites de la famille MegaCloud cachent le flux derrière `stream/getSources`,
  qui répond **403** sans `X-Requested-With: XMLHttpRequest` et renvoie les sources
  dans un champ `enc` chiffré en AES-256-CBC (clé `i?LMTAx0Q6,:}50U`, IV
  `W0;27ToaUpl_P%'c`). Extracteur **MegaPlay** ajouté au pack (1.11.0) ; le
  déchiffrement est écrit en JavaScript pur, QuickJS n'ayant ni `crypto.subtle`
  ni `atob`.
- Les lecteurs annoncés en attribut (`<span data-url="…">`) sont désormais
  ramassés : les fiches de ces sites ne sont plus vues comme vides.
- `about:blank` n'est plus transformé en `…/ep-1/about:blank`.
- Mesure : **AnimeKai PARTIEL 0 flux → OK 2 flux** (sub + dub), 33 pistes de
  sous-titres chacune. 18 sites d'anime re-sondés : aucun flux perdu.
- Tally v133 : OK 175 / PARTIEL 150 / CASSÉ 120 / BLOQUÉ 38.
- Limite assumée : AniWatch (domaines tournants `mfw09.org`/`ntwwju5fb.org`),
  HiAnime (page 100 % JS sans identifiant d'épisode) restent PARTIEL — motif
  documenté, aucune redirection vers un service commercial.

## Note v134 (passe X) — balayage de contrôle des 120 PARTIEL restants

- 120 sources PARTIEL du périmètre vidéo re-sondées : **117 inchangées**, aucun
  flux perdu ; le ramassage `data-url` et le filtre anti-visuels ne dégradent
  personne à l'échelle du canal.
- **Xmaza PARTIEL → OK** (MP4 direct `video.maalcdn.com` dans un `<video src>`) :
  vérifié en désactivant le nouveau ramassage, le flux sort quand même → c'est une
  **re-mesure**, pas un correctif. Annoncé comme tel.
- **Hdss → CASSÉ** (`/films/` 404), **JavMost → CASSÉ** (`HTTP 522`, Cloudflare) :
  deux verdicts périmés corrigés à la baisse, motif mesuré.
- Tally v134 : OK 176 / PARTIEL 147 / CASSÉ 122 / BLOQUÉ 38.

## Note v134 (passe Y) — AniWatch et Kodik : pistes closes, motifs mesurés

- Lecteur AniWatch (`mfw09.org`, `ntwwju5fb.org`) : API réelle relevée au banc
  Playwright (`/api/videos/<id>/embed/details`, `/embed/settings`,
  `POST main.<hôte>/api/videos/access/challenge`). Le flux exige une
  **attestation** : clé éphémère + signature du `nonce` serveur renvoyée avec
  `public_key`. S'y ajoutent `captcha_required: true` et une détection
  d'automatisation (`__playwright|__puppeteer|__selenium|__webdriver`).
- Tout appel non attesté : `404 {"error":"direct_refused"}` (10 chemins essayés).
- Le bac à sable des extensions n'a ni `atob` ni `crypto.subtle` : pas de
  signature ECDSA possible sans réécrire P-256 en JS pur → **piste close**.
- AnimeStars/Kodik : catalogue `animestars.org/aniserials/` en **HTTP 403** hors
  navigateur → aucun identifiant d'épisode, rien à interroger.
- Aucun changement de code ni de verdict : canal **v134** inchangé
  (OK 176 / PARTIEL 147 / CASSÉ 122 / BLOQUÉ 38).
- Nouvel outil : `tools/sniff/jsfind.js` (Playwright + scripts de la page + grep).

## Note v135 (passe Z) — les CASSÉ repassés à la sonde

- 105 des 114 bases CASSÉ du périmètre vidéo répondent **HTTP 200** : le site est
  vivant, c'est la mesure qui était périmée. Les 9 autres sont réellement
  injoignables.
- Re-sonde des 114 : **108 restent CASSÉ** (verdict juste), **6 étaient périmés**.
- **Chikianimation : CASSÉ → OK, 2 flux Streamtape.** Aucun code touché — le
  créditer comme un correctif serait faux, c'est une re-mesure.
- Allmovieland, TheFlixer, Plex : CASSÉ → PARTIEL (catalogue de nouveau lisible).
- **Hdss / JavMost : instables** (404/522 le matin, 60/26 cartes l'après-midi) —
  notés « PARTIEL, instable » avec les deux mesures.
- Tally v135 : OK 177 / PARTIEL 152 / CASSÉ 116 / BLOQUÉ 38.

## Note v136 (passe AA) — Frembed : links[] au lieu des champs plats

- L'API Frembed décrit désormais les serveurs dans un tableau `links[]` (un objet
  par lecteur, avec la langue) ; les champs plats `link1`…`link8` restent mais
  sont vides sur beaucoup de fiches. L'extracteur ne lisait que les champs plats :
  il rendait `[]` sans erreur.
- Correctif pack **1.12.0** : lecture de `links[]` + `Referer` de la page de
  lecture (l'API répond `403 Access denied - Direct access restricted` sans lui).
- **Hdss (FR) : PARTIEL 0 flux → OK 2 flux** (Vidara + Uqload HLS). Causalité
  isolée : pack v135 → 0 lien ; Referer seul → 0 lien ; correctif complet → 2.
- 8 autres sources FR re-sondées : inchangées, motifs relevés (Adkami =
  redirection Crunchyroll seule, CineTimes = base de données sans lecteur,
  Wiflix = pas de flux anonyme, Frembed = film sans lien côté site).
- Tally v136 : OK 178 / PARTIEL 151 / CASSÉ 116 / BLOQUÉ 38.

## Note v137 (passe AB) — 18+ : trois verdicts périmés, et une garde moteur

- 18 sources adultes re-sondées. **Porn300, Cumlouder, PornDroid passent
  PARTIEL → OK** : elles rendent un **MP4 direct** (`cdnst*.porn300.com/…mp4`,
  `mediacdnst.cumlouder.com/…mp4`, `cdnst.porndroids.com/…mp4`), vérifié
  `200 video/mp4` pour Porn300.
- **Re-mesures, pas correctifs** : avec la nouvelle garde du moteur désactivée,
  les trois fiches rendent le même flux (test fait, résultat consigné).
- Garde conservée pour le débit : une URL qui est déjà un fichier vidéo n'est
  plus téléchargée comme une page (87 Mo pour Porn300 sinon).
- Les 15 autres restent PARTIEL : Turnstile (`playmogo.com`), captcha
  d'animation (`aniworld`), sites payants sans flux public.
- Non-régression : 12/12 OK revérifiées après la modification du moteur.
- Tally v137 : OK 181 / PARTIEL 148 / CASSÉ 116 / BLOQUÉ 38.

## Note v138 (passe AC) — faux lecteurs (YouTube, partages, vignettes)

- Le ramassage comptait comme « lecteurs » : YouTube intégré (`youtube-nocookie.com`),
  boutons de partage Facebook/X/Instagram/TikTok/VK, et **adresses d'image cachées
  dans un paramètre** (`?bg=https%3A%2F%2F…jpg`).
- Effet : jav.guru 5 « lecteurs » → 0 (ses vignettes), documentaires 25 → 0.
  **Verdicts inchangés** — correctif de diagnostic et de trafic, pas de gain.
- Piste jav.guru décodée puis close : `window.cfg` (id + 3 attributs `data-*`) →
  concaténation **inversée puis hexadécimale** → code XFileSharing chez
  `maxstream.org` → « Video pages disabled » / « File is no longer available ».
- Non-régression : 6/6 OK revérifiées (AnimeKai 2 flux, Hdss 2 flux).
- Tally v138 inchangé : OK 181 / PARTIEL 148 / CASSÉ 116 / BLOQUÉ 38.

## Note v138 (passe AD) — ETAT-DES-LIEUX.md

- Nouveau document **engendré** `ETAT-DES-LIEUX.md` (`tools/etat_des_lieux.py`) :
  les 483 entrées avec leur verdict et le **motif relevé** par les sondes. Une ligne
  sans trace dit « motif non relevé » — aucune conclusion inventée.
- Répartition des 148 PARTIEL : 74 « aucun lecteur dans la page », 36 « lecteur sans
  flux sur le titre sonde », 21 « hébergeur hors pack / page sans lien », 4 « 403 »,
  4 « 404 », 1 catalogue vide, 1 Turnstile, 3 hébergeurs confiés au pack sans flux,
  4 re-mesures.
- `voe.sx` testé : **403** (902 o) sur `/e/<id>` avec Referer de fiche → aucune
  extraction possible hors navigateur. Constat consigné.
- Le document est livré aux trois endroits : `livraisons/ETAT-DES-LIEUX.md`,
  `extensions-milly-v138-tout/ETAT-DES-LIEUX.md`, `canal/docs/ETAT-DES-LIEUX.md`.

## Note v138 (passe AE) — LIMITES-APPLICATION.md

- Nouveau document `LIMITES-APPLICATION.md` : les cinq barrières du bac à sable,
  chacune avec sa preuve mesurée — pas de moteur JS de page, pas de
  `crypto.subtle`, pas de navigateur (captcha/Turnstile/Cloudflare), pas de
  session partagée, formats MP4/HLS seulement (DASH écarté, `body` en chaîne).
- Conséquence : 181 OK / 148 PARTIEL (dont 131 sans flux à donner) / 116 CASSÉ /
  38 BLOQUÉ. Aucun changement d'extension dans cette passe.
- Livré dans `livraisons/`, dans le paquet vidéo et dans `docs/` du canal.

## Note v139 (passe AF) — WatchNow/MyUpload + dossier « à faire »

- **WatchNow décodé** : `myupload.us/embed/<id>` → `watchnow*.space/embed/<id>` ;
  la page rendue contient le **jeton de session** (`eyJ2…`) ; le flux est
  `…/v/<id>/stream/hls/master.m3u8?t=<jeton>` (sans jeton : `403 Playback
  session required`). Extracteur **WatchNow** dans le pack **1.13.0** (48 serveurs).
- **Desisins : PARTIEL → OK, 1 flux HLS.** Banglaplex reste PARTIEL (abyssplayer).
- Nouveau dossier livré : **`a-faire-v139.zip`** — `A-FAIRE.md` (P1→P8),
  `a-faire.csv` (301 sources non-OK avec action/effort/gain), `ETAT-DES-LIEUX.md`,
  `LIMITES-APPLICATION.md`, `LISEZ-MOI.txt`.
- Tally v139 : OK 182 / PARTIEL 147 / CASSÉ 116 / BLOQUÉ 38.

## Note v140 (passe AG) — quatre défauts d'usage : épisodes, langue, séries, lenteur

- **Anime-Sama** : la fiche ne donne que des liens de saison ; les vrais numéros
  sont dans `window.__EPISODE_NUMBERS`, la disponibilité par lecteur dans
  `var eps1 … eps5`. One Piece : 26 « épisodes » (= 26 saisons, jouant tous
  l'épisode 1) → **336 épisodes** sur 4 saisons ; lecture 0 → 1-2 sources.
  Lecteurs et pages de saison désormais interrogés **en parallèle**
  (fiche 3 846 → 1 499 ms, lecture 9 956 → 3 867 ms).
- **Langue** : le moteur ne remplissait ni `audioLangs` ni `audioLang` — d'où
  « original » partout. `tagAudioLangs()` les déduit de `ep.data.lang` ou du
  titre. Anime-Sama et Fairy Tail → `["VOSTFR"]`, NekoSama → `["VOSTFR","VF"]`.
  VF : `animes-sama.fr` n'en sert pas (10 titres testés, seuls des `scan/vf`) —
  documenté, pas maquillé.
- **FrenchStream séries** : shim corrigé (5 saisons au lieu d'une) + nouvel
  extracteur **Moviez** (`api.moviez.ac` : page `player2` → `window.P2.t` →
  `POST /api/v2/stream` → `{hls, thumbs.vtt}`). Pack **1.14.0**, 49 serveurs.
  Épisodes lisibles : 7/8 → **8/8**, deux sources par épisode.
- **VostFree** : `resolveAll` faisait `Promise.all` et attendait l'hébergeur muet
  (sibnet 10 265 ms, code 0) — lecture **10 801 → 3 872 ms** à flux identique
  (borne 1 200/2 500/9 000 ms, test de causalité sur copie sans borne). La
  recherche utilise celle du site (`?do=search…`) : 0 → 2 cartes.
- **Frembed** : l'API rend `links[]` et des `linkN` vides → 0 flux sur toute la
  source. Lecture des deux formes, redirections en parallèle : 0 → **2 flux VF**.
- Verdicts : OK **178** / PARTIEL 148 / CASSÉ 120 / BLOQUÉ 37 ; `frembed` et
  `animoflix` OK, les baisses `adulttube…vegamovies` sont des hébergeurs morts,
  reproduites **à l'identique sans les correctifs** (`probe-ag-causalite-sans-borne.json`).
- Livraison : `source-passe-ag-v140.zip` (code + `MESURE.md` + `sonde.json`),
  `extensions-milly-v140-tout.zip`, `endlesssea-extensions-milly-v140.zip`.

## Note v141 (passe AH) — One Piece « par arc » + veille application 2.0.30

- **Les « saisons » d'Anime-Sama sont des sagas.** La fiche les nomme
  (« Saga 2 Alabasta [Episode 62 à 143] », « Kai - Saga 9 (Quatre Empereurs) »)
  et `window.__EPISODE_NUMBERS` repart de 1 dans chaque saga. On affiche donc le
  **nom de la saga** et les **numéros absolus** (`ep` relatif reste dans la
  charge utile pour signer le lecteur, `numero` sert à l'affichage).
  One Piece : 4 sagas nommées « Saison N » et 336 épisodes renumérotés → **26
  sagas nommées, 1 375 épisodes, numéros absolus** (« Épisode 62 », « Épisode
  901 »). 26 pages de saison en parallèle = **1,59 s** ; bornes 26 sagas /
  1 600 épisodes ; échéance 4,5 s par lecteur, Vidmoly résolu en parallèle.
- **Application : 2.0.30** (30/12 20:56) propage les paramètres signés des
  manifestes HLS maîtres aux variantes, clés et segments — ce dont dépendent les
  URL Anime-Sama (`?t=&s=&e=`), WatchNow et Uqload. **2.0.29** sonde les flux
  avec les vrais en-têtes (états extrait/vérifié), lit dès le premier candidat
  vérifié et affiche les tranches d'épisodes avec leurs vrais numéros. Le canal
  reste `apiVersion 1` / `minAppVersion 1` : aucune rupture.
- Canal **v141** validé (483 entrées, pack 1.14.0, `animesama 0.4.0`) ; verdicts
  inchangés (OK 178 / PARTIEL 148 / CASSÉ 120 / BLOQUÉ 37), `animesama`,
  `nekosama` et `coflix` re-sondées à la main : OK, 1 flux.

## Note v141b (passe AH) — la sonde de l'application appliquée au canal

- Outil : `node tools/debug_one.js --slug <s> --verifie` refait la requête de
  l'application (2.0.29) sur chaque lien — `#EXTM3U` ou type média attendu.
- Échantillon de 12 sources OK : **10 exactement conformes** (animesama 2/2,
  frenchstream 2/2, frembed 2/2, hdss 2/2, vostfree/nekosama/movix/cpasmieux/
  missav/beeg 1/1) ; **2 faux positifs de notre barème** : `coflix` (proxy
  `wp-json/coflix/v1/hls` → 403 `error code: 1005`) et `xalaflix`
  (`…mp4` qui rend 200 `text/html`). Ils passeront PARTIEL à la prochaine sonde.
- Création d'extension : la 2.0.29 **retire** trois charges à l'auteur (course au
  serveur le plus lent, faux liens présentés comme des flux, cache par réglages)
  et n'en ajoute qu'une : des liens qui survivent à une requête refaite avec les
  en-têtes de l'extension. 2.0.30 prend en charge la propagation des paramètres
  signés des manifestes HLS.

## Note v142 (passe AI) — le paquet ne contient que du vérifié

- `live_probe.js` rejoue chaque lien avec les en-têtes de l'extension
  (`Range: bytes=0-2047`, 8 s, 2 liens par source) : HLS `#EXTM3U`, type média,
  ou `206` binaire. Un 403/404/page HTML ne compte plus.
- Pièges corrigés avant de conclure : sans `Range`, un MP4 entier était
  téléchargé (processus tué par la mémoire) ; un `206` sans type déclaré
  (`aagmaal`) était un faux négatif.
- Barème : OK **134** / PARTIEL 188 / CASSÉ 124 / BLOQUÉ 37. 44 « OK » tombent —
  `coflix` (403 `error code: 1005`), `xalaflix` (200 `text/html` sur un `.mp4`),
  `123movies`/`1movies`/`18eu`/`4tube` (404), `animekai` (403).
- `extensions-milly-v142-tout.zip` = **133 extensions vérifiées + le pack** ;
  les 319 écartées sont listées avec motif dans `HORS-PAQUET-NON-VERIFIE.md` et
  restent publiées dans le canal (483 entrées, v142 validé).

## Note v143 (passe AJ) — cartes dans des conteneurs, et triage des sites

- **Bug moteur corrigé** : pour un sélecteur qui vise un conteneur (`li.thumb`,
  `div.item`), le pont HTML rendait un `href` valant l'URL de la page (idem `src`) ;
  la carte était rejetée et le catalogue affichait « 0 cartes ». Mesure sur
  `pornolaba` : `cardsFromSelectors` 0 → **25**. Propagé aux 468 scripts.
- **Triage des 160 non-OK** : 116 sites vivants, 27 protégés, 10 bloquent ce réseau,
  6 injoignables, 1 seul redirigé (`tirexo` → `tirexo.vin`). 123 des 124 CASSÉ
  échouaient au catalogue, jamais sur le flux.
- **Réparations mesurées** : `pornolaba` CASSÉ → **OK** (25 cartes, 1/1 flux),
  `plex`/`javhd`/`ixiporn` CASSÉ → PARTIEL. Balayage : 3 gains, 0 régression.
- Nouveaux outils : `triage_sites.js`, `rederive_selectors.js`, `apply_selectors.js`,
  `repair_sweep.py`, `jina_read.js` (diagnostic seulement, jamais de vérification).
- Barème v143 : **OK 135 / PARTIEL 191 / CASSÉ 120 / BLOQUÉ 37**.

## Note v144 (passe AK) — videoPath périmé, empreintes TLS, navigateur piloté

- **Troisième cause de catalogue vide** : `videoPath` périmé (`tabooporn` attendait
  `^/video/…`, le site sert `/videos/20015/titre/`). `repath_videopath.js` déduit le
  motif des liens réels : 11 sources corrigées, mesurées.
- **`card_debug.js`** : dit *pourquoi* 0 cartes (sélecteur, href, raison du rejet).
- **`tls_probe.py`** (curl_cffi 0.18) : sur 37 sources protégées, 2 seulement
  s'ouvrent à l'empreinte Chrome (`cosxplay`, `hdabla`) ; 32 restent fermées →
  challenge JS, pas TLS.
- **`render_probe.py`** (patchright + Chromium) : `coflix.re` 104 fiches,
  `anikage` 83, `tabooporn` 35 — catalogues dessinés côté client ; `anikage` a une
  API JSON accessible sans navigateur.
- Mesures : `pornolaba`, `tabooporn`, `piratexplay` **CASSÉ → OK** ; 11 sources
  CASSÉ → PARTIEL. Barème **OK 137 / PARTIEL 199 / CASSÉ 110 / BLOQUÉ 37**.
- `yt-dlp` installé, **pas encore intégré**.

## Note v144b (passe AL) — diagnostic des 199 PARTIEL

- Sur 199 PARTIEL : **155 ont un catalogue plein et zéro lien**, 44 ont des liens
  refusés (403/404 mesurés).
- `webview_probe.py` (Chromium mobile) : 13 liens rejoués → **1 seul lisible dans un
  vrai navigateur**. L'hypothèse « la WebView sauverait tout » est fausse ; les
  PARTIEL sont de vrais défauts.
- `linkgap_probe.js` : 41 fiches sur 155 exposent un lecteur ; 19 fiches sur 20
  rouvertes au navigateur n'émettent **aucune** requête média → l'extension ouvre une
  page qui n'héberge pas de vidéo (gabarit d'URL de fiche à corriger).
- Hôtes manquants dans le pack : longue traîne (3, 2, puis 1 source par hôte) —
  écrire des extracteurs n'est pas le levier prioritaire.
- `live_probe.js` conserve `sampleLinks` (liens testés rejouables). Canal v144 inchangé.

## Note v145 (passe AM) — barème re-sondé en entier

- Les **483 entrées** sont repassées à la sonde (4 tranches de 121, moteur v144) puis
  re-contrôle en `--concurrency 1` des verdicts qui bougeaient.
- Barème : **OK 134 / PARTIEL 206 / CASSÉ 106 / BLOQUÉ 37** (v144 : 137/199/110/37).
- 6 sorties des OK avec motif : `animexin` (Dailymotion sans flux), `bigporn`
  (403 + pixel gif), `oploverz` (200 text/html), `seriestreaming` (0 carte),
  `wookafr` (aucun lien), `eporner` (`fetch failed` → bridage probable, à re-mesurer).
  3 entrées : `onlyjerk`, `pornwatch`, `xnalgas`.
- Écarté, chiffres en main : « vérifier via la WebView » (1 lien sur 13 lisible) et
  « corriger l'URL de fiche en masse » (0 transformation déterministe sur 111 fiches).

## Note v146 (passe AO) — Referer imposé : quatrième cause

- `engine.js` posait `Referer`+`Origin` sur tous les liens ; `video.twimg.com`
  répond **200 sans Referer, 403 avec**. `pornmz` et `taboodaddy` passent en **OK**.
  `linkHeaders()` respecte désormais une liste d'hôtes + `SITE.noRefererHosts`.
- `link_variants.js` (nouveau) : 6 variantes d'en-têtes par lien → sur 67 liens
  refusés, 4 rendent du média, tous avec les en-têtes de l'extension.
- Barème v146 : **OK 135 / PARTIEL 201 / CASSÉ 109 / BLOQUÉ 38**. Les baisses sont
  motivées : `pornbimbo` 504, `idlix` 502, `animoflix` 0 carte,
  `allclassicporn` CAPTCHA — états de serveur, re-mesurés deux fois.
- Outils corrigés : `card_debug.js` (extensions importées, `{page}`), `a_faire.py`
  (URL diforme `http://:2082/...`).

## Note v147 (passe AP) — le runtime de l'application

Trois chemins de plus sont vérifiés à chaque publication :

| Chemin | Ce qu'il garantit |
|---|---|
| `tools/analyserUrl` (dans `engine.js`) | aucune dépendance à l'API `URL`, absente de QuickJS |
| `tools/test_runtime_quickjs.js` | les 483 scripts n'utilisent que les globals réellement fournis (`console`, `http`, `html`, `crypto`, `extractors`, `setting`, `atob`, `btoa`, `encodeUrl`, `decodeUrl`, `dom`) |
| `live_probe.js` par défaut | bac à sable fidèle ; `--legacy-sandbox` pour comparer avec les mesures d'avant v147 |

Règle qui en découle : **une mesure faite sous Node ne vaut que si la sonde
n'expose pas plus de globals que l'application.** Toute nouvelle source dont le
script appelle `new URL`, `Buffer`, `Intl`, `TextEncoder`/`TextDecoder` ou
`setTimeout` doit être considérée comme non vérifiée jusqu'à correction.

État : 14 scripts **officiels** restent en infraction (`setTimeout`) et sont
laissés tels quels — le correctif appartient à leur auteur, ou au préambule de
l'application (`livraisons/app-correctifs/CORRECTIF-SETTIMEOUT.md`).

## Note v148 (passe AQ) — un `fetch failed` n'est pas un verdict

La vérification de flux réessaie désormais les **pannes réseau** (`--retry`,
défaut 2, attente croissante) et jamais un 403/404, qui reste un verdict du site.
Motif : `eporner` et `bigporn` sortaient PARTIEL sur `fetch failed` alors que
leurs liens rendaient `206 video/mp4` mesuré à la main. Motif journalisé :
`erreur fetch failed (x2)`.

Pistes fermées par mesure, à ne pas rouvrir :

| Piste | Mesure | Verdict |
|---|---|---|
| En-têtes manquants sur les liens refusés | 6/69 liens rendent du média, tous avec les en-têtes de l'extension | fermée (v146) |
| Réécritures « mobiles » (hôte `m.`, `/mobile`, schéma inversé) | 24/118 gagnantes, mais l'URL **d'origine** rend `206 média` deux fois sur les 6 sources concernées | fermée (v148) |

## Note v149 (passe AR) — ce que la sonde doit fournir, exactement

Trois globals décident d'un verdict, et deux des trois n'étaient pas au courant
de leur propre définition :

| Global | Fourni par l'appli | Conséquence si absent de la sonde |
|---|---|---|
| `dom(html, base)` → `select/first/text/attr/absUrl` | `JsProviderEngine.kt:647` | Filemoon, SendVid, OkRu, MultiUp rendent `[]` : « pack muet » inventé |
| `html.select/selectFirst/text/attr` (+ `parse/selectDoc/…`) | même fichier, ligne ~495 | catalogues à 0 carte |
| `setTimeout` | **absent** (voir `CORRECTIF-SETTIMEOUT.md`) | 14 officiels en `ReferenceError` |

Règle de méthode qui en sort : **avant d'imputer un silence au site, vérifier que
la boîte à outils de la sonde est un sur-ensemble exact de celle de l'appli.**
Deux faux positifs d'analyse à ne pas refaire non plus : `.webm` attrape
`site.webmanifest`, et `preview.mp4` (aperçu au survol) n'est pas un flux.

## Note v150 (passe AS) — la configuration du lecteur est souvent dans la page

HiAnime a fourni le contre-exemple utile au « il faut une page rendue » : sa
page de visionnage n'a aucun `src`, et pourtant **tout est écrit** — dans
`data-hk-watch` pour le cadre, dans `f.src="…"` pour le lecteur, dans
`data-cfg` pour les sources du lecteur tiers. Trois formes, trois lectures :

| Forme rencontrée | Où | Ce qu'il faut lire |
|---|---|---|
| `data-hk-watch="{al,ep,lang,wf,mr}"` | page de visionnage HiAnime | calcul du cadre en base 36, sans JS |
| `f.src="https://anisrc.com/anilist/…"` | page `embed/scene` | `<iframe src>` **ou** affectation `.src=` dans un script |
| `<div id="vp" data-cfg="{…sources…}">` | page du lecteur | JSON en clair : `proxyUrl`, `paths[]`, sous-titres |

Règle : avant de classer une page en « lecteur_js » ou « api_appel », chercher
ces trois formes. Le classement v149 comptait 19 `lecteur_js` ; HiAnime y était
(à tort).

## Note v151 (passe AT) — une piste par langue, pas une langue par source

HiAnime déclare ses pistes dans `wf.l` (`sub`, `dub`, `hsub`) ; la v150 ne
servait que celle de la page. Règle générale qui en sort : quand une page
déclare une **table de pistes**, il faut produire un lien par piste et
l'étiqueter, sinon l'application ne peut pas proposer le choix — même quand le
flux existe et répond. Étiquettes utilisées : `sub`/`hsub` → `VOSTEN`,
`dub` → `EN` (clés de `AudioLanguageChoices`, comparaison insensible à la casse).

Piège d'outillage : `merge_probe.py --override a.json b.json` doit être passé
**sans guillemets** (sinon les deux chemins forment un seul motif et aucune
re-mesure n'est appliquée, ce qui gonfle le barème de 1 OK fantôme).

## Note v152 (passe AU) — la langue est une donnée du site, pas une déduction

Trois formes portent la langue, et chacune était perdue quelque part :

| Forme | Exemple | Où on la lisait | Ce qui a changé |
|---|---|---|---|
| clé de données | `episods:{vostfr:[…], vf:[…]}` | lue puis **fondue** | fusion par numéro d'épisode, une piste par lecteur |
| libellé de serveur | `label:"Vidmoly · VF"` | jetée | conservée, reprise dans `server` et `audioLang` |
| segment d'URL / requête | `/vf/`, `-vostfr-`, `?lang=vf` | jamais lue | `audioLangDuLien()` au moment de sortir les liens |

Règle de mesure : une piste n'est **prouvée** que par une adresse d'épisode ou
une clé de données ; un mot « VF » dans un menu ne prouve rien (faux positif
`voiranime`). Et `VO` reste la valeur **par défaut** : ce n'est pas une
affirmation sur le site.

## Note v153 (passe AV) — où chercher la langue, dans l'ordre

| Rang | Indice | Exemple | Portée |
|---|---|---|---|
| 1 | clé de données de l'épisode | `episods:{vostfr:[…], vf:[…]}`, `wf.l={sub,dub,hsub}` | la plus fiable : le site range ses pistes |
| 2 | **adresse du lecteur** (chemin + requête) | `megaplay.buzz/stream/mal/13331/1/sub` | nouvelle : `audioLangDeLecteur()` |
| 3 | libellé de serveur | `label:"Vidmoly · VF"` | Coflix et clones |
| 4 | segment d'URL du flux / referer | `/vf/`, `-vostfr-`, `?lang=vf` | dernier recours |
| — | nom d'hôte | `dubbed.xyz` | **jamais** : faux positifs |

Une piste non prouvée n'est pas inventée : `desisins` et `rarefilmm` restent
sans étiquette parce que rien dans leur page ne la déclare.

## Note v154 (passe AW) — un flux peut se cacher derrière une adresse sans extension

`play.crawl.team/vlxx/video/<id>?format=play&t=<ts>` **est** la playlist HLS :
elle rend `#EXTM3U`. Règle : après avoir trouvé une « source » de lecteur
(`file:`, `src:`, `sources:`), on la **demande** et on regarde l'en-tête — ne
jamais conclure « pas un flux » parce que l'adresse ne finit pas par `.m3u8`.

Corollaire inverse : une adresse qui contient encore un **motif**
(`{video_id}`) n'est pas une adresse. On la résout avec l'identifiant de la
fiche, ou on l'écarte — la demander telle quelle ne peut rien rendre.

## Note v155 (passe AX) — ce qui peut être « lecteur » et ce qui ne peut pas

Un candidat-lecteur est écarté s'il est :

1. **la page elle-même** (ancre et barre finale ignorées) — sinon la fiche se
   télécharge elle-même et rend 0 flux (30 sources dans ce cas) ;
2. **une adresse encore à trous** (`{video_id}`) — on la résout avec
   l'identifiant de la fiche, ou on l'écarte (passe AW) ;
3. **un fichier vidéo** — auquel cas ce n'est pas un lecteur mais le flux
   (traité directement).

Inversement, une source de lecteur **sans extension** peut être le flux :
on la demande et on regarde l'en-tête (`#EXTM3U`) avant de conclure.
