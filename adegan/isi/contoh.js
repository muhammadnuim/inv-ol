// CONTOH hanya dipakai di pratinjau admin selama data wajib belum diisi. Tamu tidak pernah melihatnya.
import { KARAKTER_AWAL } from './daftar-karakter.js';
export const CONTOH = { pria: 'Raka', wanita: 'Nadia', tanggal: '2027-06-12', jamMulai: '15:00', tempat: 'Nama Tempat Acara' };
// AWAL adalah isi mula-mula formulir admin: yang pribadi kosong, kalimat umum sudah terisi dan boleh diubah.
const orang = { panggilan: '', lengkap: '', orangTua: '' };
const kutipan = { arab: '', latin: '', teks: '', sumber: '' };
// dua kalimat ini menyebut tempatnya, jadi isi mula-mulanya mengikuti venue
export const SAPA = {
  taman: { mempelai: 'Terima kasih sudah mampir ke taman kami.', pakSurya: 'Sore! Bunganya baru saya siram.' },
  kebun: { mempelai: 'Terima kasih sudah hadir di pesta kebun kami.', pakSurya: 'Selamat datang! Rumputnya baru saya rapikan.' },
  gedung: { mempelai: 'Terima kasih sudah hadir di gedung ini.', pakSurya: 'Selamat datang! Kursinya sudah siap.' },
  pantai: { mempelai: 'Terima kasih sudah hadir di tepi pantai ini.', pakSurya: 'Selamat datang! Anginnya sedang enak.' },
  rumah: { mempelai: 'Terima kasih sudah hadir di halaman rumah kami.', pakSurya: 'Selamat datang! Halamannya baru saya sapu.' },
  sawah: { mempelai: 'Terima kasih sudah hadir di tengah sawah ini.', pakSurya: 'Selamat datang! Padinya sebentar lagi panen.' },
};
export const AWAL = {
  venue: 'taman', adat: '', bunga: '', waktu: '', cuaca: '', lagu: '', sambutan: true, karakter: KARAKTER_AWAL,
  mempelai: { pria: { ...orang }, wanita: { ...orang }, pembuka: 'Dengan penuh syukur, kami mengundang Anda untuk hadir dan memberi doa restu di hari pernikahan kami.', foto: '' },
  bacaan: { agama: '', isi: [{ ...kutipan }, { ...kutipan }] },
  acara: { tanggal: '', jamMulai: '', jamSelesai: '', zona: 'WIB', tempat: '', alamat: '', peta: '' },
  rundown: [], galeri: [], maksTamu: 2,
  hadiah: { pesan: 'Kehadiran dan doa Anda sudah lebih dari cukup.', rekening: [], alamatKirim: '' },
  cerita: [],
  setelah: { mode: 'auto', pesan: 'Terima kasih atas doa dan kehadiranmu. Hari itu menjadi kenangan yang indah bagi kami.', foto: [] },
  percakapan: {
    mempelai: ['Selamat datang, {tamu}! Silakan jalan-jalan dulu.', SAPA.taman.mempelai, 'Kami menantikan kehadiranmu di hari istimewa kami.', 'Nyalakan semua lenteranya, ya. Ada kejutan kecil.'],
    pakSurya: SAPA.taman.pakSurya, mbakRani: 'Selamat datang! Kalau bingung, tanya saya, ya.',
  },
  musik: '',
  pesanUndangan: 'Halo {nama},\n\nKami mengundangmu ke hari pernikahan kami. Undangannya bisa dibuka di sini:\n{tautan}\n\nTautan ini khusus untukmu. Kami tunggu kehadiranmu.',
  pesanBersama: 'Halo,\n\nKami mengundangmu ke hari pernikahan kami. Buka tautan ini, lalu isi namamu:\n{tautan}\n\nKami tunggu kehadiranmu.',
};
// ucapan contoh untuk pohon ucapan di pratinjau, supaya tampilannya terlihat sebelum ada tamu yang menulis
export const UCAPAN_CONTOH = ['Semoga menjadi keluarga yang bahagia dan saling menjaga.', 'Selamat menempuh hidup baru!', 'Turut berbahagia untuk kalian berdua.', 'Semoga rukun selalu sampai tua.', 'Selamat ya! Sampai jumpa di hari acaranya.', 'Semoga rumah tangganya penuh tawa.'].map((pesan, i) => ({ nama: `Tamu contoh ${i + 1}`, pesan, waktu: '2026-01-01T00:00:00.000Z' }));
