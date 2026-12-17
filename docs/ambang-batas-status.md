# Ambang Batas Status Curah Hujan / Risiko Banjir

Dokumen ini mendefinisikan status awal untuk dashboard berdasarkan **intensitas curah hujan (mm/jam)**. Nilai ini adalah *template awal* dan **harus disesuaikan** dengan kondisi lokal (drainase, topografi, DAS, kapasitas saluran).

## Tujuan
- Memberi label status yang mudah dipahami operator/warga.
- Menjadi dasar warna indikator dan notifikasi di dashboard/backend.

## Kategori Intensitas (Template Awal)
Mengacu pada praktik umum klasifikasi hujan per jam (dapat disesuaikan dengan standar BMKG/lokal):

| Status | Intensitas (mm/jam) | Makna Operasional (awal) |
|---|---:|---|
| Aman | `< 5` | Hujan sangat ringan/ringan, pemantauan normal |
| Waspada | `5 - < 10` | Hujan sedang, mulai pantau tren kenaikan |
| Siaga | `10 - < 20` | Hujan lebat, cek drainase/titik rawan |
| Awas | `>= 20` | Hujan sangat lebat, risiko genangan/banjir meningkat |

> Catatan: Batas di atas adalah contoh untuk *intensitas hujan*. Risiko banjir aktual juga dipengaruhi durasi hujan, akumulasi harian, kondisi tanah, dan kapasitas saluran.

## Aturan Perhitungan yang Disarankan
- Hitung intensitas berbasis jendela waktu bergulir (rolling window), mis. 5 menit / 10 menit / 60 menit.
- Untuk dashboard awal, tampilkan minimal:
  - `intensity_5m_mm_per_hour` (respons cepat)
  - `intensity_1h_mm_per_hour` (lebih stabil)
- Gunakan `mm_per_tip` hasil kalibrasi (lihat dokumen kalibrasi).

Rumus dasar:
```text
rain_mm_interval = tip_count_interval * mm_per_tip
intensity_mm_per_hour = rain_mm_interval * (3600 / interval_sec)
```

## Rekomendasi Eskalasi Status (Opsional)
Untuk mengurangi status naik-turun (flapping), terapkan hysteresis:
- Naik status: langsung saat melewati ambang atas
- Turun status: tunggu 2-3 interval berturut-turut di bawah ambang bawah

Contoh:
- Masuk `Siaga` saat intensitas >= 10 mm/jam
- Kembali ke `Waspada` hanya jika < 9 mm/jam selama 3 interval

## Parameter yang Perlu Dikonfigurasi (Env/Config)
Placeholder yang disarankan:
- `RAIN_STATUS_WARN_MM_PER_HOUR=5`
- `RAIN_STATUS_ALERT_MM_PER_HOUR=10`
- `RAIN_STATUS_DANGER_MM_PER_HOUR=20`
- `RAIN_STATUS_WINDOW_MINUTES=5`

## Validasi dengan Pihak Terkait
Sebelum dipakai operasional, validasi ambang dengan:
- Data historis kejadian banjir lokal
- BPBD/BMKG/instansi terkait (jika ada)
- Observasi lapangan (titik langganan banjir, kapasitas drainase)
