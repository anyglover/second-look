/* Second Look — user interface. Nothing typed here leaves the page. */
{
  const SL = window.SecondLook;
  const { T, EXAMPLES } = window.SecondLookI18n;
  const $ = (id) => document.getElementById(id);

  let lang = "en";
  try {
    const saved = localStorage.getItem("sl-lang");
    if (saved === "en" || saved === "es") lang = saved;
    else if ((navigator.language || "").toLowerCase().startsWith("es")) lang = "es";
  } catch (e) {
    if ((navigator.language || "").toLowerCase().startsWith("es")) lang = "es";
  }

  let lastResult = null;
  let lastText = "";

  // Reported-scam-site list: downloaded once, checked on the device.
  const list = { status: "loading", check: null, meta: null };
  (async () => {
    try {
      const [metaRes, binRes] = await Promise.all([
        fetch("data/blocklist-meta.json", { cache: "no-cache" }),
        fetch("data/blocklist.txt", { cache: "no-cache" })
      ]);
      if (!metaRes.ok || !binRes.ok) throw new Error("missing");
      list.meta = await metaRes.json();
      list.check = window.SecondLookList.makeChecker(window.SecondLookList.decode(await binRes.text()));
      list.status = "ready";
    } catch (e) {
      list.status = "failed";
    }
    if (lastResult && lastResult.links.length) {
      lastResult = analyzeNow(lastText);
      render(lastResult, false);
    }
  })();

  function analyzeNow(text) {
    return SL.analyze(text, { isReported: list.status === "ready" ? list.check : null });
  }

  function listNote() {
    const t = T[lang];
    if (list.status === "ready") {
      const d = new Date(list.meta.updated);
      const loc = lang === "es" ? "es-US" : "en-US";
      return t.listChecked
        .replace("{count}", Number(list.meta.count).toLocaleString(loc))
        .replace("{date}", d.toLocaleDateString(loc, { month: "long", day: "numeric" }));
    }
    return list.status === "loading" ? t.listLoading : t.listFailed;
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONS = {
    high: '<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><path d="M16 3h16l13 13v16L32 45H16L3 32V16z" fill="currentColor"/><path d="M24 13v14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="35" r="3" fill="#fff"/></svg>',
    caution: '<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 46 43H2z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M24 17v12" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="36" r="3" fill="#fff"/></svg>',
    low: '<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="currentColor"/><circle cx="24" cy="14" r="3" fill="#fff"/><path d="M24 22v13" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>'
  };

  function setText() {
    const t = T[lang];
    document.documentElement.lang = lang;
    document.title = lang === "es" ? "Segunda Mirada: revisa estafas" : "Second Look scam checker";
    ["appName", "heroTitle", "heroSub", "inputLabel", "privacy", "examplesLabel", "disclaimer", "dropHint"].forEach((k) => { $(k).textContent = t[k]; });
    $("uploadLabel").textContent = t.upload;
    $("msg").placeholder = t.placeholder;
    $("checkBtn").textContent = t.check;
    $("pasteBtn").textContent = t.paste;
    $("clearBtn").textContent = t.clear;
    Object.keys(t.examples).forEach((k) => { $("ex-" + k).textContent = t.examples[k]; });
    $("lang-en").setAttribute("aria-pressed", String(lang === "en"));
    $("lang-es").setAttribute("aria-pressed", String(lang === "es"));
    $("nudge").textContent = "";
    if (lastResult) render(lastResult, false);
  }

  function render(r, focus) {
    const t = T[lang];
    const out = $("result");
    if (r.level === "empty") { out.innerHTML = ""; return; }

    const v = t.verdict[r.level];
    let html = fromShot ? `<p class="ocrnote">${t.ocrDone}</p>` : "";
    html += `<div class="verdict v-${r.level}">${ICONS[r.level]}<div><h2>${v.title}</h2><p>${v.sub}</p></div></div>`;

    if (r.flags.length) {
      html += `<div class="sec"><h3>${t.flagsTitle}</h3><ul class="flags">` +
        r.flags.map((f) => `<li><span class="dot${f.weight >= 3 ? " w3" : ""}"></span><span>${f[lang]}</span></li>`).join("") +
        `</ul>`;
      if (r.links.length) {
        html += `<div class="links">${t.linksFoundLabel}` + r.links.map((l) => `<code>${esc(l.url)}</code>`).join("") + `</div>`;
        html += `<p class="listnote">${esc(listNote())}</p>`;
      }
      html += `</div>`;
    }

    if (r.level === "low") {
      html += `<div class="sec"><h3>${t.nextTitle}</h3><ul class="steps">` + t.lowNext.map((s) => `<li>${s}</li>`).join("") + `</ul></div>`;
    } else {
      const n = t.next;
      html += `<div class="sec"><h3>${t.nextTitle}</h3><ol class="steps">` + [n.stop, n.verify, n.report, n.delete].map((s) => `<li>${s}</li>`).join("") + `</ol></div>`;

      const seen = new Set();
      const tips = [];
      r.categories.forEach((c) => {
        const key = c === "money" ? "payment" : c;
        if (t.tips[key] && !seen.has(key) && tips.length < 3) { seen.add(key); tips.push(t.tips[key]); }
      });
      if (r.categories.includes("gov") || r.categories.includes("threat")) {
        if (/inmigra|immigra|uscis|deport|migratori/i.test(SL.normalize($("msg").value))) tips.push(t.immigrationTip);
      }
      if (tips.length) html += `<div class="sec"><h3>${t.tipsTitle}</h3><ul class="tips">` + tips.map((s) => `<li>${s}</li>`).join("") + `</ul></div>`;

      html += `<details class="sec"><summary>${t.actedTitle}</summary><ul class="steps">` + t.acted.map((s) => `<li>${s}</li>`).join("") + `</ul></details>`;
    }

    html += `<button class="btn again" type="button" id="againBtn">${t.checkAnother}</button>`;
    out.innerHTML = html;
    $("againBtn").addEventListener("click", () => {
      $("msg").value = "";
      lastResult = null;
      out.innerHTML = "";
      $("msg").focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    if (focus) out.focus({ preventScroll: false });
  }

  // ---- Screenshot reading (on the device) ----
  let fromShot = false;
  let reading = false;

  function setStatus(msg, info) {
    $("nudge").textContent = msg;
    $("nudge").classList.toggle("info", !!info);
  }

  async function readShot(file) {
    if (reading || !file) return;
    const t = T[lang];
    if (!window.SecondLookOCR) { setStatus(t.ocrFailed); return; }
    reading = true;
    $("shotBtn").disabled = true;
    $("result").innerHTML = "";
    lastResult = null;
    setStatus(t.ocrLoading.replace("{p}", "0"), true);
    try {
      const text = await window.SecondLookOCR.read(file, (stage, p) => {
        const tt = T[lang];
        const pct = String(Math.round((p || 0) * 100));
        setStatus((stage === "reading" ? tt.ocrReading : tt.ocrLoading).replace("{p}", pct), true);
      });
      if (!text || text.replace(/\W/g, "").length < 4) {
        setStatus(T[lang].ocrEmpty);
        return;
      }
      $("msg").value = text;
      setStatus("");
      fromShot = true;
      check(true);
    } catch (e) {
      setStatus(e && e.code === "not-image" ? T[lang].ocrNotImage : T[lang].ocrFailed);
    } finally {
      reading = false;
      $("shotBtn").disabled = false;
      $("shot").value = "";
    }
  }

  $("shotBtn").addEventListener("click", () => $("shot").click());
  $("shot").addEventListener("change", (e) => readShot(e.target.files && e.target.files[0]));

  // Drop a screenshot onto the box (computers).
  const card = $("form");
  ["dragenter", "dragover"].forEach((ev) => card.addEventListener(ev, (e) => {
    if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes("Files")) {
      e.preventDefault();
      card.classList.add("drag");
    }
  }));
  ["dragleave", "drop"].forEach((ev) => card.addEventListener(ev, () => card.classList.remove("drag")));
  card.addEventListener("drop", (e) => {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) { e.preventDefault(); readShot(f); }
  });

  // Paste a screenshot into the box.
  $("msg").addEventListener("paste", (e) => {
    const items = Array.from((e.clipboardData && e.clipboardData.items) || []);
    const img = items.find((it) => it.kind === "file" && /^image\//.test(it.type));
    if (img) { e.preventDefault(); readShot(img.getAsFile()); }
  });

  // Typing in the box means the text is now the person's own.
  $("msg").addEventListener("input", () => { fromShot = false; });

  function check(keepShotNote) {
    if (keepShotNote !== true) fromShot = false;
    const text = $("msg").value;
    if (!text.trim()) {
      $("nudge").textContent = T[lang].emptyNudge;
      $("msg").focus();
      return;
    }
    $("nudge").textContent = "";
    lastText = text;
    lastResult = analyzeNow(text);
    render(lastResult, true);
  }

  $("form").addEventListener("submit", (e) => { e.preventDefault(); check(); });

  $("clearBtn").addEventListener("click", () => {
    fromShot = false;
    $("msg").value = "";
    $("nudge").textContent = "";
    lastResult = null;
    $("result").innerHTML = "";
    $("msg").focus();
  });

  $("pasteBtn").addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) throw new Error("empty");
      $("msg").value = text;
      $("nudge").textContent = "";
      check();
    } catch (e) {
      $("nudge").textContent = T[lang].pasteFailed;
      $("msg").focus();
    }
  });

  document.querySelectorAll("[data-ex]").forEach((b) => {
    b.addEventListener("click", () => {
      $("msg").value = EXAMPLES[lang][b.dataset.ex];
      check();
    });
  });

  function setLang(l) {
    lang = l;
    try { localStorage.setItem("sl-lang", l); } catch (e) {}
    setText();
  }
  $("lang-en").addEventListener("click", () => setLang("en"));
  $("lang-es").addEventListener("click", () => setLang("es"));

  setText();

  // Offline support when hosted on its own site (ignored where not allowed).
  if ("serviceWorker" in navigator && location.protocol === "https:" && !window.SL_NO_SW) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
