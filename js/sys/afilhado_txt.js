/* BoboLife — Afilhado: os textos. O motor está em js/sys/afilhado.js.
   {m|f} a criança · <m|f> você · [m|f] quem convidou · ~m|f~ a criança da criança
   %N nome · %P quem convidou · %O/%D "A dinda"/"a dinda" · %E "da dinda" · %d "dinda" · %R/%M "O papai"/"o papai" (depois dos 12, "Meu pai") · %V a lição · %k/%K o seu segredo
   %C o par · %F a criança da criança · %a idade d{ele|ela} · %n quantas frases · %$ e %# valor e motivo do empréstimo */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
const X = B.sys.afilhadoTxt = {};

// OS 12 JEITOS. n: na ficha · v: como você descobriu · e: no portão da escola · s: o segredo dos 15 · d: [para que é o dinheiro, deu certo, deu errado]
// w: no casamento (nem todos têm) · p: contra o plano de saúde · r: [a versão que os filhos ouviram, a verdade]
X.J = {
  desmonta: { n: 'desmonta coisas', v: '%N desmontou o controle da TV, o interfone e o relógio de uma visita. Sobraram quatro parafusos, que {ele|ela} guarda num pote.',
  e: '%N estava no portão com a maçaneta da sala 4 na mochila. A sala 4 continuava com gente dentro.',
  s: '“Eu desmontei o carro [do meu pai|da minha mãe]. Montei de volta. Faz dois meses que sobra uma peça, e eu não sei de onde ela é.” A peça está em cima da mesa, num guardanapo.',
  d: ['abrir uma oficina que conserta o que a loja manda jogar fora', 'A oficina de %N deu certo. Na parede, com moldura, está o seu liquidificador velho, funcionando.', 'A oficina de %N fechou. {Ele|Ela} consertava tudo e esquecia de cobrar.'],
  p: '%N pediu o contrato, desmontou cláusula por cláusula e achou, na página 31, uma que obrigava o plano a pedir desculpa por escrito. A carta chegou na sexta, com a autorização grampeada atrás.',
  r: ['É verdade que você consertou um avião com um grampo?', 'Era um ventilador. O grampo é verdade.'] },
  pergunta: { n: 'pergunta tudo', v: '%N fez dezenove perguntas do portão até a sala. A última era se você já tinha ficado triste numa terça.',
  e: 'A professora entregou %N e o recado: hoje foram 64 perguntas, e na última o diretor foi lá fora tomar um ar.',
  s: '“Eu fiz para o meu avô uma pergunta que era para ninguém fazer. Ele respondeu. Agora eu sei, e preferia não saber.”',
  d: ['fazer um curso de dois anos cujo nome ninguém da família entendeu', 'O curso de %N virou emprego. Continuam sem entender o que é, mas agora tem crachá.', '%N largou o curso no terceiro mês. As perguntas do professor eram piores que as d{ele|ela}.'],
  w: 'Na hora do “aceita?”, %N perguntou: “aceito o quê, exatamente?”. Foram quatro minutos, com o salão inteiro escutando.', p: '%N perguntou “por quê?” à atendente, que transferiu. Perguntou à segunda, que transferiu. A sétima era a dona do plano, e não aguentou até a oitava.',
  r: ['É verdade que você foi expuls<o|a> de um museu por fazer pergunta?', 'A pergunta era onde ficava o banheiro.'] },
  mente: { n: 'mente muito bem', v: '%N contou que tem um irmão gêmeo que mora no forro. Contou tão bem que %P foi olhar.',
  e: 'No portão, três mães deram parabéns pela sua medalha olímpica. %N olhava para o outro lado.',
  s: '“Todo mundo na escola acha que eu namoro uma pessoa em Portugal. Eu inventei o nome, as mensagens e a saudade. Agora marcaram um jantar com ela.”',
  d: ['abrir uma agência que inventa desculpa para quem faltou', 'A agência de %N tem fila na porta. Metade das avós doentes da cidade sai de lá.', 'A agência de %N fechou. Quando {ele|ela} avisou, ninguém acreditou.'],
  p: '%N ligou como {neto|neta}, como {advogado|advogada} e como “a imprensa”. Na terceira voz, autorizaram.',
  r: ['É verdade que você ganhou medalha olímpica?', 'A medalha nasceu num portão de escola, e você nunca desmentiu.'] },
  escada: { n: 'tem medo de escada', v: '%N sobe em muro, árvore e geladeira. Só tem medo de escada. Diz que a escada “sabe alguma coisa”.',
  e: 'A sala nova fica no segundo andar. %N passou o dia no térreo, assistindo à aula do jardim, e já tinha até crachá.',
  s: '“O elevador do meu prédio quebrou em março. Eu disse em casa que durmo na Bia porque a gente estuda. A gente nem é da mesma turma.”',
  d: ['alugar uma casa térrea', 'A casa térrea de %N tem quintal, jabuticabeira e nenhum degrau. {Ele|Ela} mostra a falta de degraus às visitas.', 'A casa térrea de %N tinha porão. {Ele|Ela} soube no dia da mudança.'],
  p: 'O menu do plano tinha oito níveis. “Isso é uma escada”, disse %N, e foi até a sede. A sede era térrea. Voltou com a autorização e um cafezinho.',
  r: ['É verdade que você desceu trinta andares de costas para {ele|ela} não ter medo?', 'Foram seis degraus. De costas, sim.'] },
  cuida: { n: 'cuida de todo mundo', v: '%N cobriu o sofá com uma manta porque ele “estava com cara de frio”. Depois cobriu você.',
  e: '%N saiu com a mochila de um colega que passou mal, a lancheira de outro e a tartaruga da sala, que ia passar o fim de semana fora.',
  s: '“Toda sexta eu falto na última aula para almoçar com o seu Nilo, do segundo andar. Ele acha que eu sou {o filho|a filha} dele. Eu não corrijo.”',
  d: ['abrir uma casa de repouso para bicho velho', 'A casa de repouso de %N tem nove cachorros sem dente e uma lista de espera.', 'O dinheiro da casa de repouso acabou. Os nove cachorros foram morar com %N.'],
  p: 'A atendente começou a chorar no meio da ligação. %N ouviu a história inteira e indicou um médico. Antes de desligar, ela autorizou os seus exames e os de um vizinho.',
  r: ['É verdade que você criou um pinguim na banheira?', 'Era uma tartaruga, e foi um fim de semana.'] },
  guarda: { n: 'guarda tudo', v: '%N guarda tampinha, semente, nota fiscal e um dente que não é d{ele|ela}. Tudo em ordem alfabética, e {ele|ela} ainda não sabe ler.',
  e: '%N saiu com sete casacos dos achados e perdidos. “Ninguém queria”, disse, já com calor.',
  s: '“Eu guardo as cartas que chegam no prédio para quem já se mudou. São 212. Ontem eu abri uma.”',
  d: ['arrematar um caminhão fechado num leilão', 'No caminhão de %N era tudo velharia, menos uma cadeira. A cadeira pagou o caminhão, a dívida e um jantar.', 'No caminhão de %N era tudo velharia. Está na garagem de %P, em ordem alfabética.'],
  w: 'Cada convidado recebeu de volta uma coisa que tinha esquecido na casa d{ele|ela} nos últimos vinte anos. Você ganhou um guarda-chuva e dois potes.', p: '%N tinha todos os protocolos guardados, inclusive os de antes de você entrar no plano. Leu os 46 em voz alta. No 30, autorizaram. {Ele|Ela} foi até o fim.',
  r: ['É verdade que o seu guarda-chuva é do tempo do imperador?', 'É brinde de farmácia. Sumiu por vinte anos e voltou num casamento.'] },
  negocia: { n: 'negocia', v: '%N trocou a sobremesa por dois biscoitos, os biscoitos por um carrinho e o carrinho pela sua cadeira. Você está em pé.',
  e: 'A cantina pediu para falar com você. %N comprou quarenta paçocas na terça e revendeu na quarta, quando tinham acabado.',
  s: '“Eu faço o trabalho de história do terceiro ano inteiro. Já paguei o conserto da geladeira lá de casa, e não sei explicar de onde veio o dinheiro.”',
  d: ['importar duas mil capas de celular', '%N vendeu as duas mil capas. A última foi para você, sem desconto.', 'O celular das duas mil capas saiu de linha na semana seguinte. Todo Natal, alguém da família ganha uma de %N.'],
  w: 'O salão saiu pela metade do preço porque %N aceitou casar numa segunda-feira, às dez, entre uma palestra e um bingo.', p: 'O plano ofereceu um desconto. %N pediu dois. Quando desligou, os exames estavam pagos e você tinha direito a um ventilador.',
  r: ['É verdade que você vendeu a própria cadeira três vezes?', 'Vender, você não vendeu. Perdeu, para uma criança de quatro anos.'] },
  calada: { n: 'fala pouco', v: '%N fala pouco. Olhou para você por vinte minutos e disse: “serve”.',
  e: '%N segurou a sua mão, andou dois quarteirões e disse: “hoje foi comprido”.',
  s: '“Ganhei um concurso de poesia. Saiu no jornal com o meu nome. Eu arranquei a página lá de casa antes do café.”',
  d: ['gravar um disco só instrumental', 'O disco de %N tocou numa novela. {Ele|Ela} avisou por mensagem: “tocou”.', 'O disco de %N vendeu nove cópias. Você tem quatro.'],
  w: 'No discurso, %N pegou o microfone, olhou para todo mundo e disse: “obrigad{o|a} por virem”. Tem gente que nunca tinha ouvido a voz d{ele|ela}.', p: '%N ligou para o plano e ficou em silêncio. A atendente explicou, depois se explicou, depois autorizou.',
  r: ['É verdade que você fala <sozinho|sozinha> quando está com {ele|ela}?', 'É. Quarenta anos de conversa, e a maior parte foi sua.'] },
  drama: { n: 'faz drama', v: '%N caiu sentad{o|a} na grama e pediu que avisassem os parentes.',
  e: '%N estava deitad{o|a} no banco da secretaria, com o braço na testa. Tinha acabado o purê.',
  s: '“Eu passei no teste do grupo de teatro. A estreia é na noite do aniversário [do meu pai|da minha mãe]. Eu disse que ia ter prova.”',
  d: ['montar uma peça com quarenta atores e um cavalo', 'A peça de %N lotou. O cavalo teve crítica melhor que a d{ele|ela}, e isso não se comenta.', 'A peça de %N teve uma noite. O cavalo foi embora no intervalo.'],
  w: '%N desmaiou de emoção duas vezes. Na segunda, abriu um olho para ver quem estava olhando.', p: '%N chorou ao telefone com tanta técnica que o plano liberou os exames, e ainda um psicólogo para a atendente.',
  r: ['É verdade que você quase morreu por falta de purê?', 'O purê faltou para outra pessoa, que está na mesa e não vai se manifestar.'] },
  regras: { n: 'segue as regras', v: '%N multou você por entrar de sapato. O bloquinho é d{ele|ela}. A caneta era sua.',
  e: '%N não quis sair: o seu nome não estava na lista. Você foi à secretaria, assinou e voltou. {Ele|Ela} conferiu o documento.',
  s: '“Eu colei na prova de matemática. Tirei dez. Ninguém viu. Faz três semanas que eu não durmo.”',
  d: ['fazer o curso de {juiz|juíza} de futebol', '%N apitou uma final. Deu cartão para os dois técnicos e para o mascote.', 'No primeiro jogo, %N expulsou os vinte e dois. Não chamaram de novo.'],
  w: 'Às cinco em ponto, %N começou a cerimônia sem o celebrante, que vinha subindo a rua.', p: '%N leu para a atendente a norma, o artigo e a hora em que a ligação tinha começado. Do outro lado, alguém disse “é {ele|ela} de novo”, e autorizou.',
  r: ['É verdade que você foi pres<o|a> por entrar de sapato?', 'Foi multa. Você ainda tem o papel.'] },
  bicho: { n: 'traz bicho para casa', v: '%N chegou com uma caixa de sapato. Dentro tinha um lagarto, que agora tem o seu nome.',
  e: 'A mochila de %N estava se mexendo. A professora contou os hamsters da sala. Faltavam dois.',
  s: '“Tem um pato no meu banheiro. Faz duas semanas. [Meu pai|Minha mãe] acha que eu estou tomando muito banho.”',
  d: ['comprar um jumento antes que outra pessoa comprasse', 'O jumento de %N virou atração de festa junina e se paga sozinho.', 'O jumento de %N mora na sala. {Ele|Ela} diz que é provisório.'],
  w: 'As alianças vieram no pescoço de um bode, que parou no meio do corredor para pensar no assunto.', p: 'Enquanto o plano não autorizava, %N levou você a um veterinário amigo. Ele disse que, para um cachorro, você estava ótim<o|a>. O plano soube e autorizou.',
  r: ['É verdade que você já foi um lagarto?', 'Um lagarto teve o seu nome. Viveu seis anos e mordeu uma visita.'] },
  imita: { n: 'imita os outros', v: '%N passou a visita andando atrás de você com as mãos nas costas. Você não anda assim. Depois reparou que anda.',
  e: 'A voz da diretora mandou todo mundo fazer fila, e todo mundo fez. Era %N.',
  s: '“Eu ligo para a secretaria fazendo a voz [do meu pai|da minha mãe]. Já justifiquei catorze faltas. Ontem ligaram de volta, e [ele|ela] achou que tinha esquecido.”',
  d: ['fazer um show {sozinho|sozinha} num teatro de cem lugares', 'O show de %N lotou. No fim {ele|ela} imitou você, e cem desconhecidos reconheceram alguém.', 'Foram nove pessoas ao show de %N. {Ele|Ela} imitou as noventa e uma que faltaram.'],
  w: '%N fez os votos com a própria voz. A sogra demorou a reconhecer.', p: '%N ligou com a sua voz, pigarro e tudo, e brigou por você durante cinquenta minutos. Você ouviu da poltrona e achou que estava indo bem.',
  r: ['É verdade que você fala assim?', '~O menino|A menina~ mostrou como. A mesa inteira olhou para você, esperando o original.'] }
};

// AS 10 LIÇÕES. v: verbo · k: [o seu segredo, como ele volta dentro das frases] · a: o dia · l: no caderno · t: adolescência · w: casamento
// h: hospital · z: quando é você que precisa
X.L = {
  assobiar: { i: '🎵', v: 'assobiar', s: 'Com os dentes que {ele|ela} tem', k: [['Três notas, subindo', 'três notas subindo'], ['A música do caminhão do gás', 'a música do gás'], ['Um curto e dois compridos', 'um curto e dois compridos']],
  a: 'Foram vinte minutos de vento. Aí saiu um fio de som, o cachorro da vizinha respondeu e %N quase caiu da cadeira.', l: '%O me ensinou a assobiar. É %k. Treinei até %M pedir por favor.',
  t: 'Do portão veio um assobio: %k. Era %N, que conhece a campainha e nunca usou.', w: 'O salão falava alto e ninguém ouvia o mestre de cerimônias. %N pôs dois dedos na boca: %k. Fez-se silêncio, e {ele|ela} apontou para você.',
  h: 'A sala de espera tinha quarenta pessoas e uma porta que abria sem chamar ninguém. %N assobiou, %k, e todo mundo olhou, inclusive o médico.',
  z: 'Você se perdeu no supermercado. Mudaram as prateleiras, ou foi você. Ficou parad<o|a> ao lado dos iogurtes até ouvir, dois corredores adiante, %k.' },
  nadar: { i: '🏊', v: 'nadar', s: 'Na piscina do clube', k: [['“Pensa numa folha”', 'pensa numa folha'], ['“Conta os azulejos”', 'conta os azulejos'], ['“Solta o ar e espera”', 'solta o ar e espera']],
  a: 'Na primeira vez %N engoliu meia piscina e fez as pazes com a borda. Na quinta, boiou. Você foi tirando a mão, e {ele|ela} não percebeu.', l: '%O me ensinou a nadar. O segredo é: %k. %O tirou a mão e eu não vi. Depois eu vi.',
  t: 'Na porta da prova, %N fechou os olhos e soprou devagar. “%K”, disse, baixinho, e entrou.',
  h: 'O exame era num tubo estreito e barulhento. Do lado de fora do vidro, %N mexeu a boca: “%k”. Você boiou por vinte minutos.',
  z: 'Você acordou às três da manhã com o peito apertado e o teto baixo. Ligou. %N atendeu no segundo toque, não perguntou nada e disse: “%k”. Foi passando.' },
  desconfiar: { i: '🤨', v: 'desconfiar', s: 'Matéria que não cai na prova', k: [['“Quem ganha com isso?”', 'quem ganha com isso?'], ['“E se eu disser não?”', 'e se eu disser não?'], ['“Me explica de novo?”', 'me explica de novo?']],
  a: 'Você ofereceu a %N um biscoito em troca da bicicleta. {Ele|Ela} cheirou o biscoito e perguntou: “%k”. Nota dez.', l: '%O me ensinou a desconfiar. Tem que perguntar: %k Perguntei na cantina. Baixaram o preço.',
  t: 'Um homem ofereceu a %N um curso para ficar rico dormindo, com desconto só hoje. {Ele|Ela} perguntou: “%k”. O homem lembrou de um compromisso.',
  h: 'O médico indicou uma vitamina de oitocentos reais, que por acaso ele vendia. %N perguntou: “%k”. Vocês saíram de lá com uma receita de banana.',
  z: 'Ligaram do banco. A moça era educadíssima e precisava da sua senha com urgência. Você já estava de óculos na mão quando ouviu a própria voz perguntar: “%k”. Ela desligou. Você ligou para %N e contou como vitória sua.' },
  arroz: { i: '🍚', v: 'fazer arroz', s: 'Só o arroz. Já é muito', k: [['Alho antes da cebola', 'alho antes da cebola'], ['Não mexer depois da água', 'não mexe depois da água'], ['Um pano em cima da tampa', 'um pano em cima da tampa']],
  a: 'O primeiro saiu papa, o segundo saiu telha. O terceiro %N comeu em pé, direto da panela, sem chamar ninguém.', l: 'Fiz arroz. %O falou o segredo: %k. Queimei o dedo e não contei.',
  t: '%N fez amizade no acampamento da escola porque só {ele|ela} sabia fazer arroz. “%K”, explicava, como quem passa uma senha.', w: 'O bufê atrasou. %N entrou na cozinha de roupa de festa, amarrou um pano e fez arroz para noventa. Do salão dava para ouvir: “%k!”.',
  h: 'A comida do hospital veio branca, em três tons. %N abriu um pote escondido na bolsa. Era arroz, ainda quente. “%K, lembra?” A enfermeira fingiu que era remédio.',
  z: 'Você passou a semana jantando bolacha em cima da pia. Na sexta, %N entrou sem avisar, pôs a panela no fogo e mandou você sentar. “%K”, você avisou, da cadeira. “Eu sei”, disse {ele|ela}. “Adivinha quem me ensinou.”' },
  desculpa: { i: '🙇', v: 'pedir desculpa', s: 'Tem adulto que não aprendeu', k: [['Sem “mas” no meio', 'sem “mas”'], ['Olhando no olho', 'olhando no olho'], ['Com bolo', 'com bolo']],
  a: '%N treinou com o gato, com o abajur e com %P, a quem devia três. [Ele|Ela] ficou tão [surpreso|surpresa] que pediu também.', l: '%O falou que desculpa se pede assim: %k. Pedi para a Rita. Ela falou tudo bem e devolveu a minha borracha.',
  t: '%N brigou feio com {o melhor amigo|a melhor amiga} na segunda. Na quarta foi lá e pediu desculpa, %k. O pessoal estranhou, porque funcionou.',
  h: 'Na sala de espera você xingou o avental e acusou %N de sequestro. Na volta, pediu desculpa. %K. “Aprendeu com quem?”, perguntou {ele|ela}.',
  z: 'Você brigou com %N por uma bobagem e ficou quatro meses sem ligar. Um dia {ele|ela} tocou a campainha e pediu desculpa, %k. A culpa era sua, e {ele|ela} sabia.' },
  piada: { i: '🦜', v: 'contar piada', s: 'A do papagaio', k: [['Uma pausa antes do fim', 'uma pausa antes do fim'], ['Não rir primeiro', 'não rir primeiro'], ['Errar de propósito', 'errar de propósito']],
  a: 'Na primeira versão, a piada de %N tinha dois papagaios, nenhum final e nove minutos. Na segunda, vinte segundos. %P cuspiu o suco.', l: '%O me ensinou a contar piada. O segredo é %k. Contei a do papagaio 14 vezes. %R riu em 2.',
  t: '%N se livrou da diretora contando a do papagaio. O segredo foi %k. Ela riu na sala e só ficou séria na porta.',
  h: 'O médico entrou com cara de exame. %N contou a do papagaio. O segredo é %k. Ele riu e só depois deu a notícia, que era boa.',
  z: 'Fazia meses que você não achava graça em nada. %N sentou na beira da cama e começou a do papagaio. Contou errado. Você corrigiu o final, e aí ninguém naquele quarto conseguiu parar de rir.' },
  nao: { i: '✋', v: 'dizer não', s: 'Vai se voltar contra você', k: [['Sem explicar', 'sem explicar'], ['Sorrindo', 'sorrindo'], ['Uma vez só', 'uma vez só']],
  a: 'Você pediu a %N as coisas mais razoáveis do mundo, e {ele|ela} negou todas, %k. No fim você pediu um abraço. “Não”, disse, e depois deu.', l: '%O me ensinou a dizer não, %k. Falei não para o brócolis. Não funciona com brócolis.',
  t: 'Ofereceram uma coisa a %N numa festa. {Ele|Ela} disse não, %k, e foi comer salgadinho. Contou para você como quem conta um gol.', w: 'A sogra queria soltar pombos. %N disse não, %k. Do lado de lá da família ainda se comenta.',
  h: 'Queriam operar você na sexta. %N disse não, %k, e pediu outra opinião. A outra opinião foi repouso.',
  z: 'Um parente quis cuidar do seu dinheiro, “para facilitar”. Você estava cansad<o|a> e já ia dizer sim. Aí lembrou de uma criança negando um abraço. Disse não, %k.' },
  bicicleta: { i: '🚲', v: 'andar de bicicleta', s: 'Sem rodinha', k: [['“Olha para longe”', 'olha para longe'], ['“Não freia na descida”', 'não freia na descida'], ['“Cai do lado da grama”', 'cai do lado da grama']],
  a: 'Você correu atrás segurando o selim até perder o fôlego. Quando parou, %N já ia na esquina, gritando para você não soltar.', l: 'Andei de bicicleta. %O falou: %k. Falou também que não ia soltar, e soltou. Perdoei na esquina.',
  t: 'Na ladeira da escola, todo mundo desce berrando. %N desce em silêncio, repetindo: “%k”.', w: '%N chegou ao próprio casamento de bicicleta, vinte minutos atrasad{o|a}, com flor no guidão. “%K!”, gritou, passando por você.',
  h: 'O médico receitou bicicleta parada. Você achou humilhante. %N subiu na do lado. “%K”, disse, olhando para a parede.',
  z: 'Depois do tombo, você teve de reaprender a andar no corredor. %N ia atrás, com a mão na sua cintura, jurando que não ia soltar. “%K”, dizia. Na porta da cozinha você viu que {ele|ela} já tinha soltado.' },
  bomdia: { i: '👋', v: 'dar bom-dia', s: 'Parece pouco', k: [['Pelo nome', 'pelo nome'], ['Até para quem não responde', 'até para quem não responde'], ['Antes de pedir qualquer coisa', 'antes de pedir qualquer coisa']],
  a: '%N deu bom-dia ao porteiro, ao ônibus e a uma senhora que vinha brigando no telefone. A senhora desligou.', l: '%O falou para dar bom-dia %k. Dei bom-dia para o cachorro da esquina. Ele mordeu a mochila e não eu.',
  t: '%N esqueceu a carteirinha no dia da prova. O porteiro abriu assim mesmo. Era a única pessoa da escola que dava bom-dia, %k.', w: 'Na segunda fila do casamento havia três porteiros, um motorista de ônibus e uma merendeira. %N conhece todos de dar bom-dia.',
  h: 'O exame ia ficar para março. %N conhecia a moça da recepção, o segurança e a sobrinha do radiologista, todos de dar bom-dia. Ficou para quinta.',
  z: 'Teve um mês em que ninguém falou com você além da televisão. Numa terça, o porteiro disse bom-dia com o seu nome. O moço do mercado também. %N tinha passado lá antes.' },
  caminho: { i: '🧭', v: 'achar o caminho de casa', s: 'Sem celular', k: [['Procurar a caixa-d’água', 'procura a caixa-d’água'], ['Perguntar a quem está varrendo', 'pergunta a quem está varrendo'], ['Seguir o cheiro da padaria', 'segue o cheiro da padaria']],
  a: 'Você levou %N a cinco quarteirões de casa e disse: “agora você me leva”. Deram em duas ruas sem saída e numa sorveteria. Chegaram.', l: 'Eu levei %D para casa. O segredo: %k. A gente se perdeu em 2 ruas, e uma era sorveteria.',
  t: 'Na excursão, o guia se perdeu. %N levou a turma inteira até o ônibus. “%K”, dizia, na frente.', w: 'O convite não tinha endereço. Tinha escrito: “%k”. Todo mundo chegou, menos o DJ.',
  h: 'Você saiu do exame pela porta errada e foi parar na lavanderia do hospital. %N achou você em quatro minutos. Disse que fez o de sempre: “%k”.',
  z: 'Você saiu para comprar pão, e a rua tinha mudado de lugar. Ficou na esquina, com vergonha de perguntar. Aí lembrou: “%k”. Quem inventou isso foi você. Chegou às onze, com pão, e %N estava no portão fingindo que não esperava.' }
};

// OS 8 PRESENTES. c: preço de hoje · a: na hora · l: no caderno · s: virou aquilo · x: virou o contrário ([profissão, a linha do diário])
X.P = {
  bateria: { i: '🥁', n: 'uma bateria', c: 600, a: '%P agradeceu com os dentes fechados. O prédio agradeceu por bilhete.', l: 'uma bateria. %R está de fone', s: [['Baterista', 'Baterista'], '%N toca bateria na noite e manda foto do palco. %P ainda usa o fone.'], x: [['Otorrinolaringologista', 'Otorrinolaringologista'], '%N virou otorrino. Na formatura, agradeceu à bateria que ganhou de você.'] },
  luneta: { i: '🔭', n: 'uma luneta', c: 450, a: '%N olhou a Lua por três segundos e a janela da vizinha até a hora do jantar.', l: 'uma luneta. A lua tem furos. A dona Marta dança com a vassoura', s: [['Astrônomo', 'Astrônoma'], '%N estuda estrelas e diz que tudo começou com a dona Marta.'], x: [['Eletricista', 'Eletricista'], 'De tanto ficar no escuro com a luneta, %N virou eletricista.'] },
  ferramenta: { i: '🧰', n: 'uma caixa de ferramentas de verdade', c: 320, a: 'Em dez minutos, a mesa do bolo tinha três pernas.', l: 'ferramentas de VERDADE. A mesa já estava bamba', s: [['Marceneiro', 'Marceneira'], '%N abriu uma marcenaria. Na entrada tem uma mesa de três pernas que não está à venda.'], x: [['Advogado', 'Advogada'], '%N formou-se em direito. Diz que a vocação veio no dia da mesa, quando precisou se defender.'] },
  magica: { i: '🎩', n: 'um kit de mágica', c: 180, a: '%N fez sumir o seu relógio. A parte de fazer voltar não vinha no manual.', l: 'um kit de mágica. Já sumi com 3 coisas. Não sei onde estão', s: [['Mágico', 'Mágica'], '%N vive de mágica. No último número, devolveu o seu relógio.'], x: [['Auditor fiscal', 'Auditora fiscal'], '%N sabe como as coisas somem. Virou {auditor|auditora} fiscal.'] },
  microscopio: { i: '🔬', n: 'um microscópio', c: 380, a: '%N olhou a própria mão no microscópio e foi lavar. Olhou de novo e foi tomar banho.', l: 'um microscópio. TEM BICHO EM TUDO', s: [['Biólogo', 'Bióloga'], '%N trabalha num laboratório e batizou uma bactéria com o seu nome. É homenagem.'], x: [['Chef de cozinha', 'Chef de cozinha'], 'Depois do que viu numa alface, %N só come o que cozinha. Virou chef.'] },
  semente: { i: '🌱', n: 'um saco de terra e sementes', c: 40, a: 'As outras crianças ganharam coisa de pilha. %N passou a festa sentad{o|a} na terra e não emprestou.', l: 'TERRA. É minha', s: [['Agrônomo', 'Agrônoma'], '%N formou-se em agronomia. No vaso da sala d{ele|ela} ainda mora o primeiro pé de feijão.'], x: [['Piloto de avião', 'Piloto de avião'], '%N cansou de esperar as coisas crescerem. Virou piloto de avião.'] },
  livros: { i: '📚', n: 'uma enciclopédia velha', c: 90, a: '%N empilhou os volumes e alcançou o armário dos doces. Depois leu o da letra F.', l: '12 livros pesados. Dá para subir. Já li o F', s: [['Professor', 'Professora'], '%N dá aula. Quando alguém pergunta uma coisa com F, {ele|ela} responde sem olhar.'], x: [['Guia de montanha', 'Guia de montanha'], '%N virou guia de montanha. Começou subindo na sua enciclopédia.'] },
  cofre: { i: '🔐', n: 'um cofre com chave', c: 110, a: 'A chave sumiu em três minutos. O cofre continua fechado, e a chave está dentro.', l: 'um cofre. A chave está segura. Está dentro', s: [['Gerente de banco', 'Gerente de banco'], '%N é gerente de banco. O cofre d{ele|ela} fica na mesa, fechado, e os clientes acham que é decoração.'], x: [['Chaveiro', 'Chaveira'], '%N abriu uma loja de chaves. Já tentou o cofre com tudo e respeita o cofre.'] }
};

// AS CENAS. de/ate: idade da criança · eu: a sua · on: cid (mesma cidade), pais (mesmo país) · n: o aviso no diário
// o: [opção, o que acontece, o que foi para o caderno, laço] · f: [o que você diz, a reação, o caderno]
X.C = {
  presente: { ic: '🎁', t: 'O aniversário de %N', s: 'Faz %a no sábado', de: 3, ate: 6, on: 'pais', n: '%N faz %a no sábado. O convite tem o seu nome, com uma letra ao contrário.',
  q: '%N vai fazer %a. O que você leva?', nada: ['Levar só você', '%N olhou atrás de você, procurando o presente. Depois mandou você deitar no chão, e virou estrada para os carrinhos.', 'Ganhei %D. Serve de estrada'],
  qf: 'Tem um cartão junto, em branco. O que você escreve?',
  f: [['“Quebrou, me liga.”', '%N quebrou às quatro e ligou às quatro e cinco.', 'No cartão está escrito: quebrou, me liga. Quebrei e liguei. %O atendeu.'],
   ['“Vale um passeio. Sem prazo.”', '%N quis saber quando vence. Você disse que não vence.', 'Veio um vale passeio sem prazo. Não vou gastar agora.', 'vl'],
   ['“Não abre perto do cachorro.”', '%N abriu perto do cachorro.', 'Estava escrito para não abrir perto do cachorro. %O sabe das coisas. Tarde.']] },
  ensina: { ic: '🎓', t: 'Ensinar uma coisa', s: 'Só dá tempo de uma', de: 5, ate: 12, on: 'pais', n: '%N contou na escola que você vai ensinar uma coisa. Você soube pela professora.',
  q: '%N pediu para aprender “uma coisa que [o meu pai|a minha mãe] não sabe”. Vocês têm a tarde inteira, e dá para ensinar uma só.', q2: 'Toda coisa tem um segredo. Qual é o seu para %V?',
  fim: '%N tirou um lápis do bolso, anotou alguma coisa num caderno e não deixou você ver.' },
  escola: { ic: '🎒', t: 'Buscar na escola', s: 'Era às cinco', de: 6, ate: 12, on: 'cid', n: '%P perguntou se você pode buscar %N na quinta. É “só hoje”.',
  q: '%P teve um imprevisto, e você tinha de buscar %N às cinco. São quinze para as seis.',
  o: [['Ir correndo', 'Você chegou com a camisa para fora e um sapato na mão.', '%O me buscou 52 minutos atrasad<o|a>. Veio correndo. Adulto correndo é engraçado.', 5],
   ['Inventar um pneu furado', '“Foi o pneu”, você disse. A secretária olhou para o ônibus de onde você tinha descido.', '%O falou para a escola que furou o pneu. %O veio de ônibus. Eu não falei nada.', 5],
   ['Chegar já com um sorvete', 'O acordo foi fechado ali mesmo: ninguém pergunta, ninguém conta.', '%O me esqueceu e depois me deu sorvete. Quero ser esquecid{o|a} de novo.', 7]],
  qf: 'No caminho, {ele|ela} perguntou: “você esqueceu de mim?”',
  f: [['“Esqueci. Desculpa.”', '{Ele|Ela} pensou por um quarteirão inteiro. “Tá”, disse, e deu a mochila para você carregar.', 'Perguntei se tinha esquecido. %O falou que sim. Os outros adultos falam que não.'],
   ['“Eu lembrei atrasad<o|a>.”', '“É diferente?” Você garantiu que era. {Ele|Ela} arquivou a informação.', '%O não esquece. Lembra atrasad<o|a>. Vou usar com a lição de casa.'],
   ['“Toma a chave da minha casa.”', 'Era para emergência. {Ele|Ela} pendurou no pescoço e não tirou nem no banho.', 'Ganhei a chave da casa %E. É para emergência. Na quarta acabou o biscoito e eu fui.', 'ch']] },
  noite: { ic: '🌙', t: 'Dormir na sua casa', s: 'A mochila já está pronta', de: 7, ate: 13, on: 'pais', n: '%N avisou que vai dormir na sua casa. A mochila está pronta desde domingo.',
  q: 'Às duas da manhã, %N apareceu na porta do seu quarto com o travesseiro na mão e uma pergunta: ',
  p: [
   ['“Você vai morrer antes de mim?”', [['“Vou. Vou na frente, para ver como é.”', '{Ele|Ela} pediu para você mandar notícia e foi dormir.', 'Perguntei se %D vai morrer. Falou que vai na frente para ver como é. Pedi para mandar notícia.'], ['“O plano é esse.”', '“É um plano ruim”, disse {ele|ela}. Você concordou, e foram ver se tinha bolo.', 'Perguntei se %D vai morrer antes de mim. É o plano. Falei que é um plano ruim.'], ['“Pergunta de novo quando eu tiver noventa.”', '{Ele|Ela} pediu para você escrever num papel. Você escreveu e assinou.', 'Perguntar de novo quando %D tiver 90. Tenho o papel assinado.']]],
   ['“Por que adulto fala ‘vamos marcar’ e não marca?”', [['“Porque dá medo de dar certo.”', '{Ele|Ela} ficou com pena dos adultos em geral.', 'Adulto não marca porque tem medo de dar certo. Coitados.'], ['“Vamos marcar de eu te explicar.”', '{Ele|Ela} foi buscar o calendário.', '%O falou vamos marcar. Eu trouxe o calendário. Ficou dia 14.'], ['“É um jeito educado de ir embora.”', '“Vamos marcar”, disse {ele|ela}, e voltou para a cama.', 'Vamos marcar quer dizer tchau. Falei vamos marcar para a dentista.']]],
   ['“Se eu for chat{o|a}, você continua?”', [['“Você já é, e eu continuo.”', '{Ele|Ela} fez que sim com a cabeça, como quem confere um recibo.', 'Eu já sou chat{o|a} e %D continua. Perguntei e está confirmado.'], ['“Continuo. Vem com o cargo.”', '{Ele|Ela} quis saber quais são as outras obrigações do cargo.', '%O continua mesmo se eu for chat{o|a}. Vem com o cargo. Cargo é um emprego que não paga.'], ['“Depende do dia.”', '{Ele|Ela} foi dormir fazendo a conta dos dias.', 'Depende do dia. Fiz uma tabela. Quinta é perigoso.']]],
   ['“Como a gente sabe que já é grande?”', [['“Eu aviso.”', '“Promete?” Você prometeu, com os olhos fechados.', '%O vai me avisar quando eu for grande. É só esperar.', 'gr'], ['“Quando você quiser ir dormir cedo.”', '{Ele|Ela} disse que então ainda faltava muito.', 'A gente é grande quando quer dormir cedo. Que horror.'], ['“Ninguém sabe. A gente finge e vai.”', '{Ele|Ela} achou aquilo gravíssimo e contou para a escola inteira.', 'Nenhum adulto sabe se é grande. Estão fingindo. Contei para a turma.']]],
  ] },
  segredo: { ic: '🤫', t: '%N precisa contar uma coisa', s: 'Não quis nem suco', de: 14, ate: 16, on: 'pais', n: '%N mandou: “você está em casa?”. Depois apagou.',
  q: '%N sentou na sua cozinha, não quis suco e disse que precisava contar uma coisa. ',
  o: [['Guardar', 'Você disse que dali não saía. Não saiu nem quando %P perguntou, três dias depois, com aquela cara.', 'Contei para %D. Dei três dias e perguntei em casa. %O não contou.', 9],
   ['Contar para %P', '%P resolveu tudo numa tarde. %N resolveu não falar com você até o Natal.', 'Contei uma coisa para %D. Durou 40 minutos.', -10],
   ['Ir junto contar', 'Na porta, {ele|ela} pediu para você entrar primeiro. %P ouviu tudo, ficou [branco|branca] e fez café para três.', '%O foi comigo contar. Ficou do meu lado com a mão no bolso. Acho que também estava com medo.', 8]],
  qf: 'Antes de ir embora, {ele|ela} perguntou se você já fez coisa pior.', q3: 'No Natal, foi a primeira coisa que {ele|ela} perguntou: você já fez coisa pior?',
  f: [['“Já. Senta.”', 'Foram duas horas e um bolo inteiro. {Ele|Ela} saiu achando a própria história bem mediana.', '%O já fez coisa pior. MUITO pior. Se alguém achar este caderno, não vou escrever o quê.'],
   ['“Na sua idade, toda semana.”', '{Ele|Ela} foi embora se sentindo atrasad{o|a}.', 'Com 15 anos, %D fazia pior toda semana. Estou atrasad{o|a}.'],
   ['“Não. Mas ainda dá tempo.”', '{Ele|Ela} riu pela primeira vez no dia.', '%O nunca fez coisa pior, mas diz que ainda dá tempo. Vou ficar de olho.']] },
  corrige: { ic: '☝️', t: 'O almoço de domingo', s: '%N já tem opinião', de: 17, ate: 25, on: 'pais', n: '%N entrou no grupo da família e corrigiu uma vírgula sua.',
  q2: ['Você contou para a mesa o dia em que %N, pequen{o|a}, caiu no tanque. “Não foi no tanque”, disse {ele|ela}. “Foi na piscina do vizinho. E quem caiu foi você.”', 'Você mandou %N virar à direita. {Ele|Ela} disse que era à esquerda. Você lembrou que conhece aquela rua desde antes d{ele|ela} nascer. A rua acabava num rio.', 'Você pediu o prato com a pronúncia mais caprichada da sua vida. %N, baixinho: “Esse é o nome do restaurante.”'],
  o: [['Dizer “você tem razão”', '{Ele|Ela} olhou em volta para ver se mais alguém tinha ouvido.', 'Corrigi %D pela primeira vez. Falou: você tem razão. Fiquei com medo de ter quebrado alguma coisa.', 8],
   ['Defender o erro até o fim', 'Você defendeu da salada até o café e ganhou por cansaço. {Ele|Ela} estava aprendendo como se faz.', '%O estava <errado|errada> e ganhou a discussão. Preciso aprender isso.', 2],
   ['Dizer que era um teste', '“Passei?”, perguntou {ele|ela}. Passou.', '%O disse que era um teste. Não era um teste.', 5]] },
  grana: { ic: '💸', t: '%N veio almoçar', s: 'Elogiou a comida. É grave', de: 19, ate: 28, on: 'pais', n: '%N ligou duas vezes para saber como você está. Na segunda, elogiou a sua voz.',
  q: '%N elogiou a comida, elogiou a cortina e dobrou o guardanapo quatro vezes. Quer %$ emprestados para %#.',
  o: [['Emprestar', '{Ele|Ela} quis assinar um papel. Você disse que papel se perde.', 'Pedi dinheiro emprestado para %D. Não quis papel. Então fica anotado aqui: eu devo %$.', 7],
   ['Dar de uma vez', '“Se eu emprestar, vou ter de cobrar”, você explicou. “E eu detesto telefone.”', '%O me deu %$ porque tem preguiça de cobrar. Vou devolver de um jeito que não perceba.', 10],
   ['Dizer que não', 'Você disse não e ofereceu pudim. {Ele|Ela} aceitou o pudim e levou um tempo para ligar de novo.', '%O disse não. Comi o pudim com raiva. Estava ótimo.', -5],
   ['Perguntar três vezes se é boa ideia', 'Na terceira vez {ele|ela} desdobrou o guardanapo, fez a conta e desistiu {sozinho|sozinha}.', '%O perguntou três vezes se era uma boa ideia. Odeio quando funciona.', 3]] },
  casa: { ic: '💌', t: 'O casamento de %N', s: 'Tem um pedido no convite', de: 24, ate: 38, on: 'pais', n: 'Chegou um envelope grosso, com o seu nome na letra de %N.',
  q: '%N vai casar com %C. No convite veio um bilhete: “preciso de você para uma coisa”.',
  o: [['Entrar com {ele|ela}', 'O corredor tinha doze metros. Vocês levaram três minutos, porque ninguém queria chegar.', 'Casei. %O entrou comigo e apertou tanto a minha mão que a aliança quase não coube.', 9],
   ['Fazer o discurso', 'Você preparou quatro páginas e leu uma. O resto foi uma história d{ele|ela} aos oito anos, sem autorização.', 'Casei. %O fez um discurso e contou aquilo. Eu tinha pedido para não contar aquilo.', 7],
   ['Tomar conta de um tio de %C', 'Você passou a noite trocando o copo dele por refrigerante. Ele elogiou a safra.', 'Casei. %O não aparece em nenhuma foto porque estava cuidando do tio de %C. Melhor presente da festa.', 9]],
  qf: 'Na hora do brinde, {ele|ela} cochichou: “um conselho. Rápido”.',
  f: [['“Peçam a conta antes de brigar.”', '{Ele|Ela} anotou no guardanapo.', 'Conselho de casamento %E: peçam a conta antes de brigar. Já economizamos três restaurantes.'],
   ['“Compra duas cobertas.”', '%C riu. {Ele|Ela} não.', 'Conselho %E: duas cobertas. %C riu na hora. Três semanas depois a gente comprou.'],
   ['“Não sei. Vim pelo bolo.”', '{Ele|Ela} mandou embrulhar um pedaço para você.', 'Pedi um conselho para %D no meu casamento. Falou que veio pelo bolo. Embrulhei um pedaço.']] },
  mudo: { ic: '📵', t: 'O ano em que %N não ligou', s: 'Já são onze meses', de: 29, ate: 46, n: '%N não ligou no seu aniversário. É a primeira vez.',
  q: 'Passou o seu aniversário, passou o Natal, e %N não ligou. Faz onze meses. O telefone está funcionando: você testou.',
  o: [['Ligar', 'Chamou oito vezes. “Eu ia ligar hoje”, disse {ele|ela}. Era mentira, e foi um alívio para os dois lados da linha.', 'Fiquei onze meses sem ligar. %O ligou e não perguntou por quê. Aí eu contei.', 10],
   ['Esperar. Quem deve é {ele|ela}', 'Você esperou. O telefone também. Em março chegou uma foto de um prato de comida, sem legenda, e você respondeu com outro prato.', 'Eu não liguei e %D também não. Somos iguais. Que raiva.', -2],
   ['Mandar uma foto velha, sem escrever nada', '{Ele|Ela} sem dois dentes, você com mais cabelo. A resposta levou um minuto: “onde você achou isso?”. Foram até de madrugada.', '%O me mandou uma foto minha sem os dentes da frente. Eu estava num dia horrível. Não contei que era um dia horrível.', 12]] },
  luto: { ic: '🕯️', t: 'Ficar com %N', s: '%P faz falta', de: 5, ate: 60, on: 'pais', n: '%N disse que está bem. Ninguém tinha perguntado.',
  q: 'Depois do velório de %P, todo mundo foi embora. Na casa ficaram oito travessas de lasanha, %N e você.',
  o: [['Lavar a louça', 'Você não disse nada a noite inteira. Lavou, secou e, quando acabou, lavou de novo a que já estava limpa.', '%O veio, não falou nada e lavou a louça. Foi a única pessoa que acertou.', 12],
   ['Contar uma história de %P', 'Tinha um carro emprestado, uma cerca e uma vaca. {Ele|Ela} riu no meio, de susto.', '%O me contou a história da vaca. Eu não conhecia. Era [ele|ela] todinh[o|a].', 12],
   ['Dormir no sofá', 'O sofá era ruim, e você ficou nove noites. Ninguém comentou.', '%O dormiu nove noites no nosso sofá. Eu ouvia roncar e conseguia dormir.', 12]] },
  medico: { ic: '🩺', t: '%N marcou uma consulta', s: 'Para você', de: 18, ate: 90, eu: 65, on: 'pais', n: '%N perguntou o número da sua carteirinha. Você não lembra de ter reclamado de nada.',
  q: '“Quinta, oito horas. Já marquei. Põe sapato fechado.” Você não tinha contado para ninguém ',
  dor: ['da tontura.', 'da dor no joelho.', 'da vista embaçada.', 'do braço dormente.'],
  o: [['Ir sem reclamar', '{Ele|Ela} ficou tão preocupad{o|a} com isso que pediu mais dois exames.', 'Levei %D ao médico. Foi sem reclamar. Quase chamei a ambulância.', 6],
   ['Ir reclamando', 'Você reclamou do trânsito, da revista velha e do médico, que podia ser seu neto. {Ele|Ela} respondeu “aham” quarenta vezes.', 'Levei %D ao médico. Reclamou de tudo. Está ótim<o|a>.', 6],
   ['Se trancar no banheiro', '{Ele|Ela} sentou no chão, do outro lado da porta, e foi contando fofoca até você abrir. Precisou de duas cunhadas e um síndico.', '%O se trancou no banheiro para não ir ao médico. Eu fazia isso. Sei exatamente quanto tempo dura.', 8]] },
  plano: { ic: '☎️', t: 'O plano negou o exame', s: '%N pediu o telefone', de: 18, ate: 90, eu: 65, n: 'O plano de saúde mandou uma carta. %N leu em pé e pediu o telefone.',
  q: 'A carta tinha três parágrafos e nenhum motivo. %N puxou a cadeira e discou.',
  o: [['Sentar e assistir', 'Você pôs a cadeira de frente.', 'Briguei com o plano de saúde %E. %O puxou a cadeira e assistiu.', 6],
   ['Ditar uns desaforos', 'Você ditava. {Ele|Ela} traduzia para a língua dos advogados.', 'Briguei com o plano de saúde %E. %O ditava os palavrões e eu traduzia.', 7],
   ['“Deixa, eu pago”', '“Guarda essa carteira”, disse {ele|ela}, com a mão no bocal.', '%O queria pagar para acabar logo. Eu não queria acabar logo.', 6]] },
  versao: { ic: '🧒', t: '%F tem uma pergunta', s: '%N andou contando histórias', de: 24, ate: 90, eu: 62, on: 'pais', n: '%N avisou que domingo leva %F. ~Ele|Ela~ tem perguntas.',
  q: '%F, de %f, olhou para você durante o almoço inteiro. No café, criou coragem: ',
  o: [['Confirmar', '“É”, você disse, e tomou um gole. %N olhou para o teto.', '%O confirmou tudo para %F. Agora virou verdade.', 7],
   ['Contar como foi', '', '%O contou a verdade para %F. ~Ele|Ela~ preferiu a minha.', 5],
   ['Aumentar', '“Faltou a parte do helicóptero”, você disse. Faltava mesmo.', '%O pôs um helicóptero na história. Agora eu vou ter de lembrar do helicóptero.', 8]] },
  volta: { ic: '🪃', t: 'Uma coisa que você ensinou', s: 'Ela voltou', de: 18, ate: 90, eu: 70, n: '%N disse que passa aí hoje. Não disse por quê.',
  q: '',
  o: [['Agradecer', '“Eu que agradeço”, disse {ele|ela}, com a cara que fazia aos sete anos.', '%O me agradeceu. Anotei a hora: 16h20.', 8],
   ['Perguntar se {ele|ela} lembra do dia', '{Ele|Ela} lembrava do dia, da sua roupa e da chuva. Você lembrava de outro dia. Ficaram com o d{ele|ela}.', '%O lembra errado do dia em que me ensinou a %V. Não corrigi. Já corrigi uma vez.', 9],
   ['Não dizer nada', 'Você apertou a mão d{ele|ela}. {Ele|Ela} apertou de volta, duas vezes.', 'Hoje foi a minha vez de ajudar %D a %V. A gente não falou no assunto.', 8]] },
  caderno: { ic: '📓', t: '%N veio devolver um pote', s: 'E trouxe outra coisa', de: 18, ate: 95, eu: 74, n: '%N disse que precisa te entregar uma coisa. O pote era só o pretexto.',
  q: 'Era um caderno de capa verde, com o elástico frouxo e uma etiqueta na letra de quem mal sabia escrever. “Eu anotava o que você falava”, disse {ele|ela}. “Desde o começo.”' }
};
// cinco anos sem se falar
X.CINCO = ['Alguém comentou de %N, e você fez a conta: faz cinco anos que não se falam. O número é o mesmo.', 'Você achou na gaveta um desenho de %N. A última conversa de vocês foi há cinco anos.', 'O telefone perguntou se podia apagar o contato de %N, sem uso há cinco anos. Você disse que não.', 'Perguntaram como vai %N. Você disse “bem”, como quem sabe. Faz cinco anos.', 'Você guardou uma história para contar a %N. Já são cinco anos de história guardada.'];
// cinco anos sem se ver, com mensagem no meio
X.CINCOM = ['Alguém comentou de %N, e você fez a conta: faz cinco anos que vocês só se falam por mensagem. Quase tudo é figurinha.', 'Você achou na gaveta um desenho de %N. A última vez que vocês sentaram na mesma mesa foi há cinco anos.', 'O telefone montou sozinho um álbum seu com %N. A foto mais nova tem cinco anos.', 'Perguntaram como vai %N. Você disse “bem”, porque foi o que veio na mensagem. Ao vivo, faz cinco anos.', 'Você guardou uma história para contar a %N em pessoa. Já são cinco anos de história guardada.'];
// a mensagem de quem ficou anos sem notícia
X.OI = { ic: '💬', t: '%N mandou mensagem', s: 'Depois de %u', n: 'Chegou uma mensagem: “Oi. Aqui é %N. Não sei se este número ainda é seu.”',
  q: '“Oi. Aqui é %N, {seu afilhado|sua afilhada}. Não sei se este número ainda é seu.”',
  q2: '“Oi. Sou eu, %N. Aconteceu de novo: a gente piscou, e passaram anos.”',
  o: [['Responder na hora', '“É”, você escreveu. Apareceu “digitando”, sumiu, apareceu. “Eu tenho umas perguntas”, disse {ele|ela}. Você também tinha.', 'Mandei mensagem para %D depois de %u. Respondeu em 1 minuto. Eu estava contando.', 14],
  ['Escrever três versões antes', 'A primeira pedia desculpa. A segunda explicava. Você mandou a terceira: “Oi. Domingo tem almoço.”', 'Mandei mensagem para %D depois de %u. A resposta foi: domingo tem almoço. Fui.', 14],
  ['Ligar', '{Ele|Ela} atendeu e não disse nada. Você disse o nome d{ele|ela} inteiro, com sobrenome. “Você lembra”, disse {ele|ela}.', 'Depois de %u, %D me ligou e falou o meu nome inteiro. Achei que não sabia.', 15],
  ['Pôr a culpa no telefone', '“O meu também quebrou”, disse {ele|ela}. Os dois telefones funcionavam muito bem. Vocês marcaram um café e, dessa vez, foram.', 'Sumimos de novo, eu e %D. %u. Combinamos de pôr a culpa no telefone.', 12],
  ['Mandar a data do próximo almoço', '“Domingo, meio-dia.” {Ele|Ela} respondeu com um garfo e uma faca. Chegou às onze.', 'Mandei um oi depois de %u. Voltou uma data e uma hora. Cheguei antes.', 13],
  ['Perguntar o que você perdeu', 'Veio um áudio de catorze minutos. Você ouviu duas vezes, a segunda com papel e caneta.', '%D quis saber tudo o que perdeu em %u. Mandei um áudio de 14 minutos.', 14]] };
// quem você recusou, anos depois
X.NAO = { ic: '🚪', t: 'A criança para quem você disse não', s: '%N tem %a e pergunta por você', n: '%P contou que %N, a criança para quem você disse não, faz %a e pergunta como você é.',
  q: '%N abriu a porta, olhou você de cima a baixo e disse: “Então é você que disse não.”',
  o: [['Pedir desculpa', '“Tudo bem”, disse {ele|ela}. “<O outro padrinho|A outra madrinha> se mudou para longe.” E abriu espaço no sofá.', 'Conheci a pessoa que disse não para mim. É mais <baixo|baixa> do que eu pensava. Pediu desculpa.', 8],
  ['Perguntar se a vaga ainda existe', '{Ele|Ela} foi lá dentro consultar alguém. Voltou com um papel escrito “reserva”.', 'A pessoa que disse não voltou e pediu a vaga. Está em experiência.', 9]] };

// LIGAR PARA SABER DA VIDA (uma vez por ano)
X.LIGA = {
  c: ['%N atendeu, gritou “é %D!” para a casa inteira e largou o telefone no sofá. Você ouviu um episódio inteiro de desenho animado.', '%N contou um sonho com começo, meio e mais meio.', '%N mostrou um dente mole por telefone. Você disse que estava vendo.', '%N ligou {sozinho|sozinha} pela primeira vez e não tinha assunto. Ficou respirando, e você também.', '%N quis saber se você está em casa. Você disse que sim. “Então por que não está aqui?”'],
  t: ['Você ligou. %N respondeu por mensagem: “morreu alguém?”', '%N disse “sim”, “não” e “sei lá”. No fim, disse “liga mais”.', '%N falou uma hora sobre uma pessoa que “não é nada”. Disse o nome dela dezenove vezes.', '%N perguntou, como quem não quer nada, com quantos anos você saiu de casa. Era quarta-feira, dia de louça.'],
  a: ['%N perguntou como se tira mancha de vinho. Depois, de sofá. Depois, de sofá dos outros.', '%N ligou do mercado para saber qual é a abobrinha e qual é o pepino. Tem %a.', '%N atendeu cochichando, de dentro de uma reunião, para dizer que não podia atender.', 'Vocês falaram de boleto até acabar a bateria. Foi uma conversa ótima.', '%N quis a receita de um bolo que você nunca fez. Você inventou na hora. Parece que deu certo.'],
  v: ['%N pôs uma coisa no seu celular. Agora ele reclama quando você não anda.', '%N trocou a lâmpada do corredor e deixou você segurar a escada, para você não ficar de fora.', 'Vocês jogaram baralho valendo botão. %N perdeu dezessete e já falou em parcelar.', '%N passou o domingo procurando os seus óculos. Você estava usando. Ninguém contou a ninguém.']
};

// O CADERNO: o que {ele|ela} viu da sua vida (c: criança, a: já crescida) e as faltas
X.F = {
  fama: ['Contei na escola que %D é <famoso|famosa>. Ninguém acreditou. Levei uma foto e falaram que é montagem.', 'Uma pessoa me pediu uma foto porque eu conheço %D. Saí melhor que %D costuma sair.'],
  preso: ['%O está viajando, falou %M. A viagem tem grade.', 'Fui visitar %D. A fila é comprida, e todo mundo leva bolo.'],
  fora: ['%O mudou de país. Perguntei se lá tem telefone. Tem.', '%O mudou de país e me pediu para regar uma planta. A planta morreu. Comprei outra igual.'],
  rico: ['%O ficou <rico|rica>. No Natal eu ganhei meia. Meia muito boa.', '%O ficou <rico|rica> e continua levando sachê do restaurante.'],
  casou: ['%O casou. Dancei em cima do pé d<ele|ela>. Joguei arroz com força.', '%O casou. Chorei e disse que era o arroz.'],
  filho: ['%O teve um bebê. Perguntei se eu continuo. Continuo.', '%O teve um bebê. Segurei. Fiz a mesma cara que devem ter feito para mim.'],
  pol: ['%O ganhou a eleição. %R disse para eu não pedir nada. Pedi um balanço na praça. TEM UM BALANÇO NA PRAÇA.', '%O ganhou a eleição. Votei e não conto em quem.']
};
X.FALTA = {
  presente: ['Fiz %a. Perguntei se %D ia vir. Falaram que era o trânsito. Fui olhar na janela. Não tinha nenhum carro.'],
  escola: ['Hoje escrevi uma redação sobre %D. Tirei 7. A professora achou curta.'],
  noite: ['Arrumei a mochila para dormir na casa %E. Ficou na porta até domingo.'],
  segredo: ['Eu ia contar uma coisa para %D. Contei para a parede do meu quarto. Ela guarda bem.'],
  casa: ['Casei com %C. Tinha uma cadeira com o nome %E. Sentou uma prima.'],
  mudo: ['Faz tempo que eu não escrevo nada aqui. Faz tempo que ninguém me fala nada.'],
  sim: ['%O levou 2 anos para dizer sim. %R fala que é o jeito d<ele|ela>.']
};
// a última linha, escrita depois. Vale a primeira que combina
X.FIM = {
  gr: '%O ia me avisar quando eu fosse grande. Não avisou. Vou considerar que ainda não sou.',
  vale: 'O vale passeio continua aqui dentro. Sem prazo, estava escrito. Hoje fui {sozinho|sozinha} e levei o vale.',
  ch: 'Fui na casa %E. A minha chave ainda abre. Fiquei um pouco na cozinha.',
  branco: 'Estas páginas em branco são do tempo em que a gente não se falou. Achei que dava para preencher depois.',
  neto: '%F quis aprender a %V. Falei o segredo: %k. ~Ele|Ela~ perguntou quem inventou.',
  licao: 'Hoje precisei de novo. %K. Funcionou. Peguei o telefone para contar.',
  conta: 'Contei: são %n frases. Achei que eram mais. Parecia que %D não parava de falar.'
};
X.LINHA = ['Confere.', 'Eu não disse isso. Disse melhor.', 'A letra melhorou. O resto já era bom.'];
// convite: como a pergunta chega
X.CONV = ['%P chegou com um bebê de onze dias, uma bolsa de onze quilos e uma pergunta. Quer que você seja <padrinho|madrinha> de %N. “Não precisa fazer nada”, disse. Precisa.',
  '“A gente pensou em muita gente”, disse %P, com %N no colo. “Aí essa gente não podia.” O convite para <padrinho|madrinha> é seu.',
  '%P mandou a foto de um bebê, depois um áudio de quatro minutos, depois um “e aí?”. A pergunta está aos 3min40: você quer ser <padrinho|madrinha> de %N?',
  '%P pôs %N no seu colo sem avisar, esperou {ele|ela} agarrar o seu dedo e só então perguntou. Quer você de <padrinho|madrinha>. Foi golpe baixo.'];
X.CONVP = ['%P lembrou que você tinha se oferecido. Achou o bilhete, inclusive. Nasceu %N, e a vaga de <padrinho|madrinha> é sua, se você não estava só sendo <educado|educada>.'];
})();
