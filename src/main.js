import * as THREE from 'three'; import Matter from 'matter-js';
import { makeWorld, W, DEPTH } from './world.js'; import { makeItem, thumbnails } from './items.js'; import { makeFundling } from './fundling.js'; import { Brain, newState, readKnock, dayKey, dayIndex } from './brain.js'; import { Life } from './life.js'; import { Cloth } from './cloth.js'; import { makeDecor } from './decor.js'; import { audio } from './audio.js'; import { ITEMS } from './data.js'; import { makeUI } from './ui.js'; import { store } from './store.js';
const S = 20, cv = document.getElementById('c'); let skip = 0; const now = () => Date.now() + skip;

// --- Physik: 2D in der Schubladenebene, gezeigt wird 3D ----------------------------
const eng = Matter.Engine.create({ enableSleeping: false }); eng.gravity.y = 1.1; const { Bodies, Body, World: MW } = Matter, wallO = { isStatic: true, friction: 0.8 };
MW.add(eng.world, [Bodies.rectangle(0, 50, W * 2 * S + 400, 100, wallO), Bodies.rectangle(-W * S - 50, -400, 100, 1600, wallO), Bodies.rectangle(W * S + 50, -400, 100, 1600, wallO), Bodies.rectangle(0, -40 * S, W * 2 * S + 400, 100, wallO)]);
const phys = { S, lock(it, ghost) { it.locked = true; Body.setVelocity(it.body, { x: 0, y: 0 }); Body.setAngularVelocity(it.body, 0); Body.setStatic(it.body, true); it.body.collisionFilter.mask = ghost ? 0 : 0xffffffff; }, free(it) { if (!it.locked) return; it.locked = false; it.body.collisionFilter.mask = 0xffffffff; Body.setStatic(it.body, false); Body.setVelocity(it.body, { x: 0, y: 0 }); }, place(it, x, y, a) { Body.setPosition(it.body, { x, y }); Body.setAngle(it.body, a); }, kick(it, vx, vy) { Body.setVelocity(it.body, { x: vx, y: vy }); Body.setAngularVelocity(it.body, vx * 0.03); } };
Matter.Events.on(eng, 'collisionStart', e => { for (const p of e.pairs) { const v = Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y); if (v > 2.2) for (const b of [p.bodyA, p.bodyB]) if (b.plugin.id && !b.isStatic) audio.hit(ITEMS[b.plugin.id].snd, Math.min(0.8, v / 16)); } });

const world = makeWorld(cv), thumb = thumbnails(world.r); world.r.__env = world.scene.environment;
let brain, fund, life, cloth = null, items = {}, decorG = new Map(), fresh = false; const parts = [];
const fxG = new THREE.Group(); world.scene.add(fxG); const flG = new THREE.SphereGeometry(0.09, 6, 5), rgG = new THREE.RingGeometry(0.75, 0.9, 40);
const part = (m, v, life, kind) => { fxG.add(m); parts.push({ m, v, t: 0, life, kind }); };
const fx = {
  fluff(f, n) { const c = f.hair.material.clone(); c.color.set(0xffffff).lerp(new THREE.Color(0xe8cf98), 0.5); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(flG, c), a = Math.random() * 6.3; m.position.set(f.cur.x + Math.cos(a) * 2, f.cur.y + 3.5 + Math.random() * 2.4, f.cur.z + 1); m.scale.setScalar(0.5 + Math.random() * 0.9); part(m, [Math.cos(a) * 1.6, 1.4 + Math.random() * 1.8, Math.random()], 1.5, 'f'); } },
  crumb(f) { const c = new THREE.MeshStandardMaterial({ color: 0xc99552 }); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(flG, c); m.position.set(f.cur.x, f.cur.y + 3.4, f.cur.z + 2.2); part(m, [(Math.random() - .5) * 4, 2, Math.random() * 2], 0.9, 'c'); } },
  ring(x, y, z, wall) { const m = new THREE.Mesh(rgG, new THREE.MeshBasicMaterial({ color: 0xffe2ad, transparent: true, opacity: 0.8, depthWrite: false })); m.position.set(x, y, z); if (!wall) m.rotation.x = -Math.PI / 2; part(m, [0, 0, 0], 0.5, 'r'); },
};
const ui = makeUI({ get brain() { return brain; }, get life() { return life; }, audio, thumb, now, save: () => save(), pick: id => takeItem(id), crumb: () => dropCrumb(), reset: () => { store.clear(); boot(newState((Math.random() * 1e9) | 0, now()), true); }, load: s => { boot(s, false); save(); }, stow: (id, a) => stow(id, a) });

function spawn(id) { const st = brain.s.items[id], d = ITEMS[id], g = makeItem(id); world.scene.add(g); const o = { friction: 0.55, frictionStatic: 0.9, restitution: d.shape === 'circle' ? 0.35 : 0.12, density: 0.0016, frictionAir: 0.012, plugin: { id } }, x = st.x * S, y = -Math.max(st.y, d.h / 2) * S; const body = d.shape === 'circle' ? Bodies.circle(x, y, d.h / 2 * S, { ...o, friction: 0.25 }) : Bodies.rectangle(x, y, d.w * S, d.h * S, { ...o, chamfer: { radius: Math.min(6, d.h * S * 0.2) } }); Body.setAngle(body, st.a || 0); MW.add(eng.world, body); items[id] = { id, g, body, hold: null, bump: 0, z: 0 }; }
function takeItem(id) { brain.addItem(id, now(), Math.max(-W + 4, Math.min(W - 4, fund.cur.x + (fund.cur.x > 0 ? -5 : 5)))); brain.s.items[id].y = 17; makeRoom(id); spawn(id); audio.start(); life.look = { x: brain.s.items[id].x, y: 6 }; life.cool = 0; life.queue = [life.present(id)]; life.idle = 0; save(); }
// In der Schublade ist Platz für sieben Dinge, der Rest liegt beim Amt in Verwahrung und kann jederzeit zurückgeholt werden.
const MAX_OUT = 7, outIds = () => Object.keys(brain.s.items).filter(i => !brain.s.items[i].stored);
function makeRoom(keep) { const o = outIds().filter(i => i !== keep && !items[i]?.hold && !items[i]?.drag).sort((a, b) => (brain.s.items[a].used || brain.s.items[a].found) - (brain.s.items[b].used || brain.s.items[b].found)); while (outIds().length > MAX_OUT && o.length) { stow(o.shift(), true); ui.hint('platz'); } }
function stow(id, away) { const it = items[id], st = brain.s.items[id]; if (away) { if (life.worn === id) life.worn = null; if (life.lastId === id && life.gen) life.stop(); if (it) { world.scene.remove(it.g); MW.remove(eng.world, it.body); delete items[id]; } st.stored = true; dropBlanket(id); } else { st.stored = false; st.used = now(); st.y = 15; st.x = (Math.random() - 0.5) * 16; makeRoom(id); spawn(id); } save(); }
function patch() { fund.setPatches(Object.keys(brain.s.items).filter(i => brain.s.items[i].firm).sort((a, b) => brain.s.items[a].since - brain.s.items[b].since).map(i => ITEMS[i].col)); }
function dropCrumb(at) {
  audio.start(); if (life.intro || life.crumbs.length > 2) return false; const g = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), new THREE.MeshStandardMaterial({ color: 0xcf9a55, roughness: 1 })); const p = g.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.85 + 0.3 * Math.abs(Math.sin(p.getX(i) * 9 + p.getY(i) * 7)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); } g.geometry.computeVertexNormals(); g.castShadow = true; world.scene.add(g);
  const x = at ?? Math.max(-W + 5, Math.min(W - 5, fund.cur.x + (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 4))); const c = { x, y: 18, v: 0, g, held: false, eat(k) { g.scale.setScalar(1 - k * 0.7); }, remove() { world.scene.remove(g); life.crumbs = life.crumbs.filter(o => o !== c); } }; life.crumbs.push(c); life.idle = 0;
  const hungry = brain.hungry(now()); if (!hungry) { ui.hint('satt'); if (!life.ask) life.play(life.full()); } else if (!life.ask && !life.want) life.queue.unshift(life.meal(c)); return true;
}

// --- Dekor und Rückkehr --------------------------------------------------------------
function syncDecor() { for (const [d, g] of decorG) if (!brain.s.decor.includes(d)) { g.parent?.remove(g); decorG.delete(d); } for (const d of brain.s.decor) if (!decorG.has(d)) { const g = makeDecor(d, brain); decorG.set(d, g); if (d.id && (d.k === 'decke' || d.k === 'polster')) { if (items[d.id]) items[d.id].g.add(g); } else world.scene.add(g); } }
function addDecor(d) { const s = brain.s; d.t = now(); if (d.k === 'zeichnung') { const z = s.decor.filter(o => o.k === 'zeichnung'); d.slot = z.length < 4 ? z.length : z.sort((a, b) => a.t - b.t)[0].slot; s.decor = s.decor.filter(o => !(o.k === 'zeichnung' && o.slot === d.slot)); } else if (d.k !== 'bau') s.decor = s.decor.filter(o => o.k !== d.k); s.decor.push(d); }
const put = (id, x) => { const it = brain.s.items[id]; if (!it) return; it.stored = false; it.used = now(); it.x = Math.max(-W + ITEMS[id].w / 2 + 0.2, Math.min(W - ITEMS[id].w / 2 - 0.2, x)); it.y = ITEMS[id].h / 2; it.a = 0; };
function row(list, x0, gap = 0.35) { let x = x0; for (const id of list) { put(id, x + ITEMS[id].w / 2); x += ITEMS[id].w + gap; } return x; }
// räumt alles, was im Weg steht, beiseite, damit nichts ineinandersteckt
function settle(fixed) { const occ = fixed.map(i => [brain.s.items[i].x - ITEMS[i].w / 2, brain.s.items[i].x + ITEMS[i].w / 2]); let stack = 0; for (const id of outIds()) { if (fixed.includes(id)) continue; const it = brain.s.items[id], w = ITEMS[id].w / 2; if (it.y > ITEMS[id].h * 0.8 || occ.some(([a, b]) => it.x + w > a && it.x - w < b)) { let best = null; for (let x = -W + w + 0.3; x < W - w; x += 0.5) if (!occ.some(([a, b]) => x + w > a && x - w < b) && (best === null || Math.abs(x - it.x) < Math.abs(best - it.x))) best = x; if (best === null) { it.y = 9 + stack++ * 4; } else { it.x = best; it.y = ITEMS[id].h / 2; } it.a = 0; } occ.push([it.x - w, it.x + w]); } }
function applyStory(r) {
  const s = brain.s, big = ids => ids.sort((a, b) => ITEMS[b].h - ITEMS[a].h); let x = 0, fixed = [];
  if (r.type === 'zugedeckt') { addDecor({ k: 'decke', id: r.a }); x = s.items[r.a].x; put(r.a, x); fixed = [r.a]; }
  if (r.type === 'tisch') { put(r.a, -4.5 - ITEMS[r.a].w / 2 + 2); put(r.b, 3 + ITEMS[r.b].w / 2); fixed = [r.a, r.b]; }
  if (r.type === 'hort') { row(r.list, -W + 0.6); x = -W + 5; fixed = r.list; }
  if (r.type === 'barrikade') { put(r.a, W - 1 - ITEMS[r.a].w / 2); const o = big(outIds().filter(i => i !== r.a && s.items[i].firm !== 'schatz')).slice(0, 2); let e = W - 1.6 - ITEMS[r.a].w; for (const i of o) { put(i, e - ITEMS[i].w / 2); e -= ITEMS[i].w + 0.2; } x = e + 2; fixed = [r.a, ...o]; }
  if (r.type === 'schlagzeug') { const l = big(brain.firmOf('trommel').concat(Object.keys(s.items).filter(i => ITEMS[i].m.includes('trommel') && !s.items[i].firm)).slice(0, 4)); row(l, -5); fixed = l; }
  if (r.type === 'polster') { addDecor({ k: 'polster', id: r.a }); x = s.items[r.a].x; put(r.a, x); fixed = [r.a]; }
  if (r.type === 'steinchen') { addDecor({ k: 'steinchen', pat: r.pat, x: 0 }); }
  if (r.type === 'fusseln') { addDecor({ k: 'fusseln', x: -2 }); }
  if (r.type === 'zeichnung') { const d = { k: 'zeichnung', id: r.a, m: r.m }; addDecor(d); x = [-7.6, 1.2, -11, 6.6][d.slot]; }
  if (r.type === 'erfindung') { x = { konzert: -1, koenigreich: 5, falle: 7, gast: -7 }[r.id]; addDecor({ k: 'bau', id: r.id, x }); put(r.a, x); put(r.b, x + (x > 4 ? -1 : 1) * (ITEMS[r.a].w / 2 + ITEMS[r.b].w / 2 + 0.7)); fixed = [r.a, r.b]; }
  if (fixed.length) { const o = outIds().filter(i => !fixed.includes(i)); while (o.length && o.length + fixed.length > MAX_OUT) brain.s.items[o.shift()].stored = true; settle(fixed); } return x;
}

// --- Start -----------------------------------------------------------------------------
function boot(state, isNew) {
  life?.stop(); for (const id in items) { world.scene.remove(items[id].g); MW.remove(eng.world, items[id].body); } items = {}; for (const [, g] of decorG) g.parent?.remove(g); decorG.clear(); if (fund) world.scene.remove(fund.root); life?.crumbs.slice().forEach(c => c.remove()); cloth?.dispose(); cloth = null;
  brain = new Brain(state); fund = makeFundling(state.genes, state.seed); world.scene.add(fund.root); fund.size = Math.min(1.06, 0.86 + 0.02 * dayIndex(state, now()));
  let story = null, sx = 0; if (!isNew && state.flags.met) { story = brain.planReturn(now()); if (story) sx = applyStory(story); }
  life = new Life({ brain, f: fund, items, phys, audio, fx, ui, now, night: () => world.dark, onChange: () => { patch(); save(); } });
  outIds().forEach(spawn); syncDecor(); patch(); fresh = !state.flags.met; ui.reset();
  document.body.classList.toggle('met', !fresh); if (fresh) { life.intro = true; fund.goal.z = fund.cur.z = 2.2; cloth = new Cloth(world.scene, 0, 3.4, 2.2, 3.3); life.play(under()); ui.intro(true); }
  else { ui.intro(false); life.p.x = fund.cur.x = story ? (sx > 0 ? sx - 9 : sx + 9) : 0; life.queue.push(story ? life.showOff(sx, story.type === 'erfindung' ? story : null) : life.greetBack()); if (story) ui.returned(story); }
  state.lastSeen = now(); save();
}
Life.prototype.greetBack = function* () { yield* this.wait(0.4); this.p.ear = 1; this.say('freude'); yield* this.jump(this.p.x, 0, 4.7, 0.3, 1.4); this.p.happy = 1; yield* this.wait(0.8); };
function* under() { const p = life.p; p.crouch = 0.55; while (cloth) { yield* life.wait(1.4 + Math.random()); if (Math.random() < 0.6) { p.lean = 0.2; yield* life.wait(0.2); p.lean = -0.2; yield* life.wait(0.2); p.lean = 0; } else { p.sq = 1.12; life.say('murmel'); yield* life.wait(0.3); p.sq = 1; } } }
function* meet() { document.body.classList.add('met'); const p = life.p; p.crouch = 0; p.lid = 0; p.puff = 1; p.earD = 0; p.tremble = 0.5; life.say('schreck'); yield* life.wait(0.8); p.tremble = 0; p.puff = 0; p.crouch = 0.5; life.fix = false; yield* life.wait(1.2); p.crouch = 0; p.lean = 0.18; life.say('frage'); yield* life.wait(1.1); p.lean = 0; yield* life.walk(0, 5); ui.hint('klopfen'); life.knocked = false; let t = 0, n = 0; while (!life.knocked) { t += yield; if (t > 6) { t = 0; if (n++ < 40) yield* life.tapOut('K'); } }
  ui.done('klopfen'); p.ear = 1; yield* life.wait(0.35); yield* life.tapOut('K'); p.happy = 1; life.say('freude'); life.fx.fluff(fund, 10); yield* life.wait(1.1); life.intro = false; brain.s.flags.met = true; const pool = ['fingerhut', 'korken', 'walnuss', 'kronkorken', 'knopf', 'eichel'], a = pool.splice((brain.rand() * 6) | 0, 1)[0], b = pool[(brain.rand() * 5) | 0]; brain.addItem(a, now(), -9); brain.addItem(b, now(), 8.5); spawn(a); spawn(b); brain.log('aufnahme', {}, now()); ui.intro(false); ui.event('aufnahme', {}); save(); life.cool = 5.2; }

let saveT = 0; function save() { saveT = 0.6; }
function flush() { saveT = 0; for (const id in items) { const b = items[id].body, st = brain.s.items[id]; if (st) { st.x = +(b.position.x / S).toFixed(2); st.y = +(-b.position.y / S).toFixed(2); st.a = +b.angle.toFixed(2); } } brain.s.lastSeen = now(); brain.s.savedAt = Date.now(); if (brain.s.flags.met) store.save(brain.s); }

// --- Eingabe -------------------------------------------------------------------------
const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(); let drag = null, petP = null, taps = [], tapX = 0, tapT = null;
const at = e => { nd.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(nd, world.cam); plane.constant = 0; ray.ray.intersectPlane(plane, hit); return hit; };
const onFund = () => { const c = new THREE.Vector3(fund.cur.x, fund.cur.y + (fund.cur.lie > .5 ? 1.8 : 3.7) * fund.size, fund.cur.z); return ray.ray.distanceToPoint(c) < 2.9 * fund.size; };
const itemAt = () => { let b = null; for (const id in items) { const h = ray.intersectObject(items[id].g, true)[0]; if (h && (!b || h.distance < b.d)) b = { id, d: h.distance }; } if (!b) for (const id in items) { const p = items[id].g.position, d = ray.ray.distanceToPoint(p); if (d < Math.max(ITEMS[id].h, 2.4) * 0.62 && (!b || d < b.d)) b = { id, d }; } return b; };
cv.addEventListener('pointerdown', e => {
  audio.start(); at(e); cv.setPointerCapture?.(e.pointerId);
  if (cloth) { const h = ray.intersectObject(cloth.mesh)[0]; if (h) { cloth.take(h.point); plane.constant = -h.point.z; cloth.pz = h.point.z; cloth.off[0] = cloth.off[1] = 0; audio.cloth(); return; } if (!life.fix) { audio.knock(0.7); } return; }
  const it = itemAt(), fz = onFund(), wornHit = it && life.worn === it.id; if (it && (!fz || wornHit || (items[it.id].hold && it.d < world.dist - 6 && !life.ask))) { life.onTake(it.id); const o = items[it.id]; phys.free(o); o.drag = true; drag = { id: it.id, x: hit.x, y: hit.y }; cv.style.cursor = 'grabbing'; dropBlanket(it.id); return; }
  if (fz) { petP = [e.clientX, e.clientY]; life.pet(0.3); cv.style.cursor = 'grabbing'; return; }
  const bs = world.bulb.position; if (ray.ray.distanceToPoint(new THREE.Vector3(bs.x, bs.y + 0.2, bs.z)) < 1.5) { world.toggleLamp(); audio.tone(1900, 0.02, 0.2, 'square'); return; }
  // Klopfen: überall, wo Holz ist
  const t = performance.now(); audio.knock(0.9, 0.95 + Math.random() * 0.06); const fl = ray.ray.direction.y < 0 ? new THREE.Vector3() : null; let dn = false; if (fl && ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), fl) && fl.z > -DEPTH) { fx.ring(fl.x, 0.06, Math.min(fl.z, 8)); tapX = fl.x; dn = true; } if (!dn) { const bk = ray.ray.at((-DEPTH - ray.ray.origin.z) / ray.ray.direction.z, new THREE.Vector3()); fx.ring(bk.x, bk.y, -DEPTH + 0.1, true); tapX = bk.x; }
  taps.push(t); life.look = { x: tapX, y: 1 }; life.idle = 0; clearTimeout(tapT); tapT = setTimeout(() => { const p = readKnock(taps); taps = []; if (p) { life.knocked = true; brain.s.flags.knocked = true; life.onKnock(p, tapX); } else life.asleep = false; }, 850);
});
function dropBlanket(id) { const n = brain.s.decor.length; brain.s.decor = brain.s.decor.filter(d => !((d.k === 'decke' || d.k === 'polster') && d.id === id)); if (n !== brain.s.decor.length) { syncDecor(); audio.cloth(); } }
cv.addEventListener('pointermove', e => {
  at(e); if (life) life.look = { x: hit.x, y: hit.y };
  if (cloth && cloth.grab >= 0) { const q = new THREE.Vector3(); plane.constant = -Math.max(5, cloth.pz); ray.ray.intersectPlane(plane, q); cloth.move(q.x, q.y); return; }
  if (drag) { drag.x = hit.x; drag.y = hit.y; return; } if (petP) { const d = Math.hypot(e.clientX - petP[0], e.clientY - petP[1]); petP = [e.clientX, e.clientY]; if (onFund()) life.pet(Math.min(0.12, d / 260)); return; }
  if (e.pointerType === 'mouse') cv.style.cursor = cloth ? 'grab' : itemAt() ? 'grab' : onFund() ? 'pointer' : 'default';
});
const up = () => { if (cloth) cloth.grab = -1; if (drag) { const o = items[drag.id]; o.drag = false; const v = o.body.velocity, m = Math.hypot(v.x, v.y); if (m > 14) Body.setVelocity(o.body, { x: v.x / m * 14, y: v.y / m * 14 }); life.onDrop(drag.id, o.body.position.x / S, -o.body.position.y / S); drag = null; save(); } petP = null; cv.style.cursor = 'default'; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

// --- Schleife ---------------------------------------------------------------------------
const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), zAx = new THREE.Vector3(0, 0, 1), rq = new THREE.Quaternion(); let last = 0, acc = 0, gone = 0, unmet = 0, lt = 9;
function step(dt) {
  life.tick(dt); const drawn = fund.update(dt); acc = Math.min(0.1, acc + dt); while (acc >= 1 / 60) { acc -= 1 / 60; if (drag) { const b = items[drag.id].body, tx = Math.max(-W + 1.4, Math.min(W - 1.4, drag.x)) * S, ty = -Math.max(0.6, Math.min(26, drag.y)) * S; Body.setVelocity(b, { x: Math.max(-24, Math.min(24, (tx - b.position.x) * 0.32)), y: Math.max(-24, Math.min(24, (ty - b.position.y) * 0.32)) }); Body.setAngularVelocity(b, -Math.atan2(Math.sin(b.angle), Math.cos(b.angle)) * 0.12); } Matter.Engine.update(eng, 1000 / 60); if (cloth) cloth.tick(Math.sin(performance.now() / 700) * 0.12 + 0.1); }
  if (cloth) { cloth.sync(); if (!cloth.touched) gone = 0; else if (cloth.grab >= 0 ? cloth.covers() < 9 : cloth.covers() < 2) gone += dt; else gone = 0; if (gone > 0.25 && !cloth.off2) { cloth.off2 = true; cloth.t = 0; audio.cloth(); cloth.rad = 0.01; life.play(meet()); } if (cloth.off2) { cloth.t += dt; if (cloth.t > 0.9 && cloth.grab < 0 || cloth.t > 2.6) { cloth.grab = -1; for (let k = 0; k < cloth.p.length; k += 3) { cloth.o[k] = cloth.p[k] - 0.5; cloth.o[k + 1] = cloth.p[k + 1] - 0.24; } if (cloth.t > 3.4) { cloth.dispose(); cloth = null; } } } }
  for (const id in items) { const it = items[id], g = it.g, b = it.body; it.bump = Math.max(0, it.bump - dt * 6);
    if (it.hold) { if (drawn || it.hold.k === 0) { it.hold.k = 1; const a = it.hold.anchor === 'head' ? fund.headAnchor : fund.handAnchor; a.updateWorldMatrix(true, false); tmpV.set(...it.hold.off); if (it.hold.anchor === 'mouth') tmpV.y += 0.7; a.localToWorld(tmpV); if (it.hold.anchor !== "head") tmpV.y = Math.max(tmpV.y, ITEMS[id].h * 0.5); g.position.copy(tmpV); a.getWorldQuaternion(tmpQ); g.quaternion.copy(tmpQ).multiply(rq.setFromAxisAngle(zAx, it.hold.rot)); Body.setPosition(b, { x: g.position.x * S, y: -g.position.y * S }); } }
    else { it.z += ((it.drag ? 2.2 : 0) - it.z) * Math.min(1, dt * 12); g.position.set(b.position.x / S, -b.position.y / S, it.z); g.rotation.set(0, 0, -b.angle); if (b.position.y > 60 || Math.abs(b.position.x) > (W + 1) * S) { Body.setPosition(b, { x: 0, y: -200 }); Body.setVelocity(b, { x: 0, y: 0 }); } }
    const q = it.bump; g.scale.set(1 + q * 0.06, 1 - q * 0.1, 1 + q * 0.06); }
  for (const c of life.crumbs) { if (c.held) { fund.handAnchor.updateWorldMatrix(true, false); fund.handAnchor.getWorldPosition(tmpV); c.g.position.set(tmpV.x, tmpV.y + 0.6, tmpV.z - 0.2); } else { c.v -= 60 * dt; c.y += c.v * dt; if (c.y < 0.5) { if (c.v < -6) audio.hiss(900, 0.05, 0.2); c.y = 0.5; c.v = Math.abs(c.v) > 5 ? -c.v * 0.35 : 0; } c.g.position.set(c.x, c.y, 4.4); c.g.rotation.z = c.y; } }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; const k = p.t / p.life; if (k >= 1) { fxG.remove(p.m); parts.splice(i, 1); continue; } if (p.kind === 'r') { p.m.scale.setScalar(0.4 + k * 2.4); p.m.material.opacity = 0.75 * (1 - k); } else { p.v[1] -= (p.kind === 'c' ? 16 : 1.5) * dt; p.m.position.x += p.v[0] * dt; p.m.position.y += p.v[1] * dt; p.m.position.z += p.v[2] * dt; if (p.kind === 'f') p.m.scale.multiplyScalar(1 - dt * 0.9); } }
  if ((lt += dt) > 0.05) { const d = new Date(now()); world.light(d.getHours() + d.getMinutes() / 60, lt); lt = 0; } world.aim(drag ? drag.x : fund.cur.x, dt); if (saveT > 0 && (saveT -= dt) <= 0) flush(); ui.tick(dt);
}
let resting = false;
function loop(t) { if (window.__freeze || resting) return; const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; step(dt); world.r.render(world.scene, world.cam); requestAnimationFrame(loop); }
addEventListener('resize', () => world.resize());
addEventListener('visibilitychange', () => { if (!brain) return; if (document.hidden) flush(); else if (now() - brain.s.lastSeen > 3 * 3600e3) boot(brain.s, false); }); addEventListener('pagehide', () => brain && flush());

window.fundling = { step, render: () => world.r.render(world.scene, world.cam), get brain() { return brain; }, get life() { return life; }, get items() { return items; }, get cloth() { return cloth; }, get fund() { return fund; }, world, ui, boot, flush, skip: h => { flush(); skip += h * 3600e3; boot(JSON.parse(JSON.stringify(brain.s)), false); } , newState };
store.claimTab(() => { resting = true; audio.muted = true; document.getElementById('other').hidden = false; }); document.getElementById('here').onclick = () => location.reload();
store.open(local => { boot(local || newState((Math.random() * 1e9) | 0, now()), !local); document.body.classList.add('ready'); if (brain.s.flags.met) document.body.classList.add('met'); requestAnimationFrame(loop); }, cloud => { if (cloud.savedAt > (brain?.s.savedAt || 0) || !brain?.s.flags.met) boot(cloud, false); });
