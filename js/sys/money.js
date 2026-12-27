/* BoboLife — dinheiro: banco, investimentos, cripto, empréstimos, impostos e custo de vida */
'use strict';
(function () {
const B = window.B;
const M = B.sys.money = {};
// sem fonte de renda nenhuma (emprego, aposentadoria, carreira especial ou negócio)
M.noIncome = G => !G.job && !G.pension && !(G.career && G.career.special) && !(G.biz && G.biz.length);
// sem renda, ou só com o benefício assistencial (um salário mínimo): para o banco e as contas, é quem está quebrado
M.broke = G => M.noIncome(G) || !!(G.flags && G.flags.bpc && G.flags.retired && !G.job && !(G.career && G.career.special) && !(G.biz && G.biz.length));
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
    if (had) B.log(`${a.n} (${a.s}) ${B.freshPick('mo_quebrou', ['quebrou e foi deslistada. Seu investimento virou pó.', 'quebrou e saiu da bolsa. O seu investimento agora vale o papel, e nem papel tinha.', 'quebrou. O comunicado aos investidores tinha três linhas, e uma era “atenciosamente”.', 'quebrou e foi deslistada. Você entrou no aplicativo para ver, e no lugar do gráfico tinha um traço.'])} 📉`, 'bad');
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
// notícia só na primeira vez e quando o valor muda muito; nos outros anos, só se sobrar espaço no diário
const LEAO = [v => `🦁 O Leão levou ${v} de imposto de renda sobre cachês, lucros e outras rendas.`, v => `🦁 Imposto de renda sobre o que entrou fora do salário: ${v}. O Leão jantou bem.`, v => `🦁 Você juntou os recibos, somou os lucros e pagou ${v} de imposto de renda. O Leão respondeu com um protocolo.`, v => `🦁 Deu ${v} de imposto de renda sobre as suas outras rendas. A contadora disse que podia ser pior, e explicou como.`, v => `🦁 O imposto de renda sobre lucros e cachês deu ${v}. Você leu o número devagar, para dar tempo de ele diminuir.`, v => `🦁 Imposto sobre o que você ganhou por fora: ${v}. Por fora de casa, porque da Receita não foi.`, v => `🦁 A Receita mandou a conta dos seus outros ganhos: ${v}. Veio com um bom-dia no começo.`, v => `🦁 ${v} de imposto de renda este ano. Dava para comprar um leão.`, v => `🦁 Você pagou ${v} de imposto sobre lucros e cachês, e perguntou se tinha desconto à vista. Não tinha.`, v => `🦁 O contador escreveu ${v} num papelzinho, dobrou e empurrou pela mesa. Era o imposto do ano.`, v => `🦁 Foram ${v} de imposto de renda sobre o que entrou por fora. O programa travou em 99% e, infelizmente, destravou.`, v => `🦁 O Leão ficou com ${v} dos seus outros ganhos. Mandou recibo, e você jura que o papel veio mordido.`, v => `🦁 Você declarou tudo o que ganhou por fora, até o que preferia esquecer. Imposto do ano: ${v}.`, v => `🦁 ${v} de imposto de renda sobre lucros e cachês. Você arredondou para baixo em voz alta, para ver se pegava.`, v => `🦁 O imposto dos seus outros ganhos deu ${v}. A contadora virou o monitor para você ler sem ninguém precisar dizer.`, v => `🦁 ${v} de imposto sobre os seus outros ganhos. O sistema pediu para confirmar que você não é um robô, e nessa hora você preferia ser.`, v => `🦁 O imposto do que entrou por fora deu ${v}. Dizem que vira asfalto. Você escolheu mentalmente um buraco.`, v => `🦁 Imposto do ano sobre lucros e cachês: ${v}. O Leão assinou “cordialmente”.`];
M.leao = t => {
  const G = B.G, tx = (B.freshPick ? B.freshPick('leao', LEAO) : LEAO[0])(B.fmt(t)), real = t / (G.cpi || 1);
  const ir = G.fz && G.fz.ir, r = G.txLog ? real / G.txLog : 9, faz = G.year - (G.txLogY || 0); // uma notícia de imposto por ano, no máximo
  if (!(ir && ir.logY === G.year) && (!G.txLog || (r > 4 && faz >= 3) || ((r > 1.5 || r < 0.5) && faz >= 8))) { G.txLog = Math.round(real); G.txLogY = G.year; B.log(tx); } else if (faz >= 4 && !(ir && ir.logY === G.year)) B.cor({ k: 'leao', p: 1, fn: () => { G.txLogY = G.year; return tx; } });
};
B.on('afterYear', G => {
  const v = G.txAcc || 0; G.txAcc = 0;
  if (v <= 0 || G.dead || G.me.age < 18) return;
  const sal = G.yr.salPaid || 0; // o salário que de fato entrou no ano (career.js)
  const t = M.tax(sal + v) - M.tax(sal);
  if (t > 0) { B.money(-t); G.yr.tax = (G.yr.tax || 0) + t; if (t >= B.price(5000)) M.leao(t); }
}, 20);
// as contas que chegam depois do balanço (aluguel, cuidados, obra): quem tem dinheiro aplicado não atravessa o ano no cheque especial
B.on('afterYear', G => { if (!G.dead && G.money < 0 && G.me.age >= 18) M.cover(G); }, 95);

B.on('year', G => {
  if (!G.market) initMarket(G);
  all().forEach(a => step(a, G));
  // renda fixa (acompanha a inflação do ano): poupança ~inflação + 0,5% (isenta); Tesouro inflação + 3–5%, com 15% de IR sobre o rendimento
  const inf = G.infl ?? 0.04;
  if (G.invest.poup > 0) G.invest.poup = Math.round(G.invest.poup * (1 + inf + 0.005));
  if (G.kidSave > 0) G.kidSave = Math.round(G.kidSave * (1 + inf + 0.005)); // poupança da infância rende como a poupança
  if (G.invest.tes > 0) G.invest.tes = Math.round(G.invest.tes * (1 + (inf + B.randf(0.03, 0.05)) * 0.85));
  const a = G.me.age;
  // imposto de renda sobre o salário que entrou no ano (vale também no ano da demissão; na promoção, sobre a faixa que pagou)
  { const sal = G.yr.salPaid || 0; const t = sal > 0 ? M.tax(sal) : 0; if (t > 0) { B.money(-t); G.yr.tax = t; } }
  // conta no vermelho: antes de tudo, o dinheiro aplicado cobre o rombo (falta de caixa não é pobreza)
  if (G.money < 0 && a >= 18) M.cover(G);
  // custo de vida
  if (a >= 18 && !G.prison && !B.away()) {
    const sp = B.spouse && B.spouse();
    // casal sem teto aluga um apartamento, mas só com as contas no azul (endividado, segue de favor até se acertar)
    const pj = B.partner && B.partner(), par = sp || (pj && pj.livesWith && pj.alive !== false ? pj : null);
    if (par && !G.home && !G.rent && G.money >= 0 && !(B.sys.home && B.sys.home.comFilho && B.sys.home.comFilho(G))) {
      const rc = B.rico(G); // quem tem milhões aluga coisa grande, e só até achar a que vai comprar
      G.rent = rc ? { name: 'Cobertura alugada', cost: 90000 } : { name: 'Apartamento do casal', cost: 12000 }; B.setFlag('movedOut'); // dividido com o cônjuge que trabalha (M.rentDue)
      const recem = !!sp && (sp.married != null ? a - sp.married <= 1 : !G.flags.casalApt);
      if (G.flags.despejoY) B.log(`Com as contas de volta ao azul, você e ${B.first(par)} alugaram um apartamento de novo. Adeus, colchão inflável e caixas no corredor.`, 'good');
      else if (recem) B.log(`${B.freshPick('mn_casa', [`Casad${B.gpar(sp, 'os', 'as')}, você e ${B.first(sp)} foram morar junt${B.gpar(sp, 'os', 'as')}`, `Na semana do casamento, você e ${B.first(sp)} fizeram a mudança e foram morar`, `O endereço agora é um só: você e ${B.first(sp)} foram morar`])} ${rc ? 'numa cobertura alugada, até achar uma para comprar' : 'num apartamento alugado'}. ${B.freshPick('mn_junto', ['Dividir o controle remoto é o novo desafio.', 'Vocês descobriram que têm dois abridores de lata e nenhum pano de prato.', 'Na primeira noite, ninguém sabia qual interruptor era de qual luz.', 'O colchão chegou numa terça. A cama, num sábado de outro mês.', 'A vizinha de porta trouxe um bolo e quarenta perguntas.', 'Agora existe um lado da cama, e a escolha foi rápida demais para ser justa.'])}`);
      else B.log(`Você e ${B.first(par)} alugaram ${rc ? 'uma cobertura, até achar uma para comprar.' : 'um apartamento para chamar de lar.'} ${B.freshPick('mn_lar', ['A primeira briga foi sobre onde fica o sofá.', 'O sofá não passou na porta. Passou pela janela, com a rua dando palpite.', 'Na primeira noite, jantaram em cima de uma caixa escrita “frágil”.', 'A torneira da cozinha já veio com um pingo, e o pingo já tem nome.', 'A chave gira ao contrário. Vocês já aprenderam, e as visitas não.', 'O interfone toca no apartamento de vocês quando alguém chama o vizinho. Já conhecem todas as visitas dele.', 'Na janela da sala, entre dois prédios, aparece um pedaço de morro. Foi o que decidiu.'])}`);
      G.flags.casalApt = G.flags.casalApt || G.year; delete G.flags.despejoY;
    }
    // a cobertura era “até achar uma para comprar”: quando o dinheiro encolhe, a mudança vem antes do rombo
    if (G.rent && G.rent.name === 'Cobertura alugada' && !B.rico(G) && G.money < B.price(G.rent.cost * 3)) {
      const al = 12000; G.rent.name = par ? 'Apartamento do casal' : 'Apartamento menor'; G.rent.cost = al; if (B.sys.home && B.sys.home.mudou) B.sys.home.mudou(G);
      B.log(`${par ? `Você e ${B.first(par)} fizeram` : 'Você fez'} a conta da cobertura no verso de um envelope e ${par ? 'mudaram' : 'mudou'} para um apartamento de ${B.fmt(B.price(al))} por ano. ${B.freshPick('mn_menor', ['O sofá foi vendido para o morador novo. Ele não passava na porta de lá, e na de cá também não.', 'Da janela nova dá para ver a cobertura. Tem roupa no varal.', 'Metade das caixas não foi aberta em oito anos. Continuam sem abrir, em lugar menor.'])}`);
    }
    // despejo: aluguel atrasado demais e conta no vermelho; sem renda e afundad@ (o aluguel já ficou sem pagar no ano passado), é certo
    const atraso = !!G.flags.aluguelAtraso && G.flags.aluguelAtraso < G.year && M.broke(G) && G.money < -B.price(20000);
    if (G.rent && !B.rico(G) && (atraso || (G.money < -B.price(40000) && B.chance(0.5)))) {
      const deCa = p => !p.away && p.alive && (!B.sys.home || !B.sys.home.perto || B.sys.home.perto(G, p)), pais = B.parents().some(deCa); // quem ficou em outro país não abre a porta
      G.rent = null; delete G.flags.aluguelAtraso;
      const roca = B.sys.sitio && B.sys.sitio.abrigo ? B.sys.sitio.abrigo(G) : ''; // quem tem sítio vai para lá
      B.log(roca ? `Você foi despejad${B.o()}. ${roca}` : pais && !sp && B.sys.home && B.sys.home.where && B.sys.home.where(G) !== 'pais' ? `Você foi despejad${B.o()} e achou um quarto provisório: um colchão no chão e uma janela que dá para outra janela.` : pais && !sp ? ((n => n && n.t !== 'Nasceu em ' + G.city)((G.moments || []).find(m => /^Nasceu em /.test(m.t))) ? `Você foi despejad${B.o()} e voltou para a casa ${B.dosPais(1)}. No seu quarto agora mora uma bicicleta ergométrica, e ela não saiu.` : `Você foi despejad${B.o()} e voltou para o seu quarto de infância. O pôster ainda estava na parede.`) : `Você foi despejad${B.o()}. ${sp ? 'Vocês foram' : 'Você foi'} morar de favor na casa ${pais ? (ps => ps.length > 1 ? 'd' + (B.seusPais() === 'suas mães' ? 'as suas mães' : 'os seus pais') : ps[0].g === 'f' ? 'da sua mãe' : 'do seu pai')(B.parents().filter(deCa)) : G.flags.tr_born && G.flags.tr_born !== G.country ? 'de um conhecido' : 'de um parente'}, com as caixas da mudança no corredor.`, 'bad');
      if (!roca && !(pais && !sp)) G.flags.despejoY = G.year;
      B.stat('hap', -8); B.memory('Foi despejad' + B.o(), '📦');
    }
    const criaAvo = a < 25 && !B.parents().some(p => !p.away) && B.npcs('avo').some(p => !p.away); // quem foi criado por avó viva segue na casa dela, sem conta de adulto aos 18
    const withParents = !G.home && !G.rent && !sp && (criaAvo || (B.sys.home && B.sys.home.where ? (B.sys.home.where(G) === 'pais' || (B.sys.home.where(G) === 'palacio' && B.parents().some(p => !p.away))) : B.parents().some(p => !p.away)));
    const noIncome = M.noIncome(G);
    // morando por conta própria (casa ou aluguel): R$ 12 mil/ano; de favor com o par: R$ 7 mil; com os pais, a partir dos 25
    // e com renda, ajuda com 30% das contas da casa (antes era de graça até os pais morrerem)
    let c = withParents ? (a >= 25 && !noIncome ? M.LIVING * 0.3 : 0) : (!G.home && !G.rent ? 7000 : M.LIVING);
    if (B.trait('economico')) c *= 0.85; if (B.trait('gastador')) c *= 1.15;
    if (G.lifestyle === 'luxo' && G.flags.serasa) { G.lifestyle = 'normal'; B.log('Com o nome no Serabobo, o cartão black foi cancelado. O estilo de vida voltou ao normal (à força).', 'bad'); }
    if (G.lifestyle === 'luxo') c = withParents ? c + M.LIVING * 3 : c * 4; if (G.lifestyle === 'simples') c *= 0.7; // grife e restaurante custam o mesmo morando com os pais
    // o padrão de vida sobe com a renda (salário + o que o cônjuge põe em casa): 30% do que passa de R$ 24 mil/ano, em reais de hoje
    { const rendaR = B.real((G.yr.salPaid || 0) + (sp && M.spouseWorks(G, sp) ? M.spouseIncome(sp) : 0), G); M.padrao(G, rendaR); c += G.yr.padrao || 0; }
    c = B.price(c);
    // já afundad@ em dívida e sem renda: ninguém mais empresta pra pagar aluguel — vive de bico, favor e marmita
    if (c && M.broke(G) && G.money < -B.price(20000) && !B.rico(G)) { c = G.money < -B.price(100000) ? 0 : Math.round(c * 0.35); if (B.chance(0.25)) B.log(B.freshPick('mn_aperto' + (G.home ? 'c' : ''), ['Sem renda e sem crédito, você viveu de bico, favor de parente e marmita congelada.', 'Você aprendeu o dia em que cada mercado baixa o preço do pão. Terça é longe, mas compensa.', 'O gás acabou no dia 9. O resto do mês foi de pão, banana e visita em horário de almoço.', 'Você vendeu a batedeira, depois o ventilador. O ventilador fez falta.', 'Teve mês em que a conta de luz ficou mais alta que você. Você apagou tudo e jantou cedo.', G.home ? 'O ano foi no aperto: a casa é sua, mas a despensa tem só meio pacote de macarrão e um tempero de 2009.' : 'O ano foi no aperto: sofá de amigo, bico no fim de semana e miojo de jantar.']), 'bad'); B.stat('hap', -2); }
    if (c) B.money(-c); G.yr.living = c;
    // aposentadoria que não cobre as contas: o saldo afunda, mas pelo menos o diário explica (de tempos em tempos)
    if (G.flags.retired && G.pension && !G.job && G.money < 0 && G.year - (G.flags.aposAperto || 0) >= 8 && B.chance(0.5)) { G.flags.aposAperto = G.year; B.log(B.pick(['A aposentadoria não fecha a conta: aluguel, mercado e farmácia comem o benefício antes do dia 20, e o saldo segue no vermelho.', 'O benefício do INSS chega no dia 5 e vai embora no dia 6. As contas da casa são maiores que a aposentadoria, e o vermelho do extrato só cresce.']), 'bad'); }
    if (G.lifestyle === 'luxo') B.stat('hap', 3); if (G.lifestyle === 'simples') B.stat('hap', -1);
    if (withParents && a >= 30 && a - (G.flags.paisLog || 0) >= 8 && B.chance(0.4)) { G.flags.paisLog = a; { const ps = B.parents().filter(p => !p.away && p.alive !== false && !B.outraCasa(p)), pai = ps.find(p => p.rel === 'pai' || p.rel === 'padrasto'), mae = ps.find(p => p.rel === 'mae'), quem = ps.length > 1 ? B.seusPais() : mae ? 'sua mãe' : 'seu pai'; B.log(B.pick(['Você tem ' + a + ' anos e ainda mora com ' + quem + '. A roupa suja vai pro cesto e volta limpa, como mágica.', pai ? 'Aos ' + a + ', você ainda divide o banheiro com ' + quem + '. ' + (pai.rel === 'padrasto' ? 'Seu padrasto' : 'Seu pai') + ' bate na porta depois de 4 minutos.' : 'Aos ' + a + ', você ainda divide o banheiro com ' + quem + '. A fila do banho tem horário marcado.', mae ? (G.royal ? 'Sua mãe ainda confere se você levou o casaco. Você tem ' + a + ' anos e não reclama.' : 'Sua mãe ainda separa a sua marmita. Você tem ' + a + ' anos e não reclama.') : 'Seu pai ainda deixa o café passado pra você. Você tem ' + a + ' anos e não reclama.']), ''); } }
  }
  // empréstimo
  if (G.loan && G.loan.left > 0) {
    const pay = Math.min(G.loan.left, G.loan.yearly);
    G.money -= pay; G.loan.left -= pay;
    if (G.loan.left <= 0) { const cad = G.loan.cad; G.loan = null; if (cad && G.lifestyle === 'simples') G.lifestyle = 'normal'; B.log(cad ? B.freshPick('mn_cad', [`Você riscou a última parcela do caderno de ${cad}. O caderno saiu da geladeira, e o ímã de abacaxi ficou.`, `Última parcela. ${cad} trouxe a caneta, você riscou, e teve bolo em cima do caderno.`, `Acabou a dívida do caderno. Você arrancou a folha, dobrou e guardou na carteira, para não esquecer.`]) : 'Você quitou seu empréstimo no banco!', 'good'); }
  }
  // dívidas: falta de caixa não é falência. Primeiro, o dinheiro aplicado cobre a conta
  if (G.money < 0 && G.me.age >= 18) M.cover(G);
  // quem tem patrimônio e só está sem caixa vende um bem (nunca a casa onde mora) antes de ir parar no Serabobo
  if (G.money < -B.price(5000) && G.me.age >= 18 && B.rico(G)) M.sellOne(G, 'folga');
  if (G.money < -B.price(500000)) {
    if (B.netWorth(G) >= 0) {
      // patrimônio positivo: vende um bem por vez (o mais fácil de vender primeiro) até cobrir o rombo
      let n = 0; while (G.money < 0 && n++ < 40 && M.sellOne(G)) { /* um bem por vez */ }
    } else {
      // falência pessoal de verdade (deve mais do que tem): liquida os bens pela metade e renegocia o resto
      let got = 0;
      const casas = G.assets.filter(a => a && (a.kind === 'casa' || a.kind === 'planta')).map(a => String(a.name || 'imóvel').replace(/ \(na planta\)$/, '') + (a.uid === G.home ? ' (onde você morava)' : ''));
      const leilao = casas.length ? ` Na lista do leilão: ${lista(casas.map(n => n[0].toLowerCase() + n.slice(1)))}.` : '';
      for (const a of G.assets.slice()) { got += Math.max(0, Math.round(a.value * 0.5) - (B.sys.assets && B.sys.assets.payoff ? B.sys.assets.payoff(a) : (a.loan || 0))); }
      G.assets = []; G.home = null;
      for (const b of (G.biz || [])) got += Math.round(b.value * 0.4);
      G.biz = [];
      got += Math.round(M.portfolioValue(G)); G.invest.stocks = {}; G.invest.crypto = {}; G.invest.poup = 0; G.invest.tes = 0;
      G.money = Math.max(Math.round(G.money + got), -B.price(60000));
      G.flags.serasa = true; G.flags.falY = G.year; B.incFlag('personalBankrupt');
      B.stat('hap', -20);
      B.log((G.money >= 0 ? `Você declarou FALÊNCIA PESSOAL. Seus bens foram a leilão pela metade do preço para pagar o banco, e sobraram só ${B.fmt(G.money)}.` : 'Você declarou FALÊNCIA PESSOAL. O banco levou quase tudo, renegociou o resto e te deu um panfleto de educação financeira.') + leilao + ' O nome fica no Serabobo por cinco anos, mesmo com a conta no azul.', 'bad big');
      B.memory('Declarou falência pessoal', '📉');
    }
  }
  if (G.money < 0 && G.me.age < 18) { /* menor: a família cobre o rombo, sem juros nem Serabobo */ if (B.parents().length && B.chance(0.5)) { G.money = 0; const ps = B.parents().filter(p => !p.away), p1 = ps.length === 1 && ps[0]; B.log(`${p1 ? (p1.g === 'f' ? 'Sua mãe' : 'Seu pai') + ' cobriu' : ps.length ? 'Seus pais cobriram' : 'Quem cuida de você cobriu'} suas dívidas (e o sermão veio de brinde).`); } }
  else if (G.money < 0) {
    // juros do cheque especial: 12% a.a., mas só sobre os primeiros R$ 100 mil (de hoje) — acima disso o banco
    // para de rolar a dívida e manda para a cobrança (sem bola de neve infinita para quem não tem renda)
    // sem renda nenhuma e com a dívida já na cobrança, ela fica parada (o banco desistiu de rolar)
    if (!(M.broke(G) && G.money < -B.price(100000))) G.money = Math.round(G.money - Math.min(-G.money, B.price(100000)) * 0.12);
    if (G.money < -B.price(20000)) B.stat('hap', -2); // dívida grande tira o sono
    if (!G.flags.serasa && G.money < -B.price(5000)) { G.flags.serasa = true; B.log(G.country === 'BR' ? 'Seu nome foi parar no Serabobo. As ligações de cobrança começaram.' : 'Seu nome foi parar na lista de devedores. As ligações de cobrança começaram.', 'bad'); B.stat('hap', -6); }
    if (G.money < -B.price(80000) && B.chance(M.broke(G) ? 0.35 : 0.2)) M.sellOne(G, 'banco'); // o banco executa a dívida: um bem vai à venda (mais rápido para quem não tem renda)
  } else if (G.flags.serasa && G.money > 0 && !(G.flags.falY && G.year - G.flags.falY < 5)) {
    // depois de uma falência, o registro fica 5 anos (o mesmo prazo do cadastro de inadimplentes); dívida comum sai quando a conta volta ao azul
    const fal = !!G.flags.falY; G.flags.serasa = false; G.flags.falY = 0;
    const br = G.country === 'BR';
    B.log(fal ? `Cinco anos depois da falência, seu nome saiu ${br ? 'do Serabobo' : 'da lista de devedores'}. O gerente do banco voltou a te dar bom-dia. 🧼` : br ? 'Você limpou seu nome no Serabobo! 🧼' : 'Seu nome saiu da lista de devedores! 🧼', 'good');
  }
  // fundo fiduciário
  if (a === 18 && G.flags.trustFund) { const tf = B.price(G.flags.trustFund); B.money(tf); B.log(B.freshPick('mo_fundo', [`Você recebeu seu fundo fiduciário da família: ${B.fmt(tf)}! 💰`, `O fundo fiduciário da família venceu com os seus 18 anos: ${B.fmt(tf)}. O advogado apertou a sua mão com outra força. 💰`, `Você assinou onze folhas e saiu com o fundo fiduciário da família: ${B.fmt(tf)}! A caneta também ficou com você. 💰`]), 'good big'); G.flags.trustFund = 0; } // valor definido ao nascer, em reais de hoje
}, 50);

const lista = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
// conta no vermelho: o dinheiro aplicado vem primeiro (poupança, Tesouro, depois ações e cripto, com IR sobre o lucro), só o necessário
M.cover = G => {
  if (!(G.money < 0) || !G.invest) return 0;
  let need = -G.money, got = 0; const from = [];
  for (const [k, nm] of [['poup', 'da poupança'], ['tes', 'do Tesouro']]) {
    const v = G.invest[k] || 0; if (need <= 0 || v <= 0) continue;
    const x = Math.min(v, need); G.invest[k] = Math.round(v - x); need -= x; got += x; from.push(nm);
  }
  for (const [kind, nm] of [['stocks', 'das ações'], ['crypto', 'das criptomoedas']]) {
    const pos = G.invest[kind] || {}; let any = false;
    const list = Object.keys(pos).map(s => ({ s, v: pos[s] * (G.market && G.market[s] ? G.market[s].p : 0) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    for (const { s, v } of list) {
      if (need <= 0) break;
      const cost = (G.invest.cost || {})[s] || 0, netR = 1 - 0.15 * Math.max(0, 1 - cost / v);
      const f = Math.min(1, need / (v * netR)), gross = v * f, net = Math.round(gross - Math.max(0, gross - cost * f) * 0.15);
      pos[s] *= 1 - f; if (f >= 1 || pos[s] < 1e-9) delete pos[s];
      if (G.invest.cost) { if (pos[s]) G.invest.cost[s] = cost * (1 - f); else delete G.invest.cost[s]; }
      need -= net; got += net; any = true;
    }
    if (any) from.push(nm);
  }
  if (got <= 0) return 0;
  B.money(got);
  const f = G.flags, zero = M.portfolioValue && M.portfolioValue() < 1;
  if (zero && G.money < 0) { B.log(`A última reserva foi embora: ${B.fmt(got)} ${lista(from)}, e a conta ainda ficou no vermelho.`, 'bad'); f.covY = G.year; }
  else if (f.covY == null || G.year - f.covY >= 5) {
    B.log(f.covY == null ? `Sua conta ficou no vermelho e você resgatou ${B.fmt(got)} ${lista(from)} para cobrir o rombo.` : `A conta segue fechando no vermelho, e as aplicações vão tapando o buraco: mais ${B.fmt(got)} ${lista(from)} este ano.`);
    f.covY = G.year;
  }
  return got;
};
// vende UM bem para cobrir a conta: veículos e luxo (70% do valor), depois outros imóveis, negócios e, por último, a casa onde mora (85%)
M.SELL_RATE = a => a.kind === 'casa' ? 0.85 : 0.7;
M.sellOne = (G, why) => {
  const need = -G.money; if (!(need > 0)) return false;
  const owe = a => (B.sys.assets && B.sys.assets.payoff ? B.sys.assets.payoff(a) : (a.loan || 0));
  const cands = [];
  for (const a of G.assets) {
    if (!(a.value > 0) || a.kind === 'gadget' || (a.kind === 'item' && a.value < B.price(5000))) continue;
    const net = Math.round(a.value * M.SELL_RATE(a)) - owe(a); if (net <= 0) continue;
    cands.push({ a, net, tier: a.kind === 'casa' ? (G.home === a.uid ? 4 : 2) : 1 });
  }
  const SPc = B.sys.special;
  for (const b of (G.biz || [])) { const net = SPc && SPc.saleNet ? SPc.saleNet(b, 1, 0.7).net : Math.round(b.value * 0.7); if (net > 0) cands.push({ b, net, tier: 3 }); }
  if (why === 'folga') for (let i = cands.length; i--;) if (cands[i].tier === 4) cands.splice(i, 1);
  if (!cands.length) return false;
  // fora da execução do banco, um bem que cobre o buraco inteiro vem antes de nove coisinhas
  const cobre = why === 'banco' ? [] : cands.filter(c => c.tier < 4 && c.net >= need), t = Math.min(...(cobre.length ? cobre : cands).map(c => c.tier)), tc = cands.filter(c => c.tier === t);
  const pick = tc.filter(c => c.net >= need).sort((x, y) => x.net - y.net)[0] || tc.sort((x, y) => y.net - x.net)[0];
  const nm = pick.a ? pick.a.name : pick.b.name, home = pick.a && G.home === pick.a.uid;
  if (pick.a) { G.assets = G.assets.filter(x => x !== pick.a); if (home) G.home = null; } else G.biz = G.biz.filter(x => x !== pick.b);
  B.money(pick.net);
  B.log(`${why === 'banco' ? 'O banco executou a dívida e você teve que vender' : 'Para cobrir o rombo na conta, você vendeu'} "${nm}" por ${B.fmt(pick.net)}${pick.a && pick.a.loan ? ', já quitado o financiamento' : ''}.${home ? ' Agora vai ter que arrumar outro lugar para morar.' : ''}`, 'bad');
  return true;
};
M.repossess = () => M.sellOne(B.G, 'banco'); // nome antigo
// ---------- casa: custo de vida, aluguel e renda do cônjuge ----------
M.LIVING = 12000; // custo de vida anual de quem mora por conta própria, em reais de hoje
// gasto extra que acompanha a renda (reais de hoje): 30% do que passa de R$ 24 mil, até R$ 150 mil; estilo simples gasta metade, luxo 1,5x
M.padrao = (G, rendaR) => {
  const k = G.lifestyle === 'simples' ? 0.5 : G.lifestyle === 'luxo' ? 1.5 : 1;
  const v = Math.round(Math.min(150000, Math.max(0, (rendaR || 0) - 24000) * 0.3) * k);
  G.yr.padrao = v; return v;
};
// cônjuge com emprego (não aposentado nem desempregado)
M.spouseWorks = (G = B.G, pt = B.spouse && B.spouse()) => !!(pt && pt.rel === 'conjuge' && pt.alive !== false && pt.job && !/Desempreg|Aposent/.test(pt.job) && pt.age < 67);
// quanto o cônjuge que trabalha põe em casa por ano: ~60% do salário da profissão dele (escada do cargo), no mínimo R$ 15 mil
M.spouseIncome = pt => {
  if (!pt || !pt.job) return 0;
  const L = B.ladderOf ? B.ladderOf(pt.job) : null;
  let sal = L ? L[0].ladder[Math.max(0, Math.min(L[0].ladder.length - 1, L[1]))][1] : 0;
  if (!sal) { if (!pt.incBase) pt.incBase = B.rand(15000, 40000); sal = pt.incBase / 0.6; } // profissão genérica (autônomo, comerciante...)
  return B.price(Math.max(15000, Math.round(sal * 0.6)));
};
// parte do aluguel que sai da sua conta: casado com quem trabalha, metade
const parTrabalha = G => { const p = B.partner && B.partner(); return !!(p && p.livesWith && p.alive !== false && p.job && !/Desempreg|Aposent/.test(p.job) && p.age < 67); };
M.rentDue = (G = B.G) => G.rent ? Math.round(B.price(G.rent.cost || 0) * (M.spouseWorks(G) || parTrabalha(G) ? 0.5 : 1)) : 0;

// ---------- telas ----------
const pct = (a, b) => b ? ((a / b - 1) * 100) : 0;
M.view = () => {
  const G = B.G;
  if (G.me.age < 12) return { title: 'Banco', items: [{ empty: `Você é muito ${B.g('novo', 'nova')} para ter conta no banco. Tente o cofrinho de porquinho.` }] };
  const pv = M.portfolioValue();
  return {
    title: 'Banco & investimentos',
    top: `<div class="prof"><div class="pa" style="font-size:46px">🏦</div><div><h4>${B.fmt(G.money)}</h4><p>Saldo em conta · Patrimônio ${B.fmt(B.netWorth())}</p>${B.hoje(B.netWorth()) ? `<p>Patrimônio ${B.hoje(B.netWorth())}</p>` : ''}</div></div>`,
    items: [
      { h: 'Renda fixa' },
      { icon: '🐷', t: 'Poupança', s: 'Inflação + 0,5% ao ano · resgate quando quiser', r: B.fmt(G.invest.poup || 0), fn: () => M.fixed('poup', 'Poupança') },
      G.me.age < 18 ? { icon: '🏛️', t: 'Tesouro Bobo Direto', s: '18+ · menor de idade só tem poupança', dis: true } : { icon: '🏛️', t: 'Tesouro Bobo Direto', s: 'Inflação + 3 a 5% ao ano · 15% de IR no rendimento', r: B.fmt(G.invest.tes || 0), fn: () => M.fixed('tes', 'Tesouro') },
      { h: 'Bolsa de valores', r: G.me.age < 18 ? '18+' : 'preço' },
      ...(G.me.age < 18 ? [{ note: 'Ações e criptomoedas só a partir dos 18. Até lá, a poupança guarda o seu dinheiro.' }] : [...M.ASSETS.map(a => M.row(a, 'stocks')), { h: 'Criptomoedas', r: 'alto risco' }, ...M.CRYPTO.map(a => M.row(a, 'crypto'))]),
      { h: 'Crédito' },
      G.loan ? { icon: '📄', t: 'Empréstimo ativo', s: `Quitação hoje: ${B.fmt(M.loanPayoff(G))} · ${B.fmt(G.loan.yearly)}/ano`, fn: () => M.payLoan() } : G.me.age < 18 ? { note: 'Empréstimo, só a partir dos 18. Antes disso, o banco oferece um pirulito.' } : { icon: '💳', t: 'Pedir empréstimo', s: 'Juros de banco brasileiro (prepare-se)', fn: () => M.askLoan() },
      { h: 'Resumo do ano' },
      { icon: '🧾', t: 'Imposto de renda', r: B.fmt(G.yr.tax || 0) },
      ...(G.me.age >= 18 ? [{ icon: '🛒', t: 'Custo de vida', r: B.fmt(G.yr.living || 0), fn: () => UI().push(M.viewLife) }] : []),
      ...(G.yr.rent ? [{ icon: '🔑', t: 'Aluguel', s: M.spouseWorks(G) ? 'Sua metade (o resto é do cônjuge)' : parTrabalha(G) ? 'Sua metade (o resto é de quem mora com você)' : '', r: B.fmt(G.yr.rent) }] : []),
      ...(G.yr.kids ? [{ icon: '🧸', t: 'Filhos', s: 'Comida, escola, roupa e remédio', r: B.fmt(G.yr.kids) }] : []),
      ...(G.yr.spouse ? [{ icon: '💑', t: 'Renda do cônjuge', s: 'O que entrou em casa', r: '+' + B.fmt(G.yr.spouse) }] : []),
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
  if (G.me.age < 18) return UI().info('Só a partir dos 18', 'Menor de idade não investe em bolsa nem em cripto. A poupança está liberada.', '🐷');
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
    return { t: `Você investiu ${B.fmt(n)} em ${a.n.replace(/\.$/, '')}.${B.freshPick('mn_investiu', ['', ' E já abriu o gráfico quatro vezes.', ' Leu metade do relatório, a metade com figuras.', ' Caiu um pouquinho no minuto seguinte. Não é pessoal.', ' Quem deu a dica foi um taxista muito seguro de si.', ' “É para o longo prazo”, você disse, e olhou o relógio.', ' Escreveu a data num papel e guardou, para um dia poder contar.'])}`, icon: a.icon, toast: true };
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
  if (max < 1000) return UI().info('Crédito negado', G.flags.serasa ? 'Seu nome está sujo no Serabobo.' : 'Sem renda comprovada, sem empréstimo.', '🚫');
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
      { note: 'Define quanto você gasta por ano com comida, roupas, lazer e contas (morando ' + B.g('sozinho', 'sozinha') + '). Quanto mais a casa ganha, mais o padrão de vida sobe junto.' },
      ...[['simples', '🥫', 'Simples', 'Arroz, feijão e ovo. Gasta 30% menos, um pouco menos feliz.'], ['normal', '🍽️', 'Normal', 'Vida equilibrada.'], ['luxo', '🥂', 'Luxuosa', 'Restaurantes, grifes e Ubobo Black. 4x o custo, mais feliz.']]
        .map(([k, i, t, s]) => ({ icon: i, t: t + (cur === k ? ' ✓' : ''), s: k === 'luxo' && G.flags.serasa ? 'Bloqueado: nome no Serabobo, nada de cartão black.' : s, hot: cur === k, dis: k === 'luxo' && !!G.flags.serasa, fn: () => { if (k === 'luxo' && G.flags.serasa) return; if (cur !== k) B.log(`De agora em diante, vida ${t.toLowerCase()}.`); G.lifestyle = k; UI().refresh(); UI().toast('Estilo de vida: ' + t, i); } }))
    ]
  };
};
})();
