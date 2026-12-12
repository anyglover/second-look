/*
 * Second Look — read text from a screenshot, on the device.
 *
 * Uses Tesseract.js, self-hosted under ocr/ (no outside requests). The reader and
 * the English + Spanish language files (about 7 MB) download the first time someone
 * picks a screenshot; after that the browser keeps them.
 * The image never leaves the device.
 */
(function (root) {
  "use strict";

  var BASE = "ocr/";
  var workerPromise = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (root.Tesseract) return resolve();
      var s = document.createElement("script");
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("Could not load " + src)); };
      document.head.appendChild(s);
    });
  }

  function getWorker(onProgress) {
    if (workerPromise) return workerPromise;
    workerPromise = loadScript(BASE + "tesseract.min.js").then(function () {
      return root.Tesseract.createWorker(["eng", "spa"], 1, {
        workerPath: BASE + "worker.min.js",
        corePath: BASE + "core/",
        langPath: BASE + "lang",
        gzip: true,
        workerBlobURL: false, // keep the worker on our own site (strict security policy)
        logger: function (m) {
          if (onProgress && m && typeof m.progress === "number") onProgress(m.status, m.progress);
        }
      });
    }).catch(function (e) {
      workerPromise = null; // allow a retry
      throw e;
    });
    return workerPromise;
  }

  /*
   * Clean up a phone screenshot so the reader does better:
   * - scale small images up and huge ones down
   * - colored chat bubbles (usually the person's own sent messages, white text on
   *   blue/green) are blanked out, so they don't confuse the reader
   * - dark mode is flipped to dark text on a light background
   */
  function prepare(bitmap) {
    var w = bitmap.width, h = bitmap.height;
    var scale = 1;
    if (w < 900) scale = 900 / w;
    if (w * scale > 2000) scale = 2000 / w;
    if (h * scale > 8000) scale = 8000 / h;
    var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));

    var canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, cw, ch);

    var img = ctx.getImageData(0, 0, cw, ch);
    var d = img.data;
    var n = d.length / 4;

    // Average brightness decides light or dark mode.
    var sum = 0;
    for (var i = 0; i < d.length; i += 16) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    var dark = sum / (n / 4) < 110;
    var bg = dark ? 0 : 255;

    for (var j = 0; j < d.length; j += 4) {
      var r = d[j], g = d[j + 1], b = d[j + 2];
      var max = Math.max(r, g, b), min = Math.min(r, g, b);
      var sat = max === 0 ? 0 : (max - min) / max;
      var y;
      if (sat > 0.35 && max > 80) y = bg; // colored bubble / button
      else y = 0.299 * r + 0.587 * g + 0.114 * b;
      if (dark) y = 255 - y;
      d[j] = d[j + 1] = d[j + 2] = y;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  /*
   * Chat bubbles wrap text, so a sentence (or a link) arrives split over several
   * lines, sometimes with blank lines in between. Lines are joined back together;
   * a new line is kept only after a sentence ends. A link broken at "-", "." or "/"
   * is joined back without a space.
   */
  var TLD_START = /^(com|net|org|info|biz|us|co|io|me|app|gov|edu|mx|es|ly|top|xyz|icu|click|site|online|live|vip|shop|cc|link|support)\b/i;
  function isUrlBreak(lastTok, next) {
    if (!/[-./]$/.test(lastTok)) return false;
    var looksUrl = /^https?:/i.test(lastTok) || /^www\./i.test(lastTok) ||
      /[a-z0-9-]+\.[a-z]{2,}/i.test(lastTok) || /-$/.test(lastTok) && /[a-z0-9]\.[a-z]/i.test(next.split(" ")[0]);
    if (/\.$/.test(lastTok)) return TLD_START.test(next) && /^[a-z0-9-]+(\.[a-z0-9-]+)*\.$/i.test(lastTok.replace(/^https?:\/\//i, ""));
    return looksUrl;
  }

  function tidy(text) {
    var lines = String(text || "").replace(/\r/g, "").split("\n")
      .map(function (l) { return l.replace(/[ \t]+/g, " ").trim(); })
      .filter(Boolean);
    var out = "";
    lines.forEach(function (line) {
      if (!out) { out = line; return; }
      var lastTok = out.split(/\s/).pop();
      if (isUrlBreak(lastTok, line)) out += line;
      else if (/[.!?]["')\u201d]?$/.test(out)) out += "\n" + line;
      else out += " " + line;
    });
    return out.trim();
  }

  /*
   * read(file, onStage) -> Promise<string>
   * onStage(stage, fraction): stage is "loading" (first-time download) or "reading".
   */
  function read(file, onStage) {
    if (!file || !/^image\//.test(file.type || "")) {
      return Promise.reject(Object.assign(new Error("not an image"), { code: "not-image" }));
    }
    var bitmapP = createImageBitmap(file);
    return getWorker(function (status, p) {
      if (!onStage) return;
      if (/recogniz/i.test(status)) onStage("reading", p);
      else onStage("loading", p);
    }).then(function (worker) {
      return bitmapP.then(function (bitmap) {
        var canvas = prepare(bitmap);
        if (bitmap.close) bitmap.close();
        if (onStage) onStage("reading", 0);
        return worker.recognize(canvas);
      });
    }).then(function (res) {
      return tidy(res && res.data && res.data.text);
    });
  }

  root.SecondLookOCR = { read: read, prepare: prepare, tidy: tidy };
})(typeof globalThis !== "undefined" ? globalThis : this);
