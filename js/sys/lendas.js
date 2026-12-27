/* BoboLife — Lendas: 60 momentos raros que viram figurinhas e atravessam vidas (pacote ln_)
   Ordem: lendasArte.js, lendas.js, lendasContos.js. Estado da vida em G.ln; o álbum mora em B.meta.ln e vale para todas as vidas. */
'use strict';
(function () {
const B = window.B;
const LN = (B.sys = B.sys || {}).lendas = {};
const UI = () => B.ui;
const esc = s => B.esc(s);
const ART = () => B.sys.lendasArte;

// ======================================================================
// ESTADO
// ======================================================================
// B.meta.ln: uma chave "_id" por figurinha (assim a cópia na nuvem junta álbuns de dois aparelhos), mais v (vidas já vividas com o álbum), mo (moldura), bau, rec, nv
const M = () => { const m = B.meta; if (!m.ln || typeof m.ln !== 'object') m.ln = { v: 0 }; return m.ln; };
// G.ln: y = ano da última lenda, f = achadas nesta vida, a = último ano com alguma ação de menu, c0 = cidade de partida, vi = destinos (bits), w = casamentos por pessoa
const S = G => {
  if (!G) return null;
  if (!G.ln || typeof G.ln !== 'object') G.ln = { f: [], a: G.year, c0: G.city, vi: 0 };
  const s = G.ln; if (!Array.isArray(s.f)) s.f = []; if (s.a == null) s.a = G.year; if (!s.c0) s.c0 = G.city;
  return s;
};
LN.S = S; LN.M = M;
const RAR = LN.RAR = [
  { n: 'Comum de lenda', p: 'comuns', k: 'r0', w: 62, hap: 5 }, { n: 'Raro', p: 'raros', k: 'r1', w: 27, hap: 7 },
  { n: 'Épico', p: 'épicos', k: 'r2', w: 9, hap: 9 }, { n: 'Lendário', p: 'lendários', k: 'r3', w: 1.2, hap: 12 }
];
const DEF = LN.DEF = {}, LISTA = LN.LISTA = [], PAG = LN.PAG = [];
const tenho = id => M()['_' + id] || null;
const total = () => LISTA.reduce((n, d) => n + (tenho(d.id) ? 1 : 0), 0);
LN.tenho = tenho; LN.total = total;
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ======================================================================
// FERRAMENTAS PARA OS CONTOS
// ======================================================================
const norm = LN.norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const vivos = (G, rels) => G.npcs.filter(p => p && p.alive && rels.includes(p.rel));
// alguém querido e por perto: par, pais, filhos, irmãos, amigos
const perto = LN.perto = G => {
  const p = B.partner(); if (p) return p;
  for (const r of [['mae', 'pai'], ['filho'], ['melhoramigo', 'amigo'], ['irmao', 'avo', 'neto']]) { const L = vivos(G, r).filter(x => !x.away && x.age >= 4 && (x.bond ?? 50) >= 35); if (L.length) return L.slice().sort((a, b) => (b.bond || 0) - (a.bond || 0))[0]; }
  return null;
};
const temCasa = G => { try { return !(B.sys.home && B.sys.home.where) || B.sys.home.where(G) !== 'sem'; } catch (e) { return true; } };
const eReal = G => { try { return !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)); } catch (e) { return false; } };
const PERTO = ['mae', 'pai', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'neto', 'melhoramigo', 'pet', 'avo'];
const luto = G => G.npcs.some(p => p && !p.alive && p.deathYear === G.year && PERTO.includes(p.rel));

// passo do meio (abre no mesmo cartão) e final (cola a figurinha)
LN.passo = (t, op) => ({ _p: 1, t, op });
LN.fim = (t, e) => ({ _f: 1, t, e: e || {} });
// quem viveu antes: nome, ano e uma frase sobre esse ano, que muitas vezes ainda nem chegou
const antes = (G, d) => {
  const r = tenho(d.id); if (!r) return null;
  const nome = r[5] || r[1], ano = r[6] || r[2], k = ano - G.year, a = B.anos(Math.abs(k));
  const frase = k > 0 ? B.pick([`Faltam ${a} para ${ano}.`, `Você conferiu o calendário duas vezes: ${G.year}.`, `Detalhe: ainda estamos em ${G.year}.`, `${ano} só chega daqui a ${a}.`, `Pelas suas contas, ${ano} ainda não aconteceu.`].map(x => k === 1 ? x.replace('Faltam', 'Falta') : x))
    : k < 0 ? B.pick([`Faz ${a}.`, `Isso tem ${a}.`, `Foi há ${a}.`]) : 'É deste ano, inclusive.';
  return { n: r[0], nome, ano, d: frase, g: r[4] };
};

// ======================================================================
// REGISTRO DE UM MOMENTO
// ======================================================================
const icone = d => `<span class="ln-ic ln-${RAR[d.r].k}">${ART() ? ART().arte(d.id) : ''}</span>`;
LN.pagina = (t, s) => { PAG.push({ t, s, ids: [] }); };
// pode acontecer agora? (a condição do evento é a de verdade: o popup também some se a vida mudar antes do toque)
const podeBase = (G, d) => !(!G || !G.me || G.dead || G.prison) && (d.marte ? B.away() : !B.away()) && !(d.br && G.country !== 'BR') && !(eReal(G) && !d.rei && !d.sec) && !(d.casa && !temCasa(G)) && G.me.age >= (d.min || 0) && G.me.age <= (d.max || 130);
const pode = LN.pode = (d, G = B.G) => { try { if (!podeBase(G, d)) return false; return d.s ? !!d.s(G) : true; } catch (e) { return false; } };
const conta = (d, c, r) => {
  if (r && typeof r.then === 'function') return r.then(x => conta(d, c, x));
  if (!r) return null;
  if (r._p) return { nolog: true, next: { ev: 'ln_' + d.id, icon: icone(d), title: d.n, text: r.t, choices: r.op.map(o => ({ t: typeof o[0] === 'function' ? o[0](B.G, c) : o[0], sub: o[2], fx: () => conta(d, c, o[1](B.G, c)) })) } };
  return fecha(d, c, r);
};
const fecha = (d, c, r) => {
  const G = B.G, s = S(G), m = M(), k = '_' + d.id, me = G.me, nome = B.name(me);
  const era = m[k];
  if (!s.f.includes(d.id)) {
    if (!era) { m[k] = [1, nome, G.year, me.age, me.g]; m.nv = (Array.isArray(m.nv) ? m.nv : []).filter(x => x !== d.id).concat([d.id]).slice(-12); }
    else { era[0]++; era[5] = nome; era[6] = G.year; }
    s.f.push(d.id); s.y = G.year;
    B.saveMeta();
    B.stat('hap', r.e.hap != null ? r.e.hap : RAR[d.r].hap);
    if (r.e.karma) B.karma(r.e.karma);
    if (r.e.hea) B.stat('hea', r.e.hea);
    if (r.e.look) B.stat('look', r.e.look);
    if (r.e.int) B.stat('int', r.e.int);
    if (r.e.p) B.bond(r.e.p, r.e.b || 8);
    if (r.e.fn) r.e.fn(G, c);
    B.memory(d.m || d.n, d.obj ? d.obj[0] : '✨');
    if (d.r >= 2 && B.confetti) { try { B.confetti(d.r === 3 ? 140 : 80); } catch (e) { } }
  }
  const x = m[k];
  const selo = d.zero ? 'A figurinha que faltava' : x[0] > 1 ? `Repetida! Agora você tem ${x[0]}x` : `Figurinha nova · nº ${d.num} · ${RAR[d.r].n.toLowerCase()}`;
  // linha marcante não ganha o assunto na frente (js/ui.js pula os marcos), então o nome vai no próprio texto
  const tx = `${d.d} ${r.t}`, tem = tx.toLowerCase().startsWith(d.n.toLowerCase());
  return { t: tem ? tx : `${d.n}${/[.!?…]$/.test(d.n) ? '' : '.'} ${tx}`, c: 'good big', icon: `<span class="ln-cola">${figura(d, { n: x[0] })}</span>`, title: d.n, html: `${esc(r.t)}<span class="ln-selo ln-${RAR[d.r].k}">${selo}</span>` };
};
LN.novo = d => {
  if (DEF[d.id]) return;
  DEF[d.id] = d;
  if (!d.zero) { LISTA.push(d); d.num = LISTA.length; d.pg = PAG.length - 1; PAG[d.pg].ids.push(d.id); } else d.num = 0;
  d.r = d.r || 0;
  B.ev({
    id: 'ln_' + d.id, p: 0, once: true, space: !!d.marte, min: d.min || 0, max: d.max || 130, cond: G => pode(d, G),
    setup: G => (d.s ? d.s(G) : {}), icon: icone(d), title: d.n,
    text: (G, c) => { const q = d.de && antes(G, d); return q ? d.de(G, c, q) : d.t(G, c); },
    choices: d.op.map(o => ({ t: (G, c) => (typeof o[0] === 'function' ? o[0](G, c) : o[0]), sub: o[2], cond: o[3], fx: (G, c) => conta(d, c, o[1](G, c)) }))
  });
};
const dispara = d => { const e = B.EVENTS.find(x => x.id === 'ln_' + d.id); if (!e || B.G.evDone[e.id] != null) return false; const ok = B.fireEvent(e); if (ok) S(B.G).y = B.G.year; return ok; };
LN.dispara = id => DEF[id] && dispara(DEF[id]);

// ======================================================================
// O ANO: quem anota os segredos e quem sorteia
// ======================================================================
const FALTAM = LN.FALTAM = 12; // figurinhas diferentes para a última porta aparecer (com 30, só lá pela 50ª vida)
const SORTE = LN.SORTE = { ano: 0.036, folga: 6, pops: 2, repetida: 0.2, segredoRep: 0.35 };
const pops = G => (B.sys.world && B.sys.world.popsYear ? B.sys.world.popsYear(G) : 0);
// ações de menu e viagens: embrulhos leves, só anotam
const embrulha = () => {
  const u = B.ui;
  if (u && u.act && !u.act._ln) { const a0 = u.act; u.act = function () { const G = B.G; if (G && !G.dead) S(G).a = G.year; return a0.apply(this, arguments); }; u.act._ln = true; }
  const X = B.sys.acts;
  if (X && X.trip && !X.trip._ln) {
    const t0 = X.trip;
    X.trip = function (n) { const G = B.G, k = G.flags.trips || 0, r = t0.apply(this, arguments); const i = LN.DESTINOS.indexOf(n); if (i >= 0 && (G.flags.trips || 0) > k) S(G).vi |= 1 << i; return r; };
    X.trip._ln = true;
  }
};
LN.DESTINOS = ['Praia no Nordeste', 'Serra Gaúcha', 'Fernando de Noronha', 'Nova York', 'Paris', 'Japão', 'Safári na África', 'Maldivas', 'Parques em Orlando', 'Buenos Aires', 'Roma'];
LN.carimbos = G => { const v = S(G).vi || 0; let n = 0; for (let i = 0; i < LN.DESTINOS.length; i++) if (v & (1 << i)) n++; return n; };
// casamentos com a mesma pessoa: conta quando muda o ano do "sim"
const casorios = G => {
  const p = B.spouse(); if (!p) return;
  const s = S(G), w = s.w = s.w || {}, k = p.married == null ? 0 : p.married, x = w[p.id];
  if (!x) w[p.id] = [1, k]; else if (x[1] !== k) { x[0]++; x[1] = k; }
};
LN.sims = (G, p) => { const w = (S(G).w || {})[p && p.id]; return w ? w[0] : 0; };

B.on('newLife', (G, legado) => {
  G.ln = null; const s = S(G), m = M(); embrulha(); cemiterio();
  const b = m.bau; if (!Array.isArray(b) || !DEF[b[0]]) return;
  delete m.bau;
  const obj = DEF[b[0]].obj[1];
  if (legado) B.log(B.pick([`No meio da herança, embrulhado em jornal, veio ${obj}. O bilhete dizia: “não vale nada, não venda”.`, `Junto com os papéis da família veio ${obj}. Ninguém no cartório quis explicar.`]));
  else { s.b = [b[0], b[1], b[2]]; if (m.rec) { s.b[3] = m.rec; delete m.rec; } B.log(B.freshPick('ln_bau_n', ['Na maternidade entregaram um baú pequeno, trancado, com o seu nome na etiqueta. No livro da recepção, o nome de quem deixou estava borrado.', 'Entre as flores e os balões do seu nascimento veio um baú trancado, sem remetente. O cartão só dizia: “é para depois”.', 'O porteiro do hospital subiu com um baú: “deixaram para o bebê”. Quem deixou? “Era a cara do bebê.”', 'No dia em que você nasceu, um motoboy entregou um baú com o seu nome completo. O nome tinha sido escolhido fazia dez minutos.', 'Seu berço veio com um baú trancado embaixo. A loja jura que não vende baú.', 'Um baú apareceu no carro que te trouxe da maternidade. A família achou que era de alguém da família. Todo mundo achou.', 'No carro, voltando da maternidade, tinha um baú trancado no lugar do estepe. O estepe estava em casa, na varanda.', 'Uma senhora de chapéu deixou um baú trancado na sua janela da maternidade. A janela era no terceiro andar.', 'Quando montaram o seu quarto, sobraram dois parafusos e um baú trancado. O manual não falava de nenhum dos três.'])); }
  B.saveMeta();
}, 80);

B.on('afterYear', G => {
  embrulha(); cemiterio();
  const s = S(G), a = G.me.age;
  casorios(G);
  // karma: anos seguidos lá no alto (95 ou mais) ou no chão (6 ou menos)
  if (G.karma >= 95) s.ka = (s.ka | 0) + 1; else if (s.ka) delete s.ka;
  if (G.karma <= 6) s.kb = (s.kb | 0) + 1; else if (s.kb) delete s.kb;
  semente(G, s, a);
  if (G.dead || G.prison || a < 6) return;
  const n = pops(G);
  if (n > 3 || (G._queue && G._queue.length > 3)) return;
  if (s.y === G.year || luto(G) || G.me.hea < 12) return;
  // a última porta: só para quem já juntou uma dúzia
  if (DEF.zero && !tenho('zero') && a >= 12 && total() >= FALTAM && B.chance(0.14) && pode(DEF.zero, G) && dispara(DEF.zero)) return;
  // segredos: acontecem quando a condição se cumpre; repetido, às vezes
  for (const d of LISTA) {
    if (!d.sec || G.evDone['ln_' + d.id] != null || (s.no && s.no.includes(d.id)) || !pode(d, G)) continue;
    if (tenho(d.id) && !B.chance(SORTE.segredoRep)) { (s.no = s.no || []).push(d.id); continue; }
    if (dispara(d)) return;
  }
  // sementes da infância que estão na hora de voltar
  for (const id of ['bola', 'estrela']) if (DEF[id] && G.evDone['ln_' + id] == null && pode(DEF[id], G) && dispara(DEF[id])) return;
  if (n > SORTE.pops || B.away()) return;
  // baú da vida anterior
  if (s.b && !s.b[4] && a >= 7 && (a >= 10 || B.chance(0.4)) && G.evDone.ln_bau == null) { const e = B.EVENTS.find(x => x.id === 'ln_bau'); if (e && B.fireEvent(e)) return; }
  // sorte
  if (s.y != null && G.year - s.y < SORTE.folga) return;
  if (!B.chance(SORTE.ano)) return;
  const d = sorteia(G); if (d) dispara(d);
}, 97);
const sorteia = LN.sorteia = G => {
  const L = LISTA.filter(d => !d.sec && !d.sem && G.evDone['ln_' + d.id] == null && pode(d, G)); if (!L.length) return null;
  // a raridade sai primeiro; se não houver nenhuma daquela que caiba agora, o ano passa em branco
  let r = B.pickW([0, 1, 2, 3], x => RAR[x].w), R = L.filter(d => d.r === r);
  // quem já colou tudo daquela raridade sobe um degrau metade das vezes (até épico): álbum adiantado repete menos
  while (r < 2 && R.length && R.every(d => tenho(d.id)) && B.chance(0.5)) R = L.filter(d => d.r === r + 1), r++;
  return R.length ? B.pickW(R, d => (tenho(d.id) ? SORTE.repetida : 1) * (d.w || 1)) : null;
};
// sementes: a bola que subiu e a lanterna na janela. Plantadas na infância, voltam décadas depois (ou não voltam, se a vida acabar antes)
const SEM = { bola: 0.0013, estrela: 0.0015 };
const semente = (G, s, a) => {
  if (a < 7 || a > 12 || G.prison) return;
  if (!s.bo && B.chance(SEM.bola)) { s.bo = [a, G.year, B.rand(25, 38)]; B.log('Você deu o chute mais forte da história da rua. A bola subiu, subiu e ninguém viu descer. O jogo acabou por falta de bola.'); }
  else if (!s.es && B.chance(SEM.estrela)) { s.es = [a, G.year, B.rand(36, 46)]; B.log('De noite, você apontou uma lanterna para uma estrela e piscou três vezes. Ela não respondeu. Você anotou o dia no caderno, por via das dúvidas.'); }
};
LN.semeia = (G, k) => { const s = S(G); if (k === 'bola') s.bo = [G.me.age, G.year, 25]; else s.es = [G.me.age, G.year, 36]; };

// ---------- o baú ----------
const ABRIU = [
  ['O baú do dia em que você nasceu nunca teve chave. Hoje abriu sozinho, com um estalo. Dentro havia', 'No fundo, um papel:', 'Cuida disso pra mim.'],
  ['Você bateu na porta do baú por educação, e ele abriu. Lá dentro, embrulhado em jornal velho, estava', 'O bilhete era curto:', 'Era meu. Agora é seu.'],
  ['De noite o baú fez “clec”. De manhã estava aberto, e no fundo havia', 'Colado na tampa por dentro:', 'Não precisa entender, só guarda.'],
  ['O gato do vizinho sentou em cima do baú, e isso, por algum motivo, era a chave. Dentro havia', 'Junto veio uma etiqueta:', 'Devolver quando der.'],
  ['Você perdeu um dente, o dente caiu na fechadura e o baú abriu. Lá dentro estava', 'Num guardanapo dobrado:', 'Você vai saber o que fazer. Eu não soube.'],
  ['O baú abriu na hora do almoço, no meio do feijão, por conta própria. Guardava', 'A letra parecia a sua, só que mais velha:', 'Com carinho.']
];
B.ev({
  id: 'ln_bau', p: 0, once: true, min: 7, max: 60, cond: G => !!(G.ln && G.ln.b && !G.ln.b[4]) && !!DEF[G.ln.b[0]],
  setup: G => { const b = G.ln.b, d = DEF[b[0]]; return { o: d.obj[1], n: b[1], y: b[2], r: b[3] || '', k: B.freshPick('ln_bau_t', [0, 1, 2, 3, 4, 5].map(String)), d: b[2] > G.year ? `Faltam ${B.anos(b[2] - G.year)} para ${b[2]}.` : '' }; },
  icon: '🧰', title: 'O baú abriu',
  text: (G, c) => `${ABRIU[c.k | 0][0]} ${c.o}. ${ABRIU[c.k | 0][1]} “${ABRIU[c.k | 0][2]} ${c.n}, ${c.y}.” ${c.d}${c.r ? ` Atrás, a mesma letra: “${c.r}${/[.!?…]$/.test(c.r) ? '”' : '”.'}` : ''}`,
  choices: [
    { t: 'Guardar embaixo da cama', fx: G => bau(G, 1, ['A lembrança do baú ficou embaixo da cama, do lado dos chinelos. De vez em quando você confere. Está sempre um pouco mais para a esquerda.', 'Você guardou o que veio no baú embaixo da cama. O monstro que morava lá mudou para o armário, por respeito.', 'Embaixo da cama, atrás dos chinelos, ficou o que veio no baú. Naquela noite você sonhou com uma casa onde nunca morou, e sabia onde ficava o banheiro.', 'Você escondeu tudo embaixo da cama. Quem faz a faxina jura que varre ali toda semana e nunca viu baú nenhum.']) },
    { t: 'Levar para mostrar na escola', fx: G => bau(G, 2, ['Você mostrou na roda o que veio no baú. A sala ficou quieta de um jeito que nunca tinha ficado, e a aula terminou cinco minutos mais cedo, por falta de barulho.', 'Na escola, a lembrança do baú passou de mão em mão. Quando voltou para você, cada um tinha uma história diferente sobre ela. Todas pareciam verdade.', 'A professora olhou o que veio no baú, olhou você e perguntou, baixinho, em que ano você nasceu. Anotou a resposta e não explicou.', 'O zelador da escola viu o que você trouxe do baú e tirou o boné. “Fazia tempo”, disse ele, e voltou a varrer.']) },
    { t: 'Perguntar à pessoa mais velha da casa', fx: G => bau(G, 3, ['Você perguntou do baú à pessoa mais velha da casa. A resposta demorou. “Ah”, foi tudo o que disse. “Então voltou.” Depois foi passar um café e nunca mais tocou no assunto.', 'A pessoa mais velha da casa leu o papel do baú duas vezes. “Eu conheci alguém assim”, disse. “Ria igualzinho a você.”', '“Isso aí é antigo”, disse a pessoa mais velha da casa, olhando o que veio no baú. Virou o papel, viu o ano e guardou os óculos sem dizer mais nada.', 'A pessoa mais velha da casa pegou o que veio no baú, cheirou, devolveu e falou: “guarda bem, que um dia você vai querer mandar de volta”.']) }
  ]
});
const bau = (G, k, L) => { const s = S(G); s.b[4] = k; B.stat('hap', 4); return { t: B.freshPick('ln_bau_' + k, L), c: 'good' }; };
// o objeto reaparece uma vez, muito tempo depois
B.on('afterYear', G => {
  const s = G.ln, b = s && s.b; if (!b || !b[4] || b[5] || G.me.age < 44 || G.prison || B.away() || !DEF[b[0]] || !B.chance(0.07)) return;
  b[5] = 1; const o = DEF[b[0]].obj[1];
  B.log([, `Na faxina de fim de ano apareceu ${o}. Continuava embaixo da cama, um pouco mais para a esquerda.`, `Alguém do tempo da escola te parou na rua só para perguntar se você ainda tem ${o}. Você tem.`, `Uma criança da família te mostrou ${o}, que achou no armário. Você ouviu a própria boca dizer: “ah, então voltou”.`][b[4]] || `Você achou ${o} no fundo de uma gaveta.`);
}, 40);

// ======================================================================
// CHAMAR O EX-CÔNJUGE PARA JANTAR (sem isso, "três vezes sim" dependia de um acaso)
// ======================================================================
const janta = p => {
  if (!B.limit('ln_ex_' + p.id, 1)) return { t: 'Um convite por ano. O orgulho dos dois precisa descansar.', icon: '🍝' };
  if (B.partner()) return { t: 'Você tem um amor em casa. Melhor não.', icon: '🍝' };
  const n = B.first(p);
  if (B.chance(B.clamp(0.22 + (p.bond || 0) / 160, 0.2, 0.75))) {
    p.rel = 'namorado'; p.together = 0; p.bond = Math.max(55, B.clamp((p.bond || 0) + 25)); B.stat('hap', 8);
    return { t: B.freshPick('ln_ex_s', [`${n} veio só para devolver uma travessa. A travessa ficou, e ${n} também. Vocês voltaram.`, `Vocês combinaram não falar do passado e falaram do passado até uma da manhã, rindo. Voltaram.`, `${n} ainda lembra que você não come azeitona. Foi o suficiente. Vocês voltaram.`, `O macarrão queimou. Vocês pediram pizza, dividiram a borda e reataram na caixa de papelão.`]), icon: '🍝', c: 'good' };
  }
  B.bond(p, B.rand(6, 12));
  return { t: B.freshPick('ln_ex_n', [`Jantar civilizado, sobremesa em silêncio. ${n} foi embora dizendo “foi bom te ver”, e parecia verdade.`, `Vocês discutiram pelo mesmo motivo de sempre, só que com guardanapo de pano. ${n} levou a marmita.`, `${n} aceitou o jantar e recusou o resto. Mas repetiu o prato.`, `A conversa ia bem até alguém citar aquele Natal. Quem sabe no ano que vem.`]), icon: '🍝' };
};
B.addMenu('person', { id: 'ln_ex', order: 12, min: 18, cond: (G, p) => !!p && p.alive && p.rel === 'excon' && p.age >= 18 && !B.partner(), item: (G, p) => ({ icon: '🍝', t: 'Chamar para jantar', s: 'Vai que o amor só estava descansando', fn: () => UI().act(() => janta(p)) }) });

// ======================================================================
// MORTE: títulos, lápide, baú para a próxima vida
// ======================================================================
const AC = B.sys.ach;
if (AC && AC.titles && !AC.titles._ln) {
  const t0 = AC.titles;
  AC.titles = G => {
    const T = t0(G), s = G && G.ln; if (!s || !Array.isArray(s.f) || !s.f.length) return T;
    let ad = 0;
    for (const id of s.f) { const d = DEF[id]; if (d && d.tit) { T.push({ score: d.zero ? 90 : d.r === 3 ? 79 : 61, icon: d.obj[0], n: typeof d.tit === 'function' ? d.tit() : d.tit }); ad++; } }
    if (s.f.length >= 3) { T.push({ score: 63, icon: '🎴', n: 'Vida que dá um álbum' }); ad++; }
    if (ad) { const i = T.findIndex(t => t.n === 'Vida simples'); if (i >= 0) T.splice(i, 1); T.sort((a, b) => b.score - a.score); }
    return T;
  };
  AC.titles._ln = true;
}
const MOLD = LN.MOLD = [
  { id: 1, n: 'Flores de papel', p: 3, e: '🌼' }, { id: 2, n: 'Azulejo de cozinha', p: 8, e: '🔷' }, { id: 3, n: 'Toldo de quermesse', p: 14, e: '🎏' },
  { id: 4, n: 'Neon de boteco', p: 20, e: '💡' }, { id: 5, n: 'Constelação', p: 28, e: '✨' }, { id: 6, n: 'Ouro de álbum completo', p: 0, e: '👑' }
];
const liberada = x => (x.p ? total() >= x.p : !!tenho('zero'));
const moldura = () => { const k = M().mo | 0, x = MOLD.find(y => y.id === k); return x && liberada(x) ? k : 0; };
LN.moldura = moldura;
B.on('death', G => {
  const s = S(G), m = M(); m.v = (m.v | 0) + 1;
  if (s.f.length) {
    const L = s.f.filter(id => DEF[id] && DEF[id].obj), best = Math.max(...L.map(id => DEF[id].r));
    const id = B.pick(L.filter(x => DEF[x].r === best)); if (id) m.bau = [id, B.name(G.me), G.year];
  }
  LN._cova = { f: s.f.slice(0, 8), mo: moldura() };
  B.saveMeta();
}, 90);
B.DEATH.push({
  id: 'ln', order: 24,
  html: G => {
    const s = G.ln; let h = '';
    if (s && s.f && s.f.length) h = `<h3 class="ln-dh">${s.f.length === 1 ? 'Um momento lendário' : `${s.f.length} momentos lendários`} nesta vida</h3><div class="ln-dfs">${s.f.slice(0, 6).map(id => DEF[id] ? figura(DEF[id], { n: 1, b: 1 }) : '').join('')}</div><p class="ln-dp">${M().bau ? ['Alguma coisa vai chegar à próxima vida dentro de um baú.', 'O baú da próxima vida ficou um pouco mais pesado.', 'Uma parte disso já está no baú da próxima vida, embrulhada em jornal.'][(s.f.length + (G.me.age || 0)) % 3] : ''}</p>`;
    return h ? `<div class="ln-dx">${h}</div>` : '';
  },
  mount: (root, G) => {
    pintaLapide();
    root.querySelectorAll('[data-lnf]').forEach(b => b.onclick = () => { B.sfx('tap'); UI().open(verFig(b.dataset.lnf)); });
  }
});
const pintaLapide = () => {
  if (typeof document === 'undefined' || !document.querySelector) return;
  const t = document.querySelector('#scr-death .tomb'); if (!t || !t.classList) return;
  const k = moldura(); t.classList.remove('ln-mol', 'ln-m1', 'ln-m2', 'ln-m3', 'ln-m4', 'ln-m5', 'ln-m6'); if (k) t.classList.add('ln-mol', 'ln-m' + k);
};
// o cemitério lembra das figurinhas e da moldura de cada um
const cemiterio = () => {
  const SC = B.screens; if (!SC) return;
  if (SC.death && !SC.death._ln) {
    const d0 = SC.death, ext = d0._ext;
    SC.death = function () {
      const r = d0.apply(this, arguments);
      try { const c = LN._cova, l = B.meta.cemetery && B.meta.cemetery[0]; if (c && l && (c.f.length || c.mo)) { if (c.f.length) l.lnf = c.f; if (c.mo) l.lnm = c.mo; B.saveMeta(); } LN._cova = null; pintaLapide(); } catch (e) { console.error('ln cova', e); }
      return r;
    };
    SC.death._ln = true; SC.death._ext = ext;
  }
  if (SC.viewGrave && !SC.viewGrave._ln) {
    const v0 = SC.viewGrave;
    SC.viewGrave = l => {
      const v = v0(l); if (!l || !v) return v;
      const f = (l.lnf || []).filter(id => DEF[id]);
      if (f.length) v.items.push({ h: 'Momentos lendários' }, { html: `<div class="ln-dfs esq">${f.map(id => figura(DEF[id], { n: 1, b: 1 })).join('')}</div>` });
      if (l.lnm && v.top) v.top = v.top.replace('class="prof"', `class="prof ln-cv ln-c${l.lnm}"`);
      const m0 = v.mount; v.mount = el => { if (m0) m0(el); el.querySelectorAll('[data-lnf]').forEach(b => b.onclick = () => { B.sfx('tap'); UI().push(verFig(b.dataset.lnf)); }); };
      return v;
    };
    SC.viewGrave._ln = true;
  }
};
LN.prepara = () => { embrulha(); cemiterio(); };

// ======================================================================
// A FIGURINHA
// ======================================================================
// op: n = quantas tem, b = vira botão, sil = falta, novo = acabou de chegar
const figura = LN.figura = (d, op = {}) => {
  const k = RAR[d.r].k, fal = op.sil, rot = `${d.num ? 'nº ' + d.num + ', ' : ''}${fal ? (d.sec ? 'segredo que falta' : 'figurinha que falta') : d.n + ', ' + RAR[d.r].n.toLowerCase()}${op.n > 1 ? ', ' + op.n + ' vezes' : ''}`;
  const dentro = `<span class="ln-num">${d.num ? String(d.num).padStart(2, '0') : '00'}</span><span class="ln-art">${ART().arte(d.id, fal ? 'sil' : 'cor')}</span><span class="ln-nome">${fal ? (d.sec ? 'Segredo' : '? ? ?') : esc(d.n)}</span>${op.n > 1 ? `<span class="ln-x">${op.n}x</span>` : ''}${op.novo ? '<span class="ln-novo">nova</span>' : ''}`;
  const cls = `ln-f ln-${k}${fal ? ' falta' : ''}${d.zero ? ' zero' : ''}`;
  return op.b ? `<button type="button" class="${cls}" data-lnf="${d.id}" aria-label="${esc(rot)}">${dentro}</button>` : `<span class="${cls}" role="img" aria-label="${esc(rot)}">${dentro}</span>`;
};

// ---------- pistas ----------
// a frase clara de cada segredo começa toda borrada; a cada vida que termina sem o segredo, mais algumas palavras aparecem
const LIMPA = 8;
const pista = d => {
  const w = d.pista.split(' '), v = M().v | 0, k = Math.min(w.length, Math.ceil(v * w.length / LIMPA));
  const ord = w.map((x, i) => [i, h32(d.id + i + x)]).sort((a, b) => a[1] - b[1]).map(x => x[0]), ve = new Set(ord.slice(0, k));
  return { html: w.map((x, i) => ve.has(i) ? esc(x) : `<span class="ln-bo" role="img" aria-label="palavra borrada">${'▒'.repeat(Math.max(2, Math.min(9, x.length)))}</span>`).join(' '), k, tot: w.length };
};
LN.pista = pista;
const historia = r => {
  const [n, nome, ano, idade, g, nome2, ano2] = r;
  return `${esc(nome)} viveu isso aos ${B.anos(idade)}, em ${ano}.${n > 1 && nome2 ? ` ${n === 2 ? 'Aconteceu de novo' : `Já são ${n} vezes. A última foi`} com ${esc(nome2)}, em ${ano2}.` : ''}`;
};
const verFig = LN.verFig = id => () => {
  const d = DEF[id], r = tenho(id), R = RAR[d.r];
  if (r && Array.isArray(M().nv) && M().nv.includes(id)) { M().nv = M().nv.filter(x => x !== id); B.saveMeta(); }
  let h = `<div class="ln-det ln-${R.k}"><div class="ln-g">${figura(d, { n: r ? r[0] : 0, sil: !r })}</div>`;
  if (r) h += `<h3>${esc(d.n)}</h3><p class="ln-rl">${d.zero ? 'A última' : `${R.n} · ${d.sec ? 'segredo' : 'sorte'}`}</p><p class="ln-hist">${esc(d.d)}</p><p>${historia(r)}</p><p class="ln-obj"><span aria-hidden="true">${d.obj[0]}</span> Ficou de lembrança: ${esc(d.obj[1])}.</p>${d.sec ? `<p class="ln-peq">O segredo era: ${esc(d.pista)}</p>` : ''}`;
  else if (d.zero) h += `<h3>?</h3><p class="ln-hist">Uma porta que só existe para quem já juntou ${FALTAM} histórias.</p><p>${total() >= FALTAM ? 'Você já juntou. Agora é viver: ela aparece quando quiser.' : `Você tem ${total()}.`}</p>`;
  else if (d.sec) {
    const p = pista(d), G = B.G;
    h += `<h3>Segredo nº ${d.num}</h3><p class="ln-rl">${R.n} · dá para descobrir e perseguir</p><p class="ln-hist">“${esc(d.enigma)}”</p><div class="ln-pis"><b>Pista</b><p>${p.html}</p><small>${p.k >= p.tot ? 'A pista está inteira. Agora é com você.' : 'Fica mais clara a cada vida que termina sem achar.'}</small></div>`;
    if (d.prog && G && !G.dead && p.k * 2 >= p.tot) { try { const g = d.prog(G); if (g) h += `<p class="ln-peq">Nesta vida: ${g[0]} de ${g[1]}.</p>`; } catch (e) { } }
  } else h += `<h3>Figurinha nº ${d.num}</h3><p class="ln-rl">${R.n} · aparece por sorte</p><p class="ln-hist">${esc(d.onde)}</p><p class="ln-peq">Não adianta procurar. Só viver.</p>`;
  return { title: r ? 'Figurinha' : 'Falta esta', items: [{ html: h + '</div>' }] };
};

// ======================================================================
// O ÁLBUM
// ======================================================================
let pg = 0, sentido = 0;
const nPag = () => PAG.length + 1;
const novas = () => (Array.isArray(M().nv) ? M().nv : []).filter(id => DEF[id]);
const barra = () => RAR.map((r, i) => { const L = LISTA.filter(d => d.r === i), n = L.filter(d => tenho(d.id)).length; return `<div class="ln-ct ln-${r.k}"><b>${n}<i>/${L.length}</i></b><span>${r.p}</span></div>`; }).join('');
const capa = () => {
  const t = total(), z = DEF.zero, objs = LISTA.filter(d => tenho(d.id));
  return `<div class="ln-capa"><p class="ln-ct0">Álbum de</p><h3>LENDAS</h3><div class="ln-c0">${z ? figura(z, { n: 1, b: 1, sil: !tenho('zero') }) : ''}</div><p class="ln-tt"><b>${t}</b> de ${LISTA.length} coladas</p><div class="ln-bar" role="img" aria-label="${t} de ${LISTA.length}"><i style="width:${Math.max(2, Math.round(t / LISTA.length * 100))}%"></i></div><div class="ln-cts">${barra()}</div></div>
  <p class="ln-exp">${t ? 'Metade aparece por sorte, metade é segredo. Toque numa que falta para ler a pista.' : 'Coisas que quase ninguém vive viram figurinha e ficam aqui para sempre, de uma vida para outra. Vire a página.'}</p>
  ${objs.length ? `<div class="ln-cx"><b>Caixa de lembranças</b><p>${objs.map(d => `<button type="button" data-lnf="${d.id}" aria-label="${esc(d.obj[1])}">${d.obj[0]}</button>`).join('')}</p></div>` : ''}
  <div class="ln-mos"><b>Moldura da lápide</b><div class="ln-mol-l"><button type="button" data-mo="0" class="${moldura() ? '' : 'on'}" aria-pressed="${!moldura()}"><span class="ln-mt"></span><small>Pedra lisa</small></button>${MOLD.map(x => { const ok = liberada(x); return `<button type="button" data-mo="${x.id}" class="${moldura() === x.id ? 'on' : ''}" ${ok ? '' : 'disabled'} aria-pressed="${moldura() === x.id}"><span class="ln-mt ${ok ? 'ln-mol ln-m' + x.id : ''}">${ok ? '' : '🔒'}</span><small>${ok ? esc(x.n) : x.p ? x.p + ' figurinhas' : 'a nº 00'}</small></button>`; }).join('')}</div></div>`;
};
const pe = p => { const n = p.ids.filter(tenho).length, f = p.ids.length - n, sg = p.ids.filter(id => !tenho(id) && DEF[id].sec).length; return n === p.ids.length ? '<p class="ln-pe ok"><b>Página completa</b></p>' : `<p class="ln-pe">${n ? `${n} de ${p.ids.length}. ` : ''}${f === 1 ? 'Falta 1' : 'Faltam ' + f}${sg ? `, ${sg === f ? (sg === 1 ? 'e é segredo' : 'todas segredo') : sg === 1 ? 'uma é segredo' : sg + ' são segredo'}` : ''}.</p>`; };
const folha = i => {
  if (i <= 0) return capa();
  const p = PAG[i - 1], nv = novas();
  return `<div class="ln-pg"><header><h3>${esc(p.t)}</h3><p>${esc(p.s)}</p></header><div class="ln-gr">${p.ids.map(id => { const d = DEF[id], r = tenho(id); return figura(d, { b: 1, sil: !r, n: r ? r[0] : 0, novo: r && nv.includes(id) }); }).join('')}</div>${pe(p)}</div>`;
};
const nav = () => `<div class="ln-nav"><button type="button" class="btn sm" data-vai="-1" aria-label="Página anterior" ${pg === 0 ? 'disabled' : ''}>‹</button><div class="ln-pts">${Array.from({ length: nPag() }, (_, i) => { const nv = i > 0 && PAG[i - 1].ids.some(id => novas().includes(id)); return `<button type="button" data-pg="${i}" class="${i === pg ? 'on' : ''}${nv ? ' nv' : ''}" aria-label="${i ? 'Página ' + i + ': ' + esc(PAG[i - 1].t) : 'Capa'}" ${i === pg ? 'aria-current="page"' : ''}></button>`; }).join('')}</div><button type="button" class="btn sm" data-vai="1" aria-label="Próxima página" ${pg === nPag() - 1 ? 'disabled' : ''}>›</button></div>`;
LN.view = () => ({
  title: 'Álbum de lendas',
  items: [{ html: `<div class="ln-alb" id="lnAlb">${nav()}<div class="ln-fo" id="lnFo">${folha(pg)}</div></div>` }],
  mount: el => { cemiterio(); liga(el); }
});
const liga = el => {
  const alb = el.querySelector('#lnAlb'); if (!alb) return;
  const vai = i => {
    const n = B.clamp ? Math.max(0, Math.min(nPag() - 1, i)) : i; if (n === pg) return;
    sentido = n > pg ? 1 : -1; pg = n; B.sfx('tap');
    alb.innerHTML = `${nav()}<div class="ln-fo ${sentido > 0 ? 'ind' : 'vol'}" id="lnFo">${folha(pg)}</div>`;
    liga2();
    const top = el.closest ? el : null; if (top && top.scrollTop) top.scrollTop = 0;
  };
  const liga2 = () => {
    alb.querySelectorAll('[data-vai]').forEach(b => b.onclick = () => vai(pg + +b.dataset.vai));
    alb.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => vai(+b.dataset.pg));
    alb.querySelectorAll('[data-lnf]').forEach(b => b.onclick = () => { B.sfx('tap'); UI().push(verFig(b.dataset.lnf)); });
    alb.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { M().mo = +b.dataset.mo; B.saveMeta(); B.sfx('pop'); UI().refresh(); pintaLapide(); });
  };
  let x0 = null, y0 = 0;
  alb.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = e.target.closest && e.target.closest('.ln-mol-l') ? null : t.clientX; y0 = t.clientY; }, { passive: true });
  alb.addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.8) vai(pg + (dx < 0 ? 1 : -1)); }, { passive: true });
  liga2();
};
LN.irPara = i => { pg = i; };
LN.abre = () => { const n = novas(); pg = n.length ? DEF[n[n.length - 1]].zero ? 0 : DEF[n[n.length - 1]].pg + 1 : 0; UI().open(LN.view); };
B.addMenu('me', { id: 'ln', order: 12, min: 5, prison: true, space: true, item: G => { const k = (S(G).f || []).length, nv = novas().length; return { icon: '🎴', t: 'Álbum de lendas', s: total() ? `${total()} de ${LISTA.length}${k ? ` · ${k} nesta vida` : ''}${nv ? ` · ${nv === 1 ? '1 nova' : nv + ' novas'}` : ''}` : 'Momentos que quase ninguém vive', go: true, busca: 'figurinha raro segredo coleção', fn: () => { const n = novas(); pg = n.length && !DEF[n[n.length - 1]].zero ? DEF[n[n.length - 1]].pg + 1 : pg; UI().push(LN.view); } }; } });
B.TITLE.push({ id: 'ln', icon: '🎴', get t() { cemiterio(); const n = total(); return n ? `Lendas ${n}/${LISTA.length}` : 'Lendas'; }, fn: () => LN.abre() });

// ======================================================================
// VISUAL
// ======================================================================
B.css(`
.ln-svg{display:block;width:100%;height:100%;font-family:var(--f-t)}
.ln-svg.sil{filter:brightness(0);opacity:.2}
.ln-ic{display:block;width:104px;height:104px;margin:2px auto 8px;border-radius:18px;overflow:hidden;box-shadow:0 0 0 4px var(--ln-m,#fff),0 5px 14px rgba(30,27,46,.28)}
.ln-r0{--ln-m:#f3ecd8;--ln-t:#7a6f55}.ln-r1{--ln-m:#14a39a;--ln-t:#0b7d76}.ln-r2{--ln-m:#8a5cd6;--ln-t:#6a3fb5}.ln-r3{--ln-m:#f0b429;--ln-t:#a66a00}
.ln-f{position:relative;display:flex;flex-direction:column;box-sizing:border-box;width:100%;min-width:0;margin:0;padding:5px 5px 4px;border:0;border-radius:10px;background:var(--ln-m);color:#2a2540;font-family:var(--f-t);text-align:center;box-shadow:0 2px 5px rgba(42,37,64,.28);-webkit-tap-highlight-color:transparent;overflow:hidden}
button.ln-f{cursor:pointer}button.ln-f:active{transform:scale(.96)}button.ln-f:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
.ln-f .ln-art{display:block;width:100%;aspect-ratio:1;border-radius:6px;overflow:hidden;background:#fff}
.ln-f .ln-nome{display:flex;align-items:center;justify-content:center;min-height:2.3em;margin-top:3px;font:600 12px/1.12 var(--f-t);background:#fffdf6;border-radius:5px;padding:2px 3px;color:#2a2540;overflow-wrap:anywhere}
.ln-num{position:absolute;left:5px;top:5px;z-index:1;background:#fffdf6;color:#2a2540;font:600 11px/1 var(--f-t);padding:3px 5px 3px 4px;border-radius:6px 0 7px 0}
.ln-x{position:absolute;right:2px;top:2px;z-index:2;background:var(--tom-d);color:#fff;font:600 13px/1 var(--f-t);padding:4px 7px;border-radius:9px;box-shadow:0 1px 3px rgba(0,0,0,.35)}
.ln-novo{position:absolute;right:4px;bottom:38px;z-index:2;background:#ffc83d;color:#2a2540;font:700 11px/1 var(--f-t);padding:4px 8px;border-radius:8px;transform:rotate(-8deg)}
.ln-f.falta{background:transparent;box-shadow:inset 0 0 0 2px #cdbf9b}
.ln-f.falta .ln-art{background:#efe4c6}.ln-f.falta .ln-nome{background:transparent;color:#7a6f55}.ln-f.falta .ln-num{background:#efe4c6;color:#675c43}
.ln-f.falta.ln-r1{box-shadow:inset 0 0 0 2px #7fc4be}.ln-f.falta.ln-r2{box-shadow:inset 0 0 0 2px #b9a0e0}.ln-f.falta.ln-r3{box-shadow:inset 0 0 0 2px #e6b84e}
.ln-f.ln-r3:not(.falta){background:linear-gradient(115deg,#f0b429,#fff0b3 28%,#ff9ec7 46%,#9fe0ff 60%,#f7d774 78%,#e09a1a);background-size:260% 260%;animation:ln-holo 6s linear infinite}
.ln-f.ln-r2:not(.falta){background:linear-gradient(135deg,#6a3fb5,#b48cf0 50%,#6a3fb5)}
.ln-ic.ln-r3{--ln-m:#f0b429}
@keyframes ln-holo{0%{background-position:0 0}100%{background-position:260% 0}}
.ln-cola{display:block;width:128px;margin:0 auto 10px;animation:ln-cola .55s cubic-bezier(.2,1.5,.4,1) both}
@keyframes ln-cola{0%{transform:translateY(-34px) rotate(-14deg) scale(1.35);opacity:0}100%{transform:rotate(-2deg);opacity:1}}
.ln-selo{display:table;margin:12px auto 0;padding:5px 12px;border-radius:12px;font:600 14px/1.25 var(--f-t);color:#fff;background:var(--ln-t)}
.ln-alb{max-width:460px;margin:0 auto;perspective:1100px;touch-action:pan-y}
.ln-fo{background:#fff6e0;color:#2a2540;border-radius:16px;padding:14px 12px 14px;box-shadow:0 4px 14px rgba(42,37,64,.22),inset 10px 0 16px -12px rgba(90,60,20,.35);transform-origin:left center}
.ln-fo.ind{animation:ln-ind .38s ease-out}.ln-fo.vol{animation:ln-vol .38s ease-out}
@keyframes ln-ind{0%{transform:rotateY(38deg);opacity:.2}100%{transform:none;opacity:1}}
@keyframes ln-vol{0%{transform:rotateY(-52deg);opacity:.2}100%{transform:none;opacity:1}}
.ln-pg header{margin:0 2px 10px}.ln-pg h3{font:600 20px/1.15 var(--f-t);margin:0;color:#2a2540}.ln-pg header p{margin:2px 0 0;font-size:14px;color:#6b6048}
.ln-gr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.ln-pe{margin:11px 4px 0;font-size:14px;font-weight:700;color:#6b6048;text-align:center}.ln-pe.ok b{display:inline-block;border:3px solid #ff5a4e;color:#d8372b;border-radius:8px;padding:4px 14px;font:600 17px/1.2 var(--f-t);text-transform:uppercase;letter-spacing:1px;transform:rotate(-3deg)}
.ln-nav{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 0 8px}
.ln-nav .btn{min-width:48px;min-height:44px;font-size:24px;line-height:1;padding:4px 12px}.ln-nav .btn[disabled]{opacity:.35}
.ln-pts{display:flex;flex:1;justify-content:center}.ln-pts button{position:relative;flex:1;max-width:24px;height:44px;padding:0;border:0;background:none;cursor:pointer}
.ln-pts button::before{content:"";position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-5px;border-radius:50%;background:var(--tx2);opacity:.4}
.ln-pts button.on::before{background:var(--tom);opacity:1;transform:scale(1.35)}.ln-pts button.nv::before{background:#ffc83d;opacity:1}
.ln-capa{text-align:center;background:linear-gradient(160deg,#0c7a73,#0a5964 70%);color:#fff;border-radius:12px;padding:14px 12px 14px;box-shadow:inset 0 0 0 3px #ffc83d}
.ln-capa h3{font:700 44px/1 var(--f-t);letter-spacing:3px;margin:0 0 10px;color:#ffc83d;text-shadow:0 3px 0 rgba(0,0,0,.25)}.ln-ct0{margin:0;font:600 17px/1.2 var(--f-t)}
.ln-c0{width:112px;margin:0 auto 10px}.ln-c0 .ln-f.falta{background:#fff6e0}
.ln-tt{margin:0 0 6px;font-size:16px}.ln-tt b{font:700 24px/1 var(--f-t)}
.ln-bar{height:10px;border-radius:6px;background:rgba(0,0,0,.28);overflow:hidden;margin:0 6px 12px}.ln-bar i{display:block;height:100%;background:#ffc83d;border-radius:6px}
.ln-cts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ln-ct{background:#fff6e0;color:#2a2540;border-radius:9px;padding:6px 2px;border-bottom:4px solid var(--ln-m)}
.ln-ct.ln-r0{border-bottom-color:#cdbf9b}.ln-ct b{display:block;font:700 18px/1.1 var(--f-t)}.ln-ct b i{font-style:normal;font-size:13px;opacity:.7}.ln-ct span{font-size:12px;font-weight:700}
.ln-exp{font-size:15px;line-height:1.45;margin:12px 4px;color:#4b4260}
.ln-cx b,.ln-mos>b{font:600 16px/1.2 var(--f-t);display:block;margin:12px 4px 6px}
.ln-cx p{display:flex;flex-wrap:wrap;gap:4px;margin:0;padding:8px;background:#e9d4a6;border-radius:12px;box-shadow:inset 0 3px 8px rgba(90,60,20,.3)}
.ln-cx button{width:40px;height:40px;border:0;border-radius:10px;background:rgba(255,253,246,.75);font-size:21px;line-height:1;padding:0;cursor:pointer}
.ln-mol-l{display:flex;gap:8px;overflow-x:auto;padding:6px 4px 10px;-webkit-overflow-scrolling:touch}
.ln-mol-l button{flex:0 0 82px;border:0;background:none;padding:6px 2px;color:#2a2540;border-radius:12px;font-family:var(--f-b);cursor:pointer}.ln-mol-l button.on{background:#ffe3a0;box-shadow:inset 0 0 0 2px #2a2540}.ln-mol-l button[disabled]{opacity:.6;cursor:default}
.ln-mol-l small{display:block;font-size:12px;font-weight:700;line-height:1.15;margin-top:14px}
.ln-mt{display:flex;align-items:center;justify-content:center;position:relative;width:46px;height:54px;margin:2px auto 0;background:#d8d4e3;border-radius:23px 23px 4px 4px;box-shadow:0 3px 0 #9e98b3;font-size:17px}
.ln-det{text-align:center;padding:4px 6px 14px}.ln-g{width:172px;margin:4px auto 14px}.ln-g .ln-nome{font-size:16px}.ln-g .ln-num{font-size:14px}.ln-g .ln-x{font-size:16px}
.ln-det .ln-f.falta{background:#fff6e0}
.ln-det h3{font:600 23px/1.15 var(--f-t);margin:0 0 2px}.ln-rl{margin:0 0 10px;font-weight:800;font-size:14px;color:var(--tx2)}.ln-det p{font-size:16px;line-height:1.45;margin:0 0 10px}.ln-hist{font-weight:700}
.ln-obj{background:var(--bg2);border-radius:14px;padding:10px 12px}.ln-det .ln-peq{font-size:14px;color:var(--tx2)}
.ln-pis{background:var(--bg2);border-radius:14px;padding:12px;margin:0 0 10px}.ln-pis b{font:600 15px/1 var(--f-t)}.ln-pis p{margin:6px 0;font-size:17px;line-height:1.6}.ln-pis small{color:var(--tx2);font-size:13.5px}
.ln-bo{display:inline-block;color:var(--tx2);opacity:.55;filter:blur(2.4px);letter-spacing:-1px;user-select:none}
.ln-dx{width:100%;max-width:420px;margin:0 auto 10px}.ln-dh{font:600 18px/1.2 var(--f-t);color:var(--sun);margin:8px 0 8px}.ln-dp{margin:8px 0 2px;font-size:14px;opacity:.85}
#scr-death .dz>div{max-width:100%}
.ln-dfs{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.ln-dfs .ln-f{width:94px;flex:0 0 94px}.ln-dfs.esq{justify-content:flex-start}
.tomb.ln-mol,.ln-mt.ln-mol{isolation:isolate}
.ln-mol::before,.ln-mol::after{content:"";position:absolute;pointer-events:none;border-radius:inherit}
.ln-m1::before{inset:-7px;z-index:-1;background:radial-gradient(circle at 50% 50%,#ffc83d 0 2.5px,transparent 3px),radial-gradient(circle at 50% 22%,#ff9eb5 0 4px,transparent 4.6px),radial-gradient(circle at 22% 66%,#ff9eb5 0 4px,transparent 4.6px),radial-gradient(circle at 78% 66%,#ff9eb5 0 4px,transparent 4.6px),#4caf6d;background-size:20px 20px}
.ln-m1::after,.ln-m2::after,.ln-m3::after{inset:0;z-index:-1;background:#d8d4e3}
.ln-m2::before{inset:-8px;z-index:-1;background:radial-gradient(circle at 0 0,#2f6fc4 0 5px,transparent 5.6px),radial-gradient(circle at 100% 100%,#2f6fc4 0 5px,transparent 5.6px),radial-gradient(circle at 50% 50%,#ffc83d 0 2.4px,transparent 3px),#f7fbff;background-size:18px 18px;box-shadow:0 0 0 2px #2f6fc4}
.ln-m3::before{inset:-9px;z-index:-1;background:repeating-conic-gradient(from 0deg,#ff5a4e 0 12deg,#ffc83d 12deg 24deg,#14a39a 24deg 36deg,#4d7cfe 36deg 48deg,#fff 48deg 60deg)}
.ln-m4{box-shadow:0 0 0 3px #ff4fa0,0 0 16px 4px #ff4fa0,inset 0 0 14px rgba(255,79,160,.5)!important;background:#2a2540!important;color:#ffd9ec!important}
.ln-m4::before{inset:7px;border:2px solid #4fe3ff;box-shadow:0 0 8px #4fe3ff,inset 0 0 8px #4fe3ff}
.ln-m5{background:radial-gradient(circle at 22% 30%,#fff 0 1.6px,transparent 2.2px),radial-gradient(circle at 76% 18%,#fff 0 1.8px,transparent 2.4px),radial-gradient(circle at 86% 62%,#ffe9a8 0 2px,transparent 2.6px),radial-gradient(circle at 12% 74%,#ffe9a8 0 1.8px,transparent 2.4px),radial-gradient(circle at 48% 7%,#fff 0 1.4px,transparent 2px),linear-gradient(180deg,#1d1a45,#4a3b8f)!important;color:#fff!important;box-shadow:0 0 0 3px #8fd3f4,0 8px 0 #1d1a45!important}
.ln-m6{background:linear-gradient(115deg,#f0b429,#fff0b3 28%,#ffd0e2 46%,#c9efff 60%,#f7d774 78%,#e09a1a)!important;background-size:260% 260%!important;animation:ln-holo 7s linear infinite;box-shadow:0 0 0 4px #a66a00,0 10px 0 #7a4d00!important}
.prof.ln-cv{border-radius:16px;padding:10px;box-shadow:inset 0 0 0 4px var(--ln-cc,#4caf6d)}.ln-c2{--ln-cc:#2f6fc4}.ln-c3{--ln-cc:#ff5a4e}.ln-c4{--ln-cc:#ff4fa0}.ln-c5{--ln-cc:#6a5cc4}.ln-c6{--ln-cc:#f0b429}
@media (prefers-reduced-motion:reduce){.ln-f.ln-r3:not(.falta),.ln-m6,.ln-cola,.ln-fo.ind,.ln-fo.vol{animation:none!important}}
`);
})();
