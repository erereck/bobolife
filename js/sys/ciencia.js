/* BoboLife — Ciência e invenções, parte 3: o laboratório, o mercado, o mundo e o Prêmio Bobel (prefixo ce_, estado G.ce) */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys || !B.sys.cienciaTxt || !B.sys.cienciaFolha) return;
const X = B.sys.cienciaTxt, FO = B.sys.cienciaFolha, CE = B.sys.ciencia = {};
const UI = () => (B.uiDe ? B.uiDe('ce') : B.ui), esc = B.esc, P = v => B.price(v);
const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1), baixo = s => String(s).charAt(0).toLowerCase() + String(s).slice(1);
const fp = (k, L) => { const v = B.freshPick('ce_' + k, L.map((x, i) => i)); return L[v]; };
const T = (v, c) => (typeof v === 'function' ? v(c) : v);
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');

// ======================================================================
// ESTADO: G.ce
// k: contador · p: projeto na bancada · l: invenções prontas · g: gente do laboratório · r2: conversas com o Revisor 2
// id: vezes que a ideia veio no almoço · hp: projeto que ficou de outra geração · bb: [ano, id da invenção] do Bobel
// ======================================================================
const tem = G => !!(G && G.ce && Array.isArray(G.ce.l));
const st = G => (tem(G) ? G.ce : (G.ce = { v: 1, k: 0, p: null, l: [], g: {} }));
const minhas = G => (tem(G) ? G.ce.l.filter(I => !I.au) : []);
const fora = G => !!(G.prison || (G.space && G.space.away));
const H = () => B.sys.home;
const onde = G => { try { return H().where(G); } catch (e) { return 'casa'; } };
const predio = G => { try { return !!H().predio(G); } catch (e) { return false; } };
const perto = (G, p) => { try { return H().perto(G, p); } catch (e) { return true; } };

// ---------- lugares ----------
const cat = G => { const d = G.job && B.jobDef(G.job.id); return d ? d.cat : null; };
const cientista = G => cat(G) === 'Ciência' || !!(G.job && G.job.id === 'professor_universitario');
const podeUni = G => ['facul', 'pos'].includes(G.edu && G.edu.stage) || cientista(G) || B.eduLevel() >= 4;
const podeEmp = G => !!G.job && ['Ciência', 'Tecnologia', 'Engenharia'].includes(cat(G));
const podeSerio = G => G.me.age >= 21 && (cientista(G) || B.eduLevel() >= 4 || (G.edu && G.edu.stage === 'pos'));
const canto = G => { const w = onde(G); return w === 'palacio' ? 'na ala sul do palácio' : w === 'sem' ? 'num canto emprestado' : predio(G) ? 'na área de serviço' : 'na garagem'; };
const LUG = {
  qua: { ic: '🛏️', no: () => 'na mesa do quarto', s: () => 'De graça, entre o dever de casa e o jantar' },
  gar: { ic: '🧰', no: canto, s: () => 'Tudo seu, inclusive as contas' },
  uni: { ic: '🎓', no: () => 'no laboratório da universidade', s: () => 'Sem custo e mais rápido. Metade do que render é dela' },
  emp: { ic: '🏢', no: () => 'no laboratório da empresa', s: () => 'Sem custo, e o chefe repara. A patente fica com ela' }
};
const no = (G, p) => LUG[p.l].no(G);
const lugares = G => (G.me.age < 18 ? ['qua'] : ['gar'].concat(podeUni(G) ? ['uni'] : [], podeEmp(G) ? ['emp'] : []));

// ---------- nomes ----------
const hip = (a, b) => X.SERIO[a].h.find(h => h[0] === b);
const base = I => (I.t === 's' ? { n: hip(I.a, I.b)[3], s: hip(I.a, I.b)[4] } : X.PAR[I.a + '.' + I.b]);
const art = I => (I.nm ? I.na || 'o' : base(I).n[0]);
const nome = I => I.nm || base(I).n.slice(2) + (I.c && X.MANIA[I.c] ? X.MANIA[I.c].sx.replace('{N}', I.gn || 'Osvaldo') : '');
const nomeA = I => art(I) + ' ' + nome(I);
CE.nome = nome; CE.nomeA = nomeA;
const tema = I => (I.t === 's' ? X.SERIO : X.PROB)[I.a];
const servN = I => (I.t === 's' ? 'Pesquisa' : 'Aparelho') + ' para ' + tema(I).cl;

// contexto dos textos sobre uma invenção
const ctx = (G, I, p) => {
  const R = FO.rng(FO.cod(I.s + 'ctx')), a = art(I), n = nome(I), b = base(I), at = a === 'a' ? 'à' : 'ao';
  const cid = [23, 41, 112, 60, 87][Math.floor(R() * 5)];
  return {
    N: a + ' ' + n, Nc: cap(a) + ' ' + n, n, x: a, um: a === 'a' ? 'uma' : 'um', ela: a === 'a' ? 'ela' : 'ele', por: 'pel' + a + ' ' + n, ao: at + ' ' + n,
    d: b.d || '', e: b.e || '', ue: X.PRIN[I.b].ue, cx: 3 + Math.floor(R() * 9), pares: 4 + Math.floor(R() * 5), casa: canto(G), cid, sd: I.i || 0, pO: R() < 0.5 ? 'a' : 'o', o: B.o(),
    v: B.num(I.v || 12), cop: I.cp ? I.cp[0] : '', deG: p ? 'd' + seu(p) : '', G: p ? famN(p, 1) : '', no: canto(G)
  };
};

// ---------- gente ----------
const FAM = ['conjuge', 'noivo', 'namorado', 'filho', 'enteado', 'neto', 'irmao', 'mae', 'pai', 'avo', 'sogro', 'cunhado', 'sobrinho', 'primo', 'genro', 'melhoramigo', 'amigo'];
const gente = (G, min = 5, rs = FAM) => G.npcs.filter(p => p.alive && !p.away && p.first && rs.includes(p.rel) && p.age >= min && perto(G, p));
const ehPais = p => ['mae', 'pai'].includes(p.rel);
const seu = p => B.gp(p, 'o seu ', 'a sua ') + B.relName(p).toLowerCase() + (ehPais(p) ? '' : ' ' + p.first);
const Seu = p => cap(seu(p).slice(2));
const famN = (p, m) => (ehPais(p) ? (m ? Seu(p) : seu(p)) : p.first);
const novoNome = (G, g) => { const s = g || (B.chance(0.5) ? 'f' : 'm'); return [(B.freshName || B.firstName)(s, 'BR') + ' ' + B.lastName('BR'), s]; };
const pn = a => String(a[0]).split(' ')[0];
const po = a => (a[1] === 'f' ? 'a' : 'o');

// ======================================================================
// O PROJETO
// p: { t: 'i' invenção | 's' pesquisa séria, a, b, c, gn, nm, na, l: lugar, y, pr: 0–100, q: qualidade, s: semente, n: anos,
//      df: defeito 0 escondido · 1 apareceu · 2 consertado · 3 recurso, inc: acaso à espera, ua: acasos que já vieram,
//      co: [nome, g, id], es: [nome, g], ini: quem começou, — séria — f: 0 escolher · 1 testando · 2 publicando, hp, ok, ja }
// ======================================================================
const novo = (G, o) => {
  const s = st(G), m = X.MANIA[o.c];
  s.p = Object.assign({ t: 'i', y: G.year, pr: 0, q: 34 + Math.round((G.me.int || 50) / 7) + ((m && m.q) || 0) + Math.min(24, minhas(G).length * 3), s: B.rand(1, 99999), n: 0, df: 0, ua: [] }, o);
  if (s.p.c === 'gente' && !s.p.gn) s.p.gn = B.pick(X.NOMES);
  return s.p;
};
CE.novo = novo;
// quem já tem patente é mais cobrado: a próxima demora mais e sai melhor (a qualidade sobe em `novo`)
const cobra = G => 1 + Math.min(1.8, minhas(G).length * 0.24);
const ritmo = (G, p) => (11 + (G.me.int || 50) / 9 + (p.l === 'uni' || p.l === 'emp' ? 4 : 0) + ((X.MANIA[p.c] || {}).v || 0)) / cobra(G);
const custo = p => (p.l === 'gar' ? Math.round(1500 * ((X.MANIA[p.c] || {}).cu || 1) / 100) * 100 : 0);
const anosFalta = (G, p) => { const r = ritmo(G, p); return Math.max(1, Math.ceil(p.t === 's' ? (p.f === 2 ? (100 - p.pr) / r : (100 - (p.hp || 0)) / (r * cobra(G) * 2.1) + 40 / r) : (100 - p.pr) / r)); };
const fase = p => (p.t === 's' ? (p.f === 2 ? 3 : (p.hp || 0) >= 45 ? 2 : 1) : p.pr < 30 ? 1 : p.pr < 72 ? 2 : 3);
const soma = (p, d) => { if (p.t === 's' && p.f !== 2) p.hp = Math.max(0, Math.min(99, (p.hp || 0) + d * 1.6)); else p.pr = Math.max(0, Math.min(99, p.pr + d)); };

// ---------- acasos ----------
const temOrient = G => ['facul', 'pos'].includes(G.edu && G.edu.stage);
const cabeAc = (G, p, k) => {
  const A = X.ACASO[k]; if (!A.onde.includes(p.l) || p.ua.includes(k) || (A.inv && p.t === 's') || (A.serio && (p.t !== 's' || p.f !== 2))) return false;
  if (k === 'sumiu') return temOrient(G);
  if (k === 'colega') return !p.co && !p.ini && G.me.age >= 18;
  if (k === 'estag') return !p.es;
  if (k === 'cobaia') return gente(G, 4).length > 0;
  if (k === 'pivo') return p.pr >= 25 && p.pr < 80 && !p.nm;
  if (k === 'corte' || k === 'verba') return true;
  return true;
};
const abreAc = (G, s, p, k) => {
  const A = X.ACASO[k], inc = { k, i: B.freshPick('ce_t_' + k, A.t.map((x, i) => i)) };
  if (k === 'colega') { const L = B.npcs(['colega', 'amigo', 'melhoramigo', 'primo', 'cunhado']).filter(q => q.age >= 18 && !q.away && perto(G, q)); if (L.length && B.chance(0.75)) { const q = B.pick(L); inc.w = [B.name(q), q.g, q.id]; } else inc.w = novoNome(G); }
  if (k === 'estag') inc.w = s.g.es && B.chance(0.5) ? s.g.es.slice(0, 2) : novoNome(G);
  if (k === 'cobaia') { const L = gente(G, 4), C = L.filter(q => ['conjuge', 'filho', 'neto', 'enteado', 'noivo', 'irmao'].includes(q.rel)); inc.w = [null, null, B.pick(C.length ? C : L).id]; }
  if (k === 'pivo') { const us = minhas(G).map(I => I.a + I.b), L = X.PK.filter(a => a !== p.a && !us.includes(a + p.b)); inc.an = B.pick(L); }
  if (k === 'revisor') { s.r2n = s.r2n || B.rand(9, 17); }
  p.inc = inc; p.ua.push(k); if (p.ua.length > 7) p.ua.shift();
  return inc;
};
const cAc = (G, s, p, inc, fim) => {
  const c = Object.assign(ctx(G, p), { no: no(G, p) }), w = inc.w || [];
  if (inc.k === 'colega') Object.assign(c, { col: pn(w), colO: w[1] === 'f' ? 'a' : 'o' });
  if (inc.k === 'estag') { const a = po(w) === 'a' ? 'a estagiária' : 'o estagiário'; Object.assign(c, { oEst: pn(w), OEst: fim ? pn(w) : `${pn(w)}, ${a},` }); }
  if (inc.k === 'sumiu') { const u = G.uv || {}, o = u.orient || (u.c && u.c.ic) || s.g.or || (s.g.or = { g: B.chance(0.5) ? 'f' : 'm' }), f = o.g === 'f'; if (o.n) s.g.or = { n: o.n, g: o.g }; Object.assign(c, { oOri: f ? 'a sua orientadora' : 'o seu orientador', OOri: f ? 'Sua orientadora' : 'Seu orientador', eleO: f ? 'ela' : 'ele', EleO: f ? 'Ela' : 'Ele', deleO: f ? 'dela' : 'dele', oo: f ? 'a' : 'o' }); }
  if (inc.k === 'cobaia') { const q = B.npc(w[2]); Object.assign(c, q ? { fam: seu(q), Fam: Seu(q), famN: famN(q), FamN: famN(q, 1) } : { fam: 'alguém da família', Fam: 'Alguém da família', famN: 'a pessoa', FamN: 'A pessoa' }); }
  if (inc.k === 'pivo') { const J = Object.assign({}, p, { a: inc.an, nm: null }); Object.assign(c, { oProb: baixo(X.PROB[p.a].t), oNovo: baixo(X.PROB[inc.an].t), nNovo: nomeA(J) }); }
  if (inc.k === 'revisor') c.r2n = s.r2n || 11;
  return c;
};
const acH = (G, s, p) => T(X.ACASO[p.inc.k].h, cAc(G, s, p, p.inc, 1));
const acT = (G, s, p) => T(X.ACASO[p.inc.k].t[p.inc.i] || X.ACASO[p.inc.k].t[0], cAc(G, s, p, p.inc));
const podeOp = (G, p, op) => !(op[3].cu && (G.me.age < 18 || G.money < P(op[3].cu)));
const resolve = (G, i) => {
  const s = st(G), p = s.p, inc = p && p.inc; if (!inc) return null;
  const A = X.ACASO[inc.k], op = A.op[i], f = op[3], c = cAc(G, s, p, inc, 1), w = inc.w || [];
  const t = T(fp('r_' + inc.k + i, op[2]), c);
  p.inc = null;
  if (f.cu) B.money(-P(f.cu));
  if (f.pr) soma(p, f.pr);
  if (f.q) p.q = B.clamp(p.q + f.q);
  ['hap', 'karma', 'hea'].forEach(k => { if (f[k]) B.stat(k, f[k]); });
  if (f.pf && G.job && p.l === 'emp') G.job.perf = B.clamp((G.job.perf || 50) + f.pf);
  if (f.fama) B.fame(f.fama);
  if (f.bond && w[2]) B.bond(B.npc(w[2]), f.bond);
  if (f.co) { p.co = w.slice(); const q = w[2] && B.npc(w[2]); if (q) B.bond(q, 12); }
  if (inc.k === 'colega' && i === 1 && w[2]) B.bond(B.npc(w[2]), -4);
  if (f.inim) { s.g.in = [w[0], w[1], G.year]; const q = w[2] && B.npc(w[2]); if (q) B.bond(q, -18); }
  if (inc.k === 'estag') { s.g.es = [w[0], w[1], G.year, f.mag ? 1 : 0]; if (f.es) p.es = w.slice(0, 2); }
  if (f.piv) { p.a = inc.an; p.df = 0; p.dt = 0; }
  if (f.r2) s.r2 = (s.r2 || 0) + f.r2;
  return t;
};

// ---------- o defeito ----------
const defeito = (G, k) => {
  const p = st(G).p; if (!p || p.df !== 1) return null;
  if (k) { p.df = 3; p.pr = Math.min(99, p.pr + 7); p.q = B.clamp(p.q - 1); return { t: fp('rec', X.RECURSO), icon: '✨', keep: true, nolog: true }; }
  p.df = 2; p.pr = Math.max(0, p.pr - 9); p.q = B.clamp(p.q + 9); return { t: fp('con', X.CONSERTA), icon: '🔧', keep: true, nolog: true };
};

// ---------- trabalhar, mostrar, largar ----------
const trabalha = G => {
  const p = st(G).p; if (!p || !B.limit('ce_trab', 2)) return null;
  soma(p, B.rand(5, 8) / (p.t === 's' && p.f !== 2 ? 1 : cobra(G))); p.q = B.clamp(p.q + 1); if (B.chance(0.4)) B.stat('int', 1);
  const u = p.fr = p.fr || 0, c = Object.assign(ctx(G, p), { no: no(G, p) }); let t = null;
  if (p.t === 'i' && B.chance(0.45)) { if (!(u & 1) && X.TRAB_B[p.b]) { p.fr = u | 1; t = X.TRAB_B[p.b]; } else if (!(u & 2) && X.TRAB_C[p.c]) { p.fr = u | 2; t = X.TRAB_C[p.c]; } }
  return { t: t || T(fp(p.t === 's' ? 'ts' : 'ti', p.t === 's' ? X.TRAB_S : X.TRAB), c), icon: LUG[p.l].ic, nolog: true, keep: true };
};
const ROBO = [n => `${n} avaliou o projeto por onze segundos e perguntou se você queria a nota ou a amizade.`, n => `${n} perguntou se está sendo substituído. Você disse que não. ${n} pediu por escrito.`, n => `${n} entendeu tudo de primeira e fingiu que não, por educação.`];
const mostra = G => {
  const s = st(G), p = s.p; if (!p) return null;
  const rb = B.sys.futuro && B.sys.futuro.robo && B.sys.futuro.robo(G), L = gente(G, 4);
  if ((!L.length && !rb) || !B.limit('ce_most', 1)) return null;
  if (rb && (!L.length || B.chance(0.2))) { soma(p, 3); return { t: fp('robo', ROBO)(rb.n), icon: '🤖', nolog: true, keep: true }; }
  const vi = s.vi || [], N0 = L.filter(q => !vi.includes(q.id)), q = B.pick(N0.length ? N0 : L); s.vi = vi.concat(q.id).slice(-4);
  soma(p, 2); p.q = B.clamp(p.q + 3); B.bond(q, 3);
  const k = ehPais(q) ? 'pais' : q.age <= 12 ? 'cria' : ['conjuge', 'noivo', 'namorado'].includes(q.rel) ? 'par' : q.age >= 68 ? 'velho' : ['amigo', 'melhoramigo'].includes(q.rel) ? 'amigo' : null, r = k && B.chance(0.6) ? X.MOSTRA_R[k] : null;
  return { t: (r ? fp('mr_' + k, r) : fp('most', X.MOSTRA))(cap(famN(q, 1)), ctx(G, p)), av: q, nolog: true, keep: true };
};
const LARGA = [
  c => `Você cobriu ${c.N} com um lençol. De longe, parece um fantasma com projeto.`,
  c => `Você desmontou ${c.N} e guardou as peças num pote sem tampa.`,
  c => `Você largou ${c.N}. Por uma semana, ainda acordou às três com ideias para ${c.ela}.`,
  c => `O projeto d${c.N} foi para a caixa de "um dia". A caixa já não fecha.`
];
const larga = async G => {
  const s = st(G), p = s.p; if (!p) return null;
  if (!await UI().confirm('Largar o projeto?', `${cap(nomeA(p))} vai para uma caixa, e o que já foi feito se perde.`, 'Largar', 'Continuar', '📦')) return null;
  const t = fp('larg', LARGA)(ctx(G, p)); s.p = null; return { t, icon: '📦', keep: true };
};

// ---------- a pesquisa séria ----------
const DEU = [
  c => `Você refez o teste cinco vezes, esperando que não desse. Deu nas cinco. Nasceu ${c.N}.`,
  c => `A hipótese estava certa. O laboratório ficou em silêncio, e alguém derrubou uma régua. Nasceu ${c.N}.`,
  c => `Deu certo. Você conferiu a conta, a máquina e a data no calendário. Era verdade: ${c.N} funciona.`,
  c => `O gráfico subiu, e desta vez o eixo estava do lado certo. ${c.Nc} funciona.`,
  c => `Você ligou para casa às duas da manhã para dizer que ${c.N} funciona. Atenderam achando que era tragédia.`,
  c => `${c.Nc} funciona. Você saiu do laboratório, deu a volta no quarteirão e entrou de novo, para ver se continuava funcionando.`
];
const NAODEU = [
  t => `Resultado da pesquisa: ${baixo(t)}. Você riscou a hipótese da parede e dormiu bem, o que te espantou.`,
  t => `${t}. Levou dois anos para descobrir, e agora ninguém mais precisa perder esses dois anos.`,
  t => `A hipótese caiu: ${baixo(t)}. Você passou café e apagou metade do quadro.`,
  t => `${t}. Você publicou o fracasso, e onze pessoas agradeceram.`,
  t => `${t}. Menos um caminho. Você marcou um X no mapa e passou café para a equipe.`,
  t => `Dois anos de teste, e a natureza respondeu que não: ${baixo(t)}. Foi educada, até.`
];
const testa = (G, b) => { const p = st(G).p; if (!p || p.t !== 's') return; p.b = b; p.f = 1; p.hp = 0; };
const avaliaHip = (G, p) => {
  if (p.b === p.ok) { p.f = 2; p.pr = 60; p.hp = 100; p.rv = 1; return { p: 9, t: fp('deu', DEU)(ctx(G, p)), c: 'good' }; }
  const t = hip(p.a, p.b)[2]; p.ja = (p.ja || []).concat(p.b); p.f = 0; p.hp = 0; p.q = B.clamp(p.q + 5);
  return { p: 9, t: fp('nao', NAODEU)(t), h: rot(p) };
};

// ======================================================================
// UM ANO NA BANCADA: devolve no máximo uma linha para o diário
// ======================================================================
const rot = p => (p.t === 's' && p.f !== 2 ? X.SERIO[p.a].t : nome(p));
const anoProjeto = G => {
  const s = st(G), p = s.p; if (!p || fora(G)) return null;
  p.n = (p.n || 0) + 1;
  if (p.l === 'qua' && G.me.age >= 18) p.l = 'gar';
  if (p.l === 'emp' && !podeEmp(G)) p.l = p.t === 's' ? 'uni' : 'gar';
  if (p.l === 'uni' && !podeUni(G)) p.l = 'gar';
  let fala = null;
  if (p.inc) { const A = X.ACASO[p.inc.k], h = acH(G, s, p); fala = { p: 5, t: resolve(G, A.a), h }; }
  if (p.t === 's' && p.f === 0) { const L = X.SERIO[p.a].h.map(h => h[0]).filter(b => !(p.ja || []).includes(b)); testa(G, B.pick(L)); }
  let r = ritmo(G, p) + B.rand(-3, 3) / cobra(G); const c = P(custo(p));
  if (c) { if (G.money >= c * 1.5) { B.money(-c); p.cs = (p.cs || 0) + c; p.fa = 0; } else { r *= 0.6; p.fa = 1; } }
  if (p.l === 'emp' && G.job) G.job.perf = B.clamp((G.job.perf || 50) + 2);
  if (p.t === 's' && p.f === 1) { p.hp = (p.hp || 0) + r * cobra(G) * 2.1; if (p.hp >= 100) return avaliaHip(G, p); } else p.pr += r;
  if (p.pr >= 100) { deposita(G); return fala; }
  if (fala) return fala;
  if (p.t === 'i' && p.pr >= 38 && !p.df) { p.df = 1; return { p: 6, t: fp('test', X.TESTE)(nomeA(p), base(p).d) }; }
  if (p.t === 's' && p.rv) { p.rv = 0; abreAc(G, s, p, 'revisor'); return { p: 6, t: acT(G, s, p), h: rot(p) }; }
  if (B.chance(0.6) && p.pr < 90) { const L = Object.keys(X.ACASO).filter(k => cabeAc(G, p, k)); if (L.length) { abreAc(G, s, p, B.fresco ? B.fresco('ce_ac', L) : B.pick(L)); return { p: 6, t: acT(G, s, p), h: rot(p) }; } }
  return null;
};

// ======================================================================
// A PATENTE
// I: { i, t, a, b, c, gn, nm, na, s, y, q, l, df, co, es, ini, cid, n: anos, h: hipóteses testadas, m: destino, T: tamanho, ys, yf, v, r: renda, dm: anos de renda,
//      g: já rendeu, u: [[código, ano]], cp: cópia [nome, de quem, ano, situação], au: [nome, g] quando é de outra geração }
// m: fab fábrica · pro por conta própria · gra de graça · gav gaveta · emp da empresa
// ======================================================================
const fire = (id, c) => { const e = B.EVENTS.find(x => x.id === id); if (!e) return false; PEND = c; const r = B.fireEvent(e, true); PEND = null; return r; };
let PEND = null;
const deposita = G => {
  const s = st(G), p = s.p; if (!p) return null;
  const I = { i: ++s.k, t: p.t, a: p.a, b: p.b, c: p.c, s: p.s, y: G.year, q: p.q, l: p.l, df: p.df === 2 ? 2 : 3, cid: G.city || '', n: p.n || 1, u: [] };
  ['gn', 'nm', 'na', 'co', 'es', 'ini'].forEach(k => { if (p[k]) I[k] = p[k]; });
  if (p.t === 's') { I.h = (p.ja || []).length + 1; delete I.c; }
  if (G.me.age < 18) { const r = B.parents()[0]; I.id = G.me.age; if (r) I.rp = [B.name(r), r.rel]; }
  if (p.l === 'gar' && G.money >= P(1200) * 2) { B.money(-P(1200)); I.g = -(p.cs || 0) - P(1200); } else I.g = -(p.cs || 0);
  s.p = null; s.l.push(I);
  const D = s.l.filter(x => !x.T && x.u && x.u.length > 2); if (s.l.length > 14) D.slice(0, s.l.length - 14).forEach(x => { x.u = x.u.slice(-2); });
  if (cientista(G)) G.job.perf = B.clamp((G.job.perf || 50) + 10);
  const nP = minhas(G).length; B.stat('hap', nP === 1 ? 12 : nP <= 4 ? 6 : 3);
  if (p.t === 's') B.memory(`Terminou a pesquisa d${nomeA(I)}`, '🔬'); else if (nP === 1 || I.ini) B.memory(`Patenteou ${nomeA(I)}`, '📜'); else if (nP === 10) B.memory(`Décima patente: ${nomeA(I)}`, '📜');
  fire('ce_env', { i: I.i });
  return I;
};
const acha = (G, i) => (tem(G) ? G.ce.l.find(I => I.i === i) : null) || null;
CE.acha = acha;

const DESTINO = {
  fab: [c => `O contrato da fábrica tem 40 páginas e uma caneta de brinde. Você leu a caneta. ${c.Nc} vai para as lojas no ano que vem.`, c => `A fábrica ficou com ${c.N} e te prometeu 3% de cada ${c.n} vendid${c.x}. Eles disseram "três por cento" bem devagar.`, c => `Aperto de mão, café ruim, contrato assinado. No ano que vem, ${c.N} chega às prateleiras de baixo.`],
  pro: [c => `Você mandou fazer mil unidades d${c.N}. Elas chegaram todas no mesmo dia, em caixas maiores que a porta.`, c => `Você mesm${c.o} vai fabricar ${c.N}. Família e amigos embalaram a primeira remessa e pediram para não fazer a segunda.`, c => `O primeiro lote d${c.N} está ${c.no}. Falta só o resto do mundo ficar sabendo.`],
  gra: [c => `Você publicou o desenho d${c.N} para quem quisesse fazer. Na primeira semana, alguém montou ${c.um} ao contrário e agradeceu.`, c => `${c.Nc} é de todo mundo agora. O advogado perguntou se você tinha certeza. Duas vezes.`, c => `Você soltou ${c.N} no mundo, sem cobrar nada. Dormiu bem e acordou com 300 perguntas.`],
  gav: [c => `A patente d${c.N} foi para a gaveta, embaixo dos manuais. A gaveta não fecha mais como antes.`, c => `Você guardou ${c.N}. Um dia, quem sabe. A gaveta concordou.`],
  emp: [c => `A empresa ficou com ${c.N} e te deu uma placa, um bônus e um bolo com o seu nome quase certo.`, c => `${c.Nc} agora é propriedade da empresa. Você ganhou um bônus e uma vaga coberta no estacionamento, por um mês.`]
};
const DEST_S = {
  fab: [c => `Uma empresa licenciou ${c.N}. O contrato tem uma cláusula que ninguém entendeu, e todos assinaram com cara de quem entendeu.`, c => `Uma empresa vai fabricar ${c.N}. Na reunião, trocaram o nome três vezes e voltaram para o primeiro.`, c => `Você licenciou ${c.N}. O gerente da empresa pediu para tirar uma foto com você e, depois, pediu para você tirar a foto.`, c => `${c.Nc} foi licenciad${c.x}. Metade fica com a universidade, que já comprou uma cafeteira nova.`],
  gra: [c => `Você publicou tudo, com os dados, os erros e a receita. Quem precisar d${c.N} é só fazer.`, c => `${c.Nc} saiu numa revista aberta. No primeiro dia, três laboratórios escreveram pedindo ajuda. Você ajudou os três.`],
  gav: [c => `Você guardou os resultados d${c.N}. O Revisor 2, onde quer que esteja, sentiu um arrepio.`, c => `Os dados d${c.N} foram para uma pasta chamada "final_final_3". Dá para tirar de lá quando você quiser.`, c => `Você trancou ${c.N} no armário do laboratório e guardou a chave num lugar seguro. Depois, anotou qual lugar.`]
};
const FAB = 5200;
const destina = (G, I, m) => {
  I.m = m; const c = ctx(G, I); let t = fp('d' + (I.t === 's' ? 's' : '') + m, (I.t === 's' && DEST_S[m]) || DESTINO[m])(c);
  if (m === 'pro') { B.money(-P(FAB)); I.g -= P(FAB); }
  if (m === 'gra') { B.stat('karma', 5); B.stat('hap', 3); }
  if (m === 'emp') { const v = P(B.rand(35, 110) * 100); B.earn(v); I.g += v; if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + 10); t += ` Bônus: ${B.fmt(v)}.`; }
  return t;
};
const btnFolha = I => `<button type="button" class="ce-bt" data-ce-salva="${I.i}">Salvar a folha em imagem</button>`;
const papel = (G, I) => `<div class="ce-folha">${FO.svg(dados(G, I))}</div>`;
const resFolha = (G, I, t) => ({ t, c: 'good', title: I.t !== 's' ? 'Saiu a patente' : I.m === 'gra' ? 'Agora é de todo mundo' : 'A folha saiu', icon: '📜', html: `<p>${esc(t)}</p>${papel(G, I)}${btnFolha(I)}` });
CE.papel = papel;

// ---------- a folha ----------
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dados = (G, I) => {
  const R = FO.rng(FO.cod(I.s + 'num')), f = I.au ? I.au[1] : G.me.g, M = X.MANIA[I.c], b = base(I), quem = I.au ? I.au[0] : B.name(G.me), n = nome(I), a = art(I);
  const rv = I.t === 's' ? [b.s, I.h > 1 ? `Foram testadas ${I.h === 2 ? 'duas' : 'três'} hipóteses. ${I.h === 2 ? 'A primeira ensinou' : 'As duas primeiras ensinaram'} muito.` : 'A primeira hipótese deu certo. Conferiu-se tudo de novo, por desconfiança.', X.SERIO[I.a].fala]
    : [b.s, I.df === 2 ? 'Nos testes, havia um defeito. Não há mais. Não insistir na pergunta.' : `Caracteriza-se pelo fato de que${/^(com|na|no|para|em|quando|se|às|sem|até|de vez) [^,]+, /.test(b.d) ? ',' : ''} ${b.d}. É proposital.`];
  if (M) rv.push(M.ad.replace(/\{N\}/g, I.gn || 'Osvaldo').replace(/\{x\}/g, a));
  const segundo = I.ini || I.co || I.es;
  const o = {
    t: I.t, a: I.a, b: I.b, c: I.c, gn: I.gn, s: I.s, nome: n, sub: `${servN(I)}, por meio de ${X.PRIN[I.b].me}`,
    num: `${10 + Math.floor(R() * 80)} ${I.y} ${String(Math.floor(R() * 999999)).padStart(6, '0')}-${Math.floor(R() * 10)}`,
    orgao: 'INSTITUTO BOBO DE PATENTES', data: `Depósito: ${1 + Math.floor(R() * 28)} de ${MES[Math.floor(R() * 12)]} de ${I.y}`, cidade: I.cid || '',
    inv: segundo ? [quem, segundo[0]] : [quem], rot: (f === 'f' ? 'inventora' : 'inventor') + (I.id ? `, ${I.id} anos` : ''),
    rot2: I.ini ? 'quem começou' : I.co ? (I.co[1] === 'f' ? 'coinventora' : 'coinventor') : I.es ? (I.es[1] === 'f' ? 'estagiária, a do café' : 'estagiário, o do café') : '',
    rv, car: X.CARIMBO[FO.cod(I.s + 'car') % X.CARIMBO.length]
  };
  if (I.rp) o.rep = `Responsável: ${I.rp[0]} (${I.rp[1] === 'mae' ? 'mãe' : 'pai'})`; else if (I.co && I.es && !I.ini) o.rep = `Com ${I.es[0]}, do estágio`;
  if (I.l === 'emp') o.tit = 'Titular: a empresa'; else if (I.l === 'uni') o.tit = 'Titular: a universidade, em parte';
  return o;
};
CE.dados = dados;
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'patente';
const salva = async (G, I) => {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return;
  try {
    const o = dados(G, I), z = FO.alt(o), W = 1080, A = Math.round(W * z.h / z.w), img = new Image(), u0 = URL.createObjectURL(new Blob([FO.svg(o, { w: W })], { type: 'image/svg+xml;charset=utf-8' }));
    await new Promise((ok, nao) => { img.onload = ok; img.onerror = nao; img.src = u0; });
    const cv = document.createElement('canvas'); cv.width = W; cv.height = A; cv.getContext('2d').drawImage(img, 0, 0, W, A); URL.revokeObjectURL(u0);
    const bl = await new Promise(r => cv.toBlob(r, 'image/png')), nm = `patente-${slug(nome(I))}.png`; let fl = null;
    try { fl = new File([bl], nm, { type: 'image/png' }); } catch (e) { fl = null; }
    if (fl && navigator.canShare && navigator.canShare({ files: [fl] })) { try { await navigator.share({ files: [fl] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'), u = URL.createObjectURL(bl); a.href = u; a.download = nm; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6000); UI().toast('Folha salva em imagem.', '📜');
  } catch (e) { console.error('ciência: imagem', e); UI().toast('Não deu para salvar a imagem. O print funciona.', '📸'); }
};
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', ev => {
  const b = ev.target && ev.target.closest && ev.target.closest('[data-ce-salva]'); if (!b || !B.G) return;
  const I = acha(B.G, +b.getAttribute('data-ce-salva')); if (I) salva(B.G, I);
});

// ---------- o popup do envelope ----------
const env = (G, c) => acha(G, c.i);
const esc4 = (m, t, sub, cond) => ({ t, sub, cond: (G, c) => { const I = env(G, c); return !!I && I.m == null && cond(G, I); }, fx: (G, c) => { const I = env(G, c); return resFolha(G, I, destina(G, I, m)); } });
// o envelope muda conforme a pasta engorda
const envT = (G, I, N) => {
  const n = minhas(G).length, a = B.anos(I.n), fim = ` O que fazer com ${N.ela}?`;
  if (n >= 10) return `${n === 10 ? 'Décima patente' : `Patente número ${n}`}, depois de ${a}. ${['O Instituto não mandou envelope: mandou alguém, com um bolo.', 'No Instituto, a sua pasta já tem mesa própria.', 'O carimbo gastou, e pediram desculpa pela letra.'][n % 3]} ${N.Nc} é oficialmente sua.${fim}`;
  if (n >= 5) return `${['O carteiro nem toca mais a campainha: grita o número do processo.', 'O envelope do Instituto já vem com o seu nome impresso.', 'No Instituto Bobo de Patentes, perguntaram da sua mãe.'][n % 3]} Foram ${a} desta vez, porque de quem tem ${n - 1} patentes ninguém aceita rascunho. ${N.Nc} passou.${fim}`;
  if (n >= 2) return `${n === 2 ? 'Mais um envelope do Instituto Bobo de Patentes' : 'O Instituto Bobo de Patentes escreveu de novo'}, depois de ${a}. ${N.Nc} também é uma invenção sua, com carimbo e tudo.${fim}`;
  return `Depois de ${a}, chegou a resposta do Instituto Bobo de Patentes. ${N.Nc} é oficialmente uma invenção sua.${fim}`;
};
B.ev({
  id: 'ce_env', p: 0, once: false, cond: () => false, icon: '📜', setup: G => (PEND ? Object.assign({}, PEND) : null),
  title: (G, c) => (env(G, c) && env(G, c).t === 's' ? 'A pesquisa terminou' : 'O envelope do Instituto'),
  text: (G, c) => { const I = env(G, c); if (!I) return 'O envelope se perdeu no correio.'; const N = ctx(G, I); return I.t === 's' ? `Foram ${B.anos(I.n)} de trabalho. ${N.Nc} existe: ${baixo(base(I).s)} E agora, o que fazer com isso?` : envT(G, I, N); },
  choices: [
    esc4('emp', 'Entregar para a empresa', 'Tem bônus', (G, I) => I.l === 'emp' && !!G.job),
    esc4('fab', 'Vender para uma fábrica', 'Eles fazem, você recebe uma parte', (G, I) => I.t === 'i' && I.l !== 'emp'),
    esc4('fab', 'Licenciar para uma empresa', 'Rende mais e chega a menos gente', (G, I) => I.t === 's' && I.l !== 'emp'),
    esc4('pro', () => `Fabricar por conta própria (${B.fmt(P(FAB)).replace(' ', '\u00a0')})`, 'Arrisca mais e recebe tudo', (G, I) => I.t === 'i' && I.l !== 'emp' && G.me.age >= 18 && G.money >= P(FAB)),
    esc4('gra', (G, c) => (env(G, c) && env(G, c).t === 's' ? 'Publicar para o mundo inteiro usar' : 'Soltar de graça no mundo'), 'Vai mais longe e não rende nada', () => true),
    esc4('gav', 'Guardar na gaveta', 'Dá para tirar de lá depois', (G, I) => I.l !== 'emp')
  ]
});

// ======================================================================
// O MUNDO: o que acontece com uma invenção depois que ela sai de casa
// ======================================================================
const RENDA = { 1: [1500, 6000, 5], 2: [38000, 120000, 4], 3: [110000, 300000, 9] };
const sorteia = (G, I) => {
  const M = X.MANIA[I.c] || {}, k = (I.q - 50) / 100 + (M.ap || 0) / 60 + (I.df === 3 ? 0.04 : 0);
  let w = I.t === 's' ? [0, 66, 27.5, 6.5] : I.m === 'gra' ? [44, 41, 12.5, 2.5] : I.m === 'emp' ? [52, 36, 10, 2] : I.m === 'pro' ? [58, 31, 8.6, 2.4] : [61, 29, 7.8, 2.2];
  if (I.t === 's' && I.m === 'gra') w = [0, 56, 35, 9];
  w = w.map((v, i) => Math.max(0, v * (i ? 1 + k * i * 0.8 : 1 - k * 0.5)));
  return B.pickW(w.map((v, i) => ({ w: v, i }))).i;
};
const lanca = (G, I) => {
  const t = I.T = sorteia(G, I); I.ys = G.year;
  I.v = t === 0 ? B.rand(12, 60) : t === 1 ? B.rand(4, 60) * 100 : 0;
  if (t && RENDA[t] && I.m !== 'gra' && I.m !== 'emp') { const R0 = RENDA[t]; I.r = Math.round(B.rand(R0[0], R0[1]) * (I.m === 'pro' ? 1.6 : 1) * (I.l === 'uni' ? 0.5 : 1) * (I.co ? 0.6 : 1) / 100) * 100; I.dm = R0[2] + B.rand(-1, 1); }
  if (I.m === 'pro' && t === 0) { const v = P(B.rand(4, 11) * 100); B.earn(v); I.g += v; }
  if (t < 2) return;
  I.yf = t === 2 ? G.year + B.rand(4, 7) : B.chance(0.6) ? 0 : G.year + B.rand(18, 30);
  B.fame(t === 2 ? 4 : 9); if (cientista(G)) G.job.perf = B.clamp((G.job.perf || 50) + 8);
  B.memory(t === 2 ? `${cap(nomeA(I))} virou moda` : `${cap(nomeA(I))} mudou o mundo`, '🌍');
  // entra na linha do tempo do futuro como qualquer outra mudança
  const FU = B.sys.futuro; if (!FU || !FU.POR || !FU.st) return;
  const f = FU.st(G); if (f && Array.isArray(f.l) && !f.l.some(a => a[0] === 'ce' + I.i)) f.l.push(['ce' + I.i, G.year, I.yf, 0, 0]);
  if (!FU.POR['ce' + I.i]) porta(I.i);
  const lv = G.news && B.NEWS.find(z => z.t === G.news.t);
  if (G.news && G.news.year === G.year && !(lv && lv.fx)) G.news = { year: G.year, t: noticia(G, I), fu: 1 };
};
const NOT = [c => `${c.Nc} vira moda no país inteiro`, c => `Todo mundo quer ${c.N}; estoque acaba antes do almoço`, c => `${c.Nc} esgota, e lojas pedem calma`, c => `Fila por ${c.N} dá a volta no quarteirão`], NOT_S = [c => `Pesquisa brasileira chega às ruas: ${c.N}`, c => `${c.Nc} sai do laboratório e muda a vida de ${c.cid} cidades`];
const noticia = (G, I) => { const L = I.t === 's' ? NOT_S : NOT; return L[I.s % L.length](ctx(G, I)); };

// ---------- a mudança, no formato do jornal do futuro ----------
const VEL = [c => `Eu já me virava sem ${c.N}. Virava mal, mas me virava.`, c => `Comprei ${c.N} e guardei na caixa, para não gastar.`], NOV = [c => `Existia gente antes d${c.N}?`, c => `Na minha casa tem ${c.um} ${c.n} em cada quarto e uma briga em cada ${c.n}.`];
const entrada = i => {
  const G = B.G, I = acha(G, i); if (!I || I.T == null) return undefined;
  const c = ctx(G, I), D = tema(I), autor = I.au ? I.au[0] : null, s = I.s;
  const dia = I.t === 's' ? [`${c.Nc} já aparece até em história de avô: "eu lembro de quando não tinha".`] : [`O manual d${c.N} teve a página 3 arrancada na maioria das casas. Ninguém sabe o que ela dizia.`, `Vizinhos fizeram um mutirão para entender ${c.N}. Entenderam errado, e funciona.`];
  return {
    id: 'ce' + i, a: I.ys, cat: 'ce', ic: D.ic, ft: I.t === 's' ? D.ic : X.PRIN[I.b].ic, n: c.N, mu: I.T === 3 ? 1 : 0, d: null,
    leg: X.VERSO[s % X.VERSO.length](c), news: noticia(G, I),
    log: `${c.Nc}: ${baixo(base(I).s)}${autor ? ` Foi inventad${c.x} por ${autor}, da sua família.` : ` Foi você que inventou, em ${I.y}.`}`,
    dia, vel: [D.vel, VEL[s % 2](c)], nov: [D.nov, NOV[s % 2](c)], man: I.t === 's' ? [`Escolas ensinam como nasceu ${c.N}`] : [`Especialistas discutem o lado certo d${c.N}`],
    ad: I.t === 's' ? undefined : `VENDE-SE ${c.n}, pouco uso. Motivo: ${c.d}.`, cmp: [D.as, D.ag], fim: X.FIMMODA[s % X.FIMMODA.length](c), lem: D.lem
  };
};
const porta = i => { const FU = B.sys.futuro; if (FU && FU.POR && !Object.getOwnPropertyDescriptor(FU.POR, 'ce' + i)) Object.defineProperty(FU.POR, 'ce' + i, { get: () => { try { return entrada(i); } catch (e) { return undefined; } }, enumerable: false, configurable: true }); };
for (let i = 1; i <= 60; i++) porta(i);
if (B.sys.futuro && B.sys.futuro.ANTES) [X.PROB, X.SERIO].forEach(L => Object.values(L).forEach(d => { if (!B.sys.futuro.ANTES[d.as]) B.sys.futuro.ANTES[d.as] = d.an; }));
CE.entrada = entrada;

// ---------- as linhas soltas ----------
const usou = (I, k) => (I.u || []).some(x => x[0] === k);
const marca = (G, I, k) => { (I.u = I.u || []).push([k, G.year]); };
const tetoU = I => (I.T === 0 ? 3 : I.T === 1 ? 5 : 7);
const cabeLinha = (G, I, m) => { const an = G.year - I.ys; if (I.T < m[1] || I.T > m[2] || an < m[3] || usou(I, m[0])) return false; if (m[0] === 'cond' && I.df === 2) return false; if (m[0] === 'uso2' && !usou(I, 'uso')) return false; if (m[0] === 'caixas2' && !usou(I, 'caixas')) return false; if (['caixas', 'caixas2'].includes(m[0]) && I.m !== 'pro') return false; if (m[0] === 'carta2' && usou(I, 'carta')) return false; if (I.au && ['carta', 'carta2', 'carta3', 's1', 's4', 's5', 's6', 'camelo', 'brecho'].includes(m[0])) return false; if (['s6'].includes(m[0]) && !G.ce.r2) return false; return true; };
const linhasDe = I => (I.t === 's' ? X.MUNDO_S : X.MUNDO);
const COPN = [(n, a) => `Nov${a} ${n}`, n => `${n} Plus`, n => `Super ${n}`, n => `${n} Original`, n => `${n} Dois`];
const anoMundo = G => {
  const s = G.ce, Y = G.year; let fala = null;
  // pasta cheia: as patentes velhas e pequenas ficam só com o essencial
  if (s.l.length > 12) for (const I of s.l) if (!I.z && I.T != null && I.T < 2 && Y - I.ys > 14) { I.z = 1; I.u = (I.u || []).slice(-2); if (I.co) I.co = I.co.slice(0, 2); ['ug', 'r', 'dm', 'v'].forEach(k => delete I[k]); }
  for (const I of s.l) {
    if (I.T == null) continue;
    const an = Y - I.ys;
    // renda em silêncio: a tela conta
    if (I.r && an >= 0 && an < I.dm) { const k = I.T === 1 ? 1 - an * 0.15 : I.T === 2 ? [1, 1, 0.7, 0.45, 0.25][an] || 0.2 : 1 - an * 0.06, v = P(I.r * k * (I.au ? 0.5 : 1)); const g = SPg(v); I.g += g; I.ug = [Y, g]; }
  }
  // a estreia nas lojas é a notícia do ano
  const nv = s.l.find(I => I.ys === Y && !I.au && !usou(I, 'est'));
  if (nv) { marca(G, nv, 'est'); const c = ctx(G, nv); if (nv.t === 's') return { p: 8, t: X.MUNDO_S[nv.T === 1 ? 0 : 1][4](c), c: nv.T >= 2 ? 'good' : '', f: () => marca(G, nv, nv.T === 1 ? 's1' : 's2') }; return { p: 8, t: fp('v' + nv.T, X.VENDA[nv.T])(c), c: nv.T >= 2 ? 'good' : '' }; }
  // quem passou pelo laboratório reaparece
  for (const I of s.l) {
    if (I.au || I.z || Y - I.y < 11 || fala) continue;
    const es = s.g.es, ini = s.g.in;
    if (I.es && !usou(I, 'es') && B.chance(0.12)) fala = { k: 'es', I, t: X.VOLTA.es({ n: I.es[0], o: po(I.es) }) };
    else if (es && es[3] && !s.vm && Y - es[2] > 9 && B.chance(0.12)) { s.vm = 1; fala = { k: 'mag', I, t: X.VOLTA.mag({ n: es[0], o: po(es) }) }; }
    else if (I.co && !usou(I, 'co') && (!I.co[2] || (B.npc(I.co[2]) || { alive: 1 }).alive) && B.chance(0.12)) fala = { k: 'co', I, t: X.VOLTA.co({ n: pn(I.co), o: po(I.co) }) };
    else if (ini && !s.vi2 && Y - ini[2] > 5 && B.chance(0.12)) { s.vi2 = 1; fala = { k: 'inim', I, t: X.VOLTA.inim({ n: ini[0], o: po(ini) }) }; }
  }
  if (fala) { const f = fala; return { p: 4, t: f.t, f: () => marca(G, f.I, f.k) }; }
  // cópias
  const cp = s.l.find(I => !I.au && I.t === 'i' && I.T >= 1 && I.m !== 'gra' && I.m !== 'emp' && !I.cp && Y - I.ys >= 1 && Y - I.ys <= 7 && B.chance(I.T >= 2 ? 0.28 : 0.09));
  if (cp) { const q = s.g.in && B.chance(0.5) ? s.g.in[0] : fp('copq', X.COPIADOR); cp.cp = [B.pick(COPN)(cp.nm || base(cp).n.slice(2), art(cp)), q, Y, 0]; return { p: 7, t: X.COPIA[cp.s % X.COPIA.length](ctx(G, cp), q) }; }
  // o resto: enchimento, sai se couber
  if (fora(G)) return null;
  const L = [];
  for (const I of s.l) { if (I.T == null || I.z || (I.u || []).length >= tetoU(I) + 1) continue; for (const m of linhasDe(I)) if (cabeLinha(G, I, m)) L.push([I, m]); }
  if (!L.length || !B.chance(L.some(x => x[0].T >= 1) ? 0.4 : 0.2)) return null;
  const [I, m] = B.pickW(L.map(x => ({ x, w: (1 + x[0].T) * (Y - x[0].ys > 25 ? 0.6 : 1) }))).x;
  let q = null; if (m[5]) { const A = gente(G, 18, FAM.concat('colega', 'vizinho')).filter(z => !['conjuge', 'noivo'].includes(z.rel) && !(ehPais(z) && G.me.age < 25)); if (!A.length) return null; q = B.pick(A); }
  return { p: 3, cor: 1, k: 'ce_' + m[0], t: m[4](ctx(G, I, q)), f: () => marca(G, I, m[0]) };
};
const SPg = v => { const SP = B.sys.special; if (SP && SP.starEarn) return SP.starEarn(v); B.earn(v); return v; };

// ======================================================================
// O ANO (3.6: logo depois do futuro, para a manchete; 62: a linha do diário)
// ======================================================================
B.on('year', G => {
  if (!tem(G) || G.dead) return;
  for (const I of G.ce.l) {
    if (I.m == null && G.year > I.y && !I.au) I.m = 'gav';
    if (I.m && I.m !== 'gav' && I.T == null && G.year > (I.sy || I.y)) lanca(G, I);
  }
}, 3.6);
// de qual projeto se fala, quando a frase não diz
const assunto = (G, h) => { const b = G.log[G.log.length - 1], i = b && b.items[b.items.length - 1]; if (i && !i.h && String(h).length <= 34 && !i.t.includes(h)) i.h = h; };
B.on('year', G => {
  if (!tem(G) || G.dead) return;
  const a = anoProjeto(G), b = G.ce.l.length ? anoMundo(G) : null;
  const L = [a, b].filter(Boolean).sort((x, y) => y.p - x.p); if (!L.length) return;
  const x = L[0];
  if (x.cor) B.cor({ k: x.k, p: 3, fn: () => { if (x.f) x.f(); return { t: x.t, c: '' }; } });
  else { const h = x.h && String(x.h).length <= 34 ? cap(x.h) : ''; if (B.lgt && x.p < 8) B.lgt(x.t, { k: 'ce', ti: h }); B.log(x.t, x.c || ''); if (h) assunto(G, h); if (x.f) x.f(); }
  if (L[1] && L[1].p >= 7) { B.log(L[1].t, L[1].c || ''); if (L[1].f) L[1].f(); }
  if (G.ce.l.length) bobel(G);
}, 62);

// ======================================================================
// A IDEIA NO ALMOÇO
// ======================================================================
const OLHO = {
  ima: 'um ímã de geladeira', fungo: 'um cogumelo no próprio prato', ia: 'o celular, que não parava de dar palpite', elastico: 'o elástico do pote de arroz', vapor: 'a panela de pressão', galinha: 'a galinha do vizinho, pela janela',
  espelho: 'o próprio reflexo na colher', helio: 'um balão que sobrou da última festa', cheiro: 'o pão que acabava de sair do forno', culpa: 'a foto da mãe na parede, que olhava de volta', quantica: 'um documentário de física que ninguém estava vendo', barbante: 'o barbante do presunto'
};
B.ev({
  id: 'ce_ideia', min: 14, max: 76, p: 0.02, once: false, icon: '💡', dx: 'A ideia no guardanapo', title: 'Uma ideia no meio do almoço',
  cond: G => !fora(G) && !(tem(G) && (G.ce.p || (G.ce.id || 0) >= 2)) && (G.me.int || 0) >= 45 && gente(G, 10).length > 0 && !(B.anoCheio && B.anoCheio(G)),
  setup: G => { const q = B.pick(gente(G, 10)), us = minhas(G).map(I => I.a), a = B.pick(X.PK.filter(k => !us.includes(k))); return { q, a, b: B.pick(X.RK), c: B.pick(X.MK.filter(k => k !== 'gente')) }; },
  text: (G, c) => `${Seu(c.q)} passou o almoço reclamando ${X.PROB[c.a].qx}. Você olhava para ${OLHO[c.b]} e, de repente, parou de mastigar.`,
  choices: [
    { t: 'Anotar no guardanapo', cls: 'primary', fx: (G, c) => { const s = st(G); s.id = (s.id || 0) + 1; const p = novo(G, { a: c.a, b: c.b, c: c.c, l: G.me.age < 18 ? 'qua' : 'gar' }); return { t: `No guardanapo ficou escrito: ${nome(p)}. "${base(p).s}" O guardanapo foi colado na parede, ${no(G, p)}. O resto acontece no Laboratório, em Ações.`, icon: '💡' }; } },
    { t: 'Terminar de almoçar', fx: G => { const s = st(G); s.id = (s.id || 0) + 1; return fp('alm', ['A ideia esfriou junto com o arroz. O arroz, pelo menos, dava para esquentar.', 'Você terminou de almoçar. A ideia esperou um pouco e foi procurar outra pessoa.', 'Você mastigou, engoliu e esqueceu. A sobremesa estava ótima.']); } }
  ]
});

// ======================================================================
// ALGUÉM TE ENSINA A USAR A SUA INVENÇÃO
// ======================================================================
const daModa = G => minhas(G).filter(I => I.T >= 1 && G.year - I.ys >= 8 && (I.T >= 2 || G.year - I.ys <= 30)).sort((a, b) => b.T - a.T)[0] || null;
const crianca = (G, I) => gente(G, 5, ['neto', 'filho', 'sobrinho', 'enteado']).filter(p => p.age <= 13 && G.year - p.age > I.y)[0] || null;
B.ev({
  id: 'ce_neto', min: 30, max: 115, p: 0.22, icon: '📦', title: (G, c) => `${c.k.first} trouxe uma novidade`,
  cond: G => { if (!tem(G) || fora(G)) return false; const I = daModa(G); return !!I && !!crianca(G, I); },
  setup: G => { const I = daModa(G), k = I && crianca(G, I); return k ? { k, i: I.i } : null; },
  text: (G, c) => { const I = acha(G, c.i); if (!I) return ''; const x = ctx(G, I); return `${c.k.first}, de ${B.anos(c.k.age)}, apareceu com ${x.um} ${x.n} e te explicou como funciona, bem devagar. "É que no seu tempo não tinha", disse, com a mão no seu ombro.`; },
  choices: [
    { t: 'Contar quem inventou', cls: 'primary', fx: (G, c) => { const I = acha(G, c.i), x = ctx(G, I), t = `${c.k.first} riu, com educação. Você foi buscar a folha. ${B.gp(c.k, 'Ele', 'Ela')} leu tudo, comparou a assinatura com a do cartão de aniversário e ficou em silêncio. Depois perguntou ${I.t === 's' ? 'se você conhecia mais alguém famoso' : I.df === 2 ? 'qual era o defeito' : 'se o item 2 era mesmo de propósito'}.`; B.bond(c.k, 12); B.stat('hap', 8); B.memory(`${c.k.first} descobriu quem inventou ${x.N}`, '📜', c.k.id); return { t, c: 'good', icon: '', title: 'Quem inventou', html: `<p>${esc(t)}</p>${papel(G, I)}` }; } },
    { t: 'Ouvir a aula até o fim', fx: (G, c) => { B.bond(c.k, 8); B.stat('hap', 6); B.stat('karma', 2); return { t: `Você ouviu até o fim, fez duas perguntas e errou as duas. ${c.k.first} disse que com o tempo você pega o jeito.`, c: 'good' }; } }
  ]
});

// ======================================================================
// O PRÊMIO BOBEL
// ======================================================================
const elegivel = (G, I) => !I.au && I.T != null && ((I.t === 's' && I.T >= 2) || (I.t === 'i' && I.T === 3)) && G.year - I.ys >= 3 && G.year - I.ys <= 32 && !(G.ce.bb || []).some(b => b[1] === I.i);
const bobel = G => {
  if (fora(G) || G.me.age < 25 || (G.ce.bb || []).length >= 1 || G._queue.length > 1) return;
  const I = G.ce.l.find(x => elegivel(G, x)); if (!I || !B.chance(I.T === 3 ? 0.032 : 0.015)) return;
  fire('ce_bobel', { i: I.i });
};
const REAGE = ['filma tudo com o dedo na lente', 'chorou antes de você começar', 'aplaude na hora errada', 'dormiu, de boca aberta e com orgulho', 'acena sem parar', 'trouxe marmita, por precaução', 'explica a invenção para a pessoa ao lado, tudo errado', 'perguntou onde fica o banheiro da realeza', 'já contou para o motorista, o porteiro e o rei', 'está de roupa emprestada e muito feliz'];
const medalha = c => `<svg class="ce-med" viewBox="0 0 120 132" role="img" aria-label="Medalha do Prêmio Bobel ${esc(c)}"><path d="M38 4h18l10 40H50zM82 4H64L54 44h16z" fill="#c8413b" stroke="#1c1530" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="84" r="42" fill="#f2b320" stroke="#1c1530" stroke-width="3"/><circle cx="60" cy="84" r="33" fill="none" stroke="#a86f05" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/><path d="M45 74a15 15 0 1 1 30 0c0 9-7 11-7 19H52c0-8-7-10-7-19z" fill="#fff3d6" stroke="#1c1530" stroke-width="3"/><path d="M53 99h14M55 104h10" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/><path d="M55 92V79l5 5 5-5v13" fill="none" stroke="#1c1530" stroke-width="2.200"/></svg>`;
const revisor2 = G => { const g = G.ce.g; if (g.or && g.or.n) return { t: `${g.or.g === 'f' ? 'a' : 'o'} ${g.or.n}, da sua orientação, que tinha sumido em março`, f: g.or.g === 'f' }; if (g.r2) return g.r2; const f = B.chance(0.5); return (g.r2 = { t: f ? 'a senhora simpática que sempre te oferecia bala no elevador' : 'o senhor simpático que sempre segurava o elevador para você', f }); };
const plateia = G => {
  const L = gente(G, 3).filter(p => !['primo', 'cunhado', 'genro'].includes(p.rel)).sort((a, b) => FAM.indexOf(a.rel) - FAM.indexOf(b.rel) || (b.bond || 0) - (a.bond || 0)).slice(0, 4), R = B.shuffle(REAGE.slice());
  const f = G.npcs.filter(p => !p.alive && ['mae', 'pai', 'conjuge', 'avo'].includes(p.rel)).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  const li = L.map((p, i) => `<li><span class="ce-av" aria-hidden="true">${B.avatar(p)}</span><p><b>${esc(ehPais(p) ? B.relName(p) : p.first)}</b> ${esc(R[i])}</p></li>`);
  if (f) li.push(`<li><span class="ce-av ce-vz" aria-hidden="true">💐</span><p><b>Uma cadeira</b> ficou guardada para ${esc(seu(f))}</p></li>`);
  return li.length ? `<h4 class="ce-h">Na plateia</h4><ul class="ce-pl">${li.join('')}</ul>` : '<h4 class="ce-h">Na plateia</h4><ul class="ce-pl"><li><p>Ninguém da família pôde ir. A pessoa do som se levantou e aplaudiu por todos.</p></li></ul>';
};
const DISC = {
  fam: ['Você tinha um papel com onze nomes e leu doze. A décima segunda pessoa era a moça da padaria, que se arrepiou em casa.', 'Você agradeceu à família, um por um. Levou nove minutos, e a orquestra começou a tocar no quarto.'],
  jun: [(q, c) => `Você chamou ${q} ao palco. ${q} tropeçou no tapete, pediu desculpa ao tapete e segurou a medalha primeiro.`, (q, c) => `Você disse que metade era de ${q}. A plateia procurou, e ${q} estava de pé na cadeira.`],
  cafe: ['Você contou a verdade: a primeira versão pegou fogo, a segunda sumiu e a terceira funcionou porque alguém esqueceu ligada. Foi o discurso mais aplaudido em 40 anos.', 'Você contou os onze jeitos que não funcionaram. No sétimo, a plateia já torcia.'],
  rev: ['Você agradeceu ao Revisor 2, sem ironia. Quase sem ironia.', 'Você tirou do bolso o parecer do Revisor 2 e leu a primeira palavra: "infelizmente". A plateia veio abaixo.']
};
const premia = (G, c, k) => {
  const I = acha(G, c.i); if (!I) return null; const s = G.ce, x = ctx(G, I), ct = X.BOBEL_CAT[I.a] || 'de Ciência', q = I.co ? pn(I.co) : I.es ? pn(I.es) : '';
  let t = k === 'jun' ? fp('djun', DISC.jun)(q, x) : fp('d_' + k, DISC[k]);
  if (k === 'rev' || (s.r2 && k !== 'jun' && B.chance(0.6))) { const r = revisor2(G); t += ` Na terceira fila, alguém levantou a mão e disse "só uma pequena observação". Era ${r.t}. Era ${r.f ? 'ela' : 'ele'}, esse tempo todo.`; }
  const v = SPg(P(600000) * (I.co ? 0.5 : 1)); I.g += v; s.bb = (s.bb || []).concat([[G.year, I.i]]); marca(G, I, 'bb');
  B.fame(15); B.stat('hap', 20); if (k === 'jun') B.stat('karma', 5); if (G.job && cientista(G)) G.job.perf = 100;
  gente(G, 3).slice(0, 6).forEach(p => B.bond(p, 5));
  B.memory(`Ganhou o Prêmio Bobel ${ct}, ${x.por}`, '🏅');
  const tl = `Você recebeu o Prêmio Bobel ${ct}, ${x.por}. ${t}`;
  return { t: tl, c: 'good', icon: '', title: `Prêmio Bobel ${ct}`, confetti: true, html: `${medalha(ct)}<p>${esc(t)}</p>${plateia(G)}<p class="ce-pe">${esc(I.co ? `O prêmio foi dividido com ${I.co[0]}: ${B.fmt(v)} para cada.` : `O prêmio: ${B.fmt(v)}.`)} O diploma veio com o seu nome certo.</p>` };
};
B.ev({
  id: 'ce_bobel', p: 0, once: false, cond: () => false, icon: '☎️', dx: 'O Prêmio Bobel', title: 'O telefone tocou às cinco da manhã', setup: G => (PEND ? Object.assign({}, PEND) : null),
  text: (G, c) => { const I = acha(G, c.i); if (!I) return ''; return `Era a Academia Real da Bobônia. Você ganhou o Prêmio Bobel ${X.BOBEL_CAT[I.a] || 'de Ciência'}, ${ctx(G, I).por}. Você perguntou que horas eram lá. Também eram cinco da manhã. Ninguém soube explicar.\n\nA família já está comprando mala. O que você vai dizer no discurso?`; },
  choices: [
    { t: 'Agradecer à família, um por um', fx: (G, c) => premia(G, c, 'fam') },
    { t: (G, c) => { const I = acha(G, c.i) || {}; return `Chamar ${I.co ? pn(I.co) : I.es ? pn(I.es) : 'quem ajudou'} ao palco`; }, cond: (G, c) => { const I = acha(G, c.i); return !!I && !!(I.co || I.es); }, fx: (G, c) => premia(G, c, 'jun') },
    { t: 'Contar tudo o que deu errado', fx: (G, c) => premia(G, c, 'cafe') },
    { t: 'Agradecer ao Revisor 2', cond: G => tem(G) && !!G.ce.r2, fx: (G, c) => premia(G, c, 'rev') }
  ]
});

// ======================================================================
// PROCESSAR QUEM COPIOU
// ======================================================================
const PROC = {
  1: [(c, v) => `A juíza pediu para ver os dois funcionando. A cópia pegou fogo. Você ganhou ${v}.`, (c, v) => `O perito provou que copiaram até o parafuso que sobrou. Você ganhou ${v} e um pedido de desculpa com erro de português.`, (c, v) => `A outra parte levou a caixa como prova, e na foto da caixa aparecia a sua cozinha. Você ganhou ${v}.`],
  0: [c => `O juiz gostou mais da cópia. Disse isso fora dos autos, mas disse.`, c => `O processo durou três anos e terminou empatado. As custas, não.`, c => `Perdeu-se a causa e a pasta. A pasta apareceu depois.`]
};
const processa = (G, I) => {
  if (!I.cp || I.cp[3] || G.money < P(3500)) return null; B.money(-P(3500)); I.g -= P(3500); I.cp[3] = 1; const c = ctx(G, I);
  if (B.chance(0.5)) { const v = P((I.T >= 2 ? B.rand(30, 90) : B.rand(6, 18)) * 1000); SPg(v); I.g += v; I.cp[3] = 2; return { t: `Você processou por causa d${c.N}. ${fp('pg', PROC[1])(c, B.fmt(v))}`, icon: '⚖️', c: 'good' }; }
  return { t: `Você processou por causa d${c.N}. ${fp('pp', PROC[0])(c)}`, icon: '⚖️', c: 'bad' };
};

// ======================================================================
// TELAS
// ======================================================================
const barra = (v, t) => `<div class="ce-mt" role="img" aria-label="${esc(t)}: ${Math.round(v)} de 100"><i style="width:${Math.max(3, Math.round(v))}%"></i></div>`;
let SEL = null;
const sorteiaSel = G => { const us = new Set((tem(G) ? G.ce.l : []).map(I => I.a + I.b)); let a, b, n = 0; do { a = B.pick(X.PK); b = B.pick(X.RK); } while (n++ < 30 && us.has(a + b)); return { a, b, c: B.pick(X.MK), gn: B.pick(X.NOMES), s: 1 }; };
const KS = { a: ['PK', 'PROB', 'O problema'], b: ['RK', 'PRIN', 'O princípio'], c: ['MK', 'MANIA', 'A sua mania'] };
const gira = (k, d) => { const L = X[KS[k][0]]; SEL[k] = L[(L.indexOf(SEL[k]) + d + L.length) % L.length]; };
const escolher = k => () => ({ title: KS[k][2], items: X[KS[k][0]].map(id => ({ icon: X[KS[k][1]][id].ic, t: X[KS[k][1]][id].t, r: SEL && SEL[k] === id ? '✓' : null, fn: () => { SEL[k] = id; UI().back(); } })) });
const rolos = G => {
  const I = Object.assign({ t: 'i' }, SEL), b = base(I);
  const rolo = k => { const d = X[KS[k][1]][SEL[k]]; return `<div class="ce-r"><small>${KS[k][2]}</small><button type="button" class="ce-ar" data-ce="${k}-1" aria-label="${KS[k][2]}: anterior">▲</button><button type="button" class="ce-op" data-ce="${k}0" aria-label="${KS[k][2]}: ${esc(d.t)}. Ver a lista"><i aria-hidden="true">${d.ic}</i><span>${esc(d.t)}</span></button><button type="button" class="ce-ar" data-ce="${k}+1" aria-label="${KS[k][2]}: próximo">▼</button></div>`; };
  return `<section class="ce-b"><div class="ce-rs">${rolo('a')}<b class="ce-mais" aria-hidden="true">+</b>${rolo('b')}<b class="ce-mais" aria-hidden="true">+</b>${rolo('c')}</div><div class="ce-id" aria-live="polite"><h4>${esc(cap(nomeA(I)))}</h4><p>${esc(b.s)}</p></div></section>`;
};
const montaRolos = body => { body.querySelectorAll('[data-ce]').forEach(b => b.addEventListener('click', () => { const v = b.getAttribute('data-ce'), k = v[0], d = v.slice(1); if (B.sfx) B.sfx('tap'); if (d === '0') { UI().push(escolher(k)); return; } gira(k, d === '+1' ? 1 : -1); UI().refresh(); const n = document.querySelector(`[data-ce="${v}"]`); if (n && n.focus) n.focus({ preventScroll: true }); })); };

const COMECA = [
  c => `Você escreveu "${c.n}" na primeira página de um caderno novo e sublinhou duas vezes.`,
  c => `Começou o projeto d${c.N}. A lista de compras tem doze itens, e você só sabe para que servem sete.`,
  c => `Você juntou as primeiras peças d${c.N} ${c.no}. Por enquanto, parece um acidente.`,
  c => `Está decidido: ${c.N} vai existir. Falta avisar as peças.`,
  c => `Você desenhou ${c.N} num guardanapo. O guardanapo agora é documento.`,
  c => `Você limpou a bancada e escreveu na parede: ${c.n}. Era para ser a lápis.`,
  c => `Você contou para a família que vai fazer ${c.N}. Fez-se um silêncio bonito.`,
  c => `Primeiro dia d${c.N}. Você comprou um rolo de fita, um caderno e um pão com manteiga, nessa ordem de importância.`
];
const comeca = (G, l) => { const p = novo(G, { a: SEL.a, b: SEL.b, c: SEL.c, gn: SEL.c === 'gente' ? SEL.gn : undefined, l }); if (!p.gn) delete p.gn; SEL = null; return { t: fp('com', COMECA)(Object.assign(ctx(G, p), { no: no(G, p) })), icon: '📓', toast: true, keep: true }; };
const topo = () => { const b = typeof document !== 'undefined' && document.getElementById('sheetBody'); if (b) b.scrollTop = 0; };

// pesquisa séria: tema → hipótese
const COMS = [t => `Primeiro dia da pesquisa: ${baixo(t)}. Você ganhou um jaleco dois números maior e uma chave que não abre nada.`, t => `Você escreveu a hipótese no quadro: ${baixo(t)}. Alguém já tinha escrito "não apagar" em volta.`, t => `A pesquisa começou. A hipótese é simples: ${baixo(t)}. O formulário para testar, não.`, t => `Pesquisa nova. Você acha que ${baixo(t)}. A coordenadora achou otimista e assinou.`, t => `Você passou a noite lendo e, de manhã, escreveu uma frase só: ${baixo(t)}. Agora é provar.`];
const verSerio = () => { const G = B.G; return { title: 'Pesquisa séria', top: `<p class="note">Escolha o problema. Depois, uma hipótese. Três são possíveis, só uma está certa, e ninguém sabe qual.</p>`, items: X.SK.map(k => { const ja = feito(G, k) && X.SK.some(z => !feito(G, z)); return { icon: X.SERIO[k].ic, t: X.SERIO[k].t, s: ja ? 'Aqui você já deu a sua parte' : X.SERIO[k].sb || 'Para ' + X.SERIO[k].cl, go: !ja, dis: ja, fn: () => UI().push(verHip(k)) }; }) }; };
const feito = (G, k) => minhas(G).some(I => I.t === 's' && I.a === k);
const verHip = k => () => { const G = B.G, l = podeEmp(G) && !podeUni(G) ? 'emp' : 'uni', feitas = minhas(G).filter(I => I.t === 's' && I.a === k).map(I => I.b); return { title: X.SERIO[k].t, items: [{ h: 'Por onde começar?' }, ...X.SERIO[k].h.map(h => ({ icon: X.PRIN[h[0]].ic, t: h[1], s: feitas.includes(h[0]) ? 'Você já provou esta' : null, dis: feitas.includes(h[0]), fn: () => UI().act(() => { const L = X.SERIO[k].h.map(z => z[0]).filter(b => !feitas.includes(b)), p = novo(G, { t: 's', a: k, b: h[0], l, f: 1, hp: 0, ok: B.pick(L), ja: feitas.slice() }); delete p.c; UI().back(); UI().back(); return { t: fp('coms', COMS)(h[1]), icon: '🔬', toast: true, keep: true }; }) })), { note: `O trabalho é ${LUG[l].no(G)}. Cada hipótese leva uns dois anos. Errar faz parte, e conta para a próxima.` }] }; };
const outraHip = G => { const p = st(G).p, L = X.SERIO[p.a].h.filter(h => !(p.ja || []).includes(h[0])); return UI().modal({ icon: '🔬', title: 'Próxima hipótese', text: `${L.length === 1 ? 'Sobrou uma. Ou é ela, ou é a cafeteira.' : 'A primeira caiu. Qual você testa agora?'}`, choices: L.map(h => ({ t: h[1], cls: ' ' })), plain: true }).then(i => { const h = L[i] || L[0]; testa(G, h[0]); return { t: `Nova hipótese no quadro: ${baixo(h[1])}.`, icon: '🔬', keep: true }; }); };

const decide = async G => { const s = st(G), p = s.p; if (!p || !p.inc) return null; const A = X.ACASO[p.inc.k], c = cAc(G, s, p, p.inc, 1), L = A.op.map((o, i) => ({ o, i })).filter(z => podeOp(G, p, z.o)); const j = await UI().modal({ icon: A.ic, title: acH(G, s, p), text: acT(G, s, p), choices: L.map(z => ({ t: T(z.o[0], c), cls: ' ', sub: z.o[3].cu ? B.fmt(P(z.o[3].cu)) : z.o[1] && z.o[1] !== 'cu' ? z.o[1] : undefined })), plain: true }); if (!p.inc) return null; const z = L[j] || L[0], hd = acH(G, s, p); return { t: resolve(G, z.i), icon: A.ic, keep: true, hd: hd.length <= 34 ? hd : '' }; };
const batiza = async (G, I) => { const n = await UI().ask('Batizar', `O nome de hoje é ${nome(I)}. Como vai se chamar?`, nome(I), { max: 26, icon: '🏷️', ok: 'Batizar' }); const v = String(n || '').trim().replace(/\s+/g, ' ').replace(/^(o|a|os|as) (?=\S)/i, ''); if (!v || v === nome(I)) return null; const i = await UI().modal({ icon: '🏷️', title: v, text: 'E como se fala?', choices: [{ t: `O ${v}`, cls: ' ' }, { t: `A ${v}`, cls: ' ' }] }); I.nm = cap(v); I.na = i === 1 ? 'a' : 'o'; return { t: `Batismo feito: ${nomeA(I)}. O nome antigo pediu para levar as coisas dele.`, icon: '🏷️', keep: true }; };

const SIT = (G, I) => {
  if (I.m == null) return 'O Instituto acabou de responder'; if (I.m === 'gav') return 'Na gaveta'; if (I.T == null) return 'Chega às lojas no ano que vem';
  const an = G.year - I.ys; if (I.t === 's') return I.T === 3 ? 'Mudou a vida de muita gente' : I.T === 2 ? 'Saiu do laboratório e chegou às ruas' : 'Outros pesquisadores continuam';
  if (I.T === 0) return 'Encalhou'; if (I.T === 1) return an > 9 ? 'Ainda tem quem use' : 'Vende pouco, para gente fiel'; if (I.T === 2) return I.yf && G.year >= I.yf ? `Foi moda de ${I.ys} a ${I.yf}` : 'Está na moda'; return I.yf && G.year >= I.yf ? `Todo mundo usou, de ${I.ys} a ${I.yf}` : 'Todo mundo usa';
};
const TL = { est: (I, c) => (I.t === 's' ? null : I.T === 0 ? 'Chegou às lojas e ficou nelas.' : I.T === 1 ? `Chegou às lojas e achou o seu público: ${c.v} pessoas.` : 'Virou moda.'), bb: I => `Prêmio Bobel ${X.BOBEL_CAT[I.a] || ''}.`, es: I => (I.es ? `${I.es[0]} abriu o próprio laboratório.` : null), co: I => (I.co ? `Reencontro com ${pn(I.co)}. Cada um fez a parte difícil.` : null), mag: () => 'O estágio contou do café para os jornais.', inim: () => 'Alguém que carregou umas caixas inventou algo parecido.' };
const historia = (G, I) => {
  const c = ctx(G, I), L = [[I.y, I.t === 's' ? `Pesquisa concluída, depois de ${B.anos(I.n)}.` : `Patente concedida, depois de ${B.anos(I.n)}.`]];
  (I.u || []).forEach(u => { let t = null; if (TL[u[0]]) t = TL[u[0]](I, c); else { const m = linhasDe(I).find(z => z[0] === u[0]); if (m) t = m[5] ? (u[0] === 'casa' ? 'Você viu na sala de alguém e te explicaram como se usa.' : 'Você achou na casa de alguém, ainda na caixa.') : m[4](c); } if (t) L.push([u[1], t]); });
  if (I.cp) L.push([I.cp[2], `Copiaram. A cópia se chama "${I.cp[0]}".${I.cp[3] === 2 ? ' Você ganhou na Justiça.' : I.cp[3] === 1 ? ' A Justiça não ajudou.' : ''}`]);
  if (I.T >= 2 && I.yf && G.year >= I.yf) L.push([I.yf, 'Saiu de moda.']);
  return `<ol class="ce-tl">${L.sort((a, b) => a[0] - b[0]).map(x => `<li><b>${x[0]}</b><span>${esc(x[1])}</span></li>`).join('')}</ol>`;
};
const verInv = i => () => {
  const G = B.G, I = acha(G, i); if (!I) return null; const it = [], c = ctx(G, I);
  it.push({ icon: '🖼️', t: 'Salvar a folha em imagem', s: 'Para mostrar por aí', fn: () => salva(G, I) });
  if (!I.au && I.m === 'gav') it.push({ icon: '🗄️', t: 'Tirar da gaveta', s: 'Ainda dá tempo de mostrar para o mundo', hot: true, fn: () => UI().act(async () => { const O = [['fab', I.t === 's' ? 'Licenciar para uma empresa' : 'Vender para uma fábrica']].concat(I.t === 'i' && G.me.age >= 18 && G.money >= P(FAB) ? [['pro', `Fabricar por conta própria (${B.fmt(P(FAB)).replace(' ', '\u00a0')})`]] : [], [['gra', 'Soltar de graça no mundo'], [null, 'Deixar na gaveta']]); const j = await UI().modal({ icon: '🗄️', title: nome(I), text: `${c.Nc} está na gaveta desde ${I.y}.`, choices: O.map(o => ({ t: o[1], cls: ' ' })), plain: true }), m = (O[j] || [])[0]; if (!m) return null; I.sy = G.year; return { t: destina(G, I, m), icon: '🗄️', keep: true }; }) });
  if (!I.au && I.cp && !I.cp[3]) it.push({ icon: '⚖️', t: 'Processar quem copiou', s: `${I.cp[1]} vende "${I.cp[0]}"`, r: B.fmt(P(3500)), dis: G.money < P(3500), hot: G.money >= P(3500), fn: () => UI().act(() => processa(G, I)) });
  it.push({ h: I.au ? `Obra de ${I.au[0].split(' ')[0]}` : 'A vida dela no mundo', r: SIT(G, I) }, { html: historia(G, I) });
  if (!I.au && (I.g || I.r)) it.push({ note: I.g >= 0 ? `Já rendeu ${B.fmt(I.g)}, descontado o que custou.` : `Por enquanto, custou ${B.fmt(-I.g)}. Quase toda patente é assim.` });
  return { title: `Patente de ${I.y}`, top: papel(G, I), items: it };
};
CE.verInv = verInv;
const itInv = (G, I) => ({ icon: tema(I).ic, t: nome(I), s: `${I.y} · ${SIT(G, I)}`, go: true, hot: !I.au && !!I.cp && !I.cp[3] && G.year - I.cp[2] < 3, fn: () => UI().push(verInv(I.i)) });
// na tela do laboratório ficam a que pede decisão, a última e as que deram certo; a pasta guarda todas
const vitrine = (G, L, n) => (L.length <= n + 1 ? L : L.map((I, i) => [I, (itInv(G, I).hot ? 100 : 0) + (i === 0 ? 50 : 0) + (I.T || 0) * 10 - i * 0.1]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]));
const verPasta = () => { const G = B.G; if (!tem(G)) return null; const M = minhas(G).slice().reverse(), F = G.ce.l.filter(I => I.au).slice().reverse(); return { title: 'Patentes', items: (M.length ? [{ h: 'Com a sua assinatura', r: String(M.length) }, ...M.map(I => itInv(G, I))] : []).concat(F.length ? [{ h: 'Da família', r: String(F.length) }, ...F.map(I => itInv(G, I))] : []) }; };
const passo = (G, p) => {
  if (p.t === 's') return p.f === 0 ? 'Escolhendo outra hipótese' : p.f === 1 ? `${(p.ja || []).length + 1}ª hipótese, em teste` : 'Deu certo. Falta publicar';
  return p.pr < 30 ? 'Ainda é um rabisco' : p.pr < 72 ? 'Já é um protótipo' : 'Falta pouco';
};
const verLab = CE.view = () => {
  const G = B.G, s = tem(G) ? G.ce : null, p = s && s.p, it = [], a = G.me.age;
  let top = '', mount = null;
  if (p) {
    const an = anosFalta(G, p), pct = p.t === 's' && p.f !== 2 ? Math.min(55, (p.hp || 0) * 0.55) : p.pr, D = p.t === 's' && p.f !== 2;
    top = `<section class="ce-b"><div class="ce-pap">${FO.fig(dados(G, Object.assign({ y: G.year }, p)), fase(p))}</div><h4>${esc(D ? X.SERIO[p.a].t : cap(nomeA(p)))}</h4><p>${esc(D ? (p.f === 0 ? 'A última hipótese caiu. O quadro está em branco.' : hip(p.a, p.b)[1] + '.') : base(p).s)}</p>${barra(pct, 'Andamento')}<p class="ce-st">${esc(passo(G, p))} · ${an === 1 ? 'falta cerca de um ano' : `faltam uns ${an} anos`}${p.fa ? ' · sem verba, anda devagar' : ''}</p></section>`;
    if (p.inc) it.push({ icon: X.ACASO[p.inc.k].ic, t: acH(G, s, p), s: 'Precisa da sua decisão', hot: true, go: true, fn: () => UI().act(() => decide(G)) });
    if (p.t === 's' && p.f === 0) it.push({ icon: '🔬', t: 'Escolher a próxima hipótese', s: 'O quadro está esperando', hot: true, go: true, fn: () => UI().act(() => outraHip(G)) });
    if (p.df === 1) it.push({ h: 'O teste mostrou um defeito' }, { note: `${esc(cap(base(p).d))}.` }, { icon: '🔧', t: 'Consertar', s: 'Fica melhor e demora mais', fn: () => UI().act(() => defeito(G, 0)) }, { icon: '✨', t: 'Dizer que é de propósito', s: 'Vai assim para a patente', fn: () => UI().act(() => defeito(G, 1)) });
    const u = B.used('ce_trab'); if (it.length) it.push({ h: 'Na bancada' });
    it.push({ icon: LUG[p.l].ic, t: 'Trabalhar no projeto', s: u >= 2 ? 'Este ano já rendeu o que podia' : `${cap(no(G, p))}${u ? ' · mais uma vez este ano' : ''}`, r: null, dis: u >= 2 || (p.t === 's' && p.f === 0), fn: () => UI().act(() => trabalha(G)) });
    it.push({ icon: '👀', t: 'Mostrar para alguém', s: B.used('ce_most') ? 'Este ano já ouviram tudo' : 'Opinião sincera, uma vez por ano', dis: !!B.used('ce_most') || !gente(G, 4).length, fn: () => UI().act(() => mostra(G)) });
    if (!(p.t === 's' && p.f !== 2)) it.push({ icon: '🏷️', t: 'Batizar', s: p.nm ? 'Trocar de nome outra vez' : 'O nome é seu, se quiser outro', fn: () => UI().act(() => batiza(G, p)) });
    it.push({ icon: '📦', t: 'Largar o projeto', s: 'Vai para uma caixa', fn: () => UI().act(() => larga(G)) });
  } else {
    if (!SEL) SEL = sorteiaSel(G);
    top = rolos(G); mount = montaRolos;
    it.push({ icon: '🎲', t: 'Sortear outra ideia', s: 'São mais de duas mil combinações', fn: () => { SEL = sorteiaSel(G); UI().refresh(); } });
    it.push({ h: 'Inventar isto' });
    lugares(G).forEach(l => it.push({ icon: LUG[l].ic, t: cap(LUG[l].no(G)), s: LUG[l].s(G), r: l === 'gar' ? B.fmt(P(custo({ l, c: SEL.c }))) + '/ano' : null, fn: () => UI().act(() => comeca(G, l)).then(topo) }));
    if (s && s.hp && a >= 12) it.push({ icon: '🕯️', t: `Terminar o projeto de ${s.hp.de[0].split(' ')[0]}`, s: `${nome(s.hp)}, debaixo da lona desde ${s.hp.y1}`, hot: true, fn: () => UI().act(() => herda(G)).then(topo) });
    if (podeSerio(G)) it.push({ h: 'Ou então' }, { icon: '🔬', t: 'Fazer pesquisa séria', s: 'Seca, água, energia, plástico, vacina', go: true, fn: () => UI().push(verSerio) });
    else if (a >= 18) it.push({ note: 'Com um diploma da faculdade, dá para fazer também pesquisa séria.' });
  }
  const M = minhas(G).slice().reverse(), F = s ? s.l.filter(I => I.au).slice().reverse() : [];
  if (!p && M.length >= 3) it.push({ note: `Com ${M.length} patentes, ninguém espera pouca coisa de você: a próxima demora mais, e tem mais chance de dar certo.` });
  const V = vitrine(G, M, 4), R = M.length > V.length ? [] : vitrine(G, F, 6 - V.length), resto = M.length + F.length - V.length - R.length;
  if (M.length) it.push({ h: 'Com a sua assinatura', r: String(M.length) }, ...V.map(I => itInv(G, I)));
  if (R.length) it.push({ h: 'Patentes da família', r: String(F.length) }, ...R.map(I => itInv(G, I)));
  if (resto > 0) it.push({ icon: '🗂️', t: 'Abrir a pasta inteira', s: `Mais ${resto} ${resto === 1 ? 'patente' : 'patentes'}${F.length > R.length && !R.length ? ', com as da família' : ''}`, go: true, fn: () => UI().push(verPasta) });
  if (!M.length && !F.length && !p) it.push({ note: 'Quase toda patente custa mais do que rende. Uma em muitas muda o mundo. Leva de dois a dez anos.' });
  return { title: a < 18 ? 'Mesa de invenções' : 'Laboratório', top, items: it, mount };
};
B.addMenu('acts', { id: 'ce_lab', order: 47, min: 12, grupo: 'passa', cond: G => !!G.me && !fora(G),
  item: G => { const s = tem(G) ? G.ce : null, p = s && s.p, q = p && (p.inc || p.df === 1 || (p.t === 's' && p.f === 0)); return { icon: '🧪', t: G.me.age < 18 ? 'Mesa de invenções' : 'Laboratório', s: p ? (p.inc ? acH(G, s, p) : p.df === 1 ? 'O teste mostrou um defeito' : p.t === 's' && p.f === 0 ? 'A hipótese caiu. E agora?' : `${p.t === 's' && p.f !== 2 ? X.SERIO[p.a].t : nome(p)} · ${baixo(passo(G, p))}`) : 'Junte um problema, um princípio e uma mania', go: true, hot: !!q, busca: 'ciencia inventar invencao patente pesquisa cientista garagem laboratorio inventor premio bobel experimento', fn: () => UI().push(verLab) }; } });
B.addMenu('me', { id: 'ce_me', order: 59, prison: true, cond: G => tem(G) && G.ce.l.length > 0, item: G => { const n = minhas(G).length, f = G.ce.l.length - n; return { icon: '📜', t: 'Patentes', s: n ? `${n} com a sua assinatura${(G.ce.bb || []).length ? ' · Prêmio Bobel' : ''}` : `${f} da família`, go: true, busca: 'patente invencao laboratorio ciencia bobel', fn: () => UI().push(verPasta) }; } });

// ======================================================================
// OUTRA GERAÇÃO
// ======================================================================
const herda = G => {
  const s = st(G), h = s.hp; if (!h || s.p) return null; const q = h.de; s.hp = null;
  const o = Object.assign({}, h, { l: G.me.age < 18 ? 'qua' : 'gar', y: G.year, n: 0, inc: null, ua: [], ini: [q[0], q[1]], pr: Math.min(85, h.pr) }); ['de', 'y1', 'co', 'es', 'cs', 'fa'].forEach(k => delete o[k]);
  if (o.t === 's') { if (podeSerio(G)) o.l = 'uni'; }
  s.p = o; B.stat('hap', 3);
  return { t: fp('her', [c => `Você achou o caderno de ${c.q}. Na última página estava escrito "falta só" e mais nada. ${c.Nc} voltou para a bancada.`, c => `Debaixo da lona estava ${c.N}, do jeito que ${c.q} deixou, com a xícara do lado. Você lavou a xícara e continuou.`, c => `As anotações de ${c.q} têm uma seta que diz "aqui!!!". Você começou por ali.`])(Object.assign(ctx(G, o), { q: q[0].split(' ')[0] })), icon: '🕯️', keep: true };
};
B.on('newLife', (G, leg, old) => {
  if (!G) return; SEL = null;
  const o = leg && old && old.ce; if (!o || !Array.isArray(o.l) || (!o.l.length && !o.p && !o.hp)) { delete G.ce; return; }
  const s = G.ce = { v: 1, k: o.k || 0, p: null, l: [], g: {} }, eu = [B.name(old.me), old.me.g], vivo = new Set(((old.fu && old.fu.l) || []).map(a => a[0]));
  s.l = o.l.map(I => { const J = JSON.parse(JSON.stringify(I)); if (!J.au) J.au = eu; J.u = (J.u || []).slice(-3); if (J.m == null || (J.m !== 'gav' && J.T == null)) J.m = 'gav'; if (J.co) J.co = J.co.slice(0, 2); delete J.ug; return J; });
  if (s.l.length > 9) { const L = s.l.slice().sort((a, b) => (vivo.has('ce' + b.i) - vivo.has('ce' + a.i)) || ((b.T || 0) - (a.T || 0)) || b.y - a.y).slice(0, 9); s.l = s.l.filter(I => L.includes(I)); }
  const p = o.p && o.p.pr >= 12 ? o.p : null;
  if (p) { s.hp = JSON.parse(JSON.stringify(p)); s.hp.de = eu; s.hp.y1 = old.year; } else if (o.hp) s.hp = o.hp;
}, 60);
if (B.sys.heirloom && B.sys.heirloom.cands) { const HL = B.sys.heirloom, c0 = HL.cands; HL.cands = (G, leg) => { const out = c0(G, leg); try { if (tem(G) && (G.ce.bb || []).length) { const b = G.ce.bb[0], I = acha(G, b[1]), n = 'medalha do Prêmio Bobel'; if (I) { out.push({ score: 88, y: b[0], n: `Medalha do Prêmio Bobel de ${G.me.first}`, nl: `${n} de ${G.me.first}`, b: n, a: 'a', icon: '🏅', v: 9000, q: 'já serviu de peso de porta e de assunto em todos os natais' }); out.sort((x, y) => y.score - x.score); } } } catch (e) { console.error('ciência', e); } return out; }; }

// a saga antiga do inventor não começa para quem já tem laboratório
{ const e = B.EVENTS.find(x => x.id === 's_inventor_1'); if (e) { const c0 = e.cond; e.cond = G => !(tem(G) && (G.ce.p || minhas(G).length)) && (!c0 || c0(G)); } }

// o popup nasce com texto simples (é o que fica salvo); o desenho entra na hora de mostrar
const ILUS = {
  ce_env: (G, c, t) => { const I = acha(G, c.i); return I ? `<div class="ce-pap ce-env">${FO.fig(dados(G, I), 3)}<b>${esc(nome(I))}</b></div><p>${esc(t)}</p>` : ''; }
};
const pop0 = B.popup;
B.popup = function (def) { const f = def && def.ev && ILUS[def.ev]; if (f && !def.html) { try { const h = f(B.G, def.ctx || {}, def.text); if (h) { def.html = h; def.icon = ''; } } catch (e) { console.error('ciência', e); } } return pop0.apply(this, arguments); };

// ======================================================================
// DESPEDIDA E CONQUISTAS
// ======================================================================
B.DEATH.push({ id: 'ciencia', order: 32, html: G => {
  try {
    const M = minhas(G), p = tem(G) && G.ce.p; if (!M.length && !(p && p.pr >= 12)) return '';
    const I = M.slice().sort((a, b) => ((b.T == null ? -1 : b.T) - (a.T == null ? -1 : a.T)) || b.q - a.q)[0], bb = (G.ce.bb || [])[0];
    const f = I ? `<div class="ce-pap">${FO.fig(dados(G, I), 3)}</div><p><b>${esc(cap(nomeA(I)))}</b>, ${I.y}. ${esc(I.T >= 2 && !(I.yf && G.year >= I.yf) ? 'Continua por aí, na casa de gente que não sabe quem inventou.' : I.T === 0 ? 'Ninguém entendeu. Ainda.' : I.m === 'gav' ? 'Está na gaveta. Alguém vai abrir.' : 'Tem quem use até hoje.')}</p>` : '';
    return `<div class="ce-death"><h3>📜 Com a sua assinatura</h3>${f}${bb ? '<p>🏅 Prêmio Bobel de ' + bb[0] + '</p>' : ''}${M.length > 1 ? `<p class="ce-df">Mais ${M.length - 1} ${M.length === 2 ? 'patente' : 'patentes'} na pasta.</p>` : ''}${p && p.pr >= 12 ? `<p class="ce-df">Na bancada ficou ${esc(nomeA(p))}, pela metade${B.kids().length ? '. Tem quem termine' : ''}.</p>` : ''}</div>`;
  } catch (e) { console.error('ciência', e); return ''; }
} });
{ const AC = B.sys.ach; if (AC && AC.ALL) [
  ['ce_pat', '📜', 'Patente na parede', 'Registre a sua primeira invenção', G => minhas(G).length >= 1],
  ['ce_cinco', '🔩', 'Parafuso que sobrou', 'Registre cinco invenções na mesma vida', G => minhas(G).length >= 5],
  ['ce_moda', '🌍', 'Todo mundo tem', 'Veja uma invenção sua virar moda', G => minhas(G).some(I => I.T >= 2 && I.ys <= G.year)],
  ['ce_her', '🕯️', 'Falta só', 'Termine o projeto que outra geração começou', G => minhas(G).some(I => I.ini)],
  ['ce_bobel', '🏅', 'Cinco da manhã', 'Receba o Prêmio Bobel', G => tem(G) && (G.ce.bb || []).length > 0]
].forEach(([id, icon, n, d, chk]) => { if (!AC.ALL.some(a => a.id === id)) AC.ALL.push({ id, icon, n, d, chk, death: false }); }); }

B.css(`
.ce-b{margin:4px 0 12px;padding:14px 12px 12px;border-radius:var(--r);background:var(--bg2);border:1px solid var(--line)}
.ce-b h4{margin:10px 0 2px;font:600 20px/1.2 var(--f-t);text-align:center;text-wrap:balance}.ce-b p{margin:0;font-size:15px;line-height:1.4;text-align:center;text-wrap:pretty}
.ce-rs{display:flex;align-items:stretch;gap:2px}.ce-r{flex:1;display:flex;flex-direction:column;text-align:center}.ce-r small{font-size:12px;font-weight:700;color:var(--tx2);margin-bottom:2px}
.ce-ar{height:40px;font-size:14px;color:var(--tx2);border-radius:12px}.ce-ar:active{background:var(--line)}
.ce-op{flex:1;min-height:112px;padding:8px 4px;border-radius:16px;background:var(--card);border:2px solid var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px}
.ce-op i{font-style:normal;font-size:34px;line-height:1.1}.ce-op span{font-size:13px;font-weight:700;line-height:1.2;hyphens:auto}
.ce-mais{align-self:center;font:600 18px var(--f-t);color:var(--tx2);width:12px;text-align:center}
.ce-id{min-height:104px;margin-top:2px;padding-top:6px;border-top:1px dashed var(--line)}
.ce-pap{border-radius:10px;background:#f6f0df;color:#2b2420;padding:4px 6px;border:1px solid #d9cfb4;overflow:hidden}.ce-pap svg{display:block;width:100%;height:auto}
.ce-env{margin:0 auto 12px;max-width:264px}.ce-env b{display:block;text-align:center;font:700 17px Georgia,serif;padding:0 6px 8px;text-transform:uppercase;letter-spacing:.02em}
.ce-folha{margin:4px 0 12px;border-radius:4px;overflow:hidden;box-shadow:0 1px 0 #cfc4a6,0 8px 20px rgba(30,20,0,.22)}.ce-folha svg{display:block;width:100%;height:auto}
.ce-mt{height:9px;margin:10px 0 6px;border-radius:9px;background:var(--line);overflow:hidden}.ce-mt i{display:block;height:100%;border-radius:9px;background:var(--teal)}
.ce-b .ce-st{font-size:13px;color:var(--tx2);font-weight:700}
.ce-bt{display:block;width:100%;min-height:44px;margin:0 0 4px;border-radius:14px;border:2px solid var(--line);font-weight:700;font-size:15px}
.ce-tl{list-style:none;margin:0 0 8px;padding:0 4px}.ce-tl li{display:flex;gap:10px;padding:7px 0;border-top:1px solid var(--line);font-size:14.5px;line-height:1.4}.ce-tl li:first-child{border-top:0}.ce-tl b{flex:none;width:40px;color:var(--tx2);font-variant-numeric:tabular-nums}
.ce-med{display:block;width:104px;height:auto;margin:0 auto 10px}.ce-h{margin:12px 0 4px;font:600 16px var(--f-t)}
.ce-pl{list-style:none;margin:0;padding:0;font-weight:400}.ce-pl li{display:flex;align-items:center;gap:10px;padding:5px 0;font-size:15px;line-height:1.35}.ce-pl p{margin:0!important;text-align:left}.ce-av{flex:none;width:42px;height:42px;border-radius:50%;overflow:hidden;display:grid;place-items:center;font-size:24px;background:var(--bg2)}.ce-av svg{width:100%;height:100%}
.m-x .ce-pe{margin:10px 0 0;font-size:14px;color:var(--tx2)}.m-x .ce-folha,.m-x .ce-pap,.m-x .ce-pl,.m-x .ce-tl{white-space:normal}
.ce-death{width:100%;max-width:100%;box-sizing:border-box;margin:4px 0 14px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);text-align:left}.ce-death h3{margin:0 0 8px;font:600 17px var(--f-t)}.ce-death p{margin:8px 0 0;font-size:14.5px;line-height:1.4}.ce-death .ce-df{font-size:13px;opacity:.8}
`);
Object.assign(CE, { st, minhas, comeca, destina, lanca, deposita, anoMundo, salva, plateia, premia, sorteiaSel, resolve, sel: v => (SEL = v || SEL) });
})();
