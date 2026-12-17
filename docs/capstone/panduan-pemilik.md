# Panduan penggunaan De Mansion Desk

Panduan penggunaan lengkap dalam format PDF tersedia di [panduan-pemilik.pdf](panduan-pemilik.pdf).

Dokumen PDF tersebut dibangun dari sumber HTML/CSS di [guide/index.html](guide/index.html) menggunakan [guide/build-pdf.mjs](guide/build-pdf.mjs) dan mencakup alur lengkap pemilik kos (login, penyiapan tipe kamar dan kamar, dashboard, pencatatan kegiatan dan pembayaran, jadwal berulang, notifikasi, keuangan dan arus kas, penilaian penghuni grade A/B/C, chatbot, serta penanganan laporan kendala) ditambah panduan singkat penghuni untuk mengirim laporan kendala.

Untuk membangun ulang PDF setelah mengubah teks atau tampilan di `docs/capstone/guide/`, jalankan:

```bash
node docs/capstone/guide/build-pdf.mjs
```
