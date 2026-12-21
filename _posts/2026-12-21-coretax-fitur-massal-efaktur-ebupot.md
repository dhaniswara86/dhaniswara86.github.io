---
layout: hotnews
title: "Coretax Rilis Fitur Massal Baru: Unduh PDF Faktur, Batal Faktur, dan Pengkreditan Faktur Masukan"
excerpt: "DJP menambahkan tiga fitur proses massal di e-Faktur Coretax: unduh PDF faktur per tanggal, pembatalan faktur lewat XML, dan pengkreditan faktur masukan lewat XML. e-Bupot juga kini mendukung unduh PDF bukti potong per masa pajak."
date: 2026-12-21 21:00:00 +0700
date_modified: 2026-12-21 21:00:00 +0700
author: "Angga Sukma Dhaniswara"
category: "Hot News"
reading_time: "5 menit baca"
source_label: "Telegram: t.me/FAQ Coretax"
source_url: "https://t.me/FAQCoretax"
tags:
  - Coretax
  - e-Faktur
  - e-Bupot
  - Faktur Pajak
  - Proses Massal
hero_visual_label: "Pembaruan Coretax"
hero_visual_title: "Fitur Massal e-Faktur & e-Bupot"
hero_visual_text: "Unduh PDF, batalkan faktur, dan kreditkan faktur masukan sekaligus dalam satu proses."
hero_stat_1_value: "3 fitur"
hero_stat_1_label: "Proses massal baru di e-Faktur"
hero_stat_2_value: "500 baris"
hero_stat_2_label: "Per halaman di tabel dasbor"
---

Mengurus faktur dalam jumlah banyak di Coretax kini tidak perlu lagi dikerjakan satu per satu. DJP telah menambahkan **tiga fitur proses massal (bulk)** di menu **e-Faktur**, ditambah fasilitas **unduh PDF bukti potong secara massal** di **e-Bupot** dan sejumlah perbaikan tampilan dasbor.

## Ringkasan pembaruan

- **Unduh Massal PDF Faktur**: PDF faktur diunduh sekaligus dalam satu file ZIP berdasarkan tanggal faktur.
- **Pembatalan Faktur Massal**: banyak Faktur Pajak Keluaran dibatalkan sekaligus dengan mengunggah satu file XML.
- **Pengkreditan Faktur Masukan Massal**: faktur masukan dari beberapa masa perolehan dikreditkan ke satu masa tujuan sekaligus lewat file XML.
- **Unduh Massal Bukti Potong**: PDF bukti potong e-Bupot diunduh per masa pajak.
- **Tampilan dasbor**: kolom tabel lebih fleksibel dan bisa menampilkan hingga 500 baris per halaman.

## 1. Unduh Massal PDF Faktur (berdasarkan tanggal)

Fitur ini mengemas seluruh PDF faktur pada tanggal yang dipilih ke dalam satu file ZIP. Tersedia untuk Pajak Keluaran, Pajak Masukan, Retur, dan Dokumen Lain.

<div class="hotnews-menu-path">
  <span>e-Faktur</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Pajak Keluaran / Masukan / Retur / Dokumen Lain</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Bulk Process</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Download PDF by Date</span>
</div>

1. Pilih **tanggal faktur** yang akan diunduh.
2. Klik **Proses**.
3. Buka menu **Monitoring → Download PDF by Date**, pantau statusnya, lalu unduh file ZIP setelah proses selesai.

## 2. Pembatalan Faktur Massal (via XML)

Banyak Faktur Pajak Keluaran kini bisa dibatalkan dalam satu kali unggah file XML.

<div class="hotnews-menu-path">
  <span>e-Faktur</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Pajak Keluaran</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Impor Data - Batal Faktur</span>
</div>

1. Siapkan file XML sesuai format pembatalan faktur.
2. Unggah file XML tersebut.
3. Masukkan **passphrase sertifikat elektronik** untuk menyelesaikan proses.

Hal yang perlu diperhatikan:

- **Validasi all-or-nothing.** Jika ada satu data saja yang salah atau tidak ditemukan, **seluruh file gagal diproses**.
- **Pembatalan bersifat permanen** dan tidak bisa dikembalikan. Periksa ulang daftar faktur di file XML sebelum mengimpornya.
- Faktur yang **sudah dikreditkan oleh pembeli** tidak langsung batal, melainkan berstatus **Waiting for Cancellation**.

## 3. Pengkreditan Faktur Masukan Massal (via XML)

Faktur masukan dari berbagai masa pajak perolehan kini bisa dikreditkan ke **satu masa tujuan** sekaligus, baik masa tujuannya sama maupun berbeda dengan masa perolehan.

<div class="hotnews-menu-path">
  <span>e-Faktur</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Pajak Masukan</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Impor Data Pengkreditan</span>
</div>

1. Siapkan dan unggah file XML pengkreditan.
2. Cek hasil prosesnya di menu **Monitoring**.

Hal yang perlu diperhatikan:

- **Validasi parsial.** Data yang valid langsung diproses dan tidak ikut gagal karena ada data lain yang error.
- Masa pengkreditan **hanya bisa diubah** jika faktur tersebut **belum dilaporkan** dalam SPT Masa PPN.

## Beda cara validasi kedua fitur XML

Dua fitur impor XML di atas memperlakukan data yang error secara berbeda. Ini penting saat menyiapkan file.

<div class="hotnews-table-wrapper">
  <table class="hotnews-table">
    <thead>
      <tr>
        <th scope="col">Aspek</th>
        <th scope="col">Pembatalan Faktur Massal</th>
        <th scope="col">Pengkreditan Faktur Masukan Massal</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Jenis validasi</td>
        <td>All-or-nothing</td>
        <td>Parsial</td>
      </tr>
      <tr>
        <td>Jika ada 1 baris error</td>
        <td><span class="status-no">Seluruh file gagal</span></td>
        <td><span class="status-yes">Baris valid tetap diproses</span></td>
      </tr>
      <tr>
        <td>Bisa dikembalikan?</td>
        <td><span class="status-no">Tidak (permanen)</span></td>
        <td>Masa bisa diubah selama faktur belum dilaporkan di SPT Masa PPN</td>
      </tr>
    </tbody>
  </table>
</div>

## Info tambahan: unduh massal bukti potong di e-Bupot

PDF bukti potong kini juga bisa diunduh secara massal berdasarkan **masa pajak**. Hak aksesnya mengikuti peran pengguna:

- **BPPU**: diakses oleh pengguna dengan peran **e-Bupot Signer**.
- **Bukti potong PPh 21/26**: diakses oleh pengguna dengan peran **SPT 21/26 Signer**.

<div class="hotnews-menu-path">
  <span>e-Bupot</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>BPPU / BPNR / BP21 / BP26 / BPA1 / BPA2</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Proses Massal</span>
  <span class="path-arrow" aria-hidden="true">→</span>
  <span>Unduh PDF per Masa Pajak</span>
</div>

1. Pilih **Masa** dan **Tahun Pajak**.
2. Klik **Proses**.
3. Buka menu **Monitoring → Unduh PDF per Masa Pajak**, lalu unduh file ZIP setelah proses selesai.

## Tampilan dasbor lebih fleksibel

Tabel di dasbor Coretax kini bisa diatur sesuai kebutuhan: kolom dapat **digeser, disembunyikan, difilter, dan dibekukan (freeze)**. Satu halaman tabel juga kini dapat menampilkan **hingga 500 baris**.

## Template Excel/XML

Template resmi untuk ketiga format XML dapat diunduh langsung dari laman Coretaxpedia di pajak.go.id:

- [XML Pembatalan Faktur secara Massal](https://pajak.go.id/id/coretaxpedia/xml-pembatalan-faktur-secara-massal)
- [Pengkreditan Faktur Masukan secara Massal](https://pajak.go.id/id/coretaxpedia/pengkreditan-faktur-masukan-secara-massal)
- [XML Dokumen Lain Keluaran (Template)](https://pajak.go.id/id/coretaxpedia/xml-dokumen-lain-keluaran-template)

Ketiga template tersebut juga tersedia di halaman [Aplikasi Kabayan, grup Faktur](/aplikasi.html#template-faktur), lengkap dengan versi dan tanggal pembaruannya.

<div class="hotnews-note">
  <strong>Catatan Kabayan</strong>
  <p>
    Untuk pembatalan massal, uji dulu dengan file berisi sedikit faktur sebelum mengunggah daftar yang panjang. Karena validasinya all-or-nothing dan pembatalannya permanen, satu kesalahan nomor faktur bisa menggagalkan seluruh file, sementara faktur yang salah masuk daftar tidak bisa dipulihkan. Nama menu dan tampilan Coretax dapat berubah; selalu cocokkan dengan tampilan aplikasi terbaru.
  </p>
</div>

---

**Sumber:** Kanal Telegram FAQ Coretax DJP ([t.me/FAQcoretax](https://t.me/FAQcoretax)); Coretaxpedia, pajak.go.id.
