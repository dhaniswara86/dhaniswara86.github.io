(() => {
  "use strict";
  const DATA = (Array.isArray(window.KABAYAN_NPPN_DATA) ? window.KABAYAN_NPPN_DATA : []).map((x, i) => ({ ...x, i }));
  const $ = (id) => document.getElementById(id);
  const REGIONS = { r10: "10 ibu kota provinsi", rprov: "Ibu kota provinsi lain", rlain: "Daerah lain" };
  const REGION_HELP = {
    r10: "Medan, Palembang, Jakarta, Bandung, Semarang, Surabaya, Denpasar, Manado, Makassar, dan Pontianak.",
    rprov: "Ibu kota provinsi selain sepuluh kota di atas.",
    rlain: "Daerah selain ibu kota provinsi."
  };
  /* Sebutan sehari-hari → kata yang ada di uraian lampiran. note = penjelasan bila tidak ada uraian yang persis sama. */
  const SYNONYMS = [
    [["dokter umum", "dokter spesialis", "dokter"], ["praktik dokter"]],
    [["dokter gigi", "drg"], ["dokter gigi"]],
    [["bidan", "perawat", "fisioterapis"], ["paramedis"]],
    [["pengacara", "advokat", "lawyer", "notaris", "ppat", "konsultan hukum"], ["jasa hukum"]],
    [["akuntan", "konsultan pajak", "pembukuan"], ["akuntansi"]],
    [["konsultan"], ["konsultan", "konsultasi"]],
    [["arsitek"], ["arsitekur", "arsitektur"]],
    [["desainer", "designer", "desain grafis"], ["perancangan khusus"]],
    [["programmer", "developer", "software", "aplikasi"], ["pemrograman komputer"]],
    [["seniman", "penyanyi", "musisi", "aktor", "aktris", "artis", "pelukis", "penari", "pemain film"], ["pekerja seni"]],
    [["youtuber", "influencer", "selebgram", "kreator", "konten", "content creator", "endorse", "endorsement", "blogger", "vlogger", "tiktoker"], ["pekerja seni", "periklanan", "jasa profesional"], "Lampiran PER-17/PJ/2015 tidak memuat uraian khusus untuk kreator konten. Kegiatan yang mungkin terdekat ditampilkan di bawah; pilih yang paling sesuai dengan pekerjaan Anda."],
    [["wartawan", "jurnalis"], ["jurnalis"]],
    [["guru les", "les privat", "bimbel", "tutor"], ["bimbingan belajar"]],
    [["warung", "warteg", "rumah makan"], ["warung makan"]],
    [["resto", "kafe", "cafe"], ["restoran"]],
    [["jualan online", "olshop", "online shop", "marketplace", "toko online"], ["eceran melalui"]],
    [["toko", "jualan", "dagang", "pedagang"], ["perdagangan eceran"]],
    [["makelar", "broker", "agen properti"], ["perantara", "real estat"]],
    [["salon", "kecantikan"], ["salon kecantikan"]],
    [["tukang cukur", "barbershop", "barber", "pangkas"], ["pangkas rambut"]],
    [["agen asuransi"], ["agen asuransi"]]
  ];
  let region = "r10";
  try { const saved = localStorage.getItem("kabayan-nppn-region"); if (REGIONS[saved]) region = saved; } catch (_) {}

  const nf = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
  const pf = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
  const rate = (v) => (v === null || v === undefined ? null : Number(v));
  const fmtRate = (v) => (rate(v) === null ? "—" : pf.format(v) + "%");
  const rp = (v) => "Rp" + nf.format(Math.round(v));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (v) => String(v || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  DATA.forEach((x) => { x.n = norm(x.klu + " " + x.uraian); });
  const title = (u) => String(u || "").toLowerCase().replace(/(^|[\s(/,-])([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\b(Dan|Atau|Yang|Di|Ke|Dari|Untuk|Oleh|Dengan|Tidak|Lainnya|Pada|Serta)\b/g, (w) => w.toLowerCase());
  const highlight = (text, terms) => {
    const t = String(text), low = t.toLowerCase();
    const marks = new Array(t.length).fill(false);
    terms.forEach((w) => { if (w.length < 2) return; let i = low.indexOf(w); while (i >= 0) { for (let k = i; k < i + w.length; k++) marks[k] = true; i = low.indexOf(w, i + w.length); } });
    let out = "", open = false;
    for (let i = 0; i < t.length; i++) {
      if (marks[i] && !open) { out += "<mark>"; open = true; }
      if (!marks[i] && open) { out += "</mark>"; open = false; }
      out += esc(t[i]);
    }
    return out + (open ? "</mark>" : "");
  };

  function search(raw) {
    const q = norm(raw);
    if (!q) return { q, list: DATA, terms: [], note: "", extra: [] };
    if (/^\d+$/.test(q)) return { q, list: DATA.filter((x) => x.klu.startsWith(q)), terms: [q], note: "", extra: [] };
    const variants = [q], hints = [];
    let note = "";
    SYNONYMS.forEach(([keys, adds, n]) => {
      const hit = keys.some((k) => q === k || (" " + q + " ").includes(" " + k + " "));
      if (!hit) return;
      adds.forEach((a) => { if (!variants.includes(a)) { variants.push(a); hints.push(a); } });
      if (n && !note) note = n;
    });
    const score = new Map();
    variants.forEach((v, vi) => {
      const tk = v.split(" ");
      DATA.forEach((x) => {
        if (!tk.every((t) => x.n.includes(t))) return;
        let s = vi === 0 ? 100 : 60;
        if ((" " + x.n).includes(" " + v)) s += 10;
        if (rate(x[region]) !== null) s += 2;
        if (!score.has(x) || score.get(x) < s) score.set(x, s);
      });
    });
    const list = Array.from(score.entries()).sort((a, b) => b[1] - a[1] || a[0].i - b[0].i).map(([x]) => x);
    const terms = [];
    variants.forEach((v) => v.split(" ").forEach((w) => { if (w.length > 1 && !terms.includes(w)) terms.push(w); }));
    return { q, list, terms, note, extra: hints };
  }

  /* ---------- Wilayah ---------- */
  const regionBtns = Array.from(document.querySelectorAll("[data-region]"));
  function setRegion(r) {
    region = r;
    try { localStorage.setItem("kabayan-nppn-region", r); } catch (_) {}
    regionBtns.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.region === r)));
    $("regionHelp").textContent = REGION_HELP[r];
    document.querySelectorAll("th.c-rate").forEach((th) => th.classList.toggle("is-on", th.dataset.col === r));
    if (!quick.hidden) renderQuick(false);
    renderTable(false);
    if (selected) renderResult();
  }
  regionBtns.forEach((b) => b.addEventListener("click", () => setRegion(b.dataset.region)));
  document.querySelector(".nm-region-options").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = regionBtns.findIndex((b) => b.dataset.region === region);
    const next = regionBtns[(i + (e.key === "ArrowRight" ? 1 : -1) + regionBtns.length) % regionBtns.length];
    setRegion(next.dataset.region); next.focus();
  });

  /* ---------- Hasil cepat ---------- */
  const input = $("nmSearch"), quick = $("nmQuick"), qList = $("nmQuickList"), qCount = $("nmQuickCount"), qHint = $("nmQuickHint"), qAll = $("nmQuickAll"), clear = $("nmClear"), hero = document.querySelector(".nm-hero");
  let active = 0;
  function setQuick(open) { quick.hidden = !open; hero.classList.toggle("has-quick", open); input.setAttribute("aria-expanded", String(open)); }
  function renderQuick(scroll) {
    const raw = input.value.trim();
    clear.hidden = !raw;
    if (!raw) { setQuick(false); return; }
    const wasOpen = !quick.hidden;
    const res = search(raw);
    const shown = res.list.slice(0, 40);
    active = 0;
    qCount.textContent = res.list.length ? res.list.length + " KLU ditemukan · persentase untuk " + REGIONS[region].toLowerCase() : "";
    if (res.note) { qHint.hidden = false; qHint.textContent = res.note; }
    else if (res.extra.length) { qHint.hidden = false; qHint.innerHTML = "Juga mencari: " + res.extra.slice(0, 3).map((h) => "<b>" + esc(h) + "</b>").join(", "); }
    else qHint.hidden = true;
    qList.innerHTML = shown.length ? shown.map((x, k) => {
      const r = rate(x[region]);
      return '<button type="button" class="nm-q' + (k === 0 ? " is-active" : "") + '" role="option" id="nmq-' + k + '" data-i="' + x.i + '"><span class="nm-q-klu">' + highlight(x.klu, res.terms) + '</span><span class="nm-q-copy"><strong>' + highlight(title(x.uraian), res.terms) + "</strong><small>" + (r === null ? "Tidak ada persentase di lampiran" : "Lainnya: " + ["r10", "rprov", "rlain"].filter((k2) => k2 !== region).map((k2) => fmtRate(x[k2])).join(" · ")) + '</small></span><span class="nm-q-rate' + (r === null ? " none" : "") + '">' + (r === null ? "—" : fmtRate(r)) + "</span></button>";
    }).join("") : '<p class="nm-quick-empty">Tidak ada KLU untuk “' + esc(raw) + '”. Coba kata yang lebih umum (misalnya “jasa”, “perdagangan eceran”, “industri”) atau lima digit kode KLU.</p>';
    qAll.hidden = res.list.length <= 1;
    qAll.textContent = res.list.length > 40 ? "Lihat semua " + nf.format(res.list.length) + " di daftar ↓" : "Lihat di daftar lengkap ↓";
    setQuick(true);
    if (scroll !== false && !wasOpen) {
      const r = quick.getBoundingClientRect(), want = Math.min(r.bottom, r.top + 280);
      if (want > innerHeight - 12) window.scrollBy({ top: want - innerHeight + 24, behavior: "smooth" });
    }
  }
  input.addEventListener("input", () => { renderQuick(); tableInput.value = input.value; tableLimit = 50; renderTable(false); });
  input.addEventListener("focus", () => { if (input.value.trim()) renderQuick(false); });
  input.addEventListener("keydown", (e) => {
    if (quick.hidden) return;
    const rows = Array.from(qList.querySelectorAll(".nm-q"));
    if (e.key === "Escape") { e.preventDefault(); setQuick(false); return; }
    if (!rows.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
      rows.forEach((r, k) => r.classList.toggle("is-active", k === active));
      rows[active].scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", rows[active].id);
    }
    if (e.key === "Enter") { e.preventDefault(); select(+rows[active].dataset.i); }
  });
  qList.addEventListener("click", (e) => { const b = e.target.closest(".nm-q"); if (b) select(+b.dataset.i); });
  qAll.addEventListener("click", () => setQuick(false));
  clear.addEventListener("click", () => { input.value = ""; tableInput.value = ""; setQuick(false); renderTable(false); clear.hidden = true; input.focus(); });
  document.addEventListener("click", (e) => { if (!quick.hidden && !e.target.closest(".nm-search-wrap")) setQuick(false); });

  /* ---------- Kartu hasil ---------- */
  let selected = null;
  const gross = $("nmGross");
  function select(i) {
    selected = DATA[i];
    setQuick(false);
    $("hasil").hidden = false;
    renderResult();
    try { history.replaceState(null, "", "?klu=" + selected.klu + "#hasil"); } catch (_) {}
    $("hasil").scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => gross.focus({ preventScroll: true }), 450);
  }
  function renderResult() {
    const x = selected;
    $("resKlu").textContent = "KLU " + x.klu;
    $("resTitle").textContent = title(x.uraian);
    $("resRates").innerHTML = ["r10", "rprov", "rlain"].map((k) => '<button type="button" class="nm-rate' + (k === region ? " is-on" : "") + '" data-set-region="' + k + '" aria-pressed="' + (k === region) + '"><span>' + REGIONS[k] + "</span><strong>" + fmtRate(x[k]) + "</strong></button>").join("");
    calc();
  }
  $("resRates").addEventListener("click", (e) => { const b = e.target.closest("[data-set-region]"); if (b) setRegion(b.dataset.setRegion); });
  $("resClose").addEventListener("click", () => { $("hasil").hidden = true; selected = null; try { history.replaceState(null, "", location.pathname); } catch (_) {} input.focus(); });
  function calc() {
    const out = $("nmCalcOut");
    if (!selected) return;
    const r = rate(selected[region]);
    const g = Number(String(gross.value).replace(/\D/g, "")) || 0;
    if (r === null) { out.innerHTML = '<div class="nm-warn">Lampiran tidak memberikan persentase NPPN untuk KLU ini pada ' + esc(REGIONS[region].toLowerCase()) + ". Kegiatan ini tidak dapat dihitung dengan norma; gunakan pembukuan atau periksa KLU lain yang lebih sesuai.</div>"; return; }
    if (!g) { out.innerHTML = '<div class="nm-calc-line"><span>Penghasilan neto = omzet × ' + fmtRate(r) + "</span><strong>Isi omzet di atas</strong></div>"; return; }
    let html = '<div class="nm-calc-line"><span>Peredaran bruto</span><strong>' + rp(g) + '</strong></div><div class="nm-calc-line"><span>Persentase norma (' + esc(REGIONS[region].toLowerCase()) + ")</span><strong>× " + fmtRate(r) + '</strong></div><div class="nm-calc-line total"><span>Penghasilan neto</span><strong>' + rp(g * r / 100) + "</strong></div>";
    if (g >= 4800000000) html += '<div class="nm-warn">Peredaran bruto Rp4,8 miliar atau lebih: NPPN tidak dapat dipakai. Penghasilan neto harus dihitung dengan pembukuan.</div>';
    out.innerHTML = html;
  }
  gross.addEventListener("input", () => {
    const d = gross.value.replace(/\D/g, "");
    gross.value = d ? nf.format(Number(d)) : "";
    calc();
  });

  /* ---------- Daftar lengkap ---------- */
  const tableInput = $("nmTableSearch"), body = $("nmBody"), cards = $("nmCards"), count = $("nmCount"), more = $("nmMore"), empty = $("nmEmpty");
  let tableLimit = 50;
  function renderTable(resetLimit) {
    if (resetLimit) tableLimit = 50;
    const res = search(tableInput.value);
    const shown = res.list.slice(0, tableLimit);
    body.innerHTML = shown.map((x) => '<tr class="nm-row" data-i="' + x.i + '"><td class="c-klu">' + highlight(x.klu, res.terms) + "</td><td>" + highlight(title(x.uraian), res.terms) + "</td>" + ["r10", "rprov", "rlain"].map((k) => '<td class="c-rate' + (k === region ? " is-on" : "") + '">' + fmtRate(x[k]) + "</td>").join("") + '<td class="c-act"><button type="button" class="nm-pick" data-i="' + x.i + '">Hitung</button></td></tr>').join("");
    cards.innerHTML = shown.map((x) => '<article class="nm-card" data-i="' + x.i + '"><div class="nm-card-top"><b>KLU ' + highlight(x.klu, res.terms) + '</b><button type="button" class="nm-pick" data-i="' + x.i + '">Hitung</button></div><h3>' + highlight(title(x.uraian), res.terms) + '</h3><div class="nm-card-rates">' + ["r10", "rprov", "rlain"].map((k) => '<span class="' + (k === region ? "is-on" : "") + '"><b>' + fmtRate(x[k]) + "</b>" + REGIONS[k] + "</span>").join("") + "</div></article>").join("");
    count.textContent = (tableInput.value.trim() ? nf.format(res.list.length) + " dari " : "") + nf.format(DATA.length) + " KLU · menampilkan " + nf.format(shown.length);
    empty.hidden = res.list.length > 0;
    more.hidden = res.list.length <= tableLimit;
    more.textContent = "Tampilkan " + Math.min(50, res.list.length - tableLimit) + " lagi";
  }
  tableInput.addEventListener("input", () => renderTable(true));
  more.addEventListener("click", () => { tableLimit += 50; renderTable(false); });
  document.querySelector(".nm-catalog").addEventListener("click", (e) => { const b = e.target.closest(".nm-pick"); if (b) select(+b.dataset.i); });

  /* ---------- Mulai ---------- */
  $("statKlu").textContent = nf.format(DATA.length);
  setRegion(region);
  renderTable(true);
  const qs = new URLSearchParams(location.search);
  const klu = qs.get("klu"), q = qs.get("q");
  if (q) { input.value = q; tableInput.value = q; renderTable(true); clear.hidden = false; }
  if (klu) { const hit = DATA.find((x) => x.klu === klu); if (hit) { selected = hit; $("hasil").hidden = false; renderResult(); } }
  if (!DATA.length) count.textContent = "Data NPPN belum termuat. Muat ulang halaman.";
})();
