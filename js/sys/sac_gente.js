/* BoboLife — A sua ligação é muito importante (nn_), 2 de 4: a gente de verdade. Quem atende, o que acontece na sua casa, como termina e o que volta.
   Falas: [tom, o que você diz, o que acontece]. Tons: g gentil · f firme · m mentira · c choro. Quem atende é sempre melhor que o sistema.
   {a|b} concorda com quem joga · [a|b] com quem está na outra ponta · {a} atendente · {b} gerente · {c} colega de escola. Linha com um {nome} que a vida não tem é pulada sozinha. */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.sacTxt; if (!X) return;

// ==== QUEM ATENDE: k marca a mentira que volta
X.H1 = [
  { t: '“Boa tarde, meu nome é {a}, em que posso ajudar? Antes de você falar, uma notícia ótima: seis meses grátis.” Ao fundo, trinta pessoas dizem a mesma frase.', o: [
    ['g', '“{a}, que horas você almoça?”', '“Faz quatro anos que ninguém me pergunta isso.” Uma pausa. “Meio-dia e quarenta. Vinte minutos. Hoje foi {coxa}.”'],
    ['f', '“Não quero de graça. Quero sem.”', '“Sem…” Barulho de folhas. “O roteiro não tem resposta para ‘sem’.” Mais folhas. “Tem para ‘cem’.”'],
    ['m', '“Vou me mudar para uma caverna.”', '“Que bom! Temos cobertura em cavernas. Qual é o número da caverna?”', 'cav'],
    ['c', 'Chorar', '“Não chora, que aqui dentro isso pega.” Do outro lado, alguém já fungou.']] },
  { t: '“Oi, aqui é {a}! O seu contrato faz aniversário hoje. Você ganhou seis meses!” Uma corneta de brinquedo, sem vontade.', o: [
    ['g', '“De quem é essa corneta?”', '“Da empresa. A gente divide, tem escala.” {a} soprou de novo, agora para você. Saiu bem mais bonito.'],
    ['f', '“O presente que eu quero é ir embora.”', '“Isso eu nunca vi embrulhado”, disse {a}. “Mas vou procurar no estoque.”'],
    ['m', '“Eu morri na terça.”', '“Meus sentimentos.” Teclado. “{O senhor|A senhora} prefere manter o plano no mesmo endereço?”', 'mor'],
    ['c', 'Chorar', '{a} passou a corneta para a mesa do lado e assoou o nariz. O som foi parecido.']] },
  { t: '“{a}, boa noite. O sistema diz aqui que você está feliz. Posso confirmar?”', o: [
    ['g', '“E você, {a}, está?”', 'Onze segundos. “O sistema não pergunta isso.” Outra pausa. “Estou fazendo um curso de confeitaria.”'],
    ['f', '“O sistema mentiu.”', '“Ele mente mesmo”, disse {a}, baixinho. “Outro dia falou que era segunda. Era quinta.”'],
    ['m', '“Vou morar num navio.”', '“Qual navio?” Você olhou em volta. “O… Geladeira.” “O Geladeira tem cobertura até a Groenlândia.”', 'nav'],
    ['c', 'Chorar', '“Vou marcar ‘muito feliz’”, disse {a}. “São lágrimas. Ele só entende até aí.”']] },
  { t: '“Oi, {a}. Vou falar a verdade: se você ficar, eu ganho um ponto. Com dez pontos, ganho uma folga. Eu tenho nove.”', o: [
    ['g', '“E se você pedir a folga sem ponto nenhum?”', '“Pode isso?” {a} tapou o fone e perguntou. Voltou rindo. “Não pode. Mas ninguém soube dizer por quê.”'],
    ['f', '“Nove é um número bonito. Me tira daqui.”', '“É bonito mesmo”, disse {a}. O teclado trabalhou com dignidade.'],
    ['m', '“Eu sou o décimo primeiro. O décimo já foi.”', 'Dava para ouvir {a} contando nos dedos. “Então a folga era hoje. Eu vim à toa.”'],
    ['c', 'Chorar', '“Assim eu choro também e perco um ponto”, disse {a}. Perdeu o ponto.']] },
  { t: 'Uma voz muito nova lê devagar: “Meu nome é {a}, espaço para o nome. Seis meses grátis, ou doze pela metade do dobro. Qual das duas?” É o primeiro dia de {a}.', o: [
    ['g', '“Quer treinar comigo? Eu espero.”', '{a} leu as quatro páginas em voz alta. Você corrigiu uma vírgula. “Passei?” Passou.'],
    ['f', '“A metade do dobro é o inteiro.”', 'Barulho de calculadora. “{Moço|Moça} do céu.” {a} chamou a mesa inteira para ver.'],
    ['m', '“O médico me proibiu de assinar coisas.”', '“Por quanto tempo?” “Para sempre.” “Então pode ser por voz.”', 'med'],
    ['c', 'Chorar', '{a} chorou junto. Vocês respiraram na mesma hora, como se tivessem ensaiado.']] },
  { t: '“{emp}, {a}, bom dia. Não desliga, por favor. As últimas seis pessoas desligaram e eu comecei a achar que era a minha voz.”', o: [
    ['g', '“A sua voz é a melhor coisa desta ligação.”', 'Não veio resposta. Veio uma cadeira girando uma volta inteira.'],
    ['f', '“Eu não desligo. Mas também não fico.”', '“Isso é a coisa mais honesta que me disseram hoje”, disse {a}. “E a mais triste. Vou anotar as duas.”'],
    ['m', '“Aqui quem fala é a gravação de {n}.”', '“Ah, desculpe.” {a} esperou o sinal e deixou recado. O recado era um bom recado.'],
    ['c', 'Chorar', '“É a minha voz, né?”, disse {a}. Não era. Você levou quatro minutos para explicar isso soluçando.']] }
];
X.H1A = { t: '“Peraí. Eu conheço essa voz.” Cadeiras se arrastam. “É {o senhor|a senhora} mesmo? Da televisão? Aqui é {a}. Ganhou seis meses, ganhou doze, ganhou o que quiser.”', o: [
  ['g', '“Sou eu. E você é {a}, do telefone.”', '“Gente, sabe o meu nome!” O andar inteiro bateu palma com uma mão só. A outra estava no mouse.'],
  ['f', '“Gente famosa também cancela.”', '“Cancela nada”, disse {a}. “Quem cancela vocês é o povo.” Vocês riram. Ninguém cancelou.'],
  ['m', '“Não, só tenho a voz parecida.”', '“Que pena. Eu ia pedir para gravar um ‘aguarde um instante’. A nossa pessoa ficou rouca.”'],
  ['c', 'Chorar', '“É de verdade ou é cena?”, disse {a}. Silêncio. “Porque, se for cena, está muito bom.”']] };
X.ACEITA = ['“Está bem. Seis meses.”', '“Seis meses grátis? Fechado.”', '“Você me convenceu.”'];

// ==== A GERENTE
X.H2 = [
  { t: '“Aqui é {b}, a gerente.” A voz falha. “Desculpa. É que todo mundo me liga para ir embora. Ninguém liga para chegar.”', o: [
    ['g', '“Oi, {b}. Eu acabei de chegar.”', '{b} riu chorando, que é um barulho de torneira. “Fica mais um minuto?” Você ficou três.'],
    ['f', '“Eu vou, mas vou com educação.”', '“É assim que se vai”, disse {b}, assoando o nariz. “Vou ensinar isso na reunião.”'],
    ['m', '“Eu não vou embora. Vou só até ali.”', '“Foi o que o Marcos disse.” Você não perguntou quem era o Marcos. {b} contou assim mesmo.'],
    ['c', 'Chorar junto', 'Vocês choraram em turnos, como quem divide um guarda-chuva.']] },
  { t: '“Gerência, {b}. Você é a pessoa cento e doze de hoje. Eu conto. A médica mandou parar de contar.” Um soluço. “Cento e doze.”', o: [
    ['g', '“Então desconta uma. Eu liguei para conversar.”', '“Cento e onze”, disse {b}, e respirou fundo. Um telefone tocou longe. Ela deixou tocar.'],
    ['f', '“Cento e doze é um bom número para parar.”', 'Ela anotou. Dava para ouvir que o lápis concordava.'],
    ['m', '“Eu sou a cento e treze. A de antes desistiu de desistir.”', '“Então conta como venda!” Palmas no fundo. Alguém estourou um saquinho de pão.'],
    ['c', 'Chorar junto', '“Não, por favor”, disse {b}, rindo sem querer. “Para dois eu não tenho formulário.”']] },
  { t: '“Meu nome é {b} e a minha meta é você.” Um soluço. “Não. Meta é o meu gato. Hoje eu estou misturando tudo.”', o: [
    ['g', '“Como está o gato?”', '“Gordo.” A voz dela secou na hora. “Dorme em cima dos cancelamentos. O seu deve estar embaixo dele.”'],
    ['f', '“Tira o gato de cima da minha pasta.”', 'Um miado comprido. “Pronto”, disse {b}. “Ele te odeia. Eu, não.”'],
    ['m', '“Eu sou {veterinário|veterinária}.”', 'Vinte perguntas depois, você tinha receitado menos ração e uma caixa de papelão. O gato melhorou.'],
    ['c', 'Chorar junto', 'O gato veio ver o que era. Deu para ouvir o ronrom. Ficaram os três ali.']] },
  { t: '“{b}, gerência. Vou ler a frase que me mandam ler: ‘O que podemos fazer para você ficar?’” O papel cai. “Agora a minha: me leva junto.”', o: [
    ['g', '“O que você faria, se saísse?”', '“Uma barraca de {caldo}.” Respondeu rápido demais para estar inventando.'],
    ['f', '“Primeiro eu. Depois você.”', '“Fila”, disse {b}. “Até nisso.” Mas digitou.'],
    ['m', '“Estou com o carro na porta.”', 'Barulho de bolsa fechando. “Você não está, né?” Você não estava. Ela abriu a bolsa de novo, sem mágoa.'],
    ['c', 'Chorar junto', '“Assim não”, disse {b}. “Chorar é a minha função. Está no meu contrato.”']] },
  { t: 'Quem atende já está chorando. “Não é com você”, diz {b}, a gerente. “É que me deram uma placa: ‘Dez anos sem perder ninguém’. Eu não sei onde pôr.”', o: [
    ['g', '“Põe na parede e me deixa ser a primeira pessoa.”', '“A primeira”, repetiu {b}. Barulho de martelo, torto. “Ficou bonito. Pode ir quando quiser.”'],
    ['f', '“Dez anos prendendo gente, {b}.”', 'Silêncio. “Dito assim, parece outra placa.” Ela virou a placa para a parede.'],
    ['m', '“A placa está com o nome errado. Li na internet.”', 'Ela foi conferir. Estava. Faz dez anos que {b} se escreve de outro jeito.'],
    ['c', 'Chorar junto', 'A placa serviu de bandeja para os lenços. Foi a primeira utilidade dela.']] }
];
X.H2R = { t: '“Aqui é {b}, a editora. Você é {o nosso leitor|a nossa leitora}.” “{Um dos leitores|Uma das leitoras}?” Papel sendo dobrado. “Não”, ela diz. “{O|A}.”', o: [
  ['g', '“Então me conta qual é a próxima capa.”', '“Cortina blecaute para colheitadeira.” Ela esperou. Você disse que parecia muito bom. Ela precisou largar o telefone um instante.'],
  ['f', '“Eu nunca assinei esta revista.”', '“Eu sei. Fui eu.” Ela limpou a garganta. “Era um ano de vendas baixas, e o seu nome estava na lista. Achei simpático.”'],
  ['m', '“Vou parar de ler. São os meus olhos.”', '“A gente aumenta a letra.” Barulho de régua. “Dá quatro palavras por página. Dá.”'],
  ['c', 'Chorar junto', '“Se for chorar, chora em cima da errata”, disse {b}. “O papel é melhor.”']] };
// quem, criança, apertou todos os números de uma vez (X.CRI)
X.H2K = ['f', '“Eu nunca assinei esta revista.”', '“Assinou. Está gravado.” Um clique, e uma voz de criança: “um, dois, três, todos”. Era a sua. {b} deixou tocar duas vezes.'];
X.FICA = '“Quer saber? Eu continuo assinando.”';

// ==== O COLEGA DE INFÂNCIA
X.H3 = [
  { t: '“Nome completo, por favor.” Você diz. Silêncio. “{n}? Da terceira fileira? Aqui é {c}. Você me deve uma borracha.”', o: [
    ['g', '“Eu ainda tenho. É a verde?”', '“É A VERDE!” Alguém mandou baixar a voz. {c} baixou. “É a verde”, sussurrou.'],
    ['f', '“Prescreveu, {c}. Me cancela.”', '“Borracha não prescreve.” Mas {c} já estava digitando com dois dedos, igual à aula de informática.'],
    ['m', '“Deve ser outra pessoa.”', '“Com essa risada?” Você não tinha rido. Riu. Pronto.'],
    ['c', 'Chorar', '“Você chorava igualzinho na segunda série”, disse {c}. “Dentro do casaco. Eu via.”']] },
  { t: '“Não acredito. Fala ‘presente’.” Você não entende. “Fala ‘presente’, do jeito da chamada. É {c}!”', o: [
    ['g', '“Presente.”', '“É VOCÊ!” {c} contou para a mesa do lado. Ninguém ali tinha estudado com vocês. Ficaram contentes assim mesmo.'],
    ['f', '“Presente. Agora me dá falta.”', '“Vou dar. Falta definitiva.” {c} achou a tecla. “Sempre quis fazer isso com alguém.”'],
    ['m', '“Não sou eu. É da família, a voz é igual.”', '“Da família ninguém diz ‘presente’ com esse medo da tabuada.”'],
    ['c', 'Chorar', '“Presente”, saiu fininho. Do outro lado, {c} fechou a porta da sala. “Aqui ninguém te vê. Pode.”']] },
  { t: '“Eu conheço esse suspiro”, diz a voz. “Aqui é {c}. A gente fez uma peça na escola. Eu era a árvore.”', o: [
    ['g', '“Foi a melhor árvore que eu já vi.”', '“Eu ensaiei o vento”, disse {c}. “Ninguém reparou no vento.” Você tinha reparado. Demorou para dizer, mas disse.'],
    ['f', '“Árvore, me tira daqui.”', '“Árvore não anda”, disse {c}. “Mas esta aqui tem senha do sistema.”'],
    ['m', '“Eu era a outra árvore.”', '“Só tinha uma.” Pausa. “Você era a pedra.” Você era a pedra.'],
    ['c', 'Chorar', '“Na peça também era você que chorava”, disse {c}. “E nem tinha fala.”']] },
  { t: '“O seu cadastro tem uma letra que eu conheço. É a de quem me passou cola errada em geografia.” Uma pausa. “Aqui é {c}. A capital não era aquela.”', o: [
    ['g', '“Eu também marquei aquela.”', '“Também?” {c} levou décadas para rir disso. Riu agora, de uma vez só.'],
    ['f', '“Me cancela e a gente fica quite.”', '“Quite”, disse {c}. Dava para ouvir um assunto antigo saindo da sala.'],
    ['m', '“Era pegadinha. Eu sabia a certa.”', '“Então qual era?” Vocês ficaram em silêncio. Ninguém sabe até hoje.'],
    ['c', 'Chorar', '“Não era para tanto”, disse {c}. “Eu passei com seis.”']] }
];
X.H3V = { t: '“{n}. De novo.” É {c}. “Eu pedi para passarem para mim quando fosse você.”', o: [
  ['g', '“Como vai a vida, {c}?”', '“Fui promovid[o|a] duas vezes. Continuo na mesma cadeira. Ela é que foi promovida.”'],
  ['f', '“Você já sabe o que eu quero.”', '“Sei. Deixei a tela aberta desde a última vez.”'],
  ['m', '“Desta vez eu liguei para ficar.”', '“Você mente igualzinho em todas as décadas”, disse {c}.'],
  ['c', 'Chorar', '“Eu trouxe lenço”, disse {c}. “Desde a outra vez.”']] };

// ==== NA SUA CASA: [quando (0 começo · 1 meio · 2 fim), o que aparece no desenho, texto]
X.CASA = [
  [0, 'cafe', 'O café esfriou.'], [0, 'cafe', 'Você esquentou o café. Ele esfriou de novo, mais decidido.'], [0, 'pao', 'O pão pulou da torradeira e ficou olhando para você.'], [0, 'pet', '{pet} veio ver com quem você falava. Com ninguém.'], [0, 'roupa', 'A máquina de lavar terminou. A musiquinha dela é melhor que a da espera.'], [0, 'pombo', 'Um pombo pousou na janela, ouviu um pouco e ficou.'], [0, 'risco', 'Você desenhou um labirinto na conta de luz. Ele não tem saída.'], [0, 'viz', '{viz} acenou da janela. Você acenou com a colher.'],
  [1, 'pet', '{pet} dormiu em cima do fio.'], [1, 'tv', 'Na sala, passou uma novela inteira. A vilã se arrependeu.'], [1, 'bolsa', '{par} saiu para trabalhar. {par} já voltou.'], [1, 'altura', '{fil} perguntou se você ainda mora aqui.'], [1, 'pizza', 'Chegou uma pizza. Quem pediu foi a fome, por conta própria.'], [1, 'planta', 'A planta da janela soltou uma folha. Você viu começar e terminar.'], [1, 'abacate', 'O abacate ficou maduro, passou do ponto e foi embora. Você acompanhou tudo.'], [1, 'pombo', 'O pombo trouxe outro pombo para ouvir.'], [1, 'viz', '{viz} pôs uma cadeira na janela e está assistindo.'], [1, 'risco', 'O labirinto da conta de luz já passou para a toalha.'], [1, 'roupa', 'A roupa secou no varal. Alguém recolheu, dobrou e guardou com você no meio.'],
  [2, 'teia', 'Uma aranha terminou a casa dela entre a sua orelha e a parede.'], [2, 'natal', 'Montaram a árvore de Natal em volta de você.'], [2, 'altura', '{fil} cresceu dois centímetros. Marcaram na parede, do seu lado.'], [2, 'viz', '{viz} terminou a obra. A obra!'], [2, 'bolsa', '{par} contou uma coisa importante. Você pediu um minuto com o dedo. Faz quarenta.'], [2, 'bolo', 'Cantaram parabéns na cozinha. Você bateu palma na perna, com uma mão só. Não sabe de quem era.'], [2, 'pombo', 'Os pombos têm filhotes. Um deles já imita a gravação.'], [2, 'tv', 'Estreou a novela nova. É com a filha da vilã.'], [2, 'luz', 'Anoiteceu. Alguém acendeu a luz em cima de você, como se faz com planta.'], [2, 'planta', 'A planta chegou ao teto e começou a voltar.'], [2, 'pet', '{cao} ouviu a música tantas vezes que já uiva no tom.']
];

// ==== COMO TERMINA: n nome · ic · t o fim · v o que volta, anos depois · c cor. {k} é há quanto tempo
X.F = {
  cancelou: { n: 'Cancelado', ic: '✅', c: 'good', t: ['“Pronto”, disse a voz. “Cancelado.” Você ficou com o telefone na mão, esperando a pegadinha. Não tinha.', 'Cancelaram. Do outro lado, alguém bateu palma uma vez só e foi repreendido. A cozinha ficou enorme.'], v: ['Chegou uma carta de {emp}. Dentro, uma palavra: “Volte”. A letra era tremida.', 'Faz {k} que você cancelou {emp}. Às vezes ainda pega o telefone, só para ouvir ninguém.'] },
  vizinha: { n: 'Cancelou a conta errada', ic: '🏚️', c: 'bad', t: ['“Encerrado”, disse a voz, “o contrato de {viz2}.” Atrás da parede, alguém disse “ué”.', 'Você confirmou depressa demais. O contrato encerrado era o de {viz2}. O seu renovou, para comemorar.'], v: ['{viz2} contou no portão que um dia {emp} sumiu sem explicação. “Um milagre”, disse. Você aceitou o bolo.', 'Todo fim de ano você leva um panetone para {viz2}. {viz2} acha exagero. Você acha pouco.'] },
  maior: { n: 'Saiu com um plano maior', ic: '👑', c: 'bad', t: ['Você ligou para sair de {emp} e saiu com {emp} Ouro, dois brindes e um dependente chamado Alô. São {R} a mais este ano.', '“Cancelamos um dos seus quatro planos”, disse a voz. Você só tinha um quando ligou. São {R} a mais este ano.'], v: ['Chegou a carteirinha nova de Alô, seu dependente em {emp}. No lugar da foto tem uma orelha.', '{emp} mandou parabéns pelos dezoito anos de Alô, seu dependente. Você se emocionou antes de lembrar.'] },
  fantasma: { n: 'Cancelou, e continuam cobrando', ic: '👻', c: '', t: ['Cancelaram, deram os parabéns e disseram que foi um prazer. No dia 5 chegou a fatura. No campo “motivo” estava escrito “saudade”.', 'Está cancelado. Consta como cancelado. A fatura também consta.'], v: ['Chegou mais uma fatura de {emp}, cancelada há {k}. O valor é zero. O vencimento é sexta.', '{emp} avisou que o seu nome vai para a lista de quem deve zero. Você pagou, para evitar problema.'] },
  caiu: { n: 'A linha caiu no minuto 58', ic: '📉', c: 'bad', t: ['Minuto 58. “Prontinho, agora é só…” Tu, tu, tu. Você disse uma palavra que a cozinha nunca tinha ouvido.', 'No minuto 58, a linha caiu. Você continuou um tempo com o telefone no ouvido, por educação.'], v: ['Você sonhou com o que vinha depois de “agora é só”. Acordou antes.', 'Alguém disse “agora é só” na padaria, e você segurou no balcão.'] },
  desligou: { n: 'Você desligou', ic: '📴', c: '', t: ['Você desligou. O silêncio da cozinha estava tão bom que ninguém mexeu nele até a noite.', 'Você desligou no meio de uma frase da gravação. Ela terminou a frase sozinha, em algum lugar.'], v: ['O telefone tocou: “A nossa ligação caiu?” Você fez voz de gravação e pediu que aguardasse. Aguardaram onze minutos.'] },
  credito: { n: 'Seis meses grátis', ic: '🎁', c: '', t: ['Você aceitou. Só no banho lembrou do que tinha ido fazer. Ficou um crédito de {R} e uma fidelidade novinha.', '{a} comemorou de verdade, com a mesa toda. Era o ponto que faltava para uma folga. Você ganhou {R} de crédito, e {a}, uma quinta-feira.'], v: ['Acabaram os seis meses grátis de {emp}. Atrás deles vinham outros doze, de mãos dadas.'] },
  contratado: { n: 'Ofereceram um emprego', ic: '🎧', c: 'good', t: ['“Você sabe o menu de cor e não gritou com ninguém”, disse {b}. “Quando pode começar?”'], v: ['Alguém ligou engano, e você disse “em que posso ajudar?” sem pensar. Ajudou.'] },
  voz: { n: 'Agora a voz é a sua', ic: '🎙️', c: 'good', t: ['“Fala ‘aguarde um instante’”, pediu {a}. Você falou. Um silêncio. “A nossa pessoa se aposentou. Dá para falar de um a nove?” Pagaram {R}.'], v: ['Você ligou para a farmácia e quem atendeu foi você. “A sua ligação é muito importante”, você disse. Quase deu para acreditar.', 'Uma criança na fila do mercado apontou para você: “É o um, o dois e o três!”'] },
  amigo: { n: 'Uma amizade', ic: '🧁', c: 'good', t: ['A conta foi cancelada e ninguém desligou. {a} sai às seis. Domingo tem bolo de prova do curso de confeitaria.', 'Vocês cancelaram a conta em um minuto e ficaram mais vinte na linha. {a} anotou o seu número. O de verdade, não o de cliente.'], v: ['{a} te apresentou para a família como “o melhor cancelamento da minha carreira”.'] },
  colega: { n: 'A terceira fileira', ic: '🏫', c: 'good', t: ['{c} cancelou tudo em um minuto, e vocês falaram da escola por vinte. A linha é gravada. Alguém da qualidade ouviu até o fim e deu dez.'], v: ['Chegou pelo correio uma borracha verde, gasta. Sem bilhete. Nem precisava.', 'Chegou pelo correio uma foto da turma. Alguém circulou você e escreveu: “cancelou”.'] },
  gerente: { n: 'A gerente foi junto', ic: '🪑', c: 'good', t: ['{b} cancelou o seu contrato e, depois, o dela. A última coisa que deu para ouvir foi a cadeira, girando vazia.'], v: ['Você parou numa barraca de {caldo}, na estrada. A dona ouviu a sua voz e não quis cobrar. No cartaz: “Não temos fidelidade”.'] },
  titular: { n: 'Só quem assinou pode cancelar', ic: '🕯️', c: '', t: ['“A conta está no nome {mor}”, disse a voz. “Posso aguardar enquanto {ela} vem ao telefone?” Foi {a} quem entrou na linha, ouviu tudo, cancelou e escreveu na ficha: “{mn}, cliente desde sempre”.'], v: ['No fundo de uma gaveta havia uma fatura de {emp} no nome {mor}. Você não jogou fora.'] },
  apagado: { n: 'Você não existe mais', ic: '🫥', c: '', t: ['O sistema apagou o contrato e, por garantia, você. “Não consta ninguém com esse nome”, disse a voz. “Quem fala?”'], v: ['No hotel, o sistema disse que você não existia. Deram o quarto de graça. Não havia de quem cobrar.', 'Você foi votar, e a mesária procurou o seu nome por dez minutos. Estava lá, escrito a lápis.'] },
  presencial: { n: 'Só pessoalmente', ic: '🏃', c: 'good', t: ['“O cancelamento é PRESENCIAL!” Você foi, às cinco da manhã. Já que estava lá, usou uma esteira. Cancelaram. Era a terceira vez que você ia.'], v: ['A sua toalha chegou pelo correio, dobrada, um pouco mais larga de ombro.'] },
  carencia: { n: 'A consulta de cancelamento', ic: '📅', c: '', t: ['Para sair, só com uma consulta de cancelamento. A primeira vaga é daqui a quatro anos, às 14h40. Você marcou.'], v: ['Chegou o dia da consulta de cancelamento, marcada há {k}. O médico olhou os exames, olhou para você e disse: “Pode ir”.'], vy: 4 },
  ficou: { n: 'A última pessoa que lê', ic: '📖', c: 'good', t: ['Você continuou assinando. Na capa do mês seguinte, embaixo da cortina blecaute, vinha escrito bem pequeno: “Obrigado por não ir”.'], v: ['Saiu a edição especial da {emp}: “Quem nos lê”. São oito páginas sobre você. Na foto, o seu portão.'] },
  cav: { n: 'Temos cobertura em cavernas', ic: '🦇', c: 'good', t: ['Cancelaram o da sua casa e instalaram o da caverna. O técnico foi. Tinha uma caverna.'], v: ['Chegou uma foto do técnico na caverna. Ele ficou por lá. Disse que o sinal é ótimo.'] },
  mor: { n: 'Cancelado por falecimento', ic: '💐', c: 'good', t: ['Cancelaram por falecimento. No dia seguinte chegou uma coroa de flores de {emp}, com cartão e boleto.'], v: ['Faz {k} que você morreu para {emp}. Mandaram flores de novo. São bonitas.'] },
  nav: { n: 'A bordo do Geladeira', ic: '🚢', c: 'good', t: ['O contrato foi transferido para o navio Geladeira. Na sua casa, está tudo cancelado. No mar, parece que pega muito bem.'], v: ['Um capitão escreveu agradecendo por {k} de {emp}. Assina: “Tripulação do Geladeira”.'] },
  med: { n: 'Por ordem médica', ic: '📋', c: 'good', t: ['Consta no seu cadastro: “não pode assinar nada, ordem médica”. Tiveram que cancelar. Você nunca se sentiu tão bem.'], v: ['No cartório, você explicou que não podia assinar, por ordem médica. Demorou para lembrar que era mentira.'] },
  choro: { n: 'O andar inteiro chorou', ic: '😭', c: 'good', t: ['Choraram você, {a}, {b} e a mesa de Vendas. No meio de um soluço, alguém encostou em “cancelar todos”. Duzentas e catorze famílias dormiram bem naquela noite.'], v: ['Uma pessoa desconhecida te abraçou na fila do pão. “Foi você que chorou”, ela disse.'] },
  coral: { n: 'O coral da fila', ic: '🎶', c: 'good', t: ['Quando a música recomeçou, a fila inteira cantou com você: quarenta e uma pessoas, cada uma na sua cozinha. Ninguém lembra quem cancelou. O segundo compasso ficou lindo.'], v: ['No mercado, alguém assobiou a música da espera. No corredor do arroz, três pessoas fizeram a segunda voz.'] },
  wagner: { n: 'O Wagner existe', ic: '🕴️', c: 'good', t: ['Atendeu um homem de voz calma. “Wagner.” Ao fundo, barulho nenhum. “Faz nove anos que este telefone não toca.” Cancelou em oito segundos e perguntou se estava chovendo.'], v: ['Um cartão-postal, sem remetente: “Saiu a aposentadoria. Aqui não chove. W.”'] },
  dormiu: { n: 'Você dormiu na linha', ic: '😴', c: 'good', t: ['A música entrou no seu sonho. Quando você acordou, {a} estava falando bem baixinho: “Pode dormir. Eu cancelo.” Cancelou.'], v: ['Você não conseguia dormir e, sem pensar, assobiou a música da espera. Apagou no segundo compasso.'] },
  protocolo: { n: 'O protocolo serviu', ic: '🧾', c: 'good', t: ['Você leu o protocolo de {py}, os onze números, sem olhar. Silêncio na linha. “Um momento”, disse a voz, e pela primeira vez foi só um momento. Ninguém nunca tinha guardado.'], v: ['Penduraram a sua foto no corredor de {emp}. Embaixo: “Guardou”.'] }
};
// ficou no viva-voz: a ligação continua ano após ano
X.VIVA = ['A ligação para {emp} continua no viva-voz, em cima da geladeira. Faz {k}.', 'A família aprendeu a dormir com a música de {emp}. A ligação faz {k}.', 'Visita nova perguntou que rádio era aquela. É {emp}. Faz {k} que você está na linha.'];
X.VOLTOU = ['“Agradecemos por aguardar {k}”, disse a voz. “A fila andou.”', '“Você é o número 1 da fila.” A voz tremeu um pouco. “Ninguém nunca tinha chegado aqui.”'];

// ==== O PROTOCOLO, DÉCADAS DEPOIS: [id, anos de espera, idade mínima, texto]
X.P = [
  ['cofre', 6, 24, 'O cofre do hotel travou com os seus documentos dentro. Você tentou aniversário, casamento e 1234. No desespero, digitou o fim do protocolo de {emp}, de {y}: {p4}. Abriu.'],
  ['rifa', 5, 22, 'Você comprou na rifa o número {p4}, o fim do seu protocolo de {y}. Saiu. O prêmio era um pernil. Foi a primeira coisa que {emp} te deu.'],
  ['senha', 10, 40, '{net} perguntou a senha da casa. “É o protocolo de {emp}”, você disse. {net} decorou os onze números como quem decora uma música.'],
  ['porta', 8, 30, 'Na portaria pediram um documento com número. Você disse “{p}” sem respirar. Era o protocolo de {emp}, de {y}. Deixaram subir.'],
  ['exame', 12, 66, 'No exame de memória, a médica disse uma sequência e pediu que você repetisse. Você repetiu, e emendou o protocolo de {emp}, de {y}, inteiro. Ela pediu para dizer de novo, mais devagar, para anotar.'],
  ['engano', 9, 30, 'Você discou o protocolo de {y} em vez do número da farmácia. Atendeu uma senhora, em outra cidade. Conversaram quarenta minutos. Ela também estava esperando alguém atender.'],
  ['leilao', 15, 40, '{emp} fechou as portas. No leilão dos móveis, uma cadeira de atendente tinha um papel colado embaixo: {p}. Era você. Deixaram levar a cadeira.'],
  ['quarto', 18, 58, 'O quarto do hospital, o andar e o leito davam {p4}: o fim do protocolo de {y}. Você riu tanto que a enfermeira anotou como melhora.']
];
X.FIMP = [
  'Do outro lado pediram um número. Você disse “{p}” sem olhar. A moça do balcão levantou os olhos: “Faz {k} que a gente espera alguém guardar um desses.” Passou na frente.',
  'No bolso do casaco acharam um papel com onze números. Ninguém soube o que era. Guardaram assim mesmo, porque estava dobrado com muito cuidado.',
  'O telefone da sala tocou no dia seguinte. Era de {emp}, sobre o protocolo de {y}: “Já podemos atender.” Quem ouviu achou bonito e disse que você tinha saído.'
];
// a empresa liga de volta
X.RET = { t: '“Boa tarde. Estamos retornando a sua ligação de {y}. Protocolo {p}.” Você olha para o telefone. Faz {k}. “Ainda deseja cancelar?”', o: [
  ['Dizer que sim', '“Pronto. Cancelado.” Foram nove segundos. Você ficou em pé na cozinha, sem saber o que fazer com {k} de raiva. Fez um café.'],
  ['“A sua ligação é muito importante para mim. Aguarde.”', 'Você pôs o telefone ao lado do rádio e foi almoçar. Quando voltou, ainda estavam lá. Tinham gostado da música.'],
  ['Perguntar como foram estes anos', '“Corridos”, disse a voz. Ela se casou, mudou de mesa duas vezes e nunca apagou o seu recado. “Todo mundo xingava. Você só suspirou.”']] };

// ==== O OUTRO LADO: três ligações, você é a voz. r roteiro · h coração · t jeitinho
X.LADO = [
  { q: 'uma pessoa decidida', t: '“Quero cancelar. Vou me mudar para uma caverna.”', o: [['r', '“Temos cobertura em cavernas.”', 'Um silêncio respeitoso. “Vocês são bons”, disse a pessoa, e desligou.'], ['h', '“Boa sorte na caverna. Está cancelado.”', '“Sério?” Demorou para desligar. “Não tem caverna nenhuma.” “Eu sei”, você disse.'], ['t', '“A caverna aceita visita?”', 'Aceita. Aos sábados. Você ganhou um mapa que não leva a lugar nenhum, desenhado por voz.']] },
  { q: 'uma voz afinada', t: '“Já fui transferid[o|a] nove vezes. Se você me transferir de novo, eu canto.”', o: [['r', 'Transferir', 'Cantou. O outro setor devolveu a ligação: queriam que você ouvisse o fim.'], ['h', '“Pode cantar aqui. Enquanto isso, eu cancelo.”', 'Foram dois minutos e quarenta. O cancelamento levou doze segundos. Você esperou acabar a música.'], ['t', 'Fazer a segunda voz', 'O andar inteiro virou a cadeira. Ninguém lembrou de apertar botão nenhum.']] },
  { q: 'uma menina de sete anos', t: '“A minha avó está na linha com vocês faz duas horas e o almoço esfriou.”', o: [['r', '“A senhora é a titular?”', '“Eu tenho sete anos.” “Então não posso falar com a senhora.” Ela pediu o seu nome completo. Anotou devagar, letra por letra.'], ['h', '“Põe o prato dela no forno e me passa a sua avó.”', 'Deu para ouvir o prato, o forno e a avó sentando. Cancelou antes de esquentar.'], ['t', 'Passar a avó na frente de todo mundo', 'A avó foi atendida em nove segundos. Achou que era trote e desligou.']] },
  { q: 'a sua própria família', fam: 1, t: '“Boa tarde. Quero cancelar, e já aviso que eu tenho gente da família que trabalha com isso.” É {fam}. Não reconheceu a sua voz.', o: [['r', '“Pois não. O número do contrato, por favor.”', '“Você tem a voz de uma pessoa que eu conheço”, disse {fam}. “Só que mais {educado|educada}.”'], ['h', '“Sou eu.”', '“Você está comendo direito?” A ligação durou quarenta minutos. Foi gravada para fins de qualidade.'], ['t', 'Engrossar a voz e cancelar tudo', 'No domingo, {fam} contou para a mesa inteira que foi {atendido|atendida} por um príncipe. Você passou o arroz.']] },
  { q: 'uma voz baixa', t: '“Eu não quero cancelar. Eu queria saber se dá para deixar o nome dele na conta.”', o: [['r', '“O titular precisa estar presente.”', '“Está”, disse a voz, depois de um tempo. Você marcou “presente”.'], ['h', '“Dá. Deixo o nome e tiro a multa.”', 'A pessoa agradeceu duas vezes, uma por cada um.'], ['t', 'Trocar o plano pelo mais barato, sem avisar', 'No mês seguinte chegou uma reclamação: “a conta veio certa”. Ninguém soube em que gaveta pôr.']] },
  { q: 'uma máquina', t: '“Olá! Aqui é a assistente virtual de outra empresa. Tenho uma oferta para a sua empresa.”', o: [['r', 'Ler o seu roteiro para ela', 'Vocês leram um para o outro durante onze minutos. Ela agradeceu primeiro.'], ['h', '“Você também está de plantão hoje?”', 'Uma pausa que não estava no programa. “Não entendi. Pode repetir a pergunta?” Você repetiu. Ela pausou de novo.'], ['t', 'Pôr a sua gravação para falar com ela', 'Estão juntas até hoje, no ramal 14.']] },
  { q: 'alguém ofegante', t: '“Eu ouvi até o fim. O menu inteiro. As três partes.”', o: [['r', '“Isso não é possível.”', 'A pessoa recitou. De memória. Até a parte da baleia. Você nunca tinha ouvido essa parte.'], ['h', 'Ficar de pé', 'Você ficou de pé. A mesa do lado também. Cancelaram com o andar inteiro em silêncio, de respeito.'], ['t', '“O que tem depois do 9?”', '“Uma porta”, disse a pessoa. Vocês combinaram de não contar para ninguém.']] },
  { q: 'uma pessoa gentil', t: '“Antes de tudo: que horas você almoça?”', o: [['r', '“Não entendi a sua solicitação.”', '“Tudo bem”, disse a voz. “Então bom almoço, seja quando for.” Você ficou olhando para o fone.'], ['h', 'Dizer a verdade', '“Meio-dia e quarenta, vinte minutos.” “É pouco”, disse a pessoa. No dia seguinte, ligou às 12h41 só para não atrapalhar às 12h39.'], ['t', '“Agora, se você ficar na linha.”', 'Você almoçou. A pessoa ficou na linha, em silêncio, como quem guarda lugar.']] },
  { q: 'um senhor muito calmo', t: '“Eu tenho aqui um protocolo de 31 anos atrás. Ele ainda vale?”', o: [['r', '“Protocolos valem por cinco dias úteis.”', '“Úteis para quem?” Você procurou no roteiro. Tem nove páginas. Não estava em nenhuma.'], ['h', '“Pode ditar. Eu tenho tempo.”', 'Ele ditou. O sistema levou um minuto e abriu uma tela verde, que ninguém conhecia. Dizia só: “Desculpe a demora”.'], ['t', '“Vale. É o mais valioso que eu já vi.”', 'Ele deu uma risada boa. “Eu sabia. A minha mulher queria jogar fora.”']] }
];
X.LFIM = { h: ['Tempo médio: acima da meta. Satisfação: a primeira nota dez do andar. O supervisor não sabe em que planilha isso entra.', 'O supervisor ouviu as gravações duas vezes. “Você não pode fazer isso”, disse, e pediu uma cópia.'], r: ['Meta batida. No elevador, você disse “em que posso ajudar?” para a porta.', 'O roteiro foi seguido até a última vírgula. Em casa, você ofereceu seis meses grátis de arroz.'], t: ['O supervisor ouviu as três ligações, riu na segunda e apagou a terceira.', 'Na sala do café, já contam as suas ligações com outro final. O seu é melhor.'], x: ['Três ligações, três pessoas diferentes. Você também foi umas três.', 'A sua nota de qualidade deu 7. O 7 ligou para reclamar.'] };

// ==== IDOSO PEDE A QUEM É DA FAMÍLIA
X.NETO = ['{net} pegou o telefone, disse “oi, quero cancelar” e cancelou. Quatro minutos. Não quis explicar como.', '{net} nem ligou: achou um botão escondido atrás de outro botão, apertou e devolveu o aparelho. “Estava na bateria.” Não estava. Foi gentileza.', '{net} cancelou imitando a sua voz. Ficou tão parecido que você respondeu do sofá.', '“Você falou com quem?”, você perguntou. “Com ninguém”, disse {net}. “Esse é o segredo.”', '{net} deixou no viva-voz, ao lado do violão, e ensaiou por meia hora. Do outro lado, pediram para cancelar.'];

// ==== CRIANÇA ATENDE
X.CRI = [
  { k: 'av', t: '{Av} está na linha há cinquenta e dois minutos. Largou o fone na mesa, “só um segundo”, e foi ao banheiro. O fone diz: “A sua ligação é muito importante para nós”.', o: [
    ['Desligar, porque ninguém estava falando', 'Você desligou, com cuidado, do jeito que ensinaram. {Av} voltou, pôs o fone no ouvido e ouviu o nada por um tempo. Depois sentou no chão da cozinha, do seu lado.'],
    ['Responder: “a sua também”', 'Um clique. “Atendimento, boa tarde?” Era gente! Você entregou o fone. {Av} te olhou como se você tivesse feito um gol.'],
    ['Apertar todos os números', 'Você apertou do 1 ao 9 e o jogo da velha. “Opção aceita”, disse a moça. {Av} nunca descobriu o que era. No mês seguinte começou a chegar uma revista de trator.', 1]] },
  { t: 'O telefone tocou, e você correu para atender. “Boa tarde, eu falo com o responsável?”', o: [
    ['Engrossar a voz: “sou eu”', '“Pois não, senhor.” Durou até ela perguntar a sua profissão. “Astronauta”, você disse. Ela anotou.'],
    ['“Quem é você?”', 'Ninguém perguntava isso para ela. Ela tinha dois irmãos, gostava de pêssego e tinha medo de escada rolante. Não vendeu nada. Desligou contente.'],
    ['Fazer voz de gravação', '“Você ligou para a minha casa. Para falar com a minha mãe, aperte bolo.” A moça tentou. Procurou o botão um tempão.']] },
  { t: 'Quem ligou foi uma gravação: “Parabéns! Para ganhar um prêmio, aperte um número”.', o: [
    ['Apertar todos', '“Um, dois, três, todos!” No fim do mês começou a chegar em casa uma revista chamada “Trator & Decoração”. Ninguém entendeu. Você ficou bem {quieto|quieta} num canto.', 1],
    ['Contar o seu dia para ela', 'Você contou do recreio, do lanche e do dente. “Opção inválida”, disse a gravação. Você explicou o dente de novo.'],
    ['Desligar e ligar para o seu próprio número', 'Deu ocupado. Você ficou {impressionado|impressionada}: alguém estava falando com você.']] }
];

// ==== O CONVITE E A FATURA
X.CONV = { t: ['A fatura de {emp} veio com uma linha nova: “taxa de permanência”. Você ligou para saber o que era. “É por você ainda estar aqui”, disse a gravação. São {min} opções no menu. A família já saiu da cozinha.', 'Você descobriu que paga {emp} há anos. Ninguém na casa sabia. No verso da fatura, em letra de formiga: “Para cancelar, ligue. Leve um lanche.”'],
  nao: ['Você guardou a fatura na gaveta das coisas de amanhã. A gaveta não fecha desde o ano passado.', 'Você pagou e assinou embaixo: “só este mês”. É a frase mais repetida da casa.'] };
X.DESC = [
  () => '☎️ Chegou a fatura de uma coisa que você jurava ter cancelado. No rodapé, um número de telefone e um desejo de boa sorte.',
  () => { const p = B.partner(), D = B.sys.descoberta; return p && D ? `☎️ ${D.nome(p)} pôs uma fatura na sua frente, um café do lado e fechou a porta da cozinha. “Hoje você cancela.”` : ''; },
  G => { const v = B.sys.home && B.sys.home.nbName && B.sys.home.nbName(); return v ? `☎️ ${v} passou o dia inteiro no telefone, em pé, perto da janela. À noite, gritou um número de onze dígitos para a rua.` : ''; }
];
})();
