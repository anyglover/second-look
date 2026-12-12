const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
require("../src/rules.js");
const L = require("../src/blocklist.js");
const { analyze } = require("../src/engine.js");
const { legit } = require("./samples.js");

const sample = ["evil-bank-login.top", "paypa1-secure.com", "victim.000webhostapp.com", "scam.co.uk"];

function checkerFor(hosts) {
  const { bytes } = L.encode(hosts.filter(L.keepEntry));
  return L.makeChecker(L.decode(bytes.buffer));
}

test("encode/decode round trip finds listed sites", () => {
  const check = checkerFor(sample);
  assert.ok(check("evil-bank-login.top"));
  assert.ok(check("paypa1-secure.com"));
  assert.ok(check("WWW.paypa1-secure.com"));
  assert.ok(!check("example.com"));
});

test("subdomains of a listed site are caught", () => {
  const check = checkerFor(sample);
  assert.ok(check("login.account.evil-bank-login.top"));
  assert.ok(check("secure.scam.co.uk"));
});

test("shared platforms: only the exact listed address is flagged", () => {
  const check = checkerFor(sample);
  assert.ok(check("victim.000webhostapp.com"));
  assert.ok(!check("someone-else.000webhostapp.com"));
  assert.ok(!check("000webhostapp.com"));
});

test("big legitimate sites can never enter the list", () => {
  ["sites.google.com", "google.com", "docs.google.com", "mail.google.com", "github.io",
    "amazon.com", "s3.amazonaws.com", "bit.ly", "chase.com", "1.2.3.4"].forEach((h) => {
    assert.strictEqual(L.keepEntry(h), false, h);
  });
  assert.strictEqual(L.keepEntry("evil.top"), true);
});

test("engine flags a reported link as High", () => {
  const check = checkerFor(sample);
  const r = analyze("Hi, see this: https://paypa1-secure.com/a", { isReported: check });
  assert.ok(r.flags.some((f) => f.id === "link-reported"));
  assert.strictEqual(r.level, "high");
});

test("engine works without a list", () => {
  const r = analyze("Hi, see this: https://paypa1-secure.com/a", { isReported: null });
  assert.ok(!r.flags.some((f) => f.id === "link-reported"));
});

const real = path.join(__dirname, "..", "data", "blocklist.txt");
test("real list: well-known legitimate sites are not flagged", { skip: !fs.existsSync(real) }, () => {
  const check = L.makeChecker(L.decode(fs.readFileSync(real, "utf8")));
  const good = [
    "google.com", "www.google.com", "mail.google.com", "sites.google.com", "docs.google.com",
    "amazon.com", "www.amazon.com", "apple.com", "microsoft.com", "login.microsoftonline.com",
    "chase.com", "secure.chase.com", "wellsfargo.com", "bankofamerica.com", "usps.com",
    "tools.usps.com", "ups.com", "fedex.com", "irs.gov", "ssa.gov", "uscis.gov",
    "paypal.com", "venmo.com", "zellepay.com", "cash.app", "netflix.com", "facebook.com",
    "instagram.com", "whatsapp.com", "walmart.com", "target.com", "costco.com",
    "xcelenergy.com", "e-zpassny.com", "expresstoll.com", "colorado.gov", "denvergov.org",
    "github.io", "netlify.app", "vercel.app", "wikipedia.org", "nytimes.com", "cnn.com",
    "univision.com", "telemundo.com", "bbva.com", "bancoazteca.com.mx", "amazon.com.mx"
  ];
  const flagged = good.filter(check);
  assert.deepStrictEqual(flagged, [], "Wrongly flagged: " + flagged.join(", "));
  for (const s of legit) {
    const r = analyze(s.text, { isReported: check });
    assert.notStrictEqual(r.level, "high", s.name);
  }
});
