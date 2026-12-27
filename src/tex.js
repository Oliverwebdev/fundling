// Alle Oberflächen werden beim Start gezeichnet, es gibt keine Bilddateien.
import * as THREE from 'three';
import { rng } from './brain.js';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function toTex(c, rep, srgb = true) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t;
}
export function wood(base, dark, seed = 1, w = 1024, h = 512) {
  const [c, g] = mk(w, h), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  g.strokeStyle = dark;
  for (let i = 0; i < 230; i++) {
    const y = r() * h, a = 2 + r() * 7, f = 0.002 + r() * 0.005, p = r() * 9;
    g.globalAlpha = 0.05 + r() * 0.17; g.lineWidth = 0.5 + r() * 2.2; g.beginPath();
    for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * f + p) * a + Math.sin(x * f * 2.7 + p) * a * 0.3); g.stroke();
  }
  for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.12 * r(); g.fillStyle = dark; g.fillRect(r() * w, r() * h, 6 + r() * 26, 1); }
  for (let i = 0; i < 14; i++) { g.globalAlpha = 0.16; g.strokeStyle = r() < 0.5 ? '#fff0d8' : '#1c0f06'; g.lineWidth = 1; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 190, y + (r() - 0.5) * 50); g.stroke(); }
  return c;
}
// Schrankpapier: ein erfundenes Muster aus Halbkreisen und Samenkapseln, leicht versetzt gedruckt
export function liningPaper(seed = 3) {
  const S = 128, n = 8, [c, g] = mk(S * n, S * n), r = rng(seed); g.fillStyle = '#1f5a5e'; g.fillRect(0, 0, S * n, S * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    g.save(); g.translate(x * S + S / 2, y * S + S / 2); g.rotate(((x + y) % 2) * Math.PI);
    g.globalAlpha = 0.42; g.fillStyle = '#2a6b6a'; g.beginPath(); g.arc(0, 26, 50, Math.PI, 0); g.fill();
    g.fillStyle = '#b98f45'; g.beginPath(); g.ellipse(-20, 8, 7, 17, -0.35, 0, 7); g.ellipse(20, 8, 7, 17, 0.35, 0, 7); g.fill();
    g.fillStyle = '#c9c2a4'; g.beginPath(); g.ellipse(1.5, -1, 7, 20, 0, 0, 7); g.fill();
    g.fillStyle = '#a4513c'; g.beginPath(); g.arc(0, 39, 6, 0, 7); g.fill(); g.restore();
  }
  for (let i = 0; i < 9000; i++) { g.globalAlpha = r() * 0.1; g.fillStyle = r() < 0.55 ? '#fff' : '#06201f'; g.fillRect(r() * S * n, r() * S * n, 1 + r() * 2, 1 + r() * 2); }
  g.globalAlpha = 0.1; g.strokeStyle = '#eaf3e8'; for (let i = 0; i < 9; i++) { const x = r() * S * n; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40 * (r() - 0.5), S * n); g.stroke(); }
  return c;
}
export function woolBump(seed = 5) {
  const [c, g] = mk(256, 256), r = rng(seed); g.fillStyle = '#777'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const x = r() * 256, y = r() * 256, a = r() * 7, l = 5 + r() * 15; g.globalAlpha = 0.3; g.strokeStyle = r() < 0.5 ? '#eee' : '#222'; g.lineWidth = 0.6 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.9) * l * 1.4, y + Math.sin(a + 0.9) * l * 1.4); g.stroke(); }
  return c;
}
export function speckle(base, spots, n = 900, seed = 2, s = 256, max = 3) {
  const [c, g] = mk(s, s), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, s, s);
  for (let i = 0; i < n; i++) { g.globalAlpha = 0.15 + r() * 0.5; g.fillStyle = spots[Math.floor(r() * spots.length)]; g.beginPath(); g.ellipse(r() * s, r() * s, 0.5 + r() * max, 0.4 + r() * max * 0.6, r() * 3, 0, 7); g.fill(); }
  return c;
}
export function dimples(cols = 22, rows = 9) {
  const [c, g] = mk(cols * 24, rows * 24); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const X = (x + (y % 2 ? 0.75 : 0.25)) * 24, Y = (y + 0.5) * 24, q = g.createRadialGradient(X, Y, 1, X, Y, 9); q.addColorStop(0, '#000'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, 9, 0, 7); g.fill(); }
  return c;
}
export function matchLabel() {
  const [c, g] = mk(512, 330); g.fillStyle = '#e0ab27'; g.fillRect(0, 0, 512, 330); g.strokeStyle = '#7c1f17'; g.lineWidth = 9; g.strokeRect(16, 16, 480, 298); g.lineWidth = 2; g.strokeRect(28, 28, 456, 274);
  g.fillStyle = '#7c1f17'; g.beginPath(); g.arc(256, 138, 74, 0, 7); g.fill(); g.fillStyle = '#e0ab27';
  for (let i = 0; i < 12; i++) { g.save(); g.translate(256, 138); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(-7, -34); g.lineTo(0, -66); g.lineTo(7, -34); g.fill(); g.restore(); }
  g.beginPath(); g.arc(256, 138, 27, 0, 7); g.fill(); g.fillStyle = '#7c1f17'; g.textAlign = 'center'; g.font = 'bold 44px Georgia,serif'; g.fillText('ABENDROT', 256, 262); g.font = '20px Georgia,serif'; g.fillText('38 Hölzer', 256, 289); return c;
}
export function hanky() {
  const [c, g] = mk(512, 512); g.fillStyle = '#efe9dc'; g.fillRect(0, 0, 512, 512);
  const st = (p, w, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.fillRect(p, 0, w, 512); g.fillRect(0, p, 512, w); };
  for (const p of [34, 118, 394, 478]) { st(p - 14, 28, '#a63a2e', 0.5); st(p - 24, 4, '#24485a', 0.8); st(p + 20, 4, '#24485a', 0.8); }
  g.globalAlpha = 0.07; g.fillStyle = '#000'; for (let i = 0; i < 512; i += 4) { g.fillRect(i, 0, 1, 512); g.fillRect(0, i, 512, 1); }
  g.globalAlpha = 1; g.setLineDash([7, 5]); g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.strokeRect(8, 8, 496, 496); return c;
}
