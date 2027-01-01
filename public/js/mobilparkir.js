// Mobil parkir: model yang sama dengan mobil di jalan, digambar instanced per blok 240 m.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildMotor, mobilRamai } from './kendaraan.js';
export const N = [];
const L = [], KM = ['matic', 'matic', 'bebek', 'matic', 'sport'], JENIS = ['avanza', 'mpv2', 'lmpv', 'city', 'avanza', 'lmpv', 'krista', 'sedan', 'lmpv', 'mpv2', 'avanza'];
export const parkirkan = (f, x, z, c, ry = 0) => { const g = f.sub(x, 0, z, ry), n = L.length; L.push({ x: g.x, y: g.y, z: g.z, ry: g.ry, c, t: JENIS[(Math.abs(Math.round(g.x * 7 + g.z * 3)) + n) % 11] }); g.col(0, 0, 1.75, 4.2, 1.42); };
export const parkirMotor = (f, x, z, ry, c) => { const g = f.sub(x, 0, z, ry + .06); g.col(0, 0, .5, 1.5, .95); N.push({ x: g.x, y: g.y, z: g.z, ry: g.ry, c, t: KM[Math.abs(Math.round(g.x * 13 + g.z * 5)) % 5], k: g.B.cols[g.B.cols.length - 1] }); };
// Versi ringan: titik yang berdekatan (dan searah permukaannya) dilebur jadi satu, segitiga yang gepeng dibuang.
function ringkas(G, u, arah = true) { const A = G.attributes, P = A.position, Nn = A.normal, n = P.count, ke = new Int32Array(n), wakil = [], K = new Map(), h = (v) => Math.round(v / u);
  for (let i = 0; i < n; i++) { let k = h(P.getX(i)) + ',' + h(P.getY(i)) + ',' + h(P.getZ(i)); if (arah) { const x = Nn.getX(i), y = Nn.getY(i), z = Nn.getZ(i), a = Math.abs(x), b = Math.abs(y), c = Math.abs(z); k += b > a && b > c ? (y > 0 ? 'a' : 'b') : a > c ? (x > 0 ? 'c' : 'd') : z > 0 ? 'e' : 'f'; } let w = K.get(k); if (w === undefined) { K.set(k, w = wakil.length); wakil.push(i); } ke[i] = w; }
  const id = [], ada = new Set(), I = G.index, m = I ? I.count : n; for (let i = 0; i < m; i += 3) { const a = ke[I ? I.getX(i) : i], b = ke[I ? I.getX(i + 1) : i + 1], c = ke[I ? I.getX(i + 2) : i + 2]; if (a === b || b === c || a === c) continue; const q = [a, b, c].sort((x, y) => x - y).join(); if (ada.has(q)) continue; ada.add(q); id.push(a, b, c); }
  if (!id.length) return null; const g = new THREE.BufferGeometry(); for (const k of arah ? Object.keys(A) : ['position']) { const a = A[k], z = a.itemSize, o = new Float32Array(wakil.length * z); wakil.forEach((v, j) => { for (let q = 0; q < z; q++) o[j * z + q] = a.getComponent(v, q); }); g.setAttribute(k, new THREE.BufferAttribute(o, z)); } g.setIndex(id); return g; }
// bahan yang tidak tampak di layar, hanya menjatuhkan bayangan
const MB = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
const gabung = (L) => { const o = []; for (const g of L) { const P = g.attributes.position, I = g.index, n = I ? I.count : P.count; for (let i = 0; i < n; i++) { const v = I ? I.getX(i) : i; o.push(P.getX(v), P.getY(v), P.getZ(v)); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); return G; };
// Satu kolam per jenis kendaraan: tiap bingkai dipilih kendaraan mana yang tampak di kamera dan sedetail apa menurut jaraknya.
// Tidak ada lagi kelompok per petak, jadi jumlah panggilan gambar tetap sedikit walau parkiran penuh.
const KOLAM = [], FR = new THREE.Frustum(), MX = new THREE.Matrix4(), SP = new THREE.Sphere();
function kolam(scene, B, A, jr, dk, u, ub, r) {
  const n = A.length, k = { A, jr, dk, r, dekat: [], band: [] };
  const pita = (cap, L) => { const ma = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16), ca = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); ma.setUsage(THREE.DynamicDrawUsage); ca.setUsage(THREE.DynamicDrawUsage); const ms = L.map(([G, M, cat, bay]) => { const m = new THREE.InstancedMesh(G, M, 0); m.instanceMatrix = ma; if (cat) m.instanceColor = ca; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.userData.kolam = 1; if (bay) { m.castShadow = true; m.userData.noAO = true; } else { m.receiveShadow = true; if (M.transparent) m.renderOrder = 2; } scene.add(m); return m; }); const p = { cap, ma, ca, ms, n: 0, sg: -1 }; k.band.push(p); return p; };
  for (const b of B) if (b.J === undefined) { b.J = ringkas(b.G, u); b.J2 = ringkas(b.G, u * 2.4); }
  pita(Math.min(n, 48), B.map(b => [b.G, b.M, b.cat])); pita(Math.min(n, 320), B.filter(b => b.J).map(b => [b.J, b.M, b.cat]));
  B.bay ||= ringkas(gabung(B.filter(b => !b.M.transparent).map(b => b.G)), ub, false); pita(Math.min(n, 320), B.bay ? [[B.bay, MB, 0, 1]] : []); pita(Math.min(n, 320), B.filter(b => b.J2).map(b => [b.J2, b.M, b.cat])); KOLAM.push(k); }
const isiPita = (p, L) => { const n = Math.min(L.length, p.cap); let sg = n; for (let i = 0; i < n; i++) sg = (sg * 31 + L[i].no + 1) | 0; if (sg === p.sg) return; p.sg = sg; for (let i = 0; i < n; i++) { p.ma.array.set(L[i].mat.elements, i * 16); p.ca.array.set(L[i].rgb, i * 3); } for (const a of [p.ma, p.ca]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } for (const m of p.ms) { m.count = n; m.visible = n > 0; } };
let kt = 0; const L0 = [], L1 = [], L2 = [], L3 = [];
export function updKolam(C, P, luar, skala = 1, pindah, bay = 62) { const cari = pindah || ++kt % 8 === 0; if (luar) FR.setFromProjectionMatrix(MX.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse));
  for (const k of KOLAM) { if (cari) { k.dekat.length = L2.length = 0; if (luar) for (const o of k.A) { const d = Math.hypot(o.x - P.x, o.z - P.z); if (d > k.jr * skala || o.pakai) continue; o.d = d; k.dekat.push(o); if (d < bay) L2.push(o); } isiPita(k.band[2], L2); }
    L0.length = L1.length = L3.length = 0; if (luar) for (const o of k.dekat) { if (o.pakai) continue; SP.center.set(o.x, o.y + .7, o.z); SP.radius = k.r; if (!FR.intersectsSphere(SP)) continue; const d = Math.hypot(o.x - P.x, o.z - P.z); (d < k.dk && L0.length < k.band[0].cap ? L0 : d < k.dk * 3.2 ? L1 : L3).push(o); } isiPita(k.band[0], L0); isiPita(k.band[1], L1); isiPita(k.band[3], L3); } }
const siapkan = (A, mat) => { const c = new THREE.Color(); A.forEach((o, i) => { o.no = i; o.mat = mat(o); c.set(o.c); o.rgb = [c.r, c.g, c.b]; }); return A; }, perJenis = (L) => { const K = new Map(); for (const o of L) { if (!K.has(o.t)) K.set(o.t, []); K.get(o.t).push(o); } return K; };
// pisahkan bagian bercat dari bagian lain supaya warna tiap motor bisa beda dalam satu geometri
function bentukMotor(t) {
  { const g = buildMotor('#ffffff', t, { lite: 1 }), foto = [], lain = []; g.updateMatrixWorld(true); let ada = 0; g.traverse(o => { if (!o.isMesh || !o.material.map) return; ada = 1; (o.userData.foto ? foto : lain).push([o.geometry.clone().applyMatrix4(o.matrixWorld), o.material]); }); if (ada && t === 'matic') return [[foto, 2], [lain, 0]].map(([l, cat]) => ({ M: l[0][1], cat, G: mergeGeometries(l.map(q => q[0])) })); }
  const g = buildMotor('#ff00ff', t, { lite: 1, asli: 1 }), K = new Map(), c = new THREE.Color('#ff00ff'); g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh) return; const G = o.geometry.toNonIndexed().applyMatrix4(o.matrixWorld), n = G.attributes.position.count, C = G.attributes.color; for (const cat of [1, 0]) { const id = []; for (let i = 0; i < n; i += 3) { const p = C && C.getY(i) < .02 && C.getX(i) > .06 && Math.abs(C.getX(i) - C.getZ(i)) < .02; /* penanda cat, termasuk versi gelapnya */ if (!!p === !!cat) id.push(i, i + 1, i + 2); } if (!id.length) continue; const H = new THREE.BufferGeometry(); for (const k of Object.keys(G.attributes)) { if (k === 'uv') continue; const a = G.attributes[k], z = a.itemSize, out = new Float32Array(id.length * z); id.forEach((v, j) => { for (let q = 0; q < z; q++) out[j * z + q] = cat && k === 'color' ? C.getX(v) : [a.getX, a.getY, a.getZ, a.getW][q].call(a, v); }); H.setAttribute(k, new THREE.BufferAttribute(out, z)); } const kk = o.material.uuid + cat + Object.keys(H.attributes).sort().join(); if (!K.has(kk)) K.set(kk, { M: o.material, cat, L: [] }); K.get(kk).L.push(H); } });
  return [...K.values()].map(o => ({ M: o.M, cat: o.cat, G: mergeVertices(mergeGeometries(o.L)) }));
}
// motor parkir yang sedang dibawa pemain: gambar dan tabrakannya dimatikan, lalu dikembalikan
export function ambilMotor(o) { o.pakai = 1; if (o.k) { o.y01 = [o.k.y0, o.k.y1]; o.k.y0 = o.k.y1 = -99; } }
export function taruhMotor(o) { o.pakai = 0; if (o.k) [o.k.y0, o.k.y1] = o.y01; }
export function motorParkirSemua(scene, mutu = 1) { const P = {}, e = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  for (const [t, A] of perJenis(N)) kolam(scene, P[t] = bentukMotor(t), siapkan(A, o => new THREE.Matrix4().compose(new THREE.Vector3(o.x, o.y + .01, o.z), q.setFromEuler(e.set(0, o.ry, .1)), one)), [72, 92, 105][mutu], [7, 11, 24][mutu], .08, .17, 1.4);
  if (typeof window !== 'undefined') window.__bentuk = P, window.__motor = [N.length, Object.keys(P).length, Object.fromEntries(Object.entries(P).map(([t, l]) => [t, l.map(b => b.G.attributes.position.count)]))]; }
export function mobilParkir(scene, low, mutu = low ? 0 : 1) {
  motorParkirSemua(scene, mutu);
  const P = {}, q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const bentuk = (t) => { if (P[t]) return P[t]; const g = mobilRamai(t, '#ffffff', { lite: 1 }), out = [], roda = []; g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const w = o.parent !== g; const G = o.geometry.clone().applyMatrix4(o.matrixWorld); if (w) roda.push([G, o.material]); else out.push({ G, M: o.material, cat: o.userData.cat || o.geometry.attributes.aP && !o.material.transparent }); }); if (roda.length) out.push({ G: mergeGeometries(roda.map(r => r[0])), M: roda[0][1] }); return P[t] = out; };
  for (const [t, A] of perJenis(L)) kolam(scene, bentuk(t), siapkan(A, o => new THREE.Matrix4().compose(new THREE.Vector3(o.x, o.y, o.z), q.setFromAxisAngle(Y, o.ry), one)), [110, 140, 165][mutu], [14, 22, 36][mutu], .15, .32, 3.2);
  if (typeof window !== 'undefined') window.__ringkas = [...Object.entries(P), ...Object.entries(window.__bentuk || {})].map(([t, B]) => [t, B.map(b => [(b.G.index || b.G.attributes.position).count / 3, b.J ? b.J.index.count / 3 : 0]), B.bay ? B.bay.index.count / 3 : 0]);
  return L.length;
}
