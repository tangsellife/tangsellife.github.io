// Tampilan berkendara: setir, pedal, panah belok 3D, tanda jalur, lingkaran tujuan, dan pop hadiah.
import * as THREE from 'three';
const $ = (i) => document.getElementById(i), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- setir + pedal ----------
export function pasangKendali(inp, mulai) {
  const s = $('setir'), d = s.querySelector('svg'); let id = null, a0 = 0, put = 0, rot = 0; const sudut = (e) => { const r = s.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  s.onpointerdown = (e) => { id = e.pointerId; s.setPointerCapture(id); a0 = sudut(e); rot = put; mulai(); }; s.onpointermove = (e) => { if (e.pointerId !== id) return; const r = s.getBoundingClientRect(); let q = sudut(e) - a0; if (q > Math.PI) q -= 6.2832; if (q < -Math.PI) q += 6.2832; const geser = (e.clientX - r.left - r.width / 2) / (r.width / 2); a0 = sudut(e); rot = clamp(rot + q, -2, 2); put = clamp(rot * .75 + geser * .5, -2, 2); inp.jx = clamp(put / 1.15, -1, 1); d.style.transform = `rotate(${put}rad)`; };
  s.onpointerup = s.onpointercancel = () => { id = null; put = rot = 0; inp.jx = 0; d.style.transform = ''; };
  const tekan = (el, on, off) => { el.onpointerdown = (e) => { el.setPointerCapture(e.pointerId); el.classList.add('t'); mulai(); on(); }; el.onpointerup = el.onpointercancel = () => { el.classList.remove('t'); off(); }; };
  // dua tombol panah di kiri: dekat tengah belok halus, makin ke pinggir makin tajam; jempol boleh digeser langsung ke panah sebelahnya
  { const e = $('arah'); let p = null; const set = (v) => { inp.jx = v; e.classList.toggle('ki', v < -.08); e.classList.toggle('ka', v > .08); }, baca = (q) => { const r = e.getBoundingClientRect(), o = (q.clientX - r.left - r.width / 2) / (r.width / 2), m = Math.abs(o); set(m < .05 ? 0 : Math.sign(o) * clamp(.45 + m * .75, 0, 1)); }; e.onpointerdown = (q) => { p = q.pointerId; e.setPointerCapture(p); mulai(); baca(q); }; e.onpointermove = (q) => { if (q.pointerId === p) baca(q); }; e.onpointerup = e.onpointercancel = () => { p = null; set(0); }; }
  tekan($('gas'), () => { inp.jy = 1; }, () => { inp.jy = 0; }); tekan($('rem'), () => { inp.rem = true; }, () => { inp.rem = false; inp.brake = false; });
}
// analog saat berkendara: arah tuas = arah belok, jauhnya tarikan = gas, tarik ke bawah = rem lalu mundur
export function analogKendara(inp, v) {
  const m = Math.min(1, Math.hypot(inp.jx, inp.jy)), a = Math.atan2(inp.jx, inp.jy), s = Math.abs(a);
  if (s > 2.2) { inp.x = clamp(inp.jx * .9, -1, 1); inp.y = -m; if (v.v > .6 && m > .85) inp.y = -1; return; }
  const k = clamp((s - .06) / 1.2, 0, 1); inp.x = Math.sign(a) * k * Math.min(1, m * 1.15); inp.y = m * (1 - .38 * Math.min(1, s / 1.57));
}
// rem: mengerem dulu, mundur kalau sudah berhenti
export function remPintar(inp, v) { if (!inp.rem || !v) return; inp.brake = v.v > .3; if (!inp.brake) { inp.y = -.6; } }

// ---------- petunjuk arah di dunia ----------
export function petunjuk(scene) {
  const mat = new THREE.MeshStandardMaterial({ color: '#ffc21a', emissive: '#ff9d00', emissiveIntensity: .55, roughness: .35, metalness: .1, side: THREE.DoubleSide });
  const belok = new THREE.Shape(); belok.moveTo(-.62, -1.5); belok.lineTo(-.02, -1.5); belok.lineTo(-.02, -.35); belok.quadraticCurveTo(-.02, .12, .45, .12); belok.lineTo(.75, .12); belok.lineTo(.75, -.42); belok.lineTo(1.75, .42); belok.lineTo(.75, 1.26); belok.lineTo(.75, .72); belok.lineTo(.4, .72); belok.quadraticCurveTo(-.62, .72, -.62, -.35); belok.closePath();
  const panah = new THREE.Mesh(new THREE.ExtrudeGeometry(belok, { depth: .28, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 3, curveSegments: 10 }), mat); panah.visible = false; scene.add(panah);
  const ch = new THREE.Shape(); ch.moveTo(-.75, -.45); ch.lineTo(0, .2); ch.lineTo(.75, -.45); ch.lineTo(.75, .05); ch.lineTo(0, .7); ch.lineTo(-.75, .05); ch.closePath(); const N = 9, cm = new THREE.MeshBasicMaterial({ color: '#ffb400', side: THREE.DoubleSide, transparent: true, opacity: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), jalur = new THREE.InstancedMesh(new THREE.ShapeGeometry(ch).rotateX(-Math.PI / 2).rotateY(Math.PI), cm, N); jalur.frustumCulled = false; jalur.visible = false; scene.add(jalur);
  const G = new THREE.Group(), glow = (g, o) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); G.add(m); return m; }; const c1 = glow(new THREE.TorusGeometry(1.7, .07, 8, 48).rotateX(Math.PI / 2), .95), c2 = glow(new THREE.TorusGeometry(1.35, .035, 6, 48).rotateX(Math.PI / 2), .8), lt = glow(new THREE.CircleGeometry(1.68, 40).rotateX(-Math.PI / 2), .22);
  const tir = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 1.5, 40, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;void main(){float a=max(1.-v,0.);gl_FragColor=vec4(vec3(1.,.8,.2)*a*a*.75,1.);}' })); tir.position.y = .75; G.add(tir); G.visible = false; scene.add(G); for (const m of [panah, jalur, ...G.children]) { m.userData.noAO = true; m.castShadow = false; }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), one = new THREE.Vector3(1.35, 1, 2.3); let t = 0;
  // jalur: [[x,z],..]; tujuan: {x,z}|null
  return (dt, P, cam, jalurP, tujuan, y = 0) => {
    t += dt; G.visible = !!tujuan; if (tujuan) { G.position.set(tujuan.x, y + .08, tujuan.z); const s = 1 + Math.sin(t * 3) * .06; c1.scale.set(s, 1, s); c2.rotation.y = t; c2.position.y = .18 + Math.sin(t * 2.2) * .1; lt.material.opacity = .16 + Math.sin(t * 3) * .06; }
    panah.visible = jalur.visible = false; if (!jalurP || jalurP.length < 2) return;
    // titik jalur terdekat, lalu telusuri ke depan
    let b = 0, m = 1e9, bx = 0, bz = 0; for (let i = 0; i < Math.min(jalurP.length - 1, 14); i++) { const [ax, az] = jalurP[i], [cx, cz] = jalurP[i + 1], dx = cx - ax, dz = cz - az, L2 = dx * dx + dz * dz || 1, k = clamp(((P.x - ax) * dx + (P.z - az) * dz) / L2, 0, 1), d = Math.hypot(ax + dx * k - P.x, az + dz * k - P.z); if (d < m) { m = d; b = i; bx = ax + dx * k; bz = az + dz * k; } } if (m > 22) return;
    const T = []; { let x = bx, z = bz, i = b + 1, sisa = 0; for (let n = 0; n < 48 && i < jalurP.length;) { const dx = jalurP[i][0] - x, dz = jalurP[i][1] - z, L = Math.hypot(dx, dz); if (L < 2 - sisa) { sisa += L; x = jalurP[i][0]; z = jalurP[i][1]; i++; continue; } const k = (2 - sisa) / L; x += dx * k; z += dz * k; sisa = 0; T.push([x, z, Math.atan2(dx, dz)]); n++; } }
    if (T.length < 3) return; const gerak = (t * 4) % 6; let n = 0; for (let d = 5 + gerak; n < N && d < T.length * 2 - 2; d += 6) { const k = d / 2, i = Math.min(T.length - 2, k | 0), e = k - i, a = T[i], c = T[i + 1]; p.set(a[0] + (c[0] - a[0]) * e, y + .13, a[1] + (c[1] - a[1]) * e); q.setFromAxisAngle(up, a[2]); jalur.setMatrixAt(n++, M.compose(p, q, one)); } jalur.count = n; jalur.visible = n > 0; jalur.instanceMatrix.needsUpdate = true;
    for (let i = 5; i < T.length - 6; i++) { let dh = T[Math.min(T.length - 1, i + 5)][2] - T[i - 4][2]; while (dh > Math.PI) dh -= 6.2832; while (dh < -Math.PI) dh += 6.2832; if (Math.abs(dh) < .72) continue; const j = Math.min(T.length - 1, i + 1); panah.visible = true; panah.position.set(T[j][0], y + 3.7 + Math.sin(t * 3.4) * .16, T[j][1]); panah.rotation.y = Math.atan2(cam.position.x - panah.position.x, cam.position.z - panah.position.z); const jr = Math.hypot(panah.position.x - P.x, panah.position.z - P.z), s = clamp(.75 + jr * .02, .8, 1.7); panah.scale.set(dh < 0 ? s : -s, s, s); return; }
  };
}

// ---------- pop hadiah: angka besar dan koin ----------
const antre = []; let jalan = false;
export function hadiah(uang, xp) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; antre.push([uang, xp]); if (jalan) return; const lanjut = () => { const q = antre.shift(); if (!q) { jalan = false; return; } jalan = true; const w = document.createElement('div'); w.className = 'hadiah'; w.innerHTML = (q[0] ? `<b>+Rp ${q[0].toLocaleString('id-ID')}</b>` : '') + (q[1] ? `<i>+${q[1]} XP</i>` : ''); if (q[0]) for (let i = 0; i < 16; i++) { const c = document.createElement('u'), a = i / 16 * 6.28 + Math.random() * .5, r = 90 + Math.random() * 110; c.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r * .75 - 40}px;--d:${Math.random() * .12}s;--p:${i % 3 ? 540 : -720}deg`; if (i % 4 === 3) c.className = 'k'; w.append(c); } document.body.append(w); setTimeout(() => { w.remove(); }, 1700); setTimeout(lanjut, 900); }; lanjut();
}
