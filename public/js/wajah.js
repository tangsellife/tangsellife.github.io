// Kepala manusia dipahat dengan SDF (tanpa aset luar): tengkorak, soket mata, hidung, bibir, rahang, telinga, rambut berlapis.
// Ruang kepala: titik nol di tengah garis mata, meter, +z ke depan, +y ke atas.
import * as THREE from 'three';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;

const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, G = (x, r) => Math.exp(-x * x / (r * r)), hyp = Math.hypot;
export const EYE = [.0315, 0, .0665], EB = .0122, HB = { jaw: 11, eL: 12, eR: 13, lL: 14, lR: 15, brow: 16, cL: 17, cR: 18 };
// tulang wajah: posisi relatif tulang kepala (kepala di y 1.44; titik mata di HY)
export const HY = 1.643, HZ = .012, NK = HY - 1.44;
export const FACE_BP = [[0, NK - .022, HZ - .008, 2], [EYE[0], NK, HZ + EYE[2], 2], [-EYE[0], NK, HZ + EYE[2], 2], [EYE[0], NK, HZ + EYE[2], 2], [-EYE[0], NK, HZ + EYE[2], 2], [0, NK + .02, HZ + .08, 2], [.026, NK - .068, HZ + .08, 2], [-.026, NK - .068, HZ + .08, 2]];

// ---------- SDF (satuan mm) ----------
const el = (x, y, z, cx, cy, cz, a, b, c) => { const X = (x - cx) / a, Y = (y - cy) / b, Z = (z - cz) / c, k = hyp(X, Y, Z), q = hyp(X / a, Y / b, Z / c); return q < 1e-9 ? -Math.min(a, b, c) : k * (k - 1) / q; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); return hyp(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - lerp(r0, r1, t); };
const un = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, sub = (a, b, k) => -un(-a, b, k);
function sdf(X, y, z) { const x = Math.abs(X);
  let d = el(x, y, z, 0, 30, -13, 73, 80, 91); d = un(d, el(x, y, z, 0, 40, 26, 58, 44, 52), 22);
  d = un(d, el(x, y, z, 0, -38, 17, 60, 68, 60), 26); d = un(d, el(x, y, z, 0, -93, 55, 19, 14, 20), 26);
  d = un(d, el(x, y, z, 42, -60, 14, 17, 24, 28), 28); d = un(d, el(x, y, z, 41, -27, 48, 19, 17, 17), 26);
  d = un(d, cap(x, y, z, 8, 15, 76, 40, 19, 62, 7.5, 6), 14); d = un(d, el(x, y, z, 0, -57, 62, 27, 21, 22), 18); d = un(d, el(x, y, z, 30, -52, 52, 18, 20, 16), 20);
  d = un(d, cap(x, y, z, 0, -90, -16, 0, -190, -30, 45, 50), 20);
  d = sub(d, el(x, y, z, 31, -1, 92, 16, 9.5, 17), 11); // soket
  d = un(d, hyp(x - 31.5, y, z - 66.5) - 13.5, 5); // kelopak
  d = un(d, cap(x, y, z, 0, 8, 78, 0, -30, 91, 4.6, 7), 11); d = un(d, el(x, y, z, 0, -36, 93.5, 9.2, 8.2, 9), 6); d = un(d, el(x, y, z, 12.6, -40, 84, 6.6, 6.4, 8.2), 6);
  d = sub(d, el(x, y, z, 6.3, -47.5, 92, 3.5, 4.6, 5.2), 2.5); d = sub(d, cap(x, y, z, 18.5, -40, 86, 21, -46, 84, 2.2, 1.4), 5);
  d = sub(d, cap(x, y, z, 0, -50, 91, 0, -56, 91.5, 1.8, 1.6), 5);
  d = un(d, cap(x, y, z, 4, -63.6, 82.8, 23, -67.4, 71.5, 4.3, 1.8), 3.6); d = un(d, cap(x, y, z, 0, -73.8, 80.6, 19, -70.2, 71.5, 5.6, 2.4), 3.8);
  d = sub(d, cap(x, y, z, 0, -83.5, 84.5, 16, -81, 79, 3.6, 2), 9); d = sub(d, cap(x, y, z, 20, -40, 86, 31, -66, 75, 1.8, 1.6), 9);
  d = sub(d, cap(x, y, z, 0, -68.5, 93, 26, -68.7, 78, 1, 1.6), 2.4);
  return d; }
const CY = -20, EM = -29.75; // pusat sinar & elevasi garis mulut
function cast(a, e) { const ce = Math.cos(e), dx = Math.sin(a) * ce, dy = Math.sin(e), dz = Math.cos(a) * ce; let r = 170; if (dy < -.3) r = Math.min(r, 178 / -dy); for (let i = 0; i < 60; i++) { const d = sdf(dx * r, CY + dy * r, dz * r); if (d < .04 || r < 25) break; r -= d * .72; } const x = dx * r, y = CY + dy * r, z = dz * r, h = .35, n = [sdf(x + h, y, z) - sdf(x - h, y, z), sdf(x, y + h, z) - sdf(x, y - h, z), sdf(x, y, z + h) - sdf(x, y, z - h)], L = hyp(...n) || 1; return [x / 1e3, y / 1e3, z / 1e3, n[0] / L, n[1] / L, n[2] / L]; }
function castH(a, y) { const dx = Math.sin(a), dz = Math.cos(a), cz = lerp(-8, -30, clamp((-90 - y) / 100, 0, 1)); let q = 95; for (let i = 0; i < 50; i++) { const d = sdf(dx * q, y, cz + dz * q); if (d < .04 || q < 15) break; q -= d * .75; } const x = dx * q, z = cz + dz * q, h = .35, n = [sdf(x + h, y, z) - sdf(x - h, y, z), sdf(x, y + h, z) - sdf(x, y - h, z), sdf(x, y, z + h) - sdf(x, y, z - h)], L = hyp(...n) || 1; return [x / 1e3, y / 1e3, z / 1e3, n[0] / L, n[1] / L, n[2] / L]; }
const D2R = Math.PI / 180, LOD = [[88, 13, 44, 15, 6], [44, 7, 20, 8, 4], [22, 4, 10, 4, 2]];
const heads = [];
function head(l) { if (heads[l]) return heads[l]; const [nu, r0, r1, r2, r3] = LOD[l], es = []; for (let i = 0; i < r0; i++) es.push([lerp(89, 36, i / r0), 0]); for (let i = 0; i <= r1; i++) es.push([lerp(36, EM + .06, i / r1), 0]); for (let i = 0; i <= r2; i++) es.push([lerp(EM - .06, -52, (i / r2) ** 1.15), 1]); for (let i = 1; i <= r3; i++) es.push([-52 - i, 1, i / r3]);
  const p = [], n = [], m = [], id = [], s = nu + 1; let row = [], prow; for (const [e, k, tn] of es) { prow = tn ? prow : row; row = []; for (let j = 0; j <= nu; j++) { const t = j / nu * 2 - 1, a = Math.PI * (.3 * t + .7 * t * t * t), c = tn ? castH(a, lerp(prow[j] * 1e3, -205, tn)) : cast(a, e * D2R); row.push(c[1]); if (j === nu) { const b = (es.indexOf(es.find(q => q[0] === e))) * s * 3; c[0] = p[b]; c[1] = p[b + 1]; c[2] = p[b + 2]; c[3] = n[b]; c[4] = n[b + 1]; c[5] = n[b + 2]; } p.push(c[0], c[1], c[2]); n.push(c[3], c[4], c[5]); m.push(k); } }
  for (let r = 0; r < es.length - 1; r++) for (let j = 0; j < nu; j++) { const a = r * s + j, b = a + s; id.push(a, b, a + 1, a + 1, b, b + 1); } return heads[l] = { p, n, m, id }; }

// ---------- identitas: melenturkan kepala rata-rata ----------
const KEY = ['w', 'jaw', 'chin', 'noseW', 'noseL', 'noseH', 'lip', 'mouth', 'eyeS', 'eyeX', 'brow', 'cheek', 'fat', 'fore'];
export function randomFace(r) { const f = {}; for (const k of KEY) f[k] = +((r() + r() - 1) * 1.15).toFixed(2); f.id = Math.floor(r() * 1e4); return f; }
function warp(f, fem, kid) { const v = (k) => f[k] || 0, W = 1 + v('w') * .045 - fem * .025 + kid * .03, J = v('jaw') * .1 - fem * .11 - kid * .1, F = v('fat') + kid * .9;
  return (x, y, z) => { const ax = Math.abs(x), sg = x < 0 ? -1 : 1, fr = ss(.0, .05, z); let X = x, Y = y, Z = z; { const nk = ss(-.095, -.135, y), q = 1 - (.06 + fem * .11 + kid * .16 - v('fat') * .06) * nk; X *= q; Z = (z + .02) * q - .02; }
    const jw = ss(-.02, -.08, y) * ss(-.15, -.115, y); X *= W * (1 + J * jw) ; X += sg * F * .0035 * G(y + .045, .03) * ss(.02, .05, ax); Z += F * .002 * G(y + .05, .03) * G(ax - .035, .02) * fr;
    Y += (v('chin') * -.005 + fem * .004 + kid * .012) * ss(-.07, -.1, y) * ss(-.135, -.11, y) * ss(.01, .06, z); Z += (v('chin') * .003 - fem * .0015) * G(y + .098, .018) * G(x, .03) * fr;
    const no = G(x, .021) * G(y + .032, .026) * ss(.07, .082, z); X *= 1 + (v('noseW') * .13 - fem * .11) * G(y + .042, .014) * G(x, .022) * ss(.07, .08, z); Z += (v('noseH') * .0035 - fem * .001 - kid * .004) * no; Y += v('noseL') * -.0028 * G(y + .042, .012) * G(x, .02) * ss(.074, .084, z); Y += kid * .003 * G(y + .042, .014) * G(x, .02) * fr;
    const li = G(x, .028) * G(y + .0685, .009) * fr; Y += (y + .0685) * (v('lip') * .28 + fem * .16) * li; Z += (v('lip') * .0012 + fem * .0013) * li; X *= 1 + (v('mouth') * .07 - fem * .05 - kid * .06) * G(y + .0685, .014) * G(x, .035) * fr;
    X += sg * v('eyeX') * .0013 * G(ax - .0315, .02) * G(y, .02) * fr; const E = G(ax - .0315, .019) * G(y, .015) * fr, es = v('eyeS') * .07 + fem * .07 + kid * .16; X += (ax - .0315) * sg * es * E; Y += y * es * 1.2 * E;
    Y += (v('brow') * .0022 + fem * .0014) * G(y - .021, .009) * fr; Z -= (fem * .0022 + kid * .003) * G(y - .017, .012) * fr * ss(.05, .07, z); X += sg * v('cheek') * .0022 * G(y + .02, .02) * G(ax - .055, .025); Z += v('cheek') * .0014 * G(y + .022, .015) * G(ax - .042, .018) * fr;
    Z += v('fore') * .0035 * G(y - .06, .03) * fr; Y += kid * .006 * ss(.03, .1, y); Z += kid * .004 * G(y - .055, .035) * fr; return [X, Y, Z]; }; }

function weights(x, y, z, m) { const ax = Math.abs(x), low = ss(-.055, -.092, y), out = ss(.013, .027, ax); let j = lerp(m, low, out) * ss(-.03, .035, z) * ss(-.15, -.115, y); const c = .85 * G(ax - .026, .012) * G(y + .067, .013) * ss(.04, .06, z), b = .9 * G(y - .021, .01) * ss(.004, .014, ax) * (1 - ss(.045, .058, ax)) * ss(.04, .06, z), nk = ss(-.1, -.15, y) * .85;
  const o = [[HB.jaw, j * (1 - c * .5)], [x > 0 ? HB.cL : HB.cR, c], [HB.brow, b], [1, nk]].filter(q => q[1] > .01).sort((p, q) => q[1] - p[1]).slice(0, 3); let t = o.reduce((s, q) => s + q[1], 0); if (t > 1) { o.forEach(q => q[1] /= t); t = 1; } o.unshift([2, 1 - t]); while (o.length < 4) o.push([0, 0]); return o; }

// garis rambut: tinggi minimum rambut menurut sudut dari depan (derajat)
const HL = (st) => st === 'f' ? [[0, .06], [30, .058], [50, .044], [66, .02], [80, -.02], [100, -.045], [180, -.075]] : st === 'mundur' ? [[0, .078], [22, .085], [40, .083], [58, .05], [70, .012], [78, -.014], [88, .004], [102, .012], [116, -.025], [180, -.058]] : [[0, .061], [28, .062], [45, .054], [60, .034], [70, .008], [78, -.02], [86, .002], [101, .012], [114, -.03], [180, -.062]];
const pl = (t, a) => { for (let i = 1; i < t.length; i++) if (a <= t[i][0]) { const k = (a - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return lerp(t[i - 1][1], t[i][1], k * k * (3 - 2 * k)); } return t[t.length - 1][1]; };

// S: penampung kulit badan (Skin) dengan push(v): {p,c,b,C,P,Q}
export function kepala(S, o, l) {
  const { skin, hair = '#17120f', fem = 0, hijab, hat, glasses, beard = 0, kid = 0, face = {} } = o, H = head(l), wp = warp(face, fem ? 1 : 0, kid ? 1 : 0), age = o.age || 0, grey = o.grey || 0, brow = face.brow || 0, st = o.rambut ?? (fem ? 'panjang' : ['belah', 'crop', 'cepak', 'jambul', 'ikal', 'mundur'][(face.id || 0) % (age > .4 ? 6 : 5)]), hc = new THREE.Color(hair).lerp(new THREE.Color('#b9b4ac'), grey), sk = new THREE.Color(skin), id = (face.id || 0) % 97 / 97;
  const P = (part) => [part, grey, beard, fem ? 1 : 0], Q = (m) => [age, brow, m, id], base = S.count(), N = H.m.length; const put = (x, y, z, col, w, C, part, m, n) => S.v([x, y + HY, z + HZ], col, w, C, P(part), Q(m), n);
  // kulit wajah: normal SDF + selisih akibat lenturan
  const wpos = new Float32Array(N * 3), wa = wp; for (let i = 0; i < N; i++) wpos.set(wa(H.p[i * 3], H.p[i * 3 + 1], H.p[i * 3 + 2]), i * 3);
  const nrm = (pos) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(H.id); g.computeVertexNormals(); return g.attributes.normal.array; }, n1 = nrm(wpos), n0 = H.n0 ||= nrm(new Float32Array(H.p));
  for (let i = 0; i < N; i++) { const x = H.p[i * 3], y = H.p[i * 3 + 1], z = H.p[i * 3 + 2], j = i * 3, n = [0, 1, 2].map(k => H.n[j + k] + n1[j + k] - n0[j + k]); put(wpos[j], wpos[j + 1], wpos[j + 2], sk, weights(x, y, z, H.m[i]), [x, y, z], 1, H.m[i], n); } S.idx(H.id, base);
  const patch = (nu, nv, fn) => { const b = S.count(); for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) fn(u / nu, v / nv); const id2 = []; for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const a = v * (nu + 1) + u, c = a + nu + 1; id2.push(a, c, a + 1, a + 1, c, c + 1); } S.idx(id2, b); };
  // bola mata + kelopak berkedip
  const es = 1 + (face.eyeS || 0) * .03 + (fem ? .02 : 0) + (kid ? .07 : 0); for (const d of [1, -1]) { const [ex, ey, ez] = [d * EYE[0], EYE[1], EYE[2]], c = wp(ex, ey, .0801), cx = c[0], cy = c[1], cz = ez + c[2] - .0801, eb = d > 0 ? HB.eL : HB.eR, lb = d > 0 ? HB.lL : HB.lR, ne = [22, 12, 8][l];
    patch(ne, ne * .6 | 0, (u, v) => { const a = (u - .5) * 3.0, e = (.5 - v) * 2.9, n = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; const cor = 1 + .055 * ss(.86, 1, n[2]); put(cx + n[0] * EB * es * cor, cy + n[1] * EB * es * cor, cz + n[2] * EB * es * cor, sk, [[eb, 1], [0, 0], [0, 0], [0, 0]], [n[0], n[1], n[2]], 3, 0, n); });
    if (l < 2) patch(14, 6, (u, v) => { const a = (u - .5) * 2.7, e = lerp(1.75, .42, v), R = .01315 * es, n = [Math.sin(a) * Math.cos(e * .999), Math.sin(e), Math.cos(a) * Math.cos(e)]; put(cx + n[0] * R, cy + n[1] * R, cz + n[2] * R, sk, [[lb, 1], [0, 0], [0, 0], [0, 0]], [u, v, 0], 4, 0, n); }); }
  // telinga
  if (!hijab) for (const d of [1, -1]) { const w0 = wp(d * .0715, -.014, -.008), nr = [9, 6, 4][l], na = [20, 12, 8][l]; const b = S.count(), id2 = []; for (let r = 0; r <= nr; r++) for (let k = 0; k <= na; k++) { const a = k / na * 6.2832, q = r / nr, up = Math.sin(a), bk = -Math.cos(a), R = .0165 * (1 + .12 * up) + .013 * Math.abs(up) * (up > 0 ? 1.08 : .92), rad = R * Math.min(q * 1.12, 1), hx = .0065 + .0052 * G(q - .86, .13) * (up < -.55 ? .3 : 1) - .0075 * G(q - .28, .24) + .0028 * G(q - .6, .1) * (bk > -.2 ? 1 : 0), y = up * rad, z = bk * rad * .82 * -1, out = hx * (q >= 1 ? .1 : 1) + .0055 * q * Math.max(0, bk) + .001; const yy = y, zz = -z * -1; const shade = 1 - .38 * G(q - .28, .2) - .16 * G(q - .73, .07); put(w0[0] + d * out - d * .0015, w0[1] + yy, w0[2] - bk * rad * .8 - .004 - y * .22, sk.clone().multiplyScalar(shade), [[2, 1], [0, 0], [0, 0], [0, 0]], [d * .09, -.014 + y, -.03], 1, 0, null); }
    for (let r = 0; r < nr; r++) for (let k = 0; k < na; k++) { const a = r * (na + 1) + k, c = a + na + 1; d > 0 ? id2.push(a, a + 1, c, a + 1, c + 1, c) : id2.push(a, c, a + 1, a + 1, c, c + 1); } S.idx(id2, b); for (let r = 0; r <= nr; r++) (S.seam ||= []).push([b + r * (na + 1), b + r * (na + 1) + na]); }
  // rambut: kulit berlapis (shell) di atas kepala
  const nu = [56, 32, 20][l], nv = [26, 16, 10][l], lay = [6, 3, 2][l]; const shell = (thick, dens, part, k, n, eMin) => patch(nu, nv, (u, v) => { const a = (u - .5) * 6.2832, e = lerp(90, eMin, v) * D2R, c = cast2(a, e); const [x, y, z, nx, ny, nz] = c, w = wp(x, y, z), D = dens(x, y + .004 * gel(x, y, z, 330), z, Math.abs(a) / D2R), t = thick(x, y, z, a, e) * ss(-.05, .9, D) * (.12 + .88 * k / n); put(w[0] + nx * t, w[1] + ny * t, w[2] + nz * t, hc, [[2, 1], [0, 0], [0, 0], [0, 0]], [x, y, z], part, 0, [nx, ny, nz]); const L = S.count() - 1; S.set(L, D, k / n, part === 5 ? 1 : 0); });
  var gel = (x, y, z, s) => Math.sin(x * s + 1.3) * Math.sin(y * s * 1.1 + 4) * Math.sin(z * s * .9 + 2 + id * 20);
  if (!hijab) { const tb = HL(fem ? 'f' : st), dn = (x, y, z, a) => ss(-.004, .009, y - pl(tb, a)), cl = hat ? (y) => 1 - ss(.012, .03, y) * .9 : () => 1, T = { belah: .027, crop: .02, cepak: .0055, jambul: .036, ikal: .024, mundur: .008, panjang: .016, bob: .018, kuncir: .009 }[st] || .015, sd = { cepak: .004, crop: .006, jambul: .0055, mundur: .006 }[st] || (fem ? .013 : .009);
    const th = (x, y, z, a) => { const top = ss(.02, .085, y); let t = lerp(sd, T, top); if (st === 'jambul') t *= .75 + .7 * ss(.0, .06, z) * top; if (st === 'belah' || st === 'panjang') t *= 1 - .45 * G(x - .024, .005) * ss(.03, .07, y) * ss(-.06, .01, z); if (st === 'ikal') t *= 1 + .45 * gel(x, y, z, 260); t *= 1 + .22 * gel(x, y, z, 95) + .14 * gel(x, y, z, 210); return Math.max(.001, t * cl(y)); }; for (let k = 1; k <= lay; k++) shell(th, dn, 2, k, lay, -47);
    if (fem && !hat) rambutPanjang(st); }
  function rambutPanjang(st) { const pan = st === 'bob' ? .17 : .27; if (st === 'kuncir') { patch(12, 12, (u, v) => { const a = u * 6.283, r = .021 * Math.sin(Math.min(1, v * 1.4 + .25) * 1.57) * (1 - v * .55), y = .035 - v * .23, z = -.115 - .05 * Math.sin(v * 2.2); put(Math.cos(a) * r, y, z + Math.sin(a) * r, hc, [[2, 1 - v * .5], [1, v * .5], [0, 0], [0, 0]], [u * .3, v * .3, 0], 2, 0, [Math.cos(a), 0, Math.sin(a)]); S.set(S.count() - 1, 1 - ss(.86, 1.05, v), .5, 2); }); return; }
    for (let k = 0; k < (l ? 1 : 3); k++) patch([34, 20, 12][l], [16, 9, 6][l], (u, v) => { const a = lerp(-2.42, 2.42, u) + Math.PI, y = lerp(.045, .045 - pan, v), sp = 1 + .12 * v - k * .05, fl = .006 * Math.sin(u * 44 + k * 2) * v, rx = (.083 + fl) * sp, rz = (.1 + fl) * sp, x = Math.sin(a) * rx, z = Math.cos(a) * rz * lerp(1, .82, v) - .012 - .012 * v; const w = ss(.35, 1, v) * .75; put(x, y, z, hc, [[2, 1 - w], [1, w], [0, 0], [0, 0]], [u * .55, v * .3, k], 2, 0, [Math.sin(a), .1, Math.cos(a)]); S.set(S.count() - 1, (1 - ss(.8, 1.06, v + .08 * Math.sin(u * 37))) * ss(0, .06, Math.min(u, 1 - u)), .25 + k * .1, 2); }); }
  if (beard > .45 && !fem) { const dj = (x, y, z) => { const ax = Math.abs(x), chin = ss(-.074, -.084, y) * ss(-.125, -.108, y) * ss(.0, .03, z), side = o.jenggot === 2 ? ss(-.03, -.05, y - (ax - .05) * .9) * ss(-.112, -.095, y) * ss(.03, .05, ax) * ss(-.004, .012, z) * .62 : 0, mus = G(y + .0555, .0052) * (1 - ss(.02, .03, ax)) * ss(.06, .075, z); return Math.max(chin * (o.jenggot === 2 ? 1 : 1 - ss(.018, .03, ax)), side, mus) * (y > -.077 && y < -.0595 && ax < .026 ? 0 : 1); }; for (let k = 1; k <= Math.min(lay, 4); k++) patchFace(dj, .0065, k, Math.min(lay, 4)); }
  function patchFace(D, t, k, n) { const b = S.count(), map = new Map(), id2 = []; for (let i = 0; i < H.id.length; i += 3) { const q = [H.id[i], H.id[i + 1], H.id[i + 2]]; if (!q.some(v => D(H.p[v * 3], H.p[v * 3 + 1], H.p[v * 3 + 2]) > .08)) continue; for (const v of q) { let m = map.get(v); if (m == null) { m = map.size; map.set(v, m); const x = H.p[v * 3], y = H.p[v * 3 + 1], z = H.p[v * 3 + 2], d = D(x, y, z), T2 = (.0006 + t * k / n) * d; put(wpos[v * 3] + H.n[v * 3] * T2, wpos[v * 3 + 1] + H.n[v * 3 + 1] * T2, wpos[v * 3 + 2] + H.n[v * 3 + 2] * T2, hc, weights(x, y, z, H.m[v]), [x, y, z], 2, 0, [H.n[v * 3], H.n[v * 3 + 1], H.n[v * 3 + 2]]); S.set(S.count() - 1, d, k / n, 0); } id2.push(m); } } S.idx(id2, b); }
  // hijab: kain mengikuti kepala, bukaan wajah dipotong halus di shader
  if (hijab) { const hj = new THREE.Color(hijab); patch([64, 36, 20][l], [34, 18, 11][l], (u, v) => { const a = (u - .5) * 6.2832, e = lerp(90, -64, v) * D2R, [x, y, z, nx, ny, nz2] = cast2(a, e), w = wp(x, y, z), aa = Math.abs(a) / D2R; let t = .0085 + .004 * ss(.03, .1, y) + .012 * ss(60, 110, aa) * ss(-.06, 0, y) * ss(.07, .02, y); const fr = ss(100, 40, aa); t += .006 * ss(-.05, -.1, y); t += .0016 * Math.sin(aa * .22 + y * 120) * ss(35, 70, aa); t += .002 * Math.sin(y * 260 + aa * .05) * fr * ss(-.07, -.1, y); put(w[0] + nx * t, w[1] + ny * t, w[2] + nz2 * t, hj, [[2, 1 - ss(-.1, -.15, y) * .5], [1, ss(-.1, -.15, y) * .5], [0, 0], [0, 0]], [x, y, z], 6, 0, null); }); S.auto(S.last); }
  if (glasses) { const c0 = wp(.0315, .0, .08), gx = c0[0], gz = .0915 + (c0[2] - .08), rg = { col: new THREE.Color('#141516'), w: [[2, 1], [0, 0], [0, 0], [0, 0]] }; const G2 = (g) => S.gg(g.translate(0, HY - .003, HZ), '#141516'); const seg = l ? 14 : 30; for (const d of [1, -1]) { const pts = []; for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832, c = Math.cos(a), s2 = Math.sin(a), e = .72; pts.push(new THREE.Vector3(d * gx + Math.sign(c) * Math.abs(c) ** e * .0238, Math.sign(s2) * Math.abs(s2) ** e * .0185, gz - .006 * Math.abs(d * gx + c * .0238) / .05 - .002)); } G2(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), seg, .00135, 5, true)); const e0 = wp(d * .0725, .0, 0); G2(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(d * (gx + .0238), .005, gz - .008), new THREE.Vector3(d * (Math.abs(e0[0]) + .0045), .005, .05), new THREE.Vector3(d * (Math.abs(e0[0]) + .0035), .004, -.004), new THREE.Vector3(d * (Math.abs(e0[0]) + .001), -.016, -.024)]), l ? 6 : 14, .0014, 5)); } G2(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-gx + .0235, .004, gz - .003), new THREE.Vector3(0, .0065, gz + .001), new THREE.Vector3(gx - .0235, .004, gz - .003)]), 6, .0013, 5)); }
}
// versi cast bergrid kasar yang disimpan (rambut & hijab dipakai banyak orang)
const cc = new Map(); function cast2(a, e) { const k = Math.round(a * 1e3) + '_' + Math.round(e * 1e3); let v = cc.get(k); if (!v) { v = cast(a, e); if (v[2] > .055 && v[1] < .03 && v[1] > -.1) { const f = Math.min(v[2], .086); v = [v[0], v[1], f, ...v.slice(3)]; } cc.set(k, v); } return v; }

// ---------- shader ----------
export const VHEAD = 'attribute vec3 aC;attribute vec4 aP;attribute vec4 aQ;varying vec3 vC;varying vec4 vPt;varying vec4 vQ;\n', VERT = 'vC=aC;vPt=aP;vQ=aQ;';
export const FHEAD = 'varying vec3 vC;varying vec4 vPt;varying vec4 vQ;float gSk=0.,gEy=0.,gHr=0.;\n';
export const KULIT = /* glsl */`
int pt=int(vPt.x+.5);vec3 c=vC;float ax=abs(c.x),fem=vPt.w,age=vQ.x;vec3 hcol=mix(vec3(.018,.013,.010),vec3(.40,.38,.35),vPt.y);
if(pt==0){float n=vnoise(P*420.),px=abs(P.x);float kaki=smoothstep(.93,.9,P.y)*step(px,.185),lng=smoothstep(.158,.172,px)*(1.-kaki),bdn=(1.-kaki)*(1.-lng);
 float w=fbm(vec3(P.x*7.,P.y*13.,P.z*7.));float tarik=P.y*(2.6*sign(P.x));
 float l1=abs(fbm(vec3(P.x*8.+tarik,P.y*2.4,P.z*8.)+3.)-.5),l2=abs(fbm(vec3(P.x*15.-tarik*1.6,P.y*4.5,P.z*13.)+7.)-.5);
 float jatuh=bdn*(.35+.65*smoothstep(1.32,1.,P.y));float lip=(1.-smoothstep(0.,.075,l1))*jatuh+(1.-smoothstep(0.,.06,l2))*.45*jatuh;
 float ket=bdn*smoothstep(.1,.16,px)*smoothstep(1.2,1.3,P.y)*smoothstep(1.42,1.34,P.y);lip+=ket*(1.-smoothstep(0.,.35,abs(sin((P.y*1.1+px*1.3)*58.+w*5.))))*.6;
 float gel=sin(P.y*165.+fbm(P*vec3(14.,6.,14.))*13.);float lutut=exp(-pow(abs((P.y-.5)/.055),2.))+exp(-pow(abs((P.y-.13)/.05),2.))*1.25+exp(-pow(abs((P.y-.84)/.045),2.))*.6;lip+=kaki*lutut*smoothstep(.45,1.,gel)*.8;
 lip+=lng*(smoothstep(.5,1.,sin(P.y*120.+w*9.+P.z*30.))*.5);
 float jht=0.;jht=max(jht,bdn*(1.-smoothstep(.0008,.002,abs(P.y-.925))));jht=max(jht,lng*step(1.2,P.y)*(1.-smoothstep(.0008,.002,abs(P.y-1.268))));jht=max(jht,kaki*(1.-smoothstep(.0012,.0028,abs(P.z+.004)))*step(.1,P.y));
 float setik=step(.42,fract((P.x+P.z)*150.));
 C*=.9+.1*n+.14*w;C*=1.-.3*clamp(lip,0.,1.);C*=1.-.34*jht*(.5+.5*setik);
 C*=mix(1.,(.88+.2*vnoise(vec3((P.x+P.y)*900.,(P.y-P.x)*260.,P.z*700.)))*(1.+.34*smoothstep(-.02,.09,P.z)*exp(-pow(abs((P.y-.68)/.13),2.))),kaki);
 H=n*.16-lip*7.5+w*2.5-jht*1.2;R=.04;}
else if(pt==1){gSk=1.;R=-.2;C*=vec3(.66,.59,.55);float po=vnoise(P*900.),bl=fbm(P*38.);
 C*=.96+.12*bl;C=mix(C,C*vec3(1.05,.96,.94),.35*fbm(P*14.));H=po*.32+vnoise(P*2200.)*.12;
 if(c.y>-.2&&c.z>.0){
  float s=sign(c.x);vec2 e=vec2(ax-.0315,c.y);e.y-=e.x*.09;float k=e.x/(e.x<0.?.0146:.0152);float g=max(0.,1.-k*k);float yu=.0037*pow(abs(g),.72)*(1.+.08*fem),yl=-.0033*pow(abs(g),.85);
  float fz=smoothstep(.045,.06,c.z);float din=min(yu-e.y,e.y-yl);if(fz>.5&&abs(k)<1.&&din>0.)discard;
  float du=e.y-yu,dl=yl-e.y;float near=smoothstep(1.25,.95,abs(k))*fz;
  C*=1.-.72*near*smoothstep(.0011+.0007*fem*smoothstep(-.3,.9,k),.0002,abs(du));C*=1.-.34*near*smoothstep(.0008,.0,abs(dl));C=mix(C,C*vec3(1.12,.82,.78),near*smoothstep(.0016,.0004,dl)*step(0.,dl)*.6);
  float cr=du-(.0030+.0009*fem)*(.45+.55*g);C*=1.-.3*near*smoothstep(.0008,.0,abs(cr));C*=mix(vec3(1.),vec3(.86,.8,.8),near*smoothstep(.004,.0,du)*step(0.,du)*(.45+.5*fem));
  C*=mix(vec3(1.),vec3(.84,.79,.80),fz*exp(-dot(e-vec2(-.003,-.010),e-vec2(-.003,-.010))/.00011)*(.5+.5*age));
  // alis
  float t=clamp((ax-.0095)/.043,0.,1.);float yb=.0182+.0062*sin(t*2.35)-.0012*t+vQ.y*.0006;float th=(.0052-.0016*fem+.0008*vQ.y)*(1.-.68*t)*smoothstep(-.02,.12,(ax-.0095)/.043);float bd=abs(c.y-yb);float st=vnoise(vec3((ax*.8+(c.y-yb)*(1.4-t*2.4))*1500.,(c.y-yb)*260.,s*7.));
  float bm=smoothstep(th*1.25,th*.35,bd)*smoothstep(1.0,.9,t)*step(.0095,ax+.0005);bm*=smoothstep(.12,.55,st+.35*smoothstep(th,.0,bd));C=mix(C,mix(hcol,C*.35,.25),bm*fz*.93);H+=bm*st*1.2;
  // bibir
  float yc=c.y+.0683+.35*c.x*c.x*0.;float lu=.0072*pow(max(0.,1.-pow(ax/.0262,2.)),.8);lu*=1.-.17*exp(-pow(abs(ax/.0032),2.))+.06*exp(-pow(abs((ax-.0065)/.003),2.));float ll=.0098*pow(max(0.,1.-pow(ax/.0238,2.)),.75);float mz=smoothstep(.055,.065,c.z);
  float lm=(yc>0.?smoothstep(lu+.0005,lu-.0007,yc):smoothstep(ll+.0006,ll-.0010,-yc))*mz*step(ax,.0265);vec3 lc=mix(C*vec3(.86,.60,.58),vec3(.44,.115,.105)*(.55+1.05*dot(C,vec3(.4))),.18+.42*fem);float wr=vnoise(vec3(c.x*900.,c.y*120.,2.));C=mix(C,lc*(.86+.2*wr)*(yc>0.?.86:1.04),lm*(.88));R+=lm*(.12-.1*fem);H+=lm*wr*.8;
  C*=1.-.5*mz*smoothstep(.0013,.0,abs(yc))*step(ax,.0275);C*=1.-.3*mz*exp(-(pow(abs(ax-.0272),2.)+yc*yc)/.0000045);
  float mh=length(dFdx(vWP)+dFdy(vWP))/max(abs(dFdx(vQ.z))+abs(dFdy(vQ.z)),1e-4),mo1=smoothstep(.0012,.0035,mh);if(vQ.z>.03&&vQ.z<.97&&mz>.5&&mo1>.01){float q=vQ.z;vec3 mo=vec3(.055,.012,.012);float tw=.5+.5*cos(c.x*760.);float up=smoothstep(.44,.40,q)*smoothstep(.022,.018,ax);mo=mix(mo,vec3(.52,.49,.44)*(.72+.28*smoothstep(.0,.25,tw)),up);float to=smoothstep(.62,.8,q)*smoothstep(.02,.012,ax);mo=mix(mo,vec3(.36,.11,.11),to*.8);C=mix(C,mo,smoothstep(.0275,.0245,ax)*mo1);gSk=.3;}
  // hidung, pipi, kerutan
  C=mix(C,C*vec3(1.13,.88,.84),.55*exp(-(ax*ax+pow(abs(c.y+.036),2.))/.00022)*fz+(.42+.3*fem)*exp(-(pow(abs(ax-.043),2.)+pow(abs(c.y+.030),2.))/.00034)*fz);
  float ns=exp(-(pow(abs(ax-.0064),2.)/.0000085+pow(abs(c.y+.0462),2.)/.0000062))*smoothstep(.082,.086,c.z);C*=1.-.8*ns;
  float al=exp(-pow(abs((length(vec2(ax-.0125,c.y+.0395))-.0072)/.0009),2.))*step(.0125,ax)*smoothstep(.07,.075,c.z);C*=1.-.25*al;
  float nl=exp(-pow(abs((ax-.0195-(-.042-c.y)*.40)/(.0027)),2.))*smoothstep(-.074,-.064,c.y)*smoothstep(-.038,-.046,c.y)*fz;C*=1.-(.05+.20*age)*nl;H-=nl*age*2.5;
  float fw=exp(-pow(abs((fract((c.y+c.x*c.x*3.)*105.)-.5)/.10),2.))*smoothstep(.034,.042,c.y)*smoothstep(.068,.058,c.y)*smoothstep(.048,.03,ax);C*=1.-.20*age*fw;H-=fw*age*3.;
  float cf=exp(-pow(abs((fract((c.y-(ax-.05)*.0)*260.+(ax-.05)*70.*sign(c.y+.002))-.5)/.14),2.))*exp(-(pow(abs(ax-.053),2.)/.00003+pow(abs(c.y+.001),2.)/.00009));C*=1.-.32*age*cf;
  // bayangan cukur / jenggot tipis
  float jz=smoothstep(-.050,-.060,c.y+max(0.,ax-.045)*-.8)*smoothstep(-.128,-.112,c.y)*(1.-lm)*smoothstep(-.02,.02,c.z);jz*=1.-.75*smoothstep(.012,.0,abs(ax-.034))*smoothstep(-.078,-.066,c.y);float sb=smoothstep(.52,.75,vnoise(P*1500.));C=mix(C,mix(hcol,C*.55,.55),jz*(1.-fem)*clamp(vPt.z,0.,1.)*(.22+.55*sb));
  float ml=smoothstep(.0011,.0007,length(vec2(c.x-(vQ.w-.5)*.09,c.y+.02+fract(vQ.w*7.)*.05)));C=mix(C,vec3(.07,.035,.025),ml*step(.55,fract(vQ.w*13.))*.8);
 }}
else if(pt==2){float D=vQ.x,k=vQ.y,md=vQ.z;vec3 q=c;float s1,s2;if(md>1.5){s1=vnoise(vec3(q.x*520.,q.y*9.,q.z*3.+vQ.w*9.));s2=vnoise(vec3(q.x*150.,q.y*5.,q.z*5.));}else{vec3 cr=q-vec3(.012,.1,-.03);float an=atan(cr.x,cr.z),rd=length(cr);s1=vnoise(vec3(cos(an)*42.,sin(an)*42.,rd*34.)+q*60.);s2=vnoise(vec3(cos(an)*13.,sin(an)*13.,rd*22.));s1=mix(s1,vnoise(q*vec3(900.,260.,900.)),.35);}
 float a=D*1.25-(.18+k*.62);if(s1*.72+s2*.28>a+.42*(1.-k*.4)*D+ (1.-D)*-.1)discard;
 C=hcol*(.3+.6*k)*(.5+.85*s1*(.5+.5*s2));gHr=1.;R=-.06+.15*s2;H=s1*2.2;}
else if(pt==3){vec3 n=normalize(c);float d=length(n.xy);float an=atan(n.y,n.x);float ir=.575,pu=.23;float fb=vnoise(vec3(cos(an)*9.,sin(an)*9.,d*5.))*.6+vnoise(vec3(cos(an)*26.,sin(an)*26.,d*9.))*.4;
 vec3 sc=mix(vec3(.60,.565,.53),vec3(.62,.36,.31),smoothstep(.55,1.05,abs(n.x)+.12*vnoise(n*22.))*.55);float v2=smoothstep(.46,.5,abs(vnoise(n*vec3(9.,26.,9.))));sc=mix(sc,vec3(.6,.25,.22),.05*v2);
 vec3 i1=mix(vec3(.040,.016,.007),vec3(.21,.095,.038),smoothstep(.18,.46,d)*(.35+.9*fb));i1*=1.-.55*smoothstep(.40,.475,d);vec3 ey=mix(i1,sc,smoothstep(ir-.02,ir+.025,d));ey=mix(vec3(.004),ey,smoothstep(pu-.02,pu+.03,d));if(n.z<0.)ey=sc;
 ey*=mix(1.,.42,smoothstep(.02,.42,n.y))*mix(1.,.75,smoothstep(-.12,-.34,n.y));C=ey;R=-.74;gEy=1.;}
else if(pt==4){gSk=1.;C*=.86;R=-.25;C*=1.-.8*smoothstep(.93,.99,c.y);}
else if(pt==6){float yy=c.y;float lx=(c.x)/.0605,ly=(yy+.022)/(yy>-.022?.081:.0905);float o=length(vec2(pow(abs(lx),1.12),abs(ly)));if(c.z>-.005&&o<1.)discard;float hm=smoothstep(1.07,1.04,o)*step(-.005,c.z);C*=1.-.18*hm*smoothstep(1.0,1.03,o);float n=vnoise(P*520.);float w=fbm(P*vec3(16.,30.,16.));C*=.86+.1*n+.16*w;H=n*.2+w*5.;R=.1;}
else{C*=.9+.1*vnoise(P*30.);R=-.45;}
`;
export const LAMPU = /* glsl */`
if(gSk>.0){float dl=dot(reflectedLight.directDiffuse,vec3(.33));float wr=smoothstep(.0,.35,dl)*smoothstep(1.2,.3,dl);outgoingLight+=diffuseColor.rgb*vec3(.30,.09,.05)*wr*.3*gSk;float f2=pow(1.-clamp(dot(V,NN),0.,1.),2.5);outgoingLight+=diffuseColor.rgb*vec3(.5,.2,.12)*f2*.35*gSk*dot(uSky,vec3(.33));}
if(gEy>.5){vec3 rr=reflect(-V,NN);vec3 vr=(viewMatrix*vec4(rr,0.)).xyz;float hl=pow(max(0.,dot(normalize(vr),normalize(vec3(-.32,.55,.77)))),420.);outgoingLight+=vec3(1.1)*hl*(.35+1.2*dot(uSky,vec3(.33)));}
if(gHr>.5){vec3 tt=normalize(cross(NN,vec3(.0,.0,1.))+1e-4);float sh=pow(max(0.,1.-pow(dot(normalize(cross(NN,tt)),normalize(V+vec3(0.,1.,0.))),2.)),24.);outgoingLight+=vec3(.05,.045,.04)*sh*dot(uSky,vec3(.6));}
`;
