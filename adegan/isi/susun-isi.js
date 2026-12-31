// susun-isi.mjs - merapikan isian formulir dan mengubahnya menjadi data halaman undangan.
// Dipakai server admin dan formulir coba di website jualan, jadi tidak boleh memakai fitur khusus Node.
import { CONTOH, AWAL, SAPA, UCAPAN_CONTOH } from './contoh.js';
import { KUNCI_ADAT } from './daftar-adat.js';
import { KUNCI_BUNGA } from './daftar-bunga.js';
import { KUNCI_WAKTU } from './daftar-waktu.js';
import { KUNCI_CUACA } from './daftar-cuaca.js';
import { rapikanKarakter, susunKarakter } from './daftar-karakter.js';
import { BACAAN } from './bacaan.js';
const KUNCI_VENUE = new Set(Object.keys(SAPA));

export const teks = (v, n = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
const daftar = (v, n, f, ada) => (Array.isArray(v) ? v : []).slice(0, n).map((x) => f(x || {})).filter(ada);
const jam = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '');
const tanggal = (v) => (/^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(+new Date(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().startsWith(v) ? v : '');
// agama kosong berarti bacaan tidak ditampilkan, tetapi teks yang sudah ditulis tetap disimpan
const bacaan = (b) => ({ agama: b?.agama === 'lain' || Object.hasOwn(BACAAN, b?.agama) ? b.agama : '', isi: [0, 1].map((i) => { const k = b?.isi?.[i]; return { arab: teks(k?.arab, 1200), latin: teks(k?.latin, 1200), teks: teks(k?.teks, 1500), sumber: teks(k?.sumber, 120) }; }) });
/** rapikan kiriman formulir; `berkas` memeriksa alamat foto atau lagu dan mengembalikan '' kalau tidak dikenal */
export function rapikan(d, lama, berkas) {
  const orang = (o) => ({ panggilan: teks(o?.panggilan, 30), lengkap: teks(o?.lengkap, 100), orangTua: teks(o?.orangTua, 160) }), a = d.acara || {}, p = d.percakapan || {};
  return {
    venue: KUNCI_VENUE.has(d.venue) ? d.venue : 'taman', adat: KUNCI_ADAT.has(d.adat) ? d.adat : '', bunga: KUNCI_BUNGA.has(d.bunga) ? d.bunga : '', waktu: KUNCI_WAKTU.has(d.waktu) ? d.waktu : '', cuaca: KUNCI_CUACA.has(d.cuaca) ? d.cuaca : '', lagu: d.lagu === 'canon' ? 'canon' : '', sambutan: d.sambutan !== false, karakter: rapikanKarakter(d.karakter || lama.karakter),
    mempelai: { pria: orang(d.mempelai?.pria), wanita: orang(d.mempelai?.wanita), pembuka: teks(d.mempelai?.pembuka, 500), foto: berkas(d.mempelai?.foto) },
    bacaan: bacaan(d.bacaan || lama.bacaan),
    acara: { tanggal: tanggal(a.tanggal), jamMulai: jam(a.jamMulai), jamSelesai: jam(a.jamSelesai), zona: ZONA[a.zona] ? a.zona : 'WIB', tempat: teks(a.tempat, 120), alamat: teks(a.alamat, 300), peta: teks(a.peta, 600) },
    rundown: daftar(d.rundown, 30, (r) => ({ jam: jam(r.jam), judul: teks(r.judul, 80), ket: teks(r.ket, 200) }), (r) => r.judul),
    galeri: daftar(d.galeri, 40, (g) => ({ file: berkas(g.file), ket: teks(g.ket, 120) }), (g) => g.file),
    maksTamu: Math.min(20, Math.max(1, Math.round(+d.maksTamu) || 2)),
    hadiah: { pesan: teks(d.hadiah?.pesan, 400), rekening: daftar(d.hadiah?.rekening, 8, (r) => ({ bank: teks(r.bank, 50), nomor: teks(r.nomor, 40), atasNama: teks(r.atasNama, 80) }), (r) => r.bank && r.nomor), alamatKirim: teks(d.hadiah?.alamatKirim, 300) },
    cerita: daftar(d.cerita, 12, (c) => ({ judul: teks(c.judul, 80), isi: teks(c.isi, 900), foto: berkas(c.foto) }), (c) => c.judul || c.isi || c.foto),
    setelah: { mode: ['ya', 'tidak'].includes(d.setelah?.mode) ? d.setelah.mode : 'auto', pesan: teks(d.setelah?.pesan, 700), foto: daftar(d.setelah?.foto, 40, (g) => ({ file: berkas(g.file), ket: teks(g.ket, 120) }), (g) => g.file) },
    percakapan: { mempelai: (Array.isArray(p.mempelai) ? p.mempelai : []).slice(0, 10).map((x) => teks(x, 90)).filter(Boolean), pakSurya: teks(p.pakSurya, 90), mbakRani: teks(p.mbakRani, 90) },
    musik: berkas(d.musik), pesanUndangan: teks(d.pesanUndangan, 1200), pesanBersama: teks(d.pesanBersama ?? AWAL.pesanBersama, 1200),
  };
}
export const ZONA = { WIB: ['Asia/Jakarta', '+07:00'], WITA: ['Asia/Makassar', '+08:00'], WIT: ['Asia/Jayapura', '+09:00'] };
export const petaSah = (v) => !v || /^https:\/\/\S+$/.test(v);
export const kurang = (d) => [[d.mempelai.pria.panggilan && d.mempelai.wanita.panggilan, 'nama panggilan kedua mempelai'], [d.acara.tanggal, 'tanggal acara'], [d.acara.jamMulai, 'jam mulai'], [d.acara.tempat, 'nama tempat']].filter(([a]) => !a).map(([, n]) => n);
const waktuAcara = (a) => { const [zona, geser] = ZONA[a.zona], mulai = new Date(`${a.tanggal}T${a.jamMulai}:00${geser}`); let selesai = a.jamSelesai ? new Date(`${a.tanggal}T${a.jamSelesai}:00${geser}`) : new Date(+mulai + 4 * 36e5); if (selesai <= mulai) selesai = new Date(+selesai + 864e5); return { zona, mulai, selesai }; };
/** undangan menjadi kenangan: diminta di admin, atau otomatis setelah jam selesai */
export const sudahUsai = (d) => d.setelah?.mode === 'ya' || (d.setelah?.mode !== 'tidak' && !kurang(d).length && Date.now() > +waktuAcara(d.acara).selesai);
// ubah data admin menjadi bentuk yang dipakai halaman undangan. Pratinjau memakai contoh untuk bagian wajib yang belum diisi
export function susun(d, tamu, dasar, pratinjau) {
  const contoh = pratinjau && kurang(d).length > 0, C = CONTOH, m = structuredClone(d.mempelai), a = { ...d.acara };
  if (contoh) { for (const s of ['pria', 'wanita']) m[s].panggilan ||= C[s]; for (const k of ['tanggal', 'jamMulai', 'tempat']) a[k] ||= C[k]; }
  const { zona, mulai, selesai } = waktuAcara(a);
  const venue = KUNCI_VENUE.has(d.venue) ? d.venue : 'taman', S = SAPA[venue], lama = Object.values(SAPA), P = d.percakapan, B = AWAL.percakapan, sapaan = (P.mempelai.length ? P.mempelai : B.mempelai).map((t) => (lama.some((x) => x.mempelai === t) ? S.mempelai : t)), isiBacaan = d.bacaan.agama ? d.bacaan.isi.map((k) => (k.arab || k.latin || k.teks ? k : null)) : [], ajakan = 'Mari, kita doakan kedua mempelai.';
  const T = d.setelah || {}, usai = sudahUsai(d); // setelah acara, undangan menjadi kenangan
  return { venue, adat: KUNCI_ADAT.has(d.adat) ? d.adat : '', bunga: KUNCI_BUNGA.has(d.bunga) ? d.bunga : '', waktu: KUNCI_WAKTU.has(d.waktu) ? d.waktu : '', cuaca: KUNCI_CUACA.has(d.cuaca) ? d.cuaca : '', lagu: d.lagu === 'canon' ? 'canon' : '', sambutan: d.sambutan !== false, setelah: usai ? { pesan: T.pesan || AWAL.setelah.pesan, foto: T.foto || [] } : null, ...(pratinjau && { contohUcapan: UCAPAN_CONTOH }), karakter: susunKarakter(d.karakter), contoh, pratinjau, dasar, tamu: { nama: tamu.nama }, ...(tamu.bersama && { bersama: tamu.bersama }), mempelai: { ...m, pembuka: m.pembuka || AWAL.mempelai.pembuka },
    bacaan: isiBacaan, agama: d.bacaan.agama, judulDoa: ['kristen', 'katolik', 'buddha', 'khonghucu'].includes(d.bacaan.agama) ? 'Bacaan' : 'Doa', // empat agama ini memakai kutipan kitab, bukan doa
    acara: { judul: `Pernikahan ${m.pria.panggilan} dan ${m.wanita.panggilan}`, mulai: mulai.toISOString(), selesai: selesai.toISOString(), adaSelesai: !!a.jamSelesai, zona, labelZona: a.zona, tempat: a.tempat, alamat: a.alamat, peta: a.peta },
    rundown: d.rundown.map((r) => ({ ...r, jam: r.jam.replace(':', '.') })), galeri: d.galeri, rsvp: { maksTamu: d.maksTamu }, hadiah: { ...d.hadiah, pesan: d.hadiah.pesan || AWAL.hadiah.pesan }, cerita: d.cerita,
    percakapan: { mempelai: sapaan, sapaTamu: venue === 'gedung' || venue === 'rumah' ? 'Halo, Pak Surya!' : 'Sore, Pak Surya!', pakSurya: P.pakSurya && !lama.some((x) => x.pakSurya === P.pakSurya) ? P.pakSurya : isiBacaan[1] ? ajakan : S.pakSurya, mbakRani: P.mbakRani || B.mbakRani }, musik: d.musik };
}
