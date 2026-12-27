/* BoboLife — Costura (2 de 2): o motor dos encontros entre os pacotes da 16. CARREGAR DEPOIS de todos eles (e do carro) e ANTES de ese.js.
   Nada aqui muda dinheiro, corpo ou relação: só lê o estado dos outros, com guarda, e devolve texto. A sorte vem de um hash da vida e do ano, então "E se?" refaz igual.
   G.cst = { id do encontro: ano em que saiu }. Cada um sai uma vez por vida; os do mesmo grupo se excluem.
   CZ.em(lugar, x) gasta e devolve um encontro ou ''; CZ.fica(lugar, x) repete o mesmo até o ano virar (para tela que se redesenha). */
'use strict';
(function () {
const B = window.B, S = B && B.sys, X = S && S.costuraTxt; if (!X) return;
const CZ = S.costura = {}, seg = (f, r) => { try { const v = f(); return v == null ? r : v; } catch (e) { return r; } }, arr = v => (Array.isArray(v) ? v : []), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ (h >>> 16)) >>> 0; };
const vida = G => G.me.first + G.birthYear + (G.me.last || ''), rola = CZ.rola = (G, k) => hash(`${vida(G)}|${G.year}|${k}`) / 4294967296, um = (G, k, L) => L[Math.floor(rola(G, k) * L.length)];
const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], LIMPO = /[%{}<>|[\]~]/;

// ==== O QUE JÁ SAIU
const POR = {}, LU = {}, GR = {}; for (const e of X.E) { POR[e[0]] = e; (LU[e[1]] = LU[e[1]] || []).push(e); if (e[4]) (GR[e[4]] = GR[e[4]] || []).push(e[0]); }
// costura17.js entra por aqui: leitores novos (R), intervalos novos (F) e encontros (L)
CZ.mais = (L, R, F) => { Object.assign(LE, R || {}); Object.assign(FOLGA, F || {}); for (const e of L) { if (POR[e[0]]) continue; X.E.push(e); POR[e[0]] = e; (LU[e[1]] = LU[e[1]] || []).push(e); if (e[4]) (GR[e[4]] = GR[e[4]] || []).push(e[0]); } };
const st = CZ.st = G => G.cst || (G.cst = {}), marca = CZ.marca = (G, id) => { const s = st(G); if (s[id] == null) s[id] = G.year; }, quando = (G, id) => { const s = G.cst || {}, L = GR[id] || [id]; for (const i of L) if (s[i] != null) return s[i]; return null; };
// cada vida só tem parte dos encontros possíveis (65% dos do diário, 40% dos das telas), sempre os mesmos: assim a vida seguinte encontra outros
const falta = CZ.falta = (G, e) => !e[4] && hash(vida(G) + '#' + e[0]) % 100 >= (e[1] === 'diario' ? 65 : 40);
const usado = (G, e) => falta(G, e) || quando(G, e[4] || e[0]) != null || (e[1] === 'umdia' && !!(G.ud && G.ud.u && G.ud.u[e[0]])), fila = o => (/^(diario|caderno)$/.test(o) ? 'd' : o === 'prova' || o === 'umdia' ? o : 't');
// há quantos anos saiu o último: do mesmo tipo (diário, tela, prova, um dia) ou, sem tipo, de qualquer um
const faz = (G, tipo) => { let m = -99; const s = G.cst || {}; for (const k in s) if (s[k] > m && POR[k] && (!tipo || fila(POR[k][1]) === tipo)) m = s[k]; return G.year - m; };

// ==== O QUE HÁ PARA ENCONTRAR: cada parte é lida só quando alguém pergunta
const pess = p => p && { id: p.id, n: B.first(p), g: p.g, a: p.age, p }, signo = p => seg(() => B.SIGNOS[S.signo.de(p)][0], '');
// B.moraCom só vale para mãe e pai; o resto da casa segue a mesma conta do umdia.js
const mora = (G, p) => { const r = p.rel, H = S.home; return r === 'conjuge' ? !(p.cdOnde && p.cdOnde !== G.city) : r === 'mae' || r === 'pai' ? !!seg(() => B.moraCom(p), false) : r === 'filho' ? p.age < 18 || seg(() => H.comFilho(G) === p, false) : r === 'irmao' ? seg(() => H.where(G), '') === 'pais' && p.age < 22 && G.me.age < 22 : false; };
const perto = p => p.alive !== false && !p.away && seg(() => B.perto(p), true);
const LE = {
  mud: (G, c) => !!(c.pl && G.fj.mv === G.year),
  pl: G => { const s = G.fj, T = S.plantaTxt; if (!s || !s.e || s.md || !T || !T.ESP[s.e]) return null; if (s.lu === 'p') return null; const e = T.ESP[s.e], ap = s.n && !LIMPO.test(s.n) ? cap(s.n) : ''; return { n: ap || `${e.a} ${e.n}`, s: ap || e.n, ap, y: s.y, an: G.year - s.y, mv: s.mv || 0 }; },
  ca: G => { const L = G.bj && arr(G.bj.d).filter(d => d && d[0] != null), J = S.baralho; if (!L || !L.length || !J) return null; const Z = L.filter(z => z[2] >= G.birthYear + 5), W = Z.length ? Z : L, d = W[hash(vida(G) + 'ca') % W.length], foi = L.map(z => z[0]), O = []; for (let i = 0; O.length < 4 && i < 40; i++) { const k = hash(vida(G) + 'o' + i) % 40; if (!foi.includes(k) && !O.includes(k)) O.push(k); } const n = seg(() => J.artigo(d[0]), ''); return n && { n, y: d[2] || G.year, nova: Z.length > 0, fs: O.map(k => cap(seg(() => J.artigo(k), ''))).filter(Boolean) }; },
  bjf: G => !!(G.bj && (arr(G.bj.d).length || Object.values(G.bj.p || {}).some(r => (r.v || 0) + (r.d || 0) > 2))),
  bj: G => { const R = G.bj && G.bj.p; if (!R || !S.baralho) return null; let m = null, n = 1; for (const id in R) { const r = R[id], k = (r.v || 0) + (r.d || 0); if (k <= n) continue; const p = B.npc(id) || G.npcs.find(q => String(q.id) === id); if (!p || !p.first || !perto(p)) continue; n = k; m = Object.assign(pess(p), { v: r.v || 0, d: r.d || 0, sg: signo(p), adulto: p.age > 17 }); } return m; },
  tic: G => { const L = tics(G); return L.length ? L[hash(vida(G) + 'tic') % L.length] : ''; },
  tics: (G, c) => { const L = tics(G), i = L.indexOf(c.tic); return [5, 9, 13, 2].map(k => cap(L[(i + k) % L.length])); },
  af: G => { const s = G.af, T = S.afilhadoTxt; if (!s || s.ok !== 1 || !T) return null; const p = B.npc(s.id); if (!p || p.alive === false) return null; let fr = null; for (const e of arr(s.h)) { const t = typeof e[4] === 'string' ? e[4] : seg(() => T.C[e[1]].f[e[3]][0], ''), q = String(t || '').replace(/^[“"']+|[”"']+$/g, '').trim(); if (q.length > 4 && q.length < 90 && !LIMPO.test(q) && (!fr || typeof e[4] === 'string')) fr = [e[0], q]; } return Object.assign(pess(p), { b: G.year - p.age, fr, muda: !!(G.fj && arr(G.fj.mu).some(m => m.i === p.id)), longe: p.age >= 16 && G.year - (s.u || s.y || G.year) >= 9 }); },
  pr: G => { const L = G.mr && arr(G.mr.l).filter(p => p && !p.au), T = S.rotuloTxt; if (!L || !L.length || !T) return null; const p = L.filter(p => p.st === 'p').pop() || L[L.length - 1], D = ({ f: T.F, c: T.C, k: T.K }[p.k] || {})[p.i]; if (!D || !p.n || LIMPO.test(p.n)) return null; return { n: p.n, w: D[1].replace(/ (com a sua voz|da sua vida)$/, ''), ar: D[2], u: D[3], ua: D[5], y: p.y, an: G.year - p.y, ag: p.y - G.birthYear, i: p.i, k: p.k, st: p.st, come: COME.has(p.i) }; },
  car: G => { const A = arr(G.assets).filter(a => a && a.kind === 'carro' && !a.junk), a = A[A.length - 1]; if (!a || G.me.age > 84 || /^(asilo|sem)$/.test(seg(() => S.comodo.lugar(G).t, ''))) return null; const K = S.carro, f = K && K.fichas && seg(() => K.fichas(G).find(z => z.a === a || z.u === a.uid), null), r = { n: 'o carro', nm: '', df: '', ag: a.bought || 18, moto: /moto|bici|patin/i.test(a.name || '') || !!(f && f.k === 'moto'), uid: a.uid || a.name }; if (f) { r.nm = f.n ? cap(f.n) : ''; r.df = f.D ? f.D[1] : ''; r.dfs = Object.values(K.X.DEF).map(d => d[1]).filter(t => t !== r.df).slice(0, 4); } return r; },
  moto: (G, c) => !!(c.car && c.car.moto),
  carsg: (G, c) => { if (!c.car) return ''; const h = hash(vida(G) + c.car.uid); return seg(() => B.zodiac(1 + h % 28, 1 + (h >>> 6) % 12)[0], ''); },
  sg: G => seg(() => B.SIGNOS[S.signo.meu(G)][0], ''),
  sgs: (G, c) => { const L = B.SIGNOS.map(s => s[0]).filter(s => s !== c.sg), i = hash(vida(G)) % L.length; return [0, 3, 5, 8].map(k => L[(i + k) % L.length]); },
  sgx: G => !!(G.hz && G.hz.x && G.hz.x.r === 1),
  fe: G => { const s = G.bc; if (!s || !s.n || !S.feira) return null; return { n: s.n, ano: Object.values(s.v || {}).some(v => v && v[2] === G.year), d: arr(s.o).filter(o => o.w === 'd' && o.to).map(o => ({ to: o.to, y: o.y, o: seg(() => S.feira.def(o).f.o, '') })).filter(z => z.o && !LIMPO.test(z.o)) }; },
  td: G => { const s = G.td, X1 = S.treinador && S.treinador.X, v = s && X1 && S.treinador.v(G); if (!v) return null; const F = arr(s.cd).map(d => [d[0], typeof d[1] === 'string' ? d[1] : seg(() => X1.FALA[d[1]][1], '')]).filter(f => f[1].length > 5 && !LIMPO.test(f[1])), fr = F.length ? F[hash(vida(G) + 'fr') % F.length] : null; return { at: !!v.cid, t: v.t == null ? -1 : v.t, f: s.f === 'f', au: s.au && s.au.n ? s.au.n : '', fr, fs: fr ? X1.FALA.map(f => f[1]).filter(t => t !== fr[1] && t.length > 5 && !LIMPO.test(t)).filter((t, i) => (i + hash(vida(G))) % 7 === 0).slice(0, 4).map(t => `“${t}”`) : [] }; },
  ud: G => { const L = G.ud && arr(G.ud.d).filter(d => d && d.f && d.y < G.year && !LIMPO.test(d.f)); if (!L || !L.length) return null; const v = d => { const w = new Date(Date.UTC(d.y, (d.m || 1) - 1, d.dd || 1)).getUTCDay(); return { y: d.y, a: d.a, f: d.f, dia: SEM[w], fd: w === 0 || w === 6 }; }, com = {}; for (const d of L) for (const k in d.P || {}) if (d.P[k] && d.P[k][0]) com[d.P[k][0]] = Object.assign(v(d), { r: k }); return { v: v(L[hash(vida(G) + G.year) % L.length]), com }; },
  qz: G => { const L = arr(G.qz && G.qz.h); if (!L.length) return null; const m = {}; for (const h of L) if (h && h[1] && h[0] < G.year) m[h[1]] = [h[0], h[6]]; return m; },
  am: G => { const L = G.npcs.filter(p => p && /^(melhor)?amigo$/.test(p.rel) && p.first && perto(p) && (p.bond == null || p.bond >= 40)).sort((a, b) => (b.rel === 'melhoramigo') - (a.rel === 'melhoramigo') || (b.bond || 0) - (a.bond || 0) || (a.id < b.id ? -1 : 1)); return L.length ? Object.assign(pess(L[0]), { sg: signo(L[0]), t: G.me.age - (L[0].met || 0) }) : null; },
  vz: G => { const n = G.hm && G.hm.nb; return n && n.first ? { id: n.id || 0, n: (n.age >= 55 && (!n.c || n.c === 'BR') ? (n.g === 'f' ? 'Dona ' : 'Seu ') : '') + n.first, g: n.g, a: n.age || 50 } : null; },
  fi: G => pess(G.npcs.filter(p => p && p.rel === 'filho' && p.alive && !p.away && p.age > 3 && p.age < 18)[0]) || null,
  casa: (G, c) => { const q = r => G.npcs.find(p => p && p.rel === r && p.alive && !p.away && p.age > 4 && mora(G, p)), s = q('conjuge'), m = s || q('mae') || q('pai') || (c.fi && c.fi.p); return m ? Object.assign(pess(m), { nm: m.rel === 'mae' ? 'a sua mãe' : m.rel === 'pai' ? 'o seu pai' : B.first(m) }) : null; }
};
const COME = new Set(['molho', 'lamen', 'cafe', 'agua', 'ovo', 'pao', 'biscoito', 'abobora', 'pimenta', 'farofa', 'polvilho', 'berinjela', 'bolo']);
const tics = G => seg(() => S.baralho.X.GESTO.map(g => g[0]).filter(t => !/\bsua carta|seu nome|óculos|chover/.test(t)), []);
const olha = CZ.olha = G => { const c = { G, a: G.me.age, y: G.year, f: G.me.g === 'f', usou: id => quando(G, id) }, m = {}; for (const k in LE) Object.defineProperty(c, k, { get: () => (k in m ? m[k] : (m[k] = seg(() => LE[k](G, c), null))) }); return c; };

// ==== ESCOLHER: o intervalo entre dois encontros e a chance, por lugar
const FOLGA = { diario: [8, 0.9], truco_abre: [8, 0.25], truco_fim: [8, 0.2], treino: [8, 0.25], planta: [8, 0.2], signo: [8, 0.3], viagem: [6, 0.4], f_ceu: [8, 0.2], feira: [7, 0.3] };
const RARO = { mud: 'diario', carta: 'f_', rosto: 'f_' }; // acontecimento de um ano só, ou a coisa certa na mesa certa: passa na frente
const livres = (G, onde, x) => { const c = olha(G), L = []; for (const e of LU[onde] || []) { if (!e[3] || usado(G, e)) continue; let t; try { t = e[3](c, x || {}); } catch (er) { console.error('cst ' + e[0], er); } if (t) L.push([e, t]); } return L; };
const pode = G => !!(G && G.me && !G.dead && G.me.age >= 5);
CZ.em = (onde, x, G = B.G) => {
  if (!pode(G)) return ''; const [g, ch] = FOLGA[onde] || FOLGA.feira, L = livres(G, onde, x); if (!L.length) return '';
  const R = L.filter(l => l[0][4] && onde.indexOf(RARO[l[0][4]]) === 0), n = faz(G, fila(onde)); if (n < (R.length ? 1 : g) || faz(G) < 1 || rola(G, onde + ((x && x.P && x.P.id) || '')) >= (R.length ? 0.6 : ch)) return '';
  const [e, t] = um(G, onde + 'q', R.length ? R : L); marca(G, e[0]); return t;
};
CZ.fica = (onde, x, G = B.G) => {
  if (!pode(G)) return ''; const s = G.cst || {}; for (const e of LU[onde] || []) if (s[e[0]] === G.year) return seg(() => e[3](olha(G), x || {}), ''); return CZ.em(onde, x, G);
};
const livre = CZ.livre = (G, t) => { const E = S.exterior; return E && E.livre && E.fora && E.fora(G) ? E.livre(t) : t; };

// ==== O ANO: uma linha no diário ou uma folha no caderno do afilhado
const LUTO = /^(mae|pai|irmao|conjuge|filho|neto|melhoramigo|avo|noivo|pet)$/, preso = CZ.preso = G => !!(G.prison || G.royal || seg(() => B.away(), false));
const ano = CZ._ano = G => {
  if (!pode(G) || preso(G) || G.npcs.some(p => p && p.alive === false && p.deathYear === G.year && LUTO.test(p.rel))) return;
  const s = G.af, c = olha(G);
  if (s && s.ok === 1 && c.af && !c.af.longe && c.af.a >= 6 && faz(G, 'd') >= 8 && rola(G, 'caderno') < 0.2) {
    const tem = { baralho: c.bj, planta: c.pl, feira: c.fe, rotulo: c.pr && c.pr.k !== 'k' && c.pr.st === 'p', carro: c.car && !c.moto && c.a >= 18, treinador: c.td && c.td.at, signo: c.sg }, ja = arr(s.h).filter(e => e[1] === 'F');
    const L = Object.keys(X.AF).filter(k => !usado(G, POR[k]) && (X.AF[k][3] ? seg(() => X.AF[k][3](c), false) : X.AF[k][0].split(',').every(p => tem[p]))); if (L.length && ja.length < 7 && ja.filter(e => X.AF[e[2]]).length < 2) { const k = um(G, 'cad', L); s.h.push([G.year, 'F', k, c.af.a < 13 ? 0 : 1]); marca(G, k); return; }
  }
  const t = CZ.em('diario', null, G); if (!t) return; const id = Object.keys(G.cst).find(k => G.cst[k] === G.year && POR[k][1] === 'diario'); if (POR[id][4] === 'mud') { B.log(livre(G, t)); return; } delete G.cst[id]; // só conta como gasto se couber no ano; se não couber, tenta de novo no outro
  B.cor({ k: 'cst_' + id, p: 4, fn: () => { marca(G, id); B.log(livre(G, t)); } });
};
B.on('afterYear', ano, 66);

// ==== O BARALHO
{ const J = S.baralho; if (J && J.fala && J.termina) {
  const xis = (G, p, lu, w) => ({ P: pess(p), w, casa: /^(varanda|cozinha|sala)$/.test(seg(() => J.LU(lu).k, '')), mora: mora(G, p) }), ok = (G, p) => !!(p && p.first && p.rel !== 'cela' && !preso(G) && !(G.cu && G.cu.p && G.cu.p[p.id]));
  const f0 = J.fala; J.fala = function (p, k) { const G = B.G; if ((k === 'abre' || k === 'rabre') && ok(G, p)) { const t = CZ.em('truco_abre', xis(G, p, J.lugar(G, p))); if (t) return t; } return f0.apply(this, arguments); };
  const t0 = J.termina; J.termina = function (G, p, j, w) { const o = t0.apply(this, arguments); if (o && ok(G, p)) { const t = CZ.em('truco_fim', xis(G, p, j.lu, w), G); if (t) o.ap = o.ap ? o.ap + ' ' + t : t; } return o; };
} }

// ==== A FEIRA
{ const F = S.feira; if (F && F.abre && F.mesa) {
  const a0 = F.abre; F.abre = function () { const V = a0.apply(this, arguments); if (V && !V.kid && !V.G.royal) { const t = CZ.em('f_ceu', null, V.G); if (t) V.ceu += ' ' + t; } return V; };
  const m0 = F.mesa; F.mesa = function (V, i) { const novo = V.b[i] && !V.b[i].N, N = m0.apply(this, arguments); if (novo && N && N.fase === 'mesa' && !N.su && !V.G.royal && !N.F.novo && !N.F.cres) { const t = CZ.em('f_' + N.F.id, null, V.G); if (t) { N.fala = t[0]; if (t[1]) N.cap = t[1]; } } return N; };
} }

// ==== O TREINO: treinador.js pergunta por CZ.em('treino') e por CZ.frase
CZ.frase = (G, o) => { const e = POR.s_frase; if (!pode(G) || usado(G, e) || rola(G, 'vest') >= 0.4) return null; return seg(() => e[3](olha(G)), null) || null; };
CZ.anota = G => { const t = olha(G).td; return t && t.au ? CZ.em('treino', null, G) : ''; };

// ==== A PLANTA (a frase fica até a pessoa mexer no vaso) E O SIGNO (a nota fica até o ano virar)
{ const P = S.planta; if (P && P.view && P.T) { const v0 = P.view; P.view = function () { const G = B.G, T = P.T; if (G && P.viva && P.viva(G) && !T.modo && !T.msg && !preso(G) && G.fj.lu !== 'p') { const t = CZ.em('planta'); if (t) T.msg = t; } return v0.apply(this, arguments); }; } }
{ const Z = S.signo; if (Z && Z.view) { const v0 = Z.view; Z.view = function () { const r = v0.apply(this, arguments); if (r && Array.isArray(r.items)) { const t = CZ.fica('signo'); if (t) r.items.push({ note: B.esc(livre(B.G, t)) }); } return r; }; } }

// ==== A ESTRADA
{ const K = S.carro; if (K && K.segue) { const s0 = K.segue; K.segue = function (G) { const r = s0.apply(this, arguments); if (r && r.t) { const t = CZ.em('viagem', null, G); if (t) r.t += ' ' + t; } return r; }; } }

// ==== O CADERNO
{ const A = S.afilhadoTxt; if (A && A.F) for (const k in X.AF) A.F[k] = X.AF[k].slice(1, 3); }

// ==== A PROVA: uma pergunta nova por ano, no máximo; a que cair fica gasta quando o ano virar
{ const Q = S.prova; if (Q && Q.fatos && Q.sorteia) {
  const minha = G => { if (!pode(G) && !G.dead || rola(G, 'prova') >= 0.5) return null; const s = G.cst || {}, c = olha(G), L = []; for (const e of LU.prova) { const y = s[e[0]]; if (y != null && y !== G.year || falta(G, e)) continue; let q; try { q = e[3](c, G.me.first); } catch (er) { console.error('cst ' + e[0], er); } if (q && q.c && q.f && q.f.filter(t => t && t !== q.c).length > 2) { if (y === G.year) return [e, q]; L.push([e, q]); } } return L.length && faz(G, 'prova') >= 11 ? um(G, 'provaq', L) : null; };
  const f0 = Q.fatos; Q.fatos = function (G) { const L = f0.apply(this, arguments), m = L && L.length ? seg(() => minha(G), null) : null; if (!m) return L; const [e, q] = m; return L.concat([{ k: e[0], g: q.g, t: q.t, c: { t: q.c, d: 'o que valia', k: '' }, e: [], f: q.f.filter(t => t && t !== q.c), no: [], q: [], a: Math.max(0, q.a || 0) }]); };
  const s0 = Q.sorteia; Q.sorteia = function (G, r, n, o) { const T = s0.apply(this, arguments), m = T && T.length > 3 && Q.fatos(G).find(f => POR[f.k] && POR[f.k][1] === 'prova'); // a nossa entra no lugar da última em metade das vezes, se nenhuma outra entrega a resposta
    if (m && !T.includes(m) && rola(G, 'provae') < 0.5 && !(o && o.fora && o.fora(m)) && !T.some(x => x.t.includes(m.c.t) || x.g === m.g && m.g !== 'solto' || m.t.includes(x.c.t))) T[T.length - 1] = m;
    for (const f of T || []) if (f && POR[f.k] && POR[f.k][1] === 'prova' && !G.dead) marca(G, f.k); return T; };
} }

// ==== VIVER UM DIA: os momentos entram no baú do pacote. O nome da planta e o do produto ficam guardados no dia
{ const U = S.umdia; if (U && U.M && U.POR) {
  const hoje = new WeakMap(), qual = c => { const G = c.G; if (!hoje.has(c.dia)) { const o = olha(G); let id = ''; if (!preso(G) && pode(G) && faz(G, 'umdia') >= 11 && rola(G, 'umdia') < 0.5) { const L = X.UD.filter(u => !usado(G, POR[u[0]]) && !(u[5].a && (c.a < u[5].a[0] || c.a > u[5].a[1])) && seg(() => u[6](o), null)); if (L.length) id = um(G, 'udq', L)[0]; } hoje.set(c.dia, id); } return hoje.get(c.dia); };
  const poe = (s, z) => s.replace(/\$\(([^|()]*)\|([^|()]*)\)/g, (m, a, b) => (z.t === 'a' ? b : a)).replace(/\$([vVw])/g, (m, k) => (k === 'V' ? cap(z.v || '') : z[k] || ''));
  const poeUD = CZ.ud = ([id, , sl, lu, q, k, f, t, o]) => {
    const foto = c => { const d = c.dia; if (!d.cz) d.cz = {}; return d.cz[id] || (d.cz[id] = seg(() => f(olha(c.G)), null) || {}); }, v = s => (/\$/.test(s) ? c => poe(s, foto(c)) : s), abre = c => { if (c.dia.y === c.G.year) marca(c.G, id); return poe(t, foto(c)); };
    const m = { id, sl, lu, q, c: Object.assign({ tp: 'semana domingo chuva vespera semluz' }, k.a ? { a: k.a } : {}, { s: c => qual(c) === id && !usado(c.G, POR[id]) }), t: abre, o: o.map(z => z.map(v)) }; U.M.push(m); U.POR[id] = m;
  }; X.UD.forEach(poeUD);
} }

// ==== DO OUTRO LADO: a cada voz, no máximo um fato destes, e nunca o mesmo assunto em duas
{ const L = S.outrolado; if (L && L.fatos) {
  const fato = (G, P, k, c) => {
    const lo = Math.max(P.m, P.d + 4, 5), hi = P.e, dentro = (a, m = 0) => { a = Math.max(a, lo, m); return a <= hi ? a : null; }, id = y => y - G.birthYear, dos = L => L.map(id).filter(a => a >= lo && a <= hi)[0];
    if (CZ.fato && CZ.fato[k]) return seg(() => CZ.fato[k](G, P, c, dentro, id), null);
    if (k === 'truco') { const R = G.bj && Object.values(G.bj.p || {}); if (!R || !R.length) return null; const y = Math.min(...R.map(r => r.y0 != null ? r.y0 : r.y1 != null ? r.y1 : 9999)); return y < 9999 ? [dentro(id(y), 10)] : null; }
    if (k === 'planta') { const s = G.fj; if (!s || !s.e || (s.md && id(s.md.y) < lo)) return null; const a = dentro(id(s.y) + 1, P.r === 'mae' ? 16 : 5); return a != null && !(s.md && a > id(s.md.y)) ? [a] : null; }
    if (k === 'carro') { const A = arr(G.assets).filter(a => a && a.kind === 'carro' && !/moto|bici|patin/i.test(a.name || '')); return A.length ? [dentro(A[0].bought || 18, 18)] : null; }
    if (k === 'rotulo') { const p = c.pr; if (!p || p.k === 'k' || (P.r === 'filho' && !p.come)) return null; const a = dentro(p.ag + 1, P.r === 'filho' ? P.d + 6 : 0); return a != null && a - p.ag < (p.st === 'p' ? 40 : 15) ? [a] : null; }
    if (k === 'treino') { const y = arr(G.td && G.td.cd).map(d => d[0]); const a = y.length ? dos(y) : null; return a != null ? [a] : null; }
    if (k === 'carta') { const d = quando(G, 'carta') == null && c.ca, a = d ? dentro(id(d.y)) : null; return a != null ? [a, d.n] : null; }
    if (k === 'mudcar') { const s = G.cst || {}, y = s.mud2 || s.mud3; return y && id(y) >= lo && id(y) <= hi && c.casa !== 0 ? [id(y)] : null; }
    if (k === 'cacoete') { const y = (G.cst || {}).cacoete; return y && c.af && id(y) >= lo && id(y) <= hi ? [id(y), c.af.g === 'f' ? 'A sua afilhada' : 'O seu afilhado'] : null; }
    if (k === 'umdia') { const d = arr(G.ud && G.ud.d).find(d => d && d.f && !LIMPO.test(d.f) && d.P && d.P.par && d.P.par[1] === P.n && d.a >= lo && d.a <= hi); return d ? [d.a, d.f] : null; }
    return null;
  };
  const f0 = L.fatos; L.fatos = function (G, solto) {
    const K = f0.apply(this, arguments); if (!K || solto || !G || !Array.isArray(K.P)) return K;
    try { const c = olha(G), ja = new Set(); K.P.forEach((P, i) => { if (rola(G, 'ol' + i) >= 0.6) return; const Z = X.OL.filter(o => o[0] === P.r && !ja.has(o[1])).map(o => [o[1], fato(G, P, o[1], c)]).filter(z => z[1] && z[1][0] != null); if (!Z.length) return; const z = um(G, 'olq' + i, Z); ja.add(z[0]); P.f[z[0]] = z[1]; }); } catch (e) { console.error('cst ol', e); }
    return K;
  };
} }
})();
