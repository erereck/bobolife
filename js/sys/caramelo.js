/* BoboLife — Vida de caramelo: um jogo dentro do jogo. Você vive a vida de um vira-lata, uma estação por vez.

   Motor, telas e encontros com as vidas humanas. Textos em caramelo_textos.js, cenas em caramelo_cenas.js, desenhos em caramelo_arte.js.
   Ordem de carga: caramelo.js → caramelo_arte.js → caramelo_textos.js → caramelo_cenas.js, antes de music.js.

   Estado: B.meta.vb = { cur: vida em andamento | null, l: [livros das vidas passadas], n: quantas já foram, vi: [linhas vistas nas últimas vidas] }
   Nada aqui toca em B.G nem no save da vida humana. Por isso o modo NÃO usa B.saveMeta/B.save/B.log/UI.act: com B.G vazio, a nuvem
   entende "não há vida em andamento" e apaga a cópia da vida humana. VB.salva grava só a parte do meta. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const VB = B.sys.caramelo = { L: {}, E: [] };
const UI = () => B.ui;
const HAS = () => typeof document !== 'undefined' && !!document.head && typeof document.createElement === 'function';
const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const ch = p => Math.random() < p;
const um = a => a[Math.floor(Math.random() * a.length)];
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const mistura = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pesa = (a, w) => { let t = 0; for (const x of a) t += w(x); let r = Math.random() * t; for (const x of a) { r -= w(x); if (r <= 0) return x; } return a[a.length - 1]; };
const esc = s => B.esc(s);

const META = 'bobolife.meta.v1';
VB.st = () => (B.meta && B.meta.vb) || null;
VB.cur = () => { const s = VB.st(); return s && s.cur ? s.cur : null; };
VB.livros = () => { const s = VB.st(); return (s && s.l) || []; };
let nuvemT = 0;
const nuvem = () => { try { const C = B.cloud; if (C && C.ready && C.db) C.db.doc(C.base + 'bobometa').set({ t: Date.now(), m: JSON.stringify(B.meta) }).catch(() => {}); } catch (e) { } };
VB.salva = ja => {
  B.store.set(META, B.meta);
  if (!B.cloud || !B.cloud.ready) return;
  clearTimeout(nuvemT); if (ja) nuvem(); else nuvemT = setTimeout(nuvem, 8000);
};
const casa0 = () => { if (!B.meta.vb) B.meta.vb = { cur: null, l: [], n: 0, vi: [] }; return B.meta.vb; };

// ======================================================================
// CAMINHOS E ESTAÇÕES
// ======================================================================
VB.PATHS = {
  rua: { n: 'Rua', ic: '🏘️', b: 'B', ba: 34, f: 0.8, s: 'cachorro do bairro|cadela do bairro' },
  familia: { n: 'Casa', ic: '🏠', b: 'B', ba: 74, f: 0.3, s: 'mora com a família' },
  posto: { n: 'Posto', ic: '⛽', b: 'B', ba: 62, f: 0.6, s: 'segurança do posto' },
  facul: { n: 'Faculdade', ic: '🎓', b: 'B', ba: 64, f: 0.7, s: 'faz faculdade' },
  estadio: { n: 'Estádio', ic: '🏟️', b: 'B', ba: 60, f: 0.8, s: 'mora no estádio' },
  bombeiro: { n: 'Quartel', ic: '🚒', b: 'B', ba: 66, f: 0.7, s: 'mora com os bombeiros' },
  praia: { n: 'Praia', ic: '🏖️', b: 'P', ba: 58, f: 0.6, s: 'fiscal da praia' },
  caminhao: { n: 'Estrada', ic: '🚛', b: 'x', ba: 64, f: 0.25, s: 'copiloto|copilota' }
};
const EST = [['Verão', '☀️'], ['Outono', '🍂'], ['Inverno', '🧣'], ['Primavera', '🌼']];
VB.est = c => (c.s0 + c.s) % 4;
VB.ano = c => c.y0 + Math.floor((c.s0 + c.s) / 4);
VB.idade = c => c.s / 4;
VB.anos = s => { const a = Math.floor(s / 4); return s === 0 ? 'recém-nascid{o}' : s < 4 ? `${s * 3} meses` : (a === 1 ? '1 ano' : a + ' anos') + (s % 4 >= 2 ? ' e meio' : ''); };
const cabe = (at, p) => {
  if (!at) return p !== 'caminhao';
  if (at === '*') return true;
  if (at[0] === '!') return at.slice(1) !== p;
  return at.split(' ').some(x => x === p || (x === 'B' && VB.PATHS[p].b === 'B'));
};
const kaDe = c => c.k.a0 + c.s / 4;
VB.dono = c => c.ds[c.p];
VB.laco = c => (VB.dono(c) || {}).b || 0;
VB.nomeP = c => c.nm.length ? c.nm[c.pn || 0] : '';

// ======================================================================
// TEXTO: nomes com artigo, gênero e a fala de gente pela metade
// ======================================================================
const ref = (l, c) => l === 'K' ? c.k : l === 'D' ? VB.dono(c) : l === 'F' ? c.ds.familia : l === 'V' ? c.vz : l === 'G' ? c.ga : l === 'A' ? c.am : l === 'L' ? c.po : l === 'Q' ? c._q : l === 'N' ? { n: VB.nomeP(c) || (c.sx === 'f' ? 'caramela' : 'caramelo'), g: c.sx } : null;
const PREP = {
  o: (n, f) => (f ? 'a ' : 'o ') + n, O: (n, f) => (f ? 'A ' : 'O ') + n, do: (n, f) => (f ? 'da ' : 'do ') + n, no: (n, f) => (f ? 'na ' : 'no ') + n, pro: (n, f) => 'para ' + (f ? 'a ' : 'o ') + n,
  ao: (n, f) => (f ? 'à ' : 'ao ') + n, pelo: (n, f) => (f ? 'pela ' : 'pelo ') + n, com: (n, f) => 'com ' + (f ? 'a ' : 'o ') + n,
  ele: (n, f) => f ? 'ela' : 'ele', Ele: (n, f) => f ? 'Ela' : 'Ele', dele: (n, f) => f ? 'dela' : 'dele', nele: (n, f) => f ? 'nela' : 'nele', lele: (n, f) => f ? 'la' : 'lo'
};
const maiusc = s => s.charAt(0).toUpperCase() + s.slice(1);
const inv = c => VB.INV[c.p === 'familia' || c.p === 'rua' ? (c.fl.cartf ? 'moca' : 'rua') : c.p];
const invK = c => c.p === 'familia' || c.p === 'rua' ? (c.fl.cartf ? 'moca' : 'rua') : c.p;
VB.placar = c => c.pl[invK(c)] || 0;
const milhar = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const G1 = (s, c) => s.replace(/\{O\}/g, c.sx === 'f' ? 'A' : 'O').replace(/\{o\}/g, c.sx === 'f' ? 'a' : 'o');
VB.rotulo = (id, c) => G1(VB.PAL[id][0], c);

// «fala»: só aparecem as palavras que ele já conhece; o resto vira blá
const ouve = (s, c) => {
  const nome = VB.nomeP(c), sabe = Object.keys(VB.PAL).map(id => [VB.rotulo(id, c), c.wd.includes(id)]).sort((a, b) => b[0].length - a[0].length);
  const guarda = []; let t = s;
  const poe = x => { guarda.push(x); return '\u0001' + String.fromCharCode(0xE000 + guarda.length - 1) + '\u0001'; };
  t = t.replace(/!([A-ZÀ-Ú]+)/g, (m, w) => poe(w));
  if (nome) t = t.split(nome).join(poe(nome));
  for (const [p, ok] of sabe) if (t.includes(p)) t = t.split(p).join(ok ? poe(p) : 'blá');
  t = t.split(/(\u0001.\u0001)/).map(x => x[0] === '\u0001' ? x : x.replace(/[A-Za-zÀ-ÿ0-9-]+/g, 'blá').replace(/,/g, '')).join(' ');
  t = t.replace(/\s+/g, ' ').replace(/(blá)([ ]blá){3,}/g, 'blá blá blá').replace(/\s+([.!?])/g, '$1').trim();
  t = t.replace(/\u0001(.)\u0001/g, (m, x) => guarda[x.charCodeAt(0) - 0xE000]);
  return '“' + t.replace(/\s+([.!?,])/g, '$1') + '”';
};
VB.tx = (s, c, x) => {
  if (typeof s === 'function') s = s(c);
  s = String(s).replace(/\{([^{}]+)\}/g, (m, k) => {
    if (x && x[k] !== undefined) return x[k];
    if (k === 'o') return c.sx === 'f' ? 'a' : 'o';
    if (k === 'O') return c.sx === 'f' ? 'A' : 'O';
    if (k.includes('|') && k[1] !== ':') { const [a, b] = k.split('|'); return c.sx === 'f' ? b : a; }
    if (k === 'N') return VB.nomeP(c) || (c.sx === 'f' ? 'caramela' : 'caramelo');
    if (k === 'I' || k === 'II') { const i = inv(c); return i ? (k === 'II' ? maiusc(i.n) : i.n) : 'o invasor'; }
    if (k === 'n') return milhar(VB.placar(c));
    if (k === 'E') return c.en ? c.en.o : 'uma coisa';
    if (k === 'EE') return c.en ? c.en.l : 'num lugar';
    if (k === 'ck') return c.k.ch;
    if (k === 'cd') return (VB.dono(c) || {}).ch || 'casa';
    if (k === 'AV') return c.av || 'alguém';
    if (k[1] === ':') { const r = ref(k[0], c), [a, b] = k.slice(2).split('|'); return r && r.g === 'f' ? b : a; }
    const r = ref(k.slice(-1), c), p = k.slice(0, -1);
    if (r && !p) return r.n;
    if (r && PREP[p]) return PREP[p](r.n, r.g === 'f');
    return m;
  });
  s = s.replace(/«([^»]*)»/g, (m, t) => ouve(t, c));
  return s.replace(/(^|[.!?] )([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
};

// ======================================================================
// NASCER
// ======================================================================
const gente = (c, tab, o) => { const g = o.g || (ch(0.5) ? 'm' : 'f'), usados = c._us || []; const n = um(tab[g].filter(x => !usados.includes(x))) || um(tab[g]); usados.push(n); c._us = usados; return Object.assign({ n, g }, o, { g }); };
const vizDe = e => ({ n: String(e.name || 'Alguém').split(' ')[0].slice(0, 16), fn: String(e.name || '').slice(0, 40), g: e.g === 'f' ? 'f' : 'm', born: e.born || 2026, died: e.died || 0, mo: (e.moments || []).filter(m => m && m.year && m.t).slice(-8).map(m => [m.year, String(m.t).slice(0, 80)]), fm: Math.round(e.fame || 0), av: e.av || null, st: 0, b: 15 });
// vidas humanas em cuja rua dá para nascer: as do cemitério (25 anos ou mais) e a que está em andamento, só pelo passado dela
VB.vizinhos = () => {
  const L = (B.meta.cemetery || []).filter(e => e && e.name && e.born && e.died && e.age >= 25).slice(0, 12).map(vizDe);
  let G = null; try { G = B.G && B.G.me && !B.G.dead ? B.G : B.loadSave ? B.loadSave() : null; } catch (e) { G = null; }
  if (G && G.me && !G.dead && G.me.age >= 25 && G.country === 'BR') L.push(Object.assign(vizDe({ name: B.name ? B.name(G.me) : G.me.first, g: G.me.g, born: G.birthYear, moments: G.moments, fame: G.fame, av: G.me.av }), { hoje: G.year, cid: G.city }));
  return L;
};
// ano de nascimento do cachorro para as duas vidas se cruzarem
const anoCom = v => {
  if (v.hoje) return Math.max(v.born + 14, v.hoje - R(9, 13));
  const fimJunto = ch(0.65); // na maior parte das vezes o cachorro também vê a pessoa partir
  let best = v.died - 8, nota = -1;
  for (let y = fimJunto ? Math.max(v.born + 12, v.died - 10) : v.born + 12; y <= v.died - (fimJunto ? 4 : 11); y++) { const n = v.mo.filter(m => m[0] > y + 1 && m[0] < y + 12).length + Math.random() * 0.5; if (n > nota) { nota = n; best = y; } }
  return best;
};
VB.sorteia = o => { // aparência e começo; o jogador pode sortear de novo antes de nascer
  o = o || {}; const avo = VB.livros().find(x => x.fi);
  return { sx: o.sx || (ch(0.5) ? 'm' : 'f'), lk: { t: R(0, (VB.TONS || 4) - 1), e: 1, m: ch(0.4) ? 0 : R(1, 3) }, co: pesa(VB.COMECO, x => x.id === 'neto' ? (avo ? 4 : 0) : x.w).id };
};
VB.nasce = o => {
  o = o || {}; const M = casa0(), d = o.d || VB.sorteia(o), co = VB.COMECO.find(x => x.id === d.co) || VB.COMECO[0], sx = d.sx;
  const v = o.vz ? JSON.parse(JSON.stringify(o.vz)) : null;
  const c = { v: 1, vt: M.n || 0, sx, nm: [], pn: 0, cid: (v && v.cid) || um((B.COUNTRIES && B.COUNTRIES.BR.cities) || ['São Paulo']), y0: v ? anoCom(v) : 2026 + R(0, 34), s0: R(0, 3), s: 0, vd: R(36, 51), p: co.p, ps: [co.p], ch: { [co.p]: 0 }, ba: 60, co: 55, fa: 3, lk: Object.assign({}, d.lk), ds: {}, wd: [], en: null, pl: {}, fl: {}, u: [], ag: [], lg: [], mk: [], sg: 0, lw: 0, ac: 0, pd: {} };
  c.k = Object.assign(gente(c, { m: B.firstName ? Array.from({ length: 6 }, () => B.firstName('m', 'BR')) : ['Caio'], f: B.firstName ? Array.from({ length: 6 }, () => B.firstName('f', 'BR')) : ['Ana'] }, {}), { a0: R(16, 24) / 4, b: 0, st: 0, ch: um(VB.CH_K), av: B.avGen ? B.avGen({ glasses: false }) : null });
  c.ga = gente(c, VB.GATOS, { st: 0, b: 0 });
  c.am = gente(c, VB.AMORES, { g: ch(0.87) ? (sx === 'f' ? 'm' : 'f') : sx, st: 0, b: 0 });
  c.po = gente(c, VB.POODLES, { st: 0, b: 0 });
  c.vz = v;
  enredo(c);
  delete c._us;
  if (co.fl) c.fl[co.fl] = 1;
  const avo = co.id === 'neto' && VB.livros().find(x => x.fi); if (avo) c.av = avo.n;
  novoDono(c);
  c.lg = [{ s: 0, i: co.t.map(t => ({ t: VB.tx(t, c) })) }];
  marco(c, co.m[0], VB.tx(co.m[1], c));
  M.cur = c;
  return c;
};
// as histórias compridas desta vida: a criança sempre; das outras (gato, amor, carteiro), uma ou duas. O resto aparece se calhar.
const enredo = c => {
  const H = mistura(['g1', 'a1', 'c1']).slice(0, c.vz ? 1 : 2), v = mistura(['vacina', 'cone']), D = mistura([v[0], um([v[1], 'banho1', 'enterro', 'banho1'])]);
  c.ag.push([R(3, 7), 'k1']);
  H.forEach((id, i) => c.ag.push([R(3, 8) + i * 4, id])); c.hi = H;
  D.forEach((id, i) => c.ag.push([R(2, 5) + i * 5, id]));
  if (c.vz) c.ag.push([R(5, 9), 'v1']);
  c.ag.push([R(6, 13), 'porta'], [R(20, 28), 'porta']);
};
// cada passo de uma história marca o seguinte
const SEGUE = {
  K1: c => { const em = k => Math.max(c.s + 3, Math.round((k - c.k.a0) * 4)), a = kaDe(c); c.ag.push([em(a < 6 && ch(0.45) ? 6.1 : 7.2 + Math.random() * 2), a < 6 && ch(0.45) ? 'k2' : um(['k3', 'k4', 'k5'])], [em(13.2 + Math.random() * 2), um(['k6', 'k6', 'k7'])], [em(17 + Math.random()), 'k8']); },
  G1: c => { if (c.hi.includes('g1')) c.ag.push([c.s + R(5, 12), 'g2']); }, G2: c => c.ag.push([c.s + R(8, 18), 'g3']),
  A2: c => c.ag.push([c.s + R(3, 7), 'a3']), A3: c => c.ag.push([c.s + R(5, 11), 'a4']),
  V1: c => c.ag.push([c.s + R(6, 14), 'v2'])
};
const novoDono = c => { // quem cuida dele em cada caminho
  if (c.ds[c.p]) return false;
  const us = Object.values(c.ds).map(x => x.n), g = ch(0.5) ? 'm' : 'f';
  c.ds[c.p] = { n: um(VB.GENTE[g].filter(x => !us.includes(x))), g, b: 30, ch: um(VB.CH_D[c.p]), av: B.avGen ? B.avGen() : null };
  return true;
};
const marco = (c, i, t) => { c.mk.push([Math.floor(c.s / 4), i, t]); if (c.mk.length > 22) c.mk.splice(1, 1); };
VB.nome = (c, n) => { n = String(n || '').replace(/[<>{}«»|]/g, '').trim().slice(0, 18); if (n && !c.nm.includes(n)) c.nm.push(n); return n; };
const anota = (c, it) => { let b = c.lg[c.lg.length - 1]; if (!b || b.s !== c.s) { b = { s: c.s, i: [] }; c.lg.push(b); if (c.lg.length > 8) c.lg.shift(); } b.i.push(it); return it; };

// ======================================================================
// EFEITOS
// ======================================================================
const LACO = { k: c => c.k, d: c => VB.dono(c), g: c => c.ga, a: c => c.am, p: c => c.po, v: c => c.vz };
const PASSO = { K: 'k', G: 'ga', A: 'am', P: 'po', V: 'vz' };
const aprende = (c, id) => { if (VB.PAL[id] && !c.wd.includes(id)) { c.wd.push(id); return true; } return false; };
const fama = (c, n) => { c.fa = lim(c.fa + (n > 0 ? n * (1.15 - c.fa / 150) : n)); };
// devolve { w: [palavras novas], ir: caminho novo }
VB.efeito = (c, ef) => {
  const r = { w: [], ir: null, d: {} };
  for (const t of String(ef || '').split(/\s+/)) {
    if (!t) continue;
    let m;
    if ((m = /^([bcfl])(-?\d+)$/.exec(t))) {
      const n = +m[2];
      if (m[1] === 'l') { c.vd += n; continue; }
      const a = m[1] === 'b' ? 'ba' : m[1] === 'c' ? 'co' : 'fa', v0 = c[a];
      if (a === 'fa') fama(c, n); else c[a] = lim(c[a] + n);
      r.d[a] = Math.round(c[a]) - Math.round(v0);
    } else if ((m = /^([kdgapv])(-?\d+)$/.exec(t))) { const x = LACO[m[1]](c); if (x) x.b = lim((x.b || 0) + +m[2]); }
    else if ((m = /^([KGAPV])(\d)$/.exec(t))) { const x = c[PASSO[m[1]]]; if (x) x.st = +m[2]; if (SEGUE[t]) SEGUE[t](c); }
    else if ((m = /^E(\d)$/.exec(t))) c.est = +m[1];
    else if (t.startsWith('w:')) { if (aprende(c, t.slice(2))) r.w.push(t.slice(2)); }
    else if (t[0] === '>') r.ir = t.slice(1);
    else if (t[0] === '+') c.fl[t.slice(1)] = 1;
    else if (t[0] === '#') { const k = invK(c); c.pl[k] = (c.pl[k] || 0) + +t.slice(1); }
    else if (t[0] === '@') { const [id, n] = t.slice(1).split(':'); c.ag.push([c.s + +n, id]); }
    else if (t[0] === '!') enfeita(c, t.slice(1));
  }
  return r;
};
const enfeita = (c, a) => {
  const L = c.lk;
  if (/^e\d$/.test(a)) L.e = +a[1];
  else if (a === 'cic') L.cic = 1;
  else if (a === 'cone') c.cone = c.s + 1;
  else {
    L.tem = L.tem || []; if (!L.tem.includes(a)) L.tem.push(a);
    if (a === 'crac') L.crac = 1;
    if (a === 'lenco' && L.lc == null) L.lc = R(0, 4);
    if (VB.ACES[a][2] === 'h') L.h = a; else L.n = a;
  }
};
// o que ele junta pela vida: [nome, ícone, lugar]
VB.ACES = { lenco: ['Lenço xadrez', '🧣', 'n'], crac: ['Crachá', '🪪', 'n'], med: ['Medalha', '🏅', 'n'], cach: ['Cachecol do time', '🧶', 'n'], bone: ['Boné do posto', '🧢', 'h'], capa: ['Capacete', '⛑️', 'h'], ocul: ['Óculos escuros', '🕶️', 'h'], chap: ['Chapéu de formatura', '🎓', 'h'] };
VB.muda = (c, p) => { // muda de vida; devolve a linha de chegada
  const antes = c.p, de = c.s - (c.ch[antes] || 0), volta = c.ps.includes(p);
  c.p = p; c.ch[p] = c.s; if (!volta) c.ps.push(p);
  novoDono(c);
  if (p === 'familia') { c.fl.achado = 1; if (c.lk.col == null) c.lk.col = R(0, 4); }
  if (p === 'estadio') enfeita(c, 'cach');
  anota(c, { t: VB.tx(volta ? VB.CHEGA[p][1 + (c.nv = (c.nv | 0) + 1) % (VB.CHEGA[p].length - 1)] : VB.CHEGA[p][0], c), k: 'lugar' });
  if (antes === 'caminhao' && de >= 3 && c.k.st >= 1 && c.k.st !== 5 && !c.fl.cre) { c.fl.cre = 1; anota(c, { t: VB.tx(VB.CRESCEU, c) }); }
  if (!volta) marco(c, VB.PATHS[p].ic, { rua: 'Fui morar na rua inteira', familia: 'Ganhei uma casa com pote', posto: 'Assumi um posto de gasolina', facul: 'Entrei na faculdade', estadio: 'Fui morar num estádio', bombeiro: 'Entrei para os bombeiros', praia: 'Mudei para a praia', caminhao: 'Peguei a estrada' }[p]);
};

// ======================================================================
// CENAS
// ======================================================================
const VC = {}; // id → cena
VB.cena = id => { if (!VC._ok) { for (const e of VB.E) VC[e.id] = e; VC._ok = 1; } return VC[id]; };
const vale = (e, c, livre) => {
  if (c.u.includes(e.id)) return false;
  if (!cabe(e.at, c.p)) return false;
  const a = VB.idade(c);
  if (!livre) { if (e.a && (a < e.a[0] || a > e.a[1])) return false; if (e.sea && !e.sea.includes(VB.est(c))) return false; }
  if (e.ka) { const k = kaDe(c); if (k < e.ka[0] || k >= e.ka[1] + 1) return false; }
  try { return !e.se || !!e.se(c); } catch (er) { return false; }
};
const PORTAS = ['pfacul', 'pestadio', 'pbombeiro', 'pposto', 'ppraia', 'caronap', 'adocao', 'portao', 'mar1', 'volta'];
const sorteiaCena = c => {
  // agendadas
  for (let i = 0; i < c.ag.length; i++) {
    const [s, id] = c.ag[i]; if (s > c.s) continue;
    if (id === 'porta') { // um cheiro que leva a outro lugar
      const L = PORTAS.map(VB.cena).filter(e => e && vale(e, c, true) && VB.idade(c) < 12); if (!L.length) { c.ag.splice(i--, 1); continue; }
      if (c.sg < 2) continue; c.ag.splice(i, 1); return um(L);
    }
    if (id === 'tesouro') { c.fl.vertes = 1; c.ag.splice(i--, 1); continue; }
    const e = VB.cena(id);
    if (!e || c.u.includes(id) || c.s - s > 26) { c.ag.splice(i--, 1); continue; }
    if ((c.sg >= 2 || c.s - s > 3) && vale(e, c, true)) { c.ag.splice(i, 1); return e; }
  }
  const ob = VB.E.filter(e => { try { return e.must && e.must(c) && vale(e, c, true); } catch (er) { return false; } });
  if (ob.length) return ob[0];
  const rap = B.meta.settings && B.meta.settings.fast ? 0.6 : 1;
  if (!ch(Math.min(1, [0, 0.02, 0.12, 0.31, 0.55, 0.85][Math.min(5, c.sg)]) * rap)) return null;
  const vi = new Set((VB.st() || {}).vi || []);
  const L = VB.E.filter(e => !e.fi && !e.must && vale(e, c));
  if (!L.length) return null;
  const proprio = e => e.at && e.at !== '*' && e.at[0] !== '!' && !e.at.includes('B') ? (c.p === 'rua' || c.p === 'familia' ? 1.7 : 4) : 1;
  return pesa(L, e => (e.w || 3) * (vi.has(e.id) ? 0.22 : 1) * proprio(e));
};
VB.opcoes = (e, c) => {
  const L = (typeof e.c === 'function' ? e.c(c) : e.c).map(o => {
    const u = o[o.length - 1], x = u && typeof u === 'object' && !Array.isArray(u) ? u : {};
    return { t: o[0], r: Array.isArray(o[1]) ? o[1] : [[1, o[1], o[2], typeof o[3] === 'string' ? o[3] : null]], se: x.se, fx: x.fx, ask: x.ask };
  });
  return L.filter(o => { try { return !o.se || o.se(c); } catch (er) { return false; } });
};
// aplica a escolha; devolve a linha do diário
// a cada vida nova, as cenas mais comuns mudam de versão
const gira = (L, base, c) => { const i = (c.vt | 0) % (L.length + 1); return i ? L[i - 1] : base; };
VB.txt = (e, c) => { const a = VB.X2 && VB.X2[e.id]; return a ? gira(a.x, e.x, c) : e.x; };
VB.escolhe = (c, e, o, dado) => {
  let [, ef, res, mk] = pesa(o.r, x => x[0]);
  const o2 = VB.X2 && VB.X2[e.id] && VB.X2[e.id].r; if (o2 && o2[o.t]) res = gira(o2[o.t], res, c);
  if (!c.u.includes(e.id)) c.u.push(e.id);
  if (o.fx) o.fx(c, dado);
  const r = VB.efeito(c, ef);
  const it = { h: VB.tx(e.t, c), t: VB.tx(res, c), i: e.i }; if (r.w.length) it.w = r.w;
  anota(c, it);
  if (mk) { const q = mk.indexOf('|'); marco(c, mk.slice(0, q), VB.tx(mk.slice(q + 1), c)); }
  if (r.ir && r.ir !== c.p) VB.muda(c, r.ir);
  delete c.pe; c.sg = 0;
  return { it, d: r.d };
};

// escolhas montadas na hora
VB.opcNome = c => {
  const L = mistura(VB.NOME1[c.sx]).slice(0, 3);
  const T = (c.vt | 0) % 2 ? ['Olhei nessa. Bateram palma. Se eu soubesse que era só isso, tinha olhado antes.', '{N}. Repetiram vinte vezes, para ver se era mesmo. Nas vinte era.', 'Fiquei com {N}. Combina com o barulho que eu faço quando sento.'] : ['Olhei. Acertaram, e fizeram uma festa como se {N} fosse difícil de adivinhar.', 'Quando disseram {N}, a minha orelha foi sozinha. Então é esse.', 'Escolhi {N}, porque quem falou estava com um biscoito na outra mão.'];
  return L.map((n, i) => [`Olhar em “${n}”`, 'c8 f2', T[i], `🗣️|Fiquei com o nome ${n}`, { fx: x => { VB.nome(x, n); } }])
    .concat([['Esperar um nome melhor', 'c8 f2', 'Não olhei em nenhum. Aí uma pessoa que estava quieta disse {N}. Olhei. Todos concordaram que já era óbvio.', '🗣️|Só atendi quando acertaram o nome', { ask: L[0], fx: (x, d) => { VB.nome(x, d || um(VB.NOME1[x.sx])) || VB.nome(x, um(VB.NOME1[x.sx])); } }]]);
};
VB.opcEnterro = c => mistura(VB.ENT).slice(0, 3).map(([o, l, t]) => [maiusc(o), 'c6 @tesouro:7', t, '🕳️|Enterrei ' + o, { fx: x => { x.en = { o, l }; } }]);
VB.opcAmor = c => {
  const po = !c.fl.cast && c.am.g !== c.sx;
  if (po) return [
    ['Encostar {noA}', 'c15 a14 A4 +prole', 'Dois meses depois tinha seis cachorros do tamanho de um pão atrás do portão verde. Cinco com a minha orelha. Cada um foi para uma casa, com vacina, laço e fila de gente querendo. Fui a todas, para conferir.', '🍼|Seis filhotes, cinco com a minha orelha. Todos com casa'],
    ['Entrar no carro com {eleA}', 'c9 a12 A4 l4 +cast !cone', 'Fomos os dois à casa do jaleco e voltamos com dois abajures. Por dez dias, para dar um beijo, a gente tinha que mirar.', '📢|Dois abajures apaixonados'],
    ['Deitar no meio da conversa', 'c10 a10 A4', 'Deitei no meio deles. {OA} deitou do lado. Perderam o fio do assunto e abriram um café. Ficou resolvido que domingo é nosso.', '💚|Os domingos são {doA}']
  ];
  return [
    ['Esperar acabarem', 'c12 a13 A4', 'Contaram nos dedos e deu domingo. Todo domingo o portão verde abre e a gente fica com a rua. Achei que era pouco, até ver quantos domingos tem.', '💚|Os domingos são {doA}'],
    ['Deitar no meio da conversa', 'c11 a11 A4', 'Deitei no meio deles. {OA} deitou do lado. Uma das pessoas disse uma coisa bonita e a outra foi buscar café. Desde então as casas se visitam. Fomos nós que apresentamos.', '💚|Por nossa causa, duas casas viraram amigas'],
    ['Sair andando com {oA}', 'c12 a12 f3 A4', 'Enquanto decidiam, fomos. Demos a volta no quarteirão e voltamos antes de acabarem. Tinham decidido que podia.', '💚|{OA} e eu demos a volta no quarteirão']
  ];
};
VB.opcChamados = c => mistura(c.nm.map((n, i) => i)).slice(0, 3).map((i, j) => {
  const n = c.nm[i];
  return [`Ir em “${n}”`, 'c7 f4 +cham', ['Fui em {N}. Os outros dois entenderam e guardaram os seus para quando eu passar lá.', 'Atendi {N}. Não foi pelo nome. Foi pela mão, que estava fechada em volta de alguma coisa.', 'Quando vi, eu já estava indo. Então por dentro eu sou {N}. Bom saber.'][j], '📛|Por dentro eu sou ' + n, { fx: x => { x.pn = i; } }];
});

// ======================================================================
// VOCÊ, NA MESMA RUA
// ======================================================================
VB.vizAqui = c => { const v = c.vz, y = VB.ano(c); return !!v && y >= v.born + 4 && (!v.died || y < v.died) && (!v.hoje || y <= v.hoje); };
VB.vizIdade = c => VB.ano(c) - c.vz.born;
VB.vizMorreu = c => !!(c.vz && c.vz.died && VB.ano(c) >= c.vz.died);
const vizLinha = c => {
  const v = c.vz; if (!v || v.st < 1 || v.st >= 9 || !VB.vizAqui(c) || VB.PATHS[c.p].b === 'x') return null;
  const y = VB.ano(c), m = v.mo.find(x => x[0] === y); if (!m) return null;
  v.mo = v.mo.filter(x => x !== m);
  const [, T] = VB.VIZ.find(x => x[0].test(m[1]));
  const L = T.filter(t => !c.u.includes('z' + t.slice(5, 22))); if (!L.length) return null;
  const t = um(L); c.u.push('z' + t.slice(5, 22)); v.vu = (v.vu || 0) + 1;
  return { t: VB.tx(t, c), k: 'viz', l: `${m[0]} · ${v.n}: ${m[1]}` };
};

// ======================================================================
// LINHAS
// ======================================================================
const norm = x => typeof x === 'string' ? { t: x } : Array.isArray(x) ? Object.assign({ t: x[0] }, x[1]) : x;
const linhaDe = (c, k, sempre) => {
  const P = VB.L[k]; if (!P) return null;
  const vi = new Set((VB.st() || {}).vi || []), ka = kaDe(c), L = [];
  P.forEach((x, i) => {
    const l = norm(x), id = l.id || k + i;
    if (c.u.includes(id) && !sempre) return;
    if (l.dep && !c.u.includes(l.dep)) return;
    if (l.at && !cabe(l.at, c.p)) return;
    if (l.ka && (ka < l.ka[0] || ka >= l.ka[1] + 1)) return;
    try { if (l.se && !l.se(c)) return; } catch (e) { return; }
    L.push({ id, t: l.t, w: (vi.has(id) ? 0.2 : 1) * (l.dep ? 6 : 1) });
  });
  if (!L.length) return null;
  let e; const nova = L.filter(x => !c.u.includes(x.id));
  if (nova.length) e = pesa(nova, x => x.w);
  else { L.sort((a, b) => c.u.indexOf(a.id) - c.u.indexOf(b.id)); e = um(L.slice(0, Math.max(1, Math.ceil(L.length / 3)))); } // já leu tudo: volta a que faz mais tempo
  c.u = c.u.filter(x => x !== e.id); c.u.push(e.id);
  return { t: VB.tx(e.t, c) };
};
const NOMELUGAR = c => VB.NOMES.filter(n => !c.nm.includes(n[c.sx === 'f' ? 1 : 0]));
const PDEP = { DESCE: 'SOFA', SEGUNDA: 'DOMINGO', FICA: 'MALA', CHUVA: 'ASPIRADOR', RUA: 'NAO', PASSEAR: 'RUA', ACABOU: 'PEDACINHO', OBRIGADO: 'FEIO' };
const PSO = { SAUDADE: c => c.k.st >= 5, MALA: c => c.k.st >= 5, FOGOS: c => c.s > 5, VACINA: c => c.fl.vac, BANHO: c => 0, CARNAVAL: c => c.s > 4, VISITA: c => c.p === 'familia', FERIAS: c => c.s > 6 };
const palavraNova = c => {
  const L = Object.keys(VB.PAL).filter(id => { const p = VB.PAL[id]; return !c.wd.includes(id) && (!p[2] || p[2] === c.p) && VB.idade(c) >= (p[3] || 0) && (!PDEP[id] || c.wd.includes(PDEP[id])) && (!PSO[id] || PSO[id](c)); });
  if (!L.length) return null;
  const id = c.wd.length ? pesa(L, x => VB.PAL[x][2] ? 2.5 : 1) : 'NAO'; c.wd.push(id); c.lw = c.s;
  return { t: VB.tx(um(VB.APRENDEU), c, { p: '\u0002', d: G1(VB.PAL[id][1], c) }).replace('\u0002', VB.rotulo(id, c)), k: 'pal' };
};
const linha = c => {
  const a = VB.idade(c), P = VB.PATHS[c.p], B1 = P.b === 'B', est = ['verao', 'outono', 'inverno', 'primavera'][VB.est(c)];
  const seg = VB.SEM.findIndex((x, i) => c.s >= x[0] && !c.u.includes('sem' + i) && (i < 4 || c.u.includes('sem3')) && c.s - x[0] < 12);
  if (seg >= 0) { c.u.push('sem' + seg); return { t: VB.SEM[seg][1] }; }
  if (c.fl.vertes) { delete c.fl.vertes; if (c.en && !c.en.fora && P.b !== 'x') return { t: VB.tx(VB.TESOURO, c) }; }
  if (c.wd.length < 24 && c.s - c.lw >= 3 && ch(0.5)) { const w = palavraNova(c); if (w) return w; }
  if (B1 && c.nm.length && c.s > 5 && c.nm.length < 2 + c.fa / 9 && ch(0.34)) {
    const L = NOMELUGAR(c); if (L.length) { const vi = new Set((VB.st() || {}).vi || []), n = pesa(L, x => vi.has('n' + x[0]) ? 0.25 : 1), nm = n[c.sx === 'f' ? 1 : 0]; c.u.push('n' + n[0]); VB.nome(c, nm); return { t: VB.tx(n[2], c, { N1: nm }), k: 'nome' }; }
  }
  const op = [['geral', a < 1 ? 1 : 2.6], [est, 2.2], [c.p, 3.4]];
  if (a < 1) op.push(['filhote', 9]);
  if (B1) op.push(['bairro', a < 1 ? 0.6 : 1.8], ['poste', a < 1 ? 0 : 1.5]);
  if (a >= 9) op.push(['velho', 5]);
  if (P.b !== 'x') {
    if (c.k.st >= 1 && c.k.st !== 5) op.push(['kid', 2.6]);
    op.push(['gato', c.ga.st ? 1.4 : 0], ['pomba', a > 1 ? 0.8 : 0], ['poodle', a > 1 ? 0.8 : 0], ['amor', c.am.st ? 1.2 : 0]);
  }
  if (inv(c) && a > 0.7 && (invK(c) !== 'rua' || c.fl.cart)) op.push(['_inv', 1.7]);
  while (op.length) {
    const x = pesa(op, z => z[1]); if (x[1] <= 0) { op.splice(op.indexOf(x), 1); continue; }
    if (x[0] === '_inv') { const I = inv(c), kk = invK(c), L = I.l.map((t, i) => [t, 'i' + kk + i]).filter(z => !c.u.includes(z[1])); if (L.length && VB.placar(c) > 20) { const [t, id] = um(L); c.u.push(id); return { t: VB.tx(t, c), k: 'inv' }; } }
    else { const l = linhaDe(c, x[0]); if (l) return l; }
    op.splice(op.indexOf(x), 1);
  }
  return linhaDe(c, 'geral', true);
};

// ======================================================================
// +1 ESTAÇÃO
// ======================================================================
VB.passa = c => {
  c.s++; c.ac = 0; c.sg++;
  if (c.cone && c.s > c.cone) delete c.cone;
  const P = VB.PATHS[c.p], D = VB.dono(c);
  c.ba = lim(c.ba + (P.ba + (c.p === 'rua' ? c.fa * 0.26 : 0) - c.ba) * 0.26 + R(-9, 7) - (VB.est(c) === 2 && c.p === 'rua' ? 4 : 0));
  const am = (D.b + (c.k.st >= 1 ? c.k.b : 30) + (c.ga.b + c.am.b) / 2) / 3;
  c.co = lim(c.co + (30 + am * 0.5 - c.co) * 0.15 + R(-6, 4));
  c.fa = lim(c.fa + P.f - c.fa * 0.012);
  D.b = lim(D.b + 1.5);
  if (c.k.st >= 1 && c.k.st !== 5 && P.b !== 'x') c.k.b = lim(c.k.b + 1);
  if (c.co > 62 && c.ba > 34 && c.ba < 88 && c.s % 5 === 0) c.vd++; // vida boa estica um pouco
  const I = inv(c); if (I && c.s > 2 && (invK(c) !== 'rua' || c.fl.cart)) c.pl[invK(c)] = VB.placar(c) + R(I.q[0], I.q[1]);
  const v = vizLinha(c); if (v) anota(c, v);
  const e = VB.falta(c) <= 0 ? null : sorteiaCena(c);
  const n = v ? 1 : e ? (ch(0.16) ? 1 : 0) : ch(0.08) && !(B.meta.settings && B.meta.settings.fast) ? 2 : 1;
  if (VB.falta(c) === 1 && !c.fl.quase) { c.fl.quase = 1; anota(c, { t: VB.QUASE }); }
  else for (let i = v ? 1 : 0; i < n; i++) { const l = linha(c); if (l) anota(c, l); }
  if (!e && (!c.lg.length || c.lg[c.lg.length - 1].s !== c.s)) anota(c, linhaDe(c, 'geral', true));
  if (e) c.pe = e.id;
  return e;
};
VB.falta = c => lim(c.vd, 40, 68) - c.s;
VB.acabou = c => VB.falta(c) <= 0 && !c.pe;

// ======================================================================
// FARO
// ======================================================================
VB.MAXAC = 2;
const usa = c => { c.ac = (c.ac || 0) + 1; };
VB.pede = (c, alvo, jeito) => { // cada pessoa cai com um jeito; descobrir qual é a graça
  const [n, g] = VB.ALVOS[c.p][alvo], ch0 = c.p + alvo, J = VB.JEITOS[jeito];
  let h = 7; for (const x of c.cid + n + c.y0 + c.k.n) h = (h * 31 + x.charCodeAt(0)) >>> 0;
  const certo = h % VB.JEITOS.length, ok = certo === jeito;
  usa(c); c._q = { n, g };
  const key = 'j' + J[0] + (ok ? 1 : 0), T = J[ok ? 3 : 4], L = T.map((t, i) => [t, key + i]).filter(x => !c.u.includes(x[1]));
  const [t, id] = L.length ? um(L) : T.map((x, i) => [x, key + i]).sort((a, b) => c.u.indexOf(a[1]) - c.u.indexOf(b[1]))[0]; c.u = c.u.filter(x => x !== id); c.u.push(id);
  const it = { t: VB.tx(t, c), i: ok ? '🍗' : '👃' };
  delete c._q;
  c.ba = lim(c.ba + (ok ? R(13, 18) : R(2, 4))); if (ok) { c.co = lim(c.co + 2); c.pd[ch0] = jeito + 1; } else { c.pd[ch0] = c.pd[ch0] > 0 ? c.pd[ch0] : (c.pd[ch0] || 0) - (1 << jeito); }
  return anota(c, it);
};
VB.jaTentou = (c, alvo, jeito) => { const v = c.pd[c.p + alvo] || 0; return v < 0 && ((-v) >> jeito & 1) === 1; };
VB.fica = (c, k) => { // k: K D G A L V
  usa(c); const x = ref(k, c); x.b = lim((x.b || 0) + R(5, 8)); c.co = lim(c.co + R(4, 7));
  return anota(c, linhaDe(c, 'com_' + k, true));
};
VB.ronda = c => { usa(c); fama(c, c.ac > 1 ? 1.5 : 3); c.ba = lim(c.ba - 3); return anota(c, linhaDe(c, 'ronda', true)); };
VB.confere = c => { usa(c); c.co = lim(c.co + 4); return anota(c, { t: VB.tx(um([VB.TESOURO, 'Fui até {E}, {EE}. Cheirei por cima. Está lá, pensando.', 'Desenterrei {E}, olhei e enterrei de novo. Era só para tomar um ar.', 'Tinha uma formiga em cima de onde eu enterrei {E}. Conversamos. Ela não viu nada.']), c) }); };
VB.podeMorar = c => c.ps.filter(p => p !== c.p).concat(c.p !== 'rua' && !c.ps.includes('rua') ? ['rua'] : []);
VB.fareja = c => { usa(c); c.mv = c.s; c.ag.unshift([c.s, 'porta']); c.sg = 3; return anota(c, { t: VB.tx(um(VB.CHEIRO), c), i: '🧭' }); };
VB.vaiMorar = (c, p) => { usa(c); c.mv = c.s; VB.muda(c, p); c.co = lim(c.co + 3); };

// ======================================================================
// O FIM
// ======================================================================
VB.lugares = c => {
  const L = [c.p, 'sol'];
  if (c.vz && c.vz.st >= 1 && VB.PATHS[c.p].b !== 'x') L.push(VB.vizMorreu(c) ? 'viz2' : 'viz1');
  if (c.am.st >= 3 && VB.PATHS[c.p].b !== 'x') L.push('portao');
  if (c.ga.st >= 2 && VB.PATHS[c.p].b !== 'x') L.push('muro');
  return L.slice(0, 4);
};
VB.fim = (c, lugar) => {
  const T = VB.FIM_T, tx = t => VB.tx(t, c), p = [tx(VB.FIM[lugar][1])], perto = c.k.st >= 1;
  if (!/^\{OD\}/.test(VB.FIM[lugar][1])) p.push(tx(T.D));
  if (perto) p.push(tx(c.k.st === 5 || c.p === 'caminhao' ? T.K5 : T.K));
  if (c.ga.st >= 2 && lugar !== 'muro' && c.p !== 'caminhao') p.push(tx(T.G));
  const k = invK(c) === 'moca' ? 'velho' : invK(c);
  if (VB.FIM_INV[k] && (k !== 'rua' || c.fl.cart) && !(lugar === 'praia' && k === 'praia')) p.push(VB.FIM_INV[k]);
  p.push(tx(T.fala.replace('{X}', perto ? '{OK}' : '{OD}')), T.ult);
  // a nota de quem ficou
  const nota = VB.NOTA0.map(tx).concat([VB.NOTA_ASP], mistura(VB.NOTA.filter(x => { try { return x[0](c); } catch (e) { return false; } })).sort((a, b) => VB.NOTA.indexOf(a) - VB.NOTA.indexOf(b)).slice(0, 4).map(x => tx(x[1](c))), [tx(VB.NOTA_FIM)]);
  const quem = perto ? c.k : VB.dono(c);
  const livro = VB.livro(c, lugar);
  return { p, nota, ass: quem.n, livro };
};
VB.livro = (c, lugar) => {
  const anos = Math.floor(c.s / 4), dic = mistura(c.wd.filter(id => !['VET', 'CARRO'].includes(id))).slice(0, 5);
  const pl = Object.entries(c.pl).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  // os marcos mais raros primeiro, em ordem de vida: o nascimento, seis do meio e o último
  const mk = c.mk.length > 9 ? [c.mk[0]].concat(mistura(c.mk.slice(1)).slice(0, 8).sort((a, b) => c.mk.indexOf(a) - c.mk.indexOf(b))) : c.mk.slice();
  const b = { n: VB.nomeP(c) || (c.sx === 'f' ? 'Caramela' : 'Caramelo'), sx: c.sx, al: c.nm.filter((x, i) => i !== (c.pn || 0)).slice(0, 7), y0: c.y0, y1: VB.ano(c), an: anos, s: c.s, cid: c.cid, ps: c.ps.slice(), p: c.p, lk: Object.assign({}, c.lk), pl, wd: dic, nw: c.wd.length, mk, k: c.k.st >= 1 ? { n: c.k.n, g: c.k.g, a: Math.floor(kaDe(c)) } : null, ga: c.ga.st >= 1 ? { n: c.ga.n, g: c.ga.g } : null, d: { n: VB.dono(c).n, g: VB.dono(c).g }, fm: Math.round(c.fa), lu: lugar ? VB.tx(VB.FIM[lugar][0], c) : '' };
  delete b.lk.tem;
  if (c.am.st >= 2) b.am = { n: c.am.n, g: c.am.g };
  if (c.vz && c.vz.st >= 1) b.vz = { fn: c.vz.fn, n: c.vz.n, g: c.vz.g, born: c.vz.born, died: c.vz.died };
  if (c.en) b.en = Object.assign({}, c.en);
  if (c.fl.cim) b.cim = 1;
  if (c.fl.prole) b.fi = 1;
  if (c.est) { b.est = c.est; b.pla = VB.tx(um(VB.PLACA), c); }
  return b;
};
VB.enterra = (c, b) => { // fecha a vida: o livro vai para a estante
  const M = casa0();
  M.l.unshift(b); M.n = (M.n || 0) + 1; M.cur = null;
  M.vi = c.u.filter(x => !/^sem/.test(x)).concat(M.vi || []).slice(0, 190);
  M.l = M.l.slice(0, 8).map((x, i) => i < 3 ? x : Object.assign({}, x, { mk: x.mk.slice(0, 3), al: x.al.slice(0, 3), wd: x.wd.slice(0, 2) })); // os antigos ficam resumidos
  VB.salva(true);
};
VB.larga = () => { const M = casa0(); M.cur = null; VB.salva(); };

// ======================================================================
// TELA
// ======================================================================
const $ = id => document.getElementById(id);
const dogO = (c, x) => { const a = VB.idade(c); return Object.assign({ lk: c.lk, v: lim((a - 6.5) / 7, 0, 1), f: a < 1.25 ? 1 - a / 1.25 : 0, g: lim((c.ba - 58) / 42, -1, 1), cone: !!c.cone }, x || {}); };
const dogLivro = b => ({ lk: b.lk, v: lim((b.an - 8) / 9, 0, 0.8), f: 0, g: 0 });
let CSSok = false, tela = '', rasc = null, ocup = false, vis = 0;
const estilo = () => {
  if (CSSok) return; CSSok = true;
  B.css(`
#scr-vb .top{padding-right:4px}
#scr-vb .top-av{background:#fff6df;display:grid;place-items:center}
#scr-vb .top-av svg{width:58px;height:58px;display:block}
.vb-cena{position:relative;flex:none;height:150px;overflow:hidden;background:#d8f1fb;border:0;padding:0;width:100%;display:block;cursor:pointer}
.vb-cena-s{width:100%;height:100%;display:block}
.vb-lugar{position:absolute;left:8px;top:8px;font:600 13px var(--f-t);background:rgba(30,27,46,.78);color:#fff;border-radius:99px;padding:3px 10px;pointer-events:none}
.vb-pensa{position:absolute;right:10px;top:10px;max-width:62%;background:#fff;color:#1e1b2e;font:700 13.5px/1.3 var(--f-b);border-radius:14px;padding:7px 11px;box-shadow:0 2px 0 rgba(30,27,46,.18);animation:pop .3s ease-out both;text-align:left}
.vb-pensa::after{content:'';position:absolute;left:16px;bottom:-8px;width:9px;height:9px;border-radius:50%;background:#fff;box-shadow:-9px 9px 0 -2px #fff}
.vb-rabo{transform-origin:84px 101px;animation:vbrabo 1.4s ease-in-out infinite}
@keyframes vbrabo{50%{transform:rotate(9deg)}}
@media (prefers-reduced-motion:reduce){.vb-rabo{animation:none}}
.vb-log{flex:1;min-height:0;overflow-y:auto;padding:4px 14px 14px;overscroll-behavior:contain}
.vb-log .li b{font:600 15.5px var(--f-t)}
.vb-log .li.viz{background:color-mix(in srgb,var(--teal) 11%,transparent);border-radius:12px;padding:8px 12px;margin:5px 0}
.vb-log .li.viz::before{display:none}
.vb-log .li.viz small{display:block;margin-top:4px;color:var(--tx2);font-size:12.5px;font-weight:700}
.vb-log .li.pal::before,.vb-log .li.nome::before{background:var(--sun)}
.vb-w{display:inline-block;margin:3px 0 1px;font:600 12.5px var(--f-t);border:1.5px dashed var(--tx2);border-radius:8px;padding:1px 8px;color:var(--tx2)}
.vb-bars{display:grid;grid-template-columns:repeat(3,1fr);gap:0 12px;padding:9px 14px 26px;background:var(--bg2);border-top:1px solid var(--line)}
.vb-bars .b{position:relative;font:800 12.5px var(--f-b);color:var(--tx2)}
.vb-bars .b em{font-style:normal;display:block;margin-bottom:4px;white-space:nowrap;letter-spacing:-.15px}
.vb-bars .tr{display:block;height:10px;border-radius:99px;background:var(--line);overflow:hidden}
.vb-bars .fl{display:block;height:100%;border-radius:99px;transition:width .6s cubic-bezier(.3,1.4,.5,1),background .6s}
.vb-bars .dl{position:absolute;right:0;top:-4px;font:700 13px var(--f-t);animation:rise 1.4s ease-out forwards;pointer-events:none}
.vb-dock i{font-style:normal;font-size:21px;line-height:1.1}
.vb-dock .age-btn small{font-size:11px;letter-spacing:.2px}
.vb-dock .dot{position:relative}
.vb-dock .dot::after{content:attr(data-n);position:absolute;top:2px;right:12px;min-width:17px;height:17px;border-radius:9px;background:var(--sun);color:#1e1b2e;font:700 12px/17px var(--f-t)}
.vb-novo{flex:1;overflow-y:auto;padding:14px 18px 26px;text-align:center}
.vb-novo .vb-ret{width:190px;height:190px;margin:2px auto 4px;display:block}
.vb-novo h2{font:600 26px/1.15 var(--f-t);margin:6px 0 4px}
.vb-novo p{margin:0 auto 14px;max-width:330px;color:var(--tx2);font-weight:600;line-height:1.45}
.vb-novo .fld{text-align:left}
.vb-fim{flex:1;overflow-y:auto;padding:0 0 26px}
.vb-fim .txt{padding:14px 20px 0;max-width:440px;margin:0 auto}
.vb-fim .txt p{font-size:17px;line-height:1.55;margin:0 0 14px}
.vb-fim .passo{opacity:0;animation:vbapa 1s ease-out forwards}
@keyframes vbapa{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.vb-fim .passo{animation-duration:.01s}}
.vb-nota{margin:18px 16px;padding:20px 18px 16px;background:#fffdf3;color:#2b2740;border-radius:4px 18px 4px 4px;box-shadow:0 1px 0 #e6dcc0,0 8px 22px -12px rgba(0,0,0,.4);background-image:repeating-linear-gradient(transparent 0 27px,#e9eef6 27px 28px)}
.vb-nota h3{font:600 20px var(--f-t);margin:0 0 10px}
.vb-nota p{font-size:16px;line-height:28px;margin:0 0 0;padding-bottom:0}
.vb-nota p+p{margin-top:0}
.vb-nota .ass{text-align:right;font:600 19px/28px var(--f-t)}
.vb-acoes{padding:0 18px;display:grid;gap:9px;max-width:420px;margin:14px auto 0}
.vb-livro{position:relative;margin:6px 0 12px;background:#fff8e8;color:#2b2333;border-radius:18px;padding:14px 14px 16px;text-align:center;border:2px solid #ecd9ae;overflow:hidden}
.vb-livro .cap{font:600 12.5px var(--f-t);color:#8a6a34;margin:0 0 4px}
.vb-livro .ret{width:132px;height:132px;margin:0 auto;border-radius:50%;background:#ffe9b0;display:grid;place-items:center;overflow:hidden}
.vb-livro .ret svg{width:122px;height:122px}
.vb-livro h3{font:600 28px/1.1 var(--f-t);margin:8px 0 2px}
.vb-livro .an{font-weight:800;font-size:14px;color:#6d5a45;margin:0}
.vb-livro .al{font-size:14px;line-height:1.4;margin:7px 4px 0;color:#4b3f52}
.vb-livro .ca{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:10px 0 0}
.vb-livro .ca span{border:1.6px solid #b5533c;color:#a3432d;border-radius:6px;padding:2px 7px;font:600 12px var(--f-t);transform:rotate(-2deg)}
.vb-livro .ca span:nth-child(even){transform:rotate(1.6deg)}
.vb-livro h4{font:600 15px var(--f-t);margin:14px 0 5px;color:#8a6a34;text-align:left}
.vb-livro ul{list-style:none;margin:0;padding:0;text-align:left}
.vb-livro li{display:grid;grid-template-columns:46px 1fr;gap:6px;font-size:14px;line-height:1.38;padding:3px 0}
.vb-livro li b{font:600 12.5px/1.55 var(--f-t);color:#8a6a34}
.vb-livro .dic li{grid-template-columns:1fr;gap:0}
.vb-livro .dic b{color:#a3432d;font-size:13.5px;line-height:1.3}
.vb-livro .pata{position:absolute;right:10px;top:10px;width:58px;height:58px;transform:rotate(16deg);opacity:.82;animation:vbcarimbo .5s .35s cubic-bezier(.2,1.5,.4,1) both}
@keyframes vbcarimbo{from{opacity:0;transform:rotate(-6deg) scale(2.4)}to{opacity:.82;transform:rotate(16deg) scale(1)}}
@media (prefers-reduced-motion:reduce){.vb-livro .pata{animation:none}}
.vb-livro .praca{margin:14px -14px 0;border-top:2px solid #ecd9ae}
.vb-livro .praca svg{height:158px}
.vb-livro .praca p{margin:8px 16px 0;font:600 14.5px/1.35 var(--f-t);color:#5a4630}
.vb-est{display:grid;grid-template-columns:62px 1fr;gap:10px;align-items:center;text-align:left}
.vb-ri svg{width:42px;height:42px;display:block}
.vb-guarda{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px}
.vb-conv{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);border-radius:18px;padding:12px;text-align:left;width:100%;max-width:min(420px,calc(100vw - 28px));margin:12px auto 4px}
.vb-conv svg{width:84px;height:84px;flex:none}
.vb-conv p{margin:0 0 8px;font-size:15px;line-height:1.35}
.vb-conv .btn{margin:0;min-height:44px;font-size:15.5px}
.vb-estatua svg{width:100%;height:auto;border-radius:16px;display:block}`);
};
const monta = () => {
  estilo();
  let s = $('scr-vb');
  if (!s) {
    s = document.createElement('section'); s.id = 'scr-vb'; s.className = 'scr';
    const antes = $('sheet'), app = $('app'); if (antes && antes.parentNode === app) app.insertBefore(s, antes); else app.appendChild(s);
    s.addEventListener('click', e => { const t = e.target.closest('[data-vb]'); if (!t) return; const f = TOQUE[t.dataset.vb]; if (f) f(t); });
  }
  // música: filhote, adulto e velho usam os climas que já existem
  try { const T = B.music && B.music.T; if (T && T.moodFor && !T.moodFor._vb) { const m0 = T.moodFor; T.moodFor = function (st, prev) { if (st && st.screen === 'vb') { const c = VB.cur(), a = c ? VB.idade(c) : 5; return tela === 'fim' ? 'elder' : a < 2 ? 'kid' : a < 9 ? 'adult' : 'elder'; } return m0.apply(this, arguments); }; T.moodFor._vb = true; } } catch (e) { }
  return s;
};
VB.abre = () => {
  if (!HAS() && typeof document === 'undefined') return;
  monta(); UI().close(); UI().show('vb'); ocup = false;
  const c = VB.cur(); if (c) vida(); else novo();
};
VB.sai = () => { UI().close(); const G = B.G; if (G && G.dead) B.screens.death(); else B.screens.title(); };

// ---------- nascer ----------
let vizL = null, vizI = 0;
const novo = () => {
  tela = 'novo'; rasc = rasc || VB.sorteia(); if (!vizL) { vizL = VB.vizinhos(); vizI = vizL.length ? 1 : 0; }
  const s = $('scr-vb'), n = VB.livros().length, f = rasc.sx === 'f';
  s.innerHTML = `<header class="bar"><button class="ib" data-vb="sai" aria-label="Voltar">‹</button><h2>Vida de caramelo</h2><span style="width:44px"></span></header>
  <div class="vb-novo">${VB.dogSvg({ lk: rasc.lk, f: 0.95, rabo: 1 }, 'vb-ret')}
  <h2>E se fosse de quatro patas?</h2>
  <p>Uma vida inteira de vira-lata, uma estação por vez. Leva uns oito minutos. As suas vidas de gente ficam guardadas, do jeito que estão.</p>
  <div class="fld"><div class="seg"><button data-vb="sx" data-v="m" class="${f ? '' : 'on'}">Cachorro</button><button data-vb="sx" data-v="f" class="${f ? 'on' : ''}">Cadela</button></div></div>
  ${vizL.length ? `<div class="fld"><label for="vbViz">Nascer na rua de</label><select id="vbViz"><option value="0">🎲 Uma rua qualquer</option>${vizL.map((v, i) => `<option value="${i + 1}" ${vizI === i + 1 ? 'selected' : ''}>${esc(v.fn)} (${v.born}–${v.died || 'hoje'})</option>`).join('')}</select></div>` : ''}
  <button class="btn primary big" data-vb="nasce" style="width:100%;margin-top:4px">Nascer 🐾</button>
  <button class="btn" data-vb="outro" style="width:100%;margin-top:9px">🎲 Outro filhote</button>
  ${n ? `<button class="btn" data-vb="estante" style="width:100%;margin-top:9px">📚 Estante (${n === 1 ? '1 livro' : n + ' livros'})</button>` : ''}</div>`;
  const sel = $('vbViz'); if (sel) sel.onchange = e => { vizI = +e.target.value; };
};

// ---------- a vida ----------
const cabecalho = s => `<div class="yr-h"><b>${EST[s.e][1]} ${EST[s.e][0]}${s.a ? ' · ' + s.a : ''}</b><small>${s.y}</small></div>`;
const vida = () => {
  tela = 'vida';
  $('scr-vb').innerHTML = `<header class="top"><button class="top-av" data-vb="livro" id="vbAv" aria-label="Meu livro"></button><div class="top-id"><div class="top-name" id="vbN"></div><div class="top-sub" id="vbS"></div></div><button class="ib menu" data-vb="menu" aria-label="Menu">☰</button></header>
  <button class="vb-cena" data-vb="pensa" id="vbCena" aria-label="Ver o que ele está pensando"></button>
  <main class="vb-log" id="vbLog" aria-live="polite"></main>
  <section class="vb-bars" id="vbBars" aria-label="Como ele está"></section>
  <nav class="dock vb-dock"><button data-vb="faro" id="vbFaro"><i>👃</i><span>Faro</span></button><button data-vb="turma"><i>🐕</i><span>Turma</span></button><button class="age-btn" data-vb="mais" id="vbMais" aria-label="Passar uma estação"><b>+1</b><small>ESTAÇÃO</small></button><button data-vb="pal"><i>💬</i><span>Palavras</span></button><button data-vb="livro"><i>📕</i><span>Livro</span></button></nav>`;
  vis = 0; pinta({}, true);
  const c = VB.cur(); if (c.s === 0) $('vbMais').classList.add('pulse');
  if (c.pe) setTimeout(() => pergunta(), 350);
  else if (VB.acabou(c)) setTimeout(() => despede(), 350);
};
const BAR = [['ba', '🍖', 'Barriga'], ['co', '💛', 'Coração'], ['fa', '📣', 'Fama no bairro']];
const pinta = (d, abre) => {
  const c = VB.cur(); if (!c || tela !== 'vida' || !$('vbLog')) return;
  const e = VB.est(c), P = VB.PATHS[c.p], sub = P.s.split('|');
  $('vbAv').innerHTML = VB.dogSvg(dogO(c)).replace('viewBox="0 -4 120 120"', `viewBox="24 ${(33 * dogO(c).f - 2).toFixed(1)} 72 72"`);
  $('vbN').textContent = VB.nomeP(c) || 'Ainda sem nome';
  $('vbS').textContent = `${VB.tx(VB.anos(c.s), c)} · ${sub[c.sx === 'f' && sub[1] ? 1 : 0]}`;
  const dorme = (c.s % 5 === 3 && VB.idade(c) > 1.3) || VB.idade(c) > 12.4;
  $('vbCena').innerHTML = VB.cenaSvg({ p: c.p, est: e, dog: dogO(c, dorme ? { pose: 'nap' } : { rabo: 1 }), gato: c.p === 'caminhao' ? 0 : c.ga.st, pombo: c.s % 3 === 1 && c.p !== 'caminhao' }) + `<span class="vb-lugar">${EST[e][1]} ${esc(c.cid)}</span>`;
  $('vbBars').innerHTML = BAR.map(([k, i, n]) => `<div class="b"><em>${i} ${n}</em><span class="tr" role="img" aria-label="${n}: ${Math.round(c[k])} de 100"><span class="fl" style="width:${Math.max(3, Math.round(c[k]))}%;background:${k === 'fa' ? '#8a7bf0' : UI().barColor(c[k])}"></span></span>${d && d[k] ? `<span class="dl ${d[k] > 0 ? 'up' : 'down'}">${d[k] > 0 ? '+' : ''}${d[k]}</span>` : ''}</div>`).join('');
  const resta = VB.MAXAC - (c.ac || 0), fr = $('vbFaro'); fr.classList.toggle('dot', resta > 0 && c.s > 0); fr.dataset.n = resta;
  const L = $('vbLog'); let n = 0, h = ''; const tot = c.lg.reduce((a, b) => a + b.i.length, 0), novos = abre ? 1e9 : vis;
  for (const b of c.lg) {
    h += `<div class="yr">${cabecalho({ e: (c.s0 + b.s) % 4, y: c.y0 + Math.floor((c.s0 + b.s) / 4), a: b.s === 0 ? 'nascimento' : b.s % 4 === 0 ? 'fiz ' + (b.s === 4 ? '1 ano' : b.s / 4 + ' anos') : '' })}`;
    for (const it of b.i) { h += `<div class="li ${it.k || ''}${b.s * 100 + n >= novos ? ' new' : ''}">${it.h ? `<b>${it.i || ''} ${esc(it.h)}${/[?!.…]$/.test(it.h) ? '' : '.'}</b> ` : it.i ? it.i + ' ' : ''}${esc(it.t)}${it.l ? `<small>${esc(it.l)}</small>` : ''}${it.w ? '<br>' + it.w.map(w => `<span class="vb-w">palavra nova: ${esc(VB.rotulo(w, c))}</span>`).join(' ') : ''}</div>`; n++; }
    h += '</div>';
  }
  const ult = c.lg[c.lg.length - 1]; vis = ult ? ult.s * 100 + tot : 0;
  L.innerHTML = h;
  const y = L.lastElementChild; if (y) { const topo = () => { L.scrollTop += y.getBoundingClientRect().top - L.getBoundingClientRect().top - 2; const u = y.lastElementChild; if (u && u.getBoundingClientRect().bottom > L.getBoundingClientRect().bottom) L.scrollTop += u.getBoundingClientRect().bottom - L.getBoundingClientRect().bottom + 8; }; topo(); requestAnimationFrame(topo); }
};
const mais = async () => {
  const c = VB.cur(); if (!c || ocup || UI().modalOpen() || UI().sheetOpen()) return;
  if (c.pe) return pergunta();
  if (VB.acabou(c)) return despede();
  ocup = true; $('vbMais').classList.remove('pulse');
  B.sfx('age');
  const a0 = { ba: Math.round(c.ba), co: Math.round(c.co), fa: Math.round(c.fa) };
  VB.passa(c); VB.salva();
  const d = {}; for (const k in a0) { const x = Math.round(c[k]) - a0[k]; if (Math.abs(x) >= 6) d[k] = x; }
  pinta(d); ocup = false;
  if (c.pe) await pergunta(); else if (VB.acabou(c)) setTimeout(() => despede(), 900);
};
const pergunta = async () => {
  const c = VB.cur(); if (!c || !c.pe || ocup) return; ocup = true;
  const e = VB.cena(c.pe); if (!e) { delete c.pe; ocup = false; return; }
  const ops = VB.opcoes(e, c);
  let i = -1, dado = null;
  while (i < 0) {
    i = await UI().modal({ icon: e.i, title: VB.tx(e.t, c), text: VB.tx(VB.txt(e, c), c), plain: true, choices: ops.map(o => ({ t: VB.tx(o.t, c), cls: 'vb-op' })) });
    if (VB.cur() !== c) { ocup = false; return; }
    if (ops[i].ask) { dado = await UI().ask('Um nome', 'Qual é a palavra que faz a orelha levantar?', '', { icon: '👂', max: 16, placeholder: ops[i].ask, ok: 'É esse' }); if (dado === null) i = -1; }
  }
  const { it, d } = VB.escolhe(c, e, ops[i], dado);
  B.sfx(it.w || (d.fa || 0) > 7 ? 'good' : 'pop');
  VB.salva(); ocup = false; pinta(d);
};

// ---------- faro, turma, palavras ----------
const feito = it => { VB.salva(); UI().close(); B.sfx('pop'); pinta({}); };
const viewFaro = () => {
  const c = VB.cur(), r = VB.MAXAC - (c.ac || 0), I = [];
  I.push({ note: c.s === 0 ? 'Primeiro passe uma estação. O faro começa a funcionar depois.' : r > 0 ? `Dá para fazer ${r === 1 ? 'mais uma coisa' : 'duas coisas'} antes de a estação virar. Só se quiser.` : 'Por esta estação chega. Até o faro cansa.' });
  const x = r <= 0 || c.s === 0;
  I.push({ icon: '🍗', t: 'Pedir comida', s: 'Cada pessoa cai com um jeito', go: true, dis: x, fn: () => UI().push(viewPede) });
  I.push({ icon: '🫂', t: 'Ficar com alguém', s: 'Encostar e soltar o peso', go: true, dis: x, fn: () => UI().push(viewTurma) });
  I.push({ icon: '🚶', t: 'Fazer a ronda', s: 'Ver e ser visto', dis: x, fn: () => feito(VB.ronda(c)) });
  if (c.en && !c.en.fora && VB.PATHS[c.p].b !== 'x') I.push({ icon: '🕳️', t: 'Conferir o que eu enterrei', s: maiusc(c.en.o) + ', ' + c.en.l, dis: x, fn: () => feito(VB.confere(c)) });
  const mor = VB.podeMorar(c), cedo = c.s < 5 || (c.mv != null && c.s - c.mv < 4);
  if (c.s > 3 && VB.idade(c) < 12 && !c.ag.some(x => x[1] === 'porta' && x[0] <= c.s)) I.push({ icon: '💨', t: 'Seguir um cheiro novo', s: cedo ? 'Acabei de chegar aqui' : 'Pode dar em outra vida', dis: x || cedo, fn: () => feito(VB.fareja(c)) });
  if (mor.length) I.push({ icon: '🧭', t: 'Ir morar em outro lugar', s: cedo ? 'Acabei de chegar aqui' : 'Voltar a um lugar que já é meu', go: true, dis: x || cedo, fn: () => UI().push(viewMorar) });
  return { title: 'Faro', items: I };
};
const viewMorar = () => { const c = VB.cur(); return { title: 'Para onde?', items: VB.podeMorar(c).map(p => ({ icon: VB.PATHS[p].ic, t: VB.PATHS[p].n, s: c.ds[p] ? VB.tx('{X} sente falta de mim', c, { X: PREP.O(c.ds[p].n, c.ds[p].g === 'f') }) : 'Duas calçadas e nenhuma porta', fn: () => { VB.vaiMorar(c, p); feito(); } })) }; };
const viewPede = () => { const c = VB.cur(); return { title: 'Pedir comida', items: [{ note: 'De quem?' }].concat(VB.ALVOS[c.p].map(([n, g], i) => { const v = c.pd[c.p + i] || 0; return { icon: g === 'f' ? '👩' : '👨', t: maiusc(n), s: v > 0 ? 'Cai com ' + VB.JEITOS[v - 1][2] : v < 0 ? 'Ainda estou estudando' : 'Nunca tentei', go: true, fn: () => UI().push(() => viewJeito(i)) }; })) }; };
const viewJeito = i => { const c = VB.cur(), v = c.pd[c.p + i] || 0; return { title: maiusc(VB.ALVOS[c.p][i][0]), items: [{ note: 'Como?' }].concat(VB.JEITOS.map((J, j) => ({ icon: ['👀', '🐾', '😮‍💨', '🩹'][j], t: J[1], r: v === j + 1 ? 'funciona' : VB.jaTentou(c, i, j) ? 'não foi' : '', hot: v === j + 1, fn: () => feito(VB.pede(c, i, j)) }))) }; };
const bicho = o => `<span class="vb-ri">${o}</span>`;
const viewTurma = () => {
  const c = VB.cur(), I = [], r = VB.MAXAC - (c.ac || 0) > 0 && c.s > 0, D = VB.dono(c), aqui = VB.PATHS[c.p].b !== 'x', ka = Math.floor(kaDe(c));
  const f = k => r ? () => feito(VB.fica(c, k)) : () => UI().toast(c.s === 0 ? 'Primeiro passe uma estação.' : 'O faro cansou por esta estação.', '👃');
  const av = (x, id, age) => ({ id: 'vb' + id, g: x.g, av: x.av || undefined, age, first: x.n, bond: x.b, alive: true });
  I.push({ note: r ? 'Toque em alguém para ficar um tempo junto.' : 'Quem é quem, pelo cheiro.' });
  I.push({ av: av(D, 'd', 47), t: D.n, s: `Cuida de mim. Cheira a ${D.ch}`, meter: { v: D.b }, fn: f('D') });
  if (c.k.st === 5) I.push({ av: av(c.k, 'k', ka), t: c.k.n, s: `Foi embora com uma caixa de rodinhas. Tenho o cheiro guardado: ${c.k.ch}`, meter: { v: c.k.b }, dis: true });
  else if (c.k.st >= 1) I.push({ av: av(c.k, 'k', ka), t: c.k.n, s: aqui ? `${ka} anos. Cheira a ${c.k.ch}` : 'Ficou na cidade. Eu estou na estrada', meter: { v: c.k.b }, dis: !aqui, fn: aqui ? f('K') : null });
  if (c.vz && c.vz.st >= 1 && c.vz.st < 9) I.push({ av: av(c.vz, 'v', Math.max(1, VB.vizIdade(c))), t: c.vz.n, s: 'Cheira igual a mim. Não sei explicar', meter: { v: c.vz.b, c: '#14a39a' }, dis: !aqui || !VB.vizAqui(c), fn: aqui && VB.vizAqui(c) ? f('V') : null });
  if (c.vz && c.vz.st >= 9) I.push({ icon: '🕯️', t: c.vz.n, s: 'O cheiro foi embora pela rua, com pressa', dis: true });
  if (c.ga.st >= 1) I.push({ icon: '🐈', t: c.ga.n, s: ['', 'Vizinh{G:o|a} de cima. A gente não se fala', 'Dormiu no meu papelão. Não se comenta', 'Encosta em mim de dia, na frente dos outros'][Math.min(3, c.ga.st)].replace('{G:o|a}', c.ga.g === 'f' ? 'a' : 'o'), meter: { v: c.ga.b }, dis: !aqui, fn: aqui ? f('G') : null });
  if (c.am.st >= 2) I.push({ icon: '💚', t: c.am.n, s: c.am.st >= 3 ? 'O portão verde agora abre' : 'Mora do outro lado da cidade, atrás de um portão verde', meter: { v: c.am.b }, dis: !aqui || c.am.st < 3, fn: aqui && c.am.st >= 3 ? f('A') : null });
  if (c.po.st >= 1) I.push({ icon: '🎀', t: c.po.n, s: c.po.st >= 2 ? 'Quatro bolas e uma no rabo. Conhece a rua por minha causa' : 'Quatro bolas e uma no rabo. Acha que a poça é de mentira', meter: { v: c.po.b }, dis: !aqui, fn: aqui ? f('L') : null });
  const i = inv(c); if (i && VB.placar(c) > 0) I.push({ icon: '🚨', t: maiusc(i.n), s: `Placar: eu ${milhar(VB.placar(c))}, visitante 0`, dis: true });
  return { title: 'Turma', items: I };
};
const viewPal = () => {
  const c = VB.cur(), I = [];
  I.push({ note: c.wd.length ? 'O que as pessoas dizem, segundo eu.' : 'Por enquanto tudo é blá.' });
  for (const id of c.wd.slice().reverse()) I.push({ icon: '💬', t: VB.rotulo(id, c), s: G1(VB.PAL[id][1], c), cls: 'slim' });
  if (c.nm.length) { I.push({ h: 'Meus nomes', r: String(c.nm.length) }); c.nm.forEach((n, i) => I.push({ icon: i === (c.pn || 0) ? '⭐' : '📛', t: n, s: i === (c.pn || 0) ? 'O de dentro' : '', cls: 'slim' })); }
  return { title: `Palavras (${c.wd.length} de ${Object.keys(VB.PAL).length})`, items: I, bottom: '<p class="note">O resto ainda é blá.</p>' };
};

// ---------- livro ----------
const CARIMBO = { rua: 'BAIRRO INTEIRO', familia: 'TEM CASA', posto: 'BOMBA 3', facul: 'COMUNITÁRIO', estadio: 'SÓCIO', bombeiro: 'DE PRONTIDÃO', praia: 'FISCAL DO MAR', caminhao: 'COPILOTO' };
const PLN = { rua: 'homem de amarelo', moca: 'moça de amarelo', posto: 'moto do entregador', facul: 'rapaz das rodinhas', estadio: 'homem do apito', bombeiro: 'sirene', praia: 'mar', caminhao: 'cancela' };
VB.cartao = (b, vivo) => {
  const g = { sx: b.sx }, f = b.sx === 'f';
  return `<div class="vb-livro"><p class="cap">LIVRO DE VIDA${vivo ? ', ATÉ AQUI' : ''}</p><div class="pata">${VB.patinha()}</div>
  <div class="ret">${VB.dogSvg(vivo ? dogO(vivo) : dogLivro(b))}</div><h3>${esc(b.n)}</h3>
  <p class="an">${b.y0}–${vivo ? 'hoje' : b.y1} · ${b.an < 1 ? 'filhote' : b.an === 1 ? '1 ano' : b.an + ' anos'} · ${esc(b.cid)}</p>
  ${b.al.length ? `<p class="al">Também atendia por ${esc(lista(b.al))}.</p>` : ''}
  <div class="ca">${b.ps.map(p => `<span>${VB.PATHS[p].ic} ${p === 'facul' && f ? 'COMUNITÁRIA' : p === 'estadio' && f ? 'SÓCIA' : p === 'caminhao' && f ? 'COPILOTA' : CARIMBO[p]}</span>`).join('')}</div>
  ${b.pl.length ? `<h4>Serviços prestados</h4><ul>${b.pl.map(x => `<li><b>${milhar(x[1])}</b><span>${x[1] === 1 ? 'vitória' : 'vitórias'} contra ${f0(PLN[x[0]])}. Derrotas: nenhuma.</span></li>`).join('')}</ul>` : ''}
  ${b.mk.length ? `<h4>O que ficou</h4><ul>${b.mk.map(m => `<li><b>${m[0] < 1 ? 'filhote' : m[0] === 1 ? '1 ano' : m[0] + ' anos'}</b><span>${m[1]} ${esc(m[2])}</span></li>`).join('')}</ul>` : ''}
  ${b.wd.length ? `<h4>Pequeno dicionário</h4><ul class="dic">${b.wd.filter(id => VB.PAL[id]).slice(0, 4).map(id => `<li><b>${esc(G1(VB.PAL[id][0], g))}</b><span>${esc(G1(VB.PAL[id][1], g))}</span></li>`).join('')}</ul>` : ''}
  ${b.lu ? `<h4>Última soneca</h4><ul><li style="grid-template-columns:1fr"><span>${esc(b.lu)}.</span></li></ul>` : ''}
  ${b.est ? `<div class="praca">${VB.estatuaSvg(b)}<p>${esc(b.n)}, ${b.y0}${vivo ? '' : '–' + b.y1}<br>${esc(b.pla || 'Favor não acordar.')}</p></div>` : ''}</div>`;
};
const f0 = n => (/^(moça|moto|sirene|cancela)/.test(n) ? 'a ' : 'o ') + n;
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
VB.estatuaSvg = b => VB.cenaSvg({ p: 'praca', est: 3, k: 'e', estatua: b.est, dog: { lk: { e: b.lk.e, cic: b.lk.cic, m: 0, col: b.lk.col }, bronze: 1, v: 0, f: 0, g: 0, chinelo: b.est === 2, pose: b.est === 3 ? 'nap' : '' } }).replace('aria-label="Estátua', `aria-label="${b.est === 2 ? 'Com um chinelo na boca. ' : ''}Estátua`);
const resumo = b => [`🐾 ${b.n} (${b.y0}–${b.y1}), ${b.an} anos, ${b.cid}`, b.al.length ? `Também atendia por ${lista(b.al)}.` : '', ...b.pl.map(x => `${milhar(x[1])} a 0 contra ${f0(PLN[x[0]])}`), ...b.mk.slice(0, 7).map(m => `${m[1]} ${m[2]}`), b.est ? '🗿 Tem estátua na praça.' : '', 'BoboLife, vida de caramelo'].filter(Boolean).join('\n');
const copia = async b => { try { await navigator.clipboard.writeText(resumo(b)); UI().toast('Livro copiado.', '📋'); } catch (e) { UI().toast('Não deu para copiar aqui.', '📋'); } };
const viewLivro = () => {
  const c = VB.cur(), b = VB.livro(c, ''), L = c.lk; b.mk = c.mk.slice(-10); if (c.est) b.pla = null;
  const tem = L.tem || [], I = [];
  if (tem.length) { I.push({ h: 'O que eu uso' }); I.push({ tiles: tem.map(a => ({ icon: VB.ACES[a][1], t: VB.ACES[a][0], s: L[VB.ACES[a][2]] === a ? 'usando' : 'guardado', fn: () => { const k = VB.ACES[a][2]; if (L[k] === a) delete L[k]; else L[k] = a; VB.salva(); pinta({}); UI().refresh(); } })) }); }
  if (VB.livros().length) I.push({ icon: '📚', t: 'Estante', s: 'Os caramelos que você já foi', go: true, fn: () => UI().push(viewEstante) });
  return { title: 'Meu livro', top: VB.cartao(b, c), items: I };
};
const viewEstante = () => ({
  title: 'Estante', items: [{ note: VB.livros().length ? 'Cada livro é uma vida inteira.' : 'Ainda vazia.' }].concat(VB.livros().map(b => ({ icon: b.est ? '🗿' : '📕', t: b.n, s: `${b.y0}–${b.y1} · ${b.an} anos · ${b.cid}`, go: true, fn: () => UI().push(viewVelho(b)) })))
});
const viewVelho = b => () => ({ title: b.n, top: VB.cartao(b), items: [{ icon: '📋', t: 'Copiar em texto', s: 'Para mandar para alguém', fn: () => copia(b) }] });
const viewMenu = () => ({
  title: 'Vida de caramelo', items: [
    { icon: '🚪', t: 'Sair', s: 'Esta vida fica guardada para depois', go: true, fn: () => VB.sai() },
    { icon: '📚', t: 'Estante', s: VB.livros().length ? 'Os caramelos que você já foi' : 'Ainda vazia', go: true, fn: () => UI().push(viewEstante) },
    { icon: '🔊', t: 'Som', r: B.meta.settings.sound ? 'ligado' : 'desligado', fn: () => { B.meta.settings.sound = !B.meta.settings.sound; VB.salva(); UI().refresh(); } },
    { icon: '🐣', t: 'Começar outra vida', s: 'Esta não vai para a estante', fn: () => UI().confirm('Largar esta vida?', 'Ela some sem virar livro. As suas vidas de gente não mudam.', 'Começar outra', 'Ficar', '🐾').then(ok => { if (ok) { VB.larga(); UI().close(); rasc = null; vizL = null; novo(); } }) },
    { h: 'Como funciona' },
    { note: 'O botão vermelho passa uma estação. Quatro estações fazem um ano. Em <b>Faro</b> dá para fazer duas coisas por estação, se quiser. Em <b>Turma</b> estão as pessoas e os bichos. Em <b>Palavras</b>, o que já dá para entender da fala de gente. Toque no desenho para saber no que o caramelo está pensando.' }]
});

// ---------- o fim ----------
const despede = async () => {
  const c = VB.cur(); if (!c || ocup || UI().modalOpen() || tela !== 'vida') return; ocup = true;
  const L = VB.lugares(c);
  const i = await UI().modal({ icon: '🌇', title: 'Um sono bom', text: 'Veio um sono grande, daqueles de depois da praia. Falta escolher o lugar.', plain: true, choices: L.map(x => ({ t: VB.tx(VB.FIM[x][0], c), cls: 'vb-op' })) });
  if (VB.cur() !== c) { ocup = false; return; }
  const F = VB.fim(c, L[i] ? L[i] : L[0]), est = VB.est(c), cen = VB.cenaSvg({ p: c.p, est, tarde: 1, k: 'f', dog: dogO(c, { pose: 'nap' }), gato: c.ga.st >= 2 && c.p !== 'caminhao' ? 3 : 0 });
  VB.enterra(c, F.livro); ocup = false;
  tela = 'fim';
  const s = $('scr-vb');
  s.innerHTML = `<div class="vb-fim"><div class="vb-cena" style="height:190px">${cen}</div><div class="txt">${F.p.map((p, j) => `<p class="passo" style="animation-delay:${(0.3 + j * 0.9).toFixed(1)}s">${esc(p)}</p>`).join('')}</div><div class="vb-acoes passo" style="animation-delay:${(0.6 + F.p.length * 0.9).toFixed(1)}s"><button class="btn primary big" data-vb="nota">Virar a página</button></div></div>`;
  B.sfx('good');
  TOQUE.nota = () => {
    B.sfx('tap');
    s.innerHTML = `<div class="vb-fim"><div class="vb-nota"><h3>Nota de quem ficou</h3>${F.nota.map(p => `<p>${esc(p)}</p>`).join('')}<p class="ass">${esc(F.ass)}</p></div><div class="vb-acoes"><button class="btn primary big" data-vb="fecha">Carimbar o livro 🐾</button></div></div>`;
  };
  TOQUE.fecha = () => {
    B.sfx(F.livro.est ? 'ach' : 'good'); if (F.livro.est) B.confetti(70);
    s.innerHTML = `<div class="vb-fim"><div style="padding:14px 14px 0">${VB.cartao(F.livro)}</div><div class="vb-acoes"><button class="btn primary" data-vb="denovo">Outra vida de caramelo</button><button class="btn" data-vb="copia">📋 Copiar em texto</button><button class="btn" data-vb="sai">${B.G && B.G.dead ? 'Voltar' : 'Tela inicial'}</button></div></div>`;
    s.firstChild.scrollTop = 0;
  };
  TOQUE.copia = () => copia(F.livro);
};
const TOQUE = {
  sai: () => { B.sfx('tap'); VB.sai(); },
  sx: t => { B.sfx('tap'); rasc.sx = t.dataset.v; novo(); },
  outro: () => { B.sfx('pop'); const g = rasc.sx; rasc = VB.sorteia({ sx: g }); novo(); },
  estante: () => { B.sfx('tap'); UI().open(viewEstante); },
  nasce: () => { B.sfx('good'); VB.nasce({ d: rasc, vz: vizI > 0 ? vizL[vizI - 1] : null }); rasc = null; vizL = null; VB.salva(); vida(); },
  denovo: () => { B.sfx('tap'); rasc = null; vizL = null; novo(); },
  mais: () => { mais(); },
  faro: () => { if (ocup) return; B.sfx('tap'); UI().open(viewFaro); },
  turma: () => { if (ocup) return; B.sfx('tap'); UI().open(viewTurma); },
  pal: () => { if (ocup) return; B.sfx('tap'); UI().open(viewPal); },
  livro: () => { if (ocup) return; B.sfx('tap'); UI().open(viewLivro); },
  menu: () => { B.sfx('tap'); UI().open(viewMenu); },
  pensa: () => {
    const c = VB.cur(), P = VB.PENSA, el = $('vbCena'); if (!c || !el) return; B.sfx('pop');
    const a = VB.idade(c), L = c.ba < 28 ? P.fome : c.ba > 90 ? P.cheio : c.co < 26 ? P.triste : a < 1 ? P.filhote.concat(P.geral.slice(0, 2)) : (a > 10 ? P.velho : []).concat(P.geral, c.ga.st && c.p !== 'caminhao' ? P['g' + Math.min(3, c.ga.st)] : []);
    const o = el.querySelector('.vb-pensa'), t = um(L.filter(x => !o || o._t !== x)) || L[0]; if (o) o.remove();
    const s = document.createElement('span'); s.className = 'vb-pensa'; s._t = t; s.textContent = VB.tx(t, c); el.appendChild(s); setTimeout(() => s.remove(), 3600);
  }
};
VB._t = { vida: () => vida(), novo: () => novo(), pinta, despede, TOQUE, linha, sorteiaCena, vale }; // para testes

// ======================================================================
// PORTAS DE ENTRADA
// ======================================================================
B.TITLE.push({ id: 'vb', icon: '🐕', get t() { const c = VB.cur(); return c ? (VB.nomeP(c) || 'Meu caramelo') : 'Ser caramelo'; }, fn: () => VB.abre() });
// de vez em quando, depois da morte, um caramelo faz a oferta (a mesma vida sempre dá a mesma resposta)
VB.oferece = G => {
  if (!G || !G.dead || !G.me || G.me.age < 12) return false;
  let h = 5; for (const x of G.me.first + G.birthYear + G.year) h = (h * 33 + x.charCodeAt(0)) >>> 0;
  return h % 3 === 0;
};
B.DEATH.push({ id: 'vb', order: 88, html: G => {
  if (!VB.oferece(G)) return '';
  const c = VB.cur();
  if (typeof document !== 'undefined' && document.head) estilo();
  return `<div class="vb-conv">${VB.dogSvg({ lk: { t: 0, e: 3, m: 0 }, v: 0, f: 0, g: 0, rabo: 1 })}<div><p>${c ? 'Um caramelo que você conhece bem sentou do lado da lápide e não sai.' : 'Um caramelo sentou do lado da lápide e não sai. E se a próxima vida for de quatro patas?'}</p><button class="btn primary" type="button">${c ? 'Voltar a ser ' + esc(VB.nomeP(c) || 'ele') : 'Ser caramelo'}</button></div></div>`;
}, mount: el => { const b = el.querySelector('button'); if (b) b.onclick = () => { B.sfx('tap'); VB.abre(); }; } });

// ======================================================================
// NA VIDA HUMANA: o caramelo cruza o seu caminho. Só existe se você já viveu (e terminou) uma vida dele.
// ======================================================================
const BR = G => G.country === 'BR' && !G.prison && !(B.away && B.away()) && !G.dead;
const tdg = (b, m, f) => b.sx === 'f' ? f : m;
const ARTC = { 'Rio de Janeiro': 1, 'Recife': 1 }, emC = c => (ARTC[c] ? 'no ' : 'em ') + c, deC = c => (ARTC[c] ? 'do ' : 'de ') + c, aoC = c => (ARTC[c] ? 'ao ' : 'a ') + c;
const onde = (b, G) => G.city === b.cid ? 'da sua cidade' : deC(b.cid);
// sorteio fixo por ano: o encontro passa na frente da fila só no ano dele e não segura as outras histórias
const eHoje = (G, id, pct) => { let h = 11; for (const x of id + G.year + G.me.first) h = (h * 31 + x.charCodeAt(0)) >>> 0; return (h >>> 3) % 100 < pct; };
const acha = f => { const L = VB.livros().filter(f); return L.length ? um(L) : null; };
const sent = (h) => { if (B.stat) B.stat('hap', h); };
const vivoEm = (b, y) => y > b.y0 && y < b.y1;
B.ev({
  id: 'vb_cruza', min: 6, max: 95, p: 1, chain: true, icon: '🐕', cond: G => BR(G) && eHoje(G, 'cruza', 14) && VB.livros().some(b => vivoEm(b, G.year)),
  setup: G => { const b = acha(x => vivoEm(x, G.year)); if (!b) return null; const L = mistura(VB.NOME1[b.sx].filter(n => n !== b.n && !b.al.includes(n))).slice(0, 2); return { b, L: mistura([b.n].concat(L)), i: 0 }; },
  title: 'Um caramelo no caminho',
  text: (G, c) => `${G.city === c.b.cid ? '' : `Numa viagem ${aoC(c.b.cid)}, `}${G.city === c.b.cid ? 'Um' : 'um'} vira-lata caramelo atravessou a rua, sentou na sua frente e ficou olhando, como se esperasse você lembrar de alguma coisa.`,
  choices: [0, 1, 2].map(i => ({
    t: (G, c) => `Chamar de ${c.L[i]}`, fx: (G, c) => {
      const b = c.b, e = tdg(b, 'Ele', 'Ela');
      if (c.L[i] === b.n) { sent(9); B.memory(`Um caramelo chamado ${b.n} me reconheceu na rua`, '🐕'); return { t: `${e} virou a cabeça antes de você terminar. Cheirou a sua mão por muito tempo, como quem confere uma lista, e encostou o peso todo na sua perna. Um homem que passava disse que ${b.n} nunca faz isso com ninguém.`, c: 'good' }; }
      sent(3); return `${e} olhou para os dois lados, procurando ess${tdg(b, 'e tal de', 'a tal de')} ${c.L[i]}. Depois bocejou, cheirou o seu sapato e foi embora sem pressa, com cara de quem volta outro dia.`;
    }
  })).concat([{ t: 'Dar metade do lanche', fx: (G, c) => { sent(5); return `${tdg(c.b, 'Ele', 'Ela')} comeu, lambeu o papel e continuou olhando. Não era isso. Mas também era.`; } }])
});
B.ev({
  id: 'vb_estatua', min: 7, max: 100, p: 1, chain: true, icon: '🗿', cond: G => BR(G) && eHoje(G, 'bronze', 11) && VB.livros().some(b => b.est && G.year > b.y1),
  setup: G => { const b = acha(x => x.est && G.year > x.y1); return b ? { b } : null; },
  dx: 'A estátua do caramelo', title: 'O cachorro de bronze',
  text: (G, c) => `Numa praça ${onde(c.b, G)} tem um caramelo de bronze${c.b.est === 3 ? ', dormindo' : ''}. O focinho está dourado de tanto passarem a mão. A placa diz: “${c.b.n}, ${c.b.y0}–${c.b.y1}. ${c.b.pla || 'Favor não acordar.'}”`,
  choices: [
    { t: 'Passar a mão no focinho', fx: (G, c) => { sent(7); B.memory(`Passei a mão no focinho da estátua ${tdg(c.b, 'do', 'da')} ${c.b.n}`, '🗿'); return { t: 'Estava quente, apesar da sombra. Você ficou com a mão ali mais tempo do que precisava. A mão conhecia o formato.', c: 'good' }; } },
    { t: 'Sentar do lado', fx: (G, c) => { sent(6); return `Você sentou no pedestal e olhou para onde ${tdg(c.b, 'ele', 'ela')} olha. Dali dá para ver a padaria, o ponto de ônibus e quem está chegando com sacola. É um ótimo lugar para trabalhar.`; } },
    { t: 'Perguntar para alguém', fx: (G, c) => { sent(4); const a = c.b.al.slice(0, 3); return `Um senhor contou a história inteira${a.length ? ` e chamou ${tdg(c.b, 'o cachorro', 'a cachorra')} de ${a[0]}. Uma moça corrigiu: ${a[1] || c.b.n}.${a[2] ? ` O pipoqueiro jurou que era ${a[2]}.` : ''} Você saiu e eles continuaram` : '. Demorou, e ninguém em volta foi embora antes do fim'}.`; } }]
});
B.ev({
  id: 'vb_tesouro', min: 8, max: 95, p: 1, chain: true, icon: '🕳️', cond: G => BR(G) && eHoje(G, 'terra', 6) && VB.livros().some(b => b.en && !b.en.fora && G.year > b.y1 && b.cid),
  setup: G => { const b = acha(x => x.en && !x.en.fora && G.year > x.y1); return b ? { b } : null; },
  dx: 'O tesouro do caramelo', title: 'Uma coisa enterrada',
  text: (G, c) => `${G.city === c.b.cid ? '' : `Numa visita ${aoC(c.b.cid)}, `}${G.city === c.b.cid ? 'Você' : 'você'} tropeçou numa ponta que saía da terra, ${c.b.en.l}. Cavou um pouco com o pé. Era ${c.b.en.o}, com marca de dente.`,
  choices: [
    { t: 'Levar para casa', fx: (G, c) => { sent(6); c.b.en.fora = 'h'; B.memory(`Desenterrei ${c.b.en.o}`, '🕳️'); return { t: `Você lavou e pôs numa prateleira. Não combina com nada. Quando perguntam, você diz que é de família, e não sente que está mentindo.`, c: 'good' }; } },
    { t: 'Enterrar de novo', fx: (G, c) => { sent(7); return 'Você olhou para os lados, pôs de volta, tapou e pisou em cima. Depois deu uma volta e fingiu que estava só passando. Ninguém tinha te ensinado a fazer isso.'; } }]
});
// notícias pequenas, que só entram no diário quando sobra lugar
const conto = (id, min, p, cond, fala) => B.ev({ id, min, max: 100, p, cor: 1, cond: G => BR(G) && VB.livros().some(b => cond(b, G)), fx: G => { const b = acha(x => cond(x, G)); return b ? fala(b, G) : null; } });
conto('vb_cimento', 5, 0.07, (b, G) => b.cim && G.year > b.y1 && b.cid === G.city, b => `Na calçada da sua rua tem quatro patinhas marcadas no cimento, bem no meio. A prefeitura ofereceu para arrumar. A rua inteira disse que não.`);
conto('vb_kid', 12, 0.06, (b, G) => b.k && G.year > b.y1 + 2 && G.year < b.y1 + 45, b => `Na fila da padaria, ${tdgk(b.k)} ${b.k.n} contou outra vez a história de um cachorro chamado ${b.n}. Quem já conhecia ficou para ouvir o fim.`);
conto('vb_conta', 7, 0.07, (b, G) => G.year > b.y1 && b.pl.length, b => `Contam que existiu ${tdg(b, 'um caramelo', 'uma caramela')} ${emC(b.cid)} que ganhou ${milhar(b.pl[0][1])} vezes ${{ rua: 'do carteiro', moca: 'da carteira', posto: 'de uma moto', facul: 'de um skatista', estadio: 'do juiz', bombeiro: 'da sirene', praia: 'do mar', caminhao: 'de cancela de pedágio' }[b.pl[0][0]]}. Ninguém sabe quem contou.`);
const tdgk = k => k.g === 'f' ? 'uma senhora chamada' : 'um senhor chamado';
// o vira-lata que morou na sua própria rua
B.ev({
  id: 'vb_lembra', min: 25, max: 110, p: 1, chain: true, icon: '🐾', cond: G => BR(G) && eHoje(G, 'gaveta', 12) && VB.livros().some(b => b.vz && !b.vz.died && b.vz.born === G.birthYear && b.vz.fn === B.name(G.me)),
  setup: G => { const b = acha(x => x.vz && !x.vz.died && x.vz.born === G.birthYear && x.vz.fn === B.name(G.me)); return b ? { b } : null; },
  dx: 'O caramelo da foto antiga', title: 'O cachorro da sua porta',
  text: (G, c) => `Arrumando a gaveta, você achou uma foto antiga da sua rua. No canto, na sua porta, dorme um caramelo. Era ${tdg(c.b, 'o', 'a')} ${c.b.n}. ${tdg(c.b, 'Ele', 'Ela')} nunca foi ${tdg(c.b, 'seu', 'sua')}, e nunca dormiu em outra porta.`,
  choices: [
    { t: 'Pôr a foto na parede', fx: (G, c) => { sent(8); B.memory(`Pus ${tdg(c.b, 'o', 'a')} ${c.b.n} na parede da sala`, '🐾'); return { t: 'A foto ficou torta. Você arrumou três vezes. Na terceira, ficou bom.', c: 'good' }; } },
    { t: 'Guardar de volta', fx: (G, c) => { sent(4); return 'Você guardou por cima das outras. Na semana seguinte abriu a gaveta para procurar uma pilha e esqueceu da pilha.'; } }]
});
// a praça da estátua, para quem mora na mesma cidade
B.addMenu('acts', {
  id: 'vb_praca', order: 72, min: 5, grupo: 'passa', busca: 'cachorro caramelo estátua praça',
  cond: G => BR(G) && VB.livros().some(b => b.est && b.cid === G.city && G.year > b.y1),
  item: G => { const b = VB.livros().find(x => x.est && x.cid === G.city && G.year > x.y1); return { icon: '🗿', t: `Praça ${tdg(b, 'do', 'da')} ${b.n}`, s: 'Tem um cachorro de bronze e um banco', go: true, fn: () => UI().push(viewPraca(b)) }; }
});
const viewPraca = b => () => { if (HAS()) estilo(); return { title: `Praça ${tdg(b, 'do', 'da')} ${b.n}`, top: `<div class="vb-estatua">${VB.estatuaSvg(b)}</div>`, items: [{ note: `“${esc(b.n)}, ${b.y0}–${b.y1}. ${esc(b.pla || 'Favor não acordar.')}”` }, { icon: '🪑', t: 'Sentar um pouco', s: 'De graça', fn: () => UI().act(() => { const G = B.G; if (G.yr && G.yr.acts) { if (G.yr.acts.vb_praca) return { t: 'Você já sentou aqui este ano. O banco ainda está quente.', toast: true }; G.yr.acts.vb_praca = 1; } sent(3); return { t: B.freshPick ? B.freshPick('vb_praca', PRACA(b)) : um(PRACA(b)), icon: '🗿' }; }) }] }; };
const PRACA = b => [
  `Você sentou do lado ${tdg(b, 'do', 'da')} ${b.n}. Uma criança passou a mão no focinho, disse “bom dia” e foi para a escola.`,
  'Um pombo dormia na cabeça da estátua. Ninguém incomodou nenhum dos dois.',
  `Alguém deixou um chinelo no pedestal. Só o esquerdo. Tinha mais dois, de outros anos.`,
  `Dois velhos discutiam se o nome era ${b.n} ou ${b.al[0] || 'outro'}. Discutem isso toda tarde. É por isso que vêm.`,
  'Choveu fino. Você ficou. Embaixo da estátua, um caramelo de verdade também ficou.',
  'Uma moça de amarelo parou, tirou o boné, ajeitou a bolsa e seguiu. Faz isso todo dia, disseram.'
];
})();
