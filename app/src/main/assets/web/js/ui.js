// Peças de interface: avisos, menus flutuantes, folhas, diálogos.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function el(tag, attrs = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat()) if (f !== null && f !== undefined && f !== false) e.append(f.nodeType ? f : document.createTextNode(f));
  return e;
}

export function aviso(txt, tipo = '', ms = 2200) {
  const box = $('#avisos');
  const t = el('div', { class: 'aviso ' + tipo }, txt);
  box.append(t);
  requestAnimationFrame(() => t.classList.add('vis'));
  setTimeout(() => { t.classList.remove('vis'); setTimeout(() => t.remove(), 300); }, ms);
}

const pilha = [];   // camadas abertas (para o botão voltar)
export function fecharTopo() {
  const c = pilha.pop();
  if (c) { c.fechar(true); return true; }
  return false;
}
export function temCamada() { return pilha.length > 0; }

function camada(conteudo, classe, aoFechar) {
  const fundo = el('div', { class: 'veu ' + classe });
  const caixa = el('div', { class: 'caixa ' + classe }, conteudo);
  fundo.append(caixa);
  $('#camadas').append(fundo);
  requestAnimationFrame(() => fundo.classList.add('vis'));
  const obj = {
    fundo, caixa,
    fechar(viaPilha) {
      if (obj.fechado) return;
      obj.fechado = true;
      if (!viaPilha) { const i = pilha.indexOf(obj); if (i >= 0) pilha.splice(i, 1); }
      fundo.classList.remove('vis');
      setTimeout(() => fundo.remove(), 220);
      aoFechar && aoFechar();
    },
  };
  fundo.addEventListener('pointerdown', e => { if (e.target === fundo) obj.fechar(); });
  pilha.push(obj);
  return obj;
}

export function folha(titulo, corpo, aoFechar) {
  const c = camada([el('div', { class: 'puxador' }), titulo ? el('h3', {}, titulo) : null, corpo], 'folha', aoFechar);
  return c;
}

export function gaveta(corpo, aoFechar) { return camada(corpo, 'gaveta', aoFechar); }

// menu flutuante perto de um elemento
export function balao(ancora, corpo, aoFechar, lado = 'baixo') {
  const c = camada(corpo, 'balao', aoFechar);
  const r = ancora.getBoundingClientRect();
  const W = window.innerWidth, H = window.innerHeight;
  requestAnimationFrame(() => {
    const b = c.caixa.getBoundingClientRect();
    let x = r.left + r.width / 2 - b.width / 2, y = lado === 'baixo' ? r.bottom + 8 : r.top - b.height - 8;
    x = Math.max(8, Math.min(W - b.width - 8, x));
    if (y + b.height > H - 8) y = Math.max(8, r.top - b.height - 8);
    c.caixa.style.left = x + 'px'; c.caixa.style.top = y + 'px';
  });
  return c;
}

export function menu(ancora, itens) {
  const lista = el('div', { class: 'menu' });
  let c;
  for (const it of itens) {
    if (it === '-') { lista.append(el('hr')); continue; }
    lista.append(el('button', { class: 'menu-item' + (it.perigo ? ' perigo' : ''), onclick: () => { c.fechar(); it.acao(); } },
      it.icone ? el('span', { class: 'ic-m', html: it.icone }) : null, el('span', {}, it.texto)));
  }
  c = balao(ancora, lista);
  return c;
}

export function confirmar(titulo, texto, sim = 'OK', perigo = false) {
  return new Promise(res => {
    let c;
    const corpo = el('div', { class: 'dialogo' },
      el('h3', {}, titulo), texto ? el('p', {}, texto) : null,
      el('div', { class: 'botoes' },
        el('button', { class: 'bt', onclick: () => { c.fechar(); res(false); } }, 'Cancelar'),
        el('button', { class: 'bt ' + (perigo ? 'perigo' : 'pri'), onclick: () => { c.fechar(); res(true); } }, sim)));
    c = camada(corpo, 'centro', () => res(false));
  });
}

export function perguntar(titulo, valor = '', dica = '') {
  return new Promise(res => {
    let c, ok = false;
    const inp = el('input', { type: 'text', value: valor, placeholder: dica });
    const corpo = el('div', { class: 'dialogo' },
      el('h3', {}, titulo), inp,
      el('div', { class: 'botoes' },
        el('button', { class: 'bt', onclick: () => c.fechar() }, 'Cancelar'),
        el('button', { class: 'bt pri', onclick: () => { ok = true; c.fechar(); } }, 'OK')));
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { ok = true; c.fechar(); } });
    c = camada(corpo, 'centro', () => res(ok ? inp.value.trim() : null));
    setTimeout(() => { inp.focus(); inp.select(); }, 80);
  });
}

// ícones (traços próprios, 24x24)
const S = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
export const IC = {
  menu: S('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  desfazer: S('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  refazer: S('<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'),
  busca: S('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  mais: S('<circle cx="12" cy="5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>'),
  caneta: S('<path d="M15.5 4.5 19.5 8.5 8 20H4v-4z"/><path d="m13.5 6.5 4 4"/>'),
  marcador: S('<path d="m9 15 6-6 4 4-6 6H9z"/><path d="m15 9 2-2a2 2 0 0 1 3 3l-2 2"/><path d="M4 21h8"/>'),
  borracha: S('<path d="M8 20h12"/><path d="m4.5 14.5 8-8a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L12 19H8z"/><path d="m9 10 6 6"/>'),
  laco: S('<path d="M6 15c-2-1-3-3-2-5 1.5-3.5 7-5 11-4s6 4 4 7-7 4-10 3"/><path d="M7 15c-1 2 0 4 2 5"/>', ''),
  texto: S('<path d="M5 6V4h14v2"/><path d="M12 4v16"/><path d="M9 20h6"/>'),
  pincel: S('<path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-3-3z"/><path d="M9 13c-2.5 0-4 1.6-4 4 0 1.5-1 2.5-2 3 3 1 7 .5 8.5-2 .8-1.3.4-2.6-.5-3.5"/>'),
  dedo: S('<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M12 10.5V9a1.5 1.5 0 0 1 3 0v2"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L4 15.5a1.5 1.5 0 0 1 2.5-1.6L9 16"/>'),
  mao: S('<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5"/><path d="M11 11V4.5a1.5 1.5 0 0 1 3 0V11"/><path d="M14 11V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.6L8 14"/>'),
  fechar: S('<path d="M6 6l12 12M18 6 6 18"/>'),
  lixo: S('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>'),
  copiar: S('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  paleta: S('<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>'),
  converter: S('<path d="M4 17c2-3 3-8 5-8s1 7 3 7 2-4 4-4"/><path d="M14 4h6M17 4v6"/>'),
  novo: S('<path d="M12 5v14M5 12h14"/>'),
  caderno: S('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18"/><path d="M12 8h4M12 12h4"/>'),
  pagina: S('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>'),
  exportar: S('<path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 15v5h14v-5"/>'),
  compartilhar: S('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5"/>'),
  config: S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  info: S('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  editar: S('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  forma: S('<rect x="4" y="11" width="9" height="9" rx="1"/><circle cx="16" cy="8" r="4.5"/>'),
  topo: S('<path d="m6 15 6-6 6 6"/>'),
  pdf: S('<path d="M6 3h9l4 4v14H6z"/><path d="M9 13h1.5a1.5 1.5 0 0 0 0-3H9v6M14 10v6h1a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2z"/>'),
  imagem: S('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 8"/>'),
};
