# Indeks workstream capstone

Seluruh enam workstream telah diimplementasikan. Ringkasan verifikasi rilis aktif (20 Desember 2026) tercatat di [docs/capstone/verification.md](../docs/capstone/verification.md), alur peninjauan ada di [panduan peninjau](../docs/capstone/reviewer-guide.md), dan host aktif dijelaskan di [panduan deployment](../deploy/README.md).

| Urutan | Workstream | Dokumen desain | Status implementasi |
| --- | --- | --- | --- |
| 1 | Riwayat kegiatan penghuni | [Activities](activities/design.md), [Rooms](rooms/design.md) | Selesai. Pemeriksaan basis data memverifikasi atribusi historis, perpindahan kamar, koreksi penghuni, dan pemilihan mantan penghuni. |
| 2 | Notifikasi dan PWA | [Notifications](notifications/design.md) | Selesai. Worker API berjalan tiap menit. Izin, registrasi, pengiriman push pada iPhone yang terpasang di Layar Utama, dan pembukaan kegiatan dari notifikasi lulus uji. |
| 3 | Model penilaian penghuni | [Desain penilaian](room-detector/design.md), [rencana](room-detector/implementation-plan.md) | Selesai. Model Histogram gradient-boosted trees v3 berjalan dan mendeteksi 107 dari 107 kasus nilai C pada uji sintetis baru. Lihat [kartu model](../services/models/model-card.md). |
| 4 | Dashboard dan analisis DS | [Dashboard](dashboard/design.md) | Selesai. Filter keuangan, proyeksi penghuni, dan notebook analisis tersedia. |
| 5 | Chatbot melalui Wisp | [Pi chat](pi-chat/design.md) | Selesai. Sesi pemilik, dua tool read-only MCP, dan pembukaan ulang percakapan terverifikasi. |
| 6 | Klasifikasi intent dan RAG | [Intent classifier](intent-classifier/design.md), [RAG](rag/design.md) | Selesai. Model intent v4 aktif di layanan model lokal dengan integrasi Workers AI, Vectorize, dan audit routing. Lihat [kartu model intent](../services/models/intent-model-card.md) dan [evaluasi RAG](../analysis/rag/retrieval-current.json). |

## Ringkasan checkpoint 17 November 2026

Pada rilis host sebelumnya, endpoint publik `POST /api/pi-tools` dibuka untuk pengujian internal dengan dua tool read-only (`getQuestionContext` dan `readAppData`) memakai izin baca pemilik aktif. Koneksi MCP, skill dasar `kos-assistant`, serta pengambilan panduan sewa dan total kas terverifikasi bersama pembukaan ulang percakapan di Wisp. Rincian pengujian tersedia di [verifikasi Pi](pi-chat/verification.md) dan [catatan koneksi CloudflareOS](../deploy/cfos-verification.md).

Uji notifikasi push pada iPhone yang terpasang di Layar Utama lulus: notifikasi tampil di perangkat dan ketukan langsung membuka halaman kegiatan terkait, lalu data uji sementara dihapus.

Pada uji batas topik, dua pertanyaan luar topik yang sebelumnya gagal beserta sepuluh pertanyaan baru seluruhnya mendapat penolakan atau klarifikasi, dan seluruh 12 pengujian memanggil klasifikasi intent. Pertanyaan kontrol aturan sewa tetap dijawab beserta sumbernya. Tiga pertanyaan luar topik sempat diarahkan ke intent Panduan, tetapi asisten tetap menolaknya. Daftar lengkapnya tercatat di [evaluasi cakupan](../analysis/pi/scope-verification.json).

Pada evaluasi korpus RAG aktif, 166 pertanyaan validasi dan 32 pertanyaan uji terpisah menghasilkan presisi 1,00, recall 0,7917, dan nol jawaban tanpa dukungan.

## Verifikasi lokal penjadwalan dan model (24 November 2026)

Perubahan berikut melengkapi checkpoint November sebelum rilis 20 Desember:

- **Jadwalkan sekali** membuat kegiatan terencana dengan tenggat yang dapat diubah, sedangkan **Jadwal berulang** membuka tugas lebih awal sesuai jumlah hari yang dikonfigurasi dan membuat satu notifikasi kotak masuk saat tugas terbit. Lihat [kontrak kegiatan](activities/design.md) dan [kontrak notifikasi](notifications/design.md).
- Model penilaian penghuni v3 menangkap 107 dari 107 kasus nilai C pada uji sintetis baru (dibanding 101 pada baseline), dengan false positive turun dari 28 menjadi 8. Lihat [kartu model](../services/models/model-card.md).
- Pada 114 pertanyaan Bahasa Indonesia baru, intent v4 menaikkan rute benar Rooms dari 6 menjadi 12 dari 30 dan Guidance dari 0 menjadi 8 dari 30, sementara kesalahan rute turun dari 8 menjadi 1. Lihat [verifikasi intent](intent-classifier/verification.md).
- Bentuk manual cakupan data penghuni sudah dipensiunkan karena penilaian memakai riwayat kegiatan tercatat. Daftar audit lain tersedia di [check-removal-audit.md](check-removal-audit.md).
