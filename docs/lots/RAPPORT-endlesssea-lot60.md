# Extensions Endless Sea — lot 1 (12 sites vérifiés en direct)

Généré le 2026-12-22. Sources : dépôts CloudStream Cs-GizliKeyif et XXX
fournis par Milly, portés au format JavaScript d'Endless Sea
(`categories`, `getMainPage`, `search`, `load`, `loadLinks`).

Chaque site a été visité en direct avant portage : catalogue, recherche
avec le mot « dance », pagination et une fiche vidéo. Les motifs
d'URL ci-dessous sont ceux observés, pas une traduction aveugle du
Kotlin. Détail complet dans `verification-lot60.json`.

| Extension | Cartes au catalogue (approx.) | Recherche vérifiée | Extraction du flux |
| --- | ---: | --- | --- |
| Anichi | ? | `?` | Vidstream-2/HD-2/VidPlay |
| AniLight | ? | `?` | lecteur intégré 1080p |
| AnimeAV1 | ? | `?` | HLS/UPNShare/Voe/Byse/MP4Upload |
| Animekhor | ? | `?` | Server 1/2 SUB/DUB |
| Animesalt | ? | `?` | HD-Mega/Abyss/Multi |
| Animexin | ? | `?` | Dailymotion/Smoothplay/Ok.ru/BiliBili |
| Donghuastream | ? | `?` | Dailymotion/Rumble/Ok.ru |
| Gotaku | ? | `?` | lecteur intégré |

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

## Exclus

- **Latanime Cloudflare, sauté.
