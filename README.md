# 🕋 Planner Umrah Mandiri

Planner web untuk umrah mandiri: checklist persiapan, barang bawaan, dan panduan manasik yang **disesuaikan otomatis dengan rombongan** (jumlah orang, anak & usianya, lansia, rute).

🌐 **Buka web:** https://alihudzaifi.github.io/UmrohMandiri/

**By AliZulfa** · Instagram [@ali_hudzaifi](https://www.instagram.com/ali_hudzaifi/) · [@zulfadinillah](https://www.instagram.com/zulfadinillah/)

## Fitur

- **Wizard awal**: tanggal berangkat, lama perjalanan, rute (Jeddah / Madinah dulu), jumlah jamaah pria & wanita (+ tanda lansia), dan anak beserta usianya.
- **Beranda**: hitung mundur keberangkatan, progres persiapan & barang, tugas berikutnya, tips khusus rombongan.
- **Persiapan**: checklist per tahap (H-120 s.d. H-1) dengan tanggal target. Paspor, vaksin, dan visa dibuat untuk tiap anggota.
- **Barang**: daftar bawaan dengan jumlah otomatis (kain ihram, mukena, popok bayi, dll).
- **Manasik**: langkah ihram → tahallul, bacaan (Arab, latin, arti), penghitung tawaf & sa'i, larangan ihram.
- **Budget (v2)**: rencana & realisasi per pos, input Rupiah atau Riyal, kurs bisa diubah, konversi cepat IDR ⇄ SAR, total per orang.
- **Perjalanan (v2)**: itinerary harian otomatis sesuai rute & lama perjalanan (bisa diedit + catatan), info transport & jarak, daftar ziarah Makkah/Madinah (Google Maps, ramah anak/lansia, tambah ke itinerary), dan kontak darurat.
- **PWA offline (v3)**: bisa dipasang di HP (Android & iPhone) dan dibuka tanpa internet — doa, penghitung tawaf/sa'i, dan semua data tetap tersedia. Ada notifikasi saat versi baru terbit.
- **Rekomendasi AliZulfa**: kontak pengurusan visa dan transport lokal (diatur di `REKOMENDASI` dalam `js/data.js`).
- Data tersimpan di browser (`localStorage`), bisa **ekspor/impor JSON**.

## Struktur

```
index.html      ← halaman utama
css/style.css   ← tampilan
js/data.js      ← SEMUA konten (tugas, barang, doa, manasik) — edit di sini
js/app.js       ← logika aplikasi & wizard
```

## Menjalankan

Cukup buka `index.html` di browser. Tanpa build, tanpa install.

## Publish ke GitHub Pages

1. Buat repository baru di GitHub, misalnya `planner-umrah`.
2. Upload semua file (atau via git):
   ```bash
   git init
   git add .
   git commit -m "Planner Umrah v1"
   git branch -M main
   git remote add origin https://github.com/USERNAME/planner-umrah.git
   git push -u origin main
   ```
3. Di repo: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`** → Save.
4. Tunggu ±1 menit, web tersedia di `https://USERNAME.github.io/planner-umrah/`.

## Memperbarui web (penting untuk PWA)

Setiap kali mengubah file, **naikkan `VERSION` di `sw.js`** (misal `v3.0.0` → `v3.0.1`). Tambahkan file baru ke daftar `APP_FILES` di `sw.js` agar ikut tersedia offline. Pengguna akan melihat tombol "Muat ulang" untuk mengambil versi terbaru.

## Catatan

- Regulasi (visa, Nusuk, vaksin) dapat berubah — selalu cek sumber resmi.
- Teks doa sebaiknya diverifikasi oleh ustadz / buku manasik resmi sebelum dipublikasikan.
