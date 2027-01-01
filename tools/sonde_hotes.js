#!/usr/bin/env node
/**
 * sonde_hotes.js — qu'est-ce qu'un hébergeur non listé ?
 *
 * Le harnais `essai_multi.js` relève les pages d'embed que le pack ne
 * reconnaît pas. Ce n'est pas une liste de « serveurs à ajouter » : il y a
 * trois familles très différentes, et les confondre ferait ajouter des régies
 * publicitaires au pack.
 *
 *   1. une page de lecteur, d'une famille que le pack connaît déjà sous un
 *      autre domaine (Voe, Filemoon, StreamSB, Vudeo…) → il suffit d'ajouter
 *      le domaine à la liste de l'extracteur, pas d'écrire du code ;
 *   2. une page de lecteur d'une famille inconnue → extracteur à écrire ;
 *   3. une régie publicitaire ou un mouchard → à ignorer, jamais à résoudre.
 *
 * Ce que la sonde regarde : le code HTTP, la taille, et les signatures connues
 * (packer, `sources`, `master.m3u8`, `window.__voe`, `file:`, `streamsb`…).
 *
 *   node tools/sonde_hotes.js --json ../../audit/hotes-a-construire.json
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { chargePack, rawFetch } = require("./sandbox.js");

const argv = process.argv.slice(2);
function opt(nom, defaut) {
  const i = argv.indexOf("--" + nom);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : defaut;
}
const DIR = path.resolve(opt("dir", path.join(__dirname, "..", "dist")));
const ENTREE = opt("audit", path.join(__dirname, "..", "..", "..", "audit", "multi-canaux.json"));
const SORTIE = opt("json", "");
const MAXPAR = parseInt(opt("par", "6"), 10);

/* Familles reconnues, avec la signature qui les trahit dans la page. */
const FAMILLES = [
  { nom: "Voe", motifs: [/window\.__voe/i, /voe\s*\.\s*sx/i, /"voe"/i, /const\s+voe\b/i] },
  { nom: "Filemoon", motifs: [/filemoon/i, /moonplayer/i, /master\.m3u8/i] },
  { nom: "StreamSB", motifs: [/streamsb/i, /sources\s*:\s*\[\s*\{\s*file/i, /sbfull|sbspeed|sbthe/i] },
  { nom: "Vudeo", motifs: [/vudeo/i, /sources\s*:\s*\[/i] },
  { nom: "DoodStream", motifs: [/doodstream/i, /dood\./i, /\/pass_md5\//] },
  { nom: "Uqload", motifs: [/uqload/i, /\/embed-/i] },
  { nom: "Vidmoly", motifs: [/vidmoly/i] },
  { nom: "Mixdrop", motifs: [/mixdrop/i, /wurl\(\)/i] },
  { nom: "Streamtape", motifs: [/streamtape/i, /robotlink/i] },
  { nom: "Vidara", motifs: [/vidara/i] },
  { nom: "Frembed", motifs: [/frembed/i, /link1/i] },
  { nom: "MegaPlay", motifs: [/megaplay/i] },
  { nom: "Vidsrc/embed", motifs: [/vidsrc/i, /vsembed|2embed|multiembed/i, /newPlayer\.php/i, /_go\.php/i] },
  { nom: "AniSrc", motifs: [/anisrc/i] },
  { nom: "Regie publicitaire", motifs: [/adtng|exoclick|trafficjunky|juicyads|popads|whitetrafsa|sadbaguette|propellerads|adsterra/i] },
];

const SIGNAUX_MEDIA = [
  { nom: "m3u8 en clair", re: /https?:\/\/[^"'\\\s]+\.m3u8[^"'\\\s]*/gi },
  { nom: "mp4 en clair", re: /https?:\/\/[^"'\\\s]+\.mp4[^"'\\\s]*/gi },
  { nom: "sources json", re: /"(?:file|src|url)"\s*:\s*"(https?:[^"]+)"/gi },
  { nom: "packer", re: /eval\(function\(p,a,c,k,e,[dr]\)/i },
];

function classer(html, url) {
  const familles = [];
  for (const f of FAMILLES) if (f.motifs.some((m) => m.test(html))) familles.push(f.nom);
  const medias = [];
  for (const s of SIGNAUX_MEDIA) {
    const m = html.match(s.re) || [];
    for (const u of m.slice(0, 3)) medias.push({ type: s.nom, url: String(u).slice(0, 160) });
  }
  return { familles, medias };
}

async function sondeHote(hote, urls) {
  const r = { hote, urls, essais: [], verdict: "inconnu", famille: "", medias: [] };
  for (const url of urls.slice(0, 2)) {
    const res = await rawFetch(url, { Referer: urls[0] ? new URL(urls[0]).origin + "/" : "" });
    const html = String(res.body || "");
    const c = classer(html, url);
    const essai = {
      url: String(url).slice(0, 120), code: res.code, taille: html.length,
      familles: c.familles, medias: c.medias.slice(0, 4),
    };
    r.essais.push(essai);
    if (!r.famille && c.familles.length) r.famille = c.familles[0];
    if (c.medias.length) r.medias.push(...c.medias.slice(0, 2));
  }
  if (r.medias.length) r.verdict = "lisible en clair";
  else if (/Regie publicitaire/.test(r.famille)) r.verdict = "regie publicitaire";
  else if (r.famille) r.verdict = "famille " + r.famille;
  else if (r.essais.every((e) => e.code === 0)) r.verdict = "muet";
  else r.verdict = "famille inconnue";
  return r;
}

(async () => {
  const d = JSON.parse(fs.readFileSync(ENTREE, "utf8"));
  const manquants = d.manquants || {};
  const urls = d.manquantsUrl || {};
  const cibles = Object.entries(manquants).sort((a, b) => b[1] - a[1]);
  console.log(`${cibles.length} hôtes non couverts repérés, ${cibles.length} à sonder`);

  const resultats = [];
  let i = 0;
  async function ouvrier() {
    while (i < cibles.length) {
      const [hote, n] = cibles[i++];
      const liste = (urls[hote] && urls[hote].length) ? urls[hote] : ["https://" + hote + "/"];
      const r = await sondeHote(hote, liste);
      r.occurrences = n;
      resultats.push(r);
      console.log(
        `${String(n).padStart(4)}  ${hote.padEnd(32)} ${r.verdict.padEnd(24)} ${r.medias.length ? r.medias[0].url.slice(0, 70) : ""}`
      );
    }
  }
  await Promise.all(Array.from({ length: Math.min(MAXPAR, cibles.length) }, ouvrier));
  resultats.sort((a, b) => b.occurrences - a.occurrences);

  if (SORTIE) {
    fs.writeFileSync(SORTIE, JSON.stringify({ quand: new Date().toISOString(), resultats }, null, 1));
    console.log("rapport : " + SORTIE);
  }
})();
