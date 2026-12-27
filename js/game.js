/* BoboLife — motor: nascimento, envelhecer, eventos, morte e legado */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};

// ---------- avatar / pessoas ----------
B.avGen = (o = {}) => ({
  skin: o.skin ?? B.rand(0, B.SKINS.length - 1),
  hair: o.hair ?? (B.chance(0.06) ? 6 : B.rand(0, 5)),
  style: o.style ?? B.rand(0, 5),
  eye: o.eye ?? B.rand(0, B.EYES.length - 1),
  glasses: o.glasses ?? B.chance(0.12),
  beard: o.beard ?? B.chance(0.4),
  freckles: o.freckles ?? B.chance(0.12)
});
B.mixAv = (a, b) => {
  a = a || B.avGen(); b = b || B.avGen();
  return B.avGen({
    skin: B.clamp(Math.round((a.skin + b.skin) / 2 + B.rand(-1, 1)), 0, B.SKINS.length - 1),
    hair: B.chance(0.5) ? a.hair : b.hair, eye: B.chance(0.5) ? a.eye : b.eye, freckles: (a.freckles || b.freckles) && B.chance(0.6)
  });
};
const NPC_JOBS = ['Professor(a)', 'Vendedor(a)', 'Motorista', 'Enfermeiro(a)', 'Pedreiro', 'Advogado(a)', 'Médico(a)', 'Caixa', 'Cozinheiro(a)', 'Programador(a)', 'Recepcionista', 'Policial', 'Contador(a)', 'Engenheiro(a)', 'Autônomo(a)', 'Funcionário(a) público(a)', 'Comerciante', 'Diarista', 'Mecânico(a)', 'Designer', 'Cabeleireiro(a)', 'Corretor(a)', 'Dentista', 'Garçom/Garçonete'];
// profissões genéricas que têm carreira de verdade em B.JOBS (assim o NPC é promovido e o herdeiro herda o emprego)
const NPC_MAP = { 'Professor(a)': 'professor', 'Vendedor(a)': 'vendedor_loja', 'Motorista': 'motorista_onibus', 'Enfermeiro(a)': 'enfermeiro', 'Pedreiro': 'pedreiro', 'Advogado(a)': 'advogado', 'Médico(a)': 'medico_clinico', 'Caixa': 'caixa_supermercado', 'Cozinheiro(a)': 'cozinheiro', 'Programador(a)': 'engenheiro_software', 'Recepcionista': 'recepcionista', 'Policial': 'policial_militar', 'Contador(a)': 'contador', 'Engenheiro(a)': 'engenheiro_civil', 'Diarista': 'diarista', 'Mecânico(a)': 'mecanico', 'Designer': 'designer', 'Cabeleireiro(a)': 'cabeleireiro', 'Corretor(a)': 'corretor_imoveis', 'Dentista': 'dentista', 'Garçom/Garçonete': 'garcom' };
const lvlFor = (j, age) => B.rand(0, Math.min(j.ladder.length - 1, Math.floor((age - 18) / 8)));
B.npcJobRaw = p => {
  if (p.age < 18) return null;
  if (p.age >= 66) return 'Aposentad' + (p.g === 'f' ? 'a' : 'o');
  if (B.chance(0.1)) return 'Desempregad' + (p.g === 'f' ? 'a' : 'o');
  const br = !B.G || B.G.country === 'BR'; // sem "vendedora de queijo coalho" em Montreal
  // sem promotor de 27 nem engenheiro de 18: a vaga respeita a idade mínima e uma escolaridade plausível para a idade
  const maxEdu = p.age < 23 ? 2 : 4, fit = j => (j.req?.edu || 0) <= maxEdu && (j.req?.minAge || 0) <= p.age && (!j.req?.maxAge || j.req.maxAge >= p.age);
  if (B.JOBS.length && B.chance(0.7)) {
    const ok = B.JOBS.filter(j => !j.pt && (!j.br || br) && (j.req?.int || 0) <= (p.int ?? 50) + 10 && fit(j));
    if (ok.length) { const j = B.pick(ok); return j.ladder[lvlFor(j, p.age)][0]; }
  }
  const gen = NPC_JOBS.filter(t => { const j = NPC_MAP[t] && B.jobDef(NPC_MAP[t]); return !j || fit(j); });
  const t = B.pick(gen.length ? gen : NPC_JOBS), j = NPC_MAP[t] && B.jobDef(NPC_MAP[t]);
  return j && (!j.br || br) ? j.ladder[lvlFor(j, p.age)][0] : t;
};
const npcForm = (t, f) => t.includes('/') ? t.split('/')[f ? 1 : 0] : t.includes('(a)') ? (f ? t.replace(/o\(a\)/g, 'a').replace(/\(a\)/g, 'a') : t.replace(/\(a\)/g, '')) : (f ? B.fem(t) : t);
B.npcJob = p => { const t = B.npcJobRaw(p); return t ? npcForm(t, p.g === 'f') : t; };
// título de cargo (masculino ou feminino) → [carreira, degrau]; também reconhece as profissões genéricas antigas (saves antigos)
let LADDER = null;
B.ladderOf = t => {
  if (!t) return null;
  if (!LADDER) {
    LADDER = new Map();
    for (const j of B.JOBS) { if (j.pt) continue; j.ladder.forEach((l, i) => { for (const x of [l[0], B.fem(l[0])]) if (!LADDER.has(x)) LADDER.set(x, [j, i]); }); }
    for (const k in NPC_MAP) { const j = B.jobDef(NPC_MAP[k]); if (j) for (const x of [npcForm(k, false), npcForm(k, true)]) if (!LADDER.has(x)) LADDER.set(x, [j, -1]); }
  }
  return LADDER.get(t) || null;
};
const NAO_PARENTE = new Set(['amigo', 'melhoramigo', 'conhecido', 'colega', 'chefe', 'inimigo', 'amante', 'sogro', 'cunhado', 'namorado', 'noivo', 'conjuge']);
B.person = (o = {}) => {
  const g = o.g || (B.chance(0.5) ? 'm' : 'f');
  const c = o.country || (B.G && B.G.country) || 'BR';
  const p = {
    id: B.uid(), g, first: o.first || (o.rel !== 'pet' && B.G && B.G.me && B.freshName ? B.freshName(g, c) : B.firstName(g, c)), last: o.last ?? B.lastName(c), age: o.age ?? 0, alive: true,
    rel: o.rel || 'conhecido', bond: o.bond ?? B.rand(45, 85), look: o.look ?? B.rand(15, 95), int: o.int ?? B.rand(15, 95),
    hea: o.hea ?? B.rand(60, 100), money: o.money ?? 0, job: o.job, av: o.av || B.avGen(), met: B.G && B.G.me ? B.G.me.age : 0
  };
  // quem não é parente não chega com o seu sobrenome
  if (o.last == null && B.G && B.G.me && NAO_PARENTE.has(p.rel)) for (let i = 0; i < 6 && p.last === B.G.me.last; i++) p.last = B.lastName(c);
  if (B.homonimo(p.first, p.last)) { if (o.last == null) p.last = B.lastName(c); else if (!o.first) p.first = B.firstName(g, c); }
  if (p.job === undefined) p.job = B.npcJob(p);
  if (o.extra) Object.assign(p, o.extra);
  return p;
};

// ---------- patrimônio ----------
B.netWorth = (G = B.G) => {
  let v = G.money;
  for (const a of G.assets) { v += (a.value || 0); if (a.loan) v -= (B.sys.assets && B.sys.assets.payoff ? B.sys.assets.payoff(a) : a.loan); }
  if (G.invest) v += B.sys.money ? B.sys.money.portfolioValue(G) : 0;
  for (const b of (G.biz || [])) v += Math.round((b.value || 0) * 0.9); // negócios valem o preço de venda
  if (G.loan && G.loan.left > 0) v -= (B.sys.money && B.sys.money.loanPayoff ? B.sys.money.loanPayoff(G) : G.loan.left); // empréstimo em aberto (saldo devedor)
  if (G.edu && G.edu.loan) v -= G.edu.loan;
  if (G.debt) v -= G.debt;
  if (G.kidSave) v += G.kidSave;
  return Math.round(v);
};

// ---------- nova vida ----------
const CLASSES = [
  { k: 'pobre', name: 'humilde', w: 3, money: [0, 8000], int: -5 },
  { k: 'media', name: 'de classe média', w: 5, money: [20000, 120000], int: 0 },
  { k: 'rica', name: 'rica', w: 1.2, money: [500000, 3000000], int: 5 },
  { k: 'milionaria', name: 'milionária', w: 0.25, money: [8e6, 60e6], int: 6 }
];
B.CLASSES = CLASSES;
const CONFLICT = [['otimista', 'ansioso'], ['preguicoso', 'esforcado'], ['sortudo', 'azarado'], ['timido', 'carismatico'], ['economico', 'gastador'], ['bondoso', 'encrenqueiro']];
B.rollTraits = (n = 2) => {
  const out = [];
  const keys = Object.keys(B.TRAITS);
  while (out.length < n) {
    const t = B.pick(keys);
    if (out.includes(t)) continue;
    if (CONFLICT.some(([a, b]) => (t === a && out.includes(b)) || (t === b && out.includes(a)))) continue;
    out.push(t);
  }
  return out;
};

B.freshState = () => ({
  v: 1, gen: 1, year: 2026, birthYear: 2026, country: 'BR', city: 'São Paulo', money: 0, cpi: 1, karma: 50, fame: 0, followers: 0,
  flags: { salReal: 1 }, skills: {}, npcs: [], assets: [], home: null, dis: [], record: [], prison: null, job: null, jobsHad: [], // salReal: média salarial do INSS já em reais de hoje (saves antigos convertem uma vez, em career.js)
  edu: { stage: 'none', level: 0, year: 0, grade: 60, major: null, school: null, degrees: [], loan: 0, pop: 50 },
  invest: { stocks: {}, crypto: {} }, biz: [], log: [], moments: [], hist: [], evDone: {}, yr: { acts: {} },
  _queue: [], _deltas: {}, dead: null, challenge: null, cls: 'media', lifeEarned: 0, licenses: {}, social: null, career: {}
});

B.newLife = (o = {}) => {
  const G = B.freshState(); if (B.noBerco && B.noBerco()) G.ly = []; // nasceu antes de o jogo chegar inteiro (B.completa, js/core.js)
  B.G = G;
  const country = o.country || B.pickW(Object.keys(B.COUNTRIES), k => B.COUNTRIES[k].w);
  G.country = country;
  G.city = o.city || B.pick(B.COUNTRIES[country].cities);
  G.year = G.birthYear = o.year || 2026;
  G.gen = o.gen || 1;
  G.challenge = o.challenge || null;
  G.mode = o.mode || null;
  const cls = o.cls ? CLASSES.find(c => c.k === o.cls) : B.pickW(CLASSES);
  G.cls = cls.k;
  const g = o.g || (B.chance(0.5) ? 'm' : 'f');
  const last = o.last || B.lastName(country);
  // pais
  const momAge = B.rand(19, 42), dadAge = B.clamp(momAge + B.rand(-4, 9), 19, 60);
  let mom = B.newNpc({ rel: 'mae', g: 'f', age: momAge, last: B.lastName(country), bond: B.rand(55, 95) });
  const single = B.chance(0.12);
  let dad = B.newNpc({ rel: 'pai', g: 'm', age: dadAge, last, bond: single ? B.rand(5, 40) : B.rand(50, 95) });
  [mom, dad].forEach(p => { p.money = B.rand(cls.money[0], cls.money[1]); p.int = B.clamp(p.int + cls.int * 3); if (cls.money[0] >= 5e5 && !B.JOBS.some(j => j.ladder.some(l => l[1] >= 9e4 && (l[0] === p.job || B.fem(l[0]) === p.job)))) p.job = npcForm(p.age < 27 ? 'Comerciante' : ['Comerciante', 'Advogado(a)', 'Engenheiro(a)', 'Médico(a)', 'Dentista'][p.age % 5], p.g === 'f'); }); // família rica não é de desempregado com diarista
  if (single) { dad.away = true; dad.bond = B.rand(0, 25); }
  // irmãos mais velhos
  const nSib = Math.min(B.pickW([{ n: 0, w: 4 }, { n: 1, w: 4 }, { n: 2, w: 2 }, { n: 3, w: 0.6 }]).n, momAge - 18); // mãe de 19 não chega com trigêmeos
  for (let i = 0; i < nSib; i++) { const a = B.rand(1, Math.max(1, momAge - 18)); if (momAge - a >= 18) B.newNpc({ rel: 'irmao', age: Math.min(a, 20), last, av: B.mixAv(mom.av, dad.av), bond: B.rand(35, 85) }); }
  // avós
  const nAvo = B.rand(0, 4);
  for (let i = 0; i < nAvo; i++) { const p = B.newNpc({ rel: 'avo', g: i % 2 ? 'm' : 'f', age: B.rand(Math.max(momAge, dadAge) + 18, Math.max(momAge, dadAge) + 40), bond: B.rand(50, 95) }); p.money = B.rand(cls.money[0], cls.money[1] * 1.5); }
  // você
  if (o.fam) [mom, dad] = o.fam(G, cls, last); // a família já vem pronta (js/sys/desafio.js)
  const av = B.mixAv(mom.av, dad.av);
  G.me = {
    id: 'me', first: o.first || B.freshName(g, country), last, g, age: 0, alive: true,
    hap: B.rand(60, 100), hea: B.rand(70, 100), int: B.clamp(Math.round((mom.int + dad.int) / 2 + B.rand(-25, 25))), look: B.clamp(Math.round((mom.look + dad.look) / 2 + B.rand(-25, 25))),
    av, traits: o.traits || B.rollTraits(2), orient: o.orient || B.pickW([{ k: 'h', w: 86 }, { k: 'g', w: 7 }, { k: 'b', w: 7 }]).k,
    birth: o.birth || { d: B.rand(1, 28), m: B.rand(1, 12) }
  };
  if (B.trait('genio')) G.me.int = B.clamp(G.me.int + 20);
  if (B.trait('atleta')) G.me.hea = B.clamp(G.me.hea + 10);
  G.me.sign = B.zodiac(G.me.birth.d, G.me.birth.m);
  if (o.inherit) G.money = o.inherit;
  if (cls.k === 'milionaria' || cls.k === 'rica') G.flags.trustFund = Math.round(B.randf(0.05, 0.15) * (mom.money + dad.money));
  // pet da família
  if (B.chance(0.25)) { const p = B.addPet({ species: B.pick(['Cachorro', 'Gato', 'Cachorro', 'Papagaio']) }); p.family = true; p.bond = 60; }
  // diário inicial
  const C = B.COUNTRIES[country];
  B.log(`Você nasceu ${B.g('um menino', 'uma menina')} ${B.emCid(G.city)}, ${C.name} ${C.flag}, no dia ${G.me.birth.d}/${G.me.birth.m}/${G.year}.`, 'big');
  B.log(`Seu nome é ${B.name(G.me)}. Signo: ${G.me.sign[0]} ${G.me.sign[1]}.`);
  B.log(`Sua mãe é ${B.name(mom)} (${mom.age} anos, ${mom.job || 'do lar'}).`);
  if (dad.away) B.log(`Seu pai, ${B.name(dad)}, sumiu pra "comprar cigarro" antes de você nascer.`, 'bad');
  else B.log(`Seu pai é ${B.name(dad)} (${dad.age} anos, ${dad.job || 'desempregado'}).`);
  B.log(`Sua família é ${cls.name}.`);
  const sibs = B.npcs('irmao'); if (sibs.length) B.log(sibs.length === 1 ? `Você tem ${B.gp(sibs[0], 'um irmão mais velho', 'uma irmã mais velha')}: ${sibs[0].first}.` : `Você tem ${sibs.length} ${sibs.every(x => x.g === 'f') ? 'irmãs mais velhas' : 'irmãos mais velhos'}: ${sibs.slice(0, -1).map(B.first).join(', ')} e ${sibs[sibs.length - 1].first}.`);
  B.log(`Traços de personalidade: ${G.me.traits.map(t => B.TRAITS[t].icon + ' ' + B.traitName(t)).join(', ')}.`);
  B.memory('Nasceu em ' + G.city, '👶');
  B.run('newLife', false, o);
  B.recordHist();
  B.meta.lives = (B.meta.lives || 0) + 1; B.saveMeta();
  B.save();
  return G;
};

// nome do traço flexionado pelo gênero do jogador (o mesmo da ficha)
B.traitName = t => (B.sys.growth && B.sys.growth.tname ? B.sys.growth.tname(t) : (B.TRAITS[t] || {}).name || t);
B.recordHist = () => {
  const G = B.G;
  G.hist.push({ a: G.me.age, nw: B.netWorth(), hap: G.me.hap, hea: G.me.hea, int: G.me.int, look: G.me.look, fame: G.fame || 0 });
};

B.healthCap = a => B.clamp(100 - Math.max(0, a - 28) * 0.95 + (B.trait('saudavel') ? 8 : 0) + (B.trait('atleta') ? 4 : 0) + (B.G && B.G.flags.junk ? -6 : 0) + Math.min(12, (B.G && B.G.fit) || 0), 18, 100);

// ---------- morte ----------
B.deathChance = (age, hea) => {
  let p = 0.0004 + (age > 45 ? Math.pow((age - 45) / 55, 4) * 0.55 : 0);
  if (age > 100) p += (age - 100) * 0.08;
  if (hea < 15) p *= 3; else if (hea < 35) p *= 1.6; else if (hea < 60) p *= 1.15; else if (hea > 85) p *= 0.7;
  return Math.min(0.95, p);
};
const NAO_MATA = new Set(['artrite', 'hernia', 'osteoporose']); // doem, mas não vão para o atestado
B.deathCause = () => {
  const G = B.G, a = G.me.age;
  const lethal = G.dis.filter(d => B.DISEASES[d.id] && (B.DISEASES[d.id].lethal || B.DISEASES[d.id].chronic) && !NAO_MATA.has(d.id));
  if (lethal.length && B.chance(0.6)) return 'complicações de ' + B.DISEASES[B.pick(lethal).id].name;
  if (a > 85) return B.pick(['velhice', 'velhice', 'causas naturais', 'dormiu e não acordou', 'insuficiência cardíaca']);
  if (a > 60) return B.pick(['infarto', 'AVC', 'causas naturais', 'insuficiência renal', 'pneumonia']);
  return B.pick(['infarto fulminante', 'aneurisma', 'acidente doméstico', 'escorregou no sabonete', 'engasgou com uma azeitona', 'raio (!)']);
};

// ---------- eventos ----------
const res = (v, G, c) => typeof v === 'function' ? v(G, c) : v;
// a escolha é revalidada no clique: o mundo pode ter mudado desde que o popup entrou na fila
// (morte, prisão ou a pessoa do evento morreu/sumiu nesse meio-tempo)
const STALE = () => ({ t: 'A situação mudou e essa opção não fazia mais sentido.', nolog: 1 });
const liveNpcs = c => (c && typeof c === 'object') ? Object.values(c).filter(v => v && typeof v === 'object' && v.id && v.alive === true) : [];
// validade do popup na hora de aparecer (o UI.pump descarta em silêncio o que não vale mais)
// eventos cuja condição exige emprego/par: se isso sumiu antes do clique, a escolha não faz mais sentido
const condSrc = e => { try { return e.cond ? String(e.cond) : ''; } catch (er) { return ''; } };
// quantas opções ainda dá para escolher agora: outro popup do mesmo ano pode ter levado o dinheiro, o par ou o bicho
const serve = (ch, c) => { if (!ch.cond) return true; try { return !!ch.cond(B.G, c); } catch (er) { return false; } };
// cena sorteada precisa de escolha de verdade. Capítulo de história, cena chamada por código (p: 0) e quem diz uma: 1 podem sair com uma opção só
const duas = e => !e.chain && !e.uma && ((e.p ?? 0.05) > 0 || !!e._im);
// era: o que G.evDone dizia antes. Cena sorteada que ficou com um botão só não aparece, e pode voltar num ano melhor
const validFor = (e, c, era) => {
  const G0 = B.G, freeAt = !(G0 && G0.prison), live = liveNpcs(c), src = condSrc(e);
  const jobAt = !!(G0 && G0.job) && /hasJob|\.job\b|jobTitle/.test(src), ptAt = /partner\(|spouse\(/.test(src) && !!(G0 && B.partner && B.partner()), soAt = /!B\.partner\(\)/.test(src) && !!G0 && !B.partner(), L = (e.choices || []).filter(ch => serve(ch, c)), min = L.length > 1 && duas(e) ? 2 : L.length ? 1 : 0; // soAt: a paquera não vale mais se outro popup do ano já trouxe um par
  const desfaz = G => { if (era !== undefined && G === G0) { if (era === null) delete G.evDone[e.id]; else G.evDone[e.id] = era; } return false; };
  return () => { const G = B.G; return !!G && !G.dead && !(freeAt && G.prison && !e.prison) && !live.some(p => !p.alive) && !(jobAt && !G.job) && !(ptAt && !B.partner()) && !(soAt && B.partner()) && (L.filter(ch => serve(ch, c)).length >= min || desfaz(G)); };
};
B.wrapChoices = (e, c) => {
  const G0 = B.G, live = liveNpcs(c), freeAt = !(G0 && G0.prison), jobAt = G0 && G0.job, ptAt = G0 && B.partner();
  const src = condSrc(e), needJob = /hasJob|\.job\b|jobTitle/.test(src), needPt = /partner\(|spouse\(/.test(src);
  return (e.choices || []).filter(ch => !ch.cond || ch.cond(B.G, c)).map(ch => ({
    t: res(ch.t, B.G, c), sub: ch.sub, cls: ch.cls, mini: ch.mini, cond: ch.cond ? () => serve(ch, c) : undefined, // olhada de novo na hora de mostrar (UI.modal): a opção que não serve mais some, e a ordem não muda
    fx: ch.fx ? () => {
      const G = B.G; if (!G || G.dead) return null;
      if (freeAt && G.prison && !e.prison) return STALE();
      if (live.some(p => !p.alive)) return STALE();
      if (needJob && jobAt && !G.job) return STALE();
      if (needPt && ptAt && !B.partner()) return STALE();
      if (ch.cond) { let ok = false; try { ok = ch.cond(G, c); } catch (er) { ok = false; } if (!ok) return STALE(); }
      try { return ch.fx(G, c); }
      catch (er) { if (G.job !== jobAt || B.partner() !== ptAt) return STALE(); throw er; } // o estado mudou embaixo do popup
    } : null
  }));
};
// fila de popups no save: só eventos (id + contexto com NPCs por id) — o resto não sobrevive ao recarregar
// o que o contexto aponta dentro da própria vida (um bem, uma música, a vizinha) vai como caminho: na volta é o mesmo objeto, não uma cópia que ninguém guarda
const FORA_MAPA = { npcs: 1, _queue: 1, _deltas: 1, _pending: 1, log: 1, evDone: 1 };
const mapa = G => {
  const M = new Map([[G, []]]), anda = (o, p) => { for (const k of Object.keys(o)) { const v = o[k]; if (!v || typeof v !== 'object' || M.has(v) || (!p.length && FORA_MAPA[k])) continue; const q = p.concat(k); M.set(v, q); if (q.length < 8) anda(v, q); } };
  anda(G, []); return M;
};
const segue = (G, p, uid) => { let o = G, pai = null; for (const k of p) { pai = o; o = o && typeof o === 'object' ? o[k] : null; } if (uid != null && !(o && o.uid === uid) && Array.isArray(pai)) o = pai.find(x => x && x.uid === uid); return o && typeof o === 'object' ? o : null; };
B.packQueue = G => {
  const out = []; let M = null;
  for (const q of (G && G._queue) || []) {
    if (!q || !q.ev) continue;
    try {
      const c = JSON.parse(JSON.stringify(q.ctx || {}, function (k, v) {
        if (k && v && typeof v === 'object' && !Array.isArray(v)) {
          if (G.npcs.includes(v)) return { __npc: v.id };
          if (B.JOBS.includes(v)) return { __job: v.id };
        }
        if (k && v && typeof v === 'object') { const p = (M || (M = mapa(G))).get(v); if (p) return Object.assign(Array.isArray(v) || !p.length ? {} : Object.assign({}, v), { __g: p, u: v.uid }); } // a cópia vai junto para o aparelho que ainda está na 14.1, que não segue caminho
        return v;
      }));
      out.push({ ev: q.ev, c, t: q.title, x: q.text });
    } catch (er) { /* contexto não serializável: o popup se perde, como antes */ }
  }
  return out;
};
B.restoreQueue = G => {
  const list = (G && G._pending) || []; if (G) delete G._pending;
  if (!G || G.dead || !list.length) return;
  for (const p of list) {
    const e = B.EVENTS.find(x => x.id === p.ev); if (!e || !e.choices) continue;
    let miss = false;
    const rev = v => {
      if (Array.isArray(v)) return v.map(rev);
      if (v && typeof v === 'object') {
        if (v.__npc) { const n = G.npcs.find(x => x.id === v.__npc); if (!n) miss = true; return n || null; }
        if (v.__job) { const d = B.jobDef(v.__job); if (!d) miss = true; return d || null; }
        if (v.__g) { const o = segue(G, v.__g, v.u); if (!o) miss = true; return o; }
        const o = {}; for (const k in v) o[k] = rev(v[k]); return o;
      }
      return v;
    };
    try {
      const c = rev(p.c || {}); if (miss) continue;
      if (e.volta && e.volta(G, c) === false) continue; // contexto com função: o evento busca de novo pela chave
      G._queue.push({ icon: c.ic || e.icon, av: c.cfav, title: typeof p.t === 'string' ? p.t : res(e.title, G, c) || '', text: typeof p.x === 'string' ? p.x : res(e.text, G, c), choices: B.wrapChoices(e, c), ev: e.id, ctx: c, valid: validFor(e, c) });
    } catch (er) { console.error('restaurar popup', p.ev, er); }
  }
};
B.fireEvent = (e, force) => {
  const G = B.G;
  let c = {};
  if (e.setup) { try { c = e.setup(G); } catch (er) { console.error(er); c = null; } if (!c) return false; }
  if (e.choices && e.choices.length > 1 && duas(e) && e.choices.filter(ch => serve(ch, c)).length < 2) return false; // sem dinheiro só sobrava “Negar”: a vez passa para outra, e esta fica para um ano melhor
  const era = G.evDone[e.id] ?? null; G.evDone[e.id] = G.me.age;
  try {
    if (e.choices) {
      B.popup({ icon: c.ic || e.icon, av: c.cfav, title: res(e.title, G, c) || '', text: res(e.text, G, c), choices: B.wrapChoices(e, c), ev: e.id, ctx: c, valid: validFor(e, c, era) });
    } else {
      const r = e.fx ? e.fx(G, c) : res(e.text, G, c);
      if (r) { if (typeof r === 'string') B.log(r); else B.log(r.t, r.c || ''); }
    }
  } catch (er) { console.error('evento', e.id, er); }
  return true;
};
// cenas avulsas do dia a dia (assalto, corrente da tia, feriadão) voltam, mas só depois de 9 anos
const descansa = (e, G) => { const v = G.evDone[e.id]; return v != null && G.me.age - v < 9 && !!e.choices && /^(a|md|wk|p)_|^x_(plantao|bug_producao|caso_famoso|perseguicao|aluno|cliente_chato|obra)$/.test(e.id) && G.me.age - v < (/^p_/.test(e.id) ? 4 : 9); };
// quem tem a idade e ainda não saiu, na ordem da lista (sem olhar a condição de cada um)
const aptos = (G, age) => {
  const L = [], done = G.evDone, preso = !!G.prison;
  for (const e of B.EVENTS) {
    if (!(age >= (e.min ?? 0) && age <= (e.max ?? 130)) || (preso && !e.prison)) continue;
    if (e.once === false ? descansa(e, G) : done[e.id] != null) continue;
    L.push(e);
  }
  return L;
};
B.podeSair = (e, G) => { if (!e.cond) return true; try { return !!e.cond(G); } catch (er) { return false; } };
B.on('year', G => {
  const age = G.me.age;
  const mult = G.flags.w_pandemia === G.year ? 1.1 : 1, todos = aptos(G, age);
  // o dado vem antes da condição: a chance de cada um é a mesma, e só quem ganhou no dado precisa provar que pode sair (eram umas 1.600 condições por ano, quase todas à toa)
  // com bebê é ao contrário: o resto do jogo pode ainda estar chegando (as ondas do index.html), e evento que não vale para ele não pode gastar um dado
  const sai = e => B.chance((e.p ?? 0.05) * mult);
  let elig = B.shuffle(todos.filter(age < 6 ? e => B.podeSair(e, G) && sai(e) : e => sai(e) && B.podeSair(e, G)));
  const ch = elig.find(e => e.chain); if (ch) elig = [ch].concat(elig.filter(e => e !== ch)); // capítulo seguinte de uma história vem antes dos avulsos
  const D = B.enxuto() ? B.diario : null; // diário enxuto: enchimento vira candidato (sai no fim do ano, se couber) e a notícia respeita o peso do ano
  if (D) elig = D.ordena(elig);
  let pop = 0, auto = 0;
  const maxPop = (B.meta.settings.fast ? 1 : (age < 5 ? 1 : 2)) - (G.yr.eq ? 1 : 0), maxAuto = 3; // visita do dinheiro ou mesa da cozinha (fortuna.js) ocupa uma vaga do ano
  const F = B.frescor; if (F) elig = F.sorteia(elig, todos); // a mesma quantidade de popups, trocando o que você viu nas últimas vidas pelo que ainda não viu (js/sys/frescor.js)
  for (const e of elig) {
    if (G.dead) break;
    if (e.choices && pop >= maxPop) continue;
    const cor = !!D && D.ehCor(e);
    if (!e.choices && !cor && auto >= (D ? D.vagas(G, e) : maxAuto)) continue;
    if (cor) { D.guarda(e); continue; }
    if (B.fireEvent(e)) { if (e.choices) pop++; else { auto++; if (D) D.saiu(e); } }
  }
}, 90);

// ---------- envelhecimento ----------
B.on('year', G => {
  const me = G.me, a = me.age;
  // NPCs
  for (const p of G.npcs) {
    if (!p.alive) continue;
    p.age++;
    if (p.rel === 'pet') {
      if (p.age >= p.maxAge - 1 && B.chance(0.35 + (p.age - p.maxAge) * 0.2)) { B.killNpc(p, 'velhice'); }
      continue;
    }
    // filho com o kids2: o caminho depois da escola e as vagas seguem o que ele estudou (decidido lá)
    const k2 = p.rel === 'filho' && B.sys.kids2 && B.sys.kids2.jobFor ? B.sys.kids2 : null;
    if (p.age === 18 && !p.job && !p.royal) { if (!k2) p.job = B.npcJob(p); }
    else if (p.job && !p.ryJob && p.age > 18 && p.age < 66 && (p.age - 18) % 8 === 0 && B.chance(0.7)) {
      if (/^Desempregad/.test(p.job)) { if (B.chance(0.5)) p.job = (k2 ? k2.jobFor(p) : B.npcJob(p)) || p.job; }
      else { const L = B.ladderOf(p.job); if (L) { const i = Math.min(L[0].ladder.length - 1, L[1] < 0 ? Math.floor((p.age - 18) / 8) : L[1] + 1), t = L[0].ladder[i][0]; p.job = p.g === 'f' ? B.fem(t) : t; } }
    }
    if (p.age === 66 && p.job && !/Aposent/.test(p.job)) p.job = 'Aposentad' + (p.g === 'f' ? 'a' : 'o');
    if (p.away && p.rel === 'pai') { if (B.chance(B.deathChance(p.age, p.hea))) B.killNpc(p, p.age > 75 ? 'velhice' : B.pick(p.age < 35 ? ['doença', 'acidente'] : ['infarto', 'doença', 'acidente', 'AVC'])); continue; } // ausente: sem convivência, mas envelhece e morre
    const dc = B.deathChance(p.age, p.hea) * (p.rel === 'filho' || p.age < 14 ? 0.3 : 1);
    if (B.chance(dc)) { B.killNpc(p, p.age > 75 ? 'velhice' : B.pick(p.age < 35 ? ['doença', 'acidente'] : ['infarto', 'doença', 'acidente', 'AVC'])); continue; }
    if (p.age > 50 && B.chance(0.3)) p.hea = B.clamp(p.hea - B.rand(1, 5));
    // relações esfriam com o tempo
    const fam = ['mae', 'pai', 'irmao', 'filho', 'avo', 'neto'].includes(p.rel), love = ['namorado', 'noivo', 'conjuge'].includes(p.rel), fr = ['amigo', 'melhoramigo'].includes(p.rel);
    if (fam || love || fr) {
      let dec = fam ? (a < 18 ? B.rand(-2, 1) : B.rand(-1, 2)) : love ? B.rand(0, 3) : B.rand(0, 4);
      if (B.trait('carismatico') && dec > 0) dec--;
      if (fam && p.bond < 35) dec -= 1; // família sempre puxa de volta
      p.bond = B.clamp(p.bond - dec);
    }
  }
  // atributos
  // saúde tende a um "teto natural" que cai com a idade; doenças e escolhas afastam você dele
  const cap = B.healthCap(a);
  let dh = Math.round((cap - me.hea) * (me.hea < cap ? 0.16 : 0.12)) + B.rand(-1, 1);
  if (a > 85) dh -= B.rand(0, 3);
  G.fit = Math.floor((G.fit || 0) * 0.6);
  B.stat('hea', dh);
  if (a <= 16) B.stat('look', B.rand(-3, 4));
  else if (a > 35 && B.chance(0.5)) B.stat('look', -B.rand(1, a > 60 ? 3 : 2));
  if (a < 18) B.stat('int', B.rand(0, B.trait('genio') ? 4 : 2));
  else if (a > 70 && B.chance(0.4)) B.stat('int', -B.rand(1, 3));
  // humor tende ao equilíbrio (~62), com uma pitada de acaso
  const hapT = 62 + (B.trait('otimista') ? 8 : 0) - (B.trait('ansioso') ? 6 : 0);
  B.stat('hap', Math.round((hapT - me.hap) * 0.18) + B.rand(-2, 2));
  if (B.trait('preguicoso')) B.stat('hap', 1);
  // aniversários marcantes
  if (a === 18) { B.log(`Você completou 18 anos! Agora é maior de idade. 🎉`, 'big'); B.memory('Fez 18 anos', '🎂'); }
  if (a === 30) B.log('Chegou aos 30. As costas já começaram a reclamar.');
  if (a === 40) B.log('40 anos! Dizem que a vida começa agora.');
  if (a === 60) B.log('60 anos! Bem-vind' + B.o() + ' à melhor idade.');
  if (a === 100) { B.log('100 ANOS! Você virou notícia no jornal local! 🎂', 'big good'); B.memory('Virou centenári' + B.o(), '💯'); }
}, 10);

// morte natural depois de tudo
B.on('year', G => {
  if (G.dead) return;
  if (G.me.hea <= 0) {
    const worst = G.dis.map(d => B.DISEASES[d.id]).filter(d => d && d.hit >= 3 && !/^(artrite|hérnia|osteoporose)/.test(d.name)).sort((x, y) => y.hit - x.hit)[0];
    return B.die(worst ? 'complicações de ' + worst.name : G.me.age > 75 ? 'velhice' : 'saúde debilitada');
  }
  if (B.chance(B.deathChance(G.me.age, G.me.hea))) B.die(B.deathCause());
}, 95);

B.ageUp = () => {
  const G = B.G;
  if (!G || G.dead || G._queue.length) return false;
  G.yrPrev = { workHard: !!(G.yr && G.yr.workHard), studied: !!(G.yr && G.yr.studied) }; // o que se fez no ano que acabou (os hooks rodam já com G.yr zerado)
  G.yr = { acts: {} };
  G._deltas = {};
  G.me.age++;
  G.year++;
  const crise = G.flags.w_crise === G.year - 1;
  G.infl = B.randf(0.02, crise ? 0.07 : 0.045); // inflação do ano: 2% a 4,5% (média ~3,25%), até 7% depois de uma crise (a renda fixa acompanha)
  G.cpi *= 1 + G.infl;
  G.log.push({ age: G.me.age, year: G.year, items: [] });
  B.run('year');
  B.run('afterYear');
  B.recordHist();
  if (G.log.length > 140) G.log.splice(1, G.log.length - 140);
  B.save();
  return true;
};

// ---------- legado: continuar como filho ----------
B.inheritance = G => {
  const nw = Math.max(0, B.netWorth(G));
  const kids = G.npcs.filter(p => p.alive && p.rel === 'filho');
  const sp = G.npcs.find(p => p.alive && p.rel === 'conjuge');
  const tax = 0.08;
  const total = nw * (1 - tax);
  const shares = kids.length + (sp ? 1 : 0);
  return { total, perKid: shares ? total / shares : 0, kids, sp };
};
// parte de cada um no espólio: sem testamento, divisão igual entre filhos e cônjuge; com testamento, ele só vale
// para a parte disponível (metade) e a outra metade (a legítima) segue a divisão legal
B.inheritShare = (G, id, inh = B.inheritance(G), heir = B.heirOf(G)) => {
  const shares = inh.kids.length + (inh.sp ? 1 : 0);
  if (!heir) return shares ? inh.total / shares : 0;
  if (!shares) return heir === id ? inh.total : 0; // sem herdeiros necessários: o testamento vale para tudo
  const legal = inh.kids.some(k => k.id === id) || (inh.sp && inh.sp.id === id);
  return (legal ? inh.total * 0.5 / shares : 0) + (heir === id ? inh.total * 0.5 : 0);
};
// herdeiro do testamento ainda válido (vivo); 'gato' é o testamento de brincadeira do evento
B.heirOf = G => { const h = G && G.flags && G.flags.heir; if (!h) return null; if (h === 'gato') return h; const p = G.npcs.find(x => x.id === h); return p && p.alive ? h : null; };

// árvore da nova geração: cada parente vivo ganha o papel certo em relação ao herdeiro
// (antes os filhos do herdeiro, o outro genitor, avós e tios sumiam e o cônjuge do falecido virava pai/mãe)
const LOVE_KEYS = ['married', 'together', 'prenup', 'cheating', 'rlInlaws', 'rlInlawOf', 'livesWith', 'rlVows', 'parentId', 'rlBaby'];
B.legacyTree = (old, G, kid, inh, heir) => {
  const seen = new Set();
  const bring = (p, rel, extra) => {
    if (!p || seen.has(p.id)) return null; seen.add(p.id);
    const q = Object.assign({}, p, { rel }, extra || {});
    for (const k of LOVE_KEYS) delete q[k];
    G.npcs.push(q); return q;
  };
  const alive = rels => old.npcs.filter(p => p.alive && [].concat(rels).includes(p.rel));
  const sp = inh.sp;
  const spShare = sp ? B.inheritShare(old, sp.id, inh, heir) : 0;
  // o outro genitor (vivo ou falecido), registrado no nascimento
  const op = kid.otherParent ? old.npcs.find(p => p.id === kid.otherParent) : null;
  if (op) bring(op, op.g === 'f' ? 'mae' : 'pai', op.alive ? { bond: op === sp ? B.rand(50, 90) : B.rand(35, 80) } : {});
  // cônjuge do falecido que não é o genitor vira padrasto/madrasta (sem registro, vira pai/mãe só se a idade permitir)
  if (sp && sp !== op) {
    const asParent = !kid.otherParent && sp.age - kid.age >= 14;
    bring(sp, asParent ? (sp.g === 'f' ? 'mae' : 'pai') : 'padrasto', { bond: asParent ? B.rand(50, 90) : B.rand(30, 75) });
  }
  // o dinheiro do NPC fica na base do cpiAt dele (B.onNpcDeath corrige pela inflação); a parte do espólio está em valor corrente
  if (sp) B.npcCash(G.npcs.find(p => p.id === sp.id), spShare, old.cpi);
  // irmãos (meio-irmãos quando o outro genitor é diferente)
  for (const p of alive('filho')) if (p.id !== kid.id) {
    const q = bring(p, 'irmao', (kid.otherParent && p.otherParent && p.otherParent !== kid.otherParent) ? { rlHalf: true } : {});
    const gs = p.kdSpouse ? old.npcs.find(x => x.id === p.kdSpouse && x.alive && x.rel === 'genro') : null;
    if (q && p.married) q.married = true; // casamento do irmão não some na troca de geração (senão "casa" de novo com outra pessoa)
    if (q && gs) bring(gs, 'cunhado', { cunhadoOf: p.id }); else if (q) delete q.kdSpouse;
  }
  // netos do falecido: os do herdeiro viram filhos; os dos irmãos, sobrinhos
  let nk = 0;
  for (const p of alive('neto')) {
    // neto sem registro do genitor (saves antigos): não dá para saber de quem é, então fica com o herdeiro (se a idade permitir)
    const mine = p.parentId ? p.parentId === kid.id : true;
    if (mine && kid.age - p.age >= 14) { if (bring(p, 'filho', { bond: Math.max(p.bond || 0, B.rand(65, 95)) })) nk++; }
    else bring(p, 'sobrinho', p.parentId ? { ofSib: p.parentId } : {}); // ofSib: de qual irmão é filho (linha de sucessão real)
  }
  // família do falecido sobe uma geração
  for (const p of alive(['mae', 'pai'])) if (!p.away) bring(p, 'avo');
  for (const p of alive(['irmao', 'cunhado'])) bring(p, 'tio');
  for (const p of alive('sobrinho')) bring(p, 'primo');
  // pais do genitor (sogros do falecido) são avós do herdeiro
  if (op) for (const p of alive('sogro')) if (p.rlInlawOf === op.id) bring(p, 'avo');
  for (const p of alive('pet')) bring(p, 'pet');
  // herdeiro casado continua casado
  if (kid.married && kid.age >= 18) {
    const o = G.me.orient, g = o === 'g' ? kid.g : o === 'b' ? (B.chance(0.5) ? 'm' : 'f') : (kid.g === 'f' ? 'm' : 'f');
    const s = B.newNpc({ rel: 'conjuge', g, age: B.clamp(kid.age + B.rand(-5, 5), 18, 99), bond: B.rand(60, 88) });
    s.married = Math.max(18, kid.age - B.rand(1, Math.max(1, kid.age - 20))); s.together = kid.age - s.married + 1; s.rlInlaws = true;
    for (const p of G.npcs) if (p.rel === 'filho' && !p.otherParent && p.age <= kid.age - s.married) p.otherParent = s.id;
  }
  if (nk) G.flags.kids = nk;
};
// herdeiro adulto: diploma real ou matrícula em andamento (o curso que o kids2 registrou na vida anterior)
B.legacyStudy = (G, kid) => {
  const d = kid.kd, f = d && d.facul, m = f && B.majorDef(f.m), e = G.edu;
  if (!m) return;
  e.majors = e.majors || [];
  const pub = f.pay === 'pub', Sc = B.sys.school;
  const fora = G.country !== 'BR';
  const uni = f.tech ? (fora ? `Escola Técnica ${B.deCid(G.city)}` : `${B.pick(['SENAI', 'SENAC', 'Instituto Federal', 'ETEC Bobo'])} ${G.city}`) : pub ? (fora ? `Universidade ${B.deCid(G.city)}` : `Universidade Federal ${B.deCid(G.city)}`) : (Sc && Sc.schoolName ? Sc.schoolName('facul', true) : 'Universidade Bobo-Paulista');
  if (d.formou) {
    e.level = Math.max(e.level || 0, f.tech ? 3 : 4);
    if (!e.majors.includes(m.id)) e.majors.push(m.id);
    e.degrees.push(f.tech ? m.name : `${m.name} (${uni})`);
    return;
  }
  const yrs = m.yrs || (f.tech ? 2 : 4);
  e.stage = f.tech ? 'tecnico' : 'facul'; e.major = m.id; e.year = B.clamp(G.year - f.y0, 0, yrs - 1); e.cost = m.cost;
  e.public = pub; e.scholar = false; e.payer = pub ? null : f.pay === 'priv' ? 'eu' : 'fies'; e.school = uni;
  e.grade = B.clamp(50 + ((G.me.int || 50) - 50) / 2);
  if (f.pay === 'fies' && e.year > 0) e.loan = (e.loan || 0) + B.price(m.cost) * e.year;
};
// herdeiro adulto: herda a profissão que já tinha (e a formação que ela exige)
B.legacyCareer = (G, kid) => {
  const t = kid.job || '';
  const L = B.ladderOf(t);
  // aposentado (ou idoso sem carreira, ou com 70+): aposentadoria pelo último cargo conhecido, nunca abaixo do mínimo
  if (kid.age >= 60 && (/^Aposentad/.test(t) || !L || kid.age >= 70)) {
    const sal = L ? L[0].ladder[Math.max(0, L[1])][1] : 0;
    G.flags.retired = true; G.flags.inssYears = 30; G.pension = Math.round(B.clamp(sal * 0.6, 18000, 95000)); return;
  }
  if (!L) return;
  const d = L[0], byAge = Math.min(d.ladder.length - 1, Math.max(0, Math.floor((kid.age - 22) / 9)));
  let lvl = L[1] < 0 ? byAge : Math.max(L[1], Math.min(byAge, L[1] + 1)); // título antigo congelado no 1º degrau sobe um pouco com a idade
  const r = d.req || {}, e = G.edu, need = r.edu || 0;
  e.level = Math.max(e.level || 2, need); e.majors = e.majors || [];
  // o diploma de verdade já serve para o cargo? então não inventa outro (só a pós, se o cargo exigir)
  const real = need >= 3 ? e.majors.map(B.majorDef).find(m => m && (!r.major || r.major.includes(m.id)) && (need === 3 || B.MAJORS.includes(m))) : null;
  if (real && need >= 5) { e.degrees.push(`Mestrado em ${real.name}`); if (need >= 6) e.degrees.push(`Doutorado em ${real.name}`); }
  if (need >= 3 && !real) {
    const pool = need === 3 ? B.TECH : B.MAJORS;
    const m = (r.major && r.major.map(B.majorDef).find(Boolean)) || B.pick(pool);
    if (m) {
      e.majors.push(m.id);
      e.degrees.push(need === 3 ? m.name : `${m.name} (Universidade Federal ${B.deCid(G.city)})`);
      if (need >= 5) e.degrees.push(`Mestrado em ${m.name}`);
      if (need >= 6) e.degrees.push(`Doutorado em ${m.name}`);
    }
  }
  if (/advogad|socio_escrit/.test(d.id)) G.flags.oab = true;
  if (r.license) G.licenses[r.license] = G.year;
  if (d.concurso) G.flags.servidor = true;
  if (B.sys.career && B.sys.career.check(d).length) return; // algo não bate: melhor sem emprego do que incoerente
  const yrs = B.clamp(kid.age - 21, 1, 40);
  G.job = { id: d.id, lvl, perf: 60, yrs: Math.min(yrs, 2 + lvl * 4), yrsLvl: 1, raise: 0 };
  G.jobsHad.push(d.id);
  G.flags.inssYears = yrs; G.flags.salN = yrs; G.flags.salSum = d.ladder[lvl][1] * yrs; G.flags.salReal = 1; // média do INSS em reais de hoje
  const boss = B.newNpc({ rel: 'chefe', age: B.rand(30, 60), bond: B.rand(40, 65) }); boss.job = 'Chefe';
};
// uma vez só por ofício: quem era (q: "seu pai"), com maiúscula (Q) e com preposição (da)
B.deCasa = k => {
  const G = B.G, h = G && G.ofp && G.ofp[k]; if (!h || h.u) return null; h.u = G.year;
  const f = h.g === 'f', q = (f ? 'sua ' : 'seu ') + (h.ge === 2 ? (f ? 'avó' : 'avô') : f ? 'mãe' : 'pai');
  return Object.assign({}, h, { q, Q: q[0].toUpperCase() + q.slice(1), da: (f ? 'da ' : 'do ') + q, e: f ? 'ela' : 'ele', fi: h.ge === 2 ? B.g('neto', 'neta') : B.g('filho', 'filha') });
};
B.continueAs = kidId => {
  const old = B.G;
  const kid = old.npcs.find(p => p.id === kidId);
  if (!kid) return null;
  const inh = B.inheritance(old);
  let oldProf = null; try { oldProf = B.screens && B.screens.lastProfession ? B.screens.lastProfession(old) : null; } catch (e) { oldProf = null; } // ainda com B.G = vida que acabou
  if (oldProf === '—') oldProf = null;
  const famW = Math.max(0, B.netWorth(old)) / (old.cpi || 1); // riqueza da família em reais de hoje
  const heir = B.heirOf(old); // herdeiro do testamento que já morreu não vale: volta a divisão legal
  let money = B.inheritShare(old, kid.id, inh, heir); // testamento só vale para a metade disponível
  const share0 = money;
  // imóveis herdados vão em espécie e saem da parte em dinheiro (antes eram contados duas vezes: no netWorth e copiados)
  let homes = (inh.kids.length <= 1 || heir === kid.id) ? old.assets.filter(a => a.kind === 'casa') : [];
  const eqOf = h => Math.max(0, (h.value || 0) - (B.sys.assets && B.sys.assets.payoff ? B.sys.assets.payoff(h) : (h.loan || 0))) * 0.92;
  // espólio endividado (ou parte menor que os imóveis): vende do mais barato ao mais caro até a parte do herdeiro cobrir o que fica
  const soldHomes = [];
  homes = homes.slice().sort((a, b) => eqOf(a) - eqOf(b));
  while (homes.length && homes.reduce((s, h) => s + eqOf(h), 0) > money + 1) soldHomes.push(homes.shift());
  const homeEq = homes.reduce((s, h) => s + eqOf(h), 0);
  money = Math.max(0, money - homeEq);
  // dinheiro dado em vida (B.npcCash guarda na base do cpiAt do filho) continua sendo dele
  const gift = Math.max(0, Math.round((kid.money || 0) * Math.max(1, (old.cpi || 1) / (kid.cpiAt || 1))));
  const G = B.freshState();
  B.G = G;
  G.gen = (old.gen || 1) + 1;
  G.year = old.year; G.birthYear = old.year - kid.age; G.country = old.country; G.city = old.city; G.cpi = old.cpi; G.cls = old.cls;
  const CLS_ORD = ['pobre', 'media', 'rica', 'milionaria'], clsW = famW >= 2e7 ? 'milionaria' : famW >= 1.5e6 ? 'rica' : famW >= 1.5e5 ? 'media' : 'pobre';
  if (CLS_ORD.indexOf(clsW) > CLS_ORD.indexOf(G.cls)) G.cls = clsW; // cresceu com o padrão que a família tinha de verdade
  G.dynasty = Object.assign({}, old.dynasty || { name: old.me.last, founder: B.name(old.me), lives: [] });
  G.dynasty.lives = (old.dynasty?.lives || []).concat([{ name: B.name(old.me), born: old.birthYear, died: old.year, age: old.me.age, title: old._title || '', nw: B.netWorth(old), cpi: old.cpi || 1, icon: old._titleIcon || '🪦' }]);
  G.me = {
    id: 'me', first: kid.first, last: kid.last || old.me.last, g: kid.g, age: kid.age, alive: true,
    hap: B.rand(50, 80), hea: B.clamp(kid.hea || 80), int: B.clamp(kid.int), look: B.clamp(kid.look), av: kid.av,
    traits: B.rollTraits(2), orient: B.pickW([{ k: 'h', w: 86 }, { k: 'g', w: 7 }, { k: 'b', w: 7 }]).k, birth: { d: B.rand(1, 28), m: B.rand(1, 12) }
  };
  G.me.sign = B.zodiac(G.me.birth.d, G.me.birth.m);
  G.money = Math.round(money) + gift;
  // menor de idade não gasta a herança: fica com os responsáveis (poupança da infância) e é entregue aos 18
  if (kid.age < 18 && G.money > 0) { const keep = Math.min(G.money, B.price(500)); G.kidSave = G.money - keep; G.money = keep; G.flags.kidSaveHer = G.kidSave / (G.cpi || 1); }
  // árvore: velho jogador vira pai/mãe falecido (com a profissão que teve de verdade)
  const parentOld = B.person({ rel: old.me.g === 'f' ? 'mae' : 'pai', g: old.me.g, first: old.me.first, last: old.me.last, age: old.me.age, av: old.me.av, bond: kid.bond, job: oldProf });
  parentOld.alive = false; parentOld.deathAge = old.me.age; parentOld.cause = old.dead ? old.dead.cause : '';
  G.npcs.push(parentOld);
  B.legacyTree(old, G, kid, inh, heir);
  // casa herdada
  if (homes.length) {
    homes.forEach(h => G.assets.push(Object.assign({}, h, { loan: h.loan || 0 })));
    if (G.me.age >= 18) { const h0 = homes.find(h => !h.tenant) || homes[0]; G.home = h0.uid; const mine = G.assets.find(a => a.uid === h0.uid); if (mine) mine.tenant = false; }
  }
  // apartamento dado de presente em vida (kids2): era só do filho, fora do espólio, e continua com ele
  const kh = kid.kdHome && kid.kdHome.value > 0 ? kid.kdHome : null;
  if (kh) {
    const it = B.addItem({ kind: 'casa', name: kh.name || 'Apartamento 2 quartos', icon: '🏢', value: Math.round(kh.value * Math.max(1, (old.cpi || 1) / (kh.cpiAt || old.cpi || 1))), price: kh.value, cond: 85, cat: 'apto', addr: kh.addr || '' });
    if (G.me.age >= 18 && !G.home) G.home = it.uid;
  }
  if (kid.age >= 18) { G.edu.level = 2; G.edu.stage = 'done'; G.edu.degrees = ['Ensino Fundamental', 'Ensino Médio']; B.legacyStudy(G, kid); B.legacyCareer(G, kid); }
  B.log(`Você é ${B.name(G.me)}, ${B.relName({ g: kid.g, rel: 'filho' }).toLowerCase()} de ${B.name(old.me)}. Geração ${G.gen} da família ${G.dynasty.name}.`, 'big');
  const herd = Math.round(money), menor = G.kidSave ? ' Como você ainda é menor de idade, a herança fica com seus responsáveis até os 18.' : '';
  const what = [herd > 0 ? B.fmt(herd) : '', homes.length ? (homes.length === 1 ? (homes[0].si ? 'o sítio da família' : 'o imóvel da família') : `${homes.length} imóveis`) : ''].filter(Boolean).join(' e ');
  if (heir === 'gato') { const gt = old.npcs.find(p => p.alive && p.rel === 'pet' && p.species === 'Gato'); B.log(`O testamento mandou a parte disponível (metade de tudo${inh.total > 0 ? ', ' + B.fmt(inh.total * 0.5) : ''}) para ${gt ? B.gp(gt, 'o gato ', 'a gata ') + B.first(gt) : 'um gato'}, que agora tem advogado, mordomo e sachê importado. A outra metade seguiu a lei${what ? ': você herdou ' + what : ''}. Que climão.${what ? menor : ''}`, 'bad'); }
  else if (heir && heir !== kid.id) B.log(`O testamento deixou a parte disponível (metade da herança) para outra pessoa. A outra metade é dos herdeiros por lei${what ? ': você herdou ' + what : ''}. Que climão.${what ? menor : ''}`, 'bad');
  else if (heir === kid.id && what) B.log(`O testamento te deixou a parte disponível, e a lei garantiu a sua parte do resto: você herdou ${what}.${menor}`, 'good');
  else if (what) B.log(`Você herdou ${what}.${menor}`, 'good');
  const deve = (old.money || 0) < 0 || !!old.debt || !!(old.loan && old.loan.left > 0), vend = soldHomes.filter(h => !h.si), fica = inh.sp && G.npcs.find(p => p.id === inh.sp.id && p.alive), casas = old.assets.filter(a => a.kind === 'casa' && !a.si && !G.assets.some(x => x.uid === a.uid));
  if (vend.length && (deve || !fica)) B.log(`${deve ? 'Para pagar as dívidas do espólio' : 'Para a conta da divisão fechar'}, a família vendeu ${vend.length === 1 ? 'o imóvel (' + vend[0].name + ')' : vend.length + ' imóveis'}. ${share0 > 0 ? 'O que sobrou foi dividido.' : 'Não sobrou nada.'}`, 'bad');
  else if (casas.length && fica && !deve) B.log(`${B.gp(fica, 'Seu ', 'Sua ')}${B.relName(fica).toLowerCase()} ficou com ${casas.length === 1 ? 'o imóvel da família (' + casas[0].name + ')' : 'os ' + casas.length + ' imóveis da família'}.${herd > 0 ? ` A sua parte ${casas.length === 1 ? 'nele' : 'neles'} veio em dinheiro.` : ''}`);
  { const m = herd > 0 ? old.assets.filter(a => a.kind !== 'casa' && a.name && (a.value || 0) > B.price(3000) && !(a.kind === 'carro' && old.me.age - (a.bought || 0) >= 20)).sort((a, b) => b.value - a.value) : []; if (m.length) B.log(`Na partilha, ${m.length === 1 ? 'um bem virou' : m.length + ' bens viraram'} dinheiro: ${m.slice(0, 2).map(a => '“' + a.name + '”').join(m.length === 2 ? ' e ' : ', ')}${m.length > 2 ? ' e o resto' : ''}. O valor já entrou na sua parte.`); }
  if (B.netWorth(old) < 0) B.log(`A dívida ${B.gp(old.me, 'do seu pai', 'da sua mãe')} parou no inventário. Conta de quem morre não passa para os filhos.`);
  if (gift > 0) B.log(`O dinheiro que você recebeu em vida continua seu: ${B.fmt(gift)}.`);
  if (kh) B.log(`O apartamento que você ganhou de presente continua seu.`);
  // herdeiro em idade escolar de família rica estuda em escola particular (paga com parte da herança, pelo responsável vivo)
  if (kid.age < 18 && ['rica', 'milionaria'].includes(G.cls)) {
    const tut = G.npcs.filter(p => p.alive && !p.away && ['mae', 'pai'].includes(p.rel)).sort((a, b) => (b.money || 0) - (a.money || 0))[0];
    if (tut) { G.edu.private = true; const fee = B.price(22000) * 1.4 * (18 - kid.age), take = Math.min(G.kidSave || 0, Math.max(0, fee - (tut.money || 0))); G.kidSave = (G.kidSave || 0) - take; tut.money = (tut.money || 0) + take; }
  }
  B.memory('Assumiu o legado da família ' + G.dynasty.name, '🌳');
  G.mode = old.mode || null;
  // o ofício de quem veio antes: na primeira vez do herdeiro no esporte, na música ou na loja, alguém lembra (B.deCasa)
  { const of = {}, a = old.me, q = o => Object.assign({ n: a.first, g: a.g, ge: 1 }, o), S = old.ob, c = S && (S.c || S.ex), mu = (old.career && old.career.music) || (old.mu && old.mu.q), lj = (old.biz || []).filter(b => !b.rv)[0] || (old.em && (old.em.h || []).slice(-1)[0]);
    for (const k in old.ofp || {}) if (old.ofp[k].ge < 2) of[k] = Object.assign({}, old.ofp[k], { ge: 2, u: 0 });
    if (c && c.m) of.ob = q({ m: c.m, md: (S.jg || []).some(j => j.r <= 3) ? 1 : 0 });
    if (mu && mu.genre) of.mu = q({ st: mu.stage || '', gr: mu.genre, ls: [...new Set(((old.mu && old.mu.s) || []).map(x => x.i))].slice(-40) });
    if (lj) of.em = q({ nm: lj.name || lj.n || '' });
    if (Object.keys(of).length) G.ofp = of; }
  B.run('newLife', true, old);
  // herdeiro que já entra casado (aqui ou pelo cônjuge real copiado no kids2): conta o casamento (tela de morte, obituário, conquistas)
  { const sp = G.npcs.find(p => p.rel === 'conjuge'); if (sp && !(G.flags.marriages > 0)) { G.flags.marriages = 1; if (sp.married != null && G.flags.marriedAge == null) G.flags.marriedAge = sp.married; }
    // com quem já entrou de aliança no dedo não pode discordar da orientação sorteada
    const am = sp || G.npcs.find(p => p.alive && ['noivo', 'namorado'].includes(p.rel)); if (am && am.g === G.me.g && G.me.orient === 'h') G.me.orient = 'g'; else if (am && am.g !== G.me.g && G.me.orient === 'g') G.me.orient = 'b'; }
  B.recordHist();
  B.save();
  return G;
};

})();

// ---------- coerência: no máximo um par romântico (eventos simultâneos podiam criar dois) ----------
(function () {
  const B = window.B;
  const RANK = { conjuge: 3, noivo: 2, namorado: 1 };
  B.on('afterYear', G => {
    const ps = G.npcs.filter(p => p.alive && RANK[p.rel]);
    if (ps.length < 2) return;
    ps.sort((a, b) => (RANK[b.rel] - RANK[a.rel]) || ((b.bond || 0) - (a.bond || 0)));
    for (const p of ps.slice(1)) {
      p.rel = 'ex'; p.bond = Math.min(p.bond || 0, 25);
      B.log(`${B.first(p)} descobriu que não era ${B.gp(p, 'o único', 'a única')} na sua vida e terminou tudo.`, 'bad');
    }
  }, 5);
})();

// ---------- poupança da infância: avisos e entrega aos 18 ----------
(function () {
  const B = window.B;
  // quem guarda a poupança: os pais presentes; sem eles, os avós; sem ninguém, os responsáveis (órfão não tem "seus pais")
  const guardioes = G => {
    if (G.royal) return { t: 'A tesouraria do palácio', pl: false };
    const ps = G.npcs.filter(p => p && p.alive && !p.away && (p.rel === 'mae' || p.rel === 'pai'));
    if (ps.length >= 2) return { t: ps.every(p => p.rel === 'mae') ? 'Suas mães' : 'Seus pais', pl: true };
    if (ps.length === 1) return { t: ps[0].rel === 'mae' ? 'Sua mãe' : 'Seu pai', pl: false };
    const av = G.npcs.filter(p => p && p.alive && p.rel === 'avo');
    if (av.length >= 2) return { t: av.every(p => p.g === 'f') ? 'Suas avós' : 'Seus avós', pl: true };
    if (av.length === 1) return { t: av[0].g === 'f' ? 'Sua avó' : 'Seu avô', pl: false };
    return { t: 'Seus responsáveis', pl: true };
  };
  // a poupança dos 18 é herança quando pelo menos metade veio dela (save antigo guarda só true)
  B.kidHer = G => { const h = (G.flags || {}).kidSaveHer; return h === true || !!h && h * (G.cpi || 1) >= (G.kidSave || 0) * 0.5; };
  B.on('afterYear', G => {
    if (G.kidSaveY > 0 && G.me.age >= 18 && G.kidSave > 0) G.kidSaveY = 0; // é entregue logo abaixo
    if (G.me.age < 18) { const x = Math.round(G.money - B.price(G.me.age < 16 ? 3000 : 10000)); if (x > B.price(20000) && !G.flags.kidSaveCh) { G.flags.kidSaveCh = 1; G.flags.kidSaveDito = 0; } if (x > 0) { G.money -= x; G.kidSave = (G.kidSave || 0) + x; G.kidSaveY = (G.kidSaveY || 0) + x; } } // a primeira mudança grande (o bolso cheio que veio da 14.1) sempre é dita. O que passa do bolso de um menor vai para a poupança
    // a poupança vira linha na primeira vez e, depois, só quando a quantia do ano mais que dobra
    if (G.kidSaveY > 0) { const q = guardioes(G), dito = +G.flags.kidSaveDito || 0; if (G.kidSaveY > dito * 2) { B.log(`${q.t} ${q.pl ? 'guardaram' : 'guardou'} ${B.fmt(G.kidSaveY)} na sua poupança.${G.me.age < 18 && !dito ? (G.me.age < 7 || !B.freshPick ? ' Você recebe tudo aos 18.' : B.freshPick('gm_poup', [' Você recebe tudo aos 18.', ' É seu aos 18. Até lá, é só um número bonito.', ' Só dá para mexer aos 18, e você já fez uma lista.', ' Você recebe tudo aos 18. Pediu para ver o dinheiro, e mostraram um papel.', ' Aos 18, é tudo seu. Você perguntou se dava para adiantar um sorvete.'])) : ''}`); G.flags.kidSaveDito = G.kidSaveY; } G.kidSaveY = 0; }
    if (G.me.age >= 18 && G.kidSave > 0) {
      const v = G.kidSave, her = B.kidHer(G); G.kidSave = 0; B._kidRelease = true; try { B.money(v); } finally { B._kidRelease = false; }
      delete G.flags.kidSaveHer;
      if (her) { B.log(`Você fez 18 e a herança que estava com seus responsáveis finalmente é sua: ${B.fmt(v)}! Use com sabedoria (ou não).`, 'good'); }
      else { const q = guardioes(G); B.log(q.t === 'Seus responsáveis' ? `Você fez 18 e recebeu a poupança da infância: ${B.fmt(v)}! Use com sabedoria (ou não).` : `${q.t} te ${q.pl ? 'entregaram' : 'entregou'} a poupança da infância: ${B.fmt(v)}! Use com sabedoria (ou não).`, 'good'); }
      if (v > B.price(50000)) B.memory('Recebeu a poupança da infância: ' + B.fmt(v), '🐷');
    }
    // objetos raros ganhos na infância: aos 18 passam a valer o preço de adulto (antes, vender era coisa dos pais)
    if (G.me.age >= 18) for (const it of G.assets || []) if (it && it.adultValue) { it.value = Math.max(it.value || 0, it.adultValue); delete it.adultValue; }
  }, 3);
})();
