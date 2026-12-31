/* Kabayan — pencarian global.
   Menambahkan tombol "Cari di Kabayan" ke header standar dan panel pencarian (⌘K / Ctrl+K).
   Data: /assets/js/kabayan-home-index.js (window.KABAYAN_HOME_INDEX), dimuat saat panel dibuka. */
(() => {
  "use strict";
  if (window.KabayanSearch) return;
  const D = document, root = D.documentElement;
  const INDEX_URL = "/assets/js/kabayan-home-index.js?v=20261231-1";
  const RECENT_KEY = "kabayan-search-recent";
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  const SCOPES = [["all", "Semua"], ["artikel", "Artikel"], ["hotnews", "Hot News"], ["formulir", "Formulir"], ["tools", "Tools"], ["buku", "Buku"]];
  const TYPES = {
    artikel: { label: "Artikel", code: "ART", go: "Baca" },
    hotnews: { label: "Hot News", code: "NEWS", go: "Baca" },
    formulir: { label: "Formulir", code: "FORM", go: "Buka" },
    tools: { label: "Tools", code: "TOOL", go: "Buka" },
    buku: { label: "Buku", code: "BUKU", go: "Buka" },
    halaman: { label: "Halaman", code: "HAL", go: "Buka" }
  };
  const CATEGORY_TYPE = { "Artikel": "artikel", "Hot News": "hotnews", "Formulir": "formulir", "Kalkulator & Tools": "tools", "Buku Digital": "buku", "Koleksi": "halaman" };
  const POPULAR = ["Lupa password Coretax", "SPT kurang bayar", "NPWP istri gabung suami", "Kode otorisasi DJP", "PPh final 0,5%", "Lembaga zakat terdaftar", "Penghapusan sanksi"];
  const SHORTCUTS = [
    { title: "Hitung SPT Tahunan", sub: "Perkiraan KB, LB, atau Nihil", url: "/cek-spt-saya.html" },
    { title: "Panduan Lapor SPT Coretax", sub: "Klik demi klik untuk karyawan", url: "/panduan-lapor-spt-coretax.html" },
    { title: "Pajak Instansi Pemerintah", sub: "PPN dan PPh pengadaan", url: "/pajak-instansi-satu-pintu.html" },
    { title: "Converter XML Coretax", sub: "Excel ke XML siap impor", url: "/converter-xml-coretax.html" }
  ];
  /* Padanan kata: [kata yang diketik, kata yang juga dicari, tampilkan sebagai "Menampilkan hasil untuk"] */
  const SYNONYMS = [
    [["kb"], ["kurang bayar"], true],
    [["lb"], ["lebih bayar"], true],
    [["sandi", "kata sandi", "password", "pasword", "passwd", "pw"], ["password", "kata sandi"]],
    [["bukpot", "bupot", "bukti potong"], ["bukti potong", "bupot", "bukti pemotongan"]],
    [["sptt", "spt tahunan"], ["spt tahunan"]],
    [["ptkp"], ["penghasilan tidak kena pajak"]],
    [["umkm", "0,5%", "0.5%", "pph umkm"], ["pph final", "umkm", "peredaran bruto"]],
    [["denda", "bunga", "sanksi"], ["sanksi"]],
    [["billing", "kode billing", "bayar pajak"], ["kode billing", "pembayaran"]],
    [["pkp"], ["pengusaha kena pajak"]],
    [["skb"], ["surat keterangan bebas"]],
    [["xml"], ["converter"]],
    [["pph21", "pph 21", "pasal 21"], ["pph 21", "pasal 21"]],
    [["pph23", "pph 23", "pasal 23"], ["pph 23", "pasal 23"]],
    [["ne", "non efektif", "nonefektif"], ["nonaktif"]],
    [["sertel", "sertifikat elektronik"], ["sertifikat elektronik", "kode otorisasi"]],
    [["istri", "suami"], ["istri", "suami"]],
    [["lapor spt", "pelaporan"], ["spt"]],
    [["daftar npwp", "bikin npwp", "buat npwp"], ["pendaftaran"]],
    [["sedekah", "infak", "infaq", "zis", "amil", "baznas", "laz"], ["zakat"]],
    [["persepuluhan", "perpuluhan", "persembahan", "kolekte", "dana punia"], ["sumbangan keagamaan"]],
    [["norma", "nppn", "klu", "kode klu"], ["norma"]],
    [["pekerjaan bebas", "freelance", "freelancer"], ["norma", "pekerjaan bebas"]]
  ];

  const norm = (v) => String(v || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9%,.]+/g, " ").replace(/(^|\s)[,.]+|[,.]+(\s|$)/g, " ").replace(/\s+/g, " ").trim();
  const esc = (v) => String(v || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  /* ---------- Data ---------- */
  let docs = null, loading = null, vocab = [];
  function cleanTitle(t) { return String(t || "").replace(/\s*\|\s*Kabayan.*$/i, "").replace(/^Kabayan\s*\|\s*/i, "").trim(); }
  function toUrl(u) { u = String(u || ""); return /^(https?:)?\//.test(u) ? u : "/" + u; }
  function prepare(list) {
    const seen = new Set(), out = [];
    (list || []).forEach((d) => {
      const title = cleanTitle(d.title);
      if (!title || /dialihkan/i.test(title)) return;
      const url = toUrl(d.url);
      const key = title.toLowerCase() + "|" + (d.category || "");
      if (seen.has(key)) return; seen.add(key);
      const type = CATEGORY_TYPE[d.category] || "halaman";
      const desc = /^(formulir interaktif|alat bantu dan referensi perpajakan kabayan)$/i.test(d.description || "") ? "" : (d.description || "");
      out.push({ title, url, type, desc, date: d.date || "", nt: norm(title), nk: norm(d.keywords), nd: norm(desc) });
    });
    const words = new Set();
    out.forEach((d) => (d.nt + " " + d.nk).split(" ").forEach((w) => { if (w.length >= 4) words.add(w); }));
    vocab = Array.from(words);
    return out;
  }
  function load() {
    if (docs) return Promise.resolve(docs);
    if (loading) return loading;
    loading = new Promise((resolve) => {
      if (Array.isArray(window.KABAYAN_HOME_INDEX)) { docs = prepare(window.KABAYAN_HOME_INDEX); resolve(docs); return; }
      const s = D.createElement("script");
      s.src = INDEX_URL; s.async = true;
      s.onload = () => { docs = prepare(window.KABAYAN_HOME_INDEX); resolve(docs); };
      s.onerror = () => { docs = []; resolve(docs); };
      D.head.appendChild(s);
    });
    return loading;
  }

  /* ---------- Pencarian ---------- */
  function expand(q) {
    const extra = [], hints = [];
    let replaceLabel = "";
    SYNONYMS.forEach(([keys, adds, replace]) => {
      keys.forEach((k) => {
        const hit = q === k || (" " + q + " ").includes(" " + k + " ");
        if (!hit) return;
        adds.forEach((a) => {
          const variant = q === k ? a : (" " + q + " ").replace(" " + k + " ", " " + a + " ").trim();
          if (variant !== q && !extra.includes(variant)) extra.push(variant);
          if (!hints.includes(a) && a !== k) hints.push(a);
        });
        if (replace && !replaceLabel) replaceLabel = adds[0] + " (" + k.toUpperCase() + ")";
      });
    });
    return { extra, hints, replaceLabel };
  }
  function has(text, t) {
    if (t.length <= 3) return (" " + text + " ").includes(" " + t + " ");
    return text.includes(t);
  }
  function tokenScore(d, t) {
    if (has(d.nt, t)) return (" " + d.nt).includes(" " + t) ? 14 : 9;
    if (has(d.nk, t)) return 5;
    if (has(d.nd, t)) return 3;
    return 0;
  }
  const STOP = new Set(["kata", "cara", "yang", "untuk", "dengan", "dari", "pajak", "wajib", "atas", "dalam", "bagi", "atau", "pada", "akan", "bisa", "saya"]);
  function partialScore(d, tokens, factor) {
    let s = 0, hit = 0;
    tokens.forEach((t) => { const ts = t.length >= 4 && !STOP.has(t) ? tokenScore(d, t) : 0; if (ts) { s += ts; hit++; } });
    return hit ? s * factor : 0;
  }
  function scoreDoc(d, q, tokens, factor) {
    let s = 0;
    for (const t of tokens) {
      const ts = tokenScore(d, t);
      if (!ts) return 0;
      s += ts;
    }
    if (d.nt.includes(q)) s += 30;
    if (d.nt.startsWith(q)) s += 10;
    if (d.type === "halaman") s -= 4;
    return Math.max(1, s) * factor;
  }
  function fuzzyFix(tokens) {
    let changed = false;
    const fixed = tokens.map((t) => {
      if (t.length < 4 || vocab.includes(t) || vocab.some((w) => w.includes(t))) return t;
      const max = t.length >= 7 ? 2 : 1;
      let best = null, bestD = max + 1;
      for (const w of vocab) {
        if (Math.abs(w.length - t.length) > max) continue;
        const dd = lev(t, w, max);
        if (dd < bestD) { bestD = dd; best = w; if (dd === 1 && max === 1) break; }
      }
      if (best) { changed = true; return best; }
      return t;
    });
    return changed ? fixed : null;
  }
  function search(raw) {
    const q = norm(raw);
    if (!q || !docs) return { q, results: [], hints: [], label: "", fixed: "" };
    const tokens = q.split(" ");
    const { extra, hints, replaceLabel } = expand(q);
    const terms = [q, ...extra];
    let fixed = "";
    const best = new Map();
    const run = (qq, factor) => {
      const tk = qq.split(" ");
      docs.forEach((d) => { const s = scoreDoc(d, qq, tk, factor); if (s && (!best.has(d) || best.get(d) < s)) best.set(d, s); });
    };
    run(q, 1);
    extra.forEach((x) => run(x, 0.85));
    if (best.size < 3 && tokens.length > 1) {
      [q, ...extra].forEach((qq) => {
        const tk = qq.split(" ");
        docs.forEach((d) => { if (best.has(d)) return; const s = partialScore(d, tk, 0.3); if (s) best.set(d, s); });
      });
    }
    if (best.size === 0) {
      const f = fuzzyFix(tokens);
      if (f) { fixed = f.join(" "); terms.push(fixed); run(fixed, 0.7); }
    }
    const results = Array.from(best.entries()).sort((a, b) => b[1] - a[1]).map(([d]) => d);
    return { q, results, hints: replaceLabel ? [] : hints, label: replaceLabel, fixed, terms };
  }
  function highlight(text, terms) {
    const words = new Set();
    (terms || []).forEach((t) => t.split(" ").forEach((w) => { if (w.length >= 2) words.add(w); }));
    if (!words.size) return esc(text);
    const nt = text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (nt.length !== text.length) return esc(text);
    const marks = new Array(text.length).fill(false);
    words.forEach((w) => { let i = nt.indexOf(w); while (i >= 0) { for (let k = i; k < i + w.length; k++) marks[k] = true; i = nt.indexOf(w, i + w.length); } });
    for (let i = 1; i < text.length - 1; i++) if (!marks[i] && /\s/.test(text[i]) && marks[i - 1] && marks[i + 1]) marks[i] = true;
    let out = "", open = false;
    for (let i = 0; i < text.length; i++) {
      if (marks[i] && !open) { out += "<mark>"; open = true; }
      if (!marks[i] && open) { out += "</mark>"; open = false; }
      out += esc(text[i]);
    }
    return out + (open ? "</mark>" : "");
  }

  /* ---------- Riwayat ---------- */
  const recent = {
    get() { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").slice(0, 5); } catch (_) { return []; } },
    add(q) {
      q = String(q || "").trim(); if (q.length < 2) return;
      try { const list = recent.get().filter((x) => x.toLowerCase() !== q.toLowerCase()); list.unshift(q); localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5))); } catch (_) {}
    }
  };

  /* ---------- Tampilan ---------- */
  let el = null, state = { scope: "all", active: 0, items: [], last: null, opener: null };
  const wide = () => window.matchMedia("(min-width: 1024px)").matches;

  function build() {
    el = D.createElement("div");
    el.className = "ks-root"; el.hidden = true;
    el.innerHTML =
      '<div class="ks-scrim" data-ks-close></div>' +
      '<div class="ks-panel is-narrow" role="dialog" aria-modal="true" aria-label="Cari di Kabayan">' +
        '<div class="ks-head">' + icon +
          '<label class="ks-sr" for="ksInput">Cari di Kabayan</label>' +
          '<input class="ks-input" id="ksInput" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-expanded="true" aria-controls="ksList" aria-autocomplete="list" placeholder="Cari artikel, formulir, tools, hot news… (contoh: lupa password)">' +
          '<button class="ks-clear" type="button" aria-label="Hapus kata pencarian" hidden>×</button>' +
          '<button class="ks-close" type="button" data-ks-close aria-label="Tutup pencarian">Esc</button>' +
          '<button class="ks-close-text" type="button" data-ks-close>Tutup</button>' +
        '</div>' +
        '<div class="ks-bar"><div class="ks-scopes" role="group" aria-label="Jenis konten"></div><div class="ks-hint" aria-live="polite"></div></div>' +
        '<div class="ks-body"><div class="ks-list" id="ksList" role="listbox" aria-label="Hasil pencarian"></div><aside class="ks-pane" aria-label="Pratinjau" hidden></aside></div>' +
        '<div class="ks-foot"><span><b>↑ ↓</b> pilih</span><span><b>↵</b> buka</span><span><b>Tab</b> ganti jenis</span><span><b>Esc</b> tutup</span><span class="ks-count"></span></div>' +
      '</div>';
    D.body.appendChild(el);
    const input = el.querySelector(".ks-input");
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-ks-close]")) { close(); return; }
      const sc = e.target.closest("[data-scope]");
      if (sc && !sc.disabled) { state.scope = sc.dataset.scope; state.active = 0; render(); input.focus(); return; }
      const chip = e.target.closest("[data-query]");
      if (chip) { input.value = chip.dataset.query; state.active = 0; render(); input.focus(); return; }
      const item = e.target.closest("a[data-ks-item]");
      if (item) recent.add(input.value || item.dataset.title || "");
    });
    el.querySelector(".ks-clear").addEventListener("click", () => { input.value = ""; state.active = 0; render(); input.focus(); });
    input.addEventListener("input", () => { state.active = 0; render(); });
    el.addEventListener("mousemove", (e) => {
      const it = e.target.closest("[data-ks-index]");
      if (it && +it.dataset.ksIndex !== state.active) { state.active = +it.dataset.ksIndex; paintActive(false); }
    });
    el.addEventListener("keydown", onPanelKey);
  }

  function scopeButtons(counts) {
    return SCOPES.map(([k, l]) => {
      const n = counts ? (k === "all" ? counts.all : (counts[k] || 0)) : null;
      const dis = counts && k !== "all" && !n;
      return '<button class="ks-scope" type="button" data-scope="' + k + '" aria-pressed="' + (state.scope === k) + '"' + (dis ? " disabled" : "") + ">" + l + (n !== null ? " · " + n : "") + "</button>";
    }).join("");
  }

  function render() {
    if (!el) return;
    const input = el.querySelector(".ks-input");
    const panel = el.querySelector(".ks-panel");
    const list = el.querySelector(".ks-list");
    const hint = el.querySelector(".ks-hint");
    const count = el.querySelector(".ks-count");
    const raw = input.value;
    el.querySelector(".ks-clear").hidden = !raw;
    state.items = [];
    if (!raw.trim()) {
      state.scope = "all";
      panel.classList.add("is-narrow");
      el.querySelector(".ks-scopes").innerHTML = scopeButtons(null);
      hint.textContent = "";
      count.textContent = docs ? "Mencari di " + docs.length + " halaman Kabayan" : "";
      const rec = recent.get();
      let html = "";
      if (rec.length) {
        html += '<div class="ks-group">Pencarian terakhir</div>';
        rec.forEach((r) => {
          const i = state.items.length; state.items.push({ kind: "query", value: r });
          html += '<button type="button" class="ks-item" role="option" id="ks-opt-' + i + '" data-ks-index="' + i + '" data-query="' + esc(r) + '" style="width:100%;border:0;background:none;font:inherit;text-align:left;cursor:pointer"><span class="ks-ico ks-t-recent"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span><span class="ks-copy"><strong>' + esc(r) + '</strong></span><span class="ks-go">↵ cari lagi</span></button>';
        });
      }
      html += '<div class="ks-group">Topik populer</div><div class="ks-chips">' + POPULAR.map((p) => '<button type="button" class="ks-chip" data-query="' + esc(p) + '">' + esc(p) + "</button>").join("") + "</div>";
      html += '<div class="ks-group">Jalan pintas</div><div class="ks-shortcuts">' + SHORTCUTS.map((s) => {
        const i = state.items.length; state.items.push({ kind: "link", url: s.url, title: s.title });
        return '<a class="ks-short" role="option" id="ks-opt-' + i + '" data-ks-index="' + i + '" data-ks-item data-title="' + esc(s.title) + '" href="' + esc(s.url) + '"><span>TOOLS</span><b>' + esc(s.title) + "</b><small>" + esc(s.sub) + "</small></a>";
      }).join("") + "</div>";
      list.innerHTML = html;
      el.querySelector(".ks-pane").hidden = true;
      paintActive(false);
      return;
    }
    if (!docs) { list.innerHTML = '<div class="ks-empty">Memuat daftar halaman…</div>'; load().then(render); return; }
    const res = search(raw);
    state.last = res;
    const counts = { all: res.results.length };
    res.results.forEach((d) => { const k = d.type === "halaman" ? "all" : d.type; if (k !== "all") counts[k] = (counts[k] || 0) + 1; });
    if (state.scope !== "all" && !counts[state.scope]) state.scope = "all";
    el.querySelector(".ks-scopes").innerHTML = scopeButtons(counts);
    const shown = state.scope === "all" ? res.results : res.results.filter((d) => d.type === state.scope);
    if (res.label) hint.innerHTML = "Menampilkan hasil untuk <b>" + esc(res.label) + "</b>";
    else if (res.fixed) hint.innerHTML = "Mungkin maksud Anda: <b>" + esc(res.fixed) + "</b>";
    else if (res.hints.length) hint.innerHTML = "Juga mencari: " + res.hints.slice(0, 3).map((h) => "<b>" + esc(h) + "</b>").join(", ");
    else hint.textContent = "";
    count.textContent = res.results.length + " hasil untuk “" + raw.trim() + "”";
    panel.classList.toggle("is-narrow", !shown.length);
    if (!shown.length) {
      list.innerHTML = '<div class="ks-empty"><strong>Belum ketemu untuk “' + esc(raw.trim()) + '”.</strong>Coba kata lain, misalnya nama pajaknya (PPh 21, PPN), nama layanan (aktivasi akun, SKB), atau topik di bawah.</div><div class="ks-chips">' + POPULAR.map((p) => '<button type="button" class="ks-chip" data-query="' + esc(p) + '">' + esc(p) + "</button>").join("") + "</div>";
      el.querySelector(".ks-pane").hidden = true;
      return;
    }
    const order = [];
    shown.forEach((d) => { if (!order.includes(d.type)) order.push(d.type); });
    let html = "";
    order.forEach((t) => {
      const all = shown.filter((d) => d.type === t);
      const group = all.slice(0, state.scope === "all" ? 5 : 60);
      html += '<div class="ks-group">' + TYPES[t].label + "</div>";
      group.forEach((d) => {
        const i = state.items.length; state.items.push({ kind: "doc", doc: d });
        const sub = d.type === "hotnews" && d.date ? formatDate(d.date) : (d.desc || TYPES[d.type].label);
        html += '<a class="ks-item" role="option" aria-selected="false" id="ks-opt-' + i + '" data-ks-index="' + i + '" data-ks-item data-title="' + esc(d.title) + '" href="' + esc(d.url) + '"><span class="ks-ico ks-t-' + d.type + '" aria-hidden="true">' + TYPES[d.type].code + '</span><span class="ks-copy"><strong>' + highlight(d.title, res.terms) + "</strong><small>" + esc(sub) + '</small></span><span class="ks-go">↵ ' + TYPES[d.type].go + "</span></a>";
      });
      if (all.length > group.length && t !== "halaman") html += '<button type="button" class="ks-more" data-scope="' + t + '">Lihat semua ' + all.length + " " + TYPES[t].label.toLowerCase() + " →</button>";
    });
    list.innerHTML = html;
    if (state.active >= state.items.length) state.active = 0;
    paintActive(false);
  }

  function formatDate(v) {
    const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return v;
    const names = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return (+m[3]) + " " + names[+m[2] - 1] + " " + m[1];
  }

  function paintActive(scroll) {
    const input = el.querySelector(".ks-input");
    el.querySelectorAll("[data-ks-index]").forEach((n) => {
      const on = +n.dataset.ksIndex === state.active;
      n.classList.toggle("is-active", on);
      n.setAttribute("aria-selected", String(on));
      if (on && scroll) n.scrollIntoView({ block: "nearest" });
    });
    const cur = state.items[state.active];
    if (cur) input.setAttribute("aria-activedescendant", "ks-opt-" + state.active); else input.removeAttribute("aria-activedescendant");
    const pane = el.querySelector(".ks-pane");
    const panel = el.querySelector(".ks-panel");
    const showPane = !!(cur && cur.kind === "doc" && wide());
    pane.hidden = !showPane;
    panel.classList.toggle("no-preview", !showPane);
    if (showPane) {
      const d = cur.doc, t = TYPES[d.type];
      pane.innerHTML = '<div class="ks-pane-label">PRATINJAU</div><span class="ks-pane-type ks-t-' + d.type + '">' + t.label + "</span><h2>" + esc(d.title) + "</h2>" +
        (d.desc ? "<p>" + esc(d.desc) + "</p>" : "") +
        (d.type === "hotnews" && d.date ? '<div class="ks-pane-meta">' + formatDate(d.date) + "</div>" : "") +
        '<a class="ks-pane-btn" data-ks-item data-title="' + esc(d.title) + '" href="' + esc(d.url) + '">' + (t.go === "Baca" ? "Baca " + t.label.toLowerCase() : "Buka " + t.label.toLowerCase()) + "</a>";
    }
  }

  function onPanelKey(e) {
    const input = el.querySelector(".ks-input");
    if (e.key === "Escape") { e.preventDefault(); if (input.value) { input.value = ""; render(); } else close(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!state.items.length) return;
      e.preventDefault();
      state.active = (state.active + (e.key === "ArrowDown" ? 1 : -1) + state.items.length) % state.items.length;
      paintActive(true); return;
    }
    if (e.key === "Enter" && D.activeElement === input) {
      const cur = state.items[state.active];
      if (!cur) return;
      e.preventDefault();
      if (cur.kind === "query") { input.value = cur.value; state.active = 0; render(); return; }
      recent.add(input.value || cur.title || "");
      location.href = cur.kind === "doc" ? cur.doc.url : cur.url;
      return;
    }
    if (e.key === "Tab" && D.activeElement === input && input.value.trim()) {
      const btns = Array.from(el.querySelectorAll(".ks-scope:not([disabled])"));
      if (btns.length > 1) {
        e.preventDefault();
        const i = btns.findIndex((b) => b.dataset.scope === state.scope);
        state.scope = btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].dataset.scope;
        state.active = 0; render();
      }
      return;
    }
    if (e.key === "Tab") {
      const f = Array.from(el.querySelectorAll(".ks-panel button:not([disabled]), .ks-panel a[href], .ks-panel input")).filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && D.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && D.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function open(query) {
    if (!el) build();
    state.opener = D.activeElement;
    const input = el.querySelector(".ks-input");
    if (typeof query === "string") input.value = query;
    state.active = 0;
    el.hidden = false;
    root.classList.add("ks-open");
    D.querySelectorAll(".ks-trigger,.ks-trigger-icon").forEach((b) => b.setAttribute("aria-expanded", "true"));
    load().then(() => { if (!el.hidden) render(); });
    render();
    setTimeout(() => { input.focus(); if (input.value) input.select(); }, 0);
  }
  function close() {
    if (!el || el.hidden) return;
    el.hidden = true;
    root.classList.remove("ks-open");
    D.querySelectorAll(".ks-trigger,.ks-trigger-icon").forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (state.opener && state.opener.focus) state.opener.focus();
  }

  /* ---------- Tombol di header ---------- */
  function mountTriggers() {
    const menu = D.querySelector(".site-nav .desktop-menu");
    if (menu && !D.querySelector(".ks-trigger")) {
      const b = D.createElement("button");
      b.type = "button"; b.className = "ks-trigger"; b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false");
      b.setAttribute("aria-label", "Cari di Kabayan (" + (isMac ? "⌘K" : "Ctrl+K") + ")");
      b.innerHTML = icon + '<span class="ks-trigger-text">Cari di Kabayan</span><kbd>' + (isMac ? "⌘K" : "Ctrl K") + "</kbd>";
      b.addEventListener("click", () => open());
      b.addEventListener("mouseenter", load, { once: true });
      menu.insertAdjacentElement("afterend", b);
    }
    const actions = D.querySelector(".site-nav .nav-actions");
    if (actions && !D.querySelector(".ks-trigger-icon")) {
      const m = D.createElement("button");
      m.type = "button"; m.className = "ks-trigger-icon"; m.setAttribute("aria-label", "Cari di Kabayan"); m.setAttribute("aria-haspopup", "dialog"); m.setAttribute("aria-expanded", "false");
      m.innerHTML = icon;
      m.addEventListener("click", () => {
        const t = D.getElementById("mobileNavToggle"); if (t) t.checked = false;
        open();
      });
      actions.insertBefore(m, actions.firstChild);
    }
  }

  D.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if (el && !el.hidden) close(); else open();
      return;
    }
    if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && (!el || el.hidden)) {
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault(); open();
    }
  });

  window.KabayanSearch = { open, close, search: (q) => load().then(() => search(q)) };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mountTriggers); else mountTriggers();
})();

/* Simpan aset Kabayan di perangkat agar kunjungan berikutnya lebih cepat
   dan halaman yang pernah dibuka tetap bisa dibaca saat jaringan buruk. */
(() => {
  if (!("serviceWorker" in navigator) || location.protocol !== "https:") return;
  window.addEventListener("load", () => {
    setTimeout(() => navigator.serviceWorker.register("/sw.js").catch(() => {}), 1500);
  }, { once: true });
})();
