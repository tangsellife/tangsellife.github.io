// Server Tangsel Life: menyajikan game + relay multiplayer (WebSocket).
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { WebSocketServer } from 'ws';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public'), PORT = process.env.PORT || 3000;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer(async (q, r) => {
  let p; try { p = path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { r.writeHead(400).end(); return; }
  if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403).end(); return; }
  try { const b = await readFile(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(b); } catch { r.writeHead(404).end('Tidak ada'); }
});
const wss = new WebSocketServer({ server: srv, path: '/ws', maxPayload: 4096 }); const P = new Map(); let n = 0; const KIND = new Set(['chat', 'teman', 'kirim', 'emot']); const MAX = 60;
wss.on('connection', (w) => {
  if (P.size >= MAX) return w.close(1013, 'Penuh'); const id = 'p' + (++n).toString(36) + Math.random().toString(36).slice(2, 6), me = { w, s: null, dirty: false, tok: 20 }; P.set(id, me); w.send(JSON.stringify({ t: 'id', id })); w.send(JSON.stringify({ t: 's', l: [...P].filter(([k, p]) => k !== id && p.s).map(([k, p]) => [k, p.s]) }));
  w.on('message', (b) => { let m; try { m = JSON.parse(b); } catch { return; } if (m?.t === 's' && m.s && typeof m.s === 'object') { me.s = m.s; me.dirty = true; } else if (m?.t === 'e' && KIND.has(m.k) && m.d && typeof m.d === 'object' && me.tok > 0) { me.tok--; const o = JSON.stringify({ t: 'e', k: m.k, id, d: m.d }); if (m.d.to) P.get(m.d.to)?.w.send(o); else for (const [k, p] of P) if (k !== id && p.w.readyState === 1) p.w.send(o); } });
  w.on('close', () => { P.delete(id); const o = JSON.stringify({ t: 'x', id }); for (const p of P.values()) if (p.w.readyState === 1) p.w.send(o); }); w.on('error', () => {});
});
setInterval(() => { const l = []; for (const [k, p] of P) if (p.dirty) { p.dirty = false; l.push([k, p.s]); } if (l.length) { const o = JSON.stringify({ t: 's', l }); for (const p of P.values()) if (p.w.readyState === 1) p.w.send(o); } }, 100);
setInterval(() => { for (const p of P.values()) p.tok = Math.min(20, p.tok + 3); }, 1000);
srv.listen(PORT, () => console.log(`Tangsel Life jalan di http://localhost:${PORT}`));
