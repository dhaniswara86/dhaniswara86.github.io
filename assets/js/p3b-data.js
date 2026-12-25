/*
 * Data tarif P3B (Persetujuan Penghindaran Pajak Berganda) Indonesia.
 * Sumber: tabel "Tarif Tax Treaty (P3B)" di pajak.go.id
 * (Pajak Internasional > Tax Treaty > Tarif Tax Treaty), diakses 25 Desember 2026.
 *
 * Kolom tiap versi:
 *   bpt  : tarif Branch Profit Tax (angka) atau null; bptText untuk keterangan
 *   kbh  : kolom "Pengecualian untuk perusahaan dengan Kontrak Bagi Hasil" (Ya/Tidak/Tidak ada)
 *   dp   : dividen portofolio      dd : dividen kepemilikan langsung
 *   dThr : ambang kepemilikan langsung (%) untuk dd; null = tidak disebut di tabel DJP
 *   dNote: syarat kepemilikan menurut catatan kaki DJP
 *   ig/is: bunga tarif umum / tarif khusus     isNote: catatan tarif khusus bunga
 *   rg/rs: royalti tarif umum / tarif khusus   rsNote: catatan tarif khusus royalti
 */
window.P3B_SOURCE = {
  label: "Tabel Tarif Tax Treaty (P3B), Direktorat Jenderal Pajak",
  url: "https://pajak.go.id/id/pajak-internasional/tax-treaty?tab=tarif",
  accessed: "25 Desember 2026"
};

(function () {
  var N25 = "Penerima dividen adalah perusahaan (bukan persekutuan) yang memiliki modal langsung paling sedikit 25% pada perusahaan pembayar dividen.";
  var C25 = "Penerima dividen adalah perusahaan yang memiliki modal langsung paling sedikit 25% pada perusahaan pembayar dividen.";
  var C20 = "Penerima dividen adalah perusahaan yang memiliki modal langsung paling sedikit 20% pada perusahaan pembayar dividen.";
  var ROY = function (n) { return "DJP mencatat ada perbedaan tarif atas royalti dalam P3B RI–" + n + ". Tarif khusus berlaku untuk jenis royalti tertentu; cocokkan dengan naskah P3B."; };

  function v(o) {
    return Object.assign({ label: "", bpt: null, bptText: "", kbh: "Tidak ada", dp: 20, dd: 20, dThr: null, dNote: "", ig: 20, is: null, isNote: "", rg: 20, rs: null, rsNote: "", note: "" }, o);
  }

  window.P3B_DATA = [
    { iso: "DZ", n: "Aljazair", en: "Algeria", a: "algeria aljazair", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "AU", n: "Australia", en: "Australia", a: "aussie", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 10, rg: 15, rs: 10, rsNote: "Royalti atas penggunaan atau hak menggunakan peralatan industri, komersial, dan ilmiah, serta perolehan informasi atau pengetahuan di bidang ilmiah, teknis, atau komersial." })] },
    { iso: "AT", n: "Austria", en: "Austria", a: "", v: [v({ bpt: 12, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "BD", n: "Bangladesh", en: "Bangladesh", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "BE", n: "Belgia", en: "Belgium", a: "belgium", v: [v({ bpt: 15, kbh: "Tidak", dp: 15, dd: 15, ig: 10, rg: 10 })] },
    { iso: "BN", n: "Brunei Darussalam", en: "Brunei", a: "brunei", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "BG", n: "Bulgaria", en: "Bulgaria", a: "", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 10, rg: 10 })] },
    { iso: "CA", n: "Kanada", en: "Canada", a: "canada", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "CZ", n: "Republik Ceko", en: "Czech Republic", a: "ceko czech cekoslowakia", v: [v({ bpt: 12.5, kbh: "Ya", dp: 15, dd: 10, dThr: 20, dNote: C20, ig: 12.5, rg: 12.5 })] },
    { iso: "CN", n: "Tiongkok", en: "China", a: "china cina rrt rrc tiongkok", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "DK", n: "Denmark", en: "Denmark", a: "denmark", v: [v({ bpt: 15, kbh: "Ya", dp: 20, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15 })] },
    { iso: "EG", n: "Mesir", en: "Egypt", a: "egypt", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "FI", n: "Finlandia", en: "Finland", a: "finland", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15, rs: 10, rsNote: "Tarif 10% untuk hak cipta karya sastra, seni, atau ilmiah, termasuk film sinematografi serta film atau rekaman untuk siaran televisi atau radio. Tarif 15% untuk paten, merek dagang, desain atau model, rencana, formula atau proses rahasia, peralatan industri/komersial/ilmiah, dan informasi pengalaman di bidang tersebut." })] },
    { iso: "FR", n: "Prancis", en: "France", a: "perancis france", v: [v({ bpt: 10, kbh: "Tidak", dp: 15, dd: 10, dThr: 25, dNote: C25, ig: 15, is: 10, isNote: "DJP mencatat ada perbedaan tarif atas bunga dalam P3B RI–Prancis. Tarif 10% berlaku untuk jenis bunga tertentu; cocokkan dengan naskah P3B.", rg: 10 })] },
    { iso: "DE", n: "Jerman", en: "Germany", a: "germany deutschland", jasa: { rate: 7.5, note: "Imbalan jasa teknik dikenai pajak 7,5% dari imbalan bruto (Pasal 12 P3B RI–Jerman)." }, v: [v({ bpt: 10, kbh: "Tidak", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15, rs: 10, rsNote: ROY("Jerman") })] },
    { iso: "HK", n: "Hong Kong", en: "Hong Kong", a: "hongkong", v: [v({ bpt: 5, kbh: "Ya", dp: 10, dd: 5, ig: 10, rg: 5 })] },
    { iso: "HU", n: "Hungaria", en: "Hungary", a: "hungary", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "IN", n: "India", en: "India", a: "", v: [
      v({ label: "Renegosiasi (per 2017)", bpt: 15, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10, note: "Laba dari pengoperasian kapal laut dalam lalu lintas internasional yang diperoleh penduduk India dapat dipajaki di Indonesia dengan pengurangan 50%." }),
      v({ label: "Baris awal di tabel DJP", bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: "Penerima dividen adalah perusahaan yang memiliki paling sedikit 25% saham pada perusahaan pembayar dividen.", ig: 10, rg: 15 })
    ] },
    { iso: "IT", n: "Italia", en: "Italy", a: "italy", v: [v({ bpt: 12, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15, rs: 10, rsNote: ROY("Italia") })] },
    { iso: "IR", n: "Iran", en: "Iran", a: "", v: [v({ bpt: 7, kbh: "Tidak ada", dp: 7, dd: 7, ig: 10, rg: 12 })] },
    { iso: "JP", n: "Jepang", en: "Japan", a: "japan nippon", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: "Penerima dividen adalah perusahaan yang memiliki paling sedikit 25% saham pada perusahaan pembayar dividen selama 12 bulan sebelum akhir periode akuntansi tempat laba dibagikan.", ig: 10, rg: 10 })] },
    { iso: "JO", n: "Yordania", en: "Jordan", a: "jordan yordania", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "KR", n: "Korea Selatan", en: "Korea, Republic of", a: "korea selatan south korea korsel", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15 })] },
    { iso: "KP", n: "Korea Utara", en: "Korea, Democratic People's Republic of", a: "korea utara north korea korut dprk", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "HR", n: "Kroasia", en: "Croatia", a: "croatia", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "KW", n: "Kuwait", en: "Kuwait", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 5, rg: 20 })] },
    { iso: "LU", n: "Luksemburg", en: "Luxembourg", a: "luxembourg luxemburg", jasa: { rate: 10, note: "Catatan kaki DJP merujuk Pasal 12 P3B RI–Luksemburg: imbalan jasa teknik dikenai pajak 10%. Teks catatan DJP bercampur dengan Pakistan, jadi pastikan pada naskah P3B." }, v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 12.5 })] },
    { iso: "MY", n: "Malaysia", en: "Malaysia", a: "", v: [v({ bpt: 12.5, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "MA", n: "Maroko", en: "Morocco", a: "morocco", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "MX", n: "Meksiko", en: "Mexico", a: "mexico meksiko", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "MN", n: "Mongolia", en: "Mongolia", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "NL", n: "Belanda", en: "Netherlands", a: "netherlands holland dutch", v: [
      v({ label: "Renegosiasi (per 2017)", bpt: 10, kbh: "Tidak ada", dp: 15, dd: 5, ig: 10, is: 5, isNote: "Tabel DJP mencantumkan tarif khusus bunga 5% tanpa keterangan syarat; cocokkan dengan naskah P3B.", rg: 10, note: "DJP mencatat ada perbedaan tarif atas dividen dalam P3B RI–Belanda." }),
      v({ label: "Renegosiasi [1] di tabel DJP", bpt: 9, kbh: "Tidak", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10, note: "Tabel DJP juga mencantumkan baris renegosiasi [2] dengan BPT 10%." }),
      v({ label: "Baris awal di tabel DJP", bpt: 9, kbh: "Tidak", dp: 15, dd: 10, ig: 10, rg: 20 })
    ] },
    { iso: "NZ", n: "Selandia Baru", en: "New Zealand", a: "new zealand", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada", dp: 15, dd: 15, ig: 10, rg: 15 })] },
    { iso: "NO", n: "Norwegia", en: "Norway", a: "norway", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 10, rg: 15, rs: 10, rsNote: ROY("Norwegia") })] },
    { iso: "PK", n: "Pakistan", en: "Pakistan", a: "", jasa: { rate: 15, note: "Imbalan jasa teknik, termasuk jasa manajerial, teknik, dan konsultasi, dikenai pajak 15% (Pasal 13 P3B RI–Pakistan)." }, v: [v({ bpt: 10, kbh: "Tidak ada", dp: 15, dd: 10, dThr: 25, dNote: C25, ig: 15, rg: 15 })] },
    { iso: "PH", n: "Filipina", en: "Philippines", a: "philippines filipina", v: [v({ bpt: 20, kbh: "Tidak ada", dp: 20, dd: 15, dThr: 25, dNote: C25, ig: 15, is: 10, isNote: "DJP mencatat ada perbedaan tarif atas bunga dalam P3B RI–Filipina. Tarif 10% berlaku untuk jenis bunga tertentu; cocokkan dengan naskah P3B.", rg: 15 })] },
    { iso: "PL", n: "Polandia", en: "Poland", a: "poland", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 20, dNote: C20, ig: 10, rg: 15 })] },
    { iso: "PT", n: "Portugal", en: "Portugal", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "QA", n: "Qatar", en: "Qatar", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 5 })] },
    { iso: "RO", n: "Rumania", en: "Romania", a: "romania", v: [v({ bpt: 12.5, kbh: "Tidak ada", dp: 15, dd: 12.5, dThr: 25, dNote: C25, ig: 12.5, rg: 12.5, rs: 15, rsNote: ROY("Rumania") + " Untuk Rumania, tarif khusus (15%) lebih tinggi dari tarif umum." })] },
    { iso: "RU", n: "Rusia", en: "Russia", a: "russia", v: [v({ bpt: 12.5, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "SA", n: "Arab Saudi", en: "Saudi Arabia", a: "saudi arabia ksa", limited: "P3B RI–Arab Saudi hanya mencakup lalu lintas internasional (pengoperasian kapal atau pesawat). Untuk dividen, bunga, royalti, dan jasa berlaku tarif UU PPh.", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada" })] },
    { iso: "SC", n: "Seychelles", en: "Seychelles", a: "seychelles", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "SG", n: "Singapura", en: "Singapore", a: "singapore spore", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: C25, ig: 10, rg: 15 })] },
    { iso: "SK", n: "Slowakia", en: "Slovakia", a: "slovakia slowakia", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 15, rs: 10, rsNote: ROY("Slowakia") })] },
    { iso: "ZA", n: "Afrika Selatan", en: "South Africa", a: "south africa afsel", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 10, dNote: "Penerima dividen adalah perusahaan yang memiliki modal langsung paling sedikit 10% pada perusahaan pembayar dividen.", ig: 10, rg: 10 })] },
    { iso: "ES", n: "Spanyol", en: "Spain", a: "spain spanyol", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: C25, ig: 10, rg: 10 })] },
    { iso: "LK", n: "Sri Lanka", en: "Sri Lanka", a: "srilanka", v: [v({ bpt: null, bptText: "Sesuai UU domestik", kbh: "Tidak ada", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "SD", n: "Sudan", en: "Sudan", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 15, rg: 10 })] },
    { iso: "SE", n: "Swedia", en: "Sweden", a: "sweden", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15, rs: 10, rsNote: ROY("Swedia") })] },
    { iso: "CH", n: "Swiss", en: "Switzerland", a: "switzerland swiss", jasa: { rate: 5, note: "Jasa konsultasi dan jasa lainnya dikenai pajak 5% dari total pembayaran bruto (Pasal 13 P3B RI–Swiss)." }, v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "SY", n: "Suriah", en: "Syria", a: "syria suriah", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 20, rs: 15, rsNote: ROY("Suriah") })] },
    { iso: "TW", n: "Taiwan", en: "Taiwan", a: "taipei", v: [v({ bpt: 5, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "TH", n: "Thailand", en: "Thailand", a: "thailand siam", v: [v({ bpt: null, bptText: "Sesuai UU domestik", kbh: "Tidak ada", dp: 15, dd: 15, ig: 15, is: 10, isNote: "DJP mencatat ada perbedaan tarif atas bunga dan royalti dalam P3B RI–Thailand. Cocokkan jenis bunga dengan naskah P3B.", rg: 10, rs: 15, rsNote: "DJP mencatat ada perbedaan tarif atas bunga dan royalti dalam P3B RI–Thailand. Cocokkan jenis royalti dengan naskah P3B.", note: "Tarif dividen berbeda untuk Indonesia (15%) dan Thailand (25%) sebagai negara sumber. Kalkulator ini memakai tarif saat Indonesia menjadi negara sumber." })] },
    { iso: "TN", n: "Tunisia", en: "Tunisia", a: "", v: [v({ bpt: 12, kbh: "Ya", dp: 12, dd: 12, ig: 12, rg: 15 })] },
    { iso: "TR", n: "Turki", en: "Turkey", a: "turkey turkiye", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "AE", n: "Uni Emirat Arab", en: "United Arab Emirates", a: "uae uea emirat dubai abu dhabi", v: [v({ bpt: 5, kbh: "Tidak", dp: 10, dd: 10, ig: 5, rg: 5 })] },
    { iso: "UA", n: "Ukraina", en: "Ukraine", a: "ukraine", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "GB", n: "Inggris", en: "United Kingdom", a: "uk britania raya england united kingdom", v: [
      v({ label: "Renegosiasi", bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 15, dNote: "Penerima dividen adalah perusahaan yang mengendalikan paling sedikit 15% hak suara (pengambilan keputusan), langsung maupun tidak langsung, pada perusahaan pembayar dividen.", ig: 10, rg: 15, rs: 10, rsNote: ROY("Inggris") }),
      v({ label: "Baris awal di tabel DJP", bpt: 10, kbh: "Tidak", dp: 15, dd: 10, ig: 10, is: 15, isNote: "Tabel DJP mencantumkan tarif khusus bunga 15% tanpa keterangan syarat.", rg: 15 })
    ] },
    { iso: "US", n: "Amerika Serikat", en: "United States of America", a: "usa as amerika america united states", v: [
      v({ label: "Renegosiasi", bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10, note: "Ketentuan Limitation on Benefits (LOB) berlaku untuk P3B Indonesia–Amerika Serikat." }),
      v({ label: "Baris awal di tabel DJP", bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15, rs: 10, rsNote: "Tabel DJP mencantumkan tarif khusus royalti 10% tanpa keterangan syarat." })
    ] },
    { iso: "UZ", n: "Uzbekistan", en: "Uzbekistan", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "VE", n: "Venezuela", en: "Venezuela", a: "", jasa: { rate: 10, note: "Imbalan jasa teknik (termasuk jasa konsultasi, manajerial, dan teknik yang berkaitan dengan pengetahuan, keterampilan, metode, atau proses teknis, tetapi tidak termasuk jasa profesional Pasal 15) dikenai pajak 10% dari jumlah bruto (Pasal 12 P3B RI–Venezuela)." }, v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 10, dNote: "Penerima dividen adalah perusahaan (bukan persekutuan) yang memiliki modal langsung paling sedikit 10% pada perusahaan pembayar dividen.", ig: 10, rg: 20, rs: 10, rsNote: ROY("Venezuela") })] },
    { iso: "VN", n: "Vietnam", en: "Vietnam", a: "viet nam", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] }
  ];
})();
