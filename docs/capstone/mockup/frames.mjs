import {
  box,
  btn,
  circle,
  embeddedImg,
  field,
  frame,
  grayFrame,
  line,
  lines,
  rect,
  text,
} from './svg-kit.mjs'

function frameDashboard(chartDataUri) {
  let c = ''
  c += text(28, 42, 'Dashboard', { size: 22, weight: 700 })

  c += box(28, 60, 1064, 212, '#FAFAFA', '#888888')
  c += text(44, 84, 'Kamar', { size: 14, weight: 600 })

  const rooms = [
    ['101', '#D9D9D9'], ['102', '#D9D9D9'], ['103', '#555555'], ['104', '#AAAAAA'], ['105', '#D9D9D9'], ['106', '#FFFFFF'],
    ['107', '#D9D9D9'], ['108', '#D9D9D9'], ['109', '#AAAAAA'], ['110', '#D9D9D9'], ['111', '#EFEFEF'], ['112', '#FFFFFF'],
    ['201', '#D9D9D9'], ['202', '#555555'], ['203', '#D9D9D9'], ['204', '#D9D9D9'], ['205', '#D9D9D9'], ['...', '#FFFFFF'],
  ]
  rooms.forEach(([num, fill], i) => {
    const col = i % 6
    const row = Math.floor(i / 6)
    const rx = 44 + col * 52
    const ry = 100 + row * 42
    c += rect(rx, ry, 44, 34, { fill, stroke: '#666666', sw: 1 })
    c += text(rx + 22, ry + 21, num, {
      size: 11,
      fill: fill === '#555555' ? '#FFFFFF' : '#111111',
      anchor: 'middle',
    })
  })

  c += text(386, 114, 'Terisi: xx  |  Kosong: x', { size: 12 })
  c += rect(386, 130, 12, 12, { fill: '#555555', stroke: '#555555', sw: 1 })
  c += text(406, 140, 'C (cek dulu)', { size: 12, fill: '#444444' })
  c += rect(386, 152, 12, 12, { fill: '#AAAAAA', stroke: '#666666', sw: 1 })
  c += text(406, 162, 'B', { size: 12, fill: '#444444' })
  c += rect(386, 174, 12, 12, { fill: '#D9D9D9', stroke: '#666666', sw: 1 })
  c += text(406, 184, 'A', { size: 12, fill: '#444444' })
  c += rect(386, 196, 12, 12, { fill: '#FFFFFF', stroke: '#666666', sw: 1 })
  c += text(406, 206, 'Kosong', { size: 12, fill: '#444444' })

  c += box(630, 88, 224, 162, '#FFFFFF', '#555555')
  c += text(646, 112, 'Kamar 103', { size: 13, weight: 700 })
  c += text(646, 132, 'Lorem ipsum', { size: 12, fill: '#444444' })
  c += btn(646, 144, 72, 22, 'Grade C', '#CCCCCC')
  c += lines(646, 184, ['Lorem ipsum dolor sit amet,', 'consectetur adipiscing elit.'], { size: 11, fill: '#666666' })
  c += text(646, 232, 'Detail kamar', { size: 11.5, decoration: 'underline' })

  c += box(28, 290, 520, 152, '#FAFAFA', '#888888')
  c += text(44, 314, 'Tugas terbuka', { size: 14, weight: 600 })
  c += lines(
    44,
    342,
    [
      'Sewa kamar 103 - lewat tenggat',
      'Lorem ipsum dolor sit amet',
      'Lorem ipsum dolor',
    ],
    { size: 12.5, fill: '#333333', lh: 28 }
  )

  c += box(572, 290, 520, 152, '#FAFAFA', '#888888')
  c += text(588, 314, 'Jadwal mendatang', { size: 14, weight: 600 })
  c += lines(
    588,
    342,
    [
      'Servis AC - Kamar 104',
      'Lorem ipsum dolor sit amet',
      'Lorem ipsum',
    ],
    { size: 12.5, fill: '#333333', lh: 28 }
  )

  c += box(28, 460, 1064, 296, '#FAFAFA', '#888888')
  c += text(44, 486, 'Arus kas', { size: 14, weight: 600 })
  c += field(44, 500, 160, 28, 'Dari tgl')
  c += field(214, 500, 160, 28, 'Sampai tgl')
  c += field(384, 500, 150, 28, 'Semua kamar')
  c += text(574, 519, 'Masuk: Rp 0   |   Keluar: Rp 0   |   Bersih: Rp 0', { size: 13, weight: 600 })
  c += text(44, 554, 'Harian   |   Akumulasi   |   Per kategori   |   Per kamar', { size: 12, fill: '#555555' })

  c += embeddedImg(44, 568, 560, 174, chartDataUri)
  c += rect(44, 568, 560, 174, { stroke: '#BBBBBB', sw: 1 })

  return frame({ name: 'Dashboard', content: c })
}

function frameDashboardMobile(chartDataUri) {
  let c = ''

  c += box(40, 32, 375, 716, '#FFFFFF', '#555555')
  c += text(58, 64, 'Dashboard', { size: 18, weight: 700 })

  c += box(58, 82, 339, 172, '#FAFAFA', '#888888')
  c += text(70, 104, 'Kamar', { size: 13, weight: 600 })
  const mRooms = [
    ['101', '#D9D9D9'], ['102', '#D9D9D9'], ['103', '#555555'], ['104', '#AAAAAA'], ['105', '#FFFFFF'],
    ['106', '#D9D9D9'], ['107', '#D9D9D9'], ['108', '#D9D9D9'], ['109', '#555555'], ['...', '#FFFFFF'],
  ]
  mRooms.forEach(([num, fill], i) => {
    const col = i % 5
    const row = Math.floor(i / 5)
    const rx = 70 + col * 62
    const ry = 118 + row * 40
    c += rect(rx, ry, 54, 32, { fill, stroke: '#666666', sw: 1 })
    c += text(rx + 27, ry + 20, num, {
      size: 11,
      fill: fill === '#555555' ? '#FFFFFF' : '#111111',
      anchor: 'middle',
    })
  })
  c += text(70, 232, 'Terisi: xx  Kosong: x  |  A  B  C', { size: 11, fill: '#555555' })

  c += box(58, 268, 339, 126, '#FAFAFA', '#888888')
  c += text(70, 290, 'Tugas terbuka', { size: 13, weight: 600 })
  c += lines(70, 316, ['Sewa kamar 103', 'Lorem ipsum dolor sit amet', 'Lorem ipsum'], {
    size: 12,
    fill: '#333333',
    lh: 24,
  })

  c += box(58, 408, 339, 258, '#FAFAFA', '#888888')
  c += text(70, 430, 'Arus kas', { size: 13, weight: 600 })
  c += text(70, 452, 'Masuk: Rp 0  |  Keluar: Rp 0', { size: 12, weight: 600 })
  c += embeddedImg(70, 466, 315, 184, chartDataUri)
  c += rect(70, 466, 315, 184, { stroke: '#BBBBBB', sw: 1 })

  c += circle(76, 714, 16, { fill: '#D9D9D9', stroke: '#555555' })
  c += text(76, 718, 'Pi', { size: 11, anchor: 'middle' })
  c += btn(312, 698, 84, 32, 'Menu', '#D9D9D9')

  c += box(520, 148, 340, 480, '#FFFFFF', '#555555')
  c += text(540, 182, 'Kos De Mansion', { size: 15, weight: 700 })
  c += line(520, 198, 860, 198)
  c += lines(
    540,
    232,
    ['Dashboard', 'Kamar', 'Kegiatan', 'Keuangan', 'Jadwal berulang', 'Notifikasi', 'Laporan kendala', 'Pengaturan'],
    { size: 13, fill: '#222222', lh: 38 }
  )
  c += btn(810, 578, 32, 32, 'X', '#D9D9D9')

  return frame({ name: 'Dashboard - Mobile', content: c })
}

function frameActivityDetail() {
  let c = ''
  c += text(40, 48, 'Detail Kegiatan', { size: 20, weight: 700 })
  c += btn(680, 26, 80, 32, 'Edit')

  c += box(40, 74, 720, 620, '#FAFAFA', '#888888')
  c += lines(
    64,
    112,
    [
      'Nama: Lorem ipsum dolor sit amet',
      'Kamar: 103',
      'Penghuni: Lorem ipsum',
    ],
    { size: 13, lh: 32 }
  )

  c += text(64, 214, 'Status kerja:', { size: 13 })
  c += field(180, 194, 180, 30, 'Terjadwal')

  c += line(64, 250, 736, 250)

  c += text(64, 286, 'Nominal:', { size: 13 })
  c += field(180, 266, 180, 30, 'Rp 1.500.000')

  c += text(64, 330, 'Jenis:', { size: 13 })
  c += field(180, 310, 180, 30, 'Pemasukan')

  c += text(64, 374, 'Status bayar:', { size: 13 })
  c += field(180, 354, 180, 30, 'Belum lunas')

  c += text(64, 418, 'Bukti:', { size: 13 })
  c += grayFrame(180, 404, 180, 110)

  c += line(64, 544, 736, 544)
  c += lines(
    64,
    578,
    [
      'Jatuh tempo: 05/12/2026',
      'Catatan: Lorem ipsum dolor sit amet, consectetur adipiscing elit,',
      'sed do eiusmod tempor incididunt ut labore.',
    ],
    { size: 12.5, fill: '#444444', lh: 26 }
  )

  return frame({ name: 'Detail Kegiatan', content: c })
}

function frameKeuangan() {
  let c = ''
  c += text(40, 48, 'Keuangan', { size: 20, weight: 700 })

  const cards = [
    ['Pemasukan', 'Rp 0'],
    ['Pengeluaran', 'Rp 0'],
    ['Kas bersih', 'Rp 0'],
    ['Belum lunas', '0'],
  ]
  cards.forEach(([lbl, val], i) => {
    const x = 40 + i * 265
    c += box(x, 72, 245, 76, '#F2F2F2', '#888888')
    c += text(x + 16, 98, lbl, { size: 12, fill: '#555555' })
    c += text(x + 16, 130, val, { size: 18, weight: 700 })
  })

  c += field(40, 174, 240, 32, 'Search...')
  c += btn(292, 174, 80, 32, 'Filter')
  c += btn(970, 174, 110, 32, '+ Tambah')

  c += box(40, 224, 1040, 340, '#FFFFFF', '#888888')
  c += rect(40, 224, 1040, 36, { fill: '#E8E8E8', stroke: '#888888', sw: 1 })
  c += text(58, 247, 'Kegiatan', { size: 12.5, weight: 600 })
  c += text(380, 247, 'Kamar', { size: 12.5, weight: 600 })
  c += text(500, 247, 'Status', { size: 12.5, weight: 600 })
  c += text(680, 247, 'Jenis', { size: 12.5, weight: 600 })
  c += text(860, 247, 'Nominal', { size: 12.5, weight: 600 })

  const rows = [
    ['Lorem ipsum dolor sit amet', '103', 'Belum lunas', 'Pemasukan', 'Rp 1.500.000'],
    ['Lorem ipsum dolor', '203', 'Belum lunas', 'Pemasukan', 'Rp 1.500.000'],
    ['Consectetur adipiscing elit', '103', 'Lunas', 'Pengeluaran', 'Rp 150.000'],
    ['Sed do eiusmod tempor', '101', 'Lunas', 'Pemasukan', 'Rp 1.500.000'],
    ['Ut labore et dolore magna', '104', 'Lunas', 'Pengeluaran', 'Rp 120.000'],
  ]
  rows.forEach((r, i) => {
    const y = 294 + i * 52
    if (i > 0) c += line(40, y - 24, 1080, y - 24)
    c += text(58, y, r[0], { size: 12.5 })
    c += text(380, y, r[1], { size: 12.5 })
    c += text(500, y, r[2], { size: 12.5 })
    c += text(680, y, r[3], { size: 12.5 })
    c += text(860, y, r[4], { size: 12.5 })
  })

  return frame({ name: 'Keuangan', content: c })
}

function frameTenantProfile() {
  let c = ''
  c += text(40, 48, 'Detail Penghuni', { size: 20, weight: 700 })

  c += box(40, 74, 1040, 200, '#FAFAFA', '#888888')
  c += text(64, 108, 'Nama Penghuni', { size: 16, weight: 700 })
  c += btn(214, 90, 76, 24, 'Grade C', '#CCCCCC')
  c += text(64, 134, 'email@example.com', { size: 12, fill: '#666666' })
  c += line(64, 152, 1056, 152)
  c += lines(
    64,
    180,
    [
      'Penilaian: Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      'Tunggakan: x hari   |   Perbaikan: x kali   |   Cleaning: x kali',
      'Tagihan nunggak: Rp 000.000',
    ],
    { size: 12.5, fill: '#333333', lh: 26 }
  )

  c += btn(40, 294, 150, 32, 'Riwayat Kegiatan', '#D9D9D9')
  c += btn(196, 294, 110, 32, 'Peran', '#FFFFFF')

  c += box(40, 336, 1040, 240, '#FFFFFF', '#888888')
  const rows = [
    ['Lorem ipsum dolor sit amet', 'Kamar 103', 'Rp 1.500.000'],
    ['Consectetur adipiscing elit', 'Kamar 103', 'Rp 150.000'],
    ['Sed do eiusmod tempor', 'Kamar 101', 'Rp 1.500.000'],
    ['Ut labore et dolore', 'Kamar 101', 'Rp 1.500.000'],
  ]
  rows.forEach((r, i) => {
    const y = 378 + i * 54
    if (i > 0) c += line(40, y - 24, 1080, y - 24)
    c += text(64, y, r[0], { size: 12.5 })
    c += text(540, y, r[1], { size: 12.5, fill: '#555555' })
    c += text(820, y, r[2], { size: 12.5 })
  })

  return frame({ name: 'Profil Penghuni', content: c })
}

function frameNotifications() {
  let c = ''
  c += text(40, 48, 'Notifikasi', { size: 20, weight: 700 })
  c += btn(510, 26, 130, 32, 'Aktifkan Push')
  c += btn(650, 26, 150, 32, 'Tandai Dibaca')

  c += text(40, 88, 'Semua   |   Belum dibaca', { size: 12.5, weight: 600 })

  const items = [
    ['Sewa kamar 103 lewat tenggat', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.', true],
    ['Servis AC kamar 104', 'Sed do eiusmod tempor incididunt ut labore et dolore.', true],
    ['Lorem ipsum dolor sit amet', 'Ut enim ad minim veniam, quis nostrud exercitation.', false],
    ['Consectetur adipiscing elit', 'Duis aute irure dolor in reprehenderit in voluptate.', false],
  ]
  items.forEach(([title, body, unread], i) => {
    const y = 108 + i * 96
    c += box(40, y, 760, 88, unread ? '#ECECEC' : '#FFFFFF', '#888888')
    c += text(58, y + 32, title, { size: 13.5, weight: unread ? 700 : 400 })
    c += text(58, y + 56, body, { size: 12, fill: '#555555' })
    if (unread) c += btn(742, y + 26, 40, 28, 'ok', '#FFFFFF')
  })

  return frame({ name: 'Notifikasi', content: c })
}

function frameIssueReports() {
  let c = ''
  c += text(40, 48, 'Laporkan Kendala', { size: 20, weight: 700 })

  c += box(40, 74, 580, 620, '#FAFAFA', '#888888')
  c += text(64, 110, 'Kamar', { size: 12.5, weight: 600 })
  c += field(64, 120, 520, 34, 'Kamar 101')

  c += text(64, 184, 'Judul', { size: 12.5, weight: 600 })
  c += field(64, 194, 520, 34, 'Lorem ipsum dolor')

  c += text(64, 258, 'Keterangan', { size: 12.5, weight: 600 })
  c += box(64, 268, 520, 128, '#FFFFFF', '#777777')
  c += lines(76, 294, ['Lorem ipsum dolor sit amet, consectetur adipiscing elit,', 'sed do eiusmod tempor incididunt ut labore.'], {
    size: 12,
    fill: '#666666',
  })

  c += text(64, 428, 'Foto', { size: 12.5, weight: 600 })
  c += grayFrame(64, 440, 180, 140)

  c += btn(380, 628, 90, 34, 'Batal', '#FFFFFF')
  c += btn(484, 628, 100, 34, 'Kirim', '#CCCCCC')

  return frame({ name: 'Lapor Kendala', content: c })
}

function framePiChat() {
  let c = ''
  c += box(220, 48, 680, 680, '#FFFFFF', '#444444')
  c += text(242, 82, 'Pi Chat', { size: 15, weight: 700 })
  c += text(878, 82, 'X', { size: 14, anchor: 'end' })
  c += line(220, 98, 900, 98)

  c += box(540, 126, 336, 44, '#E0E0E0', '#777777')
  c += text(556, 152, 'Siapa yg belum bayar bulan ini?', { size: 12.5 })

  c += box(244, 196, 520, 144, '#F5F5F5', '#888888')
  c += lines(
    260,
    224,
    [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      'Sed do eiusmod tempor incididunt ut labore et dolore magna',
      'aliqua. Ut enim ad minim veniam.',
    ],
    { size: 12.5, fill: '#333333', lh: 22 }
  )
  c += text(260, 314, 'Kamar 103   |   Kamar 203   |   Panduan', { size: 12, decoration: 'underline' })

  c += box(620, 370, 256, 40, '#E0E0E0', '#777777')
  c += text(636, 394, 'Lorem ipsum dolor?', { size: 12.5 })

  c += box(244, 434, 440, 72, '#F5F5F5', '#888888')
  c += lines(260, 462, ['Lorem ipsum dolor sit amet, consectetur', 'adipiscing elit.'], {
    size: 12.5,
    fill: '#333333',
    lh: 22,
  })

  c += field(244, 646, 550, 56, 'Tanya sesuatu...')
  c += btn(806, 646, 70, 56, 'Kirim', '#CCCCCC')

  return frame({ name: 'Pi Chat', content: c })
}

export function buildAllFrames(chartDataUri) {
  const specs = [
    ['01-dashboard', () => frameDashboard(chartDataUri)],
    ['02-dashboard-mobile', () => frameDashboardMobile(chartDataUri)],
    ['03-detail-kegiatan', () => frameActivityDetail()],
    ['04-keuangan', () => frameKeuangan()],
    ['05-profil-penghuni', () => frameTenantProfile()],
    ['06-notifikasi', () => frameNotifications()],
    ['07-lapor-kendala', () => frameIssueReports()],
    ['08-pi-chat', () => framePiChat()],
  ]
  return specs.map(([slug, fn]) => ({ slug, ...fn() }))
}
