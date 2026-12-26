/* BoboLife — Árvore da família: quem é quem, quem já foi e a fama que o sobrenome pegou.
   Textos e símbolos em js/sys/arvore_txt.js (carregar antes). Estado em G.ar:
   { v, p: [pessoas arquivadas], l: [vidas jogadas], s: { or, fm, fmy, lm, tr, ld, lo, br, en, ft, dna, bz, sd } }
   pessoa arquivada = "k|nome|sobrenome|gênero+avatar|nasc|morte|pai|mãe|pares|profissão|marcas" (k = 5 letras do id; * = você)
   marcas: a adotado · hID história de antepassado · m registro perdido · yANO ano da descoberta
   NPC que já passou por uma herança leva os vínculos em p.arL = "pai|mãe|pares|irmão de|marcas" */
'use strict';
(function () {
const B = window.B, X = B.sys.arvoreTxt;
const AR = B.sys.arvore = {};
const UI = () => B.ui;
const esc = B.esc;
const gk = (g, m, f) => (g === 'f' ? f : m);
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const K = id => (id === 'me' || id === '*' ? '*' : String(id || '').slice(0, 5));
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const lista = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const limpa = s => String(s == null ? '' : s).replace(/[|<>]/g, '/').slice(0, 40);
const flag = k => (B.G && B.G.flags && B.G.flags[k]) || 0;

// ======================================================================
// 1. ESTADO, AVATAR EM 8 LETRAS E ARQUIVO
// ======================================================================
const avE = (av, g) => {
  const c = n => lim(n | 0, 0, 35).toString(36);
  return (g === 'f' ? 'f' : 'm') + (av && typeof av === 'object' ? c(av.skin) + c(av.hair) + c(av.style) + c(av.eye) + (av.glasses ? 1 : 0) + (av.beard ? 1 : 0) + (av.freckles ? 1 : 0) : '');
};
const avD = s => {
  s = String(s || ''); if (s.length < 8) return undefined;
  const n = i => parseInt(s[i], 36) || 0;
  return { skin: n(1), hair: n(2), style: n(3), eye: n(4), glasses: s[5] === '1', beard: s[6] === '1', freckles: s[7] === '1' };
};
const st = (G = B.G) => {
  let a = G.ar;
  if (!a || typeof a !== 'object') { a = G.ar = { v: 1 }; }
  if (!Array.isArray(a.p)) a.p = [];
  if (!Array.isArray(a.l)) a.l = [];
  if (!a.s || typeof a.s !== 'object') a.s = {};
  if (!a.s.or) a.s.or = (G.album && G.album.b) || (G.cd && G.cd.nk) || G.country || 'BR';
  if (!a.m9) { a.m9 = 1; try { migrar(G, a); } catch (e) { console.error('ar migrar', e); } }
  return a;
};
const enc = n => [n.k, limpa(n.f), limpa(n.l), n.gv || avE(n.av, n.g), n.b ?? '', n.d ?? '', n.pa || '', n.pb || '', (n.sp || []).join(','), limpa(n.job), n.fl || ''].join('|').replace(/\|+$/, '');
const dec = s => {
  const c = String(s).split('|');
  return { k: c[0], f: c[1] || '', l: c[2] || '', gv: c[3] || 'm', g: (c[3] || 'm')[0] === 'f' ? 'f' : 'm', av: avD(c[3]), b: c[4] ? +c[4] : null, d: c[5] ? +c[5] : null, pa: c[6] || null, pb: c[7] || null, sp: c[8] ? c[8].split(',') : [], job: c[9] || '', fl: c[10] || '', arq: true };
};
const marca = (fl, k) => { const m = String(fl || '').split(';').find(x => x[0] === k); return m == null ? null : m.slice(1) || true; };
// save de versão anterior: a dinastia e o álbum contam quem veio antes
const migrar = (G, a) => {
  const L = (G.dynasty && G.dynasty.lives) || [];
  if ((G.gen || 1) > 1 && L.length && !a.l.length) {
    const alb = (G.album && G.album.f) || [], pais = G.npcs.filter(p => p.rel === 'mae' || p.rel === 'pai');
    let antes = null;
    L.slice(-12).forEach((l, i, T) => {
      const ult = i === T.length - 1, f = alb.find(x => `${x.n} ${x.l}` === l.name) || {};
      const nm = String(l.name || '?').split(' '), first = f.n || nm[0], last = f.l || nm.slice(1).join(' ');
      const npc = ult ? pais.find(p => !p.alive && `${p.first} ${p.last}` === l.name) || pais.find(p => !p.alive && p.first === first) : null;
      const k = npc ? K(npc.id) : 'v' + i + (hash(l.name) % 46656).toString(36).padStart(3, '0');
      if (npc) npc.arL = `${antes || ''}||||`;
      else a.p.push(enc({ k, f: first, l: last, g: f.g || (/a$/.test(first) ? 'f' : 'm'), gv: f.v ? (f.g === 'f' ? 'f' : 'm') + f.v : null, b: l.born, d: l.died, pa: antes, sp: [] }));
      a.l.push({ k, y0: l.born, y1: l.died, t: limpa(l.title), i: l.icon || '🪦', w: Math.round((l.nw || 0) / (l.cpi || 1)), tg: '' });
      antes = k;
    });
  }
  // bisnetos: até aqui só existiam como lembrança
  if (!a.s.bz) for (const m of G.moments || []) {
    const r = /^Virou bisav[óô]: nasceu (o|a) (.+)$/.exec(m.t || ''); if (!r) continue;
    const pai = G.npcs.filter(p => p.rel === 'neto' && p.age - (G.year - m.year) >= 18).sort((x, y) => y.age - x.age)[0];
    (a.s.bz = a.s.bz || []).push([r[2], r[1] === 'a' ? 'f' : 'm', m.year, pai ? K(pai.id) : '']);
  }
};

// ======================================================================
// 2. O GRAFO: pessoas, pais e uniões
// ======================================================================
const FAMI = new Set(['mae', 'pai', 'irmao', 'avo', 'tio', 'primo', 'padrasto', 'conjuge', 'noivo', 'namorado', 'filho', 'genro', 'neto', 'sobrinho', 'cunhado', 'enteado', 'sogro']);
const PAR = ['conjuge', 'noivo', 'namorado'];
const morteDe = (G, p) => {
  if (p.alive !== false) return null;
  if (typeof p.deathYear === 'number') return p.deathYear;
  if (typeof p.rlDied === 'number' && p.rlDied > 0) return p.rlDied;
  const l = G.ar && G.ar.l && G.ar.l.find(x => x.k === K(p.id)); return l ? l.y1 : null;
};
const parseL = s => { const c = String(s || '').split('|'); return { pa: c[0] || null, pb: c[1] || null, sp: c[2] ? c[2].split(',') : [], sb: c[3] || null, fl: c[4] || '' }; };
const build = G => {
  const a = st(G), N = new Map(), U = [];
  const has = k => k && N.has(k);
  const uni = (x, y, o = {}) => {
    if (!x || !y || x === y) return null;
    let u = U.find(z => (z.a === x && z.b === y) || (z.a === y && z.b === x));
    if (!u) U.push(u = { a: x, b: y, ex: !!o.ex }); else if (o.ex === false) u.ex = false; if (o.nc != null) u.nc = o.nc; // nc: namoro que não virou casamento
    if (o.vg) u.vg = true;
    return u;
  };
  const novo = p => {
    const k = K(p.id); if (N.has(k)) return N.get(k);
    const d = morteDe(G, p), da = p.deathAge ?? p.age;
    const n = { k, p, f: p.first, l: p.last, g: p.g, av: p.av, b: p.alive !== false ? G.year - p.age : d != null ? d - da : null, d: p.alive !== false ? null : d, morto: p.alive === false, age: p.alive !== false ? p.age : da, job: p.job || '', rel: p.rel, pa: null, pb: null, fl: '' };
    N.set(k, n); return n;
  };
  const me = { k: '*', eu: true, f: G.me.first, l: G.me.last, g: G.me.g, av: G.me.av, b: G.birthYear, d: G.dead ? G.year : null, morto: !!G.dead, age: G.me.age, job: '', pa: null, pb: null, fl: '' };
  N.set('*', me);
  const F = G.npcs.filter(p => p && p.rel !== 'pet' && (FAMI.has(p.rel) || p.arL));
  F.forEach(novo);
  const gen = new Set(); for (const p of F) if (p.otherParent) gen.add(p.otherParent);
  for (const p of G.npcs) if (gen.has(p.id)) novo(p);
  for (const s of a.p) { const n = dec(s); if (!N.has(n.k)) { if (n.d == null && n.b != null) { const v = 76 + hash(n.k) % 19; if (G.year - n.b > v) n.d = n.b + v; } n.morto = n.d != null; n.age = n.b == null ? null : (n.d ?? G.year) - n.b; N.set(n.k, n); } }
  for (const l of a.l) { const n = N.get(l.k); if (n) { n.v = l; if (n.b == null) { n.b = l.y0; n.d = l.y1; n.morto = true; } } }
  const by = rel => F.filter(p => p.rel === rel).map(p => N.get(K(p.id)));
  // vínculos guardados
  const vinc = new Set();
  for (const n of N.values()) {
    const L = n.arq ? n : n.p && n.p.arL ? parseL(n.p.arL) : null; if (!L) continue;
    vinc.add(n.k);
    n.pa = L.pa; n.pb = L.pb; if (!n.arq) { n.sb = L.sb; n.fl = L.fl; }
    for (const s of L.sp) uni(n.k, s.replace(/^[~=]/, ''), { nc: s[0] === '=', ex: s[0] === '~' || (s === '*' && !!n.p && /^ex/.test(n.p.rel)) }); // casou antes de herdar e descasou depois
  }
  // pais
  const M = by('pai').concat(by('mae')).sort((x, y) => (x.g === y.g ? 0 : x.g === 'm' ? -1 : 1)).slice(0, 2);
  if (M[0]) me.pa = M[0].k; if (M[1]) me.pb = M[1].k;
  if (M.length === 2 && !U.some(u => (u.a === M[0].k && u.b === M[1].k) || (u.a === M[1].k && u.b === M[0].k))) uni(M[0].k, M[1].k, { ex: !!(flag('parentsDivorced') || M.some(m => m.p && m.p.away)) });
  // avós: os sem lado vão completando a mãe e depois o pai
  const ganchos = new Set(); for (const n of N.values()) { if (n.pa) ganchos.add(n.pa); if (n.pb) ganchos.add(n.pb); }
  const casa = M.slice().reverse();
  for (const v of by('avo')) {
    if (ganchos.has(v.k)) continue;
    const t = casa.find(m => !m.pa || !m.pb); if (!t) { v.solto = true; continue; }
    if (!t.pa) t.pa = v.k; else t.pb = v.k;
  }
  for (const n of by('irmao')) if (!vinc.has(n.k)) {
    if (n.p.rlHalf) { const f = M.find(m => m.p.rel === 'pai') || M[0]; n.pa = f ? f.k : null; n.meio = true; } else { n.pa = me.pa; n.pb = me.pb; }
    if (!n.pa && !n.pb) n.sb = '*';
  }
  // você
  for (const r of PAR) for (const n of by(r)) uni('*', n.k, { ex: false, nc: r !== 'conjuge' });
  const adot = new Set((G.moments || []).filter(m => /^Adotou (o filho|a filha)/.test(m.t || '') && m.pid).map(m => K(m.pid)));
  for (const n of by('filho')) {
    if (!vinc.has(n.k)) { n.pa = '*'; n.pb = n.p.otherParent && N.has(K(n.p.otherParent)) ? K(n.p.otherParent) : null; }
    else if (n.p.otherParent && !has(n.pb) && N.has(K(n.p.otherParent))) n.pb = K(n.p.otherParent);
    if (adot.has(n.k) && !marca(n.fl, 'a')) n.fl = 'a';
  }
  for (const n of by('genro')) if (n.p.kdOf && has(K(n.p.kdOf))) uni(K(n.p.kdOf), n.k); else n.some = true;
  const parDe = k => { const u = U.find(z => !z.ex && (z.a === k || z.b === k)); return u ? (u.a === k ? u.b : u.a) : null; };
  for (const n of by('neto')) if (!vinc.has(n.k)) {
    let pk = n.p.parentId ? K(n.p.parentId) : null;
    if (!has(pk)) { const t = by('filho').filter(f => f.b != null && n.b != null && n.b - f.b >= 16)[0] || by('filho')[0]; pk = t ? t.k : null; n.vg = true; }
    n.pa = pk; n.pb = n.p.otherParent && has(K(n.p.otherParent)) ? K(n.p.otherParent) : null;
    if (n.p.adopt) n.fl = 'a';
  }
  // cunhados e sobrinhos
  for (const n of by('cunhado')) {
    if (n.p.rlInlawOf) { n.some = true; const s = by('sogro').filter(x => x.p.rlInlawOf === n.p.rlInlawOf); n.pa = s[0] ? s[0].k : null; n.pb = s[1] ? s[1].k : null; if (!s.length) n.sb = K(n.p.rlInlawOf); continue; }
    const d = n.p.cunhadoOf ? K(n.p.cunhadoOf) : n.p.arS || null;
    if (has(d)) { uni(d, n.k); continue; }
    if (vinc.has(n.k)) continue;
    const t = by('irmao').filter(i => i.p.married && !parDe(i.k)).sort((x, y) => Math.abs((x.b || 0) - (n.b || 0)) - Math.abs((y.b || 0) - (n.b || 0)))[0];
    if (t) uni(t.k, n.k, { vg: true }); else n.some = true;
  }
  for (const n of by('sobrinho')) if (!vinc.has(n.k)) {
    let d = n.p.ofSib ? K(n.p.ofSib) : n.p.arP || (n.p.ryParent ? K(n.p.ryParent) : null);
    if (!has(d)) { const t = by('irmao').filter(i => i.b != null && n.b != null && n.b - i.b >= 16).sort((x, y) => (y.p.married ? 1 : 0) - (x.p.married ? 1 : 0) || (x.l === n.l ? -1 : 0))[0]; d = t ? t.k : null; n.vg = true; }
    if (!d) { n.some = true; continue; }
    n.pa = d; n.pb = parDe(d);
  }
  // sogros: existem para virar avós do próximo, mas não ocupam lugar na árvore
  for (const n of by('sogro')) { n.some = true; const c = N.get(K(n.p.rlInlawOf)); if (c && !vinc.has(c.k)) { if (!c.pa) c.pa = n.k; else if (!c.pb && c.pa !== n.k) c.pb = n.k; } }
  for (const n of by('padrasto')) if (!U.some(u => u.a === n.k || u.b === n.k)) { const t = M.find(m => !m.morto) || M[1] || M[0]; if (t) uni(t.k, n.k); else n.some = true; }
  for (const n of by('enteado')) if (!vinc.has(n.k)) { n.pa = parDe('*'); if (!n.pa) n.some = true; }
  // tios e primos sem endereço certo
  for (const n of by('tio')) if (!has(n.pa) && !has(n.pb) && !has(n.sb) && !U.some(u => u.a === n.k || u.b === n.k)) { const t = M.find(m => m.l === n.l) || M[1] || M[0]; if (t) { n.sb = t.k; n.vg = true; } else n.some = true; }
  const pr = by('primo').filter(n => !has(n.pa) && !has(n.pb));
  if (pr.length) {
    const t = M.find(m => pr.some(p => p.l === m.l)) || M[0] || M[1];
    if (!t) pr.forEach(n => { n.some = true; });
    else { N.set('?tio', { k: '?tio', fan: true, f: 'Alguém', l: '', g: 'm', b: null, d: null, age: 50, job: '', pa: null, pb: null, sb: t.k, vg: true, fl: '' }); pr.forEach(n => { n.pa = '?tio'; n.vg = true; }); }
  }
  // bisnetos
  (a.s.bz || []).forEach((z, i) => { const dono = has(z[3]) ? z[3] : (by('neto').filter(x => x.b != null && z[2] - x.b >= 16)[0] || {}).k; if (dono) N.set('b' + i, { k: 'b' + i, bis: true, f: z[0], l: (N.get(dono) || {}).l || G.me.last, g: z[1], b: z[2], d: null, age: Math.max(0, G.year - z[2]), job: '', pa: dono, pb: parDe(dono), fl: '' }); });
  // limpeza e uniões que nascem dos filhos
  const EXR = new Set(['ex', 'excon', 'conhecido', 'inimigo', 'amigo', 'melhoramigo', 'colega', 'amante']);
  for (const n of N.values()) {
    if (!has(n.pa)) n.pa = null; if (!has(n.pb)) n.pb = null; if (n.sb && !has(n.sb)) n.sb = null;
    if (!n.pa && n.pb) { n.pa = n.pb; n.pb = null; } if (n.pa && n.pa === n.pb) n.pb = null;
  }
  for (let i = U.length - 1; i >= 0; i--) if (!has(U[i].a) || !has(U[i].b)) U.splice(i, 1);
  for (const n of N.values()) if (n.pa && n.pb) {
    const x = N.get(n.pa), y = N.get(n.pb);
    if (!U.some(u => (u.a === n.pa && u.b === n.pb) || (u.a === n.pb && u.b === n.pa))) uni(n.pa, n.pb, { ex: [x, y].some(z => z.p && EXR.has(z.p.rel)) });
  }
  const g = { G, N, U, me };
  g.kids = (x, y) => [...N.values()].filter(n => (n.pa === x && (n.pb || null) === (y || null)) || (n.pb === x && n.pa === y && y));
  g.filhos = k => [...N.values()].filter(n => n.pa === k || n.pb === k);
  g.pares = k => U.filter(u => u.a === k || u.b === k).map(u => ({ k: u.a === k ? u.b : u.a, ex: u.ex, vg: u.vg, nc: u.nc }));
  return g;
};
AR.build = build;

// parentesco por distância até o antepassado comum
const sobe = (g, k0) => { const D = new Map([[k0, 0]]), q = [k0]; while (q.length) { const k = q.shift(), n = g.N.get(k); for (const z of [n.pa, n.pb]) if (z && !D.has(z) && D.size < 400) { D.set(z, D.get(k) + 1); q.push(z); } } return D; };
const sangue = (g, k, raiz = '*') => {
  g._up = g._up || {}; const A = g._up[raiz] || (g._up[raiz] = sobe(g, raiz)), C = sobe(g, k);
  let m = null; for (const [z, b] of C) if (A.has(z)) { const a = A.get(z); if (!m || a + b < m.a + m.b) m = { a, b, z }; }
  if (m) return m;
  const n = g.N.get(k); if (n && n.sb) { const s = n.sb === raiz ? { a: 0, b: 0 } : sangue(g, n.sb, raiz); if (s && s.b === 0) return { a: s.a + 1, b: 1 }; }
  if (n && n.pa) { const q = g.N.get(n.pa); if (q && q.sb) { const s = sangue(g, q.k, raiz); if (s) return { a: s.a, b: s.b + 1 }; } }
  return null;
};
const nomeRel = (a, b, g) => {
  const f = (m, w) => (g === 'f' ? w : m);
  if (b === 0) return ['', f('Pai', 'Mãe'), f('Avô', 'Avó'), f('Bisavô', 'Bisavó'), f('Tataravô', 'Tataravó')][a] || f('Antepassado', 'Antepassada');
  if (a === 0) return ['', f('Filho', 'Filha'), f('Neto', 'Neta'), f('Bisneto', 'Bisneta'), f('Tataraneto', 'Tataraneta')][b] || f('Descendente', 'Descendente');
  if (b === 1) return ['', f('Irmão', 'Irmã'), f('Tio', 'Tia'), f('Tio-avô', 'Tia-avó')][a] || f('Tio-bisavô', 'Tia-bisavó');
  if (a === 1) return ['', '', f('Sobrinho', 'Sobrinha'), f('Sobrinho-neto', 'Sobrinha-neta')][b] || 'Parente';
  if (a === 2 && b === 2) return f('Primo', 'Prima');
  return a + b <= 6 ? f('Primo distante', 'Prima distante') : 'Parente';
};
const rel = (g, k) => {
  const n = g.N.get(k); if (!n) return ''; if (n.eu) return 'Você';
  if (n._rel) return n._rel;
  const S = sangue(g, k); let r = '';
  if (S) {
    r = nomeRel(S.a, S.b, n.g);
    if (S.a === 1 && S.b === 1) { const m = g.me, c = [n.pa, n.pb].filter(z => z && (z === m.pa || z === m.pb)).length; if (n.meio || (n.p && n.p.rlHalf) || (c === 1 && n.pa && n.pb && m.pa && m.pb)) r = gk(n.g, 'Meio-irmão', 'Meia-irmã'); }
    if (n.fan) r = 'Tio ou tia';
  } else {
    const P = g.pares(k), eu = P.find(p => p.k === '*');
    if (eu) {
      if (!eu.ex && n.p && PAR.includes(n.p.rel)) r = B.relName(n.p);
      else { const c = g.kids('*', k)[0]; r = c ? `${gk(n.g, 'Pai', 'Mãe')} de ${c.f}` : gk(n.g, 'Ex', 'Ex'); }
    } else for (const p of P) {
      const s = sangue(g, p.k); if (!s) continue; const o = g.N.get(p.k);
      r = s.a === 1 && s.b === 0 ? gk(n.g, 'Padrasto', 'Madrasta') : s.a === 1 && s.b === 1 ? gk(n.g, 'Cunhado', 'Cunhada') : s.a === 0 && s.b === 1 ? gk(n.g, 'Genro', 'Nora') : s.a === 2 && s.b === 1 ? gk(n.g, 'Tio', 'Tia') : `${p.ex ? 'Ex' : gk(n.g, 'Marido', 'Esposa')} de ${o.f}`;
      if (p.ex && !/^Ex /.test(r)) { const c = g.kids(p.k, k)[0]; r = c ? `${gk(n.g, 'Pai', 'Mãe')} de ${c.f}` : `Ex de ${o.f}`; }
      break;
    }
    if (!r && n.p) r = B.relName(n.p);
  }
  return (n._rel = r || 'Parente');
};
AR.rel = rel;
const anosDe = n => (n.b == null ? (n.morto ? 'in memoriam' : '') : n.morto || n.d ? `${n.b} a ${n.d}` : `${B.anos(Math.max(0, n.age | 0))}`);

// ======================================================================
// 3. O DESENHO: cada galho empurra o vizinho só o necessário
// ======================================================================
const GW = 80, GH = 142, AV = 58, GAP = 12;
const layout = (g, o = {}) => {
  const { N } = g, me = g.me;
  const bl = () => ({ n: [], mi: {}, ma: {} });
  const put = (b, k, x, r) => { b.n.push({ k, x, r }); b.mi[r] = Math.min(b.mi[r] ?? 1e9, x); b.ma[r] = Math.max(b.ma[r] ?? -1e9, x); };
  const mv = (b, d) => { if (!d) return b; for (const z of b.n) z.x += d; for (const r in b.mi) { b.mi[r] += d; b.ma[r] += d; } return b; };
  const junta = (a, b) => { for (const z of b.n) put(a, z.k, z.x, z.r); return a; };
  const falta = (a, b, gap) => { let m = -1e9; for (const r in b.mi) if (a.ma[r] != null) m = Math.max(m, a.ma[r] + GW + gap - b.mi[r]); return m; };
  const pack = (L, gap = 0) => { const a = bl(); L.forEach((b, i) => { if (i) mv(b, falta(a, b, gap)); junta(a, b); }); return a; };
  const visto = new Set(), ok = k => k && N.has(k) && !N.get(k).some;
  const idade = (x, y) => (N.get(x).b ?? 9999) - (N.get(y).b ?? 9999);
  const filhosDe = (x, y) => g.kids(x, y).filter(n => ok(n.k) && !visto.has(n.k)).map(n => n.k).sort(idade);
  const paresDe = k => g.pares(k).filter(p => ok(p.k) && !visto.has(p.k));
  // uma pessoa, seus pares e tudo que vem abaixo
  const linha = (seq, r) => { const b = bl(); seq.forEach((k, i) => put(b, k, i * GW, r)); return b; };
  const comFilhos = (seq, grupos, r, raso) => { // grupos: [{ x: índice do ponto de queda, ks }]
    const top = linha(seq, r); if (raso) return top;
    const G2 = grupos.map(q => ({ q, ks: q.ks.filter(k => !visto.has(k)) })).filter(q => q.ks.length);
    G2.forEach(z => z.ks.forEach(k => visto.add(k)));
    if (!G2.length) return top;
    const bs = G2.map(z => { const b = pack(z.ks.map(k => desce(k, r + 1))); const h = z.ks.map(k => b.n.find(q => q.k === k).x); b.c = () => { const xs = z.ks.map(k => b.n.find(q => q.k === k).x); return (Math.min(...xs) + Math.max(...xs)) / 2; }; return b; });
    bs.forEach((b, i) => { if (i) { const ac = bl(); bs.slice(0, i).forEach(z => junta(ac, z)); mv(b, falta(ac, b, GAP)); } });
    const alvo = bs.reduce((s, b) => s + b.c(), 0) / bs.length, dx = G2.reduce((s, z) => s + z.q.x * GW, 0) / G2.length;
    mv(top, alvo - dx); bs.forEach(b => junta(top, b));
    return top;
  };
  const desce = (k, r, raso) => {
    visto.add(k);
    const P = paresDe(k).sort((a, b) => (b.ex ? 1 : 0) - (a.ex ? 1 : 0)), main = P.length && !P[P.length - 1].ex ? P.pop() : null;
    P.forEach(p => visto.add(p.k)); if (main) visto.add(main.k);
    const seq = [...P.map(p => p.k), k, ...(main ? [main.k] : [])], ik = P.length;
    const grupos = P.map((p, i) => ({ x: i + 0.5, ks: filhosDe(k, p.k) }));
    grupos.push({ x: ik, ks: filhosDe(k, null) }); if (main) grupos.push({ x: ik + 0.5, ks: filhosDe(k, main.k) });
    return comFilhos(seq, grupos, r, raso);
  };
  // casal de cima: [outros pares de P] P Q [outros pares de Q]
  const casal = (p, q) => {
    [p, q].forEach(z => z && visto.add(z));
    const op = p ? paresDe(p).map(z => z.k) : []; op.forEach(z => visto.add(z));
    const oq = q ? paresDe(q).map(z => z.k) : []; oq.forEach(z => visto.add(z));
    const seq = [...op, p, ...(q ? [q] : []), ...oq], ip = op.length, gr = [];
    op.forEach((z, i) => gr.push({ x: i + 0.5, ks: filhosDe(p, z) })); gr.push({ x: ip, ks: filhosDe(p, null) });
    if (q) { gr.push({ x: ip + 0.5, ks: filhosDe(p, q), meio: true }); gr.push({ x: ip + 1, ks: filhosDe(q, null) }); oq.forEach((z, i) => gr.push({ x: ip + 1.5 + i, ks: filhosDe(q, z) })); }
    return { seq, gr, ip };
  };
  const dupla = n => { const P = [n.pa, n.pb].filter(ok); return P.sort((x, y) => (N.get(x).g === N.get(y).g ? 0 : N.get(x).g === 'm' ? -1 : 1)); };
  const vagos = k => [...N.values()].filter(n => n.sb === k && ok(n.k) && !visto.has(n.k)).map(n => n.k);
  // tudo que fica acima e ao lado de x (que está em 0)
  const cima = (xk, r, lado, limite) => {
    const n = N.get(xk), P = dupla(n), out = bl();
    let seq = null, sibs = [];
    if (P.length) { const c = casal(P[0], P[1]); seq = c; sibs = c.gr.flatMap(z => z.ks).filter(k => k !== xk && !visto.has(k)); }
    sibs = [...new Set(sibs.concat(vagos(xk)))]; sibs.forEach(k => visto.add(k)); sibs.sort(idade);
    let c0 = 0;
    if (sibs.length) {
      const S = pack(sibs.map(k => desce(k, r, r <= -2)));
      let d = -1e9;
      if (lado === 'L') { d = 1e9; for (const z in S.ma) { const l = limite && limite.mi[z] != null ? limite.mi[z] : z == r ? 0 : null; if (l != null) d = Math.min(d, l - GW - GAP / 2 - S.ma[z]); } }
      else for (const z in S.mi) { const l = limite && limite.ma[z] != null ? limite.ma[z] : z == r ? 0 : null; if (l != null) d = Math.max(d, l + GW + GAP / 2 - S.mi[z]); }
      mv(S, d); junta(out, S);
      const h = S.n.filter(z => sibs.includes(z.k) && z.r === r && !N.get(z.k).sb).map(z => z.x).concat([0]); c0 = (Math.min(...h) + Math.max(...h)) / 2;
    }
    if (seq) {
      const top = linha(seq.seq, r - 1); mv(top, c0 - (P.length > 1 ? seq.ip + 0.5 : seq.ip) * GW);
      const xs = P.map(k => top.n.find(z => z.k === k).x);
      const L = P[0] ? relativo(cima(P[0], r - 1, 'L', rel0(top, xs[0])), xs[0]) : null, R = P[1] ? relativo(cima(P[1], r - 1, 'R', rel0(top, xs[1])), xs[1]) : null;
      if (L && R) { const f = falta(L, R, GAP); if (f > 0) { mv(L, -f / 2); mv(R, f / 2); } }
      junta(out, top); if (L) junta(out, L); if (R) junta(out, R);
    } else if (g.q && g.q.has(xk)) { const q = '?' + xk; N.set(q, { k: q, q: xk, f: '?', l: '', g: 'm' }); put(out, q, 0, r - 1); }
    return out;
  };
  const relativo = (b, x) => mv(b, x), rel0 = (b, x) => { const z = { mi: {}, ma: {} }; for (const r in b.mi) { z.mi[r] = b.mi[r] - x; z.ma[r] = b.ma[r] - x; } return z; };

  const P = dupla(me); let A;
  if (P.length) {
    const c = casal(P[0], P[1]), jun = c.gr.find(z => z.meio) || c.gr.find(z => z.x === c.ip); // você entra no grupo certo mesmo se faltar vínculo
    if (!c.gr.some(z => z.ks.includes('*'))) jun.ks.push('*');
    const vg = vagos('*'); vg.forEach(k => { if (!c.gr.some(z => z.ks.includes(k))) jun.ks.push(k); }); jun.ks.sort(idade);
    A = comFilhos(c.seq, c.gr, -1);
    const xs = P.map(k => A.n.find(z => z.k === k).x);
    const L = relativo(cima(P[0], -1, 'L', rel0(A, xs[0])), xs[0]), R = P[1] ? relativo(cima(P[1], -1, 'R', rel0(A, xs[1])), xs[1]) : null;
    if (R) { const f = falta(L, R, GAP); if (f > 0) { mv(L, -f / 2); mv(R, f / 2); } }
    junta(A, L); if (R) junta(A, R);
  } else { A = bl(); const vg = vagos('*'); vg.forEach(k => visto.add(k)); junta(A, pack([...vg.map(k => desce(k, 0)), desce('*', 0)])); junta(A, relativo(cima('*', 0, 'L', null), A.n.find(z => z.k === '*').x)); }
  // coordenadas finais
  const rs = A.n.map(z => z.r), r0 = Math.min(...rs), r1 = Math.max(...rs), x0 = Math.min(...A.n.map(z => z.x)), x1 = Math.max(...A.n.map(z => z.x));
  const pos = new Map(); const PX = 60, PY = 26;
  for (const z of A.n) pos.set(z.k, { x: z.x - x0 + PX, y: (z.r - r0) * GH + PY, r: z.r });
  const W = x1 - x0 + PX * 2, H = (r1 - r0) * GH + PY + 104;
  // linhas
  // cor das linhas: um lado da família em verde, o outro em roxo, a sua casa em dourado
  const T = [], cy = AV / 2, casa = [P[0], P[1]].filter(Boolean), LD = new Map(); casa.forEach((k, i) => { for (const z of sobe(g, k).keys()) if (z !== k && !LD.has(z)) LD.set(z, i ? 'R' : 'L'); });
  const ladoDe = (k, i = 0) => { const n = N.get(k); if (!n || i > 9 || k === '*' || casa.includes(k)) return ''; return LD.get(k) || (n.pa || n.pb ? ladoDe(n.pa || n.pb, i + 1) : n.sb && casa.includes(n.sb) ? (n.sb === casa[1] ? 'R' : 'L') : n.sb ? ladoDe(n.sb, i + 1) : ''); };
  const quedas = [];
  for (const u of g.U) {
    const a = pos.get(u.a), b = pos.get(u.b); if (!a || !b || a.r !== b.r) continue;
    const e = a.x < b.x ? a : b, d = a.x < b.x ? b : a, longe = d.x - e.x > GW * 1.5, y = e.y + cy + (longe ? 13 : 0);
    const ks = g.kids(u.a, u.b).filter(n => pos.has(n.k));
    const meio = longe ? e.x + GW / 2 : (e.x + d.x) / 2;
    T.push({ d: `M${e.x} ${y}H${d.x}`, c: 'u' + (u.ex ? ' ex' : ''), ex: u.ex ? [meio, y] : null });
    if (ks.length) quedas.push({ x: meio, y, ks, r: a.r, l: ladoDe(u.a) || ladoDe(u.b) });
  }
  for (const n of N.values()) if (pos.has(n.k)) { const ks = g.kids(n.k, null).filter(z => pos.has(z.k)); if (ks.length) { const p = pos.get(n.k); quedas.push({ x: p.x, y: p.y + AV + 30, ks, r: p.r, l: ladoDe(n.k), so: true }); } if (n.q) { const p = pos.get(n.k), f = pos.get(n.q); T.push({ d: `M${p.x} ${p.y + AV + 4}V${f.y - 3}`, c: 'vg' }); } }
  const faixa = {};
  for (const q of quedas.sort((a, b) => a.x - b.x)) {
    const xs = q.ks.map(n => pos.get(n.k).x), mi = Math.min(q.x, ...xs), ma = Math.max(q.x, ...xs), F = faixa[q.r] = faixa[q.r] || [];
    let i = 0; while (F[i] && F[i].some(z => !(ma < z[0] - 4 || mi > z[1] + 4))) i++; (F[i] = F[i] || []).push([mi, ma]);
    const by = (q.r - r0) * GH + PY + 102 + lim(i, 0, 3) * 8;
    for (const n of q.ks) {
      const p = pos.get(n.k), x = p.x, y2 = p.y - 3, dx = x - q.x, s = Math.sign(dx), R = Math.min(10, Math.abs(dx) / 2, Math.max(2, (y2 - by) - 1));
      T.push({ d: Math.abs(dx) < 1.5 ? `M${q.x} ${q.y}V${y2}` : `M${q.x} ${q.y}V${by - R}Q${q.x} ${by} ${q.x + s * R} ${by}H${x - s * R}Q${x} ${by} ${x} ${by + R}V${y2}`, c: (n.vg ? 'vg ' : '') + (q.l === 'L' ? 'l' : q.l === 'R' ? 'r' : '') });
      if (marca(n.fl, 'a')) T.push({ ad: [x, y2 - 9] });
    }
  }
  for (const n of N.values()) if (n.sb && pos.has(n.k) && pos.has(n.sb) && !n.pa) { const a = pos.get(n.k), b = pos.get(n.sb); if (a.r === b.r) T.push({ d: `M${a.x} ${a.y - 3}V${a.y - 13}H${b.x}V${b.y - 3}`, c: 'vg' }); }
  return { pos, W, H, T, r0, r1, PY };
};
AR.layout = layout;

// quem ainda tem uma moldura vazia em cima (no máximo quatro)
const tetos = g => {
  const D = sobe(g, '*'), L = [];
  for (const [k, d] of D) { const n = g.N.get(k); if (d < 1 || d > 6 || n.pa || n.pb || n.some || marca(n.fl, 'm') || n.fan) continue; if (n.b != null && n.b < 1850) continue; L.push([k, d]); }
  return L.sort((a, b) => a[1] - b[1]).map(x => x[0]);
};
const grafo = (G = B.G, q = true) => { const g = build(G); g.t = tetos(g); g.q = new Set(q ? g.t.slice(0, 4) : []); return g; };
AR.grafo = grafo;

// ======================================================================
// 4. O QUE CADA VIDA DEIXOU: feitos, vida resumida, fama e lema
// ======================================================================
const real = G => { try { return B.netWorth(G) / (G.cpi || 1); } catch (e) { return 0; } };
const parente = p => p && p.rel !== 'pet' && FAMI.has(p.rel) && p.rel !== 'sogro' && !p.rlInlawOf;
const tagsDe = G => {
  const T = {}, f = G.flags || {}, c = G.career || {}, age = G.me.age, on = (k, v) => { if (v) T[k] = v === true ? 1 : v; };
  const t = fn => { try { fn(); } catch (e) { /* pacote ausente ou save antigo */ } };
  const nw = real(G), job = String((G.dead && G._arj) || '');
  t(() => { on('pres', f.president); on('copa', f.worldCup); on('mafia', f.godfather); on('fuga', f.escaped); on('loto', f.lotteryWin); on('esp', f.space); on('sonho', G.dreamDone); on('bbb', f.bbbWin); });
  t(() => on('rei', G.royal && (G.royal.st === 'monarch' || G.royal.wasMon)));
  t(() => { on('bola', c.fb && c.fb.stage && c.fb.stage !== 'base'); on('taca', c.fb && (c.fb.ballon || c.fb.titles >= 2)); });
  t(() => on('mus', c.music && (c.music.hits > 0 || c.music.fans > 20000)));
  t(() => on('cin', c.act && c.act.lvl >= 2));
  t(() => on('pol', c.pol && c.pol.terms > 0));
  t(() => on('fama', G.fame >= 60));
  t(() => on('espiao', G.spy && G.spy.missions > 0));
  t(() => on('cem', age >= 95 && age));
  t(() => on('livro', G.lv && (G.lv.b || []).some(b => b.st && b.st !== 'gav')));
  t(() => on('estudo', G.edu.level >= 5));
  t(() => on('farda', G.ml && (G.ml.yrs >= 3 || G.ml.st === 'reserva')));
  t(() => on('saude', /médic|cirurgi|enferm|dentist|psic[óo]|fisiot|veterin|parteir/i.test(job)));
  t(() => { on('rico', nw >= 4e6); on('duro', age >= 45 && nw < 3000); });
  t(() => on('bem', G.vo && G.vo.h >= 300));
  t(() => on('panela', G.cz && Object.values(G.cz.c || {}).reduce((s, x) => s + x, 0) >= 25));
  t(() => { on('prole', f.kids >= 4 && f.kids); on('cas', f.marriages >= 2 && f.marriages); on('div', f.divorces); on('solto', age >= 50 && !f.marriages && !G.npcs.some(p => PAR.includes(p.rel))); });
  t(() => on('loja', f.bizOpened > 0 || (G.mi && G.mi.n > 0)));
  t(() => { const n = G.assets.reduce((s, a) => s + (Array.isArray(a.hmRef) ? a.hmRef.length : 0), 0) + ((G.hm && Array.isArray(G.hm.ref) && G.hm.ref.length) || 0); on('obra', n >= 2 && n); });
  t(() => on('estrada', f.trips >= 8 || f.tr_mochila || (G.cd && (G.cd.morou || []).length >= 4)));
  t(() => { const n = G.npcs.filter(p => p.rel === 'pet').length; on('bicho', n >= 4 && n); });
  t(() => on('preso', G.record && G.record.length > 0));
  t(() => on('firme', G.job && G.job.yrs >= 25 && G.job.yrs));
  t(() => { on('santo', age >= 30 && G.karma >= 88); on('vilao', age >= 30 && G.karma <= 12); });
  t(() => { const n = G.npcs.filter(p => parente(p) && !PAR.includes(p.rel) && p.age >= 14 && p.bond < 18 && !p.away).length; on('briga', n >= 2 && n); });
  return T;
};
AR.tagsDe = tagsDe;
const tgStr = T => Object.keys(T).map(k => (T[k] === 1 ? k : k + ':' + T[k])).join(',');
const tgObj = s => { const T = {}; for (const x of String(s || '').split(',')) if (x) { const [k, v] = x.split(':'); T[k] = v ? +v : 1; } return T; };
const FEITO = ['pres', 'copa', 'rei', 'esp', 'mafia', 'bbb', 'loto', 'fuga', 'bola', 'mus', 'cin', 'pol', 'fama', 'livro', 'cem', 'farda', 'espiao', 'rico', 'bem', 'sonho', 'estudo', 'prole', 'saude', 'cas', 'panela', 'obra', 'loja', 'estrada', 'bicho', 'taca', 'preso', 'firme', 'vilao', 'santo', 'briga', 'div', 'duro', 'solto'];
const COMUM = ['nunca foi notícia e achava ótimo', 'sabia de cor o telefone da família inteira', 'tinha a risada mais alta do almoço de domingo', 'deixou uma gaveta de pilhas velhas e muita saudade', 'conhecia todo mundo da rua pelo nome, inclusive os cachorros', 'nunca chegou na hora e nunca perdeu nada por isso'];
const feitoTag = (t, n, g) => (X.TAG[t] ? X.TAG[t].f(n, g) : '');
const feito = (tg, g, sem) => { const T = typeof tg === 'string' ? tgObj(tg) : tg, k = FEITO.find(z => T[z]); return k ? feitoTag(k, T[k], g) : COMUM[hash(sem) % COMUM.length]; };
// a vida que acabou, em uma linha
const resumo = (old, k) => {
  const L = (old.dynasty && old.dynasty.lives) || [], T = tagsDe(old), c = String((old.dead && old.dead.cause) || '');
  const o = { k, y0: old.birthYear, y1: old.year, t: limpa(old._title || 'Vida simples'), i: old._titleIcon || '🌱', tg: tgStr(T), w: Math.round(real(old)), c: old.city, ca: limpa(c) };
  if (old._arj) o.j = limpa(old._arj);
  if (old.flags && old.flags.kids) o.n = old.flags.kids;
  if (old.flags && old.flags.marriages) o.m = old.flags.marriages;
  return o;
};
const sobren = G => (G.dynasty && G.dynasty.name) || G.me.last;
// vidas da família, a atual por último
const vidas = G => { const a = st(G), N = {}; for (const s of a.p) { const n = dec(s); N[n.k] = n; } for (const p of G.npcs) N[K(p.id)] = N[K(p.id)] || { f: p.first, g: p.g }; return a.l.map(l => ({ l, T: tgObj(l.tg), f: (N[l.k] || {}).f || '?', g: (N[l.k] || {}).g || 'm', k: l.k })).concat([{ eu: true, T: tagsDe(G), f: 'Você', g: G.me.g, k: '*' }]); };
const pontos = (V, id) => { const k = X.FAMA[id].k; let s = 0, n = 0; for (const v of V) { let q = 0; for (const t in k) if (v.T[t]) q = Math.max(q, k[t]); if (q) { n++; s += v.eu ? q : q * 0.85; } } return s + (n > 1 ? 0.4 * (n - 1) : 0); };
const famaDe = G => {
  const s = st(G).s, V = vidas(G); let m = null;
  for (const id in X.FAMA) { const p = pontos(V, id); if (p >= 0.6 && (!m || p > m.p)) m = { id, p }; }
  if (s.fm && X.FAMA[s.fm]) { const p0 = pontos(V, s.fm); if (p0 >= 0.45 && (!m || m.p < p0 + 0.3)) return s.fm; }
  return m ? m.id : null;
};
const SEMFAMA = ['com a ficha em branco, por enquanto', 'que a rua ainda está estudando', 'que chegaram agora e já pediram a senha do Wi-Fi'];
const famaTxt = G => { const f = famaDe(G); return f ? X.FAMA[f].t : SEMFAMA[hash(sobren(G)) % SEMFAMA.length]; };
const osS = G => `Os ${sobren(G)}`;
const lema = G => { const s = st(G).s; if (s.lm) return s.lm; const f = famaDe(G), h = hash(sobren(G)); return f ? X.FAMA[f].lm[h % 2] : X.LEMA0[h % X.LEMA0.length]; };
// símbolos: um por conquista, com quem ganhou
const simbolos = G => { const out = []; for (const v of vidas(G)) for (const t of FEITO) if (v.T[t] && X.TAG[t] && X.TAG[t].y) { const y = X.TAG[t].y, o = out.find(z => z.y === y[0]); if (o) o.q.includes(v.f) || o.q.push(v.f); else out.push({ y: y[0], n: y[1], t, v, q: [v.f] }); } return out.sort((a, b) => FEITO.indexOf(a.t) - FEITO.indexOf(b.t)); };

// ======================================================================
// 5. BRASÃO
// ======================================================================
const PAL = [['#14a39a', '#0c6b65'], ['#e4483c', '#a92c22'], ['#3f6be0', '#27479f'], ['#7d4fd6', '#54309c'], ['#2f8f4e', '#1d6234'], ['#d9811b', '#9c5608'], ['#b83472', '#7f1f4c'], ['#3a3358', '#5b5187']];
const TIMBRE = [
  ['um chinelo', '<path d="M8 2q8-1 8 6 0 4-1 7-1 7-4 7t-4-6Q4 4 8 2z" fill="#ffd35c" stroke="#1e1b2e" stroke-width="1.500"/><path d="M7 11q1-5 4-5 4 0 4 5" fill="none" stroke="#e4483c" stroke-width="2"/>'],
  ['uma garrafa térmica', '<rect x="7" y="7" width="10" height="15" rx="2" fill="#e4483c" stroke="#1e1b2e" stroke-width="1.500"/><rect x="8.500" y="2" width="7" height="5" rx="1.500" fill="#fff6df" stroke="#1e1b2e" stroke-width="1.500"/><path d="M17 10q4 0 4 4t-4 4" fill="none" stroke="#1e1b2e" stroke-width="1.800"/><path d="M7 13h10" stroke="#fff6df" stroke-width="2"/>'],
  ['uma galinha', '<path d="M3 11q3 2 6 0 1-7 6-7 3 0 3 4l3 1-3 2q0 9-8 9T3 11z" fill="#fff6df" stroke="#1e1b2e" stroke-width="1.500"/><path d="M13 4q0-3 2-2 1-2 2 0 2 0 1 3" fill="#e4483c"/><circle cx="15.500" cy="7" r="1" fill="#1e1b2e"/><path d="M9 20v3M12 20v3" stroke="#d9811b" stroke-width="1.600"/>'],
  ['um abacaxi', '<ellipse cx="12" cy="15" rx="6" ry="7.500" fill="#ffc83d" stroke="#1e1b2e" stroke-width="1.500"/><path d="M8 11l8 8M7 15l6 6M11 9l7 7M16 11l-8 8M17 15l-6 6M13 9l-7 7" stroke="#b0740a" stroke-width=".8"/><path d="M12 8Q7 6 7 1q3 1 5 4 2-3 5-4 0 5-5 7z" fill="#2f8f4e" stroke="#1e1b2e" stroke-width="1.200"/>'],
  ['um guarda-chuva', '<path d="M2 12Q3 2 12 2t10 10q-2.500-2-5 0-2.500-2-5 0-2.500-2-5 0-2.500-2-5 0z" fill="#7d4fd6" stroke="#1e1b2e" stroke-width="1.500"/><path d="M12 11v8q0 3-3 3-2 0-2-2" fill="none" stroke="#1e1b2e" stroke-width="1.800"/>'],
  ['uma cuscuzeira', '<path d="M6 10h12l-1.500 11h-9z" fill="#b9c4cf" stroke="#1e1b2e" stroke-width="1.500"/><path d="M5 10q0-6 7-6t7 6z" fill="#dfe6ec" stroke="#1e1b2e" stroke-width="1.500"/><circle cx="12" cy="3" r="1.700" fill="#1e1b2e"/><path d="M18 13h3v4h-3.500" fill="none" stroke="#1e1b2e" stroke-width="1.500"/>']
];
let UIDB = 0;
const glifo = (y, x, z, s, c, d) => `<g transform="translate(${x - 12 * s} ${z - 12 * s}) scale(${s})">${(X.SIMB[y] || X.SIMB.casa)(c, d)}</g>`;
const POSB = { 0: [], 1: [[100, 142, 2.7]], 2: [[58, 84, 2.2], [142, 84, 2.2]], 3: [[57, 76, 2.1], [143, 76, 2.1], [100, 172, 1.9]], 4: [[57, 72, 2.05], [143, 72, 2.05], [62, 140, 1.8], [138, 140, 1.8]], 5: [[57, 72, 2.05], [143, 72, 2.05], [58, 132, 1.75], [142, 132, 1.75], [100, 178, 1.6]] };
const brasao = (G, o = {}) => {
  const S = sobren(G), h = hash(S) + (st(G).s.sd || 0) * 7919, P = PAL[h % PAL.length], dv = Math.floor(h / 8) % 6, tb = TIMBRE[Math.floor(h / 48) % TIMBRE.length];
  const sy = (o.sy || simbolos(G)).slice(0, 5), id = 'arb' + (++UIDB), cr = '#fff6df', ps = POSB[sy.length], R = sy.length === 0 ? [100, 118, 42] : sy.length === 1 ? [100, 76, 27] : sy.length === 2 ? [100, 142, 27] : [100, 106 + (sy.length === 3 ? 10 : 0), 23];
  const D = ['M100 30h84v90q0 62-84 98z', 'M16 118h168q0 64-84 100-84-36-84-100z', 'M16 30h34l134 128q-10 20-24 32L16 52z', 'M100 30h84v88H16q0 64 84 100z', 'M16 170L100 96l84 74q-20 32-84 48-64-16-84-48z', ''][dv];
  return `<svg class="ar-br" viewBox="0 -18 200 ${o.nu ? 242 : 268}" role="img" aria-label="Brasão da família ${esc(S)}${sy.length ? ': ' + esc(lista(sy.map(z => z.n))) : ''}">
<defs><clipPath id="${id}"><path d="M16 30H184V118Q184 182 100 218 16 182 16 118Z"/></clipPath></defs>
<g clip-path="url(#${id})"><path d="M10 24h180v200H10z" fill="${P[0]}"/>${D ? `<path d="${D}" fill="${P[1]}"/>` : `<path d="M16 30H184V118Q184 182 100 218 16 182 16 118Z" fill="none" stroke="${P[1]}" stroke-width="26"/>`}</g>
<path d="M16 30H184V118Q184 182 100 218 16 182 16 118Z" fill="none" stroke="#1e1b2e" stroke-width="7" stroke-linejoin="round"/>
<path d="M22 36H178V118Q178 177 100 211 22 177 22 118Z" fill="none" stroke="#ffd35c" stroke-width="2.500"/>
${sy.map((z, i) => glifo(z.y, ps[i][0], ps[i][1], ps[i][2], cr, P[1])).join('')}
<circle cx="${R[0]}" cy="${R[1]}" r="${R[2]}" fill="#ffd35c" stroke="#1e1b2e" stroke-width="4"/><text x="${R[0]}" y="${R[1] + R[2] * 0.42}" text-anchor="middle" font-size="${R[2] * 1.2}" font-weight="700" fill="#1e1b2e" style="font-family:var(--f-t)">${esc(S.charAt(0))}</text>
<g transform="translate(77 -16) scale(1.92)">${tb[1]}</g>
${o.nu ? '' : `<path d="M8 214l22-6v28l-22 6 7-14zM192 214l-22-6v28l22 6-7-14z" fill="#d9a521" stroke="#1e1b2e" stroke-width="3" stroke-linejoin="round"/><path d="M24 206h152v30H24z" fill="#ffd35c" stroke="#1e1b2e" stroke-width="3.500" stroke-linejoin="round"/><text x="100" y="${227}" text-anchor="middle" font-size="${lim(210 / Math.max(6, S.length), 9, 17)}" font-weight="700" fill="#1e1b2e" style="font-family:var(--f-t)">${esc(S.toUpperCase())}</text>`}</svg>`;
};
const timbre = G => { const h = hash(sobren(G)) + (st(G).s.sd || 0) * 7919; return TIMBRE[Math.floor(h / 48) % TIMBRE.length][0]; };
AR.brasao = brasao;

// ======================================================================
// 6. LENDA E TRADIÇÃO
// ======================================================================
const livre = G => !G.prison && !(G.space && G.space.away);
const vivos = G => G.npcs.filter(p => p.alive && parente(p) && !p.away);
const contador = G => vivos(G).filter(p => ['avo', 'tio', 'mae', 'pai', 'padrasto'].includes(p.rel) && p.age >= 45 && p.age > G.me.age).sort((a, b) => b.age - a.age)[0] || vivos(G).filter(p => ['irmao', 'primo', 'cunhado'].includes(p.rel) && p.age >= 50).sort((a, b) => b.age - a.age)[0] || null;
const seu = p => `${gk(p.g, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${p.first}`;
const criaLenda = G => {
  const a = st(G), s = a.s, lo = s.lo || [], V = vidas(G).filter(v => !v.eu).slice(-3).reverse();
  for (const v of V) { const t = X.LORD.find(z => v.T[z] && X.LENDA[z] && !lo.includes(z)); if (t) return (s.ld = { id: t, k: v.k, n: v.f, g: v.g, v: 0, y0: G.year }); }
  if (V[0] && !lo.includes('vida')) return (s.ld = { id: 'vida', k: V[0].k, n: V[0].f, g: V[0].g, v: 0, y0: G.year });
  const g = build(G), D = sobe(g, '*'), P = [...D].filter(([k, d]) => d >= 2 && g.N.get(k).f && !marca(g.N.get(k).fl, 'm')).sort((x, y) => y[1] - x[1]).map(x => g.N.get(x[0]));
  const L = X.LENDA0.filter(k => !lo.includes(k) && (!X.LENDA[k].br || s.or === 'BR')); if (!P.length || !L.length) return null;
  const h = hash(sobren(G) + (P[0].k)), n = P[h % P.length];
  return (s.ld = { id: L[h % L.length], k: n.k, n: n.f, g: n.g, v: 0, y0: G.year });
};
const lenda = G => { const s = st(G).s; if (s.ld && X.LENDA[s.ld.id]) return s.ld; return G.me.age >= 5 ? criaLenda(G) : null; };
const lendaTxt = (G, d = lenda(G)) => (d ? X.LENDA[d.id].v[lim(d.v, 0, 3)]({ n: d.n, g: d.g, e: gk(d.g, 'ele', 'ela'), S: sobren(G) }) : '');
const cresce = G => { const s = st(G).s, d = lenda(G); if (!d) return false; if (d.v < 3) { d.v++; d.vy = G.year; return true; } return false; };
const tradDe = G => { const t = st(G).s.tr; return t && X.TRAD[t.id] ? t : null; };

// ======================================================================
// 7. PASSAGEM DE GERAÇÃO: quem some do jogo fica na árvore
// ======================================================================
const linkNpc = (p, o) => { const L = parseL(p.arL); Object.assign(L, o); p.arL = [L.pa || '', L.pb || '', L.sp.join(','), L.sb || '', L.fl || ''].join('|').replace(/\|+$/, '') || '|'; };
const poda = G => {
  const a = st(G), g = build(G), D = sobe(g, '*');
  const nota = n => {
    const k = n.k; if (D.has(k)) return 0;
    const S = sangue(g, k);
    if (S) return S.a === 0 ? 1 : S.b === 1 ? (S.a <= 3 ? 1 + S.a : 99) : S.a === 1 ? 3 : S.a === 2 && S.b === 2 ? 6 : 99;
    for (const p of g.pares(k)) { const s = sangue(g, p.k); if (s) return s.b === 0 ? (s.a <= 2 ? 3 : g.kids(k, p.k).length ? 4 : 99) : s.b === 1 && s.a <= 2 ? 5 : s.a === 0 ? 2 : 99; }
    return 99;
  };
  let L = a.p.map(s => { const n = g.N.get(dec(s).k); return { s, k: n.k, q: n.some && !D.has(n.k) ? 99 : nota(n), b: n.b || 0 }; }).filter(x => x.q < 99);
  const cnt = {}; L.sort((x, y) => x.q - y.q || y.b - x.b); L = L.filter(x => { if (x.q < 2) return true; cnt[x.q] = (cnt[x.q] || 0) + 1; return cnt[x.q] <= 8; });
  const tam = () => L.reduce((s, x) => s + x.s.length + 3, 0) + JSON.stringify(a.l).length + JSON.stringify(a.s).length;
  while (tam() > 5000 && L.length && L[L.length - 1].q > 0) L.pop();
  if (tam() > 5000 && a.s.ft && a.s.ft.length > 1) a.s.ft = a.s.ft.slice(-1);
  while (tam() > 5600 && a.l.length > 10) { const v = a.l.shift(); L = L.filter(x => x.k !== v.k); }
  while (tam() > 5600) { let i = -1, m = 4; L.forEach((x, z) => { const d = D.get(x.k) || 0; if (d > m) { m = d; i = z; } }); if (i < 0) break; L.splice(i, 1); } // os mais distantes saem primeiro
  a.p = L.map(x => x.s);
};
const herdar = (G, old) => {
  const a0 = st(old), go = build(old);
  const velho = G.npcs.find(p => (p.rel === 'mae' || p.rel === 'pai') && p.alive === false && p.first === old.me.first && p.last === old.me.last) || G.npcs.find(p => (p.rel === 'mae' || p.rel === 'pai') && p.alive === false);
  const kid = old.npcs.find(p => p.rel === 'filho' && p.av && p.av === G.me.av) || old.npcs.find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
  if (!velho || !kid) return;
  const kk = K(kid.id), vk = K(velho.id), s0 = kid.kdSpouse && old.npcs.find(p => p.id === kid.kdSpouse), cj = s0 && G.npcs.find(p => p.rel === 'conjuge' && p.first === s0.first);
  const T = k => (!k ? k : k === '*' ? vk : k === kk ? '*' : cj && k === K(s0.id) ? K(cj.id) : k);
  const a = G.ar = { v: 1, m9: 1, p: [], l: a0.l.concat([resumo(old, vk)]), s: JSON.parse(JSON.stringify(a0.s)) }, s = a.s;
  const NP = new Map(G.npcs.map(p => [K(p.id), p]));
  for (const n of go.N.values()) {
    if (n.bis || n.fan || n.k[0] === '?') continue;
    const k = T(n.k); if (k === '*') continue;
    const sp = go.pares(n.k).filter(p => n.k < p.k || T(p.k) === '*').map(p => (p.ex ? '~' : p.nc ? '=' : '') + T(p.k));
    const o = { pa: T(n.pa) || '', pb: T(n.pb) || '', sp, sb: T(n.sb) || '', fl: n.fl || '' };
    const q = NP.get(k);
    if (q) { linkNpc(q, o); if (n.vg && !o.pa && !o.sb) delete q.arL; continue; }
    if (n.eu) continue;
    a.p.push(enc(Object.assign({}, n, o, { k, job: n.job, d: n.d ?? (n.morto ? n.b != null ? n.b + (n.age || 70) : '' : n.p ? '' : n.d) })));
  }
  // bisnetos do antigo jogador: se o pai ou a mãe agora é seu filho, vira neto de verdade
  s.bz = (s.bz || []).filter(z => {
    const p = NP.get(T(z[3])); if (!p) return false;
    if (p.rel !== 'filho') { z[3] = K(p.id); return true; }
    const n = B.newNpc({ rel: 'neto', g: z[1], first: z[0], age: Math.max(0, G.year - z[2]), last: p.last, av: B.mixAv(p.av, null), bond: B.rand(55, 85) });
    n.parentId = p.id; return false;
  });
  if (!s.bz.length) delete s.bz;
  delete s.dna;
  if (s.br) { s.br.a = T(s.br.a); s.br.b = T(s.br.b); if (s.br.a === '*' || s.br.b === '*') delete s.br; }
  // a lenda cresce; gasta, dá lugar à de quem acabou de partir
  if (s.ld) {
    s.ld.k = T(s.ld.k);
    const T1 = tgObj(a.l[a.l.length - 1].tg), forte = X.LORD.some(t => T1[t] && X.LENDA[t] && !(s.lo || []).concat(s.ld.id).includes(t));
    if (s.ld.v >= 3 || (s.ld.v >= 1 && forte)) { s.lo = (s.lo || []).concat(s.ld.id).slice(-6); delete s.ld; criaLenda(G); } else { s.ld.v++; s.ld.vy = G.year; }
  }
  poda(G);
};
B.on('newLife', (G, legado, old) => {
  try {
    instala();
    if (!legado) {
      const a = st(G); a.s.or = G.country || 'BR';
      // cada casal de avós carrega o sobrenome do lado certo
      const g = build(G);
      for (const k of [g.me.pa, g.me.pb]) { const m = g.N.get(k); if (!m) continue; for (const z of [m.pa, m.pb]) { const v = g.N.get(z); if (v && v.p && v.p.rel === 'avo') { if (v.g === 'm') v.p.last = m.l; else for (let i = 0; i < 6 && v.p.last === m.l; i++) v.p.last = B.lastName(G.country); } } }
      return;
    }
    if (old && old.me) herdar(G, old);
  } catch (e) { console.error('ar herança', e); }
}, 80);
// a profissão da vida que acabou precisa ser lida antes da troca
B.on('death', G => { try { const S = B.screens; const j = S && S.lastProfession ? S.lastProfession(G) : ''; if (j && j !== '—') G._arj = j; } catch (e) { /* sem tela */ } });

// ======================================================================
// 8. ANTEPASSADOS DE ANTES DE TUDO
// ======================================================================
const NM = ['Sebastião', 'Benedito', 'Joaquim', 'Antenor', 'Firmino', 'Olegário', 'Libório', 'Anselmo', 'Jeremias', 'Honório', 'Zeferino', 'Custódio', 'Raimundo', 'Deoclécio', 'Juvenal', 'Osório', 'Timóteo', 'Virgílio', 'Belarmino', 'Leôncio', 'Aristides', 'Gumercindo', 'Eleutério', 'Damião'];
const NF = ['Benedita', 'Sebastiana', 'Conceição', 'Perpétua', 'Filomena', 'Ernestina', 'Generosa', 'Leopoldina', 'Josefa', 'Zulmira', 'Eulália', 'Jovelina', 'Idalina', 'Carolina', 'Altina', 'Umbelina', 'Das Dores', 'Rosalina', 'Etelvina', 'Hermínia', 'Quitéria', 'Olímpia', 'Firmina', 'Guiomar'];
const alvos = G => { // [quem ganha pai ou mãe, falta só o par?]
  const g = grafo(G), D = sobe(g, '*'), L = g.t.map(k => [k, D.get(k), false]);
  for (const [k, d] of D) { const n = g.N.get(k), p = g.N.get(n.pa); if (d >= 1 && !n.some && p && p.arq && !n.pb && !p.v) L.push([k, d + 0.6, true]); }
  return { g, L: L.sort((a, b) => a[1] - b[1]) };
};
const nomeAnt = (G, g, dist) => { // relíquias e receitas já falam de gente antiga: esses nomes vêm primeiro
  const usados = new Set([...build(G).N.values()].map(n => n.f)), alvo = dist === 3 ? /^[ao] bisav[óô] (.+)$/ : dist >= 4 ? /^[ao] tatarav[óô] (.+)$/ : null, C = [];
  if (alvo) for (const h of G.heir || []) { const m = alvo.exec(h.by || ''); if (m && (h.by[0] === 'a') === (g === 'f')) C.push(m[1]); }
  if (alvo) for (const r of (G.cz && G.cz.rec) || []) if (r.on && r.ok === (dist === 3 ? 'bisa' : 'tata') && (r.og === 'f') === (g === 'f')) C.push(r.on);
  const c = C.find(n => !usados.has(n)); if (c) return c;
  const or = st(G).s.or, P = or === 'BR' && !G.royal ? (g === 'f' ? NF : NM).filter(n => !usados.has(n)) : [];
  if (P.length) return B.pick(P);
  for (let i = 0; i < 12; i++) { const n = B.firstName(g, or); if (!usados.has(n)) return n; } return B.firstName(g, or);
};
const contaHist = (id, n) => { const h = X.HIST[id] || X.HISTR[id]; if (!h) return null; const y = marca(n.fl, 'e'); return { h, t: h.t({ n: n.f, y: +y || (n.b || 1900) + 30, S: n.l, g: n.g }) }; };
const cheia = G => st(G).p.filter(s => /;y\d+$/.test(s)).length >= 24; // parede cheia: o save agradece
const revela = G => {
  const { g, L } = alvos(G); if (!L.length || cheia(G)) return null;
  const c = L[Math.min(L.length - 1, B.pickW ? B.pick([0, 0, 0, 1, 1, 2]) : 0)], P = g.N.get(c[0]), a = st(G), d = Math.round(c[1]) + 1;
  const outro = c[2] ? g.N.get(P.pa) : null, br = a.s.or === 'BR' && !G.royal;
  const b = lim((outro && outro.b != null ? outro.b + B.rand(-5, 5) : (P.b ?? G.year - 30 * d) - B.rand(21, 36)), 1780, G.year);
  const usadas = new Set(a.p.map(s => marca(dec(s).fl, 'h')).filter(Boolean)), fim = Math.max(b + 24, Math.min(G.birthYear - 1, b + 91)); // morreu antes de você nascer, senão não seria descoberta
  const janela = h => { const f = h.a || [17, 55]; return [Math.max(h.y[0], b + f[0]), Math.min(h.y[1], b + f[1], fim - 2, h.p && P.b != null ? P.b - h.p : 9999)]; }; // a idade tem de caber na história
  const T = G.royal ? X.HISTR : X.HIST, qg = outro ? gk(outro.g, 'f', 'm') : null;
  const cab = Object.keys(T).filter(id => { const h = T[id]; if (usadas.has(id) || (h.br && !br) || (qg && h.g !== 'x' && h.g !== qg)) return false; if (id === 'porto' && qg === 'f') return false; const j = janela(h); return j[0] <= j[1]; });
  const perd = !outro && d > 2 && B.chance(b < 1888 ? (br ? 0.45 : 0.15) : !cab.length ? 0.2 : 0.07);
  const id = perd ? null : B.pick(cab.length ? cab : [null]), h = id && T[id], gg = h ? (h.g === 'x' ? 'm' : h.g) : qg || (B.chance(0.5) ? 'f' : 'm');
  const k = 'a' + B.uid().slice(0, 4), n = { k, f: '', l: gg === 'm' ? P.l : B.lastName(a.s.or), g: gg, av: B.mixAv(P.av || B.avGen(), null), b, d: Math.min(fim, b + B.rand(58, 91)), sp: outro ? [outro.k] : [], job: '', fl: '' };
  let t, i = '🕯️', tit;
  if (h) {
    n.f = nomeAnt(G, gg, d);
    const e = B.rand(...janela(h)); n.d = Math.min(fim, Math.max(n.d, e + B.rand(6, 25)));
    n.fl = `h${id};e${e};y${G.year}`; t = contaHist(id, n).t; i = h.i; tit = h.s;
  } else if (!perd) { // sem história de época, mas com nome e lembrança
    const c = B.freshPick('ar_comum', X.COMUNS.map((_, z) => z)); n.f = nomeAnt(G, gg, d); n.fl = `c${c};y${G.year}`; t = X.COMUNS[c]; i = '📷'; tit = 'Voltou para a foto';
  } else {
    const S = b > 1965 ? X.SILENCIOM : br ? X.SILENCIO : X.SILENCIOF, j = b > 1965 || !br ? B.rand(0, S.length - 1) : b < 1888 ? B.pick([0, 1, 1, 3]) : B.pick([0, 2, 3]);
    if (S === X.SILENCIO && j === 0) n.f = nomeAnt(G, gg, d);
    n.l = ''; n.fl = `m${j};y${G.year}`; t = typeof S[j] === 'function' ? S[j]({ n: n.f }) : S[j]; tit = 'Registro perdido';
  }
  a.p.push(enc(n));
  const X0 = outro ? 'pb' : 'pa';
  if (P.p) linkNpc(P.p, { [X0]: k }); else a.p = a.p.map(s => { const z = dec(s); if (z.k !== P.k) return s; z[X0] = k; return enc(z); });
  const g2 = build(G), r = rel(g2, k);
  if (h) { a.s.nd = (a.s.nd || 0) + 1; if (G.moments.filter(m => /^Descobriu [ao] /.test(m.t)).length < 4) B.memory(`Descobriu ${gk(gg, 'o', 'a')} ${r.toLowerCase()} ${n.f}: ${h.s.charAt(0).toLowerCase() + h.s.slice(1)}`, h.i); }
  B.stat('hap', perd ? 1 : 3);
  return { k, n, r, t, i, tit, h: !perd, ep: !!h };
};
const silencio = (G, n) => { const j = +marca(n.fl, 'm') || 0, S = (n.b || 0) > 1965 ? X.SILENCIOM : st(G).s.or === 'BR' && !G.royal ? X.SILENCIO : X.SILENCIOF, t = S[Math.min(j, S.length - 1)]; return typeof t === 'function' ? t({ n: n.f }) : t; };

// ======================================================================
// 9. O ENCONTRÃO
// ======================================================================
const DOME = /(<path d="M\d+(?:\.\d+)? 104 Q[^"]*" fill=")(#[0-9a-fA-F]{3,8})("\/>)/g; // global: a camiseta da escola tem duas camadas
const cara = (p, o) => { try { return B.avatar(p, o || {}) || ''; } catch (e) { return ''; } };
const CORC = ['#ff5a4e', '#14a39a', '#4d7cfe', '#8e5cf0', '#f2b320', '#2f8f4e'];
const camisa = (G, frase) => frase.split('{S}').join(sobren(G));
const frases = G => { const f = famaDe(G), L = B.shuffle(X.CAMISA0.slice()).slice(0, f ? 2 : 3); if (f) L.unshift(X.FAMA[f].cm); return L.map(x => camisa(G, x)); };
const fotoSvg = (f, LET) => {
  f = Object.assign({}, f, { s: LET });
  const Q = f.q.slice(0, 14), n = Q.length, tras = Q.filter(q => q[2] >= 13).sort((a, b) => b[2] - a[2]), frente = Q.filter(q => q[2] < 13), cor = CORC[f.c % CORC.length], fr = [];
  // gente grande atrás, criança na frente
  while (frente.length < Math.min(4, Math.floor(n / 3)) && tras.length > 3) frente.push(tras.pop());
  const fila = tras.length > 7 ? [tras.slice(0, Math.ceil(tras.length / 2)), tras.slice(Math.ceil(tras.length / 2)), frente] : [tras, frente];
  const F = fila.filter(z => z.length), LT = f.s || '', TM = F.map(z => { const w = lim(300 / z.length, 40, 82); return { w, sz: lim(w * 1.34, 58, 104) }; }); let yb = 26; TM.forEach(t => { t.y = yb; yb += t.sz * 0.6; });
  const H = Math.round(TM[TM.length - 1].y + TM[TM.length - 1].sz - 1);
  F.forEach((z, i) => { const { w, sz, y } = TM[i], x0 = 160 - (z.length - 1) * w / 2; z.forEach((q, j) => { const g = q[1][0] === 'f' ? 'f' : 'm'; let s = cara({ id: 'ft' + j, first: q[0], g, age: q[2], av: avD(q[1]), alive: true, bond: 88 }); s = s.replace(DOME, (m, a, c, e) => a + cor + e).replace('<svg ', `<svg x="${x0 + j * w - sz / 2}" y="${y}" width="${sz}" height="${sz}" `).replace(/<\/svg>\s*$/, `<circle cx="50" cy="92" r="8.500" fill="#fff6df"/><text x="50" y="96.500" text-anchor="middle" font-size="12" font-weight="700" fill="#1e1b2e" style="font-family:var(--f-t)">${esc(LT)}</text></svg>`); fr.push(s); }); });
  const bg = { quintal: ['#cfe9f7', '#9fcf86'], salao: ['#ffe2c4', '#d9a066'], sitio: ['#bfe3f5', '#7fbf6a'], hotel: ['#f6e3ff', '#c9b0dd'] }[f.l] || ['#cfe9f7', '#9fcf86'];
  const ban = Array.from({ length: 11 }, (_, i) => `<path d="M${i * 32 - 8} ${8 + Math.sin(i / 10 * Math.PI) * 9}h20l-10 15z" fill="${CORC[i % CORC.length]}"/>`).join('');
  return `<svg class="ar-ft" viewBox="0 0 320 ${H}" role="img" aria-label="Foto do encontrão de ${f.y}: ${esc(lista(Q.map(q => q[0])))}"><rect width="320" height="${H}" fill="${bg[0]}"/><rect y="${H * 0.55}" width="320" height="${H * 0.45}" fill="${bg[1]}"/>${f.l === 'quintal' ? '<path d="M0 40h70v80H0z" fill="#e9d3b3"/><path d="M-6 42L34 14l42 28z" fill="#c2563f"/>' : f.l === 'sitio' ? '<circle cx="285" cy="52" r="26" fill="#4f9a4a"/><rect x="281" y="70" width="8" height="40" fill="#7a5230"/>' : f.l === 'hotel' ? '<path d="M222 34h98v90h-98z" fill="#fff"/><path d="M232 46h16v18h-16zM258 46h16v18h-16zM284 46h16v18h-16zM232 76h16v18h-16zM258 76h16v18h-16zM284 76h16v18h-16z" fill="#b9d5ee"/>' : '<path d="M0 36h320v7H0z" fill="#c78b52"/>'}${ban}${fr.join('')}</svg>`;
};
const fotoHtml = (G, f) => `<figure class="ar-fg">${fotoSvg(f, sobren(G).charAt(0))}<figcaption><b>Encontrão dos ${esc(sobren(G))}, ${f.y}</b>${f.cm ? `<span>Na camiseta: “${esc(f.cm)}”</span>` : ''}<span>${esc(f.x)}</span></figcaption></figure>`;
const brigoes = G => vivos(G).filter(p => p.age >= 18 && p.age < 92 && ['tio', 'irmao', 'primo', 'cunhado', 'mae', 'pai', 'padrasto', 'filho', 'genro', 'sobrinho', 'avo'].includes(p.rel));
const briga = G => { // a de sempre; se um dos dois já se foi, alguém herda
  const s = st(G).s, L = brigoes(G), acha = k => L.find(p => K(p.id) === k);
  if (s.br && X.BRIGA[s.br.t]) {
    const b = s.br, g = build(G), out = { t: b.t, q: X.BRIGA[b.t].q, herdou: null };
    for (const z of ['a', 'b']) if (!acha(b[z])) {
      const o = b[z === 'a' ? 'b' : 'a'], fs = g.filhos(b[z]).map(n => n.p).filter(p => p && L.includes(p) && K(p.id) !== o), m = g.N.get(b[z]);
      const p = fs[0] || B.shuffle(L.filter(q => K(q.id) !== o))[0]; if (!p) return null;
      out.herdou = [p, m && m.f ? m.f : null, !!(m && m.p && m.p.alive && !m.p.away)]; b[z] = K(p.id);
    }
    out.a = acha(b.a); out.b = acha(b.b); return out.a && out.b ? out : null;
  }
  const P = B.shuffle(L.filter(p => p.rel !== 'filho' && p.rel !== 'sobrinho')).concat(B.shuffle(L.filter(p => p.rel === 'filho' || p.rel === 'sobrinho')));
  if (P.length < 2) return null;
  const T = Object.keys(X.BRIGA).filter(t => !(s.bf || []).includes(t)), t = B.pick(T.length ? T : Object.keys(X.BRIGA));
  s.br = { t, a: K(P[0].id), b: K(P[1].id), n: 0, y0: G.year }; return { t, q: X.BRIGA[t].q, a: P[0], b: P[1] };
};
const PROX = { conjuge: 0, noivo: 0, namorado: 0, filho: 1, mae: 1, pai: 1, irmao: 2, neto: 2, avo: 2, genro: 3, cunhado: 4, sobrinho: 4, tio: 4, primo: 5, padrasto: 3 };
const tiraFoto = (G, lugar, cm) => {
  const s = st(G).s, P = vivos(G).sort((a, b) => (PROX[a.rel] ?? 6) - (PROX[b.rel] ?? 6)).slice(0, 12);
  const f = { y: G.year, l: lugar, c: B.rand(0, CORC.length - 1), cm: cm || '', x: B.freshPick('ar_fotox', X.FOTOX), q: [[G.me.first, avE(G.me.av, G.me.g), G.me.age]].concat(P.map(p => [p.first, avE(p.av, p.g), p.age])) };
  s.ft = (s.ft || []).concat([f]).slice(-2); s.en = { y: G.year, n: ((s.en && s.en.n) || 0) + 1 };
  for (const p of vivos(G)) B.bond(p, 4); B.stat('hap', 8);
  return f;
};
const cabeEnc = G => (G.me.age < 18 ? 'Quem marca é gente grande. Peça para alguém marcar' : G.prison ? 'Da cadeia não dá para reservar mesa' : !livre(G) ? 'Fica para a volta à Terra' : vivos(G).length < 5 ? 'Precisa de pelo menos cinco parentes vivos' : st(G).s.en && G.year - st(G).s.en.y < 4 ? `O último foi em ${st(G).s.en.y}. A família ainda está cansada: tenta em ${st(G).s.en.y + 4}` : '');
const escolha = (d, L) => UI().modal(Object.assign({ choices: L.map(t => ({ t })) }, d));
const marcaEnc = async G => {
  const rico = real(G) > 2e6, L = Object.keys(X.LUGAR).filter(k => !X.LUGAR[k].rico || rico), n = vivos(G).length;
  const i = await UI().modal({ icon: '🎪', title: 'Onde vai ser?', text: `São ${n} parentes confirmados e uns que vieram com o vento.`, choices: L.map(k => ({ t: `${X.LUGAR[k].t}${X.LUGAR[k].c ? ' · ' + B.fmt(B.price(X.LUGAR[k].c)) : ''}`, s: X.LUGAR[k].d })).concat([{ t: 'Deixar para depois' }]) });
  if (i == null || i >= L.length) return null;
  const lg = L[i], c = B.price(X.LUGAR[lg].c);
  if (c && !B.pay(c)) return { t: 'O dinheiro não deu nem para o sinal. O grupo da família ofereceu apoio moral.', icon: '💸', toast: true, nolog: true };
  const F = frases(G), j = await escolha({ icon: '👕', title: 'E a camiseta?', text: 'Todo encontrão tem camiseta. Ela vira pano de chão em dois meses, mas na foto fica linda.' }, F.concat(['Escrever a minha', 'Sem camiseta']));
  let cm = j < F.length ? F[j] : '';
  if (j === F.length) cm = String((await UI().ask('A frase da camiseta', 'Até 48 letras. Lembre que a tia mais séria da família vai usar.', F[0], { icon: '👕', max: 48 })) || F[0]).replace(/[<>|]/g, '').slice(0, 48);
  const b = briga(G), s = st(G).s; let linha = '';
  if (b) {
    s.br.n++;
    const her = b.herdou && b.herdou[1] ? b.herdou[2] ? `${b.herdou[1]} cansou, e ${b.herdou[0].first} assumiu a briga. ` : `${b.herdou[1]} não está mais aqui, e ${b.herdou[0].first} herdou a briga. ` : '';
    const velha = s.br.n >= 3, op = [`Ficar do lado de ${b.a.first}`, `Ficar do lado de ${b.b.first}`, 'Encher a boca de farofa'].concat(velha ? ['Resolver isso de uma vez'] : []);
    const r = await escolha({ icon: '🍗', title: s.br.n > 1 ? 'A briga de sempre' : 'Nasce uma briga', text: her + (s.br.n > 1 ? B.freshPick('ar_brigai', X.BRIGAI) : B.freshPick('ar_brigan', X.BRIGAN))(b.a.first, b.b.first, b.q) + (s.br.n > 1 ? ` É o ${s.br.n}º encontrão com esse assunto.` : '') }, op);
    if (r === 0 || r === 1) { const x = r ? b.b : b.a, y = r ? b.a : b.b; B.bond(x, 9); B.bond(y, -8); linha = B.freshPick('ar_lado', [`Você ficou do lado de ${x.first}. ${y.first} serviu o seu café frio.`, `Você deu razão a ${x.first}. ${y.first} trocou de mesa levando a sobremesa.`, `${x.first} ganhou reforço, e ${y.first} ganhou assunto para o ano inteiro.`, `Você defendeu ${x.first} com argumentos. ${y.first} respondeu com um silêncio de duas horas.`]); }
    else if (r === 3) { s.bf = (s.bf || []).concat(s.br.t).slice(-9); delete s.br; B.bond(b.a, 14); B.bond(b.b, 14); B.stat('hap', 4); linha = `${X.BRIGA[b.t].fim} ${b.a.first} e ${b.b.first} se abraçaram, sem graça. No próximo, vão ter de arrumar outro assunto.`; B.memory(`Acabou com a briga entre ${b.a.first} e ${b.b.first}`, '🕊️'); }
    else linha = `Quando perguntaram a sua opinião sobre ${b.q}, você estava com a boca cheia. Passaram para o próximo.`;
  }
  const f = tiraFoto(G, lg, cm), t = `Encontrão dos ${sobren(G)}: ${n + 1} pessoas${cm ? `, camiseta “${cm}”` : ''}. ${linha}`.trim();
  if ((s.en.n || 1) <= 2) B.memory(`Reuniu a família ${sobren(G)} num encontrão`, '🎪');
  return { t, icon: '🎪', title: 'A foto', html: fotoHtml(G, f) + (linha ? `<p class="ar-p">${esc(linha)}</p>` : ''), c: 'good', keep: true };
};
B.evCap(B.ev({
  id: 'ar_encontrao', min: 24, max: 80, p: 0.035,
  cond: G => livre(G) && !cabeEnc(G) && !(st(G).s.en && G.year - st(G).s.en.y < 9) && vivos(G).length >= 6,
  setup: G => { const p = contador(G) || B.pick(vivos(G)); return p ? { p, n: B.rand(41, 312) } : null; },
  icon: '🎪', title: 'Vai ter encontrão',
  text: (G, c) => `${cap(seu(c.p))} criou o grupo “ENCONTRÃO DOS ${sobren(G).toUpperCase()}”. Já são ${c.n} mensagens, nove figurinhas de bom dia e nenhuma data.`,
  choices: [
    { t: 'Ir e levar a maionese', fx: G => { const cm = frases(G)[0], f = tiraFoto(G, 'quintal', cm), b = briga(G); if (b) st(G).s.br.n++; const t = `Você foi ao encontrão da família e saiu com uns potes que não são seus.${b ? ' ' + (st(G).s.br.n > 1 ? B.freshPick('ar_brigai', X.BRIGAI) : B.freshPick('ar_brigan', X.BRIGAN))(b.a.first, b.b.first, b.q) : ''}`; return { t, c: 'good', html: fotoHtml(G, f) + `<p class="ar-p">${esc(t)}</p>` }; } },
    { t: 'Mandar a maionese e não ir', fx: (G, c) => { B.bond(c.p, -3); return 'A maionese foi, você não. Ela fez muito sucesso e agora tem mais convite do que você.'; } }
  ]
}), { cd: 14, max: 2, tema: 'festafam', tcd: 6 });

// ======================================================================
// 10. A ÁRVORE NA TELA
// ======================================================================
const RET = { alive: true, bond: 62 };
const retrato = (g, n) => {
  if (n.eu) return cara(n.morto ? Object.assign({}, g.G.me, RET, { id: 'ar_eu' }) : g.G.me);
  const p = n.p ? Object.assign({}, n.p, RET, { age: n.age ?? n.p.age }) : Object.assign({ id: 'ar' + n.k, first: n.f || 'x', g: n.g, age: n.age ?? 70, av: n.av }, RET);
  if (n.morto) p.bond = 66;
  return cara(p);
};
const VELA = '<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><path d="M50 22q12 14 0 25-12-11 0-25z" fill="#ffc83d"/><path d="M50 32q5 7 0 13-5-6 0-13z" fill="#fff6df"/><path d="M50 46v8" stroke="#5a4a36" stroke-width="2.500"/><rect x="41" y="53" width="18" height="30" rx="3" fill="#fbf3df" stroke="#c9b68f" stroke-width="2"/><path d="M41 60q5 6 9 0t9 1" fill="none" stroke="#e3d3ac" stroke-width="3"/><ellipse cx="50" cy="85" rx="20" ry="4.500" fill="#c9b68f"/></svg>';
const FAIXA = { '-6': 'Mais lá atrás', '-4': 'Tataravós', '-3': 'Bisavós', '-2': 'Avós', '-1': 'Pais e tios', 0: 'Sua geração', 1: 'Filhos e sobrinhos', 2: 'Netos', 3: 'Bisnetos', 4: 'Tataranetos' };
const nome1 = n => (n.eu ? 'Você' : marca(n.fl, 'm') && !n.f ? '?' : n.f);
const noHtml = (g, n, p) => {
  const x = p.x - 38, y = p.y;
  if (n.q) return `<button class="ar-n q" data-k="${esc(n.k)}" style="left:${x}px;top:${y}px" aria-label="Descobrir quem veio antes de ${esc(g.N.get(n.q).f || 'alguém')}"><span class="ar-a">?</span><b>Quem era?</b></button>`;
  const m = marca(n.fl, 'm'), r = rel(g, n.k), ger = n.v ? g.G.ar.l.indexOf(n.v) + 1 + ((g.G.gen || 1) - 1 - g.G.ar.l.length) : 0;
  const c = ['ar-n', n.eu ? 'eu' : '', n.morto ? 'mo' : '', n.v ? 'pl' : '', m ? 'ms' : '', n.fan ? 'fa' : ''].filter(Boolean).join(' ');
  return `<button class="${c}" data-k="${esc(n.k)}" style="left:${x}px;top:${y}px" aria-label="${esc(`${n.f || 'Sem registro'}, ${r}${n.b != null ? ', ' + anosDe(n) : ''}`)}"><span class="ar-a">${m || n.fan ? (m ? VELA : '?') : retrato(g, n)}</span><b>${esc(nome1(n))}</b><small>${esc(n.eu ? n.f : m ? 'Sem registro' : n.p && /^(ex|excon)$/.test(n.p.rel) ? 'Ex' : r.replace(/^Ex de .+/, 'Ex'))}</small>${n.v || (n.eu && g.G.ar.l.length) ? `<i class="ar-g">${n.eu ? g.G.gen : ger}ª</i>` : ''}</button>`;
};
const CORAC = (x, y) => `<path class="ad" d="M${x} ${y + 5}q-6-4-6-8 0-3 3-3 2 0 3 2 1-2 3-2 3 0 3 3 0 4-6 8z"/>`;
const telaHtml = (g, L) => `<div class="ar-cv" style="width:${L.W}px;height:${L.H}px"><svg class="ar-ln" width="${L.W}" height="${L.H}" aria-hidden="true">${L.T.filter(t => t.d).sort((a, b) => (/vg/.test(a.c) ? 0 : 1) - (/vg/.test(b.c) ? 0 : 1)).map(t => `<path class="${t.c}" d="${t.d}"/>`).join('')}${L.T.filter(t => t.ad).map(t => CORAC(t.ad[0], t.ad[1])).join('')}${L.T.filter(t => t.ex).map(t => `<path class="exm" d="M${t.ex[0] - 6} ${t.ex[1] + 7}l5-14M${t.ex[0] + 1} ${t.ex[1] + 7}l5-14"/>`).join('')}</svg>${[...L.pos].map(([k, p]) => noHtml(g, g.N.get(k), p)).join('')}</div>`;

// arrastar, aproximar e centralizar
const VW = { G: null, gen: 0, x: 0, y: 0, s: 0 };
const semMov = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const palco = (vp, g, L, toque) => {
  const cv = vp.querySelector('.ar-cv'), fx = vp.querySelector('.ar-fx'); if (!cv) return null;
  const R = () => { const b = vp.getBoundingClientRect(); return { w: b.width || 351, h: b.height || 400, l: b.left, t: b.top }; };
  const mins = () => { const r = R(); return lim(Math.min(r.w / L.W, r.h / L.H) * 0.98, 0.14, 0.9); };
  const pinta = (anim) => {
    const r = R(), m = 70; VW.s = lim(VW.s, Math.min(mins(), 0.5), 1.7);
    VW.x = lim(VW.x, Math.min(m, r.w - L.W * VW.s - m), Math.max(r.w - L.W * VW.s - m, m)); VW.y = lim(VW.y, Math.min(20, r.h - L.H * VW.s - 20), Math.max(20, r.h - L.H * VW.s - 20));
    if (L.W * VW.s < r.w) VW.x = (r.w - L.W * VW.s) / 2; if (L.H * VW.s < r.h) VW.y = (r.h - L.H * VW.s) / 2;
    cv.classList.toggle('an', !!anim && !semMov()); cv.style.transform = `translate(${VW.x}px,${VW.y}px) scale(${VW.s})`;
    vp.classList.toggle('longe', VW.s < 0.5); vp.classList.toggle('medio', VW.s < 0.72 && VW.s >= 0.5);
    if (fx) for (const f of fx.children) { const y = VW.y + ((+f.dataset.r - L.r0) * GH + L.PY - 12) * VW.s - 11; f.style.transform = `translateY(${Math.round(y)}px)`; f.style.opacity = y < -6 || y > r.h - 8 || VW.s < 0.42 ? 0 : 1; }
  };
  const centra = (k, s, anim) => { const p = L.pos.get(k) || L.pos.get('*'), r = R(); if (s) VW.s = s; VW.x = r.w / 2 - p.x * VW.s; VW.y = r.h / 2 - (p.y + 40) * VW.s; pinta(anim); };
  const zoom = (f, cx, cy, anim) => { const r = R(), a = VW.s, b = lim(a * f, Math.min(mins(), 0.5), 1.7); cx = cx ?? r.w / 2; cy = cy ?? r.h / 2; VW.x = cx - (cx - VW.x) * b / a; VW.y = cy - (cy - VW.y) * b / a; VW.s = b; pinta(anim); };
  const inicio = anim => { // enquadra você, seus pais e seus filhos
    const r = R(), X1 = []; for (const [k, p] of L.pos) if (Math.abs(p.r) <= 1) X1.push(p.x); const w = Math.max(...X1) - Math.min(...X1) + 100;
    centra('*', lim(Math.min(r.w / w, r.h / (GH * 2.7)), 0.74, 1), 0);
    const eu = L.pos.get('*'), N0 = g.N.get('*'), ps = [N0.pa, N0.pb].map(k => L.pos.get(k)).filter(Boolean); if (eu && ps.length) { // irmão mais velho de muitos: puxa o quadro para os pais aparecerem
      const ex = VW.x + eu.x * VW.s, px = VW.x + ps.reduce((s, p) => s + p.x, 0) / ps.length * VW.s, bd = 48 * VW.s + 6;
      if (px > r.w - 60) VW.x -= lim(px - r.w + 60, 0, Math.max(0, ex - bd)); else if (px < 60) VW.x += lim(60 - px, 0, Math.max(0, r.w - bd - ex)); }
    pinta(anim);
  };
  const P = new Map(); let mov = 0, d0 = 0, c0 = null;
  const meio = () => { const v = [...P.values()]; return { x: (v[0].x + v[1].x) / 2, y: (v[0].y + v[1].y) / 2, d: Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) }; };
  vp.addEventListener('pointerdown', e => { P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) mov = 0; if (P.size === 2) { const m = meio(); d0 = m.d; c0 = m; mov = 99; } });
  vp.addEventListener('pointermove', e => {
    const a = P.get(e.pointerId); if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; a.x = e.clientX; a.y = e.clientY;
    if (P.size === 1) { mov += Math.abs(dx) + Math.abs(dy); if (mov > 7) { try { vp.setPointerCapture(e.pointerId); } catch (x) { /* ponteiro já solto */ } VW.x += dx; VW.y += dy; pinta(); } }
    else if (P.size === 2) { const m = meio(), r = R(); VW.x += m.x - c0.x; VW.y += m.y - c0.y; zoom(m.d / (d0 || m.d), m.x - r.l, m.y - r.t); d0 = m.d; c0 = m; }
  });
  const solta = e => { P.delete(e.pointerId); }; ['pointerup', 'pointercancel', 'pointerleave'].forEach(z => vp.addEventListener(z, solta));
  vp.addEventListener('wheel', e => { e.preventDefault(); const r = R(); zoom(e.deltaY < 0 ? 1.13 : 0.885, e.clientX - r.l, e.clientY - r.t); }, { passive: false });
  const ct = vp.parentNode && vp.parentNode.querySelector('.ar-ct');
  if (ct) ct.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; B.sfx('tap'); ({ m: () => zoom(1.3, null, null, true), n: () => zoom(0.77, null, null, true), e: () => inicio(true), t: () => { VW.s = mins(); VW.x = VW.y = 0; pinta(true); } })[b.dataset.z](); });
  vp.addEventListener('click', e => {
    if (mov > 7) return; const n = e.target.closest('.ar-n'); if (n) { B.sfx('tap'); toque(n.dataset.k); }
  });
  vp.addEventListener('focusin', e => { const n = e.target.closest && e.target.closest('.ar-n'); if (n && n.matches(':focus-visible')) centra(n.dataset.k, 0, true); });
  vp.scrollTop = vp.scrollLeft = 0; vp.addEventListener('scroll', () => { vp.scrollTop = vp.scrollLeft = 0; });
  return { inicio, centra, pinta };
};
let FOCO = null; // pessoa para centralizar ao voltar
const abre = k => { const G = B.G; if (k[0] === '?' && k !== '?tio') return UI().push(viewDesc); UI().push(() => viewPessoa(k)); };
const conta = g => { let v = 0, m = 0; for (const n of g.N.values()) if (!n.some && !n.fan && !n.q) n.morto ? m++ : v++; return { v, m }; };

AR.view = () => {
  const G = B.G; if (!G || !G.me) return { title: 'Árvore da família', items: [{ empty: 'Ninguém por aqui ainda.' }] };
  const g = grafo(G), L = layout(g), a = st(G), s = a.s, c = conta(g), tr = tradDe(G), ld = lenda(G), no = cabeEnc(G);
  const rs = [...new Set([...L.pos.values()].map(p => p.r))];
  const nd = [...g.N.values()].filter(n => n.arq && n.k[0] === 'a' && /^a/.test(n.k) && marca(n.fl, 'y')).length;
  return {
    title: 'Árvore da família',
    top: `<div class="ar-vp" role="group" aria-label="Árvore da família ${esc(sobren(G))}. Arraste para andar, use dois dedos para aproximar.">${telaHtml(g, L)}<div class="ar-fx" aria-hidden="true">${rs.map(r => `<span data-r="${r}">${esc(FAIXA[r] || (r < 0 ? 'Lá atrás' : 'Mais adiante'))}</span>`).join('')}</div></div><div class="ar-ct"><button data-z="n" aria-label="Afastar">−</button><button data-z="m" aria-label="Aproximar">+</button><button data-z="e" aria-label="Centralizar em você">Você</button><button data-z="t" aria-label="Ver a árvore inteira">Tudo</button></div><p class="ar-lg">${c.v} ${c.v === 1 ? 'pessoa viva' : 'pessoas vivas'}${c.m ? `, ${c.m} na memória` : ''}. Toque em alguém.</p>`,
    items: [
      { html: `<button class="ar-fm" data-ir="fama"><span class="ar-fb">${brasao(G, { nu: true })}</span><span><b>${esc(osS(G))},</b> ${esc(famaTxt(G))}<em>“${esc(lema(G))}”</em></span></button>` },
      { icon: '🔎', t: 'Descobrir antepassados', s: nd ? `${nd} ${nd === 1 ? 'encontrado' : 'encontrados'} até agora` : g.t.length ? 'A árvore tem molduras vazias lá em cima' : 'Daqui para trás não sobrou papel', go: true, fn: () => UI().push(viewDesc) },
      { icon: '🎪', t: 'Encontrão da família', s: s.en ? (no || `${s.en.n}º já foi. Dá para marcar outro`) : no || 'Foto, camiseta igual e a briga de sempre', go: true, fn: () => UI().push(viewEnc) },
      { icon: tr ? X.TRAD[tr.id].i : '🕯️', t: 'Tradição e lenda', s: tr ? `${X.TRAD[tr.id].t}, ${B.anos(Math.max(1, G.year - tr.y0))}` : ld ? lendaTxt(G, ld) : 'A família ainda não tem nenhuma', go: true, fn: () => UI().push(viewTrad) },
      { icon: '📋', t: 'Ver em lista', s: 'Todo mundo por geração', go: true, fn: () => UI().push(viewLista) }
    ],
    mount: el => {
      const vp = el.querySelector && el.querySelector('.ar-vp'); if (!vp) return;
      const z = palco(vp, g, L, abre); if (!z) return;
      if (VW.G !== G.me || VW.gen !== G.gen || !VW.s) { VW.G = G.me; VW.gen = G.gen; z.inicio(); } else if (FOCO && L.pos.has(FOCO)) z.centra(FOCO, Math.max(VW.s, 0.8)); else z.pinta();
      if (FOCO) { const n = vp.querySelector(`[data-k="${FOCO}"]`); if (n) { n.classList.add('foco'); } FOCO = null; }
      const f = el.querySelector('[data-ir]'); if (f) f.onclick = () => { B.sfx('tap'); UI().push(viewFama); };
    }
  };
};

// ---------- em lista ----------
const viewLista = () => {
  const g = grafo(B.G, false), L = layout(g), R = {}; for (const [k, p] of L.pos) (R[p.r] = R[p.r] || []).push([k, p.x]);
  return { title: 'A família em lista', items: Object.keys(R).map(Number).sort((a, b) => a - b).flatMap(r => [{ h: FAIXA[r] || (r < 0 ? 'Lá atrás' : 'Mais adiante'), r: String(R[r].length) }, ...R[r].sort((a, b) => a[1] - b[1]).map(([k]) => { const n = g.N.get(k), m = marca(n.fl, 'm'); return { cls: 'slim' + (n.morto ? ' ar-mo' : ''), icon: m ? '🕯️' : n.fan ? '❔' : undefined, av: m || n.fan ? undefined : n.eu ? g.G.me : Object.assign({ id: 'ar' + k, first: n.f, g: n.g, age: n.age ?? 70, av: n.av }, n.p || {}, RET), t: n.f ? `${n.f} ${n.l || ''}`.trim() : 'Sem registro', s: [rel(g, k), n.b != null ? anosDe(n) : n.morto ? 'in memoriam' : ''].filter(Boolean).join(' · '), go: true, fn: () => abre(k) }; })]) };
};

// ======================================================================
// 11. A HISTÓRIA DE CADA UM
// ======================================================================
const PORQUE = { velhice: 'de velhice', acidente: 'num acidente', infarto: 'de infarto', AVC: 'de um AVC', 'doença': 'de doença', 'complicações da idade': 'por complicações da idade' };
const minus = s => (/^[A-Z]{2}|^[A-Z]\d/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const VINC = {
  par: [['Vocês ainda dividem a sobremesa sem brigar.', 'Vocês têm uma piada que ninguém mais entende.', 'De longe, dá para ver que gostam um do outro. De perto, também.'], ['A coisa vai bem, com debates regulares sobre a louça.', 'Vocês discutem o ar-condicionado e concordam no resto.'], ['Conversam sobre boleto, janta e o portão que não fecha.', 'Andam meio no automático.'], ['O clima em casa anda de elevador.', 'Vocês respondem "tudo bem" um para o outro e não está.']],
  outro: [['Vocês se falam quase todo dia, inclusive sem assunto.', 'É das primeiras pessoas para quem você liga.', 'Tem a chave da sua casa e usa sem avisar.'], ['Vocês se dão bem e se veem menos do que gostariam.', 'Sempre que se encontram, um diz que o outro emagreceu.', 'Vocês se entendem, desde que ninguém fale de herança.'], ['Vocês se veem nos aniversários dos outros.', 'Vocês se falam pelo grupo da família, com figurinha.'], ['Vocês só conversam por educação.', 'Se cumprimentam de longe, com a sobrancelha.'], ['Vocês não se falam. Cada um tem a sua versão.', 'Vocês não se falam faz tempo, e a família finge que não sabe.']],
  crianca: ['Acha que você sabe consertar tudo.', 'Chama você quando some o controle remoto.', 'Desenhou você com seis dedos em cada mão.', 'Ainda corre para a porta quando você chega.'],
  foi: [['Faz falta no barulho da casa.', 'De vez em quando você ainda pega o telefone para contar uma coisa.', 'A cadeira continua no mesmo lugar.'], ['Deixou histórias que cada um conta de um jeito.', 'A família ainda usa as frases dessa pessoa sem perceber.'], ['Ficou uma conversa pela metade.', 'Vocês não chegaram a fazer as pazes.']]
};
const pega = (L, sem) => L[hash(sem) % L.length];
const elo = (g, n) => {
  const p = n.p; if (!p || n.eu) return '';
  const b = p.bond ?? 50, h = n.k + n.f;
  if (n.morto) { if (n.d != null && n.d < g.G.birthYear) return ''; return pega(VINC.foi[b >= 60 ? 0 : b >= 25 ? 1 : 2], h); }
  if (p.away) return 'Saiu cedo da sua vida e manda notícia quando lembra.';
  if (g.G.me.age < 6) return '';
  if (PAR.includes(p.rel)) return pega(VINC.par[b >= 80 ? 0 : b >= 55 ? 1 : b >= 35 ? 2 : 3], h);
  if (p.age < 3) return 'Ainda não fala, mas já manda na casa.';
  if (p.age < 10 && g.G.me.age >= 16 && b >= 35) return pega(VINC.crianca, h);
  return pega(VINC.outro[b >= 85 ? 0 : b >= 60 ? 1 : b >= 35 ? 2 : b >= 16 ? 3 : 4], h);
};
const fatos = (g, n) => {
  const G = g.G, L = [], N = g.N, m = marca(n.fl, 'm'), nm = k => { const x = N.get(k); return !x || x.fan || (marca(x.fl, 'm') && !x.f) ? '' : x.eu ? 'você' : x.f; };
  if (m) return [];
  if (n.fan) return ['Todo mundo sabe que são da família. Por qual lado, ninguém responde com firmeza.'];
  const pais = [n.pa, n.pb].filter(k => nm(k)), F = gk(n.g, 'filho', 'filha'), eu = pais.includes('*'), out = pais.filter(k => k !== '*').map(nm);
  const dePais = !pais.length ? '' : eu ? `${F} sua${''}`.replace('filho sua', 'filho seu') + (out.length ? ` e de ${out[0]}` : '') : `${F} de ${lista(out)}`;
  const mo = (G.moments || []).find(z => n.p && z.pid === n.p.id && /^Adotou /.test(z.t));
  if (n.eu) L.push(`Nasceu em ${n.b}${dePais ? ', ' + dePais : ''}.`);
  else if (mo) { const id = mo.year - n.b; L.push(`Chegou à família em ${mo.year}${id > 0 ? `, com ${B.anos(id)}` : ', ainda bebê'}. ${gk(n.g, 'É', 'É')} ${dePais || F}, e quem perguntar mais que isso não é da casa.`); }
  else if (marca(n.fl, 'a')) L.push(`${n.b != null ? `Nasceu em ${n.b} e chegou` : 'Chegou'} à família por adoção. É ${dePais || F}.`);
  else if (n.b != null) L.push(`Nasceu em ${n.b}${dePais ? ', ' + dePais : ''}.`);
  else if (dePais) L.push(`É ${dePais}.`);
  const j = String(n.job || '');
  if (n.v) { /* a vida jogada tem quadro próprio */ } else if (n.eu) { /* idem */ } else if (/^Aposentad/.test(j)) { if (!n.morto) L.push(gk(n.g, 'Está aposentado.', 'Está aposentada.')); } else if (/^Desempreg/.test(j)) { if (!n.morto) L.push('Está procurando trabalho.'); } else if (/^Estud/.test(j)) { if (!n.morto && (n.age ?? 0) >= 5) L.push('Ainda estuda.'); } else if (j && (n.age ?? 30) >= 16 && !/^(-|—)$/.test(j)) L.push(/^(Rei|Rainha|Pr[ií]nc|Duque|Conde|Bar[ãa]o)/.test(j) ? `${n.morto ? 'Foi' : 'É'} ${minus(j)}.` : n.morto ? `Trabalhou como ${minus(j)}.` : `Trabalha como ${minus(j)}.`);
  const kd = n.p && n.p.kd; if (kd && kd.formou && kd.facul && B.majorDef && B.majorDef(kd.facul.m)) L.push(`Formou-se em ${B.majorDef(kd.facul.m).name}.`);
  const exs = [];
  for (const p of g.pares(n.k)) {
    const o = N.get(p.k), nn = nm(p.k); if (!nn || o.some) continue; const pr = n.p && n.p.rel, or = o.p && o.p.rel;
    if (p.k === '*' || n.eu) { const q = n.eu ? o.p : n.p; if (!q) continue; if (q.rel === 'conjuge') L.push(`${n.morto || o.morto ? 'Foi' : 'É'} ${gk(n.g, 'casado', 'casada')} com ${nn}${q.married != null ? ` desde ${G.birthYear + q.married}` : ''}.`.replace(/^Foi (casad[oa]) com (.+?) desde (\d+)\.$/, 'Casou com $2 em $3.')); else if (q.rel === 'noivo') L.push(`Está de casamento marcado com ${nn}.`); else if (q.rel === 'namorado') L.push(`Namora ${nn}${q.together > 1 && q.together <= G.me.age - 14 ? ` há ${B.anos(q.together)}` : ''}.`); else if (p.ex) L.push(q.rel !== 'excon' ? `Já namorou ${nn}.` : q.married != null ? `Casou com ${nn} em ${G.birthYear + q.married} e depois descasou.` : `Já foi ${gk(n.g, 'casado', 'casada')} com ${nn}.`); continue; }
    if (p.ex) { exs.push(nn); continue; } else if (!p.vg) L.push(pr === 'padrasto' && !o.morto ? `Vive com ${nn}.` : p.nc ? `Namorou ${nn}.` : `Casou com ${nn}.`);
  }
  if (exs.length) L.push(`Já foi ${gk(n.g, 'casado', 'casada')} com ${lista(exs)}.`);
  const fs = g.filhos(n.k).filter(z => !z.some && nm(z.k)).sort((a, b) => (a.b ?? 0) - (b.b ?? 0));
  const tot = (n.v && n.v.n) || 0; // a árvore poda os irmãos dos antepassados: o total vem da vida jogada, como no livro
  if (tot > fs.length && fs.length) L.push(`Teve ${tot} filhos, entre eles ${lista(fs.map(z => nm(z.k)).slice(0, 9))}.`);
  else if (fs.length === 1 && fs[0].eu) L.push('Teve só você e sempre disse que valia por três.');
  else if (fs.length === 1 && (marca(n.fl, 'y') || (n.arq && !n.v))) L.push(`${n.morto && !marca(n.fl, 'y') ? 'Foi' : 'É'} ${gk(n.g, 'pai', 'mãe')} de ${nm(fs[0].k)}.`);
  else if (fs.length) { const ns = fs.map(z => nm(z.k)); L.push(`${n.morto ? 'Teve' : 'Tem'} ${fs.length === 1 ? gk(fs[0].g, 'um filho', 'uma filha') : `${fs.length} ${fs.every(z => z.g === 'f') ? 'filhas' : 'filhos'}`}: ${lista(ns.slice(0, 9))}${ns.length > 9 ? ' e mais' : ''}.`); }
  if (n.d != null && !marca(n.fl, 'h')) { const c = String((n.v && n.v.ca) || (n.p && n.p.cause) || ''), q = PORQUE[c] || (c && c.length < 60 ? `(${minus(c)})` : ''); L.push(`Morreu em ${n.d}${n.b != null ? `, aos ${B.anos(n.d - n.b)}` : ''}${q ? (q[0] === '(' ? ' ' : ', ') + q : ''}.`); }
  return L;
};
// o que o diário e os momentos guardaram dessa pessoa
const CORTA = /^(Seu|Sua) (pai|mãe) é |^Você (tem|é filh|é [A-Z])|Pessoas →|faleceu|Encontrão d|^Na caixa de fotos|^Você contou para/;
const linhaTempo = (g, n) => {
  const G = g.G;
  if (n.eu) { const M = (G.moments || []).filter((m, i, A) => m.t && A.findIndex(z => z.t === m.t) === i), q = Math.min(8, M.length); return Array.from({ length: q }, (_, i) => M[q < 2 ? 0 : Math.round(i * (M.length - 1) / (q - 1))]).map(m => ({ y: m.year, t: m.t, i: m.icon })); }
  if (!n.p || !n.f || n.f.length < 2) return [];
  const rx = new RegExp(`(?:^|[^\\p{L}“"])${n.f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u'), O = [], ja = new Set();
  const y0 = (n.b ?? 0) + (['nora', 'genro', 'conjuge', 'excon', 'ex', 'noivo', 'namorado', 'cunhado'].includes(n.p.rel) ? 14 : 0); // xará do berçário não conta
  const outros = G.npcs.some(p => p !== n.p && p.first === n.f && p.rel !== 'pet'), rl = B.relName(n.p).toLowerCase();
  const limpo = t => String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
  for (const m of G.moments || []) if (m.pid === n.p.id || (!m.pid && !outros && rx.test(m.t))) { const t = limpo(m.t); if (!ja.has(t) && !(n.morto && /faleceu$/.test(t))) { ja.add(t); O.push({ y: m.year, t, i: m.icon, p: 3 }); } }
  for (const b of G.log || []) if (b.year >= y0) for (const it of b.items || []) {
    const t0 = String(it.t || ''); if (t0.length < 25 || t0.length > 190 || !rx.test(t0) || (outros && !t0.toLowerCase().includes(rl))) continue;
    const t = limpo((it.h ? it.h + ': ' : '') + t0); if (CORTA.test(t0) || ja.has(t) || [...ja].some(z => z.slice(0, 14) === t.slice(0, 14)) || O.some(o => o.p === 3 && o.y === b.year)) continue; ja.add(t); O.push({ y: b.year, t, i: '', p: (/good|bad/.test(it.c || '') ? 1.5 : 1) + (t.toLowerCase().includes(rl) ? 0.6 : 0) + (hash(t) % 10) / 20 });
  }
  const M = O.filter(o => o.p === 3).slice(-7), Q = O.filter(o => o.p < 3).sort((a, b) => b.p - a.p), S = [];
  for (const o of Q) { if (S.length >= 8 - Math.min(4, M.length)) break; if (!S.some(z => Math.abs(z.y - o.y) < 2)) S.push(o); }
  return M.concat(S).sort((a, b) => a.y - b.y);
};
const viewPessoa = k => {
  const G = B.G, g = grafo(G, false), n = g.N.get(k); if (!n) return { title: 'Família', items: [{ empty: 'Essa moldura caiu da parede.' }] };
  const a = st(G), m = marca(n.fl, 'm'), h = marca(n.fl, 'h'), r = rel(g, k), S = [], it = [];
  const nome = n.f ? `${n.f} ${n.l || ''}`.trim() : 'Sem registro', V = n.v || (n.eu ? resumo(G, '*') : null);
  if (m) S.push(silencio(G, n), `A moldura fica na parede do mesmo jeito, com uma vela do lado. ${marca(n.fl, 'y') ? `Está ali desde ${marca(n.fl, 'y')}.` : ''}`);
  if (h) { const c = contaHist(h, n); if (c) S.push(c.t); }
  if (marca(n.fl, 'c')) S.push(X.COMUNS[+marca(n.fl, 'c') || 0]);
  const F = fatos(g, n); if (F.length) S.push(F.join(' '));
  if (n.v) { S.push(`${gk(n.g, 'Ele', 'Ela')} ${feito(V.tg, n.g, n.f + V.y0)}. ${V.j && !/^(Aposent|Desempr|Estud)/.test(V.j) ? `Era ${minus(V.j.replace(/^Ex-/, ''))}. ` : ''}${V.w > 1000 ? `Deixou o equivalente a ${B.fmt(V.w * (G.cpi || 1))} de hoje.` : V.w < -1000 ? 'Deixou dívida, e a família chama isso de lembrança.' : 'Não deixou dinheiro, mas deixou assunto.'}`); }
  const e = elo(g, n); if (e) S.push(e);
  if (marca(n.fl, 'y') && !m) S.push(`Voltou para a árvore em ${marca(n.fl, 'y')}.`);
  if (n.v || n.eu) { const T = tgObj(V.tg); const L = FEITO.filter(t => T[t]).slice(0, 8); if (L.length) it.push({ h: n.eu ? 'O que você já fez' : 'O que essa vida deixou' }, { html: `<div class="ar-fe">${L.map(t => `<div>${X.TAG[t].y ? `<svg viewBox="0 0 24 24" aria-hidden="true">${X.SIMB[X.TAG[t].y[0]]('var(--tx)', 'var(--card)')}</svg>` : '<i>•</i>'}<span>${esc(cap(feitoTag(t, T[t], n.g)))}</span></div>`).join('')}</div>` }); }
  const ld = lenda(G); if (ld && ld.k === k) it.push({ h: 'O que contam por aí' }, { html: `<p class="ar-q">“${esc(lendaTxt(G, ld))}”</p>` });
  const tl = linhaTempo(g, n);
  if (tl.length) it.push({ h: n.eu ? 'Até aqui' : n.p && !n.morto ? 'A história de vocês' : 'O que ficou guardado' }, { html: `<div class="ar-tl">${tl.map(o => `<div><b>${o.y}</b><span>${o.i ? o.i + ' ' : ''}${esc(o.t)}</span></div>`).join('')}</div>` });
  if (n.p && !n.morto && B.sys.people && B.sys.people.viewPerson && G.npcs.includes(n.p) && !G.dead) it.push({ icon: '👤', t: `Abrir a ficha de ${n.f}`, s: 'Conversar, visitar, dar presente', go: true, fn: () => UI().push(() => B.sys.people.viewPerson(n.p.id)) });
  if (n.v && B.sys.album && B.sys.album.tab && G.album && (G.album.f || []).some(f => f.n === n.f)) it.push({ icon: '📸', t: `Fotos de ${n.f}`, s: 'No álbum da família', go: true, fn: () => { const A = B.sys.album; try { A.tab('fam'); } catch (x) { /* aba padrão */ } UI().push(A.view); } });
  it.push({ icon: '🌳', t: 'Mostrar na árvore', go: true, fn: () => { FOCO = k; UI().back(); } });
  const an = n.v ? `${V.i} ${V.t}` : '';
  return {
    title: n.eu ? 'Você' : m ? 'Moldura vazia' : n.f || 'Família',
    top: `<div class="ar-bio"><div class="ar-qd${n.morto ? ' mo' : ''}${n.v ? ' pl' : ''}">${m || n.fan ? VELA : retrato(g, n)}</div><h3>${esc(nome)}</h3><p>${esc([r, anosDe(n)].filter(Boolean).join(' · '))}</p>${an ? `<span class="ar-ti">${esc(an)}</span>` : h ? `<span class="ar-ti">${esc((X.HIST[h] || X.HISTR[h]).i + ' ' + (X.HIST[h] || X.HISTR[h]).s)}</span>` : ''}</div>${S.map(t => `<p class="ar-p">${esc(t)}</p>`).join('')}`,
    items: it
  };
};
AR.viewPessoa = viewPessoa;

// ======================================================================
// 12. FAMA E BRASÃO, TRADIÇÃO E LENDA, ANTEPASSADOS, ENCONTRÃO
// ======================================================================
const viewFama = () => {
  const G = B.G, s = st(G).s, f = famaDe(G), V = vidas(G), sy = simbolos(G), pq = f ? V.flatMap(v => { const t = Object.keys(X.FAMA[f].k).filter(z => v.T[z]).sort((a, b) => X.FAMA[f].k[b] - X.FAMA[f].k[a])[0]; return t ? [[v, t]] : []; }) : [];
  const pode = G.me.age >= 8;
  return {
    title: `Família ${sobren(G)}`,
    top: `<div class="ar-hb">${brasao(G)}<h3>${esc(osS(G))}, ${esc(famaTxt(G))}</h3><p>“${esc(lema(G))}”</p></div>`,
    items: [
      { h: f ? 'De onde vem a fama' : 'A fama da família' },
      ...(f ? pq.map(([v, t]) => ({ cls: 'slim', icon: v.eu ? '👉' : v.l.i, t: `${v.f} ${feitoTag(t, v.T[t], v.g)}`, s: v.eu ? 'Nesta vida' : `${v.l.y0} a ${v.l.y1}` })) : [{ note: `Ainda ninguém resumiu os ${esc(sobren(G))} numa frase. A fama nasce do que cada geração faz: obra que não acaba, briga, diploma, cadeia, filho, palco. Ela pode mudar.` }]),
      { h: 'O que tem no brasão', r: sy.length ? `${sy.length} ${sy.length === 1 ? 'símbolo' : 'símbolos'}` : '' },
      { html: `<div class="ar-fe">${sy.map(z => { const ent = /^[ao]s /i.test(z.n) ? 'entraram' : 'entrou'; return `<div><svg viewBox="0 0 24 24" aria-hidden="true">${X.SIMB[z.y]('var(--tx)', 'var(--card)')}</svg><span><b>${esc(cap(z.n))}</b> ${esc(z.q.length > 1 ? `${ent} por causa de ${lista(z.q.map(q => (q === 'Você' ? 'você' : q)))}` : z.v.eu ? `${ent} porque você ${feitoTag(z.t, z.v.T[z.t], z.v.g)}` : `${ent} porque ${z.v.f} ${feitoTag(z.t, z.v.T[z.t], z.v.g)}`)}</span></div>`; }).join('')}<div><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="6" fill="var(--tx)"/><path d="M6 21q6-9 12 0z" fill="var(--tx)"/></svg><span><b>No alto, ${esc(timbre(G))}.</b> Ninguém lembra por quê.</span></div></div>` },
      pode ? { icon: '✒️', t: 'Trocar o lema', s: s.lm ? 'Escolhido por você' : 'Este a família escolheu sem votação', go: true, fn: () => UI().act(async () => {
        const L = [...new Set((f ? X.FAMA[f].lm : []).concat(B.shuffle(X.LEMA0.slice()).slice(0, 3)))], i = await escolha({ icon: '✒️', title: 'O lema da família', text: 'Vai no brasão e nas discussões.' }, L.concat(['Escrever o meu', 'Deixar como está']));
        if (i == null || i > L.length) return null;
        const t = i < L.length ? L[i] : String((await UI().ask('Lema', 'Até 42 letras.', '', { icon: '✒️', max: 42 })) || '').replace(/[<>|]/g, '').trim(); if (!t) return null;
        s.lm = t.slice(0, 42); return { t: `“${s.lm}” agora é o lema dos ${sobren(G)}. Já tem gente dizendo que preferia o antigo.`, icon: '✒️', keep: true, toast: true, nolog: true };
      }) } : null,
      pode ? { icon: '🎨', t: 'Redesenhar o brasão', s: 'Outras cores e outro enfeite no alto', fn: () => { s.sd = ((s.sd || 0) + 1) % 40; B.save(); UI().refresh(); } } : null
    ]
  };
};
let IDEIA = 0;
const viewTrad = () => {
  const G = B.G, s = st(G).s, tr = tradDe(G), ld = lenda(G), it = [], T = tr && X.TRAD[tr.id], quem = contador(G), cr = vivos(G).filter(p => ['filho', 'neto', 'sobrinho'].includes(p.rel) && p.age >= 4 && p.age <= 13);
  it.push({ h: 'Tradição' });
  if (tr) {
    const feito1 = tr.ly >= G.year, tar = !livre(G) ? 'Este ano a família fez sem você' : feito1 ? `A de ${G.year} já foi` : '';
    it.push({ html: `<div class="ar-cd"><i>${T.i}</i><b>${esc(T.t)}</b><p>${esc(T.d)}</p><small>${esc(`Desde ${tr.y0}, ${tr.n} ${tr.n === 1 ? 'vez' : 'vezes'}. Quem inventou: ${tr.q === G.me.first && tr.y0 >= G.birthYear ? 'você' : tr.q}.`)}</small></div>` },
      { icon: T.i, t: 'Fazer a deste ano', s: tar || 'Chamar todo mundo', dis: !!tar, fn: () => !tar && UI().act(() => { tr.n++; tr.ly = G.year; B.stat('hap', 4); vivos(G).slice(0, 10).forEach(p => B.bond(p, 2)); return { t: B.pick(X.TRADL)(T.t, tr.n, B.freshPick('ar_tr_' + tr.id, T.l.concat(X.TRADG))), icon: T.i, c: 'good', keep: true }; }) },
      { icon: '🗄️', t: 'Aposentar a tradição', s: 'Dá para inventar outra depois', fn: async () => { if (await UI().confirm('Aposentar a tradição?', `${T.t} acaba aqui, depois de ${tr.n} ${tr.n === 1 ? 'vez' : 'vezes'}. Alguém vai reclamar.`, 'Aposentar', 'Deixar quieto', '🗄️')) { delete s.tr; B.save(); UI().refresh(); } } });
  } else {
    const L = Object.keys(X.TRAD), h = hash(sobren(G)) + IDEIA * 4, op = [0, 1, 2, 3].map(i => L[(h + i) % L.length]);
    it.push({ note: G.me.age < 8 ? 'A família ainda não tem tradição. Quando você crescer mais um pouco, pode inventar uma.' : 'A família ainda não tem tradição. Alguém precisa inventar a primeira e, no ano seguinte, dizer "como sempre".' });
    if (G.me.age >= 8) { op.forEach(id => it.push({ icon: X.TRAD[id].i, t: X.TRAD[id].t, s: X.TRAD[id].d, fn: () => UI().act(() => { s.tr = { id, y0: G.year, n: 1, ly: G.year, q: G.me.first }; B.stat('hap', 4); B.memory(`Inventou uma tradição de família: ${minus(X.TRAD[id].t)}`, X.TRAD[id].i); return { t: `Está criada a tradição: ${minus(X.TRAD[id].t)}. ${vivos(G).length ? 'No primeiro ano, metade achou bobagem. A outra metade já perguntou quando é a próxima.' : 'No primeiro ano, foi só você. Toda tradição começa meio sem graça.'}`, icon: X.TRAD[id].i, c: 'good', keep: true }; }) })); it.push({ icon: '🎲', t: 'Outras ideias', fn: () => { IDEIA++; UI().refresh(); } }); }
  }
  it.push({ h: 'A lenda da família' });
  if (ld) {
    const D = X.LENDA[ld.id];
    it.push({ html: `<div class="ar-cd ld"><i>${D.i}</i><b>${esc(D.t)}</b><p>${esc(lendaTxt(G, ld))}</p><small>${esc(['A história ainda é nova.', 'Já aumentaram um pouco.', 'Já aumentaram bastante.', 'Ninguém mais lembra como começou.'][lim(ld.v, 0, 3)])}</small></div>` });
    if (G.me.age >= 6 && livre(G)) {
      it.push({ icon: '🤨', t: 'Perguntar se é verdade', s: quem ? `Para ${seu(quem)}` : 'Não sobrou ninguém mais velho para responder', dis: !quem, fn: () => quem && UI().act(() => { B.bond(quem, B.limit('ar_verdade') ? 2 : 0); return { t: `${cap(seu(quem))}: “${B.freshPick('ar_verdade', X.VERDADE)}”`, icon: D.i, keep: true, nolog: true }; }) });
      if (G.me.age >= 16) it.push({ icon: '🔥', t: 'Contar aumentando um pouco', s: !cr.length ? 'Precisa de uma criança de 4 a 13 anos na família' : ld.v >= 3 ? 'Não tem mais para onde aumentar' : ld.vy === G.year ? 'Deixa a história descansar este ano' : `${cr[0].first} está de olho arregalado`, dis: !cr.length || ld.v >= 3 || ld.vy === G.year, fn: () => cr.length && ld.v < 3 && ld.vy !== G.year && UI().act(() => { cresce(G); B.bond(cr[0], 6); B.stat('hap', 2); return { t: `Você contou para ${cr[0].first}, e a história saiu maior do que entrou. “${lendaTxt(G, ld)}”`, icon: D.i, c: 'good', keep: true }; }) });
    }
  } else it.push({ note: 'Toda família tem uma história que ninguém sabe se é verdade. A sua ainda está sendo inventada.' });
  return { title: 'Tradição e lenda', items: it };
};
const dnaHtml = G => { // mesmo resultado sempre que reabrir
  const h = hash(sobren(G) + G.me.first + G.birthYear), f = famaDe(G), L = X.DNA0, R = [f ? X.FAMA[f].dn : 'coisa que ninguém explicou ainda']; let i = 0; while (R.length < 5) { const z = L[(h + i * 5) % L.length]; if (!R.includes(z)) R.push(z); i++; }
  const q = [31 + h % 9, 24, 17, 12]; q.push(100 - q.reduce((a, b) => a + b, 0)); const C = ['#ff5a4e', '#14a39a', '#f2b320', '#8e5cf0', '#4d7cfe'];
  return `<div class="ar-dna">${R.map((t, j) => `<div><b>${q[j]}%</b><span>${esc(t)}<i style="width:${q[j] * 2.3}%;background:${C[j]}"></i></span></div>`).join('')}<p>${esc(X.DNA1[h % X.DNA1.length])}</p></div>`;
};
const molde = (G, r) => { const n = r.n, m = !r.h; return `<div class="ar-ach"><div class="ar-qd mo">${m ? VELA : cara(Object.assign({ id: 'ar' + n.k, first: n.f, g: n.g, age: lim((n.d || 0) - n.b, 30, 78), av: n.av }, RET))}</div><b>${esc(n.f ? `${n.f} ${n.l}`.trim() : 'Sem registro')}</b><small>${esc(`${r.r} · ${n.b} a ${n.d}`)}</small><p>${esc(r.t)}</p></div>`; };
const viewDesc = () => {
  const G = B.G, s = st(G).s, g = grafo(G, false), A = [...g.N.values()].filter(n => n.arq && marca(n.fl, 'y')).sort((a, b) => a.b - b.b), tem = !cheia(G) && alvos(G).L.length, q = contador(G), it = [];
  const dono = q ? `${gk(q.g, 'do', 'da')} ${seu(q)}` : G.me.age >= 40 ? 'que ficou com você' : '', ano = s.cx === G.year, pr = B.price(390), fora = !livre(G);
  const cx = G.me.age < 8 ? 'Tem uma caixa no alto do armário. Você ainda não alcança' : fora ? 'A caixa ficou em casa' : !dono ? 'Ninguém mais velho para explicar as fotos' : ano ? 'Por este ano chega de poeira. Volte no próximo' : !tem ? 'Você já viu tudo. No fundo só tem naftalina' : 'Um objeto por ano, com calma';
  it.push({ icon: '📦', t: G.royal ? `Abrir o baú ${dono || 'do palácio'}` : `Abrir a caixa ${dono || 'de fotos'}`, s: cx, dis: G.me.age < 8 || fora || !dono || ano || !tem, fn: () => dono && !fora && UI().act(async () => {
    const O = B.shuffle(X.CAIXA.slice()).slice(0, 3), i = await UI().modal({ icon: '📦', title: 'Dentro da caixa', text: `Cheira a naftalina e biscoito velho. ${q ? `${cap(seu(q))} deixou você escolher uma coisa.` : 'Dá para puxar uma coisa sem derrubar o resto.'}`, choices: O.map(o => ({ t: `${o[0]} ${o[1]}` })).concat([{ t: 'Fechar a caixa' }]) });
    if (i == null || i > 2) return null; s.cx = G.year; const r = revela(G); if (!r) return { t: 'Era só papel de bala.', icon: '📦', keep: true, nolog: true }; if (q) B.bond(q, 4);
    const fala = q ? (r.h ? B.freshPick('ar_disse', X.QUEMDISSE)(cap(seu(q)), r.n.f, `${gk(r.n.g, 'o', 'a')} ${r.r.toLowerCase()}`) : `${cap(seu(q))} olhou bastante tempo e devolveu para a caixa com cuidado.`) : '';
    return { t: r.h ? `Na caixa de fotos, você descobriu ${gk(r.n.g, 'o', 'a')} ${r.r.toLowerCase()} ${r.n.f}${r.ep ? ': ' + minus(r.tit) : ', de quem ninguém falava'}.` : 'Na caixa de fotos, uma parte da família apareceu sem nome no papel.', icon: r.i, title: r.tit, html: `<p class="ar-p">${esc(`${O[i][1]}. ${fala}`)}</p>${molde(G, r)}`, c: r.h ? 'good' : '', keep: true };
  }) });
  if (s.dna) it.push({ icon: '🧬', t: 'Seu resultado do BoboDNA', s: `Feito em ${s.dna}`, go: true, fn: () => UI().push(() => ({ title: 'BoboDNA', top: dnaHtml(B.G) })) });
  else it.push({ icon: '🧬', t: 'Fazer o teste BoboDNA', s: G.me.age < 18 ? 'Só a partir dos 18' : fora ? 'O laboratório não coleta aí' : `Cuspir num tubo por ${B.fmt(pr)} e achar até dois parentes antigos`, dis: G.me.age < 18 || fora, fn: () => UI().act(() => {
    if (!B.pay(pr)) return { t: 'O dinheiro não deu para o tubo.', icon: '💸', toast: true, nolog: true };
    s.dna = G.year; const R = [revela(G), revela(G)].filter(Boolean);
    return { t: `O BoboDNA respondeu: você é 100% ${sobren(G)}, com as misturas de sempre.${R.length ? ` E ${R.length === 1 ? 'uma moldura nova entrou' : 'duas molduras novas entraram'} na árvore.` : ''}`, icon: '🧬', title: 'Chegou o resultado', html: dnaHtml(G) + R.map(r => molde(G, r)).join(''), c: 'good', keep: true };
  }) });
  it.push({ h: 'Quem já voltou para a árvore', r: A.length ? String(A.length) : '' });
  if (!A.length) it.push({ note: 'Por enquanto a família começa nos avós. Antes deles teve muita gente, e alguém guardou uma foto.' });
  for (const n of A) { const h = marca(n.fl, 'h'), H = h && (X.HIST[h] || X.HISTR[h]); it.push({ icon: H ? H.i : marca(n.fl, 'c') ? '📷' : '🕯️', t: n.f ? `${n.f}${n.l ? ' ' + n.l : ''}` : 'Sem registro', s: `${rel(g, n.k)}, ${n.b} a ${n.d}${H ? '. ' + H.s : ''}`, go: true, fn: () => abre(n.k) }); }
  return { title: 'Antepassados', items: it };
};
const viewEnc = () => {
  const G = B.G, s = st(G).s, no = cabeEnc(G), it = [], n = vivos(G).length;
  it.push({ icon: '📣', t: 'Marcar um encontrão', s: no || `${n} parentes, uma data e nenhum acordo`, dis: !!no, hot: !no, fn: () => !no && UI().act(() => marcaEnc(G)) });
  if (s.br && X.BRIGA[s.br.t]) { const g = build(G), a = g.N.get(s.br.a), b = g.N.get(s.br.b); if (a && b) it.push({ h: 'A briga em cartaz' }, { html: `<div class="ar-cd"><i>🍗</i><b>${esc(a.f)} × ${esc(b.f)}</b><p>${esc(cap(X.BRIGA[s.br.t].q))}.</p><small>${esc(`Desde ${s.br.y0}. ${s.br.n >= 2 ? 'No próximo encontrão dá para resolver de uma vez.' : 'Ainda está quente demais para alguém resolver.'}`)}</small></div>` }); }
  if (s.ft && s.ft.length) it.push({ h: 'Fotos', r: s.en ? `${s.en.n} ${s.en.n === 1 ? 'encontrão' : 'encontrões'}` : '' }, ...s.ft.slice().reverse().map(f => ({ html: fotoHtml(G, f) })));
  else it.push({ note: 'Um encontrão tem três coisas obrigatórias: a foto com todo mundo, a camiseta igual e a briga de sempre. Dá para repetir a cada quatro anos.' });
  return { title: 'Encontrão da família', items: it };
};
Object.assign(AR, { viewFama, viewTrad, viewDesc, viewEnc, viewLista, marcaEnc, revela, resumo, famaDe, famaTxt, lema, lendaTxt, lenda, st, simbolos });

// ======================================================================
// 13. A CÂMERA SOBE PELA ÁRVORE (ao escolher quem continua)
// ======================================================================
AR.camera = (G, kidId, fim) => {
  const app = typeof document !== 'undefined' && document.getElementById('app'); let ov = null, acabou = false, raf = 0, tm = 0;
  const sai = () => { if (acabou) return; acabou = true; cancelAnimationFrame(raf); clearTimeout(tm); try { fim(); } finally { if (ov) { ov.classList.add('sai'); setTimeout(() => ov.remove(), 450); } } };
  try {
    const g = grafo(G, false), L = layout(g), kid = G.npcs.find(p => p.id === kidId), hk = K(kidId); if (!app || !kid || !L.pos.has(hk)) return sai();
    // o caminho mais fundo, preferindo quem já foi jogado
    const fundo = (k, i = 0) => { const n = g.N.get(k); if (!n || i > 40) return 0; return (n.v ? 3 : 1) + Math.max(0, ...[n.pa, n.pb].filter(z => z && L.pos.has(z)).map(z => fundo(z, i + 1))); };
    const via = ['*']; for (;;) { const n = g.N.get(via[via.length - 1]), P = [n.pa, n.pb].filter(z => z && L.pos.has(z) && !via.includes(z)); if (!P.length || via.length > 24) break; via.push(P.sort((a, b) => fundo(b) - fundo(a))[0]); }
    const c = conta(g), topo = g.N.get(via[via.length - 1]), S = sobren(G), leg = n => (n.eu ? [B.name(G.me), `${G.birthYear} a ${G.year}`] : [n.f ? `${n.f} ${n.l || ''}`.trim() : 'Sem registro', [n.b != null ? (n.d != null ? `${n.b} a ${n.d}` : `desde ${n.b}`) : '', n.v ? n.v.t : marca(n.fl, 'h') ? (X.HIST[marca(n.fl, 'h')] || X.HISTR[marca(n.fl, 'h')] || {}).s : rel(g, n.k)].filter(Boolean).join(' · ')]);
    const gente = `${c.v + c.m} pessoas${topo.b != null ? `, desde ${topo.b}` : ''}`;
    ov = document.createElement('div'); ov.className = 'ar-cam'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', `A família ${S}`);
    if (semMov()) {
      ov.classList.add('par');
      ov.innerHTML = `<div class="ar-cb">${brasao(G)}<h2>${esc(osS(G))}, ${esc(famaTxt(G))}</h2><p>${esc(gente)}</p><ol>${via.slice().reverse().map(k => { const l = leg(g.N.get(k)); return `<li><b>${esc(l[0])}</b> <span>${esc(l[1])}</span></li>`; }).join('')}<li class="ag"><b>${esc(kid.first)}</b> <span>continua daqui</span></li></ol><button class="btn primary big">Continuar</button></div>`;
      app.appendChild(ov); const b = ov.querySelector('button'); b.onclick = sai; b.focus(); return;
    }
    ov.innerHTML = `<div class="ar-ce" aria-hidden="true"></div>${telaHtml(g, L)}<div class="ar-cl" aria-live="polite"><b></b><span></span></div><div class="ar-cz">${brasao(G, { nu: true })}<b>${esc(osS(G))}</b><span>${esc(famaTxt(G))}</span><small>${esc(gente)}</small></div><button class="ar-pu">Pular</button>`;
    app.appendChild(ov); ov.querySelectorAll('.ar-n').forEach(n => { n.tabIndex = -1; }); ov.querySelector('.ar-pu').onclick = e => { e.stopPropagation(); B.sfx('tap'); sai(); }; ov.onclick = sai;
    const cv = ov.querySelector('.ar-cv'), cl = ov.querySelector('.ar-cl'), W = ov.clientWidth || 375, H = ov.clientHeight || 700, pt = k => { const p = L.pos.get(k); return [p.x, p.y + 34]; };
    const tudo = lim(Math.min(W / L.W, H * 0.62 / L.H) * 0.94, 0.12, 0.8), KF = [], up = Math.min(3600, via.length * 720), meioT = [L.W / 2, L.H / 2 + (H * 0.13) / tudo]; let t = 0;
    const add = (d, p, z, ev) => { KF.push({ t0: t, t1: t += d, p, z, ev }); };
    add(700, pt('*'), 1.35, '*'); via.slice(1).forEach((k, i, A) => add(up / A.length, pt(k), i === A.length - 1 ? 1.25 : 1.1, k)); add(1000, pt(via[via.length - 1]), 1.25);
    add(1200, meioT, tudo, '#'); add(1300, meioT, tudo); add(1500, pt(hk), 1.55, hk); add(1100, pt(hk), 1.55);
    const diz = k => { if (k === '#') { ov.classList.add('tudo'); cl.classList.remove('on'); B.sfx('pop'); return; } ov.classList.remove('tudo'); const n = g.N.get(k), l = k === hk ? [`${kid.first} ${kid.last}`, 'Daqui em diante, é com você.'] : leg(n); cl.innerHTML = `<b>${esc(l[0])}</b><span>${esc(l[1])}</span>`; cl.classList.add('on'); const e = ov.querySelector(`[data-k="${k}"]`); if (e) e.classList.add(k === hk ? 'vez' : 'luz'); B.sfx(k === hk ? 'good' : 'pop'); };
    const suave = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2); let ini = 0, i = -1, de = { p: pt('*'), z: 1.35 };
    const passo = T => {
      if (acabou) return; if (!ini) ini = T; const e = T - ini;
      while (i < KF.length - 1 && (i < 0 || e >= KF[i].t1)) { if (i >= 0) de = { p: KF[i].p, z: KF[i].z }; i++; if (KF[i].ev) diz(KF[i].ev); }
      const f = KF[i], q = suave(lim((e - f.t0) / (f.t1 - f.t0), 0, 1)), z = Math.exp(Math.log(de.z) + (Math.log(f.z) - Math.log(de.z)) * q), x = de.p[0] + (f.p[0] - de.p[0]) * q, y = de.p[1] + (f.p[1] - de.p[1]) * q;
      cv.style.transform = `translate(${W / 2 - x * z}px,${H * 0.44 - y * z}px) scale(${z})`;
      if (e >= t) return sai(); raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo); tm = setTimeout(sai, t + 5000);
  } catch (e) { console.error('ar câmera', e); sai(); }
};

// ======================================================================
// 14. GANCHOS
// ======================================================================
const heirSub = (G, p) => { const c = p.kdSpouse && G.npcs.find(x => x.id === p.kdSpouse && x.alive), ns = G.npcs.filter(x => x.rel === 'neto' && x.alive && x.parentId === p.id), n = ns.length, j = p.age >= 16 && p.job && !/^(Estud|Desemp|-)/.test(p.job) ? p.job : ''; return [j, c ? `${gk(p.g, 'casado', 'casada')} com ${c.first}` : '', n ? `${n} filh${ns.every(x => x.g === 'f') ? 'a' : 'o'}${n > 1 ? 's' : ''}` : ''].filter(Boolean).join(', '); };
function instala() {
  const S = B.screens; if (!S) return;
  if (S.viewTree !== AR.view) S.viewTree = AR.view;
  if (S.death && !S.death._ar && typeof document !== 'undefined') {
    const d0 = S.death, w = function () {
      const r = d0.apply(this, arguments);
      try {
        const G = B.G, el = document.getElementById('scr-death'); if (!G || !G.dead || !el) return r;
        el.querySelectorAll('[data-kid]').forEach(b => {
          if (b._ar || !b.onclick) return; b._ar = true; const f = b.onclick, p = G.npcs.find(x => x.id === b.dataset.kid), s = p && heirSub(G, p);
          if (s) { const m = document.createElement('small'); m.className = 'ar-hs'; m.textContent = s; b.appendChild(m); b.classList.add('ar-hb2'); }
          let ja = false; b.onclick = () => { if (ja) return; ja = true; B.sfx('tap'); AR.camera(G, b.dataset.kid, () => { if (B.G === G) f.call(b); }); }; // a vida pode ter sido trocada por outra durante a cena (js/cloud.js)
        });
      } catch (e) { console.error('ar morte', e); }
      return r;
    };
    for (const k in d0) w[k] = d0[k]; w._ar = true; S.death = w;
  }
  bisneto(); if (B.tarde) B.tarde(bisneto); // old.js pode chegar depois (as ondas do index.html)
}
function bisneto() {
  const e = (B.EVENTS || []).find(x => x.id === 'ol_bisneto');
  if (e && e.fx && !e._ar) { e._ar = true; const f0 = e.fx; e.fx = function (G, c) { const r = f0.apply(this, arguments); try { if (c && c.nome && c.n) { const s = st(G).s; (s.bz = s.bz || []).push([c.nome, c.g, G.year, K(c.n.id)]); } } catch (x) { console.error('ar bisneto', x); } return r; }; }
}
AR.instala = instala;
instala();
// cunhado e sobrinho chegam sem dizer de quem são: o diário do ano conta
const ligaFam = G => {
  const L = G.npcs.filter(p => (p.rel === 'cunhado' || p.rel === 'sobrinho') && !p.arL && !p.arS && !p.arP && !p.cunhadoOf && !p.ofSib && !p.rlInlawOf && !p.arN); if (!L.length) return;
  const I = G.npcs.filter(p => p.rel === 'irmao'), tx = []; for (const b of G.log || []) for (const it of b.items || []) if (/se casou com|teve um/.test(it.t || '')) tx.push(it.t);
  for (const p of L) {
    const cun = p.rel === 'cunhado', q = cun ? ` se casou com ${p.first} ${p.last}.` : ` de ${p.first}. 👶`, t = tx.find(z => z.includes(q)), m = t && /^(?:Meio-irmão|Meia-irmã|Irmão|Irmã) (.+?) (?:se casou|teve um)/.exec(t), i = m && I.find(x => x.first === m[1]);
    if (i) p[cun ? 'arS' : 'arP'] = K(i.id); else p.arN = 1; // sem pista: o desenho escolhe o irmão mais provável, em pontilhado
  }
};
AR.ligaFam = ligaFam;
const NOVAF = [
  (S, t) => `Uma vizinha nova perguntou quem eram vocês. “Os ${S}? São aqueles ${t}.”`,
  (S, t) => `A moça da farmácia leu o seu nome na receita: “${S}? Dos ${S} ${t}?”`,
  (S, t) => `O carteiro não achava o número e perguntou pelos ${S}. “Os ${t}?” A rua inteira apontou para a sua casa.`,
  (S, t) => `Numa fila, alguém contou uma história e terminou assim: “Típico dos ${S}, ${t}.” Era sobre vocês.`
];
B.on('afterYear', G => {
  try {
    if (!G || G.dead) return; instala(); ligaFam(G);
    const s = st(G).s, a = G.me.age;
    if (a < 6) return;
    const tr = tradDe(G); if (tr && tr.ly < G.year - 1 && vivos(G).length) { tr.n++; tr.ly = G.year - 1; if (livre(G) && B.chance(0.06)) B.cor({ k: 'ar_trad', p: 1, fn: () => B.freshPick('ar_tradl', X.TRADL)(X.TRAD[tr.id].t, tr.n, B.freshPick('ar_tr_' + tr.id, X.TRAD[tr.id].l.concat(X.TRADG))) }); }
    if (a >= 14) {
      const f = famaDe(G);
      if (f && f !== s.fm) { const falar = !s.fmy || G.year - s.fmy >= 9; s.fm = f; if (falar) { s.fmy = G.year; if (livre(G)) B.cor({ k: 'ar_fama', p: 3, fn: () => B.freshPick('ar_novaf', NOVAF)(sobren(G), X.FAMA[f].t.replace(/^que/, 'que')) }); } }
    }
    const d = lenda(G);
    if (d && d.v < 3 && (a === 30 || a === 58) && G.year - (d.vy || d.y0) >= 12) { const q = contador(G); if (q && livre(G)) { cresce(G); B.cor({ k: 'ar_lenda', p: 2, fn: () => B.freshPick('ar_conta', X.CONTA)(cap(seu(q)), lendaTxt(G, d)) }); } }
  } catch (e) { console.error('ar ano', e); }
}, 62);

B.addMenu('people', { id: 'ar', order: 30, top: true, prison: true, space: true, busca: 'genealogia brasão sobrenome antepassados avós encontrão parentes DNA lema tradição lenda', item: G => ({ icon: '🌳', t: 'Árvore da família', s: G.me.age < 6 ? 'Quem é quem' : `${osS(G)}, ${famaTxt(G)}`, go: true, fn: () => UI().push(AR.view) }) });
B.DEATH.push({ id: 'ar', order: 86, html: G => {
  try {
    const V = vidas(G), eu = V[V.length - 1], antes = new Set(V.slice(0, -1).flatMap(v => FEITO.filter(t => v.T[t] && X.TAG[t].y).map(t => X.TAG[t].y[0]))), nv = simbolos(G).filter(z => FEITO.some(t => eu.T[t] && X.TAG[t].y && X.TAG[t].y[0] === z.y) && !antes.has(z.y));
    return `<div class="ar-dt">${brasao(G, { nu: true })}<div><b>${esc(osS(G))}, ${esc(famaTxt(G))}</b><small>${esc(nv.length ? `${antes.size ? 'O brasão ganhou' : nv.length > 1 || /^(as|os) /.test(nv[0].n) ? 'No brasão ficaram' : 'No brasão ficou'} ${lista(nv.slice(0, 4).map(z => z.n))}.` : 'O brasão continua como estava, e a família continua a mesma.')}</small></div></div>`;
  } catch (e) { console.error('ar óbito', e); return ''; }
} });

B.css(`
.ar-vp{position:relative;height:min(56vh,470px);min-height:320px;border-radius:20px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;border:2px solid var(--line);background:radial-gradient(var(--line) 1.3px,transparent 1.8px) 0 0/22px 22px,var(--bg2)}
.ar-vp:active{cursor:grabbing}
.ar-cv{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.ar-cv.an{transition:transform .38s cubic-bezier(.3,.9,.4,1)}
.ar-ln{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.ar-ln path{fill:none;stroke:#c9a35a;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.ar-ln .l{stroke:#14a39a}.ar-ln .r{stroke:#9a6be0}.ar-ln .u{stroke:#ff7a5c;stroke-width:3.6}.ar-ln .u.ex{stroke:#b9b2a6;stroke-width:3}
.ar-ln .vg{stroke-dasharray:2 7}.ar-ln .exm{stroke:#b9b2a6;stroke-width:2.6}.ar-ln .ad{fill:#ff5a4e;stroke:var(--bg2);stroke-width:1.5}
.ar-n{position:absolute;width:76px;padding:0;background:none;border:0;display:flex;flex-direction:column;align-items:center;color:var(--tx);line-height:1.1;-webkit-tap-highlight-color:transparent}
.ar-a{width:58px;height:58px;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 3px var(--card),0 0 0 5px #8fc9a8;display:grid;place-items:center;font:700 26px var(--f-t);color:var(--tx2)}
.ar-a .av,.ar-qd .av{width:100%;height:100%;display:block;pointer-events:none}
.ar-n b{margin-top:8px;max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 12.5px var(--f-b);background:var(--bg2);padding:0 4px;border-radius:6px}
.ar-n small{max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;font-weight:700;color:var(--tx2);background:var(--bg2);padding:0 3px;border-radius:5px}
.ar-n.eu .ar-a{box-shadow:0 0 0 3px var(--card),0 0 0 8px var(--sun);transform:scale(1.08)}
.ar-n.eu b{background:var(--sun);color:var(--ink);padding:1px 8px;margin-top:11px}
.ar-n.mo .ar-a,.ar-qd.mo{border-radius:9px;background:#efe2c4;box-shadow:0 0 0 4px #fbf4e2,0 0 0 5px #cdb98f,0 3px 7px 4px rgba(60,40,10,.16)}
.ar-n.mo .ar-a .av,.ar-qd.mo .av{filter:sepia(.72) saturate(.75) contrast(.94)}
.ar-n.pl .ar-a,.ar-qd.pl{box-shadow:0 0 0 4px #fbf4e2,0 0 0 7px #d9a521,0 3px 7px 6px rgba(60,40,10,.16)}
.ar-n.q .ar-a,.ar-n.fa .ar-a{border-radius:9px;background:transparent;box-shadow:none;border:3px dashed var(--tx2);opacity:.75}
.ar-n.q b{color:var(--tx2);font-size:11px}
.ar-n.foco .ar-a{animation:arfoco 1s ease-in-out 2}
@keyframes arfoco{50%{transform:scale(1.18)}}
.ar-g{position:absolute;right:2px;top:-7px;font:700 11px var(--f-t);background:#d9a521;color:#1e1b2e;border-radius:9px;padding:2px 6px;border:2px solid var(--card)}
.ar-n.eu .ar-g{background:var(--sun)}
.longe .ar-n b,.longe .ar-n small{visibility:hidden}.longe .ar-ln path{stroke-width:5}
.medio .ar-n small{visibility:hidden}.medio .ar-n b{font-size:14.5px}
.ar-fx{position:absolute;left:0;top:0;pointer-events:none}
.ar-fx span{position:absolute;left:7px;top:0;white-space:nowrap;font:700 10px var(--f-t);color:var(--tx2);background:var(--bg2);border-radius:7px;padding:1px 6px;transition:opacity .2s}
.ar-ct{display:grid;grid-template-columns:46px 46px 1fr 1fr;gap:7px;margin-top:8px}
.ar-ct button{height:42px;border-radius:13px;background:var(--card);border:2px solid var(--line);font:700 15px/1 var(--f-t);color:var(--tx)}
.ar-ct button:nth-child(-n+2){font-size:22px}
.row.ar-mo .ri{background:#efe2c4}.row.ar-mo .ri .av{filter:sepia(.72) saturate(.75)}
.ar-lg{font-size:13px;font-weight:600;color:var(--tx2);text-align:center;margin:7px 4px 10px}
.ar-fm{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--card);border:2px solid var(--sun);border-radius:18px;padding:10px 14px 10px 10px;margin-bottom:9px;color:var(--tx);font-size:15px;line-height:1.3}
.ar-fm b{font-family:var(--f-t);font-weight:700}.ar-fm em{display:block;color:var(--tx2);font-size:13px;margin-top:3px}
.ar-fb{flex:none;width:62px}.ar-br{display:block;width:100%;height:auto}.ar-br{filter:drop-shadow(0 0 1px light-dark(transparent,rgba(255,255,255,.8)))}.ar-cam .ar-br,.ar-dt .ar-br{filter:drop-shadow(0 0 1px rgba(255,255,255,.8))}
.ar-bio{text-align:center;padding:12px 0 4px}.ar-bio h3{font:700 23px/1.15 var(--f-t);margin:14px 0 2px}.ar-bio p{color:var(--tx2);font-weight:700;font-size:14px;margin:0}
.ar-qd{width:112px;height:112px;margin:0 auto;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 4px var(--card),0 0 0 7px #8fc9a8}
.ar-ti{display:inline-block;margin-top:9px;background:var(--sun);color:var(--ink);font:700 14px var(--f-t);padding:5px 13px;border-radius:12px}
.ar-p{font-size:15.5px;line-height:1.5;margin:10px 6px;text-align:left}
.ar-q{font-size:16px;line-height:1.45;font-style:italic;margin:4px 8px 12px}
.ar-tl{border-left:3px solid var(--line);margin:4px 6px 14px 12px;padding-left:14px}
.ar-tl div{position:relative;padding:5px 0;font-size:14.5px;line-height:1.38}.ar-tl b{display:block;font:700 12.5px var(--f-t);color:var(--tx2)}
.ar-tl div::before{content:'';position:absolute;left:-21px;top:9px;width:9px;height:9px;border-radius:50%;background:var(--sun-d);border:2px solid var(--bg)}
.ar-fe{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:6px 12px;margin-bottom:10px}
.ar-fe div{display:flex;gap:11px;align-items:center;padding:7px 0;font-size:14.5px;line-height:1.35}.ar-fe div+div{border-top:1px solid var(--line)}
.ar-fe svg{width:25px;height:25px;flex:none}.ar-fe i{width:25px;text-align:center;flex:none}
.ar-hb{text-align:center;padding:6px 14px 2px}.ar-hb .ar-br{width:min(230px,62vw);margin:0 auto}.ar-hb h3,.ar-fm>span:last-child,.ar-dt b,.ar-cz span,.ar-cb h2{text-wrap:balance}.ar-hb h3{font:700 20px/1.2 var(--f-t);margin:8px 0 4px}.ar-hb p{font-style:italic;color:var(--tx2);margin:0;font-size:15.5px}
.ar-cd{position:relative;background:var(--card);border:2px solid var(--line);border-radius:18px;padding:13px 14px 13px 60px;margin-bottom:9px}
.ar-cd>i{position:absolute;left:15px;top:13px;font-size:29px;font-style:normal}.ar-cd b{font:700 17px var(--f-t)}.ar-cd p{margin:3px 0 5px;font-size:15px;line-height:1.42}.ar-cd small{color:var(--tx2);font-weight:700;font-size:12.5px}
.ar-cd.ld p{font-style:italic}
.ar-fg{margin:0 0 12px;background:#fffdf6;color:#2a2540;border-radius:8px;padding:9px 9px 12px;box-shadow:0 2px 9px rgba(0,0,0,.18);text-align:center}
.ar-ft{display:block;width:100%;height:auto;border-radius:4px}.ar-fg figcaption{padding-top:8px;font-size:13.5px;line-height:1.35}.ar-fg figcaption b{display:block;font:700 15.5px var(--f-t)}.ar-fg figcaption span{display:block}
.ar-dna{text-align:left;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px 14px;margin:6px 0 10px}
.ar-dna div{display:flex;gap:10px;padding:6px 0;font-size:14.5px;line-height:1.3}.ar-dna b{font:700 16px var(--f-t);width:42px;flex:none}.ar-dna span{flex:1}.ar-dna i{display:block;height:7px;border-radius:9px;margin-top:4px;max-width:100%}.ar-dna p{margin:8px 0 2px;color:var(--tx2);font-size:14px}
.ar-ach{margin:12px 0 4px;text-align:center}.ar-ach .ar-qd{width:92px;height:92px;margin-bottom:12px}.ar-ach b{display:block;font:700 18px var(--f-t)}.ar-ach small{color:var(--tx2);font-weight:700}.ar-ach p{font-size:15px;line-height:1.48;margin:7px 4px;text-align:left}
#dExtra{max-width:100%}/* a fila de fotos do álbum alargava a tela de fim e cortava as bordas */
.ar-dt{display:flex;gap:13px;align-items:center;text-align:left;background:rgba(255,255,255,.07);border-radius:18px;padding:12px 14px;width:100%;max-width:420px;margin:10px 0}
.ar-dt .ar-br{width:68px;flex:none}.ar-dt b{font:600 16px/1.25 var(--f-t);display:block}.ar-dt small{opacity:.8;font-size:13px;line-height:1.35;display:block;margin-top:3px}
.ar-hb2{flex-wrap:wrap;row-gap:0}.ar-hs{flex-basis:100%;padding-left:46px;margin-top:-6px;font:600 12.5px var(--f-b);opacity:.72;text-align:left}
.ar-cam{position:absolute;inset:0;z-index:65;overflow:hidden;background:linear-gradient(#0d0b1c,#231c46 58%,#4a2f55);color:#fff;animation:arent .35s ease-out;cursor:pointer}
.ar-cam.sai{opacity:0;transition:opacity .42s;pointer-events:none}@keyframes arent{from{opacity:0}}
.ar-ce{position:absolute;inset:0;background:radial-gradient(#fff 1px,transparent 1.6px) 0 0/71px 83px,radial-gradient(#ffd35c 1px,transparent 1.7px) 31px 47px/113px 97px;opacity:.5}
.ar-cam .ar-n{color:#fff;pointer-events:none}.ar-cam .ar-n b{background:rgba(13,11,28,.7)}.ar-cam .ar-n small{background:none;color:#ffffffa8}.ar-cam .ar-n .ar-a{filter:brightness(.62);transition:filter .5s}
.ar-cam .ar-n.luz .ar-a,.ar-cam .ar-n.vez .ar-a{filter:none}.ar-cam .ar-n.luz .ar-a::after{content:'';position:absolute;left:3px;top:-6px;width:70px;height:70px;border-radius:14px;box-shadow:0 0 26px 7px rgba(255,211,92,.75)}
.ar-cam .ar-n.eu .ar-a{box-shadow:0 0 0 4px #fbf4e2,0 0 0 7px #d9a521}.ar-cam .ar-n.eu b{background:#d9a521}
.ar-cam .ar-n.vez .ar-a{box-shadow:0 0 0 3px #fff,0 0 0 8px var(--sun),0 0 44px 16px rgba(255,200,61,.6)}
.ar-cam .ar-ln path{stroke-opacity:.75}.ar-cam .ar-ln .ad{stroke:#231c46}.ar-cam.tudo .ar-n .ar-a{filter:none}.ar-cam.tudo .ar-n b,.ar-cam.tudo .ar-n small{visibility:hidden}
.ar-cl{position:absolute;left:0;right:0;bottom:0;padding:70px 24px max(74px,env(safe-area-inset-bottom));text-align:center;background:linear-gradient(transparent,rgba(13,11,28,.88) 45%);opacity:0;transition:opacity .25s;pointer-events:none}
.ar-cl.on{opacity:1}.ar-cl b{display:block;font:700 26px/1.15 var(--f-t)}.ar-cl span{display:block;margin-top:5px;font-size:15.5px;font-weight:600;opacity:.88}
.ar-cz{position:absolute;left:0;right:0;bottom:62px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 24px;opacity:0;transform:translateY(16px);transition:.45s;pointer-events:none}
.ar-cam.tudo .ar-cz{opacity:1;transform:none}.ar-cz .ar-br{width:112px;margin-bottom:8px}.ar-cz b{font:700 27px/1.1 var(--f-t)}.ar-cz span{font-size:16px;font-weight:600;margin-top:3px}.ar-cz small{opacity:.75;margin-top:5px;font-size:13.5px}
.ar-pu{position:absolute;right:14px;top:max(14px,env(safe-area-inset-top));min-height:42px;padding:8px 16px;border-radius:13px;background:rgba(255,255,255,.16);color:#fff;font:600 15px var(--f-t)}
.ar-cam.par{overflow:auto;cursor:default}.ar-cb{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 22px;text-align:center}.ar-cb .ar-br{width:150px}.ar-cb h2{font:700 23px/1.2 var(--f-t);margin:12px 0 4px}.ar-cb p{opacity:.8;margin:0 0 14px}
.ar-cb ol{list-style:none;padding:0;margin:0 0 20px;width:100%;max-width:360px;text-align:left}.ar-cb li{padding:7px 0;border-bottom:1px solid rgba(255,255,255,.13);font-size:14.5px}.ar-cb li span{opacity:.75}.ar-cb li.ag b{color:var(--sun)}
`);
})();
