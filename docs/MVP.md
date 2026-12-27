# Verifikasi GrowthFlow

## Penyesuaian antarmuka 25 Desember 2026

Antarmuka React mengikuti `GrowthFlow-Preview.html`. Font Inter dan avatar diambil dari berkas tersebut dan disajikan dari `public/brand`. Struktur layar, tata letak responsif, dialog, dan pencarian cepat mengikuti prototipe. Identitas, data, otorisasi dan 13 langkah panduan Rani mengikuti aturan MVP. Berkas HTML asli tidak perlu dibuka untuk menjalankan aplikasi.

| ID | Fitur | Layar | Logika server | Nama uji setelah ID | Status |
|---|---|---|---|---|---|
| F01 | Ruang dan peran | Pengaturan Demo | Sesi, izin dan isolasi | isolasi sesi, relasi dan kepemilikan | Tersedia · uji lulus |
| F02 | Identitas | Kontak dan Perusahaan | Normalisasi, tautan dan arsip | nomor Indonesia, profil terpisah dan arsip | Tersedia · uji lulus |
| F03 | Permintaan | /demo/permintaan | Kunci kirim dan atribusi | atribusi pertama dan idempotensi | Tersedia · uji lulus |
| F04 | Izin | Profil | Riwayat per kanal dan pembatalan | izin terpisah dan pembatalan permanen | Tersedia · uji lulus |
| F05 | Kotak masuk | Kotak Masuk | Klaim atomik, deduplikasi | klaim serentak dan duplikat | Tersedia · uji lulus |
| F06 | Profil | Profil / linimasa | Pesan, catatan dan histori | alih agen, catatan privat dan riwayat | Tersedia · uji lulus |
| F07 | Analisis | Chat | Usulan berbukti dan tinjauan | ekstraksi mempertahankan bukti | Tersedia · uji lulus |
| F08 | Konversi | Chat / Profil / Prospek | Kualifikasi dan transaksi | konversi serentak, transaksi tunggal | Tersedia · uji lulus |
| F09 | Peluang | Pipeline | Tahap, harga dan hasil | penawaran terpisah dan hasil terlindungi | Tersedia · uji lulus |
| F10 | Tugas | Agenda / Ringkasan | Janji dan antrean | janji menahan promosi tanpa menggeser interaksi | Tersedia · uji lulus |
| F11 | Segmen | Kampanye → Segmen | Evaluasi per kontak | segmen dinamis 10 menjadi 7 | Tersedia · uji lulus |
| F12 | Persetujuan | Kampanye | Versi dan daftar penerima | versi, peran dan daftar penerima | Tersedia · uji lulus |
| F13 | Otomasi | Otomasi / Kotak keluar | Jadwal, evaluasi dan kotak keluar | otomasi balasan satu menit sebelum jadwal | Tersedia · uji lulus |
| F14 | Atribusi | Ringkasan → Laporan | Filter, agregasi dan rincian | laporan tanpa perkalian baris | Tersedia · uji lulus |

## Acuan antarmuka

Mengikuti bagian 3 dokumen MVP. Tim agensi membuka Ringkasan untuk memprioritaskan tindak lanjut dan menjalankan demo Rani. Letakkan agenda di dekat indikator dan diagram sumber. Gunakan penanda jam WIB tetap, bilah samping hijau gelap, aksen teal, teks dan ikon untuk status, navigasi laci dan satu panel chat pada ponsel. Periksa 390×844, 768×1024 dan 1440×900.

Saat memuat, berikan indikator dan cegah klik ganda. Sediakan petunjuk pada daftar kosong, tanda pisah bila data kurang, pesan berhasil setelah menyimpan, peringatan dengan cara mencoba kembali bila gagal dan petunjuk peran saat akses dibatasi.

## Panduan wawancara selama 3–5 menit

1. **Permintaan dan sumber** — Sebagai Nara, buka **Mulai demo Rani → Buka formulir**. Tunjukkan UTM Instagram, persetujuan yang awalnya kosong dan perbedaan izin layanan dengan promosi. Isi contoh lalu kirim.
2. **Percakapan** — Buka Kotak Masuk, isi pesan Rani dan kirim. Ambil chat lalu tautkan profil yang dipilih. Tekan Analisis pesan. Tunjukkan kutipan asli “sekitar 15 juta” dan “sebelum 15 Februari 2027”. Terima ketiga usulan, simpan status Layak dan buat peluang dengan tugas konsultasi.
3. **Keputusan bisnis** — Tunjukkan kolom harga yang masih kosong. Simpan 12000000, pindah ke Penawaran dan tandai dikirim. Jadwal dibuat pada Rabu 9 Desember pukul 10.00 WIB. Sebagai Marketing pilih contoh portofolio, simpan draf dan ajukan. Sebagai Manajer buka **Kampanye → Persetujuan → Tinjau** dan periksa versi, konteks dan penerima lalu setujui.
4. **Mengapa email batal** — Kembali ke Nara. Di Otomasi pilih **1 menit sebelum jadwal**. Dari chat simulasikan balasan Jumat. Majukan **+1 menit**. Tunjukkan keputusan, kotak keluar kosong dan tugas membaca balasan. Selesaikan tugas tersebut lalu simpan janji Jumat 11 Desember 2026 pukul 10.00 WIB. Periksa kelompok Menunggu janji.
5. **Penutupan dan atribusi** — Majukan ke jadwal berikutnya. Pindah ke Negosiasi, pilih Tutup peluang, isi nilai akhir 12000000, lalu Menang. Buka laporan dengan filter kampanye akuisisi `web-desember`. Telusuri satu transaksi sampai ke permintaan awal, chat, anggaran dan keputusan otomasi.
6. **Pembanding** — Gunakan Pengaturan Demo di Studio Akar untuk reset dengan konfirmasi, lalu ulangi sampai Rabu pukul 09.59. Tanpa balasan, pilih +1 menit lalu Proses jatuh tempo dua kali. Hasilnya satu email lokal. Ulangi lagi dengan mencabut izin email dari profil sebelum jatuh tempo. Hasilnya nol email, bahkan jika izinnya dipulihkan.

Bila waktunya terbatas, pilih Manajer untuk menunjukkan laporan tim `uji-konversi`. Dua kemenangan senilai Rp8 juta dan Rp12 juta serta tiga kekalahan memberi tingkat kemenangan 40%. Satu peluang aktif tidak masuk pembagi. Sebagai Marketing buka **Kampanye → Segmen → Audit SEO** untuk memperlihatkan 10 kandidat, dua tanpa izin dan satu sudah menang. Hasilnya tujuh penerima layak. Kandidat dihitung terpisah dari jadwal. Pengiriman tetap memerlukan penawaran yang ditandai terkirim.

## Relasi data

```mermaid
erDiagram
    Workspace ||--o{ Member : anggota
    Member ||--o{ Session : sesi
    Workspace ||--o{ Company : perusahaan
    Workspace ||--o{ Contact : orang
    Company o|--o{ Contact : terkait
    Contact ||--o{ Consent : izin
    Contact ||--o{ Event : linimasa
    Contact ||--o{ Lead : permintaan
    Member o|--o{ Lead : pemilik
    Lead o|--o{ Chat : konteks
    Member o|--o{ Chat : agen
    Chat ||--o{ Message : isi
    Message o|--o{ Suggestion : bukti
    Lead ||--o{ Suggestion : usulan
    Lead ||--o| Deal : konversi
    Member ||--o{ Deal : pemilik
    Deal ||--|{ Stage : riwayat
    Deal ||--o{ Task : agenda
    Deal ||--o| Job : jadwal
    Workspace ||--o{ Segment : filter
    Workspace ||--o{ Campaign : kampanye
    Campaign ||--|{ Edition : versi
    Segment ||--o{ Edition : aturan
    Member o|--o{ Edition : peninjau
    Edition ||--o{ Recipient : daftar
    Contact ||--o{ Recipient : penerima
    Deal ||--o{ Recipient : konteks
    Edition o|--o{ Job : persetujuan
    Job ||--o| Mail : keluaran
```

Setiap catatan operasional terikat ruang. Diagram menonjolkan relasi bisnis. Jam virtual ada di Workspace.now dan urutan peristiwa memakai revisi ruang. Nilai waktu disimpan dalam UTC dan ditampilkan dalam WIB. Masa berlaku sesi memakai jam sistem. Cookie HttpOnly memuat ID sesi acak. Identitas demo dipilih dari daftar tetap. Undangan tersimpan sebagai anggota lokal tanpa akses sesi.

Lead menyimpan permintaan asli beserta UTM dan kunci kirim unik per ruang. Contact menyimpan sumber awalnya sendiri. Identitas formulir dipakai ulang bila hanya ada satu kecocokan nama, email dan nomor ternormalisasi. Nomor bersama saja tidak cukup. Chat ditautkan melalui konfirmasi agen. Linimasa merekam formulir, perubahan, catatan, bukti dan keputusan.

## Alur otomasi

```mermaid
flowchart TD
    A[Penawaran ditandai dikirim] --> B[Simpan waktu dan urutan]
    B --> C[Jadwalkan dua hari kerja di jam WIB yang sama]
    C --> D{Peristiwa berikutnya}
    D -->|Peluang ditutup| E[Batalkan pekerjaan peluang ini]
    D -->|Balasan baru| F[Hentikan dan buat satu tugas baca]
    D -->|Janji| G[Tahan permanen dan jadwalkan kontak manusia]
    D -->|Izin dicabut| H[Batalkan promosi email]
    D -->|Persetujuan| I[Tautkan versi dan daftar tanpa mengubah tenggat]
    I --> D
    D -->|Jatuh tempo| J[Baca ulang di transaksi SQLite]
    J --> K{Masih aktif, tanpa balasan dan janji?}
    K -->|Tidak| L[Hentikan sesuai alasan]
    K -->|Ya| M{Izin, alamat dan kontak valid?}
    M -->|Tidak| N[Blokir dengan alasan]
    M -->|Ya| O{Versi, konteks, segmen dan pesan masih sesuai?}
    O -->|Tidak| N
    O -->|Ya| P[Tulis satu email simulasi dan linimasa]
```

## Peta kode

- `prisma/schema.prisma`, `prisma/migrations/001_init/migration.sql`, `scripts/migrate.ts` dan `server/seed.ts` serta `server/history.ts` mengatur penyimpanan. Migrasi awal memakai transaksi SQLite dari Node. Prisma Client menjalankan operasi aplikasi. Reset memeriksa identitas basis data dan ruang sebelum mengganti data contoh.
- `app/api/route.ts`, `server/service.ts`, `server/state.ts` dan `server/db.ts` menangani validasi, sesi, pemeriksaan akses dan transaksi. Konflik revisi antar-tab menghasilkan pesan muat ulang. Satu koneksi per proses menyerialkan operasi lokal. Kunci unik dan pembaruan bersyarat melindungi klaim, konversi, tugas dan keluaran.
- `server/contacts.ts`, `server/chat.ts`, `lib/analysis.ts` dan `server/sales.ts` menangani formulir, identitas, percakapan, tinjauan fakta, peluang dan agenda.
- `server/campaign.ts`, `lib/segment.ts`, `server/reply.ts` dan `server/automation.ts` menangani persetujuan dan pemeriksaan ulang. Saat ada beberapa peluang, pilihan mendahulukan peluang layak dengan waktu mulai tahap paling baru lalu ID terkecil. Versi pesan dan daftar penerima dibekukan ketika diajukan. Perubahan setelahnya memerlukan versi baru.
- `lib/report.ts` dan `lib/performance.ts` menghitung indikator dan rincian dari data yang dibatasi server sesuai peran. Filter periode memakai tanggal permintaan untuk prospek, tanggal tutup untuk hasil, dan tanggal keputusan untuk email. Jumlah aktif menunjukkan keadaan saat ini. Satu ID peluang dihitung satu kali. Nilai tanpa hasil tertutup ditampilkan sebagai tanda pisah untuk tingkat kemenangan.
- `app/page.tsx`, `ui/` dan `app/demo/permintaan/page.tsx` memuat antarmuka. Navigasi internal memakai fragmen URL. Hanya langkah panduan berada di sessionStorage. Data bisnis berasal dari SQLite.


## Hasil verifikasi lokal pada 25 Desember 2026

| Pemeriksaan | Hasil |
|---|---|
| Setup awal dan pengulangan | Dua ruang, 212 kontak dan 77 peluang pada kedua eksekusi. Studio Akar memuat 211 kontak. |
| Instalasi terpisah | `npm ci --offline --ignore-scripts` dengan cache npm dan lockfile yang sama. Mesin Prisma diunduh saat setup, lalu setup berulang dan reset berhasil pada salinan terpisah. |
| Lint dan TypeScript strict | `npm run lint` dan `npm run typecheck` selesai dengan kode keluar 0. |
| Vitest | 24 uji lulus dalam `tests/core.test.ts`. Tabel di atas mencantumkan satu uji per fitur. |
| Build dan penyajian lokal | Build Next.js 16.2.9 berhasil. Route utama, formulir, ikon dan API tersedia. Server dev di loopback mengembalikan HTTP 200. |
| Playwright | 8 uji lulus dalam `e2e/demo.spec.ts` dengan Edge mode headless. Basis data browser direset sebelum setiap skenario. |
| Audit antarmuka | Pemeriksaan axe-core atas sembilan bagian utama pada identitas Sales desktop tidak melaporkan pelanggaran. Pemeriksaan tiga lebar layar, fokus Tab, Escape dan pengurangan gerak dijalankan. |
| Eksekusi tanpa layanan pengiriman | Permintaan halaman dalam pengujian browser dibatasi ke loopback. Pemeriksaan Ringkasan pada build lokal mencatat nol permintaan eksternal dan nol galat JavaScript. |

Hasil pembanding yang diperiksa langsung adalah nol email sesudah balasan Rani, satu email untuk skenario diam walaupun proses diulang dan nol saat izin dicabut. Tugas membaca balasan hanya satu. Kontrak Rani senilai Rp12 juta dapat dibuka dari hasil `web-desember` dengan anggaran Rp15 juta tetap tersimpan. Uji browser juga menguji pencarian dengan Ctrl+K, rincian per hari dan sumber, serta pemindahan kartu melalui seret dan tombol tanpa membuat jadwal. Uji integrasi juga memeriksa tujuh penerima yang disetujui menjadi lima sesudah satu balasan dan satu pencabutan izin.

Bukti tampilan ada di [ponsel](qa/390.png), [tablet](qa/768.png), [desktop](qa/1440.png), [panel profil pada ponsel](qa/profil-chat.png), [kotak masuk](qa/inbox.png), [papan](qa/board.png), [formulir](qa/formulir.png), [persetujuan](qa/persetujuan.png) dan [status pemuatan](qa/memuat.png). [Catatan pemeriksaan](qa/evidence.json) lulus pemeriksaan kelengkapan. Tampilan dibandingkan secara visual dengan HTML acuan. Perbandingan otomatis per piksel dan pemeriksaan manual menggunakan pembaca layar belum dilakukan. Pengujian dilakukan pada Edge dengan ukuran layar yang diemulasikan.

Uji tambahan memeriksa grafik harian dan total pada data Nara. Pada awal demo, tujuh hari terakhir mencakup 128 permintaan dan 16 kemenangan senilai Rp186 juta. Sebanyak 25 peluang ditutup sehingga tingkat kemenangan 64%. Ada 36 peluang aktif saat ini. Kisaran 15 hari menyertakan riwayat lebih panjang. Jumlah dan tren dihitung kembali setiap kali data, waktu atau peran berubah.

Node menampilkan peringatan eksperimental untuk modul SQLite yang menjalankan migrasi. Build juga memperingatkan bahwa data Browserslist perlu diperbarui. Keduanya tidak menghentikan pemeriksaan.
