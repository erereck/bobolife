/* BoboLife — O mistério do bairro: os casos, só texto (prefixo mq_). O motor e a tela ficam em js/sys/misterio.js, que carrega logo depois.

   REGRA DE OURO: a pista é sagrada. Nada aqui pode sugerir hora, pegada, cheiro, comida, barulho, mão, cabelo, óculos ou medo de quem fez,
   porque isso é sorteado em cada vida (ver DIMS em misterio.js). Bilhete citado passa por x.E('...'), que escreve do jeito do culpado.
   Caso novo: copie um bloco. m = histórias dos suspeitos: f vai na ficha, p é a última pista, c é a confissão (primeira pessoa).
   Precisa de pelo menos 5 histórias sem "se".

   x = { o: 'o'/'a' da pessoa, g(m, f), N nome, ele, E(bilhete), pr mora em prédio, br no Brasil, me nome do jogador } */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const D = B.sys.misterioDados = {};

const velho = s => s.a >= 30, adulto = s => s.a >= 18;

D.CASOS = [
// ----------------------------------------------------------------------
{ id: 'anoes', i: '🧙', n: 'Os anões de jardim', q: 'Quem leva os anões de jardim?', quem: 'Quem leva os anões', onde: 'no canteiro',
  abre: x => `Sumiu o anão de jardim ${x.pr ? 'da entrada do prédio' : 'da casa da esquina'}. Três dias depois chegou um cartão-postal assinado por ele: ${x.E('Estou bem. Não me procurem.')}`,
  inc: [
    x => `Mais um anão de jardim sumiu. O postal veio com foto dele na praia e a frase ${x.E('Aqui faz sol.')}`,
    () => 'Um anão de jardim voltou depois de dois meses, bronzeado e de chapéu novo. Outros dois sumiram na mesma semana.',
    x => `Sumiram cinco anões de uma vez só. No gramado ficou um bilhete: ${x.E('Excursão.')}`,
    () => 'Chegou a foto de um anão de jardim no alto de uma montanha. A dona dele chorou: ela nunca foi além do mercado.',
    x => `Levaram um flamingo de jardim e devolveram no dia seguinte, com um bilhete: ${x.E('Foi engano.')}`,
    () => 'Um anão de jardim apareceu no fundo de uma foto de casamento. A noiva é da rua de baixo. O anão é da sua.'
  ],
  fim: 'Faz tempo que nenhum anão de jardim some. Os que ficaram parecem até ofendidos.',
  pub: x => `A rua foi buscar os anões em procissão. Um deles tinha passaporte. ${x.N} ficou com a guarda compartilhada.`,
  seg: x => `Você devolveu a xícara ao pires e não viu nada. Na semana seguinte apareceu um postal na sua porta: ${x.E('Obrigado pela discrição.')}`,
  conta: x => `Você contou. Em uma hora tinha gente na porta ${x.g('dele', 'dela')} com fita métrica e foto do anão. ${x.N} devolveu um por um e chorou em todos.`,
  eco: x => `Mais um anão de jardim viajou este ano. ${x.N} te olhou por cima do jornal, e você achou o céu muito interessante.`,
  m: [
    { f: 'Trabalhou um verão pintando enfeite de jardim numa fábrica', l: 'Barba retocada', p: 'Um dos anões voltou com a barba retocada a pincel, sem um pingo fora do lugar. É trabalho de quem já pintou enfeite numa fábrica.', c: 'Eu pintei cada um deles numa fábrica. Um ficou vesgo por minha culpa. Fui consertar, e aí não consegui parar no primeiro.' },
    { f: 'Juntou dinheiro a vida inteira para uma viagem que nunca fez', l: 'Roteiro', p: 'No verso de um postal tinha um roteiro de viagem completo, com a data da partida em branco. É o plano de quem nunca viajou.', c: 'Eu nunca saí daqui. Pensei que alguém tinha que ir. Eles têm cara de quem aproveita.' },
    { f: 'Não dorme se tiver alguma coisa sorrindo no quintal', l: 'De costas', p: 'Os anões que sobraram apareceram todos virados para a parede. Quem fez isso não aguenta ser olhado com aquele sorriso.', c: 'Eles sorriem sem piscar. Eu não durmo. Levei um por um para a chácara de uma prima. Estão ótimos lá, sorrindo para outra pessoa.' },
    { f: 'Coleciona em série: tampinha, selo, caneca de festa', l: '"Repetido"', p: 'Embaixo de um anão devolvido tinha uma etiqueta escrita "repetido". Isso é coisa de quem coleciona.', c: 'Faltava só um para fechar os sete. O problema é que ninguém concorda sobre a cara do sétimo.' },
    { f: 'Fala em resgatar os indefesos desde um acampamento de escoteiro', l: 'Bandeirinha', p: 'No lugar do último anão fincaram uma bandeirinha de acampamento escrito "livres". Quem fez isso leva resgate a sério.', c: x => `Eles passam a vida no sol e na chuva segurando uma pá. Alguém tinha que fazer alguma coisa. Eu fiz dezoito alguma coisas.` },
    { f: 'Nunca teve quintal quando era criança e ainda fala disso', l: 'Jardim no quarto', p: 'Acharam a foto de um jardim montado dentro de um quarto: grama de tapete, cerca de palito e todos os anões em volta. É o quintal de quem nunca teve um.', c: 'Eu cresci sem quintal. Montei um no quarto dos fundos. Ficou tão bonito que eu não tive coragem de devolver.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'carta', i: '✉️', n: 'A carta de aniversário', q: 'Quem te manda uma carta em todo aniversário?', quem: 'Quem manda as cartas', onde: 'no envelope', vai: 1, min: 9,
  abre: x => `No seu aniversário chegou uma carta sem remetente. Dentro tinha uma folha só: ${x.E('Ano que vem eu conto o resto.')}`,
  inc: [
    x => `A carta sem remetente chegou de novo no seu aniversário. Dizia: ${x.E('Você está comendo direito?')}`,
    x => `Chegou a carta anônima de aniversário, com uma folha seca dentro e uma linha: ${x.E('Guarde esta.')}`,
    () => 'A carta do seu aniversário atrasou dois dias. Você jura que não ficou esperando no portão.',
    x => `A carta deste aniversário trazia uma foto da sua rua antes de você nascer. No verso: ${x.E('Aqui começou.')}`,
    x => `A carta sem remetente veio com um selo de festa e uma linha só: ${x.E('Este ano foi difícil. Eu vi. Parabéns por ele.')}`,
    x => `A carta do seu aniversário veio vazia. No envelope: ${x.E('Este ano quem conta é você.')}`
  ],
  fim: 'Seu aniversário passou, e a carta não veio. Você olhou a caixa de correio três vezes. Na terceira, disse que era por causa da conta de luz.',
  pub: x => `Todo mundo quis ler as cartas. Você leu uma em voz alta, e ${x.N} corrigiu uma vírgula de memória.`,
  seg: x => `Vocês não falaram mais no assunto. No aniversário seguinte a carta chegou igual, sem remetente. Você respondeu, também sem assinar.`,
  conta: x => `Você contou, e agora ${x.N} tem fila: sete pessoas pediram carta. ${x.g('Ele', 'Ela')} aceitou três e devolveu uma por falta de assunto.`,
  eco: x => `A carta sem remetente chegou no seu aniversário, pontual. Você leu na varanda e acenou para ${x.N}, sem explicar o motivo.`,
  m: [
    { f: 'Guarda carta de todo mundo numa lata de biscoito', l: 'Marca de lata', p: 'Uma das cartas tinha a marca redonda de uma tampa. Quem manda guarda papel em lata de biscoito.', c: 'Ninguém mais escreve carta. Eu escolhi uma pessoa para continuar. Foi você.' },
    { f: 'Perdeu o único bilhete que ganhou do avô e nunca se perdoou', l: 'Cópia de memória', p: 'Dentro da última carta veio a cópia de um bilhete muito velho, refeito de memória, com um "acho que era assim" no fim. Quem manda perdeu uma carta importante um dia.', c: 'Eu perdi a única carta que o meu avô me escreveu. Não queria que acontecesse com você, então mando uma por ano, por garantia.' },
    { f: 'Já esqueceu o aniversário de todo mundo, pelo menos uma vez', l: 'Lembrete', p: 'Atrás da última carta ficou grudado um lembrete: "não esquecer de novo", sublinhado três vezes. Quem manda vive esquecendo aniversário.', c: 'Teve um ano em que eu esqueci o seu aniversário e você não reclamou. Foi pior do que se tivesse reclamado. Desde então eu mando antes.' },
    { f: 'Tem três romances na gaveta e nenhum terminado', l: 'Capítulo 12', p: 'No rodapé da última carta estava escrito "capítulo 12". Quem manda escreve livro e não termina.', c: 'Eu tenho três romances na gaveta e nenhum leitor. Aí pensei em você, que lê até rótulo de xampu.' },
    { f: 'Para a novela na melhor parte só para comentar', l: 'Próximo envelope', p: 'A última carta terminava com "cenas do próximo envelope". Quem escreve gosta mesmo é do suspense.', c: 'Eu não tinha nada para contar. Nada. Mas na primeira vez você ficou com uma cara tão boa que eu não tive coragem de parar.' },
    { f: 'Viu você no dia em que você nasceu e repete essa história', l: 'Pulseirinha', p: 'Dentro da última carta veio uma pulseirinha de maternidade com o seu sobrenome. Quem manda estava lá no dia.', c: 'Eu te vi com duas horas de vida. Você me olhou como quem pergunta "e agora?". Eu venho respondendo desde então.', se: (s, G) => !s.r && s.b < G.birthYear - 8 && /^(avo|tio|mae|pai|padrasto)$/.test(s.rel || '') },
    { f: 'Janta conversando com a televisão', l: 'Uma xícara só', p: 'Na última carta desenharam uma mesa com duas cadeiras e uma xícara só. Quem manda não tem com quem conversar em casa.', c: 'Eu chego em casa e não tenho para quem contar o dia. Uma vez por ano, eu tenho.', se: s => !!s.r }
  ] },
// ----------------------------------------------------------------------
{ id: 'freezer', i: '🧊', n: 'O freezer do síndico', q: 'De quem é o que está trancado no freezer da garagem?', quem: 'Quem pediu para trancar o freezer', onde: 'em cima do freezer', pr: 1, br: 1, min: 9, nao: ['sindico'],
  abre: () => 'O síndico pôs um freezer na garagem e trancou com três cadeados. Quando perguntaram o que tinha dentro, respondeu: "Não é meu, e eu prometi não contar".',
  inc: [
    () => 'Faltou luz por seis horas. O síndico ficou abraçado ao freezer da garagem com um cobertor, e alguém mandou gelo sem se identificar.',
    () => 'O freezer da garagem ganhou o quarto cadeado e uma plaquinha: "Por favor, não pergunte".',
    () => 'Alguém visitou o freezer da garagem e trancou tudo de novo. O síndico chamou de "a visita do mês".',
    () => 'A assembleia do prédio votou abrir o freezer. Deu empate. O síndico pediu que o voto de minerva fosse "de coração".',
    () => 'Trocaram o freezer da garagem por um maior. O síndico não quis comentar o "maior".',
    () => 'Deixaram uma flor em cima do freezer da garagem. O síndico pôs num copo com água e não disse de quem era.'
  ],
  fim: 'O freezer da garagem foi desligado, limpo e virou estante. O síndico levou o segredo para a assembleia e não abriu a boca.',
  pub: x => `O síndico abriu os cadeados um por um, com cerimônia. O prédio inteiro olhou para dentro e, pela primeira vez na história, ninguém reclamou de nada.`,
  seg: x => `Você prometeu não contar, e ${x.N} te deu uma cópia da chave. Agora são três pessoas que sabem, e o síndico te cumprimenta diferente no elevador.`,
  conta: x => `Você contou, e o prédio desceu em peso para ver. ${x.N} fez visita guiada, com hora marcada e contribuição espontânea.`,
  eco: x => `Faltou luz no prédio. Você e ${x.N} se encontraram na garagem, cada um com um saco de gelo, sem combinar.`,
  m: [
    { f: 'Nunca sai de uma festa sem levar um pedaço de bolo', l: 'Glacê seco', p: 'Tinha glacê seco na argola de um cadeado. Quem guarda coisa ali sai de toda festa com um pedaço de bolo.', c: 'São 114 fatias de bolo, uma de cada festa a que eu fui. Eu não como. Só gosto de saber que a festa ainda está em algum lugar.' },
    { f: 'Viu neve uma vez na vida e não superou', l: 'Cachecol e cenoura', p: 'Pela borracha da tampa dava para ver a ponta de um cachecol e uma cenoura. Quem guardou aquilo viu neve uma vez e não superou.', c: 'É um boneco de neve. Veio numa caixa de isopor, no meu colo, de avião. Ele se chama Jorge e não pode ver sol.' },
    { f: 'Procura uma receita de feijão que se perdeu na família', l: '"Último pote"', p: 'Caiu uma etiqueta da tampa: "último pote, não abrir". É de quem vive atrás de uma receita que se perdeu.', c: 'É o último pote de feijão que a minha avó fez. Enquanto ele estiver ali, ela ainda fez feijão outro dia mesmo.' },
    { f: 'Acredita que o mundo acaba numa terça-feira e se prepara', l: 'Lista do fim', p: 'Achada debaixo do freezer, uma lista: água, vela, baralho, 200 pães de queijo. É de quem espera o fim do mundo.', c: 'Quando o mundo acabar, vocês vão rir do meu freezer. Com fome. Vão rir com fome.' },
    { f: 'Inventa sabor de sorvete e já expulsou visita por causa de opinião', l: '31 colherinhas', p: 'Do lado do freezer tinha 31 colherinhas de provar e um caderno de notas. É o laboratório de quem leva sorvete a sério.', c: 'Sorvete de feijoada. Eu sei. Mas prova. Ninguém prova, todo mundo fica na teoria.' },
    { f: 'Teve um peixe na infância e ainda fala dele no presente', l: 'Medalhinha', p: 'Dentro do freezer, embrulhado em papel de presente, tem um peixe com nome, datas e uma medalhinha. É de quem nunca se despediu.', c: 'Ele se chama Almirante. Eu nunca consegui me despedir. O síndico foi o único que não riu.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'noel', i: '🎅', n: 'O Papai Noel do bairro', q: 'Quem é o Papai Noel do bairro?', quem: 'Quem se veste de Papai Noel', onde: 'no gorro que ficou para trás', min: 13, smin: 20,
  abre: () => 'Um Papai Noel apareceu na rua no Natal, chamou cada criança pelo nome, entregou os presentes e foi embora a pé. A barba era boa demais para saber quem era.',
  inc: [
    () => 'O Papai Noel do bairro voltou. Deu uma bicicleta para a menina do 40 e um "juízo, hein" para o pai dela.',
    () => 'O Papai Noel do bairro veio de trenó este ano: um carrinho de mercado com pisca-pisca e uma buzina que não parava.',
    () => 'A rua montou plantão para descobrir quem é o Papai Noel. Ele entrou pelos fundos, deixou os presentes e ainda lavou a louça.',
    () => 'O Papai Noel do bairro errou um presente: um senhor de 80 anos ganhou uma boneca. Não quis trocar.',
    x => `O Papai Noel do bairro atrasou e mandou avisar: ${x.E('Trânsito. Já chego.')} Chegou.`,
    () => 'Este ano apareceram dois Papais Noéis na rua. Um era de loja. O outro sabia o nome de todo mundo.'
  ],
  fim: 'Natal sem Papai Noel no bairro. As crianças disseram que ele deve estar de folga. Os adultos ficaram olhando a esquina mesmo assim.',
  pub: x => `Silêncio. Aí uma menina de seis anos disse: "Eu já sabia. Ele tem o joelho ${x.g('do', 'da')} ${x.Nc}". A rua combinou de esquecer a tempo do Natal.`,
  seg: x => `Você jurou segredo. Em dezembro, ${x.N} te entregou uma lista de endereços e um gorro verde. Parece que Papai Noel tem ajudante.`,
  conta: x => `Você contou só para uma pessoa, que contou só para uma pessoa. As crianças fingiram que não ouviram, por educação.`,
  eco: x => `No Natal, o Papai Noel do bairro te deu um par de meias e piscou. ${x.N} chegou para a ceia vinte minutos depois, sem fôlego.`,
  m: [
    { f: 'Cresceu numa casa em que o Natal era um dia como outro qualquer', l: 'Pedido de criança', p: 'Dentro de um dos presentes tinha um pedido antigo, de criança, nunca atendido. Quem dá os presentes cresceu sem Natal.', c: 'Na minha casa não tinha Natal. Eu ficava na janela, vendo o dos outros. Agora eu vejo de mais perto.' },
    { f: x => `Foi reprovad${x.o} num teste de Papai Noel de shopping`, l: '"Reprovado"', p: 'No bolso do casaco vermelho acharam uma ficha de teste de shopping com "reprovado" carimbado.', c: 'O shopping disse que eu não tinha a barriga. A barriga veio depois. Eu não ia desperdiçar.' },
    { f: 'Tem um quarto de brinquedos consertados que não explica a ninguém', l: 'Roda nova', p: 'Um carrinho de presente era velho, com roda nova e verniz fresco. Foi consertado por quem conserta brinquedo há anos.', c: 'Brinquedo quebrado me dá agonia. Eu conserto. Aí fica aquele monte de brinquedo bom sem criança. Uma coisa levou à outra.' },
    { f: 'Perdeu uma aposta no bar e nunca contou qual era', l: 'Promissória', p: 'No fundo do saco de presentes tinha uma promissória de bar: "quem perder sai de Papai Noel".', c: 'Era só um ano. Aí uma menina me perguntou se eu voltava. O que eu ia dizer?' },
    { f: 'Fez teatro na juventude e sente falta de plateia', l: 'Marcação de cena', p: 'Dentro do gorro acharam um papel com marcação de palco: "entra, pausa, espera o aplauso". Quem se veste já fez teatro.', c: 'Eu gosto de aplauso. Pronto, falei. É o único papel em que o público aplaude antes de você fazer alguma coisa.' },
    { f: 'Sabe o nome e a idade de toda criança da rua', l: 'Caderneta', p: 'Caiu do saco uma caderneta com o nome, a idade e o pedido de cada criança da rua, ano por ano.', c: 'Todo mundo sabe de cor a escalação do time. Eu sei o nome das crianças. Achei que alguém devia.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'claudio', i: '🐈', n: 'Todo gato é Cláudio', ref: 'aquela história do Cláudio', q: 'Quem ensinou todos os gatos da rua a atender por Cláudio?', quem: 'Quem treina os gatos', onde: 'do lado do pote de ração',
  cond: G => !/^Cl[áa]udi/i.test(G.me.first), vet: /^Cl[áa]udi/i,
  abre: () => 'Você chamou um gato da rua de Cláudio, de brincadeira. Vieram todos os outros.',
  inc: [
    () => 'O gato da vizinha nova, que veio de outra cidade, já atende por Cláudio. Levou dois dias.',
    () => 'Teve vacinação de gatos na rua. Na planilha da veterinária: 23 Cláudios.',
    () => 'Um senhor chamado Cláudio se mudou para a rua. Aguentou uma semana.',
    () => 'Alguém gritou "Cláudio!" num casamento na rua de baixo. Entraram nove gatos e um padrinho.',
    () => 'Um veterinário tentou chamar um gato da rua de Mimi. O gato olhou para os lados, com vergonha por ele.',
    () => 'Nasceu uma ninhada na sua rua. Os filhotes ainda não abriram os olhos, mas viram a cabeça quando alguém diz Cláudio.'
  ],
  fim: 'Os gatos novos da rua já não atendem por Cláudio. Os velhos ainda vêm, mais devagar.',
  pub: x => `Alguém gritou "Cláudio!" para testar. Vieram trinta e quatro gatos, e todos foram direto ${x.g('para ele', 'para ela')}. Não precisava de mais prova.`,
  seg: x => `Você guardou segredo. Semanas depois, um gato entrou na sua casa e ficou te olhando. ${x.N} mandou dizer que aquele era o melhor da turma.`,
  conta: x => `Você contou. A rua fez uma votação para mudar o nome, e os gatos não reconheceram o resultado.`,
  eco: x => `Um gato novo apareceu na rua e atendeu por Cláudio na primeira. Do outro lado da calçada, ${x.N} deu um passinho de dança.`,
  m: [
    { f: x => `Foi deixad${x.o} no altar por alguém cujo nome não pronuncia`, l: 'Aliança', p: 'Na coleira de um dos gatos tinha uma aliança velha pendurada. Quem fez isso foi largar esse nome no altar e não conseguiu.', c: 'O Cláudio me deixou no altar. Eu queria gritar esse nome na rua e que, pelo menos uma vez, alguém viesse.', se: s => s.a >= 26 },
    { f: 'Esquece o nome de todo mundo e chama até médico de "campeão"', l: 'Nomes riscados', p: 'Debaixo do pote tinha uma lista com Mimi, Fofo e Tigrão riscados. Quem treina os gatos não consegue decorar nome.', c: 'Eu não decoro nome. Com um só, acerto todos. Pensei em fazer o mesmo com gente.' },
    { f: 'Fez um curso de adestramento por correspondência e nunca exerceu', l: 'Página 14', p: 'Acharam a página 14 de uma apostila de adestramento: "escolha um comando curto". É de quem fez o curso e nunca exerceu.', c: 'Disseram que gato não se adestra. Eu só queria provar um ponto. Hoje são quarenta pontos.' },
    { f: 'Sempre quis batizar alguém de Cláudio e nunca deixaram', l: 'Certidão feita à mão', p: 'Presa numa coleira tinha uma certidão de nascimento feita em casa, com o nome Cláudio já preenchido. É de quem sempre quis batizar alguém.', c: 'Eu queria um Cláudio na família. Um sobrinho, um cachorro, qualquer coisa. Vetaram todos. Gato não tem cartório.' },
    { f: 'É fã de um cantor que ninguém mais lembra quem é', l: 'Capa de disco', p: 'Do lado do pote deixaram a capa de um disco velho, de um cantor chamado Cláudio. Só um fã de verdade faria isso.', c: 'Cláudio foi o maior cantor que este país esqueceu. Eu não ia deixar esquecerem o nome também.' },
    { f: 'Aposta sobre qualquer coisa, com qualquer pessoa, e cumpre', l: 'Aposta antiga', p: 'No mural da padaria tem uma aposta amarelada: "duvido fazer dez gatos atenderem pelo mesmo nome". Quem treinou os gatos não recusa aposta.', c: 'Eram dez gatos, valendo um churrasco. O churrasco eu ganhei faz tempo. Vai explicar isso para eles.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'buraco', i: '🕳️', n: 'Os buracos com flor', q: 'Quem tapa os buracos da rua e planta flor em cima?', quem: 'Quem tapa os buracos', onde: 'na massa ainda fresca',
  abre: () => 'O buraco da esquina, que tinha onze anos e apelido, foi tapado e ganhou uma margarida em cima. A prefeitura jura que não foi ela.',
  inc: [
    () => 'Mais três buracos tapados com flor em cima. A prefeitura multou a rua por "melhoria sem autorização".',
    x => `Abriram um buraco na rua só para ver se alguém tapava. Taparam e deixaram um bilhete: ${x.E('Que coisa feia.')}`,
    () => 'O ônibus passou a desviar de um canteiro de margaridas no meio da rua. Embaixo mora um buraco histórico.',
    () => 'Uma TV veio filmar os buracos floridos. O repórter caiu no único que ainda não tinha flor.',
    () => 'Encheram de flor uma cratera em que cabia um carro. O carro ainda está lá embaixo, dizem.',
    x => `Taparam o buraco da porta da prefeitura. Em cima, uma placa: ${x.E('De nada.')}`
  ],
  fim: 'Os buracos da rua voltaram a ficar abertos. O da esquina reabriu com a margarida ainda viva, na beirada.',
  pub: x => `A rua aplaudiu de pé. O vereador apareceu para a foto, e ${x.N} entregou a pá para ele. O vereador perguntou de que lado se segura.`,
  seg: x => `Você não disse nada. No mês seguinte sumiu o buraco da frente da sua casa. No lugar, uma flor da sua cor preferida.`,
  conta: x => `Você contou. A prefeitura deu a ${x.N} uma multa e uma medalha, na mesma cerimônia.`,
  eco: x => `Outro buraco virou canteiro na sua rua. ${x.N} passou por você com as unhas sujas de massa e comentou que o tempo firmou.`,
  m: [
    { f: 'Caiu de bicicleta num buraco quando era criança e tem a cicatriz', l: 'Bicicleta caída', p: 'Num dos remendos desenharam uma bicicleta caída e uma data muito antiga. Quem tapa os buracos já caiu num deles.', c: 'Eu caí de bicicleta num buraco desta rua. Levei seis pontos. Prometi que voltava. Voltei com massa.' },
    { f: 'Passou num concurso de obras da prefeitura e nunca foi chamado', fa: 'Passou num concurso de obras da prefeitura e nunca foi chamada', l: 'Quarto lugar', p: 'Debaixo de uma pedra tinha um edital velho, com o quarto lugar circulado e três vagas. É de quem passou no concurso e nunca foi chamado.', c: 'Eram três vagas e eu fiquei em quarto. Estou só adiantando o serviço.', se: adulto },
    { f: 'Planta muda até em lata de tinta e não tem mais onde pôr', l: 'Mudas irmãs', p: 'As flores dos buracos são todas filhas da mesma planta. Vieram da casa de alguém que não tem mais onde plantar.', c: 'Acabou o espaço em casa. Eu olhei para o asfalto e só vi vaso.' },
    { f: 'Perdeu um bolo de três andares num solavanco e ficou marca', l: 'Velinha', p: 'Cimentaram uma velinha de aniversário num dos remendos, com a frase "em memória do bolo". Quem fez perdeu um num solavanco.', c: 'Era um bolo de três andares e estava no meu colo. Jurei vingança naquele buraco. Depois peguei gosto.' },
    { f: 'Herdou uma betoneira pequena e não sabe o que fazer com ela', l: 'Massa de betoneira', p: 'O pedreiro da rua analisou: a massa é de betoneira pequena, dessas que ficam de herança e ninguém quer.', c: 'Me deixaram uma betoneira de herança. Vocês já viram uma betoneira parada? Dá pena.' },
    { f: 'Reclama da prefeitura desde antes de saber falar', l: 'Protocolo 213', p: 'Cada remendo tem um número riscado: são protocolos de reclamação que a prefeitura nunca respondeu.', c: 'Eu abri 212 protocolos. O 213 eu abri com uma pá.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'bilhetes', i: '📌', n: 'Os bilhetes anônimos', q: 'Quem escreve os bilhetes anônimos?', quem: 'Quem escreve os bilhetes', ondeF: x => (x.pr ? 'no espelho do elevador' : 'no poste da esquina'), usa: 'escrita',
  abre: x => `Apareceu um bilhete ${x.onde}: ${x.E('Eu sei quem roeu o pão dos outros. A pessoa também sabe.')}`,
  inc: [
    x => `Novo bilhete ${x.onde}: ${x.E(`Parabéns ao ${x.pr ? '402' : 'número 40'}, que enfim aprendeu a fechar a porta.`)}`,
    x => `O bilhete da vez, ${x.onde}, dizia: ${x.E('Alguém aqui canta bem. Alguém aqui canta alto. São duas pessoas.')}`,
    x => `Arrancaram um bilhete ${x.onde}. Outro apareceu no lugar: ${x.E('Eu tenho cópia.')}`,
    x => `Bilhete novo ${x.onde}: ${x.E('Pessoal do churrasco: faltou me chamar. Obrigado pela fumaça.')}`,
    x => `Um bilhete ${x.onde} avisou: ${x.E('Amanhã chove.')} Choveu. Agora leem todos.`,
    x => `O bilhete deste ano era para você: ${x.E('Cabelo novo. Gostei.')} Você passou o resto da semana olhando para trás.`
  ],
  fim: 'Os bilhetes anônimos pararam. Alguém escreveu "volta" no lugar. Não era a mesma letra.',
  pub: x => `Houve um segundo de medo: ${x.N} sabe tudo de todos. Alguém puxou uma salva de palmas, e ninguém teve coragem de não acompanhar.`,
  seg: x => `Você guardou segredo. O bilhete seguinte dizia: ${x.E('Nesta rua ainda tem gente de palavra.')} Só vocês dois entenderam.`,
  conta: x => `Você contou. ${x.N} parou de escrever por um mês. A rua sentiu tanta falta que fez um abaixo-assinado, e o abaixo-assinado foi anônimo.`,
  eco: x => `Saiu mais um bilhete anônimo: ${x.E('Quem sabe, sabe. E não conta.')} Você tomou como elogio.`,
  m: [
    { f: x => `Foi inspetor${x.g('', 'a')} de alunos e sente falta de dar advertência`, l: 'Carimbo', p: 'Atrás de um bilhete tinha um carimbo de escola: "visto". Quem escreve já foi inspetor de alunos.', c: 'Foram trinta anos dando advertência. Aí você se aposenta e o corredor continua cheio de gente correndo.', se: s => s.a >= 45 },
    { f: 'Sabe da vida de todos e jura que "só ouviu por alto"', l: 'Agenda', p: 'Caiu uma agenda com a rotina da rua inteira, dia a dia, e o título "o que ouvi por alto".', c: 'Eu não fico ouvindo. As paredes é que falam baixo demais, e eu sou obrigad__o a chegar perto.' },
    { f: 'Manda carta para o jornal do bairro e nunca publicaram', l: '"Não publicada"', p: 'Um bilhete foi escrito no verso de uma carta devolvida pelo jornal do bairro, com "não publicada" no canto.', c: 'O jornal nunca publicou uma carta minha. Aqui eu tenho tiragem, leitor e ninguém corta o final.' },
    { f: 'Engole desaforo há anos e diz que um dia vai falar', l: 'Rascunho', p: 'No lixo acharam o rascunho de um bilhete com dezoito versões, da mais educada à verdadeira. Quem escreve engole desaforo.', c: 'Eu engoli tudo calad__o por anos. Um dia o médico disse que era para pôr para fora. Ele falava de outra coisa, mas serviu.' },
    { f: 'Reclama que ninguém dá mais bom-dia', l: '"Bom dia" riscado', p: 'Todos os bilhetes começam com um "bom dia" riscado. Quem escreve desistiu de receber um.', c: 'Passei um mês contando quantos bom-dias eu recebia. Deu dois, e um era para o cachorro. Resolvi puxar assunto do meu jeito.' },
    { f: 'Ganhou 500 folhas de bloco de recados numa rifa', l: 'Folha 311', p: 'O papel dos bilhetes é de um bloco de brinde. Este era a folha 311 de 500, de quem ganhou o bloco numa rifa.', c: 'Eu ganhei um bloco de 500 folhas numa rifa. Primeiro foi lista de compras. Depois acabou o assunto, e sobrou a rua.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'bolo', i: '🍰', n: 'O bolo na porta', q: 'Quem deixa bolo na porta de quem teve um dia ruim?', quem: 'Quem deixa os bolos', onde: 'no pano de prato que cobria o bolo',
  abre: x => `Um vizinho perdeu o emprego. No dia seguinte tinha um bolo na porta dele, ainda morno, com um bilhete: ${x.E('Vai passar. Coma.')}`,
  inc: [
    x => `Deixaram um bolo na porta de um casal que tinha brigado. O bilhete dizia: ${x.E('Dividam.')}`,
    () => 'Um rapaz da rua terminou o namoro e ganhou um bolo anônimo. A ex também ganhou. Eram iguais, e isso ajudou.',
    () => 'Uma vizinha fingiu tristeza para ganhar o bolo. Ganhou uma banana.',
    x => `Você teve uma semana péssima e achou um bolo na porta. O bilhete: ${x.E('Eu também já tive uma dessas.')}`,
    () => 'O time da rua perdeu a final e apareceram onze bolinhos no vestiário. Doze, com o do juiz.',
    x => `O bolo da vez veio com vela, para um senhor que ninguém lembrou de abraçar: ${x.E('Oitenta anos. Parabéns.')}`
  ],
  fim: 'Teve gente triste na rua este ano, e nenhum bolo apareceu. Você pensou em fazer um. Queimou, mas pensou.',
  pub: x => `Ninguém falou nada por um tempo. Aí as pessoas foram buscar os pratos: tinha quarenta e dois, lavados, esperando a quem devolver.`,
  seg: x => `Você prometeu não contar. ${x.N} te passou a receita, que tinha um ingrediente riscado. "Esse você descobre", disse.`,
  conta: x => `Você contou, e a rua inteira passou a deixar bolo na porta ${x.g('dele', 'dela')}. ${x.N} pediu, com jeito, que parassem na semana três.`,
  eco: x => `Você teve um dia ruim e achou um bolo na porta. ${x.N} mora do lado e perguntou, muito sem graça, se tinha ficado seco.`,
  m: [
    { f: 'Diz que foi salvo por um pedaço de bolo e não explica', fa: 'Diz que foi salva por um pedaço de bolo e não explica', l: 'Fatia desenhada', p: 'No pano de prato bordaram uma fatia e a frase "a que me salvou". Quem faz os bolos já foi salvo por um.', c: 'No pior dia da minha vida, uma senhora que eu não conhecia me deu um pedaço de bolo no ônibus. Eu nunca achei a senhora. Achei vocês.' },
    { f: 'Trabalhou numa confeitaria e saiu brigado com a cobertura', fa: 'Trabalhou numa confeitaria e saiu brigada com a cobertura', l: 'Forma da confeitaria', p: 'O fundo do bolo tinha a marca da forma de uma confeitaria antiga. Quem faz trabalhou lá.', c: 'Na confeitaria, o bolo era para quem pagava. Eu saí de lá e fiz a conta ao contrário.', se: adulto },
    { f: 'Não sabe consolar ninguém: trava e fala do tempo', l: 'Cartão em branco', p: 'Junto do bolo veio um cartão de pêsames em branco, com três começos apagados. Quem deixa não sabe consolar com palavra.', c: 'Eu não sei dizer essas coisas. Eu travo e falo do tempo. Bolo não trava.' },
    { f: 'Tem uma batedeira que faz bolo para trinta e mora em casa de quatro', l: 'Batedeira industrial', p: 'Pela massa, foi batido em máquina de confeitaria, das que rendem trinta bolos. É de quem comprou uma batedeira grande demais.', c: 'Eu comprei a batedeira errada. Ela não faz menos de seis. Alguém tem que comer os outros cinco.' },
    { f: 'Escuta a conversa da fila do mercado e volta para casa calado', fa: 'Escuta a conversa da fila do mercado e volta para casa calada', l: 'Recibo do mercado', p: 'No embrulho tinha um recibo de mercado com nomes no verso e, do lado, o motivo de cada tristeza. É de quem escuta a fila.', c: 'Na fila do mercado todo mundo conta tudo. Eu escuto, chego em casa e fico pensando na pessoa. Aí ligo o forno.' },
    { f: 'Coleciona receita de bolo e nunca repetiu nenhuma', l: 'Receita nº 87', p: 'Embaixo do prato tinha um número: 87. Quem faz está seguindo uma coleção de receitas, uma por vez.', c: 'Eu tenho 300 receitas e uma vida só. Preciso de gente triste. Digo isso com carinho.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'muro', i: '🖌️', n: 'O verso do muro', q: 'Quem escreve versos no muro do terreno baldio?', quem: 'Quem escreve no muro', onde: 'no pé do muro', nd: ['escrita'],
  abre: () => 'Apareceu um verso no muro do terreno baldio: "O amor é um ônibus cheio. / A gente reclama e sobe." Metade da rua copiou no caderno.',
  inc: [
    () => 'Verso novo no muro: "Saudade é boleto. / Vence, a gente paga / e já vem outro."',
    () => 'Verso novo no muro: "Fui ser feliz. / Volto para o almoço."',
    () => 'A prefeitura pintou o muro de branco. No dia seguinte: "Obrigado pelo papel."',
    () => 'Verso novo no muro: "Todo mundo tem um guarda-chuva / que era de outra pessoa." Três vizinhos devolveram guarda-chuva.',
    () => 'Verso novo no muro: "Minha mãe dizia: leva um casaco. / Hoje eu levo. / Levo por ela."',
    () => 'Alguém tentou imitar os versos do muro e rimou amor com calor. A rua apagou por conta própria.'
  ],
  fim: 'O muro do terreno baldio foi derrubado para uma farmácia. No tapume, em letra pequena: "Era um bom muro."',
  pub: x => `Pediram um verso na hora. ${x.N} ficou vermelh${x.o}, pensou e disse: "Me descobriram. / Tudo bem. / Eu estava sem tinta." Aplaudiram.`,
  seg: x => `Você não contou. Na semana seguinte, no muro: "Tem gente que sabe / e faz de conta. / É um tipo de abraço."`,
  conta: x => `Você contou, e uma editora ligou. ${x.N} disse que só publica em parede e desligou antes do valor.`,
  eco: x => `Verso novo no muro. Você passou devagar, leu até o fim e cumprimentou ${x.N} com a cabeça, como se cumprimenta um colega.`,
  m: [
    { f: 'Foi reprovado em Literatura por causa de uma única palavra', fa: 'Foi reprovada em Literatura por causa de uma única palavra', l: 'Prova antiga', p: 'No pé do muro acharam uma prova de Literatura antiga, com um zero e a frase "isto não é poesia".', c: 'A professora escreveu na minha prova: "isto não é poesia". Eu achei que precisava de uma segunda opinião. Perguntei à rua.' },
    { f: 'Tem uma lata de tinta aberta desde a última obra', l: 'Fundo de lata', p: 'A tinta é uma cor que saiu de linha. Só tem quem guardou a lata aberta de alguma obra.', c: 'Sobrou tinta da obra. Joguei fora? Não. Eu sou dessas pessoas. Tinha um muro, tinha a tinta, faltava o assunto.' },
    { f: 'Escreve para alguém que mudou de cidade e nunca respondeu', l: 'Endereço antigo', p: 'O muro fica bem de frente para uma casa que está vazia há anos. Quem escreve espera resposta de alguém que se mudou.', c: 'Quem eu queria que lesse morava ali na frente. Mudou sem avisar. Eu continuo escrevendo, vai que passa de ônibus.' },
    { f: 'Fala sozinho na rua e diz que está "ensaiando"', fa: 'Fala sozinha na rua e diz que está "ensaiando"', l: 'Rascunho falado', p: 'Um gravador esquecido no terreno tinha uma pessoa sussurrando os versos antes de escrever, várias vezes, como quem ensaia.', c: 'As frases vêm quando eu estou andando. Se eu não ponho em algum lugar, elas ficam batendo. Muro não reclama.' },
    { f: 'Guarda frase de para-choque de caminhão num caderno', l: 'Caderno de frases', p: 'No terreno acharam um caderno de frases de caminhão, com notas de zero a dez. É a escola de quem escreve no muro.', c: 'Aprendi tudo com para-choque de caminhão. Curto, verdadeiro e a 80 por hora.' },
    { f: 'Tem vergonha de recitar e uma voz que falha', l: 'Inscrição de sarau', p: 'Acharam uma ficha de sarau preenchida e nunca entregue. Quem escreve tem vergonha de falar em público.', c: 'No sarau a minha voz some. No muro ela fica lá, do tamanho que eu quiser.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'balanco', i: '🌳', n: 'O balanço da praça', q: 'Quem pendura um balanço novo cada vez que a prefeitura tira?', quem: 'Quem pendura os balanços', onde: 'no pé da árvore', kno: ['altura'],
  abre: () => 'A prefeitura tirou o balanço da árvore da praça por falta de alvará. No dia seguinte tinha outro. Tiraram também. Apareceram dois.',
  inc: [
    () => 'A prefeitura tirou o décimo balanço da praça. O décimo primeiro veio com almofada.',
    x => `O balanço novo da praça tem uma plaquinha: ${x.E('Capacidade: uma tristeza.')}`,
    () => 'Um fiscal foi tirar o balanço da praça e ficou quarenta minutos balançando. Voltou sem o balanço e sem o relatório.',
    () => 'Penduraram na praça um balanço mais baixo, para criança pequena, e um mais largo, para avó.',
    () => 'A prefeitura cortou o galho do balanço. No dia seguinte o balanço estava no galho de cima.',
    () => 'Uma senhora de 90 anos andou no balanço da praça pela primeira vez na vida. Pediram para ela descer. Ela pediu mais cinco minutos.'
  ],
  fim: 'A praça ficou sem balanço, e a árvore com cara de quem espera visita.',
  pub: x => `O fiscal da prefeitura estava por ali. Ele tirou o bloquinho do bolso, olhou para ${x.N}, guardou o bloquinho e perguntou se aguentava adulto.`,
  seg: x => `Você ficou quiet__o. Passou pela praça outro dia e o balanço novo estava na sua altura, certinho.`,
  conta: x => `Você contou. A câmara de vereadores discutiu o assunto por três meses e deu à praça o nome ${x.g('dele', 'dela')}. O balanço continua sem alvará.`,
  eco: x => `Tiraram o balanço da praça de novo. ${x.N} te pediu uma escada emprestada e disse que era para "ver uma telha".`,
  m: [
    { f: 'Quebrou um balanço quando era criança e fugiu', l: 'Tábua antiga', p: 'A tábua do balanço novo tem um pedaço de outra, muito mais velha, quebrada ao meio. Quem pendura quebrou o primeiro.', c: 'Eu quebrei o balanço desta praça quando era pequen__o e deixei outro levar a culpa. Estou devolvendo. Com juros.' },
    { f: x => `Foi marinheir${x.o} e tem mais corda do que parente`, l: 'Corda de navio', p: 'A corda do balanço é de navio, com selo de porto. Só tem corda assim quem já trabalhou embarcado.', c: 'Eu passei anos no mar. A única coisa de que eu sinto falta é do balanço.', se: s => s.a >= 30 },
    { f: 'Tem um processo na prefeitura por causa de um puxadinho', l: 'Processo nº 4.018', p: 'Atrás da tábua escreveram "processo 4.018, parte dois". Quem pendura já tem uma briga antiga com a prefeitura.', c: 'Eles derrubaram o meu puxadinho. Eu não sou uma pessoa vingativa. Eu sou uma pessoa que pendura.', se: adulto },
    { f: 'Guarda toda porta e toda tábua que os outros jogam fora', l: 'Pedaço de porta', p: 'O assento do balanço já foi porta de armário: ainda tem a maçaneta. É de quem guarda tábua dos outros.', c: 'Eu tenho 26 portas e nenhuma parede para elas. Alguma coisa eu ia ter que fazer.' },
    { f: 'Decide tudo que é importante sentado num balanço', fa: 'Decide tudo que é importante sentada num balanço', l: 'Lista de decisões', p: 'Riscado embaixo do assento: "mudar de emprego, sim; franja, não". Quem pendura usa o balanço para decidir a vida.', c: 'Tudo que eu decidi certo na vida, eu decidi num balanço. Franja eu decidi no ônibus.' },
    { f: 'Prometeu um balanço a uma criança e demorou demais', l: 'Promessa', p: 'Debaixo da tábua tem um nome de criança e a frase "desculpa a demora". Quem pendura está cumprindo uma promessa.', c: 'Eu prometi um balanço para uma menina. Quando ficou pronto, ela já tinha 31 anos. Ela andou assim mesmo, e eu não quis mais atrasar com ninguém.', se: s => s.a >= 45 }
  ] },
// ----------------------------------------------------------------------
{ id: 'tampas', i: '🫙', n: 'As tampas de pote', q: 'Quem some com as tampas de pote da rua inteira?', quem: 'Quem leva as tampas', onde: 'na gaveta dos potes',
  abre: () => 'A rua comparou as gavetas e chegou a um número: 214 potes, nenhuma tampa. Não é distração. Alguém está levando.',
  inc: [
    () => 'Sumiram mais dezoito tampas de pote na rua. Os potes continuam lá, de boca aberta, como quem viu tudo.',
    x => `Uma vizinha escreveu o nome em todas as tampas. Sumiram as tampas. Voltou uma, com um bilhete: ${x.E('Letra bonita.')}`,
    () => 'Alguém devolveu uma tampa de pote na rua. Não serve em pote nenhum. Pode ser um recado.',
    () => 'A rua fez uma feira de troca de tampas. Ninguém tinha tampa para levar. Trocaram olhares.',
    () => 'Uma vizinha comprou um jogo de potes novo e dormiu com as tampas debaixo do travesseiro. Sobraram os potes.',
    () => 'Um vizinho abriu a gaveta e viu uma tampa a mais. Mudou de casa.'
  ],
  fim: 'As tampas de pote pararam de sumir. A rua agora perde os potes. Ninguém tem coragem de investigar.',
  pub: x => `As tampas voltaram em sacos de lixo. A rua passou o domingo tentando achar os pares. Alguns casais se formaram nesse dia, e não só de pote.`,
  seg: x => `Você não contou. No dia seguinte achou na sua gaveta uma tampa para cada pote. Nenhuma pessoa viva tem isso.`,
  conta: x => `Você contou. ${x.N} devolveu tudo e fez uma exposição antes: "Tampas, uma retrospectiva". Teve gente que visitou a própria tampa.`,
  eco: x => `Você perdeu uma tampa de pote. Bateu na porta de ${x.N}, que já veio com ela na mão, sem perguntar qual era.`,
  m: [
    { f: 'Diz que toca bateria e nunca mostrou para ninguém', l: 'Tampa amassada', p: 'Acharam uma tampa devolvida cheia de marcas de baqueta. Quem leva toca escondido.', c: 'Prato de bateria custa uma fortuna. Vocês já ouviram uma tampa de pote boa? A de margarina é um si bemol.' },
    { f: 'Brigou com os irmãos por causa de um pote de vidro', l: 'Partilha', p: 'Numa sacola esquecida tinha um inventário de família: "o pote para um, a tampa para outro". Quem leva perdeu essa briga.', c: 'Na partilha da casa, minha irmã ficou com os potes e eu com as tampas. Achei justo. Aí fui para casa e fiz a conta.', se: s => !s.fam && s.a >= 30 },
    { f: 'Anda montando uma nave no quintal, "por enquanto só o casco"', l: 'Planta do casco', p: 'Voou para a rua uma folha com o desenho de um disco voador e a legenda "faltam 60 tampas".', c: 'O casco leva mil e duzentas. Eu estou em novecentas. Não me perguntem do motor.' },
    { f: 'Odeia sobra de comida e acha que pote é o começo do fim', l: 'Manifesto', p: 'Debaixo da gaveta deixaram um folheto caseiro: "Sem tampa não há sobra. Sem sobra não há culpa."', c: 'Pote com tampa é promessa que ninguém cumpre. Está lá desde o Natal. Eu só estou obrigando vocês a jantar.' },
    { f: 'Faz arte com sucata e espera ser descoberto', fa: 'Faz arte com sucata e espera ser descoberta', l: 'Tampa numerada', p: 'Uma das tampas voltou assinada e numerada, "3 de 900". É trabalho de quem faz arte com sucata.', c: 'É um painel. De longe, é um pôr do sol. De perto, é a vida doméstica de vocês. Eu ia convidar todo mundo.' },
    { f: 'Acredita em tudo que lê sobre fim do plástico', l: 'Recorte de jornal', p: 'Na gaveta deixaram um recorte: "tampa vai virar moeda, diz especialista". Quem leva acreditou e está guardando.', c: 'Li que tampa ia virar moeda. Vocês riem agora. Eu tenho o equivalente a dois apartamentos.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'radio', i: '📻', n: 'A rádio pirata', q: 'De quem é a voz da rádio pirata do bairro?', quem: 'Quem fala na rádio', onde: 'do lado da antena', kno: ['altura'],
  abre: () => 'Uma rádio pirata entrou no ar no bairro. A voz, disfarçada com um pano, deu a previsão do tempo, o preço do tomate e um conselho amoroso para "a moça do portão azul".',
  inc: [
    () => 'A rádio pirata pediu que o dono do carro prata voltasse para casa e pedisse desculpas. Quatro carros prata deram meia-volta.',
    () => 'A rádio pirata do bairro transmitiu uma partida de dominó inteira, ao vivo, com comentarista.',
    () => 'A rádio pirata tocou a mesma música onze vezes "até a pessoa entender". No décimo segundo dia, dois vizinhos se casaram.',
    () => 'A polícia rastreou a rádio pirata até um galinheiro. As galinhas não colaboraram.',
    () => 'A rádio pirata fez uma campanha e achou um cachorro perdido, uma dentadura e o pai de uma pessoa.',
    () => 'A rádio pirata desejou parabéns para você pelo nome completo. Você nem sabia que alguém sabia o do meio.'
  ],
  fim: 'A rádio pirata saiu do ar depois de tocar uma valsa inteira. A frequência agora é só chiado. Tem gente que ouve o chiado.',
  pub: x => `${x.N} pegou uma colher como se fosse microfone, pôs um pano na boca por costume e disse: "Boa noite, bairro". Todo mundo respondeu "boa noite" na mesma hora.`,
  seg: x => `Você não contou. No programa seguinte, a voz dedicou uma música "a quem sabe guardar uma frequência".`,
  conta: x => `Você contou, e a rádio perdeu o pano e ganhou patrocínio da padaria. A audiência diz que ficou comercial.`,
  eco: x => `A rádio pirata mandou um abraço para você "por serviços prestados ao silêncio". ${x.N} estava rouc${x.o} no dia seguinte.`,
  m: [
    { f: 'Sonhava em ser locutor e trabalha com outra coisa', fa: 'Sonhava em ser locutora e trabalha com outra coisa', l: 'Fita de teste', p: 'Do lado da antena acharam uma fita: "teste para locução, tentativa 9". Quem fala na rádio sonhava com isso.', c: 'Eu fiz nove testes para locução. Nove. Aí descobri que antena vende em loja de material elétrico.' },
    { f: 'Dá conselho amoroso para o mundo e está sozinho', fa: 'Dá conselho amoroso para o mundo e está sozinha', l: 'Cartas dos ouvintes', p: 'Acharam um maço de cartas de ouvintes respondidas à mão, uma por uma, com conselhos melhores que os do rádio.', c: 'Eu dou conselho o dia inteiro e ninguém segue. No rádio, com um pano na boca, viram ciência.', se: s => !!s.r && s.a >= 20 },
    { f: 'Conserta aparelho velho que ninguém mais quer', l: 'Válvula', p: 'A antena foi feita com peça de três rádios diferentes, todos mais velhos que o bairro. É de quem conserta aparelho antigo.', c: 'Eu consertei um transmissor. Vocês queriam que eu fizesse o quê, desligasse?' },
    { f: 'Acha que o bairro anda sem assunto', l: 'Pauta', p: 'Voou da laje uma folha com a pauta do programa: "bairro anda calado, puxar conversa".', c: 'As pessoas pararam de se falar. Não brigaram, só pararam. Eu quis ser o assunto do ponto de ônibus.' },
    { f: 'Foi expulso de um coral por "falar entre as músicas"', fa: 'Foi expulsa de um coral por "falar entre as músicas"', l: 'Carta do coral', p: 'Do lado da antena tinha uma carta de um coral, muito educada, pedindo que a pessoa não voltasse.', c: 'No coral disseram que eu falava demais entre as músicas. Eu tirei as músicas.' },
    { f: 'Diz que ouve "vozes de fora" num rádio de cabeceira', l: 'Caderno de sinais', p: 'Acharam um caderno com sinais anotados e a frase "se eles ouvem, eu respondo". Quem fala na rádio tenta contato com alguém de longe.', c: 'A rádio não é para vocês. É para eles. Vocês só estão no caminho. Mas gostei da companhia.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'placas', i: '🪧', n: 'As placas trocadas', q: 'Quem troca as placas das ruas?', quem: 'Quem troca as placas', onde: 'no pé do poste', nd: ['escrita'], kno: ['altura'],
  abre: () => 'Trocaram a placa da sua rua. Agora ela se chama Rua Quem Buzina É Feio. O carteiro entregou tudo do mesmo jeito.',
  inc: [
    () => 'Mais uma placa trocada no bairro: Travessa do Depois Eu Faço. Faz esquina com a Rua do Agora Vai.',
    () => 'A ladeira do bairro ganhou placa nova: Subida do Já Que Eu Vim. Uma moradora mandou imprimir cartão de visita.',
    () => 'A prefeitura trocou as placas de volta. No dia seguinte, a praça se chamava Praça da Prefeitura Que Não Dorme.',
    () => 'Apareceu a placa Beco do Pai Que Saiu Para Comprar Pão, com uma seta de retorno.',
    () => 'O aplicativo de mapa adotou os nomes das placas trocadas. Agora é oficial: você mora na Rua Quem Buzina É Feio.',
    () => 'A avenida ganhou a placa Avenida Calma, Moço. Os acidentes caíram pela metade.'
  ],
  fim: 'As placas do bairro voltaram a ter nome de general. Todo mundo continua dizendo "Quem Buzina É Feio, número 40".',
  pub: x => `Um vereador pediu a palavra para condenar o vandalismo e terminou pedindo uma placa com o nome da mãe dele. ${x.N} anotou.`,
  seg: x => `Você não contou. Dias depois, apareceu uma placa minúscula na sua calçada: "Passagem de Gente Boa".`,
  conta: x => `Você contou. A prefeitura contratou ${x.N} por três meses, para batizar um bairro novo. Tem uma Rua Sem Nome, a pedido.`,
  eco: x => `Placa nova na esquina: Rua Eu Não Disse Nada. ${x.N} passou assobiando para dentro.`,
  m: [
    { f: 'Mora há anos numa rua com o nome de alguém que ninguém conhece', l: 'Biografia', p: 'Colada atrás de uma placa tinha a biografia de um coronel, com a pergunta "e quem é esse?". Quem troca se incomoda com nome de rua.', c: 'A vida inteira eu escrevi "Rua Coronel Não Sei Quem". Fui pesquisar o coronel. Era péssimo. Ele nem morou aqui.' },
    { f: 'Pinta letreiro como passatempo e cobra opinião de todos', l: 'Pincel fino', p: 'O acabamento das letras é de quem pinta letreiro: tem até sombra. Um amador não faz isso.', c: 'Letreiro ninguém mais encomenda. Eu tenho a mão, tenho a tinta e tenho muita opinião.' },
    { f: 'Se perde até com mapa e culpa a prefeitura', l: 'Mapa anotado', p: 'Acharam um mapa do bairro todo riscado, com "aqui eu me perdi" em nove esquinas. Quem troca as placas não acha nem a própria casa.', c: 'Eu me perco. Com nome de general, eu me perco. Agora, na Rua Quem Buzina É Feio eu nunca mais me perdi.' },
    { f: 'Entrou com pedido para dar nome a uma rua e foi negado', l: 'Pedido negado', p: 'Debaixo de uma placa tinha um pedido oficial, negado: homenagear uma merendeira. Quem troca fez o pedido primeiro pelo caminho certo.', c: 'Eu pedi uma rua com o nome da merendeira da escola. Negaram. Disseram que tinha que ser gente importante. Aí eu me irritei.' },
    { f: 'Ganha discussão de trânsito dez minutos depois, em casa', l: 'Lista de respostas', p: 'No pé do poste acharam uma lista chamada "o que eu devia ter dito", e várias já viraram placa.', c: 'Me buzinaram num cruzamento. Eu só pensei na resposta em casa. Achei que merecia ficar registrada.' },
    { f: 'Conta para todo turista uma história falsa sobre o bairro', l: 'Roteiro turístico', p: 'Caiu um roteiro turístico inventado, com lenda para cada esquina. Só falta a placa de duas.', c: 'O bairro não tinha história. Eu arrumei uma. Já passou ônibus de excursão.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'estatua', i: '🗿', n: 'A estátua bem-vestida', q: 'Quem veste a estátua da praça?', quem: 'Quem veste a estátua', onde: 'no pedestal', kno: ['altura'],
  abre: () => 'A estátua do fundador, na praça, apareceu de cachecol e gorro. Fazia frio mesmo, e o cachecol era feito à mão.',
  inc: [
    () => 'A estátua da praça ganhou capa de chuva no primeiro pingo. O resto da praça se molhou.',
    () => 'A estátua da praça apareceu de terno no dia da eleição. Teve onze votos.',
    () => 'Vestiram a estátua da praça de noiva. No fim da semana, de luto. A rua criou várias versões.',
    x => `A estátua da praça ficou de pijama e com um bilhete no peito: ${x.E('Folga.')}`,
    () => 'A estátua da praça apareceu com uma bolsa a tiracolo que combinava com o sapato. Uma revista ligou.',
    () => 'Um homem de fora riu do vestido da estátua da praça. A rua inteira olhou para ele até ele pedir desculpas à estátua.'
  ],
  fim: 'A estátua da praça passou o inverno sem casaco. As pessoas evitam olhar.',
  pub: x => `Foram todos até a praça. ${x.N} subiu no banco e arrumou a gola da estátua, sem dizer nada. Todo mundo entendeu. Uma pessoa perguntou o preço do cachecol.`,
  seg: x => `Você guardou segredo e ganhou um cachecol igual ao da estátua. Quando ${x.o === 'a' && B.G.me.g === 'f' ? 'vocês duas' : 'vocês dois'} estão de cachecol, ${x.N} acha graça sozinh${x.o}.`,
  conta: x => `Você contou. Agora existe uma comissão de figurino, com ata e votação. ${x.N} perdeu a primeira, por causa de um chapéu.`,
  eco: x => `A estátua da praça apareceu de óculos de sol e camisa florida. ${x.N} disse que "o fundador também é filho de Deus" e mudou de assunto.`,
  nd: ['oculos'],
  m: [
    { f: 'Costura roupa para gente que não existe e guarda no armário', l: 'Molde', p: 'No pedestal ficou um molde de papel com as medidas da estátua, folga de manga incluída. É de quem costura de verdade.', c: 'Ele tem a postura perfeita. Nunca engordou, nunca atrasou uma prova. É o melhor cliente que eu já tive.' },
    { f: 'É parente distante do fundador e ninguém acredita', l: 'Árvore genealógica', p: 'Costurada por dentro de um casaco tinha uma árvore genealógica que termina no fundador. É de alguém que se diz parente.', c: 'Ele é meu tio-bisavô. Eu falo isso há anos e vocês riem. Alguém da família tinha que levar um casaco.' },
    { f: 'Sente frio pelos outros e carrega casaco sobrando', l: 'Casaco reserva', p: 'No bolso do casaco da estátua tinha uma lista: "levar um para mim, um para quem esquecer, um para ele".', c: 'Eu passava ali e sentia frio por ele. Um dia levei um cachecol. No outro dia ele estava com uma cara melhor.' },
    { f: 'Perdeu a vaga no desfile da escola e até hoje menciona', l: 'Faixa de desfile', p: 'A estátua apareceu com uma faixa antiga de desfile, a de quem ficou de fora e guardou.', c: 'Eu não pude desfilar. Então eu trouxe a passarela para cá. Ele não anda, mas a praça anda em volta.' },
    { f: 'Conversa com quem não responde, por preferência', l: 'Banquinho', p: 'Atrás do pedestal tem um banquinho gasto e um papel com assuntos para conversar. Quem veste a estátua também conversa com ela.', c: 'Ele escuta. Você já reparou? Fiquei sem graça de só falar de mim e comecei a levar presente.' },
    { f: 'Ganhou um guarda-roupa inteiro de herança e nada serve', l: 'Etiqueta de herança', p: 'Todas as roupas têm a mesma etiqueta de tecido, com um sobrenome antigo. São de um guarda-roupa que alguém herdou.', c: 'Me deixaram um armário cheio, e nada servia em mim. Fui testando nas pessoas. Ele foi o primeiro que não reclamou da cintura.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'relogio', i: '🕰️', n: 'O relógio adiantado', q: 'Quem adianta o relógio da praça em sete minutos?', quem: 'Quem mexe no relógio', onde: 'na casa das máquinas do relógio', kno: ['altura'],
  abre: () => 'O relógio da praça está sete minutos adiantado. A prefeitura acerta, e no dia seguinte são sete de novo. Exatamente sete.',
  inc: [
    () => 'Acertaram o relógio da praça com solenidade e banda. No dia seguinte, sete minutos adiantado. A banda não foi avisada.',
    () => 'O relógio da praça continua sete minutos na frente. O bairro começou a chegar cedo nos lugares e não sabe o que fazer.',
    () => 'Um relojoeiro famoso examinou o relógio da praça e disse que ele está certo. O bairro é que atrasou.',
    x => `Trancaram o relógio da praça. O cadeado apareceu aberto, limpo e com um recado: ${x.E('Sete.')}`,
    () => 'Por causa do relógio da praça, um casal perdeu o ônibus errado e pegou o certo. Eles mandam flores para o relógio.',
    () => 'A prefeitura desistiu e adiantou todos os outros relógios da cidade em sete minutos. O da praça apareceu com quatorze.'
  ],
  fim: 'O relógio da praça está na hora certa. Todo mundo se atrasou, sem saber para quê.',
  pub: x => `A rua foi em peso até a praça, olhou para o relógio e depois para ${x.N}. Alguém perguntou: "Então que horas são?". Ninguém soube responder, e foi uma sensação ótima.`,
  seg: x => `Você não contou. ${x.N} acertou o seu relógio de pulso, sem pedir licença. Sete minutos. Você nunca mais perdeu um ônibus.`,
  conta: x => `Você contou. Houve plebiscito, e os sete minutos ganharam. ${x.N} tomou posse de relojoeir${x.o} oficial, sem salário e com chave.`,
  eco: x => `Você chegou na praça e ${x.N} já estava lá. "Atrasou", ${x.g('ele', 'ela')} disse. Você olhou o relógio e riu até sentar.`,
  m: [
    { f: 'Perdeu um trem importante por sete minutos', l: 'Passagem velha', p: 'Dentro da máquina acharam uma passagem de trem nunca usada, com o horário circulado. A diferença é de sete minutos.', c: 'Eu perdi um trem por sete minutos. Dentro dele ia a pessoa. Eu não quero que aconteça com ninguém deste bairro.', se: s => s.a >= 30 },
    { f: 'Chega antes em todo lugar e fica esperando no carro', l: 'Cadeira dobrável', p: 'Na casa das máquinas tem uma cadeira dobrável e uma garrafa térmica. É de quem sempre chega antes e espera.', c: 'Eu chego antes em tudo. É uma solidão. Achei que se todo mundo viesse sete minutos mais cedo, a gente conversava.' },
    { f: 'Desmonta relógio desde criança e sempre sobra uma peça', l: 'Peça sobrando', p: 'No chão ficou uma engrenagem que não faz falta nenhuma ao relógio. É a marca de quem desmonta e sempre deixa sobrar uma peça.', c: 'Eu consertei esse relógio. Sobrou uma peça. Ele ficou sete minutos melhor, e eu não ia mexer de novo.' },
    { f: 'Tem 33 superstições e todas envolvem o número sete', l: 'Sete nós', p: 'Amarraram um fio com sete nós no ponteiro maior. Quem mexe no relógio acredita em número.', c: 'Sete é o número. Desde que ele está sete na frente, ninguém deste bairro quebrou a perna. Podem conferir.' },
    { f: 'Vendia pão na praça e sabe a rotina de cada um que passa', l: 'Tabela de ônibus', p: 'Colada na porta da máquina tem a tabela do ônibus e a lista de quem sempre perde. Quem mexe conhece a rotina de todos.', c: 'Todo dia as mesmas nove pessoas perdiam o mesmo ônibus. Eu não consigo mudar o ônibus.', se: adulto },
    { f: 'Diz que o dia devia ter um pouco mais', l: 'Conta no papel', p: 'Na parede da máquina tem uma conta a lápis: sete minutos por dia, vezes a vida toda. É de quem acha que o dia é curto.', c: 'Sete minutos por dia dão quase dois dias por ano. Eu estou guardando para vocês. No fim, devolvo.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'patos', i: '🦆', n: 'Os patinhos do chafariz', q: 'Quem enche o chafariz de patinhos de borracha?', quem: 'Quem solta os patinhos', onde: 'na beira do chafariz',
  abre: () => 'O chafariz da praça apareceu com um patinho de borracha. Na semana seguinte eram vinte. Hoje a água é um detalhe.',
  inc: [
    () => 'O chafariz da praça tem mais trinta patinhos de borracha. Um deles usa gravata e fica de costas para os outros.',
    () => 'A prefeitura recolheu os patinhos do chafariz em três caminhões. No dia seguinte apareceu um patinho só, enorme.',
    () => 'Um pato de verdade pousou no chafariz da praça, olhou em volta e foi embora com cara de quem errou de festa.',
    x => `Cada patinho do chafariz veio com um número embaixo. Quem levou o 17 achou um recado: ${x.E('Você demorou.')}`,
    () => 'Teve corrida de patinhos no chafariz. Ganhou um que ninguém tinha inscrito.',
    () => 'Uma excursão de escola contou os patinhos do chafariz: 612. A professora mandou contar de novo e foi tomar um café.'
  ],
  fim: 'O chafariz da praça voltou a ter só água. As crianças olham para ela sem saber o que esperar.',
  pub: x => `${x.N} tirou um patinho do bolso e pôs na mesa. Ele apitou. Foi a confissão mais curta que a rua já viu.`,
  seg: x => `Você não contou. No seu banheiro apareceu um patinho com a sua cara. Você prefere não saber como entrou.`,
  conta: x => `Você contou, e a prefeitura oficializou o Dia do Patinho. ${x.N} cortou a fita, que era amarela e apitou.`,
  eco: x => `Um patinho novo, de coroa, estreou no chafariz. ${x.N} aplaudiu com um entusiasmo que ninguém achou proporcional.`,
  m: [
    { f: 'Comprou "um pacote" na internet sem ler a quantidade', l: 'Nota fiscal', p: 'Na beira do chafariz ficou uma nota fiscal: 1 pacote, 10.000 unidades. É de quem não leu a quantidade.', c: 'Dizia "um pacote". Chegaram dez mil. Eu já dei para todo mundo que eu conheço, e eu nem gosto de pato.' },
    { f: 'Tem medo de banheira e não conta o motivo', l: 'Banheira tapada', p: 'O primeiro patinho tem um nome escrito e uma data antiga de "perdido no ralo". Quem solta os patinhos perdeu um na infância.', c: 'O meu desceu pelo ralo quando eu tinha cinco anos. Eu ouvi ele apitar até o fim do cano. Esses são para ele não ficar só, se aparecer.' },
    { f: 'Estuda corrente marítima por conta própria e desenha setas', l: 'Mapa de setas', p: 'Acharam um mapa do encanamento da cidade cheio de setas, com a frase "ver onde saem". Quem solta os patinhos estuda corrente.', c: 'É ciência. Eu solto aqui e anoto onde aparecem. Um saiu no banheiro do prefeito. Eu publiquei um artigo.' },
    { f: 'Acha a cidade cinza e reclama disso em toda conversa', l: 'Paleta', p: 'No meio dos patinhos tinha um cartão de loja de tinta com um amarelo só, circulado. Quem solta quer pôr cor na praça.', c: 'Esta praça é cinza. O céu é cinza. Eu pedi flores e disseram que não tinha verba. Eu tinha verba para borracha.' },
    { f: 'Perdeu a eleição da associação e prometeu "uma oposição colorida"', l: 'Adesivo de campanha', p: 'Um dos patinhos tinha um adesivo velho de campanha da associação de moradores. É de quem perdeu a eleição.', c: 'Eu perdi a eleição da associação por um voto. Cada pato é um eleitor que eu imagino. Hoje eu ganhava com folga.', se: adulto },
    { f: 'Faz rir qualquer criança e fica sério perto de adulto', fa: 'Faz rir qualquer criança e fica séria perto de adulto', l: 'Contagem de risadas', p: 'Riscaram tracinhos na pedra do chafariz, com a legenda "crianças que riram hoje". É alguém que só quer isso.', c: 'Tinha um menino que nunca ria. Eu pus um patinho, ele riu. Aí fiquei com medo de um só não bastar.' }
  ] },
// ----------------------------------------------------------------------
{ id: 'wifi', i: '📶', n: 'O wi-fi que manda recado', q: 'De quem é a rede de wi-fi que manda recado?', quem: 'O dono da rede', onde: 'do lado do roteador escondido', min: 12, nd: ['escrita'],
  abre: () => 'Apareceu uma rede de wi-fi nova na rua: "Eu vi o que você fez no churrasco". Seis pessoas trocaram de calçada.',
  inc: [
    () => 'A rede misteriosa da rua mudou de nome para "Fulano ronca, eu tenho provas". Três Fulanos se manifestaram.',
    () => 'A rede misteriosa agora se chama "Devolve a escada, você sabe quem é". Devolveram cinco escadas.',
    () => 'A rede misteriosa da rua amoleceu: agora se chama "Hoje eu só queria um abraço". Ganhou uns quatro, por aproximação.',
    () => 'A rua tentou adivinhar a senha da rede misteriosa. Depois da centésima tentativa, ela mudou de nome para "Esquenta, esquenta, esfriou".',
    () => 'A rede misteriosa da rua se chamou "Tá chovendo, recolhe a roupa" durante vinte minutos. Salvou onze varais.',
    () => 'A rede misteriosa agora se chama "Parabéns, você conseguiu". A rua inteira acha que é com ela.'
  ],
  fim: 'A rede misteriosa sumiu da lista de wi-fi. A última versão dizia "Foi bom, gente". Sobraram as de sempre, com número e sem graça.',
  pub: x => `Os celulares apitaram juntos: a rede agora se chamava "Tá bom, sou eu". ${x.N} guardou o aparelho no bolso com muita calma.`,
  seg: x => `Você não contou. A rede mudou de nome para "Tem gente fina nesta rua", e o seu celular conectou sozinho.`,
  conta: x => `Você contou. ${x.N} abriu a senha para todo mundo: era "obrigadoporperguntar". Ninguém nunca tinha perguntado.`,
  eco: x => `A rede misteriosa apareceu de novo na lista: "Só nós dois sabemos". ${x.N} mora perto do sinal, e você tem sinal ótimo.`,
  m: [
    { f: 'Presta suporte técnico para a família inteira sem ninguém agradecer', l: 'Chamado nº 340', p: 'Colado no roteador tinha um papel: "chamado 340, mãe, impressora, ninguém agradeceu". É de quem dá suporte de graça.', c: 'Eu arrumei a internet de cada pessoa desta rua. Ninguém disse obrigado. Aí eu pensei: eu tenho um meio de comunicação.' },
    { f: 'Cansou de mandar mensagem e ser deixado no visto', fa: 'Cansou de mandar mensagem e ser deixada no visto', l: 'Visto às 14h', p: 'No roteador tem uma lista de gente que visualizou e não respondeu. É longa. É de quem cansou de esperar resposta.', c: 'Eu mandava mensagem e ficavam no visto. O nome do wi-fi todo mundo lê. E ninguém pode me deixar no visto.' },
    { f: 'Emprestou uma escada em tempos remotos e nunca superou', l: 'Recibo da escada', p: 'Embaixo do roteador tinha um recibo de empréstimo de escada, vencido há muitos anos e com juros calculados.', c: 'Começou por causa de uma escada. Eu só queria a escada. Depois eu vi que funcionava.' },
    { f: 'Escreve diário e tem pavor de que alguém leia', l: 'Diário', p: 'O roteador estava em cima de um diário com cadeado, e o nome da rede é sempre a primeira frase do dia.', c: 'É o meu diário. Eu escrevo uma linha por dia e deixo no ar. É mais fácil quando a pessoa não sabe que é minha.' },
    { f: 'Foi técnico de telefonia e guarda o crachá', fa: 'Foi técnica de telefonia e guarda o crachá', l: 'Crachá', p: 'Atrás do roteador esqueceram um crachá velho de companhia telefônica, com a foto comida pelo sol.', c: 'Trinta anos subindo em poste para vocês falarem com os outros. Eu achei que uma vez podia falar também.', se: s => s.a >= 45 },
    { f: 'Inventa manchete para tudo o que acontece em casa', l: 'Manchetes', p: 'Acharam uma pilha de manchetes caseiras, tipo "Gato derruba copo e culpa o vento". Quem batiza a rede tem alma de jornal.', c: 'Eu sempre quis um jornal. O jornal custa caro. O nome da rede tem 32 letras e é de graça.' }
  ] }
];

// ======================================================================
// CASOS SOBRE VOCÊ: o culpado é o jogador, por algo que ele fez de verdade décadas antes (d = feito guardado em G.mq.f)
// x também tem: y (ano do feito), a (idade na época), n (anos que passaram)
// ======================================================================
D.EU = {
  cimento: { i: '🖐️', n: 'A mãozinha no cimento', q: 'De quem é a mãozinha no cimento da praça?', onde: 'do lado da marca', oque: 'deixou a mão no cimento',
    abre: x => `A marca de uma mãozinha no cimento da praça virou atração. Dizem que dá sorte, e já tem fila. Do lado está riscado o ano: ${x.y}. De quem é a mão, cada um tem um palpite.`,
    upd: ['A prefeitura cercou a mãozinha da praça com corda vermelha e pôs um vigia. No fim do turno, ele também fez um pedido.', 'Um casal se casou em cima da mãozinha do cimento. O padre pediu, por favor, para ninguém pisar no dedão.', 'Uma especialista disse na TV que a mãozinha da praça era de "alguém com futuro". Não quis dizer qual.', 'Venderam chaveiro da mãozinha da praça na feira. Você comprou um. Achou caro.'],
    idc: x => `Mediram a palma: a mão é de uma criança de uns ${x.a} anos.`, mc: m => `A marca é de uma mão ${m}.`, foto: 'com a mão cheia de cimento e uma cara de quem não fez nada',
    conf: x => `Você pôs a mão em cima da marca, na frente da fila inteira. Não cabia mais, mas o dedinho torto era igual. A praça ficou muda. Aí um menino perguntou se você dava autógrafo.`,
    leva: x => `Você entrou na fila como todo mundo, encostou a mão na marca e fez um pedido. O vigia disse que dava sorte. Você disse que imaginava.` },
  arvore: { i: '🌳', n: 'A árvore da avenida', q: 'Quem plantou a árvore no meio da avenida?', onde: 'no tronco', oque: 'plantou a árvore',
    abre: x => `A árvore que nasceu no meio da avenida em ${x.y} passou dos quinze metros e já desviou duas linhas de ônibus. A prefeitura quer saber quem plantou, e não diz se é para multar ou para dar medalha.`,
    upd: ['A árvore da avenida derrubou uma fruta no carro do prefeito. A oposição lançou a candidatura da árvore.', 'Tentaram cortar a árvore da avenida. A rua inteira abraçou o tronco, e o homem da motosserra acabou abraçando também.', 'A árvore da avenida saiu no guia turístico: quatro estrelas, "sombra impecável".', 'Um engenheiro calculou o trajeto da avenida sem a árvore. Economizava onze segundos. Vaiaram o engenheiro.'],
    idc: x => `Numa foto da época dá para ver pegadas em volta da muda. São de criança, de uns ${x.a} anos.`, mc: m => `O buraco foi cavado com uma colher, por alguém que usa a mão ${m}.`, foto: 'de joelhos no canteiro, com uma colher de sopa na mão',
    conf: x => `Você assumiu na prefeitura. O funcionário abriu uma gaveta com a multa e a medalha, olhou pela janela para a sombra da árvore e te deu a medalha. A multa ele guardou "para o caso de você plantar outra".`,
    leva: x => `Você não contou. De tardinha foi até lá, sentou encostad${x.o} no tronco e ficou ouvindo as pessoas elogiarem a sombra. Foi a melhor discussão de família que você já ouviu.` },
  rosas: { i: '🌹', n: 'As rosas de Dona Cotinha', q: 'Quem levou as rosas de Dona Cotinha?', onde: 'no caderno de Dona Cotinha', oque: 'levou as rosas',
    abre: x => `A neta de Dona Cotinha achou um caderno da avó: quarenta páginas investigando quem levou as rosas do jardim em ${x.y}. A última linha diz: "Só queria saber se a mãe gostou".`,
    upd: ['A neta de Dona Cotinha colou cartazes na rua: "Procura-se quem levou as rosas. Não é para brigar".', 'Leram um trecho do caderno de Dona Cotinha na missa. Metade dos presentes confessou outras coisas.', 'A neta de Dona Cotinha replantou o jardim da avó. Deixou o portão aberto de propósito.', 'O jornal do bairro publicou o caderno de Dona Cotinha em capítulos. O suspense do capítulo 6 é a melhor coisa que o jornal já fez.'],
    idc: x => `No caderno, Dona Cotinha desenhou a pegada do canteiro em tamanho real. É de criança de uns ${x.a} anos.`, mc: m => `Segundo o caderno, as hastes foram quebradas com a mão ${m}.`, foto: 'com um buquê maior que o corpo, correndo',
    conf: x => `Você contou à neta. Ela abriu o caderno na última página e esperou. "Gostou", você disse. Ela anotou, pôs a data e fechou o caso.`,
    leva: x => `Você não contou. No Dia das Mães seguinte, deixou um buquê de rosas no portão de Dona Cotinha, sem cartão. A neta achou e escreveu no caderno uma linha só: "Devolveram".` },
  vidraca: { i: '⚽', n: 'A bola na parede', q: 'De quem é a bola que quebrou a janela de Dona Cotinha?', onde: 'na etiqueta da bola', oque: 'quebrou a janela',
    abre: x => `Reformaram a casa que foi de Dona Cotinha e acharam uma bola murcha guardada dentro de um armário embutido, com etiqueta: "${x.y}, janela da frente. Aguardando o dono".`,
    upd: ['A bola de Dona Cotinha ficou exposta na padaria. Catorze pessoas já disseram "não fui eu" sem ninguém perguntar.', 'Encheram a bola achada na casa de Dona Cotinha. Ela aguentou um minuto e fez um som de suspiro.', 'Fizeram uma reconstituição da janela quebrada de Dona Cotinha. Quebraram a janela nova.', 'Acharam também o recibo do vidraceiro de Dona Cotinha. Com correção, dava para trocar a fachada.'],
    idc: x => `Pela altura do chute e pela fuga por baixo da cerca, era uma criança de uns ${x.a} anos.`, mc: m => `Na cerca ficou a marca de quem se apoiou para pular: mão ${m}.`, foto: 'no meio da rua, com a perna ainda no ar e a boca aberta',
    conf: x => `Você foi buscar a bola. Os donos novos te entregaram com uma solenidade boba e bonita. Junto veio um bilhete de Dona Cotinha, dobrado em quatro: "O chute foi lindo".`,
    leva: x => `Você não contou. Mas um dia um menino quebrou uma janela na sua rua e saiu correndo, e você jurou para o dono da casa que não tinha visto nada. Era uma dívida antiga.` },
  correio: { i: '💌', n: 'O correio elegante', q: 'Quem mandou o correio elegante que virou casamento?', onde: 'no verso do bilhete', oque: 'mandou o correio elegante',
    abre: x => `Um casal da cidade comemora bodas e quer agradecer a quem mandou o correio elegante que juntou os dois, na festa junina de ${x.y}. Um sempre achou que tinha sido o outro. Não foi nenhum dos dois.`,
    upd: ['O casal do correio elegante deu entrevista. O bilhete está numa moldura, na sala, no lugar da foto do casamento.', 'Já são três netos por causa do correio elegante anônimo. Um deles se chama Arraiá. É apelido, mas pegou.', 'O casal do correio elegante deixou uma cadeira vazia na festa de bodas, com a plaquinha "autoria".', 'Uma padaria fez um bolo em homenagem ao correio elegante anônimo. Tinha um ponto de interrogação de marzipã.'],
    idc: x => `Pela letra redonda e pelos erros, quem escreveu tinha uns ${x.a} anos.`, mc: m => `A tinta borrou para o lado: quem escreveu usa a mão ${m}.`, foto: 'atrás da barraca do milho, com quinze bilhetes na mão e segurando o riso',
    conf: x => `Você contou que eram quinze bilhetes, todos de zoeira. O casal se olhou por um tempo. "Então foi sem querer", disseram, quase juntos, e te deram o maior pedaço do bolo.`,
    leva: x => `Você brindou com todo mundo "à autoria" e comeu três pedaços de bolo, em pé, ao lado da cadeira vazia. Tem coisa que funciona melhor sem explicação.` },
  agenor: { i: '💘', n: 'O bilhete do Seu Agenor', q: 'Quem escreveu o bilhete de amor do Seu Agenor?', onde: 'no canto do bilhete', oque: 'escreveu o bilhete',
    abre: x => `Seu Agenor, que cuidava da cantina da escola, guardou por ${x.n} anos um bilhete de amor sem assinatura. A família pôs numa moldura e procura quem escreveu.`,
    upd: ['A família do Seu Agenor contou que ele levava o bilhete na carteira, atrás do documento, e mostrava os dois.', 'O bilhete do Seu Agenor foi lido na rádio. Pediram bis, e a rádio não costuma dar bis de bilhete.', 'Descobriram que Seu Agenor comprou uma camisa nova para toda festa junina depois do bilhete. São muitas camisas.', 'Uma professora de português analisou o bilhete do Seu Agenor: "três erros e nenhuma mentira".'],
    idc: x => `Pela letra e pelo papel de fichário, quem escreveu tinha uns ${x.a} anos.`, mc: m => `A tinta borrou para o lado: quem escreveu usa a mão ${m}.`, foto: 'na fila da cantina, olhando para o lado errado, com um bilhete dobrado na mão',
    conf: x => `Você contou que o bilhete tinha ido parar na cantina por engano. A filha do Seu Agenor riu até chorar, depois só chorou. "Ele penteava o cabelo toda festa junina por causa disso", disse. E te pediu para não contar a mais ninguém.`,
    leva: x => `Você foi ver o bilhete, leu a sua letra de adolescente e disse à família que devia ser de alguém muito especial. Eles concordaram. Você saiu andando mais ret${x.o}.` },
  dente: { i: '🦷', n: 'O dente na caixinha', q: 'De quem é o dente de leite da caixinha?', onde: 'na tampa da caixinha', oque: 'guardou o dente',
    abre: x => `Numa reforma aqui perto, um pedreiro abriu uma caixinha, achou um dente de leite e gritou. Na tampa tinha o ano: ${x.y}. A rua quer saber de quem é, e já tem gente acendendo vela.`,
    upd: ['O dente da caixinha foi para uma vitrine na associação de moradores. A fila da vitrine é maior que a da vacina.', 'Um dentista examinou o dente da caixinha e disse que a pessoa "não devia ter largado o fio dental".', 'Uma fada do dente de festa infantil foi interrogada sobre a caixinha. Tinha álibi.', 'Uma novela usou a história do dente da caixinha. Na novela, o dono era gêmeo.'],
    idc: x => `É um dente da frente. Cai por volta dos ${x.a} anos.`, mc: m => `A caixinha foi amarrada por alguém que usa a mão ${m}.`, foto: 'sorrindo com uma janela no lugar do dente da frente',
    conf: x => `Você disse que o dente era seu. O pedreiro pediu para ver. Você abriu a boca, ele conferiu com a lanterna do celular, tirou o capacete e te deu um abraço emocionado.`,
    leva: x => `Você não disse nada. O dente continua na vitrine, com a plaquinha "origem desconhecida". De vez em quando você passa lá e dá uma olhada, com a língua no lugar.` },
  parede: { i: '🖍️', n: 'O mural da casa antiga', q: 'Quem pintou o mural da casa antiga?', onde: 'no rodapé', oque: 'desenhou na parede',
    abre: x => `Descascaram a parede de uma casa antiga e, debaixo de cinco demãos de tinta, apareceu um mural de ${x.y}. Um crítico chamou de "a fase mais sincera da nossa pintura" e procura quem fez.`,
    upd: ['Cobraram ingresso para ver o mural da casa antiga. O crítico falou quarenta minutos sobre "a figura do canto". Ninguém sabe o que é a figura do canto.', 'Uma faculdade abriu um seminário sobre o mural da casa antiga. Saiu briga na parte dos cachorros.', 'Tentaram restaurar o mural da casa antiga e "melhoraram" o sol. A cidade fez luto de três dias pelo sol antigo.', 'Imprimiram o mural da casa antiga numa camiseta. Você ganhou uma e achou o desenho familiar.'],
    idc: x => `O desenho para a uns 80 centímetros do chão. Quem fez tinha uns ${x.a} anos.`, mc: m => `O traço é de quem segura a canetinha com a mão ${m}.`, foto: 'na frente da parede, de canetinha na mão e orgulho na cara',
    conf: x => `Você foi à exposição, parou na frente da parede e disse: "É meu. Eu tinha ${x.a} anos". O crítico olhou a obra, olhou para você e perguntou, baixinho, o que era a figura do canto. Você também nunca soube.`,
    leva: x => `Você ouviu a palestra inteira do crítico sobre "a solidão da figura do canto". No fim, aplaudiu de pé. Era um cachorro, você tem quase certeza.` }
};

// ======================================================================
// CASOS-RELÂMPAGO: 3 suspeitos, 2 pistas, um palpite
// ======================================================================
// casos do filho curioso (x.K é a criança que investiga)
D.FILHO = [
  { i: '🍮', n: 'O caso do pudim', t: x => `Sumiu meio pudim. ${x.K} vestiu um casaco seu, pegou uma lupa de brinquedo e trancou a cozinha.`, ok: x => `Era ${x.N}. "Eu só ia acertar a beirada", disse. ${x.K} anotou no caderno: "confessou sob pudim".` },
  { i: '📺', n: 'O caso do controle remoto', t: x => `O controle da TV está sumido há dois dias. ${x.K} montou uma delegacia embaixo da mesa.`, ok: x => `Era ${x.N}, que escondeu o controle para ver um programa em paz. O controle estava na geladeira, ao lado do queijo.` },
  { i: '🧦', n: 'O caso da meia sozinha', t: x => `Sete meias ficaram sem par na mesma semana. ${x.K} fez um mural com barbante e meia.`, ok: x => `Era ${x.N}, que usa meia trocada de propósito "para a vida não ficar previsível". ${x.K} achou o motivo suspeito e respeitável.` },
  { i: '🍪', n: 'O caso do pote de biscoito', t: x => `O pote de biscoito amanheceu com três biscoitos e um recado de socorro. ${x.K} isolou a área com papel higiênico.`, ok: x => `Era ${x.N}. O recado de socorro também. ${x.K} deu voz de prisão e, depois, um biscoito.` },
  { i: '🎂', n: 'O caso do dedo no bolo', t: x => `Alguém passou o dedo na cobertura do bolo antes do parabéns. ${x.K} pediu que ninguém saísse da cidade.`, ok: x => `Era ${x.N}, que mostrou o dedo limpo rápido demais. ${x.K} pediu para ver o outro.` },
  { i: '🖍️', n: 'O caso do bigode no retrato', t: x => `O retrato da família apareceu com um bigode de canetinha em todo mundo. ${x.K} jura inocência e quer provar.`, ok: x => `Era ${x.N}. Ficou tão bem-feito que o retrato vai continuar assim.` },
  { i: '🪴', n: 'O caso da planta mudada', t: x => `A planta da sala aparece cada dia num lugar. ${x.K} desconfia da planta, mas aceita outros nomes.`, ok: x => `Era ${x.N}, que lê em voz alta para a planta e procura a melhor luz. ${x.K} pediu para assistir.` },
  { i: '🔋', n: 'O caso das pilhas', t: x => `Todos os aparelhos da casa estão sem pilha. ${x.K} fez cartões de visita e começou os interrogatórios.`, ok: x => `Era ${x.N}, que está guardando pilha "para uma emergência". A emergência era a lanterna de procurar pilha.` },
  { i: '🥚', n: 'O caso do ovo cozido', t: x => `Alguém guardou um ovo cozido no meio dos crus. ${x.K} testou a teoria no chão da cozinha, várias vezes.`, ok: x => `Era ${x.N}. O chão levou uma hora para ficar limpo, e ${x.K} assinou o relatório com gema.` }
];
// casos da agência (detetive particular; x.C é o cliente)
D.AGENCIA = [
  { i: '🦜', n: 'O papagaio que sabia a senha', t: x => `${x.C} jura que alguém ensinou a senha do cofre ao papagaio. O papagaio não fala sem um biscoito.`, ok: x => `Foi ${x.N}. O papagaio, quando viu, disse "oi, sóci${x.o}".` },
  { i: '🎂', n: 'O bolo mordido', t: x => `O bolo de casamento de ${x.C} chegou com uma mordida no andar de cima. A festa começa em duas horas.`, ok: x => `Foi ${x.N}, que tinha uma marca de glacê onde ninguém costuma ter glacê. Viraram o bolo para a parede e casaram.` },
  { i: '🚲', n: 'A bicicleta que volta limpa', t: x => `A bicicleta de ${x.C} some toda semana e volta lavada, com o pneu cheio. ${x.C} quer que pare, mas não muito.`, ok: x => `Foi ${x.N}, que usa para visitar a mãe e devolve melhor do que pegou. O cliente mandou fazer uma cópia da chave.` },
  { i: '🎤', n: 'O karaokê fantasma', t: x => `Alguém liga o karaokê do salão e canta a mesma música até o fim. ${x.C} só quer dormir.`, ok: x => `Foi ${x.N}, que ensaia para uma apresentação que não tem data. O cliente marcou a data. Só para acabar com o ensaio.` },
  { i: '🎩', n: 'A peruca do maestro', t: x => `A peruca do maestro sumiu no intervalo do concerto. ${x.C} pede discrição e uma toalha.`, ok: x => `Foi ${x.N}, "para ver como ficava". Ficava bem, e foi isso que complicou a devolução.` },
  { i: '🎱', n: 'A pedra do bingo', t: x => `No bingo da paróquia, a pedra 22 não sai há oito meses. ${x.C} desconfia de gente de dentro.`, ok: x => `Foi ${x.N}, que tinha a pedra no chaveiro, por amuleto. O bingo acumulado saiu na semana seguinte, para o cliente.` },
  { i: '🥟', n: 'O recheio trocado', t: x => `Todos os pastéis de queijo da feira vieram com recheio de vento. ${x.C}, dono da barraca, chora em público.`, ok: x => `Foi ${x.N}, que estava guardando o queijo "para um projeto". O projeto era uma pizza.` },
  { i: '🧳', n: 'A mala trocada', t: x => `${x.C} recebeu no aeroporto uma mala igual à sua, cheia de sinos. Alguém sabe por quê.`, ok: x => `Foi ${x.N}, que vende sino por atacado e nunca olha a etiqueta. Destrocaram as malas na calçada, sem nenhum silêncio.` },
  { i: '🖼️', n: 'O quadro que piscou', t: x => `${x.C} contratou você porque o retrato do avô piscou. Duas vezes. Uma delas foi para a visita.`, ok: x => `Foi ${x.N}, que fez um furo no quadro para espiar o jogo na TV da sala. O avô nunca tinha sido tão participativo.` },
  { i: '🐓', n: 'O galo das três ruas', t: x => `Alguém leva o galo de ${x.C} para cantar em outra rua. O galo volta com cara de quem ganhou cachê.`, ok: x => `Foi ${x.N}, que tem um vizinho para acordar e pouca coragem. O galo está em negociação.` }
];

// ======================================================================
// TEXTOS DAS CENAS (acusar, errar, pedir desculpas)
// ======================================================================
D.CENA = {
  junina: [
    x => `No meio da festa junina, você pediu o microfone do bingo e apontou para ${x.N}.`,
    x => `A música parou para o sorteio da rifa. Você aproveitou o silêncio e disse um nome: ${x.N}.`,
    x => `Entre a pescaria e a barraca do milho, você subiu num banco e acusou ${x.N}.`,
    x => `Você esperou o fim da quadrilha, tirou o chapéu de palha e apontou para ${x.N}.`
  ],
  festa: [
    x => `Na festa da rua, você subiu numa cadeira de plástico e apontou para ${x.N}. A cadeira aguentou.`,
    x => `Na festa da rua, você desligou a caixa de som, bateu palmas duas vezes e disse um nome: ${x.N}.`,
    x => `Você pediu a palavra na festa da rua, entre o bolo e a rifa, e acusou ${x.N}.`
  ],
  grupo: [
    x => `Você escreveu no grupo: "Já sei quem é". Esperou os 87 ficarem on-line e marcou ${x.N}.`,
    x => `Você mandou no grupo um áudio de quatro minutos, com um nome no final: ${x.N}.`,
    x => `Você trocou a foto do grupo por uma de ${x.N}, com uma lupa desenhada em cima.`
  ],
  almoco: [
    x => `No almoço de domingo, você bateu com o garfo no copo, esperou o silêncio e acusou ${x.N}.`,
    x => `Entre o arroz e a sobremesa, você disse: "Tem alguém nesta mesa que sabe". E olhou para ${x.N}.`,
    x => `Você esperou ${x.N} servir a salada e fez a acusação com a boca meio cheia, para parecer casual.`
  ],
  cafe: [
    x => `Você chamou ${x.N} para um café, esperou a segunda xícara e perguntou baixinho.`,
    x => `Num banco afastado, com dois cafés no copo de plástico, você disse a ${x.N} o que sabia.`,
    x => `Você acompanhou ${x.N} até a esquina e, na hora do tchau, falou.`
  ],
  leite: [
    x => `Você chamou ${x.N} num canto, com dois copos de leite, e falou tudo de uma vez.`,
    x => `Você puxou ${x.N} pela manga até o corredor e perguntou baixinho.`
  ],
  video: [
    x => `Você ligou por vídeo para ${x.N}, mostrou o quadro de cortiça para a câmera e fez a pergunta.`,
    x => `A ligação para ${x.N} travou bem na hora da acusação. Você repetiu, mais alto.`
  ],
  carta: [
    x => `Você escreveu uma carta a ${x.N}, com as pistas numeradas e uma pergunta no fim. A resposta veio em três semanas.`,
    x => `Você mandou uma carta a ${x.N}. Uma página de prova, uma linha de acusação e um "abraços".`
  ],
  tumulo: [
    x => `Você levou flores ao túmulo de ${x.N}, olhou para os lados e perguntou em voz alta.`,
    x => `Você procurou a família de ${x.N}, pediu licença e contou o que tinha descoberto.`
  ]
};
// a confissão (x.c é a fala)
D.CONFESSA = [
  x => `${x.Ele} olhou para os lados, suspirou e disse: "${x.c}"`,
  x => `${x.Ele} ficou um tempo sem falar. Depois riu, de alívio. "${x.c}"`,
  x => `"Demorou", disse ${x.ele}. "${x.c}"`,
  x => `${x.Ele} tentou negar por uns três segundos e desistiu. "${x.c}"`,
  x => `${x.Ele} se sentou, pediu um copo d'água e contou. "${x.c}"`
];
D.CONFESSA_G = [
  x => `Apareceu "digitando…" durante onze minutos. Aí veio: "${x.c}"`,
  x => `${x.N} mandou um joinha, apagou o joinha e escreveu: "${x.c}"`,
  x => `${x.N} respondeu com um áudio, com panela de pressão no fundo: "${x.c}"`,
  x => `${x.N} saiu do grupo, voltou e escreveu: "${x.c}"`
];
D.CONFESSA_M = [
  x => `A família achou, no fundo de uma gaveta, um envelope com "para quem descobrir" escrito. Dentro, a letra de ${x.N}: "${x.c}"`,
  x => `A família não se espantou. "${x.Ele} dizia que um dia alguém vinha buscar." E te entregaram um papel dobrado: "${x.c}"`
];
D.CONFESSA_C = [
  x => `A resposta de ${x.N} cabia em meia página: "${x.c}"`,
  x => `${x.N} respondeu no verso da sua própria carta: "${x.c}"`
];
// errou: como a cena desaba (públicas)
D.DESABA = {
  junina: ['A sanfona recomeçou antes da hora, por pena de você.', 'Alguém gritou "olha a cobra", e pela primeira vez ninguém disse que era mentira.', 'O locutor do bingo pigarreou e cantou a próxima pedra. Era a 13.'],
  festa: ['A música voltou sozinha, mais alta do que estava.', 'Uma criança começou a aplaudir e foi retirada.', 'Ofereceram para você uma cadeira, um copo d\'água e uma saída.'],
  grupo: ['O grupo mudou de nome para "Presunção de Inocência".', 'Vieram 41 figurinhas em sequência. Você era a personagem de 40.', 'O administrador silenciou o grupo "por respeito". Por respeito a quem, ele não disse.'],
  almoco: ['Alguém perguntou se tinha mais arroz. Ninguém queria arroz.', 'Durante um minuto, só se ouviu talher.', 'A sobremesa foi servida em pé, com cada um olhando para o próprio prato.']
};
D.APELIDO = ['Lupa Embaçada', 'Pista Fria', 'Achômetro', 'Inspetor Quase', 'Dedo Nervoso'];
// o que a pessoa inocente escondia (é por isso que parecia suspeita)
D.SEGREDO = [
  x => 'estava na aula de sapateado que esconde de todo mundo há dois anos',
  x => `estava no cinema, sozinh${x.o}, vendo desenho animado pela quarta vez`,
  x => `estava aprendendo a nadar, de boia, na turma das crianças`,
  x => 'estava num karaokê de outro bairro, onde atende por outro nome',
  x => 'estava chorando no final de uma novela, com a cortina fechada',
  x => 'estava devolvendo um livro à biblioteca com muitos anos de atraso e um pedido de desculpas ensaiado',
  x => `estava num concurso de ovo cozido, em que ficou em segundo lugar`,
  x => 'estava jogando dominó contra três freiras, e perdendo',
  x => 'estava montando um quebra-cabeça de cinco mil peças que ia ser surpresa para você',
  x => 'estava na academia, fato que tinha pedido para ninguém espalhar',
  x => 'estava visitando uma samambaia que deixou com a vizinha e de quem sente falta',
  x => `estava num grupo de apoio para quem compra coisa em promoção`,
  x => 'estava ensaiando no espelho um elogio que queria fazer a você',
  x => 'estava dormindo no ônibus e foi parar no ponto final, de novo'
];
// apelos do jogador (pedido de desculpas): adulto e menor
D.DESCULPA = {
  bolo: x => [`${x.N} leu "foi mal" na cobertura, cortou o pedaço do "mal" e te devolveu.`, `${x.N} aceitou o bolo e disse que o caso estava encerrado depois da segunda fatia.`, `Escreveram "foi mau" na cobertura. ${x.N} riu tanto do erro que esqueceu do seu.`],
  carro: x => [`O carro de som passou três vezes pedindo perdão em seu nome. Na terceira, ${x.N} foi à janela mandar parar, já rindo.`, `O carro de som leu a sua mensagem e, no embalo, anunciou uma oferta de pamonha. ${x.N} perdoou você e comprou duas.`, `O carro de som errou a rua e pediu desculpas a um desconhecido, que perdoou. ${x.N} soube e achou justo.`],
  carta: x => [`Você escreveu quatro páginas à mão. ${x.N} respondeu com uma linha: "Tudo bem. Sua letra é horrível."`, `${x.N} guardou a sua carta. Você sabe porque ${x.ele} cita trechos.`, `Sua carta de desculpas começava com "como qualquer pessoa razoável, eu...". ${x.N} parou aí, riscou o começo e perdoou o resto.`],
  teatro: x => [`Você disse que era ensaio de uma peça. Ninguém acreditou, mas três pessoas perguntaram quando estreia.`, `Você jurou que era teatro. ${x.N} pediu para ver o texto. Você passou a noite escrevendo um.`, `Você fez uma reverência e disse "obrigad${x.mo}, até amanhã". Aplaudiram por educação. ${x.N}, não.`],
  desenho: x => [`Você fez um desenho de vocês dois de mãos dadas. ${x.N} pôs na geladeira, do lado do ímã de pizza.`, `Seu desenho de desculpas tinha um sol sorrindo e ${x.N} com três braços. Funcionou.`]
};
// "e se fui eu?" nos casos em que não foi
D.FUI_EU = [
  x => `Você confessou, para ver no que dava. ${x.W} te olhou com carinho: "${x.o === 'a' ? 'Querida' : 'Querido'}, você perde a chave de casa toda semana".`,
  x => `Você assumiu a culpa. Perguntaram como você fez. Você também quis saber.`,
  x => `Você se entregou no mercadinho. O dono pediu que você saísse da fila se não fosse comprar nada.`,
  x => `Você confessou por escrito e assinou. Devolveram com uma correção: "Boa tentativa".`,
  x => `Você disse "fui eu". ${x.W} riu, parou, pensou e riu de novo.`
];
// álibi: x.N está fora da lista, com prova que não depende da palavra de ninguém
D.ALIBI = [
  x => `No dia, ${x.N} estava no pronto-socorro com um grão de milho no ouvido. Tem a pulseirinha e tem o milho.`,
  x => `No dia, ${x.N} ficou pres${x.o} num elevador de shopping com um coral inteiro. Saiu no jornal, com foto.`,
  x => `No dia, ${x.N} estava num casamento em outra cidade e aparece em todas as fotos, inclusive nas que não devia.`,
  x => `No dia, ${x.N} tirou um siso e passou horas respondendo "ahn". Existe vídeo.`,
  x => `No dia, ${x.N} ganhou um bingo na frente de oitenta testemunhas invejosas.`,
  x => `No dia, ${x.N} estava ao vivo num programa de rádio, reclamando da rua por duas horas. A gravação existe.`,
  x => `No dia, ${x.N} estava de cama, com uma gripe que a rua inteira visitou. Teve fila de sopa.`,
  x => `No dia, ${x.N} estava no cartório, na senha 412. A senha ficou guardada, por trauma.`
];
D.ALIBI_L = ['Pulseirinha', 'Jornal', 'Foto do casório', 'Vídeo do siso', 'Bingo', 'Gravação', 'Fila da sopa', 'Senha 412'];
// conversa que não rende pista (z = nome de quem a pessoa acha que foi)
D.PROSA = [
  x => `${x.N} acha que foi ${x.z}. Motivo: "Tem cara". Opinião não vai para o quadro.`,
  x => `${x.N} respondeu a tudo com outra pergunta. No fim, você tinha contado três segredos seus.`,
  x => `${x.N} ficou vermelh${x.o} quando você perguntou do dia. Disse que era do calor. Fazia frio.`,
  x => `${x.N} jura que não viu nada e deu detalhes demais do nada que não viu.`,
  x => `${x.N} disse que foi ${x.z}, depois disse que foi o destino, depois ofereceu café.`,
  x => `${x.N} mudou de assunto quatro vezes. Numa delas, para um assunto ótimo. Você esqueceu a pergunta.`,
  x => `${x.N} pediu um advogado. Depois riu. Depois perguntou se você conhecia algum.`,
  x => `${x.N} desconfia de ${x.z} "desde o primeiro dia", por um motivo que não tem nada a ver com isso.`
];
D.CONTOU = [
  x => `${x.N} puxou a cadeira e baixou a voz. `,
  x => `${x.N} estava esperando alguém perguntar. `,
  x => `${x.N} jurou que não era fofoca e contou. `,
  x => `${x.N} só falou depois do segundo biscoito. `
];
D.LOCAL = [
  () => 'Você ajoelhou, passou o dedo no chão e fez cara de perícia. ',
  () => 'Você isolou a área com uma fita de festa. ',
  () => 'Você pegou a lupa de ler bula e olhou centímetro por centímetro. ',
  () => 'Você fingiu amarrar o sapato durante vinte minutos. ',
  () => 'Você tirou 46 fotos, e uma prestou. '
];
D.TOCAIA = [
  () => 'Você se escondeu atrás de um jornal com dois furinhos. ',
  () => 'Você ficou de plantão numa cadeira de praia, com garrafa térmica e cobertor. ',
  () => 'Você se disfarçou de arbusto. Um cachorro colaborou com o realismo. ',
  () => 'Você vigiou da janela, com a luz apagada e um pacote de bolacha. ',
  () => 'Você passou horas dentro do carro estacionado de um conhecido, que não sabia. '
];
D.FRIO = [
  () => 'Você abriu de novo a pasta do caso e viu o que estava na cara. ',
  () => 'Você espalhou as fotos antigas na mesa da cozinha e mudou uma de lugar. ',
  () => 'Você releu as suas anotações e decifrou a própria letra. ',
  () => 'Você ligou para uma testemunha antiga, que lembrava de tudo e estava com saudade de contar. '
];
})();
