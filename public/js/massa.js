// Blok permukiman, kawasan industri, dan kantong hijau di belakang jalan. Kerapatan per petak 38 m diturunkan dari
// peta OpenStreetMap; rumahnya instanced per blok 240 m supaya ringan di HP.
import * as THREE from 'three';
import { M, hipG, prismG, rnd } from './core.js';
import { H8, kolam } from './halaman.js';
const PETA = 'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhr..hhhhhrhhhhh/hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.hhhhhrhhhhr/hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh/.hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh/hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhrhhh.rhhhhh/hh.rhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhrhrhhhhhh/hhhhhhhhhhhhhhhhhhrhhhhhhhhhhhhhhhhhhhhhr.hhhhhhhh/hhhhhhhhhhhhhhhhhhhhhhhhhhhhrhhhhhhhhhhhhhhhhhhhhh/hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.hhhhhhhhhhhhh/.hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhrrhhrhhrhhhh/..rhhhhhhhhhhhhhhrhhhhhhrhhhhhhhhhhhhhhhhhhhr.hhhh/hh.rhhhhhhhhhhhhhhhhhhhr.hhhhhhhhhhhhhhhhh.h.hhhhh/hh.rhhhhhhhhhhhh.rrhhhhhhhhhhhhhhhhhhhhhhhrrrhhrrh/hr.hhhhhhhhhhhhhrrrhhhhhhhhhhhhhhhhhhhhhhhr.rhrhhh/r.rhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.hhhhhr.rhrhhh/hhhhhhhhhhhhhhhhhhhhhhhhhhhh.hhhhrhr.hhrrrhrhhhhrh/hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhrr..hrhhhhhhhhh.h/hhhhhhhhhhhhhhrhrrhhhhhhhhrhhhhhhhh.rhhhhhhhhrhh.h/hhhhhhhhhhrhhhrhhhhhhhhhhhhhhhhhhhhhhr...hh.hhhrrh/hhhhhhhhhhhrhhhhhhhhhhhhhhhhhhrhhhhhhrr..hrrrhhhhh/hhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.h..rrr....r.rhhhhhh/hhhhhhhhhhhhhhhhhhhhrhhhhhhhhhhhr.rhrr.rr..rhhhhhh/hhhhhhhhhhhhhhhhhhhhrrhhh...hhhhh..r...h.rhhhhhhhh/hhhhhhhhhhhhhhhhhhhhr.hhh...hhhh.......h.rhhhhhhhh/hhhhhhhhhhhhhhhhhhhhh.rhh...hhhhr.....hhhhhhhhhhhh/hhhhhhhhhhhhhhhhhhrhh..hh...hhhr.r.rr.rhhhhhhhhhhh/hhhhhhhhhhhhrppppppp...hhhhhhh.rr..h..hhhhhhhhhhhh/hhhhhhhhhhhh.pppppp....hhhhhhhr.h..rhh.rrhhhhhhhrr/hhhhhhhhhhhhhpppppppp..hhhhhhhhhhh.rhhr..hhhhhhhhh/hhhhhhhhhhhhhpppppppp..hhhhhhhhhhhrrhhh..rhhhhhhhh/hhhhhhhhhhhhhppp..ppp..hhhhhhhhhhhhhhh....hhhhhhhh/hhhhhhhhhhhhhpppppppp..hhrhhhhhhhhhhhrh..rrhhhhhhh/hhhhhh.hhhhhhpppppppp..rhhhhhhhhhhhhhhh..rhhhhhhhh/hhhhhhhhhhhhhppppppp...hrhhhhhhhhhhhhhhr..rhrhhhhh/hhhhhhhhhhhhhppppppp...hhhhhhhhhhhhhhhh.r..hhhhhhh/hhhhhh.rhhhh..rhrrrr...hhhhhhhhhhhhhhrhr.hrrhhr.hh/hhhhhhrhhhh...hhhhhr...hhhhhhhhhhhhhh.hhhhhhrh..hh/hhhhhhr.hhhr..hhrrh.....rhhhhhhhhhhhhhhhhhhhhh..hh/rrrrrrrrrrrhrrrhhhrhh...hhrrhhhhhhhhhr.rhhhhhhr..r/rrrrrrrrrrrhhrrhhhhhh...hhhhrrhhhhhhhrrhhhhhhhhhrh/rrrrrrrrrrrhhhhhhhhhhhhhrhhr...hhhrhhhhh..hh.rh.hh/.rrrrrrrr.rhhhhhhhhhhhhhhhh....rhhhhhhhh.rhh..rrrr/..rrrrrrr...rrhhhhhhhh..hhhr...hhrhhhhhh.rhhh..hhh/r.rrrrrrrrrrrhhhhhhhhhhhhhhhrrhhhhhhhhhhrrhhhhrhhh/..rrrrrrrrr...rhhhhhhhhhhhhrrhhhhhhhhhhhhhrhhrrrhh/..rrrrrrrrrh.rhhhhhhhhhhhh...hhhhhhhhhhhhhrhh.hr.h/r.......rrrhhhh..hhhhhhhhhr.rhhhhhhhhhhhhrhhr....h/rrrrr.....rhhrhr.hhhhhhhhhhhhhhhhhhhhhhrhrhh.....h/rrrrrr....rhhhhhhhhhhhh..rhhhhhhhhhhhhhhrhr......h/rrrrrrrr...rhhhhhhhhhhr..rhhhhrhhhhhhhhr.hrh.....h'.split('/'); // h rapat, r jarang, . hijau, p industri
export const petakAt = (x, z) => PETA[Math.min(49, Math.max(0, Math.floor((z + 950) / 38)))][Math.min(49, Math.max(0, Math.floor((x + 950) / 38)))];

// gabung bidang/kotak jadi satu geometri berwarna: [geometri, warna, x, y, z, sx, sy, sz, ry, rx]; muka rumah ke +z
const susun = (L) => {
  const P = [], N = [], C = [], I = [], c = new THREE.Color(), m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), n3 = new THREE.Matrix3();
  for (const [g, col, x, y, z, sx, sy, sz, ry = 0, rx = 0] of L) {
    m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, 0, 'YXZ')), new THREE.Vector3(sx, sy, sz)); n3.getNormalMatrix(m); c.set(col);
    const p = g.attributes.position, n = g.attributes.normal, b = P.length / 3;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); }
    if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < p.count; i++) I.push(b + i);
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); return G;
};
const bid = new THREE.PlaneGeometry(1, 1), kot = new THREE.BoxGeometry(1, 1, 1), PI = Math.PI;
const dinding4 = (w, h, d) => [[bid, '#fff', 0, h / 2, 0, w, h, 1], [bid, '#fff', 0, h / 2, -d, w, h, 1, PI], [bid, '#fff', w / 2, h / 2, -d / 2, d, h, 1, PI / 2], [bid, '#fff', -w / 2, h / 2, -d / 2, d, h, 1, -PI / 2]];
const jendela = (L) => ({ rangka: L.map(([x, y, z, w, h, ry = 0]) => [bid, '#e0dcd2', x, y, z, w + .22, h + .22, 1, ry]), kaca: L.map(([x, y, z, w, h, ry = 0]) => [bid, '#33454d', x + Math.sin(ry) * .02, y, z + Math.cos(ry) * .02, w, h, 1, ry]) });
const J1 = jendela([[-2, 1.55, .025, 1.7, 1.25], [2.3, 1.55, .025, 1.3, 1.25], [1.8, 1.7, -8.625, 1.1, .9, PI]]);
const J2 = jendela([[-1.8, 4.9, .025, 1.5, 1.3], [1.7, 4.9, .025, 1.7, 1.3], [-1.6, 4.9, -9.025, 1.1, .9, PI], [1.6, 1.6, -9.025, 1.1, .9, PI], [3.625, 4.9, -4, 1, .9, PI / 2]]);
const J3 = jendela([[-1.85, 1.5, .025, .8, 1.1], [.65, 1.5, .025, .8, 1.1], [3.15, 1.5, .025, .8, 1.1], [1.8, 1.7, -8.625, 1.1, .9, PI]]), J4 = jendela([[-1.9, 1.6, .025, 1.6, 1.3], [1.8, 4.9, .025, 1.5, 1.3], [-1.6, 4.9, -9.025, 1.1, .9, PI]]);
const TIPE = [
  { w: 7.6, d: 8.6, h: 3.1, kc: J1.kaca, at: [[hipG, '#fff', 0, 3.1, -4.1, 8.8, 1.9, 10.2]],
    dd: [...dinding4(7.6, 3.1, 8.6), ...J1.rangka, [bid, '#8d8577', 0, .05, 1.2, 7.6, 2.4, 1, 0, -PI / 2], [bid, '#6b4a30', .3, 1.05, .03, .95, 2.1, 1], [bid, '#5f6e6a', -1.6, 1.05, -8.63, .9, 2.1, 1, PI], [kot, '#c9c4ba', -3.7, .55, 2.3, .2, 1.1, .2], [kot, '#c9c4ba', 3.7, .55, 2.3, .2, 1.1, .2], [kot, '#b5afa3', -2, .35, 2.35, 3.2, .7, .12]] },
  { w: 7.2, d: 9, h: 6.5, kc: J2.kaca, at: [[prismG, '#fff', 0, 6.5, -4.3, 8.2, 1.8, 10.4]],
    dd: [...dinding4(7.2, 6.5, 9), ...J2.rangka, [bid, '#8d8577', 0, .05, 1.2, 7.2, 2.4, 1, 0, -PI / 2], [kot, '#d5d2c8', 0, 3.3, .5, 7.2, .16, 1.1], [kot, '#c9c5bb', 0, 3.8, 1, 7.2, .7, .08], [bid, '#5b4634', 2.2, 1.05, .03, 1, 2.1, 1], [bid, '#8f979a', -1.4, 1.3, .03, 3.4, 2.5, 1]] },
  // petakan kontrakan: tiga pintu berjejer, teras seng
  { w: 7.6, d: 8.6, h: 3.1, kc: J3.kaca, at: [[kot, '#b9b4a8', 0, 3.3, -3.9, 8.2, .1, 10.4, 0, .07]],
    dd: [...dinding4(7.6, 3.1, 8.6), ...J3.rangka, [bid, '#9a9488', 0, .05, 1.2, 7.6, 2.4, 1, 0, -PI / 2], ...[-2.9, -.4, 2.1].flatMap((x, i) => [[bid, ['#3f6f8a', '#5a8a5a', '#8a5a3a'][i], x, 1.05, .03, .85, 2.05, 1], [kot, '#c9c4ba', x + 1.72, 1.55, .6, .1, 3.1, 1.2]]), [kot, '#8f979a', 0, 2.72, 1.1, 7.7, .05, 2.3, 0, .12], ...[-3.7, 0, 3.7].map(x => [kot, '#6d7376', x, 1.3, 2.15, .07, 2.6, .07])] },
  // rumah bata dua lantai yang belum selesai diplester
  { w: 7.2, d: 9, h: 6.5, kc: J4.kaca, at: [[kot, '#a9a59b', 0, 6.6, -4.3, 7.8, .2, 9.8], ...[-3.3, 0, 3.3].flatMap(x => [[kot, '#a9a59b', x, 7.1, -.3, .24, .9, .24], [kot, '#a9a59b', x, 7.1, -8.4, .24, .9, .24]])],
    dd: [...dinding4(7.2, 6.5, 9), ...J4.rangka, [bid, '#9d988c', 0, .05, 1.2, 7.2, 2.4, 1, 0, -PI / 2], [kot, '#c9c4ba', 0, 3.3, .3, 7.3, .24, .8], [kot, '#c9c4ba', 0, 6.3, .04, 7.3, .3, .12], ...[-3.5, 0, 3.5].map(x => [kot, '#c9c4ba', x, 3.25, .04, .26, 6.5, .12]), [bid, '#5b4634', 1.9, 1.05, .03, 1, 2.1, 1], [kot, '#8a6a42', -1.8, 5.1, .1, 1.7, 1.4, .05]] }];
// Rincian rumah, hanya digambar saat pemain dekat: kusen, teralis, pagar geser, kanopi, tandon, AC, jemuran, pot.
const tab = new THREE.CylinderGeometry(.5, .5, 1, 8), bola = new THREE.IcosahedronGeometry(.5, 0), CREM = '#f1ede2', BESI = '#2b2f31', SENG = '#8f979a';
const kus = (x, y, z, w, h, n = 1, ter = 0) => { const L = [[kot, '#bdb8ac', x, y - h / 2 - .14, z + .09, w + .36, .07, .2], [kot, CREM, x, y + h / 2 + .06, z + .05, w + .26, .1, .1], [kot, CREM, x - w / 2 - .06, y, z + .05, .1, h + .1, .1], [kot, CREM, x + w / 2 + .06, y, z + .05, .1, h + .1, .1]]; for (let i = 1; i <= n; i++) L.push([kot, CREM, x - w / 2 + w * i / (n + 1), y, z + .045, .06, h, .05]); if (ter) for (let u = -w / 2 + .12; u < w / 2; u += .19) L.push([kot, BESI, x + u, y, z + .11, .018, h, .018]); return L; };
const pagar = (x0, x1, z, h) => { const L = [[kot, BESI, (x0 + x1) / 2, h, z, x1 - x0, .05, .05], [kot, BESI, (x0 + x1) / 2, .14, z, x1 - x0, .06, .05]]; for (let x = x0 + .06; x < x1; x += .2) L.push([kot, BESI, x, h / 2 + .06, z, .022, h - .1, .022]); return L; };
const pot = (x, z, s = 1, c = '#a5512f', d = '#4f7a34') => [[tab, c, x, .14 * s, z, .28 * s, .28 * s, .28 * s], [bola, d, x, .48 * s, z, .46 * s, .52 * s, .46 * s]];
const jemur = (x, y, z, w) => { const L = [[kot, '#c9cdcf', x, y, z, w, .025, .025], [kot, '#c9cdcf', x - w / 2, y / 2, z, .03, y, .03], [kot, '#c9cdcf', x + w / 2, y / 2, z, .03, y, .03]]; ['#c4483a', '#e9e6dc', '#3f6fa8', '#d9a83a', '#5a6b72'].forEach((c, i) => L.push([kot, c, x - w / 2 + (i + .6) * w / 5.2, y - .3 - (i % 2) * .06, z, w / 6.6, .58 + (i % 2) * .14, .03])); return L; };
const unitAC = (x, y, z) => [[kot, '#e4e6e4', x, y, z, .78, .54, .28], [tab, '#4a4f52', x - .1, y, z + .15, .4, .02, .4, 0, PI / 2], [kot, '#8d9294', x, y - .3, z, .7, .04, .3]];
const tandon = (x, y, z, c) => [[kot, '#8d9294', x, y - .05, z, 1.1, .08, 1.1], ...[[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]].map(([a, b]) => [kot, '#8d9294', x + a, y - .7, z + b, .07, 1.3, .07]), [tab, c, x, y + .55, z, .98, 1.1, .98], [tab, c, x, y + 1.13, z, .5, .12, .5]];
const kanopi = (x, y, z, w, d, c) => [[kot, c, x, y, z, w, .05, d, 0, .1], [kot, BESI, x, y - .14, z + d / 2 - .06, w, .09, .05], [kot, BESI, x - w / 2 + .05, y / 2 - .1, z + d / 2 - .1, .06, y - .16, .06], [kot, BESI, x + w / 2 - .05, y / 2 - .1, z + d / 2 - .1, .06, y - .16, .06]];
const muka1 = (w, h, d) => [[kot, '#77736a', 0, .19, .02, w + .06, .38, .07], [kot, '#77736a', -w / 2, .19, -d / 2, .07, .38, d], [kot, '#77736a', w / 2, .19, -d / 2, .07, .38, d], [kot, SENG, w / 2 - .14, h / 2, .07, .08, h, .08]];
const pintuR = (x) => [[kot, CREM, x - .53, 1.08, .05, .09, 2.2, .1], [kot, CREM, x + .53, 1.08, .05, .09, 2.2, .1], [kot, CREM, x, 2.2, .05, 1.15, .09, .1], [kot, '#c9cdcf', x + .34, 1, .07, .04, .22, .05], [kot, '#4a3222', x, 1.5, .045, .62, .7, .02], [kot, '#4a3222', x, .6, .045, .62, .7, .02], [kot, '#9b9484', x, .07, .4, 1.5, .14, .7]];
const RINCI = [[
  [...muka1(7.6, 3.1, 8.6), ...kus(-2, 1.55, .02, 1.7, 1.25, 2, 1), ...kus(2.3, 1.55, .02, 1.3, 1.25, 1), ...pintuR(.3), ...kanopi(.6, 2.62, .95, 5, 1.9, '#7f8a8e'), ...pagar(-.35, 3.6, 2.36, 1.15), [kot, '#e6e1d4', 0, 3.04, 1, 8.8, .17, .05], ...tandon(-2.4, 4.7, -7, '#d9822b'), ...unitAC(3.3, 2.4, .2), ...pot(-3.1, .5), ...pot(-2.6, .55, .8, '#39434a', '#6b9042'), ...pot(1.2, .5, .7, '#e8e4da', '#4f8a34'), ...jemur(-2.2, 1.55, 1.6, 2.2), [kot, '#dfe3e0', 1.2, 1.7, .05, .26, .34, .1], [kot, '#2f5fa8', -.55, 1.8, .04, .26, .18, .02], [kot, '#c9cdcf', 2.4, 5.4, -2, .04, 2, .04], [kot, '#c9cdcf', 2.4, 6.2, -2, .9, .03, .03], [kot, '#c9cdcf', 2.4, 5.95, -2, .6, .03, .03]],
  [...muka1(7.6, 3.1, 8.6), ...kus(-2, 1.55, .02, 1.7, 1.25, 1), ...kus(2.3, 1.55, .02, 1.3, 1.25, 1, 1), ...pintuR(.3), ...kanopi(-1.9, 2.5, 1.1, 3.4, 2.2, '#3f6f9c'), ...pagar(-.35, 3.6, 2.36, 1.05), [kot, '#7a5a42', 0, 3.04, 1, 8.8, .17, .05], [kot, '#8a6240', -2, .44, .75, 1.7, .07, .42], [kot, '#8a6240', -2, .75, .52, 1.7, .32, .05], [kot, '#6b4a32', -2.7, .22, .75, .07, .44, .38], [kot, '#6b4a32', -1.3, .22, .75, .07, .44, .38], ...pot(3.2, .5, 1.1), ...pot(2.7, .6, .8, '#2f5f9c', '#7fae4a'), ...pot(2.2, .55, .7), ...pot(-3.4, 1.9, 1.2, '#8d8577', '#5c8a3a'), [tab, '#7fb4d6', 1.15, .24, .4, .26, .44, .26], [tab, '#7fb4d6', 1.45, .24, .45, .26, .44, .26], [tab, '#c4442c', 3.3, .25, 1.6, .4, .5, .4], [kot, '#dfe3e0', -.75, 1.7, .05, .26, .34, .1], [tab, SENG, -3, 3.6, .4, .7, .06, .7, 0, 1.1]]
], [
  [...muka1(7.2, 6.5, 9), ...kus(-1.8, 4.9, .02, 1.5, 1.3, 1), ...kus(1.7, 4.9, .02, 1.7, 1.3, 2), ...pintuR(2.2), ...[.4, .8, 1.2, 1.6, 2, 2.4].map(y => [kot, '#7d8588', -1.4, y, .05, 3.4, .03, .03]), [kot, CREM, -1.4, 2.6, .06, 3.6, .1, .1], [kot, BESI, 0, 4.5, 1, 7.1, .05, .05], ...[-3.4, -1.7, 0, 1.7, 3.4].map(x => [kot, BESI, x, 4.32, 1, .05, .36, .05]), ...kanopi(-1.4, 2.95, 1.6, 4.2, 2.4, '#8f979a'), ...pagar(-3.5, 3.5, 2.7, 1.3), ...unitAC(.1, 3.75, .3), ...pot(3.1, .6, 1, '#39434a'), ...pot(-3.3, 1.2, .9), [kot, '#e6e1d4', 0, 6.42, .9, 8.2, .16, .05], ...tandon(1.8, 7.9, -7, '#c9cdcf'), [kot, '#dfe3e0', 1.45, 1.7, .05, .26, .34, .1], [kot, '#ffe9bf', 2.2, 2.45, .12, .2, .12, .16]],
  [...muka1(7.2, 6.5, 9), ...kus(-1.8, 4.9, .02, 1.5, 1.3, 2, 1), ...kus(1.7, 4.9, .02, 1.7, 1.3, 1), ...pintuR(2.2), ...[-2.6, -1.8, -1, -.2].map(x => [kot, '#6b7174', x, 1.3, .05, .04, 2.5, .03]), [kot, '#5b6064', -1.4, 2.62, .06, 3.6, .14, .12], [kot, '#8a5a3a', 2.2, 5.6, .3, .1, 1.7, .5], [kot, '#8a5a3a', -3.3, 4.9, .3, .1, 3, .5], ...['#c4483a', '#e9e6dc', '#3f6fa8', '#d9a83a'].map((c, i) => [kot, c, -.5 + i * .42, 4.55, .95, .36, .6 + (i % 2) * .1, .04]), [kot, '#c9cdcf', .1, 4.88, .95, 2.1, .03, .03], ...pagar(-3.5, 3.5, 2.7, 1.15), ...unitAC(3.1, 5.9, .2), ...pot(3.1, .6, 1.1, '#a5512f', '#7a9a3a'), ...pot(2.9, 1.3, .8), [kot, '#6b4a3a', 0, 6.42, .9, 8.2, .16, .05], ...tandon(-1.8, 7.9, -7, '#2b5fae'), [kot, '#dfe3e0', 1.45, 1.7, .05, .26, .34, .1]]
], [
  [...muka1(7.6, 3.1, 8.6), ...pot(-2.1, .5, .8), ...pot(.4, .5, .7, '#39434a'), [kot, '#dfe3e0', -3.45, 1.7, .05, .26, .34, .1], [kot, '#dfe3e0', -.95, 1.7, .05, .26, .34, .1], [kot, '#dfe3e0', 1.55, 1.7, .05, .26, .34, .1], ...jemur(1.2, 1.6, 1.9, 3), [tab, '#4caf50', 3.3, .18, .5, .3, .34, .3], [kot, '#8a6240', -2, .42, 1.5, 1.2, .06, .34], [kot, '#6b4a32', -2.5, .2, 1.5, .06, .4, .3], [kot, '#6b4a32', -1.5, .2, 1.5, .06, .4, .3], ...tandon(2.4, 4.9, -6.6, '#d9822b')],
  [...muka1(7.6, 3.1, 8.6), ...jemur(-2, 1.6, 1.9, 2.6), ...pot(3, .5, 1), ...pot(2.6, .6, .7, '#2f5f9c'), [kot, '#dfe3e0', -3.45, 1.7, .05, .26, .34, .1], [kot, '#dfe3e0', -.95, 1.7, .05, .26, .34, .1], [tab, '#7fb4d6', .6, .22, .4, .28, .44, .28], [tab, '#c4442c', -.2, .22, 1.7, .4, .44, .4], [kot, '#f3b61f', .8, 2.05, .06, .7, .3, .02], ...tandon(-2.4, 4.9, -6.6, '#2b5fae')]
], [
  [...muka1(7.2, 6.5, 9), ...pintuR(1.9), ...kus(-1.9, 1.6, .02, 1.6, 1.3, 1, 1), ...[-3.3, 0, 3.3].flatMap(x => [-.07, .07].flatMap(e => [[kot, '#7a5a42', x + e, 7.9, -.3 + e, .025, .9, .025], [kot, '#7a5a42', x + e, 7.9, -8.4 - e, .025, .9, .025]])), ...[0, 1, 2, 3].flatMap(y => [0, 1, 2, 3, 4].map(k => [kot, (k + y) % 2 ? '#a04f2e' : '#b5603a', -3 + k * .24, .06 + y * .11, 1.6, .22, .1, .42])), [bola, '#c9b48a', -.6, .12, 1.7, 1.5, .6, 1], [kot, '#b08e50', 2.9, 2.6, .5, .06, 5.2, .06], [kot, '#b08e50', 3.4, 2.6, .5, .06, 5.2, .06], ...[.6, 1.1, 1.6, 2.1, 2.6, 3.1, 3.6, 4.1, 4.6].map(y => [kot, '#c4a262', 3.15, y, .5, .55, .05, .05]), ...jemur(-1.4, 4.9, .9, 2.4)],
  [...muka1(7.2, 6.5, 9), ...pintuR(1.9), ...kus(-1.9, 1.6, .02, 1.6, 1.3, 2), ...kus(1.8, 4.9, .02, 1.5, 1.3, 1), ...[-3.3, 0, 3.3].map(x => [kot, '#7a5a42', x, 7.9, -.3, .03, .9, .03]), ...pagar(-3.5, 3.5, 2.5, 1.1), ...pot(3, .6, 1), [kot, '#2f6fb0', -1.8, 4.2, .2, 1.9, .05, .3], ...tandon(1.8, 8, -6.6, '#d9822b'), ...unitAC(0, 3.9, .3), [tab, '#1f2123', -3, .1, 1.5, .62, .2, .62]]
]];
const WALL = ['#e9e4d6', '#dcd6c6', '#c9d2cc', '#e3cfa8', '#b9cdb0', '#e8d9c4', '#a9bfcb', '#d9b8a0', '#cfcac0', '#a39c90', '#e9ecec', '#c9b48a'];
const ROOF = ['#a8512f', '#9a4a30', '#b3623c', '#8a4a38', '#7a5a48', '#8d8983', '#7c6a5c', '#6e7478', '#a35a3a'];

export function massa({ B, scene, ROADS, bebas, reserve, low, tree }) {
  const Q = rnd(8123), BL = 240, K = new Map(), c = new THREE.Color(), pil = (a) => a[Q() * a.length | 0];
  // arah blok mengikuti jalan terdekat
  const H = new Map(), S = 40;
  for (const r of ROADS) for (let i = 1; i < r.s.length; i++) { const p = r.s[i], q = r.s[i - 1], k = Math.floor(p.x / S) * 1000 + Math.floor(p.z / S); if (!H.has(k)) H.set(k, []); H.get(k).push([p.x, p.z, Math.atan2(p.x - q.x, p.z - q.z)]); }
  const arah = (x, z) => { let b = 1e9, a = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const p of H.get((Math.floor(x / S) + i) * 1000 + Math.floor(z / S) + j) || []) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < b) { b = d; a = p[2]; } } return a; };
  let n = 0; const q4 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  const pasang = (f, t, x, z, ry) => {
    const T = TIPE[t], k = Math.floor(x / BL) + ',' + Math.floor(z / BL) + ',' + t; if (!K.has(k)) K.set(k, []);
    K.get(k).push({ m: new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), q4.setFromAxisAngle(Y, ry), new THREE.Vector3(1, .92 + Q() * .2, 1)), w: ((v) => t === 3 ? '#c48a66' : v)(pil(WALL)), a: ((v) => t === 3 ? '#ffffff' : t === 2 ? (v > '#9' ? '#a8948a' : '#9aa0a0') : v)(pil(ROOF)) }); H8.massa.push({ f, t, d: T.d });
    f.col(0, -T.d / 2, T.w, T.d, T.h); reserve(f, -T.w / 2, T.w / 2, -T.d, 1); n++;
  };
  const L = 76;
  for (let cz = -950 + L / 2; cz < 950; cz += L) for (let cx = -950 + L / 2; cx < 950; cx += L) {
    const a = arah(cx, cz), co = Math.cos(a), si = Math.sin(a);
    // baris rumah saling membelakangi, tiap dua baris dipisah gang
    for (let u = -L * .7, r = 0; u < L * .7; u += r % 2 ? 18.6 : 6, r++) for (let v = -L * .7 + Q() * 3; v < L * .7; v += 8) {
      const x = cx + u * co + v * si, z = cz - u * si + v * co; if (Math.abs(x - cx) > L / 2 || Math.abs(z - cz) > L / 2) continue;
      const j = petakAt(x, z); if (j === '.' || j === 'p' || Q() > (j === 'r' ? .34 : low ? .74 : .9)) continue;
      // baris genap menghadap ke -u, ganjil ke +u; jarak muka ke muka = gang
      const tq = Q(), t = tq < .24 ? 1 : tq < .34 ? 3 : tq < .48 ? 2 : 0, T = TIPE[t], hadap = r % 2 ? 1 : -1, ry = Math.atan2(hadap * co, -hadap * si), maju = hadap * 6, X = x + maju * co, Z = z - maju * si, f = B.frame(X, 0, Z, ry);
      if (!bebas(f, -T.w / 2, T.w / 2, -T.d, .6)) continue;
      pasang(f, t, X, Z, ry); if (Q() < (low ? .06 : .13)) { const [p, q] = f.w(T.w / 2 - .4, 2.6); tree(p, q, pil([0, 3, 2, 4]), .6 + Q() * .4); }
    }
  }
  // gudang kawasan industri: dinding panel, atap metal landai, pintu gulung
  for (let z = 30; z < 370; z += 31) for (let x = -470; x < -110; x += 45) {
    if (petakAt(x, z) !== 'p') continue; const f = B.frame(x, 0, z, Math.round(Q()) * PI), w = 36 + Q() * 5, d = 18 + Q() * 4, h = 6.5 + Q() * 3; if (!bebas(f, -w / 2, w / 2, -d / 2, d / 2 + 2)) continue;
    f.cbox('plaster', pil(['#cfd3d4', '#b9c4ca', '#d9d6cb', '#a9b5a8', '#c9bda6']), 0, 0, 0, w, h, d); f.gable(pil(['#8d9799', '#7d8b94', '#9a8f86', '#6f8a7a']), 0, h, 0, w + 1, 2, d + 1.2, 0, 'metal'); f.box('concrete', '#8d8a83', 0, 0, d / 2 + 2, w, .05, 5); f.box('plaster', pil(['#2f6fb0', '#c4442c', '#2f8a5a', '#5f6a72']), 0, h - 1.3, d / 2 + .04, w, .9, .1);
    for (let k = -1; k <= 1; k++) { f.quad('metal', '#8f979a', k * w * .3, 2, d / 2 + .05, 4.4, 4); f.quad('win', '#33454d', k * w * .3 + 4.4, 3.6, d / 2 + .05, 2.6, 1.1); } reserve(f, -w / 2, w / 2, -d / 2, d / 2 + 4);
  }
  const G = TIPE.map(t => ({ dd: susun(t.dd), kc: susun(t.kc), at: susun(t.at) })), grup = new THREE.Group(); grup.name = 'massa';
  for (const [k, L2] of K) for (const b of ['dd', 'at', 'kc']) {
    if (b === 'kc' && low) continue; const m = new THREE.InstancedMesh(G[+k.split(',')[2]][b], b === 'dd' ? M.plaster : b === 'at' ? M.roof : M.win, L2.length);
    L2.forEach((o, i) => { m.setMatrixAt(i, o.m); if (b !== 'kc') m.setColorAt(i, c.set(b === 'dd' ? o.w : o.a)); });
    m.castShadow = b !== 'kc' && !low; m.receiveShadow = true; m.matrixAutoUpdate = false; m.computeBoundingSphere(); grup.add(m);
  }
  { const D = new Map(), RG = RINCI.map(t => t.map(susun)); for (const [k, L2] of K) for (const o of L2) { const e = o.m.elements, x = e[12], z = e[14], t = +k.split(',')[2], v = Math.abs(Math.round(x * 3 + z * 7)) % 2, kk = t + ',' + v; if (!D.has(kk)) D.set(kk, []); D.get(kk).push({ x, z, m: Float32Array.from(e) }); }
    for (const [k, A] of D) { const [t, v] = k.split(','); kolam(scene, [[M.plain, RG[t][v]]], A, low ? 20 : 42, 7); } if (typeof window !== 'undefined') window.__rinci = [D.size, RG.map(t => t.map(g => g.index.count / 3))]; }
  scene.add(grup); if (typeof window !== 'undefined') window.__massa = n; return n;
}
