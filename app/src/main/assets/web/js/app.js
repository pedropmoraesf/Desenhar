// Desenhar — aulas de desenho para a S Pen: trilhas (fundamentos, rostos, corpo, animais, plantas,
// objetos), três níveis de ajuda (traçar, guiado, de memória), prática livre, aquecimento e galeria.
import { TRILHAS, LICOES, porTrilha } from './licoes.js';
import { Quadro, miniatura } from './quadro.js';
import { avaliar, avaliarAlinhado, tintaEmTracos, estrelas, palavra } from './avaliacao.js';
import { sortear, tolerancia, DURACAO } from './aquecimento.js';
import * as P from './progresso.js';
import * as FX from './efeitos.js';
import { som, somExtra, ligar as ligarSom } from './som.js';
import { $, el, aviso, folha, confirmar, fecharTopo, temCamada, menu } from './ui.js';
import * as Nat from './nativo.js';

const S = (d, w = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = {
  voltar: S('<path d="M15 5l-7 7 7 7"/>', 2.2),
  config: S('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  desfazer: S('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  refazer: S('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  olho: S('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  play: S('<path d="M7 5l12 7-12 7z"/>'),
  lixo: S('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>'),
  grade: S('<path d="M4 4h16v16H4zM4 10h16M4 15h16M10 4v16M15 4v16"/>'),
  salvar: S('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>'),
  compartilhar: S('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5"/>'),
  ok: S('<path d="m5 12 5 5 9-10"/>', 2.6),
  enquadrar: S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  cadeado: S('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  modelo: S('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m4 16 5-5 4 4 3-3 4 4"/>'),
  mais: S('<circle cx="12" cy="5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="19" r="1.3" fill="currentColor"/>'),
};
const vibrar = t => { if (P.cfg().vibrar) Nat.vibrar(t); };
const chaveDe = l => l.trilha + '/' + l.id;
const todosAlvos = l => l.passos.flatMap(p => p.a);
const corTrilha = id => (TRILHAS.find(t => t.id === id) || {}).cor || '#4361ee';

// ------------------------------------------------------------------ telas
const telas = [];
function mostrar(conteudo, aoSair) {
  const t = el('section', { class: 'tela' }, conteudo);
  const ant = telas[telas.length - 1];
  if (ant) ant.el.classList.add('atras');
  $('#telas').append(t);
  requestAnimationFrame(() => t.classList.add('vis'));
  const item = { el: t, aoSair };
  telas.push(item);
  return item;
}
function voltarTela() {
  if (telas.length <= 1) return false;
  const t = telas.pop();
  t.aoSair && t.aoSair();
  t.el.classList.remove('vis');
  setTimeout(() => t.el.remove(), 260);
  const ant = telas[telas.length - 1];
  ant.el.classList.remove('atras');
  ant.aoVoltar && ant.aoVoltar();
  return true;
}
window.Aplicativo = {
  voltar() { if (temCamada()) { fecharTopo(); return true; } return voltarTela(); },
  pausar() { P.salvar(true); },
};
function barra(titulo, sub, extras = []) {
  return el('header', { class: 'barra' },
    el('button', { class: 'ic', html: IC.voltar, onclick: () => voltarTela() }),
    el('div', { class: 'titulo' }, el('b', {}, titulo), sub ? el('small', {}, sub) : null),
    ...extras);
}
const botaoIc = (svg, titulo, acao, cls = '') => el('button', { class: 'ic ' + cls, title: titulo, html: svg, onclick: acao });

// ------------------------------------------------------------------ liberação
function liberada(l) {
  if (P.cfg().tudoLiberado) return true;
  const lista = porTrilha(l.trilha), i = lista.indexOf(l);
  if (i <= 0) return true;
  const ant = P.dados().lic[chaveDe(lista[i - 1])] || {};
  return !!(ant.livre || (ant.tracar && ant.tracar.e) || (ant.guiado && ant.guiado.e) || (ant.memoria && ant.memoria.e));
}
function nivelLiberado(l, nivel) {
  if (P.cfg().tudoLiberado || nivel === 'tracar') return true;
  const r = P.dados().lic[chaveDe(l)] || {};
  return nivel === 'guiado' ? !!(r.tracar && r.tracar.e) : !!(r.guiado && r.guiado.e);
}

// ------------------------------------------------------------------ início
let telaInicio;
function iniciar() {
  P.carregar();
  FX.iniciar($('#fx'));
  ligarSom(P.cfg().som);
  telaInicio = mostrar(el('div'));
  telaInicio.aoVoltar = () => montarInicio();
  montarInicio();
  setTimeout(() => $('#abertura').classList.add('sai'), 350);
  setTimeout(() => $('#abertura').remove(), 1000);
}
function montarInicio() {
  const t = telaInicio.el, D = P.dados(), nv = P.nivel(), seq = P.sequencia();
  t.innerHTML = '';
  const totalE = LICOES.length * 9;
  let ganhas = 0; for (const l of LICOES) ganhas += P.estrelasDe(chaveDe(l));
  const ult = D.ult && LICOES.find(l => chaveDe(l) === D.ult.chave);
  t.append(
    el('header', { class: 'topo-inicio' },
      el('div', { class: 'marca' }, el('span', { class: 'lapis' }, '✏️'), el('b', {}, 'Desenhar')),
      el('span', { class: 'chama' + (seq ? ' acesa' : '') }, '🔥 ' + seq),
      botaoIc(IC.config, 'Ajustes', abrirAjustes)),
    el('div', { class: 'nivel' }, el('div', { class: 'nivel-n' }, String(nv.n)),
      el('div', { class: 'nivel-txt' }, el('b', {}, nv.titulo), el('div', { class: 'barra-xp' }, el('i', { style: { width: Math.round(nv.prog * 100) + '%' } })), el('small', {}, `${D.xp.toLocaleString('pt-BR')} XP · ⭐ ${ganhas} de ${totalE}`))),
    el('div', { class: 'destaques' },
      ult ? el('button', { class: 'cartao continuar', onclick: () => escolherNivel(ult) }, miniatura(todosAlvos(ult), 104), el('div', {}, el('small', {}, 'CONTINUAR'), el('h3', {}, ult.titulo), el('p', {}, TRILHAS.find(x => x.id === ult.trilha).nome))) : null,
      el('button', { class: 'cartao aquece', onclick: () => abrirAquecimento() }, el('span', { class: 'emo-grande' }, '⚡'), el('div', {}, el('small', {}, 'AQUECIMENTO'), el('h3', {}, 'Solte a mão'), el('p', {}, `Linhas, curvas e círculos contra o relógio · recorde ${D.aq.recorde}`))),
      el('button', { class: 'cartao livre', onclick: () => abrirFolhaLivre() }, el('span', { class: 'emo-grande' }, '🖼️'), el('div', {}, el('small', {}, 'FOLHA LIVRE'), el('h3', {}, 'Desenhe à vontade'), el('p', {}, 'Com grade e modelos para copiar'))),
      el('button', { class: 'cartao galeria', onclick: () => abrirGaleria() }, el('span', { class: 'emo-grande' }, '📒'), el('div', {}, el('small', {}, 'MEUS DESENHOS'), el('h3', {}, P.galeria().length + ' desenhos'), el('p', {}, 'Veja sua evolução')))),
    el('div', { class: 'secao' }, el('h2', {}, 'Trilhas'), el('small', {}, LICOES.length + ' lições')),
    el('div', { class: 'grade-trilhas' }, ...TRILHAS.map(tr => {
      const ls = porTrilha(tr.id);
      let e = 0; for (const l of ls) e += P.estrelasDe(chaveDe(l));
      const feitas = ls.filter(l => P.estrelasDe(chaveDe(l)) > 0 || (D.lic[chaveDe(l)] || {}).livre).length;
      return el('button', { class: 'trilha', style: { '--cor': tr.cor }, onclick: () => abrirTrilha(tr) },
        el('div', { class: 'trilha-topo' }, el('span', { class: 'emo' }, tr.emoji), el('div', {}, el('b', {}, tr.nome), el('small', {}, `${feitas} de ${ls.length} lições · ⭐ ${e}`))),
        el('p', {}, tr.desc),
        el('div', { class: 'barra-prog' }, el('i', { style: { width: Math.round(100 * e / (ls.length * 9)) + '%' } })));
    })),
    el('p', { class: 'rodape' }, 'Use a S Pen. O botão lateral da caneta vira borracha. Dois dedos aproximam a folha.'));
}

// ------------------------------------------------------------------ trilha
function abrirTrilha(tr) {
  const lista = el('div', { class: 'lista-licoes' });
  const montar = () => {
    lista.innerHTML = '';
    porTrilha(tr.id).forEach((l, i) => {
      const ok = liberada(l), r = P.dados().lic[chaveDe(l)] || {};
      const est = P.NIVEIS_AJUDA.map(n => el('span', { class: 'est-nivel', title: n.nome }, n.emoji, el('i', {}, '★'.repeat((r[n.id] && r[n.id].e) || 0) + '☆'.repeat(3 - ((r[n.id] && r[n.id].e) || 0)))));
      lista.append(el('button', { class: 'licao' + (ok ? '' : ' trancada'), style: { '--cor': tr.cor }, onclick: () => ok ? escolherNivel(l) : aviso('Termine a lição anterior para liberar esta.') },
        el('div', { class: 'mini' }, miniatura(todosAlvos(l), 96), ok ? null : el('span', { class: 'cad', html: IC.cadeado })),
        el('div', { class: 'info' },
          el('small', {}, `Lição ${i + 1} · ${'●'.repeat(l.nivel)}${'○'.repeat(5 - l.nivel)}`),
          el('b', {}, l.titulo), el('p', {}, l.desc),
          el('div', { class: 'ests' }, ...est))));
    });
  };
  montar();
  const t = mostrar(el('div', { class: 'tela-trilha', style: { '--cor': tr.cor } }, barra(tr.emoji + ' ' + tr.nome, tr.desc), lista));
  t.aoVoltar = montar;
}

function escolherNivel(l) {
  let fo;
  const r = P.dados().lic[chaveDe(l)] || {};
  const ir = n => { fo.fechar(); abrirLicao(l, n); };
  const corpo = el('div', { class: 'escolha' },
    el('div', { class: 'prev' }, miniatura(todosAlvos(l), 130), el('div', {}, el('b', {}, l.titulo), el('p', {}, l.desc), el('small', { class: 'dica-prof' }, '💡 ' + l.dica))),
    el('small', { class: 'rotulo' }, 'Modo jogo (com pontos e estrelas)'),
    ...P.NIVEIS_AJUDA.map(n => {
      const ok = nivelLiberado(l, n.id), e = (r[n.id] && r[n.id].e) || 0;
      return el('button', { class: 'modo' + (ok ? '' : ' trancado'), onclick: () => ok ? ir(n.id) : aviso(n.id === 'guiado' ? 'Ganhe 1 estrela no Traçar para liberar.' : 'Ganhe 1 estrela no Guiado para liberar.') },
        el('span', { class: 'emo' }, ok ? n.emoji : '🔒'), el('div', {}, el('b', {}, n.nome), el('small', {}, n.desc)), el('span', { class: 'rec' }, '★'.repeat(e) + '☆'.repeat(3 - e)));
    }),
    el('small', { class: 'rotulo' }, 'Sem pontos'),
    el('button', { class: 'modo livre', onclick: () => ir('livre') }, el('span', { class: 'emo' }, '🎨'), el('div', {}, el('b', {}, 'Praticar livre'), el('small', {}, 'Passo a passo com o traço pontilhado, no seu ritmo, sem avaliação'))));
  fo = folha(null, corpo);
}

// ------------------------------------------------------------------ lição
const TOL = { tracar: 26, guiado: 32, memoria: 40, livre: 30 };
function abrirLicao(l, modo) {
  const chave = chaveDe(l), jogo = modo !== 'livre', memoria = modo === 'memoria';
  const tol = TOL[modo] * (1 - 0.04 * (l.nivel - 1));
  const n = l.passos.length;
  const st = { k: 0, notas: new Array(n).fill(null), pontos: 0, combo: 0, comboMax: 0, tent: 0, espiadas: 0, terminado: false, timer: 0 };
  P.dados().ult = { chave }; P.salvar();
  const host = el('div', { class: 'area-quadro' });
  const pts = el('span', { class: 'pontos' }, '0'), combo = el('span', { class: 'combo' });
  const placar = el('div', { class: 'placar' }, '⭐', pts, combo);
  const btDemo = botaoIc(IC.play, 'Ver demonstração', () => demonstrar());
  const btDesf = botaoIc(IC.desfazer, 'Desfazer', () => { if (q.tracos.length && q.tracos[q.tracos.length - 1].passo === q.passo) { q.desfazer(); som.tique(); } });
  const btRef = botaoIc(IC.refazer, 'Refazer este passo', () => { q.limparPasso(q.passo); som.tique(); clearTimeout(st.timer); });
  const extras = [jogo ? placar : null, btDemo, btDesf, btRef].filter(Boolean);
  const titulo = el('small', {});
  const texto = el('p', { class: 'txt-passo' });
  const pontinhos = el('div', { class: 'pontinhos' }, ...l.passos.map(() => el('i')));
  const btOk = el('button', { class: 'bt pri bt-ok', onclick: () => memoria ? terminarMemoria() : concluirPasso(true) }, memoria ? 'Terminei' : jogo ? 'Pronto' : 'Próximo ›');
  const btEspiar = memoria ? el('button', { class: 'bt', onclick: () => espiar() }, '👁 Espiar o modelo') : null;
  const listaMem = memoria ? el('ol', { class: 'lista-mem' }, ...l.passos.map(p => el('li', {}, p.t))) : null;
  const painel = el('div', { class: 'painel' }, el('div', { class: 'painel-txt' }, titulo, texto, listaMem, pontinhos), el('div', { class: 'painel-bts' }, btEspiar, btOk));
  const refMini = el('div', { class: 'ref-mini' }, miniatura(todosAlvos(l), 150));
  refMini.onclick = () => refMini.classList.toggle('grande');
  const raiz = el('div', { class: 'licao-tela', style: { '--cor': corTrilha(l.trilha) } },
    barra(l.titulo, { tracar: 'Traçar', guiado: 'Guiado', memoria: 'De memória', livre: 'Prática livre' }[modo], extras), host, painel);
  host.append(refMini);
  mostrar(raiz, () => { clearTimeout(st.timer); q && q.destruir(); });
  let q;
  let ultFx = 0;
  requestAnimationFrame(() => {
    q = new Quadro(host, { cfg: { dedo: P.cfg().dedo, espessura: P.cfg().espessura, grade: memoria ? false : P.cfg().grade }, ev: {
      aoDedo: () => { if (!P.cfg().dedo) avisoDedo(); },
      aoPonto: (x, y, sx, sy) => {
        const agora = performance.now();
        if (agora - ultFx < 45) return;
        ultFx = agora;
        if (memoria) return;
        // purpurina dourada quando a caneta está em cima do traço
        const alvo = l.passos[st.k].a;
        let perto = false;
        for (const t of alvo) { for (let i = 0; i < t.length; i += 6) if (Math.abs(t[i] - x) < tol && Math.abs(t[i + 1] - y) < tol) { perto = true; break; } if (perto) break; }
        if (perto) FX.rastro(sx, sy, corTrilha(l.trilha));
      },
      aoTraco: () => aposTraco(),
      aoApagar: () => som.tique(),
      aoDemoPonta: (sx, sy) => FX.faisca(sx, sy, '#4361ee'),
    } });
    window.__q = q; window.__st = st; window.__lic = l;
    if (memoria) iniciarMemoria(); else mostrarPasso(0, true);
  });

  function atualizarHud(anim) {
    if (!jogo) return;
    const de = +pts.textContent || 0;
    if (anim) FX.contar(pts, de, st.pontos, 450, v => String(v)); else pts.textContent = String(st.pontos);
    combo.textContent = st.combo >= 2 ? (st.combo >= 4 ? '🔥×' : '×') + st.combo : '';
    combo.classList.toggle('quente', st.combo >= 4);
  }
  function marcarPontinhos() { [...pontinhos.children].forEach((b, i) => { b.className = i < st.k ? (st.notas[i] == null ? 'ok' : estrelas(st.notas[i]) >= 2 ? 'ok' : 'meio') : i === st.k ? 'atual' : ''; }); }
  function camadasDoPasso(k) {
    const ant = l.passos.slice(0, k).flatMap(p => p.a);
    const p = l.passos[k];
    return { fantasmas: ant, guias: p.g || [], alvo: modo === 'guiado' ? null : p.a, referencia: null, pontos: null };
  }
  function mostrarPasso(k, inicio) {
    st.k = k; st.tent = 0; q.passo = k;
    const p = l.passos[k];
    titulo.textContent = `Passo ${k + 1} de ${n}`;
    texto.textContent = p.t;
    texto.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
    marcarPontinhos();
    q.definir(camadasDoPasso(k));
    if (inicio) setTimeout(() => aviso('💡 ' + l.dica, '', 4200), 400);
    if (modo === 'guiado' || (P.cfg().demoAuto && modo !== 'guiado' && inicio)) demonstrar();
  }
  function demonstrar() {
    if (memoria) { espiar(); return; }
    const p = l.passos[st.k];
    q.bloqueado = modo === 'guiado';
    if (modo === 'guiado') q.definir({ ...camadasDoPasso(st.k), alvo: p.a });     // mostra durante a demonstração
    q.demonstrar(p.a, () => { q.bloqueado = false; if (modo === 'guiado') q.definir(camadasDoPasso(st.k)); });
  }
  function aposTraco() {
    clearTimeout(st.timer);
    if (memoria || !jogo || st.terminado) return;
    const p = l.passos[st.k];
    const r = avaliar(p.a, tintaEmTracos(q.tracosDoPasso(st.k)), tol);
    if (r.cobertura >= 0.93) st.timer = setTimeout(() => concluirPasso(), 450);
    else if (r.cobertura >= 0.6) st.timer = setTimeout(() => concluirPasso(), 2200);
  }
  function concluirPasso(manual) {
    clearTimeout(st.timer);
    if (st.terminado) return;
    const k = st.k, p = l.passos[k];
    const tinta = q.tracosDoPasso(k);
    if (!jogo) { celebrarPasso(null, k); avancar(); return; }
    if (!tinta.length) { aviso('Desenhe o traço do passo com a caneta.'); return; }
    const extras = l.passos.slice(0, k).flatMap(x => x.a).concat(p.g || []);
    const r = avaliar(p.a, tintaEmTracos(tinta), tol, extras);
    q.mostrarRevisao(p.a, r.cobertos);
    if (r.nota < 50 && st.tent < 1) {
      st.tent++;
      st.combo = 0; atualizarHud();
      som.erro(); vibrar('erro');
      const [sx, sy] = posTinta(tinta);
      FX.texto(sx, sy - 20, 'Quase! Tente de novo', '#e5383b', 22, { cor2: '#ffe3e3' });
      setTimeout(() => { if (!st.terminado && st.k === k) { q.limparPasso(k); aviso('O vermelho mostra o que faltou. Tente outra vez.', '', 2400); } }, 1400);
      return;
    }
    st.notas[k] = r.nota;
    st.combo = r.nota >= 80 ? st.combo + 1 : 0;
    st.comboMax = Math.max(st.comboMax, st.combo);
    const ganho = Math.round(r.nota * (1 + Math.min(st.combo, 10) * 0.1));
    st.pontos += ganho;
    celebrarPasso(r.nota, k, ganho, tinta);
    atualizarHud(true);
    setTimeout(avancar, 1000);
  }
  function posTinta(tinta) {
    const t = tinta[tinta.length - 1];
    if (!t) return [innerWidth / 2, innerHeight / 2];
    return q.paraTela(t.pts[t.pts.length - 4], t.pts[t.pts.length - 3]);
  }
  function celebrarPasso(nota, k, ganho, tinta) {
    const [sx, sy] = tinta ? posTinta(tinta) : [innerWidth / 2, innerHeight * 0.45];
    const cor = corTrilha(l.trilha);
    if (nota == null) { FX.brilhos(sx, sy, { n: 10, cor }); somExtra.passo(k); vibrar(''); return; }
    FX.explosao(sx, sy, { n: 16 + Math.round(nota / 8), cores: [cor, '#ffd60a', '#ffffff'], vmax: 300, grav: 360, tmax: 4.5 });
    FX.anel(sx, sy, cor, 60 + nota * 0.6);
    FX.texto(sx, sy - 16, `+${ganho} ${palavra(nota)}`, nota >= 85 ? '#ff9f1c' : nota >= 65 ? '#2bb673' : '#8a7f95', 24, { cor2: '#fffbe6', gira: nota >= 92 });
    if (nota >= 92) { FX.brilhos(sx, sy, { n: 18, raio: 70, cor }); FX.voarAte(sx, sy, alvoPlacar(), 5, '#ffd60a', () => FX.pulsar(placar, 1.15)); som.perfeito(); }
    else som.acerto(st.combo);
    if (st.combo === 3 || st.combo === 5 || st.combo === 8) { FX.texto(innerWidth / 2, innerHeight * 0.3, `Sequência ×${st.combo}!`, '#ff4d8d', 36, { cor2: '#ffe066', dur: 1.4 }); FX.raiosDeLuz(innerWidth / 2, innerHeight * 0.3, '#fff3b0', 140, 1); }
    vibrar('');
  }
  function alvoPlacar() { const r = placar.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function avancar() {
    if (st.terminado) return;
    if (st.k + 1 < n) mostrarPasso(st.k + 1);
    else terminar();
  }

  // ---- de memória: desenha tudo olhando o modelo
  function iniciarMemoria() {
    titulo.textContent = 'Desenhe tudo, na ordem que quiser';
    texto.textContent = 'Olhe o modelo, depois desenhe sem ele. Toque em Espiar se precisar (custa pontos).';
    refMini.classList.add('grande');
    q.definir({ fantasmas: [], guias: [], alvo: null });
    q.passo = 0;
    const fechar = () => refMini.classList.remove('grande');
    q.ev.aoIniciar = () => { fechar(); q.ev.aoIniciar = null; };
  }
  function espiar() {
    st.espiadas++;
    refMini.classList.add('grande');
    if (jogo) FX.texto(innerWidth / 2, innerHeight * 0.3, 'Espiar −3', '#ff9f1c', 24);
    setTimeout(() => refMini.classList.remove('grande'), 2500);
  }
  function terminarMemoria() {
    if (!q.tracos.length) { aviso('Desenhe primeiro.'); return; }
    const alvos = todosAlvos(l);
    const r = avaliarAlinhado(alvos, tintaEmTracos(q.tracos), tol);
    const nota = Math.max(0, r.nota - st.espiadas * 3);
    // mostra o modelo encaixado sobre o desenho
    const [s, tx, ty] = r.tr;
    q.definir({ referencia: { tracos: alvos.map(t => t.map((v, i) => i % 2 ? (v - ty) / s : (v - tx) / s)), alfa: 0.35 } });
    st.notas = [nota]; st.pontos = Math.round(nota * 4);
    terminar(nota);
  }

  function terminar(notaFinal) {
    st.terminado = true;
    clearTimeout(st.timer);
    const media = notaFinal ?? Math.round(st.notas.reduce((a, b) => a + (b || 0), 0) / Math.max(1, st.notas.filter(v => v != null).length));
    const e = jogo ? estrelas(media) : 0;
    const img = q.imagem(512);
    P.salvarDesenho(`${l.trilha}-${l.id}-${modo}`, `${l.titulo} · ${{ tracar: 'Traçar', guiado: 'Guiado', memoria: 'De memória', livre: 'Livre' }[modo]}`, img.toDataURL('image/png').split(',')[1]);
    let recorde = false, subiu = false, xp = 0;
    if (jogo) {
      recorde = P.registrarResultado(chave, modo, e, media);
      xp = Math.round(st.pontos / 6) + e * 10 + 10;
    } else { P.reg(chave).livre = true; xp = 10; P.salvar(); }
    subiu = P.ganharXp(xp);
    P.registrarDia();
    festa(jogo ? 1600 + e * 600 : 1200);
    som.vitoria(); vibrar('');
    setTimeout(() => resultado({ l, modo, media, e, xp, recorde, subiu, img }), 900);
  }

  function resultado({ l, modo, media, e, xp, recorde, subiu, img }) {
    let fo;
    const est = el('div', { class: 'estrelas-grandes' }, el('span', {}, '★'), el('span', {}, '★'), el('span', {}, '★'));
    const nPts = el('b', {}, '0');
    img.className = 'final';
    const proxNivel = { tracar: 'guiado', guiado: 'memoria' }[modo];
    const lista = porTrilha(l.trilha), prox = lista[lista.indexOf(l) + 1];
    const corpo = el('div', { class: 'resumo' },
      el('h2', {}, jogo ? (e === 3 ? 'Perfeito! 🎉' : e ? palavra(media) : 'Continue treinando!') : 'Muito bem! 🎨'),
      img, jogo ? est : null,
      jogo ? el('div', { class: 'numeros' },
        el('div', {}, el('small', {}, 'Pontos'), nPts),
        el('div', {}, el('small', {}, 'Precisão'), el('b', {}, media + '%')),
        el('div', {}, el('small', {}, 'Sequência'), el('b', {}, '×' + st.comboMax))) : null,
      jogo && modo !== 'memoria' ? el('div', { class: 'barras-passos' }, ...st.notas.map((v, i) => el('div', { title: l.passos[i].t }, el('i', { style: { height: Math.max(6, v || 0) + '%', background: (v || 0) >= 85 ? '#2bb673' : (v || 0) >= 65 ? '#ffb703' : '#ff6b6b' } })))) : null,
      el('small', { style: { color: 'var(--suave)' } }, `+${xp} XP`),
      recorde && jogo ? el('div', {}, el('span', { class: 'selo' }, '🏆 Novo recorde!')) : null,
      subiu ? el('div', {}, el('span', { class: 'selo nivel' }, '⬆️ Nível ' + P.nivel().n + ' · ' + P.nivel().titulo)) : null,
      el('div', { class: 'botoes' },
        el('button', { class: 'bt', onclick: () => { fo.fechar(); voltarTela(); abrirLicao(l, modo); } }, 'Repetir'),
        proxNivel && e >= 1 ? el('button', { class: 'bt', onclick: () => { fo.fechar(); voltarTela(); abrirLicao(l, proxNivel); } }, 'Próximo nível') : null,
        prox && liberada(prox) ? el('button', { class: 'bt pri', onclick: () => { fo.fechar(); voltarTela(); escolherNivel(prox); } }, 'Próxima lição ›') : el('button', { class: 'bt pri', onclick: () => { fo.fechar(); voltarTela(); } }, 'Concluir')));
    fo = folha(null, corpo);
    if (jogo) {
      FX.contar(nPts, 0, st.pontos, 1200, v => v.toLocaleString('pt-BR'));
      [...est.children].forEach((s, i) => { if (i < e) setTimeout(() => { s.classList.add('acesa'); som.estrela(i); const r = s.getBoundingClientRect(); FX.explosao(r.left + r.width / 2, r.top + r.height / 2, { n: 30, cores: ['#ffd60a', '#ffffff', '#ff9f1c'], tipo: 'estrela', tmin: 3, tmax: 7, vmax: 320 }); }, 500 + i * 380); });
    }
  }
}

let ultimoAvisoDedo = 0;
function avisoDedo() { const a = performance.now(); if (a - ultimoAvisoDedo > 8000) { ultimoAvisoDedo = a; aviso('✏️ Desenhe com a S Pen. Com os dedos você aproxima e move a folha.', '', 2600); } }

function festa(ms = 2000) {
  FX.confete(150);
  FX.fogos(Math.round(ms / 450));
  setTimeout(() => FX.chuvaConfete(80), 300);
  setTimeout(() => FX.emojis(innerWidth / 2, innerHeight * 0.75, ['✏️', '⭐', '🎨', '✨', '🌟', '🖌️'], 12, { vmin: 300, vmax: 700, tmin: 14, tmax: 22 }), 350);
}

// ------------------------------------------------------------------ aquecimento
function abrirAquecimento() {
  const D = P.dados();
  const st = { fase: 1, pontos: 0, combo: 0, comboMax: 0, feitos: 0, somaFase: 0, nFase: 0, tempo: DURACAO, alvo: null, rodando: false, timer: 0, fim: false };
  const host = el('div', { class: 'area-quadro' });
  const pts = el('span', { class: 'pontos' }, '0'), combo = el('span', { class: 'combo' });
  const placar = el('div', { class: 'placar' }, '⭐', pts, combo);
  const relogio = el('div', { class: 'relogio' }, el('i'));
  const nome = el('b', {}), sub = el('small', {}, 'Siga o pontilhado de uma vez, do ponto verde até o fim.');
  const btPular = el('button', { class: 'bt', onclick: () => proximo(true) }, 'Pular');
  const raiz = el('div', { class: 'licao-tela', style: { '--cor': '#ff9f1c' } },
    barra('Aquecimento', 'Fase 1', [placar]), relogio, host,
    el('div', { class: 'painel' }, el('div', { class: 'painel-txt' }, nome, sub), el('div', { class: 'painel-bts' }, btPular)));
  const t = mostrar(raiz, () => { st.fim = true; clearInterval(st.intervalo); clearTimeout(st.timer); q && q.destruir(); });
  let q, ultFx = 0;
  requestAnimationFrame(() => {
    q = new Quadro(host, { cfg: { dedo: P.cfg().dedo, espessura: P.cfg().espessura }, ev: {
      aoDedo: () => { if (!P.cfg().dedo) avisoDedo(); },
      aoIniciar: () => { if (!st.rodando && !st.fim) comecar(); },
      aoPonto: (x, y, sx, sy) => { const a = performance.now(); if (a - ultFx > 45) { ultFx = a; FX.rastro(sx, sy, '#ff9f1c'); } },
      aoTraco: () => { clearTimeout(st.timer); const r = avaliar(st.alvo.tracos, tintaEmTracos(q.tracos), tolerancia(st.fase)); st.timer = setTimeout(() => pontuar(), r.cobertura >= 0.9 ? 120 : 900); },
    } });
    window.__q = q; window.__aq = st;
    novoAlvo();
    aviso('Comece a desenhar para o relógio andar. ' + DURACAO + ' segundos!', '', 3000);
  });
  function comecar() {
    st.rodando = true;
    const t0 = performance.now();
    st.intervalo = setInterval(() => {
      const rest = st.tempo - (performance.now() - t0) / 1000;
      relogio.firstChild.style.width = Math.max(0, rest / DURACAO * 100) + '%';
      relogio.classList.toggle('pouco', rest < 10);
      if (rest <= 0) acabar();
    }, 100);
  }
  function novoAlvo() {
    st.alvo = sortear(st.fase);
    q.limparTudo();
    const a = st.alvo;
    const tr = a.tracos[0];
    q.definir({ alvo: a.so ? null : a.tracos, pontos: a.so ? [[tr[0], tr[1]], [tr[tr.length - 2], tr[tr.length - 1]]] : null, guias: [], fantasmas: [] });
    nome.textContent = a.tipo.nome;
    sub.textContent = a.so ? 'Só os pontos: ligue com uma linha firme.' : 'Siga o pontilhado de uma vez, do ponto verde até o fim.';
  }
  function proximo(pulou) {
    if (pulou) { st.combo = 0; atualizar(); }
    novoAlvo();
  }
  function pontuar() {
    if (st.fim) return;
    const r = avaliar(st.alvo.tracos, tintaEmTracos(q.tracos), tolerancia(st.fase));
    q.mostrarRevisao(st.alvo.tracos, r.cobertos, 700);
    const tl = q.tracos[q.tracos.length - 1];
    const [sx, sy] = tl ? q.paraTela(tl.pts[tl.pts.length - 4], tl.pts[tl.pts.length - 3]) : [innerWidth / 2, innerHeight / 2];
    st.combo = r.nota >= 75 ? st.combo + 1 : 0;
    st.comboMax = Math.max(st.comboMax, st.combo);
    const ganho = Math.round(r.nota * (1 + Math.min(st.combo, 15) * 0.1) * (1 + (st.fase - 1) * 0.15));
    st.pontos += ganho; st.feitos++; st.somaFase += r.nota; st.nFase++;
    if (r.nota >= 50) {
      FX.explosao(sx, sy, { n: 12 + Math.round(r.nota / 10), cores: ['#ff9f1c', '#ffd60a', '#fff'], vmax: 260, grav: 380 });
      FX.texto(sx, sy - 16, '+' + ganho, r.nota >= 85 ? '#ff9f1c' : '#2bb673', 26, { cor2: '#fffbe6' });
      som.acerto(st.combo);
      if (r.nota >= 92) { FX.brilhos(sx, sy, { n: 14, cor: '#ff9f1c' }); FX.texto(innerWidth / 2, innerHeight * 0.28, 'Perfeito! +2s', '#ff4d8d', 30, { cor2: '#ffe066' }); st.tempo += 2; }
    } else { FX.texto(sx, sy - 16, palavra(r.nota), '#e5383b', 22); som.erro(); }
    if (st.nFase >= 5) {
      if (st.somaFase / st.nFase >= 70 && st.fase < 9) { st.fase++; FX.texto(innerWidth / 2, innerHeight * 0.35, 'Fase ' + st.fase + '!', '#6c3fd1', 40, { cor2: '#f3e8ff', dur: 1.6 }); FX.raiosDeLuz(innerWidth / 2, innerHeight * 0.35, '#e8dcff', 180, 1.3); som.perfeito(); raiz.querySelector('.barra small').textContent = 'Fase ' + st.fase; }
      st.somaFase = 0; st.nFase = 0;
    }
    atualizar();
    setTimeout(() => { if (!st.fim) novoAlvo(); }, 650);
  }
  function atualizar() {
    const de = +pts.textContent || 0; FX.contar(pts, de, st.pontos, 400, v => String(v));
    combo.textContent = st.combo >= 2 ? (st.combo >= 5 ? '🔥×' : '×') + st.combo : '';
    combo.classList.toggle('quente', st.combo >= 5);
  }
  function acabar() {
    if (st.fim) return;
    st.fim = true; clearInterval(st.intervalo); clearTimeout(st.timer);
    const recorde = st.pontos > D.aq.recorde;
    if (recorde) D.aq.recorde = st.pontos;
    D.aq.rodadas++; D.aq.melhorNivel = Math.max(D.aq.melhorNivel, st.fase);
    const xp = Math.round(st.pontos / 12) + 5;
    const subiu = P.ganharXp(xp); P.registrarDia(); P.salvar();
    festa(recorde ? 2600 : 1200); som.vitoria();
    let fo;
    fo = folha(null, el('div', { class: 'resumo' },
      el('h2', {}, recorde ? 'Novo recorde! 🏆' : 'Tempo esgotado!'),
      el('div', { class: 'numeros' },
        el('div', {}, el('small', {}, 'Pontos'), el('b', {}, st.pontos.toLocaleString('pt-BR'))),
        el('div', {}, el('small', {}, 'Traços'), el('b', {}, String(st.feitos))),
        el('div', {}, el('small', {}, 'Fase'), el('b', {}, String(st.fase)))),
      el('small', { style: { color: 'var(--suave)' } }, `Sequência máxima ×${st.comboMax} · recorde ${D.aq.recorde} · +${xp} XP`),
      subiu ? el('div', {}, el('span', { class: 'selo nivel' }, '⬆️ Nível ' + P.nivel().n)) : null,
      el('div', { class: 'botoes' },
        el('button', { class: 'bt', onclick: () => { fo.fechar(); voltarTela(); } }, 'Sair'),
        el('button', { class: 'bt pri', onclick: () => { fo.fechar(); voltarTela(); abrirAquecimento(); } }, 'Jogar de novo'))));
  }
}

// ------------------------------------------------------------------ folha livre
function abrirFolhaLivre() {
  const host = el('div', { class: 'area-quadro' });
  let q, refLic = null;
  const btGrade = botaoIc(IC.grade, 'Grade', () => { q.cfg.grade = !q.cfg.grade; P.cfg().grade = q.cfg.grade; P.salvar(); q.desenharFundo(); btGrade.classList.toggle('ativo', q.cfg.grade); });
  const btModelo = botaoIc(IC.modelo, 'Modelo para copiar', () => escolherModelo());
  const btDesf = botaoIc(IC.desfazer, 'Desfazer', () => q.desfazer());
  const btMais = botaoIc(IC.mais, 'Mais', ev => menu(ev.currentTarget, [
    { texto: 'Salvar nos meus desenhos', icone: IC.salvar, acao: () => salvar() },
    { texto: 'Compartilhar', icone: IC.compartilhar, acao: () => Nat.compartilhar('desenho.png', 'image/png', q.imagem(1400).toDataURL('image/png').split(',')[1], 'Meu desenho') },
    '-', { texto: 'Limpar a folha', icone: IC.lixo, perigo: true, acao: async () => { if (await confirmar('Limpar a folha?', 'O desenho será apagado.', 'Limpar', true)) q.limparTudo(); } },
  ]));
  const raiz = el('div', { class: 'licao-tela livre-tela' }, barra('Folha livre', 'Desenhe à vontade', [btModelo, btGrade, btDesf, btMais]), host);
  mostrar(raiz, () => { salvar(true); q && q.destruir(); });
  requestAnimationFrame(() => {
    q = new Quadro(host, { cfg: { dedo: P.cfg().dedo, espessura: P.cfg().espessura, grade: P.cfg().grade }, ev: { aoDedo: () => { if (!P.cfg().dedo) avisoDedo(); } } });
    btGrade.classList.toggle('ativo', q.cfg.grade);
  });
  function salvar(silencioso) {
    if (!q || !q.tracos.length) return;
    P.salvarDesenho('livre-' + (q.__id || (q.__id = Date.now().toString(36))), 'Folha livre', q.imagem(512).toDataURL('image/png').split(',')[1]);
    if (!silencioso) { aviso('Salvo nos seus desenhos.'); FX.brilhos(innerWidth / 2, innerHeight / 2, { n: 16 }); }
  }
  function escolherModelo() {
    let fo;
    const grade = el('div', { class: 'grade-modelos' },
      el('button', { class: 'modelo-item', onclick: () => { refLic = null; q.definir({ referencia: null }); fo.fechar(); } }, el('div', { class: 'sem' }, 'Nenhum'), el('small', {}, 'Sem modelo')),
      ...LICOES.map(l => el('button', { class: 'modelo-item' + (refLic === l ? ' sel' : ''), onclick: () => { refLic = l; q.definir({ referencia: { tracos: todosAlvos(l), alfa: 0.2 } }); fo.fechar(); } }, miniatura(todosAlvos(l), 90), el('small', {}, l.titulo))));
    fo = folha('Modelo para copiar por cima', grade);
  }
}

// ------------------------------------------------------------------ galeria
function abrirGaleria() {
  const grade = el('div', { class: 'grade-galeria' });
  const montar = () => {
    grade.innerHTML = '';
    const g = P.galeria();
    if (!g.length) { grade.append(el('p', { class: 'vazio' }, 'Seus desenhos aparecem aqui quando você termina uma lição ou salva a folha livre.')); return; }
    for (const d of g) {
      const b64 = P.lerDesenho(d.nome);
      if (!b64) continue;
      const src = 'data:image/png;base64,' + b64;
      grade.append(el('button', { class: 'desenho', onclick: () => ver(d, src) }, el('img', { src, alt: '' }), el('small', {}, d.titulo), el('i', {}, new Date(d.data).toLocaleDateString('pt-BR'))));
    }
  };
  function ver(d, src) {
    let fo;
    fo = folha(d.titulo, el('div', { class: 'ver-desenho' }, el('img', { src }),
      el('div', { class: 'botoes' },
        el('button', { class: 'bt perigo', onclick: async () => { if (await confirmar('Apagar este desenho?', '', 'Apagar', true)) { P.apagarDesenho(d.nome); fo.fechar(); montar(); } } }, 'Apagar'),
        el('button', { class: 'bt', onclick: () => Nat.exportar(d.nome + '.png', 'image/png', src.split(',')[1]).then(() => aviso('Imagem salva.')).catch(() => { }) }, 'Salvar imagem'),
        el('button', { class: 'bt pri', onclick: () => Nat.compartilhar(d.nome + '.png', 'image/png', src.split(',')[1], d.titulo) }, 'Compartilhar'))));
  }
  montar();
  mostrar(el('div', {}, barra('Meus desenhos', 'Veja sua evolução'), grade));
}

// ------------------------------------------------------------------ ajustes
function abrirAjustes() {
  const c = P.cfg();
  const op = (titulo, sub, chave, depois) => el('label', { class: 'opcao' }, el('span', {}, el('b', {}, titulo), sub ? el('small', {}, sub) : null),
    el('input', { type: 'checkbox', checked: c[chave] ? true : null, onchange: e => { c[chave] = e.target.checked; P.salvar(); depois && depois(); } }));
  const esp = el('input', { type: 'range', min: '0.5', max: '2', step: '0.1', value: String(c.espessura), oninput: e => { c.espessura = +e.target.value; P.salvar(); } });
  folha('Ajustes', el('div', { class: 'config' },
    op('Desenhar com o dedo', 'Desligado: só a S Pen desenha (o dedo aproxima e move a folha)', 'dedo'),
    op('Demonstração automática', 'Mostra como fazer o primeiro traço de cada lição', 'demoAuto'),
    op('Grade na folha', 'Linhas leves para ajudar nas proporções', 'grade'),
    op('Sons', '', 'som', () => ligarSom(c.som)),
    op('Vibração', '', 'vibrar'),
    op('Liberar todas as lições', 'Sem precisar terminar as anteriores', 'tudoLiberado'),
    el('label', { class: 'opcao' }, el('span', {}, el('b', {}, 'Espessura do lápis')), esp),
    el('p', { class: 'credito' }, 'Lições e desenhos criados pelo próprio aplicativo.', el('br'), 'Versão ' + Nat.versao())));
}

iniciar();
