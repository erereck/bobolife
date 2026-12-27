/* BoboLife — Adolescência: os arcos da turma e as primeiras vezes (textos; motor em adolescencia.js)
   Arco: t1/x1/op1 abertura · mei linha do ano do meio · t2/x2/op2 o fim (op2 pode variar pelo caminho r escolhido na abertura)
   fim[k]: r resultado · d efeitos · pj piada interna (sintagma nominal) · ob objeto para a lata · lb "alguém lembrou {lb}" (de/da/do...)
           ec eco décadas depois, em/ex janela em anos · ecok condição · ef efeito do eco · me momento marcante · f ajuste de estado
   Moldes de texto: ver tx em adolescencia.js. {a} {b} {c} são amigos de verdade, da turma. {na} = anos desde o fim, por extenso. */
'use strict';
(function () {
const B = window.B;
const IG = B && B.sys && B.sys.adolescencia;
if (!IG) return;
const AM = B.sys.amizades;
const arco = IG.arco, pv = IG.pv;
const flag = k => B.flag(k);
const limpa = (v, n) => String(v || '').replace(/[<>"“”{}|]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const dura = () => ({ du: B.G.me.age >= 16 ? 1 : B.rand(1, 2) });

// ======================================================================
// 1. A BANDA QUE SÓ ENSAIOU O NOME
// ======================================================================
const nomeia = bn => ({ t: `“${bn}”`, k: 'n', r: 'Ganhou “{bn}”. {b} já desenhou o logotipo em três cadernos. Música, nenhuma.', d: { t: 2, hap: 3 }, pede: () => ({ bn }) });
arco('banda', {
  ic: '🎸', n: 'A banda que só ensaiou o nome', min: 13, cond: G => !flag('k_banda'),
  cast: (G, c) => Object.assign(c, dura()),
  t1: 'O nome da banda', x1: '{a} tem um violão de quatro cordas, {b} tem um balde e {c} tem opinião. Faz um mês que a banda se reúne {nlu} e só discute o nome. Hoje tem votação.',
  op1: [nomeia('Último Aviso'), nomeia('Avisa Minha Mãe'), nomeia('Sem Refrão'),
    { t: 'Escrever outro nome', k: 'n', r: 'Sua ideia ganhou: “{bn}”. {b} já desenhou o logotipo em três cadernos. Música, nenhuma.', d: { t: 2, hap: 4 },
      pede: async () => ({ bn: limpa(await B.ui.ask('O nome da banda', 'Vai para o balde, para o caderno e, um dia, para o cartaz.', '', { icon: '🎸', max: 26, placeholder: 'Nome da banda', ok: 'Batizar' }), 26) || 'Depois a Gente Vê' }) }],
  mei: ['A banda “{bn}” fez um ano. Repertório: nenhuma música. Camisetas: {n}.', 'Primeiro ensaio com instrumentos. A banda “{bn}” discutiu a ordem dos nomes no cartaz até escurecer.'],
  t2: 'Show de talentos', x2: '{c} inscreveu “{bn}” no show de talentos sem avisar. Faltam nove dias e a banda continua sem música.',
  op2: [{ t: 'Subir e tocar a única parte que vocês sabem', k: 'palco' }, { t: 'Subir só para dizer o nome', k: 'nome' }, { t: 'Cancelar e voltar a discutir o nome', k: 'fim' }],
  fim: {
    palco: { r: 'Vocês afinaram os instrumentos por quatro minutos. A plateia achou que era a música e aplaudiu de pé. Ninguém contou a verdade.', d: { hap: 7, t: 4, pop: 5 }, pj: 'a plateia aplaudindo a afinação de “{bn}”', ob: 'a palheta do único show de “{bn}”', lb: 'da noite em que a plateia aplaudiu vocês afinando o violão', me: 'Único show da banda “{bn}”',
      ec: 'No corredor do arroz tocou uma música que começa com alguém afinando o violão. Você parou e esperou o resto. Era só isso. Mandou pra turma: “roubaram a nossa”.' },
    nome: { r: '{a} foi ao microfone, disse que vocês eram “{bn}”, agradeceu e saiu do palco. O resto da banda foi atrás. Terceiro lugar.', d: { hap: 6, t: 3, pop: 3 }, pj: 'o terceiro lugar sem tocar uma nota', ob: 'a medalha de terceiro lugar de “{bn}”', lb: 'do terceiro lugar da banda “{bn}”, que nunca tocou uma nota', me: 'Terceiro lugar com a banda “{bn}”',
      ec: 'Passou na rua alguém de uns 15 anos com uma camiseta escrito “{bn}”. É outra banda. Eles têm música. A turma passou a noite discutindo se processa.' },
    fim: { r: 'Vocês cancelaram. Na mesma tarde, {b} propôs trocar de nome. A banda acabou ali, por unanimidade: foi a única vez que concordaram em alguma coisa.', d: { hap: 2, t: 2 }, pj: 'a banda que acabou por unanimidade', ob: 'a lista de 41 nomes de banda, com “{bn}” sublinhado', lb: 'da lista de nomes da banda, que chegou a 41', me: 'Fim da banda “{bn}”, por unanimidade',
      ec: '{b} mandou mensagem às duas da manhã com um nome melhor pra banda. A banda acabou faz {na} anos. O nome era bom.' }
  }
});

// ======================================================================
// 2. O JORNAL QUE DESCOBRIU ALGUMA COISA
// ======================================================================
arco('jornal', {
  ic: '🗞️', n: 'O jornal da escola', min: 13, esc: 1, cast: (G, c) => Object.assign(c, dura()),
  h1: 'O jornal da escola', t1: 'Falta a manchete', x1: 'O jornal da escola tem quatro páginas e nenhum leitor. {a} entrou por causa do ventilador da sala, levou a turma, e agora a professora quer uma matéria de verdade.',
  op1: [
    { t: 'O pão da cantina, que anda sumindo', k: 'pao', r: 'Vocês passaram uma semana do outro lado da rua, contando pão com um binóculo de brinquedo. {b} anotou tudo. Entram duzentos por dia.', d: { int: 2, t: 2 } },
    { t: 'O barulho no laboratório depois das seis', k: 'lab', r: 'Vocês esperaram escurecer. Às seis e dez, uma luz acendeu no laboratório. {c} disse que era o vento. Vento não acende luz.', d: { hap: 2, t: 2 } },
    { t: 'A faxineira, que ninguém nunca entrevistou', k: 'dip', r: 'Ela se chama Célia, está ali há dezenove anos e sabe o apelido de todo mundo. No fim, perguntou se podia ler o jornal antes de sair. Leu devagar.', d: { karma: 2, t: 2 } }
  ],
  mei: ['O jornal da escola já tem onze leitores. Três são da família {de a}.', 'Fechamento do jornal da escola: {b} escreveu “exclusivo” em todas as matérias, inclusive na do cardápio.'],
  h2: 'A matéria do jornal da escola', t2: 'A matéria', x2: {
    pao: 'Vocês acharam a nota: a escola paga trezentos pães por dia. Chegam duzentos. A assinatura é do vice-diretor, que ontem elogiou o jornal na frente de todo mundo.',
    lab: 'A luz é do vigia. Ele mora no laboratório faz dois anos, com um fogareiro, um rádio e um gato chamado Átomo. Fez café pra vocês e pediu uma coisa só: que não virasse notícia.',
    dip: 'Célia estudou naquela mesma escola e saiu faltando uma prova. Uma. Faz dezenove anos que limpa a sala onde ia fazer. Contou isso rindo.'
  },
  op2: {
    pao: [{ t: 'Publicar tudo, com a assinatura', k: 'pub' }, { t: 'Publicar só os números', k: 'num' }, { t: 'Levar a nota pra diretora', k: 'gav' }],
    lab: [{ t: 'Não escrever uma linha', k: 'cala' }, { t: 'Escrever que o laboratório é assombrado', k: 'fant' }, { t: 'Contar pra professora do jornal', k: 'prof' }],
    dip: [{ t: 'Estudar com ela {nlu}', k: 'est' }, { t: 'Pôr a história na primeira página', k: 'capa' }, { t: 'Pedir pra diretora marcar a prova', k: 'marc' }]
  },
  fim: {
    pub: { r: 'A edição acabou em vinte minutos. Na segunda, o vice-diretor pediu transferência. Na terça chegaram trezentos pães, ainda quentes. {a} comeu chorando.', d: { hap: 7, int: 2, pop: 8, t: 4 }, pj: 'os cem pães que faltavam', ob: 'a nota dos trezentos pães', lb: 'do jornal que fez aparecer cem pães', me: 'A matéria dos pães no jornal da escola',
      ec: 'Saiu uma reportagem grande sobre merenda desviada. No pé da página, a repórter contava que começou a ler jornal por causa de um da escola, sobre pão. Você leu três vezes e mandou pra turma.' },
    num: { r: '“Duzentos não é trezentos.” Só isso, e o desenho de um pão pela metade. Os pães voltaram na semana seguinte. O vice-diretor também, sorrindo.', d: { hap: 5, int: 2, pop: 4, t: 3 }, pj: 'o desenho do pão pela metade', ob: 'o desenho do pão pela metade', lb: 'do pão pela metade na capa do jornal', me: 'A capa do pão pela metade',
      ec: 'O vice-diretor dos pães virou nome de rua. A turma foi conhecer a placa. {a} deixou um pãozinho embaixo. Meio.' },
    gav: { r: 'A diretora agradeceu, guardou a nota numa gaveta e trancou. No mês seguinte, o jornal acabou por falta de verba. Faltava verba para quatro folhas de papel.', c: '', d: { hap: -3, int: 2, t: 3 }, pj: 'a verba para quatro folhas', ob: 'o último jornal da escola, com a página 3 em branco', lb: 'da gaveta da diretora', me: 'O último número do jornal da escola',
      ec: 'Esvaziaram a sua escola antiga para uma reforma. Numa gaveta trancada estava a nota dos pães. Saiu no jornal da cidade, com {na} anos de atraso e o nome da turma no último parágrafo.' },
    cala: { r: 'O jornal saiu com uma receita de bolo no lugar. Toda sexta, um de vocês levava uma marmita. O gato engordou primeiro.', d: { karma: 5, hap: 4, t: 4 }, pj: 'a receita de bolo na capa', ob: 'um bilhete do vigia, assinado com a pata do gato', lb: 'das marmitas de sexta no laboratório', me: 'As marmitas de sexta para o vigia',
      ec: 'Um senhor parou você na rua e disse o seu nome inteiro. Era o vigia do laboratório. Tem casa, neta e um gato. O gato se chama Átomo Terceiro.' },
    fant: { r: 'A matéria dizia que o laboratório era assombrado por um químico. Ninguém mais chegou perto depois das seis. O vigia dormiu em paz por mais quatro anos.', d: { hap: 6, karma: 3, pop: 4, t: 3 }, pj: 'o fantasma do químico', ob: 'o retrato falado do fantasma do laboratório', lb: 'do fantasma que vocês inventaram para o laboratório', me: 'O fantasma do laboratório saiu no jornal',
      ec: 'Um programa de mistérios foi à sua escola antiga atrás do fantasma do laboratório. Três ex-alunos juraram ter visto. A turma assistiu junta, cada um na sua casa, sem dizer uma palavra.' },
    prof: { r: 'A professora fechou o caderno e disse que ia resolver. Resolveu: arrumou um quarto nos fundos da casa da mãe dela. Só contou em dezembro. Até lá, foi o pior semestre da vida {de c}.', d: { karma: 4, hap: 2, t: 2 }, pj: 'o gato Átomo', ob: 'uma foto borrada do gato Átomo', lb: 'do semestre em que vocês acharam que tinham estragado a vida do vigia', me: 'O vigia do laboratório ganhou um quarto',
      ec: 'Você encontrou numa fila a professora do jornal. Ela lembrou do vigia antes de lembrar o seu nome. “Vocês fizeram certo”, disse. Demorou {na} anos para alguém falar.', ex: 35 },
    est: { r: 'Foram nove semanas de fração. {a} explicava errado e ela corrigia. Passou com oito. No dia seguinte, limpou a sala e sentou um minuto na primeira carteira.', d: { karma: 6, int: 2, hap: 6, t: 4 }, pj: 'as frações da Célia', ob: 'uma folha de frações com a letra da Célia', lb: 'da Célia tirando oito em fração', me: 'Célia passou na prova que faltava',
      ec: 'O jornal do bairro deu a formatura de uma turma de professores. A oradora, a mais velha da sala, agradeceu a “um bando de adolescentes que não sabia fração”. Era a Célia.', ex: 28 },
    capa: { r: 'Primeira página, com foto. Todo mundo leu, e a prova foi marcada em dois dias. Célia passou. Nunca mais deu bom-dia pra vocês: tinha contado em segredo.', c: '', d: { int: 2, hap: -2, pop: 5, t: 2 }, pj: 'a primeira página', ob: 'a primeira página com a foto da Célia', lb: 'da primeira página que a Célia não perdoou', me: 'A primeira página da Célia',
      ec: 'Uma senhora sentou do seu lado no ônibus. Três pontos depois, disse: “Eu guardei aquela página.” Era a Célia. Desceu no ponto seguinte. Levou {na} anos.', ex: 35 },
    marc: { r: 'A diretora disse que não havia previsão. {b} voltou lá todo dia, às dez e cinco, com um bom-dia e a mesma pergunta. Na sexta semana marcaram a prova, para {b} parar de ir.', d: { karma: 4, hap: 5, t: 3 }, pj: 'o bom-dia das dez e cinco', ob: 'o papel com a data da prova da Célia', lb: 'do bom-dia das dez e cinco, que venceu a diretora', me: 'A prova da Célia foi marcada',
      ec: 'Um papel seu ficou três meses parado num balcão. {b} disse que resolvia. Foi lá todo dia, às dez e cinco. Levou nove dias. Está melhorando.' }
  }
});

// ======================================================================
// 3. A CHAPA 3
// ======================================================================
const venceu = r => ({ pap: 'ganp', rec: 'ganr', rel: 'gang' })[r] || 'ganp';
const disputa = p => (G, c) => (B.chance(B.clamp(p + (B.trait('carismatico') ? 0.2 : 0) - (B.trait('timido') ? 0.1 : 0) + ((G.edu.pop ?? 50) - 50) / 250, 0.15, 0.85)) ? venceu(c.rt) : 'um');
arco('chapa', {
  ic: '🗳️', n: 'A Chapa 3', min: 13, esc: 1, cond: G => !flag('k_gremio') && !flag('gremio') && !(G.es && (G.es.gremio || G.es.cand != null)),
  cast: (G, c) => Object.assign(c, { du: 1 }),
  h1: 'A campanha do {gr}', t1: 'Chapa 3', x1: 'Eleição do {gr}. {a} leu que quem é da chapa sai mais cedo da aula de sexta. Em dez minutos, a turma era a Chapa 3. Falta uma promessa.',
  op1: [
    { t: 'Papel higiênico no banheiro do segundo andar', k: 'pap', r: 'O banheiro do segundo andar está sem papel desde antes de vocês entrarem na escola. O cartaz da chapa foi escrito em papel higiênico. Sumiu em uma hora.', d: { hap: 3, t: 2 } },
    { t: 'Recreio de meia hora', k: 'rec', r: 'A diretora leu o cartaz, riu alto e pediu uma cópia.', d: { hap: 3, t: 2 } },
    { t: 'Consertar o relógio do pátio', k: 'rel', r: 'O relógio do pátio marca dez e dez faz seis anos. Um professor pediu em voz baixa para deixarem assim. Ele usa.', d: { hap: 3, t: 2 } }
  ],
  h2: 'A eleição do {gr}', t2: 'Dia de votação', x2: 'As pesquisas dão empate. Foram feitas por {b}, no ônibus. Dá tempo de uma última coisa.',
  op2: [{ t: 'Subir num banco e discursar', k: disputa(0.45) }, { t: 'Passar nas salas e só ouvir', k: disputa(0.55) }, { t: 'Deixar {c} falar', k: 'emp' }],
  fim: {
    ganp: { r: 'Vocês ganharam por onze votos. Chegaram vinte e quatro rolos. Sumiram até quinta. O mandato foi uma escala de guarda na porta do banheiro.', d: { hap: 7, pop: 8, t: 4 }, pj: 'a escala de guarda do papel higiênico', ob: 'o último rolo do mandato', lb: 'do mandato na porta do banheiro', me: 'A Chapa 3 ganhou a eleição', f: G => { if (G.es) G.es.gremio = { y: G.year, c: 'presidente' }; },
      ec: 'No banheiro de um restaurante caro, faltava papel. {a} levantou a mão pro garçom: “Boa noite. Chapa 3.” Ele não entendeu nada e trouxe quatro rolos.' },
    ganr: { r: 'Vocês ganharam por onze votos. O recreio passou pra meia hora. A aula de sexta passou a acabar meia hora mais tarde. A Chapa 3 andou uma semana de capuz.', d: { hap: 4, pop: 2, t: 4 }, pj: 'a meia hora da Chapa 3', ob: 'o crachá da Chapa 3', lb: 'da semana em que a Chapa 3 andou de capuz', me: 'A Chapa 3 ganhou a eleição', f: G => { if (G.es) G.es.gremio = { y: G.year, c: 'presidente' }; },
      ec: 'Prometeram que a reunião de condomínio ia ganhar meia hora de debate. Você votou contra com as duas mãos. Ninguém sabia que era trauma de mandato.' },
    gang: { r: 'Vocês ganharam por onze votos. O relógio voltou a andar numa segunda, adiantado, e a escola inteira passou a sair seis minutos antes. Ninguém avisou a diretora.', d: { hap: 8, pop: 9, t: 4 }, pj: 'os seis minutos do relógio', ob: 'o ponteiro velho do relógio do pátio', lb: 'dos seis minutos que vocês deram para a escola', me: 'A Chapa 3 consertou o relógio do pátio', f: G => { if (G.es) G.es.gremio = { y: G.year, c: 'presidente' }; },
      ec: 'Você passou na frente da escola antiga. O relógio do pátio continua seis minutos adiantado. Uma criança saiu correndo pelo portão, feliz, sem saber a quem agradecer.' },
    um: { r: 'A chapa perdeu por um voto. Um. No ônibus, vocês refizeram a conta três vezes. Alguém da turma votou na outra chapa. Ninguém olhou para ninguém.', c: '', d: { hap: -3, t: 1, pop: 1 }, pj: 'o voto que faltou', ob: 'a cédula que sobrou da eleição', lb: 'do voto que faltou, e todo mundo parou de mastigar', me: 'A Chapa 3 perdeu por um voto',
      f: (G, c) => { const p = B.pick([c.a, c.b, c.c]); IG.st(G).tr = p.id; },
      ec: 'A turma votou onde ia ser o churrasco. Deu empate, com um voto a mais que gente. Alguém riu. Faz {na} anos que ninguém pergunta quem foi.', ecok: G => !IG.st(G).trv },
    emp: { r: '{c} subiu no banco, disse “é isso” e desceu. Deu empate. A diretora decidiu na moeda. A moeda era dela, e o sobrinho dela era da outra chapa.', c: '', d: { hap: 1, t: 3, pop: 3 }, pj: 'a moeda da diretora', ob: 'uma moeda com duas caras', lb: 'da moeda da diretora', me: 'A Chapa 3 perdeu na moeda',
      ec: 'Decidiram no cara ou coroa quem pagava o jantar da turma. {c} pediu para ver os dois lados da moeda. Faz {na} anos, e a regra continua.' }
  }
});

// ======================================================================
// 4. A RIFA DA VIAGEM
// ======================================================================
arco('rifa', {
  ic: '🎟️', n: 'A rifa da viagem', min: 15, max: 16, esc: 1, cond: G => G.evDone.rz_t_rifa_formatura == null,
  cast: (G, c) => Object.assign(c, { du: 1, v: B.fmt(B.price(900)) }),
  h1: 'A rifa da viagem', t1: 'Rifa', x1: 'A viagem de formatura custa {v} por cabeça, e ninguém da turma tem isso. {a} resolveu com uma palavra: rifa. Falta o prêmio.',
  op1: [
    { t: 'Um liquidificador, na caixa', k: 'liq', r: 'Foi a avó {de b} que deu. Estava na caixa porque veio sem tampa. Vocês venderam oitenta números sem tocar no assunto da tampa.', d: { t: 2, hap: 2 } },
    { t: 'Uma leitoa chamada Fortuna', k: 'leit', r: 'A leitoa passou a semana {nlu}, de laço no pescoço. Venderam tudo. Metade comprou para ganhar, metade para salvar.', d: { t: 3, hap: 4 } },
    { t: 'Um ano de pão de graça', k: 'pao', r: 'A padaria ainda não sabe. {c} ficou de avisar.', d: { t: 2, hap: 3 } }
  ],
  h2: 'A viagem de formatura', t2: 'Falta um lugar', x2: {
    liq: 'O liquidificador saiu pra diretora. Ela quer saber da tampa. A tampa custou mais que o liquidificador, e agora o dinheiro dá para {n1} lugares no ônibus. Vocês são {n}.',
    leit: 'Fortuna saiu pro dono do açougue. Vocês compraram a leitoa de volta no mesmo dia, com o dinheiro da viagem. Sobrou para {n1} lugares no ônibus. Vocês são {n}.',
    pao: 'A padaria descobriu pelo ganhador. Vocês pagaram um ano de pão. Sobrou para {n1} lugares no ônibus. Vocês são {n}.'
  },
  op2: [{ t: 'Trocar por um lugar em que caiba todo mundo', k: 'perto' }, { t: 'Ir assim mesmo e dividir os lugares', k: 'aperto' }, { t: 'Sortear quem fica', k: 'sort' }],
  fim: {
    perto: { r: 'Um balneário a quarenta minutos de casa, fechado para reforma. Choveu três dias. Vocês jogaram dominó com o vigia, embaixo de um toldo. Ninguém consegue contar essa viagem até o fim sem rir.', d: { hap: 8, t: 6 }, pj: 'o balneário fechado para reforma', ob: 'a peça de dominó que sumiu no balneário', lb: 'do balneário fechado para reforma', me: 'Viagem de formatura num balneário fechado',
      ec: 'O balneário reabriu, com toboágua e fila. A turma foi conhecer. Choveu. Acharam um toldo e ninguém entrou na água.' },
    aperto: { r: 'Nove horas de estrada, um lugar a menos. {b} foi no corredor, {b:sentado|sentada} no isopor. Na volta, brigaram pelo isopor.', d: { hap: 8, t: 5, b: 3 }, pj: 'o lugar no isopor', ob: 'a tampa do isopor, com todas as assinaturas', lb: 'das nove horas de isopor', me: 'Viagem de formatura, um lugar a menos',
      ec: 'Compraram cadeiras novas para o churrasco da turma. {b} chegou, olhou as cadeiras, foi até a cozinha e voltou com o isopor.' },
    sort: { r: 'Saiu {b}. Vocês mandaram uma foto por hora, até alguém perceber que era pior. Na volta trouxeram um pote de areia. {b} guardou. Não agradeceu.', c: '', d: { hap: 2, b: -8 }, pj: 'o pote de areia', ob: 'uma colher da areia do pote {de b}', lb: 'do pote de areia {de b}', me: 'Viagem de formatura sem {b}',
      ec: '{b} finalmente conheceu aquela praia, {na} anos depois, com a turma. Levou o pote, devolveu a areia ao mar e disse: “Agora estamos quites.”', ed: { hap: 5, b: 12, t: 2 } }
  }
});

// ======================================================================
// 5. O SEGREDO DE UMA PESSOA DA TURMA
// ======================================================================
const SEG = { ler: 'não lê direito, porque as letras trocam de lugar. Sabe o cardápio da lanchonete de cor, de tanto ouvir os outros pedirem', casa: 'a família perdeu a casa em março, e eles dormem nos fundos da loja do tio, entre caixas de sapato', avo: 'passa as noites cuidando do avô, que esqueceu que a casa é dele. É por isso que dorme na aula' };
arco('segredo', {
  ic: '🤐', n: 'O segredo {de a}', min: 13, cast: (G, c) => Object.assign(c, dura(), { sg: B.pick(Object.keys(SEG)) }),
  h1: 'O segredo {de a}', t1: 'Só você sabe', x1: (G, c) => `Você voltou {plu} para buscar o casaco. {a} ainda estava lá e, sem querer, contou uma coisa que a turma não sabe: ${SEG[c.sg]}. Pediu para você não contar.`,
  op1: [
    { t: 'Guardar e ajudar sem alarde', k: 'g', d: { a: 8, karma: 2 }, r: (G, c) => ({
      ler: 'Vocês passaram a estudar por telefone. Você lê tudo em voz alta e diz que é para decorar melhor. {a} diz que também.',
      casa: 'Você começou a aparecer com lanche a mais, reclamando que lá em casa sempre exageram. Lá em casa foram informados depois.',
      avo: 'Toda terça você joga dama com o avô {de a}, e {a} dorme no sofá. O avô ganha sempre. Ele inventa regras.' })[c.sg] },
    { t: 'Contar pra turma, com jeito', k: 't', d: { a: -10, t: 1 }, r: 'Ninguém fez piada. {b} começou a chorar antes do fim, e foi pelo choro {de b} que {a} descobriu que você tinha contado.' },
    { t: 'Falar com um adulto de confiança', k: 'ad', d: { a: -3, karma: 3 }, r: (G, c) => ({
      ler: 'A professora de português arrumou uma hora por semana, sem explicar o motivo a ninguém. {a} desconfia de você. Vai às aulas.',
      casa: 'Dois telefonemas e apareceu um quarto emprestado. {a} desconfia de você. Dormiu doze horas seguidas.',
      avo: 'Arrumaram uma vizinha que fica duas noites por semana. {a} desconfia de você. Parou de dormir na aula.' })[c.sg] }
  ],
  mei: ['{a} faltou {nlu} de novo. {b} perguntou por quê, olhando pra você. Você ficou muito {interessado|interessada} num poste.'],
  h2: 'O sumiço {de a}', t2: 'A cadeira vazia', x2: {
    g: 'Era dia de todo mundo, e {a} não apareceu outra vez. {b} disse que quem não faz questão devia sair do grupo. A turma olhou pra você.',
    ad: 'Era dia de todo mundo, e {a} não apareceu outra vez. {b} disse que quem não faz questão devia sair do grupo. A turma olhou pra você.',
    t: '{a} não aparece {nlu} faz dois meses. Depois que a turma ficou sabendo, foi vindo cada vez menos. Hoje passou do outro lado da rua e não olhou.'
  },
  op2: {
    g: [{ t: 'Dizer “tem motivo” e mais nada', k: 'cala' }, { t: 'Contar ali, na hora', k: 'conta' }, { t: 'Levar todo mundo até a porta {de a}', k: (G, c) => ({ ler: 'bler', casa: 'bcasa', avo: 'bavo' })[c.sg] }],
    ad: [{ t: 'Dizer “tem motivo” e mais nada', k: 'cala' }, { t: 'Contar ali, na hora', k: 'conta' }, { t: 'Levar todo mundo até a porta {de a}', k: (G, c) => ({ ler: 'bler', casa: 'bcasa', avo: 'bavo' })[c.sg] }],
    t: [{ t: 'Atravessar a rua', k: 'rua' }, { t: 'Usar {cod}', k: 'cod' }, { t: 'Esperar {a} voltar', k: 'esper' }]
  },
  fim: {
    cala: { r: 'Você disse “tem motivo” e aguentou os olhares até alguém mudar de assunto. No dia seguinte havia um chocolate na sua mochila, sem bilhete.', d: { a: 12, karma: 3, hap: 3 }, pj: 'o “tem motivo”', ob: 'a embalagem de um chocolate sem bilhete', lb: 'do dia do “tem motivo”', me: 'Guardou o segredo {de a}',
      ec: 'Você passava por uma fase ruim e não queria explicar. Perguntaram na mesa. {a} respondeu por você: “Tem motivo.” E passou o arroz.', ed: { hap: 6, a: 5 } },
    conta: { r: 'Ficou um silêncio. {b} foi até a casa {de a} pedir desculpa e só voltou de noite. Com {b}, {a} voltou a falar em três dias. Com você, em três meses.', c: '', d: { a: -12, b: 4, hap: -3 }, pj: 'os três meses {de a}', ob: 'um bilhete dobrado que diz “desculpa”', lb: 'dos três meses em que {a} não falou com você', me: 'Contou o segredo {de a}',
      ec: '{a} contou uma novidade para a mesa inteira, olhando pra você: “Assim eu economizo tempo.” Faz {na} anos. Todo mundo riu. Você riu por último.' },
    bler: { r: '{a} abriu a porta, olhou a turma na calçada e não teve como mentir. Foi com vocês até a lanchonete e leu o cardápio em voz alta, errando. Levou seis minutos. Ninguém pediu antes do fim.', d: { a: 10, t: 5, karma: 3, hap: 5 }, pj: 'os seis minutos do cardápio', ob: 'um cardápio engordurado', lb: 'dos seis minutos do cardápio', me: '{a} leu o cardápio inteiro',
      ec: 'No jantar da turma, {a} pegou o cardápio e leu tudo em voz alta, da entrada à sobremesa, com vozes. O garçom esperou. Vocês também.' },
    bcasa: { r: '{a} abriu a porta da loja, olhou a turma na calçada e não teve como mentir. Vocês jantaram {t:sentados|sentadas} em caixas de sapato. {b} disse que foi a melhor mesa da vida, e falou sério.', d: { a: 10, t: 5, karma: 3, hap: 5 }, pj: 'a mesa de caixa de sapato', ob: 'uma tampa de caixa de sapato, número 38', lb: 'do jantar nas caixas de sapato', me: 'Jantar nos fundos da loja de sapatos',
      ec: '{a} se mudou para uma casa própria e mandou a foto da sala: uma mesa nova e, em volta, {n} caixas de sapato.' },
    bavo: { r: '{a} abriu a porta, olhou a turma na calçada e não teve como mentir. O avô perguntou quem era. “Minha turma.” Ele mandou entrar e ganhou de todo mundo na dama.', d: { a: 10, t: 5, karma: 3, hap: 5 }, pj: 'as regras de dama do avô {de a}', ob: 'uma peça do jogo de dama do avô {de a}', lb: 'do avô {de a}, que nunca perdeu uma partida de dama', me: 'Tarde de dama com o avô {de a}',
      ec: '{a} anda com um tabuleiro de dama no carro. Quem é da turma conhece as regras. Quem não é perde e não entende.' },
    rua: { r: 'Você atravessou. {a} disse que não estava com raiva, e {ea:os dois|as duas} ficaram olhando uma vitrine de parafuso por dez minutos. Na segunda-feira, {ele a} voltou.', d: { a: 14, t: 2, hap: 3 }, pj: 'a vitrine de parafuso', ob: 'um parafuso', lb: 'da vitrine de parafuso, e só você e {a} entenderam', me: '{a} voltou para a turma',
      ec: 'Você e {a} passaram por uma loja de ferragens e pararam, sem combinar. O vendedor perguntou se podia ajudar. “Já ajudou”, disse {a}.' },
    cod: { r: 'Você usou {cod}. Passaram onze minutos. {a} apareceu na esquina de chinelo, com cara de quem ainda estava decidindo, e sentou no lugar de sempre.', d: { a: 14, t: 3, hap: 4 }, pj: 'os onze minutos', ob: 'um pé de chinelo', lb: 'dos onze minutos até {a} aparecer de chinelo', me: '{a} voltou para a turma',
      ec: 'Numa noite ruim, quem usou {cod} foi {a}. Você chegou em onze minutos. Morava a meia hora dali.', ecok: (G, c) => !IG.euLonge(G) && !IG.longe(c.a), ed: { hap: 4, karma: 2, a: 8 } },
    esper: { r: '{a} não voltou naquele ano. Cumprimenta de longe. No aniversário {dele a}, a turma deixou um bolo na porta, tocou a campainha e correu. O prato nunca voltou.', c: '', d: { a: -6, hap: -3 }, pj: 'o prato que não voltou', ob: 'a vela do bolo que vocês deixaram na porta {de a}', lb: 'do bolo deixado na porta', me: 'Um bolo na porta {de a}',
      ec: 'Chegou uma caixa pelo correio. Dentro, um prato de bolo, lavado, e um bilhete {de a}: “Demorei.”', em: 12, ed: { hap: 7, a: 20 } }
  }
});

// ======================================================================
// 6. A BRIGA BOBA QUE DUROU UM ANO
// ======================================================================
arco('briga', {
  ic: '🐈', n: 'A briga do gato', min: 13, cast: (G, c) => Object.assign(c, { du: 2 }, G.me.age >= 16 ? { du: 1 } : {}),
  h1: 'A briga pela cor do gato', t1: 'O gato', x1: '{a} e {b} não se falam desde terça. {a} disse que o gato {dlu} é marrom. {b} disse que é cinza. Você viu o gato.',
  op1: [
    { t: 'Marrom', k: 'm', r: '{b} escreveu o seu nome num papel e guardou. Não disse para quê.', d: { a: 5, b: -5 } },
    { t: 'Cinza', k: 'c', r: '{a} disse que esperava isso de qualquer pessoa, menos de você.', d: { a: -5, b: 5 } },
    { t: 'Que gato?', k: 'q', r: '{ab:Os dois|As duas} pararam de falar com você também. Por um minuto, estiveram de acordo.', d: { a: -3, b: -3 } }
  ],
  mei: ['Oito meses de briga do gato. {a} e {b} se sentam em pontas opostas {dlu} e mandam recado por você. Um dos recados foi “passa o sal”. Não tinha sal.', 'Briga do gato, oitavo mês. {a} levou uma amostra de tinta marrom. {b} levou uma foto do gato, em preto e branco.'],
  h2: 'O gato da briga voltou', t2: 'O gato voltou', x2: 'Faz tempo que {a} e {b} não se falam. Hoje cedo o gato apareceu {nlu}, molhado, e sentou no meio {ab:dos dois|das duas}.',
  op2: [{ t: 'Chamar {ab:os dois|as duas} para ver de perto', k: 'list' }, { t: 'Arrumar uma toalha pro gato', k: 'bran' }, { t: 'Não se meter', k: 'frio' }],
  fim: {
    list: { r: 'De perto, o gato é listrado. Marrom e cinza. {a} disse “tá vendo?”. {b} disse “tá vendo?”. Foram embora {ab:juntos|juntas}, discutindo o nome do gato.', d: { a: 5, b: 5, t: 3, hap: 6 }, pj: 'o gato marrom e cinza', ob: 'um pelo do gato, colado com fita', lb: 'do gato marrom e cinza', me: 'O gato era listrado',
      ec: '{a} pintou a sala e mandou foto. {b} respondeu: “Bonito esse cinza.” A turma ficou acordada até tarde.' },
    bran: { r: 'Seco, o gato é branco. Tinha muita poeira de obra em cima dele. {ab:Os dois|As duas} olharam pra você como se a culpa fosse sua.', d: { a: 4, b: 4, t: 3, hap: 6 }, pj: 'o gato branco', ob: 'a toalha do gato', lb: 'do gato que era branco', me: 'O gato era branco',
      ec: 'No meio de uma discussão séria, daquelas de família, alguém da turma perguntou baixinho: “Já secaram o gato?” A discussão acabou ali.' },
    frio: { r: 'O gato foi embora. No dia seguinte {a} guardou o lugar {de b}, {b} sentou, e foi assim. Nunca pediram desculpa. Nunca explicaram.', d: { a: 3, b: 3, t: 2, hap: 3 }, pj: 'a briga do gato, sem explicação conhecida', ob: 'a lista de recados que você levou de um lado pro outro', lb: 'do ano dos recados', me: '{a} e {b} fizeram as pazes sem avisar',
      ec: '{a} e {b} ficaram um mês sem se falar. Ninguém perguntou o motivo. Na turma, quando isso acontece, olham embaixo da mesa e procuram o gato.' }
  }
});

// ======================================================================
// 7. O TRABALHO EM GRUPO COM QUEM VOCÊ NÃO SUPORTA
// ======================================================================
const ENG = 'Você atravessou uma ponte nova na estrada. A placa dizia o nome de quem projetou: {x} {xs}. ';
arco('ponte', {
  ic: '🌉', n: 'A ponte de palito', min: 13, esc: 1,
  cast: (G, c) => { const g = B.chance(0.5) ? 'm' : 'f'; return Object.assign(c, { du: 1, x: { first: B.freshName(g, G.country), g }, xs: B.lastName(G.country) }); },
  h1: 'Feira de ciências em grupo', t1: 'Grupo sorteado', x1: 'Feira de ciências, grupos por sorteio: {vcs} e {x}, que corrige a fala dos outros e chama lanche de “refeição”. O trabalho é uma ponte de palito que aguente três quilos.',
  op1: [
    { t: 'Dividir em partes e não se falar', k: 'd', r: 'Vocês fizeram uma metade. {x} fez a outra. As metades têm larguras diferentes.', d: { hap: -1 } },
    { t: 'Deixar {x} mandar', k: 'm', r: '{x} trouxe um cronograma de onze páginas. A página 4 é sobre vocês.', d: { int: 2 } },
    { t: 'Marcar {nlu}', k: 'l', r: '{x} foi, limpou o lugar com um lenço antes de sentar e ficou até escurecer. Ninguém tinha convidado {x:ele|ela} para ficar até escurecer.', d: { karma: 2, t: 1 } }
  ],
  h2: 'A ponte na feira de ciências', t2: 'Dia da feira', x2: 'A ponte aguenta dois quilos. {x} se trancou no banheiro e não quer sair. A banca chega em dez minutos.',
  op2: [{ t: 'Ir lá buscar', k: 'amig' }, { t: 'Apresentar sem {x:ele|ela}', k: 'sem' }, { t: 'Pôr o terceiro quilo e ver', k: 'cai' }],
  fim: {
    amig: { r: 'Você sentou no chão, do lado de fora da porta. {x} disse que já tinha feito trabalho com muito grupo, mas nunca com alguém. Saíram de lá com nota sete e uma pessoa a mais {nlu}.', d: { karma: 5, hap: 6, t: 3 }, pj: 'o cronograma de onze páginas {de x}', ob: 'a página 4 do cronograma {de x}', lb: 'do dia em que {x} entrou pra turma pela porta do banheiro', me: '{x} entrou para a turma',
      f: (G, c, rec) => {
        const am = AM.state(G), p = B.newNpc({ rel: 'amigo', g: c.x.g, first: c.x.first, age: G.me.age, bond: 62 });
        if (am.ids.length < 6) { am.ids.push(p.id); am.mk.push([G.year, 'novo', p.id]); const pp = IG.st(G).pp, tem = Object.values(pp); pp[p.id] = ['guarda', ...Object.keys(IG.PP)].find(k => !tem.includes(k)) || 'guarda'; }
        rec[5].xi = p.id;
      },
      ec: '{x} mandou o cronograma do churrasco da turma. Onze páginas. A página 4 é sobre {a}.', ecok: (G, c) => IG.daTurma(B.npc(c.xi)) },
    sem: { r: 'Vocês apresentaram. A banca perguntou quem tinha feito os cálculos, e os três apontaram para lados diferentes. Nota oito. {x} viu tudo do corredor e foi embora antes do fim.', c: '', d: { hap: -2, int: 1 }, pj: 'a conta que ninguém soube explicar', ob: 'um palito da ponte', lb: 'da ponte que vocês apresentaram sem {x}', me: 'Nota oito com a ponte {de x}',
      ec: ENG + 'Você passou devagar. Aguentou.', em: 14 },
    cai: { r: 'A ponte caiu com um estrondo que parou a feira. A banca aplaudiu. Dez em barulho, quatro em ponte. {x} saiu do banheiro para ver o que era e riu, pela primeira vez desde março.', d: { hap: 6, t: 3, pop: 3 }, pj: 'a nota dez em barulho', ob: 'o terceiro quilo', lb: 'da ponte que caiu com o terceiro quilo', me: 'A ponte de palito caiu, nota dez em barulho',
      ec: ENG + 'Embaixo, em letra pequena: “Testada com quatro quilos.”', em: 14 }
  }
});

// ======================================================================
// 8. O TIME QUE NUNCA FEZ UM GOL
// ======================================================================
arco('time', {
  ic: '🥅', n: 'O pior time da escola', min: 13, max: 15, cond: G => !G.ft && !(G.career && G.career.fb), esc: 1, cast: (G, c) => Object.assign(c, dura()),
  h1: 'O time da turma', t1: 'Nove a zero', x1: 'O time da turma estreou no campeonato da escola e perdeu de nove a zero. {a}, no gol, acha que defendeu bem. Faltam onze jogos.',
  op1: [
    { t: 'Treinar toda tarde', k: 'tr', r: 'Vocês treinaram um mês inteiro. Perderam o seguinte de sete a zero. {c} fez um gráfico: nesse ritmo, empatam em março do ano que vem.', d: { hea: 3, t: 2 } },
    { t: 'Caprichar no uniforme', k: 'un', r: 'A mãe {de b} costurou os números. Acabou o três, então o time tem dois oitos. Na foto, parece time bom.', d: { hap: 3, t: 2 } },
    { t: 'Montar a maior torcida da escola', k: 'to', r: 'Vocês levaram tambor, faixa e parente. Perderam de dez. A torcida cantou até o zelador apagar a luz.', d: { hap: 4, pop: 3, t: 2 } }
  ],
  mei: ['Um time de outra escola pediu amistoso com o de vocês. Estavam precisando de confiança.', 'O time da turma chegou a quinze derrotas seguidas. {b} mandou fazer uma faixa comemorativa.'],
  h2: 'O último jogo do time', t2: 'Trinta segundos', x2: 'Último jogo. Dez a zero pra eles, e vocês ainda não fizeram um gol na vida. {b} recebe a bola na frente da área. O goleiro está agachado, amarrando o cadarço.',
  op2: [{ t: 'Gritar “CHUTA!”', k: 'gol' }, { t: 'Avisar o goleiro', k: 'fair' }, { t: 'Fechar os olhos', k: 'trave' }],
  fim: {
    gol: { r: 'Gol. Dez a um. Vocês deram a volta olímpica, {b} foi {b:carregado|carregada} e {a} chorou {a:abraçado|abraçada} na trave. O campeão esperou vinte minutos para receber a taça.', d: { hap: 9, t: 5, pop: 4 }, pj: 'o dez a um', ob: 'um pedaço da rede do único gol', lb: 'do único gol da história do time, {de b}', me: 'O único gol do time da turma',
      ec: 'Final de campeonato na televisão. {b} viu o gol do título, balançou a cabeça e disse: “O meu tinha mais peso.” Ninguém discordou.' },
    fair: { r: '{b} esperou. O goleiro terminou o laço, agradeceu e defendeu. Vocês ganharam o troféu de jogo limpo, que era maior que o de campeão.', d: { hap: 6, karma: 5, t: 4 }, pj: 'o cadarço do goleiro', ob: 'o cadarço que o goleiro deu de presente', lb: 'do cadarço do goleiro', me: 'Troféu de jogo limpo, com zero gol',
      ec: 'Numa fila, um homem olhou um tempo para {b} e mostrou o próprio sapato, sem cadarço. “Nunca mais usei”, disse. Era o goleiro.' },
    trave: { r: 'Você ouviu a trave. Depois, a escola inteira fazendo “ôôô”. Dez a zero. {b} ficou olhando a bola ir embora e disse que, de onde estava, foi gol.', d: { hap: 4, t: 4 }, pj: 'o gol que só {b} viu', ob: 'uma foto da trave, com um círculo', lb: 'do gol que só {b} viu', me: 'O gol que só {b} viu',
      ec: '{b} contou para uma criança que já fez gol em final. A turma inteira estava na mesa. Ninguém piscou.' }
  }
});

// ======================================================================
// 9. O X NA ÁRVORE
// ======================================================================
const resiste = p => () => (B.chance(p) ? 'fica' : 'cai');
arco('arvore', {
  ic: '🌳', n: 'O X na árvore', min: 13, cast: (G, c) => Object.assign(c, { du: 1 }),
  h1: 'A árvore marcada para cortar', t1: 'O X', x1: 'Pintaram um X na árvore que faz sombra {ar}. {a} foi perguntar na prefeitura. Corte marcado para depois das férias.',
  op1: [
    { t: 'Fazer um abaixo-assinado', k: 'as', r: 'Trezentas e doze assinaturas. Quarenta são {de b}, cada uma com uma letra.', d: { karma: 2, t: 2 } },
    { t: 'Contar tudo o que mora nela', k: 'ce', r: 'Oito ninhos, um enxame pequeno, catorze orquídeas e uma pipa de antes de vocês nascerem. {c} anotou até as formigas, por alto.', d: { int: 3, t: 2 } },
    { t: 'Pintar um X em todas as árvores da rua', k: 'xx', r: 'Na segunda, a rua inteira tinha X. O caminhão parou, o motorista contou, ligou para alguém e foi embora. Era tinta que sai com água.', d: { hap: 5, t: 3 } }
  ],
  h2: 'O corte da árvore', t2: 'O caminhão voltou', x2: 'Três homens, uma serra e um papel carimbado. A turma chegou antes, de pijama.',
  op2: [{ t: 'Tomar café da manhã embaixo dela', k: resiste(0.55) }, { t: 'Ler em voz alta o nome de tudo que mora ali', k: resiste(0.6) }, { t: 'Pedir um galho antes', k: 'muda' }],
  fim: {
    fica: { r: 'O chefe olhou pra vocês, olhou o relógio e aceitou um café. Às onze ligaram da prefeitura: cancelado. O X ficou. A árvore também.', d: { hap: 8, karma: 4, t: 5 }, pj: 'o café da manhã embaixo do X', ob: 'uma folha da árvore do X', lb: 'do café da manhã embaixo do X', me: 'A árvore do X ficou de pé',
      ec: 'Você passava com pressa e parou embaixo da árvore. Ela agora faz sombra para dois prédios. O X continua na altura dos seus olhos. Árvore cresce por cima.', ecok: G => !IG.euLonge(G), em: 12 },
    muda: { r: 'Levaram a árvore. Ficou um galho num balde. {a} regou por obrigação, depois por teimosia. Em outubro saiu uma folha.', d: { hap: 3, karma: 3, t: 4 }, pj: 'o galho no balde', ob: 'a primeira folha do galho', lb: 'do galho no balde', me: 'O galho do balde pegou',
      ec: 'O galho do balde tem {na} anos e três andares de altura. {a} leva todo mundo para ver e diz sempre a mesma frase: “Era um galho.”', em: 12 },
    cai: { r: 'Vocês seguraram até o meio-dia. Caiu à uma e dez, com um barulho que ninguém comentou. {a} contou os anéis do toco: cento e doze. {b} contou de novo.', c: '', d: { hap: -4, karma: 3, t: 5 }, pj: 'os cento e doze anéis', ob: 'uma lasca do toco', lb: 'da manhã em que derrubaram a árvore', me: 'Derrubaram a árvore do X',
      ec: 'No lugar da árvore puseram um banco. Tem gente que senta no sol e reclama. Todo ano, no mês do corte, aparece um X de giz no encosto. A turma nunca tocou no assunto.' }
  }
});

// ======================================================================
// 10. O BILHETE DENTRO DO LIVRO
// ======================================================================
arco('bilhete', {
  ic: '📖', n: 'O bilhete da página 88', min: 13, cast: (G, c) => Object.assign(c, dura(), { y: G.year - B.rand(48, 54) }),
  h1: 'O bilhete no livro da biblioteca', t1: 'Página 88', x1: 'Dentro de um livro da biblioteca, {a} achou um bilhete de {y}: “Domingo, às quatro, no banco do chafariz. Se você não vier, eu entendo.” Pelo carimbo, ninguém pegou o livro desde então.',
  op1: [
    { t: 'Procurar quem devolveu o livro', k: 'pr', r: 'A ficha tem um nome só: Aurora. Vocês acharam onze Auroras na cidade. {b} ligou para todas e ganhou convite para almoçar em duas.', d: { int: 2, t: 2 } },
    { t: 'Ir ao banco no domingo, às quatro', k: 'ba', r: 'Vocês foram. No banco havia um senhor com um saco de pipoca. Ninguém disse nada. No domingo seguinte, ele estava lá de novo.', d: { hap: 3, t: 2 } },
    { t: 'Responder e devolver o livro à estante', k: 're', r: 'Vocês escreveram “eu vim” e puseram o livro de volta. Três semanas depois, a resposta não estava mais lá.', d: { hap: 3, t: 2 } }
  ],
  mei: ['{c} montou um mapa das Auroras da cidade, com barbante. Tirou uma: era uma sorveteria.', 'Investigação do bilhete, sexto mês. {b} já conhece todos os domingos do banco do chafariz pelo nome.'],
  h2: 'A dona do bilhete', t2: 'Aurora', x2: 'Demorou, mas acharam. Aurora tem 71 anos e mora a quatro ruas dali. Devolveu o livro sem terminar, naquele ano. Nunca soube do bilhete.',
  op2: [{ t: 'Entregar o bilhete', k: 'entr' }, { t: 'Perguntar quem escreveria uma coisa dessas', k: 'perg' }, { t: 'Pôr o bilhete de volta na página 88', k: 'deix' }],
  fim: {
    entr: { r: 'Ela leu de pé, duas vezes, e perguntou que dia era. Domingo. Eram três e meia. Aurora foi buscar o casaco. O resto vocês viram de longe: um banco, dois velhos, um saco de pipoca.', d: { hap: 9, karma: 5, t: 5 }, pj: 'o saco de pipoca', ob: 'a cópia do bilhete de {y}', lb: 'dos dois velhos no banco do chafariz', me: 'O bilhete de {y} foi entregue',
      ec: 'O banco do chafariz ganhou uma plaquinha com dois nomes, Aurora e Nélio. A turma rachou o preço da plaquinha. A família deles até hoje não sabe quem foi.' },
    perg: { r: 'Ela pensou e riu: “Só o Nélio.” Mudou de assunto e, na hora do café, mudou de volta. Nélio é o dentista dela. Faz trinta anos que os dois só falam de dente.', d: { hap: 7, karma: 3, t: 4 }, pj: 'o dentista da Aurora', ob: 'um cartão do consultório do Nélio', lb: 'do dentista da Aurora', me: 'Descobriu quem escreveu o bilhete de {y}',
      ec: 'Chegou um convite de casamento com letra tremida: Aurora e Nélio. Ele entrou de jaleco, por engano ou por graça. A turma ocupou uma mesa inteira.', em: 4, ex: 12 },
    deix: { r: 'Vocês devolveram o bilhete à página 88 e o livro à estante. {a} ainda passa na biblioteca para conferir. Continua lá.', d: { hap: 4, t: 4 }, pj: 'a página 88', ob: 'o número da estante, num papel', lb: 'da página 88', me: 'Devolveu o bilhete de {y} à página 88',
      ec: 'Você entrou na biblioteca antiga só para olhar a página 88. O bilhete não estava mais. No lugar havia outro, com letra de adolescente: “Quem achar deixa o seu.” Você deixou.', ecok: G => !IG.euLonge(G) }
  }
});

// ======================================================================
// 11. A FIRMA
// ======================================================================
arco('firma', {
  ic: '📇', n: 'A firma de serviços gerais', min: 13, max: 15, cast: (G, c) => Object.assign(c, dura()),
  h1: 'A firma da turma', t1: 'Serviços Gerais', x1: '{a} mandou fazer cem cartões: “{nome}, Serviços Gerais”. Esqueceu de dizer quais serviços. O telefone tocou.',
  op1: [
    { t: 'Achar bicho perdido', k: 'bic', r: 'Três cachorros em duas semanas, e um papagaio que ninguém tinha perdido. A firma está com um papagaio.', d: { t: 2, hap: 3 } },
    { t: 'Escrever pedido de desculpa por encomenda', k: 'des', r: 'Oito cartas no primeiro mês. {b} escreve, {c} acerta o tom e você corta o “mas”. Sempre tem um “mas”.', d: { t: 2, int: 2 } },
    { t: 'Ficar na fila pelos outros', k: 'fil', r: 'Vocês cobram por hora e levam banquinho. {a} já tem amigos em quatro filas.', d: { t: 2, hap: 2 } }
  ],
  mei: ['A firma da turma contratou o primeiro estagiário. Ele tem 9 anos e pediu para ver o contrato.', 'Balanço anual da firma: entrou o preço de um lanche, saiu o preço de dois. {c} chamou de investimento.'],
  h2: 'Um cliente da firma da turma', t2: 'Um cliente difícil', x2: {
    bic: 'O cachorro que a firma achou na quinta é o mesmo que achou na segunda. Você descobriu por quê: {a} anda abrindo o portão dele.',
    des: 'O cliente de hoje é o pai {de b}. Quer uma carta para a mulher. Ele não sabe que a firma é de vocês, e {b} está lendo o pedido por cima do seu ombro.',
    fil: 'Seis horas de fila, de madrugada, para um cliente que pagou o dobro. A porta abriu e {c} leu a placa: “Vacinação de gatos”. O cliente queria ingresso pro circo.'
  },
  op2: {
    bic: [{ t: 'Devolver o dinheiro ao dono', k: 'dev' }, { t: 'Fechar a firma', k: 'fech' }],
    des: [{ t: 'Deixar {b} escrever', k: 'besc' }, { t: 'Dizer que a firma está de férias', k: 'recu' }],
    fil: [{ t: 'Arrumar um gato', k: 'gato' }, { t: 'Ligar pro cliente e contar', k: 'liga' }]
  },
  fim: {
    dev: { r: 'O dono não aceitou o dinheiro. Disse que o cachorro nunca tinha passeado tanto. Agora paga por semana, com o portão fechado.', d: { hap: 6, karma: 3, t: 3, g: 180 }, pj: 'o cachorro que fugia por contrato', ob: 'a coleira do melhor cliente', lb: 'do cachorro que fugia por contrato', me: 'A firma ganhou um cliente fixo, de quatro patas',
      ec: 'Um cachorro sem coleira apareceu no seu portão, muito à vontade. Você ligou {pra a} antes de procurar o dono. “Juro que dessa vez não”, disse {a}.' },
    fech: { r: '{a} entregou os noventa e dois cartões que sobravam. Três semanas depois o cachorro fugiu por conta própria e foi parar {nlu}. Sentou e esperou o expediente.', d: { hap: 4, karma: 3, t: 3 }, pj: 'o expediente do cachorro', ob: 'um cartão da firma', lb: 'do cachorro que ia trabalhar sozinho', me: 'Fechou a firma de serviços gerais',
      ec: 'Um cartão da firma caiu de dentro de um livro: “Serviços Gerais”. Você ligou, por curiosidade. Atende uma pizzaria. Eles também já acharam cachorro.' },
    besc: { r: '{b} escreveu em meia hora, sem “mas”, e não cobrou. De noite, da janela do quarto, ouviu o pai ler a carta em voz alta na varanda.', d: { hap: 6, karma: 4, b: 8, t: 3 }, pj: 'a regra de cortar o “mas”', ob: 'o rascunho da carta número nove', lb: 'da carta que {b} escreveu para os próprios pais', me: 'A carta número nove',
      ec: 'Você precisava pedir desculpa a uma pessoa e não achava o jeito. Mandou o rascunho {pra b}. Voltou com uma palavra riscada: “mas”.', ed: { hap: 3, karma: 3, b: 4 } },
    recu: { r: 'O pai {de b} escreveu sozinho, com dois erros, num papel de pão. Funcionou melhor que as oito cartas da firma. {b} emoldurou a nota fiscal.', d: { hap: 6, t: 3 }, pj: 'a carta no papel de pão', ob: 'um papel de pão em branco', lb: 'da carta no papel de pão', me: 'As férias da firma de cartas',
      ec: 'Você escreveu quatro páginas para pedir desculpa a uma pessoa. {b} leu, dobrou e disse: “Papel de pão.” Você jogou tudo fora e escreveu duas linhas.', ed: { hap: 3, karma: 3, b: 4 } },
    gato: { r: 'Vocês arrumaram um gato em oito minutos. Saiu vacinado, com carteirinha em nome da firma. Ficou na recepção.', d: { hap: 7, t: 3, g: 120 }, pj: 'o gato da recepção', ob: 'a carteirinha de vacinação do gato da firma', lb: 'do gato que entrou para a firma', me: 'A firma vacinou um gato por engano',
      ec: 'Fila de três horas num cartório. Alguém de uns 14 anos, com um banquinho, ofereceu o lugar a você por uma quantia. Você pagou o dobro e pediu um cartão.' },
    liga: { r: 'O cliente riu tanto que pagou do mesmo jeito e contou para todo mundo. A firma nunca teve tanto serviço. Quase nenhum era sério.', d: { hap: 6, karma: 2, t: 3, g: 180 }, pj: 'a fila errada', ob: 'a senha 001 da vacinação de gatos', lb: 'da fila dos gatos', me: 'Seis horas na fila errada',
      ec: 'Você passou quarenta minutos numa fila antes de ler a placa. Era a fila errada. Mandou uma foto pra turma. {c} respondeu: “Cobra por hora.”' }
  }
});

// ======================================================================
// 12. O ANO EM QUE UMA PESSOA DA TURMA FOI EMBORA
// ======================================================================
const ART = { 'Rio de Janeiro': 'o', Recife: 'o', Porto: 'o', Cairo: 'o' };
arco('mudanca', {
  ic: '📦', n: 'O ano sem {a}', min: 13, max: 15, cond: G => G.evDone.tn_amigo_muda == null && IG.perto().length >= 3,
  cast: (G, c) => { const cs = ((B.COUNTRIES[G.country] || {}).cities || []).filter(x => x !== G.city); if (!cs.length) return null; const ci = B.pick(cs); return Object.assign(c, { du: 2, ci, pci: (ART[ci] ? 'pro ' : 'pra ') + ci }); },
  h1: 'As caixas da mudança {de a}', t1: 'Caixas', x1: '{a} contou olhando para o chão: a família se muda {pci} no mês que vem. Falou rápido, para acabar logo.',
  op1: [
    { t: 'Prometer uma carta por mês', k: 'c', r: 'No último dia, {a} entregou a você uma chave e disse que era {dlu}. Nunca teve fechadura ali. Você guardou.', d: { a: 8, hap: -3 } },
    { t: 'Fazer uma festa em que ninguém fala do assunto', k: 'f', r: 'Ninguém falou. Às onze, {b} perguntou quem ia ficar com o lugar {de a} {nlu}. A festa acabou ali.', d: { a: 5, t: 3, hap: -2 } },
    { t: 'Ajudar a embrulhar as caixas', k: 'e', r: 'Você escreveu “FRÁGIL” em todas, inclusive na dos travesseiros. {a} contou depois que foi a única que abriu com cuidado.', d: { a: 8, hap: -2 } }
  ].map(o => Object.assign(o, { f: (G, c) => { const am = AM.state(G); am.lg[c.a.id] = [c.ci, 0, G.year]; am.mk.push([G.year, 'lg', c.a.id]); } })),
  mei: ['Chegou um envelope {de a}. Dentro, a foto de uma calçada qualquer, com um X, e uma frase atrás: “Candidata a nosso lugar.”'],
  h2: 'A visita {de a}', t2: 'Rodoviária', x2: 'Um ano e pouco depois, {a} vem passar o feriado. A turma chegou na rodoviária com duas horas de antecedência e agora ninguém sabe o que dizer.',
  op2: [{ t: 'Usar {cod}', k: 'cod' }, { t: 'Perguntar tudo de uma vez', k: 'volta' }, { t: 'Pegar a mala e ficar {quieto|quieta}', k: 'mala' }],
  fim: {
    cod: { r: '{a} respondeu antes de descer do ônibus. Foram quatro dias quase sem dormir. Na despedida, deixou a escova de dentes na sua casa, “para guardar lugar”.', d: { a: 14, t: 4, hap: 7 }, pj: 'a escova de dentes {de a}', ob: 'uma escova de dentes', lb: 'da escova de dentes que {a} deixou para guardar lugar', me: '{a} veio passar o feriado',
      ec: '{a} dormiu na sua casa e achou no banheiro uma escova de dentes nova, com o nome {dele a}. Você troca a cada três meses. Faz {na} anos.', ed: { hap: 5, a: 8 } },
    volta: { r: 'Sim, não, mais ou menos, odeia o sotaque de lá, já pegou o sotaque. No segundo dia a família {dele a} ligou: talvez voltassem em dezembro. Voltaram em dezembro.', d: { a: 12, t: 4, hap: 9 }, pj: 'o sotaque {de a}', ob: 'a passagem de volta {de a}', lb: 'do sotaque com que {a} voltou', me: '{a} voltou a morar perto',
      f: (G, c) => { const am = AM.state(G); delete am.lg[c.a.id]; am.mk.push([G.year, 'voltou', c.a.id]); },
      ec: 'Quando {a} fica {a:nervoso|nervosa}, o sotaque daquele ano volta inteiro. Faz {na} anos que a turma finge não perceber.' },
    mala: { r: '{a} falava de gente que vocês não conheciam e riu de uma piada que era de lá. No domingo, o abraço foi rápido. As mensagens ficaram mais curtas. Ninguém brigou.', c: '', d: { a: -18, hap: -4 }, pj: 'a mala que ninguém largava', ob: 'a etiqueta da mala {de a}', lb: 'da mala que ninguém largava', me: 'Um feriado com {a}',
      ec: 'Depois de muito tempo, chegou uma foto {de a}: uma calçada qualquer, com um X. Você entendeu na hora. Comprou a passagem antes de responder.', em: 10, ed: { hap: 7, a: 30 } }
  }
});

// ======================================================================
// PRIMEIRAS VEZES: as que viram cena
// ======================================================================
pv({
  k: 'cavalo', ic: '🐴', min: 14, max: 17, dx: 'Emprego de férias: meio cavalo', t: 'Primeiro emprego', cond: G => !G.job && !flag('k_primeiro_emprego'),
  cast: (G, c) => Object.assign(c, { v: B.fmt(B.price(800)) }), guarda: (c, i) => [i],
  x: 'Férias. Você e {a} conseguiram trabalho na inauguração de um mercado. A vaga é de cavalo. A fantasia é uma só.',
  me: 'Primeiro emprego: metade de um cavalo', f: () => { B.setFlag('k_primeiro_emprego', 'cavalo'); B.money(B.price(800)); },
  op: [
    { t: 'Ficar com a cabeça', d: { hap: 4, a: 5 }, r: 'Vinte dias acenando para criança, num calor de forno. Atrás, {a} desenvolveu uma teoria sobre tudo. {v} no bolso e o respeito de um pônei.' },
    { t: 'Ficar com a parte de trás', d: { hap: 4, a: 6 }, r: 'Vinte dias olhando as costas {de a}. No último, {ea:os dois|as duas} sentaram ao mesmo tempo, sem combinar. {v} no bolso.' },
    { t: 'Trocar na hora do almoço', d: { hap: 5, a: 6 }, r: 'Uma criança percebeu que o cavalo mudava de humor à tarde e avisou a gerência. {v}, já descontado o rabo.' }
  ]
});
pv({
  k: 'fora', ic: '💔', min: 13, max: 16, dx: 'O fora que você levou', t: 'Incrível', cond: () => !B.partner(),
  cast: (G, c) => { const g = B.sys.people && B.sys.people.prefG ? B.sys.people.prefG() : B.g('f', 'm'); return Object.assign(c, { x: { first: B.freshName(g, G.country), g } }); }, guarda: c => [c.x.first, c.x.g],
  x: 'Você ensaiou três dias e disse {pra x}, {nlu}, que gostava {x:dele|dela}. {x} respondeu que você é {um amigo|uma amiga} incrível. Um cachorro viu tudo.',
  me: 'Primeira decepção: {x}',
  op: [
    { t: 'Dizer “você também”', c: '', d: { hap: -5 }, r: 'Você disse “você também” e saiu andando normal. Nunca tinha precisado pensar em como se anda.' },
    { t: 'Voltar pelo caminho mais longo', c: '', d: { hap: -3, r: 4 }, r: (G, c) => (c.r ? 'Quarenta minutos a pé. Quando você chegou, {r} olhou a sua cara e serviu mais um prato, sem perguntar. Você comeu os dois.' : 'Quarenta minutos a pé. Você chegou em casa com fome, e isso ajudou um pouco.') },
    { t: 'Contar pra turma', d: { hap: -1, t: 4 }, r: '{a} disse que {x} nem era tudo isso. {b} disse que era, sim. {a} deu uma cotovelada {em b}. Foi exatamente o que você precisava.' }
  ]
});
pv({
  k: 'janta', ic: '🍝', min: 14, max: 17, t: 'Jantar por sua conta', cond: G => !!IG.resp(G),
  x: '{R} vai chegar tarde e você prometeu jantar pra turma. São {n} pessoas. No pacote de macarrão está escrito: “serve duas”.',
  me: 'Cozinhou para a turma pela primeira vez',
  op: [
    { t: 'Pôr todos os pacotes na panela', d: { hap: 5, t: 3, sk: ['culinaria', 3] }, r: 'Macarrão cresce. Ninguém tinha avisado. Comeram na sexta e no sábado. No domingo, {a} levou um pote para casa sem ninguém oferecer.' },
    { t: 'Fazer a receita da família, de memória', d: { hap: 6, t: 4, sk: ['culinaria', 5] }, r: 'Você lembrou de tudo, menos do sal. {b} repetiu o prato assim mesmo e só contou em dezembro.' },
    { t: 'Dar uma panela para cada um', d: { hap: 6, t: 5, sk: ['culinaria', 2] }, r: 'Uma panela por pessoa, uma opinião por panela e um pano de prato que não está mais entre nós. Comeram em pé, e ninguém quis ir embora.' }
  ]
});
const motivo = G => {
  const vo = G.npcs.find(p => p.rel === 'avo' && !p.alive && typeof p.deathYear === 'number' && G.year - p.deathYear <= 4);
  if (vo) return B.gp(vo, 'Saudade do seu avô.', 'Saudade da sua avó.');
  if (G.cls === 'pobre') return B.pick(['Não fechou de novo este mês.', 'Cansei um pouco. Já passa.']);
  return B.pick(['Cansei um pouco. Já passa.', 'Tocou uma música.', 'Não sei. Acho que juntou.']);
};
pv({
  k: 'choro', ic: '🚰', min: 12, max: 17, dx: '{R} chorando na cozinha', t: 'A torneira aberta', cond: G => { const r = IG.resp(G); return !!r && ['mae', 'pai', 'avo', 'padrasto'].includes(r.rel); },
  cast: (G, c) => { const p = G.npcs.filter(x => x.alive && !x.away && x.rel === 'pai')[0]; if (p && B.chance(0.6)) c.r = p; c.mo = motivo(G); return c; }, guarda: (c, i) => [c.r.id, i],
  x: 'Você entrou na cozinha sem fazer barulho. {R} chorava em pé, com a torneira aberta para ninguém ouvir. Você nunca tinha visto.',
  me: 'Viu {r} chorar pela primeira vez',
  op: [
    { t: 'Fechar a torneira e ficar', d: { r: 12, karma: 3 }, r: '{Ele r} enxugou o rosto no pano de prato e disse que era a cebola. Não havia cebola. Você ficou até {ele r} terminar de lavar uma louça que já estava limpa.' },
    { t: 'Voltar três passos e entrar fazendo barulho', d: { r: 8, karma: 3 }, r: 'Você arrastou o chinelo no corredor. Quando entrou, {r} já sorria e perguntou se você queria ovo. Você queria. Ninguém falou da torneira.' },
    { t: 'Perguntar o que foi', d: { r: 10, int: 2 }, r: '“Nada.” Depois de um tempo: “{mo}” Foi a primeira vez que {r} respondeu a você como se responde a um adulto.' }
  ]
});

// ======================================================================
// PRIMEIRAS VEZES: as que viram linha
// ======================================================================
IG.PVL.push(
  { k: 'onibus', min: 12, max: 15, d: { int: 1, hap: 1 }, x: 'Primeira vez {sozinho|sozinha} no ônibus errado. Você só percebeu no ponto final. O motorista desligou o motor, dividiu uma laranja e explicou a volta.' },
  { k: 'senhor', min: 15, max: 17, d: { hap: -1 }, x: 'Pela primeira vez na vida, te chamaram de {senhor|senhora}. Foi uma criança, no elevador. Você olhou para trás, procurando.' },
  { k: 'opiniao', min: 13, max: 17, d: { r: 4, hap: 2 }, x: '{R} perguntou a sua opinião sobre um assunto sério e esperou a resposta. Era a cor do portão. Você pediu um dia para pensar.' },
  { k: 'noite', min: 12, max: 16, d: { int: 1 }, x: 'Primeira noite em casa {sozinho|sozinha}. Você conferiu a porta quatro vezes, jantou cereal e descobriu que a geladeira fala.' },
  { k: 'cobre', min: 13, max: 17, d: { a: 4 }, x: '{a} disse em casa que estava com você. Não estava. Ligaram, e você descreveu com detalhes um trabalho de geografia que não existe. Ganhou metade de um sanduíche.' },
  { k: 'nascer', min: 15, max: 17, d: { hap: 4, hea: -1, t: 2 }, x: 'A turma viu o sol nascer pela primeira vez, {nlu}. Ninguém tinha sono. Todo mundo tinha prova.' },
  { k: 'pagou', min: 13, max: 16, d: { hap: 2 }, x: 'Você pagou uma coisa com o seu próprio dinheiro pela primeira vez. Guardou o troco num lugar tão seguro que nunca mais achou.' },
  { k: 'busca', min: 13, max: 16, d: { r: 2, hap: 1 }, x: 'Primeira festa com hora pra voltar. {R} foi te buscar de pijama e deu tchau para todo mundo pelo nome.' },
  { k: 'danca', min: 13, max: 17, d: { hap: 3, t: 1 }, x: 'Você dançou em público pela primeira vez. {a} diz que foi bonito. {b} diz que foi rápido.' },
  { k: 'conselho', min: 14, max: 17, d: { a: 3, int: 1 }, x: '{a} pediu um conselho e fez o que você disse. Deu certo. Você passou a noite sem dormir, de responsabilidade.' },
  { k: 'fila', min: 14, max: 17, d: { int: 1 }, x: 'Você resolveu uma coisa num balcão, {sozinho|sozinha}, com documento e tudo. Saiu com o papel na mão e vontade de contar para alguém. Contou {pra a}. {a} pediu para ver o carimbo.' },
  { k: 'carona', min: 12, max: 15, d: { hap: 2, b: 3 }, x: 'Você jantou na casa {de b} e descobriu que em outras casas a janta tem outro horário, outro sal e um cachorro embaixo da mesa. Voltou querendo os três.' }
);

// ======================================================================
// ECOS DAS PRIMEIRAS VEZES
// ======================================================================
const pvS = (s, k) => (Array.isArray(s.pv[k]) ? s.pv[k] : null);
const idEm = (G, y) => G.me.age - (G.year - y);
const filhoCasa = G => G.npcs.filter(p => p.alive && p.rel === 'filho' && !p.away && p.age >= 8 && p.age <= 17)[0] || null;
IG.eco({ k: 'torneira', min: 30, w: 9, cond: (G, s) => !!pvS(s, 'choro') && !!filhoCasa(G), c: G => ({ k: filhoCasa(G) }), d: { hap: 5 }, f: (G, c) => B.bond(c.k, 8),
  x: 'Um dia ruim. Você abriu a torneira da cozinha para ninguém ouvir. {K} voltou três passos, arrastou o chinelo no corredor e perguntou, bem alto, se tinha ovo.' });
IG.eco({ k: 'torneira2', min: 20, w: 9, cond: (G, s) => { const v = pvS(s, 'choro'), p = v && IG.acha(v[1]); return !!p && !p.alive && G.year - (p.deathYear || 0) >= 1 && G.year - (p.deathYear || 0) <= 4; }, c: (G, s) => ({ m: IG.acha(pvS(s, 'choro')[1]) }), d: { hap: -1 },
  x: 'Você foi lavar um copo na cozinha {de m}. Abriu a torneira, esqueceu o copo e deixou correr um pouco.' });
IG.eco({ k: 'cavalo', min: 24, cond: (G, s) => !!pvS(s, 'cavalo') && !!G.job, c: (G, s) => ({ z: ['a cabeça', 'a parte de trás', 'um pouco de cada'][pvS(s, 'cavalo')[1]] || 'a cabeça' }),
  x: 'Perguntaram no trabalho qual tinha sido o seu primeiro emprego. Você disse “cavalo”. Quiseram saber se era a frente ou a parte de trás. Você respondeu: “{z}”. O respeito da sala mudou na hora.' });
IG.eco({ k: 'fora', min: 30, cond: (G, s) => !!pvS(s, 'fora'), c: (G, s) => ({ x: { first: pvS(s, 'fora')[1], g: pvS(s, 'fora')[2] }, idf: String(idEm(G, pvS(s, 'fora')[0])) }),
  x: 'Apareceu uma sugestão de amizade: {x}. Aquela pessoa, dos seus {idf} anos. Você olhou a foto um tempo. Continua incrível. Você não clicou.' });
IG.eco({ k: 'janta', min: 28, cond: (G, s) => s.pv.janta != null, c: (G, s) => ({ idj: String(idEm(G, s.pv.janta)) }), d: { hap: 3 },
  x: 'Você foi fazer macarrão e leu no pacote: “serve duas”. Pôs dois pacotes. Desde os seus {idj} anos você não sabe cozinhar para pouca gente.' });
})();
