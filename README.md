# DompetKita — Anggaran Rumah Tangga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xylo182/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xylo182/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga untuk Keluarga Hartono (Jakarta): dasbor bulanan,
daftar transaksi yang bisa ditambah/diubah/dihapus, anggaran per kategori,
tujuan tabungan, dan wawasan keuangan — semuanya dalam Bahasa Indonesia,
dengan angka nyata dalam rupiah untuk September–November 2026.

## Cara menjalankan

Situs ini statis, tanpa build step dan tanpa permintaan jaringan:

```sh
node serve.ts
# buka http://localhost:8080
```

Atau sajikan folder `app/` dengan server statis apa pun.

## Fitur

- **Dasbor** — pemasukan vs pengeluaran vs sisa, donat pengeluaran per kategori,
  progres anggaran, transaksi terakhir, dan ringkasan tabungan.
- **Transaksi** — tambah, ubah, hapus, saring per kategori/jenis, dan cari
  berdasarkan keterangan.
- **Anggaran** — target bulanan per kategori dengan bilah progres dan status
  Aman / Hampir habis / Melewati anggaran; target bisa diubah.
- **Tabungan** — tiga tujuan (dana darurat, liburan, pendidikan anak) dengan
  progres dan tombol tambah dana.
- **Wawasan** — grafik tren tiga bulan (SVG murni), perbandingan dengan bulan
  lalu, dan saran hemat yang dihitung dari data.
- **Tiga bulan data nyata** — September, Oktober, dan November 2026, bisa
  diganti lewat pemilih bulan di atas.
- **Tersimpan lokal** — semua perubahan tersimpan di localStorage peramban;
  ada tombol unduh data (JSON) dan kembalikan data contoh.

## Struktur

- `app/index.html` — kerangka halaman dan navigasi
- `app/style.css` — seluruh tampilan (responsif, termasuk tata letak ponsel)
- `app/data.js` — data contoh: kategori, anggaran, tujuan, dan transaksi
- `app/store.js` — pemuatan/penyimpanan (localStorage) dan perhitungan
- `app/charts.js` — grafik SVG murni (donat dan batang)
- `app/views.js` — render kelima halaman
- `app/main.js` — router hash dan pengikat form
- `main.ts` — program penyerahan (Node 22, stdlib saja)
- `vendor/makefun-frontend.ts` — pustaka dossier dari kit, tanpa perubahan
