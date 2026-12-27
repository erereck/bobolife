/* BoboLife — conforto: tamanho do texto, contraste, movimento, som dos toques, teclado e leitor de tela, e a ordem dos Ajustes.
   Carregar logo depois de core.js/cloud.js: a preferência vale antes da primeira tela e antes de os pacotes perguntarem por ela.
   Ajustes (B.meta.settings), todos ausentes em quem nunca mexeu:
     texto 1|2 (grande, maior) · contraste true|false (ausente = o do aparelho) · mov 'menos'|'tudo' (ausente = o do aparelho)
     sfxVol 1|3 (baixo, alto) · fundo 1|2|3 (som do lugar, em js/sys/ambiente.js)
   Para um pacote novo entrar num grupo dos Ajustes: B.addMenu('cfg', { item: () => ({ ..., aj: 'tela'|'som'|'jogo'|'dados' }) }). Sem aj, cai em "Jeito de jogar". */
'use strict';
(function () {
const B = window.B;
if (!B) return;
const CF = B.conforto = {};
const DOM = typeof document !== 'undefined' && !!document.documentElement && !!document.head;
const cfg = () => (B.meta && B.meta.settings) || {};
const noop = () => { };
const mm0 = typeof window.matchMedia === 'function' ? window.matchMedia : null;
const casa = q => { try { return !!mm0 && !!mm0.call(window, q).matches; } catch (e) { return false; } };

// antes, desligar os Sons calava a música junto; agora são separados. Quem estava em silêncio continua em silêncio.
if (!cfg().somSep) { if (cfg().sound === false && cfg().music) cfg().music = false; cfg().somSep = 1; }

// ======================================================================
// MOVIMENTO: todo pacote pergunta ao aparelho por matchMedia; a resposta passa por aqui
// ======================================================================
CF.calmo = () => (cfg().mov ? cfg().mov === 'menos' : casa('(prefers-reduced-motion: reduce)'));
if (DOM && mm0) window.matchMedia = function (q) {
  const r = mm0.call(window, q);
  if (!cfg().mov || !/prefers-reduced-motion/.test(q)) return r;
  const m = /no-preference/.test(q) ? !CF.calmo() : CF.calmo();
  return { matches: m, media: String(q), onchange: null, addEventListener: noop, removeEventListener: noop, addListener: noop, removeListener: noop, dispatchEvent: () => false };
};
CF.contraste = () => (cfg().contraste != null ? !!cfg().contraste : casa('(prefers-contrast: more)'));

// ======================================================================
// TAMANHO DO TEXTO: as fontes do jogo são em px, espalhadas por dezenas de folhas. Em vez de aumentar a página inteira
// (que não cabe em 320 px), cada regra vira "tamanho + um pedaço × --tg", e --tg sai do atributo data-texto (css/app.css).
// Letra pequena cresce mais; título já grande cresce menos; desenho (svg) fica como está. Quem usa o texto normal não passa por nada disso.
// ======================================================================
const cresce = n => (n <= 13 ? 13 : n <= 20 ? n : Math.max(0, 30 - n / 2));
const maior = s => (/var\(--tg/.test(s) ? s : /^\s*(clamp|min|max|calc)\(/.test(s) ? `calc((${s})*(1 + var(--tg,0)))` : s.replace(/(\d*\.?\d+)px/, (m, n) => `calc(${n}px + ${cresce(+n)}px*var(--tg,0))`));
CF._maior = maior;
const vistas = typeof WeakSet === 'function' ? new WeakSet() : null;
const regras = L => {
  for (const r of L) {
    if (r.style && r.selectorText) {
      const s = r.style, fs = s.getPropertyValue('font-size'), f = fs ? '' : s.getPropertyValue('font');
      if (fs && /px|\(/.test(fs)) s.setProperty('font-size', maior(fs), s.getPropertyPriority('font-size'));
      else if (f && /\dpx/.test(f)) s.setProperty('font', maior(f), s.getPropertyPriority('font'));
    }
    if (r.cssRules && r.cssRules.length) regras(r.cssRules);
  }
};
const folha = st => {
  if (!st || vistas.has(st)) return;
  if (st.href && st.href.indexOf(location.origin + '/') !== 0 && location.origin !== 'null') return; // fonte de fora: não tem tamanho nenhum
  let L; try { L = st.cssRules; } catch (e) { L = null; }
  if (L) { vistas.add(st); try { regras(L); } catch (e) { console.warn('conforto: folha', e && e.message); } return; }
  // página isolada: o navegador não deixa ler a folha ligada por link. Troca por uma cópia dentro da página
  const el = st.ownerNode; if (!el || !st.href || el._cf) return; el._cf = 1; vistas.add(st);
  try { fetch(st.href).then(r => (r.ok ? r.text() : Promise.reject())).then(t => { const n = document.createElement('style'); n.textContent = t; el.after(n); st.disabled = true; folha(n.sheet); }).catch(plano); } catch (e) { plano(); }
};
// nem a cópia deu: pede ao navegador para aumentar a letra (vale no celular)
const plano = () => { const n = cfg().texto || 0, h = document.documentElement; CF._plano = true; h.style.setProperty('--tg', '0'); h.style.webkitTextSizeAdjust = h.style.textSizeAdjust = 100 + 16 * n + '%'; };
let vigia = null;
const todas = () => { for (const st of document.styleSheets) folha(st); };
// tamanho escrito direto no elemento (style="font-size:15px"): só dá para vencer com regra de fora
const naLinha = () => { let s = ''; for (let n = 11; n <= 26; n += 0.5) for (const e of ['', ' ']) s += `[style*="font-size:${e}${n}px"]{font-size:calc(${n}px + ${cresce(n)}px*var(--tg,0))!important}`; const st = document.createElement('style'); st.textContent = s; document.head.appendChild(st); };
const texto = () => {
  const n = [1, 2].includes(cfg().texto) ? cfg().texto : 0, h = document.documentElement;
  if (n) h.setAttribute('data-texto', n); else h.removeAttribute('data-texto');
  if (CF._plano) return plano();
  if (!n || !vistas) return;
  todas();
  if (vigia || typeof MutationObserver !== 'function') return;
  vigia = new MutationObserver(todas); vigia.observe(document.head, { childList: true }); // pacote que põe a folha dele mais tarde
  naLinha();
};
CF.aplica = () => {
  if (!DOM) return;
  const h = document.documentElement, liga = (k, v) => { if (v) h.setAttribute(k, v); else h.removeAttribute(k); };
  liga('data-contraste', CF.contraste() ? 'alto' : ''); liga('data-mov', cfg().mov || '');
  texto();
};
CF.aplica();

// ======================================================================
// SOM DOS TOQUES: um AudioContext só para o jogo inteiro (iPhone antigo aceita poucos), entrada sem estalo,
// onda quadrada e serra sem o agudo que fura
// ======================================================================
const SOM = B.som = {};
const AC = window.AudioContext || window.webkitAudioContext || null;
const MACIO = { square: 2400, sawtooth: 2100 };
const VOLS = [0, 0.5, 1, 2];
let ac = null, saida = null, filtros = {};
SOM.nivel = () => (cfg().sound === false ? 0 : [1, 3].includes(cfg().sfxVol) ? cfg().sfxVol : 2);
const escondido = () => typeof document !== 'undefined' && !!document.hidden;
const monta = () => {
  ac = new AC(); filtros = {}; saida = ac.createGain(); saida.gain.value = VOLS[SOM.nivel()];
  saida.connect(ac.destination); // sem compressor de propósito: o do navegador aumenta tudo por conta própria, e o pico aqui não passa de um quarto da escala
};
// som de jogo, não de tocador: respeita a chave de silencioso do iPhone e não corta a música que a pessoa já ouvia
SOM.sessao = () => { try { if (navigator.audioSession && navigator.audioSession.type !== 'ambient') navigator.audioSession.type = 'ambient'; } catch (e) { } };
const acorda = () => {
  if (!AC || escondido()) return false;
  if (!ac || ac.state === 'closed') { SOM.sessao(); monta(); }
  if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(noop); }
  return true;
};
SOM.contexto = () => (acorda() ? ac : null); // para quem toca outra coisa no mesmo motor (js/sys/ambiente.js)
const destino = type => {
  const f = MACIO[type]; if (!f) return saida;
  if (!filtros[type]) { const b = filtros[type] = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = 0.5; b.connect(saida); }
  return filtros[type];
};
SOM.tone = (f, d = 0.08, type = 'sine', v = 0.06, when = 0) => {
  if (!SOM.nivel()) return;
  try {
    if (!acorda()) return;
    const t = ac.currentTime + 0.003 + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.02, d));
    o.connect(g); g.connect(destino(type)); o.start(t); o.stop(t + Math.max(0.02, d) + 0.02);
    o.onended = () => { try { g.disconnect(); } catch (e) { } };
  } catch (e) { }
};
SOM.ajusta = () => { try { if (saida) saida.gain.setTargetAtTime(VOLS[SOM.nivel()], ac.currentTime, 0.02); } catch (e) { } };
SOM._zera = () => { ac = null; };
if (DOM) document.addEventListener('visibilitychange', () => { try { if (document.hidden && ac && ac.state === 'running') ac.suspend().catch(noop); } catch (e) { } });

// ======================================================================
// TECLADO: a tecla Tab não sai da camada que está na frente
// ======================================================================
CF.focaveis = el => [...el.querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex]')].filter(x => !x.disabled && x.tabIndex >= 0 && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden');
CF.camada = () => {
  const on = id => { const e = document.getElementById(id); return e && e.classList.contains('on') ? e : null; };
  return on('mini') || on('modal') || on('sheet');
};
// leitor de tela: só a camada da frente existe. O minijogo abre e fecha por vários arquivos, então o foco dele é cuidado aqui
if (DOM) document.addEventListener('DOMContentLoaded', () => {
  const E = ['mini', 'modal', 'sheet'].map(id => document.getElementById(id)); if (E.some(x => !x) || typeof MutationObserver !== 'function') return;
  const [mini] = E, card = document.getElementById('miniCard'); let jogo = false, volta = null;
  const olha = () => {
    const c = CF.camada();
    for (const x of E) { const v = x === c ? 'false' : 'true'; if (x.getAttribute('aria-hidden') !== v) x.setAttribute('aria-hidden', v); }
    document.querySelectorAll('.scr').forEach(s => { if (c) s.setAttribute('aria-hidden', 'true'); else s.removeAttribute('aria-hidden'); });
    const j = mini.classList.contains('on'); if (j === jogo) return; jogo = j;
    if (j) { volta = document.activeElement; if (card && !card.contains(volta)) card.focus({ preventScroll: true }); }
    else if (volta && volta.isConnected && (document.activeElement === document.body || mini.contains(document.activeElement))) volta.focus({ preventScroll: true });
  };
  // minijogo que se redesenha a cada lance: o foco volta para o mesmo botão
  const chave = b => b.tagName + JSON.stringify(b.dataset) + (b.getAttribute('aria-label') || b.textContent); let ult = '';
  if (card) {
    card.addEventListener('focusin', e => { ult = e.target === card ? '' : chave(e.target); });
    new MutationObserver(() => { if (!jogo || document.activeElement !== document.body) return; const b = ult && [...card.querySelectorAll('button')].find(x => !x.disabled && chave(x) === ult); (b || card).focus({ preventScroll: true }); }).observe(card, { childList: true });
  }
  const ob = new MutationObserver(olha); for (const x of E) ob.observe(x, { attributes: true, attributeFilter: ['class'] });
});
if (DOM) document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || e.defaultPrevented) return;
  const c = CF.camada(); if (!c || document.querySelector('.el-tela')) return; // o filme cuida das teclas dele
  const L = CF.focaveis(c); if (!L.length) { e.preventDefault(); return; }
  const a = document.activeElement, i = L.indexOf(a), u = L.length - 1;
  const sai = !c.contains(a) || (e.shiftKey ? i === 0 || (i < 0 && !L.some(x => a.compareDocumentPosition(x) & 2)) : i === u);
  if (sai) { e.preventDefault(); L[e.shiftKey ? u : 0].focus(); }
});

// ======================================================================
// AJUSTES: a tela em grupos. Item de pacote que não diz o grupo fica em "Jeito de jogar"; apagar tudo fica sempre por último.
// ======================================================================
const salva = () => { B.saveMeta(); CF.aplica(); if (B.ui) B.ui.refresh(); };
const tres = (k, ops, atual, muda) => ops.map((t, i) => ({ t, on: atual === i, fn: () => { muda(i); } }));
// linha com opções lado a lado: { seg: [{ t, on, fn }] }; fn da linha (busca e robôs) passa para a opção seguinte
const linha = (icon, t, s, seg, mais) => Object.assign({ icon, t, s, seg, fn: () => { const i = seg.findIndex(x => x.on); seg[(i + 1) % seg.length].fn(); } }, mais);
const G_AJ = [['novo', 'O que mudou'], ['tela', 'Tela e leitura'], ['som', 'Som e vibração'], ['jogo', 'Jeito de jogar'], ['dados', 'Sua vida salva'], ['fim', 'Apagar']];
const ONDE = { music: 'som', m3_cfg: 'jogo', di_modo: 'jogo', vi_cfg: 'tela' };
const semVida = d => { try { return [].concat(d.item(B.G || null) || []).map(it => Object.assign(it, { _m: d.id })); } catch (e) { return []; } };
CF.itens = () => {
  const s = cfg(), tx = [1, 2].includes(s.texto) ? s.texto : 0, L = [];
  L.push(linha('🔠', 'Tamanho do texto', ['Como o jogo foi desenhado', 'Um pouco maior em todas as telas', 'O maior que cabe num celular pequeno'][tx], tres('texto', ['Normal', 'Grande', 'Maior'], tx, i => { if (i) s.texto = i; else delete s.texto; salva(); }), { aj: 'tela', busca: 'letra letras grande maior pequena fonte zoom aumentar acessibilidade enxergar' }));
  const ct = CF.contraste(), mv = CF.calmo();
  L.push({ aj: 'tela', icon: '🌗', t: 'Contraste alto · ' + (ct ? 'Ligado' : 'Desligado'), s: s.contraste == null && ct ? 'Seguindo o seu aparelho' : 'Texto mais forte e bordas marcadas', hot: ct, busca: 'cor acessibilidade enxergar', fn: () => { const v = !ct; if (v === casa('(prefers-contrast: more)')) delete s.contraste; else s.contraste = v; salva(); } });
  L.push({ aj: 'tela', icon: '🍃', t: 'Menos movimento · ' + (mv ? 'Ligado' : 'Desligado'), s: !s.mov && mv ? 'Seguindo o seu aparelho' : 'Sem confete, sem notícia correndo, sem tela deslizando', hot: mv, busca: 'animacao enjoo acessibilidade confete', fn: () => { const v = !mv; if (v === casa('(prefers-reduced-motion: reduce)')) delete s.mov; else s.mov = v ? 'menos' : 'tudo'; salva(); } });
  const nv = SOM.nivel(), ios = /iP(hone|ad|od)/.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent || ''));
  L.push(linha('🔊', 'Efeitos', 'Toques, minijogos e as músicas que você compõe', tres('sfx', ['Sem som', 'Baixo', 'Normal', 'Alto'], nv, i => { s.sound = i > 0; if (i && i !== 2) s.sfxVol = i; else if (i) delete s.sfxVol; SOM.ajusta(); salva(); if (i) B.sfx('good'); }), { aj: 'som', busca: 'som sons volume barulho mudo silencio' }));
  const vibra = typeof navigator.vibrate === 'function' && !ios;
  L.push(vibra ? { aj: 'som', ord: 9, icon: '📳', t: 'Vibração · ' + (s.vibrate ? 'Ligada' : 'Desligada'), s: 'Um toque leve no +1 ano e nos minijogos', hot: s.vibrate, fn: () => { s.vibrate = !s.vibrate; if (s.vibrate) try { navigator.vibrate(30); } catch (e) { } salva(); } } : { aj: 'som', ord: 9, icon: '📳', t: 'Vibração', s: ios ? 'O iPhone não deixa um site vibrar' : 'Este aparelho não vibra', dis: true });
  if (ios) L.push({ aj: 'som', ord: 10, note: 'Com a chave de silencioso ligada, o iPhone cala o jogo inteiro.' });
  return L;
};
const nome = it => String(it.t || '').split(' · ')[0];
CF.arruma = v => {
  if (!v || !Array.isArray(v.items)) return v;
  const L = CF.itens(), tem = new Set(L.map(nome)), por = {};
  const entra = it => { if (!it || it.h) return; if (it.t) { const n = nome(it); if (tem.has(n)) return; tem.add(n); } L.push(it); };
  // preso, longe da Terra ou sem vida aberta, os ajustes são os mesmos: vêm direto do registro
  const reg = ((B.MENU && B.MENU.cfg) || []).slice().sort((a, b) => (a.order ?? 50) - (b.order ?? 50)).flatMap(semVida);
  v.items.filter(it => it && it.aj && it.aj !== 'dados' && it.aj !== 'fim').forEach(entra); reg.forEach(entra); v.items.forEach(entra);
  for (const it of L) { const g = it.aj || ONDE[it._m] || (it._mus ? 'som' : 'jogo'); (por[g] = por[g] || []).push(it); }
  const out = [];
  for (const [g, h] of G_AJ) { const X = (por[g] || []).sort((a, b) => (a.ord || 0) - (b.ord || 0)); if (X.length) out.push({ h }, ...X); }
  return Object.assign({}, v, { items: out });
};
const instala = () => {
  const S = B.screens; if (!S || typeof S.viewCfg !== 'function' || S.viewCfg._cf) return;
  const f = S.viewCfg, w = function () { const v = f.apply(this, arguments); try { return CF.arruma(v); } catch (e) { console.error('ajustes', e); return v; } };
  Object.assign(w, f, { _cf: true }); S.viewCfg = w;
};
CF.instala = instala;
// depois de todo mundo que também embrulha a tela (diario.js, ext.js)
if (DOM && B.quando) B.quando(instala);
else if (DOM) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(instala, 0)); else setTimeout(instala, 0); }
})();
