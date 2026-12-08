# Catatan untuk agen

Aplikasi "Kebun Ide yang Mati": ide punya umur yang menyusut, disiram bersama, lalu mati menjadi
kompos.

## Bentuk repo

- `server/` — Express + better-sqlite3, semua rute di bawah `/api`. Sesi memakai cookie
  `kebun_session` (httpOnly, sameSite=lax) dengan token acak di tabel `sessions`.
- `web/` — React + Vite dev server di port 3000, mem-proxy `/api` ke `http://api:4000`.
- Keduanya memakai image `node:22` dengan source di-bind-mount; `npm install` berjalan saat
  container start dan dependensinya disimpan di named volume `api_node_modules` /
  `web_node_modules`.

## Hal yang tidak terlihat dari manifest

- **Umur ide bukan timer.** `life_remaining_hours` menyusut secara lazy: `settleIdeas()`
  dijalankan di awal setiap permintaan `/api` dan sekali per menit. Ide yang melewati nol
  langsung ditandai `dead` dan mendapat `compost_yield`. Jangan menambah job terjadwal terpisah.
- **Kompos bukan tabel.** Kompos bersama = `SUM(compost_yield)` ide mati dikurangi
  `SUM(compost_used)` semua ide. Menanam dengan kompos menulis `compost_used = 2` pada ide baru.
- **Siraman unik** dijaga `UNIQUE (idea_id, user_id)`; `water_count` pada ide adalah cache dari
  jumlah baris itu. Menyiram ditolak kalau ide masih penuh (air tidak bisa melebihi umur total).
- Database ada di `/data/kebun.db` (volume `kebun_data`). Menghapus volume mengulang kebun dari
  data contoh. Seed hanya berjalan saat tabel `users` kosong.
- Klien menghitung sisa umur sendiri per detik dari `lifeRemainingHours` (lihat
  `web/src/hooks/useLiveLife.js`), jadi angka di layar tetap turun di antara dua pengambilan data.

## Cara memverifikasi

```bash
curl -s localhost:3000/api/garden | head -c 200
curl -s -c /tmp/c.txt -X POST localhost:3000/api/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"demo@kebun.id","password":"kebun123"}'
curl -s -b /tmp/c.txt "localhost:3000/api/ideas?sort=urgent"
```

Alur peramban yang perlu dicoba: masuk dengan akun contoh → siram ide orang lain dari kartu →
tanam ide dengan kompos → buka `/kuburan` dan `/cara-kerja`.
