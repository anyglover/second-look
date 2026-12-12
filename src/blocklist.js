/*
 * Second Look — reported-scam-site list.
 *
 * The list is shipped as 40-bit hashes of website names (not the names themselves),
 * sorted and delta-encoded. The phone downloads the whole file and checks links
 * locally, so nothing about the user's message leaves the device.
 *
 * File format (data/blocklist.txt, base64 of):
 *   bytes 0-3   "SLB1"
 *   then        varint-encoded gaps between sorted 40-bit hashes
 */
(function (root) {
  "use strict";

  var BITS = 40;
  var MAGIC = "SLB1";

  // Platforms where anyone can make a site. Only the exact address can be listed,
  // never the whole platform.
  var SHARED_HOSTS = [
    "000webhostapp.com", "github.io", "firebaseapp.com", "web.app", "weebly.com",
    "wixsite.com", "blogspot.com", "vercel.app", "netlify.app", "pages.dev",
    "r2.dev", "workers.dev", "glitch.me", "herokuapp.com", "azurewebsites.net",
    "appspot.com", "webflow.io", "square.site", "myshopify.com", "wordpress.com",
    "godaddysites.com", "carrd.co", "framer.app", "replit.app", "repl.co",
    "onrender.com", "surge.sh", "translate.goog", "ipfs.io", "dweb.link",
    "sites.google.com", "docs.google.com", "forms.gle", "s3.amazonaws.com",
    "blob.core.windows.net", "storage.googleapis.com", "sharepoint.com",
    "my.canva.site", "notion.site", "linktr.ee"
  ];

  // Big, legitimate sites that must never be flagged as a whole, even if a
  // public list contains them by mistake.
  var NEVER_FLAG = [
    "google.com", "youtube.com", "facebook.com", "instagram.com", "whatsapp.com",
    "microsoft.com", "live.com", "office.com", "outlook.com", "apple.com",
    "icloud.com", "amazon.com", "amazonaws.com", "github.com",
    "githubusercontent.com", "gitlab.com", "dropbox.com", "discord.com",
    "discordapp.com", "cloudflare.com", "wetransfer.com", "mediafire.com",
    "paypal.com", "linkedin.com", "twitter.com", "x.com", "t.me", "telegram.org",
    "yahoo.com", "bing.com", "usps.com", "ups.com", "fedex.com", "irs.gov",
    "ssa.gov", "uscis.gov", "chase.com", "wellsfargo.com", "bankofamerica.com",
    "wikipedia.org", "canva.com", "zoom.us", "adobe.com", "box.com",
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "cutt.ly", "rb.gy"
  ];

  var TWO_LEVEL = ["co.uk", "org.uk", "ac.uk", "gov.uk", "com.mx", "gob.mx", "org.mx",
    "com.br", "com.au", "co.jp", "com.ar", "com.co", "com.es", "com.pe", "com.ve", "co.in"];

  function cyrb53(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }

  function hash(host) {
    return Math.floor(cyrb53(host) / Math.pow(2, 53 - BITS));
  }

  function cleanHost(h) {
    return String(h || "").trim().toLowerCase().replace(/^\*\./, "").replace(/\.$/, "").replace(/^www\./, "");
  }

  function endsWithHost(host, suffix) {
    return host === suffix || host.slice(-(suffix.length + 1)) === "." + suffix;
  }

  function sharedPlatform(host) {
    for (var i = 0; i < SHARED_HOSTS.length; i++) {
      if (endsWithHost(host, SHARED_HOSTS[i])) return SHARED_HOSTS[i];
    }
    return null;
  }

  function registeredDomain(host) {
    var labels = host.split(".");
    if (labels.length <= 2) return host;
    var lastTwo = labels.slice(-2).join(".");
    return TWO_LEVEL.indexOf(lastTwo) !== -1 ? labels.slice(-3).join(".") : lastTwo;
  }

  /* Names to look up for a link's host: the host itself, then each parent
     domain down to the registered domain. On shared platforms, only the exact host. */
  function candidates(host) {
    host = cleanHost(host);
    if (!host) return [];
    var platform = sharedPlatform(host);
    if (platform) return host === platform ? [] : [host];
    var reg = registeredDomain(host);
    var out = [host];
    var labels = host.split(".");
    for (var i = 1; i < labels.length; i++) {
      var parent = labels.slice(i).join(".");
      if (parent.length < reg.length) break;
      out.push(parent);
    }
    return out.filter(function (h, i, a) { return a.indexOf(h) === i; });
  }

  /* Build side (Node): decide which names are allowed onto the list. */
  function keepEntry(host) {
    host = cleanHost(host);
    if (!host || host.indexOf(".") === -1) return false;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return false; // IPs are flagged by pattern already
    if (!/^[a-z0-9.-]+$/.test(host)) return false;
    if (SHARED_HOSTS.indexOf(host) !== -1) return false;
    var reg = registeredDomain(host);
    for (var i = 0; i < NEVER_FLAG.length; i++) {
      if (endsWithHost(host, NEVER_FLAG[i])) return false;
    }
    return reg.indexOf(".") !== -1;
  }

  function encode(hosts) {
    var set = {};
    var hs = [];
    hosts.forEach(function (h) {
      var v = hash(cleanHost(h));
      if (!set[v]) { set[v] = 1; hs.push(v); }
    });
    hs.sort(function (a, b) { return a - b; });
    var bytes = [MAGIC.charCodeAt(0), MAGIC.charCodeAt(1), MAGIC.charCodeAt(2), MAGIC.charCodeAt(3)];
    var prev = 0;
    hs.forEach(function (v) {
      var g = v - prev;
      prev = v;
      while (g >= 128) { bytes.push((g % 128) | 128); g = Math.floor(g / 128); }
      bytes.push(g);
    });
    return { bytes: new Uint8Array(bytes), count: hs.length };
  }

  /* Phone side: decode into a sorted array for fast binary search. */
  function decode(input) {
    var b;
    if (typeof input === "string") {
      var txt = input.replace(/\s+/g, "");
      if (typeof atob === "function") {
        var bin = atob(txt);
        b = new Uint8Array(bin.length);
        for (var k = 0; k < bin.length; k++) b[k] = bin.charCodeAt(k);
      } else {
        b = new Uint8Array(Buffer.from(txt, "base64"));
      }
    } else {
      b = new Uint8Array(input);
    }
    var head = String.fromCharCode(b[0], b[1], b[2], b[3]);
    if (head !== MAGIC) throw new Error("bad list file");
    var out = [];
    var prev = 0, cur = 0, mult = 1;
    for (var i = 4; i < b.length; i++) {
      cur += (b[i] & 127) * mult;
      if (b[i] & 128) { mult *= 128; continue; }
      prev += cur;
      out.push(prev);
      cur = 0; mult = 1;
    }
    return Float64Array.from(out);
  }

  function has(sorted, v) {
    var lo = 0, hi = sorted.length - 1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (sorted[mid] === v) return true;
      if (sorted[mid] < v) lo = mid + 1; else hi = mid - 1;
    }
    return false;
  }

  /* Returns a function host -> boolean. */
  function makeChecker(sorted) {
    return function (host) {
      var c = candidates(host);
      for (var i = 0; i < c.length; i++) if (has(sorted, hash(c[i]))) return true;
      return false;
    };
  }

  var api = {
    hash: hash, candidates: candidates, keepEntry: keepEntry, encode: encode,
    decode: decode, makeChecker: makeChecker, cleanHost: cleanHost,
    SHARED_HOSTS: SHARED_HOSTS, NEVER_FLAG: NEVER_FLAG
  };
  root.SecondLookList = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
