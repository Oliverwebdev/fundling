import test from 'node:test';
import assert from 'node:assert/strict';
import { Brain, newState, rng, readKnock, patternTimes, HOUR, dayIndex } from '../src/brain.js';
import { ITEMS, MEANINGS, INVENTIONS, GESTURES } from '../src/data.js';
const T0 = new Date('2026-12-27T18:00').getTime(), DAY = 24 * HOUR;
const mk = (seed = 1) => new Brain(newState(seed, T0), rng(seed + 99));

test('Inhalte sind vollständig: jede Deutung existiert und wird benutzt', () => {
  assert.equal(Object.keys(ITEMS).length, 16);
  const used = new Set(Object.values(ITEMS).flatMap(i => i.m));
  for (const m of used) assert.ok(MEANINGS[m]);
  assert.equal(used.size, 10);
});
test('Klopfzeichen sind tempounabhängig, zwei Schläge sind ein Gruß', () => {
  assert.equal(readKnock([0, 300]), 'GRUSS');
  for (const p of ['KK', 'KL', 'LK', 'KLK', 'LKKL']) for (const u of [0.12, 0.2, 0.33])
    assert.equal(readKnock(patternTimes(p, u).map(t => t * 1000)), p);
});
test('jeder Irrtum sitzt nach genau 3 Bestätigungen, vom ersten an dieselbe Regel', () => {
  const b = mk(); b.addItem('fingerhut', T0); b.addItem('korken', T0);
  assert.equal(b.confirm('fingerhut', 'hut', T0), 'verdacht');
  b.confirm('fingerhut', 'hut', T0);
  assert.equal(b.confirm('fingerhut', 'hut', T0), 'fest');
  assert.equal(b.confirm('korken', 'ball', T0), 'verdacht'); assert.equal(b.confirm('korken', 'ball', T0), 'mehr'); assert.equal(b.confirm('korken', 'ball', T0), 'fest');
});
test('Umlernen bleibt möglich', () => {
  const b = mk(); b.addItem('fingerhut', T0);
  for (let i = 0; i < 6; i++) b.confirm('fingerhut', 'hut', T0);
  let r; for (let i = 0; i < 12 && r !== 'wechsel'; i++) r = b.confirm('fingerhut', 'trommel', T0 + DAY);
  assert.equal(b.firm('fingerhut'), 'trommel');
});
test('Ignorieren bestraft nicht: jede Deutung bleibt erreichbar', () => {
  const b = mk(); b.addItem('fingerhut', T0);
  for (let i = 0; i < 100; i++) b.ignore('fingerhut', 'hut');
  assert.ok(b.s.items.fingerhut.w.hut >= -0.5);
});
test('Aberglaube entsteht von selbst und unterscheidet sich je Wesen', () => {
  const seen = new Set(); let without = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const b = mk(seed); let now = T0;
    for (let d = 0; d < 14; d++) for (let k = 0; k < 3; k++) { now = T0 + d * DAY + k * 60e3; b.ate(b.mealGestures(), now); }
    const f = b.firmRituals(); if (!f.length) without++; else seen.add(f.sort().join('+'));
    assert.ok(f.length <= 3);
  }
  assert.ok(without <= 2, `ohne Ritual: ${without}`);
  assert.ok(seen.size >= 6, `verschiedene Rituale: ${seen.size}`);
});
test('zwei Spieler mit gleichem Verhalten bekommen verschiedene Wörterbücher', () => {
  const dict = seed => { const b = mk(seed); for (const id in ITEMS) b.addItem(id, T0);
    for (let d = 0; d < 7; d++) for (const id in ITEMS) { const m = b.chooseMeaning(id); b.tried(id, m); if (b.rand() < 0.6) b.confirm(id, m, T0 + d * DAY); else b.ignore(id, m); }
    return Object.keys(ITEMS).map(i => b.firm(i)); };
  let same = 0, n = 0; const kinds = {}; for (let a = 1; a <= 200; a++) dict(a).forEach((m, i) => { if (m) (kinds[i] ||= {})[m] = (kinds[i][m] || 0) + 1; }); const top = Object.values(kinds).map(k => Math.max(...Object.values(k)) / Object.values(k).reduce((x, y) => x + y)); console.log('   Vielfalt: häufigste Deutung je Gegenstand im Mittel', (100 * top.reduce((x, y) => x + y) / top.length).toFixed(0) + ' % von 200 Wesen (reiner Zufall: 25 %)'); for (let a = 1; a < 12; a++) { const x = dict(a), y = dict(a + 50); x.forEach((m, i) => { if (m && y[i]) { n++; if (m === y[i]) same++; } }); }
  console.log('   zwei Wesen sind sich bei', (100 * same / n).toFixed(0) + ' % der Dinge einig'); assert.ok(same / n < 0.5, `Übereinstimmung ${(100 * same / n).toFixed(0)} %`);
});
test('14 Tage zu je 3 Minuten: erste Erfindung kommt, frühestens an Tag 4', () => {
  const firsts = [];
  for (let seed = 1; seed <= 60; seed++) {
    const b = mk(seed); b.addItem('fingerhut', T0); b.addItem('korken', T0); let first = null;
    for (let d = 0; d < 21; d++) { const now = T0 + d * DAY;
      const r = b.planReturn(now); if (r?.type === 'erfindung' && first === null) first = d;
      const p = b.pocket(now); if (!p.done) { b.addItem(p.opts[0], now); p.done = true; }
      const ids = Object.keys(b.s.items);
      for (let k = 0; k < 9; k++) { const id = ids[Math.floor(b.rand() * ids.length)], m = b.chooseMeaning(id); b.tried(id, m); if (b.rand() < 0.6) b.confirm(id, m, now); else b.ignore(id, m); }
      b.s.lastSeen = now; }
    firsts.push(first ?? 99);
  }
  firsts.sort((a, b) => a - b); console.log('   Tag der ersten Erfindung: früh', firsts[0] + 1, '| Median', firsts[30] + 1, '| spät', firsts[56] + 1);
  assert.ok(firsts[0] >= 3); assert.ok(firsts[30] <= 13);
});
test('Manteltasche: ein Fund pro Kalendertag, nach allen Funden leer', () => {
  const b = mk(); const a = b.pocket(T0); assert.equal(a.opts.length, 2); assert.equal(b.pocket(T0 + HOUR), a);
  for (const id in ITEMS) b.addItem(id, T0); assert.equal(b.pocket(T0 + DAY).done, true);
});
test('kurze Abwesenheit ändert nichts, lange genau eine Sache', () => {
  const b = mk(); b.addItem('korken', T0); assert.equal(b.planReturn(T0 + HOUR), null); assert.equal(b.planReturn(T0 + 5 * HOUR).type, 'fusseln');
});
