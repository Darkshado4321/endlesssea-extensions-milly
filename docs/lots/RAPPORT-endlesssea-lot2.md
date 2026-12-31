# Extensions Endless Sea — lot 2 (9 sites vérifiés en direct)

Généré le 2026-12-22. Sources : dépôts CloudStream Cs-GizliKeyif et XXX
fournis par Milly, portés au format JavaScript d'Endless Sea
(`categories`, `getMainPage`, `search`, `load`, `loadLinks`).

Chaque site a été visité en direct avant portage : catalogue, recherche
avec le mot « dance », pagination et une fiche vidéo. Les motifs
d'URL ci-dessous sont ceux observés, pas une traduction aveugle du
Kotlin. Détail complet dans `verification-lot2.json`.

| Extension | Cartes au catalogue (approx.) | Recherche vérifiée | Extraction du flux |
| --- | ---: | --- | --- |
| Porn00 | 16 | `{base}/searching/{qPlus}/` | flashvars KVS + désobfuscation license_code |
| Yespornplease | 21 | `{base}/?s={q}` | <source> du lecteur dans l'article, sinon iframe hébergeur |
| Cumlouder | 25 | `{base}/chercher/?q={q}` | <video><source> dans la fiche |
| TubePornClassic | 60 | `{base}/search/{page}/?s={q}` | API /api/videofile.php, video_url base64 à homoglyphes |
| XMoviesForYou | 24 | `{base}/new-search?q={q}` | liens hébergeurs Streamtape/Mixdrop/Doodstream via extracteurs |
| PerfectGirls | 60 | `{base}/search/{qPlus}/` | video#my-video source, redirection suivie |
| EFukt | 20 | `{base}/search/{qPlus}/` | <source> du lecteur intégré |
| JavGuru | 24 | `{base}/?s={q}` | iframe_url base64 vers les hébergeurs, via extracteurs |
| HentaiCity | 65 | `{base}/search/video/{qPlus}` | video#video-id source dans la fiche |

## Limites honnêtes

- Le type de flux exact n'était pas exposé par la vue navigateur :
  l'extraction suit la configuration du lecteur de chaque site
  (flashvars KVS, stream_data, API, ticket, etc.) et doit être
  confirmée sur l'appareil, dans l'application.
- HanimeTV : le handshake chiffré AES-256-GCM est porté en
  JavaScript pur et testé hors ligne contre une implémentation de
  référence. Il lit le jeton de réponse dans l'en-tête `x-token` :
  si le pont HTTP de l'application ne rend pas les en-têtes d'un
  POST, la lecture échouera proprement avec un message dans les
  diagnostics, et il faudra exposer `http.postFull` côté application.
- Allpornstream et Sxyprn renvoient vers des hébergeurs externes :
  la lecture dépend du pack extracteurs d'Endless Sea.
- Les icônes pointent vers le service favicon de Google ; les
  remplacer par des PNG 512×512 dans `icons/` avant fusion dans le
  dépôt officiel, comme les autres extensions.

## Installation dans le dépôt officiel

1. Copier `dist/*.js` dans `dist/` du dépôt
   Darkshado4321/endlesssea-extensions.
2. Fusionner `index-entries.json` dans `index.json` (tableau
   `extensions`), incrémenter `version` de l'index.
3. Commit, push, puis dans Endless Sea : Paramètres → Dépôts →
   l'index officiel affichera les nouvelles extensions.

Rien n'a été poussé sur GitHub : livraison en fichiers uniquement,
en attente de l'accord des propriétaires.

## Sites exclus après vérification en direct

- **Motherless** : domaine `motherless.xxx` mort (DNS introuvable).
- **Pornhits** : redirection intégrale vers Pornhub, déjà présent
  dans Endless Sea.
- **HeavyR** : Cloudflare en boucle dans le navigateur de
  vérification, catalogue non vérifié. À retenter via le WebView
  de l'application avant tout portage.
