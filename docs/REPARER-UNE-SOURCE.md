# Réparer une source cassée

Le canal se répare extension par extension : chaque script contient le moteur
commun et **une** configuration `SITE` propre au site. Le cycle est court.

## 1. Mesurer

```bash
node tools/live_probe.js --dir dist --only movix --timeout 20000
```

La sortie donne le détail par étape :

```
CASSÉ    movix    rubriques=11 catalogue=0 recherche=0 flux=0  0 cartes — films
```

## 2. Lire la configuration

```bash
node -e '
const fs=require("fs"), t=fs.readFileSync("dist/movix.js","utf8");
console.log(JSON.stringify(JSON.parse(t.match(/^const SITE = (\{[\s\S]*?^\});/m)[1]),null,1));
'
```

## 3. Comparer avec la page réelle

```bash
curl -s -A "Mozilla/5.0 (Linux; Android 13) EndlessSea/0.33" https://<base>/<rubrique> \
  | grep -o "<article[^>]*>" | head
```

Trois causes reviennent :

| Symptôme | Cause fréquente | Correction |
|---|---|---|
| `catalogue=0` alors que le site répond | page rendue en JavaScript (SPA) : aucun HTML à analyser | passer par l'API JSON du site (`SITE.api`) ou retirer la source |
| `catalogue=0` avec un 403/503 | Cloudflare | ne pas contourner : le pont `http.get` doit lever pour ouvrir le WebView |
| `catalogue>0` mais `fiche` vide | `videoPath` ne correspond plus aux URL de fiches | corriger l'expression régulière |

## 4. Corriger, reconstruire, valider

La configuration vit dans le générateur (`tools/generate_lot*.py`) ou dans le
script publié. Après édition :

```bash
python3 tools/build_channel.py --src . --out ../../out/endlesssea-extensions-milly \
    --raw-base https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main \
    --official ../../endlesssea-extensions/index.json
cd ../../out/endlesssea-extensions-milly
python3 tools/validate_milly.py --official ../../endlesssea-extensions/index.json
node tools/live_probe.js --dir dist --only <slug>
```

`build_channel.py` recalcule `size` et `sha256` : ne jamais éditer `index.json`
à la main, l'application refuse un script dont l'empreinte ne correspond pas.

## 5. Classer le 18+

Une source adulte mal classée est plus grave qu'une source généraliste mal
classée : dans le premier cas du contenu pour adultes apparaît chez un
utilisateur qui a désactivé le filtre. Toute ambiguïté se tranche dans
`tools/nsfw_rules.json` (`adult_hosts`, `safe_tokens`, `manual_overrides`),
jamais dans le code, et le validateur refuse ensuite une incohérence entre
l'index, le manifeste embarqué et cette classification.
