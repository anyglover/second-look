const test = require("node:test");
const assert = require("node:assert");
require("../src/rules.js");
const { analyze, registeredDomain, brandInHost, extractLinks } = require("../src/engine.js");
const { scams, legit } = require("./samples.js");

test("every scam sample is at least Caution", () => {
  for (const s of scams) {
    const r = analyze(s.text);
    assert.ok(r.level === "high" || r.level === "caution",
      `${s.name} rated ${r.level} (score ${r.score}): ${r.flags.map(f => f.id).join(", ")}`);
  }
});

test("at least 90% of scam samples are High", () => {
  const high = scams.filter(s => analyze(s.text).level === "high");
  const missed = scams.filter(s => analyze(s.text).level !== "high").map(s => s.name);
  assert.ok(high.length / scams.length >= 0.9, `Only ${high.length}/${scams.length} high. Missed: ${missed.join(", ")}`);
});

test("no legitimate sample is rated High", () => {
  for (const s of legit) {
    const r = analyze(s.text);
    assert.notStrictEqual(r.level, "high",
      `${s.name} wrongly rated high: ${r.flags.map(f => f.id).join(", ")}`);
  }
});

test("most legitimate samples are Low", () => {
  const low = legit.filter(s => analyze(s.text).level === "low");
  assert.ok(low.length / legit.length >= 0.8, `Only ${low.length}/${legit.length} low`);
});

test("empty input", () => {
  assert.strictEqual(analyze("   ").level, "empty");
});

test("real 2FA message does not trigger the share-code rule", () => {
  const r = analyze("Your verification code is 123456. Never share this code.");
  assert.ok(!r.flags.some(f => f.id === "share-code"));
});

test("brand impersonation detection", () => {
  assert.strictEqual(brandInHost("usps-redelivery-help.com"), "usps");
  assert.strictEqual(brandInHost("paypalsecure.net"), "paypal");
  assert.strictEqual(brandInHost("groups.example.com"), null);
  assert.strictEqual(brandInHost("applebees.com"), null);
  const r = analyze("Log in at https://paypal.com.account-verify.info/login");
  assert.ok(r.flags.some(f => f.id === "link-impersonation"));
  const ok = analyze("Your receipt: https://www.paypal.com/activity");
  assert.ok(!ok.flags.some(f => f.id === "link-impersonation"));
});

test("registered domain handles two-level suffixes", () => {
  assert.strictEqual(registeredDomain("www.amazon.com.mx"), "amazon.com.mx");
  assert.strictEqual(registeredDomain("a.b.example.co.uk"), "example.co.uk");
});

test("email addresses are not treated as links", () => {
  assert.strictEqual(extractLinks("write to maria@gmail.com").length, 0);
});

test("@ trick in links is caught", () => {
  const r = analyze("Verify: http://www.chase.com@evil-site.top/login");
  assert.ok(r.flags.some(f => f.id === "link-userinfo"));
  assert.strictEqual(r.level, "high");
});

test("accents do not matter", () => {
  const a = analyze("Ingrese su contraseña de inmediato");
  const b = analyze("Ingrese su contrasena de inmediato");
  assert.deepStrictEqual(a.flags.map(f => f.id), b.flags.map(f => f.id));
});
