// Progresso do aluno: XP, nível, dias seguidos, estrelas por lição e nível de ajuda, recordes.
import { arq } from './nativo.js';

const PADRAO = () => ({
  xp: 0, dias: [], seq: 0, ult: null,
  lic: {},                 // 'trilha/id' -> { tracar: {e, n}, guiado: {e, n}, memoria: {e, n}, livre: true }
  aq: { recorde: 0, rodadas: 0, melhorNivel: 1 },
  cfg: { dedo: false, som: true, vibrar: true, espessura: 1, grade: false, demoAuto: true, tudoLiberado: false },
});
let P = null;
export function carregar() {
  try { P = Object.assign(PADRAO(), JSON.parse(arq.ler('progresso.json') || '{}')); } catch (e) { P = PADRAO(); }
  P.cfg = Object.assign(PADRAO().cfg, P.cfg || {});
  P.aq = Object.assign(PADRAO().aq, P.aq || {});
  return P;
}
let t = 0;
export function salvar(ja) { clearTimeout(t); const f = () => arq.gravar('progresso.json', JSON.stringify(P)); if (ja) f(); else t = setTimeout(f, 400); }
export const dados = () => P;
export const cfg = () => P.cfg;

export const NIVEIS_AJUDA = [
  { id: 'tracar', nome: 'Traçar', desc: 'O traço aparece pontilhado: siga por cima', emoji: '✏️' },
  { id: 'guiado', nome: 'Guiado', desc: 'Veja a demonstração e desenhe sem o pontilhado', emoji: '👀' },
  { id: 'memoria', nome: 'De memória', desc: 'Olhe o modelo e desenhe tudo sozinho', emoji: '🧠' },
];
export function reg(chave) { return P.lic[chave] || (P.lic[chave] = {}); }
export function estrelasDe(chave) { const r = P.lic[chave] || {}; return NIVEIS_AJUDA.reduce((s, n) => s + ((r[n.id] && r[n.id].e) || 0), 0); }
export function registrarResultado(chave, nivel, estrelas, nota) {
  const r = reg(chave), a = r[nivel];
  const recorde = !a || nota > a.n;
  r[nivel] = { e: Math.max(estrelas, a?.e || 0), n: Math.max(nota, a?.n || 0) };
  salvar();
  return recorde;
}

export const TITULOS = ['Rabiscador', 'Aprendiz de desenhista', 'Desenhista iniciante', 'Traço firme', 'Desenhista', 'Bom de lápis', 'Ilustrador', 'Artista', 'Mestre do traço', 'Grande mestre'];
export function nivel() {
  let n = 1, falta = P.xp, passo = 120;
  while (falta >= passo) { falta -= passo; n++; passo = 120 + (n - 1) * 50; }
  return { n, prog: falta / passo, faltam: passo - falta, titulo: TITULOS[Math.min(TITULOS.length - 1, Math.floor((n - 1) / 2))] };
}
export function ganharXp(x) { const a = nivel().n; P.xp += Math.max(0, Math.round(x)); salvar(); return nivel().n > a; }
const hoje = () => new Date().toISOString().slice(0, 10);
export function registrarDia() {
  const h = hoje(); if (P.dias[P.dias.length - 1] === h) return;
  const ontem = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  P.seq = P.dias[P.dias.length - 1] === ontem ? P.seq + 1 : 1;
  P.dias.push(h); if (P.dias.length > 400) P.dias = P.dias.slice(-400);
  salvar();
}
export function sequencia() { const u = P.dias[P.dias.length - 1]; const ontem = new Date(Date.now() - 864e5).toISOString().slice(0, 10); return u === hoje() || u === ontem ? P.seq : 0; }

// desenhos salvos (galeria): desenhos/<nome>.png + índice
export function salvarDesenho(nome, titulo, b64) {
  arq.gravarBase64('desenhos/' + nome + '.png', b64);
  const idx = galeria().filter(g => g.nome !== nome);
  idx.unshift({ nome, titulo, data: Date.now() });
  arq.gravar('desenhos.json', JSON.stringify(idx.slice(0, 300)));
}
export function galeria() { try { return JSON.parse(arq.ler('desenhos.json') || '[]'); } catch (e) { return []; } }
export function lerDesenho(nome) { return arq.lerBase64('desenhos/' + nome + '.png'); }
export function apagarDesenho(nome) { arq.apagar('desenhos/' + nome + '.png'); arq.gravar('desenhos.json', JSON.stringify(galeria().filter(g => g.nome !== nome))); }
