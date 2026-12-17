# Pos Kesehatan Bina Widya 2026

Next.js + Firebase (Firestore dan Authentication). Tanpa konfigurasi Firebase, aplikasi berjalan di mode coba dan data hanya tersimpan di browser.

## Coba di laptop
```
npm install
npm run dev
```
Buka http://localhost:3000

## Hubungkan Firebase
1. Buat project di https://console.firebase.google.com, lalu tambahkan aplikasi Web.
2. Salin `.env.example` menjadi `.env.local` dan isi empat nilainya.
3. **Authentication > Sign-in method**: aktifkan **Anonymous**. Tidak perlu membuat akun.
4. **Firestore Database > Rules**: tempel isi `firestore.rules`, klik Publish.
5. **Firestore > Data**: buat koleksi `akses`, Document ID `acara`, field `kode` (string) berisi kode tim, minimal 12 huruf dan angka acak.
6. Bagikan link `https://SITUS-ANDA/#kode=KODE` hanya di grup tim.

Nama pengisi bisa diketik bebas. Daftar pilihan cepatnya ada di `lib/petugas.js`.
Link bocor? Ganti isi `kode`, hapus semua dokumen di koleksi `tim`, lalu bagikan link baru.

## Pasang di Netlify
Unggah folder ini ke GitHub, hubungkan ke Netlify, isi empat variabel yang sama di **Environment variables**, lalu deploy. Pengaturan build sudah ada di `netlify.toml`.

## Setelah acara
1. Halaman **Rekap**: Unduh CSV atau Salin ringkasan LPJ.
2. Halaman **Atur > Hapus data**: ketik HAPUS. Semua pasien dan catatan obat terhapus; daftar obat, diagnosa, dan pertanyaan tetap ada.
3. File CSV berisi data kesehatan. Hapus juga bila sudah tidak diperlukan.

## Letak data
- `lib/data-obat.js`: 77 barang dari spreadsheet, aturan pakai, dan batas pengecekan
- `lib/data-lain.js`: pertanyaan, diagnosa, tanda bahaya, rujukan
- `lib/periksa.js`: aturan keamanan (uji dengan `npm test`)
