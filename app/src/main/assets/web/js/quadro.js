// Quadro de desenho: folha 1000 × 1000 ajustada à tela, camadas (papel+guias, tinta, animação),
// entrada só da S Pen (o dedo só aproxima e move a folha, a não ser que se libere nos ajustes),
// borracha pelo botão da caneta, demonstração animada dos traços e revisão (verde/vermelho).
import { comprimento } from './forma.js';

const PAPEL = '#fffdf7';
export class Quadro {
  constructor(host, o = {}) {
    this.host = host; this.o = o; this.ev = o.ev || {};
    this.cfg = Object.assign({ dedo: false, espessura: 1, grade: false }, o.cfg || {});
    this.cs = ['fundo', 'tinta', 'anim'].map(n => { const c = document.createElement('canvas'); c.className = 'q-' + n; host.append(c); return c; });
    [this.gF, this.gT, this.gA] = this.cs.map((c, i) => c.getContext('2d', i === 2 ? { desynchronized: true } : undefined) || c.getContext('2d'));
    // camada só do traço em andamento, desenhado aos pedaços assim que a caneta manda cada ponto
    this.cV = document.createElement('canvas'); this.cV.className = 'q-vivo'; this.cV.style.pointerEvents = 'none';
    host.insertBefore(this.cV, this.cs[2]);
    this.gV = this.cV.getContext('2d', { desynchronized: true }) || this.cV.getContext('2d');
    this.tracos = [];            // tinta do aluno: { pts: [x, y, pressão, t, ...], passo }
    this.passo = 0;
    this.camadas = { guias: [], fantasmas: [], alvo: null, referencia: null, pontos: null };
    this.demo = null; this.revisao = null; this.cursor = null; this.vivo = null;
    this.z = 1; this.ox = 0; this.oy = 0; this.zoom = 1; this.px = 0; this.py = 0;
    this.toques = new Map(); this.pinca = null;
    this.ligar();
    this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(host);
    this.medir();
  }

  // ------------------------------------------------------------ vista
  medir() {
    const r = this.host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.dpr = Math.min(2.5, devicePixelRatio || 1);
    this.W = r.width; this.H = r.height;
    for (const c of [...this.cs, this.cV]) { c.width = Math.round(r.width * this.dpr); c.height = Math.round(r.height * this.dpr); c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; }
    this.ajustar();
  }
  ajustar() {
    const m = 10, base = Math.min((this.W - m * 2) / 1000, (this.H - m * 2) / 1000);
    this.z = base * this.zoom;
    this.ox = (this.W - 1000 * base) / 2 + this.px - (this.zoom - 1) * 500 * base;
    this.oy = (this.H - 1000 * base) / 2 + this.py - (this.zoom - 1) * 500 * base;
    this.desenharFundo(); this.desenharTinta(); this.desenharVivo(); this.desenharAnim();
  }
  enquadrar() { this.zoom = 1; this.px = 0; this.py = 0; this.ajustar(); }
  paraMundo(cx, cy) { const r = this.cs[0].getBoundingClientRect(); return [(cx - r.left - this.ox) / this.z, (cy - r.top - this.oy) / this.z]; }
  paraTela(x, y) { const r = this.cs[0].getBoundingClientRect(); return [r.left + this.ox + x * this.z, r.top + this.oy + y * this.z]; }
  transf(g) { const d = this.dpr; g.setTransform(d * this.z, 0, 0, d * this.z, d * this.ox, d * this.oy); }

  // ------------------------------------------------------------ camadas
  definir(c) { Object.assign(this.camadas, c); this.desenharFundo(); }
  desenharFundo() {
    const g = this.gF, d = this.dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#e9e4da'; g.fillRect(0, 0, this.cs[0].width, this.cs[0].height);
    this.transf(g);
    g.shadowColor = 'rgba(70,50,20,.16)'; g.shadowBlur = 16 * d; g.fillStyle = PAPEL; g.fillRect(0, 0, 1000, 1000); g.shadowBlur = 0;
    if (this.cfg.grade) {
      g.strokeStyle = 'rgba(120,150,190,.14)'; g.lineWidth = 1 / this.z;
      g.beginPath(); for (let k = 50; k < 1000; k += 50) { g.moveTo(k, 0); g.lineTo(k, 1000); g.moveTo(0, k); g.lineTo(1000, k); } g.stroke();
    }
    const C = this.camadas;
    const linha = (t, cor, larg, tr) => { g.strokeStyle = cor; g.lineWidth = larg; g.setLineDash(tr || []); g.beginPath(); g.moveTo(t[0], t[1]); for (let i = 2; i < t.length; i += 2) g.lineTo(t[i], t[i + 1]); g.stroke(); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (C.referencia) { g.globalAlpha = C.referencia.alfa ?? 0.22; for (const t of C.referencia.tracos) linha(t, '#7a8597', 3); g.globalAlpha = 1; }
    for (const t of C.guias) linha(t, 'rgba(70,130,220,.45)', 2.2, [10, 9]);
    for (const t of C.fantasmas) linha(t, 'rgba(120,120,135,.22)', 3);
    if (C.alvo) {
      for (const t of C.alvo) linha(t, 'rgba(255,255,255,.9)', 11);
      for (const t of C.alvo) linha(t, 'rgba(255,77,141,.85)', 4.2, [2, 11]);
      // início de cada traço (bolinha) e direção (setinha)
      for (const t of C.alvo) {
        g.fillStyle = '#2bb673'; g.beginPath(); g.arc(t[0], t[1], 9, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(t[0], t[1], 3.5, 0, 7); g.fill();
        const k = Math.min(t.length - 2, 14);
        if (k >= 4) {
          const ax = t[k], ay = t[k + 1], a = Math.atan2(t[k + 1] - t[k - 2], t[k] - t[k - 2]);
          g.fillStyle = '#2bb673'; g.beginPath(); g.moveTo(ax + Math.cos(a) * 12, ay + Math.sin(a) * 12);
          g.lineTo(ax + Math.cos(a + 2.5) * 9, ay + Math.sin(a + 2.5) * 9); g.lineTo(ax + Math.cos(a - 2.5) * 9, ay + Math.sin(a - 2.5) * 9); g.fill();
        }
      }
    }
    if (C.pontos) {
      C.pontos.forEach(([x, y], i) => {
        g.fillStyle = i === 0 ? '#2bb673' : '#ff4d8d'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
      });
    }
    g.setLineDash([]);
  }

  // ------------------------------------------------------------ tinta (lápis com pressão, exatamente como foi desenhado)
  traco(g, t, cor) {
    const p = t.pts, n = p.length / 4, base = 2.6 * this.cfg.espessura;
    g.strokeStyle = cor || t.cor || '#26262c'; g.lineCap = 'round'; g.lineJoin = 'round';
    if (n === 1) { g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(p[0], p[1], base * 0.6, 0, 7); g.fill(); return; }
    for (let i = 1; i < n; i++) {
      const pr = (p[i * 4 + 2] + p[i * 4 - 2]) / 2 || 0.5;
      g.lineWidth = base * (0.45 + 0.9 * pr);
      g.beginPath(); g.moveTo(p[i * 4 - 4], p[i * 4 - 3]); g.lineTo(p[i * 4], p[i * 4 + 1]); g.stroke();
    }
  }
  // traço em andamento: inteiro quando a vista muda, e depois só os segmentos novos
  desenharVivo() {
    const g = this.gV;
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cV.width, this.cV.height);
    if (this.vivo) { this.vivo.feito = 0; this.desenharVivoPedaco(); }
  }
  desenharVivoPedaco() {
    const v = this.vivo, g = this.gV;
    if (!v) return;
    const p = v.pts, n = p.length / 4, base = 2.6 * this.cfg.espessura;
    this.transf(g);
    g.strokeStyle = '#26262c'; g.fillStyle = '#26262c'; g.lineCap = 'round'; g.lineJoin = 'round';
    let i0 = v.feito || 0;
    if (i0 === 0) { g.beginPath(); g.arc(p[0], p[1], base * (0.45 + 0.9 * (p[2] || 0.5)) / 2, 0, 7); g.fill(); i0 = 1; }
    for (let i = i0; i < n; i++) {
      const pr = (p[i * 4 + 2] + p[i * 4 - 2]) / 2 || 0.5;
      g.lineWidth = base * (0.45 + 0.9 * pr);
      g.beginPath(); g.moveTo(p[i * 4 - 4], p[i * 4 - 3]); g.lineTo(p[i * 4], p[i * 4 + 1]); g.stroke();
    }
    v.feito = n;
  }
  limparVivo() { if (this.gV) { this.gV.setTransform(1, 0, 0, 1, 0, 0); this.gV.clearRect(0, 0, this.cV.width, this.cV.height); } }
  desenharTinta() {
    const g = this.gT;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cs[1].width, this.cs[1].height);
    this.transf(g);
    for (const t of this.tracos) this.traco(g, t, t.passo < this.passo && this.o.apagarAnteriores ? '#888' : null);
  }
  desenharAnim() {
    const g = this.gA;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cs[2].width, this.cs[2].height);
    this.transf(g);
    const agora = performance.now();
    let continuar = false;
    // revisão: alvo em verde onde acertou e vermelho onde faltou
    if (this.revisao) {
      const r = this.revisao, u = (agora - r.t0) / r.ms;
      if (u >= 1) this.revisao = null;
      else {
        continuar = true;
        g.globalAlpha = u < 0.7 ? 1 : (1 - u) / 0.3;
        r.alvos.forEach((t, k) => {
          const f = r.cobertos[k];
          for (let i = 2; i < t.length; i += 2) {
            g.strokeStyle = f[i / 2] ? 'rgba(43,182,115,.85)' : 'rgba(229,56,59,.85)'; g.lineWidth = f[i / 2] ? 5 : 6;
            g.beginPath(); g.moveTo(t[i - 2], t[i - 1]); g.lineTo(t[i], t[i + 1]); g.stroke();
          }
        });
        g.globalAlpha = 1;
      }
    }
    // demonstração: "mão fantasma" desenhando os traços
    if (this.demo) {
      const d = this.demo, el = (agora - d.t0) / 1000 * d.vel;
      let resto = el, ponta = null;
      g.strokeStyle = 'rgba(67,97,238,.85)'; g.lineWidth = 5; g.lineCap = 'round';
      for (const t of d.tracos) {
        const L = comprimento(t);
        g.beginPath(); g.moveTo(t[0], t[1]);
        let s = 0;
        for (let i = 2; i < t.length; i += 2) {
          const seg = Math.hypot(t[i] - t[i - 2], t[i + 1] - t[i - 1]);
          if (s + seg > resto) { const f = (resto - s) / seg; ponta = [t[i - 2] + (t[i] - t[i - 2]) * f, t[i - 1] + (t[i + 1] - t[i - 1]) * f]; g.lineTo(ponta[0], ponta[1]); break; }
          s += seg; g.lineTo(t[i], t[i + 1]);
        }
        g.stroke();
        resto -= L + d.pausa;
        if (resto < 0) { if (!ponta && resto > -d.pausa) ponta = [t[t.length - 2], t[t.length - 1]]; break; }
      }
      if (ponta) {
        const pul = 1 + 0.25 * Math.sin(agora / 90);
        g.fillStyle = 'rgba(67,97,238,.25)'; g.beginPath(); g.arc(ponta[0], ponta[1], 22 * pul, 0, 7); g.fill();
        g.fillStyle = '#4361ee'; g.beginPath(); g.arc(ponta[0], ponta[1], 8, 0, 7); g.fill();
        if (this.ev.aoDemoPonta && agora - (d.ultFx || 0) > 60) { d.ultFx = agora; this.ev.aoDemoPonta(...this.paraTela(ponta[0], ponta[1])); }
      }
      if (resto >= 0) { const fim = d.aoFim; this.demo = null; fim && setTimeout(fim, 250); }
      else continuar = true;
    }
    // cursor da caneta pairando sobre a tela
    if (this.cursor && !this.vivo) {
      g.fillStyle = this.cursor.borracha ? 'rgba(229,56,59,.35)' : 'rgba(38,38,44,.35)';
      g.beginPath(); g.arc(this.cursor.x, this.cursor.y, this.cursor.borracha ? 18 : 3.5, 0, 7); g.fill();
    }
    if (continuar) this.pedir();
  }
  pedir() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.desenharAnim(); }); }

  demonstrar(tracos, aoFim, vel = 520) {
    if (!tracos || !tracos.length) { aoFim && aoFim(); return; }
    this.demo = { tracos, t0: performance.now(), vel, pausa: 90, aoFim };
    this.pedir();
  }
  pararDemo() { this.demo = null; this.pedir(); }
  mostrarRevisao(alvos, cobertos, ms = 1700) { this.revisao = { alvos, cobertos, t0: performance.now(), ms }; this.pedir(); }

  // ------------------------------------------------------------ entrada
  ligar() {
    const c = this.cs[2];
    c.addEventListener('pointerdown', e => this.baixar(e));
    c.addEventListener('pointermove', e => this.mover(e));
    if ('onpointerrawupdate' in window) c.addEventListener('pointerrawupdate', e => this.moverBruto(e));
    c.addEventListener('pointerup', e => this.subir(e));
    c.addEventListener('pointercancel', e => this.subir(e));
    c.addEventListener('pointerleave', e => { if (e.pointerType === 'pen') { this.cursor = null; this.pedir(); } });
    c.addEventListener('contextmenu', e => e.preventDefault());
  }
  desenha(e) { return e.pointerType === 'pen' || (this.cfg.dedo && (e.pointerType === 'touch' || e.pointerType === 'mouse')); }
  borracha(e) { return e.pointerType === 'pen' && (e.button === 5 || (e.buttons & 32) || (e.buttons & 2)); }
  baixar(e) {
    if (this.bloqueado) return;
    if (this.desenha(e) && !(e.pointerType === 'touch' && this.toques.size)) {
      try { this.cs[2].setPointerCapture(e.pointerId); } catch (_) { }
      const [x, y] = this.paraMundo(e.clientX, e.clientY);
      if (this.borracha(e)) { this.apagando = { pid: e.pointerId }; this.apagarEm(x, y); return; }
      this.vivo = { pid: e.pointerId, pts: [x, y, e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5, 0], t0: e.timeStamp, passo: this.passo };
      this.ev.aoIniciar && this.ev.aoIniciar(e.clientX, e.clientY);
      this.desenharVivo();
      this.pedir();
      return;
    }
    if (e.pointerType === 'touch') {
      if (this.vivo) return;               // palma da mão enquanto a caneta desenha
      this.toques.set(e.pointerId, { x: e.clientX, y: e.clientY, t0: performance.now() });
      if (this.toques.size === 1) this.ev.aoDedo && this.ev.aoDedo();
      if (this.toques.size === 2) { const [a, b] = [...this.toques.values()]; this.pinca = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, zoom: this.zoom, px: this.px, py: this.py }; }
    }
  }
  addPonto(ev) {
    const v = this.vivo, [x, y] = this.paraMundo(ev.clientX, ev.clientY), n = v.pts.length;
    if (Math.hypot(x - v.pts[n - 4], y - v.pts[n - 3]) < 0.8) return;
    v.pts.push(x, y, ev.pointerType === 'pen' ? ev.pressure || 0.5 : 0.5, Math.max(0, ev.timeStamp - v.t0));
    this.ev.aoPonto && this.ev.aoPonto(x, y, ev.clientX, ev.clientY);
  }
  mover(e) {
    if (this.vivo && e.pointerId === this.vivo.pid) {
      if (!this.vivo.bruto) {
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
        for (const ev of evs.length ? evs : [e]) this.addPonto(ev);
        this.desenharVivoPedaco();
      }
      return;
    }
    if (this.apagando && e.pointerId === this.apagando.pid) { const [x, y] = this.paraMundo(e.clientX, e.clientY); this.apagarEm(x, y); this.cursor = { x, y, borracha: true }; this.pedir(); return; }
    if (e.pointerType === 'pen') { const [x, y] = this.paraMundo(e.clientX, e.clientY); this.cursor = { x, y, borracha: !!(e.buttons & 2) }; this.pedir(); return; }
    const t = this.toques.get(e.pointerId);
    if (t) {
      t.x = e.clientX; t.y = e.clientY;
      if (this.pinca && this.toques.size >= 2) {
        const [a, b] = [...this.toques.values()], P = this.pinca;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        this.zoom = Math.max(1, Math.min(4, P.zoom * d / P.d0));
        this.px = P.px + ((a.x + b.x) / 2 - P.cx); this.py = P.py + ((a.y + b.y) / 2 - P.cy);
        this.ajustar();
      }
    }
  }
  moverBruto(e) {
    if (!this.vivo || e.pointerId !== this.vivo.pid) return;
    this.vivo.bruto = true;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of evs.length ? evs : [e]) this.addPonto(ev);
    this.desenharVivoPedaco();
  }
  subir(e) {
    if (this.vivo && e.pointerId === this.vivo.pid) {
      const v = this.vivo; this.vivo = null;
      const t = { pts: v.pts, passo: v.passo };
      this.tracos.push(t);
      this.transf(this.gT); this.traco(this.gT, t);
      this.limparVivo();
      this.pedir();
      this.ev.aoTraco && this.ev.aoTraco(t, e.clientX, e.clientY);
      return;
    }
    if (this.apagando && e.pointerId === this.apagando.pid) { this.apagando = null; this.cursor = null; this.pedir(); this.ev.aoApagar && this.ev.aoApagar(); return; }
    const t = this.toques.get(e.pointerId);
    if (t) {
      this.toques.delete(e.pointerId);
      if (this.toques.size < 2) this.pinca = null;
      if (performance.now() - t.t0 < 250 && this.ultimoToque && performance.now() - this.ultimoToque < 350) this.enquadrar();
      this.ultimoToque = performance.now();
    }
  }
  apagarEm(x, y) {
    const r = 16, antes = this.tracos.length;
    this.tracos = this.tracos.filter(t => { for (let i = 0; i < t.pts.length; i += 4) if (Math.hypot(t.pts[i] - x, t.pts[i + 1] - y) < r) return false; return true; });
    if (this.tracos.length !== antes) this.desenharTinta();
  }

  // ------------------------------------------------------------ utilidades
  tracosDoPasso(n) { return this.tracos.filter(t => t.passo === n); }
  limparPasso(n) { this.tracos = this.tracos.filter(t => t.passo !== n); this.desenharTinta(); }
  limparTudo() { this.tracos = []; this.desenharTinta(); }
  desfazer() { const t = this.tracos.pop(); this.desenharTinta(); return !!t; }
  imagem(T = 512, fundo = PAPEL) {
    const c = document.createElement('canvas'); c.width = c.height = T;
    const g = c.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, T, T);
    g.setTransform(T / 1000, 0, 0, T / 1000, 0, 0);
    for (const t of this.tracos) this.traco(g, t);
    return c;
  }
  destruir() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.cs.forEach(c => c.remove()); }
}

// miniatura de uma lista de traços (prévia das lições)
export function miniatura(tracos, T = 160, cor = '#3b3b46', larg = 3, fundo = '#fffdf7') {
  const c = document.createElement('canvas'); c.width = c.height = T;
  const g = c.getContext('2d');
  if (fundo) { g.fillStyle = fundo; g.fillRect(0, 0, T, T); }
  g.setTransform(T / 1000, 0, 0, T / 1000, 0, 0);
  g.strokeStyle = cor; g.lineWidth = larg * 1000 / T * 0.55; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const t of tracos) { g.beginPath(); g.moveTo(t[0], t[1]); for (let i = 2; i < t.length; i += 2) g.lineTo(t[i], t[i + 1]); g.stroke(); }
  return c;
}
