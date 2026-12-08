# Kebun Ide yang Mati

Kebun ide komunitas. Setiap ide ditanam dengan umur terbatas dan menyusut terus, bahkan saat
tidak ada yang membuka aplikasi. Kalau tidak ada orang lain yang menyiramnya, ide itu mati dan
menjadi **kompos** yang bisa dipakai siapa pun untuk menanam ide baru dengan umur lebih panjang.

Bukan papan ide dan bukan tempat menyimpan gagasan: tempat menguji apakah ada orang yang mau
bangun untuk merawatnya.

## Aturan kebun

| Hal | Nilai |
| --- | --- |
| Umur awal setiap ide | 30 jam |
| Tambahan umur per siraman | +6 jam (tidak bisa melebihi umur total) |
| Batas menyiram | satu orang, satu kali, per ide |
| Kompos dari ide yang mati | 1 + satu untuk setiap 2 penyiram (maksimal 5) |
| Biaya menyuburkan ide baru | 2 kompos → +14 jam umur |

Kompos masuk ke kebun bersama, bukan ke kantong penanamnya.

## Isi repo

| Folder | Isi |
| --- | --- |
| `server/` | API Express + SQLite (better-sqlite3): akun, ide, siraman, catatan, kompos |
| `web/` | Antarmuka React + Vite di port 3000, mem-proxy `/api` ke layanan api |

## Menjalankan

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

- Antarmuka: http://localhost:3000
- API hanya dijangkau lewat proxy `/api` (port 4000 di dalam jaringan compose)

Database SQLite disimpan di volume `kebun_data`, jadi data bertahan saat container dibuat ulang.
Isi kebun contoh dibuat otomatis saat database masih kosong.

Akun contoh: `demo@kebun.id` / `kebun123` (semua akun contoh memakai kata sandi yang sama).

## Alur utama

1. Daftar atau masuk.
2. Tanam ide — umurnya mulai berjalan saat itu juga.
3. Siram ide orang lain (sekali per ide) untuk menambah 6 jam.
4. Ide yang habis umurnya pindah ke `/kuburan` dan meninggalkan kompos.
5. Pakai kompos bersama untuk menanam ide berikutnya dengan umur lebih panjang.
