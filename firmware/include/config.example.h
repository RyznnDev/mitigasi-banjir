#pragma once

// Salin file ini menjadi config.h lalu sesuaikan nilai aktual.
// Jangan commit config.h jika berisi kredensial/jaringan sensitif.

// WiFi
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// Backend ingest API
#define API_BASE_URL "http://192.168.1.100:3000" // GANTI ke alamat backend
#define API_INGEST_PATH "/api/v1/rainfall/ingest"
#define DEVICE_ID "rain-node-01"
#define DEVICE_API_KEY "CHANGE_ME_DEVICE_API_KEY" // opsional, jika backend mengaktifkan auth

// Sensor tipping bucket (sesuaikan dengan wiring aktual)
#define RAIN_TIP_PIN 27
#define RAIN_TIP_ACTIVE_LOW 1
#define RAIN_DEBOUNCE_MS 50

// Kalibrasi (WAJIB disesuaikan dari docs/kalibrasi-mm-per-tip.md)
#define RAIN_MM_PER_TIP 0.25f

// Interval kirim data (detik)
#define REPORT_INTERVAL_SEC 60
