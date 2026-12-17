function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

function round(value, digits = 3) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function getThresholds(env = process.env) {
  return {
    warn: toNumber(env.RAIN_STATUS_WARN_MM_PER_HOUR ?? 5),
    alert: toNumber(env.RAIN_STATUS_ALERT_MM_PER_HOUR ?? 10),
    danger: toNumber(env.RAIN_STATUS_DANGER_MM_PER_HOUR ?? 20),
  };
}

function classifyIntensity(mmPerHour, env = process.env) {
  const t = getThresholds(env);
  if (!Number.isFinite(mmPerHour) || mmPerHour < 0) return 'Tidak Valid';
  if (mmPerHour >= t.danger) return 'Awas';
  if (mmPerHour >= t.alert) return 'Siaga';
  if (mmPerHour >= t.warn) return 'Waspada';
  return 'Aman';
}

function normalizePayload(body, env = process.env) {
  const errors = [];
  const deviceId = typeof body?.device_id === 'string' ? body.device_id.trim() : '';
  const timestampRaw = body?.timestamp;
  const tipCount = toNumber(body?.tip_count);
  const intervalSec = toNumber(body?.interval_sec);
  const mmPerTipInput = body?.mm_per_tip;
  const rainMmInput = body?.rain_mm;

  if (!deviceId) errors.push('device_id wajib (string)');
  if (!timestampRaw || Number.isNaN(Date.parse(timestampRaw))) errors.push('timestamp wajib ISO 8601 valid');
  if (!Number.isInteger(tipCount) || tipCount < 0) errors.push('tip_count wajib integer >= 0');
  if (!Number.isInteger(intervalSec) || intervalSec <= 0) errors.push('interval_sec wajib integer > 0');

  const mmPerTipDefault = toNumber(env.RAIN_MM_PER_TIP_DEFAULT ?? 0.25);
  const mmPerTip = mmPerTipInput === undefined || mmPerTipInput === null || mmPerTipInput === ''
    ? mmPerTipDefault
    : toNumber(mmPerTipInput);

  if (!Number.isFinite(mmPerTip) || mmPerTip <= 0) errors.push('mm_per_tip harus > 0');

  let rainMm = rainMmInput === undefined || rainMmInput === null || rainMmInput === ''
    ? NaN
    : toNumber(rainMmInput);
  if (!Number.isFinite(rainMm)) {
    if (Number.isFinite(mmPerTip) && Number.isInteger(tipCount) && tipCount >= 0) {
      rainMm = tipCount * mmPerTip;
    } else {
      errors.push('rain_mm tidak valid dan tidak bisa dihitung dari tip_count * mm_per_tip');
    }
  }
  if (Number.isFinite(rainMm) && rainMm < 0) errors.push('rain_mm harus >= 0');

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const rainfallIntensityMmPerHour = rainMm * (3600 / intervalSec);
  const normalized = {
    device_id: deviceId,
    timestamp: new Date(timestampRaw).toISOString(),
    tip_count: tipCount,
    rain_mm: round(rainMm, 3),
    interval_sec: intervalSec,
    mm_per_tip: round(mmPerTip, 4),
    rainfall_intensity_mm_per_hour: round(rainfallIntensityMmPerHour, 3),
    status: classifyIntensity(rainfallIntensityMmPerHour, env),
  };

  return { ok: true, value: normalized };
}

module.exports = {
  normalizePayload,
  classifyIntensity,
  getThresholds,
};
