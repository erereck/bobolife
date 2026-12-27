/* BoboLife — Na beira do campo (prefixo td_): a temporada de quem treina um time, em cinco cenas de um toque.
   CARREGAR DEPOIS de treinador_txt.js, futebol.js, longas_fases.js, menus.js, descoberta.js e diario.js; ANTES de ese.js.
   Ex-jogador continua em G.ft.v2 (futebol.js). Quem nunca jogou tem a carreira em G.td.v, no mesmo formato, com t nível: -2 sub-13 · -1 várzea · 0 a 2 divisões · 3 e 4 fora · 5 seleção.
   G.td = { v, f time m|f, au auxiliar, e elenco [nome, g, mania, precisa, nasceu, nível, humor, já sabe, npc], of convites, o temporada aberta, u última página,
            cd caderno [ano, frase ou texto, nome, g, nasceu, time, colocação, nota, já voltou], ml crianças de antes [nome, g, nasceu, ano, entrou, voltou], h [de, até, time, taças], fi filhos } */
'use strict';
(function () {
const B = window.B, TD = B && B.sys && B.sys.treinador, FT = B && B.sys && B.sys.futebol, SP = B && B.sys && B.sys.special, X = TD && TD.X;
if (!X || !FT || !FT.tec || !SP || !B.addMenu) return;
const T = FT.tec, UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), R = (a, b) => B.rand(a, b), CH = p => B.chance(p), PK = a => B.pick(a), cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), id = G => G.me.age, fp = (k, L) => B.freshPick('td_' + k, L), idx = L => L.map((_, i) => i);
// sorteia um índice que ainda não saiu nesta vida, só entre os que cabem agora
const fi = (k, L, ok) => {
  const w = B.G.wtx && typeof B.G.wtx === 'object' ? B.G.wtx : (B.G.wtx = {}), u = w['td_' + k] = w['td_' + k] || [], p = idx(L).filter(i => !ok || ok(i)); let c = p.filter(i => !u.includes(i));
  if (!c.length) { const fica = u.filter(i => p.includes(i)).slice(-Math.floor(p.length / 3) || p.length); w['td_' + k] = u.filter(i => !p.includes(i) || fica.includes(i)); c = p.filter(i => !fica.includes(i)); if (!c.length) c = p; }
  const i = B.fresco ? B.fresco('td_' + k, c) : PK(c); w['td_' + k].push(i); return i;
};
const N = 0, GN = 1, MA = 2, PR = 3, NA = 4, LV = 5, HU = 6, SA = 7, NP = 8;
const ex = G => !!(G.ft && G.ft.v2 && G.ft.v2.k === 'tec');
const V = TD.v = G => (ex(G) ? G.ft.v2 : (G.td && G.td.v) || null);
const st = G => { const s = G.td && typeof G.td === 'object' ? G.td : (G.td = {}); for (const k of ['cd', 'ml', 'h', 'fi']) if (!Array.isArray(s[k])) s[k] = []; return s; };
const br = () => B.G.country === 'BR', nv = v => (v.t === -2 ? 'e' : v.t === -1 ? 'v' : 'p'), clube = v => FT.club(v.cid);
const fb = G => T.fbOf(G), exJog = G => { const f = fb(G); return !!f && f.stage === 'aposentado' && f.seasons >= 3; }, craque = G => { const f = fb(G); return !!f && f.stage === 'aposentado' && (f.tier >= 2 || f.caps > 0); };
const prof = G => !!(G.edu && (G.edu.major === 'edfisica' || (Array.isArray(G.edu.done) && G.edu.done.some(x => (x && x.m || x) === 'edfisica')))) || !!(G.job && G.job.id === 'personal_trainer');
const pode = G => id(G) >= 20 && !G.prison && !B.away() && !G.royal && !(G.rs && G.rs.in) && !(fb(G) && fb(G).stage !== 'aposentado');
const tec = () => B.g('técnico', 'técnica');

// ---------- texto ----------
const tx = TD.tx = (G, s, o = {}) => {
  const p = o.M || o.P || {}, v = o.v || V(G), s0 = G.td || {}, au = s0.au || { n: 'Nivaldo', g: 'm' };
  const val = { P: (o.P || {}).n, M: (o.M || {}).n, X: au.n, C: o.C || (v && v.cid ? clube(v).s : 'time'), D: o.D, n: o.n, a: o.a, i: o.i, y: o.y, w: o.w, t: o.t };
  return String(br() ? s : String(s).replace(/ da várzea/g, ' dos amadores').replace(/,? na várzea/g, ' entre os amadores')).replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (z, a, b) => B.g(a, b)).replace(/<([^<>|]*)\|([^<>|]*)>/g, (z, a, b) => (p.g === 'f' ? b : a)).replace(/\{(\w+)\}/g, (z, k) => (val[k] == null ? z : val[k])).replace(/^o (?=\p{Lu})/u, 'O ').replace(/([.!?]”) (?=\p{Lu})/gu, '$1 ');
};
const P = p => ({ n: p[N], g: p[GN] });

// ---------- o elenco: onze pessoas, com a sua gente no meio ----------
const FAM = { e: [['filho', 'neto', 'sobrinho', 'irmao', 'primo'], 10, 13, 2], v: [['melhoramigo', 'amigo', 'irmao', 'primo', 'cunhado', 'filho', 'sobrinho', 'conjuge'], 17, 52, 2], p: [['filho'], 17, 34, 1] };
const elenco = (G, v) => {
  const s = st(G), k = nv(v), mesmo = s.ec === v.cid; if (mesmo && s.ey === G.year && s.e && s.e.length === 11) return s.e;
  const f = s.f || G.me.g, vivo = p => { if (!p[NP]) return true; const q = B.npc(p[NP]); return !!q && q.alive && !q.away; };
  let L = Array.isArray(s.e) ? s.e.filter(vivo) : [];
  const num = new Map((s.e || []).map((p, i) => [p, i]));
  if (mesmo) L = L.filter(p => { const a = G.year - p[NA]; return k === 'e' ? a <= 13 : k === 'v' ? a <= 58 && CH(0.86) : a <= 36 && CH(0.8); });
  else L = k === 'p' && s.en === 'p' ? L.filter(p => !p[NP] && p[HU] >= 70 && G.year - p[NA] <= 34).slice(0, 1) : []; // um vem junto
  const jaFoi = L.find(p => p[N] === s.jf); delete s.jf;
  const [rel, a0, a1, mx] = FAM[k], tem = L.filter(p => p[NP]).length;
  const cand = tem >= mx ? [] : B.shuffle(B.npcs(rel).filter(q => q.age >= a0 && q.age <= a1 && !q.away && !(B.perto && !B.perto(q)) && (k === 'e' || q.g === f) && !L.some(p => p[NP] === q.id) && (k !== 'p' || s.fi.includes(q.id)))).slice(0, mx - tem);
  const TI = X.MANIA; const us = {}, au = auxiliar(G, s).n, base = k === 'e' ? 46 : 52, ma = () => fi('ma', TI, i => !(k === 'e' ? 'a' : k === 'v' ? 'c' : 'ac').includes(TI[i][3] || '-') && !L.some(p => p[MA] === i));
  const ap = k === 'v' && G.country === 'BR' ? B.shuffle(X.APEL.filter(n => !L.some(p => p[N] === n))) : [];
  if (jaFoi) jaFoi[MA] = ma();
  while (L.length < 11) {
    const q = cand.shift(), g = q ? q.g : k === 'e' ? PK(['m', 'f']) : f; let n = q ? B.first(q) : '';
    for (let i = 0; !n || (i < 12 && !q && (n === au || L.some(p => p[N] === n))); i++) n = ap.length && CH(0.45) ? ap.pop() : B.freshName(g, CH(0.75) || k !== 'p' ? G.country : 'BR', us);
    L.push([n, g, ma(), q ? 'GCVPFS'[[...String(q.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % 6] : PK(['G', 'C', 'V', 'P', 'F', 'S']), G.year - (q ? q.age : k === 'e' ? R(11, 12) : k === 'v' ? R(18, 46) : R(18, 32)), Math.round(cl(B.gauss(base, 14), 18, 96)), R(42, 62), 0, q ? q.id : 0]);
    if (q && k !== 'p' && q.rel === 'filho' && !s.fi.includes(q.id)) s.fi.push(q.id);
  }
  const fica = mesmo ? L.filter(p => num.has(p)) : [], E = Array(11).fill(null), novos = B.shuffle(L.filter(p => !fica.includes(p))); fica.forEach(p => { E[num.get(p)] = p; }); s.e = E.map(p => p || novos.pop()); if (mesmo && s.up) { const i = s.e.findIndex(p => p[N] === s.up); if (i > 7) { const h = s.e.slice(0, 8).map(p => p[HU] + (p[NP] ? 99 : 0)), j = h.indexOf(Math.min(...h)); [s.e[i], s.e[j]] = [s.e[j], s.e[i]]; } } delete s.up; s.ec = v.cid; s.ey = G.year; s.en = k; return s.e;
};
const media = (L, a, b) => L.slice(a, b).reduce((x, p) => x + p[LV], 0) / Math.max(1, Math.min(b, L.length) - a);

// ---------- começo, convites e fim ----------
const auxiliar = (G, s) => { if (!s.au || (s.au.ct && s.au.ct !== G.country)) { const g = PK(['m', 'f']); s.au = { n: B.freshName(g, G.country), g, ct: G.country }; } return s.au; };
const SAL = t => (t === -2 ? 9600 : t === -1 ? 4200 : T.SAL[t] || 90e3);
const nomeCid = (G, t) => {
  const s = st(G), usados = s.h.map(h => h[2]), livre = L => { const l = L.filter(n => !usados.includes(n)); return PK(l.length ? l : L); };
  if (G.country !== 'BR') return t === -2 ? 'e:' + livre(['Sub-13 ' + B.deCid(G.city)].concat(X.FORA.e.map(c => 'Sub-13 ' + c)).slice(0, s.h.length ? 9 : 1)) : 'z:' + livre(s.h.some(h => /^Amadores/.test(h[2])) ? X.FORA.v : ['Amadores ' + B.deCid(G.city)]);
  return t === -2 ? 'e:' + (prof(G) && G.job && G.job.id === 'professor' && !s.h.length ? 'Sub-13 do Colégio' : livre(X.CAMPO.map(c => 'Sub-13 ' + c))) : 'z:' + livre(X.VARZEA);
};
const assume = (G, v, t, cid) => { const s = st(G); if (t >= 0 && !cid) T.tecClube(G, G.ft || {}, v, t); else { v.cid = cid || nomeCid(G, t); v.t = t; v.gr = 55; v.cy = G.year; } v.i = 0; v.sm = 0; v.cv = null; v.ct = G.country; s.of = null; s.o = null; s.u = null; auxiliar(G, s); if (v.t >= 0) T.especial2(G, G.ft || {}, v); };
const comeca = (G, t, f) => {
  const s = st(G); if (V(G)) return null; s.f = f || s.f || G.me.g;
  s.v = { k: 'tec', y0: G.year, y: G.year - 1, an: 0, tit: 0, pr: fb(G) ? 30 : prof(G) ? 24 : 14, gr: 55 }; s.f1 = 1; assume(G, s.v, t);
  B.log(tx(G, t === -2 ? '📋 Você virou [técnico|técnica] do {C}. São onze crianças, uma bola e {X}, que auxilia e anota tudo.' : ['📋 Você assumiu o {C}, na várzea. O salário é simbólico, e o símbolo é uma marmita.', '📋 Você assumiu o {C}, na várzea. O campo tem uma ladeira, e o time ataca morro acima nos dois tempos.', '📋 Você assumiu o {C}, na várzea. Entregaram um apito, onze coletes e a chave de um armário que não existe mais.', '📋 Você assumiu o {C}, na várzea. O contrato é um aperto de mão, com testemunha e churrasco.'][s.h.length % 4]), 'good');
  B.memory(tx(G, 'Virou [técnico|técnica] do {C}'), '📋'); return true;
};
const sai = (G, v) => { const s = st(G); if (v.cid) { s.h.push([v.cy || v.y0, G.year, clube(v).s, v.tc || 0]); if (s.h.length > 8) s.h.shift(); } v.tc = 0; s.e = null; s.ec = ''; };
const fim = TD.fim = (G, t) => {
  const s = G.td, v = V(G); if (!v) return; if (s && v.cid) sai(G, v); if (s) { s.o = null; s.of = null; s.fz = G.year; }
  if (ex(G)) { T.fim2(G, G.ft, t); return; }
  if (/^Técnic/.test(G.career.special || '')) G.career.special = null; s.v = null; if (t) { B.log(t); B.memory('Largou a prancheta', '👋'); }
};
const nivel = t => (t === -2 ? 'sub-13' : t === -1 ? (br() ? 'várzea' : 'amador') : T.nomeT(t));
const convida = (G, v) => { // quem está empregado
  const s = st(G), pr = v.pr || 0; if (v.cv || G.year - (v.cy || 0) < 1) return;
  if (v.t >= 2 && v.t < 5 && pr >= 84 && (v.tit || 0) >= 2 && !s.sl && id(G) < 70 && CH(0.4)) { s.sl = 1; v.cv = { c: 's:' + T.patria(G), t: 5 }; return; }
  if (v.t >= 0) { if (!ex(G)) T.convite2(G, G.ft || {}, v); return; }
  const t = v.t === -2 ? (pr >= 40 ? 0 : pr >= 24 ? -1 : null) : pr >= 38 ? 0 : null; if (t == null || !CH(0.6)) return;
  if (t < 0) v.cv = { c: nomeCid(G, -1), t: -1 }; else { const L = T.doPais(G, G.country).filter(x => T.divDe(G, x) === 0); if (L.length) v.cv = { c: PK(L), t: 0 }; }
};
const livraEmprego = async (G, c, t) => {
  if (t < 0 || !G.job) return true; const cheio = SP.agendaFull(G, 'job'); if (cheio) { await UI().info('Agenda cheia', cheio, '🗓️'); return false; }
  if (!await UI().confirm(`Assumir o ${c.s}?`, `Time profissional é tempo integral. Você vai pedir demissão do emprego de ${String(B.jobTitle() || 'hoje').toLowerCase()}.`, 'Assumir', 'Pensar mais', c.i)) return false;
  B.sys.career.quit(true); return true;
};
TD.aceita = async G => {
  const v = V(G), cv = v && v.cv; if (!cv) return null; const c = FT.club(cv.c), s = st(G);
  if (cv.t >= 0 && cv.t < 5) { if (!await livraEmprego(G, c, cv.t)) return null; const de = v.cid, r = await T.aceita2(G, G.ft || {}, v); if (v.cid !== de) { const novo = v.cid; v.cid = de; sai(G, v); v.cid = novo; v.ct = G.country; s.o = null; s.u = null; T.especial2(G, G.ft || {}, v); } return r; }
  const sl = cv.t === 5, ok = await UI().confirm(`O ${c.s} quer você`, sl ? `É a seleção. O telefonema durou quarenta segundos e a pessoa do outro lado chorou primeiro. ${B.fmt(B.price(SAL(5)))} por ano.` : `Fica a três ruas daqui. Pagam ${B.fmt(B.price(SAL(cv.t)))} por ano e o que sobrar do churrasco.`, 'Aceitar', 'Ficar', c.i);
  if (!ok) { v.cv = null; v.gr = cl(v.gr + 8); return { t: `Você ficou no ${clube(v).s}. No treino seguinte, ninguém chegou atrasado.`, icon: '📋', nolog: true, keep: true }; }
  if (!await livraEmprego(G, c, cv.t)) return null;
  sai(G, v); assume(G, v, cv.t, cv.c); B.memory(sl ? 'Assumiu a seleção' : `Assumiu o ${c.s} como ${tec()}`, '📋');
  return { t: sl ? 'Você assumiu a seleção. Metade do país tem uma escalação melhor que a sua. A outra metade tem o seu telefone.' : tx(G, fp('che', X.CHEGA)), icon: c.i, c: 'good big' };
};
const telefone = (G, v) => { // quem está sem time escolhe entre dois
  const s = st(G); if (s.of && s.of.length) return s.of; const pr = v.pr || 0, L = [], t0 = pr >= 72 ? 2 : pr >= 46 ? 1 : pr >= 26 ? 0 : -1;
  for (const t of [t0, Math.max(-1, t0 - 1), t0]) { if (L.length > 1) break; if (t < 0) { const c = nomeCid(G, -1); if (!L.some(x => x[0] === c)) L.push([c, -1]); continue; } const C = T.doPais(G, G.country).filter(x => T.divDe(G, x) === t && x !== v.dc && !L.some(y => y[0] === x)); if (C.length) L.push([PK(C), t]); }
  return (s.of = L.length ? L : [[nomeCid(G, -1), -1]]);
};
const atende = async (G, i) => {
  const v = V(G), s = st(G), o = s.of && s.of[i]; if (!v || v.cid || !o) return null; const c = FT.club(o[0]); if (!await livraEmprego(G, c, o[1])) return null;
  assume(G, v, o[1], o[0]); v.y = G.year - 1; const t = tx(G, fp('che', X.CHEGA)); B.log(t, 'good'); return { t, nolog: true, keep: true, icon: c.i, c: 'good' };
};

// ---------- a temporada ----------
const FORA = ['do Japão', 'da Argentina', 'do México', 'da França', 'da Alemanha', 'da Espanha', 'da Itália', 'do Uruguai', 'da Coreia', 'do Marrocos', 'da Holanda'];
const rival = (G, v) => {
  const c = clube(v); if (v.t === 5) return 'time ' + fp('sel', FORA.filter(x => !(c.k === 'AR' && /Arg/.test(x)))); if (v.t < 0) { const e = v.t === -2 ? 'e' : 'v', L = (br() ? (e === 'e' ? X.CAMPO : X.VARZEA) : X.FORA[e]).filter(x => !c.s.endsWith(x)); return (e === 'e' ? 'Sub-13 ' : '') + PK(L); }
  if (c.rv && CH(0.3)) return FT.club(c.rv).s; const ou = L => L.filter(x => x !== v.cid && FT.club(x).s !== st(G).ld), C = ou(T.doPais(G, c.k || G.country)), D = C.filter(x => T.divDe(G, x) === v.t), L = v.t >= 3 || !C.length ? ou(Object.keys(B.ftD.FORA)) : D.length ? D : C; return FT.club(PK(L)).s;
};
const volta = (G, s, g) => s.ml.findIndex(m => !m[5] && (!g || m[1] === g) && G.year - m[2] >= 26 && G.year - m[3] >= 13);
const carta = (G, d) => fi('i', X.IDEIA, i => X.IDEIA[i][1] === d);
const abre = (G, v) => {
  const s = st(G), L = elenco(G, v), pl = PK([[0, 1], [0, 1], [0, 2], [1, 1], [0, 0], [1, 0], [1, 2]]), d = media(L, 0, 5) - media(L, 5, 11); s.u = null; s.ld = rival(G, v);
  return (s.o = { y: G.year, c: 0, s: 0, D: s.ld, ca: B.shuffle([carta(G, 'D'), carta(G, 'A'), carta(G, 'C')]), pl: pl.slice(), h: d > 6 ? 'D' : d < -6 ? 'A' : 'M', ht: 0 });
};
const anota = G => tx(G, fp('an', X.ANOTA));
const F_IDEIA = (G, v, o, i) => {
  const I = X.IDEIA[i], L = elenco(G, v), d = media(L, 0, 5) - media(L, 5, 11), ok = CH(cl(I[1] === 'D' ? 0.52 + d / 45 : I[1] === 'A' ? 0.52 - d / 45 : 0.5 + (v.gr - 55) / 160, 0.2, 0.86));
  o.id = i; o.ok = ok ? 1 : 0; o.s += ok ? (I[1] === 'C' ? 12 : 9) : I[1] === 'C' ? -7 : -5; o.an = (B.sys.costura && B.sys.costura.anota(G)) || anota(G); o.c = 1;
};
const F_INTER = (G, v, o) => {
  const s = st(G), L = elenco(G, v), k = nv(v), m = volta(G, s, s.f || G.me.g), perde = o.pl[0] < o.pl[1]; if (m >= 0 && v.t > -2) { o.m = m; if (!o.pl[1]) o.pl[1] = 1; }
  o.in = B.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 5); const fa = L.findIndex(p => p[NP]); if (fa >= 0 && !o.in.includes(fa)) o.in[4] = fa;
  o.cu = o.in.map(i => fp('c' + L[i][PR], [0, 1, 2, 3, 4])); o.it = fi('int', X.INTER, i => (X.INTER[i][0] === '*' || X.INTER[i][0][0] === k) && (perde || !/d/.test(X.INTER[i][0])) && (br() || !/pastéis/.test(X.INTER[i][1])));
  const q = {}; o.in.forEach(i => { q[L[i][PR]] = (q[L[i][PR]] || 0) + 1; }); const T0 = Object.keys(q).sort((a, b) => q[b] - q[a] || (a < b ? -1 : 1)), resto = B.shuffle(['G', 'C', 'V', 'P', 'F', 'S'].filter(t => t !== T0[0] && t !== T0[1]));
  o.fr = B.shuffle([T0[0], T0[1] || resto.pop(), resto.pop()]).map(t => fi('f', X.FALA, i => X.FALA[i][0] === t)); o.c = 2;
};
const tomDe = t => (/!|[A-ZÀ-Ý]{4}/.test(t) ? 'G' : /k{3}|haha|rs\b/i.test(t) ? 'P' : /calma|respir|devagar|tranquil/i.test(t) ? 'C' : /confi|acredit|orgulh|consegu|melhor/i.test(t) ? 'F' : /^[.… ]+$/.test(t) ? 'S' : 'V');
const F_FALA = (G, v, o, f, texto) => {
  const s = st(G), L = elenco(G, v), tom = texto ? tomDe(texto) : X.FALA[f][0]; let h = 0, melhor = null; const us = new Set();
  o.rx = o.in.map(i => { const p = L[i], ok = p[PR] === tom || (texto && CH(0.35)) || (p[HU] >= 78 && CH(0.4)); if (ok) { h++; if (p[PR] === tom) p[SA] = 1; if (!p[NP] && !melhor) melhor = p; } p[HU] = cl(p[HU] + (ok ? 8 : -4)); const q = ok ? 1 : 0, M = X.OUVIU[tom][1 - q], n = o.in.filter((_, j) => us.has(q * 99 + j)).length, z = q || n < 2 ? fi('r' + tom + q, M, z => n >= M.length || !us.has(q * 99 + z)) : M.length + fi('rx', X.OUVIU['*'], z => !us.has(M.length + z)); us.add(q * 99 + z); return [i, q, z]; });
  const nao = o.rx.find(r => !r[1] && !L[r[0]][SA]); if (nao) { L[nao[0]][SA] = 1; o.ap = nao[0]; }
  melhor = melhor || L[o.in.find(i => !L[i][NP])] || L[0]; o.tm = tom; o.hi = h; o.f = texto || f; o.s += h * 5 - 6; v.gr = cl(v.gr + h * 2 - 4); if (h >= 3) o.pl[0]++; if (h <= 1) o.pl[1]++;
  s.cd.push([G.year, texto || f, melhor[N], melhor[GN], melhor[NA], clube(v).s, 0, 0, 0]); if (s.cd.length > 18) { const i = s.cd.findIndex((c, j) => j && typeof c[1] !== 'string'); s.cd.splice(i < 0 ? 0 : i, 1); }
  if (o.m != null && s.ml[o.m]) s.ml[o.m][5] = G.year; o.c = 3;
};
const F_BANCO = (G, v, o) => { const k = nv(v); o.gr = R(8, 10); o.gt = fi('gr', X.GRITO, i => X.GRITO[i][0] === '*' || X.GRITO[i][0] === k); o.min = R(62, 79); o.c = 4; };
const F_MEXE = (G, v, o, i) => {
  const s = st(G), L = elenco(G, v), g = L[o.gr], p = i < 0 ? g : L[i], ok = CH(i < 0 ? 0.5 : cl(0.46 + (p[LV] - 50) / 110 + (p[HU] - 50) / 260, 0.18, 0.86));
  o.sb = i; o.so = ok ? 1 : 0; o.st = i < 0 ? fp('nd' + o.so, [0, 1, 2]) : 0; if (ok) o.pl[0]++; else if (CH(0.7)) o.pl[1]++;
  o.s += ok ? (i < 0 ? 5 : i === o.gr ? 10 : 9) : i < 0 ? -4 : i === o.gr ? -3 : -5; if (i >= 0) { p[HU] = cl(p[HU] + 6); s.jf = p[N]; if (ok) s.up = p[N]; } if (i !== o.gr) g[HU] = cl(g[HU] - 5);
  if (v.t === -2 && s.ml.length < 3 && !s.ml.some(m => G.year - m[3] < 4)) { const q = i === o.gr ? (ok ? p : null) : g; if (q && !q[NP]) s.ml.push([q[N], q[GN], q[NA], G.year, i === o.gr ? 1 : 0, 0]); }
  const df = o.pl[0] - o.pl[1]; o.s += df > 0 ? 3 : df < 0 ? -3 : 0; o.c = 5;
};
const QS = { p: X.COLET, v: X.COLETV, e: X.COLETE };
const F_COLET = (G, v, o) => {
  const k = nv(v), L = elenco(G, v), Q = QS[k], df = o.pl[0] - o.pl[1], fam = L.findIndex(p => p[NP] && (B.npc(p[NP]) || {}).rel === 'filho');
  const ok = { L: df < 0, W: df > 0, X: craque(G), F: (G.fame || 0) >= 55, K: fam >= 0, '*': true }, ja = (G.wtx || {})['td_cq' + k] || [], raro = i => 'XFK'.includes(Q[i][0]), novo = idx(Q).some(i => raro(i) && ok[Q[i][0]] && !ja.includes(i)) && CH(0.5);
  o.q = fi('cq' + k, Q, i => ok[Q[i][0]] && raro(i) === novo && !(novo && ja.includes(i))); o.qp = Q[o.q][0] === 'K' ? fam : R(0, 10); o.c = 6;
};
const F_DIZ = (G, v, o, i) => {
  const Q = QS[nv(v)], r = Q[o.q][1 + 1][i], e = r[2] || {}, k = nv(v), bom = o.s >= 12 ? 1 : 0; o.r = i; o.s += (e.t || 0) * 0.5; v.pr = cl(v.pr + (e.d || 0) * 0.5); v.gr = cl(v.gr + (e.g || 0));
  o.b = bom; o.p = fp('pr' + k + bom, idx(X.PRES[k][bom ? 1 : 0])); o.pp = R(0, 10); o.c = 7;
};
const respostas = (v, o) => { const M = o.b ? X.RESP.b : X.RESP.m; return v.t >= 0 ? M : M.filter((_, i) => X.RESPL[o.b ? 'b' : 'm'].includes(i)).filter(x => !(o.b && v.t === -2 && /vestiário|reforço/.test(x[0]))).concat(X.RESPV); };
const F_PRES = (G, v, o, i) => { const r = respostas(v, o)[i], e = r[2]; o.pr = tx(G, fp('rp' + r[0].slice(6, 16), r[1]), { P: P(elenco(G, v)[o.pp]) }).replace(/\bEle\b/g, v.t === -2 ? 'Ela' : 'Ele').replace(/\bele\b/g, v.t === -2 ? 'ela' : 'ele'); o.s += (e.s || 0) + (e.t || 0) * 0.5; v.gr = cl(v.gr + (e.g || 0)); v.pr = cl(v.pr + (e.d || 0) * 0.5); for (const k of ['mu', 'au', 'bet']) if (e[k]) o[k] = 1; fecha(G, v, o); const s = st(G); s.u.pr = o.pr; s.o = null; };

// o fim do campeonato: a mesma conta para quem jogou as cenas e para quem só apertou +1 ano
const fecha = (G, v, o, auto) => {
  const s = st(G), c = clube(v), k = nv(v), L = auto ? null : elenco(G, v), y = auto || G.year, copa = v.t === 5 && y % 4 === 2 ? SP.copaRes({ year: y, flags: G.flags, country: G.country }) : '';
  const camp = 37 + o.s * 1.05 + cl((v.pr - [22, 28, 42, 52, 62, 72, 82, 86][v.t + 2]) / 6, -4, 6) + (v.gr - 50) / 7 + (L ? (media(L, 0, 11) - 52) / 3 : 0) + B.gauss(0, 8) - Math.max(0, y - (v.cy || y) - 5) * 1.3;
  let r = camp >= 66 ? 'c' : camp >= 50 ? 'b' : camp >= 28 ? 'm' : 'r'; if (copa === 'campeao') r = 'c'; else if (r === 'c' && v.t === 5 && y % 4 === 2) r = 'b';
  const n = copa ? 0 : r === 'c' ? 1 : k === 'p' ? (r === 'b' ? R(2, 6) : r === 'm' ? R(7, 15) : R(17, 20)) : k === 'v' ? (r === 'b' ? R(2, 3) : r === 'm' ? R(4, 7) : R(9, 10)) : r === 'b' ? R(2, 3) : r === 'm' ? R(4, 6) : R(7, 8), PP = L ? P(L[(o.rx && (o.rx.find(z => z[1]) || o.rx[0]) || [0])[0]]) : null;
  v.y = y; v.an++; const pg = SP.starEarn(B.price(SAL(v.t) * (v.t >= 0 ? cl(0.8 + v.pr / 200, 0.8, 1.3) : 1) * (o.au ? 1.12 : 1)));
  v.pr = cl(v.pr + { c: 10, b: 4, m: -1, r: -7 }[r], 6); let rua = r === 'r' ? (k === 'p' ? !(v.pr >= 80 && CH(0.4)) : CH(0.35)) : false; if (o.bet && r !== 'b' && r !== 'c') rua = true; else if (o.bet) { v.pr = cl(v.pr + 5); v.gr = cl(v.gr + 5); }
  let t = tx(G, copa ? fp('copa' + copa, X.COPA[copa]) : auto && r !== 'c' ? fp('au' + k, X.AUTO[k]) : X.FIM[r][k][fi('fm' + r + k, X.FIM[r][k], i => br() || !/carro de som|santa|pastel/.test(X.FIM[r][k][i]))], { n, P: PP || { n: auxiliar(G, s).n, g: s.au.g } }); const u = { y, c: c.s, i: c.i, n, r, t, rua: rua ? 1 : 0, pg };
  if (r === 'c') { v.tit++; v.tc = (v.tc || 0) + 1; if (v.mt !== v.cid) { v.mt = v.cid; B.memory(`${B.g('Campeão', 'Campeã')} como ${tec()} do ${c.s}`, '🏆'); } if (v.t >= 0 && v.t < 2) { v.t++; const dv = ex(G) ? (G.ft.dv = G.ft.dv || {}) : (s.dv = s.dv || {}); dv[v.cid] = v.t; } if (v.t >= 1) B.fame(v.t >= 5 ? 9 : v.t >= 3 ? 4 : 2); if (ex(G)) T.cola(G, G.ft, 'v2'); }
  if (!auto) B.stat('hap', { c: 9, b: 4, m: 1, r: -4 }[r]);
  const e = !auto && s.cd[s.cd.length - 1], nt = auto ? 0 : (o.tm === 'S' && CH(0.6)) ? 'S' + fp('nS', [0, 1]) : typeof o.f === 'string' && CH(0.7) ? 'E' + fp('nE', [0, 1]) : r + fp('nt' + r, [0, 1, 2, 3]); if (e && e[0] === y) { e[6] = n; e[7] = nt; } u.nt = nt;
  if (rua) {
    const como = tx(G, k === 'p' ? fp('dem', X.DEMI) : X.DEMIL[fi('deml', X.DEMIL, i => i || k === 'v')]); u.como = como; u.cx = B.shuffle(idx(X.CAIXA)).slice(0, 4); if (v.t >= 0) u.mu = SP.starEarn(B.price(SAL(v.t) * (o.mu ? 0.4 : 0.25)));
    if (ex(G) && B.sys.longas && B.sys.longas.demitido) try { B.sys.longas.demitido(G, v); } catch (er) { console.error('td demitido', er); } sai(G, v); v.dc = v.cid; v.cid = null; v.dem = y; v.cv = null; t += ' ' + como; if (/^Técnic/.test(G.career.special || '')) G.career.special = null;
  } else if (v.t >= 0) T.especial2(G, G.ft || {}, v);
  if (!auto) s.u = u; const cor = r === 'c' ? 'good big' : rua ? 'bad' : '';
  if (auto && !cor) B.cor({ k: 'ft', p: 1, fn: () => t }); else B.log(t, cor); return u;
};

// ---------- a virada do ano ----------
// a Copa de quem está no banco da seleção: a linha do diário é de copa.js, que pergunta em B.sys.astro.copa
B.on('year', G => {
  const v = V(G); if (!v || v.t !== 5 || !v.cid || G.year % 4 !== 2) return; const A = B.sys.astro = B.sys.astro || {}, f0 = A.copa; if (f0 && f0.td) return;
  A.copa = function (G) { const v = V(G); return v && v.t === 5 && v.cid ? tx(G, SP.copaRes(G) === 'campeao' ? 'Quem escalou foi você. {X} tem tudo anotado.' : fp('cpb', ['Você estava no banco, de terno e braço cruzado.', 'Quem escalou foi você. O porteiro continua te dando bom-dia, mas olhando para o chão.'])) : f0 ? f0.apply(this, arguments) : ''; }; A.copa.td = 1;
}, 3.4);
B.on('year', G => { // o campeonato largado no meio termina com o que você já tinha decidido
  const s = G.td, v = V(G); if (!s) return; if (v && v.t === 5 && ex(G) && v.cid && v.y < G.year - 1 && !(s.o && s.o.c)) fecha(G, v, { s: R(-4, 16) }, G.year - 1);
  const o = s.o; s.o = null; if (!o || !v || !v.cid || G.prison || B.away() || o.c >= 8 || o.y !== G.year - 1 || v.y >= o.y) return;
  o.s += o.c < 4 ? R(-4, 8) : 0; fecha(G, v, o, o.y);
}, 77);
B.on('year', G => {
  const s = G.td; if (!s) return; const v = V(G), a = id(G);
  if (ex(G)) s.v = null;
  if (v && v === s.v) {
    if (G.prison || B.away() || G.royal) fim(G, tx(G, '{X} assumiu o time até você voltar. Depois parou de falar no assunto.'));
    else if (v.t >= 0 && v.cid && G.job && !G.job.custom) fim(G, tx(G, 'Com emprego novo, você entregou a prancheta do {C}. {X} ficou com o apito e com o seu casaco.'));
    else if (v.cid && v.t < 3 && v.ct && v.ct !== G.country) fim(G, tx(G, '{X} assumiu o {C} e mandou a foto do time para o seu endereço novo. No lugar da sua cabeça, puseram um sol.'));
    else if (a >= (v.t >= 0 ? 74 : 80)) fim(G, tx(G, 'Você entregou o apito. {X} te deu o caderno, com um elástico em volta. Pesava mais do que parecia.'));
    else if (!v.cid) { if (G.year - v.dem >= 4) fim(G, 'O telefone parou de tocar, e você descobriu que dá para ver futebol sem levantar da cadeira.'); else if (G.year - v.dem >= 2 && CH(0.45) && !G.job) { const L = telefone(G, v), o = L[L.length - 1]; assume(G, v, o[1], o[0]); v.y = G.year - 1; B.log(tx(G, fp('che', X.CHEGA))); } }
    else { v.cv = null; if (v.y < G.year - 1 && v.cy !== G.year) { v.gr = cl(v.gr + (v.gr > 50 ? -3 : 2)); fecha(G, v, { s: R(-6, 16) }, G.year - 1); } }
  }
  const w = V(G); if (w && w.cid && !G.prison) convida(G, w);
  // quem era criança cresceu: se você não está no banco para ver, vê pela TV
  const i = volta(G, s), m = i >= 0 && s.ml[i], anos = m ? G.year - m[2] : 0; if (m && (!w || !w.cid || w.t < -1 || anos >= 31)) { m[5] = G.year; if (a < 95) B.log(tx(G, fp('vt' + m[4], X.VOLTATV[m[4]]), { M: { n: m[0], g: m[1] }, a: anos, i: m[3] - m[2] }), 'good'); }
}, 79);
const endFor0 = SP.endFor;
SP.endFor = function (G, o) { const r = endFor0.apply(this, arguments); try { const v = G.td && G.td.v; if (v && !ex(G) && (!o || o.includes('fb'))) fim(G, tx(G, '{X} assumiu o {C} e ficou com a sua caneca.')); } catch (e) { console.error('td endFor', e); } return r; };

// ---------- a frase que volta ----------
const antigas = G => (G.td && Array.isArray(G.td.cd) ? G.td.cd : []).filter(c => !c[8] && G.year - c[0] >= 12 && G.year - c[4] >= 24 && G.year - c[4] <= 80);
B.evCap(B.ev({ id: 'td_frase', p: 0.5, min: 38, max: 97, icon: '📓', dx: 'A frase do vestiário', title: 'Você disse isso?',
  cond: G => !!G.td && !G.prison && !B.away() && (!V(G) || id(G) >= 60) && antigas(G).length > 0,
  setup: G => {
    const L = antigas(G), meu = L.filter(c => typeof c[1] === 'string'), c = PK(meu.length ? meu : L), f = typeof c[1] === 'number' ? X.FALA[c[1]] : null, mudo = !!f && f[0] === 'S'; c[8] = G.year;
    const w = f ? f[2] : c[1], o = { P: { n: c[2], g: c[3] }, a: G.year - c[4], y: c[0], C: c[5], w: /[.!?…]$/.test(w) ? w : w + '.' }, k = mudo || (f && f[3] === 'q');
    const j = k ? fp('revs', [0, 1, 2]) : fi('rev', X.REVE, i => X.REVE[i][1] !== 'a' || o.a <= 60);
    return { l: k ? j === 2 : X.REVE[j][1] === 'l', x: tx(G, k ? [X.REVES].concat(X.REVES2)[j] : X.REVE[j][0], o), n: c[2], g: c[3], y: c[0], c: c[5], w, d: f ? (mudo ? f[3] : f[1]) : c[1], k: mudo ? 2 : f ? 1 : 0 };
  },
  text: (G, c) => c.x,
  choices: [
    { t: 'Dizer que foi isso mesmo', fx: (G, c) => { B.stat('hap', 8); B.stat('karma', 3); return { t: tx(G, (c.l ? 'Você escreveu “foi isso mesmo”. {P} respondeu com uma foto da sala, onde a frase está num quadro.' : '“Foi isso mesmo”, você disse. {P} te deu um abraço de quem ainda está de chuteira.') + ' Você passou a semana tentando lembrar.', { P: c }), c: 'good' }; } },
    { t: (G, c) => (c.k === 2 ? 'Dizer que não disse nada' : 'Dizer que era outra frase'), fx: (G, c) => { B.stat('hap', 5); return { t: tx(G, (c.k === 2 ? (c.l ? 'Você escreveu que não falou nada naquele dia. {P} respondeu: ' : '“Eu não falei nada naquele dia”, você disse. {P} sorriu: ') + '“[O senhor|A senhora] sempre foi modest[o|a].”' : (c.l ? 'Você escreveu que era outra. {P} respondeu: ' : '“Era outra”, você disse. {P} riu: ') + '“[O senhor|A senhora] está confundindo. Eu estava lá.” Você também estava.'), { P: c }) }; } },
    { t: 'Abrir o caderno', fx: (G, c) => {
      B.stat('hap', 10); B.memory(tx(G, '{P} guardou uma frase sua do {C}', { P: c, C: c.c }), '📓');
      return { t: tx(G, c.k === 2 ? `O caderno de {X} tem o dia, em {y}, e uma linha só: “{t}” ${c.l ? 'Você mandou a foto da página.' : 'Vocês leram juntos.'} {P} disse que o caderno está errado.` : c.k ? `O caderno de {X} tem a página de {y}: “{t}” A frase de {P} é melhor. Você não contou${c.l ? ' a ninguém' : ', e {P} já estava rindo'}.` : `O caderno de {X} tem a página de {y}, com a mesma frase, palavra por palavra: “{t}” A letra é de {X}. A frase é sua, e você não lembra de ter dito.`, { P: c, y: c.y, t: c.d }).replace(/(\p{L})” (?=Vocês|Você |A )/gu, '$1.” '), c: 'good', icon: '📓' };
    } }
  ] }), { cd: 14, max: 2 });
if (B.DEATH) B.DEATH.push({ id: 'td', order: 49, html: G => { const s = G.td; if (!s || !s.au || !s.cd || s.cd.length < 3) return ''; return `<p class="lg-ob">📓 ${esc(tx(G, `${s.cd.length} páginas. {X} levou o caderno ao velório e não mostrou a ninguém. Na última folha: “${['Discordei de quase tudo. Faria de novo.', 'O guarda-chuva era meu. Pode ficar.', 'Perdemos mais jogos do que eu anotei. Achei melhor assim.', 'Faltou dizer que a ideia do lateral era boa.'][(s.cd.length + (G.birthYear || 0) + (G.me.first || '').length) % 4]}”`))}</p>`; } });

// ---------- desenho ----------
const quadro = (s, big) => { const L = s.split(' ').map(p => p.split(',').map(Number)); return `<svg class="td-q" viewBox="0 0 100 66" aria-hidden="true"><rect width="100" height="66" rx="7" fill="#1f7a4a"/><path d="M50 3V57M3 3h94v54H3zM3 18h13v24H3M97 18H84v24h13" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/><circle cx="50" cy="30" r="8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>${L.map((p, i) => `<circle class="td-i" style="animation-delay:${i * 35}ms" cx="${p[0]}" cy="${p[1]}" r="${big ? 2.9 : 3.6}" fill="${i ? '#ffc83d' : '#ff7a5c'}" stroke="#12331f" stroke-width=".8"/>`).join('')}</svg>`; };
const camisa = (c, n) => `<svg class="td-cm" viewBox="0 0 40 38" aria-hidden="true"><path d="M13 3l-11 6 4 10 5-2v18h18V17l5 2 4-10-11-6q-7 5-14 0z" fill="${c.a}" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><text x="20" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="${c.b}" stroke="${c.b === '#ffffff' ? '#1e1b2e' : 'none'}" stroke-width="${c.b === '#ffffff' ? 2.4 : 0}" paint-order="stroke">${n}</text></svg>`;
const cara = (G, c, p, i) => { const q = p[NP] ? B.npc(p[NP]) : null; return q ? `<span class="td-av">${B.avatar(q)}</span>` : camisa(c, i + 1); };
const placar = (G, v, o) => { const c = clube(v), k = Math.min(4, o.c >> 1), jogo = o.c >= 2 && o.c <= 5; return `<div class="td-tp"><div class="td-ps" aria-label="Cena ${Math.min(5, o.c === 7 ? 5 : k + 1)} de 5">${[0, 1, 2, 3, 4].map(i => `<i class="${i < (o.c === 7 ? 4 : k) ? 'f' : i === (o.c === 7 ? 4 : k) ? 'v' : ''}"></i>`).join('')}</div>${jogo ? `<div class="td-pl"><span>${esc(c.s)}</span><b>${o.pl[0]} x ${o.pl[1]}</b><span>${esc(o.D)}</span></div>` : `<p class="td-ti">${c.i} ${esc(c.s)} · ${esc(o.c === 6 ? (v.t >= 0 ? 'A coletiva' : v.t === -1 ? 'Depois do jogo' : 'Na grade') : o.c === 7 ? 'Prestígio' : 'A ideia')}</p>`}</div>`; };
const fala = f => (typeof f === 'string' ? `“${f}”` : X.FALA[f][0] === 'S' ? X.FALA[f][1] : `“${X.FALA[f][1]}”`), feita = f => (typeof f === 'number' && X.FALA[f][0] === 'S' ? X.FALA[f][3] : fala(f));
const nota = nt => { const L = X.NOTA[String(nt || '')[0]]; return L ? L[+String(nt).slice(1)] || '' : ''; };
const folha = (G, h) => `<div class="td-fo">${h}</div>`;

// ---------- a tela ----------
const passo = fn => () => { const G = B.G, v = G && V(G); if (!v || !G.td || !G.td.o) return UI().refresh(); fn(G, v, G.td.o); if (B.save) B.save(); UI().render(); UI().refresh(); topo(); };
const topo = () => { const b = typeof document !== 'undefined' && document.getElementById('sheetBody'); if (b) b.scrollTop = 0; };
const seg = (t, fn, s) => ({ icon: '▶️', t, s, hot: true, cls: 'td-go', fn: passo(fn) });
const vCena = (G, v, o) => {
  const s = st(G), c = clube(v), L = elenco(G, v), items = [], h = x => items.push({ html: x }), k = nv(v), I = o.id != null ? X.IDEIA[o.id] : null;
  if (o.c === 0) {
    if (o.ht === 0) o.ht = 1 + fp('ti' + o.h, [0, 1, 2]);
    h(`<p class="td-x">${[t => `Primeiro dia de treino. ${t} Qual é a ideia para este ano?`, t => `${t} O quadro está limpo, e todo mundo está olhando para o quadro.`, t => `A grama foi cortada ontem. ${t} Falta a ideia.`, t => `${t} Sentaram todos na sombra e estão esperando uma frase.`, t => `Um ano novo e os mesmos coletes. ${t} O que vai ser?`][(G.year + G.birthYear + G.me.first.length * 3 + G.me.last.length) % 5](esc(X.TIME[o.h][o.ht - 1]))}</p>`);
    o.ca.forEach(i => { const q = X.IDEIA[i]; items.push({ icon: quadro(q[7]), cls: 'td-c', t: tx(G, q[3]), s: q[4], fn: passo((G, v, o) => F_IDEIA(G, v, o, i)) }); });
  } else if (o.c === 1) {
    h(`<div class="td-gd">${quadro(I[7], 1)}</div><p class="td-r">${esc(tx(G, I[o.ok ? 5 : 6]))}</p><p class="td-an">✍️ ${esc(o.an)}</p>`); items.push(seg(`Jogo contra o ${o.D}`, F_INTER, 'você entra no vestiário no intervalo'));
  } else if (o.c === 2) {
    const m = o.m != null && s.ml[o.m]; h(`<p class="td-x">${esc(m ? tx(G, fp0(o, 'vl', m[4]), { M: { n: m[0], g: m[1] }, a: G.year - m[2], i: m[3] - m[2] }) : X.INTER[o.it][1])}</p><ul class="td-ve">${o.in.map((i, j) => `<li>${cara(G, c, L[i], i)}<span><b>${esc(L[i][N])}</b> ${esc(tx(G, X.PREC[L[i][PR]][1][o.cu[j]], { P: P(L[i]) }))}.${L[i][SA] ? ` <em>${esc(X.PREC[L[i][PR]][0])}</em>` : ''}</span></li>`).join('')}</ul>`);
    items.push({ h: 'O que você diz?' });
    const cz = B.sys.costura && B.sys.costura.frase(G); if (cz) items.push({ icon: '🗣️', cls: 'td-f', t: `“${cz.f}”`, s: cz.s, fn: passo((G, v, o) => { B.sys.costura.marca(G, 's_frase'); F_FALA(G, v, o, 0, cz.f); }) });
    o.fr.forEach(f => items.push({ icon: X.FALA[f][0] === 'S' ? '🤫' : '🗣️', cls: 'td-f', t: fala(f), fn: passo((G, v, o) => F_FALA(G, v, o, f)) }));
    items.push({ icon: '✏️', cls: 'td-f', t: 'Com as suas palavras', s: 'vai para o caderno', fn: async () => { const t = await UI().ask('O vestiário ficou quieto', 'Todo mundo olhando. O que você diz?', '', { max: 70, icon: '🗣️', ok: 'Dizer', placeholder: 'a sua frase' }); if (t && B.G === G && G.td && G.td.o === o && o.c === 2) passo((G, v, o) => F_FALA(G, v, o, 0, t.replace(/^[“"']+|[”"']+$/g, '')))(); } });
  } else if (o.c === 3) {
    h(`<p class="td-dz">${esc(feita(o.f))}</p><ul class="td-ve">${o.rx.map((r, j) => `<li class="${r[1] ? 'ok' : 'no'}" style="animation-delay:${j * 260}ms">${cara(G, c, L[r[0]], r[0])}<span>${esc(tx(G, X.OUVIU[o.tm][r[1] ? 0 : 1].concat(X.OUVIU['*'])[r[2]], { P: P(L[r[0]]) }))}</span></li>`).join('')}</ul>${o.ap != null ? `<p class="td-an">✍️ ${esc(tx(G, `{X} anotou: {P} ${X.PREC[L[o.ap][PR]][0]}.`, { P: P(L[o.ap]) }))}</p>` : ''}`); items.push(seg('Segundo tempo', F_BANCO, o.hi >= 3 ? 'saíram correndo' : o.hi >= 2 ? 'saíram andando' : 'saíram'));
  } else if (o.c === 4) {
    const g = L[o.gr]; h(`<div class="td-led" aria-label="${o.min} minutos"><i>${o.min}’</i><b>${o.gr + 1}</b></div><p class="td-x">${esc(tx(G, X.GRITO[o.gt][1], { P: P(g) }))}</p>`);
    [8, 9, 10].forEach(i => items.push({ icon: cara(G, c, L[i], i), cls: 'td-s', t: `Pôr ${L[i][N]}`, s: X.MANIA[L[i][MA]][0], fn: passo((G, v, o) => F_MEXE(G, v, o, i)) })); items.push({ icon: '🧍', cls: 'td-s', t: 'Não mexer em ninguém', s: 'e aguentar os olhares', fn: passo((G, v, o) => F_MEXE(G, v, o, -1)) });
  } else if (o.c === 5) {
    const p = L[o.sb < 0 ? o.gr : o.sb], d = o.pl[0] - o.pl[1]; h(`<div class="td-gr ${o.so ? 'ok' : 'no'}" aria-hidden="true">${o.sb < 0 ? '🧍' : cara(G, c, p, o.sb)}</div><p class="td-r">${esc(tx(G, o.sb < 0 ? X.NADA[o.so ? 0 : 1][o.st] : X.MANIA[p[MA]][o.so ? 1 : 2], { P: P(p) }))}</p><p class="td-x">Fim de jogo: ${d > 0 ? 'vitória' : d < 0 ? 'derrota' : 'empate'}, ${o.pl[0]} a ${o.pl[1]}.</p>`); items.push(seg(k === 'p' ? 'Dar a coletiva' : k === 'v' ? 'Sair do vestiário' : 'Falar com as famílias', F_COLET));
  } else if (o.c === 6) {
    const Q = QS[k][o.q], pp = { P: P(L[o.qp]) }; h(`<div class="td-mi" aria-hidden="true">${k === 'p' ? '🎙️🎤🎙️' : k === 'v' ? '🔦' : '🧃'}</div><p class="td-r">${esc(tx(G, Q[1], pp))}</p>`);
    Q[2].forEach((r, i) => items.push({ icon: k === 'p' ? '💬' : '🗨️', cls: 'td-f', t: tx(G, r[0], pp), fn: passo((G, v, o) => F_DIZ(G, v, o, i)) }));
  } else if (o.c === 7) {
    const Q = QS[k][o.q], m = tx(G, Q[2][o.r][1], { P: P(L[o.qp]) }); h(`${k === 'p' ? `<div class="td-jn"><small>O BOBO ESPORTIVO</small><b>${esc(m.toUpperCase())}</b><i></i><i></i></div>` : `<p class="td-r">${esc(m)}</p>`}<p class="td-x">${esc(tx(G, X.PRES[k][o.b ? 1 : 0][o.p], { P: P(L[o.pp]) }))}</p>`);
    respostas(v, o).forEach((r, i) => items.push({ icon: '🤝', cls: 'td-f', t: k === 'e' ? r[0].replace(/\bele\b/, 'ela') : r[0], fn: passo((G, v, o) => F_PRES(G, v, o, i)) }));
  }
  return { title: 'Na beira do campo', top: placar(G, v, o), items };
};
const fp0 = (o, k, m) => X.VOLTA[m][o.y % X.VOLTA[m].length];
const pagina = (G, u) => { const s = st(G), e = s.cd.find(c => c[0] === u.y); return folha(G, `<small>${u.y} · ${esc(u.c)} · ${u.n ? u.n + 'º lugar' : 'Copa do Mundo'}${u.r === 'c' ? ' 🏆' : ''}</small><p>${esc(u.t)}</p>${e ? `<p class="fr">${esc(feita(e[1]))}</p>` : ''}${u.nt ? `<p class="nt">${esc(tx(G, nota(u.nt)))} <span>${esc((s.au || {}).n || '')}</span></p>` : ''}`); };
const caixa = (G, u) => `<div class="td-cx"><b>📦 A caixa com as suas coisas</b><p>${esc(u.como)}</p><ul>${u.cx.map(i => `<li>${esc(tx(G, X.CAIXA[i]))}</li>`).join('')}</ul>${u.mu ? `<p>Multa do contrato: <b>${esc(B.fmt(u.mu))}</b></p>` : ''}</div>`;
const vCaderno = () => { const G = B.G, s = st(G), L = s.cd.slice().reverse(); return { title: 'O caderno', items: [{ html: `<p class="td-x">${esc(tx(G, 'A letra é de {X}. As frases são suas.'))}</p>` }].concat(L.map(e => ({ html: folha(G, `<small>${e[0]} · ${esc(e[5])}${e[6] ? ` · ${e[6]}º lugar` : ''}</small><p class="fr">${esc(feita(e[1]))}</p><p class="nt">${esc(e[2])} foi quem ouviu.${e[7] ? ' ' + esc(tx(G, nota(e[7]))) : ''}</p>`) })), s.h.length ? [{ h: 'Por onde você passou' }, { html: `<ul class="td-hs">${s.h.slice().reverse().map(h => `<li><b>${esc(h[2])}</b><span>${h[0]}${h[1] !== h[0] ? ' a ' + h[1] : ''}${h[3] ? ' · ' + '🏆'.repeat(Math.min(5, h[3])) : ''}</span></li>`).join('')}</ul>` }] : []) }; };
const vElenco = () => { const G = B.G, v = V(G); if (!v || !v.cid) return null; const c = clube(v), L = elenco(G, v); return { title: 'Elenco', items: [{ html: `<ul class="td-ve">${L.map((p, i) => `<li>${cara(G, c, p, i)}<span><b>${esc(p[N])}</b>, ${G.year - p[NA]} anos${i > 7 ? ' · banco' : ''}<br>${esc(X.MANIA[p[MA]][0])}${p[SA] ? ` · <em>${esc(X.PREC[p[PR]][0])}</em>` : ''}</span></li>`).join('')}</ul>` }] }; };
const act = fn => () => UI().act(fn);
const vBeira = () => {
  const G = B.G, v = V(G), s = G.td || {}, items = [], T0 = { title: 'Na beira do campo', items };
  if (!pode(G)) { items.push({ empty: 'O campo fica longe daqui, por enquanto.' }); return T0; }
  if (!v) {
    items.push({ html: `<div class="td-gd">${quadro(X.IDEIA[8][7], 1)}</div><p class="td-x">${esc(s.fz ? 'O apito ainda está na gaveta. Ele não reclama, mas também não esquece.' : craque(G) ? 'Você sabe jogar. Falta descobrir se sabe explicar.' : ['Um time precisa de alguém que olhe, grite e aguente. Você sabe pelo menos duas dessas coisas.', 'Tem um campo de terra, onze coletes e ninguém para dizer quem fica no gol.', 'Você já grita com a televisão. Aqui eles escutam. Às vezes.', 'O apito custa pouco. A segunda-feira depois da derrota é à parte.'][(G.birthYear + G.me.first.length) % 4])}</p>` });
    if (exJog(G) && id(G) <= 68) items.push({ icon: '🏟️', t: 'Um clube profissional', s: 'o seu nome ainda abre portas', hot: true, fn: act(async () => { if (!await UI().confirm('Virar ' + tec() + '?', 'Treinar um clube é tempo integral: quem tem emprego precisa largar.', 'Topar', 'Pensar mais', '📋')) return null; const r = T.comeca2(G, T.est(G), 'tec'); if (V(G)) { auxiliar(G, st(G)); G.td.f1 = 1; G.td.f = G.me.g; } return r; }) });
    const livro = () => { if (s.cd && s.cd.length) items.push({ icon: '📓', t: 'O caderno', s: 'tudo o que você disse no vestiário', go: true, fn: () => UI().push(vCaderno) }); };
    if (id(G) > 78) { items[0] = { html: '<p class="td-x">Da arquibancada você enxerga melhor do que enxergava do banco. E tem quem traga o amendoim.</p>' }; livro(); return T0; }
    const vai = (t, f) => act(() => { comeca(G, t, f); topo(); return null; });
    items.push({ icon: '🧒', t: 'O sub-13 do bairro', s: 'onze crianças e um grupo de pais · dá para levar com outro trabalho', fn: vai(-2) });
    if (id(G) <= 72) items.push({ icon: '🥅', t: `Time feminino ${br() ? 'da várzea' : 'de amadoras'}`, s: 'aos domingos, no campo de terra', fn: vai(-1, 'f') }, { icon: '🥅', t: `Time masculino ${br() ? 'da várzea' : 'de amadores'}`, s: 'aos domingos, no campo de terra', fn: vai(-1, 'm') });
    livro(); return T0;
  }
  if (s.o && s.o.y === G.year && v.cid && s.o.c < 8) return vCena(G, v, s.o);
  const u = s.u && s.u.y >= G.year - 1 ? s.u : null, c = v.cid ? clube(v) : null, S0 = st(G);
  if (c) T0.top = `<div class="td-tp"><p class="td-ti">${c.i} ${esc(c.s)}</p><p class="td-su">${esc(nivel(v.t))}${v.t !== -2 && S0.f ? (S0.f === 'f' ? ' · feminino' : ' · masculino') : ''} · ${v.tit ? `${v.tit} ${v.tit === 1 ? 'taça' : 'taças'}` : 'nenhuma taça ainda'} · prestígio\u00a0${Math.round(v.pr)}</p></div>`;
  if (u && u.y === G.year) { items.push({ html: (u.pr ? `<p class="td-x">${esc(u.pr)}</p>` : '') + pagina(G, u) + (u.rua ? caixa(G, u) : '') }); if (v.cid) items.push({ note: (u.pg ? [`O campeonato acabou e te pagou ${B.fmt(u.pg)}.`, `Entrou ${B.fmt(u.pg)} na conta. A grama está de férias.`, `${B.fmt(u.pg)} pelo ano inteiro, com bronca incluída.`] : ['O campeonato acabou.', 'A grama está de férias.', 'Os coletes estão no varal.'])[G.year % 3] + ' O próximo começa no ano que vem.' }); }
  if (!v.cid) {
    if (v.dem === G.year) items.push({ note: ['O telefone costuma tocar no ano seguinte.', 'O telefone está quieto. Ele também viu a tabela.', 'Ano que vem alguém liga. Sempre tem um time precisando.'][G.year % 3] });
    else { items.push({ html: `<p class="td-x">${esc(tx(G, (telefone(G, v).length > 1 ? 'O telefone tocou duas vezes na mesma manhã.' : 'O telefone tocou.') + ' {X} já está de agasalho.'))}</p>` }); telefone(G, v).forEach((o, i) => { const k = FT.club(o[0]); items.push({ icon: k.i, t: `Assumir o ${k.s}`, s: `${nivel(o[1])} · ${B.fmt(B.price(SAL(o[1])))}/ano`, hot: !i, fn: act(() => atende(G, i)) }); }); }
  } else if (v.y !== G.year && !(ex(G) && v.i)) {
    if (S0.f1 || !S0.au) { auxiliar(G, S0); S0.ini = tx(G, (q => { const L = X.INICIO[q].split('¦'); return L.length > 1 ? fp('ini' + q, L) : L[0]; })(craque(G) && ex(G) ? 'c' : nv(v)), { P: P(elenco(G, v)[8]) }); auxiliar(G, S0); delete S0.f1; } if (S0.ini && !S0.cd.length) items.push({ html: `<p class="td-x">${esc(S0.ini)}</p>` });
    items.push({ icon: '📋', t: `Começar o campeonato de ${G.year}`, s: 'cinco cenas, um toque em cada', hot: true, cls: 'td-go', fn: () => { auxiliar(G, st(G)); abre(G, v); if (B.save) B.save(); UI().refresh(); topo(); } });
  }
  if (v.cid && v.cv && !(s.o && s.o.y === G.year)) { const k = FT.club(v.cv.c); items.push({ icon: k.i, t: `O ${k.s} quer você`, s: `${nivel(v.cv.t)} · ${B.fmt(B.price(SAL(v.cv.t)))}/ano`, go: true, fn: act(() => TD.aceita(G)) }); }
  if (v.cid) items.push({ icon: '👥', t: 'Elenco', s: 'onze nomes, onze manias', go: true, fn: () => { elenco(G, v); UI().push(vElenco); } });
  if (S0.cd.length) items.push({ icon: '📓', t: 'O caderno', s: `${S0.cd.length} ${S0.cd.length === 1 ? 'frase sua' : 'frases suas'}, com a letra de ${(S0.au || {}).n}`, go: true, fn: () => UI().push(vCaderno) });
  if (v.cid) items.push({ icon: '👋', cls: 'slim', t: 'Largar a prancheta', fn: act(async () => { if (!await UI().confirm('Parar por aqui?', 'O caderno fica com você. Dá para voltar depois.', 'Parar', 'Continuar', '👋')) return null; const t = tx(G, 'Você entregou o apito do {C}. {X} te deu o caderno e ficou parad' + ((G.td.au || {}).g === 'f' ? 'a' : 'o') + ', esperando você abrir. Você não abriu.'); fim(G); B.log(t); B.memory('Largou a prancheta', '👋'); return { t, icon: '👋', nolog: true, keep: true }; }) });
  return T0;
};
TD.view = vBeira;
TD.aberta = G => !!(G.td && G.td.o && G.td.o.y === G.year && G.td.o.c < 8);
TD.item = G => { const v = V(G), ab = TD.aberta(G); return { icon: '📋', t: 'Na beira do campo', s: ab ? `Cena ${Math.min(5, (G.td.o.c >> 1) + (G.td.o.c === 7 ? 2 : 1))} de 5 · ${clube(v).s}` : v ? (v.cid ? `${B.g('Técnico', 'Técnica')} do ${clube(v).s}` : 'sem time, com telefone') : 'Treinar um time, do sub-13 à seleção', go: true, hot: ab, busca: 'técnico técnica treinador treinadora futebol time várzea escolinha sub-13 vestiário prancheta escalar elenco banco', fn: () => UI().push(vBeira) }; };
B.addMenu('career', { id: 'td_beira', order: 34, min: 20, cond: G => pode(G) && (id(G) <= 78 || !!G.td) && (id(G) >= 25 || prof(G) || exJog(G) || !!G.td), item: G => Object.assign({ _m: 'td_beira' }, TD.item(G)) });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'td', de: ['career', 'td_beira'], tela: /^Na beira do campo$/, ja: G => !!G.td || ex(G),
  ok: G => (!pode(G) || id(G) < 25 || id(G) > 64 || V(G) ? 0 : exJog(G) || prof(G) ? 3 : (G.skills && G.skills.futebol >= 20) || B.trait('atleta') ? 2 : 1), t: [
    () => '📋 O sub-13 do bairro ficou sem técnico no meio do campeonato. As crianças se reuniram e escalaram o cachorro.',
    G => { const p = B.npcs(['amigo', 'melhoramigo', 'irmao', 'primo']).filter(q => !q.away && q.age >= 18)[0]; return p ? `📋 ${B.sys.descoberta.nome(p)} joga num time que está sem técnico. O último foi buscar gelo em março.` : ''; },
    G => (exJog(G) ? '📋 Te pararam na padaria para saber por que você não treina um time. Fizeram fila para dar opinião.' : '')] });

if (B.css) B.css(`.td-tp{margin:0 0 8px}.td-ps{display:flex;gap:5px;margin:0 2px 8px}.td-ps i{flex:1;height:5px;border-radius:9px;background:var(--line)}.td-ps .f{background:var(--teal)}.td-ps .v{background:var(--sun-d)}
.td-pl{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;background:#1e1b2e;color:#fff;border-radius:16px;padding:9px 12px;font:600 14.5px/1.2 var(--f-t)}.td-pl b{font-size:23px;color:var(--sun);white-space:nowrap}.td-pl span{overflow-wrap:anywhere}.td-pl span:first-child{text-align:right}
.td-ti{font:600 18px/1.2 var(--f-t);margin:0 4px}.td-su{margin:3px 4px 0;font-size:13.5px;font-weight:700;color:var(--tx2)}.td-x{margin:4px 4px 11px;line-height:1.45}.td-r{font:600 19px/1.32 var(--f-t);margin:8px 4px 10px}.td-r{font-kerning:none}.td-an{margin:0 4px 12px;font-size:14px;color:var(--tx2);font-style:italic}
.td-q{display:block;width:100%;height:auto}.td-gd{max-width:300px;margin:4px auto 10px}.row.td-c .ri{width:98px;height:auto;border-radius:9px;background:none}.td-i{animation:td-im .35s backwards}@keyframes td-im{from{opacity:0;transform:translateY(-6px)}}
.row.td-f{min-height:52px}.row.td-f b{font-weight:700;line-height:1.3}.row.td-f .ri{width:34px;height:34px;font-size:18px}.row.td-s .ri{background:none;overflow:visible}
.td-ve{list-style:none;margin:0 0 8px;padding:0}.td-ve li{display:flex;gap:10px;align-items:center;padding:6px 10px;border-radius:12px;background:var(--bg2);margin-bottom:5px;font-size:15px;line-height:1.3;border-left:4px solid transparent;min-height:46px}.td-ve em{font-style:normal;font-size:12.5px;font-weight:800;color:var(--teal);color:light-dark(#0b6f66,#4fd0c5)}.td-ve li.ok{border-color:var(--good)}.td-ve li.no{border-color:var(--line);color:var(--tx2)}.td-ve li.ok,.td-ve li.no{animation:td-en .4s backwards}@keyframes td-en{from{opacity:0;transform:translateX(-10px)}}
.td-cm{width:34px;height:32px;flex:none}.td-av{width:34px;height:34px;flex:none;border-radius:10px;overflow:hidden}.td-av svg,.td-av img{width:100%;height:100%;display:block}.ri .td-av,.ri .td-cm{width:42px;height:42px}
.td-dz{font:600 20px/1.3 var(--f-t);text-align:center;margin:8px 6px 14px}.td-dz{font-kerning:none}.td-led{display:flex;justify-content:center;gap:14px;align-items:center;width:172px;margin:2px auto 12px;background:#14121c;border:4px solid #3b3650;border-radius:14px;padding:8px 14px;font-family:var(--f-t)}.td-led i{font-style:normal;font-size:20px;color:#ff7a5c}.td-led b{font-size:38px;line-height:1;color:#5df08f}
.td-gr{display:grid;place-items:center;width:92px;height:92px;margin:4px auto 10px;border-radius:50%;font-size:44px;background:var(--bg2);box-shadow:inset 0 0 0 4px var(--line)}.td-gr.ok{box-shadow:inset 0 0 0 4px var(--good)}.td-gr .td-cm,.td-gr .td-av{width:58px;height:58px}.td-mi{text-align:center;font-size:34px;margin:2px 0 4px}
.td-jn{background:#f6f0df;color:#1e1b2e;padding:12px 14px 14px;margin:6px 8px 14px;transform:rotate(-1.2deg);box-shadow:0 3px 0 rgba(30,27,46,.25);font-family:Georgia,'Times New Roman',serif}.td-jn small{display:block;text-align:center;letter-spacing:1.5px;font-size:12px;border-bottom:2px solid #1e1b2e;padding-bottom:5px;margin-bottom:8px}.td-jn b{display:block;font-size:20px;line-height:1.15;text-align:center;overflow-wrap:anywhere}.td-jn i{display:block;height:4px;background:#cfc6ae;margin-top:8px}.td-jn i:last-child{width:62%;margin-top:5px}
.td-fo{background:#fffbea repeating-linear-gradient(transparent 0 26px,#cfe0ee 26px 27px);color:#23304a;border-radius:6px 14px 14px 6px;border-left:7px solid #e2574c;padding:9px 14px 13px;margin:4px 0 12px;box-shadow:0 2px 0 rgba(30,27,46,.18);line-height:27px;font-size:15.5px}.td-fo small{display:block;font-size:13px;font-weight:800;color:#5b6780;line-height:27px}.td-fo p{margin:0}.td-fo .fr{font:600 18px/27px var(--f-t)}.td-fo .fr{font-kerning:none}.td-fo .nt{font-style:italic;color:#8a3b2f}.td-fo .nt span{font-size:13px;opacity:.85}
.td-cx{border:3px solid #a9793f;background:#e8c48d;color:#3b2710;border-radius:10px;padding:10px 14px;margin:0 0 12px}.td-cx>b{font:600 17px var(--f-t)}.td-cx p{margin:5px 0}.td-cx ul{margin:0;padding-left:20px;line-height:1.45}
.td-hs{list-style:none;margin:0;padding:0}.td-hs li{display:flex;justify-content:space-between;gap:10px;padding:9px 4px;border-bottom:1px solid var(--line)}.td-hs span{color:var(--tx2);font-size:14px;text-align:right}
@media(max-height:700px){.td-gd{max-width:204px}.td-ve li{padding:4px 10px;margin-bottom:4px;min-height:44px}}
@media (prefers-reduced-motion:reduce){.td-i,.td-ve li.ok,.td-ve li.no{animation:none}}`);
})();
