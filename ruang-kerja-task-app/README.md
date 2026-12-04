# Ruang Kerja Task

Task board ala Notion (board, tabel, kalender, tim, timer per tahap) yang berjalan di Cloudflare. Data disimpan di Google Sheets milikmu sendiri, login lewat Cloudflare Access.

```
Browser ──> Cloudflare Worker (src/worker.js) ──> Google Apps Script ──> Google Sheets
              │  file statis di public/
              └─ login: Cloudflare Access (email)
```

- `public/index.html`, `public/styles.css`, `public/app.js`: aplikasinya.
- `public/backend.js`: penyambung browser ke `/api/*`.
- `src/worker.js`: API, pengecekan login, aturan izin.
- `apps-script/Code.gs`: menulis dan membaca Google Sheets.

## 1. Siapkan Google Sheets

1. Buat Google Sheet baru, misalnya "Ruang Kerja Task Data".
2. Menu **Extensions → Apps Script**. Hapus isinya, lalu tempel seluruh isi `apps-script/Code.gs`.
3. Pilih fungsi `setup` di toolbar, klik **Run**, lalu izinkan aksesnya. Fungsi ini membuat semua tab dan membuat kunci rahasia acak.
4. Buka **Project Settings → Script Properties**, salin nilai `SECRET`.
5. Klik **Deploy → New deployment → Web app**. Isi *Execute as*: **Me**, *Who has access*: **Anyone**. Salin URL yang berakhiran `/exec`.

URL itu bisa dipanggil siapa saja, tapi setiap permintaan ditolak kalau tidak membawa `SECRET`. Jangan bagikan keduanya.

## 2. Deploy ke Cloudflare dari GitHub

1. Cloudflare dashboard → **Workers & Pages → Create → Import a repository**, pilih repo ini.
2. Build command dikosongkan. Deploy command: `npx wrangler deploy`.
3. Setelah jadi, buka **Settings → Variables and Secrets** dan isi:

| Nama | Jenis | Isi |
|---|---|---|
| `APPS_SCRIPT_URL` | Text | URL `/exec` dari langkah 1 |
| `APPS_SCRIPT_SECRET` | Secret | nilai `SECRET` dari langkah 1 |
| `OWNER_EMAIL` | Text | emailmu (pemilik, otomatis admin) |
| `EDITOR_EMAILS` | Text | email admin lain, pisahkan koma (opsional) |

`wrangler.jsonc` memakai `keep_vars`, jadi isian ini tidak terhapus saat deploy ulang.

## 3. Pasang login (Cloudflare Access)

1. Di Worker: **Settings → Domains & Routes**, aktifkan **Cloudflare Access** untuk domain `workers.dev` (atau domain sendiri).
2. **Zero Trust → Access → Applications**, buka aplikasi itu, lalu di **Policies** tambahkan email rekan yang boleh masuk.
3. Salin **Application Audience (AUD) tag** aplikasi itu, dan **team domain** (bentuknya `namatim.cloudflareaccess.com`, ada di Zero Trust → Settings).
4. Tambahkan dua variabel lagi di Worker:

| Nama | Isi |
|---|---|
| `ACCESS_TEAM_DOMAIN` | `namatim.cloudflareaccess.com` |
| `ACCESS_AUD` | AUD tag |

Tanpa dua variabel ini API menjawab 401, jadi data tidak pernah terbuka tanpa login. Worker memverifikasi token Access, bukan hanya membaca header email.

## Cara kerja tim

- Pemilik (`OWNER_EMAIL`) otomatis menjadi anggota dan admin.
- Orang lain yang lolos Access melihat layar "Gabung ke tim", mengisi nama dan tim, lalu admin menerimanya di halaman **Tim & anggota**.
- Admin = pemilik dan email di `EDITOR_EMAILS`. Hanya mereka yang bisa mengubah anggota, kolom board, dan daftar tim.

## Jalan lokal

Buat `.dev.vars`:

```
APPS_SCRIPT_URL=...
APPS_SCRIPT_SECRET=...
OWNER_EMAIL=kamu@contoh.com
DEV_EMAIL=kamu@contoh.com
```

Lalu `npm install && npm run dev`. `DEV_EMAIL` hanya dipakai kalau host-nya `localhost`.

## Batasan yang perlu diketahui

- Perubahan dari orang lain muncul dalam sekitar 4 detik (polling), bukan seketika.
- Apps Script punya kuota harian. Untuk tim kecil aman. Kalau tim membesar, pindah ke Cloudflare D1.
- Setiap tulisan menulis ulang tab yang berubah. Nyaman sampai beberapa ribu task.
- Notifikasi hanya tampil di dalam halaman, belum ke HP.
- Tombol "Share" bawaan Claude diganti dengan Cloudflare Access.
