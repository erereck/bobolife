/* BoboLife — Conversa de verdade: o banco de falas (prefixo zc_). Carregar ANTES de conversa_mem.js e conversa.js.
   Molde: {ele|ela} gênero da pessoa · [o|a] gênero de quem joga · <os dois|as duas> o par
          %N nome · %V como você chama a pessoa · %E como ela te chama · %S você/o senhor/a senhora · $x dado da vida ($X com maiúscula)
   Fala que começa com # é cena (narração); '#p ' só ao vivo; '#z ' só por mensagem. Uma lista dentro da lista são vários balões seguidos.
   Gaveta das respostas: _ qualquer um · D coração mole · S poucas palavras · M drama · P piada · R resolve · A aflição
   · parentesco (mae pai avo irmao par filho neto amigo sogro ex colega chefe) · jov 12 a 17 anos · kid 3 a 11 · junto (família que viveu o mesmo). */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const Z = B.sys.conversa = B.sys.conversa || {};
const T = Z.T = {};
const t = (id, o) => { T[id] = o; };

// ======================================================================
// QUEM É A PESSOA: gênio, mania e jeito de abrir a boca
// ======================================================================
Z.GENIO = { D: 'coração mole', S: 'de poucas palavras', M: '{dramático|dramática}', P: 'faz piada de tudo', R: 'resolve tudo', A: 'se preocupa por dois' };
// o que a pessoa faz com as mãos enquanto escuta (uma mania por pessoa, a vida inteira)
Z.MANIA = [
  '{Ele|Ela} dobra o mesmo pano de prato enquanto escuta.', '{Ele|Ela} arruma o que já estava arrumado.', '{Ele|Ela} olha para o relógio, que está parado desde abril.',
  '{Ele|Ela} descasca o rótulo da garrafa com a unha.', '{Ele|Ela} procura os óculos, que estão na cabeça.', '{Ele|Ela} desenha quadradinhos no verso de uma conta.',
  '{Ele|Ela} estala os dedos, um por um, e sempre falta um.', '{Ele|Ela} confere se a porta está trancada.', '{Ele|Ela} belisca o pão que era para o jantar.',
  '{Ele|Ela} mexe o café muito depois de o açúcar ter sumido.', '{Ele|Ela} cata farelo da mesa com a ponta do dedo.', '{Ele|Ela} batuca uma música que só {ele|ela} conhece.',
  '{Ele|Ela} dá nó e desfaz nó no cordão do casaco.', '{Ele|Ela} acompanha uma formiga com os olhos.', '{Ele|Ela} assopra o chá que já esfriou.', '{Ele|Ela} alisa a toalha como se fosse um mapa.'
];
// a palavra que sempre vem antes: jovem | adulto | velho (a mesma pessoa, a vida inteira)
Z.BORDAO = [
  ['Mano…', 'Rapaz…', 'Rapaz do céu…'], ['Tipo assim…', 'Então…', 'Então, veja bem…'], ['Gente.', 'Gente do céu.', 'Minha gente do céu.'], ['Olha…', 'Olha só…', 'Olha aqui…'],
  ['Calma.', 'Calma aí.', 'Calma, que eu já não corro.'], ['Sério?', 'Sério mesmo?', 'Mas é sério isso?'], ['Ai, ai…', 'Ai, ai…', 'Ai, ai, ai…'], ['Pô…', 'Poxa…', 'Poxa vida…'],
  ['Então tá.', 'Pois é.', 'Pois é, pois é.'], ['Escuta.', 'Escuta aqui.', 'Escuta, que é rápido.'], ['Nossa.', 'Nossa senhora.', 'Minha Nossa Senhora.'], ['Oxe.', 'Oxente.', 'Vixe, oxente.'], ['Aff.', 'Francamente.', 'Francamente, viu.'], ['Tá.', 'Tá bom.', 'Tá bom, tá bom.']
];
// remate de cada gênio: sai de vez em quando, depois da resposta
Z.REMATE = {
  D: ['Vem cá mais vezes.', 'Fiquei contente que você me contou.', 'Se precisar, você sabe. Se não precisar, também.', 'Guarda um pouco disso pra me contar de novo.', 'Eu gosto quando a gente conversa assim.', 'Vai com calma. Eu espero.'],
  S: ['Era isso.', 'Enfim.', '#E voltou a olhar para a frente.', 'Falei demais.', '#Foi a frase mais comprida {dele|dela} no mês.', 'É.'],
  M: ['Eu não durmo hoje.', 'Isso daria uma novela. Das boas, das antigas.', '#Levou a mão à testa. As duas mãos.', 'Eu vou precisar de um copo d’água.', 'Depois não digam que eu não avisei.', 'Olha o meu braço. Arrepiou.'],
  P: ['Brincadeira. Mais ou menos.', 'Pode rir, eu deixo.', '#Riu da própria piada antes de terminar.', 'Essa eu vou contar no almoço de domingo.', 'Estou ótim{o|a} hoje. Pena que não gravaram.', 'Anota aí que eu fui engraçad{o|a}.'],
  R: ['Resolvido. Próximo assunto.', 'Me lembra na quinta. Quinta eu resolvo.', 'Vou anotar.', '#Anotou no verso de um recibo.', 'Já sei quem pode ajudar. Deixa comigo.', 'Combinado é combinado.'],
  A: ['Você comeu?', 'Me avisa quando chegar.', 'Leva um casaco.', 'Não é nada, não. É que eu penso.', 'E tranca a porta. As duas voltas.', 'Você está bem mesmo? Mesmo, mesmo?']
};

// ======================================================================
// ONDE A CONVERSA ACONTECE
// ======================================================================
Z.LUGAR = {
  casa: ['Cozinha, quase meia-noite.', 'Sofá da sala, intervalo da novela.', 'Área de serviço. A máquina está centrifugando.', 'Corredor. <Um|Uma> de vocês só ia ao banheiro.', 'Mesa do café. Ainda tem farelo de ontem.', 'Porta da geladeira aberta, sem ninguém pegar nada.', 'Escada do quintal, terceiro degrau, o que range.', 'Varal. Tem roupa para dobrar e ninguém dobra.', 'Sala, uma da tarde, ventilador no três.', 'Garagem. Vocês procuravam uma chave de fenda.', 'Pia. <Um|Uma> lava, <o outro|a outra> fala.'],
  perto: ['Cozinha {dele|dela}. A cadeira boa ficou para você.', 'Portão. Era para ser rápido.', 'Calçada, duas cadeiras de praia e nenhuma praia.', 'Varanda {dele|dela}. Passa um carro vendendo ovo.', 'Sala {dele|dela}, com a televisão ligada para ninguém.', 'Padaria. Vocês pegaram senha e esqueceram o número.', 'Cozinha {dele|dela}. Tem um bolo embaixo de um pano, e ninguém falou do bolo.', 'Quintal {dele|dela}, debaixo de uma mangueira que não dá manga.', '?ad Mesa {dele|dela}. Um café, depois outro, depois mais um dedinho.'],
  amigo: ['Mesa de plástico no canto do bar.', 'Banco da praça, o que não balança.', 'Dentro do carro parado, porque ainda não acabou o assunto.', 'Meio-fio, dois copos de garapa.', 'Fila do pastel. A fila é longa, e tudo bem.'],
  jov: ['Banco da praça.', 'Portão da escola, depois do sinal.', 'Meio-fio, um salgadinho para dois.', 'Quadra vazia. A bola murchou e ficou.'],
  crianca: ['Debaixo da mesa da sala.', 'Parquinho, em cima do escorregador.', 'Quintal, perto de um buraco cavado sem motivo.', 'Recreio, atrás da cantina.'],
  par: ['Cama, luz apagada.', 'Pia da cozinha. <Um|Uma> lava, <o outro|a outra> enxuga.', 'Carro, sinal fechado.', 'Sofá, os pés debaixo da mesma coberta.', 'Mercado, corredor de massas.'],
  namoro: ['Banco da praça, com um milho no meio.', 'Ponto de ônibus. Já passaram três.', 'Calçada da casa {dele|dela}, na despedida que dura uma hora.', 'Lanchonete. Uma batata só, que é para dividir.'],
  filhinho: ['Beirada da cama, na hora de dormir.', 'Banco de trás do carro.', 'Chão da sala, no meio dos brinquedos.', '?banho Banheiro. %N está na banheira e você, na beirada.'],
  trab: ['Copa da firma. O café é de ontem.', 'Elevador. Quatro andares.', 'Estacionamento, na hora de ir embora.', 'Corredor, na frente da impressora.'],
  sogro: ['Sala {dele|dela}. O sofá tem capa e a capa tem capa.', 'Mesa do almoço. Já tiraram os pratos, ninguém levantou.', 'Cozinha {dele|dela}. Você ofereceu ajuda e {ele|ela} disse que não precisa.'],
  ex: ['Mercado, corredor de congelados. Não deu tempo de desviar o carrinho.', 'Fila da farmácia. Só tem uma fila.', 'Sinal de pedestre, um de cada lado da faixa.'],
  inimigo: ['Fila do cartório. A senha {dele|dela} é a seguinte à sua.', 'Elevador. Ninguém apertou o botão ainda.', 'Portaria. Está chovendo e só um tem guarda-chuva.'],
  prisao: ['Mesa de visita, a terceira da fileira.', 'Pátio de visita, domingo, onze e pouco.', 'Mesa de visita. O guarda finge que não ouve e ouve.'],
  bebe: ['Trocador, com uma fralda aberta e outra a caminho.', 'Tapete da sala, de barriga para baixo. <Os dois|As duas>.', 'Colo, três e vinte da manhã.'],
  video: ['Chamada de vídeo. Na tela, metade de uma testa.', 'Chamada de vídeo. O teto {dele|dela} está ótimo, em foco.', 'Chamada de vídeo. Alguém segura o aparelho e mostra uma orelha.']
};
Z.FIM = {
  leve: ['Vocês ficaram mais um pouco, sem assunto, e foi bom.', '?sep Ninguém disse tchau direito. Nem precisava.', 'Depois veio um silêncio confortável, com barulho de rua.', 'O assunto virou outro, e o outro virou comida.', '?fora Vocês se despediram três vezes antes de alguém ir embora.', '?fora Quando você viu, já tinha escurecido.', 'Alguém gritou da rua, e era para outra pessoa.', '?fora Ficou combinado de repetir. Ninguém marcou o dia.', '?junto A louça ficou para depois. O depois também ficou.', '?junto Cada <um|uma> voltou para o que estava fazendo, que era nada.', '?junto Faltava uma coisa para contar. Ficou para o corredor.', '?pote Você saiu com um pote na mão e não lembra de ter aceitado.', '?fora Na hora de ir, começou o melhor assunto. Ficou para a próxima.', '?fora Choveu dez minutos, e vocês esperaram quarenta.', '?tela A imagem travou no melhor sorriso.'],
  serio: ['?aqui Vocês ficaram ali até a luz mudar de cor.', 'Ninguém olhou o relógio.', '?aqui O café esfriou nos dois copos.', 'Veio um silêncio, dos que descansam.', '?tela <Nenhum dos dois|Nenhuma das duas> queria ser quem desliga.', '?fora Na saída, {ele|ela} segurou o seu braço um segundo a mais.', 'Vocês não disseram mais nada, e foi muita coisa.', '?fora Você foi embora mais leve, e a rua estava igual.'],
  frio: ['Vocês se despediram com um aceno que era quase um espirro.', '<Cada um|Cada uma> olhou para um lado. Os dois lados eram o mesmo corredor.', 'Ninguém ganhou. <Os dois|As duas> foram embora contando os pontos.'],
  ruim: ['?aqui <Cada um|Cada uma> foi para um lado, olhando o próprio celular.', '?tela A chamada caiu. Ninguém ligou de volta.', '?fora {Ele|Ela} ajeitou a bolsa que não precisava de ajeito e foi embora.', '?aqui A porta não bateu. Fechou devagar, que é pior.'],
  zap: ['Digitando… Digitando… Nada.', 'Mandou um coração. Apagou. Mandou um joinha.', 'Ficou online mais uns minutos, sem dizer nada.', 'Visto por último agora mesmo.', 'Mandou “bjs” e, dois minutos depois, mais “bjs”.', 'A bateria acabou no meio de um “então”.', 'Reagiu à sua mensagem com um polegar. E a uma de março, sem querer.', 'Você releu a conversa na fila do mercado.'],
  zapruim: ['Visualizado.', 'A foto do perfil sumiu por uma hora. Depois voltou.', 'Digitando… Parou de digitar.'],
  prisao: ['Tocou o sinal. {Ele|Ela} foi o último nome a sair da lista.', 'Tocou o sinal. Vocês combinaram o assunto do próximo domingo.', '{Ele|Ela} acenou do portão até o portão acabar.'],
  carta: ['O guarda abriu, leu e carimbou. Gostou do final.', 'A resposta demorou três semanas. Você releu a cópia nove vezes.', 'Você guardou a carta embaixo do travesseiro.'],
  marte: ['Fim da janela de transmissão.', 'O ponto azul continuou lá na janela.', 'Sinal perdido. Volta amanhã, às 14h06.']
};

// ======================================================================
// COMO A PESSOA COMEÇA
// ======================================================================
Z.ABRE = {
  _: ['Oi. Que foi essa cara?', 'Chegou na hora certa. Eu estava sem fazer nada importante.', 'Estava pensando em você. Coisa boa, juro.', 'Senta aí. Não, aí não. Aí.', 'Me conta uma coisa que eu não saiba.', 'E então?'],
  D: ['Que bom te ver. Hoje eu precisava.', 'Olha quem veio. Já melhorou o meu dia.', 'Eu ia te ligar agora. Eu ia mesmo.', 'Senta perto. Mais perto.'],
  S: ['Oi.', 'Fala.', '#Fez um sinal com a cabeça. Era um “oi”.', 'Opa.', 'Tudo.', '#Puxou uma cadeira para você com o pé.'],
  M: ['Você não vai acreditar na semana que eu tive.', '?junto Finalmente uma pessoa normal nesta casa.', 'Não me pergunta como eu estou. Pergunta.', 'Eu quase morri hoje. De calor, mas quase.'],
  P: ['Fala, celebridade.', 'Se veio cobrar, eu não estou.', 'Chegou quem faltava. Ninguém tinha reparado, mas faltava.', 'Entrada gratuita, saída a combinar.'],
  R: ['Bom que você veio. Segura isto aqui pra mim.', 'Tenho dez minutos e um saco de feijão pra escolher. Fala.', 'Oi. Já viu se fechou o gás?', 'Fala enquanto eu termino. Eu escuto com as mãos ocupadas.'],
  A: ['Aconteceu alguma coisa? Você está com cara de coisa.', 'Você veio a pé? Sozinh[o|a]? A esta hora?', 'Que bom que é você. Eu já estava pensando besteira.', 'Está tudo bem? Fala logo que está tudo bem.'],
  mae: ['Já comeu?', 'Está magr[o|a]. Ou é a camisa. Senta.', 'Deixa eu ver a sua cara. Hum. Dormiu tarde.', 'Fecha a porta que está entrando mosca. E aí?', 'Olha quem lembrou que tem mãe.'],
  pai: ['?carro Opa. Tudo bem? E o carro?', 'Opa. Tudo bem? Tudo bem.', 'E aí, campe[ão|ã].', '?fora Chegou bem? Pegou trânsito?', '#Abaixou o volume da televisão de 30 para 28.', 'Já que você está de pé, me traz uma água?'],
  avo: ['Quem é? Ah, é você. Entra, tem bolo.', 'Cresceu. Você cresce toda vez.', 'Fala alto que esse ouvido é o ruim. Agora o outro também é.', 'Pega um bombom. Pega dois, que um é pra viagem.', 'Eu sonhei com você, e você estava de chapéu.'],
  irmao: ['O que você quer?', 'Se for dinheiro, eu não estou.', 'Você está com o meu casaco. Eu reconheço o meu casaco.', 'Fala rápido que eu estou perdendo no jogo.', 'E aí, [preferido|preferida] da casa.'],
  par: ['Oi, amor. Você comprou o pão?', 'Vem cá. Esquenta o meu pé.', 'Eu ia te contar uma coisa e esqueci. Fica aqui até eu lembrar.', 'Que foi? Você está olhando.', 'Hoje eu falei de você para uma pessoa no ônibus.'],
  filho: ['Oi, [pai|mãe]. Não aconteceu nada, só estou falando oi.', '[Pai|Mãe], como que tira mancha de caneta?', 'Oi. Antes que você pergunte: comi.', 'Estava lembrando daquela sua mania de apagar a luz atrás de todo mundo. Peguei.', 'Oi, [pai|mãe]. Fala comigo enquanto eu lavo a louça.'],
  neto: ['Oi, [vô|vó]! Promete que não ri. Tá, pode rir.', '[Vô|Vó], me explica uma coisa que o meu professor não soube.', 'Oi, [vô|vó]. Vim filar o almoço.', '[Vô|Vó], você tem foto sua novinh[o|a]? É pra uma aposta.'],
  amigo: ['Ó o sumiço.', 'Eu ia te mandar um meme, mas ao vivo é pior.', 'Chegou! Agora dá pra falar mal dos outros com qualidade.', 'Você viu? Não viu? Senta.', 'Tenho uma fofoca e um pacote de amendoim.'],
  sogro: ['Ah, é você. Entra, limpa o pé.', '[Meu querido|Minha querida]! Já comeu? Vai comer.', 'E o serviço? Continua naquilo?', 'Senta. Aí não, que aí é da gata. Nem aí. Pode ficar de pé?'],
  colega: ['Você leu o e-mail? Não lê.', 'Faltam quatro horas e doze minutos. Não que eu esteja contando.', 'Bom dia só no nome.', 'Tem reunião pra marcar a reunião. Você vai?'],
  chefe: ['Tem um minuto? Tem, né.', 'Bom te encontrar. Era com você mesmo.', 'Pode falar. Eu estou ouvindo e respondendo e-mail.', 'Passa depois na minha mesa. Ou fala agora, tanto faz.'],
  ex: ['Nossa. Oi.', 'Você está… bem. Está bem, né?', 'Oi. Eu estava de saída. Não estava, mas estou.', '#Vocês disseram “oi” ao mesmo tempo. Depois, “tudo bem?”, também.', 'Cortou o cabelo.'],
  inimigo: ['Ah. É você.', 'Eu estava tendo um dia bom.', '#Fingiu procurar uma coisa na bolsa até você chegar perto demais.', 'Olha quem saiu de casa.', '#Sorriu sem mostrar nenhum dente.'],
  jov: ['Oi.', 'Eae.', 'Oi. Tem o que pra comer?', '#Tirou um fone. Só um.', 'Que foi agora?', 'Tô ouvindo. Pode falar.'],
  kid: ['Oi! Olha o que eu achei!', 'Adivinha quantos biscoitos eu comi. Errou.', 'Você sabia que o polvo tem três corações? Eu queria ter quatro.', 'Eu sou um gato. Só responde miando.', 'Fala baixo. O dinossauro está dormindo.', 'Oi. Eu não fiz nada.']
};
Z.ABREM = { // da Terra para Marte
  _: ['Chegou o seu sinal! Com chiado, mas chegou.', 'Hoje eu olhei para cima e dei tchau. Era um avião.', 'Falaram de você no rádio. Erraram o sobrenome.', 'Está frio aí? Aqui também. Pronto, já temos assunto.', 'Eu já vou respondendo, que demora: estou bem, choveu, sim.'],
  mae: ['Você está comendo? Pasta de tubo não é comida.', 'Perguntei se dava pra mandar um casaco na próxima nave. O moço anotou.'],
  jov: ['oi. aqui é da Terra', 'todo mundo pergunta de você. eu falo que você foi ali'], kid: ['Você já viu um ET? E agora?', 'Dá pra ver a minha casa daí? Eu estou na janela!']
};
Z.ABREP = { // na visita
  _: ['Cheguei cedo. A fila já estava lá.', 'Eu trouxe bolacha. Abriram o pacote na entrada e contaram.', 'Eu ensaiei uma frase no ônibus e esqueci. Então, oi.', 'Perguntaram na entrada o que eu sou seu. Eu respondi alto.'],
  mae: ['Está magr[o|a]. Ou é a camisa. Senta.', 'Deixa eu ver a sua cara. Hum. Dormiu mal.'], pai: ['#Ajeitou uma cadeira que já estava boa. Duas vezes.'], par: ['Arrumei o cabelo pra vir. Repara.'], amigo: ['A turma mandou abraço. Eu trouxe um só, que é o que deixam.'],
  jov: ['Oi. É estranho aqui.', 'Oi. Eu vim de ônibus. Deu certo.'], kid: ['Eu trouxe um desenho! O moço olhou o desenho também.', 'Por que a porta daqui faz tanto barulho?']
};
Z.ABREC = { _: ['A sua carta chegou com um carimbo em cima da melhor parte.', 'De longe eu não consigo ir no domingo. Então escrevo no domingo.', 'Li a sua carta no portão, de pé. Depois li sentad{o|a}.'], kid: ['Eu escrevi esta carta sozinh{o|a}. A letra é grande porque o assunto é grande.'] };
Z.ABREV = { // por vídeo
  _: ['Está me vendo? Eu estou te vendo. Você congelou.', 'Alô? Alô! Ah, estava no mudo.', 'Espera. Vou para onde pega. Pronto. Não, aqui também não.'],
  avo: ['Quem é aquele no cantinho? Ah, sou eu.', 'Eu aperto onde? Já está? Já estou aparecendo?'], kid: ['Olha a minha casa! Olha o teto! Olha o meu pé!', 'Oi! Eu estou lambendo a tela!']
};
Z.ABREZ = { // por mensagem
  _: ['Oi, sumid[o|a]. Eu também estou, então estamos quites.', 'Oi! Vi que você está online. Não foge.', 'Tá aí?', 'Oi. Era pra ser um áudio, mas estou no ônibus.'],
  mae: ['Oi, [filho|filha]. Você visualizou e não respondeu na terça. Está tudo bem?', '[Filho|Filha], liga a câmera. Só pra eu ver se está comendo.', 'Bom dia. Já são três da tarde, mas bom dia.'],
  pai: ['Oi. Aqui é seu pai.', '👍', 'Recebeu o vídeo da ponte? Vê até o fim.', 'Como está o tempo aí? Aqui, tempo.'],
  avo: ['Alô? Está escrevendo sozinho isto aqui.', 'Oi, [meu filho|minha filha]. Apertei um negócio e apareceu você.', 'Quem fala? Aqui sou eu.'],
  irmao: ['oi feios[o|a]', '?maeviva Tá viv[o|a]? A mãe perguntou.', 'tá viv[o|a]? é só curiosidade', 'Responde o grupo, que eu não aguento sozinh{o|a}.'],
  filho: ['Oi, [pai|mãe]. Cheguei bem. Era pra eu ter avisado ontem, eu sei.', '[Pai|Mãe], qual era o ponto do arroz mesmo?', 'Oi! Estou andando na rua e lembrei de você. Foi por causa de um cachorro.'],
  neto: ['oi [vô|vó]!! a mãe mandou eu mandar oi mas eu ia mandar mesmo', '[Vô|Vó], seu perfil está com a foto de um pé. É de propósito?'],
  par: ['Amor, compra detergente. E oi.', 'Está chegando? Está vindo? Está onde?', 'Oi. Saudade. Detergente.'],
  amigo: ['Você sumiu ou me bloqueou? Os dois são válidos.', 'Olha a foto que eu achei. Você está de franja.', 'Oi. Tenho três áudios e um deles é importante.'],
  ex: ['Oi.', 'Oi. Foi sem querer. Já que foi, oi.', 'Oi. Ainda é o seu número?'],
  jov: ['oi', 'eae', 'oii', 'qq foi'],
  kid: ['aaaaaaaaaaaaaa 🦖🦖🦖', 'OI SOU EU PEGUEI O CELULAR DA MAMAE', '🐸🐸🐸🚜 (é uma história)']
};
Z.SUMICO = { // anos sem conversar: $n
  _: ['Faz $n anos. Eu contei nos dedos, e sobrou dedo.', 'Faz $n anos. Eu contei duas vezes, porque achei que era menos.', 'Olha só quem apareceu. $N anos, hein?', '?viva Eu quase não reconheci a sua voz. $N anos fazem isso.'],
  D: ['$N anos, e parece que foi quinta-feira.', 'Eu guardei tanta coisa pra te contar que esqueci tudo.'],
  S: ['Sumiu.', '$N anos.'], M: ['Eu já tinha até escolhido a foto pra pôr no seu velório.', '$N anos! Eu envelheci e você não estava aqui pra ver.'],
  P: ['Desculpa, você é quem mesmo? Brincadeira. Quem é você?', '$N anos. Foi comprar cigarro?'], R: ['$N anos. Vamos por partes: saúde, dinheiro, família. Começa.', 'Atualiza o seu telefone comigo. O antigo é de uma pizzaria.'], A: ['Eu liguei para três hospitais. Isso foi no primeiro ano.', '$N anos! E se eu tivesse morrido?'],
  mae: ['?viva $N anos pra aparecer nesta porta. Entra. A comida está quente, está quente há $n anos.', 'Eu não vou reclamar. Eu ensaiei pra não reclamar.'], pai: ['Opa. Quanto tempo.', 'Eu troquei a lâmpada da entrada, caso você viesse de noite. Faz $n anos. Já queimou duas vezes.'],
  avo: ['Eu pedi a Deus pra te ver mais uma vez. Agora vou ter que pedir outra coisa.'], irmao: ['$N anos. Bateu o seu recorde, que já era seu.'], filho: ['Oi. $N anos. Eu tinha um discurso, mas era grande.', 'Eu parei de esperar a ligação lá pelo segundo ano. Oi.'], amigo: ['$N anos, sem-vergonha! E eu com três histórias guardadas.']
};
Z.CLIMA = { // a última foi briga
  _: ['Oi. Não sabia se você vinha.', 'Vai falar do outro dia ou vai fingir?', 'Hum. Oi.', 'Veio com calma hoje? Então tá.'],
  D: ['Eu não gosto de ficar assim com você.', 'Eu ia pedir desculpa primeiro. Agora ficou estranho.'], S: ['…', 'Fala.'], M: ['Olha quem veio terminar o serviço.', 'Meu coração está em pedaços. Pode sentar em cima, não faz diferença.'],
  P: ['Trouxe capacete?', 'Segundo tempo?'], R: ['Fiz uma lista do que você falou. Tem onze itens. Vamos?', 'Bom. Um de cada vez. Você começa.'], A: ['Você ainda está com raiva? Eu nem dormi. Você dormiu?'],
  mae: ['Oi. Tem comida. Eu estou brava, mas tem comida.'], pai: ['Hm. Oi.', '#Continuou lixando uma madeira que já estava lisa.'], par: ['Eu dormi do lado de cá de propósito.', 'Oi. Ainda estou com raiva. Me passa o sal.'], filho: ['O que foi agora?', '#A porta abriu só um pouco.'], kid: ['Eu estou de mal. Até sexta.', '#Cruzou os braços. Um deles escapou.', 'Eu não estou falando com você. Só estou avisando.'], irmao: ['Veio devolver o que falou?'], amigo: ['Eu pensei em te bloquear. Depois lembrei que você tem a minha escada.'], jov: ['tá', 'Fala logo.']
};
Z.FRIO = ['O que foi.', 'Eu estou com pressa.', '#Visualizou. Não respondeu. Respondeu.', 'Ah. Você.', 'Isso vai demorar?', 'Achei que a gente não se falava.'];
Z.LUTOU = { // os dois perderam a mesma pessoa há pouco
  _: ['Está tudo no lugar, e falta tudo.', 'Eu ainda não mexi no quarto.', 'Hoje eu pus um prato a mais.', 'Você também acorda e demora um segundo pra lembrar?'],
  S: ['Pois é.', '#Ficou olhando para a cadeira vazia. Depois para você.'], M: ['Eu xinguei Deus e depois acendi uma vela, por garantia.'], P: ['Se alguém me disser mais uma vez “está num lugar melhor”, eu mando a pessoa pra lá.'], R: ['Já cancelei a conta do celular. A moça pediu pra falar com o titular. Eu disse que eu também queria.'], A: ['Você está dormindo? Eu durmo de luz acesa. Não conta pra ninguém.'], D: ['Que bom que é você. Com você eu não preciso fingir.']
};

// ======================================================================
// ASSUNTOS SEUS
// ======================================================================
t('ej', { i: '💼', b: [4, 8],
  d: ['Comecei num emprego novo: $job.', 'Arrumei trabalho. $Job.', 'Tenho crachá novo. Está escrito “$job”.'],
  r: {
    _: ['Olha só. E o horário, é bom?', 'Parabéns. Agora você também vai poder reclamar de segunda-feira.', 'Que notícia boa. Já descobriu onde fica o café?', '$Job. Fala de novo, que combina com você.'],
    D: ['Eu sabia que iam ver em você o que eu vejo.', 'Que orgulho. Me manda a foto do crachá, mesmo que tenha saído ruim.'],
    S: [['Bom.', 'Carteira assinada?'], 'Boa. Não falta na primeira semana.'],
    M: ['Até que enfim uma notícia boa nesta vida. Deixa eu sentar.', 'Eu vou chorar. Já estou chorando. Continua.'],
    P: ['$Job? E eles sabem disso?', 'Parabéns. Quanto tempo até você brigar com a impressora?'],
    R: ['Lê o contrato inteiro. A letra pequena é onde eles moram.', 'Tem vale-refeição? Então começa por aí e vai subindo.'],
    A: ['Mas é longe? Tem ônibus de volta? Quem tranca a porta no fim do dia?', 'E se você não gostar? Não pensa nisso. Eu penso.'],
    mae: ['Leva uma blusa. Todo lugar que paga salário é gelado.', 'Já contei pra rua inteira. A do 42 deu parabéns e perguntou quanto paga.'],
    pai: ['Chega dez minutos antes. Foi a única coisa que me ensinaram, e funcionou.', ['Hm. Bom.', '#Depois {ele|ela} contou para o porteiro, para o moço do gás e para um senhor no ponto.']],
    avo: ['Eu trabalhei quarenta anos e nunca entendi quem mandava. Boa sorte.', 'Se te derem uma cadeira que gira, não gira na frente dos outros.'],
    irmao: ['Agora você me paga aquele lanche.', 'Quanto? Fala baixo. Quanto?'],
    par: ['Hoje a louça é minha. Só hoje.', 'Eu passo a sua camisa. Mal, mas passo.'],
    filho: ['Você vai ter chefe? Eu queria ver alguém mandando em você.', 'Parabéns, [pai|mãe]. Primeiro dia é foto na porta. Regra sua, eu só estou aplicando.'],
    amigo: ['Você acaba de virar a pessoa que paga a primeira rodada.', 'Boa! Mas continua atendendo o telefone em horário comercial. Eu tenho minhas crises às duas.'],
    sogro: ['Muito bem. Eu já falei pra família que você tinha jeito. Falei hoje, mas falei.'],
    ex: ['Que bom. Você sempre falava que ia. Foi.'],
    jov: ['Da hora.', 'Vai ganhar quanto? É pra uma pesquisa.'],
    kid: ['Você tem chefe? Quem põe o chefe de castigo?', 'Você vai trazer uma caneta pra mim? Trabalho tem muita caneta.']
  },
  s: { q: ['E é isso que você quer fazer?', 'Mas você está gostando? Fala a verdade.'], o: [
    ['Estou gostando.', { r: ['Então segura com as duas mãos.', 'Sua cara já tinha falado. Eu só queria ouvir.', 'Raro. Não conta pra muita gente.'], b: 3, h: 2 }],
    ['Ainda não sei.', { r: ['Ninguém sabe na primeira semana. Quem sabe está mentindo.', 'Dá até dezembro. Dezembro mostra tudo.', 'Tudo bem. Eu também demorei pra saber, e nem era emprego.'], b: 3 }],
    ['Paga as contas.', { r: ['Já é mais do que muita coisa faz.', 'Honesto. Contas não têm sentimento, mas têm vencimento.', 'Por enquanto serve. Por enquanto pode durar trinta anos, fica de olho.'], b: 2 }]
  ] }
});
t('po', { i: '📈', b: [4, 8],
  d: ['Fui promovid[o|a]. Agora eu sou $job.', 'Subi de cargo. $Job.'],
  r: {
    _: ['Parabéns. É mais dinheiro ou é mais reunião?', 'Merecia faz tempo. Demoraram pra ler.'],
    D: ['Você merecia antes. Mas agora serve.'], S: ['Justo.', 'Aumentou quanto?'], M: ['Eu sempre disse. Ninguém me ouve, mas eu sempre disse.'],
    P: ['Chefe de quem? Preciso saber pra quem dar os pêsames.', 'Cuidado. Agora a reclamação que você fazia vai chegar em você.'],
    R: ['Pede por escrito. Cargo falado não paga boleto.'], A: ['Cargo maior, tombo maior. Desculpa. Parabéns.'],
    mae: ['Vou fazer um bolo. Já fiz. Só estava esperando o motivo.'], pai: [['Muito bem.', '#{Ele|Ela} desligou a televisão para dizer isso.']],
    avo: ['Na nossa família, o mais alto que alguém tinha chegado era no telhado.'], irmao: ['Então o presente de aniversário vai melhorar.'],
    par: ['Eu ando de mão dada com gente importante e ninguém me avisou.'], filho: ['Posso contar pros outros? Já contei.'], amigo: ['Ainda vai atender minhas ligações ou eu falo com a secretária?'],
    chefe: ['Fui eu que assinei. Não me faz passar vergonha.'], colega: ['Parabéns. De verdade. Não me manda e-mail no domingo.'], jov: ['Mandou bem.'], kid: ['Agora você manda em quantas pessoas? E pode mandar elas trazerem um cachorro?']
  }
});
t('dm', { i: '📦', g: 1, b: [4, 9], h: 3,
  d: ['Perdi o emprego.', 'Me mandaram embora.', 'Estou sem trabalho. Faz umas semanas.'],
  r: {
    _: ['Que droga. E você, está bem?', 'Eles é que saem perdendo. Vai demorar uns meses pra perceberem, mas saem.'],
    D: ['Vem pra cá. A gente nem precisa falar disso.', 'Você não é o seu crachá. Nunca foi. O crachá nem parecia com você.'],
    S: [['Droga.', '#Silêncio. Do bom.'], 'Precisa de quanto?'],
    M: ['Eu sabia que aquele lugar não prestava. Tinha planta de plástico na entrada.', 'Eles vão se arrepender. Eu vou acender uma vela pra eles se arrependerem.'],
    P: ['Pelo menos acabou aquele bolo de aniversariante do mês.', 'Agora você tem tempo de assistir à novela das duas. Já é um plano.'],
    R: ['Primeiro os papéis, depois a tristeza. Os papéis têm prazo.', 'Me manda o seu currículo. Não, o verdadeiro. Vamos melhorar.'],
    A: ['Você dormiu? Comeu? Contou pra alguém? Tem conta vencendo dia dez?', 'Meu Deus. Calma. Eu falei calma pra mim, você está calm[o|a].'],
    mae: ['Aqui sempre tem um prato a mais. Não precisa nem avisar.', 'Quem foi? Me dá o nome. Não vou fazer nada. Só quero o nome.'],
    pai: ['Eu já fui mandado embora duas vezes. Na segunda, nem levei a marmita de volta.', ['Acontece.', '#{Ele|Ela} foi até a carteira, contou o que tinha e guardou de novo, pensando.']],
    avo: ['Emprego vai, emprego volta. Dente é que não.', 'Na crise de antigamente a gente comia manga. De manhã, de tarde e de noite. Estamos aqui.'],
    irmao: ['Quer que eu fale mal do seu chefe? Eu nem conheço, mas eu invento.', 'Fica lá em casa uns dias. O sofá é ruim, mas o wi-fi é do vizinho, que é ótimo.'],
    par: ['A gente aperta. A gente já apertou antes, e tinha menos roupa.', '?cas Eu casei com você, não com o seu holerite.', '?ncas Eu gosto de você. Do holerite eu gostava só às vezes.'],
    filho: ['Quer dinheiro? Eu tenho um pouco. É esquisito falar isso pra você.', 'Você me ensinou que cair faz parte. Posso devolver a frase?'],
    amigo: ['Vou te mandar uma vaga. É horrível. Mas é uma vaga.', 'Hoje é por minha conta. Amanhã a gente vê quem é gente.'],
    sogro: ['Isso acontece com quem é bom e com quem é ruim. Você é do primeiro tipo, eu já decidi.'],
    ex: ['Sinto muito. Sério. Você era [bom|boa] nisso.'], colega: ['A sua mesa ficou lá. Ninguém quis sentar. Roubaram a sua cadeira, mas é homenagem.'],
    jov: [['Nossa. Que ruim.', '#Duas horas depois, mandou o anúncio de uma vaga de animador de festa.']],
    kid: ['Então amanhã você fica em casa? Eba!', 'Eles te mandaram embora de castigo? O que você fez?']
  },
  s: { q: ['E dinheiro? Dá até quando?', 'E as contas? Fala sério comigo.'], o: [
    ['Está tudo sob controle.', { mt: 'dn', r: ['Tá. Que bom.', 'Então tá. Qualquer coisa você fala.', 'Ótimo. Me tirou um peso.'], b: 1 }, 'mentira'],
    ['Dá pra dois meses, se ninguém respirar.', { fv: 'vd', r: ['Então a gente respira pouco e resolve antes.', 'Dois meses é tempo. Já vi gente se virar com dois dias.', 'Obrigad{o|a} por me falar o número de verdade.'], b: 5, h: 2 }],
    ['Não quero falar disso hoje.', { r: ['Então hoje não. Vamos falar de quê? Futebol, não.', 'Tá certo. Amanhã eu pergunto de novo.', 'Tudo bem. Come alguma coisa.'], b: 2, h: 1 }]
  ] }
});
t('ap', { i: '🏖️', b: [4, 7],
  d: ['Me aposentei. Entreguei o crachá.', 'Acabou. Não preciso mais acordar cedo. Acordei cedo.'],
  r: {
    _: ['E agora? Vai fazer o quê na segunda?', 'Parabéns. Ficou estranho o silêncio do despertador?'],
    D: ['Que bom. Agora você é só da gente.'], S: ['Enfim.'], M: ['Passou tão rápido que eu fiquei com raiva.'], P: ['Em seis meses você vai estar medindo a grama. Eu vi acontecer.'],
    R: ['Arruma uma rotina. Senão o sofá arruma por você.'], A: ['Mas sai de casa, viu? Anda. Conversa com o moço da banca.'],
    par: ['Eu só peço uma coisa: não reorganiza a cozinha.'], filho: ['Quem vai me ligar às sete da manhã de um dia útil agora? Ah. Você. Com mais tempo.'], amigo: ['Bem-vind[o|a] ao banco da praça. Esse lugar é meu, aquele é seu.'],
    irmao: ['A gente era criança ontem. Eu tenho prova: a cicatriz.'], neto: ['Então agora você pode me buscar todo dia? Todo dia mesmo?'], colega: ['Leva a gente junto. Cabe na caixa?'], kid: ['Você ficou de férias pra sempre? Eu também quero ser velh[o|a].']
  }
});
t('dv', { i: '🧾', g: 1, b: [3, 8], h: 3,
  d: ['Estou devendo. Bastante.', 'Eu devo $dv. Me disseram que falar o número ajuda.'],
  r: {
    _: [['Quanto?', '#Você disse.', 'Tá. Já vi pior. Vi mesmo.'], 'Dívida é que nem goteira. Primeiro acha de onde vem.'],
    D: ['Isso não diz nada sobre quem você é. Repete comigo.'], S: [['Quanto?', '#Você disse.', 'Hm.', '#Ficou um tempo quiet{o|a}, fazendo conta por você.']],
    M: ['Meu Deus. Não conta pra ninguém. Todo mundo já sabe, mas não conta.'], P: ['Olha o lado bom: tem gente que te liga todo dia.'],
    R: ['Papel e caneta. Do juro maior pro menor. Você fala, eu escrevo.', 'Corta o cartão. Na minha frente. Eu trouxe a tesoura.'], A: ['Não atende número desconhecido. Nem conhecido. Deixa que eu atendo.'],
    mae: ['Você comeu hoje? Então uma coisa de cada vez.'], pai: ['Eu paguei um carro por onze anos. O carro durou quatro.'], avo: ['Eu tenho um dinheirinho no armário, dentro da meia. Qual meia, eu já não sei.'],
    irmao: ['Eu te emprestava, mas eu devo também. É de família.'], par: ['?cas Por que você não me contou antes? A gente dorme na mesma cama.', '?ncas Por que você não me contou antes? Eu ainda estava tentando te impressionar pagando a pipoca.'], filho: ['Quando eu era pequen{o|a}, você dizia “tem em casa”. Agora eu entendi o que era.'],
    amigo: ['Você quer dinheiro ou quer companhia? Dos dois eu tenho pouco, mas divido.'], sogro: ['Eu não vou falar nada. Hoje.', 'Eu não vou falar nada. Depois eu falo com $par.'], jov: ['Quer que eu venda o videogame? Fala que não. Mas eu vendo.'], kid: ['Eu tenho nove reais. Dá?']
  }
});
t('rc', { i: '💰', b: [2, 5],
  d: ['As coisas estão indo bem. Bem mesmo.', 'Olhei o saldo duas vezes. Era o meu.'],
  r: {
    _: ['Dá pra ver. Você parou de olhar o preço antes do prato.', 'Que bom. Lembra de quem te emprestava o vale-transporte.'],
    D: ['Que bom. Só continua atendendo o telefone.'], S: ['Guarda.'], M: ['Agora vai aparecer parente de tudo que é lado. Eu já era. Quero que conste.'], P: ['Então a conta é sua. Moço, traz o cardápio de volta.'],
    R: ['Testamento, você já fez? Não estou perguntando por nada.'], A: ['Não comenta isso na rua. Nem em casa. A janela é fina.'], mae: ['Dinheiro é bom. Mas você está comendo direito?'],
    irmao: ['Você me vendeu o meu próprio carrinho quando a gente era criança. Já tinha jeito.'], avo: ['Rico é quem tem dente e dorme. O resto é enfeite.'], amigo: ['Você ainda vai comer pastel com a gente, né? Fala que vai.'],
    filho: ['Então eu posso parar de guardar o seu cupom de desconto?'], jov: ['Então… sobre aquele tênis.'], kid: ['Compra um pula-pula. Um que seja a sala inteira.']
  }
});
t('dc', { i: '🩺', g: 2, b: [6, 11], h: 5,
  d: ['Eu estou com $doenca.', 'O exame voltou. É $doenca.', 'Preciso te contar uma coisa. Eu tenho $doenca.'],
  r: {
    _: [['Quando você soube?', 'Eu vou com você na próxima consulta.'], 'Eu não sei o que falar. Mas eu sei ficar.'],
    D: [['#p Segurou a sua mão antes de você terminar a frase.', 'Estou aqui. Não vou a lugar nenhum.']], S: [['Que dia é a consulta?', 'Eu vou.']], M: [['Não. Não, não, não.', '#Respirou.', 'Tá. O que a gente faz?']],
    P: [['Você não podia ter escolhido uma gripe?', '#p Riu sozinh{o|a}. Depois parou.', 'Desculpa. Eu faço piada quando tenho medo. Eu vou com você.']],
    R: ['Me passa o nome do médico, do remédio e do exame. Vou abrir uma pasta.'], A: [['Eu ia pesquisar na internet.', 'Não vou. Vou ler com você, não antes de você.']],
    mae: ['Se desse, eu passava pra mim. Você sabe disso.'], pai: [['#p {Ele|Ela} consertou a torneira, trocou a lâmpada do corredor e só então falou.', 'A gente vai dar um jeito.'], 'Eu dirijo. Todas as vezes. Não discute.'],
    avo: ['Eu já enterrei três médicos que me deram seis meses. Fica firme.'], irmao: ['A gente dividia até catapora. Divide isso também.'], par: ['A gente divide. Você fica com a parte ruim, eu fico com a fila.'],
    filho: ['Por que você demorou pra me contar? Não precisa responder.', 'Agora quem pergunta se você comeu sou eu. Você comeu?'], amigo: ['Eu levo, eu busco e eu fico na sala de espera lendo revista velha.'],
    ex: ['Você tem alguém pra ir com você? Se não tiver, tem.'], jov: [['Mas você vai ficar bem?', 'Fala que vai.']], kid: ['Dói? Eu te empresto o meu curativo de dinossauro.', 'Se você morrer eu fico de mal.']
  },
  s: { q: ['Tem mais alguma coisa que você não me contou?', 'E o que o médico disse, exatamente?'], o: [
    ['Tenho medo.', { r: ['Eu também. Então já somos <dois|duas>, e em <dois|duas> pesa diferente.', 'Pode ter. Medo não atrapalha tratamento.', ['#Demorou.', 'Eu fico com você até ele cansar.']], b: 6, h: 4 }],
    ['É pouca coisa. Ele nem ligou muito.', { mt: 'sd', r: ['Ah. Que alívio.', 'Tá. Você me assustou.', 'Então por que a sua mão está gelada? Tá. Tá bom.'], b: 1 }, 'mentira'],
    ['Ele disse pra não deixar de viver.', { r: ['Médico bom, esse. Vamos obedecer hoje mesmo.', 'Então vamos tomar um sorvete. É receita.'], b: 4, h: 5 }]
  ] }
});
t('cs', { i: '💒', b: [4, 8],
  d: ['Casei. Eu ainda gosto de falar a palavra.', 'Agora eu sou gente casada. Tenho até opinião sobre panela.'],
  r: {
    _: ['Eu ainda estou digerindo o bolo. E a notícia.', 'Vocês combinam. Até no jeito de brigar pelo garçom.'], D: ['Vocês se olham de um jeito que dá vontade de sair da sala.'], S: ['Bonita festa.', 'Bom.'],
    M: ['Chorei tanto que um garçom me trouxe água. Depois ele sentou e chorou também.'], P: ['Agora é oficial: existe uma testemunha do seu ronco.'], R: ['Vocês conversaram sobre dinheiro? Isso é que é romântico.'],
    A: ['E onde vocês vão passar o Natal? Não precisa responder agora. Mas é aqui.'], mae: ['Eu guardei um guardanapo da festa. Dois. Trouxe uma caixa.'], pai: [['Cuida bem de $par.', '#Assoou o nariz e culpou o ar-condicionado.']],
    avo: ['O segredo é um dos dois ficar surdo. Lá em casa a gente revezava.'], irmao: ['Já posso contar pra $par as coisas que você fez em criança? Tenho uma lista.'], amigo: ['Vou sentir falta de você disponível numa terça-feira.'],
    filho: ['Você estava bonit[o|a]. Não se acostuma com o elogio.'], ex: ['Parabéns. De verdade. Quase de verdade.'], sogro: ['Bem-vind[o|a] à família. A gente não devolve.'], kid: ['Eu joguei as pétalas tudo de uma vez. Era pra ser aos poucos.'], jov: ['A festa foi boa. A dança de vocês, não.']
  }
});
t('nv', { i: '💍', b: [4, 8],
  d: ['Vou casar. Com $par.', 'Fiquei [noivo|noiva]. Olha a aliança.'],
  r: {
    _: ['Já tem data? Eu preciso de três meses pra escolher uma roupa e me arrepender.', 'Que notícia. $Par sabe onde está se metendo?'], D: ['?viva Vem cá. Que notícia mais linda.'], S: ['Já não era sem tempo.'], M: ['Eu entro na frente ou atrás? Eu entro com música?'],
    P: ['Com $par? E $par está sabendo?'], R: ['Lista de convidados primeiro. O amor já está resolvido.'], A: ['E se chover no dia? A gente reza. Mas e se chover?'], mae: ['Posso chamar a Neide? Já chamei a Neide.'], pai: ['Quanto custa? Não fala ainda. Deixa eu sentar.'],
    amigo: ['Eu faço o discurso. Isso não é um pedido.'], irmao: ['Open bar? É só isso que eu quero saber. Parabéns. Open bar?'], avo: ['Então eu vou ter que durar até lá. Marca pra logo.'], filho: ['Tá. Eu vou precisar de uma roupa e de uns dias.'], ex: ['Ah. Que… rápido. Que bom.'], kid: ['Vai ter brigadeiro? Então eu deixo.'], jov: ['Vou ter que usar roupa social? Sério?']
  }
});
t('nm', { i: '💘', b: [3, 7],
  d: ['Estou namorando. O nome é $par.', 'Conheci alguém. $Par.'],
  r: {
    _: ['Olha [ele|ela]! E é gente boa?', 'A sua voz ficou meio tom mais alta quando falou o nome.'], D: ['Que bom ver você assim. Você estava merecendo um bom susto.'], S: ['Traz aqui.'], M: ['Eu vou me apegar, eu me conheço. Não me some com essa pessoa depois.'],
    P: ['$Par já sabe que você dorme de meia?'], R: ['Trabalha com quê? É só uma pergunta.'], A: ['Você manda a localização quando sai? Manda.'], mae: ['Quando vem almoçar? Domingo? Domingo.'], pai: [['Hm.', '#Quis saber o time. Depois ficou quiet{o|a}, e não deu para saber se era bom sinal.']],
    irmao: ['Já contou que você tinha medo de palhaço? Eu conto.'], avo: ['Sabe cozinhar? Não? Então aprende você.'], amigo: ['Então é por isso que você sumiu. Está perdoad[o|a]. Quase.'], filho: ['Tá bom. Só não me pede pra chamar de nada por enquanto.'], ex: ['Que bom. Eu também estou bem. Ninguém perguntou, mas eu estou.'], jov: ['Hmmmmmm.'], kid: ['Vocês beijam na boca? Eca. Quantas vezes?'], chefe: ['Parabéns. O relatório continua para sexta.']
  }
});
t('fm', { i: '💔', g: 1, b: [4, 8], h: 4,
  d: ['Eu e $ex terminamos.', 'Acabou. Eu e $ex.'],
  r: {
    _: ['Você quer falar ou quer xingar? Eu acompanho os dois.', 'Sinto muito. Não vou dizer que é melhor assim. Todo mundo vai dizer.'], D: ['Eu gostava de $ex. Mas eu gosto mais de você.'], S: [['Sinto muito.', 'Quer que eu busque as suas coisas?']], M: ['Eu nunca fui com a cara. Se vocês voltarem, eu não disse isso.'],
    P: ['Quem ficou com a senha do Bobflix? Isso é que importa agora.'], R: ['Troca as senhas hoje. Chora amanhã, com calma.'], A: ['Não fica sozinh[o|a] no domingo. Domingo é o pior.'], mae: ['Agora eu posso falar. Mas não vou. Come.'], pai: [['O mundo é cheio de gente.', '#p Ofereceu metade do pão.']],
    irmao: ['Bloqueio junto com você? Eu bloqueio. Já bloqueei.'], avo: ['Eu chorei três meses por alguém de quem hoje eu não lembro o sobrenome.'], amigo: ['Estou indo aí. Levo sorvete e nenhuma opinião.'], filho: ['A culpa não precisa ser de ninguém. Foi você que me ensinou isso.'], sogro: ['Vocês é que sabem. Mas o seu pote ficou aqui. Vem buscar quando quiser.'], ex: ['Ah. Sinto muito. Eu sei como é. Você sabe que eu sei.'], jov: ['Putz. Quer ver um filme ruim?'], kid: ['Vocês ficaram de mal? É só pedir desculpa. Com o dedinho.']
  },
  s: { q: ['E você, como está?', 'Mas você está bem?'], o: [
    ['Estou ótim[o|a]. Foi melhor assim.', { mt: 'am', r: ['Que bom. Então tá.', 'Tá. Se você está falando.', 'Forte, você.'], b: 1 }, 'mentira'],
    ['Eu durmo no meio da cama e não descanso.', { r: ['Passa. Um dia você vai brigar com alguém por causa de coberta de novo.', 'Põe uns travesseiros. Não resolve, mas ocupa.', 'Vem dormir aqui um dia desses. O sofá é ruim e a companhia é boa.'], b: 5, h: 3 }],
    ['Me deu vontade de cortar o cabelo.', { r: ['Espera duas semanas. O cabelo não tem culpa.', 'Corta. Cabelo cresce, vontade passa.', 'Todo mundo corta. Tem salão que só vive disso.'], b: 3, h: 2 }]
  ] }
});
t('fl', { i: '👶', b: [5, 9],
  d: ['$Bebe nasceu. Eu não durmo desde então.', 'Ainda não acredito que me deixaram sair do hospital com aquilo no colo.'],
  r: {
    _: ['E tem a cara de quem?', '?viva Posso segurar? Eu lavo a mão. Eu lavo as duas.'], D: ['Você já era [pai|mãe] antes. Agora tem testemunha.'], S: ['Tem o seu queixo. Paciência.'], M: ['Eu olhei e vi a família inteira naquele narizinho.'],
    P: ['Nasceu com cara de quem já tem opinião sobre imposto.'], R: ['Dorme quando dormir. Todo mundo fala isso porque é a única coisa que funciona.'], A: ['Está respirando? Eu sei que está. Olha de novo.'],
    mae: ['Agora você vai entender umas coisas. Eu espero.'], pai: ['No dia em que você nasceu, eu bati o carro no estacionamento. Parado.'], avo: ['Eu segurei você assim, com medo de respirar. Agora olha.'], irmao: ['{O tio|A tia} sou eu. Vou ser {o legal|a legal}. Já decidi.'],
    amigo: ['Já tem apelido? Posso dar? Já dei.'], sogro: ['A testa é do nosso lado. O resto a gente vê com o tempo.'], filho: ['É uma graça. Chora muito. Mas é uma graça.'], jov: ['Eu segurei e não respirei por uns quatro minutos.'], kid: ['Dá pra devolver?', 'Não faz nada. Quando que começa a fazer alguma coisa?'], ex: ['Vi a foto. É a sua cara de quando acorda.']
  }
});
t('gv', { i: '🍼', b: [5, 9],
  d: ['Vem criança aí. É sério.', 'Vou ser [pai|mãe].'],
  r: {
    _: ['Pera. Fala de novo.', 'Meu Deus. Que notícia. E o quarto?'], D: ['Fala de novo. Devagar, que eu quero guardar.'], S: ['Opa.'], M: ['Senta. Quem tem que sentar sou eu.'], P: ['Já escolheram o nome? O meu está disponível.'], R: ['Berço se compra usado. Colchão, novo.'],
    A: ['Ninguém carrega peso. Você, eu, ninguém. Ninguém carrega nada.'], mae: ['Eu sabia. Sonhei com peixe.'], pai: ['Vou pintar o quarto. Que quarto? Algum.'], avo: ['Vou desenterrar a caixa do tricô. Que cor? Amarelo, que serve pra tudo.'], irmao: ['Eu vou ser {tio|tia}? Eu não sei nem regar planta.'],
    amigo: ['Acabou o seu domingo. Meus parabéns.'], filho: ['Eu vou ter que dividir o quarto?'], kid: ['Como que entrou aí?'], jov: ['Tá. Eu não vou trocar fralda. Talvez uma.'], chefe: ['Parabéns! Quando é a licença? Parabéns primeiro. Mas quando é?']
  }
});
t('lt', { i: '🕯️', g: 2, b: [5, 10], h: 5,
  d: ['Tenho pensado muito $emmorto.', 'Sonhei com $morto.', '?gente Hoje eu quase liguei para $morto.', '?bicho Ainda fecho o portão correndo, para $morto não fugir.'],
  r: {
    _: ['Me conta uma história. Qualquer uma.', 'Eu não sei o que dizer. Então vou só ficar.', 'O que você ia falar, se atendesse?'], D: ['Que bom que sonhou. É um jeito de visitar.'], S: ['Faz falta.'], M: ['Tem saudade que acorda antes da gente e já passa o café.'], R: ['Separa uma foto boa. Uma só. As outras ficam na caixa até você querer.'], A: ['Você está comendo? Luto dá uma fome que não parece fome.'],
    junto: ['Achei uma lista de mercado com a letra $dele. Não consigo jogar fora. Tem “alho” e dois riscos.', 'Outro dia eu ri de uma coisa e virei pra contar. A cadeira estava vazia.', 'Quem vai reclamar do sal agora? Vou ter que reclamar eu.', 'Ninguém mudou a mensagem da caixa postal. Eu ligo de vez em quando.'],
    mae: ['Eu falo com $ele lavando a louça. Não responde. Antes também não respondia.'], pai: [['#Demorou.', 'Eu também.']], avo: ['Quando a gente fica velho, a agenda vira um cemitério com telefone.'], irmao: ['Só a gente lembra de umas coisas agora. Se você esquecer, eu fico sozinh{o|a} com elas.'],
    par: ['Fala o nome. Pode falar o nome aqui em casa.'], filho: ['Eu nunca te vi chorar. Pode, viu?'], amigo: ['Eu fico até você dormir. Se você não dormir, eu fico até ficar chato.'],
    bicho: ['Ainda tem pelo no sofá. Não limpa. Limpa quando der.', 'Bicho não deixa testamento. Deixa pelo.', 'Quem não tem não entende. Eu entendo.'], jov: ['Eu apaguei sem querer a última mensagem que $ele me mandou. Nunca contei pra ninguém.'], kid: ['Se a gente gritar bem alto, escuta?', 'Tem banheiro no céu?', 'Eu guardei um pedaço do meu bolo pra $ele. Aí eu comi.']
  }
});
t('md', { i: '🧭', b: [3, 7],
  d: ['Ainda erro o caminho de casa. Mas já erro com confiança.', 'Aqui é tudo diferente. Até o barulho da chuva.'],
  r: {
    _: ['E a comida? Fala da comida.', 'Já tem uma padaria sua? Só é casa depois da padaria.'], D: ['Quando bate a saudade, você faz o quê?'], S: ['Volta quando?'], M: ['Você foi pra longe e levou a minha paciência na mala.'], P: ['Já aprendeu a reclamar do jeito daí?'], R: ['Transferiu o título? O endereço do banco? Começa pelo banco.'],
    A: ['Tem vizinho? Sabe o nome? Decora o nome.'], mae: ['Eu deixo a sua cadeira no lugar. Ninguém senta. Só a roupa passada.'], pai: ['Aqui está igual. O portão continua emperrando.'], avo: ['É longe? Quantas horas? De ônibus?'], irmao: ['Não mexi em nada seu. Só usei tudo.'], amigo: ['O seu nome continua na lista do churrasco. Ninguém tira.'], filho: ['Manda foto da rua. Não a bonita. A de casa.'], jov: ['Aí tem gente da minha idade ou só gente?'], kid: ['Aí também tem céu?']
  }
});
t('fa', { i: '⭐', b: [2, 5],
  d: ['Me pediram uma foto no mercado. Eu estava com um pepino na mão.', 'Um desconhecido gritou o meu nome do outro lado da rua. Eu acenei para um poste.'],
  r: {
    _: ['E você sorriu? Tem que sorrir.', 'Eu nunca sei se conto que te conheço ou se finjo costume.'], D: ['Pra mim você continua com medo de lagartixa.'], S: ['Não mudou nada. Ainda bem.'], M: ['Eu falo que te conheço e ninguém acredita. Vou andar com provas.'], P: ['Me dá um autógrafo? É pra eu vender.'], R: ['Contrata alguém pra ler os comentários. Você, não lê.'], A: ['Fecha a cortina. Abre a cortina pra quê?'],
    mae: ['Eu recortei a foto. Saiu com o olho fechado, mas recortei.'], pai: ['O moço da oficina me deu desconto por sua causa. Continua assim.'], irmao: ['Eu dei uma entrevista. Falei do dia em que você ficou pres[o|a] no portão.'], filho: ['Me perguntam como você é em casa. Eu digo que ronca.'], amigo: ['Eu te conheci quando você dividia salgadinho. Guardo isso como argumento.'], avo: ['Vi você na televisão. Estava muito escuro. Acende a luz da próxima vez.'], kid: ['Você é famos[o|a]? Mais que o homem do sorvete?'], jov: ['Meus amigos querem te conhecer. Eu falei que não. Vai que você faz piada.']
  }
});
t('pz', { i: '🔓', g: 1, b: [5, 9], h: 4,
  d: ['Eu saí. Ainda estranho porta que abre.', 'Faz pouco tempo que eu saí. Ainda acordo na hora da contagem.'],
  r: {
    _: ['Você quer falar de lá ou de qualquer outra coisa?', 'Eu não sabia se perguntava. Pergunto?'], D: ['O seu lugar ficou guardado.'], S: ['Bem-vind[o|a] de volta.'], M: ['Eu risquei os dias no calendário da farmácia.'], P: ['Não perdeu muita coisa. O pão aumentou e a novela acabou mal.'], R: ['Documento, trabalho, dentista. Nessa ordem. Eu ajudo.'], A: ['Dorme de luz acesa, se quiser. Ninguém vai reparar.'],
    mae: [['#p Pôs três pratos na sua frente, um depois do outro.', 'Come.']], pai: ['Eu não vou falar nada. Hoje eu não vou falar nada.'], irmao: ['Eu briguei com dois por sua causa. Um deles tinha razão.'], amigo: ['O mundo mudou, mas pra pior. Você pega o ritmo rápido.'], filho: ['Você perdeu umas coisas. Eu anotei.'], par: ['Eu não mexi no seu lado do armário. Nem abri.'], avo: ['Eu pedi pra não morrer antes. Deu certo.'], kid: ['Agora você pode ir na minha festa? A que já foi?'], jov: ['Eu falei na escola que você estava viajando. Todo mundo sabia.']
  }
});
t('so', { i: '🌧️', g: 2, b: [5, 10], h: 7,
  d: ['Não ando muito bem.', 'Eu ando triste e não sei direito por quê.', 'Faz tempo que nada tem muita graça.'],
  r: {
    _: [['Eu não vou tentar consertar.', 'Só vou ficar aqui.'], 'Obrigad{o|a} por me falar. Deve ter pesado.'], D: ['?viva Vem cá. Não precisa explicar.'], S: [['Hm.', '#p Chegou a cadeira mais perto.']], M: ['?viva Por que você não me disse antes? Não responde. Vem cá.'], P: [['Quer uma piada ruim ou um silêncio bom?', 'Tenho estoque dos dois.']],
    R: ['Tem gente que estudou pra ouvir isso. Eu marco, eu levo e espero lá fora.'], A: ['Não fica sozinh[o|a] hoje. Por favor. Eu faço um macarrão.'], mae: ['Eu reparei. Faz três semanas que você diz “tudo bem” rápido demais.'], pai: [['#Procurou uma palavra. Não achou. Ficou.', 'Quer dar uma volta de carro?']], avo: ['Já fiquei assim também. Passou devagar, mas passou inteiro.'],
    irmao: ['Quando a gente era criança você ficava quiet[o|a] desse mesmo jeito. Eu lembro.'], par: ['Eu não preciso entender pra ficar do seu lado.'], filho: ['Você sempre me perguntou se eu estava bem. Ninguém te perguntava, né?'], amigo: ['Estou indo aí. Não arruma a casa.'], ex: ['Você ainda faz aquilo de sumir quando está mal. Que bom que hoje não fez.'],
    jov: [['Nossa.', 'Quer ver um vídeo de um ganso?', '#O ganso ajudou.']], kid: ['Quer segurar o meu boneco? Pode ficar com ele até amanhã.']
  },
  s: { q: ['Posso te perguntar de novo amanhã?', 'Você está dormindo? Está comendo?'], o: [
    ['Pode. Pergunta mesmo.', { r: ['Combinado. Nem que seja só um pontinho de mensagem.', 'Vou perguntar até você enjoar.', ['Tá.', '#Perguntou. No outro dia também.']], b: 5, h: 5 }],
    ['Já estou melhor. Esquece que eu falei.', { mt: 'fe', r: ['Esquecer eu não esqueço. Mas tá.', 'Tá bom. Qualquer coisa, eu estou aqui.', 'Que bom. Então tá.'], b: 1 }, 'mentira'],
    ['Só de falar já aliviou.', { r: ['Falar é barato e a gente economiza justo nisso.', 'Então fala mais. Eu não tenho hora.', 'Comigo também funciona. Eu falo com a geladeira.'], b: 4, h: 6 }]
  ] }
});
t('fz', { i: '☀️', b: [2, 5], h: 2,
  d: ['Estou feliz. Só isso. Não aconteceu nada.', 'Hoje eu acordei bem e fiquei desconfiad[o|a].'],
  r: {
    _: ['Isso é raro. Aproveita sem chamar atenção.', 'Que bom. Me passa um pouco.'], D: ['Então fica quietinh[o|a] aí dentro disso.'], S: ['Dá pra ver.'], M: ['Ai, que inveja boa. Conta como faz.'], P: ['Cuidado, que daqui a pouco cobram imposto.'], R: ['Anota o que você fez esta semana. É receita.'], A: ['Que bom. Eu não vou falar nada, pra não estragar.'],
    mae: ['Quando você era pequen[o|a], assobiava quando estava assim. Assobiou hoje?'], avo: ['Felicidade é quando ninguém está no hospital e tem pão.'], par: ['Você cantou no banho. Desafinado. Foi o melhor barulho da semana.'], filho: ['É bom te ver assim. Você está até apagando menos luz.'], kid: ['Eu também! Vamos pular?'], jov: ['Que bom. Aproveitando que você está feliz: posso ir num show?'], pai: ['Então está tudo certo. Mais ninguém precisa mexer em nada.']
  }
});
t('vz', { i: '🧓', b: [3, 6],
  d: ['Fui pegar uma coisa na cozinha e voltei com outra.', 'O meu joelho agora prevê chuva. Acerta mais que o jornal.', 'Me cederam o lugar no ônibus. Eu olhei para trás, procurando quem era.'],
  r: {
    _: ['Está todo mundo assim. Eu também, e olha que eu durmo.', 'Isso é charme. Assume.'], D: ['Pra mim você tem a mesma cara. Só está mais escrita.'], S: ['Acontece.'], M: ['Não fala isso. Você vai enterrar todo mundo.'], P: ['Eu fui pegar uma coisa no ano passado e ainda não voltei.'], R: ['Anota num papel. E num outro papel, onde deixou o primeiro.'], A: ['Foi ao médico? Escreveu o endereço no bolso?'],
    filho: ['Eu faço isso também. É hereditário, então a culpa é sua.'], neto: ['[Vô|Vó], você está ótim[o|a]. O celular estava na sua mão, mas está ótim[o|a].'], amigo: ['Antigamente a gente falava de festa. Hoje, de colesterol. A resenha é a mesma.'], par: ['Eu te conto onde estão os óculos se você me contar onde está a chave.'], irmao: ['Você sempre foi assim. Agora tem desculpa.'], jov: ['Quer que eu ponha o alarme no seu celular? De quê? De tudo.'], kid: ['Quando eu ficar velh{o|a} eu também posso esquecer o banho?']
  }
});
t('pt', { i: '🐾', b: [2, 5], h: 1,
  d: ['$Pet me olhou hoje como se eu devesse dinheiro.', '$Pet dorme no meio da cama. Eu durmo onde sobra.'],
  r: {
    _: ['E você deve?', 'Bicho sabe das coisas. Só não conta.'], D: ['É amor. Do jeito que bicho ama: em horário de refeição.'], S: ['Dá comida.'], M: ['Um dia eles vão tomar conta de tudo. Eu acho até bom.'], P: ['Deve mesmo. Você viu o preço da ração?'], R: ['Ou educa, ou aceita. Mas escolhe um.'], A: ['A vacina está em dia? A sua e a de $pet.'], mae: ['Você também fazia essa cara. Na frente da geladeira.'], pai: [['Bicho dentro de casa, eu era contra.', '#Isso foi dito guardando um pedaço de queijo no guardanapo para $pet.']], avo: ['Conversa com bicho. Eu conversava com uma galinha. Ouvia melhor que muita gente.'], amigo: ['O meu me ignora de um jeito que eu respeito.'], kid: ['Eu posso dar um beijo no focinho?'], jov: ['Manda foto.']
  }
});
t('cr', { i: '🔑', b: [3, 6],
  d: ['Comprei $coisa.', 'Adivinha o que eu comprei. $Coisa.'],
  r: {
    _: ['Olha isso. Agora é cuidar.', 'Parabéns. Quantas prestações? Não precisa responder.'], D: ['Você queria isso faz tanto tempo. Eu lembro.'], S: ['À vista?', 'Bonito.'], M: ['Passou um filme na minha cabeça. Você pequen[o|a], sem nada, e agora isso.'], P: ['Já posso pedir emprestado ou espero uma semana?'], R: ['Tem seguro? Antes da foto, o seguro.'], A: ['Olhou se tem goteira? Se faz barulho? Se alguém morreu lá?'], mae: ['Vou levar sal grosso e um vasinho de arruda. Os dois.'], pai: [['Deixa eu ver.', '#Deu uma volta inteira em torno, com as mãos para trás, e bateu duas vezes com o nó do dedo.']], irmao: ['Eu vi primeiro que a gente ia ser rico. Eu, no caso, estou esperando.'], amigo: ['Isso pede inauguração. Eu levo o gelo.'], avo: ['No nosso tempo era uma bicicleta, e éramos sete.'], kid: ['Posso apertar todos os botões?'], jov: ['Posso levar os meus amigos pra ver?']
  }
});
t('e1', { i: '📗', b: [2, 5],
  d: ['Tirei $nota em matemática.', 'A professora pôs uma estrela na minha prova.'],
  r: {
    _: ['Parabéns! E as outras matérias?', 'Muito bem. Continua.'], D: ['Eu nem precisava da nota pra saber.'], S: ['Boa.'], M: ['Que orgulho. Guarda essa prova pra vida inteira.'], P: ['Copiou de quem?'], R: ['Agora mantém. Subir é fácil, difícil é não descer.'], A: ['Você dormiu ou ficou estudando até tarde?'], mae: ['Vou pôr na geladeira. Do lado da conta de luz, que é pra inspirar.'], pai: ['Valia dez? Então muito bem.'], avo: ['Puxou a mim. Eu não estudei, mas puxou a mim.'], irmao: ['Puxa-saco.'], amigo: ['Me passa o resumo. O resumo do resumo.'], jov: ['Nerd. Me ensina?'], kid: ['Eu também sei conta. Quer ver? Vinte.']
  }
});
t('e2', { i: '📕', g: 1, b: [2, 6], h: 2,
  d: ['Fui mal na prova. Bem mal.', 'Tirei $nota em matemática. Não é piada.'],
  r: {
    _: ['Uma prova é uma prova. Vamos ver a próxima.', 'Acontece. Mas acontece menos se estudar.'], D: ['Isso não mede o tamanho de ninguém.'], S: ['Estudou?'], M: ['O que a gente vai fazer da sua vida? Brincadeira. Mais ou menos.'], P: ['Pelo menos acertou o nome.'], R: ['Que parte você não entendeu? Traz o caderno.'], A: ['A professora falou alguma coisa? Ela chamou? Ela vai chamar?'],
    mae: [['Tá.', '#Respirou fundo pelo nariz. Você conhece esse nariz.', 'Vamos ver isso <juntos|juntas>.']], pai: ['Eu repeti a sexta série. Não espalha.'], avo: ['Nota não enche barriga. Quer bolo?'], irmao: ['Esconde embaixo do tapete do banheiro. Comigo durou até dezembro.'], amigo: ['Eu também. Vamos fundar um sindicato.'], jov: ['Eu tirei menos. Fica tranquil[o|a].'], kid: ['Eu nunca tirei nota ruim. Eu nunca tirei nota.']
  },
  s: { q: ['E o que aconteceu?', 'Por que você acha que foi mal?'], o: [
    ['Eu não estudei.', { r: ['Pelo menos é sincer[o|a]. Já é uma matéria.', 'Obrigad{o|a} por não inventar uma doença.', 'Então o problema tem conserto.'], b: 3 }],
    ['A prova veio com coisa que ele não deu.', { mt: 'es', r: ['Sei.', 'Hum. Que professor, hein.', 'Toda prova, essa coincidência.'], b: 0 }, 'mentira'],
    ['Eu não consigo entender. Mesmo tentando.', { r: ['Então a gente procura outro jeito de explicar. Existe mais de um.', 'Isso acontece com gente muito inteligente. Eu vi na TV.', 'Que bom que você falou. Amanhã a gente começa do começo.'], b: 6, h: 4 }]
  ] }
});
t('fc', { i: '🎓', b: [2, 5],
  d: ['A faculdade está me engolindo.', 'Entreguei o trabalho às 23h59. O sistema fechava às 23h58.'],
  r: {
    _: ['Uma matéria de cada vez. Ou duas, se você for jovem. Você é jovem.', 'Isso passa. Depois vem o trabalho, que não passa.'], D: ['Você está indo longe. Até cansad[o|a] você está indo.'], S: ['Aguenta.'], M: ['Eles querem acabar com você. Eu sinto daqui.'], P: ['É por isso que o meu diploma é da vida. Ela também não corrige direito.'], R: ['Faz um calendário na parede. Parede não trava.'], A: ['Você está almoçando ou está comendo coxinha? Coxinha não é almoço.'], mae: ['Vou mandar marmita congelada. Oito. Com etiqueta.'], pai: ['Falta muito? Não estou apressando. Falta muito?'], avo: ['Estuda bastante, que aí você ensina a gente a mexer no controle.'], irmao: ['Era só ter escolhido um curso com menos letra.'], amigo: ['Tranca essa, faz aquela, passa na outra. Eu tenho um método. Estou no nono ano.'], filho: ['Vai dar certo, [pai|mãe]. Quer que eu te passe um resumo?'], jov: ['Ainda dá tempo de eu não querer isso.'], kid: ['Faculdade tem recreio?']
  }
});

// ======================================================================
// ASSUNTOS DELA
// ======================================================================
t('bm', { i: '💬', b: [2, 6],
  d: ['E você? Está bem mesmo?', 'E você, como é que está? Sem o “tudo bem”.'],
  r: {
    _: ['Estou indo. Uns dias eu vou, outros eu sou levad{o|a}.', 'Ninguém me perguntava isso desde o Natal.', 'Dormi mal, comi bem. Dá empate.', 'Melhor do que na semana passada. A semana passada não conta.'], D: ['Estou. Você perguntando assim, fico melhor.', 'Hoje, sim. Ontem eu chorei com uma propaganda de margarina.'], S: [['Estou.', '#Pensou.', 'Estou, sim.']], M: ['Quer a versão curta ou a verdade?', 'Eu carrego esta família nas costas. As costas mandaram lembrança.'], P: ['Na medida do impossível.', 'Estou ótim{o|a}. Quem está mal é o resto.'], R: ['Tudo em ordem. O que não está em ordem está anotado.'], A: ['Por quê? Estou com cara de quê?', 'Estou preocupad{o|a}, mas é de nascença.'],
    mae: ['Eu fico bem quando vocês estão bem. Então, mais ou menos.'], pai: ['Tudo funcionando. Uma peça ou outra fazendo barulho.'], avo: ['Acordei, mexi os dois pés e os dois responderam. Está ótimo.'], irmao: ['Desde quando você pergunta? Estou bem. Obrigad{o|a}.'], par: ['Cansad{o|a}. Mas do seu lado, que é onde cansar é melhor.'], filho: ['Estou bem, [pai|mãe]. Juro. Pode parar de olhar assim.'], amigo: ['Bem é uma palavra forte. Estou presente.'], sogro: ['Vou levando. Você é [o primeiro|a primeira] que pergunta hoje.'], ex: ['Estou. Demorou, mas estou.'], colega: ['São nove da manhã. Eu respondo depois do café.'], jov: ['Tô.', 'Normal.'], chefe: ['Eu? Bem. Por quê, estão falando alguma coisa?']
  }
});
t('tb', { i: '🧰', b: [2, 5],
  d: ['E o trabalho, como está?', 'Como anda lá no serviço?'],
  r: {
    _: ['Igual. Trocaram a cafeteira. Foi o acontecimento do ano.', 'Tem um rapaz novo que diz “sinergia”. A gente está lidando.', 'Ser $pjob é isto: explicar a mesma coisa para pessoas diferentes.'], D: ['Cansa. Mas ontem uma pessoa me agradeceu, e rendeu a semana.'], S: ['Paga as contas.'], M: ['Se eu contar o que aconteceu na quinta você não acredita. Vou contar.'], P: ['Estão pensando em me promover. Quer dizer, eu estou. Eles eu não sei.'], R: ['Tenho uma planilha com os dias que faltam pra eu me aposentar. Ela tem um gráfico.'], A: ['Estão falando em corte. Falam em corte desde que eu entrei.'],
    pai: ['Chega uma hora em que o melhor do trabalho é o caminho. Eu gosto do caminho.'], mae: ['Cansativo. Mas eu tenho uma gaveta com biscoito, e ninguém sabe.'], par: ['Se eu falar, eu trago ele pra cá. Vamos falar de outra coisa.'], filho: ['É puxado. Agora eu entendo por que você chegava e ficava um tempo no portão.'], irmao: ['Trabalho? Eu achei que era um teste de paciência com vale-transporte.'], amigo: ['A nossa amizade dura justamente porque a gente não fala disso.', 'Mudaram o meu cargo pra um nome em inglês. O salário continua em português.']
  }
});
t('ds', { i: '📄', g: 1, b: [3, 7],
  d: ['E a procura por emprego?', 'Apareceu alguma coisa de trabalho?'],
  r: {
    _: ['Mandei trinta currículos. Um respondeu. Era pra dizer que recebeu.'], D: ['Tem dia que eu acordo cedo só pra ter de onde sair. Obrigad{o|a} por perguntar.'], S: ['Indo.'], M: ['Me perguntaram onde eu me vejo em cinco anos. Eu me vejo velh{o|a}.'], P: ['Fiz entrevista com um robô. Acho que ele gostou de mim.'], R: ['Tenho duas marcadas e um plano C. O plano C é bolo de pote.'], A: ['E se ninguém chamar? Vai que ninguém chama.'], filho: ['Não apareceu nada, [pai|mãe]. Eu te falo quando aparecer. Eu prometo.'], irmao: ['Estou esperando uma ligação há três semanas. Eu atendo até propaganda.'], amigo: ['Vaga júnior, exigem dez anos de experiência e um milagre.']
  },
  s: { q: ['Você acha que eu estou fazendo alguma coisa errada?'], o: [
    ['Não. Está difícil pra todo mundo.', { r: ['Obrigad{o|a}. Eu precisava ouvir isso de alguém que não é um site.', 'É. Eu sei. Mas fala de novo.'], b: 5 }],
    ['Quer que eu olhe o seu currículo?', { fv: 'cv', r: ['Quer? Está em anexo desde março.', ['Quero.', '#Vocês tiraram “proatividade” e puseram uma coisa verdadeira.']], b: 6 }],
    ['Precisa se esforçar mais.', { r: ['Ah. Tá.', ['Hum.', '#Mudou de assunto. Você também notou.']], b: -5 }]
  ] }
});
t('sd', { i: '❤️‍🩹', g: 1, b: [3, 7],
  d: ['E a saúde? Foi ao médico?', 'E esse corpo aí, como anda?'],
  r: {
    _: ['Fui. Falou pra eu caminhar. Eu caminhei até o ponto.'], D: ['Ah, eu não quero dar trabalho.'], S: ['Estou bem.'], M: ['O médico me olhou com uma cara. Eu conheço cara de médico.'], P: ['Estou ótim{o|a}. Quem está mal é o exame.'], R: ['Pressão boa, açúcar alto, joelho em greve. Tenho tudo numa tabela.'], A: ['Marquei sete especialistas. Descobri um que eu nem sabia que existia.'],
    mae: ['Estou ótima. Quem foi que te contou?'], pai: ['Se melhorar, estraga.'], avo: ['Médico novo. Muito novo. Perguntei se a mãe dele sabia que ele estava ali.'], irmao: ['O médico disse “na sua idade”. Eu não ouvi mais nada depois.'], amigo: ['Comecei uma dieta. O cardápio é tristeza com chia.'], par: ['Estou bem. Só não me faz subir escada conversando.']
  },
  s: { q: [''], o: [
    ['Promete que vai fazer os exames?', { px: 1, r: ['Prometo. Semana que vem.', ['Prometo, prometo.', '#Cruzou os dedos atrás das costas. Dava para ver no espelho.'], 'Tá. Prometo. Você é pior que a minha mãe.'], b: 3 }, 'promessa'],
    ['Eu vou com você. Marca.', { hea: 6, fv: 'md', r: [['Marquei.', '#Você foi. {Ele|Ela} contou pra médica que você insistiu, com orgulho.'], ['Não precisa.', '#Precisava. Na sala de espera, {ele|ela} segurou a sua blusa pela ponta.']], b: 8 }],
    ['Você está com uma cara boa.', { r: ['É a luz.', 'Cara boa eu sempre tive. É daqui pra baixo que complica.', 'Obrigad{o|a}. Eu passei creme.'], b: 3 }]
  ] }
});
t('vi', { i: '🪑', g: 2, b: [6, 11],
  d: ['E você, como está nessa casa?', 'Como é que ficam as noites?'],
  r: {
    _: [['A casa ficou com barulho de casa.', 'Geladeira, relógio, eu.']], D: ['Eu ainda durmo do meu lado da cama. O outro fica arrumado.'], S: ['Vai indo.'], M: ['Eu xinguei a foto ontem. Depois pedi desculpa pra foto.'], P: ['Agora o controle remoto é meu. Eu preferia brigar por ele.'], R: ['Dei as roupas. Fiquei com o relógio. Não funciona, mas acerta duas vezes por dia.'], A: ['De noite eu confiro a porta três vezes. Antes a gente dividia.'],
    mae: ['Ainda cozinho pra dois. O congelador está cheio de jantar que ninguém veio comer.'], pai: ['Eu não sabia onde ficava o abridor de lata. Esse tempo todo naquela cozinha e eu não sabia.'], avo: ['Eu ponho as duas xícaras. A outra não tem culpa.']
  },
  s: { q: [''], o: [
    ['Quer que eu durma aqui hoje?', { fv: 'dm', r: ['Quero. Vou pôr lençol. Já está posto.', ['Não precisa.', '#Mas já estava com o travesseiro na mão.']], b: 7 }],
    ['Me conta uma briga de vocês.', { r: ['Ih, tem uma boa. Foi por causa de um guarda-chuva. Durou nove dias e choveu em oito.', 'Teve a do mapa. Eu disse direita. Fomos parar num velório de gente que a gente não conhecia. Tinha empada.'], b: 7 }],
    ['Você já pensou em sair mais?', { r: ['Penso. Aí eu ponho o sapato e penso de novo, sentad{o|a}.', 'Entrei num grupo de dança. Danço mal. Todo mundo dança mal, é uma beleza.'], b: 5 }]
  ] }
});
t('kf', { i: '📚', b: [2, 6],
  d: ['E a faculdade?', 'Como está o curso?'],
  r: {
    _: ['$Curso é legal. Difícil é explicar no almoço de domingo.', 'Tem uma matéria em que ninguém passa. Acho que nem o professor.'], D: ['Estou gostando, [pai|mãe]. Às vezes eu queria que você estivesse na carteira do lado.'], S: ['Normal.'], M: ['Vou trancar. Não vou. Mas falar ajuda.'], P: ['Aprendi que café é refeição.'], R: ['Falta pouco e um milagre. O milagre eu já protocolei.'], A: ['Todo mundo já sabe o que quer da vida. Todo mundo fala isso com a mesma cara de medo.']
  },
  s: { q: ['Você ia ficar chatead[o|a] se eu mudasse de ideia?'], o: [
    ['Não. A vida é sua.', { r: [['#Soltou o ar que estava prendendo.', 'Obrigad{o|a}. Eu nem vou mudar. Só precisava saber.'], 'Fala isso de novo e grava, que eu vou precisar.'], b: 9 }],
    ['Termina primeiro. Depois a gente conversa.', { r: ['Eu sabia que você ia falar isso. Tá. Eu termino.', 'Justo. Chato, mas justo.'], b: 1 }],
    ['Eu mudei de ideia muitas vezes.', { r: ['Sério? Você nunca fala disso. Fala.', 'Você? Com essa cara de quem nasceu pront[o|a]?'], b: 7 }]
  ] }
});
t('in', { i: '🧸', fixo: 1, b: [3, 7], h: 2,
  d: ['Como eu era quando era pequen[o|a]?', 'Eu dei muito trabalho?', 'Me conta uma coisa minha de criança.'],
  r: {
    _: ['Curios[o|a]. Você abriu um rádio pra ver quem estava lá dentro.'], pal: ['A sua primeira palavra foi “$pal”. Eu esperava outra. Mas foi essa, e eu anotei.'], fest: ['No seu aniversário de um ano, o tema era $tema. Você chorou até a hora do bolo. Depois chorou no bolo.'],
    D: ['Você ria dormindo. Eu ficava na porta, vendo.'], S: ['Dava trabalho. Valeu.'], M: ['Você quase me matou de susto umas quarenta vezes. Eu contei.'], P: ['Era feinh[o|a]. Depois melhorou. Depois a gente acostumou.'], R: ['Desmontava tudo. O ventilador nunca mais foi o mesmo.'], A: ['Eu conferia a sua respiração com um espelhinho. Toda noite. Até os quatro anos.'],
    mae: ['Dormia com a mão no meu cabelo. Se eu saía, acordava. Se eu ficava, ficava careca.', 'Mordia gente. Só gente que merecia.', 'Você se escondia sempre atrás da mesma cortina, com o pé de fora. A gente procurava pela casa inteira.'],
    pai: ['Você só dormia no carro. Eu dei a volta no quarteirão de madrugada por uns oito meses. Conheço cada buraco.', 'Você segurava o meu dedo pra atravessar a rua. Um dedo só. Dava conta.', 'Uma vez você me esperou acordad[o|a] até uma da manhã pra me mostrar um tatu-bola.'],
    avo: ['Teimos[o|a] e com o pé gelado. Igualzinh[o|a] ao resto.', 'Você pedia pra lamber a colher do bolo e depois pedia o bolo. Estratégia boa.'], irmao: ['Chat[o|a]. Mas era [o meu chato|a minha chata].', 'Você contava tudo pra mãe. Tudo. Até coisa que eu ainda não tinha feito.'], tio: ['Você vomitou em mim numa festa. Eu estava de branco.', 'Você me chamou de “{moço|moça}” até os seis anos. Eu te vi nascer.']
  }
});
t('ti', { i: '📻', b: [3, 6],
  d: ['Como era a vida quando %S tinha a minha idade?', 'O que %S fazia em $anodela?'],
  r: {
    _: ['Em $anodela eu achava que já era tarde pra tudo. Era cedo.', 'Com a sua idade eu já tinha… deixa eu ver… sono.'], D: ['Em $anodela eu conhecia muita gente que eu não vejo mais. Eu devia ter ligado.'], S: ['Mais barata.'], M: ['Em $anodela eu chorei num banheiro de rodoviária. Um dia eu te conto por quê.'], P: ['Em $anodela eu tinha cintura. Vamos mudar de assunto.'], R: ['Em $anodela eu guardava dinheiro numa lata de biscoito. Rendia a mesma coisa que o banco.'], A: ['Em $anodela eu já me preocupava com vocês. Vocês nem existiam.'],
    avo: ['Em $anodela, a gente ligava para uma pessoa e ela atendia.', 'Em $anodela eu dancei até o salto quebrar. Dancei mais um pouco, mancando.'], mae: ['Em $anodela eu queria morar sozinha com um gato. Olha no que deu.'], pai: ['Em $anodela eu tinha um plano. Aí veio a vida, que não tinha lido o plano.'], sogro: ['Em $anodela eu era bem parecid{o|a} com você. Não fala isso pra ninguém.']
  }
});
t('cv', { i: '💞', fixo: 1, b: [3, 6],
  d: ['Como foi que você conheceu $outro?', 'E você e $outro, como começou?'],
  r: {
    _: ['Na fila do banco. Me deixou passar na frente. Nunca mais deixou.', 'Pisou no meu pé num baile e disse que a culpa era do pé.', 'Num ponto de ônibus. O ônibus não veio.', 'Eu fui terminar com outra pessoa e errei de mesa.', 'Num velório. Os dois estavam perto do café. Não conta isso no Natal.', 'Era uma excursão. O guia se perdeu, o grupo se perdeu, e a gente ficou.', 'Me vendeu uma rifa. Eu nunca soube do prêmio.', 'No dentista. Eu estava com metade da boca dormente e fui charmos{o|a} com a outra metade.']
  }
});
t('ar', { i: '🌫️', g: 1, fixo: 1, b: [4, 8],
  d: ['Tem alguma coisa de que você se arrepende?', 'Se desse pra voltar num dia, qual você escolhia?'],
  r: {
    _: ['Não ter aprendido a nadar. E ter dito a vida toda que eu não gostava de água.', 'Vendi um terreno por preço de geladeira. Hoje é um shopping. Eu passo lá de vez em quando, pra me castigar.', 'Ter esperado visita pra usar a louça boa. A visita morreu. A louça está inteira.', 'De economizar elogio. Pra quê? Não dava pra levar.', 'Não ter ligado de volta. Só isso. Não ter ligado de volta.', 'De nunca ter ido embora de uma festa na hora certa. E de uma, de ter ido.', 'De ter rido de uma pessoa na escola. Eu lembro da cara dela melhor que da minha.', 'Ter queimado umas cartas. Na hora parecia uma cena bonita.', 'De ter dito “depois a gente vê”. Eu disse isso pra muita gente.', 'De não ter ido ao enterro de um amigo porque tinha uma reunião. Não lembro nem da reunião.'],
    cria: ['De ter ido trabalhar no dia em que você andou pela primeira vez. Me contaram por telefone.']
  }
});

// ======================================================================
// ENTRE VOCÊS
// ======================================================================
t('am', { i: '❤️', b: [5, 9], h: 3, m: 'am',
  d: ['Eu te amo, viu?', 'Eu te amo. Pronto, falei.'],
  r: {
    _: ['Eu também. Olha a gente.'], D: ['Eu também. Muito. Fala mais vezes.'], S: [['#Silêncio.', 'Tá.', '#Ficou vermelh{o|a} até a orelha.']], M: ['O que foi? Você está doente? Vai viajar?'], P: ['Quanto você quer?'], R: ['Eu sei. Já comeu?'], A: ['Por quê? O que aconteceu? Fala a verdade.'],
    mae: ['Eu te amo desde antes de você ter rosto.'], pai: [['Opa.', '#p Deu dois tapinhas nas suas costas. Depois um terceiro, que não estava combinado.'], ['É.', 'Digo o mesmo.']], avo: ['Eu também, [meu filho|minha filha]. Pega um bombom ali.'], irmao: [['Credo.', 'Eu também. Não conta pra ninguém.']], par: ['Eu te amo. E a toalha molhada continua em cima da cama.', 'Eu também. Desde aquele dia. Você sabe qual.'], filho: [['Tá, [pai|mãe].', '#Já na porta:', 'Também.'], 'Eu também, [pai|mãe]. Mesmo quando eu não atendo.'], neto: ['Eu também, [vô|vó]. Muitão.'], amigo: ['Bebeu?', ['Eu também, idiota.', '#Abraço com três tapas nas costas, para disfarçar.']],
    jov: [['kkkkk para', 'tb']], kid: ['Eu te amo até a lua. Ida e volta. De ônibus.', 'Eu te amo mais que macarrão. E olha que eu amo macarrão.']
  }
});
t('br', { i: '🕊️', g: 1, b: [7, 13], h: 3, paz: 1,
  d: ['Desculpa por aquele dia.', 'Eu passei do ponto com você. Desculpa.'],
  r: {
    _: ['Tudo bem. Eu também não fui sant{o|a}.', 'Obrigad{o|a} por falar primeiro. Eu não ia conseguir.'], D: ['Eu já tinha desculpado. Só estava esperando você.'], S: [['Tá.', '#Era um “tá” dos bons.']], M: ['Eu ensaiei essa briga no chuveiro. Você acabou de estragar a minha melhor fala.'], P: ['Aceito. Mas vou usar isso contra você por uns dez anos.'], R: ['Desculpo. Agora me diz o que a gente faz diferente.'], A: ['Eu achei que você nunca mais ia falar comigo. Eu já tinha separado as suas coisas numa sacola.'],
    mae: ['Já esqueci. Foi na terça, às quatro e dez da tarde. Mas já esqueci.'], pai: ['Eu também falei o que não devia.'], avo: ['Na minha idade a gente não guarda raiva. Não cabe na bolsa.'], irmao: ['Tá. Mas o controle é meu.'], par: ['Eu também. Vem dormir.', 'Eu também. Eu já nem lembro como começou. Foi o balde?'], filho: ['Tá, [pai|mãe]. Eu também gritei.', ['#Demorou para responder.', 'Obrigad{o|a} por pedir. Você nunca pedia.']], amigo: ['Eu não tenho amigo sobrando pra perder por besteira.'], colega: ['Esquece. Foi o ar-condicionado. Ninguém é gente a dezesseis graus.'], chefe: ['Está superado. Vamos olhar pra frente. A frente é sexta-feira.'], sogro: ['Família é isso. A gente briga e depois divide a sobremesa.'], ex: ['Demorou. Mas eu aceito.'], inimigo: ['Olha. Por essa eu não esperava.'], jov: ['Tá. De boa.', 'ok'], kid: ['Tá. Dá o dedinho.']
  }
});
t('fg', { i: '🙂', g: 1, b: [-2, 2],
  d: ['E aí, tudo bem?', 'Calor, né?'],
  r: { _: [['Tudo.', '#Não estava.'], ['É.', '#E o assunto ficou ali no meio da sala, com um lençol por cima.'], 'Vai fingir, então. Tá. Calor.', ['Tudo ótimo.', '#Falou sorrindo só com a parte de baixo do rosto.']], jov: ['tá'], kid: ['Você ainda está de mal?'] }
});
t('el', { i: '💐', b: [-3, 4], m: 'et', d: ['$et'],
  r: { _: ['Como assim?', 'Isso foi um elogio?'], D: ['Obrigad{o|a}. Eu acho.'], S: ['Hm.'], M: ['Eu vou pensar nisso pelo resto da vida. É só pra você saber.'], P: ['Vou fingir que só ouvi a primeira metade.'], R: ['Isso foi um elogio? Só pra eu arquivar no lugar certo.'], A: ['Eu estou com cara de doente? Fala.'], mae: ['Foi essa a educação que eu te dei?'], par: ['Cuidado com o próximo ponto final.'], irmao: ['Você treina ou é de nascença?'], avo: ['Na minha idade, elogio a gente pega do jeito que vem.'], jov: ['nossa valeu hein'] }
});
t('lb', { i: '📼', b: [4, 8], h: 2,
  d: ['A gente se conhece há $n anos. Isso é mais que muito casamento.', 'Faz $n anos. Você lembra de como a gente se conheceu?'],
  r: {
    _: ['$N anos e você ainda não aprendeu a chegar na hora.'], D: ['Lembro de tudo. Até do que eu inventei.'], S: ['Lembro.'], M: ['Eu lembro até da roupa. E do cheiro. E da vergonha.'], P: ['Lembro. Eu ia pro outro lado da rua.'], R: ['Era uma quinta-feira. Você chegou onze minutos atrasad[o|a].'], A: ['Eu quase não fui naquele dia. Às vezes acordo pensando nisso.'],
    par: ['Lembro da sua camisa. A cara eu fui aprendendo.', '$N anos. Eu ainda finjo que estou dormindo quando você levanta pra fechar a janela. Obrigad{o|a} pela janela.'], amigo: ['$N anos. Se eu tivesse matado alguém, já estava solt{o|a}.', 'A gente envelheceu na mesma velocidade. Isso é raro.']
  }
});
t('or', { i: '🥹', g: 1, fixo: 1, b: [5, 9], h: 5,
  d: ['Você tem orgulho de mim?'],
  r: {
    _: ['Tenho. E não é de hoje.'], D: ['Todo dia. Até nos dias em que eu briguei com você.'], S: [['Tenho.', '#Levou onze segundos. Você contou.']], M: ['Eu falo de você pro moço da farmácia. O moço da farmácia pediu pra eu parar.'], P: ['Depende do dia. Hoje, tenho.'], R: ['Tenho uma pasta com os seus boletins. Por que você acha que eu guardei?'], A: ['Tenho. E medo também. Vem tudo no mesmo pacote.'],
    pai: ['Eu não sei falar essas coisas. Mas quando você sai, eu fico olhando até você virar a esquina.'], mae: ['Eu tenho orgulho até do jeito que você amarra o sapato. E você amarra errado.'], avo: ['Tenho. Pode escrever aí, com a data.']
  }
});
t('bp', { i: '🪞', g: 2, fixo: 1, b: [5, 9], h: 4,
  d: ['Eu fui [um bom pai|uma boa mãe]?'],
  r: {
    alto: ['Foi. Do seu jeito. O seu jeito era esse, e eu gostava.', 'Você errava e depois batia na porta pra pedir desculpa. Na casa dos outros ninguém fazia isso.', 'Você ficou acordad[o|a] comigo naquela febre. Eu tinha uns seis anos. Eu lembro da sua mão.'],
    medio: ['Você chegava cansad[o|a] e fazia o jantar mesmo assim. Eu reparava.', 'Às vezes. As vezes que foi, foi muito.', 'Você tentou. Dava pra ver que tentava. Isso conta.'],
    baixo: [['Você trabalhava muito.', '#Foi tudo o que disse.'], 'Ainda dá tempo. Não estou falando por educação.', ['Pergunta difícil.', '#Ficou olhando para as próprias mãos, que são iguais às suas.']]
  }
});
t('gs', { i: '💗', b: [3, 7],
  d: ['Você ainda gosta de mim?', 'Fala que você gosta de mim. Hoje eu preciso ouvir.'],
  r: { _: ['Gosto. Inclusive agora, e você está com alface no dente.'], D: ['Mais. É esquisito, mas é mais.'], S: ['Já falei uma vez. Se mudar, eu aviso.'], M: ['Você quer me matar? Que pergunta é essa? Claro que sim. Claro!'], P: ['Estou aqui pela sua batata frita.'], R: ['Eu sei o seu tipo sanguíneo de cor. Responde?'], A: ['Por quê? Você não gosta mais? Fala. Fala logo.'], jov: ['óbvio né'] }
});
t('cz', { i: '💍', b: [3, 7],
  d: ['Você casaria comigo de novo?'],
  r: { _: ['Casaria. Com menos convidados.', 'De novo? Eu nem terminei este.'], D: ['Hoje. De chinelo.'], S: ['Caso.'], M: ['E eu lá tive escolha? Eu te vi e acabou.'], P: ['Com a mesma pessoa ou eu posso ver o cardápio?'], R: ['Casaria. E desta vez eu escolho o buffet.'], A: ['Por quê? A gente se separou? Ninguém me avisou.'] }
});
t('jt', { i: '🍽️', b: [2, 5],
  d: ['O que a gente janta?'],
  r: { _: ['Tanto faz.', ['Tanto faz.', '#Não fazia. Vocês passaram por onze opções até voltar para a primeira.']], D: ['Eu faço. Senta e me conta do seu dia.'], S: ['Ovo.'], M: ['Essa pergunta, todo dia, até a gente morrer. É isso o amor.'], P: ['Ar. Com uma pitada de resto de ontem.'], R: ['Terça é omelete. Está na porta da geladeira desde janeiro.'], A: ['O frango vence hoje. Não, amanhã. Cheira aqui.'] }
});

// ======================================================================
// EX, FIRMA, SOGRO, DESAFETO
// ======================================================================
t('x1', { i: '📱', b: [-1, 5], d: ['Pensei em você hoje.', 'Ouvi uma música e lembrei de você.'],
  r: { _: ['Coisa boa?', ['…', 'Eu também, às vezes. Não muda nada.']], D: ['Eu também penso. Sem doer. Demorou pra ser sem doer.'], S: ['Ok.'], M: ['Você não pode falar uma coisa dessas às onze da noite.'], P: ['Espero que não tenha sido no médico.'], R: ['Obrigad{o|a}. Aproveitando: o boleto daquela geladeira era seu.'], A: ['Você está bem? Está passando mal? É despedida?'] } });
t('x2', { i: '🧥', b: [-1, 4], d: ['Você ainda está com a minha jaqueta?', 'Aquele meu carregador ficou com você?'],
  r: { _: [['Que jaqueta?', '#p Estava usando.'], 'Está comigo. E está melhor do que estava com você.', 'Dei. Joguei fora. Está na gaveta. Escolhe uma.'], S: ['Não.'], P: ['Considera um acerto de contas.'], R: ['Tenho uma caixa com o seu nome. Tem uma meia, um livro e uma chave que não abre nada.'], M: ['É isso que ficou de nós? Um carregador?'] } });
t('x3', { i: '🍂', g: 1, b: [4, 9], h: 4, d: ['Obrigad[o|a] por aqueles anos.', 'A gente foi feliz, né? Um bom pedaço.'],
  r: { _: ['Foi. Eu parei de fingir que não.', ['#Demorou.', 'Obrigad{o|a} também. Eu nunca disse.']], D: ['Fomos. Eu torço por você, sabia? De longe, mas torço.'], S: ['Fomos.'], M: ['Pronto. Agora eu vou ter que dizer que é alergia.'], P: ['Tirando a viagem de camping, fomos.'], R: ['Fomos. Eu fiz as contas: deu saldo positivo.'], A: ['Você está me assustando. Mas fomos. Fomos, sim.'] } });
t('c1', { i: '☕', b: [2, 5], d: ['Você entendeu a reunião?', 'Era pra ontem o quê, exatamente?'],
  r: { _: ['Eu anotei “alinhar expectativas” e desenhei um barco.', 'Entendi que vai ter outra.'], D: ['Não. Mas gostei de sentar perto de você.'], S: ['Não.'], M: ['Eu saí de lá com menos anos de vida.'], P: ['Entendi tudo. Pode me perguntar qualquer coisa, menos do assunto.'], R: ['Sobrou pra gente. Fiz uma tabela. Você é a coluna B.'], A: ['Falaram “reestruturação”. Você ouviu? Falaram baixo.'], chefe: ['Era simples: tudo, para sexta, sem custo.'] } });
t('c2', { i: '📊', b: [1, 5], perf: 3, d: ['Queria saber como você vê o meu trabalho.', 'Tem alguma coisa que eu possa fazer melhor?'],
  r: { _: ['Gosto do que você entrega. Do horário em que entrega, gosto menos.', 'Você está no caminho. O caminho é comprido, mas é esse.'], D: ['Você faz falta quando falta. Pode guardar essa.'], S: ['Bom.'], M: ['Você é a única pessoa aqui que não me dá dor de cabeça. Não estraga isso.'], P: ['Melhor? Traz pão de queijo na sexta. Sério.'], R: ['Três coisas. Prazo, prazo e responder o e-mail do prazo.'], A: ['Por quê? Você vai sair? Alguém te chamou? Quem?'] } });
t('s2', { i: '📸', fixo: 1, b: [4, 7], d: ['Como $par era em criança?'],
  r: { _: ['Quebrava tudo. E culpava o vento.', 'Um doce. Até os três. Depois a gente pede desculpa.', 'Comia sabonete. Só do verde.', 'Igual. Só que cabia na pia.', 'Fugiu de casa aos seis anos, com uma mala. Dentro tinha um pijama e um abacaxi. Voltou pro almoço.', 'Tinha um amigo imaginário que devia dinheiro pra todo mundo.'] } });
t('i1', { i: '⚔️', b: [-2, 9], g: 1, paz: 1, d: ['Até quando a gente vai fazer isso?', 'Eu cansei de não gostar de você. Dá trabalho.'],
  r: { _: ['Eu também. Mas eu não ia dizer primeiro.', 'Até um de nós morrer, eu imaginei. Mas podemos ver outra data.', ['#Riu. Foi a primeira vez que você viu os dentes {dele|dela}.', 'Tá. Trégua.']], S: ['Pode parar hoje.'], M: ['Você destruiu a minha juventude! Mas tá. Vamos tomar um café.'], P: ['Eu já tinha comprado o presente de inimig{o|a} do ano. Mas tudo bem.'], R: ['Precisamos definir os termos. Primeiro: aquele apelido.'] } });
t('i2', { i: '🗡️', b: [-5, 0], d: ['Bela roupa. Veio de cortina?', 'Nossa, você veio. Que coragem.'],
  r: { _: ['Falou a pessoa.', ['Obrigad{o|a}.', '#Não era obrigad{o|a}.'], 'Eu passei a semana sem lembrar que você existia. Foi ótima.'], S: ['…'], M: ['Todo mundo ouviu? Quero testemunhas.'], P: ['Boa. Dou seis. Você já teve dias melhores.'] } });

// ======================================================================
// COM CRIANÇA E COM ADOLESCENTE
// ======================================================================
t('k1', { i: '🖍️', b: [3, 7], h: 2, d: ['O que você fez hoje?', 'Como foi o seu dia?'],
  r: { kid: [['Nada.', '#Depois contou por quarenta minutos.'], 'Eu caí, levantei, comi terra, fiz um amigo e perdi ele.', 'A professora chorou no banheiro. A gente deu um desenho pra ela.', 'O Davi vomitou. Foi o melhor dia.', 'Eu fui {o|a} líder da fila. Ninguém seguiu.'] } });
t('k2', { i: '🤫', b: [4, 8], h: 2, d: ['Me conta um segredo?'],
  r: { kid: ['Eu enterrei a colher. A grande. Não vou falar onde.', 'Eu finjo que durmo pra ser carregad{o|a}.', 'Tem um biscoito atrás do sofá. É pra emergência.', 'Eu não gosto do bolo de aniversário. Mas eu como dois pedaços.', 'Quando você sai eu falo com a sua almofada.'] } });
t('k3', { i: '🚀', b: [3, 7], h: 2, m: 'qk', d: ['O que você quer ser quando crescer?'], r: { kid: ['$Sonhok!'] } });
t('k4', { i: '🪥', b: [1, 4], d: ['Já escovou os dentes?'], r: { kid: [['Já.', '#A escova estava seca.'], ['Já. Ontem.', '#Com orgulho.'], ['Eles caem mesmo. Pra quê?', '#Você não tinha uma boa resposta.']] } });
t('t1', { i: '🎧', b: [0, 3], d: ['Como foi na escola?'], r: { jov: ['Normal.', 'Foi.', ['Legal.', '#Fone.']] },
  s: { q: ['#Quatro segundos. Cinco.'], o: [
    ['(Ficar quiet[o|a] do lado.)', { fv: 'qt', eu: 'Você ficou ali, do lado, sem dizer nada.', r: [['#Três minutos depois:', 'A Duda parou de falar comigo.', '#E contou tudo.'], ['#Um tempo.', 'Eu fui mal em física. Não conta ainda.', '#Você não contou.'], ['#O silêncio durou um lanche inteiro.', 'Eu gosto de alguém. Não pergunta quem.', '#Você não perguntou. Foi difícil.']], b: 9, h: 3 }],
    ['Normal bom ou normal ruim?', { r: ['Normal normal.', ['Ruim.', '#Já era alguma coisa.'], 'Normal do tipo que não quer falar.'], b: 3 }],
    ['Larga esse celular quando eu falo.', { r: [['#Largou. E foi para o quarto.', '#A porta bateu com uma força moderada, de quem está pensando.'], 'Tá. Larguei. Fala. Viu? Você nem tinha o que falar.'], b: -5 }]
  ] } });
t('t2', { i: '🎵', b: [2, 6], d: ['Que música é essa? Me mostra.', 'O que você está ouvindo?'], r: { jov: ['Você não vai gostar. Tá, ouve. Espera o refrão. Espera.', ['Sério? Você quer saber?', '#Explicou por uma hora, mais animad{o|a} do que em todo o semestre.'], 'É de uma banda aí. Você tem um jeito de ouvir parecendo que vai corrigir.', '?viva Toma. Um lado do fone é seu. Não fala nada até o refrão.'] } });
t('t3', { i: '🎮', b: [2, 6], d: ['Me explica esse jogo.', 'Deixa eu jogar uma?'], r: { jov: ['?viva Toma. Aperta aqui. Não. Aqui. Você morreu.', ['Não é “joguinho”. É estratégia.', '#Você plantou uma cenoura e perdeu a guerra.'], 'Você pode ser o que segura a tocha. É importante. Mais ou menos.', ['Vai. Só uma.', '#Foram onze. Você ganhou uma, e {ele|ela} jura que não deixou.']] } });

// ======================================================================
// VOCÊ CRIANÇA
// ======================================================================
t('q1', { i: '❓', b: [3, 7], h: 2, d: ['Por que o céu é azul?', 'Por que a água é molhada?', 'Por que cachorro não fala?'],
  r: { _: ['Porque sim.', 'Porque se fosse verde ia confundir com o chão.'], D: ['Que pergunta linda. Eu não sei. Vamos descobrir?'], S: ['Boa pergunta.'], M: ['Nem me fale. Eu perdi noites com isso.'], P: ['Porque a tinta estava na promoção.'], R: ['Pega o livro da estante. O grosso.'], A: ['Por quê? Alguém te falou alguma coisa? Você está com febre?'], mae: [['Porque sim.', '#Você perguntou por que “porque sim”. {Ele|Ela} olhou para o teto e pediu forças.']], pai: [['Olha, é por causa da… refração.', '#{Ele|Ela} torceu para você não perguntar o que era refração. Você perguntou.']], avo: ['Porque Deus gostava. Quer pão?'], irmao: ['Porque você é adotad[o|a].'], kid: ['É que lá em cima é mar também. Só que ao contrário.'], jov: ['Pergunta pro celular.'] } });
t('pd', { i: '🐕', b: [1, 5], d: ['A gente pode ter um cachorro?', 'Se eu arrumar o quarto pra sempre, pode ter um cachorro?'],
  r: { _: ['Um dia, quem sabe.'], mae: ['Pede pro seu pai.', 'Quem vai limpar? Não responde. Eu já sei quem vai limpar.'], pai: ['Pede pra sua mãe.', ['Não.', '#Mais tarde, você viu no celular {dele|dela}: “cachorro que não solta pelo”.']], avo: ['Pode. Na sua casa.', 'Eu tinha uma vaca. Chamava Doutora. Quer ouvir?'], D: ['Eu também queria. Vamos pedir <juntos|juntas>?'], P: ['Já temos você, que late e não limpa o prato.'], irmao: ['Já pedi. Falaram que não. Pede você, chorando. Eu filmo.'] } });
t('hs', { i: '📖', b: [3, 7], h: 3, d: ['Conta uma história?', 'Conta aquela de novo?'],
  r: { _: ['Era uma vez alguém que dormiu cedo. Fim.', 'Qual? A do sapo? De novo a do sapo?'], mae: ['Era uma vez uma princesa que arrumava a própria cama. É ficção.', ['Era uma vez…', '#{Ele|Ela} dormiu na segunda frase. Você terminou a história baixinho, para não acordar.']], pai: ['Era uma vez um dragão que tinha que pagar o condomínio do castelo.', ['Era uma vez um… robô. E um… porco. E eles tinham uma oficina.', '#Foi a melhor história do ano. {Ele|Ela} nunca conseguiu repetir.']], avo: ['Essa é verdade, viu? Eu estava lá. O sapo falava mesmo.', 'Quando eu tinha a sua idade, uma porca comeu o meu dever de casa. Ninguém acreditou. Nem a porca.'], irmao: ['Era uma vez uma criança que não me deixava dormir. Fim. É baseado em fatos reais.'] } });
t('ml', { i: '🥦', b: [-1, 3], d: ['Eu não quero comer isso.', 'Eu estou sem fome. Só tenho fome de sobremesa.'],
  r: { _: ['Três colheres. Eu conto.', 'Isso é gostoso. Eu também não gosto, mas é gostoso.'], mae: ['Tem duas opções: comer ou comer.', 'Tem gente que queria. Quem? Gente.'], pai: [['Come, que está ótimo.', '#O brócolis {dele|dela} estava escondido debaixo do guardanapo. Você viu.']], avo: ['Não quer? Tudo bem. Faço um pastel.'], P: ['Então me dá. Eu como, eu cresço e você fica aí embaixo.'], irmao: ['Me dá que eu finjo que foi você.'] } });
t('g1', { i: '🃏', b: [3, 7], h: 2, d: ['Troca essa figurinha?', 'Meu dente está mole. Quer ver?'],
  r: { kid: ['Troco por três. E o seu lanche. E a sua cadeira.', 'Que nojo! Deixa eu ver de novo.', 'O meu caiu e eu engoli. Agora eu tenho um dente na barriga.', 'Eu tenho uma repetida que é mais rara. É rara porque eu mordi.'], _: ['Deixa eu ver. Uau. Isso aí vai longe.'] } });
t('g2', { i: '🌙', b: [3, 7], h: 2, d: ['Você tem medo do escuro?', 'Você acha que existe monstro?'],
  r: { kid: ['Não. Eu só durmo de luz acesa por causa da vista.', 'Existe. Mas ele tem medo do meu pai, que ronca.', ['Tenho. E você?', '#Vocês juraram não contar para ninguém.']], _: ['Eu tinha. Aí eu paguei a conta de luz e passei a ter medo do claro.', 'Existe um só, e ele mora no quinto andar. É o síndico.'], mae: ['Monstro aqui não entra. Eu passei pano com vinagre.'], pai: ['Se vier monstro, a gente cobra aluguel.'], avo: ['No escuro mora a mesma coisa que mora no claro. Só que descansando.'], irmao: ['Existe. E ele só pega quem usa a minha escova.'] } });

// ======================================================================
// DE LONGE: prisão e Marte
// ======================================================================
t('z1', { i: '⛓️', g: 1, b: [2, 5], d: ['Aqui é tranquilo. Sério. A comida é até boa.'], mt: 'pz',
  r: { _: ['?viva Que bom. Você emagreceu.', '?viva Tá. Que bom. Eu trouxe um casaco.', 'Tá. Eu finjo que acredito, e você finge que não percebeu.'], mae: ['?viva Você nunca soube mentir. Mas tá. Come o bolo.'], pai: [['Hm.', '#Olhou para o seu braço, para a janela, para o seu braço.']], par: ['Tá. Então me conta uma coisa boa daqui. Uma.'], P: ['Então no ano que vem eu venho passar as férias.'], kid: ['Tem piscina?'], filho: ['Que bom, [pai|mãe].'] } });
t('z2', { i: '⛓️', g: 2, b: [6, 11], h: 5, d: ['Não é fácil. De noite é pior.', 'Eu penso no que eu fiz. Todo dia, na mesma hora.'],
  r: { _: ['Obrigad{o|a} por não fingir. Eu também ando mal.', 'Então a gente aguenta de um domingo pro outro.'], D: ['Eu estou do lado de fora, mas estou.'], S: ['Eu venho domingo.'], M: ['Eu deixo o rádio ligado de noite. É pra você também.'], P: ['De noite eu te conto uma piada em pensamento. Se você rir sem motivo, fui eu.'], R: ['Falei com a defensoria. Tem um papel. Eu trago o papel.'], mae: ['?viva Eu errei em alguma coisa? Não, não responde. Me dá a mão.'], pai: ['Você vai sair daqui. E eu vou estar no portão, com o carro ligado, gastando gasolina.'], par: ['Eu também não durmo. Então de madrugada a gente está <junto|junta>, tecnicamente.'], filho: ['Eu tenho raiva e tenho saudade. Vim com as duas.'], jov: ['Eu sinto falta até das suas broncas.'], kid: ['Eu deixo uma luzinha acesa pra você. Lá em casa.'] } });
t('z3', { i: '⛓️', b: [3, 7], h: 4, d: ['Me conta uma coisa boba de lá de fora.', 'O que eu perdi?'],
  r: { _: ['A vizinha pintou o portão de laranja. A rua inteira finge que não viu.', 'Abriu uma farmácia. Fechou a padaria. No lugar da padaria abriu outra farmácia.', 'O preço do tomate. Não vou nem falar, que você já está pres[o|a].'], M: ['?viva Tudo. A Neide casou. Com ele! Senta. Você já está sentad[o|a].'], P: ['Nada. A gente deixou o mundo em pausa. Está dando prejuízo.'], kid: ['Eu aprendi a assobiar! Fiu. Quase.'], irmao: ['Eu fiquei com o seu quarto. É brincadeira. É só o armário.'], filho: ['?men Passei de ano. Raspando, mas passei.', '?ad Está tudo igual. Só está mais quieto.'] } });
t('m1', { i: '🚀', b: [4, 8], h: 3, d: ['Daqui a Terra cabe atrás do meu polegar.', 'Aqui o pôr do sol é azul. Queria que você visse.'],
  r: { _: ['Tira o polegar, por favor, que eu tenho consulta às três.', 'Que bonito. Aqui está chovendo e faltou luz.'], D: ['Então olha pra mim. Eu estou acenando. É a mão da esquerda.'], S: ['Volta.'], M: ['Eu olho pra cima toda noite. Já dei bom-dia pra três aviões.'], P: ['E tem vaga pra estacionar?'], R: ['Fechou a escotilha? Confere a escotilha.'], A: ['Tem oxigênio? Quanto? Fala o número.'], mae: ['E você está levando casaco pra sair da nave?'], pai: ['Está gastando quanto por quilômetro, essa coisa?'], avo: ['Marte? Eu entendi Marta. Quem é Marta?'], par: ['?cas Sua escova de dentes está aqui, no copo. Eu tiro o pó dela.', 'Eu estou guardando a nossa série pra quando você voltar. Não assisti a nenhum. Assisti a um.'], filho: ['?men Contei na escola. Pediram prova. Traz uma pedra.', '?ad Contei pra vizinha. Ela pediu prova. Traz uma pedra.'], kid: ['Você viu Deus? Ele mandou alguma coisa?'], amigo: ['O churrasco é sábado. Se você sair agora, chega em sete meses.'] } });
t('m2', { i: '🚀', g: 1, b: [5, 9], h: 4, d: ['Aqui é muito silencioso. Eu sinto falta de barulho de prato.', 'Estou com saudade.'],
  r: { _: ['Vou gravar a cozinha pra você. Uma hora de cozinha.', 'Aqui também. Só que a gente disfarça com televisão.'], S: ['Eu também.'], P: ['Eu te mando o vizinho. Ele tem uma furadeira.'], M: ['Eu pus o seu prato na mesa ontem. Ninguém falou nada. Todo mundo viu.'], mae: ['Eu falo com você quando lavo a louça. Demora vinte minutos pra chegar, eu sei. Eu espero.'], pai: ['O portão ainda emperra. Estou deixando assim pra você.'], par: ['Volta logo. O outro lado da cama virou depósito.'], kid: ['Eu também! Tchau! Vou brincar!'], filho: ['Eu olho no aplicativo onde você está. O pontinho quase não anda.'] } });

// ======================================================================
// DOIS DEDOS DE PROSA: notícia, tempo, sonho (também servem de assunto comum)
// ======================================================================
t('nt', { i: '📰', b: [1, 4],
  d: ['Você viu a notícia? “$news”'],
  r: { _: ['Vi. Li só o título, que é onde está tudo.', 'E o que a gente tem com isso?'], D: ['Coitados. Todo mundo, no geral. Coitados.'], S: ['Vi.'], M: ['O mundo está acabando e ninguém me avisa. Eu é que aviso.'], P: ['Vi. Eu estava lá. Não, não estava.'], R: ['Tem que ver a fonte.'], A: ['Vi. Já tranquei a janela.'], mae: ['Vi. Mandei no grupo da família. Você não lê o grupo.'], pai: ['Isso aí tem interesse por trás.'], avo: ['Isso já aconteceu uma vez, quando eu era moç{o|a}. Só mudaram o nome.'], irmao: ['Vi. O primo comentou. O comentário é pior que a notícia.'], amigo: ['Vi e fiz uma piada. Me tiraram de um grupo.'], jov: ['Isso aí é velho. É de ontem.'], par: ['Vi. Você me mandou. Duas vezes.', '?cas Vi. Você leu em voz alta pra mim às sete da manhã.'], sogro: ['Vi. E aposto que você concorda. Concorda? Não responde.'], chefe: ['Vi. Isso impacta o nosso trimestre?'] }
});
t('sn', { i: '💤', b: [1, 4], h: 1,
  d: ['Sonhei com você. Você era um ônibus.', 'Sonhei que a gente fugia de um ganso.'],
  r: { _: ['Eu chegava no horário, pelo menos?', 'E eu estava bem?'], D: ['Que bom que eu apareci. Mesmo assim.'], S: ['Hm.'], M: ['Sonho é aviso. Aviso de quê, a gente descobre tarde.'], P: ['Você jantou pizza de quê?'], R: ['Isso é comida pesada depois das nove. Resolve com chá.'], A: ['O que isso quer dizer? Espera. Vou pesquisar. Não gostei.'], mae: ['Que bicho dá isso? Vou perguntar pra moça da banca.'], avo: ['Eu sonho com gente morta me oferecendo café. Eu nunca aceito.'], irmao: ['Até no seu sonho eu trabalho.'], par: ['?cas Você me chutou às três da manhã. Agora faz sentido.', 'Você sonha com cada coisa. Me conta tudo, desde o começo.'], kid: ['Eu sonhei que eu era eu. Mas voava.', 'E tinha biscoito?', 'Eu também estava nesse sonho. Eu lembro.'], jov: ['Você precisa dormir mais. Ou menos.'] }
});

// ======================================================================
// A VIDA COMUM: para os anos em que não aconteceu nada, que são quase todos
// ======================================================================
t('v1', { i: '🥱', b: [2, 5], h: 1,
  d: ['A minha semana foi uma segunda-feira comprida.', 'Estou cansad[o|a]. Aquele cansaço que dormir não resolve.'],
  r: { _: ['?viva Senta. Não faz nada. Eu fico aqui fazendo nada também.', 'Tira o sapato. Metade do cansaço mora no sapato.'], D: ['?viva Encosta aqui um pouco. Ninguém está contando.'], S: ['Descansa.'], M: ['Eu estou cansad{o|a} desde que me conheço. A gente se entende.'], P: ['Já tentou desligar e ligar de novo?'], R: ['O que dá pra tirar da sua lista? Me mostra a lista. Isto aqui, por exemplo, é bobagem.'], A: ['Isso é ferro. Ou é vento nas costas. Você dorme com a janela aberta?'], mae: ['?viva Deita no sofá. Eu ponho uma coberta, e ninguém te acorda. Nem eu.'], pai: ['Fecha o olho aí. Eu abaixo a televisão. Abaixar eu abaixo. Desligar, não.'], avo: ['No meu tempo cansaço se resolvia com rede. Ainda se resolve. Falta é rede.'], par: ['Hoje a gente janta na cama. Farelo a gente resolve amanhã.'], filho: ['Você me falava “descansa a cabeça no meu ombro”. O meu agora também serve.'], irmao: ['Você já nasceu cansad[o|a]. Está no vídeo do seu aniversário.'], amigo: ['?viva Vamos ficar aqui sem conversar. Eu não conto pra ninguém que a gente ficou sem assunto.'], jov: ['Mood.', 'Dorme, ué.'], kid: ['Eu nunca fico cansad{o|a}. Quer correr?'], colega: ['Faltam só trinta e um anos.'] } });
t('v2', { i: '🌀', g: 1, b: [3, 7], h: 1,
  d: ['Às vezes eu acho que eu queria ter feito outra coisa da vida.', 'Você já teve vontade de recomeçar tudo?'],
  r: { _: ['Toda vez que eu vejo um trailer passando.', 'O quê, por exemplo? Fala a primeira que vier.'], D: ['Dá tempo. Não dá tempo de tudo, mas dá tempo de alguma coisa.'], S: ['Já.'], M: ['Eu ia ser cantor{|a}. Ninguém me segurou, e mesmo assim eu não fui.'], P: ['Eu queria ser herdeir{o|a}. Não abriu vaga.'], R: ['Põe no papel o que você quer, quanto custa e até quando. Metade dos sonhos cabe num sábado.'], A: ['Você não vai largar tudo, vai? Avisa antes. Uns seis meses antes.'], mae: ['Eu queria ter sido veterinária. Aí veio você, que mordia igual.'], pai: [['Uma vez eu comprei um mapa.', '#Não disse de onde. Foi buscar. Estava riscado a lápis até o Chile.']], avo: ['Aos setenta eu aprendi a boiar. Recomeço também é isso.'], par: ['Se você recomeçar, me leva. Eu levo pouca coisa.'], irmao: ['A gente ia fugir com um circo, lembra? Você ia ser o leão.'], amigo: ['Vamos abrir uma pousada. Todo mundo fala isso nesta idade. Ninguém sabe trocar um lençol.'], filho: ['E quem disse que não dá? Você sempre me disse que dava.'], jov: ['Então faz. Vocês adultos complicam muito.'], ex: ['Já. Umas quatro vezes. Uma delas foi com você.'] } });
t('v3', { i: '🍚', b: [2, 5],
  d: ['Fiz um arroz ontem. Ficou solto. Queria que alguém soubesse.'],
  r: { _: ['Parabéns. É assim que começa.', 'Tem foto? Era pra ter foto.'], D: ['Que bom que você contou pra mim.'], S: ['Boa.'], M: ['E eu não estava lá! Eu perco tudo nesta vida.'], P: ['Vou avisar a imprensa.'], R: ['Mediu a água no dedo? Então foi sorte. Parabéns pela sorte.'], A: ['E o gás? Você desligou o gás? Eu sei que era arroz. E o gás?'], mae: ['Lavou o arroz? Não lavou. Dá pra ouvir que não lavou.'], pai: ['Sobrou?'], avo: ['Quando você era pequen[o|a], comia o arroz e escondia o feijão no bolso. Eu lavava a calça.'], par: ['Eu vi. Eu ouvi você comemorar sozinh[o|a] na cozinha. Não quis atrapalhar.'], filho: ['Orgulho. Manda no grupo. Não, não manda no grupo.'], amigo: ['Estou chegando aí com um garfo.'], irmao: ['A família inteira evoluindo.'], kid: ['Eu também cozinhei. Era areia.'], jov: ['Que evento.'], colega: ['Põe no currículo. Eu poria.'] } });
t('v4', { i: '🚰', b: [2, 5],
  d: ['Consertei a torneira. Sozinh[o|a]. Só molhou um pouco o vizinho.'],
  r: { _: ['Parabéns. É assim que começa.', 'O vizinho já me contou a versão dele.'], S: ['Boa.'], R: ['Fechou o registro antes? Então foi sorte. Parabéns pela sorte.'], A: ['Desligou a luz? Água e luz não se dão.'], pai: [['Usou veda-rosca?', '#Você disse que sim.', 'Então está formad[o|a].']], kid: ['Eu também consertei uma coisa. Era um biscoito.'], jov: ['Que evento.'] } });
t('w1', { i: '🌠', b: [3, 7],
  d: ['Tem alguma coisa que você ainda quer fazer?', 'O que falta na sua vida, assim, de verdade?'],
  r: { _: ['Aprender a assobiar com dois dedos. É sério.', 'Ver neve. Pisar, reclamar do frio e voltar.', 'Dormir até acordar.'], D: ['Queria juntar todo mundo numa mesa só. Uma vez. Sem ninguém olhar o relógio.'], S: ['Um barco. Pequeno.'], M: ['Quero ser enredo de escola de samba. Ou pelo menos citad{o|a}.'], P: ['Queria ganhar uma discussão com o atendimento da operadora.'], R: ['Quitar tudo e zerar a gaveta de pilhas velhas. Nessa ordem.'], A: ['Queria passar um dia inteiro sem pensar no que pode dar errado. Já imaginou se dá errado?'], mae: ['Queria uma tarde. Uma só. Ninguém me chamando de nenhum cômodo.'], pai: ['Queria um galpão. Não ia fazer nada nele. Só ia ficar lá, com as ferramentas.'], avo: ['Andar de balão. Já perguntei. Pedem atestado.'], par: ['Eu queria ver você velhinh[o|a], reclamando da minha mania. Falta pouco.'], filho: ['Queria que você visse eu dar certo. Está quase.'], irmao: ['Queria vender aquela história da nossa infância pro cinema. Eu faço você.'], amigo: ['Tocar bateria. Eu tenho o ritmo. Falta a bateria e o prédio deixar.'], jov: ['Queria sair daqui. Mas voltar pra jantar.'], kid: ['Um dinossauro. Dos que comem planta, que é pra não dar trabalho.'], sogro: ['Queria que alguém nesta família aprendesse a minha receita sem mudar nada.'] } });
t('w2', { i: '🎟️', b: [2, 5],
  d: ['Se você ganhasse na loteria, o que fazia primeiro?'],
  r: { _: ['Dormia. Depois acordava ric{o|a} e dormia de novo.', 'Comprava a padaria só pra chegar às cinco e ninguém me cobrar o pão.'], D: ['Pagava as dívidas da família. Depois a gente via se sobrava pra um sorvete.'], S: ['Nada. Ficava quiet{o|a}.'], M: ['Eu ia sumir por três dias e voltar de óculos escuros, sem explicar nada.'], P: ['Contratava alguém pra ser eu às segundas.'], R: ['Já está tudo dividido. Tenho as porcentagens. Você ficou com oito.'], A: ['Eu não ia conseguir dormir. Eu devolvia.'], mae: ['Trocava o sofá. E não deixava ninguém sentar.'], pai: ['Continuava trabalhando. De carro novo. E chegava atrasado, uma vez.'], avo: ['Comprava dente. Dos bons. E um anel pra mostrar com a mão do dente.'], irmao: ['Ia te emprestar dinheiro só pra poder te cobrar.'], amigo: ['Comprava aquele bar. Mandava tirar a música ao vivo. Ficava ótimo.'], par: ['Uma cama maior. Você sabe por quê. Você dorme na diagonal.'], filho: ['Te aposentava. Mesmo que você já esteja aposentad[o|a]. De novo, mais forte.'], jov: ['Saía do grupo da escola.'], kid: ['Comprava um milhão de pão de queijo e dava um pra cada pessoa que eu gosto. Sobrava muito.'], sogro: ['Pagava uma viagem pra vocês. E ficava com as crianças. E com o cachorro. E com a chave.'] } });
t('w3', { i: '🫂', b: [4, 8], h: 2,
  d: ['Obrigad[o|a], viu? Por tudo.', 'Eu acho que eu nunca te agradeci direito.'],
  r: { _: ['Por tudo o quê? Fala uma coisa. Eu quero saber qual foi.', 'Imagina. Não foi nada. Foi um pouco, vai.'], D: ['Para, que eu choro. Continua.'], S: [['Ô.', '#Bateu duas vezes na mesa, de leve. Era a resposta.']], M: ['Você está se despedindo? Não faz isso comigo numa quinta-feira.'], P: ['Aceito em dinheiro, cheque ou louça.'], R: ['De nada. Está quitado. Próximo.'], A: ['Você está doente? Quem está doente?'], mae: ['Eu faria tudo de novo. Menos a festa de sete anos. A festa de sete anos, não.'], pai: [['Que isso.', '#Foi ver se a porta estava fechada. Demorou lá uns dois minutos.']], avo: ['Quem agradece vive mais. Quem é agradecido, então, nem se fala. Obrigad{o|a} pelos anos.'], par: ['Eu é que agradeço. Você me aguenta de manhã.'], filho: ['[Pai|Mãe]… Quem tinha que falar isso era eu. Eu estava juntando coragem.'], irmao: ['Para. Alguém pode ouvir.'], amigo: ['?jad Você já me agradeceu. Foi numa festa. Você agradeceu a um poste também.', 'Guarda isso. Um dia eu vou te pedir pra me ajudar numa mudança.'], jov: ['Ah. De nada, eu acho.'], sogro: ['Você já é de casa. De casa a gente não agradece, lava a louça.'], kid: ['De nada! O que eu fiz?'], ex: ['De nada. A gente aprendeu um pouco <um|uma> com <o outro|a outra>. Mais nas brigas.'] } });
t('w4', { i: '🍲', b: [3, 7], h: 2,
  d: ['Me ensina a fazer aquele seu feijão?', 'Qual é o segredo daquele seu bolo?'],
  r: { _: ['O segredo é errar umas vinte vezes e não contar.'], D: ['Ensino. Mas vem fazer comigo. Por escrito ele não sai.'], S: ['Alho.'], M: ['Essa receita quase acabou com um casamento. Fecha a porta.'], P: ['Compro pronto. Agora você sabe demais.'], R: ['Tenho a ficha plastificada. Mas a ficha está errada de propósito. Vou te dar a certa.'], A: ['Não deixa a panela de pressão sozinha. Nunca. Eu fico olhando pra ela, e ela sabe.'], mae: [['Põe água até dar.', '>Até dar o quê?', 'Até dar.', '#Vocês fizeram <juntos|juntas>. Deu.']], pai: ['O segredo é ninguém estar olhando.'], avo: [['Um punhado disto, um pouco daquilo e uma conversa.', '#Você anotou “punhado”. A mão {dele|dela} era menor que a sua.']], sogro: ['Eu vou te falar, mas vou esquecer um ingrediente. Todo mundo esquece um. É tradição.'], tio: ['Aprendi com uma vizinha, que aprendeu com a rádio.'] } });
t('w5', { i: '🖼️', b: [3, 6], h: 1,
  d: ['Olha essa foto nossa. Olha a minha cara.', 'Achei uma foto nossa no fundo da gaveta.'],
  r: { _: ['Quem deixou a gente sair de casa assim?', 'Quem é essa pessoa atrás? Ninguém sabe. Está em todas.'], D: ['Eu lembro desse dia. A foto só pegou a parte parada.'], S: ['Boa foto.'], M: ['Olha a minha pele! Eu não sabia que eu era feliz. Alguém devia ter avisado.'], P: ['Eu era bonit{o|a} e ninguém me contou por escrito.'], R: ['Atrás tem a data? Tem que pôr a data. Me dá uma caneta.'], A: ['Tira cópia. Tira duas. Guarda em casas diferentes.'], mae: ['Você chorou antes e depois dessa foto. Durante, não. Foi um milagre de um segundo.'], pai: ['Fui eu que tirei. Está vendo o meu dedo no canto? É a minha assinatura.'], avo: ['Desta foto, só sobrou a gente e a cadeira.'], par: ['Você já me olhava desse jeito. Olha ali. Não era pra câmera.'], filho: ['Você está mais nov[o|a] do que eu estou agora. Que esquisito.'], irmao: ['Eu te belisquei um segundo antes. Dá pra ver.'], amigo: ['Apaga. Não, me manda. Depois apaga.'], jov: ['Que roupa é essa? Voltou à moda, inclusive.'], kid: ['Cadê eu? Eu estava na barriga? De quem?'], ex: ['Você ainda tem isso? … Me manda.'] } });
t('w6', { i: '🔍', g: 1, b: [3, 7],
  d: ['Fala uma verdade sobre mim. Eu aguento.', 'Se você pudesse mudar uma coisa em mim, mudava o quê?'],
  r: { _: ['Você pede desculpa pra móvel quando esbarra. Eu não mudaria isso nunca.', 'Você fala “já estou chegando” de dentro do banho.'], D: ['Você acha que incomoda. Não incomoda. Nunca incomodou.'], S: [['Você fala muito.', '#Pensou.', 'Eu gosto.']], M: ['Você me conta as coisas depois! Eu quero saber DURANTE.'], P: ['Você ri antes de acabar a piada. Estraga a piada. Salva o dia.'], R: ['Você começa bem e larga no fim. Hoje mesmo tem uma porta lá sem a última demão.'], A: ['Você não põe casaco. E não atende na primeira. O resto está bom.'], mae: ['Você é igualzinh[o|a] a mim. Era o que eu mais queria e o que eu mais temia.'], pai: ['Você desiste rápido de coisa difícil e demora pra desistir de gente. Eu prefiro assim.'], avo: ['Mudava o corte de cabelo. O resto Deus já mexeu.'], par: ['A toalha. Eu não vou falar mais nada. A toalha.'], filho: ['Você resolve antes de eu terminar de contar. Às vezes eu só queria contar.'], irmao: ['Você acha que era [o preferido|a preferida]. Era eu.'], amigo: ['Você some quando está mal e aparece quando está bem. Podia ser ao contrário.'], jov: ['Você entra no quarto sem bater. Bate e entra. Isso não é bater.'], ex: ['Você nunca perguntava se eu queria a última fatia. Você só olhava pra ela.'], sogro: ['Você come pouco. Ou come muito. Depende do que eu fiz.'] } });
})();
