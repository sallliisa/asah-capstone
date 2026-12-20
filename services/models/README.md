# Layanan model kos

Layanan FastAPI ini menyajikan model prioritas pengecekan penghuni dan klasifikasi intent Bahasa Indonesia untuk backend De Mansion Desk. Sebelum aplikasi dibuat, pemilik memeriksa riwayat pembayaran dan perbaikan penghuni secara manual dari catatan buku tanpa prioritas otomatis maupun pengelompokan pertanyaan.

Gunakan Python 3.11 dan `uv` agar dependensi tetap sesuai lock file. Pelatihan dijalankan di luar waktu start aplikasi pada satu thread CPU.

```sh
uv sync --frozen
uv run pytest
uv run kos-generate
uv run kos-train
```

Jalankan perintah di atas dari direktori `services/models`. Dataset hasil generator tersedia di `tenant-data.tar.gz` dan dapat diekstrak dengan perintah berikut.

```sh
mkdir -p data
tar -xzf tenant-data.tar.gz -C data
```

Kedua file model dan checksum SHA-256 (`tenant-detector.joblib`, `tenant-detector.sha256`, `intent-classifier.joblib`, `intent-classifier.sha256`) tersedia di [Google Drive](https://drive.google.com/drive/folders/1IgDBstorQ6hlxoqpbwCmxwocTbK7lida?usp=sharing). Unduh keempat file tersebut ke `services/models/artifacts/` untuk menjalankan layanan secara lokal tanpa melatih ulang. Rincian kolom, fitur, label, dan split dijelaskan di [kamus data](data-dictionary.md).

Kalkulator fitur bersama dipakai baik saat pelatihan maupun inferensi HTTP sehingga notebook tidak menduplikasi rumus fitur lain. Label A, B, dan C dihasilkan dari aturan prioritas sintetis tanpa memakai ID penghuni atau nama kamar sebagai fitur.

<a id="serve"></a>
## Menjalankan layanan

Pastikan keempat file artifact dan checksum sudah berada di `services/models/artifacts/`. Di Linux, jalankan layanan dengan token privat khusus layanan model.

```sh
export MODEL_SERVICE_TOKEN="$(openssl rand -hex 32)"
export TENANT_MODEL_PATH=artifacts/tenant-detector.joblib
export TENANT_MODEL_SHA256="$(cat artifacts/tenant-detector.sha256)"
export INTENT_MODEL_PATH=artifacts/intent-classifier.joblib
export INTENT_MODEL_SHA256="$(cat artifacts/intent-classifier.sha256)"
uv run uvicorn kos_models.server:app --host 127.0.0.1 --port 5195 --workers 1
```

Pasang token yang sama pada `apps/api/.env` bersama `MODEL_SERVICE_URL=http://127.0.0.1:5195`. Uji endpoint menggunakan perintah berikut.

```sh
curl --fail --silent --show-error http://127.0.0.1:5195/health \
  -H "Authorization: Bearer $MODEL_SERVICE_TOKEN"
curl --fail --silent --show-error http://127.0.0.1:5195/intent/classify \
  -H "Authorization: Bearer $MODEL_SERVICE_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{"question":"Berapa total pengeluaran perbaikan bulan ini?"}'
```

Seluruh rute (`GET /health`, `POST /tenant-detector/score`, dan `POST /intent/classify`) mewajibkan bearer token. `POST /tenant-detector/score` menerima `featureVersion: tenant-v1` dengan maksimal 25 data penghuni, lalu mengembalikan kelayakan data, fakta pendukung, nilai fitur, versi model, indeks skor, dan nilai A/B/C (atau tanpa skor bila cakupan data belum diketahui). Layanan ini tidak menyimpan kredensial basis data maupun dokumen panduan. Di server demo, API memanggilnya lewat loopback lokal.

## Evaluasi

Jalankan `uv run kos-train` untuk memverifikasi hash snapshot, melatih model Histogram gradient-boosted trees, lalu menulis file model dan checksum-nya. Rincian metrik, perbandingan kohort uji, dan batas model tersedia di [evaluation.json](evaluation.json) serta [kartu model](model-card.md).

## Klasifikasi intent

Jalankan `uv run kos-train-intent` untuk membangun router intent Bahasa Indonesia beserta laporannya. Endpoint `POST /intent/classify` menerima satu pertanyaan dan mengembalikan intent terpilih, `out-of-scope`, atau status ragu. Pemilihan dokumen privat dan pemeriksaan izin tetap dikendalikan oleh API aplikasi. Rincian metrik, contoh kesalahan, dan batasan tersedia di [intent-model-card.md](intent-model-card.md) serta [intent-evaluation.json](intent-evaluation.json).
