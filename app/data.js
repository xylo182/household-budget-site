/* DompetKita — data contoh Keluarga Hartono (Jakarta): tiga bulan nyata,
   September–November 2026. Semua angka dalam rupiah. Data ini hanya benih awal:
   pengguna bebas mengubah, menambah, dan menghapusnya; perubahan tersimpan di
   localStorage. */
'use strict';

const DK_CATEGORIES = [
  { id: 'gaji',        name: 'Gaji & Pemasukan',  type: 'income',  color: '#2e7d32' },
  { id: 'belanja',     name: 'Belanja Harian',    type: 'expense', color: '#0f766e' },
  { id: 'makan',       name: 'Makan & Minum',     type: 'expense', color: '#d97706' },
  { id: 'listrik-air', name: 'Listrik & Air',     type: 'expense', color: '#7c3aed' },
  { id: 'internet',    name: 'Internet & HP',     type: 'expense', color: '#0284c7' },
  { id: 'transport',   name: 'Transportasi',      type: 'expense', color: '#be185d' },
  { id: 'sekolah',     name: 'Sekolah Anak',      type: 'expense', color: '#b45309' },
  { id: 'cicilan',     name: 'Cicilan',           type: 'expense', color: '#475569' },
  { id: 'kesehatan',   name: 'Kesehatan',         type: 'expense', color: '#dc2626' },
  { id: 'hiburan',     name: 'Hiburan',           type: 'expense', color: '#65a30d' },
  { id: 'lainnya',     name: 'Lainnya',           type: 'expense', color: '#94a3b8' },
];

const DK_MONTHS = [
  { id: '2026-09', label: 'September 2026' },
  { id: '2026-10', label: 'Oktober 2026' },
  { id: '2026-11', label: 'November 2026' },
];

/* Anggaran bulanan per kategori (target pengeluaran, Rp). */
const DK_BUDGETS = {
  'belanja': 2500000,
  'makan': 1200000,
  'listrik-air': 650000,
  'internet': 600000,
  'transport': 1000000,
  'sekolah': 1300000,
  'cicilan': 1150000,
  'kesehatan': 400000,
  'hiburan': 500000,
  'lainnya': 400000,
};

/* Tujuan tabungan keluarga. */
const DK_GOALS = [
  { id: 'darurat',   name: 'Dana Darurat',        target: 20000000, saved: 12750000, note: 'Cadangan 3 bulan biaya hidup, disimpan di rekening terpisah.' },
  { id: 'liburan',   name: 'Liburan ke Yogyakarta', target: 6000000, saved: 3400000, note: 'Berangkat saat libur sekolah Desember — kereta dan penginapan.' },
  { id: 'pendidikan', name: 'Dana Pendidikan Anak', target: 15000000, saved: 5200000, note: 'Untuk biaya masuk SMP tahun ajaran baru.' },
];

function dkSampleTransactions() {
  const t = (id, date, desc, category, amount, type) => ({ id, date, desc, category, amount, type });
  return [
    /* ---------- September 2026 ---------- */
    t('sep-01', '2026-09-01', 'Gaji Budi — PT Cakra Logistik', 'gaji', 9500000, 'income'),
    t('sep-02', '2026-09-03', 'Honor freelance desain Sari', 'gaji', 2800000, 'income'),
    t('sep-03', '2026-09-05', 'Belanja mingguan Pasar Minggu', 'belanja', 612000, 'expense'),
    t('sep-04', '2026-09-06', 'SPP sekolah Dimas', 'sekolah', 1250000, 'expense'),
    t('sep-05', '2026-09-07', 'Token listrik PLN 500 ribu', 'listrik-air', 500000, 'expense'),
    t('sep-06', '2026-09-08', 'Bensin Pertamina', 'transport', 250000, 'expense'),
    t('sep-07', '2026-09-10', 'Tagihan IndiHome', 'internet', 350000, 'expense'),
    t('sep-08', '2026-09-12', 'Belanja Indomaret', 'belanja', 284000, 'expense'),
    t('sep-09', '2026-09-13', 'Makan siang keluarga di warteg', 'makan', 86000, 'expense'),
    t('sep-10', '2026-09-15', 'Cicilan motor Honda Beat', 'cicilan', 1150000, 'expense'),
    t('sep-11', '2026-09-16', 'Tagihan air PDAM', 'listrik-air', 118000, 'expense'),
    t('sep-12', '2026-09-18', 'Ojek online ke kantor', 'transport', 145000, 'expense'),
    t('sep-13', '2026-09-20', 'Belanja mingguan Pasar Minggu', 'belanja', 598000, 'expense'),
    t('sep-14', '2026-09-22', 'Buku & alat tulis Dimas', 'sekolah', 210000, 'expense'),
    t('sep-15', '2026-09-24', 'Pulsa & paket data', 'internet', 150000, 'expense'),
    t('sep-16', '2026-09-25', 'Nonton bioskop keluarga', 'hiburan', 240000, 'expense'),
    t('sep-17', '2026-09-26', 'Bensin Pertamina', 'transport', 250000, 'expense'),
    t('sep-18', '2026-09-27', 'Makan malam di restoran Padang', 'makan', 187000, 'expense'),
    t('sep-19', '2026-09-28', 'Obat flu & vitamin', 'kesehatan', 132000, 'expense'),
    t('sep-20', '2026-09-29', 'Belanja akhir bulan', 'belanja', 521000, 'expense'),
    t('sep-21', '2026-09-30', 'Jualan kue Sari di bazar RT', 'gaji', 620000, 'income'),

    /* ---------- Oktober 2026 ---------- */
    t('oct-01', '2026-10-01', 'Gaji Budi — PT Cakra Logistik', 'gaji', 9500000, 'income'),
    t('oct-02', '2026-10-04', 'Honor freelance desain Sari', 'gaji', 3100000, 'income'),
    t('oct-03', '2026-10-05', 'Belanja mingguan Pasar Minggu', 'belanja', 645000, 'expense'),
    t('oct-04', '2026-10-06', 'SPP sekolah Dimas', 'sekolah', 1250000, 'expense'),
    t('oct-05', '2026-10-07', 'Token listrik PLN 500 ribu', 'listrik-air', 500000, 'expense'),
    t('oct-06', '2026-10-08', 'Tagihan IndiHome', 'internet', 350000, 'expense'),
    t('oct-07', '2026-10-09', 'Bensin Pertamina', 'transport', 250000, 'expense'),
    t('oct-08', '2026-10-11', 'Belanja Indomaret', 'belanja', 312000, 'expense'),
    t('oct-09', '2026-10-12', 'Makan malam keluarga', 'makan', 214000, 'expense'),
    t('oct-10', '2026-10-14', 'Les privat matematika Dimas', 'sekolah', 400000, 'expense'),
    t('oct-11', '2026-10-15', 'Cicilan motor Honda Beat', 'cicilan', 1150000, 'expense'),
    t('oct-12', '2026-10-16', 'Tagihan air PDAM', 'listrik-air', 121000, 'expense'),
    t('oct-13', '2026-10-17', 'Ojek online ke kantor', 'transport', 168000, 'expense'),
    t('oct-14', '2026-10-19', 'Belanja mingguan Pasar Minggu', 'belanja', 588000, 'expense'),
    t('oct-15', '2026-10-21', 'Pulsa & paket data', 'internet', 150000, 'expense'),
    t('oct-16', '2026-10-22', 'Periksa gigi di puskesmas', 'kesehatan', 185000, 'expense'),
    t('oct-17', '2026-10-24', 'Langganan streaming film', 'hiburan', 149000, 'expense'),
    t('oct-18', '2026-10-25', 'Bensin Pertamina', 'transport', 250000, 'expense'),
    t('oct-19', '2026-10-26', 'Belanja mingguan Pasar Minggu', 'belanja', 603000, 'expense'),
    t('oct-20', '2026-10-27', 'Makan siang di luar', 'makan', 132000, 'expense'),
    t('oct-21', '2026-10-29', 'Servis motor ringan', 'transport', 275000, 'expense'),
    t('oct-22', '2026-10-30', 'Jualan kue Sari di bazar RT', 'gaji', 740000, 'income'),

    /* ---------- November 2026 ---------- */
    t('nov-01', '2026-11-01', 'Gaji Budi — PT Cakra Logistik', 'gaji', 9500000, 'income'),
    t('nov-02', '2026-11-02', 'Honor freelance desain Sari', 'gaji', 3200000, 'income'),
    t('nov-03', '2026-11-03', 'Belanja mingguan Pasar Minggu', 'belanja', 621000, 'expense'),
    t('nov-04', '2026-11-04', 'SPP sekolah Dimas', 'sekolah', 1250000, 'expense'),
    t('nov-05', '2026-11-05', 'Token listrik PLN 500 ribu', 'listrik-air', 485000, 'expense'),
    t('nov-06', '2026-11-06', 'Bensin Pertamina', 'transport', 250000, 'expense'),
    t('nov-07', '2026-11-07', 'Tagihan IndiHome', 'internet', 350000, 'expense'),
    t('nov-08', '2026-11-09', 'Belanja Indomaret', 'belanja', 298000, 'expense'),
    t('nov-09', '2026-11-10', 'Makan malam keluarga', 'makan', 198000, 'expense'),
    t('nov-10', '2026-11-12', 'Cicilan motor Honda Beat', 'cicilan', 1150000, 'expense'),
    t('nov-11', '2026-11-13', 'Tagihan air PDAM', 'listrik-air', 125000, 'expense'),
    t('nov-12', '2026-11-14', 'Ojek online ke kantor', 'transport', 152000, 'expense'),
    t('nov-13', '2026-11-16', 'Belanja mingguan Pasar Minggu', 'belanja', 589000, 'expense'),
    t('nov-14', '2026-11-17', 'Buku latihan & alat tulis', 'sekolah', 176000, 'expense'),
    t('nov-15', '2026-11-18', 'Pulsa & paket data', 'internet', 200000, 'expense'),
    t('nov-16', '2026-11-19', 'Makan siang di luar', 'makan', 145000, 'expense'),
    t('nov-17', '2026-11-20', 'Vitamin & obat batuk', 'kesehatan', 164000, 'expense'),
    t('nov-18', '2026-11-21', 'Bensin Pertamina', 'transport', 250000, 'expense'),
    t('nov-19', '2026-11-22', 'Belanja mingguan Pasar Minggu', 'belanja', 612000, 'expense'),
    t('nov-20', '2026-11-23', 'Nonton bioskop & jajan', 'hiburan', 285000, 'expense'),
    t('nov-21', '2026-11-24', 'Jualan kue Sari di bazar RT', 'gaji', 850000, 'income'),
    t('nov-22', '2026-11-25', 'Makan malam di restoran Padang', 'makan', 203000, 'expense'),
    t('nov-23', '2026-11-26', 'Belanja kebutuhan rumah', 'belanja', 342000, 'expense'),
  ];
}
