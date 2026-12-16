/* Cek SPT Saya — Tools Pajak Kabayan (v3)
 * Perkiraan posisi SPT Tahunan PPh Orang Pribadi dan atribusi selisih per bukti potong.
 * Mencakup: beberapa pemberi kerja, honor, PPh 21 DTP, suami-istri (KK/PH/MT),
 * norma penghitungan (NPPN), dan kredit pajak luar negeri (Pasal 24).
 * Semua hitungan berjalan di browser.
 */
(() => {
  "use strict";

  /* ---------- Ketentuan ---------- */
  // PTKP: PMK 101/2016. Tarif: Pasal 17 UU PPh s.t.d.t.d. UU HPP.
  const PTKP_SELF = 54000000, PTKP_K = 4500000, PTKP_I = 54000000, PTKP_DEP = 4500000;
  const BRACKETS = [
    { upTo: 60000000, rate: 0.05 },
    { upTo: 250000000, rate: 0.15 },
    { upTo: 500000000, rate: 0.25 },
    { upTo: 5000000000, rate: 0.30 },
    { upTo: Infinity, rate: 0.35 }
  ];
  const YEARS = [2026, 2025];
  // Matriks PTKP suami-istri (ND-383/PJ.02/2026): [PTKP-KK, PTKP gabungan PH/MT]
  // Kondisi suami: none | nonfinal | final. Kondisi istri: one | multi | final | none.
  const MATRIX = {
    none:     { one: ["K", "K"],  multi: ["K", "K"],   final: [null, null], none: [null, null] },
    nonfinal: { one: ["K", "KI"], multi: ["KI", "KI"], final: ["K", "K"],   none: ["K", "K"] },
    final:    { one: [null, "TK0"], multi: ["TK0", "TK0"], final: [null, null], none: [null, null] }
  };

  const TYPES = {
    a1:  { label: "1721-A1 / A2", badge: "", name: "Pegawai tetap / PNS", amountLabel: "Penghasilan neto", amountHint: "Jumlah penghasilan neto di bukti potong A1/A2.", credit: true, dtp: true, nameLabel: "Nama pemberi kerja", order: 1, employer: true },
    tt:  { label: "Pegawai tidak tetap", badge: "is-amber", name: "Pegawai tidak tetap", amountLabel: "Penghasilan bruto", amountHint: "Jumlah penghasilan bruto di bukti potong.", credit: true, dtp: true, nameLabel: "Nama pemotong", order: 2, employer: true },
    np:  { label: "BP21 bukan pegawai", badge: "is-amber", name: "Honor / fee", amountLabel: "Penghasilan bruto", amountHint: "Honor dihitung bruto, kecuali Anda memakai norma (NPPN).", credit: true, dtp: false, nppn: true, nameLabel: "Nama pemotong / keterangan", order: 3 },
    oth: { label: "Tanpa bukti potong", badge: "is-gray", name: "Usaha / penghasilan lain", amountLabel: "Penghasilan", amountHint: "Neto dari pembukuan, atau bruto bila memakai norma (NPPN).", credit: false, dtp: false, nppn: true, nameLabel: "Keterangan", order: 4 },
    ln:  { label: "Luar negeri", badge: "is-gray", name: "Penghasilan luar negeri", amountLabel: "Penghasilan neto luar negeri", amountHint: "Dalam rupiah, dengan kurs KMK yang berlaku.", credit: false, dtp: false, foreign: true, nameLabel: "Negara / sumber", order: 5 },
    fin: { label: "PPh final", badge: "is-green", name: "PPh final", amountLabel: "Penghasilan bruto", amountHint: "Dicatat saja. Penghasilan yang sudah dikenai PPh final tidak dihitung ulang di SPT.", credit: false, dtp: false, finalTax: true, nameLabel: "Keterangan", order: 9 }
  };
  const OWNER = { s: "Suami", i: "Istri" };

  /* ---------- Util ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = n => "Rp " + Math.round(Math.abs(n)).toLocaleString("id-ID");
  const parse = v => { const d = String(v ?? "").replace(/[^\d]/g, ""); return d ? Number(d) : 0; };
  const parsePct = v => { const n = Number(String(v ?? "").replace(",", ".").replace(/[^\d.]/g, "")); return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0; };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pct = r => String(+(r * 100).toFixed(2)).replace(".", ",") + "%";
  const joinId = a => a.length <= 1 ? (a[0] || "") : a.slice(0, -1).join(", ") + " dan " + a[a.length - 1];
  let uid = 0;

  function ptkpValue(code, deps) {
    const d = Math.min(3, deps) * PTKP_DEP;
    if (code === "TK") return PTKP_SELF + d;
    if (code === "K") return PTKP_SELF + PTKP_K + d;
    if (code === "KI") return PTKP_SELF + PTKP_K + PTKP_I + d;
    if (code === "TK0") return PTKP_SELF;
    return 0;
  }
  function ptkpLabel(code, deps) {
    const d = Math.min(3, deps);
    return { TK: `TK/${d}`, K: `K/${d}`, KI: `K/I/${d}`, TK0: "TK/0" }[code] || "tidak diberikan";
  }
  const pkpOf = (neto, zakat, ptkp) => Math.max(0, Math.floor((neto - zakat - ptkp) / 1000) * 1000);
  function taxOf(pkp) {
    let t = 0, prev = 0;
    for (const b of BRACKETS) { if (pkp > prev) t += (Math.min(pkp, b.upTo) - prev) * b.rate; prev = b.upTo; }
    return Math.round(t);
  }
  function bracketParts(pkp) {
    const parts = []; let prev = 0;
    for (const b of BRACKETS) { if (pkp > prev) { const amt = Math.min(pkp, b.upTo) - prev; parts.push({ rate: b.rate, amt, tax: Math.round(amt * b.rate) }); } prev = b.upTo; }
    return parts;
  }
  function ratesBetween(from, to) {
    const rs = []; let prev = 0;
    for (const b of BRACKETS) { const lo = Math.max(prev, from), hi = Math.min(b.upTo, to); if (hi > lo) rs.push(pct(b.rate)); prev = b.upTo; }
    return rs;
  }
  // Lebih bayar: bagian yang berasal dari DTP tidak dikembalikan/dikompensasikan (Pasal 5 ayat (6) PMK 105/2025).
  function splitLb(diff, dtp) {
    if (diff >= 0) return { total: 0, dtpPart: 0, refundable: 0 };
    const total = -diff, dtpPart = Math.min(total, dtp);
    return { total, dtpPart, refundable: total - dtpPart };
  }

  /* ---------- Profil ---------- */
  const profile = () => {
    const married = $("#marital").value === "k";
    return {
      year: Number($("#taxYear").value),
      married,
      deps: Number($("#deps").value) || 0,
      filing: married ? $("#filing").value : "tk",
      related: married && $("#related").checked
    };
  };
  function syncProfile() {
    const p = profile();
    $("#filingField").hidden = !p.married;
    $("#relatedField").hidden = !(p.married && p.filing === "kk");
    $$(".cs-slip").forEach(el => { const t = $(".cs-owner", el); if (t) t.hidden = !p.married; });
    update();
  }

  /* ---------- Money inputs ---------- */
  function bindMoney(input) {
    input.addEventListener("input", () => {
      const n = parse(input.value);
      const pos = input.value.length - input.selectionStart;
      input.value = n ? n.toLocaleString("id-ID") : "";
      try { const p = Math.max(0, input.value.length - pos); input.setSelectionRange(p, p); } catch (_) {}
      update();
    });
  }

  /* ---------- Bukti potong ---------- */
  const list = $("#slipList");
  const empty = $("#slipEmpty");

  function addSlip(type, data = {}) {
    const T = TYPES[type]; if (!T) return;
    const id = "s" + (++uid);
    const owner = data.owner || "s";
    const el = document.createElement("article");
    el.className = "cs-slip"; el.dataset.type = type; el.dataset.id = id; el.dataset.owner = owner;
    const money = (key, label, hint, val, opt) => `
      <div class="cs-field">
        <label for="${id}-${key}">${esc(label)}${opt ? " <em>(opsional)</em>" : ""}</label>
        <div class="cs-money"><span>Rp</span><input class="cs-input" id="${id}-${key}" data-key="${key}" inputmode="numeric" autocomplete="off" placeholder="0" data-money value="${val ? Number(val).toLocaleString("id-ID") : ""}"></div>
        ${hint ? `<span class="cs-hint">${esc(hint)}</span>` : ""}
      </div>`;
    el.innerHTML = `
      <div class="cs-slip-head">
        <div class="cs-slip-title"><span class="cs-badge ${T.badge}">${esc(T.label)}</span><span>${esc(T.name)}</span></div>
        <div class="cs-slip-tools">
          <div class="cs-owner" role="group" aria-label="Pemilik penghasilan" ${profile().married ? "" : "hidden"}>
            <button type="button" data-owner="s" aria-pressed="${owner === "s"}">Suami</button>
            <button type="button" data-owner="i" aria-pressed="${owner === "i"}">Istri</button>
          </div>
          <button class="cs-remove" type="button" aria-label="Hapus bukti potong ini">Hapus</button>
        </div>
      </div>
      <div class="cs-fields">
        <div class="cs-field" style="flex-basis:100%">
          <label for="${id}-name">${esc(T.nameLabel)}</label>
          <input class="cs-input" id="${id}-name" data-key="name" autocomplete="off" value="${esc(data.name || "")}" placeholder="${type === "a1" ? "Contoh: PT Sinar Abadi (Jan–Jun)" : type === "ln" ? "Contoh: Singapura — gaji" : "Contoh: Honor narasumber"}">
        </div>
        ${money("amount", T.amountLabel, T.amountHint, data.amount)}
        ${T.finalTax ? money("withheld", "PPh final dipotong", "", data.withheld, true) : ""}
        ${T.credit ? money("withheld", "PPh 21 dipotong", T.dtp ? "Tanpa bagian DTP." : "", data.withheld) : ""}
        ${T.dtp ? money("dtp", "PPh 21 DTP", "Pajak yang ditanggung pemerintah, bila tercantum.", data.dtp, true) : ""}
        ${T.foreign ? money("lnTax", "Pajak yang dibayar di luar negeri", "Dikreditkan paling tinggi sebesar batas Pasal 24.", data.lnTax) : ""}
        ${T.nppn ? `
        <div class="cs-nppn">
          <label class="cs-check" style="margin:0"><input type="checkbox" data-key="nppn" ${data.nppn ? "checked" : ""}> Dihitung dengan norma penghitungan penghasilan neto (NPPN)</label>
          <div class="cs-fields" ${data.nppn ? "" : "hidden"} data-nppn-fields>
            <div class="cs-field" style="flex:0 1 180px">
              <label for="${id}-norma">Persentase norma</label>
              <div class="cs-money"><span>%</span><input class="cs-input" id="${id}-norma" data-key="norma" inputmode="decimal" autocomplete="off" placeholder="50" value="${data.norma ?? ""}"></div>
            </div>
            <p class="cs-hint" style="flex:1 1 240px;margin:0;align-self:center">Isi angka bruto di atas. Norma bergantung pada jenis kegiatan dan kota, dan hanya boleh dipakai bila bruto setahun di bawah Rp4,8 miliar dan sudah diberitahukan ke DJP. Cari persentasenya di <a href="cek-norma-nppn.html" target="_blank" rel="noopener">Cek Norma NPPN ↗</a> atau baca <a href="nppn.html">panduan NPPN</a>.</p>
          </div>
        </div>` : ""}
      </div>
      ${T.finalTax ? '<p class="cs-note">Tidak ikut dihitung: PPh final sudah selesai saat dipotong.</p>' : ""}`;
    list.appendChild(el);
    $$("[data-money]", el).forEach(bindMoney);
    $$('input:not([data-money]):not([type="checkbox"])', el).forEach(i => i.addEventListener("input", update));
    const nppn = $('[data-key="nppn"]', el);
    if (nppn) nppn.addEventListener("change", () => { $("[data-nppn-fields]", el).hidden = !nppn.checked; update(); });
    $$(".cs-owner button", el).forEach(b => b.addEventListener("click", () => {
      el.dataset.owner = b.dataset.owner;
      $$(".cs-owner button", el).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      update();
    }));
    $(".cs-remove", el).addEventListener("click", () => { el.remove(); update(); });
    update();
    return el;
  }

  function readSlips(married) {
    return $$(".cs-slip", list).map((el, idx) => {
      const type = el.dataset.type, T = TYPES[type];
      const inp = k => $(`[data-key="${k}"]`, el);
      const num = k => { const i = inp(k); return i ? parse(i.value) : 0; };
      const nppnOn = !!(T.nppn && inp("nppn")?.checked);
      const norma = nppnOn ? parsePct(inp("norma")?.value) : 0;
      const bruto = num("amount");
      const neto = nppnOn ? Math.round(bruto * norma / 100) : bruto;
      return {
        idx, type, T, owner: married ? (el.dataset.owner || "s") : "s",
        name: inp("name")?.value.trim() || T.name,
        amount: bruto, neto, nppn: nppnOn, norma,
        withheld: T.credit ? num("withheld") : 0,
        dtp: T.dtp ? num("dtp") : 0,
        lnTax: T.foreign ? num("lnTax") : 0
      };
    });
  }

  /* ---------- Hitung ---------- */
  function conditions(slips) {
    const nf = o => slips.filter(s => s.owner === o && !s.T.finalTax && s.neto > 0);
    const fin = o => slips.some(s => s.owner === o && s.T.finalTax && s.amount > 0);
    const s = nf("s"), i = nf("i");
    const husband = s.length ? "nonfinal" : fin("s") ? "final" : "none";
    let wife;
    if (i.length) {
      const employers = i.filter(x => x.T.employer);
      wife = (employers.length === 1 && i.length === 1) ? "one" : "multi";
    } else wife = fin("i") ? "final" : "none";
    return { husband, wife };
  }

  function compute() {
    const P = profile();
    const slips = readSlips(P.married);
    const nonFinal = slips.filter(s => !s.T.finalTax);
    let mode = P.married ? (P.filing === "kk" ? "kk" : "ph") : "tk";
    let code, cond = null, excluded = [], included = nonFinal;
    if (mode === "tk") code = "TK";
    else {
      cond = conditions(slips);
      const wifeCond = (cond.wife === "one" && P.related) ? "multi" : cond.wife;
      const row = MATRIX[cond.husband][wifeCond];
      if (mode === "kk") {
        code = row[0];
        if (cond.husband !== "none" && wifeCond === "one") {
          excluded = nonFinal.filter(s => s.owner === "i");
          included = nonFinal.filter(s => s.owner !== "i");
        }
      } else code = row[1];
    }
    const ptkp = ptkpValue(code, P.deps);
    const netoTotal = included.reduce((a, s) => a + s.neto, 0);
    const zakat = Math.min(parse($("#zakat").value), netoTotal);
    const pkp = pkpOf(netoTotal, zakat, ptkp);
    const tax = taxOf(pkp);

    // Kredit pajak luar negeri (Pasal 24): min(pajak LN, PLN/PKP × PPh terutang, PPh terutang), per sumber.
    included.forEach(s => {
      if (!s.T.foreign) return;
      const limit = pkp > 0 ? Math.min(tax, Math.round(s.neto / pkp * tax)) : 0;
      s.lnLimit = limit; s.lnCredit = Math.min(s.lnTax, limit);
    });
    included.forEach(s => { s.credit = s.withheld + s.dtp + (s.lnCredit || 0); });
    const credit = included.reduce((a, s) => a + s.credit, 0);
    const dtp = included.reduce((a, s) => a + s.dtp, 0);
    const withheld = included.reduce((a, s) => a + s.withheld, 0);
    const lnCredit = included.reduce((a, s) => a + (s.lnCredit || 0), 0);
    const diff = tax - credit;

    // PH/MT: pajak gabungan dibagi menurut porsi penghasilan neto (Pasal 8 ayat (3) UU PPh).
    let persons = null;
    if (mode === "ph") {
      const by = o => included.filter(s => s.owner === o);
      const netoS = by("s").reduce((a, s) => a + s.neto, 0), netoI = by("i").reduce((a, s) => a + s.neto, 0);
      const shareS = netoTotal > 0 ? Math.round(tax * netoS / netoTotal) : 0;
      persons = ["s", "i"].map(o => {
        const neto = o === "s" ? netoS : netoI;
        const share = o === "s" ? shareS : tax - shareS;
        const cr = by(o).reduce((a, s) => a + s.credit, 0);
        const d = by(o).reduce((a, s) => a + s.dtp, 0);
        return { owner: o, neto, ratio: netoTotal > 0 ? neto / netoTotal : 0, share, credit: cr, dtp: d, diff: share - cr, lb: splitLb(share - cr, d) };
      });
    }

    // Atribusi: tambah satu per satu (pegawai tetap suami → istri → tidak tetap → honor → lain → luar negeri).
    const ordered = included.slice().sort((a, b) => (a.T.order * 10 + (a.owner === "i" ? 1 : 0)) - (b.T.order * 10 + (b.owner === "i" ? 1 : 0)) || a.idx - b.idx);
    const stagedPtkp = code === "KI";
    let cum = 0, prevTax = 0, prevPkp = 0, prevEmp = null, wifeIn = false;
    const rows = ordered.map(s => {
      cum += s.neto;
      if (s.owner === "i") wifeIn = true;
      const stepPtkp = stagedPtkp && !wifeIn ? ptkpValue("K", P.deps) : ptkp;
      const p = pkpOf(cum, Math.min(zakat, cum), stepPtkp);
      const t = taxOf(p);
      const r = { ...s, inc: t - prevTax, sel: (t - prevTax) - s.credit, rates: ratesBetween(prevPkp, p), prevEmp };
      if (s.T.employer && !prevEmp) prevEmp = { name: s.name, owner: s.owner };
      prevTax = t; prevPkp = p;
      return r;
    });
    // Selaraskan pembulatan supaya jumlah baris = total.
    if (rows.length) { const gap = tax - rows.reduce((a, r) => a + r.inc, 0); rows[rows.length - 1].inc += gap; rows[rows.length - 1].sel += gap; }

    return { P, mode, cond, code, ptkp, ptkpText: ptkpLabel(code, P.deps), slips, nonFinal, included, excluded, netoTotal, zakat, pkp, tax, withheld, dtp, lnCredit, credit, diff, lb: splitLb(diff, dtp), persons, rows };
  }

  function explain(r, c) {
    const rateTxt = r.rates.length ? `kena tarif ${joinId(r.rates)}` : "tidak menambah pajak";
    const who = c.mode === "tk" ? "" : ` ${OWNER[r.owner].toLowerCase()}`;
    const notes = [];
    if (Math.abs(r.sel) < 1000) return { cls: "ok", text: "" };
    if (r.sel > 0) {
      if (r.T.employer && r.prevEmp && r.prevEmp.owner !== r.owner && c.mode !== "tk") {
        notes.push(`<b>Penghasilan${who} digabung dengan penghasilan ${OWNER[r.prevEmp.owner].toLowerCase()}.</b> Pemotong menghitung seolah-olah penghasilan ini berdiri sendiri, dengan PTKP dan tarif lapisan bawah. Setelah digabung, penghasilan ini ${rateTxt}.`);
      } else if (r.T.employer && r.prevEmp) {
        notes.push(`<b>PTKP sudah terpakai di ${esc(r.prevEmp.name)}.</b> Pemotong ini menghitung seolah-olah penghasilannya satu-satunya, sehingga PTKP dan tarif lapisan bawah dipakai lagi. Di SPT, PTKP hanya dipakai sekali dan penghasilan ini ${rateTxt}.`);
      } else if (r.T.employer) {
        notes.push("<b>Hitungan pemotong berbeda dengan isian Anda.</b> Biasanya karena status PTKP di kantor berbeda dengan status per 1 Januari. Cek status PTKP yang tercantum di bukti potong.");
      } else if (r.type === "np") {
        notes.push(`<b>Dipotong dengan tarif lebih rendah.</b> Pemotongan dihitung per pembayaran tanpa melihat penghasilan lain. Di SPT, penghasilan ini ditambahkan ke penghasilan lain dan ${rateTxt}.`);
      } else if (r.type === "oth") {
        notes.push(`<b>Belum ada pajak yang dipotong.</b> Di SPT, penghasilan ini ${rateTxt}.`);
      } else if (r.type === "ln") {
        notes.push(r.lnTax > r.lnCredit
          ? `<b>Pajak luar negeri lebih tinggi daripada batas kredit.</b> Yang bisa dikreditkan paling tinggi ${fmt(r.lnLimit)}; selebihnya tidak dapat dikreditkan.`
          : `<b>Pajak luar negeri lebih rendah daripada pajak Indonesia.</b> Selisihnya dibayar di SPT.`);
      }
      if (r.dtp > 0) notes.push(`<span class="cs-why is-green" style="display:block;margin-top:8px"><b>Soal DTP:</b> DTP hanya menanggung pajak yang dihitung pemotong ini. Tambahan pajak setelah digabung di SPT tidak ditanggung pemerintah.</span>`);
      return { cls: "plus", text: notes.join("") };
    }
    if (r.T.employer) notes.push("<b>Pajak yang dipotong lebih besar daripada pajak atas penghasilan ini.</b> Bisa terjadi bila Anda berhenti bekerja dan kelebihan potongan belum dikembalikan kantor, atau status PTKP di kantor lebih kecil.");
    else notes.push("<b>Pajak yang dipotong lebih besar</b> daripada tambahan pajaknya di SPT.");
    if (r.dtp > 0) notes.push(`<span class="cs-why is-green" style="display:block;margin-top:8px"><b>Soal DTP:</b> kelebihan yang berasal dari DTP tidak dikembalikan dan tidak dapat dikompensasikan.</span>`);
    return { cls: "min", text: notes.join("") };
  }

  /* ---------- Ringkasan langsung ---------- */
  const kindOf = d => d > 0 ? "kb" : d < 0 ? "lb" : "nihil";
  const kindLabel = k => ({ kb: "Kurang bayar", lb: "Lebih bayar", nihil: "Nihil" })[k];
  function update() {
    empty.hidden = $$(".cs-slip", list).length > 0;
    const c = compute();
    $("#liveCount").textContent = c.slips.length;
    $("#liveTax").textContent = fmt(c.tax);
    $("#liveCredit").textContent = fmt(c.credit);
    if (!c.nonFinal.length) { $("#liveLabel").textContent = "Belum ada data"; $("#liveValue").textContent = "Rp 0"; }
    else if (c.mode === "ph") {
      $("#liveLabel").textContent = "Gabungan suami-istri · " + kindLabel(kindOf(c.diff)).toLowerCase();
      $("#liveValue").textContent = fmt(c.diff);
    } else {
      $("#liveLabel").textContent = kindLabel(kindOf(c.diff));
      $("#liveValue").textContent = fmt(c.diff);
    }
    if (!$("#result").hidden) renderResult(false);
  }

  /* ---------- Hasil ---------- */
  function renderResult(scroll) {
    const c = compute();
    const err = $("#calcError");
    if (!c.nonFinal.length || c.nonFinal.every(s => s.neto <= 0)) {
      err.textContent = "Masukkan minimal satu bukti potong atau penghasilan yang dihitung di SPT, dengan nilai penghasilan lebih dari nol.";
      err.hidden = false; $("#result").hidden = true; return;
    }
    err.hidden = true;
    const due = `31 Maret ${c.P.year + 1}`;
    const kind = kindOf(c.diff);
    const pill = { kb: '<span class="cs-pill">KURANG BAYAR</span>', lb: '<span class="cs-pill is-blue">LEBIH BAYAR</span>', nihil: '<span class="cs-pill is-green">NIHIL</span>' }[kind];
    const hasDtp = c.dtp > 0;
    const modeText = { tk: `(${c.P.deps ? "TK/" + Math.min(3, c.P.deps) : "TK/0"})`, kk: `(kepala keluarga, PTKP ${c.ptkpText})`, ph: `(${c.P.filing === "mt" ? "MT" : "PH"}, PTKP gabungan ${c.ptkpText})` }[c.mode];
    let lead;
    if (c.mode === "ph") lead = `Perkiraan pajak gabungan suami-istri tahun ${c.P.year} ${modeText}. Masing-masing menyampaikan SPT sendiri dengan porsi pajak sesuai perbandingan penghasilan neto; rinciannya di bawah.`;
    else lead = {
      kb: `Perkiraan SPT Tahunan ${c.P.year} ${modeText}. Selisih ini biasanya bukan karena pemotong salah memotong${hasDtp ? ", dan DTP tidak menanggung semuanya" : ""}. Lihat penyebabnya di bawah.`,
      lb: `Perkiraan SPT Tahunan ${c.P.year} ${modeText}. Pajak yang sudah dibayar lebih besar daripada pajak setahun.`,
      nihil: `Perkiraan SPT Tahunan ${c.P.year} ${modeText}. Pajak yang sudah dibayar sama dengan pajak setahun.`
    }[kind];

    const ownerTag = s => c.mode === "tk" ? "" : `<span class="cs-owner-tag ${s.owner === "i" ? "is-i" : ""}">${OWNER[s.owner]}</span>`;
    const amtTxt = s => s.nppn ? `bruto ${fmt(s.amount)} × norma ${String(s.norma).replace(".", ",")}% = neto ${fmt(s.neto)}` : `${s.T.amountLabel.toLowerCase()} ${fmt(s.amount)}`;
    const rowsHtml = c.rows.map(r => {
      const ex = explain(r, c);
      const selTxt = ex.cls === "ok" ? '<span class="cs-diff-ok">Sesuai</span>' : ex.cls === "plus" ? `<span class="cs-diff-plus">${fmt(r.sel)}</span>` : `<span class="cs-diff-min">− ${fmt(r.sel)}</span>`;
      const dtpBadge = r.dtp > 0 ? ' <span class="cs-badge is-green">DTP</span>' : "";
      const credTxt = r.T.foreign ? `${fmt(r.lnCredit)}<span class="dtp" style="color:var(--cs-muted)">kredit LN dari ${fmt(r.lnTax)}</span>`
        : (r.T.credit ? fmt(r.withheld) : "Rp 0") + (r.dtp > 0 ? `<span class="dtp">+ DTP ${fmt(r.dtp)}</span>` : "");
      return `<tr class="${ex.cls === "ok" ? "" : "is-hl"}">
        <td><strong>${esc(r.name)}</strong>${ownerTag(r)}${dtpBadge}<span class="sub">${esc(r.T.label)} · ${amtTxt(r)}</span>${ex.text ? `<div class="cs-why">${ex.text}</div>` : ""}</td>
        <td class="num" data-label="Sudah dibayar">${credTxt}</td>
        <td class="num" data-label="Pajak sebenarnya">${fmt(r.inc)}</td>
        <td class="num" data-label="Selisih">${selTxt}</td></tr>`;
    }).join("") + c.excluded.map(s => `<tr class="is-out">
        <td><strong>${esc(s.name)}</strong>${ownerTag(s)}<span class="sub">${esc(s.T.label)} · ${amtTxt(s)}</span><div class="cs-why" style="color:var(--cs-muted)"><b>Tidak digabung.</b> Istri hanya bekerja pada satu pemberi kerja dan sudah dipotong PPh 21, sehingga penghasilannya tidak digabung dengan suami (Pasal 8 ayat (1) UU PPh). PPh 21 yang dipotong juga tidak dikreditkan di SPT suami.</div></td>
        <td class="num" data-label="Sudah dibayar">—</td><td class="num" data-label="Pajak sebenarnya">—</td><td class="num" data-label="Selisih">—</td></tr>`).join("");

    const finals = c.slips.filter(s => s.T.finalTax);
    const lines = [
      ...c.included.map(s => `<div><span class="muted">${esc(s.name)}${c.mode === "tk" ? "" : " (" + OWNER[s.owner].toLowerCase() + ")"}</span><span>${fmt(s.neto)}</span></div>`),
      `<div class="sep"><strong>Jumlah penghasilan neto${c.mode === "ph" ? " gabungan" : ""}</strong><strong>${fmt(c.netoTotal)}</strong></div>`,
      c.zakat ? `<div><span class="muted">Zakat/sumbangan keagamaan wajib</span><span>− ${fmt(c.zakat)}</span></div>` : "",
      `<div><span class="muted">PTKP ${esc(c.ptkpText)}</span><span>− ${fmt(c.ptkp)}</span></div>`,
      `<div class="sep"><strong>Penghasilan kena pajak</strong><strong>${fmt(c.pkp)}</strong></div>`,
      ...bracketParts(c.pkp).map(p => `<div><span class="muted">${pct(p.rate)} × ${fmt(p.amt)}</span><span>${fmt(p.tax)}</span></div>`),
      `<div><strong>PPh terutang${c.mode === "ph" ? " gabungan" : " setahun"}</strong><strong>${fmt(c.tax)}</strong></div>`,
      c.withheld ? `<div><span class="muted">PPh dipotong</span><span>− ${fmt(c.withheld)}</span></div>` : "",
      c.dtp ? `<div><span class="muted">PPh 21 DTP</span><span>− ${fmt(c.dtp)}</span></div>` : "",
      c.lnCredit ? `<div><span class="muted">Kredit pajak luar negeri (Pasal 24)</span><span>− ${fmt(c.lnCredit)}</span></div>` : "",
      `<div class="total"><strong>${c.mode === "ph" ? "Gabungan: " : ""}${kindLabel(kind)}</strong><strong style="color:${kind === "kb" ? "var(--cs-red)" : "var(--cs-green)"}">${fmt(c.diff)}</strong></div>`,
      c.lb.dtpPart ? `<div><span class="muted">Bagian lebih bayar dari DTP (tidak dikembalikan)</span><span>${fmt(c.lb.dtpPart)}</span></div>` : "",
      c.excluded.length ? `<div style="font-size:13px;color:var(--cs-muted)"><span>Penghasilan istri dari satu pemberi kerja tidak digabung.</span><span></span></div>` : "",
      finals.length ? `<div style="font-size:13px;color:var(--cs-muted)"><span>Penghasilan PPh final (${finals.length}) tidak ikut dihitung.</span><span></span></div>` : ""
    ].join("");

    let personsHtml = "";
    if (c.mode === "ph") {
      personsHtml = `<div class="cs-persons">${c.persons.map(p => {
        const k = kindOf(p.diff);
        return `<div class="cs-person">
          <h3>SPT ${OWNER[p.owner]}</h3>
          <p style="margin:0;font-size:14px;color:var(--cs-muted)">Porsi penghasilan neto ${pct(p.ratio)}</p>
          <p class="big is-${k}">${kindLabel(k)} ${k === "nihil" ? "" : fmt(p.diff)}</p>
          <div class="cs-lines">
            <div><span class="muted">PPh terutang (porsi ${pct(p.ratio)} × ${fmt(c.tax)})</span><span>${fmt(p.share)}</span></div>
            <div><span class="muted">Sudah dibayar${p.dtp ? " (termasuk DTP)" : ""}</span><span>− ${fmt(p.credit)}</span></div>
            ${p.lb.dtpPart ? `<div><span class="muted">Bagian dari DTP, tidak dikembalikan</span><span>${fmt(p.lb.dtpPart)}</span></div><div><span class="muted">Lebih bayar yang dapat diminta</span><span>${fmt(p.lb.refundable)}</span></div>` : ""}
          </div>
        </div>`;
      }).join("")}</div>`;
    }

    const kbActions = (amt, who) => [
      `${who ? `<b>${who}:</b> b` : "B"}uat kode billing <b>411125-200</b> (PPh Pasal 29 orang pribadi) sebesar <b>${fmt(amt)}</b> dan bayar sebelum <b>${due}</b>.`
    ];
    let actions = [];
    if (c.mode === "ph") {
      c.persons.forEach(p => { if (p.diff > 0) actions.push(...kbActions(p.diff, OWNER[p.owner])); });
      actions.push(`Suami dan istri masing-masing menyampaikan SPT Tahunan sebelum <b>${due}</b>, dan mengisi lampiran penghitungan PPh terutang suami/istri dengan penghasilan neto keduanya.`);
      c.persons.forEach(p => { if (p.diff < 0) actions.push(`<b>${OWNER[p.owner]}:</b> lebih bayar ${fmt(p.diff)}${p.lb.dtpPart ? `, yang dapat diminta kembali atau dikompensasikan hanya ${fmt(p.lb.refundable)}` : ""}.`); });
      actions.push("Jangan hapus bukti potong supaya SPT nihil. DJP tetap menyimpan datanya.");
    } else if (kind === "kb") {
      actions = [...kbActions(c.diff), `Laporkan SPT Tahunan di Coretax sebelum <b>${due}</b> dengan <b>semua</b> bukti potong di atas.`, "Jangan hapus bukti potong supaya SPT nihil. DJP tetap menyimpan datanya."];
    } else if (kind === "lb") {
      actions = [
        `Laporkan SPT Tahunan di Coretax sebelum <b>${due}</b> dengan semua bukti potong.`,
        c.lb.dtpPart
          ? (c.lb.refundable ? `Lebih bayar yang dapat diminta kembali atau dikompensasikan hanya <b>${fmt(c.lb.refundable)}</b>. Bagian <b>${fmt(c.lb.dtpPart)}</b> berasal dari PPh 21 DTP dan tidak dapat dikembalikan maupun dikompensasikan.` : `Seluruh lebih bayar (<b>${fmt(c.lb.dtpPart)}</b>) berasal dari PPh 21 DTP, sehingga tidak dapat dikembalikan maupun dikompensasikan.`)
          : "Pilih apakah kelebihan pajak diminta dikembalikan atau dikompensasikan ke tahun berikutnya. Permohonan pengembalian akan diteliti DJP lebih dulu.",
        "Bila Anda berhenti bekerja di tengah tahun, tanyakan dulu ke kantor lama apakah kelebihan potongan sudah dikembalikan. Kelebihan potong PPh 21 pada masa pajak terakhir dikembalikan oleh pemberi kerja, bukan lewat SPT Tahunan."
      ];
    } else {
      actions = [`Laporkan SPT Tahunan di Coretax sebelum <b>${due}</b>.`, "Pastikan semua bukti potong sudah masuk, termasuk dari kantor lama dan honor."];
    }

    const tips = [];
    if (kind === "kb" && c.rows.some(r => r.T.employer && r.prevEmp && r.prevEmp.owner === r.owner)) tips.push("<b>Supaya tahun depan tidak kaget:</b> saat pindah kerja, serahkan bukti potong kantor lama ke kantor baru, atau sisihkan dana untuk kekurangan pajak di SPT.");
    if (c.mode !== "tk" && c.cond?.wife === "one" && c.mode === "ph") tips.push('<b>Bandingkan dengan KK.</b> Kalau istri hanya bekerja pada satu pemberi kerja, pada status KK penghasilannya tidak digabung. Ubah pilihan di atas untuk membandingkan. Pindah status tetap mengikuti ketentuan dan prosedur di DJP.');
    if (c.included.some(s => s.nppn)) tips.push("<b>Norma (NPPN):</b> pastikan pemberitahuan penggunaan norma sudah disampaikan dan bruto setahun di bawah Rp4,8 miliar. Kalau tidak, penghasilan neto dihitung dari pembukuan.");
    if (c.included.some(s => s.T.foreign)) tips.push("<b>Penghasilan luar negeri:</b> kredit pajak luar negeri dihitung per negara dan memerlukan bukti pembayaran pajak di luar negeri. Bila ada P3B, hak pemajakan dan tarifnya bisa berbeda.");

    const intinya = (kind === "kb" || (c.mode === "ph" && c.persons.some(p => p.diff > 0)))
      ? `<div class="cs-callout"><b>Intinya:</b> setiap pemotong menghitung dengan benar, tetapi tidak ada yang tahu penghasilan Anda${c.mode === "tk" ? "" : " dan pasangan"} dari tempat lain. SPT Tahunan menggabungkan semuanya, sehingga kekurangannya baru terlihat di sini.${hasDtp ? " DTP tetap dihitung sebagai pajak yang sudah dibayar, tetapi hanya sebesar yang tercantum di bukti potong." : ""}</div>` : "";

    const keyMetric = c.lb.dtpPart && c.mode !== "ph"
      ? `<div class="cs-metric is-key"><span>Lebih bayar yang dapat diminta</span><strong>${fmt(c.lb.refundable)}</strong></div>`
      : `<div class="cs-metric is-key"><span>${c.mode === "ph" ? "Gabungan: " : ""}${kindLabel(kind)}</span><strong>${fmt(c.diff)}</strong></div>`;

    $("#result").innerHTML = `
      <div class="cs-hero">
        ${pill}
        <h2>${fmt(c.diff)}</h2>
        <p>${lead}</p>
        <div class="cs-metrics">
          <div class="cs-metric"><span>PPh terutang${c.mode === "ph" ? " gabungan" : " setahun"}</span><strong>${fmt(c.tax)}</strong></div>
          <div class="cs-metric"><span>Sudah dibayar${hasDtp ? " (termasuk DTP)" : ""}</span><strong>${fmt(c.credit)}</strong></div>
          ${keyMetric}
        </div>
      </div>
      ${personsHtml}
      <div class="cs-card">
        <p class="cs-step">PENYEBAB</p>
        <h2 style="font-size:28px">${kind === "kb" ? "Kenapa kurang bayar?" : kind === "lb" ? "Kenapa lebih bayar?" : "Rincian per bukti potong"}</h2>
        <p class="cs-sub">Bukti potong dijumlahkan satu per satu, dimulai dari pegawai tetap${c.mode === "tk" ? "" : " suami lalu istri"}. Kolom terakhir menunjukkan selisih antara pajak yang sudah dibayar dan tambahan pajak dari masing-masing sumber.</p>
        <div class="cs-table-wrap"><table class="cs-table">
          <thead><tr><th>SUMBER</th><th class="num">SUDAH DIBAYAR</th><th class="num">PAJAK SEBENARNYA</th><th class="num">SELISIH</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
          <tfoot><tr><td>Total</td><td class="num" data-label="Sudah dibayar">${fmt(c.credit)}</td><td class="num" data-label="Pajak sebenarnya">${fmt(c.tax)}</td><td class="num" data-label="Selisih">${kind === "lb" ? "− " : ""}${fmt(c.diff)}</td></tr></tfoot>
        </table></div>
        ${intinya}
      </div>
      <div class="cs-two">
        <div class="cs-card"><h2 style="font-size:22px;margin-bottom:16px">Hitungan lengkap</h2><div class="cs-lines">${lines}</div></div>
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="cs-card"><h2 style="font-size:22px;margin-bottom:16px">Yang perlu ${c.mode === "ph" ? "dilakukan" : "Anda lakukan"}</h2><ol class="cs-actions">${actions.map(a => `<li>${a}</li>`).join("")}</ol></div>
          ${tips.map(t => `<div class="cs-tip is-amber"><p>${t}</p></div>`).join("")}
          <div class="cs-row-actions cs-no-print" style="justify-content:flex-start">
            <a class="cs-btn is-small" href="spt-kurang-bayar.html">Baca: Kenapa SPT Saya Kurang Bayar?</a>
            <button class="cs-btn is-ghost is-small" type="button" id="printResult">Cetak hasil</button>
            <button class="cs-btn is-ghost is-small" type="button" id="editInput">Ubah data</button>
          </div>
        </div>
      </div>
      <p style="margin:0;font-size:13px;color:var(--cs-muted)">Perkiraan ini memakai PTKP, tarif Pasal 17, dan matriks PTKP suami-istri yang berlaku untuk tahun pajak ${c.P.year}. Belum mencakup status hidup berpisah (HB), warisan belum terbagi, kompensasi kerugian, dan angsuran PPh Pasal 25 yang sudah dibayar. Hasil resmi tetap mengikuti Coretax.</p>`;
    $("#result").hidden = false;
    $("#printResult").addEventListener("click", () => window.print());
    $("#editInput").addEventListener("click", () => $("#panelCalc").scrollIntoView({ behavior: "smooth" }));
    if (scroll) { $("#result").scrollIntoView({ behavior: "smooth", block: "start" }); $("#result").focus({ preventScroll: true }); }
  }

  /* ---------- Cek Cepat ---------- */
  const QUESTIONS = [
    { id: "multi", text: "Apakah Anda menerima gaji dari lebih dari satu pemberi kerja dalam setahun (pindah kerja atau rangkap)?" },
    { id: "honor", text: "Apakah Anda menerima honor, fee, atau imbalan di luar gaji (narasumber, panitia, konsultan)?" },
    { id: "ptkp", text: "Apakah status PTKP di kantor berbeda dengan kondisi Anda (menikah, tanggungan bertambah, istri bekerja)?" },
    { id: "other", text: "Apakah Anda punya penghasilan lain yang tidak dipotong pajak (usaha, sewa, freelance, luar negeri)?" },
    { id: "spouse", text: "Apakah Anda istri yang NPWP-nya digabung suami, atau suami yang istrinya juga bekerja?" },
    { id: "dtp", text: "Apakah sebagian pajak gaji Anda ditanggung pemerintah (tertulis DTP di bukti potong)?" }
  ];
  const answers = {};
  function renderQuick() {
    $("#quickList").innerHTML = QUESTIONS.map((q, i) => `
      <fieldset class="cs-q">
        <legend><b>${i + 1}.</b> ${esc(q.text)}</legend>
        <div class="cs-yn">
          <button type="button" data-q="${q.id}" data-v="yes" aria-pressed="false">Ya</button>
          <button type="button" data-q="${q.id}" data-v="no" aria-pressed="false">Tidak</button>
        </div>
      </fieldset>`).join("");
    $$("#quickList [data-q]").forEach(b => b.addEventListener("click", () => {
      answers[b.dataset.q] = b.dataset.v;
      $$(`#quickList [data-q="${b.dataset.q}"]`).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      quickVerdict();
    }));
  }
  function quickVerdict() {
    const n = Object.keys(answers).length;
    const y = k => answers[k] === "yes";
    const causes = [];
    if (y("multi")) causes.push("<b>Lebih dari satu pemberi kerja.</b> PTKP dan tarif lapisan bawah dipakai lebih dari sekali.");
    if (y("honor")) causes.push("<b>Honor di luar gaji.</b> Dipotong dengan tarif lebih rendah daripada tarif di SPT.");
    if (y("other")) causes.push("<b>Penghasilan tanpa pemotongan.</b> Pajaknya baru dihitung di SPT.");
    if (y("ptkp")) causes.push("<b>Status PTKP berbeda.</b> Bisa membuat kurang bayar atau lebih bayar.");
    if (y("spouse")) causes.push("<b>Penghasilan suami-istri.</b> Bila digabung, tarifnya bisa naik. Jalur 2 bisa menghitung KK maupun PH/MT.");
    if (y("dtp") && (y("multi") || y("honor") || y("other") || y("spouse"))) causes.push("<b>Ada DTP.</b> DTP hanya menanggung pajak versi kantor, bukan tambahan pajak di SPT.");
    let verdict;
    if (!n) verdict = "Jawab pertanyaannya dulu";
    else if (y("multi") || y("honor") || y("other") || y("spouse")) verdict = "Kemungkinan besar kurang bayar";
    else if (y("ptkp")) verdict = "Bisa kurang bayar atau lebih bayar";
    else if (n < QUESTIONS.length) verdict = "Sejauh ini, kemungkinan nihil";
    else verdict = "Kemungkinan nihil";
    $("#quickVerdict").textContent = verdict;
    $("#quickCauseLabel").hidden = !causes.length;
    $("#quickCauses").innerHTML = causes.map(c => `<div class="cs-cause">${c}</div>`).join("");
  }

  /* ---------- Mode ---------- */
  function setMode(m) {
    $$(".cs-mode").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    $("#panelQuick").hidden = m !== "quick";
    $("#panelCalc").hidden = m !== "calc";
    if (m === "quick") $("#result").hidden = true;
  }

  /* ---------- Contoh ---------- */
  function loadSample(kind) {
    $$(".cs-slip", list).forEach(el => el.remove());
    $("#taxYear").value = "2026"; $("#zakat").value = ""; $("#related").checked = false;
    if (kind === "ph") {
      $("#marital").value = "k"; $("#deps").value = "1"; $("#filing").value = "ph";
      syncProfile();
      addSlip("a1", { owner: "s", name: "PT Nusantara Logistik", amount: 150000000, withheld: 7050000 });
      addSlip("a1", { owner: "i", name: "RS Sehat Sentosa", amount: 100000000, withheld: 2300000 });
      addSlip("np", { owner: "i", name: "Honor pembicara seminar", amount: 10000000, withheld: 250000 });
    } else {
      $("#marital").value = "tk"; $("#deps").value = "0";
      syncProfile();
      addSlip("a1", { name: "PT Sinar Abadi (Jan–Jun)", amount: 51300000, withheld: 0 });
      addSlip("a1", { name: "PT Garmen Jaya (Jul–Des)", amount: 57000000, withheld: 0, dtp: 150000 });
      addSlip("np", { name: "Honor narasumber Dinas Pendidikan", amount: 6000000, withheld: 150000 });
    }
    update();
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    $("#taxYear").innerHTML = YEARS.map(y => `<option value="${y}">${y}</option>`).join("");
    ["#taxYear", "#marital", "#deps", "#filing"].forEach(s => $(s).addEventListener("change", syncProfile));
    $("#related").addEventListener("change", update);
    bindMoney($("#zakat"));
    $$("[data-add]").forEach(b => b.addEventListener("click", () => { const el = addSlip(b.dataset.add); $('input[data-key="name"]', el)?.focus(); }));
    $$(".cs-mode").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
    $("#quickToCalc").addEventListener("click", () => { setMode("calc"); $("#panelCalc").scrollIntoView({ behavior: "smooth" }); });
    $("#showResult").addEventListener("click", () => renderResult(true));
    $$("[data-sample]").forEach(b => b.addEventListener("click", () => loadSample(b.dataset.sample)));
    renderQuick();
    syncProfile();
    addSlip("a1");
    update();
  });

  window.__cekSpt = { taxOf, pkpOf, ptkpValue, compute, splitLb, MATRIX, addSlip, syncProfile, renderResult };
})();
