/*
 * Kalkulator P3B — Kabayan
 * Membandingkan PPh Pasal 26 tarif UU PPh (20%) dengan tarif P3B.
 * Data tarif: assets/js/p3b-data.js
 */
(function () {
  "use strict";

  var DATA = (window.P3B_DATA || []).slice().sort(function (a, b) { return a.n.localeCompare(b.n, "id"); });
  var SRC = window.P3B_SOURCE || {};
  var DOMESTIC = 20;
  /* Tarif UU PPh: 20% (Pasal 26), kecuali bunga obligasi WPLN selain BUT 10% (UU Cipta Kerja jo. PP 9/2021). */
  function domesticRate() { return radio("pbType") === "int" && radio("pbIntKind") === "bond" ? 10 : DOMESTIC; }
  var STORE = "kabayan-p3b";
  var TYPE_LABEL = { div: "Dividen", int: "Bunga", roy: "Royalti", jasa: "Jasa", bpt: "Laba BUT (branch profit tax)" };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    country: $("pbCountry"), version: $("pbVersion"), versionWrap: $("pbVersionWrap"), countryNote: $("pbCountryNote"),
    share: $("pbShare"), shareWrap: $("pbShareWrap"), directConfirm: $("pbDirectConfirm"), directConfirmWrap: $("pbDirectConfirmWrap"),
    divNote: $("pbDivNote"), intSpecial: $("pbIntSpecial"), intSpecialWrap: $("pbIntSpecialWrap"), intSpecialRate: $("pbIntSpecialRate"), intNote: $("pbIntNote"),
    roySpecial: $("pbRoySpecial"), roySpecialWrap: $("pbRoySpecialWrap"), roySpecialRate: $("pbRoySpecialRate"), royNote: $("pbRoyNote"),
    jasaSpecial: $("pbJasaSpecial"), jasaSpecialWrap: $("pbJasaSpecialWrap"), jasaSpecialText: $("pbJasaSpecialText"), jasaNote: $("pbJasaNote"),
    bptNote: $("pbBptNote"), amount: $("pbAmount"), amountLabel: $("pbAmountLabel"), amountLegend: $("pbAmountLegend"),
    grossUp: $("pbGrossUp"), grossUpWrap: $("pbGrossUpWrap"),
    resIso: $("pbResIso"), resKicker: $("pbResKicker"), resTitle: $("pbResTitle"),
    rateDom: $("pbRateDomestic"), rateTreaty: $("pbRateTreaty"), status: $("pbStatus"), lines: $("pbLines"), notes: $("pbNotes")
  };
  var last = null;

  /* ---------- Util ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(n) { return (Math.round(n * 100) / 100).toString().replace(".", ",") + "%"; }
  function rp(n) { return "Rp" + Math.round(n).toLocaleString("id-ID"); }
  function num(str) { var d = String(str || "").replace(/[^\d]/g, ""); return d ? parseInt(d, 10) : 0; }
  function dec(str) { var s = String(str || "").replace(",", ".").replace(/[^\d.]/g, ""); var n = parseFloat(s); return isNaN(n) ? 0 : n; }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function radio(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ""; }
  function setRadio(name, value) { var r = document.querySelector('input[name="' + name + '"][value="' + value + '"]'); if (r) r.checked = true; }
  function byIso(iso) { for (var i = 0; i < DATA.length; i++) if (DATA[i].iso === iso) return DATA[i]; return null; }

  function formatMoneyInput(input) {
    input.addEventListener("input", function () {
      var n = num(input.value);
      input.value = n ? n.toLocaleString("id-ID") : "";
    });
  }

  /* ---------- Pencarian negara ---------- */
  DATA.forEach(function (c) {
    c._n = norm(c.n);
    c._words = norm([c.n, c.en, c.a, c.iso].join(" ")).split(" ");
  });

  function searchCountries(q) {
    var t = norm(q);
    if (!t) return [];
    var tokens = t.split(" ");
    var out = [];
    DATA.forEach(function (c) {
      var score = 0, ok = true;
      tokens.forEach(function (tok) {
        var best = 0;
        c._words.forEach(function (w) {
          if (w === tok) best = Math.max(best, 3);
          else if (w.indexOf(tok) === 0) best = Math.max(best, 2);
          else if (tok.length >= 3 && w.indexOf(tok) > 0) best = Math.max(best, 1);
        });
        if (!best) ok = false;
        score += best;
      });
      if (c.iso.toLowerCase() === t) score += 10;
      if (c._n.indexOf(t) === 0) score += 2;
      if (ok) out.push({ c: c, s: score });
    });
    out.sort(function (a, b) { return b.s - a.s || a.c.n.localeCompare(b.c.n, "id"); });
    return out.map(function (o) { return o.c; });
  }

  /* ---------- Isi pilihan ---------- */
  DATA.forEach(function (c) {
    var o = document.createElement("option");
    o.value = c.iso; o.textContent = c.n + " (" + c.en + ")";
    els.country.appendChild(o);
  });

  function currentCountry() { return byIso(els.country.value) || DATA[0]; }
  function currentVersion() { var c = currentCountry(); return c.v[parseInt(els.version.value, 10) || 0] || c.v[0]; }

  function fillVersions() {
    var c = currentCountry();
    els.version.innerHTML = "";
    c.v.forEach(function (v, i) {
      var o = document.createElement("option");
      o.value = i; o.textContent = v.label || "Baris tabel DJP";
      els.version.appendChild(o);
    });
    els.versionWrap.hidden = c.v.length < 2;
    var note = [];
    if (c.v.length > 1) note.push("Tabel DJP mencantumkan " + c.v.length + " baris untuk " + c.n + ". Kalkulator memakai baris renegosiasi terbaru; pilih baris lain bila naskah yang berlaku untuk Anda berbeda.");
    if (c.limited) note.push(c.limited);
    if (c.fix) note.push("Koreksi audit: " + c.fix);
    if (c.added) note.push("P3B ini berlaku menurut daftar P3B DJP, tetapi belum tercantum di tabel tarif DJP. Tarif diambil dari naskah P3B; cocokkan sebelum dipakai.");
    els.countryNote.innerHTML = note.map(esc).join(" ");
    els.countryNote.hidden = !note.length;
  }

  /* ---------- Penentuan tarif ---------- */
  function treatyRate() {
    var c = currentCountry(), v = currentVersion(), type = radio("pbType");
    var r = { rate: DOMESTIC, label: "", notes: [], na: false, bptNone: false, peBlock: false };

    if (c.limited && type !== "bpt") {
      r.na = true; r.label = "Tidak diatur"; r.notes.push(c.limited);
      return r;
    }

    if (type === "div") {
      var holder = radio("pbHolder"), share = dec(els.share.value);
      var hasDirect = v.dd < v.dp;
      var direct = false;
      if (hasDirect && v.dConfirm) direct = els.directConfirm.checked;
      else if (hasDirect && holder === "co") {
        if (v.dThr != null) direct = share >= v.dThr;
        else direct = els.directConfirm.checked;
      }
      r.rate = direct ? v.dd : v.dp;
      r.label = v.dConfirm ? (direct ? "Dividen, tarif rendah" : "Dividen, tarif umum") : (direct ? "Dividen kepemilikan langsung" : "Dividen portofolio");
      if (hasDirect) {
        if (direct) r.notes.push(v.dNote || "Tarif dividen khusus dipakai karena penerima dinyatakan memenuhi syarat kepemilikan menurut naskah P3B.");
        else if (holder === "co" && v.dThr != null) r.notes.push("Tarif " + pct(v.dd) + " baru berlaku bila kepemilikan langsung paling sedikit " + pct(v.dThr) + ". " + v.dNote);
      }
    } else if (type === "int") {
      var useI = v.is != null && els.intSpecial.checked;
      r.rate = useI ? v.is : v.ig;
      r.label = useI ? "Bunga, tarif khusus" : "Bunga, tarif umum";
      if (radio("pbIntKind") === "bond") r.notes.push("Bunga obligasi yang diterima WPLN selain BUT dikenai PPh Pasal 26 sebesar 10% atau sesuai tarif P3B (UU Cipta Kerja jo. PP 9/2021). Tarif yang lebih rendah di antara keduanya yang dipakai.");
      if (v.is != null) r.notes.push(v.isNote);
    } else if (type === "roy") {
      var useR = v.rs != null && els.roySpecial.checked;
      r.rate = useR ? v.rs : v.rg;
      r.label = useR ? "Royalti, tarif khusus" : "Royalti, tarif umum";
      if (v.rs != null) r.notes.push(v.rsNote);
    } else if (type === "jasa") {
      if (radio("pbPe") === "yes") {
        r.peBlock = true; r.label = "Melalui BUT";
        return r;
      }
      if (c.jasa && els.jasaSpecial.checked) {
        r.rate = c.jasa.rate; r.label = "Jasa, pasal khusus P3B"; r.notes.push(c.jasa.note);
      } else {
        r.rate = 0; r.label = "Laba usaha tanpa BUT";
        r.notes.push("Tanpa BUT, laba usaha (termasuk imbalan jasa) umumnya hanya dipajaki di negara penerima, sehingga Indonesia tidak memotong PPh 26. Pastikan kegiatan tidak menimbulkan BUT, misalnya karena lamanya jasa di Indonesia melewati batas waktu dalam P3B, dan imbalan tidak termasuk royalti atau penghasilan yang diatur pasal lain.");
      }
    } else if (type === "bpt") {
      if (v.bpt == null) {
        r.bptNone = true; r.na = true; r.rate = DOMESTIC; r.label = v.bptText || "Tidak diatur";
        r.notes.push("Tabel DJP mencatat BPT untuk " + c.n + ": " + (v.bptText || "tidak diatur") + ". Kalkulator memakai tarif UU PPh 20%; periksa naskah P3B untuk perlakuan yang tepat.");
      } else {
        r.rate = v.bpt; r.label = "Branch profit tax";
      }
      if (v.kbh === "Ya") r.notes.push("Tabel DJP menandai adanya pengecualian untuk perusahaan dengan Kontrak Bagi Hasil (KBH) migas. Bila BUT ini terikat KBH, tarif BPT dapat mengikuti kontrak.");
    }
    if (v.note && type !== "bpt") r.notes.push(v.note);
    if (v.note && type === "bpt" && /kapal/.test(v.note)) r.notes.push(v.note);
    if (r.rate > domesticRate()) r.notes.push("Tarif P3B lebih tinggi dari tarif UU PPh, jadi yang dipotong tetap tarif UU PPh " + pct(domesticRate()) + ".");
    return r;
  }

  /* ---------- Tampilan isian sesuai jenis ---------- */
  function syncFields() {
    var c = currentCountry(), v = currentVersion(), type = radio("pbType");
    document.querySelectorAll(".pb-sub").forEach(function (el) { el.hidden = el.dataset.for !== type; });

    // Dividen
    var hasDirect = v.dd < v.dp, holder = radio("pbHolder");
    els.shareWrap.hidden = !(hasDirect && holder === "co" && v.dThr != null && !v.dConfirm);
    els.directConfirmWrap.hidden = !(hasDirect && (v.dConfirm || (holder === "co" && v.dThr == null)));
    $("pbDirectConfirmText").textContent = v.dConfirm || "Penerima memenuhi syarat kepemilikan untuk tarif dividen khusus menurut naskah P3B.";
    if (!hasDirect) els.divNote.textContent = "P3B RI–" + c.n + " memakai satu tarif dividen (" + pct(v.dp) + "), berapa pun kepemilikannya.";
    else if (v.dConfirm) els.divNote.textContent = v.dNote;
    else if (v.dThr != null) els.divNote.textContent = "Tarif " + pct(v.dd) + " bila penerima perusahaan dengan kepemilikan langsung minimal " + pct(v.dThr) + "; selain itu " + pct(v.dp) + ".";
    else els.divNote.textContent = "Tabel DJP mencantumkan tarif kepemilikan langsung " + pct(v.dd) + " tanpa menyebut ambang kepemilikan. Cocokkan syaratnya dengan naskah P3B.";

    // Bunga
    els.intSpecialWrap.hidden = v.is == null;
    if (v.is != null) els.intSpecialRate.textContent = pct(v.is);
    els.intNote.textContent = "Tarif umum bunga dalam P3B RI–" + c.n + ": " + pct(v.ig) + "." + (v.is != null ? " " + v.isNote : "");

    // Royalti
    els.roySpecialWrap.hidden = v.rs == null;
    if (v.rs != null) els.roySpecialRate.textContent = pct(v.rs);
    els.royNote.textContent = "Tarif umum royalti dalam P3B RI–" + c.n + ": " + pct(v.rg) + "." + (v.rs != null ? " " + v.rsNote : "");

    // Jasa
    var pe = radio("pbPe") === "yes";
    els.jasaSpecialWrap.hidden = !c.jasa || pe;
    if (c.jasa) els.jasaSpecialText.innerHTML = "Imbalan termasuk <strong>jasa teknik/manajemen/konsultasi</strong> yang diatur pasal khusus P3B RI–" + esc(c.n) + " (" + esc(pct(c.jasa.rate)) + ").";
    els.jasaNote.textContent = pe
      ? "Bila ada BUT, imbalan jasa menjadi penghasilan BUT dan dikenai PPh badan seperti wajib pajak dalam negeri, ditambah branch profit tax atas laba setelah pajak. Pilih \u201cLaba BUT\u201d untuk menghitung branch profit tax."
      : (c.jasa ? c.jasa.note : "P3B RI–" + c.n + " tidak memuat pasal khusus jasa teknik dalam catatan DJP.");

    // BPT
    els.bptNote.textContent = (v.bpt != null ? "Tarif branch profit tax dalam P3B RI–" + c.n + ": " + pct(v.bpt) + ". " : "") +
      "Branch profit tax dikenakan atas penghasilan kena pajak BUT setelah dikurangi PPh badan (Pasal 26 ayat (4) UU PPh), kecuali laba tersebut ditanamkan kembali di Indonesia sesuai ketentuan.";

    // Jumlah
    var isBpt = type === "bpt";
    els.amountLegend.textContent = isBpt ? "Dasar branch profit tax" : "Jumlah penghasilan";
    els.amountLabel.textContent = isBpt ? "Penghasilan kena pajak BUT setelah dikurangi PPh badan" : (els.grossUp.checked ? "Jumlah bersih yang harus diterima penerima" : "Jumlah bruto yang dibayarkan");
    els.grossUpWrap.hidden = isBpt;
  }

  /* ---------- Hitung ---------- */
  function requirementsMet() {
    var boxes = document.querySelectorAll("#pbChecks input[type=checkbox]");
    var missing = [];
    boxes.forEach(function (b) { if (!b.checked) missing.push(b.closest("label").textContent.trim()); });
    return { ok: missing.length === 0, missing: missing, total: boxes.length };
  }

  function taxFor(rate, amount, grossUp) {
    if (grossUp && rate < 100) {
      var base = amount / (1 - rate / 100);
      return { base: base, tax: base * rate / 100, net: amount };
    }
    return { base: amount, tax: amount * rate / 100, net: amount - amount * rate / 100 };
  }

  function render() {
    syncFields();
    var c = currentCountry(), v = currentVersion(), type = radio("pbType");
    var t = treatyRate();
    var req = requirementsMet();
    var amount = num(els.amount.value);
    var isBpt = type === "bpt";
    var grossUp = els.grossUp.checked && !isBpt;
    var DOM = domesticRate();
    var treatyCap = Math.min(t.rate, DOM);
    var applyTreaty = req.ok && !t.na && !t.peBlock;
    var applied = applyTreaty ? treatyCap : DOM;

    els.resIso.textContent = c.iso;
    els.resKicker.textContent = TYPE_LABEL[type] + (v.label ? " · " + v.label : "");
    els.resTitle.textContent = c.n;

    els.rateDom.innerHTML = '<span>Tanpa P3B</span><strong>' + pct(DOM) + '</strong><small>' + (isBpt ? "Pasal 26 ayat (4) UU PPh" : (DOM === 10 ? "Bunga obligasi, PP 9/2021" : "PPh Pasal 26 UU PPh")) + '</small>';
    var treatyStr = t.peBlock ? "—" : (t.na ? "—" : pct(t.rate));
    els.rateTreaty.innerHTML = '<span>Dengan P3B</span><strong>' + treatyStr + '</strong><small>' + esc(t.label) + '</small>';
    els.rateDom.classList.toggle("is-on", !applyTreaty);
    els.rateTreaty.classList.toggle("is-on", applyTreaty);
    els.rateTreaty.classList.toggle("is-off", !applyTreaty);

    // Status
    var st = "";
    if (t.peBlock) {
      st = '<p class="pb-st warn"><strong>Dihitung lewat BUT.</strong> PPh 26 atas jasa tidak dipotong dengan cara ini bila penerima punya BUT di Indonesia.</p>';
    } else if (t.na) {
      st = '<p class="pb-st warn"><strong>Tarif UU PPh ' + pct(DOM) + ' yang dipakai.</strong> ' + (t.bptNone ? 'Tabel DJP tidak mencantumkan tarif branch profit tax untuk P3B ini.' : 'P3B dengan negara ini tidak mengatur jenis penghasilan ini.') + '</p>';
    } else if (!req.ok) {
      st = '<p class="pb-st warn"><strong>Tarif P3B belum bisa dipakai.</strong> ' + (req.total - req.missing.length) + ' dari ' + req.total + ' syarat ditandai, jadi pemotongan memakai tarif ' + pct(DOM) + '. Lengkapi syarat di langkah 4.</p>';
    } else {
      st = '<p class="pb-st ok"><strong>Tarif P3B ' + pct(treatyCap) + ' dapat dipakai.</strong> Semua syarat ditandai terpenuhi.</p>';
    }
    els.status.innerHTML = st;

    // Rincian
    var lines = "";
    if (!amount) {
      lines = '<p class="pb-empty">Isi jumlah di langkah 3 untuk melihat hitungannya.</p>';
    } else if (t.peBlock) {
      lines = "";
    } else {
      var dom = taxFor(DOM, amount, grossUp);
      var tr = taxFor(applyTreaty ? treatyCap : DOM, amount, grossUp);
      var treatyIdeal = taxFor(treatyCap, amount, grossUp);
      var cur = tr;
      lines += line(isBpt ? "Dasar pengenaan" : (grossUp ? "Dasar pemotongan (setelah gross-up)" : "Jumlah bruto"), rp(cur.base));
      lines += line("PPh dipotong (" + pct(applied) + ")", rp(cur.tax), "tax");
      if (!isBpt) lines += line(grossUp ? "Diterima penerima" : "Diterima penerima setelah dipotong", rp(cur.net), "total");
      if (grossUp) lines += line("Biaya total bagi pembayar", rp(cur.base));
      var saving = dom.tax - treatyIdeal.tax;
      if (!t.na && saving > 0) {
        lines += applyTreaty
          ? line("Lebih hemat dibanding tanpa P3B", rp(saving), "save")
          : line("Potensi hemat bila syarat lengkap", rp(saving), "save muted");
      }
      last = { dom: DOM, c: c, v: v, type: type, t: t, applied: applied, applyTreaty: applyTreaty, cur: cur, grossUp: grossUp, isBpt: isBpt, saving: saving, amount: amount };
    }
    els.lines.innerHTML = lines;
    if (!amount || t.peBlock) last = { dom: DOM, c: c, v: v, type: type, t: t, applied: applied, applyTreaty: applyTreaty, cur: null, isBpt: isBpt };

    // Catatan
    var notes = t.notes.slice();
    if (!req.ok && !t.na && !t.peBlock) notes.unshift("Belum ditandai: " + req.missing.map(function (m) { return m.replace(/\.$/, ""); }).join("; ") + ".");
    if (applyTreaty && !isBpt) notes.push("Setelah memotong: sampaikan informasi Formulir DGT dan unggah formulirnya lewat Coretax, lalu buat bukti potong PPh Pasal 26 dengan tarif P3B.");
    els.notes.innerHTML = notes.length ? "<ul>" + notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" : "";

    // Ringkasan mini (ponsel)
    var mini = $("pbMiniVal"), miniText = $("pbMiniText");
    if (mini) {
      miniText.textContent = c.n + " · " + TYPE_LABEL[type].split(" ")[0] + " · " + (t.peBlock ? "via BUT" : pct(applied));
      mini.textContent = last && last.cur ? rp(last.cur.tax) : "Lihat hasil";
    }

    save();
  }

  function line(label, value, cls) {
    return '<div class="nm-calc-line' + (cls ? " " + cls : "") + '"><span>' + esc(label) + '</span><strong>' + esc(value) + '</strong></div>';
  }

  /* ---------- Simpan pilihan ---------- */
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ iso: els.country.value, ver: els.version.value, type: radio("pbType") }));
    } catch (_) {}
  }
  function restore() {
    var params = new URLSearchParams(location.search);
    var iso = (params.get("negara") || "").toUpperCase();
    var type = params.get("jenis");
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (_) {}
    var pick = byIso(iso) ? iso : (saved && byIso(saved.iso) ? saved.iso : "SG");
    els.country.value = pick;
    fillVersions();
    if (!iso && saved && saved.iso === pick && saved.ver && els.version.querySelector('option[value="' + saved.ver + '"]')) els.version.value = saved.ver;
    var tp = TYPE_LABEL[type] ? type : (saved && TYPE_LABEL[saved.type] ? saved.type : "div");
    setRadio("pbType", tp);
  }

  /* ---------- Hero search ---------- */
  var search = $("pbSearch"), quick = $("pbQuick"), quickList = $("pbQuickList"), quickCount = $("pbQuickCount"), clearBtn = $("pbClear");
  var hero = document.querySelector(".nm-hero");
  var results = [], active = -1;

  function hl(text, q) {
    var t = norm(q).split(" ").filter(Boolean);
    var out = esc(text);
    t.forEach(function (tok) {
      if (tok.length < 2) return;
      out = out.replace(new RegExp("(" + tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>");
    });
    return out;
  }

  function openQuick() {
    var q = search.value;
    clearBtn.hidden = !q;
    if (!q.trim()) { closeQuick(); return; }
    results = searchCountries(q).slice(0, 8);
    active = results.length ? 0 : -1;
    quickCount.textContent = results.length ? results.length + " negara cocok" : "";
    quickList.innerHTML = results.length ? results.map(function (c, i) {
      var v = c.v[0];
      var sub = c.limited ? "Hanya lalu lintas internasional" : "Dividen " + pct(Math.min(v.dd, v.dp)) + (v.dd < v.dp ? "–" + pct(v.dp) : "") + " · Bunga " + pct(v.ig) + " · Royalti " + pct(v.rg);
      return '<button type="button" class="nm-q' + (i === active ? " is-active" : "") + '" role="option" data-iso="' + c.iso + '"><span class="nm-q-klu">' + c.iso + '</span><span class="nm-q-copy"><strong>' + hl(c.n, q) + '</strong><small>' + hl(c.en, q) + ' · ' + esc(sub) + '</small></span><span class="nm-q-rate">Pilih</span></button>';
    }).join("") : '<p class="nm-quick-empty"><strong>Negara tidak ada di tabel tarif DJP.</strong><br>Bila Indonesia tidak punya P3B dengan negara itu, PPh Pasal 26 dipotong 20%.</p>';
    quick.hidden = false;
    hero.classList.add("has-quick");
    search.setAttribute("aria-expanded", "true");
  }
  function closeQuick() {
    quick.hidden = true; hero.classList.remove("has-quick");
    search.setAttribute("aria-expanded", "false");
  }
  function choose(iso) {
    els.country.value = iso;
    fillVersions();
    render();
    closeQuick();
    search.value = ""; clearBtn.hidden = true;
    var target = $("kalkulator");
    var top = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: top, behavior: "smooth" });
    var res = $("pbResult");
    res.classList.remove("flash"); void res.offsetWidth; res.classList.add("flash");
  }

  search.addEventListener("input", openQuick);
  search.addEventListener("focus", function () { if (search.value.trim()) openQuick(); });
  search.addEventListener("keydown", function (e) {
    if (quick.hidden) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      quickList.querySelectorAll(".nm-q").forEach(function (b, i) { b.classList.toggle("is-active", i === active); if (i === active) b.scrollIntoView({ block: "nearest" }); });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && results[active]) choose(results[active].iso);
    } else if (e.key === "Escape") closeQuick();
  });
  quickList.addEventListener("click", function (e) { var b = e.target.closest("[data-iso]"); if (b) choose(b.dataset.iso); });
  clearBtn.addEventListener("click", function () { search.value = ""; closeQuick(); clearBtn.hidden = true; search.focus(); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".nm-search-wrap")) closeQuick(); });

  /* ---------- Tabel ---------- */
  var body = $("pbBody"), cards = $("pbCards"), empty = $("pbEmpty"), count = $("pbCount"), tsearch = $("pbTableSearch");
  function cell(main, special) { return pct(main) + (special != null && special !== main ? ' <span class="pb-sp">(' + pct(special) + ')</span>' : ""); }
  function rowData(c) {
    var v = c.v[0];
    if (c.limited) return { bpt: "—", dp: "—", dd: "—", i: "—", r: "—" };
    return {
      bpt: v.bpt != null ? pct(v.bpt) : '<span class="pb-muted">' + esc(v.bptText) + '</span>',
      dp: pct(v.dp),
      dd: v.dd < v.dp ? pct(v.dd) + (v.dThr != null ? ' <span class="pb-muted">≥' + pct(v.dThr) + '</span>' : "") : '<span class="pb-muted">sama</span>',
      i: cell(v.ig, v.is), r: cell(v.rg, v.rs)
    };
  }
  function tag(c) { return c.fix ? ' <span class="pb-tag fix">koreksi</span>' : (c.added ? ' <span class="pb-tag new">baru</span>' : ""); }
  function renderTable() {
    var q = tsearch.value;
    var list = q.trim() ? searchCountries(q) : DATA;
    body.innerHTML = list.map(function (c) {
      var d = rowData(c);
      return '<tr class="nm-row"><td><b class="pb-iso">' + c.iso + '</b> ' + hl(c.n, q) + ' <span class="pb-muted">' + hl(c.en, q) + (c.v.length > 1 ? " · " + c.v.length + " baris" : "") + (c.limited ? " · terbatas" : "") + '</span>' + tag(c) + '</td><td class="c-rate">' + d.bpt + '</td><td class="c-rate">' + d.dp + '</td><td class="c-rate">' + d.dd + '</td><td class="c-rate">' + d.i + '</td><td class="c-rate">' + d.r + '</td><td class="c-act"><button type="button" class="nm-pick" data-iso="' + c.iso + '">Hitung</button></td></tr>';
    }).join("");
    cards.innerHTML = list.map(function (c) {
      var d = rowData(c);
      return '<div class="nm-card"><div class="nm-card-top"><div><b>' + c.iso + '</b>' + tag(c) + '<h3>' + hl(c.n, q) + '</h3></div><button type="button" class="nm-pick" data-iso="' + c.iso + '">Hitung</button></div><div class="pb-card-rates"><span><b>' + d.dp + '</b>Dividen</span><span><b>' + d.i + '</b>Bunga</span><span><b>' + d.r + '</b>Royalti</span><span><b>' + d.bpt + '</b>BPT</span></div></div>';
    }).join("");
    empty.hidden = list.length > 0;
    count.textContent = list.length + " dari " + DATA.length + " negara";
  }
  tsearch.addEventListener("input", function () {
    renderTable();
    if (window.KabayanListSearch) window.KabayanListSearch.keepInView($("pbToolbar"), document.querySelector(".nm-table-card"));
  });
  document.querySelector("#daftar").addEventListener("click", function (e) { var b = e.target.closest("[data-iso]"); if (b) choose(b.dataset.iso); });

  /* ---------- Salin & cetak ---------- */
  $("pbCopy").addEventListener("click", function () {
    if (!last) return;
    var L = last, out = [];
    out.push("Kalkulator P3B — Kabayan");
    out.push("Negara penerima: " + L.c.n + (L.v.label ? " (" + L.v.label + ")" : ""));
    out.push("Jenis penghasilan: " + TYPE_LABEL[L.type]);
    out.push("Tarif tanpa P3B: " + pct(L.dom || DOMESTIC) + " | Tarif P3B: " + (L.t.na || L.t.peBlock ? "—" : pct(L.t.rate)));
    out.push("Tarif yang dipakai: " + pct(L.applied) + (L.applyTreaty ? " (P3B)" : " (UU PPh)"));
    if (L.cur) {
      out.push((L.isBpt ? "Dasar pengenaan: " : "Dasar pemotongan: ") + rp(L.cur.base));
      out.push("PPh dipotong: " + rp(L.cur.tax));
      if (!L.isBpt) out.push("Diterima penerima: " + rp(L.cur.net));
    }
    out.push("Sumber tarif: " + (SRC.label || "DJP") + ", diakses " + (SRC.accessed || "") + ".");
    var text = out.join("\n");
    var btn = this;
    var done = function () { btn.textContent = "Tersalin ✓"; setTimeout(function () { btn.textContent = "Salin ringkasan"; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    else { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (_) {} ta.remove(); }
  });
  $("pbPrint").addEventListener("click", function () { window.print(); });

  /* ---------- Event ---------- */
  formatMoneyInput(els.amount);
  els.share.addEventListener("input", function () { els.share.value = els.share.value.replace(/[^\d.,]/g, "").slice(0, 6); });
  els.country.addEventListener("change", function () { fillVersions(); render(); });
  $("pbForm").addEventListener("input", render);
  $("pbForm").addEventListener("change", render);
  $("pbForm").addEventListener("submit", function (e) { e.preventDefault(); });
  $("pbCheckAll").addEventListener("click", function () { document.querySelectorAll("#pbChecks input").forEach(function (b) { b.checked = true; }); render(); });
  $("pbCheckNone").addEventListener("click", function () { document.querySelectorAll("#pbChecks input").forEach(function (b) { b.checked = false; }); render(); });

  var srcEl = $("pbSourceText");
  if (srcEl && SRC.accessed) srcEl.textContent = (SRC.label || "") + " (diakses " + SRC.accessed + ")";
  $("statCountries").textContent = DATA.length;

  /* Ringkasan mini muncul di ponsel saat kartu hasil tidak terlihat */
  (function () {
    var mini = $("pbMini"), form = $("pbForm"), res = $("pbResult");
    if (!mini || !("IntersectionObserver" in window)) return;
    var formIn = false, resIn = false;
    function upd() { mini.hidden = !(formIn && !resIn && window.innerWidth <= 960); }
    new IntersectionObserver(function (en) { formIn = en[0].isIntersecting; upd(); }).observe(form);
    new IntersectionObserver(function (en) { resIn = en[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(res);
    window.addEventListener("resize", upd, { passive: true });
    mini.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: res.getBoundingClientRect().top + window.scrollY - 76, behavior: "smooth" });
    });
  })();

  restore();
  renderTable();
  render();
})();
