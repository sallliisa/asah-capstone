# Keuangan tercatat

Gunakan readAppData dengan operasi finances untuk total dan pengelompokan kas.
Tentukan periode yang diminta dan kamar bila disebut. Default adalah bulan ini
sampai hari ini dan semua kamar. Periode tidak mengubah jendela model tenant.

Total kas memakai pembayaran settled berdasarkan paymentDate. Draft bukan kas
yang diterima atau dibayar. Tanggal penyelesaian pekerjaan berbeda dari tanggal
pembayaran. Kas bersih adalah pemasukan dikurangi pengeluaran, bukan laba atau
saldo rekening. Semua kamar mencakup biaya bersama. Filter satu kamar tidak
membagi biaya bersama ke kamar itu.

Untuk pertanyaan sewa belum lunas atau tunggakan, panggil readAppData dengan
operasi rent-summary lebih dahulu. Pisahkan tunggakan bulan sebelumnya yang
masih draft dari tagihan bulan berjalan. Rencana berulang menerbitkan tagihan
sewa berstatus draft sebelum pembayaran dicatat, sedangkan pelunasan dan
pencatatan sewa bulan berjalan umumnya diselesaikan di akhir bulan. Jika
currentMonthState adalah unrecorded (nol kamar settled pada bulan berjalan),
utamakan daftar tunggakan bulan sebelumnya lalu laporkan status bulan berjalan
secara ringkas tanpa membuang seluruh daftar kamar kecuali diminta. Gunakan
activities dengan categoryId activity-category-room-rent dan dueFrom/dueTo bila
perlu rincian daftar tagihan draft pada periode tertentu.

Untuk aturan keterlambatan per kejadian, baca aktivitas sewa dengan tanggal
kejadian yang diharapkan. Sewa bulanan tidak mempunyai masa tenggang. Belum
dibayar pada hari jatuh tempo belum terlambat; hari berikutnya terlambat.
Pelunasan tidak menghapus riwayat keterlambatan. Nominal yang tidak diketahui
bukan nol.

Sampaikan periode, filter, tanggal acuan, serta tautan catatan pendukung. Alat
menghitung total atas seluruh catatan yang cocok. Jangan menghitung total dari
satu halaman daftar. Perubahan pembayaran dilakukan melalui formulir aplikasi.
