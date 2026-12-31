'use strict';
/* Jendela demo dan formulir coba. Memakai s, P, h, $, nama, ringkas, ubah, ubahK, urlDemo dari app.js.
   Isian diolah dengan aturan yang sama seperti server undangan (/adegan/isi/), lalu dibaca demo lewat window.HASIL_DEMO.
   Tidak ada isian yang dikirim ke server: teks disimpan di localStorage, foto dan lagu hanya di memori halaman ini. */
(() => {
  const J = $('jendela'), T = $('tayang'), F = $('isian'), G = $('isianGulir'), KUNCI = 'undangan-coba', lebar = matchMedia('(min-width:900px)');
  const SAMPEL = {
    orang: { pria: { panggilan: 'Raka', lengkap: 'Raka Pradana', orangTua: 'Putra dari Bapak Contoh dan Ibu Contoh' }, wanita: { panggilan: 'Nadia', lengkap: 'Nadia Larasati', orangTua: 'Putri dari Bapak Contoh dan Ibu Contoh' } },
    acara: { tanggal: '2027-06-12', jamMulai: '15:00', jamSelesai: '19:00', tempat: 'Nama Tempat Acara', alamat: 'Jalan Contoh No. 1, Nama Kota' },
    tamu: 'Sahabat',
    rundown: [{ jam: '15:00', judul: 'Tamu tiba', ket: '' }, { jam: '15:30', judul: 'Akad atau pemberkatan', ket: '' }, { jam: '17:00', judul: 'Makan bersama', ket: '' }, { jam: '18:30', judul: 'Foto bersama', ket: '' }],
    rekening: [{ bank: 'Bank Contoh', nomor: '000 1234 567', atasNama: 'Nama mempelai' }],
    cerita: [{ judul: 'Awal bertemu', isi: 'Contoh cerita. Tulis kapan dan di mana kalian pertama kali bertemu.' }, { judul: 'Memutuskan menikah', isi: 'Contoh cerita. Tulis momen saat kalian yakin untuk melangkah bersama.' }],
  };
  let M = null, I = null, iframe = null, batas = 0, lama = 0, basi = false, panelTampil = '';

  /* ---- isian ---- */
  const salin = (x) => JSON.parse(JSON.stringify(x));
  const alamatBlob = (v) => (typeof v === 'string' && v.startsWith('blob:') ? v : '');
  function isiAwal() {
    const A = salin(M.AWAL);
    return { ...A, tamu: '', rundown: salin(SAMPEL.rundown), cerita: salin(SAMPEL.cerita), hadiah: { ...A.hadiah, rekening: salin(SAMPEL.rekening) } };
  }
  function muatIsian() {
    try { const d = JSON.parse(localStorage.getItem(KUNCI)); if (d && typeof d === 'object') return { ...M.rapikan(d, M.AWAL, () => ''), tamu: M.teks(d.tamu, 60) }; } catch { /* simpanan rusak atau diblokir: mulai dari contoh */ }
    return isiAwal();
  }
  function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(I)); } catch { /* penyimpanan diblokir: isian tetap ada selama halaman terbuka */ } }
  const ambil = (p) => p.split('.').reduce((o, k) => o[k], I);
  const taruh = (p, v) => { const k = p.split('.'), z = k.pop(); k.reduce((o, x) => o[x], I)[z] = v; };
  function berubah() { basi = true; simpan(); tulisKabar(); }
  function tulisKabar() {
    $('isianKabar').textContent = !M ? '' : basi ? 'Ada isian yang belum tampil di undangan.' : 'Undangan sudah sesuai isianmu.';
    $('tampilkan').disabled = !M;
  }
  /* sapaan bawaan menyebut tempatnya, jadi ikut berganti saat tempat diganti */
  function ikutTempat() {
    if (!I) return; const S = Object.values(M.SAPA), B = M.SAPA[s.venue], K = I.percakapan; if (!B) return;
    K.mempelai = K.mempelai.map((t) => (S.some((x) => x.mempelai === t) ? B.mempelai : t)); if (S.some((x) => x.pakSurya === K.pakSurya)) K.pakSurya = B.pakSurya;
  }

  /* bentuk akhir untuk halaman undangan. Yang wajib tetapi kosong diisi contoh, per orang dan per tempat supaya tidak tercampur */
  function hasil() {
    const k = s.k, d = M.rapikan({ ...I, venue: s.venue, adat: s.adat, bunga: s.bunga, waktu: s.waktu, cuaca: s.cuaca, karakter: { pria: { kulit: k.kulitpria, rambut: k.rambutpria }, wanita: { kulit: k.kulitwanita, rambut: k.rambutwanita, kerudung: k.kerudung, warna: k.warna } } }, M.AWAL, alamatBlob);
    const contoh = M.kurang(d).length > 0, a = d.acara, C = SAMPEL.acara;
    for (const x of ['pria', 'wanita']) { const o = d.mempelai[x]; if (o.panggilan) continue; if (o.lengkap) o.panggilan = o.lengkap.split(' ')[0].slice(0, 30); else Object.assign(o, { ...SAMPEL.orang[x], ...(o.orangTua && { orangTua: o.orangTua }) }); }
    if (!a.jamMulai) { a.jamMulai = C.jamMulai; a.jamSelesai ||= C.jamSelesai; }
    a.tanggal ||= C.tanggal; if (!a.tempat) { a.tempat = C.tempat; a.alamat ||= C.alamat; } if (!M.petaSah(a.peta)) a.peta = '';
    return { ...M.susun(d, { nama: M.teks(I.tamu, 60) || SAMPEL.tamu }, '/', true), contoh, bukaPanel: panelTampil };
  }
  window.HASIL_DEMO = () => (M && I ? hasil() : null);

  /* ---- pembuat bidang ---- */
  const tombol = (teks, kelas, saat, label) => { const b = h('button', kelas, teks, { type: 'button', ...(label && { 'aria-label': label }) }); b.addEventListener('click', saat); return b; };
  function bungkus(label, x, ket) { const l = h('label', '', null); l.append(h('span', '', label), x); if (ket) l.append(h('span', 'ket', ket)); return l; }
  function bidang(p, label, o = {}) {
    const x = h(o.area ? 'textarea' : 'input', '', null, { ...(o.area ? { rows: o.area } : { type: o.tipe || 'text' }), 'data-p': p, ...(o.maks && { maxlength: o.maks }), ...(o.contoh && { placeholder: o.contoh }), ...o.atribut });
    const v = ambil(p); x.value = o.baris ? v.join('\n') : v;
    x.addEventListener('input', () => { taruh(p, o.baris ? x.value.split('\n') : o.tipe === 'number' ? +x.value : x.value); berubah(); if (o.saat) o.saat(); });
    return bungkus(label, x, o.ket);
  }
  function pilihan(label, D, nilai, saat, atribut) {
    const x = h('select', '', null, atribut); for (const o of D) x.append(new Option(o.nama, o.kunci)); x.value = nilai; x.addEventListener('change', () => saat(x.value)); return bungkus(label, x);
  }
  function centang(p, label, ket) {
    const x = h('input', '', null, { type: 'checkbox', 'data-p': p }), l = h('label', 'centang', null), t = h('span', '', label); x.checked = ambil(p); x.addEventListener('change', () => { taruh(p, x.checked); berubah(); });
    t.append(h('small', '', ket)); l.append(x, t); return l;
  }
  const dua = (...a) => { const d = h('div', 'dua'); d.append(...a); return d; };
  const judul = (t) => h('h3', '', t), ket = (t) => h('p', 'ket', t);
  /* pertanyaan di tempat, bukan jendela di atas jendela */
  function tanya(wadah, teks, ya, saat) {
    const batal = () => { wadah.replaceChildren(); }; wadah.replaceChildren(h('p', '', teks), tombol(ya, 'tombol', () => { batal(); saat(); }), tombol('Batal', 'kecil-saja', batal)); wadah.querySelector('button').focus();
  }

  const BARIS = {
    rundown: { baru: { jam: '', judul: '', ket: '' }, maks: 30, tambah: 'Tambah acara', kolom: [['jam', 'Jam', 'time'], ['judul', 'Acara', 'text', 80], ['ket', 'Keterangan', 'text', 200]], cek: (r) => (r.judul || !(r.jam || r.ket) ? '' : 'Isi nama acaranya supaya ikut tampil.') },
    'hadiah.rekening': { baru: { bank: '', nomor: '', atasNama: '' }, maks: 8, tambah: 'Tambah rekening', kolom: [['bank', 'Bank atau dompet digital', 'text', 50], ['nomor', 'Nomor', 'text', 40], ['atasNama', 'Atas nama', 'text', 80]], cek: (r) => ((r.bank && r.nomor) || !(r.bank || r.nomor || r.atasNama) ? '' : 'Isi nama bank dan nomornya supaya ikut tampil.') },
    cerita: { foto: true, baru: { judul: '', isi: '', foto: '' }, maks: 12, tambah: 'Tambah bagian cerita', kolom: [['judul', 'Judul', 'text', 80], ['isi', 'Cerita', 'area', 900]], cek: () => '' },
  };
  function daftar(p) {
    const w = h('div', 'daftar-isian', null, { 'data-daftar': p }), B = BARIS[p];
    const tulis = (fokus) => {
      const L = ambil(p);
      w.replaceChildren(...L.map((r, i) => {
        const d = h('div', 'butir'), salah = h('p', 'salah', B.cek(r)), alat = h('div', 'alat');
        for (const [k, l, t, n] of B.kolom) { const x = h(t === 'area' ? 'textarea' : 'input', '', null, { ...(t === 'area' ? { rows: 3 } : { type: t }), ...(n && { maxlength: n }) }); x.value = r[k]; x.addEventListener('input', () => { r[k] = x.value; salah.textContent = B.cek(r); berubah(); }); d.append(bungkus(l, x)); }
        if (B.foto) d.append(kotakFoto(r, 'Pilih foto untuk cerita ini', `Foto cerita ${i + 1}`));
        if (i) alat.append(tombol('Naikkan', 'kecil-saja', () => { L.splice(i - 1, 0, L.splice(i, 1)[0]); berubah(); tulis(i - 1); }, `Naikkan baris ${i + 1}`));
        alat.append(tombol('Hapus', 'kecil-saja hapus', () => { if (B.foto && r.foto) URL.revokeObjectURL(r.foto); L.splice(i, 1); berubah(); tulis(-1); }, `Hapus baris ${i + 1}`));
        d.append(salah, alat); return d;
      }));
      if (L.length < B.maks) w.append(tombol(B.tambah, 'tombol', () => { L.push({ ...B.baru }); berubah(); tulis(L.length - 1); }));
      if (fokus === -1) w.querySelector(':scope>.tombol')?.focus(); else if (fokus >= 0) w.children[fokus].querySelector('input').focus();
    };
    tulis(); return w;
  }

  /* foto dikecilkan di perangkat ini, sama seperti di admin */
  async function kecilkan(f) {
    const u = URL.createObjectURL(f);
    try {
      const g = new Image(); g.src = u; try { await g.decode(); } catch { throw new Error(`${f.name} tidak bisa dibaca. Pakai foto JPG atau PNG.`); }
      const z = Math.min(1, 1600 / Math.max(g.naturalWidth, g.naturalHeight)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.round(g.naturalWidth * z); c.height = Math.round(g.naturalHeight * z);
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height);
      return URL.createObjectURL(await new Promise((ok) => { c.toBlob(ok, 'image/jpeg', 0.86); }));
    } finally { URL.revokeObjectURL(u); }
  }
  function unggah(teks, terima, banyak, saat, selesai) {
    const w = h('div', 'tombol unggah'), t = h('span', '', teks), i = h('input', '', null, { type: 'file', accept: terima, 'aria-label': teks, ...(banyak && { multiple: '' }) }), salah = h('p', 'salah', '', { role: 'alert' }), luar = document.createDocumentFragment();
    i.addEventListener('change', async () => {
      const D = [...i.files]; if (!D.length) return; i.disabled = true; let gagal = '', n = 0;
      for (const f of D) { t.textContent = `Menyiapkan ${++n} dari ${D.length}`; try { await saat(f); berubah(); } catch (e) { gagal ||= e.message; } }
      selesai(gagal);
    });
    w.append(t, i); luar.append(w, salah); luar.salah = salah; return luar;
  }
  /* satu foto yang disimpan di o.foto */
  function kotakFoto(o, ajakan, alt) {
    const w = h('div', 'daftar-isian');
    const tulis = (gagal = '') => {
      const v = o.foto, u = unggah(v ? 'Ganti foto' : ajakan, 'image/*', false, async (f) => { const b = await kecilkan(f); if (o.foto) URL.revokeObjectURL(o.foto); o.foto = b; }, tulis); u.salah.textContent = gagal; w.replaceChildren();
      if (v) { const d = h('div', 'foto'); d.append(h('img', '', null, { src: v, alt }), tombol('Hapus foto', 'kecil-saja hapus', () => { URL.revokeObjectURL(v); o.foto = ''; berubah(); tulis(); })); w.append(d); }
      w.append(u);
    };
    tulis(); return w;
  }
  function kotakGaleri(p, ajakan) {
    const w = h('div', 'daftar-isian');
    const tulis = (gagal = '') => {
      const L = ambil(p);
      w.replaceChildren(...L.map((g, i) => {
        const d = h('div', 'foto'), x = h('input', '', null, { type: 'text', maxlength: 120, placeholder: 'Keterangan foto', 'aria-label': `Keterangan foto ${i + 1}` }), alat = h('div', 'alat'); x.value = g.ket; x.addEventListener('input', () => { g.ket = x.value; berubah(); });
        if (i) alat.append(tombol('Majukan', 'kecil-saja', () => { L.splice(i - 1, 0, L.splice(i, 1)[0]); berubah(); tulis(); }, `Majukan foto ${i + 1}`));
        alat.append(tombol('Hapus', 'kecil-saja hapus', () => { URL.revokeObjectURL(g.file); L.splice(i, 1); berubah(); tulis(); }, `Hapus foto ${i + 1}`));
        d.append(h('img', '', null, { src: g.file, alt: g.ket || `Foto ${i + 1}` }), x, alat); return d;
      }));
      if (L.length < 40) { const u = unggah(ajakan, 'image/*', true, async (f) => { if (L.length >= 40) throw new Error('Galeri sudah penuh, paling banyak 40 foto.'); L.push({ file: await kecilkan(f), ket: '' }); }, tulis); u.salah.textContent = gagal; w.append(u); }
    };
    tulis(); return w;
  }
  function kotakLagu() {
    const w = h('div', 'daftar-isian');
    const tulis = (gagal = '') => {
      const v = I.musik, u = unggah(v ? 'Ganti lagu' : 'Pilih lagu', '.mp3,.m4a,.ogg,.wav,audio/*', false, async (f) => {
        if (f.size > 2e7) throw new Error('Lagu ini lebih dari 20 MB. Pakai file yang lebih kecil.'); if (!/\.(mp3|m4a|ogg|wav)$/i.test(f.name)) throw new Error('Pakai lagu MP3, M4A, OGG, atau WAV.');
        const b = URL.createObjectURL(f), a = new Audio(); await new Promise((ok, no) => { a.onloadedmetadata = ok; a.onerror = () => { URL.revokeObjectURL(b); no(new Error('File ini tidak bisa diputar.')); }; a.src = b; }); if (I.musik) URL.revokeObjectURL(I.musik); I.musik = b;
      }, tulis); u.salah.textContent = gagal; w.replaceChildren();
      if (v) w.append(h('audio', '', null, { src: v, controls: '', preload: 'metadata' }), tombol('Hapus lagu', 'kecil-saja hapus', () => { URL.revokeObjectURL(v); I.musik = ''; berubah(); tulis(); }));
      w.append(u);
    };
    tulis(); return w;
  }

  /* agama mengisi bacaan bawaannya; teks yang sudah diubah tidak ditimpa tanpa bertanya */
  function kotakBacaan() {
    const w = h('div', 'daftar-isian'), KOLOM = ['arab', 'latin', 'teks', 'sumber'], KOSONG = () => [0, 1].map(() => Object.fromEntries(KOLOM.map((k) => [k, '']))), sama = (a, b) => a.every((x, i) => KOLOM.every((k) => x[k].trim() === b[i][k]));
    const tulis = (fokus) => {
      const B = I.bacaan, T2 = h('div', 'tanya'), agama = pilihan('Agama mempelai', [{ kunci: '', nama: 'Tanpa bacaan' }, ...Object.entries(M.BACAAN).map(([kunci, v]) => ({ kunci, nama: v.nama })), { kunci: 'lain', nama: 'Tulis sendiri' }], B.agama, (baru) => {
        const diubah = ![KOSONG(), ...Object.values(M.BACAAN).map((x) => x.isi)].some((x) => sama(B.isi, x)), pakai = (isi) => { B.agama = baru; if (isi) B.isi = salin(isi); berubah(); tulis(true); };
        if (!baru || (baru === 'lain' && diubah)) return pakai(); const isi = baru === 'lain' ? KOSONG() : M.BACAAN[baru].isi; if (!diubah) return pakai(isi);
        agama.querySelector('select').value = B.agama; tanya(T2, `Bacaan yang sudah kamu ubah akan diganti dengan bacaan ${M.BACAAN[baru].nama}.`, 'Ganti', () => pakai(isi));
      });
      w.replaceChildren(agama, T2);
      if (B.agama) ['Bacaan pertama', 'Doa yang dibacakan Pak Surya'].forEach((t, i) => {
        w.append(judul(t)); if (['islam', 'lain'].includes(B.agama) || B.isi[i].arab) w.append(bidang(`bacaan.isi.${i}.arab`, 'Teks Arab', { area: 3, maks: 1200, atribut: { lang: 'ar', dir: 'rtl' } }));
        w.append(bidang(`bacaan.isi.${i}.latin`, 'Cara baca atau teks asli', { area: 3, maks: 1200 }), bidang(`bacaan.isi.${i}.teks`, 'Arti atau isi bacaan', { area: 4, maks: 1500 }), bidang(`bacaan.isi.${i}.sumber`, 'Sumber', { maks: 120, contoh: 'Nama kitab, pasal, dan ayat' }));
      });
      if (fokus) agama.querySelector('select').focus();
    };
    tulis(); return w;
  }
  function kotakPesan(p, label, baris, keterangan) {
    const o = h('div', 'pratinjau-pesan', '', { role: 'note', 'aria-label': 'Contoh pesan yang diterima tamu' }), tulis = o.tulis = () => { o.textContent = ambil(p).replaceAll('{nama}', M.teks(I.tamu, 60) || SAMPEL.tamu).replaceAll('{tautan}', '(tautan undanganmu)'); }; tulis();
    const f = document.createDocumentFragment(); f.append(bidang(p, label, { area: baris, maks: 1200, ket: keterangan, saat: tulis }), h('p', 'ket', 'Yang diterima tamu:'), o); return f;
  }
  function kotakTemplat() {
    const g = (k, label) => pilihan(label, P[k], s[k], (v) => { ubah(k, v); ikutTempat(); berubah(); tulisJudul(); if (k === 'venue') tulisForm(); }, { 'data-templat': k });
    return [g('venue', 'Tempat'), dua(g('adat', 'Adat'), g('bunga', 'Bunga'), g('waktu', 'Waktu'), g('cuaca', 'Cuaca')), centang('sambutan', 'Penyambut adat di pintu masuk', 'Dua penyambut berbatik memberi salam saat tamu lewat. Hanya tampil kalau adat dipilih.')];
  }
  function kotakKarakter() {
    const K = P.karakter, w = h('div', 'daftar-isian'); if (!K) return [ket('Pilihan karakter belum bisa dimuat.')];
    const tulis = (fokus) => {
      const g = (k, label) => pilihan(label, K[K_DAFTAR[k]], s.k[k], (v) => { ubahK({ [k]: v }); berubah(); tulis(k); }, { 'data-karakter': k });
      w.replaceChildren(judul('Mempelai pria'), dua(g('kulitpria', 'Warna kulit'), g('rambutpria', 'Model rambut')), judul('Mempelai wanita'), dua(g('kulitwanita', 'Warna kulit'), g('kerudung', 'Kerudung'), s.k.kerudung ? g('warna', 'Warna kerudung') : g('rambutwanita', 'Model rambut')));
      if (fokus) w.querySelector(`[data-karakter=${fokus}]`)?.focus();
    };
    tulis(); return [w];
  }

  /* ---- susunan formulir: bagiannya sama dengan formulir admin ---- */
  const orang = (x, t, O) => [judul(t), bidang(`mempelai.${x}.panggilan`, 'Nama panggilan', { maks: 30, contoh: `Contoh: ${O.panggilan}` }), bidang(`mempelai.${x}.lengkap`, 'Nama lengkap', { maks: 100, contoh: `Contoh: ${O.lengkap}` }), bidang(`mempelai.${x}.orangTua`, 'Orang tua', { maks: 160, contoh: `${x === 'pria' ? 'Putra' : 'Putri'} dari Bapak ... dan Ibu ...` })];
  const BAGIAN = [
    ['templat', 'Template', kotakTemplat],
    ['karakter', 'Karakter mempelai', kotakKarakter],
    ['mempelai', 'Mempelai', () => [...orang('pria', 'Mempelai pria', SAMPEL.orang.pria), ...orang('wanita', 'Mempelai wanita', SAMPEL.orang.wanita), bidang('mempelai.pembuka', 'Kalimat pembuka', { area: 3, maks: 500 }), judul('Foto berdua'), ket('Kalau kosong, undangan memakai gambar tokoh di tempat acara.'), kotakFoto(I.mempelai, 'Pilih foto berdua', 'Foto berdua')], () => 'mempelai'],
    ['bacaan', 'Bacaan dan doa', () => [ket('Pilih agama, bacaannya terisi sendiri dan boleh diubah. Bacaan pertama tampil di atas nama mempelai, bacaan kedua dibacakan Pak Surya, yang memakai jas di atas batik, dan peci kalau agamanya Islam.'), kotakBacaan()], () => { const b = I.bacaan, x = b.isi[1]; return b.agama && (x.arab || x.latin || x.teks) ? 'doa' : 'mempelai'; }],
    ['acara', 'Acara', () => [dua(bidang('acara.tanggal', 'Tanggal', { tipe: 'date' }), pilihan('Zona waktu', ['WIB', 'WITA', 'WIT'].map((x) => ({ kunci: x, nama: x })), I.acara.zona, (v) => { I.acara.zona = v; berubah(); }), bidang('acara.jamMulai', 'Jam mulai', { tipe: 'time' }), bidang('acara.jamSelesai', 'Jam selesai', { tipe: 'time' })), bidang('acara.tempat', 'Nama tempat', { maks: 120, contoh: 'Contoh: Gedung Serbaguna' }), bidang('acara.alamat', 'Alamat', { area: 2, maks: 300 }), kotakPeta()], () => 'acara'],
    ['rundown', 'Susunan acara', () => [ket('Tiga acara pertama juga tertulis di papan dekat pintu masuk.'), daftar('rundown')], () => 'rundown'],
    ['galeri', 'Galeri foto', () => [ket('Paling banyak 40 foto. Empat foto pertama dipajang di tempat acara.'), kotakGaleri('galeri', 'Pilih foto galeri')], () => 'galeri'],
    ['hadiah', 'Hadiah', () => [bidang('hadiah.pesan', 'Pesan', { area: 2, maks: 400 }), judul('Rekening'), ket('Untuk mencoba, nomor contoh sudah cukup.'), daftar('hadiah.rekening'), bidang('hadiah.alamatKirim', 'Alamat kirim kado', { area: 2, maks: 300 })], () => 'hadiah'],
    ['cerita', 'Cerita mempelai', () => [ket('Setiap bagian menjadi satu bingkai di Jalan kenangan yang bisa dijelajahi tamu, juga bisa dibaca lewat Daftar isi. Boleh kosong.'), daftar('cerita')], () => 'cerita'],
    ['lagu', 'Lagu', () => [ket('Kalau kosong, undangan memakai musik bawaan. Pakai lagu yang memang boleh kamu pakai.'), kotakLagu(), pilihan('Musik bawaan', [{ kunci: '', nama: 'Mengikuti adat yang dipilih' }, { kunci: 'canon', nama: 'Musik klasik lembut' }], I.lagu, (v) => { I.lagu = v; berubah(); }), ket('Nada khas adat dibuat komputer dan disederhanakan, bukan rekaman pemusik. Tanpa adat, yang terdengar musik klasik lembut.')]],
    ['setelah', 'Setelah acara', () => [ket('Undangan berubah menjadi kenangan: ucapan terima kasih dan foto pernikahan menggantikan hitungan hari dan isian kehadiran.'), pilihan('Kapan berubah', [{ kunci: 'auto', nama: 'Otomatis setelah acara selesai' }, { kunci: 'ya', nama: 'Sekarang' }, { kunci: 'tidak', nama: 'Jangan berubah' }], I.setelah.mode, (v) => { I.setelah.mode = v; berubah(); }), bidang('setelah.pesan', 'Ucapan terima kasih', { area: 3, maks: 700 }), judul('Foto pernikahan'), ket('Kalau kosong, galeri tetap memakai foto sebelum acara.'), kotakGaleri('setelah.foto', 'Pilih foto pernikahan'), ket('Untuk mencobanya di demo, pilih Sekarang lalu tampilkan undangannya.')]],
    ['sapaan', 'Sapaan tokoh', () => [bidang('percakapan.mempelai', 'Kedua mempelai, satu kalimat per baris', { area: 5, baris: true, ket: 'Tulis {tamu} di tempat nama tamu harus muncul. Paling banyak 10 kalimat, masing-masing 90 huruf.' }), bidang('percakapan.pakSurya', 'Pak Surya, pembaca doa', { maks: 90 }), bidang('percakapan.mbakRani', 'Mbak Rani, pemandu', { maks: 90 })]],
    ['pesan', 'Tamu dan pesan pengantar', () => [bidang('tamu', 'Nama tamu untuk dicoba', { maks: 60, contoh: `Contoh: ${SAMPEL.tamu}`, saat: () => { for (const o of G.querySelectorAll('.pratinjau-pesan')) o.tulis(); } }), bidang('maksTamu', 'Paling banyak berapa orang per undangan', { tipe: 'number', atribut: { min: 1, max: 20, inputmode: 'numeric' } }), kotakPesan('pesanUndangan', 'Pesan untuk tautan pribadi', 7, '{nama} diganti nama tamu, {tautan} diganti tautan pribadinya.'), kotakPesan('pesanBersama', 'Pesan untuk tautan bersama', 6, 'Dipakai kalau satu tautan dikirim ke banyak tamu.')], () => 'ucapan', 'Lihat formulir kehadiran'],
  ];
  function kotakPeta() {
    const salah = h('p', 'salah', ''), cek = () => { salah.textContent = M.petaSah(I.acara.peta.trim()) ? '' : 'Tautan peta harus diawali https://'; }, f = document.createDocumentFragment();
    f.append(bidang('acara.peta', 'Tautan Google Maps', { tipe: 'url', maks: 600, contoh: 'https://maps.app.goo.gl/...', ket: 'Boleh kosong. Peta akan dicari dari nama tempat dan alamat.', saat: cek }), salah); cek(); return f;
  }
  function tulisForm() {
    const terbuka = new Set([...G.querySelectorAll('details[open]')].map((d) => d.dataset.bagian)); if (!G.querySelector('details')) terbuka.add('mempelai'); const y = G.scrollTop, aktif = document.activeElement?.dataset?.templat;
    const T2 = h('div', 'tanya'), akhir = h('div', 'dalam');
    akhir.append(tombol('Kembalikan semua ke contoh', 'kecil-saja', () => tanya(T2, 'Semua isian, foto, dan lagu di formulir ini akan dihapus dari perangkatmu.', 'Hapus dan kembalikan', () => { for (const u of [I.mempelai.foto, I.musik, ...[...I.galeri, ...I.setelah.foto].map((g) => g.file), ...I.cerita.map((c) => c.foto)]) if (u) URL.revokeObjectURL(u); I = isiAwal(); ikutTempat(); berubah(); tulisForm(); })), T2);
    akhir.firstChild.style.justifySelf = 'start';
    G.replaceChildren(h('p', 'isian__awal', 'Isi seperti undangan sungguhan, lalu lihat hasilnya. Nama, tanggal, dan tempat yang masih kosong memakai contoh. Isianmu tidak dikirim ke mana pun: teksnya tersimpan di perangkat ini, foto dan lagu hilang saat halaman ditutup.'), ...BAGIAN.map(([id, t, isi, panel, teks]) => {
      const d = h('details', '', null, { 'data-bagian': id }), r = h('summary', '', null), w = h('div', 'dalam'); r.append(h('span', '', t)); r.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><use href="#i-bawah"/></svg>'); d.append(r, w); d.open = terbuka.has(id);
      w.append(...isi()); if (panel) w.append(tombol(teks || 'Lihat bagian ini di undangan', 'tombol', () => tampilkan(panel()))); return d;
    }), akhir); G.scrollTop = y; if (aktif) G.querySelector(`[data-templat=${aktif}]`)?.focus({ preventScroll: true }); tulisKabar();
  }

  /* ---- demo: satu iframe, dibuat ulang setiap isian ditampilkan ---- */
  const atur = (k) => { T.dataset.state = k; };
  function buang() { clearTimeout(batas); clearTimeout(lama); if (iframe) { iframe.remove(); iframe = null; } }
  function muat(panel) {
    buang(); panelTampil = panel || ''; const r = ringkas(); iframe = h('iframe', '', null, { title: `Demo undangan: ${r.v}, ${r.rinci.toLowerCase()}`, allow: 'fullscreen; autoplay' });
    iframe.src = urlDemo() + (panel ? '&langsung' : ''); $('layarTamu').append(iframe); $('tabBaru').href = urlDemo(); atur('memuat'); basi = false; tulisKabar();
    $('lamaDemo').textContent = 'Tunggu sebentar.'; lama = setTimeout(() => { $('lamaDemo').textContent = 'Masih memuat. Di ponsel lama ini bisa lebih lama.'; }, 8000); batas = setTimeout(gagal, 25000);
  }
  function gagal() { buang(); atur('gagal'); if (J.dataset.lihat === 'undangan' && !lebar.matches) $('ulangDemo').focus({ preventScroll: true }); }
  function tampilkan(panel) { muat(panel); if (!lebar.matches) lihat('undangan'); }
  function lihat(v) {
    J.dataset.lihat = v; for (const b of J.querySelectorAll('.tab-jendela button')) b.setAttribute('aria-pressed', b.dataset.lihat === v);
    if (v === 'undangan' && M && (!iframe || basi) && T.dataset.state !== 'gagal') muat('');
  }
  function skala() { const w = T.clientWidth, t = T.clientHeight; if (w && t) $('layarTamu').style.setProperty('--skala', Math.min(1, (t - 32) / 864, (w - 32) / 410).toFixed(4)); }
  function tulisJudul() { const r = ringkas(); $('jendelaJudul').textContent = r.v; $('jendelaRinci').textContent = r.rinci + (s.cuaca ? `, ${nama(P.cuaca, s.cuaca).toLowerCase()}` : ''); }

  async function ambilModul() {
    if (M) return;
    const [a, b, c] = await Promise.all(['susun-isi', 'contoh', 'bacaan'].map((n) => import(`/adegan/isi/${n}.js`)));
    M = { ...a, AWAL: b.AWAL, SAPA: b.SAPA, BACAAN: c.BACAAN }; I = muatIsian();
  }
  window.bukaJendela = async (v) => {
    if (J.open) return; tulisJudul(); atur('memuat'); J.showModal(); document.body.classList.add('kunci'); skala();
    if (!history.state?.jendela) history.pushState({ jendela: 1 }, ''); // tombol kembali di HP menutup jendela, bukan meninggalkan halaman
    try { await ambilModul(); ikutTempat(); tulisForm(); } catch (e) { console.error(e); G.replaceChildren(h('p', 'isian__muat', 'Formulir belum bisa dimuat. Periksa internetmu, lalu tutup dan buka lagi jendela ini.')); }
    if (!J.open) return; lihat(v); if (!iframe && (lebar.matches || v === 'undangan')) muat('');
    if (v === 'isi') G.querySelector('[data-bagian=mempelai] input')?.focus({ preventScroll: true });
  };
  const tutup = () => { if (J.open) J.close(); };
  J.addEventListener('close', () => { buang(); document.body.classList.remove('kunci'); if (history.state?.jendela) history.back(); });
  addEventListener('popstate', () => { if (!history.state?.jendela) tutup(); });
  if (history.state?.jendela) history.replaceState(null, '');

  $('bukaDemo').addEventListener('click', () => window.bukaJendela('undangan'));
  $('bukaIsian').addEventListener('click', () => window.bukaJendela('isi'));
  $('tutupJendela').addEventListener('click', tutup);
  $('ulangDemo').addEventListener('click', () => muat(''));
  J.querySelector('.tab-jendela').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) lihat(b.dataset.lihat); });
  J.querySelector('.ukuran').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; J.dataset.ukuran = b.dataset.ukuran; for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x === b); });
  F.addEventListener('submit', (e) => { e.preventDefault(); if (M) tampilkan(''); });
  if ('ResizeObserver' in window) new ResizeObserver(skala).observe(T);
  lebar.addEventListener('change', () => { if (J.open && lebar.matches && !iframe) muat(''); });

  addEventListener('message', (e) => {
    const d = e.data; if (!iframe || e.source !== iframe.contentWindow || e.origin !== location.origin || !d || d.jenis !== 'adegan') return;
    if (d.keadaan === 'gagal') return gagal(); if (d.keadaan !== 'siap') return;
    clearTimeout(batas); clearTimeout(lama); atur('siap');
    $('jendelaKabar').textContent = 'Undangan siap. Usap layar untuk berjalan, atau pakai tombol panah.';
    const w = iframe.contentWindow; w.addEventListener('keydown', (x) => { if (x.key === 'Escape' && !w.document.querySelector('dialog[open]')) { x.preventDefault(); tutup(); } }, true);
    if (!F.contains(document.activeElement)) iframe.focus({ preventScroll: true });
  });
})();
