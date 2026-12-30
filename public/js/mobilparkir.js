// Mobil parkir: model yang sama dengan mobil di jalan, digambar instanced per blok 240 m.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildCar, buildMotor } from './kendaraan.js';
const L = [], N = [], KM = ['matic', 'matic', 'bebek', 'matic', 'sport'], JENIS = ['mpv', 'suv', 'city', 'sedan', 'mpv'];
export const parkirkan = (f, x, z, c, ry = 0) => { const g = f.sub(x, 0, z, ry), n = L.length; L.push({ x: g.x, y: g.y, z: g.z, ry: g.ry, c, t: JENIS[(Math.abs(Math.round(g.x * 7 + g.z * 3)) + n) % 5] }); g.col(0, 0, 1.75, 4.2, 1.42); };
export const parkirMotor = (f, x, z, ry, c) => { const g = f.sub(x, 0, z, ry + .06); N.push({ x: g.x, y: g.y, z: g.z, ry: g.ry, c, t: KM[Math.abs(Math.round(g.x * 13 + g.z * 5)) % 5] }); g.col(0, 0, .5, 1.5, .95); };
// pisahkan bagian bercat dari bagian lain supaya warna tiap motor bisa beda dalam satu geometri
function bentukMotor(t) {
  const g = buildMotor('#ff00ff', t, { lite: 1 }), K = new Map(), c = new THREE.Color('#ff00ff'); g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh) return; const G = o.geometry.toNonIndexed().applyMatrix4(o.matrixWorld), n = G.attributes.position.count, C = G.attributes.color; for (const cat of [1, 0]) { const id = []; for (let i = 0; i < n; i += 3) { const p = C && Math.abs(C.getX(i) - c.r) < .01 && Math.abs(C.getY(i) - c.g) < .01 && Math.abs(C.getZ(i) - c.b) < .01; if (!!p === !!cat) id.push(i, i + 1, i + 2); } if (!id.length) continue; const H = new THREE.BufferGeometry(); for (const k of Object.keys(G.attributes)) { if (k === 'uv') continue; const a = G.attributes[k], z = a.itemSize, out = new Float32Array(id.length * z); id.forEach((v, j) => { for (let q = 0; q < z; q++) out[j * z + q] = cat && k === 'color' ? 1 : [a.getX, a.getY, a.getZ, a.getW][q].call(a, v); }); H.setAttribute(k, new THREE.BufferAttribute(out, z)); } const kk = o.material.uuid + cat + Object.keys(H.attributes).sort().join(); if (!K.has(kk)) K.set(kk, { M: o.material, cat, L: [] }); K.get(kk).L.push(H); } });
  return [...K.values()].map(o => ({ M: o.M, cat: o.cat, G: mergeVertices(mergeGeometries(o.L)) }));
}
export function motorParkirSemua(scene) { const P = {}, K = new Map(), m4 = new THREE.Matrix4(), e = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color(); for (const o of N) { const k = Math.floor(o.x / 160) + ',' + Math.floor(o.z / 160) + ',' + o.t; if (!K.has(k)) K.set(k, []); K.get(k).push(o); }
  for (const [k, A] of K) { const t = k.split(',')[2]; for (const b of P[t] ||= bentukMotor(t)) { const m = new THREE.InstancedMesh(b.G, b.M, A.length); A.forEach((o, i) => { m.setMatrixAt(i, m4.compose(new THREE.Vector3(o.x, o.y + .01, o.z), q.setFromEuler(e.set(0, o.ry, .1)), one)); if (b.cat) m.setColorAt(i, c.set(o.c)); }); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.computeBoundingSphere(); scene.add(m); } }
  if (typeof window !== 'undefined') window.__motor = [N.length, K.size, Object.fromEntries(Object.entries(P).map(([t, l]) => [t, l.map(b => b.G.attributes.position.count)]))]; }
export function mobilParkir(scene, low) {
  motorParkirSemua(scene);
  const P = {}, K = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  const bentuk = (t) => { if (P[t]) return P[t]; const g = buildCar(t, '#ffffff', { lite: 1 }), out = [], roda = []; g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const w = o.parent !== g; const G = o.geometry.clone().applyMatrix4(o.matrixWorld); if (w) roda.push([G, o.material]); else out.push({ G, M: o.material, cat: o.userData.cat || o.geometry.attributes.aP && !o.material.transparent }); }); if (roda.length) out.push({ G: mergeGeometries(roda.map(r => r[0])), M: roda[0][1] }); return P[t] = out; };
  for (const o of L) { const k = Math.floor(o.x / 240) + ',' + Math.floor(o.z / 240) + ',' + o.t; if (!K.has(k)) K.set(k, []); K.get(k).push(o); }
  for (const [k, A] of K) for (const b of bentuk(k.split(',')[2])) { const m = new THREE.InstancedMesh(b.G, b.M, A.length); A.forEach((o, i) => { m.setMatrixAt(i, m4.compose(new THREE.Vector3(o.x, o.y, o.z), q.setFromAxisAngle(Y, o.ry), one)); if (b.cat) m.setColorAt(i, c.set(o.c)); }); m.castShadow = !b.M.transparent; m.receiveShadow = true; m.matrixAutoUpdate = false; if (b.M.transparent) m.renderOrder = 2; m.computeBoundingSphere(); scene.add(m); }
  return L.length;
}
