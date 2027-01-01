#!/usr/bin/env node
/**
 * sandbox.js — le bac de l'application, réutilisable.
 *
 * Extrait de `debug_one.js` (mêmes ponts, mêmes helpers DOM, même chargeur de
 * pack) pour que plusieurs harnais mesurent dans des conditions identiques.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const cheerio = require("cheerio");

const UA =
  "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36 EndlessSea/0.33";

async function rawFetch(url, headers, init) {
  const t0 = Date.now();
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, { ...(init || {}), redirect: "follow", signal: ctl.signal,
      headers: Object.assign({ "User-Agent": UA }, headers) });
    let body = await res.text();
    if (body.length > 4e6) body = body.slice(0, 4e6);
    return { code: res.status, finalUrl: res.url || url, headers: Object.fromEntries(res.headers.entries()), body, ms: Date.now() - t0 };
  } catch (e) {
    return { code: 0, finalUrl: url, headers: {}, body: "", ms: Date.now() - t0 };
  } finally { clearTimeout(t); }
}
const parse = (j) => { try { return j ? JSON.parse(j) : {}; } catch (e) { return {}; } };

function makeBridge(log) {
  return {
    async get(url, h) {
      const r = await rawFetch(url, parse(h));
      log(`GET ${r.code} ${r.body.length}o ${r.ms}ms ${url}`);
      if (r.code === 403 || r.code === 503) throw new Error("CaptchaRequired: " + r.code);
      return r.body;
    },
    async getFull(url, h) { const r = await rawFetch(url, parse(h)); log(`GETFULL ${r.code} ${r.body.length}o ${r.ms}ms ${url}`); return JSON.stringify(r); },
    async getRendered(url, h, waitMs) {
      const qs = new URLSearchParams({ url: String(url), wait: String(waitMs || 3500) });
      const hh = parse(h);
      if (hh && (hh.Referer || hh.referer)) qs.set("referer", hh.Referer || hh.referer);
      const res = await fetch((process.env.ES_RENDER_URL || "http://127.0.0.1:8791") + "/render?" + qs);
      const body = await res.text();
      log(`RENDU ${body.length}o ${url}`);
      if (body.indexOf("__RENDER_ERROR__:") === 0) throw new Error(body.slice(0, 120));
      return body;
    },
    async getRenderedFull(url, h, waitMs) {
      const b = await this.getRendered(url, h, waitMs);
      return JSON.stringify({ code: 200, finalUrl: url, headers: {}, body: b });
    },
    async post(url, body, h) { const r = await rawFetch(url, parse(h), { method: "POST", body }); log(`POST ${r.code} ${r.body.length}o ${r.ms}ms ${url}`); return r.body; },
  };
}
function makeHtml() {
  const cache = [];
  const doc = (page) => {
    const html = String(page || "");
    for (const e of cache) if (e.html === html) return e.$;
    const $ = cheerio.load(html);
    cache.unshift({ html, $ });
    while (cache.length > 3) cache.pop();
    return $;
  };
  const abs = (h, b) => { try { return new URL(h, b || undefined).toString(); } catch (e) { return h || ""; } };
  // Le pont natif rend `attrs` (table des attributs) : les extensions
  // officielles lisent el.attr("href") -> el.attrs.href.
  const describe = (el, base, $) => {
    const n = $(el); const raw = (el && el.attribs) || {}; const attrs = {};
    for (const k in raw) attrs[k] = String(raw[k]);
    const src = attrs["data-src"] || attrs["data-original"] || attrs["data-lazy-src"] || attrs.src || "";
    return { tag: (el && el.name) || "", text: n.text().replace(/\s+/g, " ").trim(), html: $.html(n) || "",
      attrs, href: abs(attrs.href || "", base), src: abs(src, base) };
  };
  return {
    select(page, sel, base) { try { const $ = doc(page); const out = [];
      $(sel).each((_, el) => out.push(describe(el, base, $)));
      return JSON.stringify(out.slice(0, 200)); } catch (e) { return "[]"; } },
    selectFirst(page, sel, base) { try { const $ = doc(page); const el = $(sel).first(); return el.length ? JSON.stringify(describe(el.get(0), base, $)) : "null"; } catch (e) { return "null"; } },
    text(page, sel) { try { const $ = doc(page); return (sel ? $(sel).first() : $.root()).text().replace(/\s+/g, " ").trim(); } catch (e) { return ""; } },
    attr(page, sel, name, base) { try { const $ = doc(page); const el = $(sel).first(); if (!el.length) return ""; const v = el.attr(name) || ""; return /^(href|src)$/i.test(name) ? abs(v, base) : v; } catch (e) { return ""; } },
  };
}

function makeDom(html) {
  const abs = (rel, base) => {
    try { return new URL(String(rel == null ? "" : rel), base || undefined).toString(); }
    catch (e) { return String(rel == null ? "" : rel); }
  };
  return (rawHtml, baseUrl) => {
    const page = String(rawHtml == null ? "" : rawHtml);
    const base = baseUrl == null ? "" : String(baseUrl);
    return {
      select(css) { try { return JSON.parse(html.select(page, String(css || ""), base)); } catch (e) { return []; } },
      first(css) { try { return JSON.parse(html.selectFirst(page, String(css || ""), base)); } catch (e) { return null; } },
      text(css) { try { return html.text(page, String(css || "")); } catch (e) { return ""; } },
      attr(css, name) { try { return html.attr(page, String(css || ""), String(name || ""), base); } catch (e) { return ""; } },
      absUrl(rel) { return abs(rel, base); },
    };
  };
}

const __bridge = makeHtml();
const __dom = makeDom(__bridge);

function chargePack(dir) {
  const candidat = path.join(dir, "extractors-pack-milly.js");
  const file = fs.existsSync(candidat)
    ? candidat
    : path.join(__dirname, "..", "dist", "extractors-pack-milly.js");
  const code = fs.readFileSync(file, "utf8");
  const desc = JSON.parse(code.match(/^\/\/\s*@extractors\s+(\[.*\])$/m)[1]);
  const logs = [];
  const sb = {
    console: { log: (m) => logs.push(String(m)), warn() {}, error() {}, info() {}, debug() {} },
    http: makeBridge((m) => logs.push("  [pack] " + m)), html: __bridge, dom: __dom,
    setTimeout, clearTimeout, URL, URLSearchParams, TextEncoder, TextDecoder,
    crypto: require("crypto").webcrypto, Buffer, JSON, Math, Date, Promise, RegExp,
    String, Number, Boolean, Array, Object, Error, Map, Set, Intl,
  };
  sb.globalThis = sb; sb.self = sb;
  vm.runInContext(code, vm.createContext(sb), { filename: "pack.js" });
  const byHost = new Map();
  for (const d of desc) for (const h of d.hosts) byHost.set(h.toLowerCase(), d.name);
  return {
    file,
    names: desc.map((d) => d.name),
    hosts: byHost,
    logs,
    match(url) {
      try {
        const h = new URL(url).host.toLowerCase();
        if (byHost.has(h)) return byHost.get(h);
        for (const [host, n] of byHost) if (h.endsWith("." + host)) return n;
      } catch (e) {}
      return "";
    },
    resolve: (n, u, r) => sb.resolveExtractor(n, u, r),
  };
}

function charge(slug, dir) {
  const PACK = chargePack(dir);
  const logs = [];
  const hits = [];
  const sb = {
    console: { log: (m) => logs.push(String(m)), warn() {}, error() {}, info() {}, debug() {} },
    http: makeBridge((m) => logs.push(m)), html: __bridge, dom: __dom,
    setting(name, fallback) { return fallback; },
    encodeUrl(value) { return encodeURIComponent(String(value == null ? "" : value)); },
    decodeUrl(value) { try { return decodeURIComponent(String(value == null ? "" : value)); } catch (e) { return String(value == null ? "" : value); } },
    base64UrlDecodeBytes(input) { return Buffer.from(String(input || "").replace(/-/g, "+").replace(/_/g, "/"), "base64"); },
    base64UrlEncodeBytes(bytes) { return Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
    base64UrlOf(text) { return Buffer.from(String(text || ""), "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
    extractors: {
      async resolve(url, referer) {
        const nom = PACK.match(url);
        if (!nom) { logs.push("  pack: aucun extracteur pour " + url); return "[]"; }
        hits.push(nom);
        const out = await PACK.resolve(nom, url, referer);
        return typeof out === "string" ? out : JSON.stringify(out || []);
      },
    },
    setTimeout, clearTimeout, URL, URLSearchParams, TextEncoder, TextDecoder,
    crypto: require("crypto").webcrypto, Buffer, JSON, Math, Date, Promise, RegExp,
    String, Number, Boolean, Array, Object, Error, Map, Set, Intl,
  };
  sb.globalThis = sb; sb.self = sb;
  vm.runInContext(fs.readFileSync(path.join(dir, slug + ".js"), "utf8"), vm.createContext(sb), { filename: slug + ".js" });
  return { sb, logs, hits, PACK };
}

module.exports = { charge, chargePack, rawFetch, UA };
