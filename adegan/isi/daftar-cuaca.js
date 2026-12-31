// daftar-cuaca.mjs - pilihan cuaca di halaman admin. Gambarnya ada di src/pesta.js. Tanpa pilihan berarti cerah.
// Di gedung cuaca tidak terlihat, karena acaranya di dalam ruangan.
export const CUACA = [
  { kunci: 'gerimis', nama: 'Gerimis', ciri: 'Hujan rintik, riak air, dan payung warna-warni' },
  { kunci: 'gugur', nama: 'Daun berguguran', ciri: 'Daun jingga dan kuning melayang turun ke jalan' },
];
export const KUNCI_CUACA = new Set(CUACA.map((c) => c.kunci));
