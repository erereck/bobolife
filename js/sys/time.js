/* BoboLife — Time do coração: um clube (paródia) pra vida inteira. Batismo na família, a temporada no diário (título, vice,
   rebaixamento, acesso, clássico, fila), a tela "Meu time" em Ações (estádio, camisa, sócio-torcedor, clássico no bar, zoar o
   amigo rival), filhos que herdam o time (ou não), legado entre gerações e o jogador profissional que veste a camisa do rival.
   Prefixo tc_, estado em G.tc. Carregar depois de cidades.js, travel.js, special.js, royal.js e dos eventos: usa B.sys.cidades,
   B.sys.travel e G.career.fb quando existem, e funciona sem eles. Nada no núcleo muda: os eventos de torcida que já existem
   ganham o nome do seu time por wrapper em tempo de execução (rz_churrasco_futebol, rz_ubobo_cardapio, tn_jantar_sogros,
   tn_aparelho, ol_ultimas_vontades, md_bobolexa, md_roupa, sc_tec_churrasco, s_churrasco_3, pt_papagaio_hino, tr_madrugada,
   x_classico e a_tatuagem). Popups do pacote: no máximo 1 a cada 6 anos (casa dividida na infância, virar casaca na adolescência). */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const TC = B.sys.time = {};
const esc = s => B.esc(String(s ?? ''));
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const S = (k, d) => B.stat(k, d);
const cap = s => { s = String(s || ''); return s ? s[0].toUpperCase() + s.slice(1) : s; };
const gp = (p, m, f) => (p && p.g === 'f' ? f : m);
const g = (m, f) => B.g(m, f);
const o = () => B.o();
const joinE = a => (a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const UI = () => B.ui;

// ======================================================================
// os times (todos inventados: nome, cores, mascote e estádio)
// n nome completo · s nome curto · i ícone · m mascote (com artigo) · st estádio · sz g gigante | m médio | p pequeno
// rv rival · c cidades-sede (cidades.js) · r região · d0 divisões possíveis no começo da vida · bo time da Bobônia
// ======================================================================
const TEAMS = {
  bobense: { n: 'Sociedade Esportiva Bobense', s: 'Bobense', i: '🦫', cor: 'verde e branco', m: 'a Capivara Verdinha', st: 'Estádio Capivarão', sz: 'g', rv: 'garoa', c: ['São Paulo', 'Santos'], r: 'Sudeste', d0: 'A' },
  garoa: { n: 'Garoa Futebol Clube', s: 'Garoa', i: '☂️', cor: 'cinza e branco', m: 'o Guarda-Chuva Valente', st: 'Estádio do Chuvisco', sz: 'g', rv: 'bobense', c: ['São Paulo', 'Santos'], r: 'Sudeste', d0: 'A' },
  regatas: { n: 'Clube de Regatas Bobo', s: 'Regatas', i: '🚣', cor: 'vermelho e preto', m: 'o Remador Bigodudo', st: 'Estádio da Lagoa', sz: 'g', rv: 'bobofogo', c: ['Rio de Janeiro', 'Niterói'], r: 'Sudeste', d0: 'A' },
  bobofogo: { n: 'Bobofogo Futebol Clube', s: 'Bobofogo', i: '🔥', cor: 'preto e branco', m: 'o Fósforo Riscado', st: 'Estádio do Isqueiro', sz: 'g', rv: 'regatas', c: ['Rio de Janeiro', 'Niterói'], r: 'Sudeste', d0: 'A' },
  cruzeiro: { n: 'Cruzeiro do Sul Bobo', s: 'Cruzeiro do Sul', i: '🦉', cor: 'azul e branco', m: 'a Coruja Estrelada', st: 'Estádio Constelação', sz: 'g', rv: 'paodequeijo', c: ['Belo Horizonte', 'Juiz de Fora', 'Uberlândia'], r: 'Sudeste', d0: 'A' },
  paodequeijo: { n: 'Grêmio Recreativo Pão de Queijo', s: 'Pão de Queijo', i: '🧀', cor: 'amarelo e marrom', m: 'o Pão de Queijo de Chuteira', st: 'Estádio do Forno', sz: 'm', rv: 'cruzeiro', c: ['Belo Horizonte', 'Juiz de Fora', 'Uberlândia'], r: 'Sudeste', d0: 'AAB' },
  inter: { n: 'Internacional de Bobópolis', s: 'Inter de Bobópolis', i: '🐦', cor: 'vermelho e branco', m: 'o Quero-Quero Brabo', st: 'Estádio do Minuano', sz: 'g', rv: 'tapetao', c: ['Porto Alegre', 'Pelotas'], r: 'Sul', d0: 'A' },
  tapetao: { n: 'Grêmio Tapetão', s: 'Tapetão', i: '⚖️', cor: 'azul e cinza', m: 'o Advogado de Gravata', st: 'Estádio do Recurso', sz: 'm', rv: 'inter', c: ['Porto Alegre', 'Pelotas'], r: 'Sul', d0: 'B' },
  bobolandia: { n: 'Sport Club Bobolândia', s: 'Bobolândia', i: '🦀', cor: 'vermelho e amarelo', m: 'o Caranguejo Elétrico', st: 'Estádio do Mangue', sz: 'm', rv: 'maracatu', c: ['Recife', 'Caruaru', 'Petrolina'], r: 'Nordeste', d0: 'B' },
  maracatu: { n: 'Maracatu Futebol Clube', s: 'Maracatu', i: '🥁', cor: 'azul e laranja', m: 'o Boneco Gigante Goleador', st: 'Estádio do Frevo', sz: 'm', rv: 'bobolandia', c: ['Recife', 'Caruaru', 'Petrolina'], r: 'Nordeste', d0: 'AB' },
  acaraje: { n: 'Esporte Clube Acarajé', s: 'Acarajé', i: '🦐', cor: 'laranja e branco', m: 'o Camarão Sambista', st: 'Estádio do Tabuleiro', sz: 'm', rv: 'dende', c: ['Salvador', 'Feira de Santana', 'Itabuna'], r: 'Nordeste', d0: 'AB' },
  dende: { n: 'Dendê Atlético Clube', s: 'Dendê', i: '🌴', cor: 'amarelo e vermelho', m: 'o Coqueiro Dançarino', st: 'Estádio do Coqueiral', sz: 'm', rv: 'acaraje', c: ['Salvador', 'Feira de Santana', 'Itabuna'], r: 'Nordeste', d0: 'AB' },
  paysandobo: { n: 'Paysandobo Sport Club', s: 'Paysandobo', i: '🐬', cor: 'azul-celeste e branco', m: 'o Boto Cor-de-Rosa', st: 'Estádio do Açaizal', sz: 'm', rv: 'remelexo', c: ['Belém', 'Macapá'], r: 'Norte', d0: 'B' },
  remelexo: { n: 'Clube do Remelexo', s: 'Remelexo', i: '🐊', cor: 'azul-marinho e branco', m: 'o Jacaré Remador', st: 'Estádio do Remanso', sz: 'm', rv: 'paysandobo', c: ['Belém', 'Macapá'], r: 'Norte', d0: 'BB' },
  vilanova: { n: 'Vila Nova Boba Futebol Clube', s: 'Vila Nova Boba', i: '🌾', cor: 'vermelho e branco', m: 'o Tatu-Canastra', st: 'Estádio do Cerrado', sz: 'p', rv: 'pequi', c: ['Goiânia', 'Palmas'], r: 'Centro-Oeste', d0: 'B' },
  pequi: { n: 'Pequi Esporte Clube', s: 'Pequi', i: '🟡', cor: 'verde e amarelo-pequi', m: 'o Caroço de Pequi', st: 'Estádio do Caroço', sz: 'p', rv: 'vilanova', c: ['Goiânia', 'Palmas'], r: 'Centro-Oeste', d0: 'BC' },
  pinhao: { n: 'Atlético Pinhão', s: 'Pinhão', i: '🌰', cor: 'verde-musgo e marrom', m: 'o Pinhão de Cachecol', st: 'Estádio da Geada', sz: 'm', rv: 'vina', c: ['Curitiba', 'Londrina'], r: 'Sul', d0: 'AB' },
  vina: { n: 'Vina Esporte Clube', s: 'Vina', i: '🌭', cor: 'branco e mostarda', m: 'a Salsicha Veloz', st: 'Estádio do Cachorro-Quente', sz: 'p', rv: 'pinhao', c: ['Curitiba', 'Londrina'], r: 'Sul', d0: 'C' },
  bobofc: { n: 'Bobo Futebol Clube', s: 'Bobo FC', i: '🃏', cor: 'amarelo e azul', m: 'o Bobo da Corte', st: 'Campo do Bobão', sz: 'p', rv: 'ypiranguinha', c: [], r: '', d0: 'C' },
  ypiranguinha: { n: 'Clube Atlético Ypiranguinha', s: 'Ypiranguinha', i: '🦗', cor: 'branco e vinho', m: 'o Grilo Desafinado', st: 'Estádio do Grilo', sz: 'p', rv: 'bobofc', c: ['Campinas', 'Ribeirão Preto'], r: 'Sudeste', d0: 'C' },
  realbo: { n: 'Real Bobônia Futebol Clube', s: 'Real Bobônia', i: '🦢', cor: 'roxo e dourado', m: 'o Cisne de Coroa', st: 'Estádio Real de Sua Majestade', sz: 'g', rv: 'plebeu', c: [], r: '', d0: 'A', bo: 1 },
  plebeu: { n: 'Plebeu Futebol Clube', s: 'Plebeu', i: '🕊️', cor: 'cinza e verde', m: 'o Pombo da Praça', st: 'Campo da Praça', sz: 'm', rv: 'realbo', c: [], r: '', d0: 'AB', bo: 1 }
};
const IDS = Object.keys(TEAMS);
const BR_IDS = IDS.filter(k => !TEAMS[k].bo);
const BO_IDS = IDS.filter(k => TEAMS[k].bo);
const CLASS = {
  'bobense|garoa': 'Clássico do Guarda-Chuva', 'bobofogo|regatas': 'Clássico do Fósforo Molhado', 'cruzeiro|paodequeijo': 'Clássico do Cafezinho',
  'inter|tapetao': 'Clássico do Chimarrão', 'bobolandia|maracatu': 'Clássico do Frevo', 'acaraje|dende': 'Clássico do Tabuleiro',
  'paysandobo|remelexo': 'Clássico do Açaí', 'pequi|vilanova': 'Clássico do Cerrado', 'pinhao|vina': 'Clássico da Geada',
  'bobofc|ypiranguinha': 'Clássico da Várzea', 'plebeu|realbo': 'Clássico da Coroa'
};
const isT = k => !!(k && TEAMS[k]);
const nm = k => (TEAMS[k] ? TEAMS[k].s : '');
const rv = k => (TEAMS[k] ? TEAMS[k].rv : '');
const clName = k => CLASS[[k, rv(k)].sort().join('|')] || 'clássico';
const SZV = { g: 1, m: 0.5, p: 0 };
const SIZEW = { g: 'gigante', m: 'time médio', p: 'time pequeno' };
// mascote com artigo: "o Fósforo Riscado" → "ao Fósforo Riscado", "do Fósforo Riscado"; gênero do mascote (carregado/carregada)
const mG = k => (TEAMS[k].m.startsWith('a ') ? 'a' : 'o');
const mDo = k => (mG(k) === 'a' ? 'da ' : 'do ') + TEAMS[k].m.slice(2);
const mAo = k => (mG(k) === 'a' ? 'à ' : 'ao ') + TEAMS[k].m.slice(2);
// competições: [artigo, nome]
const COMP = { b: ['o', 'Bobrasileirão'], c: ['a', 'Copa do Bobrasil'], l: ['a', 'Libertabobos'], r: ['a', 'Liga Real'], rc: ['a', 'Taça da Coroa'], p: ['o', 'Título em campo'] };
const doC = k => (COMP[k][0] === 'o' ? 'do ' : 'da ') + COMP[k][1];
const oC = k => COMP[k][0] + ' ' + COMP[k][1];
const divN = (k, d) => (TEAMS[k] && TEAMS[k].bo ? (d === 'A' ? 'Liga Real' : 'Segunda Divisão Real') : 'Série ' + (d || 'A'));
const ORD = ['', 'primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta', 'sétima', 'oitava'];
const ordF = n => ORD[n] || n + 'ª';

// probabilidades por ano (time grande ganha mais)
const PT = { g: 0.05, m: 0.018, p: 0.005 };
const PV = { g: 0.07, m: 0.03, p: 0.008 };
const PC = { g: 0.04, m: 0.028, p: 0.012 };
const PR = { g: 0.02, m: 0.07, p: 0.16 };
const PR2 = { g: 0.01, m: 0.04, p: 0.09 };
const PA = { B: { g: 0.7, m: 0.32, p: 0.16 }, C: { g: 0.8, m: 0.38, p: 0.2 } };
const PE = { g: 0.22, m: 0.15, p: 0.05 };
const TICKET = { g: 120, m: 70, p: 35 };
const CAM = { g: 350, m: 280, p: 180 };
const SOCIO = { g: 720, m: 480, p: 240 };

// ======================================================================
// estado: G.tc = { v, ok, t (time), by {r, g, n, id} (quem batizou), y0 (desde), self (idade em que escolheu sozinho), al,
//   ant (time anterior), vc (ano em que trocou de time), d (divisão A|B|C), fm (fase -20..20), ul (ano do último título grande
//   do clube, pode ser de antes de você; ausente = nunca), bc (cidade do Bobo FC), tit [[ano, competição, time]], est (estaduais),
//   vic (vices), reb [[ano, time]], ace [[ano, time]], cl [V, E, D], cy/cr/cs (clássico do ano: ano, v|e|d, placar),
//   jg/jv/jd (jogos no estádio, vitórias e derrotas com você lá), cam (camisas), so (sócio desde), fv (paixão 0-100),
//   act (ano da última ação), ln (ano da última linha no diário), pop (ano do último popup), pc (último clube profissional
//   visto), pt (títulos do jogador já contados), fam {g, y0, tit} (gerações da família no time), cd (casa dividida: 1 pendente,
//   2 resolvida), i5 (apresentação feita), top (ano do último título/vice), mt/mr/ma/mp (momentos já gravados), nl (linhas de
//   neto), fp {chave: [frases usadas]}, yk {y, k} (o que aconteceu no ano) }
// NPC: p.tc = id do time | '-' (não liga pra futebol); p.tcB (batismo contado), p.tcK (já decidiu aos 7), p.tcF (o que decidiu),
//   p.tcL (linha do par já saiu)
// ======================================================================
const norm = s => {
  if (!Array.isArray(s.tit)) s.tit = [];
  if (!Array.isArray(s.reb)) s.reb = [];
  if (!Array.isArray(s.ace)) s.ace = [];
  if (!Array.isArray(s.cl) || s.cl.length !== 3) s.cl = [0, 0, 0];
  if (typeof s.fv !== 'number') s.fv = 50;
  if (!s.d || !/^[ABC]$/.test(s.d)) s.d = 'A';
  return s;
};
const S0 = G => (G && G.tc && typeof G.tc === 'object' ? G.tc : null);
const st = (G = B.G) => { if (!G.tc || typeof G.tc !== 'object') G.tc = { v: 1 }; return norm(G.tc); };
const myT = (G = B.G) => { const s = S0(G); return s && isT(s.t) ? s.t : null; };

// ======================================================================
// lugar, gente e estado especial
// ======================================================================
const TRv = () => (B.sys && B.sys.travel) || null;
const CDv = () => (B.sys && B.sys.cidades) || null;
const bornK = G => { const t = TRv(); try { if (t && t.born) return t.born(G); } catch (e) { } return (G.flags && G.flags.tr_born) || G.country; };
const fora = G => { const t = TRv(); try { if (t && t.abroad) return !!t.abroad(G); } catch (e) { } return false; };
const natal = G => (G.cd && G.cd.natal) || G.city;
const regiao = c => { const cd = CDv(); const f = cd && cd.info ? cd.info(c) : null; return f ? f.r : ''; };
const emC = c => { const cd = CDv(); return cd && cd.em ? cd.em(c) : 'em ' + c; };
const elig = G => { const b = bornK(G); return b === 'BR' || b === 'BO'; };
const livre = G => !!G && !!G.me && !G.dead && !G.prison && !B.away();
const quem = p => `${gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${B.first(p)}`;
const doQ = p => `d${gp(p, 'o', 'a')} ${quem(p)}`;
const torc = p => gp(p, 'torcedor', 'torcedora');
const byNpc = (G, s) => { const id = s && s.by && s.by.id; if (!id) return null; const p = B.npc(id); return p && p.alive && !p.away ? p : null; };
const byName = s => { if (!s || !s.by) return ''; const r = B.relName({ rel: s.by.r, g: s.by.g }).toLowerCase(); return `${s.by.g === 'f' ? 'pela' : 'pelo'} ${r} ${s.by.n}`; };
const rivalFriend = G => { const k = myT(G); if (!k) return null; return B.friends().find(p => !p.away && p.age >= 6 && p.tc === rv(k)) || null; };
const parceiros = G => { const k = myT(G); if (!k) return []; return B.friends().filter(p => !p.away && p.age >= 6 && p.tc === k); };
const say = (G, s, t, c, force) => { if (!t) return false; if (!force && s.ln === G.year) return false; s.ln = G.year; B.log(t, c || ''); return true; };

// frase ainda não usada nesta vida entre as que servem agora (cada template pode devolver vazio quando não se aplica)
const pickT = (s, key, arr, args) => {
  const outs = arr.map(f => { try { return f.apply(null, args); } catch (e) { return ''; } });
  const idx = outs.map((v, i) => (v ? i : -1)).filter(i => i >= 0);
  if (!idx.length) return '';
  if (!s.fp || typeof s.fp !== 'object') s.fp = {};
  let u = Array.isArray(s.fp[key]) ? s.fp[key] : [];
  let free = idx.filter(i => !u.includes(i));
  if (!free.length) { u = []; free = idx; }
  const i = B.fresco ? B.fresco('tc_' + key, free) : B.pick(free); u.push(i); s.fp[key] = u.slice(-10);
  return outs[i];
};
// linha sorteada só quando o ano ainda não tem linha do time (senão a frase seria "gasta" sem aparecer)
const sayP = (G, s, key, arr, args, c) => (s.ln === G.year ? false : say(G, s, pickT(s, key, arr, args), c));

// ======================================================================
// sorteio de time (o time da cidade tem mais chance; gigante tem torcida no país inteiro)
// ======================================================================
const W0 = { g: 6, m: 1.2, p: 0.3 };
const pickTeam = (G, ex = []) => {
  const exS = new Set(ex);
  if (bornK(G) === 'BO') { const l = BO_IDS.filter(k => !exS.has(k)); return l.length ? B.pickW(l, k => (k === 'realbo' ? 6 : 4)) : ''; }
  const city = natal(G), reg = regiao(city), local = BR_IDS.some(k => TEAMS[k].c.includes(city));
  const ids = BR_IDS.filter(k => !exS.has(k));
  if (!ids.length) return '';
  return B.pickW(ids, k => {
    const t = TEAMS[k];
    if (k === 'bobofc') return local ? 0.6 : 5;
    let w = W0[t.sz];
    if (t.c.includes(city)) w += t.sz === 'p' ? 8 : 14;
    else if (reg && t.r === reg) w += t.sz === 'p' ? 0.5 : 3;
    return w;
  });
};
const teamInit = (G, s, k) => {
  const t = TEAMS[k], y = G.year;
  s.d = B.pick(t.d0.split(''));
  s.fm = B.rand(-6, 6);
  s.cl = [0, 0, 0];
  delete s.cy; delete s.cr; delete s.cs;
  if (t.sz === 'g') s.ul = y - B.rand(1, 14);
  else if (t.sz === 'm') { if (B.chance(0.6)) s.ul = y - B.rand(4, 35); else if (B.chance(0.5)) s.ul = y - B.rand(36, 80); else delete s.ul; }
  else if (B.chance(0.25)) s.ul = y - B.rand(20, 80); else delete s.ul;
  if (k === 'bobofc') s.bc = natal(G);
};
const switchTeam = (G, s, k, casaca) => {
  if (!isT(k) || k === s.t) return;
  if (casaca) { s.ant = s.t; s.vc = G.year; }
  s.t = k;
  teamInit(G, s, k);
};
const famTeam = (G, t0) => { const r = Math.random(); if (r < 0.64) return t0; if (r < 0.79) return rv(t0); if (r < 0.92) return pickTeam(G, [t0, rv(t0)]) || t0; return '-'; };
const FAM = ['pai', 'mae', 'avo', 'tio', 'irmao', 'primo'];

// ======================================================================
// batismo: a família escolhe por você
// ======================================================================
const BIRTH = [
  x => `⚽ ${cap(x.q)}, ${x.tq} do ${x.T} desde sempre, deixou no berço um macacãozinho ${x.cor}, dois números maior. Seu primeiro uniforme chegou antes da certidão.`,
  x => `⚽ Na maternidade, ${x.q} pendurou uma flâmula do ${x.T} na porta do quarto. A enfermeira, que torce pro ${x.R}, pediu para a flâmula falar baixo.`,
  x => `⚽ Você ainda nem abria os olhos e ${x.q} já cantava o hino do ${x.T} no seu ouvido. Desafinad${x.bo}, mas com muita fé.`,
  x => `⚽ ${cap(x.q)} registrou você no cartório e, na mesma tarde, no site do ${x.T}, como ${g('torcedor mirim', 'torcedora mirim')}. Prioridades.`,
  x => `⚽ Seu primeiro body tem o escudo do ${x.T} e ${x.M} bordad${x.mg} no peito. Presente ${x.dq}, que não aceitou outra cor.`
];
const setupFamily = (G, birth, fallback) => {
  const s = st(G);
  s.ok = 1;
  const royal = !!G.royal && bornK(G) === 'BO';
  const t0 = royal ? 'realbo' : pickTeam(G);
  if (!t0) return;
  const fam = G.npcs.filter(p => p.alive && FAM.includes(p.rel));
  for (const p of fam) if (p.tc == null) p.tc = royal ? 'realbo' : famTeam(G, t0);
  const cand = fam.filter(p => !p.away && ['pai', 'mae', 'avo'].includes(p.rel) && isT(p.tc));
  let by = cand.length ? B.pickW(cand, p => (p.rel === 'pai' ? 45 : p.rel === 'mae' ? 35 : 20)) : null;
  if (!by && !fallback) { delete s.t; return; }
  s.t = by ? by.tc : t0;
  if (by) s.by = { r: by.rel, g: by.g, n: by.first, id: by.id };
  s.y0 = G.birthYear || G.year;
  s.fv = B.rand(30, 75);
  teamInit(G, s, s.t);
  s.fam = { g: 1, y0: s.y0, tit: 0 };
  const par = B.npcs(['mae', 'pai']).filter(p => !p.away && isT(p.tc));
  if (!royal && par.length >= 2 && par[0].tc !== par[1].tc && B.chance(0.55)) s.cd = 1;
  if (!birth || !by) return;
  const x = { q: quem(by), dq: doQ(by), tq: torc(by), bo: gp(by, 'o', 'a'), T: nm(s.t), R: nm(rv(s.t)), cor: TEAMS[s.t].cor, M: TEAMS[s.t].m, mg: mG(s.t) };
  let t = royal
    ? `⚽ Por tradição da Casa Real, você foi inscrit${o()} como ${g('sócio honorário', 'sócia honorária')} do Real Bobônia no mesmo dia do registro. O clube mandou um macacão bordado a ouro e ${x.M} fez uma reverência na TV.`
    : pickT(s, 'birth', BIRTH, [x]);
  const other = par.find(p => p !== by && p.tc !== s.t);
  if (other && !royal) t += ` ${cap(quem(other))}, que é do ${nm(other.tc)}, já avisou: a disputa só começou.`;
  B.log(t);
};

// legado: o time passa pra quem continua a família (a não ser que o herdeiro já torcesse pra outro)
const herda = (G, old) => {
  const o0 = old && old.tc && typeof old.tc === 'object' ? old.tc : null;
  if (!o0 || !isT(o0.t)) return false;
  const s = st(G);
  s.ok = 1;
  const kidOld = (old.npcs || []).find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
  const k = kidOld && isT(kidOld.tc) ? kidOld.tc : o0.t, same = k === o0.t;
  s.t = k; s.y0 = G.birthYear || G.year;
  s.fv = kidOld && kidOld.tc === '-' ? B.rand(10, 25) : B.rand(40, 75);
  const parentOld = G.npcs.find(p => !p.alive && (p.rel === 'mae' || p.rel === 'pai') && p.first === old.me.first && p.deathAge === old.me.age);
  if (parentOld) parentOld.tc = o0.t;
  if (same && parentOld) s.by = { r: parentOld.rel, g: parentOld.g, n: parentOld.first, id: parentOld.id };
  if (same) { s.d = /^[ABC]$/.test(o0.d) ? o0.d : 'A'; s.fm = o0.fm || 0; if (o0.ul != null) s.ul = o0.ul; if (o0.bc) s.bc = o0.bc; s.cl = [0, 0, 0]; }
  else teamInit(G, s, k);
  const f0 = o0.fam && typeof o0.fam === 'object' ? o0.fam : { g: 1, y0: old.birthYear, tit: 0 };
  const titOld = (Array.isArray(o0.tit) ? o0.tit : []).filter(x => x && x[2] === o0.t).length;
  s.fam = same ? { g: (f0.g || 1) + 1, y0: f0.y0 || old.birthYear, tit: (f0.tit || 0) + titOld } : { g: 1, y0: s.y0, tit: 0 };
  s.i5 = 1;
  const T = nm(k), pg = parentOld ? gp(parentOld, 'Seu pai', 'Sua mãe') : 'A família';
  const ti = s.fam.tit ? `já deu ${s.fam.tit === 1 ? 'um título' : s.fam.tit + ' títulos'} pra quem veio antes` : '', gi = s.fam.g % 3;
  if (same) B.log(`⚽ ${gi === 0 ? `Ninguém perguntou o seu time. Na ${ordF(s.fam.g)} geração da família torcendo pro ${T}, isso já vem preenchido${ti ? `. O clube ${ti}` : ''}` : s.fam.g > 3 && gi === 1 ? `Tem família que passa adiante a prata da casa. A sua passa o ${T}, e você é a ${ordF(s.fam.g)} geração${ti ? `. O clube ${ti}` : ''}` : `Junto com o sobrenome veio o time: você é a ${ordF(s.fam.g)} geração da família torcendo pro ${T}${ti ? `, que ${ti}` : ''}`}. (Ações → Meu time)`);
  else B.log(`⚽ Você herdou quase tudo da família, menos o time: sempre foi do ${T}${k === rv(o0.t) ? ', o maior rival do ' + nm(o0.t) : ''}. ${pg} levou isso com elegância, quase sempre. (Ações → Meu time)`);
  return true;
};

// saves antigos: o time aparece na primeira virada de ano
const initOld = G => {
  G.tc = { v: 1, ok: 1 };
  if (!elig(G)) return;
  setupFamily(G, false, G.me.age >= 5);
  const s = G.tc;
  if (isT(s.t) && G.me.age >= 5) { s.i5 = 1; say(G, s, `⚽ Desde que se entende por gente, você torce pro ${nm(s.t)}. (Ações → Meu time)`, '', true); }
};

// ======================================================================
// a temporada (só do seu time; simples e coerente)
// ======================================================================
const PLW = ['1 a 0', '2 a 0', '2 a 1', '3 a 1', '3 a 0', '4 a 2', '3 a 2'];
const PLE = ['0 a 0', '1 a 1', '2 a 2'];
const placar = r => (r === 'e' ? B.pick(PLE) : B.pick(PLW));
const rollClassico = (G, s) => {
  if (s.cy === G.year && s.cr) return s.cr;
  const t = TEAMS[s.t], r = TEAMS[t.rv];
  const pw = B.clamp(0.4 + (SZV[t.sz] - SZV[r.sz]) * 0.35 + (s.fm || 0) / 120, 0.12, 0.75);
  const x = Math.random(), cr = x < pw ? 'v' : x < pw + 0.25 ? 'e' : 'd';
  s.cy = G.year; s.cr = cr; s.cs = placar(cr);
  s.cl[cr === 'v' ? 0 : cr === 'e' ? 1 : 2]++;
  return cr;
};
const YK = { tit: '🏆 campeão este ano', lib: '🌎 campeão da Libertabobos', copa: '🏆 campeão da copa', ace: '🎉 subiu de divisão', reb: '🕯️ rebaixado', vice: '🥈 vice' };

const ctx = (G, s, extra) => {
  const k = s.t, t = TEAMS[k], r = TEAMS[t.rv], bo = !!t.bo, by = byNpc(G, s);
  const lg = bo ? 'r' : 'b', cp = bo ? 'rc' : 'c';
  const gigs = BR_IDS.filter(x => TEAMS[x].sz === 'g' && x !== k);
  return Object.assign({
    k, rk: t.rv, T: t.s, R: r.s, cor: t.cor, st: t.st, cn: clName(k), M: t.m, Mc: cap(t.m), mg: mG(k), mdo: mDo(k), mao: mAo(k),
    lgC: doC(lg), lgO: oC(lg), cpN: COMP[cp][1], o: B.o(), a: G.me.age, job: !!G.job && !(B.sys.emprego && B.sys.emprego.aut(G)), royal: !!G.royal && bo,
    n: s.ul == null ? -1 : G.year - s.ul, pl: s.cs || '1 a 0', cr: s.cr, f: rivalFriend(G),
    by, byq: by ? quem(by) : '', bydq: by ? doQ(by) : '', dn: divN(k, s.d), d0: s.d, pos: B.rand(5, 15),
    gig: nm(B.pick(gigs)), emc: emC(G.city), yrs: G.year - (s.y0 || G.birthYear || G.year),
    ua: s.ul == null ? -1 : s.ul - (G.birthYear || G.year),
    neto: B.npcs('neto').filter(p => p.age >= 6)[0] || null
  }, extra || {});
};

// textos da temporada. full = adulto · kid = 5 a 11 anos · meh = pouca paixão · core = núcleo para cela, Marte e exterior
const L = {
  tit: { c: 'good', core: x => `o ${x.T} é campeão ${x.lgC}`,
    full: [
      x => `🏆 O ${x.T} é campeão ${x.lgC}! Você gritou tanto no apito final que o vizinho bateu na parede, e era pra comemorar junto.`,
      x => `🏆 É CAMPEÃO! O ${x.T} levantou a taça ${x.lgC} e você passou a madrugada na rua, rouc${x.o}, abraçando gente que nunca tinha visto.`,
      x => (x.n >= 10 ? `🏆 Acabou a fila! Depois de ${x.n} anos, o ${x.T} é campeão ${x.lgC} e ${x.M} chorou na TV (dentro da fantasia, mas dava pra ver).` : ''),
      x => `🏆 O ${x.T} é campeão ${x.lgC} com gol aos 48 do segundo tempo. Você não viu o gol: estava de olho fechado, negociando com o travessão.`,
      x => (x.job ? `🏆 Campeão ${x.lgC}! No dia seguinte você foi trabalhar com a camisa ${x.cor} e foi recebid${x.o} com aplausos por metade da firma e silêncio pela outra metade.` : ''),
      x => `🏆 O ${x.T} ganhou ${x.lgO}! Você comprou o pôster do time campeão e pendurou do lado da foto da família. Um pouquinho mais alto.`,
      x => (x.royal ? '🏆 O Real Bobônia é campeão da Liga Real! O protocolo manda aplaudir com elegância; você aplaudiu em pé, em cima da cadeira do camarote.' : ''),
      x => `🏆 O ${x.T} é campeão ${x.lgC}! Você tinha prometido raspar a cabeça se isso acontecesse. Passou a semana de boné, negociando.`,
      x => `🏆 Deu ${x.T}! O gol do título foi do reserva do reserva, um rapaz que nem tinha foto no álbum. Você colou uma, desenhada.`,
      x => `🏆 O ${x.T} é campeão ${x.lgC}. Você viu o jogo de pé, atrás do sofá, porque foi assim que o time ganhou da outra vez.`,
      x => `🏆 Título do ${x.T}! No desfile, ${x.M} caiu do trio elétrico, levantou e foi mais aplaudid${x.mg} que o artilheiro.`,
      x => `🏆 O ${x.T} ganhou ${x.lgO}. Um senhor na sua frente enxugava o rosto com a camisa, com um radinho desligado na mão. Vocês não se conheciam. Agora se conhecem.`,
      x => `🏆 O ${x.T} é campeão ${x.lgC}! Às seis da manhã alguém ainda buzinava na sua rua, uma buzina só, já sem muita convicção.`,
      x => `🏆 Campeão! O ${x.T} levou ${x.lgO}, e você ligou para um conhecido que torce pro ${x.R} só para respirar no telefone.`,
      x => `🏆 O ${x.T} é campeão ${x.lgC}! O juiz apitou, e você ficou sem saber o que fazer com as mãos. Aplaudiu a geladeira.`,
      x => `🏆 O ${x.T} é campeão ${x.lgC}! No desfile, o caminhão errou a rua e passou na sua. Você acenou de roupão.`,
      x => `🏆 Título do ${x.T}! Você saiu para comprar pão com a camisa e levou uma hora e meia, de tanto abraço.`,
      x => `🏆 O ${x.T} ganhou ${x.lgO}. O narrador gritou tanto que o fim do grito saiu na rádio do dia seguinte.`
    ],
    kid: [
      x => `🏆 O ${x.T} foi campeão! ${x.by ? cap(x.byq) + ' te pôs nos ombros' : 'Te puseram nos ombros'} pra ver a festa na rua e você ganhou um picolé da cor do time. Melhor dia da vida.`,
      x => `🏆 O ${x.T} foi campeão e a sua casa virou festa: panela batendo, rojão no quintal e você pulando no sofá com autorização.`,
      x => `🏆 O ${x.T} é campeão! Você foi pra escola com a cara pintada de ${x.cor} e a professora deixou, só dessa vez.`
    ],
    meh: [
      x => `🏆 O ${x.T} foi campeão ${x.lgC}. Você soube pelo foguetório das onze da noite e comemorou mesmo assim, por educação.`,
      x => `🏆 O ${x.T} ganhou ${x.lgO}. Você nem viu o jogo, mas no dia seguinte já estava de camisa. Ninguém precisa saber.`
    ] },
  lib: { c: 'good', core: x => `o ${x.T} é campeão da Libertabobos`,
    full: [
      x => `🏆🌎 O ${x.T} É CAMPEÃO DA LIBERTABOBOS! O continente se curvou ${x.mao}. Você dormiu enrolad${x.o} na bandeira.`,
      () => '🏆🌎 Libertabobos! A final foi nos pênaltis, fora de casa, debaixo de vaia. Quando a última bola entrou, você caiu do sofá e ficou no chão rindo por dez minutos.',
      x => `🏆🌎 O ${x.T} conquistou a América! Você mandou "É CAMPEÃO" em todos os grupos do ZapZap, inclusive o do condomínio e um que nem lembrava que existia.`,
      () => '🏆🌎 Campeão da Libertabobos! A cidade parou, a festa durou seis horas e você só voltou pra casa quando o sol nasceu.',
      x => `🏆🌎 O ${x.T} é campeão da Libertabobos! Na volta, o avião da delegação deu duas voltas em cima da cidade. Você acenou nas duas.`,
      x => `🏆🌎 Libertabobos! O ${x.T} ganhou na altitude, com um jogador de linha no gol. Você também ficou sem ar, no sofá.`
    ],
    kid: [x => `🏆🌎 O ${x.T} ganhou a Libertabobos! Você não entendeu direito o que era, mas viu adulto chorando de alegria pela primeira vez.`,
      x => `🏆🌎 O ${x.T} é campeão da Libertabobos! Deixaram você ficar acordad${x.o} até o fim, e no fim você ganhou guaraná à meia-noite. Foi a noite mais comprida da infância.`,
      x => `🏆🌎 O ${x.T} ganhou a América! Você perguntou onde ela ia ficar guardada. Riram, te abraçaram e ninguém respondeu.`] },
  copa: { c: 'good', core: x => `o ${x.T} é campeão da ${x.cpN}`,
    full: [
      x => `🏆 O ${x.T} é campeão da ${x.cpN}! Taça na mão, você foi dormir abraçad${x.o} no travesseiro, de mão dada com a fronha.`,
      x => `🏆 ${x.cpN}! O ${x.T} ganhou a final fora de casa e você ligou pra família só pra gritar "É CAMPEÃO" e desligar.`,
      x => `🏆 O ${x.T} levantou a ${x.cpN} e ${x.M} fez uma dancinha no gramado que viralizou. Você aprendeu a dancinha. Não devia.`,
      x => `🏆 Título da ${x.cpN}! Na final, o goleiro do ${x.T} pegou dois pênaltis e você prometeu dar o nome dele a um filho. Sorte que promessa de final prescreve na segunda-feira.`,
      x => `🏆 O ${x.T} ganhou a ${x.cpN} depois de levar uma surra no primeiro jogo. Você tinha dito “acabou”. Tem áudio.`,
      x => `🏆 ${x.cpN} é do ${x.T}! A torcida invadiu o gramado e levou um pedaço de grama cada um. O seu está num copo, na janela.`,
      x => `🏆 O ${x.T} é campeão da ${x.cpN}. O técnico foi carregado, o presidente foi molhado, e o roupeiro pediu para devolverem as camisas.`,
      x => `🏆 Final da ${x.cpN}: ${x.T} campeão com gol olímpico. O batedor disse que foi de propósito. Repetiu tanto que virou verdade.`,
      x => `🏆 O ${x.T} ganhou a ${x.cpN} nos pênaltis. Você viu as cobranças pelo reflexo do micro-ondas, porque de frente dava azar.`,
      x => `🏆 ${x.cpN} para o ${x.T}! O gol saiu enquanto você abria a porta para a pizza. O entregador viu. Você, não.`,
      x => `🏆 Deu ${x.T} na ${x.cpN}. O capitão ergueu a taça com tanta força que a tampa caiu na arquibancada. Devolveram no dia seguinte, lavada.`,
      x => `🏆 O ${x.T} é campeão da ${x.cpN}! Você usou a mesma meia em todos os jogos. Ela se aposentou com honras, em saco fechado.`,
      x => `🏆 O ${x.T} ganhou a ${x.cpN} com o terceiro goleiro, que também dirige o ônibus do time. Ele voltou dirigindo, com a medalha no retrovisor.`,
      x => `🏆 O ${x.T} é campeão da ${x.cpN}. O gol foi feio, de canela, em impedimento de meio dedo. Você já viu dezenove vezes.`
    ],
    kid: [
      x => `🏆 O ${x.T} ganhou a ${x.cpN}! Você ganhou uma camisa nova de presente e não tirou nem pra tomar banho.`,
      x => `🏆 O ${x.T} foi campeão da ${x.cpN}. Você assistiu à final ao lado ${x.by ? x.bydq : 'da família'} e dormiu antes dos pênaltis. Te contaram tudo no café da manhã.`,
      x => `🏆 O ${x.T} ganhou a ${x.cpN}! Você correu em volta da mesa até alguém pôr a mesa.`,
      x => `🏆 ${x.cpN} para o ${x.T}! Você fez uma taça de papel-alumínio e dormiu com ela. De manhã era uma bola.`,
      x => `🏆 O ${x.T} é campeão da ${x.cpN}! Deixaram você gritar na janela. Você gritou o seu próprio nome.`
    ] },
  reb: { c: 'bad', core: x => `o ${x.T} foi rebaixado pra ${x.dn}`,
    full: [
      x => `🕯️ Ano de luto: o ${x.T} caiu pra ${x.dn}. Você usou preto por uma semana, e não era estilo.`,
      x => `🕯️ O ${x.T} foi rebaixado. Na última rodada, bastava um empate. Você desligou a TV aos 40 do segundo tempo e foi lavar louça pra não ver o resto.`,
      x => `🕯️ Rebaixamento. Ano que vem o ${x.T} joga a ${x.dn}, e você vai decorar o nome de times que nem sabia que existiam. Amor não escolhe divisão.`,
      x => `🕯️ O ${x.T} caiu e a torcida do ${x.R} soltou mais rojão do que no próprio título. Você desligou o celular até a segunda-feira seguinte.`,
      x => `🕯️ Ano de luto: ${x.M} saiu de campo com a camisa no rosto, o técnico caiu pela quarta vez no ano e você jurou nunca mais assistir. Durou até a estreia na ${x.dn}.`,
      x => `🕯️ O ${x.T} caiu pra ${x.dn} com rodadas de sobra, poupando todo mundo do nervosismo. O clube chamou de planejamento.`,
      x => `🕯️ O ${x.T} foi rebaixado. No dia seguinte, um menino passou na sua rua com a camisa do time, de cabeça erguida. Você foi buscar a sua no armário.`,
      x => `🕯️ Queda do ${x.T}: a calculadora dizia que dava, a tabela dizia que dava, o time disse que não. ${x.dn}, lá vamos nós.`,
      x => `🕯️ O ${x.T} foi rebaixado. O ônibus do time voltou de noite, sem escolta, e parou em todos os sinais.`,
      x => `🕯️ O ${x.T} caiu. No último jogo, o placar do ${x.st} queimou no segundo gol e ficou assim, por piedade.`,
      x => `🕯️ ${x.T} na ${x.dn}. Um torcedor do ${x.R} mandou uma coroa de flores. Você agradeceu: as flores eram boas.`,
      x => `🕯️ O ${x.T} caiu pra ${x.dn}. A loja do clube pôs a camisa em promoção, e você comprou duas.`,
      x => `🕯️ O ${x.T} foi rebaixado. Precisava vencer e não chutou a gol. O goleiro do outro time deu entrevista de cabelo penteado.`,
      x => `🕯️ Rebaixamento do ${x.T}. O placar mostrou o resultado por mais uma hora, para o caso de alguém não ter acreditado.`,
      x => `🕯️ O ${x.T} caiu pra ${x.dn}. No bar, trocaram de canal sem ninguém pedir. Passava um documentário sobre pinguins. Ajudou.`,
      x => `🕯️ O ${x.T} foi rebaixado. O mascote saiu de campo com a cabeça debaixo do braço.`
    ],
    kid: [
      x => `🕯️ O ${x.T} caiu pra ${x.dn}. Você não entendeu muito bem, mas ${x.by ? x.byq : 'a parentada toda'} passou o domingo olhando pro nada e a TV ficou proibida até segunda.`,
      x => `🕯️ O ${x.T} foi rebaixado e cantaram musiquinha pra você no recreio. Você jurou vingança. Um dia ela vem.`,
      x => `🕯️ O ${x.T} caiu. Você perguntou para onde ele caiu. Disseram “${x.dn}”, e você quis saber se machucou.`,
      x => `🕯️ Rebaixaram o ${x.T}. Você pôs a camisa do time na cama e cobriu com o seu cobertor.`,
      x => `🕯️ O ${x.T} vai jogar a ${x.dn}. Você ofereceu o seu cofrinho para ajudar. Alguém saiu da sala para rir, ou para outra coisa.`
    ],
    meh: [x => `🕯️ O ${x.T} foi rebaixado. Você nem acompanhava tanto, mas ficou chatead${x.o} do mesmo jeito: tem coisa que vem no sangue.`] },
  ace: { c: 'good', core: x => `o ${x.T} subiu pra ${x.dn}`,
    full: [
      x => `🎉 ACESSO! O ${x.T} subiu pra ${x.dn} e você comemorou como título, porque é. Quem nunca subiu não entende.`,
      x => `🎉 O ${x.T} subiu pra ${x.dn}! A festa no ${x.st} terminou com a torcida no gramado e ${x.M} carregad${x.mg} nos ombros.`,
      x => `🎉 Acesso do ${x.T} garantido na última rodada! Você abraçou gente que não conhecia e perdeu um chinelo.`,
      x => (x.d0 === 'C' ? `🎉 O ${x.T} saiu da Série C! Teve carreata de doze carros e um cavalo. Você foi no cavalo.` : ''),
      x => `🎉 O ${x.T} subiu pra ${x.dn}. Agora você pode dizer em que divisão seu time joga sem baixar a voz.`,
      x => `🎉 Subiu! O ${x.T} volta pra ${x.dn} com um gol de barriga que o centroavante jura que foi de peito. Você também jura.`,
      x => `🎉 O ${x.T} garantiu o acesso com um empate feio, na chuva, fora de casa. Você nunca viu jogo tão bonito.`,
      x => `🎉 O ${x.T} é da ${x.dn} de novo! O ônibus do time parou no posto da entrada da cidade e não conseguiu mais sair, de tanta gente.`,
      x => `🎉 O ${x.T} subiu pra ${x.dn}! O estatuto da festa previa meia hora de buzina. Foram nove.`,
      x => `🎉 Acesso! O ${x.T} volta pra ${x.dn}, e quem tinha guardado a camisa no fundo do armário jura que nunca guardou.`,
      x => `🎉 O ${x.T} subiu pra ${x.dn}! O goleiro pulou o alambrado para abraçar a mãe, e ela perguntou se ele tinha almoçado.`,
      x => `🎉 Acesso do ${x.T}! O alto-falante do ${x.st} tocou o hino onze vezes, porque o botão enguiçou. Ninguém quis consertar.`,
      x => `🎉 O ${x.T} está na ${x.dn}. Você já olhou a tabela do ano que vem e escolheu em quais jogos vai ficar doente.`,
      x => `🎉 Subiu! O presidente do ${x.T} prometeu entrar no gramado de costas. Entrou, de costas, e caiu no fosso. Está bem e na ${x.dn}.`,
      x => `🎉 O ${x.T} subiu! No ônibus da volta cabiam quarenta. Desceram cento e doze, contando um bumbo.`,
      x => `🎉 Acesso do ${x.T} pra ${x.dn}! O massagista chorou, o médico chorou, e o massagista teve que atender o médico.`
    ],
    kid: [x => `🎉 O ${x.T} subiu de divisão! Você não sabia que time podia subir, mas pulou junto com todo mundo.`,
      x => `🎉 O ${x.T} subiu outra vez pra ${x.dn}! Você desenhou uma escada com o escudo no último degrau e colaram na geladeira.`,
      x => `🎉 Acesso do ${x.T}! Buzinaço na rua, e deixaram você apertar a buzina. Apertou até pedirem para parar.`] },
  vice: { c: 'bad', core: x => `o ${x.T} foi vice ${x.lgC}`,
    full: [
      x => `🥈 O ${x.T} foi vice ${x.lgC}, com gol sofrido no último minuto. Você passou a semana dizendo "foi roubado" pra quem quisesse ouvir (ninguém quis).`,
      x => `🥈 Vice. O ${x.T} liderou o campeonato quase inteiro e escorregou no fim. Você aprendeu, na prática, o verbo "amarelar".`,
      x => `🥈 O ${x.T} bateu na trave: vice ${x.lgC}. A torcida do ${x.R} comemorou o seu vice como se fosse título deles.`,
      () => '🥈 Vice-campeão. "Ano que vem é nosso", você disse, como diz todo ano.',
      x => `🥈 O ${x.T} foi vice ${x.lgC}. Já tinham impresso as faixas. O tio da banca vendeu tudo por metade do preço, e você comprou uma.`,
      x => `🥈 Segundo lugar para o ${x.T}, no saldo de gols. Você refez a conta três vezes, a última com a calculadora do vizinho.`,
      x => `🥈 O ${x.T} foi vice, e o discurso do capitão foi mais bonito que o do campeão. Taça não deram.`,
      x => `🥈 O ${x.T} foi vice ${x.lgC}. Fizeram o pôster mesmo assim, com a palavra “quase” em letra pequena.`,
      x => `🥈 Vice. O ${x.T} perdeu o título no último minuto, e você ficou sentad${x.o} até começar o programa de culinária. Aprendeu um risoto.`,
      x => `🥈 O ${x.T} ficou com o segundo lugar. O ônibus aberto já estava alugado, e desfilou vazio, para não perder o sinal.`
    ],
    kid: [x => `🥈 O ${x.T} ficou em segundo. Explicaram que o segundo lugar é muito bom, com cara de quem não acha.`,
      x => `🥈 O ${x.T} foi vice. Você perguntou se dava para jogar de novo. Era a pergunta que todo mundo queria fazer.`,
      x => `🥈 O ${x.T} perdeu o título no último jogo. Você chorou, ganhou colo e um sorvete de consolação. Aprendeu cedo que torcer dói.`] },
  est: { c: 'good',
    full: [
      x => `🏅 O ${x.T} ganhou o Estadual. O pessoal do ${x.R} diz que estadual não conta; você contou pra todo mundo assim mesmo.`,
      x => (x.cr === 'v' ? `🏅 Campeão estadual, e em cima do ${x.R}! Você imprimiu a tabela e colou na geladeira.` : ''),
      x => (x.a >= 18 ? `🏅 O ${x.T} ficou com o Estadual. Não é Libertabobos, mas o churrasco de comemoração foi de final de Copa.` : ''),
      x => `🏅 Título estadual pro ${x.T}. ${x.Mc} desfilou com a taça em cima do caminhão dos bombeiros e você acenou como se fosse com você.`,
      x => `🏅 O ${x.T} é campeão estadual. A taça é menor que a do torneio de dominó do bairro, e você tirou foto com as duas.`,
      x => `🏅 Estadual do ${x.T}! O jogo foi às dez da noite de uma quarta, com chuva. Havia trezentas pessoas, e você conta que eram três mil.`,
      x => `🏅 Campeão estadual! O ${x.T} levou gol de um padeiro e de um professor de Geografia no caminho, mas levou a taça.`,
      x => `🏅 O ${x.T} é campeão estadual! A volta olímpica foi curta, porque o gramado estava reservado para um casamento.`,
      x => `🏅 Estadual do ${x.T}. O gol do título foi do lateral, que chutou para tirar. Ele confirma, e isso só melhora a história.`
    ] },
  zeb: { c: 'good',
    full: [
      x => `⚡ Zebra! O ${x.T} eliminou o ${x.gig} na ${x.cpN}. Você anda com o recorte do jornal na carteira.`,
      x => `⚡ O ${x.T} despachou o ${x.gig} na ${x.cpN}, com gol de cabeça do zagueiro de 1,65 m. Feriado não oficial no bairro.`,
      x => `⚡ O ${x.gig} poupou os titulares contra o ${x.T} e poupou também a viagem de volta: eliminado. ${x.cpN} é isso.`,
      x => `⚡ ${x.T} elimina o ${x.gig}! O narrador da TV errou o nome do seu artilheiro o jogo inteiro e pediu desculpas no fim.`,
      x => `⚡ Na ${x.cpN}, o ${x.T} tirou o ${x.gig} num campo com um poste perto da linha lateral. O poste também foi homenageado.`
    ] },
  quase: { c: 'good',
    full: [
      x => `😮‍💨 O ${x.T} escapou do rebaixamento na última rodada, com gol de bico aos 47. Você envelheceu uns três anos em dez minutos.`,
      x => `😮‍💨 Por um ponto, o ${x.T} ficou na ${x.dn}. A torcida comemorou como título e, sinceramente, foi.`,
      () => '😮‍💨 Fuga do rebaixamento no último dia! Você acompanhou com o rádio num ouvido, a TV na frente e a calculadora na mão.',
      x => `😮‍💨 O ${x.T} se salvou porque o adversário perdeu para um time que já estava de férias. Você mandou uma caixa de bombom para a cidade deles.`,
      x => `😮‍💨 O ${x.T} não caiu. Ninguém sabe explicar, nem o técnico, que explicou por quarenta minutos.`
    ] },
  clv: { c: 'good',
    full: [
      x => `⚽ ${x.T} ${x.pl} ${x.R} no ${x.cn}! ${x.f ? B.first(x.f) + ' sumiu das redes por uma semana.' : 'Você dormiu de camisa.'}`,
      x => `⚽ Vitória no ${x.cn}: ${x.T} ${x.pl} ${x.R}. Você salvou os gols no celular e assiste antes de dormir, como quem lê historinha.`,
      x => `⚽ O ${x.T} ganhou o clássico de virada. Você gritou "ACABOU!" três vezes antes de acabar e uma quando acabou.`,
      x => `⚽ ${x.T} ${x.pl} no ${x.cn}. Na segunda-feira, você chegou mais cedo em todo lugar, só pra ser ${g('o primeiro', 'a primeira')} a comentar.`,
      x => `⚽ Clássico é clássico: ${x.T} ${x.pl} ${x.R}, com gol de cabeça do zagueiro que ninguém respeitava. Agora todo mundo respeita.`
    ],
    kid: [
      x => `⚽ O ${x.T} ganhou o clássico! Você foi pra escola com a camisa por baixo do uniforme e mostrou pra sala inteira no recreio.`,
      x => `⚽ ${x.T} ${x.pl} ${x.R}! Você passou o domingo imitando o gol no corredor de casa, com direito a joelhada no tapete.`,
      x => `⚽ O ${x.T} venceu o ${x.cn} e você ganhou o direito de escolher o desenho da tarde. Escolheu os melhores momentos do jogo.`
    ] },
  cld: { c: 'bad',
    full: [
      x => `😖 Derrota no ${x.cn}: ${x.R} ${x.pl} ${x.T}. Na segunda, você saiu de casa de óculos escuros e boné.`,
      x => `😖 O ${x.R} ganhou o clássico. ${x.f ? B.first(x.f) + ' te mandou quarenta figurinhas de zoeira antes das 7 da manhã.' : 'O grupo da família virou território inimigo.'}`,
      () => '😖 Derrota no clássico com gol contra. Você não quer falar sobre isso. Ninguém quer.',
      x => `😖 ${x.R} ${x.pl} ${x.T}. Você desligou a TV, depois a luz, depois o celular.`,
      x => `😖 O ${x.R} venceu o ${x.cn} com um gol de mão que só o juiz não viu. Você escreveu uma carta pra federação. À mão, de raiva.`
    ],
    kid: [
      x => `😖 O ${x.T} perdeu o clássico e o recreio foi difícil. Você disse que estava com dor de barriga e ficou na sala.`,
      x => `😖 ${x.R} ${x.pl} ${x.T}. Você escondeu a camisa embaixo da cama, de castigo, até ela pedir desculpas.`,
      x => `😖 O ${x.T} perdeu o clássico. Você jurou que nunca mais assistia. Durou até o almoço.`
    ] },
  cle: { c: '', full: [x => `⚽ Empate no ${x.cn}. As duas torcidas reclamaram do juiz: finalmente um consenso.`, x => `⚽ ${x.pl} no ${x.cn}. Ninguém pôde zoar ninguém, e a semana foi estranhamente pacífica.`, x => `⚽ O ${x.cn} terminou ${x.pl}. O lance do jogo foi um cachorro que entrou em campo e driblou quatro.`, x => `⚽ Empate no ${x.cn}: ${x.pl}. Você saiu dizendo que foi um ponto ganho. ${x.f ? B.first(x.f) + ' também.' : 'Do outro lado diziam a mesma coisa.'}`, x => `⚽ ${x.pl} no ${x.cn}, com três expulsos e nenhuma falta que alguém lembre.`] },
  fila: { c: '',
    full: [
      x => (x.n >= 8 ? `⏳ Mais um ano na fila: ${x.n} anos sem título. Você já sabe de cor a desculpa de cada temporada.` : ''),
      x => (x.n >= 8 ? `⏳ O ${x.T} completou ${x.n} anos sem título. ${x.ua < 0 ? 'Você nunca viu o time campeão e torce assim mesmo. Isso é que é fé.' : x.ua < 8 ? 'Do último você só lembra vagamente, e conta como lenda.' : 'Você lembra de cada lance do último e conta pra quem quiser ouvir (e pra quem não quiser).'}` : ''),
      x => (x.n >= 15 ? `⏳ ${x.n} anos na fila. A camisa comemorativa do último título já virou pano de chão, e você ainda não teve coragem de jogar fora.` : ''),
      x => (x.n >= 8 ? `⏳ ${x.n} anos de jejum. ${x.Mc} prometeu subir a escadaria da igreja de joelhos, dentro da fantasia. O clube pediu calma.` : ''),
      x => (x.n < 0 ? `⏳ O ${x.T} nunca ganhou um título nacional. Você torce assim mesmo: é amor, não é investimento.` : ''),
      x => (x.n < 0 ? `⏳ A sala de troféus do ${x.T} tem uma taça de torneio de verão, uma flâmula e muito espaço vazio. Você chama de "espaço pro futuro".` : '')
    ] },
  meio: { c: '',
    full: [
      x => `📺 O ${x.T} terminou a ${x.dn} em ${x.pos}º lugar. Nem subiu, nem caiu, nem emocionou. Um ano bege.`,
      x => `📺 Temporada morna do ${x.T}: o lance mais bonito foi uma bicicleta do lateral que acertou a bandeirinha de escanteio.`,
      x => `📺 O ${x.T} trocou de técnico três vezes no ano. Você já conhece mais técnicos do ${x.T} do que primos.`,
      x => `📺 O ${x.T} contratou um centroavante de 36 anos "com fome de gol". Era fome mesmo: ele engordou seis quilos.`,
      () => '📺 Ano de reconstrução, segundo o presidente do clube. Você já viu umas quatro reconstruções e nenhuma obra pronta.',
      x => `📺 O ${x.T} revelou um garoto de 17 anos que dribla até a sombra. Em três meses ele foi vendido pra Europa. Você já sofre de saudade antecipada.`,
      x => `📺 O goleiro do ${x.T} fez um gol de falta no último minuto. Foi o assunto do ano inteiro, porque o resto da temporada não teve assunto.`,
      x => `📺 O ${x.T} ficou no meio da tabela da ${x.dn}. ${x.Mc} foi o destaque da temporada: ganhou um concurso de dança no intervalo.`,
      x => `📺 Briga na diretoria do ${x.T}: o presidente e o vice não se falam desde a eleição. O time jogou exatamente com a mesma vontade.`,
      x => `📺 O ${x.T} empatou tanto que o placar do ${x.st} já vinha com o 1 a 1 aceso.`,
      x => `📺 O ${x.T} ficou em ${x.pos}º na ${x.dn}. O melhor em campo, em nove jogos, foi o senhor que pinta as linhas.`,
      x => `📺 O reforço do ano do ${x.T} jogou dezoito minutos, se machucou na comemoração de um lateral e deu autógrafo o resto da temporada.`
    ] },
  kidm: { c: '',
    full: [
      x => `⚽ Você decorou a escalação do ${x.T} e escala o time com tampinhas de garrafa no chão da sala.`,
      x => `⚽ No quintal, todo chute seu vira "gol do ${x.T}!", com narração sua. Inclusive o que quebrou o vaso.`,
      x => (x.by ? `⚽ ${cap(x.byq)} te levou pra ver um treino aberto do ${x.T}. Você ganhou o autógrafo do goleiro reserva e guarda como relíquia.` : ''),
      x => `⚽ Você desenhou ${x.M} na capa do caderno, na mochila e, sem querer, na parede do quarto.`,
      x => `⚽ Seu álbum de figurinhas do ${x.T} está quase completo. Falta só o goleiro reserva, que ninguém no bairro tem. Dizem que ele nem existe.`,
      x => `⚽ No aniversário de um colega, você se recusou a comer o bolo porque a cobertura era da cor do ${x.R}. Comeu dois brigadeiros pra compensar.`
    ] },
  velho: { c: '',
    full: [
      x => `📻 Você ouve os jogos do ${x.T} no radinho, mesmo com a TV ligada. Diz que o narrador do rádio "enxerga melhor".`,
      x => (x.yrs >= 50 ? `🧓 ${x.yrs} anos de ${x.T}. Você já não grita no gol: aplaude devagar, como quem confere uma conta.` : ''),
      x => (x.neto ? `🧓 Você contou pr${gp(x.neto, 'o', 'a')} ${B.first(x.neto)} como era o ${x.T} antigamente. ${gp(x.neto, 'Ele', 'Ela')} perguntou se a TV já era colorida. Era, e o time era ${x.cor}.` : ''),
      x => (x.yrs >= 40 ? `🧓 Você já viu o ${x.T} jogar em ${Math.floor(x.yrs / 10)} décadas diferentes e ainda reclama do juiz com a mesma energia dos 15 anos.` : '')
    ] },
  longe: { c: '',
    full: [
      x => `📱 Você acompanha o ${x.T} de longe: placar no celular, narração com atraso e a tabela salva nos favoritos.`,
      x => `📱 Você procurou e não achou mais ninguém: parece que é ${g('o único torcedor', 'a única torcedora')} do ${x.T} ${x.emc}. Pelo menos ninguém te zoa em dia de clássico.`,
      x => `📱 Você ensinou os vizinhos daí a dizer "${x.T}". Eles pronunciam errado, mas com carinho.`
    ] }
};
// cela, Marte e exterior: o núcleo da notícia dentro de uma moldura
const FRAME = {
  pr: [
    (c, bom, x) => `📻 Pelo radinho de pilha da cela, você ouviu: ${c}. ${bom ? 'A ala inteira comemorou baixinho, pra não chamar o guarda.' : `${g('Seu companheiro', 'Sua companheira')} de cela, que torce pro ${x.R}, assobiou o hino do rival a noite toda.`}`,
    (c, bom, x) => `📻 A notícia correu o pátio no banho de sol: ${c}. ${bom ? `Alguém que também é do ${x.T} te deu um pedaço extra de bolo.` : 'Você passou o resto do dia olhando pro muro, que pelo menos não torce pra ninguém.'}`
  ],
  ab: [
    (c, bom) => `📱 De longe, pelo celular e no meio da madrugada: ${c}. ${bom ? 'Você comemorou de punho fechado e boca aberta, sem som, pra não acordar o prédio.' : 'Você ficou olhando pro teto até o dia clarear.'}`,
    (c, bom) => `📱 Longe de casa, a notícia chegou numa notificação: ${c}. ${bom ? 'Você mostrou o vídeo do gol pros vizinhos, que não entenderam nada e pediram para ver de novo, por gentileza.' : 'Em volta, não entenderam por que você estava de luto numa terça-feira.'}`,
    (c, bom, x) => `📱 No grupo de brasileiros ${x.emc}, alguém mandou primeiro: ${c}. ${bom ? 'O grupo virou carnaval por mensagem.' : 'O grupo ficou em silêncio por dois dias.'}`,
    (c, bom, x) => `📱 Você achou uma transmissão que travava em todo contra-ataque e viu quase tudo: ${c}. ${bom ? 'O gol você viu parado, mas viu.' : `Na derrota do ${x.T}, a imagem não travou nenhuma vez.`}`,
    (c, bom) => `📱 Chegou um áudio de casa, com a televisão ao fundo: ${c}. ${bom ? 'Era só grito, do começo ao fim. Você ouviu inteiro, duas vezes.' : 'Eram quarenta segundos de suspiro. Você ouviu inteiro.'}`,
    (c, bom, x) => `📱 O jogo caiu bem no meio da tarde, por causa do fuso: ${c}. ${bom ? 'Você comemorou no banheiro, com a torneira aberta.' : `Você contou a um colega, que perguntou, com educação, se ${x.T} era uma cidade.`}`,
    (c, bom) => `📱 A notícia atravessou o fuso e te achou na fila do mercado: ${c}. ${bom ? 'Você sorriu para o caixa, que sorriu de volta sem saber por quê.' : 'Você pagou, esqueceu a sacola e voltou para buscar.'}`
  ],
  sp: [
    (c, bom) => `🛰️ A notícia chegou a Marte com vinte minutos de atraso: ${c}. ${bom ? 'Você comemorou flutuando, o que é bem mais difícil do que parece.' : 'Pela janela, só poeira vermelha. Combinou com o momento.'}`
  ]
};
let saindo = false; // o ano em que a pena acaba (crime.js solta depois deste gancho): já conta como rua
const modo = G => (G.prison && !saindo ? 'pr' : B.away() ? 'sp' : fora(G) ? 'ab' : '');
const render = (G, s, kind, x) => {
  const D = L[kind]; if (!D) return '';
  const md = modo(G);
  if (md) return D.core ? pickT(s, 'f' + md, FRAME[md], [D.core(x), D.c === 'good', x]) : '';
  const pool = G.me.age < 12 && D.kid ? 'kid' : (s.fv < 30 && D.meh && B.chance(0.6)) ? 'meh' : 'full';
  return pickT(s, kind + pool[0], D[pool], [x]);
};
const HAP = { tit: 5, lib: 8, copa: 4, ace: 4, reb: -5, vice: -2, est: 2, zeb: 2, quase: 1, clv: 1, cld: -1 };
const sente = (G, s, kind) => { const v = HAP[kind]; if (!v || G.me.age < 5) return; const m = (0.5 + (s.fv || 50) / 100) * (G.me.age < 12 ? 0.6 : 1); const d = Math.round(v * m); if (d) S('hap', d); };

// quem acabou de subir ou cair costuma ficar um pouco onde está (sem gangorra todo ano)
const calma = (s, y) => { const u = Math.max(...[s.reb, s.ace].map(l => (Array.isArray(l) && l.length ? l[l.length - 1][0] : -99))); return y - u <= 2 ? 0.4 : y - u <= 5 ? 0.75 : 1; };
const sim = (G, s) => {
  const k = s.t, t = TEAMS[k], y = G.year, bo = !!t.bo, z = t.sz;
  s.fm = B.clamp(Math.round((s.fm || 0) * 0.6 + B.gauss(0, 8)), -20, 20);
  const f = Math.max(0.2, 1 + s.fm / 25), f2 = Math.max(0.2, 1 - s.fm / 25);
  const proHere = proRel(G) === 'mine' && fbOf(G).stage === 'pro';
  const lg = bo ? 'r' : 'b', cp = bo ? 'rc' : 'c';
  const e = {};
  rollClassico(G, s);
  if (!proHere) {
    if (s.d === 'A') {
      e.tit = B.chance(PT[z] * f);
      e.vice = !e.tit && B.chance(PV[z] * f);
      e.lib = !bo && z !== 'p' && B.chance((z === 'g' ? 0.015 : 0.005) * f * (s.top === y - 1 ? 1.6 : 1));
      e.copa = B.chance(PC[z] * f);
      e.reb = !e.tit && !e.vice && !e.lib && B.chance(PR[z] * f2 * calma(s, y));
      e.quase = !e.reb && z !== 'g' && B.chance(0.07);
    } else {
      e.ace = B.chance((PA[s.d] || PA.B)[z] * f * (z === 'g' ? 1 : calma(s, y)));
      e.reb = !bo && s.d === 'B' && !e.ace && B.chance(PR2[z] * f2 * calma(s, y));
      e.copa = !bo && B.chance(PC[z] * 0.5 * f);
    }
    e.est = !bo && B.chance(PE[z] * f * (SZV[z] < SZV[TEAMS[t.rv].sz] ? 0.7 : 1));
    e.zeb = !bo && z !== 'g' && !e.copa && B.chance(0.05);
  }
  const n0 = s.ul == null ? -1 : y - s.ul, d0 = s.d;
  if (e.tit) { s.tit.push([y, lg, k]); s.ul = y; s.top = y; }
  if (e.lib) { s.tit.push([y, 'l', k]); s.ul = y; s.top = y; }
  if (e.copa) { s.tit.push([y, cp, k]); s.ul = y; }
  if (e.vice) { s.vic = (s.vic || 0) + 1; s.top = y; }
  if (e.est) s.est = (s.est || 0) + 1;
  if (e.reb) { s.d = s.d === 'A' ? 'B' : 'C'; s.reb.push([y, k]); }
  if (e.ace) { s.d = s.d === 'C' ? 'B' : 'A'; s.ace.push([y, k]); }
  if (s.tit.length > 60) s.tit = s.tit.slice(-60);
  const kind = e.lib ? 'lib' : e.tit ? 'tit' : e.copa ? 'copa' : e.reb ? 'reb' : e.ace ? 'ace' : e.vice ? 'vice' : '';
  s.yk = { y, k: kind };
  if (kind === 'tit' || kind === 'lib' || kind === 'copa') s.fv = B.clamp(s.fv + 3);
  return { kind, e, x: ctx(G, s, { n: n0, d0 }) };
};

const momentos = (G, s, kind, x) => {
  if (G.me.age < 5) return;
  if ((kind === 'tit' || kind === 'copa') && !s.mt) { s.mt = 1; if (!(G.gen > 1 && G.me.age > 25)) B.memory(`Viu o ${x.T} campeão pela primeira vez`, '🏆'); } // quem entra na história já adulto viu antes
  if (kind === 'lib') { s.mt = 1; B.memory(`Viu o ${x.T} campeão da Libertabobos`, '🌎'); }
  if (kind === 'reb' && !s.mr) { s.mr = 1; B.memory(`Viu o ${x.T} cair pra ${x.dn}`, '🕯️'); }
  if (kind === 'ace' && !s.ma && TEAMS[s.t].sz !== 'g') { s.ma = 1; B.memory(`Comemorou o acesso do ${x.T}`, '🎉'); }
};

const minor = (G, s, r) => {
  const a = G.me.age, e = r.e, x = r.x, md = modo(G);
  if (md === 'pr' || md === 'sp') return '';
  if (md === 'ab') return B.chance(0.3) ? [pickT(s, 'longe', L.longe.full, [x]), ''] : '';
  if (a < 12) {
    const k = s.cr === 'v' && B.chance(0.5) ? 'clv' : s.cr === 'd' && B.chance(0.5) ? 'cld' : 'kidm';
    const D = L[k], t = pickT(s, k + 'k', D.kid || D.full, [x]);
    return t ? [t, D.c, k] : '';
  }
  const ops = [];
  if (e.quase) ops.push(['quase', 3]);
  if (e.est) ops.push(['est', 3]);
  if (e.zeb) ops.push(['zeb', 3]);
  if (s.cr === 'v') ops.push(['clv', 2]); else if (s.cr === 'd') ops.push(['cld', 2]); else ops.push(['cle', 0.4]);
  if (x.n < 0 || x.n >= 8) ops.push(['fila', x.n < 0 ? 0.8 : 1.4]);
  ops.push(['meio', 1]);
  if (a >= 70) ops.push(['velho', 1.4]);
  const k = B.pickW(ops, w => w[1])[0], t = pickT(s, k + 'f', L[k].full, [x]);
  return t ? [t, L[k].c, k] : '';
};

// ======================================================================
// jogador profissional (special.js): o time do coração é assunto à parte
// ======================================================================
const fbOf = G => { const f = G && G.career && G.career.fb; return f && f.club && (f.stage === 'pro' || f.stage === 'base') ? f : null; };
const clubKey = name => IDS.find(k => TEAMS[k].n === name || TEAMS[k].s === name) || '';
const proRel = G => { const f = fbOf(G), my = myT(G); if (!f || !my) return ''; const k = clubKey(f.club); return !k ? 'other' : k === my ? 'mine' : k === rv(my) ? 'rival' : 'other'; };
const proYear = (G, s, x) => {
  const f = fbOf(G); if (!f) return;
  const rel = proRel(G), key = f.stage + ':' + f.club, by = x.by;
  if (rel === 'mine' && f.stage === 'pro' && f.tier <= 2) s.d = ['C', 'B', 'A'][f.tier] || s.d;
  if (s.pc !== key) {
    let t = '';
    if (f.stage === 'base') {
      if (rel === 'mine') t = `⚽ Você passou na peneira do ${x.T}, o time do coração. Agora treina na base do clube que ${by ? x.byq + ' te ensinou a amar' : 'você ama desde pequen' + x.o}.`;
      else if (rel === 'rival') t = `⚽ Você passou na peneira do ${f.club}, o maior rival do ${x.T}. Em casa, o assunto virou tabu: chamam de "o seu curso de futebol".`;
    } else if (rel === 'mine') t = `⚽ Você assinou com o ${x.T}, o time do coração. ${by ? cap(x.byq) + ' chorou na arquibancada no dia da apresentação.' : s.by ? 'Na apresentação, você apontou pro céu: quem te batizou no clube ia gostar de ver.' : `Na apresentação, você beijou o escudo e foi sincer${x.o}.`}`;
    else if (rel === 'rival') t = `⚽ Você assinou com o ${f.club}, o maior rival do ${x.T}, seu time do coração. A torcida do ${x.T} pichou seu nome no muro do ${x.st} e ${by ? x.byq + ' não atende suas ligações' : 'o grupo da família ficou em silêncio'}. Por enquanto, a treta é só barulho.`;
    else if (B.chance(0.5)) t = `⚽ No vestiário do ${f.club}, todo mundo já sabe: no coração, você é ${x.T}. Você jura que isso não atrapalha.`;
    if (!t) { s.pc = key; return; }
    if (say(G, s, t)) { s.pc = key; if (rel === 'mine' && f.stage === 'pro' && !s.mp) { s.mp = 1; B.memory(`Vestiu a camisa do ${x.T}, o time do coração`, '⚽'); } }
    return;
  }
  if (f.stage !== 'pro' || G.ft) return; // quem joga já tem a linha da temporada, escrita em futebol.js
  if (rel === 'mine' && B.chance(0.3)) say(G, s, `⚽ Mais um ano vestindo a camisa do ${x.T}. ${by ? cap(x.byq) + ' vai a todos os jogos e grita mais alto que a torcida organizada.' : s.by ? 'Depois de cada gol, você aponta pro céu.' : 'Depois de cada gol, você beija o escudo, e é de verdade.'}`);
  else if (rel === 'rival' && B.chance(0.4)) say(G, s, `⚽ No ${x.cn}, você entrou em campo pelo ${nm(rv(s.t))} contra o ${x.T}, seu time do coração. ${B.chance(0.5) ? `Fez gol e não comemorou: ficou parad${x.o}, com a mão no peito. As duas torcidas vaiaram.` : 'Perdeu um gol feito, e as duas torcidas desconfiaram de você.'}`);
};
// títulos que o jogador ganha em campo pelo time do coração entram na história
B.on('afterYear', G => {
  try {
    const s = S0(G); if (!s || !isT(s.t) || G.dead) return;
    const f = G.career && G.career.fb; if (!f) return;
    const n = f.titles || 0;
    if (s.pt == null) { s.pt = n; return; }
    if (n > s.pt && proRel(G) === 'mine') {
      for (let i = s.pt; i < n; i++) s.tit.push([G.year, 'p', s.t]);
      s.ul = G.year;
      if (!s.mt) { s.mt = 1; B.memory(`${g('Campeão', 'Campeã')} em campo pelo ${nm(s.t)}, o time do coração`, '🏆'); }
    }
    s.pt = n;
  } catch (e) { console.error('time pro', e); }
}, 70);

// ======================================================================
// família: filhos, netos, par e amigos (cada um com o seu time)
// ======================================================================
const KBAT = [
  (k, x) => `👶 Você batizou ${B.first(k)} no ${x.T}: o primeiro presente foi um macacãozinho ${x.cor}, dois números maior. ${gp(k, 'Ele', 'Ela')} vai crescer até caber.`,
  (k, x) => `👶 A primeira música que ${B.first(k)} ouviu inteira foi o hino do ${x.T}. Você jura que ${gp(k, 'ele', 'ela')} sorriu no refrão.`,
  (k, x) => `👶 No primeiro aniversário de ${B.first(k)}, o bolo era ${x.cor}, com ${x.M} de açúcar em cima. Ninguém da família ousou reclamar.`,
  (k, x) => `👶 ${B.first(k)} ainda nem senta sozinh${gp(k, 'o', 'a')}, mas já tem carteirinha de ${gp(k, 'torcedor mirim', 'torcedora mirim')} do ${x.T}.`
];
const kidFlip = (G, s, k, x) => {
  const nt = k.tcF, sp = k.otherParent ? B.npc(k.otherParent) : null, n = B.first(k);
  if (nt === '-') return `⚽ ${n}, ${k.age} anos, avisou que não liga pra futebol: prefere ${B.pick(['dinossauros', 'desenhar', 'videogame', 'gibi', 'montar blocos'])}. Você respeitou, de coração partido e com a camisa do ${x.T} guardada pra quando ${gp(k, 'ele', 'ela')} mudar de ideia.`;
  const why = sp && sp.alive && sp.tc === nt ? `${cap(quem(sp))} jura que não teve nada a ver.` : 'Ninguém sabe quem deu. Você desconfia de todo mundo.';
  return pickT(s, 'kflip', [
    () => `⚽ ${n}, ${k.age} anos, anunciou ${G.prison ? 'no dia de visita' : 'no almoço de domingo'} que agora torce pro ${nm(nt)}. Motivo: "o mascote é mais fofo". ${G.prison ? 'O guarda perguntou se você estava passando bem.' : 'Você precisou deitar um pouco.'}`,
    () => `⚽ Pegaram ${n} dormindo com uma camisa do ${nm(nt)}. ${why}`,
    () => (nt === x.rk ? `⚽ ${n} virou ${torc(k)} do ${x.R}, o maior rival. Você continua amando ${gp(k, 'esse menino', 'essa menina')} do mesmo jeito; só o clássico agora acontece dentro de casa.` : '')
  ], []);
};
const people = (G, s, x) => {
  const my = myT(G);
  // amigos: cada um torce pra alguém; quase sempre tem um do rival por perto
  const fr = B.friends().filter(p => p.age >= 6);
  if (my && fr.some(p => p.tc == null)) {
    const free = fr.filter(p => p.tc == null);
    if (!fr.some(p => p.tc === rv(my)) && B.chance(0.6)) B.pick(free).tc = rv(my);
    for (const p of fr) if (p.tc == null) { const r = Math.random(); p.tc = r < 0.38 ? my : r < 0.55 ? rv(my) : r < 0.88 ? (pickTeam(G, [my, rv(my)]) || my) : '-'; }
  }
  // par romântico
  const pt = B.partner();
  if (pt && pt.tc == null && pt.age >= 12 && (my || elig(G))) { const r = Math.random(); pt.tc = my ? (r < 0.45 ? my : r < 0.65 ? rv(my) : r < 0.9 ? (pickTeam(G, [my]) || my) : '-') : (pickTeam(G) || '-'); }
  if (my && x && pt && !pt.tcL && G.me.age >= 15) {
    const rel = pt.rel === 'conjuge' ? 'O casamento' : pt.rel === 'noivo' ? 'O noivado' : 'O namoro';
    if (pt.tc === rv(my)) { if (sayP(G, s, 'parR', [h => `💔 ${h} ${rel} sobreviveu; o domingo de clássico, nem sempre.`, h => `💔 ${h} Vocês combinaram de ver o clássico em cômodos separados, com a porta aberta.`, h => `💔 ${h} Isso explica a caneca que sumia da pia em dia de visita.`, h => `💔 ${h} Ninguém é perfeito, e você disse isso em voz alta.`, h => `💔 ${h} ${rel} ganhou uma regra nova: o assunto acaba no apito final.`], [pt.married != null && G.me.age - pt.married > 3 ? `${cap(quem(pt))} torce pro ${x.R} e nunca escondeu.` : `Você descobriu que ${quem(pt)} torce pro ${x.R}.`])) pt.tcL = 1; }
    else if (pt.tc === my && B.chance(0.3)) { if (say(G, s, `💚 ${cap(quem(pt))} ${fora(G) ? `agora também é do ${x.T}, por sua causa` : `também é do ${x.T}`}! Vocês já combinaram o nome do próximo bicho de estimação: vai ser o do artilheiro.`)) pt.tcL = 1; }
    else pt.tcL = 1;
  }
  // filhos: batismo e, por volta dos 7 anos, a escolha deles
  for (const k of B.npcs('filho')) {
    if (k.tc == null) {
      const sp = k.otherParent ? B.npc(k.otherParent) : null;
      k.tc = my || (sp && isT(sp.tc) ? sp.tc : '-');
      if (k.age > 2) k.tcB = 1;
    }
    if (!k.tcB) {
      if (my && k.tc === my && x) { if (sayP(G, s, 'kbat', k.age < 1 ? [KBAT[0], KBAT[1], KBAT[3]] : k.age < 2 ? (G.gv && G.gv.nvY === G.year ? [KBAT[1]] : [KBAT[1], KBAT[2]]) : [KBAT[0], KBAT[1]], [k, x])) k.tcB = 1; }
      if (k.age >= 2) k.tcB = 1;
    }
    if (k.tcK || k.age < 7) continue;
    if (!my || !x || k.tc !== my || k.age > 12) { k.tcK = 1; continue; }
    if (k.tcF == null) {
      const sp = k.otherParent ? B.npc(k.otherParent) : null, spT = sp && isT(sp.tc) && sp.tc !== my ? sp.tc : '';
      const pf = 0.1 + (spT ? 0.22 : 0) + ((k.bond ?? 50) < 40 ? 0.08 : 0);
      k.tcF = B.chance(pf) ? (spT || (B.chance(0.6) ? rv(my) : (pickTeam(G, [my]) || rv(my)))) : B.chance(0.07) ? '-' : '';
    }
    if (k.tcF) { if (s.ln !== G.year && say(G, s, kidFlip(G, s, k, x))) { k.tc = k.tcF; k.tcK = 1; } }
    else { if (B.chance(0.25)) sayP(G, s, 'kfica', [
      () => `⚽ ${B.first(k)}, ${k.age} anos, já canta o hino do ${x.T} inteiro, com a voz fininha e a letra errada. Você nunca ouviu nada mais bonito.`,
      () => `⚽ ${B.first(k)}, ${k.age} anos, chorou na primeira derrota do ${x.T} que entendeu. Você abraçou e explicou: bem-vind${gp(k, 'o', 'a')} à família.`,
      () => `⚽ ${B.first(k)} pediu pra pintar o quarto de ${x.cor}. Você disse que ia pensar, e pintou no fim de semana.`
    ], []); k.tcK = 1; }
  }
  // netos: herdam o time de quem os cria
  for (const n of B.npcs('neto')) {
    if (n.tc != null) continue;
    const par = n.parentId ? B.npc(n.parentId) : null;
    n.tc = par && (isT(par.tc) || par.tc === '-') ? par.tc : (my || '-');
    if (!my || !x || n.age > 2 || !isT(n.tc) || (s.nl || 0) >= 3 || !B.chance(0.6)) continue;
    const t = n.tc === my
      ? `👶 Você deu pr${gp(n, 'o seu neto', 'a sua neta')} ${B.first(n)} o primeiro uniforme do ${x.T}.${par ? ' ' + B.freshPick('tc_unif', [`${B.first(par)} nem teve tempo de opinar.`, `${B.first(par)} avisou que criança cresce rápido. Você já tinha comprado o do ano que vem.`, `Ficou enorme. “Vai servir na final”, você explicou para ${B.first(par)}.`]) : ''}`
      : `👶 ${B.first(n)}, ${gp(n, 'seu neto', 'sua neta')}, vai ser criad${gp(n, 'o', 'a')} torcendo pro ${nm(n.tc)}. Você já comprou, escondido, um body do ${x.T}. A guerra é longa.`;
    if (say(G, s, t)) s.nl = (s.nl || 0) + 1;
  }
};

// sem time na família: aos 7 a 12 anos você escolhe sozinho
const alone = (G, s) => {
  const a = G.me.age;
  if (s.al || !elig(G) || !livre(G) || fora(G) || a < 7 || a > 12) return;
  if (a < 12 && !B.chance(0.35)) return;
  const fr = B.friends().find(p => isT(p.tc));
  const k = fr && B.chance(0.5) ? fr.tc : pickTeam(G); if (!isT(k)) return;
  s.al = 1; s.t = k; s.y0 = G.year; s.self = a; s.fv = B.rand(30, 60); s.i5 = 1;
  teamInit(G, s, k);
  s.fam = { g: 1, y0: G.year, tit: 0 };
  const why = fr && fr.tc === k ? `porque ${quem(fr)} é` : B.pick(['por causa do mascote', 'por causa da cor da camisa', 'porque estava ganhando naquele domingo']);
  say(G, s, `⚽ Ninguém na sua casa liga pra futebol, então você escolheu sozinh${o()}: o ${nm(k)}, ${why}. (Ações → Meu time)`, '', true);
};

const socioFee = k => P(SOCIO[TEAMS[k].sz]);
const ticket = s => Math.round(P(TICKET[TEAMS[s.t].sz]) * (s.so ? 0.5 : 1));
const socioYear = (G, s) => {
  if (!s.so || !isT(s.t)) return;
  if (G.prison) { s.so = 0; say(G, s, `🎫 Seu sócio-torcedor do ${nm(s.t)} foi cancelado: o clube não entrega carteirinha na cadeia.`, 'bad', true); return; }
  if (G.me.age < 18) return;
  const fee = socioFee(s.t);
  if (G.money >= fee) { B.money(-fee); s.fv = B.clamp(s.fv + 1); }
  else { s.so = 0; say(G, s, `🎫 O cartão não passou e o seu sócio-torcedor do ${nm(s.t)} foi cancelado. ${cap(TEAMS[s.t].m)} vai sentir sua falta.`, 'bad', true); }
};

const INTRO = [
  x => `⚽ Você já canta o hino do ${x.T}, com uma palavra inventada no meio, e chama ${x.M} de "${/^a /i.test(x.M) ? 'minha amiga' : 'meu amigo'}". (Ações → Meu time)`,
  x => `⚽ Aos ${x.a} anos você sabe o essencial: seu nome, seu endereço e a escalação do ${x.T}. (Ações → Meu time)`,
  x => `⚽ Você descobriu que o ${x.T} tem um rival, o ${x.R}, e passou a desconfiar de tudo que é ${TEAMS[x.rk].cor}. Inclusive do seu tênis. (Ações → Meu time)`,
  x => `⚽ Você já sabe quem é o goleiro do ${x.T} e ainda confunde a direita com a esquerda. Prioridades. (Ações → Meu time)`,
  x => `⚽ Na hora de dormir, você pede a história do gol do ${x.T}. Sempre a mesma, e com a voz do narrador. (Ações → Meu time)`,
  x => `⚽ Seu primeiro desenho com gente de verdade tem onze pessoas, uma bola e o escudo do ${x.T} meio torto. (Ações → Meu time)`,
  x => `⚽ Perguntaram o que você quer ser quando crescer. Você respondeu “${x.T}”. (Ações → Meu time)`,
  x => `⚽ Você chutou uma laranja na cozinha e gritou gol do ${x.T}. A laranja não foi mais encontrada. (Ações → Meu time)`
];

// ---------- o ano ----------
B.on('year', G => {
  if (!G || G.dead || !G.me) return;
  try {
    saindo = !!(G.prison && !G.prison.ag && G.prison.left <= 1);
    if (!G.tc || !G.tc.ok) initOld(G);
    const s = st(G), a = G.me.age;
    socioYear(G, s);
    if (!isT(s.t)) { alone(G, s); people(G, s, null); return; }
    const r = sim(G, s), x = r.x;
    // vice é notícia pequena: no diário enxuto disputa a vaga de cor do ano (o humor só cai se a linha sair)
    if (a >= 5 && r.kind === 'vice') B.cor({ k: 'tc_ano', p: 3, fn: () => { if (s.ln === G.year && B.enxuto()) return; sente(G, s, 'vice'); say(G, s, render(G, s, 'vice', x), L.vice.c, true); } });
    else if (a >= 5 && r.kind) { sente(G, s, r.kind); momentos(G, s, r.kind, x); say(G, s, render(G, s, r.kind, x), L[r.kind].c, true); }
    proYear(G, s, x);
    if (a >= 5 && !s.i5 && livre(G) && (s.cd !== 1 || a > 8)) { if (sayP(G, s, 'intro', INTRO, [x])) s.i5 = 1; }
    people(G, s, x);
    if (a >= 5 && s.ln !== G.year) {
      const lowFv = s.fv < 30 ? 0.4 : 1, ch = (a < 12 ? 0.35 : 0.45) * lowFv;
      if (B.chance(ch)) B.cor({ k: 'tc_ano', p: 2, fn: () => { if (s.ln === G.year) return; const m = minor(G, s, r); if (m && say(G, s, m[0], m[1])) { if (m[2]) sente(G, s, m[2]); } } });
    }
    // paixão: cresce na infância com quem batizou por perto, esfria devagar sem ir ao estádio nem nada
    if (a < 13 && byNpc(G, s)) s.fv = B.clamp(s.fv + 1);
    else if (a >= 25 && (s.act == null || G.year - s.act > 3) && B.chance(0.5)) s.fv = B.clamp(s.fv - 1, 5, 100);
  } catch (e) { console.error('time', e); } finally { saindo = false; }
}, 56);

B.on('newLife', (G, legacy, old) => {
  try {
    G.tc = { v: 1, ok: 1 };
    if (legacy && old && herda(G, old)) return;
    if (!elig(G)) return;
    setupFamily(G, !legacy, !!legacy);
    const s = G.tc;
    if (legacy && isT(s.t) && G.me.age >= 5) { s.i5 = 1; B.log(`⚽ Desde que se entende por gente, você torce pro ${nm(s.t)}. (Ações → Meu time)`); }
  } catch (e) { console.error('time newLife', e); }
}, 72);

// ======================================================================
// AÇÕES (tela "Meu time")
// ======================================================================
const OPP_BO = ['Esporte Clube Ducado', 'Atlético Feudal', 'Sporting Castelo Velho', 'União dos Moinhos'];
const jogo = (G, s) => {
  const k = s.t, t = TEAMS[k];
  if (B.chance(0.22)) return { O: nm(t.rv), cl: true, r: rollClassico(G, s), pl: s.cs };
  const pool = BR_IDS.filter(x => x !== k && x !== t.rv);
  const ok0 = t.bo ? '' : B.pick(pool), O = t.bo ? B.pick(OPP_BO) : nm(ok0);
  const d = t.bo ? 0.3 : SZV[t.sz] - SZV[TEAMS[ok0].sz];
  const pw = B.clamp(0.42 + d * 0.25 + (s.fm || 0) / 150, 0.15, 0.8), x = Math.random();
  const r = x < pw ? 'v' : x < pw + 0.26 ? 'e' : 'd';
  return { O, cl: false, r, pl: placar(r) };
};
const adulto = G => {
  const l = G.npcs.filter(p => p.alive && !p.away && ['pai', 'mae', 'avo', 'tio', 'irmao', 'padrasto'].includes(p.rel) && p.age >= 18);
  const by = byNpc(G, G.tc);
  if (by && l.includes(by) && B.chance(0.6)) return by;
  const same = l.filter(p => p.tc === G.tc.t);
  return same.length ? B.pick(same) : l.length ? B.pick(l) : null;
};
const resJogo = (s, x, j, kid) => {
  const T = x.T, O = j.O, pl = j.pl;
  const V = kid
    ? [() => `O ${T} ganhou de ${pl}! No gol, te levantaram no ar e você viu o estádio inteiro pulando.`,
      () => `Vitória por ${pl}! Você comeu pipoca, cachorro-quente e algodão-doce, nessa ordem, e dormiu no caminho de volta.`,
      () => `${T} ${pl} ${O}! ${x.Mc} passou acenando perto do alambrado e você jura que acenou só pra você.`]
    : [() => `Vitória do ${T} por ${pl}! No gol, você abraçou um desconhecido de bigode. Agora são amigos de estádio: só se veem lá.`,
      () => `${T} ${pl} ${O}. Você cantou os noventa minutos e voltou pra casa sem voz e com um pastel de vento no estômago.`,
      () => `Golaço no fim e vitória por ${pl}! A arquibancada tremeu, e você jura que sentiu o concreto pular.`,
      () => `${T} ${pl} ${O}, com a torcida cantando até depois do apito. Você saiu do estádio leve, como quem ${B.age() < 18 ? 'entregou a última prova' : 'pagou um boleto'}.`,
      () => `Vitória por ${pl} e uma chuva de papel picado no segundo gol. Você chegou em casa ainda tirando confete do cabelo.`,
      () => `${T} ${pl} ${O}! Você gritou o gol tão alto que o senhor da cadeira da frente virou e pediu calma. Calma não veio.`,
      () => `Vitória por ${pl}. Na saída, a torcida cantou até o ponto de ônibus, e você descobriu que sabe o hino inteiro, até a estrofe que ninguém sabe.`,
      () => `${T} ${pl} ${O}. Você dividiu o amendoim com a fileira e voltou pra casa com cinco amigos novos e nenhum telefone anotado.`];
  const E = kid
    ? [() => `Deu ${pl}. Você passou o segundo tempo contando as bandeiras da arquibancada. Deu 214.`,
      () => `Empate em ${pl}. O melhor momento foi quando a câmera do telão te mostrou e você acenou feito doid${x.o}.`]
    : [() => `Empate em ${pl} com o ${O}. Duas bolas na trave e um juiz que, segundo você, precisa de óculos.`,
      () => `${pl} com o ${O}. O melhor momento foi ${x.M} fazendo embaixadinha no intervalo.`,
      () => `Empate em ${pl}. Você passou o jogo explicando pro vizinho de cadeira o que o técnico deveria fazer. Ele concordou com tudo e com nada.`];
  const D = kid
    ? [() => `O ${T} perdeu de ${pl}. Você aprendeu umas palavras novas com a arquibancada e foi avisad${x.o} de que não pode repetir nenhuma.`,
      () => `Derrota por ${pl}. Você voltou pra casa de cara amarrada, mas com um boné novo e um pacote de amendoim.`]
    : [() => `Derrota por ${pl} pro ${O}. Na saída, o ônibus lotado e a chuva fecharam o pacote completo.`,
      () => `O ${O} ganhou por ${pl}. Você vaiou, reclamou do técnico e, no fim, aplaudiu o time mesmo assim. Amor é isso.`,
      () => `${O} ${pl}. A torcida adversária era pequena, mas cantou a partida toda. Você vai ouvir aquela música no pesadelo.`];
  const arr = j.r === 'v' ? V : j.r === 'e' ? E : D;
  return (j.cl ? `Era dia de ${x.cn}! ` : '') + pickT(s, 'jg' + j.r + (kid ? 'k' : ''), arr, []);
};
const A = {};
A.estadio = () => {
  const G = B.G; if (!livre(G)) return null;
  const s = st(G), k = s.t; if (!isT(k)) return null;
  const t = TEAMS[k], a = G.me.age, roy = !!G.royal && !!t.bo;
  if (fora(G)) return { t: `O ${t.st} fica longe demais. Por enquanto, a arquibancada é o celular.`, icon: '📱' };
  if (a < 8) return { t: 'Estádio só a partir dos 8 anos. Por enquanto, a arquibancada é o sofá da sala.', icon: '🛋️' };
  if (B.used('tc_est') >= 1) return { t: `Você já foi ao ${t.st} este ano. O resto da temporada é pelo rádio, pela TV e pelo grito do vizinho.`, icon: '🏟️' };
  let comp = null, cost = 0;
  if (a < 18 && !roy) { comp = adulto(G); if (!comp) return { t: 'Criança não vai sozinha ao estádio, e este ano ninguém da família pôde te levar.', icon: '🚸' }; }
  else if (!roy) { cost = ticket(s); if (B.cash() < cost) return { t: `O ingresso custa ${R$(cost)} e o dinheiro não chega. Vai ser no radinho.`, icon: '📻' }; }
  B.limit('tc_est', 1);
  if (cost) B.money(-cost);
  const x = ctx(G, s), j = jogo(G, s), first = !(s.jg > 0);
  s.jg = (s.jg || 0) + 1; if (j.r === 'v') s.jv = (s.jv || 0) + 1; if (j.r === 'd') s.jd = (s.jd || 0) + 1;
  s.fv = B.clamp(s.fv + 4); s.act = G.year;
  S('hap', j.r === 'v' ? 6 : j.r === 'e' ? 3 : 0);
  if (comp) B.bond(comp, 3);
  if (first) B.memory(`Primeira vez no ${t.st}`, '🏟️');
  let op;
  if (roy) op = first ? `Primeira vez no estádio, e já no camarote real do ${t.st}: você acenou pra torcida como manda o protocolo.` : pickT(s, 'rop', [() => `Camarote real do ${t.st}: você acenou pra torcida como manda o protocolo.`, () => 'No camarote real, o mordomo anotava os lances num caderninho de couro, caso Vossa Alteza perdesse algum.', () => 'Você assistiu do camarote real, entre um embaixador que não entendia futebol e um duque que entendia demais.'], []);
  else if (comp) op = first ? `${cap(quem(comp))} te levou ao ${t.st} pela primeira vez. O gramado é muito mais verde ao vivo.` : `Jogo no ${t.st} com ${quem(comp)}.`;
  else {
    op = first ? `Primeira vez no ${t.st}! O gramado é muito mais verde ao vivo.` : s.so ? `Com a carteirinha de sócio, você entrou sem fila no ${t.st} (${R$(cost)}).` : `Ingresso na mão (${R$(cost)}) e lá foi você pro ${t.st}.`;
    const pc = parceiros(G).filter(p => p.age >= 16);
    if (pc.length && B.chance(0.5)) { const p = B.pick(pc); B.bond(p, 2); op += ` Foi com ${quem(p)}.`; }
  }
  const jg = s.jg, je = jg - (s.jv || 0) - (s.jd || 0);
  let tail = '';
  if (jg >= 5 && B.chance(0.3)) {
    const v = s.jv || 0, d = s.jd || 0;
    tail = `Com você na arquibancada: ${v}V ${je}E ${d}D.${v >= 2 * Math.max(1, d) ? ' Oficialmente pé-quente.' : d >= 2 * Math.max(1, v) ? ' A torcida começa a desconfiar que você é pé-frio.' : ''}`;
  }
  return { t: [op, resJogo(s, x, j, a < 13), tail].filter(Boolean).join(' '), icon: '🏟️', c: j.r === 'v' ? 'good' : j.r === 'd' ? 'bad' : '', keep: true };
};
const CAMT = [
  (x, v) => `Camisa nova do ${x.T}: ${R$(v)}. Tem onze patrocinadores, incluindo uma funerária e uma loja de colchões. Você amou cada um.`,
  x => `Você comprou o terceiro uniforme do ${x.T}, na cor "${B.pick(['salmão neon', 'verde-limão degradê', 'xadrez de toalha de piquenique', 'dourado espelhado'])}". Ficou estranho em todo mundo. Em você também, mas com orgulho.`,
  () => 'Camisa nova com o seu nome nas costas. O vendedor perguntou se era o nome de algum jogador. Você respondeu "por enquanto".',
  (x, v) => `Camisa nova do ${x.T} (${R$(v)}). A antiga, transparente de tanto lavar, ganhou lugar de honra na gaveta.`,
  (x, v) => `Você pagou ${R$(v)} na camisa nova do ${x.T} e descobriu, em casa, que o tamanho "G" do clube é o "P" do resto do mundo. Vai usar assim mesmo.`,
  x => `Camisa nova do ${x.T}, modelo "retrô": igualzinha à de trinta anos atrás, só que com preço de hoje. Você comprou com lágrima nos olhos.`,
  x => `A camisa nova do ${x.T} veio com tecnologia "respirável". Você não sabe o que respira, mas sabe que ficou bonit${x.o}.`,
  (x, v) => `Camisa nova do ${x.T} (${R$(v)}): você tirou a etiqueta, lavou do avesso e pendurou na sombra, com mais cuidado do que tem com a própria roupa social.`,
  x => `Você comprou a camisa nova do ${x.T} no primeiro dia de venda e passou a semana perguntando "reparou na camisa?" pra quem não tinha reparado.`,
  (x, v) => `Camisa nova do ${x.T}, a de goleiro, porque a de linha esgotou. ${R$(v)} e uma explicação pronta pra quem perguntar.`,
  x => `A gaveta de camisas do ${x.T} não fecha mais. Você comprou a nova mesmo assim e prometeu doar uma antiga. Não doou.`,
  x => x.n < 0 ? '' : `Camisa nova do ${x.T} com o patch do último título na manga. ${x.n >= 8 ? 'O título é tão antigo que o patch parece peça de museu.' : 'Você passou o dedo no patch o caminho inteiro de volta pra casa.'}`
];
const KCAM = [
  (p, t) => `${cap(quem(p))} te deu a camisa nova do ${t} de presente. Você dormiu com ela a semana toda.`,
  (p, t) => `Camisa nova do ${t}, presente ${doQ(p)}. Você quis usar até na aula de natação, e só desistiu quando explicaram que ela ia desbotar no cloro.`,
  (p, t) => `${cap(quem(p))} apareceu com a camisa nova do ${t}, dois números maior "pra durar". Vai durar até a faculdade.`,
  (p, t) => `Você ganhou a camisa nova do ${t} e pediu pra escreverem seu nome nas costas. ${cap(quem(p))} escreveu com caneta de tecido, em letra de forma, com todo o carinho.`,
  (p, t) => `${cap(quem(p))} trouxe a camisa nova do ${t} embrulhada em jornal de domingo. Você vestiu por cima do pijama e foi assim pro café da manhã.`,
  (p, t) => `Presente ${doQ(p)}: a camisa nova do ${t}, com o número do seu jogador preferido. Você treinou a comemoração dele no corredor até a janta.`
];
const camCost = (G, s) => Math.round(P(CAM[TEAMS[s.t].sz]) * (fora(G) ? 1.4 : 1));
A.camisa = () => {
  const G = B.G; if (!livre(G)) return null;
  const s = st(G), k = s.t; if (!isT(k)) return null;
  const t = TEAMS[k], a = G.me.age;
  if (B.used('tc_cam') >= 1) return { t: 'Uma camisa nova por ano. A gaveta já está pedindo arrego.', icon: '👕' };
  if (G.royal && t.bo) { B.limit('tc_cam', 1); s.cam = (s.cam || 0) + 1; S('hap', 2); s.act = G.year; return { t: pickT(s, 'rcam', [() => 'O Real Bobônia mandou ao palácio a camisa nova, com o brasão bordado e o seu nome nas costas. Cortesia do clube; o protocolo proíbe recusar.', () => 'A camisa nova do Real Bobônia chegou numa almofada de veludo, carregada por dois lacaios. Você usou no café da manhã e derrubou geleia no brasão.', () => 'O clube mandou a camisa nova com uma carta de três páginas pedindo que Vossa Alteza use "pelo menos uma vez em público". Você usou no jardim, pros pavões verem.'], []), icon: '👕', keep: true }; }
  if (a < 18) {
    const par = G.npcs.filter(p => p.alive && !p.away && ['mae', 'pai', 'avo', 'padrasto', 'tio'].includes(p.rel) && p.age >= 18);
    if (!par.length) return { t: 'Este ano não tem ninguém pra te dar a camisa nova de presente.', icon: '👕' };
    const by = byNpc(G, s), p = by && par.includes(by) ? by : B.pick(par);
    B.limit('tc_cam', 1);
    if (G.cls === 'pobre' && B.chance(0.5)) { s.fv = B.clamp(s.fv + 1); return { t: `Você pediu a camisa nova do ${t.s}. ${cap(quem(p))} disse que fica pro Natal. O Natal ainda não confirmou.`, icon: '👕', keep: true }; }
    s.cam = (s.cam || 0) + 1; S('hap', 4); B.bond(p, 2); s.fv = B.clamp(s.fv + 2); s.act = G.year;
    return { t: pickT(s, 'kcam', KCAM, [p, t.s]), icon: '👕', c: 'good', keep: true };
  }
  const v = camCost(G, s);
  if (B.cash() < v) return { t: `A camisa nova custa ${R$(v)}. Seu bolso pediu pra esperar a promoção.`, icon: '👕' };
  B.limit('tc_cam', 1); B.money(-v);
  s.cam = (s.cam || 0) + 1; S('hap', 3); s.fv = B.clamp(s.fv + 2); s.act = G.year;
  const txt = fora(G) ? `A camisa nova do ${t.s} chegou pelo correio depois de dois meses, com uma taxa de importação que doeu mais que derrota em clássico. Total: ${R$(v)}.` : pickT(s, 'cam', CAMT, [ctx(G, s), v]);
  return { t: txt, icon: '👕', c: 'good', keep: true };
};
A.socio = () => {
  const G = B.G; if (!G || G.dead || G.prison) return null;
  const s = st(G), k = s.t; if (!isT(k)) return null;
  if (G.me.age < 18) return { t: `Sócio-torcedor é a partir dos 18. Até lá, você é ${g('sócio', 'sócia')} de coração.`, icon: '🎫' };
  if (s.so) return { t: `Você já é ${g('sócio', 'sócia')}. A carteirinha está na carteira, do lado da foto da família.`, icon: '🎫' };
  const fee = socioFee(k);
  if (!B.pay(fee)) return { t: `A anuidade é ${R$(fee)} e o dinheiro não chega. Fica pra quando o time (e o seu bolso) melhorar.`, icon: '🎫' };
  s.so = G.year; s.fv = B.clamp(s.fv + 3); s.act = G.year; S('hap', 2);
  return { t: `Agora você é ${g('sócio-torcedor', 'sócia-torcedora')} do ${nm(k)}: carteirinha, meia-entrada no estádio e um e-mail por dia. A anuidade (${R$(fee)}) sai da conta todo começo de ano.`, icon: '🎫', c: 'good', keep: true };
};
A.socioOff = () => {
  const G = B.G; if (!G || G.dead) return null;
  const s = st(G); if (!s.so) return null;
  s.so = 0;
  return { t: `Você cancelou o sócio-torcedor do ${nm(s.t)}. O clube não para de mandar e-mail perguntando "onde foi que erramos?". Você olhou a tabela e não respondeu.`, icon: '🎫', keep: true };
};
const barCost = G => P(fora(G) ? 110 : 70);
A.bar = () => {
  const G = B.G; if (!livre(G)) return null;
  const s = st(G), k = s.t; if (!isT(k)) return null;
  const a = G.me.age, ab = fora(G), roy = !!G.royal && !!TEAMS[k].bo;
  if (B.used('tc_bar') >= 1) return { t: `Você já viu o ${clName(k)} deste ano. O próximo, só na próxima temporada.`, icon: '📺' };
  let cost = 0;
  if (a >= 18 && !roy) { cost = barCost(G); if (B.cash() < cost) return { t: `A rodada no bar sai uns ${R$(cost)}. Hoje o clássico vai ser no rádio do celular.`, icon: '📻' }; }
  const cr = rollClassico(G, s), x = ctx(G, s), pl = s.cs || '1 a 0';
  B.limit('tc_bar', 1); if (cost) B.money(-cost);
  s.fv = B.clamp(s.fv + 2); s.act = G.year;
  S('hap', cr === 'v' ? 4 : cr === 'e' ? 2 : -1);
  const res = cr === 'v' ? `${x.T} ${pl} ${x.R}` : cr === 'd' ? `${x.R} ${pl} ${x.T}` : `empate em ${pl}`;
  if (roy) { const K = { v: ['Você comemorou com um pulinho discreto; a Coroa tem limites.', 'No gol, um retrato antigo da família real caiu da parede. Todo mundo decidiu que foi comemoração.'], d: ['O protocolo não prevê derrota. Todo mundo fingiu que não viu.', 'O mordomo desligou o telão com a dignidade de quem fecha um caixão.'], e: ['Empate: o mordomo serviu chá pra acalmar os ânimos.', 'Empate. A Corte passou o jantar debatendo se o juiz merecia ser banido do reino. Ficou pra próxima sessão.'] }; return { t: `${x.cn} no salão do palácio, com telão e o mordomo servindo pipoca em bandeja de prata: ${res}. ${pickT(s, 'rbar' + cr, K[cr].map(t => () => t), [])}`, icon: '📺', keep: true }; }
  if (a < 12) {
    B.parents().forEach(p => B.bond(p, 1));
    const K = { v: ['Você ganhou o direito de escolher a sobremesa.', 'Você comemorou pulando no sofá, e dessa vez ninguém brigou.', 'A família inteira cantou o hino abraçada, com você no meio, desafinando mais alto.'],
      d: ['Você foi dormir mais cedo, de tristeza.', 'Você ficou emburrad' + o() + ' e só aceitou conversar depois do pudim.', 'O jantar foi só de talher. Até o cachorro entendeu o clima.'],
      e: ['Empate: todo mundo foi dormir sem saber se ficava feliz.', 'Empate. Você perguntou se dava pra jogar de novo amanhã. Não dava.'] };
    return { t: `${x.cn} no sofá com a família: ${res}. ${pickT(s, 'bark' + cr, K[cr].map(t => () => t), [])}`, icon: '📺', keep: true };
  }
  const fr = B.friends().filter(p => B.perto(p) && p.age >= Math.min(16, a - 2) && p.tc !== rv(k)).slice(0, 3);
  fr.forEach(p => B.bond(p, 2));
  if (a < 18) {
    const f = fr[0];
    const K = { v: ['Vocês pularam tanto que o vizinho de baixo subiu pra reclamar e ficou pro segundo tempo.', 'No gol, a pizza voou e ninguém se importou: era dia de festa.', 'Vocês gravaram a comemoração e postaram. Teve mais curtida que foto de aniversário.'],
      d: ['A pizza esfriou junto com a esperança.', 'Vocês desligaram a TV aos 40 e foram jogar videogame, onde o placar obedece.'],
      e: ['Empate e pizza: não é vitória, mas também não é derrota.', 'Empate. Pelo menos sobrou pizza pro café da manhã.'] };
    return { t: `${x.cn} na casa ${f ? doQ(f) : 'de um amigo'}, com pizza e refrigerante: ${res}. ${pickT(s, 'bart' + cr, K[cr].map(t => () => t), [])}`, icon: '📺', keep: true };
  }
  const com = fr.length ? ` com ${joinE(fr.map(p => B.first(p)))}` : '';
  if (ab) return { t: `${x.cn} num bar de brasileiros ${x.emc}${com}, no fuso que deu: ${res}. ${cr === 'v' ? 'O pessoal da terra não entendeu por que um bando de gente chorava abraçada.' : cr === 'd' ? `Até o dono do bar, que nem é do ${x.T}, baixou a cabeça.` : 'Empate: deu pra discutir o juiz em português, inglês e mímica.'} Conta: ${R$(cost)}.`, icon: '📺', keep: true };
  const K = {
    v: [() => `Na hora do gol a mesa voou, o garçom se abaixou e ninguém lembra quem pagou o petisco. (Foi você: ${R$(cost)}.)`,
      () => `O bar cantou junto, inclusive o dono, que nem é ${x.T}. Conta: ${R$(cost)}, e cada centavo valeu.`,
      () => `Vocês comemoraram tanto que o garçom trouxe uma porção de fritas por conta da casa. A conta (${R$(cost)}) veio com um desenho de troféu.`],
    d: [() => `Você pagou ${R$(cost)}, e a maior parte da conta foi de tristeza.`,
      () => `Na mesa do lado, a torcida do ${x.R} pediu a música mais alta do bar. Você pediu a conta (${R$(cost)}).`,
      () => `O petisco veio frio, o time jogou frio e a conta (${R$(cost)}) veio quente.`],
    e: [() => `O bar se dividiu em duas metades que só concordaram numa coisa: o juiz. Conta: ${R$(cost)}.`,
      () => `Empate e uma discussão de duas horas sobre impedimento. Cada um saiu com a ideia que trouxe. Conta: ${R$(cost)}.`]
  };
  return { t: `${x.cn} no bar${com}: ${res}${cr === 'v' ? '!' : '.'} ${pickT(s, 'bara' + cr, K[cr], [])}`, icon: '📺', keep: true };
};
A.zoar = () => {
  const G = B.G; if (!G || G.dead || G.prison || B.away() || G.me.age < 10) return null;
  const s = st(G), k = s.t; if (!isT(k)) return null;
  const f = rivalFriend(G);
  if (!f) return { t: `Nenhum amigo seu torce pro ${nm(rv(k))}. A zoeira fica guardada.`, icon: '😏' };
  if (B.used('tc_zoa') >= 1) return { t: `Você e ${B.first(f)} já acertaram as contas do clássico este ano.`, icon: '😏' };
  const cr = rollClassico(G, s), x = ctx(G, s), n = B.first(f), ab = fora(G);
  B.limit('tc_zoa', 1); s.act = G.year;
  if (cr === 'v') {
    S('hap', 3);
    if ((f.bond ?? 50) < 30) {
      B.bond(f, -3);
      return { t: pickT(s, 'zoab', [
        () => `Você zoou ${n} pela vitória no clássico, mas a amizade não estava em dia: ${gp(f, 'ele', 'ela')} ficou brav${gp(f, 'o', 'a')} de verdade e parou de te responder.`,
        () => `A zoeira com ${n} passou do ponto: a amizade já andava fria e ${gp(f, 'ele', 'ela')} te silenciou no grupo. Às vezes a vitória custa caro.`
      ], []), icon: '😏', c: 'bad', keep: true };
    }
    B.bond(f, 1);
    return { t: pickT(s, 'zoa', [
      () => `Você mandou pr${gp(f, 'o', 'a')} ${n} um áudio de dois minutos só de risada. ${gp(f, 'Ele', 'Ela')} respondeu com uma figurinha de palhaço chorando. Amizade é isso.`,
      () => (ab ? '' : `Você apareceu na casa ${doQ(f)} com a camisa do ${x.T} e uma faixa: "${x.T} ${s.cs || '1 a 0'}". ${gp(f, 'Ele', 'Ela')} fechou a porta, abriu de novo e riu junto.`),
      () => `Você trocou a foto do grupo dos amigos pelo placar do clássico. ${n} saiu do grupo e voltou dez minutos depois.`,
      () => `Você mandou pr${gp(f, 'o', 'a')} ${n} uma foto ${x.mdo} fazendo pose de campeão, com a legenda "bom dia". ${gp(f, 'Ele', 'Ela')} respondeu "bom dia" com a foto de um caixão. Empate técnico na zoeira.`,
      () => (ab ? '' : `Você deixou na porta ${doQ(f)} um bolo com o placar do clássico escrito em glacê. ${gp(f, 'Ele', 'Ela')} comeu o bolo inteiro "pra apagar a prova".`)
    ], []), icon: '😏', c: 'good', keep: true };
  }
  if (cr === 'e') {
    S('hap', 1); B.bond(f, 2);
    return { t: pickT(s, 'zoae', [
      () => `Empate não dá zoeira. Você e ${n} combinaram de culpar o juiz juntos, e isso uniu vocês.`,
      () => `Empate no clássico. Você e ${n} trocaram figurinhas de "foi roubado", cada um falando de um lance diferente.`,
      () => `Com o empate, você e ${n} assinaram um tratado de paz que vale até o próximo clássico. Testemunha: o grupo dos amigos.`
    ], []), icon: '🤝', keep: true };
  }
  S('hap', -1); B.bond(f, 2);
  return { t: pickT(s, 'zoad', [
    () => `Era pra ser a sua vez de zoar, mas o clássico foi do ${x.R}. ${n} já tinha mandado trinta figurinhas antes de você acordar. Você aguentou calad${o()}.`,
    () => `${n} apareceu com uma faixa "${x.R} ${s.cs || '1 a 0'}" e pendurou no seu portão. Você deixou lá uma semana, por honestidade esportiva.`,
    () => `${n} mudou o seu nome no grupo dos amigos pra "${g('Freguês', 'Freguesa')} do ${x.R}". Você aceitou o apelido com a dignidade possível.`,
    () => `Você tentou fugir do assunto, mas ${n} cantou o hino do ${x.R} no seu ouvido o dia inteiro. Amizade é isso também.`
  ], []), icon: '😖', keep: true };
};
A.net = () => {
  const G = B.G; if (!livre(G) || !fora(G) || G.me.age < 12) return null;
  const s = st(G), k = s.t; if (!isT(k)) return null;
  if (B.used('tc_net') >= 1) return { t: 'Você já perdeu uma noite de sono pelo time este ano. O corpo pediu trégua.', icon: '📱' };
  B.limit('tc_net', 1);
  const x = ctx(G, s), j = jogo(G, s), h = B.pick(['3', '4', '5']);
  s.fv = B.clamp(s.fv + 2); s.act = G.year;
  S('hap', j.r === 'v' ? 3 : j.r === 'e' ? 1 : -1); S('hea', -1);
  const ab = `Jogo do ${x.T} às ${h} da manhã no horário daí. Você assistiu debaixo do cobertor, com o fone no máximo e o brilho do celular no mínimo.`;
  const res = j.r === 'v' ? `Vitória por ${j.pl}! Você comemorou com um grito mudo, socando o travesseiro.` : j.r === 'e' ? `Empate em ${j.pl}. Você voltou a dormir sem saber se valeu a pena.` : `Derrota por ${j.pl}. Você perdeu o jogo e o sono, nessa ordem.`;
  return { t: (j.cl ? `Era o ${x.cn}! ` : '') + ab + ' ' + res, icon: '📱', c: j.r === 'v' ? 'good' : '', keep: true };
};
A.radio = () => {
  const G = B.G; if (!G || G.dead || !G.prison) return null;
  const s = st(G), k = s.t; if (!isT(k)) return null;
  if (B.used('tc_radio') >= 1) return { t: 'A pilha do radinho acabou e a próxima só chega ano que vem.', icon: '📻' };
  B.limit('tc_radio', 1);
  const x = ctx(G, s), j = jogo(G, s);
  S('hap', j.r === 'v' ? 3 : j.r === 'e' ? 1 : -1);
  const res = j.r === 'v' ? `o ${x.T} ganhou de ${j.pl}` : j.r === 'e' ? `empate em ${j.pl}` : `o ${x.T} perdeu de ${j.pl}`;
  return { t: `Pelo radinho de pilha emprestado por ${g('um colega', 'uma colega')} de cela: ${res}. ${j.r === 'v' ? 'Você comemorou batendo de leve na grade, pra não arrumar problema.' : j.r === 'd' ? 'O narrador sofreu junto com você, o que ajudou um pouco.' : 'Metade do jogo foi chiado, a outra metade, nervoso.'}`, icon: '📻', c: j.r === 'v' ? 'good' : '', keep: true };
};
const canChoose = G => { const s = S0(G); return !!G && !!G.me && !(s && isT(s.t)) && G.me.age >= 12 && G.country === 'BR' && !G.prison && !G.dead; };
A.escolher = k => {
  const G = B.G; if (!canChoose(G) || !isT(k)) return null;
  const s = st(G), a = G.me.age;
  s.ok = 1; s.t = k; s.y0 = G.year; s.self = a; s.fv = B.rand(35, 60); s.i5 = 1; s.act = G.year;
  teamInit(G, s, k);
  s.fam = { g: 1, y0: G.year, tit: 0 };
  S('hap', 3);
  return { t: `Aos ${a} anos, você escolheu um time do coração: o ${nm(k)}. ${B.pick(['Os amigos acharam tarde; você acha que amor não tem idade.', 'Comprou um chaveiro no mesmo dia e já sabe metade do hino.', `${cap(TEAMS[k].m)} ganhou ${g('um torcedor novo', 'uma torcedora nova')} e nem sabe.`])}`, icon: TEAMS[k].i, c: 'good', keep: true };
};

// ======================================================================
// TELA "MEU TIME"
// ======================================================================
const act = fn => () => UI().act(fn);
const paixaoW = v => (v < 30 ? 'morna' : v < 60 ? 'firme' : v < 85 ? 'quente' : 'sem limites');
const listTit = l => l.slice(-4).map(x => (COMP[x[1]] ? COMP[x[1]][1] : 'Título') + ' ' + x[0]).join(' · ');
const relLow = p => B.relName(p).toLowerCase();
const viewEscolha = G => {
  const city = G.city, reg = regiao(city);
  const loc = BR_IDS.filter(k => TEAMS[k].c.includes(city));
  const regn = BR_IDS.filter(k => !loc.includes(k) && reg && TEAMS[k].r === reg && TEAMS[k].sz !== 'p').slice(0, 2);
  const gig = BR_IDS.filter(k => TEAMS[k].sz === 'g' && !loc.includes(k) && !regn.includes(k));
  const opts = loc.concat(regn, gig);
  if (!loc.length) opts.push('bobofc');
  const items = [{ note: 'Você ainda não tem time do coração. Nunca é tarde: tem gente que escolhe aos 40 e torce como se fosse desde o berço.' }, { h: 'Escolha o seu' }];
  for (const k of opts) { const t = TEAMS[k]; items.push({ icon: t.i, t: t.n, s: `${cap(t.cor)} · ${SIZEW[t.sz]}${t.c.length ? ' · ' + t.c[0] : k === 'bobofc' ? ' · o time da cidade' : ''}`, fn: act(() => A.escolher(k)) }); }
  return { title: 'Escolher um time', items };
};
const origem = (G, s) => {
  if (s.vc) return `Trocou de time em ${s.vc}${isT(s.ant) ? ' (antes era do ' + nm(s.ant) + ')' : ''}`;
  if (s.self != null) return `Escolheu sozinh${o()}, aos ${s.self} anos`;
  if (s.by && s.esc) return `Escolheu o time ${byName(s).replace(/^pel/, 'd')}, aos ${s.esc} anos`;
  if (s.by) return `Batizad${o()} ${byName(s)}`;
  return 'Desde que se entende por gente';
};
TC.view = () => {
  const G = B.G, s = st(G), k = isT(s.t) ? s.t : '';
  if (!k) return canChoose(G) ? viewEscolha(G) : { title: 'Meu time', items: [{ empty: 'Você ainda não tem time do coração.' }] };
  const t = TEAMS[k], a = G.me.age, my = (s.tit || []).filter(x => x[2] === k), roy = !!G.royal && !!t.bo;
  const cidade = k === 'bobofc' ? 'o time de ' + (s.bc || G.city) : t.bo ? 'Bobônia' : t.c.join(', ');
  const ano = s.yk && s.yk.y === G.year && s.yk.k ? ' · ' + YK[s.yk.k] : '';
  const top = `<div class="prof"><div class="pa" style="font-size:46px">${t.i}</div><div><h4>${esc(t.n)}</h4><p>${esc(cap(t.cor))} · mascote: ${esc(t.m.slice(2))}</p><p>${esc(t.st)} · ${esc(cidade)}</p><p>${esc(divN(k, s.d))}${esc(ano)}</p></div></div>`;
  const items = [];
  if (G.prison) items.push({ note: '📻 Na cela, o time chega pelo radinho de pilha.' });
  else if (B.away()) items.push({ note: '🛰️ Longe da Terra: o placar chega com vinte minutos de atraso.' });
  else if (fora(G)) items.push({ note: `📱 Morando fora, você acompanha o ${esc(t.s)} de longe, pelo celular, no fuso que der.` });
  items.push({ h: 'Sua história' });
  items.push({ icon: '📅', t: `${g('Torcedor', 'Torcedora')} desde ${s.y0 || G.birthYear}`, s: origem(G, s) });
  items.push({ icon: '❤️', t: 'Paixão pelo time', r: paixaoW(s.fv), meter: { v: s.fv } });
  items.push({ icon: '🏆', t: 'Títulos vividos', r: String(my.length), s: my.length ? listTit(my) : s.ul == null ? 'O clube ainda espera o primeiro título nacional' : `Último título do clube: ${s.ul}` });
  if (s.est) items.push({ icon: '🏅', t: 'Estaduais vividos', r: String(s.est) });
  if (s.vic) items.push({ icon: '🥈', t: 'Vices', r: String(s.vic), s: 'Doeram todos' });
  const rb = s.reb.filter(x => x[1] === k), ac = s.ace.filter(x => x[1] === k);
  items.push({ icon: '🕯️', t: 'Rebaixamentos sofridos', r: String(rb.length), s: rb.length ? 'Anos de luto: ' + rb.slice(-5).map(x => x[0]).join(', ') : 'Nenhum, até agora' });
  if (ac.length) items.push({ icon: '🎉', t: 'Acessos comemorados', r: String(ac.length), s: ac.slice(-5).map(x => x[0]).join(', ') });
  const n = s.ul == null ? -1 : G.year - s.ul;
  if (n < 0 || n >= 5) items.push({ icon: '⏳', t: 'Fila', s: n < 0 ? 'Nunca ganhou um título nacional' : `${n} anos sem título` });
  const cl = s.cl, cy = s.cy === G.year ? ` · este ano: ${s.cr === 'v' ? 'vitória' : s.cr === 'd' ? 'derrota' : 'empate'} (${s.cs})` : '';
  items.push({ icon: '⚔️', t: `${clName(k)} (contra o ${nm(t.rv)})`, s: `${cl[0]} vitória${cl[0] === 1 ? '' : 's'}, ${cl[1]} empate${cl[1] === 1 ? '' : 's'}, ${cl[2]} derrota${cl[2] === 1 ? '' : 's'}${cy}` });
  items.push({ icon: '🏟️', t: 'Jogos no estádio', r: String(s.jg || 0), s: s.jg ? `Com você lá: ${s.jv || 0} vitória${s.jv === 1 ? '' : 's'} e ${s.jd || 0} derrota${s.jd === 1 ? '' : 's'}` : 'Nenhum ainda' });
  if (s.cam) items.push({ icon: '👕', t: 'Camisas', r: String(s.cam) });
  items.push({ icon: '🎫', t: roy ? g('Sócio honorário', 'Sócia honorária') : g('Sócio-torcedor', 'Sócia-torcedora'), s: roy ? 'Camarote real, cortesia da Coroa' : s.so ? `Desde ${s.so} · ${R$(socioFee(k))}/ano · meia-entrada` : g('Não é sócio', 'Não é sócia') });
  // família
  const famL = G.npcs.filter(p => p.alive && !p.away && p.age >= 4 && (isT(p.tc) || p.tc === '-') && ['pai', 'mae', 'padrasto', 'avo', 'irmao', 'conjuge', 'namorado', 'noivo', 'filho', 'neto'].includes(p.rel)).slice(0, 10);
  const gone = s.by && !byNpc(G, s) && s.by.id && B.npc(s.by.id) && !B.npc(s.by.id).alive;
  if (famL.length || gone || (s.fam && s.fam.g >= 2)) {
    items.push({ h: 'A família' });
    if (s.fam && s.fam.g >= 2) items.push({ note: `🧬 ${esc(cap(ordF(s.fam.g)))} geração da família no ${esc(t.s)}, desde ${esc(s.fam.y0)}.${s.fam.tit ? ' Quem veio antes viu ' + esc(s.fam.tit) + (s.fam.tit === 1 ? ' título.' : ' títulos.') : ''}` });
    if (gone) items.push({ note: `🕯️ ${s.by.g === 'f' ? 'Sua' : 'Seu'} ${esc(B.relName({ rel: s.by.r, g: s.by.g }).toLowerCase())} ${esc(s.by.n)}, que te passou o amor pelo ${esc(t.s)}, torce lá de cima.` });
    for (const p of famL) items.push({ av: p, t: `${B.first(p)} · ${relLow(p)}`, s: p.tc === '-' ? 'Não liga pra futebol' : p.tc === k ? `${nm(p.tc)}, como você` : p.tc === t.rv ? `${nm(p.tc)}, o rival 😬` : nm(p.tc) });
  }
  const rf = B.friends().filter(p => !p.away && p.age >= 6 && p.tc === t.rv).slice(0, 2), pc = parceiros(G).slice(0, 2);
  if (rf.length || pc.length) {
    items.push({ h: 'Os amigos' });
    for (const p of pc) items.push({ av: p, t: B.first(p), s: `${gp(p, 'Parceiro', 'Parceira')} de arquibancada` });
    for (const p of rf) items.push({ av: p, t: B.first(p), s: `${gp(p, 'Torcedor', 'Torcedora')} do ${nm(t.rv)}: o rival da turma` });
  }
  items.push(...acoes(G, s, k));
  return { title: 'Meu time', top, items };
};
const acoes = (G, s, k) => {
  const t = TEAMS[k], a = G.me.age, out = [{ h: 'Ações' }], ab = fora(G), roy = !!G.royal && !!t.bo;
  if (G.prison) { out.push({ icon: '📻', t: 'Ouvir o jogo no radinho de pilha', s: B.used('tc_radio') ? 'Já ouviu este ano' : 'Um jogo por ano, com chiado', fn: act(A.radio) }); return out; }
  if (B.away()) { out.push({ note: 'As ações voltam quando você voltar pra Terra.' }); return out; }
  if (ab) { if (a >= 12) out.push({ icon: '📱', t: 'Ver o jogo pela internet', s: B.used('tc_net') ? 'Já viu este ano' : 'De madrugada, no fuso que der', fn: act(A.net) }); }
  else if (a >= 8) out.push({ icon: '🏟️', t: roy ? 'Ir ao camarote real' : 'Ir ao estádio', s: B.used('tc_est') ? 'Já foi este ano' : roy ? 'Cortesia da Coroa' : a < 18 ? 'Com um adulto da família' : R$(ticket(s)) + (s.so ? ' (meia de sócio)' : ''), fn: act(A.estadio) });
  else out.push({ icon: '🏟️', t: 'Ir ao estádio', s: 'A partir dos 8 anos', dis: true });
  out.push({ icon: '👕', t: roy ? 'Receber a camisa nova' : a < 18 ? 'Pedir a camisa nova de presente' : ab ? 'Encomendar a camisa nova' : 'Comprar a camisa nova', s: B.used('tc_cam') ? 'Já este ano' : roy ? 'Cortesia do clube' : a < 18 ? 'Quem paga são os adultos' : R$(camCost(G, s)) + (ab ? ' com frete e taxa' : ''), fn: act(A.camisa) });
  if (a >= 18 && !roy) out.push(s.so ? { icon: '🎫', t: `Deixar de ser ${g('sócio-torcedor', 'sócia-torcedora')}`, s: `${g('Sócio', 'Sócia')} desde ${s.so}`, fn: act(A.socioOff) } : { icon: '🎫', t: `Virar ${g('sócio-torcedor', 'sócia-torcedora')}`, s: `${R$(socioFee(k))}/ano · meia-entrada no estádio`, fn: act(A.socio) });
  const bt = roy ? 'Ver o clássico no salão do palácio' : a >= 18 ? (ab ? 'Ver o clássico num bar de brasileiros' : 'Ver o clássico no bar com os amigos') : a >= 12 ? 'Ver o clássico na casa de um amigo' : 'Ver o clássico com a família';
  out.push({ icon: '📺', t: bt, s: B.used('tc_bar') ? 'Já viu o clássico deste ano' : clName(k) + (a >= 18 && !roy ? ' · ' + R$(barCost(G)) : ''), fn: act(A.bar) });
  if (a >= 10) {
    const f = rivalFriend(G);
    if (f) {
      const n = B.first(f), lb = s.cy === G.year ? (s.cr === 'v' ? `Zoar ${n}` : s.cr === 'd' ? `Aguentar a zoeira de ${n}` : `Comentar o empate com ${n}`) : `Provocar ${n}`;
      out.push({ icon: '😏', t: lb, s: B.used('tc_zoa') ? 'Contas acertadas este ano' : `${gp(f, 'Amigo', 'Amiga')} que torce pro ${nm(t.rv)}`, fn: act(A.zoar) });
    } else out.push({ icon: '😏', t: 'Zoar o amigo rival', s: `Nenhum amigo seu torce pro ${nm(t.rv)}. Ainda.`, dis: true });
  }
  return out;
};
TC.st = st; TC.teams = TEAMS; TC.team = myT; TC.A = A; TC.proRel = proRel;

B.addMenu('acts', {
  id: 'tc_menu', order: 38, min: 5, top: true, prison: true,
  cond: G => !!myT(G) || canChoose(G),
  item: G => {
    const k = myT(G);
    if (!k) return { icon: '⚽', t: 'Escolher um time do coração', s: 'Nunca é tarde pra arrumar um sofrimento', go: true, fn: () => UI().push(TC.view) };
    const s = G.tc, t = TEAMS[k], hot = !!(s.yk && s.yk.y === G.year && ['tit', 'lib', 'copa', 'ace'].includes(s.yk.k));
    return { icon: t.i, t: 'Meu time', s: `${t.s} · ${divN(k, s.d)}${hot ? ' · ' + YK[s.yk.k] : ''}${s.so ? ' · ' + g('sócio', 'sócia') : ''}`, hot, go: true, fn: () => UI().push(TC.view) };
  }
});
B.addMenu('me', {
  id: 'tc_me', order: 63, prison: true,
  cond: G => !!myT(G) && G.me.age >= 5,
  item: G => { const s = G.tc, k = s.t, t = TEAMS[k], n = (s.tit || []).filter(x => x[2] === k).length; return { icon: t.i, t: 'Time do coração', s: `${t.s} · ${n === 1 ? '1 título vivido' : n + ' títulos vividos'}`, go: true, fn: () => UI().push(TC.view) }; }
});
B.addMenu('person', {
  id: 'tc_pessoa', order: 72, min: 5,
  cond: (G, p) => !!p && p.alive && p.rel !== 'pet' && p.age >= 5 && (isT(p.tc) || p.tc === '-') && !!myT(G),
  item: (G, p) => {
    if (p.tc === '-') return { icon: '🥱', t: 'Não liga pra futebol', s: 'Acha que impedimento é coisa de cartório' };
    const my = myT(G), t = TEAMS[p.tc];
    return { icon: t.i, t: `${gp(p, 'Torcedor', 'Torcedora')} do ${t.s}`, s: p.tc === my ? 'Mesmo time que você' : p.tc === rv(my) ? 'Torce pro maior rival do seu time 😬' : 'Outro time, mas dá pra conviver' };
  }
});

// ======================================================================
// EVENTOS (prefixo tc_): 2 popups raros e alguns automáticos, só no diário
// ======================================================================
const popOk = G => { const s = S0(G); return !s || s.pop == null || G.year - s.pop >= 6; };
const temTime = G => !!myT(G);
const semLinha = G => { const s = S0(G); return !s || s.ln !== G.year; };
const marca = G => { const s = S0(G); if (s) s.ln = G.year; };

// casa dividida: os pais torcem pra times diferentes (4 a 8 anos)
const lado = (G, w, l) => {
  const s = st(G);
  if (w.tc !== s.t) { s.t = w.tc; teamInit(G, s, w.tc); }
  s.by = { r: w.rel, g: w.g, n: w.first, id: w.id }; s.esc = G.me.age;
  B.bond(w, 4); B.bond(l, -1); S('hap', 3);
  return `Você escolheu o ${nm(w.tc)}. ${cap(quem(w))} comemorou como gol de final; ${quem(l)} disse que respeita e passou a semana cantando o hino do ${nm(l.tc)} perto de você, só por garantia.`;
};
B.ev({
  id: 'tc_casa_dividida', min: 4, max: 8, p: 0.35, icon: '🏠', title: 'Casa dividida',
  cond: G => { const s = S0(G); return !!s && s.cd === 1 && temTime(G) && livre(G) && popOk(G); },
  setup: G => {
    const s = st(G), ps = B.npcs(['mae', 'pai']).filter(p => !p.away && isT(p.tc));
    s.cd = 2;
    if (ps.length < 2 || ps[0].tc === ps[1].tc) return null;
    s.pop = G.year;
    return { a: ps[0], b: ps[1] };
  },
  text: (G, c) => {
    const dois = c.a.g === 'f' && c.b.g === 'f' ? 'As duas' : 'Os dois';
    const cls = rv(c.a.tc) === c.b.tc ? `Dia de ${clName(c.a.tc)} na TV` : 'Domingo de futebol na TV';
    return `${cls}: ${quem(c.a)} está com a camisa do ${nm(c.a.tc)}; ${quem(c.b)}, com a do ${nm(c.b.tc)}. ${dois} olham pra você ao mesmo tempo. Chegou a hora de escolher um time de verdade.`;
  },
  choices: [
    { t: (G, c) => `Ficar com o ${nm(c.a.tc)}`, fx: (G, c) => lado(G, c.a, c.b) },
    { t: (G, c) => `Ficar com o ${nm(c.b.tc)}`, fx: (G, c) => lado(G, c.b, c.a) },
    { t: 'Pedir um picolé e fugir da pergunta', fx: G => { S('hap', 2); return `Você pediu um picolé, ganhou dois (um de cada lado) e saiu da sala. Na dúvida, continua do ${nm(myT(G))}, o time do batizado.`; } }
  ]
});

// virar casaca na adolescência (raro, com escolha)
B.ev({
  id: 'tc_casaca', min: 13, max: 17, p: 0.03, icon: '🧥', title: 'Virar a casaca?',
  cond: G => { const s = S0(G), k = myT(G); return !!k && !TEAMS[k].bo && !s.vc && s.fv < 85 && livre(G) && !fora(G) && popOk(G) && !(s.yk && s.yk.y === G.year && ['tit', 'lib', 'copa', 'ace'].includes(s.yk.k)); },
  setup: G => {
    const s = st(G), my = s.t;
    const fr = B.friends().filter(p => B.perto(p) && p.age >= 10 && isT(p.tc) && p.tc !== my && !TEAMS[p.tc].bo);
    const f = fr.find(p => p.tc === rv(my)) || (fr.length ? B.pick(fr) : null);
    const nt = f ? f.tc : rv(my);
    const n = s.ul == null ? -1 : G.year - s.ul;
    s.pop = G.year;
    return { f, nt, why: n < 0 || n >= G.me.age ? 'fila' : B.pick(['goleada', 'ultimo']), n };
  },
  text: (G, c) => {
    const T = nm(myT(G)), NT = nm(c.nt);
    const w = c.why === 'fila' ? `O ${T} ${c.n < 0 ? 'nunca ganhou nada' : 'não ganha nada desde antes de você nascer'} e, pra piorar, perdeu de novo no fim de semana.`
      : c.why === 'goleada' ? `O ${T} levou de 5 a 0 em casa, com gol contra e pênalti perdido.` : `Pela terceira rodada seguida, o ${T} tomou gol no último minuto.`;
    return `${w} Na escola, ${c.f ? quem(c.f) + ', que é do ' + NT + ',' : 'um colega de sala'} te ofereceu uma camisa do ${NT}: "Larga esse time e vem pro lado que ganha."`;
  },
  choices: [
    { t: 'Virar a casaca', fx: (G, c) => {
      const s = st(G), old = s.t, by = byNpc(G, s);
      if (!isT(c.nt) || c.nt === old) return 'No fim, você ficou onde estava.';
      switchTeam(G, s, c.nt, true);
      s.fv = 45;
      G.npcs.filter(p => p.alive && !p.away && FAM.includes(p.rel) && p.tc === old).forEach(p => B.bond(p, -4));
      if (c.f) B.bond(c.f, 4);
      B.memory(`Virou casaca: trocou o ${nm(old)} pelo ${nm(c.nt)}`, '🧥');
      return `Você apareceu no almoço de domingo com a camisa do ${nm(c.nt)}. ${by ? cap(quem(by)) + ' largou o garfo e ficou um tempão olhando pro prato.' : 'A família inteira largou o garfo ao mesmo tempo.'}${c.f ? ' ' + B.first(c.f) + ' te recebeu de braços abertos.' : ''} Na família, agora você é "${g('o vira-casaca', 'a vira-casaca')}".`;
    } },
    { t: G => `Jamais! Morro ${nm(myT(G))}`, fx: (G, c) => {
      const s = st(G), by = byNpc(G, s);
      s.fv = B.clamp(s.fv + 15); S('hap', 2); if (c.f) B.bond(c.f, 1);
      return { t: `Você devolveu a camisa e jurou amor eterno ao ${nm(s.t)}, por escrito, na última página do caderno.${by ? ' ' + cap(quem(by)) + ' ficou sabendo e quase chorou de orgulho.' : ''}`, c: 'good' };
    } },
    { t: 'Aceitar a camisa, mas só pra dormir', fx: (G, c) => { S('hap', 1); if (c.f) B.bond(c.f, 3); return `Você aceitou a camisa do ${nm(c.nt)} e usa só de pijama. No coração, continua ${nm(myT(G))}; no guarda-roupa, a situação é delicada.`; } }
  ]
});

// automáticos (só diário): no máximo uma linha do time por ano
const auto = (id, min, max, p, icon, fx, more = {}) => B.ev(Object.assign({
  id, min, max, p, icon,
  cond: G => temTime(G) && livre(G) && semLinha(G) && (!more.c || more.c(G)),
  fx: (G, c) => { const s = st(G), t = fx(G, ctx(G, s), c, s); if (t) marca(G); return t; }
}, more.setup ? { setup: more.setup } : {}));
// troca na infância: pequena chance, e treta com a família
B.ev({
  id: 'tc_a_troca', min: 6, max: 11, p: 0.012, icon: '🔄',
  cond: G => { const s = S0(G), k = myT(G); return !!k && !TEAMS[k].bo && !s.vc && livre(G) && !fora(G) && semLinha(G); },
  setup: G => { const s = st(G), fr = B.friends().find(p => isT(p.tc) && p.tc !== s.t && !TEAMS[p.tc].bo); const nt = fr ? fr.tc : (pickTeam(G, [s.t]) || rv(s.t)); return isT(nt) ? { nt, fr } : null; },
  fx: (G, c) => {
    const s = st(G), old = s.t, by = byNpc(G, s), NT = nm(c.nt);
    const why = c.fr && c.fr.tc === c.nt ? `porque ${quem(c.fr)} é` : B.pick(['por causa do mascote', 'porque a camisa é mais bonita', `porque o ${NT} ganhou no domingo`]);
    marca(G);
    if (B.chance(0.4)) return `🔄 Você anunciou em casa que agora torce pro ${NT}, ${why}. ${by ? cap(quem(by)) : 'A família'} passou uma semana sem falar de futebol com você. Na outra semana você voltou pro ${nm(old)} como se nada tivesse acontecido, e ninguém tocou no assunto.`;
    switchTeam(G, s, c.nt, true);
    if (by) B.bond(by, -4);
    return { t: `🔄 Você anunciou em casa que agora torce pro ${NT}, ${why}. ${by ? cap(quem(by)) + ' largou o garfo, olhou pro teto e perguntou "onde foi que eu errei?".' : 'A família reagiu como se você tivesse pintado a sala de outra cor.'} Não teve volta: agora você é ${NT}.`, c: 'bad' };
  }
});
auto('tc_a_superst', 12, 85, 0.025, '🧦', (G, x, c, s) => pickT(s, 'sup', [
  () => `🧦 Você descobriu que o ${x.T} só ganha quando você assiste de meia trocada. Agora assiste sempre de meia trocada. O time ganhou dois dos últimos nove.`,
  () => `🧦 Superstição nova: você não pode ver pênalti do ${x.T}. Sai da sala e volta pelo grito. Até hoje não viu nenhum.`,
  () => `🧦 Você usa a mesma camisa do ${x.T} em todo jogo importante e não lava "pra não tirar a sorte". A família pediu, com todo o respeito, que você reconsidere.`
], []));
auto('tc_a_bandeira', 18, 90, 0.02, '🚩', (G, x) => `🚩 No dia do ${x.cn}, você pendurou a bandeira do ${x.T} na janela. O vizinho, que torce pro ${x.R}, respondeu com uma maior. A guerra fria de varanda dura até hoje.`, { c: G => !fora(G) && !G.royal });
auto('tc_a_ninar', 20, 55, 0.06, '🍼', (G, x, c) => `🍼 Você ninou ${B.first(c.k)} cantando o hino do ${x.T}. ${gp(c.k, 'Ele', 'Ela')} dormiu na segunda estrofe. Sua teoria: hino de campeão acalma.`,
  { setup: G => { const k = B.kids().find(p => p.age <= 2 && p.tc === myT(G)); return k ? { k } : null; } });
auto('tc_a_social', 22, 65, 0.025, '👔', (G, x) => `👔 Dia de clássico: você foi trabalhar com a camisa do ${x.T} por baixo da roupa social. No gol, desabotoou na frente da chefia sem pensar.`, { c: G => !!G.job && !fora(G) });

// ======================================================================
// INTEGRAÇÃO: eventos de torcida que já existem passam a usar o nome do seu time (wrappers em tempo de execução)
// ======================================================================
const EVT = id => B.EVENTS.find(e => e && e.id === id) || null;
const seFalta = (id, faz) => { if (!EVT(id) && B.tarde) B.tarde(faz); else faz(); }; // o arquivo do evento pode chegar depois (as ondas do index.html)
const mapR = (r, f) => { if (typeof r === 'string') return f(r); if (r && typeof r === 'object' && typeof r.t === 'string') return Object.assign({}, r, { t: f(r.t) }); return r; };
const wrapText = (id, fn) => seFalta(id, () => {
  const e = EVT(id); if (!e) return;
  const t0 = e.text;
  e.text = (G, c) => { const base = typeof t0 === 'function' ? t0(G, c) : t0; try { return fn(base, G, c) || base; } catch (er) { return base; } };
});
const wrapCh = (id, re, fn, tFn) => seFalta(id, () => {
  const e = EVT(id); if (!e || !Array.isArray(e.choices)) return;
  const ch = e.choices.find(x => x && typeof x.t === 'string' && re.test(x.t)); if (!ch || typeof ch.fx !== 'function') return;
  const f0 = ch.fx;
  ch.fx = function (G, c) { const r = f0.apply(this, arguments); try { return mapR(r, t => fn(t, G, c) || t); } catch (er) { return r; } };
  if (tFn) { const t0 = ch.t; ch.t = (G, c) => { try { return tFn(G, c) || t0; } catch (er) { return t0; } }; }
});
const wrapFx = (id, fn) => seFalta(id, () => {
  const e = EVT(id); if (!e || typeof e.fx !== 'function') return;
  const f0 = e.fx;
  e.fx = function (G, c) { const r = f0.apply(this, arguments); try { return mapR(r, t => fn(t, G, c) || t); } catch (er) { return r; } };
});
const comT = (G, f) => { const k = myT(G); return k ? f(k) : ''; };
wrapText('rz_churrasco_futebol', (t, G, c) => comT(G, k => {
  const p = c && c.p;
  if (p && p.tc == null) p.tc = B.chance(0.7) ? rv(k) : (pickTeam(G, [k]) || rv(k));
  const quemE = p && p.tc === k ? `, que também é do ${nm(k)} (e ${gp(p, 'corneteiro', 'corneteira')} profissional),` : p && isT(p.tc) ? `, que torce pro ${nm(p.tc)},` : '';
  return t.replace(' falou mal do seu time', `${quemE} falou mal do ${nm(k)}`);
}));
wrapCh('rz_ubobo_cardapio', /^Futebol$/, (t, G) => comT(G, k => t.replace('Vocês torcem pro mesmo time!', `Ele também é do ${nm(k)}!`).replace('Times rivais.', `Ele torce pro ${nm(rv(k))}.`)));
wrapCh('tn_jantar_sogros', /futebol com o sogro/, (t, G) => comT(G, k => t.replace('Mesmo time!', `Mesmo time: o ${nm(k)}!`).replace('Time rival.', `Ele torce pro ${nm(rv(k))}.`)));
wrapCh('tn_aparelho', /cores do time/, (t, G) => comT(G, k => t.replace('as cores do seu time', `as cores do ${nm(k)} (${TEAMS[k].cor})`)));
wrapCh('ol_ultimas_vontades', /cinzas no estádio/, (t, G) => comT(G, k => t.replace('pro clube', `pro ${nm(k)}`)), G => comT(G, k => `Pedir pra espalharem as cinzas no ${TEAMS[k].st}`));
wrapCh('md_bobolexa', /^Cancelar a ração/, (t, G) => comT(G, k => t.replace('o hino do time rival', `o hino do ${nm(rv(k))}`)));
wrapFx('md_roupa', (t, G) => comT(G, k => t.replace('a camisa do time de 20 anos atrás', `a camisa do ${nm(k)} de 20 anos atrás`)));
wrapCh('sc_tec_churrasco', /assunto pro futebol/, (t, G) => comT(G, k => t.replace('o clássico de domingo', `o ${clName(k)} de domingo`)));
wrapCh('s_churrasco_3', /^Propor uma trégua/, (t, G) => comT(G, k => t.replace('torcem pro mesmo time', `torcem pro mesmo time, o ${nm(k)},`)));
wrapFx('tr_madrugada', (t, G) => comT(G, k => t.replace('o jogo do seu time', `o jogo do ${nm(k)}`)));
wrapText('pt_papagaio_hino', (t, G, c) => {
  const d = c && c.d; if (!d || !myT(G)) return '';
  if (d.tc == null) d.tc = famTeam(G, myT(G));
  return isT(d.tc) ? t.replace(/o hino do time rival (.+?) e canta/, (m0, q) => `o hino do ${nm(rv(d.tc))} (o time rival ${q}) e canta`) : '';
});
wrapText('x_classico', (t, G) => {
  const f = G && G.career && G.career.fb; if (!f || !f.club) return '';
  const ck = clubKey(f.club); if (!ck) return '';
  const my = myT(G), opp = rv(ck);
  if (my && opp === my) { const by = byNpc(G, G.tc); return `Final contra o ${nm(my)}, o seu time do coração. 0 a 0, último minuto, e a bola sobra pra você na entrada da área. Na arquibancada, ${by ? quem(by) : 'a sua família'} não sabe pra quem torcer.`; }
  return `Final do campeonato contra o ${nm(opp)}, o maior rival do ${ck === my ? nm(ck) + ', o time do seu coração (e agora o seu time de verdade)' : f.club}. 0 a 0, último minuto. A bola sobra pra você na entrada da área!`;
});
// tatuagem de impulso: uma opção a mais, o escudo do time
seFalta('a_tatuagem', () => {
  const e = EVT('a_tatuagem');
  if (e && Array.isArray(e.choices)) {
    e.choices.splice(Math.max(0, e.choices.length - 1), 0, {
      t: G => `O escudo do ${nm(myT(G))}`, cond: G => !!myT(G),
      fx: G => {
        const k = myT(G); if (!k) return 'Você mudou de ideia na porta do estúdio.';
        const v = P(400); if (!B.pay(v)) return 'Na hora de pagar, o cartão recusou. O escudo vai ter que esperar o próximo título.';
        const s = st(G); s.fv = B.clamp(s.fv + 10); S('hap', 4);
        return { t: B.pick([
          `O escudo do ${nm(k)} no braço, com ${TEAMS[k].m} piscando o olho. Se um dia você trocar de time, vai ter que trocar pra manga comprida.`,
          `Escudo do ${nm(k)} na panturrilha. O tatuador, que torce pro ${nm(rv(k))}, fez com todo o profissionalismo e uma cara de dor.`
        ]), c: 'good' };
      }
    });
  }
});

// ======================================================================
// tela de morte e conquistas
// ======================================================================
B.css('.tc-death{margin:12px 0 4px}.tc-death p{margin:4px 0 0;opacity:.9}');
B.DEATH.push({
  id: 'tc_time', order: 47,
  html: G => {
    const s = S0(G); if (!s || !isT(s.t) || !G.me || G.me.age < 8) return '';
    const t = TEAMS[s.t], n = (s.tit || []).filter(x => x[2] === s.t).length, r = (s.reb || []).filter(x => x[1] === s.t).length, jg = s.jg || 0;
    const bits = [n ? (n === 1 ? 'viu 1 título' : `viu ${n} títulos`) : 'não viu título, mas nunca largou', r ? (r === 1 ? 'sofreu 1 rebaixamento' : `sofreu ${r} rebaixamentos`) : '', jg ? (jg === 1 ? 'foi 1 vez ao estádio' : `foi ${jg} vezes ao estádio`) : ''].filter(Boolean);
    return `<div class="tc-death"><b>${t.i} ${G.me.g === 'f' ? 'Torcedora' : 'Torcedor'} do ${esc(t.s)}</b><p>${esc(cap(joinE(bits)))}.</p></div>`;
  }
});
if (B.sys.ach && Array.isArray(B.sys.ach.ALL)) {
  const AL = B.sys.ach.ALL;
  const add = (id, icon, n, d, chk) => { if (!AL.some(a => a.id === id)) AL.push({ id, icon, n, d, chk, death: false }); };
  const viu = (G, l) => !!(G.tc && Array.isArray(l) && l.some(x => x[0] - (G.birthYear || 0) >= 5)); // antes dos 5 o diário nem fala do time
  add('tc_campeao', '🏆', 'Campeão(ã) de arquibancada', 'Veja o seu time do coração ser campeão', G => !!G.tc && viu(G, G.tc.tit));
  add('tc_luto', '🕯️', 'O time caiu, você ficou', 'Veja o seu time do coração ser rebaixado', G => !!G.tc && viu(G, G.tc.reb));
  add('tc_casaca', '🧥', 'Vira-casaca', 'Troque de time do coração', G => !!(G.tc && G.tc.vc));
  add('tc_familia', '🧬', 'Time de família', 'Seja a terceira geração torcendo pro mesmo time', G => !!(G.tc && G.tc.fam && G.tc.fam.g >= 3));
  add('tc_estadio', '🏟️', 'Arquibancada é minha casa', 'Vá 15 vezes ao estádio numa vida', G => !!(G.tc && (G.tc.jg || 0) >= 15));
}
})();
