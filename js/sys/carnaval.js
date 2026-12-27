/* BoboLife — Escola de samba, parte 3: a vida na escola (prefixo cv_, estado G.cv).
   O ano: escolher o enredo → dois pepinos do barracão → avenida (desfile desenhado) → apuração, nota por nota.
   Quem não abre a tela desfila do mesmo jeito: o ano resolve sozinho e escreve no máximo uma linha.
   Surpresa: um dia o enredo da escola é a vida do jogador, feita dos marcos de G.moments.
   Desenhos: carnaval_arte.js · textos: carnaval_textos.js. Carregar os três depois de js/sys/diario.js e antes de js/music.js.
   G.cv = { v, on: na escola, e: escola, y0: ano em que entrou, f: função, fy: anos nela, ld: 'm'|'f' (lado do casal), n: carnavais, ti: títulos, qd: quedas,
            m: moral 0-100, lg: { a: elite, b: acesso, f: forças, t: títulos }, g: { gente }, pr: par do casal, h: [desfiles], mm: memória do ano anterior,
            y: ano em curso, me: homenagem, fam: quem veio antes, gr: grito de guerra } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys || !B.sys.cvTxt || !B.sys.cvArte) return;
const T = B.sys.cvTxt, A = B.sys.cvArte, BL = A.bloco;
const CV = B.sys.carnaval = {};
const UI = () => (B.uiDe ? B.uiDe('cv') : B.ui);
const esc = s => B.esc(s == null ? '' : s), R$ = v => B.fmt(v), P = x => B.price(x);
const QK = Object.keys(T.QS), ESC = T.ESC;
ESC.forEach(e => { e.peca = e.k; }); // o mascote vai no centro da bandeira
const cl = B.clamp, rnd = () => Math.random(), ri = (a, b) => B.rand(a, b);
const o = () => B.o();
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
const fp = (k, a) => (B.freshPick ? B.freshPick('cv_' + k, a) : B.pick(a));
const pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const E1 = E => (E.o === 'o' ? { do: 'do', no: 'no', pelo: 'pelo', ao: 'ao', o: 'o' } : { do: 'da', no: 'na', pelo: 'pela', ao: 'à', o: 'a' });
const nota = d => (d <= 0 ? '10' : (10 - d / 10).toFixed(1).replace('.', ','));
const total = (ded, max = 270) => (max - ded / 10).toFixed(1).replace('.', ',');
const maiu = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
// {o} nos textos concorda com o jogador
const gen = s => String(s == null ? '' : s).replace(/\{o\}/g, o());
const val = (v, c) => gen(typeof v === 'function' ? v(c) : v);
const pref = (k, d) => { const s = B.meta && B.meta.settings; return s && s[k] != null ? s[k] : d; };
const calmo = () => { try { return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const sfx = k => { try { B.sfx(k); } catch (e) { } };

// ======================================================================
// ESTADO
// ======================================================================
const st = G => (G && G.cv && typeof G.cv === 'object' ? G.cv : null);
const mem = G => { const c = st(G); return c && c.on && ESC[c.e] ? c : null; };
const E = c => ESC[c.e] || ESC[0];
CV.st = st; CV.membro = mem;
CV.nome = G => { const c = mem(G); return c ? E(c).n : null; };
const idade = G => num(G && G.me && G.me.age);
const nasc = G => num(G.year) - idade(G);

const novaLiga = () => {
  const de = ri(0, 5), a = [0, 1, 2, 3, 4, 5].filter(i => i !== de).concat(6), b = [de, 7, 8, 9, 10, 11];
  return { a, b, f: ESC.map((x, i) => (a.includes(i) ? ri(46, 72) : i === de ? ri(48, 58) : ri(26, 50))), t: ESC.map((x, i) => (i === 0 ? 21 : i < 6 ? ri(1, 9) : ri(0, 1))) };
};
const gente0 = (G, k) => { const D = T.GENTE[k]; return [ri(0, D.n.length - 1), G.year - ri(D.id[0], D.id[1]), 0, 0, 0]; }; // o sexto campo diz que a pessoa passou o posto; o sétimo, que ela veio depois de alguém // [nome, ano em que nasceu, capítulo da história, ano da morte, conversas]
const garante = G => {
  const c = G.cv = st(G) || { v: 1 };
  if (!Array.isArray(c.h)) c.h = [];
  if (!c.lg || !Array.isArray(c.lg.a) || !Array.isArray(c.lg.b) || c.lg.a.length !== 6 || c.lg.b.length !== 6 || !Array.isArray(c.lg.f) || !Array.isArray(c.lg.t)) c.lg = novaLiga();
  if (!c.g || typeof c.g !== 'object') c.g = {};
  for (const k in T.GENTE) if (!Array.isArray(c.g[k]) || !T.GENTE[k].n[c.g[k][0]]) c.g[k] = gente0(G, k);
  for (const k of ['n', 'ti', 'qd', 'fy']) c[k] = num(c[k]);
  if (typeof c.m !== 'number') c.m = 50;
  return c;
};
const pess = (G, k) => { const c = garante(G), x = c.g[k], D = T.GENTE[k], N = D.n[x[0]]; return { k, n: N[0], g: N[1], i: D.i, q: D.q, age: G.year - x[1], vivo: !x[3], x }; };
const lado = c => (c.ld === 'm' ? 'm' : 'f');
const parDe = G => { // par de dança: gente da escola
  const c = garante(G); if (Array.isArray(c.pr)) return { n: c.pr[0], g: c.pr[1] };
  const g = rnd() < 0.85 ? (lado(c) === 'm' ? 'f' : 'm') : lado(c);
  c.pr = [B.firstName ? B.firstName(g, 'BR') : 'Duda', g]; return { n: c.pr[0], g };
};

// ======================================================================
// ONDE A VIDA ESTÁ
// ======================================================================
const onde = G => (B.away && B.away() ? 'marte' : G.prison ? 'preso' : G.country !== 'BR' ? 'longe' : null);
const PERTO = ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'melhoramigo', 'namorado', 'noivo', 'avo', 'neto', 'padrasto'];
const lutoDe = G => (G.npcs || []).filter(p => p && !p.alive && PERTO.includes(p.rel) && num(p.deathYear) >= G.year).pop() || null;
const gravida = G => { try { const g = B.sys.gravidez && B.sys.gravidez.preg && B.sys.gravidez.preg(G); return !!(g && g.g === 'eu'); } catch (e) { return false; } };

// ======================================================================
// FUNÇÕES
// ======================================================================
const sk = k => num(B.skill(k));
const nn = c => num(c.n);
const F = {
  mirim: { i: '🧒', n: 'Ala mirim', q: 'ha', sk: 'danca', min: 6, max: 15, d: 'Desfilar com a criançada e dormir em cima das plumas.' },
  ala: { i: '🎭', n: 'Componente de ala', q: 'ha', min: 16, d: 'Fantasia, samba na ponta da língua e o vizinho de fila que vai para a esquerda.' },
  barracao: { i: '🧵', n: 'Barracão e costura', q: 'fa', sk: 'desenho', min: 16, d: 'Cola, isopor, agulha e madrugada. É onde o Carnaval acontece antes.' },
  bateria: { i: '🥁', n: 'Ritmista da bateria', q: 'ba', sk: 'bateria', min: 14, d: 'Trezentas pessoas tentando ser uma.', req: (G, c) => (sk('bateria') >= 12 || nn(c) >= 1 ? null : 'Depois de um Carnaval na escola, ou com 12% de Bateria') },
  passista: { i: '👠', n: 'Passista', q: 'ev', sk: 'danca', min: 16, max: 62, d: 'Samba no pé, na frente de todo mundo, sem lugar para se esconder.', req: (G, c) => (sk('danca') >= 20 || nn(c) >= 2 ? null : 'Depois de dois Carnavais, ou com 20% de Dança') },
  casal: { i: '🚩', n: c => (lado(c) === 'm' ? 'Mestre-sala' : 'Porta-bandeira'), q: 'mp', sk: 'danca', min: 16, max: 66, d: 'Dois dançarinos, uma bandeira e três jurados olhando só para isso.', req: (G, c) => (sk('danca') >= 40 || (nn(c) >= 4 && sk('danca') >= 15) ? null : 'Com 40% de Dança, ou quatro Carnavais e 15% de Dança') },
  baianas: { i: '🌼', n: 'Ala das baianas', q: 'ev', min: 45, d: 'A ala que gira, a que segura a escola e a que todo mundo respeita.', req: G => (G.me.g === 'f' ? null : false) },
  velha: { i: '🎩', n: 'Velha guarda', q: 'en', min: 58, d: 'Passa devagar, porque pode.', req: (G, c) => (nn(c) >= 6 ? null : 'Depois de seis Carnavais na escola') },
  compositor: { i: '✍️', n: 'Ala de compositores', q: 'sa', sk: 'escrita', min: 16, d: 'Disputar o samba do ano com quem faz isso desde antes de você nascer.', req: (G, c) => (sk('escrita') >= 25 || sk('violao') >= 25 || nn(c) >= 4 ? null : 'Depois de quatro Carnavais, ou com 25% de Escrita ou Violão') },
  puxador: { i: '🎤', n: 'Intérprete', q: 'sa', sk: 'canto', min: 18, d: 'Puxar o samba por oitenta minutos e ainda ter voz para pedir água. É uma vaga paga.', req: (G, c) => (sk('canto') >= 45 && nn(c) >= 2 ? null : 'Com 45% de Canto e dois Carnavais') },
  carnavalesco: { i: '🎨', n: 'Carnavalesco', q: 'en', sk: 'desenho', min: 22, d: 'Inventar o desfile inteiro e responder por ele. É uma vaga paga.', req: (G, c) => (nn(c) >= 6 && (sk('desenho') >= 25 || num((c.fs || {}).barracao) >= 3) ? null : 'Depois de seis Carnavais, com 25% de Desenho ou três anos de barracão') },
  presidente: { i: '📋', n: 'Presidente', q: 'al', min: 32, d: 'As contas, as brigas, as promessas e a chave da quadra. Não tem salário, e a planilha comprova.', req: (G, c) => (nn(c) >= 12 && c.m >= 55 ? null : 'Depois de doze Carnavais, com a quadra do seu lado') }
};
CV.F = F;
const fnome = (G, c, f = c.f) => { const n = (F[f] || F.ala).n; const t = typeof n === 'function' ? n(c) : n; return f === 'carnavalesco' && G.me.g === 'f' ? 'Carnavalesca' : t; };
const PAGA = { puxador: 18000, carnavalesco: 34000 };
const pode = (G, c, f) => { const d = F[f], a = idade(G); if (!d) return false; if (a < d.min || (d.max && a > d.max)) return false; return d.req ? d.req(G, c) : null; }; // null: pode · false: nem mostra · texto: o que falta
const ajeita = (G, c) => { // a idade muda de função
  const a = idade(G), d = F[c.f];
  if (!d || a < d.min || (d.max && a > d.max)) { c.f = a < 16 ? 'mirim' : a >= 58 && nn(c) >= 6 ? 'velha' : 'ala'; c.fy = 0; }
};

// ======================================================================
// ENREDOS
// ======================================================================
const resolve = (d, G) => { const f = v => (typeof v === 'function' ? v(G) : v); return d ? { id: d.id, n: f(d.n), t: f(d.t), k: d.k, v: d.v, s: d.s, a: f(d.a), c: f(d.c), r: f(d.r), serio: d.serio } : null; };
const enr = (id, G = B.G) => {
  if (id === 'voce') { const m = (st(G) || {}).me; if (m) return enredoDe(m, G); }
  return resolve(T.ENR.find(x => x.id === id) || T.ENR[0], G);
};
CV.enredo = enr;
const sorteia = (G, c, n) => { // enredos que a escola não fez há pouco tempo
  const usados = c.h.slice(-14).map(x => x[1]);
  let L = T.ENR.filter(d => (!d.ok || d.ok(G)) && !usados.includes(d.id));
  if (L.length < n) L = T.ENR.filter(d => !d.ok || d.ok(G));
  L = B.shuffle(L); const s = L.find(d => d.serio), out = L.slice(0, n);
  if (s && !out.includes(s) && rnd() < 0.7) out[n - 1] = s; // quase sempre há um enredo de fôlego na mesa
  return out.map(d => d.id);
};

// ======================================================================
// NOTAS: 9 quesitos × 3 jurados. Guardadas em décimos perdidos.
// ======================================================================
const pois = L => { const k = Math.exp(-L); let n = 0, p = 1; do { n++; p *= rnd(); } while (p > k && n < 12); return n - 1; };
const notas = (f, m) => QK.map(q => { const L = cl(0.86 - f / 100 * 0.6 - num(m && m[q]) * 0.105, 0.07, 2.4); return [0, 1, 2].map(() => Math.min(9, pois(L))); });
const cod = N => N.map(x => x.join('')).join('');
const soma = (s, qs) => { let t = 0; for (const q of qs) t += +s[q * 3] + +s[q * 3 + 1] + +s[q * 3 + 2]; return t; };
// classificação com os quesitos já lidos; empate se resolve pelo último quesito lido, depois pelo anterior
const classifica = (R, ate = 9) => {
  const lidos = R.od.slice(0, ate);
  return R.ids.map((id, i) => ({ id, i, d: soma(R.nt[i], lidos) })).sort((x, y) => {
    if (x.d !== y.d) return x.d - y.d;
    for (let j = lidos.length - 1; j >= 0; j--) { const v = soma(R.nt[x.i], [lidos[j]]) - soma(R.nt[y.i], [lidos[j]]); if (v) return v; }
    return x.i - y.i;
  });
};
CV.classifica = classifica;
// a ordem dos quesitos é sorteada; entre muitos sorteios possíveis, fica o que deixa a dúvida para o fim
const drama = (R, eu, sobe) => {
  const L0 = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  R.od = B.shuffle(L0); const p0 = classifica(R).findIndex(x => x.id === eu); let best = -99, od = R.od;
  for (let i = 0; i < 160; i++) {
    R.od = B.shuffle(L0); const fim = classifica(R), p = fim.findIndex(x => x.id === eu); if (p !== p0) continue;
    const a8 = classifica(R, 8), a5 = classifica(R, 5), meu = a8.find(x => x.id === eu).d;
    const alvo = p <= 2 || sobe ? (a8[0].id === eu ? a8[1] : a8[0]) : p >= 4 ? (a8[5].id === eu ? a8[4] : a8[5]) : a8[2];
    let v = -Math.abs(meu - alvo.d) + (a8[0].id !== fim[0].id ? 1.6 : 0) + (a5[0].id !== a8[0].id ? 0.8 : 0) + (a8.findIndex(x => x.id === eu) !== p ? 0.8 : 0);
    if (soma(R.nt[R.ids.indexOf(eu)], [R.od[8]]) === 0 && p === 0) v += 0.4;
    if (R.od[8] === 3) v += 0.7; // evolução costuma ficar por último, para azar de todos
    if (v > best) { best = v; od = R.od; }
  }
  R.od = od; return R;
};
// todo ano duas rivais do grupo de cima chegam como favoritas, e quem acabou de ganhar vira alvo delas
const FAVOR = 30, MIRA = 6;
const favoritas = (G, c) => { if (!c.lg.a.includes(c.e)) return []; return c.lg.a.filter(i => i !== c.e).map(i => [i, num(c.lg.f[i]) + ri(0, 14)]).sort((x, y) => y[1] - x[1]).slice(0, 2).map(x => x[0]); };
const alvo = c => c.h.slice(-3).filter(x => x[2] === 1 && x[3] === 'a').length;
const disputa = (G, c, mods, fv = favoritas(G, c)) => {
  const lg = c.lg, g = lg.a.includes(c.e) ? 'a' : 'b', outro = g === 'a' ? 'b' : 'a', x = FAVOR + alvo(c) * MIRA;
  const faz = ids => ({ ids: ids.slice(), nt: ids.map(id => cod(notas(lg.f[id] + (fv.includes(id) ? x : 0), id === c.e ? mods : null))) });
  const R = drama(faz(lg[g]), c.e, g === 'b'); R.g = g;
  const O = faz(lg[outro]); O.od = [0, 1, 2, 3, 4, 5, 6, 7, 8]; const co = classifica(O); R.o = [co[0].id, co[5].id];
  return R;
};
// a liga anda: sobe, desce, muda de força
const andaLiga = (c, R) => {
  const lg = c.lg, F1 = classifica(R), campA = R.g === 'a' ? F1[0].id : R.o[0], ultA = R.g === 'a' ? F1[5].id : R.o[1], campB = R.g === 'b' ? F1[0].id : R.o[0];
  lg.t[campA] = num(lg.t[campA]) + 1;
  lg.a = lg.a.map(x => (x === ultA ? campB : x)); lg.b = lg.b.map(x => (x === campB ? ultA : x));
  lg.f = lg.f.map((f, i) => Math.round(cl(num(f) + ri(-7, 7) + ((lg.a.includes(i) ? 58 : 40) - f) * 0.16 + (i === campA ? -3 : 0) + (i === c.e ? (c.m - 50) * 0.02 : 0), 22, 78)));
  return { campA, ultA, campB };
};

// ======================================================================
// O ANO DA ESCOLA
// fases: 0 enredo · 1 e 2 pepinos · 3 concentração · 4 desfilou, falta a apuração · 5 fim · 9 não vai
// ======================================================================
const novoAno = (G, c) => {
  if (c.y && c.y.a === G.year) return c.y;
  ajeita(G, c);
  const y = c.y = { a: G.year, f: 0, m: {}, tg: [], rs: [] };
  if (c.me && c.me.st === 'conv') { y.en = 'voce'; y.f = 1; } else y.op = sorteia(G, c, 3);
  y.fv = favoritas(G, c);
  y.pg = fp('pep', T.PEP.map(x => x.id));
  const L = T.PEPF[c.f === 'baianas' ? 'velha' : c.f] || T.PEPF.ala; y.pf = fp('pf_' + c.f, L.map(x => x.id));
  return y;
};
const pepDe = (c, y, i) => (i === 1 ? T.PEP.find(x => x.id === y.pg) || T.PEP[0] : (() => { const L = T.PEPF[c.f === 'baianas' ? 'velha' : c.f] || T.PEPF.ala; return L.find(x => x.id === y.pf) || L[0]; })());
const NP = { pao: 'o pão de queijo', boleto: 'o boleto', onibus: 'o ônibus', chuva: 'o guarda-chuva', cafe: 'a xícara de café', pombo: 'o pombo', cachorro: 'o cachorro', panela: 'a panela de feijão', relogio: 'o despertador', controle: 'o controle remoto', ventilador: 'o ventilador', chinelo: 'o chinelo', costura: 'a máquina de costura', maos: 'a mão gigante', pandeiro: 'o pandeiro', livro: 'o livro aberto', mosquito: 'o mosquito', lua: 'a lua', jaca: 'a jaca', caixa: "a caixa-d'água", moedas: 'a pilha de moedas', predio: 'o prédio', cracha: 'o crachá', robo: 'o robô', disco: 'o disco voador', sol: 'o sol', chuchu: 'o chuchu', casa: 'a casinha', bolo: 'o bolo', coruja: 'a coruja',
  chupeta: 'a chupeta', coracao: 'o coração', capelo: 'o canudo', colher: 'a colher', grade: 'o cadeado', trevo: 'o trevo', foguete: 'o foguete', urna: 'a urna', taca: 'a taça', bola: 'a bola', maleta: 'a maleta', claquete: 'a claquete', microfone: 'o microfone', aviao: 'o avião', coroa: 'a coroa', estetoscopio: 'o estetoscópio', medalha: 'a medalha', tv: 'a televisão', bicicleta: 'a bicicleta', celular: 'o celular', montanha: 'a montanha', gato: 'o gato', pipa: 'a pipa', estrela: 'a estrela', violao: 'o violão', cacto: 'o vaso de planta', balanca: 'a balança', paraquedas: 'o paraquedas', mala: 'a mala', flor: 'a flor', pato: 'o pato', porco: 'o cofrinho', cadeira: 'a cadeira', mochila: 'a mochila', carta: 'a carta', peixe: 'o peixe', globo: 'o globo', bandeja: 'a bandeja', vela: 'a vela' };
const ctx = (G, y) => {
  const c = garante(G), en = enr(y && y.en, G), nm = {}; for (const k in T.GENTE) nm[k] = pess(G, k).n;
  nm.par = parDe(G).n; const np = NP[en.k] || 'a estrela', mae = (B.npcs('mae') || [])[0];
  return { E: E(c), G, en, nm, art: np, pc: np.slice(2), uma: (np[0] === 'a' ? 'uma ' : 'um ') + np.slice(2), mae: mae ? 'sua mãe' : null, grito: c.gr || null };
};
const moral = (c, d) => { c.m = cl(num(c.m) + d, 0, 100); };
const bonusFn = (G, c) => { const d = F[c.f] || F.ala, s = d.sk ? sk(d.sk) : 0; return (s >= 65 ? 2 : s >= 30 ? 1 : 0) + (num(c.fy) >= 5 ? 1 : 0); };
const poe = (y, m) => { for (const q in m || {}) if (T.QS[q]) y.m[q] = cl(num(y.m[q]) + m[q], -4, 5); };

CV.escolheEnredo = (G, id) => {
  const c = garante(G), y = novoAno(G, c); if (y.f !== 0 || !y.op || !y.op.includes(id)) return null;
  y.en = id; y.f = 1; delete y.op; const en = enr(id, G);
  const v = c.f === 'mirim' ? fp('votok', T.VOTOK) : c.f === 'carnavalesco' || c.f === 'presidente' ? fp('votoc', T.VOTOC) : fp('voto', T.VOTO);
  return { t: v, en };
};
CV.resolvePepino = async (G, i) => {
  const c = garante(G), y = novoAno(G, c); if (y.f !== 1 && y.f !== 2) return null;
  const p = pepDe(c, y, y.f), op = p.o[i]; if (!op) return null;
  const x = op[3] || {}, k = ctx(G, y); let m = op[1], r = op[2], tag = x.v, mor = num(x.mor), bom = true;
  if (x.jogo && B.m3 && B.m3.play) {
    const g = await B.m3.play(x.jogo, { title: '🥁 A paradinha', sub: 'Toque quando a nota chegar na linha. A volta tem que ser no tempo.', dur: 13000 });
    const q = g && g.auto ? (rnd() < 0.3 + sk('bateria') / 200 ? 2 : 1) : num(g && g.q);
    if (q === 1) { m = x.m1; r = x.r1; } else if (q < 1) { m = x.m2; r = x.r2; bom = false; }
  } else if (x.ch != null && rnd() > x.ch + (c.m - 50) / 400 + (y.f === 2 ? bonusFn(G, c) * 0.05 : 0)) { m = x.m2 || {}; r = x.r2 || r; tag = x.v2 || x.v; bom = false; }
  if (y !== c.y || (y.f !== 1 && y.f !== 2)) return null; // a tela mudou durante o minijogo
  poe(y, m); if (x.p) poe(y, { ha: 1 }); if (tag && !y.tg.includes(tag)) y.tg.push(tag);
  if (mor) moral(c, mor); if (x.custo && G.money >= P(x.custo)) B.money(-P(x.custo));
  y.rs.push([p.id, i, bom ? 1 : 0]); y.f++;
  return { t: val(r, k), bom, m };
};
// quanto a escola leva para a avenida
const modsDe = (G, c, y) => {
  const m = Object.assign({}, y.m), en = enr(y.en, G), v = en.v || [2, 2, 2], add = (q, d) => { m[q] = num(m[q]) + d; };
  add('ha', v[0] - 2 + (c.m - 50) / 35); add('en', v[1] - 2); add('sa', (v[1] - 2) * 0.6);
  const luxo = v[2] - 2; if (luxo > 0) { const d = rnd() < 0.6 ? 1.5 : -1; add('al', d); add('fa', d); }
  const d = F[c.f] || F.ala; add(d.q, bonusFn(G, c)); if (y.te) add(d.q, y.te);
  if (y.en === 'voce') { add('en', 2); add('ha', 2); add('sa', 1); }
  return m;
};
CV.desfila = G => { // o resultado nasce aqui; a tela só conta
  const c = garante(G), y = novoAno(G, c); if (y.f !== 3) return null;
  y.r = disputa(G, c, modsDe(G, c, y), y.fv); y.f = 4; y.ds = 1;
  if (idade(G) >= 16 && c.f === 'ala') { const v = P(900); if (G.money >= v * 2) { B.money(-v); y.gt = v; } }
  const d = F[c.f]; if (d && d.sk) B.skill(d.sk, ri(1, 3)); if (c.f === 'barracao') B.skill('marcenaria', 1);
  return y.r;
};
// o quesito que custou o ano: se o título escapou por um décimo, evolução é a culpada sempre que puder
const culpado = (R, eu) => { const s = R.nt[R.ids.indexOf(eu)], L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(q => [q, soma(s, [q])]).filter(x => x[1]); if (!L.length) return null; const ev = L.find(x => x[0] === 3); L.sort((a, b) => b[1] - a[1]); return QK[(ev && ev[1] >= L[0][1] - 1 ? ev : L[0])[0]]; };
const juri = (c, y) => { // três bilhetes de quem tirou ponto
  const s = y.r.nt[y.r.ids.indexOf(c.e)], L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(q => [QK[q], soma(s, [q])]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), out = [];
  for (const t of y.tg) { const j = T.JURIT[t]; if (j && L.some(x => x[0] === j[0]) && out.length < 2 && !out.some(z => z[0] === j[0])) out.push([j[0], j[1]]); }
  for (const x of L) if (out.length < 3 && !out.some(z => z[0] === x[0])) out.push([x[0], fp('ju_' + x[0], T.JURI[x[0]])]);
  return out;
};
// fecha o ano: liga, histórico, lembrança. visto: o jogador acompanhou; senão devolve a linha para o diário
CV.fecha = (G, visto) => {
  const c = garante(G), y = c.y; if (!y || y.f !== 4 || !y.r) return null;
  const e = E(c), a = E1(e), R = y.r, fim = classifica(R), pos = fim.findIndex(x => x.id === c.e) + 1, eu = fim[pos - 1], en = enr(y.en, G), lq = culpado(R, c.e);
  const dif = pos === 1 ? 0 : eu.d - fim[0].d, camp = R.g === 'a' && pos === 1, subiu = R.g === 'b' && pos === 1, caiu = R.g === 'a' && pos === 6;
  y.ju = visto ? juri(c, y) : null; andaLiga(c, R);
  c.n = nn(c) + 1; c.fy = num(c.fy) + 1; (c.fs = c.fs || {})[c.f] = num(c.fs[c.f]) + 1;
  c.mm = camp ? ['camp'] : subiu ? ['subiu'] : caiu ? ['caiu'] : pos === 2 && dif <= 1 ? ['um', lq || 'ev'] : ['meio'];
  c.h.push([y.a, y.en, pos, R.g, eu.d, c.f, lq || '', y.tg.join(','), y.en === 'voce' ? 1 : 0, c.e]); if (c.h.length > 30) c.h.splice(c.h.findIndex(x => x[2] !== 1), 1);
  if (camp) c.ti++; if (caiu) c.qd++;
  if (subiu && c.qd) c.vo = 1; if (camp && c.vo) c.vt = 1;
  if (camp) moral(c, 6); else if (caiu) moral(c, -5); else if (pos <= 3) moral(c, 1);
  if (nn(c) === 1) B.memory(`Desfilou no Carnaval pela primeira vez, ${a.pelo} ${e.n}`, '🥁');
  if (camp && c.ti === 1) B.memory(`Foi ${B.g('campeão', 'campeã')} do Carnaval com ${a.o} ${e.n}`, '🏆');
  else if (camp && c.ti <= 4) B.memory(`${['Segundo', 'Terceiro', 'Quarto'][c.ti - 2]} título no Carnaval, com ${a.o} ${e.n} cantando ${en.n}`, '🏆');
  if (y.en === 'voce' && c.me) { c.me.st = 'ok'; c.me.a = y.a; c.me.p = pos; c.me.g = R.g; }
  B.stat('hap', camp ? (visto ? 14 : 5) : subiu ? (visto ? 10 : 4) : caiu ? -5 : visto ? 5 : 1);
  if (visto && idade(G) >= 16) B.stat('hea', 1);
  if (PAGA[c.f]) { B.earn(P(PAGA[c.f] * (camp ? 1.3 : 1))); if (camp) B.fame(2); }
  if (y.en === 'voce') B.fame(4);
  y.f = 5; y.p = [pos, dif, camp ? 'camp' : subiu ? 'subiu' : caiu ? 'caiu' : 'meio'];
  const linha = camp ? fp('camp', T.AUTO.camp)(e, en.n, pos) : subiu ? fp('subiu', T.AUTO.subiu)(e, en.n, pos) : caiu ? fp('caiu', T.AUTO.caiu)(e, en.n, pos) : fp('comum', T.AUTO.comum)(e, en.n, pos);
  return { pos, camp, subiu, caiu, dif, lq, linha, en, tot: total(eu.d), c: camp || subiu ? 'good' : caiu ? 'bad' : '' };
};
// a linha do diário de quem acompanhou
const linhaVista = (G, c, r) => {
  const e = E(c), a = E1(e), en = r.en, eu = fnome(G, c).toLowerCase();
  if (c.h.length && c.h[c.h.length - 1][1] === 'voce') return `${maiu(a.o)} ${e.n} desfilou a sua vida na avenida. ${r.camp ? `E foi ${e.o === 'o' ? 'campeão' : 'campeã'} com ela.` : r.subiu ? 'E voltou com ela para o grupo de cima.' : `Ficou em ${r.pos}º lugar, e ninguém na quadra conseguiu ficar triste.`}`;
  if (r.camp) return `${maiu(a.o)} ${e.n} foi ${e.o === 'o' ? 'campeão' : 'campeã'} do Carnaval com ${r.tot} pontos, cantando ${en.n}. ${fp('tit', T.TITULOS)}`;
  if (r.subiu) return `${e.n} venceu o acesso cantando ${en.n} e voltou para o grupo de cima. ${fp('sub', T.SUBIDAS)}`;
  if (r.caiu) return `${e.n} caiu para o grupo de baixo. ${fp('qued', T.QUEDAS)}`;
  if (r.pos === 2 && r.dif <= 1) return `${e.n} perdeu o título ${r.dif ? 'por um décimo' : 'no desempate'}, em ${T.QS[r.lq || 'ev'].toLowerCase()}. ${fp('decimo', T.DECIMO)}`;
  const rabo = fp('joe', ['e o joelho reclamou até a Páscoa', 'e sobrou purpurina no travesseiro até junho', 'e o sapato da fantasia não saiu do pé sem ajuda', 'e o vizinho já sabia o samba de cor, contra a vontade', 'e você almoçou às seis da tarde, de costeiro', 'e a volta para casa foi de metrô, com meia fantasia', 'e a foto oficial saiu com você piscando', 'e o surdo continuou batendo no seu ouvido até quinta', 'e você perdeu a voz na segunda volta do samba', 'e você dormiu de maquiagem', 'e uma pena da fantasia ainda aparece pela casa de vez em quando']);
  return fp('vista', [
    `Você desfilou ${a.pelo} ${e.n} cantando ${en.n}: ${r.pos}º lugar, com ${r.tot} pontos.`,
    `Carnaval com ${a.o} ${e.n}, função: ${eu}. O enredo era ${en.n} e deu ${r.pos}º lugar.`,
    `${r.pos}º lugar com ${en.n}. ${fp('meio', T.MEIOS)}`,
    `${e.n} passou pela avenida falando sobre ${en.n}. ${r.pos}º lugar, ${rabo}.`,
    `Você atravessou a avenida com ${a.o} ${e.n}. Tema: ${en.n}. Resultado: ${r.pos}º lugar, ${rabo}.`,
    `${maiu(a.o)} ${e.n} levou ${en.n} para a avenida e trouxe o ${r.pos}º lugar, ${rabo}.`,
    `${r.tot} pontos e ${r.pos}º lugar para ${a.o} ${e.n}, com ${en.n}, ${rabo}.`
  ]);
};
// Carnaval que a pessoa não abriu: resolve sozinho
const sozinho = (G, c, ano) => {
  const y0 = c.y && c.y.a === ano ? c.y : null;
  if (y0 && y0.f === 5) return null;
  if (y0 && y0.f === 9) return null;
  if (y0 && y0.f === 4) return CV.fecha(G, false);
  c.y = null; const y = novoAno({ __proto__: G, year: ano }, c);
  if (!y.en) y.en = B.pick(y.op); delete y.op; y.a = ano;
  if (y0) { y.m = y0.m || {}; y.tg = y0.tg || []; if (y0.en) y.en = y0.en; }
  else { if (rnd() < 0.35) poe(y, { [B.pick(QK)]: B.pick([-1, 1]) }); if (rnd() < 0.3) y.tg.push(B.pick(['chuva', 'cachorro', 'fita', 'vizinhos'])); }
  y.r = disputa(G, c, modsDe(G, c, y), y.fv); y.f = 4; moral(c, c.m > 50 ? -1 : 1);
  return CV.fecha(G, false);
};

// ======================================================================
// A VIDA PASSANDO
// ======================================================================
const envelhece = (G, c) => {
  for (const k in T.GENTE) {
    const x = c.g[k], a = G.year - x[1];
    if (x[3]) { if (k !== 'comp' && G.year - x[3] >= 2 || G.year - x[3] >= 12) { const n0 = x[0]; c.g[k] = gente0(G, k); c.g[k][6] = 1; if (c.g[k][0] === n0) c.g[k][0] = (n0 + 1) % T.GENTE[k].n.length; } continue; }
    if (k === 'madr' && a > 44 || k === 'mest' && a > 68 || k === 'pres' && a > 74) { x[3] = G.year; x[5] = 1; continue; } // passou o posto adiante
    if (a > 74 && rnd() < (a - 74) * 0.022) {
      x[3] = G.year; const p = pess(G, k), e = E(c), f = p.g === 'f';
      if (!c.on) continue;
      if (x[4] >= 3) {
        B.log(`${p.n}, ${p.q} ${E1(e).do} ${e.n}, morreu aos ${a} anos. ${k === 'comp' ? 'No velório cantaram trinta sambas, e só dois eram bons. Ninguém disse quais.' : k === 'cost' ? 'Na quadra, uma cadeira ficou com a linha ainda na agulha.' : `A quadra parou para ${f ? 'ela' : 'ele'} passar.`}`, 'bad'); B.stat('hap', -5);
        if (k === 'comp' && !x[6] && x[2] >= 5) c.cd = 1;
      } else B.cor({ k: 'cv_morte', p: 2, fn: () => `Morreu ${p.n}, ${p.q} ${E1(e).do} ${e.n}, aos ${a} anos. A rua da quadra amanheceu calada, e isso ali é notícia.` });
    }
  }
};
B.on('year', G => {
  const c = st(G); if (!c) return;
  if (!c.on) { if (c.me && c.me.st === 'conv') c.me.st = 'ok'; return; }
  garante(G); envelhece(G, c);
  const ano = G.year - 1, w = onde(G);
  if (w && !(c.y && c.y.a === ano && (c.y.f === 4 || c.y.vg))) { // longe da avenida: a escola desfila sem você
    c.y = { a: ano, f: 9 }; andaLiga(c, disputa(G, c, null)); c.mm = ['meio'];
    const L = w === 'preso' ? T.PRESO : w === 'marte' ? T.MARTE : T.LONGE;
    B.cor({ k: 'cv_longe', p: 2, fn: () => (G.prison || onde(G) === w ? val(fp('lg_' + w, L), G) : null) });
    return;
  }
  if (idade(G) < 7 && !(c.y && c.y.a === ano)) return;
  if (c.y0 === G.year) return;
  const nao = c.y && c.y.a === ano && c.y.f === 9;
  if (nao) { andaLiga(c, disputa(G, c, null)); return; }
  const r = sozinho(G, c, ano); if (!r) return;
  if (r.camp || r.caiu || r.subiu || r.en.id === 'voce') B.log(r.en.id === 'voce' ? `No último Carnaval, ${E1(E(c)).o} ${E(c).n} desfilou a sua vida e ${r.camp ? 'ganhou o título com ela' : `ficou em ${r.pos}º lugar`}. Está tudo guardado na quadra, para quando você quiser rever.` : r.linha, r.c);
  else B.cor({ k: 'cv_ano', p: 2, fn: () => r.linha });
}, 57);

// herdeiros: a escola continua no bairro, e a quadra lembra de quem veio antes
B.on('newLife', (G, isLegacy, old) => {
  if (!G) return;
  if (!isLegacy || !old || !old.cv) { if (!isLegacy) delete G.cv; return; }
  const c0 = old.cv; if (!c0.lg && !c0.me) { delete G.cv; return; }
  const n = { v: 1, on: 0, e: ESC[c0.e] ? c0.e : 0, h: [], n: 0, ti: 0, qd: 0, m: 50 };
  if (c0.lg) n.lg = JSON.parse(JSON.stringify(c0.lg));
  if (c0.g && c0.on) n.g = JSON.parse(JSON.stringify(c0.g));
  if (nn(c0) >= 3 || c0.me) n.fam = { e: n.e, n: old.me.first, g: old.me.g, y: nn(c0), t: num(c0.ti), f: c0.f || 'ala', me: c0.me && c0.me.b ? c0.me : (c0.fam && c0.fam.me) || null };
  if (n.g) for (const k in n.g) if (Array.isArray(n.g[k])) n.g[k][4] = 1;
  G.cv = n;
}, 62);

// ======================================================================
// O ENREDO É VOCÊ
// ======================================================================
// [teste no texto ou no ícone, peça, peso, nomes da ala]
const CAT = [
  [/^realizou (o sonho|a viagem)/i, 'estrela', 10, ['Ala do Sonho Cumprido', 'Ala do Eu Falei que Ia']],
  [/^primeira palavra/i, 'microfone', 6, ['Ala da Primeira Palavra']],
  [/ da turma |a turma [“"]|\bturma\b.*banco/i, 'bandeja', 6, ['Ala da Mesa do Canto', 'Ala da Turma']],
  [/cápsula do tempo/i, 'mochila', 6, ['Ala da Lata Enterrada']],
  [/\bouro\b.*olimpíada/i, 'taca', 10, ['Ala do Grito Preso', 'Ala da Taça']],
  [/olimpíada/i, 'medalha', 8, ['Ala das Cinco da Manhã', 'Ala do Agasalho Enorme']],
  [/^patenteou |bobel|mudou o mundo$/i, 'robo', 7, ['Ala do Protótipo', 'Ala da Peça que Sobrou']],
  [/^(Abriu|Reabriu|Assumiu|Vendeu|Entregou as chaves de) [A-ZÀ-Ý]|^(Inventou|Contou|Recuperou) (a receita|o segredo) /, 'predio', 6, ['Ala da Porta Aberta', 'Ala do Fiado Só Amanhã']],
  [/beijo/i, 'coracao', 6, ['Ala da Mão Gelada']],
  [/passarinho|tartaruga|capivaras|lagarta|borboleta/i, 'flor', 7, ['Ala do Bicho Salvo', 'Ala da Asa Quebrada']],
  [/rival/i, 'balanca', 6, ['Ala do Rival de Estimação']],
  [/réveillon|festival/i, 'estrela', 7, ['Ala das Sete Ondas', 'Ala do Pé na Areia']],
  [/jornal/i, 'carta', 6, ['Ala da Letra Miúda']],
  [/processad|processo|\boab\b|tribunal/i, 'balanca', 7, ['Ala do Meritíssimo']],
  [/mistério|culpado|misterios/i, 'coruja', 6, ['Ala do Mistério Resolvido', 'Ala Eu Já Sabia']],
  [/^viu o .*(campeão|série)|^comemorou o acesso/i, 'bola', 4, ['Ala do Radinho de Pilha']],
  [/votou|mesári/i, 'urna', 3, ['Ala do Título de Eleitor']],
  [/primeiro dia de aula/i, 'mochila', 3, ['Ala da Lancheira']],
  [/festa de \d+ anos?: tema/i, 'bolo', 4, ['Ala do Brigadeiro']],
  [/exército|marinha|aeronáutica|alistou/i, 'medalha', 6, ['Ala do Coturno Apertado']],
  [/carteira de trabalho/i, 'cracha', 4, ['Ala do Primeiro Emprego']],
  [/mochilão|viagem|viajou|avião/i, 'aviao', 7, ['Ala da Mala Pesada', 'Ala da Janelinha']],
  [/colher|túnel/i, 'colher', 10, ['Ala da Colher', 'Ala Ninguém Viu Nada']],
  [/fugiu da prisão|foragid/i, 'grade', 9, ['Ala do Portão Aberto']],
  [/\bpres[oa]\b|prisão|condicional|cadeia|excluíd/i, 'grade', 8, ['Ala do Dia Contado', 'Ala da Visita de Domingo']],
  [/mega|loteria|bilhete premiado|raspadinha|bolão/i, 'trevo', 10, ['Ala do Trevo', 'Ala dos Seis Números']],
  [/espaço|astronauta|marte|\blua\b|gravidade/i, 'foguete', 10, ['Ala da Gravidade Zero', 'Ala Tchau, Terra']],
  [/\bETs?\b|alien|disco voador|abduz/, 'disco', 9, ['Ala Ninguém Acredita', 'Ala da Luz no Quintal']],
  [/coroad|\brei\b|rainha|trono|jubileu|príncipe|princesa|coroação/i, 'coroa', 9, ['Ala da Coroa Torta', 'Ala do Trono']],
  [/eleit|presidente|vereador|prefeit|deputad|senador|governador|mandato/i, 'urna', 9, ['Ala da Boca de Urna', 'Ala do Santinho']],
  [/bola de ouro|\bcopa\b|campe[ãa]o?|título|medalha|ouro/i, 'taca', 8, ['Ala da Taça', 'Ala do Grito Preso']],
  [/peneira|profissional|\bgol\b|seleção|futebol|\btime\b/i, 'bola', 8, ['Ala da Chuteira Furada', 'Ala do Campinho']],
  [/novela|filme|\bator\b|\batriz\b|cinema|elenco|estreou no|papel/i, 'claquete', 8, ['Ala do Luz, Câmera', 'Ala do Figurante que Venceu']],
  [/música|banda|show|disco|single|turnê|palco|karaok|coral/i, 'microfone', 8, ['Ala do Refrão', 'Ala do Microfone Ligado']],
  [/nobel|laboratório|descoberta|descobriu algo|ciências/i, 'medalha', 8, ['Ala do Deu Certo sem Querer']],
  [/casou-se|casamento|bodas/i, 'coracao', 9, ['Ala do Sim', 'Ala do Arroz na Porta']],
  [/noiv[oa]|namorar|conheceu/i, 'coracao', 5, ['Ala do Primeiro Oi', 'Ala da Mão Suada']],
  [/virou (pai|mãe)|nasceu (a |o |sua |seu )|gêmeos|adotou .*(filh|crianç)|parto/i, 'chupeta', 9, ['Ala da Mamadeira às Três', 'Ala do Colo']],
  [/(^|\s)(av[óô]|bisav[óô]|net[oa])(?=\s|,|$)/i, 'bolo', 7, ['Ala do Colo Repetido']],
  [/formou-se|conclu|diploma|aprovad|formatura|doutor/i, 'capelo', 7, ['Ala do Canudo', 'Ala do Estudou de Madrugada']],
  [/livro|escrev|poema|memórias|biblioteca/i, 'livro', 7, ['Ala da Página Dobrada']],
  [/everest|montanha|escal/i, 'montanha', 9, ['Ala do Topo', 'Ala do Fôlego Curto']],
  [/bicicleta/i, 'bicicleta', 6, ['Ala do Joelho Ralado']],
  [/viaj|cruzeiro|mudou-se para|país|toscana|mundo/i, 'aviao', 6, ['Ala da Mala Pesada', 'Ala da Janelinha']],
  [/imóvel|casa própria|casa d|apartamento|chaves/i, 'casa', 7, ['Ala da Chave na Mão', 'Ala do Portão Novo']],
  [/^abriu (uma?|o|a|seu|sua) |empresa|negócio|food truck|loja|sócio/i, 'predio', 6, ['Ala da Porta Aberta', 'Ala do Fiado Só Amanhã']],
  [/milhão|milionári|fortuna|herdou/i, 'moedas', 7, ['Ala do Troco Certo']],
  [/seguidores|viraliz|canal|bobotube|bobogram/i, 'celular', 6, ['Ala do Viralizou']],
  [/\btv\b|reality|bobo brother|masterbobo|entrevista/i, 'tv', 7, ['Ala da Mãe Gravando', 'Ala do Olha Eu Ali']],
  [/adotou|cachorro|caramelo|\bgat[oa]\b|\bpets?\b/i, 'cachorro', 6, ['Ala do Rabo Abanando']],
  [/cura|curou|venceu o câncer|cirurgia|medula|hospital/i, 'estetoscopio', 8, ['Ala da Alta Médica']],
  [/enchente|resgate|doou|horta|protest|caridade|abrigo/i, 'maos', 8, ['Ala da Mão Estendida']],
  [/100 anos|centenári/i, 'bolo', 10, ['Ala das Cem Velinhas']],
  [/festa|15 anos|18 anos|50 anos|80 anos|90 anos/i, 'bolo', 5, ['Ala do Parabéns']],
  [/\bpat(o|inho)s?\b|capivara|dinossauro|fóssil/i, 'pato', 7, ['Ala do Bicho que Ficou']],
  [/almoço|cozinh|receita|coxinha|feijoada|pudim|pão/i, 'panela', 5, ['Ala do Repete', 'Ala da Raspa do Tacho']],
  [/aposent/i, 'chinelo', 6, ['Ala da Segunda-Feira Livre']],
  [/contratad|promov|cargo|emprego/i, 'maleta', 5, ['Ala do Primeiro Crachá', 'Ala do Café Fraco da Firma']],
  [/golpe|assalt|máfia|crime/i, 'grade', 7, ['Ala que o Advogado Pediu para Não Ter']],
  [/\bmissão|secret|agente|abobra/i, 'maleta', 8, ['Ala Que Não Existe']],
  [/paraquedas|saltou/i, 'paraquedas', 8, ['Ala do Pulo']]
];
const NADA = /faleceu|partiu$|^perdeu |^últim[oa] da|^sonho: |tornou-se |^fez \d+ anos|previsões|passou a receber|cair pra|morreu|nasceu (em|no) |^desfilou no carnaval|meta do dia|desafio:|primeiros passos|traição|chifre|falência|demitid|divorciou|dominou |despejad|assumiu o legado|a vida desfilou|virou enredo/i;
const catDe = m => { const t = String(m.t || ''); return CAT.find(x => x[0].test(t)) || null; };
const LIV = ['Ala do Quem Diria', 'Ala do Eu Estava Lá', 'Ala da Página Virada', 'Ala do Dia que Ninguém Esqueceu', 'Ala do Conta de Novo'];
const curto = (s, n) => { s = String(s || '').replace(/\s*\([^)]*\)\s*$/, '').trim(); return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…'; };
const lista = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const DO = p => { const x = NP[p] || 'a estrela'; return (x[0] === 'a' ? 'da ' : 'do ') + x.slice(2); };
const AO = p => { const x = NP[p] || 'a estrela'; return (x[0] === 'a' ? 'à ' : 'ao ') + x.slice(2); };
const num1 = n => ['nenhum', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis'][n] || String(n);
const cima = s => String(s).replace(/(^|[?!:] )(\p{L})/gu, (m, a, x) => a + x.toUpperCase());
const tit = s => s.replace(/(^|\s)(\p{L}[\p{L}'-]*)/gu, (m, a, w) => (/^(da|do|de|e|à|ao|dos|das)$/i.test(w) ? a + w : a + w.charAt(0).toUpperCase() + w.slice(1)));
// monta o roteiro a partir da vida de verdade
CV.roteiro = (G, vivo) => {
  const N = G.me.first, y0 = nasc(G), M = (G.moments || []).filter(m => m && m.t && !NADA.test(m.t) && m.icon !== '🕯️');
  let P0 = M.map((m, i) => { const k = catDe(m); return { m, i, k, p: k ? k[1] : 'e:' + (m.icon || '⭐'), w: (k ? k[2] : 4) + rnd() * 0.8 }; });
  P0.sort((a, b) => b.w - a.w);
  const esc1 = [], pecas = new Set(), pega = x => { esc1.push(x); pecas.add(x.p); };
  for (const x of P0) { if (esc1.length >= 6) break; if (pecas.has(x.p) || esc1.some(z => Math.abs(z.m.age - x.m.age) < 3)) continue; pega(x); }
  for (const x of P0) { if (esc1.length >= 5) break; if (!esc1.includes(x) && !esc1.some(z => z.m.t === x.m.t)) pega(x); }
  const topo = esc1.slice().sort((a, b) => b.w - a.w)[0] || null;
  const alas = esc1.filter(x => x !== topo).sort((a, b) => a.m.age - b.m.age).slice(0, 5);
  const usados = new Set(), nomeAla = x => { const L = (x.k ? x.k[3] : LIV).concat(LIV).filter(n => !usados.has(n)), n = x.k && !usados.has(x.k[3][0]) ? B.pick(x.k[3].filter(z => !usados.has(z))) : L[0] || LIV[0]; usados.add(n); return n; };
  const np = r => (G.npcs || []).filter(p => p && r.includes(p.rel)), mae = np(['mae'])[0], pai = np(['pai'])[0];
  const par = np(['conjuge']).slice(-1)[0] || np(['noivo', 'namorado']).filter(p => p.alive)[0] || null;
  const filhos = np(['filho']).filter(p => p.alive || p.deathAge > 5), netos = np(['neto']).filter(p => p.alive);
  const mortos = np(PERTO.concat('melhoramigo')).filter(p => !p.alive).filter((p, i, a) => a.indexOf(p) === i).sort((a, b) => num(b.bond) - num(a.bond)).slice(0, 4);
  const pets = np(['pet']); const b = [];
  b.push(['comissao', 'chupeta', 'Comissão de frente: o Nascimento', `${y0} · ${G.birthCity || (((G.moments || []).find(m => /^Nasceu em /.test(m.t)) || {}).t || '').replace(/^Nasceu em /, '') || G.city}. Oito bailarinos embalam um bebê gigante com a cara de ${N}.`]);
  const casaT = mae && pai ? `Nos braços do carro, ${mae.first} e ${pai.first}.` : mae ? `No alto do carro, ${mae.first}, com você no colo.` : pai ? `No alto do carro, ${pai.first}, com você no colo.` : 'No alto do carro, a rua inteira, que foi quem criou.';
  b.push(['abre', 'pipa', 'Abre-alas: a Infância', casaT]);
  const poe = x => b.push(['ala', x.p, nomeAla(x), `${x.m.year} · ${curto(x.m.t, 92)}`]);
  alas.slice(0, 2).forEach(poe);
  if (par) b.push(['casal', par.first, 'Mestre-sala e porta-bandeira', `Dançam como ${N} e ${par.first}. ${par.alive ? `${par.first} está na grade, sem enxergar nada de tanto chorar.` : 'A bandeira passa devagar, para dar tempo de lembrar.'}`, G.me.g, par.g]);
  else b.push(['casal', '', 'Mestre-sala e porta-bandeira', 'O pavilhão abre inteiro bem na frente da arquibancada, e a rua toda levanta.', 'm', 'f']);
  const vo = np(['avo']).find(p => p.g === 'f'); const bn = mae || vo;
  b.push(['baianas', '', 'Ala das baianas', bn ? `Cada saia leva bordado o nome de ${bn.first}${vo && mae && vo !== mae ? ` e de ${vo.first}` : ''}.` : 'Cada saia leva bordado o nome de uma mulher do bairro.']);
  if (topo) b.push(['carro', topo.p, 'Segundo carro', `${topo.m.year} · ${curto(topo.m.t, 88)}`, curto(tit(NP[topo.p] ? NP[topo.p].slice(2) : 'Aquele Dia'), 24)]);
  alas.slice(2, 4).forEach(poe);
  const jt = B.jobTitle && G.job ? B.jobTitle() : null, jd = G.job ? B.jobDef(G.job.id) : null;
  b.push(['bateria', jd && jt && jt !== '—' ? 'e:' + (jd.icon || '💼') : '', 'Bateria', jt && jt !== '—' ? `Trezentos ritmistas vestidos de ${jt.charAt(0).toLowerCase() + jt.slice(1)}. O figurino foi conferido por gente do ramo.` : `Trezentos ritmistas com a roupa de ficar em casa de ${N}. O bairro reconheceu na hora.`]);
  if (filhos.length || netos.length) b.push(['mirins', 'pipa', 'Ala mirim', netos.length ? `Na frente, ${lista(netos.slice(0, 3).map(p => p.first))}, que ${netos.length === 1 ? `é ${netos[0].g === 'f' ? 'neta' : 'neto'} de verdade e não ensaiou` : 'são da família de verdade e não ensaiaram'}.` : `Crianças fazem o papel de ${lista(filhos.slice(0, 3).map(p => p.first))}. Uma delas dormiu no colo, para dar realismo.`]);
  alas.slice(4, 5).forEach(poe);
  if (pets.length) { const p = pets.slice(-1)[0]; b.push(['bicho', p.species === 'Gato' ? 'gato' : p.species === 'Peixe' ? 'peixe' : p.species === 'Pato' ? 'pato' : p.species === 'Porco' ? 'porco' : p.species === 'Capivara' ? 'capivara' : p.species === 'Cachorro' || !p.icon ? 'cachorro' : 'e:' + p.icon, p.first, `${p.first} ganhou um pedaço da avenida só ${p.g === 'f' ? 'dela' : 'dele'}.`]); }
  if (mortos.length) b.push(['saudade', 'vela', 'Ala da Saudade', `De branco, com uma vela cada: ${lista(mortos.map(p => p.first))}. A bateria baixa quando ela passa.`]);
  b.push(['fim', 'cadeira', 'Último carro', vivo ? `No alto, ${B.g('o próprio', 'a própria')} ${N}. A avenida inteira levantou.` : `No alto, uma cadeira vazia com uma luz em cima. A avenida inteira levantou.`]);
  const p1 = alas[0] && NP[alas[0].p] ? alas[0].p : 'chupeta', p2 = topo && NP[topo.p] && topo.p !== p1 ? topo.p : 'estrela', nI = idade(G);
  const t = B.pick([`${tit(DO(p1))} ${tit(AO(p2))}: a Fabulosa Travessia de ${N} em ${tit(num1(b.filter(x => /abre|carro|fim/.test(x[0])).length))} Carros e Nenhum Arrependimento Confessado`, `${N}, ${nI} Anos de Avenida: ${tit(DO(p1))} ${tit(AO(p2))} sem Pedir Licença`, `Quem Foi que Deixou ${N} Passar? ${tit(DO(p1))} ${tit(AO(p2))}, a História que o Bairro Conta Aumentando`, `Do Berço à Avenida: ${N} Conta Tudo, Menos a Senha do Cartão`, `${tit(DO(p1))}, ${tit(DO(p2))} e do que Ninguém Sabia: o Grande Livro Aberto de ${N}`, `Abre a Porta que Chegou ${N}: Auto ${tit(DO(p1))} e ${tit(DO(p2))} em Um Ato e Muitos Atrasos`]);
  const cn = (b[0][3].match(/· ([^.]+)\./) || [])[1] || G.city, mesma = cn === G.city;
  const r = !vivo && rnd() < 0.6 ? ['A cadeira está vazia,', 'mas a rua inteira está!', `${N} foi na frente, só isso,`, 'guardar lugar pra gente lá!']
    : B.pick([[`Lá vem ${N}, abre a rua,`, 'que essa vida quer passar!', `Nasceu chorando em ${cn}`, `e hoje faz ${mesma ? cn : G.city} cantar!`], [`Canta, ${N}, canta a vida,`, 'que ninguém viveu igual!', `O que coube em ${pl(nI, 'ano', 'anos')}`, 'coube neste Carnaval!'], [`${N} passou na minha rua,`, 'nunca mais saiu de lá!', 'Quem viveu fazendo barulho', 'tem bateria pra tocar!']]);
  return { st: vivo ? 'conv' : 'post', e: 0, a: G.year, n: N, t: cima(t), r, b, v: { av: Object.assign({}, G.me.av), g: G.me.g, age: idade(G) } }; // v: o rosto, para quem herdar poder rever
};
const enredoDe = (m, G) => ({ id: 'voce', n: m.n === (G && G.me && G.me.first) ? 'a sua vida' : `a vida de ${m.n}`, t: m.t, k: 'estrela', v: [3, 3, 2], s: [''], a: [], c: [], r: m.r });
const famoso = G => num(G.fame) >= 60 && idade(G) >= 55;
const merece = G => { const c = st(G); if (!c || !c.on) return famoso(G); return idade(G) >= 62 && nn(c) >= 12 || idade(G) >= 55 && nn(c) >= 8 && ['puxador', 'carnavalesco', 'presidente', 'casal'].includes(c.f) || idade(G) >= 80 && nn(c) >= 6; };
CV.merece = merece;
CV.convida = G => {
  const c0 = st(G), novo = !c0 || !c0.on, c = garante(G); if (novo && !ESC[c.e]) c.e = ri(0, 5);
  const e = E(c), a = E1(e), N = G.me.first;
  return {
    ev: 'cv_voce', icon: '🎭', title: 'Uma visita da quadra',
    text: `A diretoria ${a.do} ${e.n} apareceu na sua porta com o pavilhão dobrado debaixo do braço e um papel na mão. "A gente já escolheu o enredo do ano. Só falta você deixar." No papel está escrito o seu nome.`,
    choices: [
      { t: 'Aceitar, com as pernas bambas', cls: 'primary', fx: () => { const me = c.me = CV.roteiro(G, true); me.e = c.e; if (c.on) { c.y = null; setTimeout(() => { if (B.ui && B.G === G && !G.dead && !onde(G)) B.ui.open(vQuadra); }, 500); } else me.st = 'ok'; B.memory(`Virou enredo de escola de samba: "${curto(me.t, 70)}"`, '🎭'); if (!c.on) { c.me.p = ri(1, 3); B.stat('hap', 14); B.fame(3); setTimeout(() => { if (B.ui && B.G === G && !G.dead) B.ui.open(CV.vHomenagem(me, e)); }, 500); }
        return { t: c.on ? `Você disse sim, e a diretoria inteira precisou de um copo d'água. O enredo já tem nome: "${me.t}". O desfile é este ano, na tela da escola.` : `Você disse sim. Meses depois, ${a.o} ${e.n} entrou na avenida cantando a sua vida, ala por ala: "${me.t}".`, c: 'good big' }; } },
      { t: 'Recusar com carinho', fx: () => { c.me = { st: 'nao' }; return { t: 'Você agradeceu e disse que a sua vida ainda está em obras. Eles entenderam, tomaram café e deixaram o papel em cima da mesa, só por deixar.' }; } }
    ]
  };
};
B.on('afterYear', G => { // o convite
  if (!G || G.dead || G.god || onde(G) || G.royal) return;
  const c = st(G); if (c && c.me) return;
  if (!merece(G) || (G.moments || []).length < 6 || rnd() > (c && c.on ? 0.34 : 0.12)) return;
  if ((G._queue || []).length < 3) B.softPop(CV.convida(G));
}, 40);
// depois da morte
CV.postuma = G => {
  let c = st(G); if (c && c.me && c.me.b) return c.me;
  if (c && c.me && c.me.st === 'nao' && nn(c) < 5) return null;
  if (!(c && nn(c) >= 5) && !(num(G.fame) >= 60 && idade(G) >= 30 && (G.country === 'BR' || (G.cd && G.cd.nk === 'BR') || (c && c.n)))) return null; // famoso de outro país, sem laço nenhum com o samba, fica de fora
  if ((G.moments || []).length < 4) return null;
  c = garante(G); if (!ESC[c.e]) c.e = ri(0, 5);
  const m = CV.roteiro(G, false); m.e = c.e; m.a = G.year + 1; m.p = rnd() < 0.55 ? 1 : ri(2, 3); c.me = m; return m;
};
B.on('death', G => { try { CV.postuma(G); } catch (e) { console.error('cv morte', e); } }, 30);

// ======================================================================
// O DESFILE EM BLOCOS
// ======================================================================
const mix = A.mix;
const euDe = (G, n = 'VOCÊ') => { const a = G.me.av || {}; return { av: B.avatar(G.me), n, g: G.me.g, p: B.SKINS[a.skin] || A.PELES[2] }; };
const LCAR = ['Seis toneladas de isopor, cola e fé.', 'Vai empurrado por vinte pessoas que ninguém vê. Daqui dá para ouvir.', 'Passou pelo portão com dois dedos de folga e um grito.', 'O olho mexe. Não estava no projeto.', 'Ficou pronto ontem. Ontem, às onze e quarenta da noite.', 'Quem está lá em cima sorri e reza, nessa ordem.'];
const LALA = ['Cem fantasias iguais e cem jeitos diferentes de errar o passo.', 'Alguém perdeu o sapato e ganhou a arquibancada.', 'Ensaiaram em garagem, corredor e fila de banco. Deu certo.', 'Uma pluma se soltou e foi assistir de cima.', 'Tem três gerações da mesma família nesta ala, e duas não se falam.', 'O chefe de ala conta os passos. Os passos não obedecem.', 'Metade canta o samba, a outra metade canta mais alto.', 'De longe parece fácil. De perto parece quente.', 'A costureira está na grade, conferindo barra por barra.', 'O da ponta acenou para a mãe. A mãe era outra pessoa.'];
const chamada = s => curto(String(s).split(/[:?]/)[0], 25);
CV.monta = (G, d) => { // d: { e, en, fn, tg, ld, eu }
  const e = d.e, en = d.en, tg = d.tg || [], fn = d.fn, eu = d.eu, C = { c1: e.c1, c2: e.c2 }, I = { c1: e.c2 === '#ffffff' ? mix(e.c1, 0.4, 255) : e.c2, c2: e.c1 };
  const cores = [C, I, { c1: mix(e.c1, 0.28), c2: e.c2 }, { c1: mix(I.c1, 0.25, 255), c2: e.c1 }], L = [], k = d.ctx || {}, nm = k.nm || {};
  const L1 = (key, x) => fp('loc_' + key, T.LOC[key])(x), l0 = key => fp('loc_' + key, T.LOC[key]);
  const add = (b, t, s, dest) => L.push({ b, t, s: s || '', dest: !!dest });
  add(BL.comissao({ ...C, peca: en.k }), 'Comissão de frente', l0('comissao'));
  add(BL.carro({ ...C, peca: e.k, nome: e.s, alto: 1, tags: { serra: tg.includes('serra'), fita: tg.includes('fita') } }), 'Carro 1: abre-alas', tg.includes('serra') ? T.VTAG.serra : `${maiu(E1(e).o)} ${e.n} pede passagem.`);
  if (fn === 'mirim') add(BL.mirins({ ...C, peca: en.k, eu }), 'Ala mirim', l0('mirins'), 1);
  const a = en.a || [];
  if (a[0]) add(BL.ala({ ...cores[0], peca: a[0][1], se: 0 }), `Ala 1: ${a[0][0]}`, tg.includes('fita') ? T.VTAG.fita : fp('lala', LALA));
  if (a[1]) add(BL.ala({ ...cores[1], peca: a[1][1], se: 1 }), `Ala 2: ${a[1][0]}`, fp('lala', LALA));
  const g1 = 'm', g2 = 'f'; let cs = { ...C, E: { c1: e.c1, c2: e.c2, peca: e.k } };
  if (fn === 'casal') { const pr = d.par || { g: d.ld === 'm' ? 'f' : 'm' }; cs = d.ld === 'm' ? { ...cs, g1, g2, eu1: eu } : { ...cs, g1, g2, eu2: eu }; add(BL.casal(cs), d.ld === 'm' ? 'Você, mestre-sala' : 'Você, porta-bandeira', nm.par ? `Você e ${nm.par}, com três jurados olhando só para isso.` : l0('casal'), 1); } else add(BL.casal({ ...cs, g1, g2 }), 'Mestre-sala e porta-bandeira', l0('casal'));
  if (tg.includes('cachorro')) add(BL.bicho({ peca: 'cachorro' }), 'Um componente sem fantasia', T.VTAG.cachorro);
  add(BL.baianas({ ...cores[2], eu: fn === 'baianas' ? eu : null }), 'Ala das baianas', l0('baianas'), fn === 'baianas');
  const c2 = (en.c || [])[0]; if (c2) add(BL.carro({ ...I, peca: c2[1], nome: chamada(c2[0]), tags: { empurra: tg.includes('empurra'), apagao: tg.includes('apagao') } }), `Carro 2: ${c2[0]}`, tg.includes('empurra') ? T.VTAG.empurra : tg.includes('apagao') ? T.VTAG.apagao : fp('lcar', LCAR));
  if (a[2]) add(BL.ala({ ...cores[2], peca: a[2][1], se: 2, eu: fn === 'ala' ? eu : null }), `Ala 3: ${a[2][0]}`, fn === 'ala' ? 'É a sua ala. O vizinho de fila está indo para a esquerda.' : fp('lala', LALA), fn === 'ala');
  add(BL.rainha({ ...C }), nm.madr ? `${nm.madr}, madrinha da bateria` : 'Madrinha da bateria', nm.madr ? L1('rainha', nm.madr) : '');
  add(BL.bateria({ ...C, eu: fn === 'bateria' ? eu : null }), 'Bateria', nm.mest && rnd() < 0.5 ? `${nm.mest} levanta a mão, e trezentas pessoas prendem a respiração.` : l0('bateria'), fn === 'bateria');
  add(BL.passistas({ ...C, eu: fn === 'passista' ? eu : null }), 'Passistas', l0('passistas'), fn === 'passista');
  if (a[3]) add(BL.ala({ ...cores[3], peca: a[3][1], se: 3 }), `Ala 4: ${a[3][0]}`, fp('lala', LALA));
  if (fn === 'barracao' || fn === 'compositor') add(BL.ala({ c1: '#ffffff', c2: e.c1, r: 'camisa', peca: fn === 'barracao' ? 'costura' : 'livro', n: 3, eu }), fn === 'barracao' ? 'A turma do barracão' : 'Ala de compositores', fn === 'barracao' ? 'Quem fez tudo isso com cola e madrugada. É você ali no meio.' : 'Você passa ouvindo setenta mil pessoas cantarem a sua letra.', 1);
  if (tg.includes('vizinhos')) add(BL.ala({ c1: '#7fd1ff', c2: '#ffb4a8', peca: 'chinelo', n: 3, se: 1 }), 'A rua de trás', T.VTAG.vizinhos);
  const c3 = (en.c || [])[1]; if (c3) add(BL.carro({ ...C, peca: c3[1], nome: chamada(c3[0]) }), `Carro 3: ${c3[0]}`, fp('lcar', LCAR));
  add(BL.velha({ ...C, eu: fn === 'velha' ? eu : null }), 'Velha guarda', l0('velha'), fn === 'velha');
  if (fn === 'carnavalesco' || fn === 'presidente') add(BL.ala({ c1: '#ffffff', c2: e.c1, r: 'terno', peca: fn === 'presidente' ? 'coroa' : 'estrela', n: 3, eu }), fn === 'presidente' ? 'A presidência' : B.g('O carnavalesco', 'A carnavalesca'), fn === 'presidente' ? 'Você passa por último, contando os componentes e as contas.' : 'Você passa atrás de tudo o que inventou, e está de pé.', 1);
  add(BL.som({ ...C, nome: e.s, eu: fn === 'puxador' ? eu : null }), 'Carro de som', fn === 'puxador' && k.grito ? `"${k.grito}"` : l0('som'), fn === 'puxador');
  return L;
};
CV.montaVida = (m, e, G, vivo) => {
  const C = { c1: e.c1, c2: e.c2 }, I = { c1: e.c2 === '#ffffff' ? mix(e.c1, 0.4, 255) : e.c2, c2: e.c1 }, co = [C, I, { c1: mix(e.c1, 0.28), c2: e.c2 }], L = [];
  const eu = m.v && m.v.av ? euDe({ me: m.v }, m.n.toUpperCase().slice(0, 12)) : G ? euDe(G, m.n.toUpperCase().slice(0, 12)) : null; let i = 0;
  for (const x of m.b) {
    const [tp, k, t, s] = x; let b = null;
    if (tp === 'comissao') b = BL.comissao({ ...C, peca: k });
    else if (tp === 'abre') b = BL.carro({ ...C, peca: k, nome: m.n.toUpperCase(), alto: 1 });
    else if (tp === 'ala') { const cc = co[i++ % 3]; b = BL.ala({ ...cc, peca: k, se: i }); }
    else if (tp === 'casal') b = BL.casal({ ...C, E: { c1: e.c1, c2: e.c2, peca: e.k }, g1: x[4] === 'f' && x[5] === 'f' ? 'f' : 'm', g2: x[4] === 'm' && x[5] === 'm' ? 'm' : 'f' });
    else if (tp === 'baianas') b = BL.baianas({ ...co[2] });
    else if (tp === 'carro') b = BL.carro({ ...I, peca: k, nome: x[4] || '' });
    else if (tp === 'bateria') b = BL.bateria({ ...C, ch: k || null });
    else if (tp === 'mirins') b = BL.mirins({ ...C, peca: k });
    else if (tp === 'bicho') b = BL.bicho({ peca: k });
    else if (tp === 'saudade') b = BL.saudade({});
    else if (tp === 'fim') b = vivo && eu ? BL.carro({ c1: '#ffc83d', c2: e.c1, peca: 'cadeira', nome: `VALEU, ${m.n.toUpperCase().slice(0, 14)}!`, eu: Object.assign({ x: 131, trono: 1 }, eu) }) : BL.carro({ c1: '#ffc83d', c2: e.c1, peca: 'cadeira', nome: `VALEU, ${m.n.toUpperCase().slice(0, 14)}!`, luz: 1 });
    if (b) L.push({ b, t, s, dest: tp === 'fim' });
  }
  return L;
};

// ======================================================================
// TELA: A AVENIDA
// ======================================================================
const MSom = () => B.sys.musicaSom || null;
let tela = null, prog = 0; // o que está passando agora na tela do ano (some quando a folha fecha)
const cenaHtml = (rot, d) => {
  const f = A.fita(rot.map(x => x.b)), S = A.cenario(d.ceu || 'noite'), ms = MSom();
  return { f, h: `<div class="cv-palco"><div class="cv-cena${calmo() ? ' cv-rolo' : ''}" style="height:326px" role="img" aria-label="Desfile ${esc(E1(d.e).do + ' ' + d.e.n)}: ${esc(d.titulo)}"><div class="cv-fundo">${S.fundo}</div>${d.ceu === 'noite' ? '<i class="cv-feixe" style="left:6%"></i><i class="cv-feixe" style="left:68%"></i>' : ''}<div class="cv-faixa" style="width:${Math.round(f.w)}px">${f.h}</div>${d.chuva ? `<svg class="cv-chuva" width="100%" height="660" aria-hidden="true"><defs><pattern id="cvPing" width="260" height="330" patternUnits="userSpaceOnUse">${S.pingo}</pattern></defs><rect width="100%" height="660" fill="url(#cvPing)"/></svg>` : `<svg class="cv-papel" width="100%" height="660" aria-hidden="true"><defs><pattern id="cvPap" width="260" height="330" patternUnits="userSpaceOnUse">${S.papel}</pattern></defs><rect width="100%" height="660" fill="url(#cvPap)"/></svg>`}<div class="cv-barra"><i></i></div></div>
<div class="cv-leg" aria-live="polite"><b>${esc(d.abre || '')}</b><span>${esc(d.titulo)}</span></div>
${calmo() ? '<p class="note">Arraste a avenida para o lado para ver a escola passar.</p>' : ''}<div class="cv-ref" aria-label="Refrão">${d.r.map(v => `<span>${esc(v)}</span>`).join('')}</div>
<div class="cv-ctl"><button type="button" class="btn sm" data-cv="canta">🎶 Cantar junto</button><button type="button" class="btn sm" data-cv="rapido" aria-pressed="false">⏩ Acelerar</button>${ms && ms.temSom ? '<button type="button" class="btn sm" data-cv="som">🔊 Samba</button>' : ''}</div></div>` };
};
const cenaMonta = (el, rot, f, d, fim) => {
  const palco = el.querySelector && el.querySelector('.cv-palco'); if (!palco) return;
  const cena = palco.querySelector('.cv-cena'), faixa = palco.querySelector('.cv-faixa'), leg = palco.querySelector('.cv-leg'), ref = [...palco.querySelectorAll('.cv-ref span')], barra = palco.querySelector('.cv-barra i');
  const blocos = [...faixa.children], W = cena.clientWidth || 360, ms = MSom(); let cur = -1, acabou = false, vel = pref('fast', false) ? 2 : 1, cantos = 0, tm = 0, an = null, sid = null;
  const legenda = i => { if (i === cur || !rot[i]) return; cur = i; leg.innerHTML = `<b>${esc(rot[i].t)}</b><span>${esc(rot[i].s)}</span>`; leg.classList.toggle('dest', !!rot[i].dest); if (rot[i].dest && !calmo()) { sfx('good'); B.confetti(24, [d.e.c1, d.e.c2, '#ffc83d']); } };
  const termina = () => { if (acabou) return; acabou = true; clearInterval(tm); leg.classList.add('dest'); leg.innerHTML = `<b>${esc(d.fimT)}</b><span>${esc(d.fimS)}</span>`; if (fim) fim(cantos); };
  const canta = () => { cantos++; sfx('pop'); const s = document.createElement('span'); s.className = 'cv-nota'; s.textContent = ['🎶', '👏', '❤️', '🎉', '🥁'][cantos % 5]; s.style.left = (12 + (cantos * 37) % 76) + '%'; cena.appendChild(s); setTimeout(() => s.remove(), 1300); if (cantos === 12) { leg.innerHTML = '<b>A arquibancada pegou o refrão!</b><span>Setenta mil pessoas e você, no mesmo compasso.</span>'; cur = -2; if (!calmo()) B.confetti(40, [d.e.c1, d.e.c2, '#fff']); } };
  const som = () => { if (!ms) return; try { if (ms.agora && ms.agora() && ms.agora().id === sid) { ms.parar(); return; } sid = 'cv_' + d.sid; ms.tocar(sid, { seed: sid, g: 'pagode', c: 'festa', v: d.r, coro: true, voz: { g: d.voz || 'm', n: 80 } }); } catch (e) { console.error('cv som', e); } };
  palco.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-cv]'); if (!b) return; const k = b.dataset.cv;
    if (k === 'canta') canta(); else if (k === 'som') som();
    else if (k === 'rapido') { vel = vel > 1 ? 1 : 2.4; b.setAttribute('aria-pressed', String(vel > 1)); b.classList.toggle('primary', vel > 1); if (an) an.playbackRate = vel; }
  });
  const morto = () => !palco.isConnected || (UI().sheetOpen && !UI().sheetOpen());
  let rv = 0; const refrao = () => { ref.forEach((x, i) => x.classList.toggle('on', i === rv % ref.length)); rv++; };
  if (calmo() || !faixa.animate) { // sem movimento: uma faixa para arrastar com o dedo
    cena.classList.add('cv-rolo'); faixa.style.position = 'relative'; ref.forEach(x => x.classList.add('on')); const ve = () => legenda(Math.max(0, f.at.findIndex(a => a[0] + a[1] > cena.scrollLeft + W * 0.45))); cena.addEventListener('scroll', ve, { passive: true }); ve(); palco.querySelector('[data-cv=rapido]').hidden = true; cena.setAttribute('tabindex', '0'); if (fim) fim(0); return;
  }
  const fimB = f.at[f.at.length - 1], X0 = W * 0.82, X1 = d.para ? W / 2 - fimB[0] - fimB[1] / 2 : -f.w, dur = (X0 - X1) / 104 * 1000;
  const corta = x => blocos.forEach((b, i) => { const a = f.at[i][0] + x, v = a < W + 170 && a + f.at[i][1] > -170; if (b._v !== v) { b._v = v; b.style.display = v ? '' : 'none'; } });
  an = faixa.animate([{ transform: `translate3d(${X0}px,0,0)` }, { transform: `translate3d(${X1}px,0,0)` }], { duration: dur, easing: 'linear', fill: 'both' });
  an.playbackRate = vel; if (prog > 0 && prog < 0.98) an.currentTime = dur * prog; corta(X0);
  let n = 0;
  tm = setInterval(() => {
    if (morto()) { clearInterval(tm); an.cancel(); if (sid && ms) try { ms.parar(); } catch (e) { } return; }
    const t = num(an.currentTime) / dur; prog = t; const x = X0 + (X1 - X0) * t; corta(x); barra.style.transform = `scaleX(${t.toFixed(3)})`;
    if (n++ % 11 === 0) refrao(); if (ms && ms.vigia) try { ms.vigia(); } catch (e) { }
    if (x < W * 0.5) { const m = -x + W * 0.5; let i = f.at.findIndex((a, j) => m < a[0] + a[1] + 13); if (i < 0) i = rot.length - 1; if (cur !== -2 || n % 14 === 0) legenda(i); }
    if (t >= 0.985) { prog = 1; termina(); }
  }, 170);
  if (ms && ms.temSom && pref('sound', true) !== false && pref('music', false)) som();
};
const CEUS = (G, c, y) => (y.tg.includes('chuva') ? 'chuva' : y.r && y.r.g === 'b' ? 'tarde' : ['noite', 'noite', 'manha'][(y.a + c.e) % 3]);
const tempo = () => `${ri(76, 79)} minutos e ${ri(2, 58)} segundos`;

// ======================================================================
// TELA: A APURAÇÃO
// ======================================================================
const tabela = (R, eu, ate, extra) => { const L = classifica(R, ate); return `<div class="cv-tab" style="height:${L.length * 38}px">${R.ids.map((id, i) => { const p = L.findIndex(x => x.id === id), x = L[p], e = ESC[id]; return `<div class="cv-ln${id === eu ? ' eu' : ''}" data-id="${id}" style="transform:translateY(${p * 38}px)"><i>${p + 1}º</i><em style="background:linear-gradient(135deg,${e.c1} 50%,${e.c2} 50%)"></em><b>${esc(e.s)}</b><span>${total(x.d, ate * 30)}</span></div>`; }).join('')}</div>${extra || ''}`; };
const FALA = {
  dez: ['Dez.', 'Dez! A quadra gritou.', 'Dez. Alguém derrubou uma cadeira de alegria.', 'Nota dez, e um cachorro latiu.'],
  trinta: ['Trinta em trinta. Tem gente se abraçando com quem não conhece.', 'Gabaritou! O mestre fingiu que já esperava.', 'Trinta. A tesoureira parou de roer a unha e passou para a outra.'],
  um: ['Um décimo. A quadra inteira olhou para a televisão como se ela tivesse culpa.', 'Foi embora um décimo. Alguém perguntou "por quê?" e ninguém tinha para quem.', 'Um décimo. Do tamanho de uma piscada.'],
  ruim: ['Doeu. A diretoria pediu água com açúcar.', 'O jurado viu coisas que ninguém viu.', 'Silêncio. Só o ventilador da quadra teve coragem de continuar.'],
  final: ['Último quesito. Desligaram o ventilador para ouvir melhor.', 'Último quesito. Uma senhora virou de costas para a televisão, por precaução.', 'Último quesito. Trezentas pessoas de mãos dadas, e uma pedindo licença para ir ao banheiro.']
};
// quantos décimos dá para perder no último quesito e ainda chegar aonde interessa
const conta = (R, eu) => {
  const i = R.ids.indexOf(eu), q = R.od[8], s0 = R.nt[i], tenta = alvo => { let m = -1; for (let d = 0; d <= 27; d++) { const a = Math.min(9, d), b = Math.min(9, d - a), c = d - a - b; const s = s0.slice(0, q * 3) + a + b + c + s0.slice(q * 3 + 3), R2 = { ids: R.ids, od: R.od, nt: R.nt.map((x, j) => (j === i ? s : x)) }; if (alvo(classifica(R2).findIndex(x => x.id === eu))) m = d; else break; } return m; };
  const tit = tenta(p => p === 0); if (tit >= 0) return { k: 'titulo', d: tit };
  if (R.g === 'a') { const f = tenta(p => p < 5); if (f < 0) return { k: 'caiu' }; if (f < 9) return { k: 'fica', d: f }; }
  return { k: 'nada' };
};
CV.conta = conta;
const preciso = (k, d, falta) => {
  const g = k === 'titulo' ? 'para ser campeã' : 'para não cair';
  if (d < 0) return k === 'titulo' ? 'O título foi embora.' : 'Não deu. A escola caiu.';
  if (d === 0) return falta === 1 ? `Só serve dez ${g}.` : `Só servem ${['', 'um', 'dois', 'três'][falta]} dez ${g}.`;
  return falta === 1 ? `Precisa de ${nota(d)} ou mais ${g}.` : `Pode perder no máximo ${pl(d, 'décimo', 'décimos')} em ${falta} notas ${g}.`;
};
const apuraHtml = (c, y) => { const R = y.r; return `<div class="cv-ap"><div class="cv-ap-h"><small>${R.g === 'a' ? 'Grupo de cima' : 'Grupo de acesso'} · apuração do Carnaval</small><b>Vai começar</b><div class="cv-pts">${R.od.map(() => '<i></i>').join('')}</div></div><div class="cv-envs">${[0, 1, 2].map(i => `<button type="button" class="cv-env" data-e="${i}" disabled aria-label="Nota ${i + 1}"><span>?</span></button>`).join('')}</div><p class="cv-fala" aria-live="polite">Os envelopes chegaram. A quadra está cheia e ninguém está sentado.</p>${tabela(R, c.e, 0).replace(/>0,0</g, '>–<')}<div class="cv-ctl"><button type="button" class="btn sm" data-cv="rapido" aria-pressed="false">⏩ Acelerar</button><button type="button" class="btn sm" data-cv="final">⏭ Último quesito</button></div></div>`; };
const apuraMonta = (el, c, y, fim) => {
  const box = el.querySelector && el.querySelector('.cv-ap'); if (!box) return;
  const R = y.r, eu = c.e, mi = R.ids.indexOf(eu), tit = box.querySelector('.cv-ap-h b'), pts = [...box.querySelectorAll('.cv-pts i')], envs = [...box.querySelectorAll('.cv-env')], fala = box.querySelector('.cv-fala'), lns = [...box.querySelectorAll('.cv-ln')];
  let vel = pref('fast', false) ? 3 : 1, pula = false, acorda = null;
  const vivo = () => box.isConnected && (!UI().sheetOpen || UI().sheetOpen());
  const falta = (...a) => { const t = preciso(...a); return R.g === 'b' ? t.replace('para ser campeã', 'para subir').replace('O título foi embora', 'A vaga foi embora') : t; };
  const esp = t => new Promise(r => { const q = pula ? 0 : t / vel; const id = setTimeout(r, q); acorda = () => { clearTimeout(id); r(); }; });
  box.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-cv]'); if (!b) return; if (b.dataset.cv === 'rapido') { vel = vel > 1 ? 1 : 3; b.setAttribute('aria-pressed', String(vel > 1)); b.classList.toggle('primary', vel > 1); } else { pula = true; b.disabled = true; } if (acorda) acorda(); });
  // tabela com o que já foi lido: ate quesitos inteiros + parcial { id: quantas notas do quesito atual }
  const pinta = (ate, parc) => {
    const q = R.od[ate], L = R.ids.map((id, i) => { let d = soma(R.nt[i], R.od.slice(0, ate)), n = ate * 3; const k = num(parc && parc[id]); for (let j = 0; j < k; j++) d += +R.nt[i][q * 3 + j]; n += k; return { id, d, n }; });
    // no último quesito quem ainda não teve nota lida fica embaixo e sobe envelope por envelope
    const pt = x => x.n * 100 - x.d, ord = L.slice().sort((a, b) => pt(b) - pt(a)); const full = ate === 9 ? classifica(R).map(x => x.id) : null;
    lns.forEach(ln => { const id = +ln.dataset.id, x = L.find(z => z.id === id), p = full ? full.indexOf(id) : ord.indexOf(x); ln.style.transform = `translateY(${p * 38}px)`; ln.firstChild.textContent = p + 1 + 'º'; ln.lastChild.textContent = x.n ? total(x.d, x.n * 10) : '–'; });
  };
  const limpa = () => envs.forEach(b => { b.className = 'cv-env'; b.firstChild.textContent = '?'; b.disabled = true; });
  const abre = async (i, d, lento) => {
    const b = envs[i], s = b.firstChild; b.classList.add('ab');
    if (lento) { s.textContent = '…'; if (!pula) sfx('tap'); await esp(850); }
    if (d === 0) { s.textContent = '10'; b.classList.add('dez'); if (!pula) sfx(lento ? 'good' : 'coin'); }
    else { s.textContent = nota(d)[0] + ','; if (!pula) sfx('pop'); await esp(lento ? 1100 : 430); s.textContent = nota(d); b.classList.add('nao'); if (lento && !pula) sfx('bad'); }
    b.setAttribute('aria-label', `Nota ${i + 1}: ${nota(d)}`);
  };
  const diz = (k, s) => { if (!pula) fala.textContent = s || fp('fa_' + k, FALA[k]); };
  (async () => {
    await esp(1100);
    for (let k = 0; k < 8; k++) {
      if (!vivo()) return; const q = R.od[k]; limpa(); tit.textContent = `${k + 1}º quesito: ${T.QS[QK[q]]}`; pts[k].className = 'on'; await esp(k < 4 ? 380 : 620);
      let ds = 0;
      for (let j = 0; j < 3; j++) { if (!vivo()) return; const d = +R.nt[mi][q * 3 + j]; ds += d; await abre(j, d, false); const pc = {}; R.ids.forEach(id => { pc[id] = j + 1; }); pinta(k, pc); await esp(k < 4 ? 360 : 520); }
      pts[k].className = ds ? 'pe' : 'ok'; diz(ds === 0 ? 'trinta' : ds === 1 ? 'um' : ds >= 4 ? 'ruim' : 'um', ds === 2 || ds === 3 ? `Foram ${ds} décimos em ${T.QS[QK[q]].toLowerCase()}. Alguém já está fazendo conta no guardanapo.` : null); await esp(k < 4 ? 750 : 1150);
    }
    if (!vivo()) return; pula = false; const bf = box.querySelector('[data-cv=final]'); bf.disabled = true; bf.hidden = true;
    // o fim: as outras fecham primeiro, a sua fica por último, um envelope de cada vez
    const q = R.od[8]; limpa(); tit.textContent = `Último quesito: ${T.QS[QK[q]]}`; pts[8].className = 'on'; box.classList.add('cv-fim'); pinta(8, {}); diz('final'); await esp(2600);
    const pc = {}, antes = classifica(R, 8).map(x => x.id).filter(id => id !== eu).reverse();
    for (const id of antes) { if (!vivo()) return; const i = R.ids.indexOf(id), s = soma(R.nt[i], [q]); pc[id] = 3; pinta(8, pc); sfx('tap'); fala.textContent = `${ESC[id].s}: ${total(s, 30)}. ${s ? '' : 'Gabaritou. '}Fecha com ${total(soma(R.nt[i], [0, 1, 2, 3, 4, 5, 6, 7, 8]))}.`; await esp(1250); }
    const k = conta(R, eu); let folga = k.d; const vale = k.k === 'titulo' || k.k === 'fica';
    fala.innerHTML = `<b>${k.k === 'titulo' && k.d >= 9 ? (R.g === 'b' ? 'Falta só a nota de vocês, e a vaga lá em cima está na mão.' : 'Falta só a nota de vocês, e o título está na mão.') : vale ? falta(k.k, folga, 3) : k.k === 'caiu' ? 'Nem três notas dez salvam. A quadra fica até o fim assim mesmo.' : 'Já não dá para o título, nem para cair. Está em jogo só o orgulho, que é bastante.'}</b>`;
    await esp(1500);
    for (let j = 0; j < 3; j++) {
      if (!vivo()) return; const d = +R.nt[mi][q * 3 + j], b = envs[j]; b.disabled = false; b.classList.add('toca'); b.firstChild.textContent = '✉'; b.setAttribute('aria-label', `Abrir o envelope ${j + 1} de 3`);
      await new Promise(r => { const id = setTimeout(r, vel > 1 ? 1200 : 7000); b.onclick = () => { clearTimeout(id); r(); }; }); if (!vivo()) return;
      b.disabled = true; b.classList.remove('toca'); await abre(j, d, true); pc[eu] = j + 1; pinta(8, pc); folga -= d;
      if (vale && j < 2) fala.innerHTML = `<b>${folga < 0 ? falta(k.k, -1) : folga >= 9 * (2 - j) ? (k.k === 'titulo' ? 'Já dá para gritar. Ninguém consegue.' : 'A escola fica! Falta só respirar.') : falta(k.k, folga, 2 - j)}</b>`; else if (j < 2) diz(d ? 'um' : 'dez');
      await esp(1300);
    }
    if (!vivo()) return; pinta(9); pts[8].className = soma(R.nt[mi], [q]) ? 'pe' : 'ok'; const L = classifica(R), p = L.findIndex(x => x.id === eu) + 1, dif = L[p - 1].d - L[0].d, e = ESC[eu];
    box.classList.add(p === 1 ? 'cv-ganhou' : 'cv-foi'); tit.textContent = p === 1 ? (R.g === 'a' ? (e.o === 'o' ? 'É CAMPEÃO!' : 'É CAMPEÃ!') : 'SUBIU!') : p === 6 && R.g === 'a' ? 'Rebaixada' : `${p}º lugar`;
    fala.innerHTML = `<b>${p === 1 ? (L[1].d === L[0].d ? 'No desempate! Mesmos pontos, e o último quesito decidiu.' : `Por ${pl(L[1].d - L[0].d, 'décimo', 'décimos')}! ${esc(e.n)}!`) : dif === 0 && p === 2 ? 'Empatou em pontos e perdeu no desempate.' : dif === 1 && p === 2 ? 'Por um décimo. Um.' : p === 6 && R.g === 'a' ? 'Alguém começou a cantar o samba, baixinho.' : `A ${pl(dif, 'décimo', 'décimos')} do título.`}</b>`;
    if (p === 1) { sfx('ach'); if (!calmo()) { B.confetti(120, [e.c1, e.c2, '#ffc83d', '#fff']); setTimeout(() => B.confetti(90, [e.c1, e.c2]), 700); } } else sfx(p === 6 ? 'bad' : 'pop');
    if (fim) fim();
  })();
};

// ======================================================================
// TELAS
// ======================================================================
const capa = (e, k, t, s) => `<div class="cv-capa" style="--c1:${e.c1};--c2:${e.c2}"><span>${A.icone(k, 74)}</span><div><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</div></div>`;
const heroi = (e, bs, k = 'manha') => { const f = A.fita(bs), S = A.cenario(k); return `<div class="cv-cena cv-hero" style="height:170px" aria-hidden="true"><div class="cv-fundo">${S.fundo}</div><div class="cv-faixa" style="width:${Math.round(f.w)}px;transform:translateX(-50%) scale(.74);left:50%;transform-origin:50% 100%">${f.h}</div></div>`; };
const bola = v => '●●●'.slice(0, v) + '○○○'.slice(0, 3 - v);
const efeito = (m, x) => { const p = [], n = []; for (const q in m) if (m[q] > 0) p.push(T.QS[q].toLowerCase()); else if (m[q] < 0) n.push(T.QS[q].toLowerCase()); return (x && x.jogo ? 'Vale um joguinho de ritmo · ' : x && x.ch != null ? 'Arriscado · ' : '') + (p.length ? `ajuda ${lista(p)}` : 'não muda nota') + (n.length ? ` · pesa em ${lista(n)}` : ''); };
const memoria = (c, y) => { const k = (c.mm || [])[0]; if (!nn(c)) return fp('mem_novo', T.MEM.novo); if (k === 'um') return fp('mem_um', T.MEM.um)(T.QS[c.mm[1]] ? T.QS[c.mm[1]].toLowerCase() : 'evolução'); return fp('mem_' + (T.MEM[k] ? k : 'meio'), T.MEM[k] || T.MEM.meio); };

// escolher uma escola
const entra = (G, i) => {
  const c = garante(G), a = idade(G), veio = c.on ? c.e : -1; c.on = 1; c.e = i; c.y0 = G.year; c.y = null; c.f = a < 16 ? 'mirim' : 'ala'; c.fy = 0; c.m = veio >= 0 ? 40 : 52; c.pr = null; c.mm = ['novo'];
  const e = ESC[i], casa = !!(c.fam && c.fam.e === i); if (casa) moral(c, 10);
  // na escola da família ficam as mesmas pessoas; nas outras, todo mundo é novo
  for (const k in T.GENTE) { const x = c.g[k]; if (!casa || x[3] || G.year - x[1] > 80) c.g[k] = gente0(G, k); else x[2] = 0; }
  return `Você entrou ${E1(e).no} ${e.n}. ${a < 16 ? `Ganhou uma camiseta que vai servir quando você crescer e um lugar na ala mirim.` : casa ? B.freshPick('cv_decasa', [`A cadeira de ${c.fam.n} estava guardada, com o nome escrito embaixo a caneta.`, `Alguém da bateria olhou para você, disse “${c.fam.n}” e foi buscar um copo d’água para si.`, `Deram a você a fantasia de ${c.fam.n}, ajustada com onze alfinetes. Dez eram suficientes.`, `Na parede da quadra tem uma foto de ${c.fam.n} na chuva, sorrindo. Puseram você para sentar embaixo dela.`]) : c.fam && ESC[c.fam.e] && veio < 0 ? B.freshPick('cv_outracasa', [`Em casa a cor era outra: ${c.fam.n} saía ${E1(ESC[c.fam.e]).no} ${ESC[c.fam.e].n}. Aqui todo mundo sabe, e ofereceram café mesmo assim.`, `Alguém perguntou se você era da família de ${c.fam.n}, ${E1(ESC[c.fam.e]).da} ${ESC[c.fam.e].n}. Você disse que sim. Puseram você para carregar o mais pesado.`, `${c.fam.n} passou a vida ${E1(ESC[c.fam.e]).no} ${ESC[c.fam.e].n}. Você atravessou a rua e levou a camiseta antiga na bolsa, por via das dúvidas.`, `Na ficha tinha uma linha para “família no samba”. Você escreveu ${E1(ESC[c.fam.e]).no} ${ESC[c.fam.e].n}, e a pessoa do balcão tirou os óculos.`]) : 'Ganhou uma camiseta, um abraço suado e uma cadeira que já era de alguém.'}`;
};
const vEscola = i => () => {
  const G = B.G, c = st(G), e = ESC[i], lg = c && c.lg; if (!G) return null;
  return { title: e.n, top: `<div class="cv-pavg">${A.bandeira(e, 230)}</div><p class="note">${esc(e.d)}</p>`, items: [
    { icon: '📍', t: e.bairro, s: `${maiu(e.cor)}` }, { icon: '🙃', t: 'A mania da casa', s: e.m },
    lg ? { icon: '🏆', t: pl(num(lg.t[i]), 'título', 'títulos'), s: lg.a.includes(i) ? 'Está no grupo de cima' : 'Está no grupo de acesso, tentando subir' } : null,
    { icon: '🥁', t: c && c.on ? 'Mudar para esta escola' : 'Entrar para esta escola', s: idade(G) < 16 ? 'Na ala mirim. A fantasia é por conta da casa' : 'O samba é de noite e no fim de semana: cabe em qualquer emprego', hot: true, fn: async () => {
      if (c && c.on && !(await UI().confirm('Trocar de escola?', `Na ${E(c).n} vão falar disso até o próximo Carnaval, e no próximo também.`, 'Trocar', 'Ficar', '🚩'))) return;
      const era = !!(c && c.on), t = entra(G, i); UI().back(); if (era) UI().back();
      await UI().act(() => ({ t, c: 'good', icon: '🥁', title: e.n, choices: [{ t: 'Bora', cls: 'primary' }] }));
    } }
  ].filter(Boolean) };
};
const vEscolas = () => {
  const G = B.G, c = garante(G), fam = c.fam;
  return { title: 'Escola de samba', top: heroi(ESC[c.e] || ESC[0], [BL.passistas({ c1: '#ff5a4e', c2: '#ffc83d' }), BL.casal({ c1: '#4b3a9e', c2: '#cfd6e6', E: { c1: '#ff5a4e', c2: '#ffc83d', peca: 'capivara' } }), BL.baianas({ c1: '#2fa8dc', c2: '#ffc83d' })]) + `<p class="note">${fam ? `${esc(fam.n)}, ${fam.g === 'f' ? 'sua antecessora' : 'seu antecessor'}, passou ${pl(fam.y || 1, 'Carnaval', 'Carnavais')} ${E1(ESC[c.e]).no} ${esc(ESC[c.e].n)}. Na quadra ainda perguntam de você.` : 'São seis escolas na cidade. Escolha uma e apareça num ensaio: elas cuidam do resto, inclusive da sua agenda.'}</p>`,
    items: [0, 1, 2, 3, 4, 5].sort((a, b) => (fam ? (b === c.e) - (a === c.e) : 0)).map(i => ({ icon: A.bandeira(ESC[i], 42), t: ESC[i].n, s: `${ESC[i].bairro}. ${ESC[i].d.split('. ')[0]}${/\.$/.test(ESC[i].d.split('. ')[0]) ? '' : '.'}`, go: true, hot: !!fam && i === c.e, cls: 'cv-esc', fn: () => UI().push(vEscola(i)) })).concat(c.me && c.me.b && c.me.st !== 'conv' ? [{ icon: '🎭', t: 'O desfile da sua vida', s: curto(c.me.t, 60), go: true, fn: () => { prog = 0; UI().push(CV.vHomenagem(c.me, ESC[c.me.e] || ESC[c.e])); } }] : [], fam && fam.me && fam.me.b ? [{ icon: '🎭', t: `O desfile que contou a vida de ${fam.n}`, s: 'A quadra guardou tudo', go: true, fn: () => { prog = 0; UI().push(CV.vHomenagem(fam.me, ESC[fam.me.e] || ESC[c.e])); } }] : []) };
};

const vFuncao = () => {
  const G = B.G, c = garante(G), y = c.y && c.y.a === G.year ? c.y : null, trava = !!(y && y.f >= 2 && y.f < 5), L = [];
  for (const f in F) {
    const at = c.f === f, r = at ? null : pode(G, c, f); if (r === false) continue; const d = F[f]; // quem já ocupa a função não perde o lugar
    const muda = lx => UI().act(() => { c.f = f; c.fy = 0; if (lx) { c.ld = lx; c.pr = null; } if (y && y.f < 2) { const P2 = T.PEPF[f === 'baianas' ? 'velha' : f] || T.PEPF.ala; y.pf = fp('pf_' + f, P2.map(x => x.id)); } return { t: `Agora você é ${fnome(G, c).toLowerCase()} ${E1(E(c)).no} ${E(c).n}. ${f === 'casal' ? `O seu par é ${parDe(G).n}.` : fp('novaf', ['A camiseta é a mesma. A cobrança, não.', 'Já tem gente dando conselho.', 'Avisaram no grupo da quadra com catorze foguinhos.'])}`, keep: true, nolog: !['presidente', 'carnavalesco', 'puxador'].includes(f), icon: d.i }; });
    if (f === 'casal' && r === null) for (const lx of ['m', 'f']) L.push({ icon: d.i, t: lx === 'm' ? 'Mestre-sala' : 'Porta-bandeira', s: lx === 'm' ? 'Corteja, protege e não pode tocar na bandeira com as costas' : 'Carrega o pavilhão, gira com vinte quilos de roupa e sorri', r: at && lado(c) === lx ? 'Sua função' : '', dis: trava, fn: () => (at && lado(c) === lx ? null : muda(lx)) });
    else L.push({ icon: r ? '🔒' : d.i, t: f === 'carnavalesco' ? B.g('Carnavalesco', 'Carnavalesca') : typeof d.n === 'function' ? 'Mestre-sala ou porta-bandeira' : d.n, s: r || d.d, r: at ? 'Sua função' : '', dis: !!r || trava, fn: () => (at ? null : muda()) });
  }
  return { title: 'Sua função', top: trava ? '<p class="note">O barracão já está montado com você no lugar de agora. Dá para trocar depois do desfile.</p>' : '', items: L };
};

const POSC = ['🥇', '🥈', '🥉', '🎭', '🎭', '🎭'];
const vTabela = () => {
  const G = B.G, c = garante(G), lg = c.lg, bl = (ids, h) => [{ h }].concat(ids.slice().sort((x, y) => num(lg.t[y]) - num(lg.t[x])).map(i => ({ icon: A.bandeira(ESC[i], 42), t: ESC[i].n, s: pl(num(lg.t[i]), 'título', 'títulos'), r: i === c.e ? 'Sua escola' : '' })));
  return { title: 'As escolas da cidade', top: '<p class="note">Todo ano a última do grupo de cima desce e a campeã do acesso sobe. A quadra chama isso de física.</p>', items: bl(lg.a, 'Grupo de cima').concat(bl(lg.b, 'Grupo de acesso')) };
};
const vHist = () => {
  const G = B.G, c = garante(G);
  const L = c.h.slice().reverse().map(x => { const en = enr(x[1], G), e = ESC[x[9]] || E(c); return { icon: A.icone(en.k, 40), t: maiu(chamada(en.t)), s: `${x[0]} · ${e.s} · ${total(x[4])} pontos${x[3] === 'b' ? ' · grupo de acesso' : ''}`, r: `${POSC[x[2] - 1] || ''} ${x[2]}º`, go: true, fn: () => { prog = 0; UI().push(vRever(x)); } }; });
  return { title: 'Seus Carnavais', top: L.length ? `<p class="note">${pl(nn(c), 'desfile', 'desfiles')}, ${pl(c.ti, 'título', 'títulos')}${c.qd ? ` e ${pl(c.qd, 'queda', 'quedas')}` : ''}. Toque para ver passar de novo.</p>` : '', items: L.length ? L : [{ empty: 'Nenhum desfile ainda. A avenida está com a grama por varrer.' }] };
};
const dadosDe = (G, x) => { const e = ESC[x[9]] || E(garante(G)), en = enr(x[1], G), tg = String(x[7] || '').split(',').filter(Boolean); return { e, en, fn: x[5], tg, ld: lado(st(G)), eu: euDe(G), ctx: ctx(G, { en: x[1] }) }; };
const vRever = x => { let R = null; return () => {
  const G = B.G, d = dadosDe(G, x); if (x[1] === 'voce' && st(G).me && st(G).me.b) return CV.vHomenagem(st(G).me, d.e, false)();
  const rot = CV.monta(G, d), k = d.tg.includes('chuva') ? 'chuva' : x[3] === 'b' ? 'tarde' : 'noite', v = { e: d.e, titulo: d.en.t, r: d.en.r, ceu: k, chuva: k === 'chuva', sid: d.en.id, abre: `Carnaval de ${x[0]}`, fimT: `${x[2]}º lugar em ${x[0]}`, fimS: `${total(x[4])} pontos. Na memória da quadra foram mais.` };
  R = cenaHtml(rot, v); return { title: `Carnaval de ${x[0]}`, top: R.h, items: [], mount: el => cenaMonta(el, rot, R.f, v) };
}; };

// ---------- a tela do ano ----------
const cartaz = (e, en, c) => `<div class="cv-cartaz" style="--c1:${e.c1};--c2:${e.c2}"><div class="cv-cz-i">${A.icone(en.k, 92)}</div><small>${esc(e.n)} apresenta</small><b>${esc(en.t)}</b><p>${en.r.map(esc).join('<br>')}</p></div>`;
let rotAtual = null;
const vAno = () => {
  const G = B.G, c = mem(G); if (!c) return null; const w = onde(G); if (w && w !== 'longe') return null;
  const y = novoAno(G, c), e = E(c), k = ctx(G, y), title = `Carnaval de ${G.year}`;
  if (y.f === 9) return { title, top: capa(e, 'vela', 'Este ano, não', 'O seu lugar na fila ficou vazio, e ninguém deixou que ocupassem.'), items: [] };
  if (y.f === 0) {
    const l = lutoDe(G), items = [];
    if (l && !y.lt) items.push({ note: esc(val(T.LUTO[0], B.first(l))) }, { icon: '🕯️', t: `Desfilar por ${B.first(l)}`, s: 'A escola entra com uma fita branca no pavilhão', fn: () => UI().act(() => { y.lt = B.first(l); poe(y, { ha: 1, mp: 1 }); moral(c, 3); return { t: `A escola inteira amarrou uma fita branca no braço. Ninguém explicou para quem perguntou: disseram só "${B.first(l)}".`, keep: true, nolog: true, icon: '🕯️' }; }) }, { icon: '🏠', t: 'Ficar em casa este ano', s: 'O samba espera. Ele sabe esperar', fn: () => UI().act(() => { y.f = 9; return { t: 'Você ficou em casa. Na hora do desfile, a bateria passou pela sua rua, parou um minuto na frente do portão e seguiu sem dizer nada.', c: '' }; }) });
    items.push({ h: c.f === 'mirim' ? 'O voto da ala mirim' : 'Qual vai ser o enredo?' });
    for (const id of y.op) { const en = enr(id, G); items.push({ icon: A.icone(en.k, 52), cls: 'cv-en', t: en.t, s: `${val(en.s[(y.a + c.e) % en.s.length], G)}\nPovo ${bola(en.v[0])}  Júri ${bola(en.v[1])}  Barracão ${bola(en.v[2])}`, fn: () => UI().act(() => { const r = CV.escolheEnredo(G, id); if (!r) return null; return { t: r.t, html: `<p>${esc(r.t)}</p>${cartaz(e, r.en, c)}`, title: 'Enredo escolhido', icon: '🎭', nolog: true, keep: true, choices: [{ t: 'Para o barracão!', cls: 'primary' }] }; }) }); }
    const fv = (y.fv || []).filter(i => ESC[i]).map(i => ESC[i].s), diz = [`Na boca do povo, este ano é ${fv.join(' ou ')}.`, `As favoritas são ${fv.join(' e ')}. Elas também acham.`, `${fv.join(' e ')} contrataram gente nova e não cumprimentam mais ninguém.`, `O jornal cravou: ${fv.join(' ou ')}. O jornal erra bastante.`];
    return { title, top: capa(e, e.k, e.n, memoria(c, y)) + (fv.length === 2 ? `<p class="note">${esc(diz[(y.a + c.e) % diz.length])}</p>` : '') + (gravida(G) ? '<p class="note">A quadra já reservou um lugar sentado para você e outro para a barriga.</p>' : ''), items, bottom: '<p class="note">Barracão alto dá mais trabalho: pode ficar um luxo ou pode ficar para quarta-feira.</p>' };
  }
  if (y.f === 1 || y.f === 2) {
    const p = pepDe(c, y, y.f);
    return { title, top: `<div class="cv-passos">${['Enredo', 'Pepino 1', 'Pepino 2', 'Avenida'].map((t, i) => `<i class="${i < y.f ? 'ok' : i === y.f ? 'on' : ''}">${t}</i>`).join('')}</div>${y.en === 'voce' && y.f === 1 ? `<p class="note">O enredo é a sua vida: "${esc(k.en.t)}". O barracão está com medo de errar.</p>` : ''}<div class="cv-pep"><span>${p.i}</span><div><b>${esc(val(p.t, k))}</b><p>${esc(val(p.d, k))}</p></div></div>`,
      items: p.o.map((op, i) => ({ icon: ['🅰️', '🅱️', '🆎'][i], t: val(op[0], k), s: maiu(efeito(op[1], op[3])), cls: 'cv-op', fn: () => UI().act(async () => { const r = await CV.resolvePepino(G, i); return r ? { t: r.t, icon: r.bom ? '😮‍💨' : '😬', title: r.bom ? 'Resolvido' : 'Quase', nolog: true, keep: true } : null; }) })) };
  }
  if (y.f === 3) {
    const en = k.en, d = F[c.f] || F.ala, items = [];
    items.push({ icon: '🚩', t: 'Entrar na avenida', s: c.f === 'ala' && idade(G) >= 16 && G.money >= P(900) * 2 ? `A sua fantasia custa ${R$(P(900))}` : 'A escola está pronta. Mais ou menos, como sempre', hot: true, fn: () => { if (!CV.desfila(G)) return; tela = 'desfile'; prog = 0; rotAtual = null; B.save(); UI().refresh(); } });
    if (!y.en2 && y.te == null) items.push({ icon: '🥁', t: 'Ensaio técnico', s: `Um joguinho rápido que vale em ${T.QS[d.q].toLowerCase()}`, fn: () => UI().act(async () => { const jogo = d.q === 'ba' || d.q === 'sa' || d.q === 'ha' ? 'rhythm' : 'simon'; const g = B.m3 && B.m3.play ? await B.m3.play(jogo, jogo === 'rhythm' ? { title: '🥁 Ensaio técnico', sub: 'Toque quando a nota chegar na linha.', dur: 12000 } : { title: '👣 Ensaio técnico', sub: 'Repita a sequência de passos.', rounds: 4 }) : { q: 1 }; if (y.te != null || y.f !== 3) return null; const q = jogo === 'simon' && g && !g.auto && g.l == null ? cl(num(g.q), 0, 2) : num(g && g.q); y.te = q >= 2 ? 2 : q >= 1 ? 1 : 0; if (d.sk) B.skill(d.sk, 1); return { t: val(fp('ens' + y.te, T.ENSAIO[y.te]), pess(G, 'mest').n), keep: true, nolog: true, icon: '🥁', title: 'Ensaio técnico' }; }) });
    if (c.f === 'puxador') items.push({ icon: '📣', t: c.gr ? 'Mudar o grito de guerra' : 'Criar o seu grito de guerra', s: c.gr ? `"${c.gr}"` : 'O que você grita antes de o samba começar', fn: async () => { const v = await UI().ask('Grito de guerra', 'O que você grita para a avenida?', c.gr || `Alô, ${e.bairro}! Chegou a hora!`, { max: 60 }); if (typeof v === 'string' && v.trim()) { c.gr = v.trim().slice(0, 60); UI().refresh(); } } });
    items.push({ icon: d.i, t: fnome(G, c), s: 'O seu lugar neste desfile' });
    return { title, top: `<div class="cv-passos">${['Enredo', 'Pepino 1', 'Pepino 2', 'Avenida'].map((t, i) => `<i class="${i < 3 ? 'ok' : 'on'}">${t}</i>`).join('')}</div>${cartaz(e, en, c)}`, items };
  }
  if (y.f === 4 && tela === 'desfile') {
    const vida = y.en === 'voce' && c.me && c.me.b, ceu = CEUS(G, c, y), ab = fp('abre', T.ABRE)(e);
    if (!rotAtual || rotAtual.a !== y.a) rotAtual = { a: y.a, r: vida ? CV.montaVida(c.me, e, G, true) : CV.monta(G, { e, en: k.en, fn: c.f, tg: y.tg, ld: lado(c), eu: euDe(G), ctx: k, par: parDe(G) }), t: tempo() };
    const v = { e, titulo: k.en.t, r: k.en.r, ceu, chuva: ceu === 'chuva', para: vida, sid: y.en, abre: c.f === 'puxador' && c.gr ? `"${c.gr}"` : ab, fimT: vida ? 'A sua vida passou inteira' : 'A escola passou!', fimS: `${rotAtual.t}, dentro do tempo. Agora é com os jurados.`, voz: c.f === 'puxador' ? G.me.g : 'm' };
    const H = cenaHtml(rotAtual.r, v);
    return { title, top: H.h, items: [{ icon: '📊', t: 'Ir para a apuração', s: 'Dá para rever o desfile depois, em Seus Carnavais', cls: 'cv-ir', fn: () => { tela = 'apura'; UI().refresh(); } }], mount: el => cenaMonta(el, rotAtual.r, H.f, v, () => { const b = el.querySelector('.cv-ir'); if (b) b.classList.add('hot'); }) };
  }
  const vaiFecha = () => { tela = null; return UI().act(() => { const r = CV.fecha(G, true); if (!r) return null; const L = linhaVista(G, c, r); return { t: L, lg: { p: r.pos, q: `${E1(e).pelo} ${e.n}`, su: r.subiu ? 1 : r.caiu ? -1 : 0 }, c: r.camp ? 'good big' : r.c, icon: r.camp ? '🏆' : r.subiu ? '⬆️' : r.caiu ? '⬇️' : '🎭', title: r.camp ? 'Campeã do Carnaval!' : r.subiu ? 'De volta ao grupo de cima' : r.caiu ? 'A escola caiu' : `${r.pos}º lugar` }; }); };
  if (y.f === 4 && tela === 'apura') return { title: 'A apuração', top: apuraHtml(c, y), items: [{ icon: '⏭', t: 'Pular direto para o resultado', s: 'Para quem não tem coração para isso', cls: 'cv-ir', fn: vaiFecha }], mount: el => { const b = el.querySelector('.cv-ir'); el.scrollTop = 0; apuraMonta(el, c, y, () => { if (b) { b.classList.add('hot'); b.querySelector('b').textContent = 'Continuar'; b.querySelector('small').textContent = 'Ver o que os jurados escreveram'; } }); } };
  if (y.f === 4) return { title, top: cartaz(e, k.en, c) + '<p class="note">A escola já passou pela avenida. Os envelopes estão fechados.</p>', items: [{ icon: '📺', t: 'Assistir ao desfile', s: 'Ala por ala', go: true, fn: () => { tela = 'desfile'; prog = 0; rotAtual = null; UI().refresh(); } }, { icon: '✉️', t: 'Abrir a apuração', s: 'Nota por nota, com a quadra inteira olhando', hot: true, fn: () => { tela = 'apura'; UI().refresh(); } }] };
  const R = y.r, p = y.p || [0, 0, 'meio'];
  return { title, top: `<div class="cv-res ${p[2]}" style="--c1:${e.c1};--c2:${e.c2}"><div class="cv-pavg">${A.bandeira(e, 118)}</div><b>${p[2] === 'camp' ? (e.o === 'o' ? 'CAMPEÃO' : 'CAMPEÃ') : p[2] === 'subiu' ? 'SUBIU' : `${p[0]}º lugar`}</b><small>${esc(chamada(k.en.t))}</small></div>${tabela(R, c.e, 9)}`,
    items: (y.ju && y.ju.length ? [{ h: 'O que os jurados escreveram' }].concat(y.ju.map(j => ({ icon: '🖊️', t: T.QS[j[0]], s: j[1], cls: 'cv-ju' }))) : [{ note: 'Nenhum jurado achou o que escrever. Emolduraram o envelope vazio.' }]).concat([{ icon: '🎞️', t: 'Rever o desfile', s: 'Passa de novo, sem gastar sapato', go: true, fn: () => { const x = c.h[c.h.length - 1]; if (x) { prog = 0; UI().push(vRever(x)); } } }]), mount: el => { el.scrollTop = 0; } };
};
CV.vAno = vAno;

// ---------- gente da quadra ----------
const proseia = (G, k) => {
  const c = garante(G), p = pess(G, k), D = T.GENTE[k], x = p.x;
  if (!B.limit('cv_p_' + k, 1)) return { t: `${p.n} já contou tudo o que tinha para contar este ano. Está recarregando.`, toast: true, nolog: true };
  const H = x[6] && D.h2 ? D.h2 : D.h, f = x[2] < H.length ? H[x[2]++] : fp('gx_' + k, D.x); x[4] = num(x[4]) + 1; moral(c, 2); B.stat('hap', 2);
  if (k === 'comp' && x[2] === 4) B.skill('escrita', 2); if (k === 'mest') B.skill('bateria', 1); if (k === 'madr') B.skill('danca', 1);
  if (k === 'cost' && !x[6] && x[2] === D.h.length && !c.dd) c.dd = 1;
  return { t: f(p.n, p.g === 'f'), title: p.n, icon: p.i, nolog: true, keep: true };
};
const vGente = () => {
  const G = B.G, c = garante(G), L = [];
  for (const k in T.GENTE) { const p = pess(G, k); if (!p.vivo) { if (k === 'comp' && c.cd) L.push({ icon: '📓', t: `A cadeira de ${p.n}`, s: 'Ninguém senta. Às vezes alguém batuca nela' }); continue; } const u = B.used && B.used('cv_p_' + k); L.push({ icon: p.i, t: p.n, s: `${maiu(p.q)}, ${p.age} anos`, r: u ? 'Já proseou' : '', dis: !!u, fn: () => UI().act(() => proseia(G, k)) }); }
  if (c.dd) L.push({ icon: '🧵', t: 'O seu dedal amassado', s: 'Presente do barracão. Não polir' });
  if (c.cd === 2) L.push({ icon: '📓', t: 'O caderno de trezentos sambas', s: 'Você sabe quais são os dois bons. Não diz' });
  return { title: 'Gente da quadra', top: '<p class="note">Uma prosa por ano com cada um. As histórias seguem de onde pararam.</p>', items: L };
};

const vQuadra = () => {
  const G = B.G, c0 = st(G); if (!c0 || !c0.on) return vEscolas();
  const c = garante(G), w = onde(G), e = E(c), a = idade(G); tela = null;
  ajeita(G, c); const topo = heroi(e, c.f === 'bateria' || a < 16 ? [BL.bateria({ c1: e.c1, c2: e.c2, eu: a >= 16 ? euDe(G) : null })].concat(a < 16 ? [BL.mirins({ c1: e.c1, c2: e.c2, peca: e.k, eu: euDe(G) })] : []) : [BL.casal({ c1: e.c1, c2: e.c2, E: { c1: e.c1, c2: e.c2, peca: e.k } }), BL.ala({ c1: e.c1, c2: e.c2, r: 'camisa', peca: e.k, n: 3, eu: euDe(G) }), BL.passistas({ c1: e.c1, c2: e.c2 })], 'tarde');
  const cab = `${topo}<div class="cv-cab"><b>${esc(e.n)}</b><small>${esc(fnome(G, c))} · ${nn(c) ? pl(nn(c), 'Carnaval', 'Carnavais') : 'primeiro Carnaval'}${c.ti ? ` · ${pl(c.ti, 'título', 'títulos')}` : ''} · ${c.lg.a.includes(c.e) ? 'grupo de cima' : 'grupo de acesso'}</small></div>`;
  const items = [];
  if (w === 'marte') return { title: 'A sua escola', top: cab, items: [{ icon: '📡', t: 'Ver o desfile pelo sinal da Terra', s: 'Chega com vinte minutos de atraso, igual à escola', fn: () => UI().act(() => (B.limit('cv_tv', 1) ? (B.stat('hap', 6), { t: val(fp('lg_marte', T.MARTE), G), c: 'good', icon: '📡' }) : { t: 'O sinal só traz um Carnaval por ano. Já é bastante coisa para uma antena.', toast: true, nolog: true })) }, { icon: '🎞️', t: 'Lembrar dos seus Carnavais', go: true, fn: () => UI().push(vHist) }] };
  if (w === 'preso') return { title: 'A sua escola', top: cab, items: [{ icon: '📺', t: 'Ver o desfile no pátio', s: 'Uma TV, cem pessoas e um bombril', fn: () => UI().act(() => (B.limit('cv_tv', 1) ? (B.stat('hap', 6), { t: val(fp('lg_preso', T.PRESO), G), c: 'good', icon: '📺' }) : { t: 'O desfile é uma vez por ano. O pátio ainda canta.', toast: true, nolog: true })) }, { icon: '🎞️', t: 'Lembrar dos seus Carnavais', go: true, fn: () => UI().push(vHist) }] };
  if (w === 'longe') {
    const y = novoAno(G, c), v = P(6500); if (!y.vg && y.f === 0) { items.push({ icon: '📺', t: 'Ver o desfile de madrugada', s: `Direto de ${G.city}, com a internet que tiver`, fn: () => UI().act(() => (B.limit('cv_tv', 1) ? (B.stat('hap', 5), { t: val(fp('lg_longe', T.LONGE), G), icon: '📺' }) : { t: 'Só tem um desfile por ano. Você já reviu três vezes.', toast: true, nolog: true })) }, { icon: '✈️', t: 'Pegar um avião e desfilar', s: `${R$(v)} de passagem, uma semana de folga e nenhuma desculpa`, hot: G.money >= v, dis: G.money < v, fn: () => UI().act(() => { if (!B.pay(v)) return { t: 'Não dá para pagar a passagem este ano.', toast: true, nolog: true }; y.vg = 1; moral(c, 6); return { t: `Você atravessou a fronteira com a fantasia na bagagem de mão. Na chegada, a quadra estava no saguão, tocando baixo, "para não incomodar".`, c: 'good', icon: '✈️' }; }) }); }
    if (y.vg || y.f > 0) items.push(itemAno(G, c));
    items.push({ icon: '🎞️', t: 'Seus Carnavais', s: 'Rever os desfiles', go: true, fn: () => UI().push(vHist) }, { icon: '🚩', t: 'Trocar de escola ou se afastar', s: 'Acontece', go: true, fn: () => UI().push(vSair) });
    return { title: 'Escola de samba', top: cab, items };
  }
  items.push(itemAno(G, c), { h: 'Na quadra' },
    { icon: '💬', t: 'Prosear com a gente da quadra', s: 'O compositor, a costureira e quem manda na bateria', go: true, fn: () => UI().push(vGente) },
    { icon: '🍲', t: 'Feijoada de sábado', s: a < 16 ? 'Os adultos conversam, você come o torresmo' : `${R$(P(45))} o prato, com direito a roda de samba`, dis: !!(B.used && B.used('cv_fj')), fn: () => UI().act(() => { if (!B.limit('cv_fj', 1)) return { t: 'A panela deste mês já foi. Sobrou o cheiro.', toast: true, nolog: true }; if (a >= 16) B.money(-Math.min(P(45), Math.max(0, G.money))); B.stat('hap', 4); moral(c, 4); return { t: fp('feij', T.FEIJOADA), icon: '🍲', title: 'Feijoada da quadra', nolog: true, keep: true }; }) },
    { icon: '🤝', t: 'Mutirão da comunidade', s: 'A escola que funciona de janeiro a janeiro', dis: !!(B.used && B.used('cv_mt')), fn: () => UI().act(() => { if (!B.limit('cv_mt', 1)) return { t: 'O próximo mutirão é no ano que vem. Já tem lista.', toast: true, nolog: true }; B.stat('karma', 3); B.stat('hap', 3); moral(c, 6); return { t: fp('muti', T.MUTIRAO), icon: '🤝', title: 'Mutirão', nolog: true, keep: true }; }) },
    { h: 'Sua escola' },
    { icon: (F[c.f] || F.ala).i, t: `Sua função: ${fnome(G, c)}`, s: 'Ver o que mais você pode fazer aqui', go: true, fn: () => UI().push(vFuncao) },
    { icon: '🎞️', t: 'Seus Carnavais', s: nn(c) ? 'Rever qualquer desfile' : 'Ainda em branco', go: true, fn: () => UI().push(vHist) },
    { icon: '🏆', t: 'As escolas da cidade', s: 'Quem está em cima, quem caiu, quem tem mais taça', go: true, fn: () => UI().push(vTabela) });
  if (c.me && c.me.b && c.me.st !== 'conv') items.push({ icon: '🎭', t: 'O desfile da sua vida', s: curto(c.me.t, 60), go: true, fn: () => { prog = 0; UI().push(CV.vHomenagem(c.me, ESC[c.me.e] || e)); } });
  if (c.fam && c.fam.me && c.fam.me.b) items.push({ icon: '🎭', t: `O desfile de ${c.fam.n}`, s: 'A quadra guardou tudo', go: true, fn: () => { prog = 0; UI().push(CV.vHomenagem(c.fam.me, ESC[c.fam.me.e] || e)); } });
  items.push({ icon: '🚩', t: 'Trocar de escola ou se afastar', s: 'Acontece', go: true, fn: () => UI().push(vSair) });
  return { title: 'Escola de samba', top: cab, items, bottom: `<p class="note">${esc(e.m)}</p>` };
};
CV.view = vQuadra;
const itemAno = (G, c) => { const y = novoAno(G, c), s = ['Escolher o enredo', 'O barracão está com um problema', 'Mais um problema no barracão', 'A escola está na concentração', 'Os envelopes estão fechados', y.p ? `Terminou em ${y.p[0]}º lugar` : 'Já passou', '', '', '', 'Este ano, não'][y.f]; return { icon: '🎭', t: `Carnaval de ${G.year}`, s: y.en === 'voce' && y.f < 4 ? 'O enredo deste ano é você' : s, hot: y.f < 5, go: true, fn: () => UI().push(vAno) }; };
const vSair = () => { const G = B.G, c = garante(G), y = c.y && c.y.a === G.year ? c.y : null; return { title: 'Trocar ou se afastar', items: [{ h: 'Outras escolas' }].concat(y && y.f > 0 && y.f < 5 ? [{ note: 'No meio do Carnaval ninguém troca de lado. Depois da apuração a conversa é outra.' }] : [0, 1, 2, 3, 4, 5].filter(i => i !== c.e).map(i => ({ icon: A.bandeira(ESC[i], 42), t: ESC[i].n, s: ESC[i].bairro, go: true, fn: () => UI().push(vEscola(i)) }))).concat([{ h: 'Dar um tempo' }, { icon: '🚪', t: `Sair ${E1(E(c)).do} ${E(c).n}`, s: 'A porta fica encostada', fn: async () => { if (!(await UI().confirm('Sair da escola?', 'O Carnaval vai passar sem você, e você vai ouvir da janela.', 'Sair', 'Ficar', '🚪'))) return; c.on = 0; c.y = null; UI().back(); await UI().act(() => ({ t: `Você devolveu a fantasia ${E1(E(c)).ao} ${E(c).n}. Disseram que o seu nome fica na lista, a lápis, para não assustar.`, c: '', icon: '🚪', keep: true })); } }]) }; };

// ---------- o enredo é você ----------
CV.vHomenagem = (m, e) => { let fase = 0, rot = null; return () => {
  if (!m || !m.b) return null; const vivo = m.st !== 'post', c0 = st(B.G), meu = vivo && !!c0 && c0.me === m;
  const v = { e, titulo: m.t, r: m.r, ceu: vivo ? 'noite' : 'manha', sid: 'voce' + m.n, para: 1, abre: `${maiu(E1(e).o)} ${e.n} canta ${m.n}`, fimT: vivo ? 'Uma vida inteira em oitenta minutos' : 'A avenida ficou de pé até a última luz', fimS: m.p === 1 ? `${e.n} foi ${e.o === 'o' ? 'campeão' : 'campeã'}. ${meu ? 'A taça dormiu na sua casa.' : vivo ? `A taça dormiu na casa de ${m.n}.` : `A taça foi entregue na casa de ${m.n}.`}` : `${m.p ? `${m.p}º lugar. ` : ''}Ninguém na quadra soube dizer a nota.` };
  if (fase === 0) {
    rot = rot || CV.montaVida(m, e, null, vivo); const H = cenaHtml(rot, v);
    return { title: meu ? 'O enredo é você' : `O enredo é ${m.n}`, top: H.h, items: [{ icon: '📜', t: 'Ver o roteiro do desfile', s: 'Uma página para guardar', cls: 'cv-ir', fn: () => { fase = 1; UI().refresh(); } }], mount: el => cenaMonta(el, rot, H.f, v, () => { const b = el.querySelector('.cv-ir'); if (b) b.classList.add('hot'); }) };
  }
  return { title: 'Roteiro do desfile', top: CV.roteiroHtml(m, e), items: [{ icon: '🎞️', t: 'Ver passar de novo', fn: () => { fase = 0; prog = 0; UI().refresh(); } }], mount: el => { el.scrollTop = 0; } };
}; };
CV.roteiroHtml = (m, e) => `<div class="cv-rot" style="--c1:${e.c1};--c2:${e.c2}"><header>${A.bandeira(e, 84)}<div><small>${esc(e.n)} · Carnaval de ${m.a}</small><b>${esc(m.t)}</b></div></header><p class="cv-rot-r">${m.r.map(esc).join('<br>')}</p><ol>${m.b.map(x => `<li><span>${A.icone(x[0] === 'casal' ? 'coracao' : x[0] === 'baianas' ? 'flor' : x[0] === 'bateria' ? 'pandeiro' : x[1] || 'estrela', 38)}</span><div><b>${esc(x[2])}</b><small>${esc(x[3])}</small></div></li>`).join('')}</ol>${m.p ? `<footer>${m.p === 1 ? `🏆 ${e.o === 'o' ? 'Campeão' : 'Campeã'} do Carnaval` : `${m.p}º lugar`}</footer>` : ''}</div>`;

B.DEATH.push({ id: 'cv', order: 14, html: G => {
  const c = st(G); if (!c || !c.me || !c.me.b) return ''; const e = ESC[c.me.e] || E(c), post = c.me.st === 'post';
  return `<div class="cv-morte" style="--c1:${e.c1};--c2:${e.c2}">${A.bandeira(e, 92)}<div><b>${post ? 'No Carnaval seguinte' : 'O enredo foi você'}</b><p>${post ? `${esc(maiu(E1(e).o))} ${esc(e.n)} entrou na avenida cantando a sua vida.` : `Em ${c.me.a}, ${esc(E1(e).o)} ${esc(e.n)} desfilou a sua vida, e você viu.`}</p><button type="button" class="btn primary" data-cvm>🎭 Assistir ao desfile</button></div></div>`;
}, mount: (el, G) => { const b = el && el.querySelector && el.querySelector('[data-cvm]'); if (b) b.onclick = () => { const c = st(G), e = ESC[c.me.e] || E(c); prog = 0; sfx('tap'); UI().open(CV.vHomenagem(c.me, e)); }; } });

// ======================================================================
// MENU, EVENTOS, CONQUISTAS
// ======================================================================
B.addMenu('acts', { id: 'cv_menu', order: 44, min: 6, prison: true, space: true, grupo: 'gente',
  cond: G => { const c = st(G); if (G.royal && !(c && c.on)) return false; if (G.prison || onde(G) === 'marte') return !!(c && c.on); return G.country === 'BR' || !!(c && c.on); },
  item: G => { const c = mem(G), it = { icon: '🎭', t: 'Escola de samba', go: true, busca: 'carnaval samba desfile avenida bateria enredo quadra apuração fantasia passista', fn: () => UI().push(vQuadra) };
    if (!c) { const f = st(G) && st(G).fam; it.s = f ? `Na quadra ${E1(E(st(G))).do} ${E(st(G)).s} ainda falam de ${f.n}` : G.flags.cv_conv ? 'Gostaram de você na avenida. A quadra está aberta' : 'Escolha uma, desfile e sofra na apuração'; it.hot = !!G.flags.cv_conv; return it; }
    const y = c.y && c.y.a === G.year ? c.y : null, w = onde(G); it.s = w === 'preso' ? `${E(c).n} passa na TV do pátio` : w === 'marte' ? `${E(c).n} chega aqui por antena` : c.me && c.me.st === 'conv' ? 'O enredo deste ano é você' : `${E(c).n} · ${y && y.f === 5 ? `${y.p[0]}º lugar este ano` : y && y.f === 9 ? 'este ano, não' : 'o Carnaval está chegando'}`; it.hot = !!(c.me && c.me.st === 'conv'); return it; } });

// os eventos antigos de Carnaval convivem com quem já tem escola
{
  const ev = id => (B.EVENTS || []).find(x => x && x.id === id), so = (id, f) => { const e = ev(id); if (!e || e._cv) return; const c0 = e.cond; e._cv = 1; e.cond = function (G, ...a) { return f(G) && (!c0 || c0.call(this, G, ...a)); }; };
  for (const id of ['hol_carn_escola', 'hol_carn_apuracao', 'hol_carn_baile', 'hol_carn_retiro']) so(id, G => !mem(G));
  const e = ev('hol_carn_escola'); if (e && Array.isArray(e.choices)) e.choices.slice(0, 3).forEach(ch => { const f0 = ch.fx; if (f0 && !f0._cv) { ch.fx = function (G, ...a) { try { B.G.flags.cv_conv = B.G.year; } catch (x) { } return f0.call(this, G, ...a); }; ch.fx._cv = 1; } });
}
const EV = d => B.ev(Object.assign({ min: 16, max: 95, cd: 6 }, d, { cond: G => { const c = mem(G); return !!c && !onde(G) && (!d.cond || !!d.cond(G, c)); } }));
const ok = t => ({ t, c: 'good' });
EV({ id: 'cv_madrinha', p: 0.05, once: true, icon: '👑', dx: 'O posto de madrinha da bateria', title: 'O posto está à venda?', cond: (G, c) => nn(c) >= 3 && pess(G, 'madr').vivo && c.f !== 'presidente',
  text: G => { const p = pess(G, 'madr'), q = pess(G, 'pres'); return `Uma influenciadora ofereceu um dinheiro alto para ser madrinha da bateria no lugar de ${p.n}, que nasceu na rua da quadra. ${q.n} pediu uma semana para pensar. A bateria pediu um minuto.`; },
  choices: [
    { t: 'Ficar do lado da casa', fx: G => { const c = mem(G), p = pess(G, 'madr'); moral(c, 8); p.x[4]++; B.stat('karma', 2); return ok(`Não teve discurso. No ensaio seguinte a bateria só tocou quando ${p.n} entrou. O assunto acabou ali.`); } },
    { t: 'Propor que a moça comece pelo começo', fx: G => { const c = mem(G); moral(c, 3); return `Ofereceram a ela uma vaga na última fila da ala 6, com ensaio às terças. Ela foi. No terceiro ensaio já tinha apelido, e no quinto pediu para não ser filmada.`; } },
    { t: 'Dinheiro é dinheiro', fx: G => { const c = mem(G); moral(c, -10); c.lg.f[c.e] = cl(num(c.lg.f[c.e]) + 5, 22, 82); return { t: 'O dinheiro pagou dois carros. No desfile, a bateria tocou certo e sem olhar para a frente.', c: 'bad' }; } }] });
EV({ id: 'cv_predio', p: 0.04, once: true, icon: '🏗️', dx: 'O terreno da quadra de samba', title: 'Querem o terreno da quadra', cond: (G, c) => nn(c) >= 4,
  text: G => `Uma construtora quer comprar o terreno da quadra ${E1(E(mem(G))).do} ${E(mem(G)).n} e subir uma torre chamada "Residencial Samba". O folheto tem um pandeiro na capa e nenhuma pessoa do bairro.`,
  choices: [
    { t: 'Chamar o bairro para a rua', fx: G => { const c = mem(G); moral(c, 10); B.stat('karma', 3); return ok('Foram dois mil na frente do portão, com bateria e certidão de nascimento na mão. A construtora achou um terreno mais calmo.'); } },
    { t: 'Provar que a quadra é patrimônio', fx: G => { const c = mem(G); moral(c, 6); B.skill('escrita', 2); return ok(`Você passou quatro meses em cartório juntando foto, ata e recibo de feijoada. Tombaram a quadra, e ${pess(G, 'pres').n} levou um susto com a palavra "tombaram".`); } },
    { t: 'Negociar uma quadra nova', fx: G => { const c = mem(G); moral(c, -4); c.lg.f[c.e] = cl(num(c.lg.f[c.e]) + 4, 22, 82); return 'A quadra nova tem banheiro, rampa e ar-condicionado. Levou dois anos para ter eco.'; } }] });
EV({ id: 'cv_caderno', p: 0.9, once: true, max: 120, icon: '📓', dx: 'O caderno de sambas', title: 'O caderno', cond: (G, c) => c.cd === 1,
  text: G => { const p = pess(G, 'comp'); return `A família de ${p.n} deixou um embrulho para você: o caderno de capa dura, com os trezentos sambas. Na última página, em branco, está o seu nome.`; },
  choices: [
    { t: 'Terminar a última página', fx: G => { const c = mem(G), p = pess(G, 'comp'); c.cd = 2; moral(c, 10); B.skill('escrita', 4); B.memory(`Terminou o último samba do caderno de ${p.n}`, '📓'); return ok(`Você levou três meses para escrever oito versos. A quadra cantou uma vez só, sem microfone, e pela primeira vez ninguém bateu palma no fim. Ficaram ouvindo.`); } },
    { t: 'Levar para as crianças da escola', fx: G => { const c = mem(G); c.cd = 2; moral(c, 8); B.stat('karma', 4); B.memory(`Ensinou às crianças os sambas de ${pess(G, 'comp').n}`, '📓'); return ok('Você virou uma página por domingo com a ala mirim. As crianças descobriram quais são os dois bons. Eram outros.'); } },
    { t: 'Guardar em casa', fx: G => { const c = mem(G); c.cd = 2; return 'Você guardou na gaveta das coisas que não se empresta. De vez em quando abre, cantarola um e fecha.'; } }] });
EV({ id: 'cv_filho', p: 0.12, once: true, max: 80, icon: '🧒', dx: (G, x) => `${B.first(x.p)} no samba`, title: 'Mais um na fila', cond: () => (B.npcs(['filho', 'neto']) || []).some(p => p.age >= 5 && p.age <= 12),
  setup: () => { const L = (B.npcs(['filho', 'neto']) || []).filter(p => p.age >= 5 && p.age <= 12); return L.length ? { p: B.pick(L) } : null; },
  text: (G, x) => `${B.first(x.p)}, ${x.p.age} anos, foi com você ao ensaio "só para ver". Voltou com um tamborim emprestado, um pirulito e a decisão tomada.`,
  choices: [
    { t: 'Inscrever na ala mirim', fx: (G, x) => { B.bond(x.p, 10); B.stat('hap', 5); moral(mem(G), 3); return ok(`${B.first(x.p)} desfilou na ala mirim, dormiu na dispersão e acordou perguntando quando era o próximo.`); } },
    { t: 'Ensinar em casa primeiro', fx: (G, x) => { B.bond(x.p, 7); B.skill('bateria', 1); return `${B.gpar(x.p, 'Vocês dois', 'Vocês duas')} batucaram na mesa por um mês. A mesa pediu demissão, e o vizinho aprendeu o samba.`; } },
    { t: 'Deixar para quando crescer', fx: (G, x) => { B.bond(x.p, -4); return `${B.first(x.p)} concordou, sério demais para a idade, e desde então batuca nas portas quando passa.`.replace('sério', B.gp(x.p, 'sério', 'séria')); } }] });
EV({ id: 'cv_rival', p: 0.04, once: false, cd: 9, icon: '🤫', dx: 'O convite da escola rival', title: 'Um convite no bolso', cond: (G, c) => nn(c) >= 5 && ['bateria', 'casal', 'puxador', 'carnavalesco', 'passista'].includes(c.f),
  setup: G => { const c = mem(G), L = c.lg.a.filter(i => i < 6 && i !== c.e); return L.length ? { i: B.pick(L) } : null; },
  text: (G, x) => `Alguém ${E1(ESC[x.i]).do} ${ESC[x.i].n} encostou em você no ponto de ônibus e falou baixo: "Lá você teria camarim". Deixou um cartão com cheiro de purpurina.`,
  choices: [
    { t: 'Rasgar o cartão na frente da quadra', fx: G => { const c = mem(G); moral(c, 7); return ok('Você rasgou em quatro. Alguém recolheu os pedaços e fez confete.'); } },
    { t: 'Usar o convite para pedir um camarim', fx: G => { const c = mem(G); moral(c, -1); B.stat('hap', 3); return `Você ganhou um camarim. É o depósito de vassouras, com um espelho e uma estrela na porta, recortada à mão.`; } },
    { t: 'Guardar, só por curiosidade', fx: () => 'Você guardou na carteira. Toda vez que abre para pagar alguma coisa, cai purpurina.' }] });

const AC = B.sys.ach;
if (AC && Array.isArray(AC.ALL) && !AC.ALL.some(x => x.id === 'cv_estreia')) AC.ALL.push(
  { id: 'cv_estreia', icon: '🎭', n: 'Sapato gasto', d: 'Desfile por uma escola de samba.', chk: G => !!(st(G) && nn(st(G)) >= 1) },
  { id: 'cv_campea', icon: '🏆', n: 'Dez, nota dez', d: 'Seja campeão(ã) do Carnaval com a sua escola.', chk: G => !!(st(G) && st(G).ti >= 1) },
  { id: 'cv_volta', icon: '⬆️', n: 'Do acesso à taça', d: 'Caia com a escola, volte com ela e seja campeão(ã).', chk: G => !!(st(G) && st(G).vt) },
  { id: 'cv_voce', icon: '🌟', n: 'O enredo é você', d: 'Vire enredo de escola de samba.', chk: G => !!(st(G) && st(G).me && st(G).me.b && st(G).me.st !== 'post') },
  { id: 'cv_trinta', icon: '🎩', n: 'Passa devagar, porque pode', d: 'Complete 30 Carnavais na escola.', chk: G => !!(st(G) && nn(st(G)) >= 30) });
if (AC && typeof AC.titles === 'function' && !AC.titles._cv) {
  const t0 = AC.titles, w = function (G, ...a) { const T0 = t0.call(this, G, ...a); try { const c = st(G); if (c && Array.isArray(T0)) { let x = null; if (c.me && c.me.b && c.me.st !== 'post') x = { score: 77, icon: '🎭', n: 'Enredo de escola de samba' }; else if (c.f === 'presidente' && nn(c) >= 14) x = { score: 57, icon: '📋', n: 'Presidente de escola de samba' }; else if (nn(c) >= 20) x = { score: 46, icon: '🥁', n: 'Raiz da quadra' }; if (x) { const L = T0.filter(z => z.n !== 'Vida simples').concat(x); L.sort((p, q) => q.score - p.score); return L; } } } catch (e) { } return T0; };
  Object.keys(t0).forEach(k => { w[k] = t0[k]; }); w._cv = 1; AC.titles = w;
}

if (B.css) B.css(`
.cv-palco,.cv-ap{margin:-2px -4px 8px}
.cv-cena{border-radius:18px}
.cv-hero{margin:-2px -4px 4px;border-radius:18px}
.cv-rolo{overflow-x:auto!important;touch-action:pan-x pan-y!important}
.cv-rolo .cv-fundo{position:sticky;left:0;width:100%;height:100%}
.cv-rolo .cv-faixa{position:absolute!important}
.cv-barra{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(0,0,0,.35)}
.cv-barra i{display:block;height:100%;background:#ffc83d;transform:scaleX(0);transform-origin:0 50%}
.cv-nota{position:absolute;bottom:70px;font-size:30px;pointer-events:none;animation:cvN 1.25s ease-out forwards}
@keyframes cvN{to{transform:translate3d(0,-170px,0) scale(1.35);opacity:0}}
.cv-leg{min-height:74px;margin:8px 0 0;padding:10px 14px;border-radius:16px;background:#1e1b2e;color:#fff;transition:background .25s}
.cv-leg b{display:block;font:600 18px/1.2 var(--f-t);color:#ffc83d}
.cv-leg span{display:block;margin-top:3px;font-size:14.5px;font-weight:700;line-height:1.3}
.cv-leg.dest{background:#7a1f4d}
.cv-ref{display:grid;gap:1px;margin:8px 0 0;padding:8px 14px;border-radius:16px;background:var(--bg2);text-align:center}
.cv-ref span{font:600 15px/1.35 var(--f-t);color:var(--tx2);transition:color .2s}
.cv-ref span.on{color:var(--tx)}
.cv-ctl{display:flex;gap:8px;margin:8px 0 4px;flex-wrap:wrap}
.cv-ctl .btn{flex:1;min-height:44px;white-space:nowrap}
.cv-capa{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:10px 14px;border-radius:18px;background:var(--c1);color:#fff;position:relative;overflow:hidden}
.cv-capa::after{content:'';position:absolute;inset:auto 0 0;height:6px;background:var(--c2)}
.cv-capa span{flex:none;width:78px;height:78px;border-radius:50%;background:#fff;display:grid;place-items:center}
.cv-capa span svg{width:58px;height:58px}
.cv-capa b{display:block;font:600 19px/1.15 var(--f-t);text-shadow:0 1px 2px rgba(0,0,0,.35)}
.cv-capa small{display:block;margin-top:4px;font-size:14px;font-weight:700;line-height:1.3;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.cv-en{align-items:flex-start!important}
.cv-en .ri{width:58px!important;height:58px!important;background:#3b3166!important}
.cv-en .rt b{font:600 16px/1.2 var(--f-t)!important}
.cv-en .rt small{white-space:pre-line;margin-top:4px}
.cv-esc .ri{background:none!important;overflow:visible}.row .ri:has(.cv-pav){background:none!important;overflow:visible}
.cv-passos{display:flex;gap:4px;margin:0 0 10px}
.cv-passos i{flex:1;padding:6px 2px;border-radius:99px;background:var(--bg2);color:var(--tx2);font:600 12px var(--f-t);text-align:center}
.cv-passos i.on{background:#7a1f4d;color:#fff}
.cv-passos i.ok{background:#ffc83d;color:#1e1b2e}
.cv-pep{display:flex;gap:12px;align-items:flex-start;margin:0 0 10px;padding:14px;border-radius:18px;background:var(--bg2)}
.cv-pep>span{flex:none;width:50px;font-size:44px;line-height:1;text-align:center}
.cv-pep>div{min-width:0}
.cv-pep b{font:600 20px/1.15 var(--f-t)}
.cv-pep p{margin:5px 0 0;font-size:15.5px;font-weight:600;line-height:1.4}
.cv-cartaz{position:relative;margin:0 0 12px;padding:16px 16px 20px;border-radius:20px;text-align:center;color:#fff;background:radial-gradient(circle at 50% 22%,rgba(255,255,255,.22),transparent 58%),linear-gradient(#2b2150,#1b1536);border:3px solid var(--c1);box-shadow:inset 0 0 0 3px var(--c2);white-space:normal}
.cv-cartaz small{display:block;font-size:12.5px;font-weight:800;opacity:.85}
.cv-cartaz b{display:block;margin:6px 0 8px;font:600 18px/1.22 var(--f-t);color:#ffc83d}
.cv-cartaz p{margin:0;font:600 15px/1.4 var(--f-t);color:#fff}
.cv-ap{padding:14px 12px 10px;border-radius:20px;background:#1b1536;color:#fff;transition:background .6s}
.cv-ap.cv-fim{background:#12091f}
.cv-ap.cv-ganhou{background:linear-gradient(#8a5a00,#3a1f55 60%)}
.cv-ap-h{text-align:center}
.cv-ap-h small{font-size:12.5px;font-weight:800;opacity:.8}
.cv-ap-h b{display:block;margin:3px 0 8px;font:600 21px/1.15 var(--f-t);color:#ffc83d;min-height:40px;display:grid;place-items:center}
.cv-ganhou .cv-ap-h b{font-size:34px}
.cv-pts{display:flex;justify-content:center;gap:6px}
.cv-pts i{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.2)}
.cv-pts i.on{background:#fff}.cv-pts i.ok{background:#ffc83d}.cv-pts i.pe{background:#ff7b6e}
.cv-envs{display:flex;justify-content:center;gap:12px;margin:14px 0 10px}
.cv-env{width:88px;height:72px;border-radius:14px;background:#352a63;color:#fff;display:grid;place-items:center;font:700 32px var(--f-t);border:2px solid rgba(255,255,255,.18);transition:background .2s,transform .2s}
.cv-env span{line-height:1}
.cv-env.ab{background:#4a3a85}
.cv-env.dez{background:#ffc83d;color:#1e1b2e;border-color:#fff}
.cv-env.nao{background:#fff;color:#c9302a}
.cv-env.toca{background:#e8325a;border-color:#fff;animation:cvT .5s ease-in-out infinite alternate}
@keyframes cvT{to{transform:scale(1.09) rotate(-2deg)}}
.cv-fala{min-height:44px;margin:0 0 8px;text-align:center;font-size:15px;font-weight:700;line-height:1.35}
.cv-fala b{font:600 17px/1.3 var(--f-t);color:#ffe58f}
.cv-tab{position:relative;margin:0 0 6px}
.cv-ln{position:absolute;left:0;right:0;top:0;height:34px;display:flex;align-items:center;gap:8px;padding:0 10px;border-radius:10px;background:#2d2456;color:#fff;transition:transform .45s cubic-bezier(.3,1.2,.5,1);font-weight:700;font-size:14.5px}
.cv-ln i{width:24px;font:600 14px var(--f-t);opacity:.85}
.cv-ln em{width:20px;height:14px;border-radius:3px;flex:none}
.cv-ln b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cv-ln span{font:600 15px var(--f-t);font-variant-numeric:tabular-nums}
.cv-ln.eu{background:#ffc83d;color:#1e1b2e}
.cv-ap .btn{background:#352a63;color:#fff;border-color:transparent}
.cv-ap .btn.primary{background:#ffc83d;color:#1e1b2e}
.cv-ap .btn[disabled]{opacity:.45}
.cv-res{display:grid;justify-items:center;gap:4px;margin:0 0 12px;padding:16px;border-radius:20px;background:var(--bg2);text-align:center}
.cv-res b{font:600 28px/1.1 var(--f-t)}
.cv-res small{font-size:14px;font-weight:700;color:var(--tx2)}
.cv-res.camp,.cv-res.subiu{background:#ffc83d;color:#1e1b2e}.cv-res.camp small,.cv-res.subiu small{color:#4a3a10}
.cv-pavg{display:grid;place-items:center;margin:2px 0 8px}
.cv-cab{padding:6px 8px 10px}
.cv-cab b{display:block;font:600 22px/1.15 var(--f-t)}
.cv-cab small{display:block;margin-top:2px;font-size:14px;font-weight:700;color:var(--tx2)}
.cv-rot{margin:0 0 12px;border-radius:20px;overflow:hidden;background:#fffaf0;color:#2b2230;border:3px solid var(--c1);box-shadow:inset 0 0 0 3px var(--c2)}
.cv-rot header{display:flex;gap:12px;align-items:center;padding:16px 16px 10px}
.cv-rot header svg{flex:none}
.cv-rot header small{font-size:12.5px;font-weight:800;color:#6b6078}
.cv-rot header b{display:block;font:600 17px/1.2 var(--f-t)}
.cv-rot-r{margin:0 16px 6px;padding:10px;border-radius:12px;background:#ffc83d;color:#1e1b2e;font:600 15px/1.35 var(--f-t);text-align:center}
.cv-rot ol{list-style:none;margin:0;padding:4px 16px 10px}
.cv-rot li{display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid #eadfca}
.cv-rot li:last-child{border:0}
.cv-rot li span{flex:none;width:44px;height:44px;border-radius:50%;background:#efe3c8;display:grid;place-items:center}
.cv-rot li b{display:block;font:600 15px/1.2 var(--f-t)}
.cv-rot li small{display:block;font-size:13.5px;font-weight:600;line-height:1.3;color:#574c63}
.cv-rot footer{padding:10px;text-align:center;background:var(--c1);color:#fff;font:600 17px var(--f-t);text-shadow:0 1px 2px rgba(0,0,0,.4)}
.cv-morte{width:100%;max-width:420px;box-sizing:border-box;display:flex;gap:14px;align-items:center;margin:4px 0 14px;padding:14px;border-radius:18px;text-align:left;background:rgba(255,255,255,.07);border:2px solid var(--c1)}
.cv-morte svg{flex:none}
.cv-morte b{font:600 18px/1.2 var(--f-t);color:#ffc83d}
.cv-morte p{margin:3px 0 10px;font-size:14px;font-weight:600;line-height:1.35}
@media(prefers-reduced-motion:reduce){.cv-ln,.cv-env{transition:none}.cv-env.toca,.cv-nota{animation:none}}
`);
CV._t = { notas, disputa, sozinho, novoAno, garante, vEscolas, vFuncao, vHist, vTabela, vGente, juri, entra, set tela(v) { tela = v; }, get tela() { return tela; } };
})();
