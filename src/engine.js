/*
 * Second Look — analysis engine.
 * Runs entirely on the device. No network calls, no storage.
 *
 * analyze(text) -> {
 *   level: "high" | "caution" | "low" | "empty",
 *   score: number,
 *   critical: boolean,
 *   flags: [{ id, cat, weight, en, es }],
 *   categories: [cat, ...]   // strongest first
 *   links: [{ url, host }]
 * }
 */
(function (root) {
  "use strict";

  var R = root.SecondLookRules ||
    (typeof require === "function" ? require("./rules.js") : null);

  var HIGH_SCORE = 5;
  var CAUTION_SCORE = 2;

  var TWO_LEVEL_SUFFIXES = [
    "co.uk", "org.uk", "ac.uk", "gov.uk", "com.mx", "gob.mx", "org.mx", "com.br",
    "com.au", "co.jp", "com.ar", "com.co", "com.es", "com.pe", "com.ve", "co.in"
  ];

  var BRAND_NAMES = {
    usps: "USPS", ups: "UPS", fedex: "FedEx", dhl: "DHL", amazon: "Amazon",
    paypal: "PayPal", apple: "Apple", icloud: "iCloud", microsoft: "Microsoft",
    netflix: "Netflix", chase: "Chase", wellsfargo: "Wells Fargo",
    bankofamerica: "Bank of America", citi: "Citi", zelle: "Zelle",
    venmo: "Venmo", cashapp: "Cash App", irs: "IRS", ssa: "Social Security",
    uscis: "USCIS", medicare: "Medicare", walmart: "Walmart", costco: "Costco",
    facebook: "Facebook", instagram: "Instagram", whatsapp: "WhatsApp",
    coinbase: "Coinbase"
  };

  var LINK_TLDS = [
    "com", "net", "org", "info", "biz", "us", "co", "io", "me", "app", "gov",
    "edu", "mx", "es", "ly", "to", "gl", "at", "de", "uk", "ca", "cn", "ru",
    "in", "link", "page", "store", "tv", "ai"
  ].concat(R.RISKY_TLDS);

  // Full URLs, www. links, and bare domains like "usps-track.top/abc".
  var LINK_RE = new RegExp(
    "(?:https?:\\/\\/[^\\s<>\"']+)" +
    "|(?:www\\.[^\\s<>\"']+)" +
    "|(?<![@\\w.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:" +
    LINK_TLDS.join("|") +
    ")(?![a-z0-9-])(?:\\/[^\\s<>\"']*)?",
    "gi"
  );

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[‘’ʼ]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[ \t]+/g, " ");
  }

  function extractLinks(text) {
    var found = String(text || "").match(LINK_RE) || [];
    var seen = {};
    var out = [];
    found.forEach(function (raw) {
      var url = raw.replace(/[.,;:!?)\]}>'"]+$/, "");
      var host = hostOf(url);
      if (!host || seen[url]) return;
      seen[url] = true;
      out.push({ url: url, host: host.host, userinfo: host.userinfo });
    });
    return out;
  }

  function hostOf(url) {
    var rest = url.replace(/^[a-z]+:\/\//i, "");
    var authority = rest.split(/[\/?#]/)[0];
    var userinfo = authority.indexOf("@") !== -1;
    var host = authority.slice(authority.lastIndexOf("@") + 1)
      .replace(/:\d+$/, "")
      .toLowerCase();
    if (!host || host.indexOf(".") === -1) return null;
    return { host: host, userinfo: userinfo };
  }

  function registeredDomain(host) {
    var labels = host.split(".");
    if (labels.length <= 2) return host;
    var lastTwo = labels.slice(-2).join(".");
    if (TWO_LEVEL_SUFFIXES.indexOf(lastTwo) !== -1) return labels.slice(-3).join(".");
    return lastTwo;
  }

  function brandInHost(host) {
    var tokens = host.split(/[.-]/);
    var brands = Object.keys(R.BRANDS);
    for (var i = 0; i < brands.length; i++) {
      var b = brands[i];
      for (var j = 0; j < tokens.length; j++) {
        var t = tokens[j];
        if (t === b) return b;
        if (t.length > b.length) {
          if (t.indexOf(b) === 0 && R.BRAND_AFFIXES.indexOf(t.slice(b.length)) !== -1) return b;
          if (t.slice(-b.length) === b && R.BRAND_AFFIXES.indexOf(t.slice(0, t.length - b.length)) !== -1) return b;
        }
      }
    }
    return null;
  }

  function isOfficial(host, brand) {
    var reg = registeredDomain(host);
    var official = R.BRANDS[brand] || [];
    for (var i = 0; i < official.length; i++) {
      if (reg === official[i] || host === official[i]) return true;
    }
    return false;
  }

  function fill(str, vars) {
    return str.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ""; });
  }

  function linkFlags(links, opts) {
    var flags = {};
    function add(id, vars) {
      if (flags[id]) return;
      var t = R.LINK_TEXT[id];
      flags[id] = {
        id: id,
        cat: "link",
        weight: t.weight,
        critical: !!t.critical,
        en: fill(t.en, vars || {}),
        es: fill(t.es, vars || {})
      };
    }

    if (links.length) add("link-present");

    links.forEach(function (l) {
      var host = l.host;
      var labels = host.split(".");
      var tld = labels[labels.length - 1];
      var reg = registeredDomain(host);

      if (l.userinfo) add("link-userinfo");
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) { add("link-ip"); return; }
      if (host.indexOf("xn--") !== -1 || /[^\x00-\x7f]/.test(host)) add("link-punycode");
      if (R.SHORTENERS.indexOf(reg) !== -1 || R.SHORTENERS.indexOf(host) !== -1) add("link-shortener");
      if (R.RISKY_TLDS.indexOf(tld) !== -1) add("link-risky-tld", { tld: "." + tld });
      if (labels.length >= 5) add("link-many-subdomains");

      if (opts && typeof opts.isReported === "function" && opts.isReported(host)) {
        add("link-reported");
      }

      var brand = brandInHost(host);
      if (brand && !isOfficial(host, brand)) {
        add("link-impersonation", { brand: BRAND_NAMES[brand] || brand });
      }
    });

    return Object.keys(flags).map(function (k) { return flags[k]; });
  }

  function textFlags(norm) {
    var out = [];
    R.RULES.forEach(function (rule) {
      var hit = rule.patterns.some(function (p) { return p.test(norm); });
      if (!hit) return;
      if (rule.unless && rule.unless.some(function (p) { return p.test(norm); })) return;
      out.push({
        id: rule.id,
        cat: rule.cat,
        weight: rule.weight,
        critical: !!rule.critical,
        en: rule.en,
        es: rule.es
      });
    });
    return out;
  }

  // Combinations that are almost always scams even if each part is mild.
  var COMBOS = [
    { all: ["family"], any: ["money", "payment"] },
    { all: ["gov"], any: ["payment", "money", "credentials", "threat"] },
    { all: ["threat"], any: ["payment", "money", "credentials"] },
    { all: ["techsupport"], any: ["callback"] },
    { all: ["account"], any: ["credentials"] },
    { all: ["utility"], any: ["money", "payment", "callback"] }
  ];

  function comboHit(cats) {
    return COMBOS.some(function (c) {
      var allOk = c.all.every(function (x) { return cats.indexOf(x) !== -1; });
      var anyOk = c.any.some(function (x) { return cats.indexOf(x) !== -1; });
      var alsoOk = !c.also || c.also.some(function (x) { return cats.indexOf(x) !== -1; });
      return allOk && anyOk && alsoOk;
    });
  }

  function analyze(text, opts) {
    var raw = String(text || "").trim();
    if (!raw) {
      return { level: "empty", score: 0, critical: false, flags: [], categories: [], links: [] };
    }

    var norm = normalize(raw);
    var links = extractLinks(raw.toLowerCase());
    var flags = textFlags(norm).concat(linkFlags(links, opts));

    flags.sort(function (a, b) { return b.weight - a.weight; });

    var score = flags.reduce(function (s, f) { return s + f.weight; }, 0);
    var cats = [];
    flags.forEach(function (f) { if (cats.indexOf(f.cat) === -1) cats.push(f.cat); });

    var critical = flags.some(function (f) { return f.critical; }) || comboHit(cats);

    var level = "low";
    if (critical || score >= HIGH_SCORE) level = "high";
    else if (score >= CAUTION_SCORE) level = "caution";

    return {
      level: level,
      score: score,
      critical: critical,
      flags: flags,
      categories: cats,
      links: links.map(function (l) { return { url: l.url, host: l.host }; })
    };
  }

  var api = {
    analyze: analyze,
    normalize: normalize,
    extractLinks: extractLinks,
    registeredDomain: registeredDomain,
    brandInHost: brandInHost
  };

  root.SecondLook = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
