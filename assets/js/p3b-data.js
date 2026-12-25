/*
 * Data tarif P3B (Persetujuan Penghindaran Pajak Berganda) Indonesia.
 * Rujukan utama: naskah P3B yang berlaku dan PwC Worldwide Tax Summaries,
 * Indonesia - Corporate - Withholding taxes (diakses 25 Desember 2026),
 * dicek silang dengan siaran pers/ulasan pembaruan P3B (Kemenkeu, DDTC, PwC TaxFlash).
 * Tabel tarif di situs DJP tidak dijadikan rujukan utama karena tidak selalu
 * mengikuti P3B/protokol terbaru (contoh: Singapura, UEA, Belgia, Kanada).
 *
 * Kolom tiap versi:
 *   bpt  : tarif Branch Profit Tax (angka) atau null; bptText untuk keterangan
 *   kbh  : ada/tidaknya pengecualian BPT untuk Kontrak Bagi Hasil migas (Ya/Tidak/Tidak ada)
 *   dp   : dividen portofolio      dd : dividen kepemilikan langsung
 *   dThr : ambang kepemilikan langsung (%) untuk dd; null = perlu dicocokkan dengan naskah
 *   dNote: syarat tarif dividen rendah menurut naskah P3B
 *   dConfirm: teks centang khusus bila syarat tarif dividen rendah bukan persentase kepemilikan
 *   ig/is: bunga tarif umum / tarif khusus     isNote: catatan tarif khusus bunga
 *   rg/rs: royalti tarif umum / tarif khusus   rsNote: catatan tarif khusus royalti
 *   info : catatan pembaruan P3B (ditampilkan di bawah pilihan negara)
 */
window.P3B_SOURCE = {
  label: "Naskah P3B dan PwC Worldwide Tax Summaries (Indonesia, Withholding taxes)",
  url: "https://taxsummaries.pwc.com/indonesia/corporate/withholding-taxes",
  accessed: "25 Desember 2026"
};

(function () {
  var N25 = "Penerima dividen adalah perusahaan (bukan persekutuan) yang memiliki modal langsung paling sedikit 25% pada perusahaan pembayar dividen.";
  var C25 = "Penerima dividen adalah perusahaan yang memiliki modal langsung paling sedikit 25% pada perusahaan pembayar dividen.";
  var C20 = "Penerima dividen adalah perusahaan yang memiliki modal langsung paling sedikit 20% pada perusahaan pembayar dividen.";
  var ROY = function (n) { return "P3B RI–" + n + " membedakan tarif menurut jenis royalti (misalnya hak cipta, paten/merek, atau peralatan industri, komersial, dan ilmiah). Cocokkan jenis royaltinya dengan naskah P3B."; };

  function v(o) {
    return Object.assign({ label: "", bpt: null, bptText: "", kbh: "Tidak ada", dp: 20, dd: 20, dThr: null, dNote: "", ig: 20, is: null, isNote: "", rg: 20, rs: null, rsNote: "", note: "" }, o);
  }

  window.P3B_DATA = [
    { iso: "DZ", n: "Aljazair", en: "Algeria", a: "algeria aljazair", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "AU", n: "Australia", en: "Australia", a: "aussie", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 10, rg: 15, rs: 10, rsNote: "Royalti atas penggunaan atau hak menggunakan peralatan industri, komersial, dan ilmiah, serta perolehan informasi atau pengetahuan di bidang ilmiah, teknis, atau komersial." })] },
    { iso: "AT", n: "Austria", en: "Austria", a: "", v: [v({ bpt: 12, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "BD", n: "Bangladesh", en: "Bangladesh", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "BE", n: "Belgia", en: "Belgium", a: "belgium", info: "Dividen 10% mensyaratkan kepemilikan langsung minimal 25% selama 365 hari (ketentuan MLI). Bunga kepada pemerintah atau bank sentral Belgia dibebaskan.", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: "Penerima dividen adalah perusahaan yang memiliki langsung paling sedikit 25% modal perusahaan pembayar dividen, selama periode 365 hari yang mencakup tanggal pembayaran (ketentuan MLI).", ig: 10, rg: 10, note: "Bunga yang dibayarkan kepada pemerintah, pemerintah daerah, atau bank sentral Belgia dibebaskan dari pajak di Indonesia." })] },
    { iso: "BN", n: "Brunei Darussalam", en: "Brunei", a: "brunei", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "BG", n: "Bulgaria", en: "Bulgaria", a: "", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 10, rg: 10 })] },
    { iso: "CA", n: "Kanada", en: "Canada", a: "canada", info: "Tarif mengikuti Protokol 1998 yang berlaku sejak 1 Januari 1999.", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: "Penerima dividen adalah perusahaan yang memiliki langsung paling sedikit 25% modal perusahaan pembayar dividen.", ig: 10, rg: 10 })] },
    { iso: "CZ", n: "Republik Ceko", en: "Czech Republic", a: "ceko czech cekoslowakia", v: [v({ bpt: 12.5, kbh: "Ya", dp: 15, dd: 10, dThr: 20, dNote: C20, ig: 12.5, rg: 12.5 })] },
    { iso: "CN", n: "Tiongkok", en: "China", a: "china cina rrt rrc tiongkok", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "DK", n: "Denmark", en: "Denmark", a: "denmark", v: [v({ bpt: 15, kbh: "Ya", dp: 20, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15 })] },
    { iso: "EG", n: "Mesir", en: "Egypt", a: "egypt", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "FI", n: "Finlandia", en: "Finland", a: "finland", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15, rs: 10, rsNote: "Tarif 10% untuk hak cipta karya sastra, seni, atau ilmiah, termasuk film sinematografi serta film atau rekaman untuk siaran televisi atau radio. Tarif 15% untuk paten, merek dagang, desain atau model, rencana, formula atau proses rahasia, peralatan industri/komersial/ilmiah, dan informasi pengalaman di bidang tersebut." })] },
    { iso: "FR", n: "Prancis", en: "France", a: "perancis france", v: [v({ bpt: 10, kbh: "Tidak", dp: 15, dd: 10, dThr: 25, dNote: C25, ig: 15, is: 10, isNote: "P3B RI–Prancis mengenakan 10% untuk jenis bunga tertentu (selain itu 15%); cocokkan jenis bunganya dengan naskah P3B.", rg: 10 })] },
    { iso: "DE", n: "Jerman", en: "Germany", a: "germany deutschland", jasa: { rate: 7.5, note: "Imbalan jasa teknik dikenai pajak 7,5% dari imbalan bruto (Pasal 12 P3B RI–Jerman)." }, v: [v({ bpt: 10, kbh: "Tidak", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15, rs: 10, rsNote: ROY("Jerman") })] },
    { iso: "HK", n: "Hong Kong", en: "Hong Kong", a: "hongkong", v: [v({ bpt: 5, kbh: "Ya", dp: 10, dd: 5, ig: 10, rg: 5 })] },
    { iso: "HU", n: "Hungaria", en: "Hungary", a: "hungary", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "IN", n: "India", en: "India", a: "", jasa: { rate: 10, note: "P3B RI–India 2012 memuat ketentuan imbalan jasa teknik dengan tarif 10%. Cocokkan definisi jasanya dengan naskah P3B." }, v: [v({ bpt: 15, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10, note: "Laba dari pengoperasian kapal laut dalam lalu lintas internasional yang diperoleh penduduk India dapat dipajaki di Indonesia dengan pengurangan 50%." })] },
    { iso: "IT", n: "Italia", en: "Italy", a: "italy", v: [v({ bpt: 12, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15, rs: 10, rsNote: ROY("Italia") })] },
    { iso: "IR", n: "Iran", en: "Iran", a: "", v: [v({ bpt: 7, kbh: "Tidak ada", dp: 7, dd: 7, ig: 10, rg: 12 })] },
    { iso: "JP", n: "Jepang", en: "Japan", a: "japan nippon", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: "Penerima dividen adalah perusahaan yang memiliki paling sedikit 25% saham pada perusahaan pembayar dividen selama 12 bulan sebelum akhir periode akuntansi tempat laba dibagikan.", ig: 10, rg: 10 })] },
    { iso: "JO", n: "Yordania", en: "Jordan", a: "jordan yordania", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "KR", n: "Korea Selatan", en: "Korea, Republic of", a: "korea selatan south korea korsel", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15 })] },
    { iso: "KP", n: "Korea Utara", en: "Korea, Democratic People's Republic of", a: "korea utara north korea korut dprk", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "HR", n: "Kroasia", en: "Croatia", a: "croatia", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "KW", n: "Kuwait", en: "Kuwait", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 5, rg: 20 })] },
    { iso: "LU", n: "Luksemburg", en: "Luxembourg", a: "luxembourg luxemburg", jasa: { rate: 10, note: "Imbalan jasa teknik dikenai pajak 10% (Pasal 12 P3B RI–Luksemburg)." }, v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 12.5 })] },
    { iso: "MY", n: "Malaysia", en: "Malaysia", a: "labuan", v: [v({ bpt: 12.5, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10, note: "Perusahaan offshore Labuan tidak berhak atas manfaat P3B RI–Malaysia." })] },
    { iso: "MA", n: "Maroko", en: "Morocco", a: "morocco", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "MX", n: "Meksiko", en: "Mexico", a: "mexico meksiko", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "MN", n: "Mongolia", en: "Mongolia", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "NL", n: "Belanda", en: "Netherlands", a: "netherlands holland dutch", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 15, dd: 5, dThr: 25, dNote: "Protokol 2015: 5% bila penerima memiliki paling sedikit 25% modal perusahaan pembayar dividen; 10% bila dibayarkan kepada dana pensiun; 15% untuk lainnya.", ig: 10, is: 5, isNote: "Protokol 2015 menurunkan tarif bunga menjadi 5% untuk jenis bunga tertentu; cocokkan dengan naskah P3B.", rg: 10, note: "Dividen yang dibayarkan kepada dana pensiun dikenai 10% menurut Protokol 2015; kalkulator tidak memisahkan kasus ini." })] },
    { iso: "NZ", n: "Selandia Baru", en: "New Zealand", a: "new zealand", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada", dp: 15, dd: 15, ig: 10, rg: 15 })] },
    { iso: "NO", n: "Norwegia", en: "Norway", a: "norway", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 15, ig: 10, rg: 15, rs: 10, rsNote: ROY("Norwegia") })] },
    { iso: "PK", n: "Pakistan", en: "Pakistan", a: "", jasa: { rate: 15, note: "Imbalan jasa teknik, termasuk jasa manajerial, teknik, dan konsultasi, dikenai pajak 15% (Pasal 13 P3B RI–Pakistan)." }, v: [v({ bpt: 10, kbh: "Tidak ada", dp: 15, dd: 10, dThr: 25, dNote: C25, ig: 15, rg: 15 })] },
    { iso: "PH", n: "Filipina", en: "Philippines", a: "philippines filipina", v: [v({ bpt: 20, kbh: "Tidak ada", dp: 20, dd: 15, dThr: 25, dNote: C25, ig: 15, is: 10, isNote: "P3B RI–Filipina mengenakan 10% untuk jenis bunga tertentu (selain itu 15%); cocokkan jenis bunganya dengan naskah P3B.", rg: 15 })] },
    { iso: "PL", n: "Polandia", en: "Poland", a: "poland", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 20, dNote: C20, ig: 10, rg: 15 })] },
    { iso: "PT", n: "Portugal", en: "Portugal", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "QA", n: "Qatar", en: "Qatar", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 5 })] },
    { iso: "RO", n: "Rumania", en: "Romania", a: "romania", v: [v({ bpt: 12.5, kbh: "Tidak ada", dp: 15, dd: 12.5, dThr: 25, dNote: C25, ig: 12.5, rg: 12.5, rs: 15, rsNote: ROY("Rumania") + " Untuk Rumania, tarif khusus (15%) lebih tinggi dari tarif umum." })] },
    { iso: "RU", n: "Rusia", en: "Russia", a: "russia", v: [v({ bpt: 12.5, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "SA", n: "Arab Saudi", en: "Saudi Arabia", a: "saudi arabia ksa", limited: "P3B RI–Arab Saudi hanya mencakup lalu lintas internasional (pengoperasian kapal atau pesawat). Untuk dividen, bunga, royalti, dan jasa berlaku tarif UU PPh.", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada" })] },
    { iso: "SC", n: "Seychelles", en: "Seychelles", a: "seychelles", v: [v({ bpt: null, bptText: "Tidak diatur", kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "SG", n: "Singapura", en: "Singapore", a: "singapore spore", info: "Tarif mengikuti P3B 2020 yang berlaku sejak 1 Januari 2022: royalti 10% (8% untuk peralatan dan pengalaman industri, komersial, atau ilmiah) dan BPT 10%.", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: C25, ig: 10, rg: 10, rs: 8, rsNote: "Tarif 8% untuk royalti atas penggunaan atau hak menggunakan peralatan industri, komersial, atau ilmiah, serta informasi pengalaman di bidang industri, komersial, atau ilmiah. Royalti lainnya 10%.", note: "Penurunan BPT tidak berlaku untuk kontrak bagi hasil migas." })] },
    { iso: "SK", n: "Slowakia", en: "Slovakia", a: "slovakia slowakia", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 15, rs: 10, rsNote: ROY("Slowakia") })] },
    { iso: "ZA", n: "Afrika Selatan", en: "South Africa", a: "south africa afsel", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 10, dNote: "Penerima dividen adalah perusahaan yang memiliki modal langsung paling sedikit 10% pada perusahaan pembayar dividen.", ig: 10, rg: 10 })] },
    { iso: "ES", n: "Spanyol", en: "Spain", a: "spain spanyol", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: C25, ig: 10, rg: 10 })] },
    { iso: "LK", n: "Sri Lanka", en: "Sri Lanka", a: "srilanka", v: [v({ bpt: null, bptText: "Sesuai UU domestik", kbh: "Tidak ada", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "SD", n: "Sudan", en: "Sudan", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 15, rg: 10 })] },
    { iso: "SE", n: "Swedia", en: "Sweden", a: "sweden", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 15, rs: 10, rsNote: ROY("Swedia") })] },
    { iso: "CH", n: "Swiss", en: "Switzerland", a: "switzerland swiss", jasa: { rate: 5, note: "Jasa konsultasi dan jasa lainnya dikenai pajak 5% dari total pembayaran bruto (Pasal 13 P3B RI–Swiss)." }, v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "SY", n: "Suriah", en: "Syria", a: "syria suriah", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 20, rs: 15, rsNote: ROY("Suriah") })] },
    { iso: "TW", n: "Taiwan", en: "Taiwan", a: "taipei", v: [v({ bpt: 5, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "TH", n: "Thailand", en: "Thailand", a: "thailand siam", info: "Dividen 15% bila perusahaan pembayar bergerak di usaha industri, 20% selain itu. Royalti 15% untuk semua jenis.", v: [v({ bpt: null, bptText: "Sesuai UU domestik", kbh: "Tidak ada", dp: 20, dd: 15, dConfirm: "Perusahaan pembayar dividen bergerak di bidang usaha industri (industrial undertaking).", dNote: "Tarif 15% berlaku bila perusahaan pembayar dividen bergerak di bidang usaha industri; selain itu 20%. Tidak ada syarat persentase kepemilikan.", ig: 15, rg: 15, note: "Sebagian ringkasan mencantumkan bunga 10% untuk lembaga keuangan; tarif umum yang dipakai kalkulator 15%. Cocokkan dengan naskah P3B bila penerimanya lembaga keuangan." })] },
    { iso: "TN", n: "Tunisia", en: "Tunisia", a: "", v: [v({ bpt: 12, kbh: "Ya", dp: 12, dd: 12, ig: 12, rg: 15 })] },
    { iso: "TR", n: "Turki", en: "Turkey", a: "turkey turkiye", v: [v({ bpt: 15, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "AE", n: "Uni Emirat Arab", en: "United Arab Emirates", a: "uae uea emirat dubai abu dhabi", info: "Tarif mengikuti P3B 2019 yang berlaku sejak 1 Januari 2022: bunga 7% dan imbalan jasa teknik 5%.", jasa: { rate: 5, note: "P3B baru RI–Persatuan Emirat Arab memuat pasal imbalan jasa teknik dengan tarif 5%." }, v: [v({ bpt: 5, kbh: "Tidak", dp: 10, dd: 10, ig: 7, rg: 5, note: "Dividen yang dibayarkan kepada pemerintah negara mitra dibebaskan dari pajak." })] },
    { iso: "UA", n: "Ukraina", en: "Ukraine", a: "ukraine", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10 })] },
    { iso: "GB", n: "Inggris", en: "United Kingdom", a: "uk britania raya england united kingdom", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 15, dNote: "Penerima dividen adalah perusahaan yang mengendalikan paling sedikit 15% hak suara (pengambilan keputusan), langsung maupun tidak langsung, pada perusahaan pembayar dividen.", ig: 10, rg: 15, rs: 10, rsNote: ROY("Inggris") })] },
    { iso: "US", n: "Amerika Serikat", en: "United States of America", a: "usa as amerika america united states", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 25, dNote: N25, ig: 10, rg: 10, note: "Ketentuan Limitation on Benefits (LOB) berlaku untuk P3B Indonesia–Amerika Serikat." })] },
    { iso: "UZ", n: "Uzbekistan", en: "Uzbekistan", a: "", v: [v({ bpt: 10, kbh: "Ya", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "VE", n: "Venezuela", en: "Venezuela", a: "", jasa: { rate: 10, note: "Imbalan jasa teknik (termasuk jasa konsultasi, manajerial, dan teknik yang berkaitan dengan pengetahuan, keterampilan, metode, atau proses teknis, tetapi tidak termasuk jasa profesional Pasal 15) dikenai pajak 10% dari jumlah bruto (Pasal 12 P3B RI–Venezuela)." }, v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 10, dThr: 10, dNote: "Penerima dividen adalah perusahaan (bukan persekutuan) yang memiliki modal langsung paling sedikit 10% pada perusahaan pembayar dividen.", ig: 10, rg: 20, rs: 10, rsNote: ROY("Venezuela") })] },
    { iso: "VN", n: "Vietnam", en: "Vietnam", a: "viet nam", v: [v({ bpt: 10, kbh: "Ya", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "AM", n: "Armenia", en: "Armenia", a: "", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 15, dd: 10, ig: 10, rg: 10 })] },
    { iso: "BY", n: "Belarus", en: "Belarus", a: "", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "KH", n: "Kamboja", en: "Cambodia", a: "cambodia kamboja", jasa: { rate: 10, note: "P3B RI–Kamboja memuat ketentuan imbalan jasa teknik dengan tarif 10%." }, v: [v({ bpt: 10, kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] },
    { iso: "LA", n: "Laos", en: "Lao PDR", a: "lao laos", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 15, dd: 10, ig: 10, rg: 10 })] },
    { iso: "PG", n: "Papua Nugini", en: "Papua New Guinea", a: "png papua new guinea", jasa: { rate: 10, note: "P3B RI–Papua Nugini memuat ketentuan imbalan jasa teknik dengan tarif 10%." }, v: [v({ bpt: 15, kbh: "Tidak ada", dp: 15, dd: 15, ig: 10, rg: 10 })] },
    { iso: "RS", n: "Serbia", en: "Serbia", a: "", v: [v({ bpt: 15, kbh: "Tidak ada", dp: 15, dd: 15, ig: 10, rg: 15 })] },
    { iso: "SR", n: "Suriname", en: "Suriname", a: "", v: [v({ bpt: 15, kbh: "Tidak ada", dp: 15, dd: 15, ig: 15, rg: 15 })] },
    { iso: "TJ", n: "Tajikistan", en: "Tajikistan", a: "tajik", v: [v({ bpt: 10, kbh: "Tidak ada", dp: 10, dd: 10, ig: 10, rg: 10 })] }
  ];
})();
