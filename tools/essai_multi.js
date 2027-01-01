#!/usr/bin/env node
/**
 * essai_multi.js — plusieurs contenus par source, pas un seul.
 *
 * Jusqu'ici chaque source était jugée sur **une** fiche (souvent la première
 * carte du catalogue) et **un** épisode. Un film de 90 minutes et un animé de
 * 1 100 épisodes ne passent pas par le même chemin ; une série multi-saisons
 * non plus ; et une fiche sans épisode (film seul, direct) n'a pas du tout le
 * même payload.
 *
 * Ce harnais, pour chaque source :
 *   - parcourt **toutes les rubriques** du catalogue et y prend des cartes
 *     différentes (début, milieu, fin de page) ;
 *   - pour chaque fiche, compte saisons et épisodes — donc la variante
 *     « court » (film, 1 épisode) et « long » (saison 5, épisode 200) ;
 *   - joue plusieurs payloads : premier, milieu, dernier épisode ; et la fiche
 *     elle-même quand elle sert de payload (films, directs) ;
 *   - vérifie que les liens rendus sont de vrais flux (sonde de l'application :
 *     requête Range + manifeste HLS ou type vidéo) ;
 *   - relève l'hôte de chaque flux pour repérer les **hébergeurs non couverts**
 *     par le pack.
 *
 *   node tools/essai_multi.js --slugs hdss,movix --cartes 3 --liaisons 3
 *   node tools/essai_multi.js --tous --par 5 --json audit/multi-<date>.json
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { charge, rawFetch, UA } = require("./sandbox.js");

const argv = process.argv.slice(2);
function opt(nom, defaut) {
  const i = argv.indexOf("--" + nom);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : defaut;
}
function drapeau(nom) {
  return argv.includes("--" + nom);
}

const DIR = path.resolve(opt("dir", path.join(__dirname, "..", "dist")));
const CARTES = parseInt(opt("cartes", "3"), 10);
const LIAISONS = parseInt(opt("liaisons", "3"), 10);
const PAR = parseInt(opt("par", "4"), 10);
const DELAI = parseInt(opt("delai", "90000"), 10);
const VERIFIE = !drapeau("sans-verif");
const SORTIE = opt("json", "");

function lienHost(u) {
  try { return new URL(u).host.toLowerCase(); } catch (e) { return ""; }
}

function avecDelai(promesse, ms, etiquette) {
  let t;
  const garde = new Promise((_, rej) => {
    t = setTimeout(() => rej(new Error("délai " + ms + " ms : " + etiquette)), ms);
  });
  return Promise.race([promesse, garde]).finally(() => clearTimeout(t));
}

/* Sonde de l'application : un lien n'est « vérifié » que s'il rend du média. */
async function sonde(l) {
  const h = Object.assign({ "User-Agent": UA, Range: "bytes=0-2047" }, l.headers || {});
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 9000);
  try {
    const res = await fetch(l.url, { headers: h, redirect: "follow", signal: ctl.signal });
    const type = String(res.headers.get("content-type") || "");
    const corps = (await res.text()).slice(0, 4096);
    if ((res.status === 200 || res.status === 206) && /^#EXTM3U/.test(corps.slice(0, 200))) return { ok: true, quoi: "HLS" };
    if ((res.status === 200 || res.status === 206) && /video|octet-stream|mp4/i.test(type)) return { ok: true, quoi: "media " + type.split(";")[0] };
    return { ok: false, quoi: "HTTP " + res.status + " " + (type.split(";")[0] || "sans type") };
  } catch (e) {
    return { ok: false, quoi: "erreur " + String(e).slice(0, 50) };
  } finally {
    clearTimeout(t);
  }
}

function episodesDe(detail) {
  const eps = [];
  if (detail && Array.isArray(detail.episodes)) eps.push(...detail.episodes);
  if (detail && Array.isArray(detail.seasons)) {
    for (const s of detail.seasons) if (s && Array.isArray(s.episodes)) eps.push(...s.episodes);
  }
  return eps;
}

function etiquettesSources() {
  const index = path.join(__dirname, "..", "..", "..", "out", "endlesssea-extensions-milly", "index.json");
  const out = [];
  if (!fs.existsSync(index)) return out;
  const d = JSON.parse(fs.readFileSync(index, "utf8"));
  for (const e of d.extensions) {
    const url = e.apkUrl || "";
    const f = url.split("/main/").pop();
    if (!f || !f.endsWith(".js")) continue;
    out.push({ slug: path.basename(f, ".js"), id: e.id, nom: e.name, types: e.types || [], langues: e.languages || [], nsfw: !!e.nsfw });
  }
  if (drapeau("depuis-dossier")) {
    // Sources prises directement dans le dossier visé (dépôt officiel, bac A/B).
    const vus = new Set(out.map((o) => o.slug));
    for (const f of fs.readdirSync(DIR).sort()) {
      if (!f.endsWith(".js") || f.startsWith("extractors-pack")) continue;
      const slug = path.basename(f, ".js");
      if (vus.has(slug)) continue;
      out.push({ slug, id: slug, nom: slug, types: [], langues: ["fr"], nsfw: false });
    }
  }
  if (drapeau("tous")) return out;
  const voulus = opt("slugs", "");
  if (!voulus) return out;
  const garde = new Set(voulus.split(",").map((s) => s.trim()).filter(Boolean));
  return out.filter((s) => garde.has(s.slug));
}

/* Choix des cartes : une par rubrique d'abord, puis on complète en
 * profondeur dans les rubriques les plus fournies. */
function choisirCartes(rubriques, combien) {
  const choix = [];
  const vus = new Set();
  const profondeur = Math.max(1, Math.ceil(combien / Math.max(1, rubriques.length)));
  let tour = 0;
  while (choix.length < combien && tour < 6) {
    for (const r of rubriques) {
      const items = r.items || [];
      for (let k = 0; k < profondeur && choix.length < combien; k++) {
        const idx = tour === 0 ? k : Math.min(items.length - 1, Math.floor((k + 0.5) * items.length / profondeur));
        const it = items[idx];
        if (!it || !it.url || vus.has(it.url)) continue;
        vus.add(it.url);
        choix.push({ rubrique: r.key, url: it.url, titre: it.title || "" });
      }
      if (choix.length >= combien) break;
    }
    tour += 1;
    if (!rubriques.length) break;
  }
  return choix;
}

async function essaiSource(meta) {
  const t0 = Date.now();
  const r = {
    slug: meta.slug, id: meta.id, nom: meta.nom, types: meta.types, langues: meta.langues, nsfw: meta.nsfw,
    rubriques: 0, cartes: [], flux: [], hotes: {}, verdict: "non teste", motif: "", ms: 0, erreur: "",
  };
  let bac;
  try {
    bac = charge(meta.slug, DIR);
  } catch (e) {
    r.verdict = "casse"; r.motif = "chargement : " + String(e).slice(0, 120); r.ms = Date.now() - t0;
    return r;
  }
  const { sb, logs } = bac;
  // Hôtes que le pack ne reconnaît pas : ce sont les « serveurs non listés ».
  r.manquants = {};
  const noteManquants = () => {
    for (const ligne of logs) {
      const m = String(ligne).match(/aucun extracteur pour (\S+)/);
      if (!m) continue;
      const h = lienHost(m[1]);
      if (!h) continue;
      r.manquants[h] = (r.manquants[h] || 0) + 1;
      r.manquantsUrl = r.manquantsUrl || {};
      const ex = (r.manquantsUrl[h] = r.manquantsUrl[h] || []);
      if (ex.length < 2 && !ex.includes(String(m[1]))) ex.push(String(m[1]).slice(0, 200));
    }
  };

  let rubriques = [];
  try {
    const cats = await avecDelai(sb.categories(), DELAI, "categories");
    for (const c of (cats || [])) {
      if (!c || !c.key) continue;
      try {
        const page = await avecDelai(sb.getMainPage(1, c.key), DELAI, "page " + c.key);
        if (page && Array.isArray(page.items) && page.items.length) rubriques.push({ key: c.key, items: page.items });
      } catch (e) { /* rubrique muette : on continue */ }
    }
  } catch (e) {
    r.verdict = "casse"; r.motif = "catalogue : " + String(e).slice(0, 120); r.ms = Date.now() - t0;
    return r;
  }
  r.rubriques = rubriques.length;
  if (!rubriques.length) {
    r.verdict = "casse"; r.motif = "aucune rubrique ne rend de cartes"; r.ms = Date.now() - t0;
    return r;
  }

  for (const carte of choisirCartes(rubriques, CARTES)) {
    const c = { rubrique: carte.rubrique, url: carte.url, titre: "", saisons: 0, episodes: 0, essais: [], ms: 0 };
    const tc = Date.now();
    let detail = null;
    try {
      detail = await avecDelai(sb.load(carte.url), DELAI, "load " + carte.url);
    } catch (e) {
      c.essais.push({ quoi: "fiche", erreur: String(e).slice(0, 100), liens: 0 });
      c.ms = Date.now() - tc; r.cartes.push(c); continue;
    }
    if (!detail) {
      c.essais.push({ quoi: "fiche", erreur: "load() a rendu null", liens: 0 });
      c.ms = Date.now() - tc; r.cartes.push(c); continue;
    }
    c.titre = String(detail.title || "").slice(0, 80);
    c.saisons = Array.isArray(detail.seasons) ? detail.seasons.length : 0;
    const eps = episodesDe(detail);
    c.episodes = eps.length;

    // Variantes de payload : court (1er), long (dernier), milieu (saison
    // avancée) — et la fiche elle-même quand elle n'a pas d'épisode.
    const charges = [];
    if (eps.length) {
      charges.push({ quoi: "episode 1", payload: eps[0] });
      if (eps.length > 2 && LIAISONS > 1) charges.push({ quoi: "episode " + eps.length, payload: eps[eps.length - 1] });
      if (eps.length > 4 && LIAISONS > 2) charges.push({ quoi: "episode milieu", payload: eps[Math.floor(eps.length / 2)] });
    } else {
      const brut = detail.data || detail.payload || { url: carte.url };
      charges.push({ quoi: "fiche seule", payload: brut });
    }
    for (const { quoi, payload } of charges.slice(0, LIAISONS)) {
      const te = Date.now();
      let liens = [];
      let err = "";
      try {
        const brut = await avecDelai(sb.loadLinks(JSON.stringify(payload)), DELAI, "loadLinks " + quoi);
        liens = typeof brut === "string" ? JSON.parse(brut || "[]") : (brut || []);
      } catch (e) {
        err = String(e).slice(0, 110);
        liens = [];
      }
      const essai = {
        quoi, ms: Date.now() - te, liens: liens.length, serveurs: [], hotes: {}, langues: {},
        qualites: {}, types: {}, verifies: 0, sondes: [], erreur: err,
      };
      for (const l of liens) {
        if (!l || !l.url) continue;
        const h = lienHost(l.url);
        if (!/\.(m3u8|mp4|mpd|mkv|webm|ogv|m4v)(\?|$)/i.test(String(l.url))) {
          essai.pagesBrutes = essai.pagesBrutes || {};
          essai.pagesBrutes[h] = (essai.pagesBrutes[h] || 0) + 1;
        }
        if (l.server) essai.serveurs.push(String(l.server).slice(0, 40));
        if (h) { essai.hotes[h] = (essai.hotes[h] || 0) + 1; r.hotes[h] = (r.hotes[h] || 0) + 1; }
        const lang = l.audioLang || "?";
        essai.langues[lang] = (essai.langues[lang] || 0) + 1;
        const q = l.quality || "?";
        essai.qualites[q] = (essai.qualites[q] || 0) + 1;
        const ty = l.streamType || "?";
        essai.types[ty] = (essai.types[ty] || 0) + 1;
      }
      if (VERIFIE) {
        for (const l of liens.slice(0, 2)) {
          const s = await sonde(l);
          essai.sondes.push({ url: String(l.url).slice(0, 90), ok: s.ok, quoi: s.quoi });
          if (s.ok) essai.verifies += 1;
        }
      }
      noteManquants();
      c.essais.push(essai);
      r.flux.push({ carte: carte.url, rubrique: carte.rubrique, quoi, liens: liens.length, verifies: essai.verifies, ms: essai.ms });
    }
    c.ms = Date.now() - tc;
    r.cartes.push(c);
  }

  r.pagesBrutes = {};
  for (const c of r.cartes) for (const e of c.essais) {
    for (const [h, n] of Object.entries(e.pagesBrutes || {})) r.pagesBrutes[h] = (r.pagesBrutes[h] || 0) + n;
  }
  const totalLiens = r.flux.reduce((n, f) => n + f.liens, 0);
  const totalVerifies = r.flux.reduce((n, f) => n + f.verifies, 0);
  const fichesOk = r.cartes.filter((c) => c.episodes > 0 || c.essais.some((e) => e.liens > 0)).length;
  if (totalVerifies > 0 && fichesOk >= Math.ceil(r.cartes.length / 2)) r.verdict = "verifie";
  else if (totalLiens > 0) { r.verdict = "partiel"; r.motif = totalVerifies ? "moins de la moitié des fiches" : "liens rendus mais aucun flux vérifié"; }
  else if (r.cartes.some((c) => c.episodes > 0)) { r.verdict = "vide"; r.motif = "fiches lues, aucun lien"; }
  else { r.verdict = "casse"; r.motif = r.cartes.length ? "fiches vides" : "aucune carte"; }
  r.ms = Date.now() - t0;
  if (logs.length) r.journal = logs.slice(-6);
  return r;
}

async function principal() {
  let metas = etiquettesSources();
  const sansPack = opt("sauf", "");
  if (sansPack) {
    const exclus = new Set(sansPack.split(",").map((s) => s.trim()));
    metas = metas.filter((m) => !exclus.has(m.slug));
  }
  if (drapeau("sans-adulte")) metas = metas.filter((m) => !m.nsfw);
  if (!metas.length) { console.error("aucune source à essayer"); process.exit(2); }
  console.log(`${metas.length} sources, ${CARTES} fiches, ${LIAISONS} payloads, ${PAR} en parallèle`);

  const resultats = [];
  let i = 0;
  async function ouvrier() {
    while (i < metas.length) {
      const meta = metas[i++];
      const r = await essaiSource(meta);
      resultats.push(r);
      const liens = r.flux.reduce((n, f) => n + f.liens, 0);
      const ver = r.flux.reduce((n, f) => n + f.verifies, 0);
      const longs = r.cartes.map((c) => c.episodes).sort((a, b) => b - a);
      console.log(
        `[${resultats.length}/${metas.length}] ${r.slug.padEnd(18)} ${r.verdict.padEnd(8)} ` +
        `fiches ${r.cartes.length} (ép. max ${longs[0] || 0}) liens ${liens} vérifiés ${ver} ${r.ms} ms` +
        (r.motif ? " — " + r.motif : "")
      );
    }
  }
  await Promise.all(Array.from({ length: Math.min(PAR, metas.length) }, ouvrier));
  resultats.sort((a, b) => a.slug.localeCompare(b.slug));

  const tally = resultats.reduce((m, r) => ({ ...m, [r.verdict]: (m[r.verdict] || 0) + 1 }), {});
  console.log("\nverdicts : " + JSON.stringify(tally));

  // Hébergeurs rencontrés et couverture du pack
  const couverture = require("./sandbox.js").chargePack(DIR);
  const hotes = {};
  for (const r of resultats) for (const [h, n] of Object.entries(r.hotes)) hotes[h] = (hotes[h] || 0) + n;
  const nonCouverts = Object.entries(hotes)
    .filter(([h]) => !couverture.match("https://" + h + "/"))
    .sort((a, b) => b[1] - a[1]);
  const manquants = {};
  const manquantsUrl = {};
  for (const r of resultats) {
    for (const [h, n] of Object.entries(r.manquants || {})) manquants[h] = (manquants[h] || 0) + n;
    for (const [h, urls] of Object.entries(r.manquantsUrl || {})) {
      manquantsUrl[h] = manquantsUrl[h] || [];
      for (const u of urls) if (manquantsUrl[h].length < 3 && !manquantsUrl[h].includes(u)) manquantsUrl[h].push(u);
    }
  }
  const brutes = {};
  for (const r of resultats) for (const [h, n] of Object.entries(r.pagesBrutes || {})) brutes[h] = (brutes[h] || 0) + n;
  console.log("\nhôtes de flux : " + Object.keys(hotes).length + " | hors pack : " + nonCouverts.length);
  console.log("serveurs non listés (aucun extracteur) : " + Object.keys(manquants).length);
  for (const [h, n] of Object.entries(manquants).sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`   ${String(n).padStart(4)}  ${h}`);
  console.log("pages d'embed non résolues : " + Object.keys(brutes).length);
  for (const [h, n] of Object.entries(brutes).sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`   ${String(n).padStart(4)}  ${h}`);
  for (const [h, n] of nonCouverts.slice(0, 30)) console.log(`   ${String(n).padStart(4)}  ${h}`);

  if (SORTIE) {
    fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
    fs.writeFileSync(SORTIE, JSON.stringify({ quand: new Date().toISOString(), dir: DIR, cartes: CARTES, liaisons: LIAISONS, tally, hotes, nonCouverts, manquants, manquantsUrl, brutes, resultats }, null, 1));
    console.log("\nrapport : " + SORTIE);
  }
}

principal().catch((e) => { console.error(e); process.exit(1); });
