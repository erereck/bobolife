/* BoboLife — Vidas prontas que já começam dentro de um pacote da versão 16: o baralho com onze cartas a menos, a barraca herdada na feira
   e o campinho onde você perdeu o pênalti aos treze.
   CARREGAR DEPOIS de modos*.js, baralho*.js, feira*.js e treinador*.js; ANTES de ese.js.
   Nenhuma cria popup: as do meio usam a abertura de sempre (QL.capitulo), e as perguntas só aparecem quando a pessoa toca numa ação.
   G.ql: onze { v:[[carta, história, nome, gênero, ano]], a:{ id: quantas já contou } }
         barraca { de, dn, dg quem deixou · b 0 galinha 1 coruja · gl quantas no caixote · k0 e n a fila de fregueses · fi:[páginas do fiado por resolver] · ve ano da última de verdade · pa:[nome, gênero, id] }
         escolinha { cp nome do campo · t tentativas · go ano do gol · bl 1 a bola voltou } */
'use strict';
(function () {
const B = window.B, S = B && B.sys, QL = S && S.modos;
if (!QL || !QL.H || !QL.tinta || !QL.pergunta) return;
const { n, fp, mor, id } = QL.H, UI = () => B.ui, ac = QL.acao, fala = QL.fala, gx = QL.gx;
const prog = (v, m, s) => [B.clamp(v / m, 0, 1), s], qt = (k, a, b) => `${k} ${k === 1 ? a : b}`, lst = v => (Array.isArray(v) ? v : []);
const livre = G => !G.dead && !G.prison && !(B.away && B.away()), abreTela = f => () => { const v = f(); if (v) UI().push(f); };
const { r, c, p, t, g, K, bal } = QL.tinta;
const W = (bg, x) => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="100" fill="${bg}"/>${x}</svg>`;

// ======================================================================
// VINTE E NOVE CARTAS
// ======================================================================
if (S.baralho && S.baralho.vMenu && S.baralho.vBaralho && S.baralho.nome) {
  const BJ = S.baralho, ALVO = 10, cap = B.cap;
  // [como a carta sumiu, como ela volta]. {C} e {c}: a carta com artigo · {N}: quem trouxe
  const PAR = [
    ['Virou marcador de um livro, e o livro foi emprestado.', '{N} achou o livro num sebo do centro. {C} continuava na página 212, que é onde todo mundo para.'],
    ['Caiu atrás do armário. O armário é embutido.', '{N} ajudou a arrancar o armário. Atrás tinha {c}, onze meias e um recibo. As meias não faziam par nem entre si.'],
    ['Foi embora no bolso de uma visita que nem joga.', 'A visita passou vinte anos com vergonha e deixou {c} com {N}, num envelope sem nome. No verso estava escrito: “não fui eu”.'],
    ['Anotaram um telefone nela, e a carta foi embora com o telefone.', '{N} achou {c} dentro de uma carteira velha. O número ainda dava para ler. Vocês ligaram, e era uma pizzaria. A pizza estava boa.'],
    ['Calçou a geladeira no dia da mudança e ficou por lá.', '{N} levantou a geladeira com o macaco do carro. {C} estava embaixo, com a espessura de um papel de seda. Agora a geladeira balança.'],
    ['Saiu pela janela num truco gritado.', '{N} achou {c} na calha do vizinho de baixo. O vizinho mandou dizer que também ouviu o truco.'],
    ['Uma professora confiscou, no meio de uma prova de geografia.', '{N} encontrou a professora na fila do banco. {C} estava na bolsa dela, com o nome do culpado e a nota.'],
    ['O cachorro enterrou e não deixou mapa.', '{N} foi plantar uma roseira, e a pá trouxe {c}. O cachorro daquela época teria ficado furioso.'],
    ['Serviu para raspar o gelo do congelador e não voltou.', '{N} descongelou o freezer da garagem. No meio do bloco, inteira, estava a carta: {c}. Está mais nova que as outras.'],
    ['Foi dentro de uma carta de amor. A carta não teve resposta.', '{N} achou a carta de amor no meio das contas de luz. Dentro estava {c}. No fim do texto, um pedido de casamento com a letra da sua avó. Seu avô sempre jurou que nunca recebeu nada.']
  ], LEVOU = 'Está no bolso do paletó do seu bisavô. Ele levou de propósito.', SETE = 14;
  const voz = (i, k, nm) => { const x = BJ.artigo(k); return PAR[i % PAR.length][1].replace(/\{C\}/g, cap(x)).replace(/\{c\}/g, x).replace(/\{N\}/g, nm); };
  const faltam = G => lst(G.bj && G.bj.d).filter(d => d[4] <= -10), jogou = r => !!r && (r.v || 0) + (r.d || 0) > 0;
  // quem jogou sabe de uma carta; quem perdeu cinco para você lembra de mais uma
  const sabem = G => Object.keys((G.bj && G.bj.p) || {}).map(i => ({ i, r: G.bj.p[i], p: BJ.gente(i) })).filter(x => x.p && x.p.alive && !x.p.away && jogou(x.r) && ((G.ql.a || {})[x.i] || 0) < 1 + Math.floor((x.r.v || 0) / 5));
  const gestos = G => Object.keys((G.bj && G.bj.p) || {}).filter(i => { const q = B.npc(i); return q && G.bj.p[i].n != null && G.bj.p[i].n === BJ.cacoete(q); }).length;
  const vitorias = G => Object.values((G.bj && G.bj.p) || {}).reduce((s, x) => s + (x.v || 0), 0);
  const vVoltas = () => ({ title: 'As que voltaram', items: lst(B.G.ql.v).slice().reverse().map(x => ({ icon: '🃏', t: cap(BJ.nome(x[0])), s: `${x[4]}. ${voz(x[1], x[0], x[2])}` })) });
  QL.vida({
    id: 'onze', gr: 'berco', ic: '🃏', n: 'Vinte e nove cartas',
    d: 'Na sua casa todo mundo joga truco. Faltam onze cartas, e ninguém para por causa disso.',
    rg: 'No lugar das onze tem pedaço de caixa de fósforo, e todo mundo sabe de cor qual é qual. Quem senta para jogar com você às vezes sabe onde uma delas foi parar.',
    nova: G => {
      const q = G.ql, s = G.bj = G.bj && typeof G.bj === 'object' ? G.bj : { p: {}, d: [] }, us = new Set([SETE]), y0 = G.birthYear; q.v = []; q.a = {};
      const L = B.shuffle(PAR.map((x, i) => i)).map((i, k) => { let ca; do ca = B.rand(0, 39); while (us.has(ca)); us.add(ca); return [ca, k % 4 === 3 ? 2 : k % 2, y0 - 34 + k * 3 + B.rand(0, 2), PAR[i][0], -10 - i]; });
      s.d = [[SETE, 0, y0 - 41, LEVOU, -1]].concat(L);
      B.log('Na sala de espera da maternidade, a família jogou truco com vinte e nove cartas e onze pedaços de caixa. Quando você chorou, alguém pediu seis.', 'big');
    },
    itens: G => {
      const q = G.ql, a = G.me.age, f = faltam(G), d = lst(G.bj && G.bj.d), v = lst(q.v), L = [{ h: 'O baralho', r: `${40 - d.length} de 40` }];
      if (a < 5) return L.concat([{ note: 'Você ainda não alcança a mesa. De onde está, dá para ver as cartas de todo mundo, e ninguém desconfia.' }]);
      const quem = sabem(G).slice(0, 3);
      if (f.length) for (const x of quem) L.push(ac({ icon: '🔍', av: x.p, t: `Perguntar a ${n(x.p)} por uma carta`, s: ((q.a || {})[x.i] || 0) ? 'Perdeu mais umas e lembrou de outra coisa' : 'Ficou olhando para um dos remendos', dis: !livre(G), fx: () => {
        const z = B.pick(faltam(G)); if (!z) return null; const i = -10 - z[4]; q.a = q.a || {}; q.a[x.i] = (q.a[x.i] || 0) + 1; q.v = lst(q.v); q.v.push([z[0], i, n(x.p), x.p.g, G.year]); G.bj.d = G.bj.d.filter(y => y !== z); B.stat('hap', 6); B.bond(x.p, 5);
        if (q.v.length === 1) B.memory(`Trouxe de volta ${BJ.artigo(z[0])}`, '🃏', x.p.id); else if (q.v.length === ALVO) B.memory('Completou o baralho da família, menos uma', '🃏', x.p.id);
        return fala(voz(i, z[0], n(x.p)) + (q.v.length === ALVO ? ' Agora só falta o sete de copas, e esse todo mundo sabe onde está.' : ''), '🃏', 'good');
      } }));
      L.push({ icon: '🎲', t: 'Chamar alguém para a mesa', s: f.length ? (quem.length ? 'Quem joga com você acaba contando alguma coisa' : 'Alguém ainda não contou o que sabe') : 'Agora blefar ficou possível', go: true, dis: !livre(G), fn: abreTela(BJ.vMenu) });
      if (d.length) L.push({ icon: '🎴', t: 'Ver os remendos', s: d.length === 1 ? 'Só o sete de copas' : `${d.length} cartas que já são outra coisa`, go: true, fn: abreTela(BJ.vBaralho) });
      if (v.length) L.push({ icon: '📬', t: 'As que voltaram', s: qt(v.length, 'carta', 'cartas'), go: true, fn: abreTela(vVoltas) });
      if (!f.length) L.push({ note: 'O sete de copas continua sendo um pedaço de caixa. Seu bisavô levou o de verdade no bolso, para ninguém jogar sem ele.' });
      return L;
    },
    chama: G => `Baralho: ${40 - lst(G.bj && G.bj.d).length} de 40`,
    fim: G => { const k = lst(G.ql.v).length; return k >= ALVO ? 'O baralho ficou com trinta e nove cartas. A outra já estava com quem devia.' : k ? `Trouxe ${qt(k, 'carta', 'cartas')} de volta. O resto continua sendo caixa de fósforo.` : 'O baralho continua com vinte e nove cartas, e ninguém para por causa disso.'; },
    st: [
      { t: 'Trazer de volta dez das onze cartas', ok: G => lst(G.ql.v).length >= ALVO, pr: G => prog(lst(G.ql.v).length, ALVO, `${lst(G.ql.v).length} de ${ALVO} cartas`) },
      { t: 'Descobrir o gesto que entrega o blefe de duas pessoas', ok: G => gestos(G) >= 2, pr: G => prog(gestos(G), 2, `${gestos(G)} de 2, anotados na margem da caderneta`) },
      { t: 'Ganhar quinze partidas', ok: G => vitorias(G) >= 15, pr: G => prog(vitorias(G), 15, `${vitorias(G)} de 15`) }
    ]
  });
  const CT = (x, y, a, i) => `<g transform="translate(${x} ${y}) rotate(${a})">${r(-11, -17, 22, 34, '#fffdf3', 1, 3)}${i}</g>`;
  QL.arte.onze = () => W('#2f8f6b', c(80, 118, 78, '#38a37b') + r(0, 88, 160, 12, '#8a5a34', 1) +
    CT(34, 52, -20, t(0, 6, 'A', 15, '#df3e33')) + CT(55, 43, -10, p('M-9-13h18v26h-18z', '#e9b96e') + p('M-9-5h18', '', 1.6, '#b5482f') + t(0, 7, '7', 12, '#b5482f')) + CT(80, 40, 0, t(0, 6, 'K', 15)) +
    CT(105, 43, 10, p('M-9-13h18v26h-18z', '#cfe3ff') + c(0, -3, 5, '#e0a573', 1.4) + p('M-7 11Q-7 3 0 3T7 11z', '#4a90d9', 1.4)) + CT(126, 52, 20, t(0, 6, '3', 15, '#df3e33')) +
    p('M49 27l9-2M50 60l10-2M99 25l10 2', '', 3.4, '#fff3d6') + g(80, 82, 1, r(-17, -7, 34, 15, '#ffc83d', 1, 2) + p('M-17-1h34', '', 1.4) + t(0, 6, 'FÓSFOROS', 5.4)) + t(80, 17, '29 de 40', 12, '#fff3d6'));
}

// ======================================================================
// A ÚLTIMA PEÇA
// ======================================================================
{
  // o que mora no caixote. O segundo só chega depois que o primeiro acaba
  const BICHO = [['galinha', 'galinhas', '🐔'], ['coruja', 'corujas', '🦉']], PRECO = 35;
  // [ícone, a cena, [[resposta, o que acontece, quantas saem, vezes o preço, carma, humor]]]. %b bicho · %B bichos · %n quantas no caixote
  const FREG = [
    ['👵', 'Uma senhora segura a %b contra a luz, vira, sacode e pergunta: “É a última?”', [['“É a última”', 'Ela saiu abraçada com a %b. No sábado seguinte voltou, para levar a última da irmã.', 2, 1], ['“Tem mais %r no caixote”', 'Ela agradeceu a sinceridade e foi pensar. Está pensando até hoje.', 0, 0, 1], ['“Essa tem um trincado”', '“Então é de verdade”, ela disse. Levou a trincada e pagou a mais.', 1, 1.5]]],
    ['💑', 'Um casal quer duas, para fazer par. Você acabou de dizer que era a última.', [['Achar outra, por milagre', 'Você sumiu embaixo da mesa, fez barulho com umas caixas e subiu com outra %b. Eles aplaudiram.', 2, 1.2], ['Dizer que uma sozinha é mais elegante', 'Eles concordaram. No fim da rua já discutiam na casa de quem ela ia ficar.', 1, 1.1], ['Mostrar o caixote', '%n bicos olharam para cima. Os dois riram tanto que levaram três.', 3, 0.9, 1]]],
    ['😤', 'Um homem voltou com a %b da semana passada. “Era a última, você disse. A minha vizinha tem uma igual.”', [['Dizer que a da vizinha é falsa', 'Ele foi embora satisfeito e contou para a vizinha. A vizinha veio trocar a dela.', 1, 1, -1], ['Devolver o dinheiro', 'Ele não esperava por isso. Ficou sem saber onde pôr a raiva e levou a %b de volta, pagando de novo.', 0, 0, 2, 3], ['“Era a última daquela semana”', 'Ele pensou, achou justo e levou a última desta.', 1, 1]]],
    ['👧', 'Uma menina põe sete moedas na mesa, uma por uma. “É para a minha mãe.” Falta bastante.', [['“Hoje custa sete moedas”', 'Ela saiu andando devagar, com as duas mãos em volta da %b. A calçada inteira abriu caminho.', 1, 0.1, 3, 6], ['Guardar uma com o nome dela', 'Ela veio conferir a %b todo sábado. No décimo primeiro, completou o dinheiro e pediu embrulho.', 1, 1, 2, 4], ['Dizer o preço de novo', 'Ela contou as moedas outra vez, para ver se tinham aumentado. Você embrulhou a %b antes que ela acabasse.', 1, 0.1, 2, 3]]],
    ['🔎', 'Um colecionador examina a %b com lupa. “Século dezenove”, ele diz. Embaixo tem uma etiqueta com código de barras.', [['Concordar', '“Eu sabia”, ele disse, e pagou como quem sabe.', 1, 5, -2], ['Mostrar a etiqueta', 'Ele leu, guardou a lupa e pediu segredo. Levou duas.', 2, 1.5, 1], ['Perguntar o que mais ele sabe', 'Ele falou por duas horas, com datas. Juntou uma roda em volta, e a roda comprou.', 4, 1]]],
    ['🚌', 'Encostou um ônibus de excursão. São quarenta e duas pessoas, e todas querem a última peça.', [['Organizar uma fila', 'Cada um levou a última, embrulhada, em sigilo. O guia foi o único que percebeu. Pediu a dele com desconto.', 7, 1], ['Fazer um leilão', 'Onze pessoas brigaram pela última. Depois você achou a segunda última, pelo mesmo preço.', 4, 2], ['Fechar por dez minutos', 'Quando você levantou o toldo de novo, bateram palma. Saíram cinco e uma cadeira que não estava à venda.', 5, 1.1]]],
    ['📋', 'O fiscal da prefeitura quer saber se a %b tem nota.', [['Mostrar o caderno de fiado', 'Ele leu o caderno inteiro, em pé. Achou o nome da mãe numa página e pagou a conta dela.', 0, 1.6, 0, 2], ['Oferecer uma de presente', 'Ele não pode aceitar presente. Comprou uma, com nota, que ele mesmo preencheu.', 1, 1], ['“É bem de família”', 'Ele anotou “bem de família, %n unidades” e foi embora com a caneta na boca, pensando na sua família.', 0, 0]]],
    ['🌧️', 'Começou a chover. Na rua ficaram você, o toldo e um rapaz esperando a água passar.', [['Puxar assunto', 'Choveu uma hora. Ele levou uma %b para a mulher e um conselho para ele. Usou os dois no mesmo dia.', 1, 1, 1], ['Vender um guarda-chuva', 'Você não vende guarda-chuva. Vendeu o seu.', 0, 0.8], ['Ficar em silêncio', 'Foi o melhor silêncio do mês. No fim, ele comprou uma, em agradecimento.', 1, 1.2, 0, 3]]],
    ['🪧', 'A barraca da frente pôs uma placa: “Aqui, sim, é a última”.', [['Fazer uma placa maior', 'A guerra das placas durou três sábados. Terminou quando nenhuma das duas barracas aparecia mais.', 2, 1], ['Propor um acordo', 'Quem pechincha aqui você manda para lá, e quem chora lá eles mandam para cá. O lucro dobrou, e a vergonha ficou meio a meio.', 4, 1, 0, 2], ['Comprar a última deles', 'Era igual às suas. Você pôs no caixote, e agora tem uma a mais.', -1, 1]]],
    ['📱', 'Uma moça filmou a %b, escreveu “achado” e foi embora. No sábado seguinte, tinha fila.', [['Dobrar o preço', 'A fila dobrou também.', 5, 2, -1], ['Dizer que acabou', 'Foi a primeira vez que você mentiu para menos. Levaram o cartaz.', 0, 0.7], ['Vender pelo preço de sempre', 'Um senhor da fila não sabia o que estavam vendendo. Quando chegou a vez dele, levou duas, por precaução.', 5, 1, 1]]],
    ['🤝', 'Um primo que você viu duas vezes na vida apareceu e disse que metade das %B é dele.', [['Dar a metade', 'Ele olhou o caixote, pensou no frete e abriu mão. Levou uma, de lembrança, e deixou um abraço.', 1, 0, 2], ['Pedir ajuda aos sábados', 'Ele veio um sábado só. Vendeu seis, com uma história triste sobre a família que você nunca tinha ouvido.', 6, 1], ['“Só sobrou a última”', 'Ele olhou para o caixote aberto. Você também olhou. Ninguém disse nada, e ele foi almoçar.', 0, 0, -1]]],
    ['🎁', 'Um homem quer um presente para a sogra. “Uma coisa que ela não tenha.”', [['Sugerir a %b', 'Ele voltou no sábado seguinte: ela já tinha. Tinha comprado aqui. Levou outra, para fazer par.', 2, 1], ['Perguntar como é a sogra', 'Ele falou meia hora e, no fim, percebeu que gosta dela. Levou a %b e pediu cartão.', 1, 1.2, 1, 3], ['Oferecer a cadeira da barraca', 'Ele levou a cadeira. Você passou o resto do dia em pé, com o dinheiro na mão.', 0, 1.8]]]
  ];
  // o caderno: [nome na página, o que está escrito, valor, cobrar, rasgar]
  const FIADO = [
    ['Dona Eulália', '“Um pires. Paga quando casar a filha.”', 20, 'A filha casou três vezes. Dona Eulália pagou uma e disse que as outras foram à parte.', 'Você rasgou a página. No sábado apareceu um bolo na barraca, sem bilhete, com um pires embaixo.'],
    ['Carlinhos do Gás', '“Abajur. Falou que volta já.”', 60, 'Ele tinha saído para buscar o dinheiro em 1998. Voltou com o valor certo e perguntou se a oferta ainda valia.', 'Você rasgou. Ele soube e passou a buzinar duas vezes quando passa. É muito barulho para um abajur.'],
    ['Time do bairro', '“Troféu usado. Vão pagar quando ganharem um.”', 45, 'Fizeram uma vaquinha de onze pessoas. Faltaram dez centavos, e o goleiro assumiu a culpa.', 'Você rasgou. No ano seguinte eles ganharam, trocaram a plaquinha e devolveram o seu.'],
    ['Um tal de Depois', '“Relógio de parede.” O nome é esse mesmo.', 80, 'Você achou o seu Depois. Ele pagou na hora, com pressa, e reclamou que a barraca nunca dá recibo.', 'Você rasgou a página do Depois. Ficou com a impressão de que ele ia pagar.'],
    ['Professora Neide', '“Globo terrestre com um país a menos.”', 50, 'Ela pagou e descontou o país. A conta estava certa, com a prova real embaixo.', 'Você rasgou. Ela mandou a página de volta, colada com fita, com um “regular” em vermelho.'],
    ['A moça do 12', '“Rádio. É para tocar uma música só.”', 70, 'Ela trouxe o dinheiro e o rádio, para você ouvir. Era uma música bem curta.', 'Você rasgou. Desde então, todo sábado às quatro, sai uma música da janela do 12.'],
    ['Ilegível', '“ mesa, 2 cad ras, o papag io.”', 90, 'Você leu a página em voz alta na feira. Três pessoas vieram pagar. Duas não deviam nada.', 'Você rasgou. Um papagaio na barraca de aves disse “obrigado”. Pode ter sido coincidência.'],
    ['Você', '“Um pirulito e um cavalinho sem perna. Seis anos. Não cobrar.”', 5, 'Você pôs o dinheiro do pirulito na gaveta, com troco e tudo. Do cavalinho, ainda sabe onde está a perna.', 'Você não rasgou esta. Dobrou em quatro e guardou na carteira, atrás do documento.']
  ];
  const q0 = G => G.ql, B1 = G => BICHO[q0(G).b ? 1 : 0], tx = (G, s) => String(s).replace(/%n/g, Math.max(0, q0(G).gl)).replace(/%r/g, Math.max(0, q0(G).gl - 1)).replace(/%b/g, B1(G)[0]).replace(/%B/g, B1(G)[1]);
  const freg = G => FREG[(q0(G).k0 + q0(G).n * 5) % FREG.length], paga = v => { if (v > 0) B.money(B.price(v)); return v > 0 ? ` (+${B.fmt(B.price(v))})` : ''; };
  const ULT = ['🐔', 'Sobrou uma no caixote. Uma moça pega a galinha e pergunta o preço. Você diz que é a última. Ela ri: “Todo mundo fala isso aqui”.', [
    ['Mostrar o caixote vazio', 'Ela olhou o caixote, olhou para você e parou de rir. Levou a galinha com as duas mãos, e pagou sem pechinchar.', 1, 2], ['Jurar', 'Você jurou, com a mão no peito. Era a primeira vez que era verdade, e a primeira que ninguém acreditou. Ela levou assim mesmo, com desconto.', 1, 0.7], ['“Esta não está à venda”', 'Você pôs a galinha na estante de casa, de frente para a porta. Toda visita pergunta o preço.', 1, 0, 1, 6]]];
  const herdeiros = G => G.npcs.filter(x => /^(filho|neto|sobrinho|irmao|afilhado)$/.test(x.rel) && x.alive && !x.away && x.age >= 16 && x.age < G.me.age).slice(0, 5);
  let vez = null; // o freguês e a resposta, entre a pergunta e o resultado
  const atende = ult => async () => { const G = B.G, F = ult ? ULT : freg(G), i = await QL.pergunta({ icon: F[0], title: ult ? 'A última' : 'Freguês', text: tx(G, F[1]) }, F[2].map(o => tx(G, o[0]))); vez = i == null ? null : F[2][i]; return !!vez && B.G === G; };
  const resolve = ult => () => {
    const G = B.G, q = G.ql, o = vez; vez = null; if (!o) return null; const sobra = ult ? 0 : 1, sai = Math.min(o[2], Math.max(0, q.gl - sobra)); q.n++;
    let s = tx(G, o[1]); q.gl -= sai; const base = !ult && q.gl > 1 ? Math.min(q.gl - 1, B.rand(1, 2)) : 0; q.gl -= base;
    const din = paga(Math.round((Math.max(sai, o[2] ? 0 : 1) * (o[3] || 0) + base) * PRECO)); if (o[4]) B.stat('karma', o[4]); B.stat('hap', o[5] || 2);
    if (!ult) return fala(`${s}${q.gl === 1 ? ' No caixote sobrou uma. Desta vez, de verdade.' : ''}${din}`, B1(G)[2], 'good');
    if (!q.ve) { q.ve = G.year; B.memory('Vendeu a última peça, e era verdade', '🐔'); }
    q.b = 1; q.gl = 60; return fala(`${s}${din} Na segunda-feira o fornecedor ligou, todo contente. Tinha achado um caixote no fundo do depósito: sessenta corujas de louça, todas iguais.`, '🦉', 'good');
  };
  QL.vida({
    id: 'barraca', gr: 'meio', ic: '🐔', n: 'É a última peça', idade: 33, bt: 'Levantar o toldo',
    d: 'Você herdou uma barraca na feira e quarenta galinhas de louça iguais. Cada uma delas é a última.',
    rg: 'Aos 33, ficam com você três metros de calçada, um caderno de fiado e um caixote. O segredo da família é um só: todo freguês leva a última peça.',
    passado: {
      jobs: ['vendedor_loja', 'caixa_supermercado', 'auxiliar_administrativo', 'recepcionista', 'motorista_onibus'], sem: /^(bc_|mr_|cx_|wk_|md_)/,
      ano: async (a, G, h) => { if (a === 6) h.log('Você passou os sábados embaixo da mesa da barraca da família. De lá, dava para contar as galinhas. Eram sempre mais de uma.'); if (a === 14) h.log('Você vendeu a sua primeira “última peça”. Ficou com remorso até as onze, quando vendeu a segunda.', 'good'); if (a === 23) h.par(); if (a === 27) await h.casa(h.par()); if (a === 29) await h.filho(B.spouse()); if (a === 31) h.amigo(1); },
      pronto: (G, h) => {
        const q = G.ql, L = ['avo', 'tio', 'mae', 'pai'].map(k => G.npcs.find(x => x.rel === k && !x.away)).filter(Boolean); let w = L[0]; if (!w) w = B.newNpc({ rel: 'tio', g: 'f', age: 71, bond: 70 });
        q.de = w.id; q.dn = n(w); q.dg = w.g; q.gl = 40; q.b = 0; q.n = 0; q.k0 = B.rand(0, FREG.length - 1); q.fi = FIADO.map((x, i) => i);
        if (!G.job) h.emprego(['vendedor_loja', 'caixa_supermercado', 'recepcionista']); if (!G.home && !G.rent) h.aluga('Casa de vila, perto da feira', 10800); G.money = B.clamp(G.money, 1500, 40000); G.me.hap = B.clamp(G.me.hap, 50, 74);
        B.memory('Ficou com a barraca da família na feira', '🐔');
        const q1 = { avo: ['Seu avô', 'Sua avó'], tio: ['Seu tio', 'Sua tia'], mae: ['Sua mãe', 'Sua mãe'], pai: ['Seu pai', 'Seu pai'] }[w.rel] || ['Seu tio', 'Sua tia'], Q = q1[w.g === 'f' ? 1 : 0];
        B.log(mor(w) ? `${Q} ${/^(avo|tio)$/.test(w.rel) ? n(w) + ' ' : ''}se aposentou da feira e deixou a barraca com você. Entregou o avental, o caderno e o caixote, e disse: “É a última vez que eu falo isso”.` : `A barraca que era de ${n(w)} ficou com você. A família dividiu o resto. O caixote ninguém quis contar.`, 'big');
      }
    },
    abre: G => { const q = G.ql; QL.capitulo(QL.def('barraca'), `Sábado, cinco da manhã. O toldo está dobrado do jeito que ${q.dn} deixou. Embaixo da mesa tem um caixote com quarenta galinhas de louça, todas iguais, e um cartaz escrito à mão: “É a última”. O cartaz está bem gasto.`, [
      { t: 'Pôr uma galinha na mesa e esconder o resto', fx: () => { B.stat('hap', 5); return { t: 'Você pôs a galinha no centro, de perfil. Em dez minutos, uma mulher perguntou se era a última. Você ouviu a sua própria voz responder. Saiu igualzinha à da família.', c: 'good', icon: '🐔' }; } },
      { t: 'Pôr todas na mesa', fx: () => { B.stat('karma', 2); return { t: 'Você enfileirou as quarenta. As pessoas passaram depressa, olhando para o chão. Às nove, você escondeu trinta e nove.', icon: '🐔' }; } }
    ]); },
    itens: G => {
      const q = G.ql, fi = lst(q.fi), F = FIADO[fi[0]], H = q.ve && !q.pa && G.me.age >= 45 ? herdeiros(G) : [], ult = q.gl <= 1 && !q.b, L = [{ h: 'A barraca', r: qt(q.gl, B1(G)[0], B1(G)[1]) }];
      if (q.gl <= 1 && q.b) q.gl = 30;
      if (q.pa) L.push(ac({ icon: '🧺', t: `Passar na barraca de ${q.pa[0]}`, s: B.g('Como freguês', 'Como freguesa'), dis: !livre(G), k: 'bar', cheio: 'Por este ano, já chega de coruja', fx: () => { B.stat('hap', 5); const w = id(q.pa[2]); if (w) B.bond(w, 4); return fala(fp('barF', [`${q.pa[0]} disse que era a última. Você fez cara de quem acredita e pagou.`, `Você quis dar um palpite no preço. ${q.pa[0]} disse que freguês fica do lado de lá da mesa.`, `De longe, você ouviu ${q.pa[0]} dizer “é a última”. Saiu com a pausa no lugar certo.`, `Você contou as corujas por baixo da mesa. ${q.pa[0]} viu, e empurrou o caixote com o pé.`]), '🦉', 'good', { nolog: true }); } }));
      else L.push(ac({ icon: B1(G)[2], t: ult ? 'Vender a última, de verdade' : 'Abrir a barraca', s: ult ? 'Ninguém vai acreditar' : `É a última. Tem mais ${q.gl - 1} no caixote`, hot: ult, dis: !livre(G), k: 'bar', cheio: 'O sábado bom deste ano já foi', antes: atende(ult), fx: resolve(ult) }));
      if (F) { let i = null; L.push(ac({ icon: '📒', t: `Fiado: ${F[0]}`, s: F[1], dis: !livre(G), k: 'fia', cheio: 'Uma página por ano. É o costume', antes: async () => { i = await QL.pergunta({ icon: '📒', title: F[0], text: `A página diz: ${F[1]}` }, F[0] === 'Você' ? ['Pagar', 'Guardar a página'] : ['Cobrar', 'Rasgar a página']); return i != null; }, fx: () => {
        const eu = F[0] === 'Você'; q.fi = lst(q.fi).slice(1); let d = ''; if (i === 0 && !eu) d = paga(F[2]); else if (i === 0) B.money(-Math.min(Math.max(0, G.money), B.price(F[2]))); else B.stat('karma', 2); B.stat('hap', eu ? 8 : 3); if (!q.fi.length) B.memory('Fechou o caderno de fiado da família', '📒'); return fala(F[i === 0 ? 3 : 4] + d, '📒', 'good');
      } })); } else L.push({ note: 'O caderno de fiado acabou. Ficou na gaveta, para quem quiser ler.' });
      if (H.length) { let w = null; L.push(ac({ icon: '🔑', t: 'Passar a barraca adiante', s: 'O avental tem três nós, e um é seu', dis: !livre(G), antes: async () => { const i = await QL.pergunta({ icon: '🔑', title: 'Para quem?', text: 'Quem ficar leva o avental, o cartaz e o caixote.' }, H.map(x => `${B.first(x)}, ${B.anos(x.age)}`)); w = i == null ? null : H[i]; return !!w; }, fx: () => { if (!w) return null; q.pa = [n(w), w.g, w.id]; B.bond(w, 14); B.stat('hap', 10); B.memory(`Passou a barraca para ${n(w)}`, '🔑', w.id); return fala(`Você entregou o avental a ${n(w)} e ensinou o segredo da família, em voz baixa. ${n(w)} disse que já sabia desde os seis anos. Dava para contar as galinhas embaixo da mesa.`, '🔑', 'good'); } })); }
      return L;
    },
    chama: G => (G.ql.pa ? `Freguês de ${G.ql.pa[0]}`.replace('Freguês', B.g('Freguês', 'Freguesa')) : G.ql.gl === 1 ? 'Sobrou uma, de verdade' : `É a última (tem mais ${Math.max(0, G.ql.gl - 1)})`),
    fim: G => (G.ql.pa ? `A barraca ficou com ${G.ql.pa[0]}. O cartaz é o mesmo.` : G.ql.ve ? `Vendeu a última peça em ${G.ql.ve}. Era verdade.` : `Ficaram ${qt(G.ql.gl, 'galinha', 'galinhas')} no caixote. Cada uma era a última.`),
    st: [
      { t: 'Vender a última peça, e ser verdade', ok: G => !!G.ql.ve, pr: G => prog(40 - Math.min(40, G.ql.gl), 40, G.ql.gl === 1 ? 'Falta uma' : `Ainda tem ${G.ql.gl} no caixote`) },
      { t: 'Fechar o caderno de fiado', ok: G => Array.isArray(G.ql.fi) && !G.ql.fi.length, pr: G => prog(FIADO.length - lst(G.ql.fi).length, FIADO.length, `${FIADO.length - lst(G.ql.fi).length} de ${FIADO.length} páginas`) },
      { t: 'Passar a barraca para alguém da família', ok: G => !!G.ql.pa, pr: G => (G.ql.ve ? [0.6, G.me.age < 45 ? 'Ainda é cedo. O avental serve' : 'Falta escolher quem'] : [0.1, 'Antes, falta vender a última']) }
    ]
  });
  const GAL = (x, y, s, f) => g(x, y, s, p('M-13 2Q-17-6-12-12Q-10-4-3-4Q2-4 4-12Q6-18 11-16Q15-14 13-8Q14 8 0 9Q-10 9-13 2z', f || '#fffdf3', 1) + p('M8-16Q7-21 10-20Q12-23 14-19Q16-18 13-14z', '#df3e33', 1.4) + p('M14-12l5 2-5 2z', '#ff8c42', 1.4) + c(10.500, -12.500, 1.300, K) + p('M-6 1Q-1 5 5 0', '', 1.600, '#4a90d9') + p('M-7 9h14l2 4H-9z', '#4a90d9', 1.400));
  QL.arte.barraca = () => W('#bfe6f2', r(0, 84, 160, 16, '#c9c3b4') + p('M0 84h160', '', 1) + r(16, 24, 4, 62, '#8a5a34', 1) + r(140, 24, 4, 62, '#8a5a34', 1) + p('M8 26L18 8H142L152 26z', '#df3e33', 1) + p('M32 26L38 8H56L52 26zM74 26V8H90L92 26zM114 26L108 8H126L134 26z', '#fff3d6') + p('M8 26Q17 34 26 26Q35 34 44 26Q53 34 62 26Q71 34 80 26Q89 34 98 26Q107 34 116 26Q125 34 134 26Q143 34 152 26', '#fff3d6', 1) +
    r(12, 60, 136, 9, '#c98a52', 1, 2) + r(18, 69, 124, 17, '#f4c430', 1) + GAL(80, 46, 1.150) + g(121, 48, 1, r(-19, -9, 38, 19, '#fffdf3', 1, 2) + t(0, -1, 'É A', 7) + t(0, 7, 'ÚLTIMA', 7.500, '#df3e33')) + [28, 46, 64, 82, 100, 118, 134].map((x, i) => GAL(x, 92 + (i % 2) * 2, 0.62, i % 3 ? '#fffdf3' : '#ffeccb')).join(''));
}

// ======================================================================
// AQUELE PÊNALTI
// ======================================================================
if (S.treinador && S.treinador.v && S.treinador.item && S.treinador.view && S.treinador.X && S.treinador.X.CAMPO) {
  const TD = S.treinador, tac = G => { const v = TD.v(G); return lst(G.td && G.td.h).reduce((s, h) => s + (h[3] || 0), 0) + ((v && v.tc) || 0); };
  const voltou = G => lst(G.td && G.td.ml).find(m => m && m[5]), goleiro = G => { const e = lst(G.td && G.td.e)[0]; return e && TD.v(G) && TD.v(G).t === -2 ? e[0] : ''; };
  const CANTO = [
    ['No canto esquerdo', ['A bola foi no canto esquerdo. Do lado de fora.', 'Você bateu no canto esquerdo, com categoria. %G já estava lá, amarrando a chuteira.', 'Na trave. A trave é de ferro, e o bairro inteiro ficou sabendo.']],
    ['No canto direito', ['Você olhou para o esquerdo e bateu no direito. A bola também olhou para o esquerdo.', 'A bola quicou num morrinho que não existia em %A. Ou existia, e explicaria muita coisa.', 'No canto direito, rasteira. %G defendeu com o pé e pediu desculpa.']],
    ['No meio, com força', ['No meio, com toda a força. %G não se mexeu, por medo, e foi o suficiente.', 'Subiu. Passou por cima do travessão, do muro e de uma roupa no varal. A vizinha guardou esta também.', 'Você escorregou na hora do chute. A bola andou quatro metros e parou para pensar.']]
  ], GOL = ['A bola entrou devagar, quase pedindo licença. A torcida era um cachorro, e ele estava de costas. Você deu a volta no campo assim mesmo.', 'Entrou. %G buscou a bola no fundo da rede e disse: “Era só isso?”. Era.', 'Gol. Onze crianças correram e pularam em cima de você, sem saber muito bem por quê. As suas costas vão lembrar.'];
  QL.vida({
    id: 'escolinha', gr: 'meio', ic: '🥅', n: 'Aquele pênalti', idade: 31, bt: 'Pisar no campo',
    d: 'Aos treze, você chutou a final do sub-13 por cima do muro. Agora quem treina o time é você.',
    rg: 'Aos 31, você assume o time de crianças do campinho onde perdeu aquele pênalti. O campo é o mesmo, a trave é a mesma, e a vizinha do muro também.',
    passado: {
      jobs: ['auxiliar_administrativo', 'vendedor_loja', 'motorista_onibus', 'mecanico', 'recepcionista'], sem: /^(td_|ft_|fb_|cx_|wk_|md_)/,
      ano: async (a, G, h) => {
        const q = G.ql; if (!q.cp) q.cp = B.pick(TD.X.CAMPO);
        if (a === 11) h.log(`Você entrou para o sub-13 ${q.cp}. Na lateral, porque sobrou.`, 'good');
        if (a === 13) { q.y = G.year; h.log('Final do campeonato do bairro, último pênalti. Você bateu bem, só que muito. A bola passou por cima do muro da vizinha e não voltou.', 'bad'); B.memory('Perdeu o pênalti da final do sub-13', '🥅'); }
        if (a === 14) h.log('Na padaria, ainda perguntavam do pênalti. Você passou a comprar pão em outra rua.'); if (a === 24) h.par();
      },
      pronto: (G, h) => {
        const q = G.ql, y = G.year; q.cp = q.cp || TD.X.CAMPO[0]; q.y = q.y || y - 18; q.t = 0;
        if (!G.job) h.emprego(['auxiliar_administrativo', 'vendedor_loja', 'recepcionista']); if (!G.home && !G.rent) h.aluga('Sobrado perto do campinho', 10800);
        delete G.td; const v = { k: 'tec', y0: y, y: y - 1, an: 0, tit: 0, pr: 14, gr: 55, cid: 'e:Sub-13 ' + q.cp, t: -2, cy: y, i: 0, sm: 0, cv: null, ct: G.country };
        G.td = { cd: [], ml: [], h: [], fi: [], v, f1: 1, f: G.me.g, of: null, o: null, u: null }; G.money = B.clamp(G.money, 1500, 40000); G.me.hap = B.clamp(G.me.hap, 46, 70);
        B.memory(gx(`Virou {técnico|técnica} do Sub-13 ${q.cp}`), '📋');
        B.log(`O sub-13 ${q.cp} ficou sem ninguém no banco, e uma mãe lembrou de você. Ela disse que era pela experiência. Depois disse o ano: ${q.y}.`, 'big');
      }
    },
    abre: G => { const q = G.ql; QL.capitulo(QL.def('escolinha'), `O portão ainda abre do mesmo jeito: com um chute embaixo. Onze crianças param e olham para você. A menor cochicha uma coisa para a maior, e a maior pergunta: “É verdade que foi você, em ${q.y}?”. A marca do pênalti está recém-pintada.`, [
      { t: '“Fui eu”', fx: () => { B.stat('karma', 2); B.stat('hap', 4); return { t: 'Fez-se um silêncio de campo inteiro. Aí a menor disse: “O meu irmão chutou o dele para dentro do rio”. Ficou tudo bem. O time e o treino ficam em Carreira, a qualquer hora.', c: 'good', icon: '🥅' }; } },
      { t: '“Ventou”', fx: () => { B.stat('hap', 3); return { t: 'As onze olharam para o céu ao mesmo tempo. “Vento existe”, disse a maior, com pena. O time e o treino ficam em Carreira, a qualquer hora.', icon: '🍃' }; } }
    ]); },
    itens: G => {
      const q = G.ql, a = G.me.age, L = [{ h: 'O time e a marca' }, Object.assign({}, TD.item(G), { go: true })]; let i = null;
      const fala2 = s => s.replace(/%G/g, goleiro(G) || 'Uma criança do bairro').replace(/%A/g, q.y);
      if (!q.go) L.push(ac({ icon: '🥅', t: q.t ? 'Bater de novo aquele pênalti' : 'Bater aquele pênalti', s: q.t ? `${qt(q.t, 'tentativa', 'tentativas')} depois de ${q.y}` : `Está esperando desde ${q.y}`, dis: !livre(G), k: 'pen', cheio: 'A perna pediu para ser no ano que vem', antes: async () => { i = await QL.pergunta({ icon: '🥅', title: 'A mesma marca', text: q.t > 3 ? 'Alguém do sub-13 já foi para o gol sem você pedir. A trave também conhece você.' : 'O campo está vazio, fora uma criança que se ofereceu para o gol. Onze passos. Você já contou.' }, CANTO.map(x => x[0])); return i != null; }, fx: () => {
        q.t = (q.t || 0) + 1; if (q.t > 1 && B.chance(0.08 + q.t * 0.07)) { q.go = G.year; B.stat('hap', 14); B.memory(`Fez o gol que faltava, com ${B.anos(G.year - q.y)} de atraso`, '🥅'); B.confetti(50); return fala(fala2(B.pick(GOL)), '⚽', 'good big'); }
        B.stat('hap', 2); return fala(fala2(fp('pen' + i, CANTO[i][1])), '🥅', '', { nolog: true });
      } }));
      else if (!q.bl) L.push(ac({ icon: '🏐', t: 'Tocar a campainha da vizinha do muro', s: `Uma bola, de ${q.y}`, dis: !livre(G), fx: () => { q.bl = 1; B.stat('hap', 9); B.memory('Pegou a bola de volta com a vizinha do muro', '🏐'); return fala(`A vizinha abriu a porta antes da campainha terminar. “Demorou”, ela disse. A bola estava no corredor, em cima de um banquinho, cheia. Ela enchia todo ano, por via das dúvidas.`, '🏐', 'good'); } }));
      else L.push({ note: `A bola de ${q.y} mora na sua estante. No campo, ela não entra mais. Já fez o que tinha que fazer.` });
      const m = voltou(G); if (m) L.push({ icon: '🌱', t: `${m[0]} voltou, em ${m[5]}`, s: `Tinha ${B.anos(m[3] - m[2])} quando entrou no time` });
      if (a > 78 && !q.go) L.push({ note: 'Dá para bater andando. Ninguém marca o tempo.' });
      return L;
    },
    chama: G => (G.ql.go ? `Gol, com ${B.anos(G.ql.go - G.ql.y)} de atraso` : `Pênalti de ${G.ql.y}: ${G.ql.t ? qt(G.ql.t, 'tentativa', 'tentativas') : 'em aberto'}`),
    fim: G => (G.ql.go ? `O pênalti de ${G.ql.y} entrou em ${G.ql.go}.` : `O pênalti de ${G.ql.y} continua em aberto. A marca foi repintada.`),
    st: [
      { t: 'Converter aquele pênalti', ok: G => !!G.ql.go, pr: G => (G.ql.t ? [Math.min(0.9, G.ql.t / 9), `${qt(G.ql.t, 'tentativa', 'tentativas')}. O pé está esquentando`] : [0, 'A marca está pintada']) },
      { t: 'Levantar uma taça do banco de reservas', ok: G => tac(G) > 0, pr: G => [0.2, G.td && G.td.u && G.td.u.n ? `No último campeonato: ${G.td.u.n}º lugar` : 'O campeonato começa em Carreira'] },
      { t: 'Reencontrar, já crescida, uma criança do seu time', ok: G => !!voltou(G), pr: G => { const m = lst(G.td && G.td.ml)[0]; return m ? prog(G.year - m[2], 28, `${m[0]} já tem ${B.anos(G.year - m[2])}`) : [0, 'Elas ainda estão procurando o meião']; } }
    ]
  });
  QL.arte.escolinha = () => W('#8fd3f4', c(134, 20, 9, '#ffe08a') + r(0, 30, 160, 26, '#c98a52') + [0, 1, 2].map(i => p(`M0 ${38 + i * 7}h160`, '', 1.200, '#a86f3c')).join('') + p('M0 30h160', '', 1) + r(0, 56, 160, 44, '#5fae57') + p('M0 56h160', '', 1) +
    p('M34 76V26H126V76', '', 6) + p('M34 76V26H126V76', '', 3, '#fff') + [46, 58, 70, 82, 94, 106, 116].map(x => p(`M${x} 28V72`, '', 0.900, '#ffffffaa')).join('') + [38, 50, 62].map(y => p(`M36 ${y}H124`, '', 0.900, '#ffffffaa')).join('') +
    g(80, 60, 0.620, p('M-13 34V16Q-13 8 0 8T13 16V34z', '#ffc83d', 1) + p('M-12 14L-28 0M12 14L28 0', '', 5, '#a9683f') + c(0, -3, 11.500, '#a9683f', 1) + p('M-11-4Q-12-15 0-15T11-4Q5-8 0-8T-11-4z', '#1e1b2e', 1) + c(-4, -1, 1.500, K) + c(4, -1, 1.500, K) + c(0, 5, 2, K)) +
    p('M80 90Q96 40 128 8', '', 1.800, '#fff') + g(131, 6, 1, c(0, 0, 6, '#fff', 1) + p('M-2-2l2-2 2 2-1 3h-2z', K)) + r(76, 88, 8, 3, '#fff') + bal(8, 6, 44, 17, 'ventou', 9));
}
})();
