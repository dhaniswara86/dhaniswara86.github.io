# Kabayan 5.6 — Slate Gray

## Cara unggah
1. Backup repository atau buat branch pengujian.
2. Ekstrak ZIP ini dan salin **isi ZIP** ke root repository `dhaniswara86.github.io` (folder `assets`, `_layouts`, file HTML, dan folder layanan). Jangan menghapus file/folder lama. ZIP adalah patch overlay, bukan pengganti seluruh repo.
3. Commit di branch, build GitHub Pages/Jekyll, cek delapan layanan dan halaman autentikasi sebelum merge ke branch produksi.

Dasar patch: **20261209Github.zip** milik pengguna, ditambah **Kabayan_Formulir_EOI_CRS_Assets_PDF.zip** (enam PDF EOI/CRS beserta katalog). Jika ada pengeditan setelah arsip tersebut, merge perubahan secara manual; jangan menimpa versi lebih baru tanpa membandingkan. Patch tidak mengubah server/database/authentication.

## Cakupan
- Beranda 5.0: hero navy, tipografi system SF di perangkat Apple dan Inter sebagai fallback lokal, maskot, delapan layanan, saran pencarian, filter, dark mode beranda, Hot News, Saung, animasi scroll dan aksesibilitas.
- Katalog: Buku, Formulir, Kalkulator, Aplikasi, Artikel, Hot News dan arsip; Converter XML Coretax, Saung, Tentang.
- Halaman detail dan alat bantu: visual layer layar untuk kalkulator, formulir interaktif, kuis, area belajar, dashboard, autentikasi, sertifikat.
- 120 file HTML/layout termasuk index (119 HTML/layout lama dengan skrip asli dipertahankan).
- Template Jekyll dipertahankan; halaman artikel individual yang memakai layout akan mewarisi visual layer.
- Halaman pengalihan, include potongan template, dan halaman personal di luar Kabayan tetap seperti semula.
- Enam formulir EOI/CRS disimpan di `assets/pdf/` dan dimasukkan ke indeks pencarian beranda.
- Font lokal dengan lisensi SIL OFL. Tidak perlu memuat font dari layanan eksternal.

## Catatan teknis
- CSS bersama: `assets/css/kabayan-visual-v5.css` (@media screen). Styling print asli tidak diubah. Pengolahan data, rumus, validasi dan JavaScript halaman lama dipertahankan.
- CSS beranda: `assets/css/kabayan-home-v5.css`; JS motion: `assets/js/kabayan-motion-v5.js`. Indeks pencarian: 168 entri (snapshot November 2026 + 6 EOI/CRS).
- Mode terang/gelap beranda mengubah header, hero, konten, Saung dan footer. Toggle juga hadir pada katalog publik utama, halaman Converter XML, Saung dan Tentang; preferensi tersimpan lintas halaman. Area kerja/print mempertahankan skema yang sesuai agar formulir dan hasil jelas.
- Pengujian browser lokal pada 13 jenis halaman, desktop 1440 px dan mobile 390 px; Artikel/Hot News diperiksa sebagai pratinjau hero dengan URL Liquid dimaterialisasi lokal, bukan hasil build Jekyll produksi. Auth, database, upload data pengguna, dan kalkulasi lengkap memerlukan pengujian staging. 
- ZIP tidak dipublikasikan otomatis ke website.

## Pembaruan 5.1
- Khusus tipografi: judul sentence case, proporsional dan lebih rapat, bobot 700, hierarki yang mengikuti gaya Apple, serta ukuran responsif yang disesuaikan.
- Sistem font: -apple-system, BlinkMacSystemFont, Inter, Segoe UI, Arial. Font Inter lokal berlisensi OFL; tidak mendistribusikan font Apple.
- Seluruh isi, navigasi, warna, data, aset, dan fungsi tetap sama dengan patch 5.0. Tidak ada perubahan database maupun alur kalkulasi.

## Pembaruan 5.2
- Tombol matahari/bulan sekarang mengganti dataset theme, ikon, label aksesibilitas dan palet beranda; preferensi disimpan dengan key lama agar pilihan pengguna dipertahankan. Default: terang.
- Mengembalikan gambar asli `assets/img/mega-mendung-cirebon.webp` di belakang maskot beranda dan katalog, serta area belajar. Objek orbit/ring buatan pada beranda dan katalog tidak ditampilkan lagi.
- Tipografi Apple System / Inter, data, fitur pencarian dan logika aplikasi tidak diubah.
- Pengujian toggle dua arah, persistensi reload, 10 tipe halaman publik desktop 1440 dan mobile 390 serta beranda dan formulir pada 320 px; Artikel dan Hot News diuji dengan visual lokal template, bukan build Jekyll produksi.

## Pembaruan 5.3
- Menghapus tiga dekorasi hero: teks vertikal Kenali/Pahami/Praktikkan, teks K/05, dan label Belajar bersama Kabayan.
- Mengganti aksen oranye antarmuka dengan palet biru DJP: #212C5F dan #1D428A untuk mode terang, #9FC2FF sebagai turunan terang untuk kontras mode gelap. Warna peringatan semantik dan ilustrasi asli tetap dipertahankan.
- Tidak mengubah fitur pencarian, tema, navigasi, data, logika kalkulasi atau formulir.

## Pembaruan 5.4
- Mengganti aksen biru dari revisi 5.3 menjadi kuning resmi DJP #FFC91B pada tombol, indikator, serta teks di mode gelap. Teks mode terang memakai turunan kuning tua #A47B00 (judul besar) dan #795A00 (teks kecil) agar mudah dibaca. Biru navy dasar dan ilustrasi Mega Mendung tidak diubah.
- Tiga elemen dekoratif yang sebelumnya dihapus tetap tidak ditampilkan. Seluruh struktur, tipografi, navigasi, pencarian, aset, data, dan fungsi yang sudah ada tetap dipertahankan.

## Pembaruan 5.5
- Judul beranda “Lebih mudah.” menggunakan kuning asli DJP #FFC91B juga di mode terang sesuai pilihan pengguna. Teks kuning ini memiliki kontras lebih rendah pada latar terang. Warna elemen lain, mode gelap, isi, dan fungsi tetap sama.

## Pembaruan 5.6
- Khusus judul beranda “Lebih mudah.” dalam mode terang: abu-abu slate #657184. Mode gelap tetap kuning DJP #FFC91B. Elemen lain tidak diubah.
