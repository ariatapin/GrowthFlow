# GrowthFlow

[English documentation](README.md) · [Video demo 30 detik](docs/demo/GrowthFlow.mp4)

CRM dan otomasi pemasaran lokal untuk demo agensi Indonesia. Mulai di **Ringkasan** dengan data fiktif yang sudah terisi. Ikuti **Mulai demo Rani** untuk menelusuri satu permintaan Instagram sampai menjadi kontrak dan memeriksa mengapa promosi dihentikan.

## Menjalankan di Windows PowerShell

Gunakan npm dan Node.js 22.13 atau lebih baru dari seri 22. Di Windows x64, lockfile juga memasang runtime Node 22.22.3 di folder proyek. Pastikan dependensi opsional diizinkan. Pemeriksaan TypeScript dari folder utama juga mencakup kode video sehingga memerlukan dependensi kedua proyek.

Dari folder proyek yang sudah disiapkan cukup jalankan `npm run dev`. Untuk instalasi baru jalankan perintah berikut dari folder utama repositori.

```powershell
npm ci --ignore-scripts
npm --prefix growthflow-video ci --ignore-scripts
npm run setup
npm run dev
```

Buka [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Hentikan server dengan Ctrl+C. Jika port dipakai, jalankan `npm run dev -- --port 3010` dan buka alamat dengan port tersebut.

- Instalasi awal memerlukan npm registry dan akses unduh mesin Prisma saat setup pertama. Opsi `--ignore-scripts` menghindari pemanggilan Prisma oleh Node sistem sebelum runtime lokal terpasang. Setup memanggil generator secara eksplisit.
- Setup membuat `.env` hanya bila belum ada. Skrip menerapkan migrasi SQL dari skema Prisma ke SQLite, memberi penanda kepemilikan pada basis data baru dan memasang data awal bila ruang kerja belum ada. Pengulangan setup mempertahankan data.
- Setelah terpasang, alur inti dapat berjalan tanpa internet. Font Inter, foto avatar dari `GrowthFlow-Preview.html`, ikon dan grafik dibundel lokal. Tidak ada kunci API, akun eksternal atau Docker.
- Untuk menjalankan hasil build, hentikan server dev, jalankan `npm run build`, lalu `npm start`. Keduanya memakai alamat loopback secara bawaan.

## Menjelajahi aplikasi

- Klik nama anggota di bagian bawah sidebar atau nama ruang di bagian atasnya untuk berpindah identitas. Di layar kecil, buka menu kiri atas terlebih dahulu.
- Gunakan **Ctrl+K** untuk mencari halaman, kontak, prospek, peluang dan tugas. **Esc** menutup dialog. Ikon lonceng memuat pesan baru, tugas yang perlu ditangani dan permintaan persetujuan sesuai hak akses.
- Pada **Ringkasan**, pilih periode 7 atau 15 hari. Klik kartu, titik waktu pada grafik atau nama sumber untuk membuka catatan terkait. **Buka laporan** menyediakan enam indikator beserta filter dan atribusi per transaksi.
- Di **Pipeline**, seret kartu atau gunakan tombol pindah tahap pada kartu. Pengiriman penawaran memerlukan tindakan terpisah di detail peluang.

## Demo pertama

1. Pastikan pemilih identitas di bagian bawah sidebar menunjukkan **Nara Putri · Sales** di Studio Akar. Pilih **Mulai demo Rani** dan **Buka formulir**. Tombol **Isi contoh Rani** mengisi formulir lokal, termasuk izin email. Kirim permintaan.
2. Buka Kotak Masuk, isi pesan contoh Rani, kirim sebagai pelanggan, ambil chat dan pilih permintaan Rani. Konfirmasi tautan. Pada ponsel pilih **Panel profil**. Tekan **Analisis pesan**, buka kutipan bila perlu dan terima ketiga usulan.
3. Di **Kualifikasi · Buat peluang**, simpan status **Layak**. Isi tindakan berikutnya dengan “Konsultasi proyek”. Buat peluang, simpan harga `12000000`, pilih tahap Penawaran dan tandai penawaran dikirim.
4. Ganti identitas ke **Sari Ayu · Marketing**. Buat kampanye, gunakan contoh portofolio Rani, simpan dan ajukan. Sebagai **Adi Bima · Manajer**, buka **Kampanye → Persetujuan → Tinjau** lalu periksa penerima dan setujui. Pergantian peran tidak mengubah waktu.
5. Kembali ke Nara. Di **Otomasi** pilih **1 menit sebelum jadwal**. Buka chat Rani, simulasikan balasan pelanggan, isi balasan Jumat dan kirim. Kembali ke Otomasi dan pilih **+1 menit**. Periksa alasan penghentian dan kotak keluar kosong.
6. Dari peluang, selesaikan tugas baca dan tetapkan janji Jumat 11 Desember 2026 pukul 10.00 WIB. Gunakan **Ke jadwal berikutnya**. Pindahkan ke Negosiasi dan buka **Tutup peluang**. Masukkan nilai akhir `12000000`, lalu pilih Menang.
7. Di **Ringkasan → Buka laporan**, pilih kampanye akuisisi **web-desember**. Klik nilai kontrak untuk melihat transaksi, rincian sumber, harga dan keputusan otomasi.

Panduan di aplikasi terdiri dari 13 langkah dan mengikuti tindakan utama. Gunakan panah untuk meninjau langkah atau melewatinya saat mencoba cabang lain. [Panduan wawancara dan matriks verifikasi](docs/MVP.md) memuat skenario pembanding dan diagram.

## Peran dan data

| Identitas demo | Cakupan |
|---|---|
| Nara Putri dan Reza Adi | Sales menangani antrean, prospek yang belum dimiliki dan proyek sendiri. Pemilik chat dapat berbeda dari pemilik peluang. |
| Dina Arum | Admin mengelola kontak, perusahaan, anggota dan undangan lokal. |
| Sari Ayu | Marketing membuat segmen, menyusun pesan dan mengajukan versi kampanye. |
| Adi Bima | Manajer melihat seluruh tim, meneliti penerima dan menyetujui atau menolak. |
| Dita Uji | Sales di Studio Sela untuk memeriksa isolasi. Nama Alya Wijaya juga ada di Studio Akar. |

Pemilih hanya memuat identitas contoh aktif. Anggota dari undangan lokal tidak mendapat sesi masuk. Formulir [contoh Instagram](http://127.0.0.1:3000/demo/permintaan?utm_source=instagram&utm_medium=paid_social&utm_campaign=web-desember) selalu ditujukan ke Studio Akar. Hanya masukkan data fiktif.

## Data contoh dan acuan visual

Tampilan mengikuti `GrowthFlow-Preview.html` yang tetap tersedia sebagai acuan. Semua data bisnis disimpan di SQLite. Nama ruang dan peran mengikuti demo yang sudah tersedia. Saat baru disiapkan, Ringkasan Nara untuk 7 hari menunjukkan **128 prospek, 36 peluang aktif, 64% tingkat kemenangan dan Rp186 juta nilai kontrak**. Angka berubah mengikuti waktu, peran dan transaksi. Tanda pisah menunjukkan pembanding atau penyebut yang belum tersedia.

Riwayat fiktif `katalog-nusantara` dan `studio-november` terpisah dari `uji-segmen`, `uji-konversi` dan skenario Rani. Setup hanya melengkapi data contoh lama pada Studio Akar yang masih dalam keadaan awal. Data yang sudah dipakai tetap dipertahankan dan angkanya dapat berbeda.

## Jam virtual dan reset

Waktu awal Senin 7 Desember 2026 pukul 10.00 WIB. Klik jam di bagian atas atau buka **Otomasi**. Tombol **+1 menit** dan **+1 hari kerja** memajukan jam ruang aktif. Dua tombol jadwal memakai tenggat promosi atau janji terdekat yang masih akan datang. Setiap lompatan memproses pekerjaan jatuh tempo. **Proses jatuh tempo** mengulangi pemeriksaan tanpa mengubah waktu. Hari kerja Senin sampai Jumat tanpa kalender libur tambahan.

**Reset demo menghapus perubahan pada kedua ruang demo**, termasuk sesi dan jam virtual. Gunakan **Pengaturan Demo → Reset demo** di ruang utama lalu konfirmasi, atau jalankan `npm run demo:reset` untuk reset langsung. Server tidak melakukan reset saat dimulai. Jika sesi pada tab lain kedaluwarsa atau data berubah, muat ulang tab tersebut.

## Verifikasi

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright memakai Edge di lokasi standar Windows x64 jika tersedia. Bila tidak tersedia, gunakan `npx playwright install chromium` dengan Node 22 sebelum pengujian. Server uji memakai port 3217 dan hasil build lokal. Jalankan build lagi setelah mengubah kode. Tes memakai basis data terpisah.

| Berkas lokal | Isi |
|---|---|
| `.local/growthflow.db` | Data demo persisten |
| `.local/unit.db` | Uji domain dan transaksi |
| `.local/browser.db` | Uji browser yang melakukan reset |
| `docs/qa/` | Bukti tampilan pada tiga lebar layar |

## Batas penggunaan

Aplikasi ini untuk demonstrasi lokal dengan data kecil. Pemilih peran, simulasi pelanggan dan pengendali waktu sengaja tersedia untuk penguji. Jangan membuka server ke jaringan publik. Sebelum produksi diperlukan autentikasi nyata, tata kelola akses dan data, prosedur pemulihan, pengelolaan persetujuan, serta pengujian beban dan keamanan.

WhatsApp, email, undangan dan asal iklan hanya simulasi. Analisis bahasa menggunakan pola lokal dan dapat melewatkan ungkapan yang berbeda. Sales tetap memeriksa setiap usulan. Nilai kontrak menyatakan kesepakatan, tanpa pencatatan penerimaan pembayaran. Tidak ada pekerjaan latar belakang yang mengirim pesan, memproses pembayaran atau menjalankan iklan.
