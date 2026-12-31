// Karakter manusia dari Microsoft Rocketbox (lisensi MIT, (c) Microsoft Corporation), disederhanakan dan
// dipasang ke kerangka orang di game ini. Dimuat belakangan supaya game cepat terbuka.
import * as THREE from 'three';
import { enhance } from './core.js';
const muat = new Map(), sama = { ibu2: 'ibu', ibu3: 'ibu' };
const biner = (b) => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer;
async function gambar(t) { const b = new Blob([biner(t)], { type: 'image/webp' }); let im; try { im = await createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none' }); } catch { im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); } const x = new THREE.Texture(im); x.flipY = false; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; x.needsUpdate = true; return x; }
function bentuk({ m, g }) {
  const B = biner(g); let o = 0; const ambil = (T, n) => { const a = new T(B, o, n); o += a.byteLength; o += (4 - o % 4) % 4; return a; }, n = m.n, p = ambil(Int16Array, n * 3), nr = ambil(Int8Array, n * 4), u = ambil(Uint16Array, n * 2), si = ambil(Uint8Array, n * 4), sw = ambil(Uint8Array, n * 4), A = ambil(Uint16Array, m.a), C = ambil(Uint16Array, m.b); const P = new Float32Array(n * 3); for (let i = 0; i < P.length; i++) P[i] = p[i] / 16000;
  for (let i = 0; i < n; i++) { const y = nr[i * 4 + 1]; nr[i * 4 + 1] = nr[i * 4 + 2]; nr[i * 4 + 2] = -y; } // arah permukaan tersimpan dengan sumbu tegak Z; di sini tegaknya Y
  const at = { position: new THREE.BufferAttribute(P, 3), normal: new THREE.BufferAttribute(nr, 4, true), uv: new THREE.BufferAttribute(u, 2, true), skinIndex: new THREE.BufferAttribute(si, 4), skinWeight: new THREE.BufferAttribute(sw, 4, true) };
  return [A, C].map(ix => { const G = new THREE.BufferGeometry(); for (const k in at) G.setAttribute(k, at[k]); G.setIndex(new THREE.BufferAttribute(ix, 1)); return G; });
}
export function ambilWarga(id) {
  if (!muat.has(id)) muat.set(id, (async () => { const d = sama[id] || id, [f, tk] = await Promise.all([import(`../model/o_${d}.js`), d === id ? null : import(`../model/o_${id}.js`)]), dasar = d === id ? null : await ambilWarga(d);
    const map = await gambar((tk || f).t), mat = enhance(new THREE.MeshStandardMaterial({ map, color: '#dfd8d0', alphaTest: .45, roughness: .82, side: THREE.DoubleSide, envMapIntensity: .7 }), 'warga', { bump: 0, local: true, rim: .08 }); return { id, m: f.m, G: dasar ? dasar.G : bentuk(f), mat }; })().catch(e => { muat.delete(id); console.warn('warga', id, e); return null; }));
  return muat.get(id);
}
const LK = ['mas', 'mas2', 'mas3', 'pak', 'bapak', 'kemeja', 'montir', 'polo', 'haji', 'mas', 'kemeja', 'mas2'], PR = ['ibu', 'ibu2', 'ibu3', 'mbak', 'mbak2', 'nona', 'ibu', 'ibu2', 'ibu3', 'mbak2'];
const NAMA = { rani: 'ibu2', dafa: 'bocah', joko: 'satpam', tini: 'ibu', imron: 'haji', cici: 'mbak', eko: 'montir', sobri: 'haji', yuli: 'ibu3', budi: 'polo', sinta: 'nona', ani: 'ibu3', agus: 'mas', udin: 'montir', yanto: 'satpam', wulan: 'suster', darto: 'bapak', hendra: 'kemeja', nadia: 'ibu2', raka: 'mas3', citra: 'mbak2', tono: 'polo' };
export const GAYA = ['kemeja', 'mas2', 'haji', 'ibu3', 'mbak', 'mas3', 'mas', 'mbak2'];
// pilih karakter yang pantas untuk satu orang; angka acak menjaga pilihannya tetap
export function cocok(look, r = 0, id) { if (id && NAMA[id]) return NAMA[id]; if (look.warga) return look.warga; if (look.kid || (look.big || 1) > 1.1) return look.fem ? 'adik' : 'bocah'; const L = look.hijab ? ['ibu', 'ibu2', 'ibu3'] : look.fem ? PR.filter(k => !k.startsWith('ibu')) : look.hat === 'peci' ? ['haji'] : LK; return L[Math.floor(r * L.length) % L.length]; }
