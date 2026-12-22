# Istana Frozen Food & AA Dimsum

Aplikasi web pemesanan online (ambil di toko), kasir (POS), manajemen stok, dan pemantauan penjualan untuk **Istana Frozen Food & AA Dimsum**.

## Struktur Folder (E.13)

- `docs/` — Dokumen spesifikasi (`PROJECT_TOKO_DIMSUM.docx`) dan ekspor desain UI (`docs/design/`).
- `backend/` — REST API menggunakan Express.js, Prisma ORM, dan PostgreSQL.
- `frontend/` — Aplikasi SPA React 18 (Vite + Tailwind CSS) untuk area Pelanggan, Staff Kasir, dan Admin.

## Cara Menjalankan (Pengembangan)

### 1. Backend
```bash
cd backend
cp .env.example .env
# Sesuaikan DATABASE_URL dan variabel lain di .env
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Variabel Lingkungan

### `backend/.env`
- `DATABASE_URL` — Alamat koneksi PostgreSQL
- `JWT_SECRET` — Secret untuk token JWT
- `JWT_EXPIRES_IN` — Masa berlaku token (8–12 jam, contoh `10h`)
- `APP_URL` — URL frontend untuk tautan status pesanan
- `CORS_ORIGIN` — Origin yang diizinkan untuk CORS
- `UPLOAD_DIR` — Direktori penyimpanan foto produk dan QRIS (`uploads`)
- `TZ` — Zona waktu server (`Asia/Jakarta`)

### `frontend/.env`
- `VITE_API_URL` — URL API backend (kosongkan jika memakai proxy Vite `/api`)

## Perintah Penting

- Backend dev: `npm run dev` (di `backend/`)
- Backend test: `npm test` (di `backend/`)
- Prisma Studio: `npx prisma studio` (di `backend/`)
- Frontend dev: `npm run dev` (di `frontend/`)
- Frontend build: `npm run build` (di `frontend/`)
