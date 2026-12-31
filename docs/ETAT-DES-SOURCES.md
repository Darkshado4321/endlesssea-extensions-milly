# État des sources — canal Milly

Mesure automatique par `tools/live_probe.js` : chaque extension est chargée
dans une VM Node avec un pont `http` compatible avec l'application, puis le
parcours `categories → getMainPage → search → load → loadLinks` est joué sur
le site réel. Aucun média n'est téléchargé.

| Verdict | Extensions | Signification |
|---|---:|---|
| OK | 171 | catalogue, recherche et au moins un flux |
| PARTIEL | 154 | catalogue lu, aucun flux résolu |
| BLOQUÉ | 38 | refus HTTP / Cloudflare depuis l'IP de mesure |
| CASSÉ | 119 | catalogue vide ou fonction en exception |
| non testé | 0 | absent de la sonde |
| officiel | 2 | extensions du dépôt officiel, importées telles quelles |

> Un `BLOQUÉ` n'est pas une preuve que la source est morte : Cloudflare refuse
> souvent les adresses d'hébergeur. Un `PARTIEL` peut simplement signifier que
> le flux est délégué au pack d'extracteurs natif de l'application, non monté
> dans la sonde.

## Détail par extension

| Extension | Verdict | Catalogues déclarés | Cartes au catalogue | Recherche | Serveurs (flux) | Étape en échec |
|---|---|---:|---:|---:|---:|---|
| 18EU | OK | 4 | 30 | 0 | 1 |  |
| 4Tube | OK | 5 | 60 | 60 | 1 |  |
| Aagmaal | OK | 5 | 52 | 46 | 1 |  |
| ABC | OK | 4 | 3 | 0 | 2 |  |
| AdultTube | OK | 5 | 57 | 50 | 1 |  |
| Al4a | OK | 3 | 43 | 28 | 4 |  |
| AllClassicPorn | OK | 5 | 60 | 60 | 1 |  |
| AnimeAV1 | OK | 1 | 19 | 0 | 1 |  |
| AnimeGG | OK | 4 | 17 | 60 | 2 |  |
| AnimeIdHentai | OK | 5 | 28 | 15 | 1 |  |
| Animexin | OK | 1 | 24 | 0 | 1 |  |
| AnySex | OK | 1 | 48 | 50 | 6 |  |
| BadTv | OK | 5 | 54 | 54 | 1 |  |
| Beeg | OK | 0 | 30 | 30 | 1 |  |
| BigPorn | OK | 5 | 60 | 60 | 2 |  |
| BlogDePelis | OK | 5 | 24 | 2 | 1 |  |
| Brazzers | OK | 1 | 23 | 16 | 12 |  |
| BrazzPW | OK | 1 | 20 | 40 | 1 |  |
| Coflix | OK | 1 | 42 | 42 | 2 |  |
| CornHub | OK | 5 | 11 | 1 | 1 |  |
| CpasMieux | OK | 0 | 20 | 18 | 1 |  |
| DaddyLive | OK | 2 | 60 | 0 | 1 |  |
| DaftSex | OK | 1 | 52 | 51 | 1 |  |
| Desihub | OK | 1 | 13 | 13 | 2 |  |
| DirtyShip | OK | 1 | 43 | 43 | 1 |  |
| Doeda | OK | 5 | 58 | 24 | 1 |  |
| DrTuber | OK | 1 | 60 | 60 | 12 |  |
| DudeFilms | OK | 1 | 1 | 1 | 2 |  |
| EFukt | OK | 5 | 25 | 12 | 1 |  |
| ePawg | OK | 3 | 24 | 24 | 4 |  |
| EPorner | OK | 0 | 30 | 30 | 5 |  |
| EroticMV | OK | 4 | 21 | 30 | 1 |  |
| EroticTube | OK | 1 | 1 | 16 | 12 |  |
| Evooli | OK | 5 | 45 | 31 | 1 |  |
| FapGoat | OK | 2 | 50 | 20 | 15 |  |
| Freeporno | OK | 5 | 60 | 60 | 1 |  |
| FreePornSex | OK | 1 | 40 | 22 | 1 |  |
| FreePornVideos | OK | 2 | 24 | 24 | 4 |  |
| FreeTube18 | OK | 4 | 24 | 0 | 1 | recherche : échec — CaptchaRequired: HTTP 403 on https://freetube18.com/search/love |
| FreeUsePorn | OK | 5 | 20 | 20 | 7 |  |
| FreeVideo | OK | 1 | 46 | 28 | 12 |  |
| FrenchStream | OK | 0 | 18 | 18 | 1 |  |
| FullPorner | OK | 3 | 24 | 24 | 1 |  |
| Fulltube | OK | 1 | 2 | 1 | 12 |  |
| FXPrnHD | OK | 1 | 22 | 22 | 2 |  |
| Fyptt | OK | 1 | 30 | 24 | 1 |  |
| GFsVids | OK | 1 | 35 | 60 | 1 |  |
| HD-EasyPorn | OK | 5 | 60 | 54 | 5 |  |
| HD21 | OK | 1 | 60 | 40 | 8 |  |
| HeavyR | OK | 5 | 40 | 28 | 3 |  |
| Hellporno | OK | 1 | 30 | 30 | 3 |  |
| HentaiBear | OK | 5 | 44 | 44 | 12 |  |
| HentaiCity | OK | 3 | 34 | 34 | 3 |  |
| HentaiDude | OK | 5 | 20 | 10 | 1 |  |
| HentaiFox | OK | 5 | 15 | 18 | 1 |  |
| HentaiKing | OK | 5 | 57 | 33 | 1 |  |
| HentaiLand | OK | 1 | 30 | 30 | 2 |  |
| HentaiMoon | OK | 5 | 31 | 19 | 9 |  |
| HentaiPlay | OK | 5 | 60 | 20 | 1 |  |
| HentaiPro | OK | 4 | 21 | 23 | 4 |  |
| HentaiStream | OK | 5 | 12 | 0 | 4 |  |
| HentaiVideo | OK | 5 | 28 | 17 | 1 |  |
| HentaiVostFR | OK | 0 | 24 | 7 | 1 |  |
| HentaiWorld | OK | 5 | 24 | 22 | 2 |  |
| HiWebXSeries | OK | 5 | 25 | 0 | 2 | recherche : échec — CaptchaRequired: HTTP 403 on https://hiwebxseries.hot/?s=love |
| HobyBuchanon | OK | 1 | 8 | 0 | 2 |  |
| Hustler | OK | 5 | 50 | 28 | 1 |  |
| Iceporn | OK | 1 | 60 | 40 | 12 |  |
| InternetChicks | OK | 5 | 50 | 45 | 2 |  |
| Javtiful | OK | 4 | 23 | 20 | 1 |  |
| Javx | OK | 5 | 20 | 20 | 3 |  |
| JizzBunker | OK | 1 | 60 | 60 | 3 |  |
| JulesJordan | OK | 1 | 10 | 0 | 3 |  |
| JustWatch | OK | 4 | 44 | 16 | 1 |  |
| Kalite18 | OK | 5 | 60 | 60 | 4 |  |
| Kopeda | OK | 5 | 44 | 21 | 1 |  |
| KoreanPornMovie | OK | 1 | 60 | 60 | 2 |  |
| LetMeJerk | OK | 5 | 60 | 60 | 2 |  |
| M6+ | OK | 4 | 12 | 32 | 2 |  |
| Ma Playlist TV | OK | 1 | 60 | 11 | 1 |  |
| Maheir | OK | 5 | 30 | 13 | 1 |  |
| MangaKawaii | OK | 1 | 24 | 58 | 1 |  |
| Mangoporn | OK | 5 | 60 | 14 | 4 |  |
| Max | OK | 4 | 25 | 24 | 3 |  |
| Megakino | OK | 4 | 60 | 30 | 10 |  |
| MegaTube | OK | 5 | 45 | 60 | 12 |  |
| MilfNut | OK | 3 | 21 | 21 | 1 |  |
| MissAV | OK | 0 | 12 | 12 | 1 |  |
| MovieBox | OK | 16 | 60 | 26 | 1 |  |
| MovieWeb | OK | 1 | 3 | 0 | 5 |  |
| NetPorn | OK | 5 | 10 | 15 | 1 |  |
| NoodleMagazine | OK | 5 | 24 | 24 | 12 |  |
| Notmik | OK | 5 | 44 | 20 | 1 |  |
| Onlyjerk | OK | 5 | 60 | 0 | 2 | recherche : échec — CaptchaRequired: HTTP 403 on https://onlyjerk.net/?s=love |
| OnScreens | OK | 1 | 24 | 24 | 1 |  |
| Oploverz | OK | 5 | 23 | 4 | 2 |  |
| OppaiStream | OK | 3 | 48 | 18 | 1 |  |
| Papystreaming | OK | 5 | 34 | 34 | 1 |  |
| PerfectGirls | OK | 3 | 59 | 59 | 6 |  |
| PhimMoi | OK | 1 | 60 | 23 | 1 |  |
| Pimpbunny | OK | 5 | 60 | 30 | 6 |  |
| Pinoymoviepedia | OK | 5 | 60 | 30 | 1 |  |
| Porn.com | OK | 1 | 37 | 37 | 4 |  |
| Porn00 | OK | 3 | 16 | 12 | 8 |  |
| PornBimbo | OK | 5 | 60 | 12 | 15 |  |
| PornDig | OK | 1 | 42 | 30 | 8 |  |
| Porneec | OK | 1 | 30 | 30 | 1 |  |
| PornFlip | OK | 5 | 49 | 22 | 4 |  |
| PornGo | OK | 5 | 60 | 10 | 1 |  |
| PornHat | OK | 3 | 59 | 59 | 6 |  |
| PornHD3x | OK | 5 | 28 | 40 | 1 |  |
| Pornhub | OK | 5 | 60 | 30 | 12 |  |
| PornKai | OK | 1 | 60 | 60 | 12 |  |
| Pornmz | OK | 1 | 16 | 16 | 1 |  |
| Pornobae | OK | 1 | 22 | 22 | 1 |  |
| PornoFlix | OK | 2 | 24 | 24 | 1 |  |
| PornoHub | OK | 4 | 25 | 25 | 1 |  |
| PornoKing | OK | 5 | 20 | 20 | 1 |  |
| PornoLand | OK | 1 | 28 | 28 | 7 |  |
| PornOne | OK | 3 | 37 | 11 | 12 |  |
| Pornslash | OK | 2 | 50 | 25 | 12 |  |
| PornTop | OK | 3 | 36 | 36 | 1 |  |
| Porntotal | OK | 5 | 32 | 32 | 12 |  |
| PornVideos | OK | 1 | 42 | 48 | 2 |  |
| PornZone | OK | 4 | 47 | 7 | 4 |  |
| Redgifs | OK | 3 | 16 | 39 | 2 |  |
| RedPorn | OK | 4 | 60 | 60 | 3 |  |
| RedTube | OK | 5 | 60 | 31 | 12 |  |
| RoshyTv | OK | 5 | 24 | 30 | 3 |  |
| Rule34video | OK | 3 | 23 | 24 | 8 |  |
| Samehadaku | OK | 5 | 20 | 10 | 1 |  |
| SerieStreaming | OK | 1 | 18 | 11 | 1 |  |
| SexHD | OK | 5 | 50 | 29 | 4 |  |
| SexTB | OK | 5 | 60 | 60 | 1 |  |
| SexTube | OK | 1 | 21 | 21 | 1 |  |
| SexTv | OK | 5 | 60 | 60 | 5 |  |
| SexU | OK | 4 | 60 | 60 | 1 |  |
| SexVid | OK | 5 | 40 | 40 | 3 |  |
| ShesFreaky | OK | 5 | 8 | 20 | 1 |  |
| SunPorno | OK | 5 | 60 | 60 | 2 |  |
| Taboodaddy | OK | 3 | 52 | 52 | 1 |  |
| ThePornBang | OK | 5 | 32 | 24 | 4 |  |
| Thumbzilla | OK | 5 | 48 | 31 | 12 |  |
| ToonTales | OK | 4 | 24 | 6 | 1 |  |
| TrendyPorn | OK | 3 | 34 | 34 | 1 |  |
| Tube8 | OK | 5 | 58 | 31 | 13 |  |
| TubeGalore | OK | 5 | 60 | 60 | 3 |  |
| Uncut99 | OK | 5 | 24 | 24 | 1 |  |
| UnderHentai | OK | 5 | 16 | 16 | 1 |  |
| UnusualPornX | OK | 5 | 20 | 24 | 16 |  |
| VegaMovies | OK | 5 | 25 | 1 | 1 |  |
| VideoPorn | OK | 1 | 60 | 60 | 1 |  |
| VoirAnime | OK | 5 | 23 | 23 | 2 |  |
| WatchHentai | OK | 2 | 42 | 41 | 1 |  |
| WatchPorn | OK | 2 | 39 | 39 | 6 |  |
| WookaFR | OK | 3 | 11 | 10 | 2 |  |
| XalaFlix | OK | 0 | 24 | 12 | 1 |  |
| XHamster | OK | 5 | 5 | 5 | 2 |  |
| XMoviesForYou | OK | 1 | 40 | 24 | 3 |  |
| XNXX | OK | 1 | 36 | 35 | 2 |  |
| Xozilla | OK | 5 | 60 | 60 | 7 |  |
| Xpaja | OK | 4 | 24 | 24 | 1 |  |
| XVideos | OK | 4 | 27 | 26 | 3 |  |
| XXXVideos | OK | 1 | 31 | 17 | 1 |  |
| YesMovies | OK | 2 | 40 | 0 | 1 | recherche : échec — CaptchaRequired: HTTP 403 on https://ww2.yesmovies.ag/search/love |
| Yesporn | OK | 2 | 20 | 20 | 9 |  |
| Yespornplease | OK | 4 | 23 | 23 | 5 |  |
| YouJizz | OK | 4 | 24 | 22 | 18 |  |
| Youperv | OK | 5 | 19 | 12 | 1 |  |
| YouPorn | OK | 5 | 6 | 31 | 12 |  |
| ZDKSerials | OK | 4 | 60 | 1 | 1 |  |
| 123Movies | PARTIEL | 5 | 42 | 0 | 0 |  |
| 1Movies | PARTIEL | 4 | 40 | 40 | 0 |  |
| 1Waves | PARTIEL | 2 | 60 | 0 | 0 |  |
| 7digital | PARTIEL | 1 | 24 | 0 | 0 |  |
| ADKami | PARTIEL | 0 | 200 | 16 | 0 | passe N : décodeur réparé, flux dailymotion vérifié |
| ADN | PARTIEL | 2 | 50 | 17 | 0 |  |
| Aki | PARTIEL | 5 | 31 | 32 | 0 |  |
| Anichi | PARTIEL | 5 | 2 | 30 | 0 |  |
| AniKoto | PARTIEL | 1 | 12 | 30 | 0 |  |
| Anime-Sama | PARTIEL | 1 | 20 | 20 | 0 |  |
| AnimeCloud | PARTIEL | 2 | 40 | 51 | 0 |  |
| AnimeFreak | PARTIEL | 1 | 18 | 21 | 0 |  |
| AnimeHeaven | PARTIEL | 2 | 60 | 54 | 0 |  |
| AnimeJoy | PARTIEL | 5 | 15 | 15 | 0 |  |
| AnimeKai | PARTIEL | 5 | 30 | 30 | 0 |  |
| Animekhor | PARTIEL | 2 | 22 | 4 | 0 |  |
| AnimeLab | PARTIEL | 1 | 23 | 34 | 0 |  |
| AnimeNoSub | PARTIEL | 5 | 16 | 16 | 0 |  |
| AnimeNova | PARTIEL | 5 | 20 | 3 | 0 |  |
| AnimePlay | PARTIEL | 5 | 30 | 30 | 0 |  |
| Animesalt | PARTIEL | 5 | 1 | 17 | 0 |  |
| AnimeStars | PARTIEL | 5 | 38 | 23 | 0 |  |
| AnimesUltra | PARTIEL | 5 | 24 | 24 | 0 |  |
| AnimeWorld | PARTIEL | 5 | 39 | 54 | 0 |  |
| Anirex | PARTIEL | 1 | 38 | 28 | 0 |  |
| AniWatch | PARTIEL | 5 | 36 | 38 | 0 |  |
| AniWaves | PARTIEL | 3 | 57 | 34 | 0 |  |
| Aniworld | PARTIEL | 1 | 60 | 0 | 0 |  |
| AsuraScans | PARTIEL | 4 | 20 | 4 | 0 |  |
| AZMovies | PARTIEL | 5 | 44 | 24 | 0 |  |
| BanglaPlex | PARTIEL | 4 | 14 | 18 | 0 |  |
| Bflix | PARTIEL | 5 | 48 | 48 | 0 |  |
| Cineb | PARTIEL | 3 | 50 | 40 | 0 |  |
| Cinefreak | PARTIEL | 5 | 60 | 7 | 0 |  |
| CinemaFlix | PARTIEL | 5 | 60 | 48 | 0 |  |
| CineMaterial | PARTIEL | 2 | 23 | 19 | 0 |  |
| Cinetimes | PARTIEL | 0 | 20 | 9 | 0 |  |
| Cumlouder | PARTIEL | 2 | 22 | 14 | 0 |  |
| Desisins | PARTIEL | 1 | 17 | 12 | 0 |  |
| DocumentaryHeaven | PARTIEL | 4 | 21 | 2 | 0 |  |
| DocumentaryNet | PARTIEL | 5 | 18 | 22 | 0 |  |
| DocumentaryWorld | PARTIEL | 2 | 60 | 30 | 0 |  |
| Donghuastream | PARTIEL | 5 | 14 | 5 | 0 |  |
| Dorcel | PARTIEL | 2 | 48 | 0 | 0 |  |
| DramaCool | PARTIEL | 5 | 39 | 49 | 0 |  |
| E-Hentai | PARTIEL | 5 | 25 | 25 | 0 |  |
| FamilyPorn | PARTIEL | 5 | 24 | 12 | 0 |  |
| FilmsForAction | PARTIEL | 5 | 60 | 20 | 0 |  |
| FilmStreaming | PARTIEL | 1 | 30 | 30 | 0 |  |
| FlameComics | PARTIEL | 4 | 60 | 60 | 0 |  |
| Fmovies | PARTIEL | 1 | 10 | 0 | 0 |  |
| FourKHDHub | PARTIEL | 5 | 19 | 19 | 0 |  |
| Free Music Archive | PARTIEL | 1 | 4 | 13 | 0 |  |
| FreeDocumentaryVault | PARTIEL | 2 | 4 | 4 | 0 |  |
| Frembed | PARTIEL | 0 | 20 | 2 | 0 |  |
| FullHDFilmizlesene | PARTIEL | 4 | 20 | 21 | 0 |  |
| Goojara | PARTIEL | 5 | 41 | 41 | 0 |  |
| Happy2hub | PARTIEL | 1 | 49 | 19 | 0 |  |
| HDhub4u | PARTIEL | 1 | 60 | 1 | 0 |  |
| HDSS | PARTIEL | 0 | 60 | 60 | 0 |  |
| HentaiBee | PARTIEL | 5 | 60 | 60 | 0 |  |
| HentaiHaven | PARTIEL | 5 | 60 | 40 | 0 |  |
| HentaiHub | PARTIEL | 5 | 33 | 20 | 0 |  |
| HentaiMama | PARTIEL | 5 | 32 | 20 | 0 |  |
| HentaiNest | PARTIEL | 1 | 20 | 24 | 0 |  |
| HentaiNexus | PARTIEL | 1 | 30 | 30 | 0 |  |
| HentaiOcean | PARTIEL | 4 | 60 | 60 | 0 |  |
| HentaiRead | PARTIEL | 1 | 30 | 40 | 0 |  |
| HentaiSun | PARTIEL | 5 | 53 | 27 | 0 |  |
| HentaiTube | PARTIEL | 5 | 10 | 60 | 0 |  |
| HiAnime | PARTIEL | 5 | 60 | 30 | 0 |  |
| Hindmoviez | PARTIEL | 1 | 2 | 2 | 0 |  |
| Horny69 | PARTIEL | 5 | 24 | 0 | 0 | recherche : échec — CaptchaRequired: HTTP 403 on https://www.horny69.com/search?q=love |
| HStream | PARTIEL | 5 | 21 | 25 | 0 |  |
| Idlix | PARTIEL | 1 | 41 | 40 | 0 |  |
| IVI | PARTIEL | 2 | 35 | 19 | 0 |  |
| JavGuru | PARTIEL | 5 | 24 | 24 | 0 |  |
| JavMost | PARTIEL | 5 | 26 | 34 | 0 |  |
| KissAnime | PARTIEL | 1 | 31 | 21 | 0 |  |
| KissAsian | PARTIEL | 5 | 24 | 8 | 0 |  |
| Koreaye | PARTIEL | 5 | 56 | 57 | 0 |  |
| Latanime | PARTIEL | 5 | 29 | 0 | 0 | recherche : échec — CaptchaRequired: HTTP 403 on https://latanime.org/buscar?q=love |
| LatestPornVideo | PARTIEL | 3 | 20 | 20 | 0 |  |
| LiveTV | PARTIEL | 2 | 50 | 26 | 0 |  |
| MangaBat | PARTIEL | 4 | 35 | 47 | 0 |  |
| MangaBox | PARTIEL | 1 | 60 | 60 | 0 |  |
| MangaFox | PARTIEL | 1 | 60 | 12 | 0 |  |
| MangaGo | PARTIEL | 5 | 47 | 10 | 0 |  |
| MangaHere | PARTIEL | 5 | 60 | 12 | 0 |  |
| MangaHill | PARTIEL | 1 | 21 | 11 | 0 |  |
| MangaKalot | PARTIEL | 5 | 22 | 19 | 0 |  |
| MangaOwl | PARTIEL | 5 | 12 | 12 | 0 |  |
| MangaPark | PARTIEL | 5 | 10 | 0 | 0 |  |
| MangaTop | PARTIEL | 5 | 28 | 12 | 0 |  |
| MangaTown | PARTIEL | 5 | 47 | 20 | 0 |  |
| Megashare | PARTIEL | 1 | 60 | 41 | 0 |  |
| Mmsvibex | PARTIEL | 5 | 47 | 41 | 0 |  |
| Molotov | PARTIEL | 5 | 31 | 0 | 0 |  |
| Motchill | PARTIEL | 1 | 35 | 45 | 0 |  |
| Movies2Watch | PARTIEL | 2 | 60 | 32 | 0 |  |
| MoviesDrive | PARTIEL | 1 | 9 | 1 | 0 |  |
| MoviesJoy | PARTIEL | 5 | 41 | 41 | 0 |  |
| Movix | PARTIEL | 0 | 20 | 24 | 0 |  |
| MultiMovies | PARTIEL | 5 | 20 | 9 | 0 |  |
| MusicBrainz | PARTIEL | 4 | 10 | 5 | 0 |  |
| MyAnimeList | PARTIEL | 5 | 60 | 20 | 0 |  |
| MyAsianTV | PARTIEL | 5 | 44 | 29 | 0 |  |
| NekoSama | PARTIEL | 4 | 60 | 0 | 0 |  |
| NetFapX | PARTIEL | 1 | 15 | 15 | 0 |  |
| Nkiri | PARTIEL | 4 | 1 | 11 | 0 |  |
| Nyaa | PARTIEL | 1 | 60 | 60 | 0 |  |
| Oneplay | PARTIEL | 1 | 3 | 9 | 0 |  |
| OnlyPorn | PARTIEL | 3 | 36 | 36 | 0 |  |
| Otakutsu | PARTIEL | 4 | 29 | 0 | 0 |  |
| Papadustream | PARTIEL | 4 | 60 | 28 | 0 |  |
| Pencurimovie | PARTIEL | 5 | 46 | 44 | 0 |  |
| Penthouse | PARTIEL | 4 | 24 | 5 | 0 |  |
| PerfectGonzo | PARTIEL | 4 | 9 | 0 | 0 |  |
| Pinkueiga | PARTIEL | 5 | 30 | 46 | 0 |  |
| Pluto TV | PARTIEL | 1 | 37 | 28 | 0 |  |
| Porn300 | PARTIEL | 5 | 27 | 31 | 0 |  |
| PornDroid | PARTIEL | 5 | 27 | 32 | 0 |  |
| PornoKino | PARTIEL | 5 | 17 | 17 | 0 |  |
| PornWatch | PARTIEL | 1 | 60 | 21 | 0 |  |
| PrimeWire | PARTIEL | 3 | 24 | 0 | 0 |  |
| Private | PARTIEL | 5 | 15 | 0 | 0 |  |
| Putlockers | PARTIEL | 5 | 30 | 12 | 0 |  |
| Qobuz | PARTIEL | 1 | 60 | 60 | 0 |  |
| RareFilmm | PARTIEL | 3 | 8 | 8 | 0 |  |
| Reanime | PARTIEL | 1 | 36 | 36 | 0 |  |
| Rezka | PARTIEL | 5 | 60 | 0 | 0 |  |
| RouVideo | PARTIEL | 1 | 26 | 26 | 0 |  |
| ScanVF | PARTIEL | 1 | 38 | 0 | 0 |  |
| Sex3 | PARTIEL | 4 | 60 | 60 | 0 | fiche : échec — CaptchaRequired: HTTP 403 on https://sex3.com/go?vx=TBsWCQBcFkZmWQBbWA4CW1kABQFCARpKFgonX0cNBFACHxAWGQNaHU5HE0gaQVwCHlYbUwsaXFgaAR1cXUxdVVJeUlVZFh5dS1UFCEdRXB5G |
| Sexfilm | PARTIEL | 5 | 24 | 24 | 0 |  |
| SoundCloud | PARTIEL | 1 | 2 | 11 | 0 |  |
| SportStream | PARTIEL | 2 | 18 | 0 | 0 |  |
| Spotify | PARTIEL | 3 | 47 | 0 | 0 |  |
| Sxyprn | PARTIEL | 3 | 30 | 30 | 0 |  |
| TopCartoons | PARTIEL | 5 | 3 | 3 | 0 |  |
| TopDocumentaryFilms | PARTIEL | 3 | 31 | 30 | 0 |  |
| TotalSportek | PARTIEL | 1 | 20 | 0 | 0 |  |
| TurkPorno | PARTIEL | 1 | 23 | 23 | 0 |  |
| Vlxx | PARTIEL | 2 | 26 | 15 | 0 |  |
| VostFree | PARTIEL | 0 | 21 | 0 | 0 |  |
| Wiflix | PARTIEL | 5 | 52 | 52 | 0 |  |
| XChina | PARTIEL | 1 | 60 | 8 | 0 |  |
| XFantazy | PARTIEL | 1 | 48 | 48 | 0 |  |
| Xmaza | PARTIEL | 1 | 32 | 29 | 0 |  |
| XNalgas | PARTIEL | 5 | 28 | 29 | 0 |  |
| XRares | PARTIEL | 1 | 24 | 24 | 0 |  |
| XXXParodyHD | PARTIEL | 4 | 53 | 54 | 0 |  |
| YMaal | PARTIEL | 3 | 32 | 32 | 0 |  |
| YTS | PARTIEL | 2 | 20 | 20 | 0 |  |
| Allpornstream | BLOQUÉ | 4 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://allpornstream.com/posts |
| AnimeOnsen | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.animeonsen.xyz/ |
| CamwhoresBay | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.camwhoresbay.com/ |
| CosXPlay | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://cosxplay.com/page/1/ |
| Discogs | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.discogs.com/fr/ |
| Fapix | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://fapix.porn/videos?page=1 |
| FlixTor | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://flixtor9.net/movie?page=1 |
| Gomovies | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://gomovie.watch/gomovies/ |
| Hahomoe | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://haho.moe/anime?page=1 |
| HanimeTV | BLOQUÉ | 6 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://hanime.tv/browse/trending |
| HdAbla | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://hdabla.net/ |
| HDS Streaming | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://on4.hds.quest/films/page/1/ |
| HQCollect | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://hqcollect.com/ |
| HQPorner | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://hqporner.com/hdporn/1 |
| JavSB | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://javsb.siavav.com/en |
| Kisskh | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://kisskh.is/Explore |
| LayarKaca | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://tv2.layarkaca21.dad/ |
| LelManga | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.lelmanga.com/manga/page/1 |
| MangaDex | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://mangadex.org/titles?page=1 |
| MangaStream | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://mangastream.dev/mangas?page=1 |
| Movies123 | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://movies123.pics/all-movies-1 |
| MyFlixer | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://myflixer-to.site/featured-movies/ |
| NaughtyAmerica | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.naughtyamerica.com/porn |
| NHentai | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://nhentai.net/?page=1 |
| PerverZija | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://tube.perverzija.com/ |
| Porn36 | BLOQUÉ | 2 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.porn36.com/fr/latest-updates/ |
| Pornhoarder | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://ww8.pornhoarder.org/search/?search=&page=1 |
| Porntrex | BLOQUÉ | 4 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.porntrex.com/categories/amateur/ |
| RoPhim | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 503 on https://rophim.net/phim-bo |
| SexKing | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://sexking3.site/ |
| SpankBang | BLOQUÉ | 3 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://spankbang.com/trending_videos/ |
| SupJav | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://supjav.com/ |
| Tidal | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://tidal.com/ |
| Topstreamfilm | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://topstreamfilm.best/filme-online-sehen?page=1 |
| TV5MondePlus | BLOQUÉ | 2 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.tv5mondeplus.com/fr/films |
| UncutMaza | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://uncutmaza.cc/ |
| Whoreshub | BLOQUÉ | 4 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.whoreshub.com/latest-updates/ |
| YPorn | BLOQUÉ | 1 | 0 | 0 | 0 | catalogue : échec — CaptchaRequired: HTTP 403 on https://www.yporn.tv/page/1/ |
| Aflamk1 | CASSÉ | 1 | 0 | 0 | 0 |  |
| AllMovieLand | CASSÉ | 3 | 0 | 0 | 0 |  |
| Anikage | CASSÉ | 1 | 0 | 0 | 0 |  |
| AniLight | CASSÉ | 1 | 0 | 0 | 0 |  |
| AnimeBinge | CASSÉ | 1 | 0 | 0 | 0 |  |
| AnimeDekho | CASSÉ | 1 | 0 | 0 | 0 |  |
| Animedubhindi | CASSÉ | 1 | 0 | 0 | 0 |  |
| AnimeFLV | CASSÉ | 5 | 0 | 0 | 0 |  |
| AnimeFox | CASSÉ | 4 | 0 | 0 | 0 |  |
| Animeko | CASSÉ | 5 | 0 | 0 | 0 |  |
| AnimePahe | CASSÉ | 1 | 0 | 0 | 0 |  |
| AnimeSuge | CASSÉ | 5 | 0 | 0 | 0 |  |
| AnimeVost | CASSÉ | 5 | 0 | 0 | 0 |  |
| AnimeVostFR | CASSÉ | 5 | 0 | 0 | 0 |  |
| AnimeWave | CASSÉ | 1 | 0 | 0 | 0 |  |
| AniPm | CASSÉ | 1 | 0 | 0 | 0 |  |
| AniSnatch | CASSÉ | 1 | 0 | 0 | 0 |  |
| AniStream | CASSÉ | 2 | 0 | 0 | 0 |  |
| Asianpinay | CASSÉ | 5 | 0 | 0 | 0 |  |
| Audius | CASSÉ | 1 | 0 | 0 | 0 |  |
| Bandcamp | CASSÉ | 1 | 0 | 0 | 0 |  |
| BangBros | CASSÉ | 1 | 0 | 0 | 0 |  |
| BapPhim | CASSÉ | 1 | 0 | 0 | 0 |  |
| Brokestraightboys | CASSÉ | 3 | 0 | 0 | 0 |  |
| Chikianimation | CASSÉ | 1 | 0 | 0 | 0 |  |
| Cineby | CASSÉ | 1 | 0 | 0 | 0 |  |
| CineStream | CASSÉ | 2 | 0 | 0 | 0 |  |
| CineZone | CASSÉ | 2 | 0 | 0 | 0 |  |
| Comizy | CASSÉ | 1 | 0 | 0 | 0 |  |
| Desicinemas | CASSÉ | 1 | 0 | 0 | 0 |  |
| DigitalPlayground | CASSÉ | 1 | 0 | 0 | 0 |  |
| Divicast | CASSÉ | 1 | 0 | 0 | 0 |  |
| DocumentaryArea | CASSÉ | 4 | 0 | 0 | 0 |  |
| DocumentaryStorm | CASSÉ | 1 | 0 | 0 | 0 |  |
| DocumentaryTube | CASSÉ | 1 | 0 | 0 | 0 |  |
| Domgrav | CASSÉ | 1 | 0 | 0 | 0 |  |
| Dulo | CASSÉ | 2 | 0 | 0 | 0 |  |
| EffedUpMovies | CASSÉ | 1 | 0 | 0 | 0 |  |
| eFilm | CASSÉ | 1 | 0 | 0 | 0 |  |
| Empire Streaming | CASSÉ | 1 | 0 | 0 | 0 |  |
| EvilAngel | CASSÉ | 1 | 0 | 0 | 0 |  |
| Fapality | CASSÉ | 1 | 0 | 0 | 0 |  |
| Fivemovierulz | CASSÉ | 1 | 0 | 0 | 0 |  |
| Flemmix | CASSÉ | 1 | 0 | 0 | 0 |  |
| FMovies24 | CASSÉ | 1 | 0 | 0 | 0 |  |
| FMTeam | CASSÉ | 1 | 0 | 0 | 0 |  |
| FSOnline | CASSÉ | 1 | 0 | 0 | 0 |  |
| GDrivePlayer | CASSÉ | 1 | 0 | 0 | 0 |  |
| Gotaku | CASSÉ | 1 | 0 | 0 | 0 |  |
| GoWatch | CASSÉ | 1 | 0 | 0 | 0 |  |
| HClips | CASSÉ | 1 | 0 | 0 | 0 |  |
| Hdmovie2 | CASSÉ | 1 | 0 | 0 | 0 |  |
| HDToday | CASSÉ | 1 | 0 | 0 | 0 |  |
| HentaiCloud | CASSÉ | 5 | 0 | 0 | 0 |  |
| HentaiMouse | CASSÉ | 1 | 0 | 0 | 0 |  |
| HentaiTV | CASSÉ | 5 | 0 | 0 | 0 |  |
| HentaiWave | CASSÉ | 1 | 0 | 0 | 0 |  |
| Hitomi | CASSÉ | 1 | 0 | 0 | 0 |  |
| Hotmovs | CASSÉ | 1 | 0 | 0 | 0 |  |
| Hurawatch | CASSÉ | 1 | 0 | 0 | 0 |  |
| ixiporn | CASSÉ | 5 | 0 | 0 | 0 |  |
| Jamendo | CASSÉ | 1 | 0 | 0 | 0 |  |
| JAVHd | CASSÉ | 1 | 0 | 0 | 0 |  |
| Javseen | CASSÉ | 5 | 0 | 0 | 0 |  |
| Kanopy | CASSÉ | 1 | 0 | 0 | 0 |  |
| KickAssAnime | CASSÉ | 1 | 0 | 0 | 0 |  |
| KinkySpa | CASSÉ | 1 | 0 | 0 | 0 |  |
| Kitsu | CASSÉ | 1 | 0 | 0 | 0 |  |
| KRX18 | CASSÉ | 5 | 0 | 0 | 0 |  |
| Last.fm | CASSÉ | 1 | 0 | 0 | 0 |  |
| LookMovie | CASSÉ | 1 | 0 | 0 | 0 |  |
| MangaFire | CASSÉ | 1 | 0 | 0 | 0 |  |
| MangaGoat | CASSÉ | 1 | 0 | 0 | 0 |  |
| MangaPlus | CASSÉ | 1 | 0 | 0 | 0 |  |
| Mofos | CASSÉ | 1 | 0 | 0 | 0 |  |
| Moiflix | CASSÉ | 1 | 0 | 0 | 0 |  |
| MuiFlix | CASSÉ | 1 | 0 | 0 | 0 |  |
| MyFlixerz | CASSÉ | 1 | 0 | 0 | 0 |  |
| NubileFilms | CASSÉ | 1 | 0 | 0 | 0 |  |
| NudeVista | CASSÉ | 1 | 0 | 0 | 0 |  |
| ObejrzyjTo | CASSÉ | 1 | 0 | 0 | 0 |  |
| Ok.ru | CASSÉ | 1 | 0 | 0 | 0 |  |
| OnePace | CASSÉ | 1 | 0 | 0 | 0 |  |
| Pack Extracteurs Milly | CASSÉ | 0 | 0 | 0 | 0 | categories : échec — api.categories is not a function |
| Paradisehill | CASSÉ | 1 | 0 | 0 | 0 |  |
| PelisPlus | CASSÉ | 1 | 0 | 0 | 0 |  |
| Piratexplay | CASSÉ | 1 | 0 | 0 | 0 |  |
| Playboy | CASSÉ | 1 | 0 | 0 | 0 |  |
| PlayVids | CASSÉ | 5 | 0 | 0 | 0 |  |
| Plex | CASSÉ | 4 | 0 | 0 | 0 |  |
| PMVHaven | CASSÉ | 4 | 0 | 0 | 0 |  |
| Porngrey | CASSÉ | 5 | 0 | 0 | 0 |  |
| Pornken | CASSÉ | 1 | 0 | 0 | 0 |  |
| PornL | CASSÉ | 1 | 0 | 0 | 0 |  |
| PornoLaba | CASSÉ | 3 | 0 | 0 | 0 |  |
| PornoTube | CASSÉ | 1 | 0 | 0 | 0 |  |
| PornTube | CASSÉ | 4 | 0 | 0 | 0 |  |
| Purstream | CASSÉ | 1 | 0 | 0 | 0 |  |
| Rakuten TV | CASSÉ | 1 | 0 | 0 | 0 |  |
| RealityKings | CASSÉ | 1 | 0 | 0 | 0 |  |
| RetroCrush | CASSÉ | 1 | 0 | 0 | 0 |  |
| Rusporn | CASSÉ | 1 | 0 | 0 | 0 |  |
| SadisFlix | CASSÉ | 1 | 0 | 0 | 0 |  |
| ScanManga | CASSÉ | 1 | 0 | 0 | 0 |  |
| Senpai Stream | CASSÉ | 2 | 0 | 0 | 0 |  |
| Spicevids | CASSÉ | 1 | 0 | 0 | 0 |  |
| SubsPlease | CASSÉ | 1 | 0 | 0 | 0 |  |
| Tabooporn | CASSÉ | 5 | 0 | 0 | 0 |  |
| TheFlixer | CASSÉ | 1 | 0 | 0 | 0 |  |
| Tirexo | CASSÉ | 1 | 0 | 0 | 0 |  |
| Toonstream | CASSÉ | 1 | 0 | 0 | 0 |  |
| TubePornClassic | CASSÉ | 3 | 0 | 0 | 0 |  |
| Tubi | CASSÉ | 1 | 0 | 0 | 0 |  |
| Twistys | CASSÉ | 1 | 0 | 0 | 0 |  |
| Txxx | CASSÉ | 1 | 0 | 0 | 0 |  |
| VoirFilm | CASSÉ | 1 | 0 | 0 | 0 |  |
| WeebCentral | CASSÉ | 1 | 0 | 0 | 0 |  |
| Wicked | CASSÉ | 1 | 0 | 0 | 0 |  |
| ZoneTelechargement | CASSÉ | 2 | 0 | 0 | 0 |  |
| AnimoFlix | officiel |  |  |  |  | hors canal (vérifié à la main) |
| Pack Extracteurs | officiel |  |  |  |  | hors canal (vérifié à la main) |

## Reproduire

```bash
node tools/live_probe.js --dir dist --concurrency 6 --json docs/verification-live.json
python3 tools/etat_des_sources.py
```
