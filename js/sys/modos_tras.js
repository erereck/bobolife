/* BoboLife — Vidas prontas: a vida de trás para a frente. Começa no velório, aos 91, e cada toque volta no tempo.
   As escolhas decidem de onde veio o que já se viu. Tela própria, uns cinco minutos; no fim, dá para viver a mesma pessoa para a frente. */
'use strict';
(function () {
const B = window.B, QL = B && B.sys && B.sys.modos;
if (!QL || !QL.tinta) return;
const { r, c, p, t, g, nuv, flor, K } = QL.tinta;
const UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), $ = id => (typeof document !== 'undefined' ? document.getElementById(id) : null), seguro = QL.seguro;
const gp = (x, m, f) => (x.g === 'f' ? f : m), ele = x => gp(x, 'ele', 'ela'), Ele = x => gp(x, 'Ele', 'Ela'), oa = x => gp(x, 'o', 'a'), da = x => gp(x, 'do ', 'da ') + x.n, ao = x => gp(x, 'o ', 'a ') + x.n;

// ======================================================================
// QUEM É QUEM: uma pessoa e as quatro coisas que ela não entende no próprio velório
// ======================================================================
const OBJ = [
  { k: 'chave', n: 'chavinha', ic: '🗝️', um: 'uma chavinha torta', w: 'Ninguém na sala sabe o que ela abre.', gasto: 'A chavinha está gasta de um lado só, do jeito que fica uma coisa segurada por muito tempo.',
    o: 'Seu avô tira uma chavinha torta do chaveiro e põe na sua mão. "O que ela abre?", você pergunta.', ch: [
      ['Perguntar outra vez', '"Não sei", ele responde. "Achei quando tinha a sua idade. Passei a vida inteira procurando a fechadura, e foi uma vida ótima."', 'Seu avô deu a você uma chave sem fechadura e a vida inteira para procurar.'],
      ['Testar na casa toda', 'Dezoito fechaduras, duas gavetas e o nariz do cachorro. Não abriu nada. Seu avô disse que só faltava o resto do mundo.', 'Você testou a chave do seu avô em dezoito fechaduras e no nariz do cachorro. Faltou o resto do mundo.'],
      ['Fechar a mão e guardar', 'Seu avô fechou os seus dedos em volta dela e disse, para ninguém: "pronto, já achou".', 'Seu avô pôs uma chavinha na sua mão, e você a fechou. Era isso que ela fazia.']] },
  { k: 'botao', n: 'botão azul', ic: '🔵', um: 'um botão azul', m: 1, w: 'Não é de nenhuma roupa que alguém conheça.', gasto: 'O botão está liso no meio, do jeito que fica uma coisa que um polegar esfregou por oitenta anos.',
    o: 'Sua avó arranca um botão azul do próprio casaco e põe na sua mão. O casaco fica aberto, e faz frio.', ch: [
      ['Perguntar para que serve', '"Para eu ter que voltar aqui e pregar." Ela voltou todo domingo. Nunca trouxe a linha.', 'Sua avó deixou um botão com você para ter um motivo de voltar. Voltou todo domingo.'],
      ['Tentar pregar de volta', 'Você pregou com fita, cola e um clipe. Ela usou o casaco assim até o fim e deixou o botão no testamento, com o seu nome.', 'Você consertou o casaco da sua avó com um clipe. Ela nunca mandou arrumar.'],
      ['Guardar no bolso', 'Ela disse: "quando você ficar com medo, aperta". Você apertou. Funciona até hoje, que é daqui a oitenta e cinco anos.', 'Sua avó deu a você um botão de apertar quando desse medo. Você gastou o meio dele.']] },
  { k: 'gude', n: 'bolinha de gude', ic: '🟢', um: 'uma bolinha de gude verde', w: 'As crianças da sala pararam de correr para olhar.', gasto: 'Contra a luz, dentro da bolinha, tem um risco em forma de peixe. Você tinha esquecido o peixe.',
    o: 'Última partida de gude na calçada. Seu avô põe em jogo a verde, a do peixe, que ele nunca apostou.', ch: [
      ['Jogar para ganhar', 'Você ganhou. Ele examinou a jogada de joelhos, como juiz, e entregou a verde com as duas mãos. Anos depois, contaram que ele tinha soprado.', 'Você ganhou do seu avô a bolinha do peixe. Ele soprou, mas isso só contaram depois.'],
      ['Errar de propósito', 'Ele viu. Pegou a verde, pôs no seu bolso e disse que campeão que erra de propósito vale por dois.', 'Você perdeu de propósito para o seu avô, e ele deu o prêmio mesmo assim.'],
      ['Propor empate', 'Combinaram de dividir: seis meses com cada um. Na vez dele, ele sempre esquecia de pedir.', 'Você e o seu avô dividiram uma bolinha de gude. A vez dele nunca chegava.']] }
];
const BRIGA = ['a lancha que vocês compraram juntos e afundou no primeiro domingo', 'quem salgou a comida do seu casamento', 'o cachorro que era d{o|a} {A} e que preferia você', 'um dinheiro emprestado, que um lembra de ter pago e o outro lembra de não ter visto'];
const PALAVRA = [
  { w: 'abobrinha', ti: 'A horta', tx: v => `Fim de ano na escola ${da(v.fi)}, 8 anos. ${Ele(v.fi)} é a abobrinha número dois da horta. Esqueceu a fala e procura você no meio da plateia.`, ch: v => [
    ['Levantar e dizer a fala', `Você levantou e declamou: "eu sou a abobrinha e tenho vitamina". O teatro veio abaixo. ${v.fi.n} só perdoou você na faculdade.`, `Você recitou a fala da abobrinha de pé, no meio do teatro.`],
    ['Subir no palco também', `Você subiu com um casaco verde na cabeça. Não existia abobrinha três. Daquele dia em diante, em toda peça da escola tinha.`, `Você entrou em cena como a abobrinha três, que não existia.`],
    ['Esperar, só olhando', `Ficaram se olhando por um minuto inteiro. Aí ${ele(v.fi)} respirou e gritou: "ABOBRINHA!". Era só isso que faltava. Aplaudiram de pé.`, `Você esperou um minuto inteiro até ${v.fi.n} achar a própria fala. Era uma palavra só.`]] },
  { w: 'tamanduá', ti: 'A mímica', tx: v => `Noite de Natal, jogo de mímica. Você tirou o papelzinho e leu: "tamanduá". A família inteira olha para você. ${v.fi.n}, com 8 anos, já está rindo.`, ch: v => [
    ['Imitar o tamanduá', 'Você deitou no tapete e lambeu o ar. Acertaram em dois segundos. Ninguém nunca explicou como.', 'Você imitou um tamanduá no tapete da sala. Acertaram em dois segundos.'],
    ['Fazer "elegância"', 'Você caminhou, ajeitou um chapéu que não existia e fez uma reverência. A sala inteira gritou ao mesmo tempo: "TAMANDUÁ!".', 'Você tentou parecer elegante, e a família inteira gritou "tamanduá".'],
    [`Apontar para ${v.fi.n}`, `${v.fi.n} estava com a cara dentro do pote de sorvete, com a língua de fora. Foi a mímica mais bem feita da história do Natal.`, `Você apontou para ${v.fi.n} dentro do pote de sorvete, e todo mundo acertou: tamanduá.`]] }
];
const pess = (gen, extra) => Object.assign({ n: B.firstName(gen, 'BR'), g: gen, av: B.avGen() }, extra || {});
const sorteia = () => {
  const s = () => (B.chance(0.5) ? 'm' : 'f'), v = pess(s(), { u: B.lastName('BR') }), usados = new Set([v.n]);
  const novo = gen => { let x = pess(gen), k = 0; while (usados.has(x.n) && k++ < 30) x = pess(gen); usados.add(x.n); return x; };
  v.par = novo(B.chance(0.22) ? v.g : v.g === 'f' ? 'm' : 'f'); v.am = novo(s()); v.gv = novo(s()); v.fi = novo(s()); v.ne = novo(s());
  v.fi.av = B.mixAv(v.av, v.par.av); v.ne.av = B.mixAv(v.fi.av, B.avGen()); v.av.glasses = false;
  v.ob = B.rand(0, OBJ.length - 1); v.br = B.rand(0, BRIGA.length - 1); v.pa = B.rand(0, PALAVRA.length - 1); v.k = 0; v.c = {};
  return v;
};
const fechou = v => v.c.br != null && v.c.br !== 0; // engoliu a frase: a cadeira nunca ficou vazia

// ======================================================================
// CENÁRIOS (320 x 200); as pessoas entram por cima, com os avatares do jogo
// ======================================================================
const chao = (f, y) => r(0, y || 150, 320, 60, f) + p(`M0 ${y || 150}h320`, '', 2);
const jan = (x, y, w, h, ceu, x2) => r(x, y, w, h, ceu, 1, 3) + (x2 || '') + p(`M${x + w / 2} ${y}v${h}`, '', 2) + r(x - 4, y + h, w + 8, 6, '#fff', 1, 2);
const guarda = (x, y, s, fe, f) => g(x, y, s, fe ? p('M-3-22Q-6 6 0 12Q6 6 3-22z', f || '#e2231a', 1) + p('M0-22v-7M0 12v16q0 5-5 4', '', 2.400) : p('M-28 0Q-24-28 0-28T28 0Q21-7 14 0Q7-7 0 0Q-7-7-14 0Q-21-7-28 0z', f || '#e2231a', 1) + p('M0-28v-5M0-1v30q0 6-6 5', '', 2.400) + p('M0-28Q-10-18-14 0M0-28Q10-18 14 0', '', 1.200));
const cad = (x, y, f) => g(x, y, 1, r(-17, -34, 34, 30, f || '#b5482f', 1, 4) + r(-19, -4, 38, 8, f || '#b5482f', 1, 3) + p('M-15 4v24M15 4v24', '', 3));
const ob = (v, x, y, s) => g(x, y, s || 1, v.ob === 0 ? c(0, 0, 6, 'none', 3) + p('M6 0l16 3M18 2.500l-1 6M22 3l-1 6', '', 3) : v.ob === 1 ? c(0, 0, 8, '#3f7fe0', 1) + c(-2.500, -2.500, 1.400, K) + c(2.500, -2.500, 1.400, K) + c(-2.500, 2.500, 1.400, K) + c(2.500, 2.500, 1.400, K) : c(0, 0, 8, '#6fcf97', 1) + p('M-4 0Q0-4 4 0Q0 4-4 0zM4 0l3-3v6z', '#1c7a4d') + c(-3, -4, 1.600, '#fff'));
// velório: d = depois das escolhas (a sala com tudo no lugar)
const velorio = (v, d) => {
  const C = d ? { par: '#fff1d6', ch: '#d9925a', ceu: '#8fdcff', cad: '#c9543a' } : { par: '#dcd9e6', ch: '#a79bb0', ceu: '#cfe0ea', cad: '#83798f' };
  const fila = [64, 112, 208, 256];
  return r(0, 0, 320, 200, C.par) + chao(C.ch, 140) + jan(214, 22, 88, 76, C.ceu, c(286, 40, 9, '#ffd34d') + (d ? '' : guarda(248, 74, .8))) +
    r(28, 18, 78, 84, '#8a5a34', 1, 3) + r(35, 25, 64, 70, d ? '#ffe9b8' : '#eceaf2', 1) +
    [[18, 104], [32, 112], [48, 106], [66, 113], [84, 106], [102, 112], [116, 104]].map((a, i) => flor(a[0], a[1], d ? ['#ff6b8b', '#ff9f43', '#fff', '#8f6bd8'][i % 4] : '#fff')).join('') +
    fila.map(x => cad(x, 168, C.cad)).join('') + cad(160, 168, d ? C.cad : '#fff') + (d ? '' : r(143, 143, 34, 13, '#fff', 1, 2) + t(160, 153, esc(v.am.n.toUpperCase().slice(0, 9)), v.am.n.length > 6 ? 5.500 : 7)) +
    (d && v.c.vo === 0 ? g(132, 104, 1, r(-9, -8, 12, 11, '#fff', 1, 2) + r(7, -8, 12, 11, '#fff', 1, 2) + p('M-20 3h52', '', 3)) : '') + (d ? guarda(306, 158, .9, 1) : '');
};
const CENA = {
  bolo: v => r(0, 0, 320, 200, '#ffe3c2') + chao('#c98a52', 160) + [20, 62, 104, 146, 188, 230, 272].map((x, i) => p(`M${x} 14h30l-15 24z`, ['#ff5a4e', '#14a39a', '#ffc83d'][i % 3], 1)).join('') + p('M0 14h320', '', 2) + '§' + r(30, 146, 260, 16, '#fff', 1, 4) + g(222, 118, 1, r(-44, 0, 88, 30, '#ff9fb8', 1, 5) + p('M-44 8Q-33 20-22 8T0 8 22 8 44 8V4Q44-3 37-3H-37Q-44-3-44 4z', '#fff', 1) + Array.from({ length: 13 }, (a, i) => p(`M${-36 + i * 6}-3v-13`, '', 2.600, ['#4a90d9', '#35c15d', '#8f6bd8'][i % 3]) + p(`M${-36 + i * 6}-24q4 4 0 7q-4-3 0-7`, '#ff8c42')).join('')),
  carta: v => r(0, 0, 320, 200, '#e6dccb') + jan(222, 20, 72, 66, '#c9dcea') + '§' + r(24, 118, 272, 90, '#a5713f', 1, 4) + r(150, 134, 132, 60, '#8a5a34', 1, 4) + r(158, 128, 116, 42, '#5f3d22', 1, 2) + g(216, 142, 1, r(-40, -22, 80, 46, '#fffdf4', 1, 2) + p('M-40-22L0 6 40-22', '', 2) + r(22, 8, 12, 12, 'none', 1.200) + t(-8, 19, esc(v.am.n), 9, '#4a6fb0')) + c(216, 184, 4, '#ffc83d', 1),
  cafe: v => r(0, 0, 320, 200, '#ffeec4') + jan(24, 18, 90, 76, '#ffd59a', c(68, 62, 20, '#fff3c9')) + chao('#d9925a', 152) + p('M110 0L320 140V200H190L24 94z', '#fff8dc66') + '§' + r(18, 146, 284, 14, '#fff', 1, 4) + [138, 240].map(x => g(x, 134, 1, r(-10, -8, 20, 18, '#4a90d9', 1, 3) + p('M10-5q9 0 7 6t-7 5M-4-13q4-5 0-10M4-13q4-5 0-10', '', 2))).join('') + g(190, 128, 1, p('M-12 18V-2L-8-12H8L12-2V18z', '#8d93a6', 1) + p('M12 2q12 0 8 12h-8M-12 0l-9-6', '', 2.600) + c(0, -15, 3, K)),
  caixas: v => r(0, 0, 320, 200, '#d6ecdf') + chao('#c99b6d', 150) + r(222, 96, 74, 60, '#d9a566', 1, 2) + p('M222 112h74M259 96v16', '', 2) + r(236, 50, 58, 46, '#e8bb80', 1, 2) + p('M236 64h58', '', 2) + r(20, 112, 60, 50, '#e8bb80', 1, 2) + t(50, 142, 'LOUÇA', 11) + t(259, 138, 'SALA', 13) + r(188, 18, 40, 30, 'none', 1) + p('M196 40l8-10 8 6 8-10', '', 1.500, '#9db8a8') + '§' + g(160, 158, 1, r(-34, -18, 68, 34, '#4a90d9', 1, 6) + r(-34, -18, 68, 8, '#8fc0f0', 1, 4) + t(0, 10, 'BISCOITOS', 9, '#fff') + [[-20, -24, '#ff5a4e'], [-8, -27, '#ffc83d'], [16, -25, '#35c15d'], [26, -23, '#ff9fb8']].map(a => c(a[0], a[1], 4, a[2], 1.200)).join('')) + ob(v, 160, 126, 1.100),
  postal: v => r(0, 0, 320, 200, '#cfe6f2') + r(170, 8, 128, 200, '#fff', 1, 10) + p('M170 78h128', '', 2) + r(180, 34, 6, 30, '#8d93a6', 1, 3) + r(180, 92, 6, 44, '#8d93a6', 1, 3) + g(240, 128, 1, r(-40, -30, 80, 56, '#fffaf0', 1, 2) + guarda(0, 2, .72) + c(0, -30, 6, '#35c15d', 1)) + g(250, 42, 1, r(-16, -14, 32, 24, '#ffe08a', 1, 1) + p('M-9-6h18M-9 1h12', '', 1.500)) + r(20, 30, 58, 74, '#ffe9b8', 1, 2) + t(49, 54, 'DEZ', 12, '#df3e33') + t(49, 84, '14', 26) + chao('#9fb8c8', 176),
  briga: v => r(0, 0, 320, 200, '#ffd2ac') + chao('#a35c33', 156) + r(238, 30, 60, 126, '#8a5a34', 1, 3) + r(246, 40, 44, 48, '#a9713f', 1) + c(248, 98, 4, '#ffc83d', 1) + p('M160 0v34', '', 2) + p('M134 52Q136 32 160 32T186 52z', '#df3e33', 1) + p('M134 52L96 156H224L186 52z', '#fff6cf77') + '§' + r(66, 146, 188, 14, '#fff', 1, 4) + g(160, 138, 1, p('M-26-4h52Q24 10 0 10T-26-4z', '#5b6ee1', 1) + p('M-22-5Q-12-16 0-9T22-5z', '#ffd98a', 1)) + r(106, 126, 8, 20, '#fff', 1, 3) + r(107, 126, 6, 5, '#8d93a6') + r(206, 126, 10, 20, '#8fd3f4', 1, 2),
  palco: v => v.pa === 1 ? r(0, 0, 320, 200, '#ffdcb8') + chao('#b5713f', 150) + jan(26, 18, 62, 56, '#34406b', c(70, 32, 7, '#fff6cf')) + g(150, 40, 1, r(-22, -18, 44, 34, '#fff', 1, 2) + p('M-16 10l10-14 8 9 6-6 9 11z', '#7ccf6b', 1.500)) + r(104, 104, 104, 50, '#8f6bd8', 1, 10) + r(96, 120, 18, 38, '#7a55c7', 1, 7) + r(198, 120, 18, 38, '#7a55c7', 1, 7) + g(262, 104, 1, p('M0-72L-40 40H40z', '#2a9d4a', 1) + p('M0-76l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z', '#ffd34d', 1.500) + p('M-15-28Q0-18 16-26M-26 2Q0 16 27 4', '', 2, '#ffd34d') + [[-8, -14, '#ff5a4e'], [9, -2, '#ffd34d'], [-16, 22, '#4a90d9'], [17, 26, '#ff9fb8'], [2, 20, '#ff5a4e']].map(a => c(a[0], a[1], 4, a[2], 1.200)).join('') + r(-6, 40, 12, 12, '#8a5a34', 1)) + r(216, 142, 26, 20, '#ff5a4e', 1, 2) + p('M229 142v20M216 150h26', '', 2, '#ffd34d') + r(286, 146, 20, 16, '#4a90d9', 1, 2) + p('M296 146v16', '', 2, '#fff') : r(0, 0, 320, 200, '#3d2a4f') + p('M70 0L30 200H150zM250 0L170 200H290z', '#ffffff16') + r(0, 150, 320, 50, '#b5713f') + p('M0 150h320', '', 2) + p('M0 0h54Q40 80 58 156H0zM320 0h-54Q280 80 262 156h54z', '#df3e33', 1) + p('M0 0h320v20Q300 34 280 20 260 34 240 20 220 34 200 20 180 34 160 20 140 34 120 20 100 34 80 20 60 34 40 20 20 34 0 20z', '#ff5a4e', 1) + [204, 240].map(x => g(x, 122, 1, p('M-11 26Q-15-18 0-22T11 26Q0 32-11 26z', '#4caf50', 1) + p('M0-22q-3-9 6-11', '', 3, '#2e7d32') + c(-4, 0, 1.600, K) + c(4, 0, 1.600, K) + p('M-3 6q3 3 6 0', '', 1.600))).join(''),
  berco: v => r(0, 0, 320, 200, '#d4f0f7') + chao('#a9d6e2', 156) + jan(26, 20, 78, 66, '#ffe3b0', c(66, 50, 12, '#ffd34d')) + p('M200 0v26M170 26h60M176 26v12M200 26v18M224 26v12', '', 2) + g(176, 46, .6, nuv(0, 0, .7) ) + c(176, 44, 6, '#ffd34d', 1) + c(200, 50, 6, '#ff9fb8', 1) + c(224, 44, 6, '#4a90d9', 1) + g(200, 128, 1, p('M-52-22H52L42 26H-42z', '#fff', 1) + p('M-42-12h84', '', 2) + p('M-34 26v14M34 26v14', '', 3) + p('M-40-16Q-20-44 0-30T42-16z', '#ffe08a', 1)),
  padaria: v => r(0, 0, 320, 200, '#ffe2b3') + chao('#d99a5c', 162) + r(12, 12, 296, 26, '#df3e33', 1, 4) + t(160, 31, 'PADARIA', 17, '#fff') + g(268, 76, 1, c(0, 0, 21, '#fff', 1) + p('M0-17v4M0 13v4M-17 0h4M13 0h4', '', 2) + p('M0 0L-10-3M0 0L12-7', '', 2.800)) + r(96, 122, 212, 46, '#a5713f', 1, 4) + r(104, 128, 196, 24, '#cfeaf8', 1, 2) + [122, 146, 170, 194, 218, 242, 266, 288].map((x, i) => g(x, 143, 1, p('M-9 6Q-10-5 0-5T9 6z', i % 3 ? '#e0a045' : '#c97b2f', 1) + p('M-3-2l2 4', '', 1.200))).join(''),
  chuva: v => r(0, 0, 320, 200, '#5d6f92') + r(196, 0, 130, 160, '#445372', 1) + r(214, 60, 92, 100, '#33405c', 1) + p('M184 56h142l-8-22H196z', '#8a97b5', 1) + r(0, 160, 320, 40, '#3b4763') + p('M0 160h320', '', 2) + Array.from({ length: 34 }, (a, i) => p(`M${(i * 47) % 190 + 4} ${(i * 61) % 180}l-7 20`, '', 2, '#b9cdf0')).join('') + c(250, 178, 0, 'none') + p('M20 180q18-7 40 0M90 188q16-6 36 0M140 176q12-5 28 0', '', 2, '#8fa6d4'),
  aula: v => r(0, 0, 320, 200, '#fff0cf') + chao('#d99a5c', 158) + r(64, 16, 192, 72, '#2e7d5b', 1, 3) + t(160, 48, 'Bom dia!', 19, '#fff') + p('M92 66h136', '', 2, '#ffffff88') + cad(236, 134, '#4a90d9') + '§' + r(26, 142, 116, 12, '#e8bb80', 1, 3) + p('M36 154v36M132 154v36', '', 3) + r(178, 142, 116, 12, '#e8bb80', 1, 3) + p('M188 154v36M284 154v36', '', 3),
  varanda: v => r(0, 0, 320, 200, '#a8e4ff') + c(268, 38, 18, '#ffd34d') + nuv(70, 40, 1.300) + nuv(190, 28, .9) + p('M0 132Q80 104 170 126T320 112V200H0z', '#7ccf6b') + r(0, 158, 320, 42, '#c98a52') + p('M0 158h320', '', 2) + [20, 60, 100, 140, 180, 220, 260, 300].map(x => p(`M${x} 158v42`, '', 1.200, '#a5713f')).join('') + r(6, 0, 12, 160, '#fff', 1) + r(302, 0, 12, 160, '#fff', 1),
  luz: v => `<defs><radialGradient id="qtl"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff6d8"/><stop offset="1" stop-color="#ffd98a"/></radialGradient></defs>` + r(0, 0, 320, 200, 'url(#qtl)') + Array.from({ length: 12 }, (a, i) => p(`M160 100L${(160 + 260 * Math.cos(i * .5236)).toFixed(0)} ${(100 + 260 * Math.sin(i * .5236)).toFixed(0)}`, '', 6, '#ffffff99')).join('')
};

// ======================================================================
// OS PASSOS: idade, cenário, quem aparece, texto e escolhas. Cada escolha: [botão, o que acontece, a mesma coisa contada na ordem certa]
// ======================================================================
// gente: [quem, idade, esquerda %, largura %, baixo %]
const PASSOS = [
  { a: 91, k: 've', ti: 'O velório', cena: v => velorio(v, false), gente: v => [[v, 91, 11.5, 18, 53]],
    tx: v => 'Você morreu ontem, dormindo, depois de repetir a sobremesa. Está tudo bem: daqui para a frente, só melhora. Da sua foto na parede, você repara em quatro coisas que não consegue explicar.',
    lista: v => [['☂️', 'Faz sol, e alguém lá fora segura um guarda-chuva vermelho aberto. Não entra.'], ['🪑', `Na primeira fila, uma cadeira vazia com um papel: ${v.am.n}.`], [OBJ[v.ob].ic, `${v.ne.n}, que chama você de ${gp(v, 'vô', 'vó')}, põe ${OBJ[v.ob].um} no bolso da sua roupa boa. ${OBJ[v.ob].w}`], ['😂', `No meio do silêncio, alguém cochicha "${PALAVRA[v.pa].w}", e a sala inteira ri.`]],
    ch: v => [['Olhar para a janela', 'Você olha melhor. A pessoa tem mais ou menos a sua idade, está de sapato novo e mexe os lábios, ensaiando alguma coisa.'], ['Olhar para a cadeira', 'O nome no papel foi escrito por você. A letra é de uns anos atrás, de antes de a mão tremer.'], [`Olhar para o bolso`, OBJ[v.ob].gasto]] },
  { a: 90, k: 'fr', ti: 'Noventa velas', cena: 'bolo', gente: v => [[v, 90, 4, 31, 23], [v.fi, 57, 32, 27, 23]],
    tx: v => 'O bolo parece um incêndio, e um neto está de prontidão com a mangueira. Só você sabe que é o último aniversário. Pedem um discurso.',
    ch: v => [['"Estava bom. Passa mais um pedaço."', 'Riram, aplaudiram, e alguém anotou num guardanapo. Agora você entende a frase embaixo da sua foto.', 'Você fez noventa anos e um discurso de uma frase: "estava bom, passa mais um pedaço".'], ['"Eu faria tudo de novo, com um sapato melhor."', 'Uma bisneta olhou para o próprio sapato e ficou pensativa. Alguém anotou. Agora você entende a frase embaixo da sua foto.', 'Aos noventa, você declarou que faria tudo de novo, com um sapato melhor.'], ['"Quem sair por último apaga a luz do corredor."', 'Era para ser um aviso. Todo mundo achou profundo. Agora você entende a frase embaixo da sua foto.', 'Aos noventa, você pediu para apagarem a luz do corredor, e acharam profundo.']] },
  { a: 84, k: 'ca', ti: 'A gaveta', cena: 'carta', gente: v => [[v, 84, 8, 38, 38]],
    tx: v => `No fundo da gaveta tem uma carta para ${v.am.n}, com a sua letra e sem selo. Vocês não se falam há 34 anos. Você ainda não sabe por quê. Só sabe da cadeira.`,
    ch: v => [['Mandar do jeito que está', 'O moço do correio pesou a carta e disse que era leve. Você discordou.', `Você mandou, enfim, a carta para ${v.am.n}.`], ['Telefonar', `Tocou sete vezes. Atenderam. Ninguém falou nada por um minuto inteiro, e ninguém desligou.`, `Você telefonou para ${v.am.n}. Um minuto inteiro de silêncio, e ninguém desligou.`], ['Deixar na gaveta, com o nome para cima', 'Você fechou a gaveta devagar. Um dia alguém vai procurar uma tesoura e achar a carta.', `Você deixou a carta para ${v.am.n} onde alguém pudesse achar.`]] },
  { a: 77, k: 'vo', ti: 'O dia em que volta', cena: 'cafe', gente: v => [[v, 77, 28, 28, 23], [v.par, 76, 62, 28, 23]],
    tx: v => `Fazia catorze anos que ${v.par.n} tinha morrido. Hoje, o outro lado da cama acordou quente. Quem anda para trás tem disto: a pior manhã da sua vida vira o dia em que ${ele(v.par)} volta.`,
    ch: v => [['Fazer café para duas pessoas', `Você errou a quantidade de pó, por falta de prática. ${v.par.n} tomou tudo e disse que estava ótimo. Estava péssimo.`, `Você tomou o último café com ${v.par.n}. Estava péssimo, e vocês repetiram.`], ['Segurar a mão e não dizer nada', `${v.par.n} perguntou o que tinha dado em você. "Nada." A mão ficou lá até o almoço.`, `Você passou uma manhã inteira de mãos dadas com ${v.par.n}, sem motivo aparente.`], ['Contar tudo o que vai acontecer', `Você contou do velório, da cadeira, do guarda-chuva. ${v.par.n} ouviu até o fim e só quis saber uma coisa: "tinha bolo?".`, `Você contou um sonho comprido para ${v.par.n}, que só quis saber se tinha bolo.`]] },
  { a: 68, k: 'ob', ti: 'A mudança', cena: 'caixas', gente: v => [[v, 68, 24, 26, 22], [v.ne, 6, 62, 18, 21]],
    tx: v => `Vocês estão trocando uma casa grande por uma pequena. Numa lata de biscoito, embaixo dos botões, aparece ${OBJ[v.ob].um}. ${v.par.n} grita do quarto: "isso é para jogar fora?".`,
    ch: v => [['Pôr no bolso da roupa de festa', 'Fica guardad@ para uma ocasião especial. Você já sabe qual.'.replace('@', OBJ[v.ob].m ? 'o' : 'a'), `Você guardou ${OBJ[v.ob].m ? 'o' : 'a'} ${OBJ[v.ob].n} no bolso da roupa boa.`], [`Dar para ${v.ne.n}, que tem 6 anos`, `"Me devolve no dia certo", você disse. ${v.ne.n} perguntou que dia era. Você disse que ${ele(v.ne)} ia saber. Soube.`, `Você emprestou ${OBJ[v.ob].m ? 'o' : 'a'} ${OBJ[v.ob].n} para ${v.ne.n}, até o dia certo.`], ['Devolver à lata, com um bilhete', 'No bilhete: "isto vai comigo". Quem achou achou graça e obedeceu.', `Você deixou um bilhete na lata de biscoito: "isto vai comigo".`]] },
  { a: 59, k: 'gc', ti: 'O cartão-postal', cena: 'postal', gente: v => [[v, 59, 25, 30, 11]],
    tx: v => 'Chegou um cartão sem remetente. Na frente, uma cidade que você nunca visitou. Atrás, só um guarda-chuva desenhado a lápis vermelho.',
    ch: v => [['Colar na geladeira', 'Ficou lá por anos, preso num ímã de pizzaria. As visitas perguntavam de quem era. "É de alguém", você dizia.', 'Você colou na geladeira o cartão de alguém que não assinou.'], ['Procurar quem mandou', 'O carimbo estava borrado. Você escreveu para três pessoas da mesma rua. Duas responderam, muito simpáticas. Nenhuma era.', 'Você procurou quem tinha mandado o cartão e fez duas amizades por engano.'], ['Responder com um sol desenhado', 'Você pôs no correio um envelope sem endereço. O moço carimbou com pena. Chegou. Você só vai saber disso num dia de sol, aos 91.', 'Você respondeu ao cartão com um sol desenhado, sem endereço. Chegou.']] },
  { a: 50, k: 'br', ti: 'A frase', cena: 'briga', gente: v => [[v, 50, 13, 29, 22], [v.am, 50, 58, 29, 22]],
    tx: v => `É hoje. O assunto é ${QL.gx(BRIGA[v.br].replace('{A}', v.am.n), { me: { g: v.am.g } })}. Daqui a dez segundos, ${v.am.n} vai dizer uma bobagem, você vai dizer outra pior, e vão ser 34 anos. A frase inteira já está na sua boca.`,
    ch: v => [['Dizer a frase', `Saiu igualzinha. ${v.am.n} pegou o casaco, parou na porta e esperou três segundos. De trás para a frente, dá para ver os três segundos.`, `Você e ${v.am.n} brigaram. ${Ele(v.am)} esperou três segundos na porta. Você contou só depois.`], ['Engolir a frase', `Desceu mal, com batata. ${v.am.n} olhou, esperando, e depois pediu o sal. Lá na frente, numa gaveta, uma carta ficou em branco.`, `Você engoliu uma frase com batata, e ${v.am.n} pediu o sal.`], ['Dizer "fica para o café"', `${v.am.n} ficou. Vocês nunca mais lembraram do assunto. Lá na frente, numa gaveta, uma carta ficou em branco.`, `No meio da briga, você disse "fica para o café". ${v.am.n} ficou.`]] },
  { a: 41, k: 'ri', ti: v => PALAVRA[v.pa].ti, cena: 'palco', gente: v => [[v, 41, 12, 26, 20], [v.fi, 8, 41, 18, 24], [v.par, 40, 0, 0, 0]],
    tx: v => PALAVRA[v.pa].tx(v), ch: v => PALAVRA[v.pa].ch(v) },
  { a: 33, k: 'no', ti: 'O nome', cena: 'berco', gente: v => [[v, 33, 6, 28, 21], [v.par, 32, 30, 28, 21], [v.fi, 0, 53, 20, 37]],
    tx: v => `É o primeiro dia ${da(v.fi)} e, para você, o último. Você sabe esse nome há 58 anos e nunca soube de onde ele veio. ${v.par.n} pergunta: "e aí, como vai se chamar?".`,
    ch: v => [['"Olha bem e me diz você"', `${v.par.n} olhou, pensou e disse: "${v.fi.n}". Do nada. Você fez cara de surpresa, e foi a melhor atuação da sua vida.`, `Nasceu ${v.fi.n}. Quem escolheu o nome foi ${v.par.n}, do nada.`], [`"${v.fi.n}. Eu sempre soube"`, 'A enfermeira achou bonito. Era só verdade.', `Nasceu ${v.fi.n}. Você já sabia o nome.`], ['Ler o bordado da manta', `Na manta emprestada do hospital estava bordado "${v.fi.n}", de outra família, de outro ano. Serviu como se fosse encomenda.`, `Nasceu ${v.fi.n}, nome que veio bordado numa manta emprestada.`]] },
  { a: 26, k: 'ho', ti: 'As horas', cena: 'padaria', gente: v => [[v, 26, 7, 29, 18], [v.par, 25, 33, 29, 18]],
    tx: v => `Na fila do pão, ${v.par.n} pergunta as horas. Você sabe de tudo: os 51 anos, o café ruim, a lata de biscoito, a manhã do hospital. São nove e dez.`,
    ch: v => [['"Nove e dez"', 'Você disse as horas, e foi o bastante.', `Na fila do pão, ${v.par.n} perguntou as horas. Eram nove e dez.`], ['Dizer que está sem relógio', `${v.par.n} olhou para o relógio no seu pulso e depois para você. "Então vou ter que esperar aqui", disse.`, `${v.par.n} perguntou as horas, e você, de relógio no pulso, disse que não tinha.`], ['"Eu conto no caminho"', 'Vocês saíram sem o pão. Voltaram para buscar no dia seguinte. E no outro.', `${v.par.n} perguntou as horas, e vocês saíram da padaria sem o pão.`]] },
  { a: 19, k: 'cv', ti: 'A chuva', cena: 'chuva', extra: v => guarda(84, 74, 2.100), gente: v => [[v, 19, 12, 28, 18], [v.gv, 19, 68, 26, 19]],
    tx: v => 'O temporal apagou a rua. Você está debaixo de um guarda-chuva vermelho novinho, o primeiro que comprou com o próprio dinheiro. Na marquise, alguém da sua idade, de roupa de entrevista, mexe os lábios, ensaiando alguma coisa.',
    ch: v => [['Dar o guarda-chuva e correr', '"Eu devolvo!", gritou a pessoa. Você já ia longe, rindo, com água no ouvido.', 'Você deu um guarda-chuva vermelho para alguém na marquise e saiu correndo. "Eu devolvo!", gritaram.'], ['Dividir até a porta', 'Onze minutos, meia manga molhada para cada. Na porta, o guarda-chuva ficou com quem ainda ia voltar para casa. "Eu devolvo." "Quando der."', 'Você dividiu um guarda-chuva vermelho por onze minutos com alguém que ia a uma entrevista. "Eu devolvo." "Quando der."'], ['Trocar por meio sanduíche', 'Negócio fechado, com aperto de mão. O sanduíche era de queijo. "Um dia eu desfaço a troca", disse a pessoa.', 'Você trocou um guarda-chuva vermelho por meio sanduíche de queijo. "Um dia eu desfaço a troca", disseram.']] },
  { a: 12, k: 'se', ti: 'O lugar vazio', cena: 'aula', gente: v => [[v, 12, 15, 24, 25]], de: v => [[v.am, 12, 62, 24, 25]],
    tx: v => `Primeiro dia de aula. Tem uma cadeira vazia do seu lado. ${v.am.n} entra atrasad${oa(v.am)}, com a mochila aberta, e pergunta: "posso sentar aqui?". ${fechou(v) ? 'Você sabe de tudo: as férias, a frase que não foi dita, a cadeira.' : 'Você sabe de tudo: as férias, a frase, os 34 anos, a cadeira.'}`,
    ch: v => [['"Pode"', `${v.am.n} sentou e ocupou metade da sua mesa. Nunca mais devolveu.`, `${v.am.n} perguntou se podia sentar do seu lado e ocupou metade da sua mesa.`], ['"Esse lugar é seu"', `${v.am.n} riu: "a gente se conhece?". "Ainda não", você disse.`, `${v.am.n} perguntou se podia sentar. Você disse que o lugar já era ${gp(v.am, 'dele', 'dela')}.`], ['"Só se dividir o lanche"', 'Era bolo de fubá amassado. Vocês cortaram em duas partes iguais e discutiram qual era a maior.', `${v.am.n} pagou o lugar do seu lado com meio bolo de fubá.`]] },
  { a: 6, k: 'or', ti: v => ['A chavinha', 'O botão', 'A verde do peixe'][v.ob], cena: 'varanda', extra: v => ob(v, 160, 138, 1.800), gente: v => [[v, 6, 14, 24, 20], [{ n: '', g: v.ob === 1 ? 'f' : 'm', av: Object.assign({}, v.av, { style: v.ob === 1 ? v.av.style : 0, glasses: true }) }, 74, 56, 32, 20]],
    tx: v => OBJ[v.ob].o, ch: v => OBJ[v.ob].ch },
  { a: 0, k: 'na', ti: 'O começo', cena: 'luz', gente: v => [[v, 0, 34, 32, 14]],
    tx: v => 'Muita luz. Uma sala cheia de gente em volta de você, como da primeira vez. Naquela, eles choravam, e você estava em paz. Agora é você quem chora, e eles não param de rir.',
    ch: v => [['Abrir os olhos', 'Pronto. Agora você entende tudo e não lembra de nada.', `Você nasceu aos berros, numa sala cheia de gente rindo.`]] }
];
// qual passo explica cada coisa do velório
const PISTA = [['☂️', 19], ['🪑', 12], ['ob', 6], ['😂', 41]];

// o velório, na ordem certa
const chegada = v => {
  const cv = v.c.cv, L = [];
  L.push(['☂️', `${v.gv.n}, de quem você nunca soube o nome, criou coragem, entrou, fechou o guarda-chuva vermelho e disse: ${cv === 2 ? '"vim desfazer a troca". Trouxe meio sanduíche de queijo' : '"vim devolver"'}. ${v.c.gc === 2 ? 'No bolso, tinha um sol desenhado.' : 'Demorou 72 anos e escolheu um dia de sol.'}`]);
  L.push(['🪑', fechou(v) ? `${v.am.n} está na primeira fila, reclamando do café. A cadeira nunca ficou vazia.` : v.c.ca === 0 ? `${v.am.n} chegou por último, com a carta dobrada na mão, parou diante da cadeira e perguntou: "posso sentar aqui?".` : v.c.ca === 1 ? `${v.am.n} chegou por último e ficou um minuto inteiro sem falar nada. Depois perguntou: "posso sentar aqui?".` : `${v.ne.n} foi procurar uma tesoura, achou a carta e correu para o telefone. ${v.am.n} veio de chinelo e perguntou: "posso sentar aqui?".`]);
  const O = OBJ[v.ob], art = O.m ? 'O ' : 'A '; L.push([O.ic, `${art}${O.n} ${v.c.ob === 0 ? 'já estava no bolso da roupa boa. ' + v.ne.n + ' só ajeitou.' : v.c.ob === 1 ? `voltou para o bolso pela mão de ${v.ne.n}, no dia certo.` : `saiu da lata com o bilhete junto, e obedeceram.`}`]);
  L.push(['😂', `Alguém cochichou "${PALAVRA[v.pa].w}". Desta vez, você riu primeiro.`]);
  if (v.c.vo === 0) L.push(['☕', `Do lado da foto, alguém deixou duas xícaras. O café estava péssimo.`]); else if (v.c.vo === 2) L.push(['🍰', `Tinha bolo. ${v.par.n} ia gostar de saber.`]); else L.push(['🤝', `Na foto da parede, se olhar bem, tem uma mão segurando a sua. É de ${v.par.n}.`]);
  return L;
};
const frase = v => { const P = PASSOS[1], x = P.ch(v)[v.c.fr || 0]; return x[0].replace(/^"|"$/g, ''); };
// sem briga não houve silêncio: aos 84, a carta era outra
const EMBRANCO = v => [`Você achou na gaveta um envelope para ${v.am.n} com uma folha em branco dentro. Mandou assim mesmo. ${Ele(v.am)} entendeu.`, `Você telefonou para ${v.am.n} só para ficar em silêncio com ${gp(v.am, 'ele', 'ela')}. Durou um minuto inteiro.`, `Você guardou na gaveta uma carta em branco para ${v.am.n}. Não faltava nada para dizer.`];
const historia = v => PASSOS.slice(1).reverse().map(P => { const i = v.c[P.k] || 0, x = P.ch(v)[i]; return [P.a, P.k === 'ca' && fechou(v) ? EMBRANCO(v)[i] : x && x[2]]; }).filter(x => x[1]);

// ======================================================================
// TELA
// ======================================================================
B.css(`
#scr-qt{background:#1e1b2e;color:#fff}
.qt-t{display:flex;align-items:center;gap:8px;padding:10px 12px 6px}
.qt-t .ib{color:#fff;background:#ffffff1f}
.qt-p{display:flex;gap:6px;margin-left:auto}
.qt-p span{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:19px;background:#ffffff14;position:relative;filter:grayscale(1);opacity:.75}
.qt-p span::after{content:"?";position:absolute;right:-3px;bottom:-5px;width:17px;height:17px;border-radius:50%;background:#fff;color:#1e1b2e;font:700 12px/17px var(--f-t);text-align:center}
.qt-p span.ok{filter:none;opacity:1;background:#ffc83d}
.qt-p span.ok::after{content:"✓";background:#2ec27e;color:#fff}
.qt-c{position:relative;margin:4px 12px 0;border-radius:20px;overflow:hidden;aspect-ratio:320/200;flex:none;background:#333}
.qt-c>svg{position:absolute;inset:0;display:block;width:100%;height:100%}
.qt-c .g{position:absolute}
.qt-c .g svg{display:block;width:100%;height:auto}
.qt-c.vai{animation:qtv .55s cubic-bezier(.2,.8,.3,1)}
@keyframes qtv{0%{transform:translateX(-46px) scale(.96);opacity:0}100%{transform:none;opacity:1}}
.qt-i{display:flex;align-items:baseline;gap:10px;padding:12px 16px 0;font-family:var(--f-t)}
.qt-i b{font-size:46px;line-height:1;font-weight:700;color:#ffc83d;min-width:1.2em}
.qt-i small{font-size:17px;font-weight:600;margin-left:-6px}
.qt-i h2{margin:0 0 0 auto;font:600 20px/1.15 var(--f-t);text-align:right}
.qt-x{flex:1;overflow:hidden auto;padding:8px 16px 14px;overscroll-behavior:contain}
.qt-x p{margin:0 0 10px;font-size:17px;line-height:1.45}
.qt-x p.re{background:#ffffff14;border-radius:16px;padding:12px 14px;animation:qtr .4s}
@keyframes qtr{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:none}}
.qt-l{list-style:none;margin:0 0 12px;padding:0}
.qt-l li{display:flex;gap:10px;font-size:15.5px;line-height:1.38;padding:7px 0}
.qt-l li span{flex:none;width:26px;text-align:center;font-size:19px}
.qt-x .btn{display:block;width:100%;min-height:50px;margin:8px 0 0;background:#fff;color:#1e1b2e;font-size:16px;line-height:1.25;text-align:center}
.qt-x .btn.esc{background:#ffffff1f;color:#fff}
.qt-x .btn.pri{background:var(--tom);color:#fff}
.qt-r{display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0 8px}
.qt-r button{width:92px;height:92px;border-radius:50%;background:var(--tom);color:#fff;box-shadow:0 0 0 5px #fff;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .1s;margin:8px}
.qt-r button:active{transform:scale(.92) rotate(-14deg)}
.qt-r b{font:700 32px/1 var(--f-t)}
.qt-r small{font:700 13px/1.1 var(--f-t);letter-spacing:1px}
.qt-f{position:absolute;left:9%;right:auto;width:24.5%;top:52%;text-align:center}
.qt-h{margin:0 0 6px;padding:0;list-style:none;position:relative}
.qt-h li{display:flex;gap:12px;padding:7px 0;font-size:15.5px;line-height:1.38}
.qt-h li b{flex:none;width:30px;text-align:right;font:700 17px/1.25 var(--f-t);color:#ffc83d}
.qt-2{margin:0 0 4px;font:600 21px/1.2 var(--f-t)}
.qt-m{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}
.qt-m .qt-c{margin:0;border-radius:14px}
.qt-m figcaption{font:600 13px var(--f-t);text-align:center;margin-top:4px;opacity:.85}
.qt-m figure{margin:0}
@media(prefers-reduced-motion:reduce){.qt-c.vai,.qt-x p.re{animation:none}}
@media(max-height:700px){.qt-c{aspect-ratio:320/170}.qt-i b{font-size:38px}}
`);
let V = null, ocupado = false;
const tela = () => { let s = $('scr-qt'); if (s && s._qt) return s; const app = $('app'); if (!app || !document.createElement || !app.insertBefore) return null; s = document.createElement('section'); s.id = 'scr-qt'; s.className = 'scr'; s._qt = 1; app.insertBefore(s, $('sheet') || null); return s; };
const cara = (x, a) => B.avatar({ id: 'demo', first: x.n, g: x.g, av: x.av, age: a, hap: 78, bond: 90, alive: true });
const gente = L => L.filter(q => q[3]).map((q, i) => `<div class="g" data-g="${i}" style="left:${q[2]}%;width:${q[3]}%;bottom:${q[4]}%">${cara(q[0], q[1])}</div>`).join('');
const quadro = (v, P, depois) => { const f = typeof P.cena === 'function' ? P.cena(v) : CENA[P.cena](v); const [tras, frente] = f.split('§'), sv = x => `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${x}</svg>`; return `${sv(tras + (P.extra ? P.extra(v) : ''))}${gente(P.gente(v).concat(depois && P.de ? P.de(v) : []))}${frente ? sv(frente) : ''}`; };
const quadroFim = v => `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${velorio(v, true)}</svg>${gente([[v, 91, 11.5, 18, 53], [v.gv, 91, 72.5, 15, 13], [v.am, 91, 42.5, 15, 13], [v.ne, 29, 12.5, 15, 13], [v.fi, 58, 27.5, 15, 13]])}`;
const guarda1 = () => { const m = QL.M(); if (V && V.k > 0 && V.k < PASSOS.length) m.tr = V; else delete m.tr; B.saveMeta(); };
const titulo = P => (typeof P.ti === 'function' ? P.ti(V) : P.ti);
const vibra = () => { try { if (navigator.vibrate && B.meta.settings.vibrate) navigator.vibrate(12); } catch (e) { /* sem vibração */ } };

const mostra = () => {
  const s = tela(); if (!s) return; const P = PASSOS[V.k], vista = a => V.k > 0 && (P.a < a || (P.a === a && V.c[P.k] != null));
  s.innerHTML = `<div class="qt-t"><button class="ib" id="qtX" aria-label="Sair">✕</button><div class="qt-p" aria-label="As quatro coisas sem explicação">${PISTA.map(([ic, a]) => `<span class="${vista(a) ? 'ok' : ''}" data-a="${a}">${ic === 'ob' ? OBJ[V.ob].ic : ic}</span>`).join('')}</div></div>
  <div class="qt-c vai" id="qtC" style="filter:saturate(${(0.72 + 0.4 * (1 - P.a / 91)).toFixed(2)})">${quadro(V, P)}</div>
  <div class="qt-i"><b id="qtA">${P.a}</b><small>${P.a === 1 ? 'ano' : 'anos'}</small><h2>${esc(titulo(P))}</h2></div>
  <div class="qt-x" id="qtT" aria-live="polite"><p>${esc(P.tx(V))}</p>${P.lista ? `<ul class="qt-l">${P.lista(V).map(x => `<li><span>${x[0]}</span><div>${esc(x[1])}</div></li>`).join('')}</ul>` : ''}<div id="qtO">${P.ch(V).map((x, i) => `<button class="btn" data-i="${i}">${esc(x[0])}</button>`).join('')}</div></div>`;
  UI().show('qt');
  $('qtX').onclick = () => { B.sfx('tap'); guarda1(); QL.abre(); };
  s.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => escolhe(+b.dataset.i); });
  const x = $('qtT'); if (x) x.scrollTop = 0;
};
const escolhe = i => {
  const P = PASSOS[V.k], x = P.ch(V)[i]; if (!x || V.c[P.k] != null) return; B.sfx('good'); vibra();
  V.c[P.k] = i;
  const s = tela(), o = $('qtO'), T = $('qtT'), prox = PASSOS[V.k + 1];
  if (P.de) { $('qtC').classList.remove('vai'); $('qtC').innerHTML = quadro(V, P, true); }
  if (V.k > 0) s.querySelectorAll(`.qt-p [data-a="${P.a}"]`).forEach(e => e.classList.add('ok'));
  const d = prox ? P.a - prox.a : 0;
  o.innerHTML = `<p class="re">${esc(x[1])}</p>${prox ? `<div class="qt-r"><button id="qtB" aria-label="Voltar ${d} ${d === 1 ? 'ano' : 'anos'}"><b>−${d}</b><small>${d === 1 ? 'ANO' : 'ANOS'}</small></button></div>` : '<button class="btn pri" id="qtB">Ver tudo no sentido certo</button>'}`;
  o.scrollIntoView && o.scrollIntoView({ block: 'end', behavior: 'smooth' }); if (T) T.scrollTop = T.scrollHeight;
  $('qtB').onclick = prox ? volta : final;
};
// a volta: o número desce e o rosto acompanha, ano por ano
const volta = () => {
  if (ocupado) return; const P = PASSOS[V.k], N = PASSOS[V.k + 1], b = $('qtA'), eu = $('qtC') && $('qtC').querySelector('[data-g="0"]'); let a = P.a;
  const lento = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fim = () => { ocupado = false; V.k++; guarda1(); mostra(); };
  B.sfx('age'); vibra(); if (lento || typeof document === 'undefined' || document.hidden) return fim();
  ocupado = true; const pas = Math.max(45, 420 / (P.a - N.a));
  const tic = () => { a--; if (b) b.textContent = a; if (eu) eu.innerHTML = cara(V, a); if (a > N.a) setTimeout(tic, pas); else setTimeout(fim, 160); }; setTimeout(tic, pas);
};
const texto = v => `${v.n} ${v.u}, de trás para a frente\n\n${historia(v).map(x => `${x[0]} ${x[0] === 1 ? 'ano' : 'anos'}: ${x[1]}`).join('\n')}\n\nAos 91, num dia de sol:\n${chegada(v).map(x => `${x[0]} ${x[1]}`).join('\n')}\n\n"${frase(v)}"`;
const final = () => {
  const s = tela(), v = V, m = QL.M(); if (!s) return; if (!v.fim) { v.fim = 1; m.tf = (m.tf || 0) + 1; delete m.tr; B.saveMeta(); B.sfx('ach'); B.confetti && B.confetti(60); }
  s.innerHTML = `<div class="qt-t"><button class="ib" id="qtX" aria-label="Sair">✕</button><div class="qt-p">${PISTA.map(([ic]) => `<span class="ok">${ic === 'ob' ? OBJ[v.ob].ic : ic}</span>`).join('')}</div></div>
  <div class="qt-x" id="qtT" style="padding-top:4px"><h2 class="qt-2" style="font-size:25px">${esc(v.n)} ${esc(v.u)}</h2><p style="opacity:.85;margin-bottom:12px">A mesma vida, agora no sentido certo.</p>
  <ol class="qt-h">${historia(v).map(x => `<li><b>${x[0]}</b><div>${esc(x[1])}</div></li>`).join('')}</ol>
  <h2 class="qt-2" style="margin-top:16px">Aos 91, num dia de sol</h2>
  <div class="qt-c" id="qtZ" style="margin:8px 0 6px">${quadroFim(v)}</div><p style="text-align:center;font:600 18px/1.3 var(--f-t);color:#ffc83d;margin:6px 0 10px">"${esc(frase(v))}"</p>
  <ul class="qt-l">${chegada(v).map(x => `<li><span>${x[0]}</span><div>${esc(x[1])}</div></li>`).join('')}</ul>
  <button class="btn pri" id="qtF">Viver essa vida para a frente</button><button class="btn" id="qtO2">Outra pessoa, de trás para a frente</button><button class="btn esc" id="qtS">📋 Copiar a história</button></div>`;
  UI().show('qt'); const x = $('qtT'); if (x) x.scrollTop = 0;
  $('qtX').onclick = () => { B.sfx('tap'); QL.abre(); };
  $('qtO2').onclick = () => { B.sfx('tap'); V = sorteia(); mostra(); };
  $('qtS').onclick = async () => { try { await navigator.clipboard.writeText(texto(v)); UI().toast('História copiada', '📋'); } catch (e) { UI().toast('Este navegador não deixou copiar.', '⚠️'); } };
  $('qtF').onclick = async () => { B.sfx('tap'); if (B._qlTemVida() && !(await UI().confirm('Começar outra vida?', 'Sua vida em andamento será perdida.', 'Começar', 'Cancelar', '⏪'))) return; QL._tr = resumo(v); QL.comeca('tras', { g: v.g, first: v.n, last: v.u, country: 'BR', city: B.pick(B.COUNTRIES.BR.cities), cls: '', traits: [], av: Object.assign({}, v.av) }); };
};
const abre = async () => {
  const m = QL.M(), g0 = m.tr;
  if (g0 && g0.k > 0 && g0.k < PASSOS.length && g0.am && g0.c) { if (await UI().confirm('Continuar a volta?', `Você parou aos ${B.anos(PASSOS[g0.k].a)} de ${g0.n}.`, 'Continuar', 'Outra pessoa', '⏪')) { V = g0; if (V.c[PASSOS[V.k].k] != null) delete V.c[PASSOS[V.k].k]; return mostra(); } }
  V = sorteia(); mostra();
};

// ======================================================================
// A MESMA PESSOA, PARA A FRENTE
// ======================================================================
const mini = x => ({ n: x.n, g: x.g, av: x.av });
const resumo = v => ({ am: mini(v.am), par: mini(v.par), gv: v.gv.n, ob: v.ob, fr: frase(v), pa: PALAVRA[v.pa].w, cv: v.c.cv || 0 });
const acha = i => B.npcs().concat(B.G.npcs.filter(x => !x.alive)).find(x => x.id === i);
const VIDA = QL.vida({
  id: 'tras', gr: 'oculto', ic: '⏪', n: 'A mesma vida, para a frente',
  d: 'Você já viu como termina. Falta viver.', rg: 'Algumas coisas vão parecer repetidas. São as que você escolheu quando ainda não tinham acontecido.',
  dn: 'Outra vida de trás para a frente', denovo: () => abre(),
  nova: G => { G.ql.h = QL._tr || resumo(Object.assign(sorteia(), { c: {} })); QL._tr = null; B.log('Você nasceu aos berros, numa sala cheia de gente rindo. Por um segundo, achou que já conhecia todo mundo.', 'big'); },
  ano: G => {
    const h = G.ql.h, a = G.me.age, O = OBJ[h.ob]; if (!h || G.prison) return;
    if (a === 6) { B.log(`${h.ob === 1 ? 'Sua avó' : 'Seu avô'} pôs ${O.um} na sua mão. Você fechou os dedos antes de alguém mandar.`, 'good big'); B.memory(`Ganhou ${O.um}`, O.ic); }
    if (a === 12) { const x = B.newNpc({ rel: 'amigo', first: h.am.n, g: h.am.g, age: 12, bond: 86 }); x.av = Object.assign({}, h.am.av); G.ql.a = x.id; B.incFlag('friendsMade'); B.log(`${x.first} entrou atrasad${B.gp(x, 'o', 'a')} na sala e perguntou se podia sentar do seu lado. Você já tinha tirado a mochila da cadeira.`, 'good big'); B.memory(`${x.first} sentou na cadeira do lado`, '🪑', x.id); }
    if (a >= 19 && !G.ql.g) { G.ql.g = 1; B.karma(4); B.log(['Caiu um temporal. Você deu o seu guarda-chuva vermelho para alguém na marquise e saiu correndo. Só no quarteirão seguinte percebeu que estava rindo.', 'Caiu um temporal. Você dividiu o seu guarda-chuva vermelho com alguém que ia a uma entrevista e, na porta, deixou o guarda-chuva lá.', 'Caiu um temporal. Você trocou um guarda-chuva vermelho por meio sanduíche de queijo e achou justo.'][h.cv] || '', 'good big'); B.memory('Ficou sem o guarda-chuva vermelho', '☂️'); }
    if (a >= 26 && !G.ql.hr) {
      if (B.partner()) { G.ql.hr = 1; B.log(`Na fila do pão, ${h.par.n} perguntou as horas. Você disse "nove e dez", sorriu e foi para casa, onde tinha gente esperando o pão.`, 'big'); }
      else B.popup({ icon: '🥖', title: 'As horas', _ql: 1, text: `Na fila do pão, alguém pergunta as horas. O nome é ${h.par.n}. Você sabe o nome antes de ouvir. São nove e dez.`, choices: [
        { t: '"Eu conto no caminho"', fx: () => { G.ql.hr = 1; const x = B.newNpc({ rel: 'namorado', first: h.par.n, g: h.par.g, age: 25, bond: 88 }); x.av = Object.assign({}, h.par.av); x.together = 0; G.ql.p = x.id; B.incFlag('partners'); B.stat('hap', 12); B.memory('Começou a namorar ' + x.first, '💘', x.id); return { t: `Vocês saíram sem o pão. Você e ${x.first} estão namorando, e parece que faz anos. 💘`, c: 'good big' }; } },
        { t: '"Nove e dez"', fx: () => { G.ql.hr = 1; return { t: `Você disse as horas. ${h.par.n} agradeceu e foi embora com dois pães. Você ficou olhando a porta por mais tempo do que a porta merecia.` }; } }] });
    }
    if (a === 50) { const x = acha(G.ql.a); if (x && x.alive && x.bond >= 25) B.popup({ icon: '🍽️', title: 'A frase', _ql: 1, text: `Um assunto bobo, uma mesa, ${x.first} do outro lado. Uma frase pronta apareceu inteira na sua boca. Você já sabe quanto ela custa.`, choices: [
      { t: 'Engolir a frase', fx: () => { B.bond(x, 14); B.stat('hap', 5); return { t: `Desceu com batata. ${x.first} pediu o sal, e a tarde continuou.`, c: 'good' }; } },
      { t: 'Dizer assim mesmo', fx: () => { x.bond = 12; B.stat('hap', -8); return { t: `Você disse. ${x.first} pegou o casaco, parou na porta e esperou três segundos. Você contou os três.`, c: 'bad' }; } }] }); }
  },
  fim: G => { const h = G.ql.h; return !h ? '' : G.ql.g ? `Fazia sol. ${h.gv} apareceu com um guarda-chuva vermelho aberto, criou coragem, entrou e disse: ${h.cv === 2 ? '"vim desfazer a troca"' : '"vim devolver"'}. Embaixo da sua foto estava escrito: "${h.fr}"` : `No meio do silêncio, alguém cochichou "${h.pa}". Ninguém sabia por quê, e todo mundo riu.`; },
  itens: G => {
    const h = G.ql.h, a = G.me.age, x = G.ql.a && acha(G.ql.a), y = G.ql.p && acha(G.ql.p); if (!h) return [];
    const L = [[6, OBJ[h.ob].ic, `${OBJ[h.ob].um}`, 'Está no bolso'], [12, '🪑', x ? `${x.first} sentou na cadeira do lado` : 'Uma cadeira vazia do seu lado', x ? (x.alive ? `Afinidade ${Math.round(x.bond)}%` : 'Guardou o seu lugar') : ''], [19, '☂️', 'Um guarda-chuva vermelho', 'Alguém ficou de devolver'], [26, '🥖', y ? `${y.first} perguntou as horas` : 'Nove e dez da manhã, numa padaria', y ? (y.alive ? B.relName(y) : 'Valeu cada minuto') : ''], [50, '🍽️', 'Uma frase na ponta da língua', '']];
    return [{ h: 'O que você já viu acontecer' }].concat(L.map(z => (a >= z[0] ? { icon: z[1], t: B.cap(z[2]), s: z[3] } : { icon: '🌫️', t: `Alguma coisa aos ${B.anos(z[0])}`, s: 'Você quase lembra' })), [{ icon: '🖼️', t: `"${h.fr}"`, s: 'Você ainda não disse isto' }]);
  },
  chama: G => 'Você já viu como termina',
  st: [
    { t: 'Fazer 70 anos com quem sentou do seu lado por perto (afinidade 60)', ok: G => { const x = G.ql.a && acha(G.ql.a); return G.me.age >= 70 && !!x && x.alive && x.bond >= 60; }, pr: G => { const x = G.ql.a && acha(G.ql.a); return x && !x.alive ? [0, 'A cadeira ficou vazia'] : [B.clamp(G.me.age / 70, 0, 1), x ? `${x.first}: afinidade ${Math.round(x.bond)}%` : 'Ainda não chegou']; } },
    { t: 'Casar com quem perguntou as horas', ok: G => { const x = G.ql.p && acha(G.ql.p); return !!x && (x.rel === 'conjuge' || x.married != null); }, pr: G => [G.ql.p ? 0.5 : 0, G.ql.p ? 'Falta o sim' : 'Aos 26, na fila do pão'] },
    { t: 'Chegar aos 91, como da outra vez', ok: G => G.me.age >= 91, pr: G => [B.clamp(G.me.age / 91, 0, 1), `Faltam ${B.anos(Math.max(0, 91 - G.me.age))}`] }
  ]
});
QL.TRAS = { id: 'tras', ic: '⏪', n: 'De trás para a frente', d: 'Começa no velório, aos 91. Cada toque volta uns anos. As suas escolhas explicam o que você já viu.', st: VIDA.st, abre };
QL.tr = { PASSOS, sorteia, historia, chegada, texto, frase, resumo, CENA, velorio, quadro, quadroFim };
})();
