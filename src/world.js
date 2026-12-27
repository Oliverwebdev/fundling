import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { wood, liningPaper, toTex } from './tex.js';
export const W = 15, DEPTH = 8;            // halbe Innenbreite, halbe Tiefe
const C = h => new THREE.Color(h), lerp = (a, b, t) => a + (b - a) * t;

export function makeWorld(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.background = C(0x0d0a08);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.05).texture; scene.environmentIntensity = 0.28; pm.dispose();
  const cam = new THREE.PerspectiveCamera(28, 1, 1, 200);

  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; };
  const std = (c, rep, ro = 0.78) => { const map = toTex(c, rep); return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.2, roughness: ro }); };
  const side = wood('#8a5a34', '#3a1f0d', 4), floor = wood('#a9774a', '#4c2a12', 9);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, DEPTH * 2 + 1), std(floor, [1.4, 0.9], 0.7)); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const sm = std(side, [1, 1]);
  box(2, 44, DEPTH * 2 + 4, sm, -W - 1, 20, 0); box(2, 44, DEPTH * 2 + 4, sm, W + 1, 20, 0);
  // Rückwand mit Schrankpapier, darunter eine Holzleiste
  const paper = toTex(liningPaper(), [1.05, 1.35]);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, 44), new THREE.MeshStandardMaterial({ map: paper, roughness: 0.95 })); wall.position.set(0, 22, -DEPTH); wall.receiveShadow = true; scene.add(wall);
  box(W * 2, 1.1, 0.6, sm, 0, 0.55, -DEPTH + 0.3);
  const lip = box(W * 2 + 8, 1.2, 1.5, std(side, [2, 0.1]), 0, -0.45, DEPTH + 1.2); lip.castShadow = false;
  const fr = box(W * 2 + 8, 16, 1, std(wood('#7a4c2a', '#331a0a', 31), [1.6, 0.8]), 0, -9, DEPTH + 1.05); fr.castShadow = false;
  // Holzlineal an der Rückwand: zeigt, wie klein hier alles ist
  { const c = document.createElement('canvas'); c.width = 2048; c.height = 150; const g = c.getContext('2d'); g.drawImage(wood('#dcb660', '#a0762c', 41, 2048, 150), 0, 0); g.fillStyle = '#2a1a0c'; g.font = 'bold 46px Georgia,serif'; g.textAlign = 'center'; for (let m = 0; m <= 160; m++) { const x = 24 + m * 12.5; g.fillRect(x, 0, m % 10 ? 2 : 4, m % 10 ? (m % 5 ? 30 : 44) : 62); if (m % 10 === 0) g.fillText(m / 10, x + (m ? 0 : 6), 108); }
    const m = toTex(c), o = box(25, 1.9, 0.22, [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: m, roughness: 0.6 } : { color: 0xcfa552, roughness: 0.7 })), -1.8, 0.98, -DEPTH + 1); o.rotation.x = -0.16; o.castShadow = true; }
  // eine abgerissene Papierecke und zwei rostige Heftzwecken: jemand hat hier mal etwas aufgehängt
  const brass = new THREE.MeshStandardMaterial({ color: 0xb98a3a, metalness: 0.9, roughness: 0.42 });
  for (const [x, y] of [[-12.4, 15.2], [9.8, 17]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 8, 0, 7, 0, 1.5), brass); p.rotation.x = Math.PI / 2; p.scale.y = 0.6; p.position.set(x, y, -DEPTH + 0.02); p.castShadow = true; scene.add(p); }

  // Taschenlampenbirne an einem Draht: das Nachtlicht
  const bulb = new THREE.Group(); bulb.position.set(11.4, 12.2, -3);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[5, 5, -3], [2.4, 4.6, -1], [0.3, 3.4, 0], [0, 1.6, 0]].map(p => new THREE.Vector3(...p))), 24, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0x3a1512, roughness: 0.6 }));
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 20), brass); sock.position.y = 1.1;
  const gm = new THREE.MeshStandardMaterial({ color: 0xfff2d8, emissive: 0xff9a2e, emissiveIntensity: 0, transparent: true, opacity: 0.95, roughness: 0.1 });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18), gm); glass.position.y = -0.15; bulb.add(wire, sock, glass); scene.add(bulb);

  const key = new THREE.SpotLight(0xffffff, 1, 0, 0.62, 0.55, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05; key.shadow.radius = 5; key.shadow.camera.near = 15; key.shadow.camera.far = 90; key.target.position.set(0, 3, 0);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x5a3a20, 1), lamp = new THREE.PointLight(0xffbe80, 0, 60, 1.1); lamp.position.set(11.4, 11.6, 4);
  const front = new THREE.DirectionalLight(0xfff0dc, 0.5); front.position.set(6, 10, 40); scene.add(key, key.target, hemi, lamp, front);

  // Lichtstimmung nach echter Uhrzeit: [Stunde, Lichtfarbe, Stärke, Himmelsfarbe, Füllung, x-Position]
  const T = [[0, 0x7f9ed6, 0.6, 0x5a72a8, 0.16, -14], [5, 0x86a2da, 0.7, 0x6a80b0, 0.2, -14], [7.2, 0xffc79a, 2.3, 0xc9b6b8, 0.85, -26], [10, 0xfff0d6, 3.7, 0xd6e2ea, 1.15, -16], [14, 0xfff6e8, 3.9, 0xdce8ee, 1.2, -4], [17, 0xffc987, 3.2, 0xd8c4b4, 0.95, 16], [19, 0xff9a66, 1.9, 0xa88fae, 0.7, 24], [21, 0x86a0da, 0.6, 0x5a72a8, 0.17, -14], [24, 0x7f9ed6, 0.6, 0x5a72a8, 0.16, -14]];
  let lampOn = 0, lampWanted = null;
  const api = {
    r, scene, cam, bulb, hour: 12, half: W, panX: 0,
    get dark() { return this.hour < 7 || this.hour >= 18.5; },
    toggleLamp() { lampWanted = !(lampWanted ?? this.dark); return lampWanted; }, get lampOn() { return lampWanted ?? this.dark; },
    light(h, dt) {
      this.hour = h; let i = 0; while (i < T.length - 2 && T[i + 1][0] <= h) i++; const a = T[i], b = T[i + 1], t = (h - a[0]) / (b[0] - a[0]);
      key.color.copy(C(a[1])).lerp(C(b[1]), t); key.intensity = lerp(a[2], b[2], t); hemi.color.copy(C(a[3])).lerp(C(b[3]), t); hemi.intensity = lerp(a[4], b[4], t); key.position.set(lerp(a[5], b[5], t), 40, 21);
      lampOn += ((this.lampOn ? 1 : 0) - lampOn) * Math.min(1, dt * 6); lamp.intensity = lampOn * 62; gm.emissiveIntensity = lampOn * 1.7; front.intensity = 0.08 + hemi.intensity * 0.45; scene.environmentIntensity = 0.1 + hemi.intensity * 0.17;
    },
    resize() {
      const w = innerWidth, h = innerHeight, asp = w / h; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = asp;
      const tan = Math.tan(cam.fov * Math.PI / 360), half = asp > 1.05 ? W + 0.2 : Math.max(9.4, Math.min(W, 13 * asp + 3.4)); this.half = half;
      this.dist = Math.min(half / (tan * asp), 74) + 3; this.vis = this.dist * tan; cam.updateProjectionMatrix();
    },
    aim(x, dt) {
      const lim = Math.max(0, W + 0.5 - this.half); this.panX += (Math.max(-lim, Math.min(lim, x)) - this.panX) * Math.min(1, dt * 2.2);
      const ty = this.vis * (cam.aspect > 1.05 ? 0.58 : 0.6); cam.position.set(this.panX, ty + 6, this.dist); cam.lookAt(this.panX, ty - 1, 0);
    },
  };
  api.resize(); return api;
}
