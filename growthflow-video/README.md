# GrowthFlow · LinkedIn Product Demo

[Tonton video demo 30 detik](../docs/demo/GrowthFlow.mp4) · [Dokumentasi aplikasi](../README.id.md)

Proyek Remotion ini berdiri sendiri di folder `growthflow-video`. Video utama memakai React, TypeScript, Lucide, font Inter lokal, dan tangkapan layar aplikasi GrowthFlow dengan skala 2×. Aset sudah disertakan, sehingga preview dan render tidak memerlukan server CRM.

## Membuka proyek di VS Code

Buka folder utama repositori di VS Code. Buka PowerShell dari menu **Terminal → New Terminal**. Gunakan Node.js 22 dan npm. Lewati `npm ci` jika dependensi video sudah terpasang.

```powershell
Set-Location growthflow-video
npm ci
npm run dev
```

Buka [Remotion Studio](http://localhost:3015/GrowthFlow) dan pilih komposisi **GrowthFlow**. Tekan spasi untuk memutar atau menjeda. Geser penunjuk waktu untuk meninjau adegan. Gunakan Ctrl+C di terminal untuk menghentikan Studio. Komposisi **Review** memperlihatkan dua belas cuplikan sekaligus.

Skrip di Windows otomatis memilih Node 22 bawaan folder induk jika tersedia. Render memakai Edge lokal pada lokasi standar. Jika Edge dipasang di tempat lain, atur `$env:GF_BROWSER` ke lokasi berkas executable sebelum menjalankan skrip. Tanpa browser lokal yang terdeteksi, Remotion dapat memerlukan unduhan browser saat pertama digunakan.

## Membuat hasil akhir

Jalankan perintah berikut di terminal kedua dari folder `growthflow-video`. Perintah render akan mengganti berkas keluaran lokal dengan nama yang sama. Salinan video di `docs/demo/` tetap terpisah.

```powershell
npm run typecheck
npm run review
npm run thumbnail
npm run render
npm run verify
```

| Berkas | Kegunaan |
|---|---|
| `out/GrowthFlow-LinkedIn.mp4` | Video H.264 1080 × 1350, 4:5, 30 fps, 900 frame, 30 detik |
| `out/GrowthFlow-Thumbnail.png` | Sampul dari frame 68 |
| `out/Review.png` | Pratinjau tujuh adegan |
| `out/verification.json` | Hasil pemeriksaan FFprobe atas video serta ukuran gambar sampul |

## Mengubah adegan

Seluruh waktu ditentukan oleh frame di `src/index.tsx`. Komponen bersama dan warna berada di `src/Design.tsx`. Angka, nama, pesan dan kurva grafik bersumber dari `src/demo.json`. Logo dan font lokal beserta lisensinya berada di `public/brand`.

| Frame | Fokus | Komponen |
|---|---|---|
| 0–89 | From Click to Customer. | Sales.tsx · Hook |
| 90–209 | Your business, at a glance. | Sales.tsx · Dashboard |
| 210–389 | Capture every opportunity. | Inbox.tsx · Capture |
| 390–509 | Smarter conversations with AI. | Inbox.tsx · Assistant |
| 510–659 | Turn leads into deals. | Pipeline.tsx · Pipeline |
| 660–779 | Automate the follow-up. | Pipeline.tsx · Automation |
| 780–899 | GrowthFlow dan kredit Aria Tapin | Sales.tsx · Closing |

Antarmuka menggunakan bahasa Indonesia. Iklan Instagram, percakapan di ponsel dan rekomendasi balasan merupakan ilustrasi simulasi. Untuk menjaga keterbacaan pada ponsel, beberapa komponen dibuat ulang sebagai tampilan dekat. Analisis di aplikasi memakai aturan lokal. Anggaran Rp15 juta dan kontrak Rp12 juta adalah dua nilai berbeda. Reza Aditya merupakan pelanggan lain yang membalas setelah penawaran sehingga promosi berhenti. Tidak ada iklan, pesan atau email yang dikirim.

## Audio opsional

Versi awal tanpa suara. Bila memiliki aset sendiri, masukkan berkas MP3 dengan nama berikut sebelum membuka ulang Studio atau merender ulang.

- `public/audio/music.mp3` untuk musik latar sepanjang 30 detik dengan fade masuk dan keluar.
- `public/audio/click.mp3` untuk bunyi klik singkat hingga 14 frame.
- `public/audio/success.mp3` untuk bunyi kemenangan mulai frame 614 hingga 1,5 detik.

Skrip membaca nama berkas tersebut dan memperbarui `audio.json`. Komposisi hanya memuat audio yang tersedia.

## Mengambil ulang layar bila CRM berubah

Langkah ini opsional. Jalankan GrowthFlow di folder induk pada `http://127.0.0.1:3000`, lalu jalankan `npm run capture` dari folder video. Pengambilan ulang memerlukan dependensi aplikasi induk, Prisma Client, Node 22 dan Edge. Skrip memakai Playwright serta kode domain aplikasi untuk menyiapkan data fiktif di subfolder `.capture-*` yang baru. Respons API browser dipasok dari basis data terpisah ini. Aset di `public/screens` dan `src/demo.json` akan diganti. Periksa hasil dengan `npm run review` sebelum membuat MP4 baru.
