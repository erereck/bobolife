/* BoboLife — crime: delitos, polícia, julgamento, prisão, fuga e máfia */
'use strict';
(function () {
const B = window.B;
const K = B.sys.crime = {};
const UI = () => B.ui;
const low = s => s.charAt(0).toLowerCase() + s.slice(1);

K.CRIMES = [
  { id: 'pichar', icon: '🎨', t: 'Pichar um muro', min: 12, catch: 0.2, loot: [0, 0], yrs: [0, 1], karma: -3, sev: 1, txt: 'Você pichou "BOBO ESTEVE AQUI" no muro da prefeitura.' },
  { id: 'furto', icon: '🛒', t: 'Furtar uma loja', min: 12, catch: 0.25, loot: [30, 900], yrs: [0, 1], karma: -5, sev: 1, txt: 'Você saiu da loja com {loot} em mercadorias escondidas no casaco.' },
  { id: 'carteira', icon: '👛', t: 'Bater carteira', min: 12, catch: 0.3, loot: [20, 1500], yrs: [1, 2], karma: -6, sev: 2, txt: 'Você surrupiou uma carteira com {loot} no metrô.' },
  { id: 'golpe', icon: '📲', t: 'Aplicar golpe do Pix', min: 16, catch: 0.22, loot: [800, 25000], yrs: [1, 4], karma: -10, sev: 2, mal: 1, txt: () => `Você fingiu ser ${B.g('o "sobrinho', 'a "sobrinha')} com número novo" e faturou {loot}.` },
  { id: 'arrombar', icon: '🔓', t: 'Arrombar uma casa', min: 15, catch: 0.3, loot: [1000, 30000], yrs: [2, 5], karma: -10, sev: 3, mini: 'lock', txt: 'Você arrombou uma casa vazia e levou {loot} em objetos.' },
  { id: 'carro', icon: '🚗', t: 'Roubar um carro', min: 16, catch: 0.35, loot: [5000, 45000], yrs: [2, 6], karma: -12, sev: 3, mini: 'lock', txt: 'Você levou um carro e vendeu no desmanche por {loot}.' },
  { id: 'hack', icon: '💻', t: 'Hackear um banco', min: 15, catch: 0.3, loot: [10000, 600000], yrs: [3, 8], karma: -10, sev: 3, need: () => B.skill('programacao') >= 50, needT: 'Programação 50+', mini: 'simon', txt: 'Você invadiu o sistema de um banco e transferiu {loot} pra uma conta laranja.' },
  { id: 'contrabando', icon: '📦', t: 'Contrabandear eletrônicos', min: 18, catch: 0.35, loot: [15000, 150000], yrs: [3, 7], karma: -8, sev: 3, txt: () => `Você trouxe uma van de eletrônicos ${B.G.country === 'BR' ? 'do Paraguai' : 'pela fronteira'} e lucrou {loot}.` },
  { id: 'banco', icon: '🏦', t: 'Assaltar um banco', min: 18, catch: 0.62, loot: [80000, 2500000], yrs: [8, 20], karma: -20, sev: 4, mini: 'lock', txt: 'VOCÊ ASSALTOU UM BANCO e fugiu com {loot}!' },
  { id: 'sonegar', icon: '🧾', t: 'Sonegar impostos', min: 18, catch: 0.2, loot: [0, 0], yrs: [2, 5], karma: -6, sev: 2, need: () => B.hasJob() || (B.G.biz && B.G.biz.length), needT: 'uma fonte de renda', txt: 'Você "esqueceu" de declarar o imposto e economizou {loot}.' }
];
// internação de menor (Centro Socioeducativo; pode passar dos 18 lá dentro): ações e textos próprios
const juvP = (G = B.G) => !!(G && G.prison) && (G.me.age < 18 || /Socioeducativo/.test(G.prison.name || ''));
K.juv = juvP;
// preso idoso ou muito doente: nada de malhar, brigar ou fugir pelo túnel
const fragil = (G = B.G) => G.me.age >= 70 || G.me.hea < 30;
const JAILS = ['Presídio Bobo de Segurança Máxima', 'Penitenciária Estadual de Bobolândia', 'Cadeião Municipal', 'Complexo Penitenciário Papuda dos Bobos', 'Presídio Central'];

K.imprison = (years, crime) => {
  const G = B.G;
  years = Math.max(1, Math.round(years));
  const juv = G.me.age < 18;
  if (juv) years = Math.min(years, 3); // menor: medida socioeducativa de internação, no máximo 3 anos
  if (G.job) { B.sys.career.quit(true); }
  G.prison = { left: years, total: years, crime, respect: B.rand(10, 30), name: juv ? 'Centro Socioeducativo' : B.pick(G.country && G.country !== 'BR' ? ['Penitenciária Central', 'Presídio Municipal', 'Casa de Detenção do Cais'] : JAILS), served: 0, gang: null };
  G.record.push({ crime, age: G.me.age, years });
  if (G.flags.prisonYrs == null) G.flags.prisonYrs = 0;
  G.flags.wanted = false;
  B.stat('hap', -20);
  B.parents().forEach(p => B.bond(p, -15));
  const pt = B.partner(); if (pt) { B.bond(pt, -25); if (B.chance(0.35) && pt.rel !== 'conjuge') { pt.rel = 'ex'; B.log(`${B.first(pt)} terminou com você por carta.`, 'bad'); } }
  B.log(juv ? `A juíza da Vara da Infância aplicou ${B.anos(years)} de medida de internação por ${crime}. Destino: ${G.prison.name}.` : `Você foi condenad${B.o()} a ${B.anos(years)} de prisão por ${crime}. Destino: ${G.prison.name}.`, 'bad big');
  if (B.sys.special && B.sys.special.endFor) B.sys.special.endFor(G); // mandato, contrato de jogador, gravadora e matrícula acabam aqui
  B.memory(juv ? `Internad${B.o()} por ${crime}` : `Pres${B.o()} por ${crime}`, '⛓️');
  B.incFlag('prisonTimes');
  if (B.ui) B.ui.close && setTimeout(() => B.ui.close(), 50);
};

// polícia te pegou
K.caught = (c, extra = '') => new Promise(resolve => {
  const G = B.G;
  const yrs = B.rand(c.yrs[0], c.yrs[1]);
  const minor = G.me.age < 18;
  if (minor && c.sev <= 2) {
    B.parents().forEach(p => B.bond(p, -12)); B.stat('hap', -6);
    G.record.push({ crime: low(c.t) + ' (menor)', age: G.me.age, years: 0 });
    return resolve({ t: `${extra}A polícia te pegou e chamou ${B.osPais(1)}. Você levou a maior bronca da sua vida e ficou de castigo por meses.`, icon: '🚓', c: 'bad' });
  }
  if (yrs === 0) { const f = B.price(B.rand(500, 3000)); B.money(-f); return resolve({ t: `${extra}A polícia te pegou! Você pagou multa de ${B.fmt(f)} e prestou serviço comunitário.`, icon: '🚓', c: 'bad' }); }
  B.popup({
    icon: '🚓', title: 'Você foi ' + B.g('pego', 'pega') + '!', text: `${extra}A polícia te prendeu por ${low(c.t)}. Pena prevista: até ${B.anos(c.yrs[1])}.`,
    choices: [
      { t: 'Defensor público (grátis)', sub: '30% de absolvição', fx: () => K.trial(c, yrs, 0.3, 0) },
      { t: 'Advogado particular', sub: `${B.fmt(B.price(25000))} · 55%`, cond: () => B.cash() >= B.price(25000), fx: () => K.trial(c, yrs, 0.55, B.price(25000)) },
      { t: 'Advogado estrela', sub: `${B.fmt(B.price(200000))} · 82%`, cond: () => B.cash() >= B.price(200000), fx: () => K.trial(c, yrs, 0.82, B.price(200000)) },
      { t: 'Oferecer um "cafezinho" ao policial', sub: `${B.fmt(B.price(5000 * c.sev))} · arriscado`, cond: () => B.cash() >= B.price(5000 * c.sev), fx: () => { B.money(-B.price(5000 * c.sev)); if (B.chance(0.45)) { B.stat('karma', -5); return { t: 'O policial aceitou o "cafezinho" e te liberou. ' + (B.G.country === 'BR' ? 'Brasil...' : 'Certas coisas não precisam de tradução.'), c: 'good' }; } K.imprison(yrs + 2, low(c.t) + ' e corrupção ativa'); return { t: 'O policial era honesto. Você ganhou mais 2 anos por corrupção ativa.', c: 'bad' }; } },
      { t: 'Tentar fugir correndo', sub: 'Tudo ou nada', fx: () => { if (B.chance(0.25 + (B.trait('atleta') ? 0.15 : 0))) { G.flags.wanted = true; return { t: 'Você pulou um muro e sumiu na viela! Agora você é procurad' + B.o() + '.', c: 'good' }; } K.imprison(yrs + 3, low(c.t) + ' e fuga'); return { t: 'Você tropeçou no meio-fio. Foram mais 3 anos de pena.', c: 'bad' }; } }
    ]
  });
  resolve(null);
});
K.trial = (c, yrs, p, cost) => {
  if (cost) B.money(-cost);
  if (B.trait('sortudo')) p += 0.08;
  if (B.G.record.length > 1) p -= 0.15;
  if (B.chance(p)) { B.stat('hap', 10); return { t: `O juiz bateu o martelo: INOCENTE! Você saiu livre do tribunal. ⚖️`, c: 'good' }; }
  K.imprison(yrs, low(c.t));
  return { t: `Culpad${B.o()}! O martelo bateu, e não foi a seu favor.`, c: 'bad' }; // a pena e o presídio já foram para o diário em K.imprison
};

K.commit = async c => {
  const G = B.G;
  if (G.prison) return null;
  if (!B.limit('crime', 3)) return { t: 'Você já abusou da sorte este ano. A polícia está de olho.', icon: '👀' };
  if (c.need && !c.need()) return { t: 'Você precisa de: ' + c.needT, icon: '🚫' };
  let pc = c.catch;
  if (B.trait('encrenqueiro')) pc -= 0.07; if (c.mal && B.trait('malandro')) pc -= 0.1; if (B.trait('sortudo')) pc -= 0.05; if (B.trait('azarado')) pc += 0.1;
  if (G.mafia) pc -= 0.06 + G.mafia.rank * 0.02;
  if (G.flags.wanted) pc += 0.15;
  // prefixo do minijogo: um texto para quando dá certo e outro para quando a polícia pega (nada de "fechadura aberta como profissional!" e preso em seguida)
  let bonus = '', bonusPego = '';
  if (c.mini === 'lock') { const r = await B.mini.timing({ title: c.icon + ' ' + c.t, sub: 'Pare o ponteiro na zona verde para abrir a fechadura!', speed: c.sev >= 4 ? 1.7 : 1.2 }); if (r >= 2) { pc -= 0.18; bonus = 'Fechadura aberta como um profissional! '; bonusPego = 'Você abriu a fechadura como um profissional, mas alguém viu tudo. '; } else if (r === 1) pc -= 0.06; else { pc += 0.2; bonus = 'Você fez barulho com a fechadura, mas a rua continuou dormindo. '; bonusPego = 'Você fez barulho com a fechadura... '; } }
  if (c.mini === 'simon') { const r = await B.mini.simon({ title: '💻 Invasão', sub: 'Repita a sequência do firewall', rounds: 5 }); if (r >= 5) { pc -= 0.2; bonus = 'Firewall derrubado! '; bonusPego = 'Você derrubou o firewall, mas deixou rastro. '; } else if (r < 3) { pc += 0.25; bonus = 'O firewall te detectou, mas ninguém conferiu o alerta. '; bonusPego = 'O firewall detectou você... '; } }
  B.stat('karma', c.karma);
  B.incFlag('crimes');
  if (B.chance(B.clamp(pc, 0.03, 0.95))) return K.caught(c, bonusPego);
  let loot = B.price(B.rand(c.loot[0], c.loot[1]));
  if (c.id === 'sonegar') loot = Math.round((B.hasJob() ? B.sys.career.salary() : B.price(80000)) * B.randf(0.1, 0.25));
  if (B.age() < 18) loot = Math.round(loot * 0.15); // quem compra de menor paga merreca
  if (loot) B.money(loot);
  B.stat('hap', B.rand(1, 5));
  if (c.id === 'banco') { B.setFlag('bankRobber'); B.memory('Assaltou um banco', '🏦'); B.fame(5); }
  G.flags.crimeLoot = (G.flags.crimeLoot || 0) + loot;
  return { t: bonus + (typeof c.txt === 'function' ? c.txt() : c.txt).replace('{loot}', B.fmt(loot)), icon: c.icon, c: 'good' };
};

// ---------- ciclo anual ----------
B.on('year', G => {
  if (G.flags.wanted && !G.prison && B.chance(0.25)) { K.imprison(B.rand(3, 8), 'fuga e crimes anteriores'); return; }
  if (G.mafia && !G.prison) {
    const r = K.RANKS[G.mafia.rank];
    B.money(B.price(r.pay)); B.stat('karma', -2);
    if (B.chance(0.06 + G.mafia.rank * 0.015)) { B.log('A polícia fez uma operação contra a máfia!', 'bad'); K.imprison(B.rand(4, 12), 'organização criminosa'); G.mafia = null; }
  }
  const P = G.prison; if (!P) return;
  P.left--; P.served++;
  G.flags.prisonYrs = (G.flags.prisonYrs || 0) + 1; // anos efetivamente cumpridos (obituário)
  B.stat('hap', -B.rand(2, 6));
  const jv = juvP(G);
  if (P.left <= 0) {
    G.prison = null; G.flags.soltoY = G.year;
    B.log(jv ? 'Você cumpriu a medida e saiu da unidade socioeducativa. Na saída, a técnica te deu um abraço e o certificado da oficina. ☀️' : B.freshPick('cr_solto', ['Você cumpriu sua pena e saiu da prisão! O sol parece mais brilhante. ☀️', 'Pena cumprida até o último dia: você saiu da prisão com uma sacola, os documentos e a rua inteira na sua frente. Ela estava muito larga. ☀️', 'Você saiu da prisão e parou na primeira padaria. Demorou dez minutos para escolher: fazia tempo que ninguém perguntava o que você queria. ☀️', 'Você cumpriu a pena e saiu da prisão. O portão fez o mesmo barulho de sempre, só que do lado de lá. ☀️']), 'good big');
    B.memory(jv ? 'Saiu da unidade socioeducativa' : 'Saiu da prisão', '🔓');
    B.stat('hap', 15);
    return;
  }
  if (!P.gang && B.chance(0.15)) B.log(jv ? B.pick(['Teve confusão na ala C. Você ficou quiet' + B.o() + ' no seu canto.', B.g('Seu colega', 'Sua colega') + ' de quarto fala dormindo. Sobre futebol.', 'A comida da unidade hoje foi "surpresa". Ninguém sabe o que era.', 'Você ganhou o campeonato de pingue-pongue da unidade.']) : B.pick(['Teve rebelião no pavilhão B. Você se escondeu debaixo do beliche.', B.g('Seu colega', 'Sua colega') + ' de cela ronca como um trator.', 'A comida da cadeia hoje foi "surpresa". Ninguém sabe o que era.', 'Você ganhou um campeonato de dominó na cadeia.']));
  if (P.respect < 20 && B.chance(0.2)) { B.stat('hea', -B.rand(3, 8)); B.log(jv ? `${B.g('Uns internos mais velhos', 'Umas internas mais velhas')} te encurralaram no pátio até a monitora chegar.` : B.freshPick('cr_empurra', ['Teve empurrão na fila do banho de sol, e sobrou para você. Uma semana de joelho roxo e de passo curto.', 'Discutiram por causa do canal da TV do pavilhão, e o cotovelo que sobrou achou as suas costelas. Doeu rir por uns dias, e a ala estava engraçada.', 'Sumiu um rádio na galeria e, por um dia, acharam que era você. O rádio apareceu. O galo na sua testa ficou mais uma semana.', 'Você sentou no banco errado do refeitório. Ninguém explicou com palavras, e agora você sabe de quem é.', 'O jogo do pátio terminou em bolo de gente, e você estava embaixo do bolo. Ninguém lembra do placar.']), 'bad'); }
}, 80);

// ---------- telas ----------
K.view = () => {
  const G = B.G;
  const items = [];
  items.push({ note: '⚠️ Crimes reduzem seu karma e podem te levar para a cadeia. Até 3 por ano.' });
  if (G.flags.wanted) items.push({ note: '🚨 Você é procurad' + B.o() + ' pela polícia!' });
  K.CRIMES.forEach(c => {
    const ok = B.age() >= c.min && (!c.need || c.need());
    items.push({ icon: c.icon, t: c.t, s: ok ? `Risco ${Math.round(c.catch * 100)}% · pena até ${B.anos(c.yrs[1])}` : (B.age() < c.min ? `A partir de ${c.min} anos` : 'Requer ' + c.needT), dis: !ok, fn: ok ? () => UI().act(() => K.commit(c)) : null });
  });
  if (B.age() >= 18) {
    items.push({ h: 'Crime organizado' });
    if (G.mafia) {
      const r = K.RANKS[G.mafia.rank];
      items.push({ icon: '🕴️', t: `Máfia dos Bobos · ${r.n}`, s: `Renda de ${B.fmt(B.price(r.pay))}/ano`, meter: { v: G.mafia.rep, c: '#26303f' } });
      items.push({ icon: '💼', t: 'Fazer um "serviço"', s: 'Reputação ↑, risco ↑', fn: () => UI().act(K.job) });
      items.push({ icon: '🚪', t: 'Sair da máfia', s: 'Eles não gostam disso...', fn: () => UI().act(K.leave) });
    } else items.push({ icon: '🕴️', t: 'Entrar para a Máfia dos Bobos', s: 'Só aceitam quem tem "currículo"', fn: () => UI().act(K.joinMafia) });
  }
  return { title: 'Crimes', items };
};
K.RANKS = [{ n: 'Olheiro', pay: 12000 }, { n: 'Soldado', pay: 35000 }, { n: 'Capanga', pay: 80000 }, { n: 'Tenente', pay: 200000 }, { n: 'Capo', pay: 600000 }, { n: 'Chefão', pay: 2000000 }];
K.joinMafia = () => {
  const G = B.G;
  if (!B.limit('mafia', 1)) return null;
  if (G.record.length === 0 && (G.flags.crimes || 0) < 3) return { t: 'O cara de terno riu: "Volta quando tiver ficha corrida, ' + B.g('playboy', 'patricinha') + '."', icon: '🕴️' };
  if (B.chance(0.6 + (B.trait('encrenqueiro') ? 0.2 : 0))) { G.mafia = { rank: 0, rep: 20 }; B.stat('karma', -10); B.memory('Entrou para a máfia', '🕴️'); return { t: 'Você beijou o anel do Chefão. Bem-vind' + B.o() + ' à família. 🕴️', icon: '🕴️', c: 'good' }; }
  return { t: 'A máfia recusou você. "Muito fichinha."', icon: '🕴️', c: 'bad' };
};
K.job = async () => {
  const G = B.G, m = G.mafia;
  if (!B.limit('mafiajob', 2)) return { t: 'O Chefão disse para você ficar na moita por um tempo.', icon: '🤫' };
  const task = B.pick(['cobrar uma dívida de um comerciante', 'levar um pacote misterioso', 'vigiar um rival', 'dar um "susto" em um delator', 'lavar dinheiro numa pizzaria']);
  if (B.chance(0.2 + m.rank * 0.03)) return K.caught({ t: 'Crime organizado', yrs: [3, 10], sev: 4 }, `Deu ruim durante o serviço (${task}). `);
  m.rep = B.clamp(m.rep + B.rand(8, 18)); const pay = B.price(B.rand(5000, 30000) * (m.rank + 1)); B.money(pay); B.stat('karma', -4);
  let t = `Você foi ${task}. O Chefão te pagou ${B.fmt(pay)}.`;
  if (m.rep >= 80 && m.rank < K.RANKS.length - 1) { m.rank++; m.rep = 20; t += ` Você foi promovid${B.o()} a ${K.RANKS[m.rank].n}!`; if (m.rank === 5) { B.memory('Virou o Chefão da máfia', '👑'); B.setFlag('godfather'); } }
  return { t, icon: '💼', c: 'good' };
};
K.leave = async () => {
  if (!await UI().confirm('Sair da máfia?', 'Ninguém sai da família... ou sai?', 'Sair', 'Ficar', '🚪')) return null;
  const G = B.G; G.mafia = null;
  if (B.chance(0.25)) { B.stat('hea', -30); return { t: 'A máfia mandou um "recado" no seu caminho de casa. Você foi parar no hospital.', icon: '🏥', c: 'bad' }; }
  B.stat('karma', 5);
  return { t: 'Você saiu da máfia e mudou de bairro. Por via das dúvidas.', icon: '🚪' };
};

// prisão
// gangues guardadas sem artigo ("a gangue Sem-Sobremesa"); saves antigos podem ter "Os Sem-Sobremesa"
const GANGS = ['Bobos do Norte', 'Irmandade do Dominó', 'Sem-Sobremesa', 'Cartel do Sabonete'];
const gangN = g => String(g || '').replace(/^Os /, '');
// resultados de prisão mudam só G.prison (pena, respeito): keep garante popup e linha no diário, em vez de toast
const pk = r => (r && typeof r === 'object' ? Object.assign({ keep: true }, r) : r);
// internação de menor: estudo, oficina, esporte e defensor público (sem gangue, briga, fuga nem advogado pago)
const juvView = (G, P) => ({
  title: P.name,
  top: `<div class="prof"><div class="pa" style="font-size:52px">🏫</div><div><h4>Faltam ${B.anos(P.left)}</h4><p>Medida de internação: ${B.esc(P.crime)} · cumpriu ${P.served}/${P.total}</p><p>Convivência na ala: ${P.respect}%</p></div></div>`,
  items: [
    { icon: '🛠️', t: 'Oficina profissionalizante', s: 'Marcenaria, padaria ou informática', fn: () => UI().act(() => { if (!B.limit('pwork', 1)) return null; G.flags.goodBehavior = (G.flags.goodBehavior || 0) + 1; const o = B.pick([['marcenaria', 'Na oficina de marcenaria você fez um banquinho que não balança. O instrutor sentou nele na frente de todo mundo, como prova.'], ['culinaria', 'Na oficina de padaria você aprendeu a sovar pão. O seu saiu torto, mas foi o primeiro a acabar no café da manhã.'], ['programacao', 'Na oficina de informática você montou uma página na internet com a receita do bolo da sua avó. Teve 12 visitas, 11 suas.']]); B.skill(o[0], 4); return pk({ t: o[1], icon: '🛠️', c: 'good' }); }) },
    { icon: '📖', t: 'Aulas do supletivo', s: 'Inteligência · conta na avaliação', fn: () => UI().act(() => { if (!B.limit('pread', 1)) return null; B.stat('int', B.rand(2, 5)); if (B.chance(0.4)) G.flags.goodBehavior = (G.flags.goodBehavior || 0) + 1; return pk({ t: B.pick(['Você fez as provas do supletivo e tirou a melhor nota de matemática da ala. A professora colou na parede.', 'Você leu três livros da biblioteca da unidade e escreveu uma redação sobre liberdade. A técnica guardou uma cópia na sua pasta.']), icon: '📖', c: 'good' }); }) },
    { icon: '⚽', t: 'Futebol na quadra', s: 'Saúde e amizades na ala', fn: () => UI().act(() => { if (!B.limit('pgym', 1)) return null; B.stat('hea', B.rand(2, 4)); P.respect = B.clamp(P.respect + B.rand(2, 5)); return pk({ t: B.pick(['Você fez dois gols no futebol da quadra e ganhou apelido novo. Dessa vez, um bom.', 'Pelada na quadra da unidade: você foi pro gol e pegou um pênalti. A ala inteira te carregou até o refeitório.']), icon: '⚽', c: 'good' }); }) },
    { icon: '🤝', t: 'Bom comportamento', s: 'Ajudar nas tarefas da ala', fn: () => UI().act(() => { if (!B.limit('pgood', 1)) return null; G.flags.goodBehavior = (G.flags.goodBehavior || 0) + 1; B.stat('karma', 1); return pk({ t: 'Você ajudou na limpeza da ala sem ninguém pedir. O monitor anotou no relatório, com caneta azul e um "parabéns" sublinhado.', icon: '🤝', c: 'good' }); }) },
    { icon: '📝', t: 'Pedir revisão da medida', s: 'Defensor público, sem custo · uma vez por ano', fn: () => UI().act(() => K.review()) }
  ]
});
K.prisonView = () => {
  const G = B.G, P = G.prison;
  if (juvP(G)) return juvView(G, P);
  const fr = fragil(G);
  const items = [
    fr ? { icon: '🚶', t: 'Caminhar no pátio', s: 'Saúde, no seu ritmo', fn: () => UI().act(() => { if (!B.limit('pgym', 2)) return null; B.stat('hea', B.rand(1, 3)); return { t: 'Você deu voltas no pátio devagar, apoiad' + B.o() + ' na parede da quadra. Os mais novos abriram caminho, por respeito.', icon: '🚶', c: 'good' }; }) }
      : { icon: '🏋️', t: 'Malhar no pátio', s: 'Saúde e respeito', fn: () => UI().act(() => { if (!B.limit('pgym', 2)) return null; B.stat('hea', B.rand(2, 5)); P.respect = B.clamp(P.respect + B.rand(2, 6)); return { t: 'Você fez flexões até não sentir os braços.', icon: '🏋️', c: 'good' }; }) },
    { icon: '📚', t: 'Ler na biblioteca', s: 'Inteligência · reduz pena (remição)', fn: () => UI().act(() => { if (!B.limit('pread', 1)) return null; B.stat('int', B.rand(2, 5)); if (B.chance(0.3) && P.left > 1) { P.left--; return pk({ t: 'Você leu 4 livros e ganhou remição de pena! -1 ano.', icon: '📚', c: 'good' }); } return { t: 'Você leu "Memórias Póstumas de Brás Cubas" e se identificou.', icon: '📚' }; }) },
    { icon: '🍳', t: 'Trabalhar na cozinha', s: 'Bom comportamento', fn: () => UI().act(() => { if (!B.limit('pwork', 1)) return null; G.flags.goodBehavior = (G.flags.goodBehavior || 0) + 1; B.skill('culinaria', 4); return pk({ t: 'Você trabalhou na cozinha. A gororoba ficou 3% melhor.', icon: '🍳', c: 'good' }); }) },
    { icon: '🤝', t: 'Entrar numa gangue', s: P.gang ? 'Já está em uma' : 'Proteção e respeito', fn: () => UI().act(() => { if (P.gang) return { t: `Você já faz parte da gangue ${gangN(P.gang)}.`, icon: '🤝' }; P.gang = B.pick(GANGS); P.respect = B.clamp(P.respect + 20); B.stat('karma', -3); return pk({ t: `Você entrou para a gangue ${P.gang}. Ninguém mais mexe com você.`, icon: '🤝', c: 'good' }); }) },
    !fr && { icon: '🥊', t: B.g('Brigar com um detento', 'Brigar com uma detenta'), s: 'Respeito na base do soco', fn: () => UI().act(async () => { if (!B.limit('pfight', 1)) return null; const w = await B.mini.fight({ name: B.pick(B.G.me.g === 'f' ? ['Tatuada', 'Marretinha', 'Neide Marmita', 'Sobrancelha', 'Cabeção'] : ['Tatuado', 'Marretinha', 'Zé Marmita', 'Bigode', 'Cabeção']), power: B.rand(40, 75) }); if (w) { P.respect = B.clamp(P.respect + 15); return pk({ t: 'Você venceu a briga. O pavilhão inteiro te respeita agora.', icon: '🥊', c: 'good' }); } B.stat('hea', -12); P.respect = B.clamp(P.respect - 8); return pk({ t: 'Você apanhou na frente de todo mundo.', icon: '🤕', c: 'bad' }); }) },
    { icon: '📝', t: 'Pedir liberdade condicional', s: 'Após cumprir 1/3 da pena', fn: () => UI().act(() => K.parole()) },
    !fr && { icon: '🕳️', t: 'Tentar fugir', s: 'Labirinto · fracasso = +anos', fn: () => UI().act(K.escape) },
    { icon: '⚖️', t: 'Contratar advogado para recorrer', s: B.fmt(B.price(40000)), fn: () => UI().act(() => { if (!B.limit('appeal', 1)) return null; if (!B.pay(B.price(40000))) return { t: 'Sem dinheiro para o advogado.', icon: '💸' }; if (B.chance(0.3)) { const r = Math.min(P.left, B.rand(1, 3)); P.left -= r; if (P.left <= 0) { G.prison = null; return { t: 'O recurso foi aceito! Você está LIVRE!', icon: '🔓', c: 'good big' }; } return pk({ t: `O recurso reduziu sua pena em ${B.anos(r)}.`, icon: '⚖️', c: 'good' }); } return { t: 'O recurso foi negado.', icon: '⚖️', c: 'bad' }; }) }
  ].filter(Boolean);
  return {
    title: P.name,
    top: `<div class="prof"><div class="pa" style="font-size:52px">⛓️</div><div><h4>Faltam ${B.anos(P.left)}</h4><p>Crime: ${B.esc(P.crime)} · cumpriu ${P.served}/${P.total}</p><p>Respeito: ${P.respect}%${P.gang ? ' · Gangue: ' + B.esc(gangN(P.gang)) : ''}</p></div></div>`,
    items
  };
};
// revisão da medida socioeducativa (menor): defensor público, sem custo; pesa a avaliação da equipe técnica
K.review = () => {
  const G = B.G, P = G.prison;
  if (!P) return null;
  if (!B.limit('parole', 1)) return { t: 'A revisão já foi pedida este ano. A próxima avaliação da equipe técnica é no ano que vem.', icon: '📝' };
  const ch = Math.min(0.75, 0.2 + (G.flags.goodBehavior || 0) * 0.08 + (P.served >= 1 ? 0.1 : 0));
  if (B.chance(ch)) { G.prison = null; B.stat('hap', 15); B.memory('Saiu da unidade socioeducativa', '🔓'); return { t: 'A equipe técnica deu parecer favorável e a juíza encerrou a internação. O resto da medida vai ser em liberdade assistida, com visita da assistente social uma vez por mês.', icon: '🔓', c: 'good big' }; }
  return pk({ t: 'O defensor público levou o pedido, mas a juíza manteve a internação por mais um tempo. "Continue assim", disse a técnica, e pôs seu nome na lista da oficina nova.', icon: '📝' });
};
K.prisonPeople = () => {
  const fam = B.G.npcs.filter(p => p.alive && ['mae', 'pai', 'irmao', 'conjuge', 'namorado', 'noivo', 'filho', 'melhoramigo', 'avo'].includes(p.rel));
  return { title: 'Visitas', items: [{ note: 'Na prisão, só família e pessoas próximas podem te visitar.' }, ...fam.map(p => ({ av: p, t: B.name(p), s: B.relName(p), meter: { v: p.bond }, fn: () => UI().act(() => { if (!B.limit('visit_' + p.id, 1)) return null; if (B.chance(p.bond / 100)) { B.bond(p, 5); B.stat('hap', 6); return { t: `${B.first(p)} veio te visitar e trouxe ${B.pick(['bolo de fubá', 'pacotes de bolacha pra trocar', 'notícias de casa', 'um abraço'])}.`, icon: '🫂', c: 'good' }; } B.bond(p, -3); return { t: `${B.first(p)} não apareceu no dia de visita.`, icon: '😔', c: 'bad' }; }) }))] };
};
K.parole = () => {
  const G = B.G, P = G.prison;
  if (!B.limit('parole', 1)) return { t: 'Só um pedido por ano.', icon: '📝' };
  if (P.served < P.total / 3) return { t: 'Você ainda não cumpriu 1/3 da pena.', icon: '📝' };
  const ch = 0.25 + (G.flags.goodBehavior || 0) * 0.1 - (P.gang ? 0.1 : 0);
  if (B.chance(ch)) { G.prison = null; B.stat('hap', 15); B.memory('Ganhou condicional', '🔓'); return { t: 'Liberdade condicional concedida! Você está fora!', icon: '🔓', c: 'good big', confetti: true }; }
  return { t: 'Condicional negada. "Comportamento insuficiente."', icon: '📝', c: 'bad' };
};
K.escape = async () => {
  const G = B.G;
  if (!B.limit('escape', 1)) return { t: 'Os guardas reforçaram a segurança. Tente ano que vem.', icon: '👮' };
  const ok = await B.mini.maze({ title: '🕳️ Fuga!', sub: 'Chegue à saída 🚪 sem encostar nos guardas 👮' });
  if (!G.prison) return null;
  if (ok) { G.prison = null; G.flags.wanted = true; B.stat('hap', 12); B.setFlag('escaped'); B.memory('Fugiu da prisão', '🏃'); return { t: 'VOCÊ FUGIU DA PRISÃO! Mas agora é procurad' + B.o() + ' pela polícia.', icon: '🏃', c: 'good big' }; }
  G.prison.left += 2; G.prison.total += 2; G.prison.respect = B.clamp(G.prison.respect + 5);
  return { keep: true, t: `Os guardas te pegaram. +2 anos de pena. Mas ${B.g('os detentos', 'as detentas')} te respeitam mais.`, icon: '👮', c: 'bad' };
};
})();

/* eventos de dentro da prisão */
(function () {
const B = window.B;
const P = () => B.G.prison || { left: 0, total: 0, respect: 0 };
// menor (ou quem cumpre medida no Centro Socioeducativo): internos e unidade em vez de detentos e presídio
const juv = () => B.age() < 18 || /Socioeducativo/.test((B.G.prison && B.G.prison.name) || '');
B.ev({ id: 'p_rebeliao', min: 12, max: 120, p: 0.12, once: false, prison: true, cond: G => !!G.prison, icon: '🔥', title: 'Rebelião!',
  text: () => `${juv() ? B.g('Os internos', 'As internas') + ' da ala' : B.g('Os detentos', 'As detentas') + ' do pavilhão'} começaram uma rebelião. ${[`Colchões pegando fogo, gritaria e ${B.g('um cara de cueca', 'uma moça de pijama')} no telhado.`, 'O motivo oficial é a comida. O motivo real é o ventilador, quebrado desde o verão passado.', 'Bateram caneca na grade por uma hora, e alguém começou a cantar. Agora ninguém sabe se é protesto ou festa.'][((P() || {}).served || 0) % 3]}`,
  choices: [
    { t: 'Liderar a rebelião', fx: () => { if (B.chance(0.4)) { P().respect = B.clamp(P().respect + 25); B.fame(2); return { t: `Você virou o porta-voz da rebelião e conseguiu melhorias na comida. Lenda ${juv() ? 'da unidade' : 'do presídio'}!`, c: 'good' }; } P().left += 2; P().total += 2; return { t: 'A rebelião foi contida e você foi identificad' + B.o() + ' como líder. +2 anos.', c: 'bad' }; } },
    { t: 'Se esconder debaixo do beliche', fx: () => { P().respect = B.clamp(P().respect - 5); return 'Você passou 9 horas debaixo do beliche comendo bolacha. Sobreviveu.'; } },
    { t: () => (juv() ? 'Ajudar os monitores' : 'Ajudar os guardas'), fx: () => { B.stat('karma', 4); P().respect = B.clamp(P().respect - 20); B.G.flags.goodBehavior = (B.G.flags.goodBehavior || 0) + 2; return { t: `${juv() ? 'Os monitores' : 'Os guardas'} anotaram sua colaboração. ${juv() ? B.g('Os internos', 'As internas') : B.g('Os detentos', 'As detentas')} também. Durma de olho aberto.`, c: 'bad' }; } }
  ] });
B.ev({ id: 'p_tunel', min: 14, max: 90, p: 0.08, once: false, prison: true, cond: G => !!G.prison && P().left > 1 && !juv() && G.me.age < 70 && G.me.hea >= 30, icon: '🥄', title: 'O túnel',
  text: () => `${B.g('Seu colega', 'Sua colega')} de cela está cavando um túnel com uma colher há 3 anos. ${B.g('Ele', 'Ela')} te convida para a fuga.`,
  choices: [
    { t: 'Fugir junto', fx: G => { if (B.chance(0.35)) { G.prison = null; G.flags.wanted = true; B.setFlag('escaped'); B.memory('Fugiu da prisão por um túnel', '🕳️'); return { t: 'Vocês saíram num bueiro do outro lado da rua. LIBERDADE! (Procurad' + B.o() + ', mas livre.)', c: 'good big' }; } P().left += 3; P().total += 3; return { t: 'O túnel foi dar direto na sala do diretor. +3 anos.', c: 'bad' }; } },
    { t: 'Dedurar o túnel', fx: G => { G.flags.goodBehavior = (G.flags.goodBehavior || 0) + 3; P().respect = B.clamp(P().respect - 30); B.stat('karma', -2); return { t: 'Você ganhou pontos com a direção e um inimigo mortal na cela.', c: 'bad' }; } },
    { t: 'Fingir um ronco', fx: () => 'Você virou para o lado e continuou dormindo. Ele continua cavando.' }
  ] });
B.ev({ id: 'p_carta', min: 12, max: 120, p: 0.15, once: false, prison: true, cond: G => !!G.prison, setup: () => { const p = B.pick(B.npcs(['mae', 'pai', 'filho', 'conjuge', 'melhoramigo', 'irmao', 'avo'])); return p ? { p } : null; }, icon: '✉️',
  fx: (G, c) => { B.stat('hap', 6); B.bond(c.p, 4); return { t: `Você recebeu uma carta ${B.gp(c.p, 'do seu', 'da sua')} ${B.relName(c.p).toLowerCase()}, ${B.first(c.p)}: "${B.pick(['Estamos te esperando aqui fora.', juv() ? 'Mandei um bolo, mas os monitores comeram.' : 'Mandei um bolo, mas os guardas comeram.', 'Se comporta, viu?', 'O cachorro sente sua falta.'])}"`, c: 'good' }; } });
B.ev({ id: 'p_artesanato', min: 12, max: 120, p: 0.12, once: false, prison: true, cond: G => !!G.prison, icon: '🧺', title: 'Oficina de artesanato',
  text: () => juv() ? 'A unidade abriu uma oficina de artesanato. Dizem que conta na avaliação.' : 'A prisão abriu uma oficina de artesanato. Dizem que ajuda na remição de pena.',
  choices: [
    { t: 'Fazer tapetes de crochê', fx: G => { B.skill('desenho', 3); if (B.chance(0.4) && P().left > 1) { P().left--; return { t: 'Seus tapetes fizeram sucesso na feira da prisão. Remição: -1 ano!', c: 'good' }; } return B.freshPick('p_tapete', ['Você fez um tapete torto, mas feito com amor.', 'Seu tapete era para ser redondo. Ganhou cantos por conta própria, e ficou melhor.', 'Você errou a conta dos pontos e o tapete virou um gorro. A ala disputou o gorro.']); } },
    { t: 'Esculpir sabonetes', fx: () => { B.skill('desenho', 4); B.stat('hap', 3); return B.freshPick('p_sabonete', ['Você esculpiu um sabonete em formato de pato. Obra-prima.', 'Você esculpiu um sabonete em formato de casa, com portinha. Ninguém teve coragem de usar.', 'Seu sabonete em formato de barco afundou no primeiro banho. O tema era realismo.', 'Você fez um busto do instrutor em sabonete de coco. O nariz ficou generoso, e ele pediu para levar.']); } }
  ] });
B.ev({ id: 'p_protecao', min: 15, max: 90, p: 0.1, prison: true, cond: G => !!G.prison && !G.prison.gang, icon: '💪', title: 'Proteção',
  text: () => { const f = B.G.me.g === 'f', d = f ? 'dela' : 'dele', e = f ? 'ela' : 'ele'; return juv() ? `${f ? 'Uma interna mais velha e enorme' : 'Um interno mais velho e enorme'}, apelidad${f ? 'a' : 'o'} de Armário, oferece proteção em troca de umas tarefas: lavar a roupa ${d} e ouvir os poemas que ${e} escreve.` : `${f ? 'Uma detenta enorme apelidada' : 'Um detento enorme chamado'} de Armário oferece proteção em troca de "favores" (lavar a roupa ${d} e ouvir os poemas que ${e} escreve).`; },
  choices: [
    { t: 'Aceitar', fx: G => { P().respect = B.clamp(P().respect + 20); B.skill('escrita', 3); return { t: `Agora ninguém mexe com você. Os poemas ${B.g('do', 'da')} Armário são surpreendentemente bons.`, c: 'good' }; } },
    { t: 'Recusar', fx: G => { if (B.chance(0.5)) { if (juv()) { B.stat('hap', -6); B.stat('hea', -3); return { t: `${B.g('O', 'A')} Armário não gostou da recusa e passou a te dar encontrões no pátio até ${B.g('um monitor', 'uma monitora')} intervir.`, c: 'bad' }; } B.stat('hea', -5); return { t: `${B.g('O', 'A')} Armário não gostou da recusa e te deu um encontrão no corredor que valeu por três. Depois leu o poema mesmo assim.`, c: 'bad' }; } P().respect = B.clamp(P().respect + 10); return { t: `Você recusou com firmeza e ganhou o respeito ${juv() ? 'da ala' : 'do pavilhão'}.`, c: 'good' }; } }
  ] });
B.on('afterYear', G => {
  if (!G.prison || G.dead) return;
  const blk = G.log[G.log.length - 1];
  if (blk && blk.items.length) return;
  if (G.me.age < 18) { B.log(B.pick(['Mais um ano na unidade socioeducativa. Você fez supletivo, oficina de marcenaria e muita reflexão.', 'Você virou ' + B.g('o rei', 'a rainha') + ' do pingue-pongue da unidade.', 'A assistente social disse que você está "evoluindo". Você achou bonito.', 'Você aprendeu a fazer pão na oficina. É o melhor pão da unidade (o único).'])); return; }
  B.log(B.pick(['Mais um ano atrás das grades. Você riscou mais 365 tracinhos na parede.', 'Você virou ' + B.g('o rei', 'a rainha') + ' do truco no pavilhão.', 'A comida continua horrível. Você já inventou 14 receitas com macarrão instantâneo.', 'Você leu a Bíblia, o dicionário e um manual de geladeira.', B.g('Seu colega', 'Sua colega') + ' de cela decidiu aprender gaita. Foi um ano longo.']));
}, 96);
})();
