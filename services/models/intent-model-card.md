# Kartu model klasifikasi intent Bahasa Indonesia

Model ini mengarahkan satu pertanyaan utuh ke salah satu dari lima kelas: `rooms`, `schedules`, `finances`, `guidance`, atau `out-of-scope`. Aplikasi hanya memuat dokumen workflow privat setelah prediksi domain diterima. Bila model ragu, chatbot meminta klarifikasi. Permintaan gabungan perlu dipisah sebelum diklasifikasikan.

## Pelatihan dan pemilihan batas

Model dilatih dari `services/models` menggunakan `uv run kos-train-intent` dengan logistic regression serta fitur TF-IDF kata dan karakter. Setiap pertanyaan latih tulisan tangan diberi bobot tiga kali lebih besar dibanding variasi template.

Dataset awal berisi 1.000 pertanyaan sintetis dalam split `700/150/150` dengan kelompok template tetap berada di satu split. Dataset natural menambahkan 248 pertanyaan latih dan 74 validasi tulisan tangan yang mencakup bahasa percakapan, prosedur produk, serta pertanyaan di luar topik yang memakai kata mirip domain kos. Data validasi menentukan batas keyakinan `0,80` (margin `0`) dengan syarat nol kesalahan terima pada kedua himpunan validasi tanpa menurunkan cakupan sebelumnya. Sebanyak 114 pertanyaan tulisan tangan baru dibekukan khusus untuk pengujian.

## Hasil uji berpasangan

Kedua versi diuji pada pertanyaan yang sama melalui rute lokal `POST /intent/classify`.

| Kelompok uji baru | v3 benar | v4 benar |
| --- | ---: | ---: |
| Rooms | 6 dari 30 | 12 dari 30 |
| Guidance | 0 dari 30 | 8 dari 30 |
| Schedules | 6 dari 12 | 6 dari 12 |
| Finances | 4 dari 12 | 6 dari 12 |
| Ambigu (perlu klarifikasi) | 15 dari 16 | 16 dari 16 |
| Di luar cakupan (ditolak tegas) | 0 dari 14 | 6 dari 14 |

Kesalahan rute workflow turun dari delapan menjadi satu (pertanyaan tentang aturan kategori pengeluaran yang masuk ke `finances`). Pada split uji berkelompok, pertanyaan yang diterima naik dari `76/150` menjadi `82/150` tanpa kesalahan terima, meski cakupan `finances` turun dari `24` menjadi `21` dari `30`. Macro F1 naik dari `0,8326` menjadi `0,9184`.

Laporan dan pertanyaan beku tersedia di [intent-evaluation.json](intent-evaluation.json), [evaluations/intent-v3.json](evaluations/intent-v3.json), dan [evaluations/intent-fresh-v4.jsonl](evaluations/intent-fresh-v4.jsonl).

## Runtime

Layanan Python privat memeriksa checksum artifact serta versi scikit-learn sebelum memuat model. API meneruskan pertanyaan lengkap ke `POST /intent/classify`, sedangkan tool baca MCP memeriksa izin akses pemilik sebelum mengembalikan data workflow. Evaluasi retrieval potongan panduan dilakukan secara terpisah.
