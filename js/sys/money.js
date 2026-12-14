/* BoboLife — dinheiro: banco, investimentos, cripto, empréstimos, impostos e custo de vida */
'use strict';
(function () {
const B = window.B;
const M = B.sys.money = {};
// sem fonte de renda nenhuma (emprego, aposentadoria, carreira especial ou negócio)
M.noIncome = G => !G.job && !G.pension && !(G.career && G.career.special) && !(G.biz && G.biz.length);
const UI = () => B.ui;

M.ASSETS = [
  { s: 'BOBO3', n: 'Bobobrás', d: 'Petróleo e gás', p: 38, vol: 0.28, dr: 0.06, icon: '🛢️' },
  { s: 'VBOB3', n: 'Valebobo', d: 'Mineração', p: 62, vol: 0.3, dr: 0.05, icon: '⛏️' },
  { s: 'ITBO4', n: 'BoboBank', d: 'Banco', p: 31, vol: 0.18, dr: 0.07, icon: '🏦' },
  { s: 'MGBO3', n: 'Magazine Boba', d: 'Varejo', p: 9, vol: 0.55, dr: 0.04, icon: '🛍️' },
  { s: 'ABOB3', n: 'Ambobev', d: 'Bebidas', p: 14, vol: 0.12, dr: 0.05, icon: '🍺' },
  { s: 'EMBB3', n: 'Embrabobo', d: 'Aviões', p: 45, vol: 0.32, dr: 0.07, icon: '✈️' },
  { s: 'BTEC', n: 'BoboTech Inc.', d: 'Big tech (EUA)', p: 180, vol: 0.4, dr: 0.12, icon: '💻' },
  { s: 'PTBO3', n: 'PetBobo', d: 'Pet shops', p: 7, vol: 0.45, dr: 0.03, icon: '🐶' }
];
M.CRYPTO = [
  { s: 'BBC', n: 'BoboCoin', d: 'A cripto original', p: 350000, vol: 0.85, dr: 0.08, icon: '🪙' },
  { s: 'ETB', n: 'Etherbobo', d: 'Contratos inteligentes (às vezes)', p: 15000, vol: 1.0, dr: 0.06, icon: '💠' },
  { s: 'DGB', n: 'DogeBobo', d: 'Moeda-meme do cachorro', p: 0.8, vol: 1.5, dr: 0.05, icon: '🐕', meme: 1 }
];
const all = () => M.ASSETS.concat(M.CRYPTO);

const initMarket = G => {
  if (G.market) return;
  G.market = {};
  all().forEach(a => { const p = a.p * B.randf(0.7, 1.3); G.market[a.s] = { p, h: [p] }; });
  G.invest = G.invest || { stocks: {}, crypto: {} };
  G.invest.poup = 0; G.invest.tes = 0;
};
B.on('newLife', initMarket, 5);

const step = (a, G) => {
  const m = G.market[a.s]; if (!m) return;
  let r = a.dr + B.gauss(0, a.vol);
  if (G.flags.w_crise === G.year) r -= 0.25;
  if (G.flags.w_boom === G.year) r += 0.15;
  if (a.meme && B.chance(0.06)) r += B.randf(2, 8);
  if (a.meme && B.chance(0.08)) r -= 0.7;
  const np = m.p * Math.exp(Math.max(-2.5, Math.min(2.5, r)) - a.vol * a.vol / 2);
  // sem piso de preço (era uma opção grátis): abaixo de 1% do preço-base o ativo quebra, a posição vira pó e ele relança
  if (np < a.p * 0.01) {
    const inv = G.invest || {}, had = (inv.stocks && inv.stocks[a.s]) || (inv.crypto && inv.crypto[a.s]);
    if (inv.stocks) delete inv.stocks[a.s]; if (inv.crypto) delete inv.crypto[a.s]; if (inv.cost) delete inv.cost[a.s];
    m.p = a.p * B.randf(0.7, 1.3); m.h = [m.p];
    if (had) B.log(`${a.n} (${a.s}) quebrou e foi deslistada. Seu investimento virou pó. 📉`, 'bad');
    return;
  }
  m.p = np;
  m.h.push(m.p); if (m.h.length > 24) m.h.shift();
};
M.portfolioValue = (G = B.G) => {
  if (!G.market) return 0;
  let v = (G.invest.poup || 0) + (G.invest.tes || 0);
  for (const [s, q] of Object.entries(G.invest.stocks || {})) v += q * (G.market[s] ? G.market[s].p : 0);
  for (const [s, q] of Object.entries(G.invest.crypto || {})) v += q * (G.market[s] ? G.market[s].p : 0);
  return v;
};
M.tax = sal => {
  const s = sal / B.G.cpi; let t = 0;
  const br = [[28000, 0], [60000, 0.075], [120000, 0.15], [250000, 0.225], [Infinity, 0.275]];
  let prev = 0;
  for (const [lim, rate] of br) { if (s > prev) t += (Math.min(s, lim) - prev) * rate; prev = lim; }
  return Math.round(t * B.G.cpi);
};
// renda tributável fora do emprego (cachês, salários de carreiras especiais, lucro de negócios, aluguéis, publis):
// B.earn credita como B.money e acumula; o IR sai uma vez por ano (afterYear), pela mesma tabela do salário, empilhado sobre ele
B.earn = d => { const G = B.G; d = Math.round(d); if (G && d > 0 && G.me && G.me.age >= 18) G.txAcc = (G.txAcc || 0) + d; return B.money(d); };
B.on('afterYear', G => {
  const v = G.txAcc || 0; G.txAcc = 0;
  if (v <= 0 || G.dead || G.me.age < 18) return;
  const sal = G.job ? B.sys.career.salary(G) : 0;
  const t = M.tax(sal + v) - M.tax(sal);
  if (t > 0) { B.money(-t); G.yr.tax = (G.yr.tax || 0) + t; if (t >= B.price(5000)) B.log(`🦁 O Leão levou ${B.fmt(t)} de imposto de renda sobre cachês, lucros e outras rendas.`); }
}, 20);

B.on('year', G => {
  if (!G.market) initMarket(G);
  all().forEach(a => step(a, G));
  // renda fixa (acompanha a inflação do ano): poupança ~inflação + 0,5% (isenta); Tesouro inflação + 3–5%, com 15% de IR sobre o rendimento
  const inf = G.infl ?? 0.04;
  if (G.invest.poup > 0) G.invest.poup = Math.round(G.invest.poup * (1 + inf + 0.005));
  if (G.invest.tes > 0) G.invest.tes = Math.round(G.invest.tes * (1 + (inf + B.randf(0.03, 0.05)) * 0.85));
  const a = G.me.age;
  // imposto de renda
  if (G.job) { const sal = B.sys.career.salary(G); const t = M.tax(sal); if (t > 0) { B.money(-t); G.yr.tax = t; } }
  // custo de vida
  if (a >= 18 && !G.prison && !B.away()) {
    const sp = B.spouse && B.spouse();
    // casal sem teto aluga um apartamento, mas só com as contas no azul (endividado, segue de favor até se acertar)
    if (sp && !G.home && !G.rent && G.money >= 0 && !(B.sys.home && B.sys.home.comFilho && B.sys.home.comFilho(G))) {
      G.rent = { name: 'Apartamento do casal', cost: 14000 }; B.setFlag('movedOut');
      const recem = sp.married != null ? a - sp.married <= 1 : !G.flags.casalApt;
      if (G.flags.despejoY) B.log(`Com as contas de volta ao azul, você e ${B.first(sp)} alugaram um apartamento de novo. Adeus, colchão inflável e caixas no corredor.`, 'good');
      else if (recem) B.log(`Casad${B.o()}, você e ${B.first(sp)} foram morar juntos num apartamento alugado. Dividir o controle remoto é o novo desafio.`);
      else B.log(`Você e ${B.first(sp)} alugaram um apartamento para chamar de lar. A primeira briga foi sobre onde fica o sofá.`);
      G.flags.casalApt = G.flags.casalApt || G.year; delete G.flags.despejoY;
    }
    // despejo: aluguel atrasado demais e conta no vermelho
    if (G.rent && G.money < -B.price(40000) && B.chance(0.5)) {
      const pais = B.parents().some(p => !p.away && p.alive);
      G.rent = null;
      B.log(pais && !sp ? `Você foi despejad${B.o()} e voltou para o seu quarto de infância. O pôster ainda estava na parede.` : `Você foi despejad${B.o()}. ${sp ? 'Vocês foram' : 'Você foi'} morar de favor na casa ${pais ? 'dos seus pais' : 'de um parente'}, com as caixas da mudança no corredor.`, 'bad');
      if (!(pais && !sp)) G.flags.despejoY = G.year;
      B.stat('hap', -8); B.memory('Foi despejad' + B.o(), '📦');
    }
    const withParents = !G.home && B.parents().some(p => !p.away) && !G.rent && !sp;
    let c = withParents ? 0 : (!G.home && !G.rent ? 7000 : 16000);
    if (B.trait('economico')) c *= 0.85; if (B.trait('gastador')) c *= 1.15;
    if (G.lifestyle === 'luxo' && G.flags.serasa) { G.lifestyle = 'normal'; B.log('Com o nome no Serasa, o cartão black foi cancelado. O estilo de vida voltou ao normal (à força).', 'bad'); }
    if (G.lifestyle === 'luxo') c *= 4; if (G.lifestyle === 'simples') c *= 0.7;
    c = B.price(c);
    // já afundad@ em dívida e sem renda: ninguém mais empresta pra pagar aluguel — vive de bico, favor e marmita
    const noIncome = M.noIncome(G);
    if (c && noIncome && G.money < -B.price(20000)) { c = G.money < -B.price(100000) ? 0 : Math.round(c * 0.35); if (B.chance(0.25)) B.log(B.pick(['Sem renda e sem crédito, você viveu de bico, favor de parente e marmita congelada.', 'O ano foi no aperto: sofá de amigo, bico no fim de semana e miojo de jantar.']), 'bad'); B.stat('hap', -2); }
    if (c) B.money(-c); G.yr.living = c;
    // aposentadoria que não cobre as contas: o saldo afunda, mas pelo menos o diário explica (de tempos em tempos)
    if (G.flags.retired && G.pension && !G.job && G.money < 0 && G.year - (G.flags.aposAperto || 0) >= 8 && B.chance(0.5)) { G.flags.aposAperto = G.year; B.log(B.pick(['A aposentadoria não fecha a conta: aluguel, mercado e farmácia comem o benefício antes do dia 20, e o saldo segue no vermelho.', 'O benefício do INSS chega no dia 5 e vai embora no dia 6. As contas da casa são maiores que a aposentadoria, e o vermelho do extrato só cresce.']), 'bad'); }
    if (G.lifestyle === 'luxo') B.stat('hap', 3); if (G.lifestyle === 'simples') B.stat('hap', -1);
    if (withParents && a >= 30 && a - (G.flags.paisLog || 0) >= 8 && B.chance(0.4)) { G.flags.paisLog = a; B.log(B.pick(['Você tem ' + a + ' anos e ainda mora com seus pais. A roupa suja vai pro cesto e volta limpa, como mágica.', 'Aos ' + a + ', você ainda divide o banheiro com seus pais. Seu pai bate na porta depois de 4 minutos.', 'Sua mãe ainda separa a sua marmita. Você tem ' + a + ' anos e não reclama.']), ''); }
  }
  // empréstimo
  if (G.loan && G.loan.left > 0) {
    const pay = Math.min(G.loan.left, G.loan.yearly);
    G.money -= pay; G.loan.left -= pay;
    if (G.loan.left <= 0) { G.loan = null; B.log('Você quitou seu empréstimo no banco!', 'good'); }
  }
  // dívidas
  if (G.money < -B.price(500000)) {
    // falência pessoal: liquida bens e renegocia o resto
    let got = 0;
    for (const a of G.assets.slice()) { got += Math.max(0, Math.round(a.value * 0.5) - (a.loan || 0)); }
    G.assets = []; G.home = null;
    for (const b of (G.biz || [])) got += Math.round(b.value * 0.4);
    G.biz = [];
    got += Math.round(B.sys.money.portfolioValue(G)); G.invest.stocks = {}; G.invest.crypto = {}; G.invest.poup = 0; G.invest.tes = 0;
    G.money = Math.max(Math.round(G.money + got), -B.price(60000));
    G.flags.serasa = true; B.incFlag('personalBankrupt');
    B.stat('hap', -20);
    B.log('Você declarou FALÊNCIA PESSOAL. O banco levou quase tudo, renegociou o resto e te deu um panfleto de educação financeira.', 'bad big');
    B.memory('Declarou falência pessoal', '📉');
  }
  if (G.money < 0 && G.me.age < 18) { /* menor: a família cobre o rombo, sem juros nem Serasa */ if (B.parents().length && B.chance(0.5)) { G.money = 0; B.log('Seus pais cobriram suas dívidas (e o sermão veio de brinde).'); } }
  else if (G.money < 0) {
    // juros do cheque especial: 12% a.a., mas só sobre os primeiros R$ 100 mil (de hoje) — acima disso o banco
    // para de rolar a dívida e manda para a cobrança (sem bola de neve infinita para quem não tem renda)
    // sem renda nenhuma e com a dívida já na cobrança, ela fica parada (o banco desistiu de rolar)
    if (!(M.noIncome(G) && G.money < -B.price(100000))) G.money = Math.round(G.money - Math.min(-G.money, B.price(100000)) * 0.12);
    if (G.money < -B.price(20000)) B.stat('hap', -2); // dívida grande tira o sono
    if (!G.flags.serasa && G.money < -B.price(5000)) { G.flags.serasa = true; B.log('Seu nome foi parar no Serasa. As ligações de cobrança começaram.', 'bad'); B.stat('hap', -6); }
    if (G.money < -B.price(80000) && B.chance(0.2)) M.repossess();
  } else if (G.flags.serasa && G.money > 0) { G.flags.serasa = false; B.log('Você limpou seu nome no Serasa! 🧼', 'good'); }
  // fundo fiduciário
  if (a === 18 && G.flags.trustFund) { const tf = B.price(G.flags.trustFund); B.money(tf); B.log(`Você recebeu seu fundo fiduciário da família: ${B.fmt(tf)}! 💰`, 'good big'); G.flags.trustFund = 0; } // valor definido ao nascer, em reais de hoje
}, 50);

M.repossess = () => {
  const G = B.G;
  // primeiro o banco resgata os investimentos (é dinheiro parado)
  const pv = Math.round(M.portfolioValue(G));
  if (pv > 0) {
    G.invest.stocks = {}; G.invest.crypto = {}; G.invest.poup = 0; G.invest.tes = 0;
    B.money(pv);
    B.log(`O banco resgatou seus investimentos (${B.fmt(pv)}) para cobrir a dívida.`, 'bad');
    if (G.money >= 0) return;
  }
  // depois, o bem com mais valor livre (valor de leilão menos o que ainda deve dele)
  const eq = a => Math.round(a.value * 0.6) - (a.loan || 0);
  const it = G.assets.filter(a => a.value > 0).sort((a, b) => eq(b) - eq(a))[0];
  if (!it) return;
  G.assets = G.assets.filter(a => a !== it);
  if (G.home === it.uid) G.home = null;
  B.money(Math.max(0, eq(it))); // o leilão quita o financiamento; o que sobrar abate a dívida (nunca aumenta)
  B.log(`O banco tomou seu bem "${it.name}" para pagar as dívidas.`, 'bad big');
};

// ---------- telas ----------
const pct = (a, b) => b ? ((a / b - 1) * 100) : 0;
M.view = () => {
  const G = B.G;
  if (G.me.age < 12) return { title: 'Banco', items: [{ empty: `Você é muito ${B.g('novo', 'nova')} para ter conta no banco. Tente o cofrinho de porquinho.` }] };
  const pv = M.portfolioValue();
  return {
    title: 'Banco & investimentos',
    top: `<div class="prof"><div class="pa" style="font-size:46px">🏦</div><div><h4>${B.fmt(G.money)}</h4><p>Saldo em conta · Patrimônio ${B.fmt(B.netWorth())}</p></div></div>`,
    items: [
      { h: 'Renda fixa' },
      { icon: '🐷', t: 'Poupança', s: 'Inflação + 0,5% ao ano · resgate quando quiser', r: B.fmt(G.invest.poup || 0), fn: () => M.fixed('poup', 'Poupança') },
      { icon: '🏛️', t: 'Tesouro Bobo Direto', s: 'Inflação + 3 a 5% ao ano · 15% de IR no rendimento', r: B.fmt(G.invest.tes || 0), fn: () => M.fixed('tes', 'Tesouro') },
      { h: 'Bolsa de valores', r: 'preço' },
      ...M.ASSETS.map(a => M.row(a, 'stocks')),
      { h: 'Criptomoedas', r: 'alto risco' },
      ...M.CRYPTO.map(a => M.row(a, 'crypto')),
      { h: 'Crédito' },
      G.loan ? { icon: '📄', t: 'Empréstimo ativo', s: `Quitação hoje: ${B.fmt(M.loanPayoff(G))} · ${B.fmt(G.loan.yearly)}/ano`, fn: () => M.payLoan() } : { icon: '💳', t: 'Pedir empréstimo', s: 'Juros de banco brasileiro (prepare-se)', fn: () => M.askLoan() },
      { h: 'Resumo do ano' },
      { icon: '🧾', t: 'Imposto de renda', r: B.fmt(G.yr.tax || 0) },
      ...(G.me.age >= 18 ? [{ icon: '🛒', t: 'Custo de vida', r: B.fmt(G.yr.living || 0), fn: () => UI().push(M.viewLife) }] : []),
      { icon: '📊', t: 'Investimentos totais', r: B.fmt(pv) }
    ]
  };
};
M.row = (a, kind) => {
  const G = B.G, m = G.market[a.s]; if (!m) return null;
  const q = (G.invest[kind] || {})[a.s] || 0;
  const ch = pct(m.p, m.h[m.h.length - 2] || m.p);
  return { icon: a.icon, t: `${a.n} (${a.s})`, s: q ? `Você tem ${q < 1 ? q.toFixed(4) : B.num(q)} · ${B.fmt(q * m.p)}` : a.d, r: `${M.price(m.p)} ${ch >= 0 ? '▲' : '▼'}${Math.abs(ch).toFixed(0)}%`, fn: () => UI().push(() => M.viewAsset(a, kind)) };
};
M.price = p => p < 10 ? 'R$ ' + p.toFixed(2).replace('.', ',') : B.fmt(p);
M.viewAsset = (a, kind) => {
  const G = B.G, m = G.market[a.s];
  const q = (G.invest[kind] || {})[a.s] || 0;
  const cost = (G.invest.cost || {})[a.s] || 0;
  return {
    title: a.n,
    top: `<div class="prof"><div class="pa" style="font-size:46px">${a.icon}</div><div><h4>${M.price(m.p)}</h4><p>${B.esc(a.s)} · ${B.esc(a.d)}</p><p>${q ? `Posição: ${B.fmt(q * m.p)} (${pct(q * m.p, cost) >= 0 ? '+' : ''}${pct(q * m.p, cost).toFixed(0)}%)` : 'Você não tem este ativo'}</p></div></div><div class="chart" style="padding:4px 6px">${UI().chart(m.h.map((p, i) => ({ p, i })), [{ name: 'Preço (últimos anos)', c: '#ff5a4e', get: x => x.p, fill: 1 }])}</div>`,
    items: [
      { icon: '🟢', t: 'Comprar', s: 'Investir um valor em R$', fn: () => M.buy(a, kind) },
      q ? { icon: '🔴', t: 'Vender tudo', s: 'Resgatar ' + B.fmt(q * m.p), fn: () => M.sell(a, kind, 1) } : null,
      q ? { icon: '🟠', t: 'Vender metade', fn: () => M.sell(a, kind, 0.5) } : null,
      { note: kind === 'crypto' ? 'Criptomoedas podem multiplicar ou virar pó em um ano. Invista só o que pode perder.' : 'Ações oscilam ano a ano. No longo prazo, costumam subir (costumam).' }
    ]
  };
};
M.buy = async (a, kind) => {
  const G = B.G;
  if (G.money <= 0) return UI().info('Sem saldo', 'Você não tem dinheiro em conta.', '💸');
  const v = await UI().ask('Comprar ' + a.s, `Quanto investir? Saldo: ${B.fmt(G.money)}`, String(Math.floor(G.money / 2)), { icon: a.icon, max: 14 });
  const n = Math.round(+String(v || '').replace(/\D/g, ''));
  if (!n) return;
  UI().act(() => {
    if (!B.pay(n)) return { t: 'Saldo insuficiente.', icon: '💸', c: 'bad' };
    const q = n / G.market[a.s].p;
    G.invest[kind][a.s] = (G.invest[kind][a.s] || 0) + q;
    G.invest.cost = G.invest.cost || {}; G.invest.cost[a.s] = (G.invest.cost[a.s] || 0) + n;
    B.incFlag('trades');
    return { t: `Você investiu ${B.fmt(n)} em ${a.n}.`, icon: a.icon, toast: true };
  });
};
M.sell = (a, kind, frac) => UI().act(() => {
  const G = B.G; const q = G.invest[kind][a.s] || 0; if (!q) return null;
  const sq = q * frac; const v = Math.round(sq * G.market[a.s].p);
  const cost = (G.invest.cost || {})[a.s] || 0;
  const prof = v - cost * frac;
  G.invest[kind][a.s] = q - sq; if (G.invest[kind][a.s] < 1e-9) delete G.invest[kind][a.s];
  if (G.invest.cost) G.invest.cost[a.s] = cost * (1 - frac);
  const ir = prof > 0 ? Math.round(prof * 0.15) : 0; // 15% de IR sobre o ganho de capital
  B.money(v - ir);
  if (prof > B.price(1e6)) B.setFlag('bigTrade');
  if (prof > 0) B.stat('hap', Math.min(15, Math.round(Math.log10(prof + 1))));
  return { t: `Você vendeu ${a.n} por ${B.fmt(v)} (${prof >= 0 ? 'lucro' : 'prejuízo'} de ${B.fmt(Math.abs(prof))}${ir ? `; ${B.fmt(ir)} de IR` : ''}).`, icon: a.icon, c: prof >= 0 ? 'good' : 'bad' };
});
M.fixed = async (k, name) => {
  const G = B.G;
  const i = await UI().modal({ icon: k === 'poup' ? '🐷' : '🏛️', title: name, text: `Aplicado: ${B.fmt(G.invest[k] || 0)} · Saldo: ${B.fmt(G.money)}`, choices: [{ t: 'Aplicar' }, { t: 'Resgatar tudo' }, { t: 'Cancelar' }] });
  if (i === 0) {
    const v = await UI().ask('Aplicar em ' + name, 'Quanto?', String(Math.max(0, Math.floor(G.money / 2))), { icon: '💰', max: 14 });
    const n = Math.round(+String(v || '').replace(/\D/g, ''));
    if (n) UI().act(() => { if (!B.pay(n)) return { t: 'Saldo insuficiente.', icon: '💸' }; G.invest[k] = (G.invest[k] || 0) + n; return { t: `${B.fmt(n)} aplicados (${name}).`, icon: '💰', toast: true, nolog: true }; });
  } else if (i === 1) UI().act(() => { const v = G.invest[k] || 0; if (!v) return null; G.invest[k] = 0; B.money(v); return { t: `Você resgatou ${B.fmt(v)} (${name}).`, icon: '💰', toast: true, nolog: true }; });
};
M.askLoan = async () => {
  const G = B.G;
  if (G.me.age < 18) return UI().info('Banco', 'Menores de idade não podem pegar empréstimo.', '🏦');
  if (G.loan) return UI().info('Banco', 'Você já tem um empréstimo ativo. Quite esse antes de pedir outro.', '📄');
  const inc = G.job ? B.sys.career.salary() : 0;
  const max = G.flags.serasa ? 0 : Math.round((inc * 3 + Math.max(0, B.netWorth()) * 0.3) / 1000) * 1000;
  if (max < 1000) return UI().info('Crédito negado', G.flags.serasa ? 'Seu nome está sujo no Serasa.' : 'Sem renda comprovada, sem empréstimo.', '🚫');
  const v = await UI().ask('Empréstimo', `O banco aprova até ${B.fmt(max)}. Juros de 25% ao ano, para pagar em 5 anos. Quanto?`, String(Math.round(max / 2)), { icon: '💳', max: 14 });
  const n = Math.min(max, Math.round(+String(v || '').replace(/\D/g, '')));
  if (!n) return;
  UI().act(() => { const total = Math.round(n * 1.25 ** 2.6); G.loan = { left: total, yearly: Math.round(total / 5) }; B.money(n); return { t: `Você pegou ${B.fmt(n)} emprestados. Vai pagar ${B.fmt(total)} no total. O gerente sorriu.`, icon: '💳' }; });
};
// quitação antecipada: valor presente das parcelas que faltam (juros de 25% a.a.), não a soma com os juros futuros
M.loanPayoff = (G = B.G) => { const l = G && G.loan; if (!l || !(l.left > 0)) return 0; if (!(l.yearly > 0)) return l.left; return Math.min(l.left, Math.round(l.yearly * (1 - Math.pow(1.25, -(l.left / l.yearly))) / 0.25)); };
M.payLoan = () => UI().act(() => {
  const G = B.G; if (!G.loan) return null;
  const due = M.loanPayoff(G);
  if (!B.pay(due)) return { t: `Você precisa de ${B.fmt(due)} para quitar.`, icon: '💸', c: 'bad' };
  G.loan = null; return { t: 'Empréstimo quitado! Você está livre do banco.', icon: '🎉', c: 'good' };
});
M.viewLife = () => {
  const G = B.G, cur = G.lifestyle || 'normal';
  return {
    title: 'Estilo de vida',
    items: [
      { note: 'Define quanto você gasta por ano com comida, roupas, lazer e contas (morando ' + B.g('sozinho', 'sozinha') + ').' },
      ...[['simples', '🥫', 'Simples', 'Arroz, feijão e ovo. Gasta 30% menos, um pouco menos feliz.'], ['normal', '🍽️', 'Normal', 'Vida equilibrada.'], ['luxo', '🥂', 'Luxuosa', 'Restaurantes, grifes e Ubobo Black. 4x o custo, mais feliz.']]
        .map(([k, i, t, s]) => ({ icon: i, t: t + (cur === k ? ' ✓' : ''), s: k === 'luxo' && G.flags.serasa ? 'Bloqueado: nome no Serasa, nada de cartão black.' : s, hot: cur === k, dis: k === 'luxo' && !!G.flags.serasa, fn: () => { if (k === 'luxo' && G.flags.serasa) return; if (cur !== k) B.log(`Novo estilo de vida: ${t.toLowerCase()}.`); G.lifestyle = k; UI().refresh(); UI().toast('Estilo de vida: ' + t, i); } }))
    ]
  };
};
})();
