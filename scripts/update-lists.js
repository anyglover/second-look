#!/usr/bin/env node
/*
 * Downloads public lists of reported scam / phishing / malware websites and builds
 * data/blocklist.txt + data/blocklist-meta.json for the app.
 *
 * Runs every 6 hours in GitHub Actions (.github/workflows/deploy.yml).
 * Usage: node scripts/update-lists.js [--from-file path.txt ...]   (offline testing)
 */
const fs = require("fs");
const path = require("path");
const L = require("../src/blocklist.js");

const OUT = path.join(__dirname, "..", "data");
const MIN_ENTRIES = 1000;        // refuse to publish a suspiciously small list
const MAX_DROP = 0.5;            // refuse if the list shrinks by more than half

const SOURCES = [
  {
    name: "Phishing.Database (active phishing domains)",
    license: "MIT",
    url: "https://raw.githubusercontent.com/Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE.txt",
    parse: (t) => t.split("\n")
  },
  {
    // URLhaus data via the malware-filter project (CC0/MIT), rebuilt twice a day.
    // abuse.ch retired its own public hostfile download (HTTP 410).
    name: "URLhaus by abuse.ch (malware sites, via malware-filter)",
    license: "CC0",
    url: [
      "https://malware-filter.gitlab.io/malware-filter/urlhaus-filter-hosts.txt",
      "https://curbengh.github.io/urlhaus-filter/urlhaus-filter-hosts.txt",
      "https://malware-filter.pages.dev/urlhaus-filter-hosts.txt"
    ],
    parse: (t) => t.split("\n")
      .filter((l) => l.trim() && !/^[#!]/.test(l.trim()))
      .map((l) => { const p = l.trim().split(/\s+/); return p[p.length - 1]; })
  }
];

async function fetchText(urls) {
  let last;
  for (const url of [].concat(urls)) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "second-look-list-builder" } });
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
      return await res.text();
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

async function main() {
  const fromFiles = process.argv.includes("--from-file")
    ? process.argv.slice(process.argv.indexOf("--from-file") + 1) : null;

  let hosts = [];
  const used = [];

  if (fromFiles) {
    fromFiles.forEach((f) => { hosts = hosts.concat(fs.readFileSync(f, "utf8").split("\n")); });
    used.push({ name: "local files", entries: hosts.length });
  } else {
    for (const s of SOURCES) {
      try {
        const list = s.parse(await fetchText(s.url));
        hosts = hosts.concat(list);
        used.push({ name: s.name, license: s.license, entries: list.length });
        console.log(`ok   ${s.name}: ${list.length}`);
      } catch (e) {
        console.warn(`skip ${s.name}: ${e.message}`);
      }
    }
  }

  // Clean, filter out shared platforms and big legitimate sites.
  const kept = [...new Set(hosts.map(L.cleanHost))].filter(L.keepEntry);

  // Drop subdomains when their parent is already listed (the phone checks parents too).
  const set = new Set(kept);
  const slim = kept.filter((h) => {
    const c = L.candidates(h);
    return !c.slice(1).some((p) => set.has(p));
  });

  if (slim.length < MIN_ENTRIES) throw new Error(`Only ${slim.length} entries; not publishing.`);

  const metaPath = path.join(OUT, "blocklist-meta.json");
  if (fs.existsSync(metaPath)) {
    const prev = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    if (prev.count && slim.length < prev.count * (1 - MAX_DROP)) {
      throw new Error(`List shrank from ${prev.count} to ${slim.length}; not publishing.`);
    }
  }

  const { bytes, count } = L.encode(slim);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "blocklist.txt"), Buffer.from(bytes).toString("base64"));
  fs.writeFileSync(metaPath, JSON.stringify({
    updated: new Date().toISOString(),
    count,
    sources: used
  }, null, 2));
  console.log(`wrote ${count} sites, ${(bytes.length * 4 / 3 / 1024).toFixed(0)} KB`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
