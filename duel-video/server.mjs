import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const types = { '.json': 'application/json', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
export function startServer(port = 0) {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const p = path.join(root, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]);
      if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
    }).listen(port, () => res(s));
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await startServer(8080); console.log('Превью: http://localhost:8080  (?t=12 — перемотка)'); }
