/* BoboLife — A vida a dois: datas do casal, bodas, rotina do lar, apelidos e piadas internas, crises, terapia de casal, a tela "Nossa história" e a saudade depois (prefixo vd_, estado G.vd) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const VD = B.sys.vidaados = {};
const UI = () => B.ui;

// ======================================================================
// UTILIDADES
// ======================================================================
const P$ = x => B.price(x);
const R$ = v => B.fmt(v);
const F = p => B.first(p);
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const dele = p => B.gp(p, 'dele', 'dela');
const oP = p => B.gp(p, 'o', 'a');
const seu = p => B.gp(p, 'seu', 'sua');
const oM = () => B.o();
// plural de "você + o par": feminino só quando as duas são mulheres
const pl = (p, m, f) => B.gpar(p, m, f);
const vcs2 = p => pl(p, 'vocês dois', 'vocês duas');
const Vcs2 = p => pl(p, 'Vocês dois', 'Vocês duas');
const os2 = p => pl(p, 'os dois', 'as duas');
const Os2 = p => pl(p, 'Os dois', 'As duas');
const jt = p => pl(p, 'juntos', 'juntas');
const cas = p => pl(p, 'casados', 'casadas');
const umOutro = p => pl(p, 'um pro outro', 'uma pra outra');
const anos = n => B.anos(n);
const fp = (k, arr) => { const a = arr.filter(Boolean); return a.length ? B.freshPick('vd_' + k, a) : ''; };
const lista = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const esc = s => B.esc(s);
const escRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const livre = G => !!G && !!G.me && !G.dead && !G.prison && !B.away();
const isPar = p => !!p && ['namorado', 'noivo', 'conjuge'].includes(p.rel);
const juntos = p => !!p && (p.rel === 'conjuge' || !!p.livesWith);
const sorte = () => (B.trait('sortudo') ? 0.08 : 0) - (B.trait('azarado') ? 0.08 : 0);
const L = x => B.chance(B.clamp(x + sorte(), 0.03, 0.97));
const dona = s => (s.g === 'f' ? 'Dona ' : 'Seu ') + s.first;
const dec = y => Math.floor(y / 10) * 10;
const aposentou = p => !!p && (p.age >= 66 || /Aposent/.test(String(p.job || '')));
const busy = { t: 'Isso já rolou este ano. Ano que vem tem mais.', icon: '⏳' };
const A = (icon, t, fn, s) => ({ icon, t, s, fn: () => UI().act(fn) });

// ======================================================================
// ESTADO
// G.vd = { v, c: { idDoPar: registro }, py: ano do último popup do pacote, ly: ano da última linha de rotina,
//          lw: ano da última lembrança de viuvez, cd: { idDoEvento: ano } }
// registro = { n: ano do começo do namoro, k: ano do casamento, w: tipo de casamento, a: [apelido que você dá, apelido que te dão],
//   j: piada interna, jy: ano da piada, s: série do casal, d: louça (1 você lava, 2 o par lava, 3 revezamento, 4 diarista), dy: ano da diarista,
//   cr: [dono do controle remoto (1 você, 2 o par), ano], t: [[viagem, ano]], b: [bodas comemoradas], le/es/pe: datas lembradas /
//   esquecidas por você / esquecidas pelo par, tp: rodadas de terapia, c7: ano da crise dos sete anos, cm: ano da ida "pra casa da mãe",
//   ap: ano dos aposentados em casa, ay: ano em que o aniversário já foi tratado, vw: bodas que seriam (viuvez), vm: lembranças de viuvez }
// ======================================================================
const st = (G = B.G) => {
  if (!G) return { c: {}, cd: {} };
  let s = G.vd;
  if (!s || typeof s !== 'object') s = G.vd = { v: 1 };
  if (!s.c || typeof s.c !== 'object') s.c = {};
  if (!s.cd || typeof s.cd !== 'object') s.cd = {};
  return s;
};
const rec = (p, G = B.G) => { const s = st(G); let r = s.c[p.id]; if (!r || typeof r !== 'object') r = s.c[p.id] = {}; return r; };
const momOf = (G, re) => { const ms = G && Array.isArray(G.moments) ? G.moments : []; for (let i = ms.length - 1; i >= 0; i--) { const m = ms[i]; if (m && re.test(String(m.t || ''))) return m; } return null; };
const yAge = (G, y) => G.me.age - (G.year - y);
const fimDe = (p, G) => (p.alive ? G.year : (typeof p.deathYear === 'number' ? p.deathYear : G.year));
const W_TIPO = ['só no cartório', 'festinha no salão do prédio', 'casamento dos sonhos', 'casamento de novela, em Trancoso', 'na prisão, com bolo de padaria', 'casamento real, com carruagem e tudo'];
// datas do casal: lidas do par (together, married) e dos momentos marcantes; guardadas no G.vd
const fill = (p, G = B.G) => {
  const r = rec(p, G);
  if (typeof r.n !== 'number') {
    const tg = fimDe(p, G) - Math.max(0, p.together | 0);
    const m = momOf(G, new RegExp('^Começou a namorar ' + escRe(p.first) + '$'));
    r.n = m && typeof m.year === 'number' && m.year <= G.year && m.year >= tg - 3 ? m.year : tg;
  }
  if (typeof r.k !== 'number' && typeof p.married === 'number' && p.rel === 'conjuge') r.k = G.year - (G.me.age - p.married);
  if (typeof r.k === 'number') {
    if (r.n > r.k) r.n = r.k;
    if (r.w == null) {
      if (momOf(G, new RegExp('^Casou-se com ' + escRe(p.first) + ' na prisão$'))) r.w = 4;
      else if (G.royal) r.w = 5;
    }
  }
  return r;
};
const casado = (p, r) => p.rel === 'conjuge' && typeof r.k === 'number';
const tempo = (p, r, G = B.G) => (casado(p, r) ? fimDe(p, G) - r.k : fimDe(p, G) - r.n);

// ======================================================================
// CONTEÚDO FIXO
// ======================================================================
// apelidos carinhosos [masculino, feminino] (pelo gênero de quem é chamado)
const NICK = [['mozão', 'mozão'], ['chuchu', 'chuchu'], ['paçoca', 'paçoca'], ['batatinha', 'batatinha'], ['gatinho', 'gatinha'], ['fofucho', 'fofucha'],
  ['pão de queijo', 'pão de queijo'], ['xodó', 'xodó'], ['bombom', 'bombom'], ['coxinha', 'coxinha'], ['ursinho', 'ursinha'], ['pudim', 'pudim'],
  ['jujuba', 'jujuba'], ['pitoco', 'pitoca'], ['benzinho', 'benzinho'], ['docinho', 'docinho'], ['princeso', 'princesa'], ['torresminho', 'torresminho'],
  ['brigadeiro', 'brigadeiro'], ['nenê', 'nenê']];
const nickOf = (i, g) => { const n = NICK[i] || NICK[0]; return g === 'f' ? n[1] : n[0]; };
const temAp = r => Array.isArray(r.a) && r.a.length === 2;
const apPar = (p, r) => nickOf(r.a[0], p.g);
const apMe = (p, r) => nickOf(r.a[1], B.G.me.g);
const apOu = (p, r) => (temAp(r) ? apPar(p, r) : 'meu amor');
// piadas internas: [a frase, de onde veio]
const JOKE = [
  ['pastel de vento', 'um pastel de feira que só tinha ar dentro'],
  ['GPS da ponte', 'um GPS que mandou vocês atravessarem uma ponte que não existia mais'],
  ['três quilos de pão', 'um pedido de "trinta pães" que a moça da padaria entendeu como "três quilos"'],
  ['samambaia de plástico', 'uma samambaia que vocês regaram por um ano até descobrir que era de plástico'],
  ['lasanha voadora', 'uma lasanha que escorregou do forno direto pro chão num jantar a dois'],
  ['saxofone das seis', 'um vizinho que ensaiava saxofone às 6h da manhã, todo santo dia'],
  ['pombo ladrão', 'um pombo que roubou um sanduíche inteiro num banco de praça'],
  ['é logo ali', 'uma trilha "de 20 minutos" que durou cinco horas'],
  ['garçom ninja', 'um garçom que aparecia do nada sempre na hora do beijo'],
  ['guarda-chuva voador', 'um guarda-chuva que virou do avesso no meio de um encontro e saiu voando']
];
// as quatro primeiras são as mesmas do evento rl_spoiler (relations.js): a série do casal é uma só
const SERIE = ['Crimes em Bobolândia', 'A Casa dos Bobos', 'Amor de Novela 3', 'O Último Pastel', 'Plantão Bobo: Emergência', 'Os Segredos do Edifício Bobo', 'Reforma em 30 Dias (ou Mais)'];
// viagens a dois: nome curto → como fica em "a viagem ..."
const TRIP = { Maldivas: 'para as Maldivas', Cruzeiro: 'de cruzeiro', Serra: 'para a serra', Resort: 'para o resort', Camping: 'de camping',
  Praia: 'para a praia', 'Pousada na praia': 'para a pousada na praia', 'Chalé na serra': 'para o chalé na serra', 'Viagem dos sonhos': 'dos sonhos',
  'Lua de mel, de novo': 'de volta ao lugar da lua de mel' };
const tripPh = n => TRIP[n] || 'para ' + n;
const addTrip = (p, nome, G = B.G) => {
  if (!p || !nome || !G) return;
  const r = rec(p, G), t = Array.isArray(r.t) ? r.t : (r.t = []);
  if (t.some(x => x[0] === nome && x[1] === G.year)) return;
  t.push([nome, G.year]);
  // fica a primeira e as mais recentes
  if (t.length > 6) t.splice(1, 1);
};
const sogroDe = (p, g) => B.npcs('sogro').find(s => s.rlInlawOf === p.id && (!g || s.g === g)) || null;
const filhosDe = p => B.G.npcs.filter(k => (k.rel === 'filho' || k.rel === 'enteado') && k.otherParent === p.id);
const kidFala = () => { const k = B.kids().filter(x => x.age >= 6); return k.length ? B.pick(k) : null; };

// ======================================================================
// ANIVERSÁRIOS E BODAS (diário; o popup raro com escolha é o "Data esquecida" que já existe)
// ======================================================================
const BOD = { 1: 'papel', 2: 'algodão', 3: 'couro', 5: 'madeira', 10: 'estanho', 15: 'cristal', 20: 'porcelana', 25: 'prata', 30: 'pérola', 35: 'coral', 40: 'esmeralda', 45: 'rubi', 50: 'ouro', 55: 'ametista', 60: 'diamante', 65: 'safira', 70: 'vinho', 75: 'brilhante' };
const elas = (L, m, f) => (L.every(x => x.g === 'f') ? f : m);
const famila = () => (B.npcs('neto').length > 1 ? elas(B.npcs('neto'), 'os netos', 'as netas') : B.kids().length > 1 ? elas(B.kids(), 'os filhos', 'as filhas') : B.kids().length ? 'a família e os amigos' : 'os amigos');
const BOD_T = {
  1: p => `Bodas de papel: um ano de ${cas(p)}! Você deu a ${F(p)} um cartão escrito à mão; ${F(p)} te deu um caderninho com a capa "nossas contas". Romance de gente adulta.`,
  2: p => `Bodas de algodão: dois anos de casamento com ${F(p)}. Vocês trocaram jogos de toalha de presente, porque as do enxoval já viraram pano de chão.`,
  3: p => `Bodas de couro: três anos de ${cas(p)}. ${F(p)} te deu uma carteira de couro. Vazia, pra combinar com o fim do mês.`,
  5: p => `Bodas de madeira: cinco anos com ${F(p)}. Vocês plantaram uma muda de ipê num vaso, com a promessa de passar pro chão "quando tiver um quintal".`,
  10: p => `Bodas de estanho: dez anos de casamento! Ninguém da família sabe o que é estanho, nem o Bobogle. Você e ${F(p)} comemoraram num rodízio e saíram rolando.`,
  15: p => `Bodas de cristal: quinze anos com ${F(p)}. A taça de cristal do casamento continua inteira no armário, última sobrevivente do jogo de seis.`,
  20: (p, r) => `Bodas de porcelana: vinte anos de ${cas(p)}. Vocês finalmente tiraram da caixa o jogo de jantar que ganharam no casamento, lá em ${r.k}. Faltava uma xícara, ninguém sabe desde quando.`,
  25: p => `Bodas de prata: vinte e cinco anos de casamento com ${F(p)}! Sem festão desta vez, mas teve bolo de padaria, foto no sofá e ${F(p)} contando pela milésima vez como tudo começou.`,
  30: p => `Bodas de pérola: trinta anos. ${F(p)} disse que você é a pérola da vida ${dele(p)}. Você respondeu que ${ele(p)} é a ostra. Até hoje ninguém sabe se foi elogio.`,
  35: p => `Bodas de coral: trinta e cinco anos com ${F(p)}. Vocês comemoraram com o mesmo bolo de cenoura do primeiro aniversário de casamento. A receita mudou; o costume, não.`,
  40: (p, r) => `Bodas de esmeralda: quarenta anos de ${cas(p)}! ${B.cap(famila())} fizeram um vídeo com uma foto de cada década. Os penteados dos anos ${dec(r.k)} renderam as maiores gargalhadas.`,
  45: p => `Bodas de rubi: quarenta e cinco anos. ${F(p)} ainda guarda o primeiro bilhete que você escreveu. Você não lembra de ter escrito, mas jura que lembra.`,
  50: p => `Bodas de ouro: cinquenta anos de casamento com ${F(p)}! Sem festão, mas com ${famila()} em volta de um bolo meio torto e ${F(p)} segurando a sua mão o tempo todo.`,
  55: p => `Bodas de ametista: cinquenta e cinco anos com ${F(p)}. Vocês já não lembram quem começou a última briga, mas lembram direitinho da música do casamento.`,
  60: p => `Bodas de diamante: sessenta anos de ${cas(p)}! A família lotou a casa, alguém fez um bolo em forma de diamante (parecia uma pipa) e ${F(p)} piscou pra você do outro lado da mesa, do mesmo jeito de sempre.`,
  65: p => `Bodas de safira: sessenta e cinco anos com ${F(p)}. ${B.npcs('neto').length ? 'Os netos' : 'Os mais novos da família'} não entendem como alguém fica tanto tempo com a mesma pessoa. Vocês também não sabem explicar, mas continuam.`,
  70: p => `Bodas de vinho: setenta anos de casamento! Você e ${F(p)} brindaram com suco de uva, por ordem médica, e com o mesmo sorriso de setenta anos atrás.`,
  75: p => `Bodas de brilhante: setenta e cinco anos com ${F(p)}. O jornal do bairro chamou vocês de "o casal mais teimoso da região". Vocês emolduraram a matéria.`
};
// segunda versão das bodas mais comuns (quem casa mais de uma vez não lê a mesma linha de novo)
const BOD_T2 = {
  1: p => `Bodas de papel: um ano de casamento com ${F(p)}! Vocês trocaram cartas escritas à mão. A sua tinha três erros de português; a ${dele(p)}, um coração desenhado torto. As duas cartas foram parar na mesma caixa de sapato.`,
  2: p => `Bodas de algodão: dois anos de ${cas(p)}. ${F(p)} te deu um pijama de algodão com estampa de abacaxi. Você deu um igualzinho. Agora ${vcs2(p)} dormem uniformizad${pl(p, 'os', 'as')}.`,
  3: p => `Bodas de couro: três anos com ${F(p)}. Você deu um cinto de couro "pra combinar com tudo". Não combinou com nada, mas ${ele(p)} usa todo domingo.`,
  5: p => `Bodas de madeira: cinco anos de casamento! ${F(p)} te deu uma colher de pau com o seu nome gravado. É o presente mais romântico e mais ameaçador que você já ganhou.`,
  10: p => `Bodas de estanho: uma década de ${cas(p)}! Você e ${F(p)} brindaram com as taças do casamento e listaram o que mudou em dez anos: o cabelo, a casa, o bairro. O resto, por sorte, não.`,
  15: p => `Bodas de cristal: quinze anos com ${F(p)}. Vocês voltaram ao restaurante do primeiro encontro e o garçom ainda era o mesmo. Ele disse que lembrava de vocês. Ou fingiu muito bem.`,
  20: p => `Bodas de porcelana: vinte anos de casamento com ${F(p)}. A família deu um jogo de xícaras novo e vocês juraram que este vai durar mais que o primeiro. Já quebrou um pires.`,
  25: p => `Bodas de prata: vinte e cinco anos de ${cas(p)}! Não teve festa, mas teve mesa de bar, duas porções de pastel e ${F(p)} fazendo um brinde desajeitado "aos próximos vinte e cinco".`,
  30: p => `Bodas de pérola: trinta anos de casamento com ${F(p)}. Vocês fizeram as contas das brigas da década e ${pl(p, 'cada um', 'cada uma')} saiu ${pl(p, 'convencido', 'convencida')} de que ganhou a maioria.`
};
// mais variantes, para a mesma linha não voltar em toda vida
const BOD_T3 = {
  1: [p => `Bodas de papel: um ano de ${cas(p)}. ${F(p)} te deu uma folha em branco, dobrada em quatro: "É para o resto". Está na geladeira.`,
    p => `Bodas de papel: um ano com ${F(p)}. Vocês acharam um pedaço do bolo do casamento no fundo do congelador. Provaram. Já não era bolo.`, p => `Bodas de papel: um ano com ${F(p)}. Vocês escreveram um bilhete para abrir daqui a dez anos e já esqueceram em que gaveta ele está.`],
  2: [p => `Bodas de algodão: dois anos com ${F(p)}. A camiseta velha que era sua agora é ${dele(p)}. Ninguém assinou nada.`,
    p => `Bodas de algodão: dois anos de ${cas(p)}. ${F(p)} lavou a roupa branca com uma meia vermelha. Vocês comemoraram de rosa.`],
  3: [p => `Bodas de couro: três anos de ${cas(p)}. ${F(p)} te deu um chinelo de couro. Faz barulho, e agora ninguém chega de surpresa na cozinha.`,
    p => `Bodas de couro: três anos com ${F(p)}. O sofá que imitava couro começou a descascar. Vocês acharam justo e cortaram o bolo em cima dele.`],
  5: [p => `Bodas de madeira: cinco anos com ${F(p)}. Vocês montaram uma estante a quatro mãos. Sobraram três parafusos e nenhuma briga séria.`,
    p => `Bodas de madeira: cinco anos de ${cas(p)}. ${F(p)} riscou a data atrás da porta do armário, onde só vocês olham.`, p => `Bodas de madeira: cinco anos com ${F(p)}. A porta do quarto range desde a mudança. Vocês compraram o óleo e resolveram deixar a porta quieta.`, p => `Bodas de madeira: cinco anos de ${cas(p)}. ${F(p)} fez um banquinho. Tem quatro pernas, e três encostam no chão.`],
  10: [p => `Bodas de estanho: dez anos com ${F(p)}. A família deu uma panela de estanho. Vocês agradeceram e jantaram fora.`,
    p => `Bodas de estanho: dez anos de ${cas(p)}. ${F(p)} ainda conta a história do pedido de casamento. Em dez anos, ela ganhou chuva, um cachorro e plateia.`, p => `Bodas de estanho: dez anos com ${F(p)}. Vocês contaram as mudanças de sofá, de bairro e de opinião. Ganhou opinião.`, p => `Bodas de estanho: dez anos de ${cas(p)}. ${F(p)} já termina de temperar a salada quando você ainda está pensando em sal.`],
  15: [p => `Bodas de cristal: quinze anos com ${F(p)}. Vocês brindaram com copo de requeijão, para não arriscar o cristal.`,
    p => `Bodas de cristal: quinze anos de ${cas(p)}. Pelo barulho da chave na porta, você já sabe como foi o dia ${dele(p)}.`, p => `Bodas de cristal: quinze anos com ${F(p)}. Vocês têm uma piada de uma palavra só. Ninguém mais entende, e vocês riem no meio de reunião.`],
  20: [p => `Bodas de porcelana: vinte anos com ${F(p)}. Um prato caiu na hora do brinde. Vocês contaram os que sobraram: cinco, de doze.`,
    p => `Bodas de porcelana: vinte anos de ${cas(p)}. ${F(p)} fez um discurso curto: "Achei que ia ser difícil. Foi." E te passou o bolo.`, p => `Bodas de porcelana: vinte anos de ${cas(p)}. Vocês usaram a louça das visitas, num dia sem visita.`],
  25: [p => `Bodas de prata: vinte e cinco anos com ${F(p)}. Vocês repetiram a foto do casamento, na mesma pose. Levou quatro tentativas e uma cadeira.`,
    p => `Bodas de prata: vinte e cinco anos de ${cas(p)}. A prata apareceu primeiro no cabelo ${dele(p)}. ${Ele(p)} diz que foi no seu.`],
  30: [p => `Bodas de pérola: trinta anos com ${F(p)}. ${B.rico() ? `Você comprou o colar inteiro. ${F(p)} usa em casa, de chinelo.` : 'Deu para comprar uma pérola. Uma. Está numa caixinha, e todo mês alguém confere.'}`,
    p => `Bodas de pérola: trinta anos de ${cas(p)}. Vocês passaram o jantar quase sem falar. Foi um ótimo jantar.`],
  35: [p => `Bodas de coral: trinta e cinco anos de ${cas(p)}. ${F(p)} entendeu outro coral e chamou seis pessoas para cantar na sala. Ficaram para jantar.`],
  40: [p => `Bodas de esmeralda: quarenta anos com ${F(p)}. ${B.rico() ? 'A esmeralda foi para o cofre no mesmo dia. Vocês ficaram olhando para o portão, que também é verde.' : 'Esmeralda não deu. Vocês pintaram o portão de verde.'}`],
  45: [p => `Bodas de rubi: quarenta e cinco anos de ${cas(p)}. ${F(p)} te chamou pelo nome inteiro, como no casamento. Você ficou pensando no que tinha feito de errado.`],
  50: [p => `Bodas de ouro: cinquenta anos de ${cas(p)}. A aliança não sai mais do dedo de ${F(p)}. Já tentaram com sabão. ${Ele(p)} não ajudou.`],
  55: [p => `Bodas de ametista: cinquenta e cinco anos de ${cas(p)}. ${F(p)} começou uma frase, você terminou, e ninguém lembrou qual era o assunto.`],
  60: [p => `Bodas de diamante: sessenta anos com ${F(p)}. Perguntaram o segredo. Você disse "paciência", e ${ele(p)} disse "o quê?". As duas respostas valem.`],
  65: [p => `Bodas de safira: sessenta e cinco anos de ${cas(p)}. ${F(p)} comprou uma lâmpada com dez anos de garantia. Vocês guardaram a nota.`],
  70: [p => `Bodas de vinho: setenta anos com ${F(p)}. Vocês abriram a garrafa guardada desde o casamento. Tinha virado vinagre. Temperou muito bem a salada.`],
  75: [p => `Bodas de brilhante: setenta e cinco anos de ${cas(p)}. ${F(p)} apagou a vela antes do parabéns. Disse que não ia ficar esperando.`]
};
const MEM_BOD = { 25:['Bodas de prata com ', '🥈'], 40: ['Bodas de esmeralda com ', '💚'], 50: ['Bodas de ouro com ', '🥇'], 60: ['Bodas de diamante com ', '💎'], 70: ['Bodas de vinho com ', '🍷'] };
// preso ou em Marte: carta, dia de visita ou videochamada (nada de visita íntima)
const longe = (G, p, n, bod, x) => G.prison
  ? (bod ? `Bodas de ${BOD[n]}: ${anos(n)} de casamento comemorados no ${G.prison.left <= 1 ? 'último ' : ''}dia de visita. ` + B.freshPick('vd_celab', [`${F(p)} trouxe um bolo que passou por três revistas e chegou amassado, mas chegou.`, `${F(p)} pôs uma toalha na mesa 4. O agente deixou passar a toalha e ficou com a vela.`, `Vocês dançaram sem música até um agente avisar que faltavam cinco minutos. Dançaram os cinco.`, `${F(p)} trouxe a lista de presentes do casamento, e vocês conferiram quem ainda está devendo.`])
    : B.freshPick('vd_cela', [`Aniversário de ${anos(n)} de ${x} na prisão: você mandou uma carta para ${F(p)} com um coração desenhado a caneta. ${Ele(p)} respondeu no dia de visita: "Ano que vem, a gente comemora em casa."`, `${B.cap(anos(n))} de ${x} com ${F(p)}, e a festa foi na mesa 4, no dia de visita: um bombom partido ao meio. ${Ele(p)} ficou com a metade menor e jurou que era a maior.`, `Pelos ${anos(n)} de ${x}, ${F(p)} levou uma foto antiga de vocês no dia de visita. Ela ficou na parede da cela, colada com pasta de dente.`]))
  : (bod ? `Bodas de ${BOD[n]}: ${anos(n)} de casamento comemorados por videochamada com Marte, com vinte minutos de atraso em cada "te amo". ${F(p)} guardou uma fatia do bolo no congelador "pra quando você voltar".`
    : `Aniversário de ${anos(n)} de ${x} a milhões de quilômetros: você mandou um vídeo de Marte que chegou com vinte minutos de atraso. ${F(p)} respondeu com uma foto segurando um cartaz: "volta logo".`);
const bodas = (G, p, r, n) => {
  r.ay = G.year;
  const b = Array.isArray(r.b) ? r.b : (r.b = []);
  if (!b.includes(n)) b.push(n);
  if (G.prison || B.away()) { B.log(longe(G, p, n, true), 'good'); return; }
  B.log(fp('bod' + n, [BOD_T[n], BOD_T2[n]].concat(BOD_T3[n]).filter(Boolean).map(f => f(p, r, G))), 'good');
  B.bond(p, 3); B.stat('hap', 3);
  if (MEM_BOD[n]) B.memory(MEM_BOD[n][0] + F(p), MEM_BOD[n][1], p.id);
};
const LEMBROU_C = [
  (p, n) => `${B.cap(anos(n))} de casamento com ${F(p)}: vocês reservaram a mesa de sempre, na pizzaria de sempre, e pediram a pizza de sempre. ${F(p)} disse que é exatamente por isso que ainda te aguenta.`,
  (p, n) => `Aniversário de casamento: ${F(p)} ganhou flores e você ganhou um cartão com a letra mais torta do mundo. ${B.cap(anos(n))}. Ninguém está contando. (${Os2(p)} estão contando.)`,
  (p, n) => `Vocês comemoraram ${anos(n)} de ${cas(p)} com jantar em casa e o álbum do casamento aberto na mesa. Riram dos penteados e se emocionaram de novo no discurso do padrinho.`,
  (p, n) => `${F(p)} te acordou com café na cama ${n > 1 ? 'pelos ' + anos(n) : 'pelo primeiro ano'} de casamento. O café estava frio; a intenção, quentíssima.`,
  (p, n) => B.age() >= 70 ? `${B.cap(anos(n))} de casamento: ${vcs2(p)} dançaram na sala ao som do rádio, devagarinho. O joelho só reclamou no dia seguinte.` : `${B.cap(anos(n))} de casamento: ${vcs2(p)} saíram pra dançar como no começo. Voltaram cedo, com dor no pé e a sensação de ter vinte anos.`,
  (p, n) => `Aniversário de casamento com ${F(p)}: vocês trocaram presentes e, por coincidência, compraram a mesma coisa ${umOutro(p)}. ${B.cap(anos(n))} ${jt(p)} dá nisso.`,
  (p, n) => `${B.cap(anos(n))} de casamento com ${F(p)}. Jantaram em silêncio, cada garfo no seu ritmo, e na sobremesa disseram a mesma palavra ao mesmo tempo. Era “café”.`,
  (p, n) => `${n > 1 ? 'Pelos ' + anos(n) : 'Pelo primeiro ano'} de ${cas(p)}, ${F(p)} mandou gravar a data numa plaquinha. Gravaram o dia errado. Agora vocês comemoram duas vezes.`,
  (p, n) => `Aniversário de casamento: ${anos(n)}. ${F(p)} fez a receita do primeiro jantar de vocês. Queimou no mesmo lugar.`,
  (p, n) => `Vocês fizeram ${anos(n)} de ${cas(p)} e passaram a noite discutindo quem falou “oi” primeiro. Não vai ser este ano que se resolve.`,
  (p, n) => `${F(p)} deixou um bilhete no bolso do seu casaco ${n > 1 ? 'pelos ' + anos(n) : 'pelo primeiro ano'} de casamento: “obrigad${B.gp(p, 'o', 'a')} por fechar a janela”. Você achou a coisa mais romântica do ano.`,
  (p, n) => `${B.cap(anos(n))} de casamento com ${F(p)}. Vocês foram ao cinema, dormiram os dois últimos terços do filme e concordaram que era bom.`
];
const LEMBROU_N = [
  (p, n) => `${B.cap(anos(n))} de namoro com ${F(p)}: vocês voltaram ao lugar do primeiro encontro. Virou uma farmácia. Tiraram foto na porta mesmo assim.`,
  (p, n) => `Aniversário de ${anos(n)} de namoro: ${F(p)} montou uma playlist com uma música de cada mês de vocês. Tinha três sertanejos, um pagode e o jingle do carro da pamonha.`,
  p => `${F(p)} lembrou do aniversário de namoro antes de você e apareceu com um bolo de pote escrito "nós". Você comeu o "n".`,
  (p, n) => `${B.cap(anos(n))} de namoro com ${F(p)}. Vocês releram as primeiras mensagens. Eram muitos pontos de exclamação para duas pessoas tão calmas.`,
  (p, n) => `${n > 1 ? 'Pelos ' + anos(n) : 'Pelo primeiro ano'} de namoro, ${F(p)} te deu uma cópia da chave de casa num chaveiro de abacaxi. A chave já estava com você. O abacaxi é novo.`,
  (p, n) => `${F(p)} e você fizeram ${anos(n)} de namoro numa fila de hospital, com um dedo torcido. O dedo era seu, a piada foi ${dele(p)}.`,
  (p, n) => `Aniversário de namoro, ${anos(n)}: vocês tentaram repetir o primeiro prato que pediram. O restaurante mudou o cardápio, o dono e o ramo.`,  (p, n) => `Vocês comemoraram ${anos(n)} de namoro com jantar fora e a pergunta de sempre da família: ${p.rel === 'noivo' ? '"E a data do casamento, sai quando?"' : '"E o casamento, sai quando?"'}`,
  (p, n) => `${B.cap(anos(n))} de namoro com ${F(p)}. Vocês trocaram presentes na mesma hora, e era o mesmo guarda-chuva.`,
  (p, n) => `Aniversário de namoro, ${anos(n)}: ${F(p)} fez o jantar, e o alarme de incêndio cantou parabéns.`,
  (p, n) => `${F(p)} e você fizeram ${anos(n)} de namoro e foram dançar. Na terceira música, sentaram. Na quarta, pediram caldo.`,
  (p, n) => `No aniversário de ${anos(n)} de namoro, você escreveu uma lista do que mais gosta em ${F(p)}. O item 6 era a sopa. ${F(p)} preferia que fosse outro.`,
  (p, n) => `${B.cap(anos(n))} de namoro com ${F(p)}: vocês alugaram um pedalinho em forma de cisne. O cisne só virava para a esquerda.`,
  (p, n) => `Aniversário de namoro, ${anos(n)}. ${F(p)} pediu a música de vocês na rádio, e o locutor mandou um abraço para outro casal.`,
  (p, n) => `${F(p)} guardou o ingresso do primeiro filme de vocês, de ${anos(n)} atrás. A tinta apagou. Vocês lembraram do filme em versões diferentes.`,
  (p, n) => `Vocês comemoraram ${anos(n)} de namoro com um bolo de padaria. A confeiteira escreveu “Feliz Aniversário, Namoro”, como se fosse uma pessoa.`
];
const ESQUECI = [
  (p, n, x) => `Você jurou que o aniversário de ${x} era na semana que vem. ${F(p)} te mostrou o calendário da cozinha, com a data circulada em vermelho e uma seta. Você levou o jantar, a sobremesa e o prejuízo.`,
  (p, n, x) => `No aniversário de ${x}, ${F(p)} passou o dia dando dicas: vestiu a roupa boa, acendeu vela, pôs a música de vocês. Você perguntou se tinha faltado luz. Dormiu no sofá.`,
  (p, n, x) => `Você esqueceu o aniversário de ${x}. ${F(p)} passou o dia respondendo tudo com "tá". Foi quase uma semana de cara feia e um buquê de desculpas.`,
  (p, n, x) => `No aniversário de ${x}, você chegou de mão abanando e ${F(p)} abriu a porta de roupa nova. Você elogiou a roupa. Foi pior.`,
  (p, n, x) => `Você esqueceu o aniversário de ${x} e tentou dizer que era surpresa. ${F(p)} perguntou qual era a surpresa. Era essa.`,
  (p, n, x) => `Você deu os parabéns a ${F(p)} pelo aniversário de ${x} com nove dias de atraso. ${Ele(p)} agradeceu com nove dias de atraso também.`,  (p, n, x) => `Você lembrou do aniversário de ${x} às 23h40, quando viu a cara de ${F(p)}. A floricultura 24 horas do posto salvou o ${x}. Por pouco.`,
  (p, n, x) => `Você marcou ${B.hasJob() ? 'hora extra' : 'um churrasco com os amigos'} bem no aniversário de ${x}. ${F(p)} não falou nada. Nem precisava: a cara amarrada durou até sexta e só desamarrou com um pudim feito por você.`
];
const ESQUECEU = [
  (p, n, x) => `${F(p)} esqueceu o aniversário de ${x}. Você fingiu que não ligava e ligou muito. ${Ele(p)} compensou com um jantar no fim de semana e um pedido de desculpas claramente ensaiado.`,
  p => `Desta vez, quem esqueceu a data foi ${F(p)}. Você ganhou um crédito eterno pra usar na próxima discussão. Vai usar.`,
  (p, n, x) => `${F(p)} esqueceu o aniversário de ${x} e tentou disfarçar: "Eu sabia, só estava esperando a noite." Às 22h, apareceu com uma caixa de bombom comprada às pressas. Valeu pela cara de culpa.`,
  (p, n, x) => `${F(p)} esqueceu o aniversário de ${x}, e você resolveu não avisar para ver até onde ia. Foi até quinta.`,
  (p, n, x) => `No aniversário de ${x}, você pôs a mesa com vela. ${F(p)} perguntou se tinha acabado a luz.`,
  (p, n, x) => `${F(p)} esqueceu o aniversário de ${x}. Você contou para os amigos, e ${ele(p)} passou a tarde com o celular tremendo em cima da mesa.`
];
const ESQUECERAM = [
  (p, n, x) => `Você e ${F(p)} esqueceram o aniversário de ${x} e só lembraram uma semana depois. Comemoraram com pastel na feira. Empate técnico.`,
  (p, n, x) => `Ninguém lembrou do aniversário de ${x}: nem você, nem ${F(p)}. Quando perceberam, riram tanto que nem comemoraram. ${B.cap(anos(n))} ${jt(p)} e a mesma memória de peixinho.`,
  (p, n, x) => `Foi o aplicativo do banco que lembrou vocês do aniversário de ${x}, com uma oferta de crédito. Aceitaram a lembrança e recusaram o crédito.`,
  (p, n, x) => `O aniversário de ${x} passou, e o garçom foi quem perguntou se estavam comemorando alguma coisa. Vocês se olharam. Estavam.`
];
const aniversario = (G, p, r) => {
  const cs = casado(p, r), n = cs ? G.year - r.k : G.year - r.n;
  if (n < 1 || r.ay === G.year) return;
  // 25 e 50: os popups de bodas que já existem têm prioridade (veja afterYear)
  if (cs && BOD_T[n]) { if (n !== 25 && n !== 50) bodas(G, p, r, n); return; }
  if (!B.chance(cs ? 0.12 : n === 1 ? 0.5 : 0.14)) return;
  r.ay = G.year;
  const x = cs ? 'casamento' : 'namoro';
  if (G.prison || B.away()) { B.log(longe(G, p, n, false, x)); return; }
  // quem esqueceu há pouco lembra: esquecer todo ano era a mesma cena de novo
  const eu = G.year - (r.esY || 0) < 9 || B.chance(B.clamp(0.62 + (B.trait('romantico') ? 0.22 : 0) + (p.bond > 70 ? 0.08 : 0) - (B.trait('preguicoso') ? 0.12 : 0), 0.2, 0.95));
  const par = G.year - (r.peY || 0) >= 9 && B.chance(0.12);
  if (!eu) r.esY = G.year; if (par) r.peY = G.year;
  if (eu && !par) { r.le = (r.le | 0) + 1; B.bond(p, B.rand(3, 6)); B.stat('hap', 2); B.log(fp(cs ? 'lemC' : 'lemN', (cs ? LEMBROU_C : LEMBROU_N).map(f => f(p, n))), 'good'); return; }
  if (!eu && !par) { r.es = (r.es | 0) + 1; B.bond(p, -B.rand(4, 8)); B.stat('hap', -2); B.log(fp('esq', ESQUECI.map(f => f(p, n, x))), 'bad'); return; }
  if (eu) { r.pe = (r.pe | 0) + 1; B.bond(p, -1); B.stat('hap', -2); B.log(fp('esqP', ESQUECEU.map(f => f(p, n, x)))); return; }
  B.bond(p, 1); B.log(fp('esq2', ESQUECERAM.map(f => f(p, n, x))));
};
// viuvez: nas bodas "que seriam", uma linha (só para quem ficou sem par)
const QUASE = [
  p => `Você pôs a aliança de novo no dedo, só por hoje, e foi tomar café na padaria que ${F(p)} adorava.`,
  p => `Você comprou o bolo preferido de ${F(p)} e dividiu com os vizinhos, contando uma história ${dele(p)} pra cada um.`,
  () => 'Você abriu o álbum do casamento e passou a tarde nele, devagar, página por página.',
  p => `Você fez o prato de que ${F(p)} gostava e, desta vez, acertou o sal.`,
  p => `Você contou a alguém, na fila do pão, como conheceu ${F(p)}. A fila esperou a história acabar.`
];
const MARCO_V = [25, 40, 50, 60];
const marcoViuvo = G => G.npcs.some(p => !p.alive && p.rel === 'conjuge' && st(G).c[p.id] && typeof st(G).c[p.id].k === 'number' && MARCO_V.includes(G.year - st(G).c[p.id].k));
const viuvezDatas = G => {
  if (B.partner()) return;
  for (const p of G.npcs) {
    if (p.alive || p.rel !== 'conjuge') continue;
    const r = st(G).c[p.id];
    if (!r || typeof r.k !== 'number') continue;
    const n = G.year - r.k, dy = typeof p.deathYear === 'number' ? p.deathYear : null;
    if (!MARCO_V.includes(n) || dy == null || G.year - dy < 2) continue;
    const vw = Array.isArray(r.vw) ? r.vw : (r.vw = []);
    if (vw.includes(n)) continue;
    vw.push(n);
    B.stat('hap', 1);
    B.log(`Hoje você e ${F(p)} fariam ${anos(n)} de ${cas(p)}. ${fp('quase', QUASE.map(f => f(p)))}${temAp(r) && n % 20 !== 10 ? ` Por um segundo, quase ouviu um "${apMe(p, r)}" vindo da sala.` : ''}`);
    return;
  }
};

// ---------- ciclo anual ----------
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(G);
  // registros de quem não é mais par (ex, ex-cônjuge) saem; o cônjuge que faleceu fica, para a saudade
  for (const id of Object.keys(s.c)) {
    const q = G.npcs.find(x => x.id === id);
    if (!q || !((isPar(q) && q.alive) || (q.rel === 'conjuge' && !q.alive))) delete s.c[id];
  }
  const p = B.partner();
  if (!p) return;
  const r = fill(p, G);
  if (G.me.age < 18 || p.age < 18) return;
  aniversario(G, p, r);
}, 64);
B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  // bodas de prata e de ouro: se nenhum popup de bodas entrou neste ano, ficam no diário (e as de ouro ainda viram foto no álbum)
  const p = B.spouse();
  if (p && p.age >= 18 && G.me.age >= 18) {
    const r = fill(p, G), n = typeof r.k === 'number' ? G.year - r.k : -1;
    if ((n === 25 || n === 50) && r.ay !== G.year && !(Array.isArray(r.b) && r.b.includes(n))) bodas(G, p, r, n);
  }
  viuvezDatas(G);
});

// ======================================================================
// ROTINA DO LAR (só diário): apelidos, piada interna, a série, a louça, o controle remoto, as viagens
// no máximo uma linha de rotina a cada 2 anos, e cada tema com o seu intervalo
// ======================================================================
const par18 = () => { const p = B.partner(); return p && p.age >= 18 && B.G.me.age >= 18 ? p : null; };
const rot = G => { const s = st(G); return s.ly == null || G.year - s.ly >= 2; };
const cdOk = (G, id, n) => { const y = st(G).cd[id]; return y == null || G.year - y >= n; };
const ROT = [];
const rotEv = d => {
  const c0 = d.cond, s0 = d.setup, cd = d.cd || 3, novo = !!d.novo;
  delete d.cd; delete d.novo;
  d.once = false;
  if (d.min == null) d.min = 18;
  if (d.max == null) d.max = 110;
  d.cond = G => { const p = par18(); return livre(G) && rot(G) && cdOk(G, d.id, cd) && !!p && (!c0 || !!c0(G, p, fill(p, G))); };
  d.setup = G => {
    const p = par18(); if (!p || !rot(G)) return null;
    const r = fill(p, G);
    const c = s0 ? s0(G, p, r) : { p, r };
    if (!c) return null;
    const s = st(G); s.ly = G.year; s.cd[d.id] = G.year;
    return c;
  };
  ROT.push({ e: d, novo });
  return B.ev(d);
};

// ---------- apelidos ----------
rotEv({
  id: 'vd_apelido', p: 0.3, cd: 1, novo: true, icon: '🥰',
  cond: (G, p, r) => !temAp(r) && G.year - r.n >= 1,
  setup: (G, p, r) => { const i = B.rand(0, NICK.length - 1); let j = B.rand(0, NICK.length - 2); if (j >= i) j++; r.a = [i, j]; return { p, r }; },
  fx: (G, c) => {
    const p = c.p, r = c.r, par = apPar(p, r), me = apMe(p, r);
    B.bond(p, 2);
    return { t: fp('apN', [
      `${F(p)} começou a te chamar de "${me}" e você, sem perceber, passou a responder com "${par}". Pronto: virou oficial. A família pede para usarem só em casa.`,
      `O apelido nasceu num dia qualquer: você chamou ${F(p)} de "${par}" de brincadeira e ${ele(p)} devolveu com "${me}". Nunca mais ${os2(p)} usaram o nome de batismo dentro de casa.`,
      `${F(p)} salvou seu contato no celular como "${me} ❤️". Você salvou o contato ${dele(p)} como "${par}". Agora é assim que ${vcs2(p)} se chamam, até na frente do gerente do banco.`
    ]), c: 'good' };
  }
});
rotEv({
  id: 'vd_apelido_volta', p: 0.12, cd: 4, icon: '🥰',
  cond: (G, p, r) => temAp(r),
  setup: (G, p, r) => ({ p, r, k: kidFala(), n: B.pick(B.npcs('neto').filter(x => x.age >= 4)) || null }),
  fx: (G, c) => {
    const p = c.p, r = c.r, par = apPar(p, r), me = apMe(p, r);
    B.bond(p, 1);
    return fp('apV', [
      B.hasJob() && `${F(p)} te chamou de "${me}" no meio de uma chamada de vídeo do seu trabalho, com a câmera ligada. Agora a equipe inteira te chama assim.`,
      c.k && `${F(c.k)} perguntou por que vocês se chamam de "${par}" e "${me}". Ninguém soube explicar. Agora ${F(c.k)} chama vocês assim também.`,
      c.n && `${F(c.n)}, ${B.gp(c.n, 'seu neto', 'sua neta')}, acha que "${me}" é o seu nome de verdade. Você não corrigiu.`,
      `Numa briga séria sobre a fatura do cartão, ${F(p)} te chamou de "${me}" sem querer. ${Os2(p)} riram e a briga acabou ali.`,
      `Você chamou ${F(p)} de "${par}" em voz alta no meio do mercado. Duas pessoas olharam. Uma sorriu: pelo jeito, também chama alguém assim em casa.`,
      `O celular de ${F(p)} tocou na mesa do restaurante e a tela mostrou "${me} ❤️". O garçom sorriu. Você fingiu que não era com você.`
    ]);
  }
});

// ---------- piada interna ----------
rotEv({
  id: 'vd_piada', p: 0.2, cd: 1, novo: true, icon: '😂',
  cond: (G, p, r) => r.j == null && G.year - r.n >= 1,
  setup: (G, p, r) => { const ja = Object.values(st(G).c).map(x => x && x.j), L = JOKE.map((_, i) => i).filter(i => !ja.includes(i)); r.j = L.length ? B.pick(L) : B.rand(0, JOKE.length - 1); r.jy = G.year; return { p, r }; },
  fx: (G, c) => {
    const p = c.p, [fr, or] = JOKE[c.r.j];
    B.bond(p, 2); B.stat('hap', 2);
    return { t: fp('pjN', [
      `Nasceu uma piada interna: ${or}. Desde então, basta alguém dizer "${fr}" para ${vcs2(p)} caírem na risada e o resto da mesa ficar sem entender.`,
      `Tudo começou com ${or}. Pronto: "${fr}" virou o código secreto de ${vcs2(p)}. Para o resto do mundo é grego, e está ótimo assim.`,
      `A frase "${fr}" entrou para o dicionário de ${vcs2(p)}, por causa de ${or}. Basta um olhar e a crise de riso começa.`
    ]), c: 'good' };
  }
});
rotEv({
  id: 'vd_piada_volta', p: 0.1, cd: 5, icon: '😂',
  cond: (G, p, r) => r.j != null && !!JOKE[r.j],
  setup: (G, p, r) => ({ p, r, k: kidFala() }),
  fx: (G, c) => {
    const p = c.p, fr = JOKE[c.r.j][0], n = G.year - (c.r.jy || G.year);
    B.bond(p, 1); B.stat('hap', 1);
    return fp('pjV', [
      `Num almoço de família, alguém falou "${fr}" sem querer e ${vcs2(p)} tiveram uma crise de riso. Ninguém entendeu nada. Melhor assim.`,
      B.hasJob() && `${F(p)} te mandou só "${fr}" no meio do expediente. Você riu tanto que precisou fingir que era vídeo de gato.`,
      `No meio de uma discussão séria sobre dinheiro, ${F(p)} soltou um "${fr}". Acabou a discussão; ficou o riso.`,
      n >= 3 && `Já faz ${anos(n)} e a piada do "${fr}" continua funcionando. É praticamente o idioma oficial de ${vcs2(p)}.`,
      c.k && `${F(c.k)} perguntou o que é "${fr}". ${Vcs2(p)} tentaram explicar, falharam e choraram de rir. ${F(c.k)} saiu da sala balançando a cabeça.`
    ]);
  }
});

// ---------- a série do casal ----------
rotEv({
  id: 'vd_serie', p: 0.15, cd: 1, novo: true, icon: '📺',
  cond: (G, p, r) => r.s == null,
  setup: (G, p, r) => { r.s = B.rand(0, SERIE.length - 1); return { p, r }; },
  fx: (G, c) => {
    const p = c.p, s = SERIE[c.r.s];
    B.bond(p, 2); B.stat('hap', 1);
    return fp('srN', [
      `Você e ${F(p)} elegeram "${s}" como "a série de vocês". Regra sagrada: episódio novo, só com ${os2(p)} no sofá.`,
      `Depois de uma semana decidindo o que assistir, ${vcs2(p)} começaram "${s}" e não pararam mais. Virou "a série de vocês", com pipoca e pausa pra teoria.`
    ]);
  }
});
rotEv({
  id: 'vd_serie_volta', p: 0.1, cd: 4, icon: '📺',
  cond: (G, p, r) => r.s != null && !!SERIE[r.s],
  fx: (G, c) => {
    const p = c.p, s = SERIE[c.r.s];
    B.bond(p, 1); B.stat('hap', 2);
    return fp('srV', [
      `"${s}" ganhou mais uma temporada e ${vcs2(p)} maratonaram em dois dias, de pijama, dividindo uma pipoca de micro-ondas que queimou no meio.`,
      `"${s}" foi cancelada no melhor momento. Você e ${F(p)} ficaram de luto e assinaram um abaixo-assinado on-line. Não adiantou.`,
      `Você e ${F(p)} criaram uma teoria sobre o final de "${s}" tão elaborada que ficou melhor que o final de verdade.`,
      `"${s}" chegou ao último episódio. Você e ${F(p)} choraram no sofá como quem se despede de um parente distante.`,
      B.age() >= 60 && `${Vcs2(p)} resolveram reassistir "${s}" desde o começo. ${F(p)} jura que não lembra do final. Você lembra, mas faz cara de surpresa em todo episódio.`,
      `Lançaram um derivado de "${s}". Você e ${F(p)} acharam pior que a original e já estão no episódio 8.`
    ]);
  }
});

// ---------- a louça (lê o combinado feito em "Dividir as tarefas") ----------
rotEv({
  id: 'vd_louca', p: 0.12, cd: 3, icon: '🧽',
  cond: (G, p) => juntos(p),
  fx: (G, c) => {
    const p = c.p, r = c.r, d = r.d | 0;
    if (d === 4 && G.year - (r.dy || 0) <= 1) {
      B.bond(p, 1);
      return fp('lc4', [
        `A diarista virou a pessoa mais importante da casa. Você e ${F(p)} brigam menos e, quando brigam, é por coisas mais interessantes.`,
        `Na semana em que a diarista ficou doente, ${vcs2(p)} descobriram que ${pl(p, 'nenhum dos dois', 'nenhuma das duas')} sabe onde fica o rodo.`
      ]);
    }
    if (d === 4) { r.d = 0; B.bond(p, -1); return 'O contrato da diarista acabou e a louça voltou a ser assunto de discussão. Vocês já pesquisam lava-louças: dizem que ela não reclama.'; }
    if (d === 1) return fp('lc1', [
      `O combinado continua de pé: ${F(p)} cozinha e você lava. Foram uns trezentos jantares e trezentas pias cheias. Você virou especialista em panela de pressão.`,
      `${F(p)} inventou uma receita que usa todas as panelas da casa ao mesmo tempo. Você lavou tudo com a cara de quem vai cobrar isso depois.`
    ]);
    if (d === 2) return fp('lc2', [
      `Você cozinha, ${F(p)} lava. ${Ele(p)} só pede uma coisa: "menos panela, por favor". Você respondeu com uma feijoada.`,
      `${F(p)} lavou a louça o ano inteiro cantando a mesma música. Você já sabe a letra de cor e nem gosta da música.`
    ]);
    if (d === 3) return fp('lc3', [
      `A tabela de revezamento da geladeira já tem rasuras, setas, um "VOCÊ TROCOU COMIGO, LEMBRA?" e uma figurinha de unicórnio. Funciona do jeito de vocês.`,
      `Pela tabela, essa semana era sua. ${F(p)} lavou mesmo assim e anotou na geladeira: "você me deve uma". A dívida já está em catorze.`
    ]);
    B.bond(p, -1);
    return fp('lc0', [
      `A louça da pia virou território em disputa entre você e ${F(p)}. Ninguém lava, ninguém cede, e o último garfo limpo da casa foi visto na terça.`,
      `Na casa de ${vcs2(p)}, a regra da louça é simples: quem aguentar mais tempo sem lavar ganha. ${F(p)} está ganhando.`,
      `A pia acumulou tanta louça que ${F(p)} sugeriu comprar pratos novos em vez de lavar. Você quase topou.`
    ]);
  }
});

// ---------- o controle remoto ----------
rotEv({
  id: 'vd_controle', p: 0.06, cd: 6, icon: '🛋️',
  cond: (G, p) => juntos(p),
  fx: (G, c) => {
    const p = c.p, r = c.r;
    B.bond(p, 1);
    if (!Array.isArray(r.cr)) {
      r.cr = [B.rand(1, 2), G.year];
      return r.cr[0] === 1 ? `Ficou decidido, sem votação nenhuma: o controle remoto da sala é seu. ${F(p)} pode, no máximo, sugerir um canal. Com educação.`
        : `Ficou decidido, sem votação nenhuma: o controle remoto da sala é de ${F(p)}. Você pode, no máximo, sugerir um canal. Com educação.`;
    }
    const meu = r.cr[0] === 1;
    return fp('cr', [
      `O controle remoto continua ${meu ? 'sob a sua guarda' : 'sob a guarda de ' + F(p)} desde ${r.cr[1]}. Houve uma tentativa de golpe no Natal. Fracassou.`,
      meu ? `Você dormiu no sofá abraçad${oM()} ao controle remoto. ${F(p)} tentou pegar com cuidado e ouviu um "tô assistindo!" de olhos fechados.`
        : `${F(p)} dormiu no sofá abraçad${oP(p)} ao controle remoto. Você tentou pegar com cuidado e ouviu um "tô assistindo!" de olhos fechados.`
    ]);
  }
});

// ---------- viagens a dois (lembradas) ----------
rotEv({
  id: 'vd_viagem_lembra', p: 0.08, cd: 5, icon: '🧳',
  cond: (G, p, r) => Array.isArray(r.t) && r.t.some(x => G.year - x[1] >= 2),
  setup: (G, p, r) => { const t = B.pick(r.t.filter(x => G.year - x[1] >= 2)); return t ? { p, r, v: t[0] } : null; },
  fx: (G, c) => {
    const p = c.p, v = tripPh(c.v);
    B.bond(p, 2); B.stat('hap', 2);
    return fp('vg', [
      `Arrumando o armário, ${vcs2(p)} acharam o ímã de geladeira da viagem ${v}. Passaram a tarde lembrando e prometendo voltar.`,
      `${F(p)} ainda conta pra todo mundo da viagem ${v}. A cada versão, o perrengue fica maior e o hotel, mais chique.`,
      `Bateu saudade da viagem ${v}. Você e ${F(p)} abriram as fotos no celular e planejaram a volta. O orçamento respondeu "talvez".`
    ]);
  }
});

// os eventos automáticos disputam 3 vagas por ano com centenas de outros: aqui a rotina do casal ganha uma cadência própria
// (depois dos eventos do ano; no máximo 1 linha a cada 2 anos; o que ainda não existe, como o apelido, vem primeiro)
B.on('year', G => {
  if (!livre(G) || !par18() || !rot(G) || !B.chance(0.4)) return;
  const el = ROT.filter(x => { try { return x.e.cond(G); } catch (er) { return false; } });
  if (!el.length) return;
  const nv = el.filter(x => x.novo);
  B.fireEvent(B.pick(nv.length ? nv : el).e);
}, 92);

// ---------- saudade: o apelido, a piada e a série voltam como lembrança ----------
const viuvoDe = G => {
  const ds = G.npcs.filter(p => !p.alive && p.rel === 'conjuge' && typeof p.deathYear === 'number' && G.year - p.deathYear >= 3 && st(G).c[p.id]);
  ds.sort((a, b) => b.deathYear - a.deathYear);
  return ds[0] || null;
};
const VIUVO = B.ev({
  id: 'vd_viuvo', min: 20, max: 120, p: 0.15, once: false, icon: '🕯️',
  cond: G => { const s = st(G); if (!livre(G) || B.partner() || (s.lw != null && G.year - s.lw < 4) || marcoViuvo(G)) return false; const p = viuvoDe(G); return !!p && (s.c[p.id].vm | 0) < 4; },
  setup: G => { const p = viuvoDe(G); if (!p) return null; const r = st(G).c[p.id]; r.vm = (r.vm | 0) + 1; st(G).lw = G.year; return { p, r }; },
  fx: (G, c) => {
    const p = c.p, r = c.r, t = Array.isArray(r.t) && r.t.length ? B.pick(r.t)[0] : null;
    B.stat('hap', 2);
    return fp('vv', [
      temAp(r) && `Na fila da padaria, alguém chamou outra pessoa de "${apMe(p, r)}". Você virou na hora, por reflexo: era assim que ${F(p)} te chamava. Sorriu pro estranho e levou um pão a mais, por costume.`,
      temAp(r) && `No celular antigo, o contato de ${F(p)} continua salvo como "${apPar(p, r)}". Você nunca teve coragem de mudar. Nem vai ter.`,
      r.j != null && JOKE[r.j] && `Alguém falou "${JOKE[r.j][0]}" numa conversa qualquer e você riu alto, sozinh${oM()}, de uma piada que só ${F(p)} entenderia.`,
      r.s != null && SERIE[r.s] && `Lançaram um episódio especial de "${SERIE[r.s]}". Você assistiu com a almofada de ${F(p)} do lado e não contou o final pra ninguém.`,
      t && `Você achou o ímã de geladeira da viagem ${tripPh(t)} e passou a tarde lembrando de ${F(p)} reclamando do calor e tirando foto de tudo.`,
      `Você ainda chama a poltrona da sala de "a poltrona de ${F(p)}". Ninguém senta nela. Às vezes, você senta.`
    ]);
  }
});
B.on('year', G => { if (G && G.me && G.me.age >= 20 && B.chance(0.3)) { let ok = false; try { ok = VIUVO.cond(G); } catch (er) { ok = false; } if (ok) B.fireEvent(VIUVO); } }, 93);

// ======================================================================
// CRISES E RECONCILIAÇÕES (popups raros: no máximo 1 deste pacote a cada 4 anos)
// a separação, se vier, vem pelo caminho que já existe (relação muito baixa → término ou divórcio no ciclo anual)
// ======================================================================
const popOk = G => { const s = st(G); return s.py == null || G.year - s.py >= 4; };
const usePop = G => { st(G).py = G.year; };
const DRA = ['Dra. Sueli', 'Dra. Matilde', 'Dra. Rosângela', 'Dra. Lúcia', 'Dra. Vera'];
const planoNota = () => (B.G.flags && B.G.flags.plan ? ' O plano de saúde não cobriu: "terapia de casal, só particular", explicou a atendente.' : '');

B.ev({
  id: 'vd_crise7', min: 24, max: 100, p: 0.35, once: false,
  cond: G => { const p = B.spouse(); if (!p || !livre(G) || !popOk(G) || p.age < 18 || p.bond >= 85) return false; const r = fill(p, G); const n = typeof r.k === 'number' ? G.year - r.k : -1; return n >= 6 && n <= 8 && !r.c7; },
  setup: G => {
    const p = B.spouse(); if (!p) return null;
    fill(p, G).c7 = G.year; usePop(G);
    return { p, tema: B.pick(['vocês discutem até por causa da tampa da pasta de dente', 'as conversas viraram listas de compras', `${F(p)} anda respondendo tudo com "aham"`, 'o "boa noite" virou um joinha no celular, mesmo morando na mesma casa']) };
  },
  icon: '📉', title: 'A crise dos sete anos',
  text: (G, c) => `Sete anos de casamento com ${F(c.p)}, e a famosa crise dos sete anos resolveu aparecer: ${c.tema}. Ninguém fala em separação, mas o clima da casa anda mais frio que a geladeira.`,
  choices: [
    { t: () => `Propor terapia de casal (${R$(P$(2400))})`, cond: () => B.cash() >= P$(2400), fx: (G, c) => {
      if (!B.pay(P$(2400))) return { t: 'Na hora de pagar, o dinheiro não deu. Vocês combinaram de conversar mais, de graça, enquanto isso.', c: 'bad' };
      const r = rec(c.p); r.tp = (r.tp | 0) + 1; r.tY = G.year;
      B.bond(c.p, 12); B.stat('hap', 5);
      return { t: `Oito sessões com a ${B.pick(DRA)}. Na primeira, ${pl(c.p, 'cada um', 'cada uma')} sentou numa ponta do sofá. Na oitava, ${vcs2(c.p)} já sabiam pedir em vez de reclamar, e ${F(c.p)} até elogiou o seu jeito de lavar a louça. Crise dos sete anos: superada.${planoNota()}`, c: 'good' };
    } },
    { t: (G, c) => `Uma viagem só de ${vcs2(c.p)}, sem celular (${R$(P$(2500))})`, cond: () => B.cash() >= P$(2500), fx: (G, c) => {
      if (!B.pay(P$(2500))) return { t: 'O cartão recusou a reserva do chalé. A viagem virou um piquenique na praça. Até que foi bom.', c: 'bad' };
      addTrip(c.p, 'Chalé na serra', G); B.bond(c.p, 10); B.stat('hap', 6); B.incFlag('trips');
      return { t: `Três dias num chalé na serra, sem sinal de celular. No primeiro, ${vcs2(c.p)} sofreram de abstinência. No segundo, conversaram como não conversavam havia anos. No terceiro, ninguém queria voltar.`, c: 'good' };
    } },
    { t: 'Conversar na varanda até de madrugada', fx: (G, c) => {
      if (L(0.55 + c.p.bond / 300)) { B.bond(c.p, 8); B.stat('hap', 3); return { t: `Vocês sentaram na varanda com duas xícaras de café e falaram tudo: o que cansou, o que faltou, o que ainda dá certo. Às 3h, ${F(c.p)} disse: "a gente ainda é um time". Melhor "boa noite" em meses.`, c: 'good' }; }
      B.bond(c.p, -6); B.stat('hap', -3);
      return { t: `A conversa na varanda virou a lista completa de mágoas desde ${fill(c.p).n}. ${Vcs2(c.p)} dormiram de costas ${pl(c.p, 'um para o outro', 'uma para a outra')} por uma semana.`, c: 'bad' };
    } },
    { t: 'Fingir que está tudo bem', fx: (G, c) => { B.bond(c.p, -8); B.stat('hap', -4); return { t: 'Você decidiu fingir que estava tudo bem. A crise agradeceu e ficou morando com vocês, quietinha, no quarto de hóspedes.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'vd_casa_mae', min: 20, max: 95, p: 0.12, once: false,
  cond: G => { const p = B.partner(); if (!p || !livre(G) || !popOk(G) || p.age < 18 || G.me.age < 18 || !juntos(p) || p.bond >= 45) return false; const r = fill(p, G); return !r.cm && G.year - r.n >= 1; },
  setup: G => {
    const p = B.partner(); if (!p) return null;
    fill(p, G).cm = G.year; usePop(G);
    return { p, s: sogroDe(p, 'f') || sogroDe(p, 'm'), tema: B.pick(['da fatura do cartão', 'de quem esqueceu de pagar a conta de luz', 'das férias (praia ou serra?)', 'do volume da TV às 23h', 'do jeito certo de dobrar toalha']) };
  },
  icon: '🧳', dx: 'Uns dias longe de casa', title: 'Uns dias fora',
  text: (G, c) => `Depois de uma briga feia por causa ${c.tema}, ${F(c.p)} fez uma mala pequena, disse "vou passar uns dias fora" e foi para ${c.s ? `a casa ${B.gp(c.s, 'do pai', 'da mãe')}, ${dona(c.s)}` : `a casa de ${B.gp(c.p, 'um amigo', 'uma amiga')}`}. A sua casa ficou silenciosa e com cheiro de briga mal resolvida.`,
  choices: [
    { t: 'Ir buscar com flores e um pedido de desculpas', fx: (G, c) => {
      const fl = B.pay(P$(120));
      if (L(0.5 + c.p.bond / 100)) { B.bond(c.p, 10); B.stat('hap', 4); return { t: `Você apareceu na porta com ${fl ? 'flores' : 'flores colhidas no canteiro da praça'} e um pedido de desculpas ensaiado no espelho. ${c.s && c.s.alive ? `${dona(c.s)} abriu, te olhou de cima a baixo e disse: "Demorou, hein?"` : `${F(c.p)} abriu a porta tentando segurar o sorriso.`} No fim da tarde, ${vcs2(c.p)} voltaram pra casa de mãos dadas.`, c: 'good' }; }
      B.bond(c.p, 2);
      return `${F(c.p)} aceitou as flores, mas não voltou ainda: "preciso pensar". Voltou uma semana depois, sem as flores e com uma lista de condições.`;
    } },
    { t: (G, c) => `Ligar ${B.gp(c.s, 'pro sogro', 'pra sogra')} e pedir ajuda`, cond: (G, c) => !!(c.s && c.s.alive), fx: (G, c) => {
      if (L(0.6)) { B.bond(c.p, 7); B.bond(c.s, 4); return { t: `${dona(c.s)} ouviu tudo, deu um pouco de razão a cada lado, serviu um café bem forte e mandou ${F(c.p)} de volta pra casa com uma marmita "pra ${vcs2(c.p)}".`, c: 'good' }; }
      B.bond(c.p, -4); B.bond(c.s, -3);
      return { t: `${dona(c.s)} ficou do lado de ${F(c.p)} e ainda te deu um sermão de quarenta minutos ao telefone. ${F(c.p)} só voltou dez dias depois, mais ${B.gp(c.p, 'convencido', 'convencida')} do que nunca.`, c: 'bad' };
    } },
    { t: (G, c) => `Esperar ${ele(c.p)} voltar sozinh${oP(c.p)}`, fx: (G, c) => {
      if (L(0.5)) { B.bond(c.p, 3); return `Três dias depois, ${F(c.p)} voltou com a mala e um pote de doce de leite. Ninguém pediu desculpas; ${os2(c.p)} pediram pizza. Às vezes, isso basta.`; }
      B.bond(c.p, -5);
      return { t: `${F(c.p)} demorou duas semanas pra voltar. Voltou, mas a conversa ficou pela metade, esperando o próximo round.`, c: 'bad' };
    } },
    { t: 'Aproveitar a casa só pra você', fx: (G, c) => { B.bond(c.p, -10); B.stat('hap', 2); return { t: `Você jantou cereal, deixou a toalha molhada na cama e dominou o controle remoto. Foi ótimo por dois dias. No terceiro, a casa ficou grande demais. ${F(c.p)} voltou depois de uma semana e reparou em cada sinal do seu "aproveitar".`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'vd_aposentados', min: 58, max: 100, p: 0.25, once: false,
  cond: G => { const p = B.spouse(); if (!p || !livre(G) || !popOk(G) || !G.flags.retired || !aposentou(p)) return false; const r = fill(p, G); return !r.ap && typeof r.k === 'number' && G.year - r.k >= 10; },
  setup: G => {
    const p = B.spouse(); if (!p) return null;
    fill(p, G).ap = G.year; usePop(G);
    const h = B.shuffle(['na hidroginástica', 'no coral do bairro', 'no clube de dominó', 'na aula de pintura', 'no grupo de caminhada', 'no clube de xadrez da praça']);
    return { p, h1: h[0], h2: h[1] };
  },
  icon: '🏡', title: (G, c) => `O dia inteiro ${jt(c.p)}`,
  text: (G, c) => `Agora você e ${F(c.p)} estão ${pl(c.p, 'aposentados', 'aposentadas')}. Pela primeira vez em décadas, ${vcs2(c.p)} passam o dia inteiro na mesma casa. No terceiro dia, ${F(c.p)} já tinha reorganizado a sua gaveta de meias "pra ajudar".`,
  choices: [
    { t: (G, c) => `${pl(c.p, 'Cada um', 'Cada uma')} arruma um programa fora de casa`, fx: (G, c) => { B.bond(c.p, 4); B.stat('hap', 5); return { t: `Você entrou ${c.h1}; ${F(c.p)}, ${c.h2}. No jantar, ${pl(c.p, 'cada um', 'cada uma')} chega com uma fofoca nova. O casamento agradece.`, c: 'good' }; } },
    { t: (G, c) => `Fazer tudo ${jt(c.p)}`, fx: (G, c) => {
      if (L(0.5)) { B.bond(c.p, 8); B.stat('hap', 4); return { t: `${Vcs2(c.p)} viraram dupla inseparável: feira, banco, médico e novela. No mercado, já são conhecid${pl(c.p, 'os', 'as')} como "o casal do carrinho".`, c: 'good' }; }
      B.bond(c.p, -2); B.stat('hap', 1);
      return `Na segunda semana fazendo tudo ${jt(c.p)}, vocês discutiram 25 minutos no mercado sobre a marca do sabão em pó. Combinaram de ir em dias alternados.`;
    } },
    { t: 'Dividir a casa em territórios', fx: (G, c) => { B.bond(c.p, 3); B.stat('hap', 3); return { t: `Ficou combinado: a sala é sua até as 18h; depois, é de ${F(c.p)}. A cozinha virou zona desmilitarizada e a varanda, área neutra. A paz voltou, com fronteiras.`, c: 'good' }; } }
  ]
});

// ======================================================================
// AÇÕES NO MENU DA PESSOA (par adulto; cada uma 1x por ano)
// o people.js já tem encontro, noite romântica, presente, viagem, pedido e divórcio; o relations.js tem jantar surpresa,
// DR, serenata e renovar os votos. Aqui entra o que faltava.
// ======================================================================
const lembrar = p => {
  if (!B.limit('vd_lembrar_' + p.id, 1)) return busy;
  const G = B.G, r = fill(p, G), op = [];
  const nN = G.year - r.n;
  op.push(nN >= 1 ? `do dia em que ${vcs2(p)} começaram a namorar, lá em ${r.n}` : `do primeiro encontro de ${vcs2(p)}, há poucos meses`);
  if (typeof p.met === 'number' && p.met < yAge(G, r.n) && p.met >= 4) op.push(`do dia em que ${vcs2(p)} se conheceram, em ${G.year - (G.me.age - p.met)}, quando ninguém imaginava nada`);
  if (casado(p, r) && r.k < G.year) op.push(`do dia do casamento, em ${r.k}${r.w != null && W_TIPO[r.w] ? ` (${W_TIPO[r.w]})` : ''}`);
  const mN = momOf(G, new RegExp('^Ficou noiv[oa] de ' + escRe(p.first) + '$'));
  if (mN && mN.year >= r.n && mN.year < G.year) op.push(`do pedido de casamento, em ${mN.year}`);
  if (Array.isArray(r.t) && r.t.length && r.t[0][1] < G.year) op.push(`da primeira viagem a dois, ${tripPh(r.t[0][0])}, em ${r.t[0][1]}`);
  if (nN >= 2) op.push(fp('lbX', [
    `do primeiro "eu te amo" de ${vcs2(p)}, dito sem querer no meio de um almoço`,
    `da primeira briga de ${vcs2(p)}, por um motivo que ${pl(p, 'nenhum dos dois', 'nenhuma das duas')} lembra mais`,
    `da primeira vez que ${ele(p)} cozinhou pra você (e o arroz queimou no fundo)`,
    `do primeiro beijo, desajeitado, com o nariz batendo no meio do caminho`
  ]));
  const k = filhosDe(p).filter(x => x.alive && x.rel === 'filho').sort((a, b) => b.age - a.age)[0];
  if (k) op.push(`do dia em que ${F(k)} chegou e virou a vida de ${vcs2(p)} de cabeça pra baixo`);
  const desc = B.pick(op);
  const exs = B.npcs(['ex', 'excon']).filter(x => x.id !== p.id && x.age >= 18);
  if (exs.length && L(0.08 + (B.trait('ansioso') ? 0.08 : 0) + (B.me().int < 35 ? 0.06 : 0))) {
    const ex = B.pick(exs);
    B.bond(p, -6);
    return { t: `Você começou a lembrar, ${B.g('todo', 'toda')} emocionad${oM()}, de um passeio inesquecível na praia... que foi com ${F(ex)}, ${seu(ex)} ex. ${F(p)} percebeu antes de você. Climão de três dias.`, icon: '😬', c: 'bad' };
  }
  r.le = (r.le | 0) + 1;
  if (L(0.12)) {
    B.bond(p, 2); B.stat('hap', 2);
    return { t: `Você lembrou ${F(p)} ${desc}, ${fp('lbF', [
      `mas trocou o ano, o lugar e o dia da semana. ${F(p)} corrigiu tudo, com data e previsão do tempo, e riu da sua memória de peixinho.`,
      `e jurou que estava chovendo. ${F(p)} jurou que fazia sol. A discussão sobre o tempo daquele dia já dura uma semana, e é a briga mais gostosa do ano.`,
      `e contou tudo com tanta emoção que inventou uns detalhes no caminho. ${F(p)} deixou passar: a versão nova ficou mais bonita.`
    ])}`, icon: '📅' };
  }
  B.bond(p, B.rand(5, 9) + (B.trait('romantico') ? 2 : 0)); B.stat('hap', B.rand(2, 4));
  return { t: `Você lembrou ${F(p)} ${desc}. ${fp('lbR', [
    `${F(p)} ficou com os olhos marejados: "Achei que você nem lembrava."`,
    `${F(p)} completou a história com detalhes que você tinha esquecido, inclusive a roupa que você usava. Vocês passaram a noite nisso.`,
    `${F(p)} abriu o celular e achou uma foto daquele dia. ${Vcs2(p)} riram do seu cabelo por meia hora.`,
    `${F(p)} não disse nada, só te deu um abraço demorado. Às vezes é isso.`
  ])}`, icon: '📅', c: 'good' };
};

const descD = (p, r) => {
  const d = r.d | 0;
  if (d === 1) return `${F(p)} cozinha e você lava`;
  if (d === 2) return `você cozinha e ${F(p)} lava`;
  if (d === 3) return 'tabela de revezamento na geladeira';
  if (d === 4) return B.G.year - (r.dy || 0) <= 1 ? 'diarista uma vez por semana' : 'diarista (o contrato já acabou)';
  return '';
};
const tarefas = async p => {
  if (B.used('vd_tarefas_' + p.id)) return busy;
  const G = B.G, r = fill(p, G), dia = P$(9600);
  const opts = [
    { t: `Eu lavo a louça, ${F(p)} cozinha`, d: 1 },
    { t: `${F(p)} lava a louça, eu cozinho`, d: 2 },
    { t: 'Tabela de revezamento na geladeira', d: 3 },
    { t: `Contratar uma diarista · ${R$(dia)}/ano`, d: 4 }
  ];
  const atual = descD(p, r);
  const i = await UI().modal({ icon: '🧽', title: 'Dividir as tarefas', text: `${atual ? `O combinado de hoje: ${atual}.` : `Na casa de ${vcs2(p)}, ainda não existe combinado: a louça é de quem cansar primeiro.`} Como fica daqui pra frente?`, choices: opts.map(o => ({ t: o.t })).concat([{ t: 'Deixar como está' }]) });
  if (i == null || i >= opts.length) return null;
  if (!B.limit('vd_tarefas_' + p.id, 1)) return busy;
  const o = opts[i];
  if (o.d === 4 && !B.pay(dia)) return { t: `A diarista custaria ${R$(dia)} por ano. O orçamento respondeu: "lava você".`, icon: '💸' };
  const novo = (r.d | 0) !== o.d || o.d === 4;
  r.d = o.d; if (o.d === 4) r.dy = G.year;
  if (!novo) { B.bond(p, 1); return { t: `O combinado continua o mesmo (${descD(p, r)}), agora renovado em voz alta. ${F(p)} lembrou das duas vezes em que você furou. Você lembrou de três ${dele(p)}.`, icon: '🧽' }; }
  B.stat('hap', 2);
  if (o.d === 1) { B.bond(p, 4); return { t: `Acordo fechado: ${F(p)} cozinha, você lava. ${B.pick(['Assinaram num guardanapo.', 'Teve até aperto de mão.', `${F(p)} já avisou que usa muita panela.`])}`, icon: '🧽', c: 'good' }; }
  if (o.d === 2) {
    if (L(0.6 + p.bond / 300)) { B.bond(p, 4); return { t: `${F(p)} topou lavar a louça se você cozinhar. Primeira cláusula do contrato: "panela de pressão conta como três".`, icon: '🧽', c: 'good' }; }
    B.bond(p, 1);
    return { t: `${F(p)} topou... e na primeira semana já pediu revisão do contrato. Ficou num meio-termo: ${ele(p)} lava os copos; você, o resto.`, icon: '🧽' };
  }
  if (o.d === 3) { B.bond(p, 3); return { t: 'Vocês fizeram uma tabela de revezamento com ímãs coloridos e um espaço para "reclamações formais". No primeiro dia, a coluna de reclamações já estava cheia. A pia, vazia.', icon: '🧽', c: 'good' }; }
  B.bond(p, 3);
  return { t: `Vocês contrataram uma diarista uma vez por semana (${R$(dia)} no ano). A paz voltou ao lar; o dinheiro, nem tanto.`, icon: '🧽', c: 'good' };
};

const SURP = [
  { c: 0, cond: p => juntos(p), t: p => `Você espalhou bilhetinhos pela casa toda: no pote de café, na gaveta de meias, dentro do sapato. ${F(p)} achou o último três dias depois, dentro do micro-ondas, e mandou um áudio de quatro minutos.` },
  { c: 0, t: (p, r) => `Você escondeu um bilhete no bolso do casaco de ${F(p)}: "${apOu(p, r)}, só passando pra lembrar que eu te amo." ${Ele(p)} leu na fila do banco e mandou uma foto da própria cara de ${B.gp(p, 'bobo', 'boba')}.` },
  { c: 0, t: p => `Você montou uma playlist com uma música de cada fase de ${vcs2(p)}, com capa e tudo. ${F(p)} escutou no caminho e chegou em casa com o olho vermelho, "por causa da poeira".` },
  { c: 60, cond: p => !!p.job && !/Aposent|Desempreg/.test(p.job), t: (p, r) => `Você foi buscar ${F(p)} no trabalho com o lanche preferido ${dele(p)} e uma plaquinha escrita "${apOu(p, r)}". Os colegas ${dele(p)} aplaudiram. ${F(p)} fingiu vergonha e adorou.` },
  { c: 40, cond: p => juntos(p), t: p => `Você acordou mais cedo e levou café da manhã na cama para ${F(p)}: pão na chapa, suco e uma flor emprestada do canteiro do vizinho. Só derrubou o suco uma vez.` },
  { c: 120, t: (p, r) => `Você mandou ampliar e emoldurar uma foto de ${vcs2(p)} de ${r.n}. ${F(p)} riu do seu cabelo na foto e pendurou o quadro no lugar mais visível da sala.` },
  { c: 350, cond: () => B.age() <= 75, t: p => `Ingressos surpresa para o show de uma banda cover que ${F(p)} amava na adolescência. ${Vcs2(p)} cantaram todas, desafinaram todas e voltaram sem voz.` },
  { c: 90, cond: p => !!sogroDe(p), t: p => { const s = sogroDe(p); return `Você pediu escondido a receita do bolo de fubá ${B.gp(s, 'do sogro', 'da sogra')}, ${dona(s)}, e fez para ${F(p)}. ${Ele(p)} provou e disse: "Tá quase igual." Vindo ${dele(p)}, é o maior elogio possível.`; } },
  { c: 150, t: p => `Você recriou o primeiro encontro de ${vcs2(p)}: mesma comida, mesma música, mesmo nervosismo. ${F(p)} percebeu na hora e lembrou de detalhes que você já tinha esquecido.` },
  { c: 120, t: p => `Numa terça-feira qualquer, você apareceu com flores, sem motivo nenhum. ${F(p)} desconfiou na hora: "O que você aprontou?" Nada. Era só amor mesmo.` }
];
const surpresa = p => {
  if (!B.limit('vd_surpresa_' + p.id, 1)) return busy;
  const r = fill(p);
  const ok = SURP.filter(s => !s.cond || s.cond(p));
  let s = B.freshPick('vd_surp', ok);
  if (s.c && !B.pay(P$(s.c))) { s = B.pick(ok.filter(x => !x.c)); if (!s) return { t: 'Sem dinheiro nem pra surpresa. Ficou só a intenção (e um abraço, que é de graça).', icon: '💸' }; }
  if (L(0.14)) {
    B.bond(p, 2);
    return { t: fp('sfail', [
      `A surpresa foi descoberta antes da hora: você deixou a aba do site aberta no computador. ${F(p)} fingiu surpresa tão mal que ${vcs2(p)} caíram na risada.`,
      `${F(p)} chegou mais cedo e te pegou no meio da preparação, com farinha até a sobrancelha. Meia surpresa, amor inteiro.`,
      `Você descobriu da pior forma que ${F(p)} odeia surpresas. ${Ele(p)} amou a intenção, mas pediu aviso prévio de 24 horas da próxima vez.`
    ]), icon: '🎁' };
  }
  B.bond(p, B.rand(5, 9)); B.stat('hap', B.rand(2, 4));
  return { t: s.t(p, r) + (s.c ? ` (${R$(P$(s.c))})` : ''), icon: '🎁', c: 'good' };
};

const terapia = async p => {
  if (B.used('vd_terapia_' + p.id)) return { t: 'Vocês já fizeram terapia de casal este ano. A terapeuta mandou um "bom trabalho" e pediu um respiro.', icon: '🛋️' };
  const G = B.G, c = P$(2400);
  const ok = await UI().confirm('Terapia de casal', `Oito sessões com uma terapeuta de casais: ${R$(c)}.${G.flags && G.flags.plan ? ' O plano de saúde não cobre terapia de casal.' : ''} Propor a ${F(p)}?`, 'Propor', 'Agora não', '🛋️');
  if (!ok) return null;
  if (!B.limit('vd_terapia_' + p.id, 1)) return busy;
  const r = fill(p, G);
  const crise = (r.c7 && G.year - r.c7 <= 2) || (r.cm && G.year - r.cm <= 2) || p.bond < 45;
  if (!L((crise ? 0.75 : 0.6) + (p.bond > 70 ? 0.1 : 0))) {
    B.bond(p, -2);
    return { t: fp('tpNao', [
      `${F(p)} disse que "terapia é pra quem tem problema". Vocês discutiram isso por duas horas, o que meio que provou o seu ponto.`,
      `${F(p)} achou que a proposta era uma indireta. Era. Ficou pra outra hora.`
    ]), icon: '🛋️', c: 'bad' };
  }
  if (!B.pay(c)) return { t: `${F(p)} topou, mas as oito sessões custam ${R$(c)} e o dinheiro não deu. Vocês combinaram de juntar e de conversar mais enquanto isso.`, icon: '💸' };
  r.tp = (r.tp | 0) + 1; r.tY = G.year;
  const dra = B.pick(DRA), x = Math.random();
  if (x < 0.55) {
    B.bond(p, B.rand(10, 14)); B.stat('hap', 4);
    return { t: fp('tpA', [
      `Oito sessões com a ${dra}. Na primeira, ${vcs2(p)} sentaram nas pontas do sofá. Na última, já sabiam dizer "quando acontece isso, eu sinto aquilo" sem revirar os olhos. ${F(p)} disse que foi o dinheiro mais bem gasto do ano.`,
      `A ${dra} passou uma lição de casa: dez minutos por dia de conversa sem celular. Na primeira semana foi constrangedor; na quarta, ${vcs2(p)} já passavam de uma hora. ${F(p)} chamou de "o melhor investimento de ${vcs2(p)}".`,
      `Na terapia com a ${dra}, ${F(p)} disse coisas que guardava havia anos, e você ouviu sem se defender. Doeu, ajudou e terminou num abraço no estacionamento.`
    ]) + planoNota(), icon: '🛋️', c: 'good' };
  }
  if (x < 0.85) {
    B.bond(p, 6); B.stat('hap', 2);
    return { t: fp('tpB', [
      `A terapia com a ${dra} rendeu uma descoberta científica: ${vcs2(p)} só brigam com fome. Agora toda sexta tem lanche às 18h, e a paz voltou ao lar.`,
      `A ${dra} ensinou a regra do "tempo": no meio da briga, quem pedir "tempo" ganha dez minutos de silêncio. Você e ${F(p)} usaram tanto que a palavra virou piada da casa.`
    ]) + planoNota(), icon: '🛋️', c: 'good' };
  }
  B.bond(p, 5); B.stat('hap', 3);
  return { t: fp('tpC', [
    `Na quarta sessão, a ${dra} ficou do lado de ${F(p)}. Na quinta, do seu. Na sexta, confessou que também briga em casa por causa da louça. Vocês saíram de lá quase ${pl(p, 'amigos', 'amigas')} dela.`,
    `A ${dra} pediu que cada lado listasse três manias do outro. ${F(p)} entregou duas páginas. Você também. A sessão virou stand-up e ${vcs2(p)} saíram rindo de si mesm${pl(p, 'os', 'as')}.`
  ]) + planoNota(), icon: '🛋️', c: 'good' };
};

// ======================================================================
// NOSSA HISTÓRIA (cônjuge, vivo ou falecido; namoro e noivado a partir de 2 anos)
// ======================================================================
const avatar = p => { try { return B.avatar ? B.avatar(p) : ''; } catch (e) { return ''; } };
const resumo = (p, G = B.G) => {
  const r = fill(p, G), n = Math.max(0, fimDe(p, G) - r.n);
  if (!p.alive) return `${B.cap(jt(p))} por ${n >= 1 ? anos(n) : 'menos de um ano'}`;
  return n >= 1 ? `${B.cap(jt(p))} há ${anos(n)}` : `${B.cap(jt(p))} há menos de um ano`;
};
const viewHist = id => {
  const G = B.G, p = B.npc(id);
  if (!G || !p) return { title: 'Nossa história', items: [{ empty: 'Essa história ficou para trás.' }] };
  const r = fill(p, G), vivo = p.alive, items = [];
  const ida = y => { const a = yAge(G, y); return a >= 0 ? ` · você tinha ${anos(a)}` : ''; };
  items.push({ h: 'Os capítulos' });
  const cq = B.sys.encontro && B.sys.encontro.capitulo && B.sys.encontro.capitulo(G, p); // o primeiro encontro que foi jogado
  if (cq) items.push(cq);
  else if (typeof p.met === 'number' && p.met >= 4 && p.met < yAge(G, r.n)) { const y = G.year - (G.me.age - p.met); items.push({ icon: '👋', t: 'Se conheceram', s: `${y}${ida(y)}` }); }
  items.push({ icon: '💘', t: 'Começaram a namorar', s: `${r.n}${ida(r.n)}` });
  const mN = momOf(G, new RegExp('^Ficou noiv[oa] de ' + escRe(p.first) + '$'));
  if (mN && typeof mN.year === 'number' && mN.year >= r.n) items.push({ icon: '💍', t: 'Noivado', s: `${mN.year}` });
  if (casado(p, r)) items.push({ icon: '💒', t: 'Casamento', s: `${r.k}${r.w != null && W_TIPO[r.w] ? ' · ' + W_TIPO[r.w] : ''}` });
  if (typeof p.rlVows === 'number') items.push({ icon: '🔁', t: 'Renovação dos votos', s: `${G.year - (G.me.age - p.rlVows)}` });
  if (Array.isArray(r.b) && r.b.length && casado(p, r)) items.push({ icon: '🥂', t: 'Bodas', s: lista(r.b.slice().sort((a, b) => a - b).filter(n => BOD[n]).map(n => `${BOD[n]} (${r.k + n})`)) });
  const so = [];
  if (temAp(r)) so.push({ icon: '🥰', t: 'Apelidos', s: `Você ${vivo ? 'chama' : 'chamava'} ${F(p)} de "${apPar(p, r)}"; ${F(p)} ${vivo ? 'te chama' : 'te chamava'} de "${apMe(p, r)}"` });
  if (r.j != null && JOKE[r.j]) so.push({ icon: '😂', t: 'A piada interna', s: `"${JOKE[r.j][0]}", por causa de ${JOKE[r.j][1]}` });
  if (r.s != null && SERIE[r.s]) so.push({ icon: '📺', t: 'A série de vocês', s: `"${SERIE[r.s]}"` });
  if (r.d) so.push({ icon: '🧽', t: 'A louça', s: B.cap(descD(p, r)) });
  if (Array.isArray(r.cr)) so.push({ icon: '🛋️', t: 'O controle remoto', s: r.cr[0] === 1 ? `Com você desde ${r.cr[1]}` : `Com ${F(p)} desde ${r.cr[1]}` });
  if (Array.isArray(r.t) && r.t.length) so.push({ icon: '✈️', t: 'Viagens a dois', s: lista(r.t.map(x => `${x[0]} (${x[1]})`)) });
  const kx = B.sys.casal && B.sys.casal.item && B.sys.casal.item(G, p); // a briga eterna e as manias (casal.js)
  if (kx) so.push(kx);
  const ks = filhosDe(p);
  if (ks.length) so.push({ icon: '👶', t: ks.length > 1 ? 'Filhos' : B.gp(ks[0], 'Filho', 'Filha'), s: lista(ks.map(k => F(k))) });
  if (so.length) items.push({ h: 'Só vocês entendem' }, ...so);
  const tp = [];
  const datas = [r.le ? `${r.le} lembrada${r.le > 1 ? 's' : ''}` : '', r.es ? `${r.es} esquecida${r.es > 1 ? 's' : ''} por você` : '', r.pe ? `${r.pe} esquecida${r.pe > 1 ? 's' : ''} por ${F(p)}` : ''].filter(Boolean);
  if (datas.length) tp.push({ icon: '📅', t: 'Datas especiais', s: B.cap(lista(datas)) });
  const cr = [r.dr ? (r.dr === 1 ? 'uma DR' : `${r.dr} DRs`) : '', r.ci ? (r.ci === 1 ? 'uma crise de ciúmes' : `${r.ci} crises de ciúmes`) : '', r.c7 ? `a crise dos sete anos (${r.c7})` : '', r.cm ? `uns dias de ${F(p)} fora de casa (${r.cm})` : '', r.tp ? `${r.tp === 1 ? 'uma rodada' : r.tp + ' rodadas'} de terapia de casal` : ''].filter(Boolean);
  if (cr.length) tp.push({ icon: '🌦️', t: 'Tempestades', s: B.cap(lista(cr)) });
  if (tp.length) items.push({ h: 'Altos e baixos' }, ...tp);
  if (!vivo) { const fy = fimDe(p, G); items.push({ h: 'Até logo' }, { icon: '🕊️', t: `${F(p)} partiu em ${fy}`, s: casado(p, r) ? `Depois de ${anos(Math.max(0, fy - r.k))} de casamento` : resumo(p, G) }); }
  if (items.length <= 3 && vivo) items.push({ note: 'A história de vocês ainda está nos primeiros capítulos.' });
  const top = `<div class="prof"><div class="pa">${avatar(p)}</div><div><h4>Você e ${esc(F(p))}</h4><p>${esc(resumo(p, G))}</p></div></div>`;
  return { title: 'Nossa história', top, items };
};
const itemHist = p => ({ icon: '📖', t: 'Nossa história', s: resumo(p), go: true, fn: () => UI().push(() => viewHist(p.id)) });

B.addMenu('person', {
  id: 'vd_person', order: 31, min: 18,
  cond: (G, p) => isPar(p) && p.alive && p.age >= 18 && G.me.age >= 18,
  item: (G, p) => {
    const r = fill(p, G), out = [];
    const u = (k, s) => (B.used(k + p.id) ? 'Já fez este ano' : s);
    out.push(A('📅', 'Lembrar de uma data especial', () => lembrar(p), u('vd_lembrar_', 'O começo, o pedido, a primeira viagem…')));
    if (juntos(p)) out.push(A('🧽', 'Dividir as tarefas', () => tarefas(p), u('vd_tarefas_', r.d ? 'Rever o combinado da casa' : 'Quem lava a louça?')));
    out.push(A('🎁', 'Fazer uma surpresa', () => surpresa(p), u('vd_surpresa_', 'Sem data especial, só porque sim')));
    if (p.rel !== 'namorado' || G.year - r.n >= 1) out.push(A('🛋️', 'Propor terapia de casal', () => terapia(p), u('vd_terapia_', `${R$(P$(2400))} · oito sessões`)));
    if (p.rel === 'conjuge' || G.year - r.n >= 2) out.push(itemHist(p));
    return out;
  }
});

// em Marte, o casal só se fala por vídeo (com atraso)
B.addMenu('person', {
  id: 'vd_marte', order: 31, min: 18, space: true,
  cond: (G, p) => B.away() && isPar(p) && p.alive && p.age >= 18,
  item: (G, p) => A('📼', 'Mandar um vídeo de amor', () => {
    if (!B.limit('vd_marte_' + p.id, 1)) return { t: 'Você já mandou o vídeo do ano. A antena da base agradece o descanso.', icon: '📡' };
    B.bond(p, B.rand(4, 7)); B.stat('hap', 2);
    return { t: fp('mt', [
      `Você gravou um vídeo de amor para ${F(p)} com Marte ao fundo. Chegou vinte minutos depois. A resposta chegou quarenta minutos depois: ${F(p)} com os olhos marejados, mostrando o seu lugar no sofá, intacto.`,
      `Você mandou para ${F(p)} um vídeo do pôr do sol azul de Marte. ${Ele(p)} respondeu com um vídeo do pôr do sol da laje. Empate.`,
      `O vídeo para ${F(p)} travou no meio do "eu te amo" por causa de uma tempestade de areia. ${Ele(p)} disse que entendeu o recado mesmo assim.`
    ]), icon: '📼', c: 'good' };
  }, 'De Marte, com 20 minutos de atraso')
});

// ======================================================================
// INTEGRAÇÃO COM O QUE JÁ EXISTE (wrappers em tempo de execução, encadeados: chamam sempre a versão anterior)
// ======================================================================
const PE = B.sys.people;
// perfil de quem já se foi: o cônjuge falecido ganha a "Nossa história" ao lado de "Visitar o túmulo"
if (PE && typeof PE.viewPerson === 'function' && !PE.viewPerson._vd) {
  const v0 = PE.viewPerson;
  const w = function (id) {
    const v = v0.apply(this, arguments);
    try { const p = B.npc(id); if (v && Array.isArray(v.items) && p && !p.alive && p.rel === 'conjuge') v.items.push(itemHist(p)); } catch (e) { console.error('vd viewPerson', e); }
    return v;
  };
  w._vd = true; PE.viewPerson = w;
}
// "Viajar juntos" do people.js: o destino entra nas viagens a dois
if (PE && typeof PE.trip === 'function' && !PE.trip._vd) {
  const t0 = PE.trip;
  const w = function (p) {
    const res = t0.apply(this, arguments);
    try { const m = res && res.c === 'good' && /viajaram para (.+?)!/.exec(String(res.t || '')); if (m && isPar(p)) addTrip(p, m[1]); } catch (e) { console.error('vd trip', e); }
    return res;
  };
  w._vd = true; PE.trip = w;
}
// "Marcar o casamento": guarda o ano e o tipo de festa
if (PE && typeof PE.wedding === 'function' && !PE.wedding._vd) {
  const w0 = PE.wedding;
  const w = async function (p) {
    const G0 = B.G, m0 = G0 ? G0.money : 0;
    const res = await w0.apply(this, arguments);
    try {
      const G = B.G;
      if (G && p && p.rel === 'conjuge') {
        const r = rec(p, G), paid = m0 - G.money, cs = [600, 15000, 90000, 500000].map(v => P$(v));
        let bi = 0; cs.forEach((v, i) => { if (Math.abs(v - paid) < Math.abs(cs[bi] - paid)) bi = i; });
        r.k = G.year; if (typeof r.n !== 'number' || r.n > r.k) fill(p, G);
        r.w = G.royal ? 5 : bi;
      }
    } catch (e) { console.error('vd wedding', e); }
    return res;
  };
  w._vd = true; PE.wedding = w;
}

// eventos de casal que já existem: datas certas, sem duplicar a comemoração no mesmo ano, e tudo guardado na história do casal
const EV = id => B.EVENTS.find(e => e && e.id === id);
// a validação dos popups lê o código da condição (procura "partner(" / "spouse("): o wrapper mostra o código das duas partes
const andCond = (id, f) => {
  const e = EV(id); if (!e) return;
  const c0 = e.cond;
  const w = function (G) { if (!f(G)) return false; return !c0 || c0.apply(this, arguments); };
  w.toString = () => String(c0 || '') + '\n' + String(f);
  e.cond = w;
};
const afterSetup = (id, f) => {
  const e = EV(id); if (!e) return;
  const s0 = e.setup;
  e.setup = function (G) { const c = s0 ? s0.apply(this, arguments) : {}; if (c) { try { f(G, c); } catch (er) { console.error('vd ' + id, er); } } return c; };
};
const afterChoice = (id, re, f) => {
  const e = EV(id); if (!e || !Array.isArray(e.choices)) return;
  const ch = e.choices.find(x => x && typeof x.fx === 'function' && re.test(typeof x.t === 'function' ? String(x.t) : String(x.t || '')));
  if (!ch) return;
  const fx0 = ch.fx;
  ch.fx = function (G, c) { const res = fx0.apply(this, arguments); try { f(G, c, res); } catch (er) { console.error('vd ' + id, er); } return res; };
};
const parRec = G => { const p = B.partner(); return p ? { p, r: fill(p, G) } : null; };
const semAniv = G => { const x = parRec(G); return !x || x.r.ay !== G.year; };
const marcaAniv = (G, c) => { const p = c && (c.p || c.s); if (p && isPar(p)) rec(p, G).ay = G.year; };

// "Data esquecida" (adults.js): o popup raro com escolha do aniversário; só com 1 ano ou mais de relação e com o tempo certo no texto
andCond('a_aniversario_esquecido', G => { const x = parRec(G); return !!x && tempo(x.p, x.r, G) >= 1 && x.r.ay !== G.year && (!casado(x.p, x.r) || longeDas(G)); });
afterSetup('a_aniversario_esquecido', (G, c) => { if (c.p) { const r = rec(c.p, G); r.ay = G.year; r.es = (r.es | 0) + 1; } });
{
  const e = EV('a_aniversario_esquecido');
  if (e && typeof e.text === 'function') {
    const t0 = e.text;
    e.text = function (G, c) {
      const t = t0.apply(this, arguments);
      try { if (c && c.p && typeof t === 'string') { const n = tempo(c.p, fill(c.p, G), G); if (n >= 1) return t.replace(/aniversário de (casamento|namoro)/, (m, w) => `aniversário de ${anos(n)} de ${w}`); } } catch (er) { console.error('vd aniv', er); }
      return t;
    };
  }
}
// "Esqueceu a data" (relations.js): quem esqueceu foi o par
andCond('rl_parceiro_esqueceu', semAniv);
afterSetup('rl_parceiro_esqueceu', (G, c) => { if (c.p) { const r = rec(c.p, G); r.ay = G.year; r.pe = (r.pe | 0) + 1; } });
// bodas de prata e de ouro (relations.js): no ano certo; se não saírem, a linha do diário do afterYear cobre
const anosCas = G => { const p = B.spouse(); if (!p) return -1; const r = fill(p, G); return typeof r.k === 'number' ? G.year - r.k : -1; };
const jaBodas = (G, n) => { const p = B.spouse(); const r = p && fill(p, G); return !!(r && Array.isArray(r.b) && r.b.includes(n)); };
andCond('rl_bodas_prata', G => anosCas(G) === 25 && !jaBodas(G, 25));
andCond('rl_bodas_ouro', G => anosCas(G) === 50 && !jaBodas(G, 50));
for (const [id, n] of [['rl_bodas_prata', 25], ['rl_bodas_ouro', 50]]) afterSetup(id, (G, c) => { if (c.p) { const r = rec(c.p, G); r.ay = G.year; const b = Array.isArray(r.b) ? r.b : (r.b = []); if (!b.includes(n)) b.push(n); } });
afterChoice('rl_bodas_prata', /adiaram/, (G, c) => { if (c.p) addTrip(c.p, 'Viagem dos sonhos', G); });
// a renovação dos votos entra na própria festa
{
  const e = EV('rl_bodas_prata');
  if (e && Array.isArray(e.choices)) e.choices.push({ t: () => `Renovar os votos na festa (${R$(P$(12000))})`, cond: () => B.cash() >= P$(12000), fx: (G, c) => {
    if (!B.pay(P$(12000))) return { t: 'Na hora de fechar com o bufê, o dinheiro não deu. Ficou o bolo de padaria, e o "sim" foi dito do mesmo jeito.', c: 'bad' };
    c.p.rlVows = B.age(); B.bond(c.p, 14); B.stat('hap', 11); B.memory(`Bodas de prata com ${F(c.p)}`, '🥈', c.p.id);
    return { t: `Vinte e cinco anos depois, ${vcs2(c.p)} disseram "sim" de novo, com bolo, padrinhos (os mesmos, mais grisalhos) e ${famila()} chorando na primeira fila. Tem foto nova pra parede.`, c: 'good' };
  } });
  const o = EV('rl_bodas_ouro');
  if (o && Array.isArray(o.choices)) o.choices.push({ t: 'Renovar os votos diante da família', fx: (G, c) => {
    c.p.rlVows = B.age(); B.bond(c.p, 14); B.stat('hap', 14); B.memory(`Bodas de ouro com ${F(c.p)}`, '🥇', c.p.id);
    return { t: `Cinquenta anos depois, ${vcs2(c.p)} renovaram os votos no meio da festa. ${F(c.p)} esqueceu metade do texto e improvisou o resto. Foi a parte mais bonita. A foto, com todo mundo em volta, já está no álbum.`, c: 'good big' };
  } });
}
// "Bodas" genérica (adults.js) e a viagem de bodas (mid.js): nunca no mesmo ano de outra comemoração nem coladas nas de prata e de ouro
const longeDas = G => { const n = anosCas(G); return n >= 1 && ![24, 25, 26, 49, 50, 51].includes(n); };
andCond('a_bodas', G => semAniv(G) && longeDas(G));
andCond('md_bodas_viagem', G => semAniv(G) && longeDas(G));
andCond('a_viagem_casal', G => { const x = parRec(G); return !!x && tempo(x.p, x.r, G) >= 1 && x.r.ay !== G.year && (!casado(x.p, x.r) || longeDas(G)); });
for (const id of ['a_bodas', 'md_bodas_viagem', 'a_viagem_casal']) afterSetup(id, marcaAniv);
afterChoice('a_bodas', /lua de mel/, (G, c) => { if (c.p) addTrip(c.p, 'Lua de mel, de novo', G); });
afterChoice('md_bodas_viagem', /Cruzeiro/, (G, c) => { if (c.s) addTrip(c.s, 'Cruzeiro', G); });
afterChoice('md_bodas_viagem', /serra/, (G, c) => { if (c.s) addTrip(c.s, 'Serra', G); });
afterChoice('md_bodas_viagem', /Paris/, (G, c) => { if (c.s) addTrip(c.s, 'Paris', G); });
afterChoice('md_bodas_viagem', /Acampar/, (G, c) => { if (c.s) addTrip(c.s, 'Praia', G); });
afterChoice('a_viagem_casal', /Resort/, (G, c) => { if (c.p) addTrip(c.p, 'Resort', G); });
afterChoice('a_viagem_casal', /Camping/, (G, c) => { if (c.p) addTrip(c.p, 'Camping', G); });
afterChoice('hol_namor_casal', /Viagem surpresa/, (G, c) => { if (c.p) addTrip(c.p, 'Pousada na praia', G); });
// a "série de vocês" é uma só: o evento do spoiler usa a mesma
afterSetup('rl_spoiler', (G, c) => {
  if (!c.p) return;
  const r = rec(c.p, G);
  if (r.s != null && SERIE[r.s]) c.serie = SERIE[r.s];
  else { const i = SERIE.indexOf(c.serie); if (i >= 0) r.s = i; }
});
// o perdão depois da traição já é "terapia de casal"; a escala de tarefas de quem foi morar junto vira o combinado da louça
afterChoice('w_conjuge_trai', /^Perdoar$/, (G, c) => { if (c.p) { const r = rec(c.p, G); r.tp = (r.tp | 0) + 1; r.tY = G.year; } });
afterChoice('ya_morar_junto', /escala de tarefas/, (G, c) => { if (c.p) { const r = rec(c.p, G); if (!r.d) r.d = 3; } });
// DRs e crises de ciúmes entram nos "altos e baixos" da história do casal
for (const id of ['a_ciumes', 'rl_ciume_colega']) afterSetup(id, (G, c) => { if (c.p && isPar(c.p)) { const r = rec(c.p, G); r.ci = (r.ci | 0) + 1; } });
afterSetup('a_dr_casal', (G, c) => { if (c.p && isPar(c.p)) { const r = rec(c.p, G); r.dr = (r.dr | 0) + 1; } });
{
  const RLs = B.sys.relations;
  if (RLs && typeof RLs.dr === 'function' && !RLs.dr._vd) {
    const d0 = RLs.dr;
    const w = function (p) {
      const res = d0.apply(this, arguments);
      try { if (p && isPar(p) && res && res.icon !== '⏳') { const r = rec(p); r.dr = (r.dr | 0) + 1; } } catch (e) { console.error('vd dr', e); }
      return res;
    };
    w._vd = true; RLs.dr = w;
  }
}

// exposto para testes e outros pacotes
VD.state = st;
VD.rec = rec;
VD.fill = fill;
VD.viewHist = viewHist;
VD.addTrip = addTrip;
VD.acts = { lembrar, tarefas, surpresa, terapia };
})();
