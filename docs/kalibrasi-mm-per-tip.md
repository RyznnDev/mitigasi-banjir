# Kalibrasi `mm_per_tip` (Tipping Bucket Rain Gauge)

Dokumen ini menjelaskan cara menentukan nilai **mm per tip** agar konversi pulsa sensor menjadi curah hujan (mm) akurat.

## Konsep
- Sensor tipping bucket menghasilkan **1 pulsa (tip)** setiap bucket terisi dan terbalik.
- Setiap tip mewakili volume air tertentu.
- Konversi ke curah hujan:

```text
rain_mm = tip_count * mm_per_tip
```

Jika diketahui dari datasheet/pabrikan, gunakan nilai tersebut sebagai awal (mis. `0.2`, `0.25`, `0.5 mm/tip`). Tetap lakukan verifikasi lapangan.

## Metode Kalibrasi (Disarankan)
### Alat
- Gelas ukur / buret (volume diketahui, mis. 100 ml)
- Air bersih
- Stopwatch (opsional)
- Catatan jumlah tip (serial monitor / counter)

### Langkah
1. Catat spesifikasi sensor:
   - Diameter corong (mm): `D = <ISI_DI_SINI>`
   - Luas penampang corong: `A = pi * (D/2)^2` (mm^2)
2. Tuang air dengan volume diketahui secara perlahan dan merata ke corong.
   - Volume uji: `V = <ISI_DI_SINI> ml` (1 ml = 1000 mm^3)
3. Hitung jumlah tip selama penuangan: `N = <ISI_DI_SINI>`.
4. Hitung tinggi hujan ekuivalen dari volume uji:
   ```text
   rain_mm_uji = (V_ml * 1000) / A_mm2
   ```
5. Hitung kalibrasi sensor:
   ```text
   mm_per_tip = rain_mm_uji / N
   ```
6. Ulangi minimal 3 kali, lalu ambil rata-rata.

## Contoh Perhitungan
Contoh saja (bukan nilai perangkat Anda):
- Diameter corong `D = 200 mm` -> `A ≈ 31415.9 mm^2`
- Volume uji `V = 314 ml` -> `V_mm3 = 314000 mm^3`
- `rain_mm_uji = 314000 / 31415.9 ≈ 10 mm`
- Jika `N = 40 tip`, maka `mm_per_tip = 10 / 40 = 0.25 mm/tip`

## Validasi Cepat
- Tuang volume yang setara dengan `10 mm` hujan (berdasarkan luas corong).
- Pastikan total `rain_mm` hasil hitung mendekati `10 mm` (toleransi tentukan sesuai kebutuhan, mis. ±5%).

## Checklist Konfigurasi
- Simpan nilai final sebagai env/konfigurasi:
  - `RAIN_MM_PER_TIP_DEFAULT=<nilai_hasil_kalibrasi>`
- Jika tiap device berbeda, simpan per `device_id` di database/config device.
- Catat tanggal kalibrasi dan kondisi alat.

## Sumber Error Umum
- Air dituangkan terlalu cepat (bucket bounce / double tip)
- Debounce/reed switch buruk (tip ganda)
- Corong kotor/serangga/daun (aliran terganggu)
- Sensor tidak level
- Diameter corong datasheet tidak sesuai unit (mm vs cm/inch)
