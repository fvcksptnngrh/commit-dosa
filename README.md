# Commit Dosa

Rapor setahun GitHub dalam bentuk slide ala story, lengkap dengan roast. Dibuat dengan Nuxt.

## Menjalankan

```bash
npm install
cp .env.example .env   # isi NUXT_GITHUB_TOKEN
npm run dev
```

Tanpa token, tombol **Lihat demo** tetap bisa dipakai.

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
- Roast masih dari template (`shared/roasts.js`), belum pakai AI.
