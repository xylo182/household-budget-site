/* DompetKita — views.js: merender kelima halaman (dasbor, transaksi, anggaran,
   tabungan, wawasan) dari state. Semua teks antarmuka berbahasa Indonesia. */
'use strict';

function dkEscape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function dkCategoryOptions(selectedId, onlyExpense) {
  return DK_CATEGORIES
    .filter((c) => !onlyExpense || c.type === 'expense')
    .map((c) => '<option value="' + c.id + '"' + (c.id === selectedId ? ' selected' : '') + '>' + c.name + '</option>')
    .join('');
}

function dkBudgetBarRow(state, monthId, catId) {
  const cat = dkCategory(catId);
  const target = state.budgets[catId] || 0;
  const spent = dkCategorySpend(state, monthId)[catId] || 0;
  const status = dkBudgetStatus(spent, target);
  const pct = Math.min(status.pct, 100);
  const barCls = status.cls === 'bad' ? 'bar over' : status.cls === 'warn' ? 'bar warn' : 'bar';
  const remain = target - spent;
  const note = target > 0
    ? (remain >= 0 ? 'Sisa ' + dkRupiah(remain) : 'Lebih ' + dkRupiah(-remain) + ' dari target')
    : 'Belum ada target — atur di halaman Anggaran.';
  return '<div class="bar-row"><div class="bar-head"><b>' + dkEscape(cat.name) + '</b>' +
    '<span class="num">' + dkRupiah(spent) + ' / ' + dkRupiah(target) + '</span></div>' +
    '<div class="' + barCls + '"><span style="width:' + pct + '%"></span></div>' +
    '<div class="bar-note">' + status.pct + '% · ' + status.label + ' · ' + note + '</div></div>';
}

/* ---------------- Dasbor ---------------- */
function dkRenderDashboard(state) {
  const month = state.month;
  const totals = dkMonthTotals(state, month);
  const spend = dkCategorySpend(state, month);
  const goals = dkGoalsTotal(state);
  const txs = dkMonthTransactions(state, month);
  const recent = txs.slice(0, 6);
  const savingRate = totals.income > 0 ? Math.round((totals.saved / totals.income) * 100) : 0;

  const donutEntries = Object.keys(spend)
    .map((id) => ({ label: dkCategory(id).name, value: spend[id], color: dkCategory(id).color }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 7);
  const topCats = Object.keys(state.budgets).slice(0, 4);

  const recentHtml = recent.length === 0
    ? '<p class="empty">Belum ada transaksi bulan ini. <a href="#/transactions">Tambah transaksi pertama</a>.</p>'
    : '<ul class="tx-list">' + recent.map((t) => {
        const cat = dkCategory(t.category);
        return '<li><span class="tx-dot" style="background:' + cat.color + '"></span>' +
          '<span class="tx-main"><span class="desc">' + dkEscape(t.desc) + '</span><br>' +
          '<span class="meta">' + dkFormatDate(t.date) + ' · ' + dkEscape(cat.name) + '</span></span>' +
          '<span class="tx-amt num ' + (t.type === 'income' ? 'pos' : 'neg') + '">' +
          (t.type === 'income' ? '+' : '−') + dkRupiah(t.amount) + '</span></li>';
      }).join('') + '</ul>';

  return '' +
  '<div class="page-head"><div><h1>Dasbor ' + dkMonthLabel(month) + '</h1>' +
  '<p class="lede">Ringkasan uang Keluarga Hartono bulan ini: berapa yang masuk, berapa yang keluar, dan berapa yang berhasil ditabung.</p></div>' +
  '<a class="btn" href="#/transactions">+ Tambah Transaksi</a></div>' +

  '<div class="grid grid-4">' +
    '<div class="card stat"><div class="label">Pemasukan</div><div class="big num pos">' + dkRupiah(totals.income) + '</div><div class="sub">' + txs.filter((t) => t.type === 'income').length + ' pemasukan bulan ini</div></div>' +
    '<div class="card stat"><div class="label">Pengeluaran</div><div class="big num neg">' + dkRupiah(totals.expense) + '</div><div class="sub">' + txs.filter((t) => t.type === 'expense').length + ' pengeluaran bulan ini</div></div>' +
    '<div class="card stat accent"><div class="label">Sisa / Ditabung</div><div class="big num">' + dkRupiah(totals.saved) + '</div><div class="sub">' + savingRate + '% dari pemasukan berhasil disimpan</div></div>' +
    '<div class="card stat"><div class="label">Total Tabungan</div><div class="big num">' + dkRupiah(goals.saved) + '</div><div class="sub">dari target ' + dkRupiah(goals.target) + ' di semua tujuan</div></div>' +
  '</div>' +

  '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><h2>Pengeluaran per Kategori <span class="tag">' + dkMonthLabel(month) + '</span></h2>' +
      '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">' +
      '<div>' + dkDonutChart(donutEntries, 180) + '</div>' +
      '<div style="flex:1;min-width:180px">' +
        donutEntries.map((e) => '<div class="kv"><span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:' + e.color + ';margin-right:7px"></i>' + dkEscape(e.label) + '</span><b class="num">' + dkRupiah(e.value) + '</b></div>').join('') +
      '</div></div>' +
      '<p class="small muted">Kategori terbesar bulan ini: <b>' + (donutEntries[0] ? dkEscape(donutEntries[0].label) : '—') + '</b>. <a href="#/insights">Lihat perbandingan tiga bulan →</a></p>' +
    '</section>' +

    '<section class="card"><h2>Anggaran Bulan Ini <a class="small" href="#/budgets">Atur anggaran →</a></h2>' +
      topCats.map((id) => dkBudgetBarRow(state, month, id)).join('') +
      '<p class="small muted">Empat kategori terbesar. Semua kategori ada di halaman Anggaran.</p>' +
    '</section>' +
  '</div>' +

  '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><h2>Transaksi Terakhir <a class="small" href="#/transactions">Semua transaksi →</a></h2>' + recentHtml + '</section>' +
    '<section class="card"><h2>Tujuan Tabungan <a class="small" href="#/goals">Lihat semua →</a></h2>' +
      state.goals.map((g) => {
        const pct = Math.min(Math.round((g.saved / g.target) * 100), 100);
        return '<div class="bar-row"><div class="bar-head"><b>' + dkEscape(g.name) + '</b><span class="num">' + pct + '%</span></div>' +
          '<div class="bar"><span style="width:' + pct + '%"></span></div>' +
          '<div class="bar-note">' + dkRupiah(g.saved) + ' dari ' + dkRupiah(g.target) + '</div></div>';
      }).join('') +
      '<p class="small muted">Sisa bulan ini ' + dkRupiah(totals.saved) + ' — sisihkan sebagian ke tujuan di atas sebelum habis untuk belanja.</p>' +
    '</section>' +
  '</div>';
}

/* ---------------- Transaksi ---------------- */
function dkRenderTransactions(state, filter) {
  const month = state.month;
  let list = dkMonthTransactions(state, month);
  if (filter.category) list = list.filter((t) => t.category === filter.category);
  if (filter.type) list = list.filter((t) => t.type === filter.type);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q) || dkCategory(t.category).name.toLowerCase().includes(q));
  }
  const income = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const rows = list.length === 0
    ? '<tr><td colspan="5" class="empty">Tidak ada transaksi yang cocok. Ubah filter atau tambah transaksi baru.</td></tr>'
    : list.map((t) => {
        const cat = dkCategory(t.category);
        return '<tr><td>' + dkFormatDate(t.date) + '</td>' +
          '<td><b>' + dkEscape(t.desc) + '</b><br><span class="muted small">' + dkEscape(cat.name) + '</span></td>' +
          '<td><span class="tag">' + (t.type === 'income' ? 'Masuk' : 'Keluar') + '</span></td>' +
          '<td class="amount num ' + (t.type === 'income' ? 'pos' : 'neg') + '">' + (t.type === 'income' ? '+' : '−') + dkRupiah(t.amount) + '</td>' +
          '<td><span class="btn-row">' +
            '<button type="button" class="btn btn-ghost btn-small" data-action="edit-tx" data-id="' + t.id + '">Ubah</button>' +
            '<button type="button" class="btn btn-danger btn-small" data-action="delete-tx" data-id="' + t.id + '">Hapus</button>' +
          '</span></td></tr>';
      }).join('');

  return '' +
  '<div class="page-head"><div><h1>Transaksi ' + dkMonthLabel(month) + '</h1>' +
  '<p class="lede">Semua pemasukan dan pengeluaran bulan ini. Cari, saring, ubah, atau hapus — perubahan langsung tersimpan.</p></div></div>' +

  '<div class="grid grid-2">' +
  '<section class="card"><h2 id="formTitle">Tambah Transaksi</h2>' +
    '<form id="txForm">' +
      '<input type="hidden" id="txId" value="">' +
      '<div class="form-row"><div class="field"><label for="txDate">Tanggal</label>' +
        '<input type="date" id="txDate" required value="2026-11-26"></div>' +
      '<div class="field"><label for="txType">Jenis</label>' +
        '<select id="txType"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div></div>' +
      '<div class="field"><label for="txDesc">Keterangan</label>' +
        '<input type="text" id="txDesc" required maxlength="120" placeholder="cth. Belanja mingguan Pasar Minggu"></div>' +
      '<div class="form-row"><div class="field"><label for="txCategory">Kategori</label>' +
        '<select id="txCategory">' + dkCategoryOptions('belanja') + '</select></div>' +
      '<div class="field"><label for="txAmount">Jumlah (Rp)</label>' +
        '<input type="number" id="txAmount" required min="1000" step="1000" placeholder="250000"></div></div>' +
      '<div class="btn-row"><button type="submit" class="btn" id="txSubmit">Simpan Transaksi</button>' +
      '<button type="button" class="btn btn-ghost" id="txCancel" hidden>Batalkan Ubahan</button></div>' +
    '</form></section>' +

  '<section class="card"><h2>Ringkasan Hasil Saring</h2>' +
    '<div class="kv"><span>Pemasukan yang tampil</span><b class="num pos">' + dkRupiah(income) + '</b></div>' +
    '<div class="kv"><span>Pengeluaran yang tampil</span><b class="num neg">' + dkRupiah(expense) + '</b></div>' +
    '<div class="kv"><span>Selisih</span><b class="num">' + dkRupiah(income - expense) + '</b></div>' +
    '<div class="kv"><span>Jumlah transaksi</span><b class="num">' + list.length + ' dari ' + dkMonthTransactions(state, month).length + '</b></div>' +
    '<p class="small muted">Tip: ubah bulan lewat pemilih bulan di atas untuk melihat transaksi September atau Oktober.</p>' +
  '</section></div>' +

  '<section class="card" style="margin-top:16px"><h2>Daftar Transaksi</h2>' +
    '<div class="toolbar">' +
      '<div class="field"><label for="fCategory">Kategori</label><select id="fCategory"><option value="">Semua kategori</option>' + dkCategoryOptions(filter.category || '') + '</select></div>' +
      '<div class="field"><label for="fType">Jenis</label><select id="fType"><option value="">Masuk &amp; keluar</option>' +
        '<option value="income"' + (filter.type === 'income' ? ' selected' : '') + '>Pemasukan</option>' +
        '<option value="expense"' + (filter.type === 'expense' ? ' selected' : '') + '>Pengeluaran</option></select></div>' +
      '<div class="field"><label for="fSearch">Cari keterangan</label><input type="search" id="fSearch" placeholder="cth. pasar, listrik, SPP" value="' + dkEscape(filter.q || '') + '"></div>' +
      '<button type="button" class="btn" id="fApply">Terapkan</button>' +
    '</div>' +
    '<div style="overflow-x:auto"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Jenis</th><th class="amount">Jumlah</th><th>Aksi</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div></section>';
}

/* ---------------- Anggaran ---------------- */
function dkRenderBudgets(state) {
  const month = state.month;
  const spend = dkCategorySpend(state, month);
  const totalTarget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = Object.keys(state.budgets).reduce((s, id) => s + (spend[id] || 0), 0);
  const totalStatus = dkBudgetStatus(totalSpent, totalTarget);

  const rows = Object.keys(state.budgets).map((catId) => {
    const cat = dkCategory(catId);
    const target = state.budgets[catId];
    const spent = spend[catId] || 0;
    const status = dkBudgetStatus(spent, target);
    const pct = Math.min(status.pct, 100);
    const barCls = status.cls === 'bad' ? 'bar over' : status.cls === 'warn' ? 'bar warn' : 'bar';
    return '<div class="card"><div class="goal-head"><h3>' + dkEscape(cat.name) + '</h3>' +
      '<span class="tag ' + status.cls + '">' + status.label + '</span></div>' +
      '<div class="bar-row"><div class="bar-head"><span class="num">' + dkRupiah(spent) + ' terpakai</span><span class="num">' + status.pct + '%</span></div>' +
      '<div class="' + barCls + '"><span style="width:' + pct + '%"></span></div>' +
      '<div class="bar-note">Target ' + dkRupiah(target) + ' · ' + (target - spent >= 0 ? 'sisa ' + dkRupiah(target - spent) : 'lebih ' + dkRupiah(spent - target)) + '</div></div>' +
      '<form class="inline-edit" data-budget-form="' + catId + '">' +
        '<label class="small" for="budget-' + catId + '">Target baru (Rp)</label>' +
        '<input type="number" id="budget-' + catId + '" name="target" min="0" step="50000" value="' + target + '" required>' +
        '<button type="submit" class="btn btn-ghost btn-small">Simpan Target</button></form></div>';
  }).join('');

  return '' +
  '<div class="page-head"><div><h1>Anggaran ' + dkMonthLabel(month) + '</h1>' +
  '<p class="lede">Tetapkan batas belanja tiap kategori di awal bulan, lalu pantau pemakaiannya. Anggaran yang lewat batas ditandai merah sebelum bulan berakhir.</p></div></div>' +
  '<div class="grid grid-4" style="margin-bottom:16px">' +
    '<div class="card stat"><div class="label">Total Anggaran</div><div class="big num">' + dkRupiah(totalTarget) + '</div><div class="sub">10 kategori belanja</div></div>' +
    '<div class="card stat"><div class="label">Terpakai</div><div class="big num neg">' + dkRupiah(totalSpent) + '</div><div class="sub">' + totalStatus.pct + '% dari total anggaran</div></div>' +
    '<div class="card stat"><div class="label">Sisa Anggaran</div><div class="big num ' + (totalTarget - totalSpent >= 0 ? 'pos' : 'neg') + '">' + dkRupiah(totalTarget - totalSpent) + '</div><div class="sub">' + (totalTarget - totalSpent >= 0 ? 'Masih dalam batas' : 'Sudah melewati batas') + '</div></div>' +
    '<div class="card stat"><div class="label">Status</div><div class="big num">' + totalStatus.label + '</div><div class="sub">Per ' + dkMonthLabel(month) + '</div></div>' +
  '</div>' +
  '<div class="grid grid-2">' + rows + '</div>' +
  '<p class="muted small" style="margin-top:14px">Anggaran berlaku untuk semua bulan; ubah target kapan saja dan perubahan langsung tersimpan. Pemakaian dihitung dari transaksi bulan yang sedang dipilih.</p>';
}

/* ---------------- Tabungan ---------------- */
function dkRenderGoals(state) {
  const goals = dkGoalsTotal(state);
  const cards = state.goals.map((g) => {
    const pct = Math.min(Math.round((g.saved / g.target) * 100), 100);
    const remain = Math.max(g.target - g.saved, 0);
    return '<div class="card"><div class="goal-head"><h2>' + dkEscape(g.name) + '</h2><span class="tag">' + pct + '% tercapai</span></div>' +
      '<p class="muted">' + dkEscape(g.note) + '</p>' +
      '<div class="bar"><span style="width:' + pct + '%"></span></div>' +
      '<div class="goal-amounts"><span>Terkumpul <b class="num">' + dkRupiah(g.saved) + '</b></span><span>Target <b class="num">' + dkRupiah(g.target) + '</b></span></div>' +
      '<div class="goal-amounts"><span>' + (remain > 0 ? 'Kurang <b class="num">' + dkRupiah(remain) + '</b> lagi' : '<b>Target tercapai!</b>') + '</span></div>' +
      '<form class="goal-form" data-goal-form="' + g.id + '">' +
        '<label class="small" for="goal-' + g.id + '" style="position:absolute;left:-9999px">Tambah dana</label>' +
        '<input type="number" id="goal-' + g.id + '" name="amount" min="10000" step="10000" placeholder="Jumlah dana (Rp)" required>' +
        '<button type="submit" class="btn btn-small">+ Tambah Dana</button></form></div>';
  }).join('');

  return '' +
  '<div class="page-head"><div><h1>Tujuan Tabungan</h1>' +
  '<p class="lede">Tiga tujuan keluarga: dana darurat untuk keadaan tak terduga, liburan, dan pendidikan anak. Tambah dana kapan saja — setiap rupiah tercatat.</p></div></div>' +
  '<div class="grid grid-3" style="margin-bottom:16px">' +
    '<div class="card stat accent"><div class="label">Total Terkumpul</div><div class="big num">' + dkRupiah(goals.saved) + '</div><div class="sub">di semua tujuan</div></div>' +
    '<div class="card stat"><div class="label">Total Target</div><div class="big num">' + dkRupiah(goals.target) + '</div><div class="sub">' + state.goals.length + ' tujuan aktif</div></div>' +
    '<div class="card stat"><div class="label">Kekurangan</div><div class="big num">' + dkRupiah(Math.max(goals.target - goals.saved, 0)) + '</div><div class="sub">untuk mencapai semua target</div></div>' +
  '</div>' +
  '<div class="grid grid-3">' + cards + '</div>' +
  '<section class="card" style="margin-top:16px"><h2>Aturan main tabungan keluarga</h2>' +
  '<p>Setiap tanggal 1, begitu gaji masuk, kami langsung memindahkan <b>Rp1.500.000</b> ke rekening tabungan sebelum belanja apa pun — “bayar diri sendiri dulu”. Dana darurat tidak boleh dipakai untuk belanja atau liburan; dana liburan boleh dipakai hanya setelah target tercapai.</p>' +
  '<p class="muted small">Menambah dana di sini menambah saldo tujuan. Untuk mencatat perpindahan uang dari rekening utama, tambahkan juga transaksi pengeluaran di halaman Transaksi.</p></section>';
}

/* ---------------- Wawasan ---------------- */
function dkRenderInsights(state) {
  const months = DK_MONTHS.map((m) => {
    const t = dkMonthTotals(state, m.id);
    return { label: m.label.replace(' 2026', ''), income: t.income, expense: t.expense, saved: t.saved };
  });
  const cur = state.month;
  const curIdx = DK_MONTHS.findIndex((m) => m.id === cur);
  const prevId = curIdx > 0 ? DK_MONTHS[curIdx - 1].id : null;
  const curSpend = dkCategorySpend(state, cur);
  const prevSpend = prevId ? dkCategorySpend(state, prevId) : {};
  const compareRows = Object.keys(curSpend)
    .map((id) => ({ label: dkCategory(id).name, color: dkCategory(id).color, now: curSpend[id], prev: prevSpend[id] || 0 }))
    .sort((a, b) => b.now - a.now)
    .slice(0, 6);

  const topCat = compareRows[0];
  const curTotals = dkMonthTotals(state, cur);
  const prevTotals = prevId ? dkMonthTotals(state, prevId) : null;
  const savingRate = curTotals.income > 0 ? Math.round((curTotals.saved / curTotals.income) * 100) : 0;

  const tips = [];
  if (topCat) {
    tips.push({ cls: '', text: '<b>Kategori terbesar bulan ini adalah ' + dkEscape(topCat.label) + ' (' + dkRupiah(topCat.now) + ').</b> ' +
      'Cek struk belanjanya: belanja harian yang direncanakan seminggu sekali biasanya lebih hemat daripada belanja harian tanpa daftar.' });
  }
  if (prevTotals) {
    const diff = curTotals.expense - prevTotals.expense;
    tips.push({ cls: diff > 0 ? 'warn' : '', text: 'Pengeluaran bulan ini ' + (diff > 0 ? '<b>naik ' + dkRupiah(diff) + '</b> dibanding ' + dkMonthLabel(prevId) + '.' : '<b>turun ' + dkRupiah(-diff) + '</b> dibanding ' + dkMonthLabel(prevId) + '.') +
      (diff > 0 ? ' Lihat kategori yang naik di atas — di situlah kebocoran paling mungkin terjadi.' : ' Pertahankan kebiasaan yang membuat pengeluaran turun bulan ini.') });
  }
  tips.push({ cls: savingRate >= 20 ? '' : 'warn', text: 'Tingkat tabungan bulan ini <b>' + savingRate + '%</b> dari pemasukan. ' +
    (savingRate >= 20 ? 'Sudah di atas patokan sehat 20% — bagus, pertahankan.' : 'Patokan sehat adalah 20%. Coba sisihkan dulu di tanggal gajian, sebelum uang terpakai untuk hal lain.') });
  const over = Object.keys(state.budgets).filter((id) => (curSpend[id] || 0) > state.budgets[id]);
  if (over.length > 0) {
    tips.push({ cls: 'bad', text: '<b>' + over.length + ' kategori melewati anggaran:</b> ' + over.map((id) => dkEscape(dkCategory(id).name)).join(', ') + '. Pertimbangkan menaikkan targetnya bulan depan — atau menahan belanja di kategori itu sampai gajian berikutnya.' });
  } else {
    tips.push({ cls: '', text: '<b>Semua kategori masih dalam anggaran.</b> Tidak ada kategori yang melewati batas bulan ini.' });
  }

  return '' +
  '<div class="page-head"><div><h1>Wawasan Keuangan</h1>' +
  '<p class="lede">Tren tiga bulan terakhir dan apa artinya untuk keluarga. Semua hitungan berasal dari transaksi yang tercatat — bukan perkiraan.</p></div></div>' +
  '<div class="grid grid-2">' +
    '<section class="card"><h2>Tren Pemasukan vs Pengeluaran</h2><div class="chart-box">' + dkTrendChart(months) + '</div>' +
      '<div class="legend"><span><i style="background:#2e7d32"></i>Pemasukan</span><span><i style="background:#0f766e"></i>Pengeluaran</span></div>' +
      '<p class="small muted">September–November 2026. Pemasukan naik karena honor freelance Sari bertambah; pengeluaran paling tinggi di Oktober karena servis motor dan les privat.</p></section>' +
    '<section class="card"><h2>Perbandingan dengan Bulan Lalu</h2><p class="small muted">' + dkMonthLabel(cur) + ' vs ' + (prevId ? dkMonthLabel(prevId) : '—') + '</p>' +
      dkCompareBars(compareRows) + '</section>' +
  '</div>' +
  '<section class="card" style="margin-top:16px"><h2>Yang Bisa Dilakukan Bulan Ini</h2>' +
    tips.map((t) => '<div class="tip ' + t.cls + '">' + t.text + '</div>').join('') +
    '<div class="grid grid-3" style="margin-top:12px">' +
      months.map((m) => '<div><div class="label muted small">' + m.label + ' 2026</div><div class="kv"><span>Ditabung</span><b class="num pos">' + dkRupiah(m.saved) + '</b></div></div>').join('') +
    '</div></section>';
}
