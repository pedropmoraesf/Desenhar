// Ponte com a casca Android ("App" e "Nativo"). No navegador comum usa localStorage (para testes).
const A = window.App;
export const temNativo = !!A;
const pend = new Map();
let seq = 0;
window.__nativo = (id, ok, dados) => {
  const f = pend.get(id);
  if (f) { pend.delete(id); f(ok, dados); }
  else if (ouvintes[id]) ouvintes[id].forEach(g => g(ok, dados));
};
const ouvintes = {};
export function ouvir(id, f) { (ouvintes[id] = ouvintes[id] || []).push(f); }
export function chamada(f) {
  return new Promise((res, rej) => {
    const id = 'c' + (++seq);
    pend.set(id, (ok, d) => ok ? res(d) : rej(new Error(d)));
    f(id);
  });
}

const LS = 'arq:';
export const arq = {
  ler(p) { return A ? A.ler(p) : localStorage.getItem(LS + p); },
  gravar(p, s) { if (A) return A.gravar(p, s); try { localStorage.setItem(LS + p, s); return true; } catch (e) { return false; } },
  apagar(p) {
    if (A) return A.apagar(p);
    for (const k of Object.keys(localStorage)) if (k === LS + p || k.startsWith(LS + p + '/')) localStorage.removeItem(k);
    return true;
  },
  listar(p) {
    if (A) return JSON.parse(A.listar(p || ''));
    const pre = LS + (p ? p + '/' : ''), s = new Set(), out = [];
    for (const k of Object.keys(localStorage)) if (k.startsWith(pre)) {
      const resto = k.slice(pre.length), nome = resto.split('/')[0];
      if (!s.has(nome)) { s.add(nome); out.push({ nome, pasta: resto.includes('/') }); }
    }
    return out;
  },
  gravarBase64(p, b) { return A ? A.gravarBase64(p, b) : this.gravar(p, b); },
  lerBase64(p) { return A ? A.lerBase64(p) : this.ler(p); },
};

export function vibrar(t) { try { A && A.vibrar(t || ''); } catch (e) { } }
export function barras(cor, clara) { try { A && A.barras(cor, clara); } catch (e) { } }
export function telaCheia(s) { try { A && A.telaCheia(s); } catch (e) { } }
export function telaLigada(s) { try { A && A.telaLigada(s); } catch (e) { } }
export function versao() { try { return A ? A.versao() : 'web'; } catch (e) { return '?'; } }
export function idioma() { try { return A ? A.idioma() : navigator.language; } catch (e) { return 'pt-BR'; } }
export function abrirLink(u) { if (A) A.abrirLink(u); else window.open(u, '_blank'); }

export function compartilhar(nome, mime, b64, titulo) {
  if (A) { A.compartilhar(nome, mime, b64, titulo || nome); return; }
  const a = document.createElement('a');
  a.href = 'data:' + mime + ';base64,' + b64; a.download = nome; a.click();
}
export function exportar(nome, mime, b64) {
  if (!A) { compartilhar(nome, mime, b64); return Promise.resolve(); }
  return chamada(id => A.exportar(id, nome, mime, b64));
}
export function importar(mime) {
  if (!A) return Promise.reject(new Error('indisponível'));
  return chamada(id => A.importar(id, mime || '*/*'));
}
