/* BoboLife — O seu signo (prefixo hz_): só textos. CARREGAR ANTES de signo.js.
   {o|a} concorda com o jogador · [o|a] com a pessoa · %A a pessoa em começo de frase · %a no meio · %S signo do jogador · %T signo da pessoa · outros % vêm de quem chama
   A ordem dos signos é a de B.SIGNOS (js/data/base.js). Cômodos: 0 Cozinha, 1 Quintal, 2 Sala, 3 Rua. */
'use strict';
(function () {
const B = window.B; if (!B) return; B.sys = B.sys || {};
const X = (B.sys.signo = B.sys.signo || {}).X = {};
X.MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
X.COM = ['Cozinha', 'Quintal', 'Sala', 'Rua'];
// [cômodo, regente, quem é de lá, o que fez na vida, o que o ascendente fez na vida, como o ascendente atende a porta, a resposta de quem nega, os cinco traços, o que a vidente acha que é]
X.S = [
  [2, 'o quinto dia útil', 'Boletian{o|a}', 'pagou tudo em dia', 'cobrou até quem não devia', 'Na primeira impressão, você cobra.', 'Negou. Ficou registrado, com data e hora.', ['Lembra de todas as datas, principalmente das que os outros esqueceram.', 'Chega sempre. Ninguém pediu e ninguém se surpreende.', 'Diz “não tem pressa” e dá até sexta.', 'Guarda comprovante de tudo, inclusive de carinho.', 'Fica mais car{o|a} quando é ignorad{o|a}.'], 'uma conta'],
  [2, 'o olhar da mãe', 'Chinelin{o|a}', 'desvirou o que pôde', 'voltou para ver se tinha trancado', 'Você entra na casa dos outros olhando para o chão.', 'Negou e bateu três vezes na madeira. A mesa é de fórmica.', ['Não acredita em nada disso e, por via das dúvidas, desvira.', 'Desde a terceira série sente que alguma coisa vai dar errado. Um dia acerta.', 'Volta para conferir se trancou. Trancou. Volta para conferir se conferiu.', 'Pede desculpa para a cadeira em que bateu.', 'Não consegue ver um quadro torto na casa dos outros e continuar a conversa.'], 'um chinelo'],
  [3, 'a porta do ônibus', 'Guarda-chuvense', 'abriu na hora errada', 'ficou com o ombro molhado', 'Quem te conhece hoje acha você fechad{o|a}. É só não ter chovido.', 'Negou, abriu, fechou e foi embora pingando.', ['Está sempre por perto, menos na hora da chuva.', 'Some no meio da festa e só notam na hora de ir embora.', 'Demora para se abrir. Quando abre, acerta o olho de alguém.', 'Cuida de todo mundo e volta para casa com um ombro molhado.', 'Com um vento mais forte, vira do avesso e jura que está tudo bem.'], 'meu. Eu estava procurando'],
  [3, 'o silêncio entre dois andares', 'Elevadiç{o|a}', 'falou do tempo em todos os andares', 'segurou a porta para alguém', 'De cara, você diz “tá quente, né”.', 'Negou entre o terceiro e o quarto andar. A manutenção foi avisada.', ['Carrega todo mundo e só vira assunto quando para.', 'Não sabe o que fazer com um silêncio, então comenta o tempo.', 'Fecha a porta quando vê alguém correndo. Foi o botão.', 'Muda de humor de um andar para o outro e não avisa quem está dentro.', 'Se olha em todo espelho e finge que era para ver o dente.'], 'preguiça de subir a escada'],
  [0, 'a visita', 'Termican{o|a}', 'guardou tudo na temperatura certa', 'não contou a ninguém que estava fervendo', 'Quem te vê de fora acha fri{o|a}. É isolamento.', 'Negou com toda a calma. A tampa está tremendo.', ['Ferve por dentro. Por fora, ninguém diria.', 'Guarda uma mágoa na mesma temperatura por doze horas. Alguns modelos, vinte anos.', 'Só se abre com visita.', 'Se apertam demais, respinga.', 'Acha fraco o café dos outros e toma dois, para ter certeza.'], 'café'],
  [0, 'o café da manhã', 'Cuscuzeir{o|a}', 'deu de comer a quem apareceu', 'perguntou se todo mundo já tinha comido', 'Você atende a porta já oferecendo alguma coisa.', 'Negou e foi ver se alguém estava com fome.', ['Combina com tudo e com todos, e isso cansa.', 'Quer resolver a vida dos outros com comida. Costuma funcionar.', 'Acorda com disposição. É a principal reclamação de quem mora junto.', 'Parece firme. Basta um garfo.', 'Faz para vinte, diz que é só uma coisinha e fica olhando você mastigar.'], 'café da manhã'],
  [1, 'a prateleira de cima', 'Samambaian{o|a}', 'viveu de luz indireta', 'regou o que não devia', 'Você olha pela fresta antes de decidir se está em casa.', 'Negou e deixou cair três folhas.', ['Precisa de pouco: luz indireta, água na medida, ninguém mudando você de lugar e um elogio por dia.', 'Vê tudo lá de cima e comenta baixinho.', 'Murcha com uma frase atravessada. A frase foi “tudo bem?”.', 'Some quando tem problema e reaparece verde, dizendo que esteve ali o tempo todo.', 'Com muito sol, faz drama. Com pouco sol, também.'], 'uma planta'],
  [1, 'a rua inteira', 'Caramelad{o|a}', 'seguiu quem pareceu boa gente', 'fez amizade no caminho', 'Você atende a porta antes da campainha.', 'Negou abanando.', ['Faz amizade em fila, em posto de gasolina e em discussão alheia.', 'Atende por cinco apelidos e gosta de todos.', 'Segue qualquer pessoa que pareça saber para onde vai.', 'Perdoa rápido demais. Se tiver comida, antes da briga.', 'Deita no meio do caminho e acha que o caminho é que está errado.'], 'um cachorro'],
  [3, 'o farelo', 'Pombense', 'voltou sempre para a mesma praça', 'levou um pedaço do pão', 'Você atende a porta e sai por ela.', 'Negou, andou três passos e voltou.', ['Chega sem convite e fica perto da comida.', 'Não tem medo de nada, nem de carro. Devia.', 'Anda como quem está atrasad{o|a} para uma reunião do outro lado da praça.', 'Volta sempre para o mesmo lugar, inclusive aquele do “nunca mais”.', 'Deixa a sua marca por onde passa. Já reclamaram.'], 'um pombo'],
  [1, 'a beira', 'Capivarian{o|a}', 'chegou até aqui sem correr', 'não se meteu', 'Você não atende. A pessoa entra e senta do seu lado.', 'Negou em silêncio, olhando para a outra margem.', ['Em dez minutos, qualquer um se encosta em você. Você deixa.', 'Resolve problema ficando parad{o|a}. O índice de acerto irrita os outros.', 'Numa emergência, termina de mastigar.', 'Responde “já vou”, e a resposta é só essa.', 'Ninguém sabe o que você pensa do assunto. Você também não foi procurar saber.'], 'um bicho enorme'],
  [2, 'a velocidade dois', 'Ventilan{o|a}', 'deu mil voltas sem sair do lugar', 'contou a mesma história três vezes', 'Você atende e já conta tudo, em círculo.', 'Negou, deu a volta e negou de novo.', ['Dá voltas no mesmo assunto até alguém dormir.', 'Tem três velocidades: a um não serve, a três assusta.', 'Faz um barulhinho quando se incomoda. Dali em diante, ninguém ouve outra coisa.', 'Espalha a notícia pelos quatro cantos sem sair do lugar.', 'Balança. Quem olha de baixo acha que vai cair. Faz anos.'], 'corrente de ar'],
  [0, 'o pino', 'Panelense', 'apitou antes de todo mundo', 'deixou uma marca no teto', 'Você atende com um “QUEM É?” que a rua toda responde.', 'Negou chiando.', ['Avisa que vai explodir. Avisa bem alto. Ninguém sai da cozinha.', 'Faz em vinte minutos o que os outros fazem em três horas, e cobra por isso.', 'Diz “eu tô calm{o|a}” e a cozinha inteira para.', 'Depois que solta o ar, vira um doce. É esperar.', 'Não abre antes da hora. A última pessoa que tentou ainda aparece no teto.'], 'perigoso']
];
// a hora do nascimento, na memória de quem estava lá (%n: a idade de quem conta, na época)
X.HORA = {
  mae: ['“Foi de madrugada”, disse %a. “Ou de tarde. Chovia, e eu estava ocupada.”', '%A lembra o minuto. Lembra também o que o médico comeu, quem não apareceu e quanto custou o estacionamento.', '“Bem na hora da novela”, disse %a. “Perdi o capítulo. Nunca reclamei.” Reclamou por vinte minutos.'],
  pai: ['“Três e dez”, disse %a, na hora. Depois lembrou que 310 era a vaga do estacionamento.', '%A disse que foi de manhã cedo. A foto do nascimento tem uma lua.', '%A garante que não desmaiou. A enfermeira riu.'],
  avo: ['“Foi com o galo”, disse %a. O hospital não tinha galo.', '%A disse a hora, o peso, o nome da enfermeira e o defeito da enfermeira.'],
  irmao: ['%A tinha %n e só lembra que ganhou um sorvete para ficar quiet[o|a].', '%A tinha %n e perguntou se dava para trocar por um cachorro. Isso foi às sete da noite.'],
  '': ['Não tinha mais a quem perguntar. A certidão diz quatro e quinze, na letra de alguém com sono.']
};
// 78 pares: 'n|frase', na ordem 0-0, 0-1 … 0-11, 1-1, 1-2 …
X.PAR = `51|Dois Boletos. A relação vence todo mês, e os dois fingem surpresa.
24|Chinelo Virado pressentiu uma coisa ruim na porta. Era Boleto, no prazo.
38|Boleto nunca atrasa. Guarda-Chuva nunca lembra. Alguém sempre paga, molhado.
47|Boleto subiu de Elevador. Elevador nunca se perdoou.
66|Boleto lembra a data. Garrafa Térmica lembra o tom de voz. Juntos, perdoaram duas coisas na vida.
58|Cuscuz convidou Boleto para o café. É por isso que Cuscuz não pode ter nada.
19|Boleto perguntou se estava tudo em dia. Samambaia levou para o lado pessoal.
43|Boleto mandou a conta. Caramelo comeu a conta.
29|Boleto chega por baixo da porta. Pombo entra por cima. Aqui ninguém toca a campainha.
81|Boleto mandou três avisos. Capivara leu os três com calma e voltou para a água.
62|Boleto na mesa, Ventilador ligado. Ninguém mais achou Boleto. Foi o melhor mês do ano.
35|Boleto avisa com dez dias. Panela de Pressão avisa com dez segundos.
92|Dois Chinelos Virados formam um par. É a única combinação do zodíaco que serve para andar.
13|Um aberto dentro de casa, o outro virado no tapete. Juntos, dão azar até para o vizinho.
31|Chinelo Virado vai de escada. A relação acontece nos intervalos.
44|Chinelo Virado pergunta se aconteceu alguma coisa. Garrafa Térmica diz que não. Ninguém dorme.
77|Chinelo Virado acha que vai faltar. Cuscuz faz para vinte. Eram três.
37|Chinelo Virado mudou o vaso de lugar, por precaução. Samambaia ainda fala da janela antiga.
84|Caramelo sumiu com o outro pé. É assim que começa toda grande história.
22|Chinelo Virado viu um sinal. O sinal era Pombo.
88|Chinelo Virado teme o pior. Capivara já esteve no pior e achou a água boa.
17|Chinelo Virado dorme olhando para o teto. Ventilador balança só um pouquinho, de propósito.
41|Chinelo Virado confere o pino. Panela de Pressão se ofende. O pino está ótimo.
46|Dois Guarda-Chuvas no mesmo sofá, cada um esperando que o outro abra primeiro.
55|Moram no mesmo prédio e só se falam em dia de chuva. Falam da chuva.
26|Guarda-Chuva esqueceu o aniversário. Garrafa Térmica disse “imagina”. Faz seis anos que ela disse “imagina”.
83|Guarda-Chuva chegou ensopado. Cuscuz já tinha posto a mesa e uma toalha.
69|Samambaia quer água. Guarda-Chuva passou a vida fugindo dela. Dá certo na varanda.
73|Caramelo trouxe Guarda-Chuva de volta, todo mordido. Foi a prova de amor mais cara da rua.
33|Os dois conhecem bem a praça e evitam comentar o que cai do céu.
64|Choveu. Guarda-Chuva abriu. Capivara já estava na água e achou bonito o esforço.
12|Guarda-Chuva não pode com vento. Ventilador de Teto só tem isso para dar.
76|Panela de Pressão soltou o vapor. Guarda-Chuva abriu. Pela primeira vez, na hora certa.
39|Dois Elevadores. Quando um sobe, o outro está na garagem. Só se encontram na falta de luz.
28|Nove andares sem uma palavra. Cada um saiu achando que o outro estava bravo. Estavam.
71|Elevador ficou com o cheiro do Cuscuz. O prédio inteiro desceu no andar errado.
34|Samambaia subiu para pegar sol. Elevador parou em todos os andares. Chegou de noite.
87|Caramelo entrou, deu três voltas e deitou. Elevador nunca se sentiu tão útil.
56|Pombo entrou no Elevador por engano. Desceu no sétimo como quem mora lá.
90|Capivara não apertou botão nenhum. Estão lá dentro até agora, em paz.
42|Um sobe e desce, o outro dá voltas. Nenhum dos dois saiu do prédio.
23|Os dois sobem rápido. Só um avisa em que andar está.
15|Duas Garrafas Térmicas. Estão brigadas desde o Natal, e cada uma acha que a outra não percebeu.
97|Café e cuscuz. O zodíaco inteiro trabalha para que esta combinação exista.
32|Uma guarda tudo, a outra murcha com tudo. A visita sente o clima e leva o bolo de volta.
74|Garrafa Térmica pretendia ficar sem falar com Caramelo até sexta. Caramelo trouxe uma bolinha.
27|Pombo pousou na mesa do café. Garrafa Térmica viu, sorriu e anotou.
60|Garrafa Térmica está magoada há dois meses. Capivara vai ficar sabendo agora.
18|Ventilador tentou esfriar o assunto. Garrafa Térmica foi projetada contra isso.
36|Uma ferve e não diz nada. A outra ferve e conta para a rua. A temperatura é a mesma.
78|Dois Cuscuzes. Ninguém passa fome e ninguém lava a cuscuzeira.
63|Cuscuz oferece. Samambaia diz que não precisa. Cuscuz oferece de novo. Samambaia aceita, sofrendo.
95|Caramelo está debaixo da mesa desde cedo. Cuscuz finge que o pedaço caiu.
67|Pombo diz que veio pela companhia.
89|Cuscuz serviu. Capivara comeu. Às cinco, Cuscuz serviu de novo.
25|Ventilador na velocidade três, Cuscuz no prato. Acharam farelo na sala até dezembro.
53|Disputam a mesma boca do fogão e dizem que é brincadeira.
48|Duas Samambaias na mesma janela, disputando a luz com elogios.
21|Caramelo cavou o vaso. Foi com carinho. Samambaia não viu o carinho.
61|Pombo fez ninho em Samambaia sem perguntar. Samambaia reclama e não deixa ninguém encostar.
45|Capivara comeu um pedaço de Samambaia. Samambaia decidiu que foi um elogio.
30|Ventilador ligou no um. Samambaia balançou no três.
16|Samambaia ouviu o primeiro chiado e já se despediu dos móveis.
94|Dois Caramelos. Se conheceram há cinco minutos e já têm um território.
57|Correm um atrás do outro há anos. Se um dia se alcançarem, não têm plano nenhum.
96|Capivara deitou. Caramelo deitou em cima. Fim da reunião.
40|Caramelo passa a noite latindo para Ventilador. Ventilador acha que é plateia.
70|Panela de Pressão apitou. Caramelo uivou junto. A vizinhança não pediu bis.
50|Dois Pombos: um pão, duas opiniões.
80|Pombo pousou em Capivara. Nenhum dos dois comentou.
11|Só se encontraram uma vez. Nenhum dos dois gosta de falar desse dia.
20|Pombo pousou no fogão porque estava quentinho. Panela de Pressão começou a contar até dez.
86|Duas Capivaras na beira do mesmo assunto. Nenhuma entra. Está ótimo.
79|Ventilador contou a história inteira, duas vezes. Capivara fez “hum”.
72|Panela de Pressão está apitando. Capivara acha que é passarinho.
49|Dois Ventiladores no mesmo quarto: muito vento, nenhuma decisão.
14|Vapor e vento na mesma cozinha. Fez uma neblina bonita, e ninguém achou a porta.
52|Duas Panelas de Pressão no mesmo fogão. A rua inteira já sabe o cardápio e o motivo.`.split('\n');
X.TOQUE = ['Toque no que for mentira.', 'Toque no que não é você. O almanaque aguenta.', 'O que for calúnia, toque.', 'Pode negar. Todo mundo nega.'];
X.PLACAR = ['O almanaque acertou %c de %o com você.', 'Placar com você: %c de %o. O almanaque pede para não divulgar.', 'Até aqui, %c de %o. O padeiro acerta mais, mas não tem capa.', '%c em %o. O almanaque diz que o resto você é que não reparou.'];
X.LUGAR = ['fogão dividido|colher de pau com dono|a última fatia', 'churrasco|carvão que não pega|sal grosso no chinelo', 'prato no colo|migalha na almofada|novela com farofa', 'comida para viagem|marmita trocada|pastel no ponto de ônibus', 'mato alto|mangueira esquecida aberta|rede para um', 'pé sujo no tapete|vaso que muda de lugar|formiga no sofá', 'portão aberto|bola no telhado|conversa de muro', 'briga pelo controle|um cobertor só|o lado bom do sofá', 'visita que não senta|tchau de quarenta minutos|sapato na porta', 'ninguém em casa|chave na mão|carona até a esquina']; // 00 01 02 03 11 12 13 22 23 33
// a conta do signo contra a vida de vocês: [parentesco, quando, peso, frase, contas]. A que fala em primeira vez (X.UMA) só sai uma vez por vida. s nota, r o que falta para 100, b relação, y anos de convivência, m minha idade quando nos conhecemos, d diferença de idade (positiva: a pessoa é mais velha), c anos de namoro, j profissão, tm time: 1 o mesmo | -1 outro, k anos de casados, n idade da pessoa, f filhos
X.FATO = [
  [/^conjuge$/, x => x.k >= 5 && x.s < 45 && x.b >= 50, 5, '%s%, diz o almanaque. Quem fez essa conta nunca dividiu um cobertor por %k anos.'],
  [/^conjuge$/, x => x.k >= 3 && x.s >= 55 && x.b >= 50, 5, '%s%. Em %k anos de casamento, os %r% que faltam são a toalha molhada.'],
  [/^conjuge$/, x => x.f > 1 && x.s < 60, 4, '%s% e %f filhos. Alguém aqui não consultou o almanaque.'],
  [/^conjuge$/, x => x.s >= 55 && x.b < 45, 5, '%s% no papel. No sofá, cada um numa ponta.'],
  [/^(namorado|noivo|amante)$/, x => x.s < 45, 4, '%s%. %A disse que não liga para signo e ficou calad[o|a] até a sobremesa.'],
  [/^(namorado|noivo|amante)$/, x => x.s >= 45, 4, '%s%. %A tirou foto do resultado e já mandou para três pessoas.'],
  [/^(namorado|noivo)$/, () => 1, 3, '%A perguntou o que falta para os 100%. Você disse “nada”. Faltam %r.'],
  [/^(ex|excon)$/, x => x.s >= 50, 5, '%s% com quem já foi embora. O almanaque tem um senso de humor péssimo.'],
  [/^(ex|excon)$/, x => x.s < 50, 5, '%s%. Se vocês tivessem lido antes, teriam feito igualzinho.'],
  [/^mae$/, x => x.s < 45, 5, '%s% com a sua mãe. Ela quer saber o nome de quem fez a conta.'],
  [/^mae$/, x => x.s >= 45, 4, '%s% com a sua mãe. Ela disse que sabia disso antes de você nascer.'],
  [/^mae$/, x => x.pai && x.n > 24, 4, 'Sua mãe descobriu hoje, com %n anos, que é %T. Disse que isso explica o seu pai.'],
  [/^pai$/, () => 1, 3, 'Você contou o signo dele. Seu pai perguntou se %T é time.'],
  [/^pai$/, x => x.s < 55, 4, '%s%. Seu pai ouviu, disse “ah, é?” e foi conferir o registro da água.'],
  [/^(pai|mae)$/, x => x.fora, 99, '%s% com quem saiu e não voltou. O almanaque também não sabe onde fica essa padaria.'],
  [/^irmao$/, x => !x.half && !x.gem, 3, 'Mesma casa, mesma mãe, mesmo arroz. O zodíaco desistiu de explicar irmãos.'],
  [/^irmao$/, x => x.n > 8, 4, '%A leu que é %T e disse que isso explica quem quebrou o vaso. O vaso tem %y anos de quebrado.', x => x.y > 9 && { y: Math.min(x.y - 4, 60) }],
  [/^(padrasto|enteado)$/, () => 1, 5, 'Deu %s%. %A achou justo, para quem chegou com a novela começada.'],
  [/^filho$/, x => x.n < 7, 5, '%A tem %i e já é %T da cabeça aos pés. Os pés estão sem sapato.'],
  [/^conjuge$/, x => x.k < 5, 3, '%A pediu para ver antes de você e devolveu a folha com um canto rasgado.'],
  [/^filho$/, x => x.n >= 12, 5, '%s%. Os %r% que faltam você reconhece. São seus.'],
  [/^filho$/, x => x.n >= 12 && x.n < 19, 5, '%A leu, revirou os olhos e disse que é a coisa mais %T que você já fez.'],
  [/^filho$/, x => x.n >= 7 && x.n < 12, 5, '%A achou %s% uma nota boa. Na escola, daria para passar.', x => x.s >= 60 && {}],
  [/^filho$/, x => x.n >= 7, 3, '%A perguntou se dá para trocar de signo. Você explicou que não. Já tentou.'],
  [/^neto$/, () => 1, 5, '%s%. Com neto, o almanaque sempre arredonda para cima.'],
  [/^avo$/, () => 1, 5, '%A disse que no tempo d[ele|ela] só existiam dois signos: quem acorda cedo e preguiçoso.'],
  [/^avo$/, () => 1, 4, '%A ouviu “%T” e perguntou se você já almoçou.'],
  [/^conjuge$/, x => x.k >= 12, 5, 'Em %k anos, foi a primeira vez que alguém deu nota para vocês. %s%. Vocês pediram revisão.'],
  [/^conjuge$/, x => x.k >= 25, 5, '%A leu os defeitos do seu signo em voz alta. Você foi completando as frases sem olhar.'],
  [/^(namorado|noivo)$/, x => x.c >= 4, 6, '%c anos de namoro e ninguém tocava no assunto. O almanaque tocou: %s%.'],
  [/^(conjuge|namorado|noivo|amigo|melhoramigo)$/, x => x.d >= 8 && x.eu >= 18, 4, '%A tem %d anos a mais que você e disse que no tempo d[ele|ela] o almanaque era mais grosso.'],
  [/^(conjuge|namorado|noivo|amigo|melhoramigo)$/, x => x.d <= -10 && x.n >= 18, 4, '%A tem %d anos a menos que você e perguntou o que é um almanaque.', x => ({ d: -x.d })],
  [/^(conjuge|namorado|amigo|melhoramigo|irmao|pai|avo|cunhado|sogro|primo|tio)$/, x => x.tm < 0 && x.n >= 8, 4, '%s% sem contar o futebol. Contando, %v%.', x => ({ v: Math.max(3, x.s - 24) })],
  [/^(conjuge|namorado|amigo|melhoramigo|irmao|pai|avo|cunhado|filho|primo|tio)$/, x => x.tm > 0 && x.n >= 8, 3, '%s%, mais dez por torcerem para o mesmo time, menos dez por causa do time.'],
  [/^(amigo|melhoramigo|irmao|primo|cunhado|namorado|conjuge)$/, x => x.mesmo && x.n >= 10, 6, '%T com %T. Quando um pergunta “onde vamos comer?”, o outro pergunta também.'],
  [/^irmao$/, x => x.d > 0 && x.n < 90, 4, '%A nasceu primeiro e acha que isso conta como ascendente.'],
  [/^irmao$/, x => x.d < 0 && x.n > 5, 4, '%A chegou depois e diz que ficou com o signo que sobrou.'],
  [/^irmao$/, x => x.gem, 99, 'Vocês nasceram no mesmo dia e a conta deu %s%. Cada um sabe de quem são os %r% que faltam.'],
  [/^filho$/, x => x.n >= 22, 5, '%A acha que o signo explica por que é assim. Você tem outra explicação e vai continuar calad{o|a}.'],
  [/^mae$/, x => x.d >= 15 && x.eu < 60, 4, 'Sua mãe tinha %d anos quando você nasceu e já era %T. Diz que com o tempo só apurou.'],
  [/^pai$/, () => 1, 3, 'Seu pai pediu para ler o resto. O resto era a previsão do tempo. Ele gostou mais.'],
  [/^(amigo|melhoramigo)$/, x => x.m >= 5 && x.m < 14 && x.eu >= 25, 6, 'Vocês se conhecem desde os seus %m anos. O almanaque nunca foi a uma festa de vocês e está dando palpite.'],
  [/^(amigo|melhoramigo|irmao)$/, x => x.b >= 85 && x.n >= 12, 4, '%A guardou o papel com os %s% na carteira. Não contou para você. Você viu.'],
  [/^(amigo|melhoramigo|cunhado|primo|sobrinho|irmao|genro|filho|namorado|conjuge)$/, x => x.j, 4, 'Signo: %T. Profissão: %j. O almanaque leu as duas coisas e pediu um copo d’água.'],
  [/^(rival|inimigo)$/, x => x.y >= 10, 9, 'Há %y anos você tenta ganhar de %a em alguma coisa. Aqui deu empate: %s% para cada um.'],
  [/^(tio|primo|sobrinho|cunhado)$/, x => x.n >= 14, 4, '%A só aparece em festa. Quando você falou em signo, já estava com o prato na mão.'],
  [/^conhecido$/, x => x.n >= 12, 6, '%A nunca acertou o seu nome. O signo decorou na primeira.'],
  [/^pet$/, x => x.sp === 'Gato', 6, '%A é %T. Foi avisad[o|a] e saiu da sala.'],
  [/^pet$/, x => x.sp === 'Cachorro', 6, '%A é %T e está muito feliz com isso. Com qualquer outro também estaria.'],
  [/^(amigo|melhoramigo)$/, x => x.y >= 10, 3, 'Vocês se conhecem há %y anos e ninguém tinha perguntado o signo. Agora ficou estranho.'],
  [/^(amigo|melhoramigo)$/, x => x.s >= 60, 4, '%s%. %A sugeriu uma sociedade. É assim que as amizades acabam.', x => x.n > 17 && x.eu > 17 && {}],
  [/^(amigo|melhoramigo|colega)$/, x => x.s >= 40 && x.s < 65, 4, '%s%. Dá para um churrasco. Não dá para uma mudança.'],
  [/^(rival|inimigo)$/, x => x.s >= 50, 9, '%s% com quem você não suporta. Combinaram de nunca contar isso para ninguém. Foi a primeira combinação de vocês.'],
  [/^(rival|inimigo)$/, x => x.s < 50, 9, '%s%. Finalmente o zodíaco e %a concordam com você em alguma coisa.'],
  [/^chefe$/, () => 1, 6, '%s% com a chefia. Não ponha isso no currículo.'],
  [/^colega$/, () => 1, 5, '%s% com quem divide a geladeira da firma com você. Etiquete o pote.'],
  [/^sogro$/, () => 1, 6, '%s% com [o sogro|a sogra]. Não comente o número no almoço.'],
  [/^(cunhado|genro)$/, () => 1, 5, '%s%. Exatamente o que se espera de alguém que chega na sua casa e abre a geladeira.'],
  [/^(tio|primo|sobrinho)$/, () => 1, 5, '%s%. Vocês se veem no Natal, então são %s% de um dia por ano.'],
  [/^conhecido$/, () => 1, 4, '%s%. É a nota de quem dividiu um táxi e não trocou telefone.'],
  [/^pet$/, () => 1, 5, '%A é %T e não faz ideia. É por isso que é [o|a] %T mais feliz do zodíaco.'],
  [/^pet$/, () => 1, 5, '%s%. %A cheirou o almanaque, deu duas voltas e dormiu em cima.'],
  [/^pet$/, x => x.s < 50, 5, '%s%. %A não sabe ler porcentagem e continua esperando você na porta.'],
  [/^pet$/, x => x.s >= 50, 5, 'Perguntad[o|a] sobre o ascendente, %a foi beber água.'],
  [/./, x => x.s >= 60 && x.b < 40 && !x.pet, 3, 'O almanaque garante %s%. O almanaque não estava na última conversa de vocês.'],
  [/./, x => x.s >= 60 && x.b >= 60 && !x.pet, 2, '%s%. Pela primeira vez na história, o zodíaco e a vida real leram a mesma folha.'],
  [/./, x => x.s < 40 && x.b < 40 && !x.pet, 3, '%s%, e vocês acharam alto.'],
  [/^(conjuge|namorado|noivo)$/, x => x.fama, 4, 'Uma revista publicou os %s% de vocês com a foto de outro casal. O casal também gostou.'],
  [/^irmao$/, x => x.n > 6, 4, '%s%. %A pediu para você ler de novo, trocando os nomes. Deu o mesmo e virou discussão.'],
  [/^irmao$/, x => x.n > 12, 4, '%A disse que o almanaque foi comprado. Custou menos que o vaso.'],
  [/^mae$/, () => 1, 4, 'Sua mãe leu “%T”, tirou os óculos e perguntou se você está comendo direito.'],
  [/^mae$/, x => x.s >= 45, 4, '%s%. Sua mãe mandou a foto do almanaque para a família inteira. Saiu o dedo dela.'],
  [/^pai$/, x => x.s >= 50, 4, '%s%. Seu pai disse que não acredita. A folha apareceu na porta da geladeira.'],
  [/^pai$/, () => 1, 4, 'Seu pai achou que %T era a marca. Perguntou quanto custou.'],
  [/^filho$/, x => x.n >= 5, 4, '%A quis saber o signo do ventilador. Vocês fizeram a conta.'],
  [/^conjuge$/, x => x.k >= 2, 4, '%A leu até o fim, dobrou a folha e disse: “isso é por causa da janela”. Faz tempo que é por causa da janela.'],
  [/^(namorado|noivo|conjuge)$/, () => 1, 4, '%s%. %A arredondou em voz alta, para cima, e mudou de assunto.'],
  [/^(amigo|melhoramigo)$/, x => x.n >= 10, 4, '%A respondeu “%T, claro” e foi procurar o que isso queria dizer.'],
  [/^(amigo|melhoramigo)$/, x => x.s < 45, 4, '%s%. Vocês combinaram de culpar o almanaque da próxima vez que alguém se atrasar.'],
  [/^avo$/, x => x.s >= 40, 4, '%s%. %A recortou a folha com a tesoura de costura e guardou junto com as receitas.'],
  [/^pet$/, () => 1, 5, 'Segundo o almanaque, %a precisa de mais liberdade. %A está há uma hora deitad[o|a] na sua blusa.'],
  [/./, () => 1, 0.4, '%s%. O almanaque recomenda não discutir com almanaque.']
];
X.UMA = /primeira vez que|ninguém tinha perguntado|ninguém tocava|descobriu hoje|acertou o seu nome/;
// como cada signo recebe a notícia
X.MANDA = [
  ['%A agradeceu e pediu por escrito.', '%A quis saber até quando vale.', '%A respondeu com um boleto. Era outro assunto, mas aproveitou.'], ['%A disse que não acredita nisso e mudou o sofá de lugar.', '%A leu, bateu na madeira e leu de novo.', '%A perguntou se isso era bom ou ruim. Você disse que era bom. %A não acreditou.'],
  ['%A só viu a mensagem uma semana depois, no bolso de um casaco.', '%A disse que ia pensar e esqueceu onde deixou o pensamento.'], ['%A respondeu “e esse tempo, hein?”.', '%A gostou, desgostou e gostou de novo, nessa ordem.'],
  ['%A respondeu “legal”. Está guardado, ainda quente, para quando for preciso.', '%A sorriu. Daqui a uns anos você descobre o que era aquele sorriso.', '%A disse “não precisava”. Fazia três semanas que estava esperando.'], ['%A perguntou se você já jantou.', '%A marcou um café para comemorar. Vão dez pessoas.', '%A leu em voz alta para a cozinha inteira e serviu mais um pouco.', '%A disse que porcentagem não enche barriga e pôs um prato na sua frente.'],
  ['%A perguntou por que você demorou tanto para perguntar.', '%A disse que está ótimo. O “ótimo” durou a tarde toda.', '%A leu e ficou perto da janela, esperando você perguntar o que foi.'], ['%A respondeu em quatro segundos. Já estava no portão.', '%A mandou nove corações e um áudio em que só se ouve vento.', '%A leu, correu até a esquina, voltou e leu de novo.'],
  ['%A apareceu para discutir o resultado bem na hora do lanche.', '%A leu andando, esbarrou num poste e curtiu.'], ['%A respondeu “rs”. Vindo de Capivara, é uma carta.', '%A visualizou. É o máximo que já se conseguiu.'],
  ['%A espalhou. A rua toda já sabe a porcentagem.', '%A voltou ao assunto três vezes na mesma ligação.', '%A leu tão rápido que respondeu a pergunta da semana que vem.'], ['%A ligou na hora, aos gritos. Era alegria.', '%A disse “QUÊ?” e depois riu por dez minutos.', '%A gostou. O prédio de trás também ficou sabendo.', '%A pediu um minuto, fechou a porta e gritou na almofada. Saiu ótim[o|a].']
];
X.MANDAB = ['%A babou no resultado.', '%A tentou comer o papel.', '%A riu do seu dedo. O resto não interessou.', '%A ouviu tudo com muita atenção na sua orelha.', '%A respondeu “bu”. O almanaque não prevê isso.']; // menos de 4 anos
X.MANDAP = ['%A inclinou a cabeça para o lado. Isso quer dizer sim.', '%A ouviu tudo olhando para o pote.', '%A lambeu a sua mão bem em cima da porcentagem.', '%A ouviu até a palavra “passear”, que ninguém tinha dito.', '%A sentou em cima do resultado. Considere lido.', '%A espirrou. Foi a crítica mais curta que o almanaque já recebeu.'];
// previsões que não dão em nada: [idades, etiquetas, o que promete, o que foi]. b bebê não abre · k até 11 · t 12 a 17 · a adulto · v 62+ · x vale preso ou no espaço · T tem emprego · F famoso · N não famoso
X.ERRA = [
  ['av', '', 'Dinheiro vai entrar por uma porta que você nunca reparou.', 'Era a porta de baixo. Entrou a conta de luz.'],
  ['ta', 'x', 'Este é o ano em que você aprende a dizer não.', 'Perguntaram se você tinha aprendido a dizer não. Você disse “mais ou menos”.'],
  ['tav', '', 'Uma viagem inesperada. Leve casaco.', 'Foi até a cozinha, às três da manhã. O casaco ajudou.'],
  ['av', '', 'Uma pessoa de branco vai mudar o seu destino.', 'Era o padeiro. Ele errou o seu troco.'],
  ['a', '', 'Um número desconhecido vai ligar com uma notícia ótima.', 'Ligaram o ano inteiro. Procuravam o Cláudio.'],
  ['tav', '', 'Julho reserva uma paixão.', 'Foi por um travesseiro. Continuam juntos.'],
  ['ktav', 'x', 'Você vai encontrar uma coisa que perdeu há muito tempo.', 'Era o outro pé da meia. Você já tinha jogado fora o primeiro.'],
  ['av', 'x', 'Evite decisões importantes entre março e novembro.', 'Sobrou janeiro. Em janeiro, ninguém atendeu.'],
  ['a', 'T', 'Grandes mudanças no trabalho.', 'Trocaram a marca do café.'],
  ['tav', 'x', 'O almanaque recomenda guardar segredo sobre aquilo.', 'Você passou o ano tentando lembrar o que era aquilo.'],
  ['tav', 'x', 'Um sonho antigo vai se realizar até dezembro.', 'Foi aquele em que você chega de pijama e tem prova.'],
  ['av', '', 'A folha mostra você no alto.', 'Você trocou a lâmpada da área. Desceu com ajuda.'],
  ['ta', 'x', 'Cuidado com uma pessoa de cabelo castanho.', 'Você tomou cuidado com quarenta e uma pessoas e cansou.'],
  ['tav', '', 'O amor vai bater à sua porta.', 'Bateram. Era para o 302.'],
  ['av', 'x', 'Este ano você descansa.', 'Não.'],
  ['kav', '', 'Um animal vai trazer uma mensagem para você.', 'Um pombo trouxe. Caiu no seu ombro. Não era carta.'],
  ['ktav', 'x', 'A sua energia vai contagiar todo mundo.', 'Era gripe.'],
  ['tav', '', 'Você vai mudar a vida de um estranho.', 'Você segurou o elevador. Ele conta essa história até hoje.'],
  ['tav', 'x', 'Este ano, menos é mais.', 'Foi menos.'],
  ['ktav', '', 'Quando uma porta se fechar, uma janela vai se abrir.', 'Abriu. Entrou pernilongo.'],
  ['ta', '', 'Você vai estar no lugar certo, na hora certa.', 'O lugar estava certo. A hora era a da véspera.'],
  ['k', '', 'Um tesouro espera por você embaixo de alguma coisa.', 'Era um botão. Está numa caixa, e ninguém pode mexer.'],
  ['k', '', 'Este ano você vai voar.', 'Foi do balanço. Durou um segundo e meio.'],
  ['k', '', 'Alguém da sua sala guarda um segredo.', 'O segredo era que ele come giz. A sala inteira já sabia.'],
  ['k', '', 'Você vai comandar muita gente.', 'Na terça-feira, a fila era atrás de você.'],
  ['k', '', 'Uma coisa muito sua vai fazer uma longa viagem.', 'Foi o seu dente. Está embaixo da geladeira.'],
  ['k', '', 'Você vai descobrir a verdade sobre os adultos.', 'Eles também não sabem onde está a tesoura.'],
  ['t', '', 'Alguém vai passar a ver você com outros olhos.', 'Eram óculos. Agora a pessoa enxerga a lousa.'],
  ['t', '', 'A sua aparência vai surpreender.', 'Você cortou a própria franja.'],
  ['v', '', 'Um velho conhecido volta à sua vida.', 'Era o joelho.'],
  ['v', '', 'Você vai respirar novos ares.', 'Puseram ar-condicionado no posto. Você foi conferir seis vezes.'],
  ['v', '', 'Você vai dançar até tarde.', 'Até nove e vinte.'],
  ['v', '', 'Vão pedir a sua opinião.', 'Pediram. Você ainda está dando.'],
  ['v', '', 'Prepare-se para uma aventura radical.', 'Você subiu no ônibus com ele andando.'],
  ['ta', 'F', 'Este ano ninguém vai falar de você.', 'Durou até as nove da manhã do dia dois.'],
  ['av', 'F', 'Uma pessoa vai olhar para você e não ver a fama.', 'Era um oftalmologista. Depois pediu uma foto.'],
  ['tav', 'P', 'Novos horizontes.', 'Mudaram você para a cela com janela.'], ['tav', 'x', 'Uma resposta que você espera vai chegar.', 'Chegou: “ok”.'], ['av', '', 'Vão bater palma para você.', 'Era o moço do gás, no portão.'], ['ta', '', 'Você vai conhecer um lugar onde nunca esteve.', 'Era o outro lado do guichê. Tinham trocado a fila.'], ['tav', '', 'Um presente vem embrulhado em jornal.', 'Era peixe.'], ['k', '', 'Você vai fazer um amigo muito diferente de você.', 'É um caracol. Ele ainda está chegando.'], ['v', '', 'Alguém vai segurar a sua mão com muita atenção.', 'Era a manicure. Depois, o ortopedista.'], ['av', 'x', 'Tudo vai se encaixar.', 'Menos a tampa.'], ['tav', 'x', 'Vai chover na sua horta.', 'Você não tem horta. Choveu.']
];
// conselhos: [idades, etiquetas, conselho, botão, o que deu]. O efeito mora em signo.js, pela posição do nome no fim
X.CONS = [
  ['av', '', 'Não empreste a escada.', 'Esconder a escada', '%A pediu a escada. Você disse que não tinha. Ela estava encostada atrás de você, com o seu nome escrito.', 'escada'],
  ['tav', 'C', 'Fale menos no almoço.', 'Falar menos', 'Você falou menos no almoço. %A pôs a mão na sua testa para ver se era febre.', 'casa'],
  ['av', '$', 'Compre uma planta e dê a ela um nome importante.', 'Comprar por %d', 'A planta se chama Doutora Regina. Você já pede licença para regar.', 'planta'],
  ['tav', 'N', 'Use uma peça de roupa do avesso.', 'Virar a camisa', 'Nove pessoas avisaram. A décima copiou.', 'bom'],
  ['tav', 'F', 'Use uma peça de roupa do avesso.', 'Virar a camisa', 'No dia seguinte, duas revistas chamaram de tendência. Na quinta, a sua tia apareceu do avesso.', 'bom'],
  ['tav', 'C', 'Responda tudo com uma pergunta.', 'Por que não?', '“Como foi o seu dia?”, perguntou %a. “E o seu?”, você disse. Ficaram nisso até a hora de dormir.', 'casa'],
  ['av', 'M', 'Durma do outro lado da cama.', 'Trocar de lado', 'Você acordou às três da manhã procurando a parede. A parede era %a.', 'cama'],
  ['tav', 'A', 'Ligue para alguém que começa com %l.', 'Ligar para %n', '%A atendeu perguntando quem tinha morrido. Ninguém. Conversaram até o celular esquentar.', 'liga'],
  ['tav', '', 'Elogie um desconhecido.', 'Elogiar o casaco', 'Você elogiou o casaco de um homem no ponto. Ele olhou o casaco e disse o preço.', 'bom'],
  ['tav', '', 'Evite escada rolante.', 'Subir a pé', 'Você passou o ano na escada parada. As suas pernas ganharam um assunto.', 'saude'],
  ['av', '$', 'Jogue fora o que não usa.', 'Abrir a gaveta', 'Você jogou fora um cabo que não servia para nada. Na quinta, descobriu para que servia. O novo custou %d.', 'cabo'],
  ['av', '', 'Conte até dez antes de responder.', 'Um, dois…', 'Você contou até dez antes de dizer “bom dia”. O vizinho foi embora no quatro.', 'bom'],
  ['k', 'C', 'Guarde um pedaço para depois.', 'Guardar na mochila', 'Você guardou meio sanduíche na mochila. %A encontrou em novembro, pelo cheiro.', 'casa'],
  ['k', '', 'Não pise nas linhas da calçada.', 'Nem uma', 'Você levou meia hora para chegar à escola. Ela fica na esquina.', 'bom'],
  ['k', '', 'Escolha um número e confie nele.', 'O sete', 'Você respondeu sete em todas as contas da prova. Uma dava sete. A professora ficou olhando para você.', 'conta'],
  ['k', '', 'Empreste o seu brinquedo preferido.', 'Emprestar', 'Voltou com um braço a menos e uma história melhor.', 'bom'],
  ['k', 'C', 'Faça uma pergunta que ninguém saiba responder.', 'Perguntar no jantar', '“Quem dirige o caminhão do caminhoneiro quando ele dorme?” %A largou o garfo.', 'casa'],
  ['t', '', 'Deixe a franja decidir.', 'Largar a franja', 'A franja decidiu. Você usou boné até agosto.', 'franja'],
  ['av', '$', 'Compre um número de rifa.', 'Comprar por %d', 'Você ganhou! É uma cesta. Dentro da cesta tem um número da próxima rifa.', 'rifa'],
  ['av', 'T', 'Chegue dez minutos antes.', 'Pôr o despertador', 'Você chegou dez minutos antes e achou a chefia cantando no corredor. Ficou combinado, sem palavras, que não aconteceu.', 'bom'],
  ['v', '', 'Aceite o braço que oferecerem.', 'Aceitar', 'Um rapaz ajudou você a atravessar. Do outro lado, você esperou ele tomar fôlego.', 'bom'],
  ['v', '', 'Mude de farmácia.', 'Mudar', 'Na farmácia nova, ninguém sabe o seu nome. Você voltou para a antiga na quinta. Sentiam a sua falta desde terça.', 'bom'],
  ['av', '', 'Pague tudo em moedas.', 'Juntar moedas', 'Você pagou o café em moedas, contando em voz alta. A fila aprendeu muito sobre você.', 'bom'],
  ['tav', '', 'Não olhe para trás.', 'Seguir em frente', 'Gritaram, e você não olhou para trás. Era um homem com a sua carteira, querendo devolver. Ele alcançou você no terceiro quarteirão, sem ar.', 'bom'],
  ['av', '', 'Compre pão em outra padaria.', 'Trair o padeiro', 'Na volta, você deu de cara com o seu padeiro. Ele olhou o saco. Vocês não estão se falando.', 'mau'],
  ['ta', '', 'Faça as pazes com um objeto.', 'Pedir desculpa', 'Você pediu desculpa à impressora. Ela imprimiu.', 'bom'],
  ['ktav', 'C', 'Apague a luz ao sair.', 'Apagar', 'Você apagou a luz ao sair. %A estava no banho.', 'luz'],
  ['tav', '', 'Dê o primeiro passo.', 'Dar', 'Era degrau.', 'degrau'],
  ['tav', 'P', 'Troque de lado no pátio.', 'Atravessar o pátio', 'Do outro lado do pátio bate sol às dez. Ninguém tinha contado isso para você.', 'bom'],
  ['av', 'E', 'Mantenha os pés no chão.', 'Tentar', 'Você tentou. Aqui em cima é um conselho difícil.', 'bom'], ['tav', '', 'Chegue atrasad{o|a} de propósito.', 'Atrasar', 'Você chegou meia hora depois. Foi a primeira pessoa a chegar.', 'bom'], ['av', '', 'Leia o manual.', 'Ler', 'Você leu o manual do micro-ondas. Tem uma função que pergunta se você está com fome.', 'conta'], ['av', 'C', 'Mude os talheres de gaveta.', 'Mudar', 'Você mudou. %A comeu sopa de garfo até quinta, por princípio.', 'casa'], ['tav', 'A', 'Mande um bilhete para %n, sem motivo.', 'Escrever', '%A leu procurando o motivo. Virou o papel, cheirou e guardou. Depois mandou outro, também sem motivo.', 'liga'], ['ktav', '', 'Dê nome a uma pedra.', 'Batizar', 'Ela se chama Sandra. Está no mesmo lugar, o que diz muito sobre a Sandra.', 'bom'], ['tav', '', 'Cante no lugar errado.', 'Cantar na fila', 'Você cantou na fila do banco. Uma senhora fez a segunda voz.', 'bom']
];
// as mesmas, com outra cara, para quem já viu a primeira noutra vida
X.CERTA2 = {
  copa: [['Em junho, alguém da sua casa vai gritar com um aparelho. O aparelho não vai mudar de ideia.', 'Gritaram. O aparelho manteve o placar.'], ['Vejo a rua vazia às quatro da tarde e um cachorro sem entender.', 'Foi num jogo do Brasil. O cachorro atravessou no meio da rua, com calma.'], ['Uma bola vai decidir se o seu chefe sorri na quinta.', 'A bola decidiu. A quinta foi longa.']],
  bis: [['Fevereiro vai trazer uma coisa que não trouxe no ano passado.', 'Era o dia 29. Você usou para lavar roupa.'], ['O calendário esconde um dia. Você vai trabalhar nele de graça.', 'Dia 29 de fevereiro. Ninguém pagou a mais.']],
  maior: [['Vão pedir a sua assinatura e você vai descobrir que não tem uma.', 'Você fez 18 e assinou de quatro jeitos diferentes. O banco escolheu o pior.']],
  tia: [['Uma mochila maior que você vai passar por uma porta. Você vai junto.', 'Era o primeiro dia de aula. A mochila entrou primeiro.']],
  oito: [['Um caderno só não vai mais bastar.', 'São oito matérias e dez cadernos. Dois são só de desenho.']],
  passa: [['No fim do ano, alguém vai perguntar se é pavê.', 'Era. A piada veio inteira.'], ['Vejo uma travessa que ninguém pediu e que todo ano volta.', 'Era salpicão, com maçã. Voltou para casa com a tampa trocada.'], ['Em dezembro você vai ganhar uma coisa que já tem, embrulhada por alguém que sabia.', 'Era um par de meias. Você agradeceu com a meia igual no pé.']],
  taca: [['À meia-noite do dia 31, sete ondas vão esperar por você. Ou a poça do quintal.', 'Foi a poça. Você pulou sete vezes e escorregou na oitava, que não era necessária.'], ['No último minuto do ano, alguém vai errar a contagem.', 'Pularam do seis para o quatro. O ano novo entrou um segundo antes.']],
  quando: [['Uma tia vai olhar para a sua mão antes de olhar para você.', 'Olhou. Não tinha aliança. Ela disse “tudo tem o seu tempo” e serviu você por último.', 'Este ano ela olhou direto nos seus olhos. Já tinham contado.']],
  nada: [['Você vai dizer “chego em cinco minutos” de dentro do banho.', 'Você disse. Eram quarenta.'], ['Alguém vai pedir uma caneta emprestada e olhar nos seus olhos ao prometer.', 'A caneta mora em outra casa agora.'], ['Você vai entrar num cômodo e esquecer o que foi buscar.', 'Aconteceu umas trinta vezes. Era a tesoura.'], ['Uma senha sua vai deixar de ser aceita sem explicação.', 'Faltava uma maiúscula. Agora falta você lembrar qual.']]
};
// previsões que acertam porque já estava marcado: id → [o que diz, o que foi, se não foi]. %q e %m vêm de signo.js
X.CERTA = {
  copa: ['Por volta de julho, onze pessoas que você nunca viu vão decidir o humor da sua casa.', 'Decidiram.'],
  bis: ['Este ano vai parecer mais comprido. Um dia mais comprido, para ser exato.', 'Teve vinte e nove de fevereiro. Caiu bem no meio da semana, sem fazer nada por ninguém.'],
  maior: ['No próximo aniversário, uma porta se abre. Do outro lado tem uma fila e uma senha.', 'Você fez 18. A senha era 214.'],
  tia: ['Vão apresentar a você uma tia que não é da família e umas vinte pessoas do seu tamanho.', 'A tia se chama professora. As vinte pessoas querem o seu lápis.'],
  oito: ['A sua professora vai virar oito.', 'Virou. Cada uma das oito acha que só existe a matéria dela.'],
  fim: ['Vejo o fim de uma era, com camiseta assinada e gente chorando com quem mal falou.', 'A camiseta não cabe mais. Tem uma assinatura que ninguém sabe de quem é.', 'A era pediu mais um ano.'],
  canudo: ['Um canudo vem aí. Vazio, mas vem.', 'Veio. O diploma de verdade chega pelo correio, qualquer dia.', 'O canudo ficou para depois. Já estava vazio mesmo.'],
  bebe: ['Uma pessoa pequena está a caminho e já tem opinião sobre o seu sono.', 'Chegou. A opinião era contra.', ''],
  solto: ['Uma porta vai se abrir. Desta vez, por fora.', 'Abriu. Lá fora estava mais claro do que você lembrava.', 'A porta ainda está pensando.'],
  casa: ['Vejo flores, uma conta de buffet e uma tia dançando antes da música.', 'A tia dançou antes, durante e na foto.', 'A tia acabou dançando na festa de outra pessoa.'],
  quita: ['Alguém que lembra de você todo mês vai parar de lembrar. Você vai sobreviver.', 'Última parcela paga. O banco mandou um abraço e uma oferta de crédito.', 'Lembraram de você de novo, com juros.'],
  parcela: ['Vejo uma visita mensal, muito pontual, que nunca traz bolo.', 'A parcela veio nos doze meses. Nunca trouxe bolo.'],
  redondo: ['Um número redondo se aproxima e vai perguntar o que você fez com o anterior.', 'Você fez %q. O número perguntou. Você mudou de assunto.'],
  lei: ['%m vai virar gente grande. Por lei, não por fato.', '%m fez 18 e continua perguntando onde fica a toalha.', ''],
  treze: ['Alguém da sua casa vai parar de contar as coisas. É a idade.', '%m fez 13. Respondeu “nada” duzentas e onze vezes.', ''],
  bodas: ['Um metal está para entrar no seu casamento.', '%q anos de casados. Deram para vocês uma travessa, que também entra na conta.', ''],
  prova: ['Vão pedir, com carimbo, que você prove que está viv{o|a}.', 'Você provou. O moço do guichê pediu mais um documento.'],
  leao: ['Entre março e maio, você vai procurar um papel de médico que jurava ter guardado.', 'Você achou no dia 2 de junho.'],
  decimo: ['Em dezembro chega um dinheiro que foi gasto em novembro.', 'O décimo terceiro chegou. Já tinha ido.'],
  velas: ['Alguém da família vai precisar de um bolo maior, por causa das velas.', '%m fez %q anos. O bolo aguentou. Os bombeiros foram muito simpáticos.', ''],
  passa: ['Em dezembro, uma uva-passa vai tentar entrar no seu prato sem ser vista.', 'Estava no arroz.'],
  taca: ['Perto da meia-noite do último dia, você vai prometer uma coisa para uma taça.', 'A taça ainda lembra.'],
  quando: ['Num almoço, vão perguntar a você quando sai o casamento.', 'Perguntaram em fevereiro. E em abril, para ver se a resposta tinha mudado.', 'Desta vez ninguém perguntou. Alguém já respondeu.'],
  nada: ['Uma pessoa vai dizer “a gente precisa marcar”.', 'Não marcaram.']
};
X.COR = ['bege de parede alugada', 'azul de caneta emprestada', 'verde de piscina em maio', 'vermelho de sinal fechado', 'cinza de elevador', 'amarelo de recado antigo', 'branco de geladeira vazia', 'roxo de carimbo', 'laranja de cone', 'marrom de móvel de vó', 'preto de tela travada', 'rosa de conta atrasada', 'prata de papel-alumínio usado duas vezes'];
X.NUM = ['8 e meio', 'o do ônibus que acabou de passar', '4, dividido com alguém', '1.043', 'o da senha que você esqueceu', '6, de cabeça para baixo', 'zero à esquerda', '3, no máximo', '71, às terças', 'o que você pensou primeiro', '29, quando tiver', 'nenhum, este ano'];
X.EVITE = ['quina de mesa', 'promessa em voz alta', 'cadeira de plástico com a perna torta', 'meia molhada', 'fila que anda rápido', 'gente que diz “confia”', 'pote sem tampa', 'sofá branco', 'responder “quem sabe”', 'dizer “que calmo está hoje”', 'olhar as horas no micro-ondas', 'última coxinha', 'atalho', 'grupo da família depois das dez'];
// Madame Creusa (destiny.js) não acredita em signo
X.CREUSA = ['“Signo?”, disse a Madame Creusa, polindo a bola de cristal. “Isso é superstição.”', '“%S?”, disse a Madame Creusa. “Isso é %w.” E voltou a conversar com a bola.', 'A Madame Creusa acertou %h das %t que disse a você. “E esse papelzinho?”, ela perguntou. O papelzinho: %c de %o.', '“Eu não dependo de data de nascimento”, disse a Madame Creusa. “Basta a mão e o dinheiro na outra.”'];
// o dia em que a certidão estava errada: %d e %e as duas datas, %S o signo de antes, %T o de verdade, %z quantos dias
X.CERT = [
  ['pai', 'Seu pai só foi ao cartório %z dias depois do parto. Com vergonha da moça do balcão, disse que você tinha acabado de nascer.'],
  ['mae', 'Sua mãe mandou o seu tio registrar você. O seu tio foi %z dias depois, não lembrava a data e deu a do aniversário de um cachorro.'],
  ['', 'O escrivão copiou a data da pessoa que estava na sua frente na fila. Essa pessoa também acaba de descobrir que não era ela.'],
  ['', 'Duas crianças foram registradas no mesmo minuto, e as datas saíram trocadas. A outra já foi avisada e está muito ofendida.']
];
X.CERTL = ['Você pediu a segunda via da certidão e leu direito pela primeira vez: a data estava errada desde o começo. Você não é %S. É %T.', 'A moça do cartório olhou a certidão, olhou você e chamou outra moça. Você nasceu em %e. A vida inteira de %S, e você é %T.'];
X.SABIA = [['“Eu sempre soube.” %A nunca tinha comentado.'], ['“Estava na cara”, disse %a, olhando para outra parte da sua cara.'], ['%A garante que falou isso num aniversário, em %y. Ninguém lembra.'], ['“Desde pequen{o|a}”, garantiu %a, que conheceu você com %g anos.', x => x.g >= 14], ['“%S? Você? Nunca foi.” Até ontem, %a dizia que era a sua cara.'], ['%A só balançou a cabeça devagar, como quem ganhou uma aposta de muitos anos.'], ['“Mãe sabe.” Ela não explicou por que não avisou.', x => x.p.rel === 'mae'], ['%A sempre soube e tem um exemplo: aquela vez da melancia.']];
X.NAOSABIA = [['“E agora?”, perguntou %a, e sentou.'], ['%A pediu para ver o papel. Depois pediu para ver o verso.'], ['“Para mim continua %S.” %A encerrou o assunto e foi lavar a louça.', x => x.p.age > 9], ['%A quis saber se muda a idade. Não muda. Perdeu o interesse.'], ['“Então o bolo era no dia errado?” %A está refazendo a conta dos bolos.'], ['%A quer trocar o signo d[ele|ela] também.', x => x.p.age < 40], ['%A foi conferir a própria certidão e voltou quiet[o|a].', x => x.p.age > 17]];
X.CERTX = ['A combinação de vocês foi de %u% para %v%. %A está relendo as duas folhas.', 'De %u% para %v%, da noite para o dia. %A disse que já sentia uma diferença.'];
X.CERTF = [['Você assumiu %T. Relendo os últimos %n anos, fez sentido na hora.', 'O bolo continua no dia antigo. Já estava encomendado.'], ['O papel diz %T. Você diz %S. O almanaque anotou os dois e ficou quieto.', 'O bolo continua no dia antigo, e agora com um motivo.']];
// comentário depois de um fato estranho no mapa da vida
X.COISA = ['Coisa de %S.', 'O ascendente tentou impedir.', 'Quem é de %S nem se surpreendeu.', 'A culpa é do ascendente.', 'É a cara do signo.', 'O almanaque prefere não comentar.', '%A não explica isso. Ninguém explica.'];
})();
