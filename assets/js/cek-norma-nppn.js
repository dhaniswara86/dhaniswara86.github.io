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
  /* Sebutan sehari-hari → kata di uraian lampiran.
     k = kata yang diketik, a = kata tambahan yang dicari, p = KLU yang ditaruh paling atas,
     n = catatan bila lampiran tidak memuat uraian yang persis sama atau ada aturan lain. */
  const NEAR = "Lampiran PER-17/PJ/2015 tidak memuat uraian khusus untuk pekerjaan ini. KLU terdekat ditampilkan di bawah; pilih yang paling sesuai dengan pekerjaan Anda.";
  const SYNONYMS = [
    { k: ["dokter umum", "dokter spesialis", "dokter"], a: ["praktik dokter"], p: ["86201", "86202"] },
    { k: ["dokter gigi", "drg"], a: ["dokter gigi"], p: ["86203"] },
    { k: ["bidan", "perawat", "fisioterapis"], a: ["paramedis"] },
    { k: ["pengacara", "advokat", "lawyer", "notaris", "ppat", "konsultan hukum"], a: ["jasa hukum"], p: ["69100"] },
    { k: ["akuntan", "konsultan pajak", "pembukuan"], a: ["akuntansi"], p: ["69200"] },
    { k: ["konsultan"], a: ["konsultan", "konsultasi"], p: ["70209"] },
    { k: ["arsitek"], a: ["arsitekur", "arsitektur"], p: ["71100"] },
    { k: ["desainer", "designer", "desain grafis"], a: ["perancangan khusus"] },
    { k: ["programmer", "developer", "software", "aplikasi"], a: ["pemrograman komputer"], p: ["62010"] },
    { k: ["seniman", "penyanyi", "musisi", "aktor", "aktris", "artis", "pelukis", "penari", "pemain film"], a: ["pekerja seni"], p: ["90002"] },
    { k: ["youtuber", "influencer", "selebgram", "kreator", "konten", "content creator", "endorse", "endorsement", "blogger", "vlogger", "tiktoker"], a: ["pekerja seni", "periklanan", "jasa profesional"], p: ["90002", "73100"], n: "Lampiran PER-17/PJ/2015 tidak memuat uraian khusus untuk kreator konten. Kegiatan yang mungkin terdekat ditampilkan di bawah; pilih yang paling sesuai dengan pekerjaan Anda." },
    { k: ["penulis", "pengarang", "penerjemah", "translator", "editor", "freelance", "freelancer", "pekerja lepas", "psikolog", "konselor"], a: ["jasa profesional", "jasa perorangan lainnya"], p: ["74909", "96999"], n: NEAR },
    { k: ["fotografer", "fotografi", "videografer", "juru foto"], a: ["jasa profesional"], p: ["74909", "90009"], n: NEAR },
    { k: ["mc", "pembawa acara", "pembicara", "motivator", "trainer", "moderator"], a: ["pekerja seni", "jasa profesional"], p: ["90002", "74909"], n: NEAR },
    { k: ["dosen", "pengajar"], a: ["bimbingan belajar"], p: ["85495"], n: "Honor mengajar dari kampus, sekolah, atau instansi biasanya sudah dipotong PPh Pasal 21 oleh pemberi kerja dan tidak dihitung dengan norma. Untuk mengajar privat atau bimbingan belajar sendiri, KLU terdekat ditampilkan di bawah." },
    { k: ["wartawan", "jurnalis"], a: ["jurnalis"] },
    { k: ["guru les", "les privat", "bimbel", "tutor", "guru privat", "guru"], a: ["bimbingan belajar"], p: ["85495"] },
    { k: ["warung", "warteg", "rumah makan"], a: ["warung makan"], p: ["56102"] },
    { k: ["resto", "kafe", "cafe"], a: ["restoran"] },
    { k: ["katering", "catering", "jasa boga"], a: ["jasa boga"], p: ["56210"] },
    { k: ["jualan online", "olshop", "online shop", "marketplace", "toko online", "dropshipper", "dropship", "reseller"], a: ["eceran melalui"] },
    { k: ["toko", "jualan", "dagang", "pedagang"], a: ["perdagangan eceran"] },
    { k: ["makelar", "broker", "agen properti"], a: ["perantara", "real estat"] },
    { k: ["salon", "kecantikan"], a: ["salon kecantikan"], p: ["96112"] },
    { k: ["tukang cukur", "barbershop", "barber", "pangkas"], a: ["pangkas rambut"] },
    { k: ["laundry", "londri", "cuci baju", "binatu"], a: ["binatu"], p: ["96200"] },
    { k: ["bengkel", "montir", "bengkel mobil"], a: ["reparasi mobil", "reparasi dan perawatan sepeda motor"], p: ["45201", "45407"] },
    { k: ["bengkel motor"], a: ["reparasi dan perawatan sepeda motor"], p: ["45407"] },
    { k: ["sopir", "supir", "driver", "ojol", "ojek online", "taksi online", "rental mobil"], a: ["angkutan sewa", "angkutan taksi", "angkutan ojek"], p: ["49422", "49421", "49424"] },
    { k: ["nelayan"], a: ["penangkapan ikan"], p: ["03132"] },
    { k: ["apoteker", "apotek", "apotik"], a: ["farmasi di apotik"], p: ["47722"] },
    { k: ["kontraktor", "pemborong", "renovasi", "jasa konstruksi"], a: ["konstruksi gedung"], p: ["41011"], n: "Penghasilan dari jasa konstruksi umumnya dikenai PPh final berdasarkan PP 9 Tahun 2022, sehingga tidak dihitung dengan norma. Periksa ketentuan jasa konstruksi sebelum memakai persentase di bawah." },
    { k: ["kos", "kost", "kos kosan", "kost kostan", "indekos", "rumah kos", "sewa rumah", "sewa kamar", "kontrakan"], a: ["penyediaan akomodasi"], p: ["55900", "55130"], n: "Penghasilan dari menyewakan tanah dan/atau bangunan, termasuk kamar kos dan rumah kontrakan, umumnya dikenai PPh final 10%, bukan dihitung dengan norma. Bila Anda menyediakan layanan penginapan, KLU terdekat ditampilkan di bawah." },
    { k: ["agen asuransi"], a: ["agen asuransi"] }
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
  DATA.forEach((x) => { x.n = norm(x.klu + " " + x.uraian); x.w = x.n.split(" "); });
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

  /* Nilai kecocokan satu token dengan satu uraian:
     3 = kata utuh, 2 = awal kata, 1 = di tengah kata (hanya untuk token ≥ 4 huruf), 0 = tidak cocok. */
  function tokenScore(x, t) {
    if (x.w.includes(t)) return 3;
    if (x.w.some((w) => w.startsWith(t))) return 2;
    if (t.length >= 4 && x.n.includes(t)) return 1;
    return 0;
  }

  function search(raw) {
    const q = norm(raw);
    if (!q) return { q, list: DATA, terms: [], note: "", extra: [] };
    if (/^\d+$/.test(q)) return { q, list: DATA.filter((x) => x.klu.startsWith(q)), terms: [q], note: "", extra: [] };
    const padded = " " + q + " ";
    const variants = [q], hints = [], pins = [];
    let note = "", synHit = false;
    SYNONYMS.forEach((e) => {
      const hit = e.k.some((k) => q === k || padded.includes(" " + k + " "));
      if (!hit) return;
      synHit = true;
      (e.a || []).forEach((a) => { if (!variants.includes(a)) { variants.push(a); hints.push(a); } });
      (e.p || []).forEach((c) => { if (!pins.includes(c)) pins.push(c); });
      if (e.n && !note) note = e.n;
    });
    const score = new Map();
    const put = (x, s) => { if (!score.has(x) || score.get(x) < s) score.set(x, s); };
    variants.forEach((v, vi) => {
      const tk = v.split(" ").filter(Boolean);
      DATA.forEach((x) => {
        let m = 0;
        for (const t of tk) { const ts = tokenScore(x, t); if (!ts) return; m += ts; }
        // Bila sebutan sehari-hari dikenali, kecocokan potongan kata dari kata aslinya
        // (misalnya "kos" di "kosmetik", "dokter" di "kedokteran") tidak ditampilkan.
        if (vi === 0 && synHit && m < tk.length * 3) return;
        let s = (vi === 0 ? 100 : 60) + m * 5;
        const n = " " + x.n + " ";
        if (n.includes(" " + v + " ")) s += 15;
        else if (n.includes(" " + v)) s += 8;
        s -= Math.min(10, x.uraian.length / 20);
        if (rate(x[region]) !== null) s += 2;
        put(x, s);
      });
    });
    pins.forEach((c, k) => { const x = DATA.find((d) => d.klu === c); if (x) put(x, 1000 - k); });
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
    const neto = Math.round(g * r / 100);
    let html = '<div class="nm-calc-line"><span>Peredaran bruto</span><strong>' + rp(g) + '</strong></div><div class="nm-calc-line"><span>Persentase norma (' + esc(REGIONS[region].toLowerCase()) + ")</span><strong>× " + fmtRate(r) + '</strong></div><div class="nm-calc-line total"><span>Penghasilan neto</span><strong>' + rp(neto) + "</strong></div>";
    if (g >= 4800000000) {
      html += '<div class="nm-warn">Peredaran bruto Rp4,8 miliar atau lebih: NPPN tidak dapat dipakai. Penghasilan neto harus dihitung dengan pembukuan.</div>';
    } else {
      const ptkp = Number(ptkpSel.value) || 0;
      const label = ptkpSel.options[ptkpSel.selectedIndex].text.split(" — ")[0];
      const pkp = Math.max(0, Math.floor((neto - ptkp) / 1000) * 1000);
      const tax = pph17(pkp);
      html += '<div class="nm-calc-line"><span>Dikurangi PTKP ' + esc(label) + '</span><strong>− ' + rp(ptkp) + '</strong></div>'
        + '<div class="nm-calc-line"><span>Penghasilan kena pajak</span><strong>' + rp(pkp) + '</strong></div>'
        + '<div class="nm-calc-line tax"><span>Perkiraan PPh setahun <small>tarif Pasal 17</small></span><strong>' + rp(tax) + '</strong></div>';
    }
    out.innerHTML = html;
  }
  /* Tarif Pasal 17 ayat (1) huruf a UU PPh s.t.d.t.d. UU HPP */
  function pph17(pkp) {
    const layers = [[60000000, 0.05], [190000000, 0.15], [250000000, 0.25], [4500000000, 0.30], [Infinity, 0.35]];
    let rest = pkp, tax = 0;
    for (const [w, t] of layers) { const part = Math.min(rest, w); tax += part * t; rest -= part; if (rest <= 0) break; }
    return Math.round(tax);
  }
  const ptkpSel = $("nmPtkp");
  try { const sv = localStorage.getItem("kabayan-nppn-ptkp"); if (sv !== null && ptkpSel.options[+sv]) ptkpSel.selectedIndex = +sv; } catch (_) {}
  ptkpSel.addEventListener("change", () => { try { localStorage.setItem("kabayan-nppn-ptkp", String(ptkpSel.selectedIndex)); } catch (_) {} calc(); });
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
