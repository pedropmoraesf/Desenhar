// Efeitos de jogo: partículas (faíscas, estrelas, brilhos, confete que gira, gotas de tinta,
// manchas, bolhas, emojis, fogos com rastro), raios de luz, anéis, textos que sobem,
// tremor de tela e "estrelas voando" até o placar.
let cv, g, W = 0, H = 0, dpr = 1, rodando = false;
const parts = [];
const textos = [];
const aneis = [];
const raios = [];
const manchas = [];

export function iniciar(canvas) {
  cv = canvas; g = cv.getContext('2d');
  const r = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; };
  addEventListener('resize', r); r();
}

const rnd = (a, b) => a + Math.random() * (b - a);
const escolha = a => a[Math.floor(Math.random() * a.length)];
export const CORES_FESTA = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff924c', '#52d1dc', '#f15bb5'];
const LIMITE = 1400;   // teto de partículas (tablets mais simples)

function add(p) { if (parts.length < LIMITE) parts.push(p); }

// Sprites pré-desenhados (brilho suave, faísca de 4 pontas, gota com reflexo): desenhar imagens é bem mais
// rápido e bonito do que montar formas a cada quadro.
const sprites = new Map();
const DOURADO = '#ffc300';
// versão mais viva e clara da cor (para os brilhos aparecerem mesmo em cores escuras)
export function clarear(h) {
  const n = parseInt(h.slice(1), 16); let r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
  const m = Math.max(r, g, b), k = m < 140 ? 140 / Math.max(1, m) : 1;
  r = Math.min(255, r * k + 40); g = Math.min(255, g * k + 40); b = Math.min(255, b * k + 40);
  return '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}
function rgba(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function sprite(tipo, cor) {
  const k = tipo + cor;
  let c = sprites.get(k);
  if (c) return c;
  const T = 96, h = T / 2;
  c = document.createElement('canvas'); c.width = c.height = T;
  const x = c.getContext('2d');
  if (tipo === 'luz') {                        // ponto de luz: núcleo branco, cor no meio, borda transparente
    const gr = x.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, rgba(cor, 1)); gr.addColorStop(0.45, rgba(cor, 0.35)); gr.addColorStop(1, rgba(cor, 0));
    x.fillStyle = gr; x.fillRect(0, 0, T, T);
  } else if (tipo === 'brilho') {              // cintilante de 4 pontas com halo
    const gr = x.createRadialGradient(h, h, 0, h, h, h * 0.55);
    gr.addColorStop(0, rgba(cor, 0.7)); gr.addColorStop(1, rgba(cor, 0));
    x.fillStyle = gr; x.fillRect(0, 0, T, T);
    for (const [rx, ry, a] of [[h * 0.95, h * 0.09, 0], [h * 0.95, h * 0.09, Math.PI / 2], [h * 0.5, h * 0.06, Math.PI / 4], [h * 0.5, h * 0.06, -Math.PI / 4]]) {
      x.save(); x.translate(h, h); x.rotate(a);
      const g2 = x.createLinearGradient(-rx, 0, rx, 0);
      g2.addColorStop(0, rgba(cor, 0)); g2.addColorStop(0.32, rgba(cor, 0.95)); g2.addColorStop(0.5, 'rgba(255,255,255,1)'); g2.addColorStop(0.68, rgba(cor, 0.95)); g2.addColorStop(1, rgba(cor, 0));
      x.fillStyle = g2; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.restore();
    }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(h, h, h * 0.1, 0, 7); x.fill();
  } else if (tipo === 'gota') {                // gota de tinta brilhante
    const gr = x.createRadialGradient(h * 0.8, h * 0.75, h * 0.05, h, h, h * 0.9);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.25, rgba(cor, 1)); gr.addColorStop(0.9, rgba(cor, 1)); gr.addColorStop(1, rgba(cor, 0));
    x.fillStyle = gr; x.beginPath(); x.arc(h, h, h * 0.9, 0, 7); x.fill();
  }
  sprites.set(k, c);
  return c;
}

function laco() {
  if (rodando) return;
  rodando = true;
  let t0 = performance.now();
  const passo = (t) => {
    const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    // raios de luz girando
    for (let i = raios.length - 1; i >= 0; i--) {
      const r = raios[i]; r.t += dt;
      const u = r.t / r.dur;
      if (u >= 1) { raios.splice(i, 1); continue; }
      g.save(); g.translate(r.x, r.y); g.rotate(r.rot + r.t * 0.9);
      g.globalAlpha = Math.sin(u * Math.PI) * 0.45;
      const R = r.R * (0.4 + 0.6 * Math.min(1, u * 3));
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
      gr.addColorStop(0, r.cor); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      for (let k = 0; k < r.n; k++) {
        g.rotate(Math.PI * 2 / r.n);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(R, -R * 0.12); g.lineTo(R, R * 0.12); g.closePath(); g.fill();
      }
      g.restore();
    }
    // manchas de tinta (respingos que caíram)
    for (let i = manchas.length - 1; i >= 0; i--) {
      const m = manchas[i]; m.t += dt;
      const u = m.t / m.dur;
      if (u >= 1) { manchas.splice(i, 1); continue; }
      g.globalAlpha = (1 - u) * 0.8;
      g.fillStyle = m.cor;
      const s = m.r * (u < 0.12 ? u / 0.12 : 1);
      g.beginPath();
      for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * 2, rr = s * (0.75 + 0.25 * Math.sin(a * 3 + m.f)); g.lineTo(m.x + Math.cos(a) * rr, m.y + Math.sin(a) * rr); }
      g.fill();
    }
    for (let i = aneis.length - 1; i >= 0; i--) {
      const a = aneis[i]; a.t += dt;
      const u = a.t / a.dur;
      if (u >= 1) { aneis.splice(i, 1); continue; }
      g.globalAlpha = (1 - u) * 0.9; g.strokeStyle = a.cor; g.lineWidth = a.larg * (1 - u) + 1;
      g.beginPath(); g.arc(a.x, a.y, a.r0 + (a.r1 - a.r0) * (1 - Math.pow(1 - u, 3)), 0, Math.PI * 2); g.stroke();
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vida -= dt;
      if (p.vida <= 0) {
        parts.splice(i, 1);
        if (p.aoChegar) p.aoChegar();
        if (p.estoura) p.estoura(p.x, p.y);
        continue;
      }
      if (p.alvo) {
        // voa em curva até o alvo (ex.: placar)
        p.t = Math.min(1, p.t + dt / p.dur);
        const tt = Math.max(0, p.t), u = tt * tt * (3 - 2 * tt);
        const cx = (p.x0 + p.alvo.x) / 2 + p.curva, cy = Math.min(p.y0, p.alvo.y) - 80;
        p.x = (1 - u) * (1 - u) * p.x0 + 2 * (1 - u) * u * cx + u * u * p.alvo.x;
        p.y = (1 - u) * (1 - u) * p.y0 + 2 * (1 - u) * u * cy + u * u * p.alvo.y;
        if (p.t >= 1) { p.vida = 0; }
      } else {
        if (p.rastro) { p.rastro.push(p.x, p.y); if (p.rastro.length > 16) p.rastro.splice(0, 2); }
        p.vy += p.grav * dt; p.vx *= p.atrito; p.vy *= p.atrito;
        if (p.balanca) p.vx += Math.sin(p.vida * p.balanca) * 30 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.chao && p.y > p.chao) { manchas.push({ x: p.x, y: p.chao, r: p.tam * 2.2, cor: p.cor, t: 0, dur: 1.2, f: rnd(0, 6) }); p.vida = 0; continue; }
      }
      const a = Math.min(1, p.vida / p.fade);
      if (p.rastro && p.rastro.length > 3) {
        // rastro afinando para trás
        g.strokeStyle = p.cor; g.lineCap = 'round';
        const m = p.rastro.length / 2;
        for (let k = 1; k < m; k++) {
          g.globalAlpha = a * 0.55 * k / m; g.lineWidth = p.tam * 0.9 * k / m;
          g.beginPath(); g.moveTo(p.rastro[k * 2 - 2], p.rastro[k * 2 - 1]); g.lineTo(p.rastro[k * 2], p.rastro[k * 2 + 1]); g.stroke();
        }
        g.globalAlpha = a * 0.55; g.lineWidth = p.tam * 0.9;
        g.beginPath(); g.moveTo(p.rastro[p.rastro.length - 2], p.rastro[p.rastro.length - 1]); g.lineTo(p.x, p.y); g.stroke();
      }
      g.globalAlpha = a;
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
      const s = p.tam * (p.cresce ? (1 + (1 - a) * 1.5) : p.encolhe ? 0.35 + 0.65 * a : 1);
      switch (p.tipo) {
        case 'estrela': estrela(s, p.cor); break;
        case 'brilho': { const k = s * 2.4 * (0.55 + 0.45 * Math.abs(Math.sin(p.vida * 9 + p.f))); g.drawImage(sprite('brilho', p.cor), -k, -k, k * 2, k * 2); break; }
        case 'luz': { const k = s * 2.6; g.drawImage(sprite('luz', p.cor), -k, -k, k * 2, k * 2); break; }
        case 'confete': { g.scale(1, Math.cos(p.rot * 2.2 + p.f)); g.fillStyle = p.cor; g.fillRect(-s, -s * 0.45, 2 * s, s * 0.9); break; }
        case 'fita': { g.strokeStyle = p.cor; g.lineWidth = s * 0.5; g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(k * s * 0.6 - s * 2.1, Math.sin(k * 1.3 + p.vida * 9) * s * 0.6); g.stroke(); break; }
        case 'fumaca': g.fillStyle = p.cor; g.globalAlpha = a * 0.35; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); break;
        case 'gota': { const v = Math.hypot(p.vx, p.vy), est = 1 + Math.min(1.4, v / 450); g.rotate(Math.atan2(p.vy, p.vx) - p.rot); g.scale(est, 1 / Math.sqrt(est)); g.drawImage(sprite('gota', p.cor), -s * 1.1, -s * 1.1, s * 2.2, s * 2.2); break; }
        case 'bolha': { g.strokeStyle = p.cor; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, s, 0, 7); g.stroke(); g.globalAlpha = a * 0.6; g.fillStyle = '#fff'; g.beginPath(); g.arc(-s * 0.35, -s * 0.35, s * 0.22, 0, 7); g.fill(); break; }
        case 'emoji': { g.font = `${s * 2}px "Noto Color Emoji", "Segoe UI Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.txt, 0, 0); break; }
        default: if (p.brilho) { const k = s * 2.6; g.drawImage(sprite('luz', p.cor), -k, -k, k * 2, k * 2); } else { g.fillStyle = p.cor; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); }
      }
      g.restore();
    }
    for (let i = textos.length - 1; i >= 0; i--) {
      const t = textos[i]; t.t += dt;
      const u = t.t / t.dur;
      if (u >= 1) { textos.splice(i, 1); continue; }
      const pop = u < 0.15 ? 0.5 + u / 0.15 * 0.7 : u < 0.25 ? 1.2 - (u - 0.15) / 0.1 * 0.2 : 1;
      g.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1;
      g.save(); g.translate(t.x, t.y - u * t.sobe); g.scale(pop, pop); g.rotate(t.gira ? Math.sin(u * 12) * 0.08 * (1 - u) : 0);
      g.font = `900 ${t.tam}px "Segoe UI", Roboto, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = Math.max(3, t.tam / 7); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineJoin = 'round';
      g.strokeText(t.txt, 0, 2);
      const gr = g.createLinearGradient(0, -t.tam / 2, 0, t.tam / 2);
      gr.addColorStop(0, t.cor2 || '#fff'); gr.addColorStop(1, t.cor);
      g.fillStyle = gr; g.fillText(t.txt, 0, 0);
      g.restore();
    }
    g.globalAlpha = 1;
    if (parts.length || textos.length || aneis.length || raios.length || manchas.length) requestAnimationFrame(passo);
    else { rodando = false; g.clearRect(0, 0, W, H); }
  };
  requestAnimationFrame(passo);
}

function estrela(r, cor) {
  g.fillStyle = cor;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath(); g.fill();
}
export function explosao(x, y, o = {}) {
  const n = o.n ?? 26, cores = o.cores || [o.cor || '#ffd54f'];
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), v = rnd(o.vmin ?? 80, o.vmax ?? 380);
    add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.subir ?? 60), grav: o.grav ?? 520, atrito: o.atrito ?? 0.985,
      vida: rnd(0.5, o.vida ?? 1.1), fade: 0.4, tam: rnd(o.tmin ?? 2, o.tmax ?? 5), cor: cores[i % cores.length], tipo: o.tipo || 'faisca',
      rot: rnd(0, 6), vr: rnd(-8, 8), brilho: o.brilho ?? true, cresce: o.tipo === 'fumaca', encolhe: o.tipo !== 'fumaca' && o.tipo !== 'estrela', f: rnd(0, 6), rastro: o.rastro ? [] : null });
  }
  laco();
}

export function faisca(x, y, cor) {
  for (let i = 0; i < 3; i++) add({ x, y, vx: rnd(-60, 60), vy: rnd(-90, -20), grav: 200, atrito: 0.97, vida: rnd(0.25, 0.5), fade: 0.25, tam: rnd(1.2, 2.6), cor, tipo: 'faisca', rot: 0, vr: 0, brilho: true });
  laco();
}

// purpurina que acompanha o pincel
export function rastro(x, y, cor) {
  // pontinhos de luz na cor da tinta que sobem devagar e um cintilante de vez em quando
  add({ x: x + rnd(-5, 5), y: y + rnd(-5, 5), vx: rnd(-25, 25), vy: rnd(-55, -15), grav: -10, atrito: 0.95, vida: rnd(0.45, 0.8), fade: 0.45, tam: rnd(2.2, 3.6), cor, tipo: 'luz', rot: 0, vr: 0, encolhe: true });
  if (Math.random() < 0.45) add({ x: x + rnd(-10, 10), y: y + rnd(-10, 10), vx: rnd(-15, 15), vy: rnd(-40, -10), grav: 0, atrito: 0.94, vida: rnd(0.4, 0.75), fade: 0.4, tam: rnd(3.5, 6), cor: Math.random() < 0.5 ? DOURADO : clarear(cor), tipo: 'brilho', rot: rnd(0, 1), vr: rnd(-1.5, 1.5), f: rnd(0, 6), encolhe: true });
  laco();
}

// anel de cintilantes que se abre em volta de um ponto (área completada)
export function coroa(x, y, cor, R = 46, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + rnd(-0.1, 0.1), v = rnd(110, 170);
    add({ x: x + Math.cos(a) * R * 0.3, y: y + Math.sin(a) * R * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: 40, atrito: 0.9, vida: rnd(0.55, 0.8), fade: 0.5, tam: rnd(4, 6.5), cor: i % 3 === 0 ? DOURADO : i % 3 === 1 ? clarear(cor) : cor, tipo: 'brilho', rot: a, vr: rnd(-2, 2), f: rnd(0, 6), encolhe: true });
  }
  laco();
}

// brilhos que cintilam em volta de um ponto
export function brilhos(x, y, o = {}) {
  const n = o.n ?? 14, cores = o.cores || ['#ffffff', '#fff3b0', o.cor || '#ffd60a'], R = o.raio ?? 60;
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), d = rnd(0, R);
    add({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: Math.cos(a) * rnd(10, 60), vy: Math.sin(a) * rnd(10, 60) - 20, grav: 30, atrito: 0.95,
      vida: rnd(0.5, 1.1), fade: 0.5, tam: rnd(4, o.tmax ?? 10), cor: cores[i % cores.length], tipo: 'brilho', rot: rnd(0, 1), vr: rnd(-1, 1), f: rnd(0, 6), encolhe: true });
  }
  laco();
}

// respingo de tinta: gotas que voam, caem e deixam manchas
export function respingo(x, y, cor, forca = 1) {
  const n = Math.round(10 * forca);
  for (let i = 0; i < n; i++) {
    const a = rnd(-Math.PI, 0), v = rnd(120, 360) * forca;
    add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: 900, atrito: 0.99, vida: 1.4, fade: 0.2, tam: rnd(3, 6.5), cor, tipo: 'gota', rot: 0, vr: 0, chao: y + rnd(25, 90) });
  }
  manchas.push({ x, y, r: 9 * forca, cor, t: 0, dur: 0.9, f: rnd(0, 6) });
  laco();
}

export function bolhas(x, y, cor = '#9be7ff', n = 10) {
  for (let i = 0; i < n; i++) add({ x: x + rnd(-30, 30), y: y + rnd(-10, 10), vx: rnd(-20, 20), vy: rnd(-140, -60), grav: -30, atrito: 0.98, vida: rnd(0.9, 1.8), fade: 0.5, tam: rnd(4, 11), cor, tipo: 'bolha', rot: 0, vr: 0, balanca: rnd(4, 8) });
  laco();
}

export function emojis(x, y, lista, n = 8, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = rnd(-Math.PI * 0.9, -Math.PI * 0.1), v = rnd(o.vmin ?? 160, o.vmax ?? 420);
    add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: o.grav ?? 420, atrito: 0.985, vida: rnd(1.1, o.vida ?? 1.8), fade: 0.5, tam: rnd(o.tmin ?? 10, o.tmax ?? 18), txt: escolha(lista), tipo: 'emoji', rot: rnd(-0.4, 0.4), vr: rnd(-3, 3) });
  }
  laco();
}

export function raiosDeLuz(x, y, cor = '#fff3b0', R = 160, dur = 1.1) {
  raios.push({ x, y, cor, R, dur, t: 0, rot: rnd(0, 6), n: 12 });
  laco();
}

export function texto(x, y, txt, cor = '#ffca28', tam = 34, o = {}) {
  textos.push({ x, y, txt, cor, cor2: o.cor2, tam, t: 0, dur: o.dur ?? 1.3, sobe: o.sobe ?? 70, gira: o.gira });
  laco();
}

export function anel(x, y, cor = '#ffd54f', r1 = 120) {
  aneis.push({ x, y, cor, r0: 6, r1, larg: 10, t: 0, dur: 0.7 });
  laco();
}

export function confete(qtd = 160) {
  for (let i = 0; i < qtd; i++) {
    const esquerda = i % 2 === 0;
    const ang = rnd(0.55, 1.25);               // ângulo acima da horizontal
    const v = rnd(500, 1050);
    add({ x: esquerda ? -10 : W + 10, y: H * rnd(0.55, 0.9), vx: Math.cos(ang) * v * (esquerda ? 1 : -1), vy: -Math.sin(ang) * v,
      grav: 620, atrito: 0.99, vida: rnd(2.2, 3.6), fade: 0.8, tam: rnd(4, 8), cor: CORES_FESTA[i % CORES_FESTA.length], tipo: i % 7 === 0 ? 'fita' : 'confete', rot: rnd(0, 6), vr: rnd(-12, 12), f: rnd(0, 6) });
  }
  laco();
}

// confete caindo do alto, balançando
export function chuvaConfete(qtd = 120) {
  for (let i = 0; i < qtd; i++) add({ x: rnd(0, W), y: rnd(-H * 0.5, -10), vx: rnd(-30, 30), vy: rnd(60, 160), grav: 60, atrito: 0.995, vida: rnd(3, 5), fade: 0.8,
    tam: rnd(4, 8), cor: CORES_FESTA[i % CORES_FESTA.length], tipo: i % 6 === 0 ? 'fita' : 'confete', rot: rnd(0, 6), vr: rnd(-8, 8), f: rnd(0, 6), balanca: rnd(2, 5) });
  laco();
}

// fogos de artifício: foguete com rastro que sobe e estoura em brilhos e estrelas
export function fogos(n = 5, cores) {
  for (let i = 0; i < n; i++) {
    const x = rnd(W * 0.15, W * 0.85), alvoY = rnd(H * 0.12, H * 0.42);
    const vy = -Math.sqrt(2 * 700 * (H - alvoY)) * rnd(0.95, 1.02);
    const cs = cores || escolha([['#ff4d8d', '#ffd60a'], ['#4cc9f0', '#ffffff'], ['#2bb673', '#ffe066'], ['#9d4edd', '#ff9f1c'], ['#ff595e', '#ffca3a']]);
    setTimeout(() => {
      add({ x, y: H + 10, vx: rnd(-40, 40), vy, grav: 700, atrito: 1, vida: Math.abs(vy) / 700, fade: 0.1, tam: 3, cor: cs[0], tipo: 'faisca', rot: 0, vr: 0, brilho: true, rastro: [],
        estoura: (ex, ey) => {
          explosao(ex, ey, { n: 50, cores: cs, vmin: 90, vmax: 360, grav: 140, atrito: 0.97, subir: 0, vida: 1.7, tmax: 3.2, rastro: true });
          brilhos(ex, ey, { n: 16, raio: 90, cores: ['#ffffff', ...cs] });
          anel(ex, ey, cs[0], 110);
        } });
      laco();
    }, i * rnd(180, 320));
  }
}

// estrelas que voam até um ponto (placar) e chamam aoChegar em cada uma
export function voarAte(x, y, alvo, qtd = 6, cor = '#ffd54f', aoChegar) {
  for (let i = 0; i < qtd; i++) {
    add({ x, y, x0: x + rnd(-20, 20), y0: y + rnd(-10, 10), alvo, t: -i * 0.06, dur: rnd(0.55, 0.8), curva: rnd(-140, 140),
      vida: 3, fade: 0.2, tam: rnd(7, 11), cor, tipo: 'estrela', rot: 0, vr: 0, aoChegar });
  }
  laco();
}

export function tremer(el, forca = 8) {
  if (!el) return;
  el.animate([
    { transform: 'translate(0,0)' }, { transform: `translate(${-forca}px, ${forca / 2}px)` }, { transform: `translate(${forca}px, ${-forca / 2}px)` },
    { transform: `translate(${-forca / 2}px, ${-forca / 3}px)` }, { transform: `translate(${forca / 2}px, ${forca / 3}px)` }, { transform: 'translate(0,0)' },
  ], { duration: 320, easing: 'ease-out' });
}

export function pulsar(el, escala = 1.25) {
  if (!el) return;
  el.animate([{ transform: 'scale(1)' }, { transform: `scale(${escala})` }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' });
}

// contador que sobe animado
export function contar(el, de, ate, ms = 700, fmt = v => v.toLocaleString('pt-BR')) {
  const t0 = performance.now();
  const f = t => {
    const u = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - u, 3);
    el.textContent = fmt(Math.round(de + (ate - de) * e));
    if (u < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
