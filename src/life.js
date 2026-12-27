// Verhalten als Generatoren: jede Handlung ist ein kleines Drehbuch, das jederzeit sauber abgebrochen werden kann.
import { ITEMS, GESTURES } from './data.js';
import { patternTimes, dayIndex } from './brain.js';
import { W } from './world.js';
const LANE = 4.7, S = Math.sin, clampX = (x, m = 2.6) => Math.max(-W + m, Math.min(W - m, x)), rnd = (a, b) => a + Math.random() * (b - a);

export class Life {
  constructor(c) { Object.assign(this, c); this.p = this.f.goal; this.recent = []; this.ask = null; this.gen = null; this.queue = []; this.petting = 0; this.quiet = 0; this.worn = null; this.want = null; this.crumbs = []; this.cool = 2; this.idle = 0; this.look = null; this.asleep = false; this.called = 0; }
  get vp() { return this.brain.s.genes.voice; }
  say(m) { this.audio.voice(m, this.vp); }

  tick(dt) {
    this.cool -= dt; this.idle += dt; this.petting = Math.max(0, this.petting - dt * 1.6);
    if (!this.gen) this.gen = this.next();
    const r = this.gen.next(dt); if (r.done) { this.gen = null; this.ask = null; this.p = this.f.goal; this.f.reset(); }
    // Streicheln liegt als Schicht über jeder Handlung
    const f = this.f; if (this.petting > 0.05) { f.cur.happy += (1 - f.cur.happy) * 0.2; f.cur.lid += (0.72 - f.cur.lid) * 0.25; f.cur.lean += (S(this.idle * 5) * 0.1 - f.cur.lean) * 0.25; f.cur.ear += (0.8 - f.cur.ear) * 0.2; }
    if (this.look && !this.fix) { this.p.gx = Math.max(-1, Math.min(1, (this.look.x - f.cur.x) / 8)); this.p.gy = Math.max(-1, Math.min(1, (this.look.y - 3.5) / 7)); }
  }
  stop() { this.gen?.return(); this.gen = null; this.ask = null; this.f.reset(); this.fix = false; }
  play(g) { this.stop(); this.gen = g; }
  next() {
    if (this.queue.length) return this.queue.shift();
    const b = this.brain, c = this.crumbs.find(c => !c.held); if (c && b.hungry(this.now())) return this.meal(c);
    if (this.night() && this.idle > 75) return this.sleep(); if (this.idle > 12 && this.called < 3 && this.now() - (this.lastCall || 0) > 35e3) { this.called++; this.lastCall = this.now(); return this.call(); }
    const ids = Object.keys(this.items).filter(i => this.items[i].hold == null && !this.items[i].drag);
    if (this.cool <= 0 && ids.length) {
      const o = b.maybeOwnSign(this.now()); if ((o || (b.s.own && Math.random() < 0.13))) { this.cool = 7; return this.ownSign(); }
      if (Math.random() < 0.72) { const w = ids.map(i => 1 / (1 + Object.values(b.s.items[i].tries).reduce((a, c) => a + c, 0) * 0.25) + 0.25 + (i === this.lastId ? -1 : 0)); let r = Math.random() * w.reduce((a, c) => a + Math.max(0, c), 0), k = 0; while (k < ids.length - 1 && (r -= Math.max(0, w[k])) > 0) k++; this.cool = rnd(3, 6); return this.present(ids[k]); }
    }
    const r = Math.random(); if (r < 0.4) { const g = b.idleGesture(); return this.gestureIdle(g); } if (r < 0.7) return this.stroll(); return this.watch();
  }

  // --- Grundbewegungen ------------------------------------------------------
  *wait(t) { let a = 0; while (a < t) a += yield; }
  *over(t, fn) { let a = 0; while (a < t) { a += yield; fn(Math.min(1, a / t)); } }
  *walk(x, v = 7.5, z = LANE) {
    x = clampX(x); const p = this.p, dx = x - p.x; if (Math.abs(dx) < 0.25 && Math.abs(z - p.z) < 0.2) return; const D = Math.max(Math.abs(dx), Math.abs(z - p.z) * 0.8), T = D / v, x0 = p.x, z0 = p.z; let st = 0;
    p.yaw = Math.abs(dx) > 0.5 ? Math.sign(dx) * 1.15 : z < z0 ? 2.6 : 0; p.stride = 1; try { yield* this.over(T, t => { p.x = x0 + dx * t; p.z = z0 + (z - z0) * t; p.walk = p.walk % 6.283 + 0; const w = D * t * 1.35; p.walk = w; if (Math.floor(w / Math.PI) !== st) { st = Math.floor(w / Math.PI); this.audio.step(); } }); } finally { p.stride = 0; p.yaw = 0; p.walk = 0; }
  }
  *jump(x, y, z, t = 0.42, h = 2.6) { const p = this.p, a = { x: p.x, y: p.y, z: p.z }; p.crouch = 0.8; yield* this.wait(0.18); p.crouch = 0; p.sq = 1.12; try { yield* this.over(t, k => { p.x = a.x + (x - a.x) * k; p.z = a.z + (z - a.z) * k; p.y = a.y + (y - a.y) * k + 4 * h * k * (1 - k); }); } finally { p.x = x; p.y = y; p.z = z; p.sq = 1; } this.audio.step(); p.crouch = 0.45; yield* this.wait(0.1); p.crouch = 0; }
  *down() { if (this.p.y > 0.1) yield* this.jump(clampX(this.p.x + (this.p.x > 0 ? -1.5 : 1.5)), 0, LANE); else if (this.p.z < LANE - 0.3) yield* this.walk(this.p.x, 7); }
  *toUser(t = 0.6) { this.fix = true; const p = this.p; p.yaw = 0; p.gx = 0; p.gy = 0.15; p.ear = 0.8; yield* this.wait(t); this.fix = false; }
  *spin(n, t = 0.38) { const p = this.p; for (let i = 0; i < n; i++) { const y0 = this.f.cur.yaw; yield* this.over(t, k => { this.f.cur.yaw = p.yaw = y0 + k * 6.2832; }); this.f.cur.yaw = p.yaw = 0; this.audio.step(); } }

  // --- Leerlauf ------------------------------------------------------------------
  *stroll() { yield* this.down(); yield* this.walk(rnd(-W + 4, W - 4), 5.5); yield* this.wait(rnd(0.5, 1.4)); }
  *watch() { yield* this.down(); this.p.ear = 0.5; yield* this.wait(rnd(1, 2.2)); }
  *gestureIdle(g) { yield* this.down(); yield* this.gesture(g); yield* this.wait(rnd(0.4, 1.2)); }
  *gesture(g) {
    const p = this.p; this.recent.push({ g, t: this.now() }); if (this.recent.length > 6) this.recent.shift(); p.yaw = 0;
    try { switch (g) {
      case 'drehung': yield* this.spin(2); p.lean = 0.2; yield* this.wait(0.18); p.lean = -0.12; yield* this.wait(0.16); break;
      case 'nase': p.armK = 1; for (let i = 0; i < 2; i++) { p.aL = [-0.4, 0.75, 2.5]; p.aR = [0.4, 0.75, 2.5]; yield* this.wait(0.28); p.aL = [-1, 0.3, 2.7]; p.aR = [1, 0.3, 2.7]; yield* this.wait(0.2); } break;
      case 'boden': for (let i = 0; i < 3; i++) { p.legLift = 1; p.pitch = 0.12; yield* this.wait(0.2); p.legLift = 0; this.f.cur.legLift = 0; this.audio.knock(0.35, 1.7); yield* this.wait(0.22); } break;
      case 'rueckwaerts': { const x = p.x, d = x > 0 ? 1 : -1; p.yaw = -d * 1; for (const k of [d * 1.2, d * 2.2, d * 1.1]) { const a = p.x, b = clampX(x + k); p.stride = 1; yield* this.over(0.3, t => { p.x = a + (b - a) * t; p.walk = t * 3.14; }); p.stride = 0; this.audio.step(); yield* this.wait(0.12); } break; }
      case 'verbeugung': p.pitch = 0.62; p.earD = 0.4; p.lid = 0.7; p.armK = 1; p.aL = [-1.4, -1.2, 1.2]; p.aR = [2.8, 0, -0.6]; yield* this.wait(1); break;
      case 'einbein': p.legLift = 1; p.armK = 1; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; p.lean = s * 0.13; p.aL = [-3, 0.3 + s * 0.8, 0.3]; p.aR = [3, 0.3 - s * 0.8, 0.3]; yield* this.wait(0.22); } break;
      case 'schuetteln': p.puff = 1; p.tremble = 1; this.audio.cloth(); for (let i = 0; i < 9; i++) { p.lean = i % 2 ? 0.14 : -0.14; yield* this.wait(0.07); } this.fx.fluff(this.f, 7); break;
      case 'kontrolle': this.fix = true; for (const [y, gx, gy] of [[-0.7, -1, 0], [0.7, 1, 0], [0, 0, 1]]) { p.yaw = y; p.gx = gx; p.gy = gy; p.pitch = gy ? -0.25 : 0; p.ear = 0.6; yield* this.wait(0.48); } break;
    } } finally { Object.assign(p, { armK: 0, legLift: 0, pitch: 0, lean: 0, puff: 0, tremble: 0, earD: 0, lid: 0.2, yaw: 0, stride: 0, walk: 0 }); this.fix = false; }
  }

  // --- Mahlzeit: hier entsteht Aberglaube -------------------------------------
  *meal(c) {
    this.dropHat(); yield* this.down(); this.say('staunen'); this.p.ear = 1; yield* this.wait(0.3); const side = c.x > this.p.x ? -1 : 1; yield* this.walk(c.x + side * 2.3, 9);
    for (const g of this.brain.mealGestures()) yield* this.gesture(g);
    const p = this.p; p.yaw = -side * 0.75; p.pitch = 0.4; p.crouch = 0.4; yield* this.wait(0.3); if (!this.crumbs.includes(c)) return; c.held = true; p.pitch = 0; p.crouch = 0; p.armK = 1; p.aL = [-0.4, 0.05, 2.4]; p.aR = [0.4, 0.05, 2.4];
    for (let i = 0; i < 6; i++) { p.mouth = i % 2 ? 0.1 : 0.8; this.audio.hiss(2600, 0.04, 0.1); if (i % 2) { this.say('schmatz'); c.eat((i + 1) / 6); this.fx.crumb(this.f); } yield* this.wait(0.16); }
    p.mouth = 0; p.armK = 0; c.remove(); const now = this.now(), born = this.brain.ate(this.recent.filter(r => now - r.t < 12e3).map(r => r.g), now); this.onChange(); p.happy = 1; this.say('freude'); if (born) this.ui.event('ritual', { g: born }); yield* this.toUser(0.9);
  }
  *full(c) { yield* this.down(); this.p.yaw = 0; this.p.armK = 1; this.p.aL = [-0.7, -1, 2.3]; this.p.aR = [0.7, -1, 2.3]; this.p.lid = 0.6; this.say('gaehn'); yield* this.wait(1.4); }

  // --- Gegenstände --------------------------------------------------------------
  tilt(it) { const a = Math.atan2(S(it.body.angle), Math.cos(it.body.angle)); return a; }
  *upright(id) { const it = this.items[id], h = ITEMS[id].h / 2; this.phys.lock(it); const y0 = it.body.position.y, a0 = this.tilt(it), y1 = -h * this.phys.S; if (Math.abs(a0) < 0.04 && Math.abs(y0 - y1) < 8) return; yield* this.over(0.35, t => this.phys.place(it, it.body.position.x, y0 + (y1 - y0) * t, a0 * (1 - t))); this.audio.hit(ITEMS[id].snd, 0.4); }
  hold(id, anchor, off, rot = 0) { const it = this.items[id]; this.phys.lock(it, true); it.hold = { anchor, off, rot, k: 0 }; }
  letGo(id) { const it = this.items[id]; if (!it) return; if (it.hold) { it.hold = null; const m = it.g.position; this.phys.place(it, m.x * this.phys.S, -Math.max(m.y, ITEMS[id].h / 2) * this.phys.S, 0); } this.phys.free(it); }
  dropHat() { if (this.worn) { const id = this.worn; this.worn = null; this.letGo(id); } }

  *present(id, forced) {
    const b = this.brain, it = this.items[id], p = this.p; if (!it) return; if (this.worn) this.dropHat(); this.lastId = id; const m = forced || b.chooseMeaning(id), sure = b.firm(id) === m; b.tried(id, m); b.s.items[id].used = this.now();
    try {
      yield* this.down(); const X = () => it.body.position.x / this.phys.S; let side = this.p.x < X() ? -1 : 1, off = ITEMS[id].w / 2 + 2.1; if (Math.abs(X() + side * off) > W - 2.4) side *= -1; yield* this.walk(X() + side * off, sure ? 9 : 7); if (it.drag) return;
      if (!sure) { // Zögern, schnuppern, nachdenken
        this.fix = true; p.yaw = -side * 0.95; p.pitch = 0.34; p.crouch = 0.35; p.gx = -side; p.gy = -0.6; yield* this.wait(0.45); this.audio.hiss(3000, 0.05, 0.06); yield* this.wait(0.2); this.audio.hiss(3000, 0.05, 0.06); yield* this.wait(0.3); p.pitch = -0.05; p.crouch = 0; p.lean = side * 0.2; p.ear = 0.3; this.say('frage'); yield* this.wait(0.6); p.lean = 0; this.fix = false; }
      const had = b.s.items[id].n[m] || 0; this.ask = { type: 'item', id, m, done: false };
      if (!sure && !had) { p.crouch = 0.25; p.lid = 0.35; yield* this.wait(0.4); p.crouch = 0; p.lid = 0.2; } // beim ersten Mal traut es sich noch nicht recht
      if (!sure && had) { yield* this.toUser(0.7); }                             // danach schaut es vorher erwartungsvoll her
      yield* this[m](id, side, sure ? 0.8 : 0.85 + had * 0.2);
      if (sure) { p.happy = 1; yield* this.wait(1); return; }
      {
        if (!this.ask.done) { yield* this.expect(); }
        if (!this.ask.done) { b.ignore(id, m); return; }
        // Moment des Verstehens: innehalten, Blick zum Ding, Blick zum Menschen, bewusst wiederholen
        const fresh = this.ask.result; this.fix = true; p.happy = 0; p.ear = 1; p.lid = 0; yield* this.wait(0.4); if (p.y < 0.1 && p.z > 0) { p.yaw = Math.sign(X() - p.x || 1) * 0.8; } yield* this.wait(0.45); p.yaw = 0; p.gx = p.gy = 0; p.happy = 1; this.say(fresh === 'fest' ? 'stolz' : 'freude'); yield* this.wait(0.5); this.fix = false; if (fresh === 'fest' || fresh === 'wechsel') this.fx.fluff(this.f, 16);
        yield* this[m](id, side, 1.35, true);
      }
    } finally { this.fix = false; this.resetPose(); if (this.keepHat === id) { this.worn = id; this.keepHat = null; } else if (this.worn !== id) this.letGo(id); this.onChange(); }
  }
  resetPose() { const p = this.p; Object.assign(p, { armK: 0, legLift: 0, pitch: 0, lean: 0, puff: 0, tremble: 0, earD: 0, ear: 0, lid: 0.2, yaw: 0, stride: 0, mouth: 0, crouch: 0, lie: 0, happy: 0, sq: 1, lift: 0 }); if (p.y > 0.1 || p.z < LANE - 0.4) { if (!this.gen) return; this.queue.unshift(this.down()); } }
  *expect() { const p = this.p; this.fix = true; p.gx = 0; p.gy = 0.1; p.yaw = 0; p.ear = 1; p.lean = 0.2; this.say('frage'); let t = 0; this.ui.hint('streicheln'); while (t < 3.6 && !this.ask.done) { t += yield; if (t > 1.8) p.lean = -0.16; } p.lean = 0; this.fix = false; }
  pet(amount) {
    this.petting = Math.min(1.5, this.petting + amount); this.idle = 0; this.purrT = (this.purrT || 0) + amount; if (this.purrT > 0.12) { this.purrT = 0; this.audio.purr(); }
    if (this.asleep) { this.asleep = false; return; }
    this.petSum = (this.petSum || 0) + amount; if (this.petSum < 0.55) return; this.petSum = 0; this.fx.fluff(this.f, 3); const a = this.ask, now = this.now();
    if (a && !a.done) { a.done = true; if (a.type === 'item') { a.result = this.brain.confirm(a.id, a.m, now); if (a.result !== 'mehr') this.ui.event(a.result, { id: a.id, m: a.m }); } else if (a.type === 'klopf') { a.result = this.brain.confirmReply(a.pat, a.a, now); if (a.result === 'fest') this.ui.event('zeichen', a); } this.ui.done('streicheln'); this.onChange(); }
    if (this.want?.kind === 'streicheln') this.fulfil();
  }

  // --- Die zehn Deutungen ------------------------------------------------------------
  *hut(id, s, k, again) { const p = this.p, it = this.items[id], h = ITEMS[id].h, flip = ['walnuss', 'foermchen', 'eierbecher'].includes(id); if (!again) { p.yaw = -s * 0.8; p.pitch = 0.3; yield* this.wait(0.2); this.hold(id, 'hand', [-s * 0.9, -0.5, 0.3]); p.pitch = 0; p.yaw = 0; p.armK = 1; p.aL = [-0.9, 0, 2.6]; p.aR = [0.9, 0, 2.6]; yield* this.wait(0.45); }
    this.hold(id, 'head', [0, h / 2 - (flip ? 0.7 : 0.35), 0], flip ? Math.PI : 0); p.armK = 1; p.aL = [-1.7, 2.5, 0.4]; p.aR = [1.7, 2.5, 0.4]; p.earD = 1; yield* this.wait(0.45); this.audio.hit(ITEMS[id].snd, 0.3); p.armK = 0; p.sq = 1.06; p.pitch = -0.1; p.happy = 0.6; this.say('stolz'); for (const y of [-0.75, 0.75, 0]) { p.yaw = y * k; yield* this.wait(0.5); } if (this.brain.firm(id) === 'hut' && Math.random() < 0.7) this.keepHat = id; }
  *bett(id, s, k) { const it = this.items[id], p = this.p, h = ITEMS[id].h, cup = ['walnuss', 'foermchen'].includes(id); yield* this.upright(id); yield* this.jump(it.body.position.x / this.phys.S, h * (cup ? 0.35 : 1), 0.4); yield* this.spin(1, 0.5); p.lie = 1; p.lid = 1; p.earD = 0.8; this.say('gaehn'); for (let i = 0; i < 2 + k; i++) { p.sq = 1.05; this.audio.hiss(420, 0.5, 0.05); yield* this.wait(0.65); p.sq = 0.97; yield* this.wait(0.6); } p.lid = 0.45; }
  *trommel(id, s, k) { const p = this.p, it = this.items[id]; yield* this.upright(id); p.yaw = -s * 0.85; p.armK = 1; p.pitch = 0.16; const seq = [0, .28, .28, .28, .42, .2, .2, .42]; for (let i = 0; i < seq.length * (k > 1.2 ? 1.5 : 1); i++) { const L = i % 2; p.aL = L ? [-0.7, 1.4, 2.2] : [-0.5, -0.8, 3.1]; p.aR = L ? [0.5, -0.8, 3.1] : [0.7, 1.4, 2.2]; yield* this.wait(0.09); this.audio.hit(ITEMS[id].snd, 0.75 * k); it.bump = 1; p.crouch = L * 0.15; yield* this.wait(Math.max(0.05, seq[i % seq.length] - 0.09)); } p.armK = 0; p.pitch = 0; p.crouch = 0; p.yaw = 0; p.happy = 0.7; }
  *freund(id, s, k) { const p = this.p, it = this.items[id]; yield* this.upright(id); yield* this.walk(it.body.position.x / this.phys.S + s * (ITEMS[id].w / 2 + 1.5), 5, 2.2); p.yaw = -s * 0.55; p.lean = s * 0.24; p.armK = 1; p.aL = s > 0 ? [-2.6, -0.2, 1.4] : [-1.2, -1.3, 1.6]; p.aR = s > 0 ? [1.2, -1.3, 1.6] : [2.6, -0.2, 1.4]; for (let i = 0; i < 2 + k; i++) { this.say('murmel'); p.mouth = 0.4; yield* this.wait(0.3); p.mouth = 0; yield* this.wait(0.6); it.bump = 0.5; if (i === 1) { p.ear = 0.9; yield* this.wait(0.4); this.say('freude'); p.happy = 1; } } }
  *snack(id, s, k, again) { const p = this.p, it = this.items[id]; if (!again) { p.yaw = -s * 0.8; p.pitch = 0.3; yield* this.wait(0.2); } this.hold(id, 'mouth', [s * (0.3 + ITEMS[id].w * 0.3), -0.35 - ITEMS[id].h * 0.42, 0.1], s * 0.3); p.pitch = 0; p.yaw = 0.35 * s; p.armK = 1; p.aL = [-ITEMS[id].w / 2, -0.9, 2.7]; p.aR = [ITEMS[id].w / 2, -0.9, 2.7]; yield* this.wait(0.4); for (let i = 0; i < 8 * k; i++) { p.mouth = i % 2 ? 0.05 : 0.9; if (i % 2) this.audio.hiss(1500 + Math.random() * 900, 0.05, 0.16); yield* this.wait(0.13); } p.mouth = 0; p.lid = 0.45; yield* this.wait(0.5); this.say('schmatz'); p.lid = 0.12; }
  *versteck(id, s, k) { const p = this.p, it = this.items[id]; yield* this.upright(id); const x = it.body.position.x / this.phys.S; yield* this.walk(clampX(x + s * (ITEMS[id].w / 2 + 2.6)), 11, 1); yield* this.walk(x, 9, -3.7); p.crouch = 1; p.earD = 1; p.armK = 1; p.aL = [-0.5, 0.9, 1.9]; p.aR = [0.5, 0.9, 1.9]; yield* this.wait(1 * k); p.crouch = 0.35; p.earD = 0; p.ear = 0.6; p.armK = 0; yield* this.wait(0.55); p.crouch = 1; p.earD = 1; this.say('murmel'); yield* this.wait(0.9 * k); p.crouch = 0.2; p.earD = 0; p.happy = 0.6; }
  *thron(id, s, k) { const p = this.p, it = this.items[id]; yield* this.upright(id); yield* this.jump(it.body.position.x / this.phys.S, ITEMS[id].h * (id === 'walnuss' ? 0.6 : 1), 0.3, 0.45, 3); p.crouch = 0.75; p.pitch = -0.16; p.puff = 0.5; p.lid = 0.5; p.armK = 1; p.aL = [-2.4, -0.9, 0.9]; p.aR = [2.4, -0.9, 0.9]; yield* this.wait(0.7); this.say('stolz'); p.aR = [2.7, 1.9, 0.9]; for (let i = 0; i < 3 * k; i++) { p.aR = [2.7 + (i % 2) * 0.6, 1.9, 0.9]; yield* this.wait(0.28); } }
  *ball(id, s, k) { const p = this.p, it = this.items[id]; for (let i = 0; i < 2 + (k > 1.2); i++) { const x = it.body.position.x / this.phys.S; let d = x < p.x ? -1 : 1; if (Math.abs(x + d * 5) > W - 1) { d *= -1; yield* this.walk(x - d * (ITEMS[id].w / 2 + 1.7), 11); } this.phys.free(it); p.yaw = d * 1.1; p.crouch = 0.3; yield* this.wait(0.18); p.crouch = 0; p.legLift = 1; this.phys.kick(it, d * rnd(6, 9), -rnd(3, 5.5)); this.audio.hit(ITEMS[id].snd, 0.7); yield* this.wait(0.18); p.legLift = 0; this.say(i ? 'freude' : 'staunen'); yield* this.wait(0.45); if (it.drag) return; const nx = it.body.position.x / this.phys.S; yield* this.walk(nx + (nx > p.x ? -1 : 1) * (ITEMS[id].w / 2 + 1.7), 12); } p.happy = 1; }
  *schatz(id, s, k, again) { const p = this.p; if (!again) { p.yaw = -s * 0.8; p.pitch = 0.3; yield* this.wait(0.2); this.hold(id, 'hand', [-s * (0.6 + ITEMS[id].w * 0.28), -0.7, 0]); p.pitch = -0.08; p.yaw = 0; p.armK = 1; p.aL = [-1, -0.6, 2.5]; p.aR = [1, -0.6, 2.5]; this.say('staunen'); yield* this.wait(0.5); const n = this.brain.firmOf('schatz').indexOf(id), hx = -W + 3.4 + Math.max(0, n) * 1.6; yield* this.walk(hx + 2.4, 6); p.yaw = -0.9; this.letGo(id); yield* this.wait(0.35); } p.armK = 1; for (let i = 0; i < 3; i++) { p.aL = [-0.7, -0.9 + (i % 2) * 0.7, 2.7]; p.aR = [0.7, -0.2 - (i % 2) * 0.7, 2.7]; this.audio.hiss(700, 0.04, 0.12); yield* this.wait(0.2); } p.armK = 0; this.fix = true; for (const y of [0.9, -0.5, 0.7]) { p.yaw = y; p.gx = Math.sign(y); p.lid = 0.4; yield* this.wait(0.42 * k); } this.fix = false; p.yaw = 0; p.lid = 0.12; }
  *monster(id, s, k) { const p = this.p, it = this.items[id], X = () => it.body.position.x / this.phys.S; yield* this.walk(X() + s * (ITEMS[id].w / 2 + 3.6), 5); p.yaw = -s * 0.9; p.tremble = 0.5; p.crouch = 0.6; p.earD = 0.8; yield* this.wait(0.6); it.bump = 1; this.audio.hit(ITEMS[id].snd, 0.3); this.say('schreck'); p.puff = 1; p.lid = 0; yield* this.jump(clampX(p.x + s * 2.6), 0, LANE, 0.3, 1.6); p.yaw = -s * 0.9; p.puff = 1; p.tremble = 0.6; p.armK = 1; p.aL = [-2.6, 2.2, 1.4]; p.aR = [2.6, 2.2, 1.4]; this.say('knurr'); yield* this.wait(0.8 * k); this.say('knurr'); p.lean = 0.12; yield* this.wait(0.5); p.tremble = 0.2; p.puff = 0.6; }

  // --- Klopfsprache --------------------------------------------------------------------
  // Nach zwölf Sekunden Stille fordert es selbst zum Spielen auf
  *call() { const p = this.p; yield* this.down(); yield* this.walk(rnd(-3, 3), 7); yield* this.toUser(0.4); yield* this.tapOut('K'); p.ear = 1; p.lean = 0.18; this.fix = true; try { yield* this.wait(3.2); } finally { this.fix = false; p.lean = 0; p.ear = 0; } }
  *greet() { yield* this.down(); const p = this.p; p.ear = 1; p.yaw = 0; yield* this.wait(0.25); yield* this.tapOut('K'); p.happy = 1; this.say('freude'); yield* this.wait(0.7); }
  *tapOut(pat) { const p = this.p, ts = patternTimes(pat, 0.24); let t0 = 0; for (const t of ts) { p.legLift = 1; p.pitch = 0.1; yield* this.wait(Math.max(0.08, t - t0 - 0.05)); p.legLift = 0; this.f.cur.legLift = 0; this.audio.knock(0.6, 1.45); this.fx.ring(p.x + 0.8, 0.1, LANE + 1.4); t0 = t; yield* this.wait(0.05); } p.pitch = 0; }
  *answer(pat, at) {
    const b = this.brain, a = b.chooseReply(pat), sure = b.s.knocks[pat].firm === a, p = this.p; yield* this.down(); this.dropHat(); this.fix = true; p.ear = 1; p.lean = 0.15; if (!sure) { this.say('frage'); yield* this.wait(0.55); } p.lean = 0; this.fix = false; this.ask = { type: 'klopf', pat, a, done: false };
    try {
      if (a === 'kommt') { yield* this.walk(at ?? 0, 12); p.happy = 0.7; } if (a === 'dreht') yield* this.spin(1, 0.55); if (a === 'huepft') for (let i = 0; i < 3; i++) yield* this.jump(p.x, 0, LANE, 0.32, 1.7);
      if (a === 'versteckt') { const id = Object.keys(this.items).filter(i => !this.items[i].hold && !this.items[i].drag).sort((x, y) => ITEMS[y].h - ITEMS[x].h)[0]; if (id) { yield* this.versteck(id, 1, 0.8); this.phys.free(this.items[id]); } else { p.crouch = 1; p.earD = 1; yield* this.wait(1.2); } }
      if (a === 'klopft') yield* this.tapOut(pat); if (a === 'liegt') { p.lie = 1; p.lid = 0.9; yield* this.wait(1.7); }
      if (!sure) { if (!this.ask.done) yield* this.expect(); if (this.ask.done) { p.lie = 0; p.crouch = 0; p.happy = 1; p.ear = 1; this.say(this.ask.result === 'fest' ? 'stolz' : 'freude'); if (this.ask.result === 'fest') this.fx.fluff(this.f, 16); yield* this.wait(0.9); } } else { p.happy = 1; this.say('freude'); yield* this.wait(0.6); }
    } finally { this.resetPose(); this.onChange(); }
  }
  *ownSign() {
    const o = this.brain.s.own, p = this.p; if (!o) return; yield* this.down(); yield* this.walk(o.item ? 0 : rnd(-3, 3), 7); yield* this.toUser(0.5); this.want = { kind: o.kind, id: o.item }; this.ui.hint('eigenes');
    try { for (let r = 0; r < 3 && this.want; r++) { yield* this.tapOut(o.pat); yield* this.wait(0.2); p.armK = 1; if (o.kind === 'bring') { const it = this.items[o.item]; if (!it) return; const s = Math.sign(it.body.position.x / this.phys.S - p.x) || 1; this.fix = true; p.yaw = s * 0.45; p.gx = s; p.aL = s < 0 ? [-3.4, 0.4, 1.6] : [-1.4, -1, 1.4]; p.aR = s > 0 ? [3.4, 0.4, 1.6] : [1.4, -1, 1.4]; } else { p.aL = [-0.8, 1.9, 1.5]; p.aR = [0.8, 1.9, 1.5]; } yield* this.wait(1.6); this.fix = false; p.yaw = 0; p.armK = 0; let t = 0; while (t < 4 && this.want) t += yield; if (this.want) this.say('frage'); } } finally { this.want = null; this.fix = false; this.resetPose(); }
  }
  fulfil() { this.want = null; const k = this.brain.ownUnderstood(this.now()); this.onChange(); if (k) this.ui.event('eigenes', this.brain.s.own); this.play(this.joy()); }
  *joy() { const p = this.p; yield* this.down(); this.fx.fluff(this.f, 12); for (let i = 0; i < 2; i++) { this.say('freude'); yield* this.jump(p.x, 0, LANE, 0.3, 1.8); } p.happy = 1; yield* this.toUser(0.8); }

  // --- Ereignisse von außen ----------------------------------------------------------------
  onKnock(pat, x) { this.idle = 0; this.asleep = false; if (this.intro) return; if (pat === this.brain.s.own?.pat && !this.want) return this.play(this.joy()); this.play(pat === 'GRUSS' ? this.greet() : this.answer(pat, x)); }
  onDrop(id, x, y) {
    this.idle = 0; const f = this.f.cur, near = Math.abs(x - f.x) < 4.4 && y < 12; if (!near || this.intro) return; if (this.want?.id === id) return this.fulfil();
    if (y > 5 && ITEMS[id].m.includes('hut') && Math.abs(x - f.x) < 2.6) { this.items[id].bump = 0; return this.play(this.present(id, 'hut')); } this.play(this.present(id));
  }
  onTake(id) { if (this.worn === id) this.worn = null; const busy = this.lastId === id && this.ask; if (this.items[id].hold) this.items[id].hold = null; if (busy) { this.play(this.puzzled()); } }
  *puzzled() { const p = this.p; yield* this.down(); p.ear = 1; p.lid = 0; this.say('staunen'); yield* this.wait(1.2); }
  *sleep() { const bed = this.brain.firmOf('bett').find(i => this.items[i]), p = this.p; this.asleep = true; try { if (bed) { yield* this.walk(this.items[bed].body.position.x / this.phys.S + 3, 4); yield* this.upright(bed); yield* this.jump(this.items[bed].body.position.x / this.phys.S, ITEMS[bed].h, 0.4); } p.lie = 1; p.lid = 1; p.earD = 0.8; this.say('gaehn'); while (this.asleep) { p.sq = 1.05; yield* this.wait(1.3); p.sq = 0.97; yield* this.wait(1.3); } p.lie = 0; p.lid = 0.3; this.say('frage'); yield* this.wait(0.8); } finally { this.asleep = false; if (bed) this.phys.free(this.items[bed]); this.resetPose(); } }
  // Rückkehr: hinlaufen, zeigen, auf das Urteil warten
  *showOff(x, inv) { const p = this.p; yield* this.wait(0.5); this.p.ear = 1; this.say('staunen'); yield* this.jump(p.x, 0, LANE, 0.3, 1.5); yield* this.walk(x + (x > 0 ? -3.6 : 3.6), 11); const s = Math.sign(x - p.x) || 1; for (let i = 0; i < 2; i++) { p.yaw = s * 0.6; p.armK = 1; p.aL = s < 0 ? [-3.3, 0.8, 1.4] : [-1.5, -1, 1.3]; p.aR = s > 0 ? [3.3, 0.8, 1.4] : [1.5, -1, 1.3]; yield* this.wait(0.8); p.yaw = 0; p.armK = 0; p.happy = 1; this.say('stolz'); yield* this.wait(1); }
    if (inv) { if (this.items[inv.a]) { yield* this.present(inv.a, this.brain.firm(inv.a)); } if (this.items[inv.b]) yield* this.present(inv.b, this.brain.firm(inv.b)); yield* this.down(); yield* this.gesture('verbeugung'); } }
}
