/* =====================================================
   DATA DUMMY + KONFIGURASI
   Ubah angka/tanggal di sini, tidak perlu sentuh app.js
   ===================================================== */

var CONFIG = {
  RATE: 50000,                        // komisi per pelanggan aktif (satu-satunya komisi)
  JOIN: new Date(2026, 11, 23),       // tanggal bergabung member
  START: new Date(2026, 11, 24),      // tanggal aktivasi pertama (awal data dummy)
  PERIOD_DAYS: 3,                     // 1 periode pencairan = 3 hari
  TRANSFER_DAY: 4,                    // estimasi transfer di hari ke-4 dari awal periode
  TARGET: 12,                         // target pelanggan aktif bulan pertama
  STAR_MIN: 12,                       // 1 bintang = min. 12 pelanggan aktif sebulan
  MEMBERS: 12,                        // jumlah member terdaftar saat ini
  MIN_MEMBERS: 10,
  MAX_MEMBERS: 20,
  CAPTAIN_SINCE: new Date(2027, 2, 23)
};

var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
function daysBetween(a, b) { return Math.round((b.getTime() - a.getTime()) / 86400000); }
function fmt(d) { return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); }
function fmtShort(d) { return d.getDate() + ' ' + BULAN[d.getMonth()]; }
function fmtRange(s, e) {
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear())
    return s.getDate() + '–' + e.getDate() + ' ' + BULAN[e.getMonth()] + ' ' + e.getFullYear();
  return fmt(s) + ' – ' + fmt(e);
}

/* Pelanggan bulan pertama: 1 pelanggan aktif per hari mulai 24 Des 2026.
   Tgl daftar = 1 hari sebelum tgl aktivasi. */
var CUSTOMERS_RAW = [
  ['Budi S.', 'IRA-1021', 'IRA'],
  ['Siti A.', 'IRA-1022', 'IRA'],
  ['Joko P.', 'STL-2001', 'Starlite'],
  ['Dewi L.', 'IRA-1030', 'IRA'],
  ['Agus T.', 'IRA-1034', 'IRA'],
  ['Maya K.', 'STL-2007', 'Starlite'],
  ['Hadi R.', 'IRA-1041', 'IRA'],
  ['Lina M.', 'IRA-1046', 'IRA'],
  ['Rudi H.', 'IRA-1050', 'IRA'],
  ['Tono W.', 'STL-2012', 'Starlite'],
  ['Nia P.', 'IRA-1058', 'IRA'],
  ['Eko D.', 'IRA-1063', 'IRA']
];
var CUSTOMERS = CUSTOMERS_RAW.map(function (c, i) {
  var a = addDays(CONFIG.START, i);
  return { n: c[0], id: c[1], b: c[2], d: addDays(a, -1), a: a };
});

/* Akuisisi per bulan (bulan 1 dihitung dari CUSTOMERS, bulan 2 dst dummy).
   reg = total pelanggan yang registrasi, ira+stl = yang sudah aktif. */
function cntBrand(b) { return CUSTOMERS.filter(function (c) { return c.b === b; }).length; }
var MONTHS = [
  { ira: cntBrand('IRA'), stl: cntBrand('Starlite'), reg: 14 },
  { ira: 9, stl: 5, reg: 16 },
  { ira: 8, stl: 5, reg: 15 }
];

/* Pelanggan yang sudah registrasi tapi belum aktif */
var PENDING = [
  { n: 'Yani S.', id: 'IRA-1070', b: 'IRA',      d: new Date(2027, 2, 19), why: 'Instalasi terlambat' },
  { n: 'Dika F.', id: 'STL-2018', b: 'Starlite', d: new Date(2027, 2, 20), why: 'Menunggu jadwal instalasi' }
];

/* Tim (khusus captain) */
var TIM = [
  { n: 'Andi',  i: 'AN', hp: '0812-3456-7801', kr: 'ANDI26',  st: 'ok', ira: 6, stl: 2 },
  { n: 'Sinta', i: 'SI', hp: '0813-2200-4412', kr: 'SINTA26', st: 'ok', ira: 4, stl: 3 },
  { n: 'Budi',  i: 'BU', hp: '0857-9001-3320', kr: 'BUDI26',  st: 'no', ira: 0, stl: 0 }
];

/* Misi bulan pertama */
var MISI = [
  { k: 'D5',    nm: 'Penjualan Pertama dalam 5 Hari', ds: '2 pelanggan aktif.', t: 2, bt: 'hari ke-5' },
  { k: 'D6–D7', nm: 'Milestone',                      ds: '2 pelanggan aktif.', t: 2, bt: 'hari ke-7' },
  { k: 'D8–D14', nm: 'Misi Tetangga',                 ds: '4 pelanggan aktif.', t: 4, bt: 'hari ke-14' },
  { k: 'D15–D30', nm: 'Misi Bintang',                 ds: '4 pelanggan aktif.', t: 4, bt: 'hari ke-30' }
];
