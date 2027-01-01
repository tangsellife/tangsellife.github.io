// Karakter manusia dari Microsoft Rocketbox (lisensi MIT, (c) Microsoft Corporation), disederhanakan dan
// dipasang ke kerangka orang di game ini. Dimuat belakangan supaya game cepat terbuka.
import * as THREE from 'three';
import { enhance } from './core.js';
import { bobotTambahan } from './gerak.js';
const muat = new Map(), sama = { ibu2: 'ibu', ibu3: 'ibu' };
// seragam: memakai badan yang sama, hanya warna kain di gambar kulitnya yang diubah per bagian
const LDB = 1024, putih = (p, i, a, b, c, L) => { p[i] = Math.min(255, a * L); p[i + 1] = Math.min(255, b * L); p[i + 2] = Math.min(255, c * L); };
const kulit = (h, s, v) => h > 6 && h < 40 && s > .3 && v > .3, celana = (x, y) => y < 300 && (x < 158 || x > 348);
const kotak = (p, i, x, y, L) => { const a = x % 22 < 5, b = y % 22 < 5; a && b ? putih(p, i, 52, 84, 142, L) : a || b ? putih(p, i, 112, 146, 196, L) : putih(p, i, 205, 218, 236, L); };
const SERAGAM = {
  siswa: ['bocah', (p, i, x, y, h, s, v) => { if (x > 511 || y > 511) return; if (celana(x, y)) return putih(p, i, 50, 122, 172, .55 + v * .9); if (kulit(h, s, v) || (y > 440 && (x < 215 || x > 300)) || (s < .16 && v > .55)) return; kotak(p, i, x, y, .5 + v * .85); }],
  siswi: ['adik', (p, i, x, y, h, s, v) => { if (x < 512 && y < 512 && h > 70 && h < 170 && s > .12) return y > 340 ? putih(p, i, 50, 122, 172, .45 + v * 1.5) : kotak(p, i, x, y, .42 + v * 1.55); if (x > 511 && (h > 300 || h < 4) && s > .32 && !(x < 592 && y > 405)) putih(p, i, 62, 176, 176, .35 + v * 1.5); }],
  pom: ['montir', (p, i, x, y, h, s, v) => { if (y > 511) return; if (x < 512) { if (celana(x, y)) return putih(p, i, 44, 47, 54, .5 + v); if (!kulit(h, s, v) && s < .34 && y < 430) putih(p, i, 204, 34, 42, .35 + v * .85); } else if (s < .36 && v > .3 && !(x < 690 && y > 420)) putih(p, i, 204, 34, 42, .35 + v * .8); }],
  ojol: ['mas3', (p, i, x, y, h, s, v) => { if (x > 511 || y > 511 || celana(x, y)) return; if (h > 195 && h < 240 && s > .5) return putih(p, i, 26, 138, 66, .5 + v * .9); if (s < .16 && v > .5 && x > 165 && x < 345 && y < 425) putih(p, i, 34, 42, 40, .5 + v * .7); }],
  mhs: ['mas2', (p, i, x, y, h, s, v) => { if (x < 512 && (h < 14 || h > 340) && s > .5 && y < 470) putih(p, i, 36, 68, 138, .45 + v * 1.25); }],
  mhsi: ['mbak2', (p, i, x, y, h, s, v) => { if (x < 512 && y < 350 && (h < 20 || h > 340) && s > .1 && s < .5 && v > .3 && !(y < 214 && (x < 158 || x > 348))) putih(p, i, 36, 68, 138, .3 + v * .85); }],
  koko: ['kemeja', (p, i, x, y, h, s, v) => { if (x < 512 && y < 512 && !celana(x, y) && s < .14 && v > .3) putih(p, i, 176, 206, 190, .3 + v * .85); }],
};
const GANTI = (a, b, c, k = 1.3) => (p, i, v) => putih(p, i, a, b, c, .3 + v * k), kain = (c1, c2, k1, k2) => (p, i, x, y, h, s, v) => { if (x < 512) { if (y < 512 && !kulit(h, s, v) && s > .06 && v > .1 && !(y < 190 && (x < 158 || x > 348))) GANTI(...c1, k1)(p, i, v); } else if (s < .14 && v > .4 && !(x < 690 && y > 420)) GANTI(...c2, k2)(p, i, v); };
Object.assign(SERAGAM, {
  ibu4: ['ibu', kain([150, 48, 62], [238, 214, 190], 1.7, .8)], ibu5: ['ibu', kain([92, 74, 138], [214, 200, 232], 1.7, .8)],
  batik: ['kemeja', (p, i, x, y, h, s, v) => { if (x > 511 || y > 511 || celana(x, y) || s > .14 || v < .3) return; const a = Math.sin(x * .19) * Math.cos(y * .19), b = Math.hypot(x % 46 - 23, y % 46 - 23), L = .35 + v * .8; b > 15 && b < 18 ? putih(p, i, 226, 178, 92, L) : b < 5 ? putih(p, i, 240, 214, 160, L) : a > .55 ? putih(p, i, 176, 104, 48, L) : putih(p, i, 92, 48, 30, L); }],
  atlet: ['mas2', (p, i, x, y, h, s, v) => { if (x < 512 && (h < 14 || h > 340) && s > .5 && y < 470) putih(p, i, 232, 116, 36, .45 + v * 1.3); }],
  tani: ['bapak', (p, i, x, y, h, s, v) => { if (x > 511 || y > 511 || celana(x, y) || kulit(h, s, v) || s > .3) return; const g = x % 26 < 6 || y % 26 < 6; g ? putih(p, i, 30, 62, 40, .5 + v) : putih(p, i, 78, 128, 74, .4 + v * 1.2); }],
  tentara: ['tukang', (p, i, x, y, h, s, v) => { if (x > 511 || y > 511 || !(h > 195 && h < 235 && s > .5)) return; const a = Math.sin(x * .07 + Math.sin(y * .05) * 2) + Math.cos(y * .08 + Math.sin(x * .04) * 2), L = .55 + v * .9; a > .7 ? putih(p, i, 48, 56, 36, L) : a > -.2 ? putih(p, i, 96, 104, 62, L) : a > -1 ? putih(p, i, 128, 116, 78, L) : putih(p, i, 62, 74, 44, L); }],
  pramuka: ['bocah', (p, i, x, y, h, s, v) => { if (x > 511 || y > 511) return; if (celana(x, y)) return putih(p, i, 92, 60, 40, .55 + v * .9); if (kulit(h, s, v) || (y > 440 && (x < 215 || x > 300)) || (s < .16 && v > .55)) return; putih(p, i, 186, 146, 100, .5 + v * .85); }],
  pramuki: ['adik', (p, i, x, y, h, s, v) => { if (x < 512 && y < 512 && h > 70 && h < 170 && s > .12) return y > 340 ? putih(p, i, 92, 60, 40, .45 + v * 1.5) : putih(p, i, 186, 146, 100, .42 + v * 1.55); if (x > 511 && (h > 300 || h < 4) && s > .32 && !(x < 592 && y > 405)) putih(p, i, 104, 66, 42, .35 + v * 1.5); }],
});
export const ringan = { on: 0 }; const IRIT = { ibu4: 'ibu3', ibu5: 'ibu2', batik: 'kemeja', atlet: 'mas2', tani: 'bapak' }; // di HP lemah, varian warna memakai berkas dasar supaya hemat memori
function jahit(im, f) { const c = document.createElement('canvas'), W = 1024, H = 768, g = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H; g.drawImage(im, 0, 0, W, H); const D = g.getImageData(0, 0, W, 512), p = D.data; for (let y = 0; y < 512; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, a = p[i] / 255, b = p[i + 1] / 255, d = p[i + 2] / 255, mx = Math.max(a, b, d), mn = Math.min(a, b, d), k = mx - mn; if (mx < .035) continue; let h = 0; if (k > .001) h = (mx === a ? ((b - d) / k + 6) % 6 : mx === b ? (d - a) / k + 2 : (a - b) / k + 4) * 60; f(p, i, x, y, h, mx ? k / mx : 0, mx); } g.putImageData(D, 0, 0); const o = document.createElement('canvas'); o.width = 768; o.height = 576; o.getContext('2d').drawImage(c, 0, 0, 768, 576); return o; }
const biner = (b) => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer;
async function gambar(t, ubah) { const b = new Blob([biner(t)], { type: 'image/webp' }); let im; try { im = await createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none' }); } catch { im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); } if (ubah) im = jahit(im, ubah); const x = new THREE.Texture(im); x.flipY = false; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; x.needsUpdate = true; return x; }
function bentuk({ m, g }, rambut) {
  const B = biner(g); let o = 0; const ambil = (T, n) => { const a = new T(B, o, n); o += a.byteLength; o += (4 - o % 4) % 4; return a; }, n = m.n, p = ambil(Int16Array, n * 3), nr = ambil(Int8Array, n * 4), u = ambil(Uint16Array, n * 2), si = ambil(Uint8Array, n * 4), sw = ambil(Uint8Array, n * 4), A = ambil(Uint16Array, m.a), C = ambil(Uint16Array, m.b); const P = new Float32Array(n * 3); for (let i = 0; i < P.length; i++) P[i] = p[i] / 16000; bobotTambahan(n, (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], si, sw, 255, rambut);
  for (let i = 0; i < n; i++) { const y = nr[i * 4 + 1]; nr[i * 4 + 1] = nr[i * 4 + 2]; nr[i * 4 + 2] = -y; } // arah permukaan tersimpan dengan sumbu tegak Z; di sini tegaknya Y
  const at = { position: new THREE.BufferAttribute(P, 3), normal: new THREE.BufferAttribute(nr, 4, true), uv: new THREE.BufferAttribute(u, 2, true), skinIndex: new THREE.BufferAttribute(si, 4), skinWeight: new THREE.BufferAttribute(sw, 4, true) };
  return [A, C].map(ix => { const G = new THREE.BufferGeometry(); for (const k in at) G.setAttribute(k, at[k]); G.setIndex(new THREE.BufferAttribute(ix, 1)); return G; });
}
export function ambilWarga(id) { if (ringan.on && IRIT[id]) return ambilWarga(IRIT[id]);
  if (!muat.has(id)) muat.set(id, (async () => { const sg = SERAGAM[id], d = sg ? sg[0] : sama[id] || id, [f, tk] = await Promise.all([import(`../model/o_${d}.js`), d === id || sg ? null : import(`../model/o_${id}.js`)]), dasar = d === id ? null : await ambilWarga(d);
    const map = await gambar((tk || f).t, sg?.[1]), mat = enhance(new THREE.MeshStandardMaterial({ map, color: '#dfd8d0', alphaTest: .45, roughness: .82, side: THREE.DoubleSide, envMapIntensity: .7 }), 'warga', { bump: 0, local: true, rim: .08 }); return { id, m: f.m, G: dasar ? dasar.G : bentuk(f, /ibu|mbak|nona|suster|adik/.test(d)), mat }; })().catch(e => { muat.delete(id); console.warn('warga', id, e); return null; }));
  return muat.get(id);
}
const LK = ['mas', 'mas2', 'mas3', 'pak', 'bapak', 'kemeja', 'montir', 'polo', 'haji', 'mas', 'kemeja', 'mas2'], PR = ['ibu', 'ibu2', 'ibu3', 'mbak', 'mbak2', 'nona', 'ibu', 'ibu2', 'ibu3', 'mbak2'];
const NAMA = { rani: 'ibu2', dafa: 'bocah', joko: 'satpam', tini: 'ibu', imron: 'haji', cici: 'mbak', eko: 'montir', sobri: 'haji', yuli: 'ibu3', budi: 'polo', sinta: 'nona', ani: 'ibu3', agus: 'mas', udin: 'montir', yanto: 'satpam', wulan: 'suster', darto: 'bapak', hendra: 'kemeja', nadia: 'ibu2', raka: 'mas3', citra: 'mbak2', tono: 'polo' };
export const GAYA = ['kemeja', 'mas2', 'haji', 'ibu3', 'mbak', 'mas3', 'mas', 'mbak2'];
// pilih karakter yang pantas untuk satu orang; angka acak menjaga pilihannya tetap
export function cocok(look, r = 0, id) { if (id && NAMA[id]) return NAMA[id]; if (look.warga) return look.warga; if (look.kid || (look.big || 1) > 1.1) return look.fem ? 'adik' : 'bocah'; const L = look.hijab ? ['ibu', 'ibu2', 'ibu3'] : look.fem ? PR.filter(k => !k.startsWith('ibu')) : look.hat === 'peci' ? ['haji'] : LK; return L[Math.floor(r * L.length) % L.length]; }
