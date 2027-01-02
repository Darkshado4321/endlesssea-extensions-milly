#!/usr/bin/env node
/**
 * verifie_promotion.js — porte de promotion « en travaux » → « vérifié ».
 *
 * Une source n'est promue que si un de ses liens se comporte COMME UN FLUX :
 *   - playlist HLS : le corps commence par `#EXTM3U` ;
 *   - fichier vidéo : 200/206 avec un type `video/*` ou `application/octet-stream`.
 * Une page de téléchargement (mirrored.to, pixeldrain…) rend du HTML : refusée,
 * même si elle répond 200. C'est la différence entre « la fiche rend un lien »
 * et « la fiche rend un flux ».
 *
 *   node tools/verifie_promotion.js --slugs a,b,c --tsv /tmp/promotion.tsv
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { charge, UA } = require("./sandbox.js");

const argv = process.argv.slice(2);
const opt = (n, d) => {
  const i = argv.indexOf("--" + n);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : d;
};
const DIR = path.resolve(opt("dir", path.join(__dirname, "..", "dist")));
const TSV = opt("tsv", "/tmp/promotion.tsv");
const PAR = Math.max(1, parseInt(opt("par", "1"), 10));
const SLUGS = opt("slugs", "").split(",").map((s) => s.trim()).filter(Boolean);

/* Lit au plus quelques kilo-octets et coupe la connexion.
 *
 * `rawFetch` avale le corps entier : sur un MP4 de plusieurs centaines de
 * mégaoctets (mesuré sur xmaza) le processus était tué par le noyau (code 137)
 * et la source paraissait « plantée » alors que son flux est bon. Ici on
 * n'ouvre le corps que pour lire l'en-tête de playlist. */
async function litEntete(url, headers) {
  const ctl = new AbortController();
  const minuteur = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: ctl.signal,
      headers: Object.assign({ "User-Agent": UA, Range: "bytes=0-2047", Connection: "close" }, headers || {}),
    });
    const type = String(res.headers.get("content-type") || "").toLowerCase();
    let debut = "";
    if (res.body && typeof res.body.getReader === "function") {
      const lecteur = res.body.getReader();
      try {
        const { value } = await lecteur.read();
        debut = value ? Buffer.from(value).toString("utf8") : "";
      } finally {
        try { await lecteur.cancel(); } catch (e) {}
      }
    } else {
      debut = String(await res.text()).slice(0, 2048);
    }
    return { code: res.status, type, debut };
  } finally {
    clearTimeout(minuteur);
    try { ctl.abort(); } catch (e) {}
  }
}

/** Vrai si la réponse est un flux, d'après son début et son type. */
function estFlux(r) {
  if (!r || (r.code !== 200 && r.code !== 206)) return "";
  if (/^\s*#EXTM3U/.test(r.debut)) return "hls";
  if (/^video\//.test(r.type) || /octet-stream/.test(r.type)) return "fichier";
  // Un CDN qui ne dit pas son type mais commence par une signature vidéo :
  // `ftyp` (MP4/MOV) ou `\x1aE\xdf\xa3` (MKV) dans les premiers octets.
  if (/ftyp|^\x1aE\xdf\xa3/.test(r.debut)) return "fichier";
  return "";
}

/** Classe un lien : "hls" | "fichier" | "" (page, pub, rien).
 *
 * Deuxième essai avec `Origin` : plusieurs CDN HLS refusent (403) une requête
 * qui n'apporte que le `Referer` — même piège que sur xmoviesforyou. Ce n'est
 * pas une preuve d'échec de la source, seulement un en-tête manquant : sans
 * cette seconde chance, `asianpinay` et consorts restaient « en travaux ». */
async function nature(url, headers) {
  if (/^esabyss:\/\//i.test(url)) return "app";
  const h = Object.assign({}, headers || {});
  try {
    const premier = await litEntete(url, h);
    const vu = estFlux(premier);
    if (vu) return vu;

    const referer = h.Referer || h.referer || "";
    if (referer && !h.Origin && !h.origin) {
      let origine = "";
      try { origine = new URL(referer).origin; } catch (e) { origine = ""; }
      if (origine) {
        const second = await litEntete(url, Object.assign({}, h, { Origin: origine }));
        const vu2 = estFlux(second);
        if (vu2) return vu2;
      }
    }
    return "";
  } catch (e) {
    return "";
  }
}

async function uneSource(slug) {
    let ligne;
    try {
      const { sb } = charge(slug, DIR);
      const cats = await sb.categories();
      let carte = null;
      for (const c of cats.slice(0, 3)) {
        const p = await sb.getMainPage(1, c.key);
        if (p && p.items && p.items.length) { carte = p.items[0]; break; }
      }
      if (!carte) ligne = [slug, "REFUS", 0, 0, "aucune carte"];
      else {
        const d = await sb.load(carte.url);
        const eps = ((d.seasons || [])[0] || {}).episodes || [];
        if (!eps.length) ligne = [slug, "REFUS", 0, 0, "fiche sans episode"];
        else {
          const liens = await sb.loadLinks(JSON.stringify(eps[0]));
          let flux = 0;
          const preuves = [];
          for (const l of liens.slice(0, 8)) {
            const n = await nature(l.url, l.headers);
            if (n) { flux++; if (preuves.length < 2) preuves.push(n + ":" + String(l.url).slice(0, 90)); }
          }
          ligne = [slug, flux ? "PROMOUVOIR" : (liens.length ? "LIEN-SANS-FLUX" : "SANS-LIEN"), liens.length, flux, preuves.join(" ") || "aucun flux lisible"];
        }
      }
    } catch (e) {
      ligne = [slug, "ERREUR", 0, 0, String((e && e.message) || e).slice(0, 120)];
    }
    const sortie = ligne.join("\t");
    fs.appendFileSync(TSV, sortie + "\n");
    console.log(sortie);
}

(async () => {
  fs.writeFileSync(TSV, ["slug", "verdict", "liens", "flux", "preuve"].join("\t") + "\n");
  const file = SLUGS.slice();
  await Promise.all(
    Array.from({ length: Math.min(PAR, file.length) }, async () => {
      while (file.length) await uneSource(file.shift());
    })
  );
  console.log("terminé : " + TSV);
})().catch((e) => { console.error(e); process.exit(1); });
