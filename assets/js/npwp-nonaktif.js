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
})();
