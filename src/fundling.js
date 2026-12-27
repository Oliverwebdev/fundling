// Der Körper: Filz, Draht, Faden, Streichholzkopf. Posen laufen flüssig, gezeichnet wird mit 12 Bildern pro Sekunde.
import * as THREE from 'three';
import { rng } from './brain.js';
import { woolBump, toTex } from './tex.js';
export const WOOLS = [[0xd9992b, 0xf0cf86], [0x7f8f3c, 0xcdd09a], [0xb5532f, 0xe9b18a], [0x5c7fa0, 0xc3d3dc], [0x8d5674, 0xdcb6c2], [0x9c8f7d, 0xe4dccb]];
const V3 = THREE.Vector3, HIP = 1.25;
export const surf = (d, k = 1) => { const y = d.y, r = 2.05 * (1 - 0.17 * y - 0.05 * y * y); return new V3(d.x * r * k, y * 2.4 * k, d.z * r * 0.94 * k); };
const dir = (yaw, pitch) => new V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));

class Wire {  // Draht mit Knick, wird pro Trickfilmbild neu gebogen
  constructor(r, mat) { this.N = 10; this.S = 6; this.r = r; const n = this.N * this.S, idx = []; this.g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3); this.n = new Float32Array(n * 3); for (let i = 0; i < this.N - 1; i++) for (let j = 0; j < this.S; j++) { const a = i * this.S + j, b = i * this.S + (j + 1) % this.S; idx.push(a, b, a + this.S, b, b + this.S, a + this.S); } this.g.setIndex(idx); this.g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); this.g.setAttribute('normal', new THREE.BufferAttribute(this.n, 3)); this.mesh = new THREE.Mesh(this.g, mat); this.mesh.castShadow = true; this.mesh.frustumCulled = false; }
  set(a, m, b) { const c = new V3(), t = new V3(), u = new V3(), v = new V3(); let k = 0; for (let i = 0; i < this.N; i++) { const s = i / (this.N - 1), q = 1 - s; c.set(0, 0, 0).addScaledVector(a, q * q).addScaledVector(m, 2 * q * s).addScaledVector(b, s * s); t.set(0, 0, 0).addScaledVector(m, 2 * q).addScaledVector(a, -2 * q).addScaledVector(b, 2 * s).addScaledVector(m, -2 * s).normalize(); u.set(0.3, 0.2, 1).cross(t).normalize(); v.copy(t).cross(u); for (let j = 0; j < this.S; j++, k += 3) { const w = j / this.S * 6.283, x = Math.cos(w), y = Math.sin(w); for (let e = 0; e < 3; e++) { const nn = u.getComponent(e) * x + v.getComponent(e) * y; this.n[k + e] = nn; this.p[k + e] = c.getComponent(e) + nn * this.r; } } } this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; }
}

export function makeFundling(genes, seed) {
  const rand = rng(seed + 7), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const [c1, c2] = WOOLS[genes.wool], bump = toTex(woolBump(), [3, 3], false);
  const wool = (c, vc) => new THREE.MeshStandardMaterial({ color: c, vertexColors: !!vc, bumpMap: bump, bumpScale: 3.5, roughness: 1 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x9b8d80, metalness: 0.9, roughness: 0.4 });
  const cast = o => { o.traverse(m => { if (m.isMesh) m.castShadow = true; m.receiveShadow = true; }); return o; };

  // Körper mit hellem Bauch
  const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position, col = new Float32Array(p.count * 3), d = new V3(), A = new THREE.Color(c1), Bc = new THREE.Color(c2), t = new THREE.Color();
  const belly = d => THREE.MathUtils.smoothstep(d.z * 0.95 - Math.abs(d.x) * 0.5 - Math.max(0, d.y + 0.12) * 1.9, 0.28, 0.5);
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); const s = surf(d); p.setXYZ(i, s.x, s.y, s.z); t.copy(A).lerp(Bc, belly(d)).toArray(col, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); body.add(new THREE.Mesh(g, wool(0xffffff, 1)));

  // Schnauze, Streichholznase
  const snout = new THREE.Group(); snout.position.set(0, 0.42, 1.62); body.add(snout);
  const sn = new THREE.Mesh(new THREE.SphereGeometry(0.74, 28, 20), wool(c2)); sn.scale.set(1.12, 0.8, 1); const nose = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 16), new THREE.MeshStandardMaterial({ color: 0xc02a1e, roughness: 0.72, bumpMap: bump, bumpScale: 2 })); nose.scale.set(1.2, 0.95, 0.95); nose.position.set(0, 0.28, 0.72); snout.add(sn, nose);
  const mouthM = new THREE.MeshStandardMaterial({ color: 0x3a1c14, roughness: 1 }); const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 16, Math.PI), mouthM); mouth.rotation.z = Math.PI; mouth.position.set(0, -0.08, 0.74); snout.add(mouth);
  const maw = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), mouthM); maw.position.set(0, -0.18, 0.62); maw.scale.setScalar(0.01); snout.add(maw);

  // Augen: Filzscheibe, Glaskopfnadel, Lid
  const eyes = [-1, 1].map(sd => { const e = new THREE.Group(), R = 0.56 * genes.eye * (sd < 0 ? 1 : 0.93); e.position.copy(surf(dir(sd * 0.47, 0.42), 0.965)); e.rotation.set(-0.36, sd * 0.42, 0);
    const disc = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 18), new THREE.MeshStandardMaterial({ color: 0xf4ecd9, roughness: 0.95 })); disc.scale.z = 0.5;
    const pin = new THREE.Mesh(new THREE.SphereGeometry(R * 0.57, 20, 16), new THREE.MeshPhysicalMaterial({ color: 0x0b0a0c, roughness: 0.08, clearcoat: 1 })); pin.position.z = R * 0.36; const gl = new THREE.Mesh(new THREE.SphereGeometry(R * 0.15, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); gl.position.set(-R * 0.2, R * 0.26, R * 0.45); pin.add(gl);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(R * 1.13, 24, 12, 0, 6.2832, 0, Math.PI / 2), wool(c1)); lid.material.side = 2; lid.scale.z = 0.86; e.add(disc, pin, lid); body.add(e); return { e, pin, lid, R }; });

  // Ohren: gerollter Filz, geknickter Lappen oder Schlaufe
  const ears = [-1, 1].map(sd => { const e = new THREE.Group(), inner = wool(c2), m = wool(c1); m.side = inner.side = 2; e.position.copy(surf(dir(sd * 0.95, 0.98), 0.95));
    if (genes.ear === 2) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.24, 12, 28), m); l.scale.set(0.72, 1.35, 1); l.position.y = 0.85; e.add(l); }
    else { const L = genes.ear ? 2.5 : 1.75, Wd = genes.ear ? 0.68 : 0.82, sh = new THREE.Shape(); sh.moveTo(-Wd * 0.6, 0); sh.bezierCurveTo(-Wd * 1.3, L * 0.45, -Wd * 0.7, L * 0.95, 0, L); sh.bezierCurveTo(Wd * 0.7, L * 0.95, Wd * 1.3, L * 0.45, Wd * 0.6, 0); const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 3, curveSegments: 14, steps: 1 }); const bend = (gg) => { const q = gg.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setZ(i, q.getZ(i) - x * x * 0.45 + (genes.ear ? Math.max(0, y - 1.1) ** 2 * 0.65 : 0)); if (genes.ear) q.setY(i, y - Math.max(0, y - 1.1) ** 2 * 0.3); } gg.computeVertexNormals(); }; bend(eg);
      const ig = eg.clone(); ig.scale(0.62, 0.8, 1); ig.translate(0, 0.14, 0.09); e.add(new THREE.Mesh(eg, m), new THREE.Mesh(ig, inner)); }
    body.add(e); return { e, sd }; });


  // Schwanz: Faden, Quaste oder Sicherheitsnadel
  const tail = new THREE.Group(); tail.position.set(0, -1, -1.75); body.add(tail); const thread = new THREE.MeshStandardMaterial({ color: 0xa63a2e, roughness: 0.9 });
  if (genes.tail === 2) { const pts = [[0, 0, 0], [0.1, 0.5, -0.9], [0, 1.6, -1.3], [0.3, 2, -1.2], [0.45, 1.5, -1.05], [0.3, 0.6, -0.8]].map(q => new V3(...q)); tail.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.08, 8), metal)); }
  else { const n = genes.tail ? 9 : 3; for (let i = 0; i < n; i++) { const a = i / n * 6.28, s = genes.tail ? 0.35 : 0.12; tail.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, 0, 0), new V3(Math.cos(a) * s * 0.3, 0.7, -0.9), new V3(Math.cos(a) * s, 1.4 + Math.sin(a) * s, -1.35), new V3(Math.cos(a) * s * 2.4, 1.1 + Math.sin(a) * s * 2, -2 - rand() * 0.4)]), 18, 0.075, 6), thread)); } }

  // Abstehende Fasern machen aus der Kugel Filz
  const N = 3400, hg = new THREE.ConeGeometry(0.017, 0.36, 3, 1); hg.translate(0, 0.15, 0); const hm = new THREE.MeshStandardMaterial({ roughness: 1 }), hair = new THREE.InstancedMesh(hg, hm, N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new V3(0, 1, 0), base = [];
  for (let i = 0; i < N; i++) { do d.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1); while (d.length() > 1 || d.length() < 0.1); d.normalize(); const eyeZone = d.z > 0.5 && d.y > 0.05 && d.y < 0.72 && Math.abs(d.x) < 0.68, s = eyeZone ? 0.0001 : 0.55 + rand() * 0.75, n = d.clone().add(new V3(rand() - .5, rand() - .75, rand() - .5).multiplyScalar(1.5)).normalize(); const o = { p: surf(d, 0.99), q: new THREE.Quaternion().setFromUnitVectors(up, n), s }; base.push(o); M.compose(o.p, o.q, new V3(1, s, 1)); hair.setMatrixAt(i, M); t.copy(A).lerp(Bc, belly(d)).multiplyScalar(0.92 + rand() * 0.4); hair.setColorAt(i, t); }
  hair.castShadow = false; body.add(hair);

  const legs = [0, 1].map(() => new Wire(0.105, metal)), arms = [0, 1].map(() => new Wire(0.09, metal)); [...legs, ...arms].forEach(w => root.add(w.mesh));
  const feet = [0, 1].map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 12), wool(c1)); f.scale.set(0.85, 0.55, 1.25); root.add(f); return f; }), hands = [0, 1].map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.33, 16, 12), wool(c1)); root.add(f); return f; });
  cast(root); hair.castShadow = false; eyes.forEach(e => e.e.traverse(m => { m.castShadow = false; }));

  // Flicken: für jeden festen Irrtum wird ein Stück Stoff angenäht. So sieht man dem Körper die Geschichte an.
  const patches = new THREE.Group(); body.add(patches);
  const spots = [[1.35, -0.15], [-1.3, 0.2], [2.2, 0.25], [-1.15, -0.55], [-2.3, -0.1], [1.2, 0.62], [3.05, 0.5], [-2, 0.7]];
  function setPatches(cols) { if (patches.children.length === cols.length * 2) return; patches.clear(); cols.slice(0, 8).forEach((cc, i) => { const [ya, pi] = spots[i], c0 = dir(ya, pi), ux = dir(ya + 1.5708, 0), uy = c0.clone().cross(ux).negate(), n = 5, sz = 0.3 + (i % 3) * 0.05, pos = [], uv = [], idx = [], st = [];
    const at = (x, y, k) => surf(c0.clone().addScaledVector(ux, x).addScaledVector(uy, y).normalize(), k); for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) { const a = (x / n * 2 - 1) * sz, b = (y / n * 2 - 1) * sz * 0.86; pos.push(...at(a, b, 1.03).toArray()); uv.push(x / n, y / n); if (x < n && y < n) { const q = y * (n + 1) + x; idx.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); pg.setIndex(idx); pg.computeVertexNormals(); const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x2 = cv.getContext('2d'); x2.fillStyle = '#' + new THREE.Color(cc).getHexString(); x2.fillRect(0, 0, 64, 64); x2.globalAlpha = 0.35; x2.fillStyle = i % 2 ? '#fff6e0' : '#1c1410'; for (let k = 4; k < 64; k += 16) { x2.fillRect(k, 0, 5, 64); if (i % 3) x2.fillRect(0, k, 64, 5); }
    const pm = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: toTex(cv), roughness: 1, side: 2 })); pm.castShadow = false; const sg = new THREE.CapsuleGeometry(0.028, 0.16, 3, 6), sm = new THREE.MeshStandardMaterial({ color: 0xf5ead0, roughness: 1 }), im = new THREE.InstancedMesh(sg, sm, 20); for (let k = 0; k < 20; k++) { const f = (k % 5 + 0.5) / 5 * 2 - 1, e = Math.floor(k / 5), a = [f, 1, f, -1][e] * sz, b = [1, f, -1, f][e] * sz * 0.86, P = at(a, b, 1.045), P2 = at(a * (e % 2 ? 1.2 : 1), b * (e % 2 ? 1 : 1.2), 1.045); M.compose(P, Q.setFromUnitVectors(up, P2.sub(P).normalize()), new V3(1, 1, 1)); im.setMatrixAt(k, M); } patches.add(pm, im); }); }

  // --- Pose ---------------------------------------------------------------
  const rest = () => ({ x: 0, y: 0, z: 4.6, yaw: 0, lean: 0, pitch: 0, sq: 1, lift: 0, crouch: 0, lie: 0, walk: 0, stride: 0, gx: 0, gy: 0, lid: 0.2, happy: 0, ear: 0, earD: 0, mouth: 0, puff: 0, aL: [0, 0, 0], aR: [0, 0, 0], armK: 0, legLift: 0, tremble: 0 });
  // aL/aR sind Handziele im Körperraum, armK mischt sie ein
  const cur = rest(), goal = rest(); const SPD = { x: 1e3, y: 1e3, z: 1e3, walk: 1e3, yaw: 9, gx: 14, gy: 14, lid: 20, tremble: 20, mouth: 25, stride: 12 };
  const headAnchor = new THREE.Object3D(); headAnchor.position.set(0, 2.15, 0); body.add(headAnchor); const handAnchor = new THREE.Object3D(); handAnchor.position.set(0, -0.35, 2.6); body.add(handAnchor);
  let clock = 0, frame = 0, blink = 2, blinkT = 0, size = 0.9;
  const api = {
    root, body, goal, cur, headAnchor, handAnchor, hair, setPatches, set size(v) { size = v; }, get size() { return size; },
    top: () => (HIP + 4.7) * size, reset() { const { x, y, z, yaw, walk } = goal; Object.assign(goal, rest(), { x, y, z, yaw, walk }); },
    update(dt) {
      for (const k in cur) { if (Array.isArray(cur[k])) { for (let i = 0; i < 3; i++) cur[k][i] += (goal[k][i] - cur[k][i]) * Math.min(1, dt * 16); continue; } const s = SPD[k] || 11; let df = goal[k] - cur[k]; if (k === 'yaw') df = Math.abs(df) > 20 ? df : df; cur[k] += df * Math.min(1, dt * s); }
      blink -= dt; if (blink < 0) { blink = 1.8 + Math.random() * 4; blinkT = 0.16; } blinkT -= dt;
      clock += dt; if (clock < 1 / 12) return false; clock %= 1 / 12; frame++; this.pose(); return true;
    },
    pose() {
      const c = cur, j = () => (Math.random() - 0.5), br = Math.sin(frame / 12 * 2.1) * 0.018, w = c.walk, st = c.stride;
      root.position.set(c.x, c.y, c.z); root.scale.setScalar(size); root.rotation.y = c.yaw;
      const bob = Math.abs(Math.sin(w)) * 0.16 * st, hip = HIP * (1 - c.crouch * 0.75) * (1 - c.lie * 0.8);
      body.position.set(Math.sin(w) * 0.12 * st + c.tremble * j() * 0.35, hip + 2.05 * c.sq + bob + c.lift, 0); const sq = c.sq + br - c.crouch * 0.12; body.scale.set((1 + (1 - sq) * 0.55) * (1 + c.puff * 0.1), sq * (1 + c.puff * 0.05), (1 + (1 - sq) * 0.55) * (1 + c.puff * 0.1));
      body.rotation.set(c.pitch + 0.06 * st + j() * 0.008, 0, c.lean + Math.sin(w) * 0.07 * st + j() * 0.01 - c.lie * 1.25); if (c.lie > 0.01) body.position.y -= c.lie * 0.15;
      hair.scale.setScalar(1 + c.puff * 0.09); hair.rotation.y = j() * 0.006;
      const bl = blinkT > 0 ? 1 : 0; eyes.forEach(({ pin, lid, R }) => { const L = Math.max(bl, c.lid); lid.rotation.x = -1.05 + L * 1.85; pin.position.x = c.gx * R * 0.36; pin.position.y = c.gy * R * 0.36; pin.scale.setScalar(1 + c.happy * 0.12); });
      ears.forEach(({ e, sd }) => { e.rotation.set(-0.12 - c.ear * 0.25 + c.pitch * -0.5 + j() * 0.02, sd * 0.35, -sd * (0.34 - c.ear * 0.26 + c.earD * 1.25) - sd * Math.sin(w * 2) * 0.05 * st); });
      nose.position.y = 0.28 + (Math.random() < 0.15 ? 0.03 : 0); mouth.scale.set(1 + c.happy * 0.8, 0.8 + c.happy * 1.1, 1); mouth.visible = c.mouth < 0.3; maw.scale.set(Math.max(0.01, c.mouth), Math.max(0.01, c.mouth * 1.1), 0.6); tail.rotation.set(c.puff * 0.4, Math.sin(frame * (0.25 + c.happy * 0.8)) * (0.2 + c.happy * 0.5), 0);
      const a = new V3(), m = new V3(), b = new V3(); body.updateMatrix();
      legs.forEach((lg, i) => { const s = i ? 1 : -1, ph = w + (i ? Math.PI : 0), up2 = Math.max(0, Math.sin(ph)) * 0.75 * st + (i ? c.legLift * 1.1 : 0) + Math.max(0, c.lift), fz = Math.cos(ph) * 0.95 * st + 0.25 + c.crouch * 0.6; a.set(s * 0.8, -1.75, 0.1).applyMatrix4(body.matrix); b.set(s * (0.95 + c.crouch * 0.4), 0.27 + up2, fz); if (c.lie > 0.3) b.set(a.x + 1.1 * c.lie, 0.3 + (i ? 0.75 : 0), 1); m.copy(a).lerp(b, 0.5).add(new V3(s * 0.25 * c.crouch, 0.1, 0.5 + c.crouch * 0.5)); lg.set(a, m, b); feet[i].position.copy(b); feet[i].rotation.set(-up2 * 0.4, s * 0.25, 0); });
      arms.forEach((ar, i) => { const s = i ? 1 : -1, tgt = i ? c.aR : c.aL; a.set(s * 1.72, -0.35, 0.5).applyMatrix4(body.matrix); b.set(s * (2.35 + 0.1 * Math.sin(w)), -1.35 + 0.15 * c.happy, 0.75 - Math.cos(w + (i ? 0 : Math.PI)) * 0.7 * st).lerp(m.set(...tgt), c.armK).applyMatrix4(body.matrix); b.y = Math.max(0.3, b.y); m.copy(a).lerp(b, 0.5).add(new V3(s * 0.45, -0.4, 0)); ar.set(a, m, b); hands[i].position.copy(b); });
    },
  };
  api.pose(); return api;
}
