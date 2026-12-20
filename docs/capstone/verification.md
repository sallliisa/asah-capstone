# Catatan verifikasi capstone

## Verifikasi aplikasi demo (20 Desember 2026)

Pengujian dilakukan pada rilis [capstone.southneuhof.tech](https://capstone.southneuhof.tech). Kamar presentasi awal berjumlah 40 kamar, lalu tim menambahkan kamar **DEMO** beserta kegiatan `Pemeriksaan keran (Demo Asesor)` untuk uji alur laporan kendala akun penghuni.

Pada pengujian awal, permintaan laporan kendala menghasilkan HTTP 500 karena kolom `issue_reports.evidence` belum diterapkan. Setelah basis data rilis dicadangkan secara lokal, [migrasi Drizzle](../../apps/api/drizzle/20261216165425_issue-report-evidence/migration.sql) dijalankan dan seluruh pengujian di bawah kembali dijalankan.

| Pemeriksaan | Hasil |
| --- | --- |
| Login dan peran | Kedua akun demo berhasil masuk dan keluar. Pemilik memiliki peran Owner serta Administrator, sedangkan penghuni memiliki peran Occupant. |
| Kartu login demo | Tombol **Pemilik** dan **Penghuni** tampil baik di layar desktop maupun lebar 375 px, mengarah ke Dashboard dan Laporan kendala. Tautan Swagger UI terbuka di tab baru tanpa login. |
| Swagger dan OpenAPI | Akses anonim ke Swagger UI, aset JS/CSS, dan OpenAPI JSON mengembalikan HTTP 200. `GET /rooms/list` mengembalikan HTTP 401 tanpa sesi, data kamar untuk pemilik, dan HTTP 403 untuk penghuni. |
| Izin akses pemilik | Pembacaan API untuk kamar, kegiatan, penilaian penghuni, jadwal berulang, notifikasi, dan laporan kendala seluruhnya HTTP 200. |
| Izin akses penghuni | Penghuni dapat melihat laporannya dan kamar terkait. Permintaan daftar kamar, kegiatan, penilaian, jadwal, dan notifikasi mengembalikan HTTP 403, laporan penghuni lain mengembalikan HTTP 404, dan status laporan tidak bisa diubah oleh penghuni. |
| Laporan kendala dan foto | Penghuni berhasil mengunggah PNG sampel dan membuat laporan (HTTP 201). Pemilik membaca laporan dan mengunduh byte gambar yang identik. |
| Tindak lanjut pemilik | Pemilik menautkan kegiatan perbaikan demo dan menandai laporan selesai. Penghuni melihat status selesai tanpa tautan perbaikan. Data laporan sementara beserta fotonya sudah dihapus setelah uji selesai. |
| Dashboard dan filter nilai | Chromium menampilkan petak kamar bernilai C, alasan tindak lanjut, tautan detail kamar, serta filter legenda C yang dapat dipilih dan dibersihkan. |
| Keterlacakan penilaian | Profil penghuni bernilai C membuka dialog riwayat penilaian beserta versi model terpasang, dan **Kegiatan terkait** mengarah ke kegiatan pendukungnya. |
| Rentang tanggal dan arus kas | Periode 1–30 November 2026 menampilkan pemasukan lunas Rp62.500.000, pengeluaran lunas Rp705.000, dan kas bersih Rp61.795.000. Tab kategori grafik tampil dan tautan kas membuka halaman Keuangan dengan filter transaksi lunas. |
| Ekspor XLSX | Pratinjau ekspor di Keuangan terbuka dan mengunduh file XLSX. |
| Tata letak responsif | Dashboard tampil tanpa overflow horizontal pada lebar 1024 px dan 390 px, serta diuji pula pada 1440 px. |
| Alur penghuni di ponsel | Daftar laporan tampil pada lebar 390 px. Tombol **Laporkan kendala** membuka formulir lengkap dengan tombol **Kirim laporan**. |
| Layanan model | Endpoint health internal FastAPI mengembalikan HTTP 200 (`ready: true`, `tenant-hgb-v3-17176ab74210`, `intentReady: true`). Endpoint intent mengarahkan pertanyaan biaya perbaikan ke Finances dan pertanyaan memasak ke status ragu (`intent-v4-a73dd8e45793`). Hostname model publik lama mengembalikan HTTP 404. |
| Chatbot dan ruang kerja | Aplikasi kini memilih ruang kerja Kos De Mansion sebelum membuka Wisp. Percakapan baru mengembalikan total pengeluaran perbaikan November Rp705.000 beserta tautan tiga kegiatan pendukung yang cocok dengan dashboard. Percakapan tersimpan sebagai **Demo Asesor - Keuangan November 2026** dan memakai Muse Spark 1.3 Contributor. |
| Retrieval panduan | Setelah token Cloudflare diperbarui pada 20 Desember, Workers AI mengembalikan embedding BGE-M3 1.024 dimensi dan Vectorize mengembalikan HTTP 200. Pertanyaan aturan sewa bulanan berhasil mengutip `Prosedur operasional kos` bagian `Sewa dan pencatatan uang`, sedangkan dua pertanyaan panduan lain masih mengembalikan `no-match`. |

Perintah `pnpm verify:module --concurrency 1` lulus pada build API, 107 tes API, lint API, type-check web, 157 tes web, pemeriksaan arsitektur web, dan lint web (dengan delapan catatan bawaan terkait kontrol native). Tiga tes konteks MCP terfokus juga lulus setelah perbaikan fixture dan skrip reset basis data uji.

## Verifikasi lokal (24 November 2026)

Pengujian sebelumnya memakai data sampel, basis data PostgreSQL lokal, dan penyimpanan objek terisolasi untuk memeriksa aturan bisnis dasar sebelum rilis 20 Desember.

| Pemeriksaan | Hasil |
| --- | --- |
| Penghapusan kamar | API menolak penghapusan kamar yang masih memiliki riwayat tersimpan. |
| Akses pengaturan | Menu Pengguna, Peran, dan Izin akses memakai izin daftar yang sama dengan rute API-nya, sedangkan halaman detail memakai izin detail. |
| Filter penghuni | Pemanggil dengan izin baca Kegiatan dapat memfilter kegiatan dan total keuangan lunas berdasarkan penghuni tanpa membuka direktori pengguna. |
| Alur laporan kendala | Penghuni hanya dapat melapor untuk kamar miliknya dan membaca laporannya sendiri. Pemilik dapat memperbarui status dan menautkan kegiatan perbaikan yang sesuai kamar (perbaikan kamar lain ditolak API). |
| Dashboard dan kuitansi | Dashboard tampil responsif pada layar desktop, tablet, dan ponsel. Kuitansi yang diunggah pada kegiatan lunas tetap terpasang dan dapat diunduh ulang utuh. |
| Validasi pembayaran | Tes otomatis API (`activities.routes.spec.ts`) memastikan permintaan `POST /activities/create` dengan data pembayaran tidak valid atau tidak lengkap (seperti pengeluaran bernominal `0` atau `null`, `none` dengan nominal, atau kategori yang tidak ada) ditolak HTTP 400 tanpa menyimpan data. |
| Referensi API | Akses anonim ditolak, sedangkan pemilik yang masuk berhasil menjalankan daftar kamar lewat Swagger UI. |

## Uji coba pemilik (belum selesai)

Uji coba langsung oleh pemilik dan pengecekan pada perangkat fisik dijadwalkan pada periode demo 24–31 Desember 2026. Catat perangkat, browser, tanggal, dan hasil untuk setiap langkah berikut tanpa menyertakan kredensial atau token sesi di tangkapan layar.

1. Daftarkan penghuni ke kamar sampel dan cocokkan statusnya pada dashboard.
2. Buat jadwal sewa bulanan serta servis AC empat bulanan, lalu ikuti pengingat yang muncul menuju kegiatannya.
3. Lunasi satu pembayaran sampel beserta kuitansi, lalu cocokkan totalnya pada panel Arus kas.
4. Kirim laporan kendala sebagai penghuni, tindak lanjuti sebagai pemilik, lalu periksa status terbaru dari akun penghuni.
5. Catat setiap langkah yang menyulitkan pemilik beserta usulan perbaikannya.
