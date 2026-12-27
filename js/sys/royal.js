/* BoboLife — modo de vida "Nascer na realeza": Reino da Bobônia, linha de sucessão, Coroa, decretos e tabloides (prefixo ry_) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const R = B.sys.royal = {};
const UI = () => B.ui;

// ======================= PAÍS FICTÍCIO =======================
const CAPITAL = 'Bobópolis';
if (B.NAMES && !B.NAMES.bo) {
  B.NAMES.bo = {
    m: 'Leopoldo Bartolomeu Maximiliano Frederico Augusto Teodoro Godofredo Sebastião Hildebrando Aristides Rodolfo Gaspar Baltazar Tibúrcio Ludovico Casimiro Anacleto Péricles Fortunato Bonifácio Belmiro Olegário Juvenal Ambrósio Afonso Cassiano Florêncio Clodoveu Lancelote Percival Eustáquio Policarpo Heráclito Inácio Leônidas Otaviano Valdemar Adalberto Ricardo Gervásio'.split(' '),
    f: 'Carlota Amélia Teodora Mafalda Genoveva Adelaide Clotilde Hortênsia Filomena Vitória Guilhermina Josefina Eulália Henriqueta Cunegundes Brunilda Florisbela Marieta Benedita Gertrudes Ermelinda Domitila Januária Escolástica Rosalinda Esmeralda Olímpia Celestina Margarida Leonor Constança Antonieta Ofélia Matilde Eleonora Berenice Valquíria Bernardete Iolanda Petúnia'.split(' '),
    l: 'Purpurino Pompeu Veludo Arminho Lantejoula Brasão Monóculo Trombeta Castelão Plumas Bordado Cetim Damasco Filigrana Candelabro Tapeçaria Brocado Rendado Dourado Carrilhão Bibelô Pergaminho Sinete Tiara Medalhão Cristaleira'.split(' ')
  };
}
if (B.COUNTRIES && !B.COUNTRIES.BO) {
  B.COUNTRIES.BO = { name: 'Reino da Bobônia', flag: '🏰', lang: 'bo', w: 0.15, cities: [CAPITAL, 'Vila Pomposa', 'Porto Purpurina', 'São Monóculo', 'Ducado de Cima', 'Ducado de Baixo', 'Lagoa dos Pombos', 'Pedra Coroada', 'Vale do Chá das Cinco', 'Monte Veludo'] };
}
B.MODES.push({ id: 'royal', icon: '👑', n: 'Nascer na realeza', d: 'Nasça na família real do fictício Reino da Bobônia: palácio, protocolo, tabloides, decretos absurdos e uma coroa de 3 kg esperando por você (talvez).' });

// ======================= UTILIDADES =======================
const FAM = ['heir', 'monarch', 'emerito', 'renunciou'];
const W = (G, m, f) => (G && G.me && G.me.g === 'f' ? f : m);
const ROM = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const roman = n => { n = Math.max(1, Math.min(39, Math.round(n) || 1)); let s = ''; for (const [v, r] of ROM) while (n >= v) { s += r; n -= v; } return s; };
const cp = v => B.clamp(Math.round(v));
const byAge = (a, b) => b.age - a.age;
const npcOf = (G, id) => (id && id !== 'me' ? G.npcs.find(p => p.id === id) : null);
const pos = p => B.gp(p, 'seu', 'sua') + ' ' + B.relName(p).toLowerCase(); // "sua irmã", "seu primo"
const doDa = m => (m && m.g === 'f' ? 'da' : 'do');
const lastN = (arr, n) => arr.slice(Math.max(0, arr.length - n));
// artigos dos países: "aos Estados Unidos", "do Japão", "à França", "de Portugal"
const ART = { BR: 'o', PT: '', US: 'os', AR: 'a', JP: 'o', IT: 'a', FR: 'a', DE: 'a', ES: 'a', MX: 'o', GB: 'o', CA: 'o', AO: '', KR: 'a', AU: 'a', BO: 'o' };
const prep = (k, base) => { const a = ART[k], n = (B.COUNTRIES[k] || {}).name || k; if (a === undefined) return base + ' ' + n; if (base === 'de') return (a ? 'd' + a : 'de') + ' ' + n; return (a === 'o' ? 'ao' : a === 'a' ? 'à' : a === 'os' ? 'aos' : 'a') + ' ' + n; };

R.active = (G = B.G) => !!(G && G.royal && (G.royal.st === 'heir' || G.royal.st === 'monarch'));
R.isMon = (G = B.G) => !!(G && G.royal && G.royal.st === 'monarch');
R.monLabel = m => (m ? `${m.g === 'f' ? 'Rainha' : 'Rei'} ${m.first} ${roman(m.num)}` : '');
R.aheadList = (G = B.G) => ((G.royal && G.royal.ahead) || []).map(id => npcOf(G, id)).filter(p => p && p.alive && !p.ryOut);
R.rank = (G = B.G) => (G.royal && G.royal.st === 'heir' ? R.aheadList(G).length + 1 : 0);
R.heirLine = (G = B.G) => { const ok = rel => G.npcs.filter(p => p.alive && p.rel === rel && !p.ryOut && !p.ryAbd).sort(byAge); return ok('filho').concat(ok('irmao')); };

R.statusTitle = (G = B.G) => {
  const r = G.royal; if (!r) return null;
  if (r.st === 'monarch') return W(G, 'Rei', 'Rainha') + ' da Bobônia';
  if (r.st === 'heir') { const k = R.rank(G); return k === 1 ? W(G, 'Príncipe herdeiro', 'Princesa herdeira') : `${W(G, 'Príncipe', 'Princesa')} · ${k}${W(G, 'º', 'ª')} na linha`; }
  if (r.st === 'emerito') return W(G, 'Rei emérito', 'Rainha emérita');
  if (r.st === 'renunciou') return r.wasMon ? W(G, 'Ex-rei', 'Ex-rainha') : `${W(G, 'Príncipe', 'Princesa')} (fora da linha)`;
  if (r.st === 'deposto') return r.wasMon ? `${W(G, 'Ex-rei', 'Ex-rainha')} (${W(G, 'deposto', 'deposta')})` : 'Pretendente ao trono';
  return `${W(G, 'Duque', 'Duquesa')} de ${r.duchy || 'Vila Pomposa'}`;
};
R.fullTitle = (G = B.G) => {
  const r = G.royal; if (!r) return '';
  const f = G.me.first, n = roman(r.num || 1);
  if (r.st === 'monarch') return `${W(G, 'Rei', 'Rainha')} ${f} ${n} da Bobônia`;
  if (r.st === 'heir') return `${R.rank(G) === 1 ? W(G, 'Príncipe herdeiro', 'Princesa herdeira') : W(G, 'Príncipe', 'Princesa')} ${f}`;
  if (r.st === 'emerito') return `${W(G, 'Rei emérito', 'Rainha emérita')} ${f} ${n}`;
  if (r.st === 'renunciou') return r.wasMon ? `${W(G, 'Ex-rei', 'Ex-rainha')} ${f} ${n}` : `${W(G, 'Príncipe', 'Princesa')} ${f}`;
  if (r.st === 'deposto') return r.wasMon ? `${W(G, 'Ex-rei', 'Ex-rainha')} ${f} ${n}` : `${f}, pretendente ao trono`;
  return `${W(G, 'Duque', 'Duquesa')} ${f} de ${r.duchy || 'Vila Pomposa'}`;
};
// o subtítulo do topo mostra G.career.special quando não há emprego (veja UI.status)
R.syncTitle = (G = B.G) => {
  const r = G && G.royal; if (!r) return;
  G.career = G.career || {};
  const want = R.statusTitle(G);
  if (!G.career.special || G.career.special === r._sp) G.career.special = want;
  r._sp = want;
};
R.epithet = (G = B.G) => {
  const r = G.royal, f = G.me.g === 'f';
  if (r.st === 'deposto') return f ? 'a Deposta' : 'o Deposto';
  if ((r.reign || 0) <= 1) return f ? 'a Breve' : 'o Breve';
  if (r.decrees >= 8) return f ? 'a Legisladora' : 'o Legislador';
  if (r.pop >= 80) return f ? 'a Bem-Amada' : 'o Bem-Amado';
  if (r.scandals >= 3) return f ? 'a Escandalosa' : 'o Escandaloso';
  if (G.me.age >= 90) return f ? 'a Eterna' : 'o Eterno';
  if (r.pop < 30) return f ? 'a Impopular' : 'o Impopular';
  if (r.exiled >= 3) return 'dos Pombos';
  return f ? 'a Razoável' : 'o Razoável';
};
const popWord = (G, v) => v >= 85 ? W(G, 'Idolatrado', 'Idolatrada') : v >= 65 ? W(G, 'Querido pelo povo', 'Querida pelo povo') : v >= 45 ? W(G, 'Tolerado', 'Tolerada') : v >= 25 ? 'Impopular' : W(G, 'Odiado (cuidado!)', 'Odiada (cuidado!)');
const TAXW = ['Baixíssimos', 'Baixos', 'Normais', 'Altos', 'Escorchantes'];
const blank = house => ({ v: 1, st: 'heir', house, mon: null, ahead: [], names: {}, pop: 60, reign: 0, num: 0, wasMon: false, crowned: null, republic: false, laws: [], decrees: 0, scandals: 0, exiled: 0, pardons: 0, visits: 0, tax: 0, lastRank: 0, full: '', duchy: '', _sp: null });

// cargos dos NPCs da família (re-afirmados todo ano: o envelhecimento troca o "job" aos 18 e aos 66)
const syncNpcs = G => {
  const r = G.royal; if (!r) return;
  const fam = FAM.includes(r.st);
  for (const p of G.npcs) {
    if (!p.alive || p.rel === 'pet') continue;
    if (!p.ryOut && !p.ryJob && p.royal === 'principe' && p.age >= 18) p.ryJob = fam ? B.gp(p, 'Príncipe', 'Princesa') : r.st === 'deposto' ? B.gp(p, 'Ex-príncipe', 'Ex-princesa') : B.gp(p, 'Duque', 'Duquesa') + (r.duchy ? ' de ' + r.duchy : '');
    if (r.st === 'monarch' && p.rel === 'conjuge' && !p.ryJob) p.ryJob = B.gp(p, 'Rei consorte', 'Rainha consorte');
    if (p.ryJob && /consorte/.test(p.ryJob) && p.rel !== 'conjuge' && !['mae', 'pai'].includes(p.rel)) { p.ryJob = null; p.job = null; }
    if (p.ryJob && p.job !== p.ryJob) p.job = p.ryJob;
  }
};
R.sync = G => { syncNpcs(G); R.syncTitle(G); };

// ======================= SUCESSÃO =======================
R.reorder = G => {
  const r = G.royal, mid = r.mon && r.mon.id; if (!mid || mid === 'me') return;
  const kids = G.npcs.filter(p => p.alive && (p.ryParent || p.ofSib) === mid && !p.ryOut).sort(byAge).map(p => p.id);
  r.ahead = kids.concat((r.ahead || []).filter(id => !kids.includes(id) && id !== mid));
};
R.makeMonarchNpc = (G, p, since) => {
  const r = G.royal;
  const num = (r.names[p.first] || 0) + 1; r.names[p.first] = num;
  r.mon = { id: p.id, first: p.first, g: p.g, num, since: since || G.year };
  p.royal = p.g === 'f' ? 'rainha' : 'rei'; p.ryOut = false; p.ryAbd = false;
  p.ryJob = p.job = B.gp(p, 'Rei', 'Rainha') + ' da Bobônia';
  r.ahead = (r.ahead || []).filter(id => id !== p.id);
  R.reorder(G);
};
R.passCrown = G => {
  let next = R.heirLine(G)[0];
  if (!next) {
    next = B.newNpc({ rel: 'primo', g: B.chance(0.5) ? 'm' : 'f', age: B.rand(25, 60), last: G.royal.house, bond: B.rand(30, 60) });
    next.first = B.firstName(next.g, 'BO');
    B.log(`Sem herdeiros diretos, o Conselho Real encontrou ${B.gp(next, 'um primo distante', 'uma prima distante')}: ${B.name(next)}, que vendia ${B.pick(['bijuteria na praia', 'seguro de vida por telefone', 'pastel na feira', 'curso de coach'])} e quase desmaiou com a notícia.`);
  }
  R.makeMonarchNpc(G, next);
  return next;
};
R.crown = (G, prevM, how) => {
  const r = G.royal, me = G.me;
  const num = how === 'restore' && r.wasMon && r.num ? r.num : (r.names[me.first] || 0) + 1; r.names[me.first] = Math.max(num, r.names[me.first] || 0);
  Object.assign(r, { st: 'monarch', num, wasMon: true, crowned: me.age, republic: false, ahead: [] });
  r.mon = { id: 'me', first: me.first, g: me.g, num, since: G.year };
  B.setFlag('ry_crowned');
  const label = `${B.g('Rei', 'Rainha')} ${me.first} ${roman(num)}`;
  B.memory(`Coroad${B.o()} ${label} da Bobônia`, '👑');
  B.fame(8);
  for (const p of G.npcs) if (p.alive && p.consort) { p.consort = false; p.ryJob = p.job = ['mae', 'pai'].includes(p.rel) ? B.gp(p, 'Rei-pai', 'Rainha-mãe') : 'Ex-consorte'; }
  const sp = B.spouse(); if (sp) sp.ryJob = sp.job = B.gp(sp, 'Rei consorte', 'Rainha consorte');
  R.sync(G);
  const intro = how === 'restore' ? 'A monarquia está de volta! ' : prevM ? `O reino se despediu ${doDa(prevM)} ${R.monLabel(prevM)}. ` : '';
  const young = me.age < 16 ? ` Como você só tem ${B.anos(me.age)}, o Conselho Real governa como regente até você crescer. Sua única tarefa: acenar e não morder a coroa.` : '';
  const viva = `Vida longa ${B.g('ao', 'à')} ${label}!`;
  B.popup({
    icon: '👑', title: `Viva ${B.g('o Rei', 'a Rainha')}!`,
    text: `${intro}Os sinos da catedral tocaram 101 vezes e chegou a sua vez: a Coroa da Bobônia (3,2 kg de ouro e uma pedra que ninguém sabe o que é) espera por você. Você será ${label}.${young}`,
    choices: [
      { t: 'Coroação pomposa, com carruagem de ouro', fx: () => { B.fame(5); r.pop = cp(r.pop + 6); B.stat('hap', 15); return { t: `Coroação histórica! A carruagem de ouro atolou numa poça, mas a transmissão cortou bem na hora. ${viva}`, c: 'good big' }; } },
      { t: 'Coroação simples, com churrasco para o povo', fx: () => { r.pop = cp(r.pop + 12); B.stat('karma', 3); B.stat('hap', 10); return { t: `O povo amou a picanha real e cantou o hino de boca cheia. ${viva}`, c: 'good big' }; } },
      { t: 'Recusar a coroa', fx: () => R.abdicate(G, true) }
    ]
  });
};
// verifica se o trono ficou vago (monarca NPC morreu ou abdicou) e anda a fila
R.succession = (G = B.G) => {
  const r = G.royal; if (!r || r.st !== 'heir') return false;
  const m = r.mon, mp = m ? npcOf(G, m.id) : null;
  if (mp && mp.alive && !mp.ryAbd) return false;
  for (const p of G.npcs) if (p.alive && p.consort) { p.consort = false; p.ryJob = p.job = ['mae', 'pai'].includes(p.rel) ? B.gp(p, 'Rei-pai', 'Rainha-mãe') : B.gp(p, 'Rei viúvo', 'Rainha viúva'); }
  const next = R.aheadList(G)[0];
  if (next) {
    R.makeMonarchNpc(G, next);
    B.log(`👑 ${m ? `Depois ${doDa(m)} ${R.monLabel(m)}, ` : ''}${pos(next)} ${next.first} foi coroad${B.gp(next, 'o', 'a')} ${R.monLabel(r.mon)}. Você agora está em ${R.rank(G)}º lugar na linha de sucessão.`);
    return true;
  }
  // preso ou em Marte: não há coroação atrás das grades (nem a 225 milhões de km) — o Conselho segura o trono
  if (G.prison || (B.away && B.away())) {
    if (!r.regency) { r.regency = 1; B.log(`👑 O trono ficou vago e a vez é sua, mas não dá para coroar alguém ${G.prison ? 'atrás das grades' : 'fora do planeta'}. O Conselho Real governa como regente até você voltar.`, 'big'); }
    return false;
  }
  r.regency = 0;
  R.crown(G, m);
  return true;
};
R.abdicate = (G = B.G, forced) => {
  const r = G.royal; if (!r) return null;
  if (r.st === 'monarch') {
    const yrs = r.reign || 0;
    const next = R.passCrown(G);
    r.st = forced ? 'renunciou' : 'emerito'; r.abdAge = G.me.age; r.ahead = [];
    const sp = B.spouse(); if (sp && sp.ryJob) sp.ryJob = sp.job = next.rel === 'filho' ? B.gp(sp, 'Rei-pai', 'Rainha-mãe') : 'Ex-consorte';
    B.memory(yrs ? `Abdicou do trono após ${B.anos(yrs)}` : 'Recusou a coroa (reinou por 11 minutos)', '🏳️');
    R.sync(G);
    const nl = R.monLabel(r.mon), who = `${B.cap(pos(next))} ${next.first}`;
    if (!yrs) return { t: `Você reinou por exatos 11 minutos e devolveu a coroa. ${who} assumiu como ${nl}. Recorde mundial de reinado mais curto!`, c: 'big' };
    return { t: `Você abdicou após ${B.anos(yrs)} de reinado. ${who} agora é ${nl}, e você virou ${forced ? B.g('ex-rei', 'ex-rainha') : B.g('Rei emérito', 'Rainha emérita')}: mesma pose, zero reuniões.`, c: 'big' };
  }
  if (r.st === 'heir') {
    r.st = 'renunciou'; r.ahead = [];
    B.memory('Renunciou à linha de sucessão', '🏳️');
    R.sync(G);
    return { t: 'Você renunciou ao seu lugar na linha de sucessão. Agora dá pra ir à feira sem 14 seguranças atrás.', c: '' };
  }
  return null;
};
R.depose = (G = B.G, fled, pre = '') => {
  const r = G.royal;
  r.st = 'deposto'; r.republic = true; r.mon = null; r.ahead = []; r.depAge = G.me.age;
  B.setFlag('ry_deposed');
  for (const p of G.npcs) if (p.alive && p.ryJob) { p.ryJob = ['rei', 'rainha'].includes(p.royal) ? B.gp(p, 'Ex-rei', 'Ex-rainha') : /consorte|mãe|pai/.test(p.ryJob) ? 'Ex-consorte' : B.gp(p, 'Ex-príncipe', 'Ex-princesa'); p.job = p.ryJob; }
  B.stat('hap', -15);
  B.memory(`Foi ${B.g('deposto', 'deposta')} pela Revolução do Chinelo`, '🩴');
  R.sync(G);
  return {
    t: pre + (fled ? 'Você fugiu de iate para a Ilha dos Pombos levando só a coroa e um pote de pão de queijo. A Bobônia virou república (provisória). Pelo menos os pombos ainda te respeitam.'
      : `O povo invadiu os jardins do palácio de chinelo na mão. Ninguém se machucou, mas você foi ${B.g('deposto', 'deposta')} e a Bobônia virou república (provisória). Você ainda tem seu dinheiro e parte da sua dignidade.`), c: 'bad big'
  };
};
R.revolution = G => {
  const r = G.royal;
  return B.softPop({
    icon: '🔥', title: 'Revolução na Bobônia!',
    text: `Com a sua popularidade em ${r.pop}%, o povo marchou até o palácio com faixas, panelas e chinelos. Muitos chinelos. Eles exigem o fim da monarquia.`,
    choices: [
      { t: 'Discurso emocionado na sacada', fx: () => { if (B.chance(0.3 + (B.trait('carismatico') ? 0.2 : 0) + G.me.int / 400)) { r.pop = cp(r.pop + 20); return { t: 'Você chorou, o povo chorou, até o pombo da sacada chorou. A revolução foi adiada!', c: 'good' }; } return R.depose(G, false, 'O discurso não colou. '); } },
      { t: 'Pão de queijo grátis para todo mundo', fx: () => { const c = B.price(2e6); if (!B.pay(c)) return R.depose(G, false, 'Você não tinha dinheiro nem para o pão de queijo. '); if (B.chance(0.7)) { r.pop = cp(r.pop + 18); return { t: `Você gastou ${B.fmt(c)} em pão de queijo. Ninguém consegue fazer revolução de boca cheia. Crise contornada!`, c: 'good' }; } return R.depose(G, false, 'O povo comeu o pão de queijo todo... e continuou a revolução. '); } },
      { t: 'Fugir de iate para a Ilha dos Pombos', fx: () => R.depose(G, true) }
    ]
  });
};

// ======================= NASCIMENTO REAL =======================
R.birth = G => {
  const C = B.COUNTRIES.BO, me = G.me, house = me.last;
  G.country = 'BO'; G.city = CAPITAL; G.cls = 'milionaria';
  const r = G.royal = blank(house);
  const mom = B.npcs('mae')[0], dad = B.npcs('pai')[0];
  const par = [mom, dad].filter(Boolean);
  if (!par.length) { r.st = 'nobre'; R.sync(G); return; }
  for (const p of par) {
    p.away = false; p.age = Math.max(p.age, B.rand(23, 30)); p.bond = Math.max(p.bond, B.rand(55, 85));
    p.money = B.price(B.rand(60, 250) * 1e6); p.first = B.firstName(p.g, 'BO'); p.royal = p.g === 'f' ? 'rainha' : 'rei';
  }
  if (mom) mom.last = B.lastName('BO');
  if (dad) dad.last = house;
  const monP = par.length > 1 ? B.pick(par) : par[0], cons = par.find(p => p !== monP);
  const num = B.rand(1, 6); r.names[monP.first] = num;
  r.mon = { id: monP.id, first: monP.first, g: monP.g, num, since: G.year - B.rand(1, Math.max(1, monP.age - 20)) };
  monP.ryJob = monP.job = B.gp(monP, 'Rei', 'Rainha') + ' da Bobônia';
  if (cons) { cons.consort = true; cons.ryJob = cons.job = B.gp(cons, 'Rei consorte', 'Rainha consorte'); }
  const oldest = Math.max(...par.map(p => p.age));
  for (const a of B.npcs('avo')) { a.first = B.firstName(a.g, 'BO'); a.last = B.lastName('BO'); a.money = B.price(B.rand(5, 40) * 1e6); a.age = Math.max(a.age, oldest + B.rand(18, 35)); } // os pais envelheceram: os avós acompanham
  const sibs = B.npcs('irmao').sort(byAge);
  for (const s of sibs) { s.first = B.firstName(s.g, 'BO'); s.last = house; s.royal = 'principe'; }
  r.ahead = sibs.map(s => s.id);
  r.pop = B.rand(55, 78);
  r.duchy = B.pick(C.cities.slice(1));
  G.flags.trustFund = B.price(B.rand(3, 8) * 1e6);
  B.fame(B.rand(18, 28));
  const extra = B.shuffle(B.NAMES.bo[me.g === 'f' ? 'f' : 'm'].filter(n => n !== me.first)).slice(0, 3);
  r.full = `${me.first} ${extra.join(' ')} ${B.pick(['de Todos os Santos', 'da Santíssima Paciência', 'de Bobônia e Arredores', 'do Chá das Cinco'])} ${house}`;
  // o diário do nascimento é refeito com pompa
  const blk = G.log[G.log.length - 1]; if (blk) blk.items = [];
  const k = R.rank(G);
  B.log(`🔔 Sinos tocaram em todo o reino! Nasceu ${B.g('o príncipe', 'a princesa')} ${me.first}, no Palácio Real de ${CAPITAL}, ${C.name} ${C.flag}, no dia ${me.birth.d}/${me.birth.m}/${G.year}.`, 'big');
  B.log(`Nome completo, segundo o protocolo: ${r.full}. O cartório precisou de duas folhas.`);
  B.log(`Signo: ${me.sign[0]} ${me.sign[1]}. O astrólogo real garante que é um ótimo signo para reinar.`);
  B.log(`${monP.g === 'f' ? 'Sua mãe' : 'Seu pai'} é ${B.gp(monP, 'o', 'a')} ${R.monLabel(r.mon)}, ${B.gp(monP, 'soberano', 'soberana')} da Bobônia há ${B.anos(Math.max(1, G.year - r.mon.since))}.`);
  if (cons) B.log(`${cons.g === 'f' ? 'Sua mãe' : 'Seu pai'} é ${B.gp(cons, 'o Rei consorte', 'a Rainha consorte')} ${B.name(cons)}, ${B.pick(['que coleciona chapéus ridículos', 'que já confundiu o hino nacional com um jingle de margarina', 'que só aceitou o casamento por causa do bolo', 'que fala com os cavalos do estábulo real'])}.`);
  if (sibs.length) B.log(`À sua frente na linha de sucessão: ${(l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0]))(sibs.map(s => `${B.gp(s, 'o príncipe', 'a princesa')} ${s.first}`))}. Você está em ${k}º lugar na fila do trono.`);
  else B.log(`Você é ${B.g('o primeiro', 'a primeira')} na linha de sucessão: ${B.g('príncipe herdeiro', 'princesa herdeira')}! Sem pressão.`, 'good');
  B.log('A família real é absurdamente rica: o palácio tem 300 quartos, 40 banheiros e nenhum carregador de celular que funcione.');
  B.log(`Traços de personalidade: ${me.traits.map(t => B.TRAITS[t].icon + ' ' + (B.traitName ? B.traitName(t) : B.TRAITS[t].name)).join(', ')}.`);
  B.log('O povo ganhou feriado, e 21 salvas de canhão assustaram todos os pombos da capital.');
  const mo = G.moments.find(x => /^Nasceu em /.test(x.t)); if (mo) { mo.t = `Nasceu ${B.g('príncipe', 'princesa')} no Palácio Real`; mo.icon = '👑'; }
  r.lastRank = k;
  R.sync(G);
};

// ======================= LEGADO (continuar como filho) =======================
R.legacy = (G, old) => {
  const o = old && old.royal; if (!o) return;
  const me = G.me;
  const r = G.royal = blank(o.house || old.me.last);
  r.names = Object.assign({}, o.names || {});
  r.pop = cp((o.pop ?? 50) * 0.5 + 30);
  r.duchy = o.duchy || B.pick(B.COUNTRIES.BO.cities.slice(1));
  const kidOld = old.npcs.find(p => p.rel === 'filho' && p.alive && p.first === me.first && !G.npcs.some(q => q.id === p.id));
  const myId = kidOld ? kidOld.id : null;
  const olderSibs = () => B.npcs('irmao').filter(s => s.age > me.age && !s.ryOut).sort(byAge);
  const relUp = p => (p.rel === 'pai' || p.rel === 'mae' ? 'avo' : p.rel === 'irmao' ? 'tio' : p.rel === 'filho' ? 'irmao' : 'primo');
  const bring = p => { if (!p || !p.alive) return null; const q0 = npcOf(G, p.id); if (q0) return q0; const q = Object.assign({}, p, { rel: relUp(p) }); G.npcs.push(q); return q; };
  for (const p of B.parents()) if (p.ryJob && /consorte/.test(p.ryJob)) { p.consort = false; p.ryJob = p.job = B.gp(p, 'Rei-pai', 'Rainha-mãe'); }
  let crownMe = false;
  if (o.st === 'monarch') {
    const line = [{ id: 'me', age: me.age }].concat(B.npcs('irmao').filter(s => !s.ryOut).map(s => ({ id: s.id, age: s.age }))).sort((a, b) => b.age - a.age || (a.id === 'me' ? -1 : b.id === 'me' ? 1 : 0));
    if (line[0].id === 'me') crownMe = true;
    else { const h = npcOf(G, line[0].id); R.makeMonarchNpc(G, h); r.ahead = olderSibs().filter(s => s.id !== h.id).map(s => s.id); }
  } else if (o.st === 'emerito' || (o.st === 'renunciou' && o.wasMon)) {
    const mid = o.mon && o.mon.id;
    if (mid && mid === myId) {
      Object.assign(r, { st: 'monarch', wasMon: true, num: o.mon.num, reign: Math.max(0, G.year - o.mon.since) });
      r.mon = { id: 'me', first: me.first, g: me.g, num: o.mon.num, since: o.mon.since };
      r.crowned = me.age - r.reign; B.setFlag('ry_crowned');
    } else {
      const m = npcOf(G, mid) || bring(old.npcs.find(p => p.id === mid));
      if (m && m.alive) { r.mon = Object.assign({}, o.mon, { id: m.id }); r.ahead = olderSibs().filter(s => s.id !== m.id).map(s => s.id); }
      else r.ahead = olderSibs().map(s => s.id);
    }
  } else if (o.st === 'heir') {
    const om = o.mon && old.npcs.find(p => p.id === o.mon.id);
    const m = om && om.alive ? bring(om) : null;
    r.mon = m ? Object.assign({}, o.mon, { id: m.id }) : null;
    const ah = (o.ahead || []).map(id => old.npcs.find(p => p.id === id)).filter(p => p && p.alive && !p.ryOut).map(bring).filter(Boolean);
    r.ahead = ah.map(p => p.id).concat(olderSibs().map(s => s.id));
  } else if (o.st === 'deposto') { r.st = 'deposto'; r.republic = true; }
  else r.st = 'nobre';
  for (const p of G.npcs) if (p.alive && p.ofSib && !p.ryParent && npcOf(G, p.ofSib)) { p.ryParent = p.ofSib; if (!p.royal && !p.ryOut) p.royal = 'principe'; } // netos do monarca anterior: filhos do novo monarca/dos tios
  if (r.mon && r.mon.id !== 'me') R.reorder(G);
  const wasHeir = r.st === 'heir';
  if (crownMe) R.crown(G, o.mon);
  else if (wasHeir) R.succession(G);
  r.lastRank = R.rank(G);
  R.sync(G);
  const k = R.rank(G);
  if (crownMe || (wasHeir && r.st === 'monarch')) { /* a coroação já tem popup próprio */ }
  else if (r.st === 'heir') B.log(`👑 Você é ${B.g('o', 'a')} ${R.fullTitle(G)}, em ${k}º lugar na linha de sucessão${r.mon ? ` ${doDa(r.mon)} ${R.monLabel(r.mon)}` : ''}.`);
  else if (r.st === 'monarch') B.log(`👑 Você já reina como ${R.fullTitle(G)} ${r.reign ? 'há ' + B.anos(r.reign) : 'desde este ano'}. O povo nem percebeu a troca de geração.`, 'good');
  else if (r.st === 'deposto') B.log(`Você é pretendente ao trono da antiga monarquia da Bobônia. Na prática, isso garante convites para casamentos chiques e nada mais.`);
  else if (r.st === 'nobre') B.log(`Sua família abriu mão do trono, mas não dos títulos: você é ${B.g('o', 'a')} ${R.fullTitle(G)}.`);
};

B.on('newLife', (G, legacy, o) => {
  if (legacy) return R.legacy(G, o);
  if (G.mode === 'royal') return R.birth(G, o);
  if (G.country === 'BO') B.log(`Você é ${B.g('súdito', 'súdita')} de Sua Majestade, ${B.pick(['o Rei Clodoveu VII', 'a Rainha Genoveva III', 'o Rei Policarpo II', 'a Rainha Florisbela IV'])}. Ou seja: muito feriado e muita fofoca real.`);
}, 15);

// ======================= CICLO ANUAL =======================
B.on('year', G => {
  const r = G.royal; if (!r || G.dead) return;
  const a = G.me.age;
  // novos príncipes: irmãos mais novos e filhos
  if (FAM.includes(r.st)) for (const p of G.npcs) if (p.alive && !p.royal && !p.ryOut && (p.rel === 'irmao' || (['filho', 'neto'].includes(p.rel) && r.st !== 'renunciou') || (p.rel === 'sobrinho' && p.last === r.house))) p.royal = 'principe'; // netos e sobrinhos da casa real também são príncipes (cargo cerimonial, nunca emprego comum)
  // o monarca (quando não é seu pai/mãe) tem filhos que entram na sua frente na fila
  if (r.st === 'heir' && r.mon && r.mon.id !== 'me') {
    const m = npcOf(G, r.mon.id);
    if (m && m.alive && !['mae', 'pai'].includes(m.rel) && m.age >= 22 && m.age <= 45 && B.chance(0.12) && G.npcs.filter(p => p.alive && p.ryParent === m.id).length < 4) {
      const b = B.newNpc({ rel: m.rel === 'irmao' ? 'sobrinho' : 'primo', age: 0, last: r.house, bond: B.rand(40, 70) });
      b.royal = 'principe'; b.ryParent = m.id;
      for (let i = 0; i < 6 && G.npcs.some(q => q !== b && q.alive && q.first === b.first && (q.royal || q.rel === 'irmao')); i++) b.first = B.firstName(b.g, G.country);
      R.reorder(G);
      B.log(`${B.cap(pos(m))}, ${R.monLabel(r.mon)}, teve ${B.gp(b, 'um menino', 'uma menina')}: ${b.first}! O bebê já nasceu na sua frente na linha de sucessão. Você caiu para o ${R.rank(G)}º lugar.`);
      r.lastRank = R.rank(G);
    }
  }
  syncNpcs(G);
  if (R.active(G) && !G.prison && G.job && !G.job.custom && !(B.jobDef(G.job.id) || {}).pt && B.sys.career) { const t = B.jobTitle(); B.sys.career.quit(true); B.log(`O protocolo real não permite bater ponto: você deixou o emprego de ${String(t).toLowerCase()}. Os tabloides adoraram a manchete.`); }
  // popularidade e fama
  if (R.active(G)) {
    let d = Math.round((55 - r.pop) * 0.08) + B.rand(-3, 3);
    if (r.st === 'monarch') d -= (r.tax || 0) * 2;
    if (G.karma >= 75) d += 1; else if (G.karma <= 25) d -= 2;
    if (G.prison) d -= 8;
    r.pop = cp(r.pop + d);
    const floor = r.st === 'monarch' ? 45 : a >= 16 ? 25 : 15;
    if (G.fame < floor) B.fame(Math.min(5, floor - G.fame));
    if (r.pop >= 80 && G.fame < 92) B.fame(2);
  } else if (r.st === 'emerito' && G.fame < 25) B.fame(1);
  // monarca preso não reina (e não recebe a dotação do ano)
  if (r.st === 'monarch' && G.prison) {
    B.log('O Conselho Real decidiu que reinar de dentro de uma cela "não pega bem".', 'bad');
    const res = R.abdicate(G, true); if (res) B.log(res.t, 'bad');
    return;
  }
  // reinado e dotação real (o Tesouro Real paga as despesas de representação; preso não recebe)
  if (G.prison) { /* sem dotação na cadeia */ } else if (r.st === 'monarch') {
    r.reign = (r.reign || 0) + 1;
    B.money(B.price(1500000 * (1 + 0.3 * (r.tax || 0))));
  } else if (r.st === 'heir' && a >= 18) {
    if (!r.dotLog) { r.dotLog = true; B.log(`Você passou a receber a dotação real: ${B.fmt(B.price(200000))} por ano para "despesas de representação" (leia-se: roupas e croissants).`, 'good'); }
    B.money(B.price(200000));
  } else if (r.st === 'emerito') B.money(B.price(400000));
  // morando fora do reino
  if (R.active(G) && G.country !== 'BO' && !G.prison) {
    if (r.st === 'monarch' && a >= 16) {
      const ok = B.softPop({
        icon: '🏰', title: 'O trono está vazio',
        text: `Você está morando em ${G.city} e o Conselho Real avisa: reinar por videochamada não vale.`,
        choices: [
          { t: 'Voltar para a Bobônia', fx: () => { G.country = 'BO'; G.city = CAPITAL; r.pop = cp(r.pop + 3); return { t: 'Você voltou ao palácio. Os pombos da praça fizeram festa.', c: 'good' }; } },
          { t: 'Abdicar e ficar por aqui', fx: () => R.abdicate(G) }
        ]
      });
      if (!ok) r.pop = cp(r.pop - 6);
    } else {
      r.pop = cp(r.pop - 3);
      if (B.chance(0.25)) B.log(`Manchete na Bobônia: "${meT(G)} ${G.me.first} esqueceu que tem um reino?"`);
    }
  }
}, 65);

B.on('afterYear', G => {
  const r = G.royal; if (!r || G.dead) return;
  if (r.st === 'heir') {
    if (R.succession(G)) r.lastRank = R.rank(G); // a própria sucessão já informou a nova posição
    const k = R.rank(G);
    if (k && r.lastRank && k < r.lastRank) B.log(`Você subiu para o ${k}º lugar na linha de sucessão${k === 1 ? ` e agora é ${B.g('o príncipe herdeiro', 'a princesa herdeira')}!` : '.'}`, 'good');
    if (k) r.lastRank = k;
  }
  // depois de abdicar, a coroa segue com seus descendentes
  if ((r.st === 'emerito' || (r.st === 'renunciou' && r.wasMon)) && r.mon) {
    const mp = npcOf(G, r.mon.id);
    if (!mp || !mp.alive) {
      const prev = r.mon;
      const gk = G.npcs.filter(p => p.alive && p.rel === 'neto' && p.parentId === prev.id).sort(byAge)[0];
      const next = gk || R.passCrown(G);
      if (gk) R.makeMonarchNpc(G, gk);
      B.log(`👑 Depois ${doDa(prev)} ${R.monLabel(prev)}, a coroa passou para ${pos(next)} ${next.first}, agora ${R.monLabel(r.mon)}.`);
    }
  }
  if (r.st === 'monarch' && r.pop < 15 && G.me.age >= 16 && B.chance(0.4)) R.revolution(G);
  R.sync(G);
}, 40);

// ======================= AÇÕES DA COROA =======================
const busy = t => ({ t, icon: '⏳' });
const A = {};
A.play = () => {
  if (!B.limit('ry_play', 1)) return busy('Chega de brincar de trono por este ano.');
  B.stat('hap', B.rand(3, 6));
  return { t: B.pick([`Você sentou no trono de verdade com uma coroa de papelão e decretou sorvete no jantar. O decreto foi vetado pela babá.`, 'Você brincou de esconde-esconde nos 300 quartos do palácio. Te acharam dois dias depois, dormindo no armário dos casacos de arminho.', 'Você fez a Guarda Real marchar atrás de você pelo jardim. Eles fingiram que era protocolo.']), icon: '🧸', c: 'good', keep: true };
};
A.wave = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_wave', 2)) return busy('Seu pulso pediu demissão. Chega de acenar este ano.');
  const d = B.rand(1, 4) + (B.trait('carismatico') ? 2 : 0);
  r.pop = cp(r.pop + d); B.stat('hap', 2);
  return { t: B.pick(['Você acenou da carruagem por duas horas. Uma senhora desmaiou de emoção.', 'Você acenou para a multidão e a multidão acenou de volta. Química perfeita.', 'Você acenou com tanta elegância que um poste quase acenou de volta.', 'Você acenou para um grupo de turistas. Eles estavam tirando foto do pombo atrás de você.']) + ` (+${d}% de popularidade)`, icon: '🫡', c: 'good', keep: true };
};
A.speech = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_speech', 1)) return busy('Sua voz precisa descansar. Um discurso por ano.');
  const topic = B.pick(['a importância do chá das cinco', 'o preço do pão de queijo', 'a vitória da seleção nacional de bocha', 'a necessidade de mais feriados', 'os pombos da praça central', 'o sentido da vida (em 3 minutos)']);
  const sc = G.me.int / 2 + (B.trait('carismatico') ? 20 : 0) - (B.trait('timido') ? 15 : 0) + B.rand(-25, 40);
  if (sc >= 55) { const d = B.rand(4, 9); r.pop = cp(r.pop + d); B.fame(1); return { t: `Você discursou da sacada sobre ${topic}. O povo aplaudiu de pé e alguém gritou "${B.g('LINDO', 'LINDA')}!". (+${d}%)`, icon: '🎙️', c: 'good', keep: true }; }
  if (sc >= 30) { const d = B.rand(0, 3); r.pop = cp(r.pop + d); return { t: `Você discursou sobre ${topic}. Discurso ok: metade do povo ouviu, a outra metade foi comprar pipoca. (+${d}%)`, icon: '🎙️', keep: true }; }
  const d = B.rand(3, 8); r.pop = cp(r.pop - d);
  return { t: `${B.pick(['Você chamou a capital pelo nome errado.', 'O microfone pegou você dizendo que o hino é "meio chatinho".', 'Você leu o discurso de cabeça para baixo e só percebeu no fim.'])} O discurso sobre ${topic} virou meme. (-${d}%)`, icon: '🎙️', c: 'bad', keep: true };
};
A.ball = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_ball', 1)) return busy('Um baile real por ano. Os lustres precisam se recuperar.');
  B.stat('hap', B.rand(5, 10)); r.pop = cp(r.pop + B.rand(1, 4));
  if (!B.partner() && G.me.age >= 16 && B.chance(0.35)) {
    const p = R.noble();
    p.rel = 'namorado'; p.together = 0; p.bond = B.rand(55, 80); G.npcs.push(p);
    B.incFlag('partners'); B.memory('Conheceu ' + B.first(p) + ' num baile real', '💃');
    return { t: `No baile real, você valsou a noite inteira com ${B.gp(p, 'o', 'a')} ${p.job}, ${B.first(p)}. Vocês estão namorando! 💃`, icon: '💃', c: 'good', keep: true };
  }
  return { t: B.pick(['O baile real foi um sucesso. Você pisou no pé do embaixador 14 vezes, mas com muita classe.', 'Teve valsa, quadrilha e, no fim, um pagode escondido na cozinha. Melhor baile da década.', 'O bolo de 7 andares desabou no 6º, mas a orquestra continuou tocando. Todo mundo fingiu que era parte do show.']), icon: '💃', c: 'good', keep: true };
};
A.bridge = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_bridge', 1)) return busy('Acabaram as pontes para inaugurar este ano. O reino é pequeno.');
  const name = `Ponte ${R.isMon(G) ? W(G, 'Rei', 'Rainha') : W(G, 'Príncipe', 'Princesa')} ${G.me.first}`;
  if (B.chance(B.trait('azarado') ? 0.45 : 0.22)) { const d = B.rand(4, 9); r.pop = cp(r.pop - d); return { t: `Você cortou a fita da ${name}... e a ponte caiu junto. Ninguém se feriu, só o orgulho do engenheiro e a sua dignidade. (-${d}%)`, icon: '🌉', c: 'bad', keep: true }; }
  const d = B.rand(3, 7); r.pop = cp(r.pop + d);
  return { t: `Você inaugurou a ${name} sobre o Rio Bobo. Ela liga o nada a lugar nenhum, mas é linda. (+${d}%)`, icon: '🌉', c: 'good', keep: true };
};
A.visit = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_visit', 1)) return busy('Uma visita oficial por ano. O avião real está na revisão.');
  const k = B.pick(Object.keys(B.COUNTRIES).filter(x => x !== 'BO' && x !== G.country)), C = B.COUNTRIES[k];
  const lang = { en: 'ingles', es: 'espanhol', ja: 'japones' }[C.lang];
  const sc = B.rand(0, 60) + (lang ? B.skill(lang) / 2 : 15) + G.me.int / 4;
  r.visits = (r.visits || 0) + 1; B.incFlag('trips');
  if (sc >= 40) {
    const d = B.rand(3, 7); r.pop = cp(r.pop + d); B.fame(2); B.stat('hap', 4);
    return { t: `Visita oficial ${prep(k, 'a')} ${C.flag}: ${B.pick([`você foi recebid${B.o()} com banda militar e tapete vermelho (o tapete era de outra cerimônia, mas tudo bem).`, 'você provou a comida típica, elogiou no idioma local e o país inteiro se apaixonou.', `você plantou uma árvore em ${B.pick(C.cities)}. Ela já tem fã-clube.`])} (+${d}%)`, icon: '✈️', c: 'good', keep: true };
  }
  const d = B.rand(2, 6); r.pop = cp(r.pop - d); B.fame(1);
  return { t: `Visita oficial ${prep(k, 'a')} ${C.flag}: ${B.pick(['você confundiu o hino deles com uma música de comercial.', 'você chamou o chefe de Estado pelo nome do cachorro dele. O cachorro gostou; ele, não.', 'você tropeçou na escada do avião em rede internacional e virou figurinha em 40 idiomas.'])} (-${d}%)`, icon: '✈️', c: 'bad', keep: true };
};
A.gossip = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_gossip', 1)) return busy('Os tabloides já têm material seu até o ano que vem.');
  const T = `${R.isMon(G) ? W(G, 'Rei', 'Rainha') : W(G, 'Príncipe', 'Princesa')} ${G.me.first}`;
  const h = B.pick([`"${T} é ${B.g('visto', 'vista')} comprando pastel às 3h da manhã"`, `"${T} tem um tigre de estimação chamado Pudim, diz fonte"`, `"${T} canta sofrência no chuveiro e desafina"`, `"${T} perdeu o cetro numa aposta de dominó"`]);
  r.scandals = (r.scandals || 0) + 1; B.fame(B.rand(3, 6)); B.followers(B.rand(5000, 60000));
  const d = B.rand(-6, 6); r.pop = cp(r.pop + d);
  return { t: `Você mesm${B.o()} plantou a fofoca nos tabloides: ${h}. Virou assunto no reino inteiro. ${d >= 0 ? 'O povo achou divertido.' : 'O povo achou meio cringe.'} (${d >= 0 ? '+' : ''}${d}%)`, icon: '📰', c: d >= 0 ? 'good' : 'bad', keep: true };
};
const REALMS = [['Grão-Ducado de Queijolândia', 'Queijolândia', 'Grão-Duque', 'Grã-Duquesa', 'DE'], ['Principado de Monte Croissant', 'Monte Croissant', 'Príncipe', 'Princesa', 'FR'], ['Arquiducado de Salsichburgo', 'Salsichburgo', 'Arquiduque', 'Arquiduquesa', 'DE'], ['Reino de Pudimburgo', 'Pudimburgo', 'Príncipe', 'Princesa', 'GB'], ['Condado de Tortellini', 'Tortellini', 'Conde', 'Condessa', 'IT'], ['Ducado de Paella del Mar', 'Paella del Mar', 'Duque', 'Duquesa', 'ES'], ['Baronato das Ilhas Bacalhoa', 'Bacalhoa', 'Barão', 'Baronesa', 'PT']];
R.noble = g => {
  const G = B.G, me = G.me;
  const rm = B.pick(REALMS);
  const pg = g || (B.sys.people && B.sys.people.prefG ? B.sys.people.prefG() : (me.g === 'm' ? 'f' : 'm'));
  const p = B.person({ rel: 'conhecido', g: pg, age: me.age < 18 ? B.clamp(me.age + B.rand(-1, 1), 14, 17) : B.clamp(me.age + B.rand(-6, 8), 18, 90), country: B.COUNTRIES[rm[4]] ? rm[4] : 'BR', look: B.rand(30, 95), int: B.rand(20, 95), job: null });
  p.last = 'de ' + rm[1]; p.noble = rm[0];
  p.job = (p.g === 'f' ? rm[3] : rm[2]) + ' de ' + rm[1];
  p.money = B.price(B.rand(5, 80) * 1e6);
  return p;
};
A.arranged = async () => {
  const G = B.G, r = G.royal;
  if (B.spouse()) return { t: `Você já é casad${B.o()}. O protocolo proíbe bigamia (e o seu cônjuge também).`, icon: '💍' };
  if (!B.limit('ry_arranged', 1)) return busy('O Conselho Real só organiza um desfile de pretendentes por ano.');
  const cands = [R.noble(), R.noble(), R.noble()];
  const pt = B.partner();
  const i = await UI().modal({ icon: '💍', title: 'Casamento arranjado', text: `O Conselho Real selecionou três pretendentes de "linhagem impecável". Escolha com o coração (ou com o mapa).${pt ? ` Atenção: ${B.first(pt)} não vai gostar nada disso.` : ''}`, choices: cands.map(c => ({ t: `${c.job}: ${c.first}, ${c.age} anos`, sub: `Aparência ${c.look}% · Inteligência ${c.int}%` })).concat([{ t: 'Recusar todos' }]) });
  if (i == null || i >= cands.length) return { t: 'Você recusou todos os pretendentes. O Conselho Real suspirou em uníssono.', icon: '🙅' };
  const p = cands[i];
  let extra = '';
  if (pt) { if (pt.rel === 'conjuge' && B.sys.people && B.sys.people.divorce) B.sys.people.divorce(pt, true); else pt.rel = 'ex'; B.bond(pt, -30); extra = ` ${B.first(pt)} ficou sabendo pelo jornal e jogou seu porta-retrato pela janela.`; }
  p.rel = 'conjuge'; p.married = G.me.age; p.prenup = true; p.bond = B.rand(40, 75); p.together = 0;
  G.npcs.push(p);
  B.incFlag('marriages'); r.pop = cp(r.pop + 10); B.fame(5); B.stat('hap', B.rand(-3, 14));
  if (R.isMon(G)) p.ryJob = p.job = B.gp(p, 'Rei consorte', 'Rainha consorte');
  B.memory(`Casamento real com ${B.name(p)}`, '💒');
  return { t: `Casamento real! Você se casou com ${B.name(p)} numa catedral lotada. O bolo tinha 9 andares e o reino ganhou feriado.${extra}`, icon: '💒', c: 'good big', confetti: true, keep: true };
};
const DECREES = [
  ['Proibido pagode antes das 10h da manhã', 2], ['Pão de queijo vira patrimônio nacional', 6], ['A semana passa a começar na terça-feira', 5],
  ['Soneca obrigatória de 20 minutos depois do almoço', 5], ['Spoiler de novela dá multa', 3], ['Áudio de mais de 1 minuto no zap vira infração leve', 4],
  ['Pombos ganham direito a voto (só consultivo)', -2], ['Chinelo de dedo passa a ser traje de gala', 3], ['Dia Nacional do Cochilo (feriado)', 6],
  ['Feriado no aniversário do cachorro real', 0], ['Brigadeiro grátis em toda repartição pública', 4], ['Fila de banco ganha música ao vivo', 2],
  ['Quem disser "é rapidinho" e demorar paga uma coxinha', 3], ['Todo guarda-chuva esquecido vira propriedade da Coroa', -4], ['Proibido reclamar do calor acima de 35 graus (todo mundo já sabe)', -1],
  ['Todo mundo deve aplaudir quando o avião pousar', -3], ['Retrato oficial de Vossa Majestade em toda padaria', -5], ['Imposto sobre bocejo em reunião', -6]
];
A.decree = async () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_decree', 2)) return busy('A caneta real está sem tinta até o ano que vem.');
  const opts = B.shuffle(DECREES.filter(d => !r.laws.includes(d[0]))).slice(0, 3);
  if (!opts.length) return { t: 'Você já decretou tudo o que dava. O Diário Oficial pediu férias.', icon: '📜' };
  const i = await UI().modal({ icon: '📜', title: 'Decreto real', text: 'Qual decreto Vossa Majestade vai assinar hoje?', choices: opts.map(o => ({ t: o[0] })).concat([{ t: 'Deixar pra lá' }]) });
  if (i == null || i >= opts.length) return null;
  const [n, bias] = opts[i];
  const d = bias + B.rand(-4, 4);
  r.pop = cp(r.pop + d); r.laws.push(n); if (r.laws.length > 12) r.laws.shift(); r.decrees = (r.decrees || 0) + 1;
  const reac = d >= 0 ? B.pick(['O povo soltou fogos.', 'Viralizou no Bobogram.', 'Até a oposição aplaudiu.', 'A padaria da esquina fez um bolo em sua homenagem.']) : B.pick(['O povo vaiou da janela.', 'Virou meme, e não do jeito bom.', 'Os jornais chamaram de "canetada sem noção".', 'Os pombos protestaram na praça.']);
  return { t: `Decreto assinado: "${n}". ${reac} (${d >= 0 ? '+' : ''}${d}%)`, icon: '📜', c: d >= 0 ? 'good' : 'bad', keep: true };
};
A.pardon = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_pardon', 1)) return busy('Um indulto por ano. Os presídios estão ficando vazios demais.');
  const n = B.rand(12, 300), d = B.rand(-4, 6);
  r.pardons = (r.pardons || 0) + n; r.pop = cp(r.pop + d); B.stat('karma', 3);
  let extra = '';
  if (B.chance(0.15)) { const p = B.newNpc({ rel: 'amigo', age: B.rand(25, 60), bond: B.rand(55, 80) }); p.job = B.gp(p, 'Jardineiro real', 'Jardineira real'); extra = ` Um dos indultados, ${B.name(p)}, virou ${p.job.toLowerCase()} e seu amigo.`; }
  return { t: `Você indultou ${n} presos por bom comportamento (e um papagaio que xingava os guardas).${extra} (${d >= 0 ? '+' : ''}${d}%)`, icon: '🕊️', c: d >= 0 ? 'good' : '', keep: true };
};
A.taxes = async () => {
  const G = B.G, r = G.royal;
  if (B.used('ry_tax')) return busy('Você já mexeu nos impostos este ano. O ministro da Fazenda está tomando calmante.');
  const i = await UI().modal({ icon: '💰', title: 'Impostos do reino', text: `Os impostos estão: ${TAXW[(r.tax || 0) + 2].toLowerCase()}. Mais imposto = mais dinheiro na dotação real e menos amor do povo.`, choices: [{ t: 'Aumentar impostos', sub: 'Dinheiro ↑ · Popularidade ↓' }, { t: 'Baixar impostos', sub: 'Dinheiro ↓ · Popularidade ↑' }, { t: 'Deixar como está' }] });
  if (i == null || i > 1) return null;
  if (i === 0 && r.tax >= 2) return { t: 'Os impostos já estão no máximo. Se subir mais, o povo vai pagar com tampinhas.', icon: '💰' };
  if (i === 1 && r.tax <= -2) return { t: 'Os impostos já estão no mínimo. O Tesouro Real está pagando contas com moedas de chocolate.', icon: '💰' };
  B.limit('ry_tax', 1);
  if (i === 0) { r.tax++; const d = B.rand(5, 9); r.pop = cp(r.pop - d); B.money(B.price(400000)); return { t: `Você aumentou os impostos. O Tesouro Real comemorou; o povo, nem tanto. (-${d}%)`, icon: '💰', c: 'bad', keep: true }; }
  r.tax--; const d = B.rand(5, 9); r.pop = cp(r.pop + d);
  return { t: `Você baixou os impostos. O povo fez carreata de agradecimento buzinando o hino. (+${d}%)`, icon: '💰', c: 'good', keep: true };
};
A.exile = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_exile', 1)) return busy('A balsa para a Ilha dos Pombos só sai uma vez por ano.');
  const en = B.pick(B.npcs('inimigo'));
  r.exiled = (r.exiled || 0) + 1;
  if (en) {
    en.rel = 'conhecido'; en.exiled = true; en.city = 'Ilha dos Pombos'; B.stat('karma', -3);
    const d = B.rand(-3, 5); r.pop = cp(r.pop + d);
    return { t: `${B.name(en)} foi exilad${B.gp(en, 'o', 'a')} para a Ilha dos Pombos, com passagem só de ida e um saco de milho. Ninguém se machucou, mas os pombos são muito exigentes. (${d >= 0 ? '+' : ''}${d}%)`, icon: '🏝️', c: d >= 0 ? 'good' : 'bad', keep: true };
  }
  B.stat('karma', -1); r.pop = cp(r.pop + 2);
  return { t: B.pick(['Você não tem inimigos, então exilou o Ministro dos Assuntos Inúteis, que cochilava nas reuniões. Ele adorou a ilha.', 'Sem inimigos à vista, você exilou o pombo que fazia cocô na sua coroa. Justiça foi feita.']), icon: '🏝️', c: 'good', keep: true };
};
A.leave = async () => {
  const G = B.G, r = G.royal, mon = r.st === 'monarch';
  const ok = await UI().confirm(mon ? 'Abdicar do trono?' : 'Renunciar à linha de sucessão?', mon ? 'A coroa passa para o próximo da linha e você vira emérit' + B.o() + '. Não tem volta.' : 'Você abre mão do seu lugar na fila do trono (e seus filhos também). Não tem volta.', mon ? 'Abdicar' : 'Renunciar', 'Cancelar', '🏳️');
  if (!ok) return null;
  const res = R.abdicate(G);
  return res ? Object.assign({ icon: '🏳️', keep: true }, res) : null;
};
A.restore = () => {
  const G = B.G, r = G.royal;
  if (!B.limit('ry_restore', 1)) return busy('Uma campanha por ano. O povo precisa de um tempo.');
  const c = B.price(500000);
  if (!B.pay(c)) return { t: `A campanha "Volta, Coroa!" custa ${B.fmt(c)}. Nem os monarquistas fazem fiado.`, icon: '🏰' };
  const ch = 0.04 + G.fame / 500 + (G.karma - 50) / 600 + (B.trait('carismatico') ? 0.04 : 0);
  if (B.chance(ch)) { R.crown(G, null, 'restore'); B.memory('Restaurou a monarquia da Bobônia', '🏰'); return { t: 'A campanha "Volta, Coroa!" viralizou e um plebiscito restaurou a monarquia! O povo descobriu que sentia falta das carruagens.', icon: '🏰', c: 'good big', confetti: true, keep: true }; }
  return { t: B.pick(['Sua campanha "Volta, Coroa!" juntou 37 pessoas e um cachorro. O cachorro foi o mais animado.', 'Você distribuiu santinhos com a sua cara de coroa. O povo usou de porta-copos.', 'O plebiscito pela volta da monarquia teve 4% dos votos. Sua avó votou duas vezes.']), icon: '🏰', c: 'bad' };
};
A.pitaco = () => {
  const G = B.G, r = G.royal, m = r.mon && npcOf(G, r.mon.id);
  if (!B.limit('ry_pitaco', 1)) return busy('Já deu pitaco suficiente este ano.');
  B.stat('hap', 3);
  if (m && m.alive) { B.bond(m, B.chance(0.6) ? 4 : -4); return { t: `Você deu pitaco no reinado ${doDa(r.mon)} ${R.monLabel(r.mon)}: "${B.pick(['No meu tempo a carruagem era mais brilhante.', 'Esse decreto aí eu não assinaria.', 'Acena mais com o pulso, menos com o braço.'])}"`, icon: '🫖', keep: true }; }
  return { t: 'Você deu pitaco no reinado para os retratos da galeria. Eles concordaram com tudo.', icon: '🫖', keep: true };
};
A.gala = () => {
  const G = B.G;
  if (!B.limit('ry_gala', 1)) return busy('Um evento da nobreza por ano. O fraque precisa ir para a lavanderia.');
  B.stat('hap', B.rand(3, 6)); B.fame(1);
  if (!B.partner() && G.me.age >= 18 && B.chance(0.25)) {
    const p = R.noble(); p.rel = 'namorado'; p.together = 0; p.bond = B.rand(55, 80); G.npcs.push(p); B.incFlag('partners');
    return { t: `Num jantar da nobreza, você conheceu ${B.gp(p, 'o', 'a')} ${p.job}, ${B.first(p)}. Vocês estão namorando! 🥂`, icon: '🥂', c: 'good', keep: true };
  }
  return { t: B.pick(['Você foi a um jantar da nobreza e comeu 14 canapés antes de perceber que eram decoração.', 'Num chá beneficente, você ganhou o bingo e uma tiara de plástico.', 'Num baile de máscaras, você passou a noite conversando com um duque que era, na verdade, o garçom. Melhor papo da noite.']), icon: '🥂', c: 'good', keep: true };
};
R.bow = p => {
  if (!B.limit('ry_bow_' + p.id, 1)) return busy('Mais uma reverência e você trava a coluna.');
  if (B.chance(0.8)) { B.bond(p, B.rand(2, 6)); return { t: `Você fez uma reverência impecável para ${B.first(p)}. ${B.gp(p, 'Ele', 'Ela')} ficou emocionad${B.gp(p, 'o', 'a')} com tanto protocolo.`, icon: '🙇', c: 'good' }; }
  B.bond(p, -1); return { t: `Você fez uma reverência tão exagerada que perdeu o equilíbrio e caiu no colo de ${B.first(p)}.`, icon: '🙇', c: 'bad' };
};
R.ACTS = A;

// ======================= TELA "COROA" =======================
const tile = (icon, t, s, fn) => ({ icon, t, s, fn: () => UI().act(fn) });
R.view = () => {
  const G = B.G, r = G && G.royal;
  if (!r) return { title: 'Coroa', items: [{ empty: 'Você não tem sangue azul. Só pressão alta.' }] };
  R.syncTitle(G);
  const a = G.me.age, mon = r.st === 'monarch', act = R.active(G), items = [];
  let l1 = '', l2 = `Casa Real ${r.house}`;
  if (r.st === 'heir') { l1 = `${R.rank(G)}º lugar na linha de sucessão`; if (r.mon) l2 = `Monarca: ${R.monLabel(r.mon)} · Casa Real ${r.house}`; }
  else if (mon) { l1 = `${B.anos(r.reign || 0)} de reinado · impostos ${TAXW[(r.tax || 0) + 2].toLowerCase()}`; const h = R.heirLine(G)[0]; l2 = h ? `Herdeir${B.gp(h, 'o', 'a')}: ${B.name(h)}` : 'Sem herdeiros (o Conselho Real está roendo as unhas)'; }
  else if (r.st === 'emerito') { l1 = `Abdicou aos ${r.abdAge ?? a} anos`; if (r.mon) l2 = `Monarca: ${R.monLabel(r.mon)}`; }
  else if (r.st === 'renunciou') l1 = r.wasMon ? `Deixou o trono aos ${r.abdAge ?? a} anos` : 'Fora da linha de sucessão. Liberdade!';
  else if (r.st === 'deposto') l1 = 'A Bobônia virou república (provisória)';
  else l1 = `Descendente da Casa Real ${r.house}`;
  const top = `<div class="prof"><div class="pa" style="font-size:50px">${mon ? '👑' : act ? '🤴' : '🏰'}</div><div><h4>${B.esc(R.fullTitle(G))}</h4><p>${B.esc(l1)}</p><p>${B.esc(l2)}</p></div></div>`;
  if (act || r.st === 'emerito') items.push({ icon: '📣', t: 'Popularidade', s: popWord(G, r.pop), meter: { v: r.pop }, r: r.pop + '%' });
  if (act) {
    const t = [];
    if (a <= 12) t.push(tile('🧸', `Brincar de ${W(G, 'rei', 'rainha')}`, 'No trono de verdade', A.play));
    t.push(tile('🫡', 'Acenar para o povo', 'Popularidade ↑', A.wave));
    if (a >= 10) t.push(tile('🎙️', 'Discursar na sacada', 'Tudo ou nada', A.speech));
    if (a >= 16) t.push(tile('💃', 'Baile real', 'Valsa e fofoca', A.ball), tile('📰', 'Plantar fofoca', 'Fama ↑, risco', A.gossip));
    if (a >= 18) t.push(tile('🌉', 'Inaugurar ponte', 'Tomara que fique de pé', A.bridge), tile('✈️', 'Visita oficial', 'Diplomacia', A.visit));
    if (a >= 18 && !B.spouse()) t.push(tile('💍', 'Casamento arranjado', 'Com nobre estrangeiro', A.arranged));
    if (mon && a >= 16) t.push(tile('📜', 'Decretar algo', 'Leis e feriados', A.decree), tile('💰', 'Impostos', TAXW[(r.tax || 0) + 2], A.taxes), tile('🕊️', 'Indultar presos', 'Karma ↑', A.pardon), tile('🏝️', 'Exilar inimigo', 'Ilha dos Pombos', A.exile));
    items.push({ h: mon ? 'Agenda de Vossa Majestade' : 'Agenda real' }, { tiles: t });
  } else if (r.st === 'deposto') items.push({ h: 'Vida de ex-realeza' }, { tiles: [tile('🏰', 'Campanha "Volta, Coroa!"', B.fmt(B.price(500000)), A.restore)] });
  else if (r.st === 'emerito') items.push({ h: 'Vida de emérit' + B.o() }, { tiles: [tile('🫖', 'Dar pitaco no reinado', 'Com carinho', A.pitaco), tile('🥂', 'Evento da nobreza', 'Canapés grátis', A.gala)] });
  else items.push({ h: 'Vida de nobre' }, { tiles: [tile('🥂', 'Evento da nobreza', 'Canapés grátis', A.gala)] });
  // linha de sucessão
  if (r.st === 'heir') {
    items.push({ h: 'Linha de sucessão' });
    const mp = r.mon && npcOf(G, r.mon.id);
    if (mp) items.push({ av: mp, t: R.monLabel(r.mon), s: `Monarca · ${B.relName(mp)} · ${B.anos(mp.age)}` });
    R.aheadList(G).slice(0, 6).forEach((p, i) => items.push({ av: p, t: B.name(p), s: `${i + 1}º · ${B.relName(p)} · ${B.anos(p.age)}` }));
    items.push({ icon: '⭐', t: `Você: ${G.me.first}`, s: `${R.rank(G)}º lugar na linha` });
  } else if (mon) {
    const hl = R.heirLine(G);
    items.push({ h: 'Linha de sucessão' });
    if (hl.length) hl.slice(0, 6).forEach((p, i) => items.push({ av: p, t: B.name(p), s: `${i + 1}º · ${B.relName(p)} · ${B.anos(p.age)}` }));
    else items.push({ empty: 'Ninguém na fila. Se você faltar, a coroa vai para um primo distante que vende pastel.' });
  }
  if (r.laws.length) items.push({ h: 'Decretos em vigor', r: String(r.laws.length) }, ...lastN(r.laws, 5).reverse().map(l => ({ icon: '📜', t: l })));
  if (act && a >= 18) items.push({ icon: '🏳️', t: mon ? 'Abdicar do trono' : 'Renunciar à linha de sucessão', s: 'Não tem volta', fn: () => UI().act(A.leave) });
  return { title: '👑 Coroa', top, items };
};

B.addMenu('career', {
  id: 'royal', order: 5, min: 4, top: true,
  cond: G => !!G.royal,
  item: G => [{ h: 'Realeza' }, { icon: '👑', t: 'Coroa', s: `${R.statusTitle(G)}${R.active(G) ? ' · popularidade ' + G.royal.pop + '%' : ''}`, go: true, hot: R.isMon(G), fn: () => UI().push(R.view) }]
});
B.addMenu('me', {
  id: 'royal', order: 5, top: true,
  cond: G => !!G.royal,
  item: G => ({ icon: '👑', t: R.fullTitle(G), s: `Casa Real ${G.royal.house}${R.active(G) ? ' · popularidade ' + G.royal.pop + '%' : ''}`, go: G.me.age >= 4, fn: G.me.age >= 4 ? () => UI().push(R.view) : null })
});
B.addMenu('person', {
  id: 'ry_bow', order: 5, min: 4,
  cond: (G, p) => !!(G.royal && p && p.alive && p.royal && p.rel !== 'pet'),
  item: (G, p) => ({ icon: '🙇', t: 'Fazer uma reverência', s: 'Protocolo é protocolo', fn: () => UI().act(() => R.bow(p)) })
});

// ======================= EVENTOS =======================
const K = G => R.active(G);
const H = G => !!(G.royal && G.royal.st === 'heir');
const M = G => R.isMon(G);
const pop = d => { const r = B.G.royal; if (r) r.pop = cp(r.pop + d); };
const meT = G => (R.isMon(G) ? W(G, 'Rei', 'Rainha') : W(G, 'Príncipe', 'Princesa'));

// ---- infância ----
B.ev({
  id: 'ry_baba', min: 4, max: 6, p: 0.35, cond: K, icon: '🫖', title: 'Babá britânica',
  text: 'O palácio contratou Miss Pumpernickel, uma babá importada que toma chá até no banho e diz "inaceitável" para tudo.',
  choices: [
    { t: 'Obedecer e aprender boas maneiras', fx: () => { B.stat('int', 3); B.stat('hap', -2); B.skill('ingles', 4); return 'Você aprendeu a dizer "por favor" em quatro idiomas e a segurar a xícara com o mindinho levantado.'; } },
    { t: 'Esconder um sapo na bolsa dela', fx: () => { B.stat('hap', 5); B.stat('karma', -2); if (B.chance(0.5)) return 'Miss Pumpernickel gritou "INACEITÁVEL!" e pediu demissão. Você virou lenda entre os criados.'; return 'Miss Pumpernickel adotou o sapo, batizou de Sir Reginaldo e ainda te deixou de castigo.'; } },
    { t: 'Ensinar funk para ela', fx: () => { B.stat('hap', 4); pop(3); return { t: 'Em uma semana, Miss Pumpernickel estava dançando funk no salão de baile. O vídeo vazou e o povo amou.', c: 'good' }; } }
  ]
});
B.ev({
  id: 'ry_etiqueta', min: 5, max: 10, p: 0.35, cond: K, icon: '🍽️', title: 'Aula de etiqueta',
  text: 'Hora da aula de etiqueta: 14 garfos, 9 facas, 6 taças e uma colher que ninguém sabe para que serve.',
  choices: [
    { t: 'Decorar tudo', fx: () => { B.stat('int', 3); return 'Você decorou a função de todos os talheres. A colher misteriosa é para "ocasiões especiais". Ninguém sabe quais.'; } },
    { t: 'Comer com a mão', fx: () => { B.stat('hap', 4); pop(-1); return 'Você comeu o frango com a mão e lambeu os dedos. O mestre de cerimônias desmaiou, mas você estava feliz.'; } },
    { t: 'Usar o garfo de peixe como pente', fx: () => { B.stat('hap', 3); pop(1); return 'Você se penteou com o garfo de peixe na frente do embaixador. Virou moda entre as crianças da corte.'; } }
  ]
});
B.ev({
  id: 'ry_retrato', min: 3, max: 9, p: 0.25, cond: G => !!G.royal, icon: '🖼️',
  fx: () => B.pick(['O pintor oficial da corte levou seis meses para terminar seu retrato. Você aparece de nariz escorrendo em todos os ângulos.', 'Seu retrato oficial ficou pronto. O pintor caprichou tanto que ninguém te reconhece.', `Você posou 4 horas para o retrato real e dormiu na terceira. O quadro se chama "${B.g('Herdeiro', 'Herdeira')} em Repouso".`])
});
B.ev({
  id: 'ry_guarda', min: 4, max: 11, p: 0.3, cond: K, icon: '💂',
  fx: () => B.pick(['Você passou o ano tentando fazer o guarda real rir: caretas, piadas, cócegas com pena de pavão. Nada. Ele é um profissional.', 'Você finalmente fez o guarda real rir. Ele foi transferido para a guarita do estábulo. Você se sente culpad' + B.o() + '.'])
});
B.ev({
  id: 'ry_bobo_corte', min: 6, max: 12, p: 0.2, cond: G => !!G.royal, icon: '🤹',
  fx: () => { B.stat('hap', 2); return B.pick(['O bobo da corte tentou te ensinar malabarismo. Você quebrou três vasos antigos e um lustre.', 'O bobo da corte te ensinou a piada mais antiga do reino. Ninguém riu, mas você conta até hoje.']); }
});
B.ev({
  id: 'ry_fuga', min: 7, max: 13, p: 0.25, cond: K, icon: '🏃', title: 'Fuga do castelo',
  text: G => `Cansad${B.o()} do protocolo, você planejou a fuga perfeita: pular o muro do palácio e conhecer a vida lá fora.`,
  choices: [
    { t: 'Pular o muro e ir à feira', fx: () => { B.stat('hap', 8); if (B.chance(0.5)) { pop(2); return { t: `Você comeu seu primeiro pastel de feira e descobriu o caldo de cana. A guarda te achou três horas depois, de boca suja, mas feliz.`, c: 'good' }; } return { t: 'Você passou a tarde na feira, ganhou uma laranja do feirante e voltou antes de alguém perceber. Missão cumprida.', c: 'good' }; } },
    { t: () => `Disfarçar-se de ${B.g('jardineiro', 'jardineira')}`, fx: () => { B.stat('hap', 3); return `Seu disfarce de ${B.g('jardineiro', 'jardineira')} durou quatro minutos. Jardineiro de verdade não usa sapato de veludo.`; } },
    { t: 'Desistir e ler um livro', fx: G => { B.stat('int', 2); return `Você desistiu da fuga e leu um livro sobre ${B.g('um príncipe', 'uma princesa')} que fugia do castelo. Quase a mesma coisa.`; } }
  ]
});
B.ev({
  id: 'ry_colegio', min: 10, max: 14, p: 0.4, cond: K, icon: '🎓', title: 'A escola real',
  text: 'O Conselho Real quer te mandar para o Colégio Interno Santa Etiqueta, nos Alpes de Pudimburgo. Mas você ouviu falar de uma escola pública ótima perto do palácio.',
  choices: [
    { t: 'Colégio interno nos Alpes', fx: () => { B.stat('int', 5); B.stat('hap', -4); B.skill('ingles', 6); return 'Você foi, aprendeu esgrima e a esquiar de terno, e pegou um sotaque esquisito. Um inverno depois, o Conselho mandou buscar você: os preceptores do palácio tinham ficado sem aluno.'; } },
    { t: 'Escola pública da cidade', fx: G => { pop(6); B.stat('karma', 2); B.stat('hap', 4); return { t: `Você estudou com os filhos do povo, aprendeu a jogar bafo e a trocar figurinha. O reino adorou ${B.g('o príncipe', 'a princesa')} que come merenda.`, c: 'good' }; } },
    { t: 'Aulas particulares no palácio', fx: () => { B.stat('int', 3); B.stat('hap', -2); return 'Professores particulares, carteira de ouro e nenhum colega para colar. Solidão acadêmica.'; } }
  ]
});

// ---- juventude ----
B.ev({
  id: 'ry_paparazzi', min: 14, max: 45, p: 0.06, once: false, cond: K, icon: '📸', title: 'Paparazzi!',
  setup: G => { const T = `${meT(G)} ${G.me.first}`; return { h: B.pick([`"${T} é ${B.g('flagrado', 'flagrada')} comendo miojo cru às 3h da manhã"`, `"${T} usa a mesma meia há quatro dias, diz fonte"`, `"${T} perde no par ou ímpar para o mordomo"`, `"${T} canta pagode no chuveiro e desafina"`]), T }; },
  text: (G, c) => `O "Diário da Fofoca Real" estampou na capa: ${c.h}.`,
  choices: [
    { t: 'Processar o jornal', cond: () => B.age() >= 18, fx: () => { const v = B.price(B.rand(80, 400) * 1000); if (B.chance(0.55)) { B.money(v); return { t: `Você processou o jornal e ganhou ${B.fmt(v)} de indenização. A manchete seguinte foi sobre o processo.`, c: 'good' }; } B.money(-B.price(60000)); return { t: `Você perdeu o processo e ainda pagou ${B.fmt(B.price(60000))} de custas. O jornal publicou a foto de novo, maior.`, c: 'bad' }; } },
    { t: () => `Rir de si mesm${B.o()} nas redes`, fx: () => { pop(5); B.fame(2); B.followers(B.rand(2000, 30000)); return { t: 'Você postou: "Pelo menos eu estava de coroa." O povo amou o bom humor real.', c: 'good' }; } },
    { t: 'Reclamar com a assessoria do palácio', cond: () => B.age() < 18, fx: () => { if (B.chance(0.5)) { pop(1); return 'A assessoria real soltou uma nota oficial desmentindo "tudo, menos o que é verdade". O jornal publicou a nota na capa, ao lado da foto. Empate técnico.'; } pop(-1); return { t: 'A assessoria mandou uma carta indignada ao jornal. O jornal publicou a carta, a foto e uma enquete: "A realeza exagerou na reclamação?" Ganhou o sim.', c: 'bad' }; } },
    { t: 'Comprar o jornal inteiro', cond: () => B.age() >= 18, fx: (G, c) => { const v = B.price(3e6); if (!B.pay(v)) return 'Você não tinha dinheiro para comprar o jornal, então comprou só uma assinatura.'; pop(-2); B.fame(1); B.addItem({ kind: 'item', name: 'Diário da Fofoca Real', icon: '📰', value: Math.round(v * 0.5) }); return `Você comprou o jornal. A capa de amanhã: "${c.T}: brilhante, ${B.g('lindo', 'linda')} e humilde".`; } }
  ]
});
B.ev({
  id: 'ry_festa', min: 16, max: 24, p: 0.3, cond: G => H(G) && B.parents().length > 0, icon: '🪩', title: 'Festa proibida',
  text: 'A família real viajou em visita oficial e o palácio ficou vazio. Os 300 quartos estão olhando para você.',
  choices: [
    { t: 'Dar a festa do século', fx: G => { B.stat('hap', 12); if (B.chance(0.45)) { pop(-6); G.royal.scandals++; B.fame(3); return { t: 'A festa foi épica. Alguém nadou no chafariz real montado no cavalo real. As fotos vazaram e o reino inteiro viu.', c: 'bad' }; } return { t: 'A festa foi épica e ninguém descobriu. Só o lustre da sala do trono nunca mais foi o mesmo.', c: 'good' }; } },
    { t: 'Chamar só os amigos mais próximos', fx: () => { B.stat('hap', 6); B.friends().forEach(f => B.bond(f, 4)); return { t: 'Vocês jogaram videogame no telão da sala do trono e comeram pizza em pratos de ouro.', c: 'good' }; } },
    { t: 'Nada de festa', fx: () => { B.stat('int', 1); return 'Você ficou estudando. Os criados comentaram, assustados, que nunca tinham visto isso.'; } }
  ]
});
const PLEB = ['vendedor de pamonha', 'motorista de ônibus', 'confeiteiro', 'dono de uma banca de jornal', 'professor de zumba', 'entregador de pizza'];
const PLEB_TEEN = ['ajudante na barraca de pamonha', 'aprendiz de confeiteiro', 'aluno da escola pública do bairro', 'goleiro do time da praça', 'filho do dono da banca de jornal'];
B.ev({
  id: 'ry_plebeu', min: 18, max: 32, p: 0.25, cond: G => K(G) && !B.partner(), icon: '💘', title: 'Romance proibido',
  setup: G => { const g = B.sys.people && B.sys.people.prefG ? B.sys.people.prefG() : (G.me.g === 'm' ? 'f' : 'm'); const j = B.pick(B.age() < 18 ? PLEB_TEEN : PLEB); return { g, n: B.freshName(g, G.country), job: g === 'f' ? B.fem(j) : j }; },
  text: (G, c) => `Você se apaixonou por ${c.n}, ${c.job}, que não faz ideia de quem você é: ${c.g === 'f' ? 'ela' : 'ele'} acha que você trabalha no palácio "lavando as coroas".`,
  choices: [
    { t: 'Assumir o romance publicamente', fx: (G, c) => { const p = R.pleb(c); p.bond = 75; if (B.chance(0.6 + (B.trait('carismatico') ? 0.15 : 0))) { pop(8); return { t: `O reino parou: ${B.g('o príncipe', 'a princesa')} está namorando ${c.g === 'f' ? 'uma plebeia' : 'um plebeu'}! O povo achou lindo; o Conselho Real precisou de sais de cheiro.`, c: 'good' }; } pop(-4); return { t: `Você assumiu o namoro com ${c.n}. Os tradicionalistas fizeram um abaixo-assinado de 40 páginas, mas vocês estão felizes.`, c: '' }; } },
    { t: 'Namorar escondido', fx: (G, c) => { const p = R.pleb(c); p.secret = true; return { t: `Vocês se encontram às escondidas na padaria da esquina. Você usa óculos escuros e boné. Ninguém desconfia (todo mundo desconfia).`, c: 'good' }; } },
    { t: 'Deixar pra lá: o dever chama', fx: () => { B.stat('hap', -6); return 'Você escolheu o dever. Escreveu um poema triste em papel timbrado e guardou numa gaveta de ouro.'; } }
  ]
});
R.pleb = c => {
  const p = B.newNpc({ rel: 'namorado', g: c.g, first: c.n, age: B.romanceAge(B.age() + B.rand(-3, 4)), bond: 70 });
  p.together = 0; p.job = B.cap(c.job); B.incFlag('partners'); B.stat('hap', 8);
  B.memory('Começou a namorar ' + B.first(p), '💘');
  return p;
};
B.ev({
  id: 'ry_guarda_real', min: 18, max: 22, p: 0.3, cond: K, icon: '💂', title: 'Serviço na Guarda Real',
  text: 'Pela tradição, todo membro da família real serve um ano na Guarda Real, usando um chapéu peludo de um metro de altura.',
  choices: [
    { t: 'Servir de verdade', fx: () => { B.stat('hea', 6); B.skill('luta', 5); pop(4); B.setFlag('militar'); return { t: 'Um ano de marchas, guarita e chapéu peludo. Você voltou em forma e com um pescoço de aço.', c: 'good' }; } },
    { t: 'Servir só para as fotos', fx: () => { if (B.chance(0.4)) { pop(-6); return { t: 'Um jornalista descobriu que você só aparecia na hora da foto. O chapéu peludo era oco e tinha um sanduíche dentro.', c: 'bad' }; } B.stat('hap', 5); return 'As fotos ficaram ótimas. Ninguém percebeu que você passou o ano no spa.'; } },
    { t: 'Pedir dispensa por "alergia a chapéu"', fx: () => { pop(-2); return 'O médico real atestou "alergia severa a chapéu peludo". O povo achou meio suspeito.'; } }
  ]
});
const RENJ = ['DJ em festa de casamento', 'surfista profissional', 'confeiteiro', 'influenciador de plantas', 'professor de ioga para cachorros'];
B.ev({
  id: 'ry_irmao_renuncia', min: 12, max: 70, p: 0.05, cond: H, icon: '🎧', title: 'Renúncia na família',
  setup: G => { const s = R.aheadList(G).find(p => p.rel === 'irmao' && p.age >= 18); if (!s) return null; const j = B.pick(RENJ); return { s, job: s.g === 'f' ? B.fem(j) : j }; },
  text: (G, c) => `${B.cap(pos(c.s))} ${c.s.first} reuniu a família e anunciou: vai renunciar à linha de sucessão para virar ${c.job}.`,
  choices: [
    { t: 'Apoiar', fx: (G, c) => { R.out(c.s, c.job); B.bond(c.s, 10); return { t: `Você abraçou ${c.s.first} e prometeu ir a todos os eventos. De quebra, subiu uma posição na fila do trono.`, c: 'good' }; } },
    { t: 'Tentar convencer a ficar', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.s, 5); return `${c.s.first} pensou melhor e ficou. "A coroa é pesada, mas o plano de saúde é ótimo."`; } R.out(c.s, c.job); return `${c.s.first} agradeceu o conselho e renunciou mesmo assim. Já está com o crachá novo.`; } },
    { t: 'Comemorar discretamente', fx: (G, c) => { R.out(c.s, c.job); B.stat('karma', -2); B.bond(c.s, -5); return { t: `Você disse "que pena" com um sorrisinho no canto da boca. ${c.s.first} percebeu.`, c: 'bad' }; } }
  ]
});
R.out = (p, job) => { p.ryOut = true; p.ryJob = null; p.royal = null; if (job) p.job = B.cap(job); };
B.ev({
  id: 'ry_desfile', min: 5, max: 95, p: 0.035, once: false, cond: K, icon: '🎠',
  fx: () => { pop(2); return { t: B.pick(['No Dia da Bobônia, você desfilou em carruagem aberta e um pombo pousou na sua cabeça. O povo interpretou como bênção.', 'No desfile do Dia da Bobônia, a carruagem real quebrou e você terminou o trajeto de patinete. Aplausos.', 'No Dia da Bobônia, você jogou pétalas de rosa no povo. Um senhor guardou uma e vai deixar de herança.', 'No Dia da Bobônia, a banda real tocou o hino em ritmo de forró por engano. Ninguém quis corrigir.']), c: 'good' }; }
});

// ---- reinado ----
B.ev({
  id: 'ry_crise', min: 18, max: 95, p: 0.06, once: false, cond: M, icon: '🌐', title: 'Crise diplomática',
  setup: G => { const k = B.pick(Object.keys(B.COUNTRIES).filter(x => x !== 'BO')); return { k, C: B.COUNTRIES[k] }; },
  text: (G, c) => `Você postou que a comida ${prep(c.k, 'de')} ${c.C.flag} "é boa, mas falta sal". O embaixador foi chamado de volta e o caso virou crise internacional.`,
  choices: [
    { t: 'Pedir desculpas oficiais', fx: () => { pop(-2); return 'Você pediu desculpas em rede nacional e prometeu nunca mais opinar sobre tempero. A crise acabou num jantar constrangedor.'; } },
    { t: 'Mandar uma cesta de pão de queijo', fx: (G, c) => { B.money(-B.price(20000)); pop(3); return { t: `A cesta de pão de queijo resolveu tudo. O governo ${prep(c.k, 'de')} agora quer um acordo comercial de queijo.`, c: 'good' }; } },
    { t: 'Dobrar a aposta', fx: () => { B.fame(3); const d = B.rand(-8, 6); pop(d); return { t: 'Você postou uma receita "corrigida". Metade do mundo riu, a outra metade parou de te seguir.', c: d >= 0 ? 'good' : 'bad' }; } }
  ]
});
B.ev({
  id: 'ry_jubileu', min: 20, max: 110, p: 0.5, cond: G => M(G) && G.royal.reign >= 10, icon: '🎉', title: 'Jubileu real',
  text: G => `Você completou ${B.anos(G.royal.reign)} de reinado! O reino quer comemorar com desfile, fogos e um bolo do tamanho de uma quadra.`,
  choices: [
    { t: 'Festa gigante', fx: () => { const v = B.price(2e6); if (!B.pay(v)) { pop(4); return 'O Tesouro Real estava apertado, então a festa gigante virou uma festa média com bolo de padaria. Ainda assim, foi animada.'; } pop(12); B.stat('hap', 10); B.memory('Celebrou o jubileu real', '🎉'); return { t: 'Três dias de festa! O bolo alimentou a capital inteira e ainda sobrou para os pombos.', c: 'good' }; } },
    { t: 'Festa modesta e doar o resto', fx: () => { B.stat('karma', 5); pop(8); B.memory('Celebrou o jubileu real', '🎉'); return { t: 'Você fez um bolinho no palácio e doou o resto para hospitais. O povo se emocionou.', c: 'good' }; } },
    { t: 'Um jubileu online', fx: () => { pop(-3); B.fame(1); return 'Você fez uma live de jubileu. A conexão caiu três vezes e ' + B.tia() + ' comentou "kkkkk" em todas.'; } }
  ]
});
B.ev({
  id: 'ry_herdeiro', min: 22, max: 48, p: 0.2, cond: M, icon: '👶', title: 'O reino quer um herdeiro',
  setup: G => { const sp = B.spouse(); return sp && !B.kids().length ? { sp } : null; },
  text: 'Os jornais contam os dias, o Conselho Real faz planilhas e até os pombos parecem perguntar: cadê o herdeiro do trono?',
  choices: [
    { t: (G, c) => (c && c.sp && c.sp.g === G.me.g ? 'Adotar um bebê (o reino inteiro vai opinar)' : 'Tentar ter um bebê'), fx: (G, c) => { const mesmo = c.sp.g === G.me.g; if (B.sys.people && B.sys.people.baby && B.chance(mesmo ? 0.75 : 0.55)) { pop(8); const r = B.sys.people.baby(c.sp, true, mesmo); return { t: (mesmo ? 'O reino comemora a adoção! ' : 'O reino comemora! ') + (r && r.t ? r.t : 'Chegou o herdeiro!'), c: 'good big' }; } return mesmo ? 'A fila de adoção anda devagar, até para a realeza. O Conselho Real adicionou mais uma aba na planilha.' : 'Vocês tentaram, mas a cegonha está atrasada. O Conselho Real adicionou mais uma aba na planilha.'; } },
    { t: 'Adotar um cachorro e chamar de herdeiro', fx: () => { B.addPet({ species: 'Cachorro', name: 'Duque Biscoito' }); B.stat('hap', 6); pop(-2); return 'Duque Biscoito foi apresentado ao povo na sacada. Ele latiu para o hino. O Conselho Real não achou graça.'; } },
    { t: '"Eu vou viver para sempre"', fx: () => { pop(-4); return 'Você declarou que pretende viver para sempre, então herdeiro é desnecessário. O médico real tossiu.'; } }
  ]
});
B.ev({
  id: 'ry_mordomo', min: 25, max: 95, p: 0.08, cond: M, icon: '🫖', title: 'O golpe do mordomo',
  text: 'Jarbas, mordomo do palácio há 40 anos, trancou a sala do trono, vestiu sua capa e se declarou "Rei Jarbas I". Ele exige folga aos domingos e um aumento.',
  choices: [
    { t: 'Negociar com biscoitos', fx: () => { if (B.chance(0.7)) { B.money(-B.price(50000)); pop(2); return { t: 'Jarbas aceitou folga aos domingos, um aumento e um pacote de biscoitos amanteigados. O golpe durou 40 minutos.', c: 'good' }; } return 'Jarbas recusou os biscoitos ("são de supermercado!") e reinou mais um dia antes de dormir na poltrona.'; } },
    { t: 'Chamar a Guarda Real', fx: () => { pop(1); return 'A Guarda Real cercou a sala, mas Jarbas tinha a chave da despensa. Depois de um longo cerco de sanduíches, ele se rendeu.'; } },
    { t: 'Deixar ele reinar por um dia', fx: () => { B.stat('hap', 8); pop(4); return { t: 'Jarbas I reinou por um dia: decretou feriado, acabou com a fila do banco e devolveu a coroa engraxada. O povo pediu bis.', c: 'good' }; } }
  ]
});
B.ev({
  id: 'ry_cachorro', min: 6, max: 80, p: 0.1, cond: K, icon: '🐕', title: 'O cão real',
  text: 'O Canil Real apresentou o novo filhote da família: um salsichinha de pedigree com o nome oficial de Sir Bartolomeu Paçoca Terceiro.',
  choices: [
    { t: 'Adotar e dar um título de nobreza', fx: () => { B.addPet({ species: 'Cachorro', name: 'Sir Paçoca', age: 0, g: 'm' }); B.stat('hap', 8); pop(3); return { t: 'Sir Paçoca foi nomeado Duque do Tapete Persa. Ele já roeu três tronos.', c: 'good' }; } },
    { t: 'Adotar e deixar ser só um cachorro', fx: () => { B.addPet({ species: 'Cachorro', name: 'Paçoca', age: 0 }); B.stat('hap', 8); return { t: 'Paçoca virou só Paçoca. Ele está ótimo com isso.', c: 'good' }; } },
    { t: 'Doar para uma família do povo', fx: () => { B.stat('karma', 3); pop(2); return 'Você doou o filhote para uma família da capital. Eles mandam foto toda semana.'; } }
  ]
});
B.ev({
  id: 'ry_moeda', min: 16, max: 100, p: 0.15, cond: M, icon: '🪙', title: 'Seu rosto na moeda',
  text: 'A Casa da Moeda apresentou a nova moeda de 1 bobão com o seu rosto. O artista te deu um nariz de batata e três queixos.',
  choices: [
    { t: 'Aprovar assim mesmo', fx: () => { pop(3); return { t: 'Você aprovou. O povo achou humilde e passou a chamar a moeda de "batatinha".', c: 'good' }; } },
    { t: 'Mandar refazer', fx: () => { B.money(-B.price(100000)); return `Na versão nova você ficou ótim${B.o()}, mas com um bigode que ninguém pediu. Ficou assim mesmo.`; } },
    { t: 'Usar a foto do seu perfil no Bobogram', fx: () => { B.fame(2); pop(-1); return 'A moeda agora tem filtro de orelhinha de gato. Colecionadores do mundo inteiro piraram.'; } }
  ]
});
B.ev({
  id: 'ry_referendo', min: 20, max: 100, p: 0.25, cond: G => M(G) && G.royal.pop < 40, icon: '🗳️', title: 'Referendo sobre a monarquia',
  text: G => `Com a sua popularidade em ${G.royal.pop}%, o Parlamento convocou um referendo: "A Bobônia ainda precisa de ${B.g('um rei', 'uma rainha')}?"`,
  choices: [
    { t: 'Fazer campanha pela coroa', fx: G => { B.money(-B.price(1e6)); if (B.chance(0.35 + G.royal.pop / 100 + (B.trait('carismatico') ? 0.1 : 0))) { pop(12); return { t: `O "SIM" venceu com ${B.rand(51, 63)}% dos votos. Você comemorou acenando da sacada até o braço doer.`, c: 'good' }; } return R.depose(G, false, 'O "NÃO" venceu. '); } },
    { t: 'Cancelar o referendo', fx: () => { pop(-10); return { t: 'Você cancelou o referendo com uma canetada. Funcionou, mas o povo ficou de bico.', c: 'bad' }; } },
    { t: 'Prometer mais feriados', fx: G => { if (B.chance(0.55)) { pop(6); return { t: 'A promessa de mais feriados funcionou: o "SIM" venceu por pouco. O calendário agora tem 14 feriados em maio.', c: 'good' }; } return R.depose(G, false, 'Nem os feriados salvaram: o "NÃO" venceu. '); } }
  ]
});
B.ev({
  id: 'ry_greve', min: 18, max: 100, p: 0.08, cond: M, icon: '💂', title: 'Greve da Guarda Real',
  text: 'A Guarda Real entrou em greve: os chapéus peludos estão quentes demais e ninguém aguenta mais ficar parado sem piscar.',
  choices: [
    { t: 'Dar um aumento', fx: () => { B.money(-B.price(300000)); pop(2); return 'Você deu um aumento e ventiladores portáteis para os chapéus. A greve acabou em uma hora.'; } },
    { t: 'Trocar os chapéus por bonés', fx: () => { const d = B.rand(-4, 6); pop(d); return { t: 'A Guarda Real agora usa boné de aba reta. Os turistas acharam moderno; os tradicionalistas, um escândalo.', c: d >= 0 ? 'good' : 'bad' }; } },
    { t: () => `Ficar de guarda você mesm${B.o()}`, fx: () => { B.stat('hea', -3); pop(6); return { t: `Você passou um dia inteiro parad${B.o()} na guarita, sem piscar. Os turistas tiraram 4 mil fotos e a greve acabou de vergonha.`, c: 'good' }; } }
  ]
});
B.ev({
  id: 'ry_rebelde', min: 38, max: 90, p: 0.15, cond: M, icon: '🎧', title: (G, c) => (c && c.k ? B.gp(c.k, 'Herdeiro rebelde', 'Herdeira rebelde') : 'Herdeiro rebelde'),
  setup: G => { const k = R.heirLine(G).find(p => p.rel === 'filho' && p.age >= 15 && p.age <= 25); return k ? { k } : null; },
  text: (G, c) => `${c.k.first}, ${B.gp(c.k, 'seu filho', 'sua filha')} e ${B.gp(c.k, 'herdeiro', 'herdeira')} da Coroa, anunciou que não quer reinar: quer ser DJ de festa de casamento.`,
  choices: [
    { t: 'Apoiar o sonho', fx: (G, c) => { B.bond(c.k, 12); pop(2); return { t: `Você foi à primeira festa de ${c.k.first} e dançou até as 4h. O vídeo viralizou no reino.`, c: 'good' }; } },
    { t: 'Proibir terminantemente', fx: (G, c) => { B.bond(c.k, -15); return { t: `${c.k.first} trancou a porta do quarto e colocou o som no máximo. Por um ano.`, c: 'bad' }; } },
    { t: 'Tirar da linha de sucessão', fx: (G, c) => { R.out(c.k, 'DJ'); B.bond(c.k, -5); return `Você riscou ${c.k.first} da linha de sucessão. ${B.gp(c.k, 'Ele', 'Ela')} comemorou com um set de 6 horas.`; } }
  ]
});
B.ev({
  id: 'ry_rei_abdica', min: 21, max: 80, p: 0.25, once: false, cond: G => H(G) && R.rank(G) === 1, icon: '👑', title: 'Hora de passar a coroa',
  setup: G => { const m = G.royal.mon && npcOf(G, G.royal.mon.id); return m && m.alive && m.age >= 72 && !m.ryNo ? { m } : null; },
  text: (G, c) => `${B.cap(pos(c.m))}, ${R.monLabel(G.royal.mon)}, está com ${c.m.age} anos e anunciou que quer abdicar em seu favor: "Minhas costas não aguentam mais essa coroa."`,
  choices: [
    { t: 'Aceitar a coroa', fx: (G, c) => { const prev = G.royal.mon; c.m.ryAbd = true; c.m.ryJob = c.m.job = B.gp(c.m, 'Rei emérito', 'Rainha emérita'); B.bond(c.m, 8); R.crown(G, null); return { t: `Você aceitou. ${c.m.first} tirou a coroa, colocou na sua cabeça e avisou: "Cuidado, ela belisca a orelha." ${B.gp(prev, 'O antigo rei', 'A antiga rainha')} agora é ${B.gp(c.m, 'Rei emérito', 'Rainha emérita')}.`, c: 'good' }; } },
    { t: 'Pedir para esperar mais um pouco', fx: (G, c) => { c.m.ryNo = true; B.bond(c.m, 5); return `Você disse que ainda não está pront${B.o()}. ${c.m.first} suspirou e ajeitou a coroa. "Então eu vou ficar... mas não reclama depois."`; } }
  ]
});

// ---- velhice ----
B.ev({
  id: 'ry_memorias', min: 60, max: 100, p: 0.15, cond: G => !!G.royal, icon: '📖', title: 'Memórias reais',
  text: 'Uma editora ofereceu uma fortuna pelas suas memórias. O título provisório é "Coroa, Cetro e Chinelo".',
  choices: [
    { t: 'Contar tudo', fx: () => { const v = B.price(B.rand(2, 6) * 1e6); B.money(v); B.fame(4); B.npcs(['irmao', 'filho', 'conjuge']).forEach(p => B.bond(p, -8)); return { t: `O livro virou best-seller e rendeu ${B.fmt(v)}. Metade da família parou de falar com você; a outra metade quer royalties.`, c: 'good' }; } },
    { t: 'Versão oficial e sem graça', fx: () => { const v = B.price(300000); B.money(v); return `Você lançou a versão oficial: 600 páginas sobre cerimônias. Rendeu ${B.fmt(v)} e é ótima como peso de porta.`; } },
    { t: 'Não escrever nada', fx: () => 'Você recusou. Algumas histórias ficam melhor guardadas no cofre real.' }
  ]
});
B.ev({
  id: 'ry_estatua', min: 50, max: 100, p: 0.12, cond: G => !!G.royal && ['monarch', 'emerito'].includes(G.royal.st), icon: '🗿', title: 'Uma estátua sua',
  text: 'A capital inaugurou uma estátua sua na Praça Real. Ela é três vezes mais bonita que você e já virou ponto de encontro dos pombos.',
  choices: [
    { t: 'Discursar na inauguração', fx: () => { pop(4); B.stat('hap', 5); return { t: 'Você discursou ao lado da estátua. As pessoas olhavam mais para ela, mas tudo bem.', c: 'good' }; } },
    { t: 'Pedir para tirarem o pombo da cabeça', fx: () => { B.stat('hap', 2); return 'Tiraram o pombo. Ele voltou no dia seguinte com a família inteira.'; } },
    { t: 'Exigir uma estátua mais alta', fx: () => { pop(-3); B.money(-B.price(200000)); return { t: `Agora sua estátua tem 12 metros e dá pra ver do espaço. A conta de ${B.fmt(B.price(200000))} veio para você.`, c: 'bad' }; } }
  ]
});
B.ev({
  id: 'ry_pendurar', min: 72, max: 110, p: 0.2, cond: M, icon: '👑', title: 'Pendurar a coroa?',
  text: G => `Aos ${G.me.age} anos, a coroa parece mais pesada a cada manhã. A família sugere, com todo o carinho do mundo, que talvez seja hora de abdicar.`,
  choices: [
    { t: 'Abdicar em favor do herdeiro', fx: G => { B.stat('hap', 6); const r = R.abdicate(G); return r || 'Você pensou melhor e ficou.'; } },
    { t: () => `"Só saio carregad${B.o()}!"`, fx: G => { B.stat('hap', 2); pop(B.rand(-3, 3)); return `Você bateu o cetro no chão e declarou: "Só saio carregad${B.o()}!" A família trocou olhares.`; } }
  ]
});
B.ev({
  id: 'ry_ex_vida', min: 18, max: 100, p: 0.12, once: false, cond: G => !!G.royal && ['deposto', 'emerito', 'renunciou', 'nobre'].includes(G.royal.st), icon: '🏰',
  fx: G => B.pick([`Você abriu um canal de culinária: "Cozinhando como ${R.fullTitle(G)}". O bordão é "com classe e sem sal".`, 'Você foi a um casamento chique e sentou na mesa das crianças. Ninguém lembrava do protocolo.', 'Você vendeu uma colher de prata da família num brechó. O dono do brechó fez uma reverência.', `Você virou ${B.g('jurado', 'jurada')} de um concurso de bolos de festa. Deu nota 10 para todos, com muita pompa.`])
});
// súditos comuns na Bobônia
B.ev({
  id: 'ry_sudito', min: 8, max: 95, p: 0.06, once: false, cond: G => G.country === 'BO' && !G.royal, icon: '🏰',
  fx: () => B.pick(['A família real acenou para você no desfile do Dia da Bobônia. Você jura que o aceno foi pessoal.', 'Você esperou 6 horas para ver a troca da guarda. Um guarda piscou. Você tem certeza.', 'O palácio abriu os jardins para visitação e você levou uma rosa real escondida dentro de um livro.', 'Você mandou uma carta para o palácio pedindo um feriado. Responderam com um cartão-postal autografado pelo cachorro real.'])
});

// ======================= NOTÍCIAS, CONQUISTAS, MORTE =======================
const inBO = G => G.country === 'BO';
[
  'Bobônia bate recorde mundial de chá das cinco servido às 17h em ponto.',
  'Pombos da Praça Real entram em greve por mais milho.',
  'Guarda Real testa chapéu com ventilador embutido. Tradicionalistas desmaiam.',
  'Ponte nova da Bobônia segue de pé pelo terceiro mês. Engenheiros comemoram.',
  'Bobônia vence o Festival Internacional de Valsa pela 12ª vez seguida.',
  'Coroa Real é polida e o brilho cega três turistas. Todos passam bem.'
].forEach(t => B.NEWS.push({ t, p: 1.5, cond: inBO }));

const AC = B.sys.ach;
if (AC && Array.isArray(AC.ALL) && !AC.ALL.some(a => a.id === 'ry_coroa')) {
  AC.ALL.push(
    { id: 'ry_coroa', icon: '👑', n: 'Vida longa à coroa', d: 'Seja coroado(a) monarca da Bobônia', chk: G => !!G.flags.ry_crowned, death: false },
    { id: 'ry_jubileu', icon: '💎', n: 'Jubileu de prata', d: 'Reine por 25 anos na Bobônia', chk: G => !!(G.royal && G.royal.reign >= 25), death: false },
    { id: 'ry_revolucao', icon: '🩴', n: 'Revolução do Chinelo', d: 'Seja deposto(a) do trono da Bobônia', chk: G => !!G.flags.ry_deposed, death: false },
    { id: 'ry_decretos', icon: '📜', n: 'Canetada real', d: 'Assine 10 decretos reais', chk: G => !!(G.royal && G.royal.decrees >= 10), death: false }
  );
}
// selo de vida na tela de morte
if (AC && typeof AC.titles === 'function' && !AC.titles._ry) {
  const t0 = AC.titles;
  const tw = function (G) {
    const T = t0.apply(this, arguments);
    try {
      const r = G && G.royal;
      if (r && Array.isArray(T)) {
        const sc = r.st === 'monarch' ? 94 : r.wasMon ? (r.st === 'deposto' ? 74 : 88) : r.st === 'heir' ? 79 : 42;
        T.push({ score: sc, icon: '👑', n: R.statusTitle(G).split(' · ')[0] });
        T.sort((a, b) => b.score - a.score);
      }
    } catch (e) { console.error('royal titles', e); }
    return T;
  };
  tw._ry = true; AC.titles = tw;
}
B.DEATH.push({
  id: 'royal', order: 20,
  html: G => {
    const r = G && G.royal; if (!r) return '';
    let line;
    if (r.wasMon) line = `👑 ${W(G, 'Rei', 'Rainha')} ${G.me.first} ${roman(r.num || 1)}, ${R.epithet(G)}. Reinou por ${r.reign ? B.anos(r.reign) : '11 minutos'}${r.st === 'deposto' ? ' e caiu na Revolução do Chinelo' : r.st === 'emerito' ? ' e abdicou com classe' : ''}.`;
    else if (r.st === 'heir') line = `👑 Morreu como ${R.statusTitle(G).split(' · ')[0].toLowerCase()}, em ${R.rank(G)}º lugar na linha de sucessão. Quase!`;
    else line = `🏰 ${R.fullTitle(G)}, da Casa Real ${r.house}.`;
    const law = r.laws.length ? `<div style="opacity:.8;font-size:13px;margin-top:4px">Decreto mais lembrado: "${B.esc(r.laws[r.laws.length - 1])}"</div>` : '';
    return `<div style="text-align:center;margin:12px 0;font-size:15px">${B.esc(line)}${law}</div>`;
  }
});
})();
