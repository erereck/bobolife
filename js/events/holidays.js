/* BoboLife — feriados e datas do ano (prefixo hol_): Natal, Réveillon, Carnaval, Páscoa, Festa Junina,
   datas comemorativas, aniversários redondos, Copa, Olimpíadas, eleições e festas regionais */
'use strict';
(function () {
const B = window.B;

// ---------- helpers locais ----------
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const S = (k, d) => B.stat(k, d);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const sorte = p => Math.max(0.02, Math.min(0.98, p + (B.trait('sortudo') ? 0.12 : 0) - (B.trait('azarado') ? 0.12 : 0)));
const L = p => B.chance(sorte(p));
const o = () => B.o();
const BR = G => G.country === 'BR';
const longe = G => G.country !== 'BR' && !!G.flags.countries; // emigrou e mora fora
const emigrou = G => !!(B.sys.exterior && B.sys.exterior.imig && B.sys.exterior.imig(G)); // a família ficou em outro país
const copa = G => G.year % 4 === 2;
const olimp = G => G.year % 4 === 0;
const eleicao = G => G.year % 2 === 0;
const tem = x => B.cash() >= x;
const rico = () => B.cash() >= P(500000);
const pobre = () => B.cash() < P(1000);
const mae = () => B.npcs('mae').find(p => !p.away);
const pai = () => B.npcs('pai').find(p => !p.away);
const filhoEntre = (a, b) => { const ks = B.kids().filter(k => k.age >= a && k.age <= b); return ks.length ? B.pick(ks) : null; };
const netos = () => B.npcs('neto');
const adultos = () => { const ps = B.parents().filter(p => !p.away); return ps.length > 1 ? 'Seus pais' : ps.length ? `${seu(ps[0])} ${B.relName(ps[0]).toLowerCase()}`.replace(/^./, m => m.toUpperCase()) : 'Sua família'; };
// quem ajuda o filho pequeno a preparar a surpresa: "do pai", "da namorada", "da avó"...
const ajudante = () => { const p = B.partner(); if (p) return `de ${B.first(p)}`; return mae() ? 'da avó' : 'da família'; };
const familia = () => B.npcs(['mae', 'pai', 'irmao', 'avo']).filter(p => !p.away);
const bondAll = (list, d) => list.forEach(p => B.bond(p, d));
const perf = d => { const j = B.G.job; if (j) j.perf = B.clamp((j.perf == null ? 50 : j.perf) + d); };
const pop = d => { const e = B.G.edu; if (e) e.pop = B.clamp((e.pop == null ? 50 : e.pop) + d); };
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const seu = p => B.gp(p, 'seu', 'sua');
const quem = p => `${seu(p)} ${B.relName(p).toLowerCase()} ${B.first(p)}`;
const pra = p => `${B.gp(p, 'pro', 'pra')} ${quem(p)}`; // "pro seu pai Zé" / "pra sua avó Ana"
const gAmor = () => (B.sys.people && B.sys.people.prefG) ? B.sys.people.prefG() : (B.me().g === 'f' ? 'm' : 'f');
const novoAmor = () => { const p = B.newNpc({ rel: 'namorado', g: gAmor(), age: B.romanceAge(B.age() + B.rand(-4, 4)), bond: B.rand(55, 75) }); p.together = 0; B.incFlag('partners'); return p; };
const novoAmigo = country => B.newNpc({ rel: 'amigo', age: B.clamp(B.age() + B.rand(-5, 5), 6, 99), bond: B.rand(50, 70), country });
const NE = ['Salvador', 'Recife', 'Fortaleza', 'Natal', 'João Pessoa', 'Maceió', 'Teresina', 'São Luís', 'Aracaju', 'Feira de Santana', 'Caruaru', 'Petrolina', 'Sobral', 'Itabuna'];
const papaiNoel = () => B.g('Papai Noel', 'Mamãe Noel');
// internação de menor (Centro Socioeducativo): unidade, monitor e alojamento em vez de presídio, carcereiro e cela
const juv = () => !!B.G.prison && (B.age() < 18 || /Socioeducativo/.test(B.G.prison.name || ''));
// emprego "de firma" (adults.js expõe B.firma); sem ele, cai no escritório do core
const firma = G => (B.firma ? B.firma(G) : (B.officeJob ? B.officeJob() : B.hasJob()));
// arraiá de prédio (condomínio) ou de rua: o home.js sabe onde você mora
const predio = G => { const h = B.sys && B.sys.home; return !!(h && h.predio && h.predio(G)); };

// ---------- leveza: no máximo 1 evento de feriado por ano, e cada feriado só volta depois de alguns anos ----------
const PK = 1; // escala global de frequência (calibrada no harness)
// estado próprio em G.hol = { y: último ano com feriado, cd: {família: ano liberado}, lf: {família: último ano disparado} }
// opções extras de H: free (ignora o limite de 1/ano; usado em datas únicas, como aniversários redondos)
//                     blk (família que esta data bloqueia e pela qual é bloqueada no mesmo ano)
//                     skip (idades em que o evento não acontece)
const st = G => { const s = G.hol || (G.hol = { y: 0, cd: {} }); if (!s.lf) s.lf = {}; return s; };
const livre = (G, fam, free, blk) => { const s = st(G); return (free || s.y !== G.year) && (s.cd[fam] || 0) <= G.year && (!blk || s.lf[blk] !== G.year); };
const H = d => {
  const fam = d.fam || d.id, cd = d.cd || [4, 6], c0 = d.cond, s0 = d.setup, free = !!d.free, blk = d.blk, skip = d.skip || [];
  const e = Object.assign({ once: false }, d);
  delete e.fam; delete e.cd; delete e.free; delete e.blk; delete e.skip;
  e.p = (d.p ?? 0.03) * (d.once === true ? 1 : PK);
  e.cond = G => !skip.includes(G.me.age) && livre(G, fam, free, blk) && (!c0 || c0(G));
  e.setup = G => {
    if (!livre(G, fam, free, blk)) return null;
    const c = s0 ? s0(G) : {};
    if (!c) return null;
    const s = st(G); s.y = G.year; s.cd[fam] = G.year + B.rand(cd[0], cd[1]); s.lf[fam] = G.year;
    if (blk) { s.cd[blk] = Math.max(s.cd[blk] || 0, G.year + 2); s.lf[blk] = G.year; }
    return c;
  };
  return B.ev(e);
};

// =====================================================================
// NATAL
// =====================================================================
const NATAL = { fam: 'natal', cd: [3, 5] };

H({ ...NATAL, id: 'hol_natal_carta', min: 4, max: 9, p: 0.05, icon: '✉️', title: 'Carta pro Papai Noel',
  text: G => G.cls === 'pobre'
    ? 'Na escola, a professora ajudou a turma a escrever cartas pro Papai Noel e levou todas ao correio. Dizem que algum ajudante dele lê todas, uma por uma.'
    : 'Dezembro chegou e é hora da carta pro Papai Noel. Sua letra ainda é meio torta, mas a esperança é bem reta.',
  choices: [
    { t: 'Pedir o brinquedo mais caro da propaganda', fx: G => {
      if (L(['rica', 'milionaria'].includes(G.cls) ? 0.75 : 0.35)) { S('hap', 8); return ok('Na manhã de Natal, o brinquedo estava lá, embrulhado num papel igualzinho ao da loja do bairro. Coincidência natalina.'); }
      S('hap', 2); return 'Você ganhou a versão genérica: o "Robô Transformadô". Ele se transforma principalmente em peças soltas.'; } },
    { t: 'Pedir uma bicicleta', fx: () => {
      if (L(0.4)) { S('hap', 8); S('hea', 1); return ok('Ganhou a bicicleta! Você andou tanto no dia 25 que dormiu de capacete.'); }
      S('hap', -1); const L1 = B.parents().filter(p => !p.away); return `Você ganhou um par de rodinhas. A bicicleta, segundo ${L1.length > 1 ? B.seusPais() : L1.length ? B.gp(L1[0], 'seu pai', 'sua mãe') : 'a sua família'}, "vem no ano que vem".`; } },
    { t: () => { const L = B.parents().filter(p => !p.away); return L.length === 1 ? `Pedir ${B.gp(L[0], 'pro seu pai', 'pra sua mãe')} trabalhar menos` : 'Pedir pros seus pais trabalharem menos'; }, cond: () => B.parents().some(p => !p.away), fx: () => {
      B.stat('karma', 3); bondAll(B.parents(), 5); S('hap', 6);
      const L = B.parents().filter(p => !p.away); return ok(`${L.length === 1 ? B.gp(L[0], 'Seu pai', 'Sua mãe') + ' leu a carta escondido e passou' : 'Seus pais leram a carta escondido e passaram'} o dia 25 inteirinho brincando com você. O Papai Noel é bom nessas coisas.`); } },
    { t: 'Pedir material escolar e um tênis', cond: G => G.cls === 'pobre', fx: () => {
      S('hap', 10); S('int', 2); B.stat('karma', 2);
      return ok('Um "ajudante do Papai Noel" que você nunca vai conhecer adotou sua carta. Chegou tênis, mochila e um bilhete: "Estuda, viu?". Você estudou.'); } }
  ]
});

H({ ...NATAL, id: 'hol_natal_auto_escola', min: 4, max: 10, p: 0.04, icon: '⭐', title: 'Auto de Natal',
  text: 'A escola vai encenar o auto de Natal e a professora está distribuindo os papéis. Ela olhou bem na sua direção.',
  choices: [
    { t: 'Ser a estrela-guia', fx: () => { S('hap', 4);
      if (L(0.6)) return ok('Você brilhou, literalmente: a fantasia tinha pisca-pisca. A plateia aplaudiu de pé.');
      return 'O pisca-pisca da fantasia deu curto e você virou uma estrela cadente. A diretora riu até chorar.'; } },
    { t: 'Ser um dos Reis Magos', fx: () => { B.skill('atuacao', 3); S('hap', 3);
      return 'Você entregou "ouro, incenso e mirra" (uma caixa de bombom, um sabonete e um pote de orégano) com uma dignidade impressionante.'; } },
    { t: 'Ser ovelha', fx: () => { S('hap', 3);
      return 'Você foi a ovelha mais dedicada da história do teatro escolar. Fez "méééé" até no recreio da semana seguinte.'; } },
    { t: () => `Ser ${B.g('o José', 'a Maria')}`, fx: () => { B.skill('atuacao', 2);
      if (L(0.55)) { S('hap', 5); return ok(`Você foi ${B.g('o José', 'a Maria')} e não esqueceu nenhuma fala. ${B.cap(B.vovo('uma tia'))} gravou tudo de pé numa cadeira.`); }
      S('hap', 2); return 'No meio da cena, o boneco da manjedoura escorregou e rolou palco abaixo. Você salvou com um mergulho digno de goleiro.'; } }
  ]
});

H({ ...NATAL, id: 'hol_natal_presentes', min: 6, max: 17, p: 0.04, icon: '🎁',
  fx: G => { S('hap', B.rand(-1, 2));
    if (G.me.age <= 11) return B.pick([
      'Você ganhou um pijama de flanela. Em dezembro. Com 34 graus na sombra.',
      'Sua tia te deu um quebra-cabeça de 2.000 peças. Faltavam três, e você só descobriu em março.',
      'Você ganhou "um dinheirinho pra poupança". Nunca mais viu esse dinheirinho.',
      'O tio te deu um jogo de videogame de um console que você não tem. "Era o que tinha na promoção."'
    ]);
    return B.pick([
      'Você ganhou um livro de autoajuda chamado "Adolescência: Manual de Sobrevivência". Alguém da família sublinhou trechos importantes.',
      'A avó te deu uma camiseta tamanho infantil, porque na cabeça dela você ainda tem oito anos.',
      'Você ganhou um kit de desodorante e sabonete. A família inteira mandando a mesma indireta.',
      'Ganhou um conjunto de canetas com seu nome gravado. Errado.'
    ]); }
});

H({ ...NATAL, id: 'hol_natal_pave', min: 18, max: 59, p: 0.035, cond: G => !emigrou(G) && ['BR', 'PT', 'AO'].includes(G.country), icon: '🍮', title: 'A missão do pavê',
  text: 'A família decidiu: este ano, a sobremesa da ceia de Natal é responsabilidade sua. E o tio já está ensaiando a piada.',
  choices: [
    { t: 'Fazer o pavê da receita da vó', fx: () => {
      if (L(0.35 + B.skill('culinaria') / 150)) { B.skill('culinaria', 2); S('hap', 5); return ok('O pavê ficou perfeito. O tio olhou, respirou fundo e soltou: "É pavê ou é pra ver o preço?". Ninguém riu, mas todo mundo repetiu.'); }
      S('hap', -2); return 'O creme não firmou e o pavê virou sopa de biscoito. O tio: "É pavê ou é pra beber?". Dessa vez, riram.'; } },
    { t: 'Comprar pronto e passar pra uma travessa', fx: () => { B.money(-P(90));
      if (L(0.6)) { S('hap', 3); return 'Ninguém desconfiou. Sua prima até pediu a receita. Você disse que é segredo de família (da família dona da padaria).'; }
      S('hap', -3); return ruim('Ficou o adesivo da padaria grudado no fundo da travessa. O assunto durou até o Carnaval.'); } },
    { t: 'Fazer um pavê fit, sem açúcar', fx: () => { S('hea', 1);
      return `O pavê fit sobrou inteiro. O tio disse que aquilo era "pá-nem-vê". Você comeu sozinh${o()} durante todo o mês de janeiro.`; } },
    { t: 'Levar só refrigerante', fx: () => { S('hap', 1);
      return 'Você chegou com dois litros de refrigerante e um sorriso. A tia anotou seu nome no caderninho dos que "não ajudam".'; } }
  ]
});

H({ ...NATAL, id: 'hol_natal_peru', min: 25, max: 85, p: 0.035, cond: G => !emigrou(G), icon: '🦃', title: 'O peru da ceia',
  text: () => `Você foi promovid${o()} a responsável pelo peru de Natal. A família inteira confia em você. Infelizmente.`,
  choices: [
    { t: 'Temperar na véspera e torcer', fx: () => {
      if (L(0.4 + B.skill('culinaria') / 150)) { B.skill('culinaria', 2); S('hap', 6); return ok('O peru saiu dourado, suculento, digno de comercial. O termômetro de plástico pulou na hora certa e você quase chorou.'); }
      S('hap', -2); return 'O peru ficou tão seco que dava pra lixar madeira. A família comeu com muito molho e muita educação.'; } },
    { t: () => `Encomendar já assado (${R$(P(280))})`, cond: () => B.cash() >= P(280), fx: () => { B.money(-P(280)); S('hap', 3);
      return ok('O peru chegou pronto, você tirou da embalagem e sujou uma assadeira pra disfarçar. Álibi impecável.'); } },
    { t: 'Trocar o peru por lasanha', fx: () => {
      if (L(0.5)) { S('hap', 4); return 'Revolução na ceia: lasanha no lugar do peru. Metade da família te odeia, a outra metade repetiu três vezes.'; }
      const av = B.npcs('avo')[0]; if (av) B.bond(av, -3);
      S('hap', -1); return 'A ala tradicional da família passou a ceia inteira suspirando "no meu tempo tinha peru".'; } },
    { t: 'Contratar um chef pra ceia toda', cond: () => rico(), fx: () => { B.money(-P(6000)); S('hap', 4);
      return 'O chef fez um peru com "redução de frutas vermelhas e espuma de farofa". A família estranhou e foi comer o pernil da vizinha.'; } }
  ]
});

H({ ...NATAL, id: 'hol_natal_sogra', min: 20, max: 85, p: 0.04, cond: G => !emigrou(G), icon: '🎄', title: 'Onde vai ser a ceia?',
  setup: () => { const p = B.spouse(); return p && familia().length && B.npcs('sogro').length ? { p } : null; }, // sem uma das duas famílias não há o que perguntar
  text: (G, c) => `A pergunta mais perigosa do ano: a ceia de Natal vai ser na casa da sua família ou na da família d${B.gp(c.p, 'o', 'a')} ${B.first(c.p)}?`,
  choices: [
    { t: 'Na casa da sogra', cond: () => B.npcs('sogro').some(s => s.g === 'f'), fx: (G, c) => { B.bond(c.p, 8);
      if (L(0.5)) { S('hap', 4); return ok(`A sogra serviu seu prato com o dobro de farofa. Você saiu de lá com duas sacolas de sobras e o título de ${B.g('genro', 'nora')} de ouro.`); }
      S('hap', -3); return `A sogra passou a ceia perguntando por que você está "mais cheinh${o()}" e se o salário melhorou. Foi um Natal longo.`; } },
    { t: 'Na casa da sua família', cond: () => familia().length > 0, fx: (G, c) => { B.bond(c.p, -3); S('hap', 4); bondAll(familia(), 2);
      return `Sua família adorou. ${B.first(c.p)} passou a noite sendo ${B.gp(c.p, 'interrogado', 'interrogada')} ${B.npcs('tio').length ? 'pelo seu tio' : 'pela família inteira'} sobre ${c.p.age >= 45 ? 'o joelho, o colesterol e a aposentadoria' : '"planos para o futuro"'}.`; } },
    { t: 'Nas duas (maratona de ceias)', cond: () => familia().length > 0 && B.npcs('sogro').length > 0, fx: (G, c) => { B.bond(c.p, 3); S('hea', -2); S('hap', 2);
      return 'Ceia às 20h numa casa, às 23h na outra. Você comeu dois perus, três farofas e chegou à meia-noite rolando. Diplomacia tem preço.'; } },
    { t: 'Só a gente, em casa', fx: (G, c) => { B.bond(c.p, 6); S('hap', 3);
      const ks = B.kids();
      if (ks.some(k => k.age <= 12)) return ok('Vocês e as crianças, de pijama, com pizza e filme de Natal. As duas famílias ficaram ofendidas, mas foi o melhor Natal em anos.');
      if (ks.length) return ok(`${ks.length > 1 ? 'Os filhos, já com conta para pagar, vieram' : `${B.first(ks[0])} veio`} de pijama, porque o convite dizia pijama. Teve pizza e o filme de sempre. As duas famílias souberam pela foto.`);
      return ok('Pijama, pizza e filme de Natal a dois. As duas famílias ficaram ofendidas. Vocês não se arrependeram nem um pouco.'); } }
  ]
});

const CHEFIA = () => { const p = B.npcs('chefe').find(x => x.alive); return p && p.g === 'f' ? 'a chefe' : 'o chefe'; };
H({ ...NATAL, id: 'hol_natal_firma', min: 18, max: 65, p: 0.04, icon: '🥂', title: 'Confraternização da firma',
  cond: G => firma(G), // RH, financeiro e sorteio de brinde: só emprego de empresa
  text: () => `Confraternização de fim de ano da firma! Tem churrasco, sorteio de brindes, karaokê, e ${CHEFIA()} pegou o microfone antes mesmo do almoço.`,
  choices: [
    { t: () => `Cantar um dueto com ${CHEFIA()}`, fx: () => {
      if (L(0.45 + B.skill('canto') / 200)) { perf(5); B.skill('canto', 1); S('hap', 5); return ok(`Vocês fizeram um dueto épico de sofrência. ${B.cap(CHEFIA())} te abraçou e disse "você vai longe". Quem disse não lembra, mas você lembra.`); }
      S('hap', -3); return ruim('Você desafinou tanto que o cachorro do vizinho uivou junto. O vídeo circula no grupo da empresa até hoje.'); } },
    { t: 'Torcer no sorteio de brindes', fx: () => { const r = Math.random();
      if (r < sorte(0.08)) { B.addItem({ kind: 'item', name: 'TV de 55 polegadas do sorteio', icon: '📺', value: P(2500) }); S('hap', 8); return ok('Você ganhou a TV de 55 polegadas! Metade da firma passou a te odiar em silêncio.'); }
      if (r < 0.55) { S('hap', 1); return 'Você ganhou uma garrafa térmica com o logo da empresa. Útil e sem graça, como a própria firma.'; }
      return 'Você ganhou uma agenda do ano que acabou de passar. A firma também acredita em reciclagem.'; } },
    { t: 'Comer e sair à francesa', fx: () => { S('hap', 2);
      return 'Você comeu três espetinhos, levou um pedaço de bolo pra viagem e sumiu antes do discurso de 40 minutos do diretor.'; } },
    { t: 'Dançar até fecharem o salão', fx: () => { S('hap', 6);
      if (B.chance(0.3)) { perf(-3); return ruim('Você dançou em cima da cadeira. Na segunda-feira, o RH te chamou para "um cafezinho".'); }
      perf(2); return ok('Você dançou com o pessoal do financeiro, do RH e da limpeza. Na segunda, o seu reembolso saiu em uma hora.'); } }
  ]
});

H({ ...NATAL, id: 'hol_natal_bico_noel', min: 18, max: 70, p: 0.03, icon: '🎅', title: 'Bico de fim de ano',
  cond: () => !B.hasJob() || B.cash() < P(3000),
  text: () => `O shopping está contratando ${papaiNoel()} temporári${o()}. Paga ${R$(P(3500))} pelo mês, mas a roupa é de veludo e o ar-condicionado está quebrado.`,
  choices: [
    { t: 'Aceitar e soltar o "ho-ho-ho"', fx: () => { const v = P(3500); B.money(v); S('hea', -2); const r = Math.random();
      if (r < 0.3) { B.stat('karma', 3); S('hap', 4); return ok(`Um menino pediu, baixinho, que os pais voltassem a se falar. Você deu um abraço nele e foi chorar no estoque. Faturou ${R$(v)} e uma lembrança pra vida.`); }
      if (r < 0.65) { S('hap', -1); return `Uma criança puxou sua barba, outra derrubou sorvete no seu colo e uma terceira perguntou por que ${B.g('o Papai Noel', 'a Mamãe Noel')} tem tatuagem. Você aguentou firme e faturou ${R$(v)}.`; }
      return ok(`Você tirou 2.300 fotos com crianças, perdeu quatro quilos de suor e aprendeu a sorrir de olhos fechados. Faturou ${R$(v)}.`); } },
    { t: 'Ser duende ajudante (menos suor)', fx: () => { const v = P(1800); B.money(v);
      return `Você foi duende de orelha pontuda por um mês. Ganhou ${R$(v)} e um trauma de música natalina tocando em loop.`; } },
    { t: 'Recusar', fx: () => `Você recusou. Dias depois, passou no shopping e viu ${B.g('o novo Papai Noel', 'a nova Mamãe Noel')} derretendo no trono. Decisão acertada.` }
  ]
});

H({ ...NATAL, id: 'hol_natal_filhos', min: 22, max: 60, p: 0.045, icon: '🎅', title: 'Operação Papai Noel',
  setup: () => { const k = filhoEntre(3, 10); return k ? { k } : null; },
  text: (G, c) => `${B.first(c.k)} ainda acredita em Papai Noel e quer ficar ${B.gp(c.k, 'acordado', 'acordada')} até a meia-noite pra ver ele chegar.`,
  choices: [
    { t: () => `Se fantasiar de ${papaiNoel()}`, fx: (G, c) => {
      if (L(0.5)) { B.bond(c.k, 8); S('hap', 6); return ok(`${B.first(c.k)} ficou de boca aberta, te abraçou e só depois perguntou por que ${B.g('o Papai Noel', 'a Mamãe Noel')} usa o mesmo chinelo que você.`); }
      B.bond(c.k, 3); S('hap', 3); return `${B.first(c.k)} te reconheceu na hora: "${B.g('Pai', 'Mãe')}, por que você tá de barba de algodão?". Você disse que era ${B.g('um ajudante', 'uma ajudante')}. Colou mais ou menos.`; } },
    { t: 'Caçar o brinquedo esgotado', cond: () => B.cash() >= P(600), fx: (G, c) => { B.money(-P(600));
      if (L(0.5)) { B.bond(c.k, 8); S('hap', 4); return ok('Você rodou seis lojas e conseguiu o último BoboBlaster da cidade, disputado no braço com outro adulto desesperado. Valeu cada arranhão.'); }
      B.bond(c.k, 3); return 'Esgotado em todo lugar. Você comprou um parecido e explicou que "o Papai Noel trouxe a versão especial".'; } },
    { t: 'Botar pra dormir e comer os biscoitos do Noel', fx: (G, c) => { B.bond(c.k, 4); S('hap', 3); S('hea', -1);
      return `Você comeu os biscoitos e tomou o leite deixados pro Papai Noel. De manhã, ${B.first(c.k)} ficou ${B.gp(c.k, 'maravilhado', 'maravilhada')} com as migalhas.`; } }
  ]
});

H({ ...NATAL, id: 'hol_natal_prisao', min: 12, max: 120, p: 0.12, prison: true, cd: [2, 4], icon: '🎄', title: () => (juv() ? 'Natal na unidade' : 'Natal atrás das grades'),
  cond: G => !!G.prison,
  text: () => juv() ? 'É Natal e você está na unidade socioeducativa. Alguém pendurou uma meia na janela do alojamento, o refeitório serviu frango com farofa e o monitor apareceu de gorro vermelho.'
    : 'É Natal e você está cumprindo pena. Alguém pendurou uma meia na grade, o refeitório serviu frango com farofa e o carcereiro apareceu de gorro vermelho.',
  choices: [
    { t: 'Cantar no coral natalino', fx: G => { B.stat('karma', 3); S('hap', 5); if (G.prison) G.prison.respect = B.clamp((G.prison.respect || 0) + 3);
      return ok('O coral cantou "Noite Feliz" com uns vozeirões que você nem imaginava. Até o diretor enxugou os olhos.'); } },
    { t: 'Esperar a visita da família', fx: () => { const ps = B.npcs(['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo']).filter(p => !p.away);
      if (ps.length) { const p = B.pick(ps); B.bond(p, 6); S('hap', 8); return ok(`${B.cap(quem(p))} veio te visitar com um pote de rabanada que passou por três revistas. Foi a melhor rabanada da sua vida.`); }
      S('hap', 2); return `Ninguém veio. ${B.g('Seu colega', 'Sua colega')} ${juv() ? 'de alojamento' : 'de cela'} dividiu com você a rabanada que a família ${B.g('dele', 'dela')} trouxe. Natal também é isso.`; } },
    { t: 'Fazer um presente na oficina', fx: () => { B.skill('marcenaria', 2); S('hap', 3);
      return 'Você fez um porta-retrato de palitos de picolé com a palavra "SAUDADE". Ficou torto e lindo.'; } },
    { t: () => (juv() ? 'Entrar no amigo secreto da ala' : 'Entrar no amigo secreto da cela'), fx: () => { S('hap', 3);
      const f = B.G.me.g === 'f';
      return juv() ? (f ? 'Você tirou a Juju, a mais nova da ala, e deu a ela seu caderno de desenho. Ela te deu uma pulseira de linha feita na oficina. Amizade selada.' : 'Você tirou o Juninho, o mais novo da ala, e deu a ele seu caderno de desenho. Ele te deu uma pulseira de linha feita na oficina. Amizade selada.')
        : f ? 'Você tirou a Tatuzona e deu a ela seu sabonete novo. Ela te deu um desenho seu, "com todo o respeito". Amizade selada.' : 'Você tirou o Tatuzão e deu a ele seu sabonete novo. Ele te deu um desenho seu, "com todo o respeito". Amizade selada.'; } }
  ]
});

H({ ...NATAL, id: 'hol_natal_idoso', min: 65, max: 110, p: 0.045, icon: '🎄', title: 'O Natal é na sua casa',
  cond: () => B.kids().length > 0,
  text: () => `Agora você é ${B.g('o patriarca', 'a matriarca')} da família e a ceia de Natal acontece na sua casa. São 31 pessoas confirmadas e quatro cadeiras de plástico emprestadas.`,
  choices: [
    { t: () => `Cozinhar tudo sozinh${o()}, como sempre`, fx: () => { S('hea', -2); S('hap', 6); bondAll(B.kids().concat(netos()), 3);
      return `Você cozinhou por três dias e não deixou ninguém entrar na cozinha. Às onze da noite, encostad${o()} na pia, você comeu a única coisa que ninguém quis: a uva-passa.`; } },
    { t: () => netos().length ? 'Delegar pros filhos e netos' : 'Delegar pros filhos', cond: () => B.kids().length + netos().length > 0, fx: () => { bondAll(B.kids().concat(netos()), 4);
      if (L(0.5)) { S('hap', 6); return ok(`${netos().length ? 'Os netos' : 'Os filhos'} fizeram a ceia. O arroz queimou, o pernil ficou cru no meio e foi a ceia mais divertida em anos.`); }
      S('hap', 3); return 'Cada um levou uma coisa. Vieram cinco saladas de maionese e nenhuma carne. Você fez um macarrão às 23h e salvou o Natal.'; } },
    { t: 'Contar a história do Natal de antigamente', fx: () => { S('hap', 4);
      return `Você contou pela trigésima vez a história do Natal em que o peru fugiu pelo quintal. ${netos().length ? 'Os netos já sabem' : 'A família já sabe'} de cor e ${netos().length ? 'falam' : 'fala'} junto. Virou tradição.`; } },
    { t: 'Decretar pizza e especial de fim de ano na TV', fx: () => { S('hap', 5);
      return 'Você decretou: este ano ninguém cozinha. Pizza na mesa de Natal e todo mundo cantando junto com o especial da TV.'; } }
  ]
});

H({ ...NATAL, id: 'hol_natal_enfeite', min: 18, max: 95, p: 0.03, icon: '✨',
  fx: () => {
    if (rico()) { B.money(-P(4000)); S('hap', 4); return 'Você contratou um decorador e a fachada da sua casa ganhou 40 mil lâmpadas. Virou ponto turístico do bairro, e a sua conta de luz virou ponto turístico do banco.'; }
    if (pobre()) { S('hap', 3); return 'Sua árvore de Natal este ano foi feita de garrafas PET e pisca-pisca do camelô. Ficou mais bonita que a do shopping, e você defende essa opinião até hoje.'; }
    S('hap', 2); return B.pick([
      'Você montou a árvore e passou duas horas desembaraçando o pisca-pisca. Uma lâmpada queimada apagou o fio inteiro. Clássico.',
      'Você colocou um Papai Noel inflável no portão. Ele murchou no dia 23 e passou a véspera de Natal de cara no chão.',
      'Seu pisca-pisca toca uma musiquinha natalina em loop. Os vizinhos estão organizando um abaixo-assinado.'
    ]); }
});

B.evCap(H({ ...NATAL, id: 'hol_natal_panetone', min: 8, max: 100, p: 0.03, icon: '🍞',
  fx: G => { S('hap', 1);
    if (G.me.age >= 60 && netos().length && B.chance(0.5)) return 'Você colocou uva-passa em tudo na ceia, até na farofa. Os netos protestaram e você explicou que é "tradição".';
    return B.pick([
      'O grande debate da ceia deste ano: panetone de frutas cristalizadas ou de chocolate. A família rachou, e você catou as frutinhas uma por uma.',
      'Você ganhou nove panetones de brinde em dezembro. Em fevereiro, ainda tinha panetone no café da manhã.',
      'Uva-passa no arroz de Natal: você catou todas e montou uma pilha no canto do prato. Protesto silencioso.'
    ]); }
}), { cd: 8 });

// =====================================================================
// RÉVEILLON
// =====================================================================
const REV = { fam: 'reveillon', cd: [3, 5] };

H({ ...REV, id: 'hol_rev_metas', min: 15, max: 85, p: 0.04, icon: '📝', title: 'Metas para o ano novo',
  text: 'Véspera de ano novo e você está escrevendo a famosa lista de metas. Este ano vai ser diferente. (Você diz isso todo ano.)',
  choices: [
    { t: 'Entrar na academia', cond: () => tem(P(1200)), fx: () => { const v = P(1200); B.money(-v);
      if (L(B.trait('esforcado') ? 0.6 : B.trait('preguicoso') ? 0.1 : 0.3)) { S('hea', 6); S('look', 2); return ok(`Contra todas as estatísticas, você foi à academia o ano inteiro. Seus amigos acham que você foi substituíd${o()} por um clone.`); }
      S('hap', -2); return `Você pagou o plano anual (${R$(v)}) e foi três vezes. A academia agradece sua generosa doação.`; } },
    { t: 'Aprender inglês', fx: () => {
      if (L(B.trait('esforcado') ? 0.6 : 0.3)) { B.skill('ingles', 8); return ok('Você estudou todo santo dia no aplicativo que manda notificação passivo-agressiva. Já consegue pedir um café e entrar em pânico em dois idiomas.'); }
      B.skill('ingles', 1); return 'Você chegou até a lição 4 ("The book is on the table") e parou. O aplicativo ainda te manda notificações tristes.'; } },
    { t: 'Guardar dinheiro', fx: () => {
      if (L(B.trait('economico') ? 0.7 : B.trait('gastador') ? 0.15 : 0.4)) { const v = P(B.rand(2000, 6000)); B.money(v); return ok(`Você guardou ${R$(v)} ao longo do ano. Sentiu-se ${B.g('um adulto funcional', 'uma adulta funcional')}.`); }
      return 'Você guardou dinheiro direitinho até fevereiro. Aí veio o Carnaval.'; } },
    { t: 'Não prometer nada', fx: () => { S('hap', 3);
      return 'Você decidiu não prometer nada. Sem metas, sem frustração. Foi um dos anos mais leves da sua vida.'; } }
  ]
});

H({ ...REV, id: 'hol_rev_copacabana', min: 18, max: 65, p: 0.025, icon: '🎇', title: 'Réveillon em Copacabana',
  cond: BR,
  text: G => G.city === 'Rio de Janeiro'
    ? 'Réveillon em Copacabana! Você mora no Rio e todo ano promete que "esse ano vai". Esse ano vai?'
    : 'Os amigos estão organizando uma ida ao Réveillon de Copacabana: dois milhões de pessoas, 16 minutos de fogos e quase nenhum banheiro.',
  choices: [
    { t: 'Ir cedo, de branco, com isopor', cond: G => tem(P(G.city === 'Rio de Janeiro' ? 150 : 1500)), fx: G => { B.money(-P(G.city === 'Rio de Janeiro' ? 150 : 1500)); S('hap', 10);
      if (!st(G).copa) { st(G).copa = 1; B.memory('Réveillon em Copacabana', '🎇'); }
      const r = Math.random();
      if (r < 0.35) return ok('Você chegou às 14h, defendeu seu metro quadrado de areia como um guerreiro e viu os fogos mais bonitos da sua vida. Voltou a pé, sem chinelo e feliz.');
      if (r < 0.7) return 'Você viu os fogos por trás da cabeça de um gigante de dois metros com chapéu de luzinha. Ouviu tudo, viu metade e amou.';
      return `Você perdeu os amigos às 23h50, o celular ficou sem sinal e você virou o ano abraçad${o()} com uma família mineira que te adotou na hora.`; } },
    { t: () => `Ver de um barco (${R$(P(8000))})`, cond: () => tem(P(8000)), fx: () => { B.money(-P(8000)); S('hap', 8); S('hea', -1);
      return 'Você viu a virada de um barco no mar, com espumante e música ao vivo. Tudo lindo até o enjoo bater às 00h20.'; } },
    { t: 'Assistir pela TV', fx: () => { S('hap', 2);
      return B.freshPick('hol_copa_tv', ['Você viu Copacabana pela TV, comendo lentilha no sofá. O repórter estava mais molhado que você, e isso já é uma vitória.', 'Você viu os fogos pela TV e, pela janela, os da sua rua. Os da rua chegaram antes.', 'Na TV, dois milhões de pessoas procuravam um banheiro. O seu estava livre, com toalha limpa.']); } }
  ]
});

B.evCap(H({ ...REV, id: 'hol_rev_contagem', min: 8, max: 115, p: 0.04, icon: '🥂',
  fx: G => { const a = G.me.age; S('hap', 2);
    if (a <= 17) return B.pick([
      'Na virada, você subiu numa cadeira pra pular pro ano novo com o pé direito e caiu com o esquerdo.',
      `Você jurou que ia ficar acordad${o()} até a meia-noite e dormiu às 23h40 no sofá. Te acordaram pro "feliz ano novo" e você nem lembra.`
    ]);
    if (a >= 65) return B.pick([
      'Você jurou que ia ver a virada e dormiu às 22h. Acordou às 6h e desejou feliz ano novo pro padeiro.',
      `Você ligou pra todos os parentes às 23h59 pra garantir que seria ${B.g('o primeiro', 'a primeira')}. A linha estava ocupada: os outros parentes tiveram a mesma ideia.`
    ]);
    const l = [
      'A contagem regressiva da TV e a do vizinho estavam fora de sincronia. Você comemorou o ano novo três vezes.',
      `O grupo da família mandou 412 figurinhas de "Feliz ${G.year + 1}" em cinco minutos. Seu celular travou de emoção.`,
      'Você passou a virada numa festa onde não conhecia ninguém. À meia-noite, abraçou 30 desconhecidos e saiu com 4 amigos novos.'
    ];
    if (B.npcs('ex').length) l.push(`À meia-noite e um, chegou uma mensagem ${B.gp(B.npcs('ex')[0], 'do seu ex', 'da sua ex')}: "feliz ano novo 🙂". Você deixou no vácuo com muito orgulho.`);
    return B.pick(l); }
}), { cd: 6 });

H({ ...REV, id: 'hol_rev_prisao', min: 12, max: 120, p: 0.1, prison: true, cd: [2, 4], icon: '🎆',
  cond: G => !!G.prison,
  fx: () => { S('hap', 2); return B.pick(juv() ? [
    'Réveillon na unidade: os monitores deixaram ver a contagem regressiva na TV do refeitório, com refrigerante e bolo de laranja. Você pulou sete ondinhas imaginárias no pátio.',
    'Na virada, a ala inteira fez um pedido de ano novo em voz alta. O seu foi "voltar pra casa". ' + B.g('O do colega', 'O da colega') + ' de alojamento foi "mais pudim no almoço".'
  ] : [
    'Réveillon na prisão: a contagem regressiva foi puxada pelo carcereiro, os "fogos" foram canecas batendo nas grades e você pulou sete ondinhas imaginárias no pátio.',
    'Na virada, o pavilhão inteiro fez um pedido de ano novo em voz alta. O seu foi "sair logo". ' + B.g('O do Tatuzão', 'O da Tatuzona') + ' foi "mais pudim no almoço".'
  ]); }
});

H({ ...REV, id: 'hol_rev_longe', min: 16, max: 95, p: 0.06, icon: '🌍',
  cond: longe,
  fx: G => { bondAll(familia(), 2); S('hap', 3);
    return `Por causa do fuso, você comemorou o ano novo duas vezes: uma ${B.emCid(G.city)} e outra no horário de Brasília, por chamada de vídeo com a família, de pijama.`; }
});

H({ ...REV, id: 'hol_rev_plantao', min: 18, max: 65, p: 0.03, icon: '⏰', title: 'Escala da virada',
  cond: G => B.temFirma(G),
  text: () => `Saiu a escala de fim de ano: você foi ${B.g('sorteado', 'sorteada')} pra trabalhar na noite de 31 de dezembro.`,
  choices: [
    { t: 'Aceitar e garantir a hora extra', fx: () => { const v = P(900); B.money(v); perf(4);
      return ok(`Você virou o ano no trabalho, com um pedaço de pernil na marmita e os colegas de plantão. Ganhou ${R$(v)} e a admiração da chefia.`); } },
    { t: 'Tentar trocar com um colega', fx: () => {
      if (L(0.5)) { S('hap', 4); return 'Um colega topou a troca, desde que ficasse com o seu Carnaval. Você ganhou a virada e perdeu o bloquinho. Negociação justa.'; }
      perf(-1); B.money(P(900)); S('hap', -3); return ruim('Ninguém quis trocar. Você trabalhou na virada do mesmo jeito, agora de mau humor.'); } },
    { t: 'Inventar que a avó está doente', fx: () => {
      if (L(0.5)) { S('hap', 3); B.stat('karma', -1); if (!B.npcs('avo').length) return 'Colou bem demais. O chefe mandou flores para a sua avó, que já morreu. Você pôs num copo, do lado da foto dela, e pediu desculpa.'; return 'Colou. Você passou a virada na praia, rezando pra ninguém do trabalho postar foto com você ao fundo.'; }
      perf(-6); S('hap', -4); return ruim('Um colega postou uma foto sua pulando ondinha. Na volta, o chefe perguntou se a sua avó já estava melhor.'); } }
  ]
});

// =====================================================================
// CARNAVAL (eventos; a ação "Pular Carnaval" continua em acts.js)
// =====================================================================
const CARN = { fam: 'carnaval', cd: [4, 6] };

H({ ...CARN, id: 'hol_carn_fantasia', min: 30, max: 60, p: 0.035, cond: BR, icon: '🎭', title: 'A fantasia do bloco',
  text: 'O bloco "Acadêmicos do Sofá" sai no sábado e o grupo exigiu: todo mundo fantasiado. Você tem dois dias e um rolo de papel-alumínio.',
  choices: [
    { t: 'Fantasia de meme do ano', fx: () => {
      if (L(0.4)) { B.followers(B.rand(100, 2000)); S('hap', 6); return ok('Sua fantasia de meme do ano foi parada a cada cinco metros pra foto. Você virou o meme do meme.'); }
      S('hap', 2); return 'Ninguém entendeu sua fantasia. Você passou o bloco inteiro explicando que era "aquele cachorro caramelo que virou notícia".'; } },
    { t: () => { const p = B.partner(); return p ? `Fantasia de casal com ${B.first(p)}` : 'Fantasia de casal'; }, cond: () => !!B.partner(), fx: () => { const p = B.partner(); B.bond(p, 6); S('hap', 5);
      return 'Vocês foram de sal e pimenta. Metade do bloco achou que eram dois saleiros. Tudo bem: foram dois saleiros felizes.'; } },
    { t: 'Abadá, glitter e pronto', fx: () => { S('hap', 5);
      return 'Abadá, purpurina biodegradável e chinelo. Prático, confortável e ninguém te pediu explicação.'; } },
    { t: 'Robô de papel-alumínio', fx: () => {
      if (L(0.45)) { S('hap', 7); return ok('Você foi de robô de papel-alumínio e ganhou o concurso de fantasias do bloco! Prêmio: uma caixa de picolé.'); }
      S('hea', -2); S('hap', 2); return 'O sol de 38 graus transformou sua fantasia de robô num forno portátil. Você assou por quatro horas, mas sambando.'; } }
  ]
});

H({ ...CARN, id: 'hol_carn_escola', min: 16, max: 75, p: 0.025, icon: '🥁', title: 'Desfile na avenida',
  cond: BR,
  text: 'Um amigo conseguiu uma vaga pra você desfilar na escola de samba Unidos da Bobolândia. O enredo deste ano é "A Saga do Pão de Queijo".',
  choices: [
    { t: 'Tocar tamborim na bateria', fx: () => {
      if (L(0.25 + B.skill('bateria') / 120)) { B.skill('bateria', 4); S('hap', 10); return ok('Você tocou tamborim sem errar uma virada. O mestre de bateria te olhou e acenou com a cabeça. Você vai lembrar disso pelo resto da vida.'); }
      B.skill('bateria', 2); S('hap', 3); return 'Você atravessou o samba duas vezes e o mestre de bateria te olhou como quem olha uma conta de luz alta.'; } },
    { t: () => `Desfilar na ala (${R$(P(900))} a fantasia)`, cond: () => tem(P(900)), fx: G => { B.money(-P(900)); S('hap', 9);
      if (L(0.35)) { B.memory('Desfilou na escola campeã do Carnaval', '🏆'); return ok(`A escola foi campeã! Você chorou na apuração, abraçad${o()} a desconhecidos fantasiados de queijo minas.`); }
      return 'A escola ficou em sétimo lugar, mas você sambou como se ela fosse campeã e apareceu na TV por dois segundos inteiros.'; } },
    { t: 'Subir num carro alegórico', fx: () => {
      if (L(0.6)) { S('hap', 12); return ok('Lá de cima do carro alegórico, você acenou pra 70 mil pessoas. Uma acenou de volta com as duas mãos: era a sua tia, que nunca tinha dito que ia.'); }
      S('hap', 4); return `O carro alegórico quebrou no meio da avenida e você passou 20 minutos parad${o()} lá em cima, acenando, enquanto 40 pessoas empurravam.`; } },
    { t: 'Assistir da arquibancada', fx: () => { S('hap', 4);
      return 'Você viu tudo da arquibancada, cantou o samba-enredo inteiro e no dia seguinte não tinha voz nem pra pedir pão na padaria.'; } }
  ]
});

H({ ...CARN, id: 'hol_carn_retiro', min: 12, max: 25, p: 0.025, cond: BR, icon: '⛪', title: 'Retiro de Carnaval',
  text: 'O grupo de jovens da igreja vai fazer um retiro de Carnaval num sítio: quatro dias de reflexão, violão e comida de cozinha comunitária.',
  choices: [
    { t: 'Ir pro retiro', fx: () => { S('hap', 6); B.stat('karma', 3);
      if (L(0.4)) { B.skill('violao', 3); const a = novoAmigo(); return ok(`Você voltou do retiro mais leve, sabendo três acordes no violão e com ${B.first(a)} de amig${B.gp(a, 'o', 'a')} nov${B.gp(a, 'o', 'a')}. A fogueira da última noite foi especial.`); }
      return `Quatro dias de paz, banho frio e pão caseiro. Você voltou renovad${o()} e com picadas de pernilongo em 37 lugares.`; } },
    { t: 'Ir pro bloco', fx: () => { S('hap', 6);
      return 'Você escolheu o bloco. ' + B.cap(B.vovo('uma tia')) + ' acendeu uma velinha por você, "só por garantia".'; } },
    { t: 'Retiro de dia, bloco de noite', fx: () => {
      if (L(0.5)) { S('hap', 8); return 'Você conciliou os dois por dois dias, até o coordenador do retiro te encontrar no bloco. Ele também estava lá. Ninguém comentou nada.'; }
      S('hea', -3); S('hap', 1); return ruim('Você tentou fazer as duas coisas e dormiu na roda de oração de segunda-feira. Roncando.'); } }
  ]
});

H({ ...CARN, id: 'hol_carn_quarta', min: 18, max: 65, p: 0.03, icon: '🎊',
  cond: G => BR(G) && B.temFirma(G),
  fx: () => { S('hap', 1); return B.pick([
    'Quarta-feira de Cinzas: você chegou ao trabalho ao meio-dia com purpurina na orelha e jurou que "foi um Carnaval tranquilo".',
    'Na reunião de Quarta-feira de Cinzas, metade da equipe estava sem voz e a outra metade ainda estava no bloco, espiritualmente.',
    B.mesa() ? 'Você achou confete no teclado do computador em julho. O Carnaval nunca acaba de verdade.' : 'Você achou confete no bolso do uniforme em julho. O Carnaval nunca acaba de verdade.'
  ]); }
});

H({ ...CARN, id: 'hol_carn_baile', min: 60, max: 110, p: 0.03, cond: BR, icon: '🎺',
  fx: () => { S('hap', 4); return B.pick([
    'Baile de Carnaval da terceira idade no clube: você dançou marchinha com a turma da hidroginástica até as dez da noite. Um escândalo!',
    `Você tirou do armário a fantasia de ${B.g('pierrô', 'colombina')} de décadas atrás (ainda serve, mais ou menos) e fez sucesso no baile do clube.`,
    `Você assistiu ao desfile pela TV e explicou ${netos().length ? 'pros netos' : 'pra vizinhança'} que "no seu tempo, samba-enredo era samba-enredo de verdade".`
  ]); }
});

H({ ...CARN, id: 'hol_carn_longe', min: 18, max: 75, p: 0.05, icon: '🎊', title: 'Carnaval no exterior',
  cond: longe,
  text: G => `Os brasileiros ${B.deCid(G.city)} organizaram um bloquinho de Carnaval: 40 pessoas, um surdo emprestado e uma caixa de som com a bateria fraca.`,
  choices: [
    { t: 'Puxar o bloco', fx: () => { S('hap', 8); B.skill('canto', 1);
      return ok('Você puxou uma marchinha das antigas no meio da praça e os moradores filmaram como se fosse um ritual exótico. Melhor dia do ano.'); } },
    { t: 'Levar amigos estrangeiros', fx: G => { const a = novoAmigo(G.country); S('hap', 6);
      return ok(`Você levou ${B.name(a)}, que nunca tinha visto um bloco. Em vinte minutos, ${ele(a)} já estava de glitter, gritando "uhuu" com sotaque.`); } },
    { t: 'Ficar com saudade em casa', fx: () => { S('hap', -3);
      return 'Você ficou em casa vendo vídeos do Carnaval do Brasil e comendo um pastel congelado triste. Saudade tem gosto de massa murcha.'; } }
  ]
});

H({ ...CARN, id: 'hol_carn_apuracao', min: 25, max: 95, p: 0.025, icon: '📺',
  cond: BR,
  fx: () => { S('hap', 2); return B.pick([
    'Você acompanhou a apuração das escolas de samba como se fosse decisão por pênaltis. "Dez! Nota dez!" Você gritou, e o vizinho gritou junto sem saber por quê.',
    `Sua escola do coração perdeu o título por um décimo em "evolução". Você passou a Quarta de Cinzas ${B.g('indignado', 'indignada')} nos comentários.`,
    'Você passou o Carnaval inteiro dormindo, vendo série e ignorando o mundo. Seu bloco foi o "Unidos do Colchão".'
  ]); }
});

// =====================================================================
// PÁSCOA
// =====================================================================
const PASCOA = { fam: 'pascoa', cd: [4, 6] };

H({ ...PASCOA, id: 'hol_pascoa_ovo', min: 16, max: 85, p: 0.035, icon: '🥚', title: 'O preço do ovo',
  text: () => `Páscoa chegando. Na loja, um ovo de chocolate de 300 gramas custa ${R$(P(130))}. Uma barra com o mesmo chocolate custa ${R$(P(18))}. A matemática não fecha, mas a tradição sim.`,
  choices: [
    { t: 'Comprar o ovo de grife', fx: () => { B.money(-P(130)); S('hap', 4); bondAll(B.kids().concat(B.partner() || []), 3);
      return 'Você comprou o ovo caro. A embalagem era linda, o brinde era um chaveiro e o chocolate durou onze minutos.'; } },
    { t: 'Comprar barras e não pensar nisso', fx: () => { B.money(-P(36)); S('hap', 2);
      return 'Você comprou duas barras de chocolate e comeu feliz, sem papel celofane. Racionalidade e chocolate: a dupla perfeita.'; } },
    { t: 'Fazer ovo de colher em casa', fx: () => { B.money(-P(40));
      if (L(0.4 + B.skill('culinaria') / 120)) { B.skill('culinaria', 3); const v = P(600); B.money(v); return ok(`Seu ovo de colher de brigadeiro ficou tão bom que choveram encomendas. Você faturou ${R$(v)} e quase abriu um negócio.`); }
      B.skill('culinaria', 1); return 'O chocolate desandou, a casca rachou e o ovo virou uma "musse rústica". Comeram mesmo assim.'; } },
    { t: 'Não comprar e pedir "só um pedacinho"', fx: () => { B.stat('karma', -1); S('hap', 3);
      return 'Você não comprou nenhum ovo e passou a Páscoa pedindo "só um pedacinho" pra todo mundo. Comeu mais que todos.'; } }
  ]
});

H({ ...PASCOA, id: 'hol_pascoa_caca', min: 22, max: 60, p: 0.045, icon: '🐰', title: 'Caça aos ovos',
  setup: () => { const k = filhoEntre(2, 10); return k ? { k } : null; },
  text: (G, c) => `${B.first(c.k)} acordou às seis da manhã perguntando se o coelhinho da Páscoa já passou. Ele passou? Spoiler: o coelhinho é você.`,
  choices: [
    { t: 'Pegadas de coelho com talco pela casa', fx: (G, c) => { B.bond(c.k, 8); S('hap', 5);
      return ok(`As pegadas de talco deixaram ${B.first(c.k)} em êxtase. Você passou a tarde aspirando talco do sofá, mas valeu.`); } },
    { t: 'Esconder os ovos muito bem', fx: (G, c) => { B.bond(c.k, 4);
      if (L(0.5)) { S('hap', 4); return ok(`Foi uma caça épica! ${B.first(c.k)} achou todos os ovos e gritou de alegria a cada um.`); }
      return 'Você escondeu tão bem que um ovo só foi encontrado em outubro, derretido dentro da bota de chuva.'; } },
    { t: () => `Um ovo gigante de uma vez (${R$(P(250))})`, cond: () => B.cash() >= P(250), fx: (G, c) => { B.money(-P(250)); B.bond(c.k, 5); S('hap', 3);
      return `Você comprou um ovo do tamanho de ${B.first(c.k)}. Deu dor de barriga, mas ${ele(c.k)} jura que foi a melhor Páscoa da vida.`; } }
  ]
});

H({ ...PASCOA, id: 'hol_pascoa_almoco', min: 25, max: 100, p: 0.03, icon: '🐟',
  fx: () => { S('hap', 2); return B.pick([
    'Almoço de Páscoa com bacalhau a preço de ouro. A família passou meia hora discutindo se aquilo era bacalhau mesmo ou "um peixe parecido".',
    'Na Sexta-feira Santa, a família lembrou que "não se come carne". ' + B.cap(B.tio()) + ' respeitou a tradição comendo seis pastéis de queijo.',
    ...(B.hasJob() ? ['Você ganhou um ovo de Páscoa de brinde no trabalho. Estava vencido desde a Páscoa passada. A firma é coerente.'] : [])
  ]); }
});

H({ ...PASCOA, id: 'hol_pascoa_teen', min: 10, max: 17, p: 0.035, icon: '🍫',
  fx: () => { S('hap', 3); return B.pick([
    'Você ganhou quatro ovos de Páscoa e fez um ranking pela qualidade do brinde. O vencedor foi um apito.',
    'Você comeu tanto chocolate na Páscoa que jurou nunca mais. A promessa durou até segunda-feira.',
    'Alguém da família escondeu seu ovo de Páscoa "pra durar mais". Você achou em doze minutos. Ninguém sabe disso até hoje.'
  ]); }
});

// =====================================================================
// FESTA JUNINA E SÃO JOÃO
// =====================================================================
const JUN = { fam: 'junina', cd: [4, 6] };

// prédio: arraiá do condomínio, com síndica; casa: arraiá da rua, com a vizinha que organiza tudo
H({ ...JUN, id: 'hol_junina_arraia', min: 18, max: 65, p: 0.035, icon: '🌽', title: (G, c) => (c && c.pr ? 'Arraiá do condomínio' : 'Arraiá da rua'),
  cond: BR,
  setup: G => ({ pr: predio(G) }),
  text: (G, c) => c.pr ? 'O condomínio vai fazer arraiá e falta gente pra quadrilha. A síndica já colocou seu nome na lista sem perguntar.'
    : 'A rua vai fechar com cavalete pra fazer arraiá e falta gente pra quadrilha. A vizinha que organiza tudo já colocou seu nome na lista sem perguntar.',
  choices: [
    { t: 'Dançar a quadrilha', fx: (G, c) => { B.skill('danca', 3);
      if (L(0.45 + B.skill('danca') / 200)) { S('hap', 6); return ok(`Anarriê! Balancê! Você não errou um passo e ainda puxou o "olha a chuva!". ${c && c.pr ? 'A síndica' : 'A organizadora'} te promoveu a ${B.g('marcador', 'marcadora')} oficial.`); }
      S('hap', 3); return 'Você foi pro lado errado no "caminho da roça" e derrubou três casais. Foi o momento mais aplaudido da festa.'; } },
    { t: () => `Ser ${B.g('o noivo', 'a noiva')} do casamento caipira`, fx: (G, c) => { S('hap', 5);
      return c && c.pr ? `Casamento caipira completo: o padre era o porteiro, a delegada era a síndica e ${B.g('a noiva', 'o noivo')} era alguém do 302 que você nunca tinha visto. Foi lindo.`
        : `Casamento caipira completo: o padre era o dono da padaria, o delegado era o seu vizinho da frente e ${B.g('a noiva', 'o noivo')} era alguém da casa amarela que você nunca tinha visto. Foi lindo.`; } },
    { t: 'Ficar na barraca do quentão', fx: () => { S('hap', 4); S('hea', -1);
      return 'Você ficou entre o quentão e o caldo verde. Saiu da festa sabendo a vida de todos os vizinhos e com cheiro de canela.'; } },
    { t: 'Mandar um correio elegante', cond: () => !B.partner() && B.age() <= 55, fx: (G, c) => {
      const pr = c && c.pr;
      if (L(0.3)) { const p = novoAmor(); S('hap', 9); return ok(`Você mandou um correio elegante anônimo e ${B.gp(p, 'o vizinho', 'a vizinha')} ${pr ? 'do 501' : 'da casa da esquina'} respondeu: "Sei que foi você. Aceita um café?". Vocês estão namorando.`); }
      S('hap', -2); return `Seu correio elegante foi entregue ${pr ? 'ao zelador' : 'ao presidente da associação de moradores'} por engano. Ele respondeu: "Agradeço, mas sou comprometido". Que vergonha.`; } }
  ]
});

H({ ...JUN, id: 'hol_junina_quermesse', min: 25, max: 85, p: 0.03, icon: '🎣', title: 'Barraca da quermesse',
  cond: BR,
  text: 'A quermesse da paróquia precisa de voluntários pras barracas. Você vai ficar responsável por qual?',
  choices: [
    { t: 'Pescaria', fx: () => { B.stat('karma', 2); S('hap', 3);
      return 'Você comandou a pescaria com rigor olímpico. Uma criança pescou o mesmo prêmio quatro vezes e você fingiu não ver.'; } },
    { t: 'Bingo', fx: () => { S('hap', 4);
      if (L(0.5)) { B.followers(B.rand(20, 200)); return ok(`Você cantou o bingo como ${B.g('locutor', 'locutora')} de rádio: "Onze, um atrás do outro!". Viralizou no grupo do bairro.`); }
      return `Deu dois bingos ao mesmo tempo e quase houve uma guerra por uma cesta de prendas. Você mediou como ${B.g('um diplomata', 'uma diplomata')} da ONU.`; } },
    { t: 'Barraca de comidas típicas', fx: () => { B.skill('culinaria', 2); B.stat('karma', 3); S('hap', 3);
      return ok('Você fritou 400 pastéis e fez 30 litros de canjica. A quermesse arrecadou o suficiente pra reformar o telhado da igreja, e você ficou com cheiro de óleo pra sempre.'); } },
    { t: 'Só comer', fx: () => { S('hap', 4); S('hea', -1); B.money(-P(80));
      return 'Você não ajudou em nada, mas comeu pamonha, curau, pé de moleque e um cachorro-quente "de festa". Contribuiu financeiramente, digamos.'; } }
  ]
});

H({ ...JUN, id: 'hol_junina_fogueira', min: 8, max: 95, p: 0.03, icon: '🔥',
  cond: BR,
  fx: () => { S('hap', 2); return B.pick([
    'Na fogueira de São João, você e seu primo deram as mãos em volta do fogo e fizeram o juramento. Agora são compadres de fogueira pra vida toda.',
    'Você ganhou uma prenda no bingo da festa junina: um galo de cerâmica que não combina com nada da sua casa. Ele está na estante até hoje.',
    'Na festa junina, você lascou um pedacinho do dente no pé de moleque. Valeu? Valeu.',
    `Você assou milho na fogueira e chamuscou a sobrancelha esquerda. Ficou com cara de ${B.g('surpreso', 'surpresa')} por um mês.`
  ]); }
});

H({ ...JUN, id: 'hol_saojoao', min: 16, max: 75, p: 0.025, fam: 'saojoao', icon: '🪗', title: 'São João do Nordeste',
  cond: G => BR(G) && (NE.includes(G.city) || (B.age() >= 18 && tem(P(2500)))), // viagem pro Nordeste só adulto e com dinheiro
  text: G => NE.includes(G.city)
    ? `São João ${B.emCid(G.city)}! A cidade inteira cheira a milho, a sanfona não para e as quadrilhas ensaiam desde março.`
    : 'Os amigos querem passar o São João em Caruaru ou Campina Grande: forró a noite toda, quadrilha profissional e comida de milho em todas as formas possíveis.',
  choices: [
    { t: 'Cair no forró a noite toda', fx: G => { B.money(-P(NE.includes(G.city) ? 100 : 2500)); B.skill('danca', 4); S('hap', 10);
      if (!B.partner() && B.age() <= 60 && L(0.22)) { const p = novoAmor(); return ok(`Você dançou forró até o sol nascer e ${B.name(p)} não soltou mais a sua mão. Romance de São João!`); }
      return ok('Você dançou forró pé de serra até as cinco da manhã, comeu canjica, pamonha e milho assado. Voltou com a bota gasta e a alma lavada.'); } },
    { t: 'Ver as quadrilhas juninas profissionais', fx: () => { S('hap', 6);
      return 'As quadrilhas juninas profissionais têm figurino de escola de samba e coreografia de musical. Você se emocionou com o casamento matuto. Sério.'; } },
    { t: 'Fazer um arraiá em casa', fx: () => { S('hap', 3);
      return 'Você pendurou bandeirinhas na sala, fez pipoca e dançou forró com o cabo da vassoura. O vizinho ouviu tudo e aprovou.'; } }
  ]
});

// =====================================================================
// DIA DAS MÃES E DIA DOS PAIS
// =====================================================================
const MAES = { fam: 'maes', cd: [4, 6] };

H({ ...MAES, id: 'hol_maes_presente', min: 11, max: 70, p: 0.04, icon: '💐', title: 'Presente de Dia das Mães',
  setup: () => { const m = mae(); return m ? { m } : null; },
  text: (G, c) => `Dia das Mães chegando. O que dar pra sua mãe, ${B.first(c.m)}, este ano?`,
  choices: [
    { t: 'Uma air fryer', cond: () => tem(P(400)), fx: (G, c) => { B.money(-P(400));
      if (L(0.45)) { B.bond(c.m, 4); return ok('Ela adorou e agora faz até bolo na air fryer. Você nunca mais vai comer nada que não tenha passado por ela.'); }
      B.bond(c.m, -2); return 'Ela agradeceu com aquele sorriso: "um presente pra cozinha, que lindo". A mensagem foi recebida.'; } },
    { t: 'Um dia de spa', cond: () => tem(P(500)), fx: (G, c) => { B.money(-P(500)); B.bond(c.m, 8);
      return ok(`Ela passou o dia no spa, voltou relaxada e mandou foto pra todas as amigas. Você virou ${B.g('o filho preferido', 'a filha preferida')} por uma semana.`); } },
    { t: 'Um cartão escrito à mão', fx: (G, c) => { B.bond(c.m, 6); S('hap', 2);
      return ok('Ela leu o cartão, chorou, guardou junto com os desenhos da sua infância e mostrou pra todas as vizinhas.'); } },
    { t: 'Café da manhã na cama', cond: () => B.age() <= 17, fx: (G, c) => {
      if (L(0.5)) { B.bond(c.m, 7); return ok('Você levou café na cama: pão torrado, café fraquinho e uma flor do jardim. Ela disse que foi o melhor café da vida dela.'); }
      B.bond(c.m, 3); return 'Você queimou o pão, derramou café no lençol e disparou o alarme de fumaça. Ela riu, te abraçou e foi limpar a cozinha.'; } },
    { t: 'Cozinhar o almoço pra ela', cond: () => B.age() >= 18, fx: (G, c) => { B.bond(c.m, 5);
      if (L(0.4 + B.skill('culinaria') / 150)) { B.skill('culinaria', 2); return ok(`Você fez o almoço inteiro. ${B.first(c.m)} provou, ficou em silêncio e disse: "tá quase igual ao meu". O maior elogio possível.`); }
      return `Você cozinhou com boa vontade e pouco sal. ${B.first(c.m)} comeu tudo, elogiou e, discretamente, foi buscar o saleiro.`; } }
  ]
});

H({ ...MAES, id: 'hol_maes_almoco', min: 18, max: 75, p: 0.03, icon: '🍽️',
  setup: () => { const m = mae(); return m ? { m } : null; },
  fx: (G, c) => { B.bond(c.m, 3); S('hap', 2);
    const l = [
      `Almoço de Dia das Mães no restaurante: 1h40 de fila, garçom sumido e ${B.first(c.m)} dizendo que "preferia ter cozinhado". Ela cozinharia melhor mesmo.`,
      `${B.first(c.m)} pediu de presente "só que todo mundo venha almoçar". Vieram 19 pessoas, e quem cozinhou foi ela. Como sempre.`
    ];
    const irs = B.npcs('irmao'); if (irs.length) l.push(`Você e ${irs.length === 1 ? `${B.gp(irs[0], 'seu irmão', 'sua irmã')} ${B.first(irs[0])}` : irs.every(x => x.g === 'f') ? 'suas irmãs' : 'seus irmãos'} levaram ${B.first(c.m)} pra almoçar fora no Dia das Mães. A cidade inteira teve a mesma ideia. Vocês comeram às quatro da tarde.`);
    return B.pick(l); }
});

H({ ...MAES, id: 'hol_maes_sou_mae', min: 20, max: 80, p: 0.04, icon: '💝', title: 'Seu Dia das Mães',
  cond: G => G.me.g === 'f',
  setup: () => { const ks = B.kids(); return ks.length ? { k: B.pick(ks) } : null; },
  text: (G, c) => c.k.age < 5
    ? `É Dia das Mães, e desta vez a homenageada é você. ${B.first(c.k)} está tramando alguma coisa na sala, com uma ajudinha ${ajudante()}.`
    : `É Dia das Mães, e desta vez a homenageada é você. ${B.first(c.k)} está tramando alguma coisa na cozinha.`,
  choices: [
    { t: 'Fingir que não ouve o barulho das panelas', fx: (G, c) => { B.bond(c.k, 6); S('hap', 7);
      if (c.k.age < 5) return ok(`${B.first(c.k)} te entregou um cartão com a mãozinha pintada de guache (e o rosto, a camiseta e o sofá também). Você vai guardar pra sempre.`);
      if (c.k.age < 12) return ok(`${B.first(c.k)} te trouxe café na cama: pão com manteiga dos dois lados e suco de laranja com casca. Você comeu tudo como se fosse restaurante chique.`);
      return ok(`${B.first(c.k)} fez um almoço inteiro ${B.gp(c.k, 'sozinho', 'sozinha')}. A cozinha ficou destruída, mas a lasanha ficou boa. Você chorou um pouquinho.`); } },
    { t: 'Ir lá ajudar', fx: (G, c) => { B.bond(c.k, 2); S('hap', 3);
      if (c.k.age < 5) return `Você "só foi dar uma olhadinha" e acabou limpando guache até do teto. ${B.first(c.k)} te deu um beijo melado. Valeu cada mancha.`;
      return `Você "só foi dar uma olhadinha" e acabou cozinhando tudo. ${B.first(c.k)} disse que o que vale é a intenção.`; } },
    { t: 'Pedir um dia de folga e silêncio', fx: () => { S('hap', 8); S('hea', 2);
      return 'Você pediu de presente um dia inteiro sem ninguém te chamar de "mãe". Durou 40 minutos, mas foram 40 minutos maravilhosos.'; } }
  ]
});

H({ ...MAES, id: 'hol_maes_saudade', min: 20, max: 100, p: 0.03, icon: '🌷',
  setup: () => { const m = B.allNpcs('mae').find(p => !p.alive); return m ? { m } : null; },
  fx: (G, c) => { S('hap', 1); return B.pick([
    `No Dia das Mães, você fez o bolo de fubá da receita de ${B.first(c.m)}. Não ficou igual, mas o cheiro na cozinha ficou. Valeu o dia.`,
    `Dia das Mães: você levou flores pra ${B.first(c.m)} e contou pra ela as fofocas da família. Ela ia adorar a do primo.`
  ]); }
});

const PAIS = { fam: 'pais', cd: [4, 6] };

H({ ...PAIS, id: 'hol_pais_presente', min: 11, max: 70, p: 0.04, icon: '👔', title: 'Presente de Dia dos Pais',
  setup: () => { const p = pai(); return p ? { p } : null; },
  text: (G, c) => `Dia dos Pais. O que dar pro seu pai, ${B.first(c.p)}, que diz todo ano que "não precisa de nada"?`,
  choices: [
    { t: 'Meias e cuecas (o clássico)', cond: () => tem(P(60)), fx: (G, c) => { B.money(-P(60)); B.bond(c.p, 3);
      return 'Ele abriu o pacote de meias e disse "era o que eu precisava" com sinceridade absoluta. Pai é outro nível de ser humano.'; } },
    { t: 'Kit churrasco com avental', cond: () => tem(P(250)), fx: (G, c) => { B.money(-P(250)); B.bond(c.p, 6);
      if (c.p.age >= 85) return ok('Ele vestiu o avental "Rei da Picanha" na hora e comandou o churrasco inteiro sentado na cadeira de praia, dando ordens pros mais novos. Nunca foi tão feliz.');
      if (L(0.6)) return ok('Ele estreou o avental "Rei da Picanha" no mesmo dia e fez churrasco pra família toda. Já está procurando outro motivo pra usar.');
      return 'Ele amou o avental, mas queimou a picanha na estreia e culpou o carvão "de má qualidade".'; } },
    { t: 'Uma gravata', cond: () => tem(P(120)), fx: (G, c) => { B.money(-P(120)); B.bond(c.p, 1);
      return 'Ele agradeceu e guardou a gravata junto com as outras 17 que ganhou nos últimos anos. Ele usou gravata duas vezes na vida.'; } },
    { t: 'Passar o dia com ele', fx: (G, c) => { B.bond(c.p, 9); S('hap', 4);
      return ok(B.pick([
        c.p.age >= 85 ? 'Vocês passaram a tarde na varanda, e ele contou histórias que você nunca tinha ouvido.' : 'Vocês foram pescar e não pegaram nada, mas ele contou histórias que você nunca tinha ouvido.',
        'Vocês assistiram ao jogo juntos e ele explicou o impedimento pela milésima vez. Você fingiu que não sabia, pela milésima vez.'
      ])); } }
  ]
});

H({ ...PAIS, id: 'hol_pais_sou_pai', min: 20, max: 85, p: 0.04, icon: '☕',
  cond: G => G.me.g === 'm',
  setup: () => { const ks = B.kids(); return ks.length ? { k: B.pick(ks) } : null; },
  fx: (G, c) => { B.bond(c.k, 4); S('hap', 5);
    if (c.k.age < 4) return ok(`${B.first(c.k)} "assinou" seu cartão de Dia dos Pais com o pezinho pintado de tinta, com uma ajudinha ${ajudante()}. Foi direto pra porta da geladeira, e o pezinho, direto pro banho.`);
    if (c.k.age < 12) return ok(`${B.first(c.k)} te deu uma caneca com "Melhor Pai do Mundo" escrito e um desenho em que você tem quatro braços e um nariz enorme. Foi direto pra porta da geladeira.`);
    return ok(B.pick([
      `No Dia dos Pais, ${B.first(c.k)} te deu um presente e um abraço desajeitado. Você fingiu que entrou um cisco no olho.`,
      'Você ganhou de presente o "direito" de fazer o churrasco do Dia dos Pais. Assou carne pra 15 pessoas e comeu a última linguiça, fria. Feliz.'
    ])); }
});

H({ ...PAIS, id: 'hol_pais_escola', min: 5, max: 12, p: 0.05, icon: '🎨', title: 'Cartão de Dia dos Pais',
  cond: () => !pai(),
  setup: () => { const ps = B.npcs(['mae', 'avo', 'tio', 'padrasto']); return ps.length ? { w: B.pick(ps) } : null; },
  text: 'A escola pediu um cartão de Dia dos Pais. Seu pai não está por perto, mas a professora disse que você pode homenagear quem cuida de você.',
  choices: [
    { t: (G, c) => `Fazer o cartão ${pra(c.w)}`, fx: (G, c) => { B.bond(c.w, 8); S('hap', 4);
      return ok(`Você escreveu "Feliz dia pra quem cuida de mim" e entregou ${pra(c.w)}. ${Ele(c.w)} chorou no meio da cozinha.`); } },
    { t: 'Fazer um cartão pra família inteira', fx: () => { bondAll(B.npcs(['mae', 'avo', 'tio', 'irmao', 'padrasto']), 3); S('hap', 3);
      return ok('Você desenhou a família inteira de mãos dadas, com o cachorro do vizinho de brinde. A professora pendurou no mural da escola.'); } }
  ]
});

// =====================================================================
// DIA DOS NAMORADOS
// =====================================================================
const NAMOR = { fam: 'namorados', cd: [3, 5] };

H({ ...NAMOR, id: 'hol_namor_casal', min: 18, max: 90, p: 0.045, icon: '💘', title: 'Dia dos Namorados',
  setup: () => { const p = B.partner(); return p ? { p } : null; },
  text: (G, c) => `12 de junho chegou. Restaurantes lotados, flores pelo triplo do preço e ${B.first(c.p)} fingindo que "nem liga pra essa data". (Liga.)`,
  choices: [
    { t: 'Jantar num restaurante chique', cond: () => tem(P(500)), fx: (G, c) => { B.money(-P(500)); B.bond(c.p, 8); S('hap', 5);
      if (B.chance(0.3)) return 'Uma hora de fila, comida morna e um violinista tocando pra mesa errada. Mesmo assim, foi romântico.';
      return ok('Jantar à luz de velas, sobremesa dividida e aquela conversa boba de sempre. Noite perfeita.'); } },
    { t: 'Jantar caseiro surpresa', fx: (G, c) => {
      if (L(0.4 + B.skill('culinaria') / 120)) { B.skill('culinaria', 2); B.bond(c.p, 10); S('hap', 5); return ok(`Risoto, velas e playlist romântica. ${B.first(c.p)} ficou sem palavras, e repetiu o prato.`); }
      B.bond(c.p, 4); S('hap', 3); return 'O risoto grudou na panela, o alarme de fumaça tocou e vocês pediram pizza. Rindo muito, que é o que importa.'; } },
    { t: 'Comprar um presente no posto às 23h', cond: () => tem(P(60)), fx: (G, c) => { B.money(-P(60));
      if (L(0.3)) { B.bond(c.p, 2); return `Chaveiro de pelúcia e caixa de bombom do posto de gasolina. ${B.first(c.p)} não percebeu. Por pouco.`; }
      B.bond(c.p, -7); S('hap', -3); return ruim(`${B.first(c.p)} reconheceu a etiqueta do posto. O silêncio no caminho de volta foi longo.`); } },
    { t: () => `Viagem surpresa (${R$(P(8000))})`, cond: () => rico() && B.age() >= 18, fx: (G, c) => { B.money(-P(8000)); B.bond(c.p, 14); S('hap', 8); B.memory(`Viagem surpresa de Dia dos Namorados com ${B.first(c.p)}`, '💘');
      return ok(`Você apareceu com duas passagens e a reserva de uma pousada na praia. ${B.first(c.p)} chorou no aeroporto. Pontos infinitos.`); } }
  ]
});

H({ ...NAMOR, id: 'hol_namor_solteiro', min: 20, max: 65, p: 0.04, icon: '💔', title: 'Solteirice no Dia dos Namorados',
  cond: () => !B.partner(),
  text: 'Dia dos Namorados e o seu único compromisso é com o sofá. O feed está lotado de casais segurando buquês de rosas.',
  choices: [
    { t: 'Abrir o Bobinder sem critério', fx: () => {
      if (L(B.tarda(0.3 + (B.trait('carismatico') ? 0.1 : 0) + (B.me().look - 50) / 300))) { const p = novoAmor(); S('hap', 8); return ok(`Você deu match com ${B.name(p)} e marcaram um café. Conversaram por cinco horas. Ano que vem, quem posta foto de casal é você.`); }
      S('hap', -2); return 'Seu encontro passou duas horas explicando criptomoedas. Você pediu a conta no meio de uma frase.'; } },
    { t: 'Ir na festa "Encalhados Anônimos"', fx: () => { const a = novoAmigo(); S('hap', 6);
      return ok(`Você ganhou uma pulseira verde de "disponível", zero romance e uma nova amizade com ${B.first(a)}. Saldo positivo.`); } },
    { t: 'Sorvete, filme e paz', fx: () => { S('hap', 4);
      return 'Você assistiu a três comédias românticas, comeu um pote inteiro de sorvete e concluiu que está tudo ótimo assim.'; } },
    { t: 'Mandar mensagem pra um amor antigo', cond: () => B.npcs('ex').length > 0, fx: () => { const p = B.pick(B.npcs('ex'));
      if (L(0.25)) { p.rel = 'namorado'; p.together = 0; B.bond(p, 20); S('hap', 6); return ok(`${B.first(p)} respondeu em dois minutos. Vocês voltaram. A família vai ter opiniões sobre isso.`); }
      S('hap', -5); return ruim(`${B.first(p)} respondeu "quem é?". Você jogou o celular no sofá e foi dormir.`); } }
  ]
});

H({ ...NAMOR, id: 'hol_namor_maduro', min: 60, max: 110, p: 0.04, icon: '🌹',
  setup: () => { const p = B.spouse(); return p ? { p } : null; },
  fx: (G, c) => { B.bond(c.p, 4); S('hap', 4); return ok(B.pick([
    `Dia dos Namorados: você e ${B.first(c.p)} dividiram uma pizza, assistiram à novela e estavam dormindo às 21h. Romance maduro.`,
    `${B.first(c.p)} te deu uma flor do jardim e disse "igualzinho ao nosso primeiro encontro". Você não lembra do primeiro encontro, mas disfarçou muito bem.`
  ])); }
});

// =====================================================================
// DIA DAS CRIANÇAS
// =====================================================================
const CRI = { fam: 'criancas', cd: [3, 5] };

H({ ...CRI, id: 'hol_criancas_pedido', min: 4, max: 11, p: 0.045, icon: '🧸', title: 'Dia das Crianças', cond: BR,
  text: 'Dia das Crianças! Você passou o mês inteiro vendo a propaganda do Robô Bobotron Turbo X na TV.',
  choices: [
    { t: 'Pedir o Robô Bobotron Turbo X', fx: G => {
      if (['rica', 'milionaria'].includes(G.cls) || L(0.4)) { S('hap', 6); return ok('Você ganhou o robô! Era bem menor que na propaganda e precisava de oito pilhas que não vinham junto. Mas era seu.'); }
      S('hap', 3); return 'Você ganhou o "Robô Bobotrom Turbo Xis", da feira. Um braço caiu no primeiro dia. Você amou mesmo assim.'; } },
    { t: 'Pedir um passeio no parque de diversões', fx: () => { S('hap', 7);
      if (B.chance(0.25)) { S('hea', -1); return 'Você andou no barco viking logo depois do algodão-doce. O resultado foi rosa e espalhado. Mesmo assim, melhor dia da sua vida.'; }
      return ok('Montanha-russa, carrinho bate-bate e um algodão-doce maior que a sua cabeça. Dia perfeito.'); } },
    { t: 'Pedir um cachorro', fx: () => {
      if (!B.npcs('pet').length && L(0.3)) { B.addPet({ species: 'Cachorro', name: 'Presente' }); S('hap', 10); return ok(`${adultos()} cede${adultos() === 'Seus pais' ? 'ram' : 'u'}! Você ganhou um vira-lata caramelo e deu a ele o nome de "Presente".`); }
      return `${adultos()} disse${adultos() === 'Seus pais' ? 'ram' : ''} "vamos ver". Você já sabe muito bem o que "vamos ver" significa.`; } }
  ]
});

H({ ...CRI, id: 'hol_criancas_pais', min: 22, max: 55, p: 0.04, icon: '🎁', title: 'O brinquedo do momento', cond: BR,
  setup: () => { const k = filhoEntre(3, 11); return k ? { k } : null; },
  text: (G, c) => `Dia das Crianças: ${B.first(c.k)} quer o BoboBlaster 3000, que custa ${R$(P(700))} e faz barulho de nave espacial. Muito barulho.`,
  choices: [
    { t: 'Comprar o BoboBlaster', fx: (G, c) => {
      if (!B.pay(P(700))) return ruim('Você não tinha esse dinheiro. Prometeu "no Natal" e ganhou um prazo de dois meses.');
      B.bond(c.k, 7); return ok(`${B.first(c.k)} pulou de alegria. Você vai ouvir o barulho de nave espacial até o fim da década.`); } },
    { t: 'Dar um dia no parque', cond: () => B.cash() >= P(300), fx: (G, c) => { B.money(-P(300)); B.bond(c.k, 8); S('hap', 4);
      return ok(`Vocês passaram o dia no parque. ${B.first(c.k)} esqueceu o brinquedo e lembra daquele dia até hoje.`); } },
    { t: 'Fazer um brinquedo de garrafa PET "como no meu tempo"', fx: (G, c) => {
      if (L(0.4)) { B.bond(c.k, 6); return ok(`Você fez um carrinho de garrafa PET com tampinhas de roda. ${B.first(c.k)} achou o máximo e levou pra mostrar na escola.`); }
      B.bond(c.k, -3); return `${B.first(c.k)} olhou o carrinho de garrafa PET, olhou pra você e perguntou: "É sério?". Doeu.`; } }
  ]
});

H({ ...CRI, id: 'hol_criancas_adulto', min: 18, max: 45, p: 0.03, icon: '🪀', cond: BR,
  fx: () => { S('hap', 3);
    if (B.cash() >= P(200) && B.chance(0.4)) { B.money(-P(200)); return `No Dia das Crianças, você comprou pra si mesm${o()} o brinquedo que nunca teve na infância. Está na estante, na caixa, e ninguém pode tocar.`; }
    return B.pick([
      'Você passou o Dia das Crianças vendo desenhos antigos e comendo doce de padaria. Sua criança interior agradeceu.',
      'O Dia das Crianças caiu num feriado e você comemorou como adulto: dormindo até o meio-dia.'
    ]); }
});

// =====================================================================
// HALLOWEEN x DIA DO SACI
// =====================================================================
const HAL = { fam: 'halloween', cd: [4, 6] };

H({ ...HAL, id: 'hol_saci_escola', min: 6, max: 12, p: 0.045, icon: '🎃', title: 'Halloween ou Dia do Saci?',
  text: '31 de outubro: a professora de inglês quer festa de Halloween e a de português quer Dia do Saci. A escola resolveu fazer as duas coisas. Qual vai ser a sua fantasia?',
  choices: [
    { t: () => `${B.g('Vampiro', 'Vampira')} com dentadura de plástico`, fx: () => { S('hap', 4);
      return 'Você passou o dia inteiro falando com sotaque de vampiro e babando por causa da dentadura. Assustador, à sua maneira.'; } },
    { t: 'Saci, de gorro vermelho', fx: () => { S('hap', 5);
      if (L(0.4)) { pop(3); return ok('Você foi de Saci, pulou num pé só o dia inteiro e ganhou o concurso de fantasias. A perna direita nunca mais foi a mesma.'); }
      return 'Você foi de Saci e pulou num pé só até cair no canteiro da escola. Pelo menos o gorro vermelho sobreviveu.'; } },
    { t: 'Cuca, direto do folclore', fx: () => { B.skill('atuacao', 2); S('hap', 4);
      return 'Você foi de Cuca e assustou o primeiro ano inteiro. Duas crianças ainda dormem de luz acesa por sua causa.'; } },
    { t: 'Pedir doces na vizinhança', fx: () => {
      if (L(0.5)) { S('hap', 5); S('hea', -1); return 'Você bateu de porta em porta gritando "gostosuras ou travessuras" e voltou com um saco cheio. Uma vizinha achou que era Cosme e Damião adiantado.'; }
      S('hap', 1); return 'Metade dos vizinhos não entendeu o "gostosuras ou travessuras". Uma senhora muito simpática te deu um chuchu.'; } }
  ]
});

H({ ...HAL, id: 'hol_halloween_festa', min: 16, max: 40, p: 0.035, icon: '🦇', title: 'Festa à fantasia',
  text: 'Um amigo vai dar uma festa de Halloween. O grupo já tem 300 mensagens discutindo se o certo seria "Dia do Saci". A festa vai acontecer de qualquer jeito.',
  choices: [
    { t: 'Maquiagem elaborada de três horas', fx: () => { B.money(-P(200));
      if (L(0.4)) { B.followers(B.rand(50, 800)); S('hap', 7); return ok('Sua maquiagem de zumbi ficou tão realista que um vizinho ofereceu carona até o hospital. Fantasia campeã da noite.'); }
      S('hap', 1); return `Você passou três horas se maquiando e, na festa, acharam que você estava fantasiad${o()} de "pessoa cansada".`; } },
    { t: 'Ir de Curupira, pela cultura nacional', fx: () => { B.stat('karma', 1); S('hap', 5);
      return 'Você foi de Curupira, com os pés virados pra trás (de papelão). Passou a noite explicando folclore brasileiro pra quem foi de bruxa importada.'; } },
    { t: 'Lençol com dois furos', fx: () => { S('hap', 3);
      return 'Fantasma de lençol: clássico, barato e anônimo. Você esbarrou em todas as paredes da casa, mas ninguém sabe quem foi.'; } },
    { t: 'Ficar em casa', fx: () => { S('hap', 1);
      return `Você ficou em casa vendo filme de terror sozinh${o()} e dormiu de luz acesa. A festa teria sido menos assustadora.`; } }
  ]
});

H({ ...HAL, id: 'hol_halloween_doces', min: 25, max: 90, p: 0.03, icon: '🍬',
  fx: () => { S('hap', 2); return B.pick([
    'As crianças da vizinhança bateram na sua porta pedindo "gostosuras ou travessuras". Você só tinha bala de gengibre e um sachê de ketchup. Elas escolheram travessura.',
    'Você comprou um saco de doces pras crianças do Halloween. Nenhuma criança apareceu. Você comeu tudo assistindo à novela.',
    'Os vizinhos decoraram a casa com aranhas gigantes e um esqueleto que dança. Você decorou com uma abóbora de plástico desbotada. Começou uma rivalidade.'
  ]); }
});

// =====================================================================
// BLACK FRIDAY (o popup "metade do dobro" está em raiz.js/young.js; aqui só a ressaca das compras)
// =====================================================================
const BF = { fam: 'blackfriday', cd: [3, 5] };

H({ ...BF, id: 'hol_bf_ressaca', min: 18, max: 85, p: 0.025, icon: '📦', cond: () => B.cash() >= P(200),
  fx: () => { B.money(-P(200)); return B.pick([
    'Você comprou um relógio na Black Friday. Chegou em março, quebrado e com a pulseira de outro modelo.',
    `Você ficou acordad${o()} até a meia-noite pra pegar a promoção relâmpago. O site caiu às 00h01 e voltou com o preço cheio. Você comprou mesmo assim.`,
    'Você comprou uma air fryer na Black Friday "pra dar de presente de Natal". Ficou pra você, claro.'
  ]); }
});

// =====================================================================
// ANIVERSÁRIO DO JOGADOR
// =====================================================================
const REDONDAS = [15, 18, 30, 40, 50, 60, 80, 100];
const NIVER = { fam: 'niver', cd: [3, 5], skip: REDONDAS }; // nas idades redondas quem aparece são as festas especiais

H({ ...NIVER, id: 'hol_niver_surpresa', min: 25, max: 75, p: 0.035, icon: '🎂', title: 'Aniversário suspeito',
  text: () => `É seu aniversário e ninguém te deu parabéns até agora. Nem a família, nem os amigos${B.temFirma() ? ', nem o grupo do trabalho' : ''}. Suspeito.`,
  choices: [
    { t: 'Fingir que não percebeu', fx: () => {
      if (L(0.7)) { S('hap', 10); bondAll(B.friends(), 3); return ok(`À noite, ao abrir a porta: "SURPRESA!". Amigos, família e um bolo de brigadeiro gigante. Você fez a melhor cara de ${B.g('surpreso', 'surpresa')} da sua vida (e nem precisou fingir).`); }
      S('hap', -2); return 'Era só esquecimento mesmo. No dia seguinte choveram desculpas e um bolo de padaria com a vela de número trocado.'; } },
    { t: () => `Ficar ${B.g('emburrado', 'emburrada')} e dormir cedo`, fx: () => { S('hap', -2);
      if (B.chance(0.5)) return 'A festa surpresa te esperou em vão no salão até as 23h. Quando você descobriu, já tinham comido o bolo inteiro.';
      return `Você dormiu às 21h, ofendid${o()}. Acordou com 40 mensagens de parabéns atrasadas e um áudio de desculpas de seis minutos ${B.npcs('tio').some(p => p.g === 'f') ? 'da sua tia' : 'do grupo da família, gravado em coro'}.`; } },
    { t: 'Investigar como detetive', fx: () => {
      if (L(0.6)) { S('hap', 6); return 'Você achou as bexigas escondidas no porta-malas do seu melhor amigo. Estragou a surpresa, mas pelo menos escolheu o sabor do bolo.'; }
      return 'Você investigou todo mundo e descobriu... nada. Era esquecimento mesmo. A investigação, pelo menos, foi divertida.'; } },
    { t: 'Organizar a própria festa', cond: () => tem(P(400)), fx: () => { B.money(-P(400)); S('hap', 7);
      return `${B.g('Cansado', 'Cansada')} de esperar, você mesm${o()} fez a festa: comprou bolo, chamou todo mundo e cobrou presença. Autossuficiência.`; } }
  ]
});

H({ ...NIVER, id: 'hol_niver_parabens', min: 3, max: 10, p: 0.04, icon: '🧁',
  fx: () => { S('hap', 3); const l = [
    'No parabéns, seu primo assoprou suas velinhas antes de você. Você chorou, ele chorou, o bolo sobreviveu.',
    'Na sua festinha, o "É pique, é pique!" foi tão animado que ' + (B.sys.home && B.sys.home.paisPredio && !B.sys.home.paisPredio(B.G) ? 'o vizinho do lado bateu no muro com a vassoura.' : 'o vizinho de baixo bateu no teto com a vassoura.'),
    'Sua festa de aniversário teve tema de dinossauro, bolo de dinossauro e um primo fantasiado de dinossauro que mordeu outro primo.'
  ];
  if (mae()) l.push('Você ganhou o primeiro pedaço do bolo e deu pra sua mãe. Ela guardou o guardanapo de lembrança.');
  return B.pick(l); }
});

H({ ...NIVER, id: 'hol_niver_dia', min: 12, max: 100, p: 0.03, icon: '🎈',
  fx: G => { const a = G.me.age; S('hap', 3); let l;
    if (a <= 17) {
      l = ['Seu aniversário: 63 parabéns nas redes, duas ligações e um cartão de papel da avó. Adivinha qual você guardou.'];
      if (B.inSchool()) l.push('No seu aniversário, a turma te jogou ovo e farinha na saída da escola. Você ficou com cheiro de bolo cru por dois dias.');
    } else if (a >= 65) {
      l = ['Você recebeu parabéns de todo mundo e respondeu cada mensagem com um áudio de quatro minutos. Ninguém ouviu até o fim, mas todo mundo curtiu.'];
      if (netos().length) l.push('No seu aniversário, os netos acenderam tantas velinhas que o detector de fumaça disparou. Você assoprou em três tentativas.');
    } else {
      l = ['O grupo da família mandou 37 áudios de parabéns. O mais longo tinha oito minutos e era ' + (B.age() < 70 ? 'o seu tio' : 'o seu sobrinho') + ' cantando.',
        'O primeiro a te dar parabéns este ano foi o banco, seguido pela operadora de celular e pela clínica odontológica. Família de verdade.'];
      if (B.hasJob()) l.push('Parabéns no trabalho: bolo de supermercado dividido com mais quatro aniversariantes do mês e um "parabéns pra você" cantado no ritmo de quem tem reunião às três.');
      if (!B.partner()) l.push(`No seu aniversário, a tia puxou o "com quem será que ${B.g('ele', 'ela')} vai casar?" na frente de todo mundo. Você sorriu por fora.`);
    }
    return B.pick(l); }
});

// aniversários redondos (game.js só registra uma linha aos 18, 30, 40, 60 e 100; aqui são as festas)
// família própria, fora do limite anual, e bloqueiam os aniversários genéricos no mesmo ano
const REDONDO = { fam: 'niver_redondo', cd: [1, 1], free: true, blk: 'niver' };
H({ ...REDONDO, id: 'hol_niver_15', min: 15, max: 15, once: true, p: 0.5, icon: '🎀',
  fx: () => { B.money(P(100)); S('hap', 3); const av = B.npcs('avo').find(p => p.g === 'f');
    return `Nos seus 15 anos, ${av ? `a avó ${B.first(av)}` : 'uma tia'} te deu uma nota dobrada em quatro e um conselho de 40 minutos sobre "aproveitar a juventude". Você guardou os dois.`; }
});

H({ ...REDONDO, id: 'hol_niver_18', min: 18, max: 18, once: true, p: 0.5, icon: '🥳', title: 'Dezoito anos!',
  text: 'Maior de idade! Como você vai comemorar a chegada oficial à vida adulta (e aos boletos)?',
  choices: [
    { t: 'Balada, entrando pela porta da frente', fx: () => { S('hap', 8);
      if (L(0.6)) return ok('Você mostrou o documento na entrada com um orgulho absurdo. O segurança nem olhou.');
      return `Você foi ${B.g('barrado', 'barrada')} na porta porque esqueceu o documento em casa. Comemorou os 18 numa lanchonete 24 horas. Também valeu.`; } },
    { t: 'Churrasco com a família e os amigos', fx: () => { bondAll(familia(), 4); S('hap', 6);
      return ok('Teve churrasco, bolo e um discurso emocionado do seu tio sobre "responsabilidade" enquanto ele derrubava a farofa.'); } },
    { t: 'Viagem com os amigos', cond: () => tem(P(1200)), fx: () => { B.money(-P(1200)); bondAll(B.friends(), 5); S('hap', 10);
      return ok('Você e os amigos alugaram uma casa na praia. Choveu três dias seguidos, e foi a melhor viagem da vida de vocês.'); } },
    { t: 'Abrir uma conta no banco', cond: () => !B.flag('tn_conta'), fx: () => { S('int', 1); S('hap', 2);
      return `Você abriu sua primeira conta e recebeu uma oferta de empréstimo no mesmo dia. Bem-vind${o()} à vida adulta.`; } }
  ]
});

H({ ...REDONDO, id: 'hol_niver_30', min: 30, max: 30, once: true, p: 0.5, icon: '🍻', title: 'Trintou!',
  text: 'Trinta anos! O grupo de amigos quer saber: vai ter festa ou você vai fingir que ainda tem 29?',
  choices: [
    { t: 'Festa "Trintou" com tema de boteco', cond: () => tem(P(800)), fx: () => { B.money(-P(800)); bondAll(B.friends(), 4); S('hap', 8);
      return ok('Bolo em formato de engradado e uma playlist só com músicas de quando você tinha 15. Você dançou a noite toda e sentiu a lombar no dia seguinte.'); } },
    { t: 'Jantar tranquilo e cama cedo', fx: () => { S('hap', 4); S('hea', 1);
      return 'Você comemorou com um jantar tranquilo e estava na cama às 22h30. Os 30 chegaram, e com eles o amor verdadeiro pelo travesseiro.'; } },
    { t: 'Assumir o "29 + 1" pra sempre', fx: () => { S('hap', 3);
      return 'A partir de hoje, você tem "29 + 1". Ano que vem, "29 + 2". A matemática é sua aliada.'; } }
  ]
});

H({ ...REDONDO, id: 'hol_niver_40', min: 40, max: 40, once: true, p: 0.5, icon: '🎉', title: 'Quarentou!',
  text: 'Quarenta anos! A família está organizando uma festa e quer saber o tema.',
  choices: [
    { t: 'Festa temática da sua adolescência', fx: () => { S('hap', 8);
      return ok('Todo mundo foi vestido como na sua adolescência e você percebeu que aquelas roupas voltaram à moda. Você está oficialmente "vintage".'); } },
    { t: () => `Viagem pra se reencontrar (${R$(P(5000))})`, cond: () => tem(P(5000)), fx: () => { B.money(-P(5000)); S('hap', 10);
      return `Você viajou sozinh${o()} pra "se encontrar". Encontrou uma praia linda, um peixe frito maravilhoso e uma dor nova no joelho.`; } },
    { t: 'Deixar fazerem uma festa surpresa', fx: () => { S('hap', 6); bondAll(familia(), 3);
      return 'Você descobriu a festa surpresa uma semana antes porque alguém confirmou presença no grupo errado. Fingiu surpresa com maestria.'; } }
  ]
});

H({ ...REDONDO, id: 'hol_niver_50', min: 50, max: 50, once: true, p: 0.5, icon: '🎂', title: 'Meio século',
  text: 'Cinquenta anos! Meio século de vida, e o médico já te deu de presente um pedido de exames.',
  choices: [
    { t: 'Festa com banda de flashback', cond: () => tem(P(4000)), fx: () => { B.money(-P(4000)); S('hap', 10);
      return ok(`A banda tocou todas as músicas da sua juventude. Você pegou o microfone, cantou ${B.g('desafinado', 'desafinada')} e foi ${B.g('aplaudido', 'aplaudida')} de pé (por educação, mas foi).`); } },
    { t: 'Ganhar um vídeo com fotos antigas', fx: () => { bondAll(familia().concat(B.kids()), 3); S('hap', 6);
      return 'A família fez um vídeo de homenagem com fotos suas desde bebê: corte de cabelo duvidoso, aparelho nos dentes e muita emoção. Você riu e chorou ao mesmo tempo.'; } },
    { t: () => `Dar um check-up de presente pra si mesm${o()}`, fx: () => { S('hea', 4);
      return 'Você saiu do laboratório com fome, com o braço roxo e com o colesterol "no limite". Parabéns pra você.'; } }
  ]
});

H({ ...REDONDO, id: 'hol_niver_60', min: 60, max: 60, once: true, p: 0.5, icon: '🎂', title: 'Sessentou',
  text: 'Sessenta anos! Agora você tem fila preferencial, desconto no cinema e autoridade moral pra dar conselho sem ninguém pedir.',
  choices: [
    { t: 'Festão com a família inteira', fx: () => { bondAll(familia().concat(B.kids()), 4); S('hap', 9);
      return ok('Vieram parentes que você nem sabia que existiam. Teve bolo de três andares, discurso emocionado e um primo de segundo grau dormindo no sofá.'); } },
    { t: 'Estrear a fila preferencial com orgulho', fx: () => { S('hap', 5);
      return 'Você estreou a fila preferencial do banco com a dignidade de quem esperou 60 anos por isso. Passou na frente de 30 pessoas e não pediu desculpas.'; } },
    { t: () => `Viagem dos sonhos (${R$(P(9000))})`, cond: () => tem(P(9000)), fx: () => { B.money(-P(9000)); S('hap', 12);
      return ok('Você comemorou os 60 viajando pra onde sempre quis. Andou mais que os jovens da excursão e voltou com 900 fotos.'); } }
  ]
});

H({ ...REDONDO, id: 'hol_niver_80', min: 80, max: 80, once: true, p: 0.5, icon: '🎂', title: 'Oitenta anos!',
  text: () => `Oitenta anos! ${B.kids().length || netos().length ? 'A família quer' : 'Os amigos querem'} fazer uma festa e já ${B.kids().length || netos().length ? 'perguntou' : 'perguntaram'} três vezes se você está "se sentindo bem pra isso".`,
  choices: [
    { t: () => B.kids().length || netos().length ? 'Festa com a família toda' : 'Festa com a turma toda', fx: () => { bondAll(B.kids().concat(netos()), 5); S('hap', 10);
      return ok(`A casa lotou de ${B.kids().length ? (netos().length ? 'filhos, netos' : 'filhos, sobrinhos') : 'sobrinhos, amigos'}, vizinhos e gente que você não reconheceu, mas cumprimentou mesmo assim. Você assoprou as velinhas de primeira e foi ${B.g('aplaudido', 'aplaudida')} como se tivesse feito um gol.`); } },
    { t: 'Dizer "umas palavrinhas" no microfone', fx: () => { S('hap', 6);
      return 'Você pegou o microfone pra "dizer umas palavrinhas" e falou por 45 minutos. Ninguém teve coragem de interromper, e no fim todo mundo estava emocionado.'; } },
    { t: 'Dançar até cansar os jovens', fx: () => { S('hap', 8); S('hea', -1);
      return ok(`Você dançou forró, samba e até aquela música nova ${netos().length ? 'dos netos' : 'da garotada'}. Os jovens foram dormir antes de você.`); } }
  ]
});

H({ ...REDONDO, id: 'hol_niver_100', min: 100, max: 100, once: true, p: 0.7, icon: '💯', title: 'Cem anos!',
  text: 'Cem anos! A TV local veio te entrevistar e o repórter quer saber o segredo da longevidade.',
  choices: [
    { t: '"Café todo dia e nenhuma preocupação com o que os outros pensam"', fx: () => { B.fame(3); B.followers(B.rand(1000, 20000)); S('hap', 8);
      return ok(`A entrevista passou no jornal da noite. Você virou meme e ganhou o apelido de "${B.g('influenciador', 'influenciadora')} centenári${o()}".`); } },
    { t: '"Feijão todo dia e cochilo depois do almoço"', fx: () => { S('hap', 6);
      return 'O repórter anotou tudo. A venda do bairro ficou sem feijão na semana seguinte.'; } },
    { t: '"Não sei, só fui ficando"', fx: () => { B.fame(2); S('hap', 7);
      return ok(`Sua resposta virou manchete: "Centenári${o()} revela: só foi ficando". O Brasil inteiro se identificou.`); } },
    { t: '"Fofoca. Muita fofoca."', fx: () => { S('hap', 7);
      return 'A resposta virou bordão. As vizinhas confirmaram ao vivo que você sabe da vida de todo mundo há 80 anos.'; } }
  ]
});

H({ ...NIVER, id: 'hol_niver_prisao', min: 12, max: 120, p: 0.1, prison: true, cd: [2, 4], icon: '🎂',
  cond: G => !!G.prison,
  fx: () => { S('hap', 3); return B.pick(juv() ? [
    'Seu aniversário na unidade: a cozinha mandou um bolo de chocolate pequeno, os colegas de alojamento cantaram parabéns e o monitor deixou você escolher o filme da noite.',
    'Aniversário na unidade socioeducativa: a técnica trouxe um cartão assinado pela ala inteira e um brigadeiro escondido no bolso do jaleco. Você guardou o cartão.'
  ] : [
    'Seu aniversário atrás das grades: os colegas de cela fizeram um bolo de pão de forma com recheio de bolacha e cantaram parabéns baixinho pra não chamar o guarda. Foi emocionante.',
    'Aniversário cumprindo pena: você ganhou um sabonete novo e o direito de escolher o canal da TV do pátio por uma noite. Luxo.'
  ]); }
});

// =====================================================================
// DIA DO TRABALHO, FINADOS, SETE DE SETEMBRO, FERIADÃO
// =====================================================================
H({ fam: 'trabalho', id: 'hol_trabalho', min: 18, max: 70, p: 0.03, icon: '🛠️', title: 'Primeiro de Maio',
  cond: G => B.hasJob() && !['US', 'CA', 'JP', 'AU', 'GB'].includes(G.country),
  text: 'Dia do Trabalho! Um feriado nacional em homenagem a quem trabalha, ou seja, o único dia em que você não trabalha.',
  choices: [
    { t: 'Dormir até o meio-dia', fx: () => { S('hap', 5); S('hea', 2);
      return 'Você dormiu até o meio-dia, almoçou de pijama e tirou um cochilo depois. Celebrou o trabalho do jeito certo: descansando.'; } },
    { t: 'Ir ao show gratuito com sorteio de carro', fx: G => { S('hap', 5);
      if (B.chance(sorte(0.01))) { const v = P(70000); B.addItem({ kind: 'carro', name: 'Carro do sorteio do 1º de Maio', icon: '🚗', value: v, price: v, cond: 100 }); B.memory('Ganhou um carro no sorteio do Primeiro de Maio', '🚗'); return ok('VOCÊ GANHOU O CARRO DO SORTEIO DO PRIMEIRO DE MAIO! Subiu no palco tremendo e chorou ao vivo.'); }
      return 'Você foi ao show gratuito, pegou um sol de rachar, perdeu o sorteio do carro por 37 números e voltou cantando.'; } },
    { t: () => `Adiantar serviço "pra ficar tranquil${o()}"`, fx: () => { perf(5); S('hap', -3);
      const ch = B.npcs('chefe').find(p => p.alive); return `Você trabalhou no Dia do Trabalho. ${ch ? `${B.first(ch)}, ${B.gp(ch, 'seu chefe, ficou orgulhoso', 'sua chefe, ficou orgulhosa')}.` : 'O serviço agradeceu do jeito dele, com mais serviço.'} Seus amigos ficaram preocupados.`; } }
  ]
});

H({ fam: 'finados', cd: [5, 7], id: 'hol_finados', min: 10, max: 105, p: 0.03, icon: '🕯️', cond: G => BR(G) || ['PT', 'AO'].includes(G.country),
  setup: () => { const ps = B.G.npcs.filter(p => !p.alive && ['mae', 'pai', 'avo', 'tio', 'irmao', 'conjuge', 'melhoramigo'].includes(p.rel)); return ps.length ? { p: B.pick(ps) } : null; },
  fx: (G, c) => { S('hap', 1); const p = c.p; return B.pick([
    `No Dia de Finados, você levou flores ${pra(p)} e contou pra ${ele(p)} as novidades da família. Teve a impressão de ouvir uma risada na parte do primo.`,
    `Finados: a família foi visitar ${quem(p)}. Alguém levou garrafa térmica de café e a visita terminou com todo mundo contando histórias engraçadas sobre ${ele(p)}.`,
    `Você acendeu uma vela ${pra(p)} e lembrou da mania de ${B.pick(['cantar desafinado no chuveiro', 'guardar sacola de mercado dentro de sacola de mercado', 'contar a mesma piada em todo almoço', 'chamar todo mundo de "meu filho"'])}. Saudade com sorriso.`
  ]); }
});

H({ fam: 'setembro', id: 'hol_setembro_desfile', min: 7, max: 15, p: 0.04, icon: '🇧🇷', title: 'Desfile de 7 de Setembro',
  cond: G => BR(G) && B.inSchool(),
  text: 'A escola vai desfilar no 7 de Setembro e o professor de educação física está ensaiando a turma desde agosto, debaixo do sol do meio-dia.',
  choices: [
    { t: 'Tocar na fanfarra', fx: () => { B.skill('bateria', 3);
      if (L(0.5 + B.skill('bateria') / 150)) { S('hap', 6); return ok('Você tocou caixa na fanfarra sem perder o ritmo e sua família gritou seu nome da calçada. Orgulho cívico máximo.'); }
      S('hap', 2); return 'Você deixou a baqueta cair no meio da avenida e foi buscar rolando entre os pés da banda. Desfile memorável.'; } },
    { t: 'Carregar a bandeira da escola', fx: () => { pop(3); S('hap', 5);
      return ok(`Você foi ${B.g('escolhido', 'escolhida')} pra carregar a bandeira da escola. Marchou com tanta seriedade que ${B.vovo()} achou que você ia entrar pro Exército.`); } },
    { t: 'Marchar no pelotão', fx: () => { S('hap', 2);
      if (L(0.5)) return 'Você marchou certinho, braço e perna no compasso. O professor fez sinal de positivo.';
      return 'Você marchou com o pé trocado o desfile inteiro e arrastou o pelotão junto. A turma toda errou, mas sincronizada.'; } },
    { t: 'Fingir que está doente', fx: () => {
      if (L(0.4)) { S('hap', 3); return `Colou! Você viu o desfile pela TV, ${B.g('deitado', 'deitada')} no sofá. Ninguém sentiu sua falta.`; }
      S('hap', -3); return ruim('A diretora ligou pra sua casa e você foi levad' + o() + ' de pijama até a concentração do desfile.'); } }
  ]
});

H({ fam: 'setembro', id: 'hol_setembro_feriado', min: 20, max: 95, p: 0.02, icon: '🎺',
  cond: BR,
  fx: () => { S('hap', 2); const l = [
    'Feriado de 7 de Setembro: você emendou, viajou e passou boa parte do feriado no engarrafamento. Independência ou engarrafamento? Engarrafamento.',
    'Você passou o 7 de Setembro descobrindo que não lembra a letra do Hino da Independência depois da primeira estrofe. Ninguém lembra.'
  ];
  const k = filhoEntre(5, 14); if (k) l.push(`No 7 de Setembro, você foi ver ${B.first(k)} desfilar com a escola e se emocionou com a fanfarra do bairro. Disfarçou dizendo que era o sol.`);
  return B.pick(l); }
});

H({ fam: 'feriadao', cd: [3, 5], id: 'hol_feriadao_ponte', min: 20, max: 65, p: 0.03, icon: '🌉', title: 'Ponte de feriado',
  cond: G => BR(G) && B.temFirma(G) && B.mesa(G),
  text: 'O feriado caiu numa quinta-feira. A sexta está ali, sozinha, implorando pra ser "enforcada".',
  choices: [
    { t: 'Enforcar a sexta e pegar a estrada', fx: () => { perf(-2); S('hap', 7);
      if (L(0.5)) return 'Cinco horas de engarrafamento na ida, sete na volta e um dia e meio de praia. Valeu? Pergunte de novo depois do engarrafamento.';
      return 'Você enforcou a sexta, mas choveu o feriado inteiro. Ficou na pousada jogando dominó com um casal de aposentados. Foi ótimo, na verdade.'; } },
    { t: 'Trabalhar com o escritório vazio', fx: () => { perf(4); S('hap', 2);
      return 'Escritório vazio, ar-condicionado só seu e silêncio absoluto. Foi o dia mais produtivo do ano.'; } },
    { t: 'Fazer home office de chinelo, na rede', fx: () => {
      if (L(0.6)) { S('hap', 5); return 'Você trabalhou da rede, com o notebook no colo e o status "disponível". Ninguém percebeu nada.'; }
      perf(-4); S('hap', -2); return ruim('O chefe puxou uma videochamada surpresa e viu o mar atrás de você. Você jurou que era papel de parede. Ele não acreditou.'); } }
  ]
});

H({ fam: 'feriadao', cd: [3, 5], id: 'hol_feriadao_praia', min: 16, max: 85, p: 0.025, icon: '⛱️',
  cond: BR,
  fx: () => { S('hap', 3); return B.pick([
    'Feriadão na praia: seu guarda-sol ficou colado no da família vizinha, duas caixas de som disputaram o mesmo espaço sonoro e o milho cozido custava o preço de um almoço.',
    'No feriadão, você levou quatro horas pra descer a serra e dez minutos pra se arrepender. Aí veio a primeira onda e passou.',
    'No feriadão, você foi pro sítio de um amigo: 22 pessoas, um banheiro e uma piscina de plástico. Inesquecível pelos motivos certos e pelos errados.'
  ]); }
});

// =====================================================================
// COPA DO MUNDO (world.js já anuncia o resultado; aqui é a vida em volta dela)
// =====================================================================
const COPA = { fam: 'copa', cd: [2, 3] };
const campeao = G => G.flags.w_copa === G.year;

H({ ...COPA, id: 'hol_copa_bolao', min: 18, max: 85, p: 0.1, icon: '⚽', title: 'Bolão da Copa',
  cond: copa,
  text: () => `Bolão da Copa na ${B.officeJob() ? 'firma' : 'família'}! A cota é ${R$(P(50))}. Quem acertar o campeão e o placar da final leva tudo.`,
  choices: [
    { t: 'Palpite com o coração: Brasil campeão', fx: G => { B.money(-P(50));
      if (campeao(G)) {
        if (L(0.4)) { const v = P(B.rand(800, 3000)); B.money(v); S('hap', 6); return ok(`O Brasil foi campeão e você acertou até o placar da final! Levou ${R$(v)} do bolão. O coração sabia.`); }
        S('hap', 4); return 'O Brasil foi campeão! Você errou o placar e não levou o bolão, mas quem se importa? É CAMPEÃO!';
      }
      S('hap', -1); return 'O coração errou de novo e você perdeu a cota. Daqui a quatro anos tem mais, e o coração vai palpitar a mesma coisa.'; } },
    { t: 'Palpite com estatística', fx: () => { B.money(-P(50));
      if (L(0.12 + B.me().int / 400)) { const v = P(B.rand(800, 3000)); B.money(v); return ok(`Você cruzou ranking, histórico e clima... e acertou! Levou ${R$(v)} e a fama de "vidente do futebol".`); }
      return 'Sua planilha previu uma final que nunca aconteceu. Estatística é ciência; futebol não.'; } },
    { t: 'Copiar o palpite da tia que nunca viu futebol', fx: () => { B.money(-P(50));
      if (L(0.25)) { const v = P(B.rand(500, 1500)); B.money(v); return ok(`A tia escolheu pelo uniforme mais bonito e acertou o campeão. Vocês dividiram o prêmio: ${R$(v)} pra você. Futebol é isso.`); }
      return 'A tia escolheu o país "que tem a bandeira mais bonita". Não deu certo, mas a bandeira era bonita mesmo.'; } },
    { t: 'Não entrar', fx: () => 'Você ficou fora do bolão e passou a Copa como o único ser humano calmo da roda.' }
  ]
});

H({ ...COPA, id: 'hol_copa_rua', min: 14, max: 75, p: 0.08, icon: '🎨', title: 'Mutirão da rua',
  cond: G => copa(G) && BR(G),
  text: 'A vizinhança fez um mutirão pra enfeitar a rua pra Copa: asfalto verde e amarelo, bandeirinhas e um desenho gigante do craque da Seleção. E escalaram você pra desenhar o rosto dele.',
  choices: [
    { t: 'Caprichar no desenho', fx: () => { B.skill('desenho', 3);
      if (L(0.3 + B.skill('desenho') / 120)) { S('hap', 7); B.followers(B.rand(50, 500)); return ok('O desenho do craque ficou tão bom que saiu no jornal local. A rua virou ponto turístico durante a Copa.'); }
      S('hap', 4); return 'O craque ficou a cara do Seu Joaquim da padaria. A rua inteira passou a chamar o desenho de "Seu Joaquim". Ele adorou.'; } },
    { t: 'Pintar só a bandeira e pendurar bandeirinhas', fx: () => { S('hap', 4);
      return 'Você pintou a bandeira no asfalto e pendurou 400 bandeirinhas. Na primeira chuva, metade caiu. Na segunda, a outra metade.'; } },
    { t: () => `Bancar a tinta do mutirão (${R$(P(400))})`, cond: () => B.age() < 18 || B.cash() >= P(400), fx: () => { B.money(-P(400)); B.stat('karma', 3); S('hap', 3);
      return ok('Você pagou a tinta. Seu nome foi pintado num cantinho do asfalto com a palavra "PATROCÍNIO". Imortalidade de bairro.'); } }
  ]
});

H({ ...COPA, id: 'hol_copa_expediente', min: 18, max: 65, p: 0.06, icon: '📺',
  cond: G => copa(G) && B.temFirma(G),
  fx: G => { S('hap', 3);
    if (campeao(G)) return ok(`No dia da final, a firma liberou geral. Você viu o título no bar da esquina, ${B.g('abraçado', 'abraçada')} ao chefe, os dois chorando. Nunca mais tocaram no assunto.`);
    return B.pick([
      'Jogo do Brasil às onze da manhã de uma terça: a empresa liberou e foi todo mundo pro bar da esquina. Produtividade nacional: zero.',
      `O chefe não liberou pro jogo do Brasil e você assistiu ${B.g('escondido', 'escondida')} no celular, no banheiro. Gritou "GOL!" e assustou o diretor na cabine ao lado.`,
      'A firma colocou um telão no refeitório pro jogo do Brasil e você descobriu que o estagiário sabe a escalação de todas as seleções de cor.'
    ]); }
});

H({ ...COPA, id: 'hol_copa_longe', min: 16, max: 85, p: 0.12, icon: '🇧🇷', title: 'Jogo do Brasil lá fora',
  cond: G => copa(G) && longe(G),
  text: G => `Jogo do Brasil na Copa e você está ${B.emCid(G.city)}. O único bar que vai passar o jogo está cheio de torcedores do outro time.`,
  choices: [
    { t: 'Ir de camisa amarela e encarar', fx: G => { S('hap', 6);
      if (campeao(G)) return ok('Você era a única camisa amarela do bar. Quando o Brasil ganhou, até os rivais pagaram uma rodada' + (B.age() < 18 ? ' de refrigerante' : '') + ' pra você. Futebol une.');
      if (L(0.5)) return ok(`O Brasil ganhou e você comemorou ${B.g('sozinho', 'sozinha')} no meio de 80 pessoas em silêncio. Ninguém te tira esse momento.`);
      return 'O Brasil perdeu e 80 pessoas olharam pra você ao mesmo tempo. Você saiu de fininho, de camisa amarela.'; } },
    { t: 'Juntar os brasileiros num apartamento', fx: () => { const a = novoAmigo('BR'); S('hap', 7);
      return ok(`Dezoito brasileiros num apartamento de 30 metros quadrados, com feijoada, corneta e vizinho reclamando. Pareceu o Brasil. De quebra, você virou amig${o()} de ${B.first(a)}.`); } },
    { t: 'Ver no telão do consulado', fx: () => { S('hap', 5);
      return 'O consulado montou um telão com pipoca e bandeirinha de papel. Você cantou o hino com 200 desconhecidos e saiu de lá com três convites pra churrasco.'; } }
  ]
});

H({ ...COPA, id: 'hol_copa_prisao', min: 14, max: 120, p: 0.3, prison: true, icon: '⚽',
  cond: G => copa(G) && !!G.prison,
  fx: G => { S('hap', 4);
    if (juv()) return campeao(G) ? ok('Copa do Mundo na unidade: quando o Brasil foi campeão, a ala inteira pulou abraçada no refeitório, e até o monitor mais sério gritou "é campeão!".')
      : 'Copa do Mundo na unidade: a ala inteira em volta da TV do refeitório, cada um com uma escalação diferente. No gol, até o monitor pulou.';
    if (campeao(G)) return ok('Copa do Mundo atrás das grades: quando o Brasil foi campeão, o pavilhão inteiro pulou abraçado, e até o carcereiro deu um gritinho.');
    return 'Copa do Mundo atrás das grades: 200 pessoas em volta de uma TV sem som no pátio, todas técnicas e todas certas. No gol, até o carcereiro pulou.'; }
});

H({ ...COPA, id: 'hol_copa_idoso', min: 65, max: 115, p: 0.12, icon: '📻',
  cond: copa,
  fx: () => { S('hap', 3); return B.pick([
    `Na Copa, você contou ${netos().length ? 'pros netos' : 'pros vizinhos mais novos'} como era ouvir os jogos no rádio de pilha, "sem replay e sem VAR, com emoção de verdade". Eles fingiram interesse. Você percebeu e contou de novo.`,
    'Você assistiu a todos os jogos da Copa com uma camisa da Seleção de 30 anos atrás. Está apertada, mas dá sorte.'
  ]); }
});

// =====================================================================
// OLIMPÍADAS
// =====================================================================
const OLI = { fam: 'olimp', cd: [2, 3] };
const ESPORTES = [['skate', null], ['ginástica artística', null], ['vôlei de praia', null], ['judô', 'luta'], ['surfe', null], ['natação', 'natacao'], ['tiro com arco', null], ['canoagem', null], ['boxe', 'luta'], ['futebol', 'futebol']];

H({ ...OLI, id: 'hol_olimp', min: 12, max: 85, p: 0.07, icon: '🏅', title: 'Olimpíadas',
  cond: olimp,
  setup: G => { const e = B.pick(ESPORTES.filter(x => !(x[1] && B.skill(x[1]) >= 15) && !(x[1] === 'futebol' && (G.career.fb || (G.tc && G.tc.t))))); return { e: e[0], sk: e[1] }; }, // só esporte que a pessoa não conhece
  text: (G, c) => `Olimpíadas! De repente, você virou especialista em ${c.e}. Uma semana atrás, você não sabia nem as regras.`,
  choices: [
    { t: 'Acordar às 4h pra ver a final', fx: () => { S('hea', -2);
      if (L(0.4)) { S('hap', 10); return ok('O Brasil ganhou ouro! Você gritou tanto às quatro da manhã que o vizinho acordou e gritou junto, sem saber por quê.'); }
      S('hap', 3); return `O Brasil ficou com a prata por um centésimo. Você ficou ${B.g('indignado', 'indignada')} com a arbitragem de um esporte que conheceu ontem.`; } },
    { t: (G, c) => `Começar a praticar ${c.e}`, fx: (G, c) => { if (c.sk) B.skill(c.sk, 4); S('hea', 3);
      if (L(B.trait('atleta') ? 0.6 : 0.3)) { S('hap', 5); return ok(`Você se matriculou numa escolinha de ${c.e}. Descobriu que é bem mais difícil do que parece na TV, mas continuou firme.`); }
      return `Você praticou ${c.e} por uma semana e descobriu músculos que nem sabia que tinha. Todos doendo.`; } },
    { t: 'Comentar tudo nas redes como especialista', fx: () => { B.followers(B.rand(10, 300)); S('hap', 3);
      return 'Você comentou cada prova com termos técnicos aprendidos cinco minutos antes. Ganhou seguidores e uma discussão com um juiz de verdade.'; } }
  ]
});

H({ ...OLI, id: 'hol_olimp_kid', min: 6, max: 12, p: 0.06, icon: '🤸',
  cond: olimp,
  fx: () => { S('hap', 3); return B.pick([
    `${B.g('Inspirado', 'Inspirada')} pelas Olimpíadas, você treinou ginástica artística no sofá e quebrou o abajur da sala. Nota 10 na execução, zero na aterrissagem.`,
    'Depois das Olimpíadas, você e os amigos fizeram uma "olimpíada da rua", com salto em distância no meio-fio e arremesso de chinelo. Você levou ouro no chinelo.',
    'Você viu a final do skate e passou o mês tentando dar um "flip" ' + (B.emPredio() ? 'no corredor do prédio. O síndico não gostou.' : 'na calçada. A calçada não gostou.')
  ]); }
});

// =====================================================================
// ELEIÇÕES (world.js e adults.js cobrem grupo da família, debate, adesivo e carro de som)
// =====================================================================
const ELE = { fam: 'eleicao', cd: [2, 2] };

H({ ...ELE, id: 'hol_elei_mesario', min: 18, max: 69, p: 0.05, icon: '🗳️', title: 'Convocação do TRE',
  cond: G => BR(G) && eleicao(G),
  text: () => `Chegou uma carta do Tribunal Regional Bobeleitoral: você foi ${B.g('convocado', 'convocada')} pra ser ${B.g('mesário', 'mesária')} nas eleições. "O não comparecimento é crime", diz a carta, em negrito.`,
  choices: [
    { t: 'Aceitar e garantir a folga em dobro', fx: () => { S('int', 1); S('hap', 1); B.stat('karma', 2);
      return ok(`Você passou o dia na seção eleitoral. Atendeu um senhor que quis votar "no de sempre", uma senhora que trouxe bolo pros mesários e um rapaz que tentou tirar selfie com a urna. Ganhou dois dias de folga.`); } },
    { t: 'Pedir dispensa com uma justificativa criativa', fx: () => {
      if (L(0.35)) { S('hap', 3); return 'O juiz eleitoral aceitou sua justificativa de "compromisso inadiável". Era um churrasco, mas ninguém precisa saber.'; }
      S('hap', -2); return ruim(`Justificativa negada. Você foi ${B.g('mesário', 'mesária')} do mesmo jeito, agora sem moral nenhuma com o presidente da seção.`); } },
    { t: 'Levar marmita, livro e paciência', fx: () => { S('hap', 3); S('int', 2);
      return ok(`Você chegou ${B.g('preparado', 'preparada')}: marmita, livro e garrafa de café. Leu metade do livro entre um eleitor e outro e virou ${B.g('o mesário favorito', 'a mesária favorita')} da escola.`); } }
  ]
});

H({ ...ELE, id: 'hol_elei_horario', min: 16, max: 110, p: 0.04, icon: '📺',
  cond: G => BR(G) && eleicao(G),
  fx: () => { S('hap', 1); return B.pick([
    'No horário eleitoral, um candidato a deputado apareceu vestido de super-herói prometendo "acabar com a vilania". Você viu três vezes pra ter certeza.',
    'O horário eleitoral interrompeu a novela bem na hora da grande revelação. A revolta foi maior que qualquer debate político.',
    'Um candidato da sua cidade usou como jingle uma música de sofrência com a letra trocada. Você passou a eleição inteira cantando sem querer.',
    'Seu vizinho se candidatou a vereador e passou a te dar "bom dia" todo dia. A eleição acabou, e o "bom dia" também.'
  ]); }
});

H({ ...ELE, id: 'hol_elei_santinho', min: 7, max: 115, p: 0.035, icon: '🧹',
  cond: G => BR(G) && eleicao(G),
  fx: G => { const a = G.me.age; S('hap', 1);
    if (a <= 13) return 'No dia seguinte à eleição, a rua da escola amanheceu coberta de santinhos. Você juntou 300 e trocou com os colegas como figurinha. O candidato de bigode era o mais raro.';
    if (a >= 70) return `Depois dos 70 o voto é facultativo, mas você foi votar mesmo assim, de roupa de domingo e perfume, e ainda corrigiu o mesário que errou seu nome.`;
    return 'Depois da eleição, você varreu três sacos de santinhos da calçada. Agora conhece o rosto de 140 candidatos melhor que o dos seus primos.'; }
});

// =====================================================================
// DIA DO PROFESSOR, DIA DO AMIGO, DIA DOS AVÓS, DIA DA MENTIRA
// =====================================================================
const PROFS = [{ n: 'a professora Cida, de Português', g: 'f' }, { n: 'o professor Valdemar, de Matemática', g: 'm' }, { n: 'a professora Rosângela, de Ciências', g: 'f' }, { n: 'o professor Juca, de Educação Física', g: 'm' }];

H({ fam: 'professor', id: 'hol_prof_aluno', min: 6, max: 17, p: 0.035, icon: '🍎', title: 'Dia do Professor',
  cond: () => B.inSchool(),
  setup: G => {
    if (BR(G)) return { pr: B.pick(PROFS) };
    const gn = B.chance(0.5) ? 'f' : 'm', nm = B.firstName(gn, G.country === 'BO' ? 'BR' : G.country);
    return { pr: { n: `${gn === 'f' ? 'a professora' : 'o professor'} ${nm}, de ${B.pick(['Matemática', 'Ciências', 'História', 'Artes'])}`, g: gn } };
  },
  text: (G, c) => `${BR(G) ? '15 de outubro, Dia do Professor!' : 'Dia do Professor na escola!'} A turma quer homenagear ${c.pr.n}.`,
  choices: [
    { t: 'Levar uma maçã (clássico)', fx: () => { S('hap', 2);
      return 'Você levou uma maçã polida na camiseta. Ganhou um sorriso e a sensação de estar num filme americano.'; } },
    { t: 'Organizar uma vaquinha pra um presente', fx: (G, c) => { B.stat('karma', 2); pop(3);
      if (L(0.6)) { S('hap', 4); return ok(`A turma comprou flores e um bolo. ${B.cap(c.pr.n.split(',')[0])} se emocionou e adiou a prova em uma semana.`); }
      return `A vaquinha arrecadou ${R$(P(12))} e uma bala. Vocês compraram um cartão e a turma toda assinou. Valeu a intenção.`; } },
    { t: 'Fazer um cartaz gigante', fx: (G, c) => { B.skill('desenho', 2); S('hap', 3);
      return `Você desenhou um cartaz enorme com o rosto d${c.pr.g === 'f' ? 'a professora' : 'o professor'}. Ficou parecendo personagem de desenho animado, mas foi pendurado na sala mesmo assim.`; } },
    { t: 'Aproveitar a aula vaga', fx: () => { S('hap', 3);
      return 'Teve palestra no auditório e você dormiu na última fileira. Feliz Dia do Professor (de longe).'; } }
  ]
});

H({ fam: 'professor', id: 'hol_prof_professor', min: 22, max: 75, p: 0.06, icon: '🧑‍🏫',
  cond: G => !!(G.job && /professor/.test(G.job.id || '')),
  fx: () => { S('hap', 4); return ok(B.pick([
    'Dia do Professor: você ganhou 14 canecas, 6 chocolates e um desenho seu com um nariz gigante. Guardou tudo, até o nariz.',
    'No Dia do Professor, um ex-aluno mandou mensagem dizendo que escolheu a profissão por sua causa. Você leu três vezes e culpou a rinite.',
    'A turma cantou parabéns pelo Dia do Professor e, logo em seguida, perguntou se a prova estava cancelada. Não estava.'
  ])); }
});

H({ fam: 'amigo', id: 'hol_amigo', min: 14, max: 85, p: 0.035, cond: G => ['BR', 'AR'].includes(G.country), icon: '🤝', title: 'Dia do Amigo',
  setup: () => { const fs = B.friends(); return fs.length ? { f: B.pick(fs) } : null; },
  text: (G, c) => `20 de julho, Dia do Amigo. No grupo antigo, ${B.first(c.f)} mandou: "gente, a gente PRECISA marcar alguma coisa".`,
  choices: [
    { t: 'Marcar de verdade', fx: () => { bondAll(B.friends(), 5); S('hap', 6);
      if (L(0.5)) return ok('Contra todas as probabilidades, o encontro aconteceu! Pizza, histórias antigas e risada até a barriga doer. Ficou combinado: "todo mês". (Não vai acontecer.)');
      return 'Vocês marcaram três vezes e desmarcaram três vezes. No fim, fizeram uma videochamada de doze minutos. Vale como encontro.'; } },
    { t: 'Mandar uma figurinha de abraço', fx: (G, c) => { B.bond(c.f, 1);
      return 'Você mandou uma figurinha de dois ursinhos abraçados. É o máximo de afeto que o grupo aguenta.'; } },
    { t: 'Mandar um áudio emocionado de cinco minutos', fx: (G, c) => { B.bond(c.f, 5);
      if (L(0.6)) { S('hap', 3); return ok(`Você disse o quanto ama seus amigos. Todo mundo respondeu "chorei" e ${B.first(c.f)} te ligou na hora.`); }
      return 'Ouviram seu áudio emocionado em velocidade 2x e responderam com "kkkkk". Amizade é isso.'; } }
  ]
});

H({ fam: 'avos', id: 'hol_avos_neto', min: 4, max: 14, p: 0.035, icon: '👵', title: 'Dia dos Avós',
  setup: () => { const as = B.npcs('avo'); return as.length ? { a: B.pick(as) } : null; },
  text: (G, c) => `26 de julho, Dia dos Avós! Você passou a tarde na casa d${B.gp(c.a, 'o', 'a')} ${B.relName(c.a).toLowerCase()} ${B.first(c.a)}.`,
  choices: [
    { t: 'Ouvir as histórias de antigamente', fx: (G, c) => { B.bond(c.a, 6); S('int', 1);
      return `Você ouviu a história de como ${ele(c.a)} atravessou um rio a nado pra chegar a um baile. A história muda um pouco todo ano, mas fica cada vez melhor.`; } },
    { t: 'Ensinar a mandar figurinha', fx: (G, c) => { B.bond(c.a, 4);
      return `Você ensinou a mandar figurinha. Agora ${ele(c.a)} manda 40 figurinhas de "bom dia" pra família inteira, todo santo dia, às cinco da manhã.`; } },
    { t: 'Comer tudo o que oferecer', fx: (G, c) => { B.bond(c.a, 5); S('hap', 5); S('hea', -1);
      return `"Come mais um pouquinho." Você comeu três pratos, dois pedaços de bolo e ainda levou marmita. Na casa d${B.gp(c.a, 'o vô', 'a vó')}, ninguém passa fome. Passa mal, às vezes.`; } }
  ]
});

H({ fam: 'avos', id: 'hol_avos_voce', min: 55, max: 115, p: 0.04, icon: '🖍️',
  setup: () => { const ns = netos(); return ns.length ? { n: B.pick(ns) } : null; },
  fx: (G, c) => { B.bond(c.n, 5); S('hap', 5);
    if (c.n.age < 5) return ok(`No Dia dos Avós, ${B.first(c.n)} dormiu no seu colo a tarde inteira, babando na sua camisa. Melhor presente não há.`);
    if (c.n.age <= 12) return ok(`No Dia dos Avós, ${B.first(c.n)} te deu um desenho em que você usa capa de super-herói, com a legenda "${B.g('Super Vovô', 'Super Vovó')}". Você emoldurou.`);
    return ok(`${B.first(c.n)} passou o Dia dos Avós com você e foi mimad${B.gp(c.n, 'o', 'a')} como manda a tradição: sorvete antes do almoço, conversa até tarde e nenhum "não".`); }
});

H({ fam: 'mentira', id: 'hol_mentira', min: 8, max: 70, p: 0.03, icon: '🤥', title: 'Primeiro de abril',
  text: 'Primeiro de abril, Dia da Mentira! A oportunidade perfeita pra uma pegadinha. Ou pra cair numa.',
  choices: [
    { t: 'Pregar uma peça na família', fx: G => {
      if (L(0.5)) { S('hap', 5); return G.me.age <= 14
        ? 'Você disse que tinha sido escolhid' + o() + ' pra estudar numa escola de magia. A família já estava pesquisando o preço do uniforme quando você gritou "primeiro de abril!".'
        : 'Você anunciou que ia largar tudo pra virar artista de circo. A família já estava discutindo quem ia ficar com ' + (B.age() < 22 ? 'o seu quarto' : 'a sua air fryer') + ' quando você gritou "primeiro de abril!".'; }
      S('hap', -2); return 'Você disse que tinha ganhado na loteria. A família já estava dividindo o prêmio quando você revelou a pegadinha. Ninguém riu. Ninguém.'; } },
    { t: 'Desconfiar de tudo o dia inteiro', fx: () => { S('hap', 1);
      return 'Você desconfiou de tudo, até da previsão do tempo. Choveu. Você levou pro lado pessoal.'; } },
    { t: 'Contar uma história verdadeira e absurda', fx: () => { S('hap', 3);
      return 'Você contou uma história real e absurda da sua vida. Todo mundo achou que era mentira de primeiro de abril. Sua vida é inacreditável até pra você.'; } }
  ]
});

// =====================================================================
// FESTAS REGIONAIS E RELIGIOSAS (com leveza e respeito)
// =====================================================================
H({ fam: 'cosme', cd: [3, 5], id: 'hol_cosme_kid', min: 4, max: 12, p: 0.045, icon: '🍬', title: 'Saquinho de Cosme e Damião',
  cond: BR,
  text: '27 de setembro, dia de Cosme e Damião! As vizinhas estão distribuindo saquinhos de doce e a criançada da rua já corre de portão em portão.',
  choices: [
    { t: 'Correr a rua toda', fx: () => { S('hap', 6); S('hea', -1);
      if (L(0.5)) return ok('Você voltou com onze saquinhos e uma dor de barriga épica. Valeu cada maria-mole.');
      return 'Você correu tanto que perdeu o chinelo na terceira casa. Voltou com quatro saquinhos e um pé encardido.'; } },
    { t: 'Negociar as trocas no fim do dia', fx: () => { S('int', 1); S('hap', 4);
      return 'Você trocou todos os docinhos de abóbora em forma de coração por pirulitos e paçocas. Tubarão das trocas.'; } },
    { t: 'Dividir com quem chegou tarde', fx: () => { B.stat('karma', 4); S('hap', 3);
      return ok('Você dividiu seus saquinhos com um menino que chegou atrasado. A vizinha viu e te deu um saquinho extra. O universo paga.'); } }
  ]
});

H({ fam: 'cosme', cd: [4, 6], id: 'hol_cosme_adulto', min: 30, max: 95, p: 0.02, icon: '🍭', title: 'Os saquinhos da tradição',
  cond: BR,
  text: 'Na sua família, todo ano alguém distribui saquinhos de Cosme e Damião, tradição que veio da sua avó. Este ano, a tarefa sobrou pra você.',
  choices: [
    { t: () => `Montar 100 saquinhos com capricho (${R$(P(400))})`, cond: () => B.cash() >= P(400), fx: () => { B.money(-P(400)); B.stat('karma', 5); S('hap', 6);
      return ok('Você passou a madrugada montando saquinhos com pipoca doce, suspiro e pé de moleque. De manhã, a fila de crianças dava a volta no quarteirão. Sua avó ficaria orgulhosa.'); } },
    { t: 'Comprar saquinhos prontos', fx: () => { B.money(-P(250)); B.stat('karma', 2); S('hap', 2);
      return 'Você comprou saquinhos prontos. As crianças nem perceberam, mas a vizinha mais antiga da rua comentou que "no tempo da sua avó era diferente".'; } },
    { t: 'Passar a tarefa pra frente', fx: () => { S('hap', -1);
      return 'Você passou a tarefa no grupo da família, e todo mundo respondeu com um joinha. No dia, uma fila de crianças parou no portão. Você distribuiu bolacha.'; } }
  ]
});

H({ fam: 'oktober', id: 'hol_oktober', min: 18, max: 75, p: 0.04, icon: '🥨', title: 'Oktoberfest',
  cond: G => BR(G) && (G.city === 'Blumenau' || G.city === 'Joinville' || B.chance(0.4)),
  text: G => G.city === 'Blumenau'
    ? 'Outubro em Blumenau: a cidade inteira virou uma vila alemã, com bandinha, chope e gente de suspensório pra todo lado.'
    : 'Os amigos querem ir pra Oktoberfest em Blumenau: bandinha típica, comida alemã e desfile pela cidade.',
  choices: [
    { t: 'Ir de roupa típica', fx: G => { B.money(-P(G.city === 'Blumenau' ? 200 : 1800)); S('hap', 8); B.skill('danca', 2);
      return ok(`Você foi de ${B.g('suspensório e chapeuzinho com pena', 'vestido típico e trança')}, aprendeu a cantar "Ein Prosit" sem saber o que significa e dançou com uma bandinha de senhores de 70 anos com mais fôlego que você.`); } },
    { t: 'Focar na comida', fx: G => { B.money(-P(G.city === 'Blumenau' ? 150 : 1500)); S('hap', 6); S('hea', -1);
      return 'Você comeu joelho de porco, salsicha branca, chucrute e três strudels. Voltou rolando, feliz e sem fome até quinta-feira.'; } },
    { t: 'Fazer uma Oktoberfest caseira', fx: () => { S('hap', 2);
      return 'Você fez sua própria Oktoberfest: salsicha de mercado, mostarda de sachê e polca no celular. Só faltou a Alemanha.'; } }
  ]
});

H({ fam: 'cirio', id: 'hol_cirio', min: 10, max: 90, p: 0.05, icon: '🕯️', title: 'Círio de Nazaré',
  cond: G => BR(G) && (G.city === 'Belém' || (B.age() >= 18 && tem(P(2000)) && B.chance(0.2))),
  text: G => G.city === 'Belém'
    ? 'Segundo domingo de outubro, dia do Círio de Nazaré. Belém amanheceu tomada por milhões de pessoas, fé, flores e cheiro de maniçoba.'
    : 'Uma amiga paraense te convidou pra conhecer o Círio de Nazaré, em Belém: uma das maiores procissões do mundo, seguida de um almoço que dura o dia todo.',
  choices: [
    { t: 'Acompanhar a procissão', fx: G => { if (G.city !== 'Belém') B.money(-P(2000)); B.stat('karma', 3); S('hap', 8);
      return ok('Você acompanhou a procissão no meio de um mar de gente, com chuva de papel picado e cânticos. Mesmo sem entender tudo, sentiu uma coisa bonita no peito.'); } },
    { t: 'Segurar a corda, como promessa', fx: G => { if (G.city !== 'Belém') B.money(-P(2000)); S('hea', -3); B.stat('karma', 5); S('hap', 6);
      return ok(`Você segurou a corda por horas, descalç${o()}, no calor de Belém. Terminou exaust${o()}, com os pés em frangalhos e o coração cheio. Promessa cumprida.`); } },
    { t: 'Ir direto pro almoço do Círio', fx: G => { if (G.city !== 'Belém') B.money(-P(1500)); S('hap', 7); S('hea', -1);
      return 'Pato no tucupi, maniçoba e açaí com farinha. A mesa era tão farta que você saiu de lá praticamente adotad' + o() + ' pela família anfitriã.'; } }
  ]
});

// festa em outra cidade pede passagem: menor vai com a família, adulto vai se couber no bolso
const daPraIr = G => (G.me.age < 18 ? G.cls !== 'pobre' : B.cash() >= B.price(4000));
H({ fam: 'parintins', id: 'hol_parintins', min: 14, max: 80, p: 0.04, icon: '🐂', title: 'Festival de Parintins',
  cond: G => BR(G) && (G.city === 'Manaus' || (B.chance(0.35) && daPraIr(G))),
  text: G => `${G.city === 'Manaus' ? 'Junho no Amazonas: ' : ''}Festival Folclórico de Parintins! No Bumbódromo, o boi Garantido (vermelho) e o boi Caprichoso (azul) disputam quem conta a história mais bonita. Lá, ninguém é neutro.`,
  choices: [
    { t: 'Torcer pelo Garantido ❤️', fx: G => { const s = st(G); if (!s.boi) B.memory('Viu o Festival de Parintins', '🐂'); s.boi = 'garantido';
      if (B.chance(0.5)) { S('hap', 8); return ok(`O Garantido venceu! Você chorou ${B.g('abraçado', 'abraçada')} a desconhecidos de vermelho e decorou a toada pra sempre.`); }
      S('hap', 2); return 'O Caprichoso levou o título. Você saiu da arena com o coração vermelho e partido, já contando os dias pro ano que vem.'; } },
    { t: 'Torcer pelo Caprichoso 💙', fx: G => { const s = st(G); if (!s.boi) B.memory('Viu o Festival de Parintins', '🐂'); s.boi = 'caprichoso';
      if (B.chance(0.5)) { S('hap', 8); return ok(`O Caprichoso venceu! Você chorou ${B.g('abraçado', 'abraçada')} a desconhecidos de azul e decorou a toada pra sempre.`); }
      S('hap', 2); return 'O Garantido levou o título. Você saiu da arena com o coração azul e partido, já contando os dias pro ano que vem.'; } },
    { t: 'Torcer pelos dois', fx: () => { S('hap', -2);
      return 'Você tentou torcer pros dois bois. Os dois lados te olharam feio. Em Parintins, isso é quase uma ofensa pessoal.'; } }
  ]
});

H({ fam: 'iemanja', id: 'hol_iemanja', min: 14, max: 90, p: 0.035, icon: '🌊', title: 'Festa de Iemanjá',
  cond: G => BR(G) && (G.city === 'Salvador' || (B.chance(0.25) && daPraIr(G))),
  text: G => G.city === 'Salvador'
    ? 'Dois de fevereiro no Rio Vermelho: dia da festa de Iemanjá. A praia está cheia de flores, cestos de oferendas, música e gente vestida de branco e azul.'
    : 'Você foi passar o começo de fevereiro em Salvador e chegou bem no dia da festa de Iemanjá, no Rio Vermelho: flores, cestos, música e gente vestida de branco e azul.',
  choices: [
    { t: 'Levar flores e fazer um pedido', fx: () => { B.stat('karma', 2); S('hap', 6);
      return ok('Você entregou um ramo de flores brancas ao mar e fez um pedido baixinho. A onda levou as flores na hora. Você decidiu que isso é um bom sinal.'); } },
    { t: 'Curtir a festa e a música', fx: () => { S('hap', 7);
      return ok('Teve samba de roda, acarajé e um mar de gente sorrindo. Você voltou pra casa com areia no pé e a alma leve.'); } },
    { t: 'Observar com respeito', fx: () => { S('int', 1); S('hap', 3);
      return 'Você ficou observando a festa e conversou com uma senhora que vai lá há 50 anos. Aprendeu mais numa tarde que num semestre de escola.'; } }
  ]
});

H({ fam: 'corpus', cd: [5, 7], id: 'hol_corpus', min: 8, max: 90, p: 0.02, icon: '🎨',
  cond: BR,
  fx: () => { S('hap', 2); return B.pick([
    `No feriado de Corpus Christi, você ajudou a montar o tapete de serragem colorida na rua da igreja. Ficou lindo, e você ficou ${B.g('colorido', 'colorida')} até o cotovelo.`,
    'Corpus Christi caiu numa quinta e o país inteiro lembrou da palavra "emendar". Você emendou com gosto.'
  ]); }
});

H({ fam: 'reis', cd: [5, 7], id: 'hol_reis', min: 6, max: 95, p: 0.015, icon: '👑',
  cond: BR,
  fx: () => { S('hap', 2); return B.pick([
    'No Dia de Reis, uma Folia de Reis passou pela sua rua com viola, bandeira e palhaços mascarados. Você ofereceu café e ganhou uma bênção cantada.',
    'Dia de Reis: hora de desmontar a árvore de Natal. Você guardou tudo com cuidado e, como todo ano, o pisca-pisca virou um novelo impossível.'
  ]); }
});

})();
