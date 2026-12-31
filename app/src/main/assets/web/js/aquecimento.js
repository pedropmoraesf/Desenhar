// Aquecimento: alvos sorteados (linhas, curvas, círculos, elipses, ondas, espirais, ligar pontos)
// para treinar a mão. Fica mais difícil a cada fase: alvos menores, menos tolerância e, no fim,
// só os pontos de início e fim aparecem.
import { L, C, E, S, rot, mov } from './forma.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const TIPOS = [
  { id: 'linha', nome: 'Linha reta', min: 1 },
  { id: 'curva', nome: 'Curva', min: 1 },
  { id: 'circulo', nome: 'Círculo', min: 1 },
  { id: 'elipse', nome: 'Elipse', min: 2 },
  { id: 'onda', nome: 'Onda', min: 2 },
  { id: 'pontos', nome: 'Ligue os pontos', min: 3 },
  { id: 'espiral', nome: 'Espiral', min: 4 },
  { id: 'quadrado', nome: 'Quadrado', min: 3 },
];
export function sortear(fase) {
  const ok = TIPOS.filter(t => t.min <= fase);
  const t = ok[Math.floor(Math.random() * ok.length)];
  const esc = Math.max(0.55, 1 - fase * 0.06);
  const cx = rnd(380, 620), cy = rnd(380, 620);
  let tracos, so = false;
  switch (t.id) {
    case 'linha': case 'pontos': {
      const a = rnd(0, Math.PI), r = rnd(220, 360) * esc;
      tracos = [L(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r)];
      so = t.id === 'pontos';
      break;
    }
    case 'curva': { const r = rnd(200, 320) * esc, a0 = rnd(0, 360); tracos = [C(cx, cy, r, a0, a0 + rnd(100, 200))]; break; }
    case 'circulo': tracos = [C(cx, cy, rnd(120, 260) * esc, -90, 270)]; break;
    case 'elipse': { const rx = rnd(180, 300) * esc; tracos = [E(cx, cy, rx, rx * rnd(0.3, 0.6), 0, 360, rnd(-40, 40))]; break; }
    case 'onda': {
      const w = rnd(260, 360) * esc, h = rnd(50, 100) * esc, pts = [];
      for (let k = 0; k <= 6; k++) pts.push(cx - w + k * w / 3, cy + (k % 2 ? -h : h) * (k === 0 || k === 6 ? 0 : 1));
      tracos = [rot(S(...pts), rnd(-30, 30), cx, cy)];
      break;
    }
    case 'espiral': { const pts = []; const R = rnd(150, 230) * esc; for (let a = 0; a <= 720; a += 30) { const r = R * a / 720; pts.push(cx + Math.cos(a * Math.PI / 180) * r, cy + Math.sin(a * Math.PI / 180) * r); } tracos = [S(...pts)]; break; }
    case 'quadrado': { const r = rnd(140, 220) * esc; tracos = [rot(L(cx - r, cy - r, cx + r, cy - r).concat(L(cx + r, cy - r, cx + r, cy + r), L(cx + r, cy + r, cx - r, cy + r), L(cx - r, cy + r, cx - r, cy - r)), rnd(-20, 20), cx, cy)]; break; }
  }
  // nas fases altas, metade dos alvos só mostra os pontos de início e fim
  if (!so && fase >= 5 && (t.id === 'linha' || t.id === 'curva') && Math.random() < 0.5) so = true;
  return { tipo: t, tracos, so };
}
export const tolerancia = fase => Math.max(12, 28 - fase * 2);
export const DURACAO = 60;
