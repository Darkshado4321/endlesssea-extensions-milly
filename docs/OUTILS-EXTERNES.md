# Outils externes testés — ECC et r.jina.ai

Mesures faites le 2026-12-29/30 dans ce sandbox. Ce qui suit dit ce que chaque outil
a réellement apporté au chantier Endless Sea, et ce qu'il n'apporte pas.

---

## 1. ECC (`github.com/affaan-m/ECC`) — « agent harness operating system »

**État : déjà installé, version 2.2.3, et vérifié OK.**

| Élément | Valeur mesurée |
|---|---|
| Emplacement | `/home/user/.claude` (scope *user*) |
| `install-state.json` | `installedAt 2026-12-29T20:57:51Z`, profil `developer`, hooks `enabled`, cible `claude-home` |
| Contenu | 72 agents, 329 skills (139 dossiers installés), commandes, `rules/`, `hooks/`, `mcp-configs/`, `settings.json` (70 Ko) |
| Vérification | `node scripts/ecc.js doctor --target claude` → `checked=1, ok=1, warnings=0, errors=0` |
| Copie de lecture | `tools-ref/ECC` (clone complet, 110 Mo, VERSION `2.2.3`) |

### Ce que ça change — et ce que ça ne change pas

ECC est un **plugin de harnais** : il injecte skills, agents, hooks et règles dans
**Claude Code**, **Codex**, **Kimi**, Cursor, opencode, etc. Dans ce sandbox il n'y a
aucun de ces binaires (`which claude codex cursor gemini` → aucun résultat), et Arena
Agent Mode ne charge pas `~/.claude/plugins`. Donc :

- **aucun effet sur mon comportement dans cette conversation** — je ne deviens pas
  « ECC-powered » parce que le dossier existe ;
- l'installation est utile le jour où tu lances Claude Code ou Codex **sur ce
  workspace** : les skills/agents/règles seront là ;
- ce que je peux faire, et que j'ai fait : lire ses checklists comme référence
  (revue de code, rétrospective brownfield, tests de régression, doctor),
  puis les appliquer à la main.

### Piège d'installation rencontré

Une seconde installation via `npx ecc-universal@2.2.3 install --guided --harness claude
--claude-scope local --claude-hooks minimal --dry-run` est **refusée** :

```
Error: Managed ECC content at /home/user/.claude/ecc/install-state.json overlaps the Claude plugin.
```

C'est le comportement documenté : ne pas empiler deux méthodes d'install (README,
« Pick one path only »). Rien n'a été forcé. Contrairement à ce que suggérait le
README, `--profile` n'est accepté qu'avec `--harness kimi` (vérifié dans
`scripts/lib/multi-harness-setup.js`) ; les valeurs valides de `--claude-hooks` sont
`off|minimal|standard|strict` — `none` est rejeté.

### Ce qu'ECC n'apporte pas à ce projet

Recherche faite dans le dépôt (`grep -Ei 'jina|curl_cffi|curl-impersonate|flaresolverr|camoufox|undetected'`) :
**aucun outil anti-blocage exploitable**. Ses 329 skills sont des méthodes d'ingénierie
générale (revue, tests, architecture, sécurité), pas du contournement de Cloudflare ni
du reverse engineering de CDN. Sur les 124 CASSÉ / 37 BLOQUÉ, ECC ne débloque rien.

---

## 2. r.jina.ai — lecteur de pages (proxy markdown)

Testé en direct, sur les sources mêmes qui nous résistent. Nouvel outil :
`tools/jina_read.js` (diagnostic seulement, jamais de vérification).

| URL | Direct | Via r.jina.ai | Verdict |
|---|---|---|---|
| `fs3.site` | 200, 178 837 o, vraie page | 200, contenu + titres | **DIRECT-OK** |
| `coflix.cloud` | 403 (challenge Cloudflare) | 200 mais **« Access denied — used Cloudflare to restrict access »** | **BLOQUÉ-PARTOUT** |
| `www.animekai.to` | 200, 3 383 o de challenge JS (`ob.*.brandsmat.com`) | 153 o, page vide | **BLOQUÉ-PARTOUT** |
| `xalaflix.com` | injoignable (DNS) | 200 → redirige vers `answerharbor.com/2025/12/06/…` | **RECUPERE-PAR-JINA** (domaine parqué, source morte) |
| `uqload.is` | 301 | suit vers `uqload.vc` | **RECUPERE-PAR-JINA** (cible de redirection découverte) |
| `test-streams.mux.dev/….m3u8` | 200 `#EXTM3U` | **422 — « unexpected content type audio/mpegurl »** | inutilisable |
| `allpornstream.com/posts` | 403 | 403, « Just a moment… » | **BLOQUÉ-PARTOUT** |

### Ce que ça apprend

1. **Le blocage de `coflix` n'est pas le fait de ce sandbox** : r.jina.ai (autre IP,
   autre ASN) reçoit le même refus. Classer `coflix` en PARTIEL « à cause de notre
   réseau » serait faux — le proxy HLS `wp-json/coflix/v1/hls` est fermé, point.
2. **`xalaflix` est mort** : le domaine ne résout plus et atterrit sur un site de
   contenus tiers. Ce n'est pas un problème d'en-têtes, c'est une source à retirer
   ou à remplacer.
3. **r.jina ne sert jamais à vérifier un flux** : il refuse les manifestes (422) et
   il ne transporte pas les en-têtes de l'extension. Vérification = `live_probe.js`,
   inchangé.
4. **Usage légitime retenu** : diagnostic de page bloquée (savoir si le refus vient
   de nous ou du site) et **découverte de redirections de domaines**
   (`uqload.is → .vc`, domaine parqué) — utile pour les 124 CASSÉ.
5. **Limites** : ~20 requêtes/min sans clé, pas de résolution de Turnstile/captcha,
   et l'URL passe chez un tiers → `jina_read.js` **masque les paramètres signés**
   (`t`, `s`, `e`, `token`, `sig`, `expires`…) avant l'envoi. Ne jamais lui donner
   une URL de flux signée.

---

## 3. Conclusion opérationnelle

| Outil | Retenu pour | Écarté pour |
|---|---|---|
| ECC 2.2.3 | checklists de revue/tests/rétrospective, à la main ou dans Claude Code/Codex | tout le versant streaming (aucun skill réseau) |
| r.jina.ai | diagnostiquer un 403 (nous ou le site ?), repérer les domaines morts/redirigés | vérifier un flux, porter un jeton, résoudre un captcha |
| `live_probe.js` | **seul juge** du critère « fonctionnel » (HLS/média, en-têtes de l'extension) | — |
