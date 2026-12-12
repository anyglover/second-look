# Security

## Reporting a problem
If you find a security issue in Second Look, please report it privately using
**Security → Report a vulnerability** on this repository, rather than opening a public issue.

If Second Look called a real scam "nothing obvious" or flagged a legitimate message,
that is not a security issue. Please open a regular issue (remove any personal details first).

## How Second Look protects users
- All checks run in the browser. Messages and screenshots are never sent to a server, stored, or logged.
- Screenshots are read on the device by Tesseract.js, self-hosted under `ocr/` (Apache-2.0).
- No analytics, cookies, trackers, or third-party requests. The font is self-hosted.
- A strict Content Security Policy only allows the site's own files to load. `wasm-unsafe-eval` is allowed only so the on-device screenshot reader (WebAssembly) can run; JavaScript `eval` stays blocked.
- The reported-scam-site list is downloaded whole and checked on the device.

## How the project is protected
- GitHub Actions are pinned to exact commit SHAs and updated through reviewed Dependabot pull requests.
- The build job has the minimum permissions GitHub Pages needs and uses no secrets.
- The list builder refuses to publish a list that is tiny or shrank by more than half.
