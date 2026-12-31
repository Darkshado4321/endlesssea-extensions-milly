# Contrat de pont utilisé par les extensions

Une extension JavaScript d'Endless Sea n'a pas d'accès réseau direct : elle
appelle des ponts exposés par l'application (`JsProviderEngine`). Ce canal
utilise quatre familles de ponts. Toute extension publiée ici en dépend, et
`tools/live_probe.js` les émule pour pouvoir tester hors application.

## Réseau — objet global `http`

| Appel | Signature | Comportement attendu |
|---|---|---|
| `http.get(url, headersJson)` | rend le corps | **lève** `CaptchaRequired` sur 403/503 — c'est ce qui ouvre le WebView de vérification |
| `http.getFull(url, headersJson)` | rend `{code, finalUrl, headers, body}` en JSON | ne lève pas : permet de distinguer 403, page vide et sélecteur mort |
| `http.post(url, body, headersJson)` | rend le corps | même politique d'erreur que `get` |
| `http.postFull(url, body, headersJson)` | rend `{code, finalUrl, headers, body}` | utilisé par les sources à handshake |

Conséquence pour les extensions : un catalogue vide et une erreur réseau ne
doivent jamais être confondus. Le moteur journalise le code HTTP et la taille
du corps reçu (`console.log`, routé vers Diagnostics) précisément pour ça.

## HTML — objet global `html` (jsoup côté natif)

| Appel | Signature |
|---|---|
| `html.select(rawHtml, css, base)` | JSON d'un tableau d'éléments `{text, html, href, src}` |
| `html.selectFirst(rawHtml, css, base)` | JSON d'un élément, ou `null` |
| `html.text(rawHtml, css)` | texte nettoyé du premier élément correspondant |
| `html.attr(rawHtml, css, name, base)` | valeur d'attribut (les `href`/`src` sont absolutisés avec `base`) |

Sans ce pont, une extension ne peut pas lire un sélecteur : elle retombe sur
une analyse par ancres, bien moins fiable. C'est pourquoi la sonde réseau
`tools/live_probe.js` fournit une implémentation Cheerio de ces quatre appels
(`npm install cheerio` dans le dossier du dépôt). **Une mesure faite sans ce
pont sous-estime fortement le nombre de catalogues lus.**

## Extracteurs d'hébergeurs — objet global `extractors`

`extractors.resolve(url, referer)` rend un JSON de liens `[{url, quality, server}]`.
Beaucoup de sources renvoient un lecteur externe (DoodStream, Voe, Streamlare,
Gofile…) : leurs liens passent par ce pont et **ne peuvent pas être résolus
hors application**. La sonde renvoie donc `[]` et compte les appels
(`resolveCalls`) : un verdict `PARTIEL` avec `resolveCalls > 0` signifie
« flux délégué au pack d'extracteurs natif », pas « extraction cassée ».

## Sorties attendues par l'application

Cinq fonctions asynchrones globales :

- `categories()` → `[{key, title}]`
- `getMainPage(page, categoryKey)` → `{items, page, hasNextPage}`
- `search(query, page, filters)` → `{items, page, hasNextPage}`
- `load(url)` → fiche (`title`, `description`, `posterUrl`, `episodes`…)
- `loadLinks(payloadJson)` → JSON de liens `[{url, quality, server, referer}]`

Le moteur exporte aussi `resolveExtractor(url, referer)` et `settings()`, et
publie ces fonctions sur `globalThis` en fin de fichier : sans cela, un moteur
qui évalue le script comme un module ne verrait aucune fonction.
