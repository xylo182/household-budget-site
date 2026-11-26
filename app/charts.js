/* DompetKita — charts.js: grafik SVG murni (tanpa pustaka, tanpa jaringan).
   Donat pengeluaran per kategori dan batang tren bulanan. */
'use strict';

/* Donat: entries = [{label, value, color}]. Mengembalikan string SVG. */
function dkDonutChart(entries, size) {
  const total = entries.reduce((s, e) => s + e.value, 0);
  const r = 70;
  const cx = 90;
  const cy = 90;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  let arcs = '';
  for (const e of entries) {
    const frac = total > 0 ? e.value / total : 0;
    const len = Math.max(frac * circumference - 2, 0);
    arcs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + e.color +
      '" stroke-width="26" stroke-dasharray="' + len.toFixed(1) + ' ' + circumference.toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
    offset += frac * circumference;
  }
  const center = total > 0
    ? '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#1d2b29">Pengeluaran</text>' +
      '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="13" fill="#4b5c59">' + dkShortRupiah(total) + '</text>'
    : '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="14" fill="#4b5c59">Belum ada data</text>';
  return '<svg viewBox="0 0 180 180" width="' + (size || 180) + '" height="' + (size || 180) +
    '" role="img" aria-label="Diagram donat pengeluaran per kategori">' + arcs + center + '</svg>';
}

/* Batang berkelompok: pemasukan vs pengeluaran per bulan.
   months = [{label, income, expense}]. */
function dkTrendChart(months) {
  const W = 640;
  const H = 300;
  const padL = 58;
  const padB = 34;
  const padT = 18;
  const chartW = W - padL - 16;
  const chartH = H - padT - padB;
  const max = Math.max.apply(null, months.map((m) => Math.max(m.income, m.expense)).concat([1000000]));
  const y = (v) => padT + chartH - (v / max) * chartH;
  const groupW = chartW / months.length;
  const barW = Math.min(42, (groupW - 24) / 2);
  let bars = '';
  let labels = '';
  months.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const inH = Math.max((m.income / max) * chartH, 2);
    const exH = Math.max((m.expense / max) * chartH, 2);
    bars += '<rect x="' + (gx - barW - 3).toFixed(1) + '" y="' + y(m.income).toFixed(1) + '" width="' + barW +
      '" height="' + inH.toFixed(1) + '" rx="4" fill="#2e7d32"><title>Pemasukan ' + m.label + ': ' + dkRupiah(m.income) + '</title></rect>';
    bars += '<rect x="' + (gx + 3).toFixed(1) + '" y="' + y(m.expense).toFixed(1) + '" width="' + barW +
      '" height="' + exH.toFixed(1) + '" rx="4" fill="#0f766e"><title>Pengeluaran ' + m.label + ': ' + dkRupiah(m.expense) + '</title></rect>';
    bars += '<text x="' + (gx - barW / 2 - 3).toFixed(1) + '" y="' + (y(m.income) - 6).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#2e7d32">' + dkShortRupiah(m.income) + '</text>';
    bars += '<text x="' + (gx + barW / 2 + 3).toFixed(1) + '" y="' + (y(m.expense) - 6).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#0f766e">' + dkShortRupiah(m.expense) + '</text>';
    labels += '<text x="' + gx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="12" fill="#4b5c59">' + m.label + '</text>';
  });
  let grid = '';
  for (let k = 0; k <= 4; k++) {
    const gy = padT + (chartH * k) / 4;
    const val = max * (1 - k / 4);
    grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - 16) + '" y2="' + gy.toFixed(1) +
      '" stroke="#e4ddd0" stroke-width="1"/>';
    grid += '<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#4b5c59">' +
      dkShortRupiah(val) + '</text>';
  }
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik tren pemasukan dan pengeluaran tiga bulan terakhir">' +
    grid + bars + labels + '</svg>';
}

/* Batang horizontal sederhana untuk perbandingan kategori antar bulan. */
function dkCompareBars(rows) {
  const max = Math.max.apply(null, rows.map((r) => Math.max(r.prev, r.now)).concat([1]));
  let out = '';
  for (const r of rows) {
    const wPrev = Math.max((r.prev / max) * 100, 1.5);
    const wNow = Math.max((r.now / max) * 100, 1.5);
    const diff = r.now - r.prev;
    const diffText = diff === 0 ? 'sama' : (diff > 0 ? 'naik ' : 'turun ') + dkShortRupiah(Math.abs(diff));
    out += '<div class="bar-row"><div class="bar-head"><b>' + r.label + '</b><span class="num">' +
      dkShortRupiah(r.now) + ' · ' + diffText + '</span></div>' +
      '<div class="bar"><span style="width:' + wNow.toFixed(1) + '%;background:' + r.color + '"></span></div>' +
      '<div class="bar-note">Bulan lalu ' + dkRupiah(r.prev) + ' · bulan ini ' + dkRupiah(r.now) + '</div></div>';
  }
  return out;
}
