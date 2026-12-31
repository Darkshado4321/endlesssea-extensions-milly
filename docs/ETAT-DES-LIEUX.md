# État des lieux — les 483 entrées, verdict et motif

Document **engendré** par `work/milly/tools/etat_des_lieux.py` à partir de
`audit/verification-live.json` (le verdict) et de `audit/probe-*.json` (les
journaux de sonde). Rien n'est déduit sans trace : quand le motif n'est pas
dans les journaux, la ligne le dit.

Mesure du **2026-12-30**, canal **v146**, pack **1.14.0** (49 serveurs), **flux vérifiés**.

## Vue d'ensemble

| Verdict | Entrées | Ce que ça veut dire |
|---|---:|---|
| **OK** | 141 | catalogue + fiche + **flux mesuré** |
| **PARTIEL** | 237 | lisible (catalogue, recherche, fiche) mais **aucun flux** au moment de la sonde |
| **CASSÉ** | 67 | même le catalogue ne se lit plus |
| **BLOQUÉ** | 38 | accès refusé (géo, captcha, compte) |

## Par type de contenu (toutes entrées)

| Type déclaré | Entrées |
|---|---:|
| MOVIE | 337 |
| ANIME | 128 |
| SERIES | 7 |
| MOVIE / SERIES | 4 |
| MOVIE / SERIES / ANIME | 3 |
| ANIME / SERIES | 2 |
| ? | 1 |
| ANIME / MOVIE / SERIES | 1 |

## Les PARTIEL, par cause

| Cause | Sources |
|---|---:|
| aucun lecteur dans la page | 81 |
| hébergeur hors pack, ou page sans lien exploitable | 42 |
| catalogue vide | 24 |
| liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | 14 |
| liens non vérifiés (HTTP 404 text/html) | 12 |
| accès refusé (403) | 9 |
| liens non vérifiés (HTTP 403 text/html) | 8 |
| page introuvable (404) | 7 |
| lecteur absent ou sans flux sur le titre sonde | 6 |
| origine muette (522) | 6 |
| liens non vérifiés (HTTP 200 text/html) | 5 |
| liens non vérifiés (HTTP 403 text/html | HTTP 403 text/html) | 4 |
| liens non vérifiés (HTTP 200 text/html | HTTP 200 text/html) | 3 |
| liens non vérifiés (HTTP 200 text/html | HTTP 523 text/html) | 1 |
| hébergeurs confiés au pack (Dailymotion) sans flux rendu | 1 |
| hébergeurs confiés au pack (AnsEmbed, Uqload, Smoothpre) sans flux rendu | 1 |
| hébergeurs confiés au pack (Vidmoly) sans flux rendu | 1 |
| liens non vérifiés (HTTP 403 text/plain) | 1 |
| hébergeurs confiés au pack (Vidara, Uqload) sans flux rendu | 1 |
| hébergeurs confiés au pack (Vidzy, Uqload) sans flux rendu | 1 |
| hébergeurs confiés au pack (Frembed) sans flux rendu | 1 |
| liens non vérifiés (HTTP 404 application/xml) | 1 |
| liens non vérifiés (erreur fetch failed (x2) | erreur fetch failed (x2)) | 1 |
| hébergeurs confiés au pack (EmbedOrigin) sans flux rendu | 1 |
| liens non vérifiés (HTTP 410 text/html | HTTP 410 text/html) | 1 |
| hébergeurs confiés au pack (Voe) sans flux rendu | 1 |
| liens non vérifiés (HTTP 474 text/html | HTTP 474 text/html) | 1 |
| hébergeurs confiés au pack (DoodStream) sans flux rendu | 1 |
| hébergeurs confiés au pack (Sibnet, Uqload, MyVi) sans flux rendu | 1 |

## Les PARTIEL, une par une

| Extension | slug | flux | motif relevé | hors périmètre image |
|---|---|---:|---|---|
| 123Movies | `123movies` | 0 | aucun lecteur dans la page | — |
| 18EU | `18eu` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| 1Movies | `1movies` | 0 | aucun lecteur dans la page | — |
| 1Waves | `1waves` | 0 | aucun lecteur dans la page | — |
| 4Tube | `4tube` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| 7digital | `7digital` | 0 | aucun lecteur dans la page | — |
| ABC | `abc` | 2 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| ADKami | `adkami` | 0 | aucun lecteur dans la page | — |
| ADN | `adn` | 0 | aucun lecteur dans la page | — |
| Aki | `aki` | 0 | aucun lecteur dans la page | — |
| AllClassicPorn | `allclassicporn` | 1 | liens non vérifiés (HTTP 403 text/html) | — |
| AllMovieLand | `allmovieland` | 0 | catalogue vide | — |
| Anichi | `anichi` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Anikage | `anikage` | 0 | catalogue vide | — |
| AniKoto | `anikoto` | 0 | aucun lecteur dans la page | — |
| AnimeAV1 | `animeav1` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| AnimeCloud | `animecloud` | 0 | catalogue vide | — |
| AnimeDekho | `animedekho` | 0 | accès refusé (403) | — |
| AnimeFreak | `animefreak` | 0 | aucun lecteur dans la page | — |
| AnimeHeaven | `animeheaven` | 0 | aucun lecteur dans la page | — |
| AnimeIdHentai | `animeidhentai` | 1 | liens non vérifiés (HTTP 403 text/html) | — |
| AnimeJoy | `animejoy` | 0 | lecteur absent ou sans flux sur le titre sonde | — |
| AnimeKai | `animekai` | 2 | liens non vérifiés (HTTP 403 text/html | HTTP 403 text/html) | — |
| Animekhor | `animekhor` | 0 | aucun lecteur dans la page | — |
| Animeko | `animeko` | 0 | origine muette (522) | — |
| AnimeLab | `animelab` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| AnimeNoSub | `animenosub` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| AnimePahe | `animepahe` | 1 | liens non vérifiés (HTTP 403 text/html) | — |
| AnimePlay | `animeplay` | 4 | liens non vérifiés (HTTP 200 text/html | HTTP 523 text/html) | — |
| Animesalt | `animesalt` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| AnimeStars | `animestars` | 0 | aucun lecteur dans la page | — |
| AnimeSuge | `animesuge` | 1 | liens non vérifiés (HTTP 403 text/html) | — |
| AnimeVost | `animevost` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| AnimeVostFR | `animevostfr` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| AnimeWorld | `animeworld` | 0 | aucun lecteur dans la page | — |
| Animexin | `animexin` | 0 | hébergeurs confiés au pack (Dailymotion) sans flux rendu | — |
| AnimoFlix | `animoflix` | 0 | hébergeurs confiés au pack (AnsEmbed, Uqload, Smoothpre) sans flux rendu | — |
| AniPm | `anipm` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Anirex | `anirex` | 0 | aucun lecteur dans la page | — |
| AniSnatch | `anisnatch` | 2 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| AniWatch | `aniwatch` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| AniWaves | `aniwaves` | 0 | aucun lecteur dans la page | — |
| Aniworld | `aniworld` | 0 | hébergeurs confiés au pack (Vidmoly) sans flux rendu | — |
| AnySex | `anysex` | 6 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| Asianpinay | `asianpinay` | 11 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| AsuraScans | `asurascans` | 0 | aucun lecteur dans la page | oui |
| Audius | `audius` | 0 | catalogue vide | — |
| AZMovies | `azmovies` | 0 | accès refusé (403) | — |
| BanglaPlex | `banglaplex` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Bflix | `bflix` | 0 | aucun lecteur dans la page | — |
| Brazzers | `brazzers` | 14 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| BrazzPW | `brazzpw` | 1 | liens non vérifiés (HTTP 200 text/html) | — |
| Chikianimation | `chikianimation` | 1 | liens non vérifiés (HTTP 200 text/html) | — |
| Cineb | `cineb` | 0 | aucun lecteur dans la page | — |
| Cinefreak | `cinefreak` | 0 | aucun lecteur dans la page | — |
| CinemaFlix | `cinemaflix` | 0 | aucun lecteur dans la page | — |
| CineMaterial | `cinematerial` | 0 | lecteur absent ou sans flux sur le titre sonde | — |
| Cinetimes | `cinetimes` | 0 | catalogue vide | — |
| Coflix | `coflix` | 0 | accès refusé (403) | — |
| Comizy | `comizy` | 0 | catalogue vide | oui |
| DaddyLive | `daddylive` | 1 | liens non vérifiés (HTTP 403 text/plain) | — |
| Divicast | `divicast` | 0 | catalogue vide | — |
| DocumentaryArea | `documentaryarea` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| DocumentaryHeaven | `documentaryheaven` | 0 | aucun lecteur dans la page | — |
| DocumentaryNet | `documentarynet` | 0 | aucun lecteur dans la page | — |
| DocumentaryStorm | `documentarystorm` | 0 | catalogue vide | — |
| DocumentaryWorld | `documentaryworld` | 0 | accès refusé (403) | — |
| Donghuastream | `donghuastream` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Dorcel | `dorcel` | 0 | lecteur absent ou sans flux sur le titre sonde | — |
| DudeFilms | `dudefilms` | 0 | aucun lecteur dans la page | — |
| E-Hentai | `ehentai` | 0 | hébergeur hors pack, ou page sans lien exploitable | oui |
| EvilAngel | `evilangel` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| FamilyPorn | `familyporn` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| FilmsForAction | `filmsforaction` | 0 | aucun lecteur dans la page | — |
| FilmStreaming | `filmstreaming` | 0 | aucun lecteur dans la page | — |
| FlameComics | `flamecomics` | 0 | aucun lecteur dans la page | oui |
| Fmovies | `fmovies` | 0 | aucun lecteur dans la page | — |
| FourKHDHub | `fourkhdhub` | 0 | aucun lecteur dans la page | — |
| FreeDocumentaryVault | `freedocumentaryvault` | 0 | aucun lecteur dans la page | — |
| Free Music Archive | `freemusicarchive` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| FreePornSex | `freepornsex` | 0 | aucun lecteur dans la page | — |
| FreePornVideos | `freepornvideos` | 5 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| FreeTube18 | `freetube18` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| Frembed | `frembed` | 0 | hébergeurs confiés au pack (Vidara, Uqload) sans flux rendu | — |
| French-Stream | `frenchstream` | 0 | hébergeurs confiés au pack (Vidzy, Uqload) sans flux rendu | — |
| FSOnline | `fsonline` | 0 | catalogue vide | — |
| FullHDFilmizlesene | `fullhdfilmizlesene` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Goojara | `goojara` | 0 | aucun lecteur dans la page | — |
| Gotaku | `gotaku` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| GoWatch | `gowatch` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Happy2hub | `happy2hub` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| HClips | `hclips` | 10 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| HDhub4u | `hdhub4u` | 0 | aucun lecteur dans la page | — |
| HDSS (French-Stream) | `hdss` | 0 | hébergeurs confiés au pack (Frembed) sans flux rendu | — |
| HDToday | `hdtoday` | 0 | catalogue vide | — |
| HentaiBee | `hentaibee` | 0 | page introuvable (404) | — |
| HentaiDude | `hentaidude` | 1 | liens non vérifiés (HTTP 200 text/html) | — |
| HentaiHaven | `hentaihaven` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| HentaiHub | `hentaihub` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| HentaiKing | `hentaiking` | 1 | liens non vérifiés (HTTP 403 text/html) | — |
| HentaiMama | `hentaimama` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| HentaiNest | `hentainest` | 0 | aucun lecteur dans la page | — |
| HentaiNexus | `hentainexus` | 0 | aucun lecteur dans la page | — |
| HentaiOcean | `hentaiocean` | 0 | aucun lecteur dans la page | — |
| HentaiRead | `hentairead` | 0 | aucun lecteur dans la page | — |
| HentaiSun | `hentaisun` | 0 | aucun lecteur dans la page | — |
| HentaiTube | `hentaitube` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| HentaiWave | `hentaiwave` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Hindmoviez | `hindmoviez` | 0 | aucun lecteur dans la page | — |
| Horny69 | `horny69` | 0 | accès refusé (403) | — |
| Hotmovs | `hotmovs` | 12 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| HStream | `hstream` | 0 | origine muette (522) | — |
| Hurawatch | `hurawatch` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Hustler | `hustler` | 0 | aucun lecteur dans la page | — |
| Idlix | `idlix` | 0 | catalogue vide | — |
| IVI | `ivi` | 0 | lecteur absent ou sans flux sur le titre sonde | — |
| ixiporn | `ixiporn` | 1 | liens non vérifiés (HTTP 403 text/html) | — |
| JavGuru | `javguru` | 0 | aucun lecteur dans la page | — |
| JAVHd | `javhd` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| JavMost | `javmost` | 0 | origine muette (522) | — |
| JulesJordan | `julesjordan` | 0 | aucun lecteur dans la page | — |
| JustWatch | `justwatch` | 1 | liens non vérifiés (HTTP 404 application/xml) | — |
| Kanopy | `kanopy` | 0 | catalogue vide | — |
| KissAnime | `kissanime` | 0 | aucun lecteur dans la page | — |
| KissAsian | `kissasian` | 0 | page introuvable (404) | — |
| Kitsu | `kitsu` | 0 | catalogue vide | oui |
| Koreaye | `koreaye` | 0 | aucun lecteur dans la page | — |
| KRX18 | `krx18` | 0 | catalogue vide | — |
| Latanime | `latanime` | 0 | aucun lecteur dans la page | — |
| LatestPornVideo | `latestpornvideo` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| LiveTV | `livetv` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| M6+ | `m6plus` | 2 | liens non vérifiés (erreur fetch failed (x2) | erreur fetch failed (x2)) | — |
| Ma Playlist TV | `ma-playlist-tv` | 0 | page introuvable (404) | — |
| MangaBat | `mangabat` | 0 | hébergeur hors pack, ou page sans lien exploitable | oui |
| MangaBox | `mangabox` | 0 | aucun lecteur dans la page | oui |
| MangaFire | `mangafire` | 0 | catalogue vide | oui |
| MangaFox | `mangafox` | 0 | origine muette (522) | oui |
| MangaGo | `mangago` | 0 | aucun lecteur dans la page | oui |
| MangaHere | `mangahere` | 0 | origine muette (522) | oui |
| MangaHill | `mangahill` | 0 | aucun lecteur dans la page | oui |
| MangaKalot | `mangakalot` | 0 | aucun lecteur dans la page | oui |
| MangaKawaii | `mangakawaii` | 0 | hébergeur hors pack, ou page sans lien exploitable | oui |
| MangaPlus | `mangaplus` | 0 | catalogue vide | oui |
| MangaTop | `mangatop` | 0 | aucun lecteur dans la page | oui |
| MangaTown | `mangatown` | 0 | origine muette (522) | oui |
| Max | `maxporn` | 3 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| Megakino | `megakino` | 10 | liens non vérifiés (HTTP 403 text/html | HTTP 403 text/html) | — |
| Megashare | `megashare` | 0 | aucun lecteur dans la page | — |
| Mmsvibex | `mmsvibex` | 0 | aucun lecteur dans la page | — |
| Moiflix | `moiflix` | 0 | catalogue vide | — |
| Molotov | `molotov` | 0 | aucun lecteur dans la page | — |
| Motchill | `motchill` | 0 | aucun lecteur dans la page | — |
| Movies2Watch | `movies2watch` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| MoviesDrive | `moviesdrive` | 0 | aucun lecteur dans la page | — |
| MoviesJoy | `moviesjoy` | 0 | catalogue vide | — |
| MovieWeb | `movieweb` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Movix | `movix` | 0 | hébergeurs confiés au pack (EmbedOrigin) sans flux rendu | — |
| MultiMovies | `multimovies` | 0 | aucun lecteur dans la page | — |
| MusicBrainz | `musicbrainz` | 0 | aucun lecteur dans la page | — |
| MyAnimeList | `myanimelist` | 0 | hébergeur hors pack, ou page sans lien exploitable | oui |
| MyAsianTV | `myasiantv` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| NetFapX | `netfapx` | 0 | aucun lecteur dans la page | — |
| NetPorn | `netporn` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Nkiri | `nkiri` | 0 | aucun lecteur dans la page | — |
| Nyaa | `nyaa` | 0 | page introuvable (404) | — |
| ObejrzyjTo | `obejrzyjto` | 0 | catalogue vide | — |
| Oneplay | `oneplay` | 0 | aucun lecteur dans la page | — |
| OnlyPorn | `onlyporn` | 0 | lecteur absent ou sans flux sur le titre sonde | — |
| OnScreens | `onscreens` | 1 | liens non vérifiés (HTTP 200 text/html) | — |
| Oploverz | `oploverz` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| OppaiStream | `oppaistream` | 0 | page introuvable (404) | — |
| Otakutsu | `otakutsu` | 0 | aucun lecteur dans la page | — |
| Papadustream | `papadustream` | 0 | page introuvable (404) | — |
| PelisPlus | `pelisplus` | 0 | page introuvable (404) | — |
| Pencurimovie | `pencurimovie` | 0 | aucun lecteur dans la page | — |
| Penthouse | `penthouse` | 0 | aucun lecteur dans la page | — |
| PerfectGirls | `perfectgirls` | 6 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| PerfectGonzo | `perfectgonzo` | 0 | aucun lecteur dans la page | — |
| PhimMoi | `phimmoi` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| Pimpbunny | `pimpbunny` | 5 | liens non vérifiés (HTTP 403 text/html | HTTP 403 text/html) | — |
| Pinkueiga | `pinkueiga` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| Piratexplay | `piratexplay` | 1 | liens non vérifiés (HTTP 403 text/html) | — |
| Plex | `plex` | 0 | catalogue vide | — |
| Pluto TV | `plutotv` | 0 | aucun lecteur dans la page | — |
| Porneec | `porneec` | 1 | liens non vérifiés (HTTP 403 text/html) | — |
| PornGo | `porngo` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| Porngrey | `porngrey` | 7 | liens non vérifiés (HTTP 200 text/html | HTTP 200 text/html) | — |
| PornHat | `pornhat` | 6 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| PornHD3x | `pornhd3x` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| Pornhub | `pornhub` | 21 | liens non vérifiés (HTTP 403 text/html | HTTP 403 text/html) | — |
| PornL | `pornl` | 12 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| PornoKino | `pornokino` | 0 | aucun lecteur dans la page | — |
| PornoLand | `pornoland` | 8 | liens non vérifiés (HTTP 410 text/html | HTTP 410 text/html) | — |
| PornTop | `porntop` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| PrimeWire | `primewire` | 0 | aucun lecteur dans la page | — |
| Private | `private` | 0 | aucun lecteur dans la page | — |
| Putlockers | `putlockers` | 0 | lecteur absent ou sans flux sur le titre sonde | — |
| Qobuz | `qobuz` | 0 | aucun lecteur dans la page | — |
| Reanime | `reanime` | 0 | catalogue vide | — |
| Rezka | `rezka` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| RoshyTv | `roshytv` | 3 | liens non vérifiés (HTTP 200 text/html | HTTP 200 text/html) | — |
| RouVideo | `rouvideo` | 0 | aucun lecteur dans la page | — |
| SadisFlix | `sadisflix` | 0 | catalogue vide | — |
| ScanVF | `scanvf` | 0 | aucun lecteur dans la page | oui |
| Sex3 | `sex3` | 0 | accès refusé (403) | — |
| Sexfilm | `sexfilm` | 0 | hébergeurs confiés au pack (Voe) sans flux rendu | — |
| SexTB | `sextb` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| SexTv | `sextv` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| SoundCloud | `soundcloud` | 0 | aucun lecteur dans la page | — |
| Spicevids | `spicevids` | 3 | liens non vérifiés (HTTP 474 text/html | HTTP 474 text/html) | — |
| SportStream | `sportstream` | 0 | aucun lecteur dans la page | — |
| Spotify | `spotify` | 0 | aucun lecteur dans la page | — |
| Sxyprn | `sxyprn` | 0 | hébergeurs confiés au pack (DoodStream) sans flux rendu | — |
| TheFlixer | `theflixer` | 0 | aucun lecteur dans la page | — |
| ThePornBang | `thepornbang` | 4 | liens non vérifiés (HTTP 200 text/html | HTTP 200 text/html) | — |
| TopCartoons | `topcartoons` | 0 | aucun lecteur dans la page | — |
| TopDocumentaryFilms | `topdocumentaryfilms` | 0 | aucun lecteur dans la page | — |
| TotalSportek | `totalsportek` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| TubeGalore | `tubegalore` | 3 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| TubePornClassic | `tubepornclassic` | 0 | catalogue vide | — |
| TV5MondePlus | `tv5mondeplus` | 0 | accès refusé (403) | — |
| Txxx | `txxx` | 2 | liens non vérifiés (HTTP 404 text/html | HTTP 404 text/html) | — |
| VegaMovies | `vegamovies` | 0 | aucun lecteur dans la page | — |
| VoirFilm | `voirfilm` | 0 | accès refusé (403) | — |
| VostFree | `vostfree` | 0 | hébergeurs confiés au pack (Sibnet, Uqload, MyVi) sans flux rendu | — |
| WatchHentai | `watchhentai` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| WeebCentral | `weebcentral` | 0 | catalogue vide | oui |
| Wiflix | `wiflix` | 0 | aucun lecteur dans la page | — |
| WookaFR | `wookafr` | 0 | hébergeur hors pack, ou page sans lien exploitable | — |
| XalaFlix (Purstream) | `xalaflix` | 1 | liens non vérifiés (HTTP 200 text/html) | — |
| XFantazy | `xfantazy` | 0 | aucun lecteur dans la page | — |
| Xmaza | `xmaza` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| XRares | `xrares` | 0 | accès refusé (403) | — |
| YesMovies | `yesmovies` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| YMaal | `ymaal` | 0 | aucun lecteur dans la page | — |
| Youperv | `youperv` | 1 | liens non vérifiés (HTTP 404 text/html) | — |
| YTS | `yts` | 0 | aucun lecteur dans la page | — |

## Les CASSÉ (67)

| Extension | slug | motif relevé |
|---|---|---|
| Aflamk1 | `aflamk1` | catalogue vide |
| AniLight | `anilight` | catalogue vide |
| AnimeBinge | `animebinge` | catalogue vide |
| Animedubhindi | `animedubhindi` | origine muette (522) |
| AnimeFLV | `animeflv` | origine muette (522) |
| AnimeFox | `animefox` | origine muette (522) |
| AnimeNova | `animenova` | aucun lecteur dans la page |
| AnimesUltra | `animesultra` | catalogue vide |
| AnimeWave | `animewave` | catalogue vide |
| AniStream | `anistream` | catalogue vide |
| Bandcamp | `bandcamp` | catalogue vide |
| BapPhim | `bapphim` | catalogue vide |
| Brokestraightboys | `brokestraightboys` | catalogue vide |
| Cineby | `cineby` | catalogue vide |
| CineStream | `cinestream` | catalogue vide |
| CineZone | `cinezone` | catalogue vide |
| CpasMieux | `cpasmieux` | catalogue vide |
| Desicinemas | `desicinemas` | catalogue vide |
| DocumentaryTube | `documentarytube` | page introuvable (404) |
| Domgrav | `domgrav` | page introuvable (404) |
| DramaCool | `dramacool` | aucun lecteur dans la page |
| Dulo | `dulo` | catalogue vide |
| eFilm | `efilm` | catalogue vide |
| Empire Streaming | `empirestreaming` | catalogue vide |
| Pack extracteurs (canal Milly) | `extractors-pack-milly` | motif non relevé dans les journaux |
| Fapality | `fapality` | catalogue vide |
| Fivemovierulz | `fivemovierulz` | catalogue vide |
| Flemmix | `flemmix` | catalogue vide |
| FMovies24 | `fmovies24` | catalogue vide |
| FMTeam | `fmteam` | catalogue vide |
| GDrivePlayer | `gdriveplayer` | catalogue vide |
| Hdmovie2 | `hdmovie2` | catalogue vide |
| HentaiCloud | `hentaicloud` | accès refusé (403) |
| HentaiMouse | `hentaimouse` | catalogue vide |
| HentaiTV | `hentaitv` | catalogue vide |
| Hitomi | `hitomi` | catalogue vide |
| Jamendo | `jamendo` | catalogue vide |
| Javseen | `javseen` | page introuvable (404) |
| KickAssAnime | `kickassanime` | catalogue vide |
| Last.fm | `lastfm` | catalogue vide |
| LookMovie | `lookmovie` | catalogue vide |
| MangaGoat | `mangagoat` | catalogue vide |
| MangaOwl | `mangaowl` | page introuvable (404) |
| MuiFlix | `muiflix` | catalogue vide |
| MyFlixerz | `myflixerz` | catalogue vide |
| NubileFilms | `nubilefilms` | catalogue vide |
| NudeVista | `nudevista` | catalogue vide |
| Ok.ru | `okru` | catalogue vide |
| OnePace | `onepace` | catalogue vide |
| Paradisehill | `paradisehill` | page introuvable (404) |
| Playboy | `playboy` | catalogue vide |
| PlayVids | `playvids` | catalogue vide |
| Pornken | `pornken` | catalogue vide |
| PornoTube | `pornotube` | catalogue vide |
| PornTube | `porntube` | catalogue vide |
| Purstream | `purstream` | catalogue vide |
| Rakuten TV | `rakutentv` | catalogue vide |
| RetroCrush | `retrocrush` | catalogue vide |
| Rusporn | `rusporn` | catalogue vide |
| ScanManga | `scanmanga` | catalogue vide |
| Senpai Stream | `senpaistream` | catalogue vide |
| ShesFreaky | `shesfreaky` | catalogue vide |
| SubsPlease | `subsplease` | catalogue vide |
| Tirexo | `tirexo` | catalogue vide |
| Toonstream | `toonstream` | page introuvable (404) |
| Wicked | `wicked` | catalogue vide |
| ZoneTelechargement | `zonetelechargement` | catalogue vide |

## Les BLOQUÉ (38)

| Extension | slug | motif relevé |
|---|---|---|
| Allpornstream | `allpornstream` | accès refusé (403) |
| AnimeOnsen | `animeonsen` | accès refusé (403) |
| CamwhoresBay | `camwhoresbay` | accès refusé (403) |
| CosXPlay | `cosxplay` | accès refusé (403) |
| Discogs | `discogs` | accès refusé (403) |
| Fapix | `fapix` | accès refusé (403) |
| FlixTor | `flixtor` | accès refusé (403) |
| Gomovies | `gomovies` | accès refusé (403) |
| Hahomoe | `hahomoe` | accès refusé (403) |
| HanimeTV | `hanimetv` | accès refusé (403) |
| HdAbla | `hdabla` | accès refusé (403) |
| HDS Streaming | `hdsstreaming` | accès refusé (403) |
| HQCollect | `hqcollect` | accès refusé (403) |
| HQPorner | `hqporner` | accès refusé (403) |
| JavSB | `javsb` | accès refusé (403) |
| Kisskh | `kisskh` | accès refusé (403) |
| LayarKaca | `layarkaca` | accès refusé (403) |
| LelManga | `lelmanga` | accès refusé (403) |
| MangaDex | `mangadex` | accès refusé (403) |
| MangaPark | `mangapark` | accès refusé (403) |
| MangaStream | `mangastream` | accès refusé (403) |
| Movies123 | `movies123` | accès refusé (403) |
| MyFlixer | `myflixer` | accès refusé (403) |
| NaughtyAmerica | `naughtyamerica` | accès refusé (403) |
| NHentai | `nhentai` | accès refusé (403) |
| PerverZija | `perverzija` | accès refusé (403) |
| Porn36 | `porn36` | accès refusé (403) |
| Pornhoarder | `pornhoarder` | accès refusé (403) |
| Porntrex | `porntrex` | accès refusé (403) |
| RoPhim | `rophim` | motif non relevé dans les journaux |
| SexKing | `sexking` | accès refusé (403) |
| SpankBang | `spankbang` | accès refusé (403) |
| SupJav | `supjav` | accès refusé (403) |
| Tidal | `tidal` | accès refusé (403) |
| Topstreamfilm | `topstreamfilm` | accès refusé (403) |
| UncutMaza | `uncutmaza` | accès refusé (403) |
| Whoreshub | `whoreshub` | accès refusé (403) |
| YPorn | `yporn` | accès refusé (403) |

## Les OK (141)

Elles ont rendu **au moins un flux** à la dernière mesure.

| Extension | slug | flux |
|---|---|---:|
| Aagmaal | `aagmaal` | 1 |
| AdultTube | `adulttube` | 1 |
| Al4a | `al4a` | 4 |
| AnimeGG | `animegg` | 2 |
| Anime-Sama | `animesama` | 1 |
| BadTv | `badtv` | 1 |
| BangBros | `bangbros` | 12 |
| Beeg | `beeg` | 1 |
| BigPorn | `bigporn` | 3 |
| BlogDePelis | `blogdepelis` | 1 |
| CornHub | `cornhub` | 1 |
| Cumlouder | `cumlouder` | 1 |
| DaftSex | `daftsex` | 12 |
| Desihub | `desihub` | 2 |
| Desisins | `desisins` | 1 |
| DigitalPlayground | `digitalplayground` | 4 |
| DirtyShip | `dirtyship` | 1 |
| Doeda | `doeda` | 1 |
| DrTuber | `drtuber` | 12 |
| EffedUpMovies | `effedupmovies` | 1 |
| EFukt | `efukt` | 1 |
| ePawg | `epawg` | 4 |
| EPorner | `eporner` | 5 |
| EroticMV | `eroticmv` | 1 |
| EroticTube | `erotictube` | 12 |
| Evooli | `evooli` | 1 |
| FapGoat | `fapgoat` | 15 |
| Freeporno | `freeporno` | 1 |
| FreeUsePorn | `freeuseporn` | 7 |
| FreeVideo | `freevideo` | 10 |
| FullPorner | `fullporner` | 3 |
| Fulltube | `fulltube` | 12 |
| FXPrnHD | `fxprnhd` | 5 |
| Fyptt | `fyptt` | 1 |
| GFsVids | `gfsvids` | 1 |
| HD21 | `hd21` | 8 |
| HD-EasyPorn | `hdeasyporn` | 5 |
| HeavyR | `heavyr` | 5 |
| Hellporno | `hellporno` | 3 |
| HentaiBear | `hentaibear` | 9 |
| HentaiCity | `hentaicity` | 3 |
| HentaiFox | `hentaifox` | 1 |
| HentaiLand | `hentailand` | 1 |
| HentaiMoon | `hentaimoon` | 9 |
| HentaiPlay | `hentaiplay` | 1 |
| HentaiPro | `hentaipro` | 4 |
| HentaiStream | `hentaistream` | 4 |
| HentaiVideo | `hentaivideo` | 1 |
| Hentai VostFR | `hentaivostfr` | 1 |
| HentaiWorld | `hentaiworld` | 2 |
| HiAnime | `hianime` | 4 |
| HiWebXSeries | `hiwebxseries` | 2 |
| HobyBuchanon | `hobybuchanon` | 2 |
| Iceporn | `iceporn` | 12 |
| InternetChicks | `internetchicks` | 2 |
| Javtiful | `javtiful` | 1 |
| Javx | `javx` | 3 |
| JizzBunker | `jizzbunker` | 3 |
| Kalite18 | `kalite18` | 4 |
| KinkySpa | `kinkyspa` | 4 |
| Kopeda | `kopeda` | 1 |
| KoreanPornMovie | `koreanpornmovie` | 2 |
| LetMeJerk | `letmejerk` | 2 |
| Maheir | `maheir` | 1 |
| Mangoporn | `mangoporn` | 3 |
| MegaTube | `megatube` | 12 |
| MilfNut | `milfnut` | 1 |
| MissAV | `missav` | 1 |
| Mofos | `mofos` | 8 |
| MovieBox | `moviebox` | 1 |
| NekoSama | `nekosama` | 4 |
| NoodleMagazine | `noodlemagazine` | 12 |
| Notmik | `notmik` | 1 |
| Onlyjerk | `onlyjerk` | 1 |
| Papystreaming | `papystreaming` | 1 |
| Pinoymoviepedia | `pinoymoviepedia` | 1 |
| PMVHaven | `pmvhaven` | 2 |
| Porn00 | `porn00` | 5 |
| Porn300 | `porn300` | 1 |
| PornBimbo | `pornbimbo` | 15 |
| Porn.com | `porncom` | 2 |
| PornDig | `porndig` | 10 |
| PornDroid | `porndroid` | 1 |
| PornFlip | `pornflip` | 4 |
| PornKai | `pornkai` | 12 |
| Pornmz | `pornmz` | 3 |
| Pornobae | `pornobae` | 1 |
| PornoFlix | `pornoflix` | 1 |
| PornoHub | `pornohub` | 1 |
| PornoKing | `pornoking` | 1 |
| PornoLaba | `pornolaba` | 1 |
| PornOne | `pornone` | 12 |
| Pornslash | `pornslash` | 12 |
| Porntotal | `porntotal` | 12 |
| PornVideos | `pornvideos` | 2 |
| PornWatch | `pornwatch` | 3 |
| PornZone | `pornzone` | 4 |
| RareFilmm | `rarefilmm` | 6 |
| RealityKings | `realitykings` | 7 |
| Redgifs | `redgifs` | 2 |
| RedPorn | `redporn` | 1 |
| RedTube | `redtube` | 12 |
| Rule34video | `rule34video` | 15 |
| Samehadaku | `samehadaku` | 1 |
| SerieStreaming | `seriestreaming` | 4 |
| SexHD | `sexhd` | 4 |
| SexTube | `sextube` | 1 |
| SexU | `sexu` | 1 |
| SexVid | `sexvid` | 3 |
| SunPorno | `sunporno` | 2 |
| Taboodaddy | `taboodaddy` | 1 |
| Tabooporn | `tabooporn` | 7 |
| Thumbzilla | `thumbzilla` | 12 |
| ToonTales | `toontales` | 1 |
| TrendyPorn | `trendyporn` | 2 |
| Tube8 | `tube8` | 12 |
| Tubi | `tubi` | 12 |
| TurkPorno | `turkporno` | 1 |
| Twistys | `twistys` | 12 |
| Uncut99 | `uncut99` | 1 |
| UnderHentai | `underhentai` | 9 |
| UnusualPornX | `unusualpornx` | 16 |
| VideoPorn | `videoporn` | 1 |
| Vlxx | `vlxx` | 1 |
| VoirAnime | `voiranime` | 2 |
| WatchPorn | `watchporn` | 6 |
| XChina | `xchina` | 1 |
| XHamster | `xhamster` | 3 |
| XMoviesForYou | `xmoviesforyou` | 6 |
| XNalgas | `xnalgas` | 1 |
| XNXX | `xnxx` | 2 |
| Xozilla | `xozilla` | 10 |
| Xpaja | `xpaja` | 1 |
| XVideos | `xvideos` | 3 |
| XXXParodyHD | `xxxparodyhd` | 2 |
| XXXVideos | `xxxvideos` | 1 |
| Yesporn | `yesporn` | 9 |
| Yespornplease | `yespornplease` | 5 |
| YouJizz | `youjizz` | 17 |
| YouPorn | `youporn` | 12 |
| ZDKSerials | `zdkserials` | 1 |

## Sources hors périmètre vidéo

29 sources image par page (scans, galeries, bases de données) sont
publiées dans le canal mais **volontairement absentes du paquet vidéo** :
elles n'ont aucun flux à donner. Liste et motif dans `HORS-PERIMETRE-VIDEO.md`.

