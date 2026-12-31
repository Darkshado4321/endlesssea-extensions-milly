# À faire — ce qu'il reste à améliorer, par ordre de rendement

**État au 2026-12-31, canal v156** (pack 1.14.0, 49 serveurs) — **flux vérifiés**.
Compagnons dans ce dossier : `ETAT-DES-LIEUX.md` (les 483 entrées et leur motif),
`LIMITES-APPLICATION.md` (ce que le bac à sable ne permet pas),
`a-faire.csv` (les sources non-OK, une ligne chacune, avec l'action proposée),
`app-correctifs/CORRECTIF-SETTIMEOUT.md` (le manque le plus coûteux côté appli).

## Où on en est

| Verdict | v142 | **v156** |
|---|---:|---:|
| OK (catalogue + fiche + **flux vérifié**) | 134 | **142** |
| PARTIEL (lisible, aucun flux vérifié) | 188 | **207** |
| CASSÉ (le site lui-même est en panne) | 124 | **108** |
| BLOQUÉ (géo, captcha, compte) | 37 | **38** |

Le barème baisse parce qu'il est devenu honnête : la v146 mesurait avec un bac à
sable Node qui fournissait `URL`, `setTimeout`, `Buffer`, `Intl`,
`TextEncoder` et WebCrypto — aucun n'existe dans le QuickJS de l'application.
Voir `RAPPORT-ENDLESSSEA.md`, passe AP.

---

## P0 — `setTimeout` : 14 extensions officielles rendent 0 flux dans l'appli

Mesuré : `vostfree` → `setTimeout is not defined`, 0 flux sur douze essais ;
`movix`, `hdss`, `frenchstream`, `frembed`, `cpasmieux`, `eporner`,
`animoflix` : même mécanisme. Le motif est identique dans les 14 fichiers :

```js
await new Promise(function (r) { setTimeout(r, 100); });   // boucle de budget
```

- **Côté application** (répare les 14 d'un coup) : préambule QuickJS fournissant
  `setTimeout`/`clearTimeout` + binding natif. Brouillon argumenté, **non
  compilé** ici : `livraisons/app-correctifs/CORRECTIF-SETTIMEOUT.md`.
  **Gain chiffré** : 3 OK → **10 OK** sur les 14, soit **+7 extensions** dans le
  paquet (`audit/probe-v147-polyfill.json`).
- **Côté scripts** : repli `if (typeof setTimeout === "function") … else await all`.
  Appliqué à nos fichiers et au pack ; **pas** aux 14 officiels (dépôt d'autrui).
- Effort : **S** côté appli (≈40 lignes), **S** par script (3 lignes).

## P0 bis — Hygiène de la mesure : garder le bac à sable fidèle

La sonde peut à nouveau créditer des sources qui échouent dans l'appli si on
réinjecte des globals Node. Garde-fous en place, à lancer avant chaque
publication :

```
node tools/test_runtime_quickjs.js --dir dist   # 14 scripts officiels signalés
node tools/test_url_guard.js                    # 16 cas, contexte sans URL
```

### Fait en v149 : la sonde fournit maintenant `dom()`

L'application injecte `dom(rawHtml, base)` dans le bac QuickJS
(`JsProviderEngine.kt:647`) avec `select`, `first`, `text`, `attr`, `absUrl`.
Le pack s'en sert (Filemoon, SendVid, OkRu, MultiUp). **La sonde ne le
fournissait pas** : ces extracteurs levaient sans bruit et rendaient `[]`, donc
des sites parfaitement lisibles étaient comptés « pack muet ». Corrigé dans
`live_probe.js` et `debug_one.js` ; effet direct mesuré : `rarefilmm` PARTIEL →
**OK** (ok.ru renvoyait enfin son HLS) et `xchina` PARTIEL → **OK** (flux en
`data-src` relatif, nouveau motif du moteur).

Deux autres pièges du même genre, retenus pour la prochaine passe : les
`preview.mp4` d'aperçu et les `site.webmanifest` ne sont **pas** des flux, et un
`<iframe>` sans `src` ne prouve pas qu'un lecteur existe.

---

## FAIT (v142 → v147) — vérifier les flux comme l'application

L'application 2.0.29+ ne croit plus un lien sur parole : elle refait une requête
avec les en-têtes de l'extension et affiche « flux non vérifié » quand la
réponse n'est pas un média. Notre barème, lui, compte encore les liens rendus.

- Outil prêt : `node tools/debug_one.js --slug <s> --verifie`.
- Échantillon de 12 sources OK : **10 conformes**, **2 faux positifs** —
  `coflix` (proxy `wp-json/coflix/v1/hls` → 403 `error code: 1005`) et
  `xalaflix` (`…mp4` qui rend 200 `text/html`).
- Action : porter la vérification dans `live_probe.js`, re-sonder les 483
  entrées avec le critère « flux vérifié », reclasser les faux positifs en
  PARTIEL avec le motif. Effort : **S/M** (outil déjà écrit).

## P1 — Réparer les 3 extracteurs qui existent déjà mais ne rendent rien

| Source | Constat | Action | Effort |
|---|---|---|---|
| `aniworld` | hôtes Vidmoly/Filemoon/Voe **couverts par le pack**, 0 flux ; l'extension lève `CaptchaRequired` sur la page de serveurs | distinguer « captcha sur la page de liens » de « captcha sur le flux » : tenter les serveurs un par un et garder ceux qui répondent | M |
| `rarefilmm` | hôte couvert, 0 flux | relire la fiche : le lecteur est peut-être dans un `<source>` ou un JSON | S |
| `sxyprn` | hôte couvert, 0 flux | vérifier le Referer exigé par l'hébergeur | S |

**Gain attendu : jusqu'à 3 sources OK.** Ce sont les seules où le travail est
borné (l'hôte est connu, il ne reste qu'à trouver pourquoi il ne rend rien).

## P2 — Les 17 « boucles auto-embed »

17 extensions renvoient **leur propre page** comme lecteur : le moteur la
retélécharge pour rien et le diagnostic devient faux (« 1 lecteur » qui est la
fiche elle-même). Liste dans `a-faire.csv` (colonne `action`).

- Action : dans le ramassage, **écarter toute adresse dont l'hôte est celui du
  site** quand on cherche un lecteur.
- Gain : aucun flux de plus, mais **17 diagnostics justes** et un aller-retour
  HTTP en moins par fiche.

## P3 — Écrire un extracteur pour un hôte encore inconnu (12 sources)

| Source | Lecteur vu | Faisabilité mesurée |
|---|---|---|
| `putlockers` | `moviesapi.to` | **DNS ne résout plus** au dernier test → à re-tester avant tout |
| `movies2watch` | `vidy.st`, `vidcore.io`, `vidsrc.sh` | `vidcore.io` = couche `_protection/v3/…` (chiffrée) ; `vidsrc.sh` = redirection publicitaire ; **faible espoir** |
| `banglaplex` | `plextream.work` → `abyssplayer.com` | abyssplayer déjà écarté (protégé) |
| `dorcel` | `contentnotif.dorcel.com` | DRM : **impossible** |
| `familyporn` | `watchstreamhd.com` | déjà écarté par le passé (vide) |
| `horny69` | `octastream.online` | **à tester** : ce n'est pas encore dans nos échecs |
| `latestpornvideo` | `playmogo.com`, `apiguinee.org` | playmogo = Turnstile ; apiguinee **à tester** |
| `livetv` | `livetv954.me` | **à tester** (direct, souvent m3u8 nu) |
| `rezka` | `api.datavex.ws` | API privée, probablement signée |
| `sexfilm` | `filmcdm.top`, `my3cloud.com`, `eurolive.com` | my3cloud déjà écarté |
| `aniwatch` | `mfw09.org`, `ntwwju5fb.org`, `playmogo.com` | attestation ECDSA + Turnstile : **impossible** (documenté) |
| `anirex` | `127.0.0.1:8080` | adresse bidon dans le JS du site : **rien à faire** |

**Vraiment testables : `octastream.online`, `apiguinee.org`, `livetv954.me`,
`moviesapi.to` (si DNS revient).** Soit 4 candidats, gain attendu 0 à 4 sources.

## P4 — Trier les 124 CASSÉ (travail de propreté, pas de code)

124 sources sont cassées **chez elles** (domaine mort, catalogue vide, 404).
Deux options, à trancher :

1. **les retirer du canal** (moins de bruit pour l'utilisateur, moins de sondes) ;
2. **les garder** avec leur motif visible (le canal reste un annuaire complet).

Recommandation : les garder **mais** les marquer `broken`, et re-sonder une fois
par mois au lieu de chaque passe. Le fichier `a-faire.csv` donne déjà le motif.

## P5 — Outillage : rendre tout ça rejouable en une commande

| À faire | Pourquoi |
|---|---|
| `make check` = `rebuild_dist` + `validate_milly` + sonde de non-régression des 20 OK les plus fragiles | aujourd'hui c'est une liste de commandes tapées à la main (voir `RAPPORT`, section « Commandes ») |
| re-sonde planifiée (cron) des PARTIEL, écriture automatique dans `verification-live.json` | les verdicts périmés ont coûté **6 erreurs** détectées en passe Z, **3** en AB |
| test unitaire du déchiffreur AES MegaPlay **contre `openssl`** dans le dépôt | il a été vérifié une fois, à la main |
| `etat_des_lieux.py` et `a_faire.py` déjà écrits : les brancher dans `build_livraison.py` | cette passe les a écrits, il reste à les automatiser à chaque livraison |
| sonde de **durée** par extension | une fiche qui met 30 s est un bug d'expérience utilisateur, pas seulement de flux |

## P6 — Côté application (ce que l'utilisateur voit)

- **afficher le motif** de non-fonctionnement à côté de chaque source
  (`a-faire.csv` et `ETAT-DES-LIEUX.md` le fournissent déjà, source par source) ;
- **marquer « instable »** (aujourd'hui `hdss`, `javmost` alternent 404/200 selon
  l'heure) plutôt que de laisser l'utilisateur croire à une panne de l'app ;
- **filtrer / trier par verdict** : proposer par défaut les 134 OK ;
- **prévenir quand un flux expire** : les jetons WatchNow/Uqload/Dood sont liés à
  l'IP et à une heure — un flux qui « marchait hier » n'est pas un bug.

## P7 — À ne pas refaire (échecs mesurés, avec la raison)

| Piste | Pourquoi c'est clos |
|---|---|
| `voe.sx` | **403** (902 o) sans navigateur complet |
| `playmogo.com` | Cloudflare **Turnstile** |
| `mfw09.org` / `ntwwju5fb.org` (AniWatch) | **attestation ECDSA** du nonce + détection `__playwright|__puppeteer` |
| `aniworld` (serveurs animés) | `CaptchaRequired` |
| `jav.guru` | chaîne décodée (token hexadécimal inversé) → `maxstream.org` qui répond **« Video pages disabled »** |
| `maxstream.org` | XFileSharing avec pages vidéo désactivées |
| `abyssplayer.com`, `kokoflix`, `my3cloud`, `vidy.st`, `watchstreamhd.com`, `sxyprn` (déjà sondés) | lecteurs protégés ou vides |
| `vidsrc.sh` | redirection publicitaire, pas de lecteur |
| `vidcore.io` | couche `_protection/v3` chiffrée |
| `cinetimes`, `voirfilm`/`voirserie` | bases de données TMDB, **aucun lecteur** (bande-annonce YouTube + liens commerciaux) |
| `adkami` | ne propose qu'une redirection **Crunchyroll** (pas de redirection commerciale, par consigne) |
| `wiflix` | aucune requête vidéo pour un visiteur anonyme |
| CDNVideoHub (`plapi.cdnvideohub.com`) | `200` mais `items: []` quel que soit le paramètre |
| HiAnime | page 100 % JS, l'identifiant d'épisode n'est pas dans le HTML |

## P8 — Cadence proposée

1. **Une fois par semaine** : re-sonde des 188 PARTIEL + des 20 OK fragiles →
   `verification-live.json` mis à jour, écarts expliqués (comme en passe Z/AB).
2. **À chaque passage** : au maximum **une famille** traitée jusqu'au bout
   (FR, anime, 18+, séries US), avec avant/après mesuré et contrôle de causalité.
3. **À chaque livraison** : `ETAT-DES-LIEUX.md` et `a-faire.csv` régénérés,
   rapport mis à jour, zip du canal et du paquet vidéo.
4. **Règle de conduite** : pas de verdict relevé sans `debug_one` **et**
   `live_probe`; pas de gain annoncé sans test de causalité (garde désactivée).

## Définition de « fini »

On peut considérer la chasse terminée quand :

- les **134 OK** ne bougent plus d'une passe à l'autre (aucune régression) ;
- les **188 PARTIEL** ont tous un motif écrit (c'est fait : `ETAT-DES-LIEUX.md`) ;
- les **4 candidats testables** de la P3 ont été tranchés (oui/non, avec preuve) ;
- les **3 extracteurs de la P1** rendent un flux ou sont déclarés impossibles.

## Traité en v140 (passe AG) — ne pas le refaire

| Défaut | Source | État |
|---|---|---|
| fiche prise pour une page d'épisodes (26 « épisodes » = 26 saisons) | Anime-Sama | **corrigé** (`__EPISODE_NUMBERS` + `eps1…eps5`), 336 épisodes sur One Piece |
| langue jamais renseignée → « original » partout | moteur (258 sources) | **corrigé** (`tagAudioLangs`) : VOSTFR / VF / VO déduits, jamais inventés |
| une seule saison au lieu de cinq | FrenchStream | **corrigé** (shim regroupé par `season`) |
| lecteur `mov` sans extracteur → séries à 0 lien | FrenchStream | **corrigé** (extracteur **Moviez**, pack 1.14.0) |
| hébergeur muet qui bloque toute la lecture (10,3 s) | VostFree + 15 natives | **corrigé** (budget 1 200 / 2 500 / 9 000 ms) |
| recherche balayant 9 pages de catalogue pour 0 résultat | VostFree | **corrigé** (recherche du site, 1 requête) |
| API passée à `links[]`, champs `linkN` vides → 0 serveur | Frembed | **corrigé** (les deux formes lues) |

Ce qui restait ouvert après cette passe est dans `a-faire.csv` (P1 : les 3
extracteurs vides ; P2 : les 17 boucles auto-embed ; P3 : les 4 hôtes testables).

## P0 — FAIT en v142 : les flux sont vérifiés comme dans l'application

`live_probe.js` rejoue chaque lien avec les en-têtes de l'extension
(`Range: bytes=0-2047`, 8 s max, 2 liens par source) et n'accepte qu'un
manifeste HLS (`#EXTM3U`), un type média, ou un `206` binaire sans type.
Résultat de la sonde des 483 entrées : **OK 134** (flux vérifié) au lieu de 178.
Les 44 sources qui donnaient des liens sans flux lisible sont passées PARTIEL,
avec le motif mesuré — `coflix` (403 `error code: 1005`), `xalaflix` (200
`text/html` sur un `.mp4`), `123movies`/`1movies` (404), etc. Le paquet
`extensions-milly-v142-tout.zip` ne contient plus que les **133** extensions
vérifiées (+ le pack) et la liste des écartés est dedans
(`HORS-PAQUET-NON-VERIFIE.md`).

Deux pièges corrigés dans la sonde avant de conclure, sinon 40 sources étaient
écartées à tort : le `Range` (sans lui un MP4 entier était téléchargé et le
processus tué) et le `206` sans type déclaré (`aagmaal`).

## P0 — FAIT en v143 (passe AJ)

- **Bug moteur des sélecteurs de conteneur corrigé** (`li.thumb`, `div.item`…) :
  `pornolaba` passe CASSÉ → **OK** (25 cartes, flux vérifié), `plex`, `javhd`,
  `ixiporn` passent CASSÉ → PARTIEL. Contrôles `animesama`/`frenchstream`/
  `vostfree`/`frembed`/`hdss`/`cpasmieux`/`nekosama`/`movix` inchangés.
- **Triage des sites fait** : 116 des 160 sources non-OK ont un site **vivant** ;
  une seule redirection réelle (`tirexo` → `tirexo.vin`), 6 injoignables,
  27 protégées. Le reste est donc de l'extraction à refaire, pas un domaine mort.
- Outils livrés pour la suite : `triage_sites.js`, `rederive_selectors.js`,
  `apply_selectors.js`, `repair_sweep.py`, `jina_read.js`.

## P1 — prochaine cible

1. Rejouer `repair_sweep.py` sur les **85 sources sans proposition** : elles demandent
   un travail par site (structure JS, API interne), pas un sélecteur.
2. `okru` : 18 cartes mais 0 lien — l'extraction de la fiche est à écrire.
3. Re-sonde complète des 483 entrées avec le moteur corrigé (barème v144), pour
   mesurer ce que le correctif rend aux sources déjà OK/PARTIEL.

## P0 — FAIT en v144 (passe AK)

- **`videoPath` périmé corrigé** (3ᵉ cause de catalogue vide) : `tabooporn` passe
  CASSÉ → **OK** (24 cartes, 4/7 flux), `piratexplay` CASSÉ → **OK** ; 9 sources
  CASSÉ → PARTIEL (`animepahe`, `animesuge`, `asianpinay`, `divicast`,
  `documentaryarea`, `fsonline`, `krx18`, `porngrey`).
- **Outils de diagnostic livrés** : `card_debug.js`, `repath_videopath.js`,
  `tls_probe.py` (curl_cffi), `render_probe.py` (navigateur piloté).
- **Mesure honnête sur les 37 sources protégées** : 2 seulement s'ouvrent avec une
  empreinte Chrome ; 32 restent fermées (challenge JS). Aucun contournement promis.

## P1 — prochaine cible (chiffrée)

1. **32 sources protégées** : invérifiables depuis un centre de données ; dire
   « inconnu sur appareil » plutôt que « cassé ».
2. **Catalogues rendus côté client** (`coflix.re` 104 fiches, `anikage` 83) :
   les réécrire sur leur **API interne** (`auth.anikage.cc/api/views/top` répond en
   JSON sans navigateur) — pas en CSS.
3. **Re-sonde complète des 483** avec le moteur v144 : les verdicts hors des 12
   sources retouchées datent encore de la v142/v143.
4. `yt-dlp` installé, non intégré : évaluer son apport sur les hébergeurs absents
   du pack avant de l'annoncer.

## P1 — mesuré en v144b (passe AL), à attaquer dans cet ordre

| Gisement | Volume | Nature du travail |
|---|---:|---|
| Fiches sans vidéo | **111** | corriger le gabarit d'URL de fiche : l'extension ouvre une page qui n'héberge pas de lecteur (19/20 vérifiées au navigateur, aucune requête média) |
| Liens refusés | 44 | hébergeurs qui bloquent le lien direct (403/404 mesurés) — chercher un endpoint mobile |
| Fiches avec lecteur | 41 | écrire des extracteurs : longue traîne (3 sources max par hôte) |

Ce qui est écarté, mesure à l'appui : « vérifier via la WebView » (1 lien sur 13
se lit dans un vrai navigateur) et « écrire beaucoup d'extracteurs » (aucun hôte
manquant ne pèse plus de 3 sources).

## P0 — FAIT en v145 (passe AM) : barème re-sondé en entier

- Les **483 entrées** repassées à la sonde avec le moteur v144 (4 tranches + re-contrôle
  `--concurrency 1`). Barème propre : **OK 134 / PARTIEL 206 / CASSÉ 106 / BLOQUÉ 37**.
- 6 sorties des OK avec motif mesuré (`animexin`, `bigporn`, `oploverz`,
  `seriestreaming`, `wookafr`, `eporner` — ce dernier sur `fetch failed`, bridage
  probable à re-mesurer à froid).
- Écarté après mesure : vérification « via la WebView » (1 lien sur 13 lisible) et
  correction en masse de l'URL de fiche (0 transformation déterministe sur 111 fiches).

## P1 — ordre de travail

1. **Re-mesurer à froid** les sources tombées sur `fetch failed` (`eporner` en tête) :
   la sonde de masse fabrique son propre bruit.
2. **44 liens refusés** : traiter un par un (403/404 côté hébergeur ; endpoint mobile
   parfois existant).
3. **41 fiches avec lecteur** : extracteurs de la traîne, seulement après le point 2.
4. **111 fiches sans vidéo** : travail par site (page sans lecteur même au navigateur),
   pas de correction mécanique — à réserver aux sources qui comptent.

## P0 — FAIT en v146 (passe AO) : Referer imposé, quatrième cause

- `engine.js` envoyait `Referer`+`Origin` du site à **tous** les liens. Certains CDN
  refusent : `video.twimg.com` → **200 sans Referer, 403 avec**. `pornmz` et
  `taboodaddy` passent en **OK**. Liste d'hôtes + `SITE.noRefererHosts` par site.
- `link_variants.js` (nouveau) : 6 variantes d'en-têtes ; sur 67 liens refusés,
  4 rendent du média — les 44 refus sont donc bien des refus de sites.
- Barème : **OK 135 / PARTIEL 201 / CASSÉ 109 / BLOQUÉ 38**, baisses motivées
  (`pornbimbo` 504, `idlix` 502, `animoflix` 0 carte, `allclassicporn` CAPTCHA).

## P1 — reste à faire

1. **Liens difformes** : `animeav1` produit `https://www.mp4`, `ma-playlist-tv`
   produit `http://:2082/plays/...` — garde-fou d'URL à ajouter dans le moteur.
2. **49 → 44 liens refusés** : refus de site. Chercher un endpoint mobile au cas par
   cas ; ne pas rejouer la piste « en-têtes manquants », elle est close et mesurée.
3. **Sources à re-mesurer à froid** : `pornbimbo` (504), `idlix` (502),
   `animoflix`, `allclassicporn`.
4. **Rendu WebView** : dès que le correctif applicatif (`app-correctifs-v2.0.33.zip`,
   P1) est livré, brancher `http.getRendered` sur `anikage`, `coflix.re`, `tabooporn`.

## Publication (fait le 31/12)

- Canal **v155** publié sur `github.com/Darkshado4321/endlesssea-extensions-milly`
  (dépôt créé pour l'occasion, public : `raw.githubusercontent` ne sert pas un
  dépôt privé). Index, `dist/`, `icons/`, `docs/` vérifiés en 200.
- Application **2.0.35** livrée : horloge `setTimeout` dans le bac à sable
  (`__host.sleep` réel + `clearTimeout`, `setInterval` refusé). CI verte,
  release publiée (APK R8 16,3 Mo + debug 41,4 Mo + SHA256SUMS).
- **À confirmer par toi** : installer 2.0.35, ouvrir une fiche de `frembed`,
  `frenchstream`, `hdss`, `movix`, `vostfree`, `cpasmieux`, `xalaflix`, `missav`.
  Si les flux apparaissent, je re-mesure et le barème passe (≈ +5 OK).
