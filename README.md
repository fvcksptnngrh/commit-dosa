# Commit Dosa

Rapor setahun GitHub ala rapor sekolah: nilai, catatan wali kelas, dan stempel naik atau tinggal kelas. Dibuat dengan Nuxt. Arah desainnya ada di `DESIGN.md`, rumus nilainya di `shared/grades.js`.

## Menjalankan

```bash
npm install
cp .env.example .env   # isi NUXT_GITHUB_TOKEN
npm run dev
```

Tanpa token, tombol **Lihat contoh rapor** tetap bisa dipakai.

**Token:** buat fine-grained personal access token dengan akses *Public repositories* (read-only) saja.
Kalau GitHub menolak query-nya, pakai classic token dengan scope `read:user` saja.
Jangan pakai token yang bisa membaca repo privat, dan jangan commit file `.env`.

## Test

```bash
npm test
```

## Batasan v1

- Pesan commit dan jam ngoding diambil dari maksimal 200 commit publik terbaru tahun berjalan.
- Bahasa dihitung dari jumlah repo publik milik sendiri (bukan fork) yang di-push tahun ini.
- Total kontribusi mengikuti profil GitHub, termasuk angka kontribusi privat kalau pemiliknya menampilkannya.
- Cache 1 jam. Rate limit 10 permintaan/menit per IP, disimpan di memori per instance.
- Sepanjang Januari yang direkap masih tahun sebelumnya.

## Deploy

Di belakang proxy atau CDN, isi `NUXT_CLIENT_IP_HEADER` dengan header IP asli milik platformnya
(`cf-connecting-ip` di Cloudflare, `x-real-ip` di Vercel). Tanpa itu semua pengunjung bisa terhitung
sebagai satu IP. Jangan isi kalau server diakses langsung, karena header-nya bisa dipalsukan.
- Catatan wali kelas masih dari template (`shared/roasts.js`), belum pakai AI.
