# Website jualan undangan digital

Website untuk menjual undangan pernikahan 3D: galeri 1.890 template, pemilih tempat, adat, bunga, dan waktu, serta demo 3D yang bisa dicoba langsung.

## Memasang di Vercel

1. Di Vercel, pilih **Add New > Project**, lalu impor repo ini.
2. Jangan ubah pengaturan apa pun. Semuanya sudah ditulis di `vercel.json`.
3. Tekan **Deploy**.

Setiap perubahan di cabang `main` akan dipasang ulang otomatis.

## Mengisi merek, WhatsApp, dan harga

Ubah `setelan.json`, langsung dari GitHub pun bisa. Contoh bentuk isiannya ada di `PETUNJUK.md`. Selama nomor WhatsApp kosong, tombol pesan belum aktif.

Kalau isinya salah ketik (kurang koma atau tanda kutip), pemasangan dihentikan dan situs lama tetap tayang.

## Menjalankan di komputer sendiri

Perlu [Node.js](https://nodejs.org) 22 atau lebih baru, tanpa paket tambahan.

```sh
node server.mjs          # http://localhost:4200
node bangun-vercel.mjs   # menyusun folder dist/ seperti di Vercel
node --test tes/server.test.mjs tes/vercel.test.mjs
```
