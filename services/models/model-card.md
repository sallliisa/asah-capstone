# Kartu model penilaian penghuni v3

Model ini mengelompokkan penghuni ke prioritas pengecekan pemilik (**A** Rutin, **B** Perlu dicek, **C** Cek lebih dulu) dari riwayat perbaikan, pembersihan, dan pembayaran sewa yang tercatat. Pemilik tetap memeriksa kegiatan pendukung sebelum mengambil keputusan.

## Pelatihan

Classifier Histogram gradient-boosted trees dilatih pada 5.560 snapshot layak menggunakan sembilan fitur sebelumnya ditambah jumlah pembayaran sewa lunas yang terlambat. Kalkulator fitur yang sama dipakai saat pelatihan dan inferensi sehingga definisinya tidak bercabang. Skor model berupa indeks nilai yang diharapkan (0 sampai 2) dan hanya dibandingkan dalam versi model yang sama. Batas nilai dipilih dari split validasi serta sepuluh kasus referensi sehingga dua skenario perbaikan yang sebelumnya dinilai terlalu rendah kini sesuai target.

## Perbandingan pada data uji sintetis baru

Kedua model menilai 2.371 snapshot layak yang sama dari dua seed uji terpisah dengan pengelompokan berdasarkan penghuni.

| Metrik | Isolation Forest v2 | Boosted trees v3 |
| --- | ---: | ---: |
| Recall nilai C | 101/107 | 107/107 |
| Snapshot normal yang ditandai B atau C | 28/2.140 | 8/2.140 |
| Macro F1 | 0,7142 | 0,9832 |

Parameter model, hash dataset, batas keputusan, dan matriks konfusi tercatat di [evaluation.json](evaluation.json), sedangkan pembanding sebelumnya tersimpan di [tenant-v2.json](evaluations/tenant-v2.json).

## Penyajian

Layanan inferensi memeriksa checksum artifact, urutan fitur, daftar kelas, batas keputusan, dan versi scikit-learn sebelum melayani permintaan. API menyimpan setiap hasil beserta versi model dan menghitung ulang saat versi aktif berubah tanpa menimpa riwayat penilaian lama.
