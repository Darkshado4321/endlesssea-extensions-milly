// @manifest {"id":"dev.endlesssea.milly.milly.milly.milly.milly.milly.ext.adkami","name":"ADKami","version":15,"versionName":"2.2.0","apiVersion":1,"languages":["fr"],"types":["ANIME","SERIES"],"permissions":["INTERNET","DOWNLOAD","WEBVIEW"],"author":{"name":"Darkshado4321","url":"https://github.com/Darkshado4321/endlesssea-extensions"},"description":{"fr":"ADKami — catalogue anime et séries en français, catalogue et recherche propres au site.","en":"ADKami — French anime and series catalogue, with the site's own catalogue and search."},"nsfw":false,"iconUrl":"https://raw.githubusercontent.com/Darkshado4321/endlesssea-extensions-milly/main/icons/adkami.png","sourceUrl":"https://www.adkami.com"}
function isChallenge(e) {
  return /verification required|CaptchaRequired|captcha/i.test(
    String((e && e.message) || e || "")
  );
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
// ---- genere par build.sh, ne pas editer a la main ----
// =====================================================================
// es-runtime.js — bibliotheque partagee des sources Endless Sea en script
//
// Remplace, cote JavaScript, les utilitaires de `shared/SharedExtractors.kt`
// dont les sources compilees dependaient :
//
//   MiniJson   -> JSON natif (gratuit en JS)
//   HexCodec   -> ES.hex.encode / ES.hex.decode
//   HttpHelper -> ES.http.get / postForm / postJson
//   SiteMirrors-> ES.mirrors.resolve
//   PlayerResolver.resolveUrl -> ES.resolveEmbed  (pont natif `extractors`)
//
// Ce fichier est concatene en tete de chaque source par `build.sh`.
// Il ne doit JAMAIS faire d'appel reseau au chargement.
// =====================================================================

const ES = (function () {
  // ATTENTION — cette chaine doit rester IDENTIQUE a
  // HttpClients.USER_AGENT (core/net/HttpClients.kt:20).
  //
  // Deux raisons, verifiees dans le code de l'application :
  //
  // 1. Elle est de toute facon imposee. L'intercepteur de
  //    HttpClients.baseBuilder() (l.89-95) fait `.header("User-Agent", ua)`,
  //    ce qui REMPLACE l'en-tete pose par l'extension. Annoncer ici un
  //    Chrome Windows etait donc un mensonge : le reseau voyait un Chrome
  //    Android. Les extensions qui adaptent leur analyse a l'agent — vostfree
  //    sert deux gabarits differents — etaient trompees par ES.UA.
  //
  // 2. Cloudflare lie son cookie `cf_clearance` a l'agent. L'ecran de
  //    resolution (CaptchaActivity.kt:120) ouvre son WebView avec
  //    HttpClients.USER_AGENT. Si les requetes suivantes annoncaient un autre
  //    agent, le cookie obtenu serait refuse et la resolution tournerait en
  //    boucle jusqu'a abandon.
  const CHROME_UA =
    "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 " +
    "(KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36 EndlessSea/0.33";

  // ---------------------------------------------------------------
  // En-tetes : HttpHelper posait systematiquement l'UA Chrome et le
  // Referer. On reproduit ce comportement, sinon beaucoup de sites
  // renvoient 403.
  // ---------------------------------------------------------------
  function headers(referer, extra) {
    const h = { "User-Agent": CHROME_UA };
    if (referer) h["Referer"] = referer;
    if (extra) for (const k in extra) h[k] = extra[k];
    return h;
  }

  const httpApi = {
    ua: CHROME_UA,

    /**
     * Toujours via `getFull` : le pont `http.get` LEVE une exception sur un
     * 403 ou un 503 Cloudflare. Une extension compilee utilisait
     * HttpHelper.get, qui rend la reponse quel que soit le code et laisse
     * l'extension decider. Passer par `http.get` ici faisait donc echouer
     * tout un catalogue sur un simple ecran d'attente Cloudflare, sans
     * message. On rend le corps dans tous les cas.
     */
    async get(url, referer, extra) {
      const res = await this.getFull(url, referer, extra);
      const body = res.body || "";
      // Trace SYSTEMATIQUE : un 403 Cloudflare rend desormais un corps au lieu
      // de lever, donc un catalogue vide ressemble a un succes. Sans le code
      // et la taille recue, impossible de distinguer un blocage reseau d'un
      // selecteur mort. console.log est route vers Diagnostics depuis 2.0.4.
      log("GET " + (res.code || 0) + " " + body.length + "o " + url);
      return body;
    },

    /**
     * Comme `get`, mais ARME le WebView anti-Cloudflare quand le site
     * sert un defi.
     *
     * Pourquoi cette voie separee existe : `get` passe par `getFull`,
     * qui rend le corps quel que soit le code. C'est volontaire (voir
     * le commentaire ci-dessus), mais cela a un effet de bord : le pont
     * natif ne leve plus `CaptchaRequired`, donc `withCaptchaRetry` ne
     * se declenche jamais et l'ecran de resolution ne s'ouvre pas. Un
     * site derriere « Just a moment… » rend alors un catalogue vide en
     * silence.
     *
     * Ici on rend d'abord la main a `getFull` pour inspecter la reponse.
     * Si elle ressemble a un defi Cloudflare, on REJOUE la requete par
     * le pont brut `http.get`, qui lui leve bien l'exception attendue —
     * l'application ouvre alors le WebView, l'utilisateur passe le defi,
     * et le cookie obtenu sert aux appels suivants.
     *
     * A n'utiliser que sur les sites connus pour etre proteges : la
     * requete est jouee deux fois dans le pire des cas.
     */
    /**
     * Vrai quand l'erreur est une demande de verification humaine.
     *
     * Une extension NE DOIT PAS avaler cette erreur-la. Les try/catch qui
     * entourent un chargement de catalogue sont la pour survivre a un site
     * qui change de gabarit ; s'ils attrapent aussi le defi Cloudflare, le
     * WebView de verification ne s'ouvre jamais et l'utilisateur ne voit
     * qu'un catalogue vide. Constate sur l'appareil avec hqporner :
     * « catalogue indisponible : SourceException$CaptchaRequired ».
     */
    isChallenge(e) {
      return /verification required|CaptchaRequired/i.test(String((e && e.message) || e || ""));
    },

    async getOrChallenge(url, referer, extra) {
      const res = await this.getFull(url, referer, extra);
      const body = res.body || "";
      const code = res.code || 0;
      log("GET " + code + " " + body.length + "o " + url);

      // On escalade sur TOUT 403/503, pas seulement sur un defi reconnu.
      //
      // Raison, constatee sur coflix : le blocage renvoie une page
      // « 403 Access denied » de 1680 octets SANS aucun des marqueurs
      // Cloudflare (ni « just a moment », ni __cf_chl, ni l'en-tete
      // cf-mitigated) — c'est un refus par adresse IP ou par agent, pas
      // un defi JavaScript. L'ancienne condition ne le reconnaissait pas,
      // rendait ce corps de refus comme s'il s'agissait de la page, et
      // l'utilisateur voyait un catalogue vide sans le moindre message.
      //
      // Passer par le pont brut est le bon reflexe dans les deux cas : il
      // leve CaptchaRequired sur 403, ce qui ouvre le WebView. Celui-ci
      // resout le defi quand c'en est un, et dans le cas d'un refus pur
      // il etablit une vraie session de navigateur (cookies + agent reels)
      // qui passe souvent la ou la requete nue echoue. S'il echoue aussi,
      // l'utilisateur recoit une erreur explicite au lieu du silence.
      //
      // C'est d'ailleurs la politique du pont natif lui-meme
      // (JsProviderEngine.kt:401-420), qui leve sur TOUT 403.
      const isChallenge =
        /just a moment|cf-browser-verification|__cf_chl|challenge-platform|cf-mitigated/i.test(
          body
        );
      if (code !== 403 && code !== 503) return body;

      log(
        (isChallenge ? "défi Cloudflare" : "refus HTTP " + code) +
          " sur " + url + " — passage par le WebView"
      );
      // Le pont brut leve CaptchaRequired sur 403/503+cloudflare.
      return await http.get(url, JSON.stringify(headers(referer, extra)));
    },

    /** Reponse complete { code, finalUrl, headers, body }. */
    async getFull(url, referer, extra) {
      const raw = await http.getFull(url, JSON.stringify(headers(referer, extra)));
      try {
        return JSON.parse(raw);
      } catch (e) {
        return { code: 0, finalUrl: url, headers: {}, body: "" };
      }
    },

    /** Equivalent de HttpHelper.postForm (application/x-www-form-urlencoded). */
    async postForm(url, form, referer, extra) {
      const parts = [];
      for (const k in form) {
        parts.push(encodeUrl(k) + "=" + encodeUrl(String(form[k] ?? "")));
      }
      const h = headers(referer, extra);
      h["Content-Type"] = "application/x-www-form-urlencoded; charset=UTF-8";
      return await http.post(url, parts.join("&"), JSON.stringify(h));
    },

    /** Equivalent de HttpHelper.postJson. */
    async postJson(url, bodyObj, referer, extra) {
      const h = headers(referer, extra);
      h["Content-Type"] = "application/json; charset=UTF-8";
      h["Accept"] = "application/json, text/plain, */*";
      const body = typeof bodyObj === "string" ? bodyObj : JSON.stringify(bodyObj);
      return await http.post(url, body, JSON.stringify(h));
    },

    originOf(url) {
      const m = /^(https?:\/\/[^/]+)/i.exec(String(url || ""));
      return m ? m[1] : "";
    },

    hostOf(url) {
      const m = /^https?:\/\/([^/]+)/i.exec(String(url || ""));
      return m ? m[1] : "";
    },
  };

  // ---------------------------------------------------------------
  // HexCodec — les sources encodaient leur charge utile d'episode en
  // hexadecimal pour la faire transiter dans Episode.data.
  // ---------------------------------------------------------------
  const hex = {
    encode(str) {
      let out = "";
      const s = String(str ?? "");
      for (let i = 0; i < s.length; i++) {
        const code = s.charCodeAt(i);
        if (code < 0x80) {
          out += code.toString(16).padStart(2, "0");
        } else {
          // Les caracteres non-ASCII passent par un echappement \uXXXX
          // avant encodage, pour rester sur un alphabet hexa pur.
          const esc = "\\u" + code.toString(16).padStart(4, "0");
          for (let j = 0; j < esc.length; j++) {
            out += esc.charCodeAt(j).toString(16).padStart(2, "0");
          }
        }
      }
      return out;
    },

    decode(hexStr) {
      const s = String(hexStr ?? "");
      let out = "";
      for (let i = 0; i + 1 < s.length; i += 2) {
        out += String.fromCharCode(parseInt(s.substring(i, i + 2), 16));
      }
      return out.replace(/\\u([0-9a-fA-F]{4})/g, (_, g) =>
        String.fromCharCode(parseInt(g, 16))
      );
    },
  };

  // ---------------------------------------------------------------
  // Analyse HTML.
  //
  // ATTENTION PERFORMANCE : le pont natif `html.select(rawHtml, css)`
  // re-analyse la page ENTIERE a chaque appel. Sur une fiche de 500 Ko
  // lue 30 fois, cela represente 30 analyses completes.
  //
  // Parade appliquee ici : on fait UN seul `select` large, et toute
  // la lecture suivante se fait sur les objets deja extraits
  // (text / attrs / href / src), ou sur le fragment `html` de
  // l'element, qui est minuscule.
  // ---------------------------------------------------------------
  function wrap(raw, baseUrl) {
    if (!raw) return null;
    const el = raw;
    el.attr = (name) => (el.attrs && el.attrs[name] != null ? String(el.attrs[name]) : "");
    // Sous-selection : on ne re-analyse que le fragment de cet element.
    el.select = (css) => ES.doc(el.html || "", baseUrl).select(css);
    el.first = (css) => ES.doc(el.html || "", baseUrl).first(css);
    return el;
  }

  function doc(rawHtml, baseUrl) {
    const src = String(rawHtml ?? "");
    const base = baseUrl || "";
    return {
      raw: src,
      select(css) {
        let arr;
        try {
          arr = JSON.parse(html.select(src, css, base));
        } catch (e) {
          arr = [];
        }
        return arr.map((e) => wrap(e, base));
      },
      first(css) {
        let obj;
        try {
          obj = JSON.parse(html.selectFirst(src, css, base));
        } catch (e) {
          obj = null;
        }
        return obj ? wrap(obj, base) : null;
      },
      text(css) {
        return html.text(src, css || "");
      },
      attr(css, name) {
        return html.attr(src, css, name, base);
      },
    };
  }

  // ---------------------------------------------------------------
  // SiteMirrors — teste les domaines de secours dans l'ordre et
  // memorise celui qui repond. Les sources francaises changent de
  // domaine regulierement ; sans ce mecanisme elles meurent.
  // ---------------------------------------------------------------
  const MIN_BODY = 1500;
  const mirrorCache = {};

  const mirrors = {
    async resolve(key, candidates, marker, path) {
      if (mirrorCache[key]) return mirrorCache[key];
      const p = path || "/";
      for (const candidate of candidates) {
        const base = String(candidate).replace(/\/+$/, "");
        try {
          const res = await httpApi.getFull(base + p, base + "/");
          const ok =
            res.code >= 200 &&
            res.code <= 299 &&
            (res.body || "").length >= MIN_BODY &&
            (!marker || res.body.toLowerCase().indexOf(String(marker).toLowerCase()) >= 0);
          if (ok) {
            mirrorCache[key] = base;
            return base;
          }
        } catch (e) {
          // domaine mort : on essaie le suivant
        }
      }
      // Rien n'a repondu : on renvoie le premier sans le memoriser,
      // pour retenter au prochain appel.
      return String(candidates[0]).replace(/\/+$/, "");
    },

    forget(key) {
      delete mirrorCache[key];
    },
  };

  // ---------------------------------------------------------------
  // Pont vers les extracteurs d'hebergeurs natifs (uqload, voe,
  // filemoon, sibnet...). Remplace PlayerResolver.resolveUrl.
  //
  // PREREQUIS : au moins une extension compilee fournissant des
  // extracteurs doit etre installee, sinon ceci renvoie une liste vide.
  // ---------------------------------------------------------------
  async function resolveEmbed(url, referer) {
    if (!url) return [];
    try {
      return JSON.parse(await extractors.resolve(String(url), referer || null)) || [];
    } catch (e) {
      ES.log("resolveEmbed a echoue pour " + url + " : " + e);
      return [];
    }
  }

  // Bornes de temps d'une resolution groupee. Mesure du 30/12 (VostFree) :
  // un seul hebergeur muet (sibnet, 10 265 ms puis code 0) tenait toute la
  // lecture — Promise.all attend le plus lent, et l'application, elle,
  // abandonne (voire crashes) bien avant. La vitesse fait partie du contrat :
  // on rend des qu'on a de quoi lire, sans attendre les muets.
  const RESOLVE_QUICK_MS = 1200;   // deja 2 serveurs : on n'attend presque plus
  const RESOLVE_ONE_MS = 2500;     // un seul serveur : petite marge
  const RESOLVE_EMPTY_MS = 9000;   // rien encore : on laisse sa chance au lent

  async function resolveAll(urls, referer) {
    // Une chaine seule est acceptee autant qu'un tableau. Sans cela
    // `resolveAll("https://…")` levait « .filter is not a function », erreur
    // avalee par le `try/catch` des extensions : aucun serveur, aucun message.
    const list = Array.isArray(urls) ? urls : urls ? [urls] : [];
    const uniq = [...new Set(list.filter(Boolean))];
    if (uniq.length === 0) return [];
    const t0 = Date.now();
    const state = uniq.map(function () { return null; });   // null = en cours
    const pending = uniq.map(function (u, i) {
      return resolveEmbed(u, referer).then(
        function (l) { state[i] = Array.isArray(l) ? l : []; },
        function () { state[i] = []; }
      );
    });
    const all = Promise.all(pending);

    const collect = function () {
      const out = [];
      const seen = new Set();
      for (const links of state) {
        if (!Array.isArray(links)) continue;
        for (const link of links) {
          if (link && link.url && !seen.has(link.url)) {
            seen.add(link.url);
            out.push(link);
          }
        }
      }
      return out;
    };

    let firstAt = 0;
    let abandoned = 0;
    for (;;) {
      if (state.every(function (x) { return x !== null; })) break;
      const got = collect().length;
      if (got > 0 && !firstAt) firstAt = Date.now() - t0;
      const elapsed = Date.now() - t0;
      const budget = got >= 2 ? RESOLVE_QUICK_MS : got === 1 ? RESOLVE_ONE_MS : RESOLVE_EMPTY_MS;
      if (got > 0 && elapsed - firstAt > budget) break;
      if (elapsed > RESOLVE_EMPTY_MS) break;
      await new Promise(function (r) { setTimeout(r, 100); });
    }
    abandoned = state.filter(function (x) { return x === null; }).length;
    if (abandoned > 0) {
      // Les requetes restantes continuent leur route sans nous bloquer.
      all.catch(function () {});
      log("resolveAll : " + abandoned + " hebergeur(s) abandonne(s) apres " + (Date.now() - t0) + " ms");
    }
    return collect();
  }

  // ---------------------------------------------------------------
  // TmdbEnricher — complete une fiche maigre (affiche, synopsis, note,
  // distribution, bande-annonce) a partir de TMDB.
  // ---------------------------------------------------------------
  const TMDB_KEY = "f3d757824f08ea2cff45eb8f47ca3a1e";
  const TMDB_BASE = "https://api.themoviedb.org/3";
  const IMG = "https://image.tmdb.org/t/p/";

  const tmdb = {
    async enrich(title, isSeries, year) {
      const kind = isSeries ? "tv" : "movie";
      const q = encodeUrl(String(title || "").trim());
      if (!q) return null;

      try {
        const yearParam = year
          ? (isSeries ? "&first_air_date_year=" : "&year=") + year
          : "";
        let body = await httpApi.get(
          TMDB_BASE + "/search/" + kind + "?api_key=" + TMDB_KEY + "&language=fr-FR&query=" + q + yearParam
        );
        let root = JSON.parse(body);
        // Le filtre par annee est parfois trop strict : on retente sans.
        if (!root.results || root.results.length === 0) {
          if (!yearParam) return null;
          body = await httpApi.get(
            TMDB_BASE + "/search/" + kind + "?api_key=" + TMDB_KEY + "&language=fr-FR&query=" + q
          );
          root = JSON.parse(body);
        }
        const hit = (root.results || [])[0];
        if (!hit) return null;

        const detail = JSON.parse(
          await httpApi.get(
            TMDB_BASE + "/" + kind + "/" + hit.id + "?api_key=" + TMDB_KEY +
              "&language=fr-FR&append_to_response=credits,videos,external_ids"
          )
        );

        const trailer = ((detail.videos || {}).results || []).find(
          (v) => v.site === "YouTube" && /trailer|teaser/i.test(v.type || "")
        );
        const date = detail.release_date || detail.first_air_date || "";

        return {
          tmdbId: detail.id,
          imdbId: (detail.external_ids || {}).imdb_id || null,
          title: detail.title || detail.name || null,
          plot: detail.overview || null,
          posterUrl: detail.poster_path ? IMG + "w500" + detail.poster_path : null,
          bannerUrl: detail.backdrop_path ? IMG + "w1280" + detail.backdrop_path : null,
          year: ES.intOf(String(date).substring(0, 4), null),
          genres: (detail.genres || []).map((g) => g.name).filter(Boolean),
          score: typeof detail.vote_average === "number" ? detail.vote_average : null,
          popularity: typeof detail.vote_count === "number" ? detail.vote_count : null,
          trailerUrl: trailer ? "https://www.youtube.com/watch?v=" + trailer.key : null,
          actors: ((detail.credits || {}).cast || []).slice(0, 25).map((c) => ({
            name: c.name,
            role: c.character || "Acteur",
            imageUrl: c.profile_path ? IMG + "w185" + c.profile_path : null,
          })),
        };
      } catch (e) {
        ES.log("enrichissement TMDB en echec pour « " + title + " » : " + e);
        return null;
      }
    },
  };

  // ---------------------------------------------------------------
  // Petits utilitaires repris des sources compilees.
  // ---------------------------------------------------------------
  function absUrl(base, raw) {
    const s = String(raw ?? "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    if (s.startsWith("//")) return "https:" + s;
    if (s.startsWith("/")) return String(base).replace(/\/+$/, "") + s;
    return String(base).replace(/\/+$/, "") + "/" + s;
  }

  function intOf(v, fallback) {
    const n = parseInt(String(v ?? "").replace(/[^\d-]/g, ""), 10);
    return Number.isFinite(n) ? n : fallback;
  }

  function firstMatch(re, text, group) {
    const m = re.exec(String(text ?? ""));
    return m ? m[group == null ? 1 : group] : null;
  }

  function allMatches(re, text, group) {
    const g = group == null ? 1 : group;
    const out = [];
    let m;
    const rx = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    while ((m = rx.exec(String(text ?? ""))) !== null) out.push(m[g]);
    return out;
  }

  const QUALITIES = ["Q360", "Q480", "Q720", "Q1080", "Q1440", "Q4K", "UNKNOWN"];

  // Hauteurs de l'enum Kotlin `Quality` (Dtos.kt:13). On ne peut PAS y
  // ajouter Q240 ou Q144 : le nom serait inconnu cote natif.
  const QUALITY_PIXELS = {
    Q360: 360, Q480: 480, Q720: 720, Q1440: 1440, Q1080: 1080, Q4K: 2160,
  };

  /**
   * Reproduit `Quality.fromLabel` : on retient la valeur la PLUS PROCHE
   * en nombre de lignes, au lieu de n'accepter que des correspondances
   * exactes.
   *
   * L'ancienne version rendait UNKNOWN des que le libelle sortait de la
   * liste — un flux 240p ou 144p devenait donc « ? ». Trier les serveurs
   * sur ce libelle placait alors le 240p devant le 1080p.
   */
  function quality(label) {
    const s = String(label ?? "");
    if (/2160|4k/i.test(s)) return "Q4K";

    // On vise une hauteur de video : 3 ou 4 chiffres suivis d'un « p »,
    // sinon le premier nombre plausible. Sans cette precaution, un
    // horodatage ou un identifiant dans l'adresse serait pris pour une
    // definition.
    const m = s.match(/(\d{3,4})\s*p\b/i) || s.match(/\b(\d{3,4})\b/);
    if (!m) return "UNKNOWN";

    const px = parseInt(m[1], 10);
    if (!Number.isFinite(px) || px < 100 || px > 4320) return "UNKNOWN";

    let best = "UNKNOWN";
    let gap = Infinity;
    for (const k in QUALITY_PIXELS) {
      const d = Math.abs(QUALITY_PIXELS[k] - px);
      if (d < gap) {
        gap = d;
        best = k;
      }
    }
    return best;
  }

  function log(msg) {
    try {
      console.log("[es] " + msg);
    } catch (e) {
      /* console absente */
    }
  }

  return {
    UA: CHROME_UA,
    http: httpApi,
    hex,
    doc,
    mirrors,
    tmdb,
    resolveEmbed,
    resolveAll,
    absUrl,
    intOf,
    firstMatch,
    allMatches,
    quality,
    QUALITIES,
    log,
  };
})();


// =====================================================================
// ADKami — portage en script de AdkamiExtension.kt
//
// Site HTML classique (pas d'API). Deux hotes :
//   www.adkami.com     animes, dramas, series animees
//   hentai.adkami.com  rubriques 18+
//
// Le point delicat est l'adresse du lecteur : elle est maquillee en
// lien YouTube. `youtube.com/embed/<base64>` cache la vraie adresse,
// chiffree par XOR 175 puis soustraction d'une cle tournante.
// =====================================================================

const BASE = "https://www.adkami.com";
const HENTAI_BASE = "https://hentai.adkami.com";
const EP_URL_RE = /\/(?:anime|drama|serie|hentai)\/(\d+)\/(\d+)\/(\d+)\/(\d+)\/(\d+)\/?/;
const KEY = "ETEfazefzeaZa13MnZEe";

/** Le pont HTML rend le texte brut : les entites restent a decoder. */
function deEntity(v) {
  return String(v || "")
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const ADKAMI_CATALOGS = [
    { key: "anime", title: "Animes — populaires" },
    { key: "anime-note", title: "Animes — les mieux notés" },
    { key: "anime-vf", title: "Animes — VF" },
    { key: "anime-nc", title: "Animes — non censurés" },
    { key: "ecchi", title: "Ecchi" },
    { key: "hentai", title: "Hentai (18+)" },
    { key: "hentai-note", title: "Hentai — les mieux notés (18+)" },
    { key: "drama", title: "Dramas" },
    { key: "serie-tv", title: "Séries animées" },
  ];

async function categories() {
  const hidden = new Set(String(typeof setting === "function" ? setting("hidden_catalogs", "") : "")
    .split(",").map((value) => value.trim()).filter(Boolean));
  return ADKAMI_CATALOGS.filter((catalog) => !hidden.has(catalog.title))
    .map((catalog) => ({ key: catalog.key, title: catalog.title }));
}

function queryFor(category) {
  switch (category) {
    case "anime-note": return "t=0&order=1";
    case "anime-vf": return "t=0&v=1&order=3";
    case "anime-nc": return "t=0&q=1&order=3";
    case "ecchi": return "t=0&genres[]=10&order=3";
    case "hentai": return "t=4&order=3";
    case "hentai-note": return "t=4&order=1";
    case "drama": return "t=5&order=3";
    case "serie-tv": return "t=1&order=3";
    default: return "t=0&order=3";
  }
}

function parseCards(html, host) {
  const doc = ES.doc(html || "", host);
  const out = [];
  const seen = {};

  for (const card of doc.select("div.video-item-list")) {
    // Le premier <a> de la carte entoure l'affiche et pointe deja vers la
    // fiche ; le lien du titre, lui, vit dans <span class="top">.
    const a = card.first("a[href]") || card.first("span.top a[href]");
    if (!a) continue;
    const href = String(a.href || a.attr("href") || "").trim();
    if (!href || seen[href]) continue;

    const titleEl = card.first("span.title");
    const raw = deEntity(titleEl ? titleEl.text : a.text);
    const infoEl = card.first("span.info");
    const yM = /\b(19\d{2}|20\d{2})\b/.exec((infoEl && infoEl.text) || "");
    if (!raw) continue;
    seen[href] = true;

    const hasVf = !!card.first(".vf");
    const hasVost = !!card.first(".vostfr");
    const langs = [];
    if (hasVf) langs.push("VF");
    if (hasVost) langs.push("VOSTFR");
    if (langs.length === 0) langs.push("VOSTFR");

    const suffix = hasVf && hasVost ? " [VF/VOSTFR]" : hasVf ? " [VF]" : hasVost ? " [VOSTFR]" : "";
    const title = suffix && raw.toLowerCase().indexOf(suffix.trim().toLowerCase()) < 0 ? raw + suffix : raw;

    const img = card.first("img");
    let poster = img ? (img.attr("data-original") || img.attr("src") || null) : null;
    if (poster && !String(poster).startsWith("http")) poster = ES.absUrl(host, poster);

    const isSeries = href.indexOf("/drama/") >= 0 || href.indexOf("/serie/") >= 0;
    const abs = ES.absUrl(host, href);
    out.push({
      id: abs,
      title: title,
      url: abs,
      posterUrl: poster,
      type: isSeries ? "SERIES" : "ANIME",
      year: yM ? parseInt(yM[1], 10) : null,
      audioLangs: langs,
    });
  }
  return out;
}

async function getMainPage(page, category) {
  const p = Math.max(1, page || 1);
  const cat = category || "anime";
  const host = (cat === "hentai" || cat === "hentai-note") ? HENTAI_BASE : BASE;
  let body = "";
  try {
    body = await ES.http.get(host + "/video?search=&" + queryFor(cat) + "&page=" + p, host + "/");
  } catch (e) {
    return { items: [], page: p, hasNextPage: false };
  }
  const items = parseCards(body, host);
  return { items: items, page: p, hasNextPage: items.length >= 15 };
}

async function search(query, page, filters) {
  const q = String(query || "").trim();
  const p = Math.max(1, page || 1);
  if (!q) return await getMainPage(p, "anime");
  const enc = encodeURIComponent(q);

  let items = [];
  try {
    items = parseCards(await ES.http.get(BASE + "/video?search=" + enc + "&page=" + p, BASE + "/"), BASE);
  } catch (e) { /* le hote principal peut flancher, on tente l'autre */ }

  try {
    const h = parseCards(
      await ES.http.get(HENTAI_BASE + "/video?search=" + enc + "&t=4&page=" + p, HENTAI_BASE + "/"),
      HENTAI_BASE
    );
    const known = {};
    for (const it of items) known[it.id] = true;
    for (const it of h) if (!known[it.id]) items.push(it);
  } catch (e) { /* rubrique 18+ indisponible : on garde la liste courante */ }

  const wanted = (filters && filters.types) || [];
  if (wanted.length > 0) items = items.filter((it) => wanted.indexOf(it.type) >= 0);
  return { items: items, page: p, hasNextPage: items.length >= 15 };
}

// ---------------------------------------------------------------------
// Fiche
// ---------------------------------------------------------------------

async function load(url) {
  const isHentai =
    String(url).indexOf("/hentai/") >= 0 || String(url).indexOf("hentai.adkami.com") >= 0;
  const host = isHentai ? HENTAI_BASE : BASE;
  let clean = String(url || "");
  if (!clean.startsWith("http")) clean = host + "/" + clean.replace(/^\/+/, "");
  else if (isHentai) clean = clean.replace("https://www.adkami.com", HENTAI_BASE);

  let html = "";
  try {
    html = await ES.http.get(clean, host + "/");
  } catch (e) {
    return null;
  }
  const doc = ES.doc(html, host);

  // Le bloc #syncData porte le titre canonique et les identifiants MAL/AniList.
  let sync = {};
  const syncM = /<script[^>]*id="syncData"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (syncM) { try { sync = JSON.parse(syncM[1]) || {}; } catch (e) { sync = {}; } }

  const attrOf = (sel, name) => {
    const el = doc.first(sel);
    return el ? (el.attr(name) || "") : "";
  };
  const textOf = (sel) => {
    const el = doc.first(sel);
    return el ? (el.text || "") : "";
  };

  const title =
    (sync.name && String(sync.name).trim()) ||
    attrOf("meta[itemprop=name]", "content").trim() ||
    textOf("h1.title-header-video").split(" - ")[0].trim() ||
    "Anime";

  const poster =
    attrOf("meta[property=og:image]", "content") ||
    attrOf("img[itemprop=image]", "src") || null;

  const synopsis = deEntity(textOf("[itemprop=description]") || attrOf("meta[name=description]", "content"));

  const genres = [];
  for (const g of doc.select("span[itemprop=genre]")) {
    const t = deEntity(g.text);
    if (t && genres.indexOf(t) < 0 && genres.length < 6) genres.push(t);
  }

  const yearM = /\b(19\d{2}|20\d{2})\b/.exec(textOf(".info-header-video") || html.slice(0, 20000));

  const altTitles = [];
  for (const a of doc.select("[itemprop=alternateName]")) {
    for (const part of String(a.text || "").split(/[/,]/)) {
      const t = part.trim();
      if (t.length >= 2 && altTitles.indexOf(t) < 0) altTitles.push(t);
    }
  }
  const titles = [title].concat(altTitles).slice(0, 4);

  // Episodes : chaque lien porte son numero, sa saison et sa langue
  // directement dans le chemin /anime/<id>/<ep>/<saison>/<lang>/<x>/.
  const episodes = [];
  const seen = {};
  for (const a of doc.select("#row-nav-episode a[href], .saison-container a[href], li.saison a[href]")) {
    const href = String(a.href || a.attr("href") || "").trim();
    const m = EP_URL_RE.exec(href);
    if (!m || seen[href]) continue;
    seen[href] = true;

    const epNum = parseInt(m[2], 10) || 1;
    const sNum = parseInt(m[3], 10) || 1;
    const langCode = parseInt(m[4], 10) || 1;
    const label = String(a.text || "").toLowerCase();
    const isVf = langCode === 1 || (label.indexOf("vf") >= 0 && label.indexOf("vostfr") < 0);
    const lang = isVf ? "VF" : "VOSTFR";
    const abs = ES.absUrl(host, href);

    episodes.push({
      id: abs,
      number: epNum,
      season: sNum,
      title: "Épisode " + epNum + " [" + lang + "]",
      data: ES.hex.encode(JSON.stringify({
        epUrl: abs, lang: lang, season: sNum, ep: epNum, isHentai: isHentai, titles: titles,
      })),
    });
  }

  // Certaines fiches (films, OAV) n'ont aucune navigation : la page
  // elle-meme est l'episode.
  if (episodes.length === 0) {
    episodes.push({
      id: clean,
      number: 1,
      season: 1,
      title: "Épisode 1 [VOSTFR]",
      data: ES.hex.encode(JSON.stringify({
        epUrl: clean, lang: "VOSTFR", season: 1, ep: 1, isHentai: isHentai, titles: titles,
      })),
    });
  }
  episodes.sort((a, b) => (a.season - b.season) || (a.number - b.number));

  const externalIds = {};
  if (sync.mal_id) externalIds.mal = String(sync.mal_id);
  if (sync.anilist_id) externalIds.anilist = String(sync.anilist_id);

  return {
    id: clean,
    url: clean,
    title: title,
    synopsis: synopsis,
    posterUrl: poster,
    type: clean.indexOf("/drama/") >= 0 || clean.indexOf("/serie/") >= 0 ? "SERIES" : "ANIME",
    year: yearM ? parseInt(yearM[1], 10) : null,
    status: "ONGOING",
    genres: genres,
    externalIds: externalIds,
    episodeCount: episodes.length,
    episodes: episodes,
  };
}

// ---------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------

/**
 * L'adresse du lecteur est deguisee en lien YouTube :
 *   youtube.com/embed/<base64>
 * On decode le base64, puis pour chaque octet : (175 XOR octet) moins le
 * code du caractere courant d'une cle qui tourne en boucle.
 */
// ADKami cache ses lecteurs : l'URL est « <30 caractères de préfixe> + base64 »,
// et le contenu se retrouve par (octet ^ 175) - clé[i % 20].
//
// La version d'origine tournait sur une clé de 19 caractères au lieu de 20
// (remise à zéro à `KEY.length - 2`), donc TOUTE adresse de plus de 19 octets
// sortait corrompue : decodeAdkamiUrl rendait null, le lecteur passait pour un
// « titre sous licence », et l'extension renvoyait zéro flux. Vérifié le 30/12
// en comparant avec la fonction F() du site (/assets/Players-*.js).
const ADKAMI_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
/** base64 -> chaine d'octets (charCodeAt = octet). null si vide. */
function adkamiB64(input) {
  const clean = String(input || "").replace(/[^A-Za-z0-9+/]/g, "");
  if (!clean) return null;
  let out = "";
  let acc = 0;
  let bits = 0;
  for (let i = 0; i < clean.length; i++) {
    const v = ADKAMI_B64.indexOf(clean.charAt(i));
    if (v < 0) continue;
    acc = (acc << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out += String.fromCharCode((acc >> bits) & 0xff);
    }
  }
  return out;
}

const ADKAMI_OFFSET = 30;
function adkamiDecodeTail(raw) {
  const s = String(raw || "").trim();
  if (s.length <= ADKAMI_OFFSET) return null;
  // Decodeur base64 MAISON : `atob` n'existe pas dans l'hote QuickJS de
  // l'application (il n'est pas dans la liste des globales du moteur), donc
  // s'en remettre a lui rendait null sur TOUS les lecteurs « frame » — le
  // journal affichait « 1 lecteur(s) → youtube.com/embed/AmcWeXsbOz… » sans
  // jamais decoder. Ecrit ici en clair, sans dependance.
  const bytes = adkamiB64(s.slice(ADKAMI_OFFSET));
  if (!bytes) return null;
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += String.fromCharCode(((bytes.charCodeAt(i) & 0xff) ^ 175) - KEY.charCodeAt(i % KEY.length));
  }
  out = out.trim();
  if (!/^https?:\/\//i.test(out) && out.indexOf("//") !== 0) return null;
  if (out.indexOf("//") === 0) out = "https:" + out;
  // Une URL mal décodée contient des caractères de contrôle : on la rejette.
  if (/[\u0000-\u001f\s<>{}\"']/.test(out.replace(/\s*$/, ""))) return null;
  return out;
}

function decodeAdkamiUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return null;
  // 1) forme obfusquée (le préfixe est jeté, le reste est du base64 xoré)
  if (/youtube\.com\/embed\//i.test(trimmed) || trimmed.length > ADKAMI_OFFSET + 16) {
    const dec = adkamiDecodeTail(trimmed);
    if (dec) return dec;
  }
  // 2) adresse déjà lisible
  if (trimmed.indexOf("//") === 0) return "https:" + trimmed;
  return trimmed.indexOf("http") === 0 ? trimmed : null;
}

// Plateformes de redirection : ce ne sont pas des lecteurs. La consigne est
// claire — on n'envoie personne sur Crunchyroll (ni sur les autres).
let ADKAMI_LAST_REDIRECTS = [];
const ADKAMI_REDIRECT = /(crunchyroll|netflix|disneyplus|primevideo|amazon\.|animedigitalnetwork|animationdigitalnetwork|adkami\.com\/video|wakanim)/i;

function adkamiPlayerUrls(html) {
  const out = [];
  const seen = {};
  const push = function (raw) {
    const dec = decodeAdkamiUrl(raw);
    if (!dec || seen[dec]) return;
    if (ADKAMI_REDIRECT.test(dec)) {
      // Redirection de licence : on la note pour le journal, on ne la rend pas.
      ADKAMI_LAST_REDIRECTS.push(dec);
      return;
    }
    seen[dec] = true;
    out.push(dec);
  };
  // 1) le JSON du site : {"embed":{"type":"frame","url":"…"}} et, à l'accueil,
  //    {"player":{"name":"sibnet","url":"…"}}
  const re = /"(?:embed|player)"\s*:\s*\{[^{}]*?"url"\s*:\s*"([^"]+)"/gi;
  let m;
  while ((m = re.exec(html)) !== null) push(m[1]);
  // 2) le DOM, quand le lecteur y est écrit directement
  const domRe = /(?:data-src|data-url|data-video|src)\s*=\s*["']((?:https?:)?\/\/[^"']+)["']/gi;
  while ((m = domRe.exec(html)) !== null) {
    if (/youtube\.com\/embed|sibnet|sendvid|vudeo|vidmoly|mytv|vidzy|uqload|doodstream|streamtape|filemoon|voe\.sx|sbfull|playmogo|upbolt|vidara/i.test(m[1])) push(m[1]);
  }
  return out;
}

async function loadLinks(payloadJson) {
  const req = JSON.parse(payloadJson);
  let obj = null;
  try {
    obj = JSON.parse(ES.hex.decode(req.data || ""));
  } catch (e) {
    obj = null;
  }
  // Repli : certains hotes (et nos outils) passent directement { url }.
  if (!obj || typeof obj !== "object") {
    if (req.url) obj = { url: req.url };
    else {
      ES.log("ADKami : charge utile d'episode illisible");
      return [];
    }
  }

  // Charge utile attendue : { epUrl, lang, isHentai, … }. On accepte aussi
  // { url } (outil de debogage, appels directs) pour ne pas rendre zero flux
  // sur une forme voisine.
  const epUrl = obj.epUrl || obj.url;
  if (!epUrl) return [];

  // Le domaine 18+ n'est pas un chemin mais un HOTE : hentai.adkami.com sert
  // les memes identifiants d'anime. La detection par "/hentai/" dans l'URL ne
  // suffisait donc pas — on regarde aussi l'hote.
  const isHentai =
    obj.isHentai === true ||
    String(epUrl).indexOf("/hentai/") >= 0 ||
    String(epUrl).indexOf("hentai.adkami.com") >= 0;
  const lang = /^vf$/i.test(obj.lang || "") ? "VF" : "VOSTFR";

  // Les deux hotes publient le meme episode ; un titre peut n'avoir son
  // lecteur que sur l'un des deux (constate : l'ancien domaine 18+ garde des
  // lecteurs « frame » que le principal a remplaces par une redirection).
  const mirror = function (u, base) {
    return String(u).replace(/^https?:\/\/(?:www|hentai)\.adkami\.com/i, base);
  };
  const targets = [];
  const primaryBase = isHentai ? HENTAI_BASE : BASE;
  targets.push(mirror(epUrl, primaryBase));
  const otherBase = isHentai ? BASE : HENTAI_BASE;
  const other = mirror(epUrl, otherBase);
  if (other !== targets[0]) targets.push(other);

  let target = targets[0];
  let players = [];
  let redirects = [];
  for (let i = 0; i < targets.length && players.length === 0; i++) {
    target = targets[i];
    ADKAMI_LAST_REDIRECTS = [];
    let html = "";
    try {
      html = await ES.http.get(target, ES.http.originOf(target) + "/");
    } catch (e) {
      ES.log("ADKami : " + target + " injoignable (" + e + ")");
      continue;
    }
    players = adkamiPlayerUrls(html);
    redirects = ADKAMI_LAST_REDIRECTS.slice();
    if (players.length === 0) {
      ES.log(
        "ADKami : aucun lecteur lisible sur " + target +
        (redirects.length ? " — seulement une redirection (" + ES.http.hostOf(redirects[0]) + ")" : "")
      );
    }
  }

  if (players.length === 0) {
    // Le site ne propose qu'une redirection vers une plateforme (licence) ou
    // un lecteur YouTube, que le moteur ne sait pas resoudre. On le dit, sans
    // renvoyer l'utilisateur ailleurs.
    ES.log("ADKami : rien a lire pour cet episode (redirection/YouTube uniquement)");
    return [];
  }
  ES.log("ADKami : " + players.length + " lecteur(s) → " + players[0].slice(0, 80));

  const out = [];
  for (const p of players) {
    let links = [];
    try {
      links = (await ES.resolveAll(p, target)) || [];
    } catch (e) {
      links = [];
    }
    for (const l of links) {
      if (!l || !l.url) continue;
      out.push({
        url: l.url,
        streamType: l.streamType || "HLS",
        quality: l.quality || "UNKNOWN",
        server: l.server || ES.http.hostOf(p) || "ADKami",
        headers: l.headers || { Referer: target },
        subtitles: l.subtitles || [],
        audioLang: lang,
      });
    }
  }
  return out;
}

async function settings() {
  return [
    {
      key: "hidden_catalogs", title: "Catalogues masqués",
      summary: "Choisir les rubriques à ne pas afficher",
      type: "MULTI_LIST", defaultValue: "",
      options: ADKAMI_CATALOGS.map((catalog) => catalog.title), category: "Catalogues",
    }
  ];
}


// =====================================================================
// EXPORT GLOBAL EXPLICITE — ne pas retirer.
//
// Si le moteur evalue ce fichier comme un MODULE, les declarations de
// haut niveau restent locales au module : `typeof getMainPage` vaut
// alors "undefined" cote hote, et JsProviderEngine retombe
// silencieusement sur son repli vide (succes, 0 resultat, aucune
// erreur). Verifie dans un vrai QuickJS :
//   global -> function   |   module -> undefined
// Ces affectations rendent le script correct dans les DEUX modes.
// =====================================================================
try { globalThis.categories = categories; } catch (e) {}
try { globalThis.getMainPage = getMainPage; } catch (e) {}
try { globalThis.search = search; } catch (e) {}
try { globalThis.load = load; } catch (e) {}
try { globalThis.loadLinks = loadLinks; } catch (e) {}
try { globalThis.settings = settings; } catch (e) {}
try { globalThis.resolveExtractor = resolveExtractor; } catch (e) {}
try { globalThis.ES = ES; } catch (e) {}

// ---- shim canal Milly : épisodes -> saisons ----
(function () {
  var g = typeof globalThis !== "undefined" ? globalThis : this;
  var orig = g.load;
  if (typeof orig !== "function" || orig.__millySeasons) return;
  var wrapped = async function (url) {
    var d = await orig.apply(this, arguments);
    try {
      if (d && Array.isArray(d.episodes) && d.episodes.length &&
          (!Array.isArray(d.seasons) || d.seasons.length === 0)) {
        // Regrouper par `season`, pas tout dans « Saison 1 ».
        //
        // Défaut mesuré (French-Stream × Stranger Things, 30/12) : 168
        // épisodes rendus dans UNE saison nommée « Épisodes », avec huit
        // numéros répétés cinq fois — l'écran de fiche n'avait donc aucune
        // saison à proposer et la lecture partait sur un numéro ambigu.
        var groups = {};
        var order = [];
        for (var i = 0; i < d.episodes.length; i++) {
          var ep = d.episodes[i];
          var copy = {};
          for (var k in ep) copy[k] = ep[k];
          if (copy.number == null) copy.number = i + 1;
          var s = copy.season == null ? 1 : copy.season;
          copy.season = s;
          if (!groups[s]) { groups[s] = []; order.push(s); }
          groups[s].push(copy);
        }
        order.sort(function (a, b) { return a - b; });
        var only = order.length === 1;
        d.seasons = order.map(function (s) {
          var eps = groups[s];
          return {
            number: s,
            name: only ? (eps.length > 1 ? "Épisodes" : "Vidéo") : "Saison " + s,
            episodes: eps
          };
        });
        if (d.episodeCount == null) d.episodeCount = d.episodes.length;
      }
    } catch (e) {}
    return d;
  };
  wrapped.__millySeasons = true;
  g.load = wrapped;
})();
