# Sources en travaux — bilan par cause

Relevé du 2027-01-02 : **40 / 322** rendent un flux, `diag-v175-321.tsv`.
Canal vérifié : **128 / 131** (`diag-v174-131.tsv`).

| Cause | Sources | Part |
|---|---|---|
| fiche sans aucun lecteur | 145 | 45 % |
| lecteur embarqué non résolu | 44 | 14 % |
| catalogue vide | 83 | 26 % |
| bloqué (403 / captcha) | 7 | 2 % |
| autre erreur | 3 | 1 % |

Les causes sont comptées sur les sources EN ÉCHEC ; les totaux ne sont donc pas additifs avec les sources qui rendent un flux.

## fiche sans aucun lecteur — 145 source(s)

La fiche se charge mais ne contient ni `iframe` ni `<video>` : le lecteur est construit en JavaScript (React/Next) ou après une interaction. Vérifié sur 123movies, aki, anichi, anikage, animecloud : ni `iframe` ni `.m3u8` dans le HTML natif. **Travail par site** : ouvrir la fiche, suivre le bouton/`data-*` qui monte le lecteur, ou l'API interne.

- `123movies`, `1movies`, `1waves`, `7digital`, `adn`, `aki`
- `anichi`, `anikage`, `anikoto`, `animecloud`, `animedekho`, `animeflv`
- `animefreak`, `animeheaven`, `animekhor`, `animeko`, `animelab`, `animesalt`
- `animestars`, `animesuge`, `animeworld`, `animexin`, `anipm`, `anisnatch`
- `anistream`, `aniwaves`, `asurascans`, `audius`, `azmovies`, `bflix`
- `bigporn`, `cineb`, `cinefreak`, `cinemaflix`, `comizy`, `divicast`
- `documentaryheaven`, `documentarynet`, `documentarystorm`, `documentarytube`, `documentaryworld`, `donghuastream`
- `drtuber`, `efilm`, `empirestreaming`, `evilangel`, `filmstreaming`, `flamecomics`
- `fmovies`, `fmovies24`, `fmteam`, `fourkhdhub`, `freedocumentaryvault`, `fsonline`
- `goojara`, `gotaku`, `gowatch`, `happy2hub`, `hdhub4u`, `hdtoday`
- `hentaibee`, `hentaidude`, `hentainest`, `hentainexus`, `hentairead`, `hentaisun`
- `hindmoviez`, `hotmovs`, `hstream`, `hurawatch`, `hustler`, `idlix`
- `javguru`, `julesjordan`, `kanopy`, `kissasian`, `kitsu`, `koreaye`
- `latanime`, `mangabox`, `mangafire`, `mangafox`, `mangago`, `mangahere`
- `mangahill`, `mangakalot`, `mangaowl`, `mangapark`, `mangaplus`, `mangatop`
- `mangatown`, `moiflix`, `molotov`, `moviesdrive`, `moviesjoy`, `multimovies`
- `musicbrainz`, `myasiantv`, `myflixerz`, `nkiri`, `nyaa`, `obejrzyjto`
- `oneplay`, `onlyjerk`, `onscreens`, `oppaistream`, `otakutsu`, `papadustream`
- `pelisplus`, `pencurimovie`, `penthouse`, `perfectgonzo`, `phimmoi`, `pinkueiga`
- `piratexplay`, `plex`, `plutotv`, `pornl`, `pornokino`, `primewire`
- `private`, `qobuz`, `reanime`, `rouvideo`, `sadisflix`, `scanmanga`
- `scanvf`, `sextb`, `soundcloud`, `sportstream`, `spotify`, `theflixer`
- `toonstream`, `topcartoons`, `topdocumentaryfilms`, `totalsportek`, `tv5mondeplus`, `vegamovies`
- `voirfilm`, `weebcentral`, `wicked`, `wiflix`, `xfantazy`, `ymaal`
- `yts`

## lecteur embarqué non résolu — 44 source(s)

Un lecteur tiers est présent mais son extracteur manque ou ne suit pas la redirection. **Travail par hébergeur** : un seul extracteur sert souvent plusieurs sites.

- `allmovieland`, `animeav1`, `animejoy`, `animenosub`, `animepahe`, `animevost`
- `anirex`, `aniwatch`, `cinematerial`, `daftsex`, `dorcel`, `ehentai`
- `familyporn`, `freemusicarchive`, `freetube18`, `fullhdfilmizlesene`, `hd21`, `hentaihaven`
- `hentaihub`, `hentaimama`, `hentaitube`, `hentaiwave`, `iceporn`, `ivi`
- `javhd`, `javseen`, `jizzbunker`, `krx18`, `latestpornvideo`, `livetv`
- `mangabat`, `mangakawaii`, `maxporn`, `movies2watch`, `myanimelist`, `netporn`
- `onlyporn`, `perfectgirls`, `porngo`, `pornhat`, `porntop`, `putlockers`
- `rezka`, `underhentai`

## catalogue vide — 83 source(s)

Aucune carte dans les trois premières rubriques. Vérifier d'abord que le site répond (522/403 = fermé, rien à faire), puis la rubrique et le sélecteur de carte.

- `allpornstream`, `anilight`, `animedubhindi`, `animefox`, `animenova`, `animeonsen`
- `animesultra`, `animewave`, `bandcamp`, `bapphim`, `brokestraightboys`, `camwhoresbay`
- `cineby`, `cinestream`, `cinezone`, `cosxplay`, `desicinemas`, `discogs`
- `domgrav`, `dramacool`, `dulo`, `fapix`, `fivemovierulz`, `flemmix`
- `flixtor`, `gdriveplayer`, `gomovies`, `hahomoe`, `hanimetv`, `hdabla`
- `hdmovie2`, `hdsstreaming`, `hentaicloud`, `hentaimouse`, `hentaitv`, `hitomi`
- `hqcollect`, `hqporner`, `jamendo`, `javsb`, `kickassanime`, `kisskh`
- `lastfm`, `layarkaca`, `lelmanga`, `lookmovie`, `mangadex`, `mangagoat`
- `mangastream`, `movies123`, `muiflix`, `myflixer`, `naughtyamerica`, `nhentai`
- `nubilefilms`, `okru`, `onepace`, `paradisehill`, `perverzija`, `playboy`
- `playvids`, `porn36`, `pornhoarder`, `pornken`, `pornotube`, `porntrex`
- `porntube`, `purstream`, `rakutentv`, `retrocrush`, `rophim`, `rusporn`
- `senpaistream`, `sexking`, `spankbang`, `subsplease`, `supjav`, `tidal`
- `tirexo`, `topstreamfilm`, `whoreshub`, `yporn`, `zonetelechargement`

## bloqué (403 / captcha) — 7 source(s)

Le site refuse le harnais. L'application tente une WebView : ces sources peuvent fonctionner chez l'utilisateur même si la mesure échoue ici.

- `aniworld`, `chikianimation`, `filmsforaction`, `horny69`, `sex3`, `sexfilm`
- `xrares`

## autre erreur — 3 source(s)

Erreur non classée : à regarder au cas par cas.

- `adkami`, `cinetimes`, `ma-playlist-tv`

## Rend déjà un flux (à promouvoir après la porte)

- `18eu`, `4tube`, `abc`, `aflamk1`, `allclassicporn`, `animebinge`
- `animeidhentai`, `animekai`, `animeplay`, `anysex`, `brazzpw`, `daddylive`
- `documentaryarea`, `dudefilms`, `freepornsex`, `hclips`, `hentaiking`, `hentaiocean`
- `ixiporn`, `javmost`, `kissanime`, `m6plus`, `megakino`, `motchill`
- `movix`, `porneec`, `porngrey`, `pornhd3x`, `pornoland`, `roshytv`
- `sextv`, `spicevids`, `thepornbang`, `tubegalore`, `txxx`, `uncutmaza`
- `watchhentai`, `xalaflix`, `yesmovies`, `youperv`

Une source de cette liste ne sort des travaux qu'après `tools/verifie_promotion.js` : playlist `#EXTM3U`, type `video/*` ou frappe `ftyp` — jamais un simple 200.

