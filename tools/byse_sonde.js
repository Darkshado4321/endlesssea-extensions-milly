#!/usr/bin/env node
/**
 * byse_sonde.js — jusqu'où va la plateforme Byse, et pourquoi elle s'arrête là.
 *
 * Byse sert des lecteurs sous des domaines qui tournent (`trakx.lol`,
 * `bysezejataos.com`, `bysebuho.com`, `ahetxy.org`…). Chaîne observée le
 * 2026-12-29 en écoutant le réseau d'un vrai navigateur :
 *
 *   1. GET  /e/<code>                          page Vite, 4,7 ko, aucun média
 *   2. GET  /api/videos/<code>/embed/details   → embed_frame_url + direct_base_url
 *   3. GET  <frame>/api/videos/<code>/embed/settings → captcha_required: true
 *   4. POST <direct_base>/api/videos/access/challenge → {challenge_id, nonce}
 *   5. la réponse attendue est une **signature ECDSA P-256** du nonce
 *      (`crypto.subtle.sign` sur une paire de clés « empreinte » conservée
 *      par le navigateur), accompagnée de viewer_id / device_id / environment ;
 *   6. puis les routes /embed/captcha et /embed/playback.
 *
 * L'étape 5 est le mur : la clé privée appartient à l'appareil, la signature
 * lie la requête à une empreinte, et un captcha s'y ajoute. Une extension qui
 * n'a que `http.get` ne peut pas la produire ; ce n'est pas une question de
 * sélecteurs.
 *
 *   node tools/byse_sonde.js https://trakx.lol/moon2/newPlayer.php?id=…
 */
"use strict";
const UA =
  "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36";

async function demande(url, options) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, {
      ...(options || {}),
      headers: { "User-Agent": UA, Accept: "application/json, text/html", ...((options && options.headers) || {}) },
      redirect: "follow",
      signal: ctl.signal,
    });
    const corps = await res.text();
    return { code: res.status, corps, finalUrl: res.url };
  } catch (e) {
    return { code: 0, corps: "", erreur: String(e).slice(0, 80) };
  } finally {
    clearTimeout(t);
  }
}

function codeDe(url) {
  try {
    const u = new URL(url);
    const m = /\/e\/([A-Za-z0-9_-]+)/.exec(u.pathname) || /[?&]id=([A-Za-z0-9_-]+)/.exec(u.search);
    return m ? m[1] : "";
  } catch (e) {
    return "";
  }
}

(async () => {
  const url = process.argv[2];
  if (!url) { console.error("usage : node tools/byse_sonde.js <url>"); process.exit(2); }
  const code = codeDe(url);
  const base = new URL(url).origin;
  console.log(`page     : ${url}`);
  console.log(`code     : ${code || "(introuvable)"}`);
  if (!code) process.exit(1);

  const page = await demande(url);
  console.log(`1. page  : HTTP ${page.code}, ${page.corps.length} o, média dans le HTML : ${/\.(m3u8|mp4)/.test(page.corps)}`);

  const details = await demande(`${base}/api/videos/${code}/embed/details`, { headers: { Referer: url } });
  let d = {};
  try { d = JSON.parse(details.corps); } catch (e) {}
  console.log(`2. details : HTTP ${details.code} — titre "${String(d.title || "").slice(0, 40)}", ` +
    `frame "${String(d.embed_frame_url || "").slice(0, 60)}", direct_base "${d.direct_base_url || ""}"`);

  const frameOrigine = (() => { try { return new URL(d.embed_frame_url).origin; } catch (e) { return base; } })();
  const settings = await demande(`${frameOrigine}/api/videos/${code}/embed/settings`, { headers: { Referer: url } });
  let s = {};
  try { s = JSON.parse(settings.corps); } catch (e) {}
  console.log(`3. settings: HTTP ${settings.code} — captcha_required=${s.captcha_required}, ` +
    `premium_only=${s.premium_only}, party.can_start=${s.party && s.party.can_start}`);

  const baseDirecte = d.direct_base_url || frameOrigine;
  const challenge = await demande(`${baseDirecte}/api/videos/access/challenge`, {
    method: "POST",
    headers: { "Content-Type": "text/plain", Referer: url, Origin: frameOrigine },
    body: "{}",
  });
  let c = {};
  try { c = JSON.parse(challenge.corps); } catch (e) {}
  console.log(`4. challenge: HTTP ${challenge.code} — challenge_id "${String(c.challenge_id || "").slice(0, 24)}", ` +
    `nonce ${c.nonce ? "présent (24 o)" : "absent"}, operation "${c.operation || ""}"`);
  console.log("5. mur      : la suite demande une signature ECDSA P-256 du nonce " +
    "(paire de clés d'appareil) puis /embed/captcha et /embed/playback — hors de portée d'une extension HTTP.");
})();
