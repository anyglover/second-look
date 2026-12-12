# Second Look / Segunda Mirada

A free, private, bilingual (English/Spanish) scam checker for non-technical people.
Paste a suspicious text, email or link → get a plain-language verdict, the warning
signs found, and what to do next.

- **Private by design:** all analysis runs in the browser. No server, no tracking, nothing stored.
- **Never says "safe":** the lowest verdict still tells people to verify.
- **Installable & offline:** add to home screen; works without a connection after first visit.

## Run locally
```bash
npx serve .          # or: python3 -m http.server 8000
```
Open http://localhost:8000

## Test
```bash
node --test tests/*.test.js
```
Samples live in `tests/samples.js`. Add every real scam you see there and re-run.

## Build a single-file version
```bash
node scripts/build.js   # → dist/index.html (everything inlined)
```

## Deploy (free, with automatic scam-list updates)
1. Create a GitHub repository and push this folder to the `main` branch.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. That's it. `.github/workflows/deploy.yml` runs on every push and **every 6 hours**:
   it runs the tests, downloads the public scam lists, builds `data/blocklist.txt`,
   and publishes the site at https://secondlook-check.com (custom domain set in Settings → Pages).
4. To refresh right away: **Actions → Update scam list and deploy → Run workflow**.

The job refuses to publish if the new list is tiny (under 1,000 sites) or less than
half the size of the last one, so a broken source can't wipe out protection.

## Reported-scam-site list
- Sources: [Phishing.Database](https://github.com/Phishing-Database/Phishing.Database) (MIT) and
  [URLhaus](https://urlhaus.abuse.ch/) by abuse.ch (CC0).
- Stored as 40-bit hashes of website names, about 1.3 MB to download (compressed).
- The phone downloads the whole list and checks links locally. Nothing about the
  user's message is sent anywhere.
- Shared platforms (Google Sites, GitHub Pages, Netlify…) are only ever matched on the
  exact address, and big legitimate sites can never be listed (`src/blocklist.js`).
- Build it locally: `node scripts/update-lists.js`

## Project layout
| Path | What it is |
|---|---|
| `index.html` | Page layout and styles |
| `src/rules.js` | Red-flag rules (EN + ES patterns, weights, explanations) |
| `src/blocklist.js` | Reported-scam-site list: format, matching, safety filters |
| `scripts/update-lists.js` | Downloads public lists and builds `data/blocklist.txt` |
| `.github/workflows/deploy.yml` | Every-6-hours list update + deploy to GitHub Pages |
| `src/ocr.js`, `ocr/` | On-device screenshot reading (Tesseract.js, English + Spanish, ~7 MB loaded on first use) |
| `src/engine.js` | Analysis: text rules, link checks, scoring, verdict |
| `src/i18n.js` | All user-facing text in both languages |
| `src/app.js` | UI wiring |
| `fonts/` | Self-hosted Atkinson Hyperlegible (SIL Open Font License) |
| `SECURITY.md` | How to report problems; how users and the project are protected |
| `sw.js`, `manifest.webmanifest`, `icon*` | Install-to-home-screen + offline |
| `docs/REQUIREMENTS.md` | Scope, requirements, design, release plan |

## Adding a rule
1. Add an entry to `RULES` in `src/rules.js` (patterns without accents; text is normalized).
2. Add a scam sample **and** a similar legitimate message to `tests/samples.js`.
3. `node --test tests/*.test.js` must stay green: no legitimate message may score High.

## Roadmap
v0.3 "I've been hacked" guide · v0.4 optional AI second opinion
