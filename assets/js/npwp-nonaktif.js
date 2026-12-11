/* =========================================================
   KABAYAN — NPWP NONAKTIF
   Cek cepat: pilih situasi → arahan umum.
   ========================================================= */
(function () {
  "use strict";

  var CASES = {
    "berhenti-usaha": {
      tone: "yes",
      kicker: "Kriteria 1",
      title: "Dapat mengajukan NPWP nonaktif",
      text: "OP yang berhenti usaha atau pekerjaan bebas sehingga tidak lagi memenuhi syarat objektif dapat mengajukan penetapan nonaktif. Pastikan tidak ada penghasilan lain di atas PTKP yang membuat Anda tetap wajib lapor."
    },
    "tidak-bekerja": {
      tone: "yes",
      kicker: "Kriteria 2",
      title: "Dapat mengajukan NPWP nonaktif",
      text: "OP yang tidak berusaha atau bekerja bebas dan belum/tidak berpenghasilan, atau penghasilannya di bawah PTKP, memenuhi kriteria nonaktif. Ajukan lewat Coretax: Portal Saya → Perubahan Status → Penetapan Wajib Pajak Nonaktif."
    },
    "pensiun": {
      tone: "no",
      kicker: "Periksa penghasilan",
      title: "Belum tentu bisa nonaktif",
      text: "Uang pensiun tetap merupakan penghasilan. Jika total penghasilan setahun masih di atas PTKP, kriteria 2 tidak terpenuhi dan NPWP sebaiknya tetap aktif. Jika di bawah PTKP, Anda dapat mengajukan nonaktif."
    },
    "istri": {
      tone: "yes",
      kicker: "Kriteria 6",
      title: "Nonaktifkan NPWP istri, lalu cek DUK suami",
      text: "Ajukan penetapan nonaktif dari akun Coretax istri dengan alasan wanita kawin yang memilih menggabungkan penghitungan pajak dengan suami. Pastikan juga NIK istri tercatat sebagai Tanggungan di DUK suami. Jika per 25 Januari 2026 istri sudah tercatat sebagai tanggungan di DUK suami, NPWP-nya kemungkinan sudah dinonaktifkan secara massal."
    },
    "luar-negeri": {
      tone: "yes",
      kicker: "Kriteria 3 atau 4",
      title: "Dapat mengajukan NPWP nonaktif",
      text: "WNI yang berniat menjadi Subjek Pajak Luar Negeri tetapi belum memenuhi syaratnya, atau yang sudah menjadi SPLN, termasuk kriteria nonaktif. Siapkan dokumen yang menunjukkan keberadaan Anda di luar negeri."
    },
    "meninggal": {
      tone: "other",
      kicker: "Arah lain",
      title: "Umumnya ditempuh melalui penghapusan NPWP",
      text: "Kematian bersifat permanen, sehingga yang relevan biasanya penghapusan NPWP oleh ahli waris. Jika ada warisan yang belum terbagi, kewajibannya dijalankan memakai NPWP pewaris sampai warisan dibagi."
    },
    "badan": {
      tone: "yes",
      kicker: "Kriteria 7",
      title: "Nonaktif selama penghapusan belum selesai",
      text: "Badan yang tidak lagi memenuhi syarat subjektif dan objektif dapat ditetapkan nonaktif selama penghapusan NPWP belum dilakukan atau masih diproses. Untuk penutupan permanen, siapkan juga permohonan penghapusan NPWP."
    }
  };

  function init() {
    var root = document.getElementById("npnChecker");
    var result = document.getElementById("npnCheckerResult");
    if (!root || !result) return;

    var buttons = Array.prototype.slice.call(root.querySelectorAll("[data-npn-case]"));

    function el(tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      return node;
    }

    function show(key) {
      var data = CASES[key];
      if (!data) return;

      buttons.forEach(function (btn) {
        var active = btn.getAttribute("data-npn-case") === key;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      result.className = "npn-checker-result is-" + data.tone;
      result.innerHTML = "";
      result.appendChild(el("span", "npn-result-kicker", data.kicker));
      result.appendChild(el("h3", "", data.title));
      result.appendChild(el("p", "", data.text));
      result.hidden = false;
    }

    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", function () {
        show(btn.getAttribute("data-npn-case"));
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  /* ---------- Panduan visual (slideshow PDF Tata Cara Penonaktifan NPWP) ---------- */
  var SLIDES = [
    ["Tata Cara Penonaktifan NPWP", "Tutorial ini untuk Wajib Pajak orang pribadi penduduk yang NIK-nya sudah teraktivasi sebagai NPWP."],
    ["Buka Coretax DJP", "Buka coretaxdjp.pajak.go.id [1], kemudian tekan tombol Lanjutkan ke Login [2]."],
    ["Masuk ke akun Coretax", "Isi NIK [3] dan password Coretax [4], centang verifikasi [5], lalu tekan Masuk [6]."],
    ["Buka menu penonaktifan", "Pilih Portal Saya [7], kemudian Perubahan Status [8], lalu Penetapan Wajib Pajak Nonaktif [9]."],
    ["Gulir ke kolom Detail", "Beberapa kolom sudah terisi otomatis. Gulir ke bawah sampai menemukan kolom Detail."],
    ["Pilih alasan nonaktif", "Pilih alasan penetapan nonaktif yang sesuai [10], misalnya wanita kawin yang memilih menggabungkan penghitungan pajak dengan suami."],
    ["Unggah dokumen pendukung", "Tekan Unggah File [11] untuk melampirkan dokumen pendukung alasan permohonan dalam format PDF."],
    ["Pilih file PDF", "Tekan Pilih File [12], lalu pilih dokumen yang sudah disiapkan, misalnya Kartu Keluarga atau Buku Nikah untuk alasan gabung dengan suami."],
    ["Simpan dokumen", "Setelah file dipilih, tekan Simpan [13]."],
    ["Centang pernyataan dan simpan", "Jika unggahan berhasil, muncul notifikasi sukses [14]. Centang Pernyataan [15], lalu tekan Simpan [16]."],
    ["Permohonan terkirim", "Jika permohonan berhasil dikirim, akan muncul notifikasi seperti pada gambar [17]."],
    ["Unduh bukti tanda terima", "Nomor kasus terbentuk dan akan diproses KPP terdaftar. Unduh Bukti Tanda Terima [18] bila dibutuhkan."],
    ["Contoh bukti tanda terima", "Contoh Bukti Tanda Terima Permohonan Penetapan Wajib Pajak Nonaktif yang diajukan secara daring melalui Portal Wajib Pajak."],
    ["Tunggu keputusan", "Keputusan persetujuan atau penolakan terbit paling lama 5 hari kerja sejak bukti penerimaan diterbitkan."],
    ["Buka Kasus Saya", "Untuk memantau permohonan, pilih Portal Saya [19], lalu Kasus Saya [20]."],
    ["Muat daftar kasus", "Tekan Refresh [21] untuk menampilkan kasus yang Anda miliki."],
    ["Pilih kasus penonaktifan", "Cari kasus Penetapan Wajib Pajak Nonaktif, lalu tekan Pilih [22] untuk melihat detail dan status penyelesaian."],
    ["Periksa status kasus", "Perhatikan status penyelesaian permohonan [23]."],
    ["Cek status NPWP", "Jika permohonan disetujui, status NPWP dapat dilihat di Profil Saya [24] → Status NWP [25]."],
    ["Proses selesai", "Surat Penetapan Nonaktif dikirim ke email terdaftar dan dapat diunduh melalui Portal Saya → Dokumen Saya."]
  ];

  function initVisualGuide() {
    var root = document.getElementById("npnVisualGuide");
    if (!root) return;
    var image = document.getElementById("npnVisualGuideImage");
    var title = document.getElementById("npnVisualGuideTitle");
    var caption = document.getElementById("npnVisualGuideCaption");
    var current = document.getElementById("npnVisualGuideCurrent");
    var total = document.getElementById("npnVisualGuideTotal");
    var progress = document.getElementById("npnVisualGuideProgress");
    var prev = document.getElementById("npnSlidePrev");
    var next = document.getElementById("npnSlideNext");
    if (!image || !title || !caption || !current || !progress || !prev || !next) return;

    var base = root.getAttribute("data-slide-base") || "/assets/img/npwp-nonaktif/panduan/";
    var index = 0;
    var startX = null;
    var startY = null;

    function url(i) {
      return base + "npn-slide-" + (i < 9 ? "0" : "") + (i + 1) + ".webp";
    }
    function preload(i) {
      if (i < 0 || i >= SLIDES.length) return;
      var img = new Image();
      img.src = url(i);
    }
    function render() {
      var slide = SLIDES[index];
      image.src = url(index);
      image.alt = "Slide " + (index + 1) + " dari " + SLIDES.length + ": " + slide[0];
      title.textContent = slide[0];
      caption.textContent = slide[1];
      current.textContent = String(index + 1);
      if (total) total.textContent = String(SLIDES.length);
      progress.style.width = ((index + 1) / SLIDES.length) * 100 + "%";
      prev.disabled = index === 0;
      next.disabled = index === SLIDES.length - 1;
      preload(index - 1);
      preload(index + 1);
    }
    function goTo(i) {
      var target = Math.max(0, Math.min(SLIDES.length - 1, i));
      if (target === index) return;
      index = target;
      render();
    }

    prev.addEventListener("click", function () { goTo(index - 1); });
    next.addEventListener("click", function () { goTo(index + 1); });

    root.addEventListener("keydown", function (event) {
      var keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: SLIDES.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      goTo(keys[event.key]);
    });

    var frame = root.querySelector(".npn-visual-guide-frame");
    if (frame) {
      frame.addEventListener("touchstart", function (event) {
        var t = event.changedTouches && event.changedTouches[0];
        if (!t) return;
        startX = t.clientX;
        startY = t.clientY;
      }, { passive: true });
      frame.addEventListener("touchend", function (event) {
        var t = event.changedTouches && event.changedTouches[0];
        if (!t || startX === null) return;
        var dx = t.clientX - startX;
        var dy = t.clientY - startY;
        startX = startY = null;
        if (Math.abs(dx) < 42 || Math.abs(dx) <= Math.abs(dy)) return;
        goTo(index + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVisualGuide);
  } else {
    initVisualGuide();
  }
})();
