/* BoboLife — BoboTube: carreira de criador(a) de conteúdo (vídeos, lives, collabs, placas e tretas) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const TB = B.sys.tube = {};
const UI = () => B.ui;
const P = a => B.pick(a);
// executa uma ação: se ela mexeu no canal (G.tube), o resultado vira popup + diário (keep), não só toast
const act = fn => UI().act(async () => {
  const before = JSON.stringify(B.G.tube || null);
  let r = fn(); if (r && r.then) r = await r;
  if (r && typeof r === 'object' && JSON.stringify((B.G && B.G.tube) || null) !== before) r.keep = true;
  return r;
});

const VID_MAX = 3, LIVE_MAX = 2, MON_MIN = 1000, PUBLI_MIN = 5000, PROD_MIN = 30000, EDITOR_COST = 20000;
const STATUS = 'BoboTuber';

B.css(`
.tb-pl{display:flex;gap:6px;margin-top:4px;font-size:20px;line-height:1}
.tb-pl span{opacity:.22;filter:grayscale(1)}
.tb-pl span.on{opacity:1;filter:none}
.tb-rip{width:100%;max-width:420px;background:rgba(255,255,255,.07);border-radius:16px;padding:12px 14px;margin:6px 0 12px;text-align:left;font-size:14px;line-height:1.5}
.tb-rip b{display:block;font:600 17px var(--f-t);color:var(--sun);margin-bottom:2px}
.tb-rip i{opacity:.8}
`);

// ================= DADOS =================
const NICHES = [
  { k: 'games', n: 'Games', icon: '🎮', d: 'Gritar com o jogo e chamar de trabalho', sk: ['programacao', 'xadrez'], st: 'int', rpm: 0.85, nm: f => `${f}Gameplays` },
  { k: 'culinaria', n: 'Culinária', icon: '🍳', d: 'Miojo gourmet e fumaça na cozinha', sk: ['culinaria'], rpm: 1.05, nm: f => `Cozinha d${B.o()} ${f}` },
  { k: 'vlog', n: 'Vlogs', icon: '🤳', d: 'Sua vida, mas com cortes rápidos', sk: ['atuacao', 'fotografia'], st: 'look', rpm: 0.9, nm: f => `${f} Sem Filtro` },
  { k: 'humor', n: 'Humor', icon: '🤡', d: 'Esquetes, memes e tios ofendidos', sk: ['atuacao', 'escrita'], rpm: 0.9, nm: f => `${f} Zoeira` },
  { k: 'asmr', n: 'ASMR', icon: '🎧', d: 'Sussurrar para estranhos dormirem', sk: ['canto'], rpm: 0.9, nm: f => `Sussurros d${B.o()} ${f}` },
  { k: 'beleza', n: 'Beleza', icon: '💄', d: 'Make, skincare e ring light', sk: ['desenho', 'fotografia'], st: 'look', rpm: 1.15, nm: f => `${f} Glow` },
  { k: 'ciencia', n: 'Ciência', icon: '🔬', d: 'Explicar o que ninguém perguntou', sk: ['escrita', 'programacao'], st: 'int', rpm: 1.2, nm: f => `${f} Explica` },
  { k: 'unboxing', n: 'Unboxing', icon: '📦', d: 'Abrir caixas com emoção exagerada', sk: ['fotografia'], rpm: 1.0, nm: f => `${f} Abre Tudo` },
  { k: 'truecrime', n: 'True crime de bairro', icon: '🕵️', d: 'O mistério do botijão sumido', sk: ['escrita', 'atuacao'], st: 'int', rpm: 1.1, nm: f => `${f} Investiga` },
  { k: 'react', n: 'React', icon: '😱', d: 'Ver vídeo dos outros com cara de choque', sk: ['atuacao'], rpm: 0.8, nm: f => `${f} Reage` },
  { k: 'pegadinha', n: 'Pegadinhas', icon: '🃏', d: 'Assustar parentes em nome das views', sk: ['atuacao'], rpm: 0.8, nm: f => `Pegadinhas d${B.o()} ${f}` },
  { k: 'financas', n: 'Finanças de coach', icon: '📈', d: 'Ensinar a ficar rico (vendendo curso)', sk: ['escrita'], st: 'int', rpm: 1.4, nm: f => `${f} Investe` },
  { k: 'pets', n: 'Pets', icon: '🐶', d: 'O bicho é a estrela; você, o estagiário', sk: ['fotografia'], rpm: 1.0, pet: 1, nm: f => `${f} e Seus Bichos` },
  { k: 'musica', n: 'Covers musicais', icon: '🎸', d: 'Violão, luz de LED e muito sentimento', sk: ['canto', 'violao', 'piano', 'bateria'], rpm: 0.9, nm: f => `${f} Covers` }
];
const nicheOf = k => NICHES.find(n => n.k === k) || NICHES[2];
const niche = t => nicheOf(t && t.niche);

const JOGOS = ['Bobocraft', 'Free Bobo', 'Grand Bobo Auto', 'Bobonite', 'Counter-Bobo', 'Super Bobo Bros', 'League of Bobos', 'Bobo Souls'];
const PRATOS = ['miojo gourmet', 'lasanha de micro-ondas', 'pão de queijo', 'brigadeiro de panela', 'coxinha de jaca', 'bolo de caneca', 'strogonoff de domingo', 'feijoada fit'];
const LUGARES = ['na feira', 'no shopping numa terça', 'no Detran', 'na casa da minha avó', 'na fila do banco', 'no mercado às 23h', 'no casamento do meu primo'];
const COISAS = ['a novela das nove', 'vídeos de gatinho', 'propaganda de colchão', 'horário eleitoral', 'meu primeiro vídeo', 'áudio de 7 minutos da tia', 'final de campeonato'];
const PRODUTOS = ['fone de R$ 9,90', 'celular iBobo paraguaio', 'ventilador que fala', 'tênis que pisca', 'relógio que mede o humor', 'kit de churrasco de 99 peças'];
const MUSICAS = ['o hino do seu time', 'aquele sertanejo de casamento', 'a música do caminhão do gás', 'o tema da novela', 'um funk da firma', 'a abertura do desenho dos anos 90'];
const n2 = () => B.rand(2, 99);
const petRef = () => { const p = B.npcs('pet')[0]; return p ? B.gp(p, 'o ', 'a ') + B.first(p) : 'meu bichinho'; };
const RIVALS = [['Gordão do Chat', 'm'], ['Bia Glow', 'f'], ['Leozinho Gameplays', 'm'], ['Tia Nena Receitas', 'f'], ['Professor Bobão', 'm'], ['Coach Rico Rico', 'm'], ['Lu Sussurros', 'f'], ['Detetive Zé da Esquina', 'm']];
const rivalPick = () => { const r = P(RIVALS); return { name: r[0], g: r[1] }; };

// títulos: c = clickbait, h = honesto, p = polêmico
const TITLES = {
  games: {
    c: [() => `ZEREI ${P(JOGOS).toUpperCase()} SEM ${P(['PULAR', 'OLHAR PRA TELA', 'USAR AS MÃOS', 'MORRER'])} (IMPOSSÍVEL?!) 😱`, () => `JOGUEI ${P(JOGOS).toUpperCase()} POR 24 HORAS E OLHA NO QUE DEU`, () => `O SEGREDO que ${P(JOGOS)} NÃO QUER que você saiba!!`],
    h: [() => `Gameplay de ${P(JOGOS)} — parte ${n2()}`, () => `Tutorial: como passar da fase ${n2()} de ${P(JOGOS)}`, () => `${P(JOGOS)}: análise sincera depois de 300 horas`],
    p: [() => `${P(JOGOS)} é o PIOR jogo da história e eu provo`, () => `Quem joga ${P(JOGOS)} no celular não é gamer de verdade`]
  },
  culinaria: {
    c: [() => `Fiz ${P(PRATOS)} com R$ ${n2()} e ficou MELHOR QUE RESTAURANTE`, () => `NUNCA MAIS faça ${P(PRATOS)} assim (ERRO GRAVE!)`, () => `Testei a receita viral de ${P(PRATOS)}... DEU RUIM?`],
    h: [() => `Receita de ${P(PRATOS)} da minha avó`, () => `${B.cap(P(PRATOS))} fácil pra marmita da semana`, () => `Como fazer ${P(PRATOS)} sem sujar a cozinha inteira (mentira)`],
    p: [() => `Coloquei ${P(['leite condensado', 'abacaxi', 'ketchup', 'farofa'])} na receita de ${P(PRATOS)} e a Itália me bloqueou`, () => `Arroz com feijão é superestimado (podem vir)`]
  },
  vlog: {
    c: [() => `UM DIA NA MINHA VIDA (ninguém pediu, mas toma)`, () => `PASSEI 24 HORAS SEM ${P(['CELULAR', 'FALAR', 'SOFÁ', 'CAFÉ', 'RECLAMAR'])} (durei quatro)`, () => `ACHEI ISSO ATRÁS DO ${P(['SOFÁ', 'FOGÃO', 'GUARDA-ROUPA', 'ARMÁRIO'])} E NÃO SEI O QUE É`, () => `O DIA EM QUE ${P(['A LUZ ACABOU', 'O CANO ESTOUROU', 'A CHAVE QUEBROU NA PORTA', 'O PORTEIRO CHOROU'])} (história real)`, () => `FUI ${P(LUGARES).toUpperCase()} E OLHA NO QUE DEU 😳`, () => `CONTEI TUDO: ${P(['por que eu sumi', 'minha verdade', 'o que aconteceu naquele dia', 'o fim de um ciclo'])}`],
    h: [() => `Minha rotina produtiva às 5h da manhã (acordei às 11h)`, () => `Arrumando a gaveta que ninguém abre (parte ${B.rand(2, 14)})`, () => `Três coisas que aprendi ${P(['com o meu vizinho', 'na fila do banco', 'lavando a louça', 'esperando o encanador'])}`, () => `Sem roteiro: conversando com vocês enquanto o ${P(['feijão', 'bolo', 'arroz', 'café'])} não fica pronto`, () => `Respondendo perguntas de vocês (3 pessoas perguntaram)`, () => `Arrume-se comigo pra ir ${P(LUGARES)}`],
    p: [() => `Por que eu PAREI de falar com ${P(['o grupo da família', 'minha prima', 'meu sócio do brechó', 'a turma do colégio'])}`, () => `EXPONDO o vizinho do apartamento ${B.rand(11, 904)}`, () => `A verdade sobre ${P(['o amigo-oculto da firma', 'a vaquinha do presente', 'quem comeu o meu iogurte', 'o churrasco de domingo'])}`, () => `Parem de me perguntar ${P(['quanto eu ganho', 'do meu cabelo', 'quando eu volto', 'se eu estou bem'])}`]
  },
  humor: {
    c: [() => `TIPOS DE PESSOAS ${P(LUGARES).toUpperCase()} (você é qual?)`, () => `SE ${P(['O GPS', 'A GELADEIRA', 'O BOLETO', 'O DESPERTADOR', 'O GRUPO DA FAMÍLIA', 'O ELEVADOR', 'O CARRINHO DO MERCADO', 'A IMPRESSORA', 'O PÃO DE ONTEM', 'O SOFÁ'])} FALASSE...`, () => `Quando sua mãe fala "${P(['vamos conversar', 'pode ir, mas...', 'tem comida em casa', 'já volto', 'não precisa me trazer nada', 'faz o que você achar melhor', 'eu não estou brava'])}" 💀`],
    h: [() => `Esquete: ${P(['a reunião que podia ser um e-mail', 'o garçom que decorou tudo errado', 'dois educados na mesma porta', 'a senha tem que ter um símbolo', 'o técnico chega entre as oito e as dezoito', 'o parabéns que ninguém sabe terminar', 'a ligação que cai na hora boa'])}`, () => `Imitando ${P(['professores', 'tias no churrasco', 'atendentes de telemarketing', 'motoristas de app', 'gente pedindo desconto', 'narrador de rodeio lendo bula', 'o meu dentista'])} (parte ${B.rand(2, 9)})`],
    p: [() => `Piada que vai me CANCELAR (é sobre ${P(['quem põe ketchup na pizza', 'torcedor de time pequeno', 'quem bate palma quando o avião pousa', 'quem fala "biscoito"', 'quem deixa um dedo de café na garrafa', 'quem responde áudio com áudio', 'quem reclina a poltrona do ônibus', 'quem estaciona em duas vagas', 'quem põe uva-passa no arroz'])})`, () => `Falei o que penso de ${P(['festa infantil com DJ', 'grupo de condomínio', 'amigo que vende curso', 'fila de rodízio', 'chá revelação'])} e PERDI amigos`, () => `Esta piada foi RECUSADA por ${P(['dois festivais', 'três tias', 'um padre e um palhaço', 'uma plateia de seis'])}`]
  },
  asmr: {
    c: [() => `O ASMR MAIS ESTRANHO DA INTERNET: ${P(['amassando plástico-bolha', 'escovando um tapete', 'mastigando gelo', 'abrindo 100 latinhas'])}`, () => `ASMR que te faz dormir em 2 MINUTOS (testado em 1 pessoa)`],
    h: [() => `ASMR sussurrando ${P(['a tabela periódica', 'receitas de bolo', 'a lista do mercado', 'curiosidades sobre capivaras'])} pra você dormir`, () => `ASMR de chuva na janela por 3 horas`, () => `ASMR comendo ${P(['pastel de feira', 'torresmo', 'pipoca doce', 'pé de moleque'])} (sons crocantes)`],
    p: [() => `ASMR mastigando BEM ALTO (os fracos não aguentam)`]
  },
  beleza: {
    c: [() => `MAKE DE R$ 10 vs R$ 1.000: a diferença vai te CHOCAR`, () => `Testei a base que ${P(['ninguém recomenda', 'derrete no sol', 'promete cobrir até boleto'])}... 😱`, () => `TRANSFORMAÇÃO com produtos da farmácia da esquina`],
    h: [() => `Skincare noturno sincero (dormi no meio)`, () => `Make inspirada em ${P(['pão de queijo', 'pôr do sol na praia', 'semáforo', 'festa junina'])}`],
    p: [() => `Por que a Bobobelle MENTIU pra vocês (com provas)`, () => `A "make de um produto só" dos famosos é pura enganação`]
  },
  ciencia: {
    c: [() => `O QUE ACONTECE SE VOCÊ ${P(['NÃO DORMIR POR 3 DIAS', 'BEBER SÓ CAFÉ POR UM MÊS', 'ESPIRRAR DE OLHO ABERTO', 'COMER 1 KG DE AÇÚCAR'])}? 😨`, () => `Coloquei ${P(['um ovo', 'uma uva', 'um sabonete', 'um marshmallow'])} no micro-ondas PELA CIÊNCIA`],
    h: [() => `Por que ${P(['o céu é azul', 'o pão cai com a manteiga pra baixo', 'gatos amam caixas', 'a fila do lado anda mais rápido'])}? (resposta séria)`, () => `Física do dia a dia: ${P(['o chinelo voador da mãe', 'o ventilador de teto', 'a panela de pressão', 'o elevador lotado'])}`],
    p: [() => `A Terra é redonda e vou provar com uma laranja (os terraplanistas surtaram)`, () => `Horóscopo não funciona e seu signo não tem culpa de nada`]
  },
  unboxing: {
    c: [() => `ABRI UMA CAIXA MISTERIOSA DE R$ ${B.rand(50, 999)} DO BOBO EXPRESS 📦`, () => `COMPREI O ${P(PRODUTOS).toUpperCase()} E ME ARREPENDI`, () => `Unboxing do iBobo ${B.rand(12, 19)} Pro Max (vendi um rim)`],
    h: [() => `Review sincero: ${P(PRODUTOS)} vale a pena?`, () => `Recebidos do mês (obrigad${B.o()}, marcas!)`],
    p: [() => `Esse ${P(PRODUTOS)} é GOLPE e eu caí`]
  },
  truecrime: {
    c: [() => `O MISTÉRIO DO ${P(['BOTIJÃO', 'CHINELO', 'PUDIM', 'CONTROLE REMOTO', 'GNOMO DE JARDIM'])} SUMIDO DA RUA ${B.rand(1, 40)} 🕵️`, () => `O CASO MAIS BIZARRO DO MEU BAIRRO (até hoje sem solução)`],
    h: [() => `Quem levou a jabuticabeira da Dona ${P(['Cida', 'Neide', 'Zuleica', 'Lourdes'])}? Investigação completa`, () => `O vizinho que ${P(['tosse em código Morse', 'recebe 30 caixas por dia', 'corta grama às 6h de domingo', 'nunca foi visto de dia'])} — parte ${B.rand(1, 9)}`],
    p: [() => `EU SEI QUEM FOI e vou falar o nome (não vou)`, () => `A verdade sobre o síndico que ninguém tem coragem de contar`]
  },
  react: {
    c: [() => `REAGINDO A ${P(COISAS).toUpperCase()} (CHOREI) 😭`, () => `REACT: o vídeo mais assistido do BoboTube`],
    h: [() => `Reagindo aos meus primeiros vídeos (que vergonha)`, () => `React com calma: ${P(COISAS)}`],
    p: [() => { const r = rivalPick(); return `React ao vídeo ${r.g === 'f' ? 'da' : 'do'} ${r.name} (${r.g === 'f' ? 'ela vai ficar brava' : 'ele vai ficar bravo'})`; }]
  },
  pegadinha: {
    c: [() => `PEGADINHA: ${P(['FINGI SER ESTÁTUA', 'PEDI PIZZA DE PIZZA', 'ENTREI NA FILA ERRADA DE PROPÓSITO', 'FALEI SÓ RIMANDO'])} NO MEIO DA RUA`, () => `Fingi ${P(['que ganhei na loteria', 'que vendi o sofá', 'que ia virar coach', 'que raspei a sobrancelha'])} pra minha mãe (ELA CHOROU)`],
    h: [() => `Pegadinha do bem: ${P(['paguei o lanche de desconhecidos', 'deixei bilhetes fofos no ônibus', 'dei flores pra quem tava na fila'])}`],
    p: [() => `Pegadinha que DEU MUITO ERRADO (o síndico chamou a polícia)`]
  },
  financas: {
    c: [() => `Como fiquei ric${B.o()} com R$ ${n2()} (spoiler: não fiquei)`, () => `PARE de comprar ${P(['cafezinho', 'pastel na feira', 'figurinha', 'coxinha'])} se quiser ser MILIONÁRI${B.o().toUpperCase()}`, () => `${B.rand(3, 9)} hábitos dos milionários que acordam às 4h da manhã`],
    h: [() => `Planilha de gastos simples pra quem ganha pouco`, () => `Juros compostos explicados com pão de queijo`],
    p: [() => `Seu cafezinho é o motivo de você ser pobre (e eu provo)`, () => `Faculdade é perda de tempo: largue tudo e compre meu curso`]
  },
  pets: {
    c: [() => `${B.cap(petRef())} REAGIU ASSIM QUANDO ${P(['VIU O PEPINO', 'OUVIU O PACOTE DE RAÇÃO', 'VIU O VETERINÁRIO', 'ENCONTROU O ESPELHO'])} 😂`, () => `Um dia na vida do pet mais folgado do Brasil`],
    h: [() => `Rotina de cuidados com ${petRef()}`, () => `${B.cap(petRef())} aprendendo a dar a patinha (dia ${n2()})`],
    p: [() => `Gato é melhor que cachorro e eu tenho provas`]
  },
  musica: {
    c: [() => `TOQUEI ${P(MUSICAS).toUpperCase()} COM INSTRUMENTOS DE COZINHA`, () => `Cantei ${P(MUSICAS)} em 10 estilos diferentes (o 7º é ILEGAL)`],
    h: [() => `Cover acústico de ${P(MUSICAS)}`, () => `Aprenda ${P(MUSICAS)} no violão em 5 minutos`],
    p: [() => `Melhorei ${P(MUSICAS)} (os fãs originais ficaram bravos)`]
  }
};
const KIND = { c: '🎣 Clickbait', h: '😇 Sincero', p: '🌶️ Polêmico' };
const chT = s => { let h = 7; for (const c of String(s).replace(/\d+/g, '')) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };
TB.titles = t => {
  const T = TITLES[t.niche] || TITLES.vlog;
  const um = k => { let x = ''; for (let i = 0; i < 7; i++) { x = P(T[k])(); if (!(t.ut || []).includes(chT(x))) break; } return { t: x, k }; }; // foge dos últimos títulos deste canal
  return B.shuffle(['c', 'h', 'p'].map(um));
};

const COMMENTS = [
  () => 'Primeiro!!',
  () => `Quem tá vendo em ${B.G.year + B.rand(2, 9)}?`,
  () => 'Pulei pra parte boa: 7:42. De nada.',
  () => 'Melhor canal do BoboTube, não aceito críticas.',
  () => 'Esse vídeo salvou meu casamento (não sei como).',
  () => 'Minha avó assistiu 4 vezes.',
  () => 'O áudio tá baixo, mas o coração tá alto.',
  () => 'Like se você devia estar estudando.',
  () => 'Vim pela recomendação das 3 da manhã.',
  () => 'Faz um vídeo reagindo a esse vídeo.',
  () => 'Cadê o sorteio que você prometeu?',
  () => 'Gostei, mas cadê o gato?',
  () => 'Isso é verdade? Perguntando pra um amigo.',
  () => 'Assisti em 2x e mesmo assim pareceu 1x.',
  () => 'Meu professor passou esse vídeo na aula. Obrigado por me salvar da prova.',
  () => 'Entrei para ver uma coisa e já são quatro da manhã.',
  () => 'Ninguém vai falar do quadro torto ali atrás?',
  () => 'Deixo ligado para o cachorro não ficar sozinho. Ele gosta.',
  () => 'O segundo comentário é meu, o de cima é do meu irmão.',
  () => 'Mostrei para o meu chefe. Ele também estava vendo.',
  () => 'Discordo de tudo e volto na quinta.',
  () => 'Aos 3:15 dá para ouvir a panela de pressão. Que feijão é esse?',
  () => 'Eu era criança quando comecei a ver esse canal. Faz oito meses.',
  () => 'Comentando para o algoritmo e para a senhora do 302, que está sem óculos.',
  () => 'Fiz igual e deu diferente. Obrigada mesmo assim.',
  () => 'Vi sem som na fila do banco. Entendi quase tudo.',
  () => 'Quem cortou esse vídeo merece um aumento.',
  () => 'Meu pai não gosta de nada e gostou disso. Estamos preocupados.',
  () => 'Anotei tudo e perdi o papel. Vou ver de novo.',
  () => 'Dei like antes de assistir, por confiança. Agora vou ver se mereceu.'
];
const POLEMIC_BAD = [
  () => 'A polêmica pegou mal: já tem gente fazendo vídeo de 40 minutos sobre você.',
  () => `Uma parte da internet decidiu que você está cancelad${B.o()}.`,
  () => `Os comentários viraram um tribunal, e você é ${B.g('o réu', 'a ré')} sem advogado.`,
  () => 'Pediram explicação. Você explicou. Pediram explicação da explicação.',
  () => 'O vizinho, que você nem conhece direito, deu entrevista.',
  () => 'Fizeram um abaixo-assinado contra e outro a favor. Muita gente assinou os dois.',
  () => 'Uma tia sua entrou nos comentários para te defender e piorou bastante.',
  () => 'Cortaram o vídeo no meio da frase. Metade do país só conhece a primeira metade.'
];

const GEAR = [
  { k: 'cam', icon: '📷', n: 'Câmera', tiers: [['Celular com a tela rachada', 0], ['Celular novo de 3 câmeras', 3500], ['Câmera semiprofissional', 9000], ['Câmera de cinema', 45000]], joke: ['Agora dá pra ver seus poros. Nem tudo é vantagem.', 'Seus vídeos ganharam aquele fundo desfocado de gente importante.', 'Seus vídeos parecem filme. O roteiro ainda parece áudio de zap.'] },
  { k: 'mic', icon: '🎙️', n: 'Áudio', tiers: [['Microfone do fone de ouvido', 0], ['Microfone de lapela', 300], ['Microfone condensador', 2500], ['Estúdio com espuma acústica', 20000]], joke: ['Adeus, áudio de dentro do armário.', 'Agora dá pra ouvir até seu estômago roncando.', 'Seu quarto virou estúdio. Os vizinhos agradecem.'] },
  { k: 'luz', icon: '💡', n: 'Iluminação', tiers: [['Luz da janela (quando tem sol)', 0], ['Ring light', 250], ['Kit de softbox', 1800], ['Iluminação de estúdio', 15000]], joke: ['Seu rosto finalmente saiu da sombra.', 'Agora você brilha mais que a tela do celular da sua tia.', 'Iluminação de novela. Até as olheiras sumiram.'] },
  { k: 'pc', icon: '💻', n: 'Edição', tiers: [['Notebook da família', 0], ['Notebook decente', 4000], ['PC de edição parrudo', 12000], ['Ilha de edição profissional', 35000]], joke: ['Renderizar não leva mais a noite inteira.', 'O PC faz barulho de turbina, mas exporta em 4K.', 'Agora você tem uma ilha de edição. Falta só a praia.'] }
];
const PLAQ = [
  { s: 1e5, n: 'Placa de Prata', icon: '🥈', fame: 3, hap: 8 },
  { s: 1e6, n: 'Placa de Ouro', icon: '🥇', fame: 6, hap: 12 },
  { s: 1e7, n: 'Placa de Diamante', icon: '💎', fame: 10, hap: 18 }
];

// ================= ESTADO =================
const fresh = (k, name) => ({
  name: name || 'Meu Canal', niche: k || 'vlog', subs: 0, views: 0, videos: 0, quality: 0, gear: { cam: 0, mic: 0, luz: 0, pc: 0 },
  monetized: false, plaque: 0, strikes: 0, strikeY: 0, collabs: 0, lives: 0, earnings: 0, lastEarn: 0, burnout: 0,
  cancel: 0, yv: 0, lastQ: 40, peak: 0, born: B.G ? B.G.year : 0, best: null, prod: {}, editor: false, rival: null, virals: 0, publis: 0, msgY: 0
});
const fix = t => { if (!t) return t; const D = fresh(t.niche, t.name); for (const k in D) if (t[k] === undefined || t[k] === null && k !== 'best' && k !== 'rival') t[k] = D[k]; if (!t.gear || typeof t.gear !== 'object') t.gear = D.gear; return t; };
// agenda lotada: o canal não vira carreira de tempo integral (1 mi) enquanto houver outras duas
let capHit = false; // o último ganho bateu no teto da agenda?
const agendaFull = () => { const S = B.sys.special; return !!(S && S.agendaFull && S.agendaFull(B.G, 'tube')); };
const agendaCap = (t, s0) => { if (s0 <= 990000 && t.subs > 990000 && agendaFull()) { t.subs = 990000; capHit = true; } };
// devolve o ganho REAL (depois do teto da agenda), não o sorteado
const sub = d => { const t = B.G.tube; d = Math.round(d) || 0; const s0 = t.subs; capHit = false; t.subs = Math.max(0, t.subs + d); agendaCap(t, s0); t.peak = Math.max(t.peak || 0, t.subs); return t.subs - s0; };
const pct = (a, b) => Math.round(B.G.tube.subs * B.randf(a, b));
const sgn = n => { n = Math.round(n) || 0; return n > 0 ? '+' + B.short(n) : n < 0 ? B.short(n) : '0'; };
const CAPTXT = 'a agenda lotada não deixou o canal crescer';
// a explicação do teto sai uma vez a cada oito anos; depois disso a pessoa já sabe
const jaDisse = () => { const G = B.G, t = G && G.tube; if (!t) return false; if (t.cpy && G.year - t.cpy < 8) return true; t.cpy = G.year; return false; };
const ins = n => { n = Math.round(n) || 0; if (!n) return !capHit ? '0 inscritos novos' : !jaDisse() ? `0 inscritos novos (${CAPTXT})` : `os mesmos ${B.short(B.G.tube.subs)} inscritos de sempre`; return sgn(n) + (Math.abs(n) === 1 ? ' inscrito' : ' inscritos') + (capHit && n > 0 && !jaDisse() ? ` (${CAPTXT} mais)` : ''); };
// público de quem é famoso fora do canal (seguidores e fama): ajuda live e produtos, com teto
const fanBase = () => { const G = B.G; return Math.min(2e7, Math.round((G.followers || 0) * 0.05 + ((G.fame || 0) >= 30 ? B.fameAudience(G.fame) * 0.3 : 0))); };
TB.calcQ = t => { const g = t.gear || {}; t.quality = Math.round(((g.cam || 0) + (g.mic || 0) + (g.luz || 0) + (g.pc || 0)) / 12 * 100); return t.quality; };
TB.fameT = s => s < 1000 ? 0 : B.clamp(Math.round(Math.log10(s) * 15 - 42));

// nota do vídeo (0-100): talento no nicho, equipamento, fama, aparência/inteligência, traços e sorte
TB.score = (kind, feat) => {
  const G = B.G, t = G.tube, N = niche(t), me = G.me;
  const sk = Math.max(0, ...N.sk.map(k => B.skill(k)));
  let q = 15 + sk * 0.35 + (t.quality || 0) * 0.15 + (G.fame || 0) * 0.1 + me.look * (N.st === 'look' ? 0.18 : 0.05) + me.int * (N.st === 'int' ? 0.18 : 0.05);
  if (B.trait('carismatico')) q += 6; if (B.trait('timido')) q -= 5; if (B.trait('artista')) q += 3; if (B.trait('sortudo')) q += 3;
  if (B.trait('esforcado')) q += 3; if (B.trait('preguicoso')) q -= 3; if (B.trait('fotogenico') && N.st === 'look') q += 5;
  if (N.pet && B.npcs('pet').length) q += 6;
  if (t.editor) q += 4;
  if (kind === 'h') q += 5;
  if (feat) q += 4;
  if (t.burnout > 60) q -= (t.burnout - 60) * 0.4;
  q += B.rand(-18, 18);
  return B.clamp(Math.round(q), 0, 100);
};

// receita anual de anúncios (moderada: ~R$ 34 mil com 100 mil inscritos, ~R$ 190 mil com 1 mi, ~R$ 1 mi com 10 mi)
TB.adRev = (t, yv) => {
  if (!t.monetized || t.subs < MON_MIN) return 0;
  const act = [0.35, 0.65, 0.85, 1][Math.min(3, yv || 0)];
  return Math.round(B.price(6 * Math.pow(t.subs, 0.75) * niche(t).rpm * act * B.randf(0.8, 1.2) * (t.strikes ? 0.85 : 1) * (t.cancel ? 0.7 : 1)));
};

// ================= PLACAS =================
TB.plaqueCheck = () => {
  const t = B.G.tube; if (!t) return null;
  let got = null;
  while ((t.plaque || 0) < PLAQ.length && t.subs >= PLAQ[t.plaque || 0].s) {
    got = PLAQ[t.plaque || 0]; t.plaque = (t.plaque || 0) + 1;
    B.memory(`Ganhou a ${got.n} do BoboTube`, got.icon);
    B.fame(got.fame); B.stat('hap', got.hap);
  }
  return got;
};
TB.openPlaque = pl => {
  const i = PLAQ.indexOf(pl);
  if (i >= 1) B.confetti(i >= 2 ? 200 : 140);
  const fam = B.npcs('mae').length ? 'Sua mãe mandou foto no grupo da família com 14 emojis.' : 'O grupo da família inteiro mandou parabéns (com áudio).';
  const txt = [
    `É a PLACA DE PRATA! 100 mil inscritos! Você pendurou na parede e tirou 47 fotos com ela. ${fam}`,
    `É a PLACA DE OURO! 1 MILHÃO de inscritos! Você chorou, o carteiro chorou, até o porteiro pediu pra segurar. ${fam}`,
    `É a PLACA DE DIAMANTE! 10 MILHÕES de inscritos! O BoboTube mandou até um bilhete "escrito à mão" (por uma impressora). Você entrou para a elite da internet.`
  ][Math.max(0, i)];
  return { t: txt, icon: pl ? pl.icon : '🏆', c: 'good big' };
};
const withPlaque = res => {
  const pl = TB.plaqueCheck();
  if (pl) { res.t += '\n\n📦 E chegou uma caixa enorme do BoboTube na sua porta...'; res.c = 'good big'; res.choices = [{ t: 'Abrir a caixa 📦', fx: () => TB.openPlaque(pl) }]; }
  return res;
};

// ================= STRIKES / STATUS =================
TB.takedown = () => {
  const G = B.G, t = G.tube; if (!t) return '';
  B.memory(`O canal "${t.name}" foi derrubado por 3 strikes`, '⚠️');
  G.flags.tb_down = t.name;
  G.tube = null; TB.status(G); B.stat('hap', -15);
  return `O BoboTube DERRUBOU seu canal por 3 strikes. ${B.short(t.subs)} inscritos evaporaram. Dá pra recomeçar do zero, se tiver coragem.`;
};
TB.addStrike = () => { const t = B.G.tube; if (!t) return ''; t.strikes++; t.strikeY = B.G.year; return t.strikes >= 3 ? TB.takedown() : ''; };
TB.status = G => {
  G.career = G.career || {};
  const t = G.tube, mine = G.career.special === STATUS;
  if (t && t.monetized && t.subs >= 10000 && G.me.age >= 16 && !G.prison) { if (!G.career.special) G.career.special = STATUS; }
  else if (mine) G.career.special = null;
};

// ================= AÇÕES =================
TB.create = async (k, how) => {
  const G = B.G; if (G.tube) return null;
  const N = nicheOf(k), first = G.me.first;
  const heir = how === 'heir' ? G.flags.tb_heir : null;
  const sug = heir && heir.name ? heir.name : N.nm(first);
  const nm = await UI().ask('Nome do canal', 'Como vai se chamar seu canal?', sug, { icon: N.icon, max: 28 });
  if (!nm) return null;
  const name = String(nm).replace(/[<>]/g, '').trim().slice(0, 28) || sug;
  const t = G.tube = fresh(N.k, name);
  let txt;
  if (heir) {
    t.subs = Math.max(500, Math.round((heir.subs || 0) * B.randf(0.12, 0.25)));
    G.flags.tb_heir = null;
    txt = `Você assumiu o canal da família! ${B.short(t.subs)} inscritos ficaram para ver a nova geração. Os comentários: "${P(['não é a mesma coisa, mas vou dar uma chance', 'tem o mesmo sorriso!', 'a dinastia continua!'])}".`;
  } else if (how === 'kid') {
    t.subs = B.rand(80, 600); G.flags.k_canal = null;
    txt = `Você ressuscitou seu canalzinho de infância! ${t.subs} inscritos ainda estavam lá — alguns achando que o canal tinha morrido.`;
  } else {
    const celeb = (G.fame || 0) >= 20 ? Math.round(B.fameAudience(G.fame) * B.randf(0.04, 0.1) + (G.followers || 0) * B.randf(0.05, 0.15)) : 0;
    t.subs = B.rand(3, 40) + celeb;
    txt = celeb > 1000 ? `Nasceu o canal "${name}"! ${N.icon} Como você já é famos${B.o()}, ${B.short(t.subs)} pessoas se inscreveram no primeiro dia, antes mesmo do primeiro vídeo.` : `Nasceu o canal "${name}"! ${N.icon} Seus primeiros ${t.subs} inscritos: família, dois amigos e um robô da Indonésia.`;
  }
  if (G.me.age < 16) txt += ' (' + B.osPais() + ' autorizaram, desde que você não mostre a casa bagunçada.)';
  t.peak = t.subs;
  B.memory(`Criou o canal "${name}" no BoboTube`, '📹');
  return { t: txt, icon: '📹', c: 'good' };
};

TB.publish = (title, kind, feat, extra) => {
  const G = B.G, t = G.tube, N = niche(t);
  const q = TB.score(kind, feat);
  t.videos++; t.yv = (t.yv || 0) + 1; t.lastQ = q;
  B.skill(P(N.sk), B.rand(1, 2));
  t.burnout = B.clamp(t.burnout + Math.round(B.rand(6, 10) * (t.editor ? 0.5 : 1) * (B.trait('ansioso') ? 1.2 : 1) * (B.trait('otimista') ? 0.8 : 1)));
  const s0 = t.subs;
  // retorno decrescente: canal grande ganha mais em números absolutos, mas cresce devagar em proporção
  let gain = 3.5 * Math.pow(s0 + 300, 0.6) * Math.pow(q / 60, 1.5) * B.randf(0.6, 1.4);
  let views = (s0 * B.randf(0.2, 0.9) + B.rand(30, 800)) * (0.4 + q / 80);
  if (kind === 'c') { views *= 1.4; gain *= 0.9; } else if (kind === 'p') views *= 1.5; else gain *= 1.1;
  if (feat) gain *= 1.15;
  // fama de fora: o público dos fãs migra pro canal até ele alcançar o tamanho da sua fama
  const aud = B.fameAudience(G.fame);
  if (aud > s0) { const pull = (aud - s0) * 0.05 * Math.pow(Math.max(q, 10) / 60, 1.2) * B.randf(0.6, 1.4); gain += pull; views += pull * B.rand(3, 8); }
  gain *= Math.max(0, 1 - s0 / 4e8); // teto: o planeta é finito
  const vc = 0.015 + Math.max(0, q - 40) / 700 + (kind === 'c' ? 0.015 : kind === 'p' ? 0.03 : 0) + (B.trait('sortudo') ? 0.02 : 0) - (B.trait('azarado') ? 0.01 : 0);
  const viral = B.chance(vc);
  let c = q >= 60 ? 'good' : q < 30 ? 'bad' : '', icon = feat ? '🎥' : '🎬';
  const lines = [];
  if (viral) {
    const vg = B.rand(8000, 60000) * (0.5 + q / 100) + Math.pow(s0, 0.7) * B.randf(1, 4);
    gain += vg; views += vg * B.rand(8, 25);
    B.fame(3); B.setFlag('viral'); B.stat('hap', 8);
    if (!t.virals) B.memory(`Viralizou no BoboTube com "${title}"`, '🚀');
    t.virals = (t.virals || 0) + 1;
    c = 'good big'; icon = '🚀';
  } else if (q < 20) gain = -s0 * B.randf(0.002, 0.015);
  if (kind === 'p' && B.chance(viral ? 0.15 : 0.3)) {
    t.cancel = Math.min(3, (t.cancel || 0) + 1);
    if (!viral) { gain = -s0 * B.randf(0.02, 0.06); c = 'bad'; }
    lines.push(B.freshPick('tb_pol', POLEMIC_BAD)());
  } else if (kind === 'c' && !viral && B.chance(0.12)) {
    gain *= 0.4; B.stat('karma', -1);
    lines.push(B.freshPick('tb_desl', ['Chuva de deslikes: "cadê o que o título prometeu?"', 'Alguém fez a conta: o que o título promete aparece por quatro segundos.', 'Um comentário só, com vinte mil curtidas: "o título é melhor".', 'Reclamaram do título. Você trocou uma palavra e reclamaram da palavra.']));
  }
  gain = Math.round(gain) || 0; views = Math.round(Math.max(1, views));
  capHit = false; t.subs = Math.max(0, t.subs + gain); agendaCap(t, s0); t.views += views; t.peak = Math.max(t.peak || 0, t.subs);
  gain = t.subs - s0; // o que entrou de verdade
  if (!t.best || views > t.best.v) t.best = { t: title, v: views };
  if (G.social && gain > 0) B.followers(Math.round(gain * 0.15));
  B.stat('hap', q >= 60 ? 3 : q < 30 ? -3 : 1);
  const qw = q >= 85 ? 'uma obra-prima' : q >= 65 ? 'muito bom' : q >= 45 ? 'ok' : q >= 25 ? 'fraquinho' : 'um desastre';
  let negB = !viral && gain < 0 && q >= 45, txt = viral
    ? (capHit && gain < 1000 ? `VIRALIZOU! "${title}" foi parar nos Em Alta do BoboTube: ${B.short(views)} visualizações. Mas ${CAPTXT}: ${gain > 0 ? sgn(gain) + " inscritos" : "nenhum inscrito novo"}.` : `VIRALIZOU! "${title}" foi parar nos Em Alta do BoboTube: ${B.short(views)} visualizações e ${ins(gain)}!`)
    : negB ? `Você postou "${title}". Ficou ${qw}, teve ${B.short(views)} visualizações e, mesmo assim, ${B.short(-gain)} ${gain === -1 ? 'inscrito foi' : 'inscritos foram'} embora.`
    : B.freshPick('tb_post', [0, 1, 2, 3].map(k => [`Você postou "${title}". Ficou ${qw}: ${B.short(views)} visualizações e ${ins(gain)}.`, `"${title}" foi ao ar e ficou ${qw}. Deu ${B.short(views)} visualizações e ${ins(gain)}.`, `Subiu "${title}": ${B.short(views)} visualizações, ${ins(gain)}. O vídeo ficou ${qw}.`, `Vídeo novo no canal, "${title}". Ficou ${qw}, com ${B.short(views)} visualizações e ${ins(gain)}.`][k]));
  if (extra) txt += ' ' + extra;
  if (lines.length) txt += ' ' + lines.join(' ');
  txt += `\n💬 Comentário mais curtido: "${B.freshPick('tb_com', COMMENTS)()}"`;
  // react sem autorização às vezes rende strike
  if (N.k === 'react' && B.chance(0.05)) {
    const down = TB.addStrike();
    if (!G.tube) return { t: txt + '\n\n⚠️ ' + down, icon: '⚠️', c: 'bad big' };
    txt += `\n⚠️ E você levou um strike por usar o vídeo dos outros sem pedir (${t.strikes}/3).`;
  }
  return withPlaque({ t: txt, icon, c });
};

TB.video = async () => {
  const t = B.G.tube; if (!t) return null;
  if (B.used('tb_vid') >= VID_MAX) return { t: `Você já postou ${VID_MAX} vídeos este ano. O algoritmo pediu calma.`, icon: '⏳' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  const opts = TB.titles(t);
  const i = await UI().modal({ icon: '🎬', title: 'Qual vai ser o título?', text: B.freshPick('tb_tit', ['O título faz metade do trabalho. A outra metade é a thumbnail com sua cara de espanto.', 'O vídeo está pronto. Falta a única frase que quase todo mundo vai ler.', 'Você já gravou, cortou e tirou os “ééé”. Agora só falta dar nome.', 'O rascunho se chama “final_final_2”. Dá para melhorar.', 'Três títulos no papel. Um deles você teria vergonha de ler para a família.', 'O arquivo terminou de subir. O campo do título está piscando.', 'Você tem três ideias de título e um café frio.', 'Cabem cem letras. Costumam ler as doze primeiras.', 'A capa já está feita, com a seta vermelha. Falta explicar para onde a seta aponta.']), choices: opts.map(o => ({ t: o.t, sub: KIND[o.k] })).concat([{ t: 'Desistir' }]) });
  if (typeof i !== 'number' || i < 0 || i >= opts.length) return null;
  if (!B.G.tube || B.bigFull() || !B.limit('tb_vid', VID_MAX)) return null;
  B.bigUse(); const T = B.G.tube; T.ut = (T.ut || []).concat(chT(opts[i].t)).slice(-16);
  return TB.publish(opts[i].t, opts[i].k);
};

const featTitle = p => {
  const r = p.rel, nm = B.first(p);
  if (r === 'pet') return `${B.cap(B.gp(p, 'o ', 'a ') + nm)} ${P([`reage a vídeos de ${p.species === 'Gato' ? 'cachorro' : 'gato'}`, 'tenta pegar o próprio rabo por 10 minutos', 'prova petisco gourmet pela primeira vez', 'responde perguntas difíceis (com a cara mais séria do mundo)'])}`;
  if (r === 'avo') return `${B.gp(p, 'Meu avô', 'Minha avó')} reage a ${P(COISAS)}`;
  if (r === 'mae' || r === 'pai') return `${B.gp(p, 'Meu pai', 'Minha mãe')} tenta ${P(['jogar ' + P(JOGOS), 'fazer uma dancinha viral', 'explicar o que é um meme', 'usar filtro de cachorrinho'])}`;
  if (r === 'filho' || r === 'neto') return `${r === 'neto' ? B.gp(p, 'Meu neto', 'Minha neta') : B.gp(p, 'Meu filho', 'Minha filha')} ${P(['me ensina gírias novas', 'avalia minhas roupas (doeu)', 'faz a minha maquiagem', 'me desafia no videogame'])}`;
  if (r === 'irmao') return `${B.gp(p, 'Meu irmão', 'Minha irmã')} e eu ${P(['brigamos pelo controle remoto', 'tentamos cozinhar sem a mãe', 'revelamos segredos de infância', 'trocamos de quarto por 24 horas'])}`;
  if (['namorado', 'noivo', 'conjuge'].includes(r)) return `Desafio do casal: ${P(['quem conhece mais o outro?', 'trocamos de celular por 24 horas', 'quem ronca mais (com provas)', 'imitando um ao outro'])}`;
  return `${nm} e eu ${P(['tentamos sobreviver com R$ 20 por um dia', 'fizemos o desafio da pimenta', 'testamos comidas estranhas', 'respondemos perguntas sem rir'])}`;
};
TB.featVideo = p => {
  const t = B.G.tube; if (!t || !p || !p.alive) return null;
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('tb_vid', VID_MAX)) return { t: `Você já postou ${VID_MAX} vídeos este ano. O algoritmo pediu calma.`, icon: '⏳' };
  B.bigUse();
  let extra = '';
  if (p.rel !== 'pet' && (p.bond ?? 50) < 30 && B.chance(0.5)) { B.bond(p, -5); extra = `${B.first(p)} passou o vídeo inteiro de cara fechada. Os comentários amaram mesmo assim.`; }
  else { B.bond(p, B.rand(2, 6)); if (B.chance(0.3)) extra = `Os inscritos pediram mais vídeos com ${B.first(p)}.`; }
  return TB.publish(featTitle(p), 'h', p, extra);
};

const LIVE = [
  () => { const m = B.npcs('mae')[0]; return m && B.moraCom && B.moraCom(m) ? `Sua mãe abriu a porta do quarto gritando "${B.me().first.toUpperCase()}, O ALMOÇO TÁ NA MESA!", com o chat inteiro ouvindo.` : m && !m.away && B.age() > 24 ? `Sua mãe entrou no chat para perguntar se você já jantou. Escreveu em maiúsculas e assinou no fim.` : 'O vizinho começou a furar a parede bem na hora do anúncio especial.'; },
  () => 'Você achou que tinha mutado o microfone e soltou um arroto digno de troféu.',
  () => { const p = B.npcs('pet')[0]; return p ? `${B.cap(B.gp(p, 'o ', 'a ') + B.first(p))} ${(B.G.tube || {}).niche === 'games' ? 'deitou no teclado e encerrou a partida que você vencia havia 3 horas.' : 'passou na frente da câmera, sentou e não saiu mais. O chat pediu para você chegar para o lado.'}` : 'Um pombo entrou pela janela e pousou na sua cabeça. Ao vivo.'; },
  () => 'Alguém doou R$ 2 com a mensagem "canta aquele sertanejo de casamento". O chat inteiro começou a pedir também.',
  () => `A internet caiu no seu momento épico e voltou 4 minutos depois com você congelad${B.o()} numa careta.`,
  () => 'Você leu em voz alta um comentário que era uma piada com seu nome. Demorou 5 segundos pra entender.',
  () => 'O entregador tocou a campainha e você atendeu de pijama de dinossauro, com a câmera virada pra porta.',
  () => 'O filtro bugou e você passou 20 minutos com orelhas de coelho sem perceber. O chat não avisou, claro.',
  () => 'Sua cadeira quebrou no meio da live e você sumiu do quadro com um sonoro "ploft".',
  () => 'O corretor do celular trocou uma palavra do título da live. Você leu em voz alta antes de reparar.',
  () => 'O carro do ovo parou na sua janela e ficou. Trinta ovos por um preço que o chat achou ótimo.',
  () => 'Você contou um caso inteiro e, no fim, o chat avisou que já tinha ouvido. Nesta mesma live.',
  () => 'A luz do seu quarto queimou e você apresentou vinte minutos iluminad' + B.o() + ' pela geladeira.',
  () => 'Um inscrito perguntou a capital de um país e você respondeu na hora, com muita firmeza, a de outro.',
  () => 'Apareceu uma barata na parede de trás. O chat viu primeiro e começou a dar nome.',
  () => 'Você espirrou onze vezes seguidas. No sétimo, fizeram uma aposta.',
  () => 'Era para ler o endereço da padaria que patrocinou a live. Você leu o seu.',
  () => 'O microfone caiu dentro do copo de água. Por cinco minutos, você falou do fundo do mar.',
  () => 'Um ex-professor seu entrou na live e corrigiu uma concordância.',
  () => 'Você esqueceu a tela compartilhada aberta na sua lista de compras. O chat votou contra o chuchu.',
  () => 'O vizinho de cima começou a dançar no exato momento em que você pediu silêncio.',
  () => 'Você esqueceu o nome de quem estava entrevistando, com a pessoa na tela, sorrindo.',
  () => 'A cortina do cenário caiu e apareceu o varal. Tinha uma meia que ficou famosa.',
  () => 'Você fez um brinde com o chat e bateu a caneca na câmera. A imagem ficou torta até o fim.'
];
// como a live terminou, conforme a saída escolhida
const LV = {
  ok: [() => `Você riu de si mesm${B.o()} e o chat amou. Virou o melhor momento do mês.`, () => 'Você riu até perder o ar. O chat pediu para repetir, e não tinha como.', () => 'Você riu primeiro, e aí todo mundo teve licença. Fizeram uma camiseta.', () => 'Você riu tanto que derrubou a luz. A live seguiu no escuro, e foi a melhor parte.', () => 'Você contou outras duas iguais, bem piores. Ninguém saiu até o fim.', () => 'Você riu e pediu para o chat não contar a ninguém. Contaram a todo mundo.', () => 'O chat riu junto e, na live seguinte, alguém perguntou se ia ter de novo.', () => 'Você imitou a própria cara e saiu igual. Virou a foto do canal.', () => 'Você riu até chorar um pouco. O chat mandou lenços.'],
  ri: [() => 'Você tentou rir, mas saiu um riso nervoso. Virou figurinha de "quando o boleto chega".', () => 'Você riu sozinh' + B.o() + ' por onze segundos. Alguém cronometrou.', () => 'A risada saiu fina e comprida. Um cachorro respondeu, na casa de um inscrito.', () => 'Você riu fora de hora, e o chat achou que era a internet travando.', () => 'Você riu e ninguém acompanhou. Alguém mandou um “força”.', () => 'Você fez a piada antes do chat. O chat fez uma melhor.', () => 'Você riu alto demais e o microfone cortou. Ficou só a boca aberta.'],
  nada: [() => 'Ninguém percebeu. Ou todo mundo percebeu e foi educado.', () => `Você seguiu firme como ${B.g('apresentador', 'apresentadora')} de telejornal. O chat te chamou de "profissional".`, () => 'Você mudou de assunto e falou de panela por quarenta minutos. Funcionou.', () => 'Você olhou para a câmera e não piscou. O chat piscou primeiro.', () => 'Você agradeceu uma doação que ninguém tinha feito. Aí fizeram.', () => 'O chat fingiu também. No fim da live, um inscrito mandou: “a gente viu, tá?”.', () => 'Você continuou a frase do ponto exato em que tinha parado. Isso assustou mais do que o resto.', () => 'Você arrumou o cabelo e seguiu. O corte do vídeo se chama “arrumou o cabelo e seguiu”.', () => 'Você leu o próximo comentário. O próximo comentário era sobre isso.', () => 'Você disse “enfim” sem ter começado nada. Colou.'],
  fim: [() => 'Você encerrou na hora. O chat ficou comentando o assunto por uma semana.', () => 'Você clicou em encerrar e encerrou a janela errada. Foram mais quatro minutos.', () => 'Você puxou o fio da tomada. O último quadro é a sua mão, enorme.', () => 'Você disse “já volto” e não voltou. Tem gente esperando até hoje.', () => 'A tela ficou preta, mas o som continuou. O chat ouviu você perguntar para a parede por quê.', () => 'Você encerrou tão rápido que a despedida ficou para o ano que vem.', () => 'Você fechou o notebook com força. A live era pelo celular.', () => 'Você culpou a internet. A internet do chat estava ótima e gravou.', () => 'Você apertou o botão de encerrar e ele pediu confirmação. Você confirmou ao vivo, com a cara que estava.', () => 'Você apagou a luz em vez da live. O chat passou um minuto olhando para o escuro e deu nota.', () => 'Você encerrou sem dar tchau. No dia seguinte, abriu outra só para dar tchau.']
};
TB.live = async () => {
  const G = B.G, t = G.tube; if (!t) return null;
  if (B.used('tb_live') >= LIVE_MAX) return { t: 'Duas lives por ano já é muita exposição. Sua garganta pediu folga.', icon: '🤐' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  B.limit('tb_live', LIVE_MAX); B.bigUse();
  const v0 = Math.max(2, Math.round(t.subs * B.randf(0.004, 0.02) + B.rand(1, 25))), fanV = Math.round(Math.min(3e5, fanBase() * B.randf(0.005, 0.015)));
  const viewers = v0 + fanV, vSub = v0 + fanV * 0.25; // fã de fora assiste, mas nem todo mundo se inscreve
  const mom = B.freshPick('tb_live', LIVE)();
  let i = await UI().modal({ icon: '🔴', title: `AO VIVO · ${B.num(viewers)} assistindo`, text: mom, choices: [{ t: 'Rir de si mesm' + B.o(), sub: 'Carisma conta' }, { t: 'Fingir que nada aconteceu' }, { t: 'Encerrar a live correndo' }] });
  if (typeof i !== 'number' || i < 0 || i > 2) i = 1;
  if (!G.tube) return null;
  let don = B.price(viewers * B.randf(0.3, 1.6) * (B.trait('carismatico') ? 1.3 : 1)), g = 0, out, c = '';
  if (i === 0) {
    const ok = B.chance(0.45 + (B.trait('carismatico') ? 0.2 : 0) - (B.trait('timido') ? 0.2 : 0) + (G.fame || 0) / 300 + (t.niche === 'humor' ? 0.1 : 0));
    if (ok) {
      g = vSub * B.randf(0.3, 1.2) + B.rand(5, 50); don *= 1.3; B.stat('hap', 4); c = 'good';
      if (B.chance(0.12)) { g += B.rand(3000, 30000); out = 'Você gargalhou junto e o momento virou corte que rodou a internet inteira!'; }
      else out = B.freshPick('tb_lv_ok', LV.ok)();
    } else { g = vSub * B.randf(0.05, 0.3); B.stat('hap', -3); out = B.freshPick('tb_lv_ri', LV.ri)(); }
  } else if (i === 1) {
    g = vSub * B.randf(0.1, 0.4);
    out = B.freshPick('tb_lv_nada', LV.nada)();
  } else {
    don *= 0.4; g = -t.subs * B.randf(0, 0.01); B.stat('hap', -3); c = 'bad';
    out = B.freshPick('tb_lv_fim', LV.fim)();
  }
  don = Math.round(don); g = sub(g); t.lives++; t.burnout = B.clamp(t.burnout + 5);
  B.money(don); t.earnings += don;
  return withPlaque({ t: `Live com ${B.num(viewers)} pessoas: ${out} Doações: ${B.fmt(don)} · ${ins(g)}.`, icon: '🔴', c });
};

const SUF = {
  games: ['Gameplays', 'Joga Muito', 'do Controle'], culinaria: ['na Cozinha', 'Receitas', 'Panela Cheia'], vlog: ['Vlogs', 'Sem Filtro', 'TV'],
  humor: ['Comédia', 'Zoeira', 'do Riso'], asmr: ['Sussurros', 'ASMR', 'Relax'], beleza: ['Glow', 'Make', 'Beauty'], ciencia: ['Explica', 'Ciência', 'Lab'],
  unboxing: ['Abre Tudo', 'Unbox', 'Recebidos'], truecrime: ['Investiga', 'Mistérios', 'da Esquina'], react: ['Reage', 'React', 'Reacts'],
  pegadinha: ['Pegadinhas', 'Trollagem', 'Zoeira'], financas: ['Investe', 'Finanças', 'Invest'], pets: ['e Seus Bichos', 'Pet', 'Zoo'], musica: ['Covers', 'Acústico', 'Music']
};
const mkCreator = (t, subs, us) => { const g = B.chance(0.5) ? 'm' : 'f'; const first = B.freshName(g, B.G.country, us); us.t.add(first); return { g, first, name: `${first} ${P(SUF[t.niche] || SUF.vlog)}`, subs }; };
const COLLAB_NO = [
  c => `${c.name} visualizou sua proposta e respondeu só "kkkk". Era um não.`,
  c => `O empresário ${B.gp(c, 'do', 'da')} ${c.name} pediu um "cachê de presença" do tamanho da sua conta bancária. Não rolou.`,
  c => `${c.name} disse que adoraria, "mas a agenda está cheia até ${B.G.year + 3}".`,
  c => `${c.name} aceitou na hora, marcou o dia e apareceu no canal de outra pessoa.`,
  c => `${c.name} pediu para ver o roteiro. Leu, agradeceu e disse que ia pensar com carinho. O carinho dura até hoje.`,
  c => `${c.name} topa, desde que seja no canal ${B.gp(c, 'dele', 'dela')}, com a ideia ${B.gp(c, 'dele', 'dela')} e sem você na capa. Não rolou.`,
  c => `${c.name} respondeu com um áudio de sete minutos. O “não” estava no sexto.`,
  c => `${c.name} pediu para adiar, depois para remarcar e depois para esquecer. Você só fez a primeira parte.`,
  c => `${c.name} disse que sim por educação e mandou o cachorro ficar doente. O cachorro posou para a foto.`
];
// quem já é famoso leva outro tipo de não
const COLLAB_NO_F = [
  c => `${c.name} disse que tem medo de dividir a tela com você e sumir no canto. Era um não.`,
  c => `O empresário ${B.gp(c, 'do', 'da')} ${c.name} exigiu que o nome dos dois tivesse o mesmo tamanho na capa. O seu tem mais letras. Não rolou.`,
  COLLAB_NO[2],
  c => `${c.name} mandou três advogados combinarem a data. Os advogados se deram bem e gravaram sem vocês.`,
  c => `${c.name} achou que era trote e desligou. Você ligou de novo. ${B.gp(c, 'Ele', 'Ela')} elogiou a imitação.`,
  c => `${c.name} aceitou, contou para a família e passou mal de nervoso no elevador. Ficou para outro ano.`,
  c => `${c.name} aceitou, desde que você não contasse que foi você quem chamou. Você contou aqui, então não rolou.`,
  c => `${c.name} respondeu que sonhava com isso desde criança, e a agenda ${B.gp(c, 'dele', 'dela')} respondeu que não.`
];
const COLLAB_T = ['24 horas trancados num quarto', 'Quem ri primeiro perde', 'Trocamos de canal por um dia', 'Provando comidas estranhas do mercado', 'Imitando a abertura um do outro', 'Respondendo perguntas sem mentir', 'Montando um guarda-roupa sem ler o manual', 'Um cozinha, o outro só pode dar ordem', 'Lendo os comentários do primeiro vídeo', 'Um dia inteiro sem falar a letra A', 'Adivinhe o preço da feira', 'Dois canais, um microfone', 'Ensinando nossas mães a editar', 'A gente tenta sair sem se despedir'];
TB.collab = async () => {
  const G = B.G, t = G.tube; if (!t) return null;
  if (B.used('tb_collab') >= 1) return { t: 'Uma collab por ano. Ninguém aguenta tanto "fala, galera" junto.', icon: '🤝' };
  const us = {}, cands = [B.randf(0.15, 0.5), B.randf(0.8, 1.6), B.randf(4, 12)].map(m => mkCreator(t, Math.round(Math.max(150 * (1 + m), t.subs * m) + B.rand(0, 300)), us));
  const i = await UI().modal({ icon: '🤝', title: 'Collab com quem?', text: B.freshPick('tb_cwho', ['Criador pequeno aceita fácil. Gigante quase nunca responde. Quando responde, muda o ano.', 'Você abriu a lista de contatos e a de sonhos. Um nome está nas duas.', 'Três canais, três tamanhos. O maior visualiza e pensa.', 'Está na época de dividir a tela com alguém. Falta escolher quem segura a câmera.', 'Você escreveu a proposta uma vez e só vai trocar o nome.']), choices: cands.map((c, k) => ({ t: `${c.name} · ${B.short(c.subs)} inscritos`, sub: ['Aceita fácil', 'Do seu tamanho', 'Difícil, mas vale ouro'][k] })).concat([{ t: 'Desistir' }]) });
  if (typeof i !== 'number' || i < 0 || i >= cands.length || !B.G.tube) return null;
  B.limit('tb_collab', 1);
  const c = cands[i];
  const p = B.clamp(0.3 + 0.45 * Math.min(1.5, (t.subs + 100) / c.subs) + (G.fame || 0) / 400 + (B.trait('carismatico') ? 0.1 : 0), 0.08, 0.95);
  if (!B.chance(p)) { B.stat('hap', -2); return { t: (B.astro(G) ? B.freshPick('tb_cnof', COLLAB_NO_F) : B.freshPick('tb_cno', COLLAB_NO))(c), icon: '📭', c: 'bad' }; }
  const q = TB.score('h', true);
  const g = sub(Math.pow(c.subs, 0.55) * B.randf(1, 5) * Math.pow(q / 60, 1.5) + B.rand(20, 300));
  t.collabs++; t.burnout = B.clamp(t.burnout + 3); B.stat('hap', 3);
  let txt = `Collab com ${c.name}! Vocês gravaram "${B.freshPick('tb_collab', COLLAB_T)}" e você ganhou ${ins(g)}.`;
  if (B.chance(0.3)) {
    const f = B.newNpc({ rel: 'amigo', g: c.g, first: c.first, age: B.clamp(B.age() + (B.age() < 18 ? B.rand(-1, 1) : B.rand(-4, 6)), B.age() < 18 ? 12 : 18, 95), bond: B.rand(55, 75) });
    f.job = 'BoboTuber';
    txt += ` Vocês viraram ${B.me().g === 'f' && c.g === 'f' ? 'amigas' : 'amigos'} de verdade, e ${B.gp(c, 'ele', 'ela')} agora está na sua lista de pessoas.`;
  } else if (B.chance(0.12)) { t.rival = { name: c.name, g: c.g }; txt += ' Mas rolou um climão nos bastidores... isso ainda vai dar treta.'; }
  return withPlaque({ t: txt, icon: '🤝', c: 'good' });
};

const PUBLIS = [
  { n: () => 'um chá detox de casca de abacaxi que "seca 10 kg em 3 dias"', shady: 1 },
  { n: () => 'uma pulseira magnética que "alinha os chakras do Wi-Fi"', shady: 1 },
  { n: () => 'a criptomoeda BoboCoin ("sobe 1000%, confia")', shady: 1 },
  { n: () => 'o curso "Fique Rico Vendendo Curso"', shady: 1 },
  { n: () => 'um joguinho de aposta com um tigrinho muito suspeito', shady: 2 },
  { n: () => 'um shampoo que promete cabelo até o joelho em uma semana', shady: 1 },
  { n: () => `um tênis que "deixa você 5 cm mais alt${B.o()} e mais confiante"`, shady: 1 },
  { n: () => 'uma cadeira gamer que promete salvar sua coluna', shady: 0 },
  { n: () => 'um app de idiomas que manda notificações passivo-agressivas', shady: 0 },
  { n: () => 'um café "artesanal" (é o de sempre, com rótulo bonito)', shady: 0 },
  { n: () => 'uma loja de óculos que entrega em 2 dias (às vezes 2 meses)', shady: 0 },
  { n: () => 'um colchão que chega dentro de uma caixa de sapato', shady: 0 },
  { n: () => 'uma marca de meia que vem com três pés, por segurança', shady: 0 },
  { n: () => 'um travesseiro que "conversa com o seu sono"', shady: 1 },
  { n: () => 'um aplicativo que descobre o seu bicho interior por uma mensalidade', shady: 1 },
  { n: () => 'uma vassoura elétrica que reconhece o dono', shady: 0 }
];
const COMPANIES = [['a', 'Bobo Express'], ['a', 'NutriBobo'], ['o', 'Grupo Rico Fácil'], ['a', 'BoboTech'], ['a', 'Loja do Seu Bobo']];
const BACKLASH = ['vendeu a alma por um cachê', 'meu tio comprou e está no segundo boleto', 'unfollow, decepção', 'achei que você era diferente', 'eu acreditava até no seu cabelo', 'pelo menos lê o rótulo antes', 'minha avó comprou três por sua causa'];
TB.publi = async () => {
  const G = B.G, t = G.tube; if (!t) return null;
  if (t.subs < PUBLI_MIN) return { t: 'Nenhuma marca te notou ainda. Nem a padaria da esquina.', icon: '🙈' };
  if (B.used('tb_publi') >= 1) return { t: 'Uma publi por ano. Seus inscritos já estão desconfiados.', icon: '🤨' };
  const pr = B.freshPick('tb_publ', PUBLIS), co = B.freshPick('tb_emp', COMPANIES), nm = pr.n();
  const fee = B.price(Math.round(t.subs * B.randf(0.02, 0.05) + 800));
  const i = await UI().modal({ icon: '💸', title: 'Proposta de publi', text: `${B.cap(co[0])} ${co[1]} quer que você divulgue ${nm}. Cachê: ${B.fmt(fee)}.`, choices: [{ t: 'Aceitar e gravar a publi', sub: pr.shady ? 'Dinheiro fácil...' : 'Parece honesto' }, { t: 'Recusar' }] });
  if (!B.G.tube) return null;
  if (i !== 0) {
    if (!pr.shady) return null;
    B.limit('tb_publi', 1); B.stat('karma', 2);
    return { t: B.freshPick('tb_pubno', ['Você recusou a publi duvidosa. Ninguém vai saber, e a marca vai achar outro em dez minutos.', 'Você disse não. Eles dobraram a oferta e você leu o e-mail duas vezes antes de apagar.', 'Você recusou e pediu para não mandarem amostra. Mandaram. Está fechada em cima do armário.']), icon: '😇', c: 'good' };
  }
  B.limit('tb_publi', 1);
  B.earn(fee); t.earnings += fee; t.publis = (t.publis || 0) + 1;
  if (!pr.shady) { const g = sub(t.subs * B.randf(0, 0.01)); return { t: `${B.age() < 18 ? `Leram o contrato em casa, assinaram por você e você fez a publi: ${B.fmt(fee)}` : `Você fez a publi e embolsou ${B.fmt(fee)}`}. Até que o produto era bom.${g > 0 ? ` (${ins(g)})` : ''}`, icon: '💸', c: 'good' }; }
  B.stat('karma', -B.rand(4, 8) * pr.shady);
  if (B.chance(pr.shady > 1 ? 0.55 : 0.35)) {
    const l = sub(-t.subs * B.randf(0.03, 0.1));
    if (B.chance(0.4)) t.cancel = Math.min(3, (t.cancel || 0) + 1);
    return { t: `Você embolsou ${B.fmt(fee)}, mas os inscritos caíram em cima: "${B.freshPick('tb_back', BACKLASH)}". ${ins(l)}.`, icon: '🫣', c: 'bad' };
  }
  return { t: B.freshPick('tb_pubok', [`Você divulgou ${nm} com a cara mais séria do mundo e embolsou ${B.fmt(fee)}. Por enquanto, ninguém reclamou.`, `Você leu o texto sobre ${nm} em um fôlego só, para acabar logo. Caíram ${B.fmt(fee)}, em três parcelas.`, `Foram onze tentativas até falar de ${nm} sem rir. Valeram ${B.fmt(fee)}.`]), icon: '💸' };
};

const PRODS = [
  { k: 'curso', icon: '🎓', n: N => `Curso "${N.n} do Zero ao Milhão"`, cost: 3000, flop: 0.25, ok: 'Seu curso vendeu como pão quente. Metade dos alunos assistiu só à primeira aula, como manda a tradição.', bad: 'O curso tinha 40 horas de você dizendo "e aí, pessoal".', mem: 'um curso online' },
  { k: 'merch', icon: '👕', n: () => 'Moletom com seu bordão', cost: 12000, flop: 0.2, ok: 'O moletom esgotou em 2 horas! Você viu um desconhecido usando no ônibus e quase chorou.', bad: 'Os moletons encalharam. Sua família vai ganhar presente de Natal pelos próximos 10 anos.', mem: 'uma linha de merch' },
  { k: 'livro', icon: '📚', n: () => 'Livro "Como Cheguei Aqui" (com ghostwriter)', cost: 2000, flop: 0.25, sk: 'escrita', ok: 'Seu livro entrou na lista dos mais vendidos. Você leu o livro pela primeira vez na sessão de autógrafos.', bad: 'O livro foi parar na promoção de R$ 5 do supermercado, do lado das pilhas.', mem: 'um livro' }
];
TB.product = async () => {
  const G = B.G, t = G.tube; if (!t) return null;
  if (t.subs < PROD_MIN) return { t: `Com ${B.short(t.subs)} inscritos, seu curso venderia pra sua família e olhe lá.`, icon: '🛍️' };
  if (B.used('tb_prod') >= 1) return { t: 'Um lançamento por ano. Fã não é caixa eletrônico.', icon: '🏧' };
  const ok = PRODS.filter(x => !t.prod[x.k] || G.year - t.prod[x.k] >= 5);
  if (!ok.length) return { t: 'Você já lançou tudo que dava. Espere os fãs esquecerem o último lançamento.', icon: '⏳' };
  const N = niche(t);
  const i = await UI().modal({ icon: '🛍️', title: 'Lançar o quê?', text: 'Fã é pra essas coisas.', choices: ok.map(x => ({ t: `${x.icon} ${x.n(N)}`, sub: `Custo inicial: ${B.fmt(B.price(x.cost))}` })).concat([{ t: 'Desistir' }]) });
  if (typeof i !== 'number' || i < 0 || i >= ok.length || !B.G.tube) return null;
  const x = ok[i], cost = B.price(x.cost);
  if (!B.pay(cost)) return { t: `Você precisa de ${B.fmt(cost)} pra tirar isso do papel.`, icon: '💸' };
  B.limit('tb_prod', 1); t.prod[x.k] = G.year;
  const q = TB.score('h') + (x.sk ? B.skill(x.sk) / 5 : 0);
  const fb = fanBase();
  if (B.chance(x.flop * (q > 70 ? 0.6 : 1) * (fb > 1e6 ? 0.5 : 1))) { B.stat('hap', -6); if (fb + t.subs > 2e5) { const n = Math.round((fb + t.subs) * B.randf(0.0002, 0.001)); return { t: `Fracasso: vendeu só ${B.num(n)} unidades, um vexame para quem tem o seu tamanho. ${x.bad}`, icon: '📉', c: 'bad' }; } const n = B.rand(3, 30); return { t: `Fracasso: vendeu ${n} unidades, metade para a sua própria família. ${x.bad}`, icon: '📉', c: 'bad' }; }
  const rev = B.price(Math.round(Math.pow(t.subs + fb, 0.85) * B.randf(0.25, 1.0) * (0.6 + q / 100)));
  B.earn(rev); t.earnings += rev; B.stat('hap', 6); B.fame(1);
  if (rev >= B.price(100000)) B.memory(`Lançou ${x.mem} e faturou alto`, x.icon);
  return { t: `${x.ok} Faturamento: ${B.fmt(rev)}.`, icon: x.icon, c: 'good' };
};

TB.respond = async () => {
  const G = B.G, t = G.tube; if (!t || !t.cancel) return null;
  if (B.used('tb_resp') >= 1) return { t: 'Você já se posicionou este ano. Agora é esperar a poeira baixar.', icon: '⏳' };
  const lvl = ['', 'Por enquanto é só uma faísca.', 'A treta está pegando fogo.', 'Virou incêndio florestal.'][Math.min(3, t.cancel)];
  const i = await UI().modal({ icon: '🔥', title: 'A internet quer uma resposta', text: `Seu nome está nos assuntos do momento, e não é por um bom motivo. ${lvl}`, choices: [{ t: 'Vídeo de desculpas', sub: 'Moletom cinza, fundo branco, lágrima' }, { t: 'Contra-atacar os haters' }, { t: 'Fazer piada da situação' }, { t: 'Sumir por um tempo' }, { t: 'Deixar pra depois' }] });
  if (typeof i !== 'number' || i < 0 || i > 3 || !B.G.tube) return null;
  B.limit('tb_resp', 1);
  if (i === 0) {
    if (B.chance(0.5 + (B.trait('carismatico') ? 0.15 : 0) + B.skill('atuacao') / 300 - (t.cancel - 1) * 0.1)) {
      t.cancel = 0; const l = sub(-t.subs * B.randf(0, 0.02)); B.stat('hap', 3);
      return { t: `Funcionou. Uns acharam sincero, outros acharam "roteirizado", mas a poeira baixou. ${ins(l)}.`, icon: '🙏', c: 'good' };
    }
    const l = sub(-t.subs * B.randf(0.03, 0.08)); B.stat('hap', -6);
    return { t: `Todo mundo reparou na cebola fora do quadro. A polêmica ganhou uma segunda temporada. ${ins(l)}.`, icon: '🧅', c: 'bad' };
  }
  if (i === 1) {
    if (B.chance(0.35)) { t.cancel = 0; const g = sub(t.subs * B.randf(0.03, 0.08)); B.stat('hap', 6); return { t: `Você rebateu tudo com prints e ironia. Virou debate nacional — e você saiu por cima. ${ins(g)}.`, icon: '🥊', c: 'good' }; }
    t.cancel = Math.min(3, t.cancel + 1); const l = sub(-t.subs * B.randf(0.06, 0.12)); B.stat('hap', -10); B.incFlag('canceled');
    return { t: `Você brigou com a internet inteira. A internet ganhou: cancelad${B.o()} com sucesso. ${ins(l)}.`, icon: '💀', c: 'bad big' };
  }
  if (i === 2) {
    if (B.chance(0.4 + (t.niche === 'humor' ? 0.15 : 0) + (B.trait('carismatico') ? 0.1 : 0))) { t.cancel = 0; const g = sub(t.subs * B.randf(0.02, 0.05)); B.stat('hap', 5); return { t: `Você fez um vídeo rindo de si mesm${B.o()} e virou o assunto mais leve da semana. Ninguém cancela quem se zoa primeiro. ${ins(g)}.`, icon: '🤡', c: 'good' }; }
    t.cancel = Math.min(3, t.cancel + 1); const l = sub(-t.subs * B.randf(0.03, 0.07)); B.stat('hap', -5);
    return { t: `A piada não caiu bem. "Nem pra pedir desculpas direito", disseram. ${ins(l)}.`, icon: '😬', c: 'bad' };
  }
  t.cancel = Math.max(0, t.cancel - 1); t.burnout = B.clamp(t.burnout - 20); const l = sub(-t.subs * B.randf(0.03, 0.06)); B.stat('hap', 3);
  return { t: `Você sumiu, foi tocar grama e deixou a internet esfriar. Ela esfria — mas leva uns inscritos junto${l ? ` (${sgn(l)})` : ""}.`, icon: '🌱' };
};

const VAC = [
  'Você desligou o celular por 30 dias e descobriu que o mundo continua girando sem você postar.',
  'Você foi pra praia e não filmou nada. Seus dedos tremiam de vontade de fazer um vlog.',
  'Você passou as férias dormindo. Melhor conteúdo que você já produziu.',
  'Você foi pro sítio de um amigo, sem sinal. Voltou outra pessoa (com picada de mosquito).',
  'Você passou duas semanas numa cidade onde ninguém tem canal. Perguntaram o que você fazia, e você disse que conversava.',
  'Você montou um quebra-cabeça de duas mil peças. Faltou uma. Você não contou para ninguém.',
  'Você passou as férias aprendendo a nadar de costas. Olhando para cima não dá para ver o contador.',
  'Você dormiu numa rede por nove dias. No décimo, a rede pediu folga.',
  'Você visitou uma tia que não tem televisão. Ela te mostrou os canteiros, um por um, sem pular o começo.',
  'Você alugou uma casa sem tomada perto da cama. No terceiro dia, leu um livro. No quarto, outro.',
  'Você viajou de ônibus e ninguém te reconheceu. Na volta, reconheceram, e era para perguntar se o banco estava vago.',
  'Você pescou uma semana inteira. O maior peixe escapou, e não há vídeo que prove.',
  'Você arrumou a despensa por ordem de validade. Ninguém assistiu. Ficou ótimo.',
  'Você passou as férias dizendo “isso dava um vídeo” e guardando o celular no bolso. Deu quarenta e um vídeos que não existem.'
];
TB.vacation = () => {
  const t = B.G.tube; if (!t) return null;
  if (!B.limit('tb_ferias', 1)) return { t: 'Você já tirou férias do canal este ano.', icon: '📅' };
  t.burnout = B.clamp(t.burnout - B.rand(35, 55));
  const l = Math.round(t.subs * B.randf(0.005, 0.025)); t.subs = Math.max(0, t.subs - l);
  B.stat('hap', B.rand(5, 10)); B.stat('hea', B.rand(1, 3));
  return { t: `${B.freshPick('tb_vac', VAC)} Energia criativa recarregada${l > 0 ? `; o algoritmo sentiu sua falta (-${B.short(l)} inscritos)` : ''}.`, icon: '🏝️', c: 'good' };
};

TB.buy = k => {
  const t = B.G.tube; if (!t) return null;
  const g = GEAR.find(x => x.k === k); if (!g) return null;
  const lv = t.gear[k] || 0, nx = g.tiers[lv + 1]; if (!nx) return null;
  const cost = B.price(nx[1]);
  if (!B.pay(cost)) return { t: `Você precisa de ${B.fmt(cost)} pra comprar isso: ${nx[0].toLowerCase()}.`, icon: '💸' };
  t.gear[k] = lv + 1; TB.calcQ(t);
  return { t: `Você comprou: ${nx[0].toLowerCase()}! ${g.joke[lv]} Qualidade de produção: ${t.quality}%.`, icon: g.icon, c: 'good' };
};
TB.toggleEditor = () => {
  const t = B.G.tube; if (!t) return null;
  if (t.editor) { t.editor = false; return { t: 'Você dispensou o editor. Voltou a editar de madrugada, chorando no Ctrl+Z.', icon: '✂️', keep: true }; }
  const cost = B.price(EDITOR_COST);
  if (!B.pay(cost)) return { t: `Um editor custa ${B.fmt(cost)} por ano. Seu saldo discorda.`, icon: '💸' };
  t.editor = true;
  return { t: `Você contratou um editor por ${B.fmt(cost)}/ano. Agora alguém corta seus "ééé" e você dorme mais.`, icon: '✂️', c: 'good' };
};

const JAIL_COMMENTS = [
  () => 'Cadê vídeo novo???',
  () => `Alguém sabe se ${B.g('ele', 'ela')} tá bem?`,
  () => 'Vim pela notícia no jornal 👀',
  () => 'Tô inscrito desde o começo, vou esperar!',
  () => 'Faz um vlog da cela!',
  () => 'Isso é collab com a polícia?',
  () => 'O canal tá sem graça sem você.',
  () => 'Saudade do bordão.'
];
TB.jailMsg = () => {
  const G = B.G, t = G.tube; if (!t) return null;
  if (!B.limit('tb_jail', 1)) return { t: 'Seu advogado disse que é um recado por ano. E que ele não é seu editor.', icon: '📨' };
  t.msgY = G.year; B.stat('hap', 3);
  return { t: `Seu advogado leu seu recado num vídeo de 40 segundos: "${P(['Logo eu volto, galera.', 'Não esqueçam de ativar o sininho.', 'Aqui dentro a internet é péssima.', 'Foi tudo um mal-entendido (é o que todos dizem).'])}" Os fãs choraram nos comentários e seguraram as pontas.`, icon: '📨', c: 'good' };
};

// ================= TELAS =================
TB.viewNew = () => {
  const G = B.G, items = [];
  items.push({ note: `Escolha um nicho. Suas habilidades, aparência, inteligência, fama, equipamento e sorte influenciam cada vídeo. Monetização a partir de ${B.num(MON_MIN)} inscritos.` });
  if (G.flags.tb_down) items.push({ note: `⚠️ Seu antigo canal "${B.esc(G.flags.tb_down)}" foi derrubado. Desta vez, cuidado com as músicas de fundo.` });
  const heir = G.flags.tb_heir;
  if (heir && heir.name) items.push({ icon: '🌳', t: `Assumir o canal "${heir.name}"`, s: `O canal da família · ${B.short(heir.subs || 0)} inscritos (nem todos vão ficar)`, hot: true, fn: () => act(() => TB.create(heir.niche, 'heir')) });
  const kc = G.flags.k_canal;
  if (kc && NICHES.some(n => n.k === kc)) items.push({ icon: '📼', t: `Retomar seu canalzinho de ${nicheOf(kc).n.toLowerCase()}`, s: 'Aquele que você abriu quando era mais nov' + B.o(), hot: true, fn: () => act(() => TB.create(kc, 'kid')) });
  items.push({ h: 'Qual vai ser o seu nicho?' });
  items.push({ tiles: NICHES.map(n => ({ icon: n.icon, t: n.n, s: n.d, fn: () => act(() => TB.create(n.k)) })) });
  return { title: 'BoboTube', items };
};
TB.viewJail = () => {
  const G = B.G, t = G.tube; if (!t) return null;
  return {
    title: 'BoboTube (parado)',
    top: `<div class="prof"><div class="pa" style="font-size:50px">📵</div><div><h4>${B.esc(t.name)}</h4><p>${B.short(t.subs)} inscritos esperando</p><p>Último vídeo: há uma eternidade</p></div></div>`,
    items: [
      { note: `Canal parado: você está pres${B.o()}. Os inscritos vão sumindo aos poucos.` },
      { h: 'Comentários recentes' },
      ...B.shuffle(JAIL_COMMENTS).slice(0, 3).map(f => ({ icon: '💬', t: f() })),
      { icon: '📨', t: 'Mandar um recado aos fãs', s: 'Pelo advogado · 1 por ano · segura os inscritos', fn: () => act(TB.jailMsg) }
    ]
  };
};
TB.viewGear = () => {
  const t = B.G.tube; if (!t) return null;
  fix(t);
  return {
    title: 'Equipamento',
    items: [
      { note: 'Equipamento melhor, vídeos melhores. Mas nenhuma câmera salva um roteiro ruim.' },
      ...GEAR.map(g => { const lv = t.gear[g.k] || 0, cur = g.tiers[lv], nx = g.tiers[lv + 1]; return { icon: g.icon, t: cur[0], s: nx ? `${g.n} · próximo: ${nx[0]}` : `${g.n} · topo de linha!`, r: nx ? B.fmt(B.price(nx[1])) : '✅', dis: !nx, fn: nx ? () => act(() => TB.buy(g.k)) : null }; }),
      { h: 'Equipe' },
      { icon: '✂️', t: t.editor ? 'Dispensar o editor' : 'Contratar um editor', s: `${B.fmt(B.price(EDITOR_COST))}/ano · menos cansaço, vídeos melhores`, fn: () => act(TB.toggleEditor) }
    ]
  };
};
TB.view = () => {
  const G = B.G, t = G.tube;
  if (G.me.age < 12) return { title: 'BoboTube', items: [{ empty: 'O BoboTube é a partir de 12 anos. Por enquanto, assista desenho.' }] };
  if (!t) return TB.viewNew();
  if (G.prison) return TB.viewJail();
  fix(t);
  const N = niche(t), used = B.used('tb_vid'), en = 100 - t.burnout;
  const pl = PLAQ.map((p, i) => `<span class="${i < t.plaque ? 'on' : ''}" title="${p.n}">${p.icon}</span>`).join('');
  const top = `<div class="prof"><div class="pa" style="font-size:50px">${N.icon}</div><div><h4>${B.esc(t.name)}</h4><p>${B.short(t.subs)} inscritos · ${B.short(t.views)} views</p><p>${t.monetized ? 'Ganhos no último ano: ' + B.fmt(t.lastEarn) : 'Monetização a partir de ' + B.num(MON_MIN) + ' inscritos'}</p><div class="tb-pl">${pl}</div></div></div>`;
  const items = [];
  if (t.cancel > 0) items.push({ icon: '🔥', t: 'Responder à polêmica', s: 'A internet está esperando seu posicionamento', hot: true, fn: () => act(TB.respond) });
  if (t.subs < 1e6 && agendaFull()) items.push({ note: '🗓️ Agenda lotada: o canal não passa de 1 mi de inscritos enquanto você tiver outras duas carreiras de tempo integral.' });
  items.push({ h: 'Este ano', r: `${used}/${VID_MAX} vídeos` });
  items.push({ icon: '🎬', t: 'Gravar vídeo', s: `${N.n} · você escolhe o título`, dis: used >= VID_MAX, fn: () => act(TB.video) });
  items.push({ icon: '🔴', t: 'Fazer live', s: 'Doações e vergonha ao vivo', fn: () => act(TB.live) });
  items.push({ icon: '🤝', t: 'Collab com outro criador', s: 'Uma por ano', fn: () => act(TB.collab) });
  items.push({ icon: '💸', t: 'Fechar publi', s: t.subs < PUBLI_MIN ? `A partir de ${B.short(PUBLI_MIN)} inscritos` : 'Dinheiro fácil, consciência difícil', dis: t.subs < PUBLI_MIN, fn: () => act(TB.publi) });
  items.push({ icon: '🛍️', t: 'Lançar curso, merch ou livro', s: t.subs < PROD_MIN ? `A partir de ${B.short(PROD_MIN)} inscritos` : 'Hora de monetizar os fãs', dis: t.subs < PROD_MIN, fn: () => act(TB.product) });
  items.push({ icon: '🏝️', t: 'Tirar férias do canal', s: t.burnout >= 60 ? 'Você está precisando!' : 'Descansar a cabeça', fn: () => act(TB.vacation) });
  items.push({ h: 'Canal' });
  items.push({ icon: '🔋', t: 'Energia criativa', s: en < 40 ? 'Cuidado com o burnout' : 'Vídeos cansam; férias recarregam', meter: { v: en }, r: en + '%' });
  items.push({ icon: '🛠️', t: 'Equipamento', s: `Qualidade de produção ${t.quality}%${t.editor ? ' · com editor' : ''}`, go: true, fn: () => UI().push(TB.viewGear) });
  if (t.strikes) items.push({ icon: '⚠️', t: `Strikes: ${t.strikes}/3`, s: 'No terceiro, o canal cai. Expiram com o tempo.' });
  if (t.best) items.push({ icon: '🏆', t: 'Vídeo mais visto', s: t.best.t, r: B.short(t.best.v) });
  items.push({ icon: '✏️', t: 'Renomear canal', fn: () => act(async () => {
    const n = await UI().ask('Renomear canal', 'Novo nome do canal:', t.name, { icon: '✏️', max: 28 });
    if (!n || !B.G.tube) return null;
    t.name = String(n).replace(/[<>]/g, '').trim().slice(0, 28) || t.name;
    return { t: `Agora seu canal se chama "${t.name}". Metade dos inscritos achou que era golpe.`, icon: '✏️', keep: true };
  }) });
  items.push({ icon: '🗑️', t: 'Encerrar o canal', fn: () => act(async () => {
    if (!await UI().confirm('Encerrar o canal?', `Apagar "${t.name}" e seus ${B.short(t.subs)} inscritos? Não tem volta.`, 'Encerrar', 'Cancelar', '🗑️')) return null;
    if (!B.G.tube) return null;
    B.memory(`Encerrou o canal "${t.name}"`, '📴');
    G.tube = null; TB.status(G);
    return { t: `Você postou o vídeo "Obrigad${B.o()} por tudo, é hora de parar" e apagou o canal. Foi o seu vídeo mais assistido.`, icon: '📴', keep: true };
  }) });
  return { title: 'BoboTube', top, items };
};

// ================= MENUS =================
B.addMenu('career', {
  id: 'tube', order: 30, min: 12,
  item: G => {
    const t = G.tube;
    return [{ h: 'Internet' }, {
      icon: '📹', t: t ? `BoboTube · ${B.short(t.subs)} inscritos` : 'BoboTube',
      s: t ? `${niche(t).n}${t.plaque ? ' · ' + PLAQ[t.plaque - 1].icon + ' ' + PLAQ[t.plaque - 1].n : ''}${t.monetized ? ' · monetizado' : ''}` : `Vire ${B.g('criador', 'criadora')} de conteúdo`,
      go: true, hot: !t && !!(G.flags.tb_heir || G.flags.k_canal), fn: () => UI().push(TB.view)
    }];
  }
});
B.addMenu('career', {
  id: 'tube_jail', order: 30, prison: 'only', cond: G => !!G.tube,
  item: G => ({ icon: '📵', t: 'Seu canal no BoboTube (parado)', s: `${B.short(G.tube.subs)} inscritos esperando`, go: true, fn: () => UI().push(TB.viewJail) })
});
B.addMenu('social', {
  id: 'tube', order: 60, min: 12, cond: G => !!G.social,
  item: G => ({ icon: '📹', t: G.tube ? 'Seu canal no BoboTube' : 'Abrir um canal no BoboTube', s: G.tube ? `${B.short(G.tube.subs)} inscritos` : 'Vídeos longos, fama longa', go: true, fn: () => UI().push(TB.view) })
});
const FEAT = ['mae', 'pai', 'avo', 'irmao', 'filho', 'neto', 'conjuge', 'namorado', 'noivo', 'melhoramigo', 'amigo', 'pet'];
B.addMenu('person', {
  id: 'tube_feat', order: 80, min: 12,
  cond: (G, p) => !!G.tube && !!p && p.alive && FEAT.includes(p.rel) && (p.rel === 'pet' || p.age >= 3),
  item: (G, p) => ({ icon: '📹', t: `Gravar vídeo com ${p.rel === 'pet' ? B.first(p) : B.gp(p, 'ele', 'ela')}`, s: `Conta como vídeo do canal (${B.used('tb_vid')}/${VID_MAX} este ano)`, fn: () => act(() => TB.featVideo(p)) })
});

// ================= CICLO ANUAL =================
const PRISON_LOG = [
  () => `Seu canal está parado. Nos comentários: "${P(['Cadê vídeo novo?', 'Tá vivo?', 'Volta logo!', 'Sumiu igual o sinal do wi-fi.'])}" — e alguém respondeu: "tá pres${B.o()}, gente".`,
  () => `Os inscritos criaram a hashtag #Libera${B.me().first}. Ficou em alta por 40 minutos.`,
  () => 'Um canal de fofoca fez um vídeo de 50 minutos sobre a sua prisão. Teve mais views que qualquer vídeo seu.',
  () => 'Seu último vídeo virou ponto de encontro dos fãs: "quem tá esperando a soltura dá like".',
  () => `Sem vídeo novo há meses, o algoritmo te esqueceu e te trocou por um gato tocando teclado.`
];
B.on('year', G => {
  const t = G.tube; if (!t || G.dead) return;
  fix(t);
  if (t.subs > 4e8) t.subs = 4e8;
  const s0y = t.subs;
  const yv = t.yv || 0; t.yv = 0;
  if (G.prison) {
    const loss = Math.round(t.subs * B.randf(0.05, 0.14) * (t.msgY === G.year - 1 ? 0.4 : 1));
    t.subs = Math.max(0, t.subs - loss); t.burnout = 0;
    const v = Math.round(TB.adRev(t, 0) * 0.5); t.lastEarn = v;
    if (v > 0) { B.earn(v); t.earnings += v; }
    if (t.subs >= 50 && B.chance(0.6)) B.log(P(PRISON_LOG)());
    TB.status(G);
    return;
  }
  // crescimento orgânico (ou esquecimento)
  if (yv === 0) {
    const l = Math.round(t.subs * B.randf(0.03, 0.09)); t.subs -= l;
    if (l >= 100 && B.chance(0.5) && ((t.qn = (t.qn || 0) + 1) <= 3 || G.year - (t.ql || 0) >= 6)) { t.ql = G.year; B.log(`Sem vídeos novos, seu canal perdeu ${B.short(l)} inscritos. ${B.freshPick('tb_parado', ['A senha está anotada num caderno. O caderno está em alguma mudança.', 'O canal fez aniversário e soprou a vela sozinho.', 'Num vídeo antigo apareceu um comentário: “alguém aqui ainda?”. Tinha três respostas.', 'O BoboTube sugeriu a você um curso de como voltar ao BoboTube.', 'Os comentários perguntam se você morreu.', 'O algoritmo te colocou na geladeira.', 'Seu último vídeo virou "vídeo antigo".', 'Um fã fez um vídeo chamado “o que aconteceu?”. Teve mais visualizações que os seus.', 'O último comentário é de um senhor perguntando se ali é a loja de colchões.', 'O microfone virou cabide de fone.', 'Você abriu o aplicativo, viu o número e fechou com cuidado, para não acordar ninguém.', 'O canal do vizinho, que só filma a calçada, passou o seu.'])}`); }
  } else {
    t.subs = Math.max(0, t.subs + Math.round(Math.pow(t.subs + 100, 0.6) * B.randf(-0.5, 2) * (yv / 3) * ((t.lastQ || 40) / 60)));
  }
  t.views += Math.round(t.subs * B.randf(1, 4) * (0.5 + 0.2 * yv));
  // monetização
  if (!t.monetized && t.subs >= MON_MIN && t.strikes < 3) {
    t.monetized = true;
    B.log(`💰 Seu canal foi MONETIZADO! ${B.freshPick('tu_mon', ['Agora cada visualização vale uns centavos de centavo.', 'A primeira tarde rendeu meia bala.', 'No primeiro anúncio, você viu o próprio vídeo até o fim, para ajudar.', 'Pelas suas contas, onze mil visualizações dão um pão na chapa.', 'O primeiro anunciante vende ração de peixe. O seu canal não tem peixe.', 'Você atualizou a página de ganhos quarenta vezes. Subiu um centavo, e você comemorou o centavo.'])}${G.me.age < 18 ? ' (A conta ficou no nome de um adulto responsável, claro.)' : ''}`, 'good');
    B.memory('Canal monetizado no BoboTube', '💰');
  }
  if (t.monetized) {
    const v = TB.adRev(t, yv); t.lastEarn = v;
    if (v > 0) {
      B.earn(v); t.earnings += v; // anúncios: renda tributável
      // notícia no primeiro ano e quando muda muito; no resto, linha de cor (como as publis em fame.js)
      const real = v / (G.cpi || 1), novo = !t.adLog || real > t.adLog * 2 || real < t.adLog / 3, c = v >= B.price(5000) ? 'good' : '';
      const x = () => (c ? B.freshPick('tb_ads', [`📹 O BoboTube te pagou ${B.fmt(v)} em anúncios este ano.`, `📹 ${B.fmt(v)} em anúncios do BoboTube. O que mais passa antes dos seus vídeos é o de um colchão.`, `📹 Entraram ${B.fmt(v)} de anúncios do canal. Ninguém gosta de anúncio até ver esse número.`, `📹 O canal rendeu ${B.fmt(v)} em anúncios. A maior parte veio de um vídeo que você gravou sem vontade.`, `📹 ${B.fmt(v)} de anúncios no ano. Um deles era de um curso para ganhar dinheiro com vídeos.`, `📹 O BoboTube depositou ${B.fmt(v)} de anúncios. Uma parte veio de alguém que dormiu com o seu canal ligado.`, `📹 Anúncios do canal: ${B.fmt(v)} este ano. Você assistiu a um até o fim, em solidariedade.`]) : v >= B.price(400) ? B.freshPick('tb_adm', [`📹 Seus anúncios renderam ${B.fmt(v)}. Já paga a internet e a conta de luz da ring light.`, `📹 ${B.fmt(v)} de anúncios. Deu para trocar o microfone que apitava.`, `📹 O canal rendeu ${B.fmt(v)} este ano. Você gastou metade num fundo falso com estante de livros falsos.`, `📹 Entraram ${B.fmt(v)} de anúncios. Você mostrou o extrato para quem dizia que aquilo não era trabalho.`]) : B.freshPick('tb_adp', [`📹 Seus anúncios renderam ${B.fmt(v)}. Dá pra um pastel e um caldo de cana.`, `📹 ${B.fmt(v)} de anúncios no ano. O pagamento mínimo é maior que isso, então por enquanto é um número.`, `📹 Os anúncios do canal deram ${B.fmt(v)}. Você emoldurou o comprovante, e a moldura custou mais.`]));
      if (novo) { t.adLog = Math.max(1, Math.round(real)); B.log(x(), c); } else B.cor({ k: 'anuncio', p: 1, fn: () => ({ t: x(), c }) });
    }
  }
  // editor
  if (t.editor) {
    const c = B.price(EDITOR_COST);
    if (G.money < c) { t.editor = false; B.log('Seu editor pediu as contas: "sem Pix, sem corte".', 'bad'); }
    else B.money(-c);
  }
  // cansaço
  if (t.burnout >= 85 && B.chance(0.3)) B.disease('burnout');
  t.burnout = B.clamp(t.burnout - (yv <= 1 ? 25 : 12));
  // polêmica esfria aos poucos
  if (t.cancel > 0) {
    const l = Math.round(t.subs * B.randf(0.02, 0.05) * t.cancel); t.subs = Math.max(0, t.subs - l); t.cancel--;
    if (l > 0) B.log(t.cancel ? B.freshPick('tb_pola', [`A polêmica ainda rende: você perdeu ${B.short(l)} inscritos. Tem gente guardando print.`, `A polêmica do canal continua: menos ${B.short(l)} inscritos. Saiu um vídeo de duas horas explicando o caso, com gráfico.`, `Menos ${B.short(l)} inscritos: a polêmica voltou porque alguém achou um vídeo seu de anos atrás com a mesma camiseta.`, `A polêmica entrou em segunda temporada. Você perdeu ${B.short(l)} inscritos e ganhou um apelido.`, `Foram embora ${B.short(l)} inscritos, a maioria avisando que estava indo embora.`]) : B.freshPick('tb_polf', [`A polêmica ainda rende: você perdeu ${B.short(l)} inscritos. Finalmente, a internet achou outra pessoa pra cancelar.`, `A polêmica do canal levou mais ${B.short(l)} inscritos e acabou numa terça, sem cerimônia. Na quarta, o assunto era um pudim.`, `Mais ${B.short(l)} inscritos foram embora por causa da polêmica. Quem ficou já não lembra o que foi, mas lembra que era sério.`, `A polêmica terminou com menos ${B.short(l)} inscritos e um pedido de desculpas de alguém que não tinha nada com isso.`, `Saíram os últimos ${B.short(l)} inscritos por causa da polêmica. Um deles esqueceu de sair e continua comentando.`, `A polêmica custou mais ${B.short(l)} inscritos. O vídeo de duas horas sobre o caso ganhou uma errata de três.`]), 'bad');
  }
  // strikes expiram
  if (t.strikes > 0 && G.year - (t.strikeY || 0) >= 3) { t.strikes--; t.strikeY = G.year; B.log('Um strike antigo do seu canal expirou. Ficha (quase) limpa no BoboTube.', 'good'); }
  t.subs = Math.max(0, Math.round(t.subs)); agendaCap(t, s0y); t.peak = Math.max(t.peak || 0, t.subs);
  // fama e Bobogram
  const ft = TB.fameT(t.subs);
  if ((G.fame || 0) < ft) B.fame(Math.min(5, ft - (G.fame || 0)));
  if (G.social && t.subs >= 1000) B.followers(Math.round(t.subs * B.randf(0.01, 0.03)));
  // placas conquistadas sem estar com a tela aberta
  const pl = TB.plaqueCheck();
  if (pl) {
    const ok = B.softPop({ icon: '📦', title: 'Encomenda do BoboTube!', text: 'Chegou uma caixa enorme com o logo do BoboTube na sua porta. O porteiro está mais ansioso que você.', choices: [{ t: 'Abrir a caixa', fx: () => TB.openPlaque(pl) }] });
    if (!ok) B.log(`${pl.icon} Você ganhou a ${pl.n} do BoboTube!`, 'good big');
  }
  TB.status(G);
}, 76);

// legado: filho(a) pode assumir o canal grande da família
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !old || !old.tube || !G.flags) return;
  if ((old.tube.subs || 0) >= 50000) G.flags.tb_heir = { name: old.tube.name, subs: old.tube.subs, niche: old.tube.niche };
});
B.on('death', G => {
  const t = G && G.tube;
  if (t && t.subs >= 100000 && !G.flags.tb_rip) { G.flags.tb_rip = true; B.memory('Os fãs transformaram seu último vídeo num memorial', '🕯️'); }
});

// ================= TELA DE MORTE / CONQUISTAS / SELOS =================
B.DEATH.push({
  id: 'tube', order: 40,
  html: G => {
    const t = G.tube; if (!t || (t.peak || t.subs) < 1000) return '';
    const pl = PLAQ.slice(0, t.plaque || 0).map(p => p.icon).join(' ');
    const epi = P([`Nos comentários do último vídeo: "quem tá vendo depois da notícia? 😢"`, `Comentário fixado no último vídeo: "obrigado por tudo, ${t.name}"`, 'Um fã montou uma compilação de melhores momentos que teve mais views que o canal.']);
    return `<div class="tb-rip"><b>📹 ${B.esc(t.name)}</b>${B.short(t.subs)} inscritos · ${B.num(t.videos)} vídeos · ${B.short(t.views)} visualizações${pl ? ' · ' + pl : ''}<br>Faturou ${B.fmt(t.earnings)} no BoboTube.<br><i>${B.esc(epi)}</i></div>`;
  }
});
const AC = B.sys.ach;
if (AC && Array.isArray(AC.ALL)) {
  [['tb_canal', '📹', 'Fala, galera!', 'Crie um canal no BoboTube', G => !!G.tube],
   ['tb_prata', '🥈', 'Placa de Prata', 'Chegue a 100 mil inscritos no BoboTube', G => !!G.tube && G.tube.plaque >= 1],
   ['tb_ouro', '🥇', 'Placa de Ouro', 'Chegue a 1 milhão de inscritos no BoboTube', G => !!G.tube && G.tube.plaque >= 2],
   ['tb_diamante', '💎', 'Placa de Diamante', 'Chegue a 10 milhões de inscritos no BoboTube', G => !!G.tube && G.tube.plaque >= 3]
  ].forEach(([id, icon, n, d, chk]) => { if (!AC.ALL.some(a => a.id === id)) AC.ALL.push({ id, icon, n, d, chk, death: false }); });
}
if (AC && typeof AC.titles === 'function' && !AC.titles._tb) {
  const t0 = AC.titles;
  const w = function (G, ...a) {
    let T = t0.call(this, G, ...a);
    try {
      const t = G && G.tube, pk = t ? Math.max(t.peak || 0, t.subs || 0) : 0;
      if (pk >= 1e5 && Array.isArray(T)) {
        const o = G.me.g === 'f' ? 'a' : 'o';
        T = T.filter(x => x.n !== 'Vida simples');
        T.push(pk >= 1e7 ? { score: 84, icon: '💎', n: 'Lenda do BoboTube' } : pk >= 1e6 ? { score: 66, icon: '🥇', n: 'BoboTuber famos' + o } : { score: 42, icon: '📹', n: 'BoboTuber' });
        T.sort((x, y) => y.score - x.score);
      }
    } catch (e) { console.error('tube titles', e); }
    return T;
  };
  w._tb = true; AC.titles = w;
}

// ================= EVENTOS =================
const TT = () => B.G.tube;
const has = (min = 0) => G => !!G.tube && G.tube.subs >= min;
const ok = t => ({ t, c: 'good' });
const bad = t => ({ t, c: 'bad' });
// menor de idade: contrato, processo e visita de estranho passam pelos adultos
const menor = () => B.age() < 18;
const pais = () => (B.parents().filter(p => !p.away).length > 1 ? B.seusPais() : 'seus responsáveis');

B.ev({
  id: 'tb_hater', min: 12, p: 0.06, cond: has(500),
  setup: () => ({ nick: P(['@verdade_doida', '@critico_sincero', '@sem_paciencia_br', '@xX_odeio_tudo_Xx', '@opiniao_que_ninguem_pediu']) + B.rand(10, 99), p: B.pick(B.npcs(['tio', 'primo', 'irmao'])) || null }),
  icon: '😾', title: 'Hater obsessivo',
  text: (G, c) => `${c.nick} comenta em TODOS os seus vídeos, segundos depois de postar: "pior canal do BoboTube". E assiste tudo até o fim, inclusive os anúncios.`,
  choices: [
    { t: 'Ignorar com classe', fx: () => { B.stat('hap', -2); return 'Você ignorou. A pessoa comentou "tá me ignorando, né?" em 14 vídeos seguidos.'; } },
    { t: 'Responder com ironia', fx: (G, c) => { if (B.chance(0.55 + (B.trait('carismatico') ? 0.15 : 0))) { const g = sub(pct(0.01, 0.04) + B.rand(50, 500)); B.stat('hap', 4); return ok(`Sua resposta pro ${c.nick} ganhou 40 mil curtidas e virou print. ${ins(g)}.`); } B.stat('hap', -4); return bad('A pessoa respondeu sua ironia com uma ironia melhor. Os comentários ficaram do lado dela.'); } },
    { t: 'Fazer um vídeo sobre o hater', fx: (G, c) => { if (B.chance(0.5)) { const g = sub(pct(0.02, 0.06) + B.rand(100, 800)); return ok(`Seu vídeo "Lendo os comentários do ${c.nick}" bombou. O hater virou seu maior divulgador. ${ins(g)}.`); } TT().cancel = Math.min(3, (TT().cancel || 0) + 1); B.stat('hap', -4); return bad('Pegou mal: "influencer persegue fã". Agora quem tem hater é o seu vídeo sobre o hater.'); } },
    { t: 'Descobrir quem é', fx: (G, c) => { if (c.p && c.p.alive) { B.bond(c.p, -4); B.stat('hap', -3); return `Rastreando os comentários, você descobriu: era ${B.gp(c.p, 'seu', 'sua')} ${B.relName(c.p).toLowerCase()} ${B.first(c.p)}! "Só queria te motivar", foi a desculpa.`; } return 'Depois de uma semana de investigação, você descobriu que era um robô. Você brigou uma semana com um robô.'; } }
  ]
});

B.ev({
  id: 'tb_cringe', min: 14, p: 0.05, cond: G => has(5000)(G) && G.year - (G.tube.born || G.year) >= 3,
  setup: G => ({ yr: G.tube.born || G.year - 3, v: Math.max(50000, G.tube.subs * 3) }),
  icon: '🙈', dx: 'O seu vídeo antigo', title: 'O vídeo antigo',
  text: (G, c) => `Alguém desenterrou um vídeo seu de ${c.yr} em que você ${P(['dançava com uma franja de lado gigante', 'cantava em inglês inventado', `jurava que ia ser ${B.g('o maior', 'a maior')} BoboTuber do universo`, 'ensinava "como ser estiloso" usando pochete'])}. Já tem ${B.short(c.v)} views e um remix.`,
  choices: [
    { t: 'Assumir e rir junto', fx: () => { if (B.chance(0.6 + (B.trait('carismatico') ? 0.15 : 0))) { const g = sub(pct(0.03, 0.08)); B.stat('hap', 3); return ok(`Você reagiu ao próprio vídeo e virou o assunto mais fofo da semana. ${ins(g)}.`); } B.stat('hap', -2); return 'Você riu junto, mas por dentro quis mudar de país.'; } },
    { t: 'Apagar o vídeo', fx: () => { B.stat('hap', -5); const g = sub(pct(0, 0.01)); return bad(`Você apagou, mas já tinham baixado. Agora existem 40 cópias com o título "O VÍDEO QUE ${B.g('ELE', 'ELA')} APAGOU". (${ins(g)})`); } },
    { t: 'Dizer que era um sósia', fx: () => { if (B.chance(0.2)) return 'Incrivelmente, colou. A internet agora procura o seu sósia.'; B.stat('karma', -2); const l = sub(-pct(0.01, 0.03)); return bad(`Ninguém acreditou: o "sósia" tem a mesma pinta no nariz. ${ins(l)}.`); } }
  ]
});

B.ev({
  id: 'tb_fa_casa', min: 14, p: 0.04, cond: has(50000),
  setup: () => ({ g: B.chance(0.5) ? 'm' : 'f' }),
  icon: '🏠', dx: 'Fã na porta de casa', title: 'Visita inesperada',
  text: (G, c) => `${c.g === 'f' ? 'Uma fã' : 'Um fã'} descobriu seu endereço pelo reflexo de uma janela num vídeo e apareceu no seu portão com um cartaz: "${B.me().first.toUpperCase()}, ME NOTA!"`,
  choices: [
    { t: 'Tirar foto e dar autógrafo', fx: (G, c) => { B.stat('karma', 3); B.stat('hap', 4); const g = sub(pct(0, 0.01) + B.rand(20, 200)); return ok(`${c.g === 'f' ? 'Ela' : 'Ele'} chorou, você se emocionou e o carteiro tirou a foto. Virou notícia fofa. ${ins(g)}.`); } },
    { t: 'Convidar pra um café', cond: () => !menor(), fx: (G, c) => { if (B.chance(0.7)) { B.stat('hap', 4); return ok(`Foi um amor de pessoa e saiu falando bem de você pela internet inteira.`); } B.stat('hap', -3); return `${c.g === 'f' ? 'Ela' : 'Ele'} ficou 7 horas e só foi embora quando o vizinho ligou a mangueira "sem querer".`; } },
    { t: () => `Chamar ${pais()}`, cond: () => menor(), fx: (G, c) => { B.stat('hap', 2); return `${B.cap(pais())} desceram, agradeceram o carinho, tiraram uma foto e explicaram com toda a educação que endereço é coisa privada. ${c.g === 'f' ? 'A fã' : 'O fã'} pediu desculpas e foi embora com um autógrafo.`; } },
    { t: 'Fingir que não tem ninguém', fx: () => { B.stat('hap', -2); return 'A pessoa esperou até a noite e deixou uma carta de 12 páginas e um bolo de pote. O bolo estava ótimo.'; } },
    { t: 'Gravar um vídeo pedindo privacidade', fx: () => { const g = sub(pct(0.01, 0.03)); return `Você gravou um vídeo pedindo respeito à privacidade. Foi o seu vídeo mais visto do mês. Ironias da vida. (${ins(g)})`; } }
  ]
});

B.ev({
  id: 'tb_reality', min: 18, max: 60, p: 0.04, cond: has(200000),
  icon: '🏝️', title: 'Convite para reality',
  text: 'A Rede Bobo te convidou para o reality "Ilha dos Influencers": 30 dias numa ilha, sem celular, com 11 criadores de conteúdo e um coqueiro.',
  choices: [
    { t: 'Aceitar o desafio', fx: G => {
      const r = Math.random(), w = 0.3 + (B.trait('carismatico') ? 0.1 : 0) + G.me.look / 600;
      if (r < w) { const pr = B.price(500000); B.money(pr); B.fame(10); const g = sub(pct(0.1, 0.25)); B.memory('Venceu o reality "Ilha dos Influencers"', '🏝️'); return ok(`Você VENCEU o reality! Levou ${B.fmt(pr)}, ${ins(g)} e uma tatuagem de coqueiro que vai precisar explicar pro resto da vida.`); }
      if (r < w + 0.4) { B.fame(5); const g = sub(pct(0.04, 0.1)); return `Eliminad${B.o()} na segunda semana, mas virou meme brigando por um coco. ${ins(g)}.`; }
      const l = sub(-pct(0.01, 0.03)); B.stat('hap', -5); return bad(`Você passou o reality inteiro dormindo na rede. O público te apelidou de "a planta do coqueiro". ${ins(l)}.`); } },
    { t: 'Recusar: meu conteúdo é sagrado', fx: () => { B.stat('karma', 1); const g = sub(pct(0.01, 0.03)); return `Você recusou e gravou "Por que recusei o reality". Teve mais views que a estreia do programa. ${ins(g)}.`; } }
  ]
});

B.ev({
  id: 'tb_strike', min: 12, p: 0.04, once: false, cond: G => has(1000)(G) && G.tube.strikes < 3,
  setup: () => ({ s: B.rand(3, 9), m: P(MUSICAS) }),
  icon: '⚠️', title: 'Strike de direitos autorais',
  text: (G, c) => `Você usou ${c.s} segundos de ${c.m} no fundo de um vídeo e o robô do BoboTube quer te dar um STRIKE${G.tube.strikes ? ` (seria o ${G.tube.strikes + 1}º)` : ''}. No terceiro, o canal cai.`,
  choices: [
    { t: 'Contestar o strike', fx: G => { if (B.chance(0.4 + G.me.int / 300)) return ok('Você escreveu uma contestação de 3 páginas citando "uso justo" e venceu! Strike removido.'); const d = TB.addStrike(); return bad(d || `Contestação negada pelo robô em 0,3 segundo. Strikes: ${TT().strikes}/3.`); } },
    { t: 'Aceitar e trocar por música de elevador', fx: () => { const d = TB.addStrike(); B.stat('hap', -2); return d ? bad(d) : `Você aceitou e trocou a trilha por música de elevador. Strikes: ${TT().strikes}/3.`; } },
    { t: 'Fazer vídeo reclamando do BoboTube', fx: () => { const d = TB.addStrike(); if (d) return bad(d); const g = sub(pct(0.01, 0.04)); return `Outros criadores se solidarizaram e seu desabafo bombou (${ins(g)}). O strike continua lá: ${TT().strikes}/3.`; } }
  ]
});

B.ev({
  id: 'tb_algoritmo', min: 12, p: 0.04, once: false, cond: has(2000),
  setup: () => ({ m: P(['vídeos verticais de 15 segundos', 'vídeos com mais de 3 horas', 'thumbnails com seta vermelha e cara de espanto', 'vídeos de gente cortando sabão', 'cortes de podcast']) }),
  icon: '🤖', title: 'O algoritmo mudou',
  text: (G, c) => `O algoritmo do BoboTube mudou de novo. Agora ele só recomenda ${c.m}.`,
  choices: [
    { t: 'Se adaptar ao algoritmo', fx: () => { const t = TT(); t.burnout = B.clamp(t.burnout + 8); if (B.chance(0.6)) { const g = sub(pct(0.04, 0.12)); return ok(`Você se rendeu e funcionou: ${ins(g)}. Só não reconhece mais o próprio canal.`); } return bad('Quando você terminou de se adaptar, o algoritmo mudou de novo.'); } },
    { t: 'Manter a essência', fx: () => { const l = sub(-pct(0.02, 0.06)); B.stat('hap', 3); B.stat('karma', 1); return `Você manteve seu estilo. Perdeu inscritos${l ? ` (${sgn(l)})` : ""}, mas ganhou respeito — que não paga boleto.`; } },
    { t: 'Reclamar no Bobogram', fx: () => { if (B.chance(0.5)) { B.stat('hap', 2); return 'Seu desabafo viralizou entre outros criadores. Nada mudou, mas foi bom desabafar.'; } return 'Três pessoas curtiram. Uma era você na conta reserva.'; } }
  ]
});

B.ev({
  id: 'tb_treta', min: 13, p: 0.04, once: false, cond: has(5000),
  setup: G => ({ r: G.tube.rival || rivalPick() }),
  icon: '🥊', title: 'Treta entre criadores',
  text: (G, c) => `${c.r.name} disse num vídeo que você "copia o conteúdo ${c.r.g === 'f' ? 'dela' : 'dele'}" e mostrou slides com setas vermelhas. Os comentários viraram um ringue.`,
  choices: [
    { t: 'Vídeo-resposta de 40 minutos', fx: (G, c) => { TT().rival = c.r; if (B.chance(0.45 + G.me.int / 400 + (B.trait('carismatico') ? 0.1 : 0))) { const g = sub(pct(0.05, 0.15)); B.stat('hap', 6); return ok(`Você rebateu ponto por ponto, com prints e trilha de suspense. A internet te deu razão. ${ins(g)}.`); } const l = sub(-pct(0.03, 0.08)); B.stat('hap', -6); return bad(`Seu vídeo-resposta tinha 40 minutos, e 39 eram você respirando fundo. Perdeu a treta. ${ins(l)}.`); } },
    { t: 'Propor um vídeo de paz', fx: (G, c) => { TT().rival = null; const g = sub(pct(0.03, 0.08)); return ok(`Vocês gravaram "Acabou a treta?" e os dois lucraram (${ins(g)}). Treta também é negócio.`); } },
    { t: 'Ignorar', fx: (G, c) => { TT().rival = c.r; return 'A treta morreu sozinha em uma semana. A internet tem memória de peixe.'; } }
  ]
});

B.ev({
  id: 'tb_encontro', min: 13, p: 0.04, cond: has(20000),
  setup: () => ({ where: P(['na praça de alimentação do shopping', 'no parque da cidade', 'numa sorveteria do bairro']) }),
  icon: '🙋', title: 'Encontro de fãs',
  text: (G, c) => `Você marcou um encontro de fãs ${c.where}. Agora é torcer pra aparecer alguém.`,
  choices: [
    { t: 'Ir com tudo (camiseta, brindes, discurso)', sub: 'Custa uma graninha', cond: () => B.cash() >= B.price(2000), fx: () => { B.money(-B.price(2000)); const n = Math.max(2, Math.round(TT().subs * B.randf(0.0005, 0.004))); if (n < 12) { B.stat('hap', -3); return `Apareceram ${n} pessoas. Uma era sua tia; outra estava esperando o ônibus.`; } const g = sub(pct(0.01, 0.04)); B.stat('hap', 8); if (n >= 1000) B.memory(`Reuniu ${B.num(n)} fãs num encontro`, '🙋'); return ok(`Apareceram ${B.num(n)} fãs! Você autografou até gesso de braço quebrado. ${ins(g)}.`); } },
    { t: 'Fazer simples, só abraços', fx: () => { const n = Math.max(2, Math.round(TT().subs * B.randf(0.0003, 0.003))); B.stat('hap', n >= 12 ? 6 : -2); return n >= 12 ? ok(`Apareceram ${B.num(n)} fãs e você abraçou cada um. Seu braço ainda dói, seu coração também (de alegria).`) : `Apareceram ${n} pessoas. Vocês tomaram um sorvete e foi ótimo mesmo assim.`; } },
    { t: 'Desmarcar de última hora', fx: () => { const l = sub(-pct(0.005, 0.015)); B.stat('hap', -2); return bad(`Você desmarcou num story chorando. Metade entendeu; a outra metade fez montagem. ${ins(l)}.`); } }
  ]
});

B.ev({
  id: 'tb_premio', min: 14, p: 0.05, once: false, cond: G => has(300000)(G) && (G.flags.tb_premioY || 0) < G.year - 2,
  setup: G => { G.flags.tb_premioY = G.year; return { cat: P(['Canal do Ano', `Melhor Canal de ${niche(G.tube).n}`, 'Revelação que Ninguém Esperava', 'Thumbnail Mais Enganosa', 'Melhor Vídeo Pra Ver no Banheiro']) }; },
  icon: '🏆', title: 'Prêmio Bobo da Internet',
  text: (G, c) => `Você foi indicad${B.o()} ao Prêmio Bobo da Internet na categoria "${c.cat}".`,
  choices: [
    { t: 'Ir de look alugado e discurso pronto', fx: G => { if (B.chance(0.3 + (TT().lastQ || 50) / 250 + (G.fame || 0) / 300)) { B.fame(5); const g = sub(pct(0.03, 0.08)); B.stat('hap', 10); B.memory('Ganhou o Prêmio Bobo da Internet', '🏆'); return ok(`Você GANHOU! No discurso, agradeceu até o wi-fi. ${ins(g)}.`); } B.stat('hap', -2); return 'Você perdeu para um gato que toca teclado. Justo.'; } },
    { t: 'Ir de pijama (estilo é tudo)', fx: () => { if (B.chance(0.5)) { const g = sub(pct(0.02, 0.06)); B.fame(2); return ok(`Seu pijama foi o look mais comentado da noite. ${ins(g)}.`); } return 'Ninguém entendeu a referência. O segurança quase não te deixou entrar.'; } },
    { t: 'Não ir e assistir de casa', fx: () => { if (B.chance(0.25)) { B.fame(3); B.memory('Ganhou o Prêmio Bobo da Internet (sem estar lá)', '🏆'); return ok(`Você ganhou e não estava lá! O apresentador disse que você "mandou um beijo". Você não mandou.`); } return 'Você assistiu de casa, comendo pipoca e xingando os jurados. Não ganhou.'; } }
  ]
});

B.ev({
  id: 'tb_hack', min: 12, p: 0.03, cond: has(10000),
  setup: () => ({ n: P(['BoboCoin Oficial', 'Sorteio de iBobo 100% Real', 'Live do Milionário Misterioso']) }),
  icon: '🏴‍☠️', title: 'Canal hackeado!',
  text: (G, c) => `Hackers invadiram seu canal, mudaram o nome para "${c.n}" e fizeram uma live com uma gravação antiga sua vendendo criptomoeda.`,
  choices: [
    { t: 'Abrir chamado no suporte', fx: () => { const l = sub(-pct(0.05, 0.12)); return bad(`O suporte respondeu em 3 semanas: "já tentou desligar e ligar de novo?". Recuperou o canal, mas perdeu ${B.short(-l)} inscritos.`); } },
    { t: () => 'Resolver você mesm' + B.o(),cond: () => B.skill('programacao') >= 40, fx: () => { B.skill('programacao', 2); return ok('Você trocou senhas, ativou a verificação em duas etapas e expulsou os hackers em 40 minutos. Hacker que hackeia hacker...'); } },
    { t: 'Chamar o primo que "manja de computador"', fx: () => { if (B.chance(0.4)) return ok('Seu primo resolveu em uma tarde e cobrou só um pastel. Herói sem capa.'); const l = sub(-pct(0.08, 0.15)); return bad(`Seu primo formatou seu computador e o canal continuou hackeado por um mês. ${ins(l)}.`); } },
    { t: 'Avisar os fãs pelo Bobogram', cond: G => !!G.social, fx: () => { const l = sub(-pct(0.01, 0.03)); B.stat('karma', 2); return ok(`Os fãs denunciaram em massa e o canal voltou em 2 dias (${ins(l)}). Fã-clube raiz.`); } }
  ]
});

B.ev({
  id: 'tb_patrocinio', min: 14, p: 0.04, once: false, cond: G => has(100000)(G) && (G.flags.tb_patY || 0) < G.year - 3,
  setup: G => { G.flags.tb_patY = G.year; return { co: P(['a Bobo Cola', 'o BoboBank', 'a Chinelos Bobaianas', 'a Pizzaria Bobo\'s']), fee: B.price(Math.round(G.tube.subs * B.randf(0.04, 0.08))) }; },
  icon: '🤝', title: 'Patrocínio anual',
  text: (G, c) => `${B.cap(c.co)} quer patrocinar seu canal por um ano: ${B.fmt(c.fee)}. Em troca, você fala o nome da marca no começo de todo vídeo, sorrindo.`,
  choices: [
    { t: 'Fechar contrato', fx: (G, c) => { B.money(c.fee); TT().earnings += c.fee; TT().burnout = B.clamp(TT().burnout + 3); return ok(`${menor() ? `${B.cap(pais())} assinaram o contrato por você! ${B.fmt(c.fee)} numa conta no seu nome.` : `Contrato assinado! ${B.fmt(c.fee)} na conta.`} ${B.chance(0.3) ? 'A marca ainda pediu pra você dançar o jingle. Você dançou.' : 'Seu sorriso de propaganda já está ensaiado.'}`); } },
    { t: 'Pedir o dobro', fx: (G, c) => { if (B.chance(0.4)) { B.money(c.fee * 2); TT().earnings += c.fee * 2; return ok(`Eles aceitaram o dobro! ${B.fmt(c.fee * 2)}. ${menor() ? `${B.cap(pais())} assinaram e quase choraram de alegria.` : 'Seu contador chorou de alegria.'}`); } return bad('A marca fechou com outro criador. Agora ele começa todo vídeo sorrindo.'); } },
    { t: 'Recusar: ninguém compra minha voz', fx: () => { B.stat('karma', 2); return `Seus inscritos te chamaram de íntegr${B.o()}. ${menor() ? `${B.cap(pais())} te chamaram` : 'Seu contador te chamou'} de outra coisa.`; } }
  ]
});

B.ev({
  id: 'tb_familia_comenta', min: 12, p: 0.07, cond: has(0),
  setup: () => { const m = B.npcs('mae').filter(p => !p.away)[0] || B.npcs('pai').filter(p => !p.away)[0]; return m ? { m } : null; },
  icon: '💬', title: 'Comentário de família',
  fx: (G, c) => { B.bond(c.m, 2); B.stat('hap', 2); return `${B.gp(c.m, 'Seu pai', 'Sua mãe')} comentou "${B.g('LINDO', 'LINDA')} DEMAIS, ${B.g('FILHO', 'FILHA')}!! 😍😍" em todos os seus vídeos, inclusive nos mais sérios. Sempre assina: "Beijos, ${B.gp(c.m, 'Pai', 'Mãe')}".`; }
});

B.ev({
  id: 'tb_copia', min: 13, p: 0.03, cond: has(5000),
  icon: '🌎', title: 'Copiaram seu vídeo',
  text: G => `Um canal da Bobolândia do Norte traduziu seu vídeo "${G.tube.best ? G.tube.best.t : 'mais famoso'}" palavra por palavra e teve 10 vezes mais views que você.`,
  choices: [
    { t: 'Processar', sub: 'Advogado não é barato', cond: () => !menor(), fx: () => { if (!B.pay(B.price(15000))) return 'Você nem tinha dinheiro pro advogado. Ficou só na indignação.'; if (B.chance(0.4)) { const v = B.price(B.rand(30000, 120000)); B.money(v); return ok(`Você ganhou o processo! Indenização de ${B.fmt(v)} e um pedido de desculpas em inglês.`); } return bad('O processo vai levar 9 anos. Seu advogado já comprou um barco.'); } },
    { t: () => `Pedir que ${pais()} processem`, cond: () => menor(), fx: () => { if (B.chance(0.3)) { const v = B.price(B.rand(10000, 60000)); B.money(v); return ok(`${B.cap(pais())} contrataram um advogado e ganharam o processo! A indenização de ${B.fmt(v)} foi para uma conta no seu nome.`); } return `${B.cap(pais())} conversaram com um advogado e desistiram: o processo levaria 9 anos e custaria mais que a indenização. Você ficou só na indignação.`; } },
    { t: 'Aceitar como homenagem', fx: () => { B.stat('karma', 1); const g = sub(pct(0.01, 0.03)); return `Você comentou "nice video, my friend" e ganhou fãs gringos (${ins(g)}).`; } },
    { t: 'Propor uma collab internacional', fx: () => { const ing = B.skill('ingles'); B.skill('ingles', 2); if (B.chance(0.2 + ing / 100)) { const g = sub(pct(0.05, 0.15)); return ok(`Vocês gravaram juntos e seu inglês foi elogiado ("very good, very nice"). ${ins(g)}.`); } B.stat('hap', -3); return bad('Seu inglês travou no "hello, my name is". Viralizou do jeito errado.'); } }
  ]
});

B.ev({
  id: 'tb_viral_errado', min: 12, p: 0.03, cond: has(100),
  icon: '🧦', title: 'Viralizou pelo motivo errado',
  fx: () => { const g = sub(B.rand(5000, 60000)); B.setFlag('viral'); return ok(`Um vídeo seu viralizou... por causa ${P(['da meia furada que aparecia no fundo', 'do vizinho dançando de roupão na janela de trás', 'de uma careta que você fez sem perceber', 'da sua planta de plástico que "parecia viva demais"'])}. Ninguém prestou atenção no conteúdo, mas foram ${ins(g)}.`); }
});

B.ev({
  id: 'tb_fake_morte', min: 16, p: 0.03, cond: has(500000),
  icon: '🪦', dx: 'A notícia da sua morte', title: 'Notícia falsa',
  text: 'Um canal de fofoca anunciou a sua MORTE, com trilha triste e foto em preto e branco. Você estava comendo um pastel quando viu.',
  choices: [
    { t: () => 'Live provando que está viv' + B.o(),fx: () => { const g = sub(pct(0.02, 0.06)); return ok(`Você entrou ao vivo mastigando o pastel: "tô viv${B.o()}, gente". Recorde de audiência (${ins(g)}).`); } },
    { t: 'Aproveitar o hype com um vídeo misterioso', fx: () => { B.stat('karma', -3); if (B.chance(0.6)) { const g = sub(pct(0.05, 0.12)); return ok(`Seu vídeo "A VERDADE SOBRE A MINHA MORTE" bombou (${ins(g)}). Spoiler: você está viv${B.o()}.`); } TT().cancel = Math.min(3, (TT().cancel || 0) + 1); return bad(`Acharam de mau gosto. Cancelad${B.o()} por fingir que morreu — e você nem fingiu.`); } },
    { t: 'Processar o canal de fofoca', cond: () => !menor(), fx: () => { if (B.chance(0.5)) { const v = B.price(B.rand(20000, 80000)); B.money(v); return ok(`A Justiça mandou o canal pagar ${B.fmt(v)} de indenização. E um pastel.`); } return 'O canal de fofoca sumiu da internet antes da audiência. Você ficou com o pastel.'; } }
  ]
});

B.ev({
  id: 'tb_recebidos', min: 12, p: 0.05, once: false, cond: has(10000),
  icon: '📦', title: 'Recebidos',
  fx: () => { B.stat('hap', 2); return `Chegou uma caixa de recebidos com ${P(['40 garrafas de molho de pimenta', 'um travesseiro com a sua cara', 'uma air fryer e um cupom de 5% de desconto', 'um kit de skincare para cachorros', 'meia tonelada de paçoca'])}. ${P(['Você vai abrir num vídeo, claro.', 'Sua casa virou depósito.', 'O carteiro ficou com metade.'])}`; }
});

B.ev({
  id: 'tb_desmonetizado', min: 12, p: 0.04, once: false, cond: G => !!G.tube && G.tube.monetized,
  icon: '💸', title: 'Desmonetizado',
  fx: () => { B.stat('hap', -2); return bad(`O BoboTube desmonetizou seu melhor vídeo por "conteúdo inadequado" porque você falou "${P(['caramba', 'puxa vida', 'eita', 'credo'])}". O robô não tem senso de humor.`); }
});

B.ev({
  id: 'tb_tio_curso', min: 13, p: 0.04, cond: has(3000),
  setup: () => { const p = B.pick(B.npcs(['tio', 'primo', 'irmao']).filter(x => x.age >= 18)); return p ? { p } : null; },
  icon: '🧔', dx: 'O parente que virou coach no canal', title: 'Participação especial',
  text: (G, c) => `${B.gp(c.p, 'Seu', 'Sua')} ${B.relName(c.p).toLowerCase()} ${B.first(c.p)} quer aparecer no seu canal pra divulgar o curso ${B.gp(c.p, 'dele', 'dela')} de "${P(['trading de figurinha da Copa', 'investimento em consórcio de jet ski', 'como ganhar dinheiro dormindo (literalmente)', 'coaching quântico de churrasco'])}".`,
  choices: [
    { t: 'Deixar aparecer', fx: (G, c) => { B.bond(c.p, 6); if (B.chance(0.5)) { const g = sub(pct(0.01, 0.04)); return ok(`Virou o vídeo mais engraçado do canal. Ninguém comprou o curso, mas todo mundo pediu parte 2 (${ins(g)}).`); } B.stat('karma', -2); const l = sub(-pct(0.01, 0.03)); return bad(`Seus inscritos acharam que era golpe. Era. ${ins(l)}.`); } },
    { t: 'Recusar com jeitinho', fx: (G, c) => { B.bond(c.p, -6); return `"Família é pra essas coisas", reclamou ${B.first(c.p)} no grupo. Você foi removid${B.o()} do grupo da família por 3 dias.`; } },
    { t: 'Fazer um react do curso', fx: (G, c) => { B.bond(c.p, -10); const g = sub(pct(0.02, 0.05)); return `Seu react do curso de ${B.first(c.p)} bombou (${ins(g)}). O próximo churrasco de família vai ser tenso.`; } }
  ]
});

B.ev({
  id: 'tb_burnout', min: 12, p: 0.3, once: false, cond: G => !!G.tube && G.tube.burnout >= 70,
  icon: '🫠', dx: 'Esgotamento no canal', title: 'Esgotamento criativo',
  text: () => B.freshPick('tb_burn', ['Você chorou editando vídeo às 3h da manhã, ao som de uma música motivacional. A energia criativa acabou.', 'Você abriu o programa de edição e ficou quarenta minutos olhando para o cursor. O cursor piscava. Você também.', 'Você pediu uma ideia de vídeo em casa. Sugeriram descansar. Você filmou a sugestão e não teve forças para editar.']),
  choices: [
    { t: 'Anunciar uma pausa', fx: () => { const t = TT(); t.burnout = B.clamp(t.burnout - 50); const l = sub(-pct(0.03, 0.06)); B.stat('hap', 6); return ok(`Você postou "precisamos conversar" e tirou um tempo. Sua cabeça agradece (${ins(l)}).`); } },
    { t: 'Contratar alguém pra editar', cond: G => !G.tube.editor, fx: () => { const t = TT(), cost = B.price(EDITOR_COST); if (!B.pay(cost)) { B.stat('hap', -4); return bad('Você não tinha dinheiro pra um editor. Seguiu editando e sofrendo.'); } t.editor = true; t.burnout = B.clamp(t.burnout - 20); return ok(`Você contratou um editor (${B.fmt(cost)}/ano). Agora você só grava — e surta bem menos.`); } },
    { t: 'Seguir em frente, o algoritmo não espera', fx: () => { B.stat('hap', -6); if (B.chance(0.4) && B.disease('burnout')) return bad('Você seguiu em frente até o corpo dizer chega.'); return 'Você seguiu em frente à base de café e teimosia. Por enquanto, está aguentando.'; } }
  ]
});

B.ev({
  id: 'tb_cadeia', min: 12, p: 0.25, prison: true, cond: G => !!G.tube && !!G.prison && G.tube.subs >= 1000,
  icon: '⛓️', dx: 'A campanha pela sua liberdade', title: '#Libera',
  text: G => `Seus inscritos fizeram a campanha #Libera${G.me.first}. Um advogado famoso de internet ofereceu ajuda... em troca de uma collab quando você sair.`,
  choices: [
    { t: 'Aceitar a ajuda', fx: G => { if (G.prison && G.prison.left > 1 && B.chance(0.35)) { G.prison.left--; return ok('O advogado conseguiu reduzir sua pena em 1 ano. Agora você deve uma collab.'); } return bad('O advogado sumiu depois de ganhar 200 mil seguidores com o seu caso.'); } },
    { t: 'Pedir pros fãs pararem', fx: () => { B.stat('karma', 2); return 'Você mandou um recado: "galera, eu errei". Os fãs respeitaram. Alguns.'; } }
  ]
});

B.ev({
  id: 'tb_reconhecido', min: 12, p: 0.06, once: false, cond: has(300000),
  icon: '🤳', title: 'Fama na rua',
  fx: () => { B.stat('hap', 2); return `Te reconheceram ${P(['no mercado', 'na fila do pão', 'no dentista, de boca aberta', 'no velório de um parente distante'])} e pediram uma foto fazendo seu bordão.`; }
});

B.ev({
  id: 'tb_escola', min: 12, max: 17, p: 0.08, cond: G => !!G.tube && G.tube.subs >= 200,
  icon: '🏫', title: 'Fama no colégio',
  fx: () => { B.stat('hap', 3); return `Na escola, ${P(['o professor de matemática', 'a merendeira', 'o diretor', 'a professora de história'])} disse que assistiu ao seu vídeo. Você nunca sentiu tanta vergonha e tanto orgulho ao mesmo tempo.`; }
});
})();
