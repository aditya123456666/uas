# BaturGarden — E-commerce Buah Segar + AI (Final)

Laravel 11 + Sanctum + MySQL (`backend/`) dan React + TypeScript + Vite + Tailwind + Zustand (`frontend/`).

## Menjalankan (Laragon / Windows)
### Backend
1. Start Laragon (Apache/Nginx + MySQL), buat database kosong `baturgarden`.
2. Terminal di folder `backend`:
```bash
composer install
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve
```
API aktif di http://localhost:8000/api (cek: /api/health). `APP_KEY` sudah terisi; ganti dengan `php artisan key:generate` bila perlu.
Jika memakai domain Laragon (mis. http://baturgarden.test), ubah `APP_URL` di `.env` dan `VITE_API_URL`/`VITE_STORAGE_URL` di frontend.

### Frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## Akun demo (password: `password123`)
- Admin: admin@baturgarden.test
- Pembeli: kadek@example.com, sari@example.com

## AI
Isi `backend/.env`: `AI_PROVIDER=openai|gemini|anthropic`, `AI_API_KEY=...`, `AI_MODEL=...`.
Tanpa API key, aplikasi memakai Smart Fallback berbasis database sehingga semua fitur AI tetap berjalan.

## Dokumentasi API
`backend/docs/BaturGarden.postman_collection.json` dan `backend/docs/openapi.yaml`.

## Perbaikan pada versi final
- `npm run build` gagal karena opsi `baseUrl` di tsconfig sudah deprecated → dihapus (type-check dan build lulus).
- Dashboard pembeli kini auto-refresh status pesanan tiap 15 detik (sinkron dengan perubahan admin).
- URL gambar produk tidak lagi rusak bila `APP_URL` backend berbeda dari domain yang dipakai.
- Rincian invoice memakai harga saat transaksi, bukan harga produk terbaru.
- Nomor invoice lebih unik (tanggal + kode acak).
- SEO dinamis ditambah canonical dan og:image.
- `APP_KEY` terisi, CORS membaca `FRONTEND_URL`, provider AI Anthropic ditambahkan.

## Update: dari toko jeruk menjadi toko semua buah
- Katalog kini mencakup 6 kategori dan 27 produk: Apel & Pir, Pisang, Buah Tropis, Jeruk & Citrus, Anggur & Beri, serta Buah Premium & Hampers (`BaturGardenSeeder.php`).
- AI diubah dari "Citrus Sommelier" menjadi "Fruit Sommelier": prompt AI, Smart Fallback (penyimpanan, olahan, nutrisi, jus, hampers), dan generator deskripsi admin kini berlaku untuk semua buah.
- Semua teks tampilan (beranda, katalog, keranjang, checkout, dashboard, admin, footer, SEO) tidak lagi khusus jeruk. Ikon logo memakai apel, dan emoji produk otomatis menyesuaikan nama buah (`frontend/src/utils/fruitEmoji.ts`) saat produk belum punya foto.
- Nama toko BaturGarden dan tema warna oranye tetap dipertahankan.
- Agar data baru muncul, jalankan ulang: `php artisan migrate:fresh --seed`.
