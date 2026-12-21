(function () {
  var RP = CONFIG.RATE;
  var RC = CONFIG.CAPTAIN_RATE;
  var members = TIM.length;
  var BINTANG = 0;

  function $(i) { return document.getElementById(i); }
  function rp(n) { return 'Rp' + n.toLocaleString('id-ID'); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function open_(id) { $(id).classList.add('on'); }
  function closeAll() { document.querySelectorAll('.ov').forEach(function (o) { o.classList.remove('on'); }); }

  /* ---------- info member ---------- */
  $('iJoin').textContent = fmt(CONFIG.JOIN);
  $('tSince').textContent = fmt(CONFIG.CAPTAIN_SINCE);

  /* ---------- total pelanggan: Sahabat IRA vs SIP (dipisah per tgl registrasi) ---------- */
  var sahC = CUSTOMERS.filter(function (c) { return c.d < CONFIG.SIP_START; }).length;
  var sipC = CUSTOMERS.length - sahC;
  var extraReg = MONTHS[0].reg - CUSTOMERS.length;   // registrasi bulan 1 yang belum aktif (masuk Sahabat IRA)
  var restAkt = 0, restReg = 0;
  MONTHS.slice(1).forEach(function (m) { restAkt += m.ira + m.stl; restReg += m.reg; });
  $('tSahPer').textContent = 's/d ' + fmt(addDays(CONFIG.SIP_START, -1));
  $('tSipPer').textContent = 'mulai ' + fmt(CONFIG.SIP_START);
  $('tSahAkt').textContent = sahC;
  $('tSahReg').textContent = sahC + extraReg;
  $('tSipAkt').textContent = sipC + restAkt;
  $('tSipReg').textContent = sipC + restReg;

  /* ---------- QR (placeholder) & copy link ---------- */
  (function () {
    var N = 25, c = 4, svg = '<svg viewBox="0 0 ' + N * c + ' ' + N * c + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">';
    function fin(r, q) {
      var corners = [[0, 0], [0, N - 7], [N - 7, 0]];
      for (var k = 0; k < 3; k++) {
        var i = r - corners[k][0], j = q - corners[k][1];
        if (i >= -1 && i <= 7 && j >= -1 && j <= 7) {
          if (i < 0 || j < 0 || i > 6 || j > 6) return 0;
          return (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)) ? 1 : 0;
        }
      }
      return -1;
    }
    for (var r = 0; r < N; r++) for (var q = 0; q < N; q++) {
      var f = fin(r, q), on = f === -1 ? ((r * 131 + q * 71 + r * q) % 7 < 3) : f === 1;
      if (on) svg += '<rect x="' + q * c + '" y="' + r * c + '" width="' + c + '" height="' + c + '"/>';
    }
    $('qr').innerHTML = svg + '</svg>';
  })();
  $('copyLink').addEventListener('click', function () {
    var b = this;
    try { navigator.clipboard.writeText($('refLink').textContent); } catch (e) {}
    b.textContent = 'Tersalin ✓'; setTimeout(function () { b.textContent = 'Copy Link'; }, 1500);
  });

  /* ---------- ringkasan (ganti sesuai tab) ---------- */
  var totalAktif = MONTHS.reduce(function (s, m) { return s + m.ira + m.stl; }, 0);
  var totalReg = MONTHS.reduce(function (s, m) { return s + m.reg; }, 0);

  function renderSummary(p) {
    var el = $('summary');
    if (p === 'p1') {
      var aktif = CUSTOMERS.length, target = CONFIG.TARGET, pc = pct(aktif, target);
      el.className = 'stats';
      el.innerHTML =
        '<div class="stat hl"><small>Pelanggan Aktif</small><div class="v">' + aktif + ' <span>orang</span></div></div>' +
        '<div class="stat"><small>Target</small><div class="v">' + target + ' <span>orang</span></div></div>' +
        '<div class="stat"><small>Pencapaian</small><div class="v">' + pc + '%</div><div class="bar"><i style="width:' + Math.min(pc, 100) + '%"></i></div></div>' +
        '<div class="stat"><small>Sisa Target</small><div class="v">' + Math.max(target - aktif, 0) + ' <span>orang</span></div></div>';
    } else {
      el.className = 'stats c2';
      el.innerHTML =
        '<div class="stat"><small>Total Pelanggan Registrasi</small><div class="v">' + totalReg + ' <span>orang</span></div></div>' +
        '<div class="stat hl"><small>Total Pelanggan Aktif</small><div class="v">' + totalAktif + ' <span>orang</span></div></div>';
    }
  }

  /* ---------- popup detail ---------- */
  function detail(title, sub, withKom, list) {
    $('dTitle').textContent = title;
    $('dSub').textContent = sub;
    $('dHead').innerHTML = '<tr><th>Pelanggan</th><th>ID</th><th>Brand</th><th>Tgl Daftar</th><th>Tgl Aktivasi</th>' + (withKom ? '<th>Komisi</th>' : '') + '</tr>';
    $('dBody').innerHTML = list.map(function (c) {
      return '<tr><td>' + c.n + '</td><td>' + c.id + '</td><td>' + c.b + '</td><td>' + fmt(c.d) + '</td><td>' + fmt(c.a) + '</td>' + (withKom ? '<td><b>' + rp(RP) + '</b></td>' : '') + '</tr>';
    }).join('') || '<tr><td colspan="6" class="empty">Belum ada pelanggan.</td></tr>';
    open_('ovDetail');
  }

  /* ---------- tim saya ---------- */
  var sb = { ok: ['b-ok', 'Aktif'], no: ['b-no', 'Tidak aktif'] };
  function renderTim() {
    var tot = 0;
    $('timBody').innerHTML = TIM.map(function (m) {
      var n = m.ira + m.stl; tot += n;
      return '<tr><td><div class="mem"><div class="av">' + m.i + '</div>' + m.n + '</div></td><td>' + m.hp + '</td><td>' + m.kr + '</td><td><span class="badge ' + sb[m.st][0] + '">' + sb[m.st][1] + '</span></td><td>' + m.ira + '</td><td>' + m.stl + '</td><td><b>' + n + '</b></td><td><b>' + rp(n * RC) + '</b></td></tr>';
    }).join('');
    $('tAkt').textContent = tot;
    $('tKom').textContent = rp(tot * RC);
  }

  /* ---------- misi bulan pertama ---------- */
  var pos = 0;
  $('miles').innerHTML = MISI.map(function (m, idx) {
    var list = CUSTOMERS.slice(pos, pos + m.t); pos += m.t;
    m.list = list;
    var done = list.length, pc = pct(done, m.t);
    var st = done >= m.t ? ['b-ok', 'Tercapai'] : done > 0 ? ['b-run', 'Berjalan'] : ['b-no', 'Belum dimulai'];
    return '<div class="mile" data-m="' + idx + '"><div class="mile-h"><h4><small>' + m.k + '</small>' + m.nm + '</h4><span class="badge ' + st[0] + '">' + st[1] + '</span></div>' +
      '<p>' + m.ds + ' · Batas ' + m.bt + '</p>' +
      '<div class="nums"><span>' + done + ' / ' + m.t + ' pelanggan</span><span>' + pc + '%</span></div>' +
      '<div class="bar' + (done >= m.t ? ' ok' : '') + '"><i style="width:' + pc + '%"></i></div>' +
      (m.rw ? '<div class="rw">Komisi tambahan: <b>' + rp(CONFIG.BONUS_TETANGGA) + '</b></div>' : '') +
      '<span class="go">Lihat pelanggan ›</span></div>';
  }).join('');
  document.querySelectorAll('.mile').forEach(function (el) {
    el.addEventListener('click', function () {
      var m = MISI[el.dataset.m];
      detail(m.k + ' · ' + m.nm, m.list.length + ' dari ' + m.t + ' pelanggan aktif', false, m.list);
    });
  });

  /* ---------- estimasi TF: Kamis (aktivasi Jum–Sel) & Senin (aktivasi Rab–Kam) ---------- */
  var periods = [];
  (function () {
    var map = {};
    CUSTOMERS.forEach(function (c) {
      var t = tfInfo(c.a), k = t.pay.getTime();
      if (!map[k]) { map[k] = { s: t.s, e: t.e, tf: t.pay, list: [] }; periods.push(map[k]); }
      map[k].list.push(c);
    });
    periods.sort(function (x, y) { return x.tf - y.tf; });
    periods.forEach(function (p, i) { p.b = i; });
  })();

  /* bonus Misi Tetangga masuk ke jadwal TF saat misi tercapai */
  var misiT = MISI.filter(function (m) { return m.rw; })[0];
  var bonusDate = misiT.list[misiT.list.length - 1].a;
  var bonusB = periods.filter(function (p) { return p.tf.getTime() === tfInfo(bonusDate).pay.getTime(); })[0].b;

  /* tiap jenis komisi dipisah per baris */
  var krows = [];
  periods.forEach(function (p, x) {
    var capN = TIM.reduce(function (s, m) { return s + (m.per[p.b] || 0); }, 0);
    krows.push({ x: x, t: 'p', j: 'Komisi pribadi', n: p.list.length + ' pelanggan', v: p.list.length * RP });
    krows.push({ x: x, t: 'c', j: 'Komisi Captain', n: capN + ' pelanggan anggota', v: capN * RC });
    if (p.b === bonusB) krows.push({ x: x, t: 'b', j: 'Tambahan · Bonus Misi Tetangga', n: '–', v: CONFIG.BONUS_TETANGGA });
  });
  var lastX = -1;
  $('komBody').innerHTML = krows.map(function (r, idx) {
    var p = periods[r.x], first = r.x !== lastX; lastX = r.x;
    return '<tr class="click" data-r="' + idx + '"><td>' + (first ? '<b>' + fmtRange(p.s, p.e) + '</b>' : '') + '</td><td>' + r.j + '</td><td>' + r.n + '</td><td><b>' + rp(r.v) + '</b></td><td>' + fmtHari(p.tf) + '</td></tr>';
  }).join('');
  document.querySelectorAll('#komBody tr').forEach(function (tr) {
    tr.addEventListener('click', function () {
      var r = krows[tr.dataset.r], p = periods[r.x], h, rows;
      if (r.t === 'p') {
        h = '<tr><th>Pelanggan</th><th>ID</th><th>Brand</th><th>Tgl Daftar</th><th>Tgl Aktivasi</th><th>Komisi</th></tr>';
        rows = p.list.map(function (c) { return '<tr><td>' + c.n + '</td><td>' + c.id + '</td><td>' + c.b + '</td><td>' + fmt(c.d) + '</td><td>' + fmt(c.a) + '</td><td><b>' + rp(RP) + '</b></td></tr>'; });
      } else if (r.t === 'c') {
        h = '<tr><th>Anggota</th><th>Pelanggan Aktif</th><th>Periode Aktivasi</th><th>Komisi</th></tr>';
        rows = TIM.filter(function (m) { return (m.per[p.b] || 0) > 0; }).map(function (m) {
          return '<tr><td>' + m.n + '</td><td>' + m.per[p.b] + '</td><td>' + fmtRange(p.s, p.e) + '</td><td><b>' + rp(m.per[p.b] * RC) + '</b></td></tr>';
        });
      } else {
        h = '<tr><th>Misi</th><th>Syarat</th><th>Tgl Tercapai</th><th>Komisi</th></tr>';
        rows = ['<tr><td>' + misiT.nm + ' (D14)</td><td>' + misiT.t + ' pelanggan aktif</td><td>' + fmt(bonusDate) + '</td><td><b>' + rp(r.v) + '</b></td></tr>'];
      }
      $('dTitle').textContent = r.j + ' · ' + fmtRange(p.s, p.e);
      $('dSub').textContent = 'Estimasi transfer: ' + fmtHari(p.tf) + ' · Total ' + rp(r.v);
      $('dHead').innerHTML = h; $('dBody').innerHTML = rows.join('');
      open_('ovDetail');
    });
  });

  /* ---------- grafik akuisisi per bulan + bintang ---------- */
  var bulanBintang = MONTHS.map(function (m) { return m.ira + m.stl >= CONFIG.STAR_MIN; });
  BINTANG = Math.min(3, bulanBintang.filter(Boolean).length);
  var CI = '#E11D26', CS = '#F5A3A6';

  function renderAkq(f) {
    var rows = MONTHS.map(function (m) { return { i: f === 'Starlite' ? 0 : m.ira, s: f === 'IRA' ? 0 : m.stl }; });
    var max = Math.max.apply(null, rows.map(function (r) { return r.i + r.s; })) || 1;
    $('bars').innerHTML = rows.map(function (r, x) {
      var st = addDays(CONFIG.JOIN, x * 30);
      return '<div class="col"><b>' + (r.i + r.s) + (f === 'Semua' && bulanBintang[x] ? ' <em>★</em>' : '') + '</b>' +
        '<div class="stk"><i style="height:' + Math.round(r.s / max * 140) + 'px;background:' + CS + '"></i><i style="height:' + Math.round(r.i / max * 140) + 'px;background:' + CI + '"></i></div>' +
        '<span>' + BULAN[st.getMonth()] + ' ' + String(st.getFullYear()).slice(2) + '</span></div>';
    }).join('');
    $('legend').innerHTML = (f !== 'Starlite' ? '<span style="--c:' + CI + '">IRA</span>' : '') + (f !== 'IRA' ? '<span style="--c:' + CS + '">Starlite</span>' : '');
  }
  document.querySelectorAll('.pill').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.pill').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on'); renderAkq(b.dataset.f);
    });
  });

  /* ---------- bintang & daftar member ---------- */
  function renderBintang() {
    var s = ''; for (var i = 1; i <= 3; i++) s += '<span class="' + (i <= BINTANG ? 'on' : '') + '">★</span>';
    $('stars').innerHTML = s;
    $('starTxt').textContent = BINTANG >= 3 ? 'Selamat! Kamu sudah dapat 3 bintang dan bisa mendaftarkan member.' : BINTANG + ' dari 3 bintang. Kumpulkan 3 bintang untuk mendaftarkan member.';
    $('memTxt').textContent = 'Member terdaftar: ' + members + ' (minimal ' + CONFIG.MIN_MEMBERS + ', maksimal ' + CONFIG.MAX_MEMBERS + ')';
    $('memBar').style.width = pct(members, CONFIG.MAX_MEMBERS) + '%';
    $('btnDaftar').disabled = BINTANG < 3 || members >= CONFIG.MAX_MEMBERS;
    $('tAng').innerHTML = members + ' <span>/ ' + CONFIG.MAX_MEMBERS + '</span>';
  }

  function normHp(s) { return String(s).replace(/[^\d+]/g, '').replace(/^\+?62/, '0'); }
  function showErr(id, msg) { var e = $(id); e.textContent = msg; e.style.display = msg ? 'block' : 'none'; }

  $('btnDaftar').addEventListener('click', function (e) {
    e.stopPropagation();
    $('hp').value = ''; $('kr').value = '';
    showErr('hpErr', ''); showErr('krErr', '');
    open_('ovDaftar');
  });

  function submitMember() {
    var hp = normHp($('hp').value);
    var kr = $('kr').value.trim().toUpperCase();
    var ok = true;

    showErr('hpErr', ''); showErr('krErr', '');
    if (!/^08\d{7,11}$/.test(hp)) { showErr('hpErr', 'Nomor HP belum benar.'); ok = false; }
    else if (TIM.some(function (m) { return normHp(m.hp) === hp; })) { showErr('hpErr', 'Nomor HP ini sudah terdaftar di tim.'); ok = false; }

    if (!/^[A-Z0-9]{4,12}$/.test(kr)) { showErr('krErr', 'Kode referral 4–12 karakter, huruf/angka saja.'); ok = false; }
    else if (kr === 'ADEL26' || TIM.some(function (m) { return m.kr === kr; })) { showErr('krErr', 'Kode referral ini sudah dipakai.'); ok = false; }

    if (!ok) return;
    TIM.push({ n: 'Belum melengkapi data', i: '?', hp: hp, kr: kr, st: 'no', ira: 0, stl: 0, per: [0, 0, 0, 0] });
    renderTim();
    members++; renderBintang(); closeAll();
  }
  $('hpOk').addEventListener('click', submitMember);
  ['hp', 'kr'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') submitMember(); });
  });

  /* ---------- tab & popup ---------- */
  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.remove('on'); });
      document.querySelectorAll('.panel').forEach(function (x) { x.classList.remove('on'); });
      t.classList.add('on'); $(t.dataset.p).classList.add('on');
      renderSummary(t.dataset.p);
    });
  });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeAll); });
  document.querySelectorAll('.ov').forEach(function (o) { o.addEventListener('click', function (e) { if (e.target === o) closeAll(); }); });

  /* ---------- init ---------- */
  renderSummary('p1');
  renderTim();
  renderAkq('Semua');
  renderBintang();
})();
