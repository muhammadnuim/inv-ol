import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { headerAman } from '../server.mjs';

const app = join(dirname(fileURLToPath(import.meta.url)), '..'), dist = join(app, 'dist');
execFileSync(process.execPath, [join(app, 'bangun-vercel.mjs')]);
const baca = (p) => readFileSync(join(dist, p), 'utf8');

test('semua berkas yang dipanggil halaman ada di dist', () => {
  for (const hal of ['index.html', 'adegan/index.html']) {
    const alamat = [...baca(hal).matchAll(/(?:href|src)="(\/[^"#?]*)/g)].map((m) => m[1]);
    assert.ok(alamat.length > 5);
    for (const a of alamat) assert.ok(existsSync(join(dist, a)), `${hal} memanggil ${a}`);
  }
});

test('foto untuk semua kombinasi ada', () => {
  const p = JSON.parse(baca('adegan/pilihan.json'));
  const ekst = /join\('-'\)\}(\.\w+)`/.exec(baca('app.js'))[1];
  const kunci = (d) => ['', ...d.map((x) => x.kunci).filter((k) => k && k !== 'tanpa')];
  let n = 0;
  for (const { kunci: v } of p.venue) for (const a of kunci(p.adat)) for (const b of kunci(p.bunga)) for (const w of kunci(p.waktu)) {
    const nama = [v, a || 'tanpa', b, w].filter(Boolean).join('-') + ekst;
    assert.ok(existsSync(join(dist, 'adegan/gambar', nama)), nama); n++;
  }
  assert.equal(n, 1890);
});

test('setelan bersih dan alat kerja tidak ikut', () => {
  assert.deepEqual(Object.keys(JSON.parse(baca('api/setelan.json'))), ['merek', 'whatsapp', 'paket']);
  for (const p of ['adegan/alat', 'server.mjs', 'setelan.json']) assert.ok(!existsSync(join(dist, p)), p);
});

test('header pengaman di vercel.json sama dengan server', () => {
  const v = JSON.parse(readFileSync(join(app, 'vercel.json'), 'utf8'));
  assert.deepEqual(Object.fromEntries(v.headers[0].headers.map((h) => [h.key, h.value])), headerAman());
});
