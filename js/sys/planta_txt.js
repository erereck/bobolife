/* BoboLife — a planta (2 de 3): os textos. Prefixo fj_.
   c = { f filho, g gato, v vizinha, C cunhado ou visita, m quem regou, p quem levou a muda, d dono de antes, a idade em anos, o 'o'/'a' do jogador }; maiúscula na chave (F, G, V, M) = começo de frase */
'use strict';
(function(){
const B=window.B;
const X=B.sys.plantaTxt={};
// n nome · a artigo · ic · ag quanta água quer (0 a 1) · re quanto perde num ano sem ninguém · fr com quantos anos dá a primeira · v vaso em que chega · pr preço · so: só no Brasil · t menu · s de onde vem · ch ao chegar · gr a muda, décadas depois · tp temperamento
X.ESP={
  feijao:{n:'pé de feijão',a:'o',ic:'🫘',ag:0.5,re:13,fr:3,v:'copo',t:'Um feijão no algodão',s:'Do pacote da cozinha',ch:'Você escolheu o feijão com cara mais esperta. Ele foi para o algodão, e o resto da família dele, para a panela.',gr:'um pé de feijão encostado no teto',tp:['Devia durar um trimestre. Esqueceram de avisar o feijão.','O livro diz que feijão não faz tronco. O livro está em cima da mesa, e o tronco também.','É um feijão. As visitas perguntam duas vezes.']},
  abacateiro:{n:'abacateiro',a:'o',ic:'🥑',ag:0.55,re:10,fr:9,v:'copo',t:'O caroço do abacate de ontem',s:'Quatro palitos e um copo d’água',ch:'Você espetou quatro palitos no caroço e deixou no copo. Ele passou dois meses sem dar notícia, e então rachou.',gr:'um abacateiro que já passou pela claraboia',tp:['Não faz ideia do tamanho da sala.','Abacate mesmo, ele não promete.']},
  manjericao:{n:'manjericão',a:'o',ic:'🌿',ag:0.62,re:32,fr:2,v:'lata',t:'Um galho de manjericão',s:'Veio no maço da feira, vivo por engano',ch:'O galho criou raiz no copo em nove dias. Você plantou na lata, e ele já parecia arrependido.',gr:'o tataraneto do seu manjericão, em linha direta, ocupando a pia inteira',tp:['Está ótimo. Com manjericão, isso vale até quinta.','Desmaia às duas da tarde e levanta às seis.','Todo dia escolhe viver, e todo dia pensa bem antes.']},
  jiboia:{n:'jiboia',a:'a',ic:'🌱',ag:0.45,re:7,fr:5,v:'lata',t:'Um pedaço de jiboia',s:'Quem tem uma tem um pedaço para dar',ch:'Você pôs o galho na água e esqueceu. Era o que ela queria.',gr:'uma jiboia dando três voltas na sala',tp:['Já escolheu a próxima janela.','Cresce quando ninguém está olhando. Ontem não estava ali.']},
  espada:{n:'espada-de-são-jorge',a:'a',ic:'🗡️',ag:0.26,re:2,fr:6,v:'barro',pr:25,t:'Uma espada-de-são-jorge',s:'Para a porta da frente',ch:'Ela ficou do lado da porta. Desde então, um primo que vinha sempre não veio mais.',gr:'quarenta espadas-de-são-jorge em fila, até o portão',tp:['Não precisa de você. Aceita a sua presença.','Ninguém nunca viu uma sofrer.','Está igual a ontem. Está igual a sempre.']},
  samambaia:{n:'samambaia',a:'a',ic:'🪴',ag:0.8,re:19,fr:4,v:'balde',pr:45,t:'Uma samambaia',s:'Já chega ofendida',ch:'Ela perdeu trinta folhas do portão até a sala. A moça da loja tinha avisado que ela sente mudança.',gr:'uma samambaia do tamanho de um carro pequeno',tp:['Uma folha caiu. Ela fez questão que você visse.','Se passar alguém correndo, ela murcha até domingo.','Está linda, e sabe.']},
  pimenteira:{n:'pimenteira',a:'a',ic:'🌶️',ag:0.5,re:15,fr:2,v:'lata',pr:20,t:'Uma pimenteira',s:'Seca quando entra inveja, dizem',ch:'Ela foi para a janela da frente, onde dá para ver quem chega.',gr:'uma pimenteira carregada no meio da sala, vigiando a porta',tp:['Perdeu uma folha. Você está pensando em quem veio no domingo.','Está carregada, e tem gente evitando a varanda.']},
  jabuticabeira:{n:'jabuticabeira',a:'a',ic:'🌳',ag:0.66,re:8,fr:15,v:'barro',pr:60,so:1,t:'Uma muda de jabuticabeira',s:'Quinze anos até a primeira fruta',ch:'O homem do viveiro disse “quinze anos” e olhou para você de cima a baixo, fazendo a conta.',gr:'uma jabuticabeira dentro da sala, com um buraco no gesso só para ela',tp:['Não tem pressa nenhuma. Você é que olha o relógio.','Ainda não deu fruta. Também não disse que não ia dar.']},
  mandacaru:{n:'mandacaru',a:'o',ic:'🌵',ag:0.2,re:2,fr:8,v:'barro',pr:30,so:1,t:'Um mandacaru de um palmo',s:'Bebe pouco e fala menos',ch:'Ele chegou enrolado em jornal. Você descobriu os espinhos antes de terminar a manchete.',gr:'um mandacaru mais alto que a porta, com um chapéu em cima',tp:['Um gole por mês, e nada de abraço.','Está esperando a chuva. Pode ser a de qualquer ano.','Já furou três balões e um cunhado.']},
  orquidea:{n:'orquídea',a:'a',ic:'🌸',ag:0.34,re:12,fr:3,v:'louca',pr:55,t:'Uma orquídea',s:'Florida, por enquanto',ch:'As flores duraram até você decorar o nome dela. Desde então é um graveto com folhas.',gr:'catorze orquídeas na mesma janela, todas filhas da sua',tp:['Está morta ou está descansando. Só ela sabe.','Não encoste. Ela está quase, desde março.']}
};
// -- o que aconteceu no ano: serve para agora e para o álbum
X.ANO={
  '.':[()=>'Ninguém regou entre maio e agosto. Cresceu torto, na direção da janela.',()=>'Você prometeu regar na segunda. Foi um ano sem segunda-feira.',()=>'Cresceu dois centímetros, os dois para a esquerda.',()=>'Viveu do que respingou da pia.',()=>'Passou o ano servindo de apoio para o controle remoto.',()=>'O regador ficou cheio do lado do vaso, de janeiro a dezembro.',()=>'Entortou procurando sol e achou a luz da geladeira.',()=>'Choveu pela janela duas vezes. Foi o que teve.',()=>'Uma aranha fez casa entre dois galhos e não foi incomodada.',()=>'Um galho desse ano ainda aponta para a cozinha, de onde viria a água.'],
  r:[()=>'Bebeu bem. Uma visita perguntou se era de plástico.',()=>'Cresceu até encostar na cortina, e a cortina perdeu.',()=>'Apareceu em três fotos de família, sempre atrás de alguém.',()=>'Você regou toda quinta, antes do jantar.',()=>'Engrossou, e o barbante do começo arrebentou.',()=>'Água na medida e sol de manhã. Ano sem assunto.',()=>'Não caiu nenhuma folha. Você procurou embaixo.',()=>'Cresceu um palmo. Você passou um pano úmido em cada folha e perdeu o ônibus.'],
  o:[c=>`${c.M} regou e não contou para ninguém.`,c=>`Quem regou foi ${c.m}, com a água do macarrão, já fria.`,c=>`${c.M} virou o vaso de frente para a televisão.`,c=>`${c.M} deu água, adubo e opinião.`,c=>`${c.M} regou de touca de banho, às seis da manhã.`,c=>`${c.M} cuidou e deixou um bilhete no vaso: “bebi na terça”.`,c=>`Você achou que era chuva. Era ${c.m}.`,c=>`${c.M} disse que regou. Alguém regou.`],
  x:[()=>'Passou o mês de março dentro de um brejo particular.',()=>'Nasceu um cogumelo na terra. Ficou até o inverno.',()=>'Três regadas no mesmo dia: você, alguém e você de novo.',()=>'Você regou por dez minutos, por amor. As raízes pediram boia.',()=>'O pratinho transbordou, e o taco nunca mais foi o mesmo.'],
  s:[()=>'Você girou o vaso meia volta. O lado feio foi conhecer a rua.',()=>'Pegou sol nas costas pela primeira vez.',()=>'Endireitou em dois meses. Quem tinha se acostumado estranhou.'],
  p:[()=>'Você cortou um galho com a tesoura de frango.',()=>'Levou uma poda em agosto e respondeu em outubro, com sete brotos.',()=>'Cabelo curto o ano todo.',()=>'Voltou da poda com o dobro de folhas e alguma mágoa.'],
  v:[()=>'Mudou de vaso em cima de um jornal. A terra chegou até o corredor.',()=>'As raízes já davam duas voltas no vaso velho. Ganhou casa maior.',()=>'Vaso novo. O velho virou porta-guarda-chuva.'],
  m:[()=>'Foi na mudança no banco da frente, de cinto.',()=>'Casa nova, janela do outro lado. Passou o ano decidindo para onde crescer.',()=>'Viajou entre a geladeira e o colchão, e chegou com o formato dos dois.',()=>'Perdeu as folhas da frente no caminhão. Ganhou uma janela melhor.'],
  q:[()=>'Você viajou em janeiro. O sol ficou.',()=>'Você voltou de viagem com cor. As folhas também.'],
  g:[c=>`${c.G} comeu as pontas das folhas e olhou para você durante.`,c=>`${c.G} dormiu no vaso de junho a setembro. A planta cresceu em volta.`,c=>`${c.G} descobriu que terra é terra.`,c=>`Dá para achar pelo de ${c.g} entre as raízes.`],
  d:[c=>`${c.F} jogou bola na sala. Foi gol.`,c=>`${c.F} derrubou o vaso e disse que a planta tinha pulado.`,c=>`${c.F} apareceu com o vaso no colo, remendado com fita, e perguntou se doía.`],
  c:[c=>`Você estava pres${c.o}. ${c.M} levou uma folha na visita. Revistaram a folha.`,c=>`Cresceu sem você. ${c.M} media com fita e mandava o número por carta.`,()=>'Você não estava. O vaso ficou virado para a porta.'],
  e:[()=>'Você olhou a Terra de longe e tentou achar a janela.',()=>'Ninguém regou, por motivo de órbita.'],
  b:[()=>'Pulgão. Foram sete mil, segundo você.',()=>'Deu cochonilha. Você limpou folha por folha, com algodão e o rádio ligado.'],
  l:[()=>'Nesse ano ninguém lembrou de planta nenhuma.',()=>'A casa encheu de gente, de travessa e de flor cortada. O vaso ficou atrás da porta.',()=>'Perdeu metade das folhas em um mês. As outras ficaram.'],
  u:[c=>`Um pedaço foi embora num copo d’água, com ${c.p}.`,c=>`Perdeu um galho, que foi morar com ${c.p}.`],
  h:[c=>`Era de ${c.d}. Ficou com você, com a terra e tudo.`],
  a:[c=>`${c.V} regou nas férias. Com a mangueira.`,c=>`${c.V} pôs água, borra de café e casca de ovo. Virou quase um almoço.`,c=>`${c.V} ficou com a chave e com a ideia de que planta bebe igual a cavalo.`],
  k:[c=>`${c.C} disse que aquilo já tinha morrido. Abriu folha na mesma semana.`,c=>`${c.C} levou o vaso até o lixo e voltou do portão com ele na mão. Tinha um broto.`],
  t:[()=>'O vento entrou, derrubou o vaso e saiu.',()=>'Ventania de setembro. Ficou com a inclinação.']
};
// só para planta nascida da 17 em diante: o álbum das antigas não muda. s.l2 (1 a 3) diz de onde cada vida começa a ler
X.ANO2={
  s:[()=>'Passou o ano de costas para a sala, olhando a rua.',()=>'Você mudou o vaso de janela. Levou um mês para confiar na nova.',()=>'Meia volta em março. Um galho não quis ir junto.'],
  p:[()=>'Três pessoas disseram que era a lua errada. Rebrotou na seguinte.',()=>'Você cortou um galho e pediu desculpa em voz alta. Alguém ouviu.'],
  v:[()=>'O vaso novo veio com o preço embaixo. Ainda está lá.',()=>'Trocou de vaso num domingo. A colher da terra voltou para a gaveta, e ninguém ficou sabendo.',()=>'Casa nova, com furo embaixo. O chão descobriu primeiro.'],
  u:[c=>`${c.P} pediu um pedaço. Levou o pedaço bonito.`,c=>`Um broto trocou de endereço com ${c.p}.`]
};
X.LUTO2=['A vela ficou do lado do vaso. Cresceu para o lado da vela.','Não se sabe quem regou em junho. Alguém regou.'];
X.NADA2=['Perguntaram como foi o seu ano. Você disse “passou”.','Desse ano sobrou um recibo de chaveiro.','Nesse ano você perdeu um guarda-chuva e achou outro.'];
X.SEQ=n=>(n===2?'Segundo ano sem ninguém com água. Soltou folha só de um lado.':n===3?'Terceiro ano seguido. Já não contava com você.':`${n} anos sem regador. Aprendeu a beber do ar.`);
X.LUTOBOM=['Foi o ano em que você mais regou. Era uma coisa para fazer com as mãos.','Todo dia às seis alguém punha água. Era você.'];
X.PRIMEIRA={
  feijao:()=>'Primeira vagem. Cinco feijões. Estão numa caixinha de aliança.',jabuticabeira:c=>`A primeira jabuticaba, depois de ${c.a} anos. Uma só. Cortaram em quatro.`,abacateiro:c=>`Primeiro abacate, ${c.a} anos depois do caroço. Você mandou foto para quem riu dos palitos.`,manjericao:()=>'Primeira flor. Quem entende de manjericão ficou em silêncio.',pimenteira:()=>'Primeira pimenta. Você mordeu para saber. Soube.',
  samambaia:()=>'Encostou no chão pela primeira vez e gostou.',espada:()=>'Nasceu uma espada nova bem no meio, já com cara de brava.',jiboia:()=>'Chegou à janela, olhou para os dois lados e continuou.',mandacaru:()=>'Primeira flor: abriu de noite, sem avisar, e de manhã era história.',orquidea:()=>'A primeira flor desde a loja. Você tinha certeza de que era um graveto.'
};
X.FLOR={
  feijao:['Deu vagem. Rendeu meia concha, e todo mundo provou em silêncio.','Colheita: quarenta e um grãos. Você contou duas vezes.','Deu feijão de novo. Você guardou um no bolso do casaco.'],jabuticabeira:['Carregou o tronco inteiro numa noite. De manhã tinha gente no portão que você não conhecia.','Jabuticaba até o chão. Quem subiu para colher desceu sem nenhuma e com a boca roxa.'],abacateiro:['Deu um abacate. Um. Foi fotografado de três lados.','Caiu um abacate na cabeça de uma visita que já estava de saída fazia uma hora.'],manjericao:['Floriu, o que no caso dele é carta de despedida.','Floriu. Você fez molho às pressas.'],pimenteira:['Deu pimenta. Alguém disse que não ardia. Ardia.','A pimenta desse ano está num vidro, e ninguém abre.'],
  samambaia:['Encheu tanto que passou a ocupar a cadeira do lado.','Uma visita elogiou por vinte minutos. Ela ficou insuportável até junho.'],espada:['Floriu, o que quase ninguém viu na vida. Foi numa quarta, e só você estava em casa.'],jiboia:['Achou uma fresta e foi conhecer o cômodo do lado.','Alcançou o lustre. Ninguém troca mais aquela lâmpada.'],mandacaru:['Abriu uma flor às nove da noite e fechou antes do café. Você viu.','Deu flor. A vizinhança recolheu a roupa: vai chover.'],orquidea:['Floriu depois de meses fingindo que era um graveto.','Sete flores. Você parou de chamar de graveto e pediu desculpa.']
};
// -- o mesmo ano, na sua vida: [regra no momento guardado, ano bom da planta, ano ruim da planta]
X.PAR=[
  [/faleceu|partiu$/,X.LUTOBOM,['Nesse ano ninguém lembrou de planta nenhuma.','O anel quase não aparece. A casa também andava com a luz apagada.']],
  [/^Casou-se|^Casamento/,['Ganhou um laço na festa e ficou com ele até o Natal.','Foi ao casamento como enfeite de mesa e voltou com um bem-casado na terra.'],['Do noivado até a lua de mel, ninguém lembrou do vaso. Aparece no fundo de uma foto, caindo.']],
  [/^Divorciou|^Separou/,['Cresceu no espaço do sofá que foi embora.'],['Na partilha ninguém pediu o vaso. Ficou com você porque estava atrás da porta.']],
  [/^Nasceu? (?!em |a turma)|^Teve (um|uma|gêm)|^Adotou /,['Água às três da manhã, várias vezes. A casa estava acordada mesmo.'],['Ninguém dormia, ninguém regava. O regador foi parar no banho.']],
  [/^(Se )?[Ff]ormou|^Passou n/,['Ouviu a matéria inteira em voz alta e cresceu assim mesmo.'],['Ficou atrás da pilha de apostilas até a última prova.']],
  [/CAMPE|^Campe|^Ganhou (?:o |a |na |no |medalha|R\$)|^Venceu|^Eleit|^Reeleit/,['Cresceu tanto que o troféu foi para a prateleira de baixo.'],['Festa na sala, espumante no vaso. Levou meses para esquecer.']],
  [/^Herdou|milion|Mega/,['Adubo importado. Cresceu pedindo mais.'],['Teve dinheiro para tudo e ninguém comprou um regador.']],
  [/^Foi demitid|^Demitid|^Aposentou/,['Com você em casa o dia inteiro, cresceu o dobro.'],['Vocês passaram o ano olhando a mesma janela.']]
];
X.NADA=['Você não guardou nada desse ano.','No seu diário, nada. Aqui está marcado.','Um ano que só a planta anotou.','Você disse que foi um ano normal.','Nenhuma foto desse ano, nem sua nem dela.','O seu diário pulou esse ano. Planta não consegue pular.'];
X.CRIANCA=['Você estava na escola, e é tudo o que se sabe.','Você tinha um dente mole e pouca opinião.','Você passou o ano com o joelho ralado.'];
// -- os gestos
X.REGA={
  bom:['Foi a conta certa. Uma folha se mexeu, e não tinha vento.','Parou na hora. O pratinho ficou seco.','Água boa. O cheiro de terra foi até o corredor.','Você acertou a medida e olhou em volta, para ver se alguém tinha visto.'],
  pouco:['Molhou a poeira. Ela agradeceu a intenção.','A terra bebeu tudo antes de chegar à raiz.'],
  muito:['Transbordou. O pratinho virou lago, e já tem um mosquito interessado.','Você se empolgou. A terra está fazendo barulho.','Era sede de um copo. Você deu o balde.']
};
X.SOL={bom:['Meia volta. O lado torto ficou de costas para a janela e vai ter que se explicar.','Você girou o vaso. As folhas levaram três dias para reparar.','Agora o sol bate do lado que nunca tinha visto a rua.'],nada:['Você deu a volta inteira e parou no mesmo lugar. A planta ficou tonta.']};
X.PODA={torto:['Você cortou o galho torto. O desenho ficou mais limpo. O tronco continua sabendo.','Lá se foi um ano ruim, com três folhas na ponta.'],bom:['Você cortou um galho que não tinha feito nada.','Era um bom galho. Vão nascer dois no lugar, para discutir.'],seca:['Você tirou só as folhas secas e pôs no bolso, sem saber por quê.'],cedo:['Ainda não tem o que cortar. Você guardou a tesoura e disfarçou.']};
X.VASO={bom:['Saiu inteira, com a terra no formato do vaso velho.','Você puxou devagar, prendendo a respiração. Os dois sobreviveram.','Coube. Sobrou terra no chão, na pia e no seu cabelo.'],ruim:['Foi num puxão só. Umas raízes ficaram no vaso velho, segurando.','Fez um barulho de meia rasgando. Vai ficar emburrada até a primavera.']};
X.NVASO={copo:'Copinho',lata:'Lata de óleo',balde:'Balde',penico:'Penico da família',barro:'Barro',louca:'Louça azul'};
X.JAFOI=['Por este ano, chega. Ela também quer ficar sem ninguém olhando.','Este ano já foi. O resto é com o sol.','Agora é com ela.'];
X.SEDE=['A terra está dura.','Ela está inclinada na direção da pia.','As folhas de baixo já desistiram.'];
// -- idas e vindas
X.MUDANCA=['O caminhão está na porta e ainda cabe um vaso, se alguém levar no colo.','Tudo encaixotado, menos o vaso. Os homens da mudança estão esperando você decidir.'];
X.LEVAR=['Foi no seu colo, com o cinto passando pelos dois.','Você levou no banco da frente. Quem ia ali foi atrás, com o micro-ondas.'];
X.VOLTOU=c=>`🪴 ${c.n} voltou para você, com um bilhete colado no vaso: “quarta e sábado, pouca água”. A letra é ${c.d}.`;
X.DAR=[c=>`Você deu uma muda para ${c.p}, num copo de requeijão. “É só não esquecer”, você disse. ${c.P} riu primeiro.`,c=>`${c.P} levou o galho em papel molhado, de pé no ônibus, segurando como quem segura um passarinho.`,c=>`Você escreveu o ano num palito e fincou na terra. ${c.P} prometeu mandar foto. Mandou uma.`, c=>`${c.P} perguntou quanto tempo dura. Você disse “depende”, e vocês olharam para o vaso.`, c=>`Você deu um galho para ${c.p}, embrulhado no jornal de ontem. ${c.P} leu a notícia antes de plantar.`];
X.DAREX=[c=>`Você deu uma muda para ${c.p}. Foi a partilha mais tranquila que vocês já fizeram.`];
X.DARCRI=[c=>`${c.P} levou a muda para o quarto e deu boa-noite para ela. Pediu para você não regar, que agora é assunto de lá.`];
X.HERANCA=[c=>`🪴 Ninguém brigou pelo vaso. ${c.N} tem ${c.a}, era de ${c.d}, e agora está na sua janela, estranhando a luz.`,c=>`🪴 Na casa de ${c.d} já não tinha móvel nenhum. Tinha ${c.nu}, de ${c.a}, e um copo d’água do lado. Você levou no colo.`];
X.MORTE={
  feijao:c=>[`O pé de feijão morreu com ${c.a}. Para um feijão, é idade de lenda.`,`O pé de feijão morreu com ${c.a}. Os irmãos dele tinham ido para a panela na primeira semana.`,`O pé de feijão secou aos ${c.a}, de pé, encostado no palito. Ninguém percebeu na segunda. Na quinta, todo mundo.`,`Com ${c.a}, o pé de feijão se deitou no vaso. Sobraram três feijões. Você não cozinhou nenhum.`][(c.sd||0)%4],jabuticabeira:c=>(c.antes>0?`A jabuticabeira morreu com ${c.a}. Falta${c.antes === 1 ? 'va' : 'vam'} ${B.anos(c.antes)} para a primeira fruta.`:`A jabuticabeira morreu com ${c.a}. As últimas ficaram num pote no congelador, e ninguém abre.`),abacateiro:c=>`O abacateiro morreu com ${c.a}, sem nunca ter entendido o tamanho da sala.`,manjericao:()=>'O manjericão morreu. Ninguém fez nada de errado. Ele é assim.',pimenteira:()=>'A pimenteira secou numa semana de muita visita. Você tem uma lista.',
  samambaia:()=>'A samambaia morreu como viveu: caindo em cima do sofá.',espada:()=>'Você conseguiu matar uma espada-de-são-jorge. Duas pessoas pediram para ver.',jiboia:()=>'A jiboia secou da ponta para o vaso. A notícia levou três meses para chegar à raiz.',mandacaru:()=>'O mandacaru morreu de excesso de carinho, que no caso dele é água.',orquidea:()=>'A orquídea morreu, ou está fingindo. Depois de catorze meses, você ficou com a primeira opção.'
};
X.ENTERRO=[()=>'O enterro foi no balde, às sete da noite. Compareceram você e a vassoura.',()=>'Foi para o balde com terra e tudo. Você ficou um minuto em silêncio, até lembrar do arroz no fogo.',c=>(c.g?`${c.G} chegou antes e deitou no balde. A cerimônia ficou para depois do jantar.`:''),c=>(c.m?`${c.M} perguntou se podia usar o vaso. Você disse que era cedo para falar disso.`:''),()=>'Você enterrou no balde e pôs o palito com o ano em cima. Três semanas depois nasceu um tomate, que não tem nada a ver com a história.'];
// -- a escola, na segunda-feira
X.COPO={
  esc:[['O copinho do feijão','A professora deu a cada um um copinho, um algodão e um feijão. São vinte e oito no parapeito, e o seu está com o nome escrito errado. “Na segunda a gente vê quem nasceu.”'],['Trinta copinhos','A professora escreveu FEIJÃO no quadro e passou uma caixa de ovos. Cada buraco tinha um. O seu veio com uma mancha em forma de vaca.'],['O feijão da sala','Cada um ganhou um feijão, um algodão e uma responsabilidade. O menino do lado comeu a dele.']],
  avo:[['Um feijão na mão',c=>`${c.Q} pôs um feijão na sua mão, fechou os seus dedos por cima e trouxe um algodão molhado. Você perguntou quanto tempo demora. “Até segunda”, disse, com cara de quem já viu muita segunda.`],['A lata de feijão',c=>`${c.Q} estava catando feijão na mesa e parou num. “Esse aqui não quer ir para a panela.” Pôs num copinho e empurrou para o seu lado.`]],
  casa:[['O feijão que caiu','Um feijão caiu do saco, rolou até o pé da pia e parou olhando para você. Tem algodão na gaveta e um copinho limpo. O resto dos feijões não precisa saber.'],['Um a menos na panela','A panela já estava no fogo quando você achou um feijão no bolso. Ninguém sabe como. Ele parecia aliviado.']],
  o:['Pôr no sol e não mexer','Regar toda vez que passar','Dar boa-noite para ele'],
  vivo:['Na segunda, os outros copinhos tinham cheiro de pano molhado. No seu havia uma coisa verde de dois centímetros, muito metida.','Nasceu no domingo, sem ninguém olhando. Na segunda já estava empurrando o algodão com a cabeça.','Na segunda ele tinha dois braços abertos e o caroço ainda na testa. Você levou para casa no colo, andando devagar.'],
  morto:['Na segunda, o algodão era uma sopa e o feijão boiava de barriga para cima. Disseram que acontece. Acontece com quase todos.','Na segunda não tinha acontecido nada. Na terça, também não. Na quarta, o copinho foi lavado e virou copinho.','Ele não acordou na segunda. O enterro foi no lixo da cozinha, com o algodão por cima.']
};
// -- a muda que voltou, e o galho que caiu
X.VOLTA={
  casa:['Aquilo ali é seu',c=>`Você foi à casa ${c.dp} devolver uma travessa e deu de cara com ${c.gr}. No vaso, um palito com a sua letra: “${c.y}”.`,c=>`Na sala ${c.dp}, atrás da cortina, tinha ${c.gr}. Você reconheceu o vaso antes da planta. Era o seu balde de praia.`,c=>`${c.gr} ocupava a varanda ${c.dp} inteira. A cadeira tinha mudado para o corredor. A muda era de ${c.y}, e era sua.`],
  ex:['Na janela de quem foi seu',c=>`Você passou na rua ${c.dp} e precisou olhar duas vezes: ${c.gr}. É a muda que você deu em ${c.y}. ${c.sua?'A sua não ficou desse tamanho.':'A sua morreu faz tempo.'}`],
  fam:['A casa está sendo esvaziada',c=>`A família ${c.dp} está desmontando a casa e ninguém sabe o que fazer com ${c.gr}. Ligaram porque no vaso tem um palito: “presente de ${c.eu}, ${c.y}”.`],
  conta:[c=>`“${c.y}?”, disse ${c.p}. Foi até o vaso, conferiu o palito e pôs mais água do que precisava.`,c=>`${c.P} contou que quase jogou fora no terceiro ano. “Aí ela percebeu e cresceu.”`],
  maior:[c=>`Você disse que a sua está maior. ${c.P} olhou para o teto, onde a dela encosta, e perguntou se você queria café.`],
  palito:'O palito ainda tinha terra na ponta. Você pôs na gaveta, com as pilhas.',
  pede:[c=>`${c.P} cortou um galho sem pensar duas vezes e pôs num copo de requeijão. Era o mesmo copo.`],
  fica:[c=>`Vieram três pessoas e um carrinho de feira. ${c.N} entrou na sua casa de lado, com ${c.a} e sem pedir licença.`],acha:['Você ligou para seis pessoas. A sétima tinha um quintal e chegou em vinte minutos, com medo de você mudar de ideia.']
};
X.CORTE={
  arv:['O galho mais velho',c=>`Numa noite sem vento caiu o galho mais grosso ${c.dn}. Era do começo. O corte ficou limpo, com os anéis todos à mostra, e você foi buscar os óculos.`],
  cau:['O que tinha no fundo do vaso',c=>`Você foi trocar a terra ${c.dn} e o caule saiu inteiro: ${c.a} enrolados no fundo do vaso. Você esticou em cima da mesa e foi buscar os óculos.`],
  conta:['Você passou uma lixa fina e começou pelo meio.','Você limpou com um pano úmido, puxou a cadeira e começou pelo começo.'],junto:c=>`${c.p} sentou do lado e foi pondo o dedo nos anos. Em alguns, parou mais tempo.`,nao:['Você pôs na estante, do lado da televisão. Quem chega pergunta se é queijo.','Você guardou na gaveta das coisas que ainda vão servir.']
};
X.CONVITE=[()=>'🫘 Caiu um feijão atrás da pia faz uns dias. Hoje ele tinha um rabinho verde.',G=>(G.me.age>=12?'🥑 O caroço do abacate de ontem está na pia, inteiro. Tem quatro palitos de dente do lado, e não foi você.':''),G=>(G.me.age>=18?'🪴 Tem um pires no chão da sala, uma mancha de sol bem em cima e nada no meio.':''),G=>(G.me.age>=25?'🌱 Deixaram na sua porta um galho num copo d’água. O bilhete só dizia “pega fácil”.':'')];
})();
