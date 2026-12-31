// Sons sintetizados (sem arquivos): acerto, combo, erro, vitória, tique.
let ctx = null, ligado = true;
export function ligar(v) { ligado = v; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function nota(freq, ini, dur, tipo = 'sine', vol = 0.18, desliza = 0) {
  const a = ac(); if (!a || !ligado) return;
  const t = a.currentTime + ini;
  const o = a.createOscillator(), gn = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (desliza) o.frequency.exponentialRampToValueAtTime(freq * desliza, t + dur);
  gn.gain.setValueAtTime(0.0001, t);
  gn.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(gn).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const som = {
  tique() { nota(1800, 0, 0.04, 'triangle', 0.05); },
  acerto(nivel = 0) { const b = 660 * Math.pow(2, Math.min(nivel, 8) / 12); nota(b, 0, 0.16, 'triangle', 0.16); nota(b * 1.5, 0.07, 0.22, 'sine', 0.12); },
  perfeito() { [0, 4, 7, 12].forEach((s, i) => nota(784 * Math.pow(2, s / 12), i * 0.06, 0.3, 'triangle', 0.13)); },
  erro() { nota(180, 0, 0.22, 'sawtooth', 0.08, 0.7); },
  fora() { nota(240, 0, 0.12, 'square', 0.05, 0.8); },
  vitoria() { [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => nota(523 * Math.pow(2, s / 12), i * 0.09, 0.4, 'triangle', 0.12)); },
  estrela(i) { nota(988 * Math.pow(2, i * 4 / 12), 0, 0.35, 'sine', 0.16); nota(1976 * Math.pow(2, i * 4 / 12), 0.02, 0.25, 'triangle', 0.05); },
  derrota() { [0, -3, -7].forEach((s, i) => nota(392 * Math.pow(2, s / 12), i * 0.15, 0.4, 'triangle', 0.1)); },
};
export const somExtra = {
  passo(n = 0) { [0, 7].forEach((s, i) => nota(523 * Math.pow(2, (s + Math.min(n, 10)) / 12), i * 0.07, 0.22, 'triangle', 0.12)); },
  rabisco() { nota(2200 + Math.random() * 600, 0, 0.03, 'triangle', 0.015); },
};
