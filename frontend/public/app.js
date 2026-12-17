function getConfig() {
  const cfg = window.APP_CONFIG || {};
  return {
    apiBaseUrl: (cfg.API_BASE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  };
}

function statusBadgeClass(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'aman') return 'badge badge-aman';
  if (s === 'waspada') return 'badge badge-waspada';
  if (s === 'siaga') return 'badge badge-siaga';
  if (s === 'awas') return 'badge badge-awas';
  return 'badge badge-muted';
}

function fmt(value, suffix = '') {
  if (value === null || value === undefined || value === '') return '-';
  return `${value}${suffix}`;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function renderLatest(item) {
  const badge = document.getElementById('statusBadge');
  badge.className = statusBadgeClass(item?.status);
  badge.textContent = item?.status || 'Belum ada data';

  document.getElementById('deviceId').textContent = fmt(item?.device_id);
  document.getElementById('timestamp').textContent = fmt(item?.timestamp);
  document.getElementById('intensity').textContent = item ? `${item.rainfall_intensity_mm_per_hour} mm/jam` : '-';
  document.getElementById('rainMm').textContent = item ? `${item.rain_mm} mm / ${item.interval_sec}s` : '-';
  document.getElementById('tipCount').textContent = fmt(item?.tip_count);
}

function renderTable(items) {
  const body = document.getElementById('readingsBody');
  const meta = document.getElementById('tableMeta');
  meta.textContent = `${items.length} data terbaru`;

  if (!items.length) {
    body.innerHTML = '<tr><td colspan="6" class="muted">Belum ada data. Kirim payload ke endpoint ingest.</td></tr>';
    return;
  }

  body.innerHTML = items.map((r) => `
    <tr>
      <td>${r.timestamp || '-'}</td>
      <td>${r.device_id || '-'}</td>
      <td>${r.tip_count ?? '-'}</td>
      <td>${r.rain_mm ?? '-'}</td>
      <td>${r.rainfall_intensity_mm_per_hour ?? '-'}</td>
      <td>${r.status || '-'}</td>
    </tr>
  `).join('');
}

async function refresh() {
  const { apiBaseUrl } = getConfig();
  const latestUrl = `${apiBaseUrl}/api/v1/rainfall/latest`;
  const readingsUrl = `${apiBaseUrl}/api/v1/rainfall/readings?limit=20`;
  const conn = document.getElementById('connStatus');

  document.getElementById('apiBaseUrl').textContent = apiBaseUrl;
  document.getElementById('latestEndpoint').textContent = latestUrl;

  try {
    const [latestRes, readingsRes] = await Promise.all([fetchJson(latestUrl), fetchJson(readingsUrl)]);
    renderLatest(latestRes.data);
    renderTable(readingsRes.data || []);
    conn.textContent = 'Terhubung';
  } catch (err) {
    conn.textContent = `Gagal (${err.message})`;
    renderLatest(null);
    renderTable([]);
  }
}

document.getElementById('refreshBtn').addEventListener('click', refresh);
refresh();
setInterval(refresh, 10000);
