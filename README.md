# Endless Sea — canal Milly

Portage des sources CloudStream vers le format JavaScript d'Endless Sea
(moteur commun, une configuration par site) : **481 sources**.

## Deux canaux : ce qui marche, ce qui ne marche pas encore

La publication est coupée en deux listes, sur un seul critère : un flux
a-t-il été **lu en direct**, oui ou non. Une source dont le catalogue
s'affiche mais dont aucun flux n'a été résolu n'est pas dans le canal
vérifié — elle n'est pas perdue pour autant, elle est dans l'autre.

| Canal | Adresse | Entrées |
|---|---|---:|
| **Milly — extensions vérifiées** | `https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/index.json` | 147 |
| **Milly — en travaux** | `https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/en-travaux/index.json` | 334 |

Même dépôt, mêmes scripts : c'est la liste d'entrées qui change. Un abonné
au canal vérifié ne voit donc jamais arriver une source en chantier, et une
source réparée passe d'un canal à l'autre sans réinstallation.

## Ajouter un canal

Dans Endless Sea : **Paramètres → Dépôts → Ajouter**, puis colle l'adresse
du canal voulu :

```
https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/index.json                 # vérifié : un flux lu en direct
https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/en-travaux/index.json      # en travaux : à ne pas présenter comme fonctionnel
```

Les identifiants sont préfixés par `dev.endlesssea.milly.` : aucune
collision avec le dépôt officiel, les deux peuvent cohabiter.

## État publié

- index **v160**, mesure du 2026-12-31 ;
- canal vérifié : **147 entrées** ; canal en travaux : **334 entrées** ;
- **106** sources marquées 18+ dans le canal vérifié ;
- tailles et empreintes SHA-256 recalculées pour chaque script ;
- contrôle automatique en CI (`tools/validate_milly.py`, un appel par canal).

Listes nominatives : `docs/CANAL-VERIFIE.md` et `docs/CANAL-EN-TRAVAUX.md`.
Le pourquoi de la séparation et la marche à suivre : `docs/DEUX-CANAUX.md`.

État mesuré sur le réseau réel par `tools/live_probe.js` (les deux canaux) :

| Verdict | Extensions |
|---|---:|
| OK | 146 |
| PARTIEL | 229 |
| BLOQUÉ | 38 |
| CASSÉ | 67 |

Mesure portant sur les 482 sources du canal (les 35 extensions officielles
importées ne sont pas re-testées ici).

`OK` = catalogue, recherche et au moins un flux résolus ; `PARTIEL` =
catalogue lu mais aucun flux ; `BLOQUÉ` = refus HTTP/Cloudflare depuis
l'IP de mesure ; `CASSÉ` = aucun catalogue. Le détail par extension est
dans `docs/verification-live.json` et `docs/ETAT-DES-SOURCES.md`.

## Couverture mesurée

| Indicateur | Valeur |
|---|---:|
| Catalogues déclarés (toutes sources) | 464 |
| Sources avec une recherche qui rend des résultats | 142 / 147 |
| Serveurs (flux) résolus sur la première fiche testée | 626 |

Le détail par source (catalogues, cartes, recherche, serveurs) est dans
`docs/ETAT-DES-SOURCES.md`.

## Doublons avec le dépôt officiel

43 sources de ce canal portent le même site qu'une extension
du dépôt officiel. Les deux peuvent être installées, mais la version
officielle est maintenue et vérifiée à la main : à préférer.

| Extension du canal | Extension officielle |
|---|---|
| Anime-Sama | `dev.endlesssea.ext.animesama` |
| Beeg | `dev.endlesssea.ext.beeg` |
| Coflix | `dev.endlesssea.ext.coflix` |
| CpasMieux | `dev.endlesssea.ext.cpasmieux` |
| DrTuber | `dev.endlesssea.ext.drtuber` |
| EFukt | `dev.endlesssea.ext.efukt` |
| ePawg | `dev.endlesssea.ext.epawg` |
| EPorner | `dev.endlesssea.ext.eporner` |
| Frembed | `dev.endlesssea.ext.frembed` |
| FrenchStream | `dev.endlesssea.ext.frenchstream` |
| FullPorner | `dev.endlesssea.ext.fullporner` |
| GFsVids | `dev.endlesssea.ext.gfsvids` |
| HDSS | `dev.endlesssea.ext.hdss` |
| HeavyR | `dev.endlesssea.ext.heavyr` |
| HentaiVostFR | `dev.endlesssea.ext.hentaivostfr` |
| HentaiWorld | `dev.endlesssea.ext.hentaiworld` |
| Javtiful | `dev.endlesssea.ext.javtiful` |
| Maheir | `dev.endlesssea.ext.maheir` |
| MissAV | `dev.endlesssea.ext.missav` |
| MovieBox | `dev.endlesssea.ext.moviebox` |
| NoodleMagazine | `dev.endlesssea.ext.noodlemagazine` |
| Porn.com | `dev.endlesssea.ext.porncom` |
| Porn00 | `dev.endlesssea.ext.porn00` |
| PornDig | `dev.endlesssea.ext.porndig` |
| PornOne | `dev.endlesssea.ext.pornone` |
| Redgifs | `dev.endlesssea.ext.redgifs` |
| RedTube | `dev.endlesssea.ext.redtube` |
| Rule34video | `dev.endlesssea.ext.rule34video` |
| SexU | `dev.endlesssea.ext.sexu` |
| SexVid | `dev.endlesssea.ext.sexvid` |
| Thumbzilla | `dev.endlesssea.ext.thumbzilla` |
| TrendyPorn | `dev.endlesssea.ext.trendyporn` |
| Tube8 | `dev.endlesssea.ext.tube8` |
| UnusualPornX | `dev.endlesssea.ext.unusualpornx` |
| VostFree | `dev.endlesssea.ext.vostfree` |
| XChina | `dev.endlesssea.ext.xchina` |
| XHamster | `dev.endlesssea.ext.xhamster` |
| XNXX | `dev.endlesssea.ext.xnxx` |
| Xozilla | `dev.endlesssea.ext.xozilla` |
| XVideos | `dev.endlesssea.ext.xvideos` |
| Yesporn | `dev.endlesssea.ext.yesporn` |
| YouJizz | `dev.endlesssea.ext.youjizz` |
| YouPorn | `dev.endlesssea.ext.youporn` |

## Extensions

| Extension | Identifiant | Version | Langues | Types | 18+ | État |
|---|---|---|---|---|---:|---|
| Aagmaal | `dev.endlesssea.milly.ext.aagmaal` | 0.1.0 | en | MOVIE | oui | OK |
| AdultTube | `dev.endlesssea.milly.ext.adulttube` | 0.1.0 | en | MOVIE | oui | OK |
| Al4a | `dev.endlesssea.milly.ext.al4a` | 0.1.0 | en | MOVIE | oui | OK |
| Anime-Sama | `dev.endlesssea.milly.ext.animesama` | 0.4.0 | fr | ANIME | non | OK |
| AnimeGG | `dev.endlesssea.milly.ext.animegg` | 0.1.0 | en | ANIME | non | OK |
| BadTv | `dev.endlesssea.milly.ext.badtv` | 0.1.0 | en | MOVIE | non | OK |
| BangBros | `dev.endlesssea.milly.ext.bangbros` | 0.1.0 | en | MOVIE | oui | OK |
| Beeg | `dev.endlesssea.milly.ext.beeg` | 1.2.0 | en | MOVIE | oui | OK |
| BigPorn | `dev.endlesssea.milly.ext.bigporn` | 0.1.0 | en | MOVIE | oui | OK |
| BlogDePelis | `dev.endlesssea.milly.ext.blogdepelis` | 0.1.0 | en | MOVIE | non | OK |
| Coflix | `dev.endlesssea.milly.ext.coflix` | 0.1.0 | fr | MOVIE | non | OK |
| CornHub | `dev.endlesssea.milly.ext.cornhub` | 0.1.0 | en | MOVIE | oui | OK |
| CpasMieux | `dev.endlesssea.milly.ext.cpasmieux` | 2.1.0 | fr | MOVIE, SERIES, ANIME | non | OK |
| Cumlouder | `dev.endlesssea.milly.ext.cumlouder` | 0.1.0 | en | MOVIE | oui | OK |
| DaftSex | `dev.endlesssea.milly.ext.daftsex` | 0.1.0 | en | MOVIE | oui | OK |
| Desihub | `dev.endlesssea.milly.ext.desihub` | 0.1.0 | en | MOVIE | oui | OK |
| Desisins | `dev.endlesssea.milly.ext.desisins` | 0.1.0 | en | MOVIE | oui | OK |
| DigitalPlayground | `dev.endlesssea.milly.ext.digitalplayground` | 0.1.0 | en | MOVIE | oui | OK |
| DirtyShip | `dev.endlesssea.milly.ext.dirtyship` | 0.1.0 | en | MOVIE | oui | OK |
| Doeda | `dev.endlesssea.milly.ext.doeda` | 0.1.0 | en | MOVIE | oui | OK |
| DrTuber | `dev.endlesssea.milly.ext.drtuber` | 0.1.0 | en | MOVIE | oui | OK |
| EffedUpMovies | `dev.endlesssea.milly.ext.effedupmovies` | 0.1.0 | en | MOVIE | non | OK |
| EFukt | `dev.endlesssea.milly.ext.efukt` | 0.1.0 | en | MOVIE | oui | OK |
| ePawg | `dev.endlesssea.milly.ext.epawg` | 0.1.0 | en | MOVIE | oui | OK |
| EPorner | `dev.endlesssea.milly.ext.eporner` | 2.0.0 | en | MOVIE | oui | OK |
| EroticMV | `dev.endlesssea.milly.ext.eroticmv` | 0.1.0 | en | MOVIE | oui | OK |
| EroticTube | `dev.endlesssea.milly.ext.erotictube` | 0.1.0 | en | MOVIE | oui | OK |
| Evooli | `dev.endlesssea.milly.ext.evooli` | 0.1.0 | en | MOVIE | non | OK |
| FapGoat | `dev.endlesssea.milly.ext.fapgoat` | 0.1.0 | en | MOVIE | non | OK |
| Freeporno | `dev.endlesssea.milly.ext.freeporno` | 0.1.0 | en | MOVIE | oui | OK |
| FreeUsePorn | `dev.endlesssea.milly.ext.freeuseporn` | 0.1.0 | en | MOVIE | oui | OK |
| FreeVideo | `dev.endlesssea.milly.ext.freevideo` | 0.1.0 | en | MOVIE | non | OK |
| Frembed | `dev.endlesssea.milly.ext.frembed` | 2.2.0 | fr | MOVIE, SERIES | non | OK |
| FrenchStream | `dev.endlesssea.milly.ext.frenchstream` | 2.2.0 | fr | MOVIE, SERIES, ANIME | non | OK |
| FullPorner | `dev.endlesssea.milly.ext.fullporner` | 0.1.0 | en | MOVIE | oui | OK |
| Fulltube | `dev.endlesssea.milly.ext.fulltube` | 0.1.0 | en | MOVIE | oui | OK |
| FXPrnHD | `dev.endlesssea.milly.ext.fxprnhd` | 0.1.0 | en | MOVIE | oui | OK |
| Fyptt | `dev.endlesssea.milly.ext.fyptt` | 0.1.0 | en | MOVIE | non | OK |
| GFsVids | `dev.endlesssea.milly.ext.gfsvids` | 0.1.0 | en | MOVIE | oui | OK |
| HD-EasyPorn | `dev.endlesssea.milly.ext.hdeasyporn` | 0.1.0 | en | MOVIE | oui | OK |
| HD21 | `dev.endlesssea.milly.ext.hd21` | 0.1.0 | en | MOVIE | non | OK |
| HDSS | `dev.endlesssea.milly.ext.hdss` | 2.1.0 | fr | MOVIE, SERIES | non | OK |
| HeavyR | `dev.endlesssea.milly.ext.heavyr` | 0.1.0 | en | MOVIE | oui | OK |
| Hellporno | `dev.endlesssea.milly.ext.hellporno` | 0.1.0 | en | MOVIE | oui | OK |
| HentaiBear | `dev.endlesssea.milly.ext.hentaibear` | 0.1.0 | en | ANIME | oui | OK |
| HentaiCity | `dev.endlesssea.milly.ext.hentaicity` | 0.1.0 | en | ANIME | oui | OK |
| HentaiFox | `dev.endlesssea.milly.ext.hentaifox` | 0.1.0 | en | ANIME | oui | OK |
| HentaiLand | `dev.endlesssea.milly.ext.hentailand` | 0.1.0 | en | ANIME | oui | OK |
| HentaiMoon | `dev.endlesssea.milly.ext.hentaimoon` | 0.1.0 | en | ANIME | oui | OK |
| HentaiPlay | `dev.endlesssea.milly.ext.hentaiplay` | 0.1.0 | en | ANIME | oui | OK |
| HentaiPro | `dev.endlesssea.milly.ext.hentaipro` | 0.1.0 | en | ANIME | oui | OK |
| HentaiStream | `dev.endlesssea.milly.ext.hentaistream` | 0.1.0 | en | ANIME | oui | OK |
| HentaiVideo | `dev.endlesssea.milly.ext.hentaivideo` | 0.1.0 | en | ANIME | oui | OK |
| HentaiVostFR | `dev.endlesssea.milly.ext.hentaivostfr` | 2.0.0 | fr | ANIME | oui | OK |
| HentaiWorld | `dev.endlesssea.milly.ext.hentaiworld` | 0.1.0 | en | ANIME | oui | OK |
| HiAnime | `dev.endlesssea.milly.ext.hianime` | 0.1.0 | en | ANIME | non | OK |
| HiWebXSeries | `dev.endlesssea.milly.ext.hiwebxseries` | 0.1.0 | fr | MOVIE | non | OK |
| HobyBuchanon | `dev.endlesssea.milly.ext.hobybuchanon` | 0.1.0 | en | MOVIE | non | OK |
| Iceporn | `dev.endlesssea.milly.ext.iceporn` | 0.1.0 | en | MOVIE | oui | OK |
| InternetChicks | `dev.endlesssea.milly.ext.internetchicks` | 0.1.0 | en | MOVIE | non | OK |
| Javtiful | `dev.endlesssea.milly.ext.javtiful` | 0.1.0 | en | MOVIE | oui | OK |
| Javx | `dev.endlesssea.milly.ext.javx` | 0.1.0 | en | MOVIE | oui | OK |
| JizzBunker | `dev.endlesssea.milly.ext.jizzbunker` | 0.1.0 | en | MOVIE | non | OK |
| Kalite18 | `dev.endlesssea.milly.ext.kalite18` | 0.1.0 | en | MOVIE | oui | OK |
| KinkySpa | `dev.endlesssea.milly.ext.kinkyspa` | 0.1.0 | en | MOVIE | non | OK |
| Kopeda | `dev.endlesssea.milly.ext.kopeda` | 0.1.0 | en | MOVIE | non | OK |
| KoreanPornMovie | `dev.endlesssea.milly.ext.koreanpornmovie` | 0.1.0 | en | MOVIE | oui | OK |
| LetMeJerk | `dev.endlesssea.milly.ext.letmejerk` | 0.1.0 | en | MOVIE | non | OK |
| Maheir | `dev.endlesssea.milly.ext.maheir` | 0.1.0 | en | MOVIE | non | OK |
| Mangoporn | `dev.endlesssea.milly.ext.mangoporn` | 0.1.0 | en | MOVIE | oui | OK |
| MegaTube | `dev.endlesssea.milly.ext.megatube` | 0.1.0 | en | MOVIE | oui | OK |
| MilfNut | `dev.endlesssea.milly.ext.milfnut` | 0.1.0 | en | MOVIE | oui | OK |
| MissAV | `dev.endlesssea.milly.ext.missav` | 2.0.0 | ja, en | MOVIE | oui | OK |
| Mofos | `dev.endlesssea.milly.ext.mofos` | 0.1.0 | en | MOVIE | non | OK |
| MovieBox | `dev.endlesssea.milly.ext.moviebox` | 0.1.0 | en | MOVIE | non | OK |
| NekoSama | `dev.endlesssea.milly.ext.nekosama` | 0.1.0 | en | ANIME | non | OK |
| NoodleMagazine | `dev.endlesssea.milly.ext.noodlemagazine` | 0.1.0 | en | MOVIE | oui | OK |
| Notmik | `dev.endlesssea.milly.ext.notmik` | 0.1.0 | en | MOVIE | non | OK |
| Onlyjerk | `dev.endlesssea.milly.ext.onlyjerk` | 0.1.0 | en | MOVIE | non | OK |
| Pack Extracteurs Milly | `dev.endlesssea.milly.pack.extractors.milly` | 1.15.0 | fr | — | non | CASSÉ |
| Papystreaming | `dev.endlesssea.milly.ext.papystreaming` | 0.1.0 | fr | MOVIE | non | OK |
| Pinoymoviepedia | `dev.endlesssea.milly.ext.pinoymoviepedia` | 0.1.0 | en | MOVIE | non | OK |
| PMVHaven | `dev.endlesssea.milly.ext.pmvhaven` | 0.1.0 | en | MOVIE | non | OK |
| Porn.com | `dev.endlesssea.milly.ext.porncom` | 0.1.0 | en | MOVIE | oui | OK |
| Porn00 | `dev.endlesssea.milly.ext.porn00` | 0.1.0 | en | MOVIE | oui | OK |
| Porn300 | `dev.endlesssea.milly.ext.porn300` | 0.1.0 | en | MOVIE | oui | OK |
| PornBimbo | `dev.endlesssea.milly.ext.pornbimbo` | 0.1.0 | en | MOVIE | oui | OK |
| PornDig | `dev.endlesssea.milly.ext.porndig` | 0.1.0 | en | MOVIE | oui | OK |
| PornDroid | `dev.endlesssea.milly.ext.porndroid` | 0.1.0 | en | MOVIE | oui | OK |
| PornFlip | `dev.endlesssea.milly.ext.pornflip` | 0.1.0 | en | MOVIE | oui | OK |
| PornKai | `dev.endlesssea.milly.ext.pornkai` | 0.1.0 | en | MOVIE | oui | OK |
| Pornmz | `dev.endlesssea.milly.ext.pornmz` | 0.1.0 | en | MOVIE | oui | OK |
| Pornobae | `dev.endlesssea.milly.ext.pornobae` | 0.1.0 | en | MOVIE | oui | OK |
| PornoFlix | `dev.endlesssea.milly.ext.pornoflix` | 0.1.0 | en | MOVIE | oui | OK |
| PornoHub | `dev.endlesssea.milly.ext.pornohub` | 0.1.0 | en | MOVIE | oui | OK |
| PornoKing | `dev.endlesssea.milly.ext.pornoking` | 0.1.0 | en | MOVIE | oui | OK |
| PornoLaba | `dev.endlesssea.milly.ext.pornolaba` | 0.1.0 | en | MOVIE | oui | OK |
| PornOne | `dev.endlesssea.milly.ext.pornone` | 0.1.0 | en | MOVIE | oui | OK |
| Pornslash | `dev.endlesssea.milly.ext.pornslash` | 0.1.0 | en | MOVIE | oui | OK |
| Porntotal | `dev.endlesssea.milly.ext.porntotal` | 0.1.0 | en | MOVIE | oui | OK |
| PornVideos | `dev.endlesssea.milly.ext.pornvideos` | 0.1.0 | en | MOVIE | oui | OK |
| PornWatch | `dev.endlesssea.milly.ext.pornwatch` | 0.1.0 | en | MOVIE | oui | OK |
| PornZone | `dev.endlesssea.milly.ext.pornzone` | 0.1.0 | en | MOVIE | oui | OK |
| RareFilmm | `dev.endlesssea.milly.ext.rarefilmm` | 0.1.0 | en | MOVIE | non | OK |
| RealityKings | `dev.endlesssea.milly.ext.realitykings` | 0.1.0 | en | MOVIE | oui | OK |
| Redgifs | `dev.endlesssea.milly.ext.redgifs` | 0.2.0 | en | MOVIE | oui | OK |
| RedPorn | `dev.endlesssea.milly.ext.redporn` | 0.1.0 | en | MOVIE | oui | OK |
| RedTube | `dev.endlesssea.milly.ext.redtube` | 0.1.0 | en | MOVIE | oui | OK |
| Rule34video | `dev.endlesssea.milly.ext.rule34video` | 0.1.0 | en | MOVIE | oui | OK |
| Samehadaku | `dev.endlesssea.milly.ext.samehadaku` | 0.1.0 | en | ANIME | non | OK |
| SexHD | `dev.endlesssea.milly.ext.sexhd` | 0.1.0 | en | MOVIE | oui | OK |
| SexTube | `dev.endlesssea.milly.ext.sextube` | 0.1.0 | en | MOVIE | oui | OK |
| SexU | `dev.endlesssea.milly.ext.sexu` | 0.1.0 | en | MOVIE | oui | OK |
| SexVid | `dev.endlesssea.milly.ext.sexvid` | 0.1.0 | en | MOVIE | oui | OK |
| SunPorno | `dev.endlesssea.milly.ext.sunporno` | 0.1.0 | en | MOVIE | oui | OK |
| Taboodaddy | `dev.endlesssea.milly.ext.taboodaddy` | 0.1.0 | en | MOVIE | oui | OK |
| Tabooporn | `dev.endlesssea.milly.ext.tabooporn` | 0.1.0 | en | MOVIE | oui | OK |
| Thumbzilla | `dev.endlesssea.milly.ext.thumbzilla` | 0.1.0 | en | MOVIE | oui | OK |
| ToonTales | `dev.endlesssea.milly.ext.toontales` | 0.1.0 | en | ANIME | non | OK |
| TrendyPorn | `dev.endlesssea.milly.ext.trendyporn` | 0.1.0 | en | MOVIE | oui | OK |
| Tube8 | `dev.endlesssea.milly.ext.tube8` | 0.1.0 | en | MOVIE | oui | OK |
| Tubi | `dev.endlesssea.milly.ext.tubi` | 0.1.0 | en | MOVIE | non | OK |
| TurkPorno | `dev.endlesssea.milly.ext.turkporno` | 0.1.0 | en | MOVIE | oui | OK |
| Twistys | `dev.endlesssea.milly.ext.twistys` | 0.1.0 | en | MOVIE | oui | OK |
| Uncut99 | `dev.endlesssea.milly.ext.uncut99` | 0.1.0 | en | MOVIE | oui | OK |
| UnderHentai | `dev.endlesssea.milly.ext.underhentai` | 0.1.0 | en | ANIME | oui | OK |
| UnusualPornX | `dev.endlesssea.milly.ext.unusualpornx` | 0.1.0 | en | MOVIE | oui | OK |
| VideoPorn | `dev.endlesssea.milly.ext.videoporn` | 0.1.0 | en | MOVIE | oui | OK |
| Vlxx | `dev.endlesssea.milly.ext.vlxx` | 0.1.0 | en | MOVIE | oui | OK |
| VoirAnime | `dev.endlesssea.milly.ext.voiranime` | 0.1.0 | en | ANIME | non | OK |
| VostFree | `dev.endlesssea.milly.ext.vostfree` | 2.3.0 | fr | ANIME, MOVIE, SERIES | non | OK |
| WatchPorn | `dev.endlesssea.milly.ext.watchporn` | 0.1.0 | en | MOVIE | oui | OK |
| XChina | `dev.endlesssea.milly.ext.xchina` | 0.2.0 | en | MOVIE | oui | OK |
| XHamster | `dev.endlesssea.milly.ext.xhamster` | 0.1.0 | en | MOVIE | oui | OK |
| XMoviesForYou | `dev.endlesssea.milly.ext.xmoviesforyou` | 0.1.0 | en | MOVIE | non | OK |
| XNalgas | `dev.endlesssea.milly.ext.xnalgas` | 0.1.0 | en | MOVIE | oui | OK |
| XNXX | `dev.endlesssea.milly.ext.xnxx` | 0.2.0 | en | MOVIE | oui | OK |
| Xozilla | `dev.endlesssea.milly.ext.xozilla` | 0.1.0 | en | MOVIE | oui | OK |
| Xpaja | `dev.endlesssea.milly.ext.xpaja` | 0.1.0 | en | MOVIE | oui | OK |
| XVideos | `dev.endlesssea.milly.ext.xvideos` | 0.1.0 | en | MOVIE | oui | OK |
| XXXParodyHD | `dev.endlesssea.milly.ext.xxxparodyhd` | 0.1.0 | en | MOVIE | oui | OK |
| XXXVideos | `dev.endlesssea.milly.ext.xxxvideos` | 0.1.0 | en | MOVIE | oui | OK |
| Yesporn | `dev.endlesssea.milly.ext.yesporn` | 0.1.0 | en | MOVIE | oui | OK |
| Yespornplease | `dev.endlesssea.milly.ext.yespornplease` | 0.1.0 | en | MOVIE | oui | OK |
| YouJizz | `dev.endlesssea.milly.ext.youjizz` | 0.1.0 | en | MOVIE | oui | OK |
| YouPorn | `dev.endlesssea.milly.ext.youporn` | 0.1.0 | en | MOVIE | oui | OK |
| ZDKSerials | `dev.endlesssea.milly.ext.zdkserials` | 0.1.0 | en | SERIES | non | OK |

Les 334 autres sources (flux non vérifié) sont listées
dans `docs/CANAL-EN-TRAVAUX.md` et publiées dans le canal
`https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/en-travaux/index.json`.

## Validation avant publication

```bash
python3 tools/validate_milly.py --index index.json --channel VERIFIED --cross en-travaux/index.json
python3 tools/validate_milly.py --index en-travaux/index.json --channel EXPERIMENTAL --cross index.json
for script in dist/*.js; do node --check "$script"; done
node tools/live_probe.js --dir dist --concurrency 10 --json docs/verification-live.json
```

## Signaler une source cassée

Ouvre une issue avec : le nom de l'extension, l'étape en échec (catalogue,
recherche, fiche, lecture) et le message affiché dans Diagnostics. Ne publie
jamais de cookie, jeton, URL vidéo signée ou information de compte.

## Licence

GPL-3.0, comme le dépôt officiel et les sources CloudStream d'origine.
