# Analisis operasional

Analisis ini meninjau kegiatan terbuka, perubahan kas lunas, dan prioritas pengecekan penghuni melalui [notebook operasional](notebooks/operations-analysis.ipynb) serta hasil keluarannya di [report.json](report.json). Untuk mereproduksi hasil, jalankan perintah generator dan pelatihan di [layanan model](../services/models/README.md), lalu buka notebook tersebut memakai environment Python yang sama.

Laporan sintetis bertanggal Juni 2026 mencatat 36 tagihan sewa yang melewati jatuh tempo, pembersihan rutin sebagai pos pengeluaran terbesar (Rp338.390.000), serta delapan contoh penghuni bernilai C beserta ID kegiatan pendukungnya. Total kas pada laporan telah dicocokkan ulang dengan data mentah melalui kueri SQLite terpisah. Indikator yang sama untuk data aplikasi aktif dapat dilihat langsung di [dashboard](https://capstone.southneuhof.tech/dashboard).
