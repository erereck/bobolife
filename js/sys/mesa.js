/* BoboLife — Quem senta com quem (tk_, 2 de 3): a lista, os fios, a noite e as voltas. Textos em mesa_txt.js (antes), tela em mesa_tela.js (depois).
   Cada convidado tem uma mania (sempre a mesma na vida) e, às vezes, um fio com outro. O que acontece numa mesa sai de quem está nela, sem sorteio puro.
   G.tk = { f: festa marcada { k, y, p id, K nome, i idade, g: [[id, mania]], t: [[tipo, a, b, motivo]], m: [[índices] por mesa], ok }, x: [gente de fora: n, g, nasceu, papel, 1 penetra],
     mn: { id: mania }, r: laços que as festas deixaram [[id, id, tipo, ano]], u: desfechos usados, h: festas feitas [y, k, K, i, apelido, [[fica, A, B, X]]], v: voltas por vir [tipo, nº, ano, A, B, X, ano da festa],
     vu: voltas que já saíram, lv: ano da última volta, c: vezes que entrou por um evento, j: ano do último jantar, e: { evento: 1 } } */
'use strict';
(function () {
const B = window.B; if (!B || !B.on || !B.sys || !B.sys.mesa || !B.sys.mesa.X) return;
const TK = B.sys.mesa, X = TK.X, UI = () => B.ui;
const st = TK.st = G => { if (!G.tk || typeof G.tk !== 'object') G.tk = {}; const s = G.tk; for (const k of ['x', 'r', 'u', 'h', 'v']) if (!Array.isArray(s[k])) s[k] = []; if (!s.mn) s.mn = {}; return s; };
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ (h >>> 16)) >>> 0; };
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s), seg = (f, r) => { try { const v = f(); return v == null ? r : v; } catch (e) { return r; } };
const vida = G => G.me.first + G.birthYear + (G.me.last || '');
const simula = () => !!(B.sys.ese && (B.sys.ese.mudo || B.sys.ese.sim)) || !!(B.sys.modos && B.sys.modos.vivendo);
const real = G => !!seg(() => B.sys.royal.active(G), false);
TK.pode = G => !!G && !G.dead && !G.prison && !B.away() && G.me.age >= 18;

// ---------- quem é quem ----------
const FAM = ['mae', 'pai', 'padrasto', 'irmao', 'avo', 'tio', 'primo', 'sobrinho', 'filho', 'enteado', 'neto', 'sogro', 'cunhado', 'genro'];
const SANGUE = ['mae', 'pai', 'padrasto', 'irmao', 'avo', 'tio', 'primo', 'sobrinho', 'filho', 'enteado', 'neto'];
const exP = p => p.rel === 'ex' || p.rel === 'excon';
const deFora = (G, i) => { const e = st(G).x[i]; if (!e) return null; const h = hash(vida(G) + 'x' + i), n = (k, m) => (h >>> k) % m; return { id: 'x' + i, first: e[0], g: e[1], age: G.year - e[2], rel: 'x', papel: e[3], pen: e[4], alive: G.year - e[2] < 93, bond: 60, int: 50, av: { skin: n(1, 5), hair: n(4, 6), style: n(7, 6), eye: n(10, 4), glasses: n(13, 4) === 0, beard: n(15, 3) === 0, freckles: n(17, 8) === 0 } }; };
const quem = TK.quem = (G, id) => (/^x\d+$/.test(id) ? deFora(G, +id.slice(1)) : B.npc(id) || null);
const rotulo = TK.rotulo = p => (p.rel === 'x' ? p.papel : seg(() => p.id === B.G.rv.id, false) ? (p.g === 'f' ? 'sua rival' : 'seu rival') : `${/^(colega|chefe)$/.test(p.rel) ? '' : B.gp(p, 'seu ', 'sua ')}${B.relName(p).toLowerCase()}`), duas = p => /^(mae|pai)$/.test(p.rel) && B.G.npcs.filter(q => q.rel === p.rel).length > 1, pm = p => rotulo(p) + (duas(p) ? ' ' + p.first : ''); // com duas mães ou dois pais, o nome vai junto
// "sua mãe", "sua tia Rosa", "Valdir (dentista da família)"
const chama = p => (p.rel === 'x' ? `${p.first} (${p.papel})` : /^(mae|pai)$/.test(p.rel) ? pm(p) : `${/^(colega|chefe)$/.test(p.rel) ? B.gp(p, 'o ', 'a ') : ''}${rotulo(p)} ${p.first}`);
const guardado = p => [p.id, p.first, p.g], solta = a => (typeof a === 'string' ? { first: a.slice(1), g: a[0] } : { id: a[0], first: a[1], g: a[2] }), curto = p => p && (p.g || 'm') + nomeia(p);
const nomeia = p => (/^(mae|pai)$/.test(p.rel) ? pm(p) : p.first); TK.placa = p => (/^(mae|pai)$/.test(p.rel) && !duas(p) ? cap(B.relName(p)) : p.first);
const semPar = (G, p) => !p.married && p.cz == null && !seg(() => G.am.cas[p.id] != null, false) && !/^(mae|pai|avo|sogro|filho|enteado|genro|padrasto)$/.test(p.rel) && !st(G).r.some(r => r[2] === 'na' && (r[0] === p.id || r[1] === p.id));
const criterio = (s, h) => { const u = s.mm || [], C = X.MAE.map((_, i) => i).filter(i => !u.includes(i)), i = C[h % C.length]; s.mm = u.concat(i).slice(-4); return i; }; // quem arruma não usa o mesmo critério em festas seguidas
const casados = (a, b) => [[a, b], [b, a]].some(([c, p]) => c.rel === 'cunhado' && (c.cunhadoOf === p.id || (c.arS && c.arS === String(p.id).slice(0, 5)))) || (/^(mae|pai)$/.test(a.rel) && /^(mae|pai)$/.test(b.rel)); // a cunhada e o irmão com quem casou
const podeAmar = (G, a, b) => a !== b && a.age >= 20 && b.age >= 20 && Math.abs(a.age - b.age) <= 14 && semPar(G, a) && semPar(G, b) && !(SANGUE.includes(a.rel) && SANGUE.includes(b.rel)) && !((exP(a) && FAM.includes(b.rel)) || (exP(b) && FAM.includes(a.rel)));

// ---------- texto ----------
const festa = TK.festa = (G, f, i) => { const T = X.FESTA[f.k] || X.FESTA.alm; return T[i].replace('%K', f.K || 'alguém').replace('%I', f.i || '').replace('%Y', f.y); };
const tx = TK.tx = (G, t, d) => {
  const { A, B: Q, C, X: Z } = d, f = p => !!p && p.g === 'f', par = B.partner(), crianca = [A, Q].find(p => p && p.age < 13);
  return cap(String(t).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => (f(d.ge || A) ? b : a)).replace(/\[([^[\]|]*)\|([^[\]]*)\]/g, (m, a, b) => (f(Q) ? b : a)).replace(/«([^«»|]*)\|([^«»]*)»/g, (m, a, b) => (f(C) ? b : a)).replace(/<([^<>|]*)\|([^<>]*)>/g, (m, a, b) => B.g(a, b)).replace(/~([^~|]*)\|([^~]*)~/g, (m, a, b) => (f(d.p1 || A) && f(Q) ? b : a))
    .replace(/%([ABCXabcPQFDSVWNnmwi])/g, (m, k) => {
      if (k === 'A') return A ? nomeia(A) : m; if (k === 'B') return Q ? nomeia(Q) : m; if (k === 'C') return C ? nomeia(C) : m; if (k === 'X') return Z ? Z.first : m;
      if (k === 'a') return chama(A); if (k === 'b') return chama(Q); if (k === 'c') return chama(C); if (k === 'P') return par ? par.first : 'você'; if (k === 'Q') return d.Q || 'Alguém';
      if ('FDS'.includes(k)) return festa(G, d.f, { F: 1, D: 2, S: 3 }[k]); if (k === 'V') return B.fmt(d.V || 0); if (k === 'W') return G.year - 17; if (k === 'N') return d.N || '';
      if (k === 'n') return B.anos((crianca || A).age); if (k === 'm') return Q.age; if (k === 'w') return B.anos(A.age); return Math.abs(A.age - Q.age);
    }).replace(/([.?!…]”? )(sua mãe|seu pai)/g, (m, a, b) => a + cap(b)).replace(/\b(de|a|por) (o|a) (?=chefe |colega )/g, (m, a, b) => ({ de: 'd' + b, a: b === 'o' ? 'ao' : 'à', por: 'pel' + b }[a] + ' ')));
};

// ---------- a lista de convidados ----------
const perto = (G, p) => !p.away && seg(() => B.sys.home.perto(G, p), true) && (!/^(amigo|melhoramigo|colega|rival|conhecido|inimigo)$/.test(p.rel) || seg(() => B.perto(p), true)); // a família viaja para a festa; o amigo que foi morar no Canadá, não
const VALE = { s: a => a >= 72, p: a => a >= 20, c: () => true, v: a => a >= 22 && a < 76, h: () => true, f: a => a >= 18, d: a => a >= 18 && a < 82, m: a => a >= 50, q: () => true, l: a => a < 62, e: a => a >= 38, z: a => a >= 34, r: a => a >= 28, o: a => a >= 22 && a < 62, b: a => a >= 21 && a < 72, t: a => a >= 34 };
const nomeNovo = (G, g) => { const s = st(G), tem = x => x === G.me.first || s.x.some(e => e[0] === x) || B.npcs().some(p => p.first === x); let n; for (let k = 0; k < 9 && (!n || tem(n)); k++) n = B.freshName(g, G.country || 'BR'); return n; };
const nova = (G, g, y, papel, pen, nome) => { const s = st(G), n = nome || nomeNovo(G, g); s.x.push(pen ? [n, g, y, papel, 1] : [n, g, y, papel]); return 'x' + (s.x.length - 1); };
const lista = (G, f) => {
  const s = st(G), firma = f.k === 'fir', sd = vida(G) + f.y + f.k, h = k => hash(sd + k), fora = new Set([f.p, f.p2].filter(Boolean)), par = B.partner(); if (par) fora.add(par.id);
  const rv = seg(() => G.rv.id, null), V = B.npcs().filter(p => p.rel !== 'pet' && !fora.has(p.id) && p.age >= 3 && perto(G, p)), ord = L => L.sort((a, b) => (b.bond || 0) + h(b.id) % 40 - (a.bond || 0) - h(a.id) % 40);
  const xara = (o, n) => o.some(id => { const p = quem(G, id); return p && p.first === n; }), N = 11 + h('n') % 4, out = [], pega = (L, n) => { for (const p of L) { if (n <= 0) break; if (!out.includes(p.id)) { out.push(p.id); n--; } } };
  // crianças
  const kids = ord(V.filter(p => p.age <= 12 && /^(filho|neto|sobrinho|primo|irmao|enteado)$/.test(p.rel))), nk = 2 + h('k') % 2; pega(kids, firma ? 1 : 4); const K = Math.max(nk, out.length);
  for (let i = out.length; i < K; i++) { const e = X.EXKID[(h('ek') + i) % X.EXKID.length], g = h('kg' + i) % 2 ? 'f' : 'm', velho = s.x.findIndex((x, j) => G.year - x[2] >= 4 && G.year - x[2] <= 12 && !out.includes('x' + j) && !xara(out, x[0])); out.push(velho >= 0 ? 'x' + velho : nova(G, g, G.year - 4 - h('ka' + i) % 8, e[g === 'f' ? 1 : 0])); }
  // gente grande da sua vida
  const R = (re, n, c) => pega(ord(V.filter(p => p.age > 12 && re.test(p.rel) && (!c || c(p)))), n), teto = N - 2 - (h('ex') % 2), cheio = () => out.length >= teto;
  const F = firma ? [[/^colega$/, 5], [/^chefe$/, 1], [/^(amigo|melhoramigo)$/, 1, p => !!p.job]] : [[/^(mae|pai)$/, 2], [/^(filho|neto|sobrinho|enteado)$/, 1, p => p.age < 18], [/^sogro$/, 1 + h('so') % 2], [/^irmao$/, 2], [/^avo$/, 1], [/^melhoramigo$/, 1], [/^(ex|excon)$/, h('e') % 5 < 3 ? 1 : 0, p => p.age >= 18 && (p.bond || 0) >= 20], [/./, 1, p => p.id === rv && p.age >= 18], [/^chefe$/, G.job && h('c') % 2 ? 1 : 0], [/^amigo$/, 2], [/^tio$/, 1], [/^cunhado$/, 1], [/^colega$/, G.job ? 1 : 0], [/^primo$/, 1], [/^filho$/, 1, p => p.age >= 18], [/^inimigo$/, h('i') % 3 ? 0 : 1], [/^(avo|tio|primo|amigo|neto|conhecido)$/, 3]];
  for (const [re, n, c] of F) { if (cheio()) break; R(re, Math.min(n, teto - out.length), c); }
  // quem já tem história das outras festas vem de novo; o resto da lista é gente de fora, com papel
  const ja = s.x.map((x, i) => i).filter(i => { const a = G.year - s.x[i][2]; return a > 12 && a < 90 && !out.includes('x' + i) && !xara(out, s.x[i][0]) && !fora.has('x' + i) && (!firma || /^d[oa] /.test(s.x[i][3])); }).sort((a, b) => h('v' + a) - h('v' + b)); let lig = ja.filter(i => s.x[i][4] || s.r.some(r => r[0] === 'x' + i || r[1] === 'x' + i)).slice(0, 2);
  for (const i of lig.concat(ja.filter(i => !lig.includes(i)).slice(0, 2))) if (out.length < N) out.push('x' + i);
  const E = X.EXTRA.map((e, i) => i).filter(i => (X.EXTRA[i][5] === '' || (X.EXTRA[i][5] === 'f') === firma) && !s.x.some(x => x[3] === X.EXTRA[i][0] || x[3] === X.EXTRA[i][1])).sort((a, b) => h('p' + a) - h('p' + b));
  const pref = {}; while (out.length < N && E.length) { const e = X.EXTRA[E.shift()], g = h('g' + e[0]) % 2 ? 'f' : 'm', a = e[2] ? e[2] + h('a' + e[0]) % (e[3] - e[2] + 1) : Math.max(18, G.me.age), id = nova(G, g, G.year - a, e[g === 'f' ? 1 : 0]); pref[id] = e[4]; out.push(id); }
  // a mania de cada um: a mesma a vida inteira, e pouca repetição na mesma festa
  const conta = {}, G1 = out.map(id => { const p = quem(G, id), a = p.age; let m = s.mn[id]; if (a <= 12) m = String(1 + hash(vida(G) + id) % 5); else if (a < 18) m = 'x'; else if (!m || !VALE[m] || !VALE[m](a) || (m === 'o' && !semPar(G, p))) m = null; if (m) conta[m] = (conta[m] || 0) + 1; return [id, m]; });
  for (const e of G1) if (!e[1]) { const p = quem(G, e[0]), ok = c => VALE[c](p.age) && (c !== 'o' || semPar(G, p)); let C = Object.keys(VALE).filter(ok).sort((a, b) => (conta[a] || 0) * 7e8 + hash(vida(G) + e[0] + a) - (conta[b] || 0) * 7e8 - hash(vida(G) + e[0] + b)); if (pref[e[0]] && ok(pref[e[0]])) C = [pref[e[0]]]; if ((conta.o || 0) < 2 && !conta.o && ok('o')) C = ['o']; if (seg(() => G.cu.p[p.id].m === 2, false)) C = ['q']; e[1] = C[0]; conta[C[0]] = (conta[C[0]] || 0) + 1; s.mn[e[0]] = C[0]; }
  f.g = G1.map((e, i) => [e, h('ord' + i)]).sort((a, b) => a[1] - b[1]).map(e => e[0]); f.t = fios(G, f); const nm = N > 11 ? 4 : 3; f.m = Array.from({ length: nm }, () => []); return f;
};
// ---------- os fios: primeiro os de verdade, depois os da lista ----------
const fios = (G, f) => {
  const s = st(G), sd = vida(G) + f.y, h = k => hash(sd + k), P = f.g.map(e => quem(G, e[0])), T = [], dono = new Set(), usa = (t, a, b, m = 0) => { if (a < 0 || b < 0 || a === b || dono.has(a) || dono.has(b) || T.length > 3) return false; T.push([t, a, b, m]); dono.add(a); dono.add(b); return true; }, ach = c => P.findIndex((p, i) => p.age > 12 && !dono.has(i) && c(p));
  for (const r of s.r.slice().reverse()) if (T.length < 2) { const a = P.findIndex(p => p.id === r[0]), b = P.findIndex(p => p.id === r[1]), hf = s.h.find(x => x[0] === r[3]); if (r[2] === 'br' && r[4] != null) usa('brig', a, b, r[4]); else usa(r[2] === 'br' ? 're' : r[2], a, b, hf ? hf[0] : r[3]); }
  if (G.flags.parentsDivorced) { const a = ach(p => p.rel === 'mae'), b = ach(p => p.rel === 'pai'); usa('pais', a, b); }
  if (h('sg') % 3) usa('sog', ach(p => p.rel === 'mae' || p.rel === 'pai'), ach(p => p.rel === 'sogro'));
  usa('exm', ach(exP), ach(p => p.rel === 'mae' || p.rel === 'pai'));
  usa('che', ach(p => p.rel === 'colega'), ach(p => p.rel === 'chefe'));
  const L = P.map((p, i) => i).filter(i => P[i].age >= 20 && P[i].id !== seg(() => G.rv.id, 0)).sort((a, b) => h('f' + a) - h('f' + b)), acha2 = c => { for (const a of L) if (!dono.has(a)) for (const b of L) if (b !== a && !dono.has(b) && c(P[a], P[b])) return [a, b]; return [-1, -1]; };
  if (!T.some(t => t[0] === 'brig' || t[0] === 're')) { const [a, b] = acha2((p, q) => (FAM.includes(p.rel) && FAM.includes(q.rel) && !/^(mae|pai|filho|avo)$/.test(p.rel) && !/^(filho|avo)$/.test(q.rel)) || (!FAM.includes(p.rel) && !FAM.includes(q.rel) && !/^(chefe|colega)$/.test(p.rel + q.rel))), fam = a >= 0 && FAM.includes(P[a].rel), M = X.MOT.map((m, i) => i).filter(i => fam || !X.MOT[i][3]), m = M[h('mo') % M.length]; if (usa('brig', a, b, m)) s.r.push([P[a].id, P[b].id, 'br', G.year, m]); }
  const G2 = f.g; { const [a, b] = acha2((p, q) => podeAmar(G, p, q) && !(G2[P.indexOf(p)][1] === 'o' || G2[P.indexOf(q)][1] === 'o')); usa('seg', a, b, h('se') % 2); }
  if (h('dv') % 2) { const [a, b] = acha2((p, q) => p.rel !== 'chefe' && q.rel !== 'chefe'); usa('div', a, b, h('dw') % 2); }
  return T;
};
const valor = (G, f) => Math.max(1, Math.round(B.price([80, 150, 350, 600, 1200][hash(vida(G) + f.y + 'v') % 5]) / 50)) * 50;
// a pista do cartão; com todas, a ficha inteira
TK.pista = (G, f, i, toda) => {
  const s = st(G), e = f.g[i], p = quem(G, e[0]), t = f.t.find(t => t[1] === i || t[2] === i), L = [], d = { A: p };
  if (t) { const lado = t[1] === i ? 0 : 1, A = quem(G, f.g[t[1]][0]), Q = quem(G, f.g[t[2]][0]), hf = s.h.find(x => x[0] === t[3]), P = t[0] === 'brig' ? X.MOT[t[3]] : X.FP[t[0]][t[0] === 'seg' || t[0] === 'div' ? t[3] : 0]; L.push(tx(G, P[lado], { A, B: Q, V: valor(G, f), f: hf ? { y: hf[0], k: hf[1], K: hf[2], i: hf[3] } : { k: 'alm', y: t[3] } })); }
  if (p.pen) L.push(X.PENPISTA[hash(p.id + f.y) % X.PENPISTA.length]); if (p.id === seg(() => G.rv.id, 0)) L.push(X.RIVPISTA[hash(p.id + f.y) % X.RIVPISTA.length]);
  const M = X.PISTA[e[1]]; L.push(tx(G, M[(hash(vida(G) + e[1] + f.y) + f.g.slice(0, i).filter(x => x[1] === e[1]).length) % M.length], d)); return toda ? L.slice(0, 3).join(' ') : L[0];
};

// ---------- as mesas ----------
const TIPO = TK.TIPO = (G, f) => (f.m.length > 3 ? ['pis', 'coz', 'cri', 'can'] : [hash(vida(G) + f.y + 'tp') % 2 ? 'pis' : 'coz', 'cri', 'can']);
TK.LUG = 4;
TK.onde = (f, i) => f.m.findIndex(m => m.includes(i));
TK.senta = (f, i, k) => { const a = TK.onde(f, i); if (k >= 0 && f.m[k].length >= TK.LUG && a !== k) return false; if (a >= 0) f.m[a].splice(f.m[a].indexOf(i), 1); if (k >= 0) f.m[k].push(i); return true; };
TK.falta = f => f.g.map((e, i) => i).filter(i => TK.onde(f, i) < 0);
// quem arruma quando você não quer: junta quem brigou, põe criança com criança e os sem par lado a lado
TK.arrumador = G => { const m = B.npcs(['mae']).concat(B.npcs(['pai']), B.npcs(['sogro']), B.npcs(['avo', 'tio'])).find(p => perto(G, p) && p.age >= 30); return m ? { n: rotulo(m) + (/^(mae|pai|sogro)$/.test(m.rel) ? '' : ' ' + m.first), get a() { return B.gp(m, 'o ', 'a ') + this.n; }, p: m } : { n: 'o garçom', a: 'o garçom', p: null }; };
TK.arruma = (G, f) => {
  const T = TIPO(G, f), h = k => hash(vida(G) + f.y + 'ar' + k), livre = k => f.m[k].length < TK.LUG, cri = T.indexOf('cri'), poe = (i, k) => { if (TK.onde(f, i) < 0 && livre(k)) f.m[k].push(i); };
  TK.falta(f).filter(i => /[1-5]/.test(f.g[i][1])).forEach(i => poe(i, cri)); const R = T.map((t, k) => k).filter(k => k !== cri).sort((a, b) => h(a) - h(b));
  f.t.forEach((t, n) => { if (h('t' + n) % 4) { const k = R[n % R.length]; if (f.m[k].length <= TK.LUG - 2) { poe(t[1], k); poe(t[2], k); } } });
  const k0 = R.slice().sort((a, b) => f.m[a].length - f.m[b].length)[0]; TK.falta(f).filter(i => f.g[i][1] === 'o').forEach(i => poe(i, k0));
  TK.falta(f).sort((a, b) => h('i' + a) - h('i' + b)).forEach(i => { const k = R.concat(cri).filter(livre).sort((a, b) => f.m[a].length + (a === cri ? 2 : 0) - f.m[b].length - (b === cri ? 2 : 0))[0]; poe(i, k); });
};

// ---------- a noite ----------
const papeis = (G, p) => { const L = []; if (p.id === seg(() => G.rv.id, 0) || p.rel === 'inimigo') L.push('rival'); if (p.rel === 'mae' || p.rel === 'pai') L.push('pais'); if (/^(amigo|melhoramigo)$/.test(p.rel)) L.push('am'); if (exP(p)) L.push('ex'); if (/^(chefe|sogro|avo|irmao|colega)$/.test(p.rel)) L.push(p.rel); return L; };
TK.abre = (G, f, quemArrumou) => {
  const s = st(G), T = TIPO(G, f), sd = vida(G) + f.y + f.k, P = f.g.map((e, i) => Object.assign({}, quem(G, e[0]), { o: quem(G, e[0]), i, m: e[1], kid: /[1-5]/.test(e[1]), pp: papeis(G, quem(G, e[0])) })), par = B.partner(), usados = new Set(s.u), casal = new Set(), F = [], cenas = [], livre = c => c.f !== 'na' || ![c.D.A, c.D.B].some(p => p && casal.has(p.id)); // um namoro por pessoa por noite
  const novo = (L, sc, id, D, t) => { if (!t || (/%P/.test(t[0]) && !par) || (t[1] === 'na' && !podeAmar(G, D.A.o, D.B.o)) || (t[1] === 'so' && [D.A, D.B].some(p => p && p.age < 18)) || (/%B/.test(t[0]) && !D.B) || (/%C/.test(t[0]) && !D.C)) return; L.push({ sc: sc + hash(sd + id + D.A.id) % 9 - (usados.has(id) ? 200 : 0), id, t: t[0], f: t[1] || '', ap: t[2] || '', D }); };
  const doMeio = (L, k) => {
    const M = f.m[k].map(i => P[i]), ty = T[k], me = X.MESA[ty], ad = M.filter(p => !p.kid), cr = M.filter(p => p.kid), um = (id, A, t, sc) => novo(L, sc, id, { A, B: M.filter(q => q !== A).sort((a, b) => hash(sd + a.id) - hash(sd + b.id))[0] }, t);
    for (const t of f.t) if (M.includes(P[t[1]]) && M.includes(P[t[2]])) { const A = P[t[1]], Q = P[t[2]], W = X.FIO[t[0] === 're' ? 're' : t[0]]; if (!W) continue; for (const C of M) if (C !== A && C !== Q) for (const c of [C.m, C.kid ? 'k' : ''].filter(Boolean)) (W[c] || []).forEach((z, n) => novo(L, 108, `F${t[0]}${c}${n}`, { A, B: Q, C, fio: t }, z)); (W['*'] || []).forEach((z, n) => novo(L, 96, `F${t[0]}*${n}`, { A, B: Q, fio: t }, z)); }
    if (M.length === 1) { const A = M[0]; if (me.so1 && (ty !== 'cri' || A.kid)) um(ty + '1', A, me.so1, 88); (A.kid ? X.SOK : X.SO).forEach((z, n) => um((A.kid ? 'SK' : 'S') + n, A, [z, ''], 45)); }
    if (ty === 'cri') {
      for (const A of ad) for (const Q of cr) { const c = A.pp.includes('chefe') ? 'chefe' : A.m; novo(L, 82, 'K' + c, { A, B: Q }, me.adulto[c]); if (A.m !== 'x') novo(L, 60, 'K*', { A, B: Q }, me.adulto['*']); }
      if (cr.length > 1) me.grupo.forEach((z, n) => novo(L, 66, 'Kg' + n, { A: cr[hash(sd + 'c') % cr.length], B: cr[(hash(sd + 'c') + 1) % cr.length] }, z)); if (!cr.length && ad.length > 1) novo(L, 80, 'Ka', { A: ad[0], B: ad[1] }, me.adultos);
    } else {
      for (const A of ad) { for (const c of A.pp.concat(A.m)) if (me[c] && !Array.isArray(me[c][0])) um(ty + c, A, me[c], 64); }
      me['*'].forEach((z, n) => ad.length > 1 && um(ty + '*' + n, ad[hash(sd + n) % ad.length], z, 24));
      for (const A of cr) for (const Q of ad) for (const z of X.CRI) if ((z[0][0] === A.m || z[0][0] === 'k') && z[0][1] === Q.m) novo(L, z[0][0] === 'k' ? 60 : 68, 'C' + z[0], { A, B: Q }, z.slice(1));
    }
    for (const A of M) for (const Q of M) if (A !== Q) {
      X.PAP.forEach((z, n) => { if (A.pp.includes(z[0]) && (Q.pp.includes(z[1]) || (z[1] === 'k' ? Q.kid : Q.m === z[1]))) novo(L, 72, 'R' + n, { A, B: Q }, z.slice(2)); });
      if (!A.kid && !Q.kid) X.PAR.forEach((z, n) => { if (z[0][0] === A.m && z[0][1] === Q.m && (A.m !== Q.m || A.i < Q.i)) novo(L, z[2] === 'na' ? 63 : 54, 'P' + n, { A, B: Q }, z.slice(1)); });
      if (A.i < Q.i && (ty !== 'cri' || A.kid === Q.kid)) for (let j = 0; j < 4; j++) { const n = (hash(sd + A.id + Q.id) + j * 3) % X.QQ.length; if (!(X.QQ[n][3] && (A.kid || Q.kid)) && !((X.QQ[n][2] || casados(A, Q)) && FAM.includes(A.rel) && FAM.includes(Q.rel))) novo(L, 12, 'Q' + n, { A, B: Q }, X.QQ[n].slice(0, 2)); }
    }
    return M;
  };
  const conta = c => { usados.add(c.id); const D = c.D; if (c.f === 'am' && D.B && (D.A.kid !== D.B.kid || (FAM.includes(D.A.rel) && FAM.includes(D.B.rel)))) c.f = ''; if (/^(am|na|so|br|pa)$/.test(c.f) && !D.fio && !/%[Bb]/.test(c.t)) c.f = ''; if (c.f === 'na') casal.add(D.A.id).add(D.B.id); if (c.f === 'cup') s.r.push([D.B.id, 'ponche', 'na', G.year]); c.txt = tx(G, c.t, Object.assign({ f, V: valor(G, f) }, D)); if (c.ap) c.apt = tx(G, c.ap, D).replace(/^./, x => x.toLowerCase()); F.push(c); return c.txt; };
  T.forEach((ty, k) => {
    const L = [], M = doMeio(L, k), me = X.MESA[ty], ps = []; L.sort((a, b) => b.sc - a.sc); const a = L.find(livre);
    if (a) { ps.push(conta(a)); const quem1 = [a.D.A, a.D.B, a.D.C], b = L.find(c => c !== a && c.id !== a.id && livre(c) && c.sc >= 48 && !usados.has(c.id) && [c.D.A, c.D.B].filter(Boolean).every(p => !quem1.includes(p))) || (M.length > 2 && L.find(c => c !== a && livre(c) && c.sc >= 48 && !usados.has(c.id) && [c.D.A, c.D.B].filter(p => p && quem1.includes(p)).length < 2)); if (b) ps.push(conta(b)); }
    else ps.push(me.vazia ? me.vazia[me.vazia.length > 1 ? hash(sd) % 2 : 0] : X.VAZIA[hash(sd + k) % 2]);
    cenas.push({ ty, t: me.nome, g: M.map(p => p.i), p: ps });
  });
  // entre uma mesa e outra: os fios que ficaram separados
  const sep = f.t.filter(t => { const a = TK.onde(f, t[1]); return a !== TK.onde(f, t[2]) && X.FIO[t[0]]; }), LS = []; for (const t of sep) (X.FIO[t[0]].longe || []).forEach((z, n) => novo(LS, 50, `L${t[0]}${n}`, { A: P[t[1]], B: P[t[2]], fio: t }, z)); { const ad = P.filter(p => p.age > 17).sort((a, b) => hash(sd + 'lg' + a.id) - hash(sd + 'lg' + b.id)); for (let j = 0; j + 1 < ad.length; j++) if (TK.onde(f, ad[j].i) !== TK.onde(f, ad[j + 1].i)) X.LONGE.forEach((z, n) => n === 5 && casados(ad[j], ad[j + 1]) ? 0 : novo(LS, 34, 'G' + n, { A: ad[j], B: ad[j + 1] }, z)); }
  LS.sort((a, b) => b.sc - a.sc);
  if (LS.some(livre)) { const a = LS.find(livre), b = LS.find(c => c.sc > 0 && c.id !== a.id && ![c.D.A, c.D.B].some(p => p === a.D.A || p === a.D.B) && livre(c)); cenas.push({ ty: 'vao', t: 'Entre uma mesa e outra', g: [a, b].filter(Boolean).reduce((v, c) => v.concat(c.D.A.i, c.D.B.i), []), p: [a, b].filter(Boolean).map(conta) }); }
  penetra(G, f, { P, T, sd, usados, F, cenas, conta, casal });
  return fecha(G, f, { F, cenas, sd, usados, quemArrumou });
};
const penetra = (G, f, { P, T, sd, usados, F, cenas, conta, casal }) => {
  const s = st(G), k = f.m.findIndex((m, i) => m.length && m.length < TK.LUG && T[i] !== 'cri'), k1 = k >= 0 ? k : f.m.findIndex(m => m.length < TK.LUG); if (k1 < 0) return;
  const viz = f.m[k1].map(i => P[i]), traz = P.filter(p => p.age >= 20 && !viz.includes(p) && !p.pen), A = traz[hash(sd + 'tz') % Math.max(1, traz.length)] || P.find(p => p.age >= 20), L = X.PEN.map((z, n) => n).filter(n => !usados.has('N' + n) && !(X.PEN[n].ge && FAM.includes(A.rel))), z = X.PEN[L.length ? L[hash(sd + 'pn') % L.length] : hash(sd) % X.PEN.length];
  const B0 = viz.find(p => p.m === 'o') || viz.find(p => p.kid) || viz.find(p => X.PENLADO[p.m]) || viz[0], g = z.g || (hash(sd + 'gx') % 2 ? 'f' : 'm'), idade = z.v || (z.ge ? A.age : B0 && B0.age > 21 && B0.age < 66 ? B0.age - 3 + hash(sd + 'ix') % 7 : 38), nm = z.bicho ? ['Doutor', 'Almirante', 'Gerente'][hash(sd) % 3] : nomeNovo(G, z.ge ? A.g : g), gx = z.ge ? A.g : g;
  const Z = { id: 'pen', first: nm, g: gx, age: idade, rel: 'x', papel: 'veio sem convite', bicho: z.bicho }, c = { id: 'N' + X.PEN.indexOf(z), sc: 40, t: z.t, f: z.f, ap: z.ap || '', D: { A, X: Z, ge: Z } }, ps = [conta(c)]; let c2 = null;
  if (B0 && !z.bicho && z.id !== 'velha' && z.id !== 'music') { const ama = B0.m === 'o' && !casal.has(B0.id) && semPar(G, B0.o) && z.id !== 'fim' && idade >= 20, w0 = ama ? 'o' : B0.kid ? 'k' : B0.m === 'o' ? '*' : X.PENLADO[B0.m] ? B0.m : '*', w1 = usados.has('M' + w0) ? '*' : w0, w = X.PENLADO[w1]; if (!usados.has('M' + w1)) { c2 = { id: 'M' + w1, sc: 30, t: w[0], f: w[1], ap: '', D: { A: Z, X: Z, B: B0, ge: Z } }; ps.push(conta(c2)); } }
  if (!z.bicho && (z.f === 'pen' || (c2 && c2.f))) { const id = nova(G, gx, G.year - idade, 'veio sem convite', 1, nm); Z.id = id; Z.papel = 'veio sem convite'; }
  cenas.push({ ty: 'pen', t: 'O lugar que sobrava', g: B0 ? [B0.i] : [], x: Z, p: ps, k: k1 });
};
const fecha = (G, f, { F, cenas, sd, usados, quemArrumou }) => {
  const s = st(G), comAp = F.filter(c => c.apt).sort((a, b) => b.sc - a.sc), jaAp = new Set(s.h.map(x => x[4])), esc = comAp.find(c => !jaAp.has(c.apt)), z = X.AP[hash(sd + 'ap') % X.AP.length], ap = esc ? esc.apt : z[0], fic = [];
  // o que fica: laços entre as pessoas, um pouco de você com elas, e as voltas
  for (const c of F) {
    if (!c.f) continue; const A = c.D.A, Q = c.D.B || null, Z = c.D.X || null; if (/^(pen|hum)$/.test(c.f) ? !Z : !A) continue; fic.push([c.f, A, Q, Z]);
    if (/^(am|na|so|br|pa)$/.test(c.f) && Q) { s.r = s.r.filter(r => !(r.includes(A.id) && r.includes(Q.id))); s.r.push([A.id, Q.id, c.f, G.year]); }
    if (c.f === 'pa' || c.f === 'na') [A, Q].forEach(p => p && p.o && p.rel !== 'x' && B.bond(p.o, 4)); if (c.f === 'br') [A, Q].forEach(p => p && p.o && p.rel !== 'x' && B.bond(p.o, -2)); if (c.f === 'ri') B.bond(A.o, 6); if (c.f === 'teen') B.bond(A.o, -5);
  }
  s.r = s.r.slice(-16); s.u = [...usados].slice(-80);
  const V = fic.filter(x => X.VOLTA[x[0]]).sort((a, b) => hash(sd + a[0]) - hash(sd + b[0])), tipos = new Set(); let n = 0;
  for (const x of V) { if (n >= 3 || tipos.has(x[0])) continue; tipos.add(x[0]); agenda(G, x[0], ...x.slice(1).map(p => p && guardado(p)), f.y, n++); }
  if (esc && hash(sd + 'va') % 2) agenda(G, 'ap', null, null, null, f.y, 3);
  const fc = fic.slice(0, 5).map(x => [x[0]].concat(x.slice(1).map(p => (p ? curto(p) : 0)))); s.h.push([f.y, f.k, f.K || '', f.i || 0, ap, fc]); s.h = s.h.slice(-7); s.v = s.v.slice(-9); if (s.f === f) delete s.f; f.ok = 1;
  B.stat('hap', 4); if (esc) B.memory(`A festa ${ap}`, '🍽️'); const lg = `${festa(G, f, 0)} ficou conhecid${/^(A|As) /.test(festa(G, f, 0)) ? 'a' : 'o'} como a festa ${ap}${esc ? '' : ', ' + z[1]}.`;
  const lin = lg.replace(/^(Os|As) (.*?) ficou conhecid[oa]/, (m, a, b) => `${a} ${b} ficaram conhecid${a === 'As' ? 'as' : 'os'}`), pr = F.slice().sort((a, b) => b.sc - a.sc).find(c => c === esc) || F.slice().sort((a, b) => b.sc - a.sc)[0];
  return { cenas, ap, porque: esc ? '' : z[1], fic: fc, lin, txt: pr ? pr.txt : '', resumo: `${lin}${pr ? ' ' + pr.txt : ''}`, mae: quemArrumou ? tx(G, X.MAE[criterio(s, hash(sd + 'mm'))], { Q: quemArrumou }) : '' };
};
TK.ficou = (G, x) => tx(G, [].concat(X.FICOU[x[0]])[Array.isArray(X.FICOU[x[0]]) ? hash(String(x[1]) + x[2]) % 2 : 0], { A: x[1] && solta(x[1]), B: x[2] && solta(x[2]), X: x[3] && solta(x[3]) });

// ---------- voltas ----------
const agenda = (G, t, A, Q, Z, y, n) => { const s = st(G), D = X.VOLTA[t], h = hash(vida(G) + y + t + n), usados = s.v.map(v => v[0] + v[1]).concat(s.vu || []), L = D.map((d, i) => i).filter(i => !usados.includes(t + i)); if (!L.length) return; const i = L[h % L.length], d = D[i]; s.v.push([t, i, y + d.a + (h >>> 5) % (d.b - d.a + 1), A, Q, Z, y]); };
const vivo = (G, a) => { if (!a || !a[0]) return true; const p = /^x/.test(a[0]) || a[0] === 'pen' ? quem(G, a[0]) : B.npc(a[0]); return p ? p.alive !== false : true; };
// quem já se casou por causa da mesa não se casa de novo: nem na volta, nem na cena
const par = (a, b) => [a, b].sort().join('|'), jaCasou = (G, a, b) => (st(G).cz || []).includes(par(a, b)), casaram = (G, a, b) => { const s = st(G); if (!jaCasou(G, a, b)) s.cz = (s.cz || []).concat(par(a, b)).slice(-12); };
TK.volta = (G, v) => {
  if (v[0] === 'na' && v[1] === 0 && v[3] && v[4]) { if (jaCasou(G, v[3][0], v[4][0])) return null; casaram(G, v[3][0], v[4][0]); }
  const s = st(G), hf = s.h.find(x => x[0] === v[6]), f = hf ? { y: hf[0], k: hf[1], K: hf[2], i: hf[3] } : { k: 'alm', y: v[6] }, d = X.VOLTA[v[0]][v[1]]; if (!d) return null; let A = v[3], Q = v[4], t = d.t[hash(vida(G) + v[2]) % d.t.length];
  const va = vivo(G, A), vb = vivo(G, Q); if (!va || !vb) { if (!va && v[0] === 'gra') t = X.MORTEGRA; else if (va !== vb && A && Q && /^(am|pa|na|cri)$/.test(v[0])) { if (va) [A, Q] = [Q, A]; const m = quem(G, Q[0]); t = X.MORTE[m && m.deathYear && G.year - m.deathYear > 1 ? 2 : [A, Q].some(p => { const o = quem(G, p[0]); return o && FAM.includes(o.rel); }) ? 1 : hash(vida(G) + v[2]) % 2]; } else return null; }
  if (d.i && [A, Q].some(p => { const o = p && quem(G, p[0]); return o && o.age > d.i; })) return null;
  const gen = a => a && ((a[0] && quem(G, a[0])) || solta(a)), D = { A: gen(A), B: gen(Q), X: v[5] && solta(v[5]), f, N: hf ? hf[4] : '', V: d.din ? B.price(d.din) : 0 };
  // na primeira vez, quem é a pessoa; depois, só o nome
  for (const [k, p] of [['A', A], ['B', Q]]) { const o = p && quem(G, p[0]); if (o) t = t.replace('%' + k, () => chama(o)); }
  if (d.din) B.money(D.V); if (v[0] === 'na' && v[1] === 2 && A && Q) s.r = s.r.filter(r => !(r[2] === 'na' && r.includes(A[0]) && r.includes(Q[0]))); return { t: tx(G, t, D), c: d.c || '' };
};
B.on('afterYear', G => {
  const s = G.tk; if (!s || !Array.isArray(s.v) || G.dead || G.prison || !B.cor) return;
  if (s.f && s.f.y < G.year) { // a lista ficou no meio e o ano virou: a festa aconteceu do mesmo jeito
    const f = TK.pronta(G, 1); if (f) { const q = TK.arrumador(G).n; TK.arruma(G, f); B.log(`🍽️ Você largou a lista das mesas no meio, e ${q} terminou. ${TK.abre(G, f, q).resumo}`, 'good'); } delete s.f; }
  s.v = s.v.filter(v => G.year - v[2] < 7); const v = s.v.find(v => v[2] <= G.year && v[6] < G.year); if (!v) return;
  // no ano em que vence, disputa espaço no diário; depois sai de qualquer jeito, uma a cada dois anos: foi o jogador que juntou aquela gente
  const sai = () => { s.v = s.v.filter(x => x !== v); s.vu = (s.vu || []).concat(v[0] + v[1]).slice(-30); const r = TK.volta(G, v); if (!r || /%[A-Za-z]/.test(r.t)) return null; s.lv = G.year; return { t: '🍽️ ' + r.t, c: r.c }; };
  if (G.year > v[2] && G.year - (s.lv || 0) >= 2) { const r = sai(); if (r) B.log(r.t, r.c); } else B.cor({ k: 'tk_volta', p: 4, fn: sai });
}, 68);

// ---------- festa marcada ----------
TK.marca = (G, k, o = {}) => { const s = st(G); s.f = Object.assign({ k, y: G.year }, o); return s.f; };
TK.pronta = (G, passou) => { const s = G.tk, f = s && s.f; if (!f || (f.y !== G.year && !passou) || f.ok) return null; if (!f.g || f.g.some(e => { const p = quem(G, e[0]); return !p || p.alive === false; })) lista(G, f); return f; };
// sem tela: alguém arruma e a festa sai inteira, em um texto
TK.auto = (G, f) => { f = TK.pronta(G) || f; if (!f.g) lista(G, f); const q = TK.arrumador(G); TK.arruma(G, f); const r = TK.abre(G, f, q.n); return { t: `🍽️ ${r.mae} ${r.resumo}`, icon: '🍽️', c: 'good' }; };
const LIGA = TK.liga = () => !simula() && !!TK.podeTela && TK.podeTela();
const espera = G => setTimeout(() => { if (B.G !== G || G.dead || !TK.pronta(G)) return; if (UI().ocupada()) espera(G); else TK.tela(); }, 260);
// já = a cena de origem contou a festa inteira: as mesas entram como o que veio antes
// devolve o texto que fecha a cena de origem: com tela, a folha abre depois que a pessoa lê; sem tela, a festa já sai pronta
TK.depois = (G, k, o, ja) => { TK.marca(G, k, o); if (LIGA()) { espera(G); return ' ' + B.freshPick(ja ? 'tk_ant' : 'tk_dep', ja ? ['Uma semana antes, faltava decidir quem senta com quem.', 'Antes da festa, teve a lista das mesas.', 'Na véspera, as mesas ainda estavam sem nome.'] : ['Falta decidir quem senta com quem.', 'Agora só falta a lista das mesas.', 'As mesas ainda estão sem nome.']); } return ' ' + TK.auto(G, G.tk.f).t.replace(/^\S+ /, ''); };

// ---------- as portas de entrada: a opção a mais nos eventos que já existem ----------
const EV = id => B.EVENTS.find(e => e && e.id === id), CAB = G => TK.pode(G) && !real(G) && (st(G).c || 0) < 2 && !(st(G).f && st(G).f.y === G.year);
const seu = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
// "Cuidar das mesas" é a festa que a cena já oferecia (mesmo preço, mesmo efeito) com a lista na sua mão
const porta = (id, n, k, quemE, nome) => { const e = EV(id); if (!e || !Array.isArray(e.choices) || !e.choices[n] || e._tk) return; e._tk = 1; const c0 = e.choices[n]; e.choices.push({ t: (G, c) => { const m = /\(([^()]*\d[^()]*)\)\s*$/.exec(seu(c0.t, G, c) || ''); return `${nome || 'Dar a festa e cuidar das mesas'}${m ? ` (${m[1]})` : ''}`; }, cond: (G, c) => CAB(G) && (!c0.cond || c0.cond(G, c)), fx: (G, c) => { const r = c0.fx(G, c), o = typeof r === 'string' ? { t: r } : Object.assign({}, r); st(G).c = (st(G).c || 0) + 1; const q = quemE ? quemE(G, c) : {}; o.t = (o.t || '') + TK.depois(G, k, q, 1); return o; } }); };
const doK = p => ({ p: p.id, K: p.first });
const liga = () => {
  porta('a_bodas', 0, 'bod'); porta('rl_bodas_prata', 0, 'bod'); porta('rl_bodas_ouro', 0, 'bod', null, 'Fazer um discurso e cuidar das mesas');
  porta('kd_formatura', 0, 'for', (G, c) => doK(c.k)); porta('md_teen_formatura', 0, 'for', (G, c) => doK(c.k)); porta('a_filho_formatura', 0, 'for', (G, c) => doK(c.k));
  porta('kd_casamento', 0, 'fil', (G, c) => Object.assign(doK(c.k), { p2: seg(() => c.sp.id, '') })); porta('rl_filho_casamento', 0, 'fil', (G, c) => doK(c.k));
  const festaF = e => { if (!e || e._tk) return; e._tk = 1; e.choices.push({ t: 'Decidir quem senta com quem', cond: G => CAB(G) && !!G.job, fx: G => { st(G).c = (st(G).c || 0) + 1; B.stat('hap', 2); return { t: 'Este ano deixaram levar a família, e a firma inteira olhou para você quando perguntaram quem fazia a lista.' + TK.depois(G, 'fir'), c: 'good' }; } }); };
  festaF(EV('hol_natal_firma')); festaF(EV('wk_festa_fim_ano'));
  const rc = EV('rl_reconciliacao'); if (rc && !rc._tk) { rc._tk = 1; rc.choices.push({ t: () => `Marcar um jantar com todo mundo (${B.fmt(B.price(1800))})`, cond: G => CAB(G) && B.canPay(B.price(1800)), fx: (G, c) => { B.pay(B.price(1800)); st(G).c = (st(G).c || 0) + 1; st(G).j = G.year; B.bond(c.p, 10); return { t: `Você não ligou para ${c.p.first}. Convidou ${B.gp(c.p, 'ele', 'ela')} e mais uma dúzia, que assim ninguém repara.` + TK.depois(G, 'alm'), c: 'good' }; } }); }
  // o seu casamento: quem quis festa cuida das mesas
  const PE = B.sys.people; if (PE && PE.wedding && !PE.wedding._tk) { const w0 = PE.wedding, w = async function (p) { const r = await w0.apply(this, arguments); try { const G = B.G; if (r && r.t && p && p.rel === 'conjuge' && G && !/Simples e lindo/.test(r.t) && TK.pode(G) && !real(G) && LIGA()) { st(G).c = (st(G).c || 0) + 1; if (st(G).c < 3) r.t += TK.depois(G, 'cas', {}, 1); else TK.marca(G, 'cas'); } } catch (e) { console.error('tk casamento', e); } return r; }; for (const k of Object.keys(w0)) w[k] = w0[k]; w._tk = 1; PE.wedding = w; }
  // a festa redonda dos 30 em diante deixa as mesas marcadas no menu
  const FE = B.sys.festas; if (FE && FE.st) B.sys.mesa.redonda = G => { const h = seg(() => FE.st(G).h, []), e = h[h.length - 1]; return e && e.y === G.year && e.k === 'niver' && /^(laje|tema|familia)$/.test(e.t) && e.a >= 30 ? e.a : 0; };
};
if (B.quando) B.quando(liga); else liga();

// ---------- menu ----------
const preco = () => B.price(1800), quinze = G => B.kids().find(k => k.age === 15 && perto(G, k));
// a festa que existe este ano e ainda não teve as mesas arrumadas
const aberta = TK.aberta = G => { const f = G.tk && G.tk.f; if (f && f.y === G.year && !f.ok) return { f }; const s = st(G), feito = k => s.h.some(x => x[0] === G.year && x[1] === k); const a = TK.redonda && TK.redonda(G); if (a && !feito('niv')) return { k: 'niv', o: { i: a }, v: 0 }; const q = !real(G) && quinze(G); if (q && !feito('qui') && B.canPay(B.price(6000))) return { k: 'qui', o: doK(q), v: B.price(6000) }; return null; };
const titulo = (G, a) => (a.f ? festa(G, a.f, 0) : festa(G, Object.assign({ k: a.k, y: G.year }, a.o), 0));
const comeca = a => () => { const G = B.G; if (!a.f) { if (a.v && !B.pay(a.v)) { UI().toast('Falta dinheiro para a festa.', '💸'); return; } TK.marca(G, a.k, a.o); if (a.k === 'alm') st(G).j = G.year; if (a.k === 'qui') { B.memory(`15 anos de ${a.o.K}`, '👑', a.o.p); B.bond(B.npc(a.o.p), 8); } } if (LIGA()) { TK.pronta(G); TK.tela(); } else UI().act(() => TK.auto(G, G.tk.f)); };
TK.vMenu = () => {
  const G = B.G, s = st(G), a = aberta(G), it = [], q = TK.arrumador(G), ja = s.j != null && G.year - s.j < 3;
  if (a) it.push({ h: 'Este ano' }, { icon: '🍽️', t: titulo(G, a), s: a.v ? `Dar a festa e arrumar as mesas · ${B.fmt(a.v)}` : a.f && a.f.m && a.f.m.some(m => m.length) ? 'A lista ficou pela metade' : a.k === 'niv' ? 'Na hora de servir, ninguém sabia onde sentar' : 'Falta decidir as mesas', hot: true, go: true, fn: comeca(a) });
  if (a && !a.v) it.push({ icon: '🙋', t: `Deixar com ${q.a}`, s: 'Vai ser do jeito de lá', fn: () => UI().act(() => { if (!a.f) TK.marca(G, a.k, a.o); return Object.assign(TK.auto(G, G.tk.f), { keep: true }); }) });
  if (!a) it.push({ icon: '🍷', t: 'Marcar um jantar com todo mundo', s: ja ? 'O último ainda está rendendo' : `Salão pequeno, garçom e toalha · ${B.fmt(preco())}`, dis: ja || !B.canPay(preco()), go: true, fn: comeca({ k: 'alm', o: {}, v: preco() }) });
  if (s.h.length) it.push({ h: 'As festas que você arrumou' }, ...s.h.slice().reverse().map(x => ({ icon: '🪑', t: `A festa ${x[4]}`, s: `${festa(G, { y: x[0], k: x[1], K: x[2], i: x[3] }, 0)} · ${x[0]}`, go: true, fn: () => UI().push(() => ({ title: `A festa ${x[4]}`, items: x[5].length ? [{ h: 'O que ficou' }].concat(x[5].map(z => ({ note: B.esc(TK.ficou(G, z)) }))) : [{ empty: 'Ficou a conta.' }] })) })));
  return { title: 'Quem senta com quem', items: it };
};
B.addMenu('acts', { id: 'tk_menu', order: 46, min: 18, grupo: 'gente', busca: 'mesa mesas convidados festa casamento lista jantar família sentar lugar reconciliação', cond: G => TK.pode(G) && !real(G), item: G => { const a = aberta(G), n = G.tk && G.tk.h ? G.tk.h.length : 0; return { icon: '🍽️', t: 'Quem senta com quem', s: a ? `${titulo(G, a)}: falta a lista das mesas` : n ? `A última foi a festa ${G.tk.h[n - 1][4]}` : 'Um jantar, uma dúzia de convidados e as suas mesas', hot: !!(a && a.f), go: true, fn: () => UI().push(TK.vMenu) }; } });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'tk', de: ['acts', 'tk_menu'], tela: /^Quem senta com quem$/, ja: G => !!(G.tk && G.tk.h && G.tk.h.length), ok: G => (!TK.pode(G) || real(G) || G.me.age < 26 ? 0 : aberta(G) ? 3 : G.me.age >= 38 && G.me.age <= 72 && B.canPay(preco() * 3) ? 1 : 0),
  t: X.DESCOBERTA.map(t => G => { const a = TK.arrumador(G); return a.p ? t.replace('%N', () => (t.includes('🍽️ %N') ? cap(a.n) : a.n)) : ''; }) });

// ---------- três cenas que só existem para quem arrumou mesas ----------
const laco = (G, t, anos, q) => { const s = G.tk; if (!s || !s.r) return null; for (const r of s.r) if (r[2] === t && r[4] == null && G.year - r[3] >= anos) { const a = quem(G, r[0]), b = quem(G, r[1]); if (a && b && a.alive !== false && b.alive !== false && a.age >= 20 && b.age >= 20 && !a.away && !b.away && (!q || q(G, a, b))) return { a, b, r }; } return null; };
const foi = (G, k) => { const s = st(G); s.e = s.e || {}; s.e[k] = G.year; }, nunca = (G, k) => !(G.tk && G.tk.e && G.tk.e[k]);
const cena = (id, t, anos, o) => B.ev(Object.assign({ id: 'tk_' + id, min: 20, max: 88, p: 0.16, cond: G => TK.pode(G) && !real(G) && nunca(G, id) && !!laco(G, t, anos, o.q), setup: G => { const c = laco(G, t, anos, o.q); if (!c) return null; foi(G, id); if (id === 'deles') casaram(G, c.a.id, c.b.id); return c; } }, o));
const T3 = (G, t, c, x) => tx(G, t, Object.assign({ A: c.a, B: c.b, f: seg(() => { const h = G.tk.h.find(h => h[0] === c.r[3]); return { y: h[0], k: h[1], K: h[2], i: h[3] }; }, { k: 'alm', y: c.r[3] }) }, x));
cena('deles', 'na', 2, { q: (G, a, b) => a.age < 75 && b.age < 75 && !jaCasou(G, a.id, b.id), icon: '💌', dx: 'Um casal que você juntou', title: 'A lista deles', text: (G, c) => T3(G, '%a e %b vão se casar. Vieram com o convite, uma garrafa e uma folha com as mesas em branco. “Foi você que começou isso %F”, disse %B. “Agora termina.”', c),
  choices: [
    { t: 'Cuidar das mesas', cls: 'primary', fx: (G, c) => { [c.a, c.b].forEach(p => p.rel !== 'x' && B.bond(p, 6)); if (c.a.rel !== 'x') c.a.married = c.a.married || true; if (c.b.rel !== 'x') c.b.married = c.b.married || true; return { t: 'Você aceitou a garrafa também.' + TK.depois(G, 'del', { p: c.a.id, p2: c.b.id, K: `${c.a.first} e ${c.b.first}` }), c: 'good' }; } },
    { t: 'Dizer que uma vez basta', fx: (G, c) => T3(G, '%A riu e disse que era justo. A lista ficou com a mãe de %B. Puseram você na mesa da mãe de %B.', c) }
  ] });
cena('lados', 'br', 3, { icon: '☎️', dx: 'Dois convidados que não se falam', title: 'Ou um, ou outro', text: (G, c) => T3(G, '%a avisou que só vem ao seu aniversário se %b não vier. Uma hora depois, ligou %B, com a mesma frase. ~Os dois|As duas~ não se falam desde %S.', c),
  choices: [
    { t: (G, c) => `Convidar só ${c.a.first}`, fx: (G, c) => { if (c.a.rel !== 'x') B.bond(c.a, 5); if (c.b.rel !== 'x') B.bond(c.b, -7); return T3(G, '%A veio e passou a noite perguntando se %B tinha ficado chatead[o|a]. Tinha.', c); } },
    { t: (G, c) => `Convidar só ${c.b.first}`, fx: (G, c) => { if (c.b.rel !== 'x') B.bond(c.b, 5); if (c.a.rel !== 'x') B.bond(c.a, -7); return T3(G, '%B veio e trouxe um presente. Era metade de um presente. A outra metade, disse, estava com %A.', c); } },
    { t: 'Dizer a cada um que o outro não vem', sub: 'arriscado', fx: (G, c) => { if (hash(vida(G) + G.year + 'la') % 5 < 3) { c.r[2] = 'pa'; c.r[3] = G.year; B.stat('hap', 5); [c.a, c.b].forEach(p => p.rel !== 'x' && B.bond(p, 5)); return { t: T3(G, 'Chegaram juntos, na mesma porta, com a mesma torta. Olharam para você. Depois ~um para o outro|uma para a outra~. %A segurou a porta.', c).replace('juntos', B.gpar2 ? (c.a.g === 'f' && c.b.g === 'f' ? 'juntas' : 'juntos') : 'juntos'), c: 'good' }; } B.stat('hap', -3); [c.a, c.b].forEach(p => p.rel !== 'x' && B.bond(p, -4)); return { t: T3(G, 'Entraram, se viram e saíram. Foi a única coisa que fizeram em sincronia. O bolo de 12 fatias ficou para quatro pessoas.', c), c: 'bad' }; } }
  ] });
cena('socio', 'so', 3, { icon: '🧾', dx: 'A firma do guardanapo', title: 'A firma do guardanapo', cond: G => TK.pode(G) && !real(G) && nunca(G, 'socio') && !!laco(G, 'so', 3) && B.canPay(B.price(4000)), text: (G, c) => T3(G, '%a e %b vieram mostrar o negócio que começaram %F. Trouxeram gráfico. Precisam de %V para crescer, e disseram que, sendo você quem juntou, nada mais certo.', c, { V: B.price(2000) }),
  choices: [
    { t: () => `Entrar com ${B.fmt(B.price(2000))}`, fx: (G, c) => { B.pay(B.price(2000)); if (hash(vida(G) + G.year + 'so') % 2) { const v = B.price(3400); B.money(v); return { t: T3(G, 'Em novembro devolveram %V, em dinheiro, dentro de uma caixa de sapato. Você não perguntou qual era o negócio. Era aluguel de cadeira para festa.', c, { V: v }), c: 'good' }; } return { t: T3(G, 'O negócio era aluguel de cadeira para festa. Choveu em todos os sábados do ano. Você recebeu a sua parte em cadeiras. São trinta.', c), c: 'bad' }; } },
    { t: 'Entrar com um conselho', fx: (G, c) => T3(G, 'Você disse para separarem a conta da firma da conta de casa. %A anotou. %B anotou que %A tinha anotado.', c) },
    { t: 'Lembrar que você só arrumou as mesas', fx: (G, c) => T3(G, '“É o que todo mundo diz”, respondeu %B, e guardou o gráfico. Levaram três docinhos para a viagem.', c) }
  ] });
Object.assign(TK, { lista, papeis, hash, vida, chama, semPar, podeAmar, comeca });
})();
