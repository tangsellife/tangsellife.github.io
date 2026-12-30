// Model kendaraan dari Sketchfab (CC BY 4.0). Berkas di /model sudah digabung & disederhanakan; di sini tinggal dibongkar jadi geometri.
// Kalau berkasnya gagal dimuat, kendaraan memakai bentuk prosedural.
import * as THREE from 'three';
export const MODEL = {}, KREDIT = [];
const DAFTAR = ['avanza'];
await Promise.all(DAFTAR.map(async (k) => { try { const d = (await import(`../model/${k}.js`)).default, s = atob(d.data), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); MODEL[k] = { m: d.meta, b: b.buffer, G: {} }; KREDIT.push(d.meta); } catch (e) { console.warn('model', k, e.message); } }));
// lo: 0 penuh, 1 ringan. Hasil: bagian bercat dipisah supaya warnanya bisa diganti.
export function bagian(k, lo) {
  const D = MODEL[k]; if (!D) return null; if (D.G[lo]) return D.G[lo]; const out = {}, col = new THREE.Color();
  for (const p of D.m.parts) { if (lo && p.nama === 'celah') continue; const [oP, oN, oC, oH, oL] = p.o, P = new Int16Array(D.b, oP, p.v * 3), N = new Int8Array(D.b, oN, p.v * 3), C = new Uint8Array(D.b, oC, p.v * 3), I = lo ? new Uint16Array(D.b, oL, p.l) : new Uint16Array(D.b, oH, p.h);
    const cat = (v) => C[v * 3] === 255 && C[v * 3 + 1] === 0 && C[v * 3 + 2] === 255;
    for (const nm of p.nama === 'badan' ? ['cat', 'lain'] : [p.nama]) { const re = new Map(), ps = [], ns = [], cs = [], id = []; for (let i = 0; i < I.length; i += 3) { if (p.nama === 'badan' && cat(I[i]) !== (nm === 'cat')) continue; for (let q = 0; q < 3; q++) { const v = I[i + q]; let n = re.get(v); if (n === undefined) { re.set(v, n = re.size); ps.push(P[v * 3] / D.m.q, P[v * 3 + 1] / D.m.q, P[v * 3 + 2] / D.m.q); ns.push(N[v * 3] / 127, N[v * 3 + 1] / 127, N[v * 3 + 2] / 127); if (nm === 'cat') cs.push(1, 1, 1); else { col.setRGB(C[v * 3] / 255, C[v * 3 + 1] / 255, C[v * 3 + 2] / 255, THREE.SRGBColorSpace); cs.push(col.r, col.g, col.b); } } id.push(n); } }
      if (nm === 'lain') { const [W, , L] = D.m.ukuran, tb = (G, x, y, z) => { const n0 = ps.length / 3, a = G.attributes; for (let i = 0; i < a.position.count; i++) { ps.push(a.position.getX(i) + x, a.position.getY(i) + y, a.position.getZ(i) + z); ns.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); cs.push(.004, .004, .005); } for (const v of G.index.array) id.push(v + n0); }, R = D.m.parts.find(q => q.semua);
        if (R) { for (const [x, y, z] of R.semua) tb(new THREE.CylinderGeometry(D.m.wr * 1.4, D.m.wr * 1.4, .3, 16).rotateZ(Math.PI / 2), Math.sign(x) * (W / 2 - .27), y + .02, z); tb(new THREE.BoxGeometry(W * .8, .1, L * .86), 0, D.m.wr * .82, 0); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.setIndex(id); out[nm] = g; } if (p.semua) out.pusat = p.semua; }
  return D.G[lo] = out;
}
