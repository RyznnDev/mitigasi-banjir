#include <Arduino.h>

#if __has_include("config.h")
#include "config.h"
#else
#include "config.example.h"
#endif

// Catatan:
// - Ini kerangka awal agar format data selaras dengan backend.
// - Bagian WiFi/HTTP POST belum diaktifkan penuh; tambahkan library HTTP/JSON sesuai pilihan.
// - Pastikan nilai kalibrasi dan pin sudah disesuaikan.

volatile uint32_t tipCountIsr = 0;
volatile uint32_t lastTipMs = 0;

uint32_t lastReportMs = 0;
uint32_t reportingTipCount = 0;

void IRAM_ATTR onRainTip() {
  const uint32_t now = millis();
  if (now - lastTipMs >= (uint32_t)RAIN_DEBOUNCE_MS) {
    tipCountIsr++;
    lastTipMs = now;
  }
}

static float calculateRainMm(uint32_t tips) {
  return tips * (float)RAIN_MM_PER_TIP;
}

static float calculateIntensityMmPerHour(float rainMm, uint32_t intervalSec) {
  if (intervalSec == 0) return 0.0f;
  return rainMm * (3600.0f / (float)intervalSec);
}

static String isoTimestampUtcPlaceholder() {
  // TODO: sinkronkan waktu via NTP/RTC.
  // Placeholder ini hanya untuk pengujian awal format payload.
  return String("1970-01-01T00:00:00Z");
}

static void sendPayloadToBackend(uint32_t tipCount, uint32_t intervalSec) {
  const float rainMm = calculateRainMm(tipCount);
  const float intensity = calculateIntensityMmPerHour(rainMm, intervalSec);

  // Payload JSON selaras dengan backend/docs.
  String payload = "{";
  payload += "\"device_id\":\"" + String(DEVICE_ID) + "\",";
  payload += "\"timestamp\":\"" + isoTimestampUtcPlaceholder() + "\",";
  payload += "\"tip_count\":" + String(tipCount) + ",";
  payload += "\"rain_mm\":" + String(rainMm, 3) + ",";
  payload += "\"interval_sec\":" + String(intervalSec) + ",";
  payload += "\"mm_per_tip\":" + String((float)RAIN_MM_PER_TIP, 3) + ",";
  payload += "\"rainfall_intensity_mm_per_hour\":" + String(intensity, 3);
  payload += "}";

  Serial.println("[REPORT] Payload siap kirim:");
  Serial.println(payload);
  Serial.println("[REPORT] TODO: kirim HTTP POST ke " + String(API_BASE_URL) + String(API_INGEST_PATH));

  // TODO:
  // - koneksi WiFi (WIFI_SSID/WIFI_PASSWORD)
  // - HTTP POST JSON + header X-API-Key (jika dipakai)
  // - retry sederhana saat gagal kirim
}

void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(RAIN_TIP_PIN, RAIN_TIP_ACTIVE_LOW ? INPUT_PULLUP : INPUT);

  const int mode = RAIN_TIP_ACTIVE_LOW ? FALLING : RISING;
  attachInterrupt(digitalPinToInterrupt(RAIN_TIP_PIN), onRainTip, mode);

  lastReportMs = millis();
  Serial.println("Boot firmware tipping bucket (kerangka awal).");
  Serial.println("Cek config.h/config.example.h sebelum deploy.");
}

void loop() {
  const uint32_t now = millis();
  const uint32_t intervalMs = (uint32_t)REPORT_INTERVAL_SEC * 1000UL;

  if (now - lastReportMs >= intervalMs) {
    noInterrupts();
    reportingTipCount = tipCountIsr;
    tipCountIsr = 0;
    interrupts();

    sendPayloadToBackend(reportingTipCount, REPORT_INTERVAL_SEC);
    lastReportMs = now;
  }

  // TODO: tambahkan deep sleep / buffering jika node baterai.
  delay(10);
}
