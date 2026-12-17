# Frontend (Kerangka Awal)

Dashboard web statis (HTML/CSS/JS) untuk menampilkan data curah hujan dari backend.

## Yang sudah ada
- Halaman dashboard sederhana (`public/index.html`)
- Fetch data dari backend:
  - `GET /api/v1/rainfall/latest`
  - `GET /api/v1/rainfall/readings?limit=20`
- Server dev kecil (`src/dev-server.js`) untuk serve file statis + injeksi `config.js`

## Menjalankan lokal
1. `cd frontend`
2. `cp .env.example .env` (opsional, jika ingin ubah URL/port)
3. `npm run dev`
4. Buka `http://localhost:5173`

Pastikan backend sudah jalan di `FRONTEND_API_BASE_URL`.

## Konfigurasi
- `FRONTEND_API_BASE_URL` (default `http://localhost:3000`)
- `FRONTEND_PORT` (default `5173`)

## TODO berikutnya
- Grafik tren intensitas (Chart.js/ECharts)
- Filter device & rentang waktu
- Tampilan agregasi 5 menit / 1 jam / harian
- Indikator kesehatan koneksi device (last seen)
- Build/deploy production (Nginx/container)
