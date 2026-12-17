# Pinout & Wiring Sensor Hujan (Tipping Bucket)

Dokumen ini adalah template awal wiring untuk sensor tipping bucket berbasis **reed switch** ke mikrokontroler (contoh: ESP32). Sesuaikan dengan board dan sensor aktual.

## Prinsip Kerja Sinyal
- Tipping bucket umumnya memakai reed switch mekanis (kontak kering).
- Setiap tip menutup/membuka kontak sesaat -> terbaca sebagai pulsa.
- Karena kontak mekanis, perlu **debounce** (hardware dan/atau software).

## Rekomendasi Koneksi (ESP32)
> Placeholder pin: ganti sesuai board Anda.

| Sensor Tipping Bucket | ESP32 | Keterangan |
|---|---|---|
| Terminal 1 (reed switch) | `GPIO_RAIN_TIP` (contoh: `GPIO27`) | Input pulsa tip |
| Terminal 2 (reed switch) | `GND` | Referensi ground |

Konfigurasi input yang disarankan:
- `INPUT_PULLUP` (internal pull-up) **atau** pull-up eksternal 10k.
- Jika memakai pull-up: input idle `HIGH`, saat tip menjadi `LOW` (aktif-low).

## Contoh Konfigurasi Pin (Placeholder)
Buat/isi di firmware (env/config header), jangan hardcode tersebar:
```cpp
// firmware/include/config.example.h
#define RAIN_TIP_PIN 27          // GANTI sesuai board
#define RAIN_TIP_ACTIVE_LOW 1    // 1 jika memakai pull-up
#define RAIN_DEBOUNCE_MS 30      // mulai dari 30-50 ms, uji di lapangan
#define RAIN_MM_PER_TIP 0.25f    // GANTI hasil kalibrasi
```

## Wiring Checklist
- [ ] Sensor dan ESP32 memakai **GND bersama**
- [ ] Kabel sensor cukup pendek / terlindung untuk area outdoor
- [ ] Gunakan konektor tahan air (jika luar ruangan)
- [ ] Jalur sinyal jauh dari kabel noisy (relay/AC) bila memungkinkan
- [ ] Tambahkan proteksi jika lokasi rawan petir (TVS/surge protection) sesuai kebutuhan instalasi

## Debounce & Anti Noise (Wajib Uji)
Gejala tanpa debounce:
- 1 tip terbaca 2-10x (double counting)

Mitigasi:
- Debounce software (minimum interval antar pulsa, mis. 30-100 ms)
- Interrupt mode yang sesuai (`FALLING` untuk aktif-low)
- Filter hardware (RC) bila kabel panjang/noise tinggi
- Hindari `delay()` panjang di loop utama

## Catatan Tegangan
- Jangan hubungkan sinyal reed switch ke tegangan AC/DC tinggi langsung ke GPIO.
- Reed switch harus diperlakukan sebagai kontak kering ke input digital GPIO.
- Pastikan level tegangan board (ESP32 = 3.3V logic).

## Yang Perlu Dikonfirmasi Saat Implementasi
- Tipe output sensor (reed switch murni / modul dengan elektronik)
- Pin GPIO final pada board yang dipakai
- Nilai debounce yang stabil pada instalasi aktual
- Kebutuhan isolasi/proteksi petir untuk instalasi outdoor
