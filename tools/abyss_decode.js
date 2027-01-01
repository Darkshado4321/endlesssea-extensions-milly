#!/usr/bin/env node
/**
 * abyss_decode.js — décode un lecteur Abyssplayer, hors application.
 *
 * Abyssplayer (`player.abyssplayer.com`, anciennement Hydrax, ou abyss.to)
 * ne rend pas de flux : il pose dans sa page un blob `datas` (base64) qui
 * contient la liste des médias, chiffrée. Voici le format, établi le
 * 2026-12-29 en comparant la page, le lecteur (`iamcdn.net/player-v5/…`) et
 * ce que la page demande réellement au réseau :
 *
 *   datas (base64)
 *     └─ texte JSON : {"slug", "md5_id", "user_id", "media":"<chiffré échappé>"}
 *          └─ media : AES-256-CTR
 *               clé    = md5(hex) de  "<user_id>:<slug>:<md5_id>"   (32 octets ASCII)
 *               contre = les 16 premiers octets de cette clé (ASCII)
 *          └─ clair : {"mp4":{"sources":[{label,res_id,size,codec,path,url,…}],
 *                      "domains":[…], "fristDatas":[…], "services":[…]}}
 *          └─ URL du média : <sources[].url> + "/" + <sources[].path>
 *
 * Vérifié : les URLs rendues répondent 206 en `application/octet-stream`,
 * **mais** la tête du fichier est chiffrée (les 64 premiers Kio, déchiffrés
 * par le service worker du lecteur) : un lecteur vidéo y voit des octets
 * aléatoires au lieu de la boîte `ftyp`. Sans mandataire qui déchiffre à la
 * volée, ce lien n'est pas lisible dans l'application — d'où le refus de
 * l'ajouter au pack (un mauvais lien est pire qu'aucun lien).
 *
 *   node tools/abyss_decode.js https://player.abyssplayer.com/hnDtmYuKhP
 */
"use strict";
const crypto = require("crypto");

const UA =
  "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36";

async function octets(url, combien) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Referer: "https://player.abyssplayer.com/", Range: "bytes=0-" + (combien - 1) },
      redirect: "follow",
      signal: ctl.signal,
    });
    return Buffer.from(await res.arrayBuffer());
  } finally {
    clearTimeout(t);
  }
}

async function get(url, referer) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, ...(referer ? { Referer: referer } : {}) },
      redirect: "follow",
      signal: ctl.signal,
    });
    return await res.text();
  } finally {
    clearTimeout(t);
  }
}

/** Dé-échappement d'une chaîne JSON, octet par octet (les `\u00XX` sont des octets). */
function octetsDeChaine(v) {
  const out = [];
  for (let k = 0; k < v.length; k++) {
    const c = v[k];
    if (c !== "\\") { out.push(v.charCodeAt(k) & 0xff); continue; }
    const n = v[k + 1];
    if (n === "u") { out.push(parseInt(v.substr(k + 2, 4), 16) & 0xff); k += 5; }
    else if (n === "n") { out.push(10); k += 1; }
    else if (n === "r") { out.push(13); k += 1; }
    else if (n === "t") { out.push(9); k += 1; }
    else if (n === "b") { out.push(8); k += 1; }
    else if (n === "f") { out.push(12); k += 1; }
    else if (n === '"' || n === "\\" || n === "/") { out.push(v.charCodeAt(k + 1) & 0xff); k += 1; }
    else { out.push(0x5c); }
  }
  return Buffer.from(out);
}

function decoderDatas(blob) {
  const raw = Buffer.from(String(blob).replace(/[^A-Za-z0-9+/=]/g, ""), "base64");
  const texte = raw.toString("latin1");
  const i = texte.indexOf('"media":"');
  if (i < 0) throw new Error("pas de champ media dans datas");
  const entete = texte.slice(0, i);
  const slug = /"slug":"([^"]+)"/.exec(entete)[1];
  const md5id = /"md5_id":(\d+)/.exec(entete)[1];
  const uid = /"user_id":(\d+)/.exec(entete)[1];

  let fin = texte.lastIndexOf('"}');
  if (fin < 0) fin = texte.lastIndexOf('"');
  const valeur = texte.slice(i + 9, fin);

  const cleHex = crypto.createHash("md5").update(`${uid}:${slug}:${md5id}`).digest("hex");
  const cle = Buffer.from(cleHex, "utf8");
  const d = crypto.createDecipheriv("aes-256-ctr", cle, cle.slice(0, 16));
  const clair = Buffer.concat([d.update(octetsDeChaine(valeur)), d.final()]);
  const t = clair.toString("latin1");

  // La charge utile est un JSON ; il peut être suivi d'octets non textuels.
  let objet = null;
  for (let finJson = t.lastIndexOf("}"); finJson > 0 && !objet; finJson = t.lastIndexOf("}", finJson - 1)) {
    try { objet = JSON.parse(t.slice(0, finJson + 1)); } catch (e) { /* on raccourcit */ }
  }
  return { slug, md5id, uid, cleHex, objet, brut: t };
}

async function principal() {
  const url = process.argv[2];
  if (!url) { console.error("usage : node tools/abyss_decode.js <url du lecteur>"); process.exit(2); }
  const html = await get(url);
  const m = /(?:const|var|let)\s+datas\s*=\s*"([^"]+)"/.exec(html);
  if (!m) { console.error("blob datas introuvable — la page a peut-être changé de forme"); process.exit(1); }
  const r = decoderDatas(m[1]);
  console.log(`page   : ${url}`);
  console.log(`blob   : ${m[1].length} caractères base64`);
  console.log(`entête : slug=${r.slug} md5_id=${r.md5id} user_id=${r.uid}`);
  console.log(`clé    : md5("${r.uid}:${r.slug}:${r.md5id}") = ${r.cleHex}`);
  const sources = (r.objet && r.objet.mp4 && r.objet.mp4.sources) || [];
  console.log(`sources: ${sources.length}`);
  for (const s of sources) {
    const lien = String(s.url || "").replace(/\/$/, "") + "/" + String(s.path || "").replace(/^\//, "");
    console.log(`   ${String(s.label || "?").padEnd(6)} ${String(s.codec || "").padEnd(5)} ` +
      `${s.size ? Math.round(s.size / 1048576) + " Mo" : ""}`);
    console.log(`          ${lien}`);
  }
  console.log("\nrappel : la tête du fichier est chiffrée, donc ces URLs ne sont pas " +
    "lisibles sans mandataire de déchiffrement.");

  if (process.argv.includes("--entete") && sources.length) {
    const s0 = sources[0];
    const lien = String(s0.url || "").replace(/\/$/, "") + "/" + String(s0.path || "").replace(/^\//, "");
    const nom = String(s0.path || "").split("/").pop();
    const tete = await octets(lien, 65536);
    const cleHex = crypto.createHash("md5").update(nom).digest("hex");
    const cle = Buffer.from(cleHex, "utf8");
    const d = crypto.createDecipheriv("aes-256-ctr", cle, cle.slice(0, 16));
    const clair = Buffer.concat([d.update(tete), d.final()]);
    console.log(`\ntête déchiffrée : ${tete.length} octets, clé md5("${nom}") = ${cleHex}`);
    console.log(`   signature : « ${clair.slice(4, 8).toString("latin1")} » ` +
      `(${clair.slice(0, 8).toString("hex")}) — un MP4 valide si « ftyp »`);
  }
}

if (require.main === module) principal().catch((e) => { console.error(String(e).slice(0, 200)); process.exit(1); });
module.exports = { decoderDatas };
