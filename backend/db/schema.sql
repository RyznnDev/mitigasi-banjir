-- Skema awal (PostgreSQL / TimescaleDB)
-- Jalankan manual saat DB sudah siap. Belum di-wire ke aplikasi skeleton.

CREATE TABLE IF NOT EXISTS rainfall_readings (
  id BIGSERIAL PRIMARY KEY,
  device_id TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL,
  tip_count INTEGER NOT NULL CHECK (tip_count >= 0),
  rain_mm NUMERIC(10, 3) NOT NULL CHECK (rain_mm >= 0),
  interval_sec INTEGER NOT NULL CHECK (interval_sec > 0),
  mm_per_tip NUMERIC(10, 4) NOT NULL CHECK (mm_per_tip > 0),
  rainfall_intensity_mm_per_hour NUMERIC(10, 3) NOT NULL CHECK (rainfall_intensity_mm_per_hour >= 0),
  raw_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rainfall_readings_device_time
  ON rainfall_readings (device_id, recorded_at DESC);

-- Jika memakai TimescaleDB, aktifkan extension dan hypertable:
-- CREATE EXTENSION IF NOT EXISTS timescaledb;
-- SELECT create_hypertable('rainfall_readings', 'recorded_at', if_not_exists => TRUE);
