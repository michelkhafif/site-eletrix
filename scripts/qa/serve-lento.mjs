// Servidor da pasta out/ com a rede de um celular: "Fast 3G" (latência de 560 ms por pedido e 180 KB/s
// divididos entre todos os downloads). Serve a qualquer motor (o WebKit não tem a limitação de rede do Chrome).
import http from 'node:http';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

export function serveSlow({ dir = 'out', port = 0, latency = 560, rate = 180_000 } = {}) {
  const root = path.resolve(dir);
  const cache = new Map();
  // fila única do "enlace": cada pedaço só sai quando os anteriores já passaram
  let free = 0;
  const slot = (bytes) => {
    const now = Date.now();
    free = Math.max(now, free) + (bytes / rate) * 1000;
    return free - now;
  };
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    let file = path.join(root, u);
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    let status = 200;
    if (!fs.existsSync(file)) { status = 404; file = path.join(root, '404.html'); }
    const ext = path.extname(file);
    const gz = /\.(html|js|css|json|svg|xml|txt)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '');
    const key = `${file}${gz}${fs.statSync(file).mtimeMs}`;
    let body = cache.get(key);
    if (!body) { body = fs.readFileSync(file); if (gz) body = zlib.gzipSync(body); cache.set(key, body); }
    const headers = { 'content-type': types[ext] || 'application/octet-stream', 'content-length': body.length, 'cache-control': /^\/(_next|images|logos|mapa|brand)\//.test(u) ? 'public, max-age=31536000, immutable' : 'no-cache', ...(gz ? { 'content-encoding': 'gzip' } : {}) };
    let gone = false;
    res.on('close', () => { gone = true; });
    setTimeout(() => {
      if (gone) return;
      res.writeHead(status, headers);
      if (!rate) return res.end(body);
      let at = 0;
      const next = () => {
        if (gone) return;
        if (at >= body.length) return res.end();
        const chunk = body.subarray(at, at + 4096);
        at += chunk.length;
        setTimeout(() => { if (!gone) { res.write(chunk); next(); } }, slot(chunk.length));
      };
      next();
    }, latency);
  });
  return new Promise((resolve) => server.listen(port, () => resolve({ url: `http://localhost:${server.address().port}`, close: () => { server.closeAllConnections?.(); server.close(); } })));
}
