/*
 * Panduan Laporan SPT Tahunan OP Coretax (karyawan, satu pemberi kerja)
 * ------------------------------------------------------------------
 * Menyusun daftar langkah lapor SPT Tahunan di Coretax sesuai jawaban
 * pengguna. Isi langkah dan gambar mengikuti materi edukasi DJP
 * "Panduan Lengkap SPT Tahunan Orang Pribadi Karyawan" (7 Des 2026).
 * Gambar: assets/panduan-lapor-spt/slide-NN.webp (NN = nomor salindia).
 */
(function () {
  "use strict";

  var KEY = "kabayan-panduan-lapor-spt-v1";
  var IMG = "assets/panduan-lapor-spt/slide-";
  var PTKP = ["TK/0", "TK/1", "TK/2", "TK/3", "K/0", "K/1", "K/2", "K/3"];
  var HARTA = [
    ["kas", "Tabungan, giro, deposito, uang tunai"],
    ["piutang", "Piutang (uang yang dipinjamkan)"],
    ["investasi", "Saham, reksa dana, obligasi, polis"],
    ["bergerak", "Kendaraan"],
    ["takbergerak", "Tanah atau bangunan"],
    ["lainnya", "Harta lain (emas, koleksi, dll.)"]
  ];

  function defaults() {
    return { gate: {}, year: "2026", ptkp: "TK/0", ko: "", konsep: "new", harta: { kas: true }, utang: "", zakat: "", hasil: "", flags: {}, done: {} };
  }

  var S = load();

  function load() {
    var s = defaults();
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") Object.keys(s).forEach(function (k) { if (raw[k] !== undefined) s[k] = raw[k]; });
    } catch (_) {}
    // Isian dari Hitung SPT Tahunan (?hasil=kb&ptkp=K/1&tahun=2026)
    try {
      var q = new URLSearchParams(location.search);
      if (/^(kb|lb|nihil)$/.test(q.get("hasil") || "")) s.hasil = q.get("hasil");
      if (PTKP.indexOf(q.get("ptkp")) > -1) s.ptkp = q.get("ptkp");
      if (/^20\d\d$/.test(q.get("tahun") || "")) s.year = q.get("tahun");
    } catch (_) {}
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} }

  function $(sel) { return document.querySelector(sel); }
  function b(x) { return '<b class="pl-btn">' + x + "</b>"; }
  function path() { return Array.prototype.map.call(arguments, b).join('<span class="pl-arrow" aria-hidden="true">→</span>'); }
  var YA = '<span class="pl-ans is-yes">Ya</span>';
  var TIDAK = '<span class="pl-ans is-no">Tidak</span>';
  function q(no, text, ans) { return '<li><span class="pl-qno">' + no + "</span><span>" + text + "</span>" + ans + "</li>"; }

  /* ---------------- Pertanyaan profil ---------------- */
  var QUESTIONS = [
    { id: "year", label: "SPT tahun pajak", type: "one", opts: [["2026", "2026"], ["2025", "2025"]] },
    { id: "ptkp", label: "Status PTKP per 1 Januari", hint: "TK = tidak kawin, K = kawin, angka = jumlah tanggungan.", type: "select", opts: PTKP.map(function (p) { return [p, p]; }) },
    { id: "konsep", label: "Konsep SPT Tahunan tahun ini sudah pernah dibuat?", type: "one", opts: [["new", "Belum"], ["exists", "Sudah ada"]] },
    { id: "harta", label: "Harta yang Anda miliki per 31 Desember", hint: "Pilih semua yang sesuai, termasuk yang atas nama keluarga.", type: "many", opts: HARTA },
    { id: "utang", label: "Masih punya utang per 31 Desember?", hint: "Misalnya KPR, kredit kendaraan, pinjaman bank.", type: "one", opts: [["ya", "Ya"], ["tidak", "Tidak"]] },
    { id: "zakat", label: "Membayar zakat atau sumbangan keagamaan wajib lewat lembaga resmi?", type: "one", opts: [["ya", "Ya"], ["tidak", "Tidak"]] },
    { id: "hasil", label: "Perkiraan hasil SPT Anda", hint: 'Belum tahu? Hitung dulu di <a href="cek-spt-saya.html">Hitung SPT Tahunan</a>.', type: "one", opts: [["nihil", "Nihil"], ["kb", "Kurang bayar"], ["lb", "Lebih bayar"], ["unknown", "Belum tahu"]] },
    { id: "flags", label: "Ada kondisi berikut? (opsional)", type: "many", opts: [["istri", "Istri juga bekerja"], ["multi", "Pindah kerja / lebih dari satu kantor"], ["lain", "Ada usaha, honor, atau penghasilan lain"]] }
  ];

  function renderQs() {
    $("#plQs").innerHTML = QUESTIONS.map(function (Q) {
      var ctl;
      if (Q.type === "select") {
        ctl = '<select class="pl-select" data-q="' + Q.id + '">' + Q.opts.map(function (o) { return '<option value="' + o[0] + '"' + (S[Q.id] === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
      } else {
        ctl = '<div class="pl-chips">' + Q.opts.map(function (o) {
          var on = Q.type === "many" ? !!(S[Q.id] && S[Q.id][o[0]]) : S[Q.id] === o[0];
          return '<button type="button" class="pl-chip" data-q="' + Q.id + '" data-v="' + o[0] + '" aria-pressed="' + on + '">' + o[1] + "</button>";
        }).join("") + "</div>";
      }
      return '<div class="pl-q' + (Q.type === "many" ? " is-wide" : "") + '"><p class="pl-q-label">' + Q.label + "</p>" + (Q.hint ? '<p class="pl-q-hint">' + Q.hint + "</p>" : "") + ctl + "</div>";
    }).join("");
  }

  function renderScope() {
    var f = S.flags || {}, items = [];
    if (f.istri) items.push("<li><b>Istri bekerja.</b> Jika istri hanya dari satu pemberi kerja dan sudah dipotong PPh 21, di Induk jawab Ya pada 10a dan 14c, hapus data istri di L-1 Bagian D dan E, lalu input ulang di <b>L-2 Bagian A</b> sebagai “Penghasilan Istri dari Satu Pemberi Kerja”.</li>");
    if (f.multi) items.push("<li><b>Lebih dari satu kantor.</b> Pastikan semua bukti potong tampil. PTKP hanya dikurangkan sekali, sehingga SPT sering kurang bayar.</li>");
    if (f.lain) items.push("<li><b>Usaha, honor, atau penghasilan lain.</b> Bukti potong tidak final hanya masuk ke L-1 Bagian E (kredit pajak); penghasilannya wajib diinput manual. Tanpa itu SPT menjadi tidak benar.</li>");
    var el = $("#plScope");
    el.hidden = !items.length;
    el.innerHTML = items.length ? '<strong>Versi ini dibuat untuk karyawan dengan satu pemberi kerja.</strong><p>Alur dasarnya tetap bisa Anda ikuti, tetapi kondisi Anda butuh langkah tambahan yang belum dipandu di sini:</p><ul>' + items.join("") + '</ul><p>Hitung dulu dengan <a href="cek-spt-saya.html">Hitung SPT Tahunan</a> agar Anda tahu angka yang seharusnya muncul.</p>' : "";
  }


  /* ---------------- Cek kesiapan ---------------- */
  var GATE = [
    { id: "login", q: "Apakah Anda sudah berhasil masuk ke laman Coretax DJP?", opts: [["ya", "Ya, sudah bisa masuk"], ["tidak", "Tidak"]], ok: "ya", done: "Sudah bisa masuk ke Coretax" },
    { id: "tte", q: "Apakah Anda memiliki tanda tangan elektronik (Kode Otorisasi DJP)?", opts: [["ya", "Ya, punya dan aktif"], ["tidak", "Tidak punya"], ["ragu", "Ragu apakah masih aktif"]], ok: "ya", done: "Kode Otorisasi DJP aktif" },
    { id: "bp", q: "Apakah Anda sudah mendapatkan bukti potong dari kantor?", opts: [["ya", "Ya, sudah"], ["tidak", "Tidak punya"], ["belum", "Belum dapat"]], ok: "ya", done: "Bukti potong sudah ada" }
  ];

  function gateHelp(id, v) {
    var G = S.gate;
    if (id === "login" && v === "tidak") {
      var why = G.loginWhy || "";
      var html = '<p class="pl-gq">Apa kendalanya?</p><div class="pl-chips">' + [["lupa", "Lupa password"], ["belum", "Belum terdaftar / belum aktivasi akun"]].map(function (o) {
        return '<button type="button" class="pl-chip" data-gate="loginWhy" data-v="' + o[0] + '" aria-pressed="' + (why === o[0]) + '">' + o[1] + "</button>";
      }).join("") + "</div>";
      if (why === "lupa") html += '<div class="pl-help"><p>Atur ulang kata sandi lewat fitur <b>Lupa Kata Sandi</b> di halaman masuk Coretax. Tautan pengaturan ulang dikirim ke email atau nomor ponsel yang terdaftar.</p><a class="pl-go" href="lupa-password-coretax.html">Baca: Lupa Password Coretax →</a></div>';
      if (why === "belum") html += '<div class="pl-help"><p>Bagi penduduk, NIK sudah berfungsi sebagai NPWP, tetapi akun Coretax perlu diaktivasi dulu sebelum bisa dipakai.</p><a class="pl-go" href="aktivasi-akun-wajib-pajak-coretax.html">Baca: Aktivasi Akun Wajib Pajak Coretax →</a><p class="pl-tip">Belum pernah terdaftar sebagai Wajib Pajak sama sekali? Lihat <a href="form.html?id=pendaftaran-op-wbt">Formulir Pendaftaran Wajib Pajak Orang Pribadi</a>.</p></div>';
      return html + (why ? '<button type="button" class="pl-btn-next" data-gate="login" data-v="ya">Sudah bisa masuk, lanjut →</button>' : "");
    }
    if (id === "tte" && (v === "tidak" || v === "ragu")) {
      var steps = v === "tidak"
        ? "<ol class=\"pl-mini\"><li>" + path("Portal Saya", "Permintaan Kode Otorisasi/Sertifikat Elektronik") + ", gulir ke bawah.</li><li>Pilih " + b("Kode Otorisasi DJP") + ", buat passphrase, centang Pernyataan, klik " + b("Simpan") + ".</li><li>" + path("Portal Saya", "Profil Saya", "Nomor Identifikasi Eksternal", "Sertifikat Digital") + ", klik " + b("Periksa Status") + " bila INVALID.</li><li>Refresh browser, lalu klik " + b("Menghasilkan") + ".</li></ol><p class=\"pl-tip\">Passphrase minimal 8 karakter: huruf besar, huruf kecil, angka, dan karakter khusus. Catat di tempat aman.</p>" + fig([27, 28, 29, 30])
        : "<p>Cek statusnya di " + path("Portal Saya", "Profil Saya", "Nomor Identifikasi Eksternal", "Sertifikat Digital") + ". Pastikan statusnya <b>VALID</b>; bila INVALID, klik " + b("Periksa Status") + ", refresh browser, lalu klik " + b("Menghasilkan") + ".</p><p class=\"pl-tip\">Lupa passphrase? Buat ulang Kode Otorisasi lewat " + path("Portal Saya", "Permintaan Kode Otorisasi/Sertifikat Elektronik") + ".</p>" + fig([29, 30, 27, 28]);
      return '<div class="pl-help">' + steps + '<a class="pl-go" href="sertifikat-elektronik-coretax.html">Baca: Kode Otorisasi DJP, cara pengajuan dan cek masa berlaku →</a></div><button type="button" class="pl-btn-next" data-gate="tte" data-v="ya">Kode Otorisasi sudah aktif, lanjut →</button>';
    }
    if (id === "bp" && (v === "tidak" || v === "belum")) {
      return '<div class="pl-help"><p>Bukti potong bisa Anda unduh sendiri di Coretax:</p><ol class="pl-mini"><li>' + path("eBUPOT", "Bukti Potong Saya") + ".</li><li>Pilih jenisnya: " + b("BP A1") + " untuk pegawai swasta/BUMN/BUMD, " + b("BP A2") + " untuk PNS, TNI, Polri, dan pejabat negara.</li><li>Pilih masa dan tahun terbit bukti potong, klik " + b("Cari") + ". Belum muncul? Klik " + b("Refresh") + ".</li><li>Klik ikon " + b("Mata") + " untuk melihat, atau " + b("PDF") + " untuk mengunduh.</li></ol>" + (v === "belum" ? '<p class="pl-tip">Tetap tidak muncul? Kemungkinan kantor belum menerbitkannya. Tanyakan ke bagian SDM atau keuangan kantor Anda.</p>' : '<p class="pl-tip">Bukti potong istri yang NPWP-nya bergabung dengan suami hanya bisa diunduh dari akun Coretax istri.</p>') + fig([32, 34, 35]) + '</div><button type="button" class="pl-btn-next" data-gate="bp" data-v="ya">Bukti potong sudah ada, lanjut →</button>';
    }
    return "";
  }

  function gateReady() { return GATE.every(function (g) { return S.gate[g.id] === g.ok; }); }

  function renderGate() {
    var html = "", open = true;
    GATE.forEach(function (g, i) {
      if (!open) return;
      var v = S.gate[g.id];
      if (v === g.ok) {
        html += '<li class="pl-gate-item is-ok"><span class="pl-gate-no">✓</span><div><p class="pl-gate-done">' + g.done + '</p></div><button type="button" class="pl-link-btn" data-gate-edit="' + g.id + '">Ubah</button></li>';
        return;
      }
      open = false;
      html += '<li class="pl-gate-item is-open"><span class="pl-gate-no">' + (i + 1) + '</span><div><p class="pl-gq">' + g.q + '</p><div class="pl-chips">' + g.opts.map(function (o) {
        return '<button type="button" class="pl-chip" data-gate="' + g.id + '" data-v="' + o[0] + '" aria-pressed="' + (v === o[0]) + '">' + o[1] + "</button>";
      }).join("") + "</div>" + (v ? gateHelp(g.id, v) : "") + "</div></li>";
    });
    $("#plGateList").innerHTML = html;
    var ready = gateReady();
    $("#plFlow").hidden = !ready;
    $("#plGate").classList.toggle("is-ready", ready);
  }

  /* ---------------- Daftar langkah ---------------- */
  function stages() {
    var y = S.year, y1 = String(+y + 1), hasil = S.hasil || "unknown", h = S.harta || {};
    var married = S.ptkp.charAt(0) === "K", deps = +S.ptkp.slice(-1);
    var list = [];

    list.push({ id: "siap", title: "Persiapan dokumen", steps: [
      S.gate.bp === "ya" ? null : { id: "siap-bp", title: "Siapkan bukti potong dari kantor", body: "<p>Bukti potong <b>BP A1</b> (pegawai swasta/BUMN) atau <b>BP A2</b> (PNS, TNI, Polri, pejabat negara). Bisa diunduh sendiri di Coretax:</p><p>" + path("eBUPOT", "Bukti Potong Saya", "BP A1 / BP A2") + "</p><p>Pilih masa dan tahun terbit bukti potong, klik " + b("Cari") + " (pakai " + b("Refresh") + " bila belum muncul), lalu klik ikon " + b("PDF") + " untuk mengunduh.</p>", img: [32, 34], optional: true },
      { id: "siap-harta", title: "Catat harta dan utang per 31 Desember " + y, body: "<p>Siapkan nomor rekening dan saldo akhir tahun, data kendaraan, tanah/bangunan, investasi, serta sisa pokok utang per 31 Desember " + y + ".</p>", img: [23] },
      married || deps ? { id: "siap-kel", title: "Pastikan tanggungan sudah tercatat", body: "<p>Daftar anggota keluarga di SPT diambil otomatis dari <b>Data Unit Keluarga</b> yang berstatus <b>Tanggungan</b>. Periksa atau ubah lewat:</p><p>" + path("Portal Saya", "Profil Saya", "Informasi Umum", "Edit", "Unit Pajak Keluarga") + "</p>", img: [22] } : null
    ] });

    list.push({ id: "login", title: "Login Coretax", steps: [
      { id: "login-1", title: "Masuk ke coretaxdjp.pajak.go.id", body: "<p>Isi <b>ID Pengguna</b> dengan NIK 16 digit, isi <b>Kata Sandi</b>, centang " + b("Saya bukan robot") + ", lalu klik " + b("Masuk") + ".</p><p class=\"pl-tip\">Lupa kata sandi? Pakai fitur <a href=\"lupa-password-coretax.html\">Lupa Kata Sandi</a>.</p>", img: [26] }
    ] });

    if (S.gate.tte !== "ya") list.push({ id: "ko", title: "Kode Otorisasi DJP", steps: S.ko === "have" ? [
      { id: "ko-cek", title: "Cek status sertifikat digital Anda", body: "<p>Anda sudah punya Kode Otorisasi. Pastikan statusnya <b>VALID</b> dan Anda ingat passphrase-nya:</p><p>" + path("Portal Saya", "Profil Saya", "Nomor Identifikasi Eksternal", "Sertifikat Digital") + "</p><p>Bila masih INVALID, klik " + b("Periksa Status") + ". Lupa passphrase? Ubah jawaban di atas menjadi “Belum / lupa” untuk melihat cara membuat ulang.</p>", img: [29] }
    ] : [
      { id: "ko-1", title: "Buka formulir permintaan", body: "<p>" + path("Portal Saya", "Permintaan Kode Otorisasi/Sertifikat Elektronik") + "</p><p>Gulir ke bawah sampai formulir permintaan.</p>", img: [27] },
      { id: "ko-2", title: "Buat passphrase lalu simpan", body: "<p>Pilih " + b("Kode Otorisasi DJP") + ", buat passphrase, centang <b>Pernyataan</b>, lalu klik " + b("Simpan") + " sampai muncul “Sertifikat Digital Berhasil Dibuat!”.</p><p class=\"pl-tip\">Passphrase minimal 8 karakter: ada huruf besar, huruf kecil, angka, dan karakter khusus seperti ! @ # % ^ & *. Catat di tempat aman; passphrase dipakai saat tanda tangan SPT.</p>", img: [28] },
      { id: "ko-3", title: "Validasi statusnya", body: "<p>" + path("Portal Saya", "Profil Saya", "Nomor Identifikasi Eksternal", "Sertifikat Digital") + "</p><p>Jika status <b>INVALID</b>, klik " + b("Periksa Status") + " sampai muncul notifikasi berhasil.</p>", img: [29] },
      { id: "ko-4", title: "Refresh, lalu klik Menghasilkan", body: "<p>Muat ulang (refresh) browser, lalu klik " + b("Menghasilkan") + ". Setelah itu Anda sudah bisa menandatangani dokumen secara elektronik di Coretax.</p>", img: [30] }
    ] });

    list.push({ id: "konsep", title: "Buat Konsep SPT", steps: S.konsep === "exists" ? [
      { id: "konsep-edit", title: "Buka konsep yang sudah ada", body: "<p>" + path("SPT", "Surat Pemberitahuan (SPT)", "Konsep SPT") + "</p><p>Cari SPT Tahunan PPh Orang Pribadi periode Januari–Desember " + y + ", lalu klik ikon " + b("Pensil") + ". Jangan membuat konsep baru untuk periode yang sama.</p>", img: [45] }
    ] : [
      { id: "konsep-1", title: "Masuk ke daftar Konsep SPT", body: "<p>" + path("SPT", "Surat Pemberitahuan (SPT)", "Konsep SPT", "Buat Konsep SPT") + "</p><p class=\"pl-tip\">Pastikan belum ada konsep SPT dengan jenis dan periode yang sama. Kalau sudah ada, langsung edit konsep tersebut.</p>", img: [41] },
      { id: "konsep-2", title: "Pilih jenis SPT", body: "<p>Pilih " + b("PPh Orang Pribadi") + ", lalu klik " + b("Lanjut") + ".</p>", img: [42] },
      { id: "konsep-3", title: "Pilih periode", body: "<p>Pilih " + b("SPT Tahunan") + ", periode <b>Januari – Desember " + y + "</b>, lalu klik " + b("Lanjut") + ".</p><p class=\"pl-tip\">Periode tidak muncul? Konsepnya sudah pernah dibuat, atau tahun pajaknya belum berakhir.</p>", img: [43] },
      { id: "konsep-4", title: "Pilih model Normal", body: "<p>Pilih model SPT " + b("Normal") + ", lalu klik " + b("Buat Konsep SPT") + ".</p>", img: [44] },
      { id: "konsep-5", title: "Buka konsep untuk diisi", body: "<p>Konsep berhasil dibuat. Klik ikon " + b("Pensil") + " pada baris konsep tersebut untuk mulai mengisi.</p>", img: [45] }
    ] });

    var zakat = S.zakat === "ya";
    var e11 = hasil === "nihil" ? "Angka ini seharusnya <b>0 (Nihil)</b>." : hasil === "kb" ? "Angka ini seharusnya <b>positif (kurang bayar)</b>; nilainya harus dibayar sebelum SPT dilaporkan." : hasil === "lb" ? "Angka ini seharusnya <b>negatif (lebih bayar)</b>." : "0 berarti Nihil, positif berarti kurang bayar, negatif berarti lebih bayar.";
    var gBody = hasil === "lb"
      ? "<p>Bagian F hanya untuk SPT pembetulan, lewati. Karena lebih bayar, <b>Bagian G</b> aktif: pilih mekanisme " + b("Pemeriksaan") + " atau " + b("Pengembalian Pendahuluan") + ", lalu pilih rekening yang sudah tercatat di Profil Coretax Anda.</p><p class=\"pl-tip\">Lebih bayar karena penghasilan tidak diisi lengkap tidak dianggap kelebihan pembayaran. Periksa ulang semua penghasilan dan bukti potong sebelum memilih.</p>"
      : hasil === "unknown"
        ? "<p>Bagian F hanya untuk SPT pembetulan, lewati. <b>Bagian G</b> hanya aktif bila hasilnya lebih bayar: pilih " + b("Pemeriksaan") + " atau " + b("Pengembalian Pendahuluan") + " dan rekening dari Profil Coretax.</p>"
        : "<p>Lewati <b>Bagian F</b> (khusus SPT pembetulan) dan <b>Bagian G</b> (khusus lebih bayar).</p>";

    list.push({ id: "induk", title: "Isi Induk SPT", steps: [
      { id: "induk-head", title: "Header: pilih metode, lalu Posting SPT", body: "<p>Metode pembukuan/pencatatan: pilih " + b("Pencatatan") + ". Sumber penghasilan: pilih " + b("Pekerjaan") + ".</p><p>Lalu klik " + b("Posting SPT") + ". Tombol ini <b>wajib</b> ditekan sebelum mengisi, untuk menarik data harta, utang, anggota keluarga, bukti potong, dan pembayaran dari Coretax.</p>", img: [49] },
      { id: "induk-id", title: "Periksa identitas", body: "<p>Identitas terisi otomatis dari profil. " + (married ? "Status kewajiban perpajakan suami-istri <b>biarkan kosong</b> (tidak memilih pisah harta atau memilih terpisah)." : "Periksa NPWP, nama, nomor telepon, dan email.") + "</p>", img: [50] },
      { id: "induk-b", title: "B. Ikhtisar Penghasilan Neto", body: "<ul class=\"pl-qa\">" + q("1a", "Penghasilan dalam negeri dari pekerjaan", YA) + q("1b", "Penghasilan dari usaha atau pekerjaan bebas", TIDAK) + q("1c", "Penghasilan dalam negeri lainnya", TIDAK) + q("1d", "Penghasilan luar negeri", TIDAK) + "</ul><p class=\"pl-tip\">Setiap jawaban Ya membuka lampiran terkait. Angka di 1a harus sama dengan penghasilan neto di bukti potong A1/A2.</p>", img: [51] },
      { id: "induk-c", title: "C. Penghitungan Pajak Terutang", body: "<ul class=\"pl-qa\">" + q("3", "Pengurang penghasilan neto (zakat/sumbangan keagamaan wajib)", zakat ? YA : TIDAK) + q("PTKP", "Status PTKP per 1 Januari", '<span class="pl-ans is-val">' + S.ptkp + "</span>") + q("", "Pengurang PPh terutang", TIDAK) + "</ul>" + (zakat ? "<p class=\"pl-tip\">Isi rincian zakat pada bagian yang terbuka dan simpan bukti setornya. Pastikan lembaganya terdaftar: <a href=\"badan-lembaga-per4pj2026.html\">Cek Lembaga Zakat</a>.</p>" : "") + "<p class=\"pl-tip\">Isian berwarna abu-abu dihitung sistem; cukup periksa angkanya.</p>", img: [52] },
      { id: "induk-d", title: "D. Kredit Pajak", body: "<ul class=\"pl-qa\">" + q("10a", "Ada PPh yang telah dipotong/dipungut pihak lain", YA) + q("10b", "STP PPh Pasal 25", '<span class="pl-ans is-val">biarkan 0</span>') + q("10d", "Pengembalian/pengurangan kredit PPh luar negeri", TIDAK) + "</ul><p class=\"pl-tip\">Setelah 10a dijawab Ya, total kredit pajak diambil dari L-1 Bagian E. Angkanya harus sama dengan PPh 21 di bukti potong.</p>", img: [53] },
      { id: "induk-e", title: "E. PPh Kurang/Lebih Bayar", body: "<p>Lihat angka <b>11a</b> dan <b>11c</b>. " + e11 + "</p>", img: [53] },
      { id: "induk-fg", title: "F dan G", body: gBody, img: [54] },
      { id: "induk-h", title: "H. Angsuran PPh Pasal 25", body: "<ul class=\"pl-qa\">" + q("13a", "Pertanyaan angsuran PPh Pasal 25", TIDAK) + q("13b", "", TIDAK) + q("13c", "", TIDAK) + "</ul><p class=\"pl-tip\">Karyawan murni tidak wajib mengisi angsuran PPh Pasal 25.</p>", img: [55] },
      { id: "induk-i", title: "I. Pernyataan Transaksi Lainnya", body: "<ul class=\"pl-qa\">" + q("", "Memiliki utang", S.utang === "ya" ? YA : S.utang === "tidak" ? TIDAK : '<span class="pl-ans is-val">sesuai kondisi</span>') + q("", "Penghasilan yang dikenai PPh final", TIDAK) + q("", "Penghasilan bukan objek pajak", TIDAK) + q("", "Dividen luar negeri sebagai bukan objek pajak", TIDAK) + "</ul><p class=\"pl-tip\">Punya bunga deposito, hadiah undian, atau penghasilan final lain? Jawabannya Ya, dan isiannya belum dipandu di versi ini.</p>", img: [56] },
      { id: "induk-j", title: "J. Lampiran Tambahan", body: "<p>Jawab " + TIDAK + " pada seluruh pertanyaan.</p>", img: [57] }
    ] });

    var lamp = [{ id: "l1-buka", title: "Buka tab L-1", body: "<p>Di bagian atas formulir, klik tab " + b("L-1") + ".</p>", img: [60] },
      { id: "l1-lama", title: "Perbarui harta yang sudah terisi", body: "<p>Harta dari SPT tahun lalu ikut tertarik saat Posting SPT. Klik ikon " + b("Pensil") + " untuk memperbarui nilainya sesuai kondisi 31 Desember " + y + ", atau ikon " + b("Sampah") + " untuk harta yang sudah tidak dimiliki.</p>", img: [61] }];
    if (h.kas) lamp.push({ id: "l1-kas", title: "Harta: Kas dan Setara Kas", body: "<p>Di kategori <b>Kas dan Setara Kas</b>, klik " + b("+ Tambah") + " untuk tiap rekening yang belum ada. Isi deskripsi, nomor rekening, atas nama, nama bank, lokasi, tahun perolehan, dan saldo per 31 Desember, lalu " + b("Simpan") + ".</p><p class=\"pl-tip\">Tahun perolehan kas dan setara kas diisi <b>" + y + "</b> (tahun SPT), bukan tahun rekening dibuka.</p>", img: [61, 62] });
    if (h.piutang) lamp.push({ id: "l1-piutang", title: "Harta: Piutang", body: "<p>Klik " + b("+ Tambah") + " di kategori <b>Piutang</b>. Isi identitas peminjam (nama/NIK/NPWP), tahun mulai pinjaman, dan sisa saldo per 31 Desember, lalu " + b("Simpan") + ".</p>", img: [61] });
    if (h.investasi) lamp.push({ id: "l1-inv", title: "Harta: Investasi/Sekuritas", body: "<p>Klik " + b("+ Tambah") + " di kategori <b>Investasi/Sekuritas</b>. Isi penerbit, nomor akun (rekening efek, polis, kontrak), harga dan tahun perolehan, serta nilai saat ini (misalnya NAB atau harga pasar akhir tahun), lalu " + b("Simpan") + ".</p>", img: [61] });
    if (h.bergerak) lamp.push({ id: "l1-gerak", title: "Harta: Harta Bergerak", body: "<p>Klik " + b("+ Tambah") + " di kategori <b>Harta Bergerak</b>. Isi tipe, merek/model, nomor polisi, kepemilikan, tahun dan harga perolehan, serta nilai saat ini, lalu " + b("Simpan") + ".</p><p class=\"pl-tip\">Nilai saat ini kendaraan bermotor dapat memakai NJKB.</p>", img: [63] });
    if (h.takbergerak) lamp.push({ id: "l1-tetap", title: "Harta: Harta Tidak Bergerak", body: "<p>Klik " + b("+ Tambah") + " di kategori <b>Harta Tidak Bergerak</b>. Isi data tanah/bangunan, tahun dan harga perolehan, serta nilai saat ini, lalu " + b("Simpan") + ".</p><p class=\"pl-tip\">Nilai saat ini dapat memakai nilai penilai publik, penilai DJP, atau nilai wajar menurut Anda.</p>", img: [61] });
    if (h.lainnya) lamp.push({ id: "l1-lain", title: "Harta: Harta Lainnya", body: "<p>Klik " + b("+ Tambah") + " di kategori <b>Harta Lainnya</b> untuk emas, barang koleksi, dan harta lain, lalu " + b("Simpan") + ".</p>", img: [61] });
    if (S.utang === "ya") lamp.push({ id: "l1-utang", title: "Utang pada akhir tahun", body: "<p>Utang lama yang masih ada: klik " + b("Pensil") + " dan perbarui sisa pokok serta bunga per 31 Desember " + y + ". Hapus yang sudah lunas. Utang baru: klik " + b("+ Tambah") + ", isi deskripsi, NPWP dan nama kreditur, negara, tahun peminjaman, dan saldo, lalu " + b("Simpan") + ".</p>", img: [64, 65] });
    lamp.push({ id: "l1-kel", title: "Daftar anggota keluarga", body: married || deps ? "<p>Terisi otomatis dari Unit Pajak Keluarga berstatus Tanggungan. Pastikan sesuai status <b>" + S.ptkp + "</b>. Jika belum sesuai, ubah lewat " + path("Portal Saya", "Profil Saya", "Informasi Umum", "Edit", "Unit Pajak Keluarga") + ", lalu klik Posting SPT lagi.</p>" : "<p>Untuk status TK/0, daftar ini boleh kosong (“Tidak ada data yang ditemukan”).</p>", img: [66] });
    lamp.push({ id: "l1-d", title: "Bagian D: penghasilan dari pekerjaan", body: "<p>Terisi otomatis dari bukti potong. Cocokkan <b>bruto</b> dan <b>neto</b> dengan bukti potong A1/A2 Anda. Nilai neto ini otomatis pindah ke Induk.</p>", img: [67] });
    lamp.push({ id: "l1-e", title: "Bagian E: daftar bukti potong, lalu Simpan Konsep", body: "<p>Pastikan PPh yang dipotong sama dengan bukti potong. Klik " + b("Simpan Konsep") + " agar isian tidak hilang, lalu gulir ke atas dan klik tab " + b("Induk") + ".</p>", img: [68] });
    lamp.push({ id: "l1-cek", title: "Verifikasi kalkulasi di Induk", body: "<p>Cek lagi angka <b>11a</b>: positif berarti kurang bayar, negatif berarti lebih bayar, 0 berarti Nihil. Pastikan semua penghasilan dan bukti potong sudah terekam sebelum melapor.</p>", img: [69] });
    list.push({ id: "lampiran", title: "Lampiran L-1", steps: lamp });

    var lapor = [];
    if (hasil === "lb") lapor.push({ id: "lapor-lb", title: "Lebih bayar? Teliti ulang dulu", body: "<p>Sandingkan kredit pajak yang masuk SPT dengan penghasilan yang dilaporkan. Pastikan tidak ada penghasilan yang terlewat sebelum melapor.</p>", img: [73] });
    lapor.push({ id: "lapor-k", title: "K. Pernyataan, lalu Bayar dan Lapor", body: "<p>Gulir ke bagian <b>K. Pernyataan</b>, centang kotak persetujuan, klik " + b("Simpan Konsep") + ", lalu klik " + b("Bayar dan Lapor") + ".</p>", img: [72] });
    if (hasil === "kb") lapor.push({ id: "lapor-bayar", title: "Lunasi kekurangan pajak", body: "<p>Ikuti pilihan pembayaran yang muncul: memakai saldo deposit pajak atau membuat kode billing. Kode setorannya <b>411125-200</b> (PPh Pasal 29 Orang Pribadi). Bayar paling lambat <b>31 Maret " + y1 + "</b>.</p><p class=\"pl-tip\"><a href=\"kap-kjs-per8tahun2026.html\">Cek KAP &amp; KJS</a> · <a href=\"hotnews/2026/12/coretax-pbk-deposit-non-fifo/#panduan-visual-pbk-deposit\">Panduan Pbk deposit</a></p>" });
    lapor.push({ id: "lapor-tutup", title: "Baca dan tutup pemberitahuan", body: "<p>Baca jendela Pemberitahuan dengan saksama, lalu klik " + b("X Tutup") + ".</p>", img: [74] });
    lapor.push({ id: "lapor-tte", title: "Tanda tangan dokumen", body: "<p>Pilih penyedia " + b("Kode Otorisasi DJP") + ", masukkan <b>passphrase</b> yang dibuat sebelumnya, lalu konfirmasi tanda tangan.</p><p class=\"pl-tip\">Lupa passphrase? Buat ulang lewat <a href=\"sertifikat-elektronik-coretax.html\">panduan Kode Otorisasi DJP</a>.</p>", img: [75] });
    lapor.push({ id: "lapor-bpe", title: "Cek SPT dilaporkan dan unduh BPE", body: "<p>Halaman pindah ke " + path("SPT", "SPT Dilaporkan") + ". Dari sini Anda bisa melihat SPT, mengirim ulang atau melihat <b>Bukti Penerimaan Elektronik (BPE)</b>, dan mengunduh PDF Induk SPT. BPE juga dikirim ke email.</p>", img: [76, 77] });
    list.push({ id: "lapor", title: "TTE & Lapor SPT", note: "Batas lapor" + (hasil === "kb" ? " dan bayar" : "") + ": 31 Maret " + y1 + ".", steps: lapor });

    list.forEach(function (st) { st.steps = st.steps.filter(Boolean); });
    return list;
  }

  function fig(nums) {
    if (!nums || !nums.length) return "";
    return '<details class="pl-fig"><summary>Lihat contoh layar</summary><div class="pl-fig-row">' + nums.map(function (n) {
      var src = IMG + n + ".webp";
      return '<figure><a href="' + src + '" target="_blank" rel="noopener"><img src="' + src + '" loading="lazy" width="1600" height="900" alt="Contoh layar Coretax, salindia ' + n + ' materi edukasi DJP"></a><figcaption>Salindia ' + n + " · materi edukasi DJP · ketuk untuk memperbesar</figcaption></figure>";
    }).join("") + "</div></details>";
  }

  var CURRENT = [];
  function renderStages() {
    CURRENT = stages();
    $("#plStages").innerHTML = CURRENT.map(function (st, i) {
      return '<section class="pl-stage" id="tahap-' + st.id + '"><header class="pl-stage-head"><span class="pl-stage-no">' + (i + 1) + '</span><div><h2>' + st.title + '</h2><p data-meta="' + st.id + '">' + meta(st) + "</p></div></header><ol class=\"pl-steplist\">" + st.steps.map(function (s) {
        var on = !!S.done[s.id];
        return '<li class="pl-step' + (on ? " is-done" : "") + '"><label class="pl-check"><input type="checkbox" data-step="' + s.id + '"' + (on ? " checked" : "") + '><span class="pl-box" aria-hidden="true"></span><span class="pl-step-title">' + s.title + (s.optional ? ' <em>opsional</em>' : "") + '</span></label><div class="pl-step-body">' + s.body + fig(s.img) + "</div></li>";
      }).join("") + "</ol></section>";
    }).join("");
    updateCounts();
  }

  function meta(st) {
    var d = st.steps.filter(function (s) { return S.done[s.id]; }).length;
    return d + " dari " + st.steps.length + " langkah" + (st.note ? " · " + st.note : "");
  }

  function updateCounts() {
    var total = 0, done = 0;
    $("#plToc").innerHTML = CURRENT.map(function (st, i) {
      var d = st.steps.filter(function (s) { return S.done[s.id]; }).length;
      total += st.steps.length; done += d;
      var m = document.querySelector('[data-meta="' + st.id + '"]');
      if (m) m.textContent = meta(st);
      return '<li class="' + (d === st.steps.length ? "is-done" : "") + '"><a href="#tahap-' + st.id + '"><span>' + (i + 1) + "</span>" + st.title + "<small>" + d + "/" + st.steps.length + "</small></a></li>";
    }).join("");
    $("#plBar").style.width = (total ? (done / total) * 100 : 0).toFixed(1) + "%";
    $("#plCount").textContent = done + " dari " + total + " langkah selesai";
    if (total && done === total && window.kabayanTrack) window.kabayanTrack("alat/panduan-lapor-spt/selesai", { once: true });
  }

  function renderAll() { renderGate(); renderQs(); renderScope(); renderStages(); }

  document.addEventListener("click", function (e) {
    var gb = e.target.closest("[data-gate]");
    if (gb) {
      var gid = gb.dataset.gate;
      S.gate[gid] = gb.dataset.v;
      if (gid === "login" && gb.dataset.v === "ya") delete S.gate.loginWhy;
      save(); var wasReady = !$("#plFlow").hidden; renderGate(); renderStages();
      if (!wasReady && gateReady()) { var pf = $(".pl-profile"); if (pf) pf.scrollIntoView({ behavior: "smooth", block: "start" }); }
      else { var f = document.querySelector('.pl-gate-item.is-open .pl-chip[aria-pressed="true"]') || document.querySelector(".pl-gate-item.is-open .pl-chip"); if (f) f.focus({ preventScroll: true }); }
      return;
    }
    var ge = e.target.closest("[data-gate-edit]");
    if (ge) { var k = ge.dataset.gateEdit, idx = GATE.map(function (g) { return g.id; }).indexOf(k); GATE.slice(idx).forEach(function (g) { delete S.gate[g.id]; }); if (k === "login") delete S.gate.loginWhy; save(); renderGate(); renderStages(); return; }
    var chip = e.target.closest(".pl-chip");
    if (chip) {
      var Q = QUESTIONS.filter(function (x) { return x.id === chip.dataset.q; })[0];
      if (Q.type === "many") { S[Q.id] = S[Q.id] || {}; S[Q.id][chip.dataset.v] = !S[Q.id][chip.dataset.v]; }
      else S[Q.id] = chip.dataset.v;
      save(); renderQs(); renderScope(); renderStages();
      var again = document.querySelector('.pl-chip[data-q="' + chip.dataset.q + '"][data-v="' + chip.dataset.v + '"]');
      if (again) again.focus();
      return;
    }
    if (e.target.id === "plReset") {
      if (!window.confirm("Hapus semua jawaban dan centang?")) return;
      S = defaults(); save(); renderAll(); return;
    }
    if (e.target.id === "plUncheck") { if (!window.confirm("Hapus semua centang?")) return; S.done = {}; save(); renderStages(); return; }
    if (e.target.id === "plPrint") { window.print(); }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.matches("select[data-q]")) { S[t.dataset.q] = t.value; save(); renderStages(); return; }
    if (t.matches("input[data-step]")) {
      if (t.checked) S.done[t.dataset.step] = true; else delete S.done[t.dataset.step];
      save();
      if (window.kabayanTrack) window.kabayanTrack("alat/panduan-lapor-spt/mulai", { once: true });
      t.closest(".pl-step").classList.toggle("is-done", t.checked);
      updateCounts();
    }
  });

  renderAll();
})();
