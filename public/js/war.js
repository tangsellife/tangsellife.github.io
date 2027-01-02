// War KRL: bertahan di garis antre, mendahulukan yang turun, mendorong masuk, lalu rebutan kursi.
import * as THREE from 'three';
import { Human } from './chars.js';
import { Builder, clamp, lerp, angLerp } from './core.js';
import * as W from './world.js';
import { el, dialog, big, toast, wait } from './ui.js';
import * as Au from './audio.js';
import { PINTU, LK, KURSI } from './kereta.js';
const PI = Math.PI, rn = (a = 1) => (Math.random() * 2 - 1) * a, hyp = Math.hypot, acak = (a) => a[Math.random() * a.length | 0];
export const kamWar = { on: 0, x: 0, y: 0, z: 0, lx: 0, ly: 0, lz: 0, k: 0 };
export const war = { auto: 0, f: '', aktif: () => !!A };
const ID = ['kemeja', 'mbak', 'nona', 'mas', 'mhs', 'mhsi', 'bapak', 'ibu', 'koko', 'batik', 'mas2', 'mas3', 'ibu2', 'ibu4'], WNT = ['mbak', 'nona', 'mhsi', 'ibu', 'ibu2', 'ibu4', 'ibu3', 'ibu5'];
// pilihan warga dikocok seperti kartu supaya baju yang sama tidak berderet
const dek = []; export const idKrl = () => { if (dek.length < 3) { const b = ID.slice().sort(() => Math.random() - .5); dek.unshift(...b); } return dek.pop(); };
let D, A = null; export const initWar = (d) => { D = d; };
document.head.append(el('style', { textContent: `
body.war .hud,body.war #map,body.war #touch{display:none!important}
#war{position:fixed;inset:0;z-index:12;pointer-events:none;color:#fff;font:600 16px/1.35 inherit;text-shadow:0 1px 3px #000a}
#war .at{position:absolute;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);width:min(440px,calc(100% - 24px));background:#0c0e10d9;border-radius:12px;padding:12px 14px;text-shadow:none}
#war .at b{display:block;font-size:19px;font-weight:800}#war .at span{display:block;color:#cfd3d6;font-size:14px;font-weight:500;margin-top:2px}
#war .br{position:relative;height:16px;border-radius:8px;background:#33383c;margin-top:10px;overflow:hidden}#war .br i{position:absolute;top:0;bottom:0;border-radius:8px}
#war .aman{left:27.5%;width:45%;background:#2c8a58}#war .jrm{width:10px;margin-left:-5px;background:#fff}#war .isi{left:0;background:#ffd21f}#war .wk{height:5px;margin-top:6px}#war .wk i{left:0;background:#ff5b3a}
#war button{pointer-events:auto;font:inherit;border:0;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
#war .bw{position:absolute;left:0;right:0;bottom:calc(26px + env(safe-area-inset-bottom));display:flex;gap:14px;justify-content:center;padding:0 18px}
#war .bw button{min-height:84px;border-radius:18px;background:#0c0e10e6;color:#fff;font-size:20px;font-weight:800;flex:1;max-width:190px;border:2px solid #ffffff3d}#war .bw button:active,#war .bw button.on{background:#ffd21f;color:#15171a;transform:scale(.96)}
#war .bw .bsr{max-width:420px;background:#ffd21f;color:#15171a;border-color:#fff0}#war .bw .bsr.tgu{background:#5a2420;color:#ffd9d2}
#war .lw{position:absolute;right:14px;bottom:calc(128px + env(safe-area-inset-bottom));min-height:44px;padding:0 16px;border-radius:22px;background:#0c0e10b8;color:#fff;font-size:14px}
#war .kr{position:absolute;transform:translate(-50%,-50%);min-width:84px;min-height:56px;border-radius:28px;background:#2c8a58;color:#fff;font-weight:800;font-size:16px;border:3px solid #fff;box-shadow:0 4px 16px #0008}#war .kr.pr{background:#b8323a}#war .kr.pl{background:#ffd21f;color:#15171a}
@media(max-height:480px){#war .bw button{min-height:62px}#war .lw{bottom:auto;top:14px}}
@media(prefers-reduced-motion:no-preference){#war .kr{animation:wkr .7s infinite alternate}}@keyframes wkr{to{box-shadow:0 0 0 9px #ffffff40}}` }));

// tas digendong di depan dan masker, kebiasaan penumpang jam sibuk
const pakTas = (() => { const o = []; return (c) => { if (!o.length) for (const w of ['#23272a', '#2f4a63', '#5a3030', '#55603a', '#6b6258']) { const b = new Builder(); b.utuh = 1; const f = b.frame(0, 0, 0), g = new THREE.Group(); f.box('fabric', w, 0, 0, 0, .3, .4, .15); f.box('fabric', w, 0, .05, .09, .24, .2, .06); f.box('fabric', '#9aa4a9', 0, .27, .078, .22, .012, .008); for (const s of [-1, 1]) f.box('fabric', w, s * .11, .38, -.07, .04, .05, .2); b.build(g); o.push(g.children.map(m => [m.geometry, m.material])); } const g = new THREE.Group(); for (const [G, m] of o[c % o.length]) { const q = new THREE.Mesh(G, m); g.add(q); } return g; }; })();
export function orang(id, tas) { const h = new Human({ warga: id }); D.scene.add(h.root); D.ukur?.(h, id, Math.random(), Math.random()); if (tas) { const t = pakTas(Math.random() * 5 | 0); t.position.set(0, 1.02, .215); h.root.add(t); } return h; }
const buang = (L) => { for (const a of L) D.scene.remove(a.h.root); L.length = 0; };

// ---- kerangka koordinat: x sepanjang gerbong, z menjauh dari rel ke arah peron ----
const kerangka = (i, stop, st) => { if (st === 'tnabang') { const q = W.AREA.tnabang; return { r: 0, y: -1, w: (x, z) => [q.x + .6 + (i - 2.5) * 20.1 + x, q.z + z] }; } const o = {}; W.railAt(stop + .6 + (i - 2.5) * 20.1, o, -1.65); const r = o.h - PI / 2, c = Math.cos(r), s = Math.sin(r); return { r, y: 0, w: (x, z) => [o.x + x * c + z * s, o.z - x * s + z * c] }; };
function taruh(a, K) { const [x, z] = K.w(a.x, a.z); a.h.root.position.set(x, a.y + K.y, z); a.h.root.rotation.y = a.r + K.r; }
function jalan(a, dt) { if (a.tunda > 0) { a.tunda -= dt; return 0; } const dx = a.tx - a.x, dz = a.tz - a.z, d = hyp(dx, dz); if (d < .05) return 0; const s = Math.min(d, a.sp * dt); a.x += dx / d * s; a.z += dz / d * s; if (d > .2) a.r = angLerp(a.r, Math.atan2(dx, dz), 1 - Math.exp(-dt * 9)); return s / dt; }
function pisah(L, me, dt) { for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.duduk) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.duduk) continue; const dx = a.x - b.x, dz = a.z - b.z, d = hyp(dx, dz); if (d < .42 && d > .001) { const k = (.42 - d) * .5 * Math.min(1, dt * 9) / d; a.x += dx * k; a.z += dz * k; b.x -= dx * k; b.z -= dz * k; } } if (me) { const dx = a.x - me.x, dz = a.z - me.z, d = hyp(dx, dz); if (d < .5 && d > .001) { const k = (.5 - d) / d; a.x += dx * k; a.z += dz * k; } } } }

// ---- antarmuka ----
const ket = {}; function layar() { const r = el('div', { id: 'war' }), j = ket.j = el('b'), s = ket.s = el('span'), br = ket.br = el('div', { cls: 'br' }), wk = ket.wk = el('div', { cls: 'br wk' }, ket.wi = el('i')); ket.bw = el('div', { cls: 'bw' }); ket.kr = el('div'); r.append(el('div', { cls: 'at' }, j, s, br, wk), ket.kr, ket.bw, ket.lw = el('button', { cls: 'lw', textContent: 'Lewati', onclick: () => A?.selesai?.({ h: 'lewat' }) })); document.body.append(r); document.body.classList.add('war'); return r; }
const tulis = (j, s) => { ket.j.textContent = j; ket.s.textContent = s; };
const tahan = (t, k) => { const b = el('button', { textContent: t }); const on = (e) => { e.preventDefault(); A.tek[k] = 1; b.classList.add('on'); }, off = () => { if (A) A.tek[k] = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, off); return b; };
const ketuk = (t, f, c = 'bsr') => { const b = el('button', { cls: c, textContent: t }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); f(); }); return b; };
const tombol = (e, d) => { if (!A) return; const k = e.key.toLowerCase(), m = { a: 'ki', arrowleft: 'ki', d: 'ka', arrowright: 'ka' }[k]; if (m) { A.tek[m] = d; e.preventDefault(); } if (d && !e.repeat && (k === ' ' || k === 'enter')) { e.preventDefault(); e.stopPropagation(); A.pencet?.(); } };
addEventListener('keydown', (e) => tombol(e, 1), true); addEventListener('keyup', (e) => tombol(e, 0), true);
const kamera = (K, x, y, z, lx, ly, lz, k = 3) => { const a = K.w(x, z), b = K.w(lx, lz); y += K.y; ly += K.y; Object.assign(kamWar, { tx: a[0], ty: y, tz: a[1], ux: b[0], uy: ly, uz: b[1], lj: k }); if (!kamWar.on) { Object.assign(kamWar, { on: 1, x: a[0], y, z: a[1], lx: b[0], ly, lz: b[1] }); } };
const tutup = () => { ket.r?.remove(); ket.r = null; document.body.classList.remove('war'); kamWar.on = 0; A = null; war.f = ''; };

// ================= BABAK PERON =================
// pintu: [gerbong, pintu, keramaian]. Hasil: { h: 'masuk'|'gagal'|'lewat', skor }
export async function warPeron(st, ramai, q) {
  const T = W.TRAIN, stop = T.stops[st === 'stSerpong' ? 0 : 1], [ci, pi, pd] = ramai, ab = st === 'tnabang', K = kerangka(ci, stop, st), dx = PINTU[pi], n = [12, 20, 27][q] ?? 20, L = [], dlm = [], keluar = [];
  Object.assign(T, { dir: 1, s: stop - 190, v: 17, wait: 0, di: 0, bk: 0, kh: ab ? { x: W.AREA.tnabang.x, z: W.AREA.tnabang.z, y: -1 } : null });
  // antrean menggerombol di kiri kanan pintu, tengahnya dipakai bertiga bareng pemain
  for (let i = 0; i < n * (.55 + pd * .45); i++) { const s = i % 2 ? 1 : -1, b = i / 2 | 0, x = dx + s * (.55 + (b % 4) * .5 + Math.random() * .16), z = 2.3 + (b / 4 | 0) * .62 + Math.random() * .2; L.push({ h: orang(idKrl(), Math.random() < .5), x, z, tx: x, tz: z, x0: x, z0: z, y: 1, r: PI + rn(.25), sp: 1.5, g: Math.random() * 6 }); }
  for (const a of L) a.h.anim = Math.random() < .45 ? 'phone' : 'idle';
  const nd = [5, 9, 12][q] ?? 9; for (let i = 0; i < nd; i++) { const x = dx + rn(2.3), z = rn(.75); dlm.push({ h: orang(idKrl(), Math.random() < .5), x, z, tx: x, tz: z, y: LK, r: rn(3), sp: 1, g: 0 }); dlm[i].h.anim = 'phone'; dlm[i].h.root.visible = false; }
  for (let i = 0; i < [3, 5, 6][q] * (ab ? 1.7 : 1) | 0; i++) { const x = dx + (i % 2 ? .28 : -.28), z = .8 - (i / 2 | 0) * .55; keluar.push({ h: orang(idKrl(), 0), x, z, tx: x, tz: z, y: LK, r: 0, sp: 1.45, tunda: 0 }); keluar[i].h.root.visible = false; }
  const M = { x: dx, z: 2.55, r: PI }; A = { tek: { ki: 0, ka: 0 }, t: 0, o: 0, v: 0, g: 0, gt: 0, aman: 0, tot: 0, p: 0, brs: 0, tap: 0, M, K, L }; const a = A; ket.r = layar(); war.f = 'tunggu';
  const P = D.P; P.area = ab ? st : 'out'; const aktif = [...L, ...dlm, ...keluar]; let sisa = 0, telat = 0, W0 = 6.6;
  const jar = el('i', { cls: 'jrm' }); ket.br.append(el('i', { cls: 'aman' }), jar); ket.wk.style.display = 'none'; ket.bw.append(tahan('◀ Kiri', 'ki'), tahan('Kanan ▶', 'ka')); tulis('Pertahankan posisi', 'Kereta masuk. Tahan tombol biar tetap di zona hijau.');
  const hasil = await new Promise((res) => { a.selesai = res;
    a.upd = (dt) => { a.t += dt; const por = innerHeight > innerWidth; T.wait = T.di ? Math.max(T.wait, 6) : T.wait; const dekat = T.v < 9 || T.di;
      if (war.f === 'tunggu') {
        if ((a.gt -= dt) < 0) { a.gt = .5 + Math.random() * .8; a.g = rn(1.5 + pd * 1.2); if (Math.abs(a.g) > 1.4) Au.sfx.step(); }
        const inp = war.auto ? -clamp(a.o * 6 + a.v * 2, -1, 1) : a.tek.ka - a.tek.ki; a.v += (a.g + inp * 3.6) * dt; a.v *= Math.exp(-dt * 1.7); a.o += a.v * dt * 1.5; a.tot += dt; if (Math.abs(a.o) < .45) a.aman += dt;
        if (Math.abs(a.o) > 1) { a.brs = Math.min(3, a.brs + 1); a.o = 0; a.v = 0; Au.sfx.no?.(); D.getar(60); toast(a.brs < 3 ? 'Kegeser ke belakang!' : 'Kamu sekarang di barisan paling belakang.'); }
        jar.style.left = 50 + a.o * 50 + '%'; M.x = lerp(M.x, dx + a.o * .5, 1 - Math.exp(-dt * 9)); M.z = lerp(M.z, 2.4 + a.brs * .5, 1 - Math.exp(-dt * 4));
        if (T.di && T.bk > .55) { war.f = 'turun'; a.t = 0; ket.br.replaceChildren(ket.pi = el('i', { cls: 'isi' })); ket.pi.style.width = '0%'; ket.bw.replaceChildren(ket.bt = ketuk('Tunggu yang turun', () => a.pencet(), 'bsr tgu')); tulis('Yang turun didahulukan', 'Tahan dulu. Nyelonong sekarang bikin satu peron ngomel.'); keluar.forEach((o, i) => { o.tunda = i * (ab ? .3 : .36); o.tx = dx + (i % 2 ? .34 : -.34); o.tz = 1.9; }); for (const o of L) { o.tx = o.x0 + Math.sign(o.x0 - dx) * .28; } } }
      else if (war.f === 'turun') { for (const o of keluar) if (o.z > 1.75 && o.tz < 2) { o.y = 1; o.tz = 7; o.tx = dx + Math.sign(o.x - dx) * (1 + Math.random() * 2); } if (a.t > (ab ? 4.4 : 3.7)) { war.f = 'dorong'; sisa = W0; ket.bt.className = 'bsr'; ket.bt.textContent = 'DORONG!'; tulis('Sekarang! Ketuk terus!', 'Masuk sebelum pintu menutup.'); ket.wk.style.display = ''; Au.sfx.tap(); D.getar(80); L.forEach((o, i) => { o.tunda = .1 + o.z0 * .25 + Math.random() * .6; o.sp = 1.25; if (i % 5 < 3) { o.masuk = 1; o.tx = dx + clamp(o.x - dx, -.4, .4); o.tz = 1.3; } else { o.tx = dx + (o.x - dx) * .7; o.tz = 2.0 + Math.random() * .5; } }); } else if (war.auto < 0) a.pencet(); }
      else if (war.f === 'dorong') { sisa -= dt; if (war.auto > 0 && (a.au = (a.au || 0) - dt) < 0) { a.au = .12; a.pencet(); } if (a.p < 1) a.p = Math.max(0, a.p - dt * (.08 + a.brs * .025 + pd * .04)); for (const o of L) if (o.masuk === 1 && o.z < 1.5) { o.masuk = 2; o.y = LK; o.tx = dx + rn(2.2); o.tz = rn(.8); }
        ket.pi.style.width = a.p * 100 + '%'; ket.wi.style.width = Math.max(0, sisa / W0 * 100) + '%'; if (sisa < 2.4 && (telat -= dt) < 0) { telat = .3; Au.tone(1320, .1, 'square', .03); } M.z = lerp(M.z, lerp(2.4 + a.brs * .3, -.25, a.p), 1 - Math.exp(-dt * 7)); M.x = lerp(M.x, dx + Math.sin(a.t * 17) * .05 * (a.tap > 0 ? 1 : 0), 1 - Math.exp(-dt * 10)); a.tap -= dt;
        if (a.p >= 1) { war.f = 'masuk'; a.t = 0; T.wait = 2.1; T.di = 1; ket.bw.replaceChildren(); ket.wk.style.display = 'none'; tulis('Masuk!', 'Pintu menutup persis di belakang punggungmu.'); Au.sfx.ok(); a.cpt = sisa / W0; } else if (sisa <= 0) { war.f = 'gagal'; a.t = 0; T.wait = 2.1; ket.bw.replaceChildren(); ket.wk.style.display = 'none'; tulis('Pintu keburu nutup', 'Ketinggalan kereta. Yang di dalam cuma bisa dadah.'); Au.sfx.no?.(); for (const o of L) if (o.masuk === 1) { o.masuk = 0; o.tz = 2.3; } } }
      else { if (T.wait > 2.1) T.wait = 2.1; if (war.f === 'gagal') M.z = lerp(M.z, 2.5, 1 - Math.exp(-dt * 6)); else { M.z = lerp(M.z, -.3, 1 - Math.exp(-dt * 6)); } if (a.t > 2.3) res({ h: war.f, aman: a.tot ? a.aman / a.tot : 0, cpt: a.cpt || 0, sopan: !a.nyl }); }
      if (war.f === 'masuk' || war.f === 'gagal') T.wait = Math.min(T.wait, 2.1 - a.t * .9 + .2);
      const ya = dekat || war.f !== 'tunggu'; if (!ya) kamera(K, dx + 2.3, 3.35, por ? 6.4 : 6, dx - 13, 1.7, -.4, 2.2); else if (war.f === 'masuk') kamera(K, dx + .9, 3.1, por ? 6.3 : 5.6, dx, 2.3, 0, 2.5); else kamera(K, dx + 1.1, por ? 3.75 : 3.5, por ? 6.5 : 5.7, dx - .1, 1.9, .4, 2.4);
      pisah(L, war.f === 'tunggu' || war.f === 'dorong' ? M : null, dt); const buka = T.di && T.bk > .02; for (const o of aktif) { if (!o.h.root.visible && (buka || L.includes(o))) o.h.root.visible = true; const v = jalan(o, dt); if (v < .1) { if (war.f === 'tunggu') { o.g += dt; o.x += Math.sin(o.g * 1.3) * dt * .05 + a.g * dt * .03; o.r = angLerp(o.r, PI + Math.sin(o.g * .6) * .3, dt * 2); } } else if (o.h.anim === 'phone') o.h.anim = 'idle'; taruh(o, K); if (war.f !== 'tunggu' || (o.g * 60 | 0) % 2 === 0 || q > 1) o.h.update(dt, v); }
      const [x, z] = K.w(M.x, M.z), vs = hyp(x - P.x, z - P.z) / Math.max(dt, .001); P.x = x; P.z = z; P.y = (M.z < 1.5 ? LK : 1) + K.y; P.vy = 0; P.h = PI + K.r; P.sp = Math.min(2.2, vs); D.me().root.position.set(P.x, P.y, P.z); D.me().root.visible = true; };
    a.pencet = () => { if (war.f === 'turun') { if (a.nyl) return; a.nyl = 1; Au.sfx.no?.(); D.getar(90); D.st({ mood: -4 }); toast(acak(['"Woi, yang turun dulu!"', '"Sabar dong, Mas. Tunggu turun dulu!"', 'Petugas niup peluit ke arah kamu.'])); } else if (war.f === 'dorong') { a.p = Math.min(1, a.p + .078); a.tap = .2; Au.sfx.step(1); D.getar(12); } };
  });
  T.wait = Math.min(T.wait, 1.5); const bersih = () => buang(aktif); tutup(); hasil.bersih = bersih; return hasil;
}

// ================= BABAK KURSI =================
const V = new THREE.Vector3();
// isi: daftar penumpang ride(); kosong: kursi kosong. Hasil kursi pemain atau null
export async function warKursi(X0, isi, kosong, q) {
  const K = { r: 0, y: 0, w: (x, z) => [X0 + x, z] }, M = { x: -7.35, z: .5, r: PI / 2, s: null }, n = Math.min(kosong.length + 1, [3, 5, 6][q] ?? 5), L = []; let t = 0, waktu = null;
  for (let i = 0; i < n; i++) L.push({ h: orang(idKrl(), Math.random() < .5), x: [2.45, 7.35, -2.45, 7.0, 2.1, -2.2][i], z: [.55, .5, .6, -.1, -.1, 0][i], tx: 0, tz: 0, y: 0, r: PI, sp: 1.5 + Math.random() * .6, tunda: [1.5, 1.1, 2.3, 1.9, 2.8, 3.4][i], g: 0, k: null }); for (const a of L) { a.tx = a.x; a.tz = a.z; }
  A = { tek: {}, M, K, L }; const a = A; a.bk = 0; ket.r = layar(); war.f = 'kursi'; ket.br.style.display = 'none'; tulis('Rebut kursi!', 'Ketuk kursi kosong sebelum keduluan.'); const P = D.P; Au.sfx.tap();
  const S = kosong.map(k => ({ ...k, b: null })); const hasil = await new Promise((res) => { a.selesai = (r) => res(r?.h ? null : r);
    const pilih = (s) => { if (s.p) { Au.sfx.no?.(); D.st({ mood: -2 }); toast('Itu kursi prioritas. Lansia, ibu hamil, dan difabel lebih butuh.'); s.b.remove(); s.isi = 1; return; } if (s.isi) return; waktu ??= t; M.s = s; for (const q of S) q.b?.classList.toggle('pl', q === s); Au.sfx.tap(); };
    for (const s of S) { s.b = el('button', { cls: 'kr' + (s.p ? ' pr' : ''), textContent: s.p ? 'Prioritas' : 'Kosong' }); s.b.addEventListener('pointerdown', (e) => { e.preventDefault(); pilih(s); }); ket.kr.append(s.b); }
    a.pencet = () => { const s = S.filter(s => !s.isi && !s.p).sort((p, q) => p.x - q.x)[0]; if (s) pilih(s); };
    a.upd = (dt) => { t += dt; const por = innerHeight > innerWidth; if (war.auto && !M.s && t > .6) a.pencet();
      if (M.s && !a.hsl) { const gx = M.s.x, d = gx - M.x; M.x += Math.sign(d) * Math.min(Math.abs(d), 3.5 * dt); M.z = lerp(M.z, Math.abs(d) < .8 ? M.s.s * .62 : 0, 1 - Math.exp(-dt * 7)); M.r = angLerp(M.r, d < 0 ? -PI / 2 : PI / 2, dt * 9); if (Math.abs(d) < .12) { const s = M.s; s.isi = 1; s.b.remove(); a.hsl = s; a.ht = 0; Au.sfx.ok(); D.getar(40); tulis('Dapat kursi!', 'Kaki selamat sampai tujuan.'); } }
      for (const o of L) { if (o.duduk) continue; if (!o.k && o.tunda <= 0 && !o.nyerah) { const c = S.filter(s => !s.isi && !s.p); if (c.length) { o.k = acak(c.sort((p, q) => Math.abs(p.x - o.x) - Math.abs(q.x - o.x)).slice(0, 2)); o.tx = o.k.x; o.tz = o.k.s * .5; } else { o.nyerah = 1; o.tx = clamp(o.x + rn(1.6), -8, 8); o.tz = rn(.4); o.h.anim = 'phone'; } } if (o.k && o.k.isi) o.k = null; if (o.k && Math.abs(o.x - o.k.x) < .14) { const s = o.k; s.isi = 1; s.b.remove(); o.duduk = 1; o.x = s.x; o.z = s.z; o.y = .5; o.r = s.s > 0 ? PI : 0; o.h.anim = acak(['sit', 'type']); if (M.s === s) { M.s = null; Au.sfx.no?.(); toast('Keduluan!'); } } }
      for (let i = 0; i < isi.length; i++) if ((i + a.bk) % 4 === 0) isi[i].h.update(dt * 4, 0); a.bk = (a.bk | 0) + 1; pisah(L, null, dt); for (const o of L) { const v = o.duduk ? 0 : jalan(o, dt); if (!o.duduk) o.z = clamp(o.z, -.66, .66); taruh(o, K); o.h.update(dt, v); }
      const me = D.me(); if (a.hsl) { a.ht += dt; P.anim = 'sit'; P.animT = 1; M.x = a.hsl.x; M.z = a.hsl.z; M.r = a.hsl.s > 0 ? PI : 0; } const [x, z] = K.w(M.x, M.z), vs = a.hsl ? 0 : Math.abs(x - P.x) / Math.max(dt, .001); P.x = x; P.z = z; P.y = a.hsl ? .5 : 0; P.vy = 0; P.h = M.r; P.sp = Math.min(4, vs); me.root.position.set(x, P.y, z); me.root.visible = true; if (a.hsl) me.anim = 'sit';
      kamera(K, a.hsl ? M.x - 2.6 : clamp(M.x - 2.5, -9.3, 2), por ? 1.98 : 1.9, a.hsl ? -a.hsl.s * .5 : -.12, a.hsl ? M.x : Math.max(M.x + 4.5, -2), a.hsl ? .9 : 1.0, a.hsl ? M.z * .6 : 0, 5);
      for (const s of S) if (!s.isi) { const [u, w] = K.w(s.x, s.z * .9); V.set(u, .95, w).project(D.cam); const ok = V.z < 1 && Math.abs(V.x) < 1.15; s.b.style.display = ok ? '' : 'none'; s.b.style.left = clamp((V.x * .5 + .5) * innerWidth, 50, innerWidth - 50) + 'px'; s.b.style.top = clamp((.5 - V.y * .5) * innerHeight, 130, innerHeight - 150) + 'px'; s.b.style.zIndex = 40 - Math.round(s.x); }
      if (a.hsl ? a.ht > 1.5 : t > 11 || !S.some(s => !s.isi && !s.p)) { if (!a.hsl && !a.hb) { a.hb = 1; a.hs = t; tulis('Kursi habis', 'Berdiri deh. Pegangan, nanti ada yang turun.'); Au.sfx.no?.(); } if (a.hsl || t - a.hs > 1.4) res(a.hsl ? { s: a.hsl, cpt: waktu } : null); } };
  });
  for (const o of L) isi.push({ h: o.h, x: X0 + o.x, z: o.z, k: o.duduk ? 1 : 0 }); if (!hasil) P.animT = 0; tutup(); return hasil;
}

// satu tombol yang harus cepat diketuk selama perjalanan
export function tapCepat(judul, teks, ms = 1500) { if (document.getElementById('war')) return Promise.resolve(false); return new Promise((res) => { let ok = 0; const r = el('div', { id: 'war' }), i = el('i', { css: 'left:0;width:100%;background:#ffd21f' }), sl = (v) => { if (ok) return; ok = 1; clearTimeout(h); removeEventListener('keydown', kb, true); r.remove(); res(v); }, kb = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); sl(true); } }; r.append(el('div', { cls: 'at' }, el('b', { textContent: judul }), el('div', { cls: 'br wk' }, i)), el('div', { cls: 'bw' }, ketuk(teks, () => sl(true)))); document.body.append(r); i.animate?.([{ width: '100%' }, { width: '0%' }], { duration: ms, fill: 'forwards' }); addEventListener('keydown', kb, true); const h = setTimeout(() => sl(false), ms); Au.sfx.tap(); if (war.auto) setTimeout(() => sl(true), 200); }); }
export function updWar(dt) { A?.upd?.(Math.min(dt, .05)); if (kamWar.on) { const k = 1 - Math.exp(-dt * (kamWar.lj || 3)); for (const [a, b] of [['x', 'tx'], ['y', 'ty'], ['z', 'tz'], ['lx', 'ux'], ['ly', 'uy'], ['lz', 'uz']]) kamWar[a] = lerp(kamWar[a], kamWar[b], k); } }
export const warSkor = (h, k) => Math.round(h.aman * 300 + h.cpt * 250 + (h.sopan ? 100 : 0) + (k ? 250 + Math.max(0, 1 - (k.cpt || 0) / 3) * 100 : 0));
export const kursiAcak = (n) => { const C = KURSI.filter(k => !k.p && k.x > -6 && k.x < 6.3).sort(() => Math.random() - .5), o = []; for (const k of C) if (o.length < n && !o.some(q => q.s === k.s && Math.abs(q.x - k.x) < 1.2)) o.push(k); return o; };
export { WNT, ID as WARGAKRL };
