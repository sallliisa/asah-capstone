# De Mansion Desk

De Mansion Desk adalah proyek capstone Asah 2026 dari tim A26-CS299 untuk pemilik dan penghuni Kos De Mansion. Sebelumnya, pemilik mencatat pembayaran di buku dan mengandalkan ingatan untuk memantau sewa bulanan, servis AC empat bulanan, serta tenggat pajak. Aplikasi web ini menyatukan pengelolaan kamar, penghuni, jadwal berulang, pembayaran, kuitansi, pengingat, dan laporan kendala kamar agar riwayat kas maupun penghuni mudah ditelusuri, termasuk melalui chatbot yang membaca data dan prosedur kos.

<a id="try-the-app"></a>
## Mencoba aplikasi

Buka [De Mansion Desk](https://capstone.southneuhof.tech) dari browser ponsel atau desktop untuk mencoba seluruh fitur dengan akun demo di bawah. Pada layar login, pilih **Pemilik** atau **Penghuni** di kartu akun demo agar langsung masuk tanpa mengetik kredensial. Layar yang sama juga memuat tautan ke Swagger UI publik pada tab baru. Untuk mencoba operasi API yang dilindungi, masuk terlebih dahulu dengan salah satu akun berikut.

| Akun | Email | Kata sandi | Akses |
| --- | --- | --- | --- |
| Pemilik | `owner@capstone.example` | `MAxPRiqU63dWPbm2VCwTI9V8` | Dashboard, operasional, pengaturan, penilaian, chatbot, dan laporan |
| Penghuni | `demo.tenant@capstone.example` | `Demo-vh9tPe3M-9a` | Mengirim laporan kendala kamar dan memantau statusnya |

Akun penghuni terhubung ke kamar **DEMO (Kamar Uji Asesor)** yang sudah memiliki kegiatan **Pemeriksaan keran (Demo Asesor)** untuk alur pelaporan kendala. Gunakan kamar DEMO saat membuat data uji baru agar contoh riwayat pada 40 kamar presentasi lainnya tidak tercampur.

## Meninjau aplikasi

Tabel berikut memetakan fitur utama De Mansion Desk beserta lokasi dan langkah pengecekan di aplikasi demo.

| Fitur | Lokasi pengecekan |
| --- | --- |
| Hunian kamar dan penilaian penghuni | [Dashboard](https://capstone.southneuhof.tech/dashboard). Klik salah satu petak kamar, lalu pilih nilai atau alasan tindak lanjut pada legenda untuk menyorot kamar yang sesuai. |
| Riwayat penghuni dan bukti model | [Pengguna](https://capstone.southneuhof.tech/settings/users). Pilih penghuni bernilai B atau C, buka **Kegiatan terkait**, ikuti tautan kegiatannya, lalu buka **Riwayat penilaian** untuk melihat versi model yang tersimpan. Tab **Riwayat kegiatan** menampilkan riwayat kegiatan penghuni lintas kamar. |
| Arus kas dan transaksi pendukung | [Dashboard](https://capstone.southneuhof.tech/dashboard). Gulir ke **Arus kas**, pilih rentang 1 sampai 30 November 2026 untuk melihat contoh transaksi lunas, ubah filter kamar, lalu klik salah satu total kas guna membuka transaksi pendukungnya. |
| Rekap keuangan | [Keuangan](https://capstone.southneuhof.tech/income-expenses). Terapkan filter, lalu unduh hasilnya dalam format XLSX dari menu unduhan. |
| Pekerjaan dan pembayaran | [Kegiatan](https://capstone.southneuhof.tech/activities). Buka satu kegiatan untuk memeriksa status pekerjaan dan pembayaran yang dipisahkan, tanggal, serta kuitansinya. Tombol **Jadwalkan sekali** membuat kegiatan terencana, sementara bagian **Tenant changes** muncul pada kegiatan yang memiliki koreksi penghuni. |
| Pekerjaan berulang | [Jadwal berulang](https://capstone.southneuhof.tech/recurring-plans). Periksa jadwal sewa bulanan atau servis AC empat bulanan beserta jarak waktu pengingat sebelum jatuh tempo. |
| Notifikasi | [Notifikasi](https://capstone.southneuhof.tech/notifications). Buka satu pengingat untuk menuju kegiatan sumbernya, atau pilih **Aktifkan notifikasi** untuk mengaktifkan Web Push. Di iPhone, tambahkan situs ke Layar Utama terlebih dahulu lalu buka dari sana agar pengingat jatuh tempo terkirim ke pemilik yang sedang masuk. |
| Laporan kendala penghuni | [Laporan kendala](https://capstone.southneuhof.tech/issue-reports). Masuk sebagai penghuni lalu kirim laporan untuk kamar DEMO beserta contoh foto bila perlu. Setelah itu, masuk sebagai pemilik untuk memperbarui status dan menautkannya ke kegiatan perbaikan demo, lalu kembali ke akun penghuni untuk memeriksa hasilnya. |
| Kontrol akses | [Peran](https://capstone.southneuhof.tech/settings/roles) dan [Izin akses](https://capstone.southneuhof.tech/settings/permissions). Bandingkan izin untuk Pemilik dan Penghuni, lalu masuk sebagai penghuni untuk melihat menu yang dibatasi. |

Untuk alur peninjauan berurutan, baca [panduan peninjau](docs/capstone/reviewer-guide.md) dan [panduan pemilik](docs/capstone/panduan-pemilik.pdf) bergambar.

Nilai penghuni menentukan urutan pengecekan data kegiatan dan pembayaran yang terkait: **A** berarti **Rutin**, **B** berarti **Perlu dicek**, dan **C** berarti **Cek lebih dulu**. Jika data penghuni belum memenuhi syarat model, aplikasi menampilkan **Data belum cukup**.

### Mencoba chatbot

Masuk sebagai pemilik lalu pilih **Buka Chatbot**. Chatbot membaca data aplikasi dan panduan kos sekaligus menyimpan riwayat percakapan. Gunakan pertanyaan dalam Bahasa Indonesia seperti contoh berikut untuk memeriksa perilaku utamanya.

| Pertanyaan | Yang perlu dicek |
| --- | --- |
| Siapa yang menunggak sewa? | Daftar tunggakan sewa dari bulan sebelumnya berdasarkan data aktif beserta tautan ke data pendukung. |
| Berapa total pengeluaran perbaikan pada November 2026? | Total kas lunas, periode yang dihitung, dan tautan ke transaksi pendukung. |
| Kalau Oktober 2026? | Jawaban lanjutan tetap mengikuti konteks pertanyaan sebelumnya. |
| Apa aturan sewa bulanan di kos? | Jawaban bersumber dari `Prosedur operasional kos` bagian `Sewa dan pencatatan uang`. |
| Kenapa penghuni kamar 202 mendapat nilai C? | Penjelasan fakta yang tersimpan jika kamar tersebut memiliki penilaian aktif. Ganti dengan nomor kamar lain bernilai B atau C bila perlu. |
| Bagaimana cara memasak nasi goreng? | Penolakan atau permintaan klarifikasi yang menjaga percakapan tetap seputar operasional kos. |
| Tolong lunasi pembayaran tersebut. | Penjelasan cara melunasi tagihan melalui formulir di aplikasi. |

Buka kembali percakapan **Demo Asesor - Keuangan November 2026** dari riwayat chat untuk melihat contoh pertanyaan keuangan beserta tautan sumbernya yang sudah terverifikasi. Saat pertama dibuka, aplikasi memuat ruang kerja Kos De Mansion sebelum menampilkan Wisp. Karena riwayat chat akun pemilik demo dipakai bersama oleh semua penguji, gunakan pertanyaan fiktif saja. Chatbot hanya dilengkapi dua tool read-only ke aplikasi sehingga tidak dapat mengubah data.

### Dokumentasi API interaktif

Penguji dapat memeriksa kontrak API, status layanan, dan kontrol akses langsung melalui titik akses berikut.

- [Swagger UI](https://capstone.southneuhof.tech/api/docs). Dokumentasi interaktif ini dapat dibuka tanpa login. Buka `GET /rooms/list`, pilih **Try it out**, isi `page=1` dan `pageSize=10`, lalu pilih **Execute**. Permintaan tanpa login menghasilkan HTTP 401. Masuk sebagai pemilik di browser yang sama lalu ulangi untuk melihat daftar kamar per halaman. Akun penghuni mendapat HTTP 403 karena tidak memiliki izin melihat daftar kamar.
- [OpenAPI 3.1 JSON](https://capstone.southneuhof.tech/api/openapi.json). Spesifikasi request, response, dan format error yang dapat diakses tanpa login.
- [API health](https://capstone.southneuhof.tech/api/health). Mengembalikan `{"ok":true}` saat API berjalan normal.
- CloudflareOS terhubung ke `POST https://capstone.southneuhof.tech/api/pi-tools` melalui MCP. Endpoint ini menyediakan `getQuestionContext` dan `readAppData` yang bersifat read-only dengan izin baca milik akun pemilik yang dikonfigurasi. Aksesnya sengaja dibuka untuk demo berdata fiktif.

Untuk URL lokal dan perilaku session cookie, lihat [petunjuk referensi API](apps/api/README.md#explore-the-api). Layanan model FastAPI berjalan di server yang sama dengan backend, dan seluruh rute health check maupun inferensinya dilindungi token layanan sehingga penguji mencobanya lewat dashboard dan chatbot. Petunjuk inferensi lokal tersedia di [panduan menjalankan layanan model](services/models/README.md#serve).

## AI dan sains data

### Dataset dan praproses

Pengembangan model penilaian penghuni, klasifikasi intent, dan retrieval panduan memakai tiga kelompok sumber data berikut.

| Sumber | Kegunaan |
| --- | --- |
| [Generator riwayat penghuni](services/models/src/kos_models/generate.py) dan [dataset hasil generator](services/models/tenant-data.tar.gz) | 600 penghuni fiktif dan 10.800 snapshot bulanan berdasarkan interval operasional serta skenario peninjauan Kos De Mansion. |
| [Dataset intent](services/models/intent-dataset.jsonl) dan [pertanyaan natural](services/models/intent-natural.jsonl) | 1.000 pertanyaan template Bahasa Indonesia ditambah 248 pertanyaan latih dan 74 pertanyaan validasi tulisan tangan. Lima intent yang dicakup adalah kamar, jadwal, keuangan, panduan, dan di luar cakupan. |
| [Panduan kos](apps/api/knowledge/guides) dan [konteks workflow](apps/api/knowledge/workflows) | Panduan operasional dan aplikasi yang disusun tim untuk retrieval serta konteks chatbot. |

Detail kolom, aturan kelayakan data, label, dan pembagian split tercatat di [kamus data](services/models/data-dictionary.md). Untuk mencegah kebocoran data masa depan, generator hanya menyertakan kejadian hingga tanggal snapshot, memakai nominal yang sudah diketahui pada data yang memenuhi syarat, serta menempatkan seluruh kelompok penghuni atau kamar yang terkait dalam satu split (420 penghuni latih, 90 validasi, dan 90 uji). Kalkulator fitur bersama kemudian mengubah riwayat perbaikan, pembersihan, dan pembayaran sewa menjadi fitur numerik. Dari total data yang memenuhi syarat (7.082 snapshot A, 382 B, dan 417 C), model penilaian penghuni yang dipilih dilatih pada 5.560 snapshot latih dengan bobot kelas seimbang. Karena ukuran tiap kelas tidak merata, evaluasi memantau recall nilai C, false positive pada penghuni normal, dan macro F1.

Klasifikasi intent menggabungkan TF-IDF kata dan karakter dengan logistic regression. Dataset awal yang dikelompokkan berisi 140 pertanyaan latih, 30 validasi, dan 30 uji pada tiap intent, dengan parafrase yang berkaitan ditempatkan dalam split yang sama. Model memakai bobot kelas seimbang serta memberi bobot tiga kali lebih besar pada pertanyaan tulisan tangan dibanding template, sementara data validasi dipakai untuk menentukan batas keyakinan.

### Model penilaian penghuni

Tim membandingkan dua model pada 2.371 snapshot yang memenuhi syarat dari dua kohort sintetis uji.

| Metrik | Isolation Forest v2 | Histogram gradient-boosted trees v3 |
| --- | ---: | ---: |
| Macro F1 | 0,7142 | 0,9832 |
| Recall nilai C | 101/107 | 107/107 |
| Data A yang ditandai B atau C | 28/2.140 | 8/2.140 |

Model v3 (`tenant-hgb-v3-17176ab74210`) dipilih karena menangkap seluruh 107 kasus nilai C, menekan false positive pada penghuni normal, dan memperbaiki dua skenario perbaikan yang sebelumnya dinilai terlalu rendah. Selain sembilan fitur lama, model ini menambahkan jumlah pembayaran sewa lunas yang terlambat.

Rincian eksperimen tersedia di [notebook pelatihan](services/models/notebooks/tenant-detector.ipynb), [kartu model](services/models/model-card.md), dan [evaluasi lengkap](services/models/evaluation.json).

### Klasifikasi intent

Tabel berikut membandingkan performa klasifikasi intent v3 dan v4 pada dataset uji maupun 114 pertanyaan tulisan tangan baru.

| Metrik | v3 | v4 |
| --- | ---: | ---: |
| Macro F1 uji berkelompok | 0,8326 | 0,9184 |
| Pertanyaan uji berkelompok yang diterima | 76/150 | 82/150 |
| Rute workflow salah pada 114 pertanyaan baru | 8 | 1 |
| Klarifikasi tepat pada 16 pertanyaan ambigu | 15 | 16 |
| Penolakan tegas pada 14 pertanyaan di luar topik | 0 | 6 |

Model yang dipasang (`intent-v4-a73dd8e45793`) meningkatkan ketepatan rute dan klarifikasi dengan batas keyakinan 0,80. Pada batas tersebut, model tetap dapat mengembalikan status ragu baik untuk pertanyaan yang jelas maupun yang tidak relevan. Pada 114 pertanyaan baru, model mengarahkan 32 dari 84 pertanyaan domain yang jelas ke rute yang tepat dengan satu kesalahan rute. Penanganan topik di luar kos tetap diperkuat oleh instruksi terpisah pada chatbot.

Lihat [notebook pelatihan](services/models/notebooks/intent-classifier.ipynb), [kartu model](services/models/intent-model-card.md), [hasil evaluasi](services/models/intent-evaluation.json), dan [daftar pertanyaan baru](services/models/evaluations/intent-fresh-v4.jsonl).

<a id="retrieval-and-chatbot-evaluation"></a>
### Evaluasi retrieval dan chatbot

Chatbot memproses prompt Bahasa Indonesia melalui klasifikasi intent untuk memilih konteks workflow. Workers AI mengubah pertanyaan menjadi embedding memakai BGE-M3, Vectorize mencari potongan dokumen yang relevan, skor gabungan vektor dan BM25 mengurutkan kandidat, lalu BGE reranker memeriksa potongan terbaik. Model bahasa di CloudflareOS menyusun jawaban berdasarkan konteks terpilih, rujukan sumber, dan data aplikasi yang diizinkan.

Evaluasi retrieval pada korpus terdahulu menghasilkan angka berikut.

| Metrik retrieval (data uji) | Hasil |
| --- | ---: |
| Presisi | 1,00 |
| Recall | 0,7917 (19 dari 24 kasus yang dapat dijawab) |
| Kasus tanpa dukungan yang diterima | 0 |

Pada pengujian langsung tanggal 20 Desember, pertanyaan keuangan mengembalikan total perbaikan November beserta sumber data yang benar. Setelah token Cloudflare diperbarui, permintaan ke Workers AI dan Vectorize kembali berhasil sehingga chatbot menjawab pertanyaan aturan sewa bulanan dengan merujuk `Prosedur operasional kos` bagian `Sewa dan pencatatan uang`, sementara dua pertanyaan panduan lain masih mengembalikan `no-match`.

Pada pengujian arsip tanggal 17 November 2026, dua dari sepuluh pertanyaan di luar topik tetap dijawab. Setelah instruksi dasar diperbaiki, kedua pertanyaan tersebut beserta sepuluh pertanyaan baru di luar topik seluruhnya mendapat penolakan atau klarifikasi, dan ke-12 pengujian itu memanggil klasifikasi intent. Pertanyaan kontrol tentang aturan sewa tetap dijawab beserta sumbernya. Tiga pertanyaan di luar topik sempat diarahkan ke intent Panduan, tetapi asisten tetap menolaknya. Seluruh pertanyaan, respons, dan rute tercatat di [evaluasi cakupan](analysis/pi/scope-verification.json). Lihat juga [laporan retrieval](analysis/rag/retrieval-current.json), [panduan knowledge base](apps/api/knowledge/README.md), dan [instruksi asisten](apps/api/knowledge/agent-skills/kos-assistant/SKILL.md).

### Analisis operasional

[Notebook analisis operasional](analysis/notebooks/operations-analysis.ipynb) memetakan tugas terbuka, kas lunas, dan prioritas pengecekan penghuni. Laporan sintetis Juni 2026 di [analysis/report.json](analysis/report.json) mencatat 36 tagihan sewa yang melewati jatuh tempo, pembersihan rutin sebagai pos pengeluaran terbesar, serta delapan contoh nilai C beserta ID kegiatan pendukungnya. Total kas pada laporan tersebut telah dicocokkan ulang dengan data mentah melalui kueri SQLite terpisah.

<a id="download-both-trained-models"></a>
### Mengunduh kedua model terlatih

[Folder model](https://drive.google.com/drive/folders/1IgDBstorQ6hlxoqpbwCmxwocTbK7lida?usp=sharing) berisi kedua file model beserta checksum-nya. Tim sudah memastikan akun asesor `capstone@student.devacademy.id` memiliki akses ke folder tersebut.

| Model | File model | Checksum SHA-256 |
| --- | --- | --- |
| Penilaian penghuni | [tenant-detector.joblib](https://drive.google.com/file/d/1qD1yBpf38udvieSa0KNdE8e2t1ThN_in/view) | [tenant-detector.sha256](https://drive.google.com/file/d/1AQOuDtK5IxnP-n3pvFrJtPOCR-qji5m6/view) |
| Klasifikasi intent | [intent-classifier.joblib](https://drive.google.com/file/d/143T-dAYGWTiSe_0LxtDitsUOgZT_2Ocb/view) | [intent-classifier.sha256](https://drive.google.com/file/d/1MZhUVLvi2anL3UmLrUfZgMA4JmySKsgF/view) |

Unduh keempat file tersebut ke `services/models/artifacts/`. Perintah untuk pelatihan, layanan inferensi, dan verifikasi checksum tercantum di [README layanan model](services/models/README.md).

## Arsitektur sistem

```mermaid
flowchart LR
    Browser[Aplikasi web Vue] -->|REST dan sesi| API[Hono API]
    API --> DB[(PostgreSQL)]
    API -->|URL bertanda tangan| Storage[(MinIO / S3)]
    Browser -->|Unggah dan unduh| Storage
    API --> Models[FastAPI: model penghuni dan klasifikasi intent]
    Browser -->|Chat Wisp| Pi[CloudflareOS: Pi dan LLM]
    Pi -->|Tool baca MCP| API
    API -->|Embedding dan reranker| AI[Workers AI]
    API -->|Pencarian potongan| Index[(Vectorize)]
    API -->|Pengingat jatuh tempo| Push[Web Push]
    Push --> Browser
```

Saat API dinyalakan dan setiap satu menit sesudahnya, worker latar belakang memproses jadwal berulang maupun sekali jalan, membuat pengingat, mencoba mengirim Web Push, dan memperbarui penilaian penghuni. Riwayat prediksi dan audit rute intent disimpan di PostgreSQL, sedangkan file kuitansi dan foto laporan disimpan di penyimpanan objek S3. Layanan model memuat file joblib yang sudah diverifikasi tanpa akses ke kredensial basis data aplikasi. Cloudflare Tunnel dan Nginx menyajikan aplikasi web dan API pada satu origin HTTPS, sementara layanan model hanya diakses dari dalam server tersebut.

| Teknologi | Sumber dan peran |
| --- | --- |
| [Vue 3](https://vuejs.org/), [Vite](https://vite.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/) | Aplikasi web, build, tipe statis, dan tampilan. Lihat [dependensi web](apps/web/package.json). |
| [Loom](packages/loom), [Spool](packages/spool), [Chart.js](https://www.chartjs.org/) | Formulir dan daftar resource, ekspor spreadsheet dan cetak, serta grafik dashboard. |
| [Hono](https://hono.dev/), [Sprindle](packages/sprindle), [Zod](https://zod.dev/), [Better Auth](https://www.better-auth.com/) | Rute HTTP, validasi skema, otorisasi, dan login. Lihat [dependensi API](apps/api/package.json). |
| [PostgreSQL](https://www.postgresql.org/), [Drizzle ORM](https://orm.drizzle.team/), [MinIO](https://min.io/) | Penyimpanan data persisten, migrasi basis data, dan penyimpanan file. |
| [Scikit-learn](https://scikit-learn.org/), [NumPy](https://numpy.org/), [joblib](https://joblib.readthedocs.io/), [FastAPI](https://fastapi.tiangolo.com/), [Uvicorn](https://www.uvicorn.org/) | Pelatihan model, perhitungan fitur, penyimpanan artefak model, dan inferensi. Lihat [dependensi Python](services/models/pyproject.toml) dan [uv lock file](services/models/uv.lock). |
| Wisp, CloudflareOS, [Workers AI](https://developers.cloudflare.com/workers-ai/), [Vectorize](https://developers.cloudflare.com/vectorize/) | Antarmuka chat, pemanggilan LLM dan tool call MCP, embedding BGE-M3, BGE reranking, dan indeks potongan dokumen. Lihat [rincian integrasi](deploy/cfos-verification.md). |
| [Nginx](https://nginx.org/), [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/), systemd | Publikasi web dan API serta pengelolaan layanan model dan basis data. Lihat [runbook deployment](deploy/README.md). |

<a id="submission-artifacts"></a>
## Berkas pengumpulan

Daftar berikut menghimpun dokumen, video, dan artefak pendukung yang diserahkan bersama aplikasi.

| Berkas | Keterangan |
| --- | --- |
| [Project brief](https://docs.google.com/document/d/1OY36lG18VZTJ-pDZHTZZTY8XIExMwlZa5LNNIbqRD4c/edit?usp=sharing) | Ringkasan hasil proyek, daftar periksa teknis, evaluasi, dan tautan luaran. |
| [Rencana proyek](Project%20Plan%20-%20A26-CS299.md) | Cakupan bisnis, tim, jadwal, dan kriteria penerimaan. |
| [Slide presentasi](docs/capstone/presentasi-capstone.pdf) | Kebutuhan bisnis, alur kerja, arsitektur, evaluasi, dan rencana penerapan. |
| [Video pitching](https://youtu.be/dA8ayQHCwaI) | Presentasi dan demo tim. |
| [Video demo bersubtitel](docs/capstone/demo-capstone.webm) | Demo dashboard, laporan penghuni, dan referensi API memakai data sampel. |
| [Panduan pemilik](docs/capstone/panduan-pemilik.pdf) | Petunjuk bergambar dalam Bahasa Indonesia untuk pemilik dan penghuni. |
| [Mockup low-fi](docs/capstone/mockup-lowfi.pdf) | Delapan rancangan awal layar aplikasi. |
| [Catatan verifikasi](docs/capstone/verification.md) | Pemeriksaan bertanggal untuk aplikasi, model, dan integrasi, beserta item yang masih terbuka. |
| [Indeks workstream](plans/capstone-workstreams.md) | Dokumen desain utama dan riwayat bukti pengerjaan. |
| [Migrasi basis data](apps/api/drizzle) | Skema PostgreSQL dan riwayat perubahannya. |

## Memulai cepat

Pasang Node.js 24 atau lebih baru, Git, PostgreSQL, dan penyimpanan objek yang kompatibel dengan S3, lalu gunakan versi pnpm yang tercatat di [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm setup:local
```

Perintah `setup:local` membuat file konfigurasi lokal yang belum ada dari template berikut. Sesuaikan nilainya dengan layanan lokal yang digunakan.

| File | Pengaturan |
| --- | --- |
| [apps/api/.env.example](apps/api/.env.example) | Port API, origin, basis data, Better Auth, admin awal, penyimpanan objek, dan layanan AI |
| [apps/web/.env.example](apps/web/.env.example) | Port aplikasi web dan target proxy API |
| [apps/api/.env.test.example](apps/api/.env.test.example) | Basis data terisolasi untuk Vitest |
| [apps/api/.env.e2e.example](apps/api/.env.e2e.example) | Basis data dan penyimpanan terisolasi untuk uji browser |

Setelah konfigurasi terisi, jalankan migrasi, seed awal, dan server pengembangan.

```sh
pnpm module:preflight -- --needs api,web
pnpm --filter @southneuhof/api db:migrate
pnpm --filter @southneuhof/api db:seed
pnpm dev
```

Proses seed membuat akun administrator dari `CARTA_ADMIN_EMAIL` dan `CARTA_ADMIN_PASSWORD`, tipe kamar, kategori kegiatan, serta peran pengguna. Buka port web sesuai `apps/web/.env`, dan pastikan nilai `VITE_API_URL`, `API_PORT`, `APP_ORIGIN`, serta `BETTER_AUTH_URL` selaras. Tambahkan data contoh penghuni, kamar, dan kegiatan melalui UI karena data presentasi hanya tersedia di aplikasi demo yang di-host.

### Menjalankan layanan model AI secara lokal

Pasang Python 3.11 dan [uv](https://docs.astral.sh/uv/), unduh kedua file model beserta checksum dari tautan di atas, lalu ikuti langkah di [panduan layanan model](services/models/README.md#serve). Untuk mereproduksi pelatihan dan analisis, jalankan perintah generator serta pelatihan yang terdokumentasi lalu buka ketiga notebook.

Atur `MODEL_SERVICE_URL` dan `MODEL_SERVICE_TOKEN` pada konfigurasi API. Untuk mengaktifkan chatbot secara penuh, siapkan akun CloudflareOS dan hubungkan kedua tool aplikasi sesuai [penyiapan CloudflareOS](deploy/cfos-verification.md), [panduan ingestion knowledge base](apps/api/knowledge/README.md), dan [template environment API](apps/api/.env.example).

### Memeriksa perubahan

Setelah target basis data dan penyimpanan uji terkonfigurasi, jalankan pemeriksaan berikut dari root repositori.

```sh
pnpm module:preflight -- --needs api,web,test,browser,storage
pnpm verify:module
pnpm test
pnpm type-check
```

Untuk pengujian browser pada rute tertentu, jalankan `pnpm verify:ui --config <path.json>`. Detail konfigurasi dan pemilihan pengujian tersedia di [panduan verifikasi modul](.agents/skills/verify-carta-module/SKILL.md).

## Keterbatasan dan rencana penerimaan

Sebelum uji coba langsung di kos selesai, beberapa batasan berikut perlu diperhatikan.

- Pelatihan model, evaluasi, dan analisis operasional masih memakai data fiktif dan pertanyaan buatan tim sehingga akurasinya pada kondisi kos nyata belum terukur.
- Dashboard menghitung angka dari data aplikasi aktif, sedangkan analisis Juni 2026 memakai dataset sintetis terpisah.
- Chatbot dapat meminta klarifikasi dan proses retrieval bisa gagal menemukan panduan pendukung, sehingga pemilik tetap memverifikasi sumber yang dirujuk dan mengubah data lewat formulir aplikasi.
- Pengingat WhatsApp merupakan fitur opsional pada rencana awal yang ditunda. Saat ini, pengingat tersedia lewat kotak masuk aplikasi dan Web Push.
- Uji coba oleh pemilik dan masukan UMKM dijadwalkan pada periode demo 24 sampai 31 Desember 2026. Perkembangan terbaru dan item yang belum selesai tercatat di [catatan verifikasi](docs/capstone/verification.md).

## Struktur workspace

Repositori ini dibagi ke beberapa direktori berikut sesuai tanggung jawabnya.

| Path | Tanggung jawab |
| --- | --- |
| [apps/api](apps/api/README.md) | Rute API, skema, izin akses, penyimpanan objek, dan worker latar belakang |
| [apps/web](apps/web/README.md) | Rute Vue, resource, dan adapter aplikasi |
| [services/models](services/models/README.md) | Pelatihan model, notebook, evaluasi, dan layanan inferensi |
| [analysis](analysis/README.md) | Analisis operasional dan laporan keluaran |
| [packages/sprindle](packages/sprindle/README.md) | Rute dan operasi backend |
| [packages/loom](packages/loom/README.md) | Resource, tampilan, dan input frontend |
| [packages/spool](packages/spool/README.md) | Ekspor cetak dan XLSX |
| `packages/utilities` | Utilitas frontend bersama |
| [plans](plans/README.md) | Desain modul dan catatan verifikasi |

Untuk mulai mengembangkan fitur, baca [AGENTS.md](AGENTS.md), [glosarium Carta](CONTEXT.md), [konvensi API](.agents/skills/api-conventions/SKILL.md), [arsitektur web](docs/architecture/web-application-architecture.md), [file routing](docs/architecture/file-routing.md), dan [DESIGN.md](DESIGN.md). Saat memperbarui paket dari upstream, ikuti [prosedur sinkronisasi framework](docs/framework-sync.md#update-carta-packages-in-a-project).
