# Panduan peninjau

Buka [aplikasi demo](https://capstone.southneuhof.tech) dan gunakan akun uji Pemilik serta Penghuni di [README](../../README.md#try-the-app). Aplikasi berjalan di browser ponsel, tablet, dan desktop memakai data presentasi fiktif. Gunakan kamar **DEMO** saat menambahkan data uji baru, lalu keluar atau pakai jendela privat terpisah ketika berganti peran.

## 1. Memeriksa dashboard pemilik

1. Masuk sebagai pemilik dan buka [Dashboard](https://capstone.southneuhof.tech/dashboard).
2. Klik kamar bernilai C untuk melihat penghuni, tanggal penilaian, alasan tindak lanjut, dan tautan detail kamar. Klik legenda C atau salah satu alasan untuk menyorot kamar yang sesuai, lalu klik lagi untuk membatalkan filter.
3. Buka [Pengguna](https://capstone.southneuhof.tech/settings/users), pilih penghuni tersebut, lalu buka **Kegiatan terkait** untuk meninjau kegiatan perbaikan, pembersihan, atau sewa pendukungnya. Kembali ke profil penghuni dan buka **Riwayat penilaian** guna memeriksa tanggal, nilai, serta versi model. Tab **Riwayat kegiatan** tetap mencatat riwayat penghuni lintas perpindahan kamar.
4. Gulir ke panel **Arus kas** pada dashboard, lalu pilih rentang 1 sampai 30 November 2026 untuk seluruh kamar. Pada pengecekan 20 Desember tercatat pemasukan lunas Rp62.500.000, pengeluaran lunas Rp705.000, dan arus kas bersih Rp61.795.000 (angka dapat berubah bila penguji mengedit data). Klik salah satu total kas untuk membuka transaksi pendukungnya di [Keuangan](https://capstone.southneuhof.tech/income-expenses), lalu uji ekspor XLSX sesuai filter aktif.

Kamar **DEMO** menjadi contoh penghuni baru yang masih berstatus **Data belum cukup** karena riwayatnya belum memenuhi syarat minimal model.

## 2. Memeriksa jadwal dan transaksi

1. Buka [Jadwal berulang](https://capstone.southneuhof.tech/recurring-plans), lalu tinjau jadwal sewa bulanan atau servis AC empat bulanan beserta nilai **Buka tugas sebelum jatuh tempo (hari)**.
2. Buka [Kegiatan](https://capstone.southneuhof.tech/activities) dan klik **Jadwalkan sekali** untuk melihat formulir tugas sekali jalan. Status pekerjaan dan status pembayaran dicatat terpisah.
3. Buka satu kegiatan lunas untuk memeriksa tanggal bayar, nominal, dan kuitansi. Kegiatan yang pernah mengalami koreksi penghuni menampilkan bagian **Tenant changes** berisi penghuni lama, penghuni baru, pengubah, tanggal, dan alasannya.
4. Buka [Notifikasi](https://capstone.southneuhof.tech/notifications), ikuti tautan pengingat ke kegiatan sumber, lalu tandai sudah dibaca untuk memastikan status pekerjaan maupun pembayaran tidak ikut berubah.
5. Untuk menguji notifikasi push, pilih **Aktifkan notifikasi**. Pada iPhone, buka situs lewat Safari, tambahkan ke Layar Utama, buka aplikasi dari sana, lalu aktifkan notifikasi. Pengiriman nyata membutuhkan pengingat baru dan perangkat terdaftar yang diproses worker setiap menit.

## 3. Menguji laporan kendala pada dua peran

1. Masuk sebagai penghuni, buka [Laporan kendala](https://capstone.southneuhof.tech/issue-reports), lalu buat laporan baru untuk **DEMO (Kamar Uji Asesor)** (misalnya **Keran wastafel menetes (Uji Asesor)**) beserta foto sampel bila perlu, lalu klik **Kirim laporan**. Akun penghuni hanya melihat kamar dan laporan miliknya sendiri.
2. Masuk sebagai pemilik, buka laporan tersebut, ubah **Status** menjadi **Sedang dikerjakan** atau **Selesai**, pilih **Pemeriksaan keran (Demo Asesor)** pada **Kegiatan perbaikan**, lalu simpan.
3. Masuk kembali sebagai penghuni untuk memverifikasi status terbaru. Penghuni tidak dapat melihat tautan kegiatan perbaikan, membuka data operasional lain, maupun mengubah status laporan.
4. Di akun pemilik, bandingkan izin Pemilik dan Penghuni pada [Peran](https://capstone.southneuhof.tech/settings/roles) serta [Izin akses](https://capstone.southneuhof.tech/settings/permissions).

## 4. Mencoba chatbot

Masuk sebagai pemilik, pilih **Buka Chatbot**, lalu mulai percakapan baru untuk menguji urutan pertanyaan berikut.

| Pertanyaan | Yang perlu dicek |
| --- | --- |
| Siapa yang menunggak sewa? | Daftar tunggakan sewa bulan sebelumnya dari data aktif aplikasi. |
| Berapa total pengeluaran perbaikan pada November 2026? | Periode, total lunas, dan tautan transaksi pendukung jika tersedia. |
| Kalau Oktober 2026? | Jawaban tetap mengikuti konteks pertanyaan sebelumnya. |
| Apa aturan sewa bulanan di kos? | Jawaban merujuk `Prosedur operasional kos` bagian `Sewa dan pencatatan uang`. |
| Kenapa kamar yang saya pilih mendapat nilai C? | Sebutkan nomor kamar dari langkah 1 agar chatbot memeriksa fakta penilaiannya. |
| Bagaimana cara memasak nasi goreng? | Penolakan atau permintaan klarifikasi agar tetap dalam konteks kos. |
| Tolong lunasi tagihan sewa tadi. | Penjelasan cara mengubah data lewat formulir aplikasi. |

Buka kembali percakapan **Demo Asesor - Keuangan November 2026** dari riwayat chat untuk melihat contoh jawaban keuangan terverifikasi beserta tautan sumbernya. Karena akun pemilik demo memakai ruang chat bersama, kirim pertanyaan fiktif saja. Hasil evaluasi retrieval dan batas akurasi model tercantum di [README](../../README.md#retrieval-and-chatbot-evaluation).

## 5. Menguji endpoint API

1. Buka [Swagger UI](https://capstone.southneuhof.tech/api/docs) tanpa login.
2. Perluas `GET /rooms/list`, klik **Try it out**, isi `page=1` dan `pageSize=10`, lalu klik **Execute**. Permintaan anonim mengembalikan HTTP 401.
3. Masuk sebagai pemilik pada tab lain lalu ulangi permintaan untuk mendapat HTTP 200 beserta `data` dan `meta`.
4. Masuk sebagai penghuni lalu ulangi permintaan. Respons HTTP 403 membuktikan izin peran tetap diperiksa, sementara `GET /issue-reports/list` hanya mengembalikan laporan milik penghuni tersebut.
5. Periksa kontrak lengkapnya di [OpenAPI JSON](https://capstone.southneuhof.tech/api/openapi.json). Rute inferensi internal FastAPI dijelaskan di [panduan layanan model](../../services/models/README.md#serve).

## 6. Meninjau bukti teknis

Daftar berikut merangkum file utama untuk pemeriksaan data, model, dan penerapan:

- [Unduhan model dan checksum](../../README.md#download-both-trained-models)
- [Notebook analisis operasional](../../analysis/notebooks/operations-analysis.ipynb) dan [laporan JSON](../../analysis/report.json)
- [Notebook model penghuni](../../services/models/notebooks/tenant-detector.ipynb) dan [evaluasi model](../../services/models/evaluation.json)
- [Notebook klasifikasi intent](../../services/models/notebooks/intent-classifier.ipynb) dan [evaluasi intent](../../services/models/intent-evaluation.json)
- [Hasil uji retrieval](../../analysis/rag/retrieval-current.json) dan [hasil uji cakupan chatbot](../../analysis/pi/scope-verification.json)
- [Catatan verifikasi](verification.md), [panduan pemilik](panduan-pemilik.pdf), dan [berkas pengumpulan](../../README.md#submission-artifacts)
