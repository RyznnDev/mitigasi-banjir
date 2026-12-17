# Mitigasi Banjir Berbasis IoT (Tipping Bucket Rain Gauge)

Proyek ini membangun sistem pemantauan curah hujan untuk mitigasi banjir menggunakan sensor **tipping bucket rain gauge**. Fokus utama: menghitung intensitas curah hujan (**mm/jam**) secara berkala, menyimpan data time-series, dan menampilkannya pada dashboard web kustom.

## Tujuan
- Mengambil pulsa tip dari sensor hujan (reed switch) secara andal.
- Mengonversi jumlah tip menjadi curah hujan (mm) dan intensitas (mm/jam).
- Menyediakan API ingest + penyimpanan data untuk monitoring historis.
- Menampilkan status kondisi (Aman/Waspada/Siaga/Awas) di dashboard web.

## Struktur Folder
```text
.
├── backend/    # API ingest + query data, kalkulasi mm/jam, koneksi DB
├── docs/       # Kalibrasi, wiring/pinout, ambang batas status
├── firmware/   # Kode perangkat (ESP32/Arduino) pembaca tipping bucket
├── frontend/   # Dashboard web kustom
├── .gitignore
└── README.md
```

## Arsitektur Target
1. **Firmware (edge device)**
   - Membaca pulsa tip (interrupt/debounce).
   - Menghitung `rain_mm` per interval dan/atau akumulasi tip.
   - Mengirim payload JSON ke backend secara periodik.
2. **Backend API**
   - Endpoint ingest telemetry curah hujan.
   - Validasi payload + kalkulasi intensitas `mm/jam`.
   - Simpan ke database (PostgreSQL/TimescaleDB).
3. **Database**
   - Tabel time-series untuk event/interval curah hujan.
   - Query ringkasan (per 1m/5m/1h/hari).
4. **Frontend Web**
   - Dashboard realtime/historis, grafik intensitas, status risiko.
5. **Deployment**
   - Lokal: Docker/Podman (backend + db + frontend).
   - Produksi: VPS/server 24/7 (reverse proxy + TLS + monitoring).

## Format Data (Kontrak Awal)
Payload ingest (contoh):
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
- `timestamp` wajib ISO 8601 (UTC disarankan).
- `rain_mm` bisa dihitung di firmware (`tip_count * mm_per_tip`) atau di backend (jika `mm_per_tip` diketahui).
- Backend menyimpan nilai mentah dan nilai turunan `rainfall_intensity_mm_per_hour`.

## Konfigurasi (gunakan Environment Variable)
Jangan hardcode kredensial/URL. Gunakan `.env` (tidak di-commit) atau env container.

Contoh variabel yang direncanakan:
- `DATABASE_URL` / `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `API_PORT`
- `INGEST_API_KEY` (opsional, untuk autentikasi device)
- `RAIN_MM_PER_TIP_DEFAULT` (default kalibrasi, bisa di-override per device)
- `FRONTEND_API_BASE_URL`

Lihat `.env.example` di masing-masing komponen saat kerangka dibuat.

## Menjalankan Secara Lokal (Rencana)
Detail command akan dilengkapi saat kerangka backend/frontend siap.
1. Siapkan database PostgreSQL/TimescaleDB (Docker/Podman).
2. Salin `.env.example` menjadi `.env` lalu isi nilai lokal.
3. Jalankan backend API.
4. Jalankan frontend dashboard.
5. Uji endpoint ingest dengan payload contoh.

## Dokumen Teknis
- [Kalibrasi mm/tip](docs/kalibrasi-mm-per-tip.md)
- [Pinout & wiring sensor hujan](docs/pinout-wiring-sensor-hujan.md)
- [Ambang batas status curah hujan/banjir](docs/ambang-batas-status.md)

## Status Pengerjaan
- [x] Struktur folder awal
- [ ] Dokumen teknis awal (`docs/`)
- [ ] Kerangka firmware pembaca tipping bucket
- [ ] Kerangka backend ingest + kalkulasi mm/jam
- [ ] Kerangka frontend dashboard
- [ ] Docker/Podman compose untuk lokal

## Catatan Keamanan
- Jangan commit `.env`, kredensial DB, token API, atau sertifikat privat.
- Gunakan API key/device token untuk endpoint ingest saat deployment.
- Validasi input payload dan batasi laju request (rate limit) di backend.
