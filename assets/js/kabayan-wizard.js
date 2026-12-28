/* Kabayan: wizard "Mulai dari Tujuan" di Beranda.
   Dua pertanyaan (siapa Anda, apa tujuannya), lalu 2–3 rekomendasi alat,
   artikel, formulir, atau buku. Untuk menambah pilihan, cukup ubah DATA. */
(() => {
  const root = document.getElementById("wizTujuan");
  if (!root) return;

  const DATA = [
    { id: "pribadi", icon: "🧑", label: "Pribadi / Karyawan", note: "SPT tahunan, NPWP keluarga, akun Coretax", goals: [
      { label: "SPT saya kurang bayar", note: "Cari tahu penyebabnya", res: [
        ["alat", "Hitung SPT Tahunan", "Jawab beberapa pertanyaan, lihat kurang bayar dan penyebabnya.", "cek-spt-saya.html"],
        ["artikel", "Kenapa SPT Saya Kurang Bayar?", "Enam penyebab paling sering dan cara mengeceknya.", "spt-kurang-bayar.html"],
        ["artikel", "Memahami PTKP", "Status tanggungan menentukan pajak Anda.", "penghasilan-tidak-kena-pajak.html"] ] },
      { label: "NPWP istri / keluarga", note: "Gabung atau pisah?", res: [
        ["artikel", "Untung Mana: NPWP Istri Gabung atau Pisah?", "Keuntungan dan contoh hitungannya.", "keuntungan-npwp-istri-gabung-suami.html"],
        ["artikel", "Matriks PTKP Suami-Istri", "Memilih status KK atau PH/MT.", "artikel/matriks-ptkp-suami-istri/"],
        ["artikel", "NPWP Istri Gabung Suami di Coretax", "Akses Coretax dan SKB hibah/waris.", "npwp-istri-gabung-suami.html"] ] },
      { label: "Masuk / aktivasi Coretax", note: "Akun, kata sandi, kode otorisasi", res: [
        ["artikel", "Aktivasi Akun Wajib Pajak Coretax", "Panduan langkah demi langkah.", "aktivasi-akun-wajib-pajak-coretax.html"],
        ["artikel", "Lupa Password Coretax?", "Atur ulang kata sandi lewat email atau ponsel.", "lupa-password-coretax.html"],
        ["artikel", "Kode Otorisasi DJP", "Cara mengajukan dan mengecek masa berlakunya.", "sertifikat-elektronik-coretax.html"] ] },
      { label: "Hibah / waris tanah & bangunan", note: "SKB PPh dan surat pernyataan", res: [
        ["artikel", "SKB PPh Hibah Tanah dan Bangunan", "Syarat dan alur pengajuan di Coretax.", "skb-hibah-tanah-bangunan-coretax.html"],
        ["formulir", "Surat Pernyataan Hibah", "Isi langsung secara interaktif.", "form.html?id=surat-pernyataan-hibah"],
        ["formulir", "Surat Pernyataan Pembagian Waris", "Isi langsung secara interaktif.", "form.html?id=surat-pernyataan-pembagian-waris"] ] }
    ] },
    { id: "usaha", icon: "🏪", label: "Pengusaha / UMKM / Badan", note: "Norma, PPh final, angsuran, SKB", goals: [
      { label: "Hitung dengan norma (NPPN)", note: "Tanpa pembukuan lengkap", res: [
        ["alat", "Cek Norma NPPN", "Persentase norma per KLU dan wilayah.", "cek-norma-nppn.html"],
        ["artikel", "Memahami NPPN", "Syarat, cara hitung, dan batas waktunya.", "nppn.html"] ] },
      { label: "PPh final 0,5% UMKM", note: "Konsekuensi dan surat pernyataan", res: [
        ["artikel", "Apa Itu PPh Final?", "Konsekuensinya bagi biaya, kredit pajak, dan SPT.", "pph-final.html"],
        ["formulir", "Surat Pernyataan UMKM Rp500 Juta", "Pernyataan peredaran bruto.", "pernyataanumkm500juta.html"],
        ["artikel", "Panduan PPh Final Pasal 4 Ayat (2)", "Jenis, tarif, subjek, dan objeknya.", "pph-final-pasal-4-ayat-2.html"] ] },
      { label: "Kurangi angsuran PPh 25", note: "Saat usaha sedang turun", res: [
        ["artikel", "Pengurangan Angsuran PPh Pasal 25", "Syarat, checklist, dan formulir interaktif.", "pengurangan-angsuran-pph25.html"] ] },
      { label: "Bebas potong / pungut (SKB)", note: "Agar tidak dipotong pihak lain", res: [
        ["artikel", "SKB PPh Potput", "Syarat, checklist, dan cara pengajuan.", "skbpotput.html/"],
        ["formulir", "Formulir Permohonan SKB PPh", "Isi langsung secara interaktif.", "permohonanskbpotput.html"] ] },
      { label: "Daftar NPWP / jadi PKP", note: "Pendaftaran dan pengukuhan", res: [
        ["formulir", "Pendaftaran Wajib Pajak Badan", "Formulir interaktif.", "form.html?id=pendaftaran-badan"],
        ["formulir", "Pengukuhan Pengusaha Kena Pajak", "Formulir interaktif.", "form.html?id=pengukuhan-pengusaha-kena-pajak"],
        ["formulir", "Semua formulir pendaftaran", "Lihat di perpustakaan formulir.", "formulir.html#perpustakaan"] ] }
    ] },
    { id: "instansi", icon: "🏛️", label: "Bendahara / Instansi Pemerintah", note: "Belanja, bukti potong, KAP/KJS", goals: [
      { label: "Hitung pajak belanja / pengadaan", note: "PPh dan PPN per transaksi", res: [
        ["alat", "Kalkulator Pajak Instansi Pemerintah", "Satu pintu untuk transaksi belanja.", "pajak-instansi-satu-pintu.html"],
        ["alat", "Uji PPh Pengadaan Instansi", "Cek jenis PPh atas pengadaan.", "aplikasi-pph-instansi-pemerintah-kabayan.html"],
        ["alat", "Kalkulator PPN Instansi", "Hitung PPN yang dipungut.", "aplikasi-ppn-instansi-pemerintah-kabayan.html"] ] },
      { label: "Buat XML bukti potong", note: "Dari Excel ke Coretax", res: [
        ["alat", "Converter Excel ke XML Coretax", "Validasi baris per baris, lalu unduh XML.", "converter-xml-coretax.html"],
        ["buku", "Petunjuk Converter PPh 21/26", "Panduan teknis lengkap.", "buku-detail.html?id=converter-xml-2126"],
        ["buku", "Petunjuk Converter PPh Unifikasi", "Pasal 4(2), 22, 23, dan 26.", "buku-detail.html?id=converter-xml-unifikasi"] ] },
      { label: "Kode KAP/KJS & billing", note: "Setor dengan kode yang benar", res: [
        ["alat", "Daftar KAP dan KJS", "Cari kode akun pajak dan jenis setoran.", "kap-kjs-per8tahun2026.html"],
        ["artikel", "PER-8/PJ/2026", "Perubahan kode billing, KAP, dan KJS.", "artikel-per8pj2026.html"] ] },
      { label: "Panduan Coretax instansi", note: "Akses, peran, dan alur", res: [
        ["buku", "Coretax bagi Instansi Pemerintah", "Buku petunjuk penggunaan.", "buku-detail.html?id=panduan-coretax-ip"],
        ["artikel", "Memahami Role Akses Coretax", "Siapa boleh melakukan apa.", "roleakses.html"] ] }
    ] },
    { id: "lainnya", icon: "🧭", label: "Konsultan / Kuasa / Lainnya", note: "Luar negeri, kuasa, sanksi, zakat", goals: [
      { label: "Tarif tax treaty (PPh 26)", note: "Penerima penghasilan luar negeri", res: [
        ["alat", "Kalkulator P3B", "Bandingkan tarif P3B dan PPh 26.", "kalkulator-p3b.html"],
        ["artikel", "Branch Profit Tax", "Memahami PPh Pasal 26 ayat (4).", "branch-profit-tax.html"] ] },
      { label: "Menjadi kuasa wajib pajak", note: "Konsultan, pihak lain, keluarga", res: [
        ["artikel", "Alur Menjadi Kuasa Wajib Pajak", "Konsultan, pihak lain, atau keluarga.", "pmk-55-2026-konsultan-pajak-kuasa-wajib-pajak.html"],
        ["artikel", "Kapan Surat Kuasa Khusus Dibutuhkan?", "Batas membantu vs bertindak sebagai kuasa.", "01-kuasa.html"],
        ["formulir", "Surat Kuasa Khusus", "Isi langsung secara interaktif.", "form.html?id=surat-kuasa-khusus"] ] },
      { label: "Sanksi administrasi", note: "Pengurangan atau penghapusan", res: [
        ["artikel", "Program Pengurangan Sanksi (PSA)", "Skema, periode, dan alur pengajuan.", "program-pengurangan-sanksi.html"],
        ["alat", "Cek Fasilitas Pengurangan Sanksi", "Telusuri fasilitas yang berlaku.", "cek-fasilitas-pengurangan-penghapusan-sanksi-administrasi.html"] ] },
      { label: "Zakat & sumbangan", note: "Pengurang penghasilan bruto", res: [
        ["alat", "Cek Lembaga Zakat & Sumbangan", "Daftar badan/lembaga resmi.", "badan-lembaga-per4pj2026.html"],
        ["artikel", "Memahami PMK 114 Tahun 2025", "Bantuan, sumbangan, zakat, dan hibah.", "memahami-pmk-114-tahun-2025.html"] ] }
    ] }
  ];

  const TYPE = { alat: "Alat", artikel: "Artikel", formulir: "Formulir", buku: "Buku" };
  const body = root.querySelector(".wiz-body");
  const reset = root.querySelector(".wiz-reset");
  const steps = [...root.querySelectorAll(".wiz-steps li")];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const setStep = n => steps.forEach((li, i) => {
    li.classList.toggle("is-on", i === n);
    li.classList.toggle("is-done", i < n);
  });
  const show = (html, focusSel) => {
    body.innerHTML = html;
    body.classList.remove("wiz-anim"); void body.offsetWidth; body.classList.add("wiz-anim");
    const f = focusSel && body.querySelector(focusSel);
    if (f && root.dataset.touched) f.focus({ preventScroll: true });
  };

  const step1 = () => {
    setStep(0); reset.hidden = true;
    show('<p class="wiz-q">Anda mengurus pajak sebagai…</p><div class="wiz-opts">' +
      DATA.map((p, i) => `<button class="wiz-opt" type="button" data-p="${i}"><span class="wi" aria-hidden="true">${p.icon}</span><span><strong>${esc(p.label)}</strong><small>${esc(p.note)}</small></span></button>`).join("") +
      "</div>", ".wiz-opt");
  };
  const step2 = pi => {
    const p = DATA[pi];
    setStep(1); reset.hidden = false;
    show(`<p class="wiz-q">${esc(p.label)}: apa yang ingin diselesaikan?</p><div class="wiz-opts">` +
      p.goals.map((g, i) => `<button class="wiz-opt" type="button" data-p="${pi}" data-g="${i}"><span><strong>${esc(g.label)}</strong><small>${esc(g.note)}</small></span></button>`).join("") +
      "</div>", ".wiz-opt");
  };
  const step3 = (pi, gi) => {
    const g = DATA[pi].goals[gi];
    setStep(2); reset.hidden = false;
    show(`<p class="wiz-q">Mulai dari sini untuk “${esc(g.label)}”:</p><div class="wiz-res">` +
      g.res.map(([t, title, desc, href]) => `<a href="${esc(href)}"><span class="wt ${t}">${TYPE[t]}</span><strong>${esc(title)}</strong><span class="wd">${esc(desc)}</span></a>`).join("") +
      "</div>", ".wiz-res a");
  };

  body.addEventListener("click", e => {
    const b = e.target.closest(".wiz-opt");
    if (!b) return;
    root.dataset.touched = "1";
    if (b.dataset.g != null) step3(+b.dataset.p, +b.dataset.g);
    else step2(+b.dataset.p);
  });
  reset.addEventListener("click", () => { root.dataset.touched = "1"; step1(); });
  step1();
})();
