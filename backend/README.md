# Backend (Kerangka Awal)

API sederhana (Node.js + Express) untuk ingest data curah hujan dari node tipping bucket.

## Endpoint awal
- `GET /health` - health check
- `GET /api/v1/rainfall/config` - lihat threshold & config aktif (tanpa secret)
- `POST /api/v1/rainfall/ingest` - terima payload sensor
- `GET /api/v1/rainfall/latest?device_id=...` - data terbaru
- `GET /api/v1/rainfall/readings?device_id=...&limit=100` - riwayat (in-memory)

## Format payload ingest
```json
{
  "device_id": "rain-node-01",
  "timestamp": "2026-12-16T14:00:00Z",
  "tip_count": 4,
  "rain_mm": 1.0,
  "interval_sec": 60,
  "mm_per_tip": 0.25
}
```

Catatan:
- `rain_mm` opsional; jika kosong backend hitung dari `tip_count * mm_per_tip`.
- Backend menghitung `rainfall_intensity_mm_per_hour` dan `status`.
- Auth ingest opsional via header `X-API-Key` bila `INGEST_API_KEY` diisi.

## Menjalankan lokal
1. `cd backend`
2. `cp .env.example .env` (lalu sesuaikan)
3. `npm install`
4. `npm run dev`

## Status saat ini
- Penyimpanan masih **in-memory** (untuk kerangka awal).
- Skema DB awal ada di `db/schema.sql` (PostgreSQL/TimescaleDB), belum dihubungkan ke server.

## TODO berikutnya
- Koneksi DB (PostgreSQL/TimescaleDB) + repository/query
- Validasi schema lebih ketat (mis. zod/joi)
- Rate limit & logging terstruktur
- Endpoint agregasi (5m/1h/hari) untuk dashboard
