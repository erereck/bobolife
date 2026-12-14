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
B.npcJobRaw = p => {
  if (p.age < 18) return null;
  if (p.age >= 66) return 'Aposentad' + (p.g === 'f' ? 'a' : 'o');
  if (B.chance(0.1)) return 'Desempregad' + (p.g === 'f' ? 'a' : 'o');
  if (B.JOBS.length && B.chance(0.7)) {
    const ok = B.JOBS.filter(j => !j.pt && (j.req?.int || 0) <= p.int + 10);
    if (ok.length) { const j = B.pick(ok); return j.ladder[B.rand(0, Math.min(j.ladder.length - 1, Math.floor((p.age - 18) / 8)))][0]; }
  }
  return B.pick(NPC_JOBS);
};
B.npcJob = p => {
  const t = B.npcJobRaw(p); if (!t) return t;
  const f = p.g === 'f';
  if (t.includes('/')) return t.split('/')[f ? 1 : 0];
  if (t.includes('(a)')) return f ? t.replace(/o\(a\)/g, 'a').replace(/\(a\)/g, 'a') : t.replace(/\(a\)/g, '');
  return f ? B.fem(t) : t;
};
B.person = (o = {}) => {
  const g = o.g || (B.chance(0.5) ? 'm' : 'f');
  const c = o.country || (B.G && B.G.country) || 'BR';
  const p = {
    id: B.uid(), g, first: o.first || B.firstName(g, c), last: o.last ?? B.lastName(c), age: o.age ?? 0, alive: true,
    rel: o.rel || 'conhecido', bond: o.bond ?? B.rand(45, 85), look: o.look ?? B.rand(15, 95), int: o.int ?? B.rand(15, 95),
    hea: o.hea ?? B.rand(60, 100), money: o.money ?? 0, job: o.job, av: o.av || B.avGen(), met: B.G && B.G.me ? B.G.me.age : 0
  };
  if (p.job === undefined) p.job = B.npcJob(p);
  if (o.extra) Object.assign(p, o.extra);
  return p;
};

// ---------- patrimônio ----------
B.netWorth = (G = B.G) => {
  let v = G.money;
  for (const a of G.assets) { v += (a.value || 0); if (a.loan) v -= a.loan; }
  if (G.invest) v += B.sys.money ? B.sys.money.portfolioValue() : 0;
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
  flags: {}, skills: {}, npcs: [], assets: [], home: null, dis: [], record: [], prison: null, job: null, jobsHad: [],
  edu: { stage: 'none', level: 0, year: 0, grade: 60, major: null, school: null, degrees: [], loan: 0, pop: 50 },
  invest: { stocks: {}, crypto: {} }, biz: [], log: [], moments: [], hist: [], evDone: {}, yr: { acts: {} },
  _queue: [], _deltas: {}, dead: null, challenge: null, cls: 'media', lifeEarned: 0, licenses: {}, social: null, career: {}
});

B.newLife = (o = {}) => {
  const G = B.freshState();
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
  const momAge = B.rand(17, 42), dadAge = B.clamp(momAge + B.rand(-4, 9), 17, 60);
  const mom = B.newNpc({ rel: 'mae', g: 'f', age: momAge, last: B.lastName(country), bond: B.rand(55, 95) });
  const single = B.chance(0.12);
  const dad = B.newNpc({ rel: 'pai', g: 'm', age: dadAge, last, bond: single ? B.rand(5, 40) : B.rand(50, 95) });
  [mom, dad].forEach(p => { p.money = B.rand(cls.money[0], cls.money[1]); p.int = B.clamp(p.int + cls.int * 3); });
  if (single) { dad.away = true; dad.bond = B.rand(0, 25); }
  // irmãos mais velhos
  const nSib = B.pickW([{ n: 0, w: 4 }, { n: 1, w: 4 }, { n: 2, w: 2 }, { n: 3, w: 0.6 }]).n;
  for (let i = 0; i < nSib; i++) { const a = B.rand(1, Math.max(1, momAge - 17)); if (a > 0) B.newNpc({ rel: 'irmao', age: Math.min(a, 20), last, av: B.mixAv(mom.av, dad.av), bond: B.rand(35, 85) }); }
  // avós
  const nAvo = B.rand(0, 4);
  for (let i = 0; i < nAvo; i++) { const p = B.newNpc({ rel: 'avo', g: i % 2 ? 'm' : 'f', age: B.rand(Math.max(momAge, dadAge) + 18, Math.max(momAge, dadAge) + 40), bond: B.rand(50, 95) }); p.money = B.rand(cls.money[0], cls.money[1] * 1.5); }
  // você
  const av = B.mixAv(mom.av, dad.av);
  G.me = {
    id: 'me', first: o.first || B.firstName(g, country), last, g, age: 0, alive: true,
    hap: B.rand(60, 100), hea: B.rand(70, 100), int: B.clamp(Math.round((mom.int + dad.int) / 2 + B.rand(-25, 25))), look: B.clamp(Math.round((mom.look + dad.look) / 2 + B.rand(-25, 25))),
    av, traits: o.traits || B.rollTraits(2), orient: o.orient || B.pickW([{ k: 'h', w: 86 }, { k: 'g', w: 7 }, { k: 'b', w: 7 }]).k,
    birth: { d: B.rand(1, 28), m: B.rand(1, 12) }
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
  B.log(`Você nasceu ${B.g('um menino', 'uma menina')} em ${G.city}, ${C.name} ${C.flag}, no dia ${G.me.birth.d}/${G.me.birth.m}/${G.year}.`, 'big');
  B.log(`Seu nome é ${B.name(G.me)}. Signo: ${G.me.sign[0]} ${G.me.sign[1]}.`);
  B.log(`Sua mãe é ${B.name(mom)} (${mom.age} anos, ${mom.job || 'do lar'}).`);
  if (single) B.log(`Seu pai, ${B.name(dad)}, sumiu pra "comprar cigarro" antes de você nascer.`, 'bad');
  else B.log(`Seu pai é ${B.name(dad)} (${dad.age} anos, ${dad.job || 'desempregado'}).`);
  B.log(`Sua família é ${cls.name}.`);
  const sibs = B.npcs('irmao'); if (sibs.length) B.log(`Você tem ${sibs.length === 1 ? '1 irmão(ã)' : sibs.length + ' irmãos'} mais velh${sibs.length === 1 ? 'o(a)' : 'os'}: ${sibs.map(B.first).join(', ')}.`);
  B.log(`Traços de personalidade: ${G.me.traits.map(t => B.TRAITS[t].icon + ' ' + B.TRAITS[t].name).join(', ')}.`);
  B.memory('Nasceu em ' + G.city, '👶');
  B.run('newLife', false, o);
  B.recordHist();
  B.meta.lives = (B.meta.lives || 0) + 1; B.saveMeta();
  B.save();
  return G;
};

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
B.deathCause = () => {
  const G = B.G, a = G.me.age;
  const lethal = G.dis.filter(d => B.DISEASES[d.id] && (B.DISEASES[d.id].lethal || B.DISEASES[d.id].chronic));
  if (lethal.length && B.chance(0.6)) return 'complicações de ' + B.DISEASES[B.pick(lethal).id].name;
  if (a > 85) return B.pick(['velhice', 'velhice', 'causas naturais', 'dormiu e não acordou', 'insuficiência cardíaca']);
  if (a > 60) return B.pick(['infarto', 'AVC', 'causas naturais', 'insuficiência renal', 'pneumonia']);
  return B.pick(['infarto fulminante', 'aneurisma', 'acidente doméstico', 'escorregou no sabonete', 'engasgou com uma azeitona', 'raio (!)']);
};

// ---------- eventos ----------
const res = (v, G, c) => typeof v === 'function' ? v(G, c) : v;
B.wrapChoices = (e, c) => (e.choices || []).filter(ch => !ch.cond || ch.cond(B.G, c)).map(ch => ({
  t: res(ch.t, B.G, c), sub: ch.sub, cls: ch.cls, mini: ch.mini,
  fx: ch.fx ? () => { if (ch.cond) { let ok = false; try { ok = ch.cond(B.G, c); } catch (e) { ok = false; } if (!ok) return { t: 'A situação mudou e essa opção não fazia mais sentido.' }; } return ch.fx(B.G, c); } : null
}));
B.fireEvent = (e, force) => {
  const G = B.G;
  let c = {};
  if (e.setup) { try { c = e.setup(G); } catch (er) { console.error(er); c = null; } if (!c) return false; }
  if (e.once !== false) G.evDone[e.id] = G.me.age;
  try {
    if (e.choices) {
      B.popup({ icon: e.icon, title: res(e.title, G, c) || '', text: res(e.text, G, c), choices: B.wrapChoices(e, c), ev: e.id });
    } else {
      const r = e.fx ? e.fx(G, c) : res(e.text, G, c);
      if (r) { if (typeof r === 'string') B.log(r); else B.log(r.t, r.c || ''); }
    }
  } catch (er) { console.error('evento', e.id, er); }
  return true;
};
B.on('year', G => {
  const age = G.me.age;
  const elig = B.shuffle(B.EVENTS.filter(e => age >= (e.min ?? 0) && age <= (e.max ?? 130) && (e.once === false || G.evDone[e.id] == null) && (!G.prison || e.prison) && (!e.cond || (() => { try { return e.cond(G); } catch (er) { return false; } })())));
  let pop = 0, auto = 0;
  const maxPop = B.meta.settings.fast ? 1 : (age < 5 ? 1 : 2), maxAuto = 3;
  const mult = G.flags.w_pandemia === G.year ? 1.1 : 1;
  for (const e of elig) {
    if (G.dead) break;
    if (e.choices && pop >= maxPop) continue;
    if (!e.choices && auto >= maxAuto) continue;
    if (!B.chance((e.p ?? 0.05) * mult)) continue;
    if (B.fireEvent(e)) { if (e.choices) pop++; else auto++; }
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
    if (p.age === 18 && !p.job) p.job = B.npcJob(p);
    if (p.age === 66 && p.job && !/Aposent/.test(p.job)) p.job = 'Aposentad' + (p.g === 'f' ? 'a' : 'o');
    if (p.away && p.rel === 'pai') { if (B.chance(B.deathChance(p.age, p.hea))) B.killNpc(p, p.age > 75 ? 'velhice' : B.pick(['infarto', 'doença', 'acidente', 'AVC'])); continue; } // ausente: sem convivência, mas envelhece e morre
    const dc = B.deathChance(p.age, p.hea) * (p.rel === 'filho' ? 0.3 : 1);
    if (B.chance(dc)) { B.killNpc(p, p.age > 75 ? 'velhice' : B.pick(['infarto', 'doença', 'acidente', 'AVC'])); continue; }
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
    const worst = G.dis.map(d => B.DISEASES[d.id]).filter(d => d && d.hit >= 3).sort((x, y) => y.hit - x.hit)[0];
    return B.die(worst ? 'complicações de ' + worst.name : G.me.age > 75 ? 'velhice' : 'saúde debilitada');
  }
  if (B.chance(B.deathChance(G.me.age, G.me.hea))) B.die(B.deathCause());
}, 95);

B.ageUp = () => {
  const G = B.G;
  if (!G || G.dead || G._queue.length) return false;
  G.yr = { acts: {} };
  G._deltas = {};
  G.me.age++;
  G.year++;
  const crise = G.flags.w_crise === G.year - 1;
  G.cpi *= 1 + B.randf(0.025, crise ? 0.1 : 0.06);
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
B.continueAs = kidId => {
  const old = B.G;
  const kid = old.npcs.find(p => p.id === kidId);
  if (!kid) return null;
  const inh = B.inheritance(old);
  const heir = old.flags.heir;
  let money = inh.perKid;
  if (heir) money = heir === kid.id ? inh.total : 0;
  const G = B.freshState();
  B.G = G;
  G.gen = (old.gen || 1) + 1;
  G.year = old.year; G.birthYear = old.year - kid.age; G.country = old.country; G.city = old.city; G.cpi = old.cpi; G.cls = old.cls;
  G.dynasty = Object.assign({}, old.dynasty || { name: old.me.last, founder: B.name(old.me), lives: [] });
  G.dynasty.lives = (old.dynasty?.lives || []).concat([{ name: B.name(old.me), born: old.birthYear, died: old.year, age: old.me.age, title: old._title || '', nw: B.netWorth(old), icon: old._titleIcon || '🪦' }]);
  G.me = {
    id: 'me', first: kid.first, last: kid.last || old.me.last, g: kid.g, age: kid.age, alive: true,
    hap: B.rand(50, 80), hea: B.clamp(kid.hea || 80), int: B.clamp(kid.int), look: B.clamp(kid.look), av: kid.av,
    traits: B.rollTraits(2), orient: B.pickW([{ k: 'h', w: 86 }, { k: 'g', w: 7 }, { k: 'b', w: 7 }]).k, birth: { d: B.rand(1, 28), m: B.rand(1, 12) }
  };
  G.me.sign = B.zodiac(G.me.birth.d, G.me.birth.m);
  G.money = Math.round(money);
  // árvore: velho jogador vira pai/mãe falecido
  const parentOld = B.person({ rel: old.me.g === 'f' ? 'mae' : 'pai', g: old.me.g, first: old.me.first, last: old.me.last, age: old.me.age, av: old.me.av, bond: kid.bond });
  parentOld.alive = false; parentOld.deathAge = old.me.age; parentOld.cause = old.dead ? old.dead.cause : '';
  G.npcs.push(parentOld);
  const sp = old.npcs.find(p => p.alive && p.rel === 'conjuge');
  if (sp) { const p = Object.assign({}, sp, { rel: sp.g === 'f' ? 'mae' : 'pai', bond: B.rand(50, 90) }); G.npcs.push(p); }
  old.npcs.filter(p => p.alive && p.rel === 'filho' && p.id !== kid.id).forEach(p => G.npcs.push(Object.assign({}, p, { rel: 'irmao' })));
  old.npcs.filter(p => p.alive && p.rel === 'pet').forEach(p => G.npcs.push(Object.assign({}, p)));
  // casa herdada
  if (inh.kids.length <= 1 || heir === kid.id) {
    const homes = old.assets.filter(a => a.kind === 'casa' && !a.rented);
    homes.forEach(h => G.assets.push(Object.assign({}, h, { loan: h.loan || 0 })));
    if (homes.length && G.me.age >= 18) G.home = homes[0].uid;
  }
  if (kid.age >= 18) { G.edu.level = 2; G.edu.stage = 'done'; G.edu.degrees = ['Ensino Médio']; }
  B.log(`Você é ${B.name(G.me)}, ${B.relName({ g: kid.g, rel: 'filho' }).toLowerCase()} de ${B.name(old.me)}. Geração ${G.gen} da família ${G.dynasty.name}.`, 'big');
  if (money > 0) B.log(`Você herdou ${B.fmt(money)}.`, 'good');
  else if (heir) B.log('Você foi deixad' + B.o() + ' de fora do testamento. Que climão.', 'bad');
  B.memory('Assumiu o legado da família ' + G.dynasty.name, '🌳');
  G.mode = old.mode || null;
  B.run('newLife', true, old);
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
  B.on('afterYear', G => {
    if (G.kidSaveY > 0) { B.log(`Seus pais guardaram ${B.fmt(G.kidSaveY)} na sua poupança. Você recebe tudo aos 18.`); G.kidSaveY = 0; }
    if (G.me.age >= 18 && G.kidSave > 0) {
      const v = G.kidSave; G.kidSave = 0; B._kidRelease = true; try { B.money(v); } finally { B._kidRelease = false; }
      B.log(`Seus pais te entregaram a poupança da infância: ${B.fmt(v)}! Use com sabedoria (ou não).`, 'good');
      if (v > B.price(50000)) B.memory('Recebeu a poupança da infância: ' + B.fmt(v), '🐷');
    }
  }, 3);
})();
