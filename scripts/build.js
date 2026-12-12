// Builds dist/index.html: one self-contained file (used for previews and sharing as a single page).
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html.replace(/<script src="(src\/[^"]+)"><\/script>/g, (_, f) =>
  "<script>\n" + fs.readFileSync(path.join(root, f), "utf8") + "\n</script>");
// Single-file build: no service worker or manifest (they need their own files).
// The single-file build inlines scripts and the font, so drop the strict policy there.
html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, "");
const font = (w) => "data:font/woff2;base64," + fs.readFileSync(path.join(root, "fonts", `atkinson-${w}.woff2`)).toString("base64");
html = html.replace("url(fonts/atkinson-400.woff2)", `url(${font(400)})`).replace("url(fonts/atkinson-700.woff2)", `url(${font(700)})`);
html = html.replace(/<link rel="manifest"[^>]*>\n/, "")
  .replace(/<link rel="icon"[^>]*>\n/, "")
  .replace(/<link rel="apple-touch-icon"[^>]*>\n/, "")
  .replace("<script>\n", "<script>window.SL_NO_SW = true;</script>\n<script>\n");
fs.mkdirSync(path.join(root, "dist"), { recursive: true });
fs.writeFileSync(path.join(root, "dist", "index.html"), html);
// Copy the scam list next to it, if it has been built (node scripts/update-lists.js).
const data = path.join(root, "data");
if (fs.existsSync(path.join(data, "blocklist.txt"))) {
  fs.mkdirSync(path.join(root, "dist", "data"), { recursive: true });
  ["blocklist.txt", "blocklist-meta.json"].forEach((f) =>
    fs.copyFileSync(path.join(data, f), path.join(root, "dist", "data", f)));
}
console.log("dist/index.html", (Buffer.byteLength(html) / 1024).toFixed(1) + " KB");
