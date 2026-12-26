/* BoboLife — televisão (tw_): os textos do seu programa de entrevistas. Só texto. CARREGAR DEPOIS de televisao_txt.js e ANTES de televisao.js.
   CV[quem] = { ent: entradas, p: [a educada, a que todo mundo quer, a que ninguém faria] com { q pergunta, b resposta de quem gosta de você, m de quem não gosta },
                v: { q o que perguntam de volta, r: [[botão, reação, pontos]] }, dia: a linha do diário, cc: legendas }
   m pode faltar: aí a resposta é uma só. Um campo pode devolver '' quando falta alguma coisa na vida: a pergunta não aparece. */
'use strict';
(function () {
const B = window.B, X = B.sys && B.sys.televisaoTxt; if (!X) return;

X.TOM = [['A educada', '☕'], ['A que todo mundo quer', '🍿'], ['A que ninguém faria', '🧨']];
X.NOMES = [
  x => 'Não Repara a Bagunça', x => `Boa Noite, ${x.M}`, x => 'Encosta a Porta', x => `Sofá de ${x.M}`, x => 'Já Estamos no Ar?', x => `Vai Lá, ${x.M}`, x => 'Quem Mais Vem?', x => 'Só Entrei Pra Ver', x => `${x.M} Quer Saber`, x => 'Tira o Sapato', x => 'Conversa de Elevador', x => `Fala Baixo, ${x.M}`
];
X.SOFA = [ // [nome, o que se diz dele]
  ['Mostarda, de veludo', 'Noventa quilos. Entrou no estúdio antes da parede.'],
  ['O da sua casa', 'A sala ficou só com o tapete.'],
  ['Três cadeiras de plástico', 'Eram quatro. Uma fez o teste.']
];
X.HORA = [ // [nome, a frase, "às…"]
  ['De manhã, às sete', 'Audiência com pão na mão', 'às sete da manhã'],
  ['De noite, às dez e meia', 'Todo mundo no sofá, meio dormindo', 'às dez e meia da noite'],
  ['De madrugada, às três', 'Pouca gente vê. Ninguém cancela', 'às três da manhã']
];
X.CONVITE = [
  x => 'A Bobo TV ofereceu um horário, um cenário e meia equipe. A outra meia é a mesma, de boné.',
  x => 'A Bobo TV quer um programa seu. Mandaram o contrato, uma caneca e a planta do cenário, que já veio regada.'
];
X.SOFA_CC = { b: ['[APLAUSOS]', '[RISOS]', '[RISOS E PALMAS]', '[ALGUÉM SUSPIRA]', '[AAAH]', '[RISO COM RONCO]', '[UMA SENHORA BATE NO JOELHO]'], m: ['[SILÊNCIO]', '[IIIH]', '[OOOH]', '[UM GARFO CAI NA PRODUÇÃO]', '[RISO DE UMA PESSOA SÓ]', '[A BANDA PROCURA UMA MÚSICA]', '[ALGUÉM TOSSE]'], e: ['[APLAUSOS]', '[A BANDA TOCA QUASE CERTO]', '[PALMAS. O CARTAZ MANDOU]', '[PLATEIA EM PÉ, PARA VER MELHOR]'] };

X.CV = {
  mae: {
    ent: [x => 'A sua mãe entrou, ajeitou uma almofada, ajeitou a sua gola e só então reparou na plateia.', x => 'A sua mãe trouxe um pote. Ninguém da produção teve coragem de perguntar de quê.'],
    p: [
      { q: x => '“Mãe, como eu era quando criança?”', b: x => x.pw ? `“A primeira palavra foi ‘${x.pw}’. A segunda foi reclamação.” Ela sorriu. “Igualzinh${x.o1} a agora, só que cabia no colo.”` : `“Igualzinh${x.o1} a agora”, disse ela. “Só que cabia no colo.” O moço da câmera dois pediu um minuto.`, m: x => '“Difícil.” Ela pensou melhor. “Difícil e de galocha. Quatro meses de galocha, no seco.”' },
      { q: x => '“Qual foi a pior coisa que eu já aprontei?”', b: x => '“Eu prometi que nunca ia contar.” Contou. Levou um bloco inteiro e tinha efeito sonoro.', m: x => '“Este programa”, disse ela.' },
      { q: x => '“O que a senhora queria que eu fosse?”', b: x => '“Alguém que almoça.” Abriu o pote. Era o seu almoço.', m: x => '“Dentista”, disse ela, antes de você terminar a pergunta. Fazia anos que estava pronta.' }
    ],
    v: { q: x => '“E você, por que não me ligou na terça?”', r: [['“Eu estava trabalhando”', x => '“Às onze da noite?” A plateia inteira tirou o celular do bolso e ligou para a mãe.', 2], ['“Estou ligando agora”', x => '“Com oitocentas pessoas ouvindo.” Mas ela gostou. Dá para ver no minuto vinte e dois.', 3]] },
    dia: x => `A sua mãe foi ao “${x.pr}” e arrumou a sua gola ao vivo.`
  },
  pai: {
    ent: [x => 'O seu pai entrou, bateu no braço do sofá com o nó do dedo e disse: “isso aqui é compensado”.', x => 'O seu pai entrou pelo lado errado, cumprimentou os três câmeras e perguntou se era ali.'],
    p: [
      { q: x => '“Pai, você está confortável?”', b: x => '“Estou. Quanto custou este sofá?” Você disse. Ele levantou e foi olhar de novo, por baixo.', m: x => '“Já estive em lugar pior.” Uma pausa. “Não me lembro de qual.”' },
      { q: x => '“Você tem orgulho de mim?”', b: x => '“Eu comentei com o pessoal”, disse ele. Quem tem pai sabe o tamanho disso. A primeira fila tinha.', m: x => '“Isso a gente conversa em casa.” Olhou para o relógio. A plateia inteira sentiu o relógio.' },
      { q: x => '“Você já chorou por minha causa?”', b: x => '“Uma vez, no estacionamento. Eu disse que era o sol.” “E era?” “Chovia.”', m: x => '“Eu não choro. Eu respiro fundo na garagem.”' }
    ],
    v: { q: x => '“Agora me diga uma coisa: isso aqui dá para viver?”', r: [['“Dá, pai”', x => '“E quando acabar?” Ele já tinha uma ideia. Envolvia um trailer.', 2], ['“Mais ou menos”', x => `Ele tirou a carteira ali mesmo, no ar, e te deu ${x.R$(50)}. Você pegou. Foi o pico de audiência do ano.`, 4, 50]] },
    dia: x => `O seu pai foi ao “${x.pr}” e perguntou quanto custou o sofá.`
  },
  irmao: {
    ent: [x => `${x.n} entrou fazendo a dancinha que vocês inventaram na infância. Você fez o final.`, x => `${x.n} sentou e disse para a câmera: “Eu sou a parte da família que devolve o carregador.”`],
    p: [
      { q: x => '“O que você achou do cenário?”', b: x => '“Parece a sala da tia, com dinheiro.” Parece mesmo. Você nunca mais viu outra coisa.', m: x => `“Caro”, disse ${x.n}, e deixou a palavra trabalhar sozinha.` },
      { q: x => '“Quem era o xodó lá de casa?”', b: x => '“O micro-ondas.” Ninguém riu na família. Era verdade.', m: x => '“Olha onde cada um está sentado e pergunta de novo.”' },
      { q: x => '“Quem quebrou aquele vaso, afinal?”', b: x => '“Fui eu. Você ficou de castigo duas semanas, e eu te levei pudim.” Faltava só essa peça na sua infância.', m: x => `“Você”, disse ${x.n}, e olhou para a lente. “Eu esperei a vida inteira por uma câmera ligada.”` }
    ],
    v: { q: x => '“Posso mandar um beijo para uma pessoa?”', r: [['“Pode”', x => 'Mandou para dezenove, com nome e sobrenome. O sétimo era um dentista, a trabalho.', 2], ['“O tempo acabou”', x => '“Está vendo? Era assim no banco de trás do carro.” A plateia escolheu um lado. Não foi o seu.', 3]] },
    dia: x => `${x.sN} foi ao “${x.pr}”, e a história do vaso foi reaberta em rede nacional.`
  },
  irmao2: {
    ent: [x => `${x.n} chegou com uma foto antiga: vocês, de fantasia de abacaxi. A produção já tinha ampliado.`],
    p: [
      { q: x => '“Você está bem?”', b: x => '“Estou. Você está?” “Estou.” Foi a conversa mais profunda entre vocês em dez anos. A plateia não entendeu por que parecia tanto.', m: x => '“Isso é da entrevista ou é de verdade?” Você ficou sem ficha para essa.' },
      { q: x => `“Quem puxou ${x.gen}?”`, b: x => `“Você, quando dirige.” Você quis discordar, com o dedo levantado, igual a ${x.gen === 'o pai' ? 'ele' : 'ela'}.`, m: x => '“Nenhum de nós dirige tão bem.” Foi elogio, para alguém.' },
      { q: x => '“O que você falou de mim no grupo sem mim?”', b: x => `“Que você ia descobrir o grupo.” Mostrou. O nome era “Grupo sem ${x.M}”. Só tinha mensagem combinando o seu aniversário.`, m: x => `${x.n} pegou o celular, leu alguma coisa e guardou. “Nada.” O país inteiro ouviu o celular vibrar mais nove vezes.` }
    ],
    v: { q: x => '“E aquele dinheiro que eu te devo?”', r: [['“Que dinheiro?”', x => `“Obrigad${x.o}”, disse ${x.n}, e apertou a sua mão olhando para a câmera. Era um golpe. Um golpe lindo.`, 3], [x => `“${x.R$(42)}”`, x => `${x.E} trouxe trocado. Contou na mesinha. Faltavam dois.`, 2, 42]] },
    dia: x => `${x.sN} levou ao “${x.pr}” uma foto sua de fantasia de abacaxi. Já está em caneca.`
  },
  conjuge: {
    ent: [x => `${x.n} entrou, e vocês se cumprimentaram com um aperto de mão. Ninguém soube explicar depois.`, x => `${x.n} sentou e tirou um fio da sua roupa sem interromper a sua apresentação.`],
    p: [
      { q: x => `“Como é ${x.casa ? 'morar' : 'namorar'} comigo?”`, b: x => '“Às vezes eu chego, e a luz já está acesa. É isso.” A pessoa da legenda parou de digitar por um instante.', m: x => `“${x.casa ? 'Morar' : 'Namorar'}? Você passa lá.”` },
      { q: x => x.casa ? '“Quem manda em casa?”' : '“Quem manda: eu ou você?”', b: x => 'Vocês responderam ao mesmo tempo, cada qual apontando para o lado oposto. Depois apontaram juntos para a pessoa que serve o café.', m: x => `“O entregador”, disse ${x.n}. “É quem mais vai lá.”` },
      { q: x => '“Você já leu as minhas mensagens?”', b: x => '“Uma. Era a lista do mercado. Você tinha escrito ‘flores’ e riscado ‘pilha’.”', m: x => '“Não precisei. Você lê em voz alta.”' }
    ],
    v: { q: x => '“Você sabe que dia é hoje?”', r: [['“Claro”', x => '“Então fala.” Foram nove segundos. Um telespectador mediu. Era o aniversário do sofá.', 3], ['“Não”', x => '“Nem eu. Estava torcendo para você saber.” Foi a resposta mais aplaudida da temporada.', 3]] },
    dia: x => `Você entrevistou ${x.seu} no “${x.pr}”. Vocês se cumprimentaram com um aperto de mão.`
  },
  ex: {
    ent: [x => `${x.n} entrou com uma caixa de papelão. “Já que eu vinha, trouxe as suas coisas.”`, x => `${x.n} sentou do lado esquerdo do sofá. Sempre foi o lado ${x.d}.`],
    p: [
      { q: x => '“O que você tem feito?”', b: x => '“Tenho dormido no meio da cama.” Metade da plateia aplaudiu de pé. A outra metade estava acompanhada.', m: x => '“Terapia.” Acenou para a câmera dois. Alguém, em algum lugar, acenou de volta.' },
      { q: x => '“Por que a gente acabou?”', b: x => '“Por causa da louça, e de um monte de coisa que a gente chamava de louça.” Naquela noite, o país inteiro lavou a louça.', m: x => '“Eu trouxe uma lista.” Era frente e verso.' },
      { q: x => '“Quem saiu ganhando?”', b: x => '“O vizinho de baixo. Dorme, agora.” Vocês riram juntos, na mesma hora, do mesmo jeito. Deu até pena.', m: x => '“Eu fiquei com a panela boa.” Você não tinha percebido. Foi conferir em casa. Era verdade.' }
    ],
    v: { q: x => '“E você, sente falta de alguma coisa?”', r: [['“Do seu arroz”', x => `“Era de pacote”, disse ${x.n}. Você olhou para baixo. Eram os melhores anos da sua vida, em saquinho.`, 3], ['“De nada”', x => `${x.n} tirou da caixa o seu casaco preferido. “Então vou levar de volta.” Você estendeu a mão rápido demais. Passou em câmera lenta a semana toda.`, 4]] },
    dia: x => `${x.n}, ${x.g2('seu ex', 'sua ex')}, foi ao “${x.pr}” com uma caixa de papelão.`
  },
  filho: {
    ent: [x => x.i < 13 ? `${x.n} entrou correndo, sentou e perguntou se podia mexer na câmera. Já estava mexendo.` : x.i < 20 ? `${x.n} entrou olhando para o chão, com a roupa que você pediu para não usar.` : `${x.n} entrou, te chamou pelo nome artístico e fez a reverência. Você mereceu.`],
    p: [
      { q: x => '“Como foi o seu dia?”', b: x => `“Normal.” Você olhou. “Tá. Foi bom.” Foi a entrevista mais longa que ${x.e} já te deu.`, m: x => '“Normal.” Você esperou. A plateia esperou. O contrarregra esperou. Era só isso.' },
      { q: x => `“Como é ter ${x.pm} na televisão?”`, b: x => '“É bom. Dá para abaixar o volume.”', m: x => '“Eu te vejo mais daqui do que de lá de casa.” Ninguém aplaudiu. Foi a frase mais repetida do ano.' },
      { q: x => '“O que você nunca me contou?”', b: x => '“Fui eu que pus o controle remoto no congelador.” “Por quê?” “Ele parecia quente.”', m: x => `${x.n} olhou para você, olhou para a câmera e disse: “Depois.” A audiência subiu quatro pontos só com o “depois”.` }
    ],
    v: { q: x => '“Posso apresentar um pouco?”', r: [['“Pode”', x => `${x.n} sentou na sua poltrona, cruzou as pernas igualzinho a você e perguntou: “E a família?” Você não soube responder na hora.`, 4], ['“Outro dia”', x => '“Foi o que você falou do cachorro.” O público lembrava do cachorro. Você não.', 2]] },
    dia: x => `${x.sN} foi ao “${x.pr}” e respondeu “normal” para o país inteiro.`
  },
  neto: {
    ent: [x => `${x.n} entrou, olhou o cenário e perguntou se era de verdade ou se era antigo.`],
    p: [
      { q: x => `“Você sabe o que ${x.vv} faz?”`, b: x => '“Fala com as pessoas, e elas vão embora felizes.” Você mandou bordar isso numa almofada.', m: x => '“Senta.”' },
      { q: x => '“O que você acha dos meus vídeos antigos?”', b: x => '“Gosto. Parece que todo mundo estava com calor.”', m: x => '“Vi um. Achei que tinha travado.” Era uma pausa dramática.' },
      { q: x => '“Quem é mais legal: eu ou o celular?”', b: x => '“Você. O celular não tem cheiro de casa.”', m: x => `${x.n} pensou por catorze segundos. A direção pôs um relógio na tela.` }
    ],
    v: { q: x => '“Quando você era criança já existia domingo?”', r: [['“Já existia”', x => '“E o que vocês faziam sem nada?” “Domingo”, você disse. A plateia com mais de sessenta se levantou.', 3], ['“Fui eu que inventei”', x => `${x.n} acreditou. Contou na escola. A professora mandou um bilhete agradecendo.`, 4]] },
    dia: x => `${x.sN} foi ao “${x.pr}” e perguntou se o cenário era de verdade ou se era antigo.`
  },
  avo: {
    ent: [x => `${x.SN} entrou, beliscou a sua bochecha e disse para a câmera que você não come.`],
    p: [
      { q: x => `“${x.g2('Vô', 'Vó')}, está gostando do programa?”`, b: x => '“Gosto muito. Vejo de pé, para não dormir.”', m: x => '“Passa na hora do meu remédio.” Não passa. Só queria que constasse.' },
      { q: x => '“Qual é o segredo da família?”', b: x => '“A receita do bolo estava atrás do pacote.” Três parentes desligaram a televisão.', m: x => '“Sobrenome, a gente escolheu num para-choque.” Você olhou para o crachá pelo resto do bloco.' },
      { q: x => `“${x.g2('O senhor', 'A senhora')} já foi ${x.g2('preso', 'presa')}?”`, b: x => '“Uma vez, e foi injusto. O galo era meu.”', m: x => `“Quem te contou?”, disse ${x.e}, e segurou a sacola com as duas mãos.` }
    ],
    v: { q: x => '“Já comeu?”', r: [['“Já”', x => `“O quê?” Você listou. ${x.E} corrigiu a lista.`, 2], ['“Ainda não”', x => `${x.E} abriu a sacola ali mesmo. Eram nove pastéis: um para cada câmera e seis para você.`, 4]] },
    dia: x => `${x.sN} foi ao “${x.pr}” e disse ao país que você não come.`
  },
  amigo: {
    ent: [x => `${x.n} entrou, abraçou o assistente de palco achando que era você e, por educação, não desfez.`, x => `${x.n} entrou com um presente. Era o seu carregador.`],
    p: [
      { q: x => '“De onde a gente se conhece?”', b: x => '“De antes”, e não explicou. Não precisava. A plateia ficou com inveja.', m: x => `“Da lista de contatos”, disse ${x.n}. “Mudei de número em março. Você ainda não sabe.”` },
      { q: x => '“Como eu era antes da fama?”', b: x => '“Igual, só que devolvia as coisas.” Faltam um casaco, dois livros e uma panela.', m: x => '“Atendia.”' },
      { q: x => '“Quanto você quer para apagar aquela foto?”', b: x => `“Qual delas?” O público pediu para ver. ${x.n} tem senso de honra: mostrou só a segunda pior.`, m: x => `“Já vendi”, disse ${x.n}. Riu. Você riu. Ficou a dúvida.` }
    ],
    v: { q: x => '“Lembra do que a gente prometeu?”', r: [['“Lembro”', x => `“Então fala.” Você falou, no ouvido. ${x.n} concordou com a cabeça. Chegaram oitocentas cartas perguntando.`, 4], ['“Não lembro”', x => `“Ainda bem. Ia dar cadeia”, disse ${x.n}, e mudou de assunto com muita classe.`, 3]] },
    dia: x => `${x.n} foi ao “${x.pr}” e quase contou o que vocês prometeram não contar.`
  },
  amigo2: {
    ent: [x => `${x.n} chegou atrasad${x.o} e pediu desculpas do jeito de sempre: pondo a culpa numa ponte.`],
    p: [
      { q: x => '“O que você está achando da minha vida?”', b: x => '“Corrida.” Pôs a mão no seu ombro. “Aparece lá. Leva pão.”', m: x => '“Eu acompanho pela sua assessoria.”' },
      { q: x => '“Qual foi a minha pior ideia?”', b: x => '“A do barco.” Você tinha esquecido do barco. Agora ninguém mais esquece do barco.', m: x => '“Quer em ordem de data ou de prejuízo?”' },
      { q: x => '“Você já me chamou só por causa do carro?”', b: x => '“Três mudanças e uma geladeira.” Silêncio. “Mas nas outras vezes era você.”', m: x => '“Já.” Uma pausa. “Você ainda tem o carro?”' }
    ],
    v: { q: x => '“Se tudo isso acabar, o que sobra?”', r: [['“Você, pelo jeito”', x => `“Nem pagando.” ${x.n} ficou com o olho cheio e pôs a culpa no refletor.`, 4], ['“O sofá”', x => `${x.n} deitou nele, com sapato e tudo. “Então eu fico com este lado.”`, 3]] },
    dia: x => `${x.n} lembrou, no “${x.pr}”, da sua ideia do barco. Você tinha conseguido esquecer o barco.`
  },
  rival: {
    ent: [x => `${x.n} entrou sem olhar para você, cumprimentou a plateia, uma pessoa de cada vez, e sentou na sua poltrona.`, x => `${x.n} chegou duas horas mais cedo, “para escolher o lado do rosto”.`],
    p: [
      { q: x => '“Tudo bem com você?”', b: x => '“Melhor do que você naquela foto de março.” Riu. Era a primeira vez que você ouvia aquela risada a favor.', m: x => `“Estou ótim${x.o}.” A palavra sentou no meio do sofá, entre vocês, e não saiu mais.` },
      { q: x => `“O que aconteceu de verdade na história ${x.hist}?”`, b: x => `${x.E} contou. Era a mesma história, com você fazendo papel de vilão. Era boa. Você quase torceu para ${x.e}.`, m: x => '“A sua versão ou a que aconteceu?” A plateia fez “ih” em três vozes.' },
      { q: x => '“Você já torceu por mim?”', b: x => '“Uma vez, baixinho. O meu cachorro estranhou.”', m: x => '“Já. Contra.” A plateia levou quatro segundos para entender e quarenta para parar de aplaudir.' }
    ],
    v: { q: x => '“Agora eu. O que você faria sem mim?”', r: [['“Dormiria melhor”', x => `“Mentira”, disse ${x.n}. “Você ia procurar outra pessoa. E ia sair pior.”`, 3], ['“Metade do que eu fiz”', x => `${x.n} ficou sem resposta pela primeira vez na vida. Pediu para cortar. Era ao vivo.`, 5]] },
    dia: x => `${x.n} foi ao “${x.pr}”, sentou na sua poltrona e não devolveu.`
  },
  professora: {
    ent: [x => `Dona ${x.n}, sua professora do terceiro ano, entrou devagar, olhou o estúdio e mandou a plateia sentar direito. A plateia sentou.`],
    p: [
      { q: x => '“A senhora se lembra de mim?”', b: x => '“Terceira carteira, perto da janela. Você olhava para fora, e eu fingia que não via.”', m: x => '“Lembro da sua letra.” Tirou os óculos. “Comprei estes por causa dela.”' },
      { q: x => '“Eu ia bem na escola?”', b: x => '“Ia. Eu é que não sabia se devia te contar.”', m: x => 'Ela abriu a bolsa e tirou o boletim. “Trouxe. Você lê ou eu leio?”' },
      { q: x => '“A senhora corrigia tudo mesmo?”', b: x => '“Sessenta provas por noite. Às vezes eu só olhava o nome.” Você não perguntou o que ela fazia quando o nome era o seu.', m: x => '“Tudo. E a sua eu lia para o meu marido.”' }
    ],
    v: { q: x => '“Quanto é sete vezes oito?”', r: [['“Cinquenta e seis”', x => '“Viu? Não doeu.” Ela colou uma estrelinha na sua testa. Você apresentou o resto do programa com ela.', 4], ['“A senhora não mudou nada”', x => '“Isso não foi o que eu perguntei.” Você disse cinquenta e quatro. A audiência errou junto, com carinho.', 4]] },
    dia: x => `A sua professora do terceiro ano foi ao “${x.pr}” e mandou a plateia sentar direito.`
  },
  sindico: {
    ent: [x => `${x.n}, que cuida do seu prédio, entrou com uma prancheta, contou a plateia e avisou que passava do permitido.`],
    p: [
      { q: x => '“Está tudo em ordem no prédio?”', b: x => `“Com você aqui, está silencioso.” A plateia riu. ${x.n} anotou que a plateia riu.`, m: x => `“Consta uma pendência sua.” Leu em voz alta. Era uma bicicleta de ${x.ano - 6}.` },
      { q: x => '“Quem é que anda de salto de madrugada?”', b: x => '“O nome eu não digo. Digo o apartamento.” Disse.', m: x => '“Você.” A plateia olhou para os seus pés.' },
      { q: x => '“Para onde vai o dinheiro do condomínio?”', b: x => `${x.n} mostrou a planilha inteira, linha por linha, durante vinte e dois minutos. Não faltava nada. Foi a coisa mais triste que já passou na televisão.`, m: x => `“Intervalo”, disse ${x.n}. Não é ${x.n} quem chama o intervalo. Mesmo assim, entrou o intervalo.` }
    ],
    v: { q: x => '“Posso pôr um aviso no elevador dizendo que você mora lá?”', r: [['“Pode”', x => 'Pôs. No dia seguinte, embaixo, alguém tinha escrito: “e daí?”.', 3], ['“Não”', x => 'Pôs um aviso dizendo que você não quer aviso.', 4]] },
    dia: x => `Quem cuida do seu prédio foi ao “${x.pr}” e leu uma pendência sua ao vivo.`
  },
  vizinho: {
    ent: [x => `${x.n}, que mora ao seu lado, entrou e deu três batidinhas no braço do sofá, por costume.`],
    p: [
      { q: x => '“Eu faço muito barulho?”', b: x => '“Faz. Mas é barulho de gente. Eu já morei ao lado de silêncio.”', m: x => `${x.n} pôs um gravador na mesinha e apertou o botão. Era você, às duas da manhã, procurando a tampa de um pote.` },
      { q: x => '“O que dá para ouvir pela parede?”', b: x => '“Que você canta bem até o refrão.”', m: x => '“Tudo. Parabéns pelo exame.”' },
      { q: x => '“Fui eu que fiquei com a sua furadeira?”', b: x => '“Foi. Mas eu já tinha ficado com a de outra pessoa.” Existe uma furadeira só no bairro. Ninguém sabe de quem.', m: x => '“Foi.” Trouxe a nota fiscal, plastificada.' }
    ],
    v: { q: x => '“E você, se muda quando?”', r: [['“Nunca”', x => `“Então me ensina o refrão”, disse ${x.n}. “Já que é para sempre.”`, 3], ['“Qualquer dia desses”', x => `A plateia fez “ah”. ${x.n} também, um pouco depois, e mais baixo.`, 3]] },
    dia: x => `${x.n}, que mora ao seu lado, contou no “${x.pr}” o que dá para ouvir pela parede.`
  },
  fa: {
    ent: [x => `${x.n}, que te escreve cartas ${x.anosF}, entrou com um crachá feito em casa e passou o primeiro bloco em pé.`],
    p: [
      { q: x => '“O que você quer me perguntar?”', b: x => `“Nada. Eu queria ver se você piscava.” Você piscou. ${x.n} anotou.` },
      { q: x => '“Qual foi a minha melhor fase?”', b: x => '“Aquela que ninguém gostou.” Você também acha. Nunca tinha dito em voz alta.' },
      { q: x => x.f2 ? '“Você já desistiu de mim?”' : '', b: x => `“Em ${x.ano - 2}, por uma semana. Foi uma semana horrível. Na segunda eu voltei.”` }
    ],
    v: { q: x => '“Você lê mesmo as cartas?”', r: [['“Todas”', x => `“Então qual foi a última?” Você recitou inteira. ${x.n} chorou, a produção chorou, o correio mandou um telegrama.`, 5], ['“Algumas”', x => '“Eu sei. As compridas, não.” E te deu uma curta, ali na hora. Dizia: “oi”.', 4]] },
    dia: x => `${x.n}, que te escreve cartas ${x.anosF}, foi ao “${x.pr}” conferir se você piscava.`
  },
  portao: {
    ent: [x => `${x.n}, que passou anos fotografando o seu portão, entrou pela porta pela primeira vez. Sem a câmera, não sabia onde pôr as mãos.`],
    p: [
      { q: x => '“Aceita um café?”', b: x => '“Aceito. O seu é às sete e dez, sem açúcar, de meia.” Você tirou os olhos da xícara bem devagar.' },
      { q: x => '“Qual foi a foto mais cara?”', b: x => '“A do chinelo trocado. Pagou a minha cozinha.” Mostrou a cozinha. Um dos azulejos é o seu pé.' },
      { q: x => '“Qual foto você não vendeu?”', b: x => `Tirou do bolso: você no portão, de noite, olhando a rua, esperando alguém chegar. “Essa não era notícia.”` }
    ],
    v: { q: x => '“Posso tirar uma, com você sabendo?”', r: [['“Pode”', x => `Saiu péssima. “Eu já imaginava”, disse ${x.n}. “Você só presta distraíd${x.o1}.”`, 4], ['“Melhor não”', x => `“Tudo bem. Amanhã eu volto escondid${x.o}.” Parecia uma gentileza. Era.`, 3]] },
    dia: x => `${x.n}, que fotografava o seu portão, entrou pela porta da frente do “${x.pr}”.`
  },
  assessor: {
    ent: [x => `${x.n}, que cuida das suas frases, sentou e tampou o microfone com a mão, por reflexo.`],
    p: [
      { q: x => '“Como é trabalhar comigo?”', b: x => '“Sem comentários.” A plateia riu. “Não, é sério. Está no contrato.”' },
      { q: x => '“Qual foi o maior incêndio que você apagou?”', b: x => `“O de ontem.” Não saiu nada ontem. “De nada”, disse ${x.n}.` },
      { q: x => '“Quais boatos sobre mim você inventou?”', b: x => '“Os bons.” Em casa, o país inteiro refez as contas dos últimos dez anos.' }
    ],
    v: { q: x => '“Você vai mesmo me perguntar isso ao vivo?”', r: [['“Vou”', x => `${x.n} levantou, desligou um cabo e sentou de novo. Vocês voltaram ao ar onze minutos depois, falando de receitas.`, 4], ['“Melhor não”', x => `“Foi a melhor entrevista da sua carreira”, disse ${x.n}. Ninguém viu. É esse o trabalho.`, 1]] },
    dia: x => `${x.n}, que cuida das suas frases, foi ao “${x.pr}” e não disse nenhuma.`
  },
  caixa: {
    ent: [x => `${x.n}, de “O Último Centavo”, contou as almofadas e sentou na beirada, para não gastar o sofá.`],
    p: [
      { q: x => '“Quer uma água?”', b: x => `“Quanto é?” Você disse que era de graça. ${x.E} bebeu e guardou o copo no paletó.` },
      { q: x => '“Quanto você já juntou na vida?”', b: x => `“O suficiente para não dizer.” E piscou. Foi a primeira piscada ${x.d} na televisão. Os jornais mediram.` },
      { q: x => '“Você já deu dinheiro porque quis?”', b: x => '“Uma vez, no sinal.” Pausa. “Depois voltei para buscar o troco.”' }
    ],
    v: { q: x => x.cx.r === 'e' ? `“Em ${x.cx.y}, no meu guichê, você me respondeu ‘${x.cx.a}’. Quer corrigir?”` : `“Em ${x.cx.y} você levou ${x.cx.v0} do meu guichê. Ainda tem?”`,
      r: [[x => x.cx.r === 'e' ? `“Era ‘${x.cx.c}’”` : '“Gastei tudo”', x => x.cx.r === 'e' ? `“Agora?” Tirou o livro-caixa do paletó, achou a página, riscou, escreveu e carimbou. Não pagou nada.` : `${x.n} pediu licença, foi até o corredor e voltou com os olhos vermelhos. “No quê?”`, 4], [x => x.cx.r === 'e' ? '“Mantenho a resposta”' : '“Está tudo guardado”', x => x.cx.r === 'e' ? `${x.n} se levantou e apertou a sua mão. “Ninguém nunca tinha mantido.”` : `${x.n} segurou o seu braço. “Posso visitar?”`, 5]] },
    dia: x => `${x.n}, de “O Último Centavo”, foi ao “${x.pr}” e perguntou o preço da água.`
  },
  pet: {
    ent: [x => x.sp === 'Gato' ? `${x.n} entrou, andou por cima da mesa, derrubou a caneca e só então olhou para você.` : x.sp === 'Cachorro' || x.sp === 'Caramelo' ? `${x.n} entrou na coleira, cheirou o cenário inteiro e escolheu a sua poltrona.` : `${x.n} entrou no colo do contrarregra e foi ${x.g2('posto', 'posta')} no sofá com muito cuidado. Ficou.`],
    p: [
      { q: x => `“Está gostando do estúdio, ${x.n}?”`, b: x => `${x.n} olhou para a luz. Foram trinta segundos no ar. Ninguém no país trocou de canal.` },
      { q: x => `“Quem é a coisa mais linda deste mundo?”`, b: x => `A plateia inteira respondeu por ${x.n}, em coro. Um operador de câmera precisou ser substituído.` },
      { q: x => '“Foi você que comeu o meu contrato?”', b: x => `${x.n} desviou o olhar. O advogado da emissora pediu a fita.` }
    ],
    v: { q: x => `${x.n} ficou olhando fixo para o seu bolso.`, r: [['Dar o petisco', x => 'Foi a primeira entrevista da história encerrada por suborno.', 5], ['Mostrar a mão vazia', x => `${x.n} deu as costas para você até os créditos. O abaixo-assinado a favor ${x.d} passou de quatro mil nomes.`, 5]] },
    dia: x => `${x.n} foi ao “${x.pr}”, não disse nada e deu a melhor entrevista do ano.`
  },
  vida: { // alguém da estante "Suas vidas"
    ent: [x => `Ninguém da produção lembra de ter convidado ${x.n}. ${x.E} sentou como quem já conhecia o sofá. A câmera três perdeu o foco e não achou mais.`],
    p: [
      { q: x => '“A gente se conhece?”', b: x => `“De vista.” ${x.n} olhou para as suas mãos. “Você passa os anos com mais cuidado do que eu passava.”` },
      { q: x => '“O que você fazia da vida?”', b: x => `“Vivi ${x.i} anos. Na época achei pouco. Depois vi que coube tudo, menos arrumar a gaveta.”` },
      { q: x => '“Como é que termina?”', b: x => '“Rápido.” Pensou um pouco. “E dá uma vontade enorme de começar outra.”' }
    ],
    v: { q: x => '“E você? Está anotando o que importa?”', r: [['“Estou”', x => '“Então leia, de vez em quando.” A luz piscou. O sofá estava vazio e ainda morno.', 6], ['“Não deu tempo”', x => `“Deu, sim”, disse ${x.n}, e apontou para um diário aberto embaixo da sua poltrona. A letra era a sua. Quando você levantou os olhos, o sofá estava vazio.`, 7]] },
    dia: x => `No “${x.pr}” apareceu ${x.n}, que ninguém da produção lembra de ter convidado. Na gravação, você conversa com um sofá.`
  },
  planta: {
    ent: [x => 'Você chamou a planta do cenário. Ela está em todas as edições e nunca teve uma chance.'],
    p: [
      { q: x => '“Você é de plástico?”', b: x => 'A planta não respondeu. Uma folha caiu. A plateia interpretou de três maneiras.' },
      { q: x => '“O que você já viu nos bastidores?”', b: x => 'Silêncio. Atrás do vidro, o diretor suava.' },
      { q: x => '“Quem é que te rega?”', b: x => 'Ninguém se acusou. Depois do programa, seis pessoas confessaram, uma de cada vez, que regavam escondido. O carpete ali está fofo há anos.' }
    ],
    v: { q: x => 'A planta se inclinou um pouco para o seu lado. Podia ser o ventilador.', r: [['Concordar com ela', x => '“Exatamente”, você disse. Virou a frase do mês.', 5], ['Dar um abraço', x => 'Era de plástico, sim. O país descobriu junto com você.', 5]] },
    dia: x => `No “${x.pr}”, a entrevista foi com a planta do cenário. Ela ouviu muito bem.`
  }
};
// melhores momentos: quando todo mundo já veio
X.MELHORES = { ent: [x => `Edição especial: melhores momentos. São ${x.ne} edições em quarenta minutos. Você aparece com ${x.ne > 5 ? 'cinco' : 'três'} cortes de cabelo.`], dia: x => B.freshPick('twmd', [`O “${x.pr}” passou os melhores momentos. O melhor foi ${x.mm}.`, `Outra reprise no “${x.pr}”. Escolheram de novo ${x.mm}. É mesmo o melhor.`, `Faltou convidado no “${x.pr}”, e a fita antiga cobriu. Você assistiu de casa e riu na hora certa.`, `O “${x.pr}” reprisou ${x.mm}. A sua gola estava melhor naquele ano.`, `Melhores momentos no “${x.pr}”. O montador pôs um que você tinha pedido para apagar.`]) };

X.ART = t => t.replace(/(^|[ (])(ao|[NnDd]o|[Oo]) “(?=[OA]s? )/g, (_, s, a) => s + ({ ao: 'a ', no: 'em ', No: 'Em ', do: 'de ', Do: 'De ' }[a] || '') + '“');
X.ESTREIA = [x => `Estreou o “${x.pr}”, ${x.hr}.`];
X.NOTA = [ // [a partir de quantos pontos, manchetes]
  [14, [x => `O país parou. Três pizzarias atenderam com uma hora de atraso.`, x => 'Em alguns prédios deu para ouvir a mesma risada em seis andares.', x => 'Foi o assunto da fila do banco, do ponto de ônibus e de um velório.', x => 'Dois casamentos começaram mais tarde para dar tempo de ver o fim.', x => 'Um bairro inteiro foi ao banheiro no mesmo intervalo. A companhia de água percebeu.']],
  [9, [x => 'O concorrente passou uma receita de bolo e perdeu.', x => 'A Bobo TV mandou flores. As flores vieram com nota fiscal.', x => 'A sua cara apareceu num ônibus. Do lado de fora.', x => 'Uma escola fez prova sobre o programa. A média foi boa.', x => 'O dono da banca passou a te chamar pelo nome. Pelo nome do programa.', x => 'Alguém fez um bolo com a sua cara. Mandaram a foto e uma fatia da testa.']],
  [5, [x => 'Boa parte das pessoas viu até o fim. A outra parte dormiu e viu até o fim.', x => 'A direção achou “muito correto”. Você passou a noite pensando nesse “muito”.', x => 'A vizinha disse que gostou muito do quadro que fica atrás.', x => 'Perguntaram na rua se você era da televisão. Você disse que sim. “De qual loja?”', x => 'A pesquisa deu a palavra mais usada pelo público: “passando”.']],
  [2.5, [x => 'Um leilão de tapetes no outro canal foi melhor. Você também viu um pedaço.', x => 'A emissora te ligou só para saber como você estava. Isso nunca é bom.', x => 'A luz do estúdio agora desliga sozinha, com você dentro.', x => 'O programa entrou no meio de um jogo e ninguém reclamou. Ninguém reparou.', x => 'Trocaram o seu café por um menor.']],
  [-9, [x => 'O chuvisco do canal ao lado teve mais gente.', x => 'Você recebeu uma carta de um telespectador. Era “o” telespectador.', x => 'O aparelho que mede a audiência foi levado para conserto. Ele estava bom.']]
];
X.CORTADO = [x => 'A emissora ligou às oito da manhã. Notícia boa não acorda ninguém às oito da manhã.', x => 'A Bobo TV te chamou para um café. Pagaram o café. Foi aí que você entendeu.'];
X.NOLUGAR = ['um leilão de tapetes', 'um curso de nó de gravata', 'uma câmera ligada num aquário', 'um senhor que afia facas', 'a previsão do tempo, só que longa', 'duas horas de lareira'];
X.FIM = x => `O “${x.pr}” saiu do ar depois de ${x.ed}. No lugar, entrou ${x.lug}. As reprises passam de madrugada, para sempre.`;
X.FIM_EU = [x => `Você apagou a luz do estúdio e levou a caneca. O “${x.pr}” acabou depois de ${x.ed}. As reprises passam de madrugada, para sempre.`];
X.REPRISE = [
  x => `De madrugada passou uma reprise do “${x.pr}”. Você assistiu inteira, para saber como acabava.`,
  x => `Um porteiro te contou que vê a reprise do “${x.pr}” toda madrugada. Já sabe as suas perguntas de cor e faz algumas para quem chega tarde.`,
  x => `Uma reprise do “${x.pr}” foi vista por trezentas e doze pessoas e um papagaio. O papagaio aprendeu a abertura.`,
  x => `Num hospital, no plantão da madrugada, deixam ligada a reprise do “${x.pr}”. Uma enfermeira te escreveu: “ajuda a passar a hora”.`
];
X.REPRISE_L = x => `De madrugada passou a reprise do “${x.pr}” em que ${x.quem} está no sofá, rindo. Você deixou ligado até os créditos.`;
})();
