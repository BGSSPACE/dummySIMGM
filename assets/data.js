/* =====================================================
   DATA DUMMY + KONFIGURASI
   Ubah angka/tanggal di sini, tidak perlu sentuh app.js
   ===================================================== */

var CONFIG = {
  RATE: 50000,                        // komisi pribadi per pelanggan aktif
  CAPTAIN_RATE: 10000,                // komisi Captain per pelanggan aktif anggota
  BONUS_TETANGGA: 50000,              // bonus saat Misi Tetangga (D8–D14) tercapai
  JOIN: new Date(2026, 11, 23),       // tanggal bergabung member
  START: new Date(2026, 11, 24),      // tanggal aktivasi pertama (awal data dummy)
  SIP_START: new Date(2027, 0, 1),    // pelanggan yang registrasi mulai tgl ini masuk SIP; sebelumnya Sahabat IRA
  TARGET: 12,                         // target pelanggan aktif bulan pertama
  STAR_MIN: 12,                       // 1 bintang = min. 12 pelanggan aktif sebulan
  MIN_MEMBERS: 10,
  MAX_MEMBERS: 20,
  CAPTAIN_SINCE: new Date(2027, 2, 23)
};

var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
function daysBetween(a, b) { return Math.round((b.getTime() - a.getTime()) / 86400000); }
function fmt(d) { return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); }
function fmtHari(d) { return HARI[d.getDay()] + ', ' + fmt(d); }
function fmtShort(d) { return d.getDate() + ' ' + BULAN[d.getMonth()]; }
function fmtRange(s, e) {
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear())
    return s.getDate() + '–' + e.getDate() + ' ' + BULAN[e.getMonth()] + ' ' + e.getFullYear();
  return fmt(s) + ' – ' + fmt(e);
}

/* Aturan estimasi TF (Kamis & Senin):
   - TF Kamis  = pelanggan aktif Jumat, Sabtu, Minggu, Senin, Selasa
   - TF Senin  = pelanggan aktif Rabu, Kamis */
function tfInfo(a) {
  var off = { 5: 6, 6: 5, 0: 4, 1: 3, 2: 2, 3: 5, 4: 4 }[a.getDay()];
  var pay = addDays(a, off);
  if (pay.getDay() === 4) return { pay: pay, s: addDays(pay, -6), e: addDays(pay, -2) };  // Jum–Sel → Kamis
  return { pay: pay, s: addDays(pay, -5), e: addDays(pay, -4) };                            // Rab–Kam → Senin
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

/* Tim (khusus captain) - 12 anggota.
   per = jumlah pelanggan aktif anggota di tiap jadwal TF (urut: TF 1, 2, 3, 4) */
var TIM = [
  { n: 'Andi',   i: 'AN', hp: '0812-3456-7801', kr: 'ANDI26',   st: 'ok',   ira: 6, stl: 2, per: [2, 3, 1, 2] },
  { n: 'Sinta',  i: 'SI', hp: '0813-2200-4412', kr: 'SINTA26',  st: 'ok',   ira: 4, stl: 3, per: [1, 3, 1, 2] },
  { n: 'Budi',   i: 'BU', hp: '0857-9001-3320', kr: 'BUDI26',   st: 'no',   ira: 0, stl: 0, per: [0, 0, 0, 0] },
  { n: 'Rina',   i: 'RI', hp: '0821-5567-1190', kr: 'RINA26',   st: 'ok',   ira: 3, stl: 1, per: [0, 2, 1, 1] },
  { n: 'Dimas',  i: 'DI', hp: '0852-7788-3014', kr: 'DIMAS26',  st: 'ok',   ira: 2, stl: 2, per: [1, 1, 0, 2] },
  { n: 'Wulan',  i: 'WU', hp: '0878-4123-9087', kr: 'WULAN26',  st: 'ok',   ira: 5, stl: 0, per: [1, 2, 1, 1] },
  { n: 'Fajar',  i: 'FA', hp: '0819-6601-2245', kr: 'FAJAR26',  st: 'ok',   ira: 1, stl: 2, per: [0, 1, 0, 2] },
  { n: 'Putri',  i: 'PU', hp: '0856-3390-7712', kr: 'PUTRI26',  st: 'ok',   ira: 4, stl: 1, per: [1, 2, 1, 1] },
  { n: 'Rizal',  i: 'RZ', hp: '0838-2001-5568', kr: 'RIZAL26',  st: 'no',   ira: 0, stl: 0, per: [0, 0, 0, 0] },
  { n: 'Yoga',   i: 'YO', hp: '0813-9932-4467', kr: 'YOGA26',   st: 'ok',   ira: 2, stl: 1, per: [0, 1, 1, 1] },
  { n: 'Tari',   i: 'TA', hp: '0896-1145-8830', kr: 'TARI26',   st: 'ok',   ira: 3, stl: 0, per: [0, 0, 0, 3] },
  { n: 'Hendra', i: 'HE', hp: '0822-7054-6619', kr: 'HENDRA26', st: 'no',   ira: 0, stl: 0, per: [0, 0, 0, 0] }
];

/* Misi bulan pertama */
var MISI = [
  { k: 'D5',      nm: 'Penjualan Pertama dalam 5 Hari', ds: '2 pelanggan aktif.', t: 2, bt: 'hari ke-5' },
  { k: 'D6–D14',  nm: 'Misi Tetangga',                  ds: '6 pelanggan aktif.', t: 6, bt: 'hari ke-14', rw: 'bonus' },
  { k: 'D15–D30', nm: 'Misi Bintang',                   ds: '4 pelanggan aktif.', t: 4, bt: 'hari ke-30' }
];
