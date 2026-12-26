/* BoboLife — E se? (prefixo zs_): as encruzilhadas da vida, o outro caminho e a vida paralela. Este arquivo é a máquina.
   CARREGAR DEPOIS de todos os pacotes de js/sys (inclusive frescor*.js, emprego.js e military.js), seguido de ese_txt.js e ese_tela.js, ANTES de js/music.js.

   1. RETRATO. Quando a escolha pesa (tabela em ese_txt.js), o estado de ANTES dela vai para uma chave própria do aparelho, sem o diário.
      Ficam as 3 mais pesadas. A nuvem não recebe retrato (ela só leva B.G e B.meta).
   2. O OUTRO CAMINHO. ZS.simula roda B.ageUp de verdade numa cópia, um ano por pedaço. Em cada pedaço B.G, B.meta, a tela e o armazenamento
      são trocados por dublês e voltam antes de o navegador fazer qualquer outra coisa. No fim confere que a vida e o meta não mudaram.
   3. A VIDA PARALELA. A vida que acabou fica estacionada em bobolife.ese.orig; o save passa a ser a paralela (G.zs.par). Ela não abre lápide,
      não conta recorde nem vida vivida: vai para o verso da lápide da primeira. A família segue por uma das duas, nunca pelas duas.

   Regra do espaço: se o save ou o meta não couber, os retratos saem primeiro (do mais leve ao mais pesado), depois a vida estacionada.

   Vida: G.zs = { id, e: [{ n, s, a, y, k, w, q, f, d, p?, v?, r?, o? }], par? }
     n código · s gaveta do retrato (-1 sem retrato) · a idade · y ano · k assunto · w peso · q pergunta · f o que você fez · d a porta fechada
     p pessoa · v o outro caminho contado (linhas) · r resumo da vida paralela que já foi vivida */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on || !B.fireEvent || !B.wrapChoices) return;
const ZS = B.sys.ese = { EV: {}, SIS: {}, mudo: false, dentro: 0 };

const SAVE = 'bobolife.save.v1', PRE = 'bobolife.ese.', ORIG = PRE + 'orig', GAV = [0, 1, 2];
const TETO = 400e3, USO = 2.2e6; // tudo do pacote · o que o jogo inteiro pode ocupar antes de um retrato novo desistir
const UI = () => B.ui, clone = x => JSON.parse(JSON.stringify(x));
const cod = () => Math.random().toString(36).slice(2, 8);
ZS.K = { SAVE, ORIG, PRE, TETO, USO };

// ======================================================================
// O ARMÁRIO: chaves próprias, sem a cópia de memória do B.store (retrato que não coube não existe)
// ======================================================================
const LS = () => { try { return window.localStorage; } catch (e) { return null; } };
const bruto = k => { try { return LS().getItem(k); } catch (e) { return null; } };
const apaga = k => { try { LS().removeItem(k); } catch (e) { /* sem armazenamento */ } };
const poe = (k, s) => { try { LS().setItem(k, s); } catch (e) { return false; } return bruto(k) === s; };
const le = k => { const s = bruto(k); if (!s) return null; try { return JSON.parse(B.store.abre(s)); } catch (e) { return null; } };
const MINHAS = GAV.map(i => PRE + i).concat(ORIG);
const tam = k => (bruto(k) || '').length;
ZS.ocupa = () => MINHAS.reduce((s, k) => s + tam(k), 0);
const total = () => { const L = LS(); let s = 0; try { for (let i = 0; i < L.length; i++) s += tam(L.key(i)); } catch (e) { s = 0; } return s || ZS.ocupa() + tam(SAVE) + tam('bobolife.meta.v1'); };
ZS.limpa = () => { for (const k of MINHAS) if (bruto(k) != null) apaga(k); };
// retrato válido desta vida
const retrato = (G, e) => { if (!e || e.s == null || e.s < 0 || !G.zs) return null; const r = le(PRE + e.s); return r && r.id === G.zs.id && r.n === e.n ? r : null; };
ZS.temRetrato = (G, e) => { if (!e || e.s == null || e.s < 0 || !G.zs) return false; const s = bruto(PRE + e.s); return !!s && s.startsWith(`{"id":"${G.zs.id}","n":"${e.n}"`); };
const guardada = G => { const s = bruto(ORIG); return !!(s && G && G.zs && s.startsWith(`{"id":"${G.zs.id}"`)); };
ZS.guardada = guardada;
// solta uma chave: primeiro o retrato mais leve; a vida estacionada, por último
let segura = false; // a vida estacionada está mudando de lugar: não pode sair agora
const solta = () => {
  const G = B.G, L = (G && G.zs && G.zs.e) || [], ks = GAV.filter(i => bruto(PRE + i) != null);
  if (ks.length) { ks.sort((a, b) => ((L.find(e => e.s === a) || {}).w || 0) - ((L.find(e => e.s === b) || {}).w || 0)); apaga(PRE + ks[0]); return true; }
  if (bruto('bobolife.sg.copia') != null) { apaga('bobolife.sg.copia'); return true; } // a vida de reserva (js/sys/seguro.js)
  if (bruto(ORIG) != null && !segura) { apaga(ORIG); return true; }
  return false;
};
{ // o save e o meta sempre ganham a disputa pelo espaço; só eles: uma preferência de menu não derruba uma vida
  const set0 = B.store.set;
  B.store.set = function (k, v) {
    let ok = set0.call(B.store, k, v);
    if (!ok && (k === SAVE || k === 'bobolife.meta.v1')) while (!ok && solta()) ok = set0.call(B.store, k, v);
    return ok;
  };
  const limpa0 = B.clearSave;
  B.clearSave = function () { const r = limpa0.apply(this, arguments); ZS.limpa(); return r; };
}
B.on('newLife', () => { if (!ZS.mudo) ZS.limpa(); }, 2);

// ======================================================================
// O RETRATO
// ======================================================================
const st = G => { if (!G.zs || typeof G.zs !== 'object') G.zs = {}; if (!G.zs.id) G.zs.id = cod(); if (!Array.isArray(G.zs.e)) G.zs.e = []; return G.zs; };
ZS.st = st;
const enxuga = G => { const s = Object.assign({}, G, { _queue: [], _deltas: {}, _pending: B.packQueue(G), log: G.log.slice(-1) }); delete s.zs; return JSON.stringify(s); };
const vale = G => !!(G && G.me && !G.dead && !ZS.mudo && !(G.zs && G.zs.par) && G.me.age >= 13 && !(B.sys.modos && B.sys.modos.vivendo));

// peso final: a escolha, a idade (cedo muda mais) e o que ela rendeu até agora
ZS.nota = (e, G = B.G) => {
  let w = e.w * (1 + Math.max(0, 58 - e.a) / 100);
  const anos = G.me.age - e.a;
  if (e.p && anos > 0) { const p = G.npcs.find(x => x.id === e.p); if (p && ['conjuge', 'noivo', 'namorado'].includes(p.rel)) w += Math.min(3, anos / 12); }
  if (e.j && G.job && G.job.id === e.j) w += Math.min(2.5, anos / 12);
  return w;
};
// as três de maior peso, sem três iguais: cada repetição de assunto pesa menos
const melhores = (L, G, n = 3) => {
  const R = L.map(e => [ZS.nota(e, G), e]), out = [];
  while (out.length < n && R.length) {
    const f = x => x[0] * Math.pow(0.62, out.filter(o => o.k === x[1].k).length);
    R.sort((a, b) => f(b) - f(a) || a[1].y - b[1].y); out.push(R.shift()[1]);
  }
  return out;
};
ZS.melhores = melhores;

// antes da escolha: vale a pena tirar o retrato? devolve o que precisa para guardar depois (ou null)
// m = { k assunto, w peso, p? id da pessoa, j? id do emprego, t: como refazer }
const mira = (G, m, sempre) => {
  if (!vale(G)) return null;
  const s = st(G), e = { n: cod(), a: G.me.age, y: G.year, k: m.k, w: m.w, p: m.p || undefined, j: m.j || undefined };
  if (!sempre) {
    const L = s.e.filter(x => !(m.p && x.p === m.p)); // da mesma pessoa, só a mais pesada
    if (L.length < s.e.length && s.e.some(x => x.p === m.p && ZS.nota(x, G) >= ZS.nota(e, G))) return null;
    if (L.length >= 3 && !melhores(L.concat([e]), G).includes(e)) return null;
  }
  try { return { G, e, t: m.t, g: enxuga(G) }; } catch (er) { console.error('zs retrato', er); return null; }
};
// depois da escolha: escreve o retrato e põe a encruzilhada na lista da vida
const guarda = (x, txt) => {
  if (!x || !txt || !txt.q) return false;
  const G = x.G, s = st(G), e = Object.assign(x.e, { q: txt.q, f: txt.f, d: txt.d });
  if (txt.w != null) e.w = txt.w; if (txt.j) e.j = txt.j; if (txt.p) e.p = txt.p;
  const L = s.e.filter(z => !(e.p && z.p === e.p)), fica = melhores(L.concat([e]), G);
  if (!fica.includes(e)) return false;
  for (const z of s.e) if (!fica.includes(z) && z.s >= 0) apaga(PRE + z.s);
  for (const i of GAV) if (!fica.some(z => z.s === i) && bruto(PRE + i) != null) apaga(PRE + i); // sobra de outra vida ou de um ano que não foi salvo
  if (bruto(ORIG) != null) apaga(ORIG); // idem: só existe vida estacionada durante uma paralela, e paralela não guarda encruzilhada
  const livre = GAV.find(i => !fica.some(z => z.s === i)), rec = `{"id":"${s.id}","n":"${e.n}","t":${JSON.stringify(x.t)},"g":${x.g}}`;
  // não coube no teto do pacote: sai o mais leve (que pode ser este mesmo)
  const ordem = fica.slice().sort((a, b) => ZS.nota(a, G) - ZS.nota(b, G));
  while (ZS.ocupa() + rec.length > TETO) { const z = ordem.shift(); if (!z || z === e) break; if (z.s >= 0) { apaga(PRE + z.s); z.s = -1; } }
  e.s = livre != null && ZS.ocupa() + rec.length <= TETO && total() + rec.length <= USO && poe(PRE + livre, rec) ? livre : -1;
  if (e.s < 0 && livre != null) apaga(PRE + livre);
  s.e = fica.sort((a, b) => a.y - b.y || a.a - b.a);
  return true;
};

// troca o que se faz do outro lado de um retrato já guardado
ZS.refaz = (G, e, t) => { const r = retrato(G, e); if (!r) return e.s < 0; r.t = t; if (poe(PRE + e.s, JSON.stringify(r))) return true; apaga(PRE + e.s); e.s = -1; return true; };

// ---------- escolhas de evento ----------
const FATAL = /B\.die\(/, fatal = ch => { if (ch._zsf == null) { try { ch._zsf = FATAL.test(String(ch.fx)); } catch (e) { ch._zsf = false; } } return ch._zsf; };
const visiveis = (e, c) => (e.choices || []).map((ch, i) => [ch, i]).filter(([ch]) => !ch.cond || ch.cond(B.G, c));
const val = (f, ...a) => (typeof f === 'function' ? f(...a) : f);
// a escolha j do evento e, com este contexto, está na mesa?
const alvo = (T, i, vis) => [].concat(T.to[i] == null ? [] : T.to[i]).find(j => vis.some(v => v[1] === j));
const wrap0 = B.wrapChoices;
B.wrapChoices = function (e, c) {
  const out = wrap0.apply(this, arguments);
  if (!e || !e.id || ZS.mudo) return out;
  const T = ZS.EV[e.id], src = (e.choices || []).some(ch => ch.fx && fatal(ch));
  if (!T && !src) return out;
  let vis; try { vis = visiveis(e, c); } catch (er) { return out; }
  if (vis.length !== out.length) return out;
  return out.map((o, n) => {
    const [ch, i] = vis[n]; if (!o.fx) return o;
    const j = T ? alvo(T, i, vis) : undefined, w = T && j != null ? val((T.w || [])[i], B.G, c) : 0, mata = fatal(ch);
    if (!w && !mata) return o;
    return Object.assign({}, o, { fx: function () {
      const G = B.G; let x = null, p = null;
      try {
        if (vale(G)) {
          p = T && T.p ? T.p(c) : null;
          x = mira(G, { k: (T && T.k) || 'fim', w: w || 1, p: p && p.id && G.npcs.includes(p) ? p.id : undefined, t: { ev: e.id, c: (B.packQueue({ _queue: [{ ev: e.id, ctx: c }], npcs: G.npcs })[0] || {}).c, j } }, mata);
        }
      } catch (er) { console.error('zs antes', e.id, er); x = null; }
      let r; ZS.dentro++; try { r = o.fx.apply(this, arguments); } finally { ZS.dentro--; } // o botão que o evento aperta por dentro não vira outra encruzilhada
      if (!x) return r;
      const depois = rr => { try { fecha(G, x, T, e, c, i, j, vis, o, rr, w); } catch (er) { console.error('zs depois', e.id, er); } };
      if (r && typeof r.then === 'function') r.then(depois, () => {}); else depois(r);
      return r;
    } });
  });
};
const fecha = (G, x, T, e, c, i, j, vis, o, r, w) => {
  if (B.G !== G) return;
  const txt = f => String(val(f, G, c, r) || '').trim();
  if (G.dead) { // a escolha matou: a outra porta é a última da lista que não mata
    const L = vis.filter(v => v[1] !== i && !fatal(v[0]) && v[0].fx), a = T && j != null ? vis.find(v => v[1] === j) : L[L.length - 1]; if (!a) return;
    x.t.j = a[1]; const t = String(val(a[0].t, G, c) || '').replace(/\s*\([^)]*\)\s*$/, '');
    return guarda(x, { q: `E se você tivesse escolhido “${t.replace(/[.!]+$/, '')}”?`, f: `Escolheu “${String(o.t).replace(/[.!]+$/, '')}”. Foi a última escolha.`, d: 'Todos os anos que vinham depois.', w: 14 });
  }
  if (!w || j == null) return;
  if (T.so && T.so[i] && !T.so[i](G, c)) return; // tentou e não deu em nada: não é encruzilhada
  const p = T.p ? T.p(c, G) : null, nova = ['conjuge', 'noivo', 'namorado'], pt = B.partner();
  return guarda(x, { q: txt(T.se[j]), f: txt(T.fz[i]), d: txt(T.pt[j]), p: x.e.p || (p && G.npcs.includes(p) ? p.id : T.k === 'amor' && pt && nova.includes(pt.rel) && (pt.together || 0) < 1 ? pt.id : undefined), j: T.k === 'trab' && G.job ? G.job.id : undefined });
};

// ---------- escolhas que não são evento (popups de sistema e botões de menu) ----------
// ZS.SIS[id] = { k, w, abre(G, t, ao vivo?) → texto do que acontece do outro lado }
const marca = (id, m, faz, txt) => { // faz(): a ação de verdade · txt(G, r) → { q, f, d } | nada
  const G = B.G; let x = null; if (ZS.dentro) return faz();
  try { x = mira(G, Object.assign({}, m, { t: Object.assign({ s: id }, m.t) })); } catch (er) { console.error('zs antes', id, er); }
  const r = faz(); if (!x) return r;
  const depois = rr => { try { if (B.G === G && !G.dead) { const t = txt(G, rr); if (t) guarda(x, t); } } catch (er) { console.error('zs depois', id, er); } };
  if (r && typeof r.then === 'function') r.then(depois, () => {}); else depois(r);
  return r;
};
ZS.marca = marca;
const pop0 = B.popup;
B.popup = function (def) {
  const S = !ZS.mudo && def && !def.ev && ZS.POP && ZS.POP.find(z => z.test(def));
  if (S && B.G && !B.G.dead) { try { arguments[0] = S.troca(def, B.G) || def; } catch (e) { console.error('zs popup', e); } }
  return pop0.apply(this, arguments);
};

// ======================================================================
// O PALCO: cópia da vida, cópia do meta, tela muda, armazenamento de mentira
// ======================================================================
const troca = (o, k, v, vol) => { if (!o) return; const tinha = Object.prototype.hasOwnProperty.call(o, k), f0 = o[k]; try { o[k] = v; } catch (e) { return; } vol.push(() => { if (tinha) o[k] = f0; else delete o[k]; }); };
const nada = () => {}, W = typeof window !== 'undefined' ? window : globalThis;
const ARRISCA = /roub|furt|assalt|trapace|suborn|fugir|delat|golpe|briga|bater|soco|apost|cassino|tudo no|dívida|empréstimo|largar tudo|traição|um caso/i;
const MINI = { quiz: async o => { const n = (o && o.n) || 4; return { correct: Math.max(1, n - B.rand(0, 2)), total: n }; }, interview: async () => B.rand(1, 3), simon: async o => Math.max(1, ((o && o.rounds) || 4) - 1), maze: async () => B.chance(0.6), fight: async () => B.chance(0.5), penalty: async o => Math.round(((o && o.n) || 4) / 2) };
const op = d => (d.choices && d.choices.length ? d.choices : [{ t: 'OK' }]);
// nada da vida nem do meta pode ter mudado enquanto a cópia rodava; se mudou, volta como estava
const repoe = (o, s, q) => { if (!o || JSON.stringify(o) === s) return; ZS.sujou = (ZS.sujou || 0) + 1; console.error('zs: a simulação mexeu n' + q); const v = JSON.parse(s); for (const k of Object.keys(o)) if (!(k in v)) delete o[k]; Object.assign(o, v); };
// a página de mentira: quem abrir uma tela própria do outro lado (o filme dos 80 anos, por exemplo) escreve num corpo solto, que ninguém vê
const PAGINA = typeof HTMLElement !== 'undefined' && typeof document !== 'undefined' && document.body instanceof HTMLElement;
const pagina = v => {
  if (!PAGINA) return;
  const D = document, solto = D.createElement('body'), acha = f => { const g = D[f]; return q => solto.querySelector(f === 'getElementById' ? '#' + CSS.escape(q) : q) || (e => (e ? e.cloneNode(false) : null))(g.call(D, q)); };
  const id = acha('getElementById'), qs = acha('querySelector');
  // body tem de ser defineProperty: atribuir a document.body trocaria o corpo de verdade
  Object.defineProperty(D, 'body', { configurable: true, value: solto }); v.push(() => { delete D.body; });
  troca(D, 'getElementById', id, v); troca(D, 'querySelector', qs, v); troca(D, 'querySelectorAll', q => solto.querySelectorAll(q), v);
  for (const o of [D, W]) for (const k of ['addEventListener', 'removeEventListener']) troca(o, k, nada, v);
  if (W.navigator && W.navigator.vibrate) troca(W.navigator, 'vibrate', nada, v);
};
const palco = G => {
  const P = { G, meta: clone(B.meta), fila: [], resp: [], loja: {} };
  P.meta.settings = Object.assign({}, P.meta.settings, { ai: false });
  P.escolhe = d => {
    if (P.resp.length) return P.resp.shift();
    const c = op(d), L = c.map((x, i) => i).filter(i => !c[i].mini), bom = L.filter(i => !ARRISCA.test(String(c[i].t) + ' ' + String(c[i].sub || '')));
    return bom.length && Math.random() < 0.88 ? B.pick(bom) : L.length ? B.pick(L) : c.length - 1;
  };
  P.roda = async d => {
    let r = null; const c = op(d), i = B.clamp(P.escolhe(d), 0, c.length - 1), x = c[i];
    if (x && x.fx) {
      r = x.fx(); if (r && r.then) r = await r;
      for (let k = 0; r && k < 5; k++) {
        const o = typeof r === 'string' ? { t: r } : r; if (o.t && !o.nolog) B.log(o.t, o.c || '');
        if (!o.next) break; const n = op(o.next), y = n[B.clamp(P.escolhe(o.next), 0, n.length - 1)]; r = y && y.fx ? await y.fx() : null;
      }
    }
    return i;
  };
  // entra e sai no mesmo fôlego: nenhum toque, relógio ou quadro da tela vê o jogo trocado
  P.entra = () => {
    const v = [], U = B.ui; P.vol = v;
    troca(ZS, 'mudo', true, v); troca(B, 'G', P.G, v); troca(B, 'meta', P.meta, v);
    v.push(() => { P.G = B.G; }); // a vida da simulação (roda antes de o B.G voltar)
    ['render', 'refresh', 'close', 'back', 'push', 'open', 'toast', 'pump', 'confetti', 'deathSoon', 'show', 'resetLog', 'avisaEspaco', 'age', 'onLog'].forEach(k => troca(U, k, nada, v));
    pagina(v); if (B.sys.filme) troca(B.sys.filme, 'passa', () => null, v);
    troca(U, 'modalOpen', () => false, v); troca(U, 'sheetOpen', () => false, v);
    troca(U, 'modal', async d => (d.input ? d.value || '' : P.roda(d)), v);
    troca(U, 'confirm', async () => (P.resp.length ? !!P.resp.shift() : true), v);
    troca(U, 'ask', async (t, x, d) => d || null, v); troca(U, 'info', async () => 0, v);
    troca(U, 'act', async fn => { const r = await fn(), o = typeof r === 'string' ? { t: r } : r; if (o && o.t && !o.nolog) B.log(o.t, o.c || ''); }, v);
    ['sfx', 'confetti', 'save', 'saveMeta', 'clearSave'].forEach(k => troca(B, k, nada, v)); troca(B, 'loadSave', () => null, v);
    troca(B.store, 'set', (k, x) => { P.loja[k] = JSON.stringify(x); return true; }, v); troca(B.store, 'del', k => { delete P.loja[k]; }, v);
    { const g0 = B.store.get; troca(B.store, 'get', (k, d) => (k in P.loja ? JSON.parse(P.loja[k]) : g0.call(B.store, k, d)), v); }
    if (B.sys.ach) troca(B.sys.ach, 'unlock', nada, v);
    if (B.ai) troca(B, 'ai', Object.assign({}, B.ai, { available: false, ready: false, next: null }), v);
    if (B.screens) ['death', 'game', 'title', 'create'].forEach(k => troca(B.screens, k, nada, v));
    const mi = B.mini || {}; for (const k of new Set(Object.keys(mi).concat(Object.keys(MINI)))) if (MINI[k] || typeof mi[k] === 'function') troca(mi, k, MINI[k] || (async () => 1), v);
    if (B.m3 && B.m3.play) troca(B.m3, 'play', async () => ({ q: 1, auto: true }), v);
    troca(W, 'setTimeout', f => { if (typeof f === 'function') P.fila.push(f); return 0; }, v);
    troca(W, 'setInterval', () => 0, v); troca(W, 'requestAnimationFrame', () => 0, v); troca(W, 'fetch', () => new Promise(nada), v);
  };
  P.sai = () => { const v = P.vol || []; P.vol = null; while (v.length) { try { v.pop()(); } catch (e) { console.error('zs volta', e); } } };
  P.escoa = async () => { let n = 0; while (P.fila.length && n++ < 60) { const f = P.fila.shift(); try { const r = f(); if (r && r.then) await r; } catch (e) { /* tela que não existe aqui */ } } };
  // roda fn no palco, só com microtarefas; se ela ficar esperando o mundo de fora, desiste
  const foto = () => ({ G: B.G, m: B.meta, sg: JSON.stringify(B.G), sm: JSON.stringify(B.meta) }), confere = z => { B.G = z.G; B.meta = z.m; repoe(z.G, z.sg, 'a vida'); repoe(z.m, z.sm, 'o meta'); };
  P.lote = async fn => { const z = foto(); P.noLote = 1; try { return await fn(); } finally { P.noLote = 0; confere(z); } }; // vários anos num fôlego só, uma conferência
  P.corre = async fn => {
    const z = P.noLote ? null : foto();
    let fim = 0, res, erro = null; P.entra();
    try {
      Promise.resolve().then(fn).then(r => { res = r; fim = 1; }, e => { erro = e; fim = 1; });
      for (let i = 0; i < 20000 && !fim; i++) await null;
    } finally { P.sai(); if (z) confere(z); }
    if (!fim) throw new Error('zs: o outro lado travou');
    if (erro) throw erro;
    return res;
  };
  return P;
};
ZS.palco = palco;
const respira = ms => new Promise(r => setTimeout(r, ms || 0));

// ======================================================================
// ABRIR A OUTRA PORTA
// ======================================================================
// campos que um save de outra versão pode não ter (o mesmo cuidado do js/main.js)
const completa = G => {
  const base = B.freshState(); for (const k of Object.keys(base)) if (G[k] === undefined) G[k] = base[k];
  G._deltas = {}; G.edu = Object.assign(base.edu, G.edu); G.career = G.career || {}; G.licenses = G.licenses || {}; G.yr = G.yr || { acts: {} }; if (!G.yr.acts) G.yr.acts = {};
  return G;
};
// identidade nova na memória do frescor e do diário: o que sair do outro lado não se mistura com a primeira vida
const outraId = G => {
  for (const k of ['cf', 'di']) if (G[k] && typeof G[k] === 'object') G[k] = Object.assign({}, G[k], { id: k === 'cf' ? cod() : (cod() + cod()).slice(0, 8) });
  delete G.daily; G.challenge = null; delete G._title; delete G._titleIcon; delete G._buried;
  return G;
};
const nasce = rec => outraId(completa(clone(rec.g)));
// faz a outra escolha na cópia; repete enquanto a porta não abrir de verdade (o "talvez" do encontro às cegas, por exemplo)
ZS.abre = async (rec, vivo) => {
  const t = rec.t; let ult = null;
  await respira(); // o palco só monta com a pilha limpa: quem chamou (um clique, uma tecla) já terminou o que estava fazendo
  for (let i = 0; i < 14; i++) {
    const P = palco(nasce(rec)), pend = P.G._pending || []; P.G._pending = [];
    const r = await P.corre(async () => {
      const G = B.G; G._queue = []; let r = null;
      if (t.ev) {
        const e = B.EVENTS.find(x => x.id === t.ev); if (!e) return null;
        G._pending = [{ ev: t.ev, c: t.c || {} }]; B.restoreQueue(G); const d = G._queue.shift(); if (!d) return null;
        const vis = visiveis(e, d.ctx), n = vis.findIndex(v => v[1] === t.j); if (n < 0) return null;
        r = d.choices[n].fx ? d.choices[n].fx() : ''; if (r && r.then) r = await r;
      } else { const S = ZS.SIS[t.s]; if (!S) return null; r = await S.abre(G, t, vivo, P); }
      const o = typeof r === 'string' ? { t: r } : r || {}; let next = o.next || null;
      if (o.t && !o.nolog) B.log(o.t, o.c || '');
      if (!vivo) { while (next) { const c = op(next), y = c[B.clamp(P.escolhe(next), 0, c.length - 1)]; let q = y && y.fx ? y.fx() : null; if (q && q.then) q = await q; q = typeof q === 'string' ? { t: q } : q; if (q && q.t && !q.nolog) B.log(q.t, q.c || ''); next = q && q.next; } await P.escoa(); }
      G._pending = pend.concat(B.packQueue(G)); G._queue = [];
      const T = t.ev && ZS.EV[t.ev];
      return { t: o.t || '', c: o.c || '', ic: o.icon || '', next, depois: o.depois, ok: !(T && T.ab && T.ab[t.j]) || !!T.ab[t.j](G) };
    });
    if (!r) return null;
    ult = { P, r }; if (r.ok && !(P.G.dead)) break;
  }
  return ult;
};

// ======================================================================
// VER O OUTRO CAMINHO
// ======================================================================
const LIMITE = 121;
// o que uma pessoa comum faria sem o jogador: procurar serviço, cuidar do par, casar, ter filho
const vontade = async P => {
  const G = B.G, me = G.me, a = me.age, Pe = B.sys.people, C = B.sys.career, pt = B.partner(), livre = !G.prison && !B.away();
  if (!livre || a < 18) return;
  const diz = async r => { if (r && r.then) r = await r; const o = typeof r === 'string' ? { t: r } : r; if (o && o.t && !o.nolog) B.log(o.t, o.c || ''); };
  const estuda = ['facul', 'tecnico', 'pos'].includes(G.edu.stage), realeza = B.sys.royal && B.sys.royal.active && B.sys.royal.active(G);
  if (!G.job && !estuda && !realeza && a < 60 && !(G.career && G.career.special) && !(G.biz && G.biz.length) && B.chance(0.3)) {
    const L = B.JOBS.filter(d => !d.pt && !d.concurso && !/^ml_/.test(d.id) && !C.check(d).length); if (L.length) await diz(C.hire(B.pickW(L, d => 1 + (d.req && d.req.edu ? 2 : 0) + (d.req && d.req.major && (G.edu.majors || []).some(m => d.req.major.includes(m)) ? 60 : 0)), ''));
  }
  if (pt) {
    if (B.chance(0.6)) await diz(Pe.spend(pt));
    if (pt.rel === 'noivo' && (pt.together || 0) >= 1) { P.resp = [G.money > B.price(40000) ? 1 : 0, false]; await diz(Pe.wedding(pt)); P.resp = []; }
    else if (pt.rel === 'namorado' && (pt.together || 0) >= 2 && a >= 22 && a < 70 && pt.bond > 55 && B.chance(0.22)) { P.resp = [G.money > B.price(9000) ? 2 : 0]; await diz(Pe.propose(pt)); P.resp = []; }
    const f = B.kids().length; if (a >= 22 && a <= 43 && f < 3 && (pt.rel === 'conjuge' || (pt.together || 0) > 3) && B.chance(f ? 0.09 : 0.17)) await diz(pt.g !== me.g ? Pe.tryBaby(pt, true) : f ? null : Pe.adopt());
  }
};
// um retrato barato de cada ano, para contar depois
const anota = (G, H) => {
  const a = G.me.age, j = G.job && B.jobTitle ? B.jobTitle() : '', u = H.jobs[H.jobs.length - 1];
  if (j) { if (u && u.id === G.job.id) { u.b = a; u.t = j; u.n++; } else H.jobs.push({ id: G.job.id, t0: j, t: j, a, b: a, n: 1, v: a === H.a0 && G.job.yrs >= 1 }); } // v: já era o emprego de antes da porta
  const p = B.partner(), v = H.pares.find(x => p && x.id === p.id);
  if (p) { if (v) { v.b = a; if (p.rel === 'conjuge' && v.c == null) v.c = a; } else H.pares.push({ id: p.id, n: p.first, g: p.g, a, b: a, c: p.rel === 'conjuge' ? a : null }); }
  if (H.cid[H.cid.length - 1] !== G.city) { H.cid.push(G.city); H.mud = a; }
};
// roda a vida inteira do outro lado. passo(idade) → false cancela. Devolve { G, H, abre } ou null
ZS.simula = async (rec, passo) => {
  const G0 = B.G; await respira(40); // deixa a tela pintar o aviso antes do primeiro pedaço
  const x = await ZS.abre(rec, false); if (!x) return null;
  const P = x.P, H = { jobs: [], pares: [], cid: [], a0: P.G.me.age, y0: P.G.year, m0: P.G.moments.length }, vivo = () => !P.G.dead && P.G.me.age < LIMITE;
  await P.corre(async () => { if (rec.t.para === 'facul' && B.G.edu.stage === 'facul') H.mj = B.G.edu.major; anota(B.G, H); });
  await respira(); if (B.G !== G0) return null;
  const ano = async () => {
    const G = B.G;
    if (G._pending && G._pending.length) B.restoreQueue(G); else await vontade(P);
    if (!G._queue.length) B.ageUp();
    for (let n = 0; G._queue.length && !G.dead && n < 14; n++) { const d = G._queue.shift(); let ok = true; if (d && d.valid) { try { ok = d.valid(); } catch (e) { ok = false; } } if (ok) await P.roda(d); await P.escoa(); }
    G._queue = []; await P.escoa(); if (!G.dead) anota(G, H);
    if (G.me.age >= LIMITE - 1 && !G.dead) B.die('velhice');
  };
  while (vivo()) {
    await P.lote(async () => { const t = Date.now(); do await P.corre(ano); while (vivo() && Date.now() - t < 14); });
    if (passo && passo(P.G.me.age) === false) return null;
    await respira(); if (B.G !== G0) return null; // a tela mudou de vida no meio do caminho
  }
  return { P, H, abre: x.r };
};
ZS.ver = async (n, passo) => {
  const G = B.G, e = G && G.zs && (G.zs.e || []).find(x => x.n === n), rec = e && retrato(G, e);
  if (!rec || ZS.ocupado) return null;
  ZS.ocupado = true;
  try {
    const d = await ZS.simula(rec, passo); if (!d) return null;
    const ids = new Set((rec.g.npcs || []).map(p => p.id));
    e.v = await d.P.corre(async () => ZS.conta(B.G, d.H, G, e, d.abre, ids));
    B.save(); return e.v;
  } catch (er) { console.error('zs ver', er); return null; }
  finally { ZS.ocupado = false; }
};

// ======================================================================
// VIVER O OUTRO CAMINHO
// ======================================================================
const limpo = G => Object.assign({}, G, { _queue: [], _pending: [], _deltas: {} });
// ordem das gravações: 1) a primeira vida na chave dela, conferida · 2) o save vira a paralela. Fechar no meio não perde nenhuma das duas.
ZS.vive = async n => {
  const G0 = B.G, e = G0 && G0.zs && (G0.zs.e || []).find(x => x.n === n), rec = e && retrato(G0, e);
  if (!rec || !G0.dead || G0.zs.par || ZS.ocupado) return { erro: 'some' };
  if (B.semEspaco) return { erro: 'cheio' };
  ZS.ocupado = true;
  const tirei = [], tira = i => { tirei.push([PRE + i, bruto(PRE + i)]); apaga(PRE + i); }, desfaz = erro => { if (B.G !== G0) B.G = G0; apaga(ORIG); B.save(); for (const [k, v] of tirei.reverse()) poe(k, v); return { erro }; };
  try {
    const x = await ZS.abre(rec, true); if (!x || B.G !== G0) return { erro: 'some' };
    const pac = `{"id":"${G0.zs.id}","g":${JSON.stringify(limpo(G0))}}`;
    const outros = () => G0.zs.e.filter(z => z !== e && z.s >= 0 && bruto(PRE + z.s) != null).sort((a, b) => ZS.nota(a, G0) - ZS.nota(b, G0));
    for (let L = outros(); ZS.ocupa() + pac.length > TETO && L.length; L = outros()) tira(L[0].s);
    if (ZS.ocupa() + pac.length > TETO) tira(e.s);
    segura = true;
    let ok = poe(ORIG, pac); for (let L = outros(); !ok && L.length; L = outros()) { tira(L[0].s); ok = poe(ORIG, pac); }
    if (!ok) return desfaz('cheio');
    const P = x.P.G, corte = b => b.year < P.year || (b.year === P.year && b.age < P.me.age);
    P.log = (G0.log || []).filter(corte).concat(P.log || []);
    P.zs = { id: G0.zs.id, par: Object.assign({ n: e.n, a: e.a, y: e.y, q: e.q, f: x.r.depois ? '' : x.r.t, k: e.k }, ZS.resumo(G0, new Set((rec.g.npcs || []).map(p => p.id)), e)) };
    P._queue = []; const pend = P._pending || []; P._pending = pend;
    B.G = P; B.restoreQueue(P); B.save();
    if (B.semEspaco || !guardada(P) || !le(SAVE) || !(le(SAVE).zs || {}).par) return desfaz('cheio'); // a paralela não coube: fica tudo como estava
    return { ok: 1, r: x.r };
  } catch (er) { console.error('zs vive', er); return desfaz('some'); }
  finally { ZS.ocupado = false; segura = false; }
};
// volta para a primeira vida: 1) ela no save · 2) só então a chave dela sai
ZS.volta = () => {
  const P = B.G; if (!P || !P.zs || !P.zs.par || !guardada(P)) return false;
  const r = le(ORIG); if (!r || !r.g || !r.g.dead) return false;
  const G = completa(r.g); G._queue = []; delete G._pending;
  const e = ((G.zs && G.zs.e) || []).find(z => z.n === P.zs.par.n);
  if (e && P.dead && P.zs.par.r) { e.r = P.zs.par.r; if (e.s >= 0) { apaga(PRE + e.s); e.s = -1; } } // vivida até o fim: não se vive de novo
  const la = () => { const s = le(SAVE); return !B.semEspaco && !!s && !!s.dead && !(s.zs || {}).par; }, pac = bruto(ORIG);
  segura = true;
  try {
    B.G = G; B.save(); if (la()) { apaga(ORIG); return true; }
    apaga(ORIG); B.save(); if (la()) return true; // as duas não cabem juntas: sai a cópia e tenta de novo
    poe(ORIG, pac); B.G = P; B.save(); return false; // não coube nem assim: continua tudo do lado de cá
  } finally { segura = false; }
};
ZS.par = (G = B.G) => (G && G.zs && G.zs.par) || null;

// ---------- a morte do outro lado: os ganchos rodam, mas o meta só guarda a memória do que já foi lido ----------
ZS.enterra = G => {
  const par = ZS.par(G); if (!par || G._buried) return;
  G._buried = true;
  const m = B.meta, antes = JSON.stringify(m), sm = B.saveMeta;
  try { B.saveMeta = nada; B.run('death'); } catch (e) { console.error(e); } finally { B.saveMeta = sm; }
  const cf = m.cf, di = m.di; par.pc = m.pc || 0; // o cartão que ia chegar para o herdeiro deste lado
  const v = JSON.parse(antes); for (const k of Object.keys(m)) if (!(k in v)) delete m[k]; for (const k of Object.keys(v)) m[k] = v[k];
  if (cf) m.cf = cf; if (di) m.di = di;
  if (B.sys.lendas) B.sys.lendas._cova = null;
  try { par.r = ZS.fecho(G, par); } catch (e) { console.error('zs fecho', e); par.r = { a: G.me.age, y: G.year, c: G.dead.cause, l: [] }; }
  // o verso da lápide da primeira vida
  const l = (m.cemetery || []).find(z => z.name === B.name(G.me) && z.died === par.o.y && z.age === par.o.a);
  if (l) l.zs = (Array.isArray(l.zs) ? l.zs : []).filter(z => z.n !== par.n).concat([{ n: par.n, q: par.q, a: G.me.age, y: G.year, c: G.dead.cause, l: (par.r.l || []).slice(0, 3) }]).slice(-3);
  B.saveMeta(); B.save(); B.sfx('death');
};
{ // estrelas dos outros começos não se ganham duas vezes
  const QL = B.sys.modos; if (QL && QL.confere) { const c0 = QL.confere; QL.confere = function (G = B.G) { return ZS.par(G) ? 0 : c0.apply(this, arguments); }; }
  // a família continua por aqui: o cartão certo vai com ela, e a outra vida sai do aparelho (o newLife limpa as chaves)
  const h0 = B.continueAs; B.continueAs = function () { const p = ZS.par(); if (p && B.meta) { if (p.pc) B.meta.pc = p.pc; else delete B.meta.pc; } return h0.apply(this, arguments); };
}
})();
