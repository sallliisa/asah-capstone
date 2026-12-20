# Kamus data sintetis

Seluruh ID dan riwayat pada dataset model bersifat fiktif dan dihasilkan oleh `kos-generate` selama 18 bulan. Skemanya mengikuti kontrak `Activity`, jadwal sewa berulang, pengguna, kamar, dan cakupan data di aplikasi, tetapi bukan ekspor dari data hunian aktif. Kontrak API aplikasi tersedia di [OpenAPI 3.1 JSON](https://capstone.southneuhof.tech/api/openapi.json), sedangkan kontrak endpoint inferensi model tercatat di [services/models/README.md](README.md#serve).

## File dan partisi

| File | Isi |
| --- | --- |
| `data/histories.jsonl` | Satu baris per penghuni: split, kelompok kamar terkait, keluarga skenario, konteks kamar, penanda pindah/multi-kamar, cakupan data, kegiatan mentah, dan bukti skenario. |
| `data/plans.jsonl` | Daftar kejadian sewa bulanan yang diharapkan berisi penghuni, kamar, tanggal jatuh tempo, dan nominal. |
| `data/snapshots.jsonl` | Input bulanan per tanggal evaluasi, status kelayakan, vektor fitur, label prioritas sintetis, dan alasan skenario terpisah. Status penyelesaian masa depan dihapus dari input. |
| `data/manifest.json` | Seed, jumlah penghuni dan snapshot, pembagian split, jumlah label layak, dan hash SHA-256. |
| `intent-dataset.jsonl` | Pertanyaan template Bahasa Indonesia, intent, split, dan kelompok parafrase. |
| `intent-natural.jsonl` | Pertanyaan tulisan tangan Bahasa Indonesia, intent, dan split latih atau validasi. |
| `evaluations/intent-fresh-v4.jsonl` | Pertanyaan uji Bahasa Indonesia yang dibekukan, rute yang diharapkan, dan ID stabil. |

Setiap penghuni beserta kelompok kamar terkait ditempatkan dalam satu split (`420` latih, `90` validasi, `90` uji) agar snapshot yang berkorelasi tidak bocor antarpartisi. ID kamar dan ID penghuni hanya menjadi penaut konteks, bukan fitur numerik. Dataset intent awal juga menjaga setiap kelompok template tetap di satu split (`700/150/150` pertanyaan).

## Input Activity ringkas

| Kolom | Tipe dan arti |
| --- | --- |
| `id` | ID kegiatan fiktif agar satu data tidak dihitung dua kali. |
| `roomId` | ID kamar sumber. Kegiatan bersama tanpa kamar tidak dihitung. |
| `categoryId` | ID kategori master untuk perbaikan insidental, pembersihan ekstra atau rutin, servis terjadwal, dan sewa bulanan. |
| `workStatus` / `completedDate` | Status dan tanggal selesai pekerjaan. Jumlah pekerjaan selesai dihitung terpisah dari kas. |
| `financialKind` | `none`, `income`, atau `expense`. |
| `amount` | Nominal rupiah bulat atau `null` bila belum diketahui (tidak dianggap nol). |
| `paymentStatus` / `paymentDate` | Status `draft` atau `settled` beserta tanggal bayar nyata. Pembayaran masa depan tidak dihitung pada snapshot sebelumnya. |
| `occurrenceDate` | Tanggal jatuh tempo sewa berulang. Transaksi sekali jalan tidak memiliki referensi keterlambatan sewa. |

Snapshot dikelompokkan berdasarkan `tenantId` dan `asOfDate` beserta `coverage` (`repairsFrom`, `cleaningFrom`, `rentFrom`, `repairCostsComplete`) dan `recurrenceComplete`. Jendela observasi dimulai dari tanggal cakupan terbaru atau satu tahun kalender sebelum `asOfDate`. Data dinilai layak bila memiliki minimal 90 hari observasi, tiga tagihan sewa jatuh tempo bernominal diketahui, biaya perbaikan lengkap, dan jadwal sewa lengkap.

## Fitur dan label

Sembilan fitur terurut dan enam fitur baseline didefinisikan di `src/kos_models/features.py` serta dirinci pada [kontrak fitur](../../plans/room-detector/design.md#33-feature-contract). Hitungan perbaikan dan pembersihan ekstra memakai pekerjaan selesai, sedangkan biaya perbaikan memakai kas lunas dan laju dihitung per 30 hari observasi. Sewa bersifat bulanan tanpa masa tenggang, dan tagihan jatuh tempo hari itu belum terlambat. Servis AC berkala, pembersihan rutin, dan kejadian masa depan tidak menaikkan nilai fitur.

Label **A** berarti rutin, **B** perlu dicek, dan **C** cek lebih dulu berdasarkan jumlah kejadian, lama tunggakan berjalan, serta keterlambatan pembayaran lunas berulang. Snapshot yang belum memenuhi syarat tidak masuk pelatihan maupun metrik evaluasi.

## Label intent

| Label | Sasaran pertanyaan |
| --- | --- |
| `rooms` | Kondisi kamar/penghuni, riwayat perawatan, dan prioritas perhatian. |
| `schedules` | Tanggal rencana, kegiatan mendatang, dan jadwal pengingat. |
| `finances` | Biaya, pemasukan, pelunasan, dan tunggakan yang tercatat. |
| `guidance` | Petunjuk penggunaan aplikasi, penjelasan konsep, dan prosedur operasional. |
| `out-of-scope` | Permintaan di luar operasional kos atau penggunaan aplikasi. |

Setiap template memiliki lima variasi objek dalam split yang sama. Klasifikasi hanya melayani Bahasa Indonesia dan memakai fitur karakter untuk menangani singkatan maupun salah ketik ringan. Kalibrasi ketidakpastian ikut memanfaatkan probe pertanyaan tidak lengkap pada validasi. Pertanyaan yang ditolak dikembalikan sebagai permintaan klarifikasi alih-alih diarahkan ke konteks privat secara paksa.
