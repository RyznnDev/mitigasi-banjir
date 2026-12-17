require('dotenv').config();

const express = require('express');
const { normalizePayload, getThresholds } = require('./rainfall');

const app = express();
app.use(express.json({ limit: '100kb' }));

// CORS minimal untuk dashboard lokal (ganti dengan allowlist domain saat produksi)
app.use((req, res, next) => {
  const origin = process.env.CORS_ORIGIN || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});

// In-memory store untuk kerangka awal. Ganti dengan PostgreSQL/TimescaleDB.
const readings = [];
const MAX_READINGS = 5000;

function requireIngestApiKey(req, res, next) {
  const expected = process.env.INGEST_API_KEY;
  if (!expected) return next(); // dev mode: auth nonaktif
  const provided = req.header('x-api-key');
  if (!provided || provided !== expected) {
    return res.status(401).json({ error: 'Unauthorized: API key tidak valid' });
  }
  return next();
}

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'mitigasi-banjir-backend',
    storage: 'in-memory (skeleton)',
    time: new Date().toISOString(),
  });
});

app.get('/api/v1/rainfall/config', (_req, res) => {
  res.json({
    mm_per_tip_default: Number(process.env.RAIN_MM_PER_TIP_DEFAULT ?? 0.25),
    thresholds_mm_per_hour: getThresholds(process.env),
    auth_ingest_enabled: Boolean(process.env.INGEST_API_KEY),
  });
});

app.post('/api/v1/rainfall/ingest', requireIngestApiKey, (req, res) => {
  const result = normalizePayload(req.body, process.env);
  if (!result.ok) {
    return res.status(400).json({ error: 'Payload tidak valid', details: result.errors });
  }

  const record = {
    id: readings.length + 1,
    ...result.value,
    received_at: new Date().toISOString(),
  };

  readings.push(record);
  if (readings.length > MAX_READINGS) readings.shift();

  // TODO: simpan ke PostgreSQL/TimescaleDB (lihat backend/db/schema.sql)
  return res.status(201).json({ ok: true, data: record });
});

app.get('/api/v1/rainfall/latest', (req, res) => {
  const { device_id: deviceId } = req.query;
  const list = deviceId ? readings.filter((r) => r.device_id === deviceId) : readings;
  const latest = list[list.length - 1] || null;
  res.json({ ok: true, data: latest });
});

app.get('/api/v1/rainfall/readings', (req, res) => {
  const { device_id: deviceId, limit } = req.query;
  const max = Math.min(Math.max(Number(limit) || 100, 1), 1000);
  let list = deviceId ? readings.filter((r) => r.device_id === deviceId) : readings;
  list = list.slice(-max).reverse();
  res.json({ ok: true, count: list.length, data: list });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`[backend] listening on http://localhost:${port}`);
  console.log('[backend] storage: in-memory (ganti ke DB untuk produksi)');
});
