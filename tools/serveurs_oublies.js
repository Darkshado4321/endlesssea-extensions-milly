#!/usr/bin/env node
/**
 * serveurs_oublies.js — les lecteurs que l'extension ne liste pas.
 *
 * Une extension peut rendre 2 flux alors que la page en propose 6 : ses
 * sélecteurs ne voyaient que deux `<iframe>`, ou elle s'arrêtait au premier lot
 * (notre correctif de vitesse arrête à trois flux — il faut vérifier que ce
 * plafond ne coupe pas des serveurs réellement disponibles).
 *
 * Ce harnais part de la page de l'épisode (celle que l'extension demande), y
 * relève **tous** les lecteurs potentiels — `<iframe src>`, `data-src`,
 * `data-url`, liens `embed`/`player` — puis demande au pack de les résoudre.
 * Ce qui se résout et que `loadLinks` n'a pas rendu est un serveur **oublié**.
 *
 *   node tools/serveurs_oublies.js --slugs hdss,frembed --ep 1
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { charge, rawFetch } = require("./sandbox.js");

const argv = process.argv.slice(2);
function opt(nom, defaut) {
  const i = argv.indexOf("--" + nom);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : defaut;
}
const DIR = path.resolve(opt("dir", path.join(__dirname, "..", "dist")));
const SLUGS = (opt("slugs", "hdss,frembed,cpasmieux,vostfree,animoflix,movix,adkami,frenchstream,xalaflix")).split(",");
const EP = parseInt(opt("ep", "1"), 10);
const SORTIE = opt("json", "");

const MOTIFS = [
  /<iframe[^>]+src\s*=\s*["']([^"']+)["']/gi,
  /<(?:div|button|li|a)[^>]+data-(?:src|url|link)\s*=\s*["']([^"']+)["']/gi,
  /["'](https?:\/\/[^"'<> ]*(?:embed|player|lecteur|\/e\/)[^"'<> ]*)["']/gi,
];

function lecteurs(html, base) {
  const vus = new Set();
  for (const re of MOTIFS) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(html))) {
      let u = String(m[1] || "").trim();
      if (!u || u.startsWith("data:") || u === "about:blank") continue;
      try { u = new URL(u, base).toString(); } catch (e) { continue; }
      if (!/^https?:/i.test(u)) continue;
      vus.add(u);
    }
  }
  return [...vus];
}

async function essai(slug) {
  const r = { slug, fiche: "", rendus: [], page: "", oublies: [], ms: 0 };
  const t0 = Date.now();
  let bac;
  try { bac = charge(slug, DIR); } catch (e) { r.erreur = String(e).slice(0, 100); return r; }
  const { sb, PACK } = bac;

  const cats = await sb.categories();
  const cat = (cats || []).find((c) => c && c.key);
  const page = await sb.getMainPage(1, cat.key);
  const carte = (page.items || [])[0];
  if (!carte) { r.erreur = "aucune carte"; return r; }
  const detail = await sb.load(carte.url);
  const eps = [];
  if (detail && Array.isArray(detail.episodes)) eps.push(...detail.episodes);
  if (detail && Array.isArray(detail.seasons)) for (const s of detail.seasons) if (s && Array.isArray(s.episodes)) eps.push(...s.episodes);
  const payload = eps[Math.min(EP, Math.max(0, eps.length - 1))] || detail.data || { url: carte.url };
  const urlPage = payload && (payload.url || payload.episodeUrl || payload.link) || carte.url;
  r.fiche = String(urlPage).slice(0, 140);

  const liens = await sb.loadLinks(JSON.stringify(payload));
  const liste = typeof liens === "string" ? JSON.parse(liens || "[]") : (liens || []);
  r.rendus = liste.map((l) => ({ server: l.server, url: String(l.url).slice(0, 120) }));

  // La page de l'épisode, telle que l'extension la voit.
  const hote = (() => { try { return new URL(urlPage).origin; } catch (e) { return ""; } })();
  const res = await rawFetch(urlPage, { Referer: hote + "/" });
  r.page = `${res.code} ${String(res.body || "").length} o`;
  const html = String(res.body || "");

  // Les lecteurs de la page, résolus par le pack, un par un.
  const dedans = new Set(liste.map((l) => String(l.url)));
  for (const u of lecteurs(html, urlPage).slice(0, 12)) {
    if (dedans.has(u)) continue;
    const nom = PACK.match(u);
    let nb = 0;
    let premier = "";
    if (nom) {
      try {
        const out = await PACK.resolve(nom, u, urlPage);
        const l = typeof out === "string" ? JSON.parse(out || "[]") : (out || []);
        nb = (l || []).length;
        premier = nb ? String(l[0].url).slice(0, 100) : "";
      } catch (e) { nb = 0; }
    }
    r.oublies.push({ url: u.slice(0, 140), extracteur: nom || "", liens: nb, premier });
  }
  r.ms = Date.now() - t0;
  return r;
}

(async () => {
  const resultats = [];
  for (const slug of SLUGS) {
    const r = await essai(slug.trim());
    resultats.push(r);
    const oubliesResolus = r.oublies.filter((o) => o.liens > 0);
    console.log(
      `\n== ${r.slug} — ${r.rendus.length} flux rendus, page ${r.page}, ${r.oublies.length} lecteur(s) en plus, ` +
      `${oubliesResolus.length} résolvable(s) — ${r.ms} ms`
    );
    if (r.erreur) console.log("   erreur : " + r.erreur);
    for (const o of r.oublies) {
      console.log(`   ${o.liens > 0 ? "OUBLIÉ" : "       "} ${(o.extracteur || "(hors pack)").padEnd(14)} ${o.liens} lien(s)  ${o.url}`);
      if (o.premier) console.log(`            → ${o.premier}`);
    }
  }
  if (SORTIE) fs.writeFileSync(SORTIE, JSON.stringify(resultats, null, 1));
})();
