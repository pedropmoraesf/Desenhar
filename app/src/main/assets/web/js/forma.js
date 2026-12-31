// Geometria das lições: traços como listas planas [x, y, x, y, ...] no espaço 1000 × 1000.
// Todos os traços são reamostrados a cada PASSO unidades (para desenhar, animar e avaliar).
export const PASSO = 4;
const RAD = Math.PI / 180;

export function amostrar(p, passo = PASSO) {
  if (p.length < 4) return p.slice();
  const o = [p[0], p[1]];
  let sobra = 0;
  for (let i = 2; i < p.length; i += 2) {
    const ax = p[i - 2], ay = p[i - 1], bx = p[i], by = p[i + 1];
    const d = Math.hypot(bx - ax, by - ay);
    if (d < 1e-6) continue;
    let t = (passo - sobra) / d;
    while (t <= 1) { o.push(ax + (bx - ax) * t, ay + (by - ay) * t); t += passo / d; }
    sobra = d - (t - passo / d) * d;
  }
  const n = o.length;
  if (o[n - 2] !== p[p.length - 2] || o[n - 1] !== p[p.length - 1]) o.push(p[p.length - 2], p[p.length - 1]);
  return o;
}

// linha reta
export const L = (x1, y1, x2, y2) => amostrar([x1, y1, x2, y2]);
// poligonal
export const P = (...p) => amostrar(p);
// elipse (ou arco de elipse), ângulos em graus no sentido da tela (y para baixo), rot em graus
export function E(cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0) {
  const n = Math.max(12, Math.ceil(Math.abs(a1 - a0) / 360 * Math.PI * (rx + ry) / 2));
  const cr = Math.cos(rot * RAD), sr = Math.sin(rot * RAD), p = [];
  for (let i = 0; i <= n; i++) {
    const a = (a0 + (a1 - a0) * i / n) * RAD, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    p.push(cx + x * cr - y * sr, cy + x * sr + y * cr);
  }
  return amostrar(p);
}
export const C = (cx, cy, r, a0 = 0, a1 = 360) => E(cx, cy, r, r, a0, a1);

// spline de Catmull-Rom passando pelos pontos (aberta)
export function S(...q) { return amostrar(catmull(q, false)); }
// spline fechada
export function Sf(...q) { return amostrar(catmull(q, true)); }
function catmull(q, fechada) {
  const n = q.length / 2;
  if (n < 3 && !fechada) return q.slice();
  const pt = i => {
    if (fechada) { const k = ((i % n) + n) % n; return [q[k * 2], q[k * 2 + 1]]; }
    const k = Math.max(0, Math.min(n - 1, i)); return [q[k * 2], q[k * 2 + 1]];
  };
  const o = [];
  const seg = fechada ? n : n - 1;
  for (let i = 0; i < seg; i++) {
    const [x0, y0] = pt(i - 1), [x1, y1] = pt(i), [x2, y2] = pt(i + 1), [x3, y3] = pt(i + 2);
    const m = Math.max(4, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 6));
    for (let k = 0; k < m; k++) {
      const t = k / m, t2 = t * t, t3 = t2 * t;
      o.push(0.5 * ((2 * x1) + (-x0 + x2) * t + (2 * x0 - 5 * x1 + 4 * x2 - x3) * t2 + (-x0 + 3 * x1 - 3 * x2 + x3) * t3),
             0.5 * ((2 * y1) + (-y0 + y2) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (-y0 + 3 * y1 - 3 * y2 + y3) * t3));
    }
  }
  const [xf, yf] = fechada ? pt(0) : pt(n - 1);
  o.push(xf, yf);
  return o;
}
// Bézier cúbica
export function B(x0, y0, x1, y1, x2, y2, x3, y3) {
  const p = [], n = 40;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    p.push(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3);
  }
  return amostrar(p);
}
// cápsula (membro do manequim): elipse alongada entre dois pontos
export function cap(x1, y1, x2, y2, larg) {
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1) / 2 + larg * 0.3;
  return E(cx, cy, len, larg / 2, 0, 360, Math.atan2(y2 - y1, x2 - x1) / RAD);
}

// transformações
export const mov = (t, dx, dy) => t.map((v, i) => v + (i % 2 ? dy : dx));
export const esc = (t, s, cx = 500, cy = 500) => t.map((v, i) => (i % 2 ? cy + (v - cy) * s : cx + (v - cx) * s));
export const esp = (t, eixo = 500) => t.map((v, i) => (i % 2 ? v : 2 * eixo - v));   // espelho horizontal
export function rot(t, graus, cx = 500, cy = 500) {
  const c = Math.cos(graus * RAD), s = Math.sin(graus * RAD), o = [];
  for (let i = 0; i < t.length; i += 2) { const x = t[i] - cx, y = t[i + 1] - cy; o.push(cx + x * c - y * s, cy + x * s + y * c); }
  return o;
}
export const inverter = t => { const o = []; for (let i = t.length - 2; i >= 0; i -= 2) o.push(t[i], t[i + 1]); return o; };
export function comprimento(t) { let s = 0; for (let i = 2; i < t.length; i += 2) s += Math.hypot(t[i] - t[i - 2], t[i + 1] - t[i - 1]); return s; }
export function caixa(tracos) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const t of tracos) for (let i = 0; i < t.length; i += 2) { if (t[i] < x0) x0 = t[i]; if (t[i] > x1) x1 = t[i]; if (t[i + 1] < y0) y0 = t[i + 1]; if (t[i + 1] > y1) y1 = t[i + 1]; }
  return [x0, y0, x1, y1];
}
