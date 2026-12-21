MY LIFE TRACKER - PWA ANDROID
=============================

ISI PAKET
- index.html      Tampilan aplikasi
- styles.css      Desain
- app.js          Checklist, kalender, riwayat, statistik, backup
- manifest.webmanifest
- sw.js           Cache offline
- icon.svg        Ikon aplikasi

CARA MEMASANG DI ANDROID
PWA perlu di-host pada alamat HTTPS. Cara termudah untuk pemula:

OPSIONAL: GITHUB PAGES
1. Buat akun atau masuk ke github.com.
2. Buat repository baru, misalnya "my-life-tracker".
3. Upload semua isi folder paket ini ke repository (bukan file ZIP-nya).
4. Buka Settings > Pages.
5. Pada "Build and deployment", pilih Deploy from a branch.
6. Pilih branch main dan folder /(root), lalu Save.
7. Tunggu sampai GitHub memberikan alamat website HTTPS.
8. Buka alamat itu di Chrome Android.
9. Pilih menu ⋮ > "Install app" atau "Tambahkan ke layar utama".

CATATAN PENTING
- Aplikasi menyimpan data di localStorage browser/perangkat yang dipakai.
- Data tidak otomatis tersinkron ke perangkat lain.
- Gunakan menu Statistik > Ekspor backup secara berkala.
- Untuk pindah perangkat, buka aplikasi baru lalu pilih Impor backup.
- Jangan hapus data situs/browser sebelum mengekspor backup.
- Aplikasi dapat berjalan offline setelah pertama kali dibuka dan cache berhasil dibuat.
- Font eksternal dapat tidak tampil saat offline; aplikasi tetap bisa digunakan.
- Tanggal dan jam mengikuti pengaturan perangkat.
