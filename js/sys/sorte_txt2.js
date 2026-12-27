/* BoboLife — Ser a sorte (lk_), 2 de 4: as outras três fichas, a repartição e a sétima. Formato no alto de sorte_txt.js. */
'use strict';
(function () {
const X=window.B && window.B.sys && window.B.sys.sorte && window.B.sys.sorte.X; if (!X) return;
Object.assign(X.P,{
jussara:{n:'Jussara',g:'f',y:1970,av:{skin:4,hair:0,style:4,eye:0,cs:1},q:'sair daquela cidade',c:[
{a:14,l:'estrada',h:'d',t:'Santa Rita do Quase fica a nove quilômetros da estrada. Jussara conhece cada caminhão pelo barulho e acha todos melhores que a cidade.',o:[
['placa',66,246,'a placa da estrada',[['','O vento virou a placa. Por uma semana, todo mundo que ia para a capital passou por Santa Rita do Quase. Acabou o guaraná.','pla','o vento virou a placa']]],
['pilha',176,336,'a pilha do rádio',[['','A pilha acabou e Jussara continuou o programa sozinha, com voz de locutora. A vizinhança ouviu pela janela e pediu música.','loc','a pilha acabou']]]]},
{a:18,l:'rodoviaria',h:'m',t:'O ônibus passa às terças. Jussara está pronta desde segunda, sentada na mala.',o:[
['pneu',238,318,'o pneu do ônibus',[['loc','O ônibus ficou e Jussara também. Naquela noite o locutor da rádio perdeu a voz, e alguém lembrou da moça da janela.','fic rad','o pneu furou'],['','O ônibus ficou e Jussara também. Naquela noite não aconteceu nada na cidade. Ela estava lá para ver.','fic','o pneu furou']]],
['mala',96,330,'o fecho da mala',[['','A mala abriu e a roupa voou pela praça inteira. A cidade devolveu tudo, dobrado. Faltou uma meia.','dob','a mala abriu na praça']]]],
z:[['!fic','O ônibus saiu na hora. Jussara não olhou para trás, e contou isso a muita gente.','cap','o ônibus saiu na hora','onibus']]},
{a:23,l:'estrada',h:'d',se:'fic',az:256,t:'Chegaram engenheiros com mapas. O Azar veio junto, de pasta grossa. É serviço comprido, ele avisa: uma represa.',o:[
['pasta',200,140,'sumir com a pasta',[['','A pasta caiu atrás de um armário em Brasília. Está lá até hoje. Santa Rita ficou onde estava.','seg','a pasta sumiu']],'',1],
['mapa',76,326,'o mapa',[['seg','O vento dobrou o mapa. O engenheiro já tinha perdido a pasta e achou que era com ele.','','o mapa dobrou'],['','O vento dobrou o mapa. O engenheiro marcou em cima da dobra, sem ver, o lugar da cidade nova: na beira da estrada.','bei','o mapa dobrou']]]],
z:[['!seg','A represa foi aprovada. Em seis anos, Santa Rita do Quase vira fundo de lago.','rep','aprovaram a represa']]},
[{a:29,l:'salao',h:'n',se:'fic,rep',w:[['Prefeito','m',57,246,'terno']],t:'Última reunião de Santa Rita do Quase. O prefeito quer a cidade nova igualzinha à velha. Jussara tem uma ideia e está na última fileira.',o:[
['microfone',196,250,'o microfone',[['','O microfone morreu na mão do prefeito e ressuscitou na de Jussara. Ela pediu ônibus de hora em hora, saindo da praça. {?rad:Todo mundo já obedecia àquela voz às seis da manhã.|Riram bastante. Depois votaram a favor.}','rod','o microfone trocou de mão']]],
['lampada',64,112,'a luz do salão',[['','Faltou luz bem na votação. Votaram no escuro, levantando a mão. Deu unanimidade.','','faltou luz na votação']]]]},
{a:29,l:'estrada',h:'t',se:'fic',t:'A rodoviária fechou por falta de ônibus. Jussara {?rad:é a voz da rádio, que pega em meia cidade|vende rifa}. A mala continua pronta, embaixo da cama.',o:[
['caminhao',236,268,'o caminhão',[['','Quebrou na frente da casa dela. O motorista levou três dias para consertar, o último de propósito. Saíram juntos na quinta.','cap tar','o caminhão quebrou']]],
['placa',66,246,'a placa da estrada',[['','O vento virou a placa outra vez. {?pla:Dessa vez o bar tinha feito estoque.|Passaram cinco carros. Dois buzinaram.}','','o vento virou a placa']]]]}],
[{a:45,l:'lago',h:'d',se:'rep',t:'Seca grande. A represa baixou e a torre da igreja velha apareceu.',o:[
['foto',72,240,'a foto da torre',[['','A foto da torre rodou o país. Veio gente ver e ficou para o almoço.{?rod: Voltaram no ônibus das três. Ou no das quatro.|}','tur','a foto da torre rodou']]],
['sino',256,112,'o sino da torre',[['','O vento bateu o sino da torre. Ninguém comentou. Todo mundo acertou o relógio.','','o sino da torre bateu']]]]},
{a:45,l:'capital',h:'d',se:'cap,!tar',t:'Jussara mora longe, num quarto com vista para outro quarto. Já foi a nove países, e em todos achou alguém parecido com a dona Lurdes da quitanda.',o:[
['foto',200,150,'uma foto no celular',[['','A represa que cobriu Santa Rita do Quase secou, e na foto aparecia a torre da igreja. Jussara pediu licença no trabalho e comprou passagem.','vol','a foto da torre apareceu']]],
['sinal',256,250,'o sinal vermelho',[['','O sinal demorou. Jussara reconheceu o caminhão ao lado pelo barulho. O motorista mandou lembrança de todo mundo, nome por nome.','lem','o sinal demorou']]]]}],
[{a:55,l:'rodoviaria',h:'t',se:'rep,rod',w:[['Duda','f',18,70]],t:'Na praça da cidade nova sai ônibus de hora em hora. Jussara tem 55 anos e toma café na plataforma 1.',o:[
['onibus',226,262,'o ônibus das cinco',[['','O ônibus atrasou. Uma moça sentada na mala perguntou se valia a pena ir. “Vale”, disse Jussara. “E tem volta às seis.”','men','o ônibus das cinco atrasou']]],
['moeda',160,338,'a moeda do café',[['','A moeda rolou até embaixo do ônibus. Jussara foi buscar, olhou os degraus e voltou para o café.','','a moeda rolou']]]]},
{a:55,l:'lago',h:'t',se:'cap,!tar',t:'Jussara tem 55 anos e veio ver onde era a casa dela. A cidade inteira virou represa. É mais ou menos ali, embaixo daquele barco.',o:[
['onda',176,336,'a onda',[['dob','A onda trouxe uma meia até o pé dela. Jussara conhecia aquela meia.','mei','a onda trouxe a meia'],['','A onda trouxe um botão até o pé dela. Podia ser de qualquer um. Ela guardou.','bot','a onda trouxe um botão']]]]},
{a:55,l:'estrada',h:'t',t:'Jussara tem 55 anos{?cap: e veio de visita. Já perguntaram quatro vezes se ela fica para o almoço.|. {?rep:A cidade nova ficou tão igual à velha que nem os cachorros estranharam|O caminho até a estrada continua com nove quilômetros}. O ônibus voltou a passar, às terças.}',o:[
['onibus',236,268,'o ônibus',[['cap','O ônibus da volta quebrou. Ela ficou para o almoço e, por causa da sobremesa, até sábado.','alm','o ônibus da volta quebrou'],['','O motorista desligou o motor e esperou vinte minutos. Jussara subiu com a mala de 1988.','cap ter','o ônibus esperou']]]]}]
],f:[
{k:'m',se:'rep,rod',ic:'🚏',n:'A cidade saiu primeiro',t:'Jussara passou a vida querendo sair daquela cidade. A cidade saiu primeiro. A nova {?bei:fica na beira da estrada e |}tem ônibus de hora em hora para todo lado, porque ela pediu. {?men:A moça da mala voltou no das seis. |}Jussara nunca pegou nenhum. Gosta de saber que sai.',v:'pla loc fic bei rep rod tur men',u:'Dez anos de papelada naquela represa. Ficou bonito, o lago.',p:'Fure um pneu e deixe o Azar trabalhar'},
{k:'d',se:'cap',ic:'🧳',n:'Saiu',t:'{?ter:Saiu aos 55, numa terça, com a mala de 1988. Mandou um postal para cada morador. O carteiro leu todos em voz alta.|Saiu{?tar: aos 29, de caminhão|}. Mora longe, num prédio com elevador. Quando perguntam de onde é, ela diz “Santa Rita do Quase” e leva dez minutos explicando onde fica. {?mei:A meia está num quadro, na sala. |}Ainda acorda às terças.}',v:'dob cap tar lem vol mei bot alm ter',u:'Ela passou por mim na saída. Pediu licença. Gente educada.',p:'O ônibus passa às terças. É só não atrapalhar'},
{k:'t',se:'',ic:'🪑',n:'Quase',t:'Não saiu.{?rad: Às seis ela dá a hora no rádio, e a cidade obedece.|} {?rep:A cidade nova ficou igualzinha à velha, com os mesmos buracos|A cidade continua no mesmo lugar}. A mala virou banco de varanda. Quem vem de fora se hospeda com Jussara, a única que pergunta como é lá. São quarenta e um países anotados num caderno.',u:'Eu me hospedei lá uma vez. Ela perguntou de onde eu era. Ninguém pergunta.',p:'Uma vida em que a mala vira outra coisa'}]},

osvaldo:{n:'Osvaldo',g:'m',y:1949,av:{skin:2,hair:1,style:2,eye:1,beard:true,cs:3},q:'ganhar um sorteio, qualquer um',c:[
{a:9,l:'salao',h:'t',w:[['Irmã','f',14,70],['Padre','m',60,240,'gola']],t:'Rifa de um frango assado na quermesse. Osvaldo tem o número 14. Chamaram o 41. Ele pediu para conferirem.',o:[
['bolinha',184,296,'a bolinha do sorteio',[['','Repetiram o sorteio e deu 14. O bilhete estava com a irmã, que comeu o frango sozinha e conta isso todo Natal.','irm','a bolinha voltou']]],
['papel',74,336,'o bilhete 14',[['','O vento enfiou o bilhete no bolso da camisa. Ele achou depois da lavagem e guardou na carteira.','bil','o bilhete foi para o bolso']]],
['microfone',250,126,'o microfone da barraca',[['','O microfone falhou e Osvaldo, com raiva, gritou o número para a praça inteira. “Que voz”, disse o padre.','voz','o microfone falhou']]]]},
{a:18,l:'escritorio',h:'d',az:256,t:'Sorteio do quartel. É o único que Osvaldo não quer ganhar. O Azar já separou a ficha dele, com capricho.',o:[
['papel',196,270,'trocar a ficha',[['','Excesso de contingente. Osvaldo foi dispensado e saiu ofendido. Nem esse.','seg','a ficha trocou de monte']],'',1],
['moeda',76,296,'a moeda do sargento',[['','O sargento jogou para o alto. Deu coroa: quem entrar hoje vai para o alto-falante, e não para a cozinha.','alt','deu coroa']]]],
z:[['!seg,alt','Osvaldo ganhou o sorteio. Passou um ano anunciando o almoço do quartel. Nunca se comeu tão na hora.','voz','ele ganhou o sorteio do quartel'],['!seg','Osvaldo ganhou o sorteio. Passou um ano descascando batata e jurou que esse não contava.','','ele ganhou o sorteio do quartel']]},
{a:28,l:'sala',h:'t',t:'O programa de domingo sorteia uma casa mobiliada. Osvaldo mandou trezentas cartas. A letra foi piorando.',o:[
['carta',236,160,'a carta do fundo',[['','Tiraram a carta dele do fundo da urna. Faltava o endereço. O apresentador olhou para a câmera: “Osvaldo, um abraço.” Ele ganhou o abraço.','','tiraram a carta do fundo']]],
['telefone',62,214,'o número errado',[['','Era uma moça chamada Lúcia, bem na hora do sorteio. Falaram duas horas. Osvaldo só lembrou da casa na segunda-feira.','luc','ligaram errado']]]]},
{a:37,l:'salao',h:'n',w:[['Padre','m',70,240,'gola']],t:'Bingo do salão paroquial. O cantador perdeu a voz. {?voz:Alguém lembra que Osvaldo tem garganta.|Osvaldo comprou dez cartelas.}',o:[
['microfone',190,306,'o microfone',[['voz','O microfone rolou pela mesa e parou na frente de Osvaldo. Ele cantou os 75 números sem tropeçar. No fim, avisaram que quem canta não concorre.','can','o microfone rolou até ele'],['','O microfone rolou até Osvaldo. Ele leu o primeiro número, engasgou e devolveu. Continua concorrendo.','','o microfone rolou até ele']]],
['bolinha',76,296,'a bolinha 14',[['','Saiu o 14, e mais três pessoas gritaram junto. Dividiram a batedeira. Osvaldo ficou com o fio.','fio','saiu o 14']]]]},
[{a:49,l:'salao',h:'n',se:'can',t:'Osvaldo canta o bingo há doze anos. Já entregou frango, batedeira e uma vaca. Tem apelido para todos os números, menos para o 14.',o:[
['milho',106,324,'o grão de milho',[['','O milho rolou até uma cartela esquecida. No intervalo, viram Osvaldo marcar escondido os números que ele mesmo cantava. Ninguém comentou. Todo mundo guardou.','mil','o milho rolou até a cartela']]]]}],
{a:60,l:'estacionamento',h:'d',t:'O supermercado sorteia um barco. {?can:Osvaldo preencheu um cupom escondido do padre|Osvaldo preencheu quarenta cupons}. A cidade fica a seiscentos quilômetros do mar.',o:[
['papel',96,286,'o cupom do fundo',[['','Saiu o cupom de Osvaldo. Leram “Oswaldo”, mas valeu. Ele ficou parado no estacionamento com a chave na mão, esperando a sensação chegar.','gan','saiu o cupom dele']]],
['nuvem',240,118,'a chuva',[['','Choveu tanto que o barco boiou quatro minutos em frente à peixaria. Aplaudiram.','','o barco boiou']]]]},
[{a:70,l:'salao',h:'n',se:'can,!gan',w:[['Lúcia','f',66,66],['Padre','m',45,246,'gola']],t:'Osvaldo faz 70 anos e canta o último bingo. O salão está cheio demais para uma quinta-feira.{?mil: Cada pessoa trouxe um grão de milho no bolso.|}',o:[
['bolinha',196,286,'a bolinha 14',[['mil','Saiu o 14. No salão inteiro só havia uma cartela em jogo, e era a que tinham deixado na frente dele. Duzentas pessoas esperaram Osvaldo olhar para baixo.','ult','saiu o 14'],['','Saiu o 14. Gritaram bingo na terceira fila. Osvaldo entregou o frango e bateu palma primeiro.','','saiu o 14']]]]},
{a:70,l:'quintal',h:'t',se:'gan',w:[['Téo','m',7,226],['Ju','f',8,262]],t:'Osvaldo tem 70 anos e um barco no quintal. Nunca viu o mar. As crianças da rua embarcam às três.',o:[
['mangueira',76,326,'a mangueira',[['','A mangueira escapou e encheu o quintal. O barco mexeu dois dedos. O capitão mandou todo mundo sentar.','mar','a mangueira escapou']]]]}]
],f:[
{k:'m',se:'ult',ic:'🍗',n:'Bingo',t:'Fizeram um bingo em que só ele podia ganhar. O prêmio era um frango assado. Osvaldo entregou quatro mil prêmios em 33 anos e não sabia o que fazer com as mãos. Conferiu a cartela quatro vezes{?bil:, tirou da carteira o bilhete 14, de 1958,|} e gritou tão alto que acordou o cachorro da rua de trás.{?irm: A irmã pediu um pedaço.|}',v:'irm bil voz can mil ult',u:'Duzentas pessoas combinaram e ninguém contou. Eu teria apostado contra.',p:'Ele tem voz. Alguém precisa ver o que ele faz no intervalo'},
{k:'d',se:'gan',ic:'🎟️',n:'Ganhou',t:'Ganhou um barco. Lê o jornal nele todo dia, no quintal, de colete. {?mar:Navegou uma vez, dois dedos. |}Quando perguntam, diz que o melhor foi ouvir o nome, mesmo errado.',v:'irm bil gan mar',u:'Ele é meu cliente há sessenta anos. Fui lá dar os parabéns. Tropeçou em mim.',p:'Existe um cupom no fundo da urna'},
{k:'t',se:'',ic:'🎙️',n:'{?can:O homem que canta o bingo|Dois mil e trezentos quases}',t:'{?can:Nunca ganhou. Entregou quatro mil prêmios e lembra quem levou cada um. Com outra voz, os números parecem de mentira.|Nunca ganhou, e guardou os dois mil e trezentos bilhetes. Na cidade, quando uma coisa é impossível, dizem que é mais fácil o Osvaldo ser sorteado. Ele também diz. {?luc:Lúcia, do número errado, acha que ele já ganhou e não conferiu.|}}',u:'Meu melhor cliente. Nunca atrasou, nunca reclamou e sempre comprou outro.',p:'Uma vida perdendo com regularidade'}]},

amadeu:{n:'Amadeu',g:'m',y:1944,av:{skin:0,hair:2,style:1,eye:2,cs:7},q:'provar que a estátua já olhou para o outro lado',c:[
{a:8,l:'estatua',h:'d',t:'A estátua do Barão olha para a padaria. Amadeu passa por ela todo dia e dá bom-dia.',o:[
['camera',246,300,'o fotógrafo da praça',[['','Uma vespa assustou o fotógrafo e a foto saiu antes da hora. Ficou Amadeu de boca aberta, com o Barão e a padaria atrás.','fot','a foto saiu antes da hora']]],
['cachorro',66,334,'o cachorro',[['','O cachorro pisou no cimento fresco, bem na frente do Barão. Quatro patas para a posteridade.','pat','o cachorro pisou no cimento']]]]},
{a:26,l:'arquivo',h:'d',az:256,t:'Um dia a prefeitura levou a estátua para lavar e devolveu virada para a farmácia. Só Amadeu reparou. Há nove anos dizem a ele que o arquivo abre na quinta. O Azar está lá dentro, com uma chave inglesa.',o:[
['cano',196,150,'segurar o cano',[['','O cano aguentou. O arquivo continua seco, trancado e em ordem alfabética, segundo dizem.','seg','o cano aguentou']],'',1],
['chave',84,316,'a chave do arquivo',[['','A chave caiu do bolso do zelador e Amadeu entrou. Procurou em B, de Barão, e em E, de estátua. Achou em L, de lavagem: “Lavar e devolver 1 (um) barão.” Embaixo, a lápis, outra letra: “Qual é a frente?”','rec','a chave do arquivo caiu']]]],
z:[['!seg','O cano estourou. Penduraram o arquivo inteiro para secar na praça. Amadeu passou três dias entre ofícios pingando, ao lado de um tal Valdir, que discordou de tudo. Um ano depois, Valdir casou com a irmã dele.','var','o cano estourou']]},
{a:37,l:'sala',h:'d',t:'{?var:Todo domingo, no almoço, o cunhado Valdir pergunta para que lado o Barão está olhando. Amadeu para de mastigar. São dez anos disso.|Amadeu fala da estátua na barbearia, na fila e em batizado. Quando ele chega, a cidade diz: “Lá vem.”}',w:[['Valdir','m',39,236]],o:[
['gaveta',66,296,'a gaveta dos guardanapos',[['fot','A gaveta abriu e caiu a foto de 1952. Amadeu mostrou. {?var:Valdir|O barbeiro} examinou com calma e concluiu que a foto estava ao contrário.','mos','a gaveta abriu'],['','A gaveta abriu. Eram guardanapos.','','a gaveta abriu']]],
['telefone',62,214,'o número errado',[['','Ligaram errado. Era um jornalista da capital. Amadeu contou tudo. Saiu uma nota: “Homem discorda de estátua”.','jor','ligaram errado']]]]},
[{a:64,l:'quarto',h:'t',se:'var',w:[['Valdir','m',66,212,'hospital']],t:'Valdir está no hospital. Amadeu foi visitar e ficou olhando para o chinelo dele, sem assunto.',o:[
['janela',86,156,'a cortina',[['','A cortina abriu. Dali se vê a praça. “Para que lado ele está olhando?”, perguntou Valdir, com a voz que tinha. Discutiram até a enfermeira chegar. Valdir teve alta na quarta.','vis','a cortina do quarto abriu']]]]},
{a:64,l:'estatua',h:'d',t:'Tiraram o banco de onde Amadeu olhava a estátua. Ele traz uma cadeira de casa.',o:[
['placa',90,262,'a placa do Barão',[['','A placa soltou e caiu. Nas costas dela, uma seta riscada a prego apontava para a padaria.','pro','a placa do Barão caiu']]]]}],
[{a:78,l:'estatua',h:'n',se:'vis',w:[['Valdir','m',80,226]],t:'Duas da manhã. Amadeu tem 78 anos, Valdir tem 80. Estão na praça com um macaco de caminhão. Cada um diz que a ideia foi do outro.',o:[
['apito',60,300,'o sono do guarda',[['','O guarda dormiu. Acordou com um barulho comprido de pedra e viu dois velhos sentados no banco, muito dignos.','gir','o guarda pegou no sono']]],
['moeda',176,340,'a moeda',[['','Tiraram na moeda quem ficava do lado pesado. Parou de pé. Foram os dois.','pes','a moeda parou de pé']]]],
z:[['!gir','O guarda passou às duas e dez. Os dois disseram que estavam admirando. Foram embora com o macaco na sacola.','','o guarda passou às duas e dez']]},
{a:78,l:'estatua',h:'t',t:'Amadeu tem 78 anos e senta todo dia de frente para as costas do Barão. Diz que está guardando lugar.',o:[
['papel',90,326,'a pauta da Câmara',[['pro;rec;mos;pat','O vento jogou a pauta da Câmara no colo dele. Item 9: “Barão, posição do”. Amadeu foi, com {?rec:o recibo na mão|{?pro:a placa debaixo do braço|{?mos:a foto de 1952|um molde das patas, que hoje ficam nas costas do Barão}}}, e falou por três minutos. Tinha ensaiado sessenta anos.','cam','a pauta voou no colo dele'],['','Era um panfleto da farmácia. O Barão devia ter gostado.','','o panfleto voou']]],
['pombo',216,116,'o pombo',[['','O pombo pousou, olhou para um lado, olhou para o outro e foi embora sem se comprometer.','','o pombo se absteve']]]]}]
],f:[
{k:'m',se:'gir',ic:'🗿',n:'Viraram o Barão',t:'De manhã, o Barão olhava para a padaria. A cidade passou o dia sem notar. Só uma menina de oito anos disse que ele estava virado. Explicaram a ela que sempre foi assim. No banco, Amadeu e Valdir não deram um pio.',v:'fot pat rec var mos pro vis pes gir',u:'O cano era meu. Sem cano, sem Valdir. Anote aí, por favor.',p:'Ele precisa de alguém que discorde dele por cinquenta anos'},
{k:'d',se:'cam',ic:'📜',n:'Estava certo',t:'A Câmara votou, e Amadeu tinha razão. Desvirar o Barão custava caro, então puseram uma placa: “Esta estátua já olhou para o outro lado. Amadeu avisou.” {?var:Valdir foi à inauguração e discordou da vírgula.|Ele passa lá todo dia, dá bom-dia ao Barão e confere a vírgula.}',v:'fot pat rec mos pro cam',u:'Eu guardei a ata. A votação foi cinco a quatro. Um dos quatro era a farmácia.',p:'Junte uma prova, e deixe o vento cuidar da pauta'},
{k:'t',se:'',ic:'🪧',n:'Lá vem',t:'Nunca provou. {?jor:A nota do jornal continua na barbearia, emoldurada. |}{?var:Valdir ainda pergunta, todo domingo. No domingo em que não perguntou, Amadeu ligou para saber se estava tudo bem. |}Para ele parar de pedir, puseram na praça um banco virado para o outro lado. É o mais disputado. Quem senta ali procura o que o Amadeu via.',u:'Eu lembro da estátua virada para a padaria. Mas ninguém me chama para testemunha.',p:'Uma vida tendo razão sozinho'}]}
});

// ===== A REPARTIÇÃO: uma conversa por volta. [fala do Azar, [resposta, réplica], [resposta, réplica]]
X.CONV=[
['Bom dia. A mesa do lado é a minha. Se precisar de grampeador, o meu funciona.',['Você é o Azar?','Sou. Pode falar mais baixo? Toda vez que dizem o meu nome, alguém derruba um copo.'],['E o meu grampeador?','O seu funcionou uma vez, em 1987. Ainda falam disso no corredor.']],
['Fiz um levantamento. Cartas de agradecimento recebidas por este setor, desde a fundação: zero.',['Eu recebo muitas.','Eu sei. Vêm parar na minha mesa por engano. Eu repasso.'],['Eu agradeço.','Certo. Isso é novo. Vou precisar abrir uma pasta.']],
['Chegou uma reclamação. Um senhor diz que o pão dele sempre cai com a manteiga para baixo.',['E cai?','Metade das vezes. A outra metade ele não anota.'],['É serviço seu?','Pão é com a Gravidade, no térreo. Eu só garanto que o tapete seja novo.']],
['Passou aqui um colega do Destino. Disse que já estava tudo escrito.',['E estava?','Pedi para ver. Estava a lápis.'],['Não gosto dele.','Ninguém gosta. Mas ele sempre sabe onde tem vaga para estacionar.']],
['O gato preto veio de novo pedir emprego. Já expliquei que nunca houve essa vaga.',['E ele?','Dormiu na sua cadeira. Você sabe como eles são com você.'],['Contrata.','Contratei. Chama-se Sexta. Não faz nada, com muita pontualidade.']],
['Às vezes eu chego num lugar e você já está lá. Fico esperando na porta.',['Pode entrar.','Melhor não. Da última vez entramos juntos e a pessoa virou goleiro.'],['Eu nunca te vi.','Eu aceno. Você está sempre olhando para a pessoa.']]
];
X.CONVF=['Fechamos as seis fichas. Eu nunca tinha terminado um expediente com alguém. Em geral, quando eu chego, as pessoas saem.',['Amanhã tem mais?','Sempre tem. Todo mundo que nasce chega perguntando por você. Eu fico atrás, com a toalha.'],['Obrigado, colega.','Vou anotar a data. Foi numa sexta, naturalmente.']];
X.CONV7=['Caiu uma ficha atrás do arquivo. É de uma época mais adiante, e já está encerrada. Antes de abrir, repare na letra.',['De quem é?','Sua. Quer dizer, de quem você foi. Achei que ia querer ver deste lado.'],['Posso mexer?','Já aconteceu tudo. Só falta decidir por onde. Ninguém preencheu essa parte.']];

// ===== A SÉTIMA: uma vida sua, do cemitério do jogo. Tudo o que acontece nela já aconteceu; você só diz como. Não tocar é mérito.
X.S7={
nasce:'{n} nasceu em {y}{cid}. Na ficha, o campo “motivo” está em branco, e as páginas seguintes estão grudadas com café.',
antes:['Aos {i} anos, {n} está a um passo de uma coisa. A ficha só diz: “{m}”.','{y}. A próxima linha da ficha é “{m}”. Falta alguém começar.','{n} tem {i} anos e nenhuma ideia do que vem agora. Você tem. Está escrito: “{m}”.'],
sua:'Nesta linha, “{m}”, alguém escreveu na margem: “este é meu”. A letra é sua.',
o:{moeda:['a moeda','A moeda parou de pé. {n} resolveu que aquilo queria dizer alguma coisa.','a moeda parou de pé'],onibus:['o ônibus','O ônibus passou direto. {n} foi a pé e, no meio do caminho, mudou de ideia.','o ônibus passou direto'],telefone:['o número errado','Ligaram errado. {n} conversou assim mesmo e desligou com um plano.','ligaram errado'],vento:['o vento','O vento bateu a porta com a chave dentro. {n} ficou do lado de fora, com tempo para pensar.','o vento bateu a porta'],relogio:['o relógio','O relógio atrasou onze minutos. Era exatamente o que faltava.','o relógio atrasou'],lampada:['a lâmpada','A luz piscou duas vezes. {n} achou que era um sim.','a luz piscou'],cachorro:['o cachorro','O cachorro puxou para a outra rua. {n} foi atrás.','o cachorro mudou de rua']},
merito:['Você não encostou em nada. {n} foi lá e fez.','Ninguém empurrou. {n} chegou por conta própria, um pouco despentead{o}.','Nenhuma moeda, nenhum vento. Essa foi de {n}.'],
jaera:'Nem precisava encostar. Esse empurrão já estava dado fazia tempo.',
fim:'Última página, {y}. {n} viveu {i} anos e nunca soube que tinha alguém na sala.',
n:'A sua letra',p:'Destas linhas, {a}sorte e {b}mérito. Se perguntassem a {n}, {el} diria que foi tudo mérito. Você esteve na sala o tempo todo.',
u:['Eu também passei por essa vida. Mas dessas linhas eu não falo. Você lembra.','Tentei entrar três vezes. Em duas você já tinha trancado a porta.','Guardei esta ficha separada das outras. Não sei dizer por quê.']
};

// uma linha no diário de quem já foi a sorte
X.VIDA=['Uma moeda caiu do meu bolso e parou de pé na calçada. Fiquei um tempo sem coragem de pegar.','Perdi o ônibus por um segundo e, sem saber por quê, agradeci em voz alta.','Ligaram errado aqui em casa. Conversei dez minutos. Vai que.'];
})();
