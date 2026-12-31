#!/usr/bin/env node
/**
 * Découvre les vraies rubriques d'un site au lieu de les deviner.
 *
 * Constat de la sonde : une grande partie des sources « CASSÉ » ne le sont pas
 * à cause d'un changement de site, mais parce que la configuration générée
 * pointe vers des routes inventées (`/catalogue`, `/movies`) qui répondent 404.
 *
 * Ce script part de la page d'accueil réelle, collecte les liens de navigation,
 * les teste (il faut au moins 8 cartes analysables), et n'écrit que des
 * rubriques qui rendent réellement un catalogue.
 *
 * Usage :
 *   node tools/discover_categories.js --probe ../../audit/verification-live.json \
 *        --out tools/discovered_categories.json [--only verdict:CASSÉ] [--limit 40]
 */
"use strict";

const fs = require("fs");
const path = require("path");
const cheerio = require("cheerio");

const UA =
  "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36 EndlessSea/0.33";

const args = { probe: "", out: "tools/discovered_categories.json", only: "verdict:CASSÉ", limit: 0, dir: "dist" };
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a === "--probe") args.probe = process.argv[++i];
  else if (a === "--out") args.out = process.argv[++i];
  else if (a === "--only") args.only = process.argv[++i];
  else if (a === "--limit") args.limit = Number(process.argv[++i]);
  else if (a === "--dir") args.dir = process.argv[++i];
}

const INCLUDE = /(film|movie|serie|series|série|tv|anime|anim[eo]|catalog|catalogo|browse|popular|populaire|trend|latest|recent|récent|new|nouveaut|episode|épisode|video|vidéo|genre|top|film|pelicula|seriale|dorama|ongoing|dublado|legendado|vostfr|vf|adult|porn|jav|hentai)/i;
const EXCLUDE = /(login|register|sign-?up|contact|dmca|privacy|terms|cgu|about|faq|profile|account|search|cart|premium|donate|rss|sitemap|policy|legal|user|comment|report|advertis|app|android|ios|telegram|discord|reddit|twitter|facebook|instagram|episode\.php|watch|info)/i;
// Un slug de contenu (« lunok-2026-vivamax-full-movie-1080p ») n'est pas une
// rubrique : trop long, ou contenant une année / une qualité.
const CONTENT_SLUG = /(\d{4}|1080p|720p|4k|-full-|-movie-\d|episode-\d|\bep\d)/i;

async function fetchText(url, timeout = 15000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeout);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: ctl.signal,
      headers: { "User-Agent": UA, Accept: "text/html,*/*" },
    });
    const body = await res.text();
    return { code: res.status, body, finalUrl: res.url || url };
  } finally {
    clearTimeout(timer);
  }
}

// Même logique de comptage que le moteur : ancres contenant une image.
function countCards(html, pageUrl) {
  const $ = cheerio.load(html);
  const seen = new Set();
  let cards = 0;
  $("a").each((_, el) => {
    const href = $(el).attr("href") || "";
    if (!href || href.startsWith("#") || /^(javascript:|mailto:)/i.test(href)) return;
    let abs;
    try {
      abs = new URL(href, pageUrl).toString();
    } catch (e) {
      return;
    }
    if (seen.has(abs)) return;
    const img = $(el).find("img").first();
    const hasImg = img.length > 0 && (img.attr("src") || img.attr("data-src") || img.attr("data-lazy-src"));
    const longText = $(el).text().replace(/\s+/g, " ").trim().length >= 12;
    if (hasImg || longText) {
      seen.add(abs);
      cards++;
    }
  });
  return { cards, $ };
}

function siteConfig(file) {
  const text = fs.readFileSync(file, "utf8");
  const m = text.match(/^const SITE = (\{[\s\S]*?^\});/m);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch (e) {
    return null;
  }
}

function readableTitle(url, base) {
  const path = url.replace(base, "").replace(/^\/|\/$/g, "");
  const last = path.split("/").filter(Boolean).pop() || "catalogue";
  const cleaned = last.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return cleaned.slice(0, 24) || "Catalogue";
}

function keyFor(title, url) {
  const base = String(title || "").trim().toLowerCase() || url;
  return base
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32) || "rubrique";
}

async function discover(slug, site) {
  const base = String(site.base || "").replace(/\/+$/, "");
  if (!base) return null;
  let home;
  try {
    home = await fetchText(base + "/");
  } catch (e) {
    return null;
  }
  if (!home || !home.body || home.body.length < 500) return null;

  const $ = cheerio.load(home.body);
  const host = new URL(base).host;
  const candidates = [];
  const seen = new Set();

  $("a").each((_, el) => {
    const raw = $(el).attr("href") || "";
    if (!raw || raw.startsWith("#") || /^(javascript:|mailto:|tel:)/i.test(raw)) return;
    let abs;
    try {
      abs = new URL(raw, home.finalUrl);
    } catch (e) {
      return;
    }
    if (abs.host !== host) return;
    if (EXCLUDE.test(abs.pathname) || EXCLUDE.test(raw)) return;
    const clean = abs.origin + abs.pathname.replace(/\/+$/, "/");
    if (clean === base + "/" || seen.has(clean)) return;
    if (abs.pathname.split("/").filter(Boolean).length > 2) return;
    if (!INCLUDE.test(abs.pathname)) return;
    const segments = abs.pathname.split("/").filter(Boolean);
    if (segments.some((seg) => seg.length > 24 || CONTENT_SLUG.test(seg))) return;
    seen.add(clean);
    const text = $(el).text().replace(/\s+/g, " ").trim();
    const inNav = $(el).closest("nav, header, [class*=menu], [class*=nav]").length > 0;
    candidates.push({
      url: clean,
      text: text.length >= 2 && text.length <= 24 && !CONTENT_SLUG.test(text) ? text : "",
      inNav,
    });
  });

  if (!candidates.length) return null;
  // Les liens de menu décrivent les rubriques ; les liens de contenu, non.
  candidates.sort((a, b) => Number(b.inNav) - Number(a.inNav));

  const accepted = [];
  let pageMode = site.pageMode;
  for (const cand of candidates.slice(0, 8)) {
    let page;
    try {
      page = await fetchText(cand.url);
    } catch (e) {
      continue;
    }
    if (!page || page.code !== 200 || !page.body) continue;
    const { cards } = countCards(page.body, page.finalUrl);
    if (cards < 8) continue;
    // Pagination observée sur la page : c'est elle qui décide du mode.
    if (/\?page=2(?:&|"|')/.test(page.body) || /[?&]page=2\b/.test(page.body)) pageMode = "query-page";
    else if (/\/page\/2\//.test(page.body)) pageMode = "path-page";
    accepted.push({
      key: keyFor(cand.text, cand.url),
      title: cand.text || readableTitle(cand.url, base),
      url: cand.url,
      cards,
    });
    if (accepted.length >= 4) break;
  }
  if (accepted.length < 2) return null;

  // clés uniques
  const keys = new Set();
  for (const cat of accepted) {
    let key = cat.key;
    let n = 2;
    while (keys.has(key)) key = cat.key + "-" + n++;
    keys.add(key);
    cat.key = key;
  }
  return {
    categories: accepted.map((c) => ({ key: c.key, title: c.title, url: c.url })),
    pageMode,
    observedCards: accepted.map((c) => c.cards),
    discoveredAt: new Date().toISOString().slice(0, 10),
  };
}

async function main() {
  let slugs = fs
    .readdirSync(args.dir)
    .filter((f) => f.endsWith(".js"))
    .map((f) => f.replace(/\.js$/, ""))
    .sort();

  if (args.only && args.only.startsWith("verdict:")) {
    const verdict = args.only.split(":")[1];
    const probe = JSON.parse(fs.readFileSync(args.probe, "utf8"));
    slugs = probe.results.filter((r) => r.verdict === verdict).map((r) => r.slug);
  } else if (args.only) {
    const wanted = new Set(args.only.split(","));
    slugs = slugs.filter((s) => wanted.has(s));
  }
  if (args.limit) slugs = slugs.slice(0, args.limit);

  const out = fs.existsSync(args.out) ? JSON.parse(fs.readFileSync(args.out, "utf8")) : {};
  let found = 0;
  for (const slug of slugs) {
    const site = siteConfig(path.join(args.dir, slug + ".js"));
    if (!site) continue;
    let result = null;
    try {
      result = await discover(slug, site);
    } catch (e) {
      result = null;
    }
    if (result) {
      out[slug] = result;
      found++;
      console.log(
        `  ${slug.padEnd(24)} ${result.categories.length} rubriques : ` +
          result.categories.map((c) => c.title).join(" · ")
      );
    } else {
      console.log(`  ${slug.padEnd(24)} aucune rubrique exploitable`);
    }
  }
  fs.writeFileSync(args.out, JSON.stringify(out, null, 2) + "\n");
  console.log(`Découverte : ${found}/${slugs.length} sources corrigeables → ${args.out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
