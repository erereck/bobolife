/* BoboLife — Do outro lado (ld_): as vozes. CARREGAR ANTES de outrolado.js.
Trecho: 'texto' ou ['texto', [botão, o que ela fez, eco], [botão, o que ela fez, eco]]. Condição antes do texto, terminando em §: @3-9 idade de quem viveu · #3-7 idade de quem conta · ?mae,!royal bandeiras (js: band).
{o|a} quem viveu · [o|a] quem conta · <o|a> a outra pessoa · ~os|as~ os dois · %N quem viveu · %P quem conta · %Q a outra pessoa · %1 o detalhe do fato · %A idade · %Y ano · %V vó/vô · %T anos juntos · %D dia da guerra · %E %nE %dE %cE o eco
ab: começo, por fato · m: momentos, por fato (dia = sem fato) · s: segredos [texto, frase do cartão, fato que não pode repetir] · f: fim; o terceiro item da opção é o pé do cartão */
'use strict';
(function () {
const B = window.B; if (!B) return; B.sys = B.sys || {};
B.sys.outroladoTxt = {
// ---------- mae ----------
mae: { v: 'Viu tudo. Disse que não viu.', h: 'O que a sua mãe nunca contou', eco: 'Sabe do que eu lembrei? %DE.',
ab: {
nasc: ['Você saiu com cara de quem tinha sido {interrompido|interrompida}. Todo mundo quis dizer com quem você parecia e ninguém acertou. Eu contei os dedos. Tive que contar de novo, porque da primeira vez eu chorei no sete.',
'Você dormia de dia e me olhava de noite, com calma, como quem faz entrevista. Às três da manhã eu contei a minha vida inteira. Foi a melhor conversa que tive naquele ano. No fim você soltou um pum e eu achei justo.'],
x: ['Na primeira vez que ficamos só nós, eu fechei a porta e avisei: “Olha, eu também estou começando hoje.” Você me olhou como quem já desconfiava.'] },
m: {
escola: [['No portão da escola você não chorou. Soltou a minha mão e entrou com a lancheira batendo na perna. Eu tinha ensaiado consolo para uma semana e fiquei com ele na mão.', ['Espiar pela grade', 'Fiquei atrás da árvore até o recreio. Você dividiu o lanche com uma criança que não pediu. À noite você me contou, e eu fiz cara de novidade.', 'a grade da escola'], ['Ir embora sem olhar', 'Fui. Dei quatro voltas no quarteirão, que é um jeito de ir. Cheguei vinte minutos antes da saída e disse que o meu relógio era adiantado.', 'as quatro voltas no quarteirão']]],
bici: ['Da janela eu vi você cair três vezes e levantar quatro. Fiz a conta depois e ela não fechava. Numa das quedas eu tinha fechado o olho.'],
formou: ['Na sua formatura eu tirei cinquenta e uma fotos. Em quarenta e nove aparece a nuca de um homem alto. Nas outras duas você está piscando. As duas estão na minha carteira.'],
separa: [['Você me ligou e falou do tempo, do trabalho e do preço do tomate. No tomate a sua voz falhou. Aí eu soube que era %Q.', ['Perguntar', 'Perguntei: “E %Q?” Você chorou um bom tempo. Eu fiquei na linha mexendo o feijão, para você ouvir que tinha alguém.', 'o feijão no telefone'], ['Falar do tomate', 'Falei do tomate. Falei muito do tomate. Você viu que podia desligar sem contar. No outro dia eu liguei para falar da cebola.', 'o preço do tomate']]],
dia: ['@2-7§Numa terça-feira você dormiu no meu braço e eu fiquei com o braço. Passou a novela, passou o jornal, passou a perna formigando. Não aconteceu mais nada naquela terça. É dela que eu mais lembro.',
['@12-17§Você bateu a porta do quarto. Levantei a mão para bater também.', ['Bater', 'Bati e perguntei se você queria bolo. Você disse que não. Não tinha bolo nenhum. Fui fazer, por via das dúvidas.', 'o bolo que não tinha'], ['Abaixar a mão', 'Sentei no corredor com as costas na porta. Pelo barulho, você estava {sentado|sentada} do outro lado. A porta era fina. Ninguém falou nada, e foi uma boa conversa.', 'a porta do seu quarto']]] },
s: [['?festa1§Você viu as fotos da festa de um ano e acha que eu escolhi o tema. Outra família encomendou %1 e desistiu; saiu pela metade do preço. No bolo estava escrito Enzo. Comi aquela fatia antes da foto.', 'O bolo da sua festa de um ano dizia “Enzo”. Eu comi o nome.', 'festa1'],
['?palavra,!palavramama§No caderno está escrito que a sua primeira palavra foi “%1”. Na véspera, na cozinha, você tinha olhado para mim e dito outra. Só estávamos nós ali. Não contei, porque iam achar que eu inventei.', 'A sua primeira palavra foi na véspera, na cozinha. Só eu ouvi.', 'palavra'],
['@24-120§Eu ligava para você explicar como se mandava foto, como aumentava a letra, onde tinha ido parar o botão. Você suspirava e explicava tudo de novo. O botão estava sempre no mesmo lugar.', 'Eu sempre soube mexer no celular. Eu queria a ligação.'],
['@13-120§Você já ia saindo e eu gritava: “Leva um casaco!” Você achava que eu tinha visto a previsão. Nunca vi previsão nenhuma. Para pegar o casaco, você tinha que voltar da porta.', 'O casaco nunca foi por causa do frio. Era para você voltar da porta.'],
['@3-120§Eu media você no batente da porta todo mês e dizia que era para comprar roupa. Ninguém cresce tanto em um mês. Para medir direito é preciso pôr a mão na cabeça da pessoa e demorar um pouco.', 'Eu media a sua altura para ter desculpa de pôr a mão na sua cabeça.']],
f: {
foi: [['?adulto§Você me ligava e eu deixava tocar três vezes, para não parecer que eu estava esperando. Naquele dia, antes de desligar, eu tinha uma coisa para falar.', ['Falar', '“Já comeu?” Você disse que já. Era isso.', 'A última coisa que ela disse foi “já comeu?”.'], ['Deixar para amanhã', 'Deixei. Perguntei do tempo aí. Você disse que ia chover e pôs o telefone na janela para eu ouvir.', 'Deixou para dizer no dia seguinte. Ouviu a chuva pelo telefone.']],
['?adulto§Na última visita você lavou a minha louça e guardou tudo no lugar errado.', ['Avisar', 'Avisei. Você trocou tudo de armário, resmungando igual a mim. Fiquei na cadeira só ouvindo.', 'Reclamou do armário só para ouvir você resmungar igual a ela.'], ['Deixar assim', 'Deixei. Passei semanas abrindo a porta errada para pegar um copo. Toda vez era você.', 'Nunca mais arrumou o armário que você bagunçou.']],
['?!adulto§Ninguém sabe qual é a última vez. Por isso ela cai numa quarta-feira, com pressa. Você estava saindo com o cadarço solto.', ['Amarrar', 'Ajoelhei e dei dois nós. Você reclamou que estava apertado. Era para durar.', 'Deu dois nós no cadarço. Era para durar.'], ['Deixar você amarrar', 'Fiquei olhando. Saiu torto e segurou. Pensei: {esse|essa} se vira. Pensei certo.', 'Viu você amarrar o cadarço. Saiu torto e segurou.']]],
vivo: [['?adulto§Foi na ordem errada. Eu disse isso a todo mundo que veio. Todo mundo concordou, e não adiantou nada.', ['Ficar com uma blusa', 'Escolhi uma blusa sua e não lavei. Foi a primeira roupa sua que eu não lavei.', 'Ficou com uma blusa sua. Foi a primeira que ela não lavou.'], ['Arrumar as gavetas', 'Dobrei tudo do meu jeito e você não reclamou. Desdobrei metade, para ter o que fazer no dia seguinte.', 'Dobrou as suas coisas do jeito dela. Você não reclamou.']],
['?!adulto§Ficou um copo seu na pia. De plástico, com a borda mordida.', ['Guardar o copo', 'Guardei no alto, atrás das taças. É o melhor copo da casa.', 'O seu copo mora atrás das taças. É o melhor da casa.'], ['Usar o copo', 'Bebo água nele toda manhã. A borda encaixa.', 'Bebe água no seu copo toda manhã.']]] } },
// ---------- pai ----------
pai: { v: 'Falou pouco. Reparou em tudo.', h: 'O que o seu pai nunca contou', eco: 'Lembrei %dE. Não falei nada.',
ab: {
nasc: ['Montei o berço na véspera. Sobraram dois parafusos. Não contei a ninguém. Toda noite eu levantava, e diziam que eu ia ver se você dormia. Eu ia ver o berço.',
'Me deram você {enrolado|enrolada} num pano. Já carreguei geladeira em escada. Nunca tive tanto medo de derrubar uma coisa.'],
x: ['Quando você chegou, eu troquei a lâmpada do corredor por uma mais fraca, para a luz não bater na sua cara. Foi o que eu soube fazer naquele dia.'] },
m: {
escola: ['Levei você até o portão. Falei: “Qualquer coisa, liga.” Você tinha %A anos e nenhum telefone. Passei o dia perto do meu.'],
formou: ['Pus gravata. Aplaudi na hora errada, a pessoa errada, em pé. Quando chamaram você, a minha mão já estava quente.'],
casou: ['No seu casamento eu fiz um discurso de duas páginas. Li “boa noite” e sentei. %Q disse que foi lindo.'],
filho: ['Você pôs %Q no meu colo e disse: “Cuidado com a cabeça.” Quem ensinou isso a você fui eu. Fiquei quieto. Segurei a cabeça.'],
time: ['@13-120§O %1 foi campeão e você pulou no meu pescoço. Fazia uns anos que você não pulava no meu pescoço. Passei a torcer mais.'],
dia: [['@4-9§Faltou luz. Você veio pela parede, com a mão na frente.', ['Acender a lanterna', 'Fiz sombra de cachorro. Só sei fazer cachorro. Você pediu um gato. Fiz cachorro e disse que era gato.', 'o gato de sombra'], ['Mostrar o escuro', 'Falei que no escuro fica tudo no mesmo lugar. Fomos conferir: geladeira, mesa, porta. Estava. Você quis conferir comigo por muitos anos.', 'a geladeira no escuro']],
'@11-17§Eu perguntava como foi a escola. Você dizia “normal”. Todo dia eu perguntava, todo dia era normal. Um dia você disse “mais ou menos” e eu desliguei a televisão.',
['@20-50§Você perguntou se eu tinha orgulho. Assim, do nada, no carro.', ['Responder', 'Falei “tenho”. Depois liguei a seta. Não ia virar.', 'a seta ligada'], ['Aumentar o rádio', 'Aumentei o rádio. Tocava propaganda de colchão. Ouvimos os dois como se fosse o hino.', 'a propaganda de colchão']]] },
s: [['@8-120§A gente ia sempre pelo caminho mais comprido, por causa da obra na outra rua. Você reclamava da obra. A obra tinha acabado fazia dois anos.', 'A obra acabou cedo. O caminho comprido era eu.'],
['@19-120?mae§Você ligava, eu dizia “tá tudo bem, vou passar para a sua mãe” e passava. Você achou que eu não gostava de telefone. Eu ficava ali do lado, com a cara quase encostada.', '“Vou passar para a sua mãe” queria dizer que eu ia ficar ouvindo.'],
['@24-120§Eu ia à sua casa arrumar a torneira da pia. Você dizia que aquela torneira não tinha jeito. Tinha. Eu afrouxava na saída.', 'Eu afrouxava a sua torneira para ter que voltar.'],
['?bici§Você pedalava e gritava: “Não solta!” Eu gritava de volta: “Tô segurando!” Você contou essa história a vida toda, comigo segurando. Eu já estava parado na esquina.', 'Eu disse “tô segurando”. Já tinha soltado fazia meia rua.', 'bici'],
['@19-120§Toda vez que você saía, eu perguntava se tinha gasolina, se tinha bateria, se tinha dinheiro trocado. Você respondia “tem, pai” e revirava o olho. Eu só conheço essas três perguntas. Uso para tudo.', '“Tem dinheiro trocado?” era eu dizendo a outra coisa.']],
f: {
foi: [['?adulto§Eu já não subia em cadeira. Você veio trocar a lâmpada da sala e eu segurei a cadeira.', ['Dizer que ficou torta', 'Falei que a lâmpada estava torta. Lâmpada não fica torta. Você passou mais dez minutos lá em cima, ajeitando. Eu segurando.', 'Disse que a lâmpada estava torta e ganhou dez minutos.'], ['Agradecer', 'Falei “obrigado”. Você quase caiu. Ainda bem que eu estava segurando.', 'Agradeceu uma vez. Você quase caiu da cadeira.']],
['?!adulto§Ficou coisa sem ensinar. Imposto, nó de gravata, como se pede desculpa. No último dia você pediu para ir nas costas até o portão.', ['Levar', 'Levei. Pesava mais que no mês anterior. Achei ótimo.', 'Levou você nas costas até o portão. Achou ótimo o peso.'], ['Dizer “amanhã”', 'Falei “amanhã”. De tudo que eu já disse, é o que eu mais queria de volta.', 'Disse “amanhã”. É a palavra que ele mais queria de volta.']]],
vivo: [['?adulto§Me deram as suas coisas numa caixa. No fundo estava a minha chave de fenda amarela, que eu procurava fazia anos.', ['Pegar de volta', 'Pus na caixa de ferramentas, no lugar dela. Toda vez que eu abro, conto. Está lá.', 'Achou a chave de fenda amarela nas suas coisas. Conta todo dia.'], ['Deixar com você', 'Deixei. Emprestado é emprestado.', 'A chave de fenda ficou com você. Emprestado é emprestado.']],
['?!adulto§O seu tênis ficou na porta, desamarrado.', ['Deixar na porta', 'Fica na porta. A gente desvia.', 'O seu tênis continua na porta. Ele desvia.'], ['Amarrar os dois', 'Amarrei um cadarço no outro, para eles não se perderem.', 'Amarrou os seus tênis um no outro, para não se perderem.']]] } },
// ---------- avo ----------
avo: { v: 'Conta começando por outra história.', h: ['O que o seu avô nunca contou', 'O que a sua avó nunca contou'], eco: 'Fiquei pensando %nE. A cabeça da gente vai aonde quer.',
ab: {
nasc: ['Choveu naquela semana, eu lembro porque perdi um guarda-chuva. Ou foi quando operaram a vizinha? Não, foi quando você nasceu, porque eu entrei pingando e me mandaram sair. Eu tinha levado uma manta. Você era {pequeno|pequena} demais para a manta e eu disse: “Cresce.” Cresceu.'],
x: ['Quando você apareceu na família, eu já tinha criado tanta gente que chamei você por quatro nomes antes do seu. Você atendeu no terceiro. Gostei.'] },
m: {
escola: ['No seu primeiro dia de aula eu pus um biscoito na sua mochila, embrulhado em guardanapo. Um biscoito não faz mal a ninguém. Eram nove.'],
formou: ['Na sua formatura me puseram na primeira fila por causa do joelho. O joelho estava ótimo. Eu vim mancando desde o estacionamento.'],
namoro: ['Você trouxe %Q para eu conhecer. Perguntei se comia quiabo, se tinha mãe viva e se sabia o que era um boleto. <Ele|Ela> errou o quiabo. Eu deixei passar.'],
casou: ['No seu casamento me tiraram para dançar por educação. Dancei quatro. Tiveram que me pedir a pista de volta.'],
fama: ['Gravei você na televisão por cima do casamento de uma sobrinha. Ela já tinha separado mesmo.'],
dia: [['@5-11§Você passava a tarde lá em casa e perguntava as coisas. Uma vez perguntou se eu ia morrer.', ['Responder', '“Vou, mas hoje não, que tem feijão no fogo.” Você achou razoável e foi olhar o feijão.', 'o feijão no fogo'], ['Mudar de assunto', 'Perguntei se você queria ver uma lagartixa. Você quis. Não tinha lagartixa. Procuramos a tarde inteira.', 'a lagartixa']],
'@7-13§Ensinei você a jogar baralho roubando. Falei que era a regra da casa. Depois você foi jogar na casa dos outros e a mãe do menino me ligou.',
['@15-40§Você chegou lá em casa com uma cara. Eu não gosto de perguntar.', ['Fazer café', 'Fiz. No segundo gole você contou. O meu café é fraco e demorado de propósito.', 'o segundo gole'], ['Perguntar assim mesmo', 'Perguntei. Você disse “nada, %V”. Fiz café. Deu na mesma, só que eu perdi dez minutos.', 'o café fraco']]] },
s: [['@8-120§Eu errava o seu nome. Passava por uns quatro da família antes de chegar em você, e vocês riam, achando que era a idade. Era chamada. Eu ia conferindo se estava todo mundo aqui.', 'Eu errava o seu nome de propósito, para passar por todos.'],
['@6-120?mae§Eu punha uma nota dobrada na sua mão e cochichava: “Não conta para a sua mãe.” Você se sentia {rico|rica} e fora da lei. Quem me dava a nota era ela, de manhã, junto com o pão.', 'Aquele dinheiro escondido da sua mãe era a sua mãe que me dava.'],
['@12-120§Passei a receita do bolo e o de vocês nunca saiu igual. Puseram a culpa no forno, no ovo e na altitude. Falta uma coisa no papel. Enquanto faltasse, alguém ia ter que me ligar.', 'Falta uma coisa na receita. Era para vocês me ligarem.'],
['@4-120§Eu dormia na poltrona no meio do seu desenho, de boca aberta, e você achava graça. Eu estava bem acordad[o|a]. Você baixava o som e puxava a manta até o meu queixo.', 'Eu nunca dormi naquela poltrona. Eu esperava a manta.']],
f: {
foi: [['@14-120§Na última visita eu já andava trocando as gavetas da cabeça. Quem você era eu sabia. Na porta, você disse “até domingo”.', ['Dizer “até domingo”', 'Falei. É uma palavra boa de deixar com alguém. Cabe arroz, cabe gente, cabe não ir.', 'A última coisa que disse foi “até domingo”.'], ['“Leva a blusa”', 'Falei: “Leva a blusa.” Estava um calor de rachar. Você levou.', 'A última coisa que disse foi “leva a blusa”. Fazia calor.']],
['@14-120§No hospital eu contei uma história para você. Comecei pelo guarda-chuva, passei pela canja e fui longe. O horário de visita acabou no meio.', ['Contar o fim correndo', 'Contei. Contado depressa não tem graça nenhuma. Você riu assim mesmo. Foi muito bem {educado|educada}.', 'Contou o fim da história correndo. Você riu assim mesmo.'], ['Deixar para depois', 'Deixei no meio. História no meio faz a pessoa voltar.', 'Deixou uma história no meio. É para você voltar.']],
['@0-13§Eu fui cedo para você e tarde para mim. Deu tempo de tudo, menos de ver você {alto|alta}.', ['Deixar a manta', 'Deixei a manta. Ela ficou do seu tamanho e depois ficou pequena, que é a ordem certa das mantas.', 'A manta ficou pequena. Era essa a ideia.'], ['Deixar os óculos', 'Deixei os óculos na mesinha. Você pôs na cara e disse que estava tudo embaçado. É assim mesmo.', 'Você pôs os óculos e achou tudo embaçado. É assim mesmo.']]],
vivo: [['Na minha idade a gente já sabe o caminho do cemitério. Naquele dia eu errei o caminho.', ['Levar canja', 'Levei canja. Canja não se pergunta.', 'Levou canja. Canja não se pergunta.'], ['Sentar um pouco', 'Sentei e contei as novidades da rua. Eram poucas. Estiquei.', 'Contou as novidades da rua. Eram poucas. Esticou.']]] } },
// ---------- irmao ----------
irmao: { v: 'Quer que conste.', h: ['O que o seu irmão nunca admitiu', 'O que a sua irmã nunca admitiu'], eco: 'Consta também %E. Eu não esqueci.',
ab: {
nasc: ['?velho§Me trouxeram você como quem traz um presente. Perguntei até quando ficava. Anotaram a frase e contam até hoje nas festas. Eu estava falando sério.',
'?novo§Quando eu cheguei você já estava lá, com os brinquedos bons e as regras prontas. A primeira regra era que as regras eram suas. Quero que conste.'],
x: ['@18-120§A gente se conheceu com idade de pagar conta. Cada um foi conferir as orelhas do outro. Eram as mesmas. Daí em diante foi só recuperar a briga atrasada.',
'@0-17§Um belo dia eu ganhei {um irmão|uma irmã} e ninguém me perguntou nada. Fui ver o que você tinha trazido. Tinha trazido fome.'] },
m: {
escola: ['?velho#6-20§Me mandaram cuidar de você no recreio. Cuidei: fiquei longe e contei as quedas. Placar do primeiro dia: chão dois, você zero.'],
nota10: ['?junto§Você tirou dez em tudo e puseram o boletim na geladeira. O meu foi para a gaveta. A gaveta também é um lugar.'],
formou: ['Na sua formatura me pediram para filmar. Filmei. São quarenta minutos do meu joelho. O áudio está ótimo.'],
filho: ['?crescido§Virei [tio|tia]. Comprei um tambor para %Q. Consta como presente.'],
paisM: [['?crescido§Depois do enterro d%1 a gente foi parar na pia, lavando xícara. Ninguém tinha brigado o dia inteiro. Estava estranho.', ['Jogar água', 'Joguei água em você. Você jogou de volta. Na sala ouviram a gente rir e ninguém entendeu. Em outros tempos vinha um grito. Fizemos silêncio na hora do grito.', 'a água na pia'], ['Secar as xícaras', 'Você lavava, eu secava. É nessa ordem desde criança. Eu sempre quis lavar. Naquele dia não era hora de levantar a questão.', 'as xícaras']]],
dia: [['@6-13?junto§O abajur da sala caiu. Só eu vi que foi você.', ['Entregar', 'Entreguei em quatro segundos. Você ficou sem televisão. Eu assisti bem alto, para você ouvir o final do desenho.', 'o abajur'], ['Culpar o vento', 'Falei que foi o vento. A janela estava fechada. Olharam para a janela, olharam para a gente e foram buscar a vassoura. Placar: um a um.', 'o vento da sala']],
'@5-14?junto§Dividimos a última bolacha. Você partiu e eu escolhi, que é a lei. Você partiu tão igual que eu levei cinco minutos. Ela amoleceu.'] },
s: [['?velho,junto§Eu deixava você jogar comigo. Você apertava tudo, gritava, comemorava o meu gol achando que era seu. Foram dois anos.', 'O seu controle nunca esteve ligado.'],
['?novo,junto§Você me dava o controle desligado e achava que eu não sabia. Eu via o fio solto. Apertava os botões do mesmo jeito, porque quem jogava podia ficar no quarto.', 'Eu sempre soube que o meu controle não estava ligado.'],
['@4-120?junto§O vaso da sala. Você ficou de castigo e jurou inocência com uma dignidade que me deu até raiva. Você era inocente mesmo. Eu comi a sua sobremesa, para completar.', 'O vaso fui eu. A sua sobremesa também.'],
['?noticia,crescido§Fiquei três meses sem falar com você por causa de um carregador emprestado. Toda a família conhece a guerra do carregador. Foi na mesma época em que %1. Eu soube pelos outros.', 'Nunca foi pelo carregador. Eu queria ter sabido primeiro.', 'noticia']],
f: {
vivo: [['?adulto§De hoje em diante eu ganho todas as discussões, por falta de adversári{o|a}.', ['Declarar vitória', 'Declarei. Ninguém contestou. É a pior vitória que eu já tive.', 'Ganhou a discussão. Foi a pior vitória da vida.'], ['Rever o placar', 'Contei a bicicleta, a bolacha, tudo. Deu empate. Dei um ponto a mais para você e não registrei.', 'Placar final: roubou um ponto para você.']],
['?!adulto§Ficou tudo para mim: o quarto, a bicicleta, a última bolacha.', ['Deixar a bolacha', 'Deixei no pacote. Aqui em casa todo mundo deixa. Ela fica lá até alguém comprar outro.', 'Ninguém em casa come a última bolacha.'], ['Comer a metade', 'Parti no meio e comi a minha. Desta vez eu parti igual.', 'Partiu a bolacha no meio. Igual, desta vez.']]],
foi: [['@20-120§Fui antes, o que para mim conta como chegar em primeiro. Na última visita você levou bolacha. Sobrou uma.', ['Comer', 'Comi, olhando para você. Décadas depois, um a zero.', 'Comeu a última bolacha olhando para você. Um a zero.'], ['Dividir', 'Dividi. O pedaço maior ficou com você. Pode medir.', 'O pedaço maior ficou com você. Pode medir.']],
['@0-19§Fui embora no meio do jogo.', ['Deixar salvo', 'Deixei salvo. O seu controle está ligado. Testei.', 'Deixou o jogo salvo e o seu controle ligado.'], ['Dar a vez', 'Passei a vez para você. Pode ficar com a parte difícil, que eu já fiz a chata.', 'Passou a vez para você.']]] } },
// ---------- amigo ----------
amigo: { v: 'Aumenta um pouco. Tá, bastante.', h: 'O que %P nunca contou', eco: 'Eu contei aquela d%E umas mil vezes. Tá, doze.',
ab: {
x: ['@0-13§Conheci você numa briga contra vinte moleques. Vinte não. Três. Você era um dos três, do lado de lá. No dia seguinte me ofereceu metade do sanduíche e eu troquei de lado.',
'@14-59§A gente ficou amig~o|a~ em cinco minutos. É modo de falar. Levou uns dois anos. Eu sou fácil, quem demora é você.',
'@60-120§Dizem que depois dos sessenta ninguém faz amigo. Eu sentei do seu lado porque era o único banco com sombra. Fiquei uns %T anos por causa da sombra.'] },
m: {
turma: ['A turma tinha uns cinquenta. Quatro, cinco, contando um primo meu que nunca apareceu. O nome “%1” quem inventou fui eu. Você diz que foi você. Quem está contando sou eu.'],
formou: ['Na formatura a gente jurou se ver todo dia pelo resto da vida. Todo dia deu, em média, uns quatro por ano. Mas foram uns dias enormes.'],
fama: ['@20-120§Falam para mim: “Você conhece %N?” Eu digo que conheço desde pequen{o|a}. Conheci {crescido|crescida}, já com esse nariz. Mas é uma frase que rende café.'],
dia: ['@9-17§Uma vez a gente andou uns quarenta quilômetros. Quatro. Ninguém sabia voltar, isso é verdade, e você disse “é por ali” com uma cara de mapa. Não era por ali.',
['@24-95§Uma vez você me perguntou, sem aviso, se a sua vida fazia sentido.', ['Responder sério', 'Falei sério por uns dois minutos. Trinta segundos. Você disse “tá bom, doutor” e eu paguei a conta de vergonha.', 'os trinta segundos sérios'], ['Fazer piada', 'Falei que quem tem sentido é a rua. Você riu pelo nariz. No outro dia liguei para responder direito e caiu na caixa postal. Respondi para a caixa.', 'o recado na caixa postal']],
['@12-22§Você gostava de uma pessoa e me fez jurar segredo. A pessoa me perguntou, na lata, se era verdade.', ['Guardar o segredo', 'Falei que você tinha horror a ela. Exagerei. Desculpa.', 'o segredo que eu guardei bem demais'], ['Dar uma pista', 'Falei “não posso dizer que sim”. Achei genial na hora.', 'aquele “não posso dizer que sim”']],
'@30-110§A gente marcou de se ver umas trezentas vezes. Vimos umas vinte. As outras duzentas e oitenta também foram boas: nenhuma teve estacionamento.'] },
s: [['@22-120§Eu fiquei devendo um almoço para você. Você cobrou em aniversário, em casamento, uma vez em velório. Eu dizia que estava sem carteira. Eu estava sempre com a carteira.', 'Eu tinha o dinheiro do almoço. Eu não queria ficar quite.'],
['@20-120§Você tem uma história que conta em toda festa. Eu ouvi umas trinta vezes, e nessa eu não estou aumentando. Rio em todas, e você acha que é porque eu esqueço.', 'Ouvi a mesma história sua trinta vezes. Eu gosto é de ver você contando.'],
['?cedo§Faltava uma figurinha para o seu álbum e todo recreio você vinha ver as minhas. Eu dizia que não tinha. Se você completasse o álbum, acabava a troca.', 'Eu tinha a figurinha que faltava. Repetida.']],
f: {
vivo: [['?adulto§No seu velório pediram para eu contar uma história sua. Eu tenho umas duas mil. Tá, duas mil é o número certo.', ['Contar a pior', 'Contei aquela. Você sabe qual. Riram tanto que a funerária veio ver. Eu errei o final e olhei para o lado, esperando você corrigir.', 'Errou o final da história e olhou para o lado, esperando você corrigir.'], ['Ficar quiet[o|a]', 'Não falei nada. Foi a primeira vez. Vieram perguntar se eu estava passando mal.', 'Ficou em silêncio pela primeira vez. Acharam que era pressão.']],
['?!adulto§Guardaram o seu lugar na sala por um tempo. Umas cem semanas. Até o fim do ano.', ['Sentar do lado', 'Continuei sentando do lado. Quando tinha trabalho em dupla, eu dizia que já tinha dupla.', 'Quando pediam dupla, dizia que já tinha.'], ['Guardar a figurinha', 'A figurinha que faltava eu colei no seu álbum. Completou.', 'Completou o seu álbum.']]],
foi: [['Eu sempre cheguei atrasad[o|a]. Tinha que chegar cedo em alguma coisa. Na última vez que a gente se viu, você falou do almoço que eu devia.', ['Pagar', 'Paguei, com sobremesa. Você não queria deixar. Quase saiu briga, juntou uma multidão. Tá, um garçom.', 'Pagou o almoço que devia. Com sobremesa.'], ['Continuar devendo', 'Falei “na próxima”. Agora você vai ter que vir cobrar.', 'Ficou devendo um almoço. Você vai ter que ir cobrar.']]] } },
// ---------- par ----------
par: { v: 'Conhece todos os seus barulhos.', h: 'O que %P nunca te disse', eco: 'Eu ainda rio %dE.',
ab: {
x: ['A primeira coisa que eu reparei: você riu antes do fim da própria piada. A segunda: a piada era ruim. Eu já estava rindo.',
'@14-120?longo§No primeiro encontro você derrubou um copo e disse que era nervoso. %T anos depois você ainda derruba. Nunca foi nervoso.',
'@14-120§Você me levou até o portão e disse “então tá”. Eu disse “então tá”. Ficamos ali até acender a luz do poste, resolvendo esse assunto.'] },
m: {
ncasou: [['Na hora do sim fez um silêncio e todo mundo olhou para mim. Eu estava olhando a sua orelha, que fica vermelha quando você tem medo.', ['Dizer logo', 'Disse tão depressa que pediram para repetir. Casei duas vezes em dez segundos.', 'o sim repetido'], ['Esperar um pouco', 'Esperei mais um segundo, de maldade. A orelha ficou roxa. Eu conto essa para todo mundo, menos para você.', 'a sua orelha roxa']]],
nfilho: ['%Q chorou às quatro da manhã e nós fingimos que dormíamos. Eu ganhei. Você levantou e, na volta, me cobriu. Fiquei com a vitória e com a culpa.'],
aperto: [['Você entrou, pôs a chave no lugar errado e disse que o dia tinha sido bom. Você nunca põe a chave no lugar errado.', ['Perguntar', 'Perguntei. Você contou tudo em pé, de casaco. Fui tirando o casaco enquanto você falava.', 'o casaco'], ['Trocar a chave de lugar', 'Pus a chave no lugar sem barulho e abri a garrafa que a gente guardava para uma ocasião. Você perguntou qual era a ocasião. Falei que era quinta.', 'a ocasião de quinta-feira']]],
paisM: ['Na noite do enterro d%1 você lavou a louça, secou, guardou, tirou tudo do armário e lavou de novo. Eu fui passando o pano.'],
doenca: ['No hospital perguntaram o que eu era seu. Falei “tudo”. A moça disse que não tinha essa opção. Pedi para ela criar.'],
aposenta: ['Você se aposentou e pôs os meus temperos em ordem alfabética. Foram quarenta dias. No quadragésimo primeiro eu matriculei você num curso de violão.'],
dia: ['@20-120?longo§Você dorme com um pé para fora da coberta. Eu cubro. Você tira. Fazemos isso dormindo há anos. Acho que é a nossa dança.',
'@20-110§Você deu um susto na lagartixa, a lagartixa deu um susto em você, e cada um foi para um lado. Fui eu que resolvi. Não falei disso no jantar com os amigos. Falei no seguinte.',
['@20-120§Você cozinhou. Cheirava a pneu e a boa intenção.', ['Elogiar', 'Elogiei e repeti. Você me olhou com pena e jogou o seu no vaso da planta. A planta morreu na sexta.', 'a planta'], ['Falar a verdade', 'Falei. Você provou, pôs o garfo na mesa e pediu desculpa à panela. Jantamos pão com manteiga e foi ótimo.', 'o pão com manteiga']]] },
s: [['No primeiro dia eu disse que preferia o lado da porta. Você ficou com o outro, contente, e nunca mais se falou nisso. Eu acordava com qualquer barulho do corredor.', 'Eu nunca gostei do lado da porta. Eu gostava de você no outro.'],
['?longo§Reclamei do seu ronco com você, com o médico e com os seus amigos. Comprei protetor de ouvido e deixei à vista. Quando você viajava eu passava a noite acordad[o|a].', 'Reclamei do ronco a vida toda. Sem ele eu não dormia.'],
['?longo§No começo você fez uma lentilha. Eu elogiei, por educação. Você guardou a informação. Foram %T anos de lentilha.', 'Elogiei a sua lentilha uma vez, por educação. Foram %T anos.'],
['Você dorme em todo filme aos vinte minutos e, no café, pergunta como terminou. Eu conto. Os finais são meus. Na sua cabeça tem uns quarenta filmes que não existem.', 'Eu inventei o final de todos os filmes em que você dormiu.']],
f: {
vivo: [['O seu lado da cama ficou com o seu formato.', ['Dormir no seu lado', 'Dormi no seu lado. Entendi o pé para fora: aí faz calor.', 'Dormiu no seu lado da cama e entendeu o seu pé para fora.'], ['Ficar no meu', 'Fiquei no meu. De madrugada eu fui cobrir o seu pé.', 'De madrugada ainda vai cobrir o seu pé.']],
['Fui fazer café e fiz para nós.', ['Jogar fora a sua xícara', 'Não joguei. Tomei a sua também. Você punha açúcar demais. Agora eu ponho.', 'Toma duas xícaras. A sua é a doce demais.'], ['Deixar na mesa', 'Deixei na mesa até esfriar. Você também deixava esfriar.', 'Deixou o seu café esfriar, do jeito que você fazia.']]],
foi: [['Fui primeiro, e fui preocupad[o|a]: você nunca soube onde ficam as pilhas.', ['Deixar um bilhete', 'Pus um bilhete na gaveta: “Aqui, ó.” Você só ia achar quando o controle parasse. Meses depois. Era essa a ideia.', 'Deixou um bilhete na gaveta das pilhas: “Aqui, ó.”'], ['Não dizer nada', 'Não disse. Você ia ter que abrir todas as gavetas, e em cada uma tinha alguma coisa minha.', 'Não contou onde ficam as pilhas. Era para você abrir todas as gavetas.']]] } },
// ---------- ex ----------
ex: { v: 'Três encontros. Não que tenha contado.', h: ['O que o seu ex nunca mandou', 'O que a sua ex nunca mandou'], eco: 'Pensei %nE. Um segundo só. Quatro.',
ab: {
x: ['Primeiro encontro. %Y. Eu tinha ensaiado três assuntos. Você derrubou os três no primeiro minuto e fomos parar em tubarões. Eu estava de azul. Não que eu lembre.',
'Primeiro encontro. %Y. Você tinha um fio solto na manga e eu passei a noite decidindo se avisava. Não avisei. Pensei nesse fio por uns anos. Poucos.'] },
m: {
divorcio: [['A gente dividiu as coisas numa tarde. Muita educação, muita fita adesiva. Sobrou um ímã de geladeira em forma de abacaxi.', ['Pôr no bolso', 'Pus no bolso. Você perguntou do abacaxi. Eu disse: “Que abacaxi?” Está na minha geladeira.', 'o abacaxi'], ['Deixar com você', 'Deixei. Anos depois passei na sua rua e parei para olhar o pneu. Dava para ver a geladeira. Estava lá. O pneu também estava ótimo.', 'o abacaxi']]],
fimnamoro: [['A gente devolveu as coisas em sacola de mercado. Um livro, uma blusa, um carregador. Faltava o meu guarda-chuva.', ['Perguntar dele', 'Perguntei. Você ficou de procurar. Choveu o ano inteiro, e eu na chuva, com muita dignidade.', 'o guarda-chuva'], ['Não falar nada', 'Não falei. Achei bom ter um guarda-chuva na sua casa.', 'o guarda-chuva']]],
casou: ['Soube que você se casou com %Q. Mandei uma panela. Levei três dias escolhendo: boa, mas sem carga emocional.'],
filho: ['Vi a foto de %Q. Tem o seu queixo. Aumentei para conferir e curti sem querer. A foto era de dois anos antes. Eram duas da manhã.'],
maeM: ['Fui ao enterro da sua mãe e fiquei no fundo, perto da porta. Ela me mandou receita por anos, depois de tudo. Pediu que eu não contasse. Contei agora.'],
dia: [['?depois§Segundo encontro. %Y, fila da farmácia. Eu tinha imaginado essa cena muitas vezes e em nenhuma eu estava de chinelo.', ['Cumprimentar', '“Oi.” “Oi.” “Tudo bem?” “Tudo.” Foi isso. Passei meses procurando onde eu podia ter ido melhor.', 'aquele “tudo”'], ['Ler uma bula', 'Peguei um xarope infantil e li a bula inteira. Você pagou e saiu. Duas colheres a cada oito horas, se alguém precisar.', 'a bula do xarope']],
'?depois§O celular ainda sugere o seu nome quando eu digito a primeira letra. Trocaram o aparelho, trocaram o sistema. Ele insiste. Eu acho uma falta de tato.'] },
s: [['Uma noite você viu que eu estava digitando. Ficou digitando, digitando, e meia hora depois chegou “oi, {sumido|sumida}”. Você deve ter achado pouco. A outra versão tinha onze parágrafos.', '“Oi, {sumido|sumida}” tinha onze parágrafos antes.'],
['Você me pediu o seu moletom de volta e eu disse que tinha perdido na mudança. Você achou descaso. Ele está na segunda gaveta. Eu mudei de casa com ele três vezes.', 'O seu moletom nunca se perdeu na mudança.'],
['Quando acabou, eu disse “o problema sou eu”. Você fez que sim com a cabeça, rápido demais. O problema era você, um pouco. Eu estava sendo educad[o|a].', '“O problema sou eu” foi educação.'],
['?depois§Uma vez, no mercado, você me viu no corredor de ração, com um saco de quinze quilos no ombro. Você acenou de longe. Deve ter pensado que eu tinha um cachorro enorme.', 'Eu não tenho cachorro. Comprei a ração para você não me ver chorar.']],
f: {
vivo: [['Terceiro encontro. Tinha muita gente e você não veio falar comigo. Era o seu velório. Eu tinha ensaiado três assuntos.', ['Assinar o livro', 'Assinei. Tinha um espaço para o parentesco. Escrevi “antigo”.', 'No livro do velório, em parentesco, escreveu “antigo”.'], ['Sair pela lateral', 'No estacionamento eu disse tudo, em voz alta, para o para-brisa. Três minutos. Desta vez saiu bom.', 'Disse tudo no estacionamento. Desta vez saiu bom.']]],
foi: [['Eu fui antes. Arrumando as gavetas, na última semana, achei uma foto nossa na praia. Você de olho fechado, eu olhando para você.', ['Ensaiar uma ligação', 'Ensaiei no espelho. Ficou ótima. Disquei todos os números menos o último.', 'Ligou para você faltando um número.'], ['Escrever', 'Escrevi: “Oi, {sumido|sumida}.” Achei bom. Não mexi mais, e não mandei.', 'Escreveu “oi, {sumido|sumida}”, achou bom e não mandou.']]] } },
// ---------- filho ----------
filho: { v: 'Viu você de baixo para cima.', h: ['O que o seu filho nunca contou', 'O que a sua filha nunca contou'], eco: 'No meio disso eu lembrei %dE.',
ab: {
x: ['?berco§Não me lembro de ter chegado. Me lembro do seu dedo. Era um dedo só e eu segurava com a mão inteira.',
'?berco§No começo o mundo tinha um teto, uma luminária e a sua cara, que ia embora e voltava. Eu chorava para ver se funcionava. Funcionava.',
'?!berco§Quando eu cheguei, trouxe uma mochila com três coisas dentro. Passei um mês sem desfazer. Um dia abri e estava vazia. As três coisas já estavam na prateleira. Quem pôs fui eu.'] },
m: {
preso: ['#4-10§Me falaram que você estava viajando. Eu já sabia ler, e estava escrito na parede. Na hora de ir embora eu disse “boa viagem”. Você riu com um olho só.'],
fama: ['#6-15§Na escola me pediram um autógrafo seu. Assinei eu mesm[o|a]. Ficou igual. Vendi seis.'],
paisM: ['#14-60§Quando %1 morreu, você ficou no telefone resolvendo papel. No terceiro dia eu vi você de pé na cozinha, com a lista de compras na mão, sem ler.'],
dia: ['#3-7§{Meu pai é o homem mais alto|Minha mãe é a mulher mais alta} do mundo. Alcança em cima da geladeira. Sabe todas as respostas, menos por que a lua vem junto com o carro. Disse que ia ver.',
['#3-8§Eu fiz um desenho seu. Você perguntou se era um cavalo.', ['Dizer que é cavalo', 'Falei que era. Você elogiou muito o cavalo. Ficou na geladeira, escrito embaixo: “cavalo”.', 'o cavalo da geladeira'], ['Explicar', 'Expliquei: aqui é o cabelo, aqui é a mão, aqui é você olhando o telefone. Você ficou um tempão no desenho. Depois guardou o telefone na gaveta.', 'o desenho']],
'#13-17§Nada a ver você me esperar acordad{o|a}. Vi a luz apagar bem na hora em que eu pus a chave. Achei ridículo. Entrei sem fazer barulho. Fiz um barulhinho.',
['#24-50§Você me ligou para contar que tinha visto um passarinho. Era só isso. Eu estava em reunião.', ['Desligar logo', 'Falei que ligava depois. Liguei em quatro dias. Você não lembrava mais do passarinho. Eu lembrava.', 'o passarinho'], ['Perguntar a cor', 'Perguntei a cor. Amarelo. Perguntei o tamanho. Pequeno. Falei para a reunião que era urgente.', 'o passarinho amarelo']]] },
s: [['#13-90§Eu pedia para descer do carro na esquina e você achou que era vergonha de você. No portão ficava uma turma que ria de mim. Eu não queria que você visse.', 'Eu descia na esquina para você não ver que riam de mim.'],
['#22-90§Eu ligava para perguntar quanto tempo cozinha o arroz. Você explicava, com orgulho, e perguntava se eu estava comendo direito. Está escrito no pacote.', 'O tempo do arroz está escrito no pacote.'],
['?aperto#14-90§Teve um mês em que se jantou ovo todo dia. Você pendurou bandeirinha na cozinha e disse que era o Festival do Ovo. Eu tinha idade para ver a carteira vazia em cima da geladeira. Bati palma e repeti.', 'Eu sabia que não existia Festival do Ovo. Repeti para você não desconfiar.', 'aperto'],
['#5-90§Você lia para eu dormir e eu pedia só mais uma página. Você dizia que era a última e lia três. Eu já estava dormindo desde a primeira. Só me mexia quando você parava.', 'Eu já estava dormindo. Eu me mexia para você continuar lendo.']],
f: {
vivo: [['?grande§Fui esvaziar a sua casa e achei uma pasta com o meu nome. Boletim, atestado, um dente.', ['Levar a pasta', 'Levei. No carro abri de novo. O dente estava num envelope escrito “primeiro”. Os outros dezenove, num envelope escrito “outros”.', 'Achou dezenove dentes de leite num envelope escrito “outros”.'], ['Deixar para amanhã', 'Fechei a gaveta e fiz café na sua cafeteira. Nunca soube a sua medida. Nesse dia eu soube: era sem medir.', 'Descobriu a medida do seu café: era sem medir.']],
['?!grande§Me contaram e eu fui ver se era verdade. A sua blusa estava atrás da porta.', ['Vestir', 'Vesti. Arrastava no chão. Disseram que ia sujar. Deixaram.', 'Vestiu a sua blusa. Arrastava no chão.'], ['Deixar no gancho', 'Deixei. Todo dia eu passo e dou bom-dia.', 'Dá bom-dia para a sua blusa.']]] } },
// ---------- rival ----------
rival: { v: 'Manteve um diário de guerra.', h: ['O que o seu rival nunca admitiu', 'O que a sua rival nunca admitiu'], eco: 'Nas minhas memórias de guerra, %E ocupa nove páginas.',
ab: {
rival: ['Diário de guerra, dia 1. Motivo: %1. {O inimigo|A inimiga} não pediu desculpas e ainda acenou na saída. Achei baixo. Comprei um caderno.'],
x: ['Diário de guerra, dia 1. Avistei {o inimigo|a inimiga}. Acenou. Achei baixo. Comprei um caderno.'] },
m: {
formou: ['Dia %D. {O inimigo|A inimiga} se formou. Eu também, e a minha beca caía melhor. Tenho fotos. Ninguém pediu para ver.'],
casou: ['Dia %D. {O inimigo|A inimiga} se casou com %Q. Passei em frente, por acaso, quatro vezes. A decoração era boa. Consta aqui para ninguém dizer que eu sou injust[o|a].'],
ruim: [['Dia %D. {O inimigo|A inimiga} caiu. Esperei anos por esta notícia e tinha até escolhido o bolo. Ele está na mesa, olhando para mim.', ['Comer o bolo', 'Comi sozinh[o|a]. Estava seco. Joguei metade fora e culpei a confeitaria.', 'o bolo seco'], ['Mandar o bolo', 'Mandei entregar, sem cartão. No relatório consta “bombardeio”.', 'o bombardeio com bolo']]],
filho: ['Dia %D. Nasceu %Q. {O inimigo|A inimiga} está recebendo reforços.'],
lado: ['Dia %D. Negociações de paz. Contei o meu lado e você ouviu até o fim. Era uma tática nova. Eu não tinha defesa preparada.'],
dia: [['Dia %D. {O inimigo|A inimiga} passou por mim na rua com uma sacola rasgando.', ['Avisar', 'Falei: “A sacola.” Você disse: “Obrigad{o|a}.” Primeiro contato amistoso em anos. Anotei a lápis, para poder apagar.', 'a sacola'], ['Não avisar', 'Fiquei quiet[o|a]. Rolaram seis laranjas. Peguei todas e devolvi cinco. É o meu único troféu.', 'a sexta laranja']],
'@25-90§Dia %D. Sonhei que éramos ~amigos|amigas~. Acordei suando.'] },
s: [['@16-120§Contaram para você que eu me meti numa confusão na fila do banco e puseram na conta do meu gênio. Um homem estava falando mal de você. Falei tudo o que você tem de bom. Tenho lista. Preparo há anos, para saber o que atacar.', 'Ninguém fala mal de você na minha frente. Esse serviço é meu.'],
['@18-120§Uma vez você entrou na minha casa e viu uma pasta com o seu nome. Achou que era um dossiê. Eu disse que era. São recortes. Os últimos anos eu plastifiquei.', 'A pasta com o seu nome tem oitenta páginas. Eu chamo de dossiê.'],
['Tudo o que você começava eu começava na semana seguinte, e você achava que era imitação. Aprendi a nadar, a cozinhar e a falar em público só para ganhar de você. Hoje eu sei nadar, cozinhar e falar em público.', 'Tudo o que eu sei fazer eu aprendi para ganhar de você. Obrigad[o|a]. Não espalha.'],
['@14-120§Todo ano, no dia do seu aniversário, você recebia uma ligação muda. Quem ligava respirava duas vezes e desligava. Você trocou de número achando que era golpe. Tive trabalho para achar o novo.', 'A ligação muda no seu aniversário era eu.']],
f: {
vivo: [['Dia %D. Fim da guerra. Venci por abandono.', ['Hastear a bandeira', 'Hasteei a meio mastro. É o regulamento.', 'Hasteou a bandeira a meio mastro. É o regulamento.'], ['Não avisar as tropas', 'Decidi não avisar as tropas. As tropas sou eu. Amanhã tem padaria.', 'Não avisou as tropas que a guerra acabou. As tropas são uma pessoa só.']]],
foi: [['Dia %D. Deixo o campo por motivo de saúde. O caderno fica. Falta a última linha.', ['Escrever “empate”', '“Empate.” Risquei. Escrevi de novo. Ficou.', 'Última linha do diário de guerra: “empate”.'], ['Escrever “venci”', '“Venci.” Embaixo, menor: “por pouco”. Embaixo, menor ainda: “que adversári{o|a}”.', 'Última linha do diário de guerra: “que adversári{o|a}”.']]] } },
// ---------- cao ----------
cao: { v: 'Viu os seus tornozelos.', h: 'O que %P nunca conseguiu dizer', eco: 'Dormi e sonhei %cE. As patas foram junto.',
ab: {
x: ['@5-120§Cheiro de sabão, de pão e de medo. O medo era meu. Um joelho dobrou e ficou da minha altura. Escolhi aquele joelho.',
'@1-120§Eram muitos pés. Os seus pararam. Os outros continuaram andando. Foi assim que eu soube.'],
nasc: ['Trouxeram um embrulho que gritava. Cheirei: leite, sono e você. Me mandaram sair de perto. Deitei a um passo do berço. Era o mais longe que eu conseguia.'] },
m: {
escola: ['De manhã você punha um casco nas costas e saía com outros pequenos, todos de casco. Voltava com cheiro de giz e de pão dos outros. Eu conferia o pão.'],
casou: ['Um dia teve mais de cem tornozelos. Caiu uma salsicha. Depois, um pedaço de bolo. Depois, um tio. Foi o melhor dia da minha vida. Dizem que tinha a ver com você.'],
separa: ['Faltou um par de sapatos na porta. Procurei embaixo da cama e atrás do sofá. Você disse: “Deixa, já foi.” Continuei procurando. Alguém tinha que procurar.'],
filho: ['Chegou um humano pequeno e com defeito: gritava, vazava e não sabia sentar. Dormi na porta <dele|dela> por precaução. Um dia começou a derrubar comida e eu entendi a função.'],
aperto: ['Teve uma época em que você não ia mais ao lugar que cheira a papel. Ficava de chinelo o dia inteiro. Foi a melhor época que a gente teve. Você não parecia saber.'],
luto: [['Caiu água do seu rosto no chão. Provei. Era salgada.', ['Buscar a bola', 'Trouxe a bola. Você jogou sem olhar. Busquei bem devagar, para durar.', 'a bola'], ['Encostar', 'Encostei o corpo inteiro na sua perna e fiquei até ela parar de tremer. A minha pata dormiu. A gente não se mexe por causa de uma pata.', 'a sua perna']]],
muda: [['A Mala saiu de cima do armário. Eu conheço a Mala. Toda vez que ela come as suas roupas, você some.', ['Deitar dentro', 'Deitei dentro, em cima das camisas. Você me tirou. Deitei de novo. Na terceira vez você sentou no chão comigo e a Mala teve que esperar.', 'a Mala'], ['Fazer xixi nela', 'Fiz xixi na Mala. Ela foi do mesmo jeito, mas foi sabendo.', 'a Mala']]],
dia: ['@6-70§Você saía todo dia e eu ficava na porta, segurando a casa. Teve dia em que ela quase caiu. Nunca comentei, para não preocupar.',
['O céu latiu. Latiu muito alto. Você estava dormindo e eu precisava avisar.', ['Subir na cama', 'Subi. Era proibido. Você chegou para o lado sem abrir o olho. Depois disso ficou proibido só de dia.', 'o seu travesseiro'], ['Ficar embaixo', 'Fiquei embaixo da cama. Apareceu a sua mão, pendurada, procurando. Encostei o focinho. Você estava com muito medo, coitad{o|a}.', 'a sua mão pendurada']],
'O caminho da praça tinha quarenta e dois cheiros. Você só andava. Eu lia para a gente.'] },
s: [['Todo dia vinha um homem com papéis tentar entrar. Você mandava eu ficar quiet[o|a]. Eu latia e ele ia embora. Todos os dias. Nunca falhou.', 'O carteiro foi embora todas as vezes. De nada.'],
['Sumia sempre um pé do seu chinelo e você achava que eu gostava do gosto. O gosto é horrível.', 'Eu escondia um chinelo só. Com um pé você não ia embora.'],
['Você perdia a bola. Jogava longe, sem querer, e ficava olhando com cara de quem precisa dela. Eu buscava. Você perdia de novo. Fiquei preocupad[o|a] com você.', 'Você vivia perdendo aquela bola. Eu nunca reclamei.'],
['Compraram uma cama para mim, macia, com o meu nome. Dormi no chão, do lado da sua. Vocês acharam que eu não tinha entendido para que servia.', 'A cama era ótima. Só ficava longe da sua.']],
f: {
foi: [['Fiquei velh[o|a]. A escada cresceu, o sofá subiu. Você passou a me carregar e cheirava a quem não quer que eu note.', ['Abanar o rabo', 'Abanei. Deu trabalho. Mas era você na porta, e quando era você eu abanava.', 'Abanou o rabo até o fim. Deu trabalho, mas era você.'], ['Dormir no seu pé', 'Dormi com o queixo no seu pé. Escolhi bem aquele joelho, lá no começo. Veio com o resto.', 'Dormiu com o queixo no seu pé.']]],
vivo: [['Ouvi uma chave. Não era a sua. A sua eu conheço desde a esquina.', ['Esperar na porta', 'Fico na porta. Estou segurando a casa.', 'Continua na porta, segurando a casa.'], ['Pegar o chinelo', 'Levei o seu chinelo para a minha cama. Um só. Com um pé você não vai longe.', 'Guardou um chinelo seu. Com um pé só, você não vai longe.']]] } },
// ---------- gato ----------
gato: { v: 'Avaliou você. Ainda avalia.', h: 'O que %P não quis explicar', eco: 'Não esqueci %E. Não esqueço nada.',
ab: {
x: ['@6-120§Entrevistei você no dia em que cheguei. Respondeu errado a tudo, mas tinha o colo morno. Contratei em caráter experimental. O experimento não terminou.',
'@6-120§Encontrei uma casa razoável. Vinha com {um funcionário|uma funcionária}. Fiz que não vi. {Ele|Ela} abriu uma lata. Vi.',
'@1-5§Cheguei e o único colo livre era o seu. Eu transbordava. Ficou combinado que você ia crescer.'],
nasc: ['Eu já morava aqui. Um dia trouxeram você, sem pelo e sem modos, e puseram na cama que eu estava amaciando. Registrei a ocorrência. Fiquei para vigiar.'] },
m: {
filho: ['Contrataram <um estagiário|uma estagiária>, %Q, sem processo seletivo. Puxa rabo. Tolerei. Dorme quente.'],
fama: ['Gente estranha vem tirar foto de você. Eu passo na frente. A imagem da casa sou eu.'],
luto: [['{O funcionário|A funcionária} não levantou no horário. A tigela tinha comida. Horário é horário.', ['Miar', 'Miei até levantar. De pé, melhora. Vocês vivem esquecendo disso.', 'aquela manhã em que você não levantou'], ['Deitar em cima', 'Deitei no seu peito, com todo o peso. Assim fica difícil a pessoa ir embora.', 'aquela manhã em que você não levantou']]],
dia: ['Me deram uma cama. Cara, com almofada. Usei a caixa. É preciso educar.',
'Guardo vinte e seis tampinhas embaixo do sofá. É a nossa poupança. Nunca foi preciso usar.',
['@18-75§Você sentou para trabalhar e pôs as mãos naquele tapete de teclas.', ['Deitar nas teclas', 'Deitei. Escrevi uma mensagem ao seu superior. Pelo seu grito, era boa.', 'a mensagem que eu escrevi'], ['Encarar', 'Encarei do outro lado da mesa, sem piscar. Em nove minutos você fechou tudo e veio. Tenho paciência e não tenho boletos.', 'os nove minutos']],
['@5-17§Você abriu o caderno na mesa e começou a riscar sem me pedir.', ['Deitar no caderno', 'Deitei. Você fez a lição em volta de mim. A professora perguntou que buraco era aquele no meio do texto. Era eu.', 'o caderno'], ['Empurrar o lápis', 'Empurrei o lápis até a beira e parei. Você olhou. Empurrei mais um pouco. A gente chama isso de conversa.', 'o lápis']]] },
s: [['Derrubei o copo da mesa olhando para você. Você contou isso a todo mundo como prova do meu caráter. Fazia quatro horas que ninguém olhava para mim naquela sala.', 'Derrubei o copo porque fazia quatro horas que você não olhava para mim.'],
['Eu miava na sua cara às cinco da manhã. Você levantava xingando, ia ver a tigela e a tigela estava cheia. Concluiu que eu era doid[o|a].', 'Às cinco da manhã eu não tinha fome. Eu conferia se você respirava.'],
['Você me chamava e eu olhava para a parede. Anos assim. Você chegou a perguntar ao veterinário se eu ouvia bem.', 'Eu sei o meu nome. Sempre soube.'],
['Quando vinha visita eu desaparecia, e você dizia: “Tem [um gato|uma gata], juro.” Pensaram que você tinha inventado. Em cima do armário dá para ouvir tudo.', 'Eu ouvia você falar bem de mim para as visitas. De cima do armário.']],
f: {
foi: [['Fiquei velh[o|a]. Já não subo no armário. Olho para ele daqui, com superioridade.', ['Ronronar', 'Ronronei. Informação confidencial: aquilo nunca foi um motor. Era você.', 'O ronronado nunca foi um motor. Era você.'], ['Dar uma nota', 'Avaliação final: atrasa o jantar, canta mal, abre a porta toda vez. Contrato renovado.', 'Avaliação final: atrasa o jantar, canta mal. Contrato renovado.']]],
vivo: [['O expediente começou e {o funcionário|a funcionária} não apareceu.', ['Miar às cinco', 'Miei às cinco. Miei às cinco e dez. Depois fui dormir em cima da sua blusa. Abri uma exceção.', 'Miou às cinco. Miou às cinco e dez.'], ['Assumir a poltrona', 'Assumi a sua poltrona. Não deixo ninguém sentar. Digo que é minha.', 'Assumiu a sua poltrona e não deixa ninguém sentar.']]] } }
};
})();
