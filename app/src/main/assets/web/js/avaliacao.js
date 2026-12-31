// Avaliação do desenho: compara a tinta do aluno com os traços-alvo por campos de distância.
//  cobertura = quanto do alvo foi desenhado (pontos do alvo perto da tinta)
//  precisão  = quanto da tinta ficou no lugar (pontos da tinta perto do alvo ou de traços já feitos)
import { amostrar } from './forma.js';

const CEL = 5, ORIG = -150, N = 260;            // grade de 260 × 260 células de 5 unidades (-150 .. 1150)

function campo(pontos) {
  const INF = 1e9, d = new Float32Array(N * N).fill(INF);
  for (let i = 0; i < pontos.length; i += 2) {
    const cx = Math.floor((pontos[i] - ORIG) / CEL), cy = Math.floor((pontos[i + 1] - ORIG) / CEL);
    if (cx < 0 || cy < 0 || cx >= N || cy >= N) continue;
    d[cy * N + cx] = 0;
  }
  const R2 = Math.SQRT2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + 1);
    if (y > 0) { v = Math.min(v, d[i - N] + 1); if (x > 0) v = Math.min(v, d[i - N - 1] + R2); if (x < N - 1) v = Math.min(v, d[i - N + 1] + R2); }
    d[i] = v;
  }
  for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) {
    const i = y * N + x; let v = d[i];
    if (x < N - 1) v = Math.min(v, d[i + 1] + 1);
    if (y < N - 1) { v = Math.min(v, d[i + N] + 1); if (x < N - 1) v = Math.min(v, d[i + N + 1] + R2); if (x > 0) v = Math.min(v, d[i + N - 1] + R2); }
    d[i] = v;
  }
  for (let i = 0; i < d.length; i++) d[i] *= CEL;
  return d;
}
function dist(c, x, y) {
  const cx = Math.floor((x - ORIG) / CEL), cy = Math.floor((y - ORIG) / CEL);
  if (cx < 0 || cy < 0 || cx >= N || cy >= N) return 1e9;
  return c[cy * N + cx];
}
const junta = tr => { const o = []; for (const t of tr) for (const v of t) o.push(v); return o; };
// tinta do aluno: [{pts: [x, y, pressão, t, ...]}] -> traços [x, y, ...] reamostrados
export function tintaEmTracos(tinta) {
  return tinta.map(t => { const o = []; for (let i = 0; i < t.pts.length; i += 4) o.push(t.pts[i], t.pts[i + 1]); return amostrar(o, 4); });
}
const nota01 = (d, tol) => d <= tol ? 1 : d >= tol * 2 ? 0 : 1 - (d - tol) / tol;

// alvos: traços a desenhar; tinta: traços do aluno ([x, y, ...]); extras: traços onde a tinta também é aceita
export function avaliar(alvos, tinta, tol = 22, extras = []) {
  const pa = junta(alvos), pt = junta(tinta);
  if (pt.length < 4) return { nota: 0, cobertura: 0, precisao: 0, cobertos: alvos.map(a => new Uint8Array(a.length / 2)), vazio: true };
  const cT = campo(pt), cA = campo(pa.concat(junta(extras)));
  let cob = 0, n = 0;
  const cobertos = alvos.map(a => {
    const f = new Uint8Array(a.length / 2);
    for (let i = 0; i < a.length; i += 2) { const d = dist(cT, a[i], a[i + 1]); const s = nota01(d, tol); cob += s; n++; f[i / 2] = s > 0.5 ? 1 : 0; }
    return f;
  });
  cob /= Math.max(1, n);
  let pre = 0, m = 0;
  for (let i = 0; i < pt.length; i += 2) { pre += nota01(dist(cA, pt[i], pt[i + 1]), tol); m++; }
  pre /= Math.max(1, m);
  // desenhar só parte do alvo pesa mais do que sair um pouco da linha
  const bruta = Math.pow(cob, 1.2) * (0.45 + 0.55 * pre);
  const nota = Math.round(100 * Math.max(0, Math.min(1, bruta / 0.97)));
  return { nota, cobertura: cob, precisao: pre, cobertos };
}

// Desenho de memória: a tinta pode estar em outro lugar e tamanho. Alinha (escala + posição)
// pela caixa e refina a posição pelos pares mais próximos, depois avalia.
export function avaliarAlinhado(alvos, tinta, tol = 34) {
  const pa = junta(alvos), pt = junta(tinta);
  if (pt.length < 8) return { ...avaliar(alvos, tinta, tol), tr: [1, 0, 0] };
  const bx = pts => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); } return [x0, y0, x1, y1]; };
  const A = bx(pa), T = bx(pt);
  let s = Math.hypot(A[2] - A[0], A[3] - A[1]) / Math.max(1, Math.hypot(T[2] - T[0], T[3] - T[1]));
  s = Math.max(0.4, Math.min(2.5, s));
  let tx = (A[0] + A[2]) / 2 - (T[0] + T[2]) / 2 * s, ty = (A[1] + A[3]) / 2 - (T[1] + T[3]) / 2 * s;
  const cA = campo(pa);
  // refino: pequenas buscas em volta que diminuem a distância média
  const custo = (s, tx, ty) => { let c = 0; for (let i = 0; i < pt.length; i += 6) c += Math.min(120, dist(cA, pt[i] * s + tx, pt[i + 1] * s + ty)); return c; };
  let melhor = custo(s, tx, ty);
  for (const passo of [40, 20, 10, 5]) {
    let mudou = true, voltas = 0;
    while (mudou && voltas++ < 12) {
      mudou = false;
      for (const [ds, dx, dy] of [[1, passo, 0], [1, -passo, 0], [1, 0, passo], [1, 0, -passo], [1 + passo / 400, 0, 0], [1 - passo / 400, 0, 0]]) {
        const s2 = s * ds, c = custo(s2, tx + dx - (ds - 1) * 500, ty + dy - (ds - 1) * 500);
        if (c < melhor) { melhor = c; s = s2; tx = tx + dx - (ds - 1) * 500; ty = ty + dy - (ds - 1) * 500; mudou = true; }
      }
    }
  }
  const tinta2 = tinta.map(t => t.map((v, i) => i % 2 ? v * s + ty : v * s + tx));
  return { ...avaliar(alvos, tinta2, tol), tr: [s, tx, ty], tinta: tinta2 };
}

export function estrelas(nota) { return nota >= 85 ? 3 : nota >= 70 ? 2 : nota >= 50 ? 1 : 0; }
export function palavra(nota) {
  if (nota >= 95) return 'Perfeito!';
  if (nota >= 88) return 'Excelente!';
  if (nota >= 78) return 'Muito bom!';
  if (nota >= 65) return 'Bom!';
  if (nota >= 50) return 'Quase lá';
  return 'Tente de novo';
}
