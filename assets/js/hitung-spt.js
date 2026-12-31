/* Hitung SPT Tahunan — Serba-Serbi Kabayan
 * Wizard perkiraan SPT Tahunan PPh Orang Pribadi untuk orang awam:
 * karyawan (satu/lebih kantor), honor, usaha/pekerjaan bebas (NPPN atau pembukuan),
 * dan penghasilan lain. Semua hitungan berjalan di browser; jawaban disimpan di localStorage.
 * Dasar: Pasal 17 UU PPh s.t.d.t.d. UU HPP; PTKP PMK 101/2016; Pasal 14 UU PPh & PMK 81/2024 (NPPN);
 * persentase norma Lampiran I PER-17/PJ/2015 (assets/js/nppn-data.js).
 */
(() => {
  "use strict";

  /* ---------- Ketentuan ---------- */
  const PTKP_SELF = 54000000, PTKP_K = 4500000, PTKP_DEP = 4500000;
  const BRACKETS = [
    { upTo: 60000000, rate: 0.05 },
    { upTo: 250000000, rate: 0.15 },
    { upTo: 500000000, rate: 0.25 },
    { upTo: 5000000000, rate: 0.30 },
    { upTo: Infinity, rate: 0.35 }
  ];
  const KAP_KJS = "411125-200";
  const KEY = "kabayan-hitung-spt-v1";
  const REGION_HELP = {
    r10: "Medan, Palembang, Jakarta, Bandung, Semarang, Surabaya, Denpasar, Manado, Makassar, dan Pontianak.",
    rprov: "Ibu kota provinsi selain sepuluh kota tersebut.",
    rlain: "Daerah selain ibu kota provinsi."
  };
  /* Sebutan sehari-hari → kata di uraian lampiran (a) dan KLU yang ditaruh paling atas (p). */
  const SYNONYMS = [
    { k: ["dokter umum", "dokter spesialis", "dokter"], a: ["praktik dokter"], p: ["86201", "86202"] },
    { k: ["dokter gigi", "drg"], a: ["dokter gigi"], p: ["86203"] },
    { k: ["bidan", "perawat", "fisioterapis"], a: ["paramedis"] },
    { k: ["pengacara", "advokat", "lawyer", "notaris", "ppat", "konsultan hukum"], a: ["jasa hukum"], p: ["69100"] },
    { k: ["akuntan", "konsultan pajak"], a: ["akuntansi"], p: ["69200"] },
    { k: ["konsultan"], a: ["konsultan", "konsultasi"], p: ["70209"] },
    { k: ["arsitek"], a: ["arsitektur"], p: ["71100"] },
    { k: ["programmer", "developer", "software"], a: ["pemrograman komputer"], p: ["62010"] },
    { k: ["seniman", "penyanyi", "musisi", "aktor", "artis", "pelukis"], a: ["pekerja seni"], p: ["90002"] },
    { k: ["youtuber", "influencer", "selebgram", "kreator", "content creator", "endorse", "tiktoker"], a: ["pekerja seni", "periklanan"], p: ["90002", "73100"] },
    { k: ["penulis", "penerjemah", "editor", "freelance", "freelancer", "psikolog"], a: ["jasa profesional"], p: ["74909"] },
    { k: ["fotografer", "videografer"], a: ["jasa profesional"], p: ["74909", "90009"] },
    { k: ["guru les", "les privat", "bimbel", "tutor"], a: ["bimbingan belajar"], p: ["85495"] },
    { k: ["warung", "warteg", "rumah makan"], a: ["warung makan"], p: ["56102"] },
    { k: ["kafe", "cafe", "resto"], a: ["restoran"] },
    { k: ["katering", "catering"], a: ["jasa boga"], p: ["56210"] },
    { k: ["jualan online", "olshop", "toko online", "marketplace", "reseller", "dropship"], a: ["eceran melalui"] },
    { k: ["toko", "jualan", "dagang", "pedagang"], a: ["perdagangan eceran"] },
    { k: ["salon"], a: ["salon kecantikan"], p: ["96112"] },
    { k: ["laundry", "binatu"], a: ["binatu"], p: ["96200"] },
    { k: ["bengkel", "montir"], a: ["reparasi mobil", "reparasi dan perawatan sepeda motor"], p: ["45201", "45407"] },
    { k: ["sopir", "driver", "ojol", "ojek online", "taksi online"], a: ["angkutan sewa", "angkutan ojek"], p: ["49422", "49424"] },
    { k: ["apotek", "apotik", "apoteker"], a: ["farmasi di apotik"], p: ["47722"] }
  ];

  /* ---------- Util ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nf = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
  const pf = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
  const rp = n => (n < 0 ? "− " : "") + "Rp" + nf.format(Math.round(Math.abs(n)));
  const jt = n => {
    const a = Math.abs(n);
    if (a >= 1e9) return "Rp" + pf.format(+(a / 1e9).toFixed(2)) + " M";
    if (a >= 1e6) return "Rp" + pf.format(+(a / 1e6).toFixed(2)) + " jt";
    return "Rp" + nf.format(a);
  };
  const parse = v => { const d = String(v ?? "").replace(/[^\d]/g, ""); return d ? Number(d) : 0; };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const title = u => String(u || "").toLowerCase().replace(/(^|[\s(/,-])([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\b(Dan|Atau|Yang|Di|Ke|Dari|Untuk|Oleh|Dengan|Tidak|Lainnya|Pada|Serta)\b/g, w => w.toLowerCase());
  let uid = 0;
  const newId = () => "s" + Date.now().toString(36) + (uid++);

  function ptkpOf(code, deps) {
    const d = Math.min(3, Math.max(0, deps)) * PTKP_DEP;
    return PTKP_SELF + (code === "K" ? PTKP_K : 0) + d;
  }
  function pkpOf(neto, ptkp) { return Math.max(0, Math.floor((neto - ptkp) / 1000) * 1000); }
  function taxParts(pkp) {
    const parts = []; let lower = 0;
    for (const b of BRACKETS) {
      if (pkp <= lower) break;
      const slice = Math.min(pkp, b.upTo) - lower;
      parts.push({ rate: b.rate, base: slice, tax: Math.floor(slice * b.rate) });
      lower = b.upTo;
    }
    return parts;
  }
  const taxOf = pkp => taxParts(pkp).reduce((a, p) => a + p.tax, 0);
  const parseStatus = s => { const m = /^(TK|K)\/(\d)$/.exec(s || ""); return m ? ptkpOf(m[1], +m[2]) : null; };

  /* ---------- State ---------- */
  const SLIP = {
    a1: { label: "Bukti potong kantor", tag: "1721-A1/A2", amount: "Penghasilan neto setahun", amountHint: "Angka ① pada contoh di samping.", status: true, dtp: true, employer: true },
    tt: { label: "Pegawai tidak tetap / harian", tag: "BP21", amount: "Penghasilan bruto", amountHint: "Jumlah bruto setahun di bukti potong.", employer: true },
    np: { label: "Honor / bukan pegawai", tag: "BP21", amount: "Penghasilan bruto", amountHint: "Honor dihitung bruto (sebelum dipotong).", honor: true },
    biz: { label: "Bukti potong usaha", tag: "", amount: "Penghasilan bruto", amountHint: "Sudah termasuk dalam omzet.", bizKind: true },
    fin: { label: "Penghasilan final", tag: "Final", amount: "Penghasilan bruto", amountHint: "Dicatat saja, tidak dihitung ulang.", final: true, noWithheld: true },
    oth: { label: "Penghasilan lain (belum final)", tag: "", amount: "Penghasilan neto", amountHint: "Misalnya royalti atau keuntungan yang belum dikenai PPh final.", other: true }
  };
  const BIZ_KINDS = { pph21: "PPh 21 bukan pegawai", pph23: "PPh 23", pph22: "PPh 22", final: "PPh final" };

  const defaults = () => ({
    v: 1, year: 2026, step: "sumber", src: { gaji: false, honor: false, usaha: false, lain: false },
    marital: "tk", deps: 0, spouse: "none",
    job: [], biz: [], other: [],
    usaha: { q: "", klu: null, uraian: "", rates: null, region: "r10", omzet: 0, notified: "", biaya: 0 },
    zakat: 0, scenario: "actual"
  });
  let S = defaults();
  try { const saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && saved.v === 1) S = Object.assign(defaults(), saved, { usaha: Object.assign(defaults().usaha, saved.usaha || {}) }); } catch (_) {}
  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(S)); $("#hsSaved").textContent = "Tersimpan otomatis di perangkat ini saja."; } catch (_) {}
    }, 250);
  }

  /* ---------- Langkah ---------- */
  const STEP_NAMES = { sumber: "Sumber penghasilan", keluarga: "Keluarga", pekerjaan: "Bukti potong", usaha: "Usaha / praktik", usahaPotong: "Potongan usaha", lain: "Penghasilan lain", hasil: "Hasil" };
  function steps() {
    const s = ["sumber", "keluarga"];
    if (S.src.gaji || S.src.honor) s.push("pekerjaan");
    if (S.src.usaha) s.push("usaha", "usahaPotong");
    if (S.src.lain) s.push("lain");
    s.push("hasil");
    return s;
  }
  function go(step, focus = true) {
    const list = steps();
    if (!list.includes(step)) step = list[0];
    S.step = step;
    $$(".hs-step").forEach(sec => { sec.hidden = sec.dataset.step !== step; });
    const i = list.indexOf(step);
    $$("[data-kicker]").forEach(k => { k.textContent = `LANGKAH ${i + 1} DARI ${list.length}`; });
    $("#hsStepList").innerHTML = list.map((st, k) => {
      const state = k < i ? "done" : k === i ? "now" : "todo";
      const clickable = k <= i || canReach(st);
      return `<li class="is-${state}"><button type="button" data-goto="${st}" ${clickable ? "" : "disabled"} ${k === i ? 'aria-current="step"' : ""}><span class="hs-dot">${state === "done" ? "✓" : k + 1}</span>${STEP_NAMES[st]}</button></li>`;
    }).join("");
    $("#hsPrev").hidden = i === 0;
    $("#hsNextBtn").hidden = step === "hasil";
    $("#hsNextBtn").textContent = list[i + 1] === "hasil" ? "Lihat hasil →" : "Lanjut →";
    $("#hsNavInfo").textContent = step === "hasil" ? "" : `${list.length - i - 1} langkah lagi`;
    document.body.classList.toggle("hs-on-result", step === "hasil");
    if (step === "hasil") { renderResult(); if (window.kabayanTrack) window.kabayanTrack("alat/hitung-spt/hasil", { once: true }); }
    save();
    if (focus) {
      const h = $(`.hs-step[data-step="${step}"] h2`);
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      const top = $("#hitungSpt").getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }
  function canReach(step) {
    const list = steps();
    const anySrc = Object.values(S.src).some(Boolean);
    return anySrc && list.indexOf(step) <= list.indexOf(S.step) + 1;
  }
  function validate(step) {
    if (step === "sumber") {
      const ok = Object.values(S.src).some(Boolean);
      $("#srcError").hidden = ok;
      return ok;
    }
    return true;
  }

  /* ---------- Hitung ---------- */
  function usahaNeto(mode) {
    const u = S.usaha, rate = u.rates ? u.rates[u.region] : null;
    const nppn = (rate == null || u.omzet >= 4800000000) ? null : Math.floor(u.omzet * rate / 100);
    const books = Math.max(0, u.omzet - u.biaya);
    const actualBooks = u.notified === "no" || nppn == null;
    const useBooks = mode === "alt" ? !actualBooks : actualBooks;
    if (useBooks || nppn == null) return { neto: books, method: "pembukuan", rate };
    return { neto: nppn, method: "nppn", rate };
  }
  function compute(scenario = "actual") {
    const code = S.marital === "k" ? "K" : "TK";
    const deps = Math.min(3, S.deps);
    const ptkp = ptkpOf(code, deps);
    const status = `${code}/${deps}`;
    const rows = [];
    const jobs = (S.src.gaji || S.src.honor) ? S.job : [];
    jobs.forEach(s => rows.push({ kind: s.kind, name: s.name || SLIP[s.kind].label, neto: s.amount, credit: s.withheld + (s.dtp || 0), src: "job", slip: s }));
    let biz = null;
    if (S.src.usaha && S.usaha.omzet > 0) {
      const mode = scenario === "alt" ? "alt" : "actual";
      biz = usahaNeto(mode);
      const credit = S.biz.filter(b => b.bizKind !== "final").reduce((a, b) => a + b.withheld, 0);
      rows.push({ kind: "biz", name: S.usaha.uraian ? title(S.usaha.uraian) : "Usaha / praktik", neto: biz.neto, credit, src: "biz" });
    }
    if (S.src.lain) S.other.filter(o => o.kind === "oth").forEach(o => rows.push({ kind: "oth", name: o.name || "Penghasilan lain", neto: o.amount, credit: o.withheld || 0, src: "oth" }));
    const neto = rows.reduce((a, r) => a + r.neto, 0);
    const zakat = Math.min(S.zakat, neto);
    const pkp = pkpOf(neto - zakat, ptkp);
    const parts = taxParts(pkp);
    const tax = parts.reduce((a, p) => a + p.tax, 0);
    const credit = rows.reduce((a, r) => a + r.credit, 0);
    const finals = S.src.lain ? S.other.filter(o => o.kind === "fin") : [];
    const bizFinal = S.src.usaha ? S.biz.filter(b => b.bizKind === "final") : [];
    return { code, deps, status, ptkp, rows, neto, zakat, pkp, parts, tax, credit, diff: tax - credit, biz, finals, bizFinal };
  }

  /* ---------- Ringkasan samping ---------- */
  function renderSummary() {
    const R = compute(S.scenario === "alt" && S.step === "hasil" ? "alt" : "actual");
    const started = R.rows.length > 0 || S.step !== "sumber";
    const row = (k, v, cls = "") => `<div class="${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
    let html = "";
    html += row("Penghasilan setahun", R.rows.length ? rp(R.neto) : "—", R.rows.length ? "" : "is-dim");
    if (R.zakat) html += row("Zakat", "− " + rp(R.zakat));
    html += row(`PTKP · ${R.status}`, S.step !== "sumber" ? "− " + rp(R.ptkp) : "—", S.step === "keluarga" ? "is-hl" : S.step === "sumber" ? "is-dim" : "");
    if (S.step === "keluarga") html += `<p class="hs-sum-note">Diri sendiri Rp54 jt${R.code === "K" ? " + menikah Rp4,5 jt" : ""}${R.deps ? ` + ${R.deps} tanggungan Rp${pf.format(R.deps * 4.5)} jt` : ""}. Bagian penghasilan ini tidak dikenai pajak.</p>`;
    html += row("Penghasilan kena pajak", R.rows.length ? rp(R.pkp) : "—", R.rows.length ? "is-line" : "is-dim");
    if (R.parts.length) html += `<div class="hs-sum-parts">${R.parts.map(p => `<span>${pf.format(p.rate * 100)}% × ${jt(p.base)}</span><span>${rp(p.tax)}</span>`).join("")}</div>`;
    html += row("Pajak setahun", R.rows.length ? rp(R.tax) : "—", R.rows.length ? "" : "is-dim");
    html += row("Sudah dipotong", R.rows.length ? "− " + rp(R.credit) : "—", R.rows.length ? "" : "is-dim");
    $("#hsSumRows").innerHTML = html;
    const v = $("#hsVerdict");
    if (!R.rows.length || R.neto === 0) {
      v.className = "hs-verdict"; v.innerHTML = `<span>Perkiraan hasil SPT</span><strong>${started ? "Isi penghasilan Anda" : "Belum dihitung"}</strong>`;
      $("#hsSumMini").textContent = "Ringkasan";
    } else {
      const kind = R.diff > 0 ? "kb" : R.diff < 0 ? "lb" : "nihil";
      const label = { kb: "Kurang bayar", lb: "Lebih bayar", nihil: "Nihil" }[kind];
      v.className = "hs-verdict is-" + kind;
      v.innerHTML = `<span>Perkiraan hasil SPT</span><strong>${label}</strong>${kind === "nihil" ? "" : `<b>${rp(Math.abs(R.diff))}</b>`}`;
      $("#hsSumMini").textContent = `${label}${kind === "nihil" ? "" : " " + jt(Math.abs(R.diff))}`;
    }
  }

  /* ---------- Kartu bukti potong ---------- */
  function slipCard(s, listName) {
    const T = SLIP[s.kind];
    const statusOpts = ["", "TK/0", "TK/1", "TK/2", "TK/3", "K/0", "K/1", "K/2", "K/3"].map(o => `<option value="${o}" ${s.status === o ? "selected" : ""}>${o || "Tidak tahu"}</option>`).join("");
    const bizOpts = Object.entries(BIZ_KINDS).map(([k, v]) => `<option value="${k}" ${s.bizKind === k ? "selected" : ""}>${v}</option>`).join("");
    const credit = s.kind === "fin" || (s.kind === "biz" && s.bizKind === "final");
    return `<article class="hs-slip" data-id="${s.id}" data-list="${listName}">
      <header><span class="hs-slip-tag ${T.final || credit ? "is-gray" : ""}">${T.tag || (s.kind === "biz" ? BIZ_KINDS[s.bizKind] : "Lainnya")}</span><strong>${T.label}</strong>
      <button type="button" class="hs-slip-del" data-del aria-label="Hapus ${esc(T.label)}">Hapus</button></header>
      <div class="hs-slip-grid">
        <label class="hs-field">${s.kind === "biz" ? "Pemotong" : T.final || T.other ? "Keterangan" : "Nama pemberi kerja / pemotong"}<input data-f="name" value="${esc(s.name)}" placeholder="${s.kind === "fin" ? "Contoh: sewa rumah, bunga deposito" : "Contoh: PT Maju Jaya"}"></label>
        ${s.kind === "biz" ? `<label class="hs-field">Jenis bukti potong<select data-f="bizKind">${bizOpts}</select></label>` : ""}
        ${T.status ? `<label class="hs-field">Status PTKP di bukti potong<select data-f="status">${statusOpts}</select></label>` : ""}
        <label class="hs-field">${T.amount}<span class="hs-money is-amber"><span>Rp</span><input data-f="amount" data-money inputmode="numeric" value="${s.amount ? nf.format(s.amount) : ""}" placeholder="0"></span><small>${T.amountHint}</small></label>
        ${T.noWithheld ? "" : `<label class="hs-field">${s.kind === "oth" ? "Pajak yang dipotong (jika ada)" : "PPh yang dipotong"}<span class="hs-money is-blue"><span>Rp</span><input data-f="withheld" data-money inputmode="numeric" value="${s.withheld ? nf.format(s.withheld) : ""}" placeholder="0"></span>${credit ? "<small>PPh final tidak mengurangi SPT.</small>" : ""}</label>`}
        ${T.dtp ? `<label class="hs-field">PPh 21 ditanggung pemerintah (DTP), jika ada<span class="hs-money"><span>Rp</span><input data-f="dtp" data-money inputmode="numeric" value="${s.dtp ? nf.format(s.dtp) : ""}" placeholder="0"></span><small>Tertulis terpisah di bukti potong bila Anda menerima insentif DTP.</small></label>` : ""}
      </div>
    </article>`;
  }
  function listOf(name) { return name === "job" ? S.job : name === "biz" ? S.biz : S.other; }
  function renderSlips() {
    $("#jobSlips").innerHTML = S.job.length ? S.job.map(s => slipCard(s, "job")).join("") : `<p class="hs-empty">Belum ada bukti potong. Tambahkan satu kartu untuk setiap kantor atau pemberi honor.</p>`;
    $("#bizSlips").innerHTML = S.biz.length ? S.biz.map(s => slipCard(s, "biz")).join("") : `<p class="hs-empty">Tidak ada? Lewati saja. Seluruh omzet dianggap belum dipotong pajak.</p>`;
    $("#otherSlips").innerHTML = S.other.length ? S.other.map(s => slipCard(s, "other")).join("") : `<p class="hs-empty">Tambahkan penghasilan lain Anda.</p>`;
    renderAlerts();
  }
  function addSlip(kind) {
    const s = { id: newId(), kind, name: "", amount: 0, withheld: 0, dtp: 0, status: "" };
    if (kind === "biz") s.bizKind = "pph21";
    listOf(kind === "biz" ? "biz" : (kind === "fin" || kind === "oth") ? "other" : "job").push(s);
    renderSlips(); update();
    const card = $(`.hs-slip[data-id="${s.id}"] input`); if (card) card.focus();
  }

  function renderAlerts() {
    const R = compute();
    const jobs = S.job;
    const out = [];
    const emp = jobs.filter(s => SLIP[s.kind].employer && s.amount > 0);
    const zeroCut = emp.filter(s => s.withheld === 0 && s.amount > 0);
    if (emp.length >= 2 && zeroCut.length) out.push(["warn", `${esc(zeroCut[0].name || "Salah satu kantor")} tidak memotong pajak`, "Ini sering terjadi: kantor kedua juga memakai PTKP Anda, padahal PTKP hanya boleh dipakai sekali setahun. Kekurangannya muncul di SPT."]);
    else if (emp.length >= 2) out.push(["info", "Lebih dari satu kantor", "Tiap kantor menghitung pajak seolah hanya ia yang membayar Anda. Digabung di SPT, tarifnya bisa naik dan memunculkan kurang bayar."]);
    jobs.filter(s => s.kind === "a1" && s.status).forEach(s => {
      const v = parseStatus(s.status);
      if (v !== null && v !== R.ptkp) out.push(["info", `Status PTKP di bukti potong ${esc(s.name || "")} (${s.status}) berbeda dengan jawaban Anda (${R.status})`, v > R.ptkp ? "Kantor memakai PTKP lebih besar, sehingga potongannya kurang. Selisihnya muncul sebagai kurang bayar." : "Kantor memakai PTKP lebih kecil, sehingga potongannya lebih. Hasilnya bisa lebih bayar."]);
    });
    $("#jobAlerts").innerHTML = out.map(([t, h, p]) => `<div class="hs-alert is-${t}" role="status"><strong>${h}</strong>${p}</div>`).join("");
    const b = [];
    if (S.usaha.omzet > 0) {
      const covered = S.biz.reduce((a, x) => a + x.amount, 0);
      if (covered > S.usaha.omzet) b.push(["warn", "Bruto di bukti potong melebihi omzet", `Total bruto ${rp(covered)} lebih besar dari omzet ${rp(S.usaha.omzet)}. Periksa kembali omzet di langkah sebelumnya.`]);
      else if (covered > 0 && covered < S.usaha.omzet) b.push(["info", `Bukti potong mencakup ${jt(covered)} dari omzet ${jt(S.usaha.omzet)}`, `Sisanya, ${jt(S.usaha.omzet - covered)}, belum dipotong siapa pun. Bagian inilah yang biasanya membuat SPT kurang bayar.`]);
    }
    $("#bizAlerts").innerHTML = b.map(([t, h, p]) => `<div class="hs-alert is-${t}" role="status"><strong>${h}</strong>${p}</div>`).join("");
  }

  /* ---------- Usaha: cari KLU ---------- */
  let NPPN = null;
  function loadNppn() {
    if (NPPN) return Promise.resolve(NPPN);
    if (Array.isArray(window.KABAYAN_NPPN_DATA)) { prep(); return Promise.resolve(NPPN); }
    return new Promise(res => {
      const s = document.createElement("script");
      s.src = "assets/js/nppn-data.js?v=20260819-1"; s.onload = () => { prep(); res(NPPN); }; s.onerror = () => res(null);
      document.head.appendChild(s);
    });
    function prep() { NPPN = window.KABAYAN_NPPN_DATA.map((x, i) => ({ ...x, i, n: norm(x.klu + " " + x.uraian) })); }
  }
  function searchKlu(raw) {
    const q = norm(raw);
    if (!q || !NPPN) return [];
    if (/^\d+$/.test(q)) return NPPN.filter(x => x.klu.startsWith(q)).slice(0, 6);
    const variants = [q], pins = [];
    const padded = " " + q + " ";
    SYNONYMS.forEach(e => {
      if (!e.k.some(k => q === k || padded.includes(" " + k + " "))) return;
      (e.a || []).forEach(a => variants.push(a));
      (e.p || []).forEach(p => pins.push(p));
    });
    const score = new Map();
    variants.forEach((v, vi) => {
      const tk = v.split(" ").filter(Boolean);
      NPPN.forEach(x => {
        if (!tk.every(t => (" " + x.n).includes(" " + t))) return;
        const s = (vi === 0 ? 100 : 60) - Math.min(10, x.uraian.length / 20);
        if (!score.has(x) || score.get(x) < s) score.set(x, s);
      });
    });
    pins.forEach((c, k) => { const x = NPPN.find(d => d.klu === c); if (x) score.set(x, 1000 - k); });
    return [...score.entries()].sort((a, b) => b[1] - a[1]).map(([x]) => x).slice(0, 6);
  }
  function renderKlu() {
    const u = S.usaha;
    const res = searchKlu(u.q);
    const box = $("#kluResults");
    if (!u.q) { box.innerHTML = ""; }
    else if (!NPPN) box.innerHTML = `<p class="hs-hint">Memuat daftar norma…</p>`;
    else if (!res.length) box.innerHTML = `<p class="hs-hint">Tidak ditemukan. Coba kata lain, atau cari di <a href="cek-norma-nppn.html">Cek Norma NPPN</a>.</p>`;
    else box.innerHTML = res.map(x => {
      const r = x[u.region];
      const on = u.klu === x.klu;
      return `<button type="button" role="option" aria-selected="${on}" data-klu="${x.klu}" class="${on ? "is-on" : ""}"><span><b>${esc(title(x.uraian))}</b><small>KLU ${x.klu}</small></span><em>${r == null ? "—" : pf.format(r) + "%"}</em></button>`;
    }).join("");
    $("#regionHint").textContent = REGION_HELP[u.region];
    const rate = u.rates ? u.rates[u.region] : null;
    $("#kluPicked").innerHTML = u.klu ? `Dipilih: <b>${esc(title(u.uraian))}</b> · KLU ${u.klu} · norma <b>${rate == null ? "tidak tersedia" : pf.format(rate) + "%"}</b>` : (S.usaha.omzet ? "Pilih jenis kegiatan agar persentase norma bisa dipakai." : "");
    $("#nppnConsequence").hidden = !(u.notified === "no" || u.notified === "unknown");
    const cmp = $("#nppnCompare");
    if (u.omzet > 0 && rate != null && u.omzet < 4800000000) {
      const n = Math.floor(u.omzet * rate / 100), b = Math.max(0, u.omzet - u.biaya);
      cmp.innerHTML = `Neto dengan NPPN: <b>${rp(n)}</b> (${pf.format(rate)}% × ${jt(u.omzet)}) · Neto pembukuan: <b>${rp(b)}</b> (${jt(u.omzet)} − ${jt(u.biaya)}). ${b > n ? `Pembukuan <b>lebih besar ${jt(b - n)}</b>, karena biaya nyata lebih kecil dari ${pf.format(100 - rate)}% omzet.` : b < n ? `Pembukuan lebih kecil ${jt(n - b)}, asalkan biayanya didukung bukti.` : ""}`;
    } else cmp.innerHTML = "";
    $("#nppnConsequence strong").textContent = u.notified === "unknown" ? "Jika ternyata belum memberitahukan: Anda dianggap memilih pembukuan" : "Akibatnya: Anda dianggap memilih pembukuan";
  }

  /* ---------- Hasil ---------- */
  function causes(R) {
    const c = [];
    const emp = S.job.filter(s => SLIP[s.kind].employer && s.amount > 0);
    if (R.diff > 0) {
      if (emp.length >= 2) c.push(["Lebih dari satu kantor", `Setiap kantor memakai PTKP dan tarif terendah sendiri-sendiri. Digabung, penghasilan kena pajak ${jt(R.pkp)} dikenai tarif sampai ${pf.format(R.parts[R.parts.length - 1].rate * 100)}%.`]);
      if (S.job.some(s => s.kind === "np" && s.amount > 0)) c.push(["Honor dipotong tarif awal", "PPh 21 atas honor dihitung dari 50% bruto dengan tarif terendah, belum mengikuti tarif gabungan Anda."]);
      if (R.biz) {
        const covered = S.biz.reduce((a, x) => a + x.amount, 0);
        if (S.usaha.omzet - covered > 0) c.push(["Sebagian penghasilan usaha belum dipotong", `${jt(S.usaha.omzet - covered)} dari omzet tidak melalui pemotong pajak, sehingga pajaknya baru dibayar lewat SPT.`]);
        if (R.biz.method === "pembukuan" && S.usaha.notified !== "yes") {
          const alt = compute("alt");
          if (alt.biz && alt.biz.method === "nppn" && alt.diff < R.diff) c.push(["Belum memberitahukan NPPN", `Neto usaha dihitung dari omzet dikurangi biaya (${jt(R.biz.neto)}), bukan ${pf.format(R.biz.rate)}% × omzet (${jt(alt.biz.neto)}). Akibatnya kurang bayar bertambah ${jt(R.diff - alt.diff)}.`]);
        }
      }
      if (S.other.some(o => o.kind === "oth" && o.amount > 0)) c.push(["Penghasilan lain belum dipotong", "Penghasilan yang belum final ditambahkan ke hitungan dan ikut dikenai tarif Pasal 17."]);
      S.job.filter(s => s.kind === "a1" && s.status && parseStatus(s.status) > R.ptkp).forEach(s => c.push(["PTKP di bukti potong lebih besar", `${esc(s.name || "Kantor")} memakai ${s.status}, sedangkan status Anda ${R.status}.`]));
      if (!c.length) c.push(["Pajak setahun lebih besar dari yang sudah dipotong", "Selisihnya dibayar sebelum SPT dilaporkan."]);
    } else if (R.diff < 0) {
      S.job.filter(s => s.kind === "a1" && s.status && parseStatus(s.status) < R.ptkp).forEach(s => c.push(["PTKP di bukti potong lebih kecil", `${esc(s.name || "Kantor")} memakai ${s.status}, sedangkan status Anda ${R.status}. Kantor memotong lebih banyak.`]));
      if (R.zakat) c.push(["Zakat mengurangi penghasilan", "Zakat lewat lembaga resmi mengurangi penghasilan kena pajak."]);
      c.push(["Pastikan angkanya benar", "Lebih bayar karyawan sering terjadi karena PTKP atau zakat tidak sesuai. SPT lebih bayar dapat diteliti atau diperiksa sebelum dikembalikan."]);
    } else c.push(["Pajak sudah dipotong pas", "Pajak setahun sama dengan yang sudah dipotong. Tinggal lapor SPT."]);
    return c;
  }
  function flags() {
    const f = [];
    if (S.marital === "k" && S.spouse === "sep") f.push("Suami-istri dengan penghasilan masing-masing atau lapor terpisah (PH/MT) dihitung dengan menggabungkan penghasilan keduanya. Gunakan <a href=\"cek-spt-saya-lanjutan.html\">mode lanjutan</a> untuk hitungan yang tepat.");
    if (S.src.usaha && S.usaha.omzet >= 4800000000) f.push("Omzet Rp4,8 miliar atau lebih wajib pembukuan dan tidak bisa memakai NPPN. Hitungan memakai omzet dikurangi biaya.");
    if (S.src.usaha && S.usaha.omzet > 0 && !S.usaha.klu && S.usaha.notified !== "no") f.push("Jenis kegiatan usaha belum dipilih, jadi persentase norma belum bisa dipakai. Hitungan sementara memakai omzet dikurangi biaya.");
    if (S.src.usaha && S.usaha.omzet > 0 && (S.usaha.notified === "unknown" || !S.usaha.notified)) f.push("Status pemberitahuan NPPN belum pasti. Hasil di bawah memakai NPPN; cek Fasilitas Aktif di Coretax sebelum melapor.");
    return f;
  }
  function renderResult() {
    const scen = S.src.usaha && S.usaha.omzet > 0 && S.usaha.omzet < 4800000000 && S.usaha.notified !== "yes" && S.usaha.rates && S.usaha.rates[S.usaha.region] != null;
    $("#resScenario").hidden = !scen;
    if (!scen) S.scenario = "actual";
    $$('[data-group="scenario"] button').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.val === S.scenario)));
    const R = compute(S.scenario === "alt" ? "alt" : "actual");
    const y = S.year, due = `31 Maret ${y + 1}`;
    const kind = R.neto <= 0 ? "empty" : R.diff > 0 ? "kb" : R.diff < 0 ? "lb" : "nihil";
    const hero = $("#resHero"); hero.className = "hs-hero is-" + kind;
    $("#resKicker").textContent = `HASIL SPT TAHUNAN ${y} · PERKIRAAN${S.scenario === "alt" ? (R.biz && R.biz.method === "nppn" ? " · SEANDAINYA MEMAKAI NPPN" : " · SEANDAINYA PEMBUKUAN") : ""}`;
    const H = $("#t-hasil");
    if (kind === "empty") { H.textContent = "Belum ada penghasilan yang diisi."; $("#resLead").textContent = "Kembali ke langkah sebelumnya dan isi penghasilan Anda."; }
    else if (kind === "kb") { H.innerHTML = `Anda perlu membayar <span>${rp(R.diff)}</span> sebelum melapor SPT.`; $("#resLead").textContent = `Pajak Anda setahun ${rp(R.tax)}. Yang sudah dipotong baru ${rp(R.credit)}, jadi masih ada kekurangan. Bayar dan laporkan paling lambat ${due} agar tidak terkena sanksi.`; }
    else if (kind === "lb") { H.innerHTML = `SPT Anda perkiraan lebih bayar <span>${rp(-R.diff)}</span>.`; $("#resLead").textContent = `Pajak setahun ${rp(R.tax)}, sedangkan yang sudah dipotong ${rp(R.credit)}. Periksa kembali angkanya sebelum memilih dikembalikan atau dikompensasikan.`; }
    else { H.textContent = "SPT Anda perkiraan nihil."; $("#resLead").textContent = `Pajak setahun ${rp(R.tax)} sudah dipotong seluruhnya. Tinggal laporkan SPT paling lambat ${due}.`; }
    if (scen) {
      const a = compute("actual"), n = compute("alt");
      const altLabel = n.biz.method === "nppn" ? "Seandainya memakai NPPN" : "Seandainya pembukuan";
      $('[data-group="scenario"] [data-val="alt"]').textContent = altLabel;
      const word = d => d >= 0 ? "kurang bayar" : "lebih bayar";
      $("#resScenarioNote").innerHTML = `Kondisi Anda (${a.biz.method === "nppn" ? "NPPN" : "pembukuan"}): ${word(a.diff)} <b>${rp(Math.abs(a.diff))}</b>. ${altLabel}: ${word(n.diff)} <b>${rp(Math.abs(n.diff))}</b>. ${S.usaha.notified === "no" ? `NPPN tahun ${y} tidak bisa dipakai lagi karena batas pemberitahuan sudah lewat; angka NPPN hanya pembanding.` : "Cek status pemberitahuan Anda di Coretax untuk memastikan mana yang berlaku."}`;
    }
    $("#resFlags").innerHTML = flags().map(t => `<p class="hs-alert is-warn">${t}</p>`).join("");
    $("#resCauses").innerHTML = causes(R).map(([h, p]) => `<li><strong>${h}.</strong> ${p}</li>`).join("");
    let t = "<tbody>";
    R.rows.forEach(r => { t += `<tr><td>${esc(r.name)}${r.kind === "biz" ? ` <small>(${R.biz.method === "nppn" ? `norma ${pf.format(R.biz.rate)}% × ${jt(S.usaha.omzet)}` : `omzet ${jt(S.usaha.omzet)} − biaya ${jt(S.usaha.biaya)}`})</small>` : r.kind === "np" ? " <small>(bruto)</small>" : ""}</td><td>${rp(r.neto)}</td></tr>`; });
    t += `<tr class="is-strong"><td>Penghasilan neto setahun</td><td>${rp(R.neto)}</td></tr>`;
    if (R.zakat) t += `<tr><td>Zakat/sumbangan keagamaan wajib</td><td>− ${rp(R.zakat)}</td></tr>`;
    t += `<tr><td>PTKP ${R.status} <small>(tidak dikenai pajak)</small></td><td>− ${rp(R.ptkp)}</td></tr>`;
    t += `<tr class="is-strong"><td>Penghasilan kena pajak</td><td>${rp(R.pkp)}</td></tr>`;
    t += `<tr><td>Pajak setahun <small>(${R.parts.map(p => `${pf.format(p.rate * 100)}% × ${jt(p.base)}`).join(" + ") || "—"})</small></td><td>${rp(R.tax)}</td></tr>`;
    t += `<tr><td>Sudah dipotong <small>(${R.rows.filter(r => r.credit).map(r => `${esc(r.name)} ${jt(r.credit)}`).join(" · ") || "tidak ada"})</small></td><td>− ${rp(R.credit)}</td></tr>`;
    t += `<tr class="is-total"><td>${R.diff > 0 ? "Kurang bayar" : R.diff < 0 ? "Lebih bayar" : "Nihil"}</td><td>${rp(Math.abs(R.diff))}</td></tr>`;
    const finals = [...R.finals, ...R.bizFinal];
    if (finals.length) t += `<tr><td colspan="2"><small>Dicatat saja (sudah final): ${finals.map(f => `${esc(f.name || "penghasilan final")} ${jt(f.amount)}`).join(", ")}</small></td></tr>`;
    $("#resTable").innerHTML = t + "</tbody>";
    const slipsCount = S.job.length + S.biz.length + (S.src.lain ? S.other.length : 0);
    const chk = [["Bukti potong yang tampil", `${slipsCount} lembar`], ["Penghasilan neto", rp(R.neto)], ["Status PTKP", R.status], ["PPh terutang", rp(R.tax)], ["Kredit pajak (dipotong pihak lain)", rp(R.credit)]];
    if (R.biz) chk.splice(2, 0, ["Penghasilan usaha", R.biz.method === "nppn" ? `Pakai norma ${pf.format(R.biz.rate)}%` : "Pembukuan"]);
    $("#resCoretax").innerHTML = chk.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("");
    const next = [];
    if (kind === "kb") {
      next.push(["1 · Buat kode billing", "Di SPT Coretax, klik Bayar dan Lapor", `Kode setorannya <b>${KAP_KJS}</b> (PPh Tahunan Orang Pribadi).`, "kap-kjs-per8tahun2026.html", "Cek di KAP &amp; KJS →"]);
      next.push(["2 · Bayar", "Lewat bank, ATM, atau dompet digital", "Punya saldo deposit pajak? Bisa dipakai tanpa setor tunai.", "hotnews/2026/12/coretax-pbk-deposit-non-fifo/#panduan-visual-pbk-deposit", "Panduan Pbk deposit →"]);
      next.push(["3 · Lapor", `Paling lambat ${due}`, "Setelah pembayaran tercatat, SPT dikirim dan bukti penerimaan terbit.", "spt-kurang-bayar.html", "Kenapa kurang bayar? →"]);
    } else if (kind === "lb") {
      next.push(["1 · Periksa ulang", "Cocokkan PTKP, zakat, dan bukti potong", "Lebih bayar yang tidak valid bisa membuat SPT diteliti.", "", ""]);
      next.push(["2 · Pilih perlakuannya", "Dikembalikan atau dikompensasikan", "Di SPT Coretax, pilih apakah kelebihan dikembalikan ke rekening atau dikompensasikan ke tahun berikutnya.", "", ""]);
      next.push(["3 · Lapor", `Paling lambat ${due}`, "SPT lebih bayar tetap dilaporkan seperti biasa.", "", ""]);
    } else if (kind === "nihil") {
      next.push(["1 · Cocokkan", "Periksa bukti potong di Coretax", "Pastikan semua bukti potong sudah tampil.", "", ""]);
      next.push(["2 · Lapor", `Paling lambat ${due}`, "SPT nihil tidak perlu kode billing.", "", ""]);
    }
    if (kind !== "empty") next.push(["Cara lapor", "Klik demi klik di Coretax", "Panduan tombol, jawaban Induk SPT, dan lampiran yang dibuka, mengikuti hasil ini.", `panduan-lapor-spt-coretax.html?hasil=${kind}&ptkp=${encodeURIComponent(R.status)}&tahun=${y}`, "Buka panduan lapor →"]);
    if (S.src.usaha && S.usaha.notified !== "yes") next.push(["Tahun depan", `Mau memakai NPPN untuk ${y + 1}?`, `Beritahukan lewat Coretax paling lambat 31 Maret ${y + 1}. Jika tahun ${y} sudah dianggap pembukuan, NPPN tidak bisa dipakai lagi.`, "nppn.html", "Pelajari NPPN →"]);
    $("#resNext").innerHTML = next.map(([k, h, p, href, link]) => `<div><span class="hs-kicker">${k.toUpperCase()}</span><strong>${h}</strong><p>${p}</p>${href ? `<a href="${href}">${link}</a>` : ""}</div>`).join("");
    const msg = kind === "kb" ? `Perkiraan SPT Tahunan ${y} saya: kurang bayar ${rp(R.diff)} (pajak setahun ${rp(R.tax)}, sudah dipotong ${rp(R.credit)}).` : kind === "lb" ? `Perkiraan SPT Tahunan ${y} saya: lebih bayar ${rp(-R.diff)}.` : `Perkiraan SPT Tahunan ${y} saya: nihil.`;
    $("#resShare").href = "https://wa.me/?text=" + encodeURIComponent(msg + " Hitung di Kabayan: https://dhaniswara86.id/cek-spt-saya.html");
  }

  /* ---------- Sinkronisasi form ---------- */
  function syncForm() {
    $("#hsYear").value = String(S.year);
    $$("[data-year]").forEach(e => { e.textContent = S.year; });
    $$("[data-src]").forEach(b => b.setAttribute("aria-pressed", String(!!S.src[b.dataset.src])));
    const set = (g, v) => $$(`[data-group="${g}"] button`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.val === v)));
    set("marital", S.marital); set("spouse", S.spouse); set("region", S.usaha.region); set("notified", S.usaha.notified);
    $("#hsDeps").value = S.deps;
    $("#spouseField").hidden = S.marital !== "k";
    $("#spouseHint").innerHTML = S.spouse === "one" ? "Penghasilan pasangan dari satu kantor tidak digabung ke SPT Anda; PTKP tetap K." : S.spouse === "sep" ? "Kasus ini perlu menggabungkan penghasilan berdua. Hitungan di sini hanya perkiraan untuk Anda; gunakan <a href=\"cek-spt-saya-lanjutan.html\">mode lanjutan</a>." : "";
    $("#hsKegiatan").value = S.usaha.q;
    $("#hsOmzet").value = S.usaha.omzet ? nf.format(S.usaha.omzet) : "";
    $("#hsBiaya").value = S.usaha.biaya ? nf.format(S.usaha.biaya) : "";
    $("#hsZakat").value = S.zakat ? nf.format(S.zakat) : "";
  }
  function update() { renderSummary(); renderAlerts(); if (S.step === "usaha") renderKlu(); if (S.step === "hasil") renderResult(); save(); }

  function bind() {
    document.addEventListener("click", e => {
      const t = e.target.closest("button, a");
      if (!t) return;
      if (t.dataset.src) { S.src[t.dataset.src] = !S.src[t.dataset.src]; t.setAttribute("aria-pressed", String(S.src[t.dataset.src])); $("#srcError").hidden = true; go(S.step, false); update(); return; }
      const grp = t.parentElement && t.parentElement.dataset.group;
      if (grp && t.dataset.val) {
        if (grp === "marital") S.marital = t.dataset.val;
        if (grp === "spouse") S.spouse = t.dataset.val;
        if (grp === "region") { S.usaha.region = t.dataset.val; }
        if (grp === "notified") S.usaha.notified = t.dataset.val;
        if (grp === "scenario") S.scenario = t.dataset.val;
        syncForm(); renderKlu(); update(); return;
      }
      if (t.dataset.deps) { S.deps = Math.min(3, Math.max(0, S.deps + Number(t.dataset.deps))); syncForm(); update(); return; }
      if (t.dataset.add) { addSlip(t.dataset.add); return; }
      if (t.hasAttribute("data-del")) {
        const card = t.closest(".hs-slip"); const L = listOf(card.dataset.list);
        const i = L.findIndex(s => s.id === card.dataset.id); if (i >= 0) L.splice(i, 1);
        renderSlips(); update(); return;
      }
      if (t.dataset.klu) {
        const x = NPPN.find(d => d.klu === t.dataset.klu);
        S.usaha.klu = x.klu; S.usaha.uraian = x.uraian; S.usaha.rates = { r10: x.r10, rprov: x.rprov, rlain: x.rlain };
        renderKlu(); update(); return;
      }
      if (t.dataset.goto) { go(t.dataset.goto); return; }
    });
    $("#hsNextBtn").addEventListener("click", () => { if (!validate(S.step)) return; if (S.step === "sumber" && window.kabayanTrack) window.kabayanTrack("alat/hitung-spt/mulai", { once: true }); const l = steps(); go(l[l.indexOf(S.step) + 1]); });
    $("#hsPrev").addEventListener("click", () => { const l = steps(); go(l[Math.max(0, l.indexOf(S.step) - 1)]); });
    $("#hsReset").addEventListener("click", () => { if (!confirm("Hapus semua jawaban dan mulai ulang?")) return; S = defaults(); try { localStorage.removeItem(KEY); } catch (_) {} syncForm(); renderSlips(); renderKlu(); go("sumber"); update(); });
    $("#hsYear").addEventListener("change", e => { S.year = Number(e.target.value); syncForm(); update(); });
    $("#resPrint").addEventListener("click", () => window.print());
    $("#hsDeps").addEventListener("input", e => { S.deps = Math.min(3, parse(e.target.value)); update(); });
    $("#hsKegiatan").addEventListener("input", e => { S.usaha.q = e.target.value; loadNppn().then(renderKlu); renderKlu(); save(); });
    const money = (sel, fn) => $(sel).addEventListener("input", e => { fn(parse(e.target.value)); fmtInput(e.target); update(); });
    money("#hsOmzet", v => { S.usaha.omzet = v; });
    money("#hsBiaya", v => { S.usaha.biaya = v; });
    money("#hsZakat", v => { S.zakat = v; });
    document.addEventListener("input", e => {
      const f = e.target.dataset && e.target.dataset.f; if (!f) return;
      const card = e.target.closest(".hs-slip"); const s = listOf(card.dataset.list).find(x => x.id === card.dataset.id);
      if (!s) return;
      if (e.target.hasAttribute("data-money")) { s[f] = parse(e.target.value); fmtInput(e.target); } else s[f] = e.target.value;
      update();
    });
    document.addEventListener("change", e => {
      const f = e.target.dataset && e.target.dataset.f; if (f !== "bizKind" && f !== "status") return;
      const card = e.target.closest(".hs-slip"); const s = listOf(card.dataset.list).find(x => x.id === card.dataset.id);
      if (s) { s[f] = e.target.value; if (f === "bizKind") renderSlips(); update(); }
    });
    $("#hsSumToggle").addEventListener("click", () => {
      const open = $("#hsSummary").classList.toggle("is-open");
      $("#hsSumToggle").setAttribute("aria-expanded", String(open));
    });
  }
  function fmtInput(el) {
    const v = parse(el.value); const end = el.selectionEnd === el.value.length;
    el.value = v ? nf.format(v) : "";
    if (end) el.setSelectionRange(el.value.length, el.value.length);
  }

  /* ---------- Mulai ---------- */
  function init() {
    if (!$("#hitungSpt")) return;
    syncForm(); renderSlips(); bind();
    if (S.src.usaha || S.usaha.q) loadNppn().then(renderKlu);
    renderKlu();
    go(S.step, false); update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
