#!/usr/bin/env node
/**
 * Sonde réseau réelle des extensions Endless Sea.
 *
 * Charge chaque `dist/*.js` dans une VM Node avec un pont `http`/`extractors`
 * compatible avec celui de l'application Android (JsProviderEngine.kt), puis
 * joue le parcours complet :
 *   categories() -> getMainPage(1) -> search() -> load() -> loadLinks()
 *
 * Aucun média n'est téléchargé : seuls les pages HTML/JSON et les liens
 * retournés par l'extension sont inspectés.
 *
 * Usage :
 *   node tools/live_probe.js --dir dist --limit 20
 *   node tools/live_probe.js --dir dist --only adkami,movix --json out.json
 *   node tools/live_probe.js --dir dist --concurrency 10 --json docs/verification-live.json
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const UA =
  "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36 EndlessSea/0.33";

function parseArgs(argv) {
  const out = {
    dir: path.join(__dirname, "..", "dist"),
    concurrency: 6,
    limit: 0,
    only: null,
    json: null,
    timeout: 20000,
    start: 0,
    // Une vérification de flux qui tombe sur une erreur réseau (DNS, TLS,
    // rafale) est retentée : `eporner` et `bigporn` sortaient PARTIEL sur un
    // simple `fetch failed` alors que le lien rend un média mesuré à la main.
    retry: 2,
    // Fidélité : le bac à sable de la sonde ne doit exposer QUE les globals
    // que QuickJS et le pont de l'application fournissent réellement.
    legacySandbox: false,
    inject: [],
    drop: [],
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir") out.dir = argv[++i];
    else if (a === "--concurrency") out.concurrency = Number(argv[++i]);
    else if (a === "--limit") out.limit = Number(argv[++i]);
    else if (a === "--start") out.start = Number(argv[++i]);
    else if (a === "--only") out.only = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--json") out.json = argv[++i];
    else if (a === "--timeout") out.timeout = Number(argv[++i]);
    else if (a === "--legacy-sandbox") out.legacySandbox = true;
    // Diagnostic : rendre un global absent de QuickJS, un seul à la fois, pour
    // savoir lequel une source utilise réellement.
    else if (a === "--retry") out.retry = Number(argv[++i]);
    else if (a === "--inject") out.inject = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    // Diagnostic inverse : partir de l'ancien bac à sable et retirer un global
    // pour savoir lequel est réellement indispensable à une source.
    else if (a === "--drop") out.drop = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
  }
  return out;
}

const args = parseArgs(process.argv);

/* ------------------------------------------------------------------ */
/* Pont HTTP : reproduit le contrat natif de l'application             */
/* ------------------------------------------------------------------ */

function makeHeaders(json) {
  try {
    return json ? JSON.parse(json) : {};
  } catch (e) {
    return {};
  }
}

async function rawFetch(url, headers, init) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), args.timeout);
  try {
    const res = await fetch(url, {
      ...(init || {}),
      redirect: "follow",
      signal: ctl.signal,
      headers: Object.assign({ "User-Agent": UA, Accept: "text/html,*/*" }, headers),
    });
    // Plafond de taille : certaines pages pèsent plusieurs Mo et font tomber
    // le processus de mesure (OOM), alors que l'analyse n'utilise que le début.
    let body = await res.text();
    if (body.length > 4000000) body = body.slice(0, 4000000);
    return {
      code: res.status,
      finalUrl: res.url || url,
      headers: Object.fromEntries(res.headers.entries()),
      body,
    };
  } finally {
    clearTimeout(timer);
  }
}

/* Rendu de page : même service que `http.getRendered` de l'application, rendu
 * par un Chromium chaud (tools/render_server.py). Sans lui, un catalogue
 * construit en JavaScript se mesure « 0 carte » — faux négatif. */
const RENDER_BASE = process.env.ES_RENDER_URL || "http://127.0.0.1:8791";

async function renderPage(url, headersJson, waitMs) {
  const qs = new URLSearchParams({
    url: String(url),
    wait: String(waitMs || 3500),
  });
  const h = makeHeaders(headersJson);
  if (h && (h.Referer || h.referer)) qs.set("referer", h.Referer || h.referer);
  const res = await fetch(RENDER_BASE + "/render?" + qs.toString());
  if (!res.ok) throw new Error("serveur de rendu HTTP " + res.status);
  const body = await res.text();
  if (body.indexOf("__RENDER_ERROR__:") === 0) throw new Error(body.slice(0, 200));
  return body;
}

function makeBridge() {
  return {
    async get(url, headersJson) {
      const res = await rawFetch(url, makeHeaders(headersJson));
      if (res.code === 403 || res.code === 503) {
        const err = new Error(
          "CaptchaRequired: HTTP " + res.code + " on " + url
        );
        err.code = res.code;
        throw err;
      }
      return res.body;
    },
    async getFull(url, headersJson) {
      const res = await rawFetch(url, makeHeaders(headersJson));
      return JSON.stringify(res);
    },
    async getRendered(url, headersJson, waitMs) {
      return await renderPage(url, headersJson, waitMs);
    },
    async getRenderedFull(url, headersJson, waitMs) {
      const body = await renderPage(url, headersJson, waitMs);
      return JSON.stringify({ code: 200, finalUrl: url, headers: {}, body: body });
    },
    async post(url, body, headersJson) {
      const res = await rawFetch(url, makeHeaders(headersJson), {
        method: "POST",
        body: body,
      });
      if (res.code === 403 || res.code === 503) {
        throw new Error("CaptchaRequired: HTTP " + res.code + " on " + url);
      }
      return res.body;
    },
  };
}


/* ------------------------------------------------------------------ */
/* Pont HTML : reproduit `html.select` / `selectFirst` / `text` /       */
/* `attr` de l'application (jsoup côté natif). Sans ce pont, le moteur  */
/* retombe sur son analyse par ancres et la mesure est faussée.        */
/* ------------------------------------------------------------------ */

/* Pont `crypto` de l'application (JsCryptoBridge.kt), recopié à l'identique :
 * clés en `b64:` / `hex:` / UTF-8 brut, hachages en hexadécimal minuscule,
 * base64 flexible (URL-safe accepté), AES-CBC et AES-GCM avec remplissage du
 * tag. La sonde fournissait `crypto.webcrypto` à la place : `crypto.md5`,
 * `crypto.sha256`, `crypto.aesCbcDecrypt` (utilisés par nos sources) y
 * échouaient alors que l'application les sert. */
function makeCryptoBridge() {
  const nodeCrypto = require("crypto");
  const b64flex = (input) => {
    const clean = String(input == null ? "" : input).trim().replace(/-/g, "+").replace(/_/g, "/");
    const pad = clean.length % 4 === 2 ? "==" : clean.length % 4 === 3 ? "=" : "";
    return Buffer.from(clean + pad, "base64");
  };
  const keyBytes = (raw) => {
    const v = String(raw == null ? "" : raw);
    if (/^b64:/i.test(v)) return b64flex(v.slice(4));
    if (/^hex:/i.test(v)) return Buffer.from(v.slice(4).replace(/ /g, ""), "hex");
    return Buffer.from(v, "utf8");
  };
  const api = {
    btoa(v) {
      return Buffer.from(String(v == null ? "" : v), "utf8").toString("base64");
    },
    atob(v) {
      try {
        return b64flex(v).toString("utf8");
      } catch (e) {
        return "";
      }
    },
    b64UrlDecode(v) {
      return api.atob(v);
    },
    // java.net.URLEncoder.encode : espace -> "+", échappement strict.
    urlEncode(v) {
      return encodeURIComponent(String(v == null ? "" : v))
        .replace(/[!'()~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())
        .replace(/%20/g, "+");
    },
    urlDecode(v) {
      try {
        return decodeURIComponent(String(v == null ? "" : v).replace(/\+/g, " "));
      } catch (e) {
        return "";
      }
    },
    md5(v) {
      return nodeCrypto.createHash("md5").update(String(v == null ? "" : v), "utf8").digest("hex");
    },
    sha256(v) {
      return nodeCrypto.createHash("sha256").update(String(v == null ? "" : v), "utf8").digest("hex");
    },
    hmacSha256(key, data) {
      return nodeCrypto
        .createHmac("sha256", keyBytes(key))
        .update(String(data == null ? "" : data), "utf8")
        .digest("hex");
    },
    aesCbcDecrypt(cipherB64, keyStr, ivStr) {
      try {
        const iv = String(ivStr == null ? "" : ivStr).trim() === "" ? Buffer.alloc(16) : keyBytes(ivStr);
        const d = nodeCrypto.createDecipheriv("aes-256-cbc", keyBytes(keyStr), iv);
        return Buffer.concat([d.update(b64flex(cipherB64)), d.final()]).toString("utf8");
      } catch (e) {
        return "";
      }
    },
    aesGcmDecrypt(cipherB64, keyStr, ivStr, tagBits) {
      try {
        const data = b64flex(cipherB64);
        const taille = Math.max(12, Math.min(16, Math.round(Number(tagBits || 128) / 8)));
        const d = nodeCrypto.createDecipheriv("aes-256-gcm", keyBytes(keyStr), keyBytes(ivStr));
        d.setAuthTag(data.subarray(data.length - taille));
        return Buffer.concat([d.update(data.subarray(0, data.length - taille)), d.final()]).toString("utf8");
      } catch (e) {
        return "";
      }
    },
  };
  return api;
}
const CRYPTO = makeCryptoBridge();

function makeHtmlBridge() {
  let cheerio = null;
  try {
    cheerio = require("cheerio");
  } catch (e) {
    return undefined;
  }
  const cache = [];
  function doc(page) {
    const html = String(page || "");
    for (const entry of cache) if (entry.html === html) return entry.$;
    const $ = cheerio.load(html);
    cache.unshift({ html, $ });
    while (cache.length > 3) cache.pop();
    return $;
  }
  function abs(href, base) {
    try {
      return new URL(href, base || undefined).toString();
    } catch (e) {
      return href || "";
    }
  }
  /* Le vrai pont natif (jsoup) rend, pour chaque noeud, son texte, son
   * fragment HTML et la TABLE COMPLETE de ses attributs : `attrs`. Les
   * extensions officielles lisent `el.attr("href")`, qui se resout dans
   * `el.attrs` cote moteur ES. Sans `attrs`, tous les href sortaient
   * vides : catalogues a 0 carte alors que le site repondait. */
  function describe(el, base, $) {
    const node = $(el);
    const first = node.get(0);
    const attrs = {};
    const raw = (first && first.attribs) || {};
    for (const k in raw) attrs[k] = String(raw[k]);
    const href = attrs.href || "";
    const src = attrs["data-src"] || attrs["data-original"] || attrs["data-lazy-src"] || attrs.src || "";
    return {
      tag: (first && first.name) || "",
      text: node.text().replace(/\s+/g, " ").trim(),
      html: node.html() == null ? "" : ($.html(node) || ""),
      attrs: attrs,
      href: abs(href, base),
      src: abs(src, base),
    };
  }
  return {
    select(page, selector, base) {
      try {
        const $ = doc(page);
        const out = [];
        $(selector).each((_, el) => out.push(describe(el, base, $)));
        return JSON.stringify(out.slice(0, 200));
      } catch (e) {
        return "[]";
      }
    },
    selectFirst(page, selector, base) {
      try {
        const $ = doc(page);
        const el = $(selector).first();
        if (!el || !el.length) return "null";
        return JSON.stringify(describe(el.get(0), base, $));
      } catch (e) {
        return "null";
      }
    },
    text(page, selector) {
      try {
        const $ = doc(page);
        const el = selector ? $(selector).first() : $.root();
        return el.text().replace(/\s+/g, " ").trim();
      } catch (e) {
        return "";
      }
    },
    attr(page, selector, name, base) {
      try {
        const $ = doc(page);
        const el = $(selector).first();
        if (!el.length) return "";
        const value = el.attr(name) || "";
        return /^(href|src)$/i.test(name) ? abs(value, base) : value;
      } catch (e) {
        return "";
      }
    },
  };
}


/* ------------------------------------------------------------------ */
/* Pack d'extracteurs monté comme dans l'application                   */
/*                                                                     */
/* L'application route un lecteur hébergé vers le pack installé en     */
/* fonction des domaines qu'il revendique (ligne `@extractors`), puis  */
/* appelle son `resolveExtractor(name, url, referer)`. Sans ce montage, */
/* la sonde mesure une application sans pack : tous les hébergeurs     */
/* ressortent « aucun flux ».                                          */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* `dom()` : l'application l'injecte dans le bac QuickJS              */
/* (JsProviderEngine.kt:647) et le pack s'en sert (OkRu, Uqload…).     */
/* La sonde ne le fournissait pas : tout extracteur qui passait par    */
/* `dom(...).attr(...)` levait silencieusement et rendait [], donc la  */
/* mesure imputait au site un « pack muet » qui venait de la sonde.    */
/* Mêmes méthodes que le pont natif : select, first, text, attr,       */
/* absUrl (retour `attrs`/`href`/`src` identique).                     */
/* ------------------------------------------------------------------ */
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

const __htmlBridge = makeHtmlBridge();
const __dom = makeDom(__htmlBridge);

function makePack() {
  /* Le pack vit dans le dossier mesure ; les arbres officiels n'en ont
   * pas (ils l'appellent extractors-pack.js, autre format). Repli sur le
   * pack de l'atelier, sinon la sonde mesure une application SANS
   * extracteurs et tous les flux ressortent a 0. */
  const candidates = [
    path.join(args.dir, "extractors-pack-milly.js"),
    path.join(args.dir, "extractors-pack.js"),
    path.join(__dirname, "..", "dist", "extractors-pack-milly.js"),
  ];
  const file = candidates.find((f) => fs.existsSync(f));
  if (!file) return null;
  const code = fs.readFileSync(file, "utf8");
  const descLine = code.match(/^\/\/\s*@extractors\s+(\[.*\])$/m);
  if (!descLine) return null;
  let descriptors;
  try {
    descriptors = JSON.parse(descLine[1]);
  } catch (e) {
    return null;
  }
  const sandbox = {
    console: { log() {}, warn() {}, error() {}, info() {}, debug() {} },
    http: makeBridge(),
    html: __htmlBridge,
    dom: __dom,
    // Mêmes globals que l'application, rien de plus (pas de URL, pas de
    // TextEncoder, pas de setTimeout, pas de Buffer, pas d'Intl).
    crypto: CRYPTO,
    atob: (v) => CRYPTO.atob(v),
    btoa: (v) => CRYPTO.btoa(v),
    JSON, Math, Date, Promise,
    RegExp, String, Number, Boolean, Array, Object, Error, Map, Set,
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  try {
    vm.runInContext(code, vm.createContext(sandbox), { filename: "extractors-pack-milly.js" });
  } catch (e) {
    process.stderr.write("pack extracteurs non chargé : " + e.message + "\n");
    return null;
  }
  if (typeof sandbox.resolveExtractor !== "function") return null;
  const byHost = new Map();
  for (const d of descriptors) {
    for (const h of d.hosts || []) byHost.set(String(h).toLowerCase(), d.name);
  }
  return {
    names: descriptors.map((d) => d.name),
    match(url) {
      let host = "";
      try {
        host = new URL(url).host.toLowerCase();
      } catch (e) {
        return "";
      }
      if (byHost.has(host)) return byHost.get(host);
      const bare = host.startsWith("www.") ? host.slice(4) : host;
      if (byHost.has(bare)) return byHost.get(bare);
      for (const [h, name] of byHost) {
        if (host.endsWith("." + h)) return name;
      }
      return "";
    },
    resolve(name, url, referer) {
      return sandbox.resolveExtractor(name, url, referer);
    },
  };
}

const PACK = makePack();

/* ------------------------------------------------------------------ */
/* Exécution d'une extension                                           */
/* ------------------------------------------------------------------ */

function pick(obj, ...names) {
  for (const n of names) if (typeof obj[n] === "function") return obj[n];
  return null;
}

function isChallenge(err) {
  const s = String((err && (err.message || err)) || "");
  return /captcha|challenge|verification required|\b403\b|\b503\b|too many requests|access denied/i.test(s);
}

async function withTimeout(promise, ms, label) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout " + label)), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function probe(file) {
  const slug = path.basename(file, ".js");
  const started = Date.now();
  const result = {
    slug,
    base: "",
    manifest: null,
    categories: 0,
    catalogItems: 0,
    catalogUrl: "",
    searchItems: 0,
    searchQuery: "",
    detailOk: false,
    links: 0,
    audioLangs: [],
    verified: 0,
    verifiedDetail: "",
    steps: {},
    resolveCalls: 0,
    error: "",
    verdict: "CASSÉ",
    durationMs: 0,
  };

  const code = fs.readFileSync(file, "utf8");
  const m = code.match(/^\/\/\s*@manifest\s+(\{.*\})$/m);
  if (m) {
    try {
      result.manifest = JSON.parse(m[1]);
    } catch (e) {}
  }
  const siteMatch = code.match(/^const SITE = (\{[\s\S]*?^\});/m);
  if (siteMatch) {
    try {
      result.base = JSON.parse(siteMatch[1]).base || "";
    } catch (e) {}
  }

  const logs = [];
  let resolveCalls = 0;
  const packHits = [];
  const packTried = [];
  const sandbox = {
    console: {
      log: (...a) => logs.push(a.map(String).join(" ")),
      warn: (...a) => logs.push(a.map(String).join(" ")),
      error: (...a) => logs.push(a.map(String).join(" ")),
      info: () => {},
      debug: () => {},
    },
    http: makeBridge(),
    html: __htmlBridge,
    dom: __dom,
    extractors: {
      async resolve(url, referer) {
        resolveCalls++;
        if (!PACK) return "[]";
        const name = PACK.match(url);
        // Journal des hébergeurs réellement rencontrés : c'est la donnée qui
        // dit quels extracteurs manquent au pack.
        try {
          packTried.push({ url: String(url).slice(0, 200), host: (new URL(url)).host.replace(/^www\./, ""), hit: Boolean(name) });
        } catch (e) {}
        if (!name) return "[]";
        packHits.push(name);
        try {
          const out = await PACK.resolve(name, url, referer);
          return typeof out === "string" ? out : JSON.stringify(out || []);
        } catch (e) {
          return "[]";
        }
      },
    },
    fetch: undefined,
    // Globals fournis par l'application (utilisés par les extensions officielles).
    // Sans eux, une extension correcte échoue avec « setting is not defined » :
    // la mesure condamnerait un code qui marche dans l'application.
    setting(name, fallback) {
      return fallback;
    },
    encodeUrl(value) {
      return encodeURIComponent(String(value == null ? "" : value));
    },
    decodeUrl(value) {
      try {
        return decodeURIComponent(String(value == null ? "" : value));
      } catch (e) {
        return String(value == null ? "" : value);
      }
    },
    // Ce que QuickJS et le pont fournissent réellement.
    atob(value) {
      return CRYPTO.atob(value);
    },
    btoa(value) {
      return CRYPTO.btoa(value);
    },
    crypto: CRYPTO,
    JSON,
    Math,
    Date,
    Promise,
    RegExp,
    String,
    Number,
    Boolean,
    Array,
    Object,
    Error,
    Map,
    Set,
  };
  if (args.legacySandbox) {
    // Ancien bac à sable : les béquilles que l'application n'a pas.
    Object.assign(sandbox, {
      setTimeout,
      clearTimeout,
      setInterval: () => 0,
      clearInterval: () => {},
      URL,
      URLSearchParams,
      TextEncoder,
      TextDecoder,
      Buffer,
      Intl,
      native: { results: [] },
      base64UrlOf: (t) => Buffer.from(String(t || ""), "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    });
  }
  for (const nom of args.drop || []) {
    if (nom === "setTimeout") { delete sandbox.setTimeout; delete sandbox.clearTimeout; }
    else if (nom === "webcrypto") sandbox.crypto = CRYPTO;
    else delete sandbox[nom];
  }
  const poserGlobal = function (nom) {
    if (nom === "URL") sandbox.URL = URL;
    else if (nom === "URLSearchParams") sandbox.URLSearchParams = URLSearchParams;
    else if (nom === "setTimeout") { sandbox.setTimeout = setTimeout; sandbox.clearTimeout = clearTimeout; }
    /* `--inject timers` : l'horloge livrée par l'application 2.0.35, et RIEN de
     * plus (pas d'`URL`, pas de `Buffer`, pas de `TextDecoder`). C'est le bac à
     * sable fidèle à l'appareil depuis la 2.0.35 : `__host.sleep` y donne un
     * vrai délai, donc `setTimeout` existe réellement. Mesurer sans horloge
     * (bac à sable strict) est plus dur que l'application et fabrique des faux
     * négatifs. */
    else if (nom === "timers") {
      sandbox.setTimeout = setTimeout;
      sandbox.clearTimeout = clearTimeout;
      if (typeof queueMicrotask === "function") sandbox.queueMicrotask = queueMicrotask;
    }
    else if (nom === "TextEncoder") sandbox.TextEncoder = TextEncoder;
    else if (nom === "TextDecoder") sandbox.TextDecoder = TextDecoder;
    else if (nom === "Buffer") sandbox.Buffer = Buffer;
    else if (nom === "Intl") sandbox.Intl = Intl;
    else if (nom === "native") sandbox.native = { results: [] };
    else if (nom === "base64UrlOf") {
      sandbox.base64UrlOf = (t) => Buffer.from(String(t || ""), "utf8").toString("base64")
        .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } else if (nom === "webcrypto") sandbox.crypto = require("crypto").webcrypto;
  };
  for (const nom of args.inject || []) poserGlobal(nom);
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;

  let api;
  try {
    const ctx = vm.createContext(sandbox);
    await withTimeout(
      vm.runInContext(code, ctx, { filename: slug + ".js" }),
      args.timeout,
      "load"
    );
    api = {
      categories: pick(sandbox, "categories"),
      getMainPage: pick(sandbox, "getMainPage"),
      search: pick(sandbox, "search"),
      load: pick(sandbox, "load"),
      loadLinks: pick(sandbox, "loadLinks"),
    };
    result.steps.load = api.categories && api.getMainPage ? "ok" : "fonctions absentes";
  } catch (e) {
    result.steps.load = "exception: " + String(e.message || e).slice(0, 200);
    result.error = result.steps.load;
    result.durationMs = Date.now() - started;
    return result;
  }

  const record = (step, outcome, detail) => {
    result.steps[step] = outcome + (detail ? " — " + String(detail).slice(0, 160) : "");
  };

  // 1. catégories
  let firstCat = null;
  try {
    const cats = await withTimeout(api.categories(), args.timeout, "categories");
    const list = Array.isArray(cats) ? cats : (cats && cats.items) || [];
    result.categories = list.length;
    firstCat = list.find((c) => c && c.key) || null;
    record("categories", list.length + " rubriques");
  } catch (e) {
    record("categories", "échec", e.message);
    result.error = "categories: " + String(e.message || e);
  }

  // 2. catalogue
  if (firstCat && api.getMainPage) {
    try {
      const page = await withTimeout(
        api.getMainPage(1, firstCat.key),
        args.timeout,
        "getMainPage"
      );
      const items = (page && page.items) || [];
      result.catalogItems = items.length;
      result.catalogUrl = (items[0] && items[0].url) || "";
      record("catalogue", items.length + " cartes", firstCat.key);
      if (items.length) {
        // 3. recherche (le mot dépend de la source : évite les faux négatifs)
        if (api.search) {
          const q = result.manifest && result.manifest.nsfw ? "love" : "dance";
          result.searchQuery = q;
          try {
            const s = await withTimeout(api.search(q, 1), args.timeout, "search");
            const found = (s && s.items) || [];
            result.searchItems = found.length;
            record("recherche", found.length + " cartes");
          } catch (e) {
            record("recherche", "échec", e.message);
          }
        }

        // 4. fiche + liens (jusqu'à 3 fiches : la première carte d'un
        // catalogue peut être un titre sous licence ou sans lecteur)
        if (api.load) {
          for (const card of items.slice(0, 2)) {
          try {
            const detail = await withTimeout(
              api.load(card.url),
              args.timeout,
              "load"
            );
            result.detailOk = Boolean(detail && (detail.title || detail.episodes || detail.description));
            record("fiche", result.detailOk ? "ok" : "vide", card.url);

            /* Cohérence carte ↔ fiche : le défaut le plus visible pour
             * l'utilisateur est une série annoncée dans le catalogue qui
             * s'ouvre sur un « film » d'un seul épisode. On enregistre de
             * quoi comparer au lieu de le supposer. */
            try {
              const seasons = Array.isArray(detail && detail.seasons) ? detail.seasons : [];
              let eps = 0;
              for (const se of seasons) {
                if (se && Array.isArray(se.episodes)) eps += se.episodes.length;
              }
              if (!eps && detail && Array.isArray(detail.episodes)) eps = detail.episodes.length;
              result.cardChecks = result.cardChecks || [];
              result.cardChecks.push({
                cardTitle: card.title || "",
                cardType: card.type || "",
                detailTitle: (detail && detail.title) || "",
                detailType: (detail && detail.type) || "",
                seasons: seasons.length,
                episodes: eps,
              });
            } catch (e) {}
            if (api.loadLinks) {
              /* L'application n'appelle pas loadLinks(detail) mais
               * loadLinks(episode.data) — la charge utile de l'épisode
               * choisi. Les extensions officielles rendent
               * `{title, episodes:[{name, data}]}` et lisaient donc une
               * charge vide : tous les flux tombaient a 0. */
              const candidates = [];
              const push = (v) => {
                if (v == null) return;
                const raw = typeof v === "string" ? v : JSON.stringify(v);
                if (!raw || raw === "{}" || raw === "null") return;
                if (candidates.indexOf(raw) < 0) candidates.push(raw);
              };
              if (detail) {
                if (detail.data != null) push(detail.data);
                if (detail.payload != null) push(detail.payload);
                /* Les fiches officielles rendent `seasons:[{episodes:[{data}]}]`;
                 * d'autres rendent `episodes` a plat. On collecte les deux. */
                const eps = [];
                if (Array.isArray(detail.episodes)) eps.push(...detail.episodes);
                if (Array.isArray(detail.seasons)) {
                  for (const season of detail.seasons) {
                    if (season && Array.isArray(season.episodes)) eps.push(...season.episodes);
                  }
                }
                result.episodes = eps.length;
                /* Contrat réel de l'application : elle passe a loadLinks
                 * l'OBJET episode serialise (ou sa charge utile `data`).
                 * L'extension lit `JSON.parse(payload).data`. */
                for (const ep of eps.slice(0, 3)) {
                  if (!ep) continue;
                  push(ep);
                  if (ep.data != null) {
                    push({ data: ep.data });
                    push(ep.data);
                  }
                  if (ep.payload != null) push({ data: ep.payload });
                  if (ep.url && ep.data == null) push({ url: ep.url });
                }
              }
              push({ url: card.url });
              let best = 0;
              let bestLinks = [];
              let worked = null;
              let lastError = "";
              const attempts = [];
              for (const payload of candidates.slice(0, 8)) {
                try {
                  const raw = await withTimeout(
                    api.loadLinks(payload),
                    args.timeout,
                    "loadLinks"
                  );
                  let links = raw;
                  if (typeof raw === "string") {
                    try {
                      links = JSON.parse(raw);
                    } catch (e) {
                      links = [];
                    }
                  }
                  const n = Array.isArray(links) ? links.length : 0;
                  if (n > best) {
                    best = n;
                    worked = payload.slice(0, 60);
                    bestLinks = Array.isArray(links) ? links : [];
                  }
                  attempts.push(payload.slice(0, 24) + " => " + n);
                  if (best > 0) break;
                } catch (e) {
                  attempts.push(payload.slice(0, 24) + " => erreur " + String(e.message).slice(0, 60));
                  lastError = e.message;
                }
              }
              result.links = best;
              // Trace des liens retenus : indispensable pour rejouer un flux dans un
              // vrai navigateur (webview_probe.py) sans relancer l'extension.
              result.sampleLinks = bestLinks.slice(0, 6).map((l) => ({
                label: String((l && l.label) || "").slice(0, 80),
                url: String((l && l.url) || ""),
              }));
              result.linkPayload = worked;
              result.linkAttempts = attempts;
              // Langues réellement servies par l'extension (pas celles que le
              // site propose) : sans ce relevé, « 4 flux » ne dit pas s'il y a
              // une seule piste ou plusieurs.
              try {
                const vues = [];
                for (const l of bestLinks) {
                  const lg = String((l && l.audioLang) || "").trim();
                  if (lg && vues.indexOf(lg) < 0) vues.push(lg);
                }
                result.audioLangs = vues.sort();
              } catch (e) {}
              let verif = { ok: 0, total: 0, detail: "" };
              if (best > 0) {
                try {
                  verif = await verifieFlux(bestLinks, Math.min(15000, args.timeout));
                } catch (e) {}
              }
              result.verified = verif.ok;
              result.verifiedDetail = verif.detail;
              record(
                "liens",
                best + " flux" + (best ? " (" + verif.ok + "/" + verif.total + " vérifié(s)" +
                  (verif.detail ? " : " + verif.detail : "") + ")" : "") +
                  (worked ? " (charge : " + worked + "…)" : "") + (best ? "" : lastError ? " — " + lastError : "")
              );
            }
          } catch (e) {
            record("fiche", "échec", e.message);
          }
          if (result.links > 0) break;
          }
        }
      }
    } catch (e) {
      record("catalogue", "échec", e.message);
      result.error = "catalogue: " + String(e.message || e);
    }
  }

  // verdict
  result.resolveCalls = resolveCalls;
  result.packHits = Array.from(new Set(packHits));
  result.packTried = packTried.slice(0, 24);
  if (result.catalogItems > 0 && (result.verified || 0) > 0) result.verdict = "OK";
  else if (result.catalogItems > 0 && result.links > 0) {
    // Des liens, aucun lisible : c'est le cas coflix / xalaflix. L'application
    // affichera « flux non vérifié » — le canal doit dire la même chose.
    result.verdict = "PARTIEL";
    result.note = "liens non vérifiés (" + (result.verifiedDetail || "aucun détail") + ")";
  }
  else if (result.catalogItems > 0) {
    result.verdict = "PARTIEL";
    if (resolveCalls > 0) {
      result.note = packHits.length
        ? "hébergeurs confiés au pack (" + Array.from(new Set(packHits)).join(", ") + ") sans flux rendu"
        : "hébergeur hors pack, ou page sans lien exploitable";
    }
  }
  else if (isChallenge(result.steps.catalogue || result.steps.categories || result.error))
    result.verdict = "BLOQUÉ";
  else result.verdict = "CASSÉ";

  result.logs = logs.slice(-6);
  result.durationMs = Date.now() - started;
  return result;
}


/* ------------------------------------------------------------------ */
/* Vérification des flux (la sonde de l'application 2.0.29+)           */
/*                                                                     */
/* Un lien extrait n'est pas un flux : l'application refait une requête */
/* avec les en-têtes de l'extension et n'accepte qu'un manifeste HLS    */
/* lisible ou un type média. Sans cette étape, le barème du canal       */
/* comptait des pages HTML et des 403 comme des vidéos (mesuré le       */
/* 30/12 : coflix 0/2, xalaflix 0/1).                                   */
/* ------------------------------------------------------------------ */

async function verifieUnLien(l, timeoutMs) {
  // `Range` : sans lui, un MP4 de 2 Go serait téléchargé en entier pour
  // vérifier qu'il existe. L'en-tête ne change pas la validité du test.
  const headers = Object.assign({ "User-Agent": UA, Range: "bytes=0-2047" }, l.headers || {});
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs || 8000);
  try {
    const res = await fetch(l.url, { headers, redirect: "follow", signal: ctl.signal });
    const type = String(res.headers.get("content-type") || "");
    const body = (await res.text()).slice(0, 4096);
    if ((res.status === 200 || res.status === 206) && /^#EXTM3U/.test(body.slice(0, 200))) {
      return { ok: true, detail: "HLS ok" };
    }
    /* TAILLE RÉELLE DU FICHIER. Signalé par l'utilisateur : « 5 Mo, c'est la
     * taille de l'épisode quand j'ai voulu télécharger ». Il avait raison : le
     * test ne regardait que le type MIME, donc un `video/mp4` de 36 789 octets
     * (vidéo de démonstration, mesurée sur Anime-Sama/SendVid) était compté
     * comme un flux vérifié. Sous 900 ko, ce n'est pas un épisode : extrait,
     * aperçu ou page d'attente. Les playlists HLS ne sont pas concernées (une
     * playlist fait 1 ko, ce n'est pas la taille de la vidéo). */
    const plage = /\/(\d+)\s*$/.exec(String(res.headers.get("content-range") || ""));
    const longueur = Number(res.headers.get("content-length") || 0);
    const octets = plage ? Number(plage[1]) : (res.status === 200 ? longueur : 0);
    if (octets > 0 && octets < 900000) {
      return {
        ok: false,
        detail: "extrait de " + Math.round(octets / 1024) + " ko, pas un épisode",
        reseau: false,
      };
    }
    if ((res.status === 200 || res.status === 206) && /video|octet-stream|mp4/i.test(type)) {
      return { ok: true, detail: "média ok" + (octets ? " (" + Math.round(octets / 1048576) + " Mo)" : "") };
    }
    if (res.status === 206 && !/html|json|xml/i.test(type) && !/^\s*</.test(body)) {
      // 206 sans type déclaré mais contenu binaire : c'est un média servi par
      // un CDN muet (mesuré sur aagmaal). Refuser ici serait un faux négatif.
      return { ok: true, detail: "206 binaire ok" };
    }
    return { ok: false, detail: "HTTP " + res.status + " " + (type.split(";")[0] || "sans type"), reseau: false };
  } catch (e) {
    return { ok: false, detail: "erreur " + String(e.message || e).slice(0, 40), reseau: true };
  } finally {
    clearTimeout(timer);
  }
}

async function verifieFlux(links, timeoutMs) {
  const list = Array.isArray(links) ? links.slice(0, 2) : [];
  const details = [];
  const essais = Math.max(1, Number(args.retry) || 1);
  let ok = 0;
  for (const l of list) {
    if (!l || !l.url) continue;
    let dernier = null;
    for (let k = 0; k < essais; k++) {
      dernier = await verifieUnLien(l, timeoutMs);
      if (dernier.ok) break;
      // On ne réessaie que sur une panne réseau : un 403 ou un 404 est un
      // verdict du site, insister ne changerait rien.
      if (!dernier.reseau) break;
      if (k + 1 < essais) await new Promise((r) => setTimeout(r, 300 * (k + 1)));
    }
    if (dernier && dernier.ok) {
      ok += 1;
      details.push(dernier.detail);
    } else if (dernier) {
      details.push(essais > 1 && dernier.reseau ? dernier.detail + " (x" + essais + ")" : dernier.detail);
    }
  }
  return { ok: ok, total: list.length, detail: details.join(" | ") };
}

/* ------------------------------------------------------------------ */
/* File d'attente                                                      */
/* ------------------------------------------------------------------ */

async function main() {
  let files = fs
    .readdirSync(args.dir)
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => path.join(args.dir, f));
  if (args.only) files = files.filter((f) => args.only.includes(path.basename(f, ".js")));
  if (args.start) files = files.slice(args.start);
  if (args.limit) files = files.slice(0, args.limit);

  const results = [];
  let index = 0;
  const total = files.length;
  const startedAt = Date.now();

  async function worker(id) {
    while (true) {
      const my = index++;
      if (my >= total) return;
      const file = files[my];
      let r;
      try {
        r = await probe(file);
      } catch (e) {
        r = {
          slug: path.basename(file, ".js"),
          verdict: "CASSÉ",
          error: String(e.message || e),
          steps: {},
          categories: 0,
          catalogItems: 0,
          links: 0,
        };
      }
      results.push(r);
      const done = results.length;
      if (done % 10 === 0 || done === total) {
        const elapsed = ((Date.now() - startedAt) / 1000).toFixed(0);
        process.stderr.write(`  ${done}/${total} (${elapsed}s)\n`);
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.max(1, args.concurrency) }, (_, i) => worker(i))
  );

  results.sort((a, b) => a.slug.localeCompare(b.slug));
  const tally = results.reduce((acc, r) => {
    acc[r.verdict] = (acc[r.verdict] || 0) + 1;
    return acc;
  }, {});
  const payload = {
    generatedAt: new Date().toISOString(),
    userAgent: UA,
    count: results.length,
    tally,
    results,
  };
  if (args.json) {
    fs.mkdirSync(path.dirname(args.json), { recursive: true });
    fs.writeFileSync(args.json, JSON.stringify(payload, null, 2) + "\n");
    console.log("Rapport écrit : " + args.json);
  }
  console.log(
    `Sonde terminée : ${results.length} extensions — ` +
      Object.entries(tally)
        .map(([k, v]) => `${k}=${v}`)
        .join(" ")
  );
  for (const r of results) {
    console.log(
      `${r.verdict.padEnd(8)} ${r.slug.padEnd(28)} rubriques=${r.categories} ` +
        `catalogue=${r.catalogItems} recherche=${r.searchItems} flux=${r.links} vérifiés=${r.verified || 0} ` +
        `${r.steps.catalogue || ""}`
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
