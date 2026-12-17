# Firmware (Kerangka Awal)

Kerangka ini untuk node pembaca **tipping bucket rain gauge** (target awal ESP32 + PlatformIO/Arduino framework).

## Yang sudah ada
- `platformio.ini` template env ESP32
- `include/config.example.h` untuk pin, WiFi, API, dan kalibrasi
- `src/main.cpp` contoh:
  - interrupt + debounce tip
  - hitung `rain_mm` dan `mm/jam`
  - cetak payload JSON ke Serial (HTTP POST masih TODO)

## Langkah pakai cepat
1. Salin `include/config.example.h` menjadi `include/config.h`.
2. Isi pin, WiFi, URL API, `DEVICE_ID`, dan `RAIN_MM_PER_TIP` hasil kalibrasi.
3. Build/upload via PlatformIO.
4. Pantau Serial Monitor untuk melihat payload.

## TODO penting sebelum lapangan
- Implementasi WiFi reconnect + HTTP POST ke backend
- Timestamp nyata (NTP/RTC) bukan placeholder
- Buffer data saat offline (opsional)
- Strategi daya (deep sleep) jika pakai baterai
- Proteksi/debounce tambahan sesuai noise lapangan
