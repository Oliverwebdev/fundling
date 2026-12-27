// Das Gedächtnis des Fundlings. Reine Logik: kein DOM, kein Three.js, alles testbar.
import { ITEMS, MEANINGS, GESTURES, REPLIES, INVENTIONS } from './data.js';

export const HOUR = 3600e3, NEED = 3;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const dayKey = ts => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const dayIndex = (s, now) => Math.round((new Date(dayKey(now) + 'T12:00') - new Date(dayKey(s.born) + 'T12:00')) / 864e5);

export function softPick(weights, rand, temp = 0.6) {
  const k = Object.keys(weights), e = k.map(i => Math.exp(weights[i] / temp));
  let r = rand() * e.reduce((a, b) => a + b, 0);
  for (let i = 0; i < k.length; i++) if ((r -= e[i]) <= 0) return k[i];
  return k[k.length - 1];
}

export function newState(seed, now) {
  const r = rng(seed), roll = keys => Object.fromEntries(keys.map(k => [k, +(r() * 1.5).toFixed(2)]));
  return {
    v: 1, seed, name: '', born: now, lastSeen: now, savedAt: 0,
    genes: { wool: Math.floor(r() * 6), ear: Math.floor(r() * 3), tail: Math.floor(r() * 3), eye: +(0.9 + r() * 0.3).toFixed(2), voice: +(0.8 + r() * 0.5).toFixed(2), means: roll(Object.keys(MEANINGS)), gest: roll(Object.keys(GESTURES)), reply: roll(Object.keys(REPLIES)) },
    items: {}, rituals: {}, knocks: {}, own: null, log: [], fed: [], pick: null, inventions: [], decor: [], flags: {}, story: null,
  };
}

export class Brain {
  constructor(state, rand = Math.random) { this.s = state; this.rand = rand; }

  log(kind, data, now) { this.s.log.push({ t: now, kind, ...data }); if (this.s.log.length > 240) this.s.log.shift(); }

  // --- Fundstücke -------------------------------------------------------
  addItem(id, now, x = 0) { this.s.items[id] = { found: now, x, y: 14, a: 0, w: {}, n: {}, days: {}, tries: {}, firm: null, since: 0 }; }
  firm(id) { return this.s.items[id]?.firm || null; }
  firmOf(meaning) { return Object.keys(this.s.items).filter(i => this.s.items[i].firm === meaning); }
  firmCount() { return Object.values(this.s.items).filter(i => i.firm).length; }

  chooseMeaning(id) {
    const it = this.s.items[id];
    if (it.firm && this.rand() < 0.86) return it.firm;
    const w = {};
    for (const m of ITEMS[id].m) w[m] = this.s.genes.means[m] * 0.6 + (it.w[m] || 0) + (it.tries[m] ? 0 : 0.35);
    return softPick(w, this.rand);
  }
  tried(id, m) { const t = this.s.items[id].tries; t[m] = (t[m] || 0) + 1; }

  // Bestätigung durch Streicheln. Liefert 'verdacht' | 'fest' | 'wechsel' | 'mehr'
  confirm(id, m, now) {
    const it = this.s.items[id], dk = dayKey(now);
    it.w[m] = Math.min(6, (it.w[m] || 0) + 1);
    it.n[m] = (it.n[m] || 0) + 1;
    (it.days[m] ||= []).includes(dk) || it.days[m].push(dk);
    if (it.firm && it.firm !== m) it.w[it.firm] = Math.max(0, it.w[it.firm] - 0.6);
    const others = Math.max(0, ...Object.keys(it.w).filter(k => k !== m).map(k => it.w[k]));
    // Eine Regel von Anfang an: drei Bestätigungen, jede bei einer eigenen Vorführung.
    if (it.firm !== m && it.n[m] >= NEED && it.w[m] >= others + 0.8) {
      const old = it.firm; it.firm = m; it.since = now;
      this.log(old ? 'wechsel' : 'fest', { id, m, old }, now);
      return old ? 'wechsel' : 'fest';
    }
    if (it.n[m] === 1 && !it.firm) { this.log('verdacht', { id, m }, now); return 'verdacht'; }
    return 'mehr';
  }
  ignore(id, m) { const w = this.s.items[id].w; w[m] = Math.max(-0.5, (w[m] || 0) - 0.08); }

  // --- Aberglaube ---------------------------------------------------------
  // Was zufällig kurz vor dem Krümel geschah, wird verstärkt. Niemand hat das Ritual vorgegeben.
  hungry(now) { this.s.fed = this.s.fed.filter(t => now - t < 1.5 * HOUR); return this.s.fed.length < 5; }
  firmRituals() { return Object.keys(this.s.rituals).filter(g => this.s.rituals[g].firm); }
  idleGesture() {
    const w = {}; for (const g in GESTURES) w[g] = this.s.genes.gest[g] * 0.7 + (this.s.rituals[g]?.w || 0) * 0.5;
    return softPick(w, this.rand, 0.7);
  }
  mealGestures() {
    const f = this.firmRituals(); if (f.length) return f;
    const best = Object.entries(this.s.rituals).sort((a, b) => b[1].w - a[1].w)[0];
    if (best && best[1].w > 0.1 && this.rand() < 0.45 + best[1].w * 0.25) return [best[0]];
    return this.rand() < 0.45 ? [this.idleGesture()] : [];
  }
  ate(recent, now) {
    this.s.fed.push(now); let born = null;
    for (const g of new Set(recent)) {
      const r = (this.s.rituals[g] ||= { w: 0, n: 0, firm: false, last: 0 });
      if (r.firm || now - r.last < 20e3) continue;
      r.w = Math.min(3, r.w + 0.6); r.n++; r.last = now;
      if (r.n >= 4 && this.firmRituals().length < 3) { r.firm = true; r.since = now; born = g; this.log('ritual', { g }, now); }
    }
    for (const g in this.s.rituals) if (!recent.includes(g) && !this.s.rituals[g].firm) this.s.rituals[g].w = Math.max(0, this.s.rituals[g].w - 0.12);
    return born;
  }

  // --- Klopfsprache ---------------------------------------------------------
  chooseReply(pat) {
    const k = (this.s.knocks[pat] ||= { w: {}, n: {}, firm: null, heard: 0 }); k.heard++;
    if (k.firm && this.rand() < 0.92) return k.firm;
    const taken = Object.values(this.s.knocks).map(o => o.firm), w = {};
    for (const a in REPLIES) w[a] = this.s.genes.reply[a] * 0.5 + (k.w[a] || 0) - (taken.includes(a) ? 1.5 : 0);
    return softPick(w, this.rand);
  }
  confirmReply(pat, a, now) {
    const k = this.s.knocks[pat]; k.w[a] = Math.min(6, (k.w[a] || 0) + 1.1); k.n[a] = (k.n[a] || 0) + 1;
    if (k.firm && k.firm !== a) k.w[k.firm] = Math.max(0, k.w[k.firm] - 0.6);
    const others = Math.max(0, ...Object.keys(k.w).filter(x => x !== a).map(x => k.w[x]));
    if (k.firm !== a && k.n[a] >= 3 && k.w[a] > others + 0.5) { k.firm = a; k.since = now; this.log('zeichen', { pat, a }, now); return 'fest'; }
    return 'mehr';
  }

  // Ein Zeichen, das der Fundling dem Menschen beibringt.
  maybeOwnSign(now) {
    if (this.s.own || dayIndex(this.s, now) < 1 || this.firmCount() < 2) return null;
    const free = ['KLK', 'KKL', 'LKK', 'LKL', 'KLL', 'LLK'].filter(p => !this.s.knocks[p]?.firm);
    const fav = ['freund', 'schatz', 'ball', 'hut'].flatMap(m => this.firmOf(m))[0];
    this.s.own = { pat: free[Math.floor(this.rand() * free.length)], kind: fav && this.rand() < 0.7 ? 'bring' : 'streicheln', item: fav || null, n: 0, known: false, t: now };
    if (this.s.own.kind === 'streicheln') this.s.own.item = null;
    return this.s.own;
  }
  ownUnderstood(now) { const o = this.s.own; o.n++; if (!o.known && o.n >= 2) { o.known = true; this.log('eigenes', { pat: o.pat, k: o.kind, id: o.item }, now); return true; } return false; }

  // --- Manteltasche: ein Fundstück pro Kalendertag ------------------------
  pocket(now) {
    const dk = dayKey(now);
    if (this.s.pick?.day === dk) return this.s.pick;
    const left = Object.keys(ITEMS).filter(i => !this.s.items[i]);
    const opts = []; while (opts.length < 2 && left.length) opts.push(left.splice(Math.floor(this.rand() * left.length), 1)[0]);
    return (this.s.pick = { day: dk, opts, done: !opts.length });
  }

  // --- Abwesenheit und Erfindungen -----------------------------------------
  possibleInvention(now) {
    if (dayIndex(this.s, now) < 3) return null;
    const has = m => this.firmOf(m).length > 0;
    for (const id in INVENTIONS) {
      if (this.s.inventions.some(i => i.id === id)) continue;
      const [a, any] = INVENTIONS[id].need, b = any.find(has);
      if (has(a) && b) return { type: 'erfindung', id, a: this.firmOf(a)[0], b: this.firmOf(b)[0] };
    }
    return null;
  }
  // Höchstens eine große Veränderung pro Abwesenheit.
  planReturn(now) {
    if (now - this.s.lastSeen < 3 * HOUR) return null;
    const inv = this.possibleInvention(now);
    if (inv) { this.s.inventions.push({ id: inv.id, t: now, a: inv.a, b: inv.b }); this.log('erfindung', { inv: inv.id }, now); return inv; }
    const f = m => this.firmOf(m), c = [];
    if (f('freund').length >= 2) c.push({ type: 'tisch', a: f('freund')[0], b: f('freund')[1] });
    if (f('freund').length) c.push({ type: 'zugedeckt', a: f('freund')[0] });
    if (f('schatz').length >= 2) c.push({ type: 'hort', list: f('schatz') });
    if (f('monster').length) c.push({ type: 'barrikade', a: f('monster')[0] });
    if (f('trommel').length) c.push({ type: 'schlagzeug' });
    if (f('bett').length) c.push({ type: 'polster', a: f('bett')[0] });
    const sig = Object.keys(this.s.knocks).find(p => this.s.knocks[p].firm);
    if (sig) c.push({ type: 'steinchen', pat: sig });
    const drawable = Object.keys(this.s.items).filter(i => Object.keys(this.s.items[i].n).length);
    if (drawable.length) { const a = drawable[Math.floor(this.rand() * drawable.length)], it = this.s.items[a]; c.push({ type: 'zeichnung', a, m: it.firm || Object.entries(it.n).sort((x, y) => y[1] - x[1])[0][0] }); }
    if (!c.length) c.push({ type: 'fusseln' });
    const fresh = c.filter(x => x.type !== this.s.story), pool = fresh.length ? fresh : c;
    const pick = pool[Math.floor(this.rand() * pool.length)]; this.s.story = pick.type;
    this.log('rueckkehr', { n: Math.floor(this.rand() * 6), story: pick.type }, now);
    return pick;
  }
}

// Klopfmuster: 2 Schläge sind immer ein Gruß, ab 3 zählt das Verhältnis der Pausen.
export function readKnock(times) {
  if (times.length < 2) return null;
  if (times.length === 2) return 'GRUSS';
  const g = times.slice(1).map((t, i) => t - times[i]).slice(0, 4), min = Math.min(...g);
  return g.map(x => (x > min * 1.6 ? 'L' : 'K')).join('');
}
export const patternTimes = (pat, unit = 0.2) => { let t = 0; const o = [0]; for (const c of pat) o.push(t += c === 'L' ? unit * 2.4 : unit); return o; };
