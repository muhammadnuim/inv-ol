// demo.js - demo 3D statis untuk halaman jualan. Tanpa login, tanpa database.
// Membuat window.UNDANGAN dari alamat (?venue=&adat=&bunga=&waktu=&cuaca=, serta karakter mempelai: &kulitpria=&rambutpria=&kulitwanita=&rambutwanita=&kerudung=&warna=) dalam mode pratinjau,
// atau memakai isian pengunjung bila dibuka dari jendela "Isi data" di halaman jualan (window.HASIL_DEMO milik halaman induk),
// memberi kabar siap atau gagal ke halaman induk, dan memastikan tidak ada jawaban atau ucapan yang dikirim.
(() => {
  const q = new URLSearchParams(location.search);
  const ambil = (k, boleh) => { const v = (q.get(k) || '').trim().toLowerCase(); return boleh.includes(v) ? v : ''; };
  const ADAT = ['jawa', 'sunda', 'betawi', 'minang', 'batak', 'melayu', 'palembang', 'lampung', 'aceh', 'bali', 'bugis', 'banjar', 'dayak', 'toraja'];
  const BUNGA = ['rustik', 'tropis', 'wisteria', 'merah', 'padang', 'pastel'];
  const WAKTU = ['siang', 'malam'], CUACA = ['gerimis', 'gugur'];
  // karakter mempelai: kunci yang tidak dikenal kembali ke pilihan awal
  const DK = window.DAFTAR_KARAKTER || {}, butir = (k, daftar, awal = '') => { const v = (q.get(k) ?? awal).toLowerCase(), D = DK[daftar] || []; return D.find((x) => x.kunci === v) || D.find((x) => x.kunci === awal) || {}; };
  const karakter = DK.kulit && {
    pria: { kulit: butir('kulitpria', 'kulit', 'langsat').warna, rambut: butir('rambutpria', 'rambutPria').kunci },
    wanita: { kulit: butir('kulitwanita', 'kulit', 'gading').warna, rambut: butir('rambutwanita', 'rambutWanita').kunci, kerudung: !!butir('kerudung', 'kerudung').kunci, warna: butir('warna', 'warna').warna || '' },
  };
  const venue = ambil('venue', ['taman', 'kebun', 'gedung', 'pantai', 'sawah', 'rumah']) || 'taman';
  const SAPA = {
    taman: ['Terima kasih sudah mampir ke taman kami.', 'Sore! Bunganya baru saya siram.'],
    kebun: ['Terima kasih sudah hadir di pesta kebun kami.', 'Selamat datang! Rumputnya baru saya rapikan.'],
    gedung: ['Terima kasih sudah hadir di gedung ini.', 'Selamat datang! Kursinya sudah siap.'],
    pantai: ['Terima kasih sudah hadir di tepi pantai ini.', 'Selamat datang! Anginnya sedang enak.'],
    sawah: ['Terima kasih sudah hadir di tengah sawah ini.', 'Selamat datang! Padinya sebentar lagi panen.'],
    rumah: ['Terima kasih sudah hadir di halaman rumah kami.', 'Selamat datang! Halamannya baru saya sapu.'],
  }[venue];
  const mulai = new Date('2027-06-12T15:00:00+07:00'), selesai = new Date(+mulai + 4 * 36e5);
  window.UNDANGAN = {
    venue, adat: ambil('adat', ADAT), bunga: ambil('bunga', BUNGA), waktu: ambil('waktu', WAKTU), cuaca: ambil('cuaca', CUACA), lagu: '', sambutan: true, setelah: null, karakter,
    contoh: true, pratinjau: true, dasar: location.origin + '/adegan/contoh', tamu: { nama: 'Sahabat' },
    mempelai: { pria: { panggilan: 'Raka' }, wanita: { panggilan: 'Nadia' }, pembuka: 'Ini undangan contoh. Pasangan dan acaranya hanya karangan untuk memperlihatkan tampilan.', foto: '' },
    bacaan: [], agama: '', judulDoa: 'Doa',
    acara: { judul: 'Pernikahan Raka dan Nadia', mulai: mulai.toISOString(), selesai: selesai.toISOString(), adaSelesai: false, zona: 'Asia/Jakarta', labelZona: 'WIB', tempat: 'Nama Tempat Acara', alamat: '', peta: '' },
    rundown: [{ jam: '15.00', judul: 'Tamu tiba', ket: '' }, { jam: '15.30', judul: 'Acara dimulai', ket: '' }, { jam: '17.00', judul: 'Makan bersama', ket: '' }, { jam: '18.30', judul: 'Foto bersama', ket: '' }],
    galeri: [], rsvp: { maksTamu: 2 }, hadiah: { pesan: 'Bagian ini contoh. Di undangan sungguhan, nomor rekening mempelai tampil di sini.', rekening: [], alamatKirim: '' }, musik: '',
    cerita: [{ judul: 'Awal bertemu', isi: 'Contoh cerita. Di sini tertulis kapan dan di mana mempelai pertama kali bertemu.' }, { judul: 'Makin dekat', isi: 'Contoh cerita. Tiap bingkai bisa memakai foto sendiri.' }, { judul: 'Memutuskan menikah', isi: 'Contoh cerita. Momen saat keduanya yakin untuk melangkah bersama.' }],
    contohUcapan: [['Dina', 'Selamat menempuh hidup baru, Raka dan Nadia!'], ['Bagas', 'Semoga selalu rukun dan saling menguatkan.'], ['Tante Ira', 'Bahagia sekali melihat kalian sampai di hari ini.'], ['Yoga', 'Lancar sampai hari acara, ya.'], ['Keluarga Pak Harun', 'Semoga menjadi keluarga yang hangat dan penuh syukur.'], ['Sinta', 'Akhirnya! Sampai ketemu di pelaminan.']].map(([nama, pesan], i) => ({ nama, pesan, waktu: new Date(Date.now() - (i + 1) * 864e5).toISOString() })),
    percakapan: { mempelai: ['Selamat datang, {tamu}! Silakan jalan-jalan dulu.', SAPA[0], 'Ini undangan contoh, jadi semua isinya karangan.', 'Nyalakan semua lenteranya, ya. Ada kejutan kecil.'], sapaTamu: venue === 'gedung' || venue === 'rumah' ? 'Halo, Pak Surya!' : 'Sore, Pak Surya!', pakSurya: SAPA[1], mbakRani: 'Selamat datang! Kalau bingung, tanya saya, ya.' },
  };

  // Isian dari halaman induk. Hanya halaman di situs yang sama yang bisa dibaca, selain itu contoh di atas yang dipakai.
  let dariForm = false;
  try { const H = window.parent !== window && window.parent.HASIL_DEMO?.(); if (H) { window.UNDANGAN = { ...JSON.parse(JSON.stringify(H)), pratinjau: true, dasar: window.UNDANGAN.dasar }; dariForm = window.MUSIK_DEMO = true; } } catch { /* tetap memakai contoh */ }

  // Tidak ada yang dikirim ke server: tanda terima dan daftar ucapan dijawab dari sini dan hilang saat demo ditutup.
  const asli = window.fetch.bind(window); let saya = null;
  window.fetch = (u, o) => {
    if (!String(u).startsWith(window.UNDANGAN.dasar)) return asli(u, o);
    if (o?.method === 'POST') { const d = JSON.parse(o.body); saya = { hadir: d.hadir, jumlah: d.jumlah, pesan: d.pesan, nama: window.UNDANGAN.tamu.nama, waktu: new Date().toISOString() }; }
    return Promise.resolve(new Response(JSON.stringify({ saya, semua: [...(saya?.pesan ? [saya] : []), ...(window.UNDANGAN.contohUcapan || [])] }), { headers: { 'Content-Type': 'application/json' } }));
  };

  // Kabar ke halaman induk
  let keadaan = '';
  const kabari = (k) => { if (keadaan || window.parent === window) return; keadaan = k; window.parent.postMessage({ jenis: 'adegan', keadaan: k }, location.origin); };
  addEventListener('DOMContentLoaded', () => {
    const $ = (s) => document.querySelector(s), tombol = $('#bMasuk');
    if (!dariForm) $('#formMasuk').insertBefore(Object.assign(document.createElement('p'), { id: 'catatanDemo', textContent: 'Ini undangan contoh. Nama, acara, dan isinya karangan, dan tidak ada jawaban yang dikirim.' }), tombol);
    const periksa = () => {
      if ($('#main').hidden || $('#polos').open) kabari('gagal');
      else if (!tombol.disabled || !$('#main2').inert) kabari('siap');
    };
    new MutationObserver(periksa).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden', 'inert', 'open'] });
    $('#kanvas').addEventListener('webglcontextlost', () => { keadaan = ''; kabari('gagal'); });
    setTimeout(() => kabari('gagal'), 30000);
    periksa();
    // Formulir kehadiran: tidak dikirim, hanya diberi tahu bahwa ini contoh.
    const catatan = () => { const f = document.querySelector('form.rsvp'); if (f && !f.dataset.contoh) { f.dataset.contoh = '1'; f.prepend(Object.assign(document.createElement('p'), { className: 'contoh', textContent: 'Contoh saja: jawaban dan ucapan yang kamu tulis di sini tidak dikirim ke mana pun.' })); } };
    new MutationObserver(catatan).observe($('#isiLembar'), { childList: true, subtree: true });
  });
  addEventListener('error', () => { if (!keadaan && document.readyState !== 'loading' && document.querySelector('#main')?.hidden) kabari('gagal'); });
})();
