/* BoboLife — Quem senta com quem (tk_, 1 de 3): os textos. CARREGAR ANTES de mesa.js.
   %A %B %C nomes · %a %b nome com parentesco ("sua tia Rosa") · {m|f} gênero de A · [m|f] de B · «m|f» de C · <m|f> seu · ~m|f~ a dupla (f só se as duas forem mulheres)
   %F "no seu casamento" · %D "do seu casamento" · %S "o seu casamento" · %P o seu par · %Q quem arrumou no seu lugar · %V dinheiro · %X penetra
   Manias: s ouve pouco, p política, c comida, v vende, h chora, f fofoca, d dança, m cirurgia, q calado, l filma, e pescaria, z dorme, r discurso, o sem par, b "hoje não bebe", t manda em tudo.
   Crianças: 1 some, 2 pergunta, 3 corre, 4 doce, 5 dorme. x adolescente. k qualquer criança.
   fica: am amizade, na namoro, so sociedade, br briga, pa pazes, foto, gra gravação, teen mágoa de adolescente, pen penetra, hum cartomante, seg segredo, ri rival com pena */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = {};

X.PISTA = {
  s: ['Ouve metade e responde a outra.', 'Deixou o aparelho em casa, de propósito.', 'Ri quando os outros riem.', 'Diz “como?” e depois “pois é”.'],
  p: ['Vai falar do governo antes da entrada.', 'Já perguntou em quem o garçom vota.', 'Prometeu não falar de política. Às seis.', 'Traz a política no bolso, em recortes.'],
  c: ['Só veio pela comida. Trouxe pote.', 'Almoçou pouco, por estratégia.', 'Perguntou o cardápio antes da data.', 'Já sabe por que porta sai a bandeja.'],
  v: ['Está vendendo cotas de alguma coisa.', 'Trouxe cartão de visita para todos.', 'Tem uma oportunidade para você.', 'Veio à festa com uma pasta.'],
  h: ['Chorou no estacionamento.', 'Chora com música de elevador.', 'Trouxe quatro lenços.', 'Já se emocionou com a toalha.'],
  f: ['Sabe de todo mundo. Pergunta o resto.', 'Começa com “não fui eu que contei”.', 'Quer um lugar de onde se veja a porta.', 'Chegou cedo para ver quem chega com quem.'],
  d: ['Só senta quando a música para.', 'Veio com sapato de dançar.', 'Já dançava na fila da entrada.', 'Pediu para afastarem duas mesas.'],
  m: ['Operou em março. Conta com as mãos.', 'Trouxe os exames, caso perguntem.', 'Responde “tudo bem?” com detalhes.', 'Tem uma cicatriz e gosta de mostrar.'],
  q: ['Falou três palavras no último Natal.', 'Observa. Ninguém sabe o que acha.', 'Cumprimenta com a sobrancelha.', 'Disse “oi” em 2 de janeiro.'],
  l: ['Filma tudo. Assiste depois, sozinh{o|a}.', 'Veio com o celular e um reserva.', 'Fotografa o prato. O dos outros também.', 'Pede para repetir o que não filmou.'],
  e: ['Vai contar a do peixe. Quarenta minutos.', 'O peixe da história cresce todo ano.', 'Tem uma pescaria para contar. De novo.', 'Já abriu os braços para mostrar o peixe.'],
  z: ['Dorme sentad{o|a}. Já dormiu em pé.', 'Acordou às quatro para vir.', 'Fecha os olhos “só para descansar”.', 'Pediu uma cadeira com braço.'],
  r: ['Trouxe um discurso. São seis folhas.', 'Tem um papel dobrado no bolso.', 'Perguntou onde fica o microfone.', 'Escreveu umas palavrinhas. Frente e verso.'],
  o: ['Sem par desde outubro. Contou na entrada.', 'Veio sem par e com muito perfume.', 'Perguntou se vinha alguém “da idade”.', 'Saiu de um namoro de nove anos.'],
  b: ['Disse que hoje não bebe. Disse rindo.', 'Já te abraçou duas vezes.', 'Veio de carona, por precaução.', 'Considera todo mundo. Vai avisar um por um.'],
  t: ['Já mudou um vaso de lugar.', 'Quer saber quem escolheu a toalha.', 'Contou os docinhos. Faltam dois.', 'Ajeitou o seu cabelo na entrada.'],
  1: ['Some. Aparece, nunca no mesmo lugar.', 'Já procuraram duas vezes. Eram seis horas.'],
  2: ['Pergunta o que ninguém perguntou.', 'Quer saber quanto custou a festa.'],
  3: ['Corre. Ainda não se sabe de quem.', 'Já deu onze voltas no salão.'],
  4: ['Está de olho no bolo desde as cinco.', 'Tem um brigadeiro em cada mão.'],
  5: ['Dorme em qualquer cadeira.', 'Vai dormir antes do bolo e chorar depois.'],
  x: ['Avisou que não é mais criança.', 'Respondeu “tanto faz”. Não faz.', 'Vai embora se sentar com criança. A pé.']
};

// ======================================================================
// DUAS MANIAS NA MESMA MESA
// ======================================================================
X.PAR = [
  ['sp', '%B falou do governo das oito às dez. %A respondeu que o {dele|dela} era sem cebola. Despediram-se achando que concordavam.', 'am'],
  ['ss', '%A e %B conversaram a noite toda. %A falava de um cachorro e %B, de um joelho. Já marcaram almoço.', 'am'],
  ['sf', '%B contou um segredo no ouvido de %A, que repetiu alto para confirmar. Duas mesas pararam de mastigar.', 'seg', 'do Segredo'],
  ['se', '%B contou a pescaria inteira. %A riu no lugar certo, por coincidência. Foi a melhor plateia da vida [dele|dela].', 'am'],
  ['sr', '%B ensaiou o discurso com %A, que aplaudiu na segunda folha achando que tinha acabado. O discurso ficou com duas folhas, e muito melhor.'],
  ['sv', '%B vendeu três cotas a %A, que achava que estava escolhendo a sobremesa. A papelada foi assinada com garfo de bolo do lado.', 'so'],
  ['sz', '%B dormiu às nove. %A continuou a conversa até as onze e disse, na saída, que era a pessoa mais educada da festa.'],
  ['pp', '%A e %B discordaram gritando do começo ao fim do jantar. No café, descobriram que votam igual.', 'am', 'do Debate'],
  ['pc', '%A perguntou o que %B achava da economia. %B achava que faltava farofa. Aprovado por unanimidade.'],
  ['pv', '%A passou a noite explicando a crise. No café, %B vendeu a %A um seguro contra ela.', 'so'],
  ['pz', 'No ponto alto do argumento de %A, %B roncou. A mesa foi a favor de %B.'],
  ['pq', '%A falou de política por quarenta minutos. No fim, %B disse: “será?”. %A foi para casa e não dormiu.', 'duv'],
  ['pb', '%B tinha prometido não beber, e %A, não discutir. Às dez já tinham fundado um partido. Existe ata, num guardanapo.', 'so', 'do Partido'],
  ['pr', '%B leu o discurso. %A pediu direito de resposta.', '', 'da Réplica'],
  ['pd', '%A começou a falar do governo no meio de uma música boa. %B levantou, estendeu a mão e levou %A para a pista. Foi a primeira vez que viram %A sem assunto.', 'am'],
  ['ph', '%A disse que o país não tem mais jeito. %B, que chora em inauguração de padaria, precisou ser levad[o|a] para tomar um ar.'],
  ['cc', '%A e %B se reconheceram pelo pote. Enquanto %A distraía o garçom, %B embalava. Levaram os salgados e a bandeja.', 'so', 'da Bandeja'],
  ['cf', '%B ia começar a melhor fofoca da noite quando passou a coxinha. %A levantou. %B contou tudo para uma cadeira.'],
  ['cv', '%B propôs sociedade. %A ofereceu a última coxinha para encerrar o assunto. %B comeu e disse que aquilo era um sinal, e que sinal obriga.', 'so'],
  ['ce', '%B abriu os braços para mostrar o tamanho do peixe. %A perguntou se fritaram.'],
  ['cm', '%B explicou a vesícula durante o patê. %A repetiu o patê.', 'am'],
  ['ct', '%B contava os docinhos de meia em meia hora. %A mudava de cadeira entre uma contagem e outra.', '', 'dos Docinhos'],
  ['co', '%B perguntou a %A o que procurava na vida. %A procurava o garçom.'],
  ['ch', '%A guardou um pastel para %B, que chorou. Pastel frio e tudo, %B disse que ninguém fazia aquilo desde a avó.', 'am'],
  ['vv', '%A tentou vender um terreno a %B, que tentou vender um consórcio a %A. Às onze, trocaram um pelo outro. ~Cada um|Cada uma~ acha que saiu ganhando.', 'so'],
  ['vf', '%A falou de um investimento. %B contou o que aconteceu com quem entrou no último, com nome e bairro. %A pediu a conta numa festa sem conta.', 'br'],
  ['vm', '%B falou da pressão. %A abriu a pasta e tirou um aparelho que resolvia. Ninguém entendeu por que aquilo estava na pasta.', 'so'],
  ['vq', '%A fez a apresentação inteira para %B, que mexeu a cabeça uma vez. %A diz até hoje que está quase fechado.'],
  ['vb', '%B, que não ia beber, comprou metade de uma lancha de %A. A lancha fica num lugar sem mar.', 'so', 'da Lancha'],
  ['vh', '%A ofereceu a %B um plano funerário. %B chorou, agradeceu e levou o familiar.', 'so'],
  ['vo', '%A explicou a %B que o amor é como um fundo de longo prazo. %B pediu para resgatar.'],
  ['ff', '%A e %B juntaram o que sabiam. Às nove e meia o estoque acabou, e tiveram que começar a falar de você.', 'am'],
  ['fq', '%B contou a %A uma coisa que nunca tinha contado a ninguém. %A não passou adiante. A família está preocupada com %A.', 'seg'],
  ['fo', '%A fez três perguntas a %B e já tinha alguém para apresentar. Era a pessoa que servia o ponche.', 'cup'],
  ['fb', '%B garantiu que não tinha bebido nada e contou tudo. %A não anotou, porque não precisa.', 'seg'],
  ['fh', '%A contou a separação de uma prima. %B, que não conhece a prima, mandou flores na segunda-feira.'],
  ['fm', '%B contou da cirurgia. %A completou com o nome do médico, da ex-mulher do médico e do barco que ele comprou depois.', 'am'],
  ['dd', '%A e %B não sentaram nenhuma vez. As cadeiras ~deles|delas~ viraram cabide. Na segunda-feira se matricularam numa aula de dança.', 'pal'],
  ['dz', '%A tirou %B para dançar. %B dormiu no ombro {dele|dela} na segunda música. %A dançou mais três, devagar.', 'am'],
  ['dq', '%A puxou %B para a pista. %B dança. Dança muito. Trinta anos de Natal e ninguém sabia.', 'pal', 'em que %B Dançou'],
  ['db', '%B não tinha bebido nada, segundo %B, e foi dançar com %A em cima da mesa. A mesa era alugada.', '', 'da Mesa Quebrada'],
  ['dt', '%B pediu a %A que não arrastasse a cadeira. %A arrastou %B.', 'am'],
  ['dl', '%B filmou %A dançando e pôs a música errada por cima. Ficou melhor. Tem gente em outro país imitando o passo.', '', 'do Passinho'],
  ['mm', '%A mostrou a cicatriz. %B mostrou uma maior. A mesa vizinha pediu para mudar de lugar antes que chegasse à terceira.', 'am'],
  ['mh', '%A começou a contar da operação. %B chorou ainda na anestesia.'],
  ['mq', '%A reclamou de uma dor antiga. %B disse o nome de um remédio, que tomou por nove anos sem contar a ninguém. Foram buscar um café ~os dois|as duas~.', 'am'],
  ['mz', '%A explicou a insônia para %B, que dormiu na segunda frase. %A pediu a marca do travesseiro.'],
  ['mt', '%B pôs uma almofada nas costas de %A, tirou o sal de perto e proibiu a escada. %A está à procura de um defeito até hoje.', 'am'],
  ['hh', '%A chorou na entrada. %B chorou porque %A chorou. Trocaram a toalha da mesa duas vezes.', 'am', 'da Toalha Molhada'],
  ['hr', '%B leu as seis folhas. Na primeira, %A chorava. Na quinta, todo mundo queria chorar.', '', 'das Seis Folhas'],
  ['hl', '%B filmou %A chorando de três ângulos. Virou figurinha. A família manda quando alguém casa, quando alguém morre e quando acaba o gás.', 'fig'],
  ['he', '%B contou a pescaria. %A chorou pelo peixe.', '', 'do Peixe'],
  ['ho', '%A foi consolar %B pela separação. Quinze minutos depois, %B segurava o lenço e %A falava.', 'am'],
  ['hb', 'Às dez e quinze, %B disse a %A: “eu te considero”. %A também considera. Ficaram nisso por meia hora.', 'am'],
  ['hq', '%A chorou no brinde. %B, sem dizer nada, empurrou o guardanapo {dele|dela} dois dedos para perto. Você viu.', 'am'],
  ['ee', '%A contou a do peixe. %B contou a mesma, com outro peixe. Era o mesmo rio, no mesmo dia, e um barco vazio na outra margem que ~os dois|as duas~ lembravam.', 'rio'],
  ['eq', '%A contou a pescaria de sempre. %B corrigiu o ano. %B estava lá. Em trinta festas, {ele|ela} nunca tinha perguntado quem segurava a rede.', 'am'],
  ['el', '%B gravou %A contando a pescaria do começo ao fim. O vídeo tem quarenta minutos e nenhum corte.', 'gra'],
  ['ez', '%A só percebeu que %B dormia quando chegou na parte do motor. Voltou para o começo do motor.'],
  ['et', '%B interrompeu a pescaria de %A para corrigir a ordem dos fatos. %A foi a única pessoa ali que esteve no barco.', 'br'],
  ['zz', '%A e %B dormiram ~um no ombro do outro|uma no ombro da outra~ às nove e vinte. É a melhor foto da festa, e ninguém nela está acordado.', 'foto', 'do Cochilo'],
  ['zr', '%B leu o discurso até o fim. %A acordou com as palmas e gritou “bis”.', '', 'do Bis'],
  ['zl', '%B fez vinte e duas fotos de %A dormindo, com um objeto diferente na cabeça. O abajur foi a última.', 'foto', 'do Abajur'],
  ['zq', '%A dormiu. %B tirou os óculos {dele|dela}, dobrou e deixou ao lado do copo. Depois voltou a não dizer nada.', 'am'],
  ['rr', '%A e %B trouxeram discurso. Tiraram no par ou ímpar. Quem perdeu leu também.', '', 'dos Dois Discursos'],
  ['rq', '%A subiu com as seis folhas e a voz não saiu. Quem leu foi %B. Tinha gente ali que conhecia %B havia vinte anos e nunca tinha ouvido a voz.', 'am', 'da Voz de %B'],
  ['rl', '%B filmou o discurso de %A com o dedo na lente. É a única gravação que existe. Dá para reconhecer o dedo.', 'gra'],
  ['rb', '%B aplaudiu o discurso de %A a cada vírgula. São seis folhas, e %A gosta de vírgula.'],
  ['rt', '%B cortou o discurso de %A de seis folhas para duas, a lápis. %A nunca foi tão aplaudid{o|a}. Também nunca perdoou.', 'br'],
  ['oo', '%A contou que fazia um ano que estava sem ninguém. %B perguntou o mês. Era o mesmo.', 'na'],
  ['oo', 'Três pessoas diferentes apresentaram %A a %B durante a noite. Na terceira vez, ~os dois|as duas~ fingiram que ainda não se conheciam.', 'na'],
  ['oq', '%B disse quatro palavras a noite inteira. As quatro para %A.', 'na', 'das Quatro Palavras'],
  ['ol', '%B tirou uma foto de %A para pôr no perfil. Depois tirou outra. Às onze o celular tinha acabado a bateria e ninguém foi procurar tomada.', 'na'],
  ['ot', '%B ajeitou a gola de %A sem perguntar. %A deixou.', 'na'],
  ['oe', '%B contou a do peixe, e %A perguntou como era o nome do rio. Em vinte anos, ninguém tinha feito uma pergunta.', 'na'],
  ['od', '%B ensinou o passo a %A: um, dois, três. Às duas da manhã ainda estavam contando, e sem música.', 'na'],
  ['oh', '%A contou uma piada ruim. %B chorou de rir. %A não sabia que aquilo podia acontecer.', 'na'],
  ['bb', '%A e %B não bebem mais. Fizeram um brinde a isso. Fizeram nove.', 'am', 'dos Nove Brindes'],
  ['bt', '%B pediu que %A andasse em cima de uma linha do piso, para provar. O piso era de bolinha.'],
  ['bl', '%B filmou %A declarando amor à família inteira, por ordem alfabética. Parou no M, com o choro.', 'gra', 'do M'],
  ['bq', '%A abraçou %B e ficou. Vinte minutos. %B, que não abraça ninguém, também não soltou.', 'am'],
  ['tt', '%A dobrou os guardanapos em leque. %B veio atrás, desdobrando. Fizeram o salão inteiro sem se olhar.', 'so', 'dos Guardanapos'],
  ['tl', '%A mandou %B apagar três fotos em que a toalha saía torta. %B apagou %A.', 'br'],
  ['tq', '%A perguntou três vezes a %B se estava tudo em ordem. %B olhou o salão inteiro, com calma, e fez que sim. %A quase chorou.', 'am'],
  ['zl', '%B pediu a %A que olhasse para a câmera. São dezesseis fotos. Numa delas, por acaso, %A abriu um olho.', 'foto']
];

// ======================================================================
// FIOS: quem já chegou com história. chave: quem mais está na mesa (mania, k criança, * só os dois) · longe: em mesas diferentes
// ======================================================================
X.PENPISTA = ['Ninguém convidou. Veio de novo.', 'Veio uma vez sem convite e ficou.'];
X.RIVPISTA = ['Disputa tudo com você. Chegou antes.', 'Trouxe um presente maior que o da lista.', 'Já perguntou quanto custou a sua roupa.'];
X.MOT = [
  ['Não fala com %B desde o inventário.', 'Sobre o inventário, não guarda mágoa. Guarda cópia.', 'o inventário', 1],
  ['%B faltou ao batizado. Nunca explicou.', 'Mandou presente para o batizado. %A devolveu.', 'o batizado', 1],
  ['Emprestou uma furadeira a %B há onze anos.', 'Achou que a furadeira de %A era presente.', 'a furadeira'],
  ['Saiu de um grupo por causa de %B.', 'Só mandou um áudio a %A. De nove minutos.', 'o áudio'],
  ['Perdeu para %B no bingo. Pediu recontagem.', 'Ganhou o frango do bingo. %A não superou.', 'o bingo'],
  ['Comprou um carro de %B. Veio a pé.', 'Vendeu um carro a %A. Andava, na época.', 'o carro'],
  ['%B contou o final da novela.', 'Achou que %A já tinha visto o final.', 'a novela'],
  ['%B riu no enterro do papagaio.', 'Riu no enterro do papagaio de %A. De outra coisa, jura.', 'o papagaio']
];
X.FP = { // pistas dos fios [de A, de B]
  div: [['Deve %V a %B. Acha que %B esqueceu.', 'Anda com a conta de %A na carteira.'], ['Mudou de calçada por causa de %B. São %V.', 'Emprestou %V a %A. Lembra o dia e a roupa.']],
  seg: [['Perguntou duas vezes se %B vinha.', 'Trocou de roupa três vezes. Não diz por quê.'], ['Ficou vermelh{o|a} ao ler o nome de %B.', 'Pediu para ver a lista. Parou em %A.']],
  pais: [['Quer saber se o seu pai vem. É só para saber.', 'Perguntou se a sua mãe vem sozinha.']],
  sog: [['Trouxe um pavê. Diz que é o original.', 'Trouxe um pavê. Soube agora do outro.']],
  che: [['Disse no trabalho que estava com febre.', 'Quer saber quem faltou na sexta-feira.']],
  exm: [['Namorou você. Recebeu convite mesmo assim.', 'Convidou %A. Diz que foi sem querer.']],
  na: [['Veio com %B. Foi você que juntou.', 'Veio com %A. Foi você que juntou.']],
  so: [['Tem negócio com %B. Existe uniforme.', 'Tem negócio com %A. Hoje não quer falar disso.']],
  am: [['Guardou lugar para %B.', 'Só confirmou depois de saber que %A vinha.']],
  pa: [['Voltou a falar com %B. Por enquanto.', 'Está de bem com %A. Ainda contam os dias.']],
  re: [['Não fala com %B desde %S.', 'Finge que não viu %A. Viu.']]
};
X.FIO = {
  brig: {
    s: [['%A e %B não se falavam havia anos. %C, que não ouviu dizer de briga nenhuma, pediu a ~um que passasse o sal ao outro|uma que passasse o sal à outra~. Passaram.', 'pa', 'do Sal']],
    k: [['%C perguntou por que %A e %B não se falavam. ~Os dois|As duas~ responderam ao mesmo tempo, e era a mesma resposta. Riram antes de lembrar que não podiam.', 'pa']],
    c: [['Sobrou um pastel entre %A e %B. %A empurrou o prato. %B cortou no meio. %C, que estava de olho no pastel, entendeu que não era a hora.', 'pa', 'do Meio Pastel']],
    f: [['%C quis ajudar e contou a versão verdadeira da briga de %A e %B. Agora existem três.', 'br']],
    b: [['%C abraçou %A e %B ao mesmo tempo, disse que considerava ~os dois|as duas~ e não soltou. Depois de dez minutos, era mais fácil fazer as pazes.', 'pa', 'do Abraço']],
    r: [['%C leu o discurso inteiro. Na quarta folha, %A e %B se olharam como quem tem um inimigo em comum. Fugiram para a varanda no mesmo minuto.', 'pa']],
    t: [['%C mandou %A e %B pararem com aquilo. Pararam. Em todos aqueles anos, ninguém tinha mandado.', 'pa']],
    p: [['%C falou de política até %A e %B concordarem numa coisa: em %C. Foi a primeira aliança em onze anos.', 'pa']],
    q: [['%A e %B recomeçaram a briga do ponto em que tinha parado. %C, que nunca abre a boca, disse “chega”. Chegou.', 'pa', 'do Chega']],
    z: [['%A e %B iam discutir, mas %C dormia entre ~os dois|as duas~. Brigaram cochichando. É difícil ter raiva cochichando.', 'pa']],
    l: [['%C filmou a discussão de %A e %B. No dia seguinte, ~cada um|cada uma~ assistiu em casa, com fone, e pediu para apagar.', 'br']],
    h: [['%A disse uma coisa dura a %B. Quem chorou foi %C. A festa toda acabou cuidando de %C.', 'pa']],
    '*': [
      ['%A disse “boa noite”. %B quis saber o que {ele|ela} queria dizer com isso. Às dez, a toalha tinha dois pedaços.', 'br', 'da Toalha'],
      ['%A e %B ficaram de costas até faltar gelo. Foram buscar no mesmo carro. Voltaram duas horas depois, com o gelo e o nome de uma firma.', 'so', 'do Gelo'],
      ['%A e %B resolveram tirar aquilo a limpo. ~Nenhum dos dois|Nenhuma das duas~ lembrava como tinha começado, e brigaram para decidir.', 'br'],
      ['No meio do jantar, %A pediu desculpas a %B. Pelo motivo errado. %B aceitou assim mesmo, que não ia aparecer outra.', 'pa']
    ],
    longe: [
      ['%A e %B passaram a noite em mesas separadas. Na hora dos doces, as mãos foram para o mesmo brigadeiro. Ninguém comeu.'],
      ['Não houve briga. %A perguntou duas vezes se %B já tinha ido embora. Na segunda, parecia pena.'],
      ['%A mandou um recado a %B pelo garçom. O garçom leu, achou melhor não entregar e ganhou vinte reais de cada lado.']
    ]
  },
  div: {
    v: [['%C ouviu falar da dívida de %A com %B e ofereceu refinanciamento na sobremesa. Agora são duas dívidas e três juros.', 'br']],
    c: [['%A propôs pagar %B em docinhos. %C fez a cotação. Fecharam em trinta e quatro.', 'pa', 'da Cotação']],
    '*': [
      ['%B não tocou no assunto da dívida. Só perguntou a %A, três vezes, se tinha troco para cem.', ''],
      ['%A pagou %B ali mesmo, em notas pequenas, contando alto. A mesa ao lado bateu palma sem saber por quê.', 'pa'],
      ['%A lembrou a %B que ainda devia. %B tinha esquecido fazia anos e ficou com raiva de lembrar.', 'pa']
    ],
    longe: [['%A foi ao banheiro pelo caminho mais comprido a noite inteira, para não passar por %B. Andou uns dois quilômetros.'], ['Na saída, %B segurou a porta do carro para %A e disse só: “%V”. Boa memória.']]
  },
  seg: {
    f: [['%A e %B disseram “prazer” um pouco alto demais. %C largou o garfo. Em dez minutos, já tinha a cidade e o ano.', '']],
    '*': [
      ['%A e %B se apresentaram com tanto cuidado que a mesa inteira percebeu que já se conheciam.', 'na', 'do Prazer'],
      ['%A e %B tiveram uma banda, muito antes de você. Era ruim. Cantaram uma música inteira para provar.', 'am', 'da Banda'],
      ['%A devolveu a %B uma chave que trouxe no bolso. ~Os dois|As duas~ riram. Ninguém na mesa teve coragem de perguntar de onde.', '', 'da Chave']
    ],
    longe: [['%A e %B ficaram em mesas separadas e foram buscar água nove vezes. Sempre no mesmo minuto.', 'na', 'das Nove Águas'], ['%A passou por %B na saída e disse “você continua igual”. Você nem sabia que ~os dois|as duas~ se conheciam.', '']]
  },
  pais: {
    k: [['%C sentou entre a sua mãe e o seu pai e pediu uma mão de cada um para atravessar o salão. Atravessaram os três. Demorou.', 'pa']],
    '*': [
      ['A sua mãe tirou a cebola do prato do seu pai. Ninguém tinha pedido. Depois, ela passou uma hora fazendo de conta que não.', 'pa', 'da Cebola'],
      ['A sua mãe e o seu pai não dividiam uma mesa desde a separação. Pediram o mesmo prato, sem combinar, e cada um disse que foi o outro que copiou.', '']
    ],
    longe: [['O seu pai mandou uma fatia de bolo para a mesa da sua mãe, sem bilhete. Ela perguntou ao garçom se ele ainda toma o café sem açúcar.', ''], ['A sua mãe e o seu pai ficaram em lados opostos do salão. Riram da mesma piada, ao mesmo tempo, e pararam ao mesmo tempo.', '']]
  },
  sog: {
    c: [['%C comeu dos dois pavês e disse a %A e a %B que eram iguais. Passou o resto da noite tentando entender o silêncio.', 'br', 'do Pavê']],
    s: [['%A perguntou a %C qual pavê era melhor. %C respondeu “às oito e meia”. ~Os dois|As duas~ aceitaram o resultado.', 'pa', 'dos Dois Pavês']],
    '*': [
      ['%A e %B provaram ~um o pavê do outro|uma o pavê da outra~ e disseram a mesma frase: “ficou diferente”.', '', 'do Pavê'],
      ['No segundo copo, %A e %B descobriram que a receita dos dois pavês veio do verso da mesma lata.', 'pa', 'da Lata']
    ],
    longe: [['Eram dois pavês, um em cada ponta do salão. %A e %B contavam as fatias de longe. Você comeu dos dois, à vista de todos.', '', 'dos Dois Pavês']]
  },
  che: {
    s: [['%B perguntou a %A se tinha melhorado da febre. %C respondeu que melhorou muito, obrigad«o|a», já está até andando.', '']],
    '*': [
      ['%B perguntou da febre. %A tossiu. Teve que tossir a festa inteira e, na hora de dançar, tossiu no ritmo.', '', 'da Tosse'],
      ['%A e %B descobriram que ~os dois|as duas~ detestam a reunião de segunda. Quem marca a reunião é %B.', 'am']
    ],
    longe: [['%A passou a festa atrás de um arranjo de flores, por causa de %B. Na segunda, %B elogiou o arranjo.', '']]
  },
  exm: {
    q: [['%B chamou %A de alguém “da casa”. %C levantou uma sobrancelha. Foi a coisa mais comentada da noite.', '', 'da Sobrancelha']],
    '*': [
      ['%B apresentou %A como “quase da família”, na frente de %P. Depois apresentou de novo, para corrigir, e piorou.', '', 'do Quase'],
      ['%B e %A passaram a noite vendo fotos suas no celular. Em quatro delas cortaram alguém. Era %P.', '']
    ],
    longe: [['%B pôs %A longe de você e perto do bolo. Disse que foi coincidência. %B nunca errou um lugar à mesa na vida.', '']]
  },
  na: { '*': [['%A e %B dividiram o prato, o casaco e a mesma piada. A mesa inteira fingiu que achava graça.', ''], ['%A contou como conheceu %B. %B contou como conheceu %A. São duas festas diferentes, e as duas são suas.', '']], longe: [['Você separou %A de %B. Trocaram bilhete a noite toda pelo garçom, que está namorando também.', '', 'dos Bilhetes']] },
  so: { '*': [['%A e %B fecharam o caixa do mês em cima da sua toalha. Deu diferença de onze reais. Olharam para você.', ''], ['%A apresentou %B como “a parte que faz conta”. %B apresentou %A como “a outra parte”.', '']], longe: [['%A e %B venderam o mesmo serviço em mesas diferentes, com preços diferentes. As mesas conversaram.', 'br', 'dos Dois Preços']] },
  am: { '*': [['%A e %B só se veem nas suas festas. Continuaram a conversa da última na vírgula em que tinha parado.', '']], longe: [['%A e %B ficaram em mesas separadas e conversaram por cima da festa inteira. As outras mesas entraram no assunto.', '']] },
  pa: { '*': [['%A e %B estavam de bem. Aí alguém lembrou por que tinham brigado, e foi preciso começar tudo de novo.', 'br'], ['%A serviu %B primeiro. Quem conhece a história parou de comer para ver.', '']], longe: [['%A levantou o copo para %B, do outro lado do salão. %B levantou o [dele|dela]. Você foi a única pessoa que reparou.', '']] },
  re: { '*': [['%A e %B dividiram a mesa sem dividir uma palavra. Pediram a manteiga pelo celular.', '', 'da Manteiga'], ['%A e %B foram postos juntos pela segunda vez. Chegaram à conclusão de que o problema é você. Fizeram as pazes.', 'pa', 'das Pazes']], longe: [['%A e %B usaram portas diferentes para entrar, sair e ir ao banheiro. O salão só tem uma. Ninguém entendeu como.', '']] }
};

// ======================================================================
// QUEM É QUEM: papel ou mania de cada um. pais = mãe ou pai. am = amigo seu. par: só com você casado ou namorando
// ======================================================================
X.PAP = [
  ['rival', 'pais', '%A disputa tudo com você. Passou a festa ao lado de %b, que contou os seus fracassos por ordem de data. %A foi embora com pena.', 'ri'],
  ['rival', 'k', '%B perguntou a %A se era {ele o vilão|ela a vilã}. %A pensou um pouco e disse que dependia do ano.', 'ri'],
  ['rival', 'am', '%B defendeu você a noite inteira. %A não tinha atacado.'],
  ['rival', 'q', '%B olhou para %A o jantar todo, sem dizer nada. %A acabou pedindo desculpas por três coisas que você nem sabia.', 'ri', 'das Três Desculpas'],
  ['rival', 'f', '%B sabe coisas suas. %A queria saber. Foi um jantar de negócios.', 'seg'],
  ['chefe', 'am', '%B contou a %A a história da sua viagem de ônibus. Na segunda, %A te deu bom-dia de um jeito novo.'],
  ['chefe', 'pais', '%b explicou a %A que você sempre foi assim. %A disse que já tinha percebido.', 'am'],
  ['chefe', 'k', '%B perguntou a %A o que {ele|ela} faz o dia inteiro. %A abriu a boca e não saiu nada.', '', 'da Pergunta'],
  ['chefe', 'v', '%B convenceu %A em quinze minutos. Você tenta isso há dois anos.', 'so'],
  ['chefe', 'b', '%B explicou a %A como a firma deveria funcionar. %A anotou num guardanapo. Na segunda, o guardanapo estava no mural.', '', 'do Guardanapo'],
  ['sogro', 'am', '%B contou a %A como você conheceu %P. Essa versão %A não tinha.', 'seg', '', 1],
  ['sogro', 'r', '%B elogiou %P no discurso durante quatro folhas. Você entrou na quinta, numa nota de rodapé. %A pediu cópia.', '', '', 1],
  ['avo', 'o', '%A disse a %B que, naquela idade, já tinha quatro filhos e uma vaca. %B perguntou da vaca.', 'am', 'da Vaca'],
  ['avo', 'l', '%B ensinou %A a mandar figurinha. Você acordou com sessenta e uma.', 'am'],
  ['avo', 'k', '%A deu uma nota a %B por baixo da mesa e mandou não contar a ninguém. %B anunciou o valor.'],
  ['avo', 'am', '%A chamou %B pelo nome de um primo seu a noite toda. %B atendeu, e no fim já respondia pelo primo.', 'am'],
  ['pais', 'am', '%A perguntou a %B se você tem se alimentado direito. Você estava a dois metros, com um prato na mão.', 'am'],
  ['pais', 'colega', '%B contou a %A o que você faz no trabalho. %A achava que era outra coisa. Achou a outra melhor.'],
  ['irmao', 'am', '%A e %B juntaram o que sabiam de você. Faltava um pedaço em cada história. Agora não falta.', 'seg'],
  ['irmao', 'l', '%B pediu a %A uma história sua de criança. O vídeo chama “parte 1”.', 'gra'],
  ['ex', 'q', '%B e %A se olharam até %B dizer: “cerâmica”. Fizeram o mesmo curso, no ano em que %A namorava você. %A nunca tinha falado do curso.', 'am', 'da Cerâmica'],
  ['ex', 'am', '%B prometeu não tocar no seu nome perto de %A. Falaram de você até as onze, por apelido.'],
  ['ex', 'o', '%A e %B descobriram que tinham uma coisa em comum. A coisa era você. Depois acharam outras.', 'na', 'da Coisa em Comum']
];

// ======================================================================
// AS MESAS TAMBÉM SÃO GENTE
// ======================================================================
X.MESA = {
  cri: { // A é gente grande (ou adolescente), B é a criança
    nome: 'A mesa das crianças', curto: 'Crianças', sub: 'cadeira de quarenta centímetros',
    adulto: {
      r: ['%A leu o discurso para a mesa das crianças. Teve perguntas. A primeira foi “por quê?”.', '', 'do Por Quê'],
      v: ['%A explicou o investimento a %B, que quis saber onde o dinheiro ficava. %A está pensando nisso até hoje.', 'duv'],
      p: ['%A debateu com %B, de %n. Perdeu.', '', 'da Derrota'],
      s: ['As crianças gritaram a noite toda. %A achou a mesa ótima, muito calma.'],
      z: ['%A dormiu na mesa das crianças. Acordou de bigode e foi embora sem ninguém avisar. Parou para abastecer.', 'foto', 'do Bigode'],
      c: ['%A trocou uma coxinha por seis brigadeiros com %B. ~Os dois|As duas~ acham que enganaram alguém.'],
      q: ['%A não disse nada. Dobrou um guardanapo e saiu um barco. Fez mais onze. A mesa das crianças só levantou quando apagaram a luz.', 'bar', 'dos Barcos'],
      e: ['%A contou a do peixe para as crianças. %B perguntou o que o peixe sentiu. A história acabou ali, em definitivo.'],
      f: ['%A achou que não ia tirar nada das crianças. Saiu de lá com o suficiente para três famílias.', 'seg'],
      t: ['%A organizou as crianças por altura. Às nove, elas tinham organizado %A.'],
      l: ['%A deu o celular a %B por um minuto. Existem quatrocentas fotos de um joelho.'],
      m: ['%A mostrou a cicatriz às crianças. Pediram para ver de novo, depois para tocar, depois para comprar.'],
      chefe: ['%A manda em quarenta pessoas. Passou a noite obedecendo a %B, que tem %n.', '', 'do Chefe Mandado'],
      x: ['Você pôs %A, com %w, na mesa das crianças. %A não te olhou até o terceiro brigadeiro. Depois também não.', 'teen'],
      '*': ['%A não achou graça em sentar com as crianças. Meia hora depois, estava embaixo da mesa, valendo.', '', 'de Baixo da Mesa']
    },
    so1: ['Sobrou só %A na mesa das crianças. Presidiu.', '', 'do Presidente'],
    grupo: [['Às nove e quinze, a mesa das crianças declarou independência. Tinha bandeira e tinha imposto: um brigadeiro por adulto.', '', 'da Independência'], ['%A e %B trocaram de sapato, de nome e de mãe. Só foram embora com as famílias certas na segunda tentativa.', 'cri', 'da Troca'], ['%A e %B juraram amizade eterna em cima de um pudim. %A tem %n e %B, %m. O pudim testemunhou.', 'cri', 'do Pudim'], ['%A apostou com %B que comia onze brigadeiros. Comeu doze. O carro da família nunca mais foi o mesmo.', 'cri', 'do Décimo Segundo']],
    adultos: ['Nenhuma criança quis a mesa das crianças. %A e %B coloriram o papel da toalha inteiro e pediram mais lápis.', 'am', 'dos Lápis'],
    vazia: ['A mesa das crianças ficou sem criança. Às onze, dois diretores de alguma coisa estavam lá, colorindo.', 'A mesa das crianças ficou vazia, e as crianças, em todos os outros lugares.']
  },
  coz: {
    nome: 'A mesa da cozinha', curto: 'Cozinha', sub: 'a bandeja passa aqui primeiro',
    c: ['Da mesa da cozinha, %A viu sair quarenta bandejas. O resto da festa viu nove.', '', 'das Bandejas'],
    t: ['%A entrou na cozinha às oito para ajudar. Às nove, o cozinheiro estava sentado no lugar {dele|dela}, jantando.', 'so'],
    f: ['Da mesa da cozinha se ouve o que os garçons acham de todo mundo. %A pediu para ficar até a limpeza.', 'seg'],
    m: ['%A perguntou à cozinha o que levava sal. Levava. Mandaram um prato sem nada, com o nome {dele|dela}, e {ele|ela} guardou o cartãozinho.'],
    '*': [['A porta da cozinha bateu na cadeira de %A onze vezes. Na décima segunda, %A já levantava antes.'], ['%A e %B ficaram do lado da cozinha e comeram quente. É a única mesa que fala bem da comida.', 'am']]
  },
  pis: {
    nome: 'A mesa da pista', curto: 'Pista', sub: 'colada na música',
    z: ['%A dormiu a dois metros da pista durante toda a parte animada. Acordou na lenta e dançou.', 'am'],
    d: ['%A deixou o prato esfriar três vezes. Estava a um passo da pista e o passo venceu.'],
    s: ['%A ficou na mesa colada na música e disse que era a primeira festa sem barulho em anos.'],
    p: ['Na mesa da pista, %A teve que fazer oposição no intervalo entre as músicas.'],
    q: ['%A acompanhou o ritmo com um dedo. Quem conhece {ele|ela} filmou o dedo.'],
    '*': [['Quem senta colado na pista acaba dançando. %A e %B duraram duas músicas sentad~os|as~.', 'am'], ['%A segurou onze bolsas de quem foi dançar. Devolveu dez.']]
  },
  can: {
    nome: 'A mesa do canto', curto: 'Canto', sub: 'entre o banheiro e a caixa de som',
    f: ['%A reclamou do canto por dez minutos. Depois percebeu que dali se vê quem vai ao banheiro, com quem e por quanto tempo.', 'seg'],
    s: ['%A sentou encostad{o|a} na caixa de som e elogiou o cantor. Era uma gravação.'],
    chefe: ['Você pôs %A na mesa do canto. Na segunda, a sua cadeira no trabalho tinha mudado para perto do banheiro.', 'cad', 'do Troco'],
    sogro: ['%A não comentou nada sobre a mesa do canto. Não comentou com cada convidado, um por um.', '', 'do Não Comento'],
    pais: ['Você pôs %a no canto. Ao cortar o bolo, {ele|ela} pediu desculpas por estar “tão longe da festa”. No microfone.', '', 'do Microfone'],
    rival: ['%A mediu com os olhos a distância entre a mesa do canto e a sua. Contou os passos na saída.'],
    q: ['%A escolheria o canto, se perguntassem. Fez um sinal com a cabeça para você. Foi muito.', 'am'],
    v: ['Quem espera o banheiro não tem para onde ir. %A vendeu sete cotas na fila.', 'so', 'da Fila'],
    so1: ['%A ficou sozinh{o|a} na mesa do canto. Às dez, tinha gente esperando a vez de sentar com {ele|ela}.', '', 'da Mesa do Canto'],
    vazia: ['Ninguém ficou na mesa do canto. Ela terminou a festa com onze casacos e a melhor conversa, entre dois garçons.'],
    '*': [['A mesa do canto fica entre o banheiro e a caixa de som. %A e %B conversaram por gestos a noite toda e marcaram uma viagem.', 'am', 'do Canto'], ['Esqueceram da mesa do canto na hora do bolo. %A organizou uma comissão, e voltaram com o bolo inteiro.', '', 'do Bolo Tomado']]
  }
};
// criança em mesa de gente grande: A é a criança
X.CRI = [
  ['2f', '%A perguntou a %B se o segredo era aquele. Era.', 'seg', 'do Segredo'],
  ['2o', '%A perguntou a %B por que veio sozinh[o|a]. A mesa inteira se inclinou para ouvir.'],
  ['2e', '%B contou a do peixe. %A lembrou que na última festa o peixe era menor.', '', 'do Peixe'],
  ['2r', '%A levantou a mão no meio do discurso de %B. Queria saber se faltava muito.'],
  ['2v', '%A perguntou a %B se o negócio de agora era o mesmo que tinha dado errado com o tio. Fez-se um silêncio de restaurante caro.', 'br'],
  ['1s', '%A se escondeu embaixo da mesa e pediu segredo a %B. %B respondeu que não, obrigad[o|a], já tinha comido.'],
  ['1t', '%A sumiu às nove. %B montou uma busca com lanterna e setores. %A estava na busca.', '', 'da Busca'],
  ['3t', '%B mandou %A parar de correr. Às dez, %B corria atrás. Às onze, na frente.', 'am'],
  ['3z', '%A deu voltas na cadeira de %B até {ele|ela} cansar. %B acordou no meio de um forte de almofadas, com patente de capitão.', '', 'do Capitão'],
  ['3m', '%A trombou com %B no melhor ponto da cirurgia. Agora a história tem uma segunda parte.'],
  ['4c', '%A e %B esvaziaram a mesa dos doces em duas viagens. %A tem %n. %B pôs a culpa em %A.', 'am', 'dos Doces'],
  ['4t', '%B contou os docinhos. %A contou a %B que contaram errado, de boca cheia.'],
  ['4b', '%A ofereceu a %B um brigadeiro mordido. %B disse que era a coisa mais bonita que já fizeram por [ele|ela]. Repetiu isso até a sobremesa.'],
  ['5z', '%A e %B dormiram na mesma cadeira, com %i anos de diferença e a boca igualmente aberta.', 'foto', 'do Cochilo'],
  ['5h', '%A dormiu no colo de %B. %B não se mexeu por duas horas. Dava para ver que o braço já não era [dele|dela].', 'am'],
  ['kq', '%A puxou conversa com %B. Em dois minutos, %B estava explicando como funciona um guindaste. Ninguém ali sabia que %B sabia.', 'am', 'do Guindaste'],
  ['kp', '%A perguntou a %B quem manda no país. %B começou a responder. Quando terminou, %A tinha mais seis meses.'],
  ['kd', '%A subiu nos pés de %B e dançou assim, quatro músicas. %B foi embora descalç[o|a].', 'am', 'dos Pés'],
  ['kl', '%B pediu a %A que sorrisse. Em todas as fotos, %A mostra a língua. Em uma, %B também.']
];
// quando a mesa não tem história pronta (1 no fim: não serve para dois da mesma família)
X.QQ = [
  ['%A e %B não se conheciam e esqueceram de perguntar o nome. Às onze, já era tarde para perguntar. Vão se cumprimentar com medo pelo resto da vida.', '', 1],
  ['%A derrubou o copo em %B. %B derrubou o seu em %A, por educação.', 'am'],
  ['%A e %B descobriram que detestam o mesmo convidado. Não disseram o nome. Olharam para a mesa dele.', 'am'],
  ['%A foi embora com o casaco de %B. Devolveu em agosto, com um bilhete no bolso.', 'am'],
  ['%A contou uma piada. %B só entendeu no carro, e ligou para avisar.', 'am'],
  ['%A e %B beberam água do mesmo copo a noite toda, sem perceber. Na terça-feira, tinham a mesma gripe.', ''],
  ['%A e %B moraram na mesma rua, em décadas diferentes. Discutiram a padaria até a hora do bolo.', 'am', 1, 1],
  ['%A passou a festa chamando %B por outro nome. %B gostou do outro nome.', '', 1],
  ['%A pediu a %B que olhasse a bolsa um minutinho. Voltou à meia-noite. %B não tinha piscado.', 'am'],
  ['%A e %B disputaram a conta de luz mais alta. %A ganhou e ficou triste.', '', 0, 1]
];
// duas pessoas em mesas diferentes, sem história antes
X.LONGE = [
  ['%A chamou o garçom. %B achou que era com [ele|ela] e foi. Voltou com o pedido.', ''],
  ['%A e %B se cruzaram três vezes na fila do banheiro e disseram a mesma frase sobre a fila. Na quarta, só apontaram.', ''],
  ['%A dedicou uma música a “alguém muito especial”. %B agradeceu de longe, com a mão no peito. Não era para [ele|ela].', '', 'da Dedicatória'],
  ['%A trocou o cartão do próprio lugar para ficar perto de %B, que tinha trocado o [dele|dela] para ficar perto de %A. Continuaram longe.', ''],
  ['%A tirou as fotos oficiais. %B está em todas, de costas, comendo.', ''],
  ['%A e %B saíram de fininho, por portas diferentes, para não ter que se despedir. Deram de cara no estacionamento e fizeram um trato.', '']
];
X.SO = ['%A ficou com a mesa inteira. Pôs os pés numa cadeira, a bolsa em outra e disse que nunca foi a uma festa tão bem organizada.', 'Só %A sentou ali. O garçom acabou puxando uma cadeira. Falaram da vida até a hora de lavar os copos.'];
X.SOK = ['%A ficou com a mesa inteira. Juntou as quatro cadeiras e fez um ônibus. Às onze ainda tinha passageiro.'];
X.VAZIA = ['Ninguém sentou aqui. A mesa serviu de aeroporto para as bandejas.', 'Esta mesa ficou para quem quisesse chorar um pouco. Teve movimento.'];

// ======================================================================
// O LUGAR QUE SOBRA: sempre vem alguém que não estava na lista. %A trouxe %X, que sentou ao lado de %B. {m|f} aqui é o gênero de X, [m|f] o de B
// ======================================================================
X.PEN = [
  { id: 'errada', t: '%X entrou na festa errada. A certa era no salão do lado. Percebeu no bolo, ficou até o fim e mandou presente para as duas.', ap: 'da Festa Errada', f: 'pen' },
  { id: 'terap', t: '%A trouxe {o terapeuta|a terapeuta}. %X não anotou nada, mas levantou a sobrancelha duas vezes.', f: '' },
  { id: 'primo', t: '%X disse que era da família. Metade achou que era do seu lado, a outra metade achou que era do outro. Está em nove fotos.', ap: 'de %X', f: 'pen' },
  { id: 'cao', t: '%A trouxe um acompanhante. Era um cachorro, de gravata, com o nome no convite: %X. Sentou direito. Mais do que a mesa.', ap: 'do Cachorro', f: '', g: 'm', bicho: 1 },
  { id: 'gelo', t: '%X veio entregar o gelo e alguém puxou uma cadeira. Era a melhor conversa da festa. O gelo derreteu na calçada.', ap: 'do Gelo', f: 'pen' },
  { id: 'fim', t: '%A trouxe %X. Tinham terminado o namoro no estacionamento, cinco minutos antes. Entraram assim mesmo, por causa do presente.', f: '' },
  { id: 'carto', t: '%A trouxe {um vidente|uma vidente}. %X passou a festa olhando para o fundo do seu copo e dizendo “hum”.', ap: 'do Hum', f: 'hum' },
  { id: 'gemeo', t: 'Apareceu %X, a cara de %A. %A nunca tinha falado que tinha {irmão gêmeo|irmã gêmea}. Metade da mesa passou a noite contando coisas à pessoa errada.', f: 'pen', ge: 1 },
  { id: 'velha', t: 'Trouxeram uma senhora de noventa e dois anos, a dona %X, e cada carro achou que ela tinha vindo no outro. Dançou com todo mundo. Três famílias disputaram a carona.', ap: 'da Dona %X', f: 'pen', g: 'f', v: 92 },
  { id: 'music', t: '%A trouxe %X, que trouxe o violão. Sabia uma música. Sabia muito bem aquela música.', ap: 'da Mesma Música', f: '' },
  { id: 'mudo', t: '%A trouxe %X, que não fala a nossa língua. Foi quem mais riu, e sempre meio segundo antes dos outros.', f: 'pen' },
  { id: 'cobra', t: '%X não veio com ninguém. Veio atrás de %A, por causa de umas prestações. Comeu, dançou e, na saída, deu mais trinta dias.', ap: 'das Prestações', f: '' }
];
X.PENLADO = { // o que o lugar ao lado de B faz com o penetra (usa a mania de B)
  o: ['O lugar que sobrava era ao lado de %B. Às duas da manhã, %X e %B ainda estavam sentad~os|as~, e as cadeiras em volta já tinham ido embora.', 'na'],
  q: ['O lugar que sobrava era ao lado de %B, que falou com %X a noite toda. Com vocês, em trinta anos, nunca.', 'am'],
  f: ['Sentou ao lado de %B. Em vinte minutos, %B já sabia mais de %X do que %X.', ''],
  v: ['Sentou ao lado de %B e saiu com uma pasta.', 'so'],
  k: ['Sentou ao lado de %B, que perguntou: “você existe mesmo?”. %X demorou para responder.', ''],
  z: ['Sentou ao lado de %B, que acordou, olhou, achou normal e voltou a dormir.', ''],
  t: ['Sentou ao lado de %B, que exigiu ver o convite. Ficaram com o convite de outra pessoa como garantia.', ''],
  '*': ['O lugar que sobrava era ao lado de %B. Na saída, %B chamou você num canto: “de onde vocês se conhecem?”. Você ia perguntar o mesmo.', '']
};

// ======================================================================
// O FIM DA FESTA
// ======================================================================
X.AP = [['do Garfo', 'porque só sobrou um'], ['da Luz', 'que caiu às nove e voltou às dez, com todo mundo em outro lugar'], ['da Vela', 'que era de número errado e ninguém trocou'], ['do Sapato', 'que apareceu no lustre e nunca teve dono'], ['da Chuva', 'que entrou no salão por uma goteira em cima do bolo'], ['da Música Trocada', 'porque a valsa saiu acelerada e já era tarde para parar'], ['do Vaso', 'que saiu inteiro e chegou em três carros'], ['do Balão', 'que está no teto até hoje']];
X.FICOU = {
  na: ['%A e %B foram embora no mesmo carro.', '%A e %B ainda estavam no estacionamento às quatro.'], so: ['%A e %B têm um negócio. Está num guardanapo.', '%A e %B assinaram alguma coisa. Ninguém leu.'], am: ['%A e %B trocaram telefone.', '%A e %B já têm assunto para o ano que vem.'], br: ['%A e %B não se falam.', '%A e %B pediram para não sair na mesma foto.'], pa: '%A e %B voltaram a se falar.', foto: 'Uma foto de %A que vai parar numa parede.', gra: 'Um vídeo de %A, sem corte.',
  teen: '%A não perdoou você.', pen: '%X perguntou quando é a próxima.', hum: 'Um “hum” de %X, sem explicação.', seg: 'Uma coisa que agora %A também sabe.', ri: '%A te olha de outro jeito.', cri: '%A e %B, até a próxima festa.', pal: '%A e %B, toda terça, às oito, na aula de dança.', duv: 'Uma dúvida na cabeça de %A.', rio: 'Um rio que %A e %B querem ver de novo.', bar: 'Doze barcos de guardanapo.', cad: 'A sua cadeira, perto do banheiro da firma.', fig: 'Uma figurinha de %A chorando.', cup: '%A já está escolhendo a roupa de {padrinho|madrinha}.'
};
X.MAE = ['%Q arrumou as mesas em dez minutos. Pôs junto quem não se falava. “Já passou da hora”, disse, e foi ver o pudim.', '%Q separou só quem se gostava, para as pessoas circularem.', '%Q usou um critério que não quis explicar. Tinha a ver com o Natal de %W.', '%Q pôs quem estava sem par na mesma mesa e puxou uma cadeira para assistir.', '%Q arrumou todo mundo por altura, por causa das fotos.', '%Q pôs perto da comida quem elogia a comida.'];

// ======================================================================
// VOLTAS, de 3 a 30 anos depois. m: um dos dois morreu (A). p: peso no diário
// ======================================================================
X.VOLTA = {
  na: [
    { a: 3, b: 6, t: ['%A e %B, que se acharam %F, se casaram. Na lista das mesas, puseram você no canto. Disseram que foi homenagem.'] },
    { a: 7, b: 14, t: ['%A e %B brigam todo ano para decidir quem falou primeiro %F. Perguntaram a você. Você disse que foi o garçom.'] },
    { a: 6, b: 18, t: ['%A e %B se separaram. Pelo que contam, a culpa é de quem fez a lista das mesas. Você não respondeu.'], c: 'bad' },
    { a: 20, b: 30, t: ['%A e %B fizeram bodas. Tinha uma cadeira de plástico no meio da sala, com uma fita. Era a %D. Levaram embora sem pedir, na época.'] }],
  so: [
    { a: 3, b: 8, t: ['A firma de %A e %B abriu a segunda loja. Na parede tem um guardanapo emoldurado, com mancha de molho e tudo. É %D.'] },
    { a: 4, b: 12, t: ['O negócio que %A e %B inventaram %F fechou. Sobraram quatrocentas canecas. Você ganhou doze.'] },
    { a: 6, b: 15, din: 400, t: ['Chegou um envelope de %A e %B com %V e um bilhete: “comissão da mesa”. Ninguém tinha falado em comissão %F.'], c: 'good' }],
  br: [
    { a: 9, b: 20, t: ['%A e %B não se falam desde %S. Este ano se cumprimentaram no mercado, por distração. Voltaram do estacionamento para desfazer.'] },
    { a: 5, b: 15, t: ['Por causa de %A e %B, metade das pessoas comemora no dia 24 e metade no dia 25. Você janta duas vezes desde %S.'] },
    { a: 12, b: 28, t: ['%A ligou para %B e pediu desculpas pelo que disse %F. %B respondeu que já nem lembrava. Depois recitou a frase inteira, com a data.'] }],
  pa: [
    { a: 3, b: 9, t: ['%A e %B, que se acertaram %F, alugaram uma casa de praia ~juntos|juntas~. Brigaram pelo quarto. Voltaram no mesmo carro.'] },
    { a: 8, b: 20, i: 78, t: ['%A ficou uma semana no hospital. Quem dormiu na cadeira foi %B. A enfermeira perguntou se eram família, e %A demorou um pouco para dizer que sim.'] }],
  am: [
    { a: 3, b: 8, t: ['%A e %B caminham ~juntos|juntas~ às seis da manhã desde %S. Você soube por uma foto. A mesa era sua, e ninguém te chamou.'] },
    { a: 6, b: 16, t: ['Num almoço, %A terminou uma frase de %B. Alguém perguntou de onde ~os dois|as duas~ se conheciam. Ninguém lembrava. Você lembrava: %S.'] },
    { a: 5, b: 14, i: 65, t: ['%B se mudou, e quem carregou a geladeira foi %A. Isso começou numa mesa que você arrumou.'] }],
  cri: [
    { a: 14, b: 25, t: ['%A e %B, da mesa das crianças %D, dividem um apartamento. Ainda discutem quem comeu o último brigadeiro.'] },
    { a: 10, b: 18, t: ['%A e %B passaram no mesmo curso. Na foto da matrícula, fazem a mesma careta da foto %D.'] }],
  foto: [
    { a: 4, b: 15, t: ['Uma visita parou diante da foto de %A dormindo %F e perguntou se era arte. %A disse que sim.'] },
    { a: 10, b: 28, t: ['Trocaram os porta-retratos da estante. Saiu a formatura, saiu a viagem. A foto de %A dormindo %F ficou.'] }],
  gra: [
    { a: 5, b: 16, t: ['O vídeo de %A, feito %F, voltou a rodar. Alguém pôs legenda. %A reclamou da legenda e mandou para mais onze pessoas.'] }],
  teen: [
    { a: 9, b: 22, t: ['Você foi a uma festa organizada por %A. O seu lugar era na mesa das crianças. A cadeira tinha quarenta centímetros. %A veio perguntar se estava tudo bem.', '%A mandou o convite de uma festa, com o mapa das mesas. Tinha um círculo no seu nome. Era a mesa das crianças. Fazia anos que %A esperava por isso.'], c: 'good' }],
  pen: [
    { a: 3, b: 10, t: ['%X, que apareceu %F sem convite, continua vindo. Traz sobremesa. Já é tarde para perguntar quem é.'] },
    { a: 11, b: 26, t: ['Fizeram a árvore da família. %X está nela, num galho próprio, com uma interrogação a lápis. A interrogação é sua.'] }],
  hum: [
    { a: 5, b: 20, t: ['Você encontrou %X na fila da farmácia e perguntou, enfim, o que era aquele “hum” %D. %X olhou bem para você. “Hum”, disse.'] }],
  seg: [
    { a: 4, b: 18, t: ['%A se distraiu e contou a você uma coisa que ouviu %F. Você prometeu não contar. Agora são três.'] }],
  ri: [
    { a: 3, b: 12, t: ['%A te mandou um bolo no aniversário, sem motivo. Deve ser por causa do que ouviu %F. O bolo estava ótimo, o que irritou um pouco.'] }],
  pal: [
    { a: 3, b: 10, t: ['%A e %B ganharam o segundo lugar num concurso de dança de salão. Eram três casais. O troféu fica um mês em cada casa, por escrito.'] }],
  duv: [
    { a: 3, b: 12, t: ['%A mudou de ideia sobre tudo. Diz que começou com uma pergunta que fizeram %F. Está mais calm{o|a}, e com menos assunto.'] }],
  rio: [
    { a: 3, b: 9, t: ['%A e %B voltaram ao rio daquela história. O barco vazio ainda estava lá. Era de um senhor, que contou a do peixe do lado de lá.'] }],
  bar: [
    { a: 8, b: 22, t: ['Achado dentro de um livro: um barco de guardanapo, %D. Quem fez foi %A. Alguém escreveu o nome do barco, com letra de seis anos.'] }],
  cad: [
    { a: 3, b: 9, t: ['Você soube que %A conta até hoje, em toda reunião, de uma mesa ao lado do banheiro. Não diz de quem era a festa. Olha para você.'] }],
  fig: [
    { a: 3, b: 14, t: ['Um desconhecido, no ônibus, mandou para alguém a figurinha de %A chorando %F. Já saiu da família. Já saiu da cidade.'] }],
  cup: [
    { a: 3, b: 6, t: ['%B casou com a pessoa do ponche. %A foi {padrinho|madrinha} e contou no discurso como tudo começou %F. Em quarenta minutos, você apareceu uma vez, como “alguém”.'] }],
  ap: [
    { a: 6, b: 14, t: ['Alguém disse “igual na festa %N” e a mesa inteira riu. Quem riu mais nem era nascido.'] },
    { a: 15, b: 30, t: ['Discutiram o ano da festa %N. Cada um deu uma data. Todos concordaram com quem sentou ao lado de quem.'] }]
};
X.MORTE = [ // A morreu, B ficou
  'No velório de %A, %B ficou na última fila. Ninguém da família sabia quem era. Você sabia: %S.',
  '%B foi ao enterro de %A e guardou a cadeira do lado, com o casaco em cima, até o fim.',
  'Nas festas, %B ainda guarda uma cadeira para %A, com o casaco em cima. Você sabe por quê: %S.' // 2: a morte já tem anos
];
X.MORTEGRA = 'Depois do enterro de %A, alguém lembrou do vídeo %D. Viram até o fim e puseram de novo. Ninguém olhou a hora.';

// ======================================================================
// QUEM NÃO É DA FAMÍLIA MAS VEIO: [masculino, feminino, idade de, até, mania preferida, festas (vazio = todas; f firma, n não firma)]
// ======================================================================
X.EXTRA = [
  ['dentista da família', 'dentista da família', 45, 66, 'q', 'n'], ['ex-vizinho de porta', 'ex-vizinha de porta', 50, 78, 'f', ''], ['síndico do prédio', 'síndica do prédio', 48, 72, 't', 'n'],
  ['seu professor do terceiro ano', 'sua professora do terceiro ano', 62, 84, 's', 'n'], ['cabeleireiro', 'cabeleireira', 30, 58, 'f', ''], ['dono da padaria', 'dona da padaria', 46, 70, 'c', 'n'],
  ['despachante', 'despachante', 38, 64, 'v', ''], ['do almoxarifado', 'do almoxarifado', 40, 63, 'q', 'f'], ['do RH', 'do RH', 29, 52, 't', 'f'], ['do financeiro', 'do financeiro', 33, 60, 'p', 'f'], ['do comercial', 'do comercial', 26, 50, 'v', 'f'], ['da portaria', 'da portaria', 44, 66, 'e', 'f'], ['da contabilidade', 'da contabilidade', 24, 45, 'o', 'f'],
  ['um primo distante', 'uma prima distante', 34, 70, 'e', 'n'], ['um colega de escola', 'uma colega de escola', 0, 0, 'o', 'n'], ['o moço da academia', 'a moça da academia', 24, 42, 'd', ''], ['corretor de imóveis', 'corretora de imóveis', 30, 60, 'v', 'n'], ['um ex-chefe', 'uma ex-chefe', 50, 72, 'r', '']
];
X.EXKID = [['filho da vizinha', 'filha da vizinha'], ['neto de um convidado', 'neta de um convidado'], ['afilhado de alguém', 'afilhada de alguém'], ['filho do DJ', 'filha do DJ']];

// festas: n título, em "no ...", de "do ...", s "o ..."
X.FESTA = {
  cas: ['O seu casamento', 'no seu casamento', 'do seu casamento', 'o seu casamento'], bod: ['As suas bodas', 'nas suas bodas', 'das suas bodas', 'as suas bodas'],
  qui: ['Os 15 anos de %K', 'nos 15 anos de %K', 'dos 15 anos de %K', 'os 15 anos de %K'], for: ['A formatura de %K', 'na formatura de %K', 'da formatura de %K', 'a formatura de %K'],
  fil: ['O casamento de %K', 'no casamento de %K', 'do casamento de %K', 'o casamento de %K'], niv: ['Os seus %I anos', 'nos seus %I anos', 'dos seus %I anos', 'os seus %I anos'],
  fir: ['A festa da firma', 'na festa da firma de %Y', 'da festa da firma de %Y', 'a festa da firma de %Y'], alm: ['O jantar da família', 'naquele jantar de %Y', 'daquele jantar de %Y', 'aquele jantar de %Y'],
  del: ['O casamento de %K', 'no casamento de %K', 'do casamento de %K', 'o casamento de %K']
};
X.DESCOBERTA = ['🍽️ %N mandou a lista de quem não pode sentar perto de quem. É maior do que a lista de convidados.', '🍽️ Chegou o orçamento das mesas. Embaixo, %N escreveu a lápis: “e quem vai ficar com o tio?”.', '🍽️ %N desenhou as mesas num papel de pão, apagou tudo e perguntou se dava tempo de cancelar.'];
B.sys.mesa = { X };
})();
