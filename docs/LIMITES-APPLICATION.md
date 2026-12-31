# Limites de l'application — ce que le canal ne peut pas faire, et pourquoi

**Mesuré le 2026-12-30** (canal v138, 483 entrées). Chaque limite ci-dessous est
adossée à une observation faite pendant les passes W à AD, pas à une supposition.
Les chiffres viennent de `audit/verification-live.json` et de `ETAT-DES-LIEUX.md`.

---

## 1. Le bac à sable des extensions n'exécute pas de JavaScript de page

Une extension reçoit du **texte** et rend des **adresses**. Elle ne peut pas
exécuter le script du site.

| Ce qui est disponible | Ce qui ne l'est pas |
|---|---|
| `http.get`, `http.getFull`, `http.post`, `http.postFull` | pas de `HEAD`, pas de WebSocket, pas de flux en continu |
| `html.select` (sélecteurs type jQuery) | pas de DOM vivant, pas de `onclick` |
| `setting`, `encodeUrl`/`decodeUrl`, `base64Url*` | pas d'`atob` / `btoa` |
| `crypto.getRandomValues` | **pas de `crypto.subtle`** (aucun AES, aucun ECDSA natif) |
| `extractors.resolve` (le pack) | pas de module natif, pas de binaire |

**Conséquences mesurées**

- **MegaPlay** (AnimeKai) : le flux est en AES-256-CBC. Sans `crypto.subtle`, il a
  fallu **réécrire l'AES en JavaScript pur** dans le pack (tables GF(2⁸), base64url
  à la main). Ça marche — mais c'est 120 lignes pour un déchiffrement qui tiendrait
  en 3 avec WebCrypto.
- **AniWatch** (`mfw09.org`, `ntwwju5fb.org`) : le lecteur exige une **attestation**
  — paire de clés éphémère, signature du `nonce` serveur, `public_key` renvoyée.
  Signer en ECDSA P-256 sans WebCrypto supposerait de réécrire la courbe entière.
  **Piste close** pour cette raison précise.
- Les pages construites côté client (**HiAnime**, **Wiflix**, **VidCore**) ne
  laissent aucune adresse de lecteur dans le HTML : le bac à sable n'a rien à lire.
  Prouvé au banc Playwright : le navigateur, lui, déclenche des requêtes que le
  simple HTTP ne voit jamais.

## 2. Aucun navigateur : captcha, Cloudflare, anti-robot

| Site | Ce qui est renvoyé à une requête simple |
|---|---|
| `voe.sx/e/<id>` | **403**, 902 octets |
| `playmogo.com/e/<id>` | page **Cloudflare Turnstile** |
| `aniworld.bbflix.stream` | `CaptchaRequired: serveurs protégés` |
| `vidcore.io` | couche `_protection/v3/…/manifest.vfm` + sections chiffrées |
| `dailymotion`, `ok.ru`, `plex`, `tubi` | page applicative, flux derrière compte ou DRM |

Un captcha **est** la limite : il n'y a pas de « contournement propre » à écrire
dans une extension. Ces sources restent BLOQUÉ/PARTIEL, avec le motif consigné.

## 3. Pas de session persistante

Les cookies ne sont **pas** gérés par le canal : une extension qui en a besoin les
recopie à la main dans un en-tête (`asGet(url, referer, cookie)` pour Anime-Sama).
Il n'y a pas de bocal partagé entre appels, donc :

- pas de site qui demande une **connexion** (Private, PerfectGonzo, Dorcel, Plex…) ;
- pas de jeton lié à une **session** qu'il faudrait renouveler ;
- les jetons **liés à l'IP** (Uqload, DoodStream) fonctionnent parce qu'ils sont
  courts — mais expirent en quelques heures, d'où des flux qui « marchent puis non ».

## 4. Formats : MP4 / HLS seulement

`directLinksFrom` n'accepte que `.mp4`, `.webm`, `.m3u8`. Le **DASH** (`.mpd`) est
explicitement écarté. Une source qui n'offre que du DASH ou du DRM Widevine ne
donnera jamais de flux lisible, même avec un extracteur parfait.

C'est ce qui condamne les plateformes payantes (Plex, Tubi, Kanopy, Rakuten TV…)
et une bonne part des 74 PARTIEL « aucun lecteur dans la page ».

## 5. Le canal lit du texte, pas des octets

`http.getFull` rend `body` en **chaîne**. Aucune extension ne peut analyser un
fichier binaire (en-têtes MP4, init segments). Toute logique qui demanderait de
lire des octets est hors de portée.

C'est la raison de la **garde moteur** ajoutée en v137 : une URL qui *est* déjà un
fichier vidéo n'est plus téléchargée comme une page (le fichier Porn300 pèse
**87 Mo**) — on la rend telle quelle.

## 6. Les domaines tournent, le code ne tourne pas avec eux

Beaucoup de lecteurs changent de domaine toutes les quelques semaines :
`mfw09.org`, `ntwwju5fb.org`, `maxstream.org`, `frembed.blog/cv/lol/rest/top/xyz`,
`vidmoly.biz/net/to/sx`, `uqload.vc`…

- quand le lecteur expose une **API** (Frembed), une liste de domaines dans le pack
  suffit (v136 : Hdss réparé) ;
- quand le domaine tourne **sans API** (AniWatch), il n'y a rien à écrire : deviner
  le domaine du jour n'est pas une stratégie.

## 7. Limites de périmètre assumées

- **Pas de manga / d'image par image** (consigne produit) : 29 sources sorties du
  paquet vidéo, listées dans `HORS-PERIMETRE-VIDEO.md`.
- **Pas de redirection vers un service commercial** (consigne) : quand un site ne
  propose qu'un lien Crunchyroll (Adkami), le verdict reste PARTIEL et le motif est
  écrit — on ne remplace pas un site par un autre.
- **Pas de géo-contournement** : les 38 BLOQUÉ le sont par blocage régional, captcha
  ou compte obligatoire ; on ne proxifie pas.

## 8. Ce que l'application fait très bien (à l'inverse)

Pour être juste, la même architecture est excellente là où les sites sont simple :

- HTML statique + liens d'épisodes → Anime-Sama, NekoSama, VostFree, Coflix,
  CpasMieux, FrenchStream… (les 181 OK) ;
- **API JSON publique** → MangaKawaii-like, NekoSama (`search.json`), HdHub4u
  (Typesense), Frembed (`/api/films`), MegaPlay (`/stream/getSources`) ;
- **obfuscation légère mais décodable** → c'est le terrain de jeu idéal : le
  déchiffrement AES de MegaPlay ou le `links[]` de Frembed se font en quelques
  dizaines de lignes, sans navigateur.

## 9. Conclusion honnête

| Barrière | Franchissable dans le canal ? |
|---|---|
| HTML à parser, liens à suivre | **oui** |
| API JSON, même cachée derrière un en-tête | **oui** (MegaPlay : `X-Requested-With`) |
| Chiffrement symétrique simple | **oui**, en réécrivant l'AES en JS pur |
| Pages construites par JavaScript | **non** (pas de moteur JS) |
| Captcha / Turnstile | **non** |
| Attestation signée (ECDSA) | **non** (pas de WebCrypto) |
| Compte, DRM, DASH, géo-blocage | **non** |

Sur les 483 entrées : **181 OK**, **148 PARTIEL** dont **131 sans flux à donner**
(le site n'en met pas, ou n'en met que derrière un lecteur inaccessible),
**116 CASSÉ** (le site lui-même est en panne), **38 BLOQUÉ**.
Autrement dit : le canal a récupéré à peu près tout ce qui était récupérable sans
navigateur ni compte — le reste demande des capacités que le bac à sable n'a pas.

## 10. Langue et vitesse : deux champs que le canal ne remplissait pas

Deux retours d'usage de la passe AG, mesurés et corrigés ; ils tiennent à la
façon dont l'application lit une fiche, plus qu'aux sites.

**La langue.** L'écran de lecture n'écrit « VF », « VOSTFR » ou « VO » qu'à
partir de `audioLangs` (fiche) et `audioLang` (épisode, puis lien). Le moteur du
canal ne remplissait **jamais** ces champs : zéro occurrence dans `engine.js`
avant cette passe. Résultat : l'application affichait « original » partout, y
compris sur Anime-Sama qui ne sert que du VOSTFR. Le moteur pose maintenant la
langue à partir de la charge utile de l'épisode (`lang`) ou d'un indice explicite
dans le titre (« VOSTFR », « VF », « VFQ », « VO ») — sans jamais l'inventer.

**Ce que la langue ne peut pas créer.** `animes-sama.fr` ne diffuse pas de VF :
sur dix titres testés le 30/12 (One Piece, Naruto, Fairy Tail, Death Note,
One Punch Man, L'Attaque des Titans, Dragon Ball Z, Demon Slayer, Jujutsu
Kaisen, My Hero Academia), les seuls liens `/vf` sont des `…/scan/vf`, c'est-à-dire
des **scans**, hors périmètre vidéo. Une fiche Anime-Sama restera donc VOSTFR :
la VF se prend sur une source qui la sert (VostFree pour les animes en VF,
Frembed pour les séries et films), pas en forçant l'étiquette.

**La vitesse.** `Promise.all` attend le plus lent : un seul hébergeur muet tenait
toute la lecture (sibnet, 10 265 ms puis code 0 sur VostFree), et l'application
abandonne bien avant. La résolution groupée rend maintenant la main dès qu'elle a
de quoi lire (budget 1 200 ms si deux serveurs ont répondu, 2 500 ms pour un seul,
9 000 ms si rien n'est encore arrivé), en laissant filer les requêtes en cours.
Mesure : 10 801 / 11 050 ms → 3 872 / 4 705 ms sur le même épisode, même résultat.

---

## Correctif de lecture (31/12/2026) — deux limites ci-dessus sont périmées

Ce document date de la v138. En relisant la source **2.0.33**, deux affirmations
sont fausses et ne doivent plus servir de base à un diagnostic :

| Affirmation v138 | Réalité 2.0.33 (référence) |
|---|---|
| « pas de `crypto.subtle` (aucun AES, aucun ECDSA natif) » | le pont expose `crypto.md5`, `sha256`, `hmacSha256`, `aesCbcDecrypt`, `aesGcmDecrypt` (`JsProviderEngine.kt:581-621`) ; **seul ECDSA manque** |
| « cookies non gérés par le canal » | `http.cookies(host)` **lit** le bocal (`ExtensionContext.kt:56`) ; c'est l'**écriture** qui manque |

Les limites qui restent vraies : pas d'exécution du JavaScript de page (donc pas
de catalogue rendu côté client), pas de DOM vivant, pas de module natif, pas de
contournement de CAPTCHA côté extension.

Dossier détaillé et correctifs proposés : `livraisons/app-correctifs/`.

---

## Le runtime JavaScript de l'application (mesuré le 31/12/2026)

Jusqu'ici, toutes mes mesures tournaient sous Node. Ce n'est pas le runtime de
l'application : les extensions `.js` sont exécutées par **QuickJS**
(`com.dokar.quickjs`, `JsProviderEngine.kt:3`), et le binaire livré dans
`quickjs-kt-android-1.0.0-alpha13.aar` date du **14/02/2024**.

Contenu réel du moteur, relevé dans `libquickjs.so` (arm64-v8a) :

| Symbole | Présent | Conséquence pour une extension |
|---|---|---|
| `JSON`, `Math`, `Date`, `Promise`, `BigInt`, `Map`, `Set`, `RegExp`, `encodeURIComponent` | oui | normal |
| `URL`, `URLSearchParams` | **non** | pas d'analyse d'URL par la norme WHATWG |
| `TextEncoder`, `TextDecoder` | **non** | conversion UTF-8 à écrire soi-même |
| `setTimeout`, `setInterval`, `queueMicrotask` | **non** | aucun report d'exécution |
| `Buffer`, `Intl`, `structuredClone` | **non** | pas d'API Node, pas d'internationalisation |
| `crypto.subtle`, `crypto.getRandomValues` | **non** | le pont expose `crypto.atob/btoa/md5/sha256/hmacSha256/aesCbcDecrypt/aesGcmDecrypt`, **rien d'autre** |
| `console`, `http`, `html`, `extractors`, `setting`, `atob`, `btoa`, `encodeUrl`, `decodeUrl`, `dom` | oui (pont) | les seuls globals offerts |

Ce que cela coûtait, concrètement :

1. Le moteur du canal appelait `new URL(...)` à **douze** endroits. Dans
   l'application, chacun lève `ReferenceError`. Corrigé : analyseur d'URL écrit
   à la main (`analyserUrl`), sans dépendance.
2. L'échéance de résolution (`withDeadline`) s'appuyait sur `setTimeout`.
   Corrigé : `apres()` teste la disponibilité avant d'appeler.
3. Le pack extracteurs décodait l'UTF-8 avec `TextEncoder`/`TextDecoder` pour
   MegaPlay : `ReferenceError` au premier déchiffrement. Corrigé : UTF-8 en
   JS pur (`mpUtf8Bytes` / `mpUtf8Text`).
4. Ma sonde injectait `URL`, `setTimeout`, `TextEncoder`, `Buffer`, `Intl` et
   `crypto.webcrypto` dans son bac à sable. Elle créditait donc des sources que
   l'application refuse, et condamnait des sources qui marchent (nos appels
   `crypto.md5`, `crypto.sha256`, `crypto.aesCbcDecrypt`). Corrigé : la sonde
   n'expose plus que le pont de l'application (`--legacy-sandbox` permet de
   reproduire les anciens chiffres).
5. Un script **officiel** garde un `setTimeout` non protégé (`frembed.js`,
   `dist/frembed.js:387`, plus un `withDeadline` recopié ligne 1066) : défaut
   hérité de l'amont, signalé à l'auteur, pas modifié chez lui.

Contrôle reproductible : `node tools/test_runtime_quickjs.js --dir dist`.

## Ce que ces limites coûtent, chiffré (passe AR, 31/12)

Les 151 sources « catalogue plein, zéro lien » ont été classées par ce qu'on
trouve réellement dans leur HTML (`audit/page-signals.json`) :

| Ce qu'il faudrait pour les ouvrir | Sources | Ce que l'appli peut faire aujourd'hui |
|---|---:|---|
| Une **page rendue** (flux posé par XHR ou par script) | **42** `api_appel` + **19** `lecteur_js` + **8** iframes sans `src` | rien : QuickJS n'exécute pas le JS de la page |
| Rien : le lecteur est déjà dans le HTML | 15 (`iframe_seul` avec vrai lecteur) | résolution par le pack, quand l'hôte est couvert |
| Rien : la page ne contient aucun média | 43 `rien` + 16 iframes publicitaires | rien à faire |

**Conclusion pour l'application** : le levier P1 reste `http.getRendered`
(WebView ou équivalent) — il concerne **69 sources** à lui seul, soit plus que
tout ce que le pack peut gagner en ajoutant des hébergeurs. Le palier suivant,
côté extensions, est de traiter les 15 `src_lecteur` (hôtes non couverts :
`mfw09`, `plextream`, `videasy`, `my3cloud`, `videoscdn`, `crawl.team`…), un
extracteur par hôte.

## Lecteurs fermés : inventaire mesuré (passe AW, canal v154)

Ces lecteurs ne rendent pas de flux extractible depuis l'application ; ce n'est
pas un défaut de nos extensions, et il ne sert à rien de les recompter comme
« à réparer ».

| Lecteur | Nature | Sources |
|---|---|---|
| `my3cloud.com` | DoodStream + **Cloudflare Turnstile** (sitekey `0x4AAAAAACFq32tMjwLTJaKk`) | latestpornvideo, sexfilm, happy2hub |
| `mfw09.org`, `ntwwju5fb.org` | même captcha, page de 4,7 ko | aniwatch |
| `api.datavex.ws` | **410 Gone** | rezka |
| `vidy.st`, `vidcore.io`, `vidsrc.sh` | lecteurs pilotés en JS (aucune source dans le HTML) | movies2watch |
| `videoscdn.online` | SDK JS propriétaire (`api_v2_bootstrap_failed`) | netporn |
| `plextream.work` | 403 / jeton de courte durée | banglaplex |
| `porntop.com/embed.php` | gabarit JS (`video_url: "/video/{video_id}/…"`) | porntop |
| `megaplay.buzz` (flux `nexabloom`) | flux valide mais **403** hors WebView | animekai, animepahe, animesuge |
| `tryembed.site` | JWPlayer à billet signé | hianime (`hsub`) |

**Réparé malgré tout** : `play.crawl.team` (VLXX) — playlist HLS servie sous une
adresse sans extension, extracteur dédié ajouté au moteur.

**Réglé depuis (canal v156 + application 2.0.35)** :

1. `setTimeout` — livré dans 2.0.35 (`__host.sleep` + `clearTimeout`) ;
2. `http.getRendered` — le pont existait depuis 2.0.34, **nos extensions ne
   l'appelaient pas** ; le moteur s'en sert maintenant en repli. Gain mesuré :
   **+10 OK** et 41 sources sorties de CASSÉ (voir `RAPPORT-ENDLESSSEA.md`).

**Ce qui reste vraiment fermé** : les lecteurs de la liste ci-dessus (Turnstile,
410, gabarits JS servis par un domaine tiers) et les 38 sources BLOQUÉES.
