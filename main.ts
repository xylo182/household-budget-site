// DompetKita — program penyerahan entri (Node 22, standard library only).
//
// Situsnya adalah file statis di app/ (index.html + CSS + JS, tanpa build step,
// tanpa permintaan jaringan). Program ini menyerahkan situs itu: menyalin app/
// dan screenshots/ dari samping file ini ke /output, lalu menulis
// /output/dossier.json — ringkasan yang dibaca juri (tangkapan layar, berkas
// dan byte first load, serta sumber) — dengan pustaka make.fun yang divendor.
//
// vendor/makefun-frontend.ts dibiarkan apa adanya: penilai membangun ulang
// dossier.json dengan salinan pustaka yang sama dan membandingkan byte per byte.
//
// Di luar kontainer penilai, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gagal cepat dan jelas bila entri tidak lengkap, daripada menyerahkan
// /output yang sunyi: penilai menolak entri tanpa app/index.html.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html tidak ditemukan di ' + here);
}
if (!existsSync(join(here, 'vendor', 'makefun-frontend.ts'))) {
  throw new Error('vendor/makefun-frontend.ts tidak ditemukan di ' + here);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Batas penilai (reference/gate.json): text_max_bytes yang membentuk byte dossier;
// batas lainnya menolak entri yang memang akan ditolak penilai (lebih dari 4
// tangkapan layar atau satu di atas 256 KiB; lebih dari 993 berkas/direktori di
// app/ atau 16 MiB berkas app/: app/ dihitung bersama batas 1000 entri /output
// milik platform, beserta screenshots/ dan dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
