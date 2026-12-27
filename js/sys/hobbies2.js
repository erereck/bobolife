/* BoboLife — hobbies 2: competições, troféus e a estante da vida (prefixo hb_) */
'use strict';
(function () {
const B = window.B;
const HB = B.sys.hobbies2 = {};

B.css(`.hb-shelf{background:var(--card);border:3px solid var(--ink);border-radius:var(--r);padding:10px 12px 8px;margin:4px 0 12px;text-align:center}
.hb-row{font-size:26px;letter-spacing:3px;min-height:40px;line-height:1.35;padding:2px 0 3px;border-bottom:6px solid var(--sun-d);margin-bottom:8px;word-break:break-all}
.hb-shelf small{display:block;color:var(--tx2);font-weight:700;font-size:13px}
.hb-death{margin:12px 0;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.08);font-size:14px;line-height:1.45;text-align:left}
.hb-death b{font-family:var(--f-t);font-weight:600}
.hb-death ol{margin:6px 0 0;padding-left:22px}
.hb-death li small{opacity:.7}`);

// ======================================================================
// constantes
// ======================================================================
const MAX_Y = 3, MIN_AGE = 6;
const LV_N = ['Bairro', 'Municipal', 'Estadual', 'Nacional', 'Mundial'];
const CAT_N = { inf: 'Infantil', juv: 'Juvenil', adu: 'Adulto', mas: 'Master' };
const REQ = { inf: [5, 18, 32, 45, 58], juv: [8, 25, 42, 58, 72], adu: [10, 30, 50, 68, 82], mas: [10, 28, 45, 62, 76] };
const FEE = [0, 40, 120, 350, 900];             // inscrição (adultos), R$ de hoje
const PRIZE = [150, 600, 2500, 10000, 40000];   // prêmio do campeão, R$ de hoje
const CAT_M = { inf: 0.3, juv: 0.5, adu: 1, mas: 0.7 };
const SEDES = ['Bobóquio', 'Nova Bobork', 'Bobolim', 'Buenos Bobos', 'Paris-sur-Bobo', 'Bobosterdã', 'Bobocóvia', 'Seul-Bobo'];
const GOODIES = ['um frango assado', 'uma cesta de café da manhã', 'um vale-pizza', 'um troféu de plástico dourado que já descascou', 'um panetone fora de época'];
const SPONSORS = [['Padaria Pão Nosso de Cada Bobo', 'a'], ['Açougue do Bobão', 'o'], ['Borracharia Bobo Pneus', 'a'], ['Farmácia Bobofarma', 'a'], ['Pizzaria Bobo Forno', 'a'], ['Autoescola Bobo Volante', 'a'], ['Mercadinho do Seu Bobo', 'o']];
const LANG_FROM = { en: 'dos EUA', es: 'da Argentina', ja: 'do Japão', it: 'da Itália', fr: 'da França', de: 'da Alemanha', ko: 'da Coreia do Sul' };

// perguntas para os torneios de idiomas (a[0] é a correta)
const LQ = {
  ingles: [
    { q: 'Na porta está escrito "PUSH". O que você faz?', a: ['Empurra', 'Puxa', 'Pula', 'Paga'] },
    { q: '"Parents" quer dizer:', a: ['Pais', 'Parentes', 'Padrinhos', 'Vizinhos'] },
    { q: 'Qual destas palavras está escrita certo?', a: ['Beautiful', 'Beautyful', 'Beatiful', 'Bootiful'] },
    { q: 'O passado de "go" é:', a: ['Went', 'Goed', 'Wented', 'Goned'] },
    { q: '"I am hungry" significa:', a: ['Estou com fome', 'Estou com raiva', 'Sou húngaro', 'Estou com pressa'] },
    { q: 'O plural de "mouse" (rato) é:', a: ['Mice', 'Mouses', 'Meese', 'Mousies'] },
    { q: '"Pretend" significa:', a: ['Fingir', 'Pretender', 'Prender', 'Perder'] },
    { q: '"Butterfly" é:', a: ['Borboleta', 'Mosca da manteiga', 'Pão com manteiga', 'Vaga-lume'] },
    { q: 'Soletre "Wednesday" (quarta-feira):', a: ['W-E-D-N-E-S-D-A-Y', 'W-E-N-S-D-A-Y', 'U-E-N-S-D-E-I', 'W-E-D-N-E-S-D-E-Y'] }
  ],
  espanhol: [
    { q: '"Embarazada" significa:', a: ['Grávida', 'Envergonhada', 'Embaraçada', 'Atrasada'] },
    { q: '"Exquisito" quer dizer:', a: ['Delicioso', 'Esquisito', 'Estranho', 'Caro'] },
    { q: '"Oficina", em espanhol, é:', a: ['Escritório', 'Oficina mecânica', 'Fábrica', 'Cozinha'] },
    { q: '"Polvo", em espanhol, é:', a: ['Pó (poeira)', 'Polvo do mar', 'Povo', 'Frango'] },
    { q: '"Borracha", em espanhol, quer dizer:', a: ['Bêbada', 'Borracha de apagar', 'Pneu', 'Chiclete'] },
    { q: '"Cena", em espanhol, é:', a: ['Jantar', 'Cena de filme', 'Palco', 'Cenoura'] },
    { q: '"Largo", em espanhol, significa:', a: ['Comprido', 'Largo', 'Gordo', 'Lento'] },
    { q: '"Un rato", em espanhol, é:', a: ['Um momento', 'Um rato', 'Uma ratoeira', 'Um queijo'] }
  ],
  japones: [
    { q: '"Arigatou" significa:', a: ['Obrigado', 'Bom dia', 'Tchau', 'Desculpa'] },
    { q: '"Neko" é:', a: ['Gato', 'Cachorro', 'Peixe', 'Pássaro'] },
    { q: '"Mizu" significa:', a: ['Água', 'Fogo', 'Arroz', 'Montanha'] },
    { q: '"Itadakimasu" se diz:', a: ['Antes de comer', 'Ao acordar', 'Ao dormir', 'Ao espirrar'] },
    { q: '"Kawaii" quer dizer:', a: ['Fofo', 'Assustador', 'Rápido', 'Salgado'] },
    { q: '"Sensei" é:', a: ['Professor ou mestre', 'Samurai', 'Sobremesa', 'Sapato'] },
    { q: '"Sayonara" significa:', a: ['Adeus', 'Olá', 'Bem-vindo', 'Saúde'] },
    { q: 'Quantos sistemas de escrita o japonês usa no dia a dia?', a: ['Três (hiragana, katakana e kanji)', 'Um', 'Dois', 'Cinco'] }
  ]
};
const PHRASES = ['Era uma vez um boleto', 'E viveram felizes até o fim do mês', 'Num belo dia de chuva', 'O mordomo tinha um álibi', 'Capítulo um: a geladeira vazia', 'A saudade bateu na porta', 'Ninguém esperava aquele final', 'O vilão era o cunhado', 'Choveu no dia do churrasco'];
const JK_FOES = [
  { n: 'Seu Bené da Praça', i: '👴', st: 'rock', tip: 'Joga na praça há 40 anos. Confia demais na pedra.' },
  { n: 'Professora Dalva', i: '👩‍🏫', st: 'cycle', tip: 'Metódica: segue a ordem do livro. Pedra, papel, tesoura...' },
  { n: 'Kid Prodígio', i: '🧒', st: 'copy', tip: 'Tem 11 anos e copia a sua última jogada. Irritante.' },
  { n: 'Mestre Internacional Bobovski', i: '🧔', st: 'counter', tip: 'Joga o que venceria a sua última jogada.' },
  { n: 'Grão-Mestre Bobonov', i: '🧐', st: 'freq', tip: 'Repara no que você mais joga e se aproveita.' }
];
const FIGHTERS = ['Zé Marreta', 'Dona Socorro Voadora', 'Tião Armário', 'Kátia Cotovelo', 'Mestre Bobolee', 'Paulão Duas Portas'];

// ======================================================================
// torneios por habilidade: lv = nomes por nível ({c} = cidade), mg = minijogo
// kind: duel (chaveamento), race (tempo), judge (júri)
// ======================================================================
// frases: w = vitória · l = derrota (vale para qualquer rodada) · l1 = só para quem caiu logo na estreia · q = "quase" (bateu na trave do pódio)
// cada frase pode ser função (L) => texto, para combinar com o nível da prova (ex.: horta × flores × abóbora gigante)
const byLv = (hort, flor, abob) => L => (L >= 3 ? abob : L === 1 ? flor : hort);   // jardinagem: horta (0, 2), flores (1), abóbora (3, 4)
const orat = (spell, speech) => L => (L === 1 ? speech : spell);                     // inglês: oratória só no nível 1; o resto é soletrar
const TOUR = {
  xadrez: { nm: 'xadrez', mg: 'jk', kind: 'duel', sub: 'Xadrez relâmpago: vença a melhor de 3 lendo o estilo do adversário!',
    lv: ['Torneio de Xadrez da Praça', 'Aberto {c} de Xadrez', 'Campeonato Estadual de Xadrez Relâmpago', 'Campeonato Nacional de Xadrez', 'Mundial de Xadrez Bobo'],
    w: ['Você deu xeque-mate com um peão e o adversário ficou encarando o tabuleiro por dez minutos.', 'O adversário ofereceu empate; você recusou com uma sobrancelha levantada. E venceu.',
      'Você sacrificou a dama de propósito. A plateia gemeu; três lances depois, aplaudiu.', 'Seu adversário pediu para ir ao banheiro e voltou já sabendo que tinha perdido.'],
    l: ['Você esqueceu que o cavalo anda em L. O cavalo não esqueceu.', 'Você perdeu a rainha no quinto lance e a dignidade no sexto.',
      'Você estourou o tempo no relógio com a partida ganha. O relógio não tem coração.', 'Você passou dez minutos planejando um ataque genial e levou mate em um lance.'],
    q: ['Ficou um peão de diferença entre você e a medalha. Um peão!', 'Na partida do bronze, você tinha vantagem, ofereceu empate na hora errada e perdeu no tempo.'] },
  natacao: { nm: 'natação', mg: 'tim', kind: 'race', sport: 1, sub: 'Acerte a virada na borda! Três voltas.',
    lv: ['Travessia da Piscina do Clube', 'Torneio {c} de Natação', 'Campeonato Estadual de Natação', 'Troféu Nacional de Natação Bobo', 'Mundial Aquático Bobo'],
    w: ['Você bateu na borda um dedo antes de todo mundo. Um dedo! Valeu cada treino às 5 da manhã.', 'Você nadou tão rápido que a touca saiu sozinha. Recorde do campeonato!',
      'Sua virada na borda foi tão perfeita que o juiz pediu para ver o replay.', 'Você saiu da piscina, olhou o placar e só então lembrou de respirar.'],
    l: ['Você queimou a largada, voltou e nadou mesmo assim. Chegou quando já estavam secando as raias.', 'Seus óculos encheram de água na primeira volta. Você nadou por instinto.',
      'Você errou a virada e deu de cara com a borda. A touca salvou sua dignidade, mais ou menos.', 'Você nadou costas olhando o teto e foi parar na raia do vizinho.'],
    q: ['Faltou um palmo para o pódio. Um palmo! Você vai sonhar com essa borda.', 'Você estava no pódio até a última volta, quando o braço simplesmente pediu demissão.'] },
  futebol: { nm: 'futebol', mg: 'pen', kind: 'duel', sport: 1, sub: 'Empatou no tempo normal. Decisão nos pênaltis!',
    lv: ['Pelada Valendo Coxinha do Bairro', 'Copa {c} de Várzea', 'Copa Estadual de Futebol Amador', 'Taça Nacional da Pelada', 'Mundial de Futebol Amador Bobo'],
    w: ['Seu time ganhou nos pênaltis e você levantou o troféu como se fosse a Copa do Mundo.', 'Você fez o gol do título de canela. Gol é gol.',
      'O goleiro adversário pulou para um lado, a bola foi para o outro e a torcida invadiu o campo (eram oito pessoas).', 'Você bateu o pênalti decisivo com paradinha. O coração da torcida parou junto.'],
    l: ['Seu time levou de sete e o goleiro culpou o sol.', 'Você perdeu um gol sem goleiro. Vai rever esse lance nos pesadelos.',
      'O juiz marcou um pênalti que só ele viu. Contra vocês, claro.', 'Seu time chegou atrasado, sem meião e com o goleiro de chinelo. Deu no que deu.'],
    q: ['A disputa do bronze foi para os pênaltis e a sua cobrança explodiu na trave. A trave ainda está vibrando.', 'Vocês perderam a semifinal no último minuto, num gol contra que você prefere não comentar.'] },
  culinaria: { nm: 'culinária', mg: 'ped', kind: 'judge', sub: 'Os jurados fizeram fila. Monte cada prato na ordem!',
    lv: ['Concurso de Bolos da Igreja', 'Festival Gastronômico {c}', 'Copa Estadual de Cozinha Amadora', 'MasterBobo Amador', 'Mundial dos Chefs Bobos'],
    w: ['O júri provou seu prato e um deles chorou. De emoção, juram.', 'Seu bolo de cenoura com cobertura de chocolate fez o jurado pedir a receita "pra mãe dele".',
      'Um jurado repetiu o prato três vezes "só para ter certeza".', 'Seu pudim não tinha um furinho sequer. O júri aplaudiu de pé.'],
    l: ['Seu suflê murchou bem na hora da avaliação.', 'Você confundiu sal com açúcar. O jurado bebeu dois copos d\'água seguidos.',
      'O forno do evento desligou no meio do preparo. Você serviu tudo "al dente". Até o frango.', 'Você esqueceu de tirar a etiqueta do pote de tempero pronto. O júri leu a etiqueta antes de provar.'],
    q: ['O júri amou o seu prato, mas achou que faltou "um pouquinho de sal". Um pouquinho de sal te tirou do pódio.', 'Ficou a meio ponto do pódio porque a sobremesa chegou à mesa dois minutos depois do prazo.'] },
  canto: { nm: 'canto', mg: 'rhy', kind: 'judge', art: 1, sub: 'Siga o tom: toque nas notas no tempo certo!',
    lv: ['Show de Calouros da Quermesse', 'Festival {c} da Canção', 'Festival Estadual de Música', 'Festival Nacional A Voz Bobo', 'Festival Mundial Bobovisão'],
    w: ['Você segurou a nota final por 14 segundos e a plateia se levantou.', 'Os jurados viraram as cadeiras antes do primeiro refrão.',
      'No fim da música, até o técnico de som estava chorando no fone.', 'Você cantou com tanta emoção que a plateia acendeu a lanterna do celular sem ninguém pedir.'],
    l: ['Sua voz falhou bem no agudo. O microfone deu microfonia em solidariedade.', 'Você esqueceu a letra e cantou "lá-lá-lá" com muita convicção.',
      'Você entrou no tom errado e passou a música inteira procurando o certo.', 'A base travou no refrão e você repetiu "amor, amor, amor" até alguém desligar o som.'],
    q: ['Os jurados elogiaram "a emoção", que é o que jurado diz quando a afinação não ajudou. Faltou pouco.', 'Você ficou a um ponto do pódio por causa de uma tosse bem no meio do agudo.'] },
  violao: { nm: 'violão', mg: 'rhy', kind: 'judge', art: 1, sub: 'Toque no ritmo, sem arrebentar a corda!',
    lv: ['Luau Valendo Pastel', 'Festival {c} de Violeiros', 'Festival Estadual de Viola e Violão', 'Festival Nacional do Violão Bobo', 'Mundial de Violão Bobo'],
    w: ['Seu solo foi tão bonito que até o técnico de som largou o celular.', 'Uma corda arrebentou no meio e você venceu com cinco. Lenda.',
      'Você tocou um chorinho tão rápido que o júri pediu para ver seus dedos de perto.', 'No último acorde, a plateia ficou em silêncio de respeito e depois explodiu.'],
    l: ['Uma corda arrebentou no meio da música e você terminou assobiando.', 'Você afinou o violão por oito minutos e o tempo acabou.',
      'A palheta caiu dentro do violão no primeiro acorde. Você tocou com a unha e com fé.', 'Você abriu com a música que todo mundo aprende primeiro, e o júri suspirou: era a nona vez naquele dia.'],
    q: ['Seu arranjo era lindo, mas o júri achou "longo demais". Eram 11 minutos. Ficou na porta do pódio.', 'Você errou um acorde só, no finalzinho. O suficiente para ficar fora do pódio por um triz.'] },
  piano: { nm: 'piano', mg: 'rhy', kind: 'judge', art: 1, sub: 'Toque no tempo da partitura!',
    lv: ['Recital da Escolinha de Música', 'Concurso {c} de Piano', 'Concurso Estadual de Piano', 'Concurso Nacional de Piano Bobo', 'Concurso Internacional de Piano Bobo'],
    w: ['Você tocou a peça inteira de olhos fechados. A banca ficou de boca aberta.', 'A plateia pediu bis. A banca também, mas disfarçou.',
      'Você tocou Chopin com tanta delicadeza que um jurado esqueceu de anotar a nota.', 'O piano do teatro estava desafinado e mesmo assim soou como um piano de cauda nas suas mãos.'],
    l: ['Você virou duas páginas da partitura de uma vez e improvisou o resto.', 'O banquinho estava baixo demais e você tocou como um tiranossauro.',
      'Seu celular tocou no bolso no meio da sonata. O toque era funk.', 'Você esqueceu a partitura em casa e tocou de memória. Sua memória discordou da partitura.'],
    q: ['Você ficou fora do pódio por causa de um pedal pisado na hora errada. Um pedal!', 'A banca disse que você tocou "certinho demais". Você não sabe se foi elogio. Faltou pouco.'] },
  bateria: { nm: 'bateria', mg: 'rhy', kind: 'judge', art: 1, sub: 'Mantenha o ritmo! O chão vai tremer.',
    lv: ['Batalha de Bateras da Garagem', 'Batalha {c} de Bateras', 'Festival Estadual de Percussão', 'Batalha Nacional de Bateristas', 'Mundial de Bateria Bobo'],
    w: ['Você quebrou duas baquetas e o recorde de decibéis do evento.', 'Seu solo fez o chão tremer e até o vizinho do palco aplaudiu.',
      'Seu solo foi tão longo que cancelaram a banda seguinte. Vitória por exaustão.', 'Você girou a baqueta entre os dedos e ela não caiu. Só isso já valeu metade da nota.'],
    l: ['Uma baqueta voou da sua mão e acertou um jurado. Ele não achou graça.', 'Você atravessou o ritmo e a banda inteira foi junto.',
      'O pedal do bumbo quebrou no primeiro compasso. Você bateu o pé no chão o resto da música.', 'Você tocou tão alto que o júri tirou os protetores de ouvido só para reclamar.'],
    q: ['Você ficou a um ponto do pódio por "excesso de prato", segundo o júri. Existe isso?', 'Seu solo estava perfeito até a baqueta escapar no último compasso. Quase!'] },
  danca: { nm: 'dança', mg: 'rhy', kind: 'judge', art: 1, sport: 1, sub: 'Acerte os passos no tempo da música!',
    lv: ['Concurso de Dança da Festa Junina', 'Festival {c} de Dança', 'Festival Estadual de Dança', 'Dança dos Bobos: Edição Nacional', 'Mundial de Dança Bobo'],
    w: ['Você fez um giro triplo e parou no tempo exato. A plateia gritou seu nome.', 'Sua coreografia viralizou no Bobogram antes de você sair do palco.',
      'Você terminou a coreografia num espacate perfeito, e de propósito desta vez.', 'Seu passo final foi tão bom que outros competidores filmaram para copiar no ano que vem.'],
    l: ['Você escorregou no glitter de outra competidora e fez um espacate não planejado.', 'Você dançou a coreografia certa na música errada.',
      'Seu sapato voou no meio do giro e caiu no colo de um jurado.', 'Você esqueceu a coreografia na metade e improvisou o passinho da formatura.'],
    q: ['Faltou pouco: o júri adorou, mas tirou ponto porque você sorriu "só com a boca".', 'Seu último giro saiu meio torto. Meio giro te separou do pódio.'] },
  desenho: { nm: 'desenho e pintura', mg: 'tim', kind: 'judge', art: 1, sub: 'Pincelada final: pare na zona certa!',
    lv: ['Varal de Desenhos da Praça', 'Salão {c} de Arte', 'Salão Estadual de Pintura', 'Bienal Nacional de Arte Bobo', 'Festival Mundial de Pintura da Bobolândia'],
    w: ['Sua pintura foi comparada a um mestre renascentista. Ou ao sobrinho dele.', 'O júri ficou dez minutos parado na frente da sua tela. Bom sinal.',
      'Seu quadro foi pendurado na entrada da exposição. Do lado certo, inclusive.', 'Um colecionador perguntou o preço da sua tela antes de o júri terminar de votar.'],
    l: ['O júri pendurou seu quadro de cabeça para baixo e gostou mais assim. Mas não o suficiente.', 'Sua tinta ainda estava fresca e grudou no crachá de um jurado.',
      'Você pintou um pôr do sol que o júri achou que era uma pizza.', 'Seu cavalete desabou na montagem e a tela ganhou uma pegada de sapato.'],
    q: ['Você perdeu o pódio por um voto. O voto de minerva foi de um jurado que "prefere paisagens".', 'Sua obra ganhou menção honrosa, que é o jeito educado de dizer "quase".'] },
  escrita: { nm: 'escrita', mg: 'typ', kind: 'judge', art: 1, sub: 'Escreva as frases do seu conto antes do prazo!',
    lv: ['Concurso de Redação da Biblioteca', 'Prêmio Literário {c}', 'Concurso Estadual de Contos', 'Prêmio Nacional Bobuti de Literatura', 'Prêmio Mundial de Literatura Bobo'],
    w: ['Seu conto fez o júri rir na página 1 e chorar na página 3.', 'Você escreveu um poema sobre o boleto que emocionou a todos.',
      'O júri leu seu conto em voz alta na cerimônia. Ninguém tossiu.', 'Seu texto tinha uma frase tão boa que o júri sublinhou com caneta dourada.'],
    l: ['Seu texto foi elogiado pela "coragem de usar tantas vírgulas".', 'O júri achou seu final previsível. Era um plot twist, mas tudo bem.',
      'Você mandou o arquivo errado: em vez do conto, foi a lista de compras. Elogiaram a concisão.', 'O corretor automático trocou "saudade" por "salada" no texto inteiro.'],
    q: ['Você ficou com a menção honrosa. O júri disse que o seu final "quase" emocionou.', 'Seu conto ficou a um voto do pódio. O jurado que não votou em você disse que "não lê ficção".'] },
  fotografia: { nm: 'fotografia', mg: 'tim', kind: 'judge', art: 1, sub: 'Clique no instante perfeito!',
    lv: ['Concurso de Fotos do Bairro', 'Salão {c} de Fotografia', 'Concurso Estadual de Fotografia', 'Prêmio Nacional de Fotografia Bobo', 'Mundial de Fotografia Bobo'],
    w: ['Sua foto de um pombo no instante exato do voo levou o primeiro lugar.', 'Você fotografou o pôr do sol de um jeito que ninguém tinha feito. Juram.',
      'Você clicou uma noiva tropeçando e rindo no segundo exato. Foto do ano.', 'Sua foto de uma vira-lata dormindo no sol fez o júri suspirar em coro.'],
    l: ['Seu dedo apareceu em todas as fotos inscritas.', 'Você esqueceu de tirar a tampa da lente na foto principal.',
      'A melhor foto da sua vida saiu tremida. A segunda melhor também.', 'Você inscreveu sem querer uma selfie com filtro de cachorrinho.'],
    q: ['Sua foto ganhou menção honrosa. O júri achou o céu "azul demais". O céu não teve culpa.', 'Um pombo entrou no quadro da foto principal. O júri gostou, mas não o bastante para o pódio.'] },
  programacao: { nm: 'programação', mg: 'sim', kind: 'judge', sub: 'Repita a sequência de comandos sem nenhum bug!',
    lv: ['Hackathon da Lan House', 'Maratona {c} de Programação', 'Olimpíada Estadual de Programação', 'Olimpíada Nacional de Programação', 'Olimpíada Mundial de Programação Bobo'],
    w: ['Seu código rodou de primeira. O júri desconfiou, mas era verdade.', 'Você resolveu o último problema com 12 segundos sobrando.',
      'Você achou o bug do problema mais difícil em 30 segundos. Ele estava num comentário.', 'Sua solução tinha três linhas. O júri imprimiu e pendurou no mural.'],
    l: ['Faltou um ponto e vírgula. Um.', 'Seu programa funcionou perfeitamente... na sua máquina.',
      'O Wi-Fi da maratona caiu e você passou duas horas reiniciando o roteador.', 'Seu código entrou em loop infinito e esquentou o notebook a ponto de fritar um ovo.'],
    q: ['Você enviou a última solução um segundo depois do fim do prazo. Um segundo!', 'Seu programa passou em 99 dos 100 testes. O teste 100 era o que valia o pódio.'] },
  luta: { nm: 'artes marciais', mg: 'fig', kind: 'duel', sport: 1, sub: '',
    lv: ['Torneio da Academia do Bairro', 'Copa {c} de Artes Marciais', 'Campeonato Estadual de Artes Marciais', 'Campeonato Nacional de Artes Marciais', 'Mundial de Artes Marciais Bobo'],
    w: ['Você venceu a final com um golpe que nem o seu mestre sabia que você sabia.', 'Seu grito de "KIAI" assustou o adversário antes do primeiro golpe.',
      'Você venceu a final por pontos e ainda ajudou o adversário a levantar. Classe.', 'Seu chute giratório foi tão bonito que o árbitro quase aplaudiu antes de levantar seu braço.'],
    l: ['Seu adversário era do tamanho de um armário. De duas portas.', 'Você fez a reverência, se distraiu com a torcida e levou um golpe antes de levantar a cabeça.',
      'Sua faixa desamarrou três vezes. Na quarta, o árbitro desistiu de esperar.', 'Você treinou o ano inteiro o chute alto e esqueceu de treinar a defesa.'],
    l1: ['Você tropeçou na própria faixa logo na primeira luta.'],
    q: ['Foi meio ponto na semifinal e uma cãibra na disputa do bronze. O corpo te traiu.', 'A luta pelo bronze foi para a decisão dos juízes: dois votaram no adversário e um votou em você e piscou.'] },
  jardinagem: { nm: 'jardinagem', mg: 'tim', kind: 'judge', sub: 'Regue na hora certa para a planta crescer!',
    lv: ['Concurso de Hortas do Bairro', 'Exposição {c} de Flores', 'Feira Estadual de Agricultura Caseira', 'Campeonato Nacional de Abóboras Gigantes', 'Mundial de Abóboras Gigantes Bobo'],
    w: [byLv('Seus tomates eram tão vermelhos que o jurado conferiu se não eram de plástico.', 'Suas flores eram tão bonitas que uma abelha pediu autógrafo.', 'Sua abóbora pesava mais que o carro do jurado.'),
      byLv('Sua alface era tão crespa que o júri quis levar para casa.', 'Seu arranjo de orquídeas fez uma jurada chorar e pedir o nome do adubo.', 'Precisaram de uma empilhadeira para colocar sua abóbora na balança.'),
      byLv('Seu canteiro de temperos perfumou o salão inteiro. O júri ficou com fome.', 'Seus girassóis viraram todos para o júri na hora da avaliação. Coincidência? Não.', 'Sua abóbora ganhou apelido, foto no jornal e um fã-clube de crianças.'),
      'Você explicou seu adubo caseiro com tanta paixão que o júri anotou a receita.'],
    l: ['Uma lagarta comeu metade da sua planta na noite anterior.',
      byLv('Seu tomate premiado foi confundido com o lanche de um jurado.', 'Seu buquê murchou no calor do salão antes de o júri chegar.', 'Sua abóbora rachou no transporte. Virou doce antes de virar troféu.'),
      'Choveu granizo na semana do concurso. Sua plantação virou salada picada.', 'O cachorro do vizinho cavou um buraco bem embaixo da sua planta principal.'],
    q: [byLv('Sua horta ficou a um pé de alface do pódio.', 'Suas flores perderam o pódio por uma pétala caída na hora da foto.', 'Sua abóbora perdeu o pódio por 300 gramas. Devia ter regado mais um dia.'),
      'O júri adorou, mas uma folha amarelada no cantinho custou o pódio.'] },
  marcenaria: { nm: 'marcenaria', mg: 'dar', kind: 'judge', sub: 'Martele bem no centro do prego!',
    lv: ['Gincana do Faça Você Mesmo do Bairro', 'Feira {c} de Marcenaria', 'Mostra Estadual de Marcenaria', 'Desafio Nacional Mãos de Bobo', 'Mundial de Marcenaria Bobo'],
    w: ['Sua cadeira aguentou o jurado mais pesado do evento. Prova final cumprida.', 'Seu banquinho não balança. Nenhum dos quatro pés. Lendário.',
      'Sua mesa encaixou sem um único prego. O júri ficou procurando o truque.', 'Seu banquinho ficou tão bem acabado que um jurado sentou e não quis mais levantar.'],
    l: ['Sua estante tombou no momento da avaliação.', 'Você pregou a sua peça na mesa da organização.',
      'Você mediu duas vezes e cortou uma. Cortou errado, mas cortou uma vez só.', 'Sua gaveta abria perfeitamente. Fechar é que era o problema.'],
    q: ['Seu armário estava lindo, mas uma porta ficou um milímetro torta. O júri tinha esquadro.', 'Faltou passar verniz numa perna da mesa. O júri reparou: fora do pódio por uma perna.'] },
  atuacao: { nm: 'atuação', mg: 'mem', kind: 'judge', art: 1, sub: 'Decore as falas: ache os pares antes do tempo!',
    lv: ['Peça da Quermesse', 'Festival {c} de Teatro Amador', 'Festival Estadual de Teatro', 'Festival Nacional de Teatro Bobo', 'Mundial de Teatro Amador Bobo'],
    w: ['Sua cena de choro foi tão convincente que a plateia te ofereceu lenços.', 'O júri disse que você "viveu o personagem". Você está vivendo até agora.',
      'Seu vilão foi tão bom que uma senhora te deu uma bolsada na saída. Elogio máximo.', 'No seu monólogo, a plateia ficou tão quieta que dava para ouvir a pipoca do vizinho.'],
    l: ['Você esqueceu a fala e improvisou uma receita de bolo.', 'O cenário caiu no clímax. A plateia achou que fazia parte da peça.',
      'Você entrou em cena um ato antes e teve que fingir que era outro personagem.', 'Seu bigode falso caiu no meio da cena dramática. A plateia chorou de rir.'],
    q: ['O júri disse que você estava "quase lá". No teatro, "quase lá" é o 4º lugar.', 'Sua cena final foi linda, mas o cenário rangeu bem na pausa dramática. Faltou pouco.'] },
  ingles: { nm: 'inglês', mg: 'quiz', kind: 'duel', lang: 1, sub: 'Responda rápido: a plateia está em silêncio!',
    lv: ['Soletrando em Inglês do Bairro', 'Concurso {c} de Oratória em Inglês', 'Spelling Bee Estadual', 'Spelling Bee Nacional Bobo', 'World Spelling Bee Bobo'],
    w: [orat('Você soletrou "Worcestershire" sem piscar. Ovação.', 'Seu discurso em inglês teve até piada, e o júri riu na hora certa.'),
      'Seu sotaque britânico impressionou até o jurado de Londres. De Londrina, mas impressionou.',
      orat('Você soletrou "onomatopoeia" de trás para frente só para se exibir.', 'Você falou cinco minutos sem um único "é... tipo... you know".'),
      orat('A palavra final era "necessary" e você não esqueceu nenhum S. Glória.', 'Você terminou o discurso com uma frase de Shakespeare e uma reverência.')],
    l: [orat('Você soletrou "banana" com quatro N.', () => `No meio do discurso, deu branco e você disse "the book is on the table" só para não ficar ${B.g('calado', 'calada')}.`),
      orat('Você travou em "squirrel" e soletrou "esquilo".', 'Você confundiu "pretend" com "pretender" e prometeu ao júri que pretende vencer.'),
      orat('Você soletrou "colonel" do jeito que se fala. O júri lamentou junto.', 'Seu discurso sobre "my family" virou uma lista de todos os seus tios.'),
      'Na hora H, deu branco e só vinha na cabeça a letra de uma música que você nem sabe traduzir.'],
    q: [orat('Na disputa do bronze, você errou "Wednesday". Aquele D mudo vai te assombrar.', 'O júri elogiou sua pronúncia, mas tirou ponto porque você passou do tempo. Por três segundos.'),
      orat('Faltou uma palavra para o pódio. Uma! E era "beautiful".', 'Seu discurso empatou com o do 3º lugar e o desempate foi a postura. Você estava com a mão no bolso.')] },
  espanhol: { nm: 'espanhol', mg: 'quiz', kind: 'duel', lang: 1, sub: 'Cuidado com os falsos amigos!',
    lv: ['Concurso de Declamação em Espanhol do Bairro', 'Torneio {c} de Oratória em Espanhol', 'Olimpíada Estadual de Espanhol', 'Olimpíada Nacional de Espanhol', 'Mundial de Oratória em Espanhol Bobo'],
    w: ['Você declamou um poema com tanto drama que pareceu novela mexicana.', 'Você não confundiu "embarazada" com envergonhada. Jurados impressionados.',
      'Você enrolou o R de "perro" por quatro segundos. O júri aplaudiu de pé.', 'Você não caiu em nenhum falso amigo. Nem no "exquisito". Respeito.'],
    l: ['Você misturou espanhol com portunhol e criou um idioma novo.', () => `Você disse que estava "embarazada" quando queria dizer ${B.g('envergonhado', 'envergonhada')}.`,
      'Você contou que trabalhava numa "oficina" consertando carros. O júri te imaginou trocando pneu num escritório.', 'Seu espanhol saiu com sotaque argentino, uruguaio e paraguaio na mesma frase.'],
    q: ['Ficou fora do pódio por um acento. Um acento!', 'Você estava indo muito bem até chamar o jurado de "señora". Era um senhor. Quase!'] },
  japones: { nm: 'japonês', mg: 'quiz', kind: 'duel', lang: 1, sub: 'Responda com calma e uma reverência.',
    lv: ['Concurso de Karaokê de Anime do Bairro', 'Concurso {c} de Oratória em Japonês', 'Concurso Estadual de Língua Japonesa', 'Concurso Nacional de Oratória em Japonês', 'Mundial de Língua Japonesa Bobo'],
    w: ['Sua pronúncia foi tão boa que o júri achou que você era de Bobóquio.', L => (L === 0 ? 'Você cantou o refrão com tanto sentimento que o júri fez reverência.' : 'Você citou um provérbio antigo e o júri fez reverência.'),
      'Você fez a reverência no ângulo exato. O júri anotou: "45 graus, perfeito".',
      L => (L === 0 ? 'Você cantou a abertura do anime inteira sem olhar a letra. A plateia fez o coro.' : 'Você escreveu seu nome em kanji sem errar um traço. Nem o professor consegue.')],
    l: ['Você abriu a sua apresentação dizendo "sayonara".', 'Você trocou um kanji e disse que seu sonho é ser uma batata.',
      'Você confundiu "kawaii" com "kowai" e chamou o jurado de assustador.', 'Na hora H, deu branco e você só lembrava de "arigatou". Disse quinze vezes.'],
    q: ['Você ficou a um ponto do pódio por uma reverência curta demais.', 'Foi lindo até o finalzinho, quando você contou em japonês e depois do 3 veio "quatro".'] }
};
const KEYS = Object.keys(TOUR);
const P2 = ['Perdeu o título por um detalhe e ficou com a prata.', 'Medalha de prata! "O primeiro dos perdedores", como diz seu tio.', 'Doeu, mas a medalha é bonita.'];
// bronze: a frase da mãe só entra com a mãe viva e presente (montada na hora)
const P3 = () => ['Subiu no pódio no degrauzinho mais baixo, mas subiu.', 'Bronze e uma foto no pódio com cara de quem merecia mais.', 'Terceiro lugar! A medalha já está pendurada na parede, meio torta, do jeito que tem que ser.']
  .concat(B.npcs('mae').some(p => !p.away) ? ['Terceiro lugar! Sua mãe já emoldurou a medalha.'] : []);
const CHEAT = {
  xadrez: 'com um ponto eletrônico escondido no ouvido', culinaria: 'com um bolo comprado na padaria (a etiqueta ainda estava na forma)', jardinagem: 'com uma abóbora recheada de isopor',
  canto: 'cantando em playback', natacao: 'com um pé de pato escondido na sunga', futebol: 'com um time cheio de ex-jogadores profissionais disfarçados', luta: 'com uma placa de ferro dentro da luva',
  fotografia: 'com uma foto baixada da internet', escrita: 'com um conto copiado de um livro famoso', programacao: 'com um código copiado do colega', marcenaria: 'com uma cadeira comprada pronta e lixada para disfarçar',
  danca: 'com um dublê idêntico nos passos difíceis', desenho: 'com um quadro pintado pelo professor'
};
const NO = { xadrez: 'no', natacao: 'na', futebol: 'no', culinaria: 'na', canto: 'no', violao: 'no', piano: 'no', bateria: 'na', danca: 'na', desenho: 'no', escrita: 'na', fotografia: 'na', programacao: 'na', luta: 'nas', jardinagem: 'na', marcenaria: 'na', atuacao: 'na', ingles: 'no', espanhol: 'no', japones: 'no' };
const SPORT_HURT = { futebol: 'torceu o tornozelo numa dividida', luta: 'deslocou o ombro', natacao: 'pegou uma tendinite no ombro', danca: 'torceu o pé num giro' };

// ======================================================================
// utilidades
// ======================================================================
const num = v => { v = +v; return isFinite(v) ? v : 0; };
const c01 = v => Math.max(0, Math.min(1, num(v)));
const ln = (a, ...x) => { let v = B.pick(a); for (let i = 0; i < 3 && typeof v === 'function'; i++) v = v(...x); return v; };
const plural = (n, s, p) => (n === 1 ? `1 ${s}` : `${n} ${p}`);
const okG = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const catOf = a => (a < 13 ? 'inf' : a < 18 ? 'juv' : a < 60 ? 'adu' : 'mas');
const FEM = /^(Copa|Olimpíada|Batalha|Bienal|Mostra|Feira|Gincana|Maratona|Exposição|Taça|Pelada|Travessia|Peça|Dança|Corrida|Festa|Liga)(\s|$)/;
const de = n => (FEM.test(n) ? 'da ' : 'do ') + n;
const em = n => (FEM.test(n) ? 'na ' : 'no ') + n;
const pa = n => (FEM.test(n) ? 'a ' : 'o ') + n;   // com artigo: "o Aberto...", "a Copa..."
const tn = (k, L) => TOUR[k].lv[L].replace('{c}', (B.G && B.G.city) || 'Bobolândia');
const skName = k => (B.SKILLS[k] ? B.SKILLS[k].name : TOUR[k].nm);
const icon = k => (B.SKILLS[k] ? B.SKILLS[k].icon : '🏅');
const catTxt = cat => (cat === 'adu' ? '' : ` (categoria ${CAT_N[cat].toLowerCase()})`);
const gain = (k, d) => { const b = B.skill(k); B.skill(k, d); const g = B.skill(k) - b; return g > 0 ? ` ${skName(k)} +${g}.` : ''; };
const catP = cat => (cat === 'adu' ? '' : ` (${CAT_N[cat].toLowerCase()})`);

const st = () => {
  const G = B.G;
  if (!G.hb || typeof G.hb !== 'object') G.hb = {};
  const h = G.hb;
  if (!h.best || typeof h.best !== 'object') h.best = {};
  if (!h.rv || typeof h.rv !== 'object') h.rv = {};
  h.n = num(h.n); h.wins = num(h.wins);
  return h;
};
// sorteia uma frase sem repetir a última usada naquela lista (por hobby e tipo de resultado)
const lnK = (key, a, L) => {
  const h = st(); if (!h.lp || typeof h.lp !== 'object') h.lp = {};
  let i = B.rand(0, a.length - 1);
  if (a.length > 1 && h.lp[key] === i) i = (i + 1 + B.rand(0, a.length - 2)) % a.length;
  h.lp[key] = i;
  let v = a[i]; for (let j = 0; j < 3 && typeof v === 'function'; j++) v = v(L); return v;
};
const trophies = () => { const G = B.G; if (!Array.isArray(G.trophies)) G.trophies = []; return G.trophies; };
const rank = t => num(t.lvl) * 10 + (t.p === 1 ? 6 : t.p === 2 ? 3 : 1) + (t.cat === 'adu' ? 0.5 : 0) - (t.tap ? 0.2 : 0) - (t.cheat ? 0.3 : 0);
const sorted = list => list.slice().sort((a, b) => rank(b) - rank(a) || num(a.year) - num(b.year));
// pódios da vida: os que estão na estante + os que foram para a caixa no armário (a estante guarda só os 80 maiores)
const podN = G => (Array.isArray(G && G.trophies) ? G.trophies.length : 0) + num(G && G.hb && G.hb.over);
HB.podiums = podN;
HB.top = (G, n = 5) => sorted(Array.isArray(G && G.trophies) ? G.trophies : []).slice(0, n);

// nível máximo pela habilidade, nível liberado pela escada (pódio no anterior) e nível disponível
const maxBySkill = (k, cat) => { const s = B.skill(k); let L = -1; for (let i = 0; i < 5; i++) if (s >= REQ[cat][i]) L = i; return L; };
const unlocked = k => Math.min(4, num(st().best[k] ?? -1) + 1);
const avail = (k, cat) => { const m = maxBySkill(k, cat || catOf(B.age())); return m < 0 ? -1 : Math.min(m, unlocked(k)); };
const blockReason = k => {
  const G = B.G, h = st(), T = TOUR[k];
  if (B.used('hb_tot') >= MAX_Y) return `Você já disputou ${MAX_Y} torneios este ano. Até atleta olímpico descansa.`;
  if (B.used('hb_' + k)) return `Você já disputou um torneio de ${T.nm} este ano. Volte no ano que vem!`;
  if (T.sport && h.inj === G.year) return `Você está ${B.g('lesionado', 'lesionada')}. O fisioterapeuta proibiu competições de esporte este ano.`;
  return null;
};
const canEnter = k => B.age() >= MIN_AGE && avail(k) >= 0 && !blockReason(k);
const freeSlots = () => Math.max(0, MAX_Y - B.used('hb_tot'));
const consume = k => { B.limit('hb_' + k, 1); B.limit('hb_tot', MAX_Y); st().n++; };
// quem vive disso não recebe convite de amador: a estrela da música no karaokê do bairro, o craque na várzea
const PRO = { futebol: c => !!(c.fb && c.fb.stage && c.fb.stage !== 'base'), canto: c => !!(c.music && c.music.fans >= 1e5), violao: c => !!(c.music && c.music.fans >= 1e5), atuacao: c => !!(c.act && c.act.lvl >= 3) };
const convida = k => canEnter(k) && !(PRO[k] && PRO[k](B.G.career || {}));
const bestHobby = (filter, minSkill = 1) => KEYS.filter(k => B.skill(k) >= minSkill && (!filter || filter(k))).sort((a, b) => B.skill(b) - B.skill(a))[0] || null;

// rival de torneio (não é NPC: só um nome que volta todo ano)
const mkRival = (k, L) => {
  const lang = L >= 4 ? B.pick(Object.keys(LANG_FROM)) : 'pt';
  const set = (B.NAMES && (B.NAMES[lang] || B.NAMES.pt)) || { m: ['Bobão'], f: ['Bobona'], l: ['Silva'] };
  const g = B.chance(0.5) ? 'm' : 'f';
  return { f: B.pick(set[g]), l: B.pick(set.l), g, lang, ad: B.rand(-3, 3), w: 0, d: 0, y: B.G.year, k };
};
const rvName = r => `${r.f} ${r.l}`;
const rvFrom = r => (r.lang && r.lang !== 'pt' && LANG_FROM[r.lang] ? ` ${LANG_FROM[r.lang]}` : '');
const rvHere = (r, L) => !!r && (r.lang === 'pt' || L === 4);

// ======================================================================
// minijogo de cada torneio → q (0..1) e se desistiu
// ======================================================================
const MG = {
  jk: { f: 'jokenpo', o: (k, L, ctx) => { const foe = Object.assign({}, JK_FOES[L]); if (ctx.rival) { foe.n = rvName(ctx.rival); foe.i = B.gp(ctx.rival, '🧔', '👩'); } return { title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, foe: Object.assign(foe, { w: ['Xeque-mate. Próximo!', 'Estudei sua abertura a semana toda.'], l: ['Revanche no ano que vem!', 'Eu estava só testando você.'] }) }; }, q: r => (r ? 1 : 0.15) },
  pen: { f: 'penalty', o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, n: 5 }), q: r => num(r) / 5 },
  tim: { f: 'timing', o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, rounds: 3, speed: 0.9 + L * 0.15 }), q: r => num(r) / 2 },
  rhy: { f: 'rhythm', o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, diff: 0.8 + L * 0.15 }), q: r => num(r) / 100 },
  mem: { f: 'memory', o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, pairs: 5 + Math.min(3, L) }), q: r => num(r) / 2 },
  typ: { f: 'typing', o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, phrases: B.shuffle(PHRASES.slice()).slice(0, 3), n: 3 }), q: r => num(r) / 2 },
  ped: { get f() { return B.mini && B.mini.pedidos ? 'pedidos' : 'memory'; }, o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, menu: 'prato', diff: L, pairs: 5 + Math.min(3, L), auto: 1 }), q: r => num(r) / 2 },
  sim: { f: 'simon', o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, rounds: 4 + L }), q: (r, k, L) => num(r) / (4 + L) },
  fig: { f: 'fight', o: (k, L, ctx) => ({ name: ctx.rival ? rvName(ctx.rival) : B.pick(FIGHTERS), power: 25 + L * 15 }), q: r => (r ? 1 : 0.15) },
  dar: { f: 'darts', o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, n: 3, wobble: L * 2 }), q: r => num(r) / 110 },
  quiz: { f: 'quiz', o: (k, L) => ({ title: `${icon(k)} ${tn(k, L)}`, sub: TOUR[k].sub, n: 3, pool: LQ[k], time: Math.max(10, 16 - L) }), q: r => (r && r.total ? num(r.correct) / r.total : 0.5) }
};
const MG_DESC = { jk: 'duelo de estratégia (jokenpô)', pen: 'disputa de pênaltis', tim: 'teste de precisão', rhy: 'jogo de ritmo', mem: 'jogo da memória', typ: 'digitação contra o relógio', sim: 'sequência de memória', fig: 'luta', dar: 'pontaria', ped: 'pratos contra a fila', quiz: 'perguntas rápidas' };
const playMini = async (k, L, ctx) => {
  const m = MG[TOUR[k].mg], f = m && B.mini && B.mini[m.f];
  if (typeof f !== 'function') return { q: B.randf(0.3, 0.8), quit: false };
  const t0 = Date.now();
  let raw;
  try { raw = await f(m.o(k, L, ctx)); } catch (e) { console.error('hb mini', e); return { q: 0.5, quit: false }; }
  const last = B.m2 && B.m2.last;
  const quit = !!(last && last.game === m.f && last.at >= t0 && last.quit);
  return { q: c01(m.q(raw, k, L)), quit };
};

// ======================================================================
// prêmio, troféu, rival — comum a minijogo e eventos
// ======================================================================
const award = (k, L, place, o = {}) => {
  const G = B.G, h = st(), T = TOUR[k], cat = o.cat || catOf(G.me.age), name = tn(k, L), out = [];
  if (place >= 1 && place <= 3) {
    const base = PRIZE[L] * CAT_M[cat] * (place === 1 ? 1 : place === 2 ? 0.4 : 0.2);
    const v = B.price(Math.max(20, Math.round(base / 10) * 10));
    B.money(v);
    out.push(`Prêmio: ${B.fmt(v)}${L === 0 && place === 1 ? ` e ${B.pick(GOODIES)}` : ''}.`);
    const n = place === 1 ? `${B.g('Campeão', 'Campeã')} ${de(name)}${catP(cat)}` : place === 2 ? `${B.g('Vice-campeão', 'Vice-campeã')} ${de(name)}${catP(cat)}` : `3º lugar ${em(name)}${catP(cat)}`;
    const t = { n, icon: place === 1 ? '🏆' : place === 2 ? '🥈' : '🥉', lvl: L, age: G.me.age, year: G.year, k, p: place, cat };
    if (o.tap) t.tap = 1;
    if (o.cheat) t.cheat = 1;
    const list = trophies();
    list.push(t);
    if (list.length > 80) { const low = sorted(list).pop(); list.splice(list.indexOf(low), 1); h.over = num(h.over) + 1; }
    h.best[k] = Math.max(num(h.best[k] ?? -1), L);
    if (place === 1) {
      h.wins++;
      h.lastWin = { n: name, lvl: L, y: G.year, k };
      if (L >= 2) B.memory(n, '🏆');
      if (L === 4) B.setFlag('hb_mundial');
      if (L >= 3) { B.fame(L === 4 ? 4 : 2); if (G.me.age >= 13 && G.social) B.followers(B.rand(300, 3000) * (L - 2)); }
    } else if (L === 4) { B.fame(1); B.memory(n, t.icon); }
  }
  // patrocínio
  if (h.sp && num(h.sp.until) >= G.year && !o.noSp) {
    const v = B.price(150 + 250 * L);
    B.earn(v);
    out.push(`${h.sp.a === 'o' ? 'O' : 'A'} ${h.sp.n} pagou ${B.fmt(v)} pelo logo na sua camisa.`);
  }
  if (L === 4) out.push(`Sede: ${B.pick(SEDES)}.`);
  return out.join(' ');
};

// texto + efeitos de um resultado decidido (place: 1, 2, 3, 0 = eliminado)
const resultText = (k, L, place, score, ctx) => {
  const G = B.G, h = st(), T = TOUR[k], cat = catOf(G.me.age), name = tn(k, L);
  let t, c = '', ic = icon(k);
  if (place === 1) { t = `${B.g('Campeão', 'Campeã')} ${de(name)}${catTxt(cat)}! ${lnK(k + ':w', T.w, L)}`; c = 'good'; ic = '🏆'; B.stat('hap', B.rand(7, 11) + L); }
  else if (place === 2) { t = `Vice! Você ficou em 2º lugar ${em(name)}${catTxt(cat)}. ${ln(P2)}`; c = 'good'; ic = '🥈'; B.stat('hap', B.rand(4, 7)); }
  else if (place === 3) { t = `Bronze! Você ficou em 3º lugar ${em(name)}${catTxt(cat)}. ${ln(P3())}`; c = 'good'; ic = '🥉'; B.stat('hap', B.rand(3, 5)); }
  else {
    const close = score > ctx.pod - 0.12, first = !close && score <= ctx.pod - 0.25;
    const phase = T.kind === 'duel' ? (close ? 'perdeu na semifinal e na disputa do bronze' : !first ? 'parou nas quartas de final' : 'caiu na primeira rodada')
      : T.kind === 'race' ? `chegou em ${close ? B.rand(4, 5) : B.rand(6, 8)}º lugar` : `ficou em ${close ? B.rand(4, 6) : B.rand(7, 15)}º lugar`;
    // a frase combina com a fase: "quase" para quem bateu na trave; estreia desastrosa só para quem caiu na primeira rodada
    const pool = close && T.q ? T.q : first && T.kind === 'duel' && T.l1 ? T.l.concat(T.l1) : T.l;
    t = `Você ${phase} ${em(name)}${catTxt(cat)}. ${lnK(k + (pool === T.q ? ':q' : ':l'), pool, L)}`;
    c = G.me.age < 13 ? '' : 'bad';
    B.stat('hap', G.me.age < 13 ? 1 : -B.rand(1, 3));
    if (G.me.age < 13) t += ' Mas ganhou uma medalha de participação e um suco de caixinha.';
  }
  // rival
  const r = ctx.rival;
  if (r) {
    r.y = G.year;
    if (place === 1) { r.d++; const hist = r.d > r.w ? `${r.d} × ${r.w} no histórico` : r.d === r.w ? `o histórico empatou em ${r.d} × ${r.w}` : `${B.gp(r, 'ele', 'ela')} ainda lidera o histórico por ${r.w} × ${r.d}`; t += ` Na final, você venceu ${rvName(r)}${rvFrom(r)}, ${B.gp(r, 'seu rival', 'sua rival')} de sempre (${hist}).`; }
    else if (place === 2 || (place !== 1 && B.chance(0.45))) { r.w++; t += ` E quem levou o título? ${rvName(r)}${rvFrom(r)}. ${r.w > r.d ? `${B.gp(r, 'Ele', 'Ela')} lidera o histórico por ${r.w} × ${r.d}.` : r.w === r.d ? `O histórico está empatado em ${r.d} × ${r.w}.` : `O histórico está ${r.d} × ${r.w} para você.`}`; }
  } else if (ctx.newRival) {
    const nr = ctx.newRival; h.rv[k] = nr;
    t += ` Nesse torneio apareceu ${rvName(nr)}${rvFrom(nr)}, que jurou ser ${B.gp(nr, 'seu rival', 'sua rival')} pelos próximos anos.`;
  }
  if (place === 1 && h.coach && h.coach.k === k) t += ` ${B.gp(h.coach, 'Seu técnico', 'Sua técnica')}, ${h.coach.f}, chorou mais que você.`;
  // experiência de competição
  B.skill(k, place === 1 ? B.rand(2, 3) : B.rand(1, 2));
  if (T.sport) B.stat('hea', 1);
  const extra = award(k, L, place);
  return { t: (t + (extra ? ' ' + extra : '')).trim(), icon: ic, c, confetti: place === 1 && L >= 2, keep: true };
};

// disputa completa: inscrição → minijogo (ou simulação) → resultado
const compete = async (k, L, o = {}) => {
  const G = B.G, T = TOUR[k];
  if (!T || !okG(G)) return null;
  const a = G.me.age, cat = catOf(a), h = st();
  L = Math.max(0, Math.min(4, Math.round(num(L))));
  if (a < MIN_AGE) return { t: `Você ainda é ${B.g('pequeno', 'pequena')} demais para torneios. Por enquanto, o campeonato é de soneca.`, icon: '🍼' };
  const why = blockReason(k);
  if (why) return { t: why, icon: '🙅' };
  if (!o.wild && L > unlocked(k)) return { t: `Para entrar ${em(tn(k, L))} você precisa de um pódio ${em(tn(k, L - 1))} antes.`, icon: icon(k) };
  const need = REQ[cat][L];
  if (B.skill(k) < need) return { t: `${pa(tn(k, L))} exige ${skName(k)} ${need}. Você tem ${B.skill(k)}. Treine mais em Hobbies!`, icon: icon(k) };
  // torneio do nível municipal para cima conta no teto anual de ações grandes (o do bairro, não)
  if (L >= 1 && B.bigFull) { const cheio = B.bigFull(); if (cheio) return cheio; }
  const fee = a >= 18 ? B.price(FEE[L]) : 0;
  if (fee && !B.canPay(fee)) return { t: `A inscrição ${de(tn(k, L))} custa ${B.fmt(fee)}. Fica para o ano que vem.`, icon: '💸' };
  if (fee) B.money(-fee);
  consume(k);
  if (L >= 1 && B.bigUse) B.bigUse();
  // rival presente? (ou um novo pode surgir)
  let rival = h.rv[k] && rvHere(h.rv[k], L) ? h.rv[k] : null;
  const ctx = { rival, newRival: null };
  if (!h.rv[k] && L >= 1 && B.chance(0.35)) ctx.newRival = mkRival(k, L);
  // desempenho
  const mg = o.sim ? { q: B.randf(0.35, 0.85), quit: false } : await playMini(k, L, ctx);
  if (!B.G || B.G !== G || G.dead) return null;
  if (mg.quit) { B.stat('hap', -2); return { t: `Você abandonou ${pa(tn(k, L))} no meio da prova. W.O. registrado, e a organização ficou com a inscrição.`, icon: '🏳️', c: 'bad', keep: true }; }
  const s = B.skill(k), prep = c01((s - need) / 25);
  let bonus = 0;
  if (h.coach && h.coach.k === k) bonus += 0.06;
  if (T.sport && B.trait('atleta')) bonus += 0.04;
  if (T.art && B.trait('artista')) bonus += 0.04;
  if ((k === 'xadrez' || k === 'programacao' || T.lang) && B.trait('genio')) bonus += 0.04;
  if (B.trait('sortudo')) bonus += 0.03;
  if (B.trait('azarado')) bonus -= 0.03;
  if (B.trait('esforcado')) bonus += 0.02;
  if (B.trait('ansioso') && L >= 3) bonus -= 0.04;
  if (h.luck) bonus += 0.03;
  if (T.sport && h.hurt === G.year) bonus -= 0.1;
  if (o.boost) bonus += o.boost;
  const score = 0.1 + 0.38 * prep + 0.5 * mg.q + B.randf(-0.1, 0.1) + bonus;
  const champ = 0.62 + L * 0.05, pod = 0.42 + L * 0.04;
  ctx.pod = pod;
  const place = score >= champ ? 1 : score >= pod ? (score >= (champ + pod) / 2 ? 2 : 3) : 0;
  return resultText(k, L, place, score, ctx);
};
HB.compete = compete;

// ======================================================================
// telas
// ======================================================================
const feeTxt = L => (B.age() >= 18 && FEE[L] ? `inscrição ${B.fmt(B.price(FEE[L]))}` : 'inscrição grátis');
const prizeTxt = (L, cat) => `prêmio até ${B.fmt(B.price(Math.round(PRIZE[L] * CAT_M[cat] / 10) * 10))}`;
const enter = async k => {
  const G = B.G; if (!okG(G)) return;
  const cat = catOf(G.me.age), top = avail(k, cat);
  if (top < 0) return;
  const why = blockReason(k);
  if (why) return B.ui.act(() => ({ t: why, icon: '🙅' }));
  const opts = []; for (let l = top; l >= Math.max(0, top - 2); l--) opts.push(l);
  const lock = top < maxBySkill(k, cat) ? ` Para subir de nível, faça pódio ${em(tn(k, top))}.` : top < 4 ? ` Próximo nível: ${skName(k)} ${REQ[cat][top + 1]}.` : '';
  const i = await B.ui.modal({
    icon: icon(k), title: `Torneio de ${skName(k)}`,
    text: `Categoria ${CAT_N[cat].toLowerCase()} · sua habilidade: ${B.skill(k)}. Prova: ${MG_DESC[TOUR[k].mg]}.${lock}\nEm qual torneio você quer se inscrever?`,
    choices: opts.map(l => ({ t: `${LV_N[l]}: ${tn(k, l)}`, sub: `${feeTxt(l)} · ${prizeTxt(l, cat)}` })).concat([{ t: 'Cancelar' }])
  });
  if (i == null || i >= opts.length) return;
  return B.ui.act(() => compete(k, opts[i], { src: 'menu' }));
};
HB.viewComp = () => {
  const G = B.G, a = G.me.age, cat = catOf(a), used = B.used('hb_tot'), h = st();
  const items = [{ note: `Categoria <b>${CAT_N[cat]}</b> · ${used}/${MAX_Y} torneios disputados este ano · 1 por hobby. Pódio num nível libera o seguinte.` }];
  const av = [], hint = [];
  for (const k of KEYS) {
    const s = B.skill(k); if (!s) continue;
    const L = avail(k, cat);
    if (L < 0) { hint.push(k); continue; }
    av.push(k);
  }
  av.sort((x, y) => B.skill(y) - B.skill(x));
  if (av.length) {
    items.push({ h: 'Torneios abertos', r: used >= MAX_Y ? 'limite do ano' : `${freeSlots()} ${freeSlots() === 1 ? 'vaga' : 'vagas'}` });
    for (const k of av) {
      const L = avail(k, cat), done = !!B.used('hb_' + k), why = blockReason(k), best = h.best[k];
      const r = h.rv[k];
      const s2 = `${LV_N[L]} · ${skName(k)} ${B.skill(k)}${best != null ? ` · melhor: pódio ${LV_N[best].toLowerCase()}` : ''}${r ? ` · rival: ${r.f}` : ''}`;
      items.push({ icon: icon(k), t: tn(k, L), s: done ? 'Você já competiu neste hobby este ano' : why && T_SPORT_INJ(k) ? 'Lesionad' + B.o() + ': sem esportes este ano' : s2, r: done ? '✅' : undefined, go: !why, dis: !!why, fn: why ? null : () => enter(k) });
    }
  } else items.push({ empty: 'Nenhum torneio aberto para você ainda. Treine um hobby em Hobbies!' });
  if (hint.length) {
    items.push({ h: 'Quase lá' });
    hint.sort((x, y) => B.skill(y) - B.skill(x)).slice(0, 6).forEach(k => items.push({ icon: icon(k), t: tn(k, 0), s: `Treine ${skName(k)} até ${REQ[cat][0]} (hoje: ${B.skill(k)})`, dis: true }));
  }
  const never = KEYS.filter(k => !B.skill(k)).length;
  if (never) items.push({ note: `Outros ${never} hobbies também têm torneios, do bairro ao Mundial. Comece a praticar em Hobbies.` });
  if ((G.trophies || []).length) items.push({ icon: '🏆', t: 'Estante de troféus', s: plural(podN(G), 'pódio', 'pódios'), go: true, fn: () => B.ui.push(HB.viewShelf) });
  return { title: '🏅 Competições', items };
};
const T_SPORT_INJ = k => !!(TOUR[k].sport && st().inj === B.G.year);

HB.viewShelf = () => {
  const G = B.G, list = sorted(trophies());
  const n1 = list.filter(t => t.p === 1).length, n2 = list.filter(t => t.p === 2).length, n3 = list.filter(t => t.p === 3).length;
  const icons = list.slice(0, 40).map(t => t.icon || '🏆');
  const rows = []; for (let i = 0; i < icons.length; i += 8) rows.push(icons.slice(i, i + 8).join(''));
  const top = list.length ? `<div class="hb-shelf">${rows.map(r => `<div class="hb-row">${B.esc(r)}</div>`).join('')}<small>${B.esc([plural(n1, 'troféu', 'troféus'), n2 ? plural(n2, 'prata', 'pratas') : '', n3 ? plural(n3, 'bronze', 'bronzes') : ''].filter(Boolean).join(' · '))}</small></div>` : '';
  const over = num(G.hb && G.hb.over);
  const items = list.length ? [{ h: 'Pódios', r: 'do maior ao menor' }, ...list.map(t => ({
    icon: t.icon || '🏆', t: t.n + (t.cola ? ' (colado com cola)' : t.arte ? ' (agora é arte moderna)' : ''),
    s: `aos ${t.age} anos · ${t.year}${t.tap ? ' · no tapetão' : ''}${t.cheat ? ' · com a consciência pesada' : ''}`, r: LV_N[t.lvl] || ''
  })), ...(over ? [{ note: `E mais ${plural(over, 'medalha menor guardada', 'medalhas menores guardadas')} numa caixa no armário: na estante não cabia tudo.` }] : [])] : [{ empty: 'Sua estante ainda está vazia. Que tal uma competição?' }];
  return { title: '🏆 Estante de troféus', top, items };
};

const compItem = G => {
  if (!okG(G) || G.me.age < MIN_AGE) return null;
  const cat = catOf(G.me.age), open = KEYS.filter(k => B.skill(k) && avail(k, cat) >= 0 && !blockReason(k)).length;
  const s = !KEYS.some(k => B.skill(k) && avail(k, cat) >= 0) ? 'Torneios do bairro ao Mundial · treine para competir'
    : freeSlots() <= 0 ? 'Limite de torneios do ano atingido' : open ? `${plural(open, 'torneio aberto', 'torneios abertos')} · ${plural(freeSlots(), 'vaga', 'vagas')} este ano` : 'Você já competiu nos seus hobbies este ano';
  return { _hb: true, icon: '🏅', t: 'Competições', s, go: true, hot: open > 0 && freeSlots() > 0 && !st().seen, fn: () => { st().seen = 1; B.ui.push(HB.viewComp); } };
};

// "🏅 Competições" no topo da tela de Hobbies (envolve a view em tempo de execução, sem editar acts.js)
const hookHobbies = () => {
  const X = B.sys && B.sys.acts;
  if (!X || typeof X.viewHobbies !== 'function' || X.viewHobbies._hbw) return;
  const f0 = X.viewHobbies;
  const w = function (...a) {
    const v = f0.apply(this, a);
    try {
      if (v && Array.isArray(v.items) && !v.items.some(it => it && it._hb)) {
        const it = compItem(B.G);
        if (it) { const i = v.items.findIndex(x => x && x.note); v.items.splice(i >= 0 ? i + 1 : 0, 0, it); }
      }
    } catch (e) { console.error('hb hobbies', e); }
    return v;
  };
  w._hbw = true;
  X.viewHobbies = w;
};
hookHobbies();
B.on('newLife', () => hookHobbies(), 1);
// reserva: se a tela de Hobbies não existir, o item vai para Ações
B.addMenu('acts', { id: 'hb_comp', order: 30, min: MIN_AGE, cond: () => !(B.sys.acts && typeof B.sys.acts.viewHobbies === 'function'), item: G => compItem(G) });
B.addMenu('me', {
  id: 'hb_shelf', order: 55, prison: true,
  cond: G => Array.isArray(G.trophies) && G.trophies.length > 0,
  item: G => { const b = HB.top(G, 1)[0]; return { icon: '🏆', t: 'Estante de troféus', s: `${plural(podN(G), 'pódio', 'pódios')}${b ? ' · maior: ' + b.n : ''}`, go: true, fn: () => B.ui.push(HB.viewShelf) }; }
});

// tela de morte: os 5 maiores títulos
B.DEATH.push({
  id: 'hb_titles', order: 45,
  html: G => {
    const top = HB.top(G, 5); if (!top.length) return '';
    const tot = podN(G);
    return `<div class="hb-death"><b>🏆 Maiores conquistas da vida</b>${tot > 5 ? ` <small style="opacity:.7">(de ${tot} pódios)</small>` : ''}<ol>${top.map(t => `<li>${B.esc(t.icon || '🏆')} ${B.esc(t.n)} <small>(aos ${num(t.age)} anos, ${num(t.year)})</small></li>`).join('')}</ol></div>`;
  }
});

// legado: o filho herda a lembrança do maior título
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !old || !Array.isArray(old.trophies) || !old.trophies.length) return;
  const b = HB.top(old, 1)[0];
  if (!b || !TOUR[b.k]) return;
  const h = st(); h.her = { n: b.n, k: b.k, pg: old.me.g, pf: old.me.first };
}, 60);

// patrocínio vencido
B.on('year', G => {
  if (!G || !G.hb || !G.hb.sp || G.dead) return;
  if (num(G.hb.sp.until) < G.year) { const sp = G.hb.sp; delete G.hb.sp; if (G.me.age >= 6) B.log(`O patrocínio d${sp.a === 'o' ? 'o' : 'a'} ${sp.n} acabou. Pelo menos sobrou uma camiseta com o logo.`); }
}, 50);

// conquistas
if (B.sys.ach && Array.isArray(B.sys.ach.ALL)) {
  const A = B.sys.ach.ALL;
  if (!A.some(x => x.id === 'hb_mundial')) A.push({ id: 'hb_mundial', icon: '🌍', n: 'Campeão(ã) do mundo (amador)', d: 'Vença um torneio Mundial de algum hobby', chk: G => !!(G.flags && G.flags.hb_mundial), death: false });
  if (!A.some(x => x.id === 'hb_estante')) A.push({ id: 'hb_estante', icon: '🏆', n: 'Estante lotada', d: 'Junte 10 troféus e medalhas numa só vida', chk: G => Array.isArray(G.trophies) && G.trophies.length >= 10, death: false });
}

// ======================================================================
// eventos (hb_)
// ======================================================================
const pickTrophy = (filter) => { const l = trophies().filter(t => !filter || filter(t)); return l.length ? B.pick(l) : null; };

// 1. convite para torneio (com vaga direta às vezes)
B.ev({
  id: 'hb_convite', min: 7, max: 85, p: 0.06, once: false,
  cond: G => okG(G) && (!G.hb || G.hb.cvY !== G.year - 1) && KEYS.some(k => B.skill(k) && convida(k)),
  setup: G => {
    const k = bestHobby(convida); if (!k) return null;
    const cat = catOf(G.me.age), base = avail(k, cat), L = Math.min(maxBySkill(k, cat), base + (B.chance(0.5) ? 1 : 0));
    st().cvY = G.year;
    return { k, L, wild: L > base };
  },
  icon: '📨', dx: 'O convite para o torneio', title: 'Convite para torneio',
  text: (G, c) => `Chegou um convite: ${pa(tn(c.k, c.L))} está procurando ${B.g('competidores', 'competidoras')} de ${TOUR[c.k].nm}${c.wild ? ', e te ofereceram uma vaga direta, sem passar pela classificatória!' : '.'} ${B.astro && B.astro(G) ? 'Prometeram tratar você como qualquer pessoa, e a faixa com o seu nome já está pronta.' : `Alguém viu você treinando e espalhou que você é ${B.g('bom', 'boa')}.`}`,
  choices: [
    { t: 'Aceitar e competir', sub: 'minijogo', fx: (G, c) => compete(c.k, c.L, { wild: c.wild }) },
    { t: 'Agradecer e recusar', fx: () => ({ t: 'Você recusou o convite. O organizador mandou um áudio de quatro minutos lamentando.' }) }
  ]
});

// 2. o rival que volta todo ano
B.ev({
  id: 'hb_rival', min: 8, max: 90, p: 0.06, once: false,
  cond: G => okG(G) && G.hb && G.hb.rv && Object.keys(G.hb.rv).length > 0 && G.hb.rpY !== G.year - 1,
  setup: G => { const h = st(), k = B.pick(Object.keys(h.rv)), r = h.rv[k]; if (!r || !TOUR[k]) return null; h.rpY = G.year; return { k, r }; },
  icon: '😤', title: 'O rival de sempre',
  text: (G, c) => `${rvName(c.r)}${rvFrom(c.r)}, ${B.gp(c.r, 'seu rival', 'sua rival')} nos torneios de ${TOUR[c.k].nm}, postou no Bobogram: "Treinando pesado. Ano que vem tem revanche 😏". O placar entre vocês está ${num(c.r.d)} × ${num(c.r.w)}.`,
  choices: [
    { t: 'Responder com classe', fx: (G, c) => { B.stat('karma', 2); B.stat('hap', 2); return { t: `Você comentou "Que vença ${B.g('o melhor', 'a melhor')}! 👏". Ganhou 40 curtidas e a admiração da torcida.`, c: 'good' }; } },
    { t: 'Provocar de volta', fx: (G, c) => { B.stat('hap', 3); B.stat('karma', -1); const g = gain(c.k, 2); return { t: `Você respondeu com um meme de ${B.gp(c.r, 'um palhaço', 'uma palhaça')} e passou o mês treinando de raiva.${g}` }; } },
    { t: (G, c) => (G.me.age >= 18 ? 'Chamar para um café' : 'Chamar para tomar um sorvete'), cond: (G, c) => c.r.lang === 'pt',
      fx: (G, c) => {
        if (B.chance(0.5)) {
          const p = B.newNpc({ rel: 'amigo', g: c.r.g, first: c.r.f, last: c.r.l, age: B.clamp(G.me.age + num(c.r.ad), 6, 99), bond: 55 });
          delete st().rv[c.k];
          B.stat('hap', 4);
          return { t: `Vocês conversaram por três horas sobre ${TOUR[c.k].nm} e descobriram que odeiam os mesmos jurados. ${B.first(p)} virou ${B.gp(p, 'seu amigo', 'sua amiga')}!`, c: 'good' };
        }
        return { t: `${c.r.f} visualizou e não respondeu. A rivalidade continua.` };
      } }
  ]
});

// 3. trapaça do adversário
B.ev({
  id: 'hb_trapaca', min: 9, max: 85, p: 0.04,
  cond: G => okG(G) && KEYS.some(k => CHEAT[k] && B.skill(k) && convida(k)),
  setup: G => { const k = bestHobby(x => CHEAT[x] && convida(x)); return k ? { k, L: avail(k) } : null; },
  icon: '🕵️', title: 'Tem trapaça nesse torneio',
  text: (G, c) => `Você se inscreveu ${em(tn(c.k, c.L))} e, na final, percebeu que o adversário estava competindo ${CHEAT[c.k]}. O juiz também não reparou.`,
  choices: [
    { t: 'Denunciar à organização', fx: (G, c) => {
      consume(c.k);
      if (B.chance(0.6)) { B.stat('karma', 3); B.stat('hap', 6); const x = award(c.k, c.L, 1, { tap: true }); return { t: `O trapaceiro foi desclassificado e o título caiu no seu colo. ${B.g('Campeão', 'Campeã')} no tapetão, mas ${B.g('campeão', 'campeã')}! ${x}`, c: 'good' }; }
      B.stat('hap', -3); return { t: 'O organizador era tio do trapaceiro. Arquivaram a denúncia e ainda te olharam torto.', c: 'bad' };
    } },
    { t: 'Fingir que foi limpo', fx: (G, c) => { consume(c.k); B.stat('karma', -1); B.stat('hap', 2); const x = award(c.k, c.L, 2); return { t: `Você ficou com a prata e um gosto amargo na boca. ${x}` }; } },
    { t: 'Trapacear também', cond: G => G.me.age >= 12, fx: (G, c) => {
      consume(c.k); B.stat('karma', -6);
      if (B.chance(0.45)) { B.stat('hap', 3); const x = award(c.k, c.L, 1, { cheat: true }); return { t: `Trapaça contra trapaça: você venceu. Toda vez que olhar esse troféu, vai lembrar. ${x}` }; }
      B.stat('hap', -6); return { t: 'Os dois foram desclassificados. O terceiro colocado agradeceu emocionado.', c: 'bad' };
    } }
  ]
});

// 4. técnico/mentor
B.ev({
  id: 'hb_tecnico', min: 8, max: 75, p: 0.05,
  cond: G => okG(G) && !(G.hb && G.hb.coach) && KEYS.some(k => B.skill(k) >= 20),
  setup: G => {
    const k = bestHobby(null, 20); if (!k) return null;
    const g = B.chance(0.5) ? 'm' : 'f';
    return { k, co: { k, f: B.freshName(g, G.country), g }, fee: B.price(2500) };
  },
  icon: '🧑‍🏫', title: (G, c) => B.gp(c.co, 'Um técnico apareceu', 'Uma técnica apareceu'),
  text: (G, c) => `${B.gp(c.co, 'O ex-campeão', 'A ex-campeã')} ${c.co.f} viu você praticando ${TOUR[c.k].nm} e disse: "Tem talento. Mas falta método. Comigo, você chega ao Mundial."`,
  choices: [
    { t: (G, c) => `Contratar (${B.fmt(c.fee)})`, cond: G => G.me.age >= 18, fx: (G, c) => {
      if (!B.pay(c.fee)) return { t: 'Você não tinha o dinheiro. O técnico deixou o cartão "para quando der".' };
      st().coach = Object.assign({ y: G.year }, c.co); const g = gain(c.k, 4);
      return { t: `${c.co.f} agora é ${B.gp(c.co, 'seu técnico', 'sua técnica')} de ${TOUR[c.k].nm}. Primeira lição: "Menos desculpa, mais treino".${g}`, c: 'good' };
    } },
    { t: () => 'Pedir para ' + B.quemCria('pagar', 'pagarem').replace('seus pais', 'os seus pais'), cond: G => G.me.age < 18 && B.parents().length > 0, fx: (G, c) => {
      if (B.chance(0.65)) { st().coach = Object.assign({ y: G.year }, c.co); const g = gain(c.k, 4); B.parents().forEach(p => B.bond(p, 2)); return { t: `${B.cap(B.quemCria('topou', 'toparam'))}! ${c.co.f} agora é ${B.gp(c.co, 'seu técnico', 'sua técnica')} de ${TOUR[c.k].nm}.${g}`, c: 'good' }; }
      B.skill(c.k, 1); return { t: `${B.cap(B.quemCria('disse', 'disseram'))} que técnico bom é vídeo de graça no BoboTube.` };
    } },
    { t: () => `Aprender ${B.g('sozinho', 'sozinha')} pelo BoboTube`, fx: (G, c) => { const g = gain(c.k, 2); return { t: `Você assistiu 47 tutoriais de ${TOUR[c.k].nm}, 12 deles em velocidade 2x.${g}` }; } },
    { t: 'Recusar', fx: (G, c) => ({ t: `"Talento a gente lapida", disse ${B.gp(c.co, 'o técnico', 'a técnica')}, indo embora devagar para dar tempo de você mudar de ideia.` }) }
  ]
});

// 5. patrocínio da padaria
B.ev({
  id: 'hb_patrocinio', min: 10, max: 85, p: 0.07, once: false,
  cond: G => okG(G) && Array.isArray(G.trophies) && G.trophies.some(t => t.lvl >= 1) && !(G.hb && G.hb.sp) && !(G.hb && G.hb.spY === G.year - 1),
  setup: G => { const s = B.pick(SPONSORS); st().spY = G.year; return { n: s[0], a: s[1] }; },
  icon: '🥖', title: 'Proposta de patrocínio',
  text: (G, c) => `${c.a === 'o' ? 'O' : 'A'} ${c.n} viu sua foto no pódio e quer te patrocinar: logo na camisa em todos os torneios por três anos.`,
  choices: [
    { t: 'Aceitar (com logo nas costas)', fx: (G, c) => { st().sp = { n: c.n, a: c.a, until: G.year + 2 }; const v = B.price(600); B.earn(v); return { t: `Fechado! Você recebeu ${B.fmt(v)} de adiantamento e um saco de pão por semana.`, c: 'good' }; } },
    { t: 'Pedir o dobro', fx: (G, c) => {
      if (B.chance(0.45)) { st().sp = { n: c.n, a: c.a, until: G.year + 2 }; const v = B.price(1200); B.earn(v); return { t: `Negociação de craque: ${B.fmt(v)} de adiantamento e pão de queijo liberado.`, c: 'good' }; }
      return { t: `${c.a === 'o' ? 'O' : 'A'} ${c.n} preferiu patrocinar o time de bocha dos aposentados.`, c: 'bad' };
    } },
    { t: 'Recusar: arte não se vende', fx: () => { B.stat('karma', 1); return { t: 'Você recusou. Nem por pão de queijo. Admirável e meio burro.' }; } }
  ]
});

// 6. troféu quebrado na mudança
B.ev({
  id: 'hb_mudanca', min: 18, max: 95, p: 0.05,
  cond: G => okG(G) && Array.isArray(G.trophies) && G.trophies.length >= 3 && !!(G.hm && G.hm.movedY != null && G.hm.movedY >= G.year - 1),
  setup: G => { const t = pickTrophy(x => !x.cola && !x.arte); return t ? { t } : null; },
  icon: '📦', title: 'Desastre na mudança',
  text: (G, c) => `Na mudança dos móveis da sala, a caixa da estante escorregou da escada. O troféu "${c.t.n}" se partiu em três pedaços.`,
  choices: [
    { t: 'Colar com Superbobo', fx: (G, c) => { c.t.cola = 1; B.stat('hap', -1); return { t: 'O troféu ficou meio torto, mas de pé. Igual você depois dos 40.' }; } },
    { t: 'Dizer que agora é arte moderna', fx: (G, c) => { c.t.arte = 1; B.stat('hap', 2); return { t: 'Você batizou a obra de "Vitória Fragmentada". Uma visita disse que é a peça mais bonita da casa.', c: 'good' }; } },
    { t: 'Jogar fora (dói, mas tudo bem)', fx: (G, c) => { const l = trophies(), i = l.indexOf(c.t); if (i >= 0) l.splice(i, 1); B.stat('hap', -4); return { t: 'Você jogou os pedaços fora. A memória fica; o troféu foi pro lixo reciclável.', c: 'bad' }; } }
  ]
});

// 7. filho seguindo seus passos
B.ev({
  id: 'hb_filho', min: 26, max: 95, p: 0.07,
  cond: G => okG(G) && Array.isArray(G.trophies) && G.trophies.length > 0 && B.kids().some(p => p.age >= 6 && p.age <= 12),
  setup: G => { const kid = B.pick(B.kids().filter(p => p.age >= 6 && p.age <= 12)), t = HB.top(G, 1)[0]; return kid && t && TOUR[t.k] ? { kid, k: t.k } : null; },
  icon: '👣', dx: 'Seguindo os seus passos', title: 'Seguindo seus passos',
  text: (G, c) => `${B.first(c.kid)}, ${B.gp(c.kid, 'seu filho', 'sua filha')} de ${c.kid.age} anos, passou a tarde olhando sua estante de troféus e anunciou: "Quero ser ${B.gp(c.kid, 'campeão', 'campeã')} de ${TOUR[c.k].nm} igual ${B.g('ao papai', 'à mamãe')}!"`,
  choices: [
    { t: 'Treinar junto todo fim de semana', fx: (G, c) => { B.bond(c.kid, 8); B.stat('hap', 5); if (TOUR[c.k].sport) B.stat('hea', 2); return { t: `Vocês treinaram ${B.gpar(c.kid, 'juntos', 'juntas')} o ano todo. ${B.first(c.kid)} já imita até a sua cara de concentração.`, c: 'good' }; } },
    { t: 'Inscrever no torneio infantil', fx: (G, c) => {
      const name = tn(c.k, 0);
      if (B.chance(0.3 + B.skill(c.k) / 400)) { B.bond(c.kid, 6); B.stat('hap', 8); B.memory(`${B.first(c.kid)} ganhou o primeiro troféu`, '🏆', c.kid.id); return { t: `${B.first(c.kid)} venceu ${pa(name)} (categoria infantil)! Você chorou mais do que no seu próprio título.`, c: 'good' }; }
      B.bond(c.kid, 4); B.stat('hap', 2); return { t: `${B.first(c.kid)} ficou em 6º lugar ${em(name)}, ganhou medalha de participação e dormiu ${B.gp(c.kid, 'abraçado', 'abraçada')} com ela.` };
    } },
    { t: 'Deixar escolher o próprio hobby', fx: (G, c) => { B.bond(c.kid, 3); B.stat('karma', 2); return { t: `${B.first(c.kid)} pensou bem e escolheu ${B.pick(['tocar tuba', 'colecionar tampinhas', 'fazer vídeos de slime', 'criar minhocas', 'aprender mágica'])}. Você apoiou. Com um sorriso amarelo.` }; } }
  ]
});

// 8. depois do título: festa e confusão (automático)
B.ev({
  id: 'hb_hino', min: 6, max: 100, p: 0.3, once: false,
  cond: G => okG(G) && G.hb && G.hb.lastWin && G.hb.lastWin.y === G.year - 1 && G.hb.lastWin.lvl >= 2 && G.hb.hnY !== G.hb.lastWin.y,
  setup: G => { const h = st(); h.hnY = h.lastWin.y; return { w: h.lastWin }; },
  fx: (G, c) => {
    const f = G.me.first || 'Campeão', wrong = f.length > 1 ? f[0] + 'h' + f.slice(1) : f + 'h';
    return B.pick([
      `Na cerimônia ${de(c.w.n)}, tocaram o hino errado. Você cantou mesmo assim, com a mão no peito.`,
      `A prefeitura pendurou uma faixa "PARABÉNS, ${wrong.toUpperCase()}!" na praça. Escreveram seu nome errado, mas a intenção valeu.`,
      `${B.cap(B.tia())} mandou a foto do pódio ${de(c.w.n)} em 38 grupos de ZapZap. Até o grupo do condomínio de outra cidade viu.`,
      `O padeiro colou a notícia do seu título ${em(c.w.n)} ao lado da máquina de café. Agora você ganha um pão de queijo a mais.`
    ]);
  }
});

// 9. entrevista para a TV local
B.ev({
  id: 'hb_entrevista', min: 8, max: 100, p: 0.3, once: false,
  cond: G => okG(G) && G.hb && G.hb.lastWin && G.hb.lastWin.y === G.year - 1 && G.hb.lastWin.lvl >= 2 && G.hb.ivY !== G.hb.lastWin.y,
  setup: G => { const h = st(); h.ivY = h.lastWin.y; return { w: h.lastWin }; },
  icon: '🎙️', title: 'Entrevista na TV Bobo',
  text: (G, c) => `A TV Bobo local quer entrevistar ${B.g('o campeão', 'a campeã')} ${de(c.w.n)}. O repórter já chegou com o microfone e um assistente segurando um rebatedor de luz.`,
  choices: [
    { t: 'Ser humilde', fx: () => { B.stat('karma', 2); B.fame(1); return { t: '"Foi trabalho de equipe", você disse, mesmo competindo sozinh' + B.o() + '. A cidade inteira te achou um amor.', c: 'good' }; } },
    { t: G => `Agradecer ${B.npcs('mae').some(p => !p.away) ? 'à mãe' : 'à família'}, ${G.hb && G.hb.coach ? B.gp(G.hb.coach, 'ao técnico', 'à técnica') : 'ao técnico'} e ao pastel da feira`, fx: () => { B.stat('hap', 3); const m = B.npcs('mae').find(p => !p.away); if (m) B.bond(m, 5); return { t: `Você agradeceu a todo mundo e mandou um beijo pro pastel de queijo da feira. ${m ? 'Sua mãe gravou e assistiu 40 vezes.' : 'O pasteleiro te mandou um combo de presente.'}`, c: 'good' }; } },
    { t: 'Prometer o título mundial', cond: (G, c) => c.w.lvl < 4, fx: () => { B.fame(2); B.stat('hap', 2); return { t: '"Ano que vem, o mundo!", você gritou para a câmera. Agora a cidade inteira vai cobrar.' }; } },
    { t: 'Falar mal do adversário', fx: () => { B.stat('karma', -3); B.fame(1); B.stat('hap', 2); return { t: 'Você disse que o adversário "joga igual a minha avó". A avó dele respondeu no Bobogram. Virou meme.' }; } }
  ]
});

// 10. lesão no treino
B.ev({
  id: 'hb_lesao', min: 10, max: 80, p: 0.04, once: false,
  cond: G => okG(G) && Object.keys(SPORT_HURT).some(k => B.skill(k) >= 25) && !(G.hb && (G.hb.inj === G.year || G.hb.lsY >= G.year - 3)),
  setup: G => { const k = bestHobby(x => SPORT_HURT[x], 25); if (!k) return null; st().lsY = G.year; return { k }; },
  icon: '🤕', title: 'Lesão no treino',
  text: (G, c) => `Você ${SPORT_HURT[c.k]} treinando ${TOUR[c.k].nm}. O médico disse "repouso". Você ouviu "dá pra competir".`,
  choices: [
    { t: 'Descansar e fazer fisioterapia', fx: G => { st().inj = G.year; B.stat('hea', 3); return { t: 'Você descansou como manda o figurino. Sem torneios de esporte este ano, mas o corpo agradeceu.' }; } },
    { t: 'Competir no sacrifício', fx: G => { st().hurt = G.year; B.stat('hea', -5); B.stat('hap', 1); return { t: 'Você enfaixou tudo e seguiu em frente. Vai competir mancando este ano.', c: 'bad' }; } },
    { t: 'Pedir para a vizinha benzer', fx: G => {
      if (B.chance(0.5)) { B.stat('hea', 2); return { t: 'A vizinha benzeu com um raminho de arruda e a dor sumiu. Ciência? Fé? Pomada de arnica? Ninguém sabe.', c: 'good' }; }
      st().inj = G.year; return { t: 'A benzedeira disse que era "olho gordo" e mandou descansar. Sem torneios de esporte este ano.' };
    } }
  ]
});

// 11. categoria master
B.ev({
  id: 'hb_master', min: 60, max: 92, p: 0.08,
  cond: G => okG(G) && KEYS.some(k => B.skill(k) && convida(k)),
  setup: G => { const k = bestHobby(convida); if (!k) return null; const base = avail(k, 'mas'), L = Math.min(maxBySkill(k, 'mas'), base + 1); return { k, L, wild: L > base }; },
  icon: '👴', title: 'Chamado da categoria master',
  text: (G, c) => `A categoria master ${de(tn(c.k, c.L))} te chamou. ${B.freshPick('hb_master_t', ['Lá todo mundo tem joelho de vidro, remédio de pressão na pochete e muita vontade de ganhar.', 'O regulamento prevê três intervalos, uma ambulância e o direito de esquecer o placar.', 'O favorito tem 84 anos e duas próteses. Diz que as próteses são a parte nova.', 'A inscrição pede nome, idade e o telefone de alguém que venha buscar.'])}`,
  choices: [
    { t: 'Competir!', sub: 'minijogo', fx: (G, c) => compete(c.k, c.L, { wild: c.wild }) },
    { t: 'Ir só para torcer e comer pastel', fx: () => { B.stat('hap', 3); return { t: B.freshPick('hb_master_r', ['Você torceu para os dois lados, comeu dois pastéis e deu palpite em tudo. O juiz veio perguntar se você queria o apito.', 'O pastel saiu antes da final. A final parou para esperar o pastel.', 'Você ficou na arquibancada, do lado da ambulância. O motorista entende muito do assunto.']) }; } }
  ]
});

// 12. abóbora gigante
B.ev({
  id: 'hb_abobora', min: 8, max: 95, p: 0.06,
  cond: G => okG(G) && B.skill('jardinagem') >= 15 && canEnter('jardinagem'),
  setup: G => ({ L: Math.max(0, avail('jardinagem')) }),
  icon: '🎃', title: 'Abóbora monstruosa',
  text: () => 'Sua abóbora cresceu tanto que o cachorro do vizinho late para ela todo dia. Já precisa de carrinho de mão para mover.',
  choices: [
    { t: (G, c) => `Inscrever ${em(tn('jardinagem', c.L))}`, sub: 'minijogo', fx: (G, c) => compete('jardinagem', c.L, { boost: 0.05 }) },
    { t: 'Fazer doce de abóbora para a rua toda', fx: () => { B.stat('karma', 3); B.stat('hap', 3); return { t: 'Você fez doce de abóbora com coco para a rua inteira. A vizinhança te ama (e pede mais).', c: 'good' }; } },
    { t: 'Vender na feira', fx: () => { const v = B.price(B.rand(40, 120)); B.money(v); return { t: `Você vendeu a abóbora na feira por ${B.fmt(v)}. Precisou de três pessoas para carregar.`, c: 'good' }; } }
  ]
});

// 13. concurso de bolos da igreja
B.ev({
  id: 'hb_bolo', min: 8, max: 95, p: 0.05,
  cond: G => okG(G) && B.skill('culinaria') >= 10 && !blockReason('culinaria'),
  icon: '🎂', title: 'Concurso de Bolos da Igreja',
  text: () => 'A igreja do bairro anunciou o tradicional Concurso de Bolos. O júri: as senhoras da quermesse, que não erram um ponto de massa há 40 anos.',
  choices: [
    { t: 'Bolo de cenoura com cobertura de chocolate', fx: G => {
      consume('culinaria');
      const s = B.skill('culinaria'), pl = B.chance(0.2 + s / 220) ? 1 : B.chance(0.5) ? B.rand(2, 3) : 0;
      if (!pl) { B.stat('hap', -1); return { t: 'Seu bolo afundou no meio. As senhoras disseram "tá gostosinho" com aquele olhar de pena.' }; }
      B.stat('hap', pl === 1 ? 6 : 3); const x = award('culinaria', 0, pl);
      return { t: `${pl === 1 ? 'Primeiro lugar!' : pl + 'º lugar!'} A cobertura escorreu do jeito certo e uma jurada pediu um pedaço "pra viagem". ${x}`, c: 'good' };
    } },
    { t: 'O bolo de fubá da receita da vó', fx: G => {
      consume('culinaria');
      const vo = B.npcs('avo').find(p => p.g === 'f'); if (vo) B.bond(vo, 4);
      const s = B.skill('culinaria'), pl = B.chance(0.25 + s / 200) ? 1 : B.chance(0.5) ? B.rand(2, 3) : 0;
      if (!pl) { B.stat('hap', -1); return { t: `O bolo saiu meio solado. ${vo ? 'Sua avó disse que faltou "amor e mais um ovo".' : 'As juradas disseram que faltou "o toque da vó".'}` }; }
      B.stat('hap', pl === 1 ? 6 : 3); const x = award('culinaria', 0, pl);
      return { t: `${pl === 1 ? 'Primeiro lugar!' : pl + 'º lugar!'} O cheirinho de fubá fez uma jurada lembrar da infância. ${x}`, c: 'good' };
    } },
    { t: 'Comprar um bolo na padaria e fingir que é seu', fx: G => {
      consume('culinaria'); B.stat('karma', -4);
      if (B.chance(0.35)) { B.stat('hap', 2); const x = award('culinaria', 0, 1, { cheat: true }); return { t: `Você ganhou! A irmã Socorro elogiou "a leveza da massa". Você vai pro inferno, mas de barriga cheia. ${x}` }; }
      B.stat('hap', -5); return { t: 'A etiqueta da padaria estava colada no fundo da forma. Vexame público na quermesse.', c: 'bad' };
    } }
  ]
});

// 14. jurado do torneio infantil
B.ev({
  id: 'hb_juri', min: 25, max: 90, p: 0.04,
  cond: G => okG(G) && KEYS.some(k => B.skill(k) >= 70),
  setup: G => { const k = bestHobby(null, 70); return k ? { k } : null; },
  icon: '🧑‍⚖️', title: 'Convite para o júri',
  text: (G, c) => `Convidaram você para ser jurad${B.o()} ${de(tn(c.k, 0))}, categoria infantil. Doze crianças, doze mães na plateia e você no meio.`,
  choices: [
    { t: 'Ser justo e técnico', fx: () => { B.stat('karma', 2); return { t: 'Você julgou com rigor. As mães do 2º ao 12º lugar pararam de te seguir no Bobogram.' }; } },
    { t: 'Dar nota 10 para todo mundo', fx: () => { B.stat('hap', 4); return { t: 'Doze crianças empataram em primeiro. A organização teve que sair correndo para comprar mais troféus.', c: 'good' }; } },
    { t: 'Aceitar o "agrado" de uma mãe', fx: () => { B.stat('karma', -5); B.stat('hap', 1); return { t: 'Um pote de brigadeiro "por fora". O filho dela ganhou. Você não dormiu direito, mas os brigadeiros estavam ótimos.', c: 'bad' }; } }
  ]
});

// 15. amuleto da sorte
B.ev({
  id: 'hb_amuleto', min: 8, max: 95, p: 0.05,
  cond: G => okG(G) && G.hb && num(G.hb.n) >= 1 && !G.hb.luck,
  icon: '🧦', title: 'A meia da sorte',
  text: () => 'Você reparou que foi bem no último torneio usando uma meia furada. Coincidência? Você acha que não.',
  choices: [
    { t: 'Adotar a meia da sorte (sem lavar, claro)', fx: () => { st().luck = 1; B.stat('look', -1); return { t: 'A meia agora tem nome: Dona Sorte. Ninguém chega perto dela. Nem de você, nos dias de torneio.' }; } },
    { t: 'Lavar a meia como uma pessoa normal', fx: () => ({ t: 'A meia foi lavada. Se a sorte desceu pelo ralo, só o tempo dirá.' }) },
    { t: 'Comprar um pé de coelho também', fx: () => { const v = B.price(30); if (!B.pay(v)) return { t: 'Sem dinheiro nem para o pé de coelho. Vai na fé mesmo.' }; st().luck = 1; return { t: `Você comprou um pé de coelho de pelúcia por ${B.fmt(v)} e prendeu na mochila. Superstição completa.` }; } }
  ]
});

// 16. legado: troféus de quem veio antes
B.ev({
  id: 'hb_legado', min: 8, max: 75, p: 0.3,
  cond: G => okG(G) && G.hb && G.hb.her && TOUR[G.hb.her.k],
  setup: G => ({ her: st().her }),
  icon: '🏛️', title: 'A estante da família',
  text: (G, c) => `Na casa da família ainda está a estante de troféus ${c.her.pg === 'f' ? 'da sua mãe' : 'do seu pai'}, ${c.her.pf}. O maior de todos: "${c.her.n}". Você ficou um tempão olhando.`,
  choices: [
    { t: (G, c) => `Seguir os passos ${NO[c.her.k]} ${TOUR[c.her.k].nm}`, fx: (G, c) => { const g = gain(c.her.k, 8); B.stat('hap', 3); return { t: `Você pegou o equipamento antigo e começou a treinar ${TOUR[c.her.k].nm}. Parece que está no sangue.${g}`, c: 'good' }; } },
    { t: 'Polir os troféus e seguir seu próprio caminho', fx: () => { B.stat('hap', 2); B.stat('karma', 1); return { t: 'Você poliu cada troféu com carinho e decidiu escrever sua própria história.' }; } },
    { t: G => (G.me.age >= 18 ? 'Levar o troféu mais bonito para a sua casa' : 'Guardar o troféu mais bonito no quarto'), fx: (G, c) => { B.addItem({ kind: 'item', name: `Troféu de ${c.her.pf}`, icon: '🏆', value: B.price(150) }); B.stat('hap', 2); return { t: `O troféu de ${c.her.pf} agora fica na sua estante. Brilha mais que qualquer coisa ${G.me.age >= 18 ? 'na sala' : 'no quarto'}.`, c: 'good' }; } }
  ]
});

// 17. netos e a estante
B.ev({
  id: 'hb_neto', min: 62, max: 110, p: 0.07,
  cond: G => okG(G) && Array.isArray(G.trophies) && G.trophies.length >= 2 && B.npcs('neto').some(p => p.age >= 5 && p.age <= 15),
  setup: G => { const n = B.pick(B.npcs('neto').filter(p => p.age >= 5 && p.age <= 15)); return n ? { n } : null; },
  icon: '👵', title: 'Histórias da estante',
  text: (G, c) => `${B.first(c.n)}, ${B.gp(c.n, 'seu neto', 'sua neta')}, apontou para a estante: "${B.g('Vô', 'Vó')}, de onde vieram esses troféus todos?"`,
  choices: [
    { t: 'Contar a história (aumentando um pouquinho)', fx: (G, c) => { B.stat('hap', 5); B.bond(c.n, 6); return { t: 'Na sua versão, a final teve 40 mil pessoas, chuva de granizo e um helicóptero. Ninguém duvidou.', c: 'good' }; } },
    { t: 'Dar um troféu de presente', fx: (G, c) => {
      const l = trophies(), keep = HB.top(G, 1)[0], gift = sorted(l).reverse().find(t => t !== keep);
      if (gift) l.splice(l.indexOf(gift), 1);
      B.bond(c.n, 10); B.stat('hap', 4); B.memory(`Deu um troféu de presente para ${B.first(c.n)}`, '🏆', c.n.id);
      return { t: `${B.first(c.n)} saiu correndo com o troféu${gift ? ` ("${gift.n}")` : ''} para mostrar para a escola inteira.`, c: 'good' };
    } },
    { t: 'Mandar ir treinar em vez de perguntar', fx: (G, c) => { B.bond(c.n, -2); return { t: `${B.first(c.n)} foi... jogar videogame. Mas prometeu pensar no assunto.` }; } }
  ]
});

// 18. notícia do rival (automático)
B.ev({
  id: 'hb_rival_news', min: 8, max: 95, p: 0.05, once: false,
  cond: G => okG(G) && G.hb && G.hb.rv && Object.keys(G.hb.rv).length > 0 && G.hb.rnY !== G.year - 1,
  setup: G => { const h = st(), k = B.pick(Object.keys(h.rv)), r = h.rv[k]; if (!r || !TOUR[k]) return null; h.rnY = G.year; return { k, r }; },
  fx: (G, c) => B.pick([
    `${rvName(c.r)}, ${B.gp(c.r, 'seu rival', 'sua rival')} de ${TOUR[c.k].nm}, postou foto com um troféu novo e a legenda "saudades de competir com gente boa". Indireta?`,
    `Você soube que ${rvName(c.r)} contratou ${B.gp(c.r, 'um técnico', 'uma técnica')} só para te vencer em ${TOUR[c.k].nm}. Lisonjeiro e assustador.`,
    `${rvName(c.r)} deu uma entrevista dizendo que você é "${B.g('um adversário respeitável', 'uma adversária respeitável')}, mas previsível". Você vai mostrar o previsível.`
  ])
});

})();
