/* BoboLife — A foto de todo ano (2 de 3): os textos (prefixo oh_).
   {Q} {q} quem fez a careta ("Seu tio Nelson" / "seu tio Nelson") · {V} {v} o vizinho ou a segunda pessoa · {B} o bicho · {F} quem fotografa · {S} sobrenome · {H} a hora do relógio parado · {n} quantas pessoas · {y} o ano
   [o|a] gênero de {Q} · <o|a> gênero de {V} · «o|a» gênero de quem joga · (o|a)B gênero do bicho */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = B.sys.fotoTxt = {};

// ---------- a desculpa do dia: [nome da foto, quem grita] ----------
X.OC = {
  dom: [['Domingo depois do almoço', 'O domingo da lasanha', 'A tarde da sobremesa que não firmou', 'O domingo do tio que só ia passar'], ['O almoço acabou e ninguém conseguiu levantar. É a hora.', 'Alguém achou a câmera procurando o abridor de latas.', 'Está todo mundo aqui e ninguém está brigado. Corre.']],
  vis: [['A visita que virou jantar', 'O café de cinco horas', 'O dia em que todo mundo coube'], ['Todo mundo de casaco na mão desde as seis. Uma foto e pronto.', 'A visita já se despediu quatro vezes. Dá tempo.']],
  nat: [['Natal', 'O Natal do pavê', 'O Natal em que o peru chegou', 'Natal, antes da louça'], ['Antes que alguém abra o presente errado: foto!', 'A ceia ainda está bonita e as pessoas também. Agora.', 'Faltam dez minutos para a uva-passa virar assunto.']],
  ani: [['Aniversário', 'O aniversário do bolo torto', 'Parabéns, e chega de vela', 'A festa que era surpresa'], ['O bolo não aguenta mais dez minutos em pé. Foto!', 'Já cantaram parabéns nos dois tons. Todo mundo no sofá.']],
  mud: [['O dia da mudança', 'Primeira noite na casa nova', 'As caixas e nós'], ['O sofá foi a primeira coisa a entrar. Ele passou por pouco.', 'Ninguém acha os pratos, mas a câmera estava por cima.']],
  jog: [['Final do campeonato', 'O jogo que foi para os pênaltis', 'O intervalo da final'], ['É intervalo. Quinze minutos, e o tio já gastou seis no banheiro.', 'Ninguém troca de lugar: está dando sorte.']],
  chu: [['A tarde da goteira', 'O feriado que choveu', 'O dia em que ninguém foi à praia'], ['Ia ser na praia. Vai ser no sofá, com balde.', 'Chove desde quinta. Já jogaram tudo o que tinha para jogar.']],
  jun: [['São João na sala', 'A quadrilha que não saiu', 'A noite da canjica'], ['A fogueira apagou, o bigode de carvão ainda não.', 'Todo mundo de xadrez. Inclusive o sofá, dependendo do ano.']],
  cas: [['O casamento', 'Depois da festa, sem sapato', 'O dia do sim'], ['O fotógrafo de verdade já foi embora. Falta esta.', 'Metade do arroz ainda está no cabelo. Rápido.']],
  obr: [['A reforma', 'A parede de duas cores', 'O ano da obra'], ['O pintor disse que volta amanhã. Disse isso em março.', 'Ninguém encosta na parede da esquerda.']],
  cal: [['O dia mais quente do ano', 'Quarenta graus e um ventilador', 'A tarde do ventilador'], ['O ventilador só alcança três. Os outros sorriem de raiva.', 'Está quente demais para brigar. Aproveita.']],
  nen: [['A primeira foto de {N}', '{N} chegou', 'Prazer, {N}'], ['Tem gente nova no sofá e ela dorme em dois minutos.', 'Alguém segura a cabeça de {N}. A cabeça, gente.']],
  sau: [['O primeiro sofá sem {N}', 'O ano em que faltou {N}', 'O lugar de {N}'], ['Ninguém disse para deixar o lugar vago. Ninguém sentou.', 'Quase não teve foto. Foi por isso que teve.', 'Alguém arrumou a almofada do lugar de {N} antes de chamar os outros.']],
  luz: [['A noite sem luz', 'O apagão', 'O dia em que o disjuntor cansou'], ['Acabou a luz, acabou a bateria de todo mundo, sobrou conversar.', 'Voltou a luz. Rápido, antes que cada um vá para um cômodo.']],
  so: [['Só eu', 'Eu e o sofá', 'Casa cheia de mim'], ['Uma pilha de livros, o automático e dez segundos para sentar.', 'O sofá é inteiro seu. A câmera não julga.']],
  neto: [['A mesma pose', 'De novo, do mesmo jeito', 'Sessenta anos depois'], ['{N} achou a foto antiga e quer igual. Igual mesmo.', '{N} já sentou no lugar certo e está imitando você.']]
};
X.GRITO = ['Olha a foto!', 'Junta mais!', 'Olha o passarinho!', 'Quem piscar lava a louça!', 'Encolhe a barriga!', 'Todo mundo aqui!', 'Ninguém respira!', 'Digam “boleto”!', 'Olhem para mim, não para a tela!', 'Quem está fazendo careta?', 'Mais para lá. Para o outro lá.', 'Sorriso de quem dormiu bem!'];
X.TRES = [['Um…', 'Dois…', 'Dois e meio…', 'Já!'], ['Três…', 'Dois…', 'Um…', 'Vai!'], ['Preparar…', 'Encolher…', 'Sorrir…', 'Isso!'], ['Calma…', 'Calma…', 'Agora!', 'Agora, gente!']];
X.DEPOIS = ['Pode respirar? Pode.', 'Espera, saiu? Não saiu.', 'Ninguém levanta ainda.', 'Eu pisquei, faz de novo.', 'Minha perna dormiu.', 'Falta muito?', 'Quem está empurrando?', 'O feijão!'];
X.AUTO = ['O dedo escorregou.', 'A câmera cansou de esperar e bateu sozinha.', 'Alguém sentou no controle.'];
X.POSE = ['O filme só tem uma pose. O que sair, fica.', 'Resta uma pose. Ninguém vai comprar outro filme.', 'É uma só: a bateria está em 1%.', 'Uma foto. O resto do cartão está cheio de prato de comida.'];

// ---------- as legendas: o que deu errado ----------
X.L = {
  p: ['{Q} piscou. Na próxima, vai piscar também.', '{Q} jura que estava de olho aberto e pede para ver o negativo.', 'Faltavam dois segundos e {q} resolveu descansar os olhos.', '{Q} ficou de olho aberto a tarde inteira, menos aqui.', '{Q} diz que a culpa é do flash. Não tinha flash.', 'Uma piscada de {q}, guardada para sempre no corredor.', '{Q} nem piscou, segundo {q}.', 'Seis minutos de pose e {q} piscou no sétimo.'],
  m: ['{Q} saiu com um olho em cada fuso.', 'Um olho de {q} abriu. O outro pediu mais cinco minutos.', '{Q} parece saber um segredo. Era cisco.', 'Meia piscada de {q}. Ninguém sabe para quem.'],
  e: ['{Q} olhou para o lado: alguém disse que tinha sobrado pudim.', '{Q} ouviu a própria chaleira.', 'O que {q} viu à esquerda, a foto não mostra.', '{Q} estava conferindo se os outros estavam olhando para a frente.', 'Todos olham para a câmera. {Q} olha para quem não olha.'],
  d: ['{Q} achou que a câmera era o vaso.', '{Q} olhou para o lado certo da foto errada.', 'Alguém abriu a geladeira. Só {q} percebeu.', '{Q} posou lindamente para a parede.', '{Q} foi ver se vinha mais alguém. Não vinha.'],
  c: ['{Q} viu a mancha do teto bem na hora.', 'Tinha uma lagartixa. Só {q} viu, e saiu na foto vendo.', '{Q} descobriu que o ventilador está torto.', '{Q} olhou para cima e nunca explicou.'],
  b: ['{Q} estava no meio de uma história. Continua até hoje.', '{Q} dizia: “ninguém fala nada agora”.', '{Q} saiu perguntando se já tinha saído.', 'Dá para ler os lábios de {q}: “o arroz”.', '{Q} contava como era a foto do outro ano.', '{Q} explicava como se tira uma foto.'],
  j: ['O bocejo de {q} pegou mais três pessoas depois da foto.', '“Não estou com sono”, disse {q} logo depois desta foto.', 'Dá para contar as obturações de {q}. Uma tia contou.', '{Q} esperou a foto acordad[o|a] até ela acontecer.'],
  s: ['{Q} espirrou. Metade da primeira fila também aparece reagindo, na foto que ninguém tirou.', 'Saúde, {q}.', 'O espirro de {q} foi pontual como poucas coisas nesta família.', 'Mandaram dizer xis. {Q} disse atchim.'],
  l: ['{Q} pôs a língua para fora no único segundo que importava.', 'Pediram seriedade a {q}. Está aí.', 'A língua de {q} vai ser vista por netos.', '{Q} achou que era a de teste. Não tinha de teste.'],
  g: ['Só {q} sabe do que estava rindo, e não consegue contar sem rir.', '{Q} riu tanto que o sofá aparece um pouco tremido.', 'A piada era velha. {Q} riu como se fosse nova.', '{Q} ri. {V} contou a piada e está se achando.', 'Alguém falou “boleto” e {q} caiu na risada.'],
  h: ['{Q} foi arrumar o cabelo. O cabelo ficou ótimo, ninguém viu.', '{Q} não gosta de foto. A foto entendeu.', 'De {q}, temos a mão.', '{Q} tapou o rosto e depois reclamou que não apareceu.'],
  t: ['{Q} respondia “já vou” para alguém que está na foto.', '{Q} leu a mensagem do grupo da família, sentad[o|a] no meio da família.', '{Q} só foi ver a hora.', 'O celular de {q} saiu ótimo.', '{Q} estava pesquisando como sair bem em foto.'],
  x: ['{V} só descobriu o chifrinho em casa.', '{Q} fez chifrinho em {v}. É a única coisa que deu certo na foto.', '{V} acha até hoje que aquilo era um abraço de {q}.', 'Dois dedos de {q}, séculos de assunto para {v}.', '{V} sorriu com gosto. Coitad<o|a>.'],
  v: ['{Q} saiu de costas. A nuca nunca tinha aparecido tanto.', '{Q} foi ver quem chamou. Era {F}, da câmera.', 'De costas, {q} está muito bem.', '{Q} virou para mandar os outros olharem para a frente.'],
  w: ['{Q} não parou quiet[o|a] nem um centésimo.', 'Aquele borrão é {q}. Está parecid[o|a].', '{Q} saiu em três lugares ao mesmo tempo, o que explica muita coisa.', '{Q} chegou correndo e a foto mostra a corrida.'],
  o: ['{Q} estava só provando.', 'Faltava uma coxinha na conta. Achamos.', '{Q} não largou a coxinha nem para a posteridade.', 'Disseram “sorria”. {Q} disse “mmf”.'],
  n: ['O dedo de {q} tem álibi para todas as outras fotos.', '{Q} achou que ninguém estava olhando. Estavam {n} e uma câmera.', 'Esta é a foto que vai passar no casamento de {q}.', '{Q} procurava alguma coisa e não era a câmera.'],
  r: ['{Q} ensaiou o biquinho no espelho do corredor. Dá para notar.', '{Q} posou para outra foto, de outra família, mais rica.', 'O biquinho de {q} durou o ano inteiro.'],
  z: ['{Q} dormiu entre o “dois” e o “três”.', 'Ninguém teve coragem de acordar {q}. Só de fotografar.', '{Q} chegou, sentou, dormiu, almoçou e foi embora. A foto é da terceira parte.', '{Q} estava só descansando a vista, há quarenta minutos.'],
  k: ['{Q} queria o lugar da ponta.', '{Q} chorava porque a foto ia demorar. Demorou por isso.', 'Prometeram sorvete para {q} parar. A foto saiu antes do sorvete.', '{Q} não queria foto. Agora não quer que apaguem.'],
  f: ['De {q}, saiu metade. A outra metade ficou no corredor.', '{Q} disse “eu caibo”.', 'Meio {q} já é bastante.', '{Q} chegou na beirada do sofá e na beirada da foto.', '{Q} foi cortad[o|a], mas o braço agradece o convite.'],
  q: ['{Q} estava de mal com {v}. Fizeram as pazes no pudim.', '{Q} está assim porque mandaram trocar a camisa.', '{Q} garante que essa é a cara feliz.', 'Pediram um sorriso a {q}. Está em análise.']
};
X.EU = {
  p: ['Você piscou. Vai ouvir isso em todos os almoços.', 'Todo mundo de olho aberto, menos você, que mandou todo mundo abrir o olho.', 'Você esperou o momento certo e fechou os olhos nele.'],
  m: ['Você saiu com um olho aberto e outro em casa.', 'Um olho seu ficou para a foto. O outro já tinha ido lanchar.', 'Meia piscada sua, inteira para sempre.'],
  e: ['Você olhou para o lado. Era o bolo.', 'Você saiu conferindo os outros.', 'Você foi ver se alguém estava olhando para você. Não estava.', 'Você olhou para quem ia piscar. Ninguém piscou.'], d: ['Você posou para o lugar onde a câmera estava antes.', 'Alguém chamou você. Ninguém chamou você.', 'Você jurava que a câmera era a outra. Não tinha outra.', 'Você olhou para a cozinha no segundo em que a cozinha não importava.'], c: ['Você olhou para a lâmpada. Passou a tarde vendo a lâmpada.', 'Você viu uma mancha no teto. Hoje ela é mais famosa que a foto.', 'Você estava lembrando se tinha fechado o registro.'],
  b: ['Você saiu falando “espera”.', 'Você estava explicando para todo mundo como não sair de boca aberta.', 'Você estava dizendo que não estava pronto. A boca aberta concorda.'.replace('pronto', '«pronto|pronta»')], j: ['O seu bocejo ficou maior que você.', 'Você estava ótimo até as três da tarde.'.replace('ótimo', '«ótimo|ótima»')],
  s: ['Você espirrou. A foto tem até som.', 'Dizem que a alma sai no espirro. A sua saiu na foto.'], l: ['Você mostrou a língua para seus futuros netos.', 'A ideia da língua foi sua. Defenda.'],
  g: ['Você riu de verdade. Olha só como fica.', 'Você não lembra mais da piada. A foto lembra que era boa.'], h: ['Você foi coçar o olho. Ficou parecendo vergonha.', 'De você, temos a mão.'],
  t: ['Você só foi ver a hora. Eram dez para a foto.', 'Você saiu de cabeça baixa, em respeito à bateria.', 'Você saiu lendo uma mensagem que não lembra de quem era.'], x: ['O chifrinho em {v} foi seu. Há prova.', 'Você fez chifrinho em {v}, que sorri sem saber.'],
  v: ['Você virou para ver quem ria. Riam de você.', 'De costas você é a cara da família.'], w: ['Você é aquele borrão. Todo mundo reconhece.', 'Você tentou chegar a tempo. A foto mostra o quanto.'],
  o: ['Você e a coxinha saíram bem.', 'A coxinha era a última. Agora todo mundo sabe quem foi.'], n: ['Você tem uma explicação para o dedo. Ninguém pediu.', 'Esta foto não vai para a parede da sala. Vai para a do corredor, onde passa mais gente.'],
  r: ['O biquinho foi ideia sua e continua sendo.', 'Você tinha treinado outra cara.'], z: ['Você dormiu na própria foto de família.', 'Disseram “ninguém se mexe” e você levou a sério.'], k: ['Você chorou porque queria ficar na ponta.', 'Você queria segurar a câmera. Explicaram que não dava. Está aí a explicação.'],
  f: ['Você saiu pela metade. A metade boa, segundo a sua mãe.', 'Um pedaço seu está nesta foto.'], q: ['Você estava de mal com todo mundo por causa de uma cadeira.', 'Esse é você tentando sorrir.'.replace('tentando', 'no esforço de')]
};
X.OK = ['Ninguém piscou. Vai ter gente dizendo que é montagem.', '{n} pessoas olhando para a frente ao mesmo tempo. Não vai se repetir.', 'Saiu todo mundo bem. A família achou a foto um pouco sem graça.', 'Perfeita. {F} quer que escrevam o nome de quem bateu atrás.', 'Todos de olho aberto e ninguém brigando. Durou o tempo da foto.'];
X.OKF = ['Só {q} estragou, e é por isso que esta é a preferida.', 'Quase perfeita. Quase é com {q}.'];
X.MUITOS = ['Contando bem, {k} piscaram. Parece que a família inteira está ouvindo música.', '{k} de olho fechado: a foto oficial do cochilo.', 'Se alguém perguntar, estavam todos rezando.', '{k} piscaram juntos. Nem ensaiando.'];
X.CAOS = ['Ninguém está fazendo a mesma coisa. É a foto mais honesta desta casa.', '{n} pessoas, {n} fotos diferentes no mesmo papel.', 'Quem não conhece a família, com esta foto, passa a conhecer.'];
X.FR = {
  rb: ['O rabo é de {B}. O resto da família está atrás.', '{B} atravessou no segundo exato, e atravessou devagar.', '{B} saiu ótim(o|a)B, em primeiro plano.', 'Avisaram “tira {ob} daí”. A foto mostra o aviso.'],
  fo: ['{B} quis ver como a câmera funciona.', 'O focinho é de {B}. A família está entre as orelhas.', '{B} achou que “olha a foto” era o nome del(e|a)B.'],
  de: ['{F} tapou um canto com o dedo. Diz que é estilo.', 'O dedo é de {F}, que não ia ficar de fora de jeito nenhum.', 'Dá para ver a digital de {F} com nitidez. É a única coisa nítida.'],
  bo: ['A bola entrou na foto antes de todo mundo entender que tinha uma bola.', 'Repare na bola. Dois segundos depois, repare no abajur que não existe mais.', 'Alguém gritou “cuidado”. Ninguém teve.'],
  lu: ['Acabou a luz. Sobraram os olhos.', 'A foto é essa: {n} pares de olhos e um disjuntor.', 'A luz caiu no “três”. Dá para reconhecer cada um pelo olhar.'],
  to: ['O livro de baixo escorregou. A família continua reta, a casa é que não.', '{F} tropeçou no tapete. A foto foi junto.', 'Saiu torta. Em casa, todos viram a cabeça para olhar.']
};
X.BC = ['{B} saiu de costas, e não foi sem querer.', '{B} virou para a parede. Tem opinião sobre foto.'];
X.SO = ['Você bateu, correu, sentou e ainda deu tempo de sorrir.', 'Uma pessoa, um sofá, nenhuma discussão sobre quem fica na ponta.', 'Você sorriu para uma pilha de livros. Saiu bem.', 'Cabe mais gente. Hoje não precisou.'];
X.VAGO = ['Ninguém combinou de deixar o lugar de {N} vazio. Ninguém sentou.', 'O estofado ainda está marcado onde {N} sentava.', '{N} saiu em todas as outras. Nesta também, de certo jeito.', 'Alguém pôs a mão no lugar de {N} antes de levantar. A foto já tinha saído.', 'A família se apertou inteira para não ocupar um lugar que estava livre.', '{N} teria reclamado da luz.', 'Na hora de contar as pessoas, alguém contou {N} por costume. Ninguém corrigiu.', 'Do lado do lugar vazio, todo mundo sentou um pouco torto.', 'Deixaram no lugar uma coisa de {N}. Alguém tira o pó dela aos sábados.', 'Quem bate a foto sempre pedia para {N} chegar mais para lá. Hoje pediu também.', 'Tinha gente em pé e um lugar livre. Ninguém achou estranho.'];
X.VOLTA = ['{Q} sentou no lugar que era de {N}. Ninguém disse nada. {Q} não sabia.', 'O lugar de {N} agora é de {q}, que balança as pernas.', '{Q} coube certinho onde {N} sentava.'];
X.SEM = ['Você não aparece: estava atrás da câmera. É por isso que está todo mundo rindo.', 'Você tirou a foto. Daqui a trinta anos vão perguntar onde você estava.', 'Falta você, que está exatamente onde a gente está olhando.'];

// ---------- quem ficou onde ----------
X.LADO = [ // [quanto vale, frase]; {Q} e {V} sentaram juntos
  [3, 'De tanto {F} demorar, você e {q} acabaram conversando. Fazia tempo.'], [3, '{Q} segurou a sua mão na hora do “três”. Não aparece na foto.'], [2, '{Q} dividiu com você um bombom que não era de nenhum dos dois.'], [2, '{Q} cochichou uma maldade sobre a cortina e vocês passaram a foto prendendo o riso.'],
  [-2, 'O cotovelo de {q} passou a foto inteira na sua costela.'], [2, '{Q} guardou o seu lugar com uma almofada e com a cara.'], [-2, '{Q} contou no seu ouvido o fim do filme que você ia ver.'], [3, '{Q} tirou um fiapo da sua roupa antes da foto. Foi o gesto do dia.'], [2, 'Você e {q} combinaram de fazer careta. Só um dos dois fez.'], [-1, '{Q} disse que você está com cara de cansaço. Foi por isso.']];
X.TROCA = ['{Q} agora está perto de {v}. Ninguém comentou em voz alta.', '{Q} passou para o outro lugar resmungando e gostou.', '{Q} e {v} trocaram. A almofada foi junto.', 'Trocaram {q} e {v}. O sofá rangeu a favor.', '{Q} foi para o lugar de {v} e já achou melhor.'];
X.FORA = ['{Q} disse que não fazia questão de aparecer. Disse três vezes.', '{Q} pediu para baterem outra com [ele|ela]. Não tinha outra.', 'Alguém tinha que segurar a câmera. {Q} vai lembrar quem escolheu.', '{Q} bateu a foto e perguntou se tinha saído alguém importante.'];
X.FORA2 = '{Q} segurou a câmera pela {k}ª vez. Ninguém na família percebeu ainda. {Q}, sim.';

// ---------- moldura vazia: por que não teve ----------
X.NAO = {
  preso: ['Você estava preso. O sofá, não.'.replace('preso.', '«preso|presa».'), 'Dia de visita não aceita câmera.'], longe: ['Você estava longe. Mandaram um áudio com todo mundo gritando “xis”.', 'Você morava longe demais para um sofá só.'],
  luto: ['Naquele ano ninguém quis foto.', 'O ano de {N}. Ninguém procurou a câmera.'], filho: ['Tinha criança pequena em casa. Existe uma foto, do teto.', 'Ninguém dormiu o bastante para sorrir.'],
  trab: ['Você ia. Aí surgiu uma reunião.', 'Todos combinaram para o outro domingo. É o outro domingo até hoje.'], nada: ['A câmera estava sem pilha e a pilha estava no controle.', 'Estava todo mundo ali. Ninguém lembrou.', 'Alguém disse “depois a gente tira”.', 'Tiraram do prato, do cachorro do vizinho e do pôr do sol. Da família, não.', 'Cada um achou que o outro tinha tirado.', 'O filme queimou. Só a foto da churrasqueira se salvou.']
};

// ---------- reparar no fundo: [o que se vê, por anos fechado], três perguntas, três respostas ----------
// {a} a idade da foto em anos. Efeito: h humor, i cabeça
X.HIST = {
  jan: [
    { t: 'Tem um homem na janela', x: 'Faz {a} anos que esta foto está na família e só agora você viu: tem um homem do lado de fora, olhando para dentro. Ninguém lembra dele.', o: [
      ['Perguntar no bairro', 'Era o Osmar, que lia o relógio da água. Ele parava ali todo mês porque a casa tinha cheiro de alho refogado e a dele não. Uma vizinha tem o telefone. Osmar atende, ouve a história inteira e pergunta se vocês ainda fazem aquele arroz.', { h: 4 }],
      ['Ampliar a foto', 'Ampliada, a cara dele é de quem está pedindo desculpa. Na mão, um embrulho. Você passa a tarde lembrando de um aniversário em que apareceu um presente sem cartão: um jogo de copos que está na sua cozinha até hoje.', { i: 2, h: 2 }],
      ['Mostrar para a família', 'Cada um tem certeza de que é outra pessoa. O carteiro, um primo, um namorado antigo de alguém que ficou vermelh«o|a» demais. A discussão dura dois almoços e ninguém quer que ela acabe.', { h: 5 }]] },
    { t: 'Quem é na janela?', x: 'Atrás do vidro, meio cortado pela cortina, um rapaz olha para dentro da sala. A foto tem {a} anos. O rapaz, hoje, tem {a} anos a mais e deve usar outro casaco.', o: [
      ['Pôr a foto na internet', 'Em dois dias ele aparece: “sou eu, eu tinha dezenove anos”. Estava criando coragem para tocar a campainha e pedir emprego na obra ao lado. Não tocou. Foi ser padeiro. Manda um pão pelo correio, que chega duro e é comido assim mesmo.', { h: 5 }],
      ['Procurar nas outras fotos', 'Ele está em mais uma, menor, do outro lado da rua, segurando um guarda-chuva fechado em dia de sol. Nas seguintes, não. Você sente falta de uma pessoa que nunca conheceu, o que é um uso estranho para uma tarde de terça.', { i: 3 }],
      ['Deixar ele lá', 'Você devolve a foto à parede. Toda vez que passa pelo corredor, faz um aceno pequeno com a cabeça. Uma visita viu e não perguntou.', { h: 3 }]] }],
  rel: [
    { t: 'O relógio sempre marca {H}', x: 'Você põe as fotos lado a lado e só então repara: em todas elas o relógio da parede marca {H}. O mesmo ponteiro, a vida inteira.', o: [
      ['Abrir o relógio', 'Dentro não tem pilha. Tem um papel dobrado, com letra de quem comprou o relógio: “parou no dia em que chegou, mas ficou tão bonito aí que não tive coragem de contar”. Passaram a vida chegando atrasados por causa de um enfeite.', { h: 5 }],
      ['Perguntar por quê', 'Contam que ele parou numa tarde boa, e que alguém disse “deixa assim”. Ninguém lembra mais o que teve naquela tarde. Lembram que foi boa e que eram {H}.', { h: 4 }],
      ['Consertar', 'O relojoeiro conserta em dez minutos. Em casa, o tique-taque deixa todo mundo nervoso. No terceiro dia, alguém tira a pilha e ninguém procura saber quem foi.', { i: 2, h: 2 }]] },
    { t: 'São {H} há {a} anos', x: 'O relógio da foto marca {H}. O da parede, agora, também. Você espera um minuto. Continua sendo {H}.', o: [
      ['Fazer alguma coisa às {H}', 'Você passa a parar às {H} e tomar um café olhando para o sofá. Vira costume. Um dia alguém liga nessa hora só para saber se você está no café. Está.', { h: 5 }],
      ['Procurar outra foto com hora', 'Numa caixa de sapatos aparece uma foto anterior a todas, com o relógio marcando outra hora: dez para as sete. Então ele funcionou, um dia. A família recebe a notícia como se fosse a respeito de um parente.', { i: 3 }],
      ['Não contar para ninguém', 'Você guarda a descoberta por uma semana. No domingo, sua família comenta, sem levantar os olhos do prato, que o relógio está parado desde sempre. Todo mundo sabia. Cada um achava que era só seu.', { h: 3 }]] }],
  mao: [
    { t: 'Tem uma mão no ombro', x: 'No ombro de {N}, na foto de {a} anos atrás, tem uma mão. Você conta os braços de todo mundo. Conta de novo. Sobra a mão.', o: [
      ['Contar os braços de novo', 'Sobra. Você refaz a cena na sala, com almofadas no lugar das pessoas, e descobre: alguém estava agachado atrás do sofá segurando o encosto, que vivia caindo. Passou a foto inteira ali, sem ninguém agradecer. A mão tem um anel, e o anel você conhece.', { i: 2, h: 4 }],
      ['Perguntar a quem estava lá', 'Cada um jura que era a própria mão. É a mão mais disputada da família. Você resolve que todos estão certos.', { h: 5 }],
      ['Olhar o ombro', '{N} está sorrindo um pouco para aquele lado. Só um pouco. Você nunca tinha visto, e passa a não ver mais nada além disso.', { h: 3 }]] }],
  mal: [
    { t: 'A mala perto do sofá', x: 'No canto da foto, encostada no sofá, tem uma mala pronta. Fechada, com etiqueta. Naquele ano, que você saiba, ninguém viajou.', o: [
      ['Perguntar de quem era', 'Silêncio na mesa. Depois alguém ri: era para ir embora de casa, numa quinta, depois de uma briga por causa de um portão. Pediram para esperar a foto. Depois da foto teve bolo. Depois do bolo já era tarde.', { h: 4 }],
      ['Ler a etiqueta', 'Com uma lupa dá para ler o destino: uma cidade de praia. Você liga para uma pousada antiga de lá só para perguntar. No livro de reservas tem o sobrenome {S}, dois quartos, riscado, e do lado: “ligaram, o menor está com febre”.', { i: 3 }],
      ['Procurar a mala', 'Está em cima do armário. Dentro, um maiô, um jornal da época e um balde de praia que nunca viu areia. Você leva o balde na primeira viagem que aparece.', { h: 5 }]] },
    { t: 'De quem é a mala?', x: 'Você olhou para esta foto a vida toda e nunca para o chão. Tem uma mala ali, dessas de quem ainda não decidiu se chega ou se vai.', o: [
      ['Apostar que era chegada', 'Era. Um parente que vinha “por uns dias” e ficou oito meses no quarto do fundo. Ninguém fala dele por causa de uma panela. Você liga. Ele ainda tem a panela.', { h: 4 }],
      ['Apostar que era partida', 'Era a mala da câmera. O fotógrafo ambulante cobrou duas fotos, bateu uma e deixou a mala de garantia. Nunca voltou para buscar. Isso explica o guarda-pó no fundo do armário.', { h: 3, i: 1 }],
      ['Guardar a dúvida', 'Você escreve atrás da foto, a lápis: “descobrir de quem era a mala”. Embaixo, com outra letra e bem mais velho, já estava escrito: “também não sei”.', { h: 4 }]] }],
  sap: [
    { t: 'Um par de sapatos a mais', x: 'No tapete tem um par de sapatos. Você confere os pés da família, um por um. Está todo mundo calçado.', o: [
      ['Perguntar para os mais velhos', 'Eram de um vendedor de enciclopédias que tirou os sapatos para não sujar o tapete e saiu correndo do cachorro, de meia. Deixou os sapatos e o volume 4, de Cen a Dob. Isso explica o que esta família sabe sobre dinossauros e mais nada.', { h: 5, i: 1 }],
      ['Medir pela foto', 'Pela tábua do piso, calçavam 45. Ninguém na família passa do 41. Você passa a semana olhando para o pé dos outros no ônibus.', { i: 2 }],
      ['Procurar no armário', 'Estão lá, engraxados. Alguém engraxou aqueles sapatos todo ano, para o caso de voltarem para buscar. Você pega a flanela.', { h: 4 }]] }],
  car: [
    { t: 'O envelope na almofada', x: 'Entre duas almofadas, quase engolido pelo sofá, tem um envelope fechado. A foto tem {a} anos. O sofá é o mesmo.', o: [
      ['Enfiar o braço no sofá', 'Sai um pente, um dado, R$ 0,35 e o envelope. É uma conta de luz de {y}, vencida. Você paga por curiosidade: a companhia agradece a preferência e cobra a multa de vinte e um centavos.', { h: 4 }],
      ['Abrir a costura', 'O envelope está lá dentro. Uma carta de amor sem nome, com letra caprichada: “se você achar isto, eu sentei do seu lado de propósito”. Você relê e olha para o sofá inteiro, lugar por lugar.', { h: 6 }],
      ['Perguntar se alguém perdeu', 'Uma pessoa da família para de mastigar. Diz que não era nada. No dia seguinte, a almofada está costurada com linha de outra cor.', { i: 2, h: 2 }]] }],
  esp: [
    { t: 'No espelho aparece quem bateu', x: 'Tem um espelho na parede, e no espelho, pequeno, quem segura a câmera: {F}, com um olho fechado e a língua no canto da boca. É a única foto em que dá para ver.', o: [
      ['Recortar só o espelho', 'Você amplia o espelho e põe num porta-retrato. É borrada, é torta e tem o tamanho de um selo. Vira a foto de {F} que todo mundo pede cópia.', { h: 5 }],
      ['Contar as outras fotos', 'Você confere uma por uma quem está atrás da câmera. Dá trabalho, porque quem bate nunca sai. No verso de cada uma você escreve o nome, a lápis, com letra de quem está pagando uma dívida.', { h: 4 }],
      ['Fazer a mesma cara', 'Língua no canto, um olho fechado. Você faz a cara na frente do espelho do banheiro e se assusta: é igual à sua quando enfia linha na agulha.', { h: 4, i: 1 }]] }],
  qd: [
    { t: 'O quadro está torto', x: 'O quadro atrás do sofá está torto na foto. Você levanta os olhos. Continua torto, para o mesmo lado.', o: [
      ['Endireitar', 'Atrás dele a parede tem outra cor e um buraco do tamanho de uma bola. Alguém tapou com jornal e pendurou o quadro por cima, torto, que era o único jeito de esconder tudo. Você entorta de volta.', { h: 5 }],
      ['Perguntar quem entortou', 'Todo mundo aponta para você. Você tinha seis anos, uma bola e a promessa de não contar. Cumpriu tão bem que esqueceu.', { h: 4 }],
      ['Olhar o que tem no quadro', 'Uma paisagem com duas montanhas e um sol. No canto, uma assinatura miúda: o seu sobrenome, {S}. Alguém desta família pintava e nunca disse.', { i: 3, h: 2 }]] }]
};
X.REL = ['{Q} achou a foto de {y} procurando outra coisa.', 'Você tirava pó da moldura de {y} e parou.', 'A foto de {y} caiu da parede. Antes de pendurar, você olhou direito.', 'Alguém perguntou o que era aquilo no canto da foto de {y}.'];

// ---------- a sequência inteira ----------
X.CONTA = {
  pisca: ['{Q} saiu de olho fechado em {k} de {t}. Diz que é coincidência.', '{k} fotos de {t}, e {q} piscou em todas essas.'], piscaeu: ['Você saiu de olho fechado em {k} de {t}. Não dá mais para chamar de azar.', '{k} fotos de {t}, e você piscou em todas essas. Tem gente que coleciona selo.'], cam: ['{Q} segurou a câmera {k} vezes. Quase não aparece, e sem [ele|ela] não tinha foto.'], fora: ['{Q} não sai inteir[o|a] em nenhuma.'],
  sofa: ['{t} fotos e um sofá só. O sofá é quem envelheceu melhor.', 'O sofá aparece em todas e nunca reclamou.', 'Mudou a parede, mudou o cabelo, mudou quem está. O sofá é o mesmo.'], rel: ['Em todas, o relógio marca {H}.', 'Segundo o relógio da parede, tudo isto aconteceu às {H}.'],
  lugar: ['Você sentou no mesmo lugar em {k} das {t}.'], lado: ['{Q} sentou do seu lado em {k} das {t}.', 'Em {k} das {t}, quem está do seu lado é {q}. Ninguém combinou.'], ate: ['{Q} está nas {k} primeiras. Nas outras, alguém ainda guarda o lugar [dele|dela].', '{Q} aparece nas {k} primeiras. Depois, o sofá ficou com mais espaço do que precisava.'], bicho: ['Os bichos mudaram {k} vezes. O pelo na almofada é o mesmo.'], cheia: ['A mais cheia é a de {y}: {k} pessoas em cima de um sofá para quatro.'], fim: ['Na primeira cabiam {k}. Na última, {t}.'], nenhum: ['{Q} não olhou para a câmera em nenhuma.']
};
X.HERDA = ['Na parede, a última foto de {N}. O sofá é aquele ali.', 'O sofá veio com a casa, com a mancha e com esta foto de {N}.'];

// ---------- convites, diário, conquistas ----------
X.EV = [
  ['Olha a foto!', '{F} achou a câmera, juntou a família no sofá e avisou: só tem uma pose, o filme acabou. Está faltando você.'], ['Todo mundo no sofá', '“É rapidinho”, disse {F}, com a câmera na mão. Tem gente em cima do braço do sofá, gente no chão e um espaço do seu tamanho no meio.'],
  ['Uma pose só', '{F} quer uma foto da família inteira. O filme tem uma pose, a paciência também, e alguém já está com cãibra.'], ['Junta aí', 'A família está reunida, ninguém está brigado e {F} encontrou a câmera. A última vez que as três coisas aconteceram juntas ninguém lembra.']];
X.EVN = ['Bateram sem você. No seu lugar puseram uma almofada, e a almofada saiu bem.', 'Você ficou na cozinha. Na foto dá para ver o seu cotovelo, ao fundo, com um pano de prato.', 'Você disse que não estava com cara de foto. A foto ficou com cara de que faltava alguém.'];
X.CV = [
  G => 'Está todo mundo na sala ao mesmo tempo. Dá uma foto, se alguém achar a câmera.', G => 'Faz quanto tempo que esta família não tira uma foto junta? Ninguém soube responder.', G => 'Sobrou uma pose no filme. No sofá cabem quatro, ou onze, dependendo da vontade.', G => 'Na casa dos outros tem foto da família no corredor. Na sua tem um prego.'];
X.LEMBRA = ['Você passou pela foto de {y} no corredor e achou que estava na hora de outra.', 'O sofá está com todo mundo em cima e ninguém pegou a câmera.', 'Alguém comparou você com a foto de {y} em voz alta. Está na hora de outra.', 'Do lado da foto de {y}, na parede, sobrou um prego.', 'Uma visita olhou a foto de {y} e perguntou quem era você. Está na hora de outra.'];
X.FEITO = ['{t}, {y}. {l}', 'A foto deste ano já está na parede. {l}', 'Teve foto no sofá este ano. {l}', 'O sofá parou para a foto. {l}'];
X.ACH = [['oh_oito', '🖼️', 'Do prego ao rodapé', 'Tenha seis fotos da família na mesma parede'], ['oh_todos', '📸', 'Ninguém piscou', 'Tire uma foto com oito pessoas ou mais e todos os olhos abertos'], ['oh_pose', '👶', 'A mesma pose', 'Refaça uma foto da infância com alguém que nem tinha nascido']];
})();
