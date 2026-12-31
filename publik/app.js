'use strict';
/* Halaman jualan undangan digital 3D.
   Data nyata: /adegan/pilihan.json, /adegan/gambar/, /api/setelan. Skrip ini tidak memuat apa pun dari luar. */

/* ===== Setelan pemilik (dari /api/setelan). Kosong = belum diisi. ===== */
let SETELAN = { merek: '', whatsapp: '', paket: [] };

/* ===== Daftar pilihan: salinan bila /adegan/pilihan.json gagal diambil ===== */
const BAWAAN = {
  venue: [
    { kunci: 'taman', nama: 'Taman kolam', ket: 'Pelaminan di tengah kolam, tamu lewat jembatan' },
    { kunci: 'kebun', nama: 'Pesta kebun', ket: 'Pelaminan di halaman rumput, tanpa kolam' },
    { kunci: 'gedung', nama: 'Gedung', ket: 'Pelaminan di ruang resepsi dengan karpet dan meja bundar' },
    { kunci: 'pantai', nama: 'Tepi pantai', ket: 'Pelaminan di pasir membelakangi laut, dengan obor dan pohon kelapa' },
    { kunci: 'sawah', nama: 'Sawah dan gunung', ket: 'Jalan setapak di antara padi, saung, dan gunung berkabut' },
    { kunci: 'rumah', nama: 'Halaman rumah adat', ket: 'Rumah di belakang pelaminan mengikuti adat yang dipilih' }
  ],
  adat: [
    ['', 'Tanpa adat'], ['jawa', 'Jawa'], ['sunda', 'Sunda'], ['betawi', 'Betawi'], ['minang', 'Minangkabau'], ['batak', 'Batak Toba'],
    ['melayu', 'Melayu Riau'], ['palembang', 'Palembang'], ['lampung', 'Lampung'], ['aceh', 'Aceh'], ['bali', 'Bali'],
    ['bugis', 'Bugis-Makassar'], ['banjar', 'Banjar'], ['dayak', 'Dayak Ngaju'], ['toraja', 'Toraja']
  ].map(([kunci, nama]) => ({ kunci, nama })),
  bunga: [
    ['', 'Putih klasik'], ['rustik', 'Rustik'], ['tropis', 'Tropis'], ['wisteria', 'Hujan wisteria'], ['merah', 'Mawar merah'], ['padang', 'Padang bunga'], ['pastel', 'Peoni pastel']
  ].map(([kunci, nama]) => ({ kunci, nama })),
  waktu: [['', 'Senja'], ['siang', 'Siang cerah'], ['malam', 'Malam penuh lampu']].map(([kunci, nama]) => ({ kunci, nama })),
  cuaca: [['', 'Cerah'], ['gerimis', 'Gerimis'], ['gugur', 'Daun berguguran']].map(([kunci, nama]) => ({ kunci, nama }))
};

/* Pengelompokan adat menurut pulau: tetap di halaman, tidak ada di pilihan.json */
const PULAU = [
  ['', ['']],
  ['Pulau Jawa', ['jawa', 'sunda', 'betawi']],
  ['Sumatra', ['aceh', 'batak', 'minang', 'melayu', 'palembang', 'lampung']],
  ['Pulau Bali', ['bali']],
  ['Kalimantan', ['banjar', 'dayak']],
  ['Sulawesi', ['bugis', 'toraja']]
];
const URUTAN_ADAT = PULAU.flatMap(([, k]) => k);

/* Keterangan satu kalimat di bawah gambar */
const KET = {
  venue: {
    taman: 'Pelaminan berdiri di tengah kolam teratai, dihubungkan jembatan kayu, dengan jalan batu dan lampu lentera di sekelilingnya.',
    kebun: 'Pesta di halaman rumput tanpa kolam: pelaminan kayu di ujung jalan batu, kursi tamu berbaris, dan lampu gantung di atasnya.',
    gedung: 'Ruang resepsi dengan lantai bermotif, karpet hijau di lorong tengah, dan meja bundar untuk tamu di kiri dan kanan.',
    pantai: 'Pelaminan di atas pasir membelakangi laut, dengan perahu layar, obor, pohon kelapa, dan matahari yang hampir tenggelam.',
    sawah: 'Pelaminan di tepi sawah bertingkat dengan padi yang menguning, saung, orang-orangan sawah, dan gunung di kejauhan.',
    rumah: 'Pelaminan di halaman rumah besar. Bentuk rumahnya mengikuti adat, dari gonjong Minangkabau sampai tongkonan Toraja.'
  },
  adat: {
    '': 'Latar hijau tua dengan dua lengkung berbingkai emas dan bunga putih, tanpa hiasan atau busana adat.',
    jawa: 'Gebyok kayu cokelat berukir spiral emas, janur kuning melengkung di kedua sisi, dan kembar mayang.',
    sunda: 'Pelaminan anyaman bambu dengan karangan bunga cerah di atasnya, sepasang janur di sisi, dan mahkota siger.',
    betawi: 'Atap genteng berhias gigi balang warna-warni, kain latar bermotif bunga, serta kembang kelapa dan ondel-ondel di sisinya.',
    minang: 'Atap gonjong melengkung di puncak, tirai bersulam emas, marawa hitam-merah-kuning, dan suntiang di kepala mempelai wanita.',
    batak: 'Bentuk rumah Bolon beratap runcing dengan ukiran gorga merah-putih, dan panji kain ulos di kedua sisi.',
    melayu: 'Pelaminan bertingkat dengan tabir belang hijau, merah, dan kuning, serta deretan motif pucuk rebung di tepi atasnya.',
    palembang: 'Merah dan emas dengan latar berukir bunga, atap limas bertingkat berpuncak emas, dan kain songket di kedua sisi.',
    lampung: 'Siger emas menjulang di atas pelaminan, kain tapis di kedua sisi, dan sepasang payung putih dan kuning.',
    aceh: 'Sulaman kasab emas dan motif pinto Aceh pada tirai bergaris warna-warni, dengan meukeutop di kepala mempelai pria.',
    bali: 'Candi bentar bata merah di kedua sisi, latar berkain prada emas, serta penjor dan tedung di tepinya.',
    bugis: 'Walasuji dari anyaman bambu bermotif belah ketupat, dengan latar songket merah dan atap segitiga anyaman di atasnya.',
    banjar: 'Sulaman air guci kuning keemasan pada latar hijau, atap bertingkat berpuncak bulat, dan untaian bunga putih di tepi atas.',
    dayak: 'Gerbang kayu lawang sakepeng dengan benang berbunga yang menjuntai, panel berukir sulur emas, dan perisai talawang di kedua sisi.',
    toraja: "Atap tongkonan melengkung di atas pelaminan, ukiran matahari pa' barre allo pada panel latar, dan panji berukir di kedua sisi."
  },
  bunga: {
    '': 'Karangan bunga putih bawaan di kiri dan kanan mempelai, dan warna ruangan mengikuti adat bila ada.',
    rustik: 'Bunga matahari, mawar terakota, dan ilalang di peti kayu, disusun miring ke satu sisi di depan dinding papan.',
    tropis: 'Anturium merah dan daun monstera disusun tinggi seperti kipas di belakang mempelai.',
    wisteria: 'Untaian ungu dan merah muda menjuntai dari atas seperti tirai, dengan ruangan bernuansa ungu.',
    merah: 'Dinding mawar merah, bola bunga di tiang emas, lilin, dan taburan kelopak di lantai.',
    padang: 'Tulip, lavender, dan kosmos yang tumbuh dari lantai panggung, dengan latar hijau muda.',
    pastel: 'Peoni merah muda dan persik melingkari latar bulat, dalam ruangan berwarna persik.'
  },
  waktu: {
    '': 'Cahaya hangat keemasan, dengan lampu dan lentera yang mulai menyala.',
    siang: 'Langit biru, rumput hijau terang, dan cahaya matahari.',
    malam: 'Bulan, bintang, untaian lampu, dan kunang-kunang di bawah langit gelap.'
  },
  cuaca: {
    '': 'Tanpa hujan atau daun jatuh.',
    gerimis: 'Hujan rintik, riak air, dan payung warna-warni.',
    gugur: 'Daun jingga dan kuning melayang turun ke jalan.'
  }
};

/* Potongan gambar galeri: taman sudah dipotret dekat jadi tanpa zum, supaya atap pelaminan tidak terpotong */
const ZUM = { taman: ['1', '50% 50%'], kebun: ['1.06', '50% 30%'], gedung: ['1', '50% 50%'], pantai: ['1', '50% 50%'], sawah: ['1', '50% 50%'], rumah: ['1', '50% 50%'] };

const GAMBAR = '/adegan/gambar/';
let P = BAWAAN;
const s = { venue: 'taman', adat: '', bunga: '', waktu: '', cuaca: '', k: { kulitpria: 'langsat', rambutpria: '', kulitwanita: 'gading', rambutwanita: '', kerudung: '', warna: '' } };
const $ = (id) => document.getElementById(id);
const nama = (daftar, kunci) => (daftar.find((x) => x.kunci === kunci) || {}).nama || '';
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ikonCentang = '<svg aria-hidden="true"><use href="#i-centang"/></svg>';
const kurangGerak = matchMedia('(prefers-reduced-motion: reduce)');
function h(tag, kelas, teks, atribut) {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (teks != null) e.textContent = teks;
  for (const k in atribut || {}) e.setAttribute(k, atribut[k]);
  return e;
}
const ket = (grup, kunci) => KET[grup][kunci] || ((P[grup === 'venue' ? 'venue' : grup].find((x) => x.kunci === kunci) || {}).ket || '');

/* ---- bangun kontrol ---- */
function opsi(grup, kunci, label, dipilih) {
  const id = `${grup}-${kunci || 'bawaan'}`;
  return `<label class="opsi"><input type="radio" name="${grup}" value="${esc(kunci)}" id="${id}"${dipilih ? ' checked' : ''}><span>${ikonCentang}${esc(label)}</span></label>`;
}
function bangun() {
  $('venueSet').innerHTML = P.venue.map((v) => opsi('venue', v.kunci, v.nama, v.kunci === s.venue)).join('');
  const peta = Object.fromEntries(P.adat.map((a) => [a.kunci, a]));
  $('adatDaftar').innerHTML = PULAU.map(([judul, kunci]) => {
    const isi = kunci.filter((k) => peta[k]).map((k) => opsi('adat', k, peta[k].nama, k === s.adat)).join('');
    const label = judul ? `<span class="pulau" aria-hidden="true">${judul}</span>` : '';
    return `<div class="adat-baris" role="group" aria-label="${judul ? 'Adat dari ' + judul.replace('Pulau ', '') : 'Tanpa dekorasi adat'}">${label}<div class="opsi-set">${isi}</div></div>`;
  }).join('');
  const pertama = $('adatDaftar').firstElementChild; if (pertama) pertama.style.gridTemplateColumns = '1fr';
  $('bungaSet').innerHTML = P.bunga.map((b) => opsi('bunga', b.kunci, b.nama, b.kunci === s.bunga)).join('');
  $('waktuSet').innerHTML = P.waktu.map((w) => opsi('waktu', w.kunci, w.nama, w.kunci === s.waktu)).join('');
  $('cuacaSet').innerHTML = P.cuaca.map((c) => opsi('cuaca', c.kunci, c.nama, c.kunci === s.cuaca)).join('');
}

/* ---- gambar yang tampil selalu memuat keempat pilihan sekaligus. Bunga dan waktu bawaan tidak ditulis di nama berkas ---- */
const berkas = (venue, adat, bunga, waktu) => `${GAMBAR}${[venue, adat || 'tanpa', bunga, waktu].filter(Boolean).join('-')}.webp`;
function ringkas() {
  const v = nama(P.venue, s.venue);
  const adat = s.adat ? `Adat ${nama(P.adat, s.adat)}` : 'Tanpa adat';
  const ekstra = [s.bunga ? `bunga ${nama(P.bunga, s.bunga)}` : '', s.waktu ? nama(P.waktu, s.waktu).toLowerCase() : ''].filter(Boolean);
  const kalimat = `Pilihanmu: ${v}, ${s.adat ? 'adat ' + nama(P.adat, s.adat) : 'tanpa adat'}, bunga ${nama(P.bunga, s.bunga)}, waktu ${nama(P.waktu, s.waktu)}, cuaca ${nama(P.cuaca, s.cuaca).toLowerCase()}.`;
  return { v, adat, ekstra, rinci: [adat, ...ekstra].join(', '), kalimat };
}
function tulisKet(el, teks) { el.textContent = teks; }
function tulisPilihan() {
  const r = ringkas();
  $('papanJudul').textContent = r.v;
  $('papanRinci').textContent = r.rinci;
  const pp = $('papanPesan');
  pp.textContent = '';
  pp.append(h('b', '', r.v), h('span', '', r.rinci));
  const rk = ringkasK(); if (rk) pp.append(h('span', '', `Pria: ${rk.pria}`), h('span', '', `Wanita: ${rk.wanita}`));
  tulisKet($('venueKet'), ket('venue', s.venue));
  tulisKet($('adatKet'), ket('adat', s.adat));
  tulisKet($('bungaKet'), ket('bunga', s.bunga));
  tulisKet($('waktuKet'), ket('waktu', s.waktu));
  tulisKet($('cuacaKet'), s.cuaca && s.venue === 'gedung' ? 'Di dalam gedung cuaca tidak terlihat. Pilih tempat lain untuk melihatnya.' : ket('cuaca', s.cuaca) + (s.cuaca ? ' Gambar template tetap cerah, cuacanya terlihat di demo.' : ''));
  $('lanjutNilai').textContent = `${nama(P.bunga, s.bunga)}, ${nama(P.waktu, s.waktu)}, ${nama(P.cuaca, s.cuaca)}`;
  const a = URUTAN_ADAT, i = a.indexOf(s.adat);
  const nm = (k) => (k ? nama(P.adat, k) : 'Tanpa adat');
  $('sebelum').setAttribute('aria-label', `Adat sebelumnya: ${nm(a[(i - 1 + a.length) % a.length])}`);
  $('sesudah').setAttribute('aria-label', `Adat berikutnya: ${nm(a[(i + 1) % a.length])}`);
  segarMempelai();
  $('tabBaru').href = urlDemo();
  document.querySelectorAll('a[data-wa]').forEach((a) => { a.href = urlWa(a.dataset.paket || ''); });
  try {
    const k = new URLSearchParams(); k.set('venue', s.venue);
    ['adat', 'bunga', 'waktu', 'cuaca'].forEach((n) => { if (s[n]) k.set(n, s[n]); }); tambahK(k);
    history.replaceState(history.state, '', `?${k}${location.hash}`);
  } catch (e) { /* alamat tidak bisa diubah: tidak apa-apa */ }
}
function sinkronRadio() {
  for (const g of ['venue', 'adat', 'bunga', 'waktu', 'cuaca']) {
    const r = document.querySelector(`input[name=${g}][value="${s[g]}"]`);
    if (r) r.checked = true;
  }
}

/* ---- panggung: tukar gambar dengan lembut ---- */
const panggung = $('panggung');
let urut = 0;
function atur(state) { panggung.dataset.state = state; }
function tampilGambar() {
  const src = berkas(s.venue, s.adat, s.bunga, s.waktu);
  const r = ringkas();
  const adatTeks = s.adat ? `adat ${nama(P.adat, s.adat)}` : 'tanpa adat';
  const alt = `Contoh template undangan: ${r.v}, ${adatTeks}, bunga ${nama(P.bunga, s.bunga)}, waktu ${nama(P.waktu, s.waktu)}. Pasangan dalam gambar hanya contoh.`;
  $('gagalJudul').textContent = `Gambar ${r.v}, ${r.rinci.charAt(0).toLowerCase() + r.rinci.slice(1)} belum bisa dimuat.`;
  const aktif = panggung.querySelector('img.lapis.aktif');
  if (aktif && aktif.getAttribute('src') === src && panggung.dataset.state === 'siap') return;
  const saya = ++urut;
  const timer = setTimeout(() => { if (saya === urut) atur('memuat'); }, 200);
  const baru = new Image();
  baru.className = 'lapis'; baru.width = 960; baru.height = 630; baru.alt = alt; baru.decoding = 'async';
  baru.onload = () => {
    if (saya !== urut) return;
    clearTimeout(timer);
    panggung.insertBefore(baru, $('sebelum'));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      baru.classList.add('aktif');
      panggung.querySelectorAll('img.lapis.aktif').forEach((l) => { if (l !== baru) { l.classList.remove('aktif'); setTimeout(() => l.remove(), 500); } });
    }));
    atur('siap');
  };
  baru.onerror = () => { if (saya !== urut) return; clearTimeout(timer); atur('gambar-gagal'); };
  baru.src = src;
}
function tampilGambarPaksa() {
  atur('memuat');
  panggung.querySelectorAll('img.lapis').forEach((l) => l.remove());
  tampilGambar();
}
$('gambarAwal').addEventListener('error', () => atur('gambar-gagal'));

/* ---- ubah pilihan ---- */
function segarkan() { sinkronRadio(); tulisPilihan(); tampilGambar(); if (tabV !== s.venue) { tabV = s.venue; bangunGaleri(); } else tandaiGaleri(); }
function ubah(kunci, nilai) {
  s[kunci] = nilai;
  segarkan();
  $('kabar').textContent = ringkas().kalimat;
}
$("kontrol").addEventListener("submit", (e) => e.preventDefault());
$('kontrol').addEventListener('change', (e) => { const t = e.target; if (t.matches('input[type=radio]')) ubah(t.name, t.value); });
function geser(arah) {
  const a = URUTAN_ADAT; const i = a.indexOf(s.adat);
  ubah('adat', a[(i + arah + a.length) % a.length]);
}
$('sebelum').addEventListener('click', () => geser(-1));
$('sesudah').addEventListener('click', () => geser(1));
$('acak').addEventListener('click', () => {
  let v, a;
  do { v = P.venue[Math.floor(Math.random() * P.venue.length)].kunci; a = URUTAN_ADAT[Math.floor(Math.random() * URUTAN_ADAT.length)]; } while (v === s.venue && a === s.adat);
  s.venue = v; s.adat = a; s.bunga = ''; s.waktu = ''; s.cuaca = '';
  segarkan();
  $('kabar').textContent = ringkas().kalimat;
});
/* geser jari pada gambar: pindah adat. Gulir tegak tetap berjalan. */
let awal = null;
panggung.style.touchAction = 'pan-y';
panggung.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') awal = { x: e.clientX, y: e.clientY }; });
panggung.addEventListener('pointerup', (e) => {
  if (!awal) return; const dx = e.clientX - awal.x, dy = e.clientY - awal.y; awal = null;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) geser(dx < 0 ? 1 : -1);
});
panggung.addEventListener('pointercancel', () => { awal = null; });
document.querySelector('[data-aksi=ulang-gambar]').addEventListener('click', tampilGambarPaksa);

/* ---- demo 3D: jendela dan formulirnya ada di isian.js ---- */
const tambahK = (q) => { for (const k in K_AWAL) if (s.k[k] !== K_AWAL[k]) q.set(k, s.k[k]); };
function urlDemo() {
  const q = new URLSearchParams();
  for (const k of ['venue', 'adat', 'bunga', 'waktu', 'cuaca']) if (s[k]) q.set(k, s[k]);
  tambahK(q);
  return `/adegan/?${q}`;
}

/* ---- pemesanan: tombol jujur soal kontak yang belum diisi ---- */
const nomorWa = () => String(SETELAN.whatsapp || '').replace(/\D/g, '');
function pesanWa(paket) {
  const r = ringkas();
  const merek = SETELAN.merek ? ` ${SETELAN.merek}` : '';
  const rk = ringkasK(), mempelai = rk ? `\n\nKarakter mempelai:\nPria: ${rk.pria}\nWanita: ${rk.wanita}` : '';
  const baris = paket ? `\nPaket: ${paket}` : '';
  return `Halo${merek}, saya tertarik dengan undangan pernikahan digital 3D.\n\nTemplate yang saya pilih:\nTempat: ${r.v}\nAdat: ${s.adat ? nama(P.adat, s.adat) : 'Tanpa adat'}\nBunga: ${nama(P.bunga, s.bunga)}\nWaktu: ${nama(P.waktu, s.waktu)}\nCuaca: ${nama(P.cuaca, s.cuaca)}${mempelai}${baris}\n\nMohon info cara memesannya. Terima kasih.`;
}
const urlWa = (paket) => `https://wa.me/${nomorWa()}?text=${encodeURIComponent(pesanWa(paket))}`;
const KET_KOSONG = 'Nomor WhatsApp untuk memesan belum diisi pemilik halaman ini. Kamu tetap bisa menyalin pilihanmu.';
let nomorKet = 0;

/* Satu kelompok tombol pesan. o: {label, utama, besar, salin: kelas tombol salin, salinMuncul, kembali, harga, paket} */
function bangunAksi(t, o) {
  t.textContent = '';
  const nomor = nomorWa();
  const kelas = 'tombol' + (o.utama ? ' utama' : '') + (o.besar ? ' besar' : '');
  const baris = h('div', 'baris');
  let catatan = null;
  if (nomor) {
    const a = h('a', kelas, o.label, { href: urlWa(o.paket || ''), target: '_blank', rel: 'noopener', 'data-wa': '' });
    if (o.paket) a.dataset.paket = o.paket;
    baris.append(a);
  } else {
    const id = `ketWa${++nomorKet}`;
    baris.append(h('button', 'tombol' + (o.besar ? ' besar' : ''), o.label, { type: 'button', 'aria-disabled': 'true', 'aria-describedby': id }));
    catatan = h('p', 'catatan-wa', KET_KOSONG, { id });
  }
  if (o.salin) baris.append(h('button', o.salin, 'Salin pilihan saya', { type: 'button', 'data-aksi': 'salin' }));
  t.append(baris);
  if (catatan) t.append(catatan);
  if (o.salin) t.append(h('p', 'catatan-wa kabar-salin', '', { role: 'status' }));
  if (nomor && o.harga && !SETELAN.paket.length) t.append(h('p', 'catatan-wa', 'Harga belum ditampilkan di halaman ini. Tanyakan lewat WhatsApp.'));
  if (o.kembali) t.append(h('a', 'tautan-kecil', 'Kembali ke pilihan', { href: '#template' }));
}
// Lewat alamat http di Wi-Fi, navigator.clipboard tidak tersedia, jadi pakai cara lama.
async function salinTeks(teks) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(teks);
  const fokus = document.activeElement;
  const k = h('textarea', '', '', { readonly: '', 'aria-hidden': 'true' });
  k.value = teks; k.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.append(k); k.focus({ preventScroll: true }); k.setSelectionRange(0, teks.length);
  const jadi = document.execCommand('copy');
  k.remove(); if (fokus) fokus.focus({ preventScroll: true });
  if (!jadi) throw new Error('salin ditolak');
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-aksi=salin]'); if (!b) return;
  const kabar = b.closest('.pesan-pemilih,.aksi-wa,#tempatPesan').querySelector('.kabar-salin');
  try { await salinTeks(pesanWa()); kabar.textContent = 'Pilihanmu tersalin.'; }
  catch (err) { kabar.textContent = 'Browser menolak menyalin. Tekan lama pada teks pilihanmu untuk menyalinnya.'; }
});
function bangunSemuaAksi() {
  const ada = !!nomorWa();
  bangunAksi($('pesanPemilih'), { label: 'Pesan template ini', salin: 'tombol tombol-kecil' });
  bangunAksi($('pesanCara'), { label: 'Pesan lewat WhatsApp', utama: true, besar: true, salin: ada ? 'tombol' : 'tombol utama besar' });
  bangunAksi($('tempatPesan'), { label: 'Pesan lewat WhatsApp', utama: true, besar: true, salin: ada ? 'tombol' : 'tombol utama besar', kembali: true, harga: true });
  const kepala = $('pesanKepala');
  if (ada) { kepala.href = urlWa(''); kepala.target = '_blank'; kepala.rel = 'noopener'; kepala.dataset.wa = ''; }
  else { kepala.href = '#pesan'; kepala.removeAttribute('target'); kepala.removeAttribute('rel'); delete kepala.dataset.wa; }
}

/* ---- paket: tampil hanya bila pemilik mengisi nama dan harga ---- */
function bangunPaket() {
  const sec = $('paket'), daftar = $('paketDaftar'), ketEl = $('paketKet');
  daftar.textContent = '';
  const ada = SETELAN.paket.length > 0;
  sec.hidden = !ada; $('menuPaket').hidden = !ada;
  if (!ada) { ketEl.hidden = true; return; }
  const nomor = nomorWa();
  SETELAN.paket.forEach((p, i) => {
    const baris = h('div', 'paket-baris');
    const kiri = h('div'); kiri.append(h('h3', '', p.nama));
    const mid = h('div'); mid.append(h('p', 'harga', p.harga));
    const isi = h('ul'); p.isi.forEach((x) => isi.append(h('li', '', x)));
    const kanan = h('div'); if (p.isi.length) kanan.append(isi);
    baris.append(kiri, mid, kanan);
    const label = `Pesan paket ${p.nama}`;
    if (nomor) { const a = h('a', 'tombol', label, { href: urlWa(p.nama), target: '_blank', rel: 'noopener', 'data-wa': '' }); a.dataset.paket = p.nama; baris.append(a); }
    else baris.append(h('button', 'tombol', label, { type: 'button', 'aria-disabled': 'true', 'aria-describedby': 'paketKet' }));
    daftar.append(baris);
  });
  ketEl.hidden = !!nomor; ketEl.textContent = KET_KOSONG;
}

/* ---- karakter mempelai: boneka 3D, dimuat saat bagiannya hampir terlihat ---- */
const K_AWAL = { kulitpria: 'langsat', rambutpria: '', kulitwanita: 'gading', rambutwanita: '', kerudung: '', warna: '' };
const K_DAFTAR = { kulitpria: 'kulit', rambutpria: 'rambutPria', kulitwanita: 'kulit', rambutwanita: 'rambutWanita', kerudung: 'kerudung', warna: 'warna' };
let boneka = null, bonekaDiminta = false;
const butirK = (k) => P.karakter[K_DAFTAR[k]].find((x) => x.kunci === s.k[k]) || {};
const kSah = (j) => j && Object.values(K_DAFTAR).every((d) => Array.isArray(j[d]) && j[d].length);
function rapikanK() { for (const k in K_AWAL) if (!P.karakter || !P.karakter[K_DAFTAR[k]].some((x) => x.kunci === s.k[k])) s.k[k] = K_AWAL[k]; }
function ringkasK() {
  if (!P.karakter) return null;
  const n = (k) => butirK(k).nama.toLowerCase();
  return { pria: `kulit ${n('kulitpria')}, rambut ${n('rambutpria')}`, wanita: `kulit ${n('kulitwanita')}, ${s.k.kerudung ? `kerudung ${s.k.warna ? n('warna') : 'mengikuti warna busana'}` : `rambut ${n('rambutwanita')}`}` };
}
function bangunMempelai() {
  const ada = !!P.karakter; $('mempelai').hidden = $('menuMempelai').hidden = !ada; if (!ada) return;
  document.querySelectorAll('#kontrolMempelai [data-k]').forEach((w) => {
    const k = w.dataset.k;
    w.innerHTML = P.karakter[K_DAFTAR[k]].map((x) => opsi(k, x.kunci, x.nama, x.kunci === s.k[k])).join('');
    P.karakter[K_DAFTAR[k]].forEach((x, i) => { if (!x.warna) return; const t = h('i'); t.style.background = x.warna; w.children[i].classList.add('berwarna'); w.children[i].querySelector('span').prepend(t); });
  });
}
function segarMempelai() {
  if (!P.karakter) return;
  const w = (k) => document.querySelector(`#kontrolMempelai [data-k=${k}]`).closest('fieldset');
  w('warna').hidden = !s.k.kerudung; w('rambutwanita').hidden = !!s.k.kerudung;
  for (const k in K_AWAL) { const r = document.querySelector(`input[name=${k}][value="${s.k[k]}"]`); if (r) r.checked = true; }
  $('busanaNama').textContent = s.adat ? `Adat ${nama(P.adat, s.adat)}` : 'Tanpa adat';
  $('busanaSebelum').setAttribute('aria-label', $('sebelum').getAttribute('aria-label').replace('Adat', 'Busana adat'));
  $('busanaSesudah').setAttribute('aria-label', $('sesudah').getAttribute('aria-label').replace('Adat', 'Busana adat'));
  if (boneka) boneka.atur(s.adat, { pria: { kulit: butirK('kulitpria').warna, rambut: s.k.rambutpria }, wanita: { kulit: butirK('kulitwanita').warna, rambut: s.k.rambutwanita, kerudung: !!s.k.kerudung, warna: butirK('warna').warna || '' } });
}
function kabarK() { const r = ringkasK(); $('kabar').textContent = `Mempelai pria: ${r.pria}. Mempelai wanita: ${r.wanita}.`; }
function ubahK(baru) { Object.assign(s.k, baru); tulisPilihan(); kabarK(); }
function gagalBoneka() {
  boneka = null; $('boneka').dataset.state = 'gagal'; $('bonekaDepan').hidden = $('bonekaDekat').hidden = true;
  $('bonekaKabar').textContent = 'Gambar ini hanya contoh.'; $('busanaKet').textContent = 'Boneka 3D tidak bisa dibuka di perangkat ini. Pilihanmu tetap tersimpan.';
}
function muatBoneka() {
  if (bonekaDiminta) return; bonekaDiminta = true;
  window.UNDANGAN = window.UNDANGAN || { venue: 'taman', adat: '', bunga: '', waktu: '', bacaan: [] };
  const sk = h('script'); sk.src = '/adegan/karakter.js'; sk.onerror = gagalBoneka;
  sk.onload = async () => { try { boneka = await window.PRATINJAU_KARAKTER($('kanvasBoneka')); segarMempelai(); $('boneka').dataset.state = 'siap'; $('bonekaKabar').textContent = ''; } catch (e) { gagalBoneka(); } };
  document.head.append(sk);
}
function siapkanMempelai() {
  const F = $('kontrolMempelai');
  F.addEventListener('submit', (e) => e.preventDefault());
  F.addEventListener('change', (e) => { const t = e.target; if (t.matches('input[type=radio]')) ubahK({ [t.name]: t.value }); });
  $('acakMempelai').addEventListener('click', () => { const b = {}; for (const k in K_AWAL) { const D = P.karakter[K_DAFTAR[k]]; b[k] = D[Math.floor(Math.random() * D.length)].kunci; } ubahK(b); });
  $('busanaSebelum').addEventListener('click', () => geser(-1)); $('busanaSesudah').addEventListener('click', () => geser(1));
  $('bonekaDepan').addEventListener('click', () => boneka && boneka.depan());
  $('bonekaDekat').addEventListener('click', (e) => { const b = e.currentTarget, dekat = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', dekat); if (boneka) boneka.dekat(dekat); });
  $('kanvasBoneka').addEventListener('webglcontextlost', gagalBoneka);
  $('demoMempelai').addEventListener('click', () => { window.bukaJendela('undangan'); });
  if ('IntersectionObserver' in window) new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); muatBoneka(); } }, { rootMargin: '500px' }).observe($('mempelai')); else muatBoneka();
}

/* ---- galeri template utama ---- */
let tabV = 'taman';
function bangunGaleri() {
  $('tabVenue').innerHTML = P.venue.map((v) => `<button type="button" role="tab" id="tab-${v.kunci}" aria-selected="${v.kunci === tabV}" tabindex="${v.kunci === tabV ? 0 : -1}" data-v="${v.kunci}">${esc(v.nama)}</button>`).join('');
  const v = P.venue.find((x) => x.kunci === tabV) || P.venue[0];
  const [z, asal] = ZUM[v.kunci] || ['1', '50% 50%'];
  $('kisiGambar').setAttribute('aria-labelledby', `tab-${v.kunci}`);
  $('kisiGambar').innerHTML = URUTAN_ADAT.filter((k) => P.adat.some((a) => a.kunci === k)).map((k) => {
    const an = k ? nama(P.adat, k) : 'Tanpa adat';
    const alt = `Contoh template undangan: ${v.nama}, ${k ? 'adat ' + an : 'tanpa adat'}, bunga Putih klasik, waktu Senja. Pasangan dalam gambar hanya contoh.`;
    return `<button type="button" class="kartu-gambar" data-v="${v.kunci}" data-a="${k}" aria-pressed="false" aria-label="Lihat ${esc(v.nama)} ${k ? 'dengan adat ' + esc(an) : 'tanpa adat'} di atas"><span class="potong" style="--zum:${z};--asal:${asal}"><img src="${berkas(v.kunci, k)}" width="960" height="630" loading="lazy" decoding="async" alt="${esc(alt)}"></span><span class="nm" aria-hidden="true">${ikonCentang}${esc(an)}</span></button>`;
  }).join('');
  tandaiGaleri();
}
function tandaiGaleri() {
  document.querySelectorAll('.kartu-gambar').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === s.venue && b.dataset.a === s.adat)));
}
$('tabVenue').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { tabV = b.dataset.v; bangunGaleri(); $('tab-' + tabV).focus(); } });
$('tabVenue').addEventListener('keydown', (e) => {
  const ks = P.venue.map((v) => v.kunci); let i = ks.indexOf(tabV);
  if (e.key === 'ArrowRight') i = (i + 1) % ks.length; else if (e.key === 'ArrowLeft') i = (i - 1 + ks.length) % ks.length; else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = ks.length - 1; else return;
  e.preventDefault(); tabV = ks[i]; bangunGaleri(); $('tab-' + tabV).focus();
});
$('kisiGambar').addEventListener('click', (e) => {
  const b = e.target.closest('.kartu-gambar'); if (!b) return;
  s.venue = b.dataset.v; s.adat = b.dataset.a;
  segarkan();
  $('kabar').textContent = `Pilihan diganti: ${nama(P.venue, s.venue)}, ${s.adat ? 'adat ' + nama(P.adat, s.adat) : 'tanpa adat'}.`;
  document.querySelector('.pemilih__isi').scrollIntoView({ block: 'start' });
});

/* ---- gambar pembuka: berganti pelan antara beberapa suasana yang beda ---- */
const SLIDE = [
  { v: 'kebun', a: 'minang' },
  { v: 'pantai', a: 'bali' },
  { v: 'rumah', a: 'toraja', b: 'padang', w: 'siang' },
  { v: 'gedung', a: 'aceh', b: 'merah', w: 'malam' },
  { v: 'sawah', a: 'jawa' },
  { v: 'taman', a: 'toraja', w: 'malam' }
];
function infoSlide(sl) {
  const v = nama(P.venue, sl.v);
  const rinci = [sl.a ? `Adat ${nama(P.adat, sl.a)}` : '', sl.b ? `Bunga ${nama(P.bunga, sl.b)}` : '', sl.w ? nama(P.waktu, sl.w) : ''].filter(Boolean).map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(', ');
  const alt = `Contoh template undangan: ${v}, ${rinci.charAt(0).toLowerCase() + rinci.slice(1)}. Pasangan dalam gambar hanya contoh.`;
  return { src: berkas(sl.v, sl.a, sl.b, sl.w), v, rinci, alt };
}
const hero = { lapis: [$('heroA'), $('heroB')], aktif: 0, i: 0, timer: 0, muat: false, jeda: false, tampak: true };
const heroBoleh = () => !kurangGerak.matches && !hero.jeda && !document.hidden && hero.tampak;
function heroJadwal() { clearTimeout(hero.timer); if (heroBoleh()) hero.timer = setTimeout(heroMaju, 6000); }
function heroMaju() {
  if (!heroBoleh() || hero.muat) return;
  let n = hero.i;
  for (let k = 0; k < SLIDE.length; k++) { n = (n + 1) % SLIDE.length; if (!SLIDE[n].rusak) break; }
  if (n === hero.i || SLIDE[n].rusak) return;
  hero.muat = true;
  const info = infoSlide(SLIDE[n]);
  const im = new Image();
  im.onload = () => {
    hero.muat = false; hero.i = n;
    const baru = hero.lapis[1 - hero.aktif], lama = hero.lapis[hero.aktif];
    baru.src = info.src; baru.alt = info.alt; baru.removeAttribute('aria-hidden');
    lama.alt = ''; lama.setAttribute('aria-hidden', 'true');
    baru.classList.add('aktif'); lama.classList.remove('aktif');
    hero.aktif = 1 - hero.aktif;
    $('heroNama').textContent = info.v; $('heroRinci').textContent = info.rinci;
    heroJadwal();
  };
  im.onerror = () => { hero.muat = false; SLIDE[n].rusak = true; heroJadwal(); };
  im.src = info.src;
}
function heroLabel() {
  const b = $('jeda');
  b.textContent = hero.jeda ? 'Putar' : 'Jeda';
  b.setAttribute('aria-label', hero.jeda ? 'Putar pergantian gambar' : 'Jeda pergantian gambar');
}
function heroSiap() {
  const b = $('jeda');
  b.removeAttribute('aria-pressed');
  b.hidden = kurangGerak.matches;
  heroLabel();
  b.addEventListener('click', () => { hero.jeda = !hero.jeda; heroLabel(); heroJadwal(); });
  const ubahGerak = () => { b.hidden = kurangGerak.matches; heroJadwal(); };
  kurangGerak.addEventListener ? kurangGerak.addEventListener('change', ubahGerak) : kurangGerak.addListener(ubahGerak);
  document.addEventListener('visibilitychange', heroJadwal);
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { hero.tampak = es[es.length - 1].isIntersecting; heroJadwal(); }).observe($('bingkai'));
  heroJadwal();
}

/* ---- setelan pemilik ---- */
const teks = (v) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
function terapkanSetelan(j) {
  j = j && typeof j === 'object' ? j : {};
  SETELAN = {
    merek: teks(j.merek),
    whatsapp: teks(j.whatsapp).replace(/\D/g, ''),
    paket: (Array.isArray(j.paket) ? j.paket : []).map((p) => ({ nama: teks(p && p.nama), harga: teks(p && p.harga), isi: (Array.isArray(p && p.isi) ? p.isi : []).map(teks).filter(Boolean) })).filter((p) => p.nama && p.harga)
  };
  const m = SETELAN.merek;
  $('merek').textContent = m || 'Undangan Digital 3D';
  $('kakiMerek').textContent = m; $('kakiMerek').hidden = !m;
  document.title = m ? `Undangan pernikahan digital 3D | ${m}` : 'Undangan pernikahan digital 3D yang bisa dijelajahi';
  bangunPaket();
  bangunSemuaAksi();
}

/* ---- daftar pilihan gagal diambil ---- */
function tampilBanner() {
  const b = h('div', 'banner', 'Daftar pilihan belum bisa dimuat. Periksa koneksi, lalu coba lagi. Sementara itu halaman memakai daftar tersimpan, jadi semua pilihan tetap bisa dipakai. ', { role: 'note' });
  const t = h('button', 'tautan-banner', 'Muat ulang', { type: 'button' });
  t.addEventListener('click', () => location.reload());
  b.append(t);
  $('tempatBanner').append(b);
}

/* ---- ukuran yang bergantung pada layar ---- */
function ukur() {
  const akar = document.documentElement.style;
  akar.setProperty('--t-panggung', `${panggung.parentElement.offsetHeight}px`);
  akar.setProperty('--t-bar', `${$('bar').offsetHeight}px`);
  /* daftar langkah hanya jadi perhentian Tab bila memang bisa digeser */
  const l = document.querySelector('.langkah'), bisa = l.scrollWidth > l.clientWidth + 1;
  if (bisa) l.tabIndex = 0; else l.removeAttribute('tabindex');
  l.setAttribute('aria-label', 'Tiga langkah tamu menjelajah' + (bisa ? ', geser ke samping untuk melihat semuanya' : ''));
}
if ('ResizeObserver' in window) { const ro = new ResizeObserver(ukur); ro.observe($('bar')); ro.observe(document.querySelector('.langkah')); }
addEventListener('resize', ukur);

/* ---- mulai ---- */
(function mulai() {
  /* tautan lama memakai #pemandangan */
  if (location.hash === '#pemandangan') location.replace('#template');
  const q = new URLSearchParams(location.search);
  const v = q.get('venue'), a = q.get('adat');
  if (BAWAAN.venue.some((x) => x.kunci === v)) s.venue = v;
  if (a !== null && BAWAAN.adat.some((x) => x.kunci === a)) s.adat = a;
  const b = q.get('bunga'), w = q.get('waktu'), c = q.get('cuaca');
  if (b && BAWAAN.bunga.some((x) => x.kunci === b)) s.bunga = b;
  if (w && BAWAAN.waktu.some((x) => x.kunci === w)) s.waktu = w;
  if (c && BAWAAN.cuaca.some((x) => x.kunci === c)) s.cuaca = c;
  for (const k in K_AWAL) { const x = q.get(k); if (x && /^[a-z]{1,16}$/.test(x)) s.k[k] = x; }
  siapkanMempelai();
  tabV = s.venue; bangun(); bangunGaleri(); tulisPilihan(); bangunSemuaAksi();
  if (s.venue !== 'taman' || s.adat || s.bunga || s.waktu) tampilGambarPaksa();
  heroSiap(); ukur();
  fetch('/adegan/pilihan.json').then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => {
    if (j && j.venue && j.adat && j.bunga && j.waktu) { P = { ...j, cuaca: j.cuaca || BAWAAN.cuaca }; if (!kSah(j.karakter)) P.karakter = null; rapikanK(); bangunMempelai(); bangun(); bangunGaleri(); sinkronRadio(); tulisPilihan(); }
    else tampilBanner();
  }).catch(() => { rapikanK(); tampilBanner(); });
  fetch('/api/setelan').then((r) => (r.ok ? r.json() : Promise.reject())).then(terapkanSetelan).catch(() => terapkanSetelan({}));
})();
