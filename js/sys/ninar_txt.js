/* BoboLife — História de dormir (prefixo ni_): as peças. CARREGAR ANTES de outrolado.js e de ninar.js.
   O herói: {h} o boi · {H} O boi · {dh} do boi · {hn} boi · {u} um boi · {n} o Osvaldo · {nn} Osvaldo · {ele} {dele} {nele} · [o|a] pelo gênero dele
   O que ele carrega: {j} o chapéu · {uj} um chapéu · {dj} do · {nj} no · <o|a>     O que atrapalha: {b} o dentista · {ub} um dentista · {db} do · ~o|a~
   {q} quanto demorou · {d} o que queria · {k} a criança que ouve · *assim* é gesto, sai em itálico. Maiúscula na chave, maiúscula no texto. */
'use strict';
(function () {
const B = window.B; if (!B) return; B.sys = B.sys || {};
const X = B.sys.ninarTxt = {};

// HERÓIS: ícone, gênero, nome, o que se diz dele (depois de "que"), em quem ele vira quando a memória troca, tipo (b bicho, m móvel; mm móvel sem perna)
X.H = {
  boi: ['🐂', 'm', 'boi', 'pedia licença para tudo', 'cavalo', 'b'],
  galinha: ['🐔', 'f', 'galinha', 'não gostava de acordar cedo', 'pombo', 'b'],
  jacare: ['🐊', 'm', 'jacaré', 'sentia cócega na barriga', 'tartaruga', 'b'],
  pombo: ['🐦', 'm', 'pombo', 'ia a pé para todo lugar', 'galinha', 'b'],
  tartaruga: ['🐢', 'f', 'tartaruga', 'já nasceu atrasada', 'jacare', 'b'],
  polvo: ['🐙', 'm', 'polvo', 'só tinha uma meia', 'formiga', 'b'],
  formiga: ['🐜', 'f', 'formiga', 'mandava em todo mundo', 'polvo', 'b'],
  cavalo: ['🐴', 'm', 'cavalo', 'tinha alergia a mato', 'boi', 'b'],
  geladeira: ['', 'f', 'geladeira', 'sentia muito frio', 'roupeiro', 'mm'],
  sofa: ['🛋️', 'm', 'sofá', 'nunca tinha conseguido sentar', 'cadeira', 'm'],
  roupeiro: ['', 'm', 'guarda-roupa', 'nunca tinha o que vestir', 'geladeira', 'mm'],
  ventilador: ['', 'm', 'ventilador', 'dizia não para tudo', 'relogio', 'mm'],
  cadeira: ['🪑', 'f', 'cadeira', 'fingia que tinha quatro pernas', 'sofa', 'm'],
  relogio: ['⏰', 'm', 'despertador', 'sempre perdia a hora', 'ventilador', 'mm'],
  chinelo: ['', 'm', 'chinelo esquerdo', 'jurava que era o direito', 'panela', 'mm'],
  panela: ['', 'f', 'panela de pressão', 'estava tentando ficar calma', 'chinelo', 'mm']
};
X.NM = { m: ['Osvaldo', 'Reinaldo', 'Valdir', 'Adalberto', 'Nivaldo', 'Clodoaldo', 'Juvenal', 'Agenor', 'Genivaldo', 'Durval'], f: ['Neide', 'Marlene', 'Ivone', 'Odete', 'Jurema', 'Lurdes', 'Zulmira', 'Gertrudes', 'Dalva', 'Arlete'] };
// gente da vida no papel principal
X.TAM = ['era do tamanho de uma colher', 'tinha três metros de altura', 'voava baixinho', 'virava peixe quando tomava banho'];
X.EU = 'nunca, nunca tinha sono';
X.PET = 'sabia falar';

// O QUE ELE CARREGA: ícone, gênero, nome
X.J = {
  chapeu: ['🎩', 'm', 'chapéu'], guarda: ['☂️', 'm', 'guarda-chuva'], buzina: ['📯', 'f', 'buzina'], travesseiro: ['', 'm', 'travesseiro'], colher: ['🥄', 'f', 'colher de pau'], radio: ['📻', 'm', 'rádio de pilha'], mala: ['🧳', 'f', 'mala vazia'], lanterna: ['🔦', 'f', 'lanterna'], bacia: ['', 'f', 'bacia'], melancia: ['🍉', 'f', 'melancia'], pote: ['', 'm', 'pote de sorvete com feijão dentro'], sino: ['🔔', 'm', 'sino'], vassoura: ['🧹', 'f', 'vassoura']
};
X.P1 = [
  'Era uma vez {abre}. Aonde {ele} ia, levava {uj}.',
  'Era uma vez {abre} e não saía de casa sem {uj}.',
  'Era uma vez {abre} e dormia abraçad[o|a] com {uj}.'
];
X.UB = { escuro: 'o escuro', vento: 'o vento', zuleica: 'a dona Zuleica', balcao: 'a moça do carimbo', sopa: 'a chuva de sopa' };

// O QUE ELE QUER: o que a criança grita, infinitivo, como se conta, como fica quando dá certo (depois de "e aí" ou de "{ele}")
X.D = {
  mar: ['Queria ver o mar!', 'ver o mar', 'O sonho {dele} era ver o mar. {Ele} já tinha visto a palavra escrita, e achou curta para uma coisa daquele tamanho.', 'viu o mar, achou grande e perguntou quem enxugava'],
  assobio: ['Queria aprender a assobiar!', 'aprender a assobiar', 'O sonho {dele} era aprender a assobiar. Treinava todo dia, e só saía vento e um pouco de cuspe.', 'assobiou. Saiu baixinho e meio torto, e três cachorros vieram ver'],
  xicara: ['Precisava devolver uma xícara!', 'devolver uma xícara', 'Fazia muito tempo que {ele} precisava devolver uma xícara emprestada. Quem deve xícara não dorme direito.', 'devolveu a xícara. A dona nem lembrava que era dela, e serviu um café'],
  lua: ['Queria ir para a lua de ônibus!', 'ir para a lua de ônibus', 'O sonho {dele} era ir para a lua, mas de ônibus, porque foguete não tem janela que abre. “Pega o azul e desce no fim”, disseram.', 'chegou à lua, desceu pela porta de trás e agradeceu ao motorista'],
  festa: ['Queria uma festa de aniversário!', 'ter uma festa de aniversário', '{Ele} nunca tinha tido uma festa de aniversário. Ninguém sabia que dia era, nem {ele}. Então resolveu que era naquele.', 'teve a festa. Cantaram parabéns duas vezes, porque na primeira erraram o nome'],
  pastel: ['Queria um pastel do tamanho de uma porta!', 'comer um pastel do tamanho de uma porta', 'Um dia {ele} acordou com vontade de comer um pastel do tamanho de uma porta. Dos menores {ele} já tinha comido, e não resolviam.', 'comeu o pastel, entrou por um lado e saiu pelo outro, com a boca cheia de queijo'],
  mando: ['Queria mandar no mundo por um dia!', 'mandar no mundo por um dia', 'O que {ele} queria mesmo era mandar no mundo por um dia. Um dia só. Já tinha até uma lista.', 'mandou no mundo por um dia. Só deu tempo de acabar com a segunda-feira, e ela voltou'],
  sol: ['Queria saber onde o sol dorme!', 'descobrir onde o sol dorme', '{Ele} queria descobrir onde o sol dorme. Todo mundo dizia “ali atrás”, e ninguém sabia dizer atrás de quê.', 'achou a cama do sol. Estava desarrumada e muito quente'],
  irmao: ['Queria arranjar um irmão!', 'arranjar um irmão', '{Ele} queria arranjar um irmão. Procurou no mercado, no armário e atrás da porta, que é onde as coisas costumam estar.', 'arranjou um irmão. Na mesma noite, perguntou se dava para trocar'],
  carta: ['Queria escrever uma carta para a chuva!', 'mandar uma carta para a chuva', '{Ele} queria mandar uma carta para a chuva. Era uma reclamação, mas com educação.', 'entregou a carta. A chuva leu na hora. Dá para saber porque borrou tudo'],
  poste: ['Queria ficar mais alto que o poste!', 'ficar mais alt[o|a] que o poste', '{Ele} queria ficar mais alt[o|a] que o poste. O poste nunca tinha dito nada, mas olhava de cima.', 'ficou mais alt[o|a] que o poste, e agora é quem troca a lâmpada'],
  quieto: ['Queria achar o lugar mais quieto do mundo!', 'achar o lugar mais quieto do mundo', '{Ele} queria achar o lugar mais quieto do mundo. Em casa não dava, porque tinha uma torneira pingando e um vizinho com opinião.', 'achou o lugar mais quieto do mundo e, de tanta alegria, gritou'],
  nuvem: ['Queria um pedaço de nuvem!', 'levar para casa um pedaço de nuvem', '{Ele} queria levar para casa um pedaço de nuvem. Pequeno, só para mostrar.', 'guardou o pedaço de nuvem no bolso, e o bolso choveu até domingo'],
  corrida: ['Queria ganhar uma corrida!', 'ganhar uma corrida', 'O sonho {dele} era ganhar uma corrida. Podia ser curta. Podia ser contra ninguém.', 'ganhou a corrida, por pouco. Não tinha mais ninguém correndo']
};

// O QUE ATRAPALHA: ícone, gênero, com artigo, o que a criança grita, como se conta
X.O = {
  dentista: ['🦷', 'm', 'o dentista', 'Aí apareceu um dentista!', 'Só que no meio do caminho tinha um dentista, em pé, com a luzinha na testa. “Abre bem”, ele disse. {H} mostrou {j}. O dentista olhou, anotou e pediu para bochechar. Ficaram nisso {q}.'],
  rio: ['🌊', 'm', 'o rio', 'Aí tinha um rio sem ponte!', 'Só que no caminho tinha um rio, e a ponte tinha saído para almoçar. {H} pôs {j} na água, subiu em cima e foi remando com o que dava. A travessia levou {q}.'],
  porteiro: ['🚪', 'm', 'o porteiro', 'Tinha um portão, e o porteiro não deixava!', 'Só que no caminho tinha um portão, e no portão um porteiro que só abria para quem dissesse a palavra certa. {H} passou {q} dizendo todas as que conhecia. A palavra era “oi”.'],
  fila: ['🧍', 'f', 'a fila', 'Tinha uma fila muito grande!', 'Só que no caminho tinha uma fila. Ninguém sabia de quê, e por isso ninguém tinha coragem de sair. {H} esperou {q}, com {j} guardando o lugar. Quando chegou a vez, era a fila para entrar na fila.'],
  chao: ['🕳️', 'm', 'o buraco', 'Aí o chão acabou!', 'Só que lá na frente o chão acabou. Acabou mesmo, tinha até uma plaquinha. {H} sentou na beirada do buraco, com {j} do lado, e esperou {q} até alguém trazer mais chão.'],
  giganta: ['👣', 'f', 'a giganta', 'Aí veio uma giganta!', 'Só que no caminho apareceu uma giganta, que se abaixou e pediu {j} emprestad<o|a>. “É rapidinho”, ela disse. Demorou {q}. Devolveu limp<o|a> e com um bilhete.'],
  vento: ['🌪️', 'm', 'o vento', 'Aí veio um vento e levou tudo!', 'Só que veio um vento forte e levou {j}. {H} correu atrás {q}. O vento achava que era pega-pega, e que estava ganhando.'],
  escuro: ['🌑', 'm', 'o escuro', 'Aí ficou tudo escuro!', 'Só que no meio do caminho ficou escuro, de uma vez, como quando acaba a luz. {H} ficou {q} sem se mexer, segurando {j}. Até que o escuro falou: “Eu também não estou vendo nada.”'],
  zuleica: ['👵', 'f', 'a dona Zuleica', 'Aí encontrou uma vizinha que fala muito!', 'Só que na esquina estava a dona Zuleica, que perguntou se era rapidinho. Contou do joelho, da filha e do joelho outra vez. {H} passou {q} dizendo “aham”, com {j} na mão, já de lado, com um pé no caminho.'],
  dragao: ['🐉', 'm', 'o dragão', 'Aí apareceu um dragão!', 'Só que apareceu um dragão enorme, de boca aberta. {H} fechou os olhos e estendeu {j}. Ficou assim {q}, e nada. O dragão só queria saber se tinha alface no dente. Tinha.'],
  macaco: ['🐒', 'm', 'o macaco', 'Tinha um macaco cobrando para passar!', 'Só que no caminho tinha um macaco cobrando pedágio: duas bananas. {H} só tinha {j}. Discutiram {q}. No fim, o macaco aceitou, olhou bem, devolveu e ainda deu troco.'],
  balcao: ['📋', 'f', 'a moça do carimbo', 'Aí precisava de um papel!', 'Só que para passar precisava de um papel. {H} esperou {q} no balcão. A moça do carimbo olhou {j} dos dois lados, carimbou e disse que estava tudo certo, mas que faltava uma cópia.'],
  montanha: ['⛰️', 'f', 'a montanha', 'Tinha uma montanha no meio!', 'Só que no caminho tinha uma montanha. {H} subiu durante {q}, com {j} nas costas. Lá em cima, a montanha virou a cabeça e perguntou em que ponto {ele} ia descer.'],
  sopa: ['🍲', 'f', 'a sopa', 'Aí choveu sopa!', 'Só que começou a chover sopa. Sopa mesmo, de letrinha. {H} se escondeu embaixo {dj} e esperou {q}. Quando parou, no chão estava escrito “desculpe”.'],
  bruxa: ['🧙', 'f', 'a bruxa', 'Aí tinha uma bruxa!', 'Só que no caminho morava uma bruxa que tinha perdido os óculos. Ela achou que {j} era um sapo e conversou com <ele|ela> durante {q}. “Que sapo educado”, ela disse. “Escuta.”']
};
X.Q = ['uma tarde inteira', 'três dias', 'um mês e meio', 'sete anos', 'cem anos e mais um pouquinho'];

// COMO ACABA: o que a criança grita, resumo de uma linha, como se conta. O resumo entra depois de "e" · x: quem não pode (p gente de verdade)
X.F = {
  deu: ['E conseguiu!', 'conseguiu', 'E não é que deu certo? {Ele} {ok}. Depois voltou para casa e não contou para ninguém, porque ninguém perguntou.'],
  casou: ['E casou com {b}!', 'casou com {b}', 'No fim, {h} e {b} se casaram. Teve bolo, e quem levou as alianças foi {j}. Na lua de mel, {ele} {ok}.', 'p'],
  junto: ['E ficou amig[o|a] {db}!', 'ficou amig[o|a] {db}', 'No fim, {h} convidou {b} para ir junto. Foi bom ter companhia, e foi assim que {ele} {ok}.'],
  sonho: ['Era tudo sonho do cachorro!', 'era tudo sonho de um cachorro', 'Aí o cachorro acordou. Era tudo sonho dele. Por isso cachorro mexe a pata dormindo: é que está chegando na parte {db}.'],
  lanche: ['Voltou para casa e foi de novo!', 'foi de novo no dia seguinte', '{H} voltou para casa sem conseguir. No dia seguinte foi de novo, só que levando um lanche. Com lanche, {ele} {ok}.'],
  pum: ['Aí soltou um pum!', 'soltou um pum', 'Aí {h} soltou um pum tão grande que {b} pediu licença e foi embora. No silêncio que ficou, {ele} {ok}.'],
  indo: ['Está indo até hoje!', 'está indo até hoje', 'E {ele} está indo até hoje. Se você olhar pela janela bem tarde e não vir ninguém, é porque já passou.'],
  padaria: ['Desistiu e abriu uma padaria!', 'abriu uma padaria', 'No meio daquilo tudo, {h} esqueceu o que queria e abriu uma padaria. {B} é ~sócio|sócia~. O pão é bom, e fecha às segundas.'],
  estrela: ['Virou estrela!', 'virou estrela', 'No fim, {h} virou estrela. É aquela ali, meio torta. A fraquinha do lado é {j}.', 'p'],
  coisa: ['Quem conseguiu foi {j}!', 'quem conseguiu foi {j}', 'E quem conseguiu, no fim, foi {j}. {H} só tinha carregado. Até hoje, na hora da foto, {ele} fica atrás.'],
  jantar: ['Aí chamaram para jantar!', 'chamaram para jantar', 'Aí chamaram para jantar e, quando chamam para jantar, a história acaba onde estiver. {B} repetiu o prato.'],
  morreu: ['Aí morreu todo mundo!', 'morreu todo mundo', 'Aí morreu todo mundo. De rir. Menos {b}, que não entendeu a piada e está pensando até hoje.', 'p'],
  prefeito: ['Virou prefeit[o|a]!', 'virou prefeit[o|a]', 'E {h} virou prefeit[o|a]. O primeiro decreto foi sobre {j}. O segundo pedia desculpa pelo primeiro.'],
  volta: ['Aí começou tudo de novo!', 'começou tudo de novo', 'Aí {h} olhou para trás, achou que podia ter feito melhor e voltou para o começo. Por isso tem história amanhã também.'],
  mae: ['A mãe {dele} foi buscar!', 'a mãe {dele} foi buscar', 'Aí a mãe {dele} foi buscar. Já sabia de tudo, porque mãe sabe, e tinha levado um casaco. {H} disse que não estava com frio. Estava.', 'm']
};
X.ID = { mar: '🌊', assobio: '😗', xicara: '☕', lua: '🌕', festa: '🎂', pastel: '🥟', mando: '👑', sol: '🌅', irmao: '👶', carta: '✉️', poste: '💡', quieto: '🤫', nuvem: '☁️', corrida: '🏁' };
X.IF = { deu: '✅', casou: '💒', junto: '🤝', sonho: '🐶', lanche: '🥪', pum: '💨', indo: '👣', padaria: '🥖', estrela: '⭐', coisa: '🏆', jantar: '🍽️', morreu: '💀', prefeito: '🎗️', volta: '🔁', mae: '🙋' };
X.VAZIO = 'E o fim ninguém sabe. Quem estava ouvindo dormiu antes.';

// QUEM CONTA. a: começa · ra: depois de saber o herói · d: já quer acabar · rd · o: idem · x: a mania de quem conta, no meio · f: "acabou" · z: despedida · s: a criança dormiu antes
// {pp} é como a criança chama quem conta
X.V = {
  ma: { a: ['Era uma vez uma princesa que já tinha tomado banho, já tinha jantado e dormia sozinha.', '*Sentou na beirada da cama, sem encostar as costas.* Era uma vez uma coelhinha que ia para a cama cedo. Fim. Brincadeira. Fim quase.', 'Rapidinho, que a roupa está na máquina. Era uma vez um príncipe obediente.'],
    ra: ['{U}. Às nove e quinze da noite. Tá.', '{U}? Tudo bem, {hn} eu conto rápido.'],
    d: ['E um dia {ele} quis ir dormir cedo, porque no outro dia tinha aula.', 'E {ele} só queria uma coisa na vida: cinco minutos. Só cinco.'],
    rd: ['Podia querer uma coisa mais perto, né.', 'Claro que queria.'],
    o: ['Aí {ele} foi, deu tudo certo, voltou, escovou os dentes…', 'Foi, chegou, acabou. Que história boa.'],
    x: ['*A máquina de lavar apitou.* Isso não era da história.', 'E {ele} não reclamou nem uma vez, está ouvindo? Nem uma vez.', '*Dobrou uma meia que achou no chão. Achou a outra. Dobrou as duas.*'],
    f: ['Aí {ele} viu que horas eram, e acabou.', 'E pronto. Boa noite.'],
    z: ['*Apagou a luz, voltou, arrumou a coberta e apagou de novo.*', 'Agora chega. *Ficou mais um pouco.*', '*Saiu na ponta do pé e pisou num brinquedo. Não gritou. Deu para ouvir ela não gritando.*'],
    s: ['*Ela parou no meio da frase. Esperou. Falou “dormiu?” e ninguém respondeu.*', '*Ela contou mais um pedaço, para a coberta. Depois foi estender a roupa.*'] },
  mb: { a: ['Era uma vez uma princesa… *bocejou* …uma princesa que… onde eu estava?', '*Deitou do seu lado, já de olho fechado.* Era uma vez um urso que dormiu. O inverno inteiro. Que inveja.', 'Era uma vez três porquinhos. Dois. Um porquinho, que já é bastante.'],
    ra: ['{U}. Eu ouvi, eu ouvi, estou só descansando o olho.', '{U}? *Abriu um olho.* Está bem.'],
    d: ['E {ele} queria deitar. Só isso. Deitar.', 'E {ele} foi andando, andando, e a reunião ficou para quinta-feira. Não. Espera. Isso não é daqui.'],
    rd: ['Isso. Eu ia dizer isso.', 'Queria, queria, sim. *A voz foi descendo.*'],
    o: ['Aí {ele} encontrou… a conta de luz… não. Encontrou…', 'E no caminho… *silêncio comprido.*'],
    x: ['*Dormiu por quatro segundos. Você contou. Você puxou a manga.* Estou aqui! Onde estávamos?', '*Repetiu a mesma parte duas vezes. A segunda ficou melhor.*', 'E {ele} disse: “Me acorda às seis.” *Ninguém na história tinha dito isso.*'],
    f: ['E… *roncou de leve.*', 'E aí todos descansaram muito. Principalmente quem estava contando.'],
    z: ['*Quem dormiu primeiro foi ela. Você puxou a coberta para o lado dela.*', '*Ela disse “viu, não foi tão difícil”, e não dava para saber com quem.*'],
    s: ['*Ela dormiu. Você dormiu. A história ficou acordada, sem ninguém.*', '*De manhã, nenhuma das duas pontas da cama lembrava quem tinha parado primeiro.*'] },
  pa: { a: ['Era uma vez um rei chamado… como era o nome dele? Um rei.', 'Era uma vez a Chapeuzinho Verde. Vermelho? Tem certeza?', 'Era uma vez os três ursinhos e a… a loira. A moça. A dona do mingau.'],
    ra: ['{U}, anotado.', '{U}. Ess[e|a] eu não vou esquecer.'],
    d: ['E [o nosso amigo|a nossa amiga] {ne}… “{nn}, {pp}.” [O|A] {ne}, foi o que eu disse. Um dia quis ir trabalhar.', 'E {ele} queria… já sei. Comprar uma furadeira.'],
    rd: ['Boa. Melhor que a furadeira.', 'Isso, isso. [O|A] {ne} era assim. “{nn}!” Isso.'],
    o: ['Aí [o|a] {ne} pegou a estrada e chegou, porque saiu cedo e não tinha trânsito.', 'Foi, viu, gostou, voltou. Quase não gastou gasolina.'],
    x: ['E [o|a] {ne} aguentou firme. “É {nn}!” {nn}. {ne} é [o primo|a prima].', '*Fez a voz {db}. Depois fez a voz {dh}. Era a mesma voz.*', 'Isso já aconteceu comigo. Não igual. Mas parecido.'],
    f: ['E [o|a] {ne} viveu feliz para sempre. “{nn}!” [O|A] {nn} também.', 'E acabou, porque eu acho que acabou.'],
    z: ['Boa noite, {ne}. *Dessa vez foi de propósito.*', '*Bateu a cabeça na luminária, como toda noite, e disse que não doeu, como toda noite.*', '*Foi até a porta, voltou e perguntou, baixinho, se [o|a] {ne} ficava bem no fim.*'],
    s: ['*Ele acertou o nome, finalmente. Você já estava dormindo.*', '*Ele ficou um tempo sentado, com a mão no pé da cama. Depois foi ver se a porta estava trancada.*'] },
  pb: { a: ['Era uma vez um castelo, com um problema sério de infiltração.', 'Era uma vez um cavaleiro. A armadura rangia, porque ninguém passava óleo.', 'Era uma vez uma carruagem com o eixo torto. Isso é um perigo.'],
    ra: ['{U}. Certo. E está com a revisão em dia?', '{U}. *Pensou um pouco.* Dá para trabalhar com isso.'],
    d: ['E {ele} queria trocar a torneira da cozinha antes que piorasse.', 'E {ele} queria comprar um jogo de chaves. Completo, com estojo.'],
    rd: ['Dá para fazer. Eu faria por outro caminho, mas dá.', 'E levou ferramenta? Devia ter levado.'],
    o: ['Aí {ele} mediu duas vezes, foi, e deu certo de primeira.', 'Como estava tudo parafusado direito, não aconteceu nada.'],
    x: ['Isso se resolvia com uma fita isolante, mas {ele} não perguntou para ninguém.', '*Mostrou com as mãos o tamanho. Aumentou um pouco.*', 'E sabe por que isso acontece? Falta de manutenção.'],
    f: ['E ficou firme. Pode sacudir. Fim.', 'E está funcionando até hoje, porque foi bem feito. Acabou.'],
    z: ['*Conferiu a janela, a tomada e o pé da cama. Balançou o pé da cama. Balançou de novo.*', 'Amanhã a gente aperta esse parafuso. *Era do criado-mudo.*'],
    s: ['*Ele terminou de explicar a dobradiça. Você já estava longe. Ele saiu e fechou a porta, que não rangeu.*', '*Ele baixou a voz aos poucos, como quem desliga uma máquina.*'] },
  va: { a: ['Era uma vez uma menina que não quis jantar. *Olhou para você.* Não teve história.', 'Era uma vez uma casinha de doce. Era de pão, na verdade, mas um pão muito bom.', '*Trouxe um copo de leite e ficou olhando até acabar.* Era uma vez uma princesa magrinha, coitada.'],
    ra: ['{U}! E já comeu, {ele}?', '{U}. Magr[o|a], aposto.'],
    d: ['E {ele} queria repetir o prato, e deixaram.', 'E {ele} queria sossego e um prato de sopa.'],
    rd: ['Pode. Mas antes {ele} comeu, que não se sai de casa de barriga vazia. Era arroz, feijão e ovo.', 'Que ideia. Mas foi, e levou um bolo embrulhado num pano.'],
    o: ['Aí {ele} foi, comeu bem e voltou corad[o|a].', 'E como tinha almoçado direito, não teve problema nenhum.'],
    x: ['E {b}, coitad~o|a~, com fome. {H} abriu a marmita e dividiu. Tinha farofa.', '*Parou a história para perguntar se você queria uma banana. Você queria.*', 'No meu tempo isso se resolvia com um cafezinho e uma cadeira.'],
    f: ['E jantaram todos. Fim.', 'E {ele} raspou o prato, e a avó {dele} ficou contente. Acabou.'],
    z: ['*Fez um carinho com a mão que cheirava a alho. Você nunca mais sentiu cheiro de alho sem dar sono.*', 'Dorme com os anjos. Se der fome, tem bolo em cima da geladeira.', '*Puxou a coberta até o seu queixo e prendeu dos lados, como quem fecha um pastel.*'],
    s: ['*Ela continuou baixinho até o fim, porque história não se deixa no prato. Você já dormia.*', '*Ela sabia o fim. No dia seguinte disse que contava depois do almoço, e depois do almoço dormiu ela.*'] },
  vo: { a: ['Era uma vez um rei. Eu conheci esse rei. Pessoa simples.', 'Isso foi em mil novecentos e pouco. Era uma vez eu, moço, bonito.', 'Era uma vez uma onça deste tamanho. *Abriu os braços. Não chegou, abriu mais.*'],
    ra: ['{U}! Conheci. Morava perto da linha do trem.', '{U}. Eu conheci [um|uma] {hn} assim. Gente boa.'],
    d: ['E {ele} queria se aposentar e jogar dominó, que é o certo.', 'E {ele} queria que o pessoal do barulho parasse com o barulho.'],
    rd: ['É verdade. {Ele} me falou isso, uma vez, na barbearia.', 'Queria mesmo. Naquele tempo era mais barato.'],
    o: ['Aí {ele} foi a pé, que naquele tempo se ia a pé, e chegou.', 'E não aconteceu nada, porque antigamente não acontecia nada.'],
    x: ['Eu estava lá. Não me deixaram entrar, mas eu estava lá.', 'Conheci {b} também. Me deve um dinheiro.', '*Contou quatro minutos de outra história, com um trem e um cunhado. Depois voltou.*'],
    f: ['E foi assim que eu conheci a sua avó. Não? Era outra. Essa acabou.', 'Morreu com noventa e oito, lúcid[o|a]. Fim.'],
    z: ['Pode perguntar para quem você quiser. *Não tinha mais ninguém vivo para perguntar.*', '*Tentou levantar da cama baixa. Demorou. Você empurrou.*'],
    s: ['*Ele percebeu que você dormiu e contou o resto para si mesmo. Riu numa parte.*', '*Ele disse “amanhã eu termino” e, no outro dia, começou outra.*'] },
  ti: { a: ['Era uma vez, numa noite ESCURA, uma criança que não queria dormir e… *acendeu a lanterna no queixo.*', 'Era uma vez uma casa mal-assombrada. Igual a esta. Quer dizer, nada a ver com esta.', 'Era uma vez um ninja. Dois ninjas. Oitocentos ninjas.'],
    ra: ['{U}?! Um[|a] {hn} NINJA?', '{U}. *Fez o barulho. Não era o barulho certo.*'],
    d: ['E {ele} queria VINGANÇA!', 'E {ele} queria ganhar um campeonato de luta livre no sábado.'],
    rd: ['Tá, isso também dá para fazer com explosão.', 'Sem vingança? Tudo bem. A história é sua.'],
    o: ['Aí {ele} chutou a porta: PÁ! Do outro lado… nada. Não pensei nessa parte.', 'E venceu todo mundo numa voadora só.'],
    x: ['*Usou o travesseiro para mostrar. O travesseiro perdeu.*', 'TCHAAAM! *Do outro quarto, alguém mandou falar baixo.* Tcham.', '*Fez {b} com a sombra da mão na parede. Parecia um pato.*'],
    f: ['E EXPLODIU. Fim. Boa noite.', 'Continua no próximo episódio. Não tem próximo episódio.'],
    z: ['Não conta para ninguém que eu te deixei acordad(o|a) até agora.', '*Deixou a lanterna com você. Disse que era só por aquela noite. Está com você até hoje.*'],
    s: ['*A melhor parte tinha explosão. Você dormiu cinco minutos antes.*', '*Fez o barulho final bem baixinho, só para não perder o ensaio.*'] },
  ab: { a: ['*Sentou no chão, entre uma cama e outra, para falar baixo.* Era uma vez uma rainha que nunca chegava atrasada ao plantão.', 'Era uma vez um castelo com doze camas, todas arrumadas. *Olhou para a sua.* Quase todas.'],
    ra: ['{U}. Está bem. Mas {u} que fala baixo.', '{U}. *Anotou na mão, para não errar amanhã.*'],
    d: ['E {ele} queria que todo mundo já estivesse dormindo.', 'E {ele} queria achar o outro pé de todas as meias.'],
    rd: ['*Da cama do lado, alguém disse que também queria.*', 'É um bom querer.'],
    o: ['E chegou lá sem acordar ninguém.', 'E foi tudo bem, porque deixaram a luz do corredor acesa.'],
    x: ['*Três cabeças levantaram dos travesseiros para ouvir essa parte.*', '*Alguém de outra cama perguntou uma coisa. Ela respondeu para o quarto inteiro.*'],
    f: ['E acabou, que o corredor está chamando.', 'E dormiram todos. Todos, eu disse.'],
    z: ['*Ela não era de prometer. Disse “amanhã tem”, e no outro dia teve.*', '*Passou de cama em cama puxando coberta. Na sua, puxou duas vezes.*'],
    s: ['*O quarto inteiro dormiu em partes diferentes da história. No café, cada um tinha um fim.*', '*Ela guardou o fim. No plantão seguinte já era outra pessoa.*'] }
};
// só quando quem ouve é você e ainda não acabou: a hora de dormir
X.DORME = ['😴', 'Dormir antes do fim', 'O olho está fechando'];

// A CRIANÇA INTERROMPE: [onde (1 herói · 2 caminho · 3 o que atrapalha · 4 depois do fim), quando cabe, a pergunta, [o que você responde e fica na história, o que ela diz]…]
// quando: b bicho · mm sem perna · c com nome inventado · g gente · e você mesmo · h:, o:, d: só com aquele
X.I = [
  [1, '', 'Mas {h} tem mãe?', ['{H} tinha mãe. Ela ligava todo domingo.', 'E ela falava o quê?'], ['A mãe {dele} era uma chaleira. Ninguém tocava no assunto.', 'Coitad[o|a].'], ['{H} tinha sete mães, uma para cada dia da semana.', 'A de domingo é a melhor.']],
  [1, '', 'Onde {ele} fazia xixi?', ['{H} fazia xixi antes de sair, como todo mundo devia fazer.', '*Foi fazer xixi. Voltou.*'], ['{H} fazia xixi atrás de uma árvore, e a árvore não gostava.', 'Eu também não ia gostar.'], ['{H} segurou o xixi a história inteira.', 'Igual eu agora.']],
  [1, '', '{Ele} tinha dinheiro?', ['{H} tinha uma moeda só, e gastou pedindo informação.', 'Quanto custa uma informação?'], ['{H} pagava tudo com botão de camisa.', 'Eu tenho botão!'], ['{H} tinha muito dinheiro, mas não lembrava onde.', 'Eu ia lembrar.']],
  [1, 'c', 'Por que {ele} chama {nn}?', ['{Ele} se chamava {nn} porque o cartório estava fechando e foi o que deu tempo.', 'E eu? Deu tempo?'], ['{nn} era o nome do avô {dele}, que também era [um|uma] {hn}. [Um|Uma] {hn} de bigode.', 'E o avô do avô?'], ['O nome {dele} não era {nn}. O nome de verdade era tão feio que ninguém contava.', 'Conta no meu ouvido.']],
  [1, '', '{Ele} escovava os dentes?', ['{H} escovava os dentes três vezes por dia, e por isso chegou tão longe.', 'Você inventou isso agora.'], ['{H} só tinha um dente, e caprichava nele.', 'Qual?'], ['{H} tinha emprestado os dentes e estava esperando devolverem.', 'Eu não empresto.']],
  [1, '', 'Para que servia {j}?', ['{J} não servia para nada. Era só companhia.', 'Igual o meu paninho.'], ['{J} foi presente, e presente a gente carrega.', 'Até meia?'], ['Toda vez que {ele} perdia {j}, chovia.', 'Perde agora!']],
  [1, '', '{J} falava?', ['{J} falava, mas só verdade, e por isso ninguém perguntava nada.', 'Pergunta de mim.'], ['{J} só falava às quintas.', 'Hoje é quinta?'], ['{J} não falava. Suspirava.', '*Suspirou, para ver como era.*']],
  [1, '', 'De que cor {ele} era?', ['{H} era verde, mas dizia que era azul.', 'Eu sou azul.'], ['{H} era cor de feijão.', 'Com caldo?'], ['{H} não tinha cor. Tinham esquecido.', 'Eu empresto o lápis.']],
  [1, '', '{Ele} tinha amigo?', ['O melhor amigo {dele} era uma pedra.', 'Qual era o nome da pedra?'], ['{H} tinha muitos amigos, e nenhum sabia dirigir.', 'Você sabe?'], ['{H} era amig[o|a] do poste da esquina, que está sempre no mesmo lugar e de luz acesa.', 'Do nosso poste?']],
  [1, 'b', '{Ele} sabia que era [um|uma] {hn}?', ['Ninguém nunca tinha contado para {h} que {ele} era [um|uma] {hn}.', 'Não conta!'], ['{H} sabia que era [um|uma] {hn}, mas preferia que não comentassem.', '*Falou baixinho: “{hn}”. E tapou a boca.*'], ['{H} achava que era gente, e as pessoas achavam melhor não discutir.', 'Eu conheço um homem assim.']],
  [1, 'b', '[Um|Uma] {hn} de verdade fala?', ['[Todo|Toda] {hn} fala, só que para dentro.', 'Amanhã eu vou escutar.'], ['{H} aprendeu a falar com o rádio, e por isso dizia a hora no fim de cada frase.', 'Que horas são?'], ['{H} não falava. Quem falava era {j}.', 'Eu sabia!']],
  [1, 'mm', 'Como {ele} anda se não tem perna?', ['{H} andava de lado, devagar, como quem está de mudança.', 'A gente ajudava a empurrar.'], ['{H} só andava quando ninguém estava olhando.', 'Por isso que eu nunca vi!'], ['{H} pediu umas pernas emprestadas a uma mesa, que ficou no chão.', 'E a mesa?!']],
  [1, 'M', 'E a casa ficou sem {hn}?', ['No lugar {dele} ficou um papel escrito “já volto”.', 'Eu sei escrever “já volto”.'], ['Na casa só perceberam três dias depois, quando foram varrer.', 'Quem varreu?'], ['A casa inteira sentiu falta, principalmente o gato.', 'O gato sempre sabe.']],
  [1, 'gv', '{H} sabe dessa história?', ['{H} não sabe que está na história, e é melhor assim.', 'Eu vou contar.'], ['{H} diz que não se lembra de nada, mas fica vermelh[o|a].', 'Eu vou olhar bem.'], ['{H} sabe, e pediu para tirarem a parte do pijama.', 'Que parte do pijama?']],
  [1, 'e', 'É {n} de verdade?', ['{H} da história era muito mais corajos[o|a] que {h} de verdade.', 'Eu percebi.'], ['Qualquer semelhança com {h} de verdade é coincidência.', 'O que é coincidência?'], ['Aconteceu mesmo com {h}. Só mudaram a parte {dj}.', 'Eu sabia.']],
  [2, 'h:boi', 'Mas por que o boi não pegou um táxi?', ['O boi não pegou um táxi porque boi paga duas passagens.', 'Uma da frente e uma de trás?'], ['O boi pegou um táxi, mas o motorista queria conversar, e ele desceu.', 'Igual você.'], ['O boi chamou um táxi, e veio um cavalo.', 'Um cavalo de táxi!']],
  [1, 'h:geladeira', 'E a comida que estava dentro?', ['A comida foi dentro da geladeira, e ninguém passou fome no caminho.', 'Tinha pudim?'], ['A geladeira deixou o leite com a vizinha.', 'O leite chorou?'], ['A geladeira ia com a luz de dentro acesa, para não ter medo.', 'A luz fica acesa quando fecha?']],
  [2, 'h:pombo', 'Por que ele não foi voando?', ['O pombo não foi voando porque tinha medo de avião.', 'Faz sentido.'], ['O pombo sabia voar. Ninguém nunca tinha perguntado.', 'Eu pergunto.'], ['O pombo até voava, mas enjoava.', 'Eu enjoo no carro.']],
  [1, 'h:polvo', 'E as outras mãos dele?', ['O polvo tinha oito braços e nunca sabia em qual estava o relógio.', 'Eu sei qual é a minha mão de escrever.'], ['O polvo dava tchau com sete e com a outra se segurava.', '*Deu tchau com as duas e quase caiu da cama.*'], ['O polvo contava os braços toda noite. Um dia dava sete, no outro dava nove.', '*Conferiu os próprios dedos.*']],
  [2, 'h:tartaruga', 'Quanto tempo ela vai demorar?', ['A tartaruga saiu na segunda para chegar no sábado.', 'De que ano?'], ['A tartaruga pegou carona com um caracol, e foi pior.', '*Riu até dar soluço.*'], ['A tartaruga mandou a sombra na frente, para adiantar.', 'Isso é inteligente.']],
  [2, 'h:galinha', 'Ela botou ovo no caminho?', ['A galinha só botava ovo em casa. Era muito reservada.', 'Igual eu com cocô.'], ['A galinha botou um ovo no caminho, olhou para ele e disse: “Agora não.”', 'E o ovo?'], ['A galinha botou um ovo quadrado e nunca mais tocou no assunto.', 'Dói?']],
  [2, 'h:jacare', 'Ele mordeu alguém?', ['O jacaré avisava que ia morder, e só isso já resolvia.', 'Eu vou morder.'], ['O jacaré mordeu uma pessoa, uma vez, sem querer, e mandou flores.', 'Ela gostou das flores?'], ['O jacaré era banguela, e por isso sorria de boca fechada.', '*Sorriu de boca fechada.*']],
  [2, 'h:formiga', 'Não pisaram nela?', ['A formiga ia gritando “tem gente!” a cada três passos.', 'Tem gente! Tem gente!'], ['Quem pisasse na formiga tinha que pedir desculpa para as outras nove mil.', 'Uma por uma?'], ['A formiga levantou um elefante uma vez, mas ele nem reparou.', 'Eu levanto você.']],
  [2, 'h:cavalo', 'Dá para ir em cima dele?', ['Para montar no cavalo era só pedir por favor, e nunca ninguém tinha pensado nisso.', 'Por favor.'], ['O cavalo ia montado em outro cavalo, que ia a pé.', 'Coitado do de baixo.'], ['O cavalo só aceitava passageiro com hora marcada.', 'Marca para mim.']],
  [1, 'h:sofa', 'O que tinha dentro do sofá?', ['Dentro do sofá tinha três moedas, uma tampa de caneta e o controle que todo mundo procurava.', 'É o nosso!'], ['Dentro do sofá morava uma pipoca muito velha, que dava conselhos.', 'Que conselho?'], ['Dentro do sofá tinha outro sofá, pequenininho, estudando.', 'Estudando para quê?']],
  [1, 'h:roupeiro', 'Tinha monstro dentro dele?', ['Dentro do guarda-roupa tinha um monstro, mas ele só tomava conta dos cabides.', 'Do meu também?'], ['O monstro do guarda-roupa tinha medo de criança e não saía por nada.', '*Olhou para o guarda-roupa com pena.*'], ['Dentro do guarda-roupa só tinha um casaco, que não servia em ninguém e ninguém tinha coragem de dar.', 'Guarda para mim.']],
  [2, 'h:ventilador', 'Ele dizia não para tudo mesmo?', ['Quando o ventilador queria dizer sim, desligava.', 'Que esperto.'], ['Perguntaram se o ventilador precisava de ajuda, e ele disse não, não, não, não, a noite inteira.', '*Fez que não com a cabeça até o quarto rodar.*'], ['O ventilador só disse sim uma vez, e era um parafuso solto.', 'E tinham pedido o quê?']],
  [1, 'h:cadeira', 'Cadê a outra perna?', ['A quarta perna da cadeira morava em outra cidade e mandava cartão.', 'E o que ela escrevia?'], ['A cadeira perdeu a perna dançando, e achava que tinha valido a pena.', 'Que dança?'], ['Quem perguntava da perna da cadeira caía.', '*Não perguntou mais nada por um tempo.*']],
  [2, 'h:relogio', 'Que horas eram?', ['Eram sete horas. Com aquele despertador, sempre eram sete horas.', 'Até de noite?'], ['O despertador achava que ainda era cedo, e ninguém teve coragem de falar.', 'Agora também é cedo.'], ['Quando ele tocava, as pessoas cantavam junto e dormiam de novo.', 'Toca aí!']],
  [1, 'h:chinelo', 'E o outro chinelo?', ['O outro pé estava embaixo da cama, escutando a história.', '*Olhou embaixo da cama. Demorou para voltar.*'], ['O outro pé ficou numa praia, e de vez em quando mandava areia.', 'Aqui chegou.'], ['O outro pé contava a mesma história, só que dizia que o perdido era este.', 'Quem está certo?']],
  [2, 'h:panela', 'Ela explodiu?', ['A panela não explodiu. Contou até dez, fez “tsss” e pediu desculpa.', 'Tsss. Desculpa.'], ['A panela explodiu uma vez, de alegria, e tem feijão no teto até hoje.', '*Olhou para o teto.*'], ['Quando a panela chiava, a rua inteira sabia que faltava pouco para o almoço.', 'Fiquei com fome.']],
  [2, '', 'Já chegou?', ['No caminho, faltava sempre o mesmo tanto que antes.', 'E agora?'], ['{Ele} chegou, mas era o lugar errado, e ainda por cima estava fechado.', 'Que azar.'], ['Faltava uma laranja. Naquele tempo se media assim.', 'Uma laranja é longe?']],
  [2, '', '{Ele} foi sozinh[o|a]? Pode?', ['{H} avisou em casa antes de ir. Todo mundo que viaja avisa em casa.', 'Tá, já entendi.'], ['{H} foi com {j}, que era responsável por [ele|ela].', '{J} é adult<o|a>?'], ['{H} foi sozinh[o|a] e contou para todo mundo que estava com um primo.', 'Que primo?']],
  [2, '', 'E se chover?', ['Choveu, mas só do lado esquerdo.', 'Qual é o esquerdo?'], ['{H} tinha combinado com a chuva para mais tarde.', 'Dá para combinar?'], ['Quando chovia, {ele} entrava embaixo {dj} e fingia que cabia.', 'Não cabia nada.']],
  [2, '', 'O que {ele} comeu?', ['{H} levou um sanduíche e comeu antes de virar a esquina.', 'Eu também ia.'], ['{H} comeu uma nuvem. Não enche, mas é fresquinha.', 'Tem gosto de quê?'], ['{H} só comia coisa amarela: milho, banana e, uma vez, um lápis.', 'Lápis não pode.']],
  [2, '', 'Por que {ele} não olhou no celular?', ['O celular {dele} só ligava para a mãe.', 'Que celular ruim.'], ['O celular mandou virar à direita, e à direita tinha uma vaca.', 'E a vaca?'], ['{H} tinha trocado o celular por {j}.', 'Fez bem.']],
  [2, '', 'Que dia era?', ['Era uma terça-feira. Essas coisas sempre acontecem numa terça-feira.', 'Hoje é terça?'], ['Era um dia depois de ontem.', '*Pensou nisso por muito tempo.*'], ['Era feriado, mas ninguém tinha avisado {ah}.', 'Feriado de quê?']],
  [2, 'k', 'Eu posso entrar na história?', ['No caminho, uma criança chamada {k} acenou da janela, e {h} acenou de volta.', 'Fui eu!'], ['Naquele dia, quem fazia o papel da nuvem era uma criança chamada {k}.', '*Fez a nuvem. Ficou muito boa.*'], ['Quem ensinou o caminho foi uma criança de pijama, chamada {k}.', '*Ajeitou o pijama.*']],
  [2, '', 'E o lobo?', ['O lobo estava de férias.', 'Onde?'], ['Tinha um lobo, mas na história da casa do lado.', '*Encostou o ouvido na parede.*'], ['O lobo passou, deu boa-noite e foi embora. Tinha acordado cedo.', 'Lobo acorda cedo?']],
  [2, '', 'Era melhor ir de avião.', ['{H} não foi de avião porque {j} não passou na maquininha do aeroporto.', 'Apitou?'], ['{H} foi de avião até a metade. Depois o avião quis voltar.', 'Ficou com saudade.'], ['Avião, {ele} só tinha visto por baixo.', 'Eu também.']],
  [2, 'b', 'E o dono {dele}?', ['{H} não tinha dono. Tinha um vizinho que opinava.', 'Que nem a gente.'], ['O dono {dh} achava que mandava, e {h} deixava.', 'Eu deixo você mandar.'], ['O dono {dele} só ficou sabendo pelo jornal.', 'Saiu no jornal?!']],
  [2, '', 'Por que {ele} queria isso?', ['{H} queria isso desde pequen[o|a], mas só contou naquele dia.', 'Eu também tenho uma coisa.'], ['{H} tinha apostado com {j}.', 'Quem ganhou?'], ['Ninguém sabe por que {ele} queria aquilo. Nem {ele} perguntou.', '*Achou justo.*']],
  [2, 'd:mar', 'O mar tem tampa?', ['O mar tem um ralo, e tem um senhor que toma conta.', 'Ele fica sentado no ralo?'], ['Quem põe o sal no mar é uma senhora, todo dia, antes de abrir.', 'Ela exagera.'], ['O mar tinha tampa. Uma família levou para casa, sem querer, achando que era a dela.', 'Foi a gente?']],
  [2, 'd:lua', 'Quanto custa o ônibus da lua?', ['Na volta da lua o ônibus é de graça, porque é só descer.', 'É verdade.'], ['O ônibus da lua custa igual aos outros, mas o cobrador flutua.', 'E o troco?'], ['O ônibus da lua passa de cem em cem anos, e sempre vêm dois juntos.', 'Por que vêm dois?']],
  [2, 'd:festa', 'Quem foi convidado?', ['Na lista de convidados só tinha {j}, escrito três vezes.', 'Eu ia chamar mais gente.'], ['{H} convidou a rua inteira, e a rua mandou dizer que ia.', 'Os buracos também?'], ['A festa era surpresa até para o bolo.', '*Riu até a cama ranger.*']],
  [2, 'd:pastel', 'Tinha azeitona?', ['O pastel tinha uma azeitona só, e quem achasse mandava no dia seguinte.', 'Eu ia achar.'], ['O pastel tinha duas azeitonas, e elas não se falavam.', 'Por quê?'], ['A azeitona do pastel era do tamanho de uma cabeça, e respondia.', 'O que ela dizia?']],
  [2, 'd:sol', 'O sol ronca?', ['O sol ronca, e é isso que chamam de trovão.', 'Eu achava que era a vizinha arrastando móvel.'], ['O sol dorme de barriga para baixo, para não acordar ninguém com a luz.', 'E a bunda dele é clara?'], ['O sol dorme de meia.', 'Ele não sente calor?']],
  [2, 'd:mando', 'Se eu mandasse, eu proibia banho.', ['Uma vez proibiram o banho. No fim do dia, desproibiram.', 'Por quê?'], ['Na véspera, {ele} treinou mandando {nj}, que não obedeceu.', 'Eu treino em você.'], ['Tinha fila para mandar no mundo, e a senha {dele} era a 43.', 'Qual é a minha?']],
  [3, '', '{Ele} ficou com medo?', ['{H} foi com medo mesmo, que também dá para ir.', '*Segurou a sua mão.*'], ['{H} disse que não ficou com medo. {J} contou outra coisa.', 'O medo fica na barriga.'], ['{H} guardou o medo dentro {dj} e só abriu em casa.', 'Cabe?']],
  [3, '', 'Por que {ele} não gritou?', ['{H} gritou baixinho, porque já era tarde.', '*Gritou baixinho também.*'], ['{H} gritou tão alto que uma janela acendeu lá longe.', 'Era a nossa?'], ['O grito {dele} saiu e só voltou no dia seguinte.', 'Onde ele foi?']],
  [3, '', '{B} era do mal?', ['{B} não era do mal. Só estava sem almoço.', 'Eu fico do mal sem almoço.'], ['{B} era do mal às segundas e às quartas. Naquele dia era quinta.', 'Que sorte.'], ['{B} já tinha sido do mal, mas parou por causa da coluna.', 'Ser do mal dói?']],
  [3, '', 'Isso é muito tempo?', ['Foi tanto tempo que {ele} aprendeu tricô.', 'Fez uma touca?'], ['Ninguém contou o tempo direito. {J} dormiu no meio da conta.', 'Conta de novo.'], ['Esperar aquilo tudo era como esperar gelatina, só que em pé.', 'É muito tempo.']],
  [3, 'nome', '{B} tem nome?', ['{B} se chamava ~Cleiton|Cleide~.', '*Riu por cinco minutos.* ~Cleiton|Cleide~!'], ['{B} tinha um nome tão comprido que ninguém chamava, só apontava.', '*Apontou para você.*'], ['{B} disse o nome, mas de boca cheia, e ninguém entendeu.', 'Que falta de educação.']],
  [3, 'o:dentista', 'Doeu?', ['Doeu no dentista.', '*Riu tanto que precisou de água.*'], ['Não doeu nada. {Ele} só fechou os olhos por educação.', 'Eu não fecho.'], ['Doeu um pouquinho, e {ele} ganhou um adesivo.', 'Adesivo de quê?']],
  [3, 'o:rio', 'Tinha peixe?', ['Tinha um peixe só no rio, que fazia o papel de todos.', 'Deve cansar.'], ['Um peixe perguntou se {ele} vinha sempre ali.', 'E vinha?'], ['Os peixes estavam em reunião e não puderam atender.', 'Reunião é chato.']],
  [3, 'o:porteiro', 'Por que era “oi”?', ['A palavra era “oi” porque o porteiro estava ali fazia anos e ninguém tinha dito.', '*Ficou em silêncio.* Oi, porteiro.'], ['Antes a palavra era “abacate”, mas descobriram.', 'Abacate!'], ['Às quartas a palavra é “tchau”, e ninguém consegue entrar.', 'Quem inventou isso?']],
  [3, 'o:fila', 'E se {ele} furasse a fila?', ['Uma vez furaram aquela fila, e ela vazou.', 'Vazou gente?'], ['{H} quase furou a fila, mas a fila olhou.', '*Fez a cara da fila.*'], ['Atrás {dele} na fila tinha um senhor que só queria companhia.', 'Eu ficava com ele.']],
  [3, 'o:chao', 'O que tinha lá embaixo?', ['Lá embaixo do buraco tinha [outro|outra] {hn}, olhando para cima.', 'Dá tchau!'], ['Lá embaixo era o teto do vizinho.', '*Passou a pisar mais devagar.*'], ['{Ele} jogou uma pedrinha no buraco, e a pedrinha não voltou para contar.', 'Eu jogava outra.']],
  [3, 'o:giganta', 'Que número ela calçava?', ['A giganta calçava dois barcos, e um estava furado.', 'Molhava a meia?'], ['A giganta andava descalça, para não acordar as cidades.', '*Andou na ponta do pé até a porta.*'], ['A giganta era a menor da família dela, e chamavam de pequena.', 'Que nem eu.']],
  [3, 'o:vento', 'Para onde o vento vai?', ['O vento mora numa janela que não fecha direito.', '*Olhou para a janela.*'], ['O vento leva tudo para uma cidade onde só tem chapéu e pipa.', 'Eu quero ir.'], ['O vento não vai. Ele só volta.', 'De onde?']],
  [3, 'o:escuro', 'O escuro é grande?', ['O escuro é do tamanho do quarto em que ele está. Naquele dia, estava num bem grande.', 'Então este é pequeno.'], ['O escuro estava de mudança e tinha perdido a chave.', 'Pode ficar aqui.'], ['O escuro tem medo de barulho de zíper.', '*Foi buscar a mochila. Zip. Zip.*']],
  [3, 'o:zuleica', 'O que ela falou?', ['A dona Zuleica disse três vezes que estava indo, e não foi.', 'Igual você no portão.'], ['A dona Zuleica contou do joelho, e o joelho contou a versão dele.', '*Pediu para o próprio joelho falar.*'], ['A dona Zuleica achou {h} magr[o|a] e ofereceu bolo.', 'De quê?']],
  [3, 'o:dragao', 'Ele soltava fogo?', ['O fogo do dragão tinha acabado, e só saía o barulhinho do fogão: tec, tec, tec.', 'Tec, tec, tec.'], ['O dragão soltava fogo morno, bom para secar cabelo.', 'Eu quero.'], ['O dragão não soltava fogo fazia tempo, para não queimar a alface.', 'Ele podia tirar com o dedo.']],
  [3, 'o:macaco', 'O troco foi em quê?', ['O macaco deu o troco em bala, e nisso ninguém confia.', 'Eu confio.'], ['O troco veio errado, para mais, e {ele} voltou para devolver.', 'Eu não voltava.'], ['O troco foi meia banana e um abraço.', 'Eu ficava com a banana.']],
  [3, 'o:balcao', 'O que estava escrito no papel?', ['No papel estava escrito “ver atrás”, e atrás estava escrito “ver na frente”.', 'Lê de novo.'], ['O papel dizia que {h} existia, e {ele} ficou muito aliviad[o|a].', 'Eu tenho um desses?'], ['No papel tinha uma conta de padaria e um coração.', 'De quem era o coração?']],
  [3, 'o:montanha', 'Montanha anda?', ['A montanha andava porque estava com coceira no pé.', 'No pé da montanha!'], ['Montanha anda, mas só quando ninguém está medindo.', 'Vou ficar olhando.'], ['A montanha só foi até ali para ver o outro lado dela.', 'Era bonito?']],
  [3, 'o:sopa', 'Dava para ler a sopa?', ['Na calçada, a sopa escreveu um palavrão.', 'Qual?'], ['Faltou a letra K na sopa, e ninguém deu falta.', 'Coitado do K.'], ['Os cachorros daquele lugar nunca superaram o dia da sopa.', 'Eu ia abrir a boca.']],
  [3, 'o:bruxa', 'Ela transformou alguém em sapo?', ['A bruxa transformava sapo em gente, e os sapos não gostavam.', 'Eu era sapo?'], ['A bruxa transformou um primo em sapo sem querer, e ele preferiu ficar.', 'Ele é feliz?'], ['A bruxa só sabia transformar água em água quente.', 'Isso é chá.']],
  [4, '', 'Isso aconteceu de verdade?', ['Isso ainda não aconteceu.', '*Ficou olhando para a porta.*'], ['Aconteceu com um conhecido de um conhecido.', 'Eu conheço?'], ['Aconteceu tudo, menos a parte {dj}.', 'Era a parte que eu mais gostei.']],
  [4, '', 'Qual é a moral?', ['A moral da história ficou do lado de fora, esperando alguém chamar.', 'Deixa ela lá.'], ['A moral da história é andar com {uj}.', 'Eu quero <um|uma>.'], ['A moral da história é escovar os dentes.', 'Você sempre fala isso.']],
  [4, '', 'E {j}, ficou com quem?', ['{J} está em algum lugar desta casa.', '*No dia seguinte, procurou na casa inteira.*'], ['{J} ficou com quem contou a história pela primeira vez.', 'Quem foi?'], ['{J} virou nome de rua.', 'Da nossa?']]
];

// VOCÊ CONTANDO. {t} quem conta (sua mãe, Téo) · {T} · {to} o nome só · {k} quem ouve · (o|a) você · /o|a/ quem ouve · {v} como quem conta chama você
X.PEDE = ['{K} já está de pijama, de dente escovado e sem nenhum sono.', '{K} levantou três vezes: água, xixi e uma pergunta sobre vulcão. Na quarta, você sentou na beirada da cama.', 'A luz já estava apagada. A voz veio do escuro.', '{K} pôs a cabeça no travesseiro com cara de quem está fazendo um favor.', 'Era para ser só um boa-noite. {K} segurou a sua manga.', '{K} separou o lugar onde você ia sentar e bateu nele com a mão.'];
X.CONTA = ['Conta uma história.', 'Uma só. Curta. Mas comprida.', 'Conta aquela que você sabe.', 'Conta uma que eu não conheço. Ou que eu conheço.', 'Se você contar uma história, eu durmo na hora.'];
X.DENOVO = ['Conta a {dh}.', 'A {dh}. Mas direito.', 'Hoje eu quero {h}. E não pula nada, que eu sei.', 'A mesma. Eu já esqueci. Conta igual.'];
X.CHATO = ['Você começou por uma princesa.', 'Você começou por um reino muito distante.', 'Você tentou os três porquinhos.', 'Você começou pela do lobo.'];
X.NAO = ['Essa eu já conheço.', 'Princesa, não. Outra.', 'Não. Inventa.', 'Essa tem na televisão.'];
X.LEMBRA = ['Fazia anos que você não pensava nisso, e a história estava lá, quase inteira.', 'Você abriu a boca para inventar, e veio uma pronta.', 'A primeira frase saiu com uma voz que não era bem a sua.', 'Você se ouviu começar do mesmo jeito que começavam para você.'];
X.EAI = ['E aí?', 'E depois?', 'E como acabou?', '*Sentou na cama.* E aí?!', '*Já com um olho só.* E aí?'];
X.VERDADE = ['Dizer a verdade: ninguém sabe o fim', 'Eu dormi antes. Eu sei o quanto {k} está acordad/o|a/.'];
X.SEIEU = ['“Ninguém sabe o fim”, você disse. “Eu dormi.” {K} pensou um pouco.', 'Você contou que dormiu nessa parte, há muitos anos. {K} ficou com pena de você por uns quatro segundos.'];
X.EUSEI = ['Eu sei.', 'Você dormiu?! Eu sei como foi.', 'Então eu conto.'];
X.DORMIU = ['Quando você olhou, {k} já estava dormindo, de boca aberta, com a mão na sua manga.', '{K} dormiu bem na parte boa. A respiração mudou no meio de uma palavra sua.'];
X.DORMIU_OP = [['🌙', 'Contar o fim assim mesmo, para o quarto', ''], ['🤫', 'Guardar o fim para amanhã', '']];
X.DORMIU_R = ['Você contou o fim baixinho até a última palavra. O quarto achou bom.', 'Você apagou a luz com o fim na ponta da língua. No outro dia, ninguém lembrou de cobrar.'];
X.BOANOITE = ['De novo.', 'Amanhã você conta outra igual.', 'Eu não dormi. Eu só estou de olho fechado.', 'Gostei. Mas eu ia fazer diferente.', '*Virou para o lado.* Boa noite, {jn}.', 'Agora a minha vez. Era uma vez… *Dormiu.*', '*Já do corredor, você ouviu:* {H} vai amanhã também?', 'Você conta bem. Só esquece umas coisas.', '*Dormiu antes de você levantar. Você ficou mais um pouco, com a perna dormente.*', 'Deixa a porta aberta. Para {h} entrar.'];
// o bicho da casa também ouve
X.PEDE_B = ['{K} já estava deitad/o|a/ no seu travesseiro, esperando.', '{K} deu três voltas e deitou em cima do seu pé.', 'Era tarde, e você queria contar alguma coisa para alguém. {K} tinha tempo.'];
X.BICHO_P = ['*{K} inclinou a cabeça. Era a cara de quem pergunta:*', '*{K} levantou uma orelha só. Você entendeu assim:*', '*{K} bocejou, com ar de dúvida:*'];
X.BICHO_R = ['*{K} aceitou a explicação.*', '*{K} olhou para a parede, pensando.*', '*{K} suspirou. Já tinha desconfiado.*', '*{K} lambeu a própria pata. Era um “prossiga”.*'];
X.BICHO_Z = ['*{K} dormiu em cima do seu pé. Você não se mexeu até de manhã.*', '*{K} foi beber água e voltou para o mesmo lugar. Queria outra.*'];
// da porta, quem contou primeiro escuta e corrige
X.PORTA = ['*Da porta, {t} pigarreou.* Não era {novo}. Era {velho}.', '*{T} estava passando no corredor com uma toalha e parou.* {Novo}? Era {velho}.', '*A voz veio da cozinha. {T} ouve tudo da cozinha.* Era {velho}!'];
X.PORTA_OP = [['🙇', 'Era {velho}, sim', 'Quem inventou tem razão'], ['😤', 'Na minha história é {novo}', 'A história agora é sua']];
X.PORTA_R = [['*{T} foi embora satisfeit{x}. Voltou.* E não esquece da parte {db}.', '*{T} sentou no chão, do lado da porta, para conferir o resto.*'], ['*{T} disse “está bem”, do jeito que quer dizer outra coisa. Ficou ouvindo até o fim.*', '*{T} riu.* Eu também troquei. A minha mãe contava com um pato.']];

// NO CORREDOR: quem ouviu de você conta para outra criança
X.CORR = ['A porta estava encostada. Dava para ouvir do corredor.', 'Você ia só apagar a luz do corredor. Parou com a mão no interruptor.', 'Você tinha ido buscar água. O copo ficou cheio na sua mão até o fim.', '{T} achou que você já tinha ido embora. Você estava procurando o sapato, e o sapato estava no seu pé.'];
X.CORR_OP = [['🚪', 'Falar da porta: “Era {velho}!”', 'Alguém tem que cuidar disso'], ['🤫', 'Não falar nada', 'Agora a história é de {to}']];
X.CORR_R = [['*{T} olhou para a porta.* “Era {velho}”, disse para {k}. “Quem está ali fora é que sabe.”', '“Era {novo}”, disse {t}, sem virar a cabeça. “Você contou assim.” *Você não contou assim. Ou contou.*'], ['Você ficou onde estava. {Novo} até que ficou bem.', 'Não era assim. Você tapou a boca com a mão e continuou ouvindo.']];
X.ECO = ['Foi o que você respondeu em {ano}, com sono, para ver se acabava logo.', 'Você disse isso uma vez só, em {ano}. {T} tinha guardado.', 'Era sua. De {ano}. Saiu com a mesma pausa antes do fim.', 'Você tinha inventado aquilo em {ano}, olhando para a parede. Agora era assim que era.'];
X.SEMFIM = ['Aí {t} parou. Essa parte ninguém nunca tinha contado. Dava para ouvir a cama ranger.', 'Nessa hora {t} ficou em silêncio. O fim, {ele2} não tinha. Respirou e foi.'];
X.CORR_Z = [['🌙', 'Entrar e dar boa-noite', ''], ['👣', 'Voltar pelo corredor sem fazer barulho', '']];
X.CORR_F = [['{K} quis saber se você conheceu {h} de verdade. Você disse que sim. {T} não desmentiu.', 'Você ajeitou uma coberta que já estava ajeitada. “Você conta melhor que eu”, disse {to}. Não é verdade, e foi bom ouvir.'], ['A tábua do corredor rangeu. Lá dentro, {k} perguntou quem era. “É {h}”, disse {to}.', 'Você voltou para a cama e demorou para dormir. Ficou pensando {nj}.']];

// DE VOLTA: agora é a sua vez de ouvir
X.VOLTA = ['{T} puxou a cadeira para perto da cama e ajeitou a sua coberta, que já estava ajeitada. “Quer alguma coisa?” Você queria.', 'Já era tarde, e o sono não vinha. {T} sentou na beirada, sem encostar as costas.', 'Você pediu a história. {T} riu, olhou para a porta e apagou a luz grande.'];
X.VOLTA_P = 'Conta a {dh}.';
X.SABE = ['*{T} nem pensou.* Foi o que você disse em {ano}.', '*Respondeu antes de você terminar. Sabia desde {ano}.*', '*Riu.* Pergunta outra. Essa eu respondo desde {ano}.'];
X.INVENTA = ['*{T} parou, pensou e olhou para o teto, como você fazia.*', 'Essa você nunca me contou. *Pensou.*', '*Fez uma cara muito sua e respondeu:*'];
X.INVENTA_I = ['*{T} parou e pensou.*', 'Isso ninguém perguntou na época. *Pensou.*'];
X.VOLTA_FIM_I = ['“E o fim?”, você perguntou. {T} riu. “E quem é que ficou acordad{x2} para saber?”', '“Nessa parte você sempre dormia”, disse {to}. “E eu ia logo depois.”'];
X.CORRIGE = ['Da outra vez era {velho}.', 'Era {velho}! Cadê?', '{Novo}? Da outra vez não tinha isso.'];
X.VOLTA_FIM = ['“E o fim?”, você perguntou. {T} demorou. “O fim você nunca me contou.”', '{T} parou ali. “Sempre acabava nessa parte. Alguém dormia.”'];
X.VOLTA_OP = [['🎁', 'Inventa você', 'Já está na hora'], ['😴', 'Fechar o olho antes do fim', 'Como manda a tradição']];
X.VOLTA_Z = ['{T} ficou mais um pouco. A perna devia estar dormente.', '{T} achou que você tinha dormido e contou o resto mesmo assim, para o quarto.', '“De novo”, você disse. {T} olhou o relógio, tirou o sapato e começou outra vez.', 'Você fechou o olho na parte de sempre. {T} puxou a coberta e prendeu dos lados.'];

// DEPOIS DO FIM
X.FIM_T = ['Uns dias depois, {k} não conseguia dormir. {T} sentou na beirada da cama.', 'Naquela semana, a casa ficou cheia de gente e de travessa. À noite, {k} pediu uma história. {T} sabia uma.', '{T} contou baixo, para {k}, na primeira noite em que a casa ficou quieta.'];
X.FIM_SO = ['{T} contou inteira, sozinh{x2}, na volta para casa. Fez as vozes.', 'Não tinha criança nenhuma para ouvir. {T} contou assim mesmo, do começo.'];
X.FIM_V = 'O fim, que faltava desde {ano}, saiu de uma vez, como se sempre tivesse sido aquele:';
X.FIM_Z = ['{K} perguntou quem inventou. {T} disse o seu nome.', '“Quem contava essa?” {T} apontou para a sua foto. {K} achou que você tinha cara mesmo.', '{K} disse que estava errado e contou do jeito certo. Era quase o seu.'];
X.FIM_S = ['Errou {j}. Voltou e consertou.', 'No fim, esperou um pouco, caso alguém fosse perguntar alguma coisa.'];

// NO DIÁRIO
X.LOG_O = ['🌙 Era para ser uma história de princesa. Você interrompeu, e {t} acabou contando a {du} que queria {d}{fim}.', '🌙 {T} contou uma história com você corrigindo: {u} que queria {d}{fim}.', '🌙 Hora de dormir. {T} começou, você mudou tudo, e agora existe {u} que queria {d}{fim}.'];
X.LOG_FIM = [', e no fim {r}', '. O fim ninguém sabe: você dormiu'];
X.LOG_C = ['🌙 Você contou para {k} a história {dh} que queria {d}. Teve que responder {pq}.', '🌙 {K} não dormiu sem a história {dh}. Interrompeu {n} vezes.', '🌙 {K} fez {n} perguntas sobre {h}. Você respondeu todas com segurança, sem saber nenhuma.', '🌙 “Era uma vez {u}…” Foi a quarta vez que {k} pediu a mesma nesta semana.', '🌙 Você contou a {dh} para {k}, com {uj}, que da outra vez talvez não tivesse.'];
X.LOG_P = ['🌙 Pela porta encostada, você ouviu {t} contando para {k} a história {dh}. Igualzinha à sua, só que {muda}.', '🌙 {T} contou para {k} a história {dh}. Não era bem a sua. Nessa, {muda}.', '🌙 {K} explicou para você, com paciência, a história {dh}. Aprendeu com {t}, e por isso {muda}.'];
X.LOG_D = ['🌙 Você pediu a história {dh}, e quem contou foi {t}. Sabia de cor as suas respostas.', '🌙 {T} contou para você a história {dh}. Você interrompeu, de propósito, nos mesmos lugares.'];
X.LOG_H = ['🌙 Da casa dos seus pais você trouxe também a história {dh} que queria {d}. Não ocupa espaço.', '🌙 {A} contava a história {dh} que queria {d}. Agora quem sabe é você.'];
X.MUDA = { j: '{velhoa} virou {uj}', n: '{velhoa} virou {nn}', h: '{velhoa} virou {uh}', o: '{velhoa} virou {ub}', q: 'a espera subiu para {q}', f: 'o fim agora é outro', z: 'finalmente tem fim', a: 'ganhou umas respostas novas' };
X.VELA = ['Contou a história {dh} para as crianças, no fundo, em voz baixa. Dois adultos chegaram mais perto.', 'Disse que você contava a história {dh} e tentou contar. Três pessoas corrigiram.', 'Uma criança perguntou se {h} vinha. “Já deve estar chegando”, respondeu.', 'Trouxe {uj}. Só quem ouviu a história entendeu.'];
X.CONV = ['{K} pediu uma história “que não exista ainda”. Você prometeu para a noite.', '{K} já está de pijama às seis da tarde. Quer saber se hoje tem história.', 'Você passou o dia com uma frase na cabeça: “era uma vez”. O resto não veio. {K} vai cobrar.'];
X.CONV_K = ['{T} disse que hoje, se você deitar cedo, tem história. Você já está deitad(o|a). São quatro da tarde.', '{T} vai contar uma história de princesa. Você já sabe que vai ter que ajudar.'];
X.VIZ = { m: ['Téo', 'Caio', 'Davi', 'Bento', 'Ravi'], f: ['Lia', 'Nina', 'Malu', 'Cecília', 'Íris'] };
X.VIZ_T = 'criança do vizinho, enquanto a mãe não chega';

// DO OUTRO LADO: %1 é o herói com o "de" (do boi)
X.OL = [
  ['mae', '@4-10§Toda noite você mudava a minha história %1. Eu fechava a porta e ia contar para o seu travesseiro de reserva como era a original. A sua era melhor.'],
  ['pai', '@4-10§Eu sabia o nome certo %1. Sempre soube. Eu errava porque você sentava na cama para me corrigir, e eu ganhava mais cinco minutos.'],
  ['avo', '@4-10§Aquela história %1 fui eu que comecei e você que acabou. Contei no ponto de ônibus, para uma senhora. Ela perdeu o ônibus.'],
  ['irmao', 'Eu fingia que estava dormindo na história %1. Sei tudo de cor. Uma noite você errou uma parte e eu quase levantei.'],
  ['par', '#18-99§Quando você contava a história %1, eu ficava no corredor com a roupa dobrada no braço. Dobrei a mesma toalha umas nove vezes.'],
  ['filho', '#4-60§Eu nunca dormi na história %1. Eu fechava o olho para você achar que tinha conseguido. Você saía tão feliz que nem olhava para trás.'],
  ['cao', 'Você contava uma história no quarto e eu ouvia da porta. Era sobre comida. Quase tudo que vocês falam é sobre comida.']
];
{ const L = B.sys.outroladoTxt; if (L) for (const [r, t] of X.OL) if (L[r] && L[r].m) (L[r].m.ninar = L[r].m.ninar || []).push(t); }
})();
