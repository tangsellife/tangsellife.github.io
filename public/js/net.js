// Main online. Dua jalur: ruang bersama artifact Claude, atau server WebSocket sendiri (server.js).
export const net = { peers: new Map(), on: false, mode: '', id: null, cb: () => {}, room: null };
let ws, room, last = 0, retry = 0; const TOP = ['chat', 'teman', 'kirim', 'emot'];
export async function connect(cb) {
  net.cb = cb;
  if (globalThis.claude?.use) { try { room = await globalThis.claude.use('room'); } catch { room = null; }
    if (room) { net.mode = 'room'; room.onConnection((c) => { net.on = c; }, () => { net.on = false; }); room.onPeers(({ peers }) => { const seen = new Set(); for (const p of peers) { if (p.sameTab) { net.id = p.peer; continue; } if (p.kind !== 'viewer' || !p.presence?.n) continue; seen.add(p.peer); const o = net.peers.get(p.peer); if (!o || o.raw !== p.presence) net.peers.set(p.peer, { ...(o || {}), raw: p.presence, s: p.presence }); } for (const k of net.peers.keys()) if (!seen.has(k)) { net.cb('keluar', net.peers.get(k).s, k); net.peers.delete(k); } }, () => { net.on = false; }); for (const t of TOP) room.on(t, (m) => { if (!m.sameTab && m.data && (!m.data.to || m.data.to === net.id)) net.cb(t, m.data, m.peer); }, () => {}); return; }
    return; }
  const cfg = globalThis.TANGSEL_ONLINE; if (cfg?.config && !new URLSearchParams(location.search).get('server')) { try { await supa(cfg); return; } catch (e) { console.warn('Online:', e.message); } }
  if (location.protocol.startsWith('http')) sock();
}
// jalur ketiga: Supabase Realtime (untuk hosting statis seperti GitHub Pages)
let ch, lastS = '', lastSend = 0;
const muat = (u) => new Promise((o, x) => { const e = document.createElement('script'); e.src = u; e.onload = o; e.onerror = () => x(new Error('gagal memuat ' + u)); document.head.append(e); });
export const ruang = () => (new URLSearchParams(location.search).get('ruang') || 'umum').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24) || 'umum';
async function supa(cfg) {
  await muat(cfg.config); const c = globalThis.SEMENIT_CONFIG; if (!c?.supabaseUrl) throw new Error('konfigurasi online kosong'); await muat(cfg.lib); const sb = globalThis.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'tangsel_tamu' } });
  net.mode = 'supa'; net.id = Math.random().toString(36).slice(2, 12); ch = sb.channel('tangsel-life-' + ruang(), { config: { broadcast: { self: false } } });
  ch.on('broadcast', { event: 's' }, ({ payload: m }) => { if (!m || typeof m.i !== 'string' || m.i === net.id || !m.s) return; if (!net.peers.has(m.i)) { if (net.peers.size >= 24) return; lastS = ''; } net.peers.set(m.i, { ...(net.peers.get(m.i) || {}), s: m.s, t: Date.now() }); });
  ch.on('broadcast', { event: 'x' }, ({ payload: m }) => lepas(m?.i)); ch.on('broadcast', { event: 'e' }, ({ payload: m }) => { if (m && TOP.includes(m.k) && m.d && m.i !== net.id && (!m.d.to || m.d.to === net.id)) net.cb(m.k, m.d, m.i); });
  ch.subscribe((st) => { net.on = st === 'SUBSCRIBED'; }); setInterval(() => { const n = Date.now(); for (const [k, p] of net.peers) if (n - p.t > 12000) lepas(k); }, 2000); addEventListener('pagehide', () => { if (net.on) ch.send({ type: 'broadcast', event: 'x', payload: { i: net.id } }); });
}
const lepas = (k) => { const p = net.peers.get(k); if (p) { net.cb('keluar', p.s, k); net.peers.delete(k); } };
function sock() {
  const q = new URLSearchParams(location.search).get('server') || globalThis.TANGSEL_SERVER; const url = q || (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  try { ws = new WebSocket(url); } catch { return; } net.mode = 'ws';
  ws.onopen = () => { net.on = true; retry = 0; }; ws.onclose = () => { const was = net.on; net.on = false; net.peers.clear(); if (was || retry < 3) setTimeout(sock, 2000 * ++retry); };
  ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'id') net.id = m.id; else if (m.t === 's') { for (const [id, s] of m.l) if (id !== net.id && s) net.peers.set(id, { ...(net.peers.get(id) || {}), s }); } else if (m.t === 'x') { const p = net.peers.get(m.id); if (p) { net.cb('keluar', p.s, m.id); net.peers.delete(m.id); } } else if (m.t === 'e') net.cb(m.k, m.d, m.id); };
}
export function pushState(s, now) { if (ch) { if (!net.on || now - last < 240) return; last = now; const j = JSON.stringify(s); if (j === lastS && now - lastSend < 3500) return; if (!net.peers.size && now - lastSend < 2500) return; lastS = j; lastSend = now; ch.send({ type: 'broadcast', event: 's', payload: { i: net.id, s } }); return; } if (now - last < 100) return; last = now; if (room) room.presence({ ...s }).catch(() => {}); else if (ws?.readyState === 1) ws.send(JSON.stringify({ t: 's', s })); }
export function emit(k, d) { if (ch) { if (net.on) ch.send({ type: 'broadcast', event: 'e', payload: { i: net.id, k, d } }); } else if (room) room.emit(k, d).catch(() => {}); else if (ws?.readyState === 1) ws.send(JSON.stringify({ t: 'e', k, d })); }
