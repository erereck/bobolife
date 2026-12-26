/* BoboLife — Quintal: as cenas de criança e o que volta delas (carregar logo depois de quintal.js)
   Q.pop: popup, uma vez por vida. c: [rótulo, efeitos, texto, { m: chave guardada em G.in.m, v: valor, p: pessoa, im: só com amigo imaginário }]
   Q.dia: linha de diário, uma vez por vida. Q.eco e Q.ecoPop: a mesma escolha, décadas depois. */
'use strict';
(function () {
const B = window.B, Q = B && B.sys && B.sys.quintal;
if (!Q) return;
const { pop, dia, eco, ecoPop, um, gp, tr, br, ry, resp, avos, pet, amigos, quem, est } = Q;
const id = G => G.me.age;
const irm = (G, a, b) => um(G.npcs.filter(p => p.alive && !p.away && p.rel === 'irmao' && p.age >= a && p.age <= b));
const amg = G => um(amigos(G));
const filho = (a, b) => um(B.kids().filter(k => k.age >= a && k.age <= b && !k.away));
const neto = (a, b) => um(B.npcs('neto').filter(k => k.age >= a && k.age <= b));
const pequeno = (a, b) => filho(a, b) || neto(a, b);
const comAmigo = { cond: G => amigos(G).length > 0, setup: G => { const a = amg(G); return a ? { a } : null; } };
const comAvo = { cond: G => avos(G).length > 0, setup: G => { const v = um(avos(G)); return v ? { v } : null; } };
const comPet = L => ({ cond: G => !!pet(G, L), setup: G => { const b = pet(G, L); return b ? { b } : null; } });

// ======================================================================
// POPUPS: 1 e 2 anos
// ======================================================================
pop({ id: 'espelho', min: 1, max: 2, p: 0.16, ic: '🪞', dx: 'O bebê do espelho', t: 'O outro bebê',
  x: 'Tem um bebê do outro lado do espelho do corredor. Está de fralda, tem a sua altura e chegou exatamente na mesma hora que você.',
  c: [
    ['Dar um beijo', 'hap4', 'O bebê também quis. Bateram as testas. {R} limpou o vidro e não limpou você.'],
    ['Oferecer o biscoito babado', 'hap2 karma1', 'O outro bebê ofereceu um igual. Ninguém aceitou. Os dois comeram o próprio biscoito, em sinal de respeito.'],
    ['Procurar atrás do espelho', 'int2', 'Atrás do espelho só tinha parede. O bebê é rápido.']
  ] });
pop({ id: 'colher', min: 1, max: 2, p: 0.16, ic: '🥄', dx: 'A hora da papinha', t: 'Lá vem o aviãozinho', ry: 1,
  x: 'Uma colher de purê está dando voltas na frente do seu rosto. {R} faz barulho de motor. Aparentemente, é um avião, e ele quer pousar em você.',
  c: [
    ['Autorizar o pouso', 'hea2 r2', 'Pouso perfeito. Vieram mais catorze voos, todos da mesma companhia.'],
    ['Fechar o aeroporto', 'hap2', 'Você cerrou a boca. O avião deu mais seis voltas e caiu no babador. Não houve sobreviventes entre as cenouras.'],
    ['Dar uma colherada em quem pilota', 'hap3 r4', 'Você pegou a colher e acertou o purê no queixo {de r}. {Ele r} abriu a boca na segunda. Todo mundo gosta de avião.']
  ] });
pop({ id: 'chave', min: 1, max: 2, p: 0.14, ic: '🔑', dx: 'A chave perdida', t: 'A coisa que brilha', cond: G => ['mae', 'pai', 'padrasto', 'avo'].includes((resp(G)[0] || {}).rel),
  x: 'Você achou no sofá a coisa que faz barulho e brilha. {R} está de pé na porta, de bolsa no ombro, olhando embaixo das almofadas e falando sozinh{r:o|a}.',
  c: [
    ['Guardar dentro do sapato', 'hap3', 'Você guardou muito bem guardado. Procuraram a chave por quatro horas. Foram de ônibus.', { m: 'chave', v: 0 }],
    ['Pôr no vaso de planta', 'hap3', 'Você enterrou a coisa que brilha, pra nascer mais. A chave nunca mais foi vista. A planta foi muito regada.', { m: 'chave', v: 1 }],
    ['Entregar', 'karma2 r4', '{R} te chamou de anjo, de luz da casa e de “minha vida”. Dois minutos depois, voltou pra buscar você.']
  ] });
pop({ id: 'sombra', min: 1, max: 3, p: 0.12, ic: '👤', dx: 'A sua sombra', t: 'Tem alguém no chão', ry: 1, so: 1,
  x: 'Um bicho escuro e comprido está grudado nos seus pés. Você anda, ele anda. Você para, ele para. Deve querer alguma coisa.',
  c: [
    ['Correr mais que ele', 'hea2', 'Você correu de um muro ao outro. Ele chegou empatado e nem estava ofegante.'],
    ['Pisar na cabeça dele', 'hap2', 'Você pulou, e a cabeça pulou junto. Ficaram nisso a tarde toda. Ao meio-dia, ele estava bem menor. Você venceu.'],
    ['Dar tchau', 'hap4', 'Ele deu tchau de volta, com a mesma mão. Pronto, amigos. Só sumia na hora de entrar em casa, por educação.']
  ] });
pop({ id: 'nao', min: 2, max: 3, p: 0.16, ic: '🙅', dx: 'A fase do “não”', t: 'A palavra nova', ry: 1,
  x: 'Você aprendeu uma palavra pequena que faz gente enorme parar no meio do corredor. A palavra é “não”.',
  c: [
    ['Usar em tudo', 'hap4', 'Quer banho? Não. Quer sopa? Não. Quer sorvete? Não. Você percebeu o erro na hora, mas a palavra já tinha saído.'],
    ['Guardar pra hora do banho', 'int2', 'Funcionou uma vez, por surpresa. Na segunda, te levaram no colo, dizendo não junto com você, em coro.'],
    ['Dizer pro aspirador', 'hap3', 'Você apontou o dedo e disse “não”. O aspirador parou. {R}, com a tomada na mão, achou melhor não explicar.']
  ] });
pop({ id: 'ralo', min: 2, max: 4, p: 0.14, ic: '🛁', dx: 'Fim do banho', t: 'Pra onde vai a água', ry: 1,
  x: 'Tiraram a tampa, e a banheira começou a beber a própria água, com um barulho horrível no final. Você está sentad{o} dentro. E você é bem pequen{o}.',
  c: [
    ['Sair antes da água', 'hea1', 'Você saiu com xampu no cabelo e dignidade nenhuma. Desde então, o banho acaba quando você diz que acaba.', { m: 'ralo', v: 0 }],
    ['Tapar o buraco com o pé', 'hap3', 'O ralo chupou o seu calcanhar e desistiu. Você contou pra família que ele experimentou e não gostou.', { m: 'ralo', v: 1 }],
    ['Mandar o pato de borracha primeiro', 'int2', 'O pato girou, girou e entalou de bunda pra cima. Você agradeceu o serviço prestado.', { m: 'ralo', v: 2 }]
  ] });
pop({ id: 'porta', min: 2, max: 3, p: 0.14, ic: '🚪', dx: 'A porta do banheiro', t: 'Do outro lado da porta',
  x: '{R} entrou no banheiro e fechou a porta. Faz uma eternidade: quase um minuto. Dá pra ver a sombra dos pés por baixo.',
  c: [
    ['Passar brinquedos por baixo', 'hap3 r3', 'Você passou um dinossauro, uma colher e uma fatia de queijo, caso a coisa demorasse. Do outro lado, alguém riu e disse obrigad{r:o|a}.'],
    ['Enfiar os dedos embaixo da porta', 'r3', 'Você deitou e pôs os dedos no vão. Do outro lado, encostaram outros dedos nos seus. Ficaram assim até a descarga.'],
    ['Bater até abrirem', 'hap2 r-1', 'Abriram. Você entrou, olhou em volta, não achou nada de interessante e foi embora.']
  ] });
pop({ id: 'reuniao', min: 1, max: 3, p: 0.12, ic: '💻', dx: 'A reunião no computador', t: 'A caixa com gente dentro', cond: G => !ry(G) && !!um(Q.cuid(G)),
  setup: G => { const r = um(Q.cuid(G)); return r ? { r } : null; },
  x: '{R} está falando com uma caixa cheia de rostinhos, com uma camisa muito bonita e a calça do pijama. Esqueceram de te avisar que era hora de falar baixo.',
  c: [
    ['Aparecer e dar tchau', 'hap4 r2', 'Doze pessoas deram tchau de volta. Um senhor de gravata mostrou o cachorro dele. A reunião acabou mais cedo e melhor.'],
    ['Apertar o botão vermelho', 'hap2', 'Os rostinhos sumiram todos de uma vez. {R} ficou olhando pra tela preta e, bem devagar, sorriu.'],
    ['Mostrar a calça do pijama', 'hap3 r-1', 'Você puxou a calça até {ele r} ficar de pé. A reunião viu os ursinhos. Um deles pediu pra registrar em ata.']
  ] });

// ======================================================================
// POPUPS: 3 a 5 anos
// ======================================================================
pop({ id: 'esc', min: 3, max: 5, p: 0.3, ic: '🫥', dx: 'O seu esconderijo', t: 'Ninguém te vê', ry: 1,
  x: 'Você precisa de um lugar só seu, onde caiba você, um biscoito e mais nada. Já conhece a casa toda, na altura do joelho dos outros.',
  c: [
    ['Embaixo da mesa', 'hap4', 'De lá, a família é só sapato. Você já reconhece o humor de cada um pelo pé.', { m: 'esc', v: 0 }],
    ['Dentro do guarda-roupa', 'hap4', 'Tem cheiro de casaco e de Natal passado. Você fechou a porta por dentro e, pela primeira vez, ninguém sabia de você por seis minutos inteiros.', { m: 'esc', v: 1 }],
    ['Atrás da cortina', 'hap4', 'O esconderijo é perfeito. Os seus pés ficam de fora, mas ninguém nunca comentou.', { m: 'esc', v: 2 }]
  ] });
pop({ id: 'roupeiro', min: 3, max: 6, p: 0.12, ic: '🚪', t: 'A porta do guarda-roupa', ry: 1,
  x: 'Apagaram a luz. A porta do guarda-roupa ficou aberta do tamanho de uma mão. De dia, isso não é nada.',
  c: [
    ['Levantar e fechar', 'hap2 int1', 'Foram quatro passos de ida e nenhum de volta: você voltou voando. A porta está fechada. Você também, dentro da coberta.', { m: 'porta', v: 0 }],
    ['Negociar daí mesmo', 'hap3', '“Você fica aí, e eu fico aqui”, você propôs. Ninguém respondeu, o que você considerou um sim. O acordo nunca foi quebrado.', { m: 'porta', v: 1 }],
    ['Fazer o que {im} mandou', 'hap4', '{im} foi olhar primeiro. Voltou e disse que era só uma camisa com frio. Você levantou e fechou a porta, por gentileza.', { im: 1, m: 'porta', v: 2 }]
  ] });
pop({ id: 'mentira', min: 3, max: 6, p: 0.16, ic: '🏺', dx: 'O vaso quebrado', t: 'A primeira mentira',
  setup: G => ({ i: irm(G, 5, 16) }),
  x: 'O vaso da sala está em cinco pedaços. Você está ao lado, com a bola. {R} chegou à porta e perguntou, com uma calma estranha: “Quem fez isso?”',
  c: [
    ['“Foi o vento.”', 'int2', 'A janela estava fechada. {R} olhou pra janela, olhou pra você e disse: “Que vento forte.” {arte}', { m: 'mentira', v: 0, p: 'r' }],
    ['“Foi {i.}.”', 'karma-3 i-4', '{i.} estava na escola. Você não tinha pensado nessa parte.', { cond: (G, c) => !!c.i, m: 'mentira', v: 1, p: 'r' }],
    ['“Foi {im}.”', 'hap2', '{R} perguntou se {im} não queria pedir desculpas. Você consultou a cadeira vazia. {Ele im} pediu.', { im: 1, m: 'mentira', v: 2, p: 'r' }],
    ['“Fui eu.”', 'karma4 r4', '{R} tinha ensaiado a bronca pra outra resposta. Ficou sem fala, catou os cacos e te deu a pá pra segurar.']
  ] });
pop({ id: 'bicho', min: 4, max: 7, p: 0.12, ic: '🪲', t: 'O besouro não acorda', ry: 1,
  x: 'O besouro que você visitava todo dia perto do muro está de barriga pra cima. Você soprou, esperou, soprou de novo. {R} disse que ele não vai acordar.',
  c: [
    ['Fazer um enterro', 'hap1 karma3', 'Caixa de fósforo, uma pétala, três minutos de silêncio. Você disse: “Ele era preto e andava.” Todo mundo achou que resumia bem.', { m: 'bicho', v: 0 }],
    ['Perguntar pra onde ele foi', 'int3', '{R} pensou um tempão e respondeu: “Eu também queria saber.” Foi a primeira vez que gente grande te disse isso.', { m: 'bicho', v: 1 }],
    ['Deixar uma folha pra ele', 'hap2', 'De manhã, a folha tinha um furinho. {R} disse que foram as formigas. Você tem outra teoria.', { m: 'bicho', v: 2 }]
  ] });
pop({ id: 'rouba', min: 4, max: 8, p: 0.16, ic: '🃏', dx: 'O baralho {de v}', t: 'Uma carta a mais', ...comAvo,
  x: 'Você está jogando cartas com {v}. É a quarta derrota seguida. Aí você viu: tem uma carta saindo da manga {dele v}. {Ele v} viu que você viu.',
  c: [
    ['“Está roubando!”', 'hap2 v2', '{V} pôs a mão no peito, ofendid{v:o|a}, e caíram mais duas cartas. “Essas são reservas”, disse.', { m: 'rouba', v: 0, p: 'v' }],
    ['Fingir que não reparou na manga', 'karma2 v5', 'Você perdeu a quinta. Na sexta, sem explicação nenhuma, veio a melhor mão da sua vida. {V} piscou.', { m: 'rouba', v: 1, p: 'v' }],
    ['Pedir pra aprender', 'int2 v6', '{V} olhou pros lados e te ensinou. “Só vale com quem a gente ama”, disse. “Com os outros é feio.”', { m: 'rouba', v: 2, p: 'v' }]
  ] });
pop({ id: 'perdido', min: 3, max: 6, p: 0.12, ic: '🛒', dx: 'Sumiço no mercado', t: 'A perna errada',
  x: 'Você estava no mercado, abraçad{o} na perna {de r}. Olhou pra cima. Era a perna de um desconhecido, segurando um repolho e tão assustado quanto você.',
  c: [
    ['Ficar parad{o} no lugar', 'int3', '{R} refez o caminho e te achou no mesmo ladrilho, do lado do homem do repolho. Ele não teve coragem de sair dali. Te abraçaram os dois.', { m: 'perdido', v: 0 }],
    ['Procurar alguém de crachá', 'int2 hap2', 'Anunciaram o seu nome no alto-falante. Você ganhou uma bala, um crachá emprestado e a sensação de trabalhar ali.', { m: 'perdido', v: 1 }],
    ['Gritar “mãe” e ver quem olha', 'hap2', 'Viraram onze pessoas. Uma delas largou o carrinho e veio correndo, e não era a sua. Ficou com você até {r} aparecer.', { m: 'perdido', v: 2, cond: () => B.npcs('mae').some(p => !p.away) }]
  ] });
pop({ id: 'tesoura', min: 3, max: 5, p: 0.13, ic: '✂️', dx: 'A franja e a tesoura', t: 'Corte e estilo', ry: 1,
  x: 'Existe uma tesoura sem ponta, um espelho e uma franja que vive entrando no seu olho. Falta só alguém tomar uma atitude.',
  c: [
    ['Cortar a franja', 'hap3 look-4', 'Ficou um pouco torta de um lado. Você acertou do outro. Depois do primeiro. No fim, não tinha mais lados.', { m: 'franja', v: 0 }],
    ['Cortar a franja da boneca, por teste', 'int2', 'A boneca ficou horrível. Você guardou a tesoura e pediu desculpas pra ela. Você continua esperando o cabelo dela crescer.'],
    ['Chamar {im}, que tem experiência', 'hap3 look-3', '{im} disse que sabia o que estava fazendo. A foto da escolinha foi na manhã seguinte.', { im: 1, m: 'franja', v: 1 }]
  ] });
pop({ id: 'beijo', min: 3, max: 6, p: 0.12, ic: '💋', t: 'Dá um beijo na tia', ry: 1,
  x: 'Uma tia que você nunca viu está abaixada na sua frente, com o batom muito vermelho e os braços abertos. “Dá um beijo na tia!” A sala está esperando.',
  c: [
    ['Oferecer a mão', 'hap3 int1', 'Você estendeu a mão. A tia apertou, com muita seriedade, e perguntou como iam os negócios. Você gostou dela na hora.'],
    ['Dar o beijo', 'karma2', 'Ela devolveu nove. Você passou o resto do dia com o rosto carimbado, como quem voltou de viagem.'],
    ['Virar estátua', 'hap2', 'Você não piscou. A tia disse “ai, que tímid{o}”, e {r} disse “deixa, tia, é o jeito”. Você ganhou {r:um aliado|uma aliada}.']
  ] });
pop({ id: 'nariz', min: 3, max: 5, p: 0.11, ic: '👃', dx: 'A ervilha no nariz', t: 'Uma ervilha a menos',
  x: 'Você quis saber se uma ervilha cabia no nariz. Cabe. A pergunta seguinte é mais difícil.',
  c: [
    ['Contar pra alguém', 'karma2 r2', '{R} pediu pra você assoprar com força pelo outro lado. A ervilha atravessou a cozinha e entrou na fruteira. Teve aplauso.'],
    ['Espirrar com pimenta-do-reino', 'hap3 hea-1', 'Foram onze espirros. No décimo segundo, saiu a ervilha. Logo atrás dela saiu um botão que procuravam desde março.'],
    ['Esperar nascer', 'int1 hea-2', 'Você regou duas vezes. No terceiro dia, {r} estranhou e te levou ao médico, que tirou a ervilha e perguntou se era só uma.']
  ] });
const PQ = ['a lua segue o carro porque foi com a cara da família', 'quem engole semente fica com o umbigo verde', 'o elevador só anda se alguém olhar pra cima'];
pop({ id: 'porque', min: 4, max: 6, p: 0.13, ic: '❓', dx: 'O dia dos quarenta “por quês”', t: 'Por quê?',
  setup: () => ({ q: PQ[B.rand(0, 2)] }),
  x: 'Foram quarenta “por quês” desde o café. No quarenta e um, {r} se cansou da verdade e respondeu, sem piscar, que {q}.',
  c: [
    ['Acreditar', 'hap4', 'A resposta fez todo o sentido. Você contou pra mais três crianças, que contaram pra mais nove. Ciência se faz assim.', { m: 'porque', v: 0, x: (G, c) => PQ.indexOf(c.q) }],
    ['“Por quê?”', 'int3 r-1', '“Porque sim”, disse {r}. Quarenta e dois. Você anotou mentalmente que “porque sim” é o que tem no fundo de tudo.'],
    ['Desconfiar de olho fechado', 'int3', 'Você fez “ahã” do jeito que os adultos fazem com você. {R} percebeu e ficou olhando pra parede um tempo.']
  ] });
pop({ id: 'lua', min: 3, max: 6, p: 0.12, ic: '🌙', dx: 'A lua atrás do carro', t: 'Ela está vindo atrás',
  x: 'Estrada de noite, você no banco de trás. A lua saiu de casa junto com vocês. Passou o posto, passou a ponte, e ela continua na sua janela.',
  c: [
    ['Dar tchau pra ela', 'hap4', 'Ela não foi embora. Você deu tchau de novo, pra não parecer frieza, e dormiu com a mão no vidro.', { m: 'lua', v: 0 }],
    ['Pedir pra acelerarem', 'hap3', '{R} acelerou um pouquinho. A lua também. “É boa”, você disse, com respeito.', { m: 'lua', v: 1 }],
    ['Pedir pra pararem, pra ela descansar', 'karma3 hap3', 'Pararam cinco minutos no acostamento de um posto. {R} jura que foi por causa do banheiro. Você viu {r} olhando pra cima.', { m: 'lua', v: 2 }]
  ] });
pop({ id: 'trovao', min: 3, max: 7, p: 0.12, ic: '⛈️', dx: 'A noite do trovão', t: 'O céu caiu da escada',
  x: 'O céu acendeu, apagou e depois caiu da escada com todas as panelas. A luz do corredor acabou, e falta muito para amanhecer.',
  c: [
    ['Ir pra cama {de r}', 'hap4 r4', 'Levantaram a coberta antes de você pedir. De manhã, você estava atravessad{o} no meio, e {r} dormia numa faixa de vinte centímetros.', { m: 'trovao', v: 0 }],
    ['Contar os segundos até o barulho', 'int4', 'Um, dois, três, quatro, bum. Um, dois, três, quatro, cinco, seis, bum. Ele estava indo embora. Você avisou a casa inteira, uma pessoa de cada vez.', { m: 'trovao', v: 1 }],
    ['Consolar a pelúcia', 'hap3 karma1', 'Você explicou que era só barulho e que barulho não morde. A pelúcia se acalmou. Você também, no meio da frase.', { m: 'trovao', v: 2 }]
  ] });
pop({ id: 'capa', min: 3, max: 6, p: 0.13, ic: '🦸', dx: 'Sair de capa de herói', t: 'Hoje é de capa',
  x: 'Você está pront{o} pra sair, de capa, galocha e uma cueca por cima da calça. {R} está na porta, com a sua roupa normal na mão e nove minutos pra decidir.',
  c: [
    ['Ir de capa', 'hap6', 'Você foi de capa. Na padaria, um senhor bateu continência. Na volta, você dormiu no colo, e a capa cobriu os dois.', { m: 'capa', v: 0 }],
    ['Ir de capa, com casaco por cima', 'hap3 r2', 'Ficou com cara de quem esconde um segredo. Era a ideia.', { m: 'capa', v: 1 }],
    ['Trocar de roupa', 'karma1 hap-2', 'Você foi de roupa normal e passou por três situações em que a capa teria resolvido.']
  ] });
pop({ id: 'formiga', min: 3, max: 6, p: 0.12, ic: '🐜', dx: 'A fila de formigas', t: 'A fila', ry: 1, so: 1,
  x: 'Tem uma fila de formigas atravessando o quintal. Todas andam com muita pressa, e nenhuma parece saber quem está na frente.',
  c: [
    ['Seguir até o fim', 'int3 hap2', 'Você andou agachad{o} por quarenta minutos. A fila terminava no pote de açúcar da sua própria cozinha. Você não contou pra ninguém: não se entrega amigo.'],
    ['Entrar na fila', 'hap4', 'Você entrou atrás da última e foi, no passo delas. Te chamaram pra almoçar três vezes. Você respondeu que estava quase na sua vez.'],
    ['Pôr um grão de arroz no caminho', 'karma1 int2', 'Vieram seis carregar. Uma foi na frente, sem levantar nada, só dando opinião.']
  ] });
pop({ id: 'jaja', min: 3, max: 5, p: 0.12, ic: '⏳', dx: 'O “já, já” dos adultos', t: 'Já, já',
  x: '“Já, já a gente vai”, disse {r}, no telefone. Você está de sapato, boné e balde na mão. “Já, já” é um número que ainda não te ensinaram.',
  c: [
    ['Contar até o maior número que existe', 'int2', 'Você contou até catorze, que é o maior. Contou de novo. Depois do quinto infinito, desligaram o telefone.'],
    ['Perguntar “agora?” a cada respiração', 'hap2 r-2', '“Agora?” “Já, já.” “Agora?” “Já, já.” Você notou que o já, já fica mais alto a cada vez.'],
    ['Esperar deitad{o} na frente da porta', 'hap3 r2', '{R} desligou, abriu a porta e encontrou você dormindo no capacho, de boné e balde. Foram no dia seguinte. Foram cedo.']
  ] });
pop({ id: 'caixa', min: 4, max: 8, p: 0.14, ic: '📦', dx: 'A caixa da geladeira', t: 'Chegou uma caixa',
  x: 'Entregaram uma geladeira nova. Os adultos estão todos em volta dela. A caixa ficou esquecida num canto. Ela é maior que você e está vazia.',
  c: [
    ['Fazer um foguete', 'hap6', 'Você foi a três planetas e voltou pro jantar. A geladeira ainda estava no mesmo lugar, coitada.', { m: 'caixa', v: 0 }],
    ['Fazer uma casa', 'hap6', 'Dois quartos, uma janela e campainha. {R} teve que limpar os pés pra entrar e só coube até a cintura.', { m: 'caixa', v: 1 }],
    ['Abrir um mercadinho', 'hap4 int2', 'Você vendeu pra família as coisas da própria família. O açúcar saiu caro. Ninguém pediu nota.', { m: 'caixa', v: 2 }]
  ] });

// ======================================================================
// POPUPS: 5 a 8 anos
// ======================================================================
const REG = ['quem pisa na sombra do poste vira poste', 'quando passa alguém de guarda-chuva, todo mundo congela', 'ninguém pode ganhar duas vezes seguidas'];
pop({ id: 'regra', min: 5, max: 9, p: 0.15, ic: '📜', dx: 'A regra que você inventou', t: 'Falta uma regra', ...comAmigo,
  x: 'A brincadeira da rua empacou: {a} jura que ganhou, os outros juram que não valeu. Estão todos olhando pra você. Falta uma regra.',
  c: [
    ['Pisou na sombra do poste, vira poste', 'hap4 a2', '{a} virou poste até as sete da noite. Às sete, acendeu a luz da rua, e todo mundo aplaudiu.', { m: 'regra', v: 0 }],
    ['Passou guarda-chuva, todo mundo congela', 'hap4 a2', 'Fazia sol havia um mês. Aí uma vizinha saiu de sombrinha e parou na calçada pra conversar. Foram vinte e cinco minutos.', { m: 'regra', v: 1 }],
    ['Ninguém ganha duas vezes seguidas', 'karma3 hap2 a2', '{a} reclamou, pensou e ganhou na outra. A regra pegou. A rua ficou mais calma do que muito condomínio.', { m: 'regra', v: 2 }]
  ] });
pop({ id: 'chiclete', min: 6, max: 8, p: 0.13, ic: '🫧', dx: 'O chiclete engolido', t: 'Sete anos',
  setup: G => ({ a: amg(G) || 'um menino mais velho', f: B.anos(id(G) + 7) }),
  x: 'Você engoliu o chiclete. {A}, que sabe de tudo, avisou: ele fica sete anos na barriga. Você fez a conta nos dedos. Vai sair quando você tiver {f}.',
  c: [
    ['Marcar a data', 'int2', 'Você escreveu num papel o dia certinho e guardou. Agora é esperar.', { m: 'chiclete', v: 0 }],
    ['Engolir outro, pra fazer companhia', 'hap4', 'Se é pra morar sete anos num lugar, que seja com alguém.', { m: 'chiclete', v: 1 }],
    ['Fazer seu testamento', 'hap2 r2', 'A bola fica pra {a}. A coleção de tampinhas, pra família. {R} achou o papel e guardou na carteira.', { m: 'chiclete', v: 2 }]
  ] });
const mudou = (G, c, v) => {
  const p = c.a, s = est(G); s.m.muda = [id(G), v, p.id, c.cid]; p.rel = 'conhecido'; p.cdOnde = c.cid; p.bond = Math.max(60, p.bond || 0);
  if (G.es && Array.isArray(G.es.trio)) G.es.trio = G.es.trio.filter(x => x !== p.id);
  B.memory(`${p.first} se mudou para ${c.cid}`, '🚚');
};
pop({ id: 'muda', min: 6, max: 10, p: 0.14, ic: '🚚', dx: 'A mudança {de a}', t: 'O caminhão na porta',
  cond: G => amigos(G).some(p => p.rel === 'amigo'),
  setup: G => { const a = um(amigos(G).filter(p => p.rel === 'amigo').sort((x, y) => (y.bond || 0) - (x.bond || 0)).slice(0, 2)), cid = um((B.COUNTRIES[G.country].cities || []).filter(x => x !== G.city)); return a && cid ? { a, cid } : null; },
  x: 'Tem um caminhão na porta da casa {de a}. Estão levando o sofá em que vocês pulavam. {Ele a} vai morar em {cid}, que fica depois de tudo que você conhece.',
  c: [
    ['Trocar os tênis', 'hap-3', (G, c) => { mudou(G, c, 0); return 'Você ficou com o pé esquerdo {dele a}, e {ele a}, com o seu. Assim, pra correr direito, vão ter que se encontrar.'; }],
    ['Se esconder no caminhão', 'hap-2 int-1', (G, c) => { mudou(G, c, 1); return 'Acharam você dentro da máquina de lavar, com uma mochila e meio pão. {a} chorou de rir. Depois só chorou.'; }],
    ['Combinar um sinal', 'hap-2 karma1', (G, c) => { mudou(G, c, 2); return 'Toda noite, às oito, {2 a} piscam a luz do quarto. Não dá pra ver de {cid}. Vocês sabem disso. Piscam assim mesmo.'; }]
  ] });
const COD = ['feijão gelado', 'bigode de gato', 'a tia trocou de sapato'];
pop({ id: 'senha', min: 6, max: 10, p: 0.13, ic: '🤐', dx: 'O código com {a.}', t: 'O código', ...comAmigo,
  x: 'Você e {a} precisam de um código. Uma frase sem sentido para os outros e que queira dizer: “me tira daqui agora”.',
  c: COD.map((t, i) => [`“${B.cap(t)}”`, 'hap4 a5', ['Usaram no mesmo dia, no aniversário de um primo {de a}. Bastou dizer, no meio do parabéns. Em dois minutos, {2 a} estavam na calçada, com bolo.', 'A família {de a} acha que vocês têm alguma coisa com bigodes. Deixa achar.', 'Você disse na mesa do almoço, bem alto. As tias olharam pros próprios pés, e vocês {D2 a} saíram correndo.'][i], { m: 'senha', v: i, p: 'a' }]) });
pop({ id: 'fiado', min: 6, max: 10, p: 0.12, ic: '🍇', dx: 'A banquinha de suco', t: 'Suco a cinquenta centavos', br: 1, cond: G => G.cls !== 'milionaria',
  x: 'Você montou uma banquinha de suco de uva na calçada. O primeiro cliente é Seu Osmar, da casa verde. Ele bebeu tudo, bateu nos bolsos e ficou sem graça: esqueceu a carteira.',
  c: [
    ['Vender fiado', 'karma3', 'Você escreveu na parede da banquinha: “Seu Osmar, 1 suco.” Ele passou a semana pagando com bom-dia.', { m: 'fiado', v: 0 }],
    ['Dar o suco de presente', 'karma4 hap3', 'Ele tirou o chapéu, coisa que você só tinha visto em filme. Naquela tarde, mandou a rua inteira beber suco.', { m: 'fiado', v: 1 }],
    ['Ficar com o chapéu de garantia', 'int2 hap3', 'Você atendeu a tarde toda de chapéu. Seu Osmar voltou com a carteira e pagou dois sucos, um deles de aluguel.', { m: 'fiado', v: 2 }]
  ] });
pop({ id: 'casa_rua', min: 6, max: 10, p: 0.14, ic: '🏚️', t: 'A casa do fim da rua', so: 1,
  x: 'Na casa do fim da rua, a cortina mexe sozinha. Dizem que lá mora alguém de cento e vinte anos que coleciona bolas perdidas. A sua bola acabou de cair no quintal dela.',
  c: [
    ['Tocar a campainha', 'hap4 karma2', 'Abriu uma senhora de uns setenta, com farinha nas mãos e nove bolas numa cesta. “Vocês só jogam, buscar não buscam”, disse ela. Você levou a sua e deixou as outras, pra ela ter visita.', { m: 'casarua', v: 0 }],
    ['Deixar um biscoito no muro', 'karma3 hap2', 'No dia seguinte, o biscoito tinha sumido, e a bola estava no lugar dele. Você nunca contou como se faz.', { m: 'casarua', v: 1 }],
    ['Aumentar a história', 'int2 hap3', 'Agora ela tem duzentos anos e um jacaré. Ninguém mais passa na calçada. A cortina continua mexendo, um pouco mais devagar.', { m: 'casarua', v: 2 }]
  ] });
pop({ id: 'ser', min: 5, max: 8, p: 0.15, ic: '🧑‍🚀', dx: 'O que você quer ser', t: 'Quando crescer', ry: 1, cond: G => G.edu && ['creche', 'fund'].includes(G.edu.stage),
  x: 'A professora está perguntando pra cada um o que quer ser quando crescer. Já saíram quatro médicas, dois jogadores e uma sereia. Chegou a sua vez.',
  c: [
    ['“Aposentad{o}.”', 'hap4 int2', 'A professora riu, depois parou de rir e anotou num papelzinho só dela.', { dx: 'Quando crescer: aposentad{o}', m: 'ser', v: 0 }],
    ['“Motorista do caminhão de lixo.”', 'hap4 karma1', '“Eles andam pendurados do lado de fora”, você explicou. A turma mudou de profissão na hora, inclusive a sereia.', { dx: 'Quando crescer: motorista do caminhão de lixo', m: 'ser', v: 1 }],
    ['“Maior.”', 'hap3 int1', 'A professora esperou o resto. Não tinha resto.', { dx: 'Quando crescer: “maior”', m: 'ser', v: 2 }]
  ] });
pop({ id: 'muro', min: 5, max: 9, p: 0.13, ic: '🧱', t: 'Em cima do muro',
  x: 'Subir no muro foi fácil. Agora você está lá em cima, e o chão foi embora. Embaixo juntou gente. Alguém começou a contar: três, dois...',
  c: [
    ['Pular', 'hap6 hea-3', 'Você voou por quase um segundo inteiro. Depois ganhou um joelho ralado em forma de mapa e o respeito da rua até sexta.', { m: 'muro', v: 0 }],
    ['Descer sentad{o}, bem devagar', 'int2 hap1', 'Levou oito minutos e um rasgo na bermuda. O público foi embora no terceiro.'],
    ['Ficar', 'hap3', 'Você disse que estava lá porque queria. Te passaram um pão com manteiga na ponta de uma vassoura. Foi uma boa tarde.']
  ] });
pop({ id: 'buraco', min: 5, max: 9, p: 0.12, ic: '🕳️', dx: 'O buraco até o Japão', t: 'Até o outro lado do mundo', cond: G => G.country !== 'JP',
  x: 'Se cavar reto, sem parar, sai no Japão. Você tem uma colher de sopa, um balde e a tarde livre.',
  c: [
    ['Cavar até dar', 'hap5 hea1', 'Meio metro, duas minhocas e um garfo antigo. Quando escureceu, você gritou “bom dia!” lá pra dentro, por causa do fuso.', { m: 'buraco', v: 0 }],
    ['Mandar uma carta primeiro', 'int3 hap2', 'Você enterrou um bilhete: “Estou indo. Se eu demorar, comam sem mim.” Assinou e desenhou o próprio rosto, pra te reconhecerem na chegada.', { m: 'buraco', v: 1 }],
    ['Encher de água e ver no que dá', 'hap4 r-2', 'Deu lama. {arte} O Japão vai ter que esperar.']
  ] });
pop({ id: 'cama_tia', min: 5, max: 9, p: 0.11, ic: '🛏️', dx: 'Visita na sua cama', t: 'Hóspede',
  x: 'Chegou visita pra dormir, e deram a sua cama. Avisaram como se fosse novidade boa: “Você vai acampar na sala!”',
  c: [
    ['Acampar de verdade', 'hap5', 'Lençol nas cadeiras, lanterna, biscoito. De madrugada, a visita saiu da sua cama e pediu pra entrar na barraca.'],
    ['Cobrar diária', 'int3 hap2', 'Você deixou um bilhete no travesseiro com o preço e a frase “café não incluso”. De manhã, tinha uma moeda e a palavra “justo”.', { fx: () => { B.money(Math.max(1, B.price(2))); } }],
    ['Avisar sobre o guarda-roupa', 'hap4', 'Você contou, baixinho, sobre a porta que fica aberta do tamanho de uma mão. A visita dormiu de luz acesa e foi embora um dia antes.']
  ] });
pop({ id: 'colega', min: 6, max: 9, p: 0.13, ic: '🍝', dx: 'Jantar na casa {de a}', t: 'A casa dos outros', ...comAmigo,
  x: 'Você foi jantar na casa {de a}. Lá o macarrão é de outro formato, o banheiro tem outro cheiro e o feijão mora em outra tigela. Você está no exterior.',
  c: [
    ['Fazer tudo igual a eles', 'int2 a3', 'Você cortou o macarrão, agradeceu em dobro e pôs o guardanapo no colo. A família {de a} te achou {educado|educada}. A sua não acreditou.'],
    ['Contar como é na sua casa', 'hap3 a2', (G, c) => { const J = Q.jeito(G); return J && !ry(G) ? `Você explicou que a sua é a casa ${J.t}. Fizeram silêncio, e depois quiseram saber quando podiam ir.` : 'Você explicou como se faz na sua casa. Fizeram silêncio, e depois quiseram saber quando podiam ir.'; }],
    ['Pedir pra dormir lá', 'hap4 a4', 'Às dez da noite, você pediu pra voltar pra casa. Já esperavam: tinham deixado o seu sapato na porta.']
  ] });
pop({ id: 'corredor', min: 6, max: 9, p: 0.14, ic: '🏃', dx: 'O corredor no escuro', t: 'O último apaga a luz',
  x: 'Você foi beber água de noite. Agora precisa apagar a luz da cozinha e atravessar o corredor no escuro. São poucos passos. Você já contou, de dia.',
  c: [
    ['Apagar e correr', 'hea1 hap2', 'Você fez em quatro passos e pulou na cama de longe, pra nada pegar o seu pé. Recorde da casa.', { m: 'corredor', v: 0 }],
    ['Andar devagar, com dignidade', 'int2 hap2', 'Você foi andando. Assobiou, até. No nono passo, alguma coisa estalou, e a dignidade ficou lá.', { m: 'corredor', v: 1 }],
    ['Deixar acesa e não falar nada', 'hap1', 'De manhã, perguntaram quem tinha esquecido a luz. {arte}', { m: 'corredor', v: 2 }]
  ] });
pop({ id: 'febre', min: 6, max: 9, p: 0.12, ic: '🌡️', dx: 'A febre de mentira', t: 'Quarenta e nove graus', cond: G => G.edu && G.edu.stage === 'fund',
  x: 'Tem ditado hoje. Você encostou o termômetro na lâmpada só um pouquinho. Ele marcou febre de forno. {R} já está vindo pelo corredor.',
  c: [
    ['Tossir', 'hap2', '{R} olhou o termômetro e disse que, com quarenta e nove, o caso já era com os bombeiros. Você foi pra escola. Tossindo, por coerência.'],
    ['Sacudir até abaixar', 'int2 hap4', 'Parou em trinta e sete e meio, a febre perfeita. Teve sopa, desenho e cafuné. No dia seguinte, o ditado estava lá, te esperando.'],
    ['Contar do ditado', 'karma3 r3 int2', '{R} sentou na cama e tomou o ditado com você, ali mesmo. Você errou “exceção”. {R} também.']
  ] });
pop({ id: 'meia', min: 5, max: 9, p: 0.12, ic: '🎁', dx: 'Ganhar meia de presente', t: 'É de vestir', cond: G => !ry(G) && avos(G).length + G.npcs.filter(p => p.alive && p.rel === 'tio').length > 0,
  setup: G => { const v = um(avos(G)) || um(G.npcs.filter(p => p.alive && p.rel === 'tio')); return v ? { v } : null; },
  x: 'Seu aniversário. O pacote {de v} é mole. Presente mole você já sabe o que é. A família está olhando pra sua cara, esperando a cara.',
  c: [
    ['“Era o que eu queria!”', 'karma3 v4', 'Você disse “era o que eu queria!” com tanta força que, no ano seguinte, ganhou seis pares.'],
    ['Usar nas mãos', 'hap4 v3', 'Viraram dois jacarés, que passaram a festa conversando. {V} assumiu a voz do verde.'],
    ['“É meia.”', 'int1 v-1', 'Falou-se em sinceridade. {V} riu e tirou do bolso o presente de verdade. A meia era o teste.', { fx: () => { B.stat('hap', 3); } }]
  ] });
pop({ id: 'mostra', min: 4, max: 8, p: 0.12, ic: '🎤', dx: 'A dancinha para as visitas', t: 'Mostra pra eles',
  x: '“Faz aquela dancinha que você faz no banho!”, disse {r}, na frente de nove visitas. Desligaram a TV. Abriram espaço no tapete.',
  c: [
    ['Dançar tudo', 'hap4 look1', 'Você dançou o repertório inteiro e bis. Uma visita pediu a coreografia por escrito. {orgulho}'],
    ['Cobrar ingresso', 'int2 hap3', 'Você passou o chapéu antes. Artista não se apresenta por biscoito, mas aceitou biscoito.'],
    ['“Mostra você primeiro.”', 'hap4 r2', '{R} riu, viu que era sério e dançou. Ninguém naquela sala esqueceu.']
  ] });
pop({ id: 'banco', min: 5, max: 10, p: 0.15, ic: '🚗', dx: 'A linha no banco de trás', t: 'Daqui pra lá é seu', cond: G => !!irm(G, 3, 14), setup: G => { const i = irm(G, 3, 14); return i ? { i } : null; },
  x: 'Viagem longa, banco de trás. Existe uma linha no meio do banco. Só você e {i.} enxergam. O dedinho {dele i} acabou de passar.',
  c: [
    ['Fazer valer a fronteira', 'hap2 i-3', 'Você empurrou o dedo de volta. Veio a mão. Veio o pé. {R} disse que, se precisasse parar esse carro, ninguém ia gostar. Ninguém gostou.', { m: 'banco', v: 0, p: 'i' }],
    ['Cobrar pedágio', 'int2 hap3 i2', 'Um biscoito por travessia. {i.} passou nove vezes. Você chegou à praia enjoad{o} e {rico|rica}.', { m: 'banco', v: 1, p: 'i' }],
    ['Dormir em cima da linha', 'hap4 i5', 'Quando chegaram, {i.} estava com a cabeça no seu ombro, de boca aberta. Você também, mas sem ombro. {R} tirou foto e deu mais uma volta no quarteirão, bem devagar.', { m: 'banco', v: 2, p: 'i' }]
  ] });
pop({ id: 'assobio', min: 5, max: 9, p: 0.15, ic: '😙', dx: 'A lição {de v}', t: 'Uma coisa que só {ele v} sabe', ...comAvo,
  x: '{V} sabe uma coisa que ninguém mais da família sabe. Hoje chamou você num canto, olhou se vinha alguém e perguntou: “Quer aprender?”',
  c: [
    ['A assobiar com dois dedos', 'hap5 v6', 'Foram dias de cuspe e nenhum som. Aí saiu um assobio que fez o cachorro da outra rua sentar.', { m: 'assobio', v: 0, p: 'v' }],
    ['A adivinhar chuva pelo cheiro', 'int3 v6', '“Respira e espera”, disse {v}. Você respirou. Vinha chuva. Você correu pra avisar o varal.', { m: 'assobio', v: 1, p: 'v' }],
    ['A descascar laranja sem quebrar a casca', 'hap4 v6', 'A sua primeira casca saiu em onze pedaços. A {dele v} saiu inteira e virou pulseira no seu braço.', { m: 'assobio', v: 2, p: 'v' }]
  ] });

// ======================================================================
// POPUPS: 8 a 11 anos
// ======================================================================
pop({ id: 'cofre', min: 8, max: 11, p: 0.14, ic: '🐷', dx: 'Mês apertado em casa', t: 'Conversa na cozinha', cond: G => ['pobre', 'media'].includes(G.cls) && Q.cuid(G).length > 0, setup: G => { const r = um(Q.cuid(G)); return r ? { r } : null; },
  x: 'Você levantou pra beber água e ouviu {r} fazendo contas em voz baixa. “Este mês aperta, mas dá.” Você tem um cofrinho com quarenta e três moedas.',
  c: [
    ['Deixar o cofrinho na mesa', 'karma6 r8', 'De manhã, o cofrinho estava de volta no seu quarto, com quarenta e quatro moedas. A conta não bateu, e te abraçaram demorado por causa de um copo d’água.', { m: 'cofre', v: 0, p: 'r' }],
    ['Perguntar o que é “apertar”', 'int4 r4', '{R} te sentou no colo, embora você já não caiba, e explicou com feijões na mesa. Deu certinho. Sobrou um feijão. Era o do sorvete.', { m: 'cofre', v: 1, p: 'r' }],
    ['Voltar pra cama e pedir menos coisas', 'karma3 int2', 'No mercado, você disse que nem gostava mais daquele biscoito. {R} comprou o biscoito.', { m: 'cofre', v: 2, p: 'r' }]
  ] });
pop({ id: 'ladeira', min: 8, max: 11, p: 0.13, ic: '🛞', dx: 'O carrinho de rolimã', t: 'Só falta o freio', ...comAmigo,
  x: 'O carrinho de rolimã ficou pronto: quatro rodas, uma tábua e um volante que gira sem compromisso. {a} já está com as mãos na tábua, pra empurrar. A ladeira é aquela.',
  c: [
    ['Descer {sentado|sentada}', 'hap7 hea-2', 'Você desceu gritando uma vogal só. Parou na cerca viva de uma vizinha, que já deixa um buraco no formato certo.'],
    ['Inventar um freio antes', 'int4 hap3', 'O freio era o seu tênis. Funcionou muito bem, uma vez. {Pais} {pl:perguntou|perguntaram} pela sola.'],
    ['Mandar uma melancia primeiro', 'int3 hap5 a2', 'A melancia fez um tempo excelente. Comeram a piloto na calçada, em homenagem.']
  ] });
pop({ id: 'cafe', min: 8, max: 11, p: 0.14, ic: '☕', dx: 'O pequeno do pique', t: 'Café com leite', cond: br, so: 1,
  x: 'Um menino de uns 4 anos, com o tênis no pé trocado, quer entrar no pique. Ele não sabe as regras e corre pra trás. Estão todos esperando você decidir.',
  c: [
    ['“Entra. É café com leite.”', 'karma4 hap2', 'Ninguém podia pegar ele, e ele não sabia. Correu a tarde como a pessoa mais rápida do mundo.', { m: 'cafe', v: 0 }],
    ['Ensinar a jogar de verdade', 'karma3 int2', 'Você destrocou os tênis dele e explicou tudo. Ele perdeu onze vezes e perguntou se podia voltar amanhã.', { m: 'cafe', v: 1 }],
    ['Dar o cargo de juiz', 'int3 hap3', 'Virou juiz e levou a sério. Expulsou meio time, inclusive você, e terminou a partida sozinho, de braços cruzados.', { m: 'cafe', v: 2 }]
  ] });
pop({ id: 'sozinho', min: 8, max: 11, p: 0.16, ic: '🏠', dx: 'Primeira vez sem adulto em casa', t: 'Quarenta minutos', cond: G => !ry(G), 
  x: '“É rapidinho”, disse {r}, com a chave na mão, pela terceira vez. A porta fechou. É a primeira vez que a casa é só sua. Ela faz uns barulhos.',
  c: [
    ['Leite condensado, de colher', 'hap6 hea-1', 'Quando voltaram, você estava no sofá, imóvel, lendo um livro de cabeça pra baixo. {arte}', { m: 'sozinho', v: 0 }],
    ['Acender todas as luzes e cantar', 'hap4', 'Você cantou alto o repertório, inclusive o hino. O vizinho de baixo soube exatamente quando você ficou {sozinho|sozinha}.', { m: 'sozinho', v: 1 }],
    ['Arrumar a casa de surpresa', 'karma4 r5', '{R} abriu a porta, viu tudo no lugar e perguntou, muito séri{r:o|a}, o que tinha quebrado.', { m: 'sozinho', v: 2 }]
  ] });
pop({ id: 'presente', min: 7, max: 11, p: 0.12, ic: '🎁', dx: 'O presente escondido', t: 'Atrás das malas',
  x: 'Você só queria a mala. Atrás dela, no alto do armário, tem um pacote com o seu nome. Faltam doze dias pro seu aniversário.',
  c: [
    ['Rasgar um cantinho', 'hap4 int1', 'Era exatamente o que você queria. Foram os doze dias mais longos da sua vida, e no fim você fez uma cara de surpresa que assustou a avó de alguém.'],
    ['Fechar o armário', 'karma3 int2', 'Você não olhou. Ninguém nunca vai saber que você não olhou. É a pior parte.'],
    ['Pôr um bilhete em cima', 'hap4 r3', '“Eu não vi. Mas, se for o que eu acho, o azul é mais bonito.” No dia, veio o azul. {R} não comentou.']
  ] });
pop({ id: 'choro', min: 7, max: 11, p: 0.13, ic: '📺', dx: '{R} chorando no filme', t: 'É cisco', setup: G => { const r = um(Q.cuid(G)); return r ? { r } : null; }, cond: G => Q.cuid(G).length > 0,
  x: 'O filme é sobre um cachorro que espera na estação. Você olhou pro lado. {R}, que abre pote de azeitona e não tem medo de barata, está usando a manta como lenço.',
  c: [
    ['Passar a almofada', 'karma3 r6', '{R} enxugou o rosto na almofada e disse que era cisco. Você disse que tinha entrado um no seu também.', { m: 'choro', v: 0, p: 'r' }],
    ['Perguntar o que foi', 'int3 r4', '“Lembrei de uma coisa”, disse {r}. Você não sabia que gente grande tinha coisas de lembrar. Ficou pensando em quantas.', { m: 'choro', v: 1, p: 'r' }],
    ['Ir fazer pipoca', 'karma2 r4', 'Você demorou de propósito na cozinha. Quando voltou, estava tudo seco. O cachorro também estava bem.', { m: 'choro', v: 2, p: 'r' }]
  ] });
pop({ id: 'noel', min: 8, max: 10, p: 0.14, ic: '🎅', t: 'A letra do Papai Noel', cond: G => br(G) && !ry(G), setup: G => ({ i: irm(G, 2, 7) }),
  x: 'O Papai Noel faz o “a” igualzinho {ao r}. Você pôs o cartão de Natal ao lado da lista do mercado. Olhou bem. Olhou de novo.',
  c: [
    ['Não contar que sabe', 'karma4 hap2 r4', 'Você escreveu a cartinha mesmo assim, com letra caprichada. {R} leu escondid{r:o|a} no corredor. Agora são dois cuidando do segredo.', { m: 'noel', v: 0 }],
    ['Perguntar na lata', 'int4', '{R} suspirou, sentou e te deu um cargo: a partir deste ano, você come metade do biscoito que deixam pra ele.', { m: 'noel', v: 1 }],
    ['Ajudar a enganar {i.}', 'karma3 i4 hap4', 'Na véspera, você fez as pegadas de farinha até a janela. {i.} não dormiu de emoção. Você também não.', { cond: (G, c) => !!c.i, m: 'noel', v: 2 }]
  ] });
pop({ id: 'juiz', min: 8, max: 11, p: 0.12, ic: '⚖️', t: 'A guerra da borracha', cond: G => amigos(G).length >= 2, setup: G => { const L = amigos(G), a = um(L), b = um(L.filter(x => x !== a)); return a && b ? { a, b } : null; },
  x: '{a} e {b} não se falam desde segunda, por causa de uma borracha. Primeiro veio um lado te contar tudo, depois veio o outro. São duas histórias ótimas.',
  c: [
    ['Cortar a borracha ao meio', 'int4 a1 b1', 'Ninguém quis a metade. Ficaram {2 a b} com raiva de você, na mesma medida, e voltaram pra casa conversando.'],
    ['Fazer cada um contar a história do outro', 'karma4 a4 b4', '{a} contou a versão {de b} tão bem que se emocionou no meio. A borracha ficou no banco. O recreio passou por cima dela.'],
    ['Dar a sua borracha', 'karma3 a2 b2', 'Agora são duas borrachas e nenhum problema. Quem ficou sem borracha foi você, na aula de geometria.']
  ] });
pop({ id: 'ultima', fixo: 1, min: 10, max: 11, p: 0.3, ic: '🌆', dx: 'A última partida na rua', t: 'Só mais uma', cond: G => !ry(G) && amigos(G).length > 0, setup: G => { const a = amg(G); return a ? { a } : null; },
  x: 'Já acenderam os postes. {R} chamou da janela pela segunda vez, com o nome completo. {a} está segurando a bola e olhando pra você: “Só mais uma?”',
  c: [
    ['Só mais uma', 'hap7 a4', 'Foram mais quatro. Você entrou em casa às oito, com o pé preto e o coração na garganta. A janta estava com um prato em cima, pra não esfriar.', { m: 'ultima', v: 0, p: 'a' }],
    ['“Amanhã a gente termina.”', 'karma1 r3', 'O placar ficou riscado no muro, dois a dois. No dia seguinte choveu. Depois teve prova. O giz ainda ficou lá um bom tempo.', { m: 'ultima', v: 1, p: 'a' }],
    ['Chamar {a} pra jantar', 'hap5 a6', 'Puseram mais um prato, sem perguntar. Vocês {D2 a} terminaram a partida embaixo da mesa, com uma bola de guardanapo.', { m: 'ultima', v: 2, p: 'a' }]
  ] });

// escolhas de cenas que já existiam também voltam (o dente vendido e a vidraça)
const grava = (ev, i, k, v) => { const e = B.EVENTS.find(x => x.id === ev), ch = e && e.choices && e.choices[i]; if (!ch || !ch.fx) return; const f0 = ch.fx; ch.fx = function (G) { try { if (Q.crianca(G)) Q.marca(G, k, v); } catch (x) { } return f0.apply(this, arguments); }; };
grava('k_dente_mole', 1, 'dente', 0); grava('if_dente_leite', 1, 'dente', 0);
grava('k_vidro_vizinho', 0, 'vidro', 0); grava('k_vidro_vizinho', 1, 'vidro', 1);

// ======================================================================
// LINHAS DE DIÁRIO: 0 a 2 anos
// ======================================================================
dia('pe', 1, 1, ['Você descobriu os próprios pés. Tentou comer um. Gostou e passou pro outro.', 'Você descobriu que tem duas mãos e que elas se conhecem. Passou a tarde apresentando uma à outra.'], { ry: 1, so: 1, e: 'hap1' });
dia('cair', 1, 2, ['Você jogou a colher no chão, e pegaram. Jogou de novo, e pegaram. Na vigésima, você concluiu que é assim que se faz ginástica.', 'Você soltou o copo da cadeirinha até cansar os adultos, pra ver se em alguma ele subia. Ainda não.'], { ry: 1, e: 'int1' });
dia('cacho', 1, 2, ['{B} deixou você deitar na barriga {dele b}, puxar a orelha e babar no rabo. {Ele b} olhou pros adultos como quem pergunta se isso é permanente.'], { ...comPet(['Cachorro']), p: 0.2, e: 'b4 hap1' });
dia('gato', 1, 3, ['Você e {b} ficaram se encarando no corredor por dez minutos. {Ele b} piscou primeiro. Desde então, você tem direito a meia almofada.'], { ...comPet(['Gato']), p: 0.2, e: 'b4 hap1' });
dia('sono', 1, 2, ['Andaram com você no colo da sala à cozinha até você dormir. Dormiram todos, menos você.', 'Você dormiu dez horas seguidas. {R} acordou assustad{r:o|a}, correu até o berço e, de tanto conferir se estava tudo bem, te acordou.'], { e: 'r1' });
dia('papel', 1, 2, ['Ganhou um brinquedo caro que canta em alemão. Você passou a tarde com o papel de embrulho.', 'Desenrolou o papel higiênico até a sala. Ficou lindo. Enrolaram tudo de volta, mas não era mais a mesma coisa.'], { ry: 1, e: 'hap1' });
dia('som', 2, 3, ['Você sabe o som de todos os bichos, menos o do peixe. Perguntou. Os adultos se entreolharam, e cada um fez um.', 'Você chama de “au-au” o cachorro, o cavalo e um tio barbudo. O tio atende.'], { e: 'int1' });
dia('sapato', 2, 3, ['Você calçou os sapatos {de r} e atravessou a sala. Fez as contas, reclamou do trânsito e sentou suspirando. Ficou idêntic{o}.'], { e: 'r1 hap1' });

// ---------- 3 a 5 ----------
dia('mapa', 3, 5, ['No seu mapa, o mundo tem a sua casa, a padaria, a casa da avó de alguém e o mar. O resto está em branco, com um dragão.', 'Você perguntou se ontem já acabou de verdade ou se ainda dá pra voltar. Tinha esquecido uma pedra lá.'], { ry: 1, e: 'int1' });
dia('velho', 3, 5, ['Você perguntou {pra r} se, quando {ele r} era criança, o mundo já tinha cor.', '“Você nasceu antes ou depois do fogo?”, você perguntou {pra r}. Era curiosidade mesmo.'], { e: 'r1' });
dia('pedra', 3, 6, ['Você tem uma pedra. Ela dorme numa caixa de sapato com cobertor. Chama Cláudio.', 'Você trouxe da rua uma pedra igual a todas as outras. Explicou que essa era a que tinha te escolhido.'], { ry: 1, so: 1, m: 'pedra', p: 0.18, e: 'hap1' });
dia('adulto', 3, 5, ['Você observou os adultos por uma semana. Eles procuram os óculos com os óculos na cabeça, e são eles que dirigem.', 'Você descobriu que adulto também tem hora de dormir. Só que falta quem mande, e aí eles não vão.'], { ry: 1, e: 'int1' });
dia('segunda', 4, 6, ['Você perguntou por que a segunda-feira é triste, se ela não fez nada. Ofereceu um desenho pra ela. Está colado no calendário.'], { ry: 1, e: 'karma1' });
dia('sopa', 3, 5, ['Na sopa de letrinhas veio o seu nome quase inteiro. Faltou uma letra. Você comeu a sopa toda procurando e desconfia que ela já tinha ido.'], { e: 'hap1' });
dia('chuva', 3, 6, ['Choveu, e a rua virou rio. Você lançou um barquinho de papel com uma formiga de comandante. A última notícia é que passaram do bueiro.', 'Você saiu na chuva de galocha e entrou em todas as poças do quarteirão. Uma era funda. Você ganhou.'], { e: 'hap2' });
dia('conta', 4, 6, ['Você aprendeu a contar até cem e contou. Em voz alta. No carro. Duas vezes, porque se perdeu no setenta e nove.'], { e: 'int2' });
dia('padaria', 3, 6, ['O moço da padaria te chama de chefe. Você passou a andar de outro jeito.', 'Deixaram você pedir o pão. “Seis pães, por favor, e que sejam felizes”, você disse. O moço escolheu bem.'], { p: 0.14, e: 'hap2' });
dia('escuro', 3, 5, ['Você perguntou onde fica a luz quando ela está apagada. {R} abriu a boca, fechou e disse que ia pesquisar.', 'Você abriu a geladeira bem devagar, para pegar a luz ainda apagada. Tentou onze vezes. {R} contou.'], { e: 'int1' });
dia('dinheiro', 4, 6, ['Você achou duas moedas e escondeu tão bem que nem você sabe. Em algum lugar da casa, você está {rico|rica}.', 'Você desenhou uma nota de mil e tentou comprar um picolé. O sorveteiro aceitou, deu o troco em palito e guardou a nota na carteira.'], { e: 'hap1' });
dia('sesta', 4, 6, ['A casa cochilou depois do almoço de domingo. Você andou na ponta do pé entre os roncos, como um zelador, e cobriu {r} com um pano de prato.'], { e: 'r3 karma1' });
dia('vo_bolso', 3, 7, ['{V} tem um bolso que não acaba. Hoje saíram dele uma bala, um barbante, uma tartaruga de plástico e um botão que {ele v} jura ser mágico.', '{V} te contou como era o mundo quando {ele v} era do seu tamanho. Tinha menos coisa e mais mosquito.'], { ...comAvo, p: 0.2, e: 'v3 hap1' });
dia('irm_bo', 3, 6, ['{i.} te convenceu de que você foi {encontrado|encontrada} numa caixa de laranja. Você procurou a caixa a semana toda. Queria ver se ainda tinha laranja.', '{i.} te vendeu uma vaga na própria cama por três noites. No quarto dia, você soube que a cama era sua.'], { cond: G => !!irm(G, id(G) + 2, 16), setup: G => { const i = irm(G, id(G) + 2, 16); return i ? { i } : null; }, p: 0.18, e: 'i1' });
dia('nuvem', 3, 6, ['Você viu na nuvem um cavalo, um bule e um senhor espirrando. {R} viu que ia chover na roupa.'], { e: 'hap1' });
dia('sapo', 4, 7, ['Apareceu um sapo no quintal. Você deu boa-noite pra ele por nove noites seguidas. Na décima, ele não veio. Você deu boa-noite pro lugar.'], { so: 1, e: 'hap1' });
dia('umbigo', 3, 5, ['Você perguntou pra que serve o umbigo. Cada adulto da mesa deu uma resposta diferente, e depois todos lembraram de uma coisa no fogão.'], { e: 'int1' });
dia('vela', 4, 6, ['Você soprou a vela de aniversário de outra pessoa. Foi reflexo. Acenderam de novo, e te seguraram.'], { e: 'hap1' });

// ---------- 6 a 8 ----------
dia('letra', 6, 7, ['Você aprendeu a ler e agora não consegue parar. Leu a placa, o xampu e a mensagem que {r} estava escondendo no celular. Em voz alta.', 'Agora que você lê, descobriu que o biscoito “sabor chocolate” nunca prometeu ser de chocolate. Foi um dia difícil.'], { p: 0.25, e: 'int2' });
dia('volta', 6, 8, ['No banco de trás, você contou quantos carros vermelhos passavam. Foram quarenta e um. Ninguém tinha perguntado, mas você avisou.'], { e: 'int1' });
dia('invencao', 6, 9, ['Você inventou uma máquina de acordar feita com barbante, uma colher e um balde. Funcionou com a casa inteira, às cinco. {arte}', 'Você amarrou uma cestinha num barbante e pôs na janela, pra receber encomendas. {R} mandou subir uma banana. O serviço está no ar.'], { e: 'int2 hap1' });
dia('campo', 6, 9, ['O golzinho da rua é feito com dois chinelos. Quando passa carro, alguém grita, os chinelos saem, o carro passa, e os chinelos voltam pro mesmíssimo lugar.', 'Vocês jogaram até não dar mais pra ver a bola. Depois jogaram mais meia hora pelo barulho.'], { ...comAmigo, p: 0.16, e: 'hap2 hea1' });
dia('machuca', 6, 9, ['Você ralou o joelho e não chorou até chegar em casa e ver {r}. Aí veio tudo, com juros.', 'Você tem uma casquinha no cotovelo há oito dias. Já ofereceram duas figurinhas pra ver.'], { e: 'r2' });
dia('ferias', 6, 10, ['Primeiro dia de férias: você acordou às seis, sem ninguém chamar. Em dia de aula, foram precisos três adultos e um copo d’água.', 'As férias duraram uns dois anos. Você voltou pra escola com outra altura e um dente a menos.'], { p: 0.16, e: 'hap2' });
dia('velhinha', 6, 9, ['Você ajudou uma senhora a atravessar a rua. Ela agradeceu e disse que morava do lado de lá. Você ajudou a voltar.'], { so: 1, e: 'karma3' });
dia('lista', 7, 9, ['Você fez uma lista das coisas que vai fazer quando for adult{o}: jantar pudim, dormir de tênis e nunca dizer “porque sim”. Assinou e guardou.'], { m: 'lista', p: 0.2, e: 'hap1' });
dia('telhado', 6, 9, ['Você descobriu que, da janela do banheiro, dá pra ver um pedacinho da casa de todo mundo. Um vizinho dança. Você nunca contou.'], { e: 'hap1' });
dia('rima', 6, 8, ['Você passou o dia inteiro falando só em rima. Na hora do jantar, pediram trégua. Você pediu égua.'], { e: 'int1 r-1' });
dia('cachorro_rua', 6, 10, ['Um cachorro da rua te acompanhou até a escola, esperou na porta e te levou de volta. Fez isso três dias. No quarto, estava acompanhando outra pessoa. Você entendeu: é um serviço.'], { so: 1, e: 'hap2 karma1' });
dia('voto', 6, 9, ['Teve votação em casa pra escolher a pizza. Você fez campanha, prometeu coisas e perdeu por um voto. Pediu recontagem.'], { e: 'int1' });
dia('gosto', 6, 9, ['Você apostou com {a} quem aguentava mais tempo com um limão na boca. Ganhou. O prêmio era outro limão.', 'Você e {a} passaram o recreio decidindo o que é pior: chulé eterno ou soluço eterno. Tocou o sinal, e ficou pra amanhã.'], { ...comAmigo, p: 0.16, e: 'hap2 a2' });
dia('retrato', 6, 9, ['Você desenhou a família com cada um do tamanho da importância. O cachorro do vizinho saiu enorme. Teve conversa.'], { e: 'hap1' });

// ---------- 9 a 11 ----------
dia('altura', 9, 11, ['Mediram você no batente da porta. Cresceu dois dedos. Você ficou na ponta do pé, e {r} riscou assim mesmo.', 'Você alcançou a prateleira de cima da cozinha. Lá em cima tinha pó, uma panela de fondue e a vista.'], { p: 0.18, e: 'hap2' });
dia('sussurro', 9, 11, ['Você entrou na sala, e os adultos mudaram de assunto. Falaram do tempo por seis minutos. Ninguém fala do tempo por seis minutos.'], { e: 'int1' });
dia('mapa2', 9, 11, ['Você desenhou o mapa do bairro com os cachorros bravos, os portões que rangem e as casas que dão água. {A} pediu uma cópia.'], { ...comAmigo, e: 'int2 a2' });
dia('livro', 9, 11, ['Você leu com a lanterna embaixo da coberta até as onze. Faltavam duas páginas. Você guardou as duas, pra história não acabar.'], { m: 'livro', p: 0.16, e: 'int3' });
dia('risada', 8, 11, ['Você e {a} tiveram um ataque de riso na hora errada. Bastava parar e respirar pra começar de novo. Até hoje ninguém sabe do que era.'], { ...comAmigo, p: 0.18, e: 'hap3 a3' });
dia('bicho_med', 8, 11, ['Você deu o último pedaço do seu lanche pra uma formiga sozinha. Quando olhou de novo, ela tinha contado pra todo mundo.'], { so: 1, e: 'karma1' });
dia('vo_dorme', 8, 11, ['{V} dormiu no meio da história que estava contando. Você esperou. Vinte minutos depois, {ele v} acordou e continuou da mesma palavra.'], { ...comAvo, p: 0.18, e: 'v3' });
dia('colo', 9, 11, ['Você dormiu no sofá de propósito, pra ver se ainda te levavam no colo. Levaram. Com barulho de quem faz força, mas levaram.'], { p: 0.22, e: 'r4 hap2' });
dia('museu', 9, 11, ['Você abriu um museu no seu quarto: uma pena, um parafuso, três conchas e um dente que ninguém assume. {R} pagou a entrada. {orgulho}'], { e: 'hap2 r1' });
dia('recorde', 9, 11, ['Você está tentando bater um recorde mundial, mas ainda não escolheu qual. Por enquanto, treina.', 'Você ficou em cima de um pé só durante o jornal inteiro. O jornal não noticiou.'], { e: 'hap1' });
dia('saber', 10, 11, ['Você corrigiu um adulto numa conta. Fizeram silêncio, refizeram na calculadora e te olharam de outro jeito. Você gostou e também não gostou. {orgulho}'], { cond: G => G.me.int >= 50, e: 'int2' });
dia('guarda', 10, 11, ['Pediram pra você separar os brinquedos que não usa mais. Você separou três. À noite, foi buscar dois.'], { p: 0.25, e: 'hap1' });

// ======================================================================
// OS ECOS: o que se fez aos 5 e volta aos 16, aos 40 ou aos 80
// chave guardada, idades, título na tela de morte, texto
// ======================================================================
eco('chave', 16, 80, 'A chave do carro', ['Desmontaram o armário antigo da família. Dentro de um sapato de bebê, seu, estava a chave de um carro vendido há {y} anos. Quatro horas de busca, e nunca pensaram em te interrogar.'], { v: 0, ic: '🔑', p: 0.14 });
eco('chave', 16, 80, 'A chave do carro', ['A planta da família foi trocada de vaso. No meio da terra apareceu a chave do carro sumida em {ano}. Estava com raiz. Quem plantou foi você, com {n}.'], { id: 'chave2', v: 1, ic: '🔑', p: 0.14 });
eco('ralo', 22, 90, 'O barulho do ralo', ['Banho demorado, a água indo embora, aquele barulho no final. Você tirou o pé de perto do ralo. Tem {id}. O ralo não comentou.'], { ic: '🛁', p: 0.07, setup: G => ({ id: B.anos(id(G)) }) });
eco('esc', 25, 95, 'O esconderijo', (G, c) => `{k.} sumiu na hora do banho. A casa inteira procurou. Você foi direto ${['pra mesa e se abaixou', 'pro guarda-roupa e bateu de leve', 'pra cortina e falou com os pés'][c.val] || 'pro lugar certo'}. “Como você sabia?” Você perguntou se cabia mais um.`, { ic: '🫥', p: 0.16, setup: () => { const k = pequeno(2, 8); return k ? { k } : null; } });
eco('porta', 13, 60, 'A porta do guarda-roupa', ['Noite de insônia. A porta do guarda-roupa estava aberta do tamanho de uma mão. Você, que tem {id}, levantou e fechou. Por nada. É que entra vento.'], { ic: '🚪', p: 0.07, setup: G => ({ id: B.anos(id(G)) }) });
ecoPop('mentira', { tit: 'O vaso da sala', min: 25, max: 70, p: 0.14, r: 1, ic: '🏺', t: 'Quem quebrou o vaso', cond: (G, c) => B.npc(est(G).m.mentira[2]) != null,
  x: 'Almoço de família. {R} olhou pra estante e suspirou: “Aqui tinha um vaso tão bonito.” Faz {y} anos. A mesa ficou quieta. Você está com a boca cheia.',
  c: [
    ['Confessar', 'hap6 r8 karma4', '“Fui eu.” {R} pôs a mão na sua. “Meu bem, você estava segurando a bola.” Todo mundo sabia desde o primeiro minuto. Riram tanto que o arroz esfriou.', { mem: 'Confessou o vaso, {y} anos depois' }],
    ['“Foi o vento.”', 'hap5 r4', '“Que vento forte”, respondeu {r}, na mesma hora, sem levantar os olhos do prato. Fazia {y} anos que {ele r} esperava por essa.'],
    ['Dar um vaso novo', 'hap4 r6', 'Você apareceu no domingo com um vaso quase igual. {R} agradeceu e pôs no lugar mais alto da casa, olhando pra você.', { fx: () => { const v = B.price(90); if (B.G.money >= v) B.money(-v); } }]
  ] });
eco('bicho', 25, 90, 'O enterro do besouro', ['O peixe {de k.} amanheceu de barriga pra cima. Você foi buscar uma caixa de fósforo e uma pétala. “Quer dizer alguma coisa?”, perguntou. {k.} pensou e disse: “Ele era laranja e nadava.” Resumia bem.'], { ic: '🪲', p: 0.18, setup: () => { const k = pequeno(3, 8); return k ? { k } : null; } });
eco('rouba', 14, 100, 'A carta na manga', ['Mexendo no baralho {de r}, você contou as cartas. Eram cinquenta e três. Uma tinha a ponta gasta, do tamanho certo da manga. Você guardou essa.'], { ic: '🃏', p: 0.3, r: 1, morta: 1, cl: '' });
eco('rouba', 55, 100, 'A carta na manga', ['{k.} largou as cartas na mesa e gritou: “Está roubando!” Você pôs a mão no peito, {ofendido|ofendida}, e caíram mais duas. “Essas são reservas.”'], { id: 'rouba2', ic: '🃏', p: 0.16, setup: () => { const k = neto(4, 12) || filho(5, 12); return k ? { k } : null; } });
eco('perdido', 20, 80, 'Perdido no mercado', ['Alguém abraçou a sua perna no mercado. Você olhou pra baixo: uns 4 anos, cara de pânico. Você estava com um repolho na mão e ficou exatamente onde estava até a mãe chegar. Há {y} anos, fizeram isso por você.'], { ic: '🛒', p: 0.09, e: 'hap3 karma3' });
eco('franja', 18, 60, 'A franja', ['Acharam a foto da escolinha, aquela da franja. Está no grupo da família, no fundo de tela de alguém e, segundo {r}, na porta da geladeira “pra sempre”.'], { ic: '✂️', p: 0.12, setup: G => { const r = um(resp(G)); return r ? { r } : null; }, e: 'hap2 look-1' });
eco('porque', 22, 60, 'A resposta do “por quê”', (G, c) => `No meio de uma conversa séria, você explicou que ${PQ[c.x] || PQ[0]}. Fez-se um silêncio. Você acreditava nisso desde os ${c.n.replace(/ anos?$/, '')} e nunca tinha pensado em conferir.`, { ic: '❓', p: 0.12, e: 'hap1 int1' });
eco('lua', 30, 100, 'A lua no vidro', ['Volta pra casa, de noite, no banco do passageiro. Ela estava na janela. Passou o posto, passou a ponte. Faz {y} anos. Você deu tchau, baixinho, pra não parecer frieza.'], { ic: '🌙', p: 0.08 });
eco('trovao', 24, 60, 'A noite do trovão', ['Trovejou às três da manhã. Antes do segundo estrondo, tinha um vulto na porta do seu quarto. Você levantou a coberta sem abrir os olhos. {k.} dormiu atravessad{k:o|a}, e você, em vinte centímetros.'], { ic: '⛈️', p: 0.2, setup: () => { const k = filho(3, 8); return k ? { k } : null; }, e: 'hap4 k3' });
eco('capa', 18, 75, 'A capa', ['Dia importante, roupa séria, espelho. Faltava alguma coisa nos ombros. Você sabia o quê. Foi assim mesmo e, na padaria, um senhor muito velho te bateu continência.'], { ic: '🦸', p: 0.08 });
eco('caixa', 24, 95, 'A caixa da geladeira', (G, c) => `Chegou a geladeira nova. Os entregadores já iam levando a caixa, e você segurou pela aba. {k.} olhou pra caixa, olhou pra você e disse: “${['É um foguete', 'É uma casa', 'Vai querer comprar o quê'][c.val] || 'É um foguete'}?” A geladeira passou a tarde fora da tomada.`, { ic: '📦', p: 0.14, setup: () => { const k = pequeno(3, 9); return k ? { k } : null; }, e: 'hap5 k4' });
eco('regra', 24, 100, 'A regra da rua', (G, c) => `Você passou pela rua onde cresceu. Tinha criança brincando. Uma delas gritou: “Não vale! ${B.cap(REG[c.val] || REG[0])}!” Você perguntou quem inventou isso. “Ninguém”, disseram. “Sempre foi assim.”`, { ic: '📜', p: 0.13, e: 'hap6', cond: G => !B.away(), mem: 'A regra que inventou aos {n} ainda vale na rua' });
eco('chiclete', 13, 15, 'O chiclete dos sete anos', (G, c) => ['Hoje faz sete anos do chiclete. Você conferiu a data no papel guardado e esperou até a meia-noite. Nada. Alguém te deve uma explicação.', 'Hoje faz sete anos dos dois chicletes. Você ficou na dúvida se comemorava. Mascou um terceiro, em homenagem, e cuspiu.', 'Hoje faz sete anos do chiclete. {R} tirou da carteira um papel dobrado: o seu testamento. “Você deixou as tampinhas pra gente”, disse. “Ainda vale?”'][c.val], { ic: '🫧', p: 1, nova: 1, cond: (G, c) => c.y === 7, setup: G => ({ r: um(resp(G)) || 'Alguém' }) });
ecoPop('muda', { tit: 'O melhor amigo que se mudou', min: 19, max: 75, p: 0.1, r: 1, ic: '👟', dx: 'O reencontro com {r.}', t: 'O pé esquerdo', cond: G => !B.away(), v: [0, 1, 2],
  x: (G, c) => `Alguém parou na sua frente na fila do pão e ficou te olhando demais. ${['Depois olhou pro seu tênis. “O esquerdo é meu”, disse.', '“Ainda cabe na máquina de lavar?”, perguntou.', 'Apontou pra lâmpada da padaria e piscou os olhos três vezes, devagar.'][c.val]} É {r.}, que foi embora pra ${c.x} há {y} anos.`,
  c: [
    ['Abraçar no meio da fila', 'hap9', (G, c) => { reencontra(c.r, 78); return 'A fila andou, e vocês não. Uma senhora passou na frente e depois voltou, porque queria ouvir o final. {r.} tem outra voz e o mesmo jeito de rir.'; }, { mem: 'Reencontrou {r.}, {y} anos depois' }],
    ['“Você demorou.”', 'hap8', (G, c) => { reencontra(c.r, 74); return '“O caminhão era lento”, disse {r.}. Sentaram na calçada, como antes. Levantar foi mais difícil do que antes.'; }, { mem: 'Reencontrou {r.}, {y} anos depois' }],
    ['Fingir que não lembra', 'hap1 karma-2', 'Você disse que devia ser engano. Em casa, passou a noite procurando uma coisa no armário. Às oito, a luz do seu quarto piscou três vezes. Foi você.', { c: '' }]
  ] });
const reencontra = (p, b) => { if (!p) return; if (['conhecido', 'ex'].includes(p.rel) || !p.rel) p.rel = 'amigo'; p.bond = Math.max(p.bond || 0, b); delete p.cdOnde; };
eco('senha', 18, 80, 'O código', (G, c) => `Mensagem {de r.}, às 21h14, sem mais nada: “${COD[c.val]}”. Você nem perguntou onde. Foi buscar. Era um jantar de firma. No carro, {r.} abriu o guardanapo: tinha trazido bolo.`, { ic: '🤐', p: 0.13, r: 1, e: 'hap5 r6', cond: (G, c) => { const p = B.npc(est(G).m.senha[2]); return !!p && B.perto(p) && p.rel !== 'inimigo'; } });
ecoPop('fiado', { tit: 'O suco do Seu Osmar', min: 20, max: 48, p: 0.11, v: [0, 1], ic: '🍇', dx: 'A dívida do suco de uva', t: 'Uma dívida antiga', cond: G => !B.away() && !ry(G),
  x: (G, c) => `Uma moça bateu na sua porta com um envelope. É neta do Seu Osmar, da casa verde. Arrumando as coisas dele, achou um papel de {ano}: “Devo um suco de uva a {eu}.”`,
  c: [
    ['Abrir o envelope', 'hap6', (G, c) => { const v = Math.max(1, B.price(50)); B.money(v); return `Dentro tinha ${B.fmt(v)} e a conta feita à mão: um suco, mais {y} anos de juros. Embaixo, sublinhado: “Estava muito bom.”`; }, { mem: 'Recebeu o suco fiado do Seu Osmar' }],
    ['Chamar pra entrar e fazer um suco', 'hap8 karma3', 'Ela tomou devagar, igual a ele. Bateu nos bolsos, riu e disse que tinha esquecido a carteira. É de família.', { mem: 'Serviu mais um suco fiado' }],
    ['“Está pago faz tempo.”', 'karma5 hap4', 'Ela perguntou como ele pagou. Você contou dos bons-dias. Ela sentou no degrau e quis ouvir todos.']
  ] });
eco('casarua', 66, 110, 'A casa do fim da rua', ['As crianças da rua atravessam quando chegam perto da sua casa. Dizem que você tem cento e vinte anos e coleciona bolas. Você tem três. Mexeu na cortina, de propósito, e deixou um biscoito no muro.', 'Tocaram a sua campainha e saíram correndo. Só uma criança ficou, tremendo, pra pedir a bola. Você tinha farinha nas mãos e nove bolas numa cesta. “Ninguém nunca vem buscar”, você disse.'], { ic: '🏚️', p: 0.16, e: 'hap6', cond: G => !B.away() && !ry(G) });
eco('ser', 55, 90, 'O que queria ser quando crescer', ['Você se aposentou. No armário tinha um papel da escola, com data de {ano}: “O que eu quero ser quando crescer.” Estava escrito “aposentad{o}”. Levou {y} anos, mas foi de propósito.'], { v: 0, ic: '🧑‍🚀', p: 0.5, e: 'hap6', cond: G => !!G.flags.retired, mem: 'Virou o que queria ser aos {n}' });
eco('ser', 25, 80, 'O que queria ser quando crescer', ['Cinco da manhã, sem sono. O caminhão de lixo virou a esquina com um homem pendurado do lado de fora, cantando. Você olhou da janela. Era, sim, o melhor emprego do mundo.'], { id: 'ser2', v: 1, ic: '🚛', p: 0.08 });
eco('ser', 18, 60, 'O que queria ser quando crescer', ['Você se encostou no batente da porta em que te mediam. O último risco ficou no seu ombro. Maior. Você conseguiu e tinha se esquecido de comemorar.'], { id: 'ser3', v: 2, ic: '📏', p: 0.1 });
eco('muro', 30, 95, 'O joelho em forma de mapa', ['O médico perguntou da cicatriz no joelho. Você contou do muro, da contagem e do voo de quase um segundo. Ele anotou: “queda”. Você pediu pra corrigir pra “voo”.'], { v: 0, ic: '🧱', p: 0.1 });
eco('buraco', 20, 80, 'O buraco até o Japão', ['Você viu uma loja de coisas do Japão e entrou. Lembrou do buraco no quintal, do “bom dia” gritado lá dentro. Contou pra senhora do caixa. “Ah”, disse ela, muito séria. “Era você.”'], { ic: '🕳️', p: 0.09, e: 'hap5', cond: G => G.country !== 'JP' && !B.away() });
eco('corredor', 28, 100, 'O corredor no escuro', ['Duas da manhã, copo d’água na mão. Você apagou a luz da cozinha, olhou pro corredor e, com {id}, correu. Quatro passos. Continua sendo o recorde.'], { ic: '🏃', p: 0.09, setup: G => (id(G) < 80 ? { id: B.anos(id(G)) } : null) });
eco('banco', 20, 90, 'A linha no banco de trás', ['Carro cheio, e você e {r.} foram parar juntos no banco de trás, como há {y} anos. Ninguém falou nada. Aí {ele r} pôs um dedinho, um só, do seu lado da linha.'], { ic: '🚗', p: 0.12, r: 1, e: 'hap5 r7', cond: (G, c) => { const p = B.npc(est(G).m.banco[2]); return !!p && p.rel === 'irmao' && p.age >= 18; } });
eco('assobio', 12, 100, 'O que só uma pessoa da família sabia', (G, c) => [
  'Você estava no quintal e assobiou com dois dedos, sem pensar. O cachorro da outra rua sentou. {R} faz falta, e agora ninguém mais da família sabe fazer isso. Só você.',
  'Você parou no meio da rua, respirou e disse que vinha chuva. Riram: não tinha uma nuvem. Vinte minutos depois, estava todo mundo embaixo da marquise. Quem te ensinou foi {r}.',
  'A casca da laranja saiu inteira, de uma vez só. Você ficou com ela na mão, sem ter pra quem mostrar. Depois pôs no pulso, como {r} fazia.'][c.val], { ic: '😙', p: 0.3, r: 1, morta: 1, cl: '', e: 'hap1' });
eco('cofre', 24, 65, 'As quarenta e três moedas', ['{R} te deu uma caixinha no seu aniversário. Dentro estavam quarenta e quatro moedas, de um dinheiro que quase nem existe mais. “Troquei as suas naquele dia”, disse {ele r}. “Essas eram as de verdade.”'], { v: 0, ic: '🐷', p: 0.2, r: 1, e: 'hap8 r8', mem: 'Recebeu de volta as moedas do cofrinho' });
eco('cofre', 22, 60, 'O feijão do sorvete', ['Fazendo as contas do mês na mesa da cozinha, você separou uns feijões pra enxergar melhor. Deu certinho. Sobrou um. Você saiu e comprou um sorvete.'], { id: 'cofre2', v: [1, 2], ic: '🫘', p: 0.1, e: 'hap4' });
eco('cafe', 24, 75, 'O café com leite', ['Um homem enorme te parou no mercado: “Você não lembra de mim.” Não lembrava. “Eu tinha quatro anos, tênis trocado. Você me deixou jogar.” Fez questão de carregar as suas sacolas até em casa.'], { ic: '☕', p: 0.12, e: 'hap6 karma2', cond: G => !B.away() });
eco('sozinho', 18, 45, 'Quarenta minutos sem ninguém em casa', (G, c) => ['Primeira noite na casa que é só sua. Ela faz uns barulhos. Às onze, você abriu uma lata de leite condensado e comeu de colher, em pé, no escuro. Ninguém ia voltar em quarenta minutos.', 'Primeira noite na casa que é só sua. Ela faz uns barulhos. Você acendeu todas as luzes e cantou o repertório inteiro. O vizinho de baixo bateu palmas.', 'Primeira noite na casa que é só sua. Ela faz uns barulhos. Você arrumou tudo e olhou pra porta, esperando alguém entrar e perguntar o que tinha quebrado.'][c.val], { ic: '🏠', p: 0.6, nova: 1, cond: G => Q.casaNova(G) && !Q.jaNoite(G, 'in_e_sozinho') && !/rep[úu]blica|quarto/i.test((G.rent && G.rent.name) || '') && !B.spouse() && !B.kids().length });
eco('choro', 25, 90, 'O cisco no olho', ['Passou de novo aquele filme do cachorro na estação. Desta vez, quem chorou foi você. {R} te passou a almofada sem tirar o olho da tela. “É cisco”, disse {ele r}. Você disse que era.'], { ic: '📺', p: 0.14, r: 1, e: 'hap4 r6' });
eco('noel', 26, 90, 'A letra do Papai Noel', ['Véspera de Natal, uma da manhã. Você escreveu o cartão com a mão esquerda, comeu metade do biscoito e fez pegadas de farinha até a janela. De manhã, {k.} pôs o cartão ao lado da lista do mercado. Olhou bem.'], { ic: '🎅', p: 0.2, setup: () => { const k = filho(4, 10); return k ? { k } : null; }, e: 'hap6 k4' });
eco('ultima', 17, 100, 'Só mais uma', (G, c) => ['Você fez as contas: aquele foi o último dia em que vocês brincaram na rua até escurecer. Ninguém avisou. Se avisassem, você teria pedido mais uma. E pediu.', 'Passando a mão no muro da rua antiga, você achou um resto de giz: dois a dois. A partida nunca terminou. Tecnicamente, você ainda está jogando.', 'Caiu um guardanapo no chão do restaurante. Você olhou pra ele, olhou em volta e chutou. Embaixo da mesa, alguém defendeu.'][c.val], { ic: '🌆', p: 0.08, e: 'hap4', cond: G => !B.away() });
eco('pedra', 12, 60, 'Uma pedra chamada Cláudio', ['No fundo de uma caixa de sapato, embaixo de um cobertorzinho, você achou uma pedra. Levou um segundo pra lembrar o nome. Pediu desculpas pela demora.'], { ic: '🪨', p: 0.1 });
eco('lista', 18, 40, 'A lista de quando for adulto', ['Você achou a lista de coisas que ia fazer quando crescesse. Jantou pudim. Dormiu de tênis. Do “porque sim” você já tinha desistido na terça.'], { ic: '📝', p: 0.14, e: 'hap5' });
eco('livro', 30, 100, 'As duas últimas páginas', ['Você reencontrou o livro que lia de lanterna aos {n}. Faltavam as duas últimas páginas, que você tinha guardado. Leu uma. A outra fica pra depois.'], { ic: '📖', p: 0.09, e: 'hap4 int1' });
eco('dente', 25, 80, 'O dente vendido', ['Chegou uma caixinha pelo correio, sem remetente. Dentro, um dente de leite e um bilhete: “Comprei de você em {ano}. Estou fazendo mudança. Não aceito troca, só devolução.”'], { ic: '🦷', p: 0.12, e: 'hap4' });
eco('vidro', 20, 70, 'A vidraça da Dona Cotinha', ['Saiu a reforma da casa da Dona Cotinha. Todas as janelas são novas, menos uma. O neto dela explicou que ela não deixou trocar: “É a que tem história.” Tem até um remendo no canto, do tamanho de uma bola.'], { ic: '🪟', p: 0.1, e: 'hap4', cond: G => !B.away() });
})();
