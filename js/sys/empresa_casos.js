/* BoboLife — os casos do ano no negócio da família: duas ou três decisões com gosto do ramo. Prefixo em_.
   CARREGAR DEPOIS de empresa_txt.js e ANTES de empresa.js. Só dados. Os moldes {..} e [..|..] estão explicados em empresa_txt.js.

   D(id, ramos, ícone, título, texto, opções, extra)
   ramos: '*' todos · 'com' comida · 'fis' vende coisa que se pega · 'rua' porta para a rua · ou a chave do ramo (pode juntar com espaço)
   opção: [rótulo, resultado, efeito]  ou  [rótulo, chance, deu certo, efeito, deu errado, efeito]
   efeito: c caixa (em % do lucro de um ano comum) · f fama · m moral da equipe · m1 moral de {1} · h felicidade · s saúde · k karma
           x enfeite que aparece na fachada · ft foto na parede [tipo, legenda] · fn ação especial (EM.FN em empresa.js)
   extra: se: k => condição · j: jeito que {1} precisa ter · n: gente mínima na equipe · g: grupo ('ini' primeiro ano, 'eq' equipe, 'viz' loja do lado, 'raro')
   A conta: 1 ponto de fama vale perto de 2 de caixa no ano seguinte. No sorteio, as opções somam perto de zero. */
'use strict';
(function () {
const B = window.B;
const L = B.emCasos = [];
const GR = { com: 'pastel foodtruck lanch rest', fis: 'pastel foodtruck lanch rest loja fabrica mercado', rua: 'pastel foodtruck lanch rest loja mercado acad' };
const D = (id, r, i, t, x, o, e) => L.push(Object.assign({ id, r: r === '*' ? null : r.split(' ').map(z => GR[z] || z).join(' ').split(' '), i, t, x, o }, e || {}));
const anos = n => k => k.b.yrs >= n;

// ======================================================================
// O PRIMEIRO ANO
// ======================================================================
D('ini_abre', 'fis acad pousada', '🎈', 'O dia de abrir', 'Amanhã {n} abre pela primeira vez. {1} já varreu a calçada e a do vizinho. Como vai ser?', [
  ['Balão, música e carro de som', 'O carro de som errou o nome da rua, e metade do bairro foi parar na farmácia. A outra metade entrou e não queria sair.', { c: -14, f: 6, h: 3 }],
  ['Abrir a porta e pronto', 'Você virou a plaquinha e esperou. Às nove e doze entrou a primeira pessoa. Perguntou que horas eram.', { f: 1, h: 3 }],
  ['O primeiro dia é de graça', 'Fila até a esquina, abraço, foto e um senhor que levou para a rua toda. O caixa fechou com zero e um bilhete: "obrigado".', { c: -22, f: 10, h: 4 }]
], { g: 'ini' });
D('ini_nota', 'fis pousada acad', '💵', 'A primeira nota', 'A primeira pessoa pagou com uma nota amassada de {$20}. {1} ficou segurando a nota com as duas mãos. "O que eu faço com isso?"', [
  ['Emoldurar', 'A nota foi para a parede, com a data. O caixa ficou {$20} mais pobre. Você olha para ela toda vez que passa.', { h: 4, m: 3, ft: ['nt', 'A primeira nota. Vale {$20} e ninguém gasta.'] }],
  ['Pôr no caixa: é para isso que serve', 'Ela entrou no caixa e saiu no mesmo dia, de troco. Você procurou por ela a semana inteira.', { c: 3 }],
  ['Pagar o lanche da equipe', 'Deu para um pão com manteiga dividido em pedaços que já não eram de ninguém. Foi o melhor pão do ano.', { m: 8, h: 2 }]
], { g: 'ini' });
D('ini_mae', '*', '🥹', 'A primeira visita', 'Sua família veio conhecer. Pararam do lado de fora e ficaram lendo o letreiro em silêncio, um por um.', [
  ['Mostrar tudo, até a caixa de luz', 'Você mostrou o balcão, o banheiro e o disjuntor. Tiraram foto do disjuntor também.', { h: 5, ft: ['fm', 'A família na porta, no primeiro ano.'] }],
  ['Atender como se fossem clientes', 'Você perguntou "posso ajudar?" e alguém respondeu "já ajudou". Quiseram pagar. Você deixou, porque dava para ver que era importante.', { h: 6, c: 2 }]
], { g: 'ini', se: k => k.G.npcs.some(p => p.alive && ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'avo'].includes(p.rel)) });
D('ini_tec', 'startup banco', '🚀', 'O lançamento', 'Está tudo pronto para pôr {n} no ar. {1} está com o dedo em cima do botão e suando.', [
  ['Apertar', 0.55, 'Entrou no ar. Em uma hora, eram 212 {cs}. Doze eram da sua família, com e-mails diferentes.', { f: 7, h: 5 }, 'Entrou no ar e caiu. Voltou e caiu de lado. {1} chamou de "lançamento em etapas".', { c: -6, f: -3 }],
  ['Testar mais um pouco', 'Vocês testaram por três meses. Acharam 340 erros, consertaram 338 e batizaram os outros dois de "recursos".', { c: -5, f: 4 }],
  ['Fazer uma festa e apertar no meio', 'O botão foi apertado por acidente, com uma empada. Funcionou. Emolduraram a empada, por enquanto.', { c: -8, f: 5, m: 4 }]
], { g: 'ini' });
D('ini_duvida', 'fis acad pousada', '🌧️', 'Terça-feira, ninguém', 'Primeira semana. Terça de chuva, três da tarde e nem uma pessoa. {1} já alinhou tudo por tamanho, por cor e por humor.', [
  ['Contar uma piada', 'A piada era ruim. {1} riu mais do silêncio depois dela. Quando a chuva parou, entrou gente, e vocês ainda estavam rindo.', { m: 6, h: 3 }],
  ['Ir para a calçada chamar', 'Você chamou a rua inteira, um por um, embaixo do guarda-chuva. Vieram quatro. Os quatro voltaram no dia seguinte.', { f: 4, s: -1 }],
  ['Fechar mais cedo e chorar um pouco', 'Você chorou no estoque, entre as caixas. {1} fingiu que procurava uma e te passou um lenço por cima da pilha.', { h: 2, m1: 8 }]
], { g: 'ini' });

// ======================================================================
// PARA QUALQUER RAMO
// ======================================================================
D('fiado', 'com loja mercado', '📒', 'Pode ser na sexta?', 'Seu {B} levou {um} e disse que paga sexta. Não disse qual.', [
  ['Anotar no caderno', 0.55, 'Na sexta ele veio, pagou e trouxe um bolo de fubá pelo atraso que nem teve.', { f: 4, c: 3 }, 'Já foram onze sextas. Ele acena do outro lado da rua, com carinho.', { c: -10 }],
  ['Apontar para a placa: "fiado só amanhã"', 'Você mandou fazer a placa. No dia seguinte ele voltou: "Já é amanhã?".', { f: -2, c: 4, x: 'f' }],
  ['Pagar do seu bolso e não contar', 'Você pôs o dinheiro no caixa quando ninguém olhava. {1} estava olhando.', { c: -6, h: 3, k: 3, m: 4 }]
]);
D('emfrente', 'rua', '🪞', 'Uma igualzinha, em frente', 'Abriu uma loja do outro lado da rua. A cor é a mesma, a placa é a mesma. O nome tem uma letra a mais.', [
  ['Baixar o preço', 0.45, 'Eles baixaram também. Vocês baixaram. Eles baixaram. Quando pararam, a rua inteira estava feliz e eles tinham fechado.', { c: -4, f: 9 }, 'Vocês passaram o ano vendendo quase de graça, um olhando para o outro pela vitrine.', { c: -20, f: 2 }],
  ['Atravessar a rua com um presente', 'Você levou um bolo. Eles tinham comprado o mesmo bolo para levar para você. Agora dividem o frete.', { f: 3, h: 4, c: 2 }],
  ['Mandar {1} espionar', 0.5, '{1} voltou com o cardápio, a tabela de preços e o telefone da gerente. "Isso eu guardo para mim", falou, sobre o telefone.', { f: 4, c: 6 }, '{1} foi espionar e voltou com uma proposta de emprego. Ficou com você, mas agora comenta do ar-condicionado de lá.', { m1: -8, f: -1 }]
], { n: 1 });
D('quebrou', '*', '🔧', 'Um barulho, depois nenhum', 'Às seis da manhã, {maq} fez um barulho, depois outro, depois nenhum. {1} já tirou o chapéu.', [
  ['Chamar a assistência técnica', 'O técnico olhou, coçou a cabeça e cobrou pela coçada. Mas ficou como novo.', { c: -10, m: 3 }],
  ['Chamar o cunhado que entende', 0.45, 'Ele abriu, assoprou, bateu e montou. Sobraram dois parafusos. Funciona até hoje, e os parafusos estão num pires.', { c: -2, f: 1, h: 3 }, 'Ele abriu, assoprou e disse "ih". Você pagou pelo conserto do conserto.', { c: -18 }],
  ['Dar um tapa do lado', 0.35, 'Voltou na hora. {1} fez uma marca de caneta no lugar do tapa, para o futuro.', { h: 5, m: 4 }, 'Agora está quebrado e com um amassado do tamanho da sua mão.', { c: -16 }]
]);
D('fiscal', 'fis acad pousada', '📋', 'A prancheta', 'A fiscal chegou na hora do almoço, com prancheta e sem pressa. Já anotou alguma coisa, e ainda está na porta.', [
  ['Mostrar tudo, sem esconder nada', 0.7, 'Ela conferiu, assinou e perguntou se podia comprar. Comprou dois, com nota.', { f: 4, h: 2 }, 'Ela achou um extintor vencido desde antes de você nascer. Foi junto com o ponto.', { c: -9 }],
  ['Oferecer um café e puxar conversa', 0.5, 'Ela aceitou, contou da filha e só depois multou. Foi a multa mais simpática que você já levou.', { c: -5, f: 2, h: 2 }, 'Ela anotou o café. Tem campo para isso.', { c: -9, f: -1 }],
  ['Distrair enquanto {1} esconde a escada', 0.35, 'A escada saiu por uma porta enquanto a fiscal entrava por outra. Pareceu ensaiado. Foi.', { c: 5, m: 5 }, 'A escada caiu. Foi o único barulho do dia, e foi bem alto.', { c: -14, k: -2 }]
], { n: 1 });
D('influ', 'rua pousada', '🤳', 'Parceria', 'Um influenciador com 900 mil seguidores quer tudo de graça em troca de "visibilidade". Já está fazendo pose.', [
  ['Aceitar', 0.5, 'Ele gravou, provou e chorou no vídeo. No sábado veio gente de outra cidade para chorar também.', { f: 9, c: -3 }, 'Ele postou com a localização errada. A loja errada bombou. Eles mandaram flores.', { c: -9 }],
  ['Cobrar normal', 'Ele fez cara de quem viu um boleto pela primeira vez. Pagou. {1} pediu para tirar uma foto da cena.', { c: 3, f: 1, m: 4 }],
  ['Pedir para ele lavar uma louça antes', 'Ele achou que era conteúdo e gravou. O vídeo "eu trabalhei por um dia" teve mais gente que os outros todos.', { f: 5, h: 4, c: -2 }]
]);
D('carnaval', '*', '🎭', 'Alguém vem na segunda?', 'Véspera de Carnaval. A equipe está em silêncio, olhando para você com um pouco de purpurina no rosto.', [
  ['Todo mundo de folga', 'Você fechou e foi ver o bloco passar. {1} estava em cima do carro de som. Você não sabia que [ele|ela]1 tocava.', { c: -8, m: 12, h: 4 }],
  ['Abrir, com hora extra', 'Vendeu bem. Um pirata pagou com moedas de chocolate, e {1} aceitou.', { c: 9, m: -6 }],
  ['Abrir fantasiado', 'Você foi de geladeira. Ficou pres[o|a] na porta do banheiro por vinte minutos, e a fila só aumentou.', { c: 4, f: 4, m: 2, h: 2, s: -1 }]
], { n: 1, se: k => k.G.country === 'BR' });
D('estrelas', 'rua pousada startup banco', '⭐', 'Duas estrelas', 'Apareceu uma avaliação: "Muito bom, atendimento ótimo, voltarei sempre. Duas estrelas, porque a vida não é perfeita."', [
  ['Responder com educação', 'Você agradeceu. A pessoa subiu para três. "Porque a resposta foi boa." Já é um caminho.', { f: 2 }],
  ['Responder com sinceridade', 0.5, 'Você escreveu: "Concordo sobre a vida". O país inteiro compartilhou.', { f: 8, h: 3 }, 'Você escreveu três parágrafos às duas da manhã. {1} apagou às sete.', { f: -4, h: -2 }],
  ['Imprimir e pôr na porta', 'Muita gente entra só para ver se a vida é perfeita aqui dentro. {1} atende todo mundo com duas estrelinhas no crachá.', { f: 4, m: 3 }]
]);
D('fornec', 'fis pousada', '📦', 'O preço subiu', 'O fornecedor ligou com voz de velório: tudo subiu 30%. Mas ele tem um primo que faz mais barato.', [
  ['Ficar com o de sempre e apertar', 'Você apertou daqui e dali. Ninguém percebeu, menos o seu ombro.', { c: -10, f: 3 }],
  ['Experimentar o primo', 0.4, 'O primo é melhor. O fornecedor antigo soube e mandou um cartão: "Família é isso".', { c: 12, f: 1 }, 'O primeiro lote veio com cheiro. O segundo veio com explicação.', { c: 5, f: -8 }],
  ['Subir o preço e avisar na porta', 'Você escreveu um cartaz explicando tudo, com conta e desenho. Teve gente que pagou a mais "pelo desenho".', { c: 7, f: -3 }]
]);
D('buraco', 'rua', '🚧', 'O buraco', 'A prefeitura abriu um buraco bem na sua frente, pôs dois cones e foi embora. Isso foi em março.', [
  ['Fazer uma ponte com tábua', 'A ponte virou atração. As crianças pedem para entrar e sair. {1} cobra pedágio em sorriso.', { c: -3, f: 4 }],
  ['Fazer aniversário para o buraco', 'Com bolo, vela e convidados. Saiu no jornal. Taparam em dois dias, com a vela dentro.', { c: -4, f: 7, h: 4 }],
  ['Reclamar por todos os canais', 'Você tem 41 protocolos. Um deles, somado, dá o telefone de alguém. O buraco continua, com um peixe.', { c: -8, h: -3 }]
]);
D('apagao', 'fis acad pousada', '🕯️', 'Acabou a luz', 'Sexta-feira, sete da noite, casa cheia, e a luz do bairro inteiro foi embora de uma vez.', [
  ['Vela, violão e seja o que for', 'Alguém tinha um violão. Sempre tem. Ninguém foi embora quando a luz voltou, e um senhor pediu para apagar.', { f: 6, h: 5, c: -3 }],
  ['Fechar e anotar as contas de cabeça', '{1} lembrou de todas as contas. Só trocou as pessoas.', { c: -7 }],
  ['Dar o que ia estragar', 'Você distribuiu na calçada, à luz de celular. No outro dia apareceu um gerador, emprestado, sem bilhete.', { c: -8, f: 5, k: 4 }]
]);
D('quermesse', 'com loja mercado pousada', '🎪', 'A festa da rua', 'Vai ter festa na rua, com pescaria, quadrilha e correio elegante. Querem saber se {n} entra com uma barraca.', [
  ['Barraca, bandeirinha e tudo', 'Você vendeu até o que não era para vender. As bandeirinhas ficaram bonitas demais para tirar.', { c: 5, f: 4, x: 'b', s: -1 }],
  ['Só mandar um prêmio para a rifa', 'O prêmio saiu para você. Você não tinha comprado número. Ninguém soube explicar.', { c: -3, f: 2 }],
  ['Aproveitar que a rua encheu e ficar com a porta aberta', 'Foi o melhor dia do ano no caixa. Na quadrilha, sentiram a sua falta na hora do "olha a cobra".', { c: 9, f: -2 }]
], { se: k => k.G.country === 'BR' });
D('uniforme', '*', '👕', 'Uniforme novo', '{1} desenhou um uniforme. Tem gola, tem brilho e tem uma capa curta que "é opcional, mas eu recomendo".', [
  ['Aprovar com a capa', 'Todo mundo de capa. Uma criança pediu autógrafo para {1}. Agora [ele|ela]1 entra pela porta fazendo pose.', { c: -5, m: 8, f: 3 }],
  ['Aprovar sem a capa', '{1} concordou, dobrou a capa e guardou na gaveta. De vez em quando você vê a gaveta aberta.', { c: -5, f: 3, m1: -3 }],
  ['Deixar como está', 'Cada um continua vindo como quer. Um dia todos vieram de azul, por acaso, e os clientes acharam chique.', { m1: -5, c: 3 }]
], { n: 1 });
D('musica', 'rua pousada', '📻', 'O volume', 'Um {c} pediu para baixar a música. Outro pediu para aumentar. Os dois estão olhando para você.', [
  ['Deixar {1} escolher', '{1} pôs um disco que só tem barulho de chuva. Venderam onze guarda-chuvas, e vocês não vendem guarda-chuva.', { c: 4, m1: 6 }],
  ['Desligar', 'No silêncio, dava para ouvir todo mundo mastigando os próprios pensamentos. Ficaram mais tempo.', { f: 1 }],
  ['Fazer uma votação no papel', 'Deu empate, com um voto para "gato". Ninguém sabe o que era para tocar.', { f: 2, h: 3 }]
], { n: 1 });
D('exchefe', '*', '🪑', 'Um currículo conhecido', 'Chegou um currículo {nL}. Você leu o nome e sentou. É do seu antigo chefe. Pede "qualquer vaga, começo segunda".', [
  ['Contratar', 'Ele chegou às oito em ponto e perguntou onde ficava o ponto. Você mostrou. Na sexta, disse que você é [um|uma] chefe melhor do que ele foi. Não olhou para você.', { h: 5, k: 3, fn: 'exchefe' }],
  ['Marcar uma entrevista longa, com cafezinho', 'Você perguntou onde ele se via em cinco anos. Ele riu. Você também. Não tinha vaga, mas você indicou uma, e ele conseguiu.', { h: 5, k: 2 }],
  ['Deixar na pilha', 'Você pôs embaixo de todos. De noite levantou, pegou, leu de novo e pôs no meio.', { h: -2, k: -1 }]
], { se: k => (k.G.jobsHad || []).length > 0 && k.e.eq.length < 5 && !k.G.job, g: 'raro' });
D('gorjeta', 'com acad pousada mercado', '🫙', 'A caixinha', 'A caixinha de gorjetas amanheceu vazia. Ninguém sabe de nada. {1} não sabe com muita força.', [
  ['Repor do seu bolso e não perguntar', 'Uma semana depois, a caixinha amanheceu com o dobro e um papel: "desculpa". Você guardou o papel.', { c: -5, m: 6, h: 4 }],
  ['Olhar a câmera', 'Foi um gato. Levou nota por nota, com calma, por uma fresta. Tem uma vida inteira ali dentro da parede.', { f: 2, h: 3 }],
  ['Reunir todo mundo e apagar a luz por um minuto', 'Quando acendeu, a caixinha estava cheia e faltava uma cadeira.', { c: -3, m: -2, h: 2 }]
], { n: 2 });
D('famosa', 'com loja acad pousada', '🕶️', 'De óculos escuros', 'Entrou uma atriz de novela, de chapéu, lenço e óculos escuros. Pediu segredo falando alto.', [
  ['Guardar segredo', 'Você não contou para ninguém. Ela voltou no mês seguinte e contou para todo mundo.', { f: 6 }],
  ['Pedir uma foto para a parede', 'Ela fez a pose antes de você terminar de pedir. O lenço caiu sozinho. O vento era de um ventilador que ela trouxe.', { f: 3, ft: ['ff', 'A atriz que não queria ser reconhecida.'] }],
  ['Não reconhecer', 'Você perguntou o nome para o pedido. Ela sorriu de um jeito diferente, pequeno, e deu o nome de batismo.', { h: 4, f: 1 }]
]);
D('grafite', 'rua', '🎨', 'A parede do lado', 'Uma menina de mochila manchada pediu a sua parede. "Eu pago com desenho." Mostrou o caderno. É muito bom.', [
  ['Entregar a parede', 'Ela pintou dois dias e uma noite. Agora tem gente que tira foto da parede e, de brinde, entra.', { f: 5, h: 3, c: -2, x: 'g' }],
  ['Pedir que ela pinte só o nome da loja', 'Ela pintou o nome com letra bonita e, no cantinho, um ratinho te olhando. Você deixou o ratinho.', { f: 2, x: 'g' }],
  ['Agradecer e dizer que não', 'Ela pintou a parede da frente. É linda. Dá para ver bem, aí de dentro.', { f: -2 }]
], { se: k => !k.x('g') });
D('luzinhas', 'com loja pousada', '✨', 'Seiscentas lâmpadas', '{1} achou no estoque um varal de luzinhas com seiscentas lâmpadas. "Se queimar uma, apagam todas. É romântico."', [
  ['Pendurar', 'Queimou uma. Vocês acharam em quatro horas. Quando acendeu, a rua fez "ahhh", e um casal parou de brigar.', { c: -3, f: 4, x: 'l', m: 2 }],
  ['Guardar para o Natal', 'No Natal ninguém lembrou onde estava. {1} lembrou em março.', {}],
  ['Vender por metro', 'Vendeu tudo em uma tarde. Agora o bairro brilha, e a sua porta é o único escuro.', { c: 6, f: -2 }]
], { n: 1, se: k => !k.x('l') });
D('plantas', 'rua pousada startup banco', '🪴', 'Precisa de verde', 'Uma {c} disse que o lugar é ótimo, mas "não tem uma folha". Saiu e voltou com dois vasos.', [
  ['Adotar os vasos', 'Todo dia alguém rega. Descobriram na sexta que todo mundo rega. Trocaram por plantas que gostam de lama.', { f: 3, x: 'p' }],
  ['Comprar plantas de plástico', 'Ficaram ótimas. {1} rega assim mesmo.', { c: -3, x: 'p', m1: 2 }],
  ['Dizer que a gente prefere sol', 'Ela levou os vasos para a loja da frente. Lá, já deram flor.', { f: -2, c: 2 }]
], { se: k => !k.x('p') });
D('tvjogo', 'com mercado acad', '📺', 'O jogo', 'Hoje tem final, e a televisão mais próxima é a da farmácia. {1} trouxe uma de casa, "por acaso".', [
  ['Ligar e assumir', 'Gol aos 44 do segundo tempo. Abraçaram você, abraçaram {1}, abraçaram o fiscal. Ninguém pagou a última rodada, e tudo bem.', { c: 4, f: 3, x: 't', h: 3 }],
  ['Ligar sem som', 'Assistiram em silêncio total, com legenda. No gol, bateram palmas de leve. Foi estranho e muito elegante.', { c: 2, f: 1, x: 't' }],
  ['Aqui não', 'Você ficou com o único lugar vazio da cidade, ouvindo os gritos dos outros.', { c: -5, h: -1 }]
], { n: 1, se: k => !k.x('t') });
D('gato', 'rua pousada startup', '🐈', 'Decidiu ficar', 'Um gato laranja entrou, olhou o estoque, olhou você e deitou em cima da nota fiscal. Decidiu ficar.', [
  ['Contratar', 'Cargo: gerente de vitrine. Dorme dez horas, atende duas. É o funcionário mais fotografado que você já teve.', { f: 4, h: 5, x: 'j', c: -2 }],
  ['Achar uma casa para ele', '{1} achou uma casa ótima. O gato passou a noite lá e às oito estava na sua porta, esperando abrir.', { h: 3, x: 'j', k: 2 }],
  ['Pôr para fora com educação', 'Ele saiu, deu a volta e entrou pelos fundos. Vocês têm um acordo: você finge que não vê até as onze.', { c: 1, f: 1, x: 'j' }]
], { se: k => !k.x('j') });
D('cavalete', 'com loja mercado', '🖍️', 'O cavalete', '{1} comprou um cavalete com lousa para pôr frases na calçada. Pergunta o que escrever primeiro.', [
  ['A promoção do dia', 'Funciona. As pessoas leem, entram e perguntam se ainda vale. Vale. É de hoje.', { c: 5, x: 'c' }],
  ['Uma frase de efeito', '{1} escreveu "Entre. O pior já passou". Entraram três pessoas chorando.', { f: 4, x: 'c' }],
  ['Deixar {1} escolher todo dia', 'Segunda: "Hoje não". Terça: "Tá, hoje sim". A rua toda acompanha como se fosse novela.', { f: 3, m1: 7, x: 'c' }]
], { n: 1, se: k => !k.x('c') });
D('contador', '*', '🧾', 'Um erro a seu favor', 'O contador ligou baixinho: achou um erro de três anos atrás. A seu favor. Se ninguém falar nada, ninguém vai saber.', [
  ['Corrigir e pagar', 'O contador ficou em silêncio e disse: "Eu ia mudar de profissão. Vou ficar".', { c: -11, k: 5, h: 2 }],
  ['Não falar nada', 0.7, 'Ninguém soube. Você sabe. Toda carta com brasão faz o seu café esfriar.', { c: 8, k: -4, h: -2 }, 'Souberam. A carta veio com três carimbos e uma tabela.', { c: -22, k: -2, h: -4 }],
  ['Perguntar o que ele faria', 'Ele pensou muito. "Eu dormiria melhor." Vocês parcelaram.', { c: -9, k: 4, h: 3 }]
], { se: anos(3) });
D('sumiu', 'fis', '📦', 'Faltam catorze', 'Na contagem do estoque faltam catorze {p}. Ontem também eram catorze. Anteontem, catorze.', [
  ['Contar de novo, com {1}', 'Eram os catorze da vitrine. Todo ano são os catorze da vitrine.', { m1: 3, h: 1 }],
  ['Instalar uma câmera', 'A câmera mostrou você, às dez da noite, levando um. "Para provar." Catorze noites.', { c: -5, h: 3 }],
  ['Arredondar', 'O contador perguntou o que é "mais ou menos cheio". Você explicou com as mãos.', { c: -4, m: 2 }]
], { n: 1 });
D('casal', 'com loja acad pousada mercado', '💞', 'Foi aqui', 'Um casal entrou de mãos dadas e parou num ponto do piso. "Foi aqui. Eu pisei no pé dela." Querem casar no mesmo lugar.', [
  ['Afastar o balcão e fazer a festa', 'Casaram em cima da lajota do pisão. {1} foi testemunha. No beijo, o noivo pisou de novo, de nervoso.', { c: -8, f: 6, h: 6, ft: ['ca', 'O casamento na lajota do pisão.'] }],
  ['Oferecer só a lajota', 'Você arrancou a lajota e deu de presente. No lugar ficou um quadrado de cimento com a data.', { c: -3, f: 3, h: 4 }],
  ['Cobrar como evento', 'Pagaram com gosto e pediram nota. Desde então tem lista: mais três casais juram que foi aqui.', { c: 9, f: 1 }]
], { se: anos(4) });
D('moedas', 'com loja mercado', '🪙', 'Dois e trinta e cinco', 'Uma menina de uns seis anos pôs {$2} em moedas no balcão, uma por uma, e pediu {um}. Não dá nem para o guardanapo.', [
  ['"Está certinho", e entregar', 'Ela contou o troco que você inventou. Voltou no sábado com mais {$2} e uma amiga.', { c: -3, f: 3, h: 5, k: 3 }],
  ['Explicar o preço, com calma', 'Ela ouviu tudo, pensou e perguntou: "E quanto é um pedaço?". Você vendeu um pedaço. Virou item do cardápio.', { c: 2, f: 2, h: 2 }],
  ['Trocar por um desenho', 'O desenho está na parede: a loja, um sol e você com três braços. Os três ajudando.', { c: -3, h: 6, ft: ['de', 'Você com três braços, segundo uma freguesa de seis anos.'] }]
]);
D('devolve', 'com loja mercado', '💌', 'Um envelope', anosTxt(), [
  ['Emoldurar a carta', 'A carta está na parede, ao lado do extintor. Tem gente que lê, disfarça e deixa uma gorjeta grande demais.', { c: 4, h: 6, f: 2, ft: ['cr', 'A carta de quem voltou para pagar.'] }],
  ['Procurar quem mandou', 'Você achou. É professor, em outra cidade. Vocês conversaram uma hora. Ele perguntou se {1} ainda canta.', { h: 7, k: 3 }],
  ['Usar para o fiado de alguém', 'Você riscou o nome de uma pessoa do caderno. Ela nunca soube por quê. Já são dois envelopes de distância.', { h: 5, k: 6, f: 2 }]
], { se: anos(14), g: 'raro' });
function anosTxt() { return 'Chegou um envelope sem remetente. Dentro, {$300} e um papel: "Quando eu era criança, eu roubei {um} aqui. Vocês viram e não falaram nada. Obrigado pelas duas coisas."'; }
D('tcc', '*', '🎓', 'Objeto de estudo', 'Uma estudante quer fazer o trabalho de conclusão sobre {n}. O título provisório tem duas linhas e a palavra "territorialidade".', [
  ['Abrir a loja para ela', 'Ela passou três meses anotando. Na defesa, a banca aplaudiu. Você descobriu que vende "pertencimento".', { f: 4, h: 4 }],
  ['Oferecer estágio', 'O trabalho ficou sem conclusão, porque ela não quis mais sair.', { c: 3, m: 4, fn: 'estagio' }],
  ['Responder só por e-mail', 'Ela escreveu "[o proprietário mostrou-se evasivo|a proprietária mostrou-se evasiva]". Está certo. Está encadernado.', { f: -1 }]
], { se: k => k.b.yrs >= 5 && k.e.eq.length < 5 });
D('aluguel', 'rua startup', '🏠', 'O dono do prédio', 'O dono do imóvel quer dobrar o aluguel. Trouxe um gráfico feito à mão, com a seta para cima bem reforçada.', [
  ['Negociar na mesa, com café', 0.6, 'Ele tomou quatro cafés, reclamou do joelho e fechou em um aumento pequeno. E um café por dia, vitalício.', { c: -5, f: 1 }, 'Ele tomou os quatro cafés e dobrou assim mesmo.', { c: -17 }],
  ['Fazer o seu gráfico', 'O seu tinha a rua vazia dos dois lados. Ele olhou muito tempo. "Bom desenho", disse, e dividiu o aumento por três.', { c: -7, h: 3 }],
  ['Falar que vai embora', 0.4, 'Metade da rua foi bater na porta dele. Ele pediu desculpa em pé, na calçada.', { f: 7, h: 4 }, 'Ele disse "ah, tá". Você voltou atrás com bastante dignidade e pagou.', { c: -14, h: -3 }]
], { se: k => k.e.p !== 'casa' });
D('proposta', '*', '💼', 'Uma proposta', 'Dois homens de terno igual, da rede Mastodonte, puseram uma mala em cima do balcão. Querem comprar {n} e "manter a essência". A essência seria o letreiro.', [
  ['Recusar', 'Eles subiram a oferta. Você ofereceu um café. Tomaram, olharam um para o outro e um deles pediu emprego.', { f: 5, h: 5 }],
  ['Perguntar o que a equipe acha', '{1} disse: "Eu vou aonde você for, mas não vou aonde eles forem". Você devolveu a mala.', { m: 10, f: 2, h: 4 }],
  ['Ouvir o valor', 'O valor era bom. Você dormiu com ele na cabeça e acordou olhando para a chave.', { fn: 'oferta' }]
], { se: k => k.b.yrs >= 6 && !k.e.so, g: 'raro' });
D('socio', '*', '🤝', 'Um sócio sorridente', '{B}, de dentes muito brancos, quer comprar 30% {dL}. Paga na hora. Trouxe caneta, contrato e uma cadeira para ele.', [
  ['Aceitar o dinheiro', '{B} assinou, sentou na cadeira e chamou todo mundo de "time". {1} trocou a senha do caixa.', { fn: 'socio', m: -3 }],
  ['Recusar', 'Ele deixou o cartão. No verso estava escrito: "até logo".', { f: 1, h: 2 }],
  ['Ler o contrato inteiro na frente dele', 'Na página 11 dizia que o letreiro também ficava com ele. Você riscou. Ele riscou o seu risco. Foi embora assobiando, com a cadeira.', { h: 4 }]
], { se: k => k.b.yrs >= 3 && !k.e.so && !k.e.pc && !k.b.rv, g: 'raro' });
D('socio2', '*', '🪧', 'A ordem alfabética', '{S}, o sócio dos dentes, encomendou um letreiro novo com o nome dele primeiro. Diz que "é só a ordem alfabética". Não é.', [
  ['Comprar a parte dele de volta', 'Você pôs o dinheiro em cima do balcão. {S} contou, sorriu e saiu de costas, para a cadeira não ver.', { fn: 'recompra', m: 8 }],
  ['Mandar o letreiro para a casa dele', 'Chegou de caminhão, na hora do almoço de família. Ele pendurou. Hoje a casa dele parece uma firma, e ele anda mais calmo.', { h: 5, m: 4 }],
  ['Vender o resto para ele', 'Você tirou o avental, dobrou e deixou em cima da cadeira dele.', { fn: 'vendesocio' }]
], { se: k => k.e.so && k.G.year - k.e.so.y >= 2 });
D('letra', 'rua', '🔤', 'Sumiu uma letra', 'Levaram uma letra do letreiro de noite. Só uma. Agora ele diz outra coisa, e a outra coisa é pior.', [
  ['Repor a letra', 'A nova é um pouco mais clara que as outras. Só você vê. Todo dia.', { c: -6, f: 1 }],
  ['Deixar assim', 'Pegou. Tem gente marcando encontro pelo nome errado. O carteiro também mudou.', { f: 4, h: 2 }],
  ['Pendurar um cartaz: "Devolva o nosso O"', 'Devolveram um O. Não era o de vocês. Era melhor.', { f: 5, h: 4 }]
]);
D('velorio', 'com mercado', '⚰️', 'Depois da missa', 'Uma família inteira entrou de preto, sem saber o que pedir. Alguém falou: "Ele gostava daqui".', [
  ['Juntar as mesas e servir', 'Comeram, choraram, riram de uma história de guarda-chuva. No fim, a viúva perguntou quanto era. {1} disse que já estava pago.', { c: -8, k: 5, h: 4, f: 3 }],
  ['Perguntar o que ele pedia', 'Todo mundo pediu o mesmo que ele. Um deles não gostava e comeu até o fim.', { c: 3, h: 4, f: 3 }]
], { se: anos(6), n: 1, g: 'raro' });

// ======================================================================
// COMIDA
// ======================================================================
D('enc400', 'com', '🛵', 'Quatrocentas para amanhã', 'São seis da tarde. O telefone tocou: 400 {p} para amanhã, às nove. {1} já está de avental, balançando a cabeça que não.', [
  ['Aceitar', 0.55, 'Vocês viraram a noite. Às 8h58 saiu a última caixa. {1} dormiu sentad[o|a]1, com um pano no ombro, sorrindo.', { c: 20, m: 3, s: -2, ft: ['en', 'As 400 {p}, às 8h58.'] }, 'Às nove tinham 312 e uma equipe que não lembrava o próprio nome. O cliente contou. Uma por uma.', { c: -4, m: -7, s: -2 }],
  ['Aceitar e pedir ajuda para a rua', 'Veio a vizinha, o carteiro e duas pessoas que ninguém conhece até hoje. Entregaram 407. Sete são mistério.', { c: 8, f: 5, h: 4, ft: ['en', 'As 407 {p} e as duas pessoas que ninguém conhece.'] }],
  ['Recusar', 'O cliente encomendou na rede Mastodonte. No dia seguinte ligou de novo, só para desabafar.', { m: 5, f: 1, c: -2 }]
], { n: 1 });
D('mudou', 'com', '😐', 'Está diferente', 'Um freguês antigo mordeu, parou e pôs de volta no prato. "Mudou alguma coisa." Vocês não mudaram nada.', [
  ['Refazer na frente dele', 'Ele acompanhou tudo. Mordeu de novo. "Agora sim." Era igual. {1} jura que era igual.', { f: 4, c: -2 }],
  ['Pedir segredo e oferecer sobremesa', 'Ele aceitou. Agora toda semana tem alguma coisa diferente.', { c: -5, f: 2 }],
  ['Dizer que quem mudou foi ele', 'Ele ficou olhando a rua. "Pode ser." Pagou, deixou gorjeta e foi andar um pouco.', { h: 2, f: 1, c: 1 }]
], { se: anos(3) });
D('critico', 'com', '🥸', 'O bigode', 'Na mesa do canto tem um homem de bigode falso, anotando. O bigode caiu na comida. É o crítico do jornal.', [
  ['Fingir que é só um bigode', 'Ele escreveu: "Casa honesta, equipe discreta". Devolveram o bigode pelo correio, limpo.', { f: 6 }],
  ['Caprichar três vezes mais', 0.5, 'Ele escreveu uma página inteira e usou a palavra "epifania". {1} procurou no dicionário e mandou emoldurar.', { f: 10, c: -5 }, 'Ele achou "ensaiado". O bigode já estava torto quando ele disse isso.', { f: -4, c: -5 }],
  ['Pôr um bigode em toda a equipe', 'Ele olhou em volta. Demorou. Riu tanto que perdeu o dele de vez. Quatro estrelas e meia.', { f: 8, m: 6, h: 4, c: -2 }]
], { n: 1 });
D('fio', 'com', '🧑‍🦲', 'Um fio de cabelo', 'Um cliente achou um fio de cabelo loiro e comprido na comida. Você olha para a equipe. Ninguém tem cabelo assim.', [
  ['Pedir desculpa e trocar', 'Trocaram. Veio outro, igual. Agora é um mistério, e ele volta toda semana para acompanhar.', { c: -4, f: 1 }],
  ['Investigar', 'Era da peruca do entregador de verduras. Ele chorou. Vocês guardaram segredo e deram uma touca.', { h: 4, k: 3 }],
  ['Rede para todo mundo, inclusive para o cliente', 'Virou moda. Teve gente que pediu a touca para levar.', { f: 3, c: -3 }]
]);
D('desafio', 'com', '🏆', 'Quem comer trinta', '{1} pôs um cartaz: "Quem comer 30 {p} não paga". Entrou um rapaz magro, sentou e pediu um guardanapo de pano.', [
  ['Honrar o cartaz', 0.5, 'Ele parou na 22, em paz. Pagou tudo e levou oito para a mãe. Vieram outros 40 tentar.', { c: 12, f: 3 }, 'Ele comeu 34. "É que eu perdi a conta." A foto dele está na parede. Está proibido de voltar com os irmãos.', { c: -9, f: 6, ft: ['ds', 'O rapaz das 34. Os irmãos são maiores.'] }],
  ['Rasgar o cartaz na frente dele', 'Ele fez uma cara tão triste que você deu cinco. Ele comeu {oP}s cinco sorrindo, já de pé.', { c: -2, f: -3 }]
], { n: 1 });
D('pimenta', 'com', '🌶️', 'A pimenta da casa', 'Um senhor pôs três colheres da pimenta da casa. {1} avisou duas vezes. Ele disse que é "acostumado".', [
  ['Deixar', 'Ele ficou roxo, depois transparente. Bebeu a água do vaso. Voltou no dia seguinte com dois amigos "acostumados".', { f: 5, c: 3 }],
  ['Trocar a colher por um conta-gotas', 'Agora servem com conta-gotas, luva e um termo. Vendem o vidrinho na saída.', { c: 7, f: 2 }],
  ['Tirar da mesa para sempre', 'Fizeram um abaixo-assinado. Tinha 90 nomes e uma mancha.', { f: -4, h: 1 }]
], { n: 1 });
D('pendurado', 'com', '🍽️', 'Já está pago', 'Uma {c} pagou o dobro e levou só {um}. "O resto é para quem precisar." Agora tem um papelzinho pendurado, e ninguém sabe a regra.', [
  ['Criar um varal', 'O varal nunca mais ficou vazio. Quem pega, dobra o papel com cuidado. Quem pendura, não assina.', { f: 6, k: 5, h: 4, c: -4 }],
  ['Entregar para o primeiro que pedir', 'Foi um rapaz de mochila. Dois anos depois ele voltou e pendurou dez.', { k: 3, h: 4, f: 2 }],
  ['Guardar no caixa', 'Ficou no caixa. Toda vez que abre, ele está lá, olhando.', { h: -3, c: 1 }]
]);
D('app', 'com', '📱', 'O aplicativo de entrega', 'O aplicativo quer {n} na lista. Fica com 27% de cada pedido e manda um entregador por três ruas de distância.', [
  ['Entrar', 0.55, 'Os pedidos dobraram. A cozinha também. Você descobriu que tem fregueses que nunca viu.', { c: 9, f: 3, m: -3 }, 'Entre taxas e batata fria, o ano inteiro rendeu uma mochila térmica.', { c: -8, f: -2 }],
  ['Pôr {1} de bicicleta', '{1} entrega, conversa, volta em duas horas e sabe de tudo. Três fregueses pedem só para ouvir.', { f: 4, m1: 4, c: -1 }],
  ['Só no balcão', 'Quem quer, vem. Quem não vem, manda alguém. Quem manda alguém, um dia vem.', { f: 1 }]
], { n: 1 });
D('ingred', 'com', '🍅', 'O preço do tomate', 'O quilo do tomate está mais caro que o prato inteiro. Na rua, já estão guardando em cofre.', [
  ['Tirar o tomate', 'Você riscou o tomate de tudo. Um freguês perguntou se podia trazer o dele. Trouxe, num estojo.', { c: 6, f: -4 }],
  ['Manter e sorrir', 'Você sorriu até setembro. O sorriso está nas fotos. Olhando bem, treme.', { c: -11, f: 4 }],
  ['Plantar no fundo', 'Deu três tomates. {1} pôs nome. Ninguém teve coragem de cortar o terceiro.', { c: -4, h: 4, m1: 5 }]
], { n: 1 });
D('dieta', 'com', '🥬', 'Versão leve', 'Pediram uma versão leve de {um}. Sem fritura, sem farinha, sem graça. {1} está segurando a mesa.', [
  ['Criar a versão leve', 0.5, 'Ficou bom. {1} provou escondid[o|a]1, três vezes, e negou as três.', { f: 5, c: 3 }, 'Parece uma ideia. A pessoa comeu com muito respeito e não voltou.', { c: -5, f: -2 }],
  ['Servir a normal e chamar de leve', 'Todo mundo achou incrível "para ser leve". Você não dorme bem às quintas.', { c: 7, k: -3 }],
  ['Explicar que aqui é assim', 'A pessoa respirou fundo e pediu duas das normais. "Eu precisava que alguém dissesse."', { c: 2, f: 2 }]
], { n: 1 });
D('p_feira', 'pastel', '🍌', 'A vaga da banana', 'São cinco da manhã, e o homem da banana montou a banca dele em cima da sua vaga. Diz que está ali desde antes da feira existir.', [
  ['Dividir a vaga', 'Ele cede as bananas, você cede a gordura. Nasceu o pastel de banana mais velho da rua, com briga de receita incluída.', { c: 5, f: 4 }],
  ['Chamar o fiscal da feira', 'O fiscal mediu com os pés. A vaga é do meio-fio. Os dois tiveram que andar um metro.', { c: -3, f: -1 }],
  ['Chegar às quatro da próxima vez', 'Você chegou às quatro. Ele, às três e meia. Hoje os dois dormem lá e jogam dominó.', { s: -2, h: 4, f: 1 }]
]);
D('p_caldo', 'pastel', '🥤', 'A cana', 'A máquina de caldo de cana mastigou uma cana, um pano e parte de um cartaz. O caldo saiu mais bonito que nunca.', [
  ['Jogar fora e limpar tudo', 'Vocês desmontaram peça por peça. Dentro tinha uma colher que sumiu faz dois anos.', { c: -4, f: 2 }],
  ['Provar antes de decidir', 'Você provou. Tinha gosto de promoção. Jogou fora, mas pensou.', { c: -3, h: 3 }]
]);
D('p_vento', 'pastel', '💨', 'Só veio vento', 'Uma freguesa abriu o pastel e não tinha nada dentro. Ela segurou o vento na mão, olhando para você.', [
  ['Dar outro, bem recheado', 'O outro pesava meio quilo. Ela precisou das duas mãos e do marido.', { c: -2, f: 3 }],
  ['Chamar de pastel de vento e cobrar metade', 'Ela riu e pediu mais um. Agora tem fila para o de vento, e ele não custa quase nada.', { c: 8, f: 2 }],
  ['Culpar a física', 'Você explicou o vapor, a pressão e a massa. Ela é professora de física. Corrigiu duas coisas.', { f: -1, h: 2 }]
]);
D('f_vaga', 'foodtruck', '🅿️', 'Alguém estacionou', 'Tem um carrinho pequeno estacionado bem na vaga {dL}. No vidro, um bilhete: "volto em cinco minutos". A data é de quinta.', [
  ['Vender em volta dele', 'Usaram o capô de mesa. Quando o dono voltou, tinha gente fazendo aniversário em cima do carro dele. Ele ficou para o bolo.', { c: 3, f: 4 }],
  ['Rodar atrás de outro lugar', 'Você parou em frente a um cursinho em dia de simulado. Vendeu tudo em quarenta minutos e respondeu duas questões.', { c: 7 }],
  ['Chamar o guincho', 'Vieram e guincharam vocês.', { c: -12, h: -2 }]
]);
D('f_festival', 'foodtruck', '🎡', 'Festival', 'Convidaram {n} para um festival com 80 trailers. A taxa é alta, e a previsão é de chuva com vento lateral.', [
  ['Ir', 0.5, 'O sol abriu só em cima de vocês. A fila deu duas voltas e encontrou com ela mesma.', { c: 16, f: 4 }, 'Choveu de baixo para cima. Vocês venderam 11 e salvaram a barraca do vizinho, que voou.', { c: -14, h: 1, k: 2 }],
  ['Ficar no ponto de sempre', 'Com os 80 trailers longe, a cidade inteira só tinha você. Foi um sábado bonito.', { c: 6 }]
]);
D('f_estrada', 'foodtruck', '🛣️', 'A placa errada', 'Você pegou a saída errada e parou numa cidade de 900 habitantes. Nunca tinham visto {um} que chega andando.', [
  ['Abrir a janela e vender', 'Atendeu os 900. O prefeito fez discurso. Ofereceram uma rua com o seu nome, mas é a única.', { c: 10, f: 3, h: 4 }],
  ['Pedir informação e voltar', 'O senhor da informação falou por uma hora e te deu queijo. Você voltou com cheiro de queijo e paz.', { h: 5, c: -2 }]
]);
D('l_escola', 'lanch pastel mercado', '🎒', 'Meio-dia e dez', 'A escola soltou. Entraram 63 crianças em onze segundos. Todas querem {um} e o troco em bala.', [
  ['Abrir uma fila só para elas', 'Elas organizaram a própria fila, com líder, regra e castigo. Funciona melhor que a dos adultos.', { c: 7, f: 3 }],
  ['Subir numa cadeira e pedir silêncio', 'Ficou silêncio. Aí uma disse "[ele|ela] está em cima da cadeira", e acabou tudo.', { h: 2, c: 2, m: 3 }],
  ['Se esconder no estoque com {1}', 'Quando vocês saíram, estava tudo vendido, limpo e com o dinheiro certo em cima do balcão. Ninguém explicou.', { c: 5, m1: 6 }]
], { n: 1 });
D('l_cafe', 'lanch', '☕', 'O café', 'A equipe se dividiu: metade quer café coado no pano, metade quer máquina italiana. Não estão se falando desde as nove.', [
  ['Pano', 'O pano já tem onze anos e uma opinião. O café sai lento, e ninguém reclama do lento.', { f: 4 }],
  ['Máquina', 'A máquina faz vapor, espuma e um barulho de trem. {1} aprendeu a desenhar uma folha. Só sai peixe.', { c: -9, f: 6, m: 2 }],
  ['Os dois, e que vença o melhor', 'Seis meses de disputa, placar na parede. Venceu o chá, por um voto.', { c: -4, f: 4, h: 3 }]
], { n: 2 });
D('r_quarenta', 'rest', '📞', 'Mesa para quarenta', 'Reserva para quarenta pessoas, às oito, em nome de Silva. São oito e vinte. Chegaram dois Silvas, que não se conhecem.', [
  ['Esperar mais um pouco', 0.45, 'Às nove chegaram os 38, num ônibus, cantando. Eram um coral. Cantaram a conta também.', { c: 15, f: 4, h: 3 }, 'Eram só os dois. Sentaram na mesa de quarenta, cada um numa ponta. Na sobremesa, já estavam lado a lado.', { c: -9, h: 3 }],
  ['Liberar as mesas', 'Encheu em dez minutos. Às dez ligaram: "É amanhã, né?".', { c: 6, f: -1 }]
]);
D('r_vinho', 'rest', '🍷', 'Notas de madeira', 'Um cliente girou o vinho, cheirou, fechou os olhos e perguntou a safra. É o da caixinha.', [
  ['Dizer a verdade', 'Ele abriu os olhos. Pediu mais uma taça. "Excelente caixa."', { f: 3, h: 3 }],
  ['Dizer que é de família', 'Ele comprou três garrafas. {1} passou a tarde enchendo garrafa com funil.', { c: 10, k: -4 }],
  ['Chamar {1} para explicar', '{1} falou por oito minutos sobre "a uva e a saudade". Aplaudiram. Ninguém sabe o que tinha na taça.', { c: 5, f: 3, m1: 6 }]
], { n: 1 });
D('r_familia', 'rest', '🍝', 'Domingo, mesa 8', 'Duas famílias na mesma mesa: um lado é do noivo, o outro é da noiva. Já discutiram o ponto do macarrão, o batizado e 2009.', [
  ['Servir a sobremesa agora', 'Ninguém briga com a boca cheia de pudim. Foi a sua melhor decisão do ano e custou oito pudins.', { c: -4, f: 4, h: 3 }],
  ['Sentar no meio', 'Você sentou. Em cinco minutos era da família, dos dois lados, e tinha opinião sobre 2009.', { h: 4, f: 2 }],
  ['Subir a música', 'Dançaram. Os dois sogros descobriram que odeiam o mesmo cantor. O casamento está salvo.', { f: 4, c: 2 }]
]);

// ======================================================================
// LOJA DE ROUPAS
// ======================================================================
D('o_provador', 'loja', '🪑', 'A cadeira de quem espera', 'Tem uma cadeira ao lado do provador. Nela já dormiram maridos, mães, um noivo e um entregador. Hoje sentou um senhor com um livro de 900 páginas.', [
  ['Pôr mais cadeiras e uma estante', 'Virou um clube. Eles discutem o livro às quintas, e as mulheres agora esperam por eles.', { c: -5, f: 6, h: 3 }],
  ['Servir café', 'Com café, eles param de perguntar "falta muito?". As vendas subiram, e o senhor chegou à página 400.', { c: 6, f: 1 }],
  ['Tirar a cadeira', 'Ficaram de pé, suspirando em grupo. Dava para sentir o vento.', { c: -6 }]
]);
D('o_troca', 'loja', '🧾', 'Não serviu', 'Uma cliente quer trocar um vestido que comprou há dois anos. Tem mancha de bolo, cheiro de festa e um confete no bolso.', [
  ['Trocar', 'Ela chorou, te abraçou e comprou mais três. Você ficou com o confete.', { c: 2, f: 4, h: 2 }],
  ['Perguntar como foi a festa', 'Ela contou. Demorou. No fim, olhou o vestido e disse: "Sabe de uma coisa? Vou ficar com ele".', { h: 5, f: 3 }],
  ['Mostrar o regulamento', 'Ela leu até o item 14, "casos de bolo". Você tinha escrito de brincadeira.', { c: 3, f: -3 }]
]);
D('o_igual', 'loja', '👯', 'Dois iguais', 'Duas clientes compraram o mesmo vestido para o mesmo casamento. {1} percebeu agora. O casamento é hoje.', [
  ['Ligar para as duas', 'As duas foram assim mesmo, de propósito, e entraram de braço dado. A noiva riu até borrar.', { f: 6, h: 3 }],
  ['Correr e mudar um deles', '{1} costurou uma manga no carro, em movimento. Ficou melhor que o original.', { f: 4, m1: 5, c: -3 }],
  ['Torcer', 'Torceu errado. Eram três.', { f: -5, h: 1 }]
], { n: 1 });
D('o_bege', 'loja', '🥱', 'Tudo bege', 'A revista decretou: este ano só se usa bege. O representante trouxe 200 peças bege, em "cinco tons". Você só vê um.', [
  ['Comprar tudo', 0.5, 'Vendeu tudo. Na rua, as pessoas somem quando encostam na parede.', { c: 14 }, 'A moda durou onze dias. Sobraram 180 peças e um eco.', { c: -15 }],
  ['Apostar em cor', '{1} montou uma vitrine que dá para ver da outra rua. Um senhor entrou e pediu "o amarelo". Todos.', { f: 5, m: 2 }],
  ['Tingir', 'Vocês tingiram no tanque. Três tons de roxo e um de arrependimento. Vendeu.', { c: 6, f: 2, m: 3 }]
], { n: 1 });
D('o_encalhe', 'loja', '🧥', 'O casaco verde-limão', 'O casaco verde-limão está na arara desde a inauguração. Ninguém compra. Ninguém tem coragem de tirar.', [
  ['Pôr na vitrine, com luz', 'Uma moça parou, voltou e atravessou a rua correndo. Era o que ela procurava desde criança. {1} embrulhou devagar.', { c: 4, h: 6, f: 2 }],
  ['Usar você mesm[o|a]', 'Você usou uma semana. Três pessoas pediram informação, achando que você era do trânsito.', { h: 4, f: 1 }],
  ['Deixar na arara', 'Fez aniversário, com bolo. As clientes antigas passam a mão nele e sorriem.', { h: 2, m: 4 }]
], { n: 1, se: anos(4) });
D('o_manequim', 'loja', '🧍', 'Os manequins', 'De manhã, os manequins estavam em outra posição. Um deles aponta para a porta. {1} jura que não foi [ele|ela]1.', [
  ['Deixar como está', 'Todo dia, uma cena nova. Hoje estão jogando truco. Tem gente que passa só para ver o próximo capítulo.', { f: 6 }],
  ['Pôr câmera', 'Era o vigia da rua, que estudou teatro. Você contratou para as segundas.', { c: -3, f: 5, h: 2 }],
  ['Vender os manequins', 'Quem comprou devolveu. Não quis dizer por quê.', { c: 2, f: 1, h: 2 }]
], { n: 1 });
D('o_etiqueta', 'loja', '🏷️', 'O tamanho', 'As clientes ficam tristes com o número da etiqueta. {1} propõe trocar os números por palavras.', [
  ['Palavras boas', 'Agora os tamanhos são "Deusa", "Rainha" e "Trovão". Trovão esgotou em dois dias.', { c: 5, f: 5 }],
  ['Arrancar as etiquetas', 'As pessoas experimentam, serve ou não serve, e vão embora felizes. Era simples assim.', { f: 4, c: -2 }],
  ['Deixar os números', 'Continuam os números. {1} faz cara de quem avisou.', { m1: -3, c: 1 }]
], { n: 1 });

// ======================================================================
// ACADEMIA
// ======================================================================
D('a_janeiro', 'acad', '📅', 'Janeiro', 'Dia 2 de janeiro: 300 matrículas. Na parede, a promessa de todo mundo. Em fevereiro, sobram a promessa e três pessoas.', [
  ['Ligar para cada um dos que sumiram', 'Voltaram 40, com vergonha. Você não cobrou nada. Um deles nunca mais faltou e hoje abre a porta.', { f: 5, h: 3, c: 2 }],
  ['Agradecer em silêncio e trocar o piso', 'O dinheiro de janeiro pagou o piso. Escreveram embaixo dele: "obrigado, fevereiro".', { c: 11, k: -1 }],
  ['Vender o "plano fevereiro"', 'Custa metade e dá direito a não vir sem culpa. É o mais vendido.', { c: 8, f: 1 }]
]);
D('a_grito', 'acad', '😤', 'O grito', 'Um aluno grita a cada repetição. Hoje, do outro lado da rua, um cachorro respondeu.', [
  ['Conversar com ele', 'Ele nem sabia. Agora grita para dentro. Fica vermelho, e uma veia faz o serviço.', { f: 3 }],
  ['Criar a hora do grito', 'Quinta, às seis, todo mundo grita junto. Tem fila. Vem gente do escritório da frente só para isso.', { c: 6, f: 4, h: 3 }],
  ['Pôr música mais alta', 'Ele acompanha. Desafina no refrão.', { f: -2, h: 1 }]
]);
D('a_vovo', 'acad', '💪', 'Dona {A}, 82 anos', 'Dona {A}, de 82 anos, levantou mais peso que o rapaz do lado, disse "leve" e ajeitou o brinco.', [
  ['Dar uma aula para ela dar', 'A turma tem lista de espera. Ela corrige a postura com a bengala.', { f: 7, c: 4, h: 3 }],
  ['Pôr a foto dela na parede', 'O rapaz treina olhando para a foto. Já melhorou. Ela diz que "ainda está mole".', { f: 4, ft: ['vo', 'Dona {A}, 82 anos. Disse que estava leve.'] }]
]);
D('a_banho', 'acad', '🚿', 'Só o banho', 'Você reparou num aluno que entra, dá bom-dia, toma banho e vai embora. Paga em dia há um ano.', [
  ['Não falar nada', 'Ele continua. Um dia deixou um sabonete bom na pia, "para a casa".', { h: 3, c: 2 }],
  ['Perguntar se está tudo bem', 'O chuveiro de casa quebrou, e a vida também um pouco. {1} consertou o chuveiro. Ele continua vindo. Agora treina.', { k: 4, h: 4, f: 2 }],
  ['Criar o plano banho', 'Dezoito pessoas assinaram no primeiro dia. Era uma necessidade do bairro.', { c: 8 }]
], { n: 1 });
D('a_pesos', 'acad', '🏋️', 'Quem guarda?', 'Ninguém guarda os pesos. Hoje você tropeçou num, caiu em outro e, de lá, viu um terceiro.', [
  ['Cartaz educado', 'Escreveram embaixo: "tá". Os pesos continuam. O cartaz caiu num deles.', { c: -1 }],
  ['Cartaz escrito por {1}', '"EU SEI QUEM FOI." No dia seguinte estava tudo no lugar, e por ordem de tamanho.', { f: 3, m1: 5 }],
  ['Transformar em aula', '"Guardamento funcional", às nove. Pagam para arrumar. Você anda sem olhar para o chão.', { c: 8, k: -1 }]
], { n: 1 });
D('a_musica6', 'acad', '🎧', 'A turma das seis', 'A turma das seis da manhã quer pagode. A das seis da noite também, mas outro pagode. Trocaram bilhetes.', [
  ['Uma batalha de playlists', 'Suaram mais dançando que treinando. Empatou. Todo mundo foi trabalhar rouco.', { f: 5, h: 3 }],
  ['Tocar só o seu gosto', 'Eles aguentaram uma semana. Na segunda seguinte, trouxeram tampões combinando.', { f: -3, h: 3 }]
]);

// ======================================================================
// STARTUP E BANCO
// ======================================================================
D('s_pivo', 'startup', '🌀', 'Pivotar', 'Um investidor adorou tudo. Só quer trocar o produto, o público, o nome e a parte de ganhar dinheiro.', [
  ['Aceitar o dinheiro', 0.4, 'Deu certo! Ninguém sabe dizer o que a empresa faz, mas faz muito.', { c: 24, f: 3 }, 'Vocês mudaram tudo em seis meses. Depois ele mudou de ideia, e de número.', { c: -12, m: -5 }],
  ['Agradecer e ficar com o que funciona', '{1} respirou. Ouvia-se o servidor. "Obrigad[o|a]1 por gostar do que a gente faz", [ele|ela]1 disse.', { m: 9, f: 1 }],
  ['Fingir que já pivotou', 'Você trocou a cor do logotipo. Ele aplaudiu de pé.', { c: 7, k: -2, h: 2 }]
], { n: 1 });
D('s_bug', 'startup banco', '🐛', 'O erro que agradou', 'Um erro no sistema manda parabéns para todo mundo, todo dia. As pessoas estão adorando.', [
  ['Deixar', 'Uma senhora ligou chorando: era a única mensagem do dia dela. Agora é o motivo de {1} vir trabalhar.', { f: 7, h: 5 }],
  ['Corrigir', 'Corrigiram às três da tarde. Às quatro, já tinha protesto, com bolo.', { f: -4, c: 1 }],
  ['Cobrar pelo parabéns', 'O plano "todo dia é seu" vendeu bastante. {1} não olha para você no elevador.', { c: 10, m: -5, f: -1 }]
], { n: 1 });
D('s_reuniao', 'startup banco', '🗓️', 'A reunião', 'Tem uma reunião para decidir se há reuniões demais. Vai durar três horas. Já existe uma segunda, para rever a primeira.', [
  ['Cancelar tudo', 'O calendário ficou vazio. Ninguém sabia o que fazer. Às onze, começaram a trabalhar, e foi lindo.', { m: 8, c: 4 }],
  ['Fazer em pé', 'Durou onze minutos e uma cãibra. Decidiram tudo, inclusive comprar cadeiras.', { c: 3, f: 1 }],
  ['Participar com a câmera desligada', 'Todos tiveram a mesma ideia. Durou as três horas. A ata diz: "silêncio produtivo".', { h: 2, m: -2 }]
], { n: 2 });
D('s_puff', 'startup', '🛋️', 'O puff', 'A equipe pediu aumento. O consultor sugere, no lugar, um puff, um escorregador e uma parede de post-its.', [
  ['Dar o aumento', 'Assinaram na hora, sentados no chão. {1} disse que o chão é ótimo.', { c: -11, m: 12 }],
  ['Comprar o puff', 'Todos agradeceram o puff. {1} mandou o currículo de dentro dele.', { c: -3, m: -8, f: 2 }],
  ['Mandar embora o consultor', 'Com o que ele cobrava, deu para o aumento e ainda sobrou um puff. Pequeno.', { c: -5, m: 9, h: 3 }]
], { n: 2 });
D('s_marlene', 'startup banco', '👵', 'Usuária número 1', 'Dona {A}, de 74 anos, já encontrou 118 erros. Manda por carta, com desenho. Hoje chegou a 119ª.', [
  ['Contratar', 'Ela vem às terças, com bolo. Aponta para a tela e diz "aqui". Está sempre certa.', { c: -3, f: 7, m: 4 }],
  ['Responder à mão', 'Vocês trocam cartas até hoje. Na última, ela desenhou {n} com janelas, flores e vocês todos acenando.', { h: 5, f: 3, ft: ['de', 'A empresa, desenhada por Dona {A}, usuária número 1.'] }],
  ['Mandar o link da central de ajuda', 'Ela achou quatro erros na central de ajuda.', { f: -1, c: 1 }]
]);
D('s_palestra', 'startup', '🎤', 'O palco', 'Convidaram você para uma palestra sobre sucesso. São vinte minutos. A empresa tem saldo para quinze.', [
  ['Contar a verdade', 'Você contou das noites, do saldo e do bolo de aniversário com uma vela para três. Aplaudiram de pé. Uma pessoa investiu.', { f: 6, c: 7, h: 4 }],
  ['Contar a versão bonita', 'Todo mundo anotou. Na saída, você quase acreditou.', { f: 5, k: -2 }],
  ['Mandar {1}', '{1} subiu, disse "façam o que dá" e desceu. É o vídeo mais visto do evento.', { f: 5, m1: 8 }]
], { n: 1 });
D('s_nome', 'startup banco', '🏷️', 'O nome do recurso', 'A equipe precisa batizar a função nova. O quadro tem 64 sugestões. Quarenta são nomes de cachorro.', [
  ['Deixar votarem', 'Ganhou "Rex". Quando dá erro, aparece "o Rex comeu o seu arquivo". Ninguém mais reclama do erro.', { f: 4, m: 4 }],
  ['Usar uma sigla séria', 'Ficou S.I.N.A.P.S.E. Ninguém lembra o que cada letra quer dizer, nem quem escolheu.', { f: -2, c: 2 }],
  ['Não pôr nome', 'As pessoas batizaram sozinhas de "aquele negócio". Já está no manual.', { f: 2 }]
]);
D('s_senha', 'startup banco', '🔑', 'Não olhar', 'A senha principal está num post-it colado no monitor de {1}. Embaixo tem outro post-it: "não olhar".', [
  ['Trocar a senha', 'A nova tem 32 caracteres. Está num post-it maior.', { c: -2, h: 2 }],
  ['Fazer um treinamento', 'Foram duas horas sobre segurança. No fim, {1} queimou o post-it numa cerimônia pequena, com o extintor do lado.', { m: 5, c: -4 }],
  ['Fingir que não leu', 0.7, 'Nunca aconteceu nada. O post-it amarelou e ganhou moldura.', { h: 3 }, 'Alguém entrou e trocou todas as fotos do sistema por pombos. Levaram três dias para achar estranho.', { f: -5, c: -4 }]
]);
D('s_casa', 'startup banco', '🏡', 'De casa', 'Metade da equipe quer trabalhar de casa. A outra metade quer trabalhar da casa da primeira.', [
  ['Cada um onde quiser', 'Renderam mais. Numa reunião apareceu uma galinha ao fundo, e agora ela tem crachá.', { m: 8, c: -3 }],
  ['Todo mundo aqui', 'Vieram de pantufa, em protesto. O protesto era confortável, e ficou.', { m: -4, c: 4 }],
  ['Três dias cá, dois lá', 'Ninguém acerta quais. Às quartas {1} vem, senta na sala vazia e diz que é o melhor dia da semana.', { m: 3 }]
]);
D('s_grafico', 'startup banco', '📈', 'O gráfico', 'O gráfico da reunião sobe muito. {1} acabou de perceber que ele está de cabeça para baixo.', [
  ['Virar o gráfico', 'Ficou um silêncio. Depois consertaram o que ele mostrava, e em três meses ele subia do lado certo.', { f: 5, c: -4 }],
  ['Virar o monitor', 'Os visitantes inclinaram a cabeça e gostaram muito. Um deles precisou de médico, por causa do pescoço.', { c: 5, k: -2 }],
  ['Trocar pela foto de um barco', 'Foi a reunião mais animada do ano. Duas pessoas perguntaram o preço do barco.', { m: 4, h: 2 }]
]);
D('s_termos', 'startup banco', '📃', 'Li e concordo', 'Alguém leu os termos de uso até o fim. É a primeira vez. Escreveu para avisar de uma vírgula.', [
  ['Mandar um prêmio', 'Você mandou uma caneca escrita "eu li". Três pessoas passaram a ler por causa da caneca.', { c: -2, f: 4 }],
  ['Chamar para escrever a próxima versão', 'Os termos novos cabem numa página e têm uma piada no item 4. Um juiz já citou o item 4.', { c: -4, f: 5 }],
  ['Tirar a vírgula', 'Sem a vírgula, a empresa ficou devendo um pônei para cada pessoa. Puseram de volta no mesmo dia.', { c: -3, h: 4 }]
]);
D('s_feira', 'startup banco', '🖊️', 'O brinde da feira', 'Vocês têm um estande numa feira de tecnologia. O do lado dá um drone. Vocês têm 400 canetas, e metade escreve.', [
  ['Dar só as que escrevem', 'Um senhor voltou no dia seguinte para agradecer. Tinha assinado a escritura da casa com ela.', { f: 3, h: 4 }],
  ['Oferecer uma soneca numa cadeira boa', 'Teve fila de quarenta minutos. A pessoa do drone dormiu duas vezes.', { f: 6, c: -4 }],
  ['Comprar brinde melhor', 'Chegaram 400 guarda-chuvas com o nome virado. Choveu no segundo dia, e a cidade inteira parecia da equipe.', { c: -8, f: 7 }]
]);
D('s_caiu', 'startup banco', '🔌', 'Caiu tudo', 'Domingo, três da manhã. {maq} caiu. O telefone de {1} também, na privada.', [
  ['Ir para lá de pijama', 'Você tirou da tomada, contou até dez e pôs de volta. Foi isso. Ninguém precisa saber.', { f: 2, s: -1, h: 3 }],
  ['Avisar os {cs} com sinceridade', '"Caiu. A gente está de pijama. Já volta." Mandaram 4 mil corações e uma receita de chá.', { f: 6, c: -3 }],
  ['Esperar amanhecer', 'De manhã tinha voltado sozinho. Ninguém investigou, por medo.', { c: -5, f: -3, h: 1 }]
], { n: 1 });
D('b_pix', 'banco', '💸', 'Transferência errada', 'Um cliente mandou o salário inteiro para um desconhecido por causa de um número trocado. O desconhecido respondeu "opa".', [
  ['Ligar para o desconhecido', 'Era um senhor muito honesto, chamado Opa. Devolveu tudo, com um bilhete.', { f: 6, h: 3 }],
  ['Cobrir a diferença', 'O cliente virou garoto-propaganda sem ninguém pedir. Fala de vocês na fila de outros bancos.', { c: -10, f: 8 }],
  ['Ler o contrato para ele', 'Cláusula 41. Ele ouviu até o fim. O silêncio depois foi a cláusula 42.', { f: -7, c: 2 }]
]);
D('b_robo', 'banco startup', '🤖', 'O atendente', 'O robô do atendimento precisa de um nome. O marketing quer "Luna". {1} já chama de "Jorge".', [
  ['Jorge', '"Fala, aqui é o Jorge." As pessoas perguntam da família dele. Ele inventou uma. Tem três filhos.', { f: 6, m1: 4 }],
  ['Luna', 'Luna é educada, rápida e fria. Pedem para falar com um humano em nove segundos.', { f: -1, c: 4 }],
  ['Pôr uma pessoa', 'Puseram {A}, que atende com "oi, meu bem". O tempo de espera subiu. A saudade também.', { c: -7, f: 7 }]
], { n: 1 });
D('b_conversa', 'banco startup', '☎️', 'Só para conversar', 'Dona {A} liga todo dia às quatro. Não tem problema nenhum na conta. Pergunta do tempo aí.', [
  ['Deixar uma pessoa para ela às quatro', 'Revezam. Quem atende sai diferente. No Natal chegou um pano de prato para cada um, com o nome bordado.', { c: -3, m: 7, h: 4, k: 3 }],
  ['Apresentar Dona {A} a outra cliente igual', 'Agora elas ligam uma para a outra. Às quatro, a central fica quieta, e todo mundo olha para o telefone.', { h: 5, k: 4 }],
  ['Pôr música de espera', 'Ela canta junto. Conhece a segunda voz.', { f: -2, h: 1 }]
]);
D('b_miuda', 'banco', '🔍', 'As letras miúdas', 'O jurídico mandou um contrato com letras tão pequenas que parece uma linha. É uma linha. Tem 6 mil palavras.', [
  ['Aumentar a letra', 'O contrato agora é um rolo de onze metros. Os clientes leem em família. Confiaram.', { c: -4, f: 6 }],
  ['Resumir em uma frase', '"A gente cuida do seu dinheiro, e você pode ir embora quando quiser." O jurídico está de cama.', { f: 7, c: -3 }],
  ['Deixar a linha', 'Uma cliente leu com microscópio e mandou 14 perguntas. Todas boas.', { c: 5, f: -5, k: -2 }]
]);

// ======================================================================
// POUSADA
// ======================================================================
D('u_over', 'pousada', '🛏️', 'Sobrou hóspede', 'Feriado. Você tem oito quartos e nove reservas. A nona chegou primeiro, com chapéu e uma boia de flamingo.', [
  ['Dar o seu quarto', 'Você dormiu na rede. Acordou com o mar, um caranguejo e a melhor avaliação do ano.', { f: 6, s: -1, h: 3 }],
  ['Perguntar se alguém divide', 'Dois hóspedes que viajavam sozinhos dividiram. Voltam todo ano, no mesmo quarto. Agora são três.', { f: 5, h: 4 }],
  ['Mandar para a concorrente', 'Foram com a boia e tudo. A boia voltou boiando, na terça.', { c: -5 }]
]);
D('u_ficou', 'pousada', '🧳', 'Não vai embora', 'Um hóspede reservou três noites em janeiro. É agosto. Já tem escova no seu banheiro e opinião sobre o café.', [
  ['Deixar ficar', 'Ele paga em dia, conserta a cerca e faz as crianças dos outros rirem. No registro, em "profissão", escreveu "hóspede".', { c: 6, h: 3, f: 1 }],
  ['Contratar', 'Já fazia metade do serviço. Agora faz a outra metade e reclama do café com crachá.', { m: 3, h: 3, fn: 'hospede' }],
  ['Fazer uma festa de despedida', 'Teve bolo, discurso e abraço. Ele chorou, agradeceu e voltou para o quarto.', { c: -4, h: 5 }]
], { se: k => k.e.eq.length < 5 });
D('u_areia', 'pousada', '🏖️', 'Areia demais', 'Nova avaliação: "Lugar lindo. Porém, há areia na praia". Uma estrela.', [
  ['Responder: "Já falamos com o mar"', 'O mar não respondeu. A internet, sim. Reservas até março.', { f: 9, h: 4 }],
  ['Oferecer um quarto sem vista', 'Ele aceitou. Ficou muito feliz olhando a parede. Voltou.', { c: 4, f: 1 }],
  ['Varrer', 'Você varreu um pouco. É maior do que parece.', { h: 2, s: -1 }]
]);
D('u_pao', 'pousada', '🥐', 'O café da manhã', 'Uma senhora sai do café todo dia com onze pãezinhos na bolsa. Hoje levou a manteigueira.', [
  ['Fingir que a manteigueira é dela', 'No último dia ela deixou um bilhete e um bolo enorme, feito com onze pãezinhos por dia, por cinco dias.', { f: 3, h: 4 }],
  ['Oferecer uma marmita', 'Ela ficou vermelha, aceitou e pediu com alça. Agora todo hóspede sai de marmita.', { c: -5, f: 5 }],
  ['Cobrar por pãozinho', 'Pagou os onze e pediu nota. A manteigueira ela disse que já tinha.', { c: 4, f: -3 }]
]);
D('u_lua', 'pousada', '💔', 'Lua de mel', 'O casal do quarto 2 brigou na lua de mel. Ela quer o quarto 7. Ele também quer o quarto 7.', [
  ['Dar o 7 para os dois', 'O 7 tem uma rede só. De manhã, desceram para o café de mãos dadas e com a mesma dor nas costas.', { f: 6, h: 4 }],
  ['Mandar o peixe mais demorado', 'Levou três horas para ficar pronto. Eles tiveram que conversar. {1} segurou a travessa na porta até ouvir a primeira risada.', { f: 5, h: 5, c: -2 }],
  ['Ficar de fora', 'Dormiram um em cada quarto. Conversaram pela janela até as quatro, e a pousada inteira ouviu.', { f: -1, c: 3 }]
], { n: 1 });
D('u_mare', 'pousada', '🌊', 'A maré', 'A maré subiu e entrou na recepção. Tem um siri no balcão. Ele parece saber o que quer.', [
  ['Dar um banquinho para o siri', 'Os hóspedes adoraram. Ele preencheu a ficha, de certo modo.', { f: 5, h: 5, c: -4 }],
  ['Levantar o piso', 'Obra, poeira e meia pousada fechada em baixa temporada. Agora a maré passa por baixo e faz um barulho bom.', { c: -12, f: 5 }],
  ['Pôr sacos de areia', 'Você comprou areia. Na praia. O vendedor não conseguiu te olhar nos olhos.', { c: -6, h: 2 }]
]);

// ======================================================================
// FÁBRICA
// ======================================================================
D('i_esquerdo', 'fabrica', '🦶', 'Dois esquerdos', 'Um lote inteiro saiu com dois pés esquerdos: são 6 mil pares. {1} calçou, deu uma volta e parou no mesmo lugar.', [
  ['Vender como edição limitada', 'Esgotou. As pessoas andam em círculo, mas com estilo.', { c: 10, f: 3 }],
  ['Fazer um lote com dois direitos', 'Agora são 12 mil e dá certo no total. O depósito passou três semanas casando pé com pé.', { c: -3, m: 4, h: 3 }],
  ['Refazer', 'Refizeram. Sobrou uma montanha de pés esquerdos no fundo, e as crianças do bairro têm um escorregador.', { c: -13, f: 4 }]
], { n: 1 });
D('i_apito', 'fabrica', '📢', 'O apito', 'O apito da fábrica quebrou no "fim do expediente" e não para de tocar. O bairro inteiro saiu mais cedo.', [
  ['Consertar já', 'Quando parou, ouviram os passarinhos. Ninguém lembrava deles.', { c: -5, f: 3 }],
  ['Deixar até sexta', 'Foi a semana mais feliz do bairro. A produção sumiu, e ninguém foi atrás.', { c: -9, f: 7, m: 8 }],
  ['Trocar por música', 'Agora o turno começa com um forró. {1} entra dançando. O encarregado finge que tem um cisco.', { c: -3, m: 8, f: 2 }]
], { n: 1 });
D('i_maquina', 'fabrica', '⚙️', 'A máquina nova', 'O vendedor mostrou uma máquina que faz o trabalho de oito pessoas. {1} está ouvindo, do lado, com o chapéu na mão.', [
  ['Comprar e treinar os oito para ela', 'A máquina faz a parte chata. Os oito fazem a parte boa. {1} deu à máquina o nome da sogra.', { c: -6, f: 3, m: 10 }],
  ['Comprar e cortar vagas', 'A máquina não falta, não reclama e não canta no banheiro. Ficou um silêncio que custou a passar.', { c: 17, m: -14, k: -5, h: -4 }],
  ['Não comprar', 'O vendedor guardou o folheto. {1} pôs o chapéu de volta e foi trabalhar assobiando.', { m: 9, c: -3 }]
], { n: 2 });
D('i_feio', 'fabrica', '🩴', 'O modelo novo', 'O modelo do próximo verão chegou: é marrom, peludo e tem um bolso. Ninguém sabe para que serve o bolso.', [
  ['Lançar', 0.45, 'Virou febre. Guardam moedas, chaves e um caramelo no bolso. Vende até no frio.', { c: 18, f: 4 }, 'Venderam nove. Oito foram para a mãe do designer.', { c: -12 }],
  ['Tirar o pelo e o bolso', 'Ficou um chinelo. Vendeu como chinelo.', { c: 4 }],
  ['Usar de presente de fim de ano', 'Todo mundo ganhou um. Na festa, todos calçaram. Tem foto.', { c: -3, m: 7, h: 3, ft: ['eq', 'A festa do chinelo peludo.'] }]
]);
D('i_visita', 'fabrica', '🧒', 'A excursão', 'Uma escola veio visitar a fábrica. São 40 crianças. Uma já perguntou o que acontece se apertar o botão vermelho.', [
  ['Deixar apertar', 'Era o da luz. Ficou escuro, elas gritaram de alegria e agora todas querem trabalhar aqui.', { f: 6, h: 4 }],
  ['Deixar cada uma montar um chinelo', 'Saíram 40 pares sem nenhuma lógica. Você calça um deles até hoje, em casa.', { c: -4, f: 5, h: 5, ft: ['de', 'Quarenta crianças e quarenta chinelos sem lógica.'] }],
  ['Dar um folheto', 'Fizeram 40 aviões. Um deles voou bem e está na sua mesa.', { f: -1, h: 2 }]
]);
D('i_export', 'fabrica', '🚢', 'Um navio', 'Um país frio encomendou 50 mil pares. No contrato perguntam se dá para usar com meia.', [
  ['Mandar', 0.55, 'Chegaram no verão deles, que durou uma tarde. Foi uma tarde histórica.', { c: 22, f: 2 }, 'O navio parou três meses num porto. Os chinelos chegaram; o comprador, não.', { c: -16 }],
  ['Mandar com meia', 'A meia tem dedo separado. {1} desenhou. É o que eles mais gostaram.', { c: 6, m1: 6 }],
  ['Atender só o bairro', 'O bairro é quente, e o pé é conhecido.', { f: 3 }]
], { n: 1 });

// ======================================================================
// SUPERMERCADO
// ======================================================================
D('m_carrinho', 'mercado', '🛒', 'Os carrinhos', 'Faltam 14 carrinhos. {1} descobriu onde estão: no alto da ladeira, enfileirados, com crianças de capacete.', [
  ['Buscar todos', 'Você buscou. Voltou descendo dentro de um. Ninguém precisa saber, mas todos viram.', { h: 6, c: 2 }],
  ['Patrocinar a corrida', 'Virou evento, com pódio e narrador. O mercado vende joelheira.', { c: -3, f: 7, h: 3 }],
  ['Pôr trava de moeda', 'Os carrinhos ficaram. As crianças levaram as cestinhas.', { c: -6, f: -1 }]
], { n: 1 });
D('m_fila', 'mercado', '🧍', 'Caixa rápido', 'Tem uma pessoa com 11 itens no caixa de 10. A fila inteira contou. Em voz alta.', [
  ['Deixar passar', 'Ela passou de cabeça baixa. Atrás dela, um senhor devolveu um iogurte para a prateleira, em solidariedade.', { h: 2, f: 1 }],
  ['Comprar o décimo primeiro', 'Você comprou a couve. Aplaudiram. Você não gosta de couve.', { c: -1, f: 4, h: 3 }],
  ['Chamar {1} para arbitrar', '{1} decidiu que ovo conta como um, e banana como sentimento. Virou lei.', { m1: 6, f: 3 }]
], { n: 1 });
D('m_azeite', 'mercado', '📣', 'Atenção, senhores clientes', 'O locutor anunciou azeite pela metade do preço. Era um terço a menos. Já tem gente correndo com o carrinho deitado.', [
  ['Honrar a metade', 'Acabou em quatro minutos. Duas senhoras dividiram a última garrafa no estacionamento, com um funil.', { c: -10, f: 8 }],
  ['Corrigir no microfone', 'O locutor corrigiu. Ouviu-se um "ahhh" que balançou as cebolas.', { f: -5, c: 5 }],
  ['Pôr o locutor para se explicar', 'Ele se explicou por meia hora. Foi tão bom que hoje tem um programa.', { f: 4, h: 3 }]
]);
D('m_uva', 'mercado', '🍇', 'Só para provar', 'Um senhor prova uma uva. Depois outra. Já provou o cacho. Está indo em direção ao queijo.', [
  ['Puxar uma cadeira para ele', 'Ele sentou, provou tudo e fez um relatório. As uvas da terça são melhores mesmo. Mudaram o pedido.', { f: 4, c: 3, h: 2 }],
  ['Pesar o senhor', '{1} sugeriu pesar na entrada e na saída. Ele topou. Deu 400 gramas. Pagou, rindo.', { c: 1, h: 5, f: 2 }],
  ['Pôr uma placa', '"Uma uva é prova. Duas é lanche." As pessoas tiram foto da placa, comendo a segunda.', { f: 2, c: -2 }]
], { n: 1 });
D('m_pao', 'mercado', '🥖', 'Cinco da tarde', 'A fornada das cinco atrasou sete minutos. Tem 80 pessoas em silêncio olhando para a mesma portinha.', [
  ['Sair e conversar com elas', 'Você contou uma história. Quando o pão saiu, pediram para terminar.', { f: 4, h: 3 }],
  ['Soltar o cheiro primeiro', '{1} abriu a janelinha e abanou com um pano. A fila suspirou junta. Venderam manteiga para um ano.', { c: 9, f: 1 }],
  ['Dar um pão para cada um', 'Oitenta pãezinhos. Comeram de pé, sem falar, quentes demais. Uma pessoa voltou para casa andando mais devagar.', { c: -5, f: 7, h: 4 }]
], { n: 1 });
D('m_perdida', 'mercado', '👧', 'No corredor 7', 'O microfone anunciou: "A mãe da Júlia, favor comparecer". A Júlia tem cinco anos e está no microfone. Gostou.', [
  ['Deixar ela anunciar mais um pouco', 'Ela anunciou o pão, a alface e um cachorro. A mãe chegou, ouviu e esperou ela terminar.', { f: 5, h: 5 }],
  ['Achar a mãe depressa', 'A mãe estava no corredor 6, anunciando também, sem microfone. O abraço derrubou os biscoitos.', { f: 3, k: 2, h: 3 }]
]);

// ======================================================================
// EQUIPE (sempre com {1}; às vezes com {2})
// ======================================================================
D('aumento', '*', '💬', 'Podemos conversar?', ['{1} pediu cinco minutos. Fechou a porta, abriu, fechou de novo. "É sobre dinheiro. Mas é mais sobre a minha geladeira."', '{1} chegou com um papel dobrado. "Eu ensaiei no ônibus. Posso ler?" É um pedido de aumento, com introdução.', '{1} quer aumento. Disse que não é pelo dinheiro e, depois de um silêncio, disse que é, sim.'], [
  ['Dar o aumento', '{1} agradeceu três vezes, bateu na porta de vidro ao sair e agradeceu à porta.', { c: -8, m1: 18, m: 2 }],
  ['Dar metade agora e metade depois', '{1} anotou a data do depois. Está na parede, circulada, com o seu nome embaixo.', { c: -4, m1: 5 }],
  ['Explicar que não dá', '{1} disse "tranquilo". Falou tão baixo que você ouviu a semana inteira.', { m1: -14, m: -2, c: 3 }]
], { n: 1, g: 'eq', se: k => k.s1.y < k.G.year - 1 });
D('namoro', '*', '💘', 'O estoque', '{1} e {2} foram buscar uma caixa no estoque. Faz quarenta minutos. A caixa está aqui.', [
  ['Bater na porta e contar até cem', 'Saíram com o avental trocado. Ninguém falou nada. A equipe inteira passou o dia assobiando.', { m: 5, h: 3, fn: 'namoro' }],
  ['Pôr os dois em turnos diferentes', 'Agora trocam bilhetes pela gaveta do caixa. Um deles foi junto no troco de um cliente, que voltou para devolver e chorou.', { m: -3, c: 2, fn: 'namoro' }],
  ['Fazer uma reunião sobre "relações no trabalho"', 'Você levou slides. No terceiro, todo mundo olhou para os dois. No quarto, bateram palmas.', { m: 2, h: 2, fn: 'namoro' }]
], { n: 2, g: 'eq', se: k => k.par(0) });
D('casorio', '*', '💒', 'Convite', '{1} e {2} vão casar e querem fazer a festa aqui, "porque foi aqui". O convite tem o desenho da fachada.', [
  ['Fechar a loja e fazer a festa', 'Dançaram entre as prateleiras. {F0} pegou o buquê sem querer. Na segunda, abriram com arroz no cabelo.', { c: -9, m: 12, h: 6, f: 3, fn: 'casa', ft: ['ca', '{1} e {2}, casados entre as prateleiras.'] }],
  ['Dar a folga e um bom presente', 'Você deu uma geladeira. {1} abraçou a geladeira antes de abraçar você.', { c: -7, m: 8, fn: 'casa' }],
  ['Ir à festa e só', 'Você foi. Dançou. Na mesa dos noivos, tinha um lugar com o seu nome e a palavra "[padrinho|madrinha]" escrita a lápis.', { h: 4, m: 5, c: -2, fn: 'casa' }]
], { n: 2, g: 'eq', se: k => k.par(1) });
D('oferta1', '*', '🧲', 'Vieram buscar', 'A concorrência ofereceu mais dinheiro para {1}. [Ele|Ela]1 contou para você antes de responder, olhando para o chão.', [
  ['Cobrir a oferta', '{1} ficou. "Eu ia ficar de qualquer jeito", falou no dia seguinte. Não devolveu o aumento.', { c: -10, m1: 15 }],
  ['Pedir para ficar, sem dinheiro', 0.6, '{1} pensou uma noite. Chegou no horário de sempre, pôs o avental e perguntou o que faltava.', { m1: 8, h: 4 }, '{1} foi. Deixou o avental dobrado, com um bilhete no bolso: "obrigad[o|a]1 por perguntar".', { fn: 'sai', h: -4 }],
  ['Desejar boa sorte de verdade', 'Você ajudou a revisar o contrato novo. {1} foi, e manda foto do refeitório toda sexta. É grande. Está sempre sozinh[o|a]1.', { fn: 'sai', k: 3, c: 4 }]
], { n: 2, g: 'eq', se: k => !k.s1.i && k.s1.y < k.G.year - 1 });
D('caderno', '*', '📓', 'O caderninho', 'O caderninho de {1} ficou aberto no balcão. Tem planta, preço, nome e um letreiro. É uma loja. Fica ao lado da sua.', [
  ['Perguntar', '{1} fechou os olhos. "É um sonho. Não é contra você." Você pediu para ver de novo e corrigiu a conta do aluguel.', { m1: 14, h: 4, k: 3 }],
  ['Fechar e não falar nada', '{1} achou o caderno fechado. [Ele|Ela]1 sempre deixa aberto. Os dois passaram a semana sendo muito educados.', { m1: -3 }],
  ['Oferecer sociedade um dia', '{1} chorou no avental. Depois pediu por escrito. Está escrito.', { m1: 20, m: -2, h: 3, fn: 'fica' }]
], { j: 'cader', n: 1, g: 'eq' });
D('salvou', '*', '🦸', 'Quem segurou', 'Você passou a semana de cama. {1} abriu, fechou, vendeu, brigou com o entregador e pôs tudo no lugar. Menos o seu casaco, que agora é [dele|dela]1.', [
  ['Dar um bônus', '{1} recusou duas vezes, para ficar bonito, e aceitou antes da terceira.', { c: -7, m1: 14 }],
  ['Dar o casaco oficialmente', 'Fizeram uma cerimônia. {1} usa no verão.', { m1: 12, h: 4 }],
  ['Dizer obrigad[o|a], olhando no olho', '{1} disse "que é isso". Foi para o estoque e demorou um pouco lá.', { m1: 10, h: 3 }]
], { n: 1, g: 'eq' });
D('filhotrab', '*', '🧒', 'Não tinha com quem deixar', '{1} trouxe a filha de sete anos para o trabalho. Ela já sentou no seu lugar e perguntou por que você chega tarde.', [
  ['Dar um crachá', 'O crachá diz "chefa". Ela fez três reuniões. Duas foram melhores que as suas.', { m: 7, h: 5, f: 2 }],
  ['Pôr para desenhar', 'Ela desenhou toda a equipe. Você é [o|a] menor. "É porque está longe", explicou.', { m1: 6, h: 4, ft: ['de', 'A equipe inteira. Você é [o|a] menor porque está longe.'] }],
  ['Dar a tarde de folga para {1}', 'Foram ao parque. No dia seguinte, tinha um desenho na sua mesa: um sol e a palavra "folga".', { c: -3, m1: 12, h: 2 }]
], { n: 1, g: 'eq', se: k => !k.s1.i });
D('brigaeq', '*', '🧊', 'Não estão se falando', '{1} e {2} não se falam há duas semanas. Falam por você. "Diz para [ele|ela]2 que a caneta é minha."', [
  ['Comprar duas canetas', 'Não era pela caneta. Mas agora os dois têm caneta, e isso ajudou.', { c: -1, m: 4 }],
  ['Trancar os dois no estoque', 'Vinte minutos de silêncio, dez de grito e uma gargalhada. Saíram falando mal de você, juntos.', { m: 8 }],
  ['Continuar levando recado', 'Você passou a mudar os recados. "Disse que gosta do seu cabelo." Na sexta, estavam almoçando juntos.', { m: 7, h: 4, k: 1 }]
], { n: 2, g: 'eq' });
D('atraso', '*', '⏱️', 'Quarenta minutos', '{1} chegou quarenta minutos atrasad[o|a]1, com uma história que tem um cavalo, uma ponte e "[um senhor muito parecido|uma senhora muito parecida] com você".', [
  ['Ouvir até o fim', 'O cavalo era verdade. Saiu no jornal da tarde, e {1} aparece no fundo, acenando.', { h: 5, m1: 5 }],
  ['Descontar', '{1} aceitou. No contracheque, ao lado do desconto, desenhou um cavalinho.', { c: 3, m1: -6 }],
  ['Pedir a próxima história por escrito', 'Já tem 60 páginas. A equipe lê em voz alta às segundas. {1} se atrasa menos, para não perder.', { m: 6, h: 3 }]
], { n: 1, g: 'eq' });
D('vovoapos', '*', '🧓', 'Quase setenta', '{1} já fez as contas: dá para se aposentar. Falou isso limpando o mesmo pedaço do balcão pela quarta vez.', [
  ['Fazer uma festa e abrir a porta', 'Teve bolo, discurso e um relógio, "para não usar". No dia seguinte, às oito, {1} entrou pela porta da frente, sentou e reclamou do serviço.', { c: -5, m: 8, h: 4, fn: 'aposenta', ft: ['ap', 'O último dia de {1}. Voltou no seguinte.'] }],
  ['Pedir para ficar às terças', '{1} abriu um sorriso que estava guardado. As terças viraram o dia de maior movimento.', { m1: 15, f: 4, c: -2 }]
], { n: 1, g: 'eq', se: k => k.s1.a >= 66 });

// ======================================================================
// A LOJA DO LADO (de quem trabalhou aqui)
// ======================================================================
D('v_receita', '*', '👀', 'Igualzinho', '{V}, de {v}, vende uma coisa muito parecida com a sua. Muito. Até o guardanapo é dobrado do mesmo jeito.', [
  ['Ir lá e pedir um', 'Você comeu em silêncio. Estava bom. "Foi você que me ensinou", {v} disse. Não cobrou.', { h: 5, f: 1, fn: 'viz+' }],
  ['Mudar a sua', 'Você mudou um detalhe. Uma semana depois, mudaram também. O bairro nunca comeu tão bem.', { c: -4, f: 5 }],
  ['Pôr uma placa: "o original"', '{v} pôs outra: "a original melhorada". Vocês se olharam, cada um na sua escada.', { f: 3, m: 2, fn: 'viz-' }]
], { g: 'viz', se: k => k.e.vz && ['com', 'rou'].includes(k.gr) });
D('v_acucar', '*', '🥣', 'Uma xícara', '{v} apareceu na porta, sem graça. Acabou o troco, a luz caiu ou o açúcar faltou. Pediu emprestado.', [
  ['Emprestar', 'Devolveram no dia seguinte, com um pouco a mais. É assim que funciona açúcar.', { c: -1, h: 4, k: 2, fn: 'viz+' }],
  ['Emprestar e cobrar juros em fofoca', '{v} pagou bem: contou de três lojas da rua e de um casamento.', { h: 3, m: 4, fn: 'viz+' }],
  ['Dizer que também acabou', 'Não tinha acabado. Dava para ver o saco, do balcão. Os dois olharam para o saco.', { h: -3, fn: 'viz-' }]
], { g: 'viz', se: k => k.e.vz });
D('v_guerra', 'rua', '💥', 'Metade do preço', '{V} amanheceu com uma faixa: "TUDO PELA METADE". A outra ponta da faixa está amarrada no seu poste.', [
  ['Desamarrar a sua ponta', 'A faixa caiu e tapou a porta deles por uma hora. {v} riu primeiro. Depois você.', { c: 4, h: 3 }],
  ['Fazer uma faixa maior', 'A sua ocupava a rua. A deles, a outra rua. Um ônibus levou as duas.', { c: -5, f: 4 }],
  ['Juntar as duas lojas numa promoção', '"Compre lá e coma aqui." Venderam como em dezembro. Dividiram na calçada, contando moeda.', { c: 8, f: 4, h: 3, fn: 'viz+' }]
], { g: 'viz', se: k => k.e.vz });
D('v_fecha', '*', '📦', 'Caixas na calçada', '{v} está pondo caixas na calçada. {V} vai fechar. "Não deu", [ele|ela]v falou, e tentou rir.', [
  ['Oferecer o emprego de volta', 'O avental ainda estava no gancho. Ninguém tinha tirado. {v} vestiu sem falar nada, e serviu.', { m: 8, h: 6, k: 4, fn: 'vizvolta' }],
  ['Carregar as caixas', 'A equipe inteira foi. Em uma hora estava tudo no carro. {v} deixou o letreiro com você: "Guarda. Vai que".', { h: 4, k: 4, m: 4, fn: 'vizfim' }],
  ['Comprar o estoque', 'Você pagou um preço justo. {v} contou duas vezes e devolveu uma nota, que estava a mais.', { c: -4, k: 3, f: 2, fn: 'vizfim' }]
], { g: 'viz', se: k => k.e.vz && k.G.year - k.e.vz.y >= 7 });

// ======================================================================
// QUEM HERDOU
// ======================================================================
D('h_tempo', '*', '🕰️', 'No tempo de antes', 'Uma freguesa antiga olhou em volta e suspirou: "No tempo de {ant} era diferente". Está tudo exatamente igual.', [
  ['Perguntar como era', 'Ela contou por uma hora. Você descobriu três histórias que ninguém da família sabia. Uma delas tem um cavalo.', { h: 6, f: 3 }],
  ['"Agora é comigo"', 'Ela te olhou de cima a baixo. "Fala igualzinho", disse, e pediu o de sempre.', { h: 4, f: 1 }],
  ['Trocar tudo de lugar', 'Você mudou o balcão, as cores e a música. Ela voltou e suspirou: "Agora está igual a antes".', { c: -5, f: 3, h: 2 }]
], { g: 'her', se: k => k.e.fu.length > 1 });
D('h_letra', '*', '✏️', 'A letra na parede', 'Atrás do armário apareceu uma anotação a lápis, com a letra de {ant}. É uma conta. Está errada.', [
  ['Emoldurar assim mesmo', 'Puseram um vidro em cima. Todo dia alguém confere a conta. Continua errada, e continua lá.', { h: 6, ft: ['lt', 'A conta errada de {ant}, a lápis, atrás do armário.'] }],
  ['Corrigir embaixo', 'Você escreveu o resultado certo, com a sua letra. Olhou as duas. São quase iguais.', { h: 6 }]
], { g: 'her', se: k => k.e.fu.length > 1 });
D('h_chaveiro', '*', '👵', 'Conheci você assim', 'Um senhor de bengala fez com a mão um tamanho de criança. "Você dormia dentro daquela caixa ali." A caixa ainda existe.', [
  ['Mostrar a caixa', 'Ele passou a mão nela. Dentro ainda tinha um cobertorzinho. Vocês dois precisaram olhar para outro lado.', { h: 7, f: 2 }],
  ['Pedir para ele contar mais', 'Ele vem às quintas agora. Conta uma história por semana. {1} anota.', { h: 5, f: 3 }]
], { g: 'her', se: k => k.e.fu.length > 1 && k.b.yrs < 14, n: 1 });

// ======================================================================
// O FUTURO CHEGA À LOJA
// ======================================================================
D('z_robo', 'rua pousada', '🤖', 'O ajudante de lata', 'Um vendedor deixou um robô "em teste". Ele atende em doze línguas, não erra o troco e está parado, olhando {1} trabalhar.', [
  ['Ficar com o robô', 'Ele faz tudo certo e ninguém conversa com ele. {1} ensinou o robô a errar um pouco. Agora tem fila.', { c: 6, f: 3, m1: 3 }],
  ['Devolver', 'O vendedor veio buscar. O robô acenou da caminhonete, com um pano de prato no ombro.', { m: 6, c: -1 }]
], { n: 1, se: k => k.G.year >= 2045 });
D('z_drone', 'com mercado', '📦', 'Entrega aérea', 'O drone entregou {um} na varanda errada. A vizinha comeu, avaliou com cinco estrelas e pediu para errarem sempre.', [
  ['Errar de propósito, uma por semana', 'O bairro inteiro deixa a varanda aberta às quintas.', { c: -4, f: 7, h: 3 }],
  ['Cobrar da vizinha', 'Ela pagou, com um bilhete: "valeu cada centavo". Mudou para a lista dos melhores clientes.', { c: 4 }],
  ['Voltar para a bicicleta', 'Demora mais, chega suad[o|a]1 e com notícias da rua. As pessoas preferem.', { f: 3, m: 3 }]
], { n: 1, se: k => k.G.year >= 2055 });
D('z_museu', 'fis pousada', '🏛️', 'Peça de museu', 'O museu da cidade quer levar o seu balcão. "É o último de madeira." Oferecem um igual, de luz.', [
  ['Não: o balcão fica', 'O museu trouxe os visitantes até ele. Entram em fila, passam a mão na madeira e compram alguma coisa.', { f: 7, h: 4 }],
  ['Emprestar por um ano', 'Vocês ficaram com o de luz. Todo mundo apoiava o cotovelo e caía. Quando o de madeira voltou, bateram palmas.', { c: 7, h: 3 }]
], { se: k => k.G.year - k.e.y >= 40 });
D('z_papel', 'com loja mercado', '💴', 'Dinheiro de papel', 'Uma senhora pagou com uma nota de papel. Os mais novos pararam para olhar. {1} não sabe onde guardar.', [
  ['Aceitar e dar troco em abraço', 'Ela disse que o troco estava certo.', { h: 5, f: 2 }],
  ['Pôr na parede', 'Ela ficou contente de ver a nota no quadro. Voltou com o neto para mostrar "o dinheiro da vovó".', { h: 4, f: 3, c: -1, ft: ['nt', 'Uma nota de papel. Os mais novos perguntam se é de verdade.'] }]
], { n: 1, se: k => k.G.year >= 2060 });
})();
