/* BoboLife — os 60 contos do Álbum de Lendas e a última porta (pacote ln_) · carregar depois de lendas.js
   Campos: id, n (nome), m (como entra nos momentos marcantes), r (raridade 0 a 3), sec (segredo), s (quem participa, ou null se não dá), t (abertura), de (abertura de repetida: q = quem viveu antes),
   op (escolhas), d (a história em uma linha, no verso da figurinha), obj (lembrança), onde (sorte) ou enigma + pista (segredo), tit (título na lápide) */
'use strict';
(function () {
const B = window.B;
const LN = B.sys.lendas; if (!LN) return;
const L = LN.novo, P = LN.passo, F = LN.fim, norm = LN.norm;
const o = () => B.o(), g = (m, f) => B.g(m, f), gp = (p, m, f) => B.gp(p, m, f), nm = p => B.first(p), eu = () => B.G.me.first;
const br = (a, b) => (B.G.country === 'BR' ? a : b);
const pets = G => G.npcs.filter(p => p && p.alive && p.rel === 'pet');
const vivos = (G, r) => G.npcs.filter(p => p && p.alive && r.includes(p.rel));
const comQuem = G => { const p = LN.perto(G); return p ? { p } : null; };
const FLOR = ['mae', 'pai', 'irmao', 'avo', 'conjuge', 'filho', 'neto'];

// ======================================================================
LN.pagina('Coisas que acontecem na rua', 'Na calçada, na praça, no ponto de ônibus.');
// ======================================================================
L({
  id: 'fila', n: 'A fila de nada', m: 'Entrou numa fila que não dava em nada', r: 0, min: 16,
  t: () => 'Tinha uma fila de uns oitenta metros atravessando a praça. Você entrou, porque fila desse tamanho sempre dá em alguma coisa. Meia hora depois, perguntou à pessoa da frente para que era. “Eu ia te perguntar.” A fila foi virando a cabeça, um por um, até a ponta.',
  de: (G, c, q) => `A fila de oitenta metros estava de novo na praça, dando no mesmo muro. Desta vez passaram uma prancheta para assinar. O primeiro nome da lista é ${q.nome}, ${q.ano}. ${q.d}`,
  op: [
    ['Ir ver a ponta', () => P('Na ponta havia um senhor de pasta na mão, de frente para o muro. Às nove da manhã ele tinha parado ali para amarrar o sapato. Quando levantou, já eram onze pessoas atrás, e ele ficou com vergonha de sair.', [
      ['Contar a verdade para a fila', () => F('Você subiu num banco e contou tudo. Fez-se um silêncio. Aí uma senhora perguntou se a fila para reclamar era aquela mesma, e todo mundo voltou para o seu lugar.')],
      ['Abrir um guichê ali mesmo', () => F('Você arrumou uma mesinha, um carimbo e disse “próximo”. Carimbou a mão de duzentas e doze pessoas. Todas agradeceram. Uma falou que foi o melhor atendimento da vida dela.', { karma: 2 })]
    ])],
    ['Ficar e puxar conversa', () => F('Vocês ficaram até as sete da noite. Dali saíram dois namoros, uma sociedade num carrinho de pastel e um grupo de truco que se encontra toda quinta, no mesmo muro, em fila.')]
  ],
  d: 'Oitenta metros de fila, um muro na ponta e uma teimosia coletiva.', obj: ['🎟️', 'a senha 213 de uma fila que não dava em nada'],
  onde: 'Costuma se formar em praça grande, perto do meio-dia, quando alguém para sem motivo.'
});
L({
  id: 'verde', n: 'O homenzinho verde', m: 'Conheceu o homenzinho verde do semáforo', r: 0, min: 8,
  t: () => `O sinal de pedestres acendeu e a calçada continuou parada. Você chegou perto para olhar: a luz estava lá, o homenzinho verde não. Ele estava sentado no meio-fio, do tamanho de um saleiro, comendo ${br('um pão de queijo', 'um biscoito')} com as duas mãos.`,
  de: (G, c, q) => `O homenzinho verde saiu do semáforo outra vez, em horário de almoço. “Você conhece ${q.nome}?”, perguntou, de boca cheia. “Ficou de me trazer um guardanapo em ${q.ano}.” ${q.d}`,
  op: [
    ['Cobrir o turno dele', () => F(`Você ficou na faixa de braços meio soltos e uma perna na frente, naquela pose. Cento e quarenta pessoas atravessaram com segurança. Ele voltou, deu dois tapinhas na sua canela e nunca mais você pegou sinal fechado naquela esquina.`, { karma: 2 })],
    ['Sentar do lado dele', () => P('“Trinta e um anos andando”, ele disse, “e nunca saí do lugar.” Ficou olhando a outra calçada como quem olha o mar.', [
      ['Levar ele até o outro lado', () => F('Você atravessou com ele na palma da mão. Ele desceu, olhou em volta, achou tudo igual e pediu para voltar. Mesmo assim agradeceu umas seis vezes.')],
      ['Perguntar do vermelho', () => F('“Coitado. Eu pelo menos ando. Ele, desde que nasceu, só espera.” No dia seguinte alguém deixou um banquinho do tamanho de uma tampinha ao pé do poste, e o vermelho parecia menos bravo.', { karma: 3 })]
    ])]
  ],
  d: 'O sinal abriu vazio. Ele estava na calçada, em horário de almoço.', obj: ['🚦', 'uma lâmpada verde do tamanho de uma unha, ainda acesa'],
  onde: 'Repare nos semáforos por volta do meio-dia. Alguém ali também almoça.'
});
L({
  id: 'estatua', n: 'A coceira do General', m: 'Conversou com a estátua do General', r: 0, min: 10,
  t: () => 'Você cortava caminho pela praça à noite quando ouviu um “psiu” vindo de cima. Era a estátua do General. “Cento e doze anos de braço levantado”, disse ele, quase sem mexer a boca. “E uma coceira aqui embaixo desde o primeiro.”',
  de: (G, c, q) => `“Psiu.” O General da praça, de novo. “Você coça melhor ou pior que ${q.nome}? Passou aqui em ${q.ano}. Unha curta, muita dedicação.” ${q.d}`,
  op: [
    ['Subir no pedestal e coçar', () => F('O General fechou os olhos, os pombos bateram asas e a cidade ficou sem luz por um segundo. De manhã, o jornal notou que a estátua estava de braços cruzados e com cara de domingo.')],
    ['Perguntar para onde ele aponta', () => P('“Para a padaria. O escultor estava com fome e eu levei fama de visionário.”', [
      ['Buscar um sonho na padaria', () => F('Você deixou o sonho na mão de bronze. No dia seguinte a mão estava fechada e havia açúcar no bigode, a quatro metros de altura. A prefeitura abriu uma sindicância.')],
      ['Guardar o segredo', () => F('Você prometeu não contar. Todo ano o prefeito discursa sobre o gesto que aponta para o futuro, e você é a única pessoa da praça que sente cheiro de pão.')]
    ])]
  ],
  d: 'Cento e doze anos de braço levantado, e ninguém tinha perguntado se coçava.', obj: ['🕊️', 'um botão de farda em bronze, morno como se tivesse acabado de cair'],
  onde: 'Praças com estátua, tarde da noite. Se ouvir um “psiu”, olhe para cima.'
});
L({
  id: 'minuto', n: 'O minuto sem assunto', m: 'Ouviu a cidade inteira se calar', r: 0, min: 9, s: comQuem,
  t: () => 'Às quatro e doze da tarde a cidade ficou sem assunto, sem combinar. As buzinas pararam, a britadeira parou para o café, os bebês olharam para o teto. Dava para ouvir um portão batendo do outro lado do rio. Se você falasse agora, todo mundo ouviria.',
  de: (G, c, q) => `Às quatro e doze a cidade calou inteira outra vez. Os mais velhos contam que em ${q.ano} foi ${q.nome} quem falou no meio do silêncio, e o bairro ainda discute o que foi. ${q.d}`,
  op: [
    ['Dizer “boa tarde”', () => F('Passaram uns dois segundos. Aí veio, de perto, de longe, de dentro dos prédios, a resposta da cidade toda, no mesmo tom: “boa tarde”. Depois alguém buzinou e acabou.')],
    [(G, c) => `Dizer o nome de ${nm(c.p)}`, (G, c) => F(`“${nm(c.p)}.” A cidade ouviu. A uns quatro quilômetros dali, de boca cheia, ${nm(c.p)} respondeu: “oi?”. Teve gente que aplaudiu.`, { p: c.p })],
    ['Perguntar se alguém viu suas chaves', () => F('O silêncio ficou mais fundo. Então uma voz de mulher, lá da zona norte, respondeu: “já olhou no bolso do outro casaco?”. Estavam lá.')]
  ],
  d: 'Às quatro e doze, por um minuto, a cidade ficou sem ter o que dizer.', obj: ['🤫', 'um frasco de silêncio, lacrado, que faz barulho quando chacoalha'],
  onde: 'Uma tarde qualquer, entre a buzina e a britadeira.'
});
L({
  id: 'orelhao', n: 'O último orelhão', m: 'Atendeu uma ligação de 1989', r: 1, min: 14, br: 1,
  t: () => 'Esqueceram de tirar um orelhão atrás da rodoviária. Ele tocou bem na hora em que você passou. “Alô? É da casa da Sônia?” A ligação chiava. A moça contou que estava na fila do cinema, que tinha só uma ficha e que a ficha ia cair.',
  de: (G, c, q) => `O orelhão atrás da rodoviária tocou. “É ${q.nome}?”, perguntou a moça de 1989. Você explicou que ${q.nome} atendeu em ${q.ano}. ${q.d} “Então avisa que eu larguei o Reinaldo.”`,
  op: [
    ['Perguntar que dia é aí', () => P('“Doze de março de 1989, ué.” Você olhou para o seu celular, para o céu, para o orelhão. Faltavam uns vinte segundos de ficha.', [
      ['Contar que todos têm telefone no bolso', () => F('“E aí vocês conversam o dia inteiro?”, ela perguntou, encantada. Você ficou pensando na resposta até a ficha cair.')],
      ['Dizer que vai dar tudo certo', () => F('A moça do outro lado ficou quieta. “Não sei quem é você, mas eu estava precisando.” Meses depois, no ônibus, uma senhora ouviu a sua voz, sentou do seu lado e segurou a sua mão até o ponto final.', { karma: 2 })]
    ])],
    ['Fingir que é a Sônia', () => F('“Oi, amiga.” Ela contou tudo sobre um tal de Reinaldo. Você mandou largar. No mês seguinte o orelhão tocou de novo, só para dizer: “larguei”.')]
  ],
  d: 'Tocou atrás da rodoviária. Do outro lado da linha era 1989, e a ficha ia cair.', obj: ['🪙', 'uma ficha telefônica ainda morna'],
  onde: 'Atrás de uma rodoviária, num aparelho que esqueceram de tirar.'
});
L({
  id: 'onibus', n: 'A linha 000', m: 'Pegou a linha 000', r: 2, min: 20,
  t: () => 'O ônibus veio com o letreiro 000 e sem destino escrito. Você estava com pressa e subiu. Pela janela passou a padaria que virou farmácia, ainda padaria. Depois o campinho que virou prédio, com jogo rolando. O motorista não cobrou. “A sua é a próxima.”',
  de: (G, c, q) => `O 000 parou para você. No encosto do banco da frente alguém riscou com chave: “${q.nome} passou aqui, ${q.ano}”. ${q.d} Pela janela, a farmácia ainda era padaria. “A sua é a próxima”, avisou o motorista.`,
  op: [
    ['Descer', () => P('Era o portão da casa da sua avó, no tempo em que você cabia no colo dela. A luz da cozinha estava acesa e o cheiro chegava até a rua.', [
      ['Entrar', () => F(`A sua avó não estranhou a sua cara nem a sua idade. Serviu o prato, reclamou que você está magr${o()} e te mandou embora com um pote na mão. O pote está no seu armário. Às vezes você jura que ele está morno.`)],
      ['Só olhar pela janela', () => F('Tinha uma criança na mesa, de costas, com o seu redemoinho no cabelo. Ela riu de alguma coisa. Você voltou para o ponto sem fazer barulho, e o 000 estava esperando.')]
    ])],
    ['Seguir até o ponto final', () => F('O ponto final era o seu ponto, três minutos antes de você subir. Você se viu chegando com pressa e quase gritou. O motorista fez que não com a cabeça e te deu uma bala de troco.')]
  ],
  d: 'Um ônibus sem destino no letreiro, por ruas que não existem mais.', obj: ['🥡', 'um pote de sorvete com feijão dentro, sempre morno'], tit: () => `Passageir${o()} do 000`,
  onde: 'Num ponto de ônibus, no dia em que você estiver com pressa.'
});

// ======================================================================
LN.pagina('Dentro de casa', 'A sua casa também tem as manias dela.');
// ======================================================================
L({
  id: 'torneira', n: 'Quinta é dia de café', m: 'Teve café na torneira de casa', r: 0, min: 18, casa: 1,
  t: () => 'Quinta-feira, seis da manhã, você abriu a torneira da cozinha e saiu café. Coado, quente, sem açúcar. O encanador olhou embaixo da pia, provou, provou de novo e disse que o cano estava ótimo.',
  de: (G, c, q) => `Quinta-feira, seis da manhã, café na torneira. Atrás do cano, o encanador achou um aviso plastificado: “às quintas, não lavar louça. ${q.nome}, ${q.ano}”. ${q.d}`,
  op: [
    ['Chamar a vizinhança', () => F('Agora toda quinta a sua cozinha enche. Tem gente que traz bolo. O casal da frente voltou a se falar por causa da torneira. Numa quinta de agosto saiu descafeinado e quase teve briga.', { karma: 2 })],
    ['Trocar o encanamento', () => P('Trocaram tudo. Na quinta seguinte saiu água. Você ficou um tempão olhando a xícara.', [
      ['Pedir desculpa para a pia', () => F('Você pediu desculpa baixinho, com a mão no azulejo. Levou duas semanas. Numa quinta o café voltou, meio fraco, do jeito que ela achou que você merecia.')],
      ['Comprar uma cafeteira', () => F('A cafeteira nunca funcionou às quintas. Nos outros dias funciona, com uma má vontade que você já conhece de algum lugar.')]
    ])],
    ['Testar o chuveiro', () => F('Do chuveiro sai chocolate quente, às terças. Você descobriu isso com xampu no cabelo e, pensando bem, não mudaria nada.')]
  ],
  d: 'Às quintas saía café. O encanador provou e não achou defeito.', obj: ['☕', 'uma torneira que pinga café às quintas'],
  onde: 'Na cozinha, bem cedo, num dia de semana que ninguém espera nada.'
});
L({
  id: 'formigas', n: 'O bilhete das formigas', m: 'Recebeu um bilhete das formigas', r: 0, min: 9, casa: 1,
  t: () => 'De manhã as formigas estavam paradas em cima da pia, formando letras. Demorou um pouco para ler, porque a do acento chegou atrasada: “MAIS AÇÚCAR”.',
  de: (G, c, q) => `As formigas escreveram na pia: “${q.nome.split(' ')[0].toUpperCase()} PAGAVA EM DIA”. Embaixo, em letra miúda, ${q.ano}. ${q.d} Uma delas ficou batendo a patinha no azulejo, esperando.`,
  op: [
    ['Dar uma colher de açúcar', () => F('No outro dia estava escrito “OBG”. No seu aniversário escreveram o seu nome inteiro, com o final meio torto porque faltou formiga. Você chorou em cima da pia e elas precisaram evacuar.', { karma: 2 })],
    ['Negociar', () => P('Você pôs no papel: uma colher por dia, e ninguém sobe na cama. Elas levaram a folha para dentro da parede. Voltou com uma cláusula a mais: “domingo, mel”.', [
      ['Assinar', () => F('Nunca mais teve formiga na cama. Nenhuma das partes descumpriu até hoje. É o acordo mais respeitado daquela casa.')],
      ['Riscar o mel', () => F('Greve. Três dias de pia vazia e uma única formiga parada no meio, olhando para você com um grão de sal na cabeça. Você comprou o mel.')]
    ])],
    ['Corrigir a letra delas', () => F('Você empurrou a cedilha dois milímetros para a esquerda. Desde então elas escrevem com uma pontuação impecável, e todo recado termina com “conforme solicitado”.')]
  ],
  d: 'Elas formaram letras na pia. A reivindicação era curta e tinha cedilha.', obj: ['🐜', 'um contrato do tamanho de um selo, assinado por quatrocentas formigas'],
  onde: 'Em cima da pia, na manhã seguinte ao dia em que acabou o doce.'
});
L({
  id: 'turnos', n: 'A casa em dois turnos', m: 'Assombrou uma casa de 1911', r: 1, min: 18, casa: 1,
  t: () => 'De madrugada você foi beber água e deu de cara com uma mulher de camisola na sua cozinha. Teve grito dos dois lados. Ela acendeu uma vela e disse, tremendo: “Eu sabia que esta casa era assombrada. Toda noite essa coisa arrastando o chinelo”. A coisa era você.',
  de: (G, c, q) => `A mulher de camisola suspirou, de vela na mão. “Outra assombração? A última se chamava ${q.nome}, de ${q.ano}. Muito educad${q.g === 'f' ? 'a' : 'o'}, enxugava a pia.” ${q.d}`,
  op: [
    ['Pedir desculpa pelo chinelo', () => P('Ela se chama Adelaide e mora ali desde 1911. Disse que o pior é a música que sai da parede às sete da manhã. Era o seu despertador.', [
      ['Combinar horários', () => F('Ficou assim: ela usa a cozinha das duas às cinco, você trocou o toque. De vez em quando o café amanhece passado. Adelaide conta para a família que o fantasma melhorou muito.')],
      ['Perguntar se ela quer que você assombre alguém', () => F('Ela pensou e falou de um cunhado. Na sexta você arrastou o chinelo no corredor com capricho, gemeu um pouco e disse “devolve o relógio”. Ele devolveu.')]
    ])],
    ['Fazer “buuu”', () => F('Ela desmaiou. De manhã apareceu no rodapé um recorte de jornal de 1911: família manda benzer a casa por causa de assombração de pijama de bolinha. Era o seu pijama.')]
  ],
  d: 'A casa de 1911 tinha uma assombração. Usava chinelo e o pijama de hoje.', obj: ['🕯️', 'um toco de vela de 1911, recém-apagado'],
  onde: 'Na cozinha, de madrugada, na hora do copo d’água.'
});
L({
  id: 'andar', n: 'O andar 7½', m: 'Parou no andar 7½', r: 1, min: 12,
  t: () => 'O elevador parou entre o 7 e o 8 e a porta abriu mesmo assim. Um corredor igual aos outros, carpete bege, com metade da altura. A plaquinha dizia 7½. Lá do fundo gritaram: “fecha a porta que entra corrente de ar!”.',
  de: (G, c, q) => `7½ de novo. No quadro de avisos do corredor tem uma foto 3x4 de ${q.nome}, com a legenda “visita ilustre, ${q.ano}”. ${q.d} Gritaram para fechar a porta.`,
  op: [
    ['Sair e bater na primeira porta', () => P('Abriu um senhor da altura do seu cotovelo, de roupão. “Ah, é do 8? Vocês andam pesado.” Atrás dele, uma família jantava olhando para o teto.', [
      ['Pedir desculpa em nome do 8', () => F('Você deixou um tapete grosso com o pessoal do 8, sem explicar. No fim do ano chegou um cartão do 7½, desse tamaninho, com todo mundo sorrindo.', { karma: 2 })],
      ['Ficar para o jantar', () => F('Você ficou para o jantar: meia porção de tudo, e deu certinho. A conversa estava boa quando chegou na metade e acabou. Lá embaixo tinha passado uma hora no relógio e meia em você.')]
    ])],
    ['Perguntar quanto é o aluguel', () => F('“Metade”, respondeu a voz do fundo. “Mas a fila de espera é inteira.” Você deixou o seu nome. Tem duzentas e seis pessoas na frente.')]
  ],
  d: 'Entre o sete e o oito tinha um corredor, uma família jantando e corrente de ar.', obj: ['🛗', 'um botão de elevador escrito 7½'],
  onde: 'Num elevador que resolve parar onde não devia.'
});
L({
  id: 'sonho', n: 'O sonho do bairro', m: 'Apareceu no sonho do bairro inteiro', r: 0, min: 12,
  t: () => 'Na padaria, a moça do caixa te olhou torto. O porteiro também. No fim da manhã você entendeu: o bairro sonhou com você na mesma noite, o mesmo sonho. Você subia numa mesa, pedia silêncio e ia dizer uma coisa muito importante. Aí os despertadores tocaram.',
  de: (G, c, q) => `O bairro inteiro sonhou com você na mesma noite. A dona da banca, que anota tudo, foi conferir no caderno: “em ${q.ano} foi com ${q.nome}. Também acordamos antes do fim”. ${q.d}`,
  op: [
    ['Inventar o que ia dizer', () => P('Juntou gente na calçada. Alguém trouxe uma mesa.', [
      ['“Vai ficar tudo bem”', () => F('Fez-se um suspiro só. Um homem de gravata chorou no ombro do entregador de gás. No dia seguinte o bairro amanheceu mais educado, e isso durou até quarta.', { karma: 2 })],
      ['“O banheiro é no fim do corredor”', () => F('Silêncio. Depois uma senhora bateu na testa: “ERA ISSO”. Todo mundo concordou que era isso. Uma paz enorme tomou conta da rua.')]
    ])],
    ['Perguntar que roupa você usava', () => F('Cada um lembrava de uma cor, mas todos falaram do chapéu. Você nunca teve chapéu. No outono, lá estava ele, numa loja qualquer, do seu número. “Demorou”, disse o vendedor.')]
  ],
  d: 'Todo mundo sonhou com a mesma pessoa e acordou antes da melhor parte.', obj: ['🎩', 'um chapéu que o bairro já tinha visto em sonho'],
  onde: 'Desconfie da manhã em que todo mundo te olhar torto na padaria.'
});
L({
  id: 'gravidade', n: 'Nove segundos', m: 'Passou nove segundos sem peso', r: 2, min: 8, s: comQuem, casa: 1, rei: 1,
  t: () => `Domingo, meio-dia e quarenta, almoço na mesa. A gravidade faltou. Tudo parou de pesar ao mesmo tempo. ${br('A feijoada saiu da panela inteira, redonda, com uma laranja em órbita.', 'O cozido saiu da panela inteiro, redondo, com uma laranja em órbita.')} Durou nove segundos. No primeiro deu tempo de escolher uma coisa só.`,
  de: (G, c, q) => `A gravidade faltou outra vez, no almoço de domingo. No teto da cozinha, onde ninguém alcança, tem uma marca de sapato e uma data a lápis: ${q.nome}, ${q.ano}. ${q.d}`,
  op: [
    ['Dar uma cambalhota', () => F(`Você deu três cambalhotas. Uma visita passou de costas, serena, de copo na mão, e disse que sempre desconfiou. No nono segundo a comida voltou para a panela sem derramar um caroço. A laranja nunca foi encontrada.`)],
    [(G, c) => `Segurar a mão de ${nm(c.p)}`, (G, c) => F(`Vocês subiram uns quarenta centímetros, girando devagar, e ninguém falou nada. Até hoje, quando alguém diz “nove” no meio de uma conversa, você e ${nm(c.p)} se olham.`, { p: c.p, b: 12 })],
    ['Abrir a boca embaixo da panela', () => F('Você comeu três linguiças sem usar as mãos. Quando o peso voltou, voltou tudo de uma vez. Valeu.')]
  ],
  d: 'Domingo, 12h40. Por um instante comprido nada pesou, nem o almoço.', obj: ['🍊', 'uma laranja que demora um pouco mais para cair'], tit: () => 'Nove segundos no ar',
  onde: 'Num almoço de domingo. Segure alguma coisa, ou alguém.'
});

// ======================================================================
LN.pagina('Bichos que sabem demais', 'Eles estavam prestando atenção o tempo todo.');
// ======================================================================
L({
  id: 'papagaio', n: 'O papagaio atrasado', m: 'Conheceu o papagaio atrasado', r: 0, min: 12,
  t: () => 'O papagaio do bar adivinha resultado de jogo. “Dois a um, gol de cabeça, aos quarenta do segundo tempo”, disse ele, com uma convicção de arrepiar. O dono do bar suspirou: “Acertou. Foi em 1987”. Ele só acerta os que já passaram.',
  de: (G, c, q) => `“${q.nome.toUpperCase()}!”, gritou o papagaio assim que você entrou. O dono pediu desculpa: “Ele só fala do que já passou. Essa pessoa esteve aqui em ${q.ano}”. ${q.d}`,
  op: [
    ['Perguntar algo que só você sabe', () => P('“O vaso azul”, disse o papagaio. “Foi você. Botaram a culpa no gato.”', [
      ['Negar', () => F('“Terça-feira, quatro da tarde”, completou ele. O bar olhou para você. O gato, que nem era do bar, também.')],
      ['Comprar o silêncio com girassol', () => F('O papagaio comeu o girassol devagar e mudou de assunto. Toda vez que você passa na porta, ele grita “BONITO VASO” e pisca.')]
    ])],
    ['Desafiar a memória dele', () => F('Você perguntou de um jogo de 1962. Ele recitou os onze de cada lado, o juiz e o que o juiz tinha comido antes. Era pastel. Depois disso, ele só aceitou conversar com um na mão de alguém.')]
  ],
  d: 'Nunca errou um resultado. Todos os jogos já tinham acabado.', obj: ['🦜', 'uma pena verde que sabe o placar de 1987'],
  onde: 'Em bar antigo, de preferência com gaiola aberta e televisão ligada.'
});
L({
  id: 'capivara', n: 'A capivara do guichê 4', m: 'Pegou senha para o guichê da capivara', r: 1, min: 18, br: 1,
  t: () => 'Você pegou a senha 118 e sentou. No guichê 4, de crachá, estava uma capivara. Ninguém comentava. A moça do lado explicou baixinho: “Passou no concurso. Primeiro lugar. Ninguém teve coragem de recorrer”.',
  de: (G, c, q) => `Guichê 4, a mesma capivara, agora com plaquinha de chefe de seção. Ela abriu a gaveta e te mostrou uma pasta em nome de ${q.nome}, ${q.ano}, com um “resolvido” carimbado na capa. ${q.d}`,
  op: [
    ['Esperar o guichê 4', () => F('Ela olhou o seu documento, olhou você, carimbou e empurrou de volta com o focinho. Quatro minutos. Era um papel que você tentava resolver fazia três anos. Na saída, a urna de elogios transbordava.')],
    ['Ir ao guichê 2, que está vazio', () => P('No 2, um rapaz pediu comprovante de residência, certidão e a certidão da certidão. No 4, a fila andava. A capivara te olhou por cima dos óculos.', [
      ['Voltar para o 4', () => F('Ela te fez pegar outra senha. Regra é regra. Depois resolveu tudo e ainda achou uma taxa que tinham cobrado a mais em 2009.')],
      ['Insistir no 2', () => F('O rapaz encerrou às onze e quinze para o almoço. A capivara almoçou na mesa mesmo, sem tirar o olho do sistema.')]
    ])]
  ],
  d: 'Primeiro lugar no concurso, crachá em dia e a única fila que andava.', obj: ['🪪', 'um crachá de repartição com foto de capivara'],
  onde: 'Em repartição pública. Preste atenção em qual fila anda.'
});
L({
  id: 'onca', n: 'A onça do banco de trás', m: 'Deu carona a uma onça de cinto', r: 1, min: 18, br: 1, s: G => (G.licenses && G.licenses.carro ? {} : null),
  t: () => 'Voltando de viagem, de madrugada, você olhou no retrovisor e havia uma onça no banco de trás. Sentada, de cinto. Ela percebeu o seu olhar e fez um gesto com a pata, como quem diz “presta atenção na estrada”.',
  de: (G, c, q) => `Onça no banco de trás, de cinto. Desta vez ela trouxe um bilhete preso na coleira do cinto: “${q.nome} dirigia melhor. ${q.ano}”. ${q.d}`,
  op: [
    ['Dirigir como se nada fosse', () => F('Foram noventa quilômetros de silêncio e seta em toda curva. No posto ela desceu, encostou a cabeça na sua porta um instante e sumiu no mato. Nunca ninguém elogiou tanto a sua direção.')],
    ['Perguntar para onde ela vai', () => P('Ela pôs a pata no mapa: uma reserva, quarenta minutos fora do caminho. Depois apontou para o ar-condicionado e fez que não.', [
      ['Desviar o caminho', () => F('Ela desceu na porteira e voltou dois minutos depois com um filhote de cada lado. Os três ficaram olhando o seu carro até a curva. O banco está cheio de pelo até hoje e você não deixa limpar.', { karma: 3 })],
      ['Parar no posto policial', () => F('O guarda apontou a lanterna para trás. “Ela está de cinto.” A luz veio para o seu lado. “Você, não.” A onça balançou a cabeça, decepcionada.')]
    ])]
  ],
  d: 'Noventa quilômetros de madrugada, e a passageira de trás era a única de cinto.', obj: ['🐆', 'um cinto de segurança com marca de garra e muito pelo'],
  onde: 'Na estrada, de madrugada, para quem tem carteira e olha o retrovisor.'
});
L({
  id: 'gatos', n: 'Sete gatos', m: 'Entrou na assembleia dos sete gatos', r: 1, sec: 1, min: 12, s: G => { const p = pets(G).filter(x => x.species === 'Gato'); return p.length >= 7 ? { p: p.sort((a, b) => b.age - a.age)[0] } : null; },
  prog: G => [pets(G).filter(x => x.species === 'Gato').length, 7],
  t: (G, c) => `Terceira noite seguida: à meia-noite, os sete gatos sentam em roda na sala. Hoje havia uma almofada vazia, com a sua caneca do lado. ${nm(c.p)}, ${gp(c.p, 'o mais velho', 'a mais velha')}, olhou para você. Abriram espaço.`,
  de: (G, c, q) => `Sete gatos em roda à meia-noite. Na parede, atrás da almofada vazia, uma pequena galeria de presidentes. Uma das fotos é de ${q.nome}, ${q.ano}. ${q.d}`,
  op: [
    ['Sentar na almofada', (G, c) => P(`“Lida e aprovada”, disse ${nm(c.p)}. “Primeiro assunto: a sardinha.” Você levou uns segundos para notar que estava entendendo.`, [
      ['Votar a favor da sardinha', () => F('Oito a zero pela sardinha. No segundo assunto decidiram quem manda na casa, e foi constrangedor, porque você achava que isso já estava resolvido.')],
      ['Pedir a palavra e falar do sofá', (G2, c2) => F(`Os gatos ouviram até o fim, com respeito. Depois ${nm(c.p)} arranhou o sofá olhando nos seus olhos, e a sessão foi encerrada.`)]
    ])],
    ['Fingir que só ia beber água', () => F('Eles esperaram você voltar para o quarto. Por baixo da porta passou um papelzinho com uma pegada e uma linha: “faltou. justificar”.')]
  ],
  d: 'À meia-noite os sete sentaram em roda. Havia pauta.', obj: ['🐈', 'a ata de uma reunião de gatos, com pegada no lugar da assinatura'],
  enigma: 'Um é companhia, dois é bagunça. Com quantos se abre uma assembleia?', pista: 'Tenha sete gatos vivos ao mesmo tempo na mesma casa.'
});
L({
  id: 'arca', n: 'Endereço errado', m: 'Recebeu o homem da arca no portão', r: 2, sec: 1, min: 12, s: G => { const n = new Set(pets(G).map(x => x.species)).size; return n >= 6 ? { n } : null; },
  prog: G => [new Set(pets(G).map(x => x.species)).size, 6],
  t: () => 'Choveu seis dias. No sétimo, os seus bichos amanheceram em fila na porta, por ordem de tamanho, cada um com a sua vasilha. Um homem encharcado, de barba enorme, bateu no portão: “Desculpa, acho que eles vieram para o endereço errado. Ou fui eu”.',
  de: (G, c, q) => `Sétimo dia de chuva, bichos em fila na porta. O homem da barba conferiu a prancheta e franziu a testa: “Neste endereço consta ${q.nome}, ${q.ano}”. ${q.d} “Isto aqui é família ou é sócio?”`,
  op: [
    ['Perguntar se cabe todo mundo', () => P('O barco estava na rua de trás, em cima de dois carros. “Caber, cabe. O problema é o cupim”, disse ele. “Levei dois da outra vez.”', [
      ['Ajudar a tirar os cupins', () => F('Vocês passaram a tarde com pinça e lanterna. De noite a chuva parou. Ele foi embora leve, e os seus bichos voltaram cada um para o seu canto, meio chateados com o cancelamento.', { karma: 3 })],
      ['Dar a ele um guarda-chuva', () => F('Ele olhou para aquilo por muito tempo, abriu, fechou, abriu de novo. “Quarenta dias”, falou. “Quarenta dias, e ninguém teve essa ideia.”')]
    ])],
    ['Dizer que os bichos ficam', () => F('“Com você?” Ele contou as vasilhas, viu os nomes escritos à mão em cada uma e riscou o seu endereço da lista. “Então aqui já está resolvido.”', { karma: 3 })]
  ],
  d: 'Seis espécies em fila na porta e um homem encharcado conferindo a lista.', obj: ['🌂', 'o guarda-chuva que faltou em uns quarenta dias'], tit: () => `Síndic${o()} da arca`,
  enigma: 'Quando chover por dias, um velho de barba vai conferir quantos tipos você salvou.', pista: 'Cuide de bichos de seis espécies diferentes ao mesmo tempo.'
});
L({
  id: 'tartaruga', n: 'A testemunha', m: 'Ouviu o que o bicho tinha a dizer', r: 1, sec: 1, min: 50, s: G => { const p = pets(G).filter(x => x.met != null && G.me.age - x.met >= 50).sort((a, b) => a.met - b.met)[0]; return p ? { p, n: G.me.age - p.met } : null; },
  prog: G => { const L0 = pets(G).filter(x => x.met != null).map(x => G.me.age - x.met); return [L0.length ? Math.min(50, Math.max(...L0)) : 0, 50]; },
  t: (G, c) => `${nm(c.p)} mora com você faz ${c.n} anos. Viu tudo: as mudanças, os choros, aquele corte de cabelo. Hoje de manhã parou no meio da sala, olhou para cima e falou, com voz de quem não usa há tempo: “Posso dizer uma coisa?”`,
  de: (G, c, q) => `${nm(c.p)} mora com você faz ${c.n} anos e hoje resolveu falar. “Antes de tudo, lembrança do bicho de ${q.nome}, de ${q.ano}. A gente se escreve.” ${q.d}`,
  op: [
    ['“Pode.”', (G, c) => P(`“Naquele ano em que você achou que não ia dar conta”, disse ${nm(c.p)}. “Eu também achei.” Pausa comprida. “A gente errou.”`, [
      ['Fazer um carinho na cabeça', () => F('Com o carinho, os olhos foram fechando devagar, e a conversa acabou ali. Quando perguntam há quanto tempo vocês estão juntos, você responde “desde sempre”, e do tapete vem um pigarro.', { p: c.p })],
      ['Perguntar o que mais viu', () => F(`“As suas chaves. Todas as vezes.” ${B.cap(B.anos(c.n))} procurando chave pela casa, e nunca disse uma palavra.`)]
    ])],
    ['Pedir para não contar a ninguém', (G, c) => F(c.p.species === 'Tartaruga' ? '“Contar para quem?”, respondeu. “Eu levo uma semana para chegar no portão.”' : `“Contar para quem?”, respondeu ${nm(c.p)}. “Você é a única pessoa que eu conheço bem.”`)]
  ],
  d: 'Meio século em silêncio no tapete. Numa manhã, pediu a palavra.', obj: ['🐢', 'uma folha de alface mordida por alguém que sabe tudo'],
  enigma: 'Quem viu tudo, do tempo dos seus planos ao tempo das suas histórias, sem dizer nada?', pista: 'Viva cinquenta anos com o mesmo bicho de estimação.'
});

// ======================================================================
LN.pagina('Lendas de carteira assinada', 'O folclore também paga boleto.');
// ======================================================================
L({
  id: 'saci', n: 'O Saci do sofá', m: 'Achou o Saci do sofá', r: 0, min: 14, br: 1, casa: 1,
  t: () => 'Você sempre culpou a máquina de lavar. Hoje o sofá tossiu. Você puxou a almofada e encontrou um Saci sentado num pufe de meias. Em volta, separados por data, os controles, as tampas de caneta e um pé de cada par que você já teve. “Só levo um”, ele se defendeu. “Vou fazer o quê com dois?”',
  de: (G, c, q) => `O Saci do sofá continua lá, com a coleção maior. No lugar de honra tem uma meia com etiqueta: “${q.nome}, ${q.ano}, pé esquerdo”. ${q.d} “Raridade”, disse ele, soprando a poeira.`,
  op: [
    ['Pedir tudo de volta', () => P('Ele topou, com uma condição: trocar por uma coisa que te faça falta de verdade.', [
      ['Emprestar o celular por um dia', () => F('No dia seguinte devolveu tudo, menos uma meia. No celular havia onze fotos do teto e um recorde absurdo no joguinho de pular.')],
      ['Oferecer o guarda-chuva', () => F('Ele riu tanto que caiu do pufe. “Guarda-chuva ninguém tem. Guarda-chuva só passa pela gente.” Devolveu um isqueiro, por consideração.')]
    ])],
    ['Dar uma meia nova de presente', () => F('Era de lã, listrada, novinha, um pé só. Ele ficou sem graça, coisa rara em Saci. Nunca mais sumiu nada na sua casa, e às vezes aparece debaixo da almofada uma moeda de um lugar onde você nunca esteve.', { karma: 2 })]
  ],
  d: 'As meias tinham dono novo. Ele só leva um pé, e com razão.', obj: ['🧦', 'uma meia só, etiquetada e catalogada'],
  onde: 'Debaixo da almofada, perto do controle remoto que você jura ter deixado ali.'
});
L({
  id: 'curupira', n: 'O mapa do Curupira', m: 'Seguiu o mapa do Curupira', r: 1, min: 14, br: 1,
  t: () => 'Você se perdeu na trilha. O celular estava sem sinal, e mesmo assim o mapa abriu sozinho e uma voz fina avisou: “em duzentos metros, siga as pegadas”. As pegadas iam para a direita. Você lembrou de uma história antiga, sobre um pé virado para trás.',
  de: (G, c, q) => `O mapa abriu sozinho no meio do mato. “Bem-vind${o()} de volta, ${q.nome}.” Você disse que não era ${q.nome}. “Ah. ${q.ano}, então. Errei o caminho de novo.” ${q.d}`,
  op: [
    ['Ir para a esquerda', () => P('Deu numa clareira. Um menino de cabelo de fogo estava sentado num toco, de celular na mão. “Até que enfim alguém que presta atenção. Cinco estrelas?”', [
      ['Dar cinco estrelas', () => F('Ele te deixou na estrada em quatro minutos, por um atalho que de dia não existe. Desde então, toda vez que você vai jogar um papel no chão, uma voz fina diz “recalculando”.', { karma: 2 })],
      ['Perguntar por que ele mudou de ramo', () => F('“Antes eu precisava confundir as pessoas. Hoje elas se perdem sozinhas, olhando para baixo.” Ele te levou até a estrada andando na frente, e parecia que estava voltando.')]
    ])],
    ['Seguir as pegadas', () => F(`Três horas depois você chegou exatamente ao ponto de partida. Lá havia uma placa nova: “Caçador? Não. Distraíd${o()}? Sim”. O mapa fechou com um risinho.`)]
  ],
  d: '“Em duzentos metros, siga as pegadas.” Faltou avisar em que sentido.', obj: ['👣', 'o molde de uma pegada que ninguém sabe dizer para onde vai'],
  onde: 'Numa trilha, sem sinal, quando o mapa resolver falar sozinho.'
});
L({
  id: 'mula', n: 'A mula na blitz', m: 'Ficou atrás da mula sem cabeça na blitz', r: 1, min: 18, br: 1,
  t: () => 'Blitz na estrada, meia-noite. Na sua frente, na fila, uma mula sem cabeça, com fogo saindo do pescoço. O policial deu duas voltas nela com a prancheta. “A senhora está sem capacete.” Silêncio. “A senhora tem… onde pôr?”',
  de: (G, c, q) => `Blitz à meia-noite, e a mula sem cabeça na fila. O policial já cumprimentou. “Essa é de casa. Quem dava trabalho era ${q.nome}, em ${q.ano}.” ${q.d} “A senhora trouxe o documento?”`,
  op: [
    ['Servir de testemunha', () => P('Você jurou que ela vinha dando seta em todas as curvas. O policial estendeu o bafômetro e olhou para as chamas. Ninguém se mexeu.', [
      ['Sugerir que ela sopre de leve', () => F('Ela soprou. O bafômetro derreteu, mas o visor ainda mostrou zero. Foi liberada com elogio, e o batalhão ganhou pão na chapa feito ali mesmo, no pescoço.')],
      ['Oferecer uma garrafa d’água', () => F('Chiou. A estrada sumiu no vapor e, quando clareou, não havia mula, nem policial, nem blitz. Só um capacete no acostamento, novinho, com a etiqueta.')]
    ])],
    ['Filmar', () => F('No vídeo aparece só você, no escuro, dizendo “olha isso, olha isso” por quatro minutos. Teve duas visualizações. Uma delas deixou um comentário: um foguinho.')]
  ],
  d: 'Meia-noite, blitz. A condutora da frente não tinha onde pôr o capacete.', obj: ['🔥', 'um bafômetro derretido que marca zero'],
  onde: 'Em estrada, perto da meia-noite, quando a fila da blitz estiver clara demais.'
});
L({
  id: 'lobis', n: 'A tosa das seis', m: 'Cortou o cabelo ao lado de um lobisomem', r: 0, min: 14, br: 1,
  t: () => 'Sexta de lua cheia, fim da tarde, na barbearia. Um homem muito educado pediu para passar na sua frente. “É que eu tenho hora”, disse, olhando a janela. Do pescoço para baixo já estava meio felpudo. “Barba, cabelo e o resto. Rápido, por favor.”',
  de: (G, c, q) => `Sexta de lua cheia, e o cliente peludo já tem cartão fidelidade. “Da outra vez quem me deu a vez foi ${q.nome}, em ${q.ano}”, contou, coçando atrás da orelha com o pé. ${q.d}`,
  op: [
    ['Dar a sua vez', () => F('Às seis em ponto saiu da cadeira um lobisomem de topete, perfumado, de unha feita. Naquela noite a vizinhança ouviu um uivo diferente, de quem está se sentindo bonito.', { karma: 2 })],
    ['Ajudar com a escova', () => P('Quatro pessoas escovando, e o pelo crescendo. O barbeiro suava. “Com franja ou sem franja?”, gritou alguém. Faltavam dois minutos para a lua.', [
      ['Com franja', () => F('Ele se olhou no espelho, emocionado, e foi assustar gente na estrada. Ninguém correu. Uma senhora pediu o telefone do salão.')],
      ['Curto dos lados', () => F('Ele sorriu com uns quarenta dentes. Desde então chega todo mês, em seu nome, uma cesta de frango assado. Um pouco mordida.')]
    ])]
  ],
  d: 'Um cliente com hora marcada, lua cheia às seis e muito pelo pela frente.', obj: ['🐺', 'um cartão fidelidade de barbearia com dez luas carimbadas'],
  onde: 'Barbearia, sexta-feira, lua cheia. Observe quem está com pressa.'
});
L({
  id: 'encruzilhada', n: 'O aluno da encruzilhada', m: 'Encontrou o Diabo querendo aula de violão', r: 2, sec: 1, min: 14, s: () => (B.skill('violao') >= 90 ? {} : null), prog: () => [Math.min(90, B.skill('violao')), 90],
  t: () => 'Dizem que quem quer tocar bem vai à encruzilhada à meia-noite aprender com o Diabo. Você só estava voltando para casa com o violão. Ele estava na guia, de terno, com cara de reprovado. “Me ensina aquele dedilhado? Estou há trezentos anos no mi menor.”',
  de: (G, c, q) => `O Diabo estava na encruzilhada, de violão novo. “${q.nome} me ensinou o começo, em ${q.ano}.” ${q.d} Abriu o caderninho na segunda página e esperou.`,
  op: [
    ['Ensinar', () => P('Às três da manhã ele acertou a pestana pela primeira vez. Chorou um vaporzinho. “O que eu te devo? Normalmente sou eu que cobro.”', [
      ['“Uma alma.”', () => F('Ele abriu a carteira e te entregou uma alma meio amassada, esquecida ali fazia tempo. Você soltou na primeira esquina, e ela deu tchau.', { karma: 5 })],
      ['“Só treina com metrônomo.”', () => F('Você só pediu que ele treinasse com metrônomo. Ninguém nunca tinha pedido tão pouco. Nas noites sem vento, com a janela aberta, dá para ouvir lá longe alguém errando menos.', { karma: 2 })]
    ])],
    ['Cobrar a hora-aula', () => F('Ele pagou adiantado, em moedas quentes, e pediu recibo. Faltou na segunda aula. Mandou mensagem: “semana de fechar contrato, remarcamos?”.')]
  ],
  d: 'À meia-noite, na encruzilhada, quem queria aula era ele.', obj: ['🎸', 'uma palheta chamuscada, com iniciais que é melhor não ler'], tit: () => `Professor${g('', 'a')} do Diabo`,
  enigma: 'Ele espera na esquina das quatro ruas. Desta vez, é ele quem precisa de aula.', pista: 'Fique tão bom no violão que falte pouco para cem.'
});
L({
  id: 'iara', n: 'Dueto com a Iara', m: 'Cantou com a Iara', r: 1, sec: 1, min: 14, br: 1, s: () => (B.skill('canto') >= 85 ? {} : null), prog: () => [Math.min(85, B.skill('canto')), 85],
  t: () => `Você cantava sozinh${o()} na beira do rio, e alguém fez a segunda voz. Saiu da água até o ombro, de cara amarrada: “Quarenta pescadores por temporada. Hoje nenhum olhou para mim”. Na outra margem, uma fila de homens suspirava por você.`,
  de: (G, c, q) => `“De novo gente que canta”, reclamou a Iara, saindo do rio. “Em ${q.ano} veio ${q.nome} e eu perdi a temporada.” ${q.d} Sentou na pedra e cruzou a cauda.`,
  op: [
    ['Propor um dueto', () => P('Vocês cantaram até o sol baixar. O rio parou de correr para ouvir. Um peixe pôs a cabeça para fora e pediu silêncio a outro.', [
      ['Dividir os aplausos', () => F('Metade dos pescadores foi para casa chorando e telefonou para a mãe. A Iara te deu um aperto de mão gelado. “Semana que vem, mesma hora. E passa protetor.”')],
      ['Pedir a nota final para você', () => F('Você segurou o agudo onze segundos. Ela segurou quarenta, olhando as unhas. Um pescador caiu na água de tanta emoção, e ela devolveu: “esse é seu”.')]
    ])],
    ['Mandar os pescadores para casa', () => F('Os pescadores foram para casa um por um, com recado para levar. A Iara ficou olhando os barcos sumirem na curva. “Eu nunca tinha visto para onde eles vão”, disse.', { karma: 3 })]
  ],
  d: 'Cantava na beira do rio. A segunda voz veio de dentro da água, contrariada.', obj: ['🧜', 'um pente de espinha de peixe, afinado em sol'],
  enigma: 'No rio mora uma voz que ninguém recusa. Ela anda procurando quem faça a segunda.', pista: 'No Brasil, cante quase tão bem quanto alguém pode cantar.'
});

// ======================================================================
LN.pagina('O tempo fora do lugar', 'Segundo os cálculos, isso ainda não aconteceu.');
// ======================================================================
L({
  id: 'hora25', n: 'A décima terceira badalada', m: 'Ganhou uma décima terceira hora', r: 1, min: 12, rei: 1,
  t: () => 'À meia-noite o relógio da igreja bateu treze. A rua parou no meio do gesto: um cachorro no ar, um homem espirrando, uma moto inclinada na curva. Só você andava. Uma hora sobrando, sem dono.',
  de: (G, c, q) => `O relógio bateu treze e a rua parou. Desta vez havia um bilhete preso no cachorro, que estava no ar: “já tentei acordar o padre, não adianta. ${q.nome}, ${q.ano}”. ${q.d}`,
  op: [
    ['Dormir mais uma hora', () => F('Foi o melhor sono da história. Quando o mundo voltou, você levantou com cara de férias. Até hoje perguntam que creme você usa.', { look: 2, hea: 2 })],
    ['Arrumar a rua', () => P('Você tirou o poste do caminho da moto, ou o contrário, pôs um lenço na mão do homem do espirro e virou o cachorro para o lado da grama. Sobraram vinte minutos.', [
      ['Deixar um bilhete para alguém', () => F(`Você escreveu, para a pessoa certa, a frase que vinha adiando, e deixou embaixo do copo dela. Ela nunca entendeu como aquilo foi parar ali, nem por que você ficou tão vermelh${o()}.`)],
      ['Sentar e olhar tudo parado', () => F('Uma mariposa dormia no ar, ao lado da lâmpada. Você nunca tinha visto a cidade sem pressa. Quando tudo voltou a andar, pareceu exagero.')]
    ])]
  ],
  d: 'O relógio bateu treze. Sobrou uma hora na cidade, e só uma pessoa usou.', obj: ['🕛', 'uma hora dobrada em quatro, sem uso'],
  onde: 'Conte as badaladas da meia-noite. Quase sempre são doze.'
});
L({
  id: 'terca', n: 'Terça-feira de novo', m: 'Viveu a mesma terça quarenta vezes', r: 2, min: 16, rei: 1,
  t: () => 'Terça-feira. O leite acabou, choveu às três, alguém derrubou um copo no bar. Na quarta você acordou e era terça. O leite acabou, choveu às três. Na nona terça, você já segurava o copo antes de ele cair.',
  de: (G, c, q) => `Terça-feira pela nona vez. No azulejo do bar alguém já vinha contando: sessenta e um risquinhos e, embaixo, “${q.nome}, ${q.ano}. paciência”. ${q.d}`,
  op: [
    ['Aproveitar para aprender', () => P('Quarenta terças. Você aprendeu a fazer pão, a assobiar com dois dedos e o nome de todo mundo do ponto de ônibus.', [
      ['Fazer a terça perfeita', () => F('Você salvou o copo, emprestou o guarda-chuva às dez para as três e disse a coisa certa a cinco pessoas. De manhã era quarta, e ninguém entendeu por que você abraçou o jornal.', { karma: 3, int: 2 })],
      ['Aprontar, já que não conta', () => F('Você dançou em cima do balcão e disse a verdade a três pessoas. De manhã era quarta. Contou.')]
    ])],
    ['Procurar quem mais percebeu', () => F('Na décima primeira, uma senhora abriu o guarda-chuva dois minutos antes da chuva. Vocês jogaram dominó por umas trinta terças. Na quarta de verdade ela passou, piscou e disse: “enfim”.')]
  ],
  d: 'A mesma terça, quarenta vezes. O copo do bar só caiu nas oito primeiras.', obj: ['📆', 'uma folha de calendário: terça, terça, terça'], tit: () => 'Especialista em terças',
  onde: 'Começa numa terça. Termina numa terça também.'
});
L({
  id: 'foto52', n: 'A foto de 1952', m: 'Se achou numa foto de 1952', r: 2, min: 20,
  t: () => `Na parede de um ${br('boteco', 'café')} antigo tem uma foto da inauguração: quarenta pessoas no balcão, 1952. A terceira da esquerda para a direita é você. A mesma cara, o mesmo dente torto, rindo de alguém que ficou fora do quadro.`,
  de: (G, c, q) => `A foto de 1952 continua na parede, e você continua nela, terceira pessoa da esquerda para a direita. Do seu lado, rindo junto, tem alguém que o dono reconheceu na hora: “${q.nome}. Veio aqui em ${q.ano}”. ${q.d}`,
  op: [
    ['Perguntar ao dono', () => P(`Ele virou a foto. Atrás, a caneta: “quando ${eu()} voltar, a conta está em aberto”. Eram dois ${br('guaranás', 'refrescos')} e um pastel.`, [
      ['Pagar a conta', () => F('O dono tocou um sininho que ninguém tocava desde a inauguração. Você conferiu ao sair: na foto, agora, você está olhando para a câmera.')],
      ['Pedir outro pastel', () => F('“Pendura?”, perguntou ele, já escrevendo. É um tipo de compromisso. Enquanto a conta não fechar, você tem de voltar.')]
    ])],
    ['Fazer a mesma pose', () => F('Você se encostou no balcão e olhou para o mesmo ponto, fora do quadro. Havia um espelho ali. Lá dentro, alguém de chapéu levantou o copo.')]
  ],
  d: 'Inauguração do bar, 1952. Terceira pessoa, da esquerda para a direita.', obj: ['📷', 'uma conta de 1952 em seu nome, ainda em aberto'], tit: () => `${g('Freguês', 'Freguesa')} desde 1952`,
  onde: 'Em parede de bar antigo. Olhe bem as fotos da inauguração.'
});
L({
  id: 'pedido', n: 'Mesa 4', m: 'Recebeu o estrogonofe da mesa 4', r: 0, min: 42, s: G => ({ n: 24 + (G.me.birth ? (G.me.birth.d % 9) : 3) }),
  t: (G, c) => `Em ${G.year - c.n} você cansou de esperar um estrogonofe, desistiu e foi embora. Hoje, ${c.n} anos depois, tocaram a campainha. Um garçom de cabelo branco, bandeja na mão, sem fôlego: “Mesa 4? Desculpa a demora. Você saiu antes da batata”.`,
  de: (G, c, q) => `Tocaram a campainha: um garçom de cabelo branco, com uma bandeja. “Mesa 4? ${q.nome}?” Você disse que não. Ele conferiu a comanda, de ${q.ano}, e sentou no degrau. ${q.d} “Quer? Já que eu estou aqui.”`,
  op: [
    ['Comer ali mesmo, na porta', () => F('Estava quente. E bom, o que dá mais raiva. O garçom ficou em pé, de pano no braço, olhando cada garfada. Quando acabou, dobrou o avental e disse que agora podia se aposentar.')],
    ['Dizer que era sem cebola', () => P('Ele olhou o prato. Olhou o bloquinho amarelado. “Sem cebola”, leu em voz alta, e os olhos encheram d’água.', [
      ['“Brincadeira, está perfeito”', () => F('Você disse que era brincadeira. O garçom riu e chorou na mesma cara. Entrou, comeu com você e contou de todas as casas em que bateu procurando. Foi embora sem deixar a conta.', { karma: 2 })],
      ['“Eu espero.”', () => F('Você disse que esperava. Ele assentiu, muito sério, e saiu correndo para refazer sem cebola. Você deixou a mesa posta. Nunca se sabe.')]
    ])],
    ['Pedir a conta', () => F('O garçom trouxe a conta da época, com o preço da época, e você quase chorou. Com os dez por cento, dava um cafezinho de hoje.')]
  ],
  d: 'O estrogonofe chegou quente. Só fazia umas décadas que tinham pedido.', obj: ['🛎️', 'a comanda da mesa 4, com “sem cebola” sublinhado'],
  onde: 'Para quem já passou dos quarenta e um dia foi embora antes da batata.'
});
L({
  id: 'bola', n: 'A bola que não desceu', m: 'Viu descer a bola que chutou na infância', r: 3, min: 30, sem: 1, rei: 1, s: G => { const b = G.ln && G.ln.bo; return b && G.year - b[1] >= b[2] ? { a: b[0], n: G.year - b[1], y: b[1] } : null; },
  t: (G, c) => `Aos ${c.a} anos você chutou uma bola para cima e ela nunca desceu. Virou piada na rua. Hoje, ${c.n} anos depois, você atravessava a calçada e ouviu um assobio vindo do céu. Ela quicou duas vezes e parou no seu pé.`,
  de: (G, c, q) => `A bola que você chutou aos ${c.a} anos desceu hoje, ${c.n} anos depois, e parou no seu pé. No couro, a canetinha: “se achar, devolver para ${q.nome}, ${q.ano}”. ${q.d}`,
  op: [
    ['Chutar de novo', () => P('Subiu. Subiu mais. Virou um ponto e sumiu no azul. Na calçada, uma criança com a mão na testa perguntou: “e agora?”.', [
      ['“Agora a gente espera”', () => F('Vocês sentaram no meio-fio, olhando para cima. Ela prometeu ficar de olho. Você fez a conta de quantos anos ela vai ter, e gostou da conta.')],
      ['“Agora é com você”', () => F('A criança saiu correndo para contar à rua inteira. Daqui a uns trinta anos alguém vai ouvir um assobio vindo do céu e lembrar de você.')]
    ])],
    ['Levar para casa', (G, c) => F(`A bola está na estante, com a poeira da rua de ${c.y} e um pouco de gelo que não derrete. Às vezes ela sobe um palmo sozinha, como quem lembra.`)]
  ],
  d: 'Um chute para o alto na infância. Desceu décadas depois, no mesmo pé.', obj: ['⚽', 'uma bola murcha que insiste em subir um palmo'], tit: () => g('Dono da bola', 'Dona da bola'),
  onde: 'Começa num chute de criança. O resto é paciência.'
});
L({
  id: 'meianoite', n: 'As janelas da meia-noite', m: 'Viu a cidade acender à meia-noite', r: 2, sec: 1, min: 6, s: () => { const h = new Date(); return h.getHours() === 0 && h.getMinutes() < 15 ? { h: '00:' + String(h.getMinutes()).padStart(2, '0') } : null; },
  t: (G, c) => `Todas as janelas da cidade acenderam ao mesmo tempo e viraram para cima. Para você, com o dedo na tela, às ${c.h}. Uma criança na calçada acenou para o céu: “tem alguém lá! E ainda não foi dormir!”.`,
  de: (G, c, q) => `As janelas acenderam todas às ${c.h}. “Voltou!”, gritou alguém lá embaixo, olhando para cima. “É quem cuidava de ${q.nome}, lá em ${q.ano}!” ${q.d}`,
  op: [
    ['Acenar de volta', () => F('A rua inteira comemorou. Alguém abriu um guaraná que guardava para isso. Antes de apagar a luz, uma senhora gritou para o alto: “agora vai dormir, criatura!”.')],
    ['Fingir que é uma estrela', () => F('Você ficou sem se mexer, com o brilho no mínimo. “É uma estrela”, decidiram. Fecharam os olhos e fizeram um pedido em coro: que você descanse.')]
  ],
  d: 'Do lado de lá alguém ainda jogava, na cama, de luz apagada. A cidade viu.', obj: ['🌙', 'uma janela acesa do tamanho de uma caixa de fósforos'], tit: () => 'Insone oficial',
  enigma: 'Só aparece quando os dois ponteiros se abraçam. Os daí, de onde você lê.', pista: 'Aperte +1 ano à meia-noite do seu relógio de verdade.'
});

// ======================================================================
LN.pagina('Céu, água e terra', 'A previsão do tempo pediu desculpas.');
// ======================================================================
L({
  id: 'meias', n: 'Pancadas de meia', m: 'Pegou uma chuva de meias', r: 1, min: 8, w: 0.6, rei: 1,
  t: () => 'A previsão falava em pancadas isoladas. Choveu meia. De todas as cores, secas, caindo devagar feito paraquedas. Nenhuma fazia par com a do lado. Em dez minutos a rua estava fofa.',
  de: (G, c, q) => `Choveu meia de novo. Uma caiu no seu ombro, com o nome bordado: ${q.nome}, ${q.ano}. ${q.d} O jornal chamou de “fenômeno conhecido”.`,
  op: [
    ['Procurar as suas', () => F('Você achou onze, inclusive aquela de dinossauro, de quando tinha cinco anos, com o seu nome bordado. Ainda serve no polegar.')],
    ['Montar um varal na praça', () => P('Veio gente de longe com a meia viúva na mão. No fim da tarde, um homem de oitenta anos achou a dele, marrom, de 1961.', [
      ['Perguntar a história dela', () => F('O homem sorriu: “Perdi no dia em que conheci minha mulher. Fui dançar com um pé só de meia.” Ele calçou ali mesmo, levantou e dançou sozinho uns quatro passos. Ninguém riu.')],
      ['Costurar uma colcha com as que sobraram', () => F('Saiu uma colcha do tamanho de uma quadra. A rua inteira dormiu embaixo dela uma noite, e ninguém teve o pé gelado.', { karma: 3 })]
    ])]
  ],
  d: 'Isoladas, todas secas, com trovoada ao longe. Nenhuma fazia par com a do lado.', obj: ['🌧️', 'um pluviômetro com três dedos de meia'],
  onde: 'Ao ar livre, quando a previsão não souber explicar.'
});
L({
  id: 'lua', n: 'A segunda lua', m: 'Viu a segunda lua', r: 2, min: 7, rei: 1,
  t: () => 'Naquela noite havia duas luas. A de sempre e outra do lado, menor, meio sem jeito. Na televisão, uma astrônoma descabelada explicou que ela pediu para ficar até terça. Só não soube explicar como ela pediu.',
  de: (G, c, q) => `Duas luas no céu. “Voltou”, disse a astrônoma na televisão, com uma pasta aberta. “Da outra vez, em ${q.ano}, ficou mais uns dias por causa de alguém chamado ${q.nome}.” ${q.d}`,
  op: [
    ['Dar as boas-vindas', () => P('Você acenou. A luz dela mudou um pouco, do jeito que muda a cara de quem estava com vergonha.', [
      ['Cantar alguma coisa', () => F('A maré veio até a esquina para ouvir e voltou sem molhar ninguém. Na terça ela foi embora. Desde então, em noite clara, você tem duas sombras. A segunda acena.')],
      ['Mostrar onde é bom de ver o mar', () => F('Ela passou as noites todas em cima da praia. Os pescadores contam que naquela semana os peixes não dormiram, de tanta novidade.')]
    ])],
    ['Tirar uma foto', () => F('Saíram um pontinho branco e outro menor. Você mostra e as pessoas dizem “ah, é um poste”. Você guarda a foto na carteira. Quando ninguém olha, o pontinho menor pisca.')]
  ],
  d: 'Por quatro noites foram duas. A menor era tímida e tinha prazo.', obj: ['🌝', 'uma sombra extra, bem dobrada'], tit: () => 'Guia turística da segunda lua'.replace('turística', 'turístic' + o()),
  onde: 'No céu, de noite. Conte duas vezes.'
});
L({
  id: 'estrela', n: 'A estrela que respondeu', m: 'Teve resposta de uma estrela', r: 3, min: 42, sem: 1, rei: 1,
  s: G => { const b = G.ln && G.ln.es; if (!b || G.year - b[1] < b[2]) return null; const k = vivos(G, ['neto', 'filho']).filter(p => p.age >= 4 && !p.away).sort((a, z) => a.age - z.age)[0]; return Object.assign({ a: b[0], n: G.year - b[1] }, k ? { k } : {}); },
  t: (G, c) => `Aos ${c.a} anos você apontou uma lanterna para uma estrela e piscou três vezes. Hoje, ${c.n} anos depois, você foi fechar a janela e ela piscou. Três vezes. É o tempo que a luz leva para ir e voltar.`,
  de: (G, c, q) => `A estrela piscou três vezes para a sua janela, ${c.n} anos depois da sua lanterna. Embaixo da porta apareceu um aviso do observatório, em nome de ${q.nome}, ${q.ano}: “responderam. favor retirar”. ${q.d}`,
  op: [
    ['Pegar a lanterna', (G, c) => P(`Você piscou de novo, três vezes, com a mão tremendo. Aí fez a conta: a resposta chega quando você tiver ${G.me.age + c.n} anos.`, [
      [c.k ? `Ensinar o código a ${nm(c.k)}` : 'Deixar o recado para o próximo', (G2) => F(c.k ? `Você pôs ${nm(c.k)} na janela e explicou: três piscadas, depois é só ter paciência. O ano ficou anotado na parede, a lápis. É o recado mais demorado da família.` : 'Você escreveu no batente da janela, a lápis: “ano tal, três piscadas, é para você”. Quem morar ali vai achar que é brincadeira até a noite certa.', c.k ? { p: c.k } : {})],
      ['Contar o resto, já que a linha abriu', () => F(`Você piscou a noite inteira, uma vida resumida em lanterna. Do outro lado, daqui a ${c.n / 2 | 0} anos, alguém vai saber o nome de todo mundo que você amou.`)]
    ])],
    ['Só ficar olhando', (G, c) => F(`Você passou ${c.n} anos achando que ninguém tinha visto. Apagou as luzes da casa e ficou na janela até amanhecer. Do lado de lá, também ficaram.`)]
  ],
  d: 'Três piscadas de lanterna na infância. A resposta levou o tempo da luz.', obj: ['🔦', 'uma lanterna de criança com a pilha ainda boa'], tit: () => 'Correspondente das estrelas',
  onde: 'Começa numa janela, na infância, com uma lanterna. O correio é lento.'
});
L({
  id: 'baleia', n: 'A baleia do piscinão', m: 'Encontrou uma baleia no piscinão', r: 3, min: 10, br: 1,
  t: () => 'Toda noite, às duas, um som grave fazia tremer os copos do armário. Você seguiu o barulho até o piscinão do bairro, aquele de concreto, que só tem pneu e garça. Lá dentro havia uma baleia. A água batia na metade dela, e ela cantava baixo para não incomodar.',
  de: (G, c, q) => `Às duas da manhã os copos tremeram. A baleia estava no piscinão outra vez e, quando te viu, cantou um nome inteiro, com todas as sílabas: ${q.nome}. O vigia contou que é o mesmo desde ${q.ano}. ${q.d}`,
  op: [
    ['Cantar de volta', () => P('Você imitou como pôde. Ela parou. Virou um olho do tamanho de uma bacia, cheio de luz de poste, e respondeu com uma nota só, comprida, que entrou pelo seu peito e arrumou alguma coisa lá dentro.', [
      ['Chamar o bairro', () => F('Foram quatrocentas pessoas de pijama, em silêncio. De madrugada choveu forte, o piscinão encheu até a borda e ela foi embora pela avenida, nadando devagar, parando nos sinais vermelhos.', { karma: 3 })],
      ['Guardar só para vocês', () => F('Você voltou todas as noites durante um mês. Na última choveu forte, e de manhã só havia concreto e uma garça confusa. Os copos do seu armário ainda tremem às duas.')]
    ])],
    ['Ligar para os bombeiros', () => F('“Baleia”, repetiu a atendente. “No piscinão.” Silêncio na linha. “De novo?” Vieram doze bombeiros com baldes de água salgada, e cantaram com ela até a chuva chegar.', { karma: 2 })]
  ],
  d: 'Às duas da manhã os copos tremiam. Havia uma baleia no piscinão, cantando baixo.', obj: ['🐋', 'um copo que treme às duas da manhã'], tit: () => `Amig${o()} da baleia`,
  onde: 'No bairro, às duas da manhã, se os copos tremerem no armário.'
});
L({
  id: 'marte', n: 'Parabéns com atraso', m: 'Fez aniversário fora da Terra', r: 3, sec: 1, min: 18, marte: 1, s: () => (B.away() ? {} : null),
  t: G => `Você fez ${B.anos(G.me.age)} a uns duzentos milhões de quilômetros de casa, e ninguém da tripulação comentou. Aí o rádio chiou: na Terra, juntaram gente para cantar parabéns. Chegou com vinte minutos de atraso e, por causa da distância, meio tom abaixo.`,
  de: (G, c, q) => `Aniversário fora da Terra. No rádio, os parabéns chegaram com vinte minutos de atraso. No painel, embaixo do manual, alguém riscou: “aqui também passou o aniversário de ${q.nome}, ${q.ano}”. ${q.d}`,
  op: [
    ['Soprar a vela', () => P('A bordo não se acende vela. A comandante desenhou uma no seu visor, com caneta, e todo mundo prendeu a respiração.', [
      ['Soprar assim mesmo', () => F('Você soprou, o visor embaçou e a vela desenhada sumiu. Aplauso de luva não faz barulho. Foi a salva de palmas mais bonita que você já viu.')],
      ['Fazer o pedido primeiro', () => F('Você pediu em silêncio e apagou com o dedo. Vinte minutos depois, no rádio, alguém de casa disse “eu também”. Você não tinha contado o pedido.')]
    ])],
    ['Cantar junto, do começo', () => F('Você cantou por cima da gravação, vinte minutos fora do tempo. Na Terra receberam um parabéns atravessando o escuro nos dois sentidos, e ninguém conseguiu desligar.')]
  ],
  d: 'O coro saiu da Terra na hora certa. O último verso chegou vinte minutos depois.', obj: ['🎂', 'um bolo desidratado com uma vela desenhada'], tit: () => 'Aniversariante de Marte',
  enigma: 'O bolo não sobe, a vela não acende, os parabéns chegam atrasados. Onde é a festa?', pista: 'Faça aniversário longe da Terra, numa missão para Marte.'
});
L({
  id: 'jardim', n: 'O conselho da samambaia', m: 'Foi à reunião das plantas', r: 1, sec: 1, min: 14, s: () => (B.skill('jardinagem') >= 85 ? {} : null), prog: () => [Math.min(85, B.skill('jardinagem')), 85],
  t: () => 'Você conversa com as plantas faz anos. Hoje, às seis da manhã, de regador na mão, ouviu a samambaia pigarrear. “A gente fez uma reunião”, disse ela. Atrás, a jiboia, o boldo e um cacto prestavam atenção. “É sobre as suas histórias.”',
  de: (G, c, q) => `A samambaia pigarreou. “Somos mudas de mudas”, explicou. “A minha bisavó era de ${q.nome}. Em ${q.ano} já reclamava do sol da tarde.” ${q.d}`,
  op: [
    ['Perguntar o que têm as histórias', () => P('“São ótimas”, disse a samambaia. “Mas o boldo perdeu a parte do casamento. Estava na outra janela.”', [
      ['Contar tudo de novo', () => F('Você contou tudo do começo, fazendo as vozes. O cacto, de quem ninguém esperava nada, floresceu bem na parte da briga do bolo.')],
      ['Juntar todas no mesmo cômodo', () => F('Você arrastou vaso até meio-dia. Agora a sala parece uma mata com sofá. De noite, quando você se cala, dá para ouvir elas comentando.')]
    ])],
    ['Pedir um conselho', () => F('As folhas se mexeram sem vento por um bom tempo. “Menos água”, disse enfim a samambaia. “Em tudo.” Você ainda está pensando nisso.')]
  ],
  d: 'Anos de conversa com as plantas. Um dia a samambaia pigarreou.', obj: ['🌿', 'um vaso que suspira quando a história é boa'],
  enigma: 'Quem rega todo dia, um dia é chamado para a reunião.', pista: 'Pratique jardinagem até quase o máximo.'
});

// ======================================================================
LN.pagina('Nomes e sobrenomes', 'Cuidado com o que você escreve na certidão.');
// ======================================================================
const NIV = { avo: -2, mae: -1, pai: -1, filho: 1, neto: 2 };
const tresNomes = G => {
  const m = {}, põe = (nome, nv, vivo) => { const k = norm(nome); if (k.length < 2) return; const x = m[k] = m[k] || { n: nome, nv: new Set(), v: 0 }; x.nv.add(nv); if (vivo) x.v++; };
  põe(G.me.first, 0, true);
  for (const p of G.npcs) if (p && NIV[p.rel] != null && p.first) põe(p.first, NIV[p.rel], p.alive);
  const D = (G.dynasty && Array.isArray(G.dynasty.lives) ? G.dynasty.lives : []);
  D.slice().reverse().forEach((l, i) => põe(String(l.name || '').split(' ')[0], -1 - i, false));
  return Object.values(m).sort((a, b) => b.nv.size - a.nv.size)[0];
};
L({
  id: 'tres', n: 'Três com o mesmo nome', m: 'Ouviu a voz do corredor', r: 1, sec: 1, min: 8, s: G => { const x = tresNomes(G); return x && x.nv.size >= 3 && x.v >= 1 ? { n: x.n, v: x.v } : null; },
  prog: G => [tresNomes(G).nv.size, 3],
  t: (G, c) => `Gritaram “${c.n}!” na cozinha e ${c.v >= 3 ? 'três pessoas responderam' : c.v === 2 ? 'duas pessoas responderam' : 'alguém respondeu'} “já vou”, porque nessa família é tudo ${c.n}. Do corredor vazio veio mais uma voz, sem pressa: “calma, gente, estou indo”.`,
  de: (G, c, q) => `Gritaram “${c.n}!” e a casa respondeu em coro. Do corredor vazio, alguém leu em voz alta a chamada de outra família com a mesma mania, a de ${q.nome}, ${q.ano}. ${q.d}`,
  op: [
    ['Pôr mais um prato na mesa', () => F('Ninguém perguntou para quem era o prato a mais. No meio do jantar a cadeira arrastou sozinha uns dois centímetros, com educação. O pudim amanheceu com uma colherada a menos.')],
    [(G, c) => `Perguntar “qual ${c.n}?”`, (G, c) => P('“Quem começou com isso”, respondeu a voz. “E digo mais: nenhum de vocês faz o arroz direito.”', [
      ['Anotar a receita', () => F('O segredo do arroz era um dente de alho a mais e lavar três vezes. Era isso, o tempo todo. A família comeu em silêncio, e repetiu.')],
      ['Combinar apelidos', () => F(`Ficou Grande, Pequen${o()} e Do Corredor. Desde então, quando chamam, só responde quem deve. Do Corredor sempre responde primeiro.`)]
    ])]
  ],
  d: 'Gritaram um nome na cozinha, e três gerações responderam que já iam.', obj: ['📛', 'uma certidão com o mesmo nome escrito três vezes'],
  enigma: 'Um grito na cozinha, três respostas. Quem batizou essa gente?', pista: 'Dê o mesmo nome a três gerações da mesma família.'
});
L({
  id: 'sesamo', n: 'A palavra que abre', m: 'Abriu a rua inteira com um nome', r: 2, sec: 1, min: 6, s: G => { const p = G.npcs.find(x => x && x.alive && ['pet', 'filho', 'neto'].includes(x.rel) && norm(x.first) === 'sesamo' && (x.rel === 'pet' || x.age >= 2)); return p ? { p } : null; },
  t: (G, c) => `Você chamou do portão: “${nm(c.p)}!”. ${gp(c.p, 'Ele', 'Ela')} veio correndo. Atrás de você, a porta de ferro da loja abandonada subiu sozinha. Depois a do cinema, a do banco, a garagem do vizinho. A rua inteira aberta, esperando.`,
  de: (G, c, q) => `Você gritou “${nm(c.p)}!” e a rua inteira abriu. Na porta da loja abandonada havia uma plaquinha: “sob nova direção: ${q.nome}, ${q.ano}”. ${q.d}`,
  op: [
    ['Entrar na loja abandonada', () => P('Lá no fundo, quarenta velhinhos jogavam canastra em volta de um baú. “Fecha a porta, faz favor”, disse um deles. “A gente ainda está se escondendo.”', [
      ['Fechar e não contar a ninguém', () => F('Toda semana aparece uma moeda antiga no seu capacho. Depois da quadragésima começaram a vir com bilhete: “hoje tem canastra”.')],
      ['Sentar para uma partida', () => F(`Os quarenta roubam no jogo, claro. Roubam mal, com carinho, e devolvem no fim. Você saiu com as mesmas moedas e o convite para ser ${g('o quadragésimo primeiro', 'a quadragésima primeira')}.`)]
    ])],
    ['Chamar de novo, baixinho', () => F('Tudo fechou com delicadeza, uma porta por vez, como quem pede desculpa. Só a geladeira do vizinho ficou aberta. Ele culpa a borracha até hoje.')]
  ],
  d: 'Era só para chamar alguém no portão. Abriram todas as portas da rua.', obj: ['🚪', 'uma porta do tamanho de uma mão, que abre se chamar direito'], tit: () => `Chaveir${o()} sem chave`,
  enigma: 'Quarenta homens se esconderam atrás de uma palavra. Dê essa palavra a quem você ama e grite no portão.', pista: 'Batize um filho ou um bicho de Sésamo.'
});
L({
  id: 'espelho', n: 'De trás para frente', m: 'Ouviu o espelho chamar o seu nome', r: 0, sec: 1, min: 7, s: G => { const x = norm(G.me.first); return x.length >= 3 && x === x.split('').reverse().join('') ? {} : null; },
  t: () => `O espelho do banheiro só sabe falar ao contrário, por isso passou a vida em silêncio. Hoje arriscou o seu nome: “${eu()}”. De lá para cá ou de cá para lá, dá no mesmo. O reflexo saiu até a cintura, radiante: “até que enfim alguém que eu consigo chamar!”`,
  de: (G, c, q) => `“${eu()}!”, chamou o espelho, e saiu até a cintura. “Você eu consigo chamar. Igual a ${q.nome.split(' ')[0]}, em ${q.ano}.” ${q.d}`,
  op: [
    ['Trocar de lado por cinco minutos', () => F(`Do outro lado o relógio anda para trás e as pessoas se despedem quando chegam. Você voltou cinco minutos mais nov${o()}, com a risca do cabelo do lado errado. Nunca mais foi para o lugar.`)],
    ['Puxar assunto', () => P('Lá a vida é igual, contou o reflexo, só que todo mundo é canhoto e as brigas começam pela reconciliação.', [
      ['Perguntar se é bom por lá', () => F('“Quando você sorri, eu tenho que sorrir. Nas outras horas é de verdade.” Desde então você sorri um pouco mais cedo de manhã, por educação.')],
      ['Combinar um sinal', () => F('Vocês combinaram um sinal: duas piscadas com o olho direito. De vez em quando, escovando os dentes, você vê o reflexo piscar primeiro.')]
    ])]
  ],
  d: 'O espelho só consegue chamar quem tem nome de ida e volta.', obj: ['🪞', 'um espelho de bolso que responde “amac” quando você diz “cama”'],
  enigma: 'Vou, volto e sou sempre eu. O espelho adoraria me chamar.', pista: 'Tenha um nome que se lê igual de trás para frente.'
});
L({
  id: 'xara', n: 'A lápide ocupada', m: 'Achou o próprio nome numa lápide', r: 1, sec: 1, min: 14, s: G => { const k = norm(B.name(G.me)), l = (B.meta.cemetery || []).find(x => x && norm(x.name) === k); return l ? { b: l.born, m: l.died, a: l.age, k: l.cause || '' } : null; },
  t: (G, c) => `No cemitério, procurando o túmulo de outra pessoa, você achou o seu. ${B.name(G.me)}, ${c.b} a ${c.m}. Seu nome inteiro, letra por letra. De dentro da pedra, uma voz reclamou: “esse aí já está em uso”.`,
  de: (G, c, q) => `Você achou o seu nome inteiro numa lápide: ${B.name(G.me)}, ${c.b} a ${c.m}. Do lado, um carimbo do cartório: “terceira via. a segunda foi de ${q.nome}, ${q.ano}”. ${q.d}`,
  op: [
    ['Pedir desculpa', (G, c) => P(`“Tudo bem”, disse a voz, “mas cuida. Levei ${B.anos(c.a)} juntando esse nome.” Fez uma pausa. “E lê direito o que está escrito aí embaixo, onde diz a causa.”`, [
      ['Prometer caprichar', () => F('“Não precisa caprichar”, disse a voz. “Usa.” No dia seguinte a sua assinatura saiu com uma volta no final que você nunca tinha feito.')],
      ['Perguntar o que faltou fazer', () => F('A resposta demorou tanto que você achou que tinha acabado. “Ter ligado mais.” Você tirou o celular do bolso ali mesmo.')]
    ])],
    ['Deixar flores para você', () => F('Foi estranho escrever o cartão: “de mim, para mim”. Uma semana depois alguém tinha deixado flores também. O cartão era com a sua letra.')]
  ],
  d: 'Achou o próprio nome numa lápide. De dentro avisaram que estava em uso.', obj: ['💐', 'um cartão de flores: “de mim, para mim”'],
  enigma: 'Pegue emprestado um nome que já foi de alguém por aqui. Vão reclamar.', pista: 'Viva com o mesmo nome e sobrenome de alguém do seu cemitério.'
});
L({
  id: 'petgente', n: 'Correspondência para o pet', m: 'Abriu a carta do banco para o bicho', r: 0, sec: 1, min: 14,
  s: G => { const F0 = [G.me].concat(G.npcs.filter(x => x && x.alive && FLOR.concat(['namorado', 'noivo', 'melhoramigo']).includes(x.rel))).map(x => norm(x.first)); const p = pets(G).find(x => norm(x.first).length > 1 && F0.includes(norm(x.first))); return p ? { p, e: norm(p.first) === norm(G.me.first) ? 1 : 0 } : null; },
  t: (G, c) => `Chegou uma carta do banco para ${nm(c.p)}. Cartão dourado, sem anuidade, limite altíssimo. Você abriu achando que era ${c.e ? 'para você' : `para ${nm(c.p)}, da família`}. A foto no cartão era do bicho. “Parabéns pelo seu histórico impecável”, dizia a carta.`,
  de: (G, c, q) => `Carta do banco para ${nm(c.p)}, com foto do bicho no cartão. No rodapé, em letra miúda: “indicação de cliente: o pet de ${q.nome}, ${q.ano}”. ${q.d}`,
  op: [
    [(G, c) => `Levar ${nm(c.p)} para assinar`, (G, c) => F(`A gerente conferiu a foto e estendeu a almofada de carimbo. ${nm(c.p)} saiu de lá com cartão, seguro de vida e uma caneta. O seu pedido segue em análise.`)],
    ['Ligar e explicar', (G, c) => P(`“Entendo”, disse a atendente. “Mas preciso falar com o titular.” Você pôs o telefone no chão. ${nm(c.p)} cheirou e fez um barulho comprido.`, [
      ['Perguntar o que foi dito', () => F('“Os dados foram confirmados”, respondeu a atendente, “e você foi incluíd' + o() + ' como dependente.”')],
      ['Desligar', () => F(`Ligaram de volta no dia seguinte, no sábado e no Natal. Só queriam falar com ${nm(c.p)}. Nunca pediram para falar com você.`)]
    ])]
  ],
  d: 'O banco mandou o cartão para o titular. O titular enterrou no quintal.', obj: ['💳', 'um cartão de crédito com mordida no canto'],
  enigma: 'Dois atendem pelo mesmo nome na sua casa. Um deles tem mais pelo e mais limite.', pista: 'Dê a um bicho o seu nome, ou o de alguém da família.'
});
L({
  id: 'setima', n: 'O retrato da sétima geração', m: 'Conversou com o retrato da família', r: 3, sec: 1, min: 6, s: G => ((G.gen || 1) >= 7 ? { f: (G.dynasty && G.dynasty.founder) || 'quem começou tudo' } : null), prog: G => [Math.min(7, G.gen || 1), 7],
  t: (G, c) => `Sete gerações. Na parede da sala, o retrato de ${c.f}, que começou tudo, sempre olhou para o lado. Hoje de manhã estava olhando para você. “Até que enfim”, disse a moldura. “Eu pedi sete. Achei que iam parar na quarta.”`,
  de: (G, c, q) => `O retrato de ${c.f} olhou para você. “Sete”, contou a moldura. “A família de ${q.nome} também chegou lá, em ${q.ano}.” ${q.d} “A piada deles era melhor.”`,
  op: [
    ['Perguntar para que eram as sete', () => P('“Eu estava no meio de uma piada quando morri. Fui passando: cada geração decorou um pedaço sem saber.”', [
      ['Juntar os pedaços', () => F('Estava tudo ali: no bordão de um, na reza de outra, no nome do primeiro cachorro. Você disse a frase inteira em voz alta, e a família toda, viva e morta, caiu na gargalhada. A piada é ruim. Levou sete gerações.')],
      ['Pedir só o final', () => F('“…e o papagaio era o fiador”, disse o retrato, e gargalhou sozinho. Ninguém nunca vai saber o começo. É a melhor coisa que essa família já herdou.')]
    ])],
    ['Virar o retrato para a janela', () => F('Virado para a janela, o retrato ficou um tempo olhando a rua. “Quanta gente. São todos nossos?” Você disse que alguns. O retrato nunca mais olhou para o lado.')]
  ],
  d: 'Sete gerações para terminar uma piada que começou num jantar.', obj: ['🖼️', 'um retrato que acompanha as pessoas com os olhos, com carinho'], tit: () => 'Sétima geração',
  enigma: 'Um retrato espera que feche a conta dos netos dos netos dos netos.', pista: 'Continue a mesma família até a sétima geração.'
});

// ======================================================================
LN.pagina('Amor, amigos e família', 'Quem ficou, quem voltou e quem mandou mensagem.');
// ======================================================================
L({
  id: 'sims', n: 'Três vezes sim', m: 'Disse sim pela terceira vez à mesma pessoa', r: 2, sec: 1, min: 20, s: G => { const p = B.spouse(); return p && LN.sims(G, p) >= 3 ? { p } : null; },
  prog: G => { const w = (G.ln && G.ln.w) || {}; return [Math.min(3, Math.max(0, ...Object.keys(w).map(k => w[k][0]))), 3]; },
  t: (G, c) => `Terceira vez no mesmo cartório, com a mesma pessoa. O escrivão nem levantou os olhos: “o de sempre?”. ${nm(c.p)} riu primeiro. Na gaveta dele havia uma pasta só de vocês, com um recado colado: “voltam”.`,
  de: (G, c, q) => `“O de sempre?”, disse o escrivão. Na parede do cartório, uma plaquinha: “recordistas da casa: ${q.nome} e companhia, ${q.ano}”. ${q.d} Você e ${nm(c.p)} acabam de empatar.`,
  op: [
    ['Pedir o plano fidelidade', (G, c) => F(`O escrivão carimbou um cartãozinho: três casamentos, o quarto sai de graça. ${nm(c.p)} guardou na carteira. Quando começa uma briga, alguém põe o cartão em cima da mesa, e a briga acaba em risada.`, { p: c.p })],
    ['Renovar os votos, com sinceridade', (G, c) => P(`${nm(c.p)} começou: “prometo continuar mordendo a colher”. Você prometeu continuar reclamando. O escrivão tirou os óculos.`, [
      ['“Até a próxima.”', () => F('O cartório inteiro aplaudiu. Na certidão, no campo das observações, está escrito à mão: “agora vai”.', { p: c.p })],
      ['“Sem mudar nada.”', () => F('“Sem mudar nada” foi o voto mais honesto que já passou por aquele balcão. O escrivão usa a frase até hoje com os casais novos, e alguns desistem na hora.', { p: c.p })]
    ])]
  ],
  d: 'Terceira vez no mesmo cartório, com a mesma pessoa. “O de sempre?”', obj: ['💍', 'uma aliança com três datas gravadas e espaço para mais uma'], tit: () => 'Três vezes sim',
  enigma: 'Errar é humano, insistir é amor. A terceira é no mesmo cartório.', pista: 'Case três vezes com a mesma pessoa.'
});
L({
  id: 'foto', n: 'A foto em que ninguém piscou', m: 'Saiu na foto em que ninguém piscou', r: 1, sec: 1, min: 10, s: G => { const F0 = vivos(G, FLOR).filter(p => !p.away); return F0.length >= 6 && F0.every(p => (p.bond || 0) >= 80) ? { p: F0.sort((a, b) => a.age - b.age)[0], n: F0.length + 1 } : null; },
  prog: G => { const F0 = vivos(G, FLOR).filter(p => !p.away); return [F0.filter(p => (p.bond || 0) >= 80).length, Math.max(6, F0.length)]; },
  t: (G, c) => `${c.n} pessoas da família, um fotógrafo de praça e dez segundos. Desde que inventaram a foto de família, alguém pisca, espirra ou vira. Nesta, ninguém. Todo mundo de olho aberto e sorrindo de verdade, até ${nm(c.p)}. O fotógrafo sentou no chão.`,
  de: (G, c, q) => `${c.n} pessoas na foto e ninguém piscou. O fotógrafo tirou da carteira um recorte: “só aconteceu uma vez, com a família de ${q.nome}, em ${q.ano}”. ${q.d} “Eu achava que era montagem.”`,
  op: [
    ['Ampliar e pôr na sala', () => F('A foto ficou enorme na sala. Nas brigas alguém aponta para a parede, e a discussão perde a força. Uma universidade já pediu a foto emprestada.')],
    ['Tirar outra, por garantia', (G, c) => P(`Na segunda, três piscaram, um tropeçou no tripé e ${nm(c.p)} saiu com cara de peixe.`, [
      ['Guardar as duas', () => F('A perfeita está na moldura. A outra está na geladeira, e é para ela que todo mundo olha.')],
      ['Apagar a segunda', () => F(`Tarde demais. Às seis da manhã ela já estava no grupo da família, com a cara de peixe de ${nm(c.p)} e um “bom dia” em letra cor-de-rosa.`)]
    ])],
    ['Perguntar no que cada um pensava', () => F('Cada um pensou bem e respondeu baixo, meio sem graça. Era a mesma coisa: que bom que eu vim.')]
  ],
  d: 'Uma família inteira, dez segundos de espera e nenhum olho fechado.', obj: ['📸', 'uma foto de família em que ninguém pisca, pode conferir'],
  enigma: 'Todo mundo olhando, ninguém de mal, ninguém de olho fechado. Fotógrafo nenhum acredita.', pista: 'Tenha seis parentes vivos, todos muito de bem com você.'
});
L({
  id: 'quarto', n: 'O quarto de sempre', m: 'Achou uma porta atrás do armário', r: 0, sec: 1, min: 60, s: G => { let w = ''; try { w = B.sys.home.where(G); } catch (e) { } const p = vivos(G, ['mae', 'pai']).find(x => !x.away); return w === 'pais' && p ? { p } : null; },
  prog: G => { let w = ''; try { w = B.sys.home.where(G); } catch (e) { } return w === 'pais' ? [Math.min(60, G.me.age), 60] : null; },
  t: G => `Você tem ${G.me.age} anos e dorme no quarto em que dormia aos oito. Hoje, procurando uma meia, achou atrás do armário uma portinha de meio metro, com o seu nome a lápis de cera. Do outro lado, alguém mexia em bloquinhos de montar.`,
  de: (G, c, q) => `Atrás do armário do seu quarto de sempre havia uma portinha de meio metro. O nome a lápis de cera era outro: ${q.nome}, ${q.ano}. ${q.d} Do lado de lá, alguém mexia em bloquinhos e cantarolava.`,
  op: [
    ['Bater', (G, c) => P('Abriu uma criança de uns oito anos, de pijama, com o seu redemoinho no cabelo. Olhou você de cima a baixo. “Ainda?”', [
      ['“Ainda. É bom aqui.”', () => F(`A criança pensou e fez que sim. “Tem bolo?” Tinha. Vocês comeram no chão, no escuro, sem acordar ${nm(c.p)}. De manhã era só parede, com migalha no rodapé.`)],
      ['“É só até eu me organizar.”', () => F('“Foi o que eu falei para a mãe sobre os bloquinhos”, respondeu a criança. Os bloquinhos ainda estavam no chão. Vocês ficaram olhando para eles, em paz.')]
    ])],
    ['Passar um bilhete por baixo', () => F('Você escreveu: “vai dar certo, mais ou menos”. Voltou outro, em letra de forma: “TÁ. GUARDA MEU TRAVESSEIRO”.')]
  ],
  d: 'Atrás do armário do quarto de infância tinha uma porta. E alguém em casa.', obj: ['🧱', 'um bloquinho de montar que acha o seu pé no escuro'],
  enigma: 'Os pés já passam da cama, e a cama é a mesma.', pista: 'More com os pais até os sessenta anos.'
});
L({
  id: 'onze', n: 'Os onze', m: 'Pôs a família inteira em campo', r: 2, sec: 1, min: 40, s: G => { const K = vivos(G, ['filho', 'neto']); return K.length >= 11 ? { p: K.sort((a, b) => a.age - b.age).find(x => x.age >= 5) || K[0], n: K.length } : null; },
  prog: G => [Math.min(11, vivos(G, ['filho', 'neto']).length), 11],
  t: (G, c) => `Você contou na mesa do almoço: ${c.n === 11 ? 'onze' : `onze e mais ${c.n - 11} no banco`}. Filhos e netos. Alguém falou “dá um time”, e fez-se o silêncio de quem teve a mesma ideia. No domingo seguinte vocês entraram em campo contra a rua de baixo, que nunca perdeu.`,
  de: (G, c, q) => `Onze na mesa, onze em campo. A rua de baixo guarda no armário a taça da última família que jogou completa, a de ${q.nome}, ${q.ano}. ${q.d} “Vieram buscar?”`,
  op: [
    [(G, c) => `Pôr ${nm(c.p)} no gol`, (G, c) => F(`${nm(c.p)} passou o jogo de costas, olhando uma borboleta. A bola bateu lá duas vezes e não entrou. Zero a zero. O time agora se chama Borboleta Futebol Clube.`, { p: c.p })],
    [() => `Ficar de técnic${o()} na beira do campo`, () => P('Quarenta e quatro do segundo tempo, um a um, pênalti para vocês. Os onze olharam para você.', [
      ['Mandar bater quem nunca pede', () => F('Bateu o pênalti quem nunca pede, de olhos fechados. A bola pegou na trave, nas costas do goleiro e entrou pedindo licença. Carregaram nos ombros quem bateu, e depois carregaram você.')],
      ['Entrar e bater', () => F('Você entrou de chinelo. Acertou o chão primeiro e a bola depois, e ela foi rolando, rolando. O goleiro ainda está rindo. Entrou.')]
    ])]
  ],
  d: 'Eram onze na mesa do almoço. No domingo seguinte, onze em campo.', obj: ['🏆', 'uma taça de plástico com onze impressões digitais de molho'], tit: () => `Técnic${o()} dos onze`,
  enigma: 'Quantos pratos na mesa para a família poder entrar em campo?', pista: 'Junte onze filhos e netos vivos.'
});
L({
  id: 'mesa1', n: 'Mesa para um', m: 'Ganhou companhia na mesa de um', r: 0, sec: 1, min: 60, s: G => (vivos(G, ['amigo', 'melhoramigo', 'filho', 'neto', 'conjuge', 'noivo', 'namorado']).length ? null : {}),
  t: () => 'Você almoça no mesmo restaurante há anos, sempre na mesa de um. Hoje o garçom puxou a cadeira da frente, pôs um segundo prato e não explicou. Do outro lado do salão, uma pessoa sozinha levantou o copo na sua direção. Depois outra. Eram sete mesas de um.',
  de: (G, c, q) => `O garçom pôs um segundo prato na sua mesa de um. “A última vez que eu fiz isso foi para ${q.nome}, em ${q.ano}”, contou. ${q.d} “Virou mesa de doze.”`,
  op: [
    ['Juntar as mesas', () => F('Arrastar mesa faz um barulho horrível, e foi lindo. Agora toda quinta são oito lugares. Ninguém conta a vida inteira, mas todo mundo já sabe quem não gosta de coentro.', { hap: 12, fn: G => { const p = B.newNpc({ rel: 'amigo', age: B.clamp(G.me.age + B.rand(-8, 6), 55, 90), bond: 62 }); p.city = G.city; } })],
    ['Perguntar ao garçom', () => P('“O segundo prato é meu”, disse ele, sem graça. “Meu intervalo é agora. Faz onze anos que eu espero um convite.”', [
      ['“Senta.”', () => F('Vocês descobriram que detestam a mesma sobremesa. O garçom ainda traz a conta, só que agora senta, mas erra a seu favor.', { fn: G => { const p = B.newNpc({ rel: 'amigo', g: 'm', age: B.clamp(G.me.age - B.rand(2, 12), 45, 80), bond: 60 }); p.city = G.city; } })],
      ['“Senta, e escolhe a bebida.”', () => F('O garçom escolheu a pior bebida da casa, porque sempre teve vontade de ver alguém beber aquilo. Vocês beberam até o fim, rindo. O almoço durou quatro horas.', { fn: G => { const p = B.newNpc({ rel: 'amigo', g: 'm', age: B.clamp(G.me.age - B.rand(2, 12), 45, 80), bond: 68 }); p.city = G.city; } })]
    ])]
  ],
  d: 'Sete mesas de um no mesmo salão. Alguém arrastou a primeira.', obj: ['🍽️', 'um segundo garfo, sempre limpo'],
  enigma: 'Uma cadeira, um copo, um garfo, muitos anos. Alguém está reparando.', pista: 'Passe dos sessenta sem amigos, sem par e sem filhos.'
});
L({
  id: 'mensagem', n: 'A mensagem atrasada', m: 'Recebeu uma mensagem com anos de atraso', r: 2, min: 30, rei: 1, w: 2,
  s: G => { const p = G.npcs.find(x => x && !x.alive && ['mae', 'pai', 'avo'].includes(x.rel) && x.deathYear != null && G.year - x.deathYear >= 4 && (x.bond || 0) >= 45); return p ? { p, n: G.year - p.deathYear } : null; },
  t: (G, c) => `O celular apitou: “1 mensagem de voz, recebida com atraso”. Era de ${nm(c.p)}, ${B.relName(c.p).toLowerCase()} que você perdeu faz ${B.anos(c.n)}. Quatorze segundos. Você ficou com o dedo em cima do botão até a tela apagar.`,
  de: (G, c, q) => `“1 mensagem de voz, recebida com atraso.” A operadora pediu desculpas: não acontecia desde a de ${q.nome}, ${q.ano}. ${q.d} Esta é de ${nm(c.p)}, que você perdeu faz ${B.anos(c.n)}. Quatorze segundos.`,
  op: [
    ['Ouvir', () => P('“Oi, sou eu. Não é nada, não. Vi um passarinho na varanda e lembrei de você. Depois me liga. Ou não precisa, está tudo bem. Beijo.”', [
      ['Ligar de volta', () => F('Chamou quatro vezes. Atendeu uma menina, neta de outra pessoa, e você acabou contando do passarinho. “Tem um aqui agora”, ela disse.')],
      ['Ir até a varanda', () => F('Você ficou ali em pé, de café na mão. Não apareceu passarinho nenhum. Quando virou para entrar, ouviu um.')]
    ])],
    ['Guardar para um dia difícil', () => F('O dia difícil veio, e depois outro. Você passou pelos dois sabendo que tinha aquilo no bolso, e até hoje não precisou abrir.')]
  ],
  d: 'Quatorze segundos de voz que levaram anos para chegar.', obj: ['📱', 'uma gravação de quatorze segundos, bem guardada'],
  onde: 'No celular de quem sente falta de alguém. Vem quando vem.'
});

// ======================================================================
LN.pagina('Teimosia', 'Fazer uma coisa só, por muito tempo, chama a atenção.');
// ======================================================================
const viveuDisso = G => { const c = G.career || {}; return !!((c.fb && /^(pro|aposentado)$/.test(c.fb.stage || '')) || (c.act && c.act.lvl >= 1) || (c.music && (c.music.fans || 0) >= 1000) || (c.pol && c.pol.office) || (G.pl && Array.isArray(G.pl.h) && G.pl.h.length) || (G.ob && Array.isArray(G.ob.jg) && G.ob.jg.length) || (G.tube && (G.tube.subs || 0) >= 1000) || (G.biz && G.biz.length)); }; // jogador, artista, político, atleta, canal e dono de negócio não têm crachá, mas trabalharam
const semEmprego = G => !(G.jobsHad || []).length && !G.job && !(G.career && G.career.special) && !(G.flags.retired && !G.flags.bpc) && !(G.royal && G.royal.st) && !viveuDisso(G);
L({
  id: 'cracha', n: 'Noventa anos sem crachá', m: 'Fez noventa anos sem usar crachá', r: 3, sec: 1, min: 90, s: G => (semEmprego(G) ? {} : null), prog: G => (semEmprego(G) ? [Math.min(90, G.me.age), 90] : null),
  t: G => (G.me.age === 90 ? 'Noventa anos.' : B.anos(G.me.age).replace(/^./, x => x.toUpperCase()) + '.') + ' A prefeitura mandou uma comissão descobrir o segredo. Você nunca bateu ponto, nunca teve chefe, nunca disse “vamos marcar uma reunião”. A moça anotava com a mão tremendo. “E nas segundas-feiras… o que acontecia?”',
  de: (G, c, q) => `Nenhum crachá até hoje, e a comissão da prefeitura veio com uma foto antiga: ${q.nome}, ${q.ano}, o único outro caso. ${q.d} “Vocês são de algum sindicato?”`,
  op: [
    ['“Eu dormia.”', () => F('A moça da prancheta parou de escrever. Um dos homens da comissão afrouxou a gravata e foi embora andando, sem a pasta. A pasta está no museu da cidade, com o título “A Dúvida”.')],
    ['Pedir um crachá, só para ver como é', () => P('Trouxeram um, com a sua foto. Você pendurou no pescoço. Em três minutos chegaram dois e-mails e uma dor nas costas.', [
      ['Devolver', () => F('Você tirou com dois dedos, como quem tira um bicho da roupa. A dor passou na hora. No relatório ficou uma linha só: “tem razão”.', { hea: 5 })],
      ['Pedir demissão', () => F('Quatro minutos de carreira. Fizeram bolo de despedida. Você discursou que ia sentir falta de todo mundo, para gente que tinha conhecido às dez e quinze.')]
    ])]
  ],
  d: 'Nunca bateu ponto na vida. A prefeitura mandou uma comissão investigar.', obj: ['🏷️', 'um crachá usado por quatro minutos'], tit: () => 'Noventa anos sem crachá',
  enigma: 'Quatro mil seiscentas e oitenta segundas-feiras, e nenhuma doeu.', pista: 'Chegue aos noventa anos sem nunca ter tido emprego.'
});
L({
  id: 'crachas', n: 'Trabalhamos juntos', m: 'Reencontrou oito colegas de uma vez', r: 1, sec: 1, min: 20, s: G => { const n = new Set(G.jobsHad || []).size; return n >= 8 ? { n } : null; }, prog: G => [Math.min(8, new Set(G.jobsHad || []).size), 8],
  t: () => `No ponto de ônibus, oito pessoas que não se conheciam disseram ao mesmo tempo: “eu trabalhei com você!”. Cada uma jurava ter conhecido alguém diferente: ${g('um quieto, um que cantava, um que chorava no banheiro, um', 'uma quieta, uma que cantava, uma que chorava no banheiro, uma')} que saiu no segundo dia para comprar pão.`,
  de: (G, c, q) => `Oito pessoas no ponto de ônibus discutiam de quem era o antigo colega delas. Metade falava de você. Metade, de ${q.nome}, ${q.ano}. ${q.d} Pela descrição, era a mesma pessoa.`,
  op: [
    ['Confirmar todas as versões', () => F('Era tudo verdade. Elas foram conversando e montando você, feito quebra-cabeça. No fim faltava uma peça, e as oito olharam: “e em casa, como você é?”.')],
    ['Dizer que é engano', () => P('“É você, sim”, insistiu a da ponta. “Você me ensinou a mexer na impressora.” As outras sete ficaram em silêncio, com respeito.', [
      ['“Está bem, fui eu.”', () => F('Aí descobriram que a impressora era a mesma. Foi sendo vendida de firma em firma, atrás de você, a carreira inteira. Ainda trava na bandeja dois.')],
      ['Perguntar da impressora', () => F(`“A impressora parou no dia em que você saiu”, disseram, uma depois da outra. Nas oito firmas. Ninguém nunca contou para você não se sentir culpad${o()}.`)]
    ])]
  ],
  d: 'Oito desconhecidos no ponto de ônibus, e todos tinham o mesmo ex-colega.', obj: ['🖨️', 'o botão “cancelar” de uma impressora que nunca cancelou'],
  enigma: 'Oito estranhos no mesmo ponto, cada um com uma lembrança diferente. Todas são você.', pista: 'Trabalhe em oito profissões diferentes na mesma vida.'
});
L({
  id: 'mundo', n: 'O carimbo que faltava', m: 'Ganhou o carimbo que faltava', r: 2, sec: 1, min: 18, s: G => (LN.carimbos(G) >= LN.DESTINOS.length ? {} : null), prog: G => [LN.carimbos(G), LN.DESTINOS.length],
  t: () => 'O agente da fronteira folheou o seu passaporte e parou. Todos os carimbos. Chamou a supervisora, que chamou o pai dela, aposentado. “Falta um”, disse o velho, e tirou do bolso um carimbo sem nome de país. “Este é de quem já foi a todos.”',
  de: (G, c, q) => `O velho da fronteira abriu a gaveta e pegou o carimbo sem país. “Usei uma vez. ${q.nome}, ${q.ano}. Chorou na esteira de bagagem.” ${q.d}`,
  op: [
    ['Perguntar de onde é', () => P('“Dali”, ele apontou. Uma porta de vidro, entre o banheiro e o portão 9, que você jura que era parede.', [
      ['Atravessar', () => F('Atrás da porta era a sua rua, às seis da tarde, com cheiro de janta. Só que você estava vendo pela primeira vez. Reparou numa árvore que sempre esteve ali. O velho carimbou.')],
      ['Deixar para a próxima', () => F('O velho carimbou assim mesmo, numa folha em branco. De vez em quando você abre o passaporte e o carimbo mudou de página, cada vez mais perto da última.')]
    ])],
    ['Pedir para carimbar na testa', () => F('“Finalmente”, disse o velho, e caprichou. Levou nove dias para sair. Nesses nove dias, todo estrangeiro te perguntou o caminho, e você sabia.')]
  ],
  d: 'Todos os carimbos do mundo. Faltava o da própria rua.', obj: ['🛂', 'um carimbo sem país, com tinta da sua rua'], tit: () => 'Passaporte cheio',
  enigma: 'No passaporte cheio cabe mais um carimbo, o de um lugar que você atravessa todo dia.', pista: 'Visite numa vida só todos os destinos da lista de viagens da Terra.'
});
const nuncaSaiu = G => !(G.flags.trips || G.flags.tr_mochila || G.flags.tr_fora || G.flags.countries) && (!G.ln || !G.ln.c0 || G.ln.c0 === G.city);
L({
  id: 'raiz', n: 'O pé na esquina', m: 'Criou raiz na esquina', r: 1, sec: 1, min: 80, s: G => (nuncaSaiu(G) ? {} : null), prog: G => (nuncaSaiu(G) ? [Math.min(80, G.me.age), 80] : null),
  t: G => `Você tem ${G.me.age} anos e nunca se mudou ${B.deCid(G.city)}. Hoje o asfalto cedeu um pouquinho na esquina e apareceu uma raiz. Saía do seu sapato. Passava pela padaria, pela escola, dava a volta no quarteirão. O poste te cumprimentou, de colega para colega.`,
  de: (G, c, q) => `Hoje apareceu uma raiz saindo do seu sapato. Na altura da padaria ela se enroscava em outra, mais antiga, com uma plaquinha: ${q.nome}, ${q.ano}. ${q.d}`,
  op: [
    ['Puxar o pé com cuidado', () => F('Você puxou o pé. A raiz veio um pouco, e com ela veio o toldo da padaria, duas janelas e um pedaço da missa das sete. Você devolveu. A esquina suspirou, e cada coisa foi para o lugar.')],
    ['Ficar ali até a hora do almoço', () => P('Um passarinho pousou no seu ombro, desconfiado. Uma menina amarrou a bicicleta em você, por hábito, e entrou na escola.', [
      ['Tomar conta da bicicleta', () => F('A menina voltou às cinco, soltou a bicicleta e disse “valeu”. Foi o cumprimento mais bonito da semana, e olha que o poste também tinha caprichado.')],
      ['Fazer sombra', () => F('Você abriu um pouco os braços. Uma senhora parou embaixo, respirou fundo e foi embora melhor. Na primavera nasceu uma flor no seu bolso.', { karma: 2 })]
    ])]
  ],
  d: 'Nunca saiu da cidade. Numa manhã, a raiz apareceu no sapato.', obj: ['🌱', 'um sapato com raiz; regar às quartas'],
  enigma: 'A mala ficou em cima do armário a vida toda. O chão percebeu.', pista: 'Chegue aos oitenta sem nunca viajar nem mudar de cidade.'
});
L({
  id: 'tattoo', n: 'O mapa na pele', m: 'Descobriu um mapa nas próprias costas', r: 1, sec: 1, min: 18, s: G => ((G.flags.tattoos || 0) >= 7 ? {} : null), prog: G => [Math.min(7, G.flags.tattoos || 0), 7],
  t: () => 'Quem fez a sua sétima tatuagem parou a agulha e ficou olhando. Tirou uma foto das suas costas, virou de lado e pôs em cima de um mapa antigo. Encaixava. Os desenhos eram um rio, uma serra, uma vila e um xis.',
  de: (G, c, q) => `Na sétima tatuagem, o estúdio inteiro veio olhar as suas costas. Abriram uma gaveta e tiraram outro mapa, copiado da pele de ${q.nome}, ${q.ano}. ${q.d} Os dois emendavam.`,
  op: [
    ['Ir até o xis', () => P('Caía num quintal abandonado. A um palmo de fundura havia uma caixa e, dentro dela, uma agulha antiga, um vidro de tinta e um desenho: você, de costas, com oito tatuagens.', [
      ['Fazer a oitava', () => F('A oitava foi uma setinha com três palavras: “você está aqui”. Doeu menos que as outras. Nunca mais você se perdeu, nem em estacionamento de shopping.')],
      ['Enterrar a caixa de novo', () => F('Antes de fechar você pôs um desenho seu lá dentro: alguém que ainda nem nasceu, de costas, com sete tatuagens. Um dia essa pessoa vai achar muito estranho.')]
    ])],
    ['Dizer que é coincidência', () => F('“Claro”, responderam, e venderam a foto para um homem de tapa-olho que esperava na recepção. Desde então, toda vez que você vai à praia, tem alguém de binóculo suspirando.')]
  ],
  d: 'Sete tatuagens escolhidas ao acaso. De longe, eram um mapa com um xis.', obj: ['🗺️', 'um mapa que só fecha com você de costas'],
  enigma: 'Sete desenhos espalhados. De costas, eles formam um caminho.', pista: 'Faça sete tatuagens na mesma vida.'
});
const automatico = G => (G.ln && G.ln.a != null ? G.year - G.ln.a : 0);
L({
  id: 'piloto', n: 'Piloto automático', m: 'Achou o botão de +1 ano', r: 0, sec: 1, min: 50, s: G => (automatico(G) >= 50 ? { n: automatico(G) } : null), prog: G => [Math.min(50, automatico(G)), 50],
  t: (G, c) => `Você acordou com a sensação de que alguém aperta um botão e o ano passa. Faz ${c.n} anos que você só vai. Hoje achou o botão. Fica atrás do espelho do banheiro, gasto no meio, com uma etiqueta de fita crepe: “+1”.`,
  de: (G, c, q) => `O botão atrás do espelho está mais gasto. Em volta dele há uma fileira de nomes a caneta, e o último é ${q.nome}, ${q.ano}. ${q.d} Tem espaço para mais um.`,
  op: [
    ['Apertar', () => P('Passou um ano. Ou pareceu. O café estava frio, o calendário estava confuso, e alguém, muito longe, disse “opa”.', [
      ['Apertar de novo', () => F('“Calma”, disse a voz. “Eu também estou gostando.” Vocês ficaram um tempo assim, um de cada lado do botão, sem apertar nada.')],
      ['Passar uma fita por cima', () => F('Naquele ano o tempo teve de pedir licença. Passou do mesmo jeito, mas limpou os pés.')]
    ])],
    ['Escrever um recado na etiqueta', () => F('Você pôs embaixo do +1: “pode ir, estou de carona”. No dia seguinte havia uma resposta, com letra de quem escreve com o dedo: “segura firme”.')]
  ],
  d: 'Décadas no automático. Atrás do espelho havia um botão gasto no meio.', obj: ['🔘', 'um botão escrito “+1”, gasto no meio'],
  enigma: 'A estrada passa sozinha pela janela. Quem está dirigindo?', pista: 'Passe cinquenta anos seguidos só apertando +1 ano.'
});

// ======================================================================
LN.pagina('Do outro lado', 'Onde guardam o que quase foi e o que ainda vem.');
// ======================================================================
L({
  id: 'museu', n: 'O Museu do Quase', m: 'Visitou o Museu do Quase', r: 3, min: 38, s: comQuem, rei: 1,
  t: G => `Numa rua por onde você já passou mil vezes tem um prédio estreito: Museu do Quase. Na bilheteria disseram que você não paga. Lá dentro, vitrines com plaquinhas: “o curso que quase fez”, “a cidade para onde quase foi”, “a pessoa do ônibus, ${G.year - 14}”. Era tudo seu.`,
  de: (G, c, q) => `Museu do Quase. Na entrada, uma exposição temporária: “${q.nome}, ${q.ano}: tudo o que quase foi”. ${q.d} É enorme. No fim do corredor, uma porta dá para a sua.`,
  op: [
    ['Ver a última sala', (G, c) => P('A última vitrine estava acesa e vazia. Na plaquinha, a data de hoje e um horário: 16h40. O relógio da parede marcava 16h30.', [
      [`Sair correndo e ligar para ${nm(c.p)}`, () => F(`Você correu, ligou e nem lembra direito o que disse. ${nm(c.p)} lembra. Quando você olhou para trás, a luz daquela vitrine tinha apagado, e na bilheteria alguém sorria.`, { p: c.p, b: 15 })],
      ['Esperar para ver', () => F('Às 16h40 apareceu dentro do vidro uma cadeira, com você nela, esperando. A plaquinha mudou sozinha: “quase saiu”.')]
    ])],
    ['Levar uma peça embora', () => F('Você pôs no bolso a passagem de um trem que quase pegou. Os alarmes tocaram baixinho, com gosto. Na porta só pediram uma assinatura: “retirado do acervo. motivo: vou”.')]
  ],
  d: 'Ali estava tudo o que por pouco não aconteceu. A última vitrine ainda estava vazia.', obj: ['🚂', 'a passagem de um trem que você quase pegou'], tit: () => `Curador${g('', 'a')} do Quase`,
  onde: 'Numa rua conhecida, num prédio que você jura que nunca esteve ali.'
});
L({
  id: 'aureola', n: 'A auréola', m: 'Ganhou uma auréola', r: 1, sec: 1, min: 40, s: G => ((G.ln && G.ln.ka) >= 40 ? {} : null), prog: G => [Math.min(40, (G.ln && G.ln.ka) || 0), 40],
  t: () => 'Começou como um reflexo no espelho. Depois vieram as mariposas. Você está com uma auréola de uns vinte centímetros, que não apaga nem para dormir. No cinema já pediram duas vezes para você abaixar a luz.',
  de: (G, c, q) => `Apareceu uma auréola em cima da sua cabeça, e veio usada. Do lado de dentro tem um nome gravado: ${q.nome}, ${q.ano}. ${q.d} Embaixo, um aviso: “não lavar”.`,
  op: [
    ['Usar um chapéu', () => F('Você tentou chapéu. Ela queimou três. O quarto, de palha, virou uma luminária linda. Puseram em você o apelido de Abajur, e você, que é boa pessoa, achou graça de verdade.')],
    ['Procurar a assistência técnica', () => P('Um senhor de macacão branco desceu pela escada do prédio, e olha que não tem andar de cima. “Ela tem dois modos”, disse. “Ninguém lê o manual.”', [
      ['Deixar no modo discreto', () => F('Agora ela só acende quando alguém perto de você está com medo do escuro. No ônibus, de noite, quase sempre.')],
      ['Deixar no modo festa', () => F('Pisca em seis cores toda vez que você empresta dinheiro. Nos aniversários, te chamam antes do bolo.')]
    ])]
  ],
  d: 'Vinte centímetros de luz, sem botão de desligar. Atrapalhava no cinema.', obj: ['😇', 'uma auréola de reserva, sem pilha'],
  enigma: 'Quem é bom demais não consegue dormir no escuro.', pista: 'Passe quarenta anos seguidos com o karma lá no alto.'
});
L({
  id: 'estagio', n: 'O estagiário do andar de baixo', m: 'Recebeu um estagiário do andar de baixo', r: 1, sec: 1, min: 18, s: G => ((G.ln && G.ln.kb) >= 5 ? {} : null), prog: G => [Math.min(5, (G.ln && G.ln.kb) || 0), 5],
  t: () => 'Um rapaz de chifrinho e crachá bateu na sua porta, suando. “Boa tarde, é da empresa de baixo. Eu preciso acompanhar alguém experiente por uma semana, para o relatório, e falaram tanto de você…” Trouxe caderno, lanche e um bilhete da mãe.',
  de: (G, c, q) => `O rapaz de chifrinho, agora supervisor, trouxe um novato. “Eu comecei com ${q.nome}, em ${q.ano}”, contou a ele. ${q.d} “Escola antiga. Presta atenção.”`,
  op: [
    ['Deixar ele acompanhar', () => P('Na quarta-feira ele já tinha fechado o caderno. “Mas você fez isso com gente da SUA família?”, perguntou, com a voz embargada. Na quinta pediu para sair mais cedo.', [
      ['Contar a parte de que se arrepende', () => F('Ele ouviu tudo sem anotar. “Isso aqui não entra no relatório”, disse. Você reparou que nunca tinha contado aquilo a ninguém.', { karma: 8 })],
      ['Dar nota máxima a ele', () => F('Foi efetivado. Manda cartão todo ano, num envelope morno: “estamos guardando o seu lugar, com vista para o lago”.')]
    ])],
    ['Fechar a porta', () => F('Ele passou o formulário por baixo. “Como você avalia a experiência?” Só havia uma opção: “quente”. No rodapé, obrigado por escolher a gente.')]
  ],
  d: 'Veio aprender com quem sabia. Na quinta pediu para sair mais cedo.', obj: ['🔱', 'um relatório de estágio com cheiro de fósforo'],
  enigma: 'Lá embaixo também tem estágio. Eles só visitam quem é referência na área.', pista: 'Passe cinco anos seguidos com o karma no chão.'
});
L({
  id: 'perfeito', n: 'O dia perfeito', m: 'Viveu um dia perfeito', r: 2, sec: 1, min: 35, s: G => (Math.min(G.me.hap, G.me.hea, G.me.int, G.me.look) >= 95 ? {} : null), prog: G => [[G.me.hap, G.me.hea, G.me.int, G.me.look].filter(x => x >= 95).length, 4],
  t: () => 'Terça-feira comum. O café veio no ponto, o sinal abriu em todas as esquinas, o pão saiu do forno quando você entrou. Às onze da manhã você percebeu e parou na calçada, com medo de respirar: até ali, nada tinha dado errado.',
  de: (G, c, q) => `Às onze da manhã de um dia impecável, um senhor de prancheta te parou na rua. “É só para constar. O último foi o de ${q.nome}, em ${q.ano}.” ${q.d} Desejou sorte e saiu na ponta dos pés.`,
  op: [
    ['Continuar, com cuidado', () => P('Oito da noite, e o dia segue perfeito. A rua já sabe. Tem gente na janela, torcendo. Falta uma coisa só: achar a tampa certa do pote de plástico. De primeira.', [
      ['Escolher sem olhar', () => F('A tampa do pote, de primeira: clac. Serviu. Ouviu-se um grito de gol na rua toda. Você foi dormir às nove e dez, segurando a tampa.')],
      ['Deixar o pote aberto', () => F('“Dia perfeito não precisa de tampa”, você disse, e a rua aplaudiu de pé. O feijão azedou, claro, mas aí já era quarta.')]
    ])],
    ['Derrubar um copo de propósito', () => F('Você não aguentou a pressão. O copo caiu, quicou duas vezes, ficou em pé e tocou um sininho. Não teve jeito, foi perfeito até o fim.')]
  ],
  d: 'Uma terça em que tudo deu certo. Só faltava achar a tampa do pote.', obj: ['🫙', 'um pote de plástico com a tampa certa'], tit: () => 'Um dia perfeito',
  enigma: 'Um dia em que tudo está cheio até a borda e nada derrama.', pista: 'Depois dos trinta e cinco, deixe as quatro barras quase cheias.'
});
L({
  id: 'volto', n: 'A data da volta', m: 'Combinou a data da volta', r: 1, sec: 1, min: 60, s: G => (typeof G.epitaph === 'string' && /\bvolt(o|a|ei|amos|arei|aremos|ando|ar)\b/i.test(G.epitaph) ? { e: G.epitaph.replace(/[“”"]/g, '').slice(0, 60) } : null),
  t: (G, c) => `O marmorista apareceu na sua porta, de boné na mão. Já gravou a sua frase na pedra, “${c.e}”, e ficou com uma dúvida profissional. “É que o pessoal do cemitério quer saber a data. Da volta.”`,
  de: (G, c, q) => `O marmorista leu a sua frase e franziu a testa. “Essa eu já gravei. Para ${q.nome}, em ${q.ano}.” ${q.d} “Voltou, inclusive.”`,
  op: [
    ['Dizer que numa quinta-feira', () => P('Ele anotou. “Quinta é bom, não tem enterro.” Na porta, virou: “De manhã ou de tarde? É por causa da chave.”', [
      ['“De manhã, com café.”', () => F('O coveiro pôs na agenda, entre a poda e a dedetização. Se atrasar, é só avisar.')],
      ['“Deixa aberto.”', () => F('O marmorista gostou. Na pedra, embaixo da frase, tem agora um gancho, uma chave e um tapetinho de boas-vindas.')]
    ])],
    ['Perguntar se alguém já voltou', () => F(`“Voltar, voltam”, disse ele, ajeitando o boné. “O difícil é reconhecer. Vêm com outro nome, outra cara.” Olhou bem para você. “${g('O senhor', 'A senhora')}, por exemplo, me lembra alguém.”`)]
  ],
  d: 'O epitáfio prometia voltar. O marmorista veio perguntar a data.', obj: ['🗝️', 'a chave reserva de um túmulo, com chaveirinho'],
  enigma: 'A pedra aceita qualquer frase. Promessa, ela cobra.', pista: 'Escolha um epitáfio que diga que você volta.'
});
L({
  id: 'morte', n: 'A visita atrasada', m: 'Recebeu a Morte com atraso', r: 3, sec: 1, min: 100, s: () => ({}), prog: G => [Math.min(100, G.me.age), 100],
  t: G => `Uma mulher de preto tocou a campainha, sem fôlego, com uma lista enorme na mão. “Mil perdões. A sua ficha caiu atrás do armário.” Você tem ${G.me.age} anos. “Era para eu ter vindo há uns vinte. Posso usar o banheiro?”`,
  de: (G, c, q) => `A mulher de preto chegou atrasada, com a sua ficha empoeirada. “Dois casos na carreira inteira”, suspirou. “${q.nome}, em ${q.ano}, e agora você. É esse armário.” ${q.d}`,
  op: [
    ['Oferecer um café', () => P('Ela tirou os sapatos. Contou que ninguém oferece nada, todo mundo só pergunta se dói. Olhou a sala, as fotos, a manta no sofá. “Você usou bem o tempo que eu perdi.”', [
      ['Pedir mais uns anos', () => F('Ela consultou a lista, olhou para os lados e escorregou a sua ficha para trás do armário outra vez. “Caiu”, disse. “Acontece.”', { hea: 25 })],
      ['Perguntar como é depois', () => F('“Ah”, ela disse, calçando os sapatos. “Igual a aqui, só que você já conhece todo mundo.” Deixou a xícara lavada na pia e prometeu ligar antes.')]
    ])],
    ['Dizer que você acabou de sair', () => F('“Saiu agora, virou a esquina.” Ela agradeceu e foi correndo. Da janela dava para ver que ela sabia. Na esquina, acenou.', { hea: 20 })]
  ],
  d: 'Ela veio buscar com vinte anos de atraso. A ficha tinha caído atrás do armário.', obj: ['⏳', 'uma ficha amarelada, encontrada atrás do armário'], tit: () => `Esquecid${o()} pela Morte`,
  enigma: 'Ela nunca falta a um compromisso. Mas todo escritório tem um armário, e todo armário tem um atrás.', pista: 'Complete cem anos de vida.'
});

// ======================================================================
// A ÚLTIMA PORTA (nº 00): só para quem já juntou uma dúzia; amarra as outras
// ======================================================================
const quemViveu = () => {
  const m = B.meta.ln || {}, eu0 = B.G ? norm(B.name(B.G.me)) : '', v = [], nomes = new Set();
  for (const k of Object.keys(m)) { const r = m[k]; if (k[0] !== '_' || !Array.isArray(r) || k === '_zero') continue; const id = k.slice(1); for (const n of [r[1], r[5]]) if (n && norm(n) !== eu0 && !nomes.has(n)) { nomes.add(n); v.push([n, id]); } }
  return v;
};
const CADEIRA = { fila: 'segurava a senha 213', orelhao: 'atendia o telefone para a Sônia', onibus: 'trouxe um pote', torneira: 'servia o café', formigas: 'negociava o açúcar', andar: 'só cabia sentando no chão', gatos: 'pedia ordem na mesa', saci: 'usava um pé de meia', hora25: 'chegou uma hora antes', terca: 'já sabia o que iam dizer', bola: 'olhava para cima', estrela: 'piscava uma lanterna', baleia: 'batia os copos de propósito', capivara: 'conferia os documentos', lua: 'tinha duas sombras', morte: 'explicava o armário', piloto: 'brincava com um botão', cracha: 'nunca tinha usado crachá', pedido: 'esperava a batata', papagaio: 'discutia um jogo de 1987', meias: 'separava meias', onca: 'usava cinto', museu: 'guardava uma passagem' };
const CADEIRA0 = ['contava a sua história pela décima vez', 'procurava os óculos, que estavam na testa', 'ria antes do fim da própria piada', 'escondia o último pastel', 'perguntava quem tinha feito o arroz'];
L({
  id: 'zero', zero: 1, n: 'A mesa comprida', m: 'Achou a mesa comprida', r: 3, min: 12, rei: 1, s: () => { if (LN.total() < LN.FALTAM) return null; const v = quemViveu(); if (!v.length) return { a: '', b: '', c: '' }; const bons = v.filter(x => CADEIRA[x[1]]), z = B.shuffle(CADEIRA0.slice()), ja = new Set(), L0 = B.shuffle(bons.slice()).concat(B.shuffle(v.filter(x => !CADEIRA[x[1]]))).filter(x => { const a = x[0].split(' ')[0], b = x[1]; if (ja.has(a) || ja.has(b)) return false; ja.add(a).add(b); return true; }).slice(0, 3).map((x, i) => x[0].split(' ')[0] + ' ' + (CADEIRA[x[1]] || z[i])); return { a: L0[0] || '', b: L0[1] || '', c: L0[2] || '', q: v[0][0].split(' ')[0] }; },
  t: (G, c) => `Tinha uma porta a mais na sua casa. Dentro, uma mesa comprida e barulho de almoço. ${[c.a, c.b, c.c].filter(Boolean).join('. ')}. O General coçava o braço. Uma onça, de cinto, guardava um lugar. Era a cadeira da ponta, com o seu nome e, embaixo, a lápis, o nome de todos os outros.`,
  op: [
    ['Sentar', (G, c) => P(`“Demorou”, disse ${c.q || 'alguém'}, passando o arroz. Todo mundo naquela mesa tinha sido você, em outra vida, com outra cara. Ninguém achou estranho. A cadeira do seu lado estava vazia.`, [
      ['Perguntar de quem é a cadeira vazia', async () => {
        let v = '';
        await null; // js/ui.js só libera o cartão depois que esta função devolve a promessa
        try { v = await B.ui.ask('Um recado para a próxima vida', 'Quem vai sentar ali ainda não nasceu. Escreva uma linha. Ela chega dentro de um baú.', 'Vai com calma. O almoço é meio-dia e quarenta.'); } catch (e) { }
        v = String(v || '').replace(/[<>“”"]/g, '').trim().slice(0, 90);
        if (v) { LN.M().rec = v; B.saveMeta(); }
        return F(v ? `“Quem vem depois de você. Ainda não nasceu.” Você escreveu num guardanapo: “${v}${/[.!?…]$/.test(v) ? '”' : '”.'} Dobraram com cuidado e puseram num baú pequeno, sem chave.` : '“Quem vem depois de você. Ainda não nasceu.” Você não soube o que escrever, então deixou o seu pedaço de pudim.', { hap: 25 });
      }],
      ['Levantar um brinde', () => F('Cada um brindou com o que tinha: café de torneira, guaraná fiado, água de Marte. Quando os copos bateram, tudo ficou nove segundos sem peso. Lá fora, treze badaladas. Era terça.', { hap: 25 })]
    ])],
    ['Encostar a porta, sem fazer barulho', () => F('Você ainda tinha coisa para viver. De noite, com a casa quieta, dá para ouvir as risadas do lado de lá. Uma delas é a sua, de mais tarde.', { hap: 20 })]
  ],
  d: 'Todas as vidas em volta da mesma mesa. Faltava alguém na cadeira da ponta.', obj: ['🪑', 'uma cadeira com muitos nomes, escritos a lápis'], tit: () => 'Lenda completa',
  onde: '', enigma: '', pista: ''
});
})();
