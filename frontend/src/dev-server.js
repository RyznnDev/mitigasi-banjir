const http = require('http');
const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');
const port = Number(process.env.FRONTEND_PORT || 5173);
const apiBaseUrl = process.env.FRONTEND_API_BASE_URL || 'http://localhost:3000';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/config.js') {
    res.writeHead(200, { 'Content-Type': mime['.js'] });
    res.end(`window.APP_CONFIG = { API_BASE_URL: ${JSON.stringify(apiBaseUrl)} };`);
    return;
  }

  const reqPath = url.pathname === '/' ? '/index.html' : url.pathname;
  const filePath = path.join(publicDir, path.normalize(reqPath));

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(port, () => {
  console.log(`[frontend] serving on http://localhost:${port}`);
  console.log(`[frontend] API base: ${apiBaseUrl}`);
});
