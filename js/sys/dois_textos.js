/* BoboLife — Passa o celular: os textos (cenas, perguntas, linhas dos anos, fim). O motor está em dois.js. CARREGAR DEPOIS dele.

   Como escrever aqui:
   {X} quem está lendo · {Y} a outra pessoa · {P} o par de X · {Q} o par de Y · {C} o Caio (o amigo de todo mundo) · {pet} o cachorro
   Com artigo: {oY} {OY} {doY} {noY} {aoY} {proY} {peloY}; pronome: {eleY} {EleY} {deleY} {neleY} {loY}
   Gênero de quem lê: {o|a}; de outra pessoa: {Y:o|a}; dos dois juntos: {2:os dois|as duas}. Mãe: {aM} a sua, {aN} a do outro ({daM} {praN}...)
   Nas respostas cruzadas e nas revelações, {A} e {B} são os papéis (quem escolheu o quê).
   Efeitos: f alegria, b bolso, s saúde, l laço dos dois; Y/A/B na frente dizem de quem; #lig3 conta ligação; +nome guarda uma marca. */
'use strict';
(function () {
const B = window.B, VV = B && B.sys && B.sys.dois;
if (!VV) return;
const T = VV.T;

// ======================================================================
// CENAS COM VERSÃO: aconteceu com você, e o outro vai perguntar
// o: [opção, efeito, o que aconteceu, a verdade em uma frase] · f: mentiras prontas
// ======================================================================
const E = d => T.E.push(d);
E({ id: 'zoo', c: [1, 1], i: '🦥', t: 'Excursão ao zoológico', x: 'Você se perdeu da turma e foi parar na frente do bicho-preguiça. Ele estava acordado, o que já era notícia.', p: 'Onde você se meteu na excursão?', o: [
  ['Seguir a placa de saída', 'f2', 'A placa era do banheiro. Você passou quarenta minutos lá, porque tinha secador de mão.', 'Fiquei quarenta minutos no secador de mão do banheiro.'],
  ['Entrar na fila de outra escola', 'f6', 'Você almoçou, ganhou boné e voltou no ônibus errado. Tiveram que te devolver em Jundiaí.', 'Voltei no ônibus de outra escola e ganhei um boné.'],
  ['Ficar com o bicho-preguiça', 'f5', 'Ele levou vinte minutos para descer, olhou bem para você e subiu de novo. Te acharam às seis da tarde.', 'Passei a tarde esperando um bicho-preguiça descer da árvore.']],
  f: ['Fiquei o tempo todo atrás da professora.', 'Um pavão me bicou e eu fui parar na enfermaria.', 'O macaco levou a minha mochila e eu fui atrás.'] });
E({ id: 'dente', c: [1, 1], i: '🦷', t: 'O primeiro dente', x: 'Caiu o seu primeiro dente, no recreio, dentro de um pão com salsicha.', p: 'Cadê o seu dente?', o: [
  ['Engolir e não contar', 'f-2', 'Você passou três dias andando devagar, com medo de se morder por dentro.', 'Engoli o dente e passei três dias com medo de me morder por dentro.'],
  ['Vender', 'b6 f3', 'O Igor pagou duas figurinhas e pôs embaixo do travesseiro dele. A fada foi lá. Você considera isso roubo.', 'Vendi o dente pro Igor e a fada foi na casa dele.'],
  ['Plantar no vaso da diretora', 'f4', 'Você regou a semana inteira. Nasceu um pé de feijão. A diretora disse que já tinha plantado feijão, mas você viu a cara dela.', 'Plantei no vaso da diretora e nasceu um feijão.']],
  f: ['A fada levou e deixou dois reais.', 'Meu pai guardou na carteira, do lado da habilitação.', 'Caiu no ralo da quadra e ninguém quis pegar.'] });
E({ id: 'padre', c: [1, 2], i: '🌽', t: 'Festa junina', x: 'Na quadrilha da escola, você foi escalad{o|a} para celebrar o casamento. A batina era a toalha de mesa da cantina.', p: 'E o casamento da quadrilha, deu certo?', o: [
  ['Casar os noivos', 'b8 f3', 'Você casou, abençoou e passou o chapéu. Tinha catorze reais quando a professora percebeu.', 'Casei os noivos e cobrei catorze reais.'],
  ['Perguntar se alguém é contra', 'f4', 'Silêncio. Aí você mesm{o|a} levantou a mão. O noivo te agradeceu até a oitava série.', 'Eu mesm{o|a} fui contra, no meio do casamento.'],
  ['Fugir para a pescaria', 'f5', 'Você largou os noivos no altar e pescou nove prendas. Eram nove pentes.', 'Larguei os noivos lá e pesquei nove pentes.']],
  f: ['Esqueci o texto e cantei o hino do colégio.', 'Choveu bem na hora e ninguém casou.', 'A noiva desistiu e eu tive que devolver a aliança de pipoca.'] });
E({ id: 'vaso', c: [1, 2], i: '🏺', t: 'O vaso da sala', x: 'A bola pegou no vaso {daM}. Caiu em câmera lenta. Deu tempo de pensar em tudo, menos em segurar.', p: 'Que fim levou o vaso {daM}?', o: [
  ['Colar com chiclete', 'f3', 'Ficou firme até a hora da novela. Aí ele se inclinou devagar, como quem quer contar um segredo.', 'Colei com chiclete e ele caiu na hora da novela.'],
  ['Enterrar os cacos', 'f-3', 'Ela procurou por oito anos. Os cacos apareceram na obra da fossa, junto com a sua bola.', 'Enterrei no quintal, junto com a bola.'],
  ['Pôr uma planta no lugar', 'f5', 'Você pôs uma samambaia no chão, onde ele ficava. Ela elogiou a samambaia. Nunca falou do vaso.', 'Troquei por uma samambaia e ninguém comentou.']],
  f: ['Foi o gato da vizinha, eu vi.', 'Ela deu pra minha tia e se arrependeu.', 'Quebrou na mudança, dentro da caixa.'] });
E({ id: 'vulcao', c: [2, 2], i: '🌋', t: 'Feira de ciências', x: 'O seu vulcão estava pronto. A receita pedia uma colher de bicarbonato. Você tinha o pacote.', p: 'Ganhou a feira de ciências?', o: [
  ['Uma colher, como manda', 'f-2', 'O vulcão deu um arroto. Você levou menção honrosa, que é como a escola chama a pena.', 'O vulcão arrotou e eu levei menção honrosa.'],
  ['O pacote', 'f7', 'Evacuaram a escola. O bombeiro pediu a receita.', 'Evacuaram a escola por causa do meu vulcão.'],
  ['Trocar por uma batata com fio', 'f3', 'A batata acendeu uma luz por dois segundos. A luz era do corredor. Ninguém entendeu, nem a batata.', 'Apresentei uma batata que acendeu a luz do corredor.']],
  f: ['Roubaram o meu trabalho na véspera.', 'Ganhei, mas a medalha ficou na escola.', 'O jurado era alérgico a argila e passou direto.'] });
E({ id: 'secreto', c: [2, 2], i: '🎁', t: 'Amigo secreto', x: 'O limite era vinte reais. Você gastou os vinte em coxinha no caminho. Quem você tirou foi {oC}.', p: 'O que você deu pro {C} no amigo secreto?', o: [
  ['Embrulhar uma coisa de casa', 'f3', 'Você deu um saleiro. {OC} ficou com os olhos cheios d\'água: era o primeiro saleiro dele.', 'Um saleiro lá de casa. Ele quase chorou.'],
  ['Dar um vale-abraço', 'f2', 'Ele resgatou na hora, resgatou de novo na saída e em março veio mostrar que não tinha validade.', 'Um vale-abraço, e ele usa até hoje.'],
  ['Faltar com atestado', 'f-1', 'Você mesm{o|a} escreveu o atestado. O médico se chamava Dr. Doutor. Passou.', 'Nada. Faltei com atestado assinado pelo Dr. Doutor.']],
  f: ['Um carrinho de controle remoto, sem o controle.', 'Dinheiro num envelope, igual tio.', 'Uma meia. Uma só, porque a outra eu perdi.'] });
E({ id: 'onibus', c: [2, 2], i: '🚌', t: 'Sozinh{o|a} no ônibus', x: 'Era a primeira vez. Você entrou no ônibus errado com muita confiança.', p: 'Por que você demorou tanto pra voltar?', o: [
  ['Ir até o ponto final', 'f7', 'O motorista dividiu a marmita e mostrou foto dos netos. Foi um dos melhores almoços da sua infância.', 'Almocei com o motorista no ponto final.'],
  ['Descer e perguntar', 'f2', 'Você perguntou para uma senhora, que perguntou para outra. Às quatro da tarde você estava numa novena.', 'Fui pedir informação e acabei numa novena.'],
  ['Fingir que era ali mesmo', 'f3', 'Você desceu, andou com decisão e entrou numa loja de pneu. Saiu de lá com um calendário.', 'Desci no lugar errado e fingi interesse em pneu.']],
  f: ['O ônibus quebrou e a gente ajudou a empurrar.', 'Fiquei na biblioteca e perdi a hora.', 'Encontrei o prefeito na padaria e ele não parava de falar.'] });
E({ id: 'bode', c: [3, 3], i: '🐐', t: 'A noite do sítio', x: 'Em casa você disse que ia dormir {noC}. {NoC}, disseram que você estava em casa. Sobrou a noite inteira e um sítio com um bode.', p: 'Onde você dormiu naquela sexta?', o: [
  ['Soltar o bode', 'f8 +bode', 'O bode entrou na igreja às seis da manhã, junto com a primeira missa. Ficou até o fim e saiu em paz.', 'Soltei um bode e ele assistiu à missa das seis.'],
  ['Montar no bode', 'f5 s-4 +bode', 'Foram quatro metros. Você lembra de todos.', 'Num sítio. Montei num bode e andei quatro metros.'],
  ['Dormir perto do bode', 'f3 +bode', 'Ele ronca. De manhã faltava uma manga na sua blusa, e você ainda desconfia {doC}.', 'Dormi do lado de um bode e ele comeu a minha manga.']],
  f: ['{NoC}, fazendo trabalho de Geografia.', 'Na rodoviária, esperando um ônibus que não vinha.', 'Em casa, mas ninguém me viu entrar.'] });
E({ id: 'frango', c: [3, 3], i: '🐔', t: 'O primeiro bico', x: 'Inauguração de um restaurante. Você era o frango na calçada. Lá dentro fazia trinta e seis graus.', p: 'Por que você largou aquele emprego?', o: [
  ['Dançar até o fim', 'b7 s-5', 'Você desmaiou com tanto estilo que uma criança pediu bis.', 'Desmaiei vestid{o|a} de frango e uma criança pediu bis.'],
  ['Tirar a cabeça no meio da rua', 'b2 f4', 'Onze crianças viram um frango perder a cabeça e continuar falando. Duas ainda tocam no assunto.', 'Tirei a cabeça do frango na frente de onze crianças.'],
  ['Ir embora de frango', 'f6', 'Você pegou o ônibus assim mesmo. Um senhor te cedeu o lugar e perguntou de que granja você era.', 'Fui embora vestid{o|a} de frango, de ônibus, e me cederam o lugar.']],
  f: ['Fecharam por causa da vigilância.', 'Me trocaram pelo sobrinho do dono.', 'Eu era {bom|boa} demais e estava dando ciúme.'] });
E({ id: 'baixo', c: [3, 3], i: '🎸', t: 'A banda da escola', x: 'Faltou o baixista. Meses antes, para impressionar, você tinha dito que tocava baixo.', p: 'E o show da banda, como foi?', o: [
  ['Subir e fingir', 'f7', 'O baixo nem estava ligado. Um pai de aluno, que era músico, elogiou o seu silêncio.', 'Toquei o show inteiro com o baixo desligado.'],
  ['Apagar a luz', 'f4', 'Você mexeu no disjuntor e apagou o bairro. O show foi no escuro e até hoje dizem que foi o melhor.', 'Apaguei a luz do bairro pra não ter que tocar.'],
  ['Confessar no microfone', 'f5', '“Eu não toco nada”, você disse. Acharam que era o nome da música e cantaram junto.', 'Falei no microfone que não tocava nada e cantaram junto.']],
  f: ['Arrebentou uma corda na primeira música.', 'Toquei tão alto que a vizinha chamou a polícia.', 'Choveu no amplificador e cancelaram.'] });
E({ id: 'lata', c: [4, 5], i: '🥫', t: 'A sua vez de cozinhar', x: 'Doze pessoas esperando. Na cozinha tinha miojo, banana e uma lata sem rótulo.', p: 'O que você serviu naquele jantar?', o: [
  ['Abrir a lata', 'f-1', 'Era tinta. Ficou bonito.', 'Abri uma lata sem rótulo. Era tinta.'],
  ['Miojo com banana', 'f4', 'Todo mundo repetiu. Ninguém se olhou.', 'Miojo com banana. Repetiram.'],
  ['Pedir pizza e dizer que fez', 'b-4 f5', 'Pediram a receita da massa. Você inventou na hora e hoje ela é tradição na família {doC}.', 'Pedi pizza, disse que era minha e inventei a receita.']],
  f: ['Risoto. Queimei um pouco, mas era risoto.', 'Nada. No fim todo mundo já tinha jantado.', 'A lasanha congelada da minha tia.'] });
E({ id: 'direcao', c: [4, 4], i: '🚗', t: 'A prova de direção', x: 'O examinador entrou no carro com um pão na mão, bateu a porta e disse “vamos”.', p: 'E a prova de direção?', o: [
  ['Fazer o caminho da prova', 'f-3', 'Você fez tudo certo. Na lombada o pão caiu. Reprovad{o|a}.', 'Reprovei porque o pão do examinador caiu.'],
  ['Perguntar aonde ele quer ir', 'f6 +cnh', 'Vocês passaram no banco, na irmã dele e na escola do neto. Aprovad{o|a}, com elogio.', 'Levei o examinador pra resolver a vida dele e passei.'],
  ['Estacionar de primeira', 'f3 +cnh', 'Entrou lind{o|a} na vaga. A vaga era da ambulância. A ambulância também estava chegando.', 'Estacionei de primeira, na vaga da ambulância.']],
  f: ['Passei sem um erro sequer.', 'O carro morreu na ladeira e ficou por lá.', 'Derrubei os três cones e pedi desculpa pra cada um.'] });
E({ id: 'chave', c: [4, 6], i: '🗝️', t: 'Quarta-feira de cinzas', x: 'Você acordou com purpurina na orelha e uma chave no bolso. A chave não era sua.', p: 'Que chave é essa no seu chaveiro?', o: [
  ['Procurar a porta', 'f7', 'Demorou um mês. Era de um depósito com quarenta tubas. Você voltou lá mais vezes.', 'É de um depósito cheio de tuba. Eu vou lá de vez em quando.'],
  ['Jogar no rio', 'f-2', 'Um homem pulou atrás. Ele não disse nada. Você também não, e deixou só esta outra no lugar, por respeito.', 'A original eu joguei no rio e um homem pulou atrás.'],
  ['Pendurar no chaveiro', 'f3', 'Está lá até hoje. Você diz que é da casa de praia. Já convidou gente.', 'Não sei de onde é. Eu digo que é da casa de praia.']],
  f: ['Do armário da academia.', 'Da casa da minha avó, que nem existe mais.', 'Do cadeado da bicicleta que roubaram.'] });
E({ id: 'defeito', c: [5, 6], i: '👔', t: 'A entrevista', x: 'Perguntaram qual era o seu maior defeito. A sala ficou muito quieta.', p: 'E a entrevista, como foi?', o: [
  ['“Sou sincer{o|a} demais”', 'f-2', 'Pediram um exemplo. Você falou da gravata do diretor. Quem tinha dado a gravata era a outra entrevistadora.', 'Falei mal da gravata do diretor na frente de quem deu a gravata.'],
  ['“Durmo em qualquer lugar”', 's4 f3', 'Acharam que era piada. Dezoito minutos depois, apagaram a luz e saíram na ponta do pé.', 'Dormi no meio e apagaram a luz pra mim.'],
  ['“Não tenho”', 'f1', 'Anotaram alguma coisa. Quando saíram da sala, você virou o papel. Estava escrito “tem”.', 'Disse que não tinha defeito e anotaram que eu tinha.']],
  f: ['Cheguei na hora certa, no prédio errado.', 'Me ofereceram a vaga e eu pedi pra pensar.', 'Perguntaram de planilha e eu comecei a suar.'] });
E({ id: 'casorio', c: [5, 5], i: '🥂', t: 'O casamento {doC}', x: 'Depois do terceiro espumante, você estava com o microfone na mão. Ninguém lembra quem deu.', p: 'O que você aprontou no casamento {doC}?', o: [
  ['Cantar', 'f6', 'Era um hino. De onde, ninguém soube. Um garçom ficou em posição de sentido.', 'Cantei o hino de um país que ninguém reconheceu.'],
  ['Contar uma história do noivo', 'f2', 'Era uma história linda. A moça da história não era a noiva.', 'Contei uma história linda dele com outra moça.'],
  ['Só agradecer', 'f3', 'Você disse “obrigad{o|a}” e ficou quarenta segundos olhando para o nada. Três pessoas choraram.', 'Disse obrigad{o|a}, travei, e as pessoas choraram.']],
  f: ['Nada. Fui embora antes do bolo.', 'Caí no bolo, mas só do lado de trás.', 'Peguei o buquê e não quis devolver.'] });
E({ id: 'passagem', c: [5, 7], i: '✈️', t: 'Passagem barata', x: 'Você comprou uma passagem muito barata. Depois viu que o nome da cidade estava escrito diferente.', p: 'Cadê as fotos daquela viagem?', o: [
  ['Ir assim mesmo', 'f7 b-4', 'Tinha nove moradores. Em uma semana você virou o décimo e perdeu a eleição por um voto.', 'Era um lugar com nove moradores e eu quase fui eleit{o|a}.'],
  ['Fotografar no shopping', 'f2', 'Você postou uma palmeira da praça de alimentação. Alguém comentou “tô aqui também”.', 'Não fui. Tirei todas as fotos na praça de alimentação.'],
  ['Vender para outra pessoa', 'b5', 'O comprador foi, gostou, casou lá e te manda um queijo todo ano.', 'Vendi a passagem e o comprador me manda queijo todo ano.']],
  f: ['O celular caiu no mar no primeiro dia.', 'Choveu uma semana e eu só joguei baralho.', 'Fiquei três dias no aeroporto com um time de handebol.'] });
E({ id: 'sapateado', c: [5, 8], i: '👞', t: 'O vizinho de cima', x: 'Alguém sapateava em cima do seu quarto. Todo dia, às onze da noite. Com compromisso.', p: 'Você não ia reclamar do barulho?', o: [
  ['Subir para reclamar', 'f8', 'Era uma senhora de oitenta anos ensaiando para um concurso. Faltava par. Vocês ficaram em quarto lugar.', 'Subi pra reclamar e virei par de uma senhora de oitenta anos.'],
  ['Bater com a vassoura', 'f4', 'Sem querer, você bateu no ritmo. Ela respondeu. Hoje vocês se apresentam no salão de festas.', 'Bati com a vassoura no ritmo e agora a gente se apresenta.'],
  ['Dormir na banheira', 's-3', 'Funcionou. O encanador te encontrou lá na quinta e vocês fingiram que era visita.', 'Passei a dormir na banheira e o encanador me achou.']],
  f: ['Mandei uma carta anônima e assinei sem querer.', 'Liguei pro síndico, que era quem sapateava.', 'Comprei um tampão e perdi dentro do ouvido.'] });
E({ id: 'assembleia', c: [6, 9], i: '🏢', t: 'Assembleia do condomínio', x: 'Quarta-feira, 22h40. Ninguém queria ser síndico. O ar-condicionado fazia um barulho de reprovação.', p: 'Que fim levou aquela assembleia?', o: [
  ['Coçar a cabeça', 'f-4', 'Contaram como mão levantada. Eleit{o|a} por unanimidade, dois anos, sem reeleição e sem piedade.', 'Fui coçar a cabeça e me elegeram.'],
  ['Indicar quem faltou', 'f5', 'O morador do 42 foi eleito sem saber. Soube pelo elevador. Mudou de país.', 'Elegemos o do 42, que não estava, e ele mudou de país.'],
  ['Propor uma estátua', 'f6', 'Aprovaram por cansaço. É um pombo, em tamanho real, e pousam nele.', 'Propus uma estátua de pombo e aprovaram por cansaço.']],
  f: ['Faltou luz e todo mundo fugiu pela escada.', 'Fiquei de touca fingindo que estava com febre.', 'Brigaram por causa de uma bicicleta até as duas da manhã.'] });
E({ id: 'academia', c: [5, 8], i: '🏋️', t: 'Um ano de academia', x: 'Você pagou o plano anual. À vista. Saiu de lá se sentindo mais forte.', p: 'E a academia?', o: [
  ['Ir na segunda-feira', 'f-2 s2', 'Você ficou pres{o|a} na máquina de perna até a faxina, às onze. A moça da limpeza te deu café na boca.', 'Fui uma vez e fiquei pres{o|a} na máquina de perna.'],
  ['Ir só para tomar banho', 'f5', 'Um ano de água quente. Na recepção te conhecem pelo nome e pela toalha.', 'Vou todo dia, só pra tomar banho.'],
  ['Mandar {oC} no seu lugar', 'f3', 'Ele ficou forte com o seu nome. Tem uma foto dele na parede escrito você.', 'Mandei {oC} no meu lugar e a foto dele está lá com o meu nome.']],
  f: ['Três vezes por semana, religiosamente.', 'Fechou e não devolveram o dinheiro.', 'Machuquei o joelho no aparelho de braço.'] });
E({ id: 'palhaco', c: [7, 8], i: '🤡', t: 'O palhaço não veio', x: 'Festa do {C} Júnior, seis anos. Trinta crianças sentadas no chão. {OC} olhou para você.', p: 'Como você salvou a festa do {C} Júnior?', o: [
  ['Pôr o nariz', 'f-1', 'Foram quarenta minutos de silêncio. No fim, uma menina disse: “triste, mas bom”.', 'Fui o palhaço. Uma menina achou triste, mas bom.'],
  ['Fazer mágica', 'b-6 f4', 'Você fez sumir um relógio. Ainda não apareceu. O dono é advogado.', 'Fiz sumir o relógio de um advogado e não sei cadê.'],
  ['Contar história de terror', 'f6', 'Nenhuma daquelas crianças dormiu por duas semanas. Os pais fizeram um grupo só para falar de você.', 'Contei uma história de terror e os pais fizeram um grupo contra mim.']],
  f: ['Achei outro palhaço na rua. Era um fiscal.', 'Distribuí o bolo antes da hora e ninguém percebeu.', 'Liguei o karaokê e fui embora.'] });
E({ id: 'roubado', c: [6, 8], i: '🚙', t: 'O carro sumiu', x: 'Você fez boletim de ocorrência, chorou e ligou para o seguro. Aí lembrou onde tinha estacionado.', p: 'Acharam o seu carro?', o: [
  ['Contar para o delegado', 'f-3', 'Ele chamou os outros para ouvir. Você teve que repetir três vezes, uma delas em pé.', 'Eu tinha esquecido onde parei e contei isso pro delegado três vezes.'],
  ['Deixar o carro lá', 'b-8', 'Você mudou de caminho por quatro anos. Nasceu uma árvore no capô. Dá manga.', 'Sei onde está. Nasceu uma mangueira no capô e eu não volto lá.'],
  ['Roubar o próprio carro', 'f7', 'Três da manhã, de touca. Te prenderam por vinte minutos, com o documento do carro na mão.', 'Roubei o meu próprio carro e fui pres{o|a} por vinte minutos.']],
  f: ['Acharam em Goiás, com três pessoas morando dentro.', 'O guincho tinha levado e esqueceu de avisar.', 'Não, mas o ladrão devolveu o guarda-chuva pelo correio.'] });
E({ id: 'elevador', c: [6, 9], i: '🛗', t: 'Entre o sexto e o sétimo', x: 'O elevador parou. Dentro: você, um desconhecido e um bolo de aniversário que era dele.', p: 'Por que você faltou no almoço de domingo?', o: [
  ['Esperar', 'f2', 'Duas horas. Ninguém falou do bolo. Os dois só pensavam nele.', 'Fiquei duas horas pres{o|a} num elevador com um bolo que não era meu.'],
  ['Propor um pedaço', 'f4', 'A porta abriu no último pedaço. Do outro lado estava a aniversariante, de seis anos.', 'Comi o bolo de uma menina de seis anos no elevador.'],
  ['Cantar parabéns', 'f7', 'Vocês cantaram até o quarto andar ouvir. Desceram guaraná por uma corda. Durou a tarde toda.', 'Fiquei pres{o|a} no elevador e virou festa de um desconhecido.']],
  f: ['Dormi e acordei na segunda.', 'Fui, mas entrei no prédio errado e almocei lá.', 'Esqueci. Domingo eu esqueço de mim.'] });
E({ id: 'retiro', c: [8, 9], i: '🧘', t: 'Retiro de silêncio', x: 'Três dias sem falar, em doze parcelas. No primeiro almoço tinha um fio de cabelo na sua sopa.', p: 'E o retiro, te fez bem?', o: [
  ['Engolir em silêncio', 'f-2 s3', 'Você encontrou uma coisa dentro de você. Era o fio.', 'Engoli um fio de cabelo em nome da paz interior.'],
  ['Gritar', 'f7', 'O grito foi curto. Um monge gritou logo depois. Parece que ele esperava aquilo há seis anos.', 'Gritei no almoço e um monge gritou junto.'],
  ['Escrever um bilhete', 'f3', 'O bilhete passou por quarenta pessoas e voltou corrigido, com nota sete.', 'Reclamei por bilhete e ele voltou com nota sete.']],
  f: ['Fez. Chorei no segundo dia e plantei uma árvore.', 'Fui expuls{o|a} por roncar.', 'Era no feriado e virou churrasco.'] });
E({ id: 'pilha', c: [7, 8], i: '🏍️', t: 'Só uma pilha', x: 'Você saiu de casa só para comprar pilha. Passou na frente de uma vitrine e se viu nela.', p: 'Você saiu para comprar pilha. Cadê a pilha?', o: [
  ['Comprar a moto', 'b-14 f8', 'Você não sabe pilotar. Ela mora na sala. Combina com a cortina.', 'Comprei uma moto. Está na sala, porque eu não sei pilotar.'],
  ['Comprar o teclado', 'b-6 f5', 'Você aprendeu uma música. Os vizinhos também.', 'Comprei um teclado, e só sei uma música até hoje.'],
  ['Comprar a pilha', 'f-3', 'No caminho de volta bateu a sensação de ter perdido uma coisa grande. Era o controle.', 'Comprei a pilha. Aí cheguei em casa e tinha perdido o controle.']],
  f: ['Voltei com uma calça de couro. Só entrou uma vez.', 'Acabou a pilha do bairro inteiro.', 'Me matriculei num curso de mergulho. Moro longe do mar.'] });
E({ id: 'cracha', c: [8, 9], i: '📛', t: 'Vinte e cinco anos de formatura', x: 'Reencontro da turma. No seu crachá estava escrito {“Valdir”|“Vanda”}.', p: 'Você foi no reencontro da turma?', o: [
  ['Ser {Valdir|Vanda}', 'f7', 'Você descobriu que {Valdir|Vanda} é muito querid{o|a}, joga vôlei e deve dinheiro para seis pessoas.', 'Fui como {Valdir|Vanda} e me cobraram uma dívida.'],
  ['Corrigir com caneta', 'f1', 'A caneta estourou. Você passou a noite como uma mancha azul. Disseram que você não mudou nada.', 'Fui, a caneta estourou no crachá e disseram que eu não mudei nada.'],
  ['Ir para a festa ao lado', 'f6', 'Era o encontro nacional dos colecionadores de lápis. Você ganhou um lápis e um grupo de amigos.', 'Entrei na festa errada e hoje coleciono lápis.']],
  f: ['Fui. Todo mundo envelheceu, menos eu.', 'Não fui, estava com dor nas costas.', 'Fiquei no carro olhando e fui embora.'] });
E({ id: 'cruzeiro', c: [9, 10], i: '🛳️', t: 'O palestrante', x: 'Num cruzeiro, te confundiram com o palestrante. Já tinham apagado a luz.', p: 'Como foi o cruzeiro?', o: [
  ['Dar a palestra', 'f8 b6', '“Liderança no gelo”, uma hora. Aplaudiram de pé. Uma empresa de Blumenau mudou de ramo.', 'Dei uma palestra de uma hora no lugar de outra pessoa.'],
  ['Dizer que houve um engano', 'f4', 'Acharam que era a introdução. Você falou uma hora sobre não ser você.', 'Passei uma hora explicando que não era eu e aplaudiram.'],
  ['Fugir no bote', 's-3 f3', 'O bote estava amarrado no navio. Você remou a tarde inteira ao lado dele.', 'Remei uma tarde inteira num bote amarrado.']],
  f: ['Enjoei no porto, antes de sair.', 'Joguei bingo por sete dias e ganhei um chapéu.', 'Choveu e o capitão tinha medo de água.'] });
E({ id: 'luz', c: [9, 10], i: '🛸', t: 'Três da manhã', x: 'Tinha uma luz no seu quintal. Ela se mexia como quem procura alguma coisa.', p: 'É verdade que você viu um disco voador?', o: [
  ['Ir ver', 'f5', 'Era o vizinho, de lanterna, atrás da dentadura. Vocês procuraram até o sol nascer. Estava na boca.', 'Era o vizinho procurando a dentadura, que estava na boca.'],
  ['Filmar', 'f4', 'Quatro minutos do seu dedão. Passou na televisão, num programa sobre o assunto.', 'Filmei quatro minutos do meu dedo e passou na TV.'],
  ['Acenar', 'f-2', 'A luz acenou de volta. Você entrou, fechou a cortina e passou um café. Nunca mais se falou nisso.', 'Acenei e acenaram de volta. Eu fechei a cortina.']],
  f: ['Era balão. Era claramente um balão.', 'Vi, e ele pediu informação.', 'Eu estava sem óculos. Podia ser a lua.'] });
E({ id: 'nestor', c: [9, 11], i: '⚰️', t: 'O velório errado', x: 'Você só percebeu quando chegou perto. Não era o tio {doC}. Era um senhor chamado Nestor.', p: 'Você foi no velório do tio {doC}?', o: [
  ['Ficar até o fim', 'f3', 'Você chorou por Nestor. A família te chamou para almoçar. Você vai todo ano.', 'Fui no errado, chorei por um tal de Nestor e almoço com a família dele.'],
  ['Sair de fininho', 'f-2', 'Você saiu pela porta errada e carregou o caixão por vinte metros. Lado esquerdo, na frente.', 'Entrei no velório errado e acabei carregando o caixão.'],
  ['Falar umas palavras', 'f5', '“Nestor era um homem”, você começou. Todos concordaram. Foi o discurso mais elogiado do dia.', 'Fiz um discurso no velório de um homem que eu nunca vi.']],
  f: ['Fui, levei flor e fiquei no fundo.', 'Cheguei atrasad{o|a} e já tinha acabado.', 'Não fui. Estava com dor de dente.'] });
E({ id: 'vaca', c: [7, 9], i: '🐄', t: 'Concurso de vacas', x: 'Faltou jurado na exposição agropecuária. Você só tinha ido pelo milho.', p: 'Por que a sua foto saiu no jornal rural?', o: [
  ['Escolher a mais simpática', 'f5', 'Ela se chamava Doutora Sônia. O dono chorou. As outras vacas aceitaram bem.', 'Dei o prêmio de melhor vaca pela simpatia.'],
  ['Dar empate geral', 'f3', 'Vinte e duas vacas em primeiro lugar. Acabou a faixa. Usaram a sua echarpe e o seu cinto.', 'Empatei vinte e duas vacas e fiquei sem cinto.'],
  ['Eleger um cavalo', 'f6', 'Houve protesto. Houve recurso. O cavalo ainda usa a faixa.', 'Um cavalo ganhou o concurso de vaca e a culpa é minha.']],
  f: ['Era outra pessoa, só parecida comigo.', 'Comprei um trator sem querer no leilão.', 'Um porco fugiu e eu estava na frente.'] });
E({ id: 'bingo', c: [10, 11], i: '🎱', t: 'Bingo beneficente', x: 'Faltava o 22. Cantaram 72. Você já tinha gritado.', p: 'É verdade que você ganhou o bingo?', o: [
  ['Sustentar que era 22', 'f5 b4', 'O locutor duvidou de si mesmo. Você levou um leitão vivo para casa. Ele se chama Setenta e Dois.', 'Ganhei no grito e levei um leitão que se chama Setenta e Dois.'],
  ['Dizer que foi tosse', 'f2 s2', 'Te deram xarope, água e a cadeira da presidência. Você ficou com vergonha de levantar.', 'Fingi que era tosse e me deram xarope na frente de todo mundo.'],
  ['Comer a cartela', 'f4 s-2', 'Sem cartela, sem prova. A caneta ainda está um pouco na sua língua.', 'Gritei errado e comi a cartela.']],
  f: ['Ganhei uma batedeira, está no armário.', 'Nem fui, bingo me dá sono.', 'Acabou a luz quando faltava um número.'] });
E({ id: 'golpe', c: [9, 11], i: '📞', t: 'Sequestraram o cachorro', x: 'Ligaram pedindo resgate do seu cachorro. Era golpe. Você não tem cachorro nessa casa há uns anos.', p: 'Por que o banco te ligou?', o: [
  ['Pagar vinte reais', 'b-3', 'Você achou barato e ficou com pena do cachorro. Agora o golpista te manda foto de um.', 'Paguei vinte reais de resgate por um cachorro que não existe.'],
  ['Negociar', 'f6', 'Em uma hora ele estava falando da infância. Vocês se escrevem no Natal.', 'Conversei tanto com o golpista que ele virou meu amigo.'],
  ['“Pode ficar com ele”', 'f7', 'Ele ligou três dias depois, sem graça, perguntando o que fazer agora.', 'Falei pra ficarem com o cachorro e o golpista não soube o que fazer.']],
  f: ['Para oferecer cartão. Sempre é cartão.', 'Clonaram a minha conta e compraram um pula-pula.', 'Errei a senha tantas vezes que ficaram preocupados.'] });
E({ id: 'ganso', c: [8, 10], i: '🪿', t: 'Um ganso no carro', x: 'Você parou no posto. Um ganso entrou pela porta do passageiro e olhou para a frente.', p: 'Que pena branca é essa no seu banco?', o: [
  ['Levar para casa', 'f6', 'Ele mora na garagem. Recebe as encomendas. Uma vez assinou.', 'De um ganso. Ele mora na minha garagem.'],
  ['Deixar na delegacia', 'f2', 'Registraram tudo direitinho. No campo “profissão”, escreveram ganso.', 'De um ganso que eu entreguei na delegacia.'],
  ['Dirigir até ele cansar', 'f8 b-3', 'Vocês foram até o litoral. Ele molhou o pé e quis voltar. Foi uma das suas melhores viagens.', 'De um ganso que eu levei pra ver o mar.']],
  f: ['Do meu travesseiro, que rasgou na mudança.', 'De uma fantasia de anjo, longa história.', 'Deve ser de pombo. Pombo entra em tudo.'] });
E({ id: 'ouvido', c: [11, 11], i: '👂', t: 'Aparelho novo', x: 'Primeira noite com o aparelho de ouvido. Dá para escutar a casa do lado. Eles estão falando de você.', p: 'E o aparelho de ouvido, funciona?', o: [
  ['Ouvir até o fim', 'f7', 'Falavam bem. Você ficou parad{o|a} no escuro, sem saber o que fazer com aquilo.', 'Ouvi os vizinhos falando bem de mim a noite inteira.'],
  ['Responder', 'f5', '“Obrigad{o|a}”, você disse para a parede. A parede ficou quieta até quinta.', 'Agradeci um elogio pela parede e assustei os vizinhos.'],
  ['Ligar o rádio', 'f3', 'O aparelho pegou o rádio, o da polícia e uma rádio de Assunção. Você aprendeu um pouco de guarani.', 'Ele pega uma rádio do Paraguai e eu não desligo mais.']],
  f: ['Funciona, mas eu finjo que não.', 'Perdi no primeiro dia, dentro do arroz.', 'Hã?'] });
E({ id: 'fuga', c: [10, 11], i: '🪟', t: 'A fisioterapia', x: 'Terça-feira, dez da manhã. Mais uma série de elástico. A janela estava aberta e era térreo.', p: 'Por que a clínica te procurou?', o: [
  ['Pular e ir à padaria', 'f6', 'Você pediu um sonho e um café. O fisioterapeuta estava na mesa do lado, pelo mesmo motivo.', 'Fugi pela janela e encontrei o fisioterapeuta na padaria.'],
  ['Pular e pegar o primeiro ônibus', 'f8', 'Você desceu numa cidade vizinha, tomou caldo de cana e voltou com o joelho ótimo.', 'Pulei a janela, peguei um ônibus qualquer e o joelho sarou.'],
  ['Fechar a janela', 's6', 'Você fechou, fez a série e reclamou da corrente de ar. Na saída, abriu de novo, para o próximo.', 'Reclamaram que eu deixo a janela aberta pros outros fugirem.']],
  f: ['Esqueci o elástico na perna e vim embora com ele.', 'Queriam me usar no cartaz de antes e depois.', 'Troquei de casaco com alguém sem perceber.'] });
E({ id: 'baile', c: [10, 11], i: '💃', t: 'Baile da saudade', x: 'Te tiraram para dançar. A orquestra avisou: a próxima tem dezenove minutos.', p: 'É verdade que você caiu no baile?', o: [
  ['Dançar os dezenove', 's-3 f8', 'No minuto doze o seu quadril estalou no tempo certo. O maestro apontou para você.', 'Não caí. O meu quadril estalou e entrou na música.'],
  ['Pedir água no minuto três', 'f3', 'Você pediu água, depois cadeira, depois um táxi. Foi aplaudid{o|a} na saída, por engano.', 'Fui embora no minuto três e me aplaudiram.'],
  ['Trocar de par sem parar', 'f6', 'Você passou por vinte e uma pessoas, um garçom e uma coluna. A coluna conduzia bem.', 'Dancei com vinte e uma pessoas e uma coluna.']],
  f: ['Fiquei só na mesa do salgadinho.', 'Caí, mas parecia passo.', 'Meu sapato grudou no chão e eu saí de meia.'] });

// ======================================================================
// SOBRE O OUTRO: ninguém assina. Quem sofre descobre no fim
// o: [opção, efeito, o que você vê, linha que aparece na vida do outro, tipo, a revelação]
// tipo: 'm' maldade, 'b' bondade, '' sem revelação
// ======================================================================
const S = d => T.S.push(d);
S({ id: 'lagartixa', c: [1, 2], i: '🦎', t: 'A gaveta da professora', x: 'A professora abriu a gaveta e saiu uma lagartixa. Quem pôs foi {oY}. Só você viu.', o: [
  ['Contar no ouvido dela', 'Yf-5 f2', 'Ela agradeceu e te deu a chave do armário de giz. É um cargo de confiança.', 'Alguém contou que a lagartixa da gaveta era sua. Três dias sem recreio.', 'm', 'Quem contou da lagartixa foi {A}. Ganhou por isso a chave do armário de giz.'],
  ['Dizer que foi você', 'f-4 Yf4', 'Três dias sem recreio. {OY} passou na janela comendo um sonho e te deu tchau, sem saber de nada.', 'Outra pessoa levou a culpa pela sua lagartixa. A professora não quis dizer quem.', 'b', '{A} levou a culpa pela lagartixa de {B} e ficou três dias sem recreio, vendo os outros pela janela.'],
  ['Ficar quiet{o|a}', 'f-1', 'A turma toda ficou sem recreio. A lagartixa foi a única que saiu.', 'A turma toda pagou pela sua lagartixa. Alguém te olhou a semana inteira.', '', '']] });
S({ id: 'lancheira', c: [1, 1], i: '🍱', t: 'A lancheira trocada', x: 'Você abriu a lancheira errada. É a {doY}. Tem bolo de cenoura com a cobertura dura, daquela que quebra.', o: [
  ['Comer o bolo', 'f6 Yf-4', 'Foi o melhor bolo da sua vida. Isso atrapalhou os bolos seguintes.', 'Sumiu um bolo de cenoura da sua lancheira. Você suspeitou de todo mundo, em ordem alfabética.', 'm', 'O bolo de cenoura da lancheira quem comeu foi {A}. Não sobrou nem a cobertura.'],
  ['Comer só a cobertura', 'f4 Yf-3', 'Você devolveu um bolo careca. Fechou a lancheira com cuidado, para ele não pegar vento.', 'O seu bolo chegou sem cobertura. {AM} jurou que tinha posto.', 'm', '{A} comeu a cobertura do bolo de {B} e devolveu o resto careca.'],
  ['Pôr o seu lanche junto', 'f3 Yf6', 'Você pôs o seu pão com queijo do lado e devolveu. Passou o recreio com fome e se achando ótim{o|a}.', 'Apareceu um pão com queijo a mais na sua lancheira. Você achou que era promoção.', 'b', 'O pão com queijo a mais na lancheira de {B} era o lanche de {A}, que ficou sem.']] });
S({ id: 'desenho', c: [1, 2], i: '🖍️', t: 'O mural da escola', x: 'Só cabia mais um desenho no mural. Na mesa sobraram dois: o seu e o {doY}, que era um cavalo ou uma mesa.', o: [
  ['Pôr o seu', 'f4 Yf-2', 'O seu ficou no meio. Ninguém soube o que era, mas elogiaram as cores.', 'O seu desenho não entrou no mural. Disseram que não cabia. Tinha espaço.', 'm', 'Tinha um lugar no mural. {A} escolheu o próprio desenho e escondeu o de {B} atrás do armário.'],
  ['Pôr o {doY}', 'f2 Yf7', 'Você rasgou o seu e colou o outro bem reto. A legenda dizia “Cavalo”. Resolvido.', 'O seu desenho foi para o mural. Escreveram “Cavalo” embaixo. Era uma mesa, mas você deixou.', 'b', 'Quem pôs o desenho de {B} no mural foi {A}, no lugar do próprio.'],
  ['Colar um por cima do outro', 'f3 Yf2', 'De longe parecia um cavalo dirigindo. Foi para a exposição da cidade.', 'O seu desenho foi para a exposição da cidade, misturado com outro. Ninguém explicou.', '', '']] });
S({ id: 'bilhete', c: [2, 3], i: '💌', t: 'O bilhete no chão', x: '{OY} deixou cair um bilhete. É uma declaração de amor para alguém da sala, com três erros de português.', o: [
  ['Corrigir e entregar', 'f3 Yf7', 'Você consertou os três erros e pôs na mochila certa. O “coração” agora tem til.', 'O seu bilhete chegou aonde devia. E sem nenhum erro, o que te preocupou.', 'b', 'O bilhete de amor chegou porque {A} achou no chão, corrigiu e entregou.'],
  ['Ler em voz alta no ônibus', 'f5 Yf-9', 'Você fez voz de novela. O ônibus inteiro pediu bis. O motorista pediu silêncio, chorando.', 'Leram o seu bilhete no ônibus inteiro. Com voz de novela. Você foi a pé por um mês.', 'm', 'Quem leu o bilhete no ônibus, com voz de novela, foi {A}.'],
  ['Pôr de volta na mochila', 'Yf1', 'Você devolveu sem falar nada. Passou o ano olhando para as duas pessoas e torcendo.', 'Você perdeu o bilhete e no dia seguinte ele estava na mochila, dobrado de outro jeito.', '', '']] });
S({ id: 'cola', c: [2, 3], i: '📝', t: 'Prova de História', x: '{OY} está copiando a sua prova. Está copiando até o rabisco.', o: [
  ['Virar a folha para ajudar', 'Yf5', 'Você inclinou a prova e tirou o cotovelo. {EleY} tirou meio ponto a mais que você.', 'Você passou em História por um cotovelo que saiu da frente na hora certa.', 'b', '{A} viu {B} colando e virou a folha, para facilitar.'],
  ['Escrever bobagem', 'f5 Yf-7', 'Você escreveu que quem proclamou a República foi o Dr. Paulo, dentista. Depois apagou a sua.', 'Na sua prova estava escrito que um dentista proclamou a República. A professora leu para a sala.', 'm', 'Foi {A} quem escreveu na prova que um dentista proclamou a República, só para {B} copiar.'],
  ['Trocar o nome no fim', 'f4 Yf-3', 'Você pôs o nome {deleY} na sua prova e o seu na {deleY}. As duas tiraram cinco.', 'A sua prova de História voltou com a letra de outra pessoa. Você tirou cinco e não discutiu.', 'm', '{A} trocou os nomes nas provas. O cinco de {B} era do outro lado da carteira.']] });
S({ id: 'telefonema', c: [3, 4], i: '☎️', t: 'Onze e meia da noite', x: 'Ligou {aN}: “{Y} está aí com você?” Não estava. Você não fazia ideia.', irm: 'A mãe de vocês apareceu na porta do quarto: “Cadê {oY}?” Você não fazia ideia.', o: [
  ['“Está no banho”', 'Yf5 l2', '{EleY} ficou no banho até as três da manhã. {AN} achou um exagero de água.', 'Você chegou às três da manhã e perguntaram por que o banho demorou tanto. Você disse “espuma”.', 'b', 'Naquela noite, {A} jurou que {B} estava no banho. Por três horas e meia.'],
  ['“Não vejo faz dias”', 'Yf-8', 'Você ouviu um grito. Não era de alegria.', 'Alguém disse em casa que não te via fazia dias. Você passou o mês seguinte sendo vist{o|a} demais.', 'm', 'Quem disse que não via {B} fazia dias foi {A}. Podia ter dito qualquer outra coisa.'],
  ['Imitar a voz {deleY}', 'f6 Yf3', '“Oi, mãe, tá tudo bem”, você disse, fino. Ela pediu para você comprar pão. Você comprou.', 'Parece que você falou com a sua mãe naquela noite e prometeu pão. O pão apareceu.', 'b', '{A} imitou a voz de {B} para a mãe e ainda comprou o pão.']] });
S({ id: 'referencia', c: [4, 6], i: '📇', t: 'Pediram referência', x: 'Uma firma ligou para saber se {oY} é uma pessoa séria.', o: [
  ['Elogiar', 'Yb5', 'Você falou bem por dez minutos. No fim quase contratou {eleY} você mesm{o|a}.', 'Você foi chamad{o|a} para um trabalho extra. Disseram que “falaram muito bem”. Você desconfiou.', 'b', 'A referência que abriu a porta para {B} era de {A}, dez minutos sem respirar.'],
  ['Elogiar demais', 'f6 Yb8 Yf-2', 'Você disse que {eleY} fala alemão. Saiu. Não teve como recolher.', 'Te contrataram porque alguém disse que você fala alemão. Você passou um ano sorrindo para clientes de Munique.', 'm', 'Quem inventou que {B} falava alemão foi {A}.'],
  ['Contar a verdade', 'Yb-4', 'Você contou do guarda-chuva, do atraso e da vez da festa. A firma agradeceu a franqueza.', 'Uma vaga boa sumiu depois de “uma conversa com alguém próximo”.', 'm', 'A “conversa com alguém próximo” que tirou a vaga de {B} foi com {A}.']] });
S({ id: 'cobranca', c: [4, 6], i: '💸', t: 'Dinheiro emprestado', x: '{OY} te deve faz cinco meses. Hoje postou foto na praia, com um camarão do tamanho de um chinelo.', o: [
  ['Cobrar com nome falso', 'f5 Yb-5 Yf-3', 'As “Cobranças Unidas do Brasil” mandaram três mensagens. {EleY} pagou. Pagou para elas.', 'Uma tal de Cobranças Unidas do Brasil te achou na praia. Você pagou, com medo do nome.', 'm', 'As Cobranças Unidas do Brasil eram {A}, de pijama.'],
  ['Esquecer a dívida', 'b-4 Yb4', 'Você riscou da agenda. Riscou forte, para lembrar que esqueceu.', 'Você devia um dinheiro para alguém e a pessoa parou de cobrar. Você também parou de lembrar.', 'b', '{A} perdoou a dívida do camarão e nunca tocou no assunto.'],
  ['Pegar o liquidificador {deleY}', 'b2 Yf-3', 'Você saiu com ele debaixo do casaco. Deixou o copo, por educação.', 'Sumiu o seu liquidificador. Ficou só o copo. Você toma água nele.', 'm', 'O liquidificador de {B} passou a vida inteira na cozinha de {A}.']] });
S({ id: 'surpresa', c: [5, 7], i: '🎈', t: 'Festa surpresa', x: 'Estão armando uma festa surpresa para {oY}, por causa do emprego novo. {EleY} odeia festa surpresa. Já saiu correndo de uma.', o: [
  ['Avisar sem assinar', 'Yf5', 'Você enfiou um papel por baixo da porta: “Sábado, esteja com roupa.”', 'Chegou um papel sem assinatura: “Sábado, esteja com roupa.” Era festa surpresa. Você estava com roupa.', 'b', 'O bilhete “sábado, esteja com roupa” era de {A}.'],
  ['Deixar acontecer', 'f5 Yf-6', 'Você filmou. {EleY} estava de toalha, com uma coxa de frango na mão, e gritou primeiro.', 'Fizeram uma festa surpresa. Você estava de toalha. Tem vídeo. Alguém sabia e não avisou.', 'm', '{A} sabia da festa surpresa, sabia da toalha e filmou.'],
  ['Mudar a festa de endereço', 'f3 Yf2', 'Trinta pessoas gritaram “surpresa” para um senhor que abria a loja. Ele gostou muito.', 'Trinta pessoas te cumprimentaram na segunda-feira com cara de quem tinha te procurado no sábado.', 'b', '{A} mandou a festa surpresa de {B} para outro endereço. Um senhor chorou de alegria.']] });
S({ id: 'abelha', c: [5, 8], i: '🐝', t: 'Uma foto antiga', x: 'Numa gaveta, você achou uma foto {doY} aos onze anos, com cabelo de cuia, vestid{Y:o|a} de abelha.', o: [
  ['Mandar para o trabalho {deleY}', 'f6 Yf-5', 'Em uma hora era o fundo de tela de quarenta pessoas. O chefe pediu em alta resolução.', 'Uma foto sua de abelha apareceu no trabalho. Hoje ela é o crachá de visitante.', 'm', 'A foto de abelha chegou no trabalho de {B} pelas mãos de {A}.'],
  ['Emoldurar e deixar na porta', 'b-2 Yf6', 'Você tocou a campainha e correu, com a idade que tem.', 'Deixaram na sua porta uma foto sua de abelha, numa moldura boa. Você pôs na sala e disse que era um primo.', 'b', 'Quem emoldurou a abelha, tocou a campainha e correu foi {A}.'],
  ['Guardar', 'f2', 'Você pôs de volta. Uma arma dessas não se gasta à toa.', 'Você sonhou que era uma abelha. Acordou com a impressão de que alguém sabia.', '', '']] });
S({ id: 'envelope', c: [5, 9], i: '✉️', t: 'O tênis furado', x: '{OY} está sem dinheiro e não contou para ninguém. Você percebeu pelo tênis.', o: [
  ['Deixar um envelope na caixa', 'b-10 Yb12 Yf5', 'Você escreveu na frente: “não pergunta”. Voltou para casa a pé, para economizar.', 'Apareceu um envelope na sua caixa de correio. Dava para três meses. Na frente estava escrito “não pergunta”. Você não perguntou.', 'b', 'O envelope escrito “não pergunta” era de {A}, que passou aqueles três meses no arroz.'],
  ['Comentar com preocupação', 'Yf-6', 'Você contou para uma pessoa só. A pessoa era {oC}.', 'De repente todo mundo sabia que você estava sem dinheiro. Te ofereceram três caixas de roupa usada e um conselho.', 'm', '{A} espalhou que {B} estava sem dinheiro. Com preocupação.'],
  ['Chamar para jantar toda terça', 'b-3 Yf6 l5', 'Você disse que sempre sobra comida. Passou a cozinhar o dobro para poder sobrar.', 'Alguém sempre te chama para jantar na terça porque “sobrou”. Sobra há oito meses.', 'b', 'Nunca sobrou comida na terça. {A} cozinhava o dobro.']] });
S({ id: 'plantas', c: [5, 9], i: '🪴', t: 'As plantas {doY}', x: '{OY} viajou por um mês e deixou as plantas com você. Morreram na terça.', o: [
  ['Comprar iguais', 'b-5 Yf3', 'Você andou por seis floriculturas com foto. Uma delas voltou maior, e {eleY} elogiou o seu dedo.', 'Você voltou de viagem e as plantas estavam ótimas. Uma tinha mudado de espécie.', 'm', 'As plantas de {B} morreram todas na terça-feira. {A} comprou outras.'],
  ['Comprar de plástico', 'f4', 'Ficou perfeito. {EleY} continua regando.', 'As suas plantas nunca estiveram tão bonitas. Você rega todo dia. Elas não crescem, mas também não reclamam.', 'm', 'As plantas de {B} são de plástico desde aquela viagem. {A} deixou regar.'],
  ['Dizer que foi assalto', 'f3 Yf-2', 'Você disse que levaram só as plantas. Fez até um boletim.', 'Assaltaram a sua casa e levaram só as plantas. A polícia ainda está procurando a samambaia.', 'm', 'Nunca teve assalto. {A} esqueceu de regar e registrou o boletim.']] });
S({ id: 'exame', c: [7, 10], se: V => !V.cas, i: '🩺', t: 'Medo de médico', x: 'Faz quatro anos que {oY} inventa desculpa para não fazer exame. A última foi “feriado em Portugal”.', o: [
  ['Marcar no nome {deleY}', 'Ys16 Yf2', 'Você fez a voz {deleY} no telefone, confirmou o jejum e desligou suando.', 'Ligaram confirmando um exame que você não marcou. Você foi por educação. Acharam uma coisa pequena, a tempo.', 'b', 'O exame que {B} não marcou, e que achou a coisa a tempo, quem marcou foi {A}.'],
  ['Contar pra rua inteira', 'Ys9 Yf-4', 'Em quarenta minutos tinha três vizinhas na porta {deleY}. Uma de bolsa, uma com o carro ligado.', 'Três vizinhas apareceram na sua porta às sete da manhã: “Levanta, é jejum.” Alguém tinha contado.', 'b', 'Quem contou para a rua inteira que {B} fugia do exame foi {A}.'],
  ['Não se meter', 'Ys-4', 'Cada um cuida de si, você pensou. Depois pensou de novo, às duas da manhã.', 'Mais um ano sem exame. Desta vez era o Dia do Bombeiro.', '', '']] });
S({ id: 'jurado', c: [7, 10], i: '🎂', t: 'Concurso de bolo', x: 'Você é jurad{o|a} do concurso de bolo do bairro. {OY} inscreveu um bolo de mercado. Você viu a embalagem.', o: [
  ['Dar dez', 'Yf7', 'Você mastigou de olho fechado e escreveu “sabor de infância”. Era verdade: o mercado é antigo.', 'Você ganhou o concurso de bolo com um bolo de mercado. Alguém do júri sorriu demais.', 'b', '{A} viu a embalagem do bolo de {B}, deu dez e comeu a prova.'],
  ['Denunciar', 'f3 Yf-7', 'Você levantou a embalagem no alto, como nos filmes. Um senhor desmaiou.', 'Desclassificaram o seu bolo na frente do bairro inteiro. A denúncia foi anônima e dramática.', 'm', 'A denúncia do bolo de mercado foi de {A}, que ainda guarda a embalagem.'],
  ['Comer o bolo inteiro', 's-3 f5', 'Sem bolo, sem julgamento. Você passou a noite no pronto-socorro, com a consciência leve.', 'O seu bolo sumiu do concurso antes da prova. Encontraram só o pratinho.', 'b', 'O bolo de {B} não sumiu. {A} comeu tudo para ninguém descobrir que era de mercado.']] });
S({ id: 'poste', c: [8, 10], i: '🗣️', t: 'O boato', x: 'Está correndo um boato: viram {oY} conversando com um poste. Conversa longa.', o: [
  ['Desmentir', 'Yf3', 'Você foi de porta em porta. No fim, acreditavam em você, e tinham pena do poste.', 'Corria um boato sobre você e um poste. Alguém foi de porta em porta desmentir.', 'b', '{A} foi de porta em porta desmentir a história do poste.'],
  ['Melhorar o boato', 'f7 Yf-4', 'Agora o poste responde. Agora ele dá conselho.', 'Três pessoas te pediram para consultar o poste. Uma quer saber do emprego.', 'm', 'Quem inventou que o poste respondia foi {A}.'],
  ['Dizer que o poste era você', 'f4 Yf4', 'Você explicou que estava de cinza e parad{o|a}. Acharam mais estranho, mas mudou de assunto.', 'O boato sobre você acabou de repente. Agora falam de outra pessoa, que se veste de cinza.', 'b', '{A} disse para o bairro que era o poste, para pararem de falar de {B}.']] });
S({ id: 'batida', c: [8, 11], i: '🚧', t: 'No estacionamento', x: 'Você deu ré e bateu num carro. O carro é {doY}. Ninguém viu.', o: [
  ['Deixar um bilhete anônimo', 'b-6 Yb2', 'Você deixou dinheiro e escreveu “desculpa, foi um caminhão”. Caminhão não escreve, mas tudo bem.', 'Amassaram o seu carro e deixaram dinheiro com um bilhete: “desculpa, foi um caminhão”.', 'b', 'O caminhão que pediu desculpa por escrito era {A}, dando ré.'],
  ['Deixar o nome {doC}', 'f3 Yb-3', 'Você escreveu com a letra dele, que é fácil: parece um eletrocardiograma.', '{OC} amassou o seu carro e jura que não foi. Vocês ficaram um ano sem se falar.', 'm', 'Quem amassou o carro de {B} foi {A}. {OC} morreu jurando que não era ele, e não era.'],
  ['Ir embora assobiando', 'f-3 Yb-5', 'Você não sabe assobiar. Saiu só um vento.', 'Amassaram o seu carro. Uma testemunha disse que ouviu alguém tentando assobiar.', 'm', 'A pessoa que bateu no carro de {B} e saiu tentando assobiar era {A}.']] });
S({ id: 'radio', c: [9, 11], i: '📻', t: 'Uma história para o rádio', x: 'A rádio da cidade está lendo histórias dos ouvintes. Você pensou logo numa {doY}.', o: [
  ['Mandar uma bonita', 'f4 Yf10 l4', 'Você escreveu à mão, sem os nomes. Leram às quatro da tarde. Você ouviu de pé.', 'Você estava na padaria quando o rádio contou uma história que era a sua, sem dizer o nome. Você pediu para aumentarem.', 'b', 'A história que {B} ouviu no rádio da padaria quem mandou foi {A}.'],
  ['Mandar uma que dá vergonha', 'f7 Yf-3', 'O locutor riu tanto que entrou a vinheta. Repetiram na sexta, a pedidos.', 'O rádio contou uma história vergonhosa sem dizer o nome. A cidade inteira olhou para você.', 'm', '{A} mandou para o rádio a história mais vergonhosa de {B}. Duas vezes, porque pediram.'],
  ['Inventar uma', 'f4', 'Você contou que {eleY} salvou um trem. Ligaram da ferrovia.', 'Uma ferrovia te mandou uma placa de agradecimento. Você não sabe por quê. Pôs na sala.', 'b', 'A placa da ferrovia existe porque {A} contou no rádio que {B} salvou um trem.']] });
S({ id: 'corredor', c: [10, 11], se: V => !V.cas, i: '🏥', t: 'Uma noite no hospital', x: '{OY} passou mal, foi internad{Y:o|a} e pediu para não avisarem ninguém. A enfermeira é sua vizinha.', o: [
  ['Ficar no corredor', 's-2 Yf9 l5', 'Você passou a noite numa cadeira de plástico. Foi embora às seis, antes de {eleY} acordar.', 'Você passou uma noite no hospital. De manhã tinha um café ainda quente na cadeira do corredor, e ninguém na cadeira.', 'b', 'Na noite do hospital, quem estava na cadeira do corredor era {A}. O café era para {B}.'],
  ['Mandar flores sem cartão', 'b-3 Yf6', 'A moça da floricultura insistiu no cartão. Você escreveu “de ninguém”.', 'Chegaram flores no hospital com um cartão: “de ninguém”. Você guardou o cartão.', 'b', 'As flores “de ninguém” eram de {A}.'],
  ['Esperar {eleY} contar', 'f-3', '{EleY} nunca contou. Você nunca disse que sabia. Vocês almoçaram no domingo e falaram do tempo.', 'Você passou uma noite no hospital e não contou para ninguém. No domingo, te serviram primeiro.', 'b', '{A} soube da noite no hospital, viu que {B} não queria falar e serviu o prato primeiro.']] });
S({ id: 'repetida', c: [11, 11], i: '🔁', t: 'A mesma história', x: '{OY} contou a história do ônibus três vezes no mesmo almoço.', o: [
  ['Rir as três vezes', 'f3 Yf8 l4', 'Na terceira você riu mais, porque já sabia onde era bom.', 'Você contou a história do ônibus no almoço e riram como se fosse a primeira vez.', 'b', '{B} contou a história do ônibus três vezes no mesmo almoço. {A} riu nas três.'],
  ['Contar o final antes', 'f2 Yf-5', 'Você disse “e aí o motorista desceu”. A mesa riu. {EleY} parou com o garfo no ar.', 'Estragaram o fim da sua história do ônibus. Você ia chegar lá.', '', ''],
  ['Contar a sua por cima', 'f5 Yf4', 'Você contou a do velório. {EleY} contou a do ônibus de novo. Ninguém ouviu ninguém e foi ótimo.', 'No almoço, duas pessoas contaram história ao mesmo tempo. As duas acham que ganharam.', '', '']] });
S({ id: 'perfil', c: [9, 10], i: '🌹', t: 'Sozinh{Y:o|a} e ótim{Y:o|a}', x: '{OY} diz que está muito bem sozinh{Y:o|a}. Disse isso quatro vezes. Você sabe criar um perfil em site de namoro.', se: (V, q) => !V.cas && !V.p[1 - q].am, o: [
  ['Criar com uma foto boa', 'Yf8 +acha', 'Na descrição você pôs “ri alto e devolve pote”. Metade é mentira.', 'Alguém te criou num site de namoro. Você ia apagar, mas tinha uma mensagem engraçada. Vocês almoçam às quintas.', 'b', 'O perfil no site de namoro quem fez foi {A}. “Devolve pote” foi licença poética.'],
  ['Criar com uma foto péssima', 'f7 Yf5 +acha', 'Choveu mensagem. Tem público para tudo.', 'Alguém criou um perfil seu com aquela foto de boca aberta. Uma pessoa disse que também sai assim. Vocês almoçam às quintas.', 'm', '{A} pôs a foto de boca aberta no site de namoro de {B}. Funcionou, infelizmente.'],
  ['Acreditar', 'f1', 'Você acreditou. Na quinta vez que {eleY} disse, você acreditou menos.', 'Te perguntaram se você estava bem sozinh{o|a}. Você disse que sim e foi conferir.', '', '']] });
// o pote: dois encontros, vinte anos de distância. pote3 é para quem entrou no vai e volta
S({ id: 'pote1', c: [0, 0], i: '🫙', t: 'O pote', x: 'Faz oito meses que {oY} te mandou feijão num pote. Pote de vidro, com tampa que fecha de verdade. Não se acha mais.', o: [
  ['Devolver com bolo dentro', 'f3 l3 +pote=vai', 'Pote não se devolve vazio. {EleY} também sabe disso, e na semana seguinte ele voltou com torta.', 'O seu pote bom voltou para casa com bolo dentro. Você mandou de volta com torta. Agora ninguém sabe parar.', '', ''],
  ['Jurar que já devolveu', 'f2 Yf-3 +pote=meu', 'Você jurou com a mão no peito. O pote estava na mochila.', '{Y} jura que devolveu o seu pote. Você tirou tudo dos armários. Duas vezes.', 'm', 'O pote. {A} jurou que tinha devolvido. Estava na mochila.'],
  ['Devolver só a tampa', 'f5 Yf-4 +pote=tampa', 'Você entregou a tampa com naturalidade, como quem paga em parcelas.', '{Y} devolveu só a tampa do pote. Quando você perguntou do resto, disseram “que resto?”.', '', '']] });
S({ id: 'pote1c', c: [0, 0], i: '🫙', t: 'O pote', x: 'Tem um pote de vidro na cozinha, com tampa que fecha de verdade. É {doY}, de antes do casamento. Você levou para o trabalho e voltou sem ele.', o: [
  ['Achar e devolver cheio', 'f3 l3 +pote=vai', 'Estava na geladeira do trabalho, com o nome de outra pessoa. Voltou com bolo dentro. No dia seguinte ele reapareceu na sua mochila, com torta.', 'O seu pote bom voltou para casa com bolo dentro. Você mandou de volta com torta. Agora ninguém sabe parar.', '', ''],
  ['Jurar que nunca pegou', 'f2 Yf-3 +pote=meu', 'Você jurou com a mão no peito. O pote estava na sua gaveta do trabalho, cheio de clipe.', '{Y} jura que nunca pegou o seu pote. Você tirou tudo dos armários. Duas vezes.', 'm', 'O pote. {A} jurou que nunca tinha pegado. Estava no trabalho, cheio de clipe.'],
  ['Devolver só a tampa', 'f5 Yf-4 +pote=tampa', 'Você pôs a tampa no armário com naturalidade, como quem paga em parcelas.', 'Apareceu no armário só a tampa do seu pote. Quando você perguntou do resto, disseram “que resto?”.', '', '']] });
S({ id: 'pote2c', c: [0, 0], i: '🫙', t: 'O pote, de novo', x: 'Acabou a luz e você foi procurar vela na gaveta {doY}. Atrás das pilhas, estava o seu pote.', o: [
  ['Pegar e não falar nada', 'f7 Yf-3 +pote=eu', 'Você saiu com ele debaixo da blusa, na ponta do pé, dentro da sua própria casa.', 'Sumiu um pote da sua gaveta. Você não pode reclamar, porque ele não era seu.', 'm', 'Quem tirou o pote da gaveta foi {A}, debaixo da blusa.'],
  ['Lavar e pôr de volta', 'f4 l5 +pote=la', 'Você lavou, secou e pôs atrás das pilhas. Um casamento inteiro cabe numa gaveta.', 'O pote da sua gaveta apareceu lavado. Você ficou parad{o|a} um tempo olhando para ele.', 'b', '{A} achou o pote na gaveta de {B}, lavou e pôs de volta. Nunca tocou no assunto.'],
  ['Trocar por um de plástico', 'f6 Yf-2 +pote=eu', 'Mesma altura, mesma cor de feijão no fundo. Você tinha comprado esse outro havia meses, esperando.', 'O pote de vidro da sua gaveta virou de plástico. Você não comentou com ninguém, para não parecer dodói.', 'm', '{A} trocou o pote de vidro por um de plástico. Tinha comprado o outro meses antes.']] });
S({ id: 'pote3c', c: [0, 0], i: '🫙', t: 'A vez do pote', x: 'O pote vai e volta entre vocês há vinte anos, sempre cheio. Hoje é você quem enche. {OY} sai em dez minutos. Em casa só tem gelo.', o: [
  ['Pôr o gelo', 'f6 l2 +pote=la', 'Você entregou com solenidade. {EleY} agradeceu, provou e disse que faltava sal.', 'O pote veio com gelo. Você agradeceu, provou e disse que faltava sal.', '', ''],
  ['Pôr um bilhete dentro', 'f5 Yf6 l5 +pote=la', 'Você escreveu “te devo uma torta”. Virou o recheio oficial: o papel vai e volta até hoje.', 'O pote veio com um papel: “te devo uma torta”. Você devolveu o papel, com juros.', '', ''],
  ['Entregar vazio', 'f-4 Yf-5 l-4 +pote=la', 'Você entregou vazio. {2:Os dois|As duas} olharam para dentro ao mesmo tempo. Fez eco.', 'O pote veio vazio. Depois de vinte anos. Você lavou assim mesmo, para ter o que fazer.', '', '']] });
S({ id: 'pote2', c: [0, 0], i: '🫙', t: 'O pote, de novo', x: 'Você foi beber água na casa {doY}. No armário de cima, atrás de um bule, estava o pote.', o: [
  ['Pegar e não falar nada', 'f7 Yf-3 +pote=eu', 'Você saiu com ele debaixo da blusa, andando como quem está com dor de barriga.', 'Sumiu um pote do seu armário de cima. Você não pode reclamar, porque ele não era seu.', 'm', 'Quem tirou o pote do armário de cima foi {A}, debaixo da blusa.'],
  ['Lavar e pôr de volta', 'f4 l5 +pote=la', 'Você lavou, secou e pôs atrás do bule. Trinta anos de briga cabem num armário.', 'O pote do armário de cima apareceu lavado. Você ficou parad{o|a} um tempo olhando para ele.', 'b', '{A} achou o pote no armário de {B}, lavou e pôs de volta. Nunca tocou no assunto.'],
  ['Trocar por um de plástico', 'f6 Yf-2 +pote=eu', 'Mesma altura, mesma cor de feijão no fundo. Você estava com esse outro na bolsa havia meses, esperando.', 'O pote de vidro do armário de cima virou de plástico. Você não comentou com ninguém, para não parecer dodói.', 'm', '{A} trocou o pote de vidro por um de plástico. Andava com ele na bolsa havia meses.']] });
S({ id: 'pote3', c: [0, 0], i: '🫙', t: 'A vez do pote', x: 'O pote foi e voltou por vinte anos, sempre cheio. Hoje ele está com você. {OY} chega em dez minutos. Em casa só tem gelo.', o: [
  ['Pôr o gelo', 'f6 l2 +pote=la', 'Você entregou com solenidade. {EleY} agradeceu, provou e disse que faltava sal.', 'O pote veio com gelo. Você agradeceu, provou e disse que faltava sal.', '', ''],
  ['Pôr um bilhete dentro', 'f5 Yf6 l5 +pote=la', 'Você escreveu “te devo uma torta”. Virou o recheio oficial: o papel vai e volta até hoje.', 'O pote veio com um papel: “te devo uma torta”. Você devolveu o papel, com juros.', '', ''],
  ['Devolver vazio', 'f-4 Yf-5 l-4 +pote=la', 'Você devolveu vazio. {2:Os dois|As duas} olharam para dentro ao mesmo tempo. Fez eco.', 'O pote voltou vazio. Depois de vinte anos. Você lavou assim mesmo, para ter o que fazer.', '', '']] });

// ======================================================================
// CRUZADAS: os dois respondem a mesma coisa, sem ver a resposta do outro
// r: chave = opções escolhidas em ordem; quando são diferentes, {A} escolheu a primeira e {B} a segunda
// ======================================================================
const C = d => T.C.push(d);
C({ id: 'vidro', c: [1, 2], i: '🪟', t: 'O vidro da diretoria', x: 'A bola quebrou o vidro da diretoria. Vocês foram chamados em salas separadas. “Quem foi?”', o: ['“Fui eu”', '“Foi {oY}”', '“Foi um pássaro”'], r: {
  '00': ['l8 f3', 'Os dois disseram “fui eu”. A diretora não soube quem castigar e deu uma advertência para a bola.'],
  '11': ['l-6 f-4', 'Um apontou para o outro. Duas semanas de castigo, na mesma sala, na mesma mesa, sem se olhar.'],
  '22': ['l6 f5', 'Os dois disseram “foi um pássaro”. Sem combinar. Passaram a tarde na diretoria desenhando o suspeito.'],
  '01': ['l-7 Af-5 Bf-2', '{A} disse “fui eu”. {B} disse “foi {A}”. A diretora achou muito prático.'],
  '02': ['l3 Af-2', '{A} confessou. {B} falou de um pássaro, com detalhes. O pássaro também levou advertência.'],
  '12': ['l-4 Bf-3', '{B} falou de um pássaro. {A} entregou {B}. Perguntaram se {B} era o pássaro.']} });
C({ id: 'cinquenta', c: [1, 2], i: '💵', t: 'Cinquenta reais', x: 'Tinha uma nota de cinquenta no chão da padaria. Os dois viram ao mesmo tempo.', o: ['Dividir', 'Pegar e correr'], r: {
  '00': ['l7 b4 f3', 'Vinte e cinco para cada um. Os dois gastaram em figurinha. Vieram as mesmas.'],
  '11': ['l-3 f4', 'Os dois agarraram e correram, cada um para um lado. Cada um chegou em casa com meia nota.'],
  '01': ['l-6 Bb8 Af-5', '{A} disse “a gente divide”. {B} já estava na esquina.']} });
C({ id: 'barraca', c: [2, 3], i: '⛺', t: 'Um barulho lá fora', x: 'Acampamento. Uma barraca, duas pessoas, meia-noite. Alguma coisa respira do lado de fora.', o: ['Sair para ver', 'Fingir que está dormindo', 'Empurrar {oY}'], r: {
  '00': ['l7 f4', 'Os dois saíram juntos, com uma frigideira cada. Era uma vaca. A vaca se assustou mais.'],
  '11': ['l2 f-2', 'Os dois fingiram dormir até as seis. Um ouviu o outro fingindo. Ninguém disse nada.'],
  '22': ['l1 f5', 'Um empurrou o outro ao mesmo tempo. A barraca desmontou e o barulho foi embora ofendido.'],
  '01': ['l3 Af5 Bf-3', '{A} saiu e encontrou uma vaca. {B} roncou tão falso que a vaca olhou.'],
  '02': ['l-1 Af2', '{A} já estava saindo quando {B} empurrou. Saiu voando. A vaca lembra.'],
  '12': ['l-4 Af-4', '{A} fingia que dormia. {B} empurrou assim mesmo. {A} saiu rolando, de olho fechado, até a vaca.']} });
C({ id: 'azul', c: [3, 3], i: '💈', t: 'Cabelo azul', x: 'Vocês combinaram: hoje à noite, cada um no seu banheiro, os dois pintam o cabelo de azul.', o: ['Pintar', 'Não pintar e levar a câmera'], r: {
  '00': ['l9 f7', 'Os dois azuis. A escola chamou as famílias. A foto existe e ninguém nunca vai conseguir apagar.'],
  '11': ['l2 f4', 'Ninguém pintou. Os dois chegaram com a câmera na mão e ficaram se filmando por um tempo.'],
  '01': ['l-8 Af-8 Bf6', '{A} chegou azul. {B} chegou com a câmera. {A} foi a única pessoa azul da formatura. A foto é em alta resolução.']} });
C({ id: 'festa', c: [3, 4], i: '🎉', t: 'Meia-noite', x: 'Vocês prometeram ir embora juntos à meia-noite. À meia-noite a festa ficou boa.', o: ['Cumprir o combinado', 'Ficar só mais um pouco'], r: {
  '00': ['l7 f-1', 'Meia-noite em ponto, os dois na porta. Foram embora ouvindo a festa melhorar. Dividiram um cachorro-quente.'],
  '11': ['l4 f7 s-3', 'Os dois ficaram. Saíram com o sol, um segurando o sapato do outro.'],
  '01': ['l-6 Af-5 Bf4', '{A} esperou na calçada até as duas. {B} mandou “tô indo” seis vezes.']} });
C({ id: 'conta', c: [4, 6], i: '🧾', t: 'A conta', x: 'Jantar só de vocês. A conta chegou e pousou bem no meio da mesa.', o: ['Pagar tudo', 'Dividir', 'Ir ao banheiro'], r: {
  '00': ['l6 f4', 'Os dois puxaram o cartão. Discutiram tanto que o garçom pagou para {2:eles|elas} irem embora.'],
  '11': ['l3', 'Dividiram até o palito. Sobrou um centavo. Está com um de vocês, e o outro sabe.'],
  '22': ['l1 f6', 'Os dois foram ao banheiro. Se encontraram na janela. A janela era pequena para dois.'],
  '01': ['l3 Ab-6 Bb-1', '{A} quis pagar tudo. {B} quis dividir. {A} pagou tudo e {B} dividiu a sobremesa.'],
  '02': ['l-4 Ab-7 Bb4', '{A} pagou. {B} voltou do banheiro no segundo exato, com a mão molhada: “quanto deu?”'],
  '12': ['l-5 Ab-4 Af-3', '{A} esperou {B} voltar do banheiro para dividir. O restaurante fechou. {A} ajudou a subir as cadeiras.']} });
C({ id: 'segredo', c: [4, 7], i: '🤫', t: 'Um segredo {doC}', x: '{OC} te contou, só para você, que vai largar tudo e abrir uma fábrica de gelo no Ceará. Pediu segredo, principalmente com {oY}.', o: ['Guardar', 'Contar {proY}'], r: {
  '00': ['l3 f-1', '{OC} contou para os dois, separado. Vocês passaram um mês se olhando estranho, cada um achando que só ele sabia.'],
  '11': ['l7 f6', 'Os dois contaram na mesma hora, na mesma frase, com a mesma cara. {OC} tinha pedido segredo para a cidade toda.'],
  '01': ['l-2 Bf-2', '{B} contou. {A} já sabia e fez cara de surpresa. Foi uma cara muito ruim.']} });
// casal já mora na mesma casa: o cachorro e o pote têm versão própria
C({ id: 'gato', c: [0, 0], re: 'casal', i: '🐕', t: 'O prédio não aceita cachorro', x: 'Um vira-lata seguiu vocês dois por nove quarteirões e sentou na porta. O prédio não aceita cachorro. Ele ainda não sabe.', o: ['Pôr para dentro', 'Falar com o síndico', 'Dizer que é um gato'], r: {
  '00': ['l5 f5 +pet=2', 'Ninguém discutiu. Ele dormiu no meio da cama, atravessado. Continua lá.'],
  '11': ['l4 f3 +pet=2', 'Foram os dois falar com o síndico. O cachorro foi junto e sentou na cadeira dele. Aprovado por unanimidade.'],
  '22': ['l6 f6 +pet=2', 'Os dois disseram que era um gato, sem combinar. Está no regulamento até hoje: “gato grande, late”.'],
  '01': ['l4 Af3 +pet=2', '{A} pôs para dentro enquanto {B} pedia licença. O síndico disse que não. O cachorro já estava no sofá.'],
  '02': ['l5 Af3 +pet=2', '{A} pôs para dentro. {B} jurou que era um gato. O gato latiu. O vizinho respeitou.'],
  '12': ['l4 +pet=2', '{A} pediu autorização para um cachorro. {B}, para um gato. Aprovaram o gato.']} });
C({ id: 'cachorro', c: [5, 7], se: V => !V.cas, i: '🐕', t: 'Um cachorro no meio', x: 'Um vira-lata seguiu vocês dois por nove quarteirões. Agora sentou, exatamente no meio. Alguém tem que ficar com ele.', o: ['Fica comigo', 'Fica com {oY}', 'Ele que escolha'], r: {
  '00': ['l3 f5 +pet=2', 'Os dois quiseram. Ele passa três dias e meio em cada casa e engordou em dobro.'],
  '11': ['l-2 f-1 +pet=3', 'Um empurrou para o outro, com educação. Ele ouviu tudo, levantou e foi morar com o porteiro.'],
  '22': ['l5 f4 +pet=2', 'Mandaram ele escolher. Ele deitou no meio e dormiu quatro horas. Vocês ficaram lá. Ficou decidido que é dos dois.'],
  '01': ['l5 Af8 +pet=A', 'Fácil: {A} queria e {B} ofereceu. Ele foi com {A} e olhou para trás só uma vez.'],
  '02': ['l1 Af5 +pet=A', '{A} chamou. {B} disse “ele que escolha”. Ele escolheu quem tinha chamado, porque é cachorro, não juiz.'],
  '12': ['l2 +pet=B', '{A} empurrou para {B}. {B} mandou escolher. Ele escolheu {B} e nunca perdoou {A}.']} });
C({ id: 'bolao', c: [6, 9], i: '🎟️', t: 'O bilhete premiado', x: 'Vocês ganharam um bolão. O bilhete foi rasgado no meio, metade com cada um, por confiança. O prêmio só sai com as duas metades.', o: ['Levar a sua metade', 'Dizer que perdeu, e esperar'], r: {
  '00': ['l7 b16 f6', 'Colaram com fita na porta da lotérica. Dava uma viagem para cada um. Foram para o mesmo lugar, sem saber, e se encontraram no buffet.'],
  '11': ['l-9 f-6', 'Os dois “perderam” a metade. O prazo venceu numa quarta. As duas metades continuam em duas gavetas.'],
  '01': ['l-8 Af-7 Bb-2', '{A} levou a metade. {B} disse que tinha perdido e pediu para “ver a outra”. {A} entendeu na hora. Ninguém recebeu nada.']} });
C({ id: 'ceia', c: [7, 10], i: '🍗', t: 'A ceia', x: 'Natal na casa de vocês todos. Cada um ficou de levar uma coisa. Ninguém lembrou de combinar o quê.', o: ['Levar o peru', 'Levar refrigerante', 'Levar farofa'], r: {
  '00': ['l3 b-5 f4', 'Dois perus na mesma mesa, se encarando. Pareciam em reunião. Comeram peru até fevereiro.'],
  '11': ['l1 f-2', 'Doze litros de guaraná e um pote de azeitona que já estava lá. A mesa ficou muito clara.'],
  '22': ['l-2 f5', 'Duas farofas. Uma tinha passa. A família se dividiu e ainda não se juntou.'],
  '01': ['l5 f5', '{A} levou o peru. {B} levou o refrigerante. Pareciam gente organizada. Tiraram foto para provar.'],
  '02': ['l6 f7', '{A} levou o peru, {B} levou a farofa. Um tio levantou, olhou para a mesa e voltou para o Natal.'],
  '12': ['l2 f2', 'Refrigerante de {A} e farofa de {B}. Jantaram areia com bolinha. Às onze pediram pizza.']} });
C({ id: 'presente', c: [7, 10], i: '🎁', t: 'Sem presente', x: 'Aniversário de vocês, no mesmo dia, como sempre. Ficou combinado: este ano, ninguém dá presente.', o: ['Cumprir', 'Comprar escondido', 'Comprar para si e agradecer {aoY}'], r: {
  '00': ['l1 f-3', 'Ninguém deu nada. Os dois passaram o dia inteiro perto da porta, por via das dúvidas.'],
  '11': ['l9 b-4 f8', 'Os dois compraram. Era a mesma luminária. Trocaram e cada um ficou com a sua.'],
  '22': ['l4 b-4 f7', 'Os dois se presentearam e agradeceram ao outro, comovidos. Foi o aniversário mais honesto de todos.'],
  '01': ['l-2 Af-5 Bf2 Bb-3', '{B} apareceu com um embrulho enorme. {A} apareceu com um “mas a gente combinou”.'],
  '02': ['l1 Bf6', '{B} agradeceu muito o relógio que ganhou de {A}. {A} disse “de nada” e foi conferir a carteira.'],
  '12': ['l5 Bf8', '{A} deu um presente para {B}. {B} já tinha dado um para si em nome de {A}. Agradeceu duas vezes.']} });
C({ id: 'estrada', c: [7, 10], i: '🗺️', t: 'Quilômetro 214', x: 'Viagem de carro. O mapa manda entrar à direita. À direita tem um lago.', o: ['Obedecer ao mapa', 'Perguntar no posto', '“Eu sei o caminho”'], r: {
  '00': ['l3 f4 s-2', 'Obedeceram. O carro boiou um pouco, o que ninguém esperava. Tem gente que visita o lugar.'],
  '11': ['l5 f5', 'O homem do posto explicou por vinte minutos, com os dois braços. Chegaram na cidade errada, e era melhor.'],
  '22': ['l-3 f6', 'Os dois sabiam o caminho. Eram caminhos diferentes. Foram pelos dois lados e se perderam duas vezes.'],
  '01': ['l1 f2', '{A} acreditou no mapa. {B} quis perguntar no posto. O posto era do outro lado do lago.'],
  '02': ['l-3 Bf-3', '{A} com o mapa, {B} com a memória. Chegaram ontem, segundo {A}. Anteontem, segundo {B}.'],
  '12': ['l2 Af4', '{B} sabia o caminho. {A} desceu e perguntou assim mesmo. {B} ainda não olhou para o lado.']} });
C({ id: 'acucar', c: [9, 11], i: '🍩', t: 'Trinta dias sem doce', x: 'Vocês fizeram um trato, com aperto de mão: um mês sem açúcar. Hoje é dia nove. Tem um sonho em cima da mesa.', o: ['Aguentar', 'Comer escondido', 'Comer e contar'], r: {
  '00': ['l5 s8 f-2', 'Trinta dias. Os dois emagreceram e ficaram insuportáveis. O bairro fez uma vaquinha de brigadeiro.'],
  '11': ['l4 f6 s-2', 'Os dois comeram escondido. Se encontraram na padaria, os dois de boné.'],
  '22': ['l7 f5', 'Um ligou para confessar. Dava ocupado: o outro estava ligando para confessar.'],
  '01': ['l-4 As6 Bf-2', '{A} aguentou os trinta dias. {B} também, segundo {B}, com açúcar no bigode do sorriso.'],
  '02': ['l3 As6 Bf4', '{A} resistiu. {B} ligou de boca cheia para dizer que tinha acabado. {A} ouviu mastigar.'],
  '12': ['l2 Af-3', '{B} comeu e contou. {A} disse “que vergonha”, escondendo o prato com o cotovelo.']} });
C({ id: 'rua', c: [10, 10], i: '🏘️', t: 'E se…', x: 'Num domingo alguém falou: a casa do lado está à venda. Vocês poderiam morar perto, para dividir o remédio e a conta de luz.', se: V => !V.cas, o: ['Na mesma casa', 'Na mesma rua', 'Cada um no seu bairro'], r: {
  '00': ['l10 f8 +junto=casa', 'Os dois disseram “na mesma casa”. A primeira briga foi sobre a posição da saboneteira. Durou um ano e foi ótima.'],
  '11': ['l7 f6 +junto=rua', 'Uma casa em frente da outra. Vocês se dão bom dia pela janela, e às vezes de binóculo.'],
  '22': ['l1', 'Cada um no seu bairro. Vocês continuam se vendo na metade do caminho, num banco que já tem o formato.'],
  '01': ['l5 f4 +junto=rua', '{A} queria a mesma casa. {B}, a mesma rua. Ficou a rua, com chave trocada. {A} usa a chave.'],
  '02': ['l-3 Af-4', '{A} ofereceu a casa. {B} disse que era longe da padaria. Os dois sabem que não é.'],
  '12': ['l2 f2', '{A} comprou uma casa na rua de {B}. {B} disse “que coincidência” e mudou a planta de lado para dar tchau.']} });
C({ id: 'volante', c: [11, 11], i: '🔑', t: 'O médico foi claro', x: 'O médico disse que um dos dois não deve mais dirigir. Não quis dizer qual.', o: ['Entregar a sua chave', 'Esconder a chave {doY}'], r: {
  '00': ['l7 f2', 'Os dois entregaram a chave. O médico ficou com dois carros. Hoje vocês andam de ônibus e mandam no motorista.'],
  '11': ['l4 f6', 'Um escondeu a chave do outro. Ninguém achou nenhuma das duas. O médico disse que servia.'],
  '01': ['l3 Af-2', '{A} entregou a chave. {B} tinha escondido a mesma chave de manhã. Procuraram juntos o dia todo.']} });
C({ id: 'foto', c: [11, 11], i: '📷', t: 'A fotografia', x: 'Pediram uma foto só de vocês dois. O fotógrafo disse: “no três, façam uma cara”.', o: ['Cara séria', 'Língua para fora', 'Olhar {proY}'], r: {
  '00': ['l3', 'Os dois sérios. Parece foto de fundador de banco. Ficou na parede da padaria com uma placa inventada.'],
  '11': ['l7 f8', 'Duas línguas para fora. O neto do fotógrafo disse que era a melhor foto do avô.'],
  '22': ['l10 f7', 'Os dois viraram para olhar o outro na mesma hora. A foto saiu de perfil. É a melhor que existe de vocês.'],
  '01': ['l5 f5', '{A} posou como quem inaugura uma ponte. {B} estava com a língua para fora. Ampliaram.'],
  '02': ['l6 Bf4', '{A} olhou para a câmera, muito {A:sério|séria}. {B} estava olhando para {A}. Só dá para ver na foto.'],
  '12': ['l6 f6', '{A} com a língua para fora. {B} olhando para {A}, com cara de quem já viu aquilo antes. Já tinha visto.']} });
C({ id: 'testemunha', c: [6, 9], i: '⚖️', t: 'Uma mentira {doC}', x: '{OC} disse em casa que passou o sábado com vocês dois. Agora estão ligando para confirmar. Cada um no seu telefone.', o: ['“Sim, jogando baralho”', '“Sim, pescando”', '“Que sábado?”'], r: {
  '00': ['l7 f5', 'Os dois disseram “baralho”. Até o jogo bateu. {OC} chorou e pagou um rodízio.'],
  '11': ['l7 f5', 'Os dois disseram “pescando”. {OC} teve que aparecer com um peixe. Comprou congelado.'],
  '22': ['l2 f-1', 'Os dois disseram “que sábado?”. {OC} dormiu na sala até o Carnaval.'],
  '01': ['l3 f3', '{A} disse baralho. {B} disse pescaria. {OC} explicou que era baralho no barco. Quase deu.'],
  '02': ['l-1', '{A} sustentou o baralho. {B} perguntou “que sábado?”. Agora {A} também está sendo investigad{A:o|a}.'],
  '12': ['l-1', '{A} contou da pescaria, com o tamanho do peixe. {B} disse “que sábado?”. O peixe não ajudou.']} });
// rivais
C({ id: 'eleicao', c: [1, 3], re: 'rivais', i: '🗳️', t: 'Representante de turma', x: 'Só dois candidatos: você e {oY}. {OC} se inscreveu por engano, achando que era a fila do lanche.', o: ['Fazer discurso', 'Distribuir bala', 'Votar {noY} em segredo'], r: {
  '00': ['l-2 f1', 'Dois discursos. A turma votou no recreio. Ganhou {oC}, que não falou nada.'],
  '11': ['l-1 f3 b-2', 'Os dois distribuíram bala. A turma comeu e votou {noC}. Foi o ano com mais cárie.'],
  '22': ['l9 f3', 'Um voto para cada um, e {2:os dois|as duas} reconheceram a letra. Ganhou {oC}. Nunca tocaram no assunto.'],
  '01': ['l-3 Bf5', '{A} falou por nove minutos sobre o bebedouro. {B} deu bala. {B} ganhou e o bebedouro continua ruim.'],
  '02': ['l5 Af6', '{A} ganhou por um voto. Procura até hoje de quem foi. {B} olha para o teto.'],
  '12': ['l4 Af4', '{A} comprou a turma com bala. O único voto honesto que {A} teve foi o de {B}.']} });
C({ id: 'tregua', c: [5, 7], re: 'rivais', i: '🏳️', t: 'Trégua', x: 'Alguém cansou e propôs uma trégua entre vocês, com papel e testemunha.', o: ['Assinar', 'Assinar de dedos cruzados', 'Pedir para mudar a vírgula'], r: {
  '00': ['l10 f2', 'Assinado. Durou dezessete dias. Foram dias muito compridos e os dois gostaram.'],
  '11': ['l5 f6', 'Os dois assinaram de dedos cruzados e um viu a mão do outro. Foi a primeira vez que riram da mesma coisa.'],
  '22': ['l3 f4', 'Dois pedidos sobre a mesma vírgula, um para cada lado. A vírgula tem hoje um processo só dela.'],
  '01': ['l-6 Af-4 Bf4', '{A} assinou a sério. {B} assinou de dedos cruzados e, na saída, trocou o tapete da entrada de lugar.'],
  '02': ['l1 Bf3', '{A} assinou. {B} quer discutir a vírgula. {A} disse que a vírgula é a cara de {B}.'],
  '12': ['l2 f3', '{A} cruzou os dedos. {B} implicou com a vírgula. Ninguém assinou e todo mundo foi almoçar.']} });
C({ id: 'muro', c: [7, 9], re: 'rivais', i: '🧱', t: 'O muro caiu', x: 'A chuva derrubou o muro entre as casas de vocês. De manhã dava para ver a cozinha um do outro.', o: ['Levantar de novo', 'Levantar mais alto', 'Deixar assim'], r: {
  '00': ['l1 b-4', 'Levantaram juntos, cada um do seu lado, sem falar. Ficou reto. Ninguém elogiou.'],
  '11': ['l-4 b-9 f3', 'Mais alto. Depois mais. O avião da linha de Recife mudou a rota.'],
  '22': ['l12 f6', 'Ninguém levantou. Um dia alguém pediu açúcar, sem precisar atravessar nada. Nenhum dos dois explica o que houve.'],
  '01': ['l-2 Bb-6', '{A} levantou o muro. {B} levantou mais três palmos. A roupa de {A} não seca desde então.'],
  '02': ['l3 Bf-2', '{A} levantou. {B} tinha gostado da vista e deixou uma janela no meio. {A} pôs cortina.'],
  '12': ['l-3 Af-1', '{A} fez uma torre. {B} achou que era um convite e plantou maracujá nela.']} });
C({ id: 'entrevista', c: [9, 11], re: 'rivais', i: '🎤', t: 'Quem foi o maior rival?', x: 'O jornal do bairro fez a mesma pergunta para os dois: “Quem foi o maior rival da sua vida?”', o: ['Dizer o nome', '“Que rival?”', 'Pedir para falar da pessoa'], r: {
  '00': ['l9 f5', 'Os dois disseram o nome na mesma hora, sem pensar. O repórter perguntou há quanto tempo eram casados.'],
  '11': ['l-2 f3', '“Que rival?”, disseram os dois, com a mesma sobrancelha. O jornal publicou as fotos lado a lado.'],
  '22': ['l12 f4', 'Cada um falou por uma hora. O repórter precisou de outra fita. Saiu uma edição especial, e os dois guardaram.'],
  '01': ['l-5 Af-6', '{A} disse o nome de {B}. {B} disse “que rival?”. Foi o golpe mais limpo em cinquenta anos.'],
  '02': ['l6 Bf3', '{A} disse o nome. {B} pediu uma cadeira e contou tudo. Metade era elogio e ninguém avisou {B}.'],
  '12': ['l3 Bf-4', '{A} disse “que rival?”. {B} tinha acabado de falar uma hora sobre {A}. {A} leu no domingo. Duas vezes.']} });
// irmãos
C({ id: 'beliche', c: [1, 1], re: 'irmaos', i: '🛏️', t: 'Chegou a beliche', x: 'A cama de cima ou a de baixo. Vale para sempre, segundo {aM}.', o: ['Em cima', 'Embaixo'], r: {
  '00': ['l-1 f4', 'Os dois em cima. Dormiram assim três anos. A cama de baixo ficou para as mochilas.'],
  '11': ['l2 f3', 'Os dois embaixo, com lanterna. A de cima virou navio. Afundou duas vezes.'],
  '01': ['l5 f3', '{A} em cima, {B} embaixo. {A} derrubou água numa quinta. {B} ainda diz que foi água.']} });
C({ id: 'troca', c: [3, 4], re: 'irmaos', i: '👯', t: 'Gêmeos servem para isso', x: 'Você tem prova de História. {OY} tem um encontro em que não quer ir. Dava para trocar.', se: V => V.p[0].g === V.p[1].g, o: ['Trocar', 'Não trocar'], r: {
  '00': ['l9 f8', 'Trocaram. A prova tirou nove. O encontro foi tão bom que teve um segundo, e aí deu trabalho.'],
  '11': ['l-1 f-2', 'Ninguém quis trocar. A prova tirou três. O encontro também.'],
  '01': ['l-3 Af-3', '{A} topou e foi. {B} esqueceu de avisar que não ia. Tinha duas pessoas iguais no encontro e nenhuma na prova.']} });
C({ id: 'mae', c: [7, 8], re: 'irmaos', i: '👵', t: 'A mãe de vocês', x: 'Ela não pode mais morar sozinha. Ela discorda. Já escondeu a mala.', o: ['Vem morar comigo', 'A gente reveza', 'Contratar alguém'], r: {
  '00': ['l6 f2 +maejunto', 'Os dois ofereceram a casa. Ela ouviu, agradeceu e escolheu a que tinha a televisão maior.'],
  '11': ['l8 +maejunto', 'Um mês em cada casa. Ela leva a mesma mala e fala mal de uma na outra, com justiça.'],
  '22': ['l1 b-6', 'Contrataram a Marlene. Em um mês, a Marlene e ela tinham um programa de televisão favorito e segredos.'],
  '01': ['l5 Ab-3 +maejunto', '{A} ofereceu a casa e {B} quis revezar. Ela mora com {A} e tira férias em {B}.'],
  '02': ['l-3 Af3 Bb-4 +maejunto', '{A} levou para casa. {B} mandou dinheiro. Ela chama o dinheiro pelo nome de {B}.'],
  '12': ['l2 b-3', '{A} queria revezar, {B} queria contratar. Revezam a Marlene.']} });
C({ id: 'panela', c: [9, 10], re: 'irmaos', i: '🍲', t: 'A herança', x: 'Ela se foi em abril, dormindo, com a casa em ordem. A casa se divide. A panela de feijão é uma só.', o: ['Fica com você', 'É minha', 'Usar uma semana cada um'], r: {
  '00': ['l9 f3', 'Um empurrou a panela para o outro por três horas. Acabaram fazendo feijão nela e jantando em pé, na cozinha vazia.'],
  '11': ['l-7 f-4', 'Os dois puxaram. Um ficou com a panela, o outro com o cabo. O feijão dos dois piorou.'],
  '22': ['l8 f4', 'Uma semana cada um. Passa toda segunda-feira, na escada, enrolada num pano dela.'],
  '01': ['l1 Bf4', '{A} disse “fica com você”. {B} já estava com a panela no colo. {A} come lá aos sábados.'],
  '02': ['l6 f3', '{A} queria dar. {B} queria dividir. Ficou dividido, e {A} sempre esquece de buscar.'],
  '12': ['l-3 Af2', '{A} disse que era {A:dele|dela}. {B} propôs revezar. {A} empresta em ano bissexto.']} });
// casal
C({ id: 'louca', c: [6, 8], re: 'casal', i: '🍽️', t: 'A pia', x: 'Faz quatro dias. Já tem um prato que ninguém conhece.', o: ['Lavar tudo calad{o|a}', 'Esperar {oY} lavar', 'Comprar pratos novos'], r: {
  '00': ['l8 f5', 'Os dois levantaram às três da manhã para lavar em segredo. Bateram a cabeça na pia.'],
  '11': ['l-4 f-3', 'Os dois esperaram. No nono dia ela se mexeu. Chamaram um profissional.'],
  '22': ['l3 b-6 f4', 'Chegaram em casa com o mesmo jogo de pratos. Agora são duas pias.'],
  '01': ['l-1 Af-3 Bf3', '{A} lavou tudo sem falar nada, com bastante barulho. {B} elogiou o detergente.'],
  '02': ['l2 Bb-4', '{A} estava lavando quando {B} chegou com pratos novos. Lavaram os novos também.'],
  '12': ['l1 Bb-4 Af2', '{A} esperou. {B} comprou pratos. Tecnicamente, {A} venceu.']} });
C({ id: 'ronco', c: [7, 9], re: 'casal', i: '😴', t: 'Um barulho no quarto', x: 'O vizinho reclamou de uma serra elétrica às duas da manhã. Não existe serra.', o: ['“Sou eu”', '“É {oY}”', '“É o encanamento”'], r: {
  '00': ['l8 f4', 'Os dois assumiram. O vizinho disse que então era em estéreo, e que isso explicava muita coisa.'],
  '11': ['l-3 f3', 'Um culpou o outro. Gravaram. A gravação tem dois roncos conversando.'],
  '22': ['l5 f5', 'Os dois culparam o encanamento. Veio um encanador. Ele dormiu lá para conferir e pediu demissão.'],
  '01': ['l1 Bf4', '{A} assumiu. {B} disse “é {A}”. Combinou tanto que o vizinho aplaudiu.'],
  '02': ['l5 Af2', '{A} assumiu. {B}, por lealdade, culpou o cano. O casamento é isso, disse o vizinho, e comprou um tampão.'],
  '12': ['l1 f2', '{A} culpou {B}. {B} culpou o cano. O cano ainda não se manifestou.']} });
C({ id: 'quadro', c: [8, 11], re: 'casal', i: '🖼️', t: 'O quadro da sala', x: 'Tem um quadro horrível na sala há anos. Você odeia. Acha que {oY} ama.', o: ['Confessar', 'Elogiar de novo'], r: {
  '00': ['l9 f8', 'Os dois odiavam. Ficaram todos esses anos olhando para aquilo por educação. Levaram para o quintal e ele assustou um gambá.'],
  '11': ['l3 f-1', 'Os dois elogiaram outra vez. No Natal, um deu para o outro o segundo quadro da série.'],
  '01': ['l-1 Bf-3', '{A} confessou que odeia. {B} também odeia, mas ficou sem graça e defendeu o quadro por uma hora.']} });
C({ id: 'desculpa', c: [9, 11], re: 'casal', i: '🚪', t: 'Quatro dias sem se falar', x: 'Ninguém lembra direito por quê. Tinha a ver com um guardanapo.', o: ['Pedir desculpa', 'Esperar', 'Falar pelo cachorro'], r: {
  '00': ['l9 f5', 'Os dois abriram a porta ao mesmo tempo, com a mesma cara. Um disse “desculpa”. O outro disse “pelo quê?”. Ninguém sabia.'],
  '11': ['l-6 f-5', 'Os dois esperaram. No nono dia acabou o café, e alguém teve que perguntar. Contou como desculpa.'],
  '22': ['l7 f7', 'Vocês não têm cachorro. Os dois falaram com a mesma almofada, e ela resolveu bem.'],
  '01': ['l4 Bf3', '{A} pediu desculpa. {B} disse que já ia pedir. {A} tem isso anotado, com a hora.'],
  '02': ['l6 f4', '{A} pediu desculpa. {B} respondeu por uma almofada, com voz de cachorro. Aceito.'],
  '12': ['l1 Bf-2', '{B} mandou recado por uma almofada. {A} fingiu que não era com {A}. A almofada ficou sentida.']} });

// ======================================================================
// QUEM DE VOCÊS DOIS... o que os dois disserem acontece. {A} é quem foi escolhido
// ======================================================================
const Q = d => T.Q.push(d);
Q({ id: 'mamae', c: [2, 3], i: '🎙️', q: 'Quem de vocês dois vai passar a maior vergonha da escola?', r: 'Na festa da escola, {A} chamou a diretora de mãe. No microfone. A diretora respondeu “fala, filh{A:o|a}”.', fx: 'Af-6 Bf3', mk: '{A} chamou a diretora de mãe, no microfone' });
Q({ id: 'sapo', c: [2, 3], i: '🐸', q: 'Quem de vocês dois vai levar para casa um bicho que não devia?', r: '{A} chegou em casa com um sapo no bolso do uniforme. Ele se chamava Dr. Paulo. Viveu dois anos e era muito calmo.', fx: 'Af6', mk: '{A} criou um sapo chamado Dr. Paulo' });
Q({ id: 'cabeca', c: [2, 3], i: '🪑', q: 'Quem de vocês dois vai ficar com a cabeça presa numa coisa?', r: '{A} ficou com a cabeça presa na grade da quadra por duas horas. Trouxeram manteiga, sabão e um padre.', fx: 'Af-3 As-2 Bf5', mk: '{A} ficou com a cabeça presa na grade da quadra' });
Q({ id: 'preso', c: [4, 6], i: '🍉', q: 'Quem de vocês dois vai parar na delegacia por bobagem?', r: '{A} passou uma noite na delegacia por causa de uma melancia. O boletim tem seis páginas e um desenho.', fx: 'Af-4 Bf4', mk: '{A} foi pres{A:o|a} por causa de uma melancia' });
Q({ id: 'tv', c: [5, 8], i: '📺', q: 'Quem de vocês dois vai aparecer na televisão sem querer?', r: '{A} apareceu ao vivo atrás de uma repórter, empurrando por quatro minutos uma porta escrita “puxe”.', fx: 'Af4', mk: '{A} apareceu na TV empurrando uma porta de puxar' });
Q({ id: 'rico', c: [5, 8], i: '💰', q: 'Quem de vocês dois vai ganhar dinheiro com a ideia mais boba?', r: '{A} inventou um clipe que prende o fone no guarda-chuva. Vendeu quarenta mil. Ninguém sabe para quê.', fx: 'Ab22 Af5', mk: '{A} ganhou dinheiro com um clipe de guarda-chuva' });
Q({ id: 'choro', c: [5, 8], i: '😭', q: 'Quem de vocês dois vai chorar no casamento de gente que nem conhece?', r: '{A} chorou tanto no casamento de uma prima de um colega que a família pediu para {A:ele|ela} entrar na foto. Está no meio.', fx: 'Af3 A#cho2', mk: '{A} saiu no meio da foto do casamento de desconhecidos' });
Q({ id: 'tatuagem', c: [6, 9], i: '🐬', q: 'Quem de vocês dois vai fazer uma tatuagem e se arrepender?', r: '{A} pediu um golfinho. Veio um salsichão com sorriso. Na praia, criança aponta.', fx: 'Af-3 Bf4', mk: '{A} tatuou um golfinho que parece um salsichão' });
Q({ id: 'madrugada', c: [6, 9], i: '🦢', q: 'Quem de vocês dois vai fazer a pior compra da madrugada?', r: 'Num leilão de madrugada, {A} arrematou um pedalinho em forma de cisne. Mora no décimo andar. O cisne também.', fx: 'Ab-9 Af6', mk: '{A} comprou um pedalinho de cisne e mora no décimo andar' });
Q({ id: 'dormir', c: [8, 10], i: '🎂', q: 'Quem de vocês dois vai dormir na própria festa?', r: '{A} apagou antes da vela. Cantaram parabéns baixinho. Tem uma foto com o bolo apoiado na barriga.', fx: 'As4 Af2', mk: '{A} dormiu na própria festa, com o bolo na barriga' });
Q({ id: 'planta', c: [8, 10], i: '🌵', q: 'Quem de vocês dois vai começar a conversar com planta?', r: '{A} conversa com um cacto chamado Reginaldo. Eles discordam sobre política. Reginaldo floresce quando ganha.', fx: 'Af5', mk: '{A} conversa com um cacto chamado Reginaldo' });
Q({ id: 'grupo', c: [8, 10], i: '📱', q: 'Quem de vocês dois vai mandar mensagem no grupo errado?', r: '{A} escreveu “ela cozinha mal, mas é boa pessoa” no grupo da própria família. Cinco pessoas acharam que era com elas.', fx: 'Af-5 Bf5', mk: '{A} mandou “ela cozinha mal” no grupo da família' });
Q({ id: 'olimpiada', c: [9, 10], i: '🏅', q: 'Quem de vocês dois vai virar atleta depois dos cinquenta?', r: '{A} ganhou medalha de bronze em arremesso de chinelo. Eram três competidores. {A} dorme com a medalha.', fx: 'As8 Af6', mk: '{A} é bronze em arremesso de chinelo' });
T.Qe = { // desempates: cada um apontou uma pessoa
  outro: ['Um apontou para o outro. O destino tirou no palitinho e deu {A}.', 'Cada um disse que era o outro. Na dúvida, sobrou para {A}.', 'Ninguém assumiu. O destino olhou para os dois e ficou com {A}.'],
  eu: ['Os dois disseram “eu”. É bonito. O destino escolheu {A}.', 'Dois candidatos. {A} venceu por pouco.', 'Os dois se ofereceram. Foi {A}, por ordem de chegada ao mundo.'],
  sim: ['Os dois disseram {A}. Então está decidido.', '{A}, por unanimidade. O destino só assinou.', 'Concordaram: {A}. Aconteceu três anos depois, numa quinta.']
};

// ======================================================================
// TRABALHO: n [homem, mulher] · d a frase da escolha · l linhas por fase (22 a 39, 40 a 56, 57 em diante)
// ======================================================================
T.J = [
  { id: 'pao', i: '🥖', n: ['Padeiro', 'Padeira'], d: 'Acordar às três para o mundo achar que pão nasce pronto.', l: [['Você inventou um pão em forma de pé. Vende bem, e ninguém comenta.', 'Às quatro da manhã só existem você, o forno e um senhor que compra dois pãezinhos e conta a vida.'], ['Fizeram fila na sua padaria por causa de um sonho. O sonho era de ontem.'], ['Você se aposentou da padaria. Continua acordando às três e não sabe o que fazer com isso.']] },
  { id: 'dente', i: '🦷', n: ['Dentista', 'Dentista'], d: 'Fazer perguntas para quem está de boca aberta.', l: [['Um paciente respondeu “ãhã” a tudo. Depois você descobriu que ele estava discordando.', 'Você sonha com dente. Um paciente anestesiado disse que os dentes também sonham com você.'], ['Você reconhece as pessoas na rua pelo canino. É difícil explicar.'], ['Você atendeu o último paciente. Era o seu Arlindo, com a mesma cárie de sempre. Vocês se despediram dela.']] },
  { id: 'colchao', i: '🛏️', n: ['Vendedor de colchão', 'Vendedora de colchão'], d: 'Deitar na frente de desconhecidos e chamar de trabalho.', l: [['Você dormiu no meio de uma demonstração. Vendeu nove colchões.', 'Um casal brigou no modelo de molas e fez as pazes no de espuma. Levaram os dois.'], ['Você virou gerente. Agora dorme numa sala só sua.'], ['No seu último dia de loja, os colegas te cobriram e apagaram a luz.']] },
  { id: 'geo', i: '🌍', n: ['Professor de Geografia', 'Professora de Geografia'], d: 'Saber a capital da Mongólia e não saber onde parou o carro.', l: [['Um aluno perguntou para que serve saber onde fica o Quirguistão. Você ficou pensando até junho.', 'Você desenha o mapa do Brasil de olho fechado. Sai uma coxa de frango.'], ['Um ex-aluno te mandou um postal da Mongólia. Estava escrito “é aqui mesmo”.'], ['Você se aposentou. Agora corrige as placas da estrada com caneta.']] },
  { id: 'busao', i: '🚌', n: ['Motorista de ônibus', 'Motorista de ônibus'], d: 'Quarenta pessoas confiam em você e nenhuma dá bom dia.', l: [['Você esperou uma senhora que vinha correndo. O ônibus inteiro torceu. Ela só queria saber a hora.', 'Você fez a curva da igreja tão redonda que bateram palma.'], ['Você sabe quem namora quem, quem mudou de emprego e quem finge que está no telefone.'], ['No seu último dia, a linha inteira te deu bom dia. Tinham combinado.']] },
  { id: 'vet', i: '🐾', n: ['Veterinário', 'Veterinária'], d: 'Cuidar de quem não paga nem agradece, e do cachorro dele.', l: [['Um papagaio contou o que ouvia em casa. Você cobrou a consulta como terapia.', 'Você fez o parto de uma égua às duas da manhã e voltou para casa sem uma bota.'], ['Um gato que você salvou há dez anos atravessou a rua para te ignorar de perto.'], ['Você se aposentou, mas os cachorros da rua continuam aparecendo sem marcar.']] },
  { id: 'churras', i: '🎤', n: ['Cantor de churrascaria', 'Cantora de churrascaria'], d: 'Cantar para gente mastigando.', l: [['Pediram a mesma música oito vezes na mesma noite. Era parabéns.', 'No meio do seu refrão passou a picanha. Você perdeu para a picanha.'], ['Um senhor chorou na sua música. Depois disse que era a pimenta. Depois chorou de novo, sem pimenta.'], ['Fizeram uma noite em sua homenagem. Você cantou, e pela primeira vez pararam de mastigar.']] },
  { id: 'delega', i: '🕵️', n: ['Delegado', 'Delegada'], job: 'Delegado', d: 'Ouvir mentira o dia inteiro e levar um pouco para casa.', l: [['Prenderam um ladrão de guarda-chuva num dia de sol. Ele disse que estava se preparando.', 'Você interrogou uma pessoa por três horas. Era alguém que tinha entrado para usar o banheiro.'], ['Você resolveu o caso da estátua sumida. Estava no jardim do prefeito, de chapéu.'], ['Você se aposentou e continua perguntando “e onde o senhor estava?” para o padeiro.']] },
  { id: 'tempo', i: '🌦️', n: ['Homem do tempo', 'Moça do tempo'], d: 'Errar na frente do país inteiro, com mapa.', l: [['Você prometeu sol. Choveu no casamento da filha do dono da emissora. Te passaram para a madrugada.', 'Uma senhora te parou na rua e pediu chuva para quinta. Choveu. Agora tem fila.'], ['Você acertou a semana inteira e ninguém escreveu. Só escrevem quando chove.'], ['Na sua despedida, você previu garoa. Caiu uma garoa, só em cima da emissora.']] },
  { id: 'sindico', i: '🏢', n: ['Síndico profissional', 'Síndica profissional'], d: 'Mandar em quatro prédios e em ninguém.', l: [['Dois vizinhos brigaram por uma vaga. Você deu a vaga para uma árvore.', 'Você escreveu “por gentileza” tantas vezes que agora diz isso dormindo.'], ['Um prédio te deu uma placa. O outro te deu um processo. Chegaram no mesmo dia.'], ['Você se aposentou e mudou para uma casa. Os passarinhos já receberam a primeira circular.']] },
  { id: 'vilao', i: '🎙️', n: ['Dublador de vilão', 'Dubladora de vilã'], d: 'Ter a voz mais temida do país e usar para pedir pão.', l: [['Você ligou para reclamar da internet com a voz do trabalho. Consertaram em nove minutos.', 'Uma criança ouviu você na fila e confessou uma coisa que ninguém tinha perguntado.'], ['Você dublou o herói pela primeira vez. O público desconfiou dele o filme inteiro.'], ['A voz de vilania agora sai sozinha, no “bom dia”. O bairro anda na linha.']] },
  { id: 'formiga', i: '🐜', n: ['Cientista de formiga', 'Cientista de formiga'], d: 'Passar trinta anos olhando para o chão, com bolsa.', l: [['Você descobriu uma formiga nova e quis dar o seu nome. Já tinham anotado “preguiçosa” na ficha.', 'Você explicou o seu trabalho num almoço. Quando levantou os olhos, só tinha sobrado um avô, dormindo.'], ['Uma revista publicou a sua pesquisa. As formigas do laboratório comeram a capa.'], ['Você se aposentou. Elas continuam aparecendo na cozinha, e você cumprimenta.']] },
  { id: 'cerimonia', i: '💐', n: ['Cerimonialista de casamento', 'Cerimonialista de casamento'], d: 'Ser a única pessoa calma no pior dia da calma dos outros.', l: [['A noiva fugiu, voltou e pediu mais cinco minutos. Você mandou a banda tocar a mesma música, só que devagar.', 'Você já fez casamento em balão, em barco e num pedágio. O do pedágio teve fila.'], ['Você casou a filha de um casal que você tinha casado. O bolo era do mesmo sabor.'], ['No último casamento que você fez, jogaram arroz em você também.']] },
  { id: 'arbitro', i: '🟨', n: ['Árbitro de várzea', 'Árbitra de várzea'], d: 'Ouvir a opinião de todo mundo sobre a sua mãe.', l: [['Um cachorro fez um gol. Você validou. Ele estava em posição legal.', 'Você saiu do campo dentro de um carrinho de pipoca. O pipoqueiro também tinha reclamado do pênalti.'], ['Te reconheceram num batizado e pediram revisão de um lance de doze anos atrás.'], ['No jogo da sua despedida, os dois times aplaudiram. Você deu cartão para os dois, com os olhos molhados.']] },
  { id: 'cabelo', i: '💇', n: ['Cabeleireiro', 'Cabeleireira'], d: 'Saber de tudo e cortar só as pontas.', l: [['Uma cliente pediu “só uma mudança”. Saiu com outro cabelo, outro emprego e sem noivo.', 'Você ouviu os dois lados do mesmo divórcio, com dez minutos de intervalo.'], ['Você corta o cabelo do prefeito há vinte anos. Quem decide o asfalto é você, com a tesoura na orelha dele.'], ['Você ainda corta cabelo às sextas. A mão treme e todo mundo sai moderno.']] },
  { id: 'sorvete', i: '🍨', n: ['Inventor de sorvete', 'Inventora de sorvete'], d: 'Provar errado até dar certo.', l: [['Você lançou o sabor “chuva”. Derretia rápido, mas teve gente que se emocionou.', 'O sabor “reunião” não pegou. Todo mundo pedia para acabar logo.'], ['O seu sorvete de feijão ganhou um prêmio na Itália. Aqui jogaram um em você.'], ['Criaram um sorvete com o seu nome. Tem gosto de canela e teimosia.']] }
];

// ======================================================================
// AMOR E FAMÍLIA
// ======================================================================
T.jeito = ['coleciona chaveiro de lugares onde nunca foi', 'ri antes de contar a piada e não termina a piada', 'discute com o mapa do carro e às vezes ganha', 'chora em propaganda de margarina', 'guarda guardanapo de todo restaurante, com a data', 'sabe o nome de todos os cachorros da rua e de nenhum dono', 'toca cavaquinho, quase', 'chega quarenta minutos antes e espera na esquina, para não incomodar', 'tem um troféu de ioiô e não gosta de falar disso', 'lê o manual inteiro antes de ligar a torradeira', 'dança no corredor do mercado', 'tem uma cicatriz na testa e cinco versões para ela', 'dá nome para as panelas', 'assobia sempre o mesmo pedaço da mesma música', 'acredita em tudo o que lê em caixa de cereal', 'dirige pedindo licença em voz alta'];
T.amor = { t: 'Duas pessoas, um mês', x: 'Em março apareceu {a}, que {ja}. Em abril apareceu {b}, que {jb}.', r: ['Vocês foram tomar um café. Saíram quando o garçom começou a varrer os pés de vocês.', 'O primeiro encontro foi numa fila. Andou devagar e ninguém reclamou.', 'Choveu, o guarda-chuva virou e vocês riram. Você contou isso para {oY} como se fosse engraçado.', 'Você se atrasou, {p} se atrasou mais. Combinou.'], nao: ['Você agradeceu às duas pessoas e foi para casa ver televisão com o prato no colo. Foi uma ótima noite.', 'Você disse que não era o momento. Eles viraram um casal. Te chamam para jantar.'] };
T.par = ['Você e {P} discutiram por causa de uma toalha. Venceu a toalha.', '{P} disse que te ama no meio do trânsito. O sinal abriu, buzinaram, e você ainda não tinha respondido.', '{P} ainda {jeito}. Você já não estranha. Às vezes ajuda.', 'Nem você nem {P} lembraram do aniversário de casamento. Lembraram na quarta, na mesma garfada.', '{P} leu em voz alta uma notícia sobre nada. Você ouviu até o fim.', 'Você descobriu que {P} mente a idade da geladeira para o técnico.', '{P} perguntou se você está feliz. Você disse “agora?” e foi conferir.', 'Você e {P} compraram um colchão novo. Ninguém fala com ninguém antes das dez.'];
T.casal = ['Você e {oY} dividem a mesma casa, a mesma conta e duas versões de como tudo começou.', '{OY} deixou um bilhete na geladeira: “compra leite”. Você guardou.', '{OY} te chamou pelo nome inteiro. Você repassou a semana toda na cabeça.', 'Vocês combinaram de dormir cedo. Às duas da manhã ainda estavam rindo de uma palavra.', '{OY} faz o seu café errado, do mesmo jeito, há anos. Você não toma de outra forma.', '{OY} espirrou e você disse “saúde” do outro cômodo, dormindo.', 'Uma visita foi embora e vocês dois falaram “até que enfim” na mesma nota.', '{OY} te esperou acordad{Y:o|a}. Estava dormindo, mas sentad{Y:o|a}.'];
T.filho = { 8: ['{K} aprendeu a falar. A primeira palavra foi “não”. A segunda foi “{Y}”.', '{K} perguntou de onde vêm os bebês. Você disse que do cartório.', '{K} chamou {oY} de {Y:tio|tia} e {eleY} fez que não ligou. Ligou para contar para três pessoas.'], 9: ['{K} tirou dez e ninguém da família soube como reagir.', '{K} bateu a porta do quarto com força. Você reconheceu o estilo.', '{K} foi pedir conselho {proY}, e não para você. Você achou certo e ficou uma semana quiet{o|a}.'], 10: ['{K} foi morar longe e liga para perguntar como se faz arroz.', '{K} tem hoje a idade que você tinha quando achava que sabia tudo.'], 11: ['{K} te ensinou a mexer no aparelho novo, com a mesma paciência que você teve com a bicicleta. Pouca.', '{K} te chamou para almoçar e cortou a sua carne sem perceber. Você deixou.'] };
T.pets = ['Paçoca', 'Fubá', 'Pingado', 'Rolha', 'Sargento', 'Mingau', 'Torresmo', 'Seu Jorge', 'Pipa', 'Delegado'];
T.pet = { 6: ['{pet} comeu o controle remoto. Agora muda de canal quando deita.', '{pet} enterrou um chinelo seu e toma conta do lugar.'], 7: ['{pet} engordou e finge que é o pelo.', '{pet} ainda late para o carteiro. O carteiro manda lembranças.'], 8: ['{pet} morreu num domingo de tarde, no sol. Você e {oY} foram enterrar juntos e ficaram lá até escurecer.'] };
T.brinde = { t: 'O brinde', x: '{OY} vai casar com {Q}. Pediram para você falar umas palavras. A taça já está na sua mão.', o: [
  ['“Eu avisei {Q}”', 'l3 f3', '{A} levantou a taça: “eu avisei {Q}”. {Q} riu na hora. {B} riu mais tarde, no carro.'],
  ['“Cuida bem, que não tem troca”', 'l5 f4', '{A} disse “cuida bem, que não tem troca”. Metade do salão chorou. A outra metade perguntou da nota fiscal.'],
  ['Ler o papel que está no bolso', 'l4 f6', '{A} tirou um papel do bolso e leu. Era uma lista de compras. Na parte da cebola, a mãe de {B} chorou.'],
  ['Não conseguir falar', 'l9 f3', '{A} levantou a taça e não saiu nada. Ficou assim um tempo. {B} levantou a taça também, e foi isso.'],
  ['Contar uma história comprida', 'l2 f5', '{A} começou a contar uma história. Serviram o jantar, o bolo e o café. Ainda não acabou.']] };
T.votosTit = 'Vocês dois, de roupa boa';
T.votosX = 'É hoje. {OC} vai celebrar, porque fez um curso de fim de semana. Falta escolher a sua promessa.';
T.votos = ['Prometo rir da mesma piada, todas as vezes.', 'Prometo não mexer no ar-condicionado.', 'Prometo dizer “não é nada” só quando não for nada.', 'Prometo ouvir até o fim, mesmo quando eu já entendi.', 'Prometo dividir a sobremesa que eu disse que não queria.', 'Prometo cuidar da barata. Ou pelo menos ficar olhando.', 'Prometo não contar o fim do filme.', 'Prometo te achar bonit{Y:o|a} com febre.'];
T.votosR = ['{OC} errou os nomes, acertou na segunda e chorou mais que as mães. Teve bolo. O cachorro de alguém entrou na foto.', '{OC} disse “pode beijar” antes da hora. Ninguém reclamou.', 'Ventou, o arroz voltou e {oC} engoliu um pouco. Foi lindo assim mesmo.'];
T.romX = 'Faz um tempo que você repara {noY} de outro jeito. Ou não repara. {EleY} vai responder a mesma pergunta. Só acontece se os dois disserem sim. Se não, a vida segue e ninguém fala nisso.';
T.romO = { amigos: ['Reparo, sim', 'É amizade mesmo'], rivais: ['Reparo, sim', 'É implicância mesmo'] };
T.romSim = { amigos: ['Os dois disseram sim. Vocês estavam lavando louça na casa de um amigo e a água ficou correndo. {OC} pagou a conta de água e disse que valeu.', 'Os dois disseram sim. Foi num ponto de ônibus. Passaram três ônibus. Vocês não viram nenhum.'], rivais: ['Os dois disseram sim. No meio de uma briga sobre quem estava certo. Os dois estavam. Foi muito constrangedor.', 'Os dois disseram sim. Foi numa discussão por causa de uma vaga. A vaga continua lá, vazia, por respeito.'] };
T.romNao = ['Uma noite ficou um silêncio diferente no carro. Aí passou um caminhão de melancia e vocês mudaram de assunto.', 'Teve uma festa, uma música lenta e um garçom que apareceu com a conta. A vida seguiu, e bem.'];
T.bebe = { par: '{P} perguntou se vocês querem um filho. A pergunta ficou em cima da mesa, do lado da fruteira.', so: 'Você anda reparando em carrinho de bebê. Repara no freio, nas rodas. Filho também se tem por conta própria.', o: ['Querer', 'Querer, pela fila da adoção', 'Ser {tio|tia} de todo mundo'], oso: ['Entrar na fila da adoção', 'Ser {tio|tia} de todo mundo'], r: ['A notícia chegou num exame. Você leu três vezes, a última em voz alta.', 'Foram dois anos de papel, visita e telefonema. Um dia ligaram numa terça: “pode vir”. Você foi de chinelo.', 'Você tem sempre bala no bolso e devolve as crianças às seis. É um sistema.'] };
T.nomes = { m: ['Joaquim', 'Tadeu', 'Wanderley', 'Benício', 'Osvaldinho', 'Raul', 'Cauã', 'Genival'], f: ['Jandira', 'Alice', 'Cleonice', 'Lia', 'Neusinha', 'Olívia', 'Maristela', 'Cecília'] };

// ======================================================================
// OS ANOS (linhas soltas por capítulo). {OC} tem uma vida inteira na beirada
// ======================================================================
T.N = {
  1: ['Você aprendeu a assobiar. Ninguém tinha pedido.', 'Você decorou o hino errado e canta assim até hoje.', '{OY} ficou te devendo uma figurinha brilhante.', 'Você teve medo de um ralo por quase um ano.', 'Você foi uma árvore na peça da escola. Uma mãe disse que era a melhor árvore.', 'Você e {oY} cavaram um buraco para chegar no Japão. Chegaram no cano.', '{OY} aprendeu a arrotar o alfabeto até o M.', 'Você perguntou o que era hipoteca e estragou um almoço.', 'Você ganhou um peixe. Ganhou o mesmo peixe três vezes, sem saber.', 'Você e {oY} venderam limonada. O lucro foi limão.'],
  2: ['Você cresceu tanto que derrubou tudo o que ficava em cima.', '{OY} apareceu com um corte de cabelo novo. Você disse “corajoso”.', 'Você inventou uma assinatura. Treinou em duas páginas e numa parede.', 'Você disse que não gostava mais de desenho. Passou a assistir no mudo.', 'Você e {oY} fundaram um clube. Tinha regra, carteirinha e três dias de vida.', 'Você mandou “oi” para alguém e esperou nove dias. Responderam “quem é?”.', 'Você usou desodorante pela primeira vez. Usou todo.', 'Você aprendeu a andar de bicicleta sem as mãos. Depois, sem a bicicleta.', 'Você e {oY} passaram trote numa pizzaria. Entregaram.'],
  3: ['Você passou um verão inteiro deitad{o|a}, crescendo.', 'Você escreveu um poema. Rimava “coração” com “alimentação”.', '{OY} disse que nunca mais ia falar com ninguém. Durou o recreio.', 'Você experimentou café e fez cara de quem gosta.', 'Você e {oY} dividiram um fone, um lado para cada um, e ouviram metade de tudo.', 'Você tentou bater a porta do quarto. Era de correr.', 'A professora Dirce escreveu na sua redação: “viva, mas com vírgula”.', 'Você treinou uma risada nova. Usou duas vezes e devolveu.'],
  4: ['Você votou pela primeira vez e saiu com a sensação de ter esquecido alguma coisa lá.', 'Você lavou roupa branca com uma meia vermelha. Virou o seu estilo.', '{OY} te ligou às duas da manhã para perguntar se arroz queima.', 'Você comprou um livro grosso para levar no ônibus. Continua na página nove.', 'Você descobriu que boleto chega mesmo sem ser convidado.', 'Você e {oY} combinaram de correr todo dia às seis. Correram um dia. Um do outro.', 'Você jantou pão com pão três dias seguidos e chamou de sanduíche.'],
  5: ['Você montou um armário. Sobraram sete parafusos e uma porta.', 'Você foi a três casamentos no mesmo mês, com a mesma roupa e ângulos diferentes.', 'Você disse “no meu tempo” pela primeira vez. Olharam para ver quem tinha chegado.', '{OY} mudou de casa e você carregou a caixa escrita “leve”. Era mentira.', 'Você aprendeu a fazer um prato. Faz sempre que tem visita. A visita já sabe.', 'Você mandou um áudio de sete minutos para {oY}. A resposta foi “kkk”.'],
  6: ['A sua coluna deu a primeira opinião.', 'Você comprou uma planta e leu as instruções para ela.', 'Você ficou feliz com uma esponja nova. Feliz mesmo.', '{OY} parou de responder por um mês. Depois mandou a foto de um pão.', 'Você foi a uma festa e gostou mais da cadeira.', 'Você recusou um convite dizendo a verdade. Não acreditaram.'],
  7: ['Você fez um barulho ao levantar do sofá. Foi o começo.', 'Você achou um fio de cabelo branco e deu um nome para ele.', '{OY} te ligou só para falar mal de uma torneira. Quarenta minutos.', 'Você comprou uma caixa de ferramentas e foi outra pessoa por um fim de semana.', 'Você e {oY} estão tentando marcar um almoço desde março. É outubro.', 'Você guardou tão bem um documento que hoje ele é uma lenda.'],
  8: ['Você começou a segurar o cardápio longe. Depois mais longe. Depois pediu para a outra mesa ler.', 'Você acordou cedo num domingo, sem motivo, e gostou.', 'Você ouviu a música da sua adolescência no elevador, em versão de flauta.', '{OY} disse que você não mudou nada. Estava sem óculos.', 'Você reclamou do barulho de uma festa. Era para a qual tinham te convidado.', 'Você e {oY} passaram uma tarde tentando lembrar o nome de um ator. Era um goleiro.'],
  9: ['O médico disse “na sua idade”. Você olhou para trás, para ver com quem era.', 'Você comprou um chinelo caro e fala dele.', 'Você acordou às cinco com uma ideia. Às seis ela tinha ido embora.', '{OY} te chamou para uma caminhada. Caminharam até a padaria. São dezoito metros.', 'Um rapaz te ofereceu o lugar no ônibus. Você aceitou e não perdoou.', 'Você deu um conselho e a pessoa seguiu. Você não dormiu direito.'],
  10: ['Você passou a tarde olhando uma obra. No fim, opinou. Estava cert{o|a}.', 'Você tem um remédio para a pressão e um remédio para o remédio.', 'Você dormiu no cinema e contou o filme melhor do que era.', '{OY} aprendeu a mandar figurinha. Manda bom dia com brilho, às cinco.', 'Você entrou na cozinha e esqueceu por quê. Saiu, voltou, e era para sair.', 'Você e {oY} ficaram duas horas num banco falando da chuva que ia cair. Caiu em outro bairro.'],
  11: ['Você conta sempre a mesma história e ela vai ficando melhor.', 'Você comprou uma bengala para ter o que apontar.', 'Você acordou e nada doía. Deu medo.', '{OY} te ligou para dizer que tinha ligado por engano. Conversaram uma hora.', 'Você sabe o nome de todo mundo na farmácia, e todo mundo sabe o seu joelho.', 'Você riu tanto que precisou sentar. Já estava sentad{o|a}.']
};
T.Nrel = {
  irmaos: { 1: 'Cortaram o bolo de vocês com uma régua. Faltou um milímetro, e você sabe de que lado.', 2: 'Você e {oY} dividiram o quarto com uma fita no chão. A porta ficou do lado {deleY}.', 3: 'Te chamaram pelo nome {doY} o ano inteiro. Em outubro você começou a atender.', 4: 'Dividiram as coisas do quarto. A sua metade da televisão não funciona.', 5: 'A mãe de vocês te ligou. Era para saber {doY}.', 6: 'Te deram parabéns na rua por uma coisa que {oY} fez. Você agradeceu.', 7: 'Você e {oY} contam a mesma história de infância. Nas duas versões a culpa é do outro.', 8: 'Acharam uma foto de vocês bebês. Ninguém sabe quem é quem, e isso inclui vocês.', 9: 'Você e {oY} têm agora a mesma dor no mesmo joelho. Um avisa o outro quando vai chover.', 10: 'Você atendeu e {oY} disse “eu ia te ligar”. Foi {eleY} quem ligou.', 11: 'Você se viu num vidro da rua e deu bom dia {proY}.' },
  rivais: { 1: '{OY} disse que corria mais. Você disse que corria melhor. Ninguém correu.', 2: 'Você tirou nove e meio. {OY}, nove e sessenta. A professora se arrependeu do sessenta.', 3: 'Você e {oY} caíram na mesma sala de novo. A escola disse que foi sorteio. Foi castigo.', 4: '{OY} comprou o mesmo casaco que você. Disse que viu primeiro.', 5: 'Você mudou de bairro para ter paz. Na semana seguinte parou um caminhão de mudança na frente. Era {oY}.', 6: 'Você comprou uma churrasqueira. {OY} comprou uma maior. A sua parou de acender, de desgosto.', 7: 'Você e {oY} aparam a mesma cerca viva, cada um do seu lado. Ela está ficando fina.', 8: '{OY} te deu parabéns. Você procurou a câmera.', 9: '{OY} passou uma semana fora. Você lavou o carro três vezes e não tinha ninguém olhando.', 10: 'Você viu {oY} de bengala. No dia seguinte comprou uma melhor.', 11: 'Perguntaram quem mora na casa da frente. Você disse “ninguém”. Depois corrigiu: “{Y}”.' }
};
T.Caio = { 1: '{OC} comeu um giz para provar que podia. Podia.', 2: '{OC} repetiu de ano e disse que foi estratégico.', 3: '{OC} montou uma banda sem instrumentos. Ensaiam às quintas.', 4: '{OC} abriu uma empresa de levar gelo. Levou para uma cidade que fica no gelo.', 5: '{OC} se casou com uma moça que conheceu na fila de trocar um presente.', 6: '{OC} vendeu a empresa de gelo e comprou de volta. Diz que ganhou nas duas.', 7: 'Nasceu o {C} Júnior. Puxou o pai: já nasceu com uma ideia.', 8: '{OC} se candidatou a vereador e teve dois votos. Ele votou em outro.', 9: '{OC} parou de mentir a idade. Ninguém acreditou.', 10: '{OC} se aposentou do gelo. Ganhou um relógio, que parou.', 11: '{OC} morreu aos {ic}, no meio de uma história comprida. Vocês terminaram de contar por ele.' };
T.Dirce = { 7: 'A professora Dirce se aposentou. Saiu da escola com três vasos e uma caixa de sapato.', 8: 'A professora Dirce morreu aos noventa e um. Acharam tudo, menos a caixa de sapato.' };

// ======================================================================
// PASSAR O CELULAR, PRENDAS, APELIDOS
// ======================================================================
T.espera = ['{Y}, olha para o teto. Procura uma infiltração.', '{Y}, conta até quarenta em silêncio, com cara de quem não está contando.', '{Y}, pensa no que você fez.', '{Y}, lê o rótulo da coisa mais perto de você.', '{Y}, tenta lembrar a senha do wi-fi da casa da sua tia.', '{Y}, escuta a geladeira. Ela está tentando dizer alguma coisa.', '{Y}, faz cara de quem já sabe.', '{Y}, levanta uma sobrancelha. Agora só a outra.', '{Y}, assobia a música de uma propaganda antiga.', '{Y}, vai buscar água. Traz dois copos.', '{Y}, confere se o fogão está desligado. Só por garantia.', '{Y}, escolhe um canto da sala e desconfia dele.', '{Y}, tenta mexer a orelha.', '{Y}, imita o toque do celular da sua mãe.', '{Y}, pensa num número. Não conta para ninguém. Nunca.', '{Y}, treina dizer “eu?” com espanto. Você vai precisar.', '{Y}, tamborila os dedos. Para. Assim fica mais tenso.', '{Y}, olha para {oX} como quem vai perguntar uma coisa. Não pergunta.', '{Y}, tenta lembrar o que você almoçou na terça.', '{Y}, respira fundo. Mais fundo. Agora solta, que está ficando estranho.', '{Y}, sussurra “eu sei de tudo” e olha para o lado.', '{Y}, repara no pé {doX}. O pé entrega.', '{Y}, organiza alguma coisa que não precisava ser organizada.', '{Y}, cantarola o hino do seu colégio. Inventa a parte que não lembra.', '{Y}, vira de costas com dignidade.', '{Y}, decide agora quem lava a louça hoje.'];
T.cortina = ['Aqui só tem uma planilha.', 'Página em branco. Favor não insistir.', 'Nada para ver. Era sobre você, mas já passou.', 'Receita de arroz: arroz, água, paciência.', 'Previsão do tempo: gente olhando de lado.', 'Esta tela está de costas para você.'];
T.prenda = ['falar “eu sou uma pessoa horrível” olhando para {oB}', 'imitar uma galinha indo embora', 'elogiar {oB} por dez segundos, sem rir', 'ficar com a mão na cabeça até a próxima tela', 'cantar parabéns para uma cadeira', 'dizer três qualidades do chão', 'pedir desculpa em voz de locutor', 'fazer cara de foto de documento', 'bater palma para {oB}, de pé', 'falar a próxima frase cantando', 'dar bom dia para a geladeira', 'contar uma mentira melhor'];
T.apelidos = ['Tupperware', 'Batata', 'Doutor Sono', 'Fiapo', 'Meio-Dia', 'Tomada', 'Risoto', 'Prefeito', 'Parafuso', 'Pantufa', 'Buzina', 'Azulejo', 'Garoa', 'Domingo', 'Farofa', 'Boleto', 'Trovão', 'Chinelo', 'Pudim', 'Cometa', 'Rodapé', 'Abajur', 'Biscoito', 'Segunda-feira'];
T.metade = [['Pi', 'poca'], ['Ge', 'lson'], ['Bri', 'gadeiro'], ['Pan', 'ela'], ['Al', 'mir'], ['To', 'mada'], ['Fu', 'maça'], ['Ma', 'caxeira'], ['Os', 'valdo'], ['Tro', 'vão']];

// ======================================================================
// A CARTA (aos 17; quem escreve não sabe para quando é)
// ======================================================================
T.carta = {
  t: 'Uma carta', x: { amigos: 'A professora Dirce pediu uma carta de verdade, à mão, para {oY}. “Não precisa ficar bonita. Eu entrego na hora certa.” Ela não disse que hora era.', irmaos: 'A professora Dirce pediu uma carta de verdade, à mão, para {oY}. “É irm{Y:ão|ã}, eu sei. Escreve assim mesmo. Eu entrego na hora certa.” Ela não disse que hora era.', rivais: 'A professora Dirce pediu uma carta para a pessoa da sala que mais te irrita. É {oY}, óbvio. “Eu entrego na hora certa.” Ela não disse que hora era.' },
  ini: ['Eu nunca te contei, mas ', 'Se você estiver lendo isso, ', 'Você ainda me deve ', 'Lembra quando ', 'Promete que ', 'Desculpa por '],
  pronta: { amigos: ['Não sei o que escrever, então vou dizer a verdade: eu copiei esta carta de você. Se um dia você não me achar, procura na padaria.', 'Você me deve uma coxinha. Não esqueci. Não esquece também, porque aí a gente tem motivo pra se ver.', 'Se a gente parar de se falar, a culpa é sua. Mas pode ligar que eu atendo.'], irmaos: ['Eu sei que foi você que quebrou aquilo. Sempre soube. Nunca vou contar, a não ser que precise.', 'Dividir quarto com você foi péssimo. Quando eu tiver um só meu, acho que não vou conseguir dormir.', 'Se um dia alguém falar mal de você, só eu posso.'], rivais: ['Eu não ia escrever nada, mas aí você ia ganhar.', 'Você é a pessoa mais irritante que eu conheço. Não muda de escola.', 'Se um dia eu perder, quero que seja pra você. Não vai acontecer.'] }
};

// ======================================================================
// NASCER E FASES
// ======================================================================
T.nasce = {
  amigos: 'Maternidade de {cid}, {data}. Dois berços encostados. Num está {A}. No outro, {B}. {2:Os dois|As duas} choram ao mesmo tempo, em tons diferentes. Já parece conversa.',
  irmaos: 'Maternidade de {cid}, {data}. O médico disse “pronto, nasceu”. Depois franziu a testa: “e tem mais alguém aqui”.',
  rivais: 'Maternidade de {cid}, {data}. Duas famílias na mesma sala de espera, uma cadeira só. {A} e {B} ainda nem nasceram e já tem gente discutindo.'
};
T.nasceu = { amigos: '{A} nasceu às 3h12. {B}, às 3h{hb}. {A} vai lembrar desses {df} minutos pelo resto da vida, em voz alta.', irmaos: '{A} nasceu às 3h12. {B}, às 3h{hb}. Por {df} minutos {A} foi {A:filho único|filha única}. Nunca mais superou.', rivais: '{A} nasceu às 3h12. {B}, às 3h{hb}. {B} abriu o olho, viu {A} no berço ao lado e chorou de raiva.' };
T.caps = ['', 'Banguelas', 'Espichando', 'A pior idade, segundo os dois', 'Gente grande, tecnicamente', 'Trinta, já?', 'Com a chave de casa', 'Os óculos na testa', 'Os últimos bancos da praça'];
T.laco = {
  amigos: ['Se cumprimentam com a sobrancelha', 'Se falam no aniversário, que é o mesmo', 'Amizade com ressalvas', 'Amizade confirmada pelas duas partes', 'Um sabe a senha do outro', 'Dizem “a gente” quando perguntam “você”', 'Uma ideia só, revezada'],
  irmaos: ['Só se veem em enterro', 'Se falam através da mãe', 'Parentes, segundo o cartório', 'Brigam e dividem a sobremesa', 'Um defende o outro, menos do outro', 'Têm uma língua própria', 'Uma pessoa em dois lugares'],
  rivais: ['Guerra declarada', 'Guerra com horário', 'Rivalidade de carteirinha', 'Rivais que se cumprimentam', 'Rivais que se preocupam', 'Fingem que são rivais', 'Ninguém mais acredita nessa rivalidade'],
  casal: ['Dormem de costas', 'Casal em negociação', 'Casal com planilha', 'Casal que ri na hora errada', 'Casal que divide a sobremesa', 'Casal que irrita as visitas', 'Dois travesseiros, um formato']
};

// ======================================================================
// NO DEDO: contextos dos duelos
// ======================================================================
T.D = {
  nasce: { k: 'rapido', i: '💡', t: 'Quem nasce primeiro?', x: 'Cada um cuida do seu lado da tela. Quando a luz acender, toque. Quem tocar primeiro nasceu primeiro.', e: '💡' },
  senha: { k: 'rapido', i: '🎫', t: 'O painel do posto', x: 'A senha é a 72. Só toque quando aparecer 72. Quem toca no número errado volta para o fim da fila.', e: '72', fal: ['27', '71', '12', '77', '22'], g: '{A} foi {A:atendido|atendida} primeiro e saiu com três receitas e um panfleto. {B} ficou com a cadeira, que era a boa.' },
  coxinha: { k: 'rapido', i: '🍗', t: 'A última do prato', x: 'Tem gente trocando o prato. Só toque quando aparecer a coxinha.', e: '🍗', fal: ['🥕', '🥦', '🧅', '🥒'], g: '{A} ficou com a última coxinha. {B} ficou com o guardanapo, que cheirava bem.' },
  controle: { k: 'cabo', i: '📺', t: 'O controle remoto', x: 'Uma televisão, dois programas. Bata o dedo no seu lado o mais rápido que der.', g: '{A} ficou com o controle. Viu um documentário sobre polvo, só de pirraça. {B} gostou.' },
  coberta: { k: 'cabo', i: '🛌', t: 'Um cobertor só', x: 'Noite do pijama, sete graus, uma coberta. Bata o dedo no seu lado o mais rápido que der.', g: '{A} dormiu {A:enrolado|enrolada} feito um pastel. {B} dormiu de casaco, pensando em vingança.' },
  sofa: { k: 'junto', i: '🛋️', t: 'O sofá na escada', x: 'O sofá não passa. Só vai se os dois levantarem juntos. No “já”, toquem ao mesmo tempo. São três degraus.', r: ['O sofá está na escada até hoje. Os vizinhos sentam nele para esperar o elevador.', 'O sofá passou, com um arranhão na parede e outro na relação.', 'O sofá subiu voando. Um vizinho perguntou se vocês trabalham com mudança.'] },
  geladeira: { k: 'junto', i: '🧊', t: 'Quarto andar, sem elevador', x: 'A geladeira pesa mais do que parecia na foto. No “já”, toquem ao mesmo tempo. São três lances.', r: ['A geladeira mora no segundo andar. Vocês descem de pijama para buscar o leite.', 'A geladeira chegou. A porta chegou na quinta.', 'A geladeira subiu tão reta que nem o ovo quebrou. Tinha um ovo dentro.'] },
  panela: { k: 'segura', i: '🍲', t: 'A panela de pressão', x: 'Cada um segura o dedo no seu lado. Está chiando. Ganha quem largar por último, antes de estourar.', e: '🍲', g: '{A} largou na hora certa e serviu o feijão com cara de quem entende. {B} abriu a janela.', p: 'Feijão no teto. Feijão no lustre. Jantaram olhando para cima.' },
  balao: { k: 'segura', i: '🎈', t: 'O balão do {C} Júnior', x: 'Cada um segura o dedo no seu lado. O balão enche. Ganha quem largar por último, antes de estourar.', e: '🎈', g: '{A} parou no tamanho exato. O balão levou o {C} Júnior até o portão, e ele adorou. {B} segurou o pé.', p: 'Estourou. Uma avó se jogou no chão. Duas crianças aprenderam uma palavra nova.' },
  ovo: { k: 'conta', i: '🥚', s: 7, t: 'O ovo quente', x: 'Ninguém achou o relógio nem os óculos. Cada um conta na cabeça e toca no seu lado quando achar que passaram sete segundos.', g: 'O de {A} ficou perfeito. O de {B} quica.' },
  foto: { k: 'conta', i: '📸', s: 7, t: 'O temporizador', x: 'A câmera dispara em sete segundos e ninguém sabe onde está o número. Cada um conta na cabeça e toca no seu lado quando achar que é agora.', g: '{A} saiu sorrindo. {B} saiu de costas, voltando para ver se já tinha ido.' }
};

// ======================================================================
// O FIM
// ======================================================================
T.F = {
  causa: ['dormindo, depois de reclamar do travesseiro', 'na fila do banco, com a senha na mão. Faltava um número', 'no meio de uma partida de dominó que estava ganhando', 'rindo de uma coisa que ia contar. Ninguém ficou sabendo o que era', 'na varanda, com o rádio ligado no trânsito de uma avenida onde nunca dirigiu', 'logo após o almoço, que estava bom', 'numa terça-feira, de meia, sem pressa nenhuma', 'escolhendo um tomate. O feirante disse que era um bom tomate', 'no ônibus, na janela, do lado do sol'],
  antes: '{A} tinha nascido {df} minutos antes. Foi antes também. Sempre teve pressa.', depois: '{A} tinha nascido {df} minutos depois. Foi a única vez que chegou primeiro.',
  fica: '{A}, pode soltar o celular. Mas não vai embora.',
  falaT: 'Pediram para você falar',
  falaX: ['Você está na frente de todo mundo. Como começa?', 'O microfone apitou. Continua com o quê?', 'E como termina?'],
  abre: {
    amigos: ['Eu conheci {A} no primeiro dia da minha vida. {A:Ele|Ela} já estava chorando.', 'Me pediram para falar bem de {A}. Vou fazer o possível.', '{A} me fez prometer que eu não ia chorar. {A} nunca mandou em mim.', 'Boa tarde. {A} estaria {A:atrasado|atrasada} até para isto.'],
    irmaos: ['Eu dividi com {A} uma barriga, um quarto e uma dívida.', 'Me pediram para falar de {A}. Eu sou a única pessoa que não pode dizer que conheceu depois.', '{A} dizia que era {A:o mais velho|a mais velha}. Hoje eu passei na frente.', 'Eu e {A} fizemos tudo no mesmo dia. Menos isto.'],
    rivais: ['Eu vim conferir.', 'Passei a vida tentando ganhar de {A}. Hoje {A:ele|ela} desistiu, e eu não gostei.', 'Se {A} estivesse aqui, diria que o meu discurso é pior que o {A:dele|dela}.', 'Aguentar {A} por tanto tempo é recorde meu. Tenho testemunhas.'],
    casal: ['Eu prometi uma coisa na frente de muita gente, e {A} acreditou.', 'Eu ouvi {A} roncar por meio século. Está muito quieto lá em casa.', '{A} sempre dizia “já vou”. Desta vez foi.', 'Me pediram para falar de {A}. Eu só sei falar de {A}.']
  },
  meio: { mk: 'Eu estava lá quando {mk}.', job: 'Eu nunca entendi direito o que faz {um job}. Mas eu ia lá, só para ver {A:ele|ela} trabalhar.', filho: 'Quem deu nome para {K} fui eu. {A} nunca me perdoou, e chamava pelo nome completo.', pet: 'O cachorro {pet} gostava mais {A:dele|dela}. Eu nunca tinha admitido isso em público.', gen: ['A gente ficou uma tarde inteira tentando lembrar o nome de um ator. Eu lembrei ontem.', 'Todo mundo aqui tem uma história com {A}. A minha tem um bode e eu não posso contar.', '{A} mentia mal. Eu acreditava bem. Funcionou.'] },
  fecha: ['Se alguém encontrar o pote, me avisa.', 'Guarda um lugar. De preferência na sombra.', 'Eu ia te contar uma coisa. Depois eu conto.', 'É isso. Podem servir o café.', 'Desculpa qualquer coisa. Qualquer coisa mesmo.', 'Até daqui a pouco.'],
  sua: 'Quer pôr uma frase sua no fim?',
  leia: '{B}, lê em voz alta. {A}, escuta quiet{A:o|a}. Você morreu.',
  caixa: 'Três semanas depois bateram na porta de {B}. Era a neta da professora Dirce, com uma caixa de sapato número 37. “Minha avó deixou escrito para quem era. E quando.”',
  carta1: 'Uma folha de caderno. A letra é de {A}, aos dezessete anos.',
  carta2: 'Embaixo tinha um envelope vazio. Dizia: “a outra eu já entreguei”. A carta que {B} escreveu estava na carteira de {A}, atrás do documento. De tão dobrada, já era quase quatro cartas. {A} nunca contou.',
  sinalX: 'Você está do lado de lá. É proibido falar, mas dá para mandar um sinal {proY}. Um só.',
  sinalV: 'Faz dois anos. Numa semana só, aconteceram quatro coisas. Uma delas era {oY}. Qual?',
  sinais: [['Piscar a luz da cozinha', 'A luz da cozinha piscou três vezes'], ['Mandar um bem-te-vi', 'Um bem-te-vi entrou, olhou e saiu andando'], ['Esconder os óculos', 'Os óculos sumiram e apareceram na geladeira'], ['Levantar a cortina', 'A cortina levantou sem vento nenhum'], ['Pôr uma música no mercado', 'Tocou aquela música no mercado'], ['Derrubar um copo, o feio', 'Um copo caiu sozinho. O feio']],
  sinalSim: '{B} disse “já entendi”, em voz alta, na casa vazia, e pôs duas xícaras na mesa.', sinalNao: 'Aquilo aconteceu por conta própria. O sinal de {A} foi outro: “{s}”. {B} nem reparou, e {A} ficou três dias fazendo força.',
  morre2: ['{B} foi {n} depois, {causa}. Deixou a louça lavada.', '{B} foi {n} depois, {causa}. Já estava com a mala meio pronta.'],
  dif: 'Na chegada foram {df} minutos de diferença. Na saída, {n}.',
  banco: 'Um banco de rodoviária. Não passa ônibus. {A} está {A:sentado|sentada} lá faz tempo, {pote}.',
  bancoPote: 'com o pote no colo', bancoSem: 'guardando o lugar do lado com um casaco',
  diz1: ['“Demorou, hein.”', '“Guardei lugar.”', '“Você não vai acreditar em quem está aqui.”', '“Trouxe a tampa?”', '“Eu mandei um sinal. Você viu?”'],
  diz2: ['“O trânsito.”', '“Tinha louça.”', '“Chega pra lá.”', '“Eu li a sua carta.”', '“Não começa.”'],
  seg0: 'Agora pode. Morto não fica de castigo.', segX: 'Tudo o que um nunca contou para o outro.', segNada: 'A caixa está vazia. Nenhum segredo, nenhuma mentira que colou. É o caso mais suspeito que já passou por aqui.', segFim: 'Acabou. Os dois podem se olhar agora.',
  prem: ['busca água para os dois', 'lava a louça de hoje, de verdade', 'escolhe a próxima música e aguenta a reclamação', 'faz o café', 'manda a imagem no grupo da família'],
  P: {
    men: ['Quem mentiu mais?', 'mentira', 'mentiras'], cai: ['Quem acreditou em mais mentira?', 'vez', 'vezes'], bem: ['Quem fez mais coisa boa escondido?', 'vez', 'vezes'], mal: ['Quem aprontou mais pelas costas?', 'vez', 'vezes'], due: ['Quem tem o dedo melhor?', 'vitória', 'vitórias'], acu: ['Quem acusou mais à toa?', 'vez', 'vezes'], lig: ['Quem ligou mais?', 'ligação', 'ligações'], atr: ['Quem deixou o outro esperando mais?', 'hora', 'horas'], cho: ['Quem chorou mais e disse que era alergia?', 'vez', 'vezes']
  },
  emp: ['Empate. Os dois podem abaixar o dedo.', 'Empate. Ninguém sai daqui melhor que ninguém.'],
  com: { men: 'As outras a gente não viu.', lig: 'Cinco foram por engano. Conversaram do mesmo jeito.', atr: 'Dá para aprender um idioma.', cho: 'A alergia era de verdade em duas.', bem: 'Podia ter contado. Preferiu olhar de longe.', mal: 'E dormia bem.', cai: 'Confiar também é um talento.', due: 'Isso não serve para nada, e é uma pena.', acu: 'Os pedidos de desculpa ainda valem.' }
};
// o nome da história: vale o primeiro que servir. r vem de resumo() em dois.js; o quinto item limita à relação
T.titulos = [
  [r => r.men === 0, '😇', 'Duas pessoas honestas', 'Nenhuma mentira em oitenta anos. Ninguém do bairro acredita.'],
  [r => r.cas && r.laco >= 75, '💞', 'Dois travesseiros, um formato', 'Começou no berço ao lado e não saiu mais.'],
  [r => r.cas && r.laco < 45, '🥊', 'Casamento por teimosia', 'Nenhum dos dois quis ser o primeiro a desistir.'],
  [r => r.cas, '💍', 'O amor que morava ao lado', 'Demorou vinte e tantos anos para olhar para o lado.'],
  [r => r.pv === 2, '🧦', 'A meia já sabia', 'Aos dezessete anos, um adivinhou a vida do outro. Num papel dobrado.'],
  [r => r.men >= 7, '🤥', 'Uma vida de histórias', 'Quase nada foi verdade, e foi ótimo.'],
  [r => r.emp, '⚖️', 'Empate técnico', 'Oitenta anos de disputa e terminou em {p0} a {p0}.', 'rivais'],
  [r => r.sin, '☕', 'Duas xícaras', 'Um mandou o sinal. O outro entendeu na hora.'],
  [r => r.acu >= 3, '🕵️', 'Confiança com lupa', '{acu} acusações à toa. Era o jeito de perguntar se estava tudo bem.'],
  [r => r.cai >= 4, '🎣', 'Boa-fé profissional', '{cai} mentiras acreditadas, algumas com gosto.'],
  [r => r.rel === 'rivais' && r.laco >= 65, '🤝', 'Inimizade de estimação', 'Brigaram a vida toda para ter o que conversar.'],
  [r => r.rel === 'rivais' && r.laco < 30, '⚔️', 'Rivais até a última senha', 'Morreram com {n} de diferença, e isso também foi disputa.'],
  [r => r.mal >= 3 && r.mal > r.bem, '😈', 'Com amigos assim', 'Um aprontou, o outro também, e ninguém trocou de lugar.', 'amigos'],
  [r => r.bem >= 3 && r.bem > r.mal, '🎁', 'Gentileza sem recibo', 'Passaram a vida se ajudando e negando.'],
  [r => r.rel === 'rivais', '🧱', 'Os dois lados do muro', 'Um muro só fica de pé com alguém de cada lado.'],
  [r => r.junto === 'casa' && r.rel === 'amigos', '🏠', 'Duas chaves, uma porta', 'Discutiram a saboneteira até o fim.'],
  [r => r.rel === 'irmaos' && r.laco >= 80, '👟', 'Um par', 'Como sapato: cada um para um lado, e nenhum vai longe sem o outro.'],
  [r => r.rel === 'irmaos' && r.laco < 45, '🚪', 'Quartos separados', 'Dividiram tudo, menos a versão.'],
  [r => r.rel === 'irmaos', '👯', 'A mesma barriga, outra opinião', '{df} minutos de diferença e oitenta anos de assunto.'],
  [r => r.pote, '🫙', 'O caso do pote', 'Amizade é isso: um deve um pote, o outro lembra.'],
  [r => r.laco >= 80, '🧠', 'Uma ideia só, revezada', 'Um começava a frase. O outro também.'],
  [r => r.laco < 35, '📵', 'Amizade de aniversário', 'Uma ligação por ano, no mesmo dia, para os dois.'],
  [() => 1, '🪑', 'O banco da praça', 'Ninguém lembra do que falavam. Falavam muito.']
];
// ======================================================================
// FALAS DO JOGO (o que repete, com variação)
// ======================================================================
T.petF = '{pet} morreu num domingo de tarde, no sol. Vocês foram enterrar juntos e ficaram lá até escurecer.';
T.primeira = 'O celular é de quem está na vez. {Y}, olha para o teto. É sério, tem segredo aqui.';
T.parar = 'Se cansarem, dá para parar no ☰ e continuar outro dia. Fica tudo guardado.';
T.jx = ['{X} decide. {Y}, cara de paisagem.', '{X}, olha bem para {oY}. Agora decide.', '{Y} não pode explicar, rir nem coçar o nariz. {X} decide.', '{X}, repara na orelha {doY}. Mudou de cor?', '{Y}, pode jurar por alguém. {X}, repara por quem.', '{X}, lê de novo, devagar, em voz alta. E decide.', '{Y} está calm{Y:o|a} demais ou é assim mesmo? {X} decide.', '{X}, conta até três olhando para {oY}. Aí decide.'];
T.acr = ['Ficou por isso mesmo. {A} respirou.', 'Anotado como verdade. Se não era, um dia aparece.', 'Ninguém vai conferir. Por enquanto.', '{B} acreditou. {A} não disse mais nada, o que pode ser um bom sinal ou não.', 'Assunto encerrado. O destino fez uma marquinha no canto da página.', '{B} acredita na palavra {doA}. Que fique registrado.', 'Passou. A vida é feita dessas coisas que passam.', 'Está bem. {B} confia. Vamos ver no fim.'];
T.pego = ['Mentira!', 'Mentira. E das ruins', 'Caiu a máscara', 'Pegou no pulo', 'Era mentira mesmo', 'Mentira com firma reconhecida', 'O nariz entregou'];
T.eraV = ['{A} estava falando a verdade. Aconteceu tudo aquilo. {B} chamou de conversa.', 'Tudo verdade, infelizmente. {B} deve um pedido de desculpa {aoA}.', '{A} contou a pura verdade e ninguém acreditou. É assim que nasce um mentiroso.', 'Era verdade. A vida {deleA} é assim mesmo.', 'Verdade, do começo ao fim. {B}, você vai ter que conviver com isso.', '{A} disse a verdade e pagou por ela. Agora quem paga é {B}.'];
T.virX = 'Cada um já respondeu, sem ver a resposta do outro. Contem até três.';
T.votoX = '{Y} vai responder a mesma coisa. Se {2:os dois|as duas} disserem a mesma pessoa, acontece com ela. Se não, o destino escolhe.';
T.apelR = ['{A} agora é “{a0}”. {B} é “{a1}”. Nenhum dos nomes tem explicação que preste.', 'A turma inteira aderiu: {A} é “{a0}”, {B} é “{a1}”. A chamada demora o dobro.', '“{a0}” é {A}. “{a1}” é {B}. As famílias souberam pelo portão.'];
T.apelI = '{2:Os dois|As duas} escolheram o mesmo apelido para o outro. Quando alguém chama, viram as duas cabeças.';
T.colar = {
  amigos: 'Vocês ganharam na quermesse um colar de amizade, daqueles que se partem no meio. Era para estar escrito “{2:amigos|amigas}”. Veio “{m}”. {A} ficou com “{m0}”. {B} ficou com “{m1}”.',
  irmaos: 'A madrinha deu para vocês um colar que se parte no meio, para “nunca se separarem”. Devia ser uma palavra bonita. Veio “{m}”. {A} ficou com “{m0}”. {B} ficou com “{m1}”.',
  rivais: 'Vocês disputaram uma medalha na quermesse até ela quebrar no meio. Estava escrito “{m}”. {A} ficou com “{m0}”. {B} ficou com “{m1}”. Ninguém quis devolver.'
};
T.papel = ['Vocês abriram os papéis', 'Quatro anos depois, a meia', 'Hora de conferir'];
T.romL = 'Cada resposta foi lida uma vez e jogada fora. Só ele sabe quem disse o quê.';
T.nomeX = ['{A} não pode falar. Nem gemer.', '{A} está com sono e aceitou que {B} escolhesse. {A} não pode falar.', '{B} foi ao cartório no lugar {deleA}, porque chovia. {A} não pode opinar.'];
T.nomeR = ['{K}. Está no papel, com carimbo. {A} disse que gostou. Disse com a boca, pelo menos.', '{K}. O escrivão perguntou duas vezes. {B} confirmou duas vezes.', '{K}. {A} repetiu o nome baixinho até acostumar. Levou um mês.'];
T.bebeC = 'O exame disse que pode vir {gen}. Escolha um nome sem {oY} ver. O cartório está com pouco papel e só aceita um.';
T.cartorio = 'O escrivão recebeu dois papéis, não quis se meter e juntou. Nasceu {kk}. A letra é dele, o susto é de vocês.';
T.samambaia = 'Um papel com nome e um papel em branco. Vocês conversaram até tarde, sem pressa e sem briga. Ficaram com uma samambaia. Ela se chama {nn}.';
T.soNos = '{2:Os dois|As duas} disseram que não. Riram do alívio um do outro e foram jantar às onze da noite, porque podiam.';
T.aponta = ['Um, dois… cada um aponta para quem acha que foi.', 'Dedo pronto. Vale apontar para si.', 'Sem combinar. O dedo não volta atrás.', 'Olho no olho. Aí o dedo.'];
T.F.metade = '{A} tirou do bolso um pedaço de metal escrito “{m0}”. {B} procurou, procurou, e achou “{m1}”. Juntaram. “{m}”, leram, e ficaram um tempo rindo disso.';
T.F.inicio = ['Fecha os olhos. Agora passa.'];
})();
