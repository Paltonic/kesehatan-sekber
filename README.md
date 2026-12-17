# Pos Kesehatan Bina Widya 2026

Next.js + Firebase Firestore. Tanpa konfigurasi Firebase, aplikasi berjalan di mode coba dan data hanya tersimpan di browser.

## Coba di laptop
```
npm install
npm run dev
```
Buka http://localhost:3000

## Hubungkan Firebase
1. Buat project di https://console.firebase.google.com, lalu tambahkan aplikasi Web.
2. Salin `.env.example` menjadi `.env.local` dan isi empat nilainya.
3. **Firestore Database > Rules**: tempel isi `firestore.rules`, klik Publish. Tidak perlu Authentication.

Tidak ada login: siapa pun yang tahu alamat website bisa membaca, mengubah, dan menghapus data. Pakai nama panggilan, dan hapus data segera setelah acara. Akses terkunci otomatis pada 8 Januari 2027; ubah tanggalnya di `firestore.rules` bila perlu.

Nama pengisi bisa diketik bebas. Daftar pilihan cepatnya ada di `lib/petugas.js`.

## Pasang di Netlify
Unggah folder ini ke GitHub, hubungkan ke Netlify, isi empat variabel yang sama di **Environment variables**, lalu deploy. Pengaturan build sudah ada di `netlify.toml`.

## Pasang di Android
Buka website di Chrome, lalu ketuk **Pasang aplikasi** di Beranda (atau menu ⋮ > Instal aplikasi). Harus lewat alamat https, jadi uji di Netlify.

Semua halaman bisa dilihat tanpa mengisi nama. Nama diminta saat mulai input atau mengubah data.

## Setelah acara
1. Halaman **Rekap**: Unduh CSV atau Salin ringkasan LPJ.
2. Halaman **Atur > Hapus data**: ketik HAPUS. Semua pasien dan catatan obat terhapus; daftar obat, diagnosa, dan pertanyaan tetap ada.
3. File CSV berisi data kesehatan. Hapus juga bila sudah tidak diperlukan.

## Letak data
- `lib/data-obat.js`: 77 barang dari spreadsheet, aturan pakai, dan batas pengecekan
- `lib/data-lain.js`: pertanyaan, diagnosa, tanda bahaya, rujukan
- `lib/periksa.js`: aturan keamanan (uji dengan `npm test`)
