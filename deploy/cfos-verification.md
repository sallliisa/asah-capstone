# Koneksi CloudflareOS

## Konfigurasi aktif (20 Desember 2026)

Aplikasi terhubung ke `https://capstone.southneuhof.tech/api/pi-tools`. Ruang kerja **Kos De Mansion** memiliki gadget `Kos app tools` dengan binding `KOS_TOOLS` yang mengarah ke resource gatekeeper endpoint tersebut (`#tool=getQuestionContext&tool=readAppData`). Penemuan MCP publik mengembalikan tepat dua tool read-only tersebut tanpa autentikasi pemanggil untuk keperluan demo berdata fiktif, dengan cakupan izin baca milik akun pemilik aktif.

Karena akun uji tertaut memiliki lebih dari satu ruang kerja, Wisp sebelumnya membuka ruang kerja pertama dan meminta persetujuan koneksi ulang. Aplikasi kini masuk, memilih ruang kerja **Kos De Mansion** berdasarkan judulnya, lalu membuka Wisp setelah ruang kerja siap. Pengujian langsung di browser mengembalikan pengeluaran perbaikan November sebesar Rp705.000 beserta tautan tiga kegiatan pendukung yang cocok dengan dashboard untuk rentang 1–30 November 2026.

## Menyiapkan ruang kerja baru

Untuk instalasi lokal atau ruang kerja baru, ikuti urutan berikut dan lihat [panduan deployment](README.md) untuk layanan model serta host aplikasi.

1. Buat ruang kerja bernama **Kos De Mansion** yang mendukung chat di CloudflareOS.
2. Tambahkan konektor MCP ke `<origin-aplikasi>/api/pi-tools`, lalu pilih hanya `getQuestionContext` dan `readAppData`.
3. Pasang resource tersebut sebagai binding `KOS_TOOLS` pada gadget ruang kerja.
4. Instal instruksi dasar dari `apps/api/knowledge/agent-skills/kos-assistant/SKILL.md` ke koleksi Skills privat (`kos-assistant/SKILL.md`). Jangan mengunggah dokumen workflow privat ke koleksi tersebut karena pemilihan workflow dilakukan di server aplikasi melalui `getQuestionContext`.
5. Mulai percakapan baru setelah koneksi berubah, karena chat lama tetap menyimpan snapshot binding sebelumnya.

Kredensial Workers AI (embedding BGE-M3 dan reranker) serta Vectorize disimpan di server aplikasi secara terpisah dari koneksi MCP CloudflareOS.
