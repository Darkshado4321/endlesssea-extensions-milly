// @manifest {"id":"dev.endlesssea.milly.milly.milly.milly.milly.milly.ext.moviebox","name":"MovieBox","version":2,"versionName":"0.1.1","apiVersion":1,"languages":["en"],"types":["MOVIE"],"permissions":["INTERNET","DOWNLOAD"],"author":{"name":"Milly (portage Endless Sea)","url":"https://github.com/Kraptor123/Cs-GizliKeyif"},"description":{"fr":"MovieBox — catalogue films en anglais, catalogue et recherche propres au site.","en":"MovieBox — English movies catalogue, with the site's own catalogue and search."},"nsfw":false,"iconUrl":"https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/icons/moviebox.png","sourceUrl":"https://movieboxhd.net"}
// Moteur commun des extensions Endless Sea portées depuis CloudStream.
// La configuration propre à chaque site est injectée dans SITE par le
// générateur (tools/generate.py) : domaine, rubriques, motifs de
// recherche, sélecteurs de cartes observés sur le site réel.
// Interface attendue par l'application :
//   categories() / getMainPage(page, category) / search(query, page)
//   load(url) / loadLinks(payloadJson)

const SITE = {
  "id": "dev.endlesssea.ext.moviebox",
  "name": "MovieBox",
  "base": "https://movieboxhd.net",
  "type": "MOVIE",
  "pageMode": "query-page",
  "videoPath": "^/play/[^/]+$",
  "searchUrls": [
    "{base}/web/searchResult?keyword={q}"
  ],
  "itemSelectors": [
    "a.poster-card"
  ],
  "categories": [
    {
      "key": "accueil",
      "title": "Accueil",
      "url": "https://movieboxhd.net/"
    },
    {
      "key": "films",
      "title": "Films",
      "url": "https://movieboxhd.net/web/movie"
    },
    {
      "key": "s-ries",
      "title": "Séries",
      "url": "https://movieboxhd.net/web/tv-series"
    },
    {
      "key": "r-cents",
      "title": "Récents",
      "url": "https://movieboxhd.net/recently-updated?optType=CUSTOM&optTitle=Recently+Updated"
    },
    {
      "key": "action",
      "title": "Action",
      "url": "https://movieboxhd.net/web/movie?genre=Action&country=All&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "com-die",
      "title": "Comédie",
      "url": "https://movieboxhd.net/web/movie?genre=Comedy&country=All&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "drame",
      "title": "Drame",
      "url": "https://movieboxhd.net/web/movie?genre=Drama&country=All&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "horreur",
      "title": "Horreur",
      "url": "https://movieboxhd.net/web/movie?genre=Horror&country=All&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "romance",
      "title": "Romance",
      "url": "https://movieboxhd.net/web/movie?genre=Romance&country=All&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "animation",
      "title": "Animation",
      "url": "https://movieboxhd.net/web/movie?genre=Animation&country=All&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "documentaires",
      "title": "Documentaires",
      "url": "https://movieboxhd.net/web/movie?genre=Documentary&country=All&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "anime",
      "title": "Anime",
      "url": "https://movieboxhd.net/web/tv-series?genre=All&country=Japan&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "k-drama",
      "title": "K-Drama",
      "url": "https://movieboxhd.net/web/tv-series?genre=All&country=Korea&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "c-drama",
      "title": "C-Drama",
      "url": "https://movieboxhd.net/web/tv-series?genre=All&country=China&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "s-ries-occidentales",
      "title": "Séries occidentales",
      "url": "https://movieboxhd.net/web/tv-series?genre=All&country=United+States&year=All&sort=ForYou&classify=All&tab=library"
    },
    {
      "key": "thai-drama",
      "title": "Thai-Drama",
      "url": "https://movieboxhd.net/web/tv-series?genre=All&country=Thailand&year=All&sort=ForYou&classify=All&tab=library"
    }
  ],
  "noExtraCategories": true
};

const UA =
  "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36 EndlessSea/0.33";

/* Compatibilité d'exécution — l'application (QuickJS) n'expose PAS
 * `setTimeout` : toute extension qui attend un rendu JS meurt sur un
 * `ReferenceError` et la source paraît « cassée ». On fournit une attente
 * coopérative : des tours de boucle de micro-tâches (proportionnels au délai
 * demandé, plafonnés) qui ne bloquent jamais le fil et n'ont besoin d'aucun
 * minuteur. Si l'hôte possède déjà `setTimeout`, on n'y touche pas. */
(function () {
  const g = typeof globalThis !== "undefined" ? globalThis : this;
  if (!g || typeof g.setTimeout === "function") return;
  g.setTimeout = function (fn, ms) {
    const tours = Math.min(Math.max(Math.round((ms || 0) / 16), 1), 400);
    (function spin(n) {
      if (n <= 0) {
        try { if (typeof fn === "function") fn(); } catch (e) {}
        return;
      }
      Promise.resolve().then(function () { spin(n - 1); });
    })(tours);
    return tours;
  };
  g.clearTimeout = function () {};
  g.setInterval = function () { return 0; };
  g.clearInterval = function () {};
})();

function log(msg) {
  try {
    console.log("[" + SITE.id + "] " + msg);
  } catch (e) {}
}

/* Certaines fiches publient un modèle d'adresse au lieu de l'adresse
 * (« https://porntop.com/embed.php?id={video_id} ») : demander un tel lecteur
 * ne peut rien rendre. On y remplace le motif par l'identifiant réel lu dans
 * l'adresse de la fiche ; s'il n'y en a aucun, l'adresse est écartée. */
function substituerIdentifiant(url, pageUrl) {
  const brut = String(url || "");
  if (brut.indexOf("{") < 0) return brut;
  const id = (/(?:\/|-)(\d{3,})(?:[/?#-]|$)/.exec(String(pageUrl || "")) || [])[1] || "";
  if (!id) return "";
  return brut.replace(/\{[a-z_]*id[a-z_]*\}/gi, id).replace(/\{[a-z_]+\}/gi, id);
}

function isChallenge(e) {
  return /verification required|CaptchaRequired|captcha/i.test(
    String((e && e.message) || e || "")
  );
}

/* En-tête sûr : une valeur non ASCII fait échouer la requête AVANT le réseau.
 *
 * Mesuré le 2026-12-29 sur aflamk1 : la fiche s'appelle
 * `/التجول-بدون-قميص…/`, le `Referer` portait donc de l'arabe et le pont levait
 * `Cannot convert argument to a ByteString because the character at index 24
 * has a value of 1575…`. La requête ne partait jamais, le flux paraissait mort.
 * Côté application, un en-tête non latin est refusé de la même façon.
 * On pourcent-encode les caractères hors ASCII imprimable. */
function enteteSur(valeur) {
  return String(valeur == null ? "" : valeur).replace(/[^\x20-\x7e]/g, function (c) {
    try { return encodeURIComponent(c); } catch (e) { return ""; }
  });
}

function entetesSurs(h) {
  const out = {};
  for (const k in h || {}) {
    if (h[k] == null) continue;
    out[k] = enteteSur(h[k]);
  }
  return out;
}

function headersFor(referer, extra) {
  const h = { "User-Agent": UA, Accept: "text/html,application/json,*/*" };
  if (referer) h["Referer"] = referer;
  if (extra) for (const k in extra) h[k] = extra[k];
  return entetesSurs(h);
}

// Récupère une page. Sur 403/503 on rejoue par le pont brut de
// l'application : c'est lui qui lève la demande de vérification humaine
// et ouvre le WebView anti-Cloudflare. Sans cela, un site protégé rend
// un catalogue vide sans aucun message.
async function fetchPage(url, referer) {
  const headers = JSON.stringify(headersFor(referer || SITE.base + "/"));
  if (typeof http !== "undefined" && http.getFull) {
    const raw = await http.getFull(url, headers);
    let res = null;
    try {
      res = JSON.parse(raw);
    } catch (e) {}
    if (res && typeof res.body === "string") {
      const code = res.code || 0;
      log("GET " + code + " " + res.body.length + "o " + url);
      if (code === 403 || code === 503) {
        return await http.get(url, headers);
      }
      return res.body;
    }
  }
  return await http.get(url, headers);
}

/* L'application sait rendre une page (WebView) : `http.getRendered(url,
 * headers, waitMs)`. C'est la SEULE façon d'obtenir un catalogue que le site
 * construit en JavaScript — sans appel natif, la page revient vide et la source
 * paraît morte alors qu'elle publie 80 fiches. On l'utilise en repli, jamais en
 * premier choix : le rendu coûte un WebView complet. */
function renduDisponible() {
  return typeof http !== "undefined" && typeof http.getRendered === "function";
}

async function fetchRendered(url, referer, waitMs) {
  if (!renduDisponible()) return "";
  const headers = JSON.stringify(headersFor(referer || SITE.base + "/"));
  try {
    const body = await http.getRendered(url, headers, waitMs || 3500);
    log("RENDU " + (body ? body.length : 0) + "o " + url);
    return body || "";
  } catch (e) {
    if (isChallenge(e)) throw e;
    log("rendu impossible pour " + url + " : " + e);
    return "";
  }
}

function absUrl(raw, base) {
  let s = String(raw || "").trim().replace(/&amp;/g, "&");
  if (!s || s.indexOf("data:") === 0 || s.indexOf("javascript:") === 0) return "";
  if (s.indexOf("//") === 0) return "https:" + s;
  if (/^https?:\/\//i.test(s)) return s;
  const origin = String(base || SITE.base).replace(/\/+$/, "");
  if (s.charAt(0) === "/") {
    const m = /^(https?:\/\/[^/]+)/i.exec(origin);
    return (m ? m[1] : origin) + s;
  }
  return origin + "/" + s;
}

// ---------------------------------------------------------------------
// Analyse d'URL sans l'API `URL`.
//
// L'application exécute les extensions dans QuickJS (com.dokar.quickjs,
// QuickJS du 14/02/2024). Cette bibliothèque native n'expose ni `URL`, ni
// `URLSearchParams`, ni `TextEncoder`/`TextDecoder`, ni `setTimeout` : vérifié
// à la source, 0 occurrence de ces symboles dans libquickjs.so. Le moteur
// appelait `new URL(...)` à douze endroits : dans l'application, chacun levait
// `ReferenceError`. Ma sonde Node, elle, injectait `URL` dans son bac à sable :
// je mesurais donc avec des béquilles que l'application n'a pas.
// Ce petit analyseur ne dépend de rien.
function analyserUrl(value) {
  const raw = String(value == null ? "" : value).trim();
  const m = /^([a-zA-Z][a-zA-Z0-9+.\-]*):\/\/([^/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/.exec(raw);
  if (!m) return null;
  const schema = m[1].toLowerCase();
  let autorite = m[2] || "";
  const arobase = autorite.lastIndexOf("@");
  if (arobase >= 0) autorite = autorite.slice(arobase + 1);
  let hote = autorite;
  let port = "";
  if (autorite.charAt(0) === "[") {
    const fin = autorite.indexOf("]");
    if (fin < 0) return null;
    hote = autorite.slice(0, fin + 1);
    if (autorite.charAt(fin + 1) === ":") port = autorite.slice(fin + 2);
  } else {
    const deuxPoints = autorite.lastIndexOf(":");
    if (deuxPoints >= 0) {
      hote = autorite.slice(0, deuxPoints);
      port = autorite.slice(deuxPoints + 1);
    }
  }
  if (!hote) return null;
  hote = hote.toLowerCase();
  const chemin = m[3] || "/";
  const recherche = m[4] || "";
  return {
    schema: schema,
    hostname: hote,
    port: port,
    host: port ? hote + ":" + port : hote,
    pathname: chemin.charAt(0) === "/" ? chemin : "/" + chemin,
    search: recherche,
    // Équivalent de `searchParams.get` pour le seul usage du moteur.
    param: function (nom) {
      const cible = String(nom == null ? "" : nom).toLowerCase();
      const corps = recherche.replace(/^\?/, "");
      if (!corps) return null;
      for (const morceau of corps.split("&")) {
        const eq = morceau.indexOf("=");
        const cle = eq < 0 ? morceau : morceau.slice(0, eq);
        if (cle.toLowerCase() !== cible) continue;
        const val = eq < 0 ? "" : morceau.slice(eq + 1);
        try {
          return decodeURIComponent(val.replace(/\+/g, " "));
        } catch (e) {
          return val;
        }
      }
      return null;
    },
  };
}

const NAMED = {
  agrave: "à", acirc: "â", auml: "ä", ccedil: "ç", egrave: "è",
  eacute: "é", ecirc: "ê", euml: "ë", icirc: "î", iuml: "ï",
  ocirc: "ô", ouml: "ö", ugrave: "ù", ucirc: "û", uuml: "ü",
  Agrave: "À", Eacute: "É", Egrave: "È", Ccedil: "Ç",
  laquo: "«", raquo: "»", hellip: "…", mdash: "—", ndash: "–",
  rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", deg: "°",
};

function cleanText(raw) {
  return String(raw || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, function (_, h) {
      return String.fromCodePoint(parseInt(h, 16));
    })
    .replace(/&#(\d+);/g, function (_, n) {
      return String.fromCodePoint(parseInt(n, 10));
    })
    .replace(/&([a-zA-Z]+);/g, function (m, name) {
      return name in NAMED ? NAMED[name] : m;
    })
    .replace(/\s+/g, " ")
    .trim();
}

function attrOf(tag, name) {
  const re = new RegExp(
    name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))",
    "i"
  );
  const m = re.exec(String(tag || ""));
  if (!m) return "";
  return m[1] || m[2] || m[3] || "";
}

function metaContent(page, property) {
  const re = new RegExp(
    "<meta[^>]+(?:property|name)\\s*=\\s*[\"']" +
      property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
      "[\"'][^>]*>",
    "i"
  );
  const m = re.exec(page);
  return m ? cleanText(attrOf(m[0], "content")) : "";
}

function qualityOf(label) {
  const s = String(label || "");
  if (/2160|4k/i.test(s)) return "Q4K";
  const m = s.match(/(\d{3,4})\s*p\b/i) || s.match(/[_\/-](\d{3,4})(?:[._\/-]|$)/);
  if (!m) return "UNKNOWN";
  const px = parseInt(m[1], 10);
  const table = { Q360: 360, Q480: 480, Q720: 720, Q1080: 1080, Q1440: 1440, Q4K: 2160 };
  let best = "UNKNOWN";
  let gap = Infinity;
  for (const k in table) {
    const d = Math.abs(table[k] - px);
    if (d < gap) {
      gap = d;
      best = k;
    }
  }
  return px >= 100 && px <= 4320 ? best : "UNKNOWN";
}

function hexEncode(str) {
  const utf8 = unescape(encodeURIComponent(String(str)));
  let out = "";
  for (let i = 0; i < utf8.length; i++) {
    out += utf8.charCodeAt(i).toString(16).padStart(2, "0");
  }
  return out;
}

function hexDecode(hex) {
  const s = String(hex || "");
  let utf8 = "";
  for (let i = 0; i + 1 < s.length; i += 2) {
    utf8 += String.fromCharCode(parseInt(s.substring(i, i + 2), 16));
  }
  try {
    return decodeURIComponent(escape(utf8));
  } catch (e) {
    return utf8;
  }
}

// ---------------------------------------------------------------------
// Cartes du catalogue
// ---------------------------------------------------------------------

const NAV_PATH =
  /\/(login|signin|signup|register|account|profile|settings|upload|premium|join|logout|search|tags?|categor(?:y|ies)|channels?|models?|pornstars?|actors?|studios?|playlists?|community|forum|blog|about|contact|privacy|terms|dmca|2257|faq|help|pictures?|photos?|galleries|gallery|pages?|live|trending|latest|newest|popular|random|top)(\/|$|\?)/i;

// Chemins des rubriques déclarées dans la configuration. Une carte dont
// l'URL est une rubrique n'est pas une fiche : c'était le défaut de Javx
// (toutes ses cartes pointaient vers /english-subbed/), invisible dans la
// mesure parce que le catalogue restait lisible.
const CATEGORY_PATHS = (function () {
  const set = new Set();
  for (const cat of SITE.categories || []) {
    const url = typeof cat === "string" ? cat : cat && cat.url;
    if (!url) continue;
    try {
      const path = String(url).replace(/^https?:\/\/[^/]+/i, "").replace(/[?#].*$/, "");
      if (path && path !== "/") set.add(path.replace(/\/+$/, "") || "/");
    } catch (e) {}
  }
  return set;
})();

function isCategoryPath(path) {
  const clean = String(path || "").replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";
  if (clean === "/") return true;
  if (CATEGORY_PATHS.has(clean)) return true;
  // /page/2/ d'une rubrique, /rubrique/page/2/
  const stripped = clean.replace(/\/page\/\d+$/, "");
  return stripped !== clean && CATEGORY_PATHS.has(stripped);
}

function looksLikeVideoUrl(url) {
  if (!url) return false;
  // Un flux RSS n'est pas une vidéo. WordPress expose `/episode-1/feed` dans un
  // `<link rel="alternate">` : le moteur l'a pris pour la page de l'épisode et
  // hentaivideo.tv ouvrait « Episode 1 » sur 876 octets de XML, donc sans aucun
  // serveur. Mesuré le 2026-12-29.
  if (/\/feed\/?$|\?feed=|\/rss\/?$|\/comments\/feed/i.test(String(url))) return false;
  let path = url;
  try {
    path = url.replace(/^https?:\/\/[^/]+/i, "");
  } catch (e) {}
  if (isCategoryPath(path)) return false;
  // Sites dont les fiches sont un PARAMETRE d'URL (zone-telechargement :
  // ?p=film&id=...). Le moteur coupait la requete avant le test : toutes
  // les fiches etaient rejetees et le catalogue se remplissait des liens
  // de navigation. SITE.matchQuery active le test sur chemin + requete.
  if (SITE.matchQuery) {
    const raw = String(url).replace(/^https?:\/\/[^/]+/i, "");
    const q = raw.indexOf("?") >= 0 ? raw.slice(raw.indexOf("?")) : "";
    if (!SITE.videoPath) return false;
    if (!q || q.length < 4) return false;
    if (/[?&](page|paged|search|q|s|sort|order|cat|genre|letter|alpha)=/i.test(q) &&
        !/[?&](id|newsid|film)=/i.test(q)) return false;
    return new RegExp(SITE.videoPath, "i").test(path + q);
  }
  if (!path || path === "/") return false;
  // Même hôte que le site (alias domaine tournant turkporno82/83).
  const hostOf = function (u) { return ((/^https?:\/\/([^/]+)/i.exec(u || "") || [])[1] || "").replace(/^www\./, ""); };
  const urlHost = hostOf(url).replace(/\d+\.lat$/, ".lat");
  const baseHost = hostOf(SITE.base).replace(/\d+\.lat$/, ".lat");
  // Même SITE, autre sous-domaine : aflamk1 sert sa page sur `ar.aflamk1.net`
  // et ses fiches sur `www.aflamk1.net` — comparés à la lettre, aucun lien ne
  // passait et le catalogue restait vide. On compare le domaine d'enregistrement
  // (`exemple.tld`), pas l'hôte complet.
  const domaineDe = function (h) {
    const parties = String(h || "").split(".").filter(Boolean);
    return parties.length >= 2 ? parties.slice(-2).join(".") : String(h || "");
  };
  if (urlHost && baseHost && domaineDe(urlHost) !== domaineDe(baseHost)) return false;
  if (path.indexOf("://") >= 0) return false;
  path = path.split(/[?#]/)[0];
  // Tuiles de rubriques/genres, pas des fiches (ex. MovieBox /web/tv-series?genre=).
  if (/^\/(web|browse|collections?|genres?|category|categories|tags?|channels?|models?|actors?|pornstars?|studios?)\//i.test(path) &&
      !new RegExp("^/(" + path.split("/")[1] + ")").test(SITE.videoPath || "")) return false;
  if (/^\/(web|browse|collections?|genres?|category|categories|tags?)$/i.test(path)) return false;
  if (SITE.videoPath) {
    const generic = SITE.videoPath === "^/[^/]+/$" || SITE.videoPath === "^/[^/]+$";
    if (new RegExp(SITE.videoPath, "i").test(path)) {
      // Slug générique : exclure les sections du site.
      if (generic && /^\/(popular|trending|latest|newest|videos?|movies|genre|genres|category|categories|tag|tags|home|create-account|login|register|id|fr|en|de|es|it|pt|ru|ja|ko|zh|most-viewed|most-rating|director|performer|gallery|galleries|pictures?|photos?|phototype|pages?|live|pornstars?|studios?|channels?|models?|actors?|search|about|contact|privacy|terms|dmca|upload|premium)\/?$/i.test(path)) return false;
      return true;
    }
    if (!generic) return false;
  }
  if (NAV_PATH.test(path)) return false;
  // Une fiche a presque toujours un identifiant ou un slug long.
  return path.length >= 8;
}

/**
 * Vrai pour une redirection de tracking (publicité) déguisée en fiche.
 *
 * Le critère est le COUPLE « segment de sortie + destination en paramètre » :
 *   https://site/away/tab?to=<base64>        → sortie (mesuré sur pornflip)
 *   https://site/out?url=<url>               → sortie
 *   https://site/click/1-1/video/<slug>.html → PAS une sortie : c'est le lien
 *                                              normal de hentaicity, qu'il ne
 *                                              faut pas jeter.
 */
function estLienDeSortie(url) {
  let u = null;
  try { u = new URL(url); } catch (e) { return false; }
  const chemin = u.pathname || "";
  const parametre = /[?&](to|url|u|target|dest|destination|redirect|link|goto)=/i.test(u.search || "");
  if (!parametre) return false;
  return /(^|\/)(away|awaytab|out|outlink|redirect|redir|exit|exitlink|track|tracking|click|clickthru|visit|goto)(\/|$)/i
    .test(chemin);
}

function itemFromParts(href, title, poster) {
  const url = absUrl(href);
  const cleanTitle = cleanText(title);
  if (!url || !cleanTitle || cleanTitle.length < 3) return null;
  if (!looksLikeVideoUrl(url)) return null;
  // Liens de SORTIE publicitaires déguisés en fiches (« /away/tab?to=… »
  // mesuré sur pornflip, « /out?url=… », « /go/… ») : la page chargée ensuite
  // ne contient aucun lecteur, la carte était donc une impasse.
  if (estLienDeSortie(url)) return null;
  // Titres de NAVIGATION pris pour des fiches (« Enter AnimeDekho »,
  // « Browse Anime », « Tipe anime Series, movie, OVA »…) : mesuré sur 83
  // sources, la première carte du catalogue pouvait être un lien de menu.
  if (/^(home|accueil|menu|next|prev|previous|suivant|précédent|enter|browse|explore|go to|voir plus|see all|view all|load more|tipe|type|tous|all|index)$/i.test(cleanTitle)) {
    return null;
  }
  if (/^(enter|browse|explore)\b/i.test(cleanTitle) && cleanTitle.length < 40) return null;
  // Formulaires et pages de recherche déguisés en fiches.
  if (/^(advanced )?search( form| results)?$/i.test(cleanTitle)) return null;
  if (/search form|advanced search/i.test(cleanTitle)) return null;
  let img = absUrl(poster);
  if (/logo|favicon|sprite|placeholder|blank|avatar/i.test(img)) img = "";
  return {
    id: url,
    title: cleanTitle,
    url: url,
    posterUrl: img || null,
    type: SITE.type || "MOVIE",
  };
}

// 1) Sélecteurs observés sur le site (configuration), via le pont HTML
//    natif quand il est disponible.
function cardsFromSelectors(page, pageUrl) {
  const out = [];
  if (typeof html === "undefined" || !html.select) return out;
  for (const selector of SITE.itemSelectors || []) {
    let elements = [];
    try {
      elements = JSON.parse(html.select(page, selector, pageUrl)) || [];
    } catch (e) {
      continue;
    }
    for (const el of elements) {
      const frag = String((el && el.html) || "");
      // CORRECTIF (passe AJ) — un sélecteur de carte vise presque toujours un
      // conteneur (`li.thumb`, `div.item`, `td.img`), pas l'ancre elle-même.
      // Le pont HTML rend `href` résolu à partir d'un attribut absent : il valait
      // donc l'URL de la page. Ce href-là passait avant celui du <a> interne,
      // `looksLikeVideoUrl` le rejetait, et le catalogue rendait « 0 cartes »
      // alors que les 25 fiches étaient bien dans la page (mesuré sur pornolaba).
      // Même piège pour `src` (vignette = URL de la page).
      const elTag = String((el && el.tag) || "").toLowerCase();
      const innerA = (frag.match(/<a\b[^>]*>/i) || [""])[0];
      const href =
        (elTag === "a" && el && el.href) ||
        attrOf(innerA, "href") ||
        (el && el.href);
      const imgTag = (frag.match(/<img\b[^>]*>/i) || [""])[0];
      const poster =
        attrOf(imgTag, "data-src") ||
        attrOf(imgTag, "data-original") ||
        attrOf(imgTag, "data-lazy-src") ||
        (elTag === "img" && el && el.src) ||
        attrOf(imgTag, "src") ||
        ((attrOf(imgTag, "srcset") || "").split(",")[0].trim().split(/\s+/)[0]);
      const title =
        attrOf(imgTag, "alt") ||
        attrOf((frag.match(/<a\b[^>]*>/i) || [""])[0], "title") ||
        (el && el.text) ||
        frag;
      const item = itemFromParts(href, title, poster);
      if (item) out.push(item);
    }
    if (out.length >= 8) break;
  }
  return out;
}

// 2) Repli générique : tout lien contenant une image, ou un titre long.
function cardsFromAnchors(page) {
  const out = [];
  const re = /<a\b([^>]*)>([\s\S]{0,8000}?)<\/a>/gi;
  let m;
  while ((m = re.exec(page)) !== null) {
    const attrs = m[1] || "";
    const inner = m[2] || "";
    const href = attrOf("<a " + attrs + ">", "href");
    if (!href) continue;
    const imgTag = (inner.match(/<img\b[^>]*>/i) || [""])[0];
    const sourceTag = (inner.match(/<source\b[^>]*>/i) || [""])[0];
    const srcset = attrOf(sourceTag, "srcset") || attrOf(imgTag, "srcset");
    const poster =
      attrOf(imgTag, "data-src") ||
      attrOf(imgTag, "data-original") ||
      attrOf(imgTag, "data-lazy-src") ||
      attrOf(imgTag, "src") ||
      (srcset ? srcset.split(",")[0].trim().split(/\s+/)[0] : "");
    const titleTag = (inner.match(/<[^>]+class="[^"]*(?:poster-title|card-title|item-title|video-title|title)[^"]*"[^>]*>/i) || [""])[0];
    const heading = (inner.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i) || [])[1] || "";
    const title =
      attrOf(titleTag, "title") ||
      attrOf(imgTag, "alt") ||
      attrOf("<a " + attrs + ">", "title") ||
      cleanText(heading) ||
      cleanText(inner).replace(/^\d+(?:[.,]\d+)?\s+/, "").replace(/\s+\d{4}\s+·.*$/, "");
    if (!poster && cleanText(title).length < 12) continue;
    const item = itemFromParts(href, title, poster);
    if (item) out.push(item);
  }
  return out;
}

/* ---------------------------------------------------------------------------
 * Catalogues KVS chargés en AJAX (`#list_videos_…` vide dans le HTML).
 *
 * Mesuré sur aflamk1 le 2026-12-29 : la page d'accueil fait 63 ko et ne
 * contient AUCUNE fiche ; les vignettes arrivent par
 *   /?mode=async&function=get_block&block_id=list_videos_most_recent_videos&from=1
 * qui rend 32 ko de HTML avec les 24 fiches. Le site ne le fait qu'en
 * JavaScript ; la page rendue en WebView ne suffit pas non plus (le bloc
 * apparaît après un défilement). Le bloc est donc demandé directement.
 *
 * La même famille de gabarit (KVS) sert des centaines de tubes : c'est un
 * repli générique, pas un cas particulier.
 * ------------------------------------------------------------------------- */
async function kvsCards(body, pageUrl, numero) {
  const texte = String(body || "");
  if (texte.indexOf("list_videos_") < 0 && texte.indexOf("data-block-id=") < 0) return [];
  const ids = [];
  const re = /data-block-id="(list_videos_[A-Za-z0-9_]+)"/g;
  let m;
  while ((m = re.exec(texte)) !== null) {
    if (ids.indexOf(m[1]) < 0) ids.push(m[1]);
    if (ids.length >= 2) break;
  }
  const u = analyserUrl(pageUrl) || {};
  const origine = u.hostname ? (u.scheme || "https") + "://" + u.hostname : "";
  if (!origine || !ids.length) return [];
  const out = [];
  for (const id of ids) {
    const from = (Math.max(1, Number(numero) || 1) - 1) * 24 + 1;
    const bloc =
      origine + "/?mode=async&function=get_block&block_id=" + encodeURIComponent(id) +
      "&sort_by=&from=" + from;
    try {
      const fragment = await fetchPage(bloc, pageUrl);
      for (const item of cardsFromAnchors(fragment)) out.push(item);
    } catch (e) {
      if (isChallenge(e)) throw e;
      log("bloc KVS illisible (" + id + ") : " + e);
    }
    if (out.length >= 8) break;
  }
  return out;
}

function dedupeItems(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    if (!item || seen.has(item.url)) continue;
    seen.add(item.url);
    out.push(item);
    if (out.length >= 60) break;
  }
  return out;
}

/**
 * CORRECTIF (canal Milly) — la recherche de Scan-VF.
 *
 * `?s=<mot>` rend 200 et la liste des résultats, mais aucune carte n'était
 * reconnue : les résultats vivent dans
 *   <li class="span3"><div class="manga-name"><a class="label …" href="…/one_piece">One Piece</a>…
 * et le repli par ancres exigeait un visuel (les vignettes sont en
 * arrière-plan CSS) ou un titre de 12 caractères. « One Piece », « Kingdom »,
 * « Boruto » passaient donc à la trappe : recherche à zéro.
 */
function cardsFromSearchList(page, pageUrl) {
  const out = [];
  const seen = new Set();
  const liRe = /<li\b[^>]*class="[^"]*span3[^"]*"[^>]*>([\s\S]{0,2500}?)<\/li>/gi;
  let m;
  while ((m = liRe.exec(page || "")) !== null) {
    const block = m[1] || "";
    const linkM = /<div[^>]*class="[^"]*manga-name[^"]*"[^>]*>\s*<a\b([^>]*)>([\s\S]{1,200}?)<\/a>/i.exec(block) ||
      /<a\b([^>]*class="[^"]*label[^"]*"[^>]*)>([\s\S]{1,200}?)<\/a>/i.exec(block);
    if (!linkM) continue;
    const href = attrOf("<a " + linkM[1] + ">", "href");
    const url = absUrl(href);
    if (!url || seen.has(url)) continue;
    if (!looksLikeVideoUrl(url)) continue;
    const imgTag = (block.match(/<img\b[^>]*>/i) || [""])[0];
    const poster =
      attrOf(imgTag, "data-src") ||
      attrOf(imgTag, "data-original") ||
      attrOf(imgTag, "src") ||
      "";
    const title = cleanText(linkM[2]) || attrOf(imgTag, "alt");
    const item = itemFromParts(url, title, poster);
    if (!item) continue;
    seen.add(url);
    out.push(item);
  }
  return out;
}

/* Nettoyage final du catalogue : deux défauts vus sur les sites réels.
 *
 *  1. des cartes qui n'en sont pas — « Animes Stream: » ×8 sur AniWorld,
 *     « images (14) », « download (18) » sur DocumentaryWorld : ce sont des
 *     liens de navigation ou d'images que la lecture par ancres ramasse ;
 *  2. le MÊME titre deux fois (grille qui répète une vignette), ce qui donne un
 *     catalogue avec des doublons visibles.
 *
 * On écarte les titres vides, les titres génériques et les doublons exacts de
 * titre, en gardant la première carte (l'ordre du site est conservé).
 */
const TITRE_GENERIQUE = /^(?:animes?\s*stream\s*:?|stream|watch|regarder|voir|download|t[ée]l[ée]charger|images?\s*\(\d+\)|img\s*\(?\d*\)?|photo\s*\(\d+\)|next|previous|suivant|pr[ée]c[ée]dent|home|accueil|menu|login|connexion)$/i;

function filtrerCartes(items) {
  const out = [];
  const titres = new Set();
  const urls = new Set();
  for (const it of items || []) {
    if (!it || !it.url) continue;
    const titre = cleanText(it.title || "");
    if (!titre || titre.length < 2) continue;
    if (TITRE_GENERIQUE.test(titre.replace(/\s+/g, " ").trim())) continue;
    const cle = titre.toLowerCase().replace(/\s+/g, " ").trim();
    if (titres.has(cle) || urls.has(it.url)) continue;
    titres.add(cle);
    urls.add(it.url);
    out.push(it);
  }
  return out;
}

function parseCards(page, pageUrl) {
  let items = dedupeItems(cardsFromSelectors(page, pageUrl));
  if (items.length < 8 && /scan-vf\.net$/i.test((SITE.base || "").replace(/\/$/, ""))) {
    items = dedupeItems(items.concat(cardsFromSearchList(page, pageUrl)));
  }
  if (items.length < 8) {
    items = dedupeItems(items.concat(cardsFromAnchors(page)));
  }
  return filtrerCartes(items);
}

// ---------------------------------------------------------------------
// Rubriques et catalogue
// ---------------------------------------------------------------------

function extraCategories() {
  if (SITE.noExtraCategories) return [];
  const type = (SITE.types && SITE.types[0]) || "MOVIE";
  const common = [
    ["Tendances", "/trending"], ["Récents", "/latest"], ["Populaires", "/popular"],
    ["Nouveautés", "/new"], ["Top", "/top"], ["Catégories", "/categories"]
  ];
  const fr = [["Films", "/films"], ["Séries", "/series"], ["Animation", "/animation"], ["Documentaires", "/documentaires"]];
  const anime = [["Anime", "/anime"], ["Épisodes récents", "/latest-episodes"], ["En cours", "/ongoing"], ["Terminés", "/completed"]];
  const list = type === "ANIME" ? anime.concat(common) : fr.concat(common);
  return list.map(function (c) { return { key: "extra:" + c[1], title: c[0], url: SITE.base + c[1] }; });
}


// §filtres-par-site — chaque site a sa structure. Certaines rubriques ne sont
// pas des listes de vidéos mais des index (actrices, studios, chaînes, tags) :
// une carte de ces index ouvre la liste des vidéos qui lui sont rattachées.
// Rien n'est imposé : la rubrique existe seulement si le site la déclare.
function collectionsDeclarees() {
  return Array.isArray(SITE.collections) ? SITE.collections : [];
}
function collectionParCle(key) {
  const k = String(key || "");
  if (k.indexOf("collection:") !== 0) return null;
  const want = k.slice("collection:".length);
  return collectionsDeclarees().find(function (c) { return c.key === want; }) || null;
}
function collectionParUrl(url) {
  const s = String(url || "");
  const path = s.replace(/^https?:\/\/[^/]+/i, "");
  return collectionsDeclarees().find(function (c) {
    if (!c.itemPath) return false;
    if (s.indexOf(String(c.url).split("?")[0]) !== 0) return false;
    return new RegExp(c.itemPath, "i").test(path);
  }) || null;
}
function collectionUrl(decl, page) {
  const p = Math.max(1, Number(page) || 1);
  if (p <= 1) return decl.url;
  if (String(decl.url).indexOf("{page}") >= 0) return String(decl.url).replace("{page}", String(p));
  if (decl.pageTemplate) return String(decl.pageTemplate).replace("{page}", String(p));
  return decl.url;
}
function collectionCards(body, pageUrl, decl) {
  const re = new RegExp(decl.itemPath, "i");
  const out = [];
  const seen = new Set();
  const here = String(pageUrl).replace(/[?#].*$/, "");
  // 2000 et non 600 : une carte d'index (vignette + nom + drapeau + compteur)
  // dépasse 600 caractères et l'ancre était alors ignorée.
  const anchorRe = /<a\b([^>]*)>([\s\S]{0,2000}?)<\/a>/gi;
  let m;
  while ((m = anchorRe.exec(String(body))) !== null) {
    const href = absUrl(attrOf("<a " + m[1] + ">", "href"), pageUrl);
    if (!href) continue;
    if (!re.test(href.replace(/^https?:\/\/[^/]+/i, ""))) continue;
    const key = href.replace(/[?#].*$/, "");
    if (seen.has(key) || key === here) continue;
    seen.add(key);
    const imgTag = (m[2].match(/<img\b[^>]*>/i) || [""])[0];
    let title = attrOf("<a " + m[1] + ">", "title") || attrOf(imgTag, "alt") || cleanText(m[2]);
    title = cleanText(title);
    if (!title) title = decodeURIComponent(key.split("/").filter(Boolean).pop() || "").replace(/[-_]/g, " ");
    if (!title || title.length < 2) continue;
    let poster = attrOf(imgTag, "data-src") || attrOf(imgTag, "data-original") || attrOf(imgTag, "src");
    poster = poster ? absUrl(poster, pageUrl) : "";
    if (/logo|favicon|sprite|placeholder|blank|avatar/i.test(poster)) poster = "";
    out.push({
      id: key,
      title: title,
      url: key,
      posterUrl: poster || null,
      type: SITE.type || "MOVIE",
      description: decl.title,
    });
  }
  return out;
}

// Playlist M3U personnelle (lien fourni par l'utilisatrice) : chaînes live.
let _m3uCache = null;
async function m3uEntries() {
  if (_m3uCache) return _m3uCache;
  const headers = JSON.stringify(headersFor(SITE.base + "/"));
  let body = "";
  if (typeof http !== "undefined" && http.getFull) {
    const raw = await http.getFull(SITE.m3uUrl, headers);
    try { const res = JSON.parse(raw); body = (res && res.body) || ""; } catch (e) { body = String(raw || ""); }
  } else {
    body = await http.get(SITE.m3uUrl, headers);
  }
  const entries = [];
  let pending = null;
  for (const line of String(body).split(/\r?\n/)) {
    const l = line.trim();
    if (l.indexOf("#EXTINF") === 0) {
      const comma = l.lastIndexOf(",");
      const title = comma >= 0 ? l.slice(comma + 1).trim() : "Chaîne";
      const gm = /group-title="([^"]*)"/.exec(l);
      const lm = /tvg-logo="([^"]*)"/.exec(l);
      pending = { title: title || "Chaîne", group: (gm && gm[1].trim()) || "Autres", logo: (lm && lm[1]) || null };
    } else if (pending && /^https?:\/\//i.test(l)) {
      pending.url = l;
      pending.index = entries.length;
      entries.push(pending);
      pending = null;
    }
  }
  _m3uCache = entries;
  return entries;
}
function m3uCard(e) {
  return {
    id: "m3u-" + e.index,
    title: e.title,
    url: SITE.base + "/channel/" + e.index,
    posterUrl: e.logo,
    type: "MOVIE",
  };
}
function m3uPage(list, p) {
  const per = 60;
  const start = (p - 1) * per;
  return { items: list.slice(start, start + per).map(m3uCard), page: p, hasNextPage: start + per < list.length };
}

async function categories() {
  if (SITE.m3uUrl) {
    try {
      const entries = await m3uEntries();
      const counts = {};
      for (const e of entries) counts[e.group] = (counts[e.group] || 0) + 1;
      const prio = ["France", "France Sport", "Africa", "Canal+ Africa", "Arabic Premium"];
      const groups = Object.keys(counts).sort(function (a, b) {
        const pa = prio.indexOf(a), pb = prio.indexOf(b);
        if (pa >= 0 || pb >= 0) return (pa < 0 ? 99 : pa) - (pb < 0 ? 99 : pb);
        return a.localeCompare(b);
      });
      return [{ key: "m3u:", title: "Toutes les chaînes" }].concat(
        groups.map(function (g) { return { key: "m3u:" + g, title: g }; })
      );
    } catch (e) {
      return [{ key: "m3u:", title: "Toutes les chaînes" }];
    }
  }
  const base = (SITE.categories || []).map(function (c) {
    return { key: c.key, title: c.title };
  });
  const seen = new Set(base.map(function (c) { return c.title.toLowerCase(); }));
  for (const c of collectionsDeclarees()) {
    if (seen.has(c.title.toLowerCase())) continue;
    seen.add(c.title.toLowerCase());
    base.push({ key: "collection:" + c.key, title: c.title });
  }
  for (const c of extraCategories()) {
    if (!seen.has(c.title.toLowerCase())) base.push({ key: c.key, title: c.title });
  }
  return base;
}

function categoryUrl(category, page) {
  const found = (SITE.categories || []).concat(extraCategories()).find(function (c) {
    return c.key === category;
  });
  let url = found ? found.url : SITE.base + "/";
  const p = Math.max(1, Number(page) || 1);
  if (url.indexOf("{page}") >= 0) return url.replace("{page}", String(p));
  if (p <= 1) return url;
  switch (SITE.pageMode) {
    case "append":
      return url.replace(/\/?$/, "/") + p + (SITE.pageSuffix || "/");
    case "path-page":
      return url.replace(/\/?$/, "/") + "page/" + p + (SITE.pageSuffix || "");
    case "query-page":
      return url + (url.indexOf("?") >= 0 ? "&" : "?") + "page=" + p;
    case "query-p":
      return url + (url.indexOf("?") >= 0 ? "&" : "?") + "p=" + p;
    case "query-from-videos":
      return url + (url.indexOf("?") >= 0 ? "&" : "?") + "from_videos=" + p;
    case "offset-30":
      return url + (url.indexOf("?") >= 0 ? "&" : "?") + "page=" + (p - 1) * 30;
    case "wordpress":
      return p === 1 ? url : url.replace(/\/?$/, "/") + "page/" + p + "/";
    case "suffix-dash-page-html":
      return p === 1 ? url : url.replace(/\.html$/, "-" + p + ".html");
    case "suffix-page-html":
      return url.replace(/-\d+\.html$/, "-" + p + ".html").replace(/\.html$/, "-" + p + ".html");
    default:
      return url.replace(/\/?$/, "/") + p + (SITE.pageSuffix || "/");
  }
}

async function getMainPage(page, category) {
  const p = Math.max(1, Number(page) || 1);
  if (SITE.m3uUrl) {
    const entries = await m3uEntries();
    const group = String(category || "").indexOf("m3u:") === 0 ? String(category).slice(4) : "";
    return m3uPage(group ? entries.filter(function (e) { return e.group === group; }) : entries, p);
  }
  if (SITE.api === "redgifs") {
    const order = category || "trending";
    const data = await redgifsApi(
      "/gifs/search?type=g&order=" + encodeURIComponent(order) +
        "&count=30&page=" + p
    );
    const items = ((data && data.gifs) || []).map(redgifsItem).filter(Boolean);
    return { items: items, page: p, hasNextPage: items.length >= 15 };
  }
  const index = collectionParCle(category);
  if (index) {
    const cUrl = collectionUrl(index, p);
    try {
      const body = await fetchPage(cUrl, SITE.base + "/");
      const cartes = collectionCards(body, cUrl, index);
      log("index " + index.title + " " + cUrl + " -> " + cartes.length + " cartes");
      return { items: cartes, page: p, hasNextPage: cartes.length >= 8 };
    } catch (e) {
      if (isChallenge(e)) throw e;
      log("index indisponible : " + e);
      return { items: [], page: p, hasNextPage: false };
    }
  }
  const url = categoryUrl(category, p);
  try {
    const body = await fetchPage(url, SITE.base + "/");
    let items = parseCards(body, url);
    // Rubrique générique absente sur ce site : montrer le vrai catalogue
    // plutôt qu'un genre vide, en attendant sa rubrique réelle.
    if (!items.length && String(category || "").indexOf("extra:") === 0) {
      const home = await fetchPage(SITE.base + "/", SITE.base + "/");
      items = parseCards(home, SITE.base + "/");
    }
    // Catalogue construit en JavaScript : le HTML natif ne contient aucune
    // carte. On demande la page rendue (une seule fois, seulement si vide).
    if (!items.length && renduDisponible()) {
      const rendered = await fetchRendered(url, SITE.base + "/");
      if (rendered) {
        items = parseCards(rendered, url);
        if (items.length) log("catalogue rendu " + url + " -> " + items.length + " cartes");
      }
    }
    // Blocs chargés en AJAX : la page ne porte qu'un conteneur vide.
    if (!items.length) {
      const kvs = await kvsCards(body, url, p);
      if (kvs.length) {
        items = kvs;
        log("bloc KVS " + url + " -> " + kvs.length + " cartes");
      }
    }
    log("catalogue " + url + " -> " + items.length + " cartes");
    return { items: items, page: p, hasNextPage: items.length >= 8 };
  } catch (e) {
    if (isChallenge(e)) throw e;
    log("catalogue indisponible : " + e);
    return { items: [], page: p, hasNextPage: false };
  }
}

// ---------------------------------------------------------------------
// Recherche
// ---------------------------------------------------------------------

function fillSearchTemplate(template, query, page) {
  const q = String(query || "").trim();
  return template
    .replace(/\{base\}/g, SITE.base)
    .replace(/\{qPlus\}/g, encodeURIComponent(q).replace(/%20/g, "+"))
    .replace(/\{qSlug\}/g, encodeURIComponent(q.replace(/\s+/g, "-").toLowerCase()))
    .replace(/\{q\}/g, encodeURIComponent(q))
    .replace(/\{page\}/g, String(Math.max(1, Number(page) || 1)));
}

/**
 * CORRECTIF (canal Milly) — la recherche réelle de Scan-VF.
 *
 * `?s=<mot>` est ignoré par le site : la même page « Accueil » revient pour
 * n'importe quelle requête (76 499 octets, identiques pour « love » et
 * « one piece »). La recherche passe par l'autocomplétion jQuery du menu :
 *   serviceUrl: "https://www.scan-vf.net/search"  ->  ?query=<mot>  ->  JSON
 *   {suggestions: [{value: "One Piece", data: "one_piece"}]}
 * On l'interroge donc directement et on reconstitue les fiches.
 */
async function searchSuggestions(query, page) {
  if (page > 1) return null;
  const url = SITE.base + "/search?query=" + encodeURIComponent(query);
  let body = "";
  try {
    body = await fetchPage(url, SITE.base + "/");
  } catch (e) {
    log("recherche : site injoignable (" + e + ")");
    return null;
  }
  let data = null;
  try { data = JSON.parse(body); } catch (e) {}
  if (!data) return null;
  const list = data.suggestions || data.data || [];
  if (!Array.isArray(list)) return null;
  const items = [];
  const seen = new Set();
  for (const sugg of list) {
    const slug = sugg && (sugg.data || sugg.slug || sugg.id || sugg.url);
    if (!slug) continue;
    const target = absUrl(String(slug), SITE.base + "/");
    if (!target || seen.has(target)) continue;
    const item = itemFromParts(target, sugg.value || sugg.name || sugg.title || "", "");
    if (!item) continue;
    seen.add(target);
    items.push(item);
  }
  log("recherche « " + query + " » : " + items.length + " piste(s)");
  return { items: items, page: 1, hasNextPage: false };
}


/**
 * Recherche par index JSON du site (NekoSama).
 *
 * Le site n'a pas de page de résultats : son champ de recherche interroge un
 * index statique (`data-json-url` = /fr/data/search.json, 455 entrées
 * {name, slug, img, year}) et filtre côté navigateur. Nos gabarits d'URL
 * tombaient donc sur l'accueil et la sonde comptait « recherche=0 ».
 */
async function searchFromJsonIndex(query, page) {
  if (page > 1) return null;
  let body = "";
  try {
    body = await fetchPage(SITE.base + "/fr/data/search.json", SITE.base + "/");
  } catch (e) {
    log("index de recherche injoignable : " + e);
    return null;
  }
  let list = null;
  try { list = JSON.parse(body); } catch (e) { return null; }
  if (!Array.isArray(list)) return null;
  const norm = function (s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  };
  const needle = norm(query);
  const items = [];
  for (const e of list) {
    if (!e || !e.slug) continue;
    if (needle && norm(e.name).indexOf(needle) < 0) continue;
    const item = itemFromParts(SITE.base + "/anime/" + e.slug, e.name || e.slug, e.img ? SITE.base + "/" + String(e.img).replace(/^\/+/, "") : "");
    if (item) items.push(item);
  }
  log("recherche « " + query + " » : " + items.length + " piste(s) dans l'index du site");
  return { items: items, page: 1, hasNextPage: false };
}


/**
 * Recherche HDHub4u (et ses domaines tournants).
 *
 * `?s=<mot>` et `/search.html?q=<mot>` rendent 200 avec 0 résultat : le site
 * interroge en réalité un index Typesense derrière un proxy
 * (`search.pingora.fyi/collections/post/documents/search`), avec les mêmes
 * paramètres que sa page, et **exige** les en-têtes Origin/Referer du site
 * (sans eux : 403). Les résultats portent `post_title`, `permalink` et
 * `post_thumbnail`.
 */
async function searchHdhub4u(query, page) {
  const base = String(SITE.base || "").replace(/\/+$/, "");
  if (!base) return null;
  const p = Math.max(1, Number(page) || 1);
  const today = new Date().toISOString().slice(0, 10);
  const params = [
    "q=" + encodeURIComponent(query),
    "query_by=" + encodeURIComponent("post_title,category,stars,director,imdb_id"),
    "query_by_weights=4,2,2,2,4",
    "sort_by=" + encodeURIComponent("sort_by_date:desc"),
    "limit=15",
    "highlight_fields=none",
    "use_cache=true",
    "page=" + p,
    "analytics_tag=" + today,
  ].join("&");
  const url = "https://search.pingora.fyi/collections/post/documents/search?" + params;
  const headers = JSON.stringify({
    "User-Agent": UA,
    Accept: "application/json, text/plain, */*",
    Origin: base,
    Referer: base + "/search.html?q=" + encodeURIComponent(query),
  });
  let body = "";
  try {
    if (typeof http !== "undefined" && http.getFull) {
      const raw = await http.getFull(url, headers);
      const res = JSON.parse(raw);
      body = (res && res.body) || "";
    } else {
      body = await http.get(url, headers);
    }
  } catch (e) {
    log("index de recherche HDHub4u injoignable : " + e);
    return null;
  }
  let data = null;
  try { data = JSON.parse(body); } catch (e) { return null; }
  const hits = (data && data.hits) || [];
  const items = [];
  for (const hit of hits) {
    const doc = hit.document || hit;
    const link = doc.permalink || doc.url || "";
    if (!link) continue;
    const item = itemFromParts(link, String(doc.post_title || ""), String(doc.post_thumbnail || ""));
    if (item) items.push(item);
  }
  const found = Number(data && data.found) || items.length;
  log("recherche « " + query + " » : " + items.length + " carte(s) sur " + found + " résultat(s) annoncés");
  return { items: items, page: p, hasNextPage: items.length >= 15 && found > p * 15 };
}

async function search(query, page, filters) {
  const q = String(query || "").trim();
  const p = Math.max(1, Number(page) || 1);
  if (!q) return { items: [], page: p, hasNextPage: false };
  if (/hdhub4u\./i.test(SITE.base || "")) {
    const viaIndex = await searchHdhub4u(q, p);
    if (viaIndex && viaIndex.items.length > 0) return viaIndex;
  }
  if (/neko-sama/i.test(SITE.base || "")) {
    const viaIndex = await searchFromJsonIndex(q, p);
    if (viaIndex && viaIndex.items.length > 0) return viaIndex;
  }
  // CORRECTIF (canal Milly) — Scan-VF : la recherche du site passe par son
  // autocompletion (/search?query=), pas par une page de résultats.
  if (/scan-vf\.net$/i.test((SITE.base || "").replace(/\/$/, ""))) {
    const sug = await searchSuggestions(q, p);
    if (sug) return sug;
  }
  if (SITE.m3uUrl) {
    const entries = await m3uEntries();
    const needle = q.toLowerCase();
    return m3uPage(entries.filter(function (e) { return e.title.toLowerCase().indexOf(needle) >= 0; }), p);
  }
  if (SITE.api === "redgifs") {
    const data = await redgifsApi(
      "/gifs/search?type=g&order=score&count=40&page=" + p +
        "&query=" + encodeURIComponent(q)
    );
    const items = ((data && data.gifs) || []).map(redgifsItem).filter(Boolean);
    return { items: items, page: p, hasNextPage: items.length >= 15 };
  }

  const rawConfigured =
    p > 1 && SITE.searchPageUrls && SITE.searchPageUrls.length
      ? SITE.searchPageUrls
      : SITE.searchUrls || [];
  // CORRECTIF (canal Milly) — un gabarit sans marqueur de requête, du type
  // « {base}/browse », ne recherche rien : il rend la page de navigation du
  // site. L'utilisateur recevait alors TOUT le catalogue pour n'importe quelle
  // requête, sans le moindre message. On écarte ces gabarits au lieu de les
  // jouer, et on journalise pour que Diagnostics montre la cause.
  const configured = rawConfigured.filter(function (t) {
    return /\{q(Plus|Slug)?\}/.test(String(t));
  });
  if (configured.length < rawConfigured.length) {
    log(
      "gabarit(s) de recherche sans marqueur de requête, écarté(s) : " +
        rawConfigured
          .filter(function (t) { return configured.indexOf(t) < 0; })
          .join(", ")
    );
  }
  const templates = configured.slice();
  // Replis courants, essayés seulement si le motif du site échoue.
  templates.push(
    "{base}/search/{q}",
    "{base}/search?q={q}",
    "{base}/?s={q}",
    "{base}/?q={q}",
    "{base}/videos?search={q}"
  );

  let homepageUrls = null;
  for (let i = 0; i < templates.length; i++) {
    let url = fillSearchTemplate(templates[i], q, p);
    if (p > 1 && templates[i].indexOf("{page}") < 0) {
      if (SITE.pageMode === "append" && url.indexOf("?") < 0) {
        url = url.replace(/\/?$/, "/") + p + "/";
      } else if (SITE.pageMode === "query-from-videos") {
        url += (url.indexOf("?") >= 0 ? "&" : "?") + "from_videos=" + p;
      } else if (SITE.pageMode === "wordpress") {
        const parts = url.split("?");
        url = parts[0].replace(/\/?$/, "/") + "page/" + p + "/" +
          (parts[1] ? "?" + parts[1] : "");
      } else if (SITE.pageMode === "offset-30") {
        url += (url.indexOf("?") >= 0 ? "&" : "?") + "page=" + (p - 1) * 30;
      } else {
        url += (url.indexOf("?") >= 0 ? "&" : "?") + "page=" + p;
      }
    }
    try {
      const body = await fetchPage(url, SITE.base + "/");
      let items = parseCards(body, url);
      // Recherche rendue en JavaScript : le HTML natif ne porte aucune carte.
      if (items.length === 0 && i < configured.length && renduDisponible()) {
        const rendered = await fetchRendered(url, SITE.base + "/");
        if (rendered) {
          items = parseCards(rendered, url);
          if (items.length) log("recherche rendue " + url + " -> " + items.length + " cartes");
        }
      }
      if (items.length === 0) continue;
      if (i >= configured.length && items.length < 3) continue;
      // Un motif inconnu rend souvent la page d'accueil en 200 : si
      // presque tout recoupe l'accueil, ce n'est pas une recherche.
      if (i >= configured.length) {
        if (!homepageUrls) {
          try {
            const home = await fetchPage(SITE.base + "/", SITE.base + "/");
            homepageUrls = new Set(
              parseCards(home, SITE.base + "/").map(function (it) {
                return it.url;
              })
            );
          } catch (e) {
            if (isChallenge(e)) throw e;
            homepageUrls = new Set();
          }
        }
        const overlap = items.filter(function (it) {
          return homepageUrls.has(it.url);
        }).length;
        if (homepageUrls.size > 0 && overlap / items.length > 0.8) continue;
      }
      log("recherche " + url + " -> " + items.length + " cartes");
      return { items: items, page: p, hasNextPage: items.length >= 8 };
    } catch (e) {
      if (isChallenge(e)) throw e;
      log("recherche en échec sur " + url + " : " + e);
    }
  }
  return { items: [], page: p, hasNextPage: false };
}

// ---------------------------------------------------------------------
// Fiche détaillée
// ---------------------------------------------------------------------

function episodeNumberFrom(url, text, fallback) {
  const s = String(url || "") + " " + String(text || "");
  const m = /[?&]ep(?:isode)?=(\d+)/i.exec(s) || /episode[-_/ ]?(\d+)/i.exec(s) ||
    /\bep\.?\s*(\d+)\b/i.exec(s) || /[-_/](\d+)\/?(?:[?#]|$)/.exec(String(url || ""));
  const n = m ? Number(m[1]) : 0;
  return n > 0 && n <= 5000 ? n : fallback;
}
/* Un flux RSS ou un fil de commentaires WordPress n'est jamais un épisode :
 * hentaivideo.tv expose `<link rel="alternate" href="…-episode-1/feed">` et le
 * moteur l'a longtemps pris pour la page de l'épisode — la fiche s'ouvrait sur
 * 876 octets de XML et « aucun serveur ». */
function estFluxRss(url) {
  return /\/feed\/?$|\?feed=|\/rss\/?$|\/comments\/feed/i.test(String(url || ""));
}

function makeEpisode(url, number, title, poster, durationMin) {
  if (estFluxRss(url)) return null;
  return { id: url, number: number, season: 1, title: title + " — Épisode " + number,
    thumbnailUrl: poster, durationMs: durationMin ? durationMin * 60000 : null,
    data: hexEncode(JSON.stringify({ url: url, episode: number })) };
}
function episodesFromLinks(body, pageUrl, title, poster, durationMin) {
  const cfg = SITE.episodes || {};
  const linkRe = new RegExp(cfg.linkPath || "^/watch/", "i");
  const out = []; const seen = new Set();
  const re = /<a\b([^>]*)>([\s\S]{0,500}?)<\/a>/gi; let m;
  while ((m = re.exec(body)) !== null) {
    const url = absUrl(attrOf("<a " + m[1] + ">", "href"), pageUrl);
    if (!url || seen.has(url) || url === pageUrl) continue;
    if (!linkRe.test(url.replace(/^https?:\/\/[^/]+/i, ""))) continue;
    seen.add(url);
    { const ep = makeEpisode(url, episodeNumberFrom(url, cleanText(m[2]), out.length + 1), title, poster, durationMin);
      if (ep) out.push(ep); }
  }
  out.sort(function (a, b) { return a.number - b.number; });
  const nums = new Set(out.map(function (e) { return e.number; }));
  if (nums.size !== out.length) out.forEach(function (e, i) {
    e.number = i + 1; e.title = title + " — Épisode " + e.number;
    e.data = hexEncode(JSON.stringify({ url: e.id, episode: e.number }));
  });
  return out;
}
function episodesFromQuery(body, pageUrl, title, poster, durationMin) {
  const cfg = SITE.episodes || {};
  const codeM = new RegExp(cfg.codeFrom || "/(\\d+)", "i").exec(pageUrl);
  if (!codeM) return [];
  let max = 0;
  for (const re of [/[?&]ep(?:isode)?=(\d+)/gi, /data-(?:ep|episode|number)\s*=\s*["'](\d+)["']/gi,
      /"episode(?:s|Count|_count)?"\s*:\s*(\d+)/gi, /\bepisode\s+(\d+)\b/gi]) {
    let m; while ((m = re.exec(body)) !== null) { const n = Number(m[1]); if (n > max && n <= 2000) max = n; }
  }
  if (max < 1) max = 1;
  const out = [];
  for (let n = 1; n <= max; n++) {
    const url = (cfg.episodeUrl || "{base}/watch/{code}?ep={ep}")
      .replace(/\{base\}/g, SITE.base).replace(/\{code\}/g, encodeURIComponent(codeM[1]))
      .replace(/\{ep\}/g, String(n));
    { const ep = makeEpisode(url, n, title, poster, durationMin); if (ep) out.push(ep); }
  }
  return out;
}

/* Reconnaissance AUTOMATIQUE des épisodes.
 *
 * Beaucoup de fiches de série n'affichent qu'un lecteur : sans cela, la
 * série s'ouvre comme un film d'un seul épisode (défaut signalé sur
 * Movix et mesuré sur 90 sources). On relève les liens de la page qui
 * désignent la MÊME série avec un numéro d'épisode différent, et on en
 * fait les épisodes. Trois garde-fous : au moins deux liens, même clé de
 * série (slug sans le numéro), et numéros cohérents.
 */
function seriesKeyOf(url) {
  try {
    const path = (analyserUrl(url) || {}).pathname.replace(/\/+$/, "");
    return path
      .replace(/(?:saison|season)[-_]?\d{1,3}/gi, "")
      .replace(/(?:episode|ep|epi)[-_]?\d{1,4}/gi, "")
      .replace(/[-_/]?\d{1,4}(?=[-_/]|$)/g, "")
      .replace(/[-_/]+$/, "");
  } catch (e) {
    return "";
  }
}

/* Nom de série déduit de l'URL : le segment de chemin le plus long, chiffres
 * retirés. Sert aux sites qui changent de section entre la fiche et l'épisode
 * (drama-detail/titre.html -> video-watch/titre-episode-3). */
function slugKeyOf(url) {
  try {
    const path = (analyserUrl(url) || {}).pathname || "";
    const parts = path.split("/").filter(function (x) { return x && x.length >= 4; });
    var best = "";
    for (const part of parts) {
      const cleaned = part
        .replace(/\.(html?|php|aspx?)$/i, "")
        .replace(/[^\w-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/-?\d{2,}$/, "")
        // Identifiant court en fin de slug (`…-beerus-90ff6`, `…-a1b2c3`) :
        // sans le retirer, aucune URL d'épisode ne « contenait » le slug et
        // HiAnime sortait 0 épisode alors que sa fiche en liste 12.
        .replace(/-[0-9a-z]*\d[0-9a-z]*$/i, "")
        .replace(/^-|-$/g, "")
        .toLowerCase();
      if (cleaned.length > best.length) best = cleaned;
    }
    return best;
  } catch (e) {
    return "";
  }
}

function episodesFromAuto(body, pageUrl, title, poster, durationMin) {
  const key = seriesKeyOf(pageUrl);
  const slug = slugKeyOf(pageUrl);
  if (!key && !slug) return [];
  let host = "";
  try { host = (analyserUrl(pageUrl) || {}).host || ""; } catch (e) {}
  // Lecture DIRECTE des attributs href : beaucoup de sites écrivent les
  // épisodes dans des balises sans texte d'ancre (ou dans du JSON en dur),
  // et une lecture par <a>…</a> n'en voyait aucun.
  const re = /href\s*=\s*["']([^"']+)["']/gi;
  let m;
  const seen = new Set();
  const rows = [];
  while ((m = re.exec(body)) !== null) {
    const url = absUrl(m[1], pageUrl);
    if (!url || seen.has(url) || url === pageUrl) continue;
    try {
      const u = analyserUrl(url);
      if (!u || u.host !== host) continue;
    } catch (e) { continue; }
    const candKey = seriesKeyOf(url);
    // Trois façons de reconnaître « le même titre » :
    //  - même chemin de base (…/animes/titre/ ↔ …/animes/titre/saison-1/vostfr/episode-1/) ;
    //  - préfixe commun dans un sens ou dans l'autre ;
    //  - le slug du titre apparaît dans l'URL de l'épisode
    //    (…/drama-detail/titre.html ↔ …/video-watch/titre-episode-3).
    let sameSeries;
    if (key && (candKey === key || candKey.indexOf(key) === 0 || key.indexOf(candKey) === 0)) {
      sameSeries = true;
    } else if (slug && slug.length >= 6) {
      const flat = url.toLowerCase().replace(/[^\w-]+/g, "-").replace(/-+/g, "-");
      sameSeries = flat.indexOf(slug) >= 0;
    } else {
      sameSeries = false;
    }
    if (!sameSeries) continue;
    const rest = url.replace(/^https?:\/\/[^/]+/i, "");
    // Couples « saison/épisode » très fréquents : /season-10/106/watch/,
    // /episode/titre/1-2, /saison-2/episode-5.
    const pairSeasonEp = /(?:saison|season)[-_/ ]?0*(\d{1,3})[^\d]{1,6}0*(\d{1,4})(?=[^\d]|$)/i.exec(rest) ||
      /[-_/]0*(\d{1,3})-(\d{1,4})\/?(?:[?#]|$)/.exec(rest);
    if (pairSeasonEp) {
      const sn = Number(pairSeasonEp[1]);
      const en = Number(pairSeasonEp[2]);
      if (sn > 0 && sn <= 100 && en > 0 && en <= 2000) {
        seen.add(url);
        rows.push({ url: url, num: en, season: sn });
        continue;
      }
    }
    const numM = /0*(\d{1,4})[-_/](?:episode|epi|ep)(?=[^a-z0-9]|$)/i.exec(rest) ||
      /(?:episode|ep|epi)[-_/ ]?0*(\d{1,4})(?=[^\d]|$)/i.exec(rest) ||
      /[?&]ep(?:isode)?=0*(\d{1,4})/i.exec(rest) ||
      /[-_/]0*(\d{1,4})(?:-vostfr|-vf|-vf-\d+)?\/?(?:[?#]|$)/i.exec(rest);
    if (!numM) continue;
    const num = Number(numM[1]);
    if (!(num > 0 && num <= 2000)) continue;
    const seasonM = /(?:saison|season)[-_/ ]?0*(\d{1,3})/i.exec(rest) ||
      /-s0*(\d{1,3})e\d+/i.exec(rest);
    const season = seasonM ? Number(seasonM[1]) : 1;
    seen.add(url);
    rows.push({ url: url, num: num, season: season });
  }
  log("auto-épisodes : " + rows.length + " lien(s) candidat(s) (clé=" + key + ", slug=" + slug + ")");
  if (rows.length < 2) return [];
  rows.sort(function (a, b) { return a.season - b.season || a.num - b.num; });
  return rows.map(function (r) {
    const ep = makeEpisode(r.url, r.num, title, poster, durationMin);
    if (!ep) return null;
    ep.season = r.season;
    return ep;
  }).filter(function (e) { return !!e; });
}

function seasonsFromAuto(body, pageUrl, title, poster, durationMin) {
  const eps = episodesFromAuto(body, pageUrl, title, poster, durationMin);
  if (eps.length < 2) return [];
  const bySeason = new Map();
  for (const ep of eps) {
    if (!bySeason.has(ep.season)) bySeason.set(ep.season, []);
    bySeason.get(ep.season).push(ep);
  }
  return [...bySeason.keys()].sort(function (a, b) { return a - b; }).map(function (num) {
    const list = bySeason.get(num);
    return { number: num, name: "Saison " + num, episodes: list };
  });
}

/* Pages « série » qui listent des SAISONS (…/11-saison.html) et non des
 * épisodes : sans cela la série s'ouvre sur un seul épisode. On lit les
 * saisons annoncées, puis les épisodes des 3 premières (coût borné : 3
 * requêtes au maximum). */
async function seasonsFromSeasonLinks(body, pageUrl, title, poster, durationMin) {
  // Deux écritures coexistent : « /saison-2/ » et « /2-saison.html ».
  const re = /href\s*=\s*["']([^"']*?(?:[\/\-](?:saison|season)[\/\-]?(\d{1,3})|(\d{1,3})[\/\-](?:saison|season))[^"']*)["']/gi;
  let m;
  const found = new Map();
  while ((m = re.exec(body)) !== null) {
    const num = Number(m[2] || m[3]);
    if (!(num > 0 && num <= 100)) continue;
    const url = absUrl(m[1], pageUrl);
    if (!url || url === pageUrl) continue;
    // Une page de saison, pas un lien vers un épisode précis.
    if (/(episode|ep-?\d)/i.test(url)) continue;
    if (!found.has(num)) found.set(num, url);
  }
  if (found.size < 2) return [];
  const nums = [...found.keys()].sort(function (a, b) { return a - b; }).slice(0, 3);
  const seasons = [];
  for (const num of nums) {
    const url = found.get(num);
    let list = [];
    try {
      const sBody = await fetchPage(url, pageUrl);
      list = episodesFromAuto(sBody, url, title, poster, durationMin);
    } catch (e) {
      log("saison " + num + " injoignable : " + e);
    }
    if (list.length === 0) {
      list = [makeEpisode(url, 1, title, poster, durationMin)].filter(Boolean);
    }
    seasons.push({
      number: num,
      name: "Saison " + num,
      episodes: list.map(function (ep) { return Object.assign({}, ep, { season: num }); }),
    });
  }
  const total = seasons.reduce(function (n, se) { return n + se.episodes.length; }, 0);
  log("saisons lues : " + seasons.length + ", épisodes : " + total);
  return seasons;
}


/**
 * Lecteurs écrits dans un bloc JSON de la page.
 *
 * Beaucoup de sites recentralisent leurs saisons, épisodes et lecteurs dans un
 * `<script type="application/json">` (NekoSama : `[{name, episods:{vostfr:[{num,
 * name, players:[{src,name}]}]}}]`). Rien de tout cela n'est un lien HTML : le
 * moteur ne voyait qu'un épisode inventé et zéro source. On lit donc la donnée.
 *
 * La détection est structurelle (pas par hôte) : un tableau d'objets portant
 * `episods`/`episodes` dont les entrées ont un `players` avec des `src` http.
 */
function embeddedPlayerData(body) {
  const out = [];
  const re = /<script[^>]*type=["']application\/json["'][^>]*>([\s\S]{20,400000}?)<\/script>/gi;
  let m;
  while ((m = re.exec(body || "")) !== null) {
    const raw = m[1].trim();
    if (raw.charAt(0) !== "[" && raw.charAt(0) !== "{") continue;
    let data = null;
    try { data = JSON.parse(raw); } catch (e) { continue; }
    const seasons = Array.isArray(data) ? data : (data.seasons || data.saisons || data.data || []);
    if (!Array.isArray(seasons) || seasons.length === 0) continue;
    const kept = [];
    for (const se of seasons) {
      if (!se || typeof se !== "object") continue;
      const langs = se.episods || se.episodes;
      if (!langs || typeof langs !== "object") continue;
      const episodes = [];
      for (const lang of Object.keys(langs)) {
        const list = langs[lang];
        if (!Array.isArray(list)) continue;
        for (const ep of list) {
          const players = (ep && ep.players) || [];
          const urls = [];
          // La langue est portée par la CLÉ (`episods:{vostfr:[…], vf:[…]}`).
          // Elle était perdue en route : les lecteurs des deux pistes se
          // retrouvaient dans une seule liste, et tout sortait en VOSTFR.
          for (const pl of players) {
            const src = pl && (pl.src || pl.url || pl.file);
            if (typeof src !== "string" || !/^https?:\/\//i.test(src)) continue;
            if (urls.some(function (u) { return u.url === src; })) continue;
            urls.push({ url: src, lang: String(lang || "").toLowerCase() });
          }
          if (urls.length === 0) continue;
          episodes.push({ num: parseInt(ep.num, 10) || episodes.length + 1, name: ep.name || "", lang: lang, urls: urls });
        }
      }
      if (episodes.length > 0) kept.push({ name: se.name || "", preview: se.preview || "", episodes: episodes });
    }
    if (kept.length > 0) out.push(kept);
  }
  return out;
}

function seasonsFromEmbeddedJson(body, pageUrl, title, poster, durationMin) {
  const groups = embeddedPlayerData(body);
  if (groups.length === 0) return [];
  const seasons = [];
  for (const group of groups) {
    group.forEach(function (se, idx) {
      const numM = /(\d{1,3})/.exec(String(se.name || ""));
      const num = numM ? parseInt(numM[1], 10) : idx + 1;
      if (seasons.some(function (x) { return x.number === num; })) return;
      // Un même numéro revient une fois par langue (VOSTFR, VF…) : on en fait
      // UN épisode dont les lecteurs portent chacun leur langue. L'application
      // n'a alors qu'un « Épisode 1 » et deux pistes à proposer, au lieu de
      // deux entrées « Épisode 1 » indiscernables.
      const parNum = [];
      for (const ep of se.episodes) {
        let ligne = parNum.find(function (x) { return x.num === ep.num; });
        if (!ligne) {
          ligne = { num: ep.num, name: ep.name || "", players: [] };
          parNum.push(ligne);
        }
        if (!ligne.name && ep.name) ligne.name = ep.name;
        for (const u of ep.urls || []) {
          const url = typeof u === "string" ? u : u && u.url;
          const langue = typeof u === "string" ? ep.lang : (u && u.lang) || ep.lang;
          if (!url) continue;
          if (ligne.players.some(function (x) { return x.url === url; })) continue;
          ligne.players.push({ url: url, lang: String(langue || "").toUpperCase() });
        }
      }
      const episodes = parNum.sort(function (a, b) { return a.num - b.num; }).map(function (ep) {
        return {
          id: pageUrl + "#s" + num + "e" + ep.num,
          number: ep.num,
          season: num,
          title: ep.name ? "Épisode " + ep.num + " — " + ep.name : "Épisode " + ep.num,
          thumbnailUrl: se.preview ? absUrl(se.preview, pageUrl) : poster,
          durationMs: durationMin ? durationMin * 60000 : null,
          data: hexEncode(JSON.stringify({ url: pageUrl, players: ep.players })),
        };
      });
      seasons.push({ number: num, name: se.name || "Saison " + num, episodes: episodes });
    });
  }
  const total = seasons.reduce(function (n, se) { return n + se.episodes.length; }, 0);
  if (total === 0) return [];
  log("lecteurs lus dans le JSON de la page : " + seasons.length + " saison(s), " + total + " épisode(s)");
  return seasons;
}


/* Anime-Sama : la fiche ne donne que les liens de SAISONS — qui sont en réalité
 * des SAGAS (One Piece : « Saga 2 Alabasta [Episode 62 à 143] »). Les vrais
 * numéros d'épisodes sont écrits dans la page de saison
 * (`window.__EPISODE_NUMBERS`, qui repart de 1) et les lecteurs dans
 * `var eps1 = […]`. On lit donc chaque page de saison, en parallèle.
 *
 * Coût mesuré (30/12) : les 26 pages de One Piece en parallèle = 1,59 s, contre
 * 3,85 s pour 6 pages en série avant la passe AG. Bornes : 26 saisons et 1 600
 * épisodes (One Piece : 12 sagas classiques + 12 Kai + films ≈ 2 400 entrées).
 */
function asCleanLabel(raw, num) {
  let t = String(raw || "").replace(/<!--[\s\S]*?-->/g, " ");
  t = t.replace(/<[^>]*>/g, " ");
  t = t.replace(/&nbsp;|&amp;/g, " ");
  t = t.replace(/\[Episode[^\]]*\]/gi, " ");
  t = t.replace(/\bSAISON\s*\d+\b/gi, " ");
  t = t.replace(/-{1,2}>/g, " ");
  t = t.replace(/\s+/g, " ").trim();
  if (!t || t.length < 2) return "Saison " + num;
  return t;
}

function asEpisodeStart(text) {
  // « [Episode 62 à 143] » : la borne basse donne le numéro absolu du 1er
  // épisode de la saga ; sans elle (saga « Films »), on garde le relatif.
  const m = /\[Episode\s*(\d{1,4})\s*(?:à|-|–|a)\s*(\d{1,4}|[.…]+)?\]/i.exec(String(text || ""));
  if (!m) return 0;
  const n = parseInt(m[1], 10);
  return n > 0 ? n - 1 : 0;
}

async function asSeasonsFromDetail(body, pageUrl, title, poster) {
  const links = [];
  const seen = new Set();
  const re = /<a\b[^>]*href\s*=\s*["']([^"']*\/saison(\d{1,3})\/(vostfr|vf)\/?)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(body)) !== null) {
    const url = absUrl(m[1], pageUrl);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const num = parseInt(m[2], 10);
    const label = asCleanLabel(m[4], num);
    links.push({ url: url, num: num, name: label, offset: asEpisodeStart(m[4]) });
  }
  if (links.length === 0) return [];
  links.sort(function (a, b) { return a.num - b.num; });

  const wanted = links.slice(0, 26);
  // Date limite : on ne laisse pas une page lente retenir la fiche entière.
  const bodies = await Promise.all(
    wanted.map(async function (link) {
      try {
        return await fetchPage(link.url, AS_BASE + "/");
      } catch (e) {
        log("saison " + link.num + " illisible : " + e);
        return "";
      }
    })
  );
  const seasons = [];
  let total = 0;
  for (let i = 0; i < wanted.length; i++) {
    if (total >= 1600) break;
    const link = wanted[i];
    const seasonBody = bodies[i];
    if (!seasonBody) continue;
    const one = asSeasons(seasonBody, link.url, title, poster, { name: link.name, offset: link.offset });
    if (!one.length || !one[0].episodes.length) continue;
    total += one[0].episodes.length;
    seasons.push(one[0]);
  }
  if (seasons.length > 0) {
    log("anime-sama : " + seasons.length + " saga(s), " + total + " épisode(s) réels");
    if (links.length > seasons.length) {
      log("anime-sama : " + (links.length - seasons.length) + " saga(s) non listée(s) (borne réseau)");
    }
  }
  return seasons;
}


/* Langue audio des épisodes : l'application n'a QUE ces champs pour écrire
 * « VF » / « VOSTFR » à côté du lecteur. Le moteur ne les remplissait jamais
 * (`audioLangs` absent, `audioLang` absent des épisodes) : d'où « original »
 * affiché partout, y compris sur Anime-Sama qui ne sert que du VOSTFR.
 *
 * Source de vérité, dans l'ordre : le champ `lang` de la charge utile de
 * l'épisode (posé par les analyseurs de sites), puis « (VOSTFR) »/« (VF) »
 * dans le nom de la saison ou de l'épisode. Aucune invention : sans indice,
 * le champ reste vide.
 */
function audioLangOf(text) {
  const t = String(text || "");
  if (/\bVOSTFR\b/i.test(t)) return "VOSTFR";
  if (/\bVOSTEN\b/i.test(t)) return "VOSTEN";
  if (/\bVFQ\b/i.test(t)) return "VFQ";
  if (/\bVFF\b/i.test(t)) return "VFF";
  if (/\bVF\b/i.test(t)) return "VF";
  if (/\bVO\b|\bVOST\b/i.test(t)) return "VO";
  // Pistes anglophones et mélanges : mêmes clés que `AudioLanguageChoices`.
  if (/\bmulti(?:-?audio)?\b/i.test(t)) return "MULTI";
  if (/\bdub(?:bed)?\b/i.test(t) || /\/(?:dub)(?:[/?#]|$)/i.test(t)) return "EN";
  if (/\bhardsub|\bhsub\b/i.test(t)) return "VOSTEN";
  if (/(?:^|[/_.-])sub(?:[/_.?#-]|$)/i.test(t)) return "VOSTEN";
  return "";
}

/* Langue d'un LIEN (et non d'un épisode). Les sites français séparent souvent
 * leurs serveurs par langue : « Lecteur VF », « VOSTFR », `?lang=vf`,
 * `/vf/`, `-vostfr`. Jusqu'ici tous les liens sortaient en « VO » par défaut,
 * y compris sur un serveur explicitement VF : l'application ne pouvait pas
 * proposer le choix. On ne remplace jamais une langue déjà renseignée, et on
 * n'invente rien quand aucun indice n'existe. */
function audioLangDuLien(link) {
  const texte = [
    link && link.server,
    link && link.quality,
    link && link.url,
    link && link.headers && (link.headers.Referer || link.headers.referer),
  ].filter(Boolean).join(" ");
  return audioLangOf(texte);
}

/* Langue portée par l'ADRESSE D'UN LECTEUR, pas par la page : MegaPlay range
 * ses pistes dans le chemin (`/stream/mal/13331/1/sub`, `/dub`), HiAnime dans
 * ses paramètres. On ne lit QUE le chemin et la requête : le nom d'hôte
 * (« dubbed.example ») ne prouve rien et produirait des faux positifs. */
function audioLangDeLecteur(url) {
  const u = analyserUrl(url);
  if (!u) return "";
  return audioLangOf((u.pathname || "") + (u.search || "") + (u.hash || ""));
}

function tagAudioLangs(detail) {
  if (!detail || !Array.isArray(detail.seasons)) return detail;
  const found = [];
  for (const season of detail.seasons) {
    if (!season || !Array.isArray(season.episodes)) continue;
    for (const ep of season.episodes) {
      if (!ep) continue;
      let lang = ep.audioLang || "";
      if (!lang && ep.data) {
        try {
          const info = JSON.parse(hexDecode(ep.data)) || {};
          lang = String(info.lang || info.audioLang || "");
        } catch (e) {}
      }
      if (!lang) lang = audioLangOf(ep.title) || audioLangOf(season.name);
      if (lang) {
        ep.audioLang = lang;
        if (found.indexOf(lang) < 0) found.push(lang);
      }
    }
  }
  if (found.length > 0 && !(Array.isArray(detail.audioLangs) && detail.audioLangs.length > 0)) {
    detail.audioLangs = found;
  }
  return detail;
}

async function buildSeasons(body, pageUrl, title, poster, durationMin) {
  const embedded = seasonsFromEmbeddedJson(body, pageUrl, title, poster, durationMin);
  if (embedded.length > 0) return embedded;
  if (/animes-sama\.fr/i.test(pageUrl)) {
    const asList = asSeasons(body, pageUrl, title, poster);
    if (asList.length > 0 && asList[0].episodes.length > 0) return asList;
    const asDetailed = await asSeasonsFromDetail(body, pageUrl, title, poster);
    if (asDetailed.length > 0) return asDetailed;
  }
  let episodes = [];
  if (SITE.episodes && SITE.episodes.mode === "links") episodes = episodesFromLinks(body, pageUrl, title, poster, durationMin);
  else if (SITE.episodes && SITE.episodes.mode === "query") episodes = episodesFromQuery(body, pageUrl, title, poster, durationMin);
  if (episodes.length === 0) {
    const bySeason = await seasonsFromSeasonLinks(body, pageUrl, title, poster, durationMin);
    if (bySeason.length > 0) return bySeason;
  }
  if (episodes.length === 0) {
    // Aucune règle de site : on tente la reconnaissance automatique avant de
    // réduire la fiche à un seul épisode.
    const auto = seasonsFromAuto(body, pageUrl, title, poster, durationMin);
    if (auto.length > 0) {
      log("épisodes reconnus automatiquement : " + auto.reduce(function (n, se) { return n + se.episodes.length; }, 0));
      return auto;
    }
  }
  if (episodes.length === 0) episodes = [{ id: pageUrl, number: 1, season: 1, title: title,
    thumbnailUrl: poster, durationMs: durationMin ? durationMin * 60000 : null,
    data: hexEncode(JSON.stringify({ url: pageUrl })) }];
  return [{ number: 1, name: episodes.length > 1 ? "Épisodes" : "Vidéo", episodes: episodes }];
}
function cardsFromDataId(page, pageUrl) {
  if (!SITE.cardIdPath) return [];
  const out = []; const seen = new Set();
  const chunks = String(page).split(/<article|<div\b[^>]*class="[^"]*card[^"]*"/i);
  for (const chunk of chunks.slice(1, 80)) {
    const idM = /data-(?:anime-)?id\s*=\s*["'](\d+)["']/i.exec(chunk) || /\/anime\/(\d+)/.exec(chunk) || /"id"\s*:\s*(\d+)/.exec(chunk);
    if (!idM || seen.has(idM[1])) continue;
    const imgTag = (chunk.match(/<img\b[^>]*>/i) || [""])[0];
    const poster = attrOf(imgTag, "data-src") || attrOf(imgTag, "src");
    const title = attrOf(imgTag, "alt") || cleanText((chunk.match(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/i) || [])[1] || "");
    if (!title || title.length < 3) continue;
    seen.add(idM[1]);
    const url = SITE.base + SITE.cardIdPath.replace("{id}", idM[1]);
    out.push({ id: url, title: title, url: url, posterUrl: absUrl(poster, pageUrl) || null, type: SITE.type || "ANIME" });
  }
  return out;
}

// MovieBox : API du site (detail + subject/play), genres et saisons réels.
// Le site change de domaine (movieboxhd.net -> moviebox26.com) et redirige ; les
// API `wefeed-h5api-bff` répondent alors sur le domaine de la fiche.
function isMovieBox() { return /moviebox/i.test(SITE.base); }
function movieBoxApiBase(pageUrl) {
  try {
    const h = new URL(String(pageUrl)).host;
    if (/moviebox/i.test(h)) return "https://" + h;
  } catch (e) {}
  return SITE.base;
}
function movieBoxIds(pageUrl) {
  const brut = String(pageUrl);
  const slug = (brut.split("/play/")[1] || "").split(/[/?#]/)[0];
  const id = ((/[?&](?:amp;)?id=(\d+)/.exec(brut) || [])[1] || "");
  return { slug: slug, id: id };
}
// Le paramètre `id` est parfois perdu (lien recopié, redirection courte) : la
// fiche s'ouvre alors sans aucun serveur. On retrouve le subjectId par le
// moteur de recherche du site, en comparant le slug de la fiche.
async function movieBoxIdsComplets(pageUrl) {
  const ids = movieBoxIds(pageUrl);
  if (ids.id && ids.slug) return ids;
  const base = movieBoxApiBase(pageUrl);
  try {
    if (ids.slug) {
      const mots = ids.slug.replace(/-[A-Za-z0-9]{8,16}$/, "").replace(/-+/g, " ").trim();
      const html = await fetchPage(base + "/web/searchResult?keyword=" + encodeURIComponent(mots), pageUrl);
      const re = /href="([^"]*\/play\/[^"]*)"/g;
      let m;
      while ((m = re.exec(html || "")) !== null) {
        const url = m[1].replace(/&amp;/g, "&");
        const slug2 = (url.split("/play/")[1] || "").split(/[/?#]/)[0];
        const id2 = (/[?&]id=(\d+)/.exec(url) || [])[1] || "";
        if (id2 && slug2 === ids.slug) { ids.id = id2; return ids; }
      }
    }
    if (!ids.id) {
      const page = await fetchPage(pageUrl, pageUrl);
      const cands = [].concat.apply([], [String(page || "").match(/"subjectId"\s*:\s*"?(\d{8,})"?/g) || []])
        .map(function (x) { return (/(\d{8,})/.exec(x) || [])[1]; })
        .filter(Boolean);
      if (cands.length) ids.id = cands.sort(function (a, b) { return b.length - a.length; })[0];
    }
  } catch (e) {}
  return ids;
}
async function movieBoxLoad(pageUrl) {
  const ids = await movieBoxIdsComplets(pageUrl);
  if (!ids.id || !ids.slug) return null;
  const api = movieBoxApiBase(pageUrl) + "/wefeed-h5api-bff/detail?subjectId=" + ids.id +
    "&detailPath=" + encodeURIComponent(ids.slug);
    "&detailPath=" + encodeURIComponent(ids.slug);
  const data = (JSON.parse(await fetchPage(api, pageUrl)) || {}).data || {};
  const sub = data.subject || {};
  const poster = (sub.cover && sub.cover.url) || null;
  const seasonsRaw = ((data.resource || {}).seasons || []);
  let seasons = seasonsRaw.map(function (season) {
    const se = Number(season.se) || 1;
    const maxEp = Math.max(1, Number(season.maxEp) || 1);
    const episodes = [];
    for (let ep = 1; ep <= maxEp; ep++) {
      episodes.push({ id: pageUrl + "#s" + se + "e" + ep, number: ep, season: se,
        title: "Épisode " + ep, thumbnailUrl: poster, durationMs: null,
        data: hexEncode(JSON.stringify({ url: pageUrl, se: se, ep: ep })) });
    }
    return { number: se, name: "Saison " + se, episodes: episodes };
  });
  if (!seasons.length) {
    seasons = [{ number: 1, name: "Vidéo", episodes: [{ id: pageUrl, number: 1, season: 1,
      title: sub.title || SITE.name, thumbnailUrl: poster,
      durationMs: sub.duration ? sub.duration * 1000 : null,
      data: hexEncode(JSON.stringify({ url: pageUrl, se: 0, ep: 0 })) }] }];
  }
  return { id: pageUrl, url: pageUrl, title: sub.title || SITE.name,
    synopsis: sub.description || "", posterUrl: poster, bannerUrl: poster,
    type: sub.subjectType === 2 ? "SERIES" : "MOVIE",
    genres: String(sub.genre || "").split(",").map(function (g) { return g.trim(); }).filter(Boolean),
    durationMin: sub.duration ? Math.round(sub.duration / 60) : null,
    seasons: seasons };
}
async function movieBoxLinks(pageUrl, info) {
  const ids = movieBoxIds(pageUrl);
  if (!ids.id || !ids.slug) return [];
  const se = info && info.se != null ? info.se : 0;
  const ep = info && info.ep != null ? info.ep : 0;
  let data = {};
  // Films : se=0/ep=0 ; séries : saison/épisode réels. Essayer les deux.
  for (const pair of [[se, ep], [0, 0], [1, 1]]) {
    const api = SITE.base + "/wefeed-h5api-bff/subject/play?subjectId=" + ids.id +
      "&se=" + pair[0] + "&ep=" + pair[1] + "&detailPath=" + encodeURIComponent(ids.slug) +
      "&streamSignType=1&supportCodecs%5Bh264%5D=1&supportCodecs%5Bhevc%5D=2";
    data = (JSON.parse(await fetchPage(api, pageUrl)) || {}).data || {};
    if ((data.streams || []).length || (data.hls || []).length) break;
  }
  const out = [];
  for (const stream of (data.streams || []).concat(data.hls || [])) {
    if (!stream.url || stream.vipLocked) continue;
    const res = String(stream.resolutions || "").split(",")[0];
    out.push(linkObject(stream.url, res ? res + "p" : stream.url, pageUrl));
  }
  return out;
}


/* Titres de fiche pollués par le nom du site.
 *
 * Mesuré : 108 fiches sur 502 affichaient un titre sans rapport avec la
 * carte du catalogue, presque toujours à cause d'un suffixe de gabarit
 * (« | Anime-Sama - Streaming », « - Watch free Hentai », « | VoirAnime »).
 * On retire ces segments de fin, jamais le titre lui-même.
 */
function cleanDisplayTitle(raw, fallback) {
  let t = cleanText(raw || "");
  if (!t) return cleanText(fallback || "");
  const flat = function (x) { return String(x || "").toLowerCase().replace(/[^a-z0-9]+/g, ""); };
  const site = flat(SITE.name);
  const siteHost = flat((SITE.base || "").replace(/^https?:\/\//, "").split(".")[0]);
  const generic = /(streaming|regarder|voir |watch|en ligne|online|gratuit|free|full hd|sous-titre|subbed|dubbed|vf |vostfr|telecharger|download|episode guide|site officiel)/i;
  for (let i = 0; i < 4; i++) {
    // Séparateurs usuels des gabarits, avec espaces : « … | Site »,
    // « … - Watch free HD ». La partie gauche est gourmande (dernier séparateur).
    const m = /^(.*)\s+(?:[|–—·]|-|::)\s+(.{2,70})$/.exec(t);
    if (!m) break;
    const head = m[1].trim();
    const tail = m[2].trim();
    if (!head || head.length < 2) break;
    const tailLc = tail.toLowerCase();
    const tailFlat = flat(tail);
    const ownBrand = (site && site.length >= 4 && tailFlat.indexOf(site) >= 0) ||
      (siteHost && siteHost.length >= 4 && tailFlat.indexOf(siteHost) >= 0);
    if (ownBrand || generic.test(tail)) {
      t = head;
      continue;
    }
    break;
  }
  return t || cleanText(fallback || "");
}

// Fiche « collection » : une actrice, un studio, une chaîne. Ses vidéos sont
// les épisodes ; chaque épisode suit ensuite le chemin normal des liens.
async function collectionMedia(pageUrl, decl) {
  const body = await fetchPage(pageUrl, SITE.base + "/");
  const cartes = parseCards(body, pageUrl);
  const episodes = [];
  const vus = new Set();
  for (const it of cartes) {
    if (!it || !it.url || vus.has(it.url)) continue;
    vus.add(it.url);
    const ep = makeEpisode(it.url, episodes.length + 1, String(it.title || decl.title), it.posterUrl, null);
    if (ep) episodes.push(ep);
  }
  if (!episodes.length) {
    episodes.push({ id: pageUrl, number: 1, season: 1, title: decl.title,
      thumbnailUrl: null, durationMs: null,
      data: hexEncode(JSON.stringify({ url: pageUrl })) });
  }
  const h1 = cleanText((body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "");
  const titre = h1 || cleanText((body.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "") || decl.title;
  const premiere = episodes.find(function (e) { return e.thumbnailUrl; });
  return {
    id: pageUrl, url: pageUrl, title: titre, synopsis: decl.title + " · " + episodes.length + " vidéos",
    posterUrl: premiere ? premiere.thumbnailUrl : null, bannerUrl: premiere ? premiere.thumbnailUrl : null,
    type: SITE.type || "MOVIE", genres: [decl.title], durationMin: null,
    seasons: [{ number: 1, name: decl.title, episodes: episodes }],
  };
}

async function load(url) {
  const pageUrl = absUrl(url);
  if (SITE.m3uUrl) {
    const m = /\/channel\/(\d+)/.exec(pageUrl);
    const entries = await m3uEntries();
    const e = m ? entries[Number(m[1])] : null;
    if (!e) return null;
    return {
      id: "m3u-" + e.index, url: pageUrl, title: e.title,
      synopsis: e.group, posterUrl: e.logo, bannerUrl: e.logo,
      type: "MOVIE", genres: [e.group], durationMin: null,
      seasons: [{ number: 1, name: "Direct", episodes: [{
        id: "m3u-" + e.index, number: 1, season: 1, title: e.title,
        thumbnailUrl: e.logo, durationMs: null,
        data: hexEncode(JSON.stringify({ url: e.url, m3u: true })),
      }] }],
    };
  }
  const indexItem = collectionParUrl(pageUrl);
  if (indexItem) return collectionMedia(pageUrl, indexItem);
  if (SITE.api === "redgifs" && pageUrl.indexOf("/watch/") >= 0) {
    const id = pageUrl.split("/watch/")[1].split(/[/?#]/)[0].toLowerCase();
    const data = await redgifsApi("/gifs/" + encodeURIComponent(id));
    const gif = (data && data.gif) || {};
    const item = redgifsItem(gif) || { title: id, posterUrl: null };
    return {
      id: id,
      url: pageUrl,
      title: item.title,
      synopsis: cleanText(gif.description || ""),
      posterUrl: item.posterUrl,
      bannerUrl: item.posterUrl,
      type: "MOVIE",
      genres: Array.isArray(gif.tags) ? gif.tags.slice(0, 8) : [],
      durationMin: gif.duration ? Math.max(1, Math.round(gif.duration / 60)) : null,
      seasons: [{
        number: 1,
        name: "Vidéo",
        episodes: [{
          id: id,
          number: 1,
          season: 1,
          title: item.title,
          thumbnailUrl: item.posterUrl,
          durationMs: gif.duration ? gif.duration * 1000 : null,
          data: hexEncode(JSON.stringify({ url: pageUrl })),
        }],
      }],
    };
  }
  if (!pageUrl) return null;
  if (isMovieBox()) {
    try { const detail = await movieBoxLoad(pageUrl); if (detail) return detail; }
    catch (e) { log("moviebox detail : " + e); }
  }
  let body = "";
  try {
    body = await fetchPage(pageUrl, SITE.base + "/");
  } catch (e) {
    if (isChallenge(e)) throw e;
    log("fiche indisponible : " + e);
    return null;
  }

  const h1 = (body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "";
  const titleTag = (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "";
  const title = cleanDisplayTitle(
    metaContent(body, "og:title") || cleanText(h1) || cleanText(titleTag),
    SITE.name
  ) || SITE.name;
  const poster =
    absUrl(metaContent(body, "og:image") || metaContent(body, "twitter:image")) ||
    null;
  const synopsis =
    metaContent(body, "og:description") || metaContent(body, "description");

  const genres = [];
  const tagRe = /<a\b[^>]+href="[^"]*(?:\/(?:tag|tags|category|categories|genre|genres)\/|[?&]genre=)[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
  let tm;
  while ((tm = tagRe.exec(body)) !== null && genres.length < 8) {
    const g = cleanText(tm[1]);
    if (g && g.length >= 2 && g.length <= 40 && genres.indexOf(g) < 0) {
      genres.push(g);
    }
  }

  // Genres dans le JSON embarqué (MovieBox et SPA similaires).
  const genreJson = /"(?:genre|genres|category|categories)"\s*:\s*(?:"([^"]{2,80})"|\[([^\]]{2,200})\])/gi;
  let gm;
  while ((gm = genreJson.exec(body)) !== null && genres.length < 8) {
    const raw = gm[1] || (gm[2] || "").replace(/"/g, "");
    for (const part of raw.split(/[,/|]/)) {
      const g = cleanText(part);
      if (g && g.length >= 2 && g.length <= 40 && !/^\d+$/.test(g) && genres.indexOf(g) < 0) genres.push(g);
      if (genres.length >= 8) break;
    }
  }
  if (!genres.length) {
    const known = "Action|Adventure|Animation|Comedy|Crime|Documentary|Drama|Family|Fantasy|History|Horror|Music|Mystery|Romance|Sci-Fi|Thriller|War|Western|Anime";
    const listRe = new RegExp('"((?:' + known + ')(?:,(?:' + known + '))*)"', "i");
    const lm = listRe.exec(body);
    if (lm) for (const g of lm[1].split(",")) if (genres.indexOf(g) < 0) genres.push(g);
  }
  const durationText =
    metaContent(body, "video:duration") ||
    ((body.match(/itemprop="duration"[^>]+content="([^"]+)"/i) || [])[1] || "");
  let durationMin = null;
  const iso = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/i.exec(durationText);
  if (iso && (iso[1] || iso[2] || iso[3])) {
    durationMin = Math.round(
      (Number(iso[1] || 0) * 3600 + Number(iso[2] || 0) * 60 + Number(iso[3] || 0)) / 60
    );
  } else if (/^\d+$/.test(durationText)) {
    durationMin = Math.round(Number(durationText) / 60);
  }

  return tagAudioLangs({
    id: pageUrl,
    url: pageUrl,
    title: title,
    synopsis: synopsis || "",
    posterUrl: poster,
    bannerUrl: poster,
    type: SITE.type || "MOVIE",
    genres: genres,
    durationMin: durationMin,
    seasons: await buildSeasons(body, pageUrl, title, poster, durationMin),
  });
}

// ---------------------------------------------------------------------
// Liens de lecture
// ---------------------------------------------------------------------

// Lecteurs qui posent une balise factice (« /player.mp4 », « /video.m3u8 »)
// pour tester le support navigateur : ce n'est pas un flux, et elle polluait
// la liste des serveurs (Javx : « javx.cc/player.mp4 »).
function isPlaceholderStream(url, embed) {
  // Uniquement « /player.mp4 » à la racine, sur l'hôte du lecteur : une balise
  // factice posée pour tester le navigateur. Les vrais CDN servent volontiers
  // « /video.mp4 » : ne pas les toucher.
  if (!/^https?:\/\/[^/]+\/player\.(?:mp4|m3u8)(?:\?|#|$)/i.test(String(url || ""))) return false;
  let a = "", b = "";
  try { a = (analyserUrl(url) || {}).host; } catch (e) { return false; }
  try { b = (analyserUrl(embed || url) || {}).host || ""; } catch (e) {}
  return !b || a === b;
}

function directLinksFrom(page, pageUrl) {
  const unescaped = String(page || "")
    .replace(/\\\//g, "/")
    .replace(/\\u0026/g, "&")
    .replace(/\\u002[fF]/g, "/")
    .replace(/&amp;/g, "&");
  const found = [];
  const seen = new Set();

  function add(raw) {
    const url = absUrl(String(raw || "").replace(/["'<>\\ ]+$/, ""), pageUrl);
    if (!url || seen.has(url)) return;
    if (!/\.(m3u8|mp4|webm)(\?|#|$)/i.test(url)) return;
    // Faux positif coûteux : les manifestes d'application web (`/manifest.webm`,
    // `.webmanifest`) passaient pour un flux vidéo. Mesuré sur MangaKawaii :
    // l'extension était déclarée OK avec « 1 flux » qui était le manifeste PWA
    // du site de scans. Aucune vidéo ne se lit là-dedans.
    if (/(^|\/)(manifest|site|app)\.(webm|webmanifest|json)(\?|#|$)/i.test(url)) return;
    if (/\.webmanifest(\?|#|$)/i.test(url)) return;
    if (/preview|trailer|thumb|sprite|storyboard/i.test(url)) return;
    if (isPlaceholderStream(url, pageUrl)) return;
    seen.add(url);
    found.push(url);
  }

  let m;
  const mediaRe = /(?:https?:)?\/\/[^\s"'<>\\]+?\.(?:m3u8|mp4|webm)(?:\?[^\s"'<>\\]*)?/gi;
  while ((m = mediaRe.exec(unescaped)) !== null) add(m[0]);

  const sourceRe = /<(?:video|source)\b[^>]+src\s*=\s*["']([^"']+)["']/gi;
  while ((m = sourceRe.exec(unescaped)) !== null) add(m[1]);

  const jsonRe = /"(?:contentUrl|file|src|url|hls|stream)"\s*:\s*"([^"]+\.(?:m3u8|mp4|webm)[^"]*)"/gi;
  while ((m = jsonRe.exec(unescaped)) !== null) add(m[1]);

  const relRe = /(?:src|file|url|hls)\s*:\s*["']([^"']+\.(?:m3u8|mp4|webm)[^"']*)["']/gi;
  while ((m = relRe.exec(unescaped)) !== null) add(m[1]);

  // Attribut d'élément portant un flux en **chemin relatif** : `<div id="video-player"
  // data-src="/hls/<id>/master.m3u8">` (mesuré sur xchina). Les motifs
  // précédents exigeaient une URL absolue (`//`) ou une clé JSON suivie de
  // deux-points : ce flux n'était jamais vu, alors qu'il est écrit en clair.
  const attrFluxRe = /(?:data-[a-z0-9-]*(?:src|url|video|file|hls|stream)[a-z0-9-]*|src|href)\s*=\s*["']([^"']+\.(?:m3u8|mp4|webm)(?:\?[^"']*)?)["']/gi;
  while ((m = attrFluxRe.exec(unescaped)) !== null) add(m[1]);

  found.sort(function (a, b) {
    const ah = /\.m3u8/i.test(a) ? 1 : 0;
    const bh = /\.m3u8/i.test(b) ? 1 : 0;
    if (ah !== bh) return bh - ah;
    const aq = parseInt((a.match(/(\d{3,4})p/i) || [])[1] || "0", 10);
    const bq = parseInt((b.match(/(\d{3,4})p/i) || [])[1] || "0", 10);
    return bq - aq;
  });

  return found.slice(0, 12).map(function (url) {
    const q = qualityOf(url);
    return {
      url: url,
      streamType: /\.m3u8/i.test(url) ? "HLS" : "MP4",
      quality: q,
      server: SITE.name + (q !== "UNKNOWN" ? " " + q.replace("Q", "") + "p" : ""),
      headers: linkHeaders(url, pageUrl),
      subtitles: [],
      audioLang: "VO",
    };
  });
}

/* Fiche de série sans aucun lecteur : le site met les players sur la page
 * de l'épisode. On suit une seule fois le premier lien d'épisode plausible,
 * sinon une fiche de série ressort toujours a 0 flux. */
function firstEpisodeHref(page, pageUrl) {
  const re = /<a\b[^>]+href\s*=\s*["']([^"']+)["']/gi;
  let m;
  let fallback = "";
  let host = "";
  try { host = (analyserUrl(pageUrl) || {}).host || ""; } catch (e) {}
  while ((m = re.exec(page)) !== null) {
    const href = absUrl(m[1], pageUrl);
    if (!href || href === pageUrl) continue;
    try { if (((analyserUrl(href) || {}).host || "") !== host) continue; } catch (e) { continue; }
    if (!/(episode|ep-\d|\/e\/|saison-\d|vostfr|vf\b|watch|lecteur|player)/i.test(href)) continue;
    if (/(episode[-_\/ ]?0?1\b|-(?:0?1)-vostfr|saison-0?1|ep=0?1\b|episode=0?1\b)/i.test(href)) return href;
    if (!fallback) fallback = href;
  }
  return fallback;
}

/* Lecteur « somosmovies-player » (smp) des sites WordPress francais.
 * La fiche ne contient aucun iframe : un bloc data-smp porte l'endpoint
 * REST qui rend le flux (et le serveur actif). Sans ce traitement, tous
 * ces sites ressortent avec 0 flux alors que le lecteur existe. */
function decodeHtmlAttr(value) {
  return String(value || "")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function smpPlayerLinks(page, pageUrl) {
  const m = /data-smp\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(String(page || ""));
  if (!m) return [];
  let cfg;
  try {
    cfg = JSON.parse(decodeHtmlAttr(m[1] || m[2]));
  } catch (e) {
    return [];
  }
  if (!cfg || !cfg.rest) return [];
  const params = cfg.params || {};
  const query = Object.keys(params)
    .map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(String(params[k]));
    })
    .join("&");
  const endpoint = cfg.rest + (cfg.rest.indexOf("?") >= 0 ? "&" : "?") + query;
  let data;
  try {
    const raw = await fetchPage(endpoint, pageUrl);
    data = JSON.parse(raw);
  } catch (e) {
    log("smp : endpoint injoignable (" + e + ")");
    return [];
  }
  if (!data || !data.ok) return [];
  const out = [];
  const seen = new Set();
  const push = function (url, label, referer) {
    if (!url || seen.has(url)) return;
    seen.add(url);
    const link = linkObject(url, null, referer);
    if (label) link.server = label;
    if (data.lang) link.audioLang = String(data.lang).indexOf("VOST") >= 0 ? "VOSTFR" : "VF";
    out.push(link);
  };
  // `play` est le flux proxifie du site ; le parametre `u` contient l'URL
  // reelle du HLS, jouable directement et sans cookie.
  let direct = "";
  let referer = SITE.base + "/";
  try {
    const playUrl = analyserUrl(String(data.play || ""));
    direct = (playUrl && playUrl.param("u")) || "";
    referer = (playUrl && playUrl.param("r")) || referer;
  } catch (e) {}
  const label = SITE.name + " " + String(data.host || "").trim();
  push(direct, label.trim(), referer);
  push(data.play, label.trim() + " (proxy)", referer);
  const servers = Array.isArray(data.servers) ? data.servers.length : 0;
  if (servers > 1) log("smp : " + servers + " serveurs annonces, serveur actif " + data.host);
  return out;
}

function embedUrlsFrom(page, pageUrl) {
  const out = [];
  const seen = new Set();
  let m;
  const iframeRe = /<iframe\b[^>]+(?:src|data-src)\s*=\s*["']([^"']+)["']/gi;
  while ((m = iframeRe.exec(page)) !== null) {
    // `about:blank` résolu contre la page donnait « …/ep-1/about:blank », une
    // fausse adresse qui passait le filtre et partait au pack.
    if (/^(about:|javascript:|#|data:)/i.test(String(m[1]).trim())) continue;
    // `&#038;` est un `&` : fyptt l'écrit ainsi dans son iframe, et l'adresse
    // partait au pack avec l'entité brute.
    const brut = String(m[1]).replace(/&#0?38;/g, "&").replace(/&#x26;/gi, "&").replace(/&amp;/g, "&");
    const url = absUrl(brut, pageUrl);
    if (!url || seen.has(url)) continue;
    if (/recaptcha|google|facebook|twitter|instagram|ads|doubleclick|popads|exoclick|mayzaent|pemsrv|magsrv|mnaspm|greentrafsa/i.test(url)) continue;
    // Le test d'extension porte sur le CHEMIN, pas sur la requête : fyptt
    // publie `…/fypttjwstrhls.php?fileid=…&poster=….webp`, dont la requête finit
    // par « .webp ». Le test sur l'URL entière rejetait donc le lecteur comme
    // une image, et la fiche annonçait « aucun serveur ».
    const cheminIframe = url.split(/[?#]/)[0];
    if (/\.(jpg|jpeg|png|webp|gif|svg)$/i.test(cheminIframe)) continue;
    // Un MP4/HLS est déjà un flux : ce n'est pas un lecteur à résoudre.
    // L'envoyer au pack extracteurs ne rendait aucun lien et retardait les autres.
    if (/\.(mp4|webm|m3u8|mpd)$/i.test(cheminIframe)) continue;
    if (false) {
      continue;
    }
    seen.add(url);
    out.push(url);
  }
  const dataRe = /data-(?:embed|video|src|player)\s*=\s*["']((?:https?:)?\/\/[^"']+)["']/gi;
  while ((m = dataRe.exec(page)) !== null) {
    const url = absUrl(m[1], pageUrl);
    if (url && !seen.has(url) && !/\.(js|css)(\?|#|$)/i.test(url)) {
      seen.add(url);
      out.push(url);
    }
  }
  const onclickRe = /onclick\s*=\s*["'][^"']*?\(\s*['"](https?:\/\/[^'"]+)['"]/gi;
  while ((m = onclickRe.exec(page)) !== null) {
    const url = absUrl(m[1], pageUrl);
    if (url && !seen.has(url) && !/\.(jpg|jpeg|png|webp|gif|svg)(\?|#|$)/i.test(url)) {
      seen.add(url);
      out.push(url);
    }
  }
  const jsSrcRe = /(?:\.src|src)\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
  while ((m = jsSrcRe.exec(page)) !== null) {
    const url = absUrl(m[1], pageUrl);
    if (url && !seen.has(url) && /\/(e|embed|player|watch)\//i.test(url) &&
        !/\.(jpg|jpeg|png|webp|gif|svg|js|css)(\?|#|$)/i.test(url)) {
      seen.add(url); out.push(url);
    }
  }
  out.sort(function (a, b) {
    const score = function (u) { return /\/(player|embed|watch|e)\//i.test(u) ? 0 : 1; };
    return score(a) - score(b);
  });
  return out.slice(0, 12);
}

// ---------------------------------------------------------------------
// Extracteurs de flux spécifiques, d'après les motifs observés sur les
// sites réels et la configuration de leurs lecteurs.
// ---------------------------------------------------------------------

// CDN qui refusent tout Referer étranger : envoyer celui du site fait répondre
// 403 `text/plain` (mesuré sur video.twimg.com : 200 sans Referer, 403 avec).
// Le moteur posait Referer et Origin sur *tous* les liens : ces sources
// paraissaient mortes alors que le flux était bon.
const HOSTS_SANS_REFERER = /(^|\.)(twimg\.com|cdninstagram\.com|fbcdn\.net|licdn\.com)$/i;

function refererUtile(url) {
  try {
    const u = analyserUrl(url) || {};
    const h = u.hostname || "";
    // CDN « KVS » (aflamk1, tubepornclassic et leurs clones) : la route
    // `/get_file/…` finit sur `remote_control.php`, qui répond 403 si un
    // Referer l'accompagne et 206 video/mp4 si la requête est nue. Mesuré
    // trois fois le 2026-12-29, avec et sans Origin.
    if (/\/(get_file|remote_control\.php)/i.test(String(u.pathname || ""))) return false;
    if (HOSTS_SANS_REFERER.test(h)) return false;
    for (const host of SITE.noRefererHosts || []) {
      if (h === host || h.endsWith("." + host)) return false;
    }
    return true;
  } catch (e) {
    return true;
  }
}

function linkHeaders(url, referer) {
  if (!refererUtile(url)) return {};
  return entetesSurs({ Referer: referer || SITE.base + "/", Origin: SITE.base });
}

// Garde-fou d'URL de flux.
// Deux sources fabriquaient des adresses difformes en concaténant leur base et
// un nom de fichier : `https://www.mp4` (animeav1) et `http://:2082/plays/…`
// (ma-playlist-tv). Le moteur les rendait telles quelles : l'écran de lecture
// échouait sans message, et la source comptait comme « un lien trouvé ».
// On nettoie, on journalise, et on écarte. La liste est volontairement étroite :
// beaucoup de flux valides n'ont aucune extension dans leur chemin
// (`/get_file/…`, `/vid/6603/720`, `streamtape.com/get_video?id=…`).
/** Chemins qui ne portent jamais le film : bannières et pré-rolls des CDN. */
const CHEMIN_PUB = /\/(ads?|adv|advert\w*|promos?|banners?|prerolls?|pre-rolls?)\//i;

const HOTE_FAUX_TLD = /\.(mp4|m3u8|webm|mkv|mpd|ts|mp3|mp4|avi|flv|mov|m4v)$/i;

function urlFluxPropre(url) {
  let s = String(url == null ? "" : url).trim();
  // §abyss : `esabyss://abyss/<charge>` n'est pas une URL HTTP mais une charge
  // que seule l'application sait lire (voir lienAbyss plus bas). Le filtre
  // « doit commencer par http » la rejetait comme difforme, et la fiche
  // s'ouvrait sans aucun serveur alors que le flux existait.
  if (/^esabyss:\/\/abyss\/[A-Za-z0-9_-]+$/i.test(s)) return s;
  // Restes de HTML collés au lien (streamtape : `…&token=xxx</div>`).
  const cut = s.search(/[<>"'`\s]/);
  if (cut >= 0) s = s.slice(0, cut);
  s = s.replace(/[\u0000-\u001f]/g, "");
  if (!/^https?:\/\//i.test(s)) return "";
  const u = analyserUrl(s);
  if (!u || !u.hostname) return "";
  // Le nom de fichier a atterri dans l'hôte : `https://www.mp4`, `passport.webm`.
  if (HOTE_FAUX_TLD.test(u.hostname)) return "";
  // Hôte sans point = adresse tronquée (on garde IP et localhost).
  const ip = /^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname);
  if (u.hostname.indexOf(".") < 0 && !ip && u.hostname !== "localhost") return "";
  // Origine nue : aucune page ne sert un flux à la racine du site.
  if (u.pathname === "/" && !u.search) return "";
  return s;
}

/* Deux adresses qui ne diffèrent QUE par leur signature désignent le même
 * fichier. Mesuré sur Anime-Sama / SendVid : le site sert le même MP4 deux fois
 * avec `validfrom`/`validto`/`hash` décalés d'une seconde, et l'application
 * affichait deux serveurs identiques. On garde donc les paramètres qui portent
 * un sens (qualité, piste, langue) et on écarte ceux qui ne font qu'autoriser.
 */
/* Paramètres qui ne changent QUE l'autorisation, jamais le fichier. `utc` et
 * `cdn` ont été ajoutés après mesure : EroticTube publie le même fichier deux
 * fois avec deux jetons `?utc=…&e=…`, ce qui affichait « deux serveurs
 * EroticTube 360p » là où il n'y a qu'un fichier de 204 867 ko. */
const PARAMS_AUTORISATION = /^(?:t|ts|token|tok|sig|sig2|signature|hash|h|exp|expire|expires|e|s|sp|st|auth|apikey|api_key|key|policy|signature|key-pair-id|validfrom|validto|hdnts|hdntl|hdnea|asn|srv|i|p|ref|rnd|rand|_|cb|utc|cdn|md5|md5sig|secure|st|hash2)$/i;

function cleMedia(url) {
  if (/^esabyss:\/\//i.test(String(url || ""))) return String(url);
  const u = analyserUrl(url);
  if (!u) return String(url || "");
  const gardes = [];
  const requete = String(u.search || "").replace(/^\?/, "");
  if (requete) {
    for (const morceau of requete.split("&")) {
      if (!morceau) continue;
      const nom = morceau.split("=")[0];
      if (PARAMS_AUTORISATION.test(decodeURIComponent(nom))) continue;
      gardes.push(morceau);
    }
  }
  gardes.sort();
  return (u.host || "") + (u.pathname || "") + (gardes.length ? "?" + gardes.join("&") : "");
}

function nettoyerLiens(links) {
  const out = [];
  const seen = new Set();
  for (const link of links || []) {
    if (!link) continue;
    const propre = urlFluxPropre(link.url);
    if (!propre) {
      log("URL de flux rejetée (difforme) : " + String(link.url).slice(0, 120));
      continue;
    }
    const cle = cleMedia(propre);
    if (seen.has(cle)) continue;
    seen.add(cle);
    const base = propre === link.url ? link : Object.assign({}, link, { url: propre });
    // Étiquetage de langue au dernier moment, quand le serveur ou l'URL dit
    // quelque chose. Une langue déjà posée (VFQ, VOSTFR…) n'est pas touchée.
    if (!base.audioLang || base.audioLang === "VO") {
      const deduit = audioLangDuLien(base);
      if (deduit) base.audioLang = deduit;
    }
    out.push(base);
  }
  return out;
}

/* TAILLE D'UN FICHIER DIRECT — le seul moyen de repérer un extrait.
 *
 * Signalé par l'utilisateur : « 5 Mo, c'est la taille de l'épisode quand j'ai
 * voulu télécharger ». Il avait raison : la sonde ne regardait que le type MIME
 * et comptait donc comme « flux vérifié » un `video/mp4` de 36 789 octets —
 * mesuré sur Anime-Sama / SendVid, où le fichier est une vidéo de
 * démonstration. Beaucoup de sites pour adultes publient de même un
 * `preview.mp4` de quelques centaines de kilo-octets à côté du vrai flux HLS.
 *
 * On demande la taille SANS télécharger : `Range: bytes=0-0` renvoie
 * `Content-Range: bytes 0-0/<total>`. Coût borné : une requête par lien direct,
 * et seulement quand la liste est courte.
 */
const TAILLE_MIN_FICHIER = 900000;

async function sonderFichier(url, entetesLien) {
  if (typeof http === "undefined" || typeof http.getFull !== "function") return { taille: null, code: 0 };
  try {
    // CORRECTIF (passe BW) — `headersFor()` rend un OBJET, pas une chaîne
    // JSON : `JSON.parse(headersFor(url))` levait donc une SyntaxError, attrapée
    // par le `catch` du dessous. Résultat : `tailleFichier` rendait toujours
    // `null`, aucun extrait n'était jamais écarté, et un MP4 de 36 789 octets
    // (SendVid sur Anime-Sama) passait pour un serveur valide — l'utilisateur
    // lisait « 0 Mo ». La sonde n'a jamais tourné jusqu'ici : on ne parse plus.
    // CORRECTIF (passe BW/2) — le Referer de la sonde était l'URL du fichier
    // elle-même : les CDN protégés contre le hotlinking répondaient 404 ou 403,
    // et la sonde déclarait « lien mort » un fichier parfaitement lisible.
    // Mesuré sur dirtyship (`cdn11.dirtyship.net`, 404 avec Referer=soi-même)
    // et doeda (`s1.jetplayer.net`, 403) : les deux sources perdaient TOUS
    // leurs liens. On envoie le Referer du lien, sinon celui du site.
    const entetes = Object.assign(
      headersFor(SITE.base + "/"),
      entetesLien || {},
      { Range: "bytes=0-0", Accept: "*/*" }
    );
    const raw = await http.getFull(url, JSON.stringify(entetes));
    let res = null;
    try { res = JSON.parse(raw); } catch (e) { return { taille: null, code: 0 }; }
    if (!res || typeof res !== "object") return { taille: null, code: 0 };
    const code = Number(res.code) || 0;
    // Seul un 200 (fichier entier) ou un 206 (tranche) porte une taille.
    // Une page d'erreur, elle, annonce « 9 octets » : mesuré sur freeporno, où
    // un 403 « Forbidden » faisait passer trois liens valides pour des extraits.
    if (code !== 200 && code !== 206) return { taille: null, code: code };
    const h = res.headers || {};
    const lire = function (nom) {
      for (const cle in h) {
        if (String(cle).toLowerCase() === nom) return h[cle];
      }
      return "";
    };
    const mime = String(lire("content-type") || "").toLowerCase();
    const plage = /\/(\d+)\s*$/.exec(String(lire("content-range") || ""));
    if (plage) return { taille: Number(plage[1]), code: code, mime: mime };

    // Un 206 sans `Content-Range` ne dit RIEN de la taille du fichier :
    // `Content-Length` ne compte alors que le morceau renvoyé. Mesuré sur
    // doeda : « 1 ko » annoncé pour un épisode entier.
    if (code === 206) return { taille: null, code: code, mime: mime };

    const longueur = Number(lire("content-length"));
    if (longueur > 0) return { taille: longueur, code: code, mime: mime };
    return { taille: null, code: code, mime: mime };
  } catch (e) {
    return { taille: null, code: 0 };
  }
}

async function tailleFichier(url) {
  return (await sonderFichier(url)).taille;
}

function estFichierDirect(url) {
  const u = analyserUrl(url);
  if (!u) return false;
  return /\.(?:mp4|m4v|webm|mkv|mov)$/i.test(u.pathname || "");
}

/* Écarte les extraits et met les vrais flux HLS devant. Un HLS n'est pas
 * mesurable ainsi (une playlist fait 1 ko) : il n'est jamais écarté. */
const HOTES_EXEMPLE = /(?:^|\.)(?:zencdn\.net|test-videos\.co\.uk|sample-videos\.com|w3schools\.com|commondatastorage\.googleapis\.com)$/i;

/* Chemins qui ne contiennent JAMAIS un épisode : ce sont les boucles d'aperçu
 * des CMS de sites vidéo. Relevé sur drtuber / iceporn / hd21 (même moteur,
 * `player-v3`) : la page publie des dizaines d'adresses
 * `/media/videos/tmb/<id>/<id>.mp4` — « tmb » pour *thumbnail* — qui pèsent
 * 130 à 260 ko et durent trois secondes. C'est exactement le fichier de
 * quelques mégaoctets que l'utilisateur retrouvait après un téléchargement. */
const CHEMIN_APERCU = /(?:^|\/)(?:tmb|thumbs?|previews?|samples?|trailers?|teasers?)(?:\/|$)|(?:[._-])(?:preview|trailer|sample|teaser)[._-]/i;

/* Boucles d'aperçu nommées par leur RÉSOLUTION. Mesuré sur EroticTube : la
 * fiche publie le vrai flux (`/02/video01/…/1769668996.mp4`, 204 867 ko) et,
 * à côté, onze extraits `/…/vp/235/p320-180.mp4` de 229 à 1 012 ko. Ils
 * portent tous le même libellé « 360p » que le vrai flux : l'écran des serveurs
 * affichait donc douze fois « EroticTube 360p », dont onze extraits de trois
 * secondes. Tous les fichiers `/vp/<n>/p<largeur>-<hauteur>.mp4` observés sont
 * des extraits ; le vrai flux, lui, n'est jamais rangé sous `/vp/`. */
const CHEMIN_APERCU_RESOLUTION = /\/vp\/\d+\/p\d{2,4}-\d{2,4}\.(?:mp4|webm|m4v)(?:$|\?)/i;

/* CDN PUBLICITAIRES. Relevé sur jizzbunker / underhentai / xmoviesforyou : la
 * page publie `ht-cdn2.adtng.com/a7/creatives/…/1209106_video.mp4`, c'est-à-dire
 * une vidéo de publicité, pas le contenu du site — 471 à 598 ko, comptée comme
 * un flux. Aucun de ces hôtes ne sert jamais un épisode. */
const HOTES_PUB = /(?:^|\.)(?:adtng\.com|exoclick\.com|exosrv\.com|trafficjunky\.net|trafficjunky\.com|juicyads\.com|adsterra\.com|tsyndicate\.com|adnium\.com|popads\.net|realsrv\.com|doublepimp\.com)$/i;

async function ecarterExtraits(links) {
  const liste = Array.isArray(links) ? links : [];

  // La sonde tourne désormais TOUJOURS, sur seize fichiers au plus : la borne
  // d'avant (`liste.length > 6`) la désactivait justement sur les fiches qui
  // empilaient quinze liens — celles où un lien mort et onze extraits se
  // cachaient. Coût borné : huit requêtes `Range: bytes=0-0` en parallèle.
  const MAX_SONDES = 16;
  const aTester = liste.filter(function (l) {
    return l && l.url && estFichierDirect(l.url) && (l.streamType || "") !== "HLS" &&
      !/^esabyss:\/\//i.test(l.url);
  }).slice(0, MAX_SONDES);
  const sondes = {};
  await Promise.all(
    aTester.map(async function (l) {
      sondes[l.url] = await sonderFichier(l.url, l.headers);
    })
  );
  let garde = [];
  for (const l of liste) {
    const u = analyserUrl(l && l.url);
    if (u && HOTES_EXEMPLE.test(u.hostname || "")) {
      log("extrait écarté (vidéo d'exemple hébergée chez " + u.hostname + ") : " + String(l.url).slice(0, 80));
      continue;
    }
    if (u && HOTES_PUB.test(u.hostname || "")) {
      log("vidéo publicitaire écartée (" + u.hostname + ") : " + String(l.url).slice(0, 80));
      continue;
    }
    // Bandeau publicitaire servi par le CDN de la source (xmoviesforyou :
    // xmoviescdn.online/ads/stripchat-preroll-christmas.mp4). Il passait toutes
    // les autres gardes et se retrouvait en tête de liste.
    if (u && CHEMIN_PUB.test(u.pathname || "")) {
      log("vidéo publicitaire écartée (chemin " + u.pathname + ") : " + String(l.url).slice(0, 80));
      continue;
    }
    if (u && CHEMIN_APERCU_RESOLUTION.test(u.pathname || "")) {
      log("extrait écarté (boucle d'aperçu par résolution) : " + String(l.url).slice(0, 90));
      continue;
    }
    if (u && CHEMIN_APERCU.test(u.pathname || "")) {
      log("aperçu écarté (boucle de trois secondes, pas un épisode) : " + String(l.url).slice(0, 90));
      continue;
    }
    const sonde = sondes[l.url];
    const t = sonde ? sonde.taille : null;
    // Lien mort : la fiche annonçait un fichier que le serveur ne sert plus.
    // Mesuré sur FapGoat : trois liens `get_file` sur quinze répondaient 404 et
    // s'affichaient pourtant comme des serveurs utilisables.
    if (sonde && (sonde.code === 404 || sonde.code === 410)) {
      log("lien mort écarté (" + sonde.code + ") : " + String(l.url).slice(0, 90));
      continue;
    }
    // CORRECTIF (passe BX) — la taille ne décide plus de rien. Signalé par
    // l'utilisatrice : « Sendvid n'est pas un serveur ? Je crois qu'il marche,
    // il y a juste des bugs. » Elle a raison : SendVid sert bien ses fichiers,
    // et un fichier court n'est pas un fichier faux. Écarter sur la taille
    // supprimait des serveurs utiles (Anime-Sama n'avait plus que Vidmoly).
    // Les extraits sont désormais reconnus par leur CHEMIN (boucles d'aperçu
    // des CMS) et par les hôtes publicitaires — jamais par leur poids.
    // La taille mesurée sert seulement à étiqueter et à classer.
    garde.push(l);
  }
  // Même serveur, même qualité, aucune étiquette : dix liens muets ne sont pas
  // dix serveurs. On garde les quatre plus gros fichiers mesurés (les vraies
  // définitions), le reste est du remplissage ou un doublon d'URL différent.
  const parGroupe = {};
  for (const l of garde) {
    const cle = (l.server || "?") + "|" + String(l.quality || "UNKNOWN");
    (parGroupe[cle] = parGroupe[cle] || []).push(l);
  }
  const retenus = [];
  for (const cle in parGroupe) {
    const lot = parGroupe[cle];
    const mesures = lot.filter(function (l) { return sondes[l.url] && sondes[l.url].taille; });
    if (lot.length > 6 && mesures.length === lot.length) {
      lot.sort(function (a, b) { return sondes[b.url].taille - sondes[a.url].taille; });
      for (const jete of lot.slice(6)) {
        log("doublon de serveur écarté (" + Math.round(sondes[jete.url].taille / 1048576) + " Mo) : " + String(jete.url).slice(0, 80));
      }
      retenus.push.apply(retenus, lot.slice(0, 6));
    } else {
      retenus.push.apply(retenus, lot);
    }
  }
  garde = retenus;
  // HLS d'abord, puis le fichier le plus lourd : à labels égaux, l'utilisatrice
  // doit voir le flux complet en premier plutôt qu'un extrait de trois secondes.
  garde.sort(function (a, b) {
    const da = (a.streamType || "") === "HLS" ? 0 : 1;
    const db = (b.streamType || "") === "HLS" ? 0 : 1;
    if (da !== db) return da - db;
    const ta = sondes[a.url] && sondes[a.url].taille ? sondes[a.url].taille : 0;
    const tb = sondes[b.url] && sondes[b.url].taille ? sondes[b.url].taille : 0;
    return tb - ta;
  });
  return garde;
}

function linkObject(url, qualityLabel, referer, forceType) {
  const q = qualityOf(qualityLabel || url);
  const headers = linkHeaders(url, referer);
  return {
    url: urlFluxPropre(url),
    // Un flux HLS n'a pas toujours « .m3u8 » dans l'URL (puterin : /api/hls?t=…).
    streamType: forceType || (/\.m3u8/i.test(url) ? "HLS" : "MP4"),
    quality: q,
    server: SITE.name + (q !== "UNKNOWN" ? " " + q.replace("Q", "") + "p" : ""),
    headers: headers,
    subtitles: [],
    audioLang: "VO",
  };
}

// Lecteurs KVS : flashvars video_url / video_alt_url<n> (+ _text pour le
// libellé), parfois obfusqués en "function/0/..." avec un license_code.
function kvsLicenseToken(licenseCode) {
  const license = String(licenseCode || "").replace(/\$/g, "");
  if (!license || /\D/.test(license)) return [];
  const digits = license.split("").map(function (c) { return Number(c); });
  const masked = license.replace(/0/g, "1");
  const center = Math.floor(masked.length / 2);
  const front = Number(masked.substring(0, center + 1));
  const back = Number(masked.substring(center));
  if (!isFinite(front) || !isFinite(back)) return [];
  const scaled = String(4 * Math.abs(front - back)).substring(0, center + 1);
  const token = [];
  for (let i = 0; i < scaled.length; i++) {
    for (let offset = 0; offset < 4; offset++) {
      const digit = digits[i + offset];
      if (digit == null) return [];
      token.push((digit + Number(scaled[i])) % 10);
    }
  }
  return token;
}

function kvsDeobfuscate(url, license) {
  if (url.indexOf("function/0/") !== 0) return url;
  const raw = url.substring("function/0/".length);
  const token = kvsLicenseToken(license);
  if (token.length < 32) return "";
  const schemeEnd = raw.indexOf("://");
  const hostEnd = schemeEnd < 0 ? -1 : raw.indexOf("/", schemeEnd + 3);
  if (hostEnd < 0) return "";
  const rest = raw.substring(hostEnd);
  const qIndex = rest.indexOf("?");
  const path = qIndex >= 0 ? rest.substring(0, qIndex) : rest;
  const query = qIndex >= 0 ? rest.substring(qIndex) : "";
  const parts = path.split("/");
  if (parts.length < 4 || parts[3].length < 32) return "";
  const hash = parts[3].substring(0, 32);
  const indices = [];
  for (let i = 0; i < 32; i++) indices.push(i);
  let accum = 0;
  for (let source = 31; source >= 0; source--) {
    accum += token[source];
    const target = (source + accum) % 32;
    const swap = indices[source];
    indices[source] = indices[target];
    indices[target] = swap;
  }
  let rebuilt = "";
  for (const idx of indices) rebuilt += hash[idx];
  parts[3] = rebuilt + parts[3].substring(32);
  return raw.substring(0, hostEnd) + parts.join("/") + query;
}

function kvsLinks(page, pageUrl) {
  const vars = {};
  const re = /(video_(?:alt_)?url\d*(?:_text)?)\s*:\s*(['"])(.*?)\2/g;
  let m;
  while ((m = re.exec(page)) !== null) {
    if (!(m[1] in vars)) vars[m[1]] = String(m[3] || "").trim();
  }
  const licenseMatch = /license_code\s*:\s*(['"])([^'"]*)\1/.exec(page);
  const license = licenseMatch ? licenseMatch[2] : "";
  const out = [];
  for (const key in vars) {
    if (!/^video_(alt_)?url\d*$/.test(key)) continue;
    const real = kvsDeobfuscate(vars[key], license);
    if (!real || !/^https?:\/\//i.test(real)) continue;
    if (!/get_file|\.(mp4|m4v|mov|mkv|webm|m3u8|mpd)(\?|#|$)/i.test(real)) continue;
    out.push(linkObject(real, vars[key + "_text"] || real, pageUrl));
  }
  return out;
}

// SpankBang : stream_data { '1080p': ['...'], 'm3u8': ['...'] }
function streamDataLinks(page, pageUrl) {
  const out = [];
  for (const q of ["4k", "2160p", "1080p", "720p", "480p", "360p", "240p", "m3u8"]) {
    const re = new RegExp(
      "['\"]" + q + "['\"]\\s*:\\s*\\[\\s*['\"]([^'\"]+)['\"]",
      "i"
    );
    const m = re.exec(page);
    if (m && m[1]) out.push(linkObject(absUrl(m[1], pageUrl), q, SITE.base + "/"));
  }
  return out;
}

// YouJizz : {"quality":"720","filename":"host/path.mp4"}
function youjizzLinks(page, pageUrl) {
  const out = [];
  const re = /"quality"\s*:\s*"([^"]*)"\s*,\s*"filename"\s*:\s*"((?:[^"]|\\")*)"/gi;
  let m;
  while ((m = re.exec(page)) !== null) {
    const file = String(m[2] || "").replace(/\\/g, "");
    if (!file) continue;
    const url = /^https?:\/\//i.test(file) ? file : "https://" + file.replace(/^\/+/, "");
    out.push(linkObject(url, m[1] + "p", SITE.base + "/"));
  }
  return out;
}

// Sxyprn : data-vnfo JSON, chemins relatifs signés par un jeton dérivé
// des segments, puis redirection vers le flux final.
function sxyDigitSum(s) {
  let sum = 0;
  for (const c of String(s || "")) if (c >= "0" && c <= "9") sum += Number(c);
  return sum;
}

function base64UrlOf(str) {
  const bytes = unescape(encodeURIComponent(str));
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes.charCodeAt(i);
    const b = i + 1 < bytes.length ? bytes.charCodeAt(i + 1) : 0;
    const c = i + 2 < bytes.length ? bytes.charCodeAt(i + 2) : 0;
    out += alphabet[a >> 2];
    out += alphabet[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? alphabet[((b & 15) << 2) | (c >> 6)] : "=";
    out += i + 2 < bytes.length ? alphabet[c & 63] : "=";
  }
  return out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, ".");
}

async function sxyprnLinks(page, pageUrl) {
  const m = /data-vnfo\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(page);
  if (!m) return [];
  let data = null;
  try {
    data = JSON.parse(cleanText(m[1] || m[2] || "").replace(/&quot;/g, '"'));
  } catch (e) {
    try {
      data = JSON.parse((m[1] || m[2] || "").replace(/&quot;/g, '"'));
    } catch (e2) {}
  }
  if (!data) return [];
  const hostMatch = /^https?:\/\/([^/]+)/i.exec(pageUrl);
  const host = hostMatch ? hostMatch[1] : "sxyprn.com";
  const out = [];
  for (const key in data) {
    const parts = String(data[key] || "").split("/");
    if (parts.length < 8) continue;
    const seg6 = sxyDigitSum(parts[6]);
    const seg7 = sxyDigitSum(parts[7]);
    const token = base64UrlOf(seg6 + "-" + host + "-" + seg7);
    parts[1] = parts[1] + "8/" + token;
    const ts = parseInt(parts[5], 10);
    if (isFinite(ts)) parts[5] = String(ts - (seg6 + seg7));
    const cdnUrl = "https://" + host + parts.join("/");
    try {
      const headers = JSON.stringify(headersFor(pageUrl));
      const raw = await http.getFull(cdnUrl, headers);
      const res = JSON.parse(raw);
      const location =
        (res.headers && (res.headers.location || res.headers.Location)) ||
        res.finalUrl ||
        "";
      if (location && location !== cdnUrl) {
        out.push(linkObject(absUrl(location, pageUrl), key, pageUrl));
      }
    } catch (e) {
      if (isChallenge(e)) throw e;
      log("sxyprn redirection en échec : " + e);
    }
  }
  return out;
}

// FullPorner : iframe /player/<id>/<drapeau qualités> -> xiaoshenke.net
function fullpornerLinks(page, pageUrl) {
  const out = [];
  const re = /\/(?:video|player)\/([^/"']+)\/(\d+)/g;
  let m;
  while ((m = re.exec(page)) !== null) {
    const flag = parseInt(m[2], 10);
    if (!flag || flag > 15) continue;
    const reversedId = String(m[1]).split("").reverse().join("");
    for (const pair of [[1, 360], [2, 480], [4, 720], [8, 1080]]) {
      if (flag & pair[0]) {
        const link = linkObject(
          "https://xiaoshenke.net/vid/" + reversedId + "/" + pair[1],
          pair[1] + "p",
          "https://xiaoshenke.net/"
        );
        link.headers = { Referer: "https://xiaoshenke.net/" };
        out.push(link);
      }
    }
    if (out.length > 0) break;
  }
  return out;
}

// Allpornstream : payload RSC initialPost ... "link":[[...,"https://..."]]
// Les liens pointent vers des hébergeurs : on les rend comme lecteurs
// embarqués à résoudre par les extracteurs natifs.
function allpornstreamEmbeds(page) {
  const start = page.indexOf("initialPost");
  if (start < 0) return [];
  const slice = page
    .substring(start, start + 200000)
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\");
  const linkMatch = /"link":\[(.*?)\],"direct"/.exec(slice);
  if (!linkMatch) return [];
  const out = [];
  const re = /\["[^"]*","(https:\/\/[^"]+)"\]/g;
  let m;
  while ((m = re.exec(linkMatch[1])) !== null) {
    if (out.indexOf(m[1]) < 0) out.push(m[1]);
  }
  return out;
}

// Javtiful : script#watch-config { playback: { endpoint, ticket } },
// POST ticket -> { sources: [{src, size}], renewTicket? }
async function javtifulLinks(page, pageUrl) {
  const scriptMatch =
    /<script[^>]+id=["']watch-config["'][^>]*>([\s\S]*?)<\/script>/i.exec(page);
  if (!scriptMatch) return [];
  let config = null;
  try {
    config = JSON.parse(scriptMatch[1].trim());
  } catch (e) {
    return [];
  }
  const playback = config && config.playback;
  if (!playback) return [];
  // Le site ne fournit plus endpoint : il se déduit de l'id vidéo.
  const vid = config.videoId || (pageUrl.match(/\/video\/(\d+)\//) || [])[1];
  const endpoint = absUrl(
    playback.endpoint || (vid ? "/video/" + vid + "/playback" : ""), pageUrl);
  if (!endpoint) return [];
  let ticket = String(playback.ticket || "");
  for (let attempt = 0; attempt < 2; attempt++) {
    let body = "";
    try {
      const headers = headersFor(pageUrl, {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
        Origin: SITE.base,
      });
      body = await http.post(
        endpoint,
        "ticket=" + encodeURIComponent(ticket),
        JSON.stringify(headers)
      );
    } catch (e) {
      if (isChallenge(e)) throw e;
      log("javtiful playback en échec : " + e);
      return [];
    }
    let data = null;
    try {
      data = JSON.parse(body);
    } catch (e) {}
    if (!data) return [];
    if (data.renewTicket && attempt === 0 && !(data.sources || []).length) {
      ticket = String(data.renewTicket);
      continue;
    }
    const out = [];
    for (const source of data.sources || []) {
      const src = absUrl(source && source.src, pageUrl);
      if (src) {
        out.push(
          linkObject(src, source.size ? String(source.size) + "p" : src, pageUrl)
        );
      }
    }
    return out;
  }
  return [];
}

// RedGIFs : API v2 avec jeton temporaire.
let redgifsToken = "";
let redgifsTokenAt = 0;

async function redgifsAuth() {
  if (redgifsToken && Date.now() - redgifsTokenAt < 600000) return redgifsToken;
  const body = await fetchPage("https://api.redgifs.com/v2/auth/temporary", SITE.base + "/");
  const data = JSON.parse(body);
  if (!data || !data.token) throw new Error("jeton RedGIFs absent");
  redgifsToken = "Bearer " + data.token;
  redgifsTokenAt = Date.now();
  return redgifsToken;
}

async function redgifsApi(path) {
  const token = await redgifsAuth();
  const headers = JSON.stringify(
    headersFor(SITE.base + "/", { Authorization: token, Accept: "application/json" })
  );
  const raw = await http.get(
    "https://api.redgifs.com/v2" + path,
    headers
  );
  return JSON.parse(raw);
}

function redgifsItem(gif) {
  if (!gif || !gif.id) return null;
  const tags = Array.isArray(gif.tags) ? gif.tags.slice(0, 3).join(" ") : "";
  return {
    id: String(gif.id),
    title: cleanText(tags) || String(gif.id),
    url: SITE.base + "/watch/" + gif.id,
    posterUrl:
      (gif.urls && (gif.urls.thumbnail || gif.urls.poster)) || null,
    type: "MOVIE",
  };
}

// ---------------------------------------------------------------------
// HanimeTV : handshake chiffré AES-256-GCM + signature SHA-256,
// en JavaScript pur (le moteur de l'application n'expose pas WebCrypto).
// ---------------------------------------------------------------------

function utf8Bytes(str) {
  const s = unescape(encodeURIComponent(String(str)));
  const out = [];
  for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i) & 0xff);
  return out;
}

function bytesToUtf8(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return decodeURIComponent(escape(s));
}

function sha256Bytes(input) {
  const K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
  ];
  let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const bytes = input.slice();
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bitLen / Math.pow(2, i * 8)) & 0xff);
  const rotr = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0;
  for (let block = 0; block < bytes.length; block += 64) {
    const w = new Array(64);
    for (let i = 0; i < 16; i++) {
      const j = block + i * 4;
      w[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i++) {
      const s0 = (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) >>> 0;
      const s1 = (rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)) >>> 0;
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h = h.map((v, i) => (v + [a, b, c, d, e, f, g, hh][i]) >>> 0);
  }
  const out = [];
  for (const v of h) out.push((v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff);
  return out;
}

const AES_SBOX = (
  "637c777bf26b6fc53001672bfed7ab76ca82c97dfa5947f0add4a2af9ca472c0" +
  "b7fd9326363ff7cc34a5e5f171d8311504c723c31896059a071280e2eb27b275" +
  "09832c1a1b6e5aa0523bd6b329e32f8453d100ed20fcb15b6acbbe394a4c58cf" +
  "d0efaafb434d338545f9027f503c9fa851a3408f929d38f5bcb6da2110fff3d2" +
  "cd0c13ec5f974417c4a77e3d645d197360814fdc222a908846eeb814de5e0bdb" +
  "e0323a0a4906245cc2d3ac629195e479e7c8376d8dd54ea96c56f4ea657aae08" +
  "ba78252e1ca6b4c6e8dd741f4bbd8b8a703eb5664803f60e613557b986c11d9e" +
  "e1f8981169d98e949b1e87e9ce5528df8ca1890dbfe6426841992d0fb054bb16"
).match(/../g).map((x) => parseInt(x, 16));

function aes256EncryptBlock(key, block) {
  const Nk = 8, Nr = 14;
  const w = key.slice();
  const rcon = [1, 2, 4, 8, 16, 32, 64];
  for (let i = Nk; i < 4 * (Nr + 1); i++) {
    let t = w.slice((i - 1) * 4, i * 4);
    if (i % Nk === 0) {
      t = [AES_SBOX[t[1]] ^ rcon[i / Nk - 1], AES_SBOX[t[2]], AES_SBOX[t[3]], AES_SBOX[t[0]]];
    } else if (i % Nk === 4) {
      t = t.map((b) => AES_SBOX[b]);
    }
    for (let j = 0; j < 4; j++) w.push(w[(i - Nk) * 4 + j] ^ t[j]);
  }
  const s = block.slice();
  const addRound = (round) => {
    for (let i = 0; i < 16; i++) s[i] ^= w[round * 16 + i];
  };
  const xtime = (x) => ((x << 1) ^ (x & 0x80 ? 0x1b : 0)) & 0xff;
  addRound(0);
  for (let round = 1; round <= Nr; round++) {
    for (let i = 0; i < 16; i++) s[i] = AES_SBOX[s[i]];
    const t = s.slice();
    // ShiftRows : l'état est en colonnes (index = colonne*4 + ligne)
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) s[c * 4 + r] = t[((c + r) % 4) * 4 + r];
    if (round < Nr) {
      for (let c = 0; c < 4; c++) {
        const a = s.slice(c * 4, c * 4 + 4);
        s[c * 4] = xtime(a[0]) ^ (xtime(a[1]) ^ a[1]) ^ a[2] ^ a[3];
        s[c * 4 + 1] = a[0] ^ xtime(a[1]) ^ (xtime(a[2]) ^ a[2]) ^ a[3];
        s[c * 4 + 2] = a[0] ^ a[1] ^ xtime(a[2]) ^ (xtime(a[3]) ^ a[3]);
        s[c * 4 + 3] = (xtime(a[0]) ^ a[0]) ^ a[1] ^ a[2] ^ xtime(a[3]);
      }
    }
    addRound(round);
  }
  return s;
}

function ghashMultiply(xBytes, hBytes) {
  // Multiplication dans GF(2^128), polynôme GCM, via BigInt.
  const toBig = (bytes) => {
    let v = 0n;
    for (const b of bytes) v = (v << 8n) | BigInt(b);
    return v;
  };
  let x = toBig(xBytes);
  let y = toBig(hBytes);
  let z = 0n;
  const R = 0xe1000000000000000000000000000000n;
  for (let i = 0; i < 128; i++) {
    if ((x >> BigInt(127 - i)) & 1n) z ^= y;
    const lsb = y & 1n;
    y >>= 1n;
    if (lsb) y ^= R;
  }
  const out = [];
  for (let i = 15; i >= 0; i--) out.push(Number((z >> BigInt(i * 8)) & 0xffn));
  return out;
}

function gcmCrypt(key, iv, data, aad, decrypt) {
  const H = aes256EncryptBlock(key, new Array(16).fill(0));
  const j0 = iv.concat([0, 0, 0, 1]);
  const out = [];
  let counter = 2;
  for (let offset = 0; offset < data.length; offset += 16) {
    const ctrBlock = iv.concat([
      (counter >>> 24) & 0xff, (counter >>> 16) & 0xff,
      (counter >>> 8) & 0xff, counter & 0xff,
    ]);
    const keystream = aes256EncryptBlock(key, ctrBlock);
    const chunk = data.slice(offset, offset + 16);
    for (let i = 0; i < chunk.length; i++) out.push(chunk[i] ^ keystream[i]);
    counter++;
  }
  const cipherForTag = decrypt ? data : out;
  let tagState = new Array(16).fill(0);
  const absorb = (bytes) => {
    for (let offset = 0; offset < bytes.length; offset += 16) {
      const chunk = bytes.slice(offset, offset + 16);
      while (chunk.length < 16) chunk.push(0);
      tagState = ghashMultiply(tagState.map((b, i) => b ^ chunk[i]), H);
    }
  };
  absorb(aad);
  absorb(cipherForTag);
  const lenBlock = [];
  const aadBits = aad.length * 8;
  const ctBits = cipherForTag.length * 8;
  for (let i = 7; i >= 0; i--) lenBlock.push(Math.floor(aadBits / Math.pow(2, i * 8)) & 0xff);
  for (let i = 7; i >= 0; i--) lenBlock.push(Math.floor(ctBits / Math.pow(2, i * 8)) & 0xff);
  tagState = ghashMultiply(tagState.map((b, i) => b ^ lenBlock[i]), H);
  const s = aes256EncryptBlock(key, j0);
  const tag = tagState.map((b, i) => b ^ s[i]);
  return { data: out, tag: tag };
}

function base64UrlEncodeBytes(bytes) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += alphabet[a >> 2];
    out += alphabet[((a & 3) << 4) | (b >> 4)];
    if (i + 1 < bytes.length) out += alphabet[((b & 15) << 2) | (c >> 6)];
    if (i + 2 < bytes.length) out += alphabet[c & 63];
  }
  return out;
}

function base64UrlDecodeBytes(str) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const clean = String(str || "").replace(/=+$/, "");
  const out = [];
  let buffer = 0, bits = 0;
  for (const ch of clean) {
    const value = alphabet.indexOf(ch);
    if (value < 0) continue;
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buffer >> bits) & 0xff);
    }
  }
  return out;
}

// Base64 standard (« + » et « / ») : les lecteurs ci-dessous n'utilisent pas
// l'alphabet URL-safe du pont.
function b64StdBytes(str) {
  return base64UrlDecodeBytes(String(str || "").replace(/\+/g, "-").replace(/\//g, "_"));
}

function hexBytes(str) {
  const clean = String(str || "").trim();
  const out = [];
  for (let i = 0; i + 1 < clean.length; i += 2) {
    const v = parseInt(clean.substr(i, 2), 16);
    if (isNaN(v)) return [];
    out.push(v);
  }
  return out;
}

// `setTimeout` n'existe pas dans le QuickJS embarqué : l'échéance tombait donc
// en `ReferenceError` dans l'application, alors qu'elle marchait dans Node.
// Attention au repli : une échéance qui se déclenche immédiatement fait perdre
// la course à la promesse utile (mesuré sur Anime-Sama : `Promise.race` avec une
// échéance instantanée rend 0 lien). Sans minuterie, l'échéance n'existe pas :
// la promesse reste en attente et c'est le résultat réel qui gagne.
/* À N'UTILISER QU'AVEC PRUDENCE. Dans l'application il n'y a pas de vrai
 * minuteur : le `setTimeout` fourni par le moteur plus haut est une attente
 * coopérative bornée à 400 tours de micro-tâches, qui se termine en quelques
 * millisecondes quel que soit le délai demandé. Une course `Promise.race`
 * contre `echeance(6000)` coupe donc TOUT au bout de quelques ms : c'est ce
 * qui a fait mesurer 0 flux sur Anime-Sama en bac à sable strict alors que la
 * même source rendait 2 flux avec de vrais minuteurs. Ne s'en servir que pour
 * rendre la main à l'utilisateur, jamais pour attendre un réseau. */
function echeance(ms, valeur) {
  if (typeof setTimeout !== "function") return new Promise(function () {});
  return new Promise(function (r) {
    setTimeout(function () { r(valeur); }, Math.max(0, Number(ms) || 0));
  });
}

function randomBytes(n) {
  const out = [];
  try {
    // `crypto.getRandomValues` n'existe pas dans le pont de l'application
    // (le pont expose atob/btoa/md5/sha256/hmac/aes, pas le WebCrypto).
    if (typeof crypto === "object" && crypto && typeof crypto.getRandomValues === "function") {
      const arr = new Uint8Array(n);
      crypto.getRandomValues(arr);
      return Array.from(arr);
    }
  } catch (e) {}
  for (let i = 0; i < n; i++) out.push(Math.floor(Math.random() * 256));
  return out;
}

async function hanimeLinks(pageUrl) {
  const slug = pageUrl.split("/videos/hentai/")[1].split(/[/?#]/)[0];
  if (!slug) return [];
  const key = sha256Bytes(utf8Bytes("htv-insecure-handshake-v1"));
  const aad = utf8Bytes("htv-insecure-v1");
  const time = String(Math.floor(Date.now() / 1000));
  const signature = sha256Bytes(
    utf8Bytes(time + ",Xkdi29," + SITE.base + ",mn2," + time)
  ).map((b) => b.toString(16).padStart(2, "0")).join("");
  const payload = JSON.stringify({
    timestamp_unix: Number(time),
    directive: "htv_player_handshake",
    slug: slug,
  });
  const iv = randomBytes(12);
  const encrypted = gcmCrypt(key, iv, utf8Bytes(payload), aad, false);
  const inner = JSON.stringify({
    v: 1,
    alg: "AES-256-GCM",
    iv: base64UrlEncodeBytes(iv),
    tag: base64UrlEncodeBytes(encrypted.tag),
    data: base64UrlEncodeBytes(encrypted.data),
  });
  const token = base64UrlEncodeBytes(utf8Bytes(inner));
  const headers = headersFor(SITE.base + "/", {
    "Content-Type": "application/json",
    Accept: "application/json",
    "x-signature-version": "web2",
    "x-signature": signature,
    "x-time": time,
    "x-csrf-token": "null",
    Origin: SITE.base,
  });
  const url = "https://auth.hanime.tv/api/v11/handshake";
  const body = JSON.stringify({ token: token });
  let xToken = "";
  if (typeof http.postFull === "function") {
    const res = JSON.parse(await http.postFull(url, body, JSON.stringify(headers)));
    xToken =
      (res.headers && (res.headers["x-token"] || res.headers["X-Token"])) || "";
    if (!xToken && res.body) {
      try { xToken = JSON.parse(res.body)["x-token"] || ""; } catch (e) {}
    }
  } else {
    const raw = await http.post(url, body, JSON.stringify(headers));
    try { xToken = JSON.parse(raw)["x-token"] || ""; } catch (e) {}
  }
  if (!xToken) {
    log("hanime : x-token absent (le pont HTTP ne rend pas les en-têtes du POST)");
    return [];
  }
  const outer = JSON.parse(bytesToUtf8(base64UrlDecodeBytes(xToken)));
  const decrypted = gcmCrypt(
    key,
    base64UrlDecodeBytes(outer.iv),
    base64UrlDecodeBytes(outer.data),
    aad,
    true
  );
  const data = JSON.parse(bytesToUtf8(decrypted.data));
  const out = [];
  for (const source of data.sources || []) {
    if (!source || !source.src || source.kind === "backup") continue;
    out.push(
      linkObject(
        source.src,
        source.height ? String(source.height) + "p" : source.label || source.src,
        SITE.base + "/"
      )
    );
  }
  return out;
}



// Liens sortants vers des hébergeurs connus (XMoviesForYou, Sxyprn...)
function externalHostLinks(page) {
  const hosts = [
    "streamtape", "mixdrop", "dood", "bigwarp", "voe", "filemoon",
    "uqload", "streamwish", "vidhide", "lulustream", "vidara",
    "upstream", "supervideo", "vidoza", "vidmoly", "mp4upload",
    "sendvid", "pixeldrain", "dailymotion", "vk.com", "earnvids",
    "filelions", "embedwish", "strwish", "myvidplay", "smoothpre",
    "videzz", "yourupload", "multiup", "lecteurvideo", "ansembed",
    "ds2play", "ds2video", "bysebuho", "f16px", "audinifer", "okhd", "tulipvid", "embedorigin", "my3cloud", "vinovo", "seen.st", "flyfile", "peeplayer", "playmogo", "framestream", "cdnly", "gogvid",
  ];
  const out = [];
  const re = /href\s*=\s*["'](https?:\/\/[^"']+)["']/gi;
  let m;
  while ((m = re.exec(page)) !== null) {
    const url = cleanText(m[1]);
    const host = (/^https?:\/\/([^/]+)/i.exec(url) || [])[1] || "";
    if (hosts.some((h) => host.indexOf(h) >= 0) && out.indexOf(url) < 0) {
      out.push(url);
    }
  }
  return out;
}

// JavGuru : "iframe_url":"<base64>" dans la fiche
function iframeUrlEmbeds(page) {
  const out = [];
  const re = /"iframe_url"\s*:\s*"([^"]*)"/gi;
  let m;
  while ((m = re.exec(page)) !== null) {
    try {
      const decoded = bytesToUtf8(base64UrlDecodeBytes(
        m[1].replace(/\+/g, "-").replace(/\//g, "_")
      ));
      if (/^https?:\/\//i.test(decoded) && out.indexOf(decoded) < 0) {
        out.push(decoded);
      }
    } catch (e) {}
  }
  return out;
}

// PornWatch : serveurs dans l'attribut data-servers (JSON) et liens
// a.hlm-btn de la fiche.

/**
 * Lecteurs annoncés dans un attribut (`<span class="server"
 * data-url="https://megaplay.buzz/stream/mal/52215/1/sub">`).
 *
 * C'est le motif de tous les sites d'anime de la famille MegaCloud : les
 * serveurs sont des `<span>` cliquables et l'adresse du lecteur vit dans
 * `data-url`. Le ramassage ne lisait que les `<a>` et les `<iframe>` : ces
 * fiches annonçaient zéro lecteur alors que l'adresse était dans la page.
 */
function attrEmbedLinks(page, base) {
  const out = [];
  const re = /data-(?:url|src|embed|player|link|iframe|servers?)\s*=\s*["'](https?:\/\/[^"']{6,300})["']/gi;
  let m;
  while ((m = re.exec(page || "")) !== null) {
    const raw = String(m[1]).replace(/&amp;/g, "&").replace(/\\\//g, "/");
    if (out.indexOf(raw) < 0) out.push(raw);
  }
  return out;
}

function dataServersEmbeds(page) {
  const out = [];
  const attrRe = /data-servers\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let m;
  while ((m = attrRe.exec(page)) !== null) {
    const raw = (m[1] || m[2] || "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\\\//g, "/");
    const urlRe = /https?:\/\/[^\s"'<>\\]+/gi;
    let u;
    while ((u = urlRe.exec(raw)) !== null) {
      const url = u[0].replace(/\\\//g, "/");
      if (out.indexOf(url) < 0) out.push(url);
    }
  }
  const btnRe = /<a\b[^>]*class\s*=\s*["'][^"']*hlm-btn[^"']*["'][^>]*>/gi;
  while ((m = btnRe.exec(page)) !== null) {
    const href = /href\s*=\s*["']([^"']+)["']/i.exec(m[0]);
    if (href) {
      const url = absUrl(href[1], SITE.base + "/");
      if (url && out.indexOf(url) < 0) out.push(url);
    }
  }
  return out;
}

// TubePornClassic : /api/videofile.php?video_id=<id> rend un video_url
// encodé base64 avec homoglyphes cyrilliques.
async function tubePornClassicLinks(pageUrl) {
  const idMatch = /\/videos\/(\d+)\//.exec(pageUrl);
  if (!idMatch) return [];
  const apiUrl =
    SITE.base + "/api/videofile.php?video_id=" + idMatch[1] +
    "&lifetime=8640000";
  const body = await fetchPage(apiUrl, pageUrl);
  const match = /"video_url"\s*:\s*"(.*?)"/.exec(body);
  if (!match) return [];
  const clean = match[1]
    .replace(/\\u0410/g, "A").replace(/\\u0412/g, "B")
    .replace(/\\u0421/g, "C").replace(/\\u0415/g, "E")
    .replace(/\\u041d/g, "H").replace(/\\u041a/gi, "K")
    .replace(/\\u041c/gi, "M").replace(/\\u041e/gi, "O")
    .replace(/\\u0420/g, "P").replace(/\\u0422/g, "T")
    .replace(/\\u0425/g, "X").replace(/\\u0430/g, "a")
    .replace(/\\u0441/g, "c").replace(/\\u0445/g, "x")
    .replace(/\\u0443/g, "y")
    .replace(/А/g, "A").replace(/В/g, "B").replace(/С/g, "C")
    .replace(/Е/g, "E").replace(/М/g, "M").replace(/О/g, "O")
    .replace(/Р/g, "P")
    .replace(/,/g, "/").replace(/~/g, "=")
    .replace(/-/g, "+").replace(/_/g, "/").trim();
  let path = "";
  try {
    path = bytesToUtf8(base64UrlDecodeBytes(
      clean.replace(/\+/g, "-").replace(/\//g, "_")
    ));
  } catch (e) {}
  if (!path) return [];
  const full = /^https?:\/\//i.test(path) ? path : SITE.base + path;
  try {
    const raw = await http.getFull(full, JSON.stringify(headersFor(SITE.base + "/")));
    const res = JSON.parse(raw);
    const location =
      (res.headers && (res.headers.location || res.headers.Location)) ||
      res.finalUrl || full;
    return [linkObject(location, "720p", SITE.base + "/")];
  } catch (e) {
    if (isChallenge(e)) throw e;
    return [linkObject(full, "720p", SITE.base + "/")];
  }
}

async function eighteenEuLinks(page, pageUrl) {
  const out = [];
  const watches = [];
  const wre = /href\s*=\s*["']([^"']*\/watch\/[^"']+)["']/gi; let wm;
  while ((wm = wre.exec(page)) !== null) {
    const u = absUrl(wm[1].replace(/&amp;/g, "&"), pageUrl);
    if (!watches.includes(u)) watches.push(u);
  }
  if (/\/watch\//.test(pageUrl) && !watches.includes(pageUrl)) watches.unshift(pageUrl);
  for (const watchUrl of watches.slice(0, 3)) {
    try {
      const body = watchUrl === pageUrl ? page : await fetchPage(watchUrl, pageUrl);
      let slug = (/__slug\s*=\s*["']([^"']+)["']/.exec(body) || [])[1] || "";
      if (!slug) slug = (watchUrl.split("/watch/")[1] || "").split(/[/?#]/)[0];
      const eps = [];
      const re = /data-ep\s*=\s*["']([^"']+)["']/gi; let m;
      while ((m = re.exec(body)) !== null) if (!eps.includes(m[1])) eps.push(m[1]);
      const ep2 = /["']ep(?:isode)?["']\s*:\s*["']?([A-Za-z0-9_-]+)/gi;
      while ((m = ep2.exec(body)) !== null) if (!eps.includes(m[1])) eps.push(m[1]);
      for (const ep of eps.slice(0, 6)) {
        try {
          const api = SITE.base + "/api/v1/episodes/" + encodeURIComponent(ep) +
            "/sources?slug=" + encodeURIComponent(slug);
          const data = JSON.parse(await fetchPage(api, watchUrl));
          for (const src of (data && data.sources) || []) {
            if (src && (src.file || src.url)) out.push(linkObject(src.file || src.url, src.label || src.quality || "", watchUrl));
          }
        } catch (e) {}
        if (out.length) break;
      }
    } catch (e) {}
    if (out.length) break;
  }
  return out;
}

/* Thème « cfx » (Coflix, et tout site qui reprend son lecteur) : la fiche
 * contient un JSON #cfx-player-config dont les serveurs ont un `url` VIDE et
 * `resolve: true`. Les adresses se demandent à l'API du site :
 *   GET <api>?mode=refresh&season=&episode=      -> tous les serveurs + url
 *   GET <api>?mode=server&season=&episode=&server=<id>  -> un seul
 * Mesuré le 30/12 : « mode=refresh » rend même un HLS proxifié
 * (…/wp-json/coflix/v1/hls?u=<m3u8>) directement lisible.
 */
async function cfxPlayerLinks(page, pageUrl) {
  const raw = /<script[^>]*id="cfx-player-config"[^>]*>([\s\S]*?)<\/script>/i.exec(page);
  if (!raw) return [];
  let cfg = null;
  try {
    cfg = JSON.parse(raw[1]);
  } catch (e) {
    return [];
  }
  const api = cfg && cfg.api;
  if (!api) return [];
  const season = cfg.season || 1;
  const episode = cfg.episode || 1;
  // Le site donne un LIBELLÉ par serveur (« Emmmmmbed · VF », « Voe · VOSTFR ») :
  // c'est la seule source de vérité sur la langue. Il était jeté : tous les
  // liens de coflix sortaient en « VO » alors que le premier serveur annonce VF.
  const cibles = [];
  const push = function (u, label) {
    const url = absUrl(u, pageUrl);
    if (!url) return;
    if (cibles.some(function (c) { return c.url === url; })) return;
    cibles.push({ url: url, label: String(label || "").trim() });
  };
  let annonces = [];
  try {
    const fresh = JSON.parse(await fetchPage(
      api + "?mode=refresh&season=" + season + "&episode=" + episode, pageUrl));
    annonces = (fresh && fresh.servers) || [];
    for (const srv of annonces) {
      if (srv && srv.url) push(srv.url, srv.label);
    }
  } catch (e) {
    log("cfx refresh : " + e);
  }
  // `mode=refresh` ne remplit que le premier serveur : les autres arrivent avec
  // `url` vide. Ils se demandent un par un (`mode=server&server=<id>`), sinon
  // cinq serveurs sur six — donc presque toutes les langues — sont perdus.
  /* Ces appels partaient l'un après l'autre : huit serveurs à ~0,3 s faisaient
   * déjà 2,4 s avant même de résoudre le premier lecteur. Par paquets de
   * quatre, et le premier serveur qui répond n'attend plus les autres. */
  for (let debut = 0; debut < Math.min(annonces.length, 8); debut += LECTEURS_PAR_LOT) {
    const lot = annonces.slice(debut, debut + LECTEURS_PAR_LOT);
    const reponses = await Promise.all(lot.map(async function (srv) {
      if (!srv || !srv.id || srv.url) return null;
      try {
        const one = JSON.parse(await fetchPage(
          api + "?mode=server&season=" + season + "&episode=" + episode +
          "&server=" + encodeURIComponent(srv.id), pageUrl));
        return { one: one, label: srv.label };
      } catch (e) { return null; }
    }));
    for (const r of reponses) {
      if (!r) continue;
      const s1 = r.one && r.one.server;
      if (s1 && s1.url) push(s1.url, s1.label || r.label);
    }
  }
  if (cibles.length === 0) {
    const secours = (cfg.servers || []).slice(0, 8);
    for (let debut = 0; debut < secours.length; debut += LECTEURS_PAR_LOT) {
      const lot = secours.slice(debut, debut + LECTEURS_PAR_LOT);
      const reponses = await Promise.all(lot.map(async function (srv) {
        if (!srv || !srv.id) return null;
        try {
          const one = JSON.parse(await fetchPage(
            api + "?mode=server&season=" + season + "&episode=" + episode +
            "&server=" + encodeURIComponent(srv.id), pageUrl));
          return { one: one, label: srv.label };
        } catch (e) { return null; }
      }));
      for (const r of reponses) {
        if (!r) continue;
        const s1 = r.one && r.one.server;
        if (s1 && s1.url) push(s1.url, s1.label || r.label);
      }
    }
  }
  const urls = cibles.map(function (c) { return c.url; });
  const etiqueter = function (liens, label) {
    if (!label) return liens;
    const langue = audioLangOf(label);
    for (const link of liens) {
      if (!link) continue;
      if (!link.audioLang || link.audioLang === "VO") {
        if (langue) link.audioLang = langue;
      }
      if (label) link.server = label;
    }
    return liens;
  };
  const out = [];
  /* Résolution des lecteurs par paquets : huit serveurs l'un après l'autre,
   * avec un hébergeur qui met une seconde, faisaient 10 s de « recherche des
   * serveurs » sur la fiche (mesuré sur coflix). */
  for (let debut = 0; debut < cibles.length; debut += LECTEURS_PAR_LOT) {
    const lot = cibles.slice(debut, debut + LECTEURS_PAR_LOT);
    const resultats = await Promise.all(lot.map(async function (cible) {
      const url = cible.url;
      if (/\.(m3u8|mp4)(\?|$)/i.test(url) || /\/hls\?/i.test(url)) {
        // Le proxy rend un flux HLS dont l'adresse ne finit pas par .m3u8.
        return [linkObject(url, "", pageUrl, /\/hls\?/i.test(url) ? "HLS" : "")];
      }
      // Sinon c'est un lecteur (vidzy, voe, vidmoly, playmogo…) : on le résout.
      try { return await resolveEmbedDeep(url, pageUrl, 1); } catch (e) { return []; }
    }));
    for (let i = 0; i < resultats.length; i++) {
      out.push.apply(out, etiqueter(resultats[i] || [], lot[i].label));
    }
    // De quoi lire dans les langues proposées : on n'attend pas les suivants.
    if (out.length >= LIENS_AVANT_ARRET) break;
  }
  if (out.length) log("cfx : " + out.length + " flux sur " + urls.length + " serveur(s)");
  return out;
}

/* ------------------------------------------------------------------ */
/* Movix (movix.ninja & miroirs) : l'API du site, pas le HTML.         */
/*                                                                     */
/* La fiche est une page React : aucun lecteur dans le HTML, même      */
/* rendu. Mais le site interroge sa propre API, et elle est publique : */
/*                                                                     */
/*   GET https://api.<domaine>/api/links/{type}/{id}                   */
/*   GET https://api.<domaine>/api/tmdb/{type}/{id}    -> iframe_src,  */
/*                                                        player_links */
/*   GET https://api.<domaine>/api/fstream/...         -> players      */
/*        {VFQ:[], VFF:[], VOSTFR:[…], Default:[…]}                    */
/*   … idem /wiflix/, /cpasmal/, /purstream/, /swiftflow/, /kisskh/,   */
/*     /drama/                                                         */
/*                                                                     */
/* C'est la méthode des extensions CloudStream FR (Cs-Karma « Movix ») */
/* : elles n'ouvrent jamais la page, elles lisent ces points d'entrée. */
/* On récolte les adresses de lecteurs (avec leur langue quand la clé   */
/* la donne) et le moteur les résout comme n'importe quel lecteur.     */
async function movixApiLinks(pageUrl) {
  const m = /\/(movie|tv)\/(\d+)/i.exec(String(pageUrl || ""));
  if (!m) return [];
  const type = m[1].toLowerCase();
  const id = m[2];
  const base = (SITE.base || "https://movix.ninja").replace(/\/+$/, "");
  const u = analyserUrl(pageUrl);
  const host = (u && u.hostname) || "movix.ninja";
  const apibase = "https://api." + host.replace(/^www\./, "") + "/api";
  const query = String(u && u.search ? u.search : "").replace(/^\?/, "");
  const suffix = query ? "?" + query : "";
  const headers = JSON.stringify({
    Referer: base + "/",
    Origin: base,
    Accept: "application/json, text/plain, */*",
  });
  const endpoints = [
    ["Movix", "/links/" + type + "/" + id + suffix],
    ["Tmdb", "/tmdb/" + type + "/" + id + suffix],
    ["FStream", "/fstream/" + type + "/" + id + (type === "tv" ? suffix : "")],
    ["Wiflix", "/wiflix/" + type + "/" + id + (type === "tv" ? suffix : "")],
    ["Cpasmal", "/cpasmal/" + type + "/" + id + (type === "tv" ? suffix : "")],
    ["SwiftFlow", "/swiftflow/" + type + "/" + id + (type === "tv" ? suffix : "")],
    ["KissKh", "/kisskh/" + type + "/" + id + suffix],
    ["Purstream", "/purstream/" + (type === "movie" ? "movie" : "tv") + "/" + id + "/stream" + (type === "tv" ? suffix : "")],
  ];
  const out = [];
  const seen = new Set();
  const pousser = function (url, server, langue) {
    const propre = urlFluxPropre(String(url || "").replace(/\\\//g, "/"));
    if (!propre || seen.has(propre)) return;
    seen.add(propre);
    const lien = linkObject(propre, "", base + "/");
    lien.server = server;
    if (langue) lien.audioLang = langue;
    out.push(lien);
  };
  // Récursif : les charges utiles imbriquent joueurs, sources et iframes à
  // des profondeurs différentes selon l'hôte interrogé.
  const recolter = function (valeur, serveur, langue, profondeur) {
    if (valeur == null || profondeur > 4) return;
    if (typeof valeur === "string") {
      if (/^https?:\/\//i.test(valeur) && /\.(m3u8|mp4)(\?|$)/i.test(valeur)) pousser(valeur, serveur, langue);
      else if (/^https?:\/\//i.test(valeur) && /\/(embed|e\/|embed-|player|stream)/i.test(valeur)) pousser(valeur, serveur, langue);
      return;
    }
    if (Array.isArray(valeur)) {
      for (const v of valeur) recolter(v, serveur, langue, profondeur + 1);
      return;
    }
    if (typeof valeur === "object") {
      const lang = valeur.language || valeur.lang || valeur.audioLang || langue;
      // L'API de Movix écrit « French », « VOSTFR », « VFQ »… : les noms de
      // langues en clair ne sont pas reconnus par `audioLangOf`, on les traduit.
      const NOMS = { french: "VF", francais: "VF", "français": "VF", vf: "VF",
        vostfr: "VOSTFR", vosten: "VOSTEN", vfq: "VFQ", vff: "VFF", vo: "VO",
        english: "EN", anglais: "EN", default: "", multi: "MULTI" };
      const brut = String(lang || "").trim().toLowerCase();
      const etiquete = audioLangOf(String(lang || "")) || (NOMS[brut] || "");
      const srv = serveur + (valeur.player ? " · " + valeur.player : "");
      for (const cle of Object.keys(valeur)) {
        // Les clés de langue des « players » portent l'information.
        if (/^(vfq|vff|vostfr|vf|vo|default|multi)$/i.test(cle)) {
          recolter(valeur[cle], srv, audioLangOf(cle), profondeur + 1);
        } else {
          recolter(valeur[cle], srv, etiquete, profondeur + 1);
        }
      }
    }
  };
  for (const [serveur, chemin] of endpoints) {
    try {
      const body = await fetchPage(apibase + chemin, base + "/");
      if (!body || body.length > 4000000) continue;
      if (!/\.(m3u8|mp4)|\/embed|player|players|links|iframe_src|sources/i.test(body)) continue;
      let data = null;
      try { data = JSON.parse(body); } catch (e) { continue; }
      recolter(data, serveur, "", 0);
    } catch (e) {
      if (isChallenge(e)) continue;
      log("movix " + serveur + " : " + e);
    }
  }
  if (out.length) log("movix : " + out.length + " lecteur(s) via l'API du site");
  return out;
}


/**
 * xmoviesforyou — le lecteur ne publie RIEN dans la page : un script inline
 * déclare `STREAM = { videoId: "1798…", target: "dedi_1" }` puis interroge
 * `/api/stream/<videoId>?target=<target>&server=<n>`, qui rend l'URL HLS.
 *
 * Mesuré : la fiche n'a que des `iframe` publicitaires (adtng, septaent) ; les
 * quatre « lecteurs » trouvés par le moteur étaient donc des publicités, et la
 * source comptait comme « sans serveur ». Le CDN, lui, exige un en-tête
 * `Origin` : `linkObject` le pose déjà.
 */
async function xmfuLinks(page, pageUrl) {
  const id = /videoId\s*:\s*"([0-9]+)"/.exec(page);
  if (!id) return [];
  const target = (/target\s*:\s*"([^"]+)"/.exec(page) || [0, "dedi_1"])[1];
  const base = (SITE.base || "https://xmoviesforyou.com").replace(/\/$/, "");
  const out = [];
  for (const serveur of [1, 2]) {
    try {
      const api = base + "/api/stream/" + encodeURIComponent(id[1]) +
        "?target=" + encodeURIComponent(target) + "&server=" + serveur;
      const reponse = JSON.parse(await fetchPage(api, pageUrl));
      if (reponse && reponse.url) {
        const lien = linkObject(reponse.url, "", pageUrl, "HLS");
        lien.server = SITE.name + (serveur > 1 ? " (serveur " + serveur + ")" : "");
        out.push(lien);
      }
    } catch (e) {
      log("xmfu serveur " + serveur + " : " + e);
    }
  }
  return out;
}

async function siteSpecificLinks(page, pageUrl) {
  if (SITE.movixApi || /movix\.(ninja|taxi|men|watch)/i.test(SITE.base || "") ||
      /movix\.(ninja|taxi|men|watch)/i.test(String(pageUrl || ""))) {
    try {
      const mv = await movixApiLinks(pageUrl);
      if (mv.length) return mv;
    } catch (e) {
      log("movix api : " + e);
    }
  }
  if (/xmoviesforyou\./i.test(String(pageUrl || "")) || /xmoviesforyou\./i.test(SITE.base || "")) {
    try {
      const xm = await xmfuLinks(page, pageUrl);
      if (xm.length) return xm;
    } catch (e) {
      log("xmfu : " + e);
    }
  }
  try {
    const cfx = await cfxPlayerLinks(page, pageUrl);
    if (cfx.length) return cfx;
  } catch (e) {
    log("cfx : " + e);
  }
  if (/18eu\.net/i.test(SITE.base)) {
    const links = await eighteenEuLinks(page, pageUrl);
    if (links.length) return links;
  }
  const candidates = [];
  try {
    candidates.push.apply(candidates, kvsLinks(page, pageUrl));
  } catch (e) { log("kvs : " + e); }
  try {
    candidates.push.apply(candidates, streamDataLinks(page, pageUrl));
  } catch (e) { log("stream_data : " + e); }
  try {
    candidates.push.apply(candidates, youjizzLinks(page, pageUrl));
  } catch (e) { log("youjizz : " + e); }
  try {
    candidates.push.apply(candidates, fullpornerLinks(page, pageUrl));
  } catch (e) { log("fullporner : " + e); }
  if (candidates.length > 0) return candidates;

  if (SITE.id.indexOf("javtiful") >= 0) {
    const links = await javtifulLinks(page, pageUrl);
    if (links.length > 0) return links;
  }
  if (SITE.id.indexOf("tubepornclassic") >= 0) {
    const links = await tubePornClassicLinks(pageUrl);
    if (links.length > 0) return links;
  }
  if (SITE.id.indexOf("sxyprn") >= 0) {
    const links = await sxyprnLinks(page, pageUrl);
    if (links.length > 0) return links;
  }
  return [];
}


// ---------------------------------------------------------------------
// Extracteurs d'hébergeurs intégrés : tous les serveurs, sans dépendre
// du pack extracteurs. Packer Dean Edwards, base64, iframes imbriquées,
// motifs Doodstream / Streamtape / Pixeldrain / Dailymotion.
// ---------------------------------------------------------------------

function unpackPacker(page) {
  const out = [];
  const re = /eval\(function\(p,a,c,k,e,[dr]\)\{[\s\S]*?\}\('([\s\S]*?)',(\d+),(\d+),'([^']*)'\.split\('\|'\)/g;
  let m;
  while ((m = re.exec(page)) !== null) {
    try {
      let payload = m[1].replace(/\\'/g, "'").replace(/\\\\/g, "\\");
      const radix = Number(m[2]);
      const count = Number(m[3]);
      const words = m[4].split("|");
      const encode = function (n) {
        return (n < radix ? "" : encode(Math.floor(n / radix))) +
          ((n = n % radix) > 35 ? String.fromCharCode(n + 29) : n.toString(36));
      };
      const dict = {};
      for (let i = count - 1; i >= 0; i--) {
        dict[encode(i)] = words[i] || encode(i);
      }
      payload = payload.replace(/\b\w+\b/g, function (w) {
        return dict[w] || w;
      });
      out.push(payload);
    } catch (e) {}
  }
  return out.join("\n");
}

function base64Blobs(page) {
  const out = [];
  const re = /["']([A-Za-z0-9+/=_-]{40,})["']/g;
  let m;
  let n = 0;
  while ((m = re.exec(page)) !== null && n < 40) {
    try {
      const decoded = bytesToUtf8(base64UrlDecodeBytes(m[1]));
      if (/https?:\/\//.test(decoded) && /\.(m3u8|mp4|webm)/i.test(decoded)) {
        out.push(decoded);
        n++;
      }
    } catch (e) {}
  }
  return out.join("\n");
}

async function hostSpecificLinks(embed, body, pageUrl) {
  const out = [];
  const host = (/^https?:\/\/([^/]+)/i.exec(embed) || [])[1] || "";
  // Doodstream : /pass_md5/<id>/<token> puis suffixe aléatoire.
  const pass = /\/pass_md5\/([^"'\s]+)/.exec(body);
  if (pass) {
    try {
      const base = "https://" + host + "/pass_md5/" + pass[1];
      const got = await fetchPage(base, embed);
      const suffix = Math.random().toString(36).slice(2, 12);
      const token = pass[1].split("/").pop();
      if (/^https?:\/\//.test(got.trim())) {
        out.push(linkObject(got.trim() + suffix + "?token=" + token, "", embed));
      }
    } catch (e) {}
  }
  // crawl.team (VLXX) : JWPlayer dont la « source » est une playlist HLS
  // servie sous une adresse SANS extension (`…/video/<id>?format=play&t=…`).
  // Le simple fait de la demander rend le `#EXTM3U` : aucun déchiffrement.
  if (/crawl\.team/i.test(host)) {
    const fl = /file\s*:\s*["'](https?:[^"']+)["']/.exec(body.replace(/&amp;/g, "&"));
    if (fl) {
      const url = fl[1].replace(/&amp;/g, "&");
      try {
        const pl = await fetchPage(url, embed);
        if (/^#EXTM3U/i.test(pl.replace(/^\s+/, ""))) {
          const lien = linkObject(url, "", embed);
          lien.streamType = "HLS";
          out.push(lien);
        }
      } catch (e) {}
    }
  }
  // Streamtape : get_video dans le JS de la page.
  const gv = /get_video\?[^"'\s]+/.exec(body.replace(/&amp;/g, "&"));
  if (gv && /streamtape/i.test(host)) {
    out.push(linkObject("https://" + host + "/" + gv[0], "", embed));
  }
  // Pixeldrain : API publique.
  const pd = /pixeldrain\.com\/u\/([A-Za-z0-9]+)/.exec(embed);
  if (pd) {
    out.push(linkObject("https://pixeldrain.com/api/file/" + pd[1] + "?download", "", embed));
  }
  // Dailymotion : métadonnées publiques.
  const dm = /dailymotion\.com\/(?:embed\/video|video)\/([A-Za-z0-9]+)/.exec(embed);
  if (dm) {
    try {
      const meta = JSON.parse(await fetchPage(
        "https://www.dailymotion.com/player/metadata/video/" + dm[1], embed));
      const quals = (meta && meta.qualities) || {};
      for (const q of Object.keys(quals)) {
        for (const item of quals[q] || []) {
          if (item && item.url) out.push(linkObject(item.url, q + "p", embed));
        }
      }
    } catch (e) {}
  }
  // Lecteur JWPlayer avec API JSON : var API_URL = "https://.../url.php?id=.."
  const apiUrl = /API_URL\s*=\s*["'](https?:\/\/[^"']+)["']/.exec(body);
  if (apiUrl) {
    try {
      const data = JSON.parse(await fetchPage(apiUrl[1].replace(/&amp;/g, "&"), embed));
      const urls = [];
      if (data && data.url) urls.push(data.url);
      if (data && data.file) urls.push(data.file);
      for (const src of (data && data.sources) || []) if (src && (src.file || src.url)) urls.push(src.file || src.url);
      for (const u of urls) out.push(linkObject(u, "", embed));
    } catch (e) {}
  }
  // Lecteur JWPlayer POST ajax_sources.php {vid:hash, alternative, ord}
  if (/ajax_sources\.php/.test(body)) {
    const baseM = /baseURL\s*=\s*["']([^"']+)["']/.exec(body);
    const hashM = /var\s+hash\s*=\s*["']([^"']+)["']/.exec(body);
    const altM = /alternative\s*[:=]\s*["']?([A-Za-z0-9_-]*)/.exec(body);
    if (baseM && hashM) {
      let alternative = altM ? altM[1] : "";
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const form = "vid=" + encodeURIComponent(hashM[1]) +
            "&alternative=" + encodeURIComponent(alternative) + "&ord=" + attempt;
          const raw = await http.post(absUrl(baseM[1], embed) + "ajax_sources.php", form,
            JSON.stringify({ "Content-Type": "application/x-www-form-urlencoded",
              Referer: embed, "X-Requested-With": "XMLHttpRequest" }));
          const data = JSON.parse(raw);
          for (const src of (data && data.source) || []) {
            if (src && src.file) out.push(linkObject(src.file, src.label || "", embed));
          }
          if (out.length || !data || data.status !== false) break;
          if (data.alternative !== undefined) alternative = String(data.alternative);
        } catch (e) { break; }
      }
    }
  }
  await hostResolvers4(out, embed, body, pageUrl);
  return out;
}

/* Quatre lecteurs « hors pack », rétro-conçus page par page le 30/12.
 *
 * Aucun ne rend de flux en HTML statique : il faut rejouer l'échange exact du
 * lecteur. Chacun est appelé par plusieurs sites (nhplayer ×2, puterin/putarin
 * ×2, embedorigin ×2, upbolt ×1 sur l'échantillon mesuré), d'où le traitement
 * ici plutôt que dans une extension.
 *
 * Restent hors d'atteinte : playmogo (Cloudflare Turnstile) et mfw09
 * (captcha_required + challenge signé) — rien à faire sans navigateur.
 */
async function hostResolvers4(out, embed, body, pageUrl) {
  const host = (/^https?:\/\/([^/]+)/i.exec(embed) || [])[1] || "";
  const origin = (/^https?:\/\/[^/]+/i.exec(embed) || [""])[0];

  // 1) nhplayer.com — le lecteur est déjà dans la page, en base64 :
  //    <li data-id="/player.php?vid=<b64 "https://…mp4|<exp>|<sig>">&s=<b64 .srt>">
  const nhAttr = /data-id="([^"]*\bvid=[^"]*)"/i.exec(body);
  if (nhAttr && /nhplayer|data-id=/i.test(host + " " + nhAttr[1])) {
    const vid = (/(?:^|[?&])vid=([A-Za-z0-9+/=_-]+)/.exec(nhAttr[1]) || [])[1];
    if (vid) {
      try {
        const raw = bytesToUtf8(b64StdBytes(vid));
        const url = raw.split("|")[0].trim();
        if (/^https?:\/\//i.test(url)) out.push(linkObject(url, "", embed));
      } catch (e) {}
    }
  }

  // 2) puterin.biz / putarin.xyz — window.__PX = {n, d, v} ; clé à usage unique
  //    servie par /api/pk?n=<n> (32 octets en hexadécimal), puis AES-256-GCM :
  //    d = base64(iv 12 octets || chiffré || tag 16 octets).
  const pxJson = /__PX\s*=\s*(\{[\s\S]{20,4000}?\})\s*;/.exec(body);
  if (pxJson && /puterin|putarin|__PX/i.test(host + " " + pxJson[1])) {
    try {
      const px = JSON.parse(pxJson[1]);
      if (px && px.n && px.d) {
        const keyHex = await fetchPage(origin + "/api/pk?n=" + encodeURIComponent(px.n), embed);
        const key = hexBytes(keyHex);
        const blob = b64StdBytes(px.d);
        const iv = blob.slice(0, 12);
        const cipher = blob.slice(12, Math.max(12, blob.length - 16));
        if (key.length === 32 && cipher.length) {
          const clear = bytesToUtf8(gcmCrypt(key, iv, cipher, [], true).data);
          const cfg = JSON.parse(clear);
          const file = cfg && (cfg.file || cfg.src || cfg.url);
          if (file) {
            out.push(linkObject(absUrl(file, embed), cfg.type === "hls" ? "HLS" : "", embed, cfg.type === "hls" ? "HLS" : ""));
          }
        }
      }
    } catch (e) {}
  }

  // 3) embedorigin.cc — l'URL du m3u8 n'existe qu'après DEUX appels :
  //    a) POST /app/v1/play/<code>/beat {…, view} ouvre la porte publicitaire ;
  //    b) GET /e/<code>?ad=<jeton>&k=<h(jeton)> rend <script id="so-play">JSON.
  //    h() est fournie par la page elle-même (constantes tirées au hasard à
  //    chaque chargement) : on la rejoue, sinon la signature est refusée.
  if (/embedorigin\./i.test(host)) {
    const cfgRaw = /\{"data":\{[\s\S]{40,200000}?\}\}(?=<\/script>)/.exec(body);
    const code = (/\/e\/([A-Za-z0-9]+)/.exec(embed) || [])[1];
    if (cfgRaw && code) {
      try {
        const cfg = JSON.parse(cfgRaw[0]).data;
        const seed = cfg.ad || cfg.rn || cfg.fb || "";
        let k = "";
        try { k = String(new Function("t", cfg.f)(seed)); } catch (e) {}
        if (cfg.view && typeof http !== "undefined" && http.post) {
          const session = Math.random().toString(36).slice(2) + Date.now().toString(36);
          const beat = JSON.stringify({
            session: session, watched_sec: 0, adblock: false, ref: "", pos: 0, len: 0, view: cfg.view,
          });
          try {
            await http.post(origin + "/app/v1/play/" + code + "/beat", beat,
              JSON.stringify(headersFor(embed, { "Content-Type": "application/json", Origin: origin })));
          } catch (e) {}
        }
        const query = [];
        if (cfg.ad) query.push("ad=" + encodeURIComponent(cfg.ad));
        else if (cfg.rn) query.push("rn=" + encodeURIComponent(cfg.rn));
        else if (cfg.fb) query.push("fb=" + encodeURIComponent(cfg.fb));
        if (k) query.push("k=" + k);
        if (query.length) {
          const second = await fetchPage(origin + "/e/" + code + "?" + query.join("&"), embed);
          const so = /id="so-play"[^>]*>([\s\S]*?)<\/script>/i.exec(second);
          if (so) {
            const data = (JSON.parse(so[1]) || {}).data || {};
            for (const cand of [data.hls, data.mp4]) {
              if (cand && /^https?:\/\//i.test(cand)) out.push(linkObject(cand, "", embed));
            }
          }
        }
      } catch (e) {}
    }
  }

  // 4) upbolt.to — formulaire POST /dl {op=embed, file_code, auto=1} : la
  //    réponse est la page du lecteur JW, qui contient l'URL signée du m3u8.
  if (/upbolt\./i.test(host) && typeof http !== "undefined" && http.post) {
    const code = (/\/e\/([A-Za-z0-9]+)/.exec(embed) || [])[1];
    if (code) {
      try {
        const raw = await http.post(origin + "/dl",
          "op=embed&file_code=" + encodeURIComponent(code) + "&auto=1&referer=",
          JSON.stringify({
            "Content-Type": "application/x-www-form-urlencoded",
            Referer: embed, Origin: origin,
          }));
        const src = /sources\s*:\s*\[\s*\{\s*file\s*:\s*"([^"]+)"/i.exec(raw) ||
          /file\s*:\s*"(https?:[^"]+\.m3u8[^"]*)"/i.exec(raw);
        if (src) out.push(linkObject(src[1].replace(/\\\//g, "/"), "", embed));
      } catch (e) {}
    }
  }

  // 5) Vidara (vidara.so / vidara.to et ses miroirs, ex. ogbnequ.com) — la page
  //    renvoie vers un miroir (« var MIRROR = … »), puis
  //    POST /api/stream {filecode, device, codecs} rend {streaming_url}.
  //    Le pack connaît le domaine mais pas cet échange : il ne rendait rien.
  if (/vidara\.|ogbnequ\./i.test(host) || /var\s+MIRROR\s*=/.test(body)) {
    const code = (/\/e\/([A-Za-z0-9]+)/.exec(embed) || [])[1];
    const mirror = (/var\s+MIRROR\s*=\s*['"]([^'"]+)['"]/.exec(body) || [])[1] || "";
    const mirrorBase = mirror ? (/^https?:\/\/[^/]+/i.exec(mirror) || [""])[0] : origin;
    if (code && mirrorBase && typeof http !== "undefined" && http.post) {
      try {
        const raw = await http.post(mirrorBase + "/api/stream",
          JSON.stringify({ filecode: code, device: "web", codecs: ["av1"] }),
          JSON.stringify({
            "Content-Type": "application/json",
            Referer: mirrorBase + "/e/" + code, Origin: mirrorBase,
          }));
        const data = JSON.parse(raw);
        const url = data && (data.streaming_url || data.stream_url || data.url);
        if (url) out.push(linkObject(absUrl(url, mirrorBase), "", embed, "HLS"));
      } catch (e) {}
    }
  }
  return out;
}

/* Bruit : images, CDN, analytics, réseaux sociaux.
 *
 * Mesuré sur les 168 sources « catalogue lu, aucun flux » : 1300 tentatives
 * d'extraction dont la majorité portaient sur des affiches TMDB, des pixels
 * de mesure (mc.yandex.ru) ou des boutons de partage. Chaque tentative coûte
 * un aller-retour réseau et peut faire expirer les vraies pistes.
 */
const NOISE_BRAND = /(tmdb|ytimg|youtube|youtu\.be|facebook|fbcdn|twitter|twimg|instagram|tiktok|pinterest|reddit|discord|telegram|whatsapp|google|gstatic|doubleclick|googletagmanager|google-analytics|yandex|mail\.ru|vk\.com|jsdelivr|unpkg|bootstrapcdn|cdnjs|cloudflare|fontawesome|gravatar|imdb|allocine|cinematerial|omdbapi|sentry|hotjar|mixpanel|analytics|exoclick|popads|juicyads|trafficjunky|dorcel)/i;
const NOISE_EXT = /\.(jpe?g|png|gif|webp|svg|ico|bmp|avif|css|js|woff2?|ttf|eot|mp3|wav|vtt|srt)(\?|#|$)/i;


/**
 * Un « lecteur embarqué » doit être une page, pas un visuel.
 *
 * Le ramassage remontait des affiches TMDB (`image.tmdb.org/t/p/w600…`) et des
 * compteurs analytics, comptés comme autant de lecteurs : la sonde annonçait
 * « 8 lecteurs embarqués » sur des fiches qui n'en avaient aucun, et le journal
 * envoyait chercher un extracteur pour une image JPEG. On filtre à la source.
 */
function isEmbedCandidate(url) {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  const clean = url.split(/[?#]/)[0];
  if (/\.(jpe?g|png|gif|webp|svg|ico|bmp|avif|css|js|json|woff2?|ttf)$/i.test(clean)) return false;
  if (/image\.tmdb\.org|img\.fullhdfilmizlesene|\/poster\/|\/posters\/|mc\.yandex\.ru|google-analytics|googletagmanager|gravatar|doubleclick/i.test(url)) return false;
  if (/youtube\.com\/(watch|results)\b|youtu\.be\//i.test(url)) return false;
  // Lecteurs YouTube intégrés et boutons de partage : ce ne sont pas des flux,
  // et les compter comme « lecteurs » faisait croire à un lecteur présent
  // (documentaires : 25 embeds YouTube annoncés pour zéro flux).
  if (/youtube(-nocookie)?\.com\/embed/i.test(url)) return false;
  if (/^https?:\/\/(www\.)?(facebook|twitter|x|instagram|tiktok|vk|t\.me)\.com\/(share|sharer|intent|dialog|plugins|share\.php)/i.test(url)) return false;
  // Adresse d'image cachée dans un paramètre (`?bg=https%3A%2F%2F…jpg`) :
  // jav.guru annonçait 5 « lecteurs » qui étaient ses vignettes.
  // Vignette cachée dans un paramètre (`?bg=https%3A%2F%2F…jpg`) : jav.guru
  // annonçait 5 « lecteurs » qui étaient ses vignettes. Mais un vrai lecteur
  // peut AUSSI joindre une vignette : fyptt publie
  // `<iframe src="…/fypttjwstrhls.php?fileid=…&poster=2026/12/vid-….webp">`, et
  // la règle d'origine rejetait tout le lecteur — la fiche annonçait « aucun
  // serveur » alors que le HLS était dans sa page. On ne rejette donc que si le
  // paramètre porte une URL d'image COMPLÈTE, pas un simple nom de fichier
  // rattaché à un chemin de lecteur.
  const paramImage = /[?&](bg|img|image|poster|thumb|cover|avatar|pic)=([^&]*)/i.exec(url);
  if (paramImage) {
    const valeur = paramImage[2];
    const urlComplete = /(?:https?%3A|https?:|%2F%2F)/i.test(valeur);
    const cheminLecteur = /\.php|\/(?:player|players|embed|stream|hls|jw|e)\b/i.test(url.split("?")[0]);
    if (urlComplete || !cheminLecteur) return false;
  }
  // Cadres vides et gabarits non résolus.
  if (/^about:|^javascript:/i.test(url) || /\/embed\/?$/.test(url)) return false;
  return true;
}

function isNoiseUrl(url) {
  const u = String(url || "");
  if (!/^https?:\/\//i.test(u)) return true;
  // L'extension se lit sur le CHEMIN, pas sur la requête : le lecteur de fyptt
  // porte `&poster=…webp` et passait pour une image — `resolveEmbedDeep`
  // s'arrêtait sur `isNoiseUrl` avant même de lire la page, alors que le HLS
  // est dans son `<source>`. Même piège que dans `embedUrlsFrom`.
  if (NOISE_EXT.test(u.split(/[?#]/)[0])) return true;
  let host = "";
  try { host = (analyserUrl(u) || {}).host || ""; if (!host) return true; } catch (e) { return true; }
  host = host.replace(/^www\./, "");
  if (NOISE_BRAND.test(host)) return true;
  if (/\/(pixel|track|tracking|beacon|analytics|stats|impression|counter)(\/|\?|$)/i.test(u)) return true;
  // Bandeaux vidéo publicitaires servis depuis le CDN de la source elle-même
  // (xmoviesforyou : /ads/stripchat-preroll-christmas.mp4). Ils arrivaient dans
  // la liste des serveurs, en tête, avec la qualité « inconnue » : on lançait la
  // publicité en croyant lire l'épisode.
  if (/\/ads?\//i.test(u) || /(preroll|pre-roll|pr?-?roll|vast|sponsor)/i.test(u.split(/[?#]/)[0])) return true;
  // Modèle d'URL non interpolé : le lecteur d'asianpinay & co construit son
  // adresse en JavaScript (`https://cdn.bokepindotv.com/${code}/master.m3u8`)
  // et le texte du gabarit se retrouvait tel quel dans la liste des serveurs :
  // « https://cdn.bokepindotv.com/${code}/master.m3u8 » ne répond jamais.
  if (/\$\{|\{\{|\{[a-z_][a-z0-9_]{1,20}\}|%[sd](?![0-9a-f])/i.test(u)) return true;
  return false;
}

/* ---------------------------------------------------------------------------
 * Relais Frembed : la page /embed/(movie|serie)/<tmdb> ne porte aucun flux.
 * Son API (GET <base>/api/films?id=…&idType=tmdb, avec le Referer de sa propre
 * page) rend link1..link8 (+ variantes vostfr/vo) ; chaque linkN n'est pas une
 * adresse de vidéo mais une REDIRECTION vers un hébergeur, et c'est cet
 * hébergeur qui porte le flux.
 *
 * Le pack d'extracteurs de l'application suit ces redirections une par une.
 * Mesuré le 2026-12-29 sur HDSS (frvideosrc -> frembed) : quatre serveurs =
 * 4,5 s, alors que le pack en annonce jusqu'à 24. La recherche des serveurs
 * devenait plus longue que le chargement de la fiche. On les suit donc par
 * paquets de quatre, et on s'arrête dès qu'on a de quoi lire.
 * ------------------------------------------------------------------------- */
const FREM_HOTE = /(?:^|\.)frembed\.[a-z]+$/i;
const FREM_LOT = 4;
const FREM_MAX_RELS = 10;

function hoteDe(url) {
  const u = analyserUrl(url);
  return (u && u.hostname) || "";
}

/* Suit une redirection et rend l'adresse finale, sans perdre le Referer de la
 * page de lecture : l'API de Frembed refuse tout ce qui vient d'ailleurs. */
async function fremHop(url, referer) {
  const headers = JSON.stringify(headersFor(referer));
  try {
    const raw = await http.getFull(url, headers);
    const res = JSON.parse(raw);
    return { code: res.code || 0, finalUrl: String(res.finalUrl || ""), body: String(res.body || "") };
  } catch (e) {
    if (isChallenge(e)) throw e;
    log("relais frembed injoignable : " + url + " (" + e + ")");
    return null;
  }
}

async function frembedLinks(url, referer) {
  const m = /\/embed\/(movie|serie)\/(\d+)/i.exec(String(url || ""));
  if (!m) return [];
  const genre = m[1].toLowerCase();
  const id = m[2];
  const base = (/^https?:\/\/[^/]+/i.exec(String(url)) || ["", "https://frembed.blog"])[0];
  const pageReferer = base + (genre === "serie" ? "/series?id=" + id : "/films?id=" + id);
  let chemin = "/api/films?id=" + id + "&idType=tmdb";
  if (genre === "serie") {
    const sa = (/[?&]sa=(\d+)/.exec(url) || [])[1] || "1";
    const epi = (/[?&]epi=(\d+)/.exec(url) || [])[1] || "1";
    chemin = "/api/series?id=" + id + "&sa=" + sa + "&epi=" + epi + "&idType=tmdb";
  }
  let meta = null;
  try {
    const body = await fetchPage(base + chemin, pageReferer);
    meta = JSON.parse(body);
  } catch (e) {
    if (isChallenge(e)) throw e;
    return [];
  }
  if (!meta || meta.error) return [];

  const rels = [];
  for (let i = 1; i <= 8; i++) {
    for (const suffixe of ["", "vostfr", "vo"]) {
      const v = meta["link" + i + suffixe];
      if (v) rels.push(String(v));
    }
  }
  if (Array.isArray(meta.links)) {
    for (const it of meta.links.slice(0, 24)) {
      if (it && typeof it.url === "string" && it.url) rels.push(it.url);
    }
  }
  const vus = new Set();
  const cibles = [];
  for (const rel of rels) {
    const cible = absUrl(rel, base);
    if (!cible || vus.has(cible)) continue;
    vus.add(cible);
    cibles.push(cible);
    if (cibles.length >= FREM_MAX_RELS) break;
  }
  if (!cibles.length) return [];

  const out = [];
  const dejaVu = new Set();
  for (let i = 0; i < cibles.length; i += FREM_LOT) {
    const lot = cibles.slice(i, i + FREM_LOT);
    const resultats = await Promise.all(lot.map(async function (cible) {
      const hop = await fremHop(cible, pageReferer);
      if (!hop || !/^https?:\/\//i.test(hop.finalUrl)) return [];
      const hote = hoteDe(hop.finalUrl);
      if (!hote || FREM_HOTE.test(hote)) return [];   // pas de redirection : rien à lire
      try {
        return await resolveEmbedDeep(hop.finalUrl, pageReferer, 1);
      } catch (e) {
        if (isChallenge(e)) throw e;
        return [];
      }
    }));
    for (const liens of resultats) {
      for (const link of liens || []) {
        if (link && link.url && !dejaVu.has(link.url)) {
          dejaVu.add(link.url);
          out.push(link);
        }
      }
    }
    if (out.length >= 4) break;   // assez de serveurs pour lire et choisir
  }
  if (out.length) log("frembed : " + out.length + " flux sur " + cibles.length + " relais");
  return out;
}

/* ------------------------------------------------------------------ */
/* ABYSSPLAYER (ex-Hydrax) — le lecteur chiffre son propre blob.       */
/*                                                                     */
/* La page ne contient aucun flux : elle publie un blob `datas` en     */
/* base64 dont le champ `media` est chiffré (AES-256-CTR, clé dérivée  */
/* de `<user_id>:<slug>:<md5_id>`), et le fichier lui-même a ses 64 Kio */
/* de tête chiffrés de la même façon. L'APPLICATION sait déjà faire    */
/* tout cela (`dev.endlesssea.core.abyss.EsAbyss`, partagé par le      */
/* lecteur et le moteur de téléchargement). L'extension n'a donc rien  */
/* à déchiffrer : elle passe la page sous la forme d'un lien           */
/* `esabyss://abyss/<charge base64url>` et l'application s'en charge.  */
/*                                                                     */
/* Mesuré sur banglaplex (`abyssplayer.com/FOhXD2mOz`, 10 931 octets) */
/* et plextream : sans cette chaîne, la fiche s'ouvrait sur « aucun    */
/* serveur » alors que le flux existait.                               */
const HOTES_ABYSS = /^(?:[a-z0-9-]+\.)*(?:abyssplayer\.com|abysscdn\.com|abyss\.to|hydrax\.net)$/i;

function base64UrlDe(texte) {
  const TAB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const octets = [];
  const s = String(texte);
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) octets.push(c);
    else if (c < 0x800) octets.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else octets.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  let sortie = "";
  for (let i = 0; i < octets.length; i += 3) {
    const a = octets[i], b = octets[i + 1], c = octets[i + 2];
    const n = (a << 16) | ((b || 0) << 8) | (c || 0);
    sortie += TAB[(n >> 18) & 63] + TAB[(n >> 12) & 63];
    sortie += i + 1 < octets.length ? TAB[(n >> 6) & 63] : "";
    sortie += i + 2 < octets.length ? TAB[n & 63] : "";
  }
  return sortie.replace(/\+/g, "-").replace(/\//g, "_");
}

function base64De(texte) {
  const TAB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const s = String(texte || "").replace(/[-_]/g, function (c) { return c === "-" ? "+" : "/"; }).replace(/[^A-Za-z0-9+/=]/g, "");
  let bits = 0, valeur = 0, sortie = "";
  for (let i = 0; i < s.length; i++) {
    const c = s.charAt(i);
    if (c === "=") break;
    const idx = TAB.indexOf(c);
    if (idx < 0) continue;
    valeur = (valeur << 6) | idx;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      sortie += String.fromCharCode((valeur >> bits) & 0xff);
    }
  }
  return sortie;
}

function lienAbyss(pageUrl, referer) {
  const charge = JSON.stringify({ k: "p", u: pageUrl, r: referer || "" });
  return "esabyss://abyss/" + base64UrlDe(charge);
}

/* ---------------------------------------------------------------------------
 * Lecteur « pinay / geopf » (asianpinay, pinayflix, bokepindotv, sarapbabe,
 * kantotin, kaltokan, pinaytg, katorsex, dramabox, et les mêmes sur
 * cdn.geopf.com).
 *
 * Sa page ne publie aucun flux : c'est du JavaScript qui assemble l'adresse à
 * partir de son propre CHEMIN. Mesuré le 2026-12-29 sur asianpinay :
 *   /asianpinay/bHVub2tfMjAyNl8xMDgwcDo1Mz…
 *     -> https://cdn1.asianpinay.com/<code>/master.m3u8
 * Le moteur lisait le gabarit du script et proposait « ${code} » comme serveur.
 *
 * Le tableau ci-dessous est copié du routeur du lecteur lui-même ; il est donc
 * à revérifier si un site change de CDN (le lecteur le dit dans son propre
 * code, la page reste lisible même quand le flux ne l'est plus).
 * ------------------------------------------------------------------------- */
const GEOPF_HLS = {
  asianpinay: "https://cdn1.asianpinay.com",
  pinayflix: "https://cdn.pinayflix.xxx",
  pinayflixtv: "https://cdn.pinayflix.xxx",
  bokepindotv: "https://cdn.bokepindotv.com",
  pinayporn: "https://cdn.pinayporn.cc",
  sarapbabe: "https://cdn.sarapbabe.cc",
  pinaytg: "https://cdn.pinaytg.com",
  kaltokan: "https://cdn.kaltokan.cc",
  kantotin: "https://cdn.kantotin.com.ph",
  katorsex: "https://cdn.katorsex.cc",
};

/* Vrai si la page est bien ce lecteur-là (et pas seulement une URL qui y
 * ressemble) : son script contient `finalSrc` et le routeur `cdn-downloads`. */
function estLecteurGeopf(body) {
  const b = String(body || "");
  if (!/finalSrc\s*=/.test(b)) return false;
  return /cdn-downloads|cdn\.geopf\.com|HLS_SITES/i.test(b);
}

function pourcentDechiffre(texte) {
  return String(texte || "").replace(/%([0-9a-f]{2})/gi, function (m, hex) {
    return String.fromCharCode(parseInt(hex, 16));
  });
}

function geopfLinks(embed, body, pageUrl) {
  if (!estLecteurGeopf(body)) return [];
  const u = analyserUrl(embed) || {};
  const parts = String(u.pathname || "").split("/").filter(Boolean);
  if (parts.length < 2) return [];
  const first = pourcentDechiffre(parts[0]);
  const code = pourcentDechiffre(parts[1]);

  // Dramabox : /dramabox/<drama>/<episode>
  if (first === "dramabox") {
    if (!parts[2]) return [];
    const drame = pourcentDechiffre(parts[2]);
    return [linkObject("https://cdn.dramabx.com/" + code + "/" + drame + "/master.m3u8", "", embed, "HLS")];
  }

  // <site>_<serveur> : MP4 sur geopf, l'identifiant peut être un base64 qui
  // porte lui-même un `<video src="…">` (post_id=…&type=video&tag=…).
  const underscore = /^([a-z0-9]+)_(\d+)$/i.exec(first);
  if (underscore) {
    const cdn = underscore[2] === "2" ? "cdn2.geopf.com" : "cdn.geopf.com";
    const clair = pourcentDechiffre(base64De(code));
    const dans = /src\s*=\s*["']?([^"'\s>]+)/i.exec(clair);
    if (dans && /^https?:\/\//i.test(dans[1])) {
      const url = dans[1].replace(/&amp;/g, "&");
      return [linkObject(url, qualityOf(url), embed, /\.m3u8/i.test(url) ? "HLS" : "MP4")];
    }
    return [linkObject("https://" + cdn + "/" + underscore[1] + "/" + code + ".mp4", "", embed, "MP4")];
  }

  // Packs HLS connus
  const base = GEOPF_HLS[first.toLowerCase()];
  if (base) return [linkObject(base + "/" + code + "/master.m3u8", "", embed, "HLS")];

  // Défaut du lecteur : « George / Magixz », dossiers dans cdn-downloads.
  return [linkObject("https://cdn.geopf.com/cdn-downloads/" + first + "/" + code + "/master.m3u8", "", embed, "HLS")];
}

async function resolveEmbedDeep(embed, pageUrl, depth) {
  const out = [];
  if (isNoiseUrl(embed)) return out;

  /* NHPlayer — le lecteur d'animeidhentai et de ses clones. Sa page ne pose
   * aucun flux lisible : chaque serveur est un `<li data-id="/player.php?vid=<b64>">`
   * et le base64 contient `<url mp4>|<expiration>|<signature>`. Mesuré le
   * 2026-12-29 : `…/v/9oZHa2HbvIdr005/` → `https://r2.1hanime.com/sakura-saku-
   * chiru-hanabira-2.mp4`. Sans ce décodage, la source restait « aucun serveur ». */
  if (/^(?:[a-z0-9-]+\.)*nhplayer\.com$/i.test(hoteDe(embed))) {
    try {
      const page = await fetchPage(embed, pageUrl);
      const liens = [];
      const re = /data-id=["']([^"']*vid=([A-Za-z0-9_\-+/=]+)[^"']*)["']/gi;
      let m;
      while ((m = re.exec(page)) !== null) {
        const clair = base64De(m[2]);
        const mp4 = clair.split("|")[0];
        if (!/^https?:\/\//i.test(mp4) || /\.(?:mp4|m3u8|webm)(?:\?|$)/i.test(mp4) === false) continue;
        liens.push({
          url: mp4,
          streamType: /\.m3u8/i.test(mp4) ? "HLS" : "MP4",
          quality: qualityOf(mp4),
          server: "NHPlayer",
          headers: linkHeaders(mp4, embed),
          subtitles: [],
          audioLang: "VO",
        });
      }
      if (liens.length) {
        log("nhplayer : " + liens.length + " flux décodé(s)");
        return liens;
      }
    } catch (e) {
      if (isChallenge(e)) throw e;
      log("nhplayer illisible : " + e);
    }
  }

  if (HOTES_ABYSS.test(hoteDe(embed))) {
    log("abyssplayer : page passée à l'application (" + String(embed).slice(0, 80) + ")");
    return [{
      url: lienAbyss(embed, pageUrl),
      streamType: "MP4",
      quality: "UNKNOWN",
      server: "Abyss",
      headers: {},
      subtitles: [],
      audioLang: "VO",
    }];
  }

  // Frembed : chaine dediee, par paquets (voir frembedLinks). Le pack la traite
  // relais par relais, ce qui coutait plusieurs secondes par fiche française.
  if (FREM_HOTE.test(hoteDe(embed))) {
    const frem = await frembedLinks(embed, pageUrl);
    if (frem.length) return frem;
  }

  // Une adresse qui *est* déjà le fichier vidéo n'est pas un lecteur : inutile
  // d'aller la télécharger pour y chercher un flux (Porn300 :
  // « cdnst4.porn300.com/videos/…mp4?secure=… » arrivait ici comme « lecteur »
  // et la requête sur le fichier ne rendait rien).
  if (/\.(m3u8|mp4|webm)(\?|#|$)/i.test(embed) && !isPlaceholderStream(embed, pageUrl)) {
    return [{
      url: embed,
      streamType: /\.m3u8/i.test(embed) ? "HLS" : "MP4",
      quality: qualityOf(embed),
      server: SITE.name,
      headers: linkHeaders(embed, pageUrl),
      subtitles: [],
      audioLang: "VO",
    }];
  }
  const seen = new Set();
  const addAll = function (links) {
    for (const link of links || []) {
      if (link && link.url && !seen.has(link.url)) {
        seen.add(link.url);
        out.push(link);
      }
    }
  };
  let body = "";
  try {
    body = await fetchPage(embed, pageUrl);
  } catch (e) {
    if (isChallenge(e)) throw e;
    return out;
  }
  const enriched = body + "\n" + unpackPacker(body) + "\n" + base64Blobs(body);
  // Lecteur « pinay / geopf » : son adresse se DÉDUIT du chemin, le gabarit du
  // script ne doit jamais être pris pour un flux (il contient `${code}`).
  const geop = geopfLinks(embed, enriched, pageUrl);
  if (geop.length) {
    log("lecteur pinay/geopf : " + geop.length + " flux reconstruit(s) depuis " + hoteDe(embed));
    return geop;
  }
  addAll(directLinksFrom(enriched, embed));
  addAll(await hostSpecificLinks(embed, enriched, pageUrl));
  if (out.length === 0 && depth < 2) {
    for (const inner of embedUrlsFrom(enriched, embed).slice(0, 6)) {
      if (inner === embed) continue;
      addAll(await resolveEmbedDeep(inner, embed, depth + 1));
      if (out.length >= 12) break;
    }
  }
  // Dernier recours : pack extracteurs de l'application s'il est là.
  if (out.length === 0 && typeof extractors !== "undefined" && extractors.resolve) {
    try {
      addAll(JSON.parse(await extractors.resolve(embed, pageUrl)) || []);
    } catch (e) {
      if (isChallenge(e)) throw e;
    }
  }
  return out;
}



async function expandQualities(links, pageUrl) {
  const out = links.slice();
  const seen = new Set(out.map(function (l) { return l.url; }));
  for (const link of links) {
    if (!/\.m3u8(\?|$)/i.test(link.url)) continue;
    try {
      const body = await fetchPage(link.url, pageUrl);
      const lines = body.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        if (!/#EXT-X-STREAM-INF/i.test(lines[i])) continue;
        const res = (/RESOLUTION=\d+x(\d+)/i.exec(lines[i]) || [])[1];
        const bw = (/BANDWIDTH=(\d+)/i.exec(lines[i]) || [])[1];
        let uri = "";
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].trim() && lines[j].trim()[0] !== "#") { uri = lines[j].trim(); break; }
        }
        if (!uri) continue;
        const url = absUrl(uri, link.url);
        if (seen.has(url)) continue;
        seen.add(url);
        out.push(linkObject(url, res ? res + "p" : (bw ? Math.round(Number(bw) / 1000) + "kbps" : ""), pageUrl));
      }
    } catch (e) {}
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Anime-Sama (animes-sama.fr) : le lecteur n'est pas dans la page.     */
/*                                                                     */
/* Chaîne relevée le 30/12 au Playwright sur une saison :              */
/*   1. la page de saison donne `window.__PROFILE.csrf` et les tableaux */
/*      `var eps1 = [...]` (un drapeau par episode et par lecteur) ;    */
/*   2. POST /api/player/sign/<slug>/<saison>/<langue> {ep, lecteur}    */
/*      avec l'en-tete X-CSRF-Token -> une URL /player/... signee ;     */
/*   3. cette page porte data-fallback-url -> page /player/embed?t=...  */
/*      qui EST un lecteur Vidmoly (cdn.staticmoly.me, jwplayer) ;      */
/*   4. le code se lit dans `cv=<code>` ; l'hote vidmoly.biz rend le    */
/*      HLS (vidmoly.to est mort depuis ce reseau).                     */
/* Sans cela l'extension affichait 20 fiches et zero flux.             */
/* ------------------------------------------------------------------ */
const AS_BASE = "https://animes-sama.fr";

function asEpisodeNumbers(body) {
  const m = /window\.__EPISODE_NUMBERS\s*=\s*\[([^\]]*)\]/.exec(body || "");
  if (!m) return [];
  const out = [];
  for (const raw of m[1].split(",")) {
    const n = parseInt(raw, 10);
    if (n > 0 && n < 5000 && out.indexOf(n) < 0) out.push(n);
  }
  return out;
}

function asLecteurFlags(body) {
  const flags = {};
  const re = /var\s+eps(\d+)\s*=\s*\[([^\]]*)\]/g;
  let m;
  while ((m = re.exec(body || "")) !== null) {
    const garde = parseInt(m[1], 10);
    if (!(garde > 0 && garde <= 12)) continue;
    flags[garde] = m[2].split(",").map(function (v) {
      return v.replace(/["\s']/g, "");
    });
  }
  return flags;
}

function asSeasonNumber(url) {
  const m = /\/saison(\d{1,3})\//i.exec(url || "");
  return m ? parseInt(m[1], 10) : 1;
}

function asSeasons(body, pageUrl, title, poster, opts) {
  const numbers = asEpisodeNumbers(body);
  if (numbers.length === 0) return [];
  const flags = asLecteurFlags(body);
  const season = asSeasonNumber(pageUrl);
  const lang = /\/vf\//i.test(pageUrl) ? "VF" : "VOSTFR";
  // Les « saisons » d'Anime-Sama sont des SAGAS d'un seul tenant : la fiche les
  // nomme (« Saga 2 Alabasta [Episode 62 à 143] ») et `window.__EPISODE_NUMBERS`
  // repart de 1 dans chaque saga. On garde donc deux numérotations : `ep`
  // (relatif) part au site pour signer le lecteur, `number` (absolu) est ce que
  // l'utilisateur voit — « épisode 62 », pas « épisode 1 de la saison 2 ».
  const base = (opts && opts.offset) || 0;
  const episodes = numbers.map(function (n) {
    const lecteurs = [];
    for (const key in flags) {
      const list = flags[key];
      if (String(list[n - 1] || "") !== "") lecteurs.push(parseInt(key, 10));
    }
    const shown = base + n;
    return {
      id: pageUrl + "#ep" + n,
      number: shown,
      season: season,
      title: "Épisode " + shown,
      thumbnailUrl: poster,
      audioLang: lang,
      durationMs: null,
      data: hexEncode(JSON.stringify({ url: pageUrl, ep: n, numero: shown, lecteurs: lecteurs, lang: lang })),
    };
  });
  const name = (opts && opts.name) || ("Saison " + season);
  log("anime-sama : " + episodes.length + " épisode(s) sur « " + name + " » (" +
      (base ? "ép. " + (base + 1) + " à " + (base + numbers.length) : "1 à " + numbers.length) + ", " + lang + ")");
  return [{ number: season, name: name + (lang === "VF" ? " — VF" : ""), episodes: episodes }];
}

async function asGet(url, referer, cookie) {
  const extra = Accept => ({ Accept: Accept });
  const headers = JSON.stringify(
    headersFor(referer, cookie ? { Accept: "*/*", Cookie: cookie } : { Accept: "*/*" })
  );
  if (typeof http !== "undefined" && http.getFull) {
    const raw = await http.getFull(url, headers);
    let res = null;
    try { res = JSON.parse(raw); } catch (e) {}
    if (res && typeof res.body === "string") return res.body;
  }
  return await http.get(url, headers);
}

async function asPost(url, payload, referer, csrf, cookie) {
  const extra = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-CSRF-Token": csrf || "",
  };
  if (cookie) extra.Cookie = cookie;
  if (referer) {
    extra.Origin = AS_BASE;
  }
  const headers = JSON.stringify(headersFor(referer, extra));
  if (typeof http !== "undefined" && http.postFull) {
    const raw = await http.postFull(url, JSON.stringify(payload), headers);
    let res = null;
    try { res = JSON.parse(raw); } catch (e) {}
    if (res && typeof res.body === "string") return res.body;
  }
  return await http.post(url, JSON.stringify(payload), headers);
}

/* Lecteurs qu'on sait nommer depuis une page `embed`, quand le site les
 * masque derrière son propre relais. Liste BORNÉE : un hôte absent d'ici ne
 * produit aucun lecteur — on préfère zéro lien à une devinette. */
const AS_HOTES = [
  "vidmoly", "sendvid", "sibnet", "voe.sx", "voe.sx", "voe", "lulustream",
  "luluvdo", "vidsrc", "streamtape", "dood", "filemoon", "uqload", "ok.ru",
  "vk.com", "vk.video", "my.mail.ru", "mail.ru", "ansembed", "smoothpre",
  "vidzy", "morencius", "wishonly", "embedorigin", "lecteurvideo", "emmmmbed",
  "playmogo", "framestream", "cdnly", "flyfile", "oneupload", "vudeo",
];

function asLecteurNom(url) {
  const h = ((/^https?:\/\/([^/]+)/i.exec(String(url || "")) || [])[1] || "").toLowerCase();
  if (!h) return "";
  if (/vidmoly/.test(h)) return "Vidmoly";
  if (/sendvid/.test(h)) return "SendVid";
  if (/sibnet/.test(h)) return "Sibnet";
  if (/voe/.test(h)) return "Voe";
  if (/lulu/.test(h)) return "LuluStream";
  if (/vk\.(com|video)|vk-portal/.test(h)) return "VK Video";
  if (/ok\.ru/.test(h)) return "OkRu";
  if (/mail\.ru/.test(h)) return "MailRu";
  return h.replace(/^www\./, "").split(".")[0];
}

/* Les lecteurs d'une page `embed` d'Anime-Sama.
 *
 * Relevé le 31/12 sur une saison réelle — les cinq lecteurs du site ne sont PAS
 * le même hébergeur, et le code ne connaissait que Vidmoly (`cv=`) :
 *   lecteur 1 → Vidmoly  (cv=<code>)                    → flux HLS lu
 *   lecteur 2 → VK Video (embed en JS, aucun src)       → illisible en HTTP
 *   lecteur 3 → relais publicitaire (page de 128 ko)    → illisible en HTTP
 *   lecteur 4 → réponse de 38 octets (vide)             → rien
 *   lecteur 5 → SendVid  (sendvid.com/embed/<id>)       → flux lu
 * Le lecteur 5 n'était même pas DEMANDÉ : la boucle s'arrêtait à 4.
 */
function asCiblesDans(body, base) {
  const out = [];
  const vu = new Set();
  const push = function (url, serveur) {
    if (!url) return;
    const plein = /^https?:\/\//i.test(url) ? url : base + (url.charAt(0) === "/" ? "" : "/") + url;
    if (vu.has(plein)) return;
    if (!AS_HOTES.some(function (h) { return plein.toLowerCase().indexOf(h) >= 0; })) return;
    vu.add(plein);
    out.push({ url: plein, serveur: serveur || asLecteurNom(plein) });
  };
  const texte = String(body || "");
  // 1) Vidmoly : le code `cv=` est la seule identité du lecteur.
  const cv = /[?&"']cv=([A-Za-z0-9]{8,})/.exec(texte) || /\bcv=([A-Za-z0-9]{8,})/.exec(texte);
  if (cv) push("https://vidmoly.biz/embed-" + cv[1] + ".html", "Vidmoly");
  // 2) SendVid : adresse d'embed explicite.
  const sv = /sendvid\.com\/embed\/([A-Za-z0-9]+)/i.exec(texte);
  if (sv) push("https://sendvid.com/embed/" + sv[1], "SendVid");
  // 3) Sibnet : identifiant dans le chemin ou la requête.
  const sib = /(?:video\.sibnet\.ru\/|sibnet\.ru\/shell\.php\?videoid=)([A-Za-z0-9]{6,})/i.exec(texte);
  if (sib) push("https://video.sibnet.ru/shell.php?videoid=" + sib[1], "Sibnet");
  // 4) Tout autre lecteur reconnu, en iframe ou dans un attribut data-*.
  const re = /(?:src|data-src|data-url|data-embed|href)\s*=\s*["']((?:https?:)?\/\/[^"'\s]{8,300})["']/gi;
  let m;
  while ((m = re.exec(texte)) !== null) {
    const u = m[1];
    if (/\.(?:js|css|png|jpe?g|gif|svg|woff2?)(?:\?|$)/i.test(u)) continue;
    if (!/\/(?:embed|e\/|v\/|video|player|shell\.php)/i.test(u)) continue;
    push(u, "");
    if (out.length > 8) break;
  }
  return out;
}

/* Signature d'un lecteur : POST /api/player/sign → page /player/... signée,
 * dont `data-fallback-url` mène à la page `embed`. On rapporte la PAGE, pas un
 * hébergeur supposé. */
async function asPageLecteur(signUrl, ep, lecteur, pageUrl, csrf, cookie) {
  const raw = await asPost(signUrl, { ep: ep, lecteur: lecteur }, pageUrl, csrf, cookie);
  let j = null;
  try { j = JSON.parse(raw); } catch (e) {}
  if (!j || !j.url) {
    log("signature refusée (lecteur " + lecteur + ") : " + String(raw).slice(0, 90));
    return [];
  }
  const playerUrl = AS_BASE + j.url;
  const pbody = await asGet(playerUrl, pageUrl, cookie);
  const fb = /data-fallback-url="([^"]+)"/.exec(pbody || "");
  if (!fb) return [];
  const fbody = await asGet(AS_BASE + fb[1].replace(/&amp;/g, "&"), playerUrl, cookie);
  return asCiblesDans(fbody || "", AS_BASE);
}

async function animesamaFluxLinks(pageUrl, body, info) {
  const ep = parseInt((info && (info.ep || info.episode)), 10) || 1;
  const lang = (info && info.lang) || (/\/vf\//i.test(pageUrl) ? "VF" : "VOSTFR");
  let lecteurs = (info && Array.isArray(info.lecteurs) ? info.lecteurs : []).filter(function (n) {
    return n > 0 && n <= 12;
  });
  if (lecteurs.length === 0) lecteurs = [1, 2, 3, 4, 5];
  // On ne s'arrête plus à 4 : le site en déclare 5 sur la saison mesurée, et le
  // cinquième (SendVid) rend un flux que personne ne demandait.
  lecteurs = lecteurs.slice(0, 12);

  // La signature est liee a la session : sans le PHPSESSID rendu par la page
  // de saison, /api/player/sign repond 419 « csrf » meme avec le bon jeton.
  let cookie = "";
  let sessionBody = body;
  try {
    const raw = await http.getFull(pageUrl, JSON.stringify(headersFor(AS_BASE + "/")));
    const res = JSON.parse(raw) || {};
    const setCookie = JSON.stringify((res && res.headers) || {});
    const m = /PHPSESSID=([^;,\\"]+)/.exec(setCookie);
    if (m) cookie = "PHPSESSID=" + m[1];
    if (res && typeof res.body === "string") sessionBody = res.body;
  } catch (e) {
    log("anime-sama : session non recuperee (" + e + ")");
  }
  // Le jeton doit venir de LA MEME reponse que le cookie : chaque GET sans
  // session en ouvre une nouvelle, et un jeton d'une autre session est refuse
  // (419 « csrf »). C'est ce qui faisait echouer les quatre signatures.
  const csrfM = /csrf\s*:\s*"([0-9a-f]{20,})"/.exec(sessionBody || "");
  if (!csrfM) {
    log("anime-sama : jeton csrf absent de la page de saison");
    return [];
  }
  const signUrl = AS_BASE + "/api/player/sign" +
    (((/^https?:\/\/[^/]+(\/[^?#]*)/.exec(pageUrl) || [])[1] || "")).replace(/\/+$/, "").replace(/^\/catalogue/, "");
  // Chaque lecteur est indépendant : on les interroge en parallèle. Un lecteur
  // muet ne doit pas retenir l'épisode (mesuré : 9,5 s sur One Piece quand un
  // seul traînait), d'où l'échéance par lecteur.
  /* PAS d'échéance à minuterie ici. Mesuré le 31/12 : dans le bac à sable
   * STRICT (celui qui reproduit l'application, sans `setTimeout`), le moteur
   * installe son attente coopérative à base de micro-tâches ; `echeance(6000)`
   * se résolvait donc au bout de quelques millisecondes et coupait les cinq
   * lecteurs avant qu'aucune réponse n'arrive. Résultat : 0 flux mesuré en
   * strict, 2 flux en bac à sable « avec minuteurs » — autrement dit un faux
   * négatif dans l'application. On attend les lecteurs, tout simplement, et on
   * borne le nombre de lecteurs interrogés. */
  const parLecteur = await Promise.all(
    lecteurs.slice(0, 6).map(async function (lecteur) {
      try {
        const cibles = await asPageLecteur(signUrl, ep, lecteur, pageUrl, csrfM[1], cookie);
        for (const cible of cibles || []) {
          log("anime-sama : lecteur " + lecteur + " = " + cible.serveur);
        }
        return cibles || [];
      } catch (e) {
        log("lecteur " + lecteur + " (ep " + ep + ") : " + e);
        return [];
      }
    })
  );
  const cibles = [];
  const vues = new Set();
  for (const lot of parLecteur) {
    for (const cible of lot) {
      if (!cible || !cible.url || vues.has(cible.url)) continue;
      vues.add(cible.url);
      cibles.push(cible);
    }
  }
  // Chaque lecteur reconnu est résolu par le pack : c'est lui qui prouve le
  // flux. Ce qu'il ne sait pas ouvrir reste compté comme lecteur vu, pas comme
  // flux.
  const resolved = await Promise.all(
    cibles.map(async function (cible) {
      try {
        const liens = await resolveEmbedDeep(cible.url, pageUrl, 0);
        return (liens || []).map(function (l) {
          return Object.assign({}, l, { server: cible.serveur || l.server });
        });
      } catch (e) {
        log("lecteur " + cible.serveur + " : " + e);
        return [];
      }
    })
  );
  log("anime-sama : " + cibles.length + " lecteur(s) distinct(s) pour l'épisode " + ep +
      " (" + lang + ")" + (cibles.length ? " — " + cibles.map(function (c) { return c.serveur; }).join(", ") : ""));
  const plats = [].concat.apply([], resolved).map(function (l) {
    return Object.assign({}, l, { audioLang: lang });
  });
  return nettoyerLiens(plats);
}

/* ------------------------------------------------------------------ */
/* HiAnime et ses clones : le lecteur n'est pas dans la page          */
/* ------------------------------------------------------------------ */
/* La page de visionnage ne porte AUCUN `src` : `<iframe data-hk-frame>`  */
/* est rempli par `watch.js`, et le vrai lecteur est un site tiers.       */
/* La configuration est pourtant écrite en clair dans l'attribut          */
/* `data-hk-watch` :                                                      */
/*   {al, ep, lang, wf:{p,s,l}, mr:{k,i}}                                 */
/* et le cadre se calcule sans rien exécuter :                            */
/*   wf.p + wf.s[serveur] + wf.l[langue] + base36(al) + "." + base36(ep)  */
/* (ou `+ mr.k + mr.i + "." + base36(ep)` pour le serveur principal).     */
/* Le cadre répond 302 sur `/embed/scene/<jeton>`, dont l'`iframe` porte  */
/* l'adresse du lecteur (`https://anisrc.com/anilist/…`), que le pack     */
/* sait maintenant ouvrir (extracteur AniSrc).                            */
function b36(n) {
  const chiffres = "0123456789abcdefghijklmnopqrstuvwxyz";
  let v = Math.floor(Number(n) || 0);
  if (v <= 0) return "0";
  let out = "";
  while (v > 0) {
    out = chiffres.charAt(v % 36) + out;
    v = Math.floor(v / 36);
  }
  return out;
}

function hianimeWatchCfg(body) {
  const m = /\bdata-hk-watch\s*=\s*['"]([^'"]+)['"]/i.exec(String(body || ""));
  if (!m) return null;
  try {
    return JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&#34;/g, '"')
      .replace(/&#39;/g, "'").replace(/&amp;/g, "&"));
  } catch (e) {
    return null;
  }
}

/* Langues déclarées par la page (`wf.l` = {sub:"a", dub:"d", hsub:"h"}).
 * v150 ne servait que `cfg.lang`, c'est-à-dire la piste de la page courante :
 * la VF (dub) n'apparaissait pas alors qu'elle existe. On les énumère donc. */
function hianimeLangues(cfg) {
  const table = ((cfg && cfg.wf) || {}).l || {};
  const ordre = ["sub", "dub", "hsub"];
  const dispo = ordre.filter(function (k) { return table[k]; });
  if (dispo.length) return dispo;
  const seule = String((cfg && cfg.lang) || "sub");
  return /^(sub|dub|hsub)$/.test(seule) ? [seule] : ["sub"];
}

/* Étiquette de langue au format attendu par l'application
 * (AudioLanguageChoices : vf, vostfr, vo, vosten, en…). HiAnime est un site
 * anglais : `sub`/`hsub` = audio japonais + sous-titres anglais (VOSTEN),
 * `dub` = audio anglais (EN). */
function hianimeEtiquette(langue) {
  if (langue === "dub") return "EN";
  return "VOSTEN";
}

function hianimeFrames(cfg, langueVoulue) {
  const wf = (cfg && cfg.wf) || {};
  const srv = wf.s || {};
  const langues = wf.l || {};
  const langue = /^(sub|dub|hsub)$/.test(String(langueVoulue || ""))
    ? String(langueVoulue)
    : (/^(sub|dub|hsub)$/.test(String(cfg.lang || "")) ? String(cfg.lang) : "sub");
  const prefixe = wf.p || "/embed/tv/";
  const ep = b36(cfg.ep || 1);
  const out = [];
  const mr = (cfg && cfg.mr) || {};
  // 1. serveur principal (`mr.k` + `mr.i`), c'est celui que le site charge seul.
  if (mr.k && mr.i && srv.main && langues[langue]) {
    out.push(prefixe + srv.main + langues[langue] + mr.k + mr.i + "." + ep);
  }
  // 2. autres serveurs, dans l'ordre où le site les propose.
  for (const nom of ["main", "second", "backup"]) {
    if (!srv[nom] || !langues[langue] || !cfg.al) continue;
    out.push(prefixe + srv[nom] + langues[langue] + b36(cfg.al) + "." + ep);
  }
  // 3. voie « jeton » : wf.p + wf.s.backup + wf.l[lang] + jeton.
  if (cfg.token && srv.backup && langues[langue]) {
    out.push(prefixe + srv.backup + langues[langue] + cfg.token);
  }
  const seen = new Set();
  return out.filter(function (u) { return u && !seen.has(u) && seen.add(u); });
}

async function hianimeLinks(pageUrl) {
  let body = "";
  try {
    body = await fetchPage(pageUrl, SITE.base + "/");
  } catch (e) {
    log("hianime : page de visionnage illisible : " + e);
    return [];
  }
  const cfg = hianimeWatchCfg(body);
  if (!cfg) {
    log("hianime : aucun bloc data-hk-watch sur la page");
    return [];
  }
  const langues = hianimeLangues(cfg);
  log("hianime : langues déclarées : " + langues.join(", "));
  const liens = [];
  for (const langue of langues) {
  const cadres = hianimeFrames(cfg, langue);
  log("hianime [" + langue + "] : " + cadres.length + " cadre(s) calculé(s) : " + cadres.slice(0, 3).join(" | "));
  let trouvesLangue = 0;
  for (const cadre of cadres.slice(0, 3)) {
    const url = absUrl(cadre, SITE.base + "/");
    let scene = "";
    try {
      scene = await fetchPage(url, pageUrl);
    } catch (e) {
      log("hianime : cadre " + url + " injoignable : " + e);
      continue;
    }
    // Le cadre 302 sur `/embed/scene/<jeton>`. Attention : sur cette page, la
    // balise `<iframe>` n'a PAS de `src` — c'est un script qui le pose
    // (`f.src="https://anisrc.com/anilist/…"`). Chercher `src=` sur l'iframe
    // seule rendait « aucun lecteur » sur un cadre qui en avait un.
    const m = /<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i.exec(scene) ||
      /\.src\s*=\s*["']([^"']+)["']/i.exec(scene);
    if (!m) {
      log("hianime : aucun lecteur dans " + url);
      continue;
    }
    const lecteur = absUrl(m[1].replace(/&amp;/g, "&"), url);
    if (typeof extractors === "undefined" || !extractors.resolve) {
      log("hianime : lecteur " + lecteur + " mais aucun pack extracteurs");
      continue;
    }
    try {
      const trouves = JSON.parse(await extractors.resolve(lecteur, pageUrl)) || [];
      log("hianime [" + langue + "] : lecteur " + lecteur + " -> " + trouves.length + " lien(s)");
      for (const lien of trouves) {
        if (!lien || !lien.url) continue;
        liens.push(Object.assign({}, lien, {
          audioLang: hianimeEtiquette(langue),
          server: String(lien.server || "AniSrc") + " " + langue,
        }));
        trouvesLangue += 1;
      }
    } catch (e) {
      log("hianime [" + langue + "] : lecteur " + lecteur + " en échec : " + e);
    }
    if (trouvesLangue) break;
  }
  if (liens.length >= 12) break;
  }
  return liens;
}

/* Combien de lecteurs on résout en même temps, et combien de flux suffisent
 * pour arrêter d'en chercher. */
const LECTEURS_PAR_LOT = 4;
const LIENS_AVANT_ARRET = 3;

async function loadLinksRaw(payloadJson) {
  let req = {};
  try {
    req = JSON.parse(payloadJson || "{}");
  } catch (e) {}
  let info = {};
  try {
    info = JSON.parse(hexDecode(req.data || "")) || {};
  } catch (e) {}
  const pageUrl = absUrl(info.url || req.url || "");
  if (!pageUrl) return [];
  if (info.m3u) {
    return [{ url: pageUrl, streamType: "HLS", quality: "Live", server: SITE.name || "Playlist", headers: {}, subtitles: [], audioLang: null }];
  }

  if (isMovieBox()) {
    try { const links = await movieBoxLinks(pageUrl, info); if (links.length) return links; }
    catch (e) { log("moviebox play : " + e); }
  }
  // HiAnime et ses clones (`hianime.ms`, `aniwatch.one`…) : lecteur tiers, cadre
  // calculé depuis `data-hk-watch`. Sans cette chaîne, la page ne montrait ni
  // flux ni lecteur, et 0 épisode était détecté sur une fiche qui en liste 12.
  if (/hianime|aniwatch/i.test(String(SITE.id || "") + " " + pageUrl)) {
    try {
      const liens = await hianimeLinks(pageUrl);
      if (liens.length) return liens;
    } catch (e) {
      log("hianime play : " + e);
    }
  }
  if (SITE.id.indexOf("hanimetv") >= 0) {
    const links = await hanimeLinks(pageUrl);
    if (links.length > 0) return links;
  }

  if (SITE.api === "redgifs") {
    const id = pageUrl.split("/watch/")[1].split(/[/?#]/)[0].toLowerCase();
    const data = await redgifsApi("/gifs/" + encodeURIComponent(id));
    const urls = (data && data.gif && data.gif.urls) || {};
    const out = [];
    if (urls.hd) out.push(linkObject(urls.hd, "1080p", SITE.base + "/"));
    if (urls.sd) out.push(linkObject(urls.sd, "480p", SITE.base + "/"));
    return out;
  }

  let body = "";
  try {
    body = await fetchPage(pageUrl, SITE.base + "/");
  } catch (e) {
    if (isChallenge(e)) throw e;
    log("page du lecteur illisible : " + e);
    return [];
  }

  const collected = [];
  const seenAll = new Set();
  // Lecteurs fournis par la page (bloc JSON) : on les confie au pack.
  if (info && Array.isArray(info.players) && info.players.length > 0) {
    const lang = info.lang && /^(VF|VOSTFR|EN|VO)$/i.test(info.lang) ? String(info.lang).toUpperCase() : null;
    /* Les lecteurs d'une même page étaient résolus L'UN APRÈS L'AUTRE : cinq
     * lecteurs d'anime-sama, à ~1,5 s pièce, faisaient 7,5 s d'attente avant
     * le premier flux. On les résout par paquets de quatre, et on ne résout
     * qu'une fois une adresse qui revient deux fois (SendVid était résolu
     * deux fois sur la même fiche). */
    const aResoudre = [];
    const urlsVues = new Set();
    for (const entree of info.players.slice(0, 8)) {
      const playerUrl = typeof entree === "string" ? entree : (entree && entree.url);
      if (!playerUrl) continue;
      const cle = String(playerUrl).replace(/#.*$/, "");
      if (urlsVues.has(cle)) continue;
      urlsVues.add(cle);
      aResoudre.push({
        url: playerUrl,
        langue: typeof entree === "object" && entree ? String(entree.lang || "").toUpperCase() || null : null,
      });
    }
    for (let debut = 0; debut < aResoudre.length; debut += LECTEURS_PAR_LOT) {
      const lot = aResoudre.slice(debut, debut + LECTEURS_PAR_LOT);
      const resultats = await Promise.all(lot.map(async function (lecteur) {
        try {
          return { langue: lecteur.langue, links: await resolveEmbedDeep(lecteur.url, pageUrl, 0) };
        } catch (e) {
          if (isChallenge(e)) throw e;
          log("lecteur en échec " + lecteur.url + " : " + e);
          return { langue: lecteur.langue, links: [] };
        }
      }));
      for (const resultat of resultats) {
        for (const link of resultat.links || []) {
          if (!link || !link.url || seenAll.has(link.url)) continue;
          seenAll.add(link.url);
          // Langue du lecteur d'abord : c'est la piste du site, pas une déduction.
          collected.push(Object.assign({}, link, {
            audioLang: resultat.langue || (lang || link.audioLang || null),
          }));
        }
      }
      // De quoi lire et choisir : inutile d'attendre les lecteurs suivants.
      if (collected.length >= LIENS_AVANT_ARRET) break;
    }
    if (collected.length > 0) return collected;
  }
  if (/animes-sama\.fr/i.test(pageUrl)) {
    try {
      const asLinks = await animesamaFluxLinks(pageUrl, body, info);
      for (const link of asLinks) {
        if (link && link.url && !seenAll.has(link.url)) { seenAll.add(link.url); collected.push(link); }
      }
      if (collected.length > 0) return collected;
    } catch (e) {
      if (isChallenge(e)) throw e;
      log("chaîne anime-sama : " + e);
    }
  }
  function collect(links) {
    for (const link of links || []) {
      if (link && link.url && !seenAll.has(link.url)) { seenAll.add(link.url); collected.push(link); }
    }
  }
  collect(await siteSpecificLinks(body, pageUrl));
  collect(directLinksFrom(body, pageUrl));
  collect(await smpPlayerLinks(body, pageUrl));

  // Pas de flux direct : confier les lecteurs embarqués aux
  // extracteurs natifs de l'application (pack extracteurs).
  const harvest = function (raw, base) {
    // Certains sites (AnimePahe) renvoient leurs lecteurs dans du JSON échappé
    // (`https:\/\/megaplay.buzz\/stream\/s-2\/941445\/sub`) : aucune expression
    // d'adresse ne mord dessus. On relit donc la page dé-échappée en plus.
    const variantes = [raw];
    const detendu = String(raw || "").replace(/\\\//g, "/").replace(/\\u002[fF]/g, "/");
    if (detendu !== raw) variantes.push(detendu);
    const all = [];
    for (const v of variantes) {
      const part = embedUrlsFrom(v, base)
        .concat(allpornstreamEmbeds(v))
        .concat(externalHostLinks(v))
        .concat(iframeUrlEmbeds(v))
        .concat(dataServersEmbeds(v))
        .concat(attrEmbedLinks(v, base));
      for (const u of part) all.push(u);
    }
    const seenE = new Set();
    const outE = [];
    // La page ne peut pas être son propre lecteur : c'est la « boucle
    // auto-embed » qui faisait passer une fiche pour un hébergeur (Animelab
    // renvoyait `/detail/<titre>` comme lecteur, d'où 0 flux et un aller-retour
    // pour rien). On compare les adresses débarrassées de leur ancre et de leur
    // barre finale.
    const nu = function (u) {
      return String(u || "").replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase();
    };
    const pageNue = nu(base);
    for (const brut of all) {
      const u = substituerIdentifiant(brut, base);
      if (!u || !isEmbedCandidate(u) || seenE.has(u)) continue;
      if (pageNue && nu(u) === pageNue) continue;
      seenE.add(u);
      outE.push(u);
    }
    return outE;
  };
  let embeds = harvest(body, pageUrl);
  // Les adresses sont journalisées : sans elles, « 12 lecteurs embarqués » ne
  // dit pas quels hébergeurs ont échoué, et on ne peut pas les corriger.
  log("aucun flux direct, " + embeds.length + " lecteur(s) embarqué(s)" +
      (embeds.length ? " : " + embeds.slice(0, 8).join(" | ") : ""));
  // Fiche dont les lecteurs sont injectés en JavaScript : le HTML natif n'en
  // contient aucun. On redemande la page rendue AVANT de conclure « rien ».
  if (collected.length === 0 && embeds.length === 0 && renduDisponible()) {
    const rendered = await fetchRendered(pageUrl, SITE.base + "/");
    if (rendered) {
      collect(await siteSpecificLinks(rendered, pageUrl));
      collect(directLinksFrom(rendered, pageUrl));
      collect(await smpPlayerLinks(rendered, pageUrl));
      embeds = harvest(rendered, pageUrl);
      if (embeds.length || collected.length) log("fiche rendue : " + collected.length + " flux, " + embeds.length + " lecteur(s)");
    }
  }
  if (collected.length === 0 && embeds.length === 0) {
    // Fiche de série / de saison : les players sont sur l'épisode.
    const epUrl = firstEpisodeHref(body, pageUrl);
    if (epUrl) {
      try {
        const epBody = await fetchPage(epUrl, pageUrl);
        collect(await siteSpecificLinks(epBody, epUrl));
        collect(directLinksFrom(epBody, epUrl));
        collect(await smpPlayerLinks(epBody, epUrl));
        embeds = harvest(epBody, epUrl);
        log("repli épisode " + epUrl + " : " + embeds.length + " lecteur(s)");
      } catch (e) {
        if (isChallenge(e)) throw e;
        log("épisode injoignable : " + e);
      }
    }
  }
  const out = collected;
  const seen = seenAll;
  // Tous les serveurs, en parallèle par paquets de 4 pour ne pas ramer.
  let challenged = false;
  for (let i = 0; i < embeds.length; i += 4) {
    const batch = embeds.slice(i, i + 4);
    const results = await Promise.all(batch.map(async function (embed) {
      try {
        return await resolveEmbedDeep(embed, pageUrl, 0);
      } catch (e) {
        // Un seul serveur derrière Cloudflare ne doit pas annuler les flux
        // déjà trouvés sur les autres (Javx : 4 flux perdus à cause d'un 403).
        if (isChallenge(e)) {
          challenged = true;
          log("serveur protégé, ignoré : " + embed);
          return [];
        }
        log("extracteur en échec pour " + embed + " : " + e);
        return [];
      }
    }));
    // La langue peut n'être écrite que dans l'adresse du lecteur qu'on vient
    // de résoudre (MegaPlay : /sub, /dub) : on la reporte sur ses flux, sans
    // écraser une étiquette déjà posée.
    const langParEmbed = new Map();
    for (const e of embeds) langParEmbed.set(e, audioLangDeLecteur(e));
    for (let r = 0; r < results.length; r++) {
      const langEmbed = langParEmbed.get(batch[r]) || "";
      for (const link of results[r]) {
        if (seen.has(link.url)) continue;
        if (langEmbed && (!link.audioLang || link.audioLang === "VO")) link.audioLang = langEmbed;
        seen.add(link.url);
        out.push(link);
      }
    }
  }
  // Rien trouvé ET au moins un serveur protégé : on remonte la demande de
  // vérification humaine, sinon la fiche passerait pour « cassée ».
  if (out.length === 0 && challenged) {
    throw new Error("CaptchaRequired: serveurs protégés");
  }
  return out;
}

// Export global explicite : si le moteur évalue ce fichier comme un
// module, les déclarations de haut niveau restent locales et
// l'application ne voit aucune fonction.

// Compatibilité pack JS officiel : l'application peut nous appeler
// comme extracteur, et nous appelons le pack en dernier recours.
// Tous les liens sortants passent ici : une seule porte, donc pas de chemin
// secondaire qui laisserait filer une adresse difforme.
async function loadLinks(payloadJson) {
  return ecarterExtraits(nettoyerLiens(await loadLinksRaw(payloadJson)));
}

async function resolveExtractor(url, referer) {
  const links = await resolveEmbedDeep(url, referer || SITE.base, 0);
  return JSON.stringify(nettoyerLiens(links));
}
function settings() { return []; }
try { globalThis.categories = categories; } catch (e) {}
try { globalThis.getMainPage = getMainPage; } catch (e) {}
try { globalThis.search = search; } catch (e) {}
try { globalThis.load = load; } catch (e) {}
try { globalThis.loadLinks = loadLinks; } catch (e) {}
try { globalThis.resolveExtractor = resolveExtractor; } catch (e) {}
try { globalThis.settings = settings; } catch (e) {}

// ---- shim canal Milly : episodes -> saisons ----
// Plusieurs sources (officielles comprises) rendent `episodes` a plat sans
// `seasons`. L'ecran de fiche lit `seasons` : la serie s'ouvrait comme un
// film d'un seul episode. On fournit les DEUX formes, sans rien retirer.
(function () {
  var g = typeof globalThis !== "undefined" ? globalThis : this;
  var orig = g.load;
  if (typeof orig !== "function" || orig.__millySeasons) return;
  var wrapped = async function (url) {
    var d = await orig.apply(this, arguments);
    try {
      if (d && Array.isArray(d.episodes) && d.episodes.length &&
          (!Array.isArray(d.seasons) || d.seasons.length === 0)) {
        var eps = d.episodes.map(function (ep, i) {
          var copy = {};
          for (var k in ep) copy[k] = ep[k];
          if (copy.number == null) copy.number = i + 1;
          if (copy.season == null) copy.season = 1;
          return copy;
        });
        d.seasons = [{ number: 1, name: eps.length > 1 ? "Épisodes" : "Vidéo", episodes: eps }];
      }
    } catch (e) {}
    return d;
  };
  wrapped.__millySeasons = true;
  g.load = wrapped;
})();

