/* BoboLife — irmaos_txt: as cenas de irmão da vida inteira (motor e sinais do texto em irmaos.js)
   E(chave, {...}) abre um fio; V(chave, n, {...}) é o capítulo n. c = contexto, z = o que ficou guardado, G = a vida.
   g: 'd' dívida (uma por vida) · 'r' rumo do irmão · v: anos até o próximo capítulo · x1: serve à distância · pt: só com o irmão por perto · pr: serve o primo da vaga
   pa: [de, até] idade do irmão · mt: vale com ele morto (c.mt) · fora: vale com ele sumido · so: sem irmão na cena · s: monta o contexto (gd vai para o save)
   Opção: [rótulo, efeito, resposta, { v: guarda, $: preço, q: condição, f: a mais, fim: acaba aqui, mem: lembrança }]. Nunca reordenar. */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
B.sys.irmaosTxt = (E, V, H) => {
const { P, some, volta, muda, regressa, cargo, paisMortos, orfao, temPais, qual } = H, v2 = qual('v', 2), mt = qual('mt'), lg = qual('lg'), ma = qual('ma');

// ---------- DÍVIDAS ----------
E('sexta', { g: 'd', i: '💸', t: 'Te pago na sexta', dx: 'O empréstimo até sexta', min: 15, max: 27, v: [5, 9], x1: 1, pr: 1, pa: [14, 120], se: G => B.cash() >= P(300), s: () => ({ D: P(300), gd: { D: P(300) } }),
  x: '%N pediu %D emprestados. “Te pago na sexta.” Você devia ter perguntado qual.', o: [
  ['Emprestar', 'h1 b7', '%N agradeceu com um abraço tão comprido que você já sentiu que era o pagamento.', { v: 1, $: 300 }],
  ['Emprestar metade', 'h1 b3', '%N contou as notas e avisou que, sendo metade, só metade vencia na sexta.', { v: 1, $: 150, f: c => { c.gd.D = P(150); } }],
  ['Dizer que está sem', 'h-1 b-4', 'Você disse que estava sem. Na mesma noite %N viu você pagar uma pizza. Ninguém falou nada. Ficou anotado.', { v: 2 }]
] });
V('sexta', 2, { i: '👟', t: v2('A pizza', 'Sexta-feira'), dx: v2('A pizza que %N não esquece', 'O tênis novo de %N'), v: [9, 15],
  x: v2('Na mesa, para todo mundo ouvir, %N contou a história da pizza de %y. Na versão nova era de camarão.', '%N apareceu de tênis novo e perguntou se você queria ver de perto. É sexta-feira. A sua é a de %y.'), o: [
  [v2('Dizer que era de muçarela', 'Cobrar'), 'h1 b-4', v2('“Então tinha pizza”, disse %N. A mesa inteira olhou para você.', '“Caramba, eu ia te falar disso!”, disse %N, e foi a primeira pessoa da história a se ofender com a própria dívida.')],
  [v2('Pedir desculpa', 'Elogiar o tênis'), 'h1 b4', v2('“Que pizza?”, disse %N, com o sorriso mais falso da família.', '%N disse que tinha sido uma pechincha e falou o preço. Era exatamente a dívida.')]
] });
V('sexta', 3, { i: '🧾', t: 'O acerto de contas', dx: 'As contas de %N', v: [12, 24], x: (c, z) => `%N chegou com um papel. Somou ${z.v === 2 ? 'a pizza' : 'os %D'}, tirou o presente de casamento de um primo, duas caronas e um cachorro-quente. Pela conta %d, quem deve é você: ${B.fmt(P(11))}.`, o: [
  ['Pagar', 'h4 b6', 'Você pagou com uma nota só. %N não tinha troco. “Sexta”, disse.', { $: 20 }],
  ['Rasgar o papel', 'h5 b5', '%N tirou do bolso a cópia.']
] });
V('sexta', 4, { min: 58, i: '✉️', t: 'Sexta-feira, seis da tarde', dx: 'O dia em que %N pagou', x: v2('Tocaram a campainha. Era %N, com uma pizza inteira e dois pratos. “Agora você não pode dizer que está sem.”', 'Tocaram a campainha. Era %N, com um envelope. Dentro, %D em notas passadas a ferro. “Eu falei sexta.”'), o: [
  [v2('Comer em pé, na cozinha', 'Contar as notas na frente {dele|dela}'), 'h10 b12', v2('No último pedaço ninguém quis ceder. Ele ficou na caixa até segunda.', 'Faltavam dez. “Sexta”, disse %N.'), { f: (c, z) => { if (z.v !== 2) B.money(Math.max(0, z.D - 10)); }, mem: v2('%N trouxe a pizza de %y', '%N pagou a dívida de %y, numa sexta') }],
  [v2('Dizer que pizza prescreve', 'Recusar'), 'h9 b10', v2('“Pizza não prescreve”, disse %N, já entrando.', '%N tentou o seu bolso, a caixa de correio e a fruteira. Você só achou o envelope em março, embaixo de uma banana.')]
] });

E('culpa', { g: 'd', i: '🪟', t: 'Fui eu', dx: 'A janela quebrada', min: 7, max: 14, v: [9, 14], pa: [5, 18],
  x: 'A bola atravessou a janela da sala. Quando %m chegou, %N disse: “Fui eu.” Tinha sido você.', o: [
  ['Deixar assim', 'h2 k-2 b2', '%N ficou um mês sem televisão. Você sentou do lado %d, [virado|virada] para a parede, em solidariedade. No oitavo dia voltou a ver desenho.', { v: 1 }],
  ['Confessar', 'k4 b9 h1', 'Ficaram <os dois|as duas> de castigo: você pela janela, %N pela mentira. Foram os trinta dias mais divertidos do ano.', { v: 2 }],
  ['Perguntar quanto isso custa', 'h2 b4', '“Você vai ver”, disse %N. Não disse quando.', { v: 1 }]
] });
V('culpa', 2, { pa: [17, 120], i: '🚪', t: 'Lembra da janela?', dx: 'O portão amassado', v: [15, 26], x1: 1, se: temPais, x: 'Duas da manhã, telefone. %N amassou o portão da garagem, e %m quer saber quem foi. “Lembra da janela?”', o: [
  ['Dizer que foi você', 'h1 b12 k2', v2('“Fui eu”, você disse. %M suspirou e pôs <os dois|as duas> de castigo, por hábito.', '“Fui eu”, você disse. %M respondeu que a janela também estava nessa conta. Sempre soube.')],
  ['Dizer que a dívida prescreveu', 'h-1 b-7', '%N assumiu tudo de novo. Agora são duas. Com juros, %e calcula em cinco.'],
  ['Pôr a culpa no vento', 'h5 b7', '%M perguntou se era o mesmo vento da bola.']
] });
V('culpa', 3, { i: '🥂', t: 'O cotovelo', dx: 'A taça quebrada', min: 34, v: [14, 24], x: 'Festa na casa de gente fina. Quebrou uma taça. Silêncio. Foi o cotovelo de %N, que agora está olhando para você.', o: [
  ['“Fui eu”', 'h5 b11', 'O dono da casa disse que imagina, acontece. No carro, %N contou nos dedos: “Faltam três.”'],
  ['Culpar o cachorro', 'h7 b7', 'A casa não tinha cachorro. A discussão sobre isso salvou <vocês dois|vocês duas>.']
] });
V('culpa', 4, { min: 60, i: '⚽', t: 'A história da janela', dx: 'A janela de %y0', x: '%N está contando a história da janela para as crianças da família. Na versão %d, foi %e quem chutou.', o: [
  [v2('Confessar de novo', 'Confessar, finalmente'), 'h9 b11', '“Fui eu”, você disse. Ninguém acreditou. %N pediu às crianças que respeitassem a sua idade.', { mem: 'Confessou a janela de %y0. Ninguém acreditou' }],
  ['Deixar a história assim', 'h7 b11', 'No fim, %N passou o pudim para você primeiro. Pelas suas contas, com isso ficou quite.'],
  ['Pedir a bola de volta', 'h10 b11', '%N foi até o armário e trouxe a bola. Murcha, com um caquinho de vidro ainda preso na costura.', { mem: '%N devolveu a bola de %y0' }]
] });

E('contou', { g: 'd', i: '🤐', t: 'Alguém contou', dx: 'A sua falta na escola', min: 9, max: 15, v: [8, 14], pa: [6, 19],
  x: 'Você faltou na escola para ver um campeonato de ioiô na praça. Quando chegou em casa, %m já sabia até o placar. Só %N sabia.', o: [
  ['Contar uma %d também', 'h2 b-3', 'Você contou quem comeu a tampa do bolo em março. Às sete da noite estavam <os dois|as duas> de castigo no mesmo quarto, com assunto de sobra.', { v: 1 }],
  ['Parar de falar com %e', 'h-2 b-5', 'Foram nove dias. No décimo, %N passou um desenho por baixo da porta: duas pessoas numa cadeia. Estava bem feito.', { v: 2 }],
  ['Cobrar em segredos', 'h4 b3', 'Ficou acertado: três segredos %d, quando você quisesse. Você gastou o primeiro na hora. Era sobre o hamster.', { v: 3 }]
] });
V('contou', 2, { pa: [16, 120], i: '🍴', t: 'O faqueiro', dx: 'O faqueiro de prata', v: [14, 24], se: temPais, x: '%N vendeu o faqueiro de prata que %m guarda para uma ocasião. Você é a única pessoa que sabe. “Você não vai contar”, disse %e, sem ponto de interrogação.', o: [
  ['Guardar o segredo', 'h2 b11', 'Você guardou. Toda vez que %m fala em “uma ocasião”, vocês <dois|duas> tossem.'],
  ['Contar', 'h4 b-6', 'Você contou. %M ficou um tempo em silêncio e disse que o verdadeiro já tinha sido vendido fazia anos. %N vendeu o de lata.']
] });
V('contou', 3, { i: '⛽', t: 'Quem esqueceu a tia Cleusa', dx: 'A tia no posto de gasolina', min: 32, v: [14, 24], x: 'Almoço de família. Perguntaram, na frente de todos, quem foi que esqueceu a tia Cleusa no posto de gasolina. Foi %N. %E está estudando o próprio prato.', o: [
  ['Não contar', 'h3 b10', 'Você disse que não lembrava. Ao passar, %N pôs a mão no seu ombro. Pesava uns quatro quilos.'],
  ['Contar', 'h6 b-5', 'A mesa riu por dez minutos. A tia Cleusa, não. Ela agora viaja com um apito.'],
  ['Dizer que foram vocês <dois|duas>', 'h7 b9', 'A tia Cleusa esperava havia anos por um culpado e ganhou <dois|duas>. Perdoou um de cada vez, com calma.']
] });
V('contou', 4, { min: 60, i: '🗣️', t: 'Preciso te contar uma coisa', dx: 'A confissão de %N', x1: 1, x: '%N pediu para conversar a sério. “Fui eu que contei em casa, em %y0. Do ioiô.” Você sabe disso há %A.', o: [
  ['Fingir surpresa', 'h9 b12', '“Não acredito”, você disse, com a mão no peito. %N ficou tão {aliviado|aliviada} que pediu sobremesa.', { mem: '%N confessou o caso do ioiô. Você fingiu surpresa' }],
  ['Confessar o resto', 'h10 b12', 'Você contou do cofrinho, do hamster e da bicicleta. %N ouviu de olhos fechados e disse: “Da bicicleta eu sabia.”']
] });

// ---------- RUMOS: a vida do irmão anda sozinha ----------
E('ralo', { g: 'r', i: '💼', t: 'Todo mundo tem ralo', dx: 'O negócio de %N', min: 23, max: 58, v: [6, 10], x1: 1, pr: 1, pa: [25, 50], p: p => !/Aposent/.test(p.job || ''),
  x: '%N largou o emprego para vender tampa de ralo. “Todo mundo tem ralo”, disse, e abriu uma pasta.', o: [
  ['Pôr dinheiro', 'h2 b9', 'Você entrou com um pedaço. Recebeu um contrato, uma tampa e um boné.', { v: 1, $: 2000, f: c => cargo(c.p, 'Empresário', 'Empresária') }],
  ['Dizer que é loucura', 'b-5', '“Anota o que você falou”, disse %N. Você não anotou. %E, sim.', { v: 2, f: c => cargo(c.p, 'Empresário', 'Empresária') }],
  ['Comprar uma', 'h2 b4', 'A tampa é muito boa. Isso deixou você [preocupado|preocupada].', { v: 3, $: 30, f: c => cargo(c.p, 'Empresário', 'Empresária') }]
] });
V('ralo', 2, { i: '🫒', t: 'O almoço das azeitonas', dx: 'A casa nova de %N', v: [8, 15], x: 'Deu certo. %N vendeu quatro milhões de tampas de ralo e agora tem um portão que fala e uma pessoa contratada só para as azeitonas. Convidou você para almoçar.', o: [
  [(c, z) => (z.v === 1 ? 'Perguntar da sua parte' : z.v === 2 ? 'Perguntar se ficou mágoa' : 'Pedir desconto na próxima tampa'), 'h7 b3', (c, z) => (z.v === 1 ? 'A sua parte estava numa planilha, certinha: ' + B.fmt(P(14000)) + '. Descontaram o boné.' : z.v === 2 ? 'A sua frase está emoldurada no escritório, com nome e data. As visitas tiram foto.' : '%N deu dez por cento, com nota fiscal. Família é família.'), { f: (c, z) => { if (z.v === 1) B.earn(P(14000)); } }],
  ['Ir embora cedo', 'h1 b-3', 'O portão perguntou: “Já vai?” Foi o melhor momento da tarde.']
] });
V('ralo', 3, { i: '🏚️', t: 'Do tempo da bobagem', dx: 'A herança do ralo', x: '%N vendeu tudo. Mora numa casa de dois cômodos com um ralo só e diz que dorme melhor. Quer dar a você uma coisa do tempo da bobagem.', o: [
  ['O portão', 'h9 b6', 'Você instalou o portão que fala. Toda noite ele ainda dá boa-noite para %N.', { mem: 'Herdou de %N um portão que fala' }],
  ['A pasta', 'h7 b11', 'Só tinha um desenho de ralo, uma conta de luz e, na contracapa, a lápis: “se der errado, ligar para %V”.']
] });

E('quarto', { g: 'r', i: '📦', t: 'Até se ajeitar', dx: 'A volta de %N para casa', min: 24, max: 62, v: [4, 8], x1: 1, se: G => B.parents().some(p => !p.away && p.age <= 84 && !B.moraCom(p)), pa: [32, 54], p: p => !p.married,
  s: (G, p) => { regressa(G, p); return {}; },
  x: '%N voltou a morar com %m “até se ajeitar”. Levou três caixas, uma bicicleta e um aquário sem peixe.', o: [
  ['Ajudar com as caixas', 'h3 b7', 'O quarto estava igual: o mesmo pôster, a mesma cama. %N deitou, e os pés ficaram para fora.'],
  ['Perguntar até quando', 'b-3', '“Março”, disse %N. Ninguém perguntou de que ano.'],
  ['Ligar para %m', 'h3', '%M disse que era uma preocupação, um peso, uma despesa. No fundo dava para ouvir a batedeira.']
] });
V('quarto', 2, { i: '🕚', t: 'Chegou março', dx: 'Quem manda na casa', v: [3, 6], se: temPais, x: 'Chegou março. É o quinto. Agora %m tem hora para voltar para casa, e quem fica acordad{o|a} no sofá é %N.', o: [
  ['Defender %N', 'h3 b7', '%N mostrou a tabela dos remédios, colorida, com horário. Era a primeira tabela que alguém cumpria naquela casa.'],
  ['Ficar para o jantar', 'h7 b6', 'Três pratos e três opiniões sobre o sal. Você dormiu no sofá e acordou com um cobertor. Ninguém assumiu.']
] });
V('quarto', 3, { i: '🐠', t: 'A casa ficou grande', dx: 'O aquário de %N', se: orfao, x: 'Faz tempo que %N mora sozinh{o|a} na casa da família. Tem três quartos à disposição e continua dormindo no pequeno.', o: [
  ['Sugerir o quarto grande', 'h2 b5', '“Aquele é %tp”, disse %N, no presente.'],
  ['Dormir lá uma noite', 'h6 b11', 'Você ficou num colchão no chão do quarto pequeno, como visita de primo. Conversaram até alguém dizer “chega, amanhã tem aula”.'],
  ['Perguntar do aquário', 'h8 b7', 'O aquário tem peixe. Chama-se Março.', { mem: 'Conheceu Março, o peixe de %N' }]
] });

E('some', { g: 'r', i: '🪴', t: 'Rega a samambaia', dx: 'O bilhete de %N', min: 18, max: 50, v: [3, 4], x1: 1, pa: [21, 42], p: (p, G) => { const z = G.im && G.im.c && G.im.c.domingo; return !p.married && !(z && !z.f && z.i === p.id); },
  x: 'O telefone de %N está mudo desde terça. Na casa {dele|dela}, a cama feita e um bilhete no fogão: “Estou bem. Não é com vocês. Rega a samambaia.”', o: [
  ['Procurar', 'h-6 k3', 'Você ligou para a agenda inteira. Uma moça da rodoviária lembrava: passagem só de ida, janela e um pão de queijo.', { v: 1, f: c => some(c.p) }],
  ['Regar a samambaia', 'h-4 k3', 'Você levou para casa, trocou o vaso e não deixou mais ninguém mexer.', { v: 2, f: c => some(c.p) }],
  ['Ficar com raiva', 'h-6', 'Você disse que também não era com você e foi lavar o quintal às onze da noite.', { v: 3, f: c => some(c.p) }]
] });
V('some', 2, { i: '🗼', t: 'Um postal sem remetente', dx: 'O postal do farol', fora: 1, v: [4, 5], x: 'Chegou um postal: um farol, com um X a caneta em cima de uma janelinha. Nada escrito. A letra do endereço é de %N.', o: [
  ['Prender na geladeira', 'h4', 'Todo mundo que passa pergunta onde é. Você diz que está esperando saber.'],
  ['Ir até o farol', 'h3 k2', 'O faroleiro contou que a pessoa da janelinha ficou dois meses, consertou o corrimão e foi embora. O corrimão está ótimo.', { $: 700 }],
  ['Escrever para o farol', 'h5', 'Você escreveu: “A samambaia está bem.” A carta não voltou.']
] });
V('some', 3, { i: '🎒', t: 'Posso usar o banheiro?', dx: 'A volta de %N', fora: 1, x: 'A campainha tocou. Era %N, %A depois, com a mesma mochila. Perguntou se podia usar o banheiro.', o: [
  ['Abraçar antes', 'h13', '%N ficou de braços meio abertos, como quem esqueceu como se faz. Depois lembrou.', { f: c => volta(c.p, 62) }],
  ['Mostrar a samambaia', 'h12', 'Ela já cobre a parede inteira. %N disse que nunca gostou de samambaia. O bilhete era para vocês terem o que fazer.', { f: c => volta(c.p, 58) }],
  ['Perguntar por onde andou', 'h7', '“Por aí.” Depois do banho %e contou tudo, em ordem, até as quatro da manhã, e pediu para você não contar para ninguém. Você não vai contar.', { f: c => volta(c.p, 50) }]
] });

E('sofa', { g: 'r', i: '🛋️', t: 'O sofá não passa', dx: 'A mudança de %N', min: 18, max: 55, v: [3, 7], pa: [22, 45], pt: 1, s: (G, p) => { const c = H.outraCidade(G); return c ? { ci: c, gd: { ci: c } } : null; },
  x: '%N vai morar %C. O caminhão está na porta, e falta descer o sofá pela escada.', o: [
  ['Carregar o sofá', 'h3 b9', 'O sofá entalou na curva da escada e ficou lá até as seis. Vocês almoçaram <sentados|sentadas> nele, com os vizinhos passando por cima.', { v: 1, f: c => muda(c.p, c.ci) }],
  ['Ficar com o sofá', 'h3 b5', '%N foi sem sofá. Ele está na sua sala, e você já brigou com três pessoas por causa dele.', { v: 2, f: c => muda(c.p, c.ci) }],
  ['Dizer que não vai dar certo', 'h-2 b-5', '“Vou guardar essa”, disse %N, e guardou, na caixa escrita “coisas que %V falou”.', { v: 3, f: c => muda(c.p, c.ci) }]
] });
V('sofa', 2, { i: '🍞', t: 'A casa de vocês', dx: 'A visita de %N', v: [8, 15], x: '%N veio passar uma semana. Reclama do pão daqui, elogia a água de lá e chama a casa da família de “a casa de vocês”.', o: [
  ['Defender o pão daqui', 'h6 b3', 'Vocês foram a quatro padarias, com um caderno. Ganhou o de lá, que %N trouxe na mala, já duro.'],
  ['Levar na padaria antiga', 'h6 b8', 'O dono perguntou: “O de sempre?” %N disse que sim e passou a tarde inteira sem falar da água de lá.'],
  ['Perguntar se pensa em voltar', 'h2 b5', '“Eu já voltei”, disse %N. “Vim sexta.”']
] });
V('sofa', 3, { i: '🧳', t: 'Você ainda tem o sofá?', dx: 'A volta de %N à cidade', x1: 1, x: '%N ligou. Vendeu tudo e está pensando em voltar. Perguntou se aí ainda existe a escada daquele prédio.', o: [
  ['Buscar na rodoviária', 'h9 b11', '%N desceu com duas malas, um queijo e um galão da água de lá. No caminho corrigiu você em três nomes de rua que já mudaram.', { f: (c, z, G) => regressa(G, c.p), mem: '%N voltou a morar perto' }],
  ['Avisar que aqui mudou tudo', 'h4 b5', '“Eu também”, disse %N, e chegou na quinta.', { f: (c, z, G) => regressa(G, c.p) }],
  ['Dizer para pensar melhor', 'h-2 b-3', '%N pensou melhor e ficou. Desde então telefona aos domingos e começa sempre do mesmo jeito: “Aqui está sol.”']
] });

E('mel', { g: 'r', i: '🐝', t: 'Nove caixas', dx: 'As abelhas de %N', min: 24, max: 58, v: [4, 8], x1: 1, pr: 1, pa: [28, 54], p: p => !!p.job && !/Aposent|Desempreg|Empres|Estudant/.test(p.job),
  s: (G, p) => ({ j: p.job.charAt(0).toLowerCase() + p.job.slice(1) }), x: '%N, que era %j, pediu demissão por e-mail e comprou nove caixas de abelha. A família descobriu pela roupa.', o: [
  ['Ir conhecer', 'h6 b9', 'Uma abelha entrou no seu capuz e ficou até o fim da visita. %N disse que ela gostou de você.', { f: c => cargo(c.p, 'Apicultor', 'Apicultora') }],
  ['Encomendar um pote', 'h4 b5', 'Você foi [o primeiro freguês|a primeira freguesa]. O pote veio com mel, cera e metade de uma abelha.', { $: 45, f: c => cargo(c.p, 'Apicultor', 'Apicultora') }]
] });
V('mel', 2, { i: '🏢', t: 'As abelhas fugiram', dx: 'O enxame de %N', v: [12, 20], x: 'As abelhas de %N sumiram, as nove caixas de uma vez. Foram vistas no poste em frente ao antigo emprego {dele|dela}.', o: [
  ['Ajudar a buscar', 'h8 b10', 'Vocês esperaram escurecer, de escada e lençol. O segurança abriu o portão e perguntou se %N tinha vindo pedir a vaga de volta.'],
  ['Rir', 'h6 b2', '%N ficou {sério|séria} por nove segundos. No décimo teve que sentar no meio-fio.'],
  ['Sugerir cobrar aluguel', 'h7 b6', 'A firma pagou. O mel daquele ano saiu com um sabor diferente, e %N pôs no rótulo: “Departamento Financeiro”.']
] });
V('mel', 3, { min: 48, i: '🍯', t: 'O segundo pote', dx: 'O pote de dezembro', x1: 1, x: 'Todo dezembro chega um pote de mel com a letra de %N. Este ano chegaram dois. No segundo, uma etiqueta: “para quando eu não mandar”.', o: [
  ['Ligar na hora', 'h7 b11', '“É que em dezembro eu vou viajar, [seu bobo|sua boba]”, disse %N. Você já estava de sapato e com a chave do carro na mão.', { mem: 'Quase morreu de susto com um pote de mel de %N' }],
  ['Abrir o primeiro', 'h6 b5', 'Tinha metade de uma abelha. Você ficou [aliviado|aliviada].']
] });

E('bode', { g: 'r', i: '🐐', t: 'Um bode em aberto', dx: 'A dívida do bisavô', min: 38, max: 82, v: [3, 6], x1: 1, pa: [48, 80], s: G => ({ B: G.birthYear - 82, gd: { B: G.birthYear - 82 } }),
  x: '%N deu para pesquisar a família. Descobriu que o bisavô de vocês trocou de sobrenome em %B para não pagar um bode.', o: [
  ['Ajudar na pesquisa', 'h5 b8 i1', 'Vocês passaram o sábado num cartório. O bode está registrado. Chamava-se Doutor.'],
  ['Pedir para parar por aí', 'h1 b-3', '%N parou na sua frente. À noite, a impressora %d ficou ligada até as duas.']
] });
V('bode', 2, { i: '🍽️', t: 'Os sessenta e três', dx: 'Os herdeiros do bode', x: '%N achou os descendentes do dono do bode. São sessenta e três, moram na mesma rua e convidaram a família de vocês para almoçar.', o: [
  ['Levar um bode', 'h12 b9', 'Você chegou com um bode de laço azul. O mais velho deles examinou os dentes, leu o papel de %B e disse: “Faltam os juros.”', { $: 600, mem: 'Pagou o bode de %B' }],
  ['Levar a sobremesa', 'h8 b7', 'Na hora do pudim, alguém pediu silêncio e perdoou a sua família inteira em voz alta, um por um. Levou quarenta minutos.']
] });

// ---------- MOMENTOS ----------
E('domingo', { i: '☎️', t: 'Novidade?', dx: 'O telefonema de domingo', min: 30, max: 60, v: [14, 24], x1: 1, pr: 1, pa: [25, 120], p: (p, G) => { const z = G.im && G.im.c && G.im.c.some, s = G.flags.soltoY; return (!z || z.i !== p.id || (z.f && G.year - z.f > 8)) && !(s != null && G.year - s < 8); },
  x: 'Domingo, seis da tarde. Faz anos que %N liga nesse horário e pergunta a mesma coisa: “Novidade?”', o: [
  ['“Nenhuma”', 'h4 b6', '“Aqui também não”, disse %N. A ligação durou uma hora e dez.'],
  ['Contar uma de verdade', 'h5 b10', 'Você contou o que não tinha contado para ninguém. Do outro lado, %N desligou a televisão.'],
  ['Não atender hoje', 'h-1 b-3', 'Tocou doze vezes. Às seis e vinte tocou de novo. Às seis e quarenta o seu vizinho bateu na porta, a pedido.']
] });
V('domingo', 2, { mt: 1, x1: 1, i: '📞', t: 'Domingo, seis e quinze', dx: 'O telefone que não tocou', x: mt('Domingo, seis da tarde. Você estava sentad[o|a] do lado do telefone quando lembrou que %N não vai ligar.', 'Domingo, seis e quinze. O telefone não tocou. São %a de domingos, e %N nunca atrasou.'), o: [
  [mt('Ligar para alguém da família', 'Ligar'), 'h8 b11', mt('Você ligou para a pessoa mais nova da família que atende telefone e perguntou: “Novidade?” Domingo que vem tem de novo.', '“Eu queria ver se um dia você ligava”, disse %N. Durou uma hora e dez.'), { mem: mt('Assumiu o telefonema de domingo', '') }],
  [mt('Dizer em voz alta que não tem novidade', 'Esperar mais um pouco'), 'h4 b5', mt('Você disse. Levou uma hora e dez para sair de perto.', 'Tocou às seis e quarenta. “Dormi no sofá”, disse %N. “Novidade?” Você já tinha calçado o sapato.')]
] });
E('meio', { i: '🖼️', t: 'O cotovelo na foto', dx: 'A foto da família', min: 6, max: 14, v: [22, 40], se: G => { const L = B.npcs('irmao'); return L.some(p => p.age > G.me.age) && L.some(p => p.age < G.me.age); }, p: (p, G) => p.age > G.me.age, s: (G, p) => { const q = B.npcs('irmao').sort((a, b) => a.age - b.age)[0]; return q.age <= 7 ? { W: q.first } : null; },
  x: 'Foto da família. %N ficou atrás, porque é mais velh{o|a}. %W ficou no colo, porque é caçula. Você ficou onde cabia: metade de um braço.', o: [
  ['Entrar de lado', 'h4', 'Você aparece na diagonal, com a cara de quem veio apagar um incêndio.', { v: 1 }],
  ['Reclamar', 'h-1', '“Mas você está aí”, disse %m, apontando o cotovelo.', { v: 2 }],
  ['Tirar uma só sua', 'h6', 'Você virou a câmera. Saiu um olho, muito bonito. Está no álbum, sem legenda.', { v: 3 }]
] });
V('meio', 2, { i: '✉️', t: 'Um envelope com o seu nome', dx: 'As quarenta fotos', x: 'No fundo de uma gaveta da família apareceu um envelope com o seu nome. Dentro, quarenta fotos só suas, todas tortas. A letra do envelope é de %N.', o: [
  ['Perguntar a %N', 'h11 b13', '“Você reclamava tanto que eu ia lá e tirava”, disse %N. “Só não tive coragem de mostrar. São muito ruins.”', { mem: 'Achou as quarenta fotos que %N tirou' }],
  ['Pôr uma na parede', 'h9 b8', 'Você escolheu a do cotovelo. É a única em foco.']
] });
E('voto', { i: '🗳️', t: 'Eleição na sala', dx: 'A votação dos irmãos', min: 7, max: 16, v: [22, 40], pa: [5, 20], se: () => B.npcs('irmao').filter(p => p.age >= 4 && p.age <= 22 && !p.away).length >= 3,
  x: 'Com tanto irmão, na sua casa tudo se decide no voto. Hoje é o canal da televisão. %N ofereceu a você a sobremesa da semana em troca de apoio.', o: [
  ['Vender o voto', 'h6 b6', 'Você vendeu. Depois soube que o outro lado pagava mais.', { v: 1 }],
  ['Votar em branco', 'h2', 'Deu empate. %M desligou a televisão e restabeleceu a monarquia.', { v: 2 }],
  ['Fundar o seu partido', 'h6 b1', 'O partido teve um voto, um hino e uma cisão na mesma tarde.', { v: 3 }]
] });
V('voto', 2, { i: '🎄', t: 'Falta o seu voto', dx: 'A eleição do Natal', x1: 1, se: () => B.npcs('irmao').filter(p => !p.away).length >= 2, x: 'O grupo da família vota onde vai ser o Natal. Deu empate, e falta o seu voto. No privado, %N escreveu: “sobremesa da semana inteira”.', o: [
  ['Vender de novo', 'h9 b9', 'A sobremesa chegou em sete potes, com o dia da semana escrito em cada tampa. A casa venceu por um voto.'],
  ['Vazar a mensagem', 'h7 b-3', 'Você mandou a captura no grupo. Três pessoas responderam que tinham recebido a mesma proposta.']
] });

// quem fez mais: c.lg = a lista comprida é a sua (1: o irmão mora longe · 2: é você quem mora com eles)
E('lista', { i: '📋', t: 'Quarenta e uma linhas', dx: 'A conta de quem ajudou', min: 32, max: 72, v: [6, 16], x1: 1, pa: [25, 120], se: () => B.parents().some(p => !p.away && p.age >= 74), s: (G, p) => { const l = !B.sys.irmaos.perto(p) ? 1 : B.parents().some(B.moraCom) ? 2 : 0; return { lg: l, gd: { lg: l } }; },
  x: lg('Com %m precisando de ajuda, você fez uma lista de quem fez o quê este ano. Você aparece em quarenta e uma linhas. %N, em três, e uma delas é “telefonou”.', 'Com %m precisando de ajuda, %N fez uma lista de quem fez o quê este ano. %N aparece em quarenta e uma linhas. Você, em três, e uma delas é “telefonou”.'), o: [
  [lg('Mandar a lista', 'Contestar'), 'h-2 b-6', lg('%N respondeu com um coração em cada uma das quarenta e uma linhas. Você não sabe se é deboche.', 'Vocês discutiram até a farmácia fechar. O remédio, que era o motivo da saída, ficou para o dia seguinte.'), { v: 1 }],
  [lg('Pedir ajuda, sem lista', 'Perguntar o que falta'), 'h1 b9 k3', lg('%N chegou no sábado, de mala pequena, e mandou você sumir até segunda.', '%N virou a folha. Do outro lado estava o que faltava. Você ficou com as quintas.'), { v: 2 }],
  [lg('Rasgar', 'Assinar embaixo'), 'h1 b5 k2', lg('Você rasgou. Depois colou com fita, porque atrás estava o telefone do médico.', 'Você assinou. %N ficou olhando a assinatura, sem saber onde pôr a raiva que já tinha trazido pronta.'), { v: 3 }]
] });
V('lista', 2, { i: '🖊️', t: 'Tem uma repetida', dx: 'A lista, anos depois', se: orfao, s: (G, p, z) => ({ lg: z.lg }),
  x: lg('Você achou a lista no meio de uns papéis e leu inteira, em pé, para %N. Quarenta e uma linhas. Uma estava repetida.', '%N achou a lista no meio de uns papéis. Leu inteira, em pé. “Quarenta e uma”, disse. “Eu contei errado. Tem uma repetida.”'), o: [
  ['“Então foram quarenta”', 'h7 b10', '%N riscou uma linha e foi passar um café. A lista ficou na mesa, embaixo do açucareiro.'],
  [lg('Perguntar o que falta nela', 'Contar o que não está nela'), 'h6 b13', c => (c.lg === 1 ? '%N contou das três vezes em que comprou a passagem e não teve coragem de vir. Você disse que sabia. A rodoviária telefonava para confirmar.' : c.lg ? '%N contou das noites em que ficava no carro, na porta, sem coragem de entrar. Você disse que via o farol pela janela.' : 'Você contou das noites em que ficava no carro, na porta, sem coragem de entrar. %N disse que via o farol pela janela.'), { mem: 'Soube, com %N, o que não estava na lista' }]
] });
E('casa', { i: '🏠', t: 'Pintaram de amarelo', dx: 'A casa onde vocês cresceram', min: 42, max: 86, p: (p, G) => Math.abs(p.age - G.me.age) <= 14, se: G => paisMortos(G, 3) && !H.naCasaDaFamilia(G) && !(G.im.r && Object.values(G.im.r).includes('quarto')),
  x: 'Você e %N passaram na rua onde cresceram. Pintaram tudo de amarelo, e tinha uma criança debruçada na sua janela.', o: [
  ['Tocar a campainha', 'h9 b8', 'Deixaram vocês entrarem. O corredor encolheu. %N foi direto até um taco solto e tirou de baixo dele uma bolinha de gude.', { mem: 'Voltou com %N à casa onde cresceram' }],
  ['Perguntar à criança se o quarto é bom', 'h8 b7', '“É”, disse a criança. “Só que a porta range quando a gente chega tarde.” Você olhou para %N. %E olhou para o outro lado.'],
  ['Ficar no carro', 'h5 b9', 'Vocês ficaram <parados|paradas> do outro lado da rua até acender a luz da cozinha. Acendeu às sete, no horário.']
] });

// a panela da partilha: quem abre é rl_heranca_briga (relations.js)
V('partilha', 2, { i: '🍲', t: 'Lembra da partilha?', dx: 'A herança que voltou', x1: 1, s: (G, p, z) => ({ x: z.o, com: z.w }),
  x: c => (c.com === 'eu' ? '%N tocou a campainha. Disse que estava passando e queria ver %x. Só ver.' : c.com === 'tia' ? 'A tia que confiscou %x mandou devolver. No bilhete: “Acho que agora vocês já aprenderam.” %N ligou no mesmo minuto.' : '%N tocou a campainha com %x no colo. “Agora é a sua metade do tempo.”'), o: [
  ['Dividir o ano ao meio', 'h9 b11', 'De janeiro a junho fica com você, de julho a dezembro com %N. A entrega é feita num estacionamento, dentro de jornal.', { mem: 'Passou a dividir com %N a herança da família' }],
  ['Deixar com %N de vez', 'h6 b12 k3', '%N foi embora depressa, para você não mudar de ideia. Do portão, voltou para dizer obrigad{o|a}.'],
  ['Pedir para usar juntos uma última vez', 'h9 b10', c => (/panela/.test(c.x) ? 'Vocês fizeram feijão. A panela chiou, e <os dois|as duas> levantaram a cabeça na mesma hora, para ver quem vinha.' : /discos/.test(c.x) ? 'O disco pulou no lugar de sempre. Vocês pularam junto, sem combinar.' : /receitas/.test(c.x) ? 'Fizeram o bolo da página manchada. A mancha era do bolo.' : /cuco/.test(c.x) ? 'Deu quatro horas, e o cuco cantou sete. %N disse “ele está certo”, como sempre se disse naquela casa.' : 'Não ligou. Vocês ficaram uma hora vendo o próprio reflexo e comentando o programa.')]
] });

// o dia em que não sobrou ninguém acima
E('cabeceira', { i: '🪑', t: 'A cabeceira', dx: 'O lugar na mesa', min: 54, max: 90, v: [4, 10], pa: [45, 120], p: (p, G) => { const m = Math.max(...B.npcs('irmao').map(x => x.age)); return p.age === m || m <= G.me.age; }, se: G => !G.npcs.some(p => p.alive && ['mae', 'pai', 'avo', 'tio', 'padrasto'].includes(p.rel) && !p.away) && paisMortos(G), s: (G, p) => ({ ma: p.age > G.me.age }),
  x: ma('Fizeram as contas no almoço: a pessoa mais velha da família agora é %N. Todo mundo olhou para a cabeceira. %N olhou para você.', 'Fizeram as contas no almoço: a pessoa mais velha da família agora é você. Todo mundo olhou para a cabeceira. %N já puxou a cadeira.'), o: [
  [ma('Empurrar %N até lá', 'Sentar'), 'h6 b7', ma('%N sentou, experimentou e disse que dali só se vê a louça.', 'A travessa chegou em você primeiro, e ninguém comeu antes. Esfriou tudo.')],
  ['Decidir no grito, como sempre', 'h8 b8', 'Foi uma discussão de vinte minutos com a boca cheia. Na mesa das crianças, alguém comentou que os mais velhos são muito barulhentos.']
] });
V('cabeceira', 2, { mt: 1, x1: 1, i: '👒', t: 'Só você deve saber', dx: 'A mulher de chapéu', s: G => ({ Y: G.birthYear - 9 }), x: 'Ligaram para você com uma dúvida de família. Quem é a mulher de chapéu na foto de %Y? “Só você deve saber.”', o: [
  ['Dizer a verdade', 'h7 k2', 'Era uma vizinha. Entrou na foto por engano, e está há décadas na parede de todo mundo.'],
  ['Inventar', 'h10', 'Você disse que era a tia Georgete, que adestrava pombos. Duas semanas depois a história já tinha voltado para você, com mais pombos.', { mem: 'Inventou a tia Georgete, que adestrava pombos' }],
  ['Ligar para %N', 'h8 b10', '“Achei que você soubesse”, disse %N. Vocês batizaram a mulher ali mesmo e juraram sustentar.', { q: c => !c.mt }]
] });
E('briga', { i: '🗯️', t: c => `O caso de ${c.Y}`, dx: 'A discussão de %Y', min: 72, max: 98, v: [1, 3], x1: 1, pr: 1, pa: [68, 120], s: (G, p) => { const k = B.freshPick('im_61', [0, 1, 2, 3]), Y = G.birthYear + Math.max(5, G.me.age - p.age + 5) + 2; return { m: k, Y, S: G.me.age + p.age, gd: { m: k, Y } }; },
  x: c => `Você e %N, que somam %S anos, não se falam desde o almoço. O motivo é de %Y: ${H.CASO[c.m][0]}`, o: [
  ['Insistir', 'h4 b-3', c => H.CASO[c.m][1]],
  ['Ceder', 'h4 b8', c => H.CASO[c.m][2]],
  ['Chamar uma testemunha', 'h8 b5', 'A única testemunha viva tem noventa e sete anos. Ouviu os dois lados pelo telefone, pensou bastante e confessou.']
] });
V('briga', 2, { x1: 1, i: '🌙', t: 'Eu pensei bem', dx: 'O fim da discussão de %Y', s: (G, p, z) => ({ Y: z.Y, m: z.m }), x: 'Onze da noite, telefone. Era %N. “Eu pensei bem. Em %Y, quem tinha razão era você.”', o: [
  ['Agradecer', 'h10 b10', '“De nada”, disse %N. Dez minutos depois ligou de novo para retirar.', { mem: 'Ganhou de %N a discussão de %Y, por dez minutos' }],
  ['Dizer que a razão era de %N', 'h9 b12', 'Agora cada um defende o lado do outro, com a mesma raiva.'],
  ['Perguntar se está tudo bem', 'h6 b12', '“Está. É que eu não queria ir dormir devendo.”']
] });

// quem fica
E('fica', { so: 1, i: '🚪', t: 'O barulho do portão', dx: 'Quem ainda lembra', min: 52, max: 110, x1: 1, se: G => paisMortos(G) && G.npcs.some(p => p.rel === 'irmao' && !p.alive && G.year - (p.deathYear || 0) >= 2) && !G.npcs.some(p => p.rel === 'irmao' && p.alive),
  x: 'O portão da casa onde você cresceu fazia um barulho comprido, com uma falha no meio. Hoje você se deu conta de que é a única pessoa no mundo que ainda sabe imitar.', o: [
  ['Escrever tudo num caderno', 'h5 i1', 'Na página quarenta deu branco no nome do vizinho, e você se virou para perguntar.'],
  ['Ensinar a uma criança', 'h10 k3', 'Ela tentou três vezes. Na terceira acertou até a falha.', { mem: 'Ensinou a uma criança o barulho do portão' }],
  ['Passar na rua antiga', 'h6', 'O portão agora é de controle remoto e não faz barulho nenhum. Você fez por ele.']
] });

// gêmeos
E('troca', { i: '👯', t: 'Dois lugares às dez', dx: 'A troca com %N', min: 18, max: 58, v: [10, 22], p: (p, G) => p.age === G.me.age && p.g === G.me.g,
  x: '%N precisa estar em dois lugares às dez da manhã e tem uma pessoa com a mesma cara. Ligou para ela.', o: [
  ['Ir no lugar %d', 'h8 b9', 'Era a foto do crachá. Agora %N entra no trabalho todo dia com o seu rosto. Dizem que no crachá parece mais descansad{o|a}.', { v: 1 }],
  ['Recusar', 'h1 b-2', '%N foi aos dois, correndo, e em cada um disse que o outro era você.', { fim: 1 }]
] });
V('troca', 2, { i: '🪪', t: 'Dois metros de altura', dx: 'A foto do crachá', x: 'Festa de despedida no trabalho de %N. Projetaram a foto do crachá em dois metros de altura. É você.', o: [
  ['Levantar e agradecer', 'h11 b10', 'Você agradeceu em nome {dele|dela}. Teve gente chorando. %N, no fundo, aplaudiu de pé.', { mem: 'Agradeceu no lugar de %N, e ninguém percebeu' }],
  ['Continuar sentad[o|a]', 'h8 b7', 'Uma pessoa olhou para a tela, para %N, para você, e pediu para sair mais cedo.']
] });

// ---------- FILHO ÚNICO ----------
E('inventado', { so: 1, i: '🖍️', t: 'Sobrou papel', dx: '[O irmão|A irmã] no desenho', min: 5, max: 9, v: [22, 36], se: G => !G.npcs.some(p => p.rel === 'irmao'), s: () => { const g = B.g('m', 'f'), n = B.pick(g === 'm' ? ['Rodolfo', 'Valdemar', 'Otávio', 'Leopoldo'] : ['Zuleica', 'Margarida', 'Leopoldina', 'Berenice']); return { F: n, gd: { F: n } }; },
  x: 'Na escola pediram um desenho da família. No seu sobrou muito papel, e você desenhou [um irmão|uma irmã]. O nome é %F.', o: [
  ['Falar d[ele|ela] para todo mundo', 'h6', 'Na reunião de pais, a professora perguntou por que %F nunca vem. %M respondeu que estava com gripe.', { v: 1 }],
  ['Dizer que mora no Canadá', 'h5 i1', 'Toda semana alguém perguntava do Canadá. Você foi obrigad[o|a] a aprender sobre o Canadá.', { v: 2 }],
  ['Apagar', 'h-2', 'Ficou a marca do lápis: alguém de mão dada com você.', { v: 3 }]
] });
V('inventado', 2, { so: 1, i: '🤧', t: c => `E ${B.g('o', 'a')} ${c.F}?`, dx: 'Quem ainda lembra de %F', v: [18, 34], s: (G, p, z) => ({ F: z.F }), x: (c, z) => 'Um antigo colega de escola parou você na rua, feliz da vida. Perguntou da família, do bairro e, por fim: “E [o|a] %F' + ['', ', melhorou?”', ', voltou do Canadá?”', '? Sempre quis saber por que você apagou.”'][z.v], o: [
  [(c, z) => ['', '“Melhorou”', '“Voltou”', '“A gente fez as pazes”'][z.v], 'h9', '“Casou”, você acrescentou. Quando viu, já tinha dado a [ele|ela] três filhos e um problema no joelho.'],
  ['Dizer que vocês não se falam mais', 'h7', '“Família é assim”, disse o colega, com a mão no seu ombro. “Liga para [ele|ela].”']
] });
V('inventado', 3, { so: 1, min: 60, i: '🏥', t: 'Contato de emergência', dx: 'O contato de emergência', s: (G, p, z) => { const a = B.friends().filter(q => q.age >= 18 && (q.bond || 0) >= 45)[0]; return { F: z.F, a, A2: a ? a.first : '' }; }, x: 'Exame de rotina. O formulário pede um contato de emergência e, em letra miúda, o grau de parentesco.', o: [
  ['Escrever %F, [irmão|irmã]', 'h10', 'No telefone, você pôs o seu próprio número. Às três da tarde ligaram para confirmar, e você disse que podiam ficar tranquilos.', { mem: 'Pôs %F como contato de emergência' }],
  ['Escrever o nome de alguém de confiança', 'h9 k1', c => `Você ligou para avisar ${c.A2} que tinha escrito “família”. Do outro lado, uma pausa. “Pode deixar”, disse ${c.A2}.`, { q: c => !!c.a, f: c => B.bond(c.a, 12) }],
  ['Deixar em branco', 'h4', 'A moça da recepção leu, pegou a caneta e escreveu o nome dela.']
] });
E('vaga', { so: 1, i: '🧳', t: 'Mala para um mês', dx: 'As férias com %N', min: 6, max: 11, v: [16, 30], se: G => !G.npcs.some(p => p.rel === 'irmao'), s: G => { const p = B.npcs('primo').find(q => Math.abs(q.age - G.me.age) <= 4 && !q.away) || B.person({ rel: 'primo', g: B.chance(0.5) ? 'm' : 'f', age: B.clamp(G.me.age + B.rand(-2, 2), 5, 13), bond: 60 }); return { p, cfav: p, gd: { i: p.id } }; },
  x: '{Seu primo|Sua prima} %1 veio passar uma semana de férias na sua casa. Trouxe mala para um mês e a própria fronha.', o: [
  ['Dar metade do armário', 'h7 b15', 'No terceiro dia %1 já reclamava do seu lado.', { v: 1, f: c => H.adota(c.p) }],
  ['Fazer um contrato', 'h7 b12', 'Duas cláusulas e duas assinaturas: de segunda a sexta, {primo|prima}; no fim de semana, {irmão|irmã}.', { v: 2, f: c => H.adota(c.p) }],
  ['Esconder os brinquedos', 'h4 b8', '%1 achou todos até quarta. Na quinta vocês esconderam <juntos|juntas>, de um vizinho.', { v: 3, f: c => H.adota(c.p) }]
] });
V('vaga', 2, { i: '🏥', t: 'Só parente próximo', dx: 'A visita de %N', x: 'Você tirou o apêndice. No quarto só entra parente próximo. Do corredor veio a voz de %1: “Sou {irmão|irmã}.”', o: [
  ['Confirmar', 'h10 b13', '%1 entrou com uma revista e a própria fronha.', { mem: '%1 entrou como {irmão|irmã}, com a própria fronha' }],
  ['Pedir documento', 'h9 b8', v2('%1 mostrou o contrato, plastificado. Era sábado. Deixaram entrar.', '%1 mostrou uma foto de vocês de pijama, cada um com metade de um armário. Deixaram entrar.')]
] });
};

// notícias do irmão no diário: %j é a profissão que o jogo guarda; saem quando ela muda, no máximo uma a cada seis anos
B.sys.irmaosNovas = [
  '%Q agora é %j. A família inteira já tem uma dúvida para perguntar de graça.', '%Q virou %j e comprou uma pasta. Dentro da pasta, por enquanto, vai o almoço.',
  '%Q está trabalhando como %j. No grupo da família, alguém perguntou se dá desconto.', '%Q é %j desde segunda-feira e já fala “lá na firma” em todas as frases.',
  '%Q conseguiu trabalho: %j. Mandou uma foto do crachá, de olho fechado.', '%Q contou que agora é %j. Explicou duas vezes o que faz, e a família fingiu nas duas.',
  '%Q virou %j. A sua tia espalhou uma versão bem melhor do cargo.'
];
// o caso de infância que volta aos oitenta: [o assunto, você insiste, você cede]
B.sys.irmaosCaso = [
  ['quem deixou o portão aberto no dia em que o cachorro fugiu.', 'Você apresentou provas. %N apresentou o cachorro, em foto, com cara de quem não ia contar. Já é quarta-feira.', '“Então fui eu”, você disse. “Está vendo?”, disse %N. E cinco minutos depois: “Mas eu também não fechei.”'],
  ['de que cor era a bicicleta que vocês dividiam.', 'Você disse azul até as nove da noite. Acharam uma foto. É em preto e branco.', '“Era verde”, você disse. %N ficou {satisfeito|satisfeita} por uma hora. Depois ligou para dizer que, pensando bem, podia ser azul.'],
  ['quem comeu o brigadeiro do meio, o grande.', 'Você refez de cabeça a lista de convidados. %N lembrou de mais um, que já morreu e não pode se defender.', '“Fui eu”, você disse. %N perguntou se estava bom. Estava com essa dúvida desde aquele dia.'],
  ['se choveu ou não choveu no dia da mudança.', 'Você lembra do colchão molhado. %N lembra do sol na lona. Ligaram para o serviço de meteorologia, e a moça pediu um tempo.', '“Não choveu”, você disse. %N agradeceu e foi buscar o guarda-chuva daquele dia, que guardou como prova. Ainda pingava, segundo {ele|ela}.']
];
})();
