/* BoboLife — casos do ofício, parte 1: todo tipo de trabalho, saúde e ensino. Carregar antes de js/sys/oficio.js.
   Texto: {n} nome da pessoa · {ele|ela} gênero dela · [o|a] seu gênero · {lu} lugar · {R:50} preço · <3~8~20> causo que cresce
   Passo: p texto; k brinquedo (sem k = decisão). Decisão: [rótulo, jeito c/p/m/r, nível, o que acontece, desfecho].
   Desfecho: t diário · v voltas (5, 15, 30 anos) · q frase na despedida · l o que deixa no velório · c causo · b tom (1, 0, -1) */
'use strict';
(function () {
const B = window.B;
const O = B.OC = B.OC || { c: [], g: {}, add(f, L) { for (const x of L) { x.fa = f; this.c.push(x); } } };
O.g = O.g || {};

// ======================================================================
// TODO TIPO DE TRABALHO (e os casos que só o seu jeito atrai: je)
// ======================================================================
O.add('geral', [
{ id: 'ge_papel', ic: '📄', t: 'O papel dobrado', ga: 'Alguém te pede para ler um papel e diz que esqueceu os óculos.', q: ['{o homem|a mulher} do papel dobrado', 44, 56],
  e: [
    { p: '{LU}, {n} te estende um papel dobrado em quatro. “Lê para mim? Esqueci os óculos.” Os óculos estão na cabeça {dele|dela}.', o: [
      ['Ler em voz baixa, sem comentar', 'm', null, 'Era a data de uma consulta. {n} repetiu duas vezes, para guardar.'],
      ['Ler depressa: tem serviço esperando', 'p', null, 'Você leu tão rápido que {n} agradeceu sem ter entendido e dobrou o papel de novo, em quatro.'],
      ['Perguntar, sem plateia, se {ele|ela} sabe ler', 'c', null, '{n} olhou para os lados. “Sei o meu nome. O resto eu adivinho.”']] },
    { p: 'No dia seguinte, {n} voltou. Trouxe outro papel e um caderno novo, ainda com a etiqueta do preço.', o: [
      ['Ensinar uma letra por dia, antes do serviço', 'm', null, '', 'a'],
      ['Ir junto até a escola noturna e esperar a matrícula', 'c', null, '', 'c'],
      ['Ler o papel de hoje e desejar boa sorte', 'p', null, '', 'b']] }],
  f: {
    a: { t: 'Você ensinou {n} a ler, uma letra por dia, antes do serviço. Em outubro, {ele|ela} leu sozinh{o|a} a placa do ônibus e deixou o ônibus ir embora, para ler a do próximo.', v: ['Estava com um livro na bolsa, marcado no meio. “É ruim”, avisou, “mas eu leio até o fim, que agora eu posso.”', 'Escreve as cartas da rua inteira e não cobra. Só corrige a vírgula de quem reclama.', 'Tem uma estante na sala e uma regra: quem pega livro emprestado devolve contando o final.'], q: 'O primeiro papel que eu li sozinh{o|a} foi a placa de um ônibus. Deixei ele ir embora para ler o outro.', l: 'um caderno de caligrafia gasto', c: 'Eu ensinei uma pessoa a ler em <seis meses~dois meses~três semanas~uma tarde>, só com <um caderno~um jornal velho~um rótulo de margarina~uma nota fiscal>.' },
    c: { t: 'Você foi com {n} até a escola noturna e esperou no corredor até a matrícula sair. Na ficha, no campo “responsável”, {ele|ela} pediu para pôr o seu nome.', v: ['Terminou o Fundamental em primeiro lugar da turma. A turma tinha quatro pessoas, e {ele|ela} faz questão de contar a colocação.', 'Trabalha na secretaria da mesma escola noturna. Quando chega alguém com papel dobrado, {ele|ela} já levanta.', 'Deu o nome a uma sala: “Sala {n}”. Tem uma goteira e catorze alunos.'], q: 'Na minha matrícula tem um campo escrito “responsável”. Eu tinha mais de quarenta anos e precisei de um. Veio.', l: 'uma ficha de matrícula plastificada' },
    b: { b: 0, t: 'Você leu o papel de {n} e desejou boa sorte com o caderno. {Ele|Ela} guardou os dois na mesma sacola.', v: ['Contou que aprendeu a ler com a neta, que cobra em bala. “Aquele caderno serviu”, disse, sem rancor nenhum.', 'Leu em voz alta o cartaz inteiro da farmácia, só porque dava.'], q: 'Pedi que lessem um papel para mim, uma vez. O convite de hoje eu li sozinh{o|a}.', l: 'um papel dobrado em quatro' } } },

{ id: 'ge_novato', h: '9h25', ic: '🫣', t: 'Primeiro dia', ga: 'Chegou gente nova, e já faz vinte minutos que ela está no banheiro.', q: ['{o novato|a novata} do banheiro', 18, 22], fi: 1,
  e: [
    { p: 'Primeiro dia de {n}. Às nove, apertou o botão que ninguém aperta. Às nove e cinco, se trancou no banheiro. Pela porta dá para ouvir a torneira aberta, que é o jeito universal de chorar sem barulho.', o: [
      ['Falar pela porta: “no meu primeiro dia foi pior”', 'm', null, 'A torneira fechou. “Pior como?” Você contou. Era verdade, infelizmente.'],
      ['Consertar o estrago antes que alguém veja', 'c', null, 'Quando a porta abriu, estava tudo no lugar. {n} olhou para o botão, para você e para o botão.'],
      ['Bater na porta: ainda tem o dia inteiro', 'p', null, '{n} saiu com o rosto lavado e o crachá virado ao contrário.']] },
    { p: 'No fim do dia, a chefia pergunta, na frente de todo mundo, quem foi que apertou o botão.', o: [
      ['“Fui eu.”', 'm', null, '', 'a'],
      ['“Foi {n}, e já aprendeu.”', 'r', null, '', 'b'],
      ['“O botão devia ter tampa.”', 'c', null, '', 'c']] }],
  f: {
    a: { t: 'Você assumiu o erro de {n} na frente de todo mundo. Levou uma bronca de onze minutos e, no dia seguinte, um pão na chapa que ninguém explicou.', v: ['Treina os novatos da firma. No primeiro dia, a primeira coisa que mostra é onde fica o banheiro.', 'Virou chefe. Quando alguém erra, {ele|ela} fecha a porta antes de falar.', 'Está para se aposentar e ainda leva pão na chapa para quem está no primeiro dia.'], q: 'No meu primeiro dia, uma pessoa levou onze minutos de bronca no meu lugar. Eu contei no relógio do banheiro.', l: 'um pão na chapa embrulhado no guardanapo', c: 'Eu já levei <onze minutos~uma hora~uma tarde inteira~três dias úteis> de bronca por um botão que <eu nem apertei~eu nunca tinha visto~nem ficava no meu andar~nem existia na época>.' },
    b: { b: 0, t: 'Você disse que foi {n} e que já tinha aprendido. A chefia anotou o nome. {n} também anotou o seu.', v: ['Trabalha em outro lugar e diz que aquele dia ensinou duas coisas: qual era o botão e quem falava a verdade. Não disse qual das duas doeu mais.', 'Hoje é {ele|ela} quem pergunta “quem foi”. Contou que sempre espera três segundos a mais do que precisa.'], q: 'No meu primeiro dia, meu nome foi dito em voz alta. Demorei anos para achar que foi justo. Foi.', l: 'um crachá antigo' },
    c: { t: 'Você defendeu que o botão devia ter tampa. A chefia mandou pôr. No crachá de {n}, alguém escreveu à caneta: “padrinho da tampa”.', v: ['Inventou outras quatro tampas para outros quatro botões. Virou assunto de treinamento.', 'Trabalha com segurança de máquinas. “Ninguém é burro às nove da manhã do primeiro dia”, explica nas palestras. “O botão é que está pelado.”', 'Mandou uma foto: a tampa original, amarela, em cima da mesa {dele|dela}.'], q: 'Eu apertei o botão errado, e culparam o botão. Fiz carreira em cima disso.', l: 'uma tampinha amarela de acrílico' } } },

{ id: 'ge_colega', h: '16h00', ic: '🕰️', t: 'O último dia de alguém', ga: 'Uma pessoa trabalha ali há 38 anos. Hoje é o último dia, e ninguém percebeu.', q: ['{o colega|a colega} do último dia', 61, 66], fi: 1,
  e: [
    { p: 'Você descobriu por acaso, na folha de ponto: hoje é o último dia de {n}, depois de 38 anos. São quatro da tarde. Ninguém falou nada. {Ele|Ela} está limpando a própria gaveta, bem devagar.', k: 'dua', it: [
      ['🎂', 'Achar um bolo', 'A padaria fecha às cinco'], ['📸', 'Juntar todo mundo para uma foto', 'Metade já está de saída'], ['📋', 'Terminar o seu serviço', 'Ele vai estar aí amanhã'], ['📣', 'Mandar mensagem no grupo', 'Com carinha triste']], ok: '01',
      r: ['O bolo era de casamento, com o casal em cima. Cobriram os noivos com guardanapo. Na foto saíram vinte e três pessoas, e uma delas nem trabalhava lá.', 'Deu para fazer metade direito. {n} fingiu que não estava esperando nada, com a gaveta aberta e vazia.', 'Às cinco e quinze, {n} ainda limpava a gaveta, que já estava limpa.'] },
    { p: 'Na porta, {n} segura uma caixa com uma caneca, um rádio e um grampeador que não funciona.', o: [
      ['Carregar a caixa até o ponto e esperar o ônibus', 'm', null, '', 'a|b'],
      ['Pedir para ficar com o grampeador', 'c', null, '', 'c'],
      ['Um aperto de mão firme', 'r', null, '', 'b']] }],
  f: {
    a: { t: 'No último dia de {n}, você arrumou bolo, foto e companhia até o ponto. O ônibus passou duas vezes antes de {ele|ela} querer subir.', v: ['Emoldurou a foto do último dia. Ainda não descobriu quem é o homem de boné no canto.', '^Uma moça te procurou com uma caixa. Era neta de {n}, {seu colega|sua colega} dos 38 anos. Dentro, a foto do bolo de casamento e um bilhete: “devolver para quem me levou até o ponto”.'], q: 'Trabalhei 38 anos e quase saí pela porta sem ninguém ver. O bolo era de casamento. Foi o melhor que eu comi.', l: 'uma foto com vinte e três pessoas', c: 'No último dia de {um|uma} colega eu arrumei <um bolo~um bolo de três andares~um bolo de três andares e uma banda~um bolo, uma banda e o prefeito> em <uma hora~quarenta minutos~quinze minutos~cinco minutos, de costas>.' },
    b: { b: 0, t: '{n} trabalhou 38 anos e saiu às cinco e meia, com uma caixa. Vocês se despediram com um aperto de mão. O que você devia ter dito só veio à noite, no chuveiro.', v: ['Planta tomate e não tem relógio em casa. Disse que o aperto de mão foi firme, e que naquele dia bastou.'], q: 'No meu último dia, ganhei um aperto de mão. Foi o único. Por isso eu lembro.', l: 'três tomates num saco de papel' },
    c: { t: 'Você pediu para ficar com o grampeador quebrado de {n}. {Ele|Ela} tirou da caixa, testou uma última vez, não funcionou, e entregou como quem passa um bastão.', v: ['Perguntou do grampeador antes de perguntar de você.', '^Ligaram da família de {n}, {seu colega|sua colega} dos 38 anos. Queriam saber quem tinha ficado com o grampeador, porque era a primeira pergunta de todo Natal.'], q: 'Eu levei uma caneca e um rádio. O grampeador ficou com quem ia sentir falta dele.', l: 'uma caixa de grampos fechada' } } },

{ id: 'ge_filho', ic: '🖍️', t: 'A criança no canto', ga: 'Não teve aula. Tem uma criança sentada num canto, tentando não ocupar espaço.', q: ['a criança que desenhava no canto', 6, 9],
  e: [
    { p: '{LU}, tem uma criança no canto. A mãe trabalha por perto, não teve com quem deixar e pediu que {ele|ela} ficasse “invisível”. {n} está se esforçando.', o: [
      ['Dar papel, caneta e um serviço de mentira', 'm', null, '{n} recebeu o cargo de “ajudante geral” e pediu crachá. Você fez um, com fita adesiva.'],
      ['Mostrar como funciona o serviço de verdade', 'c', null, '{n} fez trinta e uma perguntas. Você sabia responder dezoito.'],
      ['Avisar a mãe que ali não pode ficar', 'r', null, 'A mãe pediu desculpa tantas vezes que você quis pedir também.']] },
    { p: 'No fim do dia, {n} te entrega um desenho. É você, trabalhando. Você está sorrindo no desenho e tem seis dedos numa mão.', o: [
      ['Pendurar na parede, à vista de todos', 'm', null, '', 'a'],
      ['Guardar na carteira', 'c', null, '', 'c'],
      ['Agradecer e perder o desenho na mesma semana', 'p', null, '', 'b']] }],
  f: {
    a: { t: '{n} passou o dia no canto e fez um retrato seu com seis dedos numa das mãos. Você pendurou na parede. Todo mundo que entra conta os dedos.', v: ['Faz curso de desenho aos sábados. Os dedos agora são cinco, e {ele|ela} sente falta do sexto.', 'Ilustra livros infantis. Em toda história tem uma pessoa trabalhando ao fundo, com seis dedos numa das mãos.', 'Fez um retrato novo, de memória. Você não tinha dito que envelheceu: {ele|ela} desenhou mesmo assim, e acertou.'], q: 'Meu primeiro desenho pendurado numa parede ficou pendurado aqui. Tem seis dedos. Eu nunca quis corrigir.', l: 'um retrato com seis dedos', c: 'Uma criança me desenhou com <seis~oito~onze~vinte e dois> dedos numa mão só, e <penduraram na parede~pediram para emoldurar~um museu telefonou~hoje está num museu da França>.' },
    c: { t: '{n} passou o dia no canto e te desenhou com seis dedos numa mão. Você dobrou e pôs na carteira, atrás do documento.', v: ['Perguntou do desenho. Você abriu a carteira. {Ele|Ela} ficou um tempo sem falar.', 'Virou arquitet{o|a}. Disse que o primeiro desenho que alguém guardou foi aquele, e que os outros vieram por causa disso.', 'Pediu para ver a carteira. O papel já estava rasgando nas dobras. {Ele|Ela} passou fita, do jeito que você fez com o crachá.'], q: 'Tem um desenho meu numa carteira há muito tempo. Já troquei de casa, de cidade e de óculos. O papel não saiu do lugar.', l: 'um crachá de fita adesiva' },
    b: { b: -1, w: 'a criança do desenho perdido', t: '{n} te deu um desenho e você perdeu na mesma semana. A mãe {dele|dela} perguntou do desenho uma vez só.', v: ['Perguntou se você ainda tinha o desenho. Antes que você respondesse, disse que tinha feito outro igual em casa, porque desconfiava.', 'Trabalha com restauração de documentos. “Eu acho as coisas que os outros perdem”, explicou, olhando para o lado.'], q: 'Eu fiz um desenho aqui, quando era criança. Sumiu. Trouxe a segunda via.', l: 'um desenho, segunda via' } } },

{ id: 'ge_luz', ic: '🕯️', t: 'Quarenta minutos no escuro', ga: 'Acabou a luz, e ficou você e mais uma pessoa, sem nada para fazer.', q: ['{o desconhecido|a desconhecida} do apagão', 24, 48], h: '18h30',
  e: [
    { p: 'Acabou a luz {lu}. No escuro ficaram você e {n}, que ia embora e perdeu a carona. Quarenta minutos sem tela, sem serviço e sem assunto.', k: 'pas', ic: '🕯️', eu: '🧍', av: 'Puxar mais um assunto', ai: '💬', ep: 'Deixar o silêncio trabalhar', ei: '🤫', ed: 'O silêncio ficou confortável, coisa que não se compra.', pa: 'Ficar no assunto leve', pi: '🙂',
      ps: ['Vocês falaram do calor.', 'Vocês falaram da luz, que sempre cai quando venta.', '{n} contou que hoje foi um dia ruim e parou no meio da palavra “ruim”.'],
      r: ['{n} contou o que ninguém sabia: tinha uma carta de demissão no bolso e uma ideia maluca na cabeça. Leu a carta para você à luz do celular.', 'Vocês ficaram no assunto leve, e foi uma boa conversa sobre ventilador.', '{n} respondeu “aham” e fingiu que o celular tinha sinal.'] },
    { nv: 2, p: 'A luz volta de repente. Vocês se enxergam direito pela primeira vez e ficam com vergonha.', o: [
      ['“E a ideia maluca? Faz.”||“Outro dia você me conta mais.”', 'm', null, '', 'a|b'],
      ['“Pensa mais uma semana e refaz a conta.”||-', 'c', null, '', 'c|b'],
      ['“Boa noite!”', 'p', null, '', 'b']] }],
  f: {
    a: { t: 'No apagão, {n} te contou que queria largar tudo e abrir um cinema na garagem. Quando a luz voltou, você disse: faz.', v: ['O cinema na garagem existe. Tem dezenove cadeiras, nenhuma igual à outra, e passa filme nas quintas.', 'O cinema mudou para um galpão. Uma cadeira na segunda fileira tem uma plaquinha com o seu nome, e quem senta nela paga meia.', 'O cinema fechou e abriu três vezes. “Toda vez que eu ia desistir, faltava luz”, contou. “Aí eu lembrava.”'], q: 'Num apagão, li uma carta de demissão para uma pessoa que eu nunca tinha visto. Ela falou uma palavra só. Eu larguei tudo.', l: 'um ingresso de papel', c: 'Fiquei [preso|presa] no escuro com uma pessoa por <quarenta minutos~duas horas~uma noite~um fim de semana>, e quando a luz voltou ela <tinha um plano~tinha uma empresa~tinha três filiais~me devia metade da empresa>.' },
    c: { t: 'No apagão, {n} te contou que ia se demitir para abrir um cinema na garagem. Você disse para refazer a conta. {Ele|Ela} refez, em voz alta, até a luz voltar.', v: ['Fez a conta por um ano. Depois abriu o cinema, com dezenove cadeiras e dinheiro para seis meses. Durou mais que os seis.', 'Ensina gente a abrir negócio pequeno. O primeiro exercício é ler a carta de demissão em voz alta, no escuro.', 'Ainda guarda a conta daquela noite, com o erro que você achou circulado.'], q: 'Eu ia largar tudo numa sexta. Uma pessoa pediu para eu refazer a conta. Larguei tudo no ano seguinte, com a conta certa.', l: 'uma conta feita à caneta num guardanapo' },
    b: { b: 0, t: 'Você e {n} passaram quarenta minutos no escuro falando de ventilador. Quando a luz voltou, vocês saíram por portas diferentes.' } } },

{ id: 'ge_reclama', ic: '📮', t: 'Reclamação por escrito', ga: 'Chegou uma reclamação contra você. Três páginas, com título.', q: ['{o autor|a autora} da reclamação de três páginas', 58, 70],
  e: [
    { p: 'Alguém reclamou do seu serviço por escrito: três páginas, letra caprichada, título sublinhado. Uma das frases, no meio, tem razão.', k: 'ach', sk: 'depo', it: ['“Fui atendid{o|a} com pressa, embora não houvesse mais ninguém.”', '“O calor estava insuportável, o que atribuo à administração.”', '“Havia um pombo.”', '“A caneta fornecida falhou na minha assinatura.”'], ok: 0,
      r: ['Doeu, porque era verdade. Naquele dia você estava com a cabeça em outro lugar.', 'Você culpou o pombo. A carta continuou em cima da mesa, com a primeira frase olhando para você.'] },
    { p: 'No pé da terceira página tem um endereço: “aguardo resposta”.', o: [
      ['Responder à mão, na mesma quantidade de páginas', 'c', null, '', 'a'],
      ['Ir até lá pedir desculpa', 'm', null, '', 'c'],
      ['Mandar a resposta padrão', 'r', null, '', 'b']] }],
  f: {
    a: { t: '{n} reclamou de você em três páginas. Você respondeu com três, à mão. Na semana seguinte chegou outra carta, com cinco, e nenhuma linha era reclamação.', v: ['Vocês ainda se escrevem. A última carta tinha nove páginas e uma receita de bolo de laranja.', '^Chegou uma caixa. A família de {n}, que um dia reclamou de você em três páginas, achou todas as suas cartas amarradas com barbante, em ordem de data.'], q: 'Eu escrevi reclamando. Esperava um carimbo. Recebi três páginas, com rasura e tudo.', l: 'um maço de cartas amarrado com barbante', c: 'Já recebi uma reclamação de <três páginas~doze páginas~quarenta páginas, com índice~dois volumes, capa dura>, e respondi <com três~com o dobro~no mesmo dia~em verso>.' },
    c: { t: 'Você foi até a casa de {n} pedir desculpa pelo mau atendimento. Tinha café passado e duas xícaras na mesa, como se {ele|ela} já soubesse.', v: ['Continua reclamando de tudo, por escrito, com exceção de você. Tem uma pasta só de respostas.', '^Um advogado te ligou. {n}, que um dia reclamou de você em três páginas, deixou em testamento uma xícara para “quem veio até aqui”.'], q: 'Moro sozinh{o|a}. Reclamo por escrito para receber resposta. Uma vez, a resposta veio a pé.', l: 'uma xícara com pires' },
    b: { b: -1, t: 'Você mandou a resposta padrão para {n}: “agradecemos o contato”. Dois dias depois chegou uma reclamação da resposta.', v: ['Ganhou um processo contra a companhia de água, sozinh{o|a}. “Treinei com vocês”, explicou.'], q: 'Recebi daqui a pior carta da minha vida: “agradecemos o contato”. Vim agradecer o contato.', l: 'uma carta em três vias' } } },

{ id: 'ge_fila', ic: '🥪', t: 'Meia marmita', ga: 'Na hora do almoço, alguém diz que está sem fome olhando para a sua comida.', q: ['{o rapaz|a moça} que dizia estar sem fome', 17, 21], h: '12h10',
  e: [
    { p: 'Hora do almoço {lu}. {n} trabalha por ali há duas semanas e sempre diz que está sem fome. Hoje disse olhando para a sua marmita.', o: [
      ['“Fiz demais. Me ajuda, senão estraga.”', 'm', null, '{n} comeu fazendo um favor. Devagar, para o favor durar.'],
      ['Dividir sem dizer nada', 'c', null, 'Você empurrou metade para o outro lado da mesa e continuou falando do tempo.'],
      ['Perguntar na frente dos outros se {ele|ela} tem o que comer', 'p', null, '{n} riu, disse que estava de dieta e foi tomar água.']] },
    { p: 'No dia seguinte, você está na cozinha de casa, com a panela aberta.', o: [
      ['Fazer duas marmitas, todo dia, até o fim do mês', 'm', null, '', 'a'],
      ['Falar com quem paga {n}: o salário está atrasado', 'r', null, '', 'c'],
      ['Fazer uma, e esquecer o assunto', 'p', null, '', 'b']] }],
  f: {
    a: { t: 'Você passou o mês levando duas marmitas e dizendo que errou a mão no arroz. {n} fingiu acreditar. No dia do primeiro salário, apareceu com um pudim.', v: ['Mora com dois amigos e cozinha para os três. Errou a mão no arroz, contou, e olhou para você esperando a risada.', 'Tem um restaurante de prato feito. Todo dia separa cinco marmitas que “sobraram”, antes de abrir.', 'Os filhos {dele|dela} tocam o restaurante. A regra das cinco marmitas está escrita na parede, sem explicação.'], q: 'Durante um mês, uma pessoa errou a mão no arroz todo santo dia. Ninguém erra tanto assim.', l: 'uma marmita ainda quente', c: 'Eu dividi a minha marmita com {um|uma} colega por <um mês~um ano~dez anos~três empregos>, e era <arroz com ovo~arroz, ovo e bife~um banquete~um banquete com sobremesa e licor>.' },
    c: { t: 'Você foi falar com quem pagava {n}: o salário estava atrasado havia vinte dias. Saiu naquela tarde, com um pedido de desculpa que ninguém ouviu.', v: ['Comeu na sua frente um prato enorme e pagou a conta sem deixar você ver o valor.', 'É do sindicato. Dizem que é um terror em dia de pagamento.', 'Chegou de bengala a uma reunião e ganhou no grito. “Vinte dias”, repetiu para você, rindo. “Eu ainda conto.”'], q: 'Meu primeiro salário atrasou vinte dias. Alguém foi lá perguntar por mim. Eu nem sabia que podia.', l: 'um holerite amarelado' },
    b: { b: -1, t: 'Você fez uma marmita só. No almoço, {n} disse que estava sem fome, e você deixou por isso mesmo.', v: ['Contou, sem raiva, que aquelas foram as piores semanas da vida {dele|dela}. “Ninguém tinha como saber”, disse. Você tinha.'], q: 'Eu dizia que estava sem fome. Todo mundo é ruim de mentira, e todo mundo é bom de acreditar.', l: 'um garfo de plástico' } } },

{ id: 'ge_defeito', ic: '🔎', t: 'Só você viu', ga: 'Está pronto, foi aprovado, e tem um defeito que ninguém nunca vai notar.', q: ['{o cliente|a cliente} que nunca soube do defeito', 30, 55], je: 'c',
  e: [
    { p: 'O serviço está pronto e aprovado. {n} já elogiou. Só você viu o defeito: é pequeno, está escondido e não atrapalha nada. Também não te deixa dormir.', o: [
      ['Voltar lá e refazer, sem cobrar', 'c', null, '', 'a'],
      ['Contar para {n} e deixar {ele|ela} escolher', 'r', null, '', 'c'],
      ['Deixar. Aprenda a perder', 'p', null, '', 'b']] }],
  f: {
    a: { t: 'Você voltou e refez um serviço que já estava aprovado. {n} perguntou o que tinha mudado. “Nada”, você disse, e dormiu dez horas.', v: ['Disse que contou a história para a família e que ninguém acha o defeito. Já virou brincadeira de Natal.', 'Só contrata gente que olha duas vezes. Na entrevista, deixa um quadro torto na parede e espera.', 'Achou, enfim, onde ficava o defeito. Tinha a marca do conserto, por dentro, com a sua data a lápis.'], q: 'Refizeram um serviço que eu já tinha pago e elogiado. Nunca descobri por quê. Hoje eu desconfio.', l: 'uma régua', c: 'Uma vez refiz um serviço inteiro por causa de um defeito de <dois centímetros~dois milímetros~meio milímetro~um fio de cabelo, e o cabelo era meu>.' },
    c: { t: 'Você mostrou o defeito para {n}, que nunca teria visto. {Ele|Ela} olhou, pensou e pediu para deixar: “agora é meu”.', v: ['Mostra o defeito para todas as visitas, com orgulho de dono.', 'Vendeu tudo o que tinha, menos aquilo. O comprador achou o preço alto por uma peça com defeito. {n} disse que era por isso.', 'Deixou escrito quem fica com a peça do defeito. Os filhos já discutiram duas vezes.'], q: 'Me contaram um defeito que eu nunca ia achar. Confio nessa pessoa até para dizer se vai chover.', l: 'um pedaço de papel escrito “é aqui”' },
    b: { b: 0, t: 'Você deixou o defeito onde estava. {n} nunca soube. Você passa na frente de vez em quando, e olha para o outro lado da rua.' } } },

{ id: 'ge_ontem', ic: '⏰', t: 'Só você termina a tempo', ga: 'Três urgências para a mesma hora. Mandaram para você, porque você é rápid[o|a].', q: ['a urgência das cinco horas', 33, 60], je: 'p', oc: 1,
  e: [
    { p: 'Descobriram que você é rápid[o|a], e agora tudo que é para ontem vem para a sua mão. Hoje são três coisas para as cinco da tarde.', k: 'ord', it: [['📞', 'A de quem ligou nove vezes', 'E vai ligar a décima'], ['🫥', 'A de {n}, que pediu uma vez só', 'E disse “se der”'], ['🎩', 'A do sujeito importante', 'Que é para mostrar para outro importante']], ok: '102',
      r: ['Você começou por quem disse “se der”. Quase sempre é quem mais precisa.', 'Quase tudo andou. {n} esperou a vez com a mochila no colo.', 'Três pessoas saíram atendidas e reclamando. {n} continuou na cadeira do canto, sem reclamar de nada.'] },
    { p: 'São quatro e cinquenta e oito. Sobraram dois minutos e um serviço pela metade.', o: [
      ['Entregar certo, com dez minutos de atraso||Fechar às cinco: fica para amanhã', 'c', null, '', 'a|b'],
      ['Entregar na hora, do jeito que está', 'p', null, '', 'c']] }],
  f: {
    a: { t: 'Você passou {n} na frente de duas urgências mais barulhentas. Atrasou dez minutos, entregou certo, e {ele|ela} perguntou se podia te dar um abraço.', v: ['Era o papel que faltava para trazer a mãe para morar perto. A mãe manda dizer que o clima daqui é péssimo.', 'Trabalha organizando filas de hospital. A regra {dele|dela}: chamar primeiro quem pediu mais baixo.', 'Contou que chega vinte minutos adiantad{o|a} a tudo, desde aquele dia, e pede desculpa pelo adiantamento.'], q: 'Eu disse “se der”. Deu. Dez minutos atrasado, e foi a coisa mais pontual que já me aconteceu.', l: 'um relógio parado às cinco e dez', c: 'Eu já resolvi <três urgências~sete urgências~trinta urgências~as urgências de uma cidade inteira> entre <quatro e cinco da tarde~o almoço e o café~um espirro e outro>.' },
    c: { b: 0, t: 'Você entregou às cinco em ponto, do jeito que dava. {n} levou, desconfiou no caminho e voltou no dia seguinte para acertar o resto. Ninguém ligou uma décima vez.' },
    b: { b: -1, t: 'Você atendeu primeiro quem gritava mais. {n}, que tinha dito “se der”, esperou até fecharem a porta, agradeceu para a porta e foi embora.', v: ['Contou que perdeu um prazo naquele dia, e que hoje grita um pouquinho antes de pedir. “Aprendi aqui”, disse, baixinho.'], q: 'Uma vez eu pedi baixo demais. Hoje eu cheguei antes do bolo.', l: 'um protocolo carimbado fora do prazo' } } },

{ id: 'ge_favor', ic: '🪑', t: 'A cadeira dos pedidos', ga: 'Correu a fama do seu coração mole. Tem gente esperando sentada.', q: ['{o homem|a mulher} da cadeira dos pedidos', 26, 60], je: 'm',
  e: [
    { p: 'Espalharam que você não sabe dizer não. Apareceu até uma cadeira {lu}, e ninguém confessa quem trouxe. {n} está sentad{o|a} nela, com cara de quem ensaiou no ônibus.', k: 'pis', pi: [['👟', 'Olhar os sapatos', 'Limpos demais, de quem se arrumou para pedir.'], ['📃', 'Perguntar se tem algum papel', 'Tem. Está amassado de tanto ser lido e não ter resposta.'], ['🫖', 'Oferecer água', 'Bebeu dois copos e guardou o copo no colo, com as duas mãos.'], ['🚪', 'Reparar se veio alguém junto', 'Tem uma criança do lado de fora, contando carros.']], qu: 'O que {ele|ela} veio pedir de verdade?', o: ['Que alguém ouça até o fim', 'Dinheiro emprestado', 'Que você quebre uma regra grande'],
      r: ['Você puxou outra cadeira e não falou nada por dez minutos. Foi o suficiente.', 'Você respondeu antes da pergunta. {n} fez que sim, porque é educad{o|a}.'] },
    { p: 'Atrás de {n} já tem mais duas pessoas esperando. Ninguém está ali à toa.', o: [
      ['Pôr mais uma cadeira||-', 'm', null, '', 'a|b'],
      ['Marcar um dia por semana só para isso', 'c', null, '', 'c'],
      ['Tirar a cadeira', 'r', null, '', 'b']] }],
  f: {
    a: { t: 'Você ouviu {n} até o fim e pôs mais uma cadeira. No fim do mês eram cinco cadeiras, nenhuma combinando.', v: ['Pôs uma cadeira na porta de casa. No começo ninguém sentava. Agora tem horário.', 'A rua inteira tem cadeira na calçada. A prefeitura mandou uma notificação, e o fiscal sentou para entregar.', 'Trouxe a cadeira original, com o assento trocado. “É sua”, disse. “Sempre foi.”'], q: 'Eu tinha ensaiado tudo no ônibus. Puxaram uma cadeira e eu esqueci o discurso inteiro. Saiu melhor.', l: 'uma cadeira', c: 'Puseram uma cadeira do meu lado para quem quisesse desabafar. No fim do mês tinha <cinco~dezenove~sessenta~um auditório de> cadeiras<~~~, com lugar marcado>.' },
    c: { t: 'Você marcou as quartas para ouvir quem precisa. {n} era o primeiro nome da lista e chegou na terça, para garantir.', v: ['Continua indo às quartas, em outro lugar, agora do lado de quem ouve.', 'Montou um plantão de escuta com nove voluntários. É às quartas, porque “sempre foi às quartas”.', 'Ligou numa quarta. Queria saber se você tinha alguém para te ouvir. Você tinha, naquele momento.'], q: 'Quarta-feira era o meu dia. Eu passava a semana inteira escolhendo o que não precisava mais contar.', l: 'uma folhinha com as quartas marcadas' },
    b: { b: 0, t: 'Você tirou a cadeira. {n} foi embora em pé. No dia seguinte tinha um banquinho no lugar, e ninguém confessa quem trouxe.' } } },

{ id: 'ge_amigo', ic: '🎩', t: 'O amigo do dono', ga: 'Chegou alguém que não espera, não assina e não repete o próprio nome.', q: ['{o filho|a filha} do amigo do dono', 15, 17], je: 'r',
  e: [
    { p: 'Um senhor de relógio caro quer passar na frente de todo mundo. “Você sabe quem eu sou?” Do lado dele, {n}, de {anos} anos, quer sumir dentro do próprio casaco.', o: [
      ['“Sei. O senhor é o próximo depois da moça.”', 'r', null, 'Ele procurou alguém para reclamar. A moça da frente ofereceu uma bala.'],
      ['Mostrar o regulamento, página 12', 'c', null, 'Ele leu a página 12 inteira, na esperança de uma exceção. Não tinha.'],
      ['Abrir uma exceção, só hoje', 'm', null, 'Ele passou. Você viu {n} pedir desculpa com os olhos para a fila inteira.']] },
    { p: 'Antes de sair, {n} volta sozinh{o|a}. “Desculpa o meu pai. Ele faz isso até em enterro.”', o: [
      ['“Você esperou a sua vez. Eu vi.”', 'm', null, '', 'a'],
      ['“A regra protege até ele. Um dia ele vai precisar.”', 'r', null, '', 'c'],
      ['“Próximo!”', 'p', null, '', 'b']] }],
  va: { anos: ['quinze', 'dezesseis', 'dezessete'] },
  f: {
    a: { t: 'Você não deixou o amigo do dono furar a fila. {n}, {o filho|a filha}, voltou para pedir desculpa. Você disse que tinha visto {ele|ela} esperar a vez.', v: ['Saiu de casa, trabalha e pega fila. Mandou uma foto da senha: 214, com um sorriso.', 'É {juiz|juíza} de futebol amador. Já expulsou o próprio pai da arquibancada.', 'Contou que o pai, já velhinho, aprendeu a pegar senha. Ficava bravo quando chamavam rápido demais.'], q: 'Meu pai nunca esperou em fila nenhuma. Naquele dia ele esperou aqui. Eu achei a coisa mais bonita do mundo.', l: 'uma senha de papel, número 214', c: 'Já barrei <um amigo do dono~o dono~um senador~um rei, de coroa e tudo> por causa da <página 12~linha 3 da página 12~vírgula da linha 3 da página 12>.' },
    c: { t: 'Você explicou para {n} que regra igual protege todo mundo, até o pai {dele|dela}. {Ele|Ela} pediu para ver a página 12.', v: ['Faz Direito. Tem a página 12 fotografada no celular.', 'Escreve regulamentos. Dizem que são os únicos do país que dá para ler no ônibus.', 'O pai adoeceu e foi atendido na ordem certa, na hora certa. {n} veio só contar isso.'], q: 'Me mostraram uma regra que valia para o meu pai. Eu nem sabia que existia dessas.', l: 'um regulamento sublinhado' },
    b: { b: 0, t: 'O amigo do dono não furou a fila. {n}, {o filho|a filha}, voltou para pedir desculpa, e você chamou o próximo sem levantar a cabeça.' } } },

{ id: 'ge_vaga', ic: '🙋', t: 'Alguém para ajudar', ga: 'Você precisa de uma mão no serviço e apareceram duas, bem diferentes.', q: ['{o aprendiz|a aprendiz} das mãos tremendo', 16, 19], ad: 1,
  e: [
    { p: 'Você precisa de ajuda no serviço e pode escolher. O primeiro candidato é ótimo e sabe disso. A segunda pessoa é {n}: as mãos tremem, mas veio a pé, e chegou uma hora antes.', o: [
      ['Pedir que {n} mostre em vez de falar', 'c', null, 'Assim que pegou na ferramenta, a mão parou de tremer.'],
      ['Perguntar por que veio a pé', 'm', null, '“Se eu gastasse a passagem na vinda, não tinha a da volta.”'],
      ['Perguntar quem começa hoje mesmo', 'p', null, 'Os dois disseram “eu”. {n} já estava de manga arregaçada.']] },
    { p: 'Os dois esperam a resposta sentados no mesmo banco. O primeiro já está olhando a hora.', o: [
      ['Ficar com {n}', 'm', null, '', 'a'],
      ['Ficar com o que sabe mais', 'r', null, '', 'b'],
      ['Um dia de teste para cada um', 'c', null, '', 'a']] }],
  f: {
    a: { t: 'Você escolheu {n}, que tremia, veio a pé e chegou uma hora antes. No primeiro mês quebrou duas coisas. No segundo, consertou as duas.', v: ['Já sabe fazer uma parte do serviço melhor do que você. Fica sem graça quando você comenta.', 'Tem o próprio negócio e uma regra: antes da entrevista, paga a passagem de ida e a de volta.', 'Ensinou o ofício para doze aprendizes. Contou que pergunta a todos se vieram a pé.'], q: 'Minha mão tremia tanto que eu sentei em cima dela. Perguntaram se eu queria mostrar. Eu quis.', l: 'uma passagem de ônibus de ida e volta', c: 'Uma vez escolhi {um|uma} aprendiz que veio a pé <de outro bairro~de outra cidade~de outro estado~do Acre>, e no segundo mês {ele|ela} já <me ajudava~me ensinava~mandava em mim~tinha estátua>.' },
    b: { b: 0, t: 'Você ficou com o candidato que sabia mais. Ele saiu em dois meses, por uma proposta melhor. {n} tinha deixado o telefone num pedaço de papel, e você não achou o papel.', v: ['Trabalha na concorrência e é {o melhor|a melhor} de lá. Deu um bom-dia educado demais.', 'Contou que voltou a pé naquele dia, para economizar, e que foi andando que decidiu não desistir. “Então obrigad{o|a}, eu acho.”'], q: 'Eu perdi a vaga aqui e fui embora andando. Foi a caminhada que resolveu a minha vida.', l: 'um telefone escrito num pedaço de papel' } } }
]);

// ======================================================================
// SAÚDE: a triagem
// ======================================================================
O.g.ps = 'medico_clinico cirurgiao pediatra enfermeiro tecnico_enfermagem socorrista';
O.g.cons = 'dermatologista psiquiatra psicologo nutricionista dentista farmaceutico atendente_farmacia agente_saude medico_clinico pediatra';
O.add('saude', [
{ id: 'sa_triagem', ic: '🚨', t: 'Três cadeiras ocupadas', ga: 'Três pessoas na espera. A mais grave é a que está pedindo desculpa.', so: '#ps', q: ['{o senhor|a senhora} que pediu desculpa por incomodar', 52, 63],
  e: [
    { p: 'Três pessoas chegaram juntas ao pronto-socorro. Você decide a ordem.', k: 'ord', it: [['🗣️', 'O rapaz que grita', 'Cortou o dedo com um abacate e quer falar com o diretor'], ['🤐', '{n}, calad{o|a} no canto', 'Suando frio, a mão no peito, pediu desculpa por incomodar'], ['😭', 'O bebê que não para de chorar', 'Febre baixa, bochecha rosada, pulmão excelente']], ok: '120',
      r: ['{n} estava infartando em silêncio. Vocês chegaram antes. O rapaz do abacate esperou e sobreviveu.', 'Você viu {n} a tempo. O resto da fila andou meio torto, mas andou.', 'Quando você chegou no canto, {n} já não respondia direito. Foi por muito pouco.'] },
    { p: 'Já estabilizad{o|a}, {n} tenta levantar da maca: “Tem gente pior do que eu.”', o: [
      ['Segurar a mão {dele|dela} até a família chegar', 'm', null, '', 'a|b'],
      ['“Hoje o caso pior é você. Deita.”', 'r', null, '', 'a|b'],
      ['Chamar o próximo', 'p', null, '', 'c|b']] }],
  f: {
    a: { t: 'Você passou {n} na frente de dois casos mais barulhentos. Era infarto. {Ele|Ela} pediu desculpa outra vez, agora por estar viv{o|a}.', v: ['Caminha todo dia às seis e reclama do sal que não pode comer. Deu para ver que está ótim{o|a}.', 'Conheceu três netos que não teria conhecido. O do meio é o preferido, mas isso é segredo seu e {dele|dela}.', '^Um rapaz te mostrou a foto de {n}, que um dia pediu desculpa por infartar na sua frente. “Eu sou o neto do meio”, disse. “Me contaram que tem dedo seu nisso.”'], q: 'Eu estava pedindo desculpa por incomodar. Me passaram na frente de um abacate.', l: 'um saquinho de sal, fechado', c: 'Numa noite só atendi <três~nove~quarenta~cento e doze> pessoas ao mesmo tempo, e a pior era a <única~única mesmo~única, juro> que estava quieta.' },
    b: { b: 0, w: '{o senhor|a senhora} que quase esperou demais', t: 'A triagem se confundiu com o barulho, e {n} esperou mais do que devia. Ficou tudo bem, por pouco. Você refez o caminho daquela sala na cabeça muitas vezes.', v: ['Está bem. Contou que agora avisa alto quando dói, onde estiver. “O senhor da padaria já se acostumou.”', 'Dá palestra no posto sobre dor no peito. O título é “Incomode”.'], q: 'Eu esperei quiet{o|a} porque achei que era educação. Hoje eu ensino os outros a fazer escândalo.', l: 'um cartaz escrito “incomode”' },
    c: { b: 0, t: 'Você acertou o caso mais grave da sala, passou {n} para a equipe e já chamou o próximo. Era o rapaz do abacate. Levou dois pontos e quis nota fiscal.' } } },

{ id: 'sa_feijao', ic: '🫘', t: 'O feijão', ga: 'Uma criança, um nariz e um feijão que entrou e não quer sair.', so: '#ps', q: ['a criança do feijão no nariz', 4, 6],
  e: [
    { p: '{n} pôs um feijão no nariz “para ver se cabia”. Cabia. A mãe tentou tirar, o pai tentou tirar, e agora o feijão é um caso clínico.', k: 'pas', ic: '👃', eu: '🧑‍⚕️', av: 'Chegar mais perto com a pinça', ai: '🥢', ep: 'Contar uma história', ei: '📖', ef: 'Acabaram as histórias', ed: 'Era uma vez um feijão que queria conhecer o mundo e errou a porta.', pa: 'Pedir que {n} assoe com força', pi: '🤧',
      ps: ['{n} segura o nariz com as duas mãos.', '{n} abriu uma das mãos. A outra está de guarda.', '{n} fechou os olhos e prendeu a respiração, o feijão incluído.'],
      r: ['Saiu inteiro. {n} pediu o feijão de volta.', '{n} assoou com tanta força que o feijão acertou o quadro de avisos.', '{n} deu um pulo, o feijão subiu mais um andar e a mãe precisou sentar.'] },
    { p: 'O feijão está na sua mão, dentro de uma gaze. {n} olha para ele com saudade.', o: [
      ['Mandar plantar num copinho com algodão', 'm', null, '', 'a'],
      ['Explicar o que cabe e o que não cabe num nariz', 'r', null, '', 'b'],
      ['Pôr num potinho com etiqueta e data', 'c', null, '', 'c']] }],
  f: {
    a: { t: 'Você tirou um feijão do nariz de {n} e mandou plantar. Três semanas depois chegou uma foto: o pé de feijão, com nome e sobrenome.', v: ['Contou que o pé de feijão deu onze feijões, e que nenhum foi parar em nariz nenhum.', 'Estuda agronomia. No trabalho de fim de curso, a primeira linha dos agradecimentos é para um feijão.', 'Planta feijão em trezentos hectares. A primeira safra saiu com o nome da criança que {ele|ela} foi e o seu, no mesmo saco.'], q: 'Eu fui a primeira pessoa da minha família a plantar feijão a partir do nariz.', l: 'um copinho com um pé de feijão', c: 'Tirei do nariz de uma criança <um feijão~três feijões~um feijão já brotando~uma feijoada completa>, e ainda <plantaram~deu colheita~abasteceu o bairro~teve couve>.' },
    c: { t: 'Você tirou o feijão do nariz de {n} e pôs num potinho com etiqueta e data. {Ele|Ela} levou para a escola e apresentou como troféu.', v: ['Tem uma coleção: o feijão, um dente de leite e uma bala que engoliu e voltou. Tudo com etiqueta e data.', 'Trabalha num museu de ciências. Ajudou a criar a sala “Coisas que entraram em gente”.', 'O potinho está numa vitrine, com placa e luz própria. O seu nome está na placa, com a grafia certa.'], q: 'Meu feijão tem etiqueta, data e assinatura. É a peça mais antiga da minha coleção.', l: 'um potinho com um feijão muito velho' },
    b: { b: 0, t: 'Você tirou o feijão do nariz de {n} e explicou as regras do nariz. {n} ouviu com atenção e perguntou da orelha.', v: ['Hoje faz perguntas mais difíceis. Quis saber por que a gente soluça, e você ficou devendo.', 'É otorrino. “Alguém precisava responder sobre a orelha”, disse.'], q: 'Me explicaram o nariz e fugiram da pergunta sobre a orelha. Tive que ir estudar.', l: 'um feijão de porcelana' } } },

{ id: 'sa_madrugada', ic: '🌙', t: 'Leito 12, três da manhã', ga: 'A campainha do leito 12 tocou quatro vezes. Não é dor.', so: '#ps', no: 'socorrista', h: '3h05', q: ['{o homem|a mulher} do leito 12', 45, 58],
  e: [
    { p: 'Quatro e dez da madrugada. {n}, do leito 12, tocou a campainha pela quarta vez. Primeiro era a coberta, depois a água, depois a luz. Agora {ele|ela} aperta e não sabe o que inventar.', o: [
      ['Puxar a cadeira', 'm', null, '“Opero às sete”, disse {n}. “Se eu dormir, chega mais rápido.”'],
      ['Conferir tudo de novo, com calma', 'c', null, 'Pressão boa, soro bom, coberta boa. Faltava só alguém dizer.'],
      ['Combinar: só chamar se for grave', 'r', null, 'A campainha não tocou mais. Você passou na porta: {n} estava com a mão em cima do botão.']] },
    { p: 'Ainda faltam quatro horas para a cirurgia. O corredor está vazio, e a sua cadeira também.', o: [
      ['Jogar baralho até clarear', 'm', null, '', 'a'],
      ['Explicar a cirurgia, passo por passo, com desenho', 'c', null, '', 'c'],
      ['Apagar a luz e deixar a porta aberta', 'p', null, '', 'b']] }],
  f: {
    a: { t: 'Você jogou baralho com {n}, do leito 12, das três até clarear. {Ele|Ela} foi para a cirurgia ganhando de sete a quatro e disse que voltava para a revanche.', v: ['Tirou um baralho do bolso antes de dar oi. Faltava a sua revanche: sete a cinco.', 'Montou um grupo que joga cartas com quem não dorme no hospital. São vinte pessoas e nenhuma sabe perder.', 'Está com a vista ruim e joga com cartas enormes, do tamanho de um prato. Continua ganhando.'], q: 'Eram três da manhã, eu ia operar às sete, e ganhei de sete a quatro. Nunca esqueci o placar.', l: 'um baralho com um ás faltando', c: 'Eu já joguei baralho com um paciente das três <até as sete~até o meio-dia~por três dias~por duas primaveras>, e perdi <de sete a quatro~de vinte a zero~o jaleco~o jaleco e o carro>.' },
    c: { t: 'Você desenhou a cirurgia inteira para {n} num verso de papel, com setinhas. {Ele|Ela} entrou no centro cirúrgico levando o desenho e corrigiu o maqueiro.', v: ['Mandou plastificar o desenho. Mostra a cicatriz e vai explicando, setinha por setinha.', 'Escreve folhetos para pacientes, com desenho e sem palavra difícil. Assina com uma setinha.', 'O folheto {dele|dela} está em quarenta hospitais. O primeiro desenho está emoldurado na sala, com uma mancha de café que é sua.'], q: 'Entrei na cirurgia com um mapa. Quando a gente tem mapa, o medo pergunta o caminho para a gente.', l: 'um desenho com setinhas, plastificado' },
    b: { b: 0, t: 'Você apagou a luz do leito 12 e deixou a porta aberta. {n} operou às sete e correu tudo bem. Quando teve alta, agradeceu à porta.' } } },

{ id: 'sa_agulha', ic: '💉', t: 'Dois metros de coragem', ga: 'Um gigante tatuado, uma agulha pequena e um problema entre os dois.', no: 'psiquiatra psicologo nutricionista', q: ['{o gigante|a gigante} com medo de agulha', 24, 35],
  e: [
    { p: '{n} tem quase dois metros, um dragão tatuado no braço e medo de agulha. “A tatuagem eu fiz de olho fechado”, explica, já da porta.', k: 'pas', ic: '🚪', eu: '💉', av: 'Preparar a agulha, bem à vista', ai: '🧴', ep: 'Perguntar do dragão', ei: '🐉', ef: 'O dragão já contou tudo', ed: 'O dragão se chama Cleusa. É o nome da avó.', pa: 'Dizer que pode ser outro dia', pi: '📅',
      ps: ['{n} está com metade do corpo para fora da sala.', '{n} sentou. A cadeira reclamou.', '{n} estendeu o braço e virou a cara para o extintor.'],
      r: ['“Já foi?” Já tinha ido. {n} pediu para ver a agulha e desmaiou de alívio.', '{n} foi embora, deu a volta no quarteirão e reapareceu na porta.', '{n} saiu correndo. A maçaneta foi junto.'] },
    { p: 'Na sala de espera, um menino de cinco anos assistiu a tudo e está pensando em chorar.||Dez minutos depois, {n} voltou para devolver a maçaneta, e aí foi. Na sala de espera, um menino de cinco anos assistiu a tudo e está pensando em chorar.', o: [
      ['Pedir que {n} segure a mão do menino', 'm', null, '', 'a'],
      ['Dar um adesivo de coragem para os dois', 'c', null, '', 'c'],
      ['“Próximo!”', 'p', null, '', 'b']] }],
  f: {
    a: { t: '{n}, dois metros e um dragão no braço, tomou a injeção e depois segurou a mão de um menino de cinco anos. Ficou combinado que nenhum dos dois ia contar.', v: ['Vai junto quando alguém da família tem medo de agulha. Leva o dragão para conversar.', 'Trabalha com crianças internadas. Elas mandam no dragão, que já ganhou óculos, laço e um irmão.', 'Veio com um rapaz alto, de barba: era o menino de cinco anos. Os dois ainda tomam vacina juntos.'], q: 'Eu tinha quase dois metros e uma criança segurou a minha mão. Todo mundo aqui acha que foi o contrário.', l: 'um dragão de pelúcia', c: 'Dei injeção {num homem|numa mulher} de <dois metros~dois metros e meio~três metros~três metros, sentad{o|a}> que <quase desmaiou~desmaiou~desmaiou e levou a porta~desmaiou e levou a parede>.' },
    c: { t: 'Você deu um adesivo de coragem para o menino e outro para {n}, que colou em cima do dragão e saiu de peito estufado.', v: ['O adesivo descolou, e {ele|ela} tatuou o adesivo no lugar. Disse que nem fechou os olhos.', 'Doa sangue quatro vezes por ano. Pede o adesivo antes.', 'Mostrou o cartão de doador: noventa e seis doações. O dragão já está meio enrugado.'], q: 'Tenho no braço um dragão e um adesivo escrito “{corajoso|corajosa}”. Do dragão ninguém pergunta.', l: 'uma cartela de adesivos de coragem' },
    b: { b: 0, t: 'Você aplicou a injeção em {n}, dois metros e um dragão no braço, e chamou o próximo. Era o menino que tinha visto tudo. Esse saiu correndo mais longe.' } } },

{ id: 'sa_letra', ic: '💊', t: 'A letra do doutor', ga: 'Uma receita que parece um eletrocardiograma e uma pessoa que confia em você.', so: 'farmaceutico atendente_farmacia agente_saude enfermeiro', oc: 1, q: ['{o senhor|a senhora} da receita ilegível', 60, 70],
  e: [
    { p: '{n} te entrega uma receita escrita por alguém com muita pressa e pouca caneta. Uma das linhas não faz sentido com o resto.', k: 'ach', sk: 'depo', it: ['Um comprimido pela manhã, com água', 'Meio comprimido antes de dormir', 'Seis comprimidos às dez da noite, em jejum', 'Voltar em trinta dias'], ok: 2,
      r: ['Seis era seis miligramas. A letra tinha comido a palavra inteira.', 'Você apontou a linha errada, e {n} já estava abrindo a bolsa para pagar.'] },
    { p: 'O consultório que passou a receita não atende o telefone. {n} diz que toma assim mesmo, que “doutor sabe”.', o: [
      ['Não entregar até alguém confirmar', 'r', null, '', 'a'],
      ['Ir a pé até o consultório com a receita na mão', 'c', null, '', 'c'],
      ['Entregar, com um bilhete bem grande', 'p', null, '', 'b']] }],
  f: {
    a: { t: 'Você segurou a receita de {n} até alguém confirmar a dose. {Ele|Ela} ficou brav{o|a} por duas horas. Depois leu a dose certa, fez a conta e ficou pálid{o|a}.', v: ['Só compra remédio depois de mostrar para você, mesmo que seja pastilha de garganta. Mandou foto da pastilha.', '^A filha de {n}, {o senhor|a senhora} da receita ilegível, contou que {ele|ela} viveu até os noventa e um, com a receita errada pregada na geladeira, “para lembrar quem prestou atenção”.'], q: 'Fiquei duas horas com raiva desse balcão. Eu estava com raiva e com vida.', l: 'uma receita ilegível, emoldurada', c: 'Peguei uma receita que mandava tomar <seis~sessenta~seiscentos~a caixa, a bula e o copo> comprimidos <de uma vez~em jejum~em pé~de cabeça para baixo>, e só eu percebi.' },
    c: { t: 'Você foi a pé até o consultório com a receita de {n} na mão. O médico olhou, ficou quieto e reescreveu em letra de forma.', v: ['Contou que o médico agora escreve tudo em letra de forma e pergunta se deu para ler.', '^Um médico de cabelo branco te parou na rua. Lembrava de {n}, {o senhor|a senhora} da receita. “Eu escrevia correndo”, disse. “Você veio andando.”'], q: 'Vi uma pessoa largar o balcão e sair andando com a minha receita na mão. Voltou com ela em letra de forma.', l: 'uma caneta nova' },
    b: { b: -1, t: 'Você entregou o remédio de {n} com um bilhete. {Ele|Ela} leu a receita, e não o bilhete. Passou três dias no hospital e voltou inteir{o|a}, por sorte.', v: ['Estava com uma lupa pendurada no pescoço. “Agora eu leio tudo”, disse. “Até bilhete.”'], q: 'Me deram um bilhete e eu não li. Hoje eu trouxe um, com letra grande.', l: 'uma lupa pendurada num cordão' } } },

{ id: 'sa_tempo', ic: '⛅', t: 'Cinquenta minutos de meteorologia', ga: 'A consulta já vai na metade, e {o|a} paciente só falou do tempo.', so: 'psicologo psiquiatra nutricionista dermatologista medico_clinico agente_saude', q: ['{o paciente|a paciente} que só falava do tempo', 27, 45],
  e: [
    { p: '{n} chegou, sentou e falou da chuva. Depois, do vento. Já se foram vinte e cinco minutos, e a frente fria está chegando pelo sul.', k: 'pas', ic: '🌧️', eu: '🪑', av: 'Fazer uma pergunta', ai: '❓', ep: 'Falar do tempo também', ei: '🌤️', ef: 'O tempo já foi todo comentado', ed: 'Você comentou que esfriou. {n} concordou e soltou os ombros.', pa: 'Marcar outro dia', pi: '📅',
      ps: ['{n} explica a diferença entre garoa e chuvisco.', '{n} disse que o pior é o domingo, “por causa da umidade”.', '{n} parou de olhar para a janela.'],
      r: ['“Choveu no dia do enterro”, disse {n}. E aí falou, por vinte minutos seguidos, sem nenhuma nuvem.', '{n} disse que semana que vem deve abrir o sol. Era um jeito de dizer que voltava.', '{n} olhou o relógio, agradeceu e lembrou que tinha deixado roupa no varal.'] },
    { p: 'Acabou o horário. Na porta, com a mão na maçaneta, {n} diz a frase mais importante da consulta.', o: [
      ['Fechar a porta de novo e ouvir||-', 'm', null, '', 'a|c'],
      ['Anotar e começar por ela na semana que vem', 'c', null, '', 'c'],
      ['Respeitar o horário: tem gente esperando', 'r', null, '', 'b']] }],
  f: {
    a: { t: '{n} passou metade da consulta falando do tempo. Quando finalmente falou do irmão, você esqueceu do relógio, e a fila lá fora esperou sem reclamar.', v: ['Contou que os domingos melhoraram. Disse assim: “tempo firme”.', 'É voluntári{o|a} num serviço de escuta por telefone. Começa toda ligação perguntando se está chovendo.', 'Trouxe um guarda-chuva que era do irmão. Queria que você visse. Era só isso.'], q: 'Eu falei de chuva por vinte e cinco minutos, e ninguém me interrompeu. Aí eu consegui falar.', l: 'um guarda-chuva antigo', c: 'Atendi uma pessoa que só falava do tempo. Foram <vinte e cinco minutos~três consultas~dois anos~onze invernos> de meteorologia, e eu sei a diferença entre garoa e chuvisco até <hoje~dormindo~em alemão>.' },
    c: { t: 'Você anotou a frase que {n} disse com a mão na maçaneta. Na semana seguinte começou por ela. Naquele dia ninguém falou do tempo.', v: ['Mudou de cidade e de trabalho. Ainda deixa o mais importante para a hora da porta.', 'Escreveu um livro fino chamado “Com a mão na maçaneta”. Vendeu pouco e chegou em quem precisava.', 'Tirou a porta da sala de casa. “Assim eu falo logo”, explicou.'], q: 'O que importava eu disse na porta, quase do lado de fora. Alguém escreveu para não esquecer.', l: 'uma maçaneta antiga' },
    b: { b: 0, t: 'O horário de {n} acabou bem na frase mais importante. Você tinha gente esperando. Na semana seguinte, {ele|ela} falou da chuva de novo.' } } },

{ id: 'sa_sorriso', ic: '😬', t: 'Mão na frente da boca', ga: '{Um|Uma} adolescente que ri com a mão na boca e responde só com a cabeça.', so: 'dentista dermatologista nutricionista pediatra', q: ['{o garoto|a garota} da mão na frente do rosto', 13, 16],
  e: [
    { p: '{n} entrou com o capuz fechado e a mão na frente do rosto. A mãe fala por {ele|ela}: a festa da escola, as fotos, os apelidos.', o: [
      ['Pedir que a mãe espere lá fora', 'c', null, 'Sem plateia, {n} baixou a mão. Dois centímetros.'],
      ['Mostrar uma foto sua com a mesma idade', 'm', null, '{n} olhou a foto, olhou para você, e riu antes de lembrar da mão.'],
      ['Ir direto ao tratamento', 'p', null, '{n} respondeu “tá” para tudo, inclusive para as perguntas que não eram de sim ou não.']] },
    { p: 'O tratamento resolve, mas leva um ano e meio. A festa é sábado.', o: [
      ['Fazer hoje o que dá para sábado, e o resto com calma', 'm', null, '', 'a'],
      ['Contar a verdade inteira, com o calendário na mão', 'c', null, '', 'c'],
      ['Explicar que aparência não importa', 'r', null, '', 'b']] }],
  f: {
    a: { t: 'Você fez um encaixe para {n} ir à festa de sábado. Na segunda chegou uma foto: borrada, torta, e sem nenhuma mão na frente.', v: ['Terminou o tratamento. Pediu uma foto com você e não soube onde pôr as mãos, agora que sobraram duas.', 'É fotógraf{o|a} de escola. Antes de cada retrato conta uma piada péssima, de propósito.', 'Fez uma exposição só de gente rindo. No fundo de uma das fotos, sem saber, está você.'], q: 'Passei dois anos escondendo a cara com a mão. A foto daquele sábado é horrível, e é a minha preferida.', l: 'uma foto borrada de uma festa', c: 'Consertei o sorriso de {um|uma} adolescente <em um ano e meio~em seis meses~em uma semana~por telefone>, e {ele|ela} <foi à festa~foi {rei|rainha} da festa~virou modelo~hoje vende o sorriso em frasco>.' },
    c: { t: 'Você contou a {n} a verdade inteira: um ano e meio, com calendário e tudo. {Ele|Ela} foi à festa de capuz, e riscou o primeiro dia na folhinha.', v: ['Mostrou a folhinha inteira riscada. Guardou.', 'Trabalha com crianças e não promete nada para sábado. Dá um calendário e uma caneta para cada uma.', 'Contou que riscou mais três folhinhas na vida, para outras coisas demoradas. Todas chegaram ao fim.'], q: 'Me disseram “um ano e meio” olhando no meu olho. Foi a primeira vez que um adulto não me enrolou.', l: 'uma folhinha toda riscada' },
    b: { b: -1, t: 'Você explicou a {n} que aparência não importa. {n} disse “tá”, subiu o capuz e não voltou para a segunda consulta.', v: ['Fez o tratamento com outra pessoa, anos depois. Comentou, sorrindo com todos os dentes, que aparência não importa.'], q: 'Me disseram aqui que aparência não importa. Vim de roupa nova, só para constar.', l: 'um espelhinho de bolso' } } },

{ id: 'sa_visita', ic: '🏚️', t: 'Aqui ninguém precisa', ga: 'Uma porta entreaberta, uma corrente e uma tosse lá no fundo.', so: 'agente_saude enfermeiro tecnico_enfermagem medico_clinico socorrista', q: ['{o homem|a mulher} da porta com corrente', 55, 68],
  e: [
    { p: 'Visita na rua de cima. {n} abriu só o que a corrente deixa. “Aqui ninguém precisa de nada.” Lá de dentro vem uma tosse que não é {dele|dela}.', k: 'pas', ic: '🚪', eu: '🧑‍⚕️', av: 'Dar mais um passo', ep: 'Elogiar as plantas', ei: '🪴', ef: 'As plantas já foram elogiadas', ed: '“É boldo”, disse {n}, e a voz amoleceu um grau.', pa: 'Deixar o telefone e voltar amanhã', pi: '📝',
      ps: ['A corrente está esticada.', '{n} soltou a mão da porta, mas não a corrente.', 'A corrente caiu. {n} fingiu que foi sem querer.'],
      r: ['Lá dentro estava o irmão, na cama havia nove dias. {n} não tinha pedido ajuda porque prometeu a ele que dava conta.', '{n} pegou o papel com o telefone e leu em voz alta, para conferir. A tosse também ouviu.', 'A porta fechou com educação. A tosse continuou do lado de dentro.'] },
    { p: 'Tem remédio que resolve, e tem papelada, e tem a vergonha, que não está em nenhum formulário.', o: [
      ['Voltar todo dia até ele levantar||Voltar amanhã e tentar de novo', 'm', null, '', 'a|b'],
      ['Chamar a equipe e fazer pelo caminho certo||-', 'r', null, '', 'c|b'],
      ['Deixar o remédio na soleira', 'p', null, '', 'b']] }],
  f: {
    a: { t: '{n} dizia que ali ninguém precisava de nada. O irmão estava de cama havia nove dias. Você voltou onze vezes, e na última a porta já estava aberta.', v: ['O irmão mandou um abraço e um saco de boldo. {n} tirou a corrente da porta e pôs no portão, para o cachorro.', 'Abre a porta para todo mundo que passa na rua, inclusive para quem não quer entrar.', '^O irmão de {n}, {o homem|a mulher} da porta com corrente, te procurou. Contou que, no fim, foi ele quem cuidou {dele|dela}, e que ninguém fechou a porta.'], q: 'Eu disse que ali ninguém precisava de nada. A pessoa olhou para o meu boldo e ficou.', l: 'um vaso de boldo', c: 'Fiz visita numa casa <onze~trinta~noventa~trezentas e sessenta e cinco> vezes até abrirem a porta, e a corrente era de <um palmo~três palmos~navio>.' },
    c: { t: 'Você fez tudo pelo caminho certo: equipe, ficha, retorno marcado. O irmão de {n} melhorou em duas semanas. {n} assinou cada papel como quem assina rendição.', v: ['Guarda as fichas numa pasta. Ajuda os vizinhos a preencher as deles.', 'É a pessoa que a rua chama quando chega envelope da prefeitura. Cobra em muda de boldo.'], q: 'Assinei sete papéis naquele dia. Achei que era o fim. Era só o irmão melhorando.', l: 'uma pasta de fichas em ordem' },
    b: { b: 0, t: 'Você deixou o remédio na soleira de {n} e voltou alguns dias depois. O remédio não estava mais lá, e a tosse também não. Você nunca soube como foi.' } } },

{ id: 'sa_companhia', ic: '🪫', t: 'Quem veio junto', ga: 'O paciente está ótimo. Quem não está bem é quem veio com ele.', no: 'psicologo', q: ['{o acompanhante|a acompanhante} que não dormia', 36, 52],
  e: [
    { p: 'O pai de {n} está bem melhor. Quem trouxe foi {n}, com as olheiras, a pasta de exames em ordem alfabética e um botão da camisa na casa errada.', k: 'pis', pi: [['📁', 'Olhar a pasta', 'Tudo em ordem, com etiqueta. As últimas trinta noites, anotadas de duas em duas horas.'], ['☕', 'Oferecer café', '“Obrigad{o|a}, já tomei sete.” Eram dez da manhã.'], ['📱', 'Reparar no telefone', 'Nove chamadas do trabalho. {Ele|Ela} virou a tela para baixo.'], ['🧓', 'Perguntar ao pai', '“Pede para essa criatura dormir”, disse o velho, baixinho.']], qu: 'De quem é a consulta de hoje?', o: ['De {n}', 'Do pai, como está na ficha', 'De ninguém: está tudo em ordem'],
      r: ['Você fechou a pasta do pai e abriu uma nova. {n} ficou olhando para o próprio nome na capa.', 'O pai saiu com a receita. {n} saiu carregando o pai, a pasta e o casaco dos dois.'] },
    { p: '{n} diz que não tem tempo para isso.', o: [
      ['Achar alguém que fique com o pai uma noite por semana||Desejar melhoras ao pai', 'c', null, '', 'a|b'],
      ['“Se você cair, caem dois.”||-', 'r', null, '', 'c|b'],
      ['Oferecer uma cadeira e meia hora de silêncio', 'm', null, '', 'c']] }],
  f: {
    a: { t: 'O paciente era o pai, mas quem precisava de cuidado era {n}. Você arrumou alguém para ficar com ele nas quintas. {n} dormiu onze horas e acordou sem saber que dia era.', v: ['Ainda tem as quintas. Aprendeu a nadar nelas.', 'O pai se foi, em paz, numa quinta. {n} estava na piscina e não se culpa. “Ele que me mandou ir.”', 'Montou uma rede de gente que cobre a folga de quem cuida. Chama-se Quinta-Feira e funciona a semana toda.'], q: 'Eu trouxe o meu pai para a consulta. Abriram uma pasta com o meu nome.', l: 'uma touca de natação', c: 'Atendi {um|uma} acompanhante que não dormia fazia <trinta dias~seis meses~dois anos~desde a Copa>, e a pasta de exames que trazia tinha <uma lombada~três lombadas~um bibliotecário>.' },
    c: { t: '{n} cuidava do pai e tinha esquecido de si. Você ofereceu uma cadeira. Meia hora depois precisou acordar {n} para trancar a sala.', v: ['Passou a dormir. O pai reclama que agora é ele quem fica de olho.', 'Contou que aquela meia hora na cadeira foi a primeira em que alguém não pediu nada. Procurou uma cadeira igual para comprar.'], q: 'Eu dormi numa cadeira, no meio da consulta do meu pai. Ninguém me acordou por educação. Me acordaram para fechar.', l: 'uma almofada' },
    b: { b: 0, t: 'O pai de {n} teve alta. {n} saiu carregando a pasta, o casaco e o próprio pai, com o botão da camisa na casa errada. Você só reparou no botão depois.' } } }
]);

// ======================================================================
// ENSINO: a caneta vermelha
// ======================================================================
O.g.sala = 'professor professor_universitario prof_cursinho';
O.add('ensino', [
{ id: 'en_nota', ic: '🖍️', t: 'Quatro vírgula nove', ga: 'A média é cinco. Falta um décimo, e a prova está na sua mão.', so: '#sala professor_particular instrutor_autoescola', oc: 1, q: ['{o aluno|a aluna} do quatro vírgula nove', 16, 19],
  e: [
    { k: 'reg', vz: 'prova', bt: 'Escrever a nota', bi: '🖍️', p: 'Última prova do ano. A média é cinco, e {n} somou quatro vírgula nove. Na última questão, riscou a resposta certa e pôs a errada, com um ponto de interrogação do lado.', pv: ['Questão 10.', '~~certo~~ errado (?)', 'Desculpa a letra.'],
      o: [['4,9. Número é número', 'r', null, 'Você escreveu com a mão firme e a letra um pouco torta.', 'b', '4,9'], ['5,0. A resposta riscada estava certa', 'm', null, '', 'a', '5,0'], ['5,5, e um recado para passar com folga', 'p', null, '', 'd', '5,5'], ['Deixar em branco e chamar para uma conversa', 'c', null, 'Você deixou a nota em branco e chamou {n} no fim da aula.', undefined, '…']] },
    { p: '{n} entra segurando a alça da mochila. Você pede que {ele|ela} explique a questão dez em voz alta. {Ele|Ela} explica. Certo, do começo ao fim. “Eu risquei porque sempre acho que está errado.”', o: [
      ['“Então está cinco. E você para de riscar.”', 'm', null, '', 'a'],
      ['“Faz outra prova, agora, aqui na minha frente.”', 'c', null, '', 'c']] }],
  f: {
    a: { t: '{n} tinha 4,9 e uma resposta certa riscada. Você deu cinco e escreveu do lado: “pare de riscar”. {Ele|Ela} passou de ano.', v: ['Passou no vestibular na segunda tentativa. Na redação riscou uma palavra só.', 'Dá aula na mesma cidade. Tem um carimbo com a frase “pare de riscar”, e gasta duas almofadas de tinta por ano.', 'Um aluno {dele|dela} foi aluno de um aluno seu. O carimbo já está na terceira geração.'], q: 'Meu futuro coube em um décimo. Está escrito, do lado, com caneta vermelha: pare de riscar.', l: 'um carimbo escrito “pare de riscar”', c: 'Eu mudei a vida de {um aluno|uma aluna} com <um décimo~meio ponto~cinco pontos e um abraço~uma caneta que nem tinha tinta>. {Ele|Ela} tinha <4,9~3,2~um e meio~faltado à prova>.' },
    c: { t: '{n} tinha 4,9. Você pediu outra prova, ali mesmo, na sua frente. Tirou 8,3, e olhou para a folha como se fosse de outra pessoa.', v: ['Fez um concurso difícil e não riscou nada. Contou isso antes de contar que passou.', 'Coordena uma equipe grande. Quando alguém trava, pede: “me explica em voz alta, aqui na minha frente”.', 'Guardou as duas provas na mesma moldura: 4,9 e 8,3. As visitas acham que são de dois irmãos.'], q: 'Fiz a mesma prova duas vezes no mesmo dia. A diferença entre 4,9 e 8,3 foi alguém olhando.', l: 'duas provas na mesma moldura' },
    d: { b: 0, t: 'Você deu 5,5 para {n} e escreveu “muito bem”. {Ele|Ela} sabia que não era verdade, passou de ano e nunca mais te olhou no corredor do mesmo jeito.', v: ['Disse que aquele 5,5 sobrou na mão. Fez a disciplina de novo na faculdade, por conta própria, e tirou sete. “Sete mesmo.”'], q: 'Ganhei uma nota maior que a minha. Passei anos tentando alcançar.', l: 'uma prova com a nota corrigida a lápis' },
    b: { b: -1, w: '{o aluno|a aluna} que você reprovou por um décimo', t: 'Você manteve o 4,9 de {n}. Um décimo, um ano. Na lista da secretaria, o nome {dele|dela} ficou sozinho no fim da página.', v: ['Repetiu o ano e, contou, foi nele que conheceu o melhor amigo. “Um décimo”, disse, juntando dois dedos no ar.', 'Trabalha com balança de precisão. Calibra em miligramas. Falou isso olhando bem para você.', 'Mandou um cartão de Natal com a nota: 4,9. Embaixo, menor: “sem mágoa”. Embaixo, menor ainda: “quase”.'], q: 'Repeti um ano inteiro por um décimo. Vim ver se hoje arredondam.', l: 'um cartão escrito “4,9”' } } },

{ id: 'en_terca', ic: '😴', t: 'O sono das terças', ga: 'Na terceira fileira, a mesma pessoa dorme toda terça.', so: '#sala', q: ['{o menino|a menina} que dormia na aula de terça', 14, 17],
  e: [
    { p: 'Terceira fileira, perto da janela. {n} dorme toda terça, com a cara no caderno, e só na terça. A turma espera para ver o que você faz.', k: 'pis', pi: [['👐', 'Reparar nas mãos', 'Farinha embaixo das unhas. Às sete da manhã.'], ['📒', 'Olhar o caderno', 'Matéria copiada de todos os dias, menos das terças.'], ['🚌', 'Perguntar para quem vem no mesmo ônibus', '“{Ele|Ela} já entra no ônibus com cheiro de pão.”'], ['📋', 'Olhar a ficha', 'Mora com a avó. No campo “telefone”, o número de uma padaria.']], qu: 'O que acontece nas terças?', o: ['Trabalha na padaria de madrugada', 'Fica jogando até tarde', 'Não gosta da sua aula'],
      r: ['Segunda à noite é a fornada grande. {n} entra às duas e sai direto para a sua aula.', 'Você deu a bronca que tinha preparado. {n} ouviu com farinha embaixo das unhas e não explicou nada.'] },
    { p: 'Terça seguinte. {n} já está com a cabeça encostada na mão, perdendo a briga.', o: [
      ['Deixar dormir e guardar a matéria||Deixar para conversar outro dia', 'm', null, '', 'a|b'],
      ['Trocar o horário: a aula {dele|dela} vai ser na quinta, depois do sinal||-', 'c', null, '', 'c|b'],
      ['Mandar lavar o rosto. Aula é aula', 'r', null, '', 'b']] }],
  f: {
    a: { t: 'Você descobriu que {n} trabalhava de madrugada numa padaria. Passou a baixar a voz nas terças e a deixar a matéria copiada embaixo do caderno {dele|dela}.', v: ['Terminou os estudos. Trouxe um pão ainda quente e disse que era atrasado.', 'É don{o|a} da padaria. Quem é estudante não paga café na terça.', 'A padaria tem três fornos e um banco comprido, perto da janela, onde é permitido dormir.'], q: 'Eu dormia na terceira fileira. Ninguém nunca me acordou. Quando eu abria o olho, a matéria já estava copiada.', l: 'um pão ainda quente', c: 'Eu tinha {um aluno|uma aluna} que dormia a aula inteira, <toda terça~a semana toda~o semestre todo~desde o parto>, e a turma falava baixinho, <para não acordar~em libras~por mímica~por carta>.' },
    c: { t: '{n} trabalhava de madrugada na segunda e dormia na terça. Você passou a dar a mesma aula de novo na quinta, depois do sinal, para uma pessoa só.', v: ['Contou que as quintas viraram o dia preferido, e que ainda tira dúvida em voz alta com a sala vazia.', 'Dá aula à noite, para quem trabalha. Repete cada uma às quintas, por precaução.', 'Fez as contas: você deu trinta e quatro aulas para uma pessoa só. {Ele|Ela} já deu mais de duas mil para os outros.'], q: 'Eu assisti a trinta e quatro aulas particulares numa escola pública. Eram às quintas, depois do sinal.', l: 'um caderno só com as terças' },
    b: { b: -1, w: '{o menino|a menina} que lavava o rosto na terça', t: '{n} continuou dormindo às terças. Você mandava lavar o rosto, {ele|ela} ia e voltava. Em agosto parou de vir. Alguém comentou que era por causa da padaria.', v: ['@Na padaria da avenida, no balcão, estava {n}, que dormia na sua aula de terça. Te serviu sem dizer nada. No troco veio uma bala, e na bala não estava escrito nada também.', 'Voltou a estudar depois de adult{o|a}. “À noite, dessa vez. Acordad{o|a}.”'], q: 'Eu lavava o rosto toda terça. A água da escola era gelada. Acordar, eu acordava.', l: 'uma toalha de rosto dobrada' } } },

{ id: 'en_naosei', ic: '🙋', t: 'A pergunta lá do fundo', ga: 'Alguém fez uma pergunta excelente. Você não faz ideia da resposta.', no: 'bibliotecario', q: ['{o aluno|a aluna} da pergunta sem resposta', 11, 18],
  va: { perg: ['por que a gente boceja quando vê alguém bocejar', 'se o silêncio também faz eco', 'por que a água do mar não acaba de salgar', 'quem ensinou o primeiro professor'] },
  e: [
    { p: 'No meio da explicação, {n} levanta a mão: quer saber {perg}. A turma toda vira para você. É uma ótima pergunta, e você não sabe.', o: [
      ['“Não sei.”', 'c', null, 'Fez um silêncio que a turma nunca tinha ouvido.'],
      ['Improvisar uma resposta comprida', 'p', null, 'Você falou por quatro minutos. No terceiro, até você estava curios[o|a] para saber como ia acabar.'],
      ['“Isso não cai na prova.”', 'r', null, 'Trinta pessoas pararam de anotar. {n} abaixou a mão devagar.']] },
    { p: 'Bateu o sinal. {n} continua na cadeira.', o: [
      ['“Traz a resposta amanhã. Eu trago a minha.”', 'c', null, '', 'a'],
      ['Procurar junto, agora, perdendo o seu ônibus', 'm', null, '', 'c'],
      ['Apagar o quadro e desejar boa tarde', 'p', null, '', 'b']] }],
  f: {
    a: { t: '{n} perguntou {perg}, e você disse “não sei”. No dia seguinte, cada um trouxe uma resposta. As duas estavam erradas, de jeitos diferentes.', v: ['Trouxe a terceira resposta. Parece que ainda não é essa.', 'Pesquisa numa universidade. Quando pedem uma resposta que {ele|ela} não tem, responde com as suas duas palavras, e a sala faz silêncio.', 'Ganhou um prêmio por uma pergunta. A resposta continua em aberto. No discurso agradeceu a quem disse “não sei”.'], q: 'Foi a primeira vez que ouvi um adulto dizer “não sei”. Eu quis aquilo para a minha vida.', l: 'uma folha com uma pergunta e três respostas riscadas', c: 'Uma criança me perguntou {perg}. Fiquei <um dia~uma semana~nove anos~a vida inteira> procurando, e a resposta estava <num livro~num livro alemão~num livro que eu [mesmo|mesma] escrevi~errada>.' },
    c: { t: '{n} perguntou {perg}. Vocês procuraram juntos até a zeladora apagar a luz. Acharam sete coisas interessantes e nenhuma resposta.', v: ['Ainda lembra das sete coisas. Você lembrava de quatro.', 'Trabalha numa enciclopédia infantil. O verbete preferido {dele|dela} termina com “ninguém sabe ainda”.', 'Mandou a oitava coisa, sem dizer do que se tratava. Você soube na hora.'], q: 'Perderam um ônibus por minha causa, procurando uma coisa que ninguém sabe. Eu ainda procuro.', l: 'uma passagem de ônibus não usada' },
    b: { b: 0, t: '{n} perguntou {perg}. O sinal bateu, você apagou o quadro, e a pergunta ficou lá, sem dono, até a aula seguinte de outra pessoa.' } } },

{ id: 'en_cola', ic: '🧻', t: 'A cola perfeita', ga: 'Você pegou uma cola. É o melhor resumo da matéria que você já viu.', so: '#sala professor_particular', q: ['{o artista|a artista} da cola', 15, 19], oc: 1,
  e: [
    { p: 'Você recolheu uma cola: dois centímetros de papel, letra de formiga, setas, três cores. É melhor que o livro. {n} olha para a carteira, já sem sangue no rosto.', o: [
      ['Zerar a prova, em silêncio', 'r', null, 'Você escreveu o zero. {n} assentiu, como quem já tinha escrito antes.'],
      ['Perguntar quanto tempo levou', 'c', null, '“Seis horas.” Era o dobro do que você tinha pedido para estudar.'],
      ['Devolver sem que a turma veja', 'm', null, '{n} não olhou para a cola nem uma vez depois disso. Não precisava: sabia tudo.']] },
    { p: 'No fim da aula, {n} espera a sentença.', o: [
      ['Encomendar o resumo da próxima unidade, para a turma toda', 'c', null, '', 'a'],
      ['Prova oral, agora', 'r', null, '', 'c'],
      ['Chamar os pais', 'p', null, '', 'b']] }],
  f: {
    a: { t: 'Você pegou a cola de {n} e, em vez de guardar, encomendou outra: o resumo da próxima unidade, para a turma inteira. A média da sala subiu um ponto e meio.', v: ['Vende resumos coloridos na porta da faculdade. Ofereceu um. Você comprou.', 'Faz mapas de metrô. Consegue pôr uma cidade inteira num papel que cabe na carteira.', 'Mandou um cartão de visita com a biografia completa em dois centímetros. Você precisou de lupa e está nela.'], q: 'Me pegaram colando e me deram emprego. Continuo no mesmo ramo: ponho muita coisa em pouco papel.', l: 'dois centímetros de papel, com três cores', c: 'Já peguei uma cola escrita <num papelzinho~numa borracha~num grão de arroz~num grão de arroz, frente e verso>, e era <melhor que o livro~melhor que a aula~melhor que a biblioteca>.' },
    c: { t: 'Você trocou a cola de {n} por uma prova oral. {Ele|Ela} acertou nove de dez e descobriu, na mesma hora que você, que tinha estudado.', v: ['Ainda faz a cola antes de toda prova. Depois rasga e entra sem nada.', 'É advogad{o|a} e fala sem papel. O segredo, contou, é ter escrito antes, bem pequeno.', 'Está perdendo a memória e voltou a escrever coisas miúdas nos bolsos. Num deles estava o seu nome.'], q: 'Passei seis horas fazendo uma cola. Me explicaram que o nome disso era estudar.', l: 'um papelzinho dobrado oito vezes' },
    b: { b: -1, w: '{o aluno|a aluna} da cola que foi parar em casa', t: 'Você chamou os pais de {n} por causa da cola. O pai rasgou o papel sem ler. Era um trabalho lindo.', v: ['Contou que nunca mais fez letra pequena. Assina de um jeito enorme, que mal cabe no cheque.'], q: 'Rasgaram o melhor desenho que eu já fiz. Trouxe outro, para o caso de alguém querer olhar desta vez.', l: 'uma lupa de colégio' } } },

{ id: 'en_adulto', ic: '👓', t: 'Matrícula número 41', ga: 'A pessoa mais velha da sala é a que chega primeiro.', q: ['{o aluno|a aluna} de cabelo branco', 58, 66],
  e: [
    { p: '{n} é {o mais velho|a mais velha} da turma, com folga. Chega meia hora antes, limpa a própria mesa e pede desculpa antes de cada pergunta. Hoje travou. “Acho que já passou a minha hora.”', o: [
      ['“A sua hora é às sete, com os outros.”', 'r', null, '{n} riu, conferiu o relógio e ficou.'],
      ['Contar de quando foi você que travou', 'm', null, 'Você contou. {n} quis saber quantos anos você tinha. Isso não ajudou, mas ajudou.'],
      ['Refazer o exercício do zero, com outra explicação', 'c', null, 'Na terceira explicação, a sua também ficou melhor.']] },
    { p: 'A turma preparou uma surpresa: quer que {n} faça a apresentação final. {n} quer sair pela janela, que fica no segundo andar.', k: 'pla', h: 32, mv: [['Ficar em pé no fundo, onde {n} te veja', 24, '{n} achou você no fundo e falou para uma pessoa só. A sala inteira ouviu.', 'm', '🧍'], ['Combinar uma pergunta fácil para o começo', 20, 'Alguém fez a pergunta combinada. A resposta não estava combinada e foi ótima.', 'c', '🙋'], ['Pedir silêncio, com cara de [bravo|brava]', 2, 'Fez silêncio. Silêncio demais: dava para ouvir o papel tremendo.', 'r', '🤫'], ['Puxar as palmas antes da hora', -8, 'As palmas saíram no meio de uma frase. {n} agradeceu e perdeu a linha.', 'p', '👏'], ['Deixar um copo d’água por perto', 15, '{n} bebeu metade, respirou, e a voz voltou para o lugar.', 'm', '🥛']],
      r: ['No fim, todo mundo de pé. {n} procurou quem estava sendo aplaudido.', 'Saiu bonito, um pouco corrido. {n} só acreditou quando viu gente anotando.', 'Travou no meio, sentou, e a turma aplaudiu a cadeira também.'], fs: 'a|a|b' }],
  f: {
    a: { t: '{n}, de cabelo branco, fez a apresentação final da turma. Quando terminou, disse que tinha esperado quarenta anos para falar vinte minutos.', v: ['Continua estudando. Agora reclama que os colegas de sessenta são muito parados.', '^A neta de {n}, {seu aluno|sua aluna} de cabelo branco, te mostrou um diploma. “Era o que ficava em cima da televisão”, disse. “O do meu tio ficava na gaveta.”'], q: 'Esperei quarenta anos para falar vinte minutos. Alguém ficou em pé no fundo, para eu ter para onde olhar.', l: 'um diploma que ficava em cima da televisão', c: 'Tive uma turma em que {o melhor aluno|a melhor aluna} tinha <sessenta~setenta e cinco~noventa e oito~cento e doze> anos e chegava <meia hora~duas horas~um dia~uma encarnação> antes.' },
    b: { b: 0, t: '{n} travou no meio da apresentação e sentou. Na semana seguinte voltou, chegou meia hora antes, limpou a mesa e pediu para tentar de novo.', v: ['Fez a apresentação inteira ali mesmo, em pé, para você e para quem estivesse passando. Não travou.'], q: 'Eu travei na frente de todo mundo e me deixaram voltar. Voltei tanto que me deram a chave.', l: 'uma flanela de limpar mesa' } } },

{ id: 'en_livro', ic: '📕', t: 'O livro que sumiu', ga: 'Falta um livro na estante. Você sabe quem está com ele.', so: 'bibliotecario professor professor_particular professor_universitario', q: ['{o leitor|a leitora} do livro emprestado sem pedir', 9, 14],
  e: [
    { p: 'Sumiu o mesmo livro pela terceira vez. Ele sempre some na sexta e reaparece na segunda, na prateleira errada. {n} passa por você com a mochila mais quadrada que o normal.', o: [
      ['Pedir para abrir a mochila', 'r', null, 'O livro saiu com um marcador na página 212. {n} saiu com as orelhas vermelhas.'],
      ['Deixar um bilhete dentro do livro', 'c', null, '“Página 212 é a melhor. Não corra.” Na segunda, o bilhete voltou com resposta.'],
      ['Não ver nada e deixar outro livro do lado', 'm', null, 'Na sexta sumiram os dois.']] },
    { p: '{n} aparece na sua mesa. Quer saber quanto custa para levar um livro para casa “do jeito certo”.', o: [
      ['Fazer a carteirinha na hora, com foto e tudo', 'c', null, '', 'a'],
      ['Dar o livro de presente', 'm', null, '', 'c'],
      ['Pedir a assinatura do responsável', 'r', null, '', 'b']] }],
  f: {
    a: { t: '{n} levava livro escondido na sexta e devolvia na segunda. Você fez a carteirinha {dele|dela}, número 0318. {Ele|Ela} saiu lendo e bateu na porta de vidro.', v: ['Já leu a estante de baixo inteira. Pediu uma escada.', 'Escreve romances. No último, a personagem rouba um livro numa sexta. O crime nunca é descoberto.', 'Deu nome a uma biblioteca de bairro. Na inauguração, mostrou a carteirinha 0318 e pediu para entrar.'], q: 'Eu roubava livro na sexta e devolvia na segunda. Me deram uma carteirinha e acabou a emoção. Li o dobro.', l: 'uma carteirinha de biblioteca, número 0318', c: 'Uma criança me roubou <um livro~trinta livros~uma estante~a biblioteca e a bibliotecária>, e devolvia <na segunda~lido~lido e corrigido~com juros>.' },
    c: { t: 'Você deu a {n} o livro que {ele|ela} levava escondido. {n} perguntou de quem era agora, e depois da resposta passou a mão na capa.', v: ['Ainda tem o livro. Já leu catorze vezes e empresta para poucas pessoas, com contrato.', 'Tem uma livraria pequena, com uma prateleira de livros que podem ser roubados. Ninguém rouba.', 'Trouxe o livro. A lombada estava colada com fita. Queria que você lesse a página 212 em voz alta.'], q: 'Foi o primeiro objeto novo que eu tive só meu. Já não é novo. Ainda é só meu.', l: 'um livro com a lombada colada' },
    b: { b: 0, t: 'Você pediu a assinatura do responsável. {n} disse que trazia na segunda. Não trouxe, e o livro nunca mais sumiu.', v: ['Contou que, em casa, ninguém ia assinar papel sobre livro. Falou sem reclamar, como quem dá um endereço.', 'Trabalha numa escola e criou uma regra: criança assina por si. A primeira carteirinha é sempre a 001.'], q: 'Pediram uma assinatura que eu não tinha como conseguir. Hoje eu assino para quem não tem.', l: 'uma ficha com a linha em branco' } } },

{ id: 'en_saudade', ic: '🏕️', t: 'A primeira noite fora', ga: 'Nove da noite. Metade dorme, um quarto apronta e um chora baixinho.', so: 'monitor_colonia professor', h: '21h40', q: ['a criança que queria ir embora na primeira noite', 7, 10],
  e: [
    { p: 'Primeira noite longe de casa. {n} está de tênis, mochila nas costas, sentad{o|a} na porta do dormitório. “Eu já vou indo.” A estrada mais próxima fica a doze quilômetros.', k: 'dua', it: [['🔦', 'Dar a {n} a lanterna e o cargo de vigia', 'Vigia não pode ir embora no meio do turno'], ['📞', 'Ligar para a mãe agora', 'Ela vai ouvir o choro a cem quilômetros'], ['⭐', 'Mostrar que a lua é a mesma de casa', 'Tem que ir lá fora ver'], ['🛌', 'Mandar deitar', 'São as regras']], ok: '02',
      r: ['{n} montou guarda até as onze, conferiu a lua três vezes e apagou em cima da lanterna acesa.', '{n} tirou um dos tênis. O outro ficou, por via das dúvidas.', '{n} deitou de mochila e tudo e chorou para dentro, para não atrapalhar.'] },
    { p: 'Último dia. Os pais chegam às dez. {n} sumiu.', o: [
      ['Procurar no posto do vigia', 'c', null, '', 'a|b'],
      ['Fazer uma chamada com o nome {dele|dela} no fim', 'm', null, '', 'a|b']] }],
  f: {
    a: { t: 'Na primeira noite {n} queria ir embora. Na última, foi preciso negociar para {n} sair do posto de vigia. Levou a lanterna, que não estava autorizada.', v: ['Voltou todos os anos. Já é quem senta na porta do dormitório, esperando alguém de mochila.', 'É guarda de um parque nacional. Trabalha à noite e confere a lua três vezes.', 'Mandou uma foto da lua, sem nada escrito. No mesmo minuto você foi até a janela.'], q: 'Eu tinha a mochila nas costas e doze quilômetros pela frente. Me deram uma lanterna e um cargo.', l: 'uma lanterna que ainda acende', c: 'Uma criança quis ir embora a pé, à noite, <doze~quarenta~trezentos~mil e duzentos> quilômetros, e eu convenci com <uma lanterna~uma vela~um vaga-lume~um vaga-lume emprestado>.' },
    b: { b: 0, w: 'a criança da mochila nas costas', t: '{n} passou a semana de mochila nas costas, pront{o|a} para ir. No último dia foi {o primeiro|a primeira} a entrar no carro e {o único|a única} a olhar para trás.', v: ['Viaja a trabalho e dorme bem em qualquer lugar, desde que a mochila fique à vista.'], q: 'Passei uma semana pront{o|a} para ir embora e não fui. Contando assim, parece até coragem.', l: 'um par de tênis pequeno' } } },

{ id: 'en_rotatoria', ic: '🚗', t: 'A rotatória', ga: 'Sétima aula de direção. Vocês já deram onze voltas na mesma rotatória.', so: 'instrutor_autoescola', q: ['{o aluno|a aluna} da rotatória', 34, 52],
  e: [
    { p: '{n} dirige bem em linha reta. O problema é a rotatória: entrou e não consegue sair. É a décima primeira volta. O homem do quiosque já acena.', k: 'rot', ini: '🚗', des: '🏁', it: [['A saída do mercado', 'Larga, mas tem caminhão descarregando', 0.7, '{n} deu seta, respirou e saiu. Os dois gritaram, por motivos diferentes.', 'O caminhão andou junto. Mais uma volta. O homem do quiosque trouxe água.', 'c'], ['A saída da escola', 'Vazia agora, cheia daqui a três minutos', 0.6, 'Saiu com trinta segundos de folga. {n} riu até embaçar o vidro.', 'O sinal da escola tocou. Mais uma volta, com torcida.', 'p'], ['Mais uma volta, sem falar nada', 'Até {n} decidir', 0.8, 'Na volta seguinte, sem ninguém pedir, {n} ligou a seta.', 'Foram mais quatro. Você conhece cada paralelepípedo pelo nome.', 'm']],
      r: [] },
    { p: 'Com o carro parado, {n} conta por que quis aprender: quem dirigia sempre era outra pessoa, e agora a casa tem uma pessoa só.', o: [
      ['“Na próxima, o caminho você escolhe.”||-', 'm', null, '', 'a|c'],
      ['Treinar a rotatória até ficar chato', 'c', null, '', 'c'],
      ['“O exame é semana que vem.”', 'r', null, '', 'b']] }],
  f: {
    a: { t: '{n} deu onze voltas na mesma rotatória antes de conseguir sair. Na aula seguinte escolheu o caminho: a praia, a quarenta quilômetros. Você foi de passageir[o|a].', v: ['Já trocou de carro duas vezes. Mandou uma foto do painel: noventa mil quilômetros.', 'Dirige um ônibus escolar. A rotatória fica no caminho, e {ele|ela} dá uma volta a mais, a pedido das crianças.', 'Devolveu a carteira de motorista por conta própria, aos poucos: primeiro a noite, depois a chuva. Veio contar de táxi e corrigiu o motorista.'], q: 'Dei onze voltas numa rotatória com uma pessoa que não me apressou. Na décima segunda, eu saí. Saí da casa inteira.', l: 'um chaveiro em forma de carrinho', c: 'Já fiquei [preso|presa] numa rotatória por <onze~quarenta~duzentas~oito mil> voltas com {um aluno|uma aluna}. <O quiosque trouxe água.~O quiosque trouxe almoço.~Mudaram o nome da rotatória.~Tem uma estátua nossa no meio.>' },
    c: { t: 'Você e {n} treinaram a rotatória até ficar chato. No dia do exame, {ele|ela} entrou, saiu e bocejou.', v: ['Buzina para você toda vez que passa. Buzina pouco, com educação.', 'Ensinou a irmã, a vizinha e o padre. Todos na mesma rotatória.'], q: 'Me ensinaram uma coisa até ela perder a graça. Foi o maior presente. Medo não aguenta tédio.', l: 'uma carteira de motorista vencida' },
    b: { b: 0, t: '{n} fez o exame na semana seguinte e reprovou na rotatória. Marcou de novo com outra autoescola, do outro lado da cidade, onde não tem rotatória.' } } },

{ id: 'en_corrige', ic: '☝️', t: 'Com licença, está errado', ga: 'Uma criança de dez anos corrigiu você na frente de todos. E está certa.', no: 'instrutor_autoescola personal_trainer', q: ['a criança que corrigiu você', 9, 12],
  e: [
    { p: 'Você acabou de ensinar uma coisa. {n} levanta a mão: “com licença, está errado”. Você confere. Está mesmo.', o: [
      ['Agradecer e consertar na frente de todos', 'c', null, 'A sala descobriu que o mundo não acaba quando um adulto erra.'],
      ['Entregar o giz: “vem você”', 'm', null, '{n} explicou melhor que você, e com menos palavras.'],
      ['“Era só para ver se vocês estavam atentos.”', 'p', null, 'A turma riu. {n} não.']] },
    { p: 'Desde então, {n} confere tudo o que você diz, de caderninho na mão. A coordenação pergunta se {ele|ela} está incomodando.', o: [
      ['“Está. Tomara que não pare.”', 'm', null, '', 'a'],
      ['Combinar: um erro achado, um ponto', 'c', null, '', 'c'],
      ['Pedir para {n} deixar a conferência para o fim', 'r', null, '', 'b']] }],
  f: {
    a: { t: '{n}, de dez anos, corrigiu você e tinha razão. Perguntaram se estava incomodando. Você disse que sim, e que tomara que não parasse.', v: ['Corrigiu o cardápio antes de te cumprimentar. Faltava um acento.', 'Revisa bulas de remédio. Uma vírgula que {ele|ela} achou evitou um desastre, e saiu uma nota de duas linhas no jornal.', 'Trouxe o caderninho. Tinha quarenta e um erros seus, com data. Na última página, um só elogio, também conferido.'], q: 'Eu corrigia todo mundo e ninguém me aguentava. Aqui pediram para eu não parar.', l: 'um caderninho com quarenta e um erros', c: 'Tive {um aluno|uma aluna} de <dez~oito~cinco~um> anos que me corrigiu <uma vez~quarenta e uma vezes~duas mil vezes~antes de eu falar>, e <com razão~sempre com razão~eu já dava aula com medo>.' },
    c: { t: 'Você combinou com {n}: um erro achado, um ponto. Em novembro, {ele|ela} tinha dezessete pontos sobrando e você estudava em casa, com medo.', v: ['Ofereceu um dos pontos que sobraram. Você aceitou, e está usando.', 'Trabalha com segurança de sistemas: pagam para achar erro. “Foi aqui que eu descobri que isso tinha preço.”', 'Aposentou os dezessete pontos num quadrinho. Ainda acha que você errou de propósito em dois.'], q: 'Meu primeiro salário foi em pontos: um por erro. Fiquei ric{o|a}.', l: 'dezessete pontos num quadrinho' },
    b: { b: -1, w: 'a criança que guardou as correções', t: 'Você pediu para {n} guardar as correções para o fim da aula. No fim da aula, nunca dava tempo. O caderninho sumiu em maio.', v: ['Mencionou, educadamente, três coisas que você ensinou errado. Tinha guardado para o fim.'], q: 'Me pediram para deixar para o fim. Eu deixei. Chegou o fim, e eu trouxe a lista.', l: 'uma lista, em ordem alfabética' } } },

{ id: 'en_serie', ic: '🏋️', t: 'Só mais uma', ga: 'Terceira semana de janeiro. A sala esvaziou, e sobrou uma pessoa.', so: 'personal_trainer prof_dancinha instrutor_autoescola', q: ['{o último|a última} de janeiro', 30, 55],
  e: [
    { p: 'Em janeiro eram quarenta. Agora sobrou {n}, que não tem jeito para a coisa, se atrapalha com o próprio cadarço e nunca falta.', o: [
      ['Montar um treino para {n}, do tamanho {dele|dela}', 'c', null, 'Você jogou fora o plano pronto. O novo começava por amarrar o cadarço sentad{o|a}.'],
      ['Contar as repetições em voz alta, errando para menos', 'm', null, '“Oito, nove, nove, nove…” {n} percebeu no terceiro nove e não disse nada.'],
      ['Seguir o plano: quem fica acompanha', 'r', null, '{n} fez tudo, na metade do ritmo, sem parar nenhuma vez.']] },
    { p: '{n} confessa a meta: subir a escadaria do bairro, 214 degraus, sem parar. Para quê, não conta.', o: [
      ['Marcar a data e subir junto', 'm', null, '', 'a'],
      ['Dividir em degraus por semana', 'c', null, '', 'c'],
      ['Sugerir uma meta mais realista', 'p', null, '', 'b']] }],
  f: {
    a: { t: 'Você subiu com {n} os 214 degraus da escadaria do bairro, sem parar. Lá em cima {ele|ela} contou o motivo: a irmã mora no último degrau e fazia seis anos que não recebia visita.', v: ['Sobe todo domingo. A irmã reclama que agora não tem mais sossego.', 'Montou um grupo de caminhada só para quem é ruim nisso. São sessenta pessoas. O lema é “nove, nove, nove”.', 'Desceu os 214 degraus de elevador: a prefeitura finalmente instalou, depois de {ele|ela} pedir por onze anos.'], q: 'São 214 degraus. Eu parei de contar no meio porque tinha alguém contando errado do meu lado.', l: 'um cadarço bem amarrado', c: 'Subi com {um aluno|uma aluna} uma escadaria de <214~700~3 mil~40 mil> degraus <sem parar~cantando~de costas~carregando {o aluno|a aluna}, a mochila e a irmã>.' },
    c: { t: 'Você dividiu os 214 degraus em nove semanas. Na nona, {n} chegou lá em cima e continuou andando, porque não sabia como parava.', v: ['Correu uma prova de cinco quilômetros. Chegou em antepenúltimo e emoldurou o número.', 'Trabalha com reabilitação e divide tudo em pedaços. Contou que tem gente que leva nove semanas para levantar da cadeira, e levanta.'], q: 'Me ensinaram a dividir uma escada. Dividi também uma dívida, um luto e uma casa.', l: 'um número de corrida emoldurado' },
    b: { b: 0, t: 'Você sugeriu a {n} uma meta mais realista. {Ele|Ela} agradeceu, pagou o mês e subiu a escadaria sem você. Mandou uma foto lá de cima, de costas.' } } }
]);
})();
