/* BoboLife — fama (prefixo fa_): os textos. O motor, as cenas e a tela ficam em fama.js, que carrega logo depois.
   Contexto x: { G, s, nome, o, n: anos de fama, ep: "aquele que jogava e cantava", F: fã nº 1, A: quem apaga incêndio, N: quem fotografa o portão }
   Pessoa: { n, g, o: 'o'|'a', u: 'um'|'uma', e: 'ele'|'ela', E, d: 'dele'|'dela', i: idade } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
const FA = B.sys.fama = {}, X = FA.X = {};
const R$ = v => B.fmt(v), P = v => B.price(v), g = (m, f) => B.g(m, f);

// ======================================================================
// O QUE A PESSOA FAZ, NA BOCA DE QUEM APONTA: [agora, antes]
// ======================================================================
X.OF = { vereador: ['vereador', 'vereadora'], prefeito: ['prefeito', 'prefeita'], depest: ['deputado', 'deputada'], depfed: ['deputado', 'deputada'], governador: ['governador', 'governadora'], senador: ['senador', 'senadora'], presidente: ['presidente', 'presidente'] };
X.VB = {
  fb: () => ['joga bola', 'jogava bola'], mu: () => ['canta', 'cantava'], mk: () => [`canta e é pequen${B.o()}`, `cantava quando era pequen${B.o()}`],
  cn: x => (x.nov ? ['faz novela', 'fazia novela'] : ['faz filme', 'fazia filme']), pl: x => { const o = X.OF[x.s.of] || X.OF.vereador; return [`é ${g(o[0], o[1])}`, `foi ${g(o[0], o[1])}`]; },
  tb: () => ['tem um canal', 'tinha um canal'], rb: () => ['ficou na casa das câmeras', 'ficou na casa das câmeras'], ob: () => ['compete', 'competia'], re: () => ['aparece no celular', 'aparecia no celular']
};

// ======================================================================
// A PRIMEIRA VEZ NA RUA
// ======================================================================
X.RUA = {
  mu: [x => `Na fila do pão, a moça da frente cantarolava ${x.mus ? `“${x.mus}”` : 'uma música sua'}. Virou para trás, viu você e parou no meio do verso. Foi a primeira vez que te reconheceram na rua.`,
    () => 'Um pedreiro desligou a betoneira para ouvir se era você mesmo. Era. Foi a primeira vez que te reconheceram na rua.'],
  mk: [() => `No mercado, uma avó se abaixou até a sua altura e pediu para você cantar “só um pedacinho”. Você cantou para os tomates. Foi a primeira vez que te reconheceram na rua.`],
  fb: [() => 'Um menino te seguiu por duas quadras com uma bola debaixo do braço, sem coragem de falar. Foi a primeira vez que te reconheceram na rua. Quem pediu a foto foi você.',
    () => 'O cobrador do ônibus não quis receber a sua passagem e mandou você chutar mais de fora da área. Foi a primeira vez que te reconheceram na rua.'],
  cn: [() => 'No ponto de ônibus, uma mulher contou para você o fim da sua própria história e só depois olhou para a sua cara. Foi a primeira vez que te reconheceram na rua.',
    () => 'Na farmácia, um senhor perguntou se você já tinha melhorado do tiro. Foi a primeira vez que te reconheceram na rua.'],
  pl: [() => 'Um homem atravessou a rua para apertar a sua mão. Outro atravessou para não apertar. Foi a primeira vez que te reconheceram.'],
  pz: [() => 'Você andou uma quadra a pé, pela primeira vez desde a posse. Um homem atravessou a rua para apertar a sua mão. Outro atravessou para não apertar.'],
  tb: [() => 'Um menino passou por você imitando a sua abertura, com os braços e tudo, e bateu num poste quando viu quem era. Foi a primeira vez que te reconheceram na rua.'],
  rb: [() => 'No mercado, uma senhora te segurou pelo braço: “votei em você do telefone da firma, dezenove vezes”. Foi a primeira vez que te reconheceram na rua.'],
  ob: [() => 'Um motorista baixou o vidro e gritou o seu nome, seguido da modalidade errada. Foi a primeira vez que te reconheceram na rua.'],
  re: [() => 'Na farmácia, alguém disse o seu nome de usuário em voz alta, com o número do final. Você virou. Foi a primeira vez que te reconheceram na rua.'],
  qq: [() => B.age() < 16 ? 'Uma senhora te chamou pelo nome completo no mercado e pediu uma foto. Quem tirou foi a sua família, e saiu o dedo. Foi a primeira vez que te reconheceram na rua.' : 'Um homem te chamou pelo nome completo na calçada e disse que admirava muito o seu trabalho. Depois entregou uma cobrança. Mesmo assim, foi a primeira vez que te reconheceram na rua.',
    () => 'Duas moças cochicharam no elevador, e você ouviu o seu nome entre o quarto e o quinto andar. Foi a primeira vez que te reconheceram. Você desceu no andar errado.']
};

// ======================================================================
// LINHAS SOLTAS
// ======================================================================
// o preço, com a fama alta
X.PRECO = [
  () => 'Você saiu para comprar pilha. Voltou com onze fotos e sem a pilha.',
  () => 'Alguém fotografou o seu carrinho no mercado. Na internet, uma nutricionista comentou o seu queijo por doze minutos.',
  () => 'O eletricista veio trocar um disjuntor e trouxe a sogra.',
  () => 'Você espirrou num restaurante e disseram “saúde” de sete mesas.',
  () => 'Uma mulher que você nunca viu pediu desculpa por não ter gostado do seu último trabalho. O pedido durou vinte minutos.',
  x => `Nasceram nove bebês chamados ${x.nome} numa maternidade só. Um deles é ${g('menina', 'menino')}.`,
  () => 'O seu lixo sumiu da calçada antes de o caminhão passar. No dia seguinte, um site publicou a sua lista de compras.',
  () => 'Pediram foto no elevador, entre o terceiro e o quarto andar. Saíram um braço, um extintor e o seu olho esquerdo.',
  x => `Você entrou numa loja só para fugir da chuva. No dia seguinte havia uma faixa na porta: “a loja ${g('do', 'da')} ${x.nome}”.`,
  x => `No restaurante, você pediu um antiácido. A mesa do lado pediu “o mesmo que ${x.nome}”.`,
  () => 'Você deixou um livro na mesa do avião. Leiloaram o livro. Estava na página 12, e agora todo mundo sabe.',
  () => 'O entregador pediu um autógrafo, você assinou, e era o recibo de outra casa. Você ficou com duas pizzas e uma dívida moral.'
];
// quem aponta
X.APONTA = [
  x => `No aeroporto, um senhor cutucou a mulher: “é ${x.ep}”. Ela respondeu que eram duas pessoas.`,
  x => `Uma criança perguntou ao avô quem era você. “É ${x.ep}”, ele começou. Quando terminou de explicar, o sinal já tinha aberto e fechado.`,
  x => `Num casamento, te apresentaram como “${x.ep}”. A tia da noiva perguntou se dava tempo.`
];
X.APONTA1 = [
  x => `No banco da praça, dois senhores discutiram se você era mesmo ${x.ep}. Pediram para você desempatar. Você votou que sim.`,
  x => `“É ${x.ep}”, disse a moça da frente, sem baixar a voz, para o celular. Você estava a um metro e deu tchau para quem estava do outro lado.`
];
// quem apaga incêndio
X.ASS = [
  x => `${x.A.n} apagou um incêndio às seis da manhã. Você só soube no almoço, porque ${x.A.e} estava mastigando com raiva.`,
  x => `${x.A.n} respondeu “sem comentários” quarenta e uma vezes neste ano. Numa delas, tinham perguntado se queria açúcar.`,
  x => `${x.A.n} guarda uma pasta com tudo o que nunca saiu no jornal. É mais grossa que a outra.`,
  x => `Um repórter ligou para ${x.A.n} às três da manhã. “Morreu alguém?” Não. “Então vai dormir, meu filho.”`,
  x => `${x.A.n} pôs uma regra nova: nada de opinião depois das onze da noite. Colou um papel no seu celular, por cima da câmera.`
];
// a fama baixando, sem ninguém avisar
X.DESCE = [
  () => 'A moça do cadastro pediu para você soletrar o nome. Você soletrou.',
  () => 'Um rapaz te parou na rua, de celular na mão. Queria saber onde ficava a farmácia.',
  () => 'Tiraram a sua foto da parede da lanchonete. No lugar puseram o preço do suco.',
  () => '“Você me lembra uma pessoa”, disse a mulher do caixa. Pensou, pensou e te deu o troco.',
  () => 'Pediram um autógrafo. Leram, viraram o papel, leram de novo e perguntaram se era só isso.',
  x => `Num quadro de perguntas do rádio, a dica foi “${x.ep}”. Ninguém ligou. Você pensou em ligar.`
];
X.AUGE = [
  x => `Fazendo as contas, o auge foi em ${x.s.pxY}. Ninguém avisou no dia. Você lembra que reclamou do trânsito.`,
  x => `Você achou uma agenda de ${x.s.pxY}. Não cabia mais nada nas páginas. Então aquilo era o auge, e você achou que era só uma semana cheia.`
];
X.ZERO = [
  () => 'Passou um ano inteiro sem ninguém pedir foto. Você só reparou em dezembro, penteando o cabelo para ir ao mercado.',
  () => 'Neste ano ninguém pediu autógrafo. A caneta que você levava no bolso secou, de tanto esperar.'
];

// ======================================================================
// O FÃ Nº 1: dos quatorze anos em diante
// ======================================================================
X.SAN = s => [s.sm ? 'queijo com mel' : 'queijo com goiabada', 'ovo com a gema mole', 'pão com manteiga, e só'][s.sa || 0];
X.ONDE = { mu: 'Primeira fila', fb: 'No alambrado, atrás do gol', cn: 'Na porta da estreia', pl: 'Na frente do palanque', tb: 'Na fila do encontro de inscritos', ob: 'Na arquibancada, bem embaixo' };
X.FA1 = [
  x => `${X.ONDE[x.tp] || 'Numa fila de autógrafos'}, camiseta feita em casa, o seu nome com uma letra trocada: era ${x.F.n}, agora com ${B.anos(x.F.i)}. Você apontou. ${x.F.E} olhou para trás, para ver quem era.`,
  x => `${X.ONDE[x.tp] || 'Numa fila de autógrafos'}, no meio dos cartazes, alguém levantou um sanduíche. Era ${x.F.n}, agora com ${B.anos(x.F.i)}. Você perdeu a concentração por uns dez segundos.`,
  x => `${X.ONDE[x.tp] || 'Numa fila de autógrafos'}, ${x.F.n}, agora com ${B.anos(x.F.i)}, segurava um cartaz de letra miúda. Você chegou bem perto para ler. Dizia: “não precisa parar”.`
];
// a profissão que ele escolheu, e o dia em que vocês se esbarraram
X.PROF = {
  enf: [x => `No posto, quem mediu a sua pressão foi ${x.F.n}, ${g2(x.F, 'o das cartas', 'a das cartas')}. Anotou doze por oito e não disse nada. A mão tremia. A sua, não.`, 'Medi a sua pressão. Doze por oito. Não falei nada e guardei a luva.', ['enfermeiro', 'enfermeira']],
  cart: [x => `${x.F.n}, ${g2(x.F, 'o das cartas', 'a das cartas')}, agora trabalha num cartório. Reconheceu a sua firma e disse que reconheceria em qualquer lugar.`, 'Reconheci a sua firma no cartório. Eu reconheceria em qualquer lugar.', ['escrevente de cartório', 'escrevente de cartório']],
  prof: [x => `${x.F.n}, ${g2(x.F, 'o das cartas', 'a das cartas')}, virou ${g2(x.F, 'professor', 'professora')} e pôs você numa prova. A questão derrubou a sala. ${x.F.E} te mandou uma cópia, com pedido de desculpas em nome da turma.`, 'Pus você numa prova. Ninguém acertou. Dei o ponto para todo mundo.', ['professor', 'professora']],
  mot: [x => `Você entrou num ônibus e ${g2(x.F, 'o motorista', 'a motorista')} esqueceu de fechar a porta. Era ${x.F.n}, ${g2(x.F, 'o das cartas', 'a das cartas')}. Nunca passaram num buraco com tanto cuidado.`, 'Você entrou no meu ônibus. Desviei de todos os buracos, até dos que ainda não existiam.', ['motorista de ônibus', 'motorista de ônibus']]
};
const g2 = (p, m, f) => (p && p.g === 'f' ? f : m);
X.g2 = g2;
X.FA3 = x => `Chegou uma carta. ${x.F.n} teve ${g2(x.s.fn.k, 'um filho', 'uma filha')}, ${x.s.fn.k.n}. Não pôs o seu nome e fez questão de explicar: “achei que ia ser muita responsabilidade”.`;
X.FASAN = x => `Uma lanchonete ${B.deCid(x.s.fn.c)} pôs no cardápio o sanduíche “${x.nome}”: ${X.SAN(x.s)}. Ninguém da sua equipe sabe de onde tiraram. ${x.F.n} sabe.`;
X.FAQUIZ = [
  x => `Num programa de perguntas, ${x.F.n} respondeu sobre você por quarenta minutos. Você jogou junto, do sofá, e errou três.`,
  x => `${x.F.n} passou dois anos corrigindo a sua página na enciclopédia. Apagaram tudo, por falta de fonte. A fonte era ${g2(x.F, 'ele', 'ela')}.`,
  x => `Numa entrevista ao vivo, você errou o ano em que começou. O telefone da rádio tocou na mesma hora. Era ${x.F.n}.`
];
X.FASO = x => `Chegou uma carta de ${x.F.n}: “Não é nada. Só para avisar que eu continuo aqui.”`;

// ======================================================================
// QUEM FOTOGRAFA O PORTÃO
// ======================================================================
X.POR1 = [
  x => `Choveu a semana inteira. ${x.N.n}, do carro vermelho, tocou a campainha às duas da manhã. Você tinha deixado o vidro do seu aberto.`,
  x => `${x.N.n}, do carro vermelho, publicou a sua lixeira. Reparou que você come muito iogurte. O iogurte subiu nas vendas.`,
  x => `${x.N.n}, do carro vermelho, já sabe os seus horários melhor do que você. Na terça, buzinou: era o dia do dentista.`
];
X.POR2 = x => `${x.N.n} trocou de carro. O novo também é vermelho. “Para você não estranhar”, explicou.`;
X.POR3 = x => `${x.N.n} ainda para o carro vermelho no seu portão, às quintas. Faz tempo que nenhum jornal compra. “É caminho”, diz.`;

// ======================================================================
// O PADEIRO DAS CINCO
// ======================================================================
X.PAO1 = x => `O padeiro das cinco da manhã já deixa os quatro pães no saco. Vocês se dão muito bem: em ${B.anos(Math.max(2, x.G.year - x.s.pd.y))}, trocaram umas nove palavras.`;
X.PAO2 = () => 'O padeiro das cinco se aposentou. No último dia, pôs cinco pães no saco e disse: “o quinto é meu”. Foi a frase mais comprida dele.';

// ======================================================================
// O BOATO PLANTADO: [escolha no botão, "que você…", ano +2, ano +8, ano +18, no velório, serve?]
// ======================================================================
X.PLANTA = {
  azul: ['Que você só come comida azul', 'que você só come comida azul',
    () => 'Em todo hotel, agora, esperam você com uma bandeja de comida azul. Neste ano foram quarenta e três. Quase tudo é bala.',
    () => 'Uma fábrica de corante mandou para você uma cesta de Natal, com um cartão: “da família azul”.',
    () => 'Você contou numa entrevista que a comida azul era invenção. O repórter riu, anotou e mandou servir a gelatina.',
    'A mesa do café estava inteira azul. Ninguém soube dizer quem encomendou.'],
  palhaco: ['Que você morre de medo de palhaço', 'que você morre de medo de palhaço',
    () => 'Um programa de auditório escondeu um palhaço atrás da cortina para te assustar. Você gritou, por educação.',
    () => 'O palhaço daquele programa te procurou, sem maquiagem. Queria pedir desculpas. Você quase contou. Almoçaram juntos, e ele escolheu a mesa perto da porta, por você.',
    () => 'Saiu um estudo sobre medo de palhaço. A sua foto está na primeira página. O palhaço te ligou para saber se você estava bem.',
    'Na terceira fila sentou um senhor de sapatos enormes, sem maquiagem. Disse que sempre desconfiou.'],
  galinha: ['Que você se aconselha com uma galinha', 'que você se aconselha com uma galinha antes de cada decisão',
    () => 'Puseram uma galinha no seu camarim. Ela ficou te olhando. Você disse boa noite.',
    x => `Já são quatro galinhas, e todas se chamam Conselheira. ${x.A ? x.A.n : 'O vizinho'} jura que a terceira tem bom senso.`,
    () => 'Você desmentiu a história da galinha em rede nacional. A galinha estava no seu colo.',
    'Alguém levou uma galinha. Ficou quieta o tempo todo e saiu um pouco antes do discurso.'],
  japones: ['Que você aprendeu japonês dormindo', 'que você aprendeu japonês dormindo',
    () => 'Uma comitiva japonesa dispensou o intérprete para conversar com você. Você sorriu por uma hora e quarenta.',
    () => 'Você se matriculou num curso de japonês, em segredo. Já sabe pedir desculpa.',
    () => 'Você confessou, ao vivo, que nunca aprendeu japonês dormindo. Confessou em japonês. Não adiantou nada.',
    'Veio uma coroa de flores com uma faixa em japonês. Alguém traduziu: “agora, sim, vai aprender o resto”.', G => G.country !== 'JP']
};

// ======================================================================
// OS BOATOS DOS OUTROS. v: 2 verdade · 1 meia verdade · 0 mentira
// q: "que você…" · t(c): o que há de verdade · d/k: desmentir, confirmar · ed/ek: a cobrança, anos depois
// ======================================================================
X.VT = ['mentira', 'meia verdade', 'verdade'];
X.BOATO = {
  idade: { ok: x => x.G.me.age >= 34, q: () => 'que você mente a idade', v: () => 2,
    t: c => `É verdade: numa entrevista de ${c.y - 6} você tirou dois anos, e desde então a conta não fecha.`,
    d: () => 'Você desmentiu com a mão no peito. Uma professora antiga mandou para o jornal a foto da turma, com o ano escrito na lousa.',
    k: () => 'Você confirmou e devolveu os dois anos. Mandaram dois bolos atrasados, com a vela certa em cada um.',
    ed: x => `Um site comemorou os seus ${x.G.me.age - 2} anos. Já tinha comemorado em ${x.G.year - 2}.`,
    ek: () => 'Numa ficha de hotel, você escreveu a idade certa sem pensar. O rapaz da recepção disse que não parecia. Valeu ter confessado.' },
  irmao: { ok: x => !!x.irm, q: c => `que quem faz tudo é ${c.p.first}, e você só empresta a cara`, p: x => x.irm, v: () => 0,
    t: c => `É mentira. ${c.p.first} nunca viu um trabalho seu até o fim.`,
    d: c => `Você desmentiu no mesmo dia. ${c.p.first} demorou uma semana para desmentir também. Estava gostando.`,
    k: c => { B.bond(c.p, 6); return `Você confirmou, com a cara séria. ${c.p.first} foi ${g2(c.p, 'chamado', 'chamada')} para três entrevistas e cobrou pelas três.`; },
    ed: (x, b) => `Uma senhora parou ${b.p.first} na rua e agradeceu por tudo o que você fez. ${b.p.first} aceitou.`,
    ek: (x, b) => `${b.p.first} deu autógrafo no mercado. Assinou o seu nome, com a letra ${g2(b.p, 'dele', 'dela')}. Dizem que vale mais.` },
  separa: { ok: x => !!x.P && ['conjuge', 'noivo'].includes(x.P.rel), q: c => `que você e ${c.p.first} estão se separando`, p: x => x.P, v: x => ((x.P.bond ?? 50) < 45 ? 1 : 0),
    t: c => (c.v ? 'É meia verdade: vocês brigaram por causa de um portão aberto e jantaram em horários diferentes.' : 'É mentira. Vocês estavam escolhendo azulejo.'),
    d: c => { B.bond(c.p, 2); return 'Vocês desmentiram juntos, de mãos dadas. O site publicou a foto com a legenda “o último abraço”.'.replace('juntos', B.gpar(c.p, 'juntos', 'juntas')); },
    k: c => { B.bond(c.p, -4); return `Você confirmou, de brincadeira. A família de ${c.p.first} ligou em quatro minutos. A brincadeira durou até a segunda pessoa chorar.`; },
    e: (x, b) => (x.P && x.P.id === b.p.id ? `O site que anunciou a sua separação em ${b.y} deu parabéns pelo aniversário de vocês. Sem errata.` : b.p.alive && !(x.P && x.P.id === b.p.id) ? `O site que anunciou em ${b.y} a sua separação de ${b.p.first} republicou a notícia. Dessa vez estava certo.` : null) },
  dente: { ok: x => x.G.me.age >= 24, q: () => 'que o seu sorriso é de porcelana', v: () => 1,
    t: () => 'É meia verdade: são dois dentes, e um deles foi culpa de uma pipoca.',
    d: () => 'Você mordeu uma maçã ao vivo, para provar. A maçã ganhou.',
    k: () => 'Você mostrou quais são. O seu dentista ganhou onze clientes e mandou um cartão.',
    ed: x => `A sua mordida na maçã completou ${B.anos(x.b.n)}. Passou na televisão em câmera lenta, com música.`,
    ek: () => 'Uma criança perguntou se você é a pessoa dos dois dentes. Você mostrou os dois.' },
  cafe: { ok: () => true, q: () => 'que você não deu bom-dia para a moça do café', v: x => ((x.G.karma ?? 50) < 40 ? 2 : 1),
    t: c => (c.v === 2 ? 'É verdade. Você até lembra da cara dela.' : 'É meia verdade: você estava com a boca cheia de pão.'),
    d: () => { B.stat('karma', -1); return 'Você desmentiu numa nota de três parágrafos. A moça do café leu e comentou que bastava o bom-dia.'; },
    k: c => { B.stat('karma', 3); FA.viu(B.G, 'bomdia'); return `Você voltou lá e deu o bom-dia atrasado. Ela se chama ${c.n}. Serviu o café e avisou que estava frio, por princípio.`; },
    ed: (x, b) => `${b.n}, a moça do café, abriu a própria lanchonete. Na parede estão o cardápio, o alvará e a sua nota de três parágrafos.`,
    ek: (x, b) => `${b.n}, a moça do café, te manda bom-dia no celular todos os dias, às seis. Você responde sempre, por medo.` },
  fortuna: { ok: x => x.G.me.age >= 21, q: () => 'que você perdeu tudo', v: x => { const v = B.netWorth(x.G) / (x.G.cpi || 1); return v < 0 ? 2 : v < 250000 ? 1 : 0; },
    t: c => ['É mentira. Você só tinha ido à padaria com o chinelo velho.', 'É meia verdade: uma parte foi, e a outra está indo.', 'É verdade. O jornal só não sabe dos juros.'][c.v],
    d: c => (c.v ? 'Você desmentiu de roupa nova. Era alugada, e a loja agradeceu a propaganda.' : 'Você desmentiu. No dia seguinte apareceram onze primos que você não conhecia.'),
    k: c => (c.v ? 'Você confirmou. O homem das laranjas te deu uma dúzia e não quis receber. Você chorou em cima das laranjas.' : 'Você confirmou, para ter sossego. Os primos sumiram e a vizinha deixou uma sopa.'),
    e: (x, b) => `No mercado, uma senhora pôs ${R$(P(10))} na sua mão e fechou os seus dedos por cima. Tinha lido que você perdeu tudo. Era um jornal de ${b.y}.` },
  cabra: { ok: x => x.G.me.age >= 26, q: () => 'que você vai largar tudo para criar cabras', v: () => 1,
    t: () => 'É meia verdade. Você disse isso numa terça-feira, no trânsito.',
    d: () => 'Você desmentiu. A associação dos criadores de cabra lamentou, em nota oficial.',
    k: () => 'Você confirmou. Chegaram nove cartas com conselhos e uma cabra. A cabra foi morar com a pessoa que mandou o melhor conselho.',
    ed: x => `Numa semana ruim, você abriu a lista de sítios à venda e ficou olhando. Fazia ${B.anos(x.b.n)} que tinha desmentido as cabras.`,
    ek: (x, b) => `A cabra de ${b.y} teve netos. Mandaram foto. Um deles tem o seu nome.` },
  banho: { ok: x => x.s.cs.includes('pl'), q: () => 'que você ensaia discurso no banho', v: () => 2,
    t: () => 'É verdade. O chuveiro aplaude.',
    d: () => 'Você desmentiu em discurso. Estava muito bem ensaiado.',
    k: () => 'Você confirmou. A vizinhança mandou sugestões para o próximo.',
    ed: () => 'Apareceu uma gravação do seu discurso no banho. Um perito reconheceu o azulejo.',
    ek: () => 'Um candidato novo foi flagrado discursando no chuveiro. Disse que aprendeu com você.' },
  febre: { ok: x => x.s.cs.includes('mu') && x.G.me.age >= 20, q: () => 'que você não canta ao vivo', v: () => 1,
    t: c => `É meia verdade: numa noite de febre, em ${c.y - 2}, foi gravação.`,
    d: () => 'Você desmentiu cantando no meio da rua, sem microfone. Um ônibus parou para ouvir e outro buzinou.',
    k: () => 'Você confirmou aquela noite, e só aquela. Uma pessoa que estava lá disse que foi o seu melhor show.',
    ed: () => 'Acharam a gravação da noite de febre. No fundo, dá para ouvir você espirrando no tom.',
    ek: () => 'Na sua plateia, alguém levantou um termômetro de papelão de dois metros. Marcava trinta e seis e meio.' }
};
X.QUIETO = [
  () => 'Você não disse nada. Na quinta-feira já falavam de outra pessoa.',
  () => `Você ficou quiet${B.o()}. Publicaram que, “procurad${B.o()}, não respondeu”. Foi a frase mais certa da matéria.`,
  () => 'Nem uma palavra. O boato durou nove dias, que é quanto dura um boato sem água.'
];
X.EQUIETO = (x, b, q) => `Num jantar, alguém baixou a voz para perguntar se é verdade ${q}. Faz ${B.anos(x.b.n)}. Boato sem resposta fica esperando.`;
X.PATO = A => `${A} deu aos jornais uma história melhor, sobre um pato que atravessa na faixa. O seu boato sumiu. O pato ficou famoso.`;
X.EPATO = b => `O pato que inventaram em ${b.y} para abafar um boato seu ganhou um livro infantil. Você comprou dois.`;
X.DOIS = A => `${A} resolveu com duas ligações. Você quis saber o que foi dito. “Nada. Mas muito bem dito.”`;

// ======================================================================
// O NOME DE HOTEL
// ======================================================================
X.HOTEL = () => (B.G.me.g === 'f' ? ['Neusa Abajur', 'Walquíria Pudim', 'Odete Quinta-Feira'] : ['Nelson Abajur', 'Valfrido Pudim', 'Hermógenes Quinta-Feira']);
X.HOT1 = n => `Chegou uma carta para ${n}, o seu nome de hotel: trezentos mil pontos no programa de fidelidade. Para usar, pedem documento.`;
X.HOT2 = n => `Um hotel mandou flores pelo aniversário de ${n}. Você não lembrava de ter inventado uma data. É em março.`;

// ======================================================================
// ECOS DAS CENAS
// ======================================================================
X.ESTATUA = () => 'Um pombo fez ninho em cima da cabeça da sua estátua. De longe, dizem, ela finalmente ficou parecida com você.';
X.PAR2 = b => `${b.p.first} deu outra entrevista sobre você. Dessa vez só falou bem, e ninguém publicou.`;
X.MIRIM2 = x => `Um canal fez um vídeo sobre você e usou a foto dos ${B.anos(x.s.mi.a0)}, aquela em que falta um dente. ${x.s.mi.t === 'mu' ? 'Nos comentários, uma mulher contou que você foi trabalhar no aniversário dela. Ela lembra do vestido. Você, do bolo.' : 'Nos comentários, uma mulher contou que te chamou para o aniversário dela e você estava gravando. O pedaço de bolo ficou guardado. Ela acha que ainda está no congelador.'}`;

// ======================================================================
// O GESTO PEQUENO: o que só o fã viu. "você …"
// ======================================================================
X.GESTO = {
  // escolhas das cenas daqui
  cafe: 'levou café para a pessoa que passava o dia te vigiando', bomdia: 'voltou numa lanchonete só para dar o bom-dia que tinha esquecido', mesa: 'esperou quarenta minutos por uma mesa que já tinham te oferecido',
  mesa2: 'deu a sua mesa para uma família de seis e ficou na calçada', onibus: 'dividiu um pacote de biscoito com um menino no ônibus e não disse quem era', vez: 'esperou três horas no pronto-socorro, com o dedo torto, sem furar a fila',
  dino: 'segurou a mochila de dinossauro de um menino com febre, no pronto-socorro', porta: 'viu uma peça de escola pela fresta da porta, para ninguém virar a cadeira', sorvete: `tomou um sorvete inteiro num banco de praça, sem olhar para os lados`,
  // escolhas de sempre do jogo: [evento, opções]
  laranja: ['parou num temporal para catar as compras de uma senhora', [['gr_ninguem_parava', 0]]],
  fila: ['organizou uma fila de banco com trinta e oito pessoas, e ninguém agradeceu', [['rz_fila_banco', 2]]],
  biscoito: ['sentou no meio-fio com um cachorro que não era seu, até a família chegar', [['pt_perdido_achado', 0]]],
  bueiro: ['deitou na calçada para tirar um gato de um bueiro', [['a_gato_bueiro', 0], ['a_gato_bueiro', 1]]],
  carteira: ['devolveu uma carteira e foi embora antes de contarem o dinheiro', [['cr_carteira', 0], ['cr_carteira', 2]]],
  sofa: ['subiu cinco andares com um sofá que não era seu', [['rz_mudanca_amigo', 0]]],
  penalti: ['apitou uma pelada e marcou pênalti contra o dono da bola', [['rz_juiz_pelada', 0]]],
  sangue: ['doou sangue de olhos fechados e ficou com o adesivo o dia inteiro', [['ya_doar_sangue', 0]]],
  turista: ['tirou a foto de um casal de turistas que não fazia ideia de quem você era', [['tr_foto_turista', 0], ['tr_foto_turista', 1]]],
  voo: ['passou nove horas de aeroporto conversando com quem estava do lado, sem dizer o que fazia da vida', [['tr_voo_atrasado', 2]]],
  espera: ['sabia o nome de todo mundo na sala de espera do posto', [['ol_consulta', 0]]],
  lobo: ['leu para as crianças numa biblioteca e fez a voz do lobo', [['ol_voluntario', 0]]],
  saquinho: ['montou cem saquinhos de doce e contou de novo, para ver se não faltava nenhum', [['hol_cosme_adulto', 0]]],
  velhinho: ['foi a uma feira de adoção e escolheu o cachorro mais velho', [['pt_feira_adocao', 1]]],
  gestante: ['deu o lugar da fila para uma grávida', [['ol_fila_briga', 2]]],
  galo: ['trocou de lugar num carro para um galo ficar na janela', [['a_motorista_app', 6]]],
  ponto: ['deu o seu lugar na fila do ônibus para duas senhoras que brigavam por ele', [['rz_testemunha_ponto', 3]]],
  domino: ['ensinou um menino a jogar dominó na praça e perdeu para ele uma hora depois', [['a_domino_praca', 2]]],
  violao: ['ensinou uma segunda música para um vizinho que só sabia uma', [['a_vizinho_festa', 4]]],
  carteiro: ['levou café para o carteiro, para pedir desculpas em nome do seu bicho', [['pt_carteiro', 2]]],
  salsicha: ['pagou duas salsichas para um cachorro de rua e esperou ele terminar', [['pt_caramelo_heroi', 3]]],
  passaro: ['carregou um passarinho numa caixa de sapato com furinhos na tampa', [['pt_passarinho', 0], ['pt_passarinho', 1]]],
  pescaria: ['cuidou da pescaria da quermesse e fingiu não ver o menino que pescou quatro vezes', [['hol_junina_quermesse', 0]]],
  seis: ['deixou seis senhores passarem na sua frente na fila', [['gr_fila', 2]]],
  vacina: ['levou a rua inteira para tomar vacina e ficou por último', [['a_vacina', 1]]],
  agulha: ['segurou a mão de todo mundo num estúdio de tatuagem e não tatuou nada', [['sn_tatuagem', 2]]],
  agua: ['passou um dia inteiro dando água para quem corria', [['ol_maratona_2', 2]]],
  racao: ['deixou ração na porta de um abrigo e não assinou o caderno de visitas', [['pt_doacao_abrigo', 0]]],
  guarana: ['ficou no refrigerante numa festa, para levar seis amigos para casa', [['a_balada_open_bar', 2]]],
  onze: ['deixou um ônibus lotado ir embora para não apertar ninguém', [['rz_onibus_lotado', 2]]]
};
X.TAIL = ['Eu ia pedir uma foto. Desisti, para não atrapalhar.', 'Eu estava do outro lado da rua, com uma melancia.', 'Não contei para ninguém. Estou contando para o caderno.', 'Eu tinha ido visitar uma tia. Vi tudo da janela.', 'Quem me contou não sabia que era você.'];
// quem não fez nenhum gesto desses ainda tem um segredo com o fã
X.SANTV = [
  t => `Na televisão, perguntaram o seu prato preferido. Você disse risoto. Eu sei que é ${t}. Guardei comigo.`,
  t => `Uma revista fotografou a sua geladeira. Falaram muito da fruta cortada. Atrás dela, num pires, eu vi: ${t}. Não escrevi para a revista.`,
  t => `Numa rodoviária, você abriu um papel-alumínio em cima da mala. Era ${t}. Você comeu de olho fechado. Eu virei para o outro lado, para não apressar.`
];
X.PELO = p => `Todo mundo comentou o seu casaco. Eu vi o pelo de ${p} na manga esquerda. Você também viu, e não limpou.`;
X.PEQ = t => `Faltou quem filmasse, então eu anoto: você ${t}.`;

// ======================================================================
// O CADERNO: uma linha por década, na letra de quem acompanhou
// ======================================================================
X.CD0 = {
  s: s => `Escrevi perguntando o sanduíche. Responderam: ${X.SAN(s)}. ${['Letra torta, caneta falhando.', 'Veio com desenho. Primeiro achei que era um sol.', 'E um P.S. sobre a manteiga.'][s.sa || 0]} Não era carta de escritório.`,
  f: () => 'Escrevi perguntando o sanduíche. Mandaram uma foto. Escrevi de novo. Aí, sim: pão com manteiga.'
};
X.FATO = {
  mu: [t => `“${t}” tocou no mercado. Fiquei no corredor do sabão até acabar. Comprei sabão.`, t => `Decorei “${t}” de trás para a frente. Não serve para nada.`, t => `“${t}” tocou na minha festa. Dançaram errado e eu não corrigi.`],
  cn: [t => `Vi “${t}” três vezes. Na terceira, reparei que você coça a orelha antes de mentir.`, t => `Fui ver “${t}” e sobrou só a fileira da frente. Fiquei com torcicolo e com o canhoto.`, t => `Minha mãe não gostou de “${t}”. Ficamos dois dias sem nos falar.`],
  fb: [t => `Onze horas de ônibus para ver o ${t}. Choveu. Você acenou para o meu lado do estádio. Éramos quatro mil.`, t => `Fechei o álbum do ${t}, menos a sua figurinha. Troquei por vinte e duas.`],
  pl: [() => 'Escrevi pedindo um poste para a minha rua. Veio o poste. Não sei se foi você.', () => 'Vi o discurso até o fim. Você errou o nome da cidade e pediu desculpa para a cidade.'],
  tb: [() => 'No vídeo mais antigo, aos quatro minutos, passa um cachorro atrás. Ninguém nunca comentou. Eu comento aqui.'],
  qq: [() => 'Recortei uma foto sua do jornal. Do outro lado tinha uma receita de bolo. Fiz o bolo.', () => 'Perguntaram no trabalho de quem eu era fã. Falei. Riram. Continuei.', () => 'Você deu uma entrevista dizendo que não gosta de entrevista. Assisti inteira.', () => 'Mudei de casa. Perdi o fogão na mudança. O caderno, não.']
};
X.BAIXA = ['Na banca, perguntaram por que eu ainda guardo revista com você. Respondi que revista não estraga.', 'Ninguém fala mais de você aqui. Eu falo, no almoço. Já pediram para eu parar.'];
X.CDK = k => `Nasceu ${g2(k, 'o', 'a')} ${k.n}. Não pus o seu nome. Achei que ia pesar.`;
X.CD54 = ['Fiz a conta: a gente se viu onze vezes. Somando tudo, dá uns quatro minutos.', 'Comprei um caderno novo e não tive coragem. Continuo neste, escrevendo menor.'];
X.CD64 = k => (k ? `Já não enxergo bem estas linhas. Quem escreve é ${g2(k, 'o', 'a')} ${k.n}, e diz que eu choro ditando. É mentira.` : 'Já não enxergo bem estas linhas. Escrevo de memória, e a memória sabe onde fica a margem.');
X.CDZ = ['Está tudo igual por aqui. Guardei a caneta daquele dia. Ainda falha.', 'Hoje me perguntaram o que você tem de especial. Pensei nisso o jantar inteiro. Você respondeu a carta.'];
X.FIM = [['Hoje eu vim. A fila dava a volta. Fiquei no fim, para demorar.', 'Hoje eu vim. Na porta perguntaram se eu era da família. Demorei para responder, e me deixaram entrar.'], ['Hoje eu vim. Tinha lugar na frente. Sentei atrás, que é o meu lugar.', 'Hoje eu vim. Perguntaram de onde eu conhecia você. De uma carta, eu disse.']];
X.FIMK = f => `Esta linha é ${g2(f.k, 'do', 'da')} ${f.k.n}. Vim no lugar ${g2(f, 'dele', 'dela')}. Provei o sanduíche. É bom mesmo.`;
// o que a rua faz quando você passa
X.HOJE = f => (f >= 85 ? 'Não dá para comprar pão.' : f >= 60 ? 'Param você na rua.' : f >= 40 ? 'Viram a cabeça quando você passa.' : f >= 20 ? 'De vez em quando, alguém acha que te conhece de algum lugar.' : 'Passa batido. Dá para tomar um sorvete.');
})();
