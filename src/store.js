// Spielstand: sofort im Browser, zusätzlich privat im Konto, falls die Seite in Claude läuft.
const KEY = 'fundling.v1', TAB = 'fundling.tab'; let passive = false; let doc = null, cloudKnown = false, busy = false, pend = null, timer = 0;
export const valid = s => !!(s && s.v === 1 && s.genes && s.items && typeof s.born === 'number' && Array.isArray(s.log));
const push = async () => { timer = 0; if (passive || !doc || !cloudKnown || busy || !pend) return; busy = true; const s = pend; pend = null; try { await doc.set({ json: JSON.stringify(s), savedAt: s.savedAt }); } catch (e) { console.warn('Konto-Speicher', e?.message); } busy = false; if (pend) timer = setTimeout(push, 8000); };
export const store = {
  // Nur der zuletzt geöffnete Tab spielt und speichert, sonst würden sich zwei Tabs den Stand überschreiben.
  claimTab(onLost) { try { localStorage.setItem(TAB, Date.now() + '-' + Math.random()); } catch {} addEventListener('storage', e => { if (e.key === TAB && e.newValue && !passive) { passive = true; pend = null; clearTimeout(timer); onLost(); } }); },
  async open(start, fromCloud) {
    let local = null; try { const j = JSON.parse(localStorage.getItem(KEY)); if (valid(j)) local = j; } catch {}
    let started = false; const go = s => { if (!started) { started = true; start(s); } }; if (local || !window.claude?.use) go(local); else setTimeout(() => go(null), 5000);
    if (!window.claude?.use) return;
    try { const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); const id = user && await user.id(); if (!db || !id) return go(null); const d = db.doc('data/users/' + id + '/fundling'), snap = await d.get(); if (snap.metadata?.fromCache && !snap.exists) return go(null); doc = d; let c = null; if (snap.exists) { try { c = JSON.parse(snap.data().json); } catch {} } cloudKnown = true; if (valid(c)) { if (!started) go(c); else fromCloud(c); } else go(null); } catch (e) { console.warn('Konto-Speicher', e?.message); go(null); }
  },
  save(s) { if (passive) return; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} if (window.claude?.use) { pend = JSON.parse(JSON.stringify(s)); if (!timer) timer = setTimeout(push, 4000); } },
  clear() { if (passive) return; try { localStorage.removeItem(KEY); } catch {} pend = null; clearTimeout(timer); timer = 0; if (doc && cloudKnown) doc.delete().catch(e => console.warn('Konto-Speicher', e?.message)); },
  encode: s => btoa(unescape(encodeURIComponent(JSON.stringify(s)))), decode: t => { try { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return valid(s) ? s : null; } catch { return null; } },
};
