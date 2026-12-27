/* BoboLife — futebol: banco de textos (clubes, lances, bastidores, base, segunda vida). O motor está em js/sys/futebol.js.
   Macros: <masculino|feminino> segue a categoria do jogador (time, adversário e juiz de linha jogam na mesma);
   {N} nome na camisa · {A} parceiro de time · {D} camisa 10 · {T} treinador ({T:o|a}) · {m} minuto
   {c}/{r} nome curto do seu time e do adversário; com artigo: {oc} {dc} {nc} {ac} {or} {dr} {nr} {ar} (maiúscula: {Oc} {Or}) */
'use strict';
(function () {
const B = window.B;
const D = B.ftD = {};

// ---------- posições e estilos ----------
D.POS = {
  gol: { n: ['Goleiro', 'Goleira'], c: 'G', i: '🧤', d: 'Defende, grita e leva a culpa.', num: 1, g: 0, a: 0 },
  zag: { n: ['Zagueiro', 'Zagueira'], c: 'Z', i: '🧱', d: 'Corta, marca e sobe no escanteio.', num: 4, g: 0.14, a: 0.05 },
  lat: { n: ['Lateral', 'Lateral'], c: 'L', i: '🏃', d: 'Corre o campo inteiro, ida e volta.', num: 6, g: 0.18, a: 0.45 },
  mei: { n: ['Meia', 'Meia'], c: 'M', i: '🧭', d: 'Pensa o jogo e dá o passe.', num: 8, g: 0.5, a: 0.6 },
  ata: { n: ['Atacante', 'Atacante'], c: 'A', i: '🎯', d: 'Faz gol ou explica por que não fez.', num: 9, g: 1, a: 0.25 }
};
D.EST = {
  R: { i: '🔥', n: 'raça', q: 'na raça' },
  A: { i: '🎩', n: 'arte', q: 'com arte' },
  F: { i: '🧊', n: 'frieza', q: 'com frieza' },
  T: { i: '🤝', n: 'jogo de equipe', q: 'para o time' }
};

// ---------- clubes de fora do Brasil ----------
// id: [nome, curto, ícone, cor1, cor2, país, cidade, divisão, rival]
D.FORA = {
  sporting: ['Sporting Bobo de Lisboa', 'Sporting Bobo', '🦁', '#1f8a4c', '#ffffff', 'PT', 'Lisboa', 3, 'pastel'],
  pastel: ['Clube do Pastel de Nata', 'Pastel de Nata', '🥮', '#e8a31c', '#5a3216', 'PT', 'Porto', 3, 'sporting'],
  bobonnais: ['Olympique Bobonnais', 'Bobonnais', '🥖', '#2d4fa8', '#ffffff', 'FR', 'Lyon', 3, 'parisbobo'],
  borussia: ['Borussia Bobo', 'Borussia Bobo', '🥨', '#f2c21b', '#1d1d1d', 'DE', 'Colônia', 3, 'chucrute'],
  bobrileno: ['Atlético Bobrileño', 'Bobrileño', '🧸', '#c8283c', '#ffffff', 'ES', 'Madri', 3, 'galactico'],
  siesta: ['Real Siesta', 'Real Siesta', '😴', '#8a5fc0', '#ffffff', 'ES', 'Sevilha', 3, 'bobrileno'],
  lasanha: ['Lasanha Calcio', 'Lasanha', '🍝', '#d6472e', '#ffe9b8', 'IT', 'Nápoles', 3, 'espresso'],
  chacinco: ['Chá das Cinco Futebol Clube', 'Chá das Cinco', '🫖', '#7a2e52', '#f4ead2', 'GB', 'Liverpool', 3, 'bobocity'],
  galactico: ['Real Club Galáctico', 'Galáctico', '🪐', '#f4f4f8', '#6a4bb0', 'ES', 'Madri', 4, 'bobrileno'],
  bobocity: ['Bobo City', 'Bobo City', '🛢️', '#7fc4ea', '#17304f', 'GB', 'Manchester', 4, 'chacinco'],
  parisbobo: ['Paris Bobo-Germain', 'Paris Bobo', '🗼', '#1d2f63', '#d8364a', 'FR', 'Paris', 4, 'bobonnais'],
  espresso: ['Espresso de Milão', 'Espresso', '☕', '#4a2c1a', '#e9d3b0', 'IT', 'Milão', 4, 'lasanha'],
  chucrute: ['Chucrute de Munique', 'Chucrute', '🥬', '#b8242e', '#ffffff', 'DE', 'Munique', 4, 'borussia'],
  // aposentadoria dourada: só procuram veterano com nome
  flamingo: ['Flamingo de Miami', 'Flamingo', '🦩', '#f58fb0', '#1d1d1d', 'US', 'Miami', 2, 'guaxinim'],
  polvo: ['Polvo Elétrico de Osaka', 'Polvo Elétrico', '🐙', '#d8405a', '#ffd23d', 'JP', 'Osaka', 2, 'bonsai'],
  ornitorrinco: ['Ornitorrinco de Perth', 'Ornitorrinco', '🦆', '#2a9a8c', '#ffd23d', 'AU', 'Perth', 2, 'cangurus']
};
D.DOURADO = ['flamingo', 'polvo', 'ornitorrinco'];
// quem nasce fora começa pelos clubes de lá: [divisão, nome, curto, ícone, cor1, cor2, cidade]
D.LOCAL = {
  PT: [[0, 'Bacalhau de Aveiro', 'Bacalhau', '🐟', '#2f6f9f', '#ffffff', 'Aveiro'], [1, 'Galo Teimoso de Braga', 'Galo Teimoso', '🐓', '#c0392b', '#1d1d1d', 'Braga'], [2, 'Saudade de Coimbra', 'Saudade', '🎓', '#2b2b2b', '#ffffff', 'Coimbra']],
  ES: [[0, 'Azeitona de Málaga', 'Azeitona', '🫒', '#6d8b2f', '#ffffff', 'Málaga'], [1, 'Leque de Valência', 'Leque', '🪭', '#e67e22', '#ffffff', 'Valência'], [2, 'Sesta de Barcelona', 'Sesta', '🛋️', '#2d4fa8', '#ffd23d', 'Barcelona']],
  FR: [[0, 'Caracol de Bordeaux', 'Caracol', '🐌', '#7a2e52', '#ffffff', 'Bordeaux'], [1, 'Guarda-Sol de Nice', 'Guarda-Sol', '⛱️', '#2a9a8c', '#ffffff', 'Nice'], [2, 'Sabonete de Marselha', 'Sabonete', '🧼', '#7fc4ea', '#ffffff', 'Marselha']],
  DE: [[0, 'Relógio de Berlim', 'Relógio', '⏰', '#2b2b2b', '#ffd23d', 'Berlim'], [1, 'Mostarda de Frankfurt', 'Mostarda', '🌭', '#d9a514', '#ffffff', 'Frankfurt'], [2, 'Almirante de Hamburgo', 'Almirante', '⚓', '#17304f', '#ffffff', 'Hamburgo']],
  IT: [[0, 'Vaporetto de Veneza', 'Vaporetto', '🛶', '#1f8a4c', '#ffffff', 'Veneza'], [1, 'Moldura de Florença', 'Moldura', '🖼️', '#8a5fc0', '#ffffff', 'Florença'], [2, 'Motoneta de Roma', 'Motoneta', '🛵', '#c8283c', '#ffd23d', 'Roma']],
  GB: [[0, 'Gaita de Edimburgo', 'Gaita', '🎐', '#1f6f5c', '#ffffff', 'Edimburgo'], [1, 'Garoa Fina de Manchester', 'Garoa Fina', '🌧️', '#66758c', '#ffffff', 'Manchester'], [2, 'Neblina de Londres', 'Neblina', '🌫️', '#3a3f52', '#ffffff', 'Londres']],
  US: [[0, 'Guaxinim de Boston', 'Guaxinim', '🦝', '#66758c', '#ffffff', 'Boston'], [1, 'Rosquinha de Chicago', 'Rosquinha', '🍩', '#f58fb0', '#5a3216', 'Chicago'], [2, 'Letreiro de Los Angeles', 'Letreiro', '🌴', '#6a4bb0', '#ffd23d', 'Los Angeles']],
  AR: [[0, 'Alfajor de Mendoza', 'Alfajor', '🍪', '#5a3216', '#ffffff', 'Mendoza'], [1, 'Mate Amargo de Rosário', 'Mate Amargo', '🧉', '#1f8a4c', '#ffffff', 'Rosário'], [2, 'Bandoneón de Buenos Aires', 'Bandoneón', '🪗', '#7fc4ea', '#ffffff', 'Buenos Aires']],
  MX: [[0, 'Pimenta de Monterrey', 'Pimenta', '🌶️', '#c8283c', '#ffffff', 'Monterrey'], [1, 'Sombrero de Guadalajara', 'Sombrero', '👒', '#e67e22', '#ffffff', 'Guadalajara'], [2, 'Axolote da Cidade do México', 'Axolote', '🦎', '#f58fb0', '#1f8a4c', 'Cidade do México']],
  JP: [[0, 'Boneco de Neve de Sapporo', 'Boneco de Neve', '⛄', '#7fc4ea', '#ffffff', 'Sapporo'], [1, 'Bonsai de Kyoto', 'Bonsai', '🪴', '#1f8a4c', '#ffffff', 'Kyoto'], [2, 'Trem-Bala de Tóquio', 'Trem-Bala', '🚅', '#2d4fa8', '#ffffff', 'Tóquio']],
  KR: [[0, 'Farol de Busan', 'Farol', '🗼', '#17304f', '#ffd23d', 'Busan'], [1, 'Pandeiro de Daegu', 'Pandeiro', '🪘', '#c8283c', '#ffffff', 'Daegu'], [2, 'Tigre Sonolento de Seul', 'Tigre Sonolento', '🐯', '#e67e22', '#1d1d1d', 'Seul']],
  CA: [[0, 'Castor de Calgary', 'Castor', '🦫', '#5a3216', '#ffffff', 'Calgary'], [1, 'Xarope de Montreal', 'Xarope', '🍁', '#c8283c', '#ffffff', 'Montreal'], [2, 'Alce de Toronto', 'Alce', '🫎', '#17304f', '#ffffff', 'Toronto']],
  AO: [[0, 'Palanca de Huambo', 'Palanca', '🐃', '#2b2b2b', '#d8364a', 'Huambo'], [1, 'Embondeiro de Benguela', 'Embondeiro', '🌳', '#1f8a4c', '#ffd23d', 'Benguela'], [2, 'Atlético da Ilha de Luanda', 'Atlético da Ilha', '🏝️', '#d6472e', '#ffffff', 'Luanda']],
  AU: [[0, 'Coala de Brisbane', 'Coala', '🐨', '#66758c', '#ffffff', 'Brisbane'], [1, 'Bumerangue de Melbourne', 'Bumerangue', '🪃', '#e67e22', '#1d1d1d', 'Melbourne'], [2, 'Canguru de Sydney', 'Canguru', '🦘', '#d9a514', '#1f8a4c', 'Sydney']]
};
// seleções adversárias (com artigo, para não errar a preposição)
D.PAISES = [['Argentina', 'a', '🇦🇷', 'AR'], ['França', 'a', '🇫🇷', 'FR'], ['Alemanha', 'a', '🇩🇪', 'DE'], ['Itália', 'a', '🇮🇹', 'IT'], ['Espanha', 'a', '🇪🇸', 'ES'], ['Inglaterra', 'a', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'GB'], ['Holanda', 'a', '🇳🇱', 'NL'], ['Croácia', 'a', '🇭🇷', 'HR'], ['Bélgica', 'a', '🇧🇪', 'BE'], ['Japão', 'o', '🇯🇵', 'JP'], ['México', 'o', '🇲🇽', 'MX'], ['Uruguai', 'o', '🇺🇾', 'UY'], ['Canadá', 'o', '🇨🇦', 'CA'], ['Senegal', 'o', '🇸🇳', 'SN'], ['Austrália', 'a', '🇦🇺', 'AU'], ['Bobônia', 'a', '🏰', 'BO'], ['Brasil', 'o', '🇧🇷', 'BR']];

// ---------- treinadores ----------
D.TEC = {
  ret: { n: 'Retranqueiro|Retranqueira', i: '🚌', g: 'F', d: 'Acha 1 a 0 um exagero.', x: ['pediu para o time "sofrer com organização"', 'comemorou um 0 a 0 como quem ganha na loteria', 'escalou seis na defesa e chamou de ousadia'] },
  pai: { n: 'Paizão|Mãezona', i: '🫂', g: 'T', d: 'Abraça primeiro, corrige depois, chora no meio.', x: ['levou bolo para o vestiário depois da derrota', 'perguntou se você estava comendo direito', 'fez a preleção com a voz embargada'] },
  sar: { n: 'Linha-dura|Linha-dura', i: '📏', g: 'R', d: 'Multa atraso, boné e suspiro.', x: ['multou o elenco inteiro por riso em horário de treino', 'mediu a altura das meias com uma régua', 'fez o time correr na chuva para "criar memória"'] },
  pra: { n: 'Da prancheta|Da prancheta', i: '📋', g: 'F', d: 'Tem gráfico até do cafezinho.', x: ['apresentou 61 slides sobre lateral cobrado', 'explicou o próximo adversário com setas de quatro cores', 'mandou um mapa de calor da sua última sesta'] },
  mal: { n: 'Imprevisível|Imprevisível', i: '🎲', g: 'A', d: 'Já escalou o time por ordem alfabética.', x: ['trocou o goleiro no intervalo "pela energia"', 'treinou o time inteiro de olho vendado', 'consultou o massagista sobre a escalação'] },
  cra: { n: 'Ex-craque|Ex-craque', i: '🕶️', g: 'A', d: 'No tempo dele era melhor. Ele avisa.|No tempo dela era melhor. Ela avisa.', x: ['interrompeu o treino para contar um gol de trinta anos atrás', 'pediu a bola, errou o lance e culpou o gramado', 'mostrou o próprio DVD na preleção'] }
};

// ---------- tempo, apelidos, grito ----------
D.CLIMA = [['noite limpa', '🌙', 'noite de céu limpo'], ['sol de rachar', '☀️', 'sol de rachar'], ['chuva fina', '🌧️', 'chuva fina'], ['temporal', '⛈️', 'temporal'], ['frio de doer', '🥶', 'frio de doer'], ['vento forte', '🌬️', 'vento forte']];
D.APELIDO = ['Marmita', 'Ventilador', 'Chinelo', 'Parafuso', 'Pipoca', 'Azeite', 'Cotonete', 'Biscoito', 'Farofa', 'Maçaneta', 'Girafa', 'Sabonete', 'Tomada', 'Bigorna', 'Vagalume', 'Paçoca', 'Bueiro', 'Quiabo', 'Torresmo', 'Trovoada'];
// rima pelo fim do nome: o primeiro que casar vale
D.RIMA = [
  [/ão$|an$|am$/, '{N}, {N}, bola na mão,\nquem não gostar que reclame no portão!'],
  [/inho$/, 'Vem devagar, vem de mansinho,\nque o jogo é nosso com {N} no caminho!'],
  [/inha$/, 'Pão na chapa, café na cozinha,\nquem manda no jogo é {N}, e a semana é minha!'],
  [/el$|éu$|eu$/, 'Subiu a bola, tocou no céu,\nquem trouxe de volta foi {N}, tira o chapéu!'],
  [/ia$|ías?$/, 'Chova de noite, faça sol de dia,\nonde tem {N} tem gritaria!'],
  [/ana$|ama$/, 'Perdi o sono, caí da cama,\nsó levantei porque é {N} que chama!'],
  [/ar$|á$|a[ií]$/, 'Pode correr, pode marcar,\n{N} vai passar, {N} vai passar!'],
  [/or$|ô$/, 'Doutor, doutor, que é essa dor?\nÉ {N} chegando, chama o narrador!'],
  [/on$|om$/, 'Aumenta o som, aumenta o som,\ncom {N} em campo até o ruim fica bom!'],
  [/ice$|isse$|is$/, 'Ninguém previu, ninguém me disse,\nque o mundo era redondo até surgir {N}, que tolice!'],
  [/ato$|ado$|aldo$/, 'Assina embaixo, está lavrado:\njogo com {N} é resultado!'],
  [/ina$|ima$/, 'Não é remédio, não é vacina,\nminha segunda só melhora com {N}!'],
  [/ela$|éla$|era$/, 'Apaga a novela, fecha a janela,\nque hoje tem {N} na passarela!'],
  [/ete$|eti$/, 'Não tem ninguém que interprete:\nquando é {N}, o estádio derrete!'],
  [/é$|ê$/, 'Café com pão, pão com café,\nquem resolve o jogo é {N}, bota fé!'],
  [/ola$|oca$|ofa$/, 'Rola a bola, rola a bola,\n{N} em campo faz escola!'],
  [/o$/, 'Eu perco o ônibus, eu perco o ovo,\nmas grito {N} e grito de novo!'],
  [/a$/, 'Pode chover, pode faltar água,\ncom {N} em campo a gente nem tem mágoa!']
];
D.GRITO = {
  gol: ['Pode chutar, pode rezar,\n{no} {N} não vai entrar!', 'Fechou a porta, passou a chave,\n{o} {N} guardou a trave!'],
  zag: ['Não passa boi, não passa boiada,\n{o} {N} botou cerca na estrada!', 'Quem quer passar tira a senha,\n{o} {N} rachou a lenha!'],
  R: ['{N} não cansa, {N} não cai,\nse a perna não vai, o coração vai!', 'Sua a camisa, rasga o calção,\n{N} joga por mim e pelo meu irmão!'],
  A: ['Dribla um, dribla mais dois,\n{N} dribla agora e explica depois!', 'Cadê a bola? Ninguém achou!\nPergunta {pro} {N}, que foi quem guardou!'],
  F: ['O estádio treme, o juiz apitou,\ne {N} nem piscou, e {N} nem piscou!', 'Gelo no copo, gelo na veia,\n{N} resolve e o resto sapateia!'],
  T: ['Um toca aqui, outro toca lá,\ncom {N} no meio até eu sei jogar!', 'Divide o pão, divide o gol,\nquem passa pra todos é {N}, que craquou!']
};

// ---------- lances ----------
// c(id, posições, título, texto, [rótulo, estilo, risco 1-3, tipo, deu certo, deu errado, narração], extras)
// tipo: g gol · a assistência · d defesa/corte · x outro · p pênalti (minijogo) · f falta (minijogo) · s defesa (minijogo)
// extras: v = começa vencendo · k = tipos de jogo · cond(X)
const L = D.LANCES = [];
const c = (id, pos, t, x, o, e) => L.push(Object.assign({ id, pos, t, x, o }, e || {}));

c('cruz', 'AM', 'Bola na área', 'O cruzamento vem alto demais para o pé e baixo demais para fingir que você não viu.', [
  ['Bicicleta', 'A', 3, 'g', 'Você saiu do chão de costas e a bola saiu do seu pé para o ângulo. Teve torcedor que precisou sentar.', 'Você acertou o ar com muita categoria. O gramado revidou.', 'a bola vem alta, {N} tira os dois pés do chão... de bicicleta'],
  ['Dominar no peito e bater', 'F', 2, 'g', 'Peito, chão, rede. Nessa ordem, como manda o manual.', 'A bola escapou do peito e foi parar no gandula, que dominou melhor.', '{N} amacia no peito, deixa quicar uma vez só e enche o pé'],
  ['Ajeitar de cabeça para {A}', 'T', 1, 'a', '{A} chegou batendo e saiu correndo na sua direção. Vocês caíram abraçad<os|as> em cima da bandeirinha.', 'Você ajeitou para {A}. {A} ajeitou para a arquibancada.']]);
c('cara', 'A', 'Cara a cara', '{A} te lançou nas costas da defesa. Agora são você, <o goleiro|a goleira> e um estádio inteiro prendendo a respiração.', [
  ['Cavadinha', 'A', 3, 'g', 'A bola subiu devagar, olhou a paisagem e caiu dentro do gol.', '<O goleiro|A goleira> nem saiu do lugar e agarrou a cavadinha com uma mão, mascando chiclete.', '{N} espera, espera mais um pouco... e cava por cima <do goleiro|da goleira>'],
  ['Driblar <o goleiro|a goleira>', 'R', 2, 'g', 'Você passou, quase perdeu o ângulo e empurrou com a ponta da chuteira.', 'Você driblou <o goleiro|a goleira>, a linha de fundo e um fotógrafo.', '{N} deixa <o goleiro sentado|a goleira sentada> no gramado, quase perde o ângulo e empurra'],
  ['Rasteiro no canto', 'F', 1, 'g', 'Canto baixo, sem enfeite. O gol mais fácil de explicar da sua vida.', 'Foi no canto, como planejado. No canto de fora.', '{N} tira <do goleiro|da goleira> com um toque seco, rente à trave']]);
c('sobra', 'AM', 'Sobrou na entrada da área', 'A zaga {dr} afastou mal e a bola veio quicando, com o seu nome escrito.', [
  ['De primeira, sem deixar cair', 'A', 3, 'g', 'A bola fez uma curva que a física vai precisar explicar.', 'Por cima. Um senhor do último anel devolveu com mais direção.', 'a zaga rebate, {N} nem deixa cair... pega de primeira'],
  ['Cortar para dentro e colocar', 'F', 2, 'g', 'Você deitou a marcação e escolheu o canto como quem escolhe melancia: com três batidinhas.', 'Você cortou <um|uma>, cortou <outro|outra> e cortou a própria chance.', '{N} corta para dentro, levanta a cabeça e coloca no canto'],
  ['Achar {A} livre na direita', 'T', 1, 'a', '{A} só empurrou e já saiu apontando para você.', '{A} estava livre. Livre e <impedido|impedida>.']]);
c('falta', 'AM', 'Falta na meia-lua', 'Vinte e dois metros, barreira de cinco. {D} já está com a bola debaixo do braço, como sempre.', [
  ['Tomar a bola e bater', 'A', 2, 'f', '{D} ainda estava reclamando quando a bola entrou.', '{D} ficou de braços cruzados o resto do jogo, com cara de quem avisou.', '{N} toma distância, a barreira pula, a bola passa por cima e cai'],
  ['Deixar com {D}', 'T', 1, 'x', '{D} acertou o ângulo e comemorou <sozinho|sozinha>, de costas para vocês.', '{D} acertou a barreira. Depois explicou à barreira onde ela errou.', null, { dez: 4 }],
  ['Fazer a jogada ensaiada de quinta', 'T', 2, 'a', 'Três pessoas correram para lados errados de propósito. {A} apareceu na área sem ninguém e marcou.', 'Três pessoas correram para lados errados. Dessa vez, sem querer.']]);
c('penal', 'AM', 'Pênalti a favor', 'O juiz apontou a marca. {D} está olhando para a bola. Você também.', [
  ['Bater você', 'F', 2, 'p', 'Você bateu e nem olhou para {D}. Olhou um pouquinho.', 'Você perdeu e a primeira pessoa a chegar foi {D}, para dizer que teria feito.', '{N} põe a bola na marca, não olha para ninguém, corre e bate'],
  ['Cavadinha no meio do gol', 'A', 3, 'g', '<O goleiro voou|A goleira voou> para o canto. A bola entrou andando.', '<O goleiro ficou parado|A goleira ficou parada>. Foi a defesa mais fácil e mais humilhante do ano.', '{N} corre para o pênalti, para, olha... e cava no meio do gol'],
  ['Dar para {A}, que não marca há oito jogos', 'T', 1, 'x', '{A} marcou e chorou no seu ombro até o quarto árbitro pedir licença.', '{A} isolou. Agora são nove jogos.', null, { ami: 6 }]]);
c('contra', 'AL', 'Contra-ataque', '{Or} mandou o time todo para o escanteio. Você tem sessenta metros de grama pela frente e um pulmão só.', [
  ['Ir até o fim', 'R', 3, 'g', 'Nos últimos dez metros você já corria por educação. Mas chegou, e a bola entrou.', 'No metro quarenta e oito, a perna pediu demissão.', '{N} arranca do próprio campo, passa do meio, ninguém alcança, ninguém alcança'],
  ['Segurar e esperar {A}', 'T', 1, 'a', '{A} chegou na hora certa e marcou. Foi um contra-ataque com hora marcada.', 'Você esperou {A}. A defesa {dr} também esperou.'],
  ['Bater do meio de campo', 'A', 3, 'g', '<O goleiro correu|A goleira correu> de costas, viu a bola passar e seguiu correndo até o vestiário.', 'Faltaram quarenta metros. O gandula agradeceu o passe.', '{N} vê <o goleiro adiantado|a goleira adiantada>, arrisca do meio da rua']]);
c('escan', 'AZ', 'Último escanteio', 'Até <o goleiro subiu|a goleira subiu> para a área. A bola está vindo.', [
  ['Subir no terceiro andar', 'R', 2, 'g', 'Você cabeceou com a testa, a nuca e a fé.', 'Você subiu tão bem que a bola passou por baixo.', 'escanteio fechado, {N} sobe mais que a zaga inteira e testa para o chão'],
  ['Ficar na sobra', 'F', 2, 'g', 'A bola pipocou em seis canelas e escolheu a sua.', 'A sobra foi para o outro lado, onde não tinha ninguém. Muito menos você.', 'bate, rebate, a bola procura um dono, acha {N}'],
  ['Fazer parede para {A}', 'T', 1, 'a', 'Você segurou duas pessoas na base do ombro e da conversa. {A} cabeceou <sozinho|sozinha>.', 'O juiz chamou de falta. Você chamou de posicionamento.']]);
c('marca', 'A', 'Marcação carinhosa', '<O zagueiro|A zagueira> {dr} pisou no seu pé, perguntou da sua mãe e pisou de novo.', [
  ['Responder com um chapéu', 'A', 3, 'g', 'Chapéu, ajeitada e gol. No fim, <ele pediu|ela pediu> a sua camisa.', 'O chapéu saiu curto. O cotovelo que veio depois, não.', '{N} dá um chapéu na marcação, espera a bola descer e fuzila'],
  ['Cavar a expulsão', 'F', 2, 'x', 'Segundo amarelo. Com uma pessoa a mais, {A} achou espaço e resolveu.', 'O juiz mandou você levantar. A arquibancada mandou coisa pior.'],
  ['Arrastar a marcação e abrir para {A}', 'T', 1, 'a', 'Você correu para o nada com muita convicção. <O zagueiro foi|A zagueira foi> atrás e {A} ficou <sozinho|sozinha>.', 'Você arrastou a marcação. {A} arrastou o pé.']]);
c('trave', 'A', 'A trave devolveu', '{D} chutou em vez de tocar, claro. A bola bateu na trave e veio atrás de você, com o gol aberto e a perna errada.', [
  ['De perna ruim mesmo', 'F', 2, 'g', 'Foi de canela. No jornal não aparece a parte do corpo.', 'Gol aberto, perna errada, linha de fundo.', 'na trave! A bola sobra para {N}, de canela, do jeito que dá'],
  ['Carrinho para dentro do gol', 'R', 2, 'g', 'Você, a bola e dois quilos de grama entraram juntos.', 'Você entrou no gol. A bola preferiu esperar do lado de fora.', 'na trave! {N} se joga de carrinho, leva a bola, a rede e o fotógrafo'],
  ['De letra, já que está aberto', 'A', 3, 'g', 'De letra, com o gol vazio. {T} levou as mãos à cabeça duas vezes: uma antes, outra depois.', 'De letra, para fora, com o gol vazio. O vídeo tem trilha sonora de circo.', 'na trave! Sobra para {N}, gol aberto... e me inventa de letra']]);
c('tabela', 'AM', 'Tudo fechado', 'São oito defensores e um corredor onde não passa um pensamento. {A} encosta e pede.', [
  ['Tabelar curto, duas vezes', 'T', 2, 'g', 'Vai, volta, vai, volta. Quando a zaga entendeu, você já estava comemorando.', 'Vai, volta, vai. Não voltou.', '{N} toca, {A} devolve, {N} toca de novo, {A} devolve, e abriu o portão'],
  ['Enfiar no buraco que só você viu', 'A', 2, 'a', 'O passe atravessou quatro pernas e uma opinião contrária. {A} saiu na cara do gol e fez.', 'Só você viu o buraco. {A} foi correr em outro.'],
  ['Girar e soltar o pé de longe', 'R', 3, 'g', 'A bola saiu com raiva acumulada desde a categoria de base.', 'A bola saiu do estádio. Um motorista de ônibus devolveu no terminal.', '{N} gira em cima da marcação e solta um tijolo de trinta metros']]);
c('ritmo', 'M', 'Meio-campo das seis da tarde', 'O jogo virou um ônibus lotado. {T} grita para acalmar. A torcida grita o contrário.', [
  ['Acalmar e rodar a bola', 'F', 1, 'a', 'Quarenta passes depois, {or} cochilou e {A} apareceu na cara do gol.', 'Foram quarenta passes para o lado. O quadragésimo primeiro foi para o adversário.'],
  ['Carregar pelo meio, no peito', 'R', 2, 'g', 'Você passou por quatro pessoas que ainda pediam falta quando a bola entrou.', 'Você passou por três. Eram quatro.', '{N} carrega pelo meio, passa por um tranco, por outro tranco, invade a área'],
  ['Lançamento de cinquenta metros', 'A', 2, 'a', 'A bola atravessou o campo e pousou no pé de {A} como quem chega em casa.', 'O lançamento saiu perfeito para um vendedor de amendoim.']]);
c('dezpede', 'AM', '{D} pediu a bola', '{D} corre para a área de braço levantado. Nunca te passou uma bola na vida. E agora a bola está com você.', [
  ['Passar para {D}', 'T', 1, 'a', '{D} marcou e, na comemoração, apontou para o próprio nome na camisa. O passe foi seu, e a TV mostrou.', '{D} recebeu, driblou <dois|duas>, driblou você e perdeu.', null, { dez: 8 }],
  ['Fingir que passa e bater', 'A', 2, 'g', 'O estádio inteiro olhou para {D}. <O goleiro|A goleira> também.', '{D} parou de braço levantado e ficou assim até o apito, como um monumento.', '{N} olha para {D}, a zaga inteira olha para {D}, e {N} bate no outro canto', { dez: -4 }],
  ['Inverter para {A}', 'T', 2, 'a', 'Do outro lado, {A} dominou com o campo todo para escolher. Escolheu o ângulo.', 'A inversão foi linda e saiu pela lateral.']], { cond: X => !!X.S.dez });
c('final1', 'AML', 'A última bola', 'A placa subiu: mais um minuto. Você tem câimbra, a bola e a atenção de quarenta mil pessoas.', [
  ['Chamar a responsabilidade', 'R', 3, 'g', 'Você foi <sozinho|sozinha>, porque não dava tempo de combinar com ninguém.', 'Você chamou a responsabilidade. Ela veio e cobrou.', 'é a última bola do jogo, {N} pede, {N} recebe, {N} vai sem olhar para o lado'],
  ['Cruzar de três dedos', 'A', 2, 'a', 'A bola fez a curva por fora da defesa e encontrou {A} de olhos fechados. Funcionou.', 'Três dedos, zero direção.'],
  ['Pedir calma', 'F', 1, 'a', 'Você parou a bola, parou o time e achou o passe. Sobraram quarenta segundos.', 'Você pediu calma. O juiz pediu a bola.']], { k: 'mf' });
c('poca', 'AMLZ', 'Gramado alagado', 'Choveu a tarde inteira. A bola anda dois metros e estaciona.', [
  ['Levantar da poça e bater de voleio', 'A', 3, 'g', 'Subiu água, lama e um sapo. A bola foi a única que entrou.', 'Você encheu a cara <do zagueiro|da zagueira> de água e o placar de nada.', 'a bola para na poça, {N} levanta com o bico e emenda de voleio, espirrando água na geral'],
  ['Chutar na poça <do goleiro|da goleira>', 'F', 2, 'g', 'A bola bateu na poça, pensou melhor e passou por baixo <do goleiro|da goleira>.', 'A poça segurou a bola com mais firmeza que muito profissional.', '{N} manda rasteiro, a bola bate na poça, muda de ideia e engana todo mundo'],
  ['Carrinho em tudo que se mexe', 'R', 1, 'd', 'Você deslizou onze metros, tirou a bola e ainda cumprimentou o banco deles. No contra-ataque, saiu o gol.', 'Você deslizou onze metros. A bola estava no doze.']], { cond: X => X.w === 3 || X.w === 2 });
c('tela', 'AML', 'O juiz foi ver a tela', 'Você marcou, comemorou, tirou a camisa, e agora o juiz está parado na frente de uma TV.', [
  ['Ficar ao lado dando opinião', 'R', 2, 'g', 'Você narrou o próprio lance no ouvido do juiz. Gol confirmado e amarelo por falar demais.', 'Mão. Pequena, mas sua. O juiz mostrou em câmera lenta, três vezes.', 'gol de {N}, gol anulado, gol confirmado! Vale duas gargantas este gol'],
  ['Comemorar de novo antes da decisão', 'A', 3, 'g', 'O estádio inteiro fez de conta que valeu. O juiz ficou sem jeito e valeu.', 'Você dançou a comemoração inteira. Aí o juiz abriu os braços.', '{N} comemora antes da hora, o juiz olha a tela, olha para {N}, e aponta o meio'],
  ['Vestir a camisa e esperar', 'F', 1, 'g', 'Quatro minutos olhando para o chão. Aí o braço do juiz apontou para o meio.', 'Impedimento por uma unha. Você passou a semana olhando para o próprio pé.', 'quatro minutos de espera, {N} não se mexe, e o juiz aponta para o centro do campo']]);
c('cera', 'AML', 'Seis minutos para acabar', 'Vocês estão na frente. {Or} mandou todo mundo para a sua área, inclusive um dirigente.', [
  ['Prender a bola na bandeirinha', 'F', 1, 'd', 'Você ficou um minuto e quarenta ali. A bandeirinha já te chamava pelo nome.', 'Um tranco, a bola escapou e o mundo desabou na outra área.'],
  ['Puxar o contra-ataque e matar o jogo', 'R', 2, 'g', 'Gol e jogo morto. O dirigente voltou para o camarote pela sombra.', 'Você puxou o contra-ataque e a defesa ficou lá atrás, sozinha, pensando na vida.', '{N} rouba, arranca, só tem grama pela frente, só tem grama'],
  ['Cair com câimbra', 'T', 2, 'x', 'Você caiu com câimbra na perna esquerda e saiu mancando da direita. Ninguém reparou.', 'O juiz deu sete de acréscimo e um amarelo. O público deu nota quatro.', null, { kar: -1 }]], { v: 1 });
c('goltorto', 'AM', 'Seca', 'Você está há cinco jogos sem marcar. A bola caiu no seu pé dentro da área e o pé não respondeu.', [
  ['Chutar sem pensar', 'R', 2, 'g', 'Desviou em alguém, bateu em outro alguém e entrou. Gol é gol, e você registrou em cartório.', 'Você chutou sem pensar e deu para perceber.', 'de bico, desviado, chorado, {N} nem viu por onde entrou'],
  ['Pensar', 'F', 2, 'g', 'Você teve tempo de pensar, escolher e agradecer. Rede.', 'Você pensou em tudo, menos em chutar.', '{N} para, o tempo para, a zaga passa lotada, e {N} só desloca'],
  ['Entregar para quem está em fase melhor', 'T', 1, 'a', '{A} fez e te arrastou para a foto pela gola.', '{A} devolveu. Você devolveu. A zaga ficou com ela.']], { cond: X => (X.S.nt || 6) < 6.6 });

// lateral
c('ponta', 'L', 'Mano a mano na lateral', '<O ponta|A ponta> {dr} parou na sua frente com o pé em cima da bola e um sorriso que incomoda.', [
  ['Esperar o primeiro movimento', 'F', 1, 'd', 'Você esperou onze pedaladas. Na décima segunda, a bola já era sua.', 'Você esperou. <Ele|Ela> não.'],
  ['Dar o bote', 'R', 2, 'd', 'Bola limpa, tranco honesto. O sorriso saiu de maca, mas voltou.', 'Você deu o bote na sombra.'],
  ['Chamar {A} para dobrar a marcação', 'T', 1, 'd', 'Contra duas pessoas, até sorriso cansa.', '{A} veio ajudar e vocês marcaram <um ao outro|uma à outra>.']], { v: 1 });
c('avenida', 'L', 'Avenida aberta', 'O corredor está vazio na sua frente. Atrás de você também.', [
  ['Subir com tudo e cruzar', 'R', 2, 'a', 'Você chegou na linha de fundo sem ar e com um cruzamento perfeito. {A} fez o resto.', 'O cruzamento foi para trás do gol. E o contra-ataque foi para trás de você.'],
  ['Cortar para dentro e bater', 'A', 3, 'g', 'Ninguém marca lateral que chuta. Agora marcam.', 'Você cortou para dentro e lembrou por que é lateral.', '{N} vem da lateral, corta para dentro, ninguém acredita que vai chutar... e chuta'],
  ['Ficar, porque alguém precisa', 'F', 1, 'd', 'Cinco minutos depois, só você estava lá para tirar a bola. Na sequência saiu o gol do outro lado.', 'Você ficou. O time precisava justamente que alguém fosse.']]);
c('mao', 'L', 'Arremesso lateral', 'Faltam dois minutos e o lateral é perto da área. Você treina isso desde a base e ninguém nunca perguntou.', [
  ['Jogar direto no meio da área', 'R', 2, 'a', 'A bola viajou trinta metros com a mão. {A} desviou e o banco invadiu o campo.', 'O juiz apitou lateral mal cobrado. Você ensaiou aquilo por doze anos.'],
  ['Cobrar rápido, sem ninguém ver', 'F', 2, 'a', 'Só {A} viu. Foi o suficiente.', 'Ninguém viu mesmo. Nem {A}.'],
  ['Tabelar e receber de volta', 'T', 2, 'g', 'Você cobrou, recebeu de volta e bateu de onde lateral não costuma ter endereço.', 'Você cobrou e ficou esperando a devolução. Está esperando até hoje.', '{N} cobra o lateral, recebe de volta e bate cruzado']]);
c('costas', 'LZ', 'Bola nas costas', 'Lançaram nas suas costas. É você contra alguém sete anos mais <novo|nova>.', [
  ['Correr', 'R', 2, 'd', 'Você correu com as pernas, os braços e o financiamento da casa. Chegou antes.', 'Você correu até onde deu. Deu até o meio.'],
  ['Levantar o braço pedindo impedimento', 'A', 3, 'd', 'O bandeirinha viu o seu braço, sentiu firmeza e levantou o dele. Estava <impedido|impedida> mesmo, por sorte.', 'Você parou de braço levantado. O bandeirinha também parou, com o dele abaixado.'],
  ['Falta tática', 'F', 1, 'd', 'Amarelo bem gasto. {T} te aplaudiu com as mãos escondidas.', 'O amarelo era o segundo. Você saiu de campo fazendo conta.']], { v: 1 });

// zaga
c('soh', 'Z', 'Só tem você', 'O ataque {dr} vem a toda. Atrás de você só tem <o goleiro|a goleira>, gritando coisas que não ajudam.', [
  ['Carrinho', 'R', 3, 'd', 'Foi na bola. Só na bola. Você levantou e tinha gente aplaudindo de pé.', 'Foi na bola também, entre outras coisas.'],
  ['Acompanhar e empurrar para o canto', 'F', 1, 'd', 'Você levou a jogada para longe do gol com a paciência de quem tira visita de casa.', 'O canto também tinha ângulo.'],
  ['Puxar a camisa', 'T', 2, 'd', 'Cartão, sim. Gol, não. A camisa ficou GG.', 'Expulsão. Você ainda saiu com um pedaço da camisa na mão.']], { v: 1 });
c('linha', 'Z', 'Em cima da linha', '<O goleiro ficou|A goleira ficou> para trás. A bola está indo para o gol sozinha, sem pressa nenhuma.', [
  ['Tirar de bicicleta', 'A', 3, 'd', 'De bicicleta, em cima da linha. A foto virou capa de caderno escolar.', 'De bicicleta, em cima da linha, contra. Também virou capa.'],
  ['Se jogar de peito', 'R', 2, 'd', 'Ficou o desenho da bola no seu peito por nove dias.', 'Você entrou no gol com a bola no colo.'],
  ['Mandar para a Lua', 'F', 1, 'd', 'A bola nunca mais foi vista. Abriram um inquérito.', 'Pegou na canela, no travessão e no seu currículo.']], { v: 1 });
c('jogando', 'Z', 'Sair jogando', '{T} quer saída de bola bonita. {Or} também quer que você saia jogando.', [
  ['Driblar dentro da própria área', 'A', 3, 'd', 'Você deu um drible na pequena área e envelheceu a torcida cinco anos. Depois saiu tocando.', 'Você tentou. A torcida fez um barulho que ainda não tem nome.'],
  ['Tocar curto para {A}', 'T', 2, 'd', '{A} recebeu apertado, girou e te devolveu com um olhar. Funcionou.', '{A} não esperava. O adversário esperava muito.'],
  ['Chutão', 'F', 1, 'd', 'A bola subiu, sumiu e quando desceu o jogo já tinha acabado.', 'O chutão saiu para trás. Ninguém sabe explicar, e o laboratório está estudando.']], { v: 1 });
c('aerea', 'Z', 'Décimo quarto cruzamento', 'São {m} minutos e {or} só sabe jogar bola na área. Sua testa já tem o formato da bola.', [
  ['Subir em todas', 'R', 2, 'd', 'Você tirou as quatorze. Na décima quinta a bola desviou sozinha, por respeito.', 'Na décima quinta, a testa pediu folga.'],
  ['Marcar o corpo, esquecer a bola', 'F', 1, 'd', '<Ele|Ela> não saiu do chão. Tecnicamente, você estava em cima.', 'Você marcou <ele|ela> muito bem. A bola foi para outra pessoa.'],
  ['Organizar a área no grito', 'T', 2, 'd', 'Você ficou sem voz, mas cada um pegou o seu.', 'Você gritou "é sua!" e quatro pessoas acharam que era com a outra.']], { v: 1 });
c('nove', 'Z', '<O artilheiro|A artilheira> do campeonato', 'Camisa 9 {dr}: marcou em todo mundo e prometeu um gol em você, ao vivo, na entrevista.', [
  ['Marcar de cima, o jogo inteiro', 'R', 2, 'd', 'Foram noventa minutos de convivência. <Ele saiu|Ela saiu> te chamando pelo primeiro nome.', 'Você piscou uma vez. Foi uma vez a mais.'],
  ['Puxar assunto', 'A', 2, 'd', 'Você perguntou da família, do financiamento e da infância. <Ele esqueceu|Ela esqueceu> do jogo e lembrou da avó.', '<Ele respondeu|Ela respondeu> tudo, muito <educado|educada>, e fez o gol entre uma resposta e outra.'],
  ['Revezar com {A}', 'T', 1, 'd', 'Um marca, o outro descansa e reclama com o juiz. Trabalho de equipe.', 'Você achou que era a vez de {A}. {A} achou bonito o seu posicionamento.']], { v: 1 });
c('zagfalta', 'Z', 'Um calor no pé direito', 'Falta de trinta metros. {D} ajeita a bola. Você é da zaga, mas está sentindo uma coisa no pé.', [
  ['Pedir para bater', 'R', 3, 'g', 'Foi um tijolo. A barreira abriu por instinto de sobrevivência.', 'A bola acertou um drone da transmissão. {D} pediu a palavra.', '{N}, que é da zaga, toma distância de quem vai pegar ônibus e solta a bomba'],
  ['Correr para a área e esperar', 'F', 2, 'g', '{D} bateu mal, como você previa. Você estava no lugar certo do erro.', '{D} bateu direto. Você correu à toa e voltou andando.', '{D} bate mal, a bola espirra, {N} aparece de onde ninguém marca'],
  ['Ficar atrás cobrindo', 'T', 1, 'd', 'A falta deu em nada e o contra-ataque deu em você. Depois disso o time cresceu e marcou.', 'Você ficou. O contra-ataque passou pelo outro lado.']]);
c('muralha', 'Z', 'Pressão', 'Faz vinte minutos que a bola não sai do seu campo. <O goleiro|A goleira> já te chamou de três nomes, nenhum é o seu.', [
  ['Bloquear o chute de cara', 'R', 2, 'd', 'O nariz sangrou um pouco e o placar não mexeu.', 'Você tirou o rosto na hora. O instinto também joga.'],
  ['Subir a linha para respirar', 'T', 2, 'd', 'Todo mundo subiu junto e {or} caiu no impedimento feito pombo em arapuca.', 'Todo mundo subiu. {A} ficou amarrando a chuteira.'],
  ['Pedir atendimento e esfriar o jogo', 'F', 1, 'd', 'O massagista entrou correndo, saiu andando e o jogo esfriou como café de repartição.', 'O massagista entrou sem a maleta. O juiz achou estranho.']], { v: 1 });

// gol
c('gpenal', 'G', 'Pênalti contra', 'O juiz apontou a marca. <O batedor|A batedora> ajeita a bola sem olhar para você, o que já diz bastante.', [
  ['Esperar até o último instante', 'F', 2, 's', 'Você defendeu e o estádio soltou o ar que estava segurando desde o apito.', 'Você acertou o tempo de quem está atrasado.', '{N} espera, espera, voa no canto e busca o pênalti com a ponta da luva'],
  ['Dançar em cima da linha', 'A', 3, 'd', '<Ele riu|Ela riu>, perdeu o passo e chutou para fora. Coreografia vale ponto.', 'A dança estava boa. O gol também foi bonito.', '{N} dança em cima da linha, abre os braços, desconcentra até a trave'],
  ['Consultar o papel da garrafinha', 'T', 2, 'd', 'O papel dizia "esquerda". Você foi à esquerda. O papel merece bicho.', 'O papel dizia "esquerda". Faltou dizer de quem.', '{N} lê a garrafinha, cai para a esquerda e agarra']], { v: 1 });
c('gfalta', 'G', 'Falta perigosa', 'Vinte metros, barreira torta e {A} atrapalhando a sua visão com a melhor das intenções.', [
  ['Cobrir o canto aberto e reagir', 'F', 2, 's', 'Mão trocada, bola na trave e de volta para as suas mãos. Você fez cara de rotina.', 'Você viu a bola sair. Depois só ouviu.', 'a barreira pula, {N} enxerga tarde, voa e espalma no ângulo'],
  ['Arrumar a barreira até ficar perfeita', 'T', 1, 'd', 'Você gastou dois minutos arrumando a barreira. A bola bateu bem no meio dela.', 'A barreira ficou perfeita. A bola passou por cima, também perfeita.'],
  ['Deixar um canto livre de propósito', 'A', 3, 'd', 'Era isca. <Ele mordeu|Ela mordeu>. Você já estava lá.', 'Era isca. <Ele comeu|Ela comeu> a isca, o anzol e a vara.', '{N} oferece o canto, espera a mordida e fecha a porta']], { v: 1 });
c('gsaida', 'G', 'Cruzamento na pequena área', 'Metade dos jogadores está em cima de você. A outra metade está a caminho.', [
  ['Sair de soco', 'R', 2, 'd', 'Você socou a bola, um ombro e o próprio boné. A bola foi a que voou mais longe.', 'Você saiu de soco e acertou {A}, que só estava passando.'],
  ['Ficar embaixo da trave', 'F', 2, 'd', 'A cabeçada veio em cima de você. Tem dia que o lugar certo é o de sempre.', 'Você ficou. A bola entrou bem perto, com vontade de conversar.'],
  ['Gritar "é minha!" e agarrar no alto', 'T', 1, 'd', 'Todo mundo saiu da frente, inclusive dois adversários educados.', 'Você gritou "é minha!" e era mentira.']], { v: 1 });
c('gpes', 'G', 'Recuo de bola', '{A} recuou forte demais. O ataque vem correndo e você joga com os pés como quem escreve com a mão esquerda.', [
  ['Driblar', 'A', 3, 'd', 'Você deu um corte seco e saiu jogando. Sua família desligou a TV e ligou de novo.', 'Existe um motivo para <goleiro|goleira> usar luva.'],
  ['Bico para cima', 'F', 1, 'd', 'A bola caiu depois do meio de campo e do constrangimento.', 'O bico saiu para o lado e para trás. Escanteio, no melhor dos casos.'],
  ['Tocar curto e confiar', 'T', 2, 'd', 'Toque simples, {A} dominou, e {T} fechou os olhos por uns quatro segundos.', 'Você confiou. {A} estava olhando para o telão.']], { v: 1 });
c('gum', 'G', '<Um contra um|Uma contra uma>', 'O ataque {dr} saiu livre. A defesa inteira está de braço levantado, pedindo alguma coisa.', [
  ['Fechar o ângulo', 'F', 1, 'd', 'Você cresceu na frente do gol e só sobrou chutar em você.', 'Você fechou o ângulo. O outro ângulo ficou aberto.', '{N} cresce na frente do gol, fecha tudo e defende com o peito'],
  ['Se jogar nos pés', 'R', 2, 'd', 'Você levou uma chuteira na orelha e a bola para casa.', 'Você se jogou nos pés. Os pés já tinham ido.', '{N} se joga nos pés do ataque e sai com a bola debaixo do braço'],
  ['Fazer cara de quem já sabe', 'A', 3, 'd', '<Ele hesitou|Ela hesitou>, pensou na sua cara e chutou bem no meio dela.', 'A cara estava ótima. A bola entrou do lado oposto.', '{N} nem se mexe, só olha, e desmonta o ataque com a sobrancelha']], { v: 1 });
c('gsobe', 'G', 'Escanteio a favor, último lance', '{T} está te chamando com os dois braços. Quer você na área de lá.', [
  ['Subir e cabecear', 'R', 3, 'g', 'De luva e tudo. Seu gol deu três voltas nos telejornais.', 'Você cabeceou para fora e voltou correndo oitenta metros. Chegou para ver o gol deles.', 'olha quem está na área: é {N}, de luva e tudo! Sobe mais que todo mundo'],
  ['Subir só para bagunçar', 'T', 2, 'a', 'Marcaram você em três. {A} ficou <sozinho|sozinha> e agradeceu.', 'Você bagunçou a jogada do próprio time.'],
  ['Ficar no meio do caminho', 'F', 1, 'd', 'Rebateram para o meio e lá estava você, para devolver a bola na área. Gol de rebote.', 'Você ficou no meio do caminho, que não é lugar para ninguém.']]);
c('greflexo', 'G', 'Três chutes em cinco segundos', 'O primeiro você defendeu com a mão. O segundo, com o pé. O terceiro está saindo agora.', [
  ['Reagir', 'R', 2, 's', 'Defendeu com o cotovelo. Vão estudar esse lance em escola de medicina.', 'O terceiro entrou. Os dois primeiros foram lindos.', 'defende {N}! Defende de novo! E de novo! Três vezes {N}'],
  ['Adivinhar o canto e pular antes', 'A', 3, 'd', 'Você pulou antes de o chute existir. Deu certo e você não soube explicar.', 'Você pulou para o canto certo de outro lance.', '{N} pula antes do chute, adivinha o canto e encaixa'],
  ['Abrir os braços e ocupar espaço', 'F', 1, 'd', 'A bola bateu em alguma parte sua. Estatisticamente, ia bater.', 'Você ocupou muito espaço. Sobrou o outro.']], { v: 1 });
c('gfrio', 'G', 'Noventa minutos sem trabalho', 'Ninguém chutou no seu gol o jogo inteiro. Aos {m}, alguém lembrou que você existia.', [
  ['Defender sem aquecer', 'R', 2, 'd', 'Você passou o jogo conversando com o gandula e fez a defesa da rodada.', 'Você ainda estava no meio de uma frase com o gandula.', '{N}, que não tocava na bola havia uma hora, voa e salva'],
  ['Sair e resolver com o pé', 'A', 2, 'd', 'Você virou <zagueiro|zagueira> por oito segundos e gostou.', 'Você saiu do gol. O gol sentiu a sua falta.'],
  ['Orientar a defesa aos gritos', 'T', 1, 'd', 'Você gritou o nome de todo mundo na ordem certa e o chute nem saiu.', 'Você gritou {A}. {A} olhou para você, e não para a bola.']], { v: 1 });
c('gsol', 'G', 'Sol na cara', 'O sol está exatamente atrás da bola. Alguém {nr} reparou e só chuta alto.', [
  ['Pedir o boné do gandula', 'F', 1, 'd', 'O boné era infantil e tinha hélice. Você defendeu tudo.', 'O boné caiu nos olhos. Escureceu de vez.'],
  ['Defender pelo barulho', 'A', 3, 'd', 'Você fechou os olhos e agarrou. Dois comentaristas pediram desculpas.', 'O barulho veio da rede.', '{N} fecha os olhos contra o sol e agarra de ouvido'],
  ['Mandar a zaga não deixar chutar', 'T', 2, 'd', 'Ninguém chutou. Delegar também é defender.', 'A zaga concordou com a cabeça e deixou chutar.']], { v: 1, cond: X => X.w === 1 });

// mais lances de gol, zaga e lateral
c('gpoca', 'G', 'Bola molhada', 'Choveu a tarde inteira. A bola pesa quatro quilos e já mudou de opinião três vezes no ar.', [
  ['Agarrar com o corpo inteiro', 'R', 2, 'd', 'Você abraçou a bola na poça e não levantou mais. O juiz precisou perguntar se estava tudo bem.', 'A bola escorregou por você inteir<o|a>, da luva até o joelho.', '{N} mergulha na poça e sai do outro lado com a bola no colo'],
  ['Espalmar para bem longe', 'F', 1, 'd', 'Procuraram a bola até segunda-feira.', 'Você espalmou para longe, na direção errada.'],
  ['Chutar a poça no ataque', 'A', 3, 'd', 'Subiu uma cortina de água. O chute saiu de olho fechado e foi parar no ônibus.', 'A água subiu, pensou e caiu em você.']], { v: 1, cond: X => X.w === 3 || X.w === 2 });
c('gmenos', 'G', 'Um a menos', 'Expulsaram <o seu zagueiro|a sua zagueira> por reclamar do cartão que levou por reclamar. Na sua frente ficou um espaço com vista para o ataque.', [
  ['Jogar no gol e na zaga', 'R', 2, 'd', 'Você defendeu, afastou, cobrou o tiro de meta e só não apitou.', 'Você saiu para cobrir a zaga. Faltou quem cobrisse você.', '{N} sai da área, corta de cabeça e volta correndo para o gol'],
  ['Gastar o tempo com educação', 'T', 1, 'd', 'Você buscou a bola, trocou a bola, amarrou a chuteira e agradeceu a todos. Foram nove minutos.', 'O juiz devolveu os nove minutos no acréscimo, com um amarelo de brinde.'],
  ['Lançar direto para {A}', 'A', 3, 'a', 'Sessenta metros, no pé. {A} só teve o trabalho de não estragar.', 'Sessenta metros, no pé do adversário.', '{N} levanta a cabeça e lança com a mão, do outro lado do mundo']], { v: 1 });
c('ggrade', 'G', 'A torcida atrás do gol', 'A torcida {dr} está colada na sua trave. Já falaram do seu cabelo, da sua avó e do seu cachorro, pelo nome.', [
  ['Agradecer cada elogio', 'A', 2, 'd', 'Você agradeceu um por um. No terceiro chute, aplaudiram sem querer.', 'Você virou para agradecer. O ataque não esperou.'],
  ['Ouvir só a bola', 'F', 1, 'd', 'Você não ouviu nada, nem o apito final. Foram te buscar na área.', 'Você ouviu o nome do cachorro e perdeu meio segundo.', '{N} parece que nem escuta o estádio, voa e tira com a ponta dos dedos'],
  ['Prometer que não passa mais nada', 'R', 3, 'd', 'Você prometeu e cumpriu. No fim, pediram uma luva. Você deu a esquerda.', 'Você prometeu. Eles anotaram a hora.', '{N} olha para a arquibancada, avisa que não passa e não passa mesmo']], { v: 1 });
c('gquica', 'G', 'A bola que quica', 'O chute veio fraco e escolheu a única parte careca do gramado para quicar.', [
  ['Encaixar com calma', 'F', 1, 'd', 'Encaixou. O gramado pediu desculpa.', 'Quicou, subiu e passou por cima do seu ombro. Vai aparecer em programa de humor até dezembro.'],
  ['Dar um tapa para escanteio', 'R', 2, 'd', 'Feio, torto e eficiente. O escanteio não deu em nada.', 'O tapa saiu para dentro.'],
  ['Matar no peito', 'A', 3, 'd', 'Você matou no peito e saiu andando. O estádio ficou em silêncio, depois de pé.', 'O peito não matou nada.', 'a bola quica na careca do gramado e {N} mata no peito, minha gente, no peito']], { v: 1 });
c('gvento', 'G', 'Vento contra', 'O seu último tiro de meta voltou sozinho e virou escanteio contra você.', [
  ['Cobrar rasteiro', 'F', 1, 'd', 'Rasteiro, curto e sem glória. O vento ficou procurando a bola lá em cima.', 'Rasteiro, curto, no pé errado.'],
  ['Esperar o vento descansar', 'T', 2, 'd', 'Você esperou onze segundos, o vento parou para respirar e a bola foi. {T} mandou anotar.', 'O juiz não acredita em vento. Amarelo, e o ataque já estava na área.'],
  ['Chutar para fora e deixar curvar', 'A', 3, 'a', 'A bola saiu do campo, pensou melhor e caiu no pé de {A}. Gol.', 'A bola saiu do campo e continuou saindo.', '{N} bate o tiro de meta para fora, o vento traz de volta e a bola cai no pé do ataque']], { v: 1, cond: X => X.w === 5 });
c('bancog', 'G', 'Veio do banco', '{T} te deixou no banco o jogo todo. Aos {m}, <o titular engoliu|a titular engoliu> uma mosca e pediu para sair.', [
  ['Entrar sem aquecer', 'R', 2, 'x', 'Primeira bola, primeira defesa. A luva ainda estava com a etiqueta. No contra-ataque, saiu o gol.', 'Você entrou fri<o|a>. A bola estava quente.', null, { mor: 6 }],
  ['Pedir a bola e sair driblando', 'A', 3, 'x', 'Você driblou na própria área e começou a jogada do gol. {T} envelheceu e renovou a confiança.', 'Você pediu a bola. O ataque {dr} entendeu primeiro.', null, { mor: 4 }],
  ['Perguntar onde cada um se posiciona', 'T', 1, 'x', 'A pergunta ficou no ar. Você arrumou a zaga com umas tampinhas de garrafa e {T} guardou as tampinhas.', 'Explicaram tudo muito bem, durante o gol deles.', null, { mor: 8 }]], { k: 'x' });
c('gprorro', 'G', 'Prorrogação', 'São cento e doze minutos. Ninguém corre mais, e por isso todo mundo chuta de longe.', [
  ['Defender de longe e de perto', 'R', 2, 'x', 'Foram três de longe e uma de muito perto, com a barriga. Na última, {A} já estava lá na frente.', 'O chute saiu sem força, veio devagar e entrou pedindo licença.'],
  ['Deitar na bola e descansar pelo time', 'T', 1, 'x', 'Você deitou em cima da bola e dez pessoas respiraram. Foi o que faltava para uma última jogada.', 'Você deitou em cima da bola. Marcaram, e cobraram rápido.'],
  ['Lançar com a mão para {A}', 'A', 3, 'x', 'Um lançamento, um toque, um gol e vinte pessoas deitadas no gramado.', 'Faltou braço. Sobrou contra-ataque.']], { k: 'S' });
c('gcampo', 'G', 'Chute do meio do campo', 'Alguém {nr} viu você adiantad<o|a> e chutou de lá mesmo. A bola está no alto e tem tempo de sobra para pensar.', [
  ['Correr de costas', 'R', 2, 'd', 'Você correu de costas, tropeçou na linha e tirou com a unha. Foi a unha do dia.', 'Você correu de costas até a rede. A bola chegou junto.', '{N} corre de costas, se estica inteir<o|a> e tira com a ponta da luva'],
  ['Calcular onde ela cai', 'F', 2, 'd', 'Você fez a conta, deu dois passos e encaixou como quem pega um pão.', 'A conta estava certa. O vento não foi avisado.'],
  ['Virar de frente e correr de verdade', 'A', 3, 'd', 'Você deu as costas para a bola, correu e saltou para trás no escuro. Ninguém mais fez isso, por bom senso.', 'Você correu, olhou para trás e a bola já estava te esperando.', '{N} vira as costas para a bola, corre, salta sem olhar e tira']], { v: 1 });
c('gdesvio', 'G', 'Desviou no caminho', 'O chute ia no canto direito. Bateu nas costas de {A} e resolveu ir no esquerdo.', [
  ['Deixar o pé para trás', 'R', 2, 'd', 'O corpo foi para um lado e o pé ficou. O pé defendeu sozinho e quer negociar contrato.', 'O pé ficou. A bola passou por cima dele, com cuidado.', '{N} já tinha caído, deixa o pé para trás e salva'],
  ['Voltar no meio do pulo', 'A', 3, 'd', 'Você mudou de ideia no ar. O preparador quer saber como, e você também.', 'Você voltou no meio do pulo e caiu no meio do gol. A bola, no canto.', '{N} muda de direção no ar, minha gente, no ar'],
  ['Ficar no centro e esperar', 'F', 1, 'd', 'Você não caiu para lado nenhum. A bola bateu na sua barriga e pediu desculpa.', 'Você esperou. {A} também estava esperando, de costas.']], { v: 1 });
c('gmaos', 'G', 'Seis segundos', 'A bola é sua e o time está ganhando. O juiz levantou a mão e começou a contar nos dedos.', [
  ['Lançar rápido para {A}', 'A', 2, 'a', '{A} estava sozinh<o|a> no ataque, tomando sol. Fez o segundo e voltou para o sol.', 'Você lançou rápido e errado. Eles agradeceram com um contra-ataque.', '{N} lança com a mão, de uma área até a outra, no peito de {A}'],
  ['Deitar e abraçar a bola', 'T', 2, 'd', 'Você caiu devagar, em três etapas. O juiz perdeu a conta no quatro.', 'O juiz sabia contar. Falta dentro da área, e a barreira ficou em cima da linha.'],
  ['Pôr no chão e sair jogando', 'F', 1, 'd', 'Você rolou para o lado, recebeu de volta e o tempo passou sem ninguém reparar.', 'Você pôs no chão. <O atacante|A atacante> estava atrás de você desde o começo da frase.']], { v: 1 });
c('gpenalti2', 'G', '<O mesmo batedor|A mesma batedora>', 'Pênalti para {or}. Quem ajeita a bola já bateu dois em você, em outros anos, um em cada canto.', [
  ['Lembrar para onde foi o último', 'F', 2, 's', 'Foi no mesmo canto do último. Tem gente que não muda nem de lado da cama.', 'Você lembrou direitinho. <Ele|Ela> também lembrou.', '{N} cai no canto de sempre e desta vez espalma'],
  ['Perguntar o canto', 'A', 3, 'd', 'Você perguntou, <ele|ela> riu e olhou por meio segundo para a esquerda. Foi na esquerda.', 'Você perguntou, <ele|ela> respondeu e era verdade. Você não acreditou.', '{N} pergunta alguma coisa, espera a resposta e pula no canto certo'],
  ['Bater na trave antes', 'R', 2, 'd', 'Você deu dois tapas em cada trave. Na hora do chute, a da direita devolveu o favor.', 'As traves não ajudaram.']], { v: 1 });
c('gtreta', 'G', 'Confusão no escanteio', 'Tem gente demais na pequena área, e uma dessas pessoas está segurando o seu calção.', [
  ['Reclamar com o juiz', 'T', 1, 'd', 'O juiz foi até lá e pediu espaço, como cobrador de ônibus. No escanteio, sobrou lugar para você sair do gol.', 'O juiz disse que estava de olho. Estava, no lance errado.'],
  ['Segurar o calção de volta', 'A', 3, 'd', 'Ficaram os dois presos um no outro, e a bola bateu em vocês e saiu.', 'O seu soltou primeiro. O elástico era antigo.'],
  ['Subir por cima de todo mundo', 'R', 2, 'd', 'Você subiu apoiad<o|a> em três ombros, dois deles amigos, e agarrou lá em cima.', 'Você subiu, e embaixo de você não ficou ninguém para tirar a bola.', '{N} sobe no meio de dez e fica com a bola no alto']], { v: 1 });
c('gcraque', 'G', 'Cavadinha', 'O ataque {dr} entrou sozinho e a cara é de quem vai tentar a bola por cima, bem devagar.', [
  ['Ficar em pé', 'F', 1, 'd', 'Você não caiu. A cavadinha chegou à altura do seu peito, com pouca convicção.', 'Você ficou em pé para a cavadinha. Veio rasteira.'],
  ['Esticar a mão para trás', 'R', 2, 'd', 'Você já estava no chão e a mão subiu sozinha. Tirou por um dedo, o mais comprido.', 'Faltou um dedo. Você olhou para a mão no caminho inteiro até o centro do campo.', 'cavadinha! E {N}, do chão, estica a mão e tira'],
  ['Sair do gol aplaudindo', 'A', 3, 'd', 'Você saiu batendo palma. <Ele|Ela> agradeceu com a cabeça e perdeu o tempo da bola.', 'Você aplaudiu antes. Depois, aplaudiram eles.']], { v: 1 });
c('zrecuo', 'Z', 'De costas para o gol', 'A bola vem alta, o ataque {dr} vem atrás e <o seu goleiro|a sua goleira> gritou alguma coisa que pode ser "minha" ou "ladrão".', [
  ['Recuar de cabeça', 'F', 2, 'd', 'Era "minha". A bola caiu na luva como se tivessem combinado.', 'Era "ladrão".'],
  ['Dar um balão', 'R', 1, 'd', 'A bola foi parar na laje do vestiário. O jogo seguiu com outra, mais quieta.', 'O balão subiu reto e voltou reto. Todo mundo esperou embaixo, educadamente, e eles subiram mais.'],
  ['Abaixar e deixar passar', 'A', 3, 'd', 'Você abaixou, <o atacante|a atacante> não esperava e a bola foi mansa para <o goleiro|a goleira>.', 'Você abaixou. Só você.', '{N} abaixa, engana todo mundo e a bola sobra tranquila']], { v: 1 });
c('zvirada', 'Z', 'Cãibra coletiva', 'Faltam oito minutos, três colegas estão com cãibra e {or} acabou de pôr gente descansada em campo.', [
  ['Correr por três', 'R', 2, 'd', 'Você correu por você, por {A} e por um senhor da arquibancada que também cansou.', 'Você correu por três e chegou como meio.', '{N} aparece na direita, aparece na esquerda, aparece em todo lugar'],
  ['Pôr todo mundo dentro da área', 'T', 2, 'd', 'Ficaram dez pessoas na área, uma encostada na outra. Não passava bola nem assunto.', 'Tinha gente demais na área. A bola bateu em quatro de vocês e entrou.'],
  ['Segurar a bola no canto do campo', 'F', 1, 'd', 'Você ficou no canto com a bola por dois minutos, de costas, como quem guarda lugar em fila.', 'Você foi para o canto. O canto era o errado, o de cá.']], { v: 1 });
c('zpuxao', 'Z', 'Puxão de camisa', 'Escanteio deles. Estão puxando a sua camisa com a mesma força com que você puxa a deles.', [
  ['Soltar primeiro e subir', 'F', 2, 'd', 'Você soltou, <ele caiu|ela caiu> e a bola foi sua.', 'Você soltou primeiro. Do outro lado, ninguém soltou.', 'todo mundo se agarrando, {N} se solta, sobe e afasta'],
  ['Puxar até o juiz se distrair', 'R', 2, 'd', 'O juiz se distraiu por vocação. Bola afastada, camisa rasgada, tudo certo.', 'O juiz escolheu bem a hora de prestar atenção. Pênalti.'],
  ['Cochichar "sete vezes oito"', 'A', 3, 'd', '<Ele parou|Ela parou> para fazer a conta e você cabeceou sozinh<o|a>.', '"Cinquenta e seis." Gol.', '{N} cochicha alguma coisa, o ataque para no meio do pulo e a zaga tira']], { v: 1 });
c('zamarelo', 'Z', 'Já tem amarelo', 'Você levou amarelo aos doze minutos, por olhar feio. Agora o ataque {dr} vem na sua direção, sorrindo.', [
  ['Carrinho assim mesmo', 'R', 3, 'd', 'Foi na bola. O juiz olhou, a bola confirmou e o estádio voltou a respirar.', 'Foi na bola e em mais duas coisas.', 'pendurado no cartão, {N} vai de carrinho dentro da área... e é só na bola'],
  ['Acompanhar com educação', 'F', 1, 'd', 'Você acompanhou até a linha de fundo, como quem leva visita ao portão.', 'Você acompanhou até dentro do gol.'],
  ['Deixar para {A}', 'T', 2, 'd', '{A} resolveu e cobrou um lanche.', '{A} também tinha amarelo.']], { v: 1 });
c('zlinha', 'Z', 'Linha de impedimento', 'Vocês treinaram a linha de impedimento a semana inteira. Quem dá o sinal é {A}, que tem o braço curto.', [
  ['Sair junto, no segundo certo', 'T', 2, 'd', 'Quatro pessoas, um passo. Parecia dança, e o bandeirinha entrou na roda.', 'Saíram três. A quarta pessoa estava amarrando a chuteira.'],
  ['Ficar e garantir', 'F', 1, 'd', 'Você não confiou na linha e cortou a bola. A linha não comentou.', 'Você ficou e deu condição para o ataque inteiro.', 'a linha sai, {N} desconfia, fica e corta o passe do gol'],
  ['Levantar o braço com convicção', 'A', 3, 'd', 'Não era impedimento. O seu braço convenceu todo mundo, inclusive o ataque.', 'Você levantou o braço. O placar deles também.', null, { kar: -1 }]], { v: 1 });
c('lfundo', 'L', 'Linha de fundo', 'Você chegou na linha de fundo. Na área estão {A}, {D} e <um zagueiro distraído|uma zagueira distraída>.', [
  ['Cruzar na cabeça de {A}', 'T', 1, 'a', '{A} subiu, fechou os olhos e acertou com a orelha. Gol é gol.', 'Você cruzou na cabeça de um fotógrafo.', '{N} vai à linha de fundo e põe a bola na cabeça de quem está na área'],
  ['Cortar para dentro e bater', 'A', 3, 'g', 'De perna trocada, no ângulo. Perguntaram se era cruzamento e você riu alto demais.', 'Você cortou para dentro, depois para fora, depois para fora do campo.', '{N} corta para dentro, ajeita na perna ruim e solta a bomba'],
  ['Rolar para trás, para {D}', 'F', 2, 'a', '{D} fez o gol e agradeceu ao céu, que não estava no lance.', '{D} ajeitou, ajeitou, ajeitou e perdeu.']]);
c('lfolego', 'L', 'Sobe ou volta', 'Você já correu onze quilômetros. {T} grita para você subir. A zaga grita para você voltar.', [
  ['Subir e voltar', 'R', 3, 'd', 'Você subiu, cruzou, voltou e tirou a bola em cima da linha. O seu mapa de calor saiu inteiro vermelho.', 'Você subiu. A volta ficou para a semana que vem.', '{N} sobe, cruza, e ainda volta para salvar em cima da linha'],
  ['Voltar e fechar', 'F', 1, 'd', 'O ataque {dr} encontrou a porta fechada e o porteiro acordado.', 'Você voltou cansad<o|a> e abriu a porta com educação.'],
  ['Parar no meio, sem ouvir ninguém', 'A', 2, 'd', 'A bola passou bem ali, e você virou gênio tático até quarta-feira.', 'Você parou no meio. O jogo passou pelos lados.']], { v: 1 });

// para qualquer posição
c('dezm', 'AMLZ', 'Um a menos', '<Um colega foi expulso|Uma colega foi expulsa> por reclamar do cartão que levou por reclamar. Sobraram dez.', [
  ['Correr por dois', 'R', 2, 'd', 'Você apareceu nas duas laterais ao mesmo tempo. A TV repetiu para conferir. No fim, um contra-ataque resolveu.', 'Você correu por dois e respirou por meio.'],
  ['Fechar a casinha e esperar uma bola', 'F', 1, 'd', 'Veio uma bola. Uma. {A} guardou.', 'A casinha tinha uma janela.'],
  ['Atacar do mesmo jeito', 'A', 3, 'x', '{Or} não esperava tanta falta de juízo. Gol de vocês.', 'Foi bonito, foi corajoso e foi contra-ataque.']]);
c('luz', '*', 'Faltou luz', 'O refletor apagou. São onze e vinte da noite e ninguém acha a chave do gerador.', [
  ['Manter o grupo aquecido', 'T', 1, 'x', 'Vocês brincaram de roda no escuro por quarenta minutos. Quando a luz voltou, só um time estava em pé.', 'Aqueceram tanto que voltaram <cansados|cansadas>.'],
  ['Deitar no gramado e respirar', 'F', 2, 'x', 'A luz voltou e você era a única pessoa descansada do estádio. {A} aproveitou o seu passe.', 'Você dormiu. A luz voltou antes de você.'],
  ['Pedir para jogar assim mesmo', 'R', 3, 'x', 'Jogaram com a luz dos celulares da torcida. Ninguém viu direito o gol, mas o juiz deu.', 'O juiz disse que não. {Or} descansou e voltou voando.']], { cond: X => X.f.tier <= 2 && X.w !== 1 });
c('caramelo', '*', 'Cachorro em campo', 'Um vira-lata caramelo entrou no gramado, roubou a bola e está fazendo a melhor partida do campeonato.', [
  ['Assobiar e chamar', 'T', 1, 'x', 'Ele veio, deixou a bola no seu pé e deitou. A torcida gritou olé para os dois. O time pegou no tranco e venceu.', 'Ele veio, você se abaixou e ele te driblou.'],
  ['Tentar tomar a bola no drible', 'A', 2, 'x', 'Você tomou a bola do cachorro com respeito e recomeçou o jogo com moral.', 'Placar do duelo: cachorro 3, você 0. O jogo seguiu e a moral não.'],
  ['Correr atrás', 'R', 2, 'x', 'Foram quatro voltas no campo. {Or} cansou só de assistir.', 'Foram quatro voltas no campo. Você cansou, ele estava aquecendo.']], { cond: X => X.G.country === 'BR' && X.f.tier <= 2 });
c('vaia', '*', 'Vaia antes do apito', 'A sua própria torcida te vaiou no aquecimento. Um senhor trouxe uma faixa com o seu nome e um erro de português.', [
  ['Calar a boca de todo mundo na bola', 'R', 3, 'x', 'Você fez o melhor jogo do ano. A faixa virou do avesso e, do outro lado, estava escrito "eu acreditei".', 'Você tentou demais e errou até o cumprimento ao juiz.'],
  ['Jogar simples e não ouvir', 'F', 1, 'x', 'Ninguém aplaudiu, mas pararam de vaiar no segundo tempo. É o abraço deles.', 'Você jogou simples. A vaia também foi simples, e longa.'],
  ['Corrigir a faixa com uma caneta', 'A', 2, 'x', 'Você foi até a grade e pôs o acento que faltava. A arquibancada riu, depois cantou, depois ganhou.', 'Você pôs o acento no lugar errado.']], { cond: X => X.S.tor < 34 });
c('banco', 'AMLZ', 'Veio do banco', '{T} te deixou no banco e só lembrou de você aos {m}, depois de olhar duas vezes para o lado.', [
  ['Entrar mordendo', 'R', 2, 'x', 'Em doze minutos você correu mais que o time inteiro. Alguém marcou no rebote do seu esforço.', 'Entrou mordendo e levou amarelo em quarenta segundos.', null, { mor: 6 }],
  ['Entrar e tentar resolver na primeira bola', 'A', 3, 'x', 'Primeira bola, primeira jogada, gol do time. {T} disse que foi estratégia.', 'A primeira bola foi também a última.', null, { mor: 4 }],
  ['Fazer exatamente o que foi pedido', 'T', 1, 'x', 'Você cumpriu a prancheta à risca e o time virou o jogo. {T} te deu um tapinha oficial.', 'Você fez exatamente o que foi pedido. O pedido era ruim.', null, { mor: 8 }]], { k: 'x' });
c('volta', '*', 'Casa antiga', 'Hoje é contra {or}, sua ex-casa. {EX}', [
  ['Decidir e não comemorar', 'F', 2, 'x', 'Você resolveu o jogo e baixou a cabeça. As duas torcidas aplaudiram, uma delas com dificuldade.', 'Você não comemorou. Também não teve o que comemorar.', null, { exr: 1 }],
  ['Decidir e comemorar na frente deles', 'R', 3, 'x', 'Você correu para o lado da ex-torcida com a mão na orelha. Choveu copo.', 'Você passou o jogo inteiro ouvindo o que eles achavam da sua mudança.', null, { exr: -1 }],
  ['Cumprimentar todo mundo, até o porteiro', 'T', 1, 'x', 'O porteiro ainda guardava o seu casaco. Você entrou leve e jogou muito.', 'Você cumprimentou tanta gente que perdeu o aquecimento.', null, { exr: 1 }]], { k: 'x' });
c('coracao', '*', 'O pôster na parede', 'É a camisa {dc}, a mesma que você usou de pijama a infância inteira. {FAM}', [
  ['Beijar o escudo e ir para cima', 'R', 2, 'x', 'Você jogou com sete anos de idade e a perna de profissional. O estádio reparou.', 'A emoção chegou antes de você em todas as bolas.', null, { tor: 6 }],
  ['Fingir que é um jogo qualquer', 'F', 1, 'x', 'Você só se deu conta no vestiário, com a camisa na mão, e aí não teve jeito.', 'Você fingiu bem demais. Pareceu mesmo um jogo qualquer.', null, { tor: 2 }],
  ['Levar a camisa velha por baixo', 'A', 2, 'x', 'No fim, você mostrou a camisa de criança, que vinha até o umbigo. Teve gente grande chorando.', 'A camisa velha apertou no segundo tempo e você também.', null, { tor: 8 }]], { k: 'x' });
c('traicao', '*', 'Contra o time da sua infância', 'Do outro lado está {or}, o time que te fez chorar aos sete anos. {FAM}', [
  ['Jogar tudo o que sabe', 'F', 2, 'x', 'Você decidiu o jogo contra a sua própria parede do quarto. O vestiário te respeitou. A família, em termos.', 'A perna lembrou de uma coisa que a cabeça já tinha esquecido.', null, { tor: 8 }],
  ['Decidir e pedir desculpa com as mãos', 'T', 2, 'x', 'Você pediu desculpa para um lado e levou bronca do outro. Mas ganhou.', 'Você pediu desculpa antes, durante e depois. Faltou jogar.', null, { tor: 1 }],
  ['Provocar, já que a ponte queimou', 'R', 3, 'x', 'Você apontou para o escudo novo. No almoço de domingo, ninguém passou o arroz.', 'Você provocou e perdeu. O arroz também não passou.', null, { tor: 10, hap: -3 }]], { k: 'x' });

// Copa do Mundo (jogos da seleção)
c('chino', '*', 'O hino', 'O hino acabou, mas o estádio continuou cantando. Seu queixo treme um pouco e a câmera está bem no seu queixo.', [
  ['Cantar junto até o fim', 'R', 2, 'x', 'Quando o juiz apitou, {or} já estava perdendo. O placar só confirmou.', 'Você gastou o fôlego no hino e faltou no segundo tempo.'],
  ['Olhar para a grama e respirar', 'F', 1, 'x', 'Você jogou como se fosse terça-feira. O mundo inteiro achou que era Copa.', 'Você respirou tão fundo que o jogo começou sem você.'],
  ['Abraçar {A}, que está pior', 'T', 1, 'x', '{A} parou de tremer e fez a partida da vida.', '{A} parou de tremer. Você começou.']], { k: 'S', cond: X => X.w % 2 === 0 });
c('cprorro', 'AMLZ', 'Prorrogação', 'São cento e doze minutos. Ninguém corre mais, todo mundo negocia com o próprio corpo.', [
  ['Uma última arrancada', 'R', 3, 'x', 'Sobrou uma arrancada, no fundo do bolso, junto com umas moedas. Foi a do gol.', 'Você arrancou. A perna direita ficou.'],
  ['Guardar energia para uma bola só', 'F', 2, 'x', 'A bola só veio uma vez, e você tinha guardado para ela.', 'Você guardou tanto que esqueceu onde.'],
  ['Empurrar o time no grito', 'T', 1, 'x', 'Você gritou nomes, apelidos e o nome da mãe de cada um. Funcionou com {A}.', 'Você gritou até ficar sem voz. O juiz agradeceu.']], { k: 'S' });
c('cpais', 'AML', 'O país parou', 'Lá na sua rua ninguém está passando. Aqui, {A} acabou de rolar a bola no seu pé, de frente para o gol.', [
  ['No ângulo', 'A', 3, 'g', 'Você ouviu o silêncio e depois ouviu o continente.', 'Você tirou do alcance <do goleiro|da goleira> e do alcance do gol.', 'está tudo parado do outro lado do mundo, {N} ajeita, olha o ângulo e solta'],
  ['Rasteiro, seco, sem história', 'F', 1, 'g', 'Rasteiro e seco. A história veio depois, sozinha.', 'Rasteiro, seco e na mão <do goleiro|da goleira>.', '{N} bate rasteiro, seco, sem história, e a história começa aqui'],
  ['Devolver para {A}, com mais ângulo', 'T', 1, 'a', '{A} fez o gol e o país inteiro aprendeu o seu nome pelo passe.', '{A} não esperava. Ninguém no país esperava.']], { k: 'S' });
c('cgfinal', 'G', 'O mundo inteiro no seu gol', 'Chute à queima-roupa, bola suja de grama, e uma eternidade de um décimo de segundo.', [
  ['Reagir', 'R', 2, 's', 'Você tirou com a ponta de uma luva e a memória de mil treinos.', 'Você ainda encostou nela. Vai lembrar da textura.', 'à queima-roupa! {N} tira com a ponta da luva, em cima da linha, em plena Copa'],
  ['Ficar em pé até o fim', 'F', 1, 'd', 'Quem cai primeiro perde. Você não caiu.', 'Você ficou em pé. A bola passou agachada.'],
  ['Gritar o nome <dele|dela>', 'A', 3, 'd', '<Ele olhou|Ela olhou>. Um décimo de segundo é muito tempo em Copa.', '<Ele olhou|Ela olhou>, sorriu e fez.', '{N} grita, desconcentra o ataque e abafa']], { v: 1, k: 'S' });
c('czfinal', 'Z', 'Última bola da defesa', 'Cruzamento forte, {A} no chão, o gol aberto e a sua perna esquerda, que nunca foi de confiança.', [
  ['Se atirar de qualquer jeito', 'R', 2, 'd', 'A bola pegou no joelho, no travessão e saiu. Tem estátua por menos.', 'Você se atirou de qualquer jeito, e foi esse o problema.'],
  ['Tirar com a esquerda, com classe', 'A', 3, 'd', 'A esquerda esperou a vida inteira por aquilo.', 'A esquerda confirmou a fama.'],
  ['Proteger e deixar sair', 'F', 1, 'd', 'Você abriu os braços e a bola foi embora sozinha, sem confusão.', 'Você protegeu. Alguém deu a volta em você.']], { v: 1, k: 'S' });
c('cfalta', 'AML', 'Falta na meia-lua', 'Cinco na barreira, o banco inteiro de pé e o silêncio de duzentos milhões de pessoas. {A} diz que hoje é você.', [
  ['Por cima da barreira', 'A', 3, 'g', 'A bola subiu, pensou no assunto e caiu no canto. A barreira virou para ver também.', 'A bola subiu e gostou de lá.', '{N} toma distância, bate por cima da barreira e ela cai no canto'],
  ['Rasteira, por baixo de quem pular', 'R', 2, 'g', 'A barreira pulou inteira. A bola passou por baixo, com licença.', 'Ninguém pulou. A bola bateu numa canela e voltou para você, sem comentário.', 'a barreira pula, {N} bate rasteiro, por baixo, e <o goleiro só vê|a goleira só vê> passar'],
  ['Rolar para {A} chegar batendo', 'T', 1, 'a', '{A} chegou batendo e fez. Vocês ensaiaram isso uma vez, no corredor do hotel, com uma laranja.', '{A} entendeu outra jogada. A outra também não era boa.']], { k: 'S' });
c('cbola', '*', 'Quarenta segundos sem bola', 'Uma bola sumiu na arquibancada e a outra demora a chegar. São quarenta segundos de Copa sem jogo, e {A} olha para você esperando uma frase.', [
  ['Dizer uma bobagem', 'T', 1, 'x', 'Você perguntou se alguém tinha fechado a janela do hotel. {A} riu, o time soltou o ombro e {or} não entendeu nada.', 'Você perguntou da janela do hotel. {A} passou o resto do jogo pensando na janela.'],
  ['Beber água e contar as camisas', 'F', 1, 'x', 'Quarenta segundos foram bastante. Você voltou sabendo onde cada um ia pisar.', 'Você contou as camisas deles e deu doze. Contou de novo e o jogo já tinha voltado.'],
  ['Apontar para o campo deles e ir', 'R', 2, 'x', 'Você apontou e foi. Dez pessoas foram atrás, e a bola nova também.', 'Você apontou e foi. No meio do caminho, olhou para trás e ainda estavam bebendo água.']], { k: 'S' });
c('ccontra', 'AML', 'Todo mundo no escanteio', 'A zaga {dr} subiu inteira para cabecear e esqueceu a casa aberta. São você, {A} e um gramado enorme.', [
  ['Ir com ela até o fim', 'A', 2, 'g', 'Você correu setenta metros com a bola e com o barulho. Chegou com os dois.', 'Você correu setenta metros e chegou sem perna. A bola chegou bem.', '{N} arranca do próprio campo, ninguém alcança, sai na cara do gol e toca no canto'],
  ['Puxar a marcação e soltar', 'T', 1, 'a', 'Vieram todos em você. {A} ficou com o gol, a bola e tempo para escolher.', 'Vieram todos em você, e a bola ficou com eles.'],
  ['Bater do meio da rua', 'R', 3, 'g', '<O goleiro estava adiantado|A goleira estava adiantada>. A bola viajou quatro segundos, e o país foi junto.', 'Foi uma surpresa, principalmente para a placa de publicidade.', '{N} viu <o goleiro|a goleira> fora do gol, bate do meio da rua, e ela vai, ela vai']], { k: 'S' });
c('cradinho', '*', 'O senhor do radinho', 'O telão mostrou um senhor com a camisa da Seleção desbotada e um radinho na orelha, dentro do estádio. Ele está ouvindo o jogo que está vendo.', [
  ['Jogar para o radinho', 'A', 2, 'x', 'Você fez uma jogada que no rádio deve ter ficado ainda melhor. O senhor fechou os olhos para ouvir.', 'Pela cara do senhor, no rádio também foi ruim.'],
  ['Fazer o simples', 'F', 1, 'x', 'Você fez o simples, bem-feito, e o senhor aumentou o volume.', 'Você fez o simples. Do outro lado também fizeram, e melhor.'],
  ['Mostrar para {A}', 'T', 1, 'x', '{A} olhou o telão, riu e correu o resto do jogo como quem tem avô na primeira fila.', '{A} ficou procurando o senhor na arquibancada, com a bola em jogo.']], { k: 'S' });
c('cgbeijo', 'G', 'Pênalti contra', 'Marcaram pênalti para {or}. Quem vai bater beijou a bola antes de pôr na marca, e você reparou que beijou o lado esquerdo.', [
  ['Ir para a esquerda', 'R', 2, 's', 'Era a esquerda. A bola ainda estava com o beijo.', 'Era a direita. O beijo era só carinho.', '{N} voa na esquerda e pega, pega o pênalti em plena Copa'],
  ['Esperar até o último instante', 'F', 2, 's', 'Você esperou. A perna de lá ficou em dúvida e bateu no meio, onde você estava.', 'Você esperou tanto que a bola entrou e voltou para te contar.', '{N} fica no meio, espera, espera e agarra'],
  ['Ajeitar a grama da marca com o pé', 'A', 3, 'd', 'Você ajeitou a grama com muito cuidado. A cobrança foi parar na arquibancada, e você levou amarelo por jardinagem.', 'Você levou amarelo pela jardinagem e gol pelo resto.']], { v: 1, k: 'S' });
c('czsobrou', 'Z', 'Sobrou você', 'Perderam a bola lá na frente. O ataque {dr} vem inteiro na sua direção e, do seu lado, só tem o bandeirinha.', [
  ['Recuar ganhando tempo', 'F', 1, 'd', 'Você foi recuando e conversando com os braços. Quando repararam, o time inteiro já tinha voltado.', 'Você foi recuando, recuando, e acabou o campo.'],
  ['Escolher <um|uma> e ir', 'R', 2, 'd', 'Você escolheu <o|a> do meio. A bola tinha escolhido também.', 'Você escolheu <o|a> do meio. A bola já estava na ponta.'],
  ['Roubar e sair jogando', 'A', 3, 'd', 'Você tomou a bola e saiu tocando, com o coração na orelha.', 'Você quase roubou. O narrador repetiu esse "quase" até a noite.']], { v: 1, k: 'S' });

// ---------- jogo de despedida ----------
D.DESPEDIDA = [
  { id: 'dpasse', t: 'O jogo de despedida', x: 'Estádio cheio, sua cara no telão, seu nome em doze faixas. {D}, de cabelo grisalho e camisa 10, voltou só para isso. Faltam cinco minutos, {D} está com a bola na entrada da área e olha para você.', o: [
    ['Levantar o braço, como sempre', '{D} parou, olhou o braço, olhou a bola. {AD} depois, passou. Você quase não dominou, de susto. Foi gol, e {D} foi o primeiro abraço.'],
    ['Não pedir nada', '{D} esperou você pedir. Você não pediu. {D} passou do mesmo jeito, rasteiro, no pé, e disse: "Demorou, né?" Você empurrou para o gol sem enxergar direito.'],
    ['Gritar "bate, que essa é sua"', '{D} balançou a cabeça e tocou para você. "A minha era essa." Gol. O estádio não entendeu por que <os dois|as duas> choravam tanto.']], dez: 1 },
  { id: 'dminuto', t: 'O jogo de despedida', x: 'O juiz combinou parar aos quarenta e dois, para você sair ouvindo o seu nome. São quarenta e um. A bola veio até você sozinha, sem ninguém marcar.', o: [
    ['Dar a volta com ela no campo inteiro', 'Você correu com a bola por todo o gramado, devagar, passando por cada pedaço. Ninguém tentou tomar. No fim, você deixou ela na marca do meio.'],
    ['Fazer um último gol', 'Você bateu de longe e <o goleiro pulou|a goleira pulou> um pouco atrasad<o|a>, por educação. A rede balançou e você ficou olhando até ela parar.'],
    ['Chamar um gandula para jogar com você', 'O gandula tinha onze anos e te driblou. O estádio gritou olé contra você e foi o melhor momento da noite.']] }
];

// ---------- bastidores ----------
// b(id, cond, ícone, título, texto, [rótulo, dica, chance, efeitos, deu certo, efeitos se der errado, deu errado], extras)
// efeitos: tor torcida · mor treinador · hap hea fama kar sk · din (dinheiro de hoje) · sal (fração do salário) · ami dez · fis cansaço · e estilo · fn ação do motor
const P = D.BAST = [];
const b = (id, cond, i, t, x, o, e) => P.push(Object.assign({ id, cond, i, t, x, o }, e || {}));

b('dez1', X => X.S.dez && !X.S.dez.c, '🔟', 'Camisa 10', '{D} usa a 10, a braçadeira e o melhor chuveiro. Em onze jogos, não te passou uma bola. No treino de hoje você ficou quatro minutos sem marcação, de braço levantado.', [
  ['Cobrar na frente do grupo', 'raça', 0.5, { dez: 6, tor: 2, e: 'R' }, '{D} riu. No jogo seguinte te passou uma bola. Saiu pela lateral, mas é um começo.', { dez: -10, mor: -3, e: 'R' }, '{D} disse que não tinha visto. O seu braço levantado saiu na foto oficial.'],
  ['Convidar para um café', 'paciência', 0.65, { dez: 12, e: 'F' }, '{D} aceitou, falou de si por duas horas e, na saída, perguntou o seu nome. É um avanço.', { dez: -2 }, '{D} mandou o assessor no lugar. O assessor até que é legal.'],
  ['Parar de passar para <ele|ela> também', 'troco', 1, { dez: -14, mor: -5, tor: -2, e: 'A' }, 'Vocês passaram um mês contornando <um ao outro|uma à outra>. O time inteiro emagreceu de tanto correr em volta.']]);
b('dez2', X => X.S.dez && X.S.dez.c === 1, '🔟', 'Carona para {D}', 'O carro de {D} não pegou. Chove. {D} está na porta do CT, com a mala de rodinha e sem olhar para ninguém.', [
  ['Oferecer carona', 'gentileza', 1, { dez: 18, hap: 2, e: 'T' }, 'Quarenta minutos de trânsito. No fim, {D} contou: aos quatorze anos, passou uma bola numa final e quem recebeu chutou para fora. "Desde então eu resolvo."'],
  ['Buzinar e acenar', 'maldade leve', 1, { dez: -8, hap: 4, e: 'A' }, 'Você acenou com carinho. {D} acenou com menos.'],
  ['Esperar o guincho junto', 'companhia', 1, { dez: 22, fis: 2, e: 'T' }, 'O guincho demorou uma hora e dez. {D} contou uma história de quando tinha quatorze anos, uma final e um passe que não voltou. Você entendeu tudo.']]);
b('quarto', X => X.semAmigo, '🛏️', 'Quarto 214', 'Na concentração, você divide o quarto com {A}, que ronca, liga para a mãe e explica a novela inteira. Nessa ordem.', [
  ['Conversar até tarde', 'amizade', 1, { fn: 'amigo', hap: 4, fis: 2, e: 'T' }, 'Vocês falaram até as três. {A} joga desde os oito anos para pagar uma casa que já viu na internet. Nasceu uma amizade.'],
  ['Pedir para trocar de quarto', 'sono', 0.6, { hea: 1, e: 'F' }, 'Trocaram. Agora você divide o quarto com o preparador físico, que acorda às cinco e canta.', { mor: -2 }, 'Não tinha outro quarto. {A} ouviu o pedido e passou a roncar com intenção.'],
  ['Aprender a novela', 'rendição', 1, { fn: 'amigo', hap: 5, e: 'A' }, 'Na terceira semana você já discutia com a televisão. {A} disse que nunca teve amizade assim no futebol.']]);
b('amvaga', X => X.ami, '🪑', 'A mesma vaga', 'Só tem lugar para um no time: você ou {A}. {T} pediu para {T:o próprio|a própria} auxiliar "sentir o clima".', [
  ['Disputar de verdade, sem mágoa', 'jogo limpo', 0.6, { mor: 6, ami: 4, e: 'R' }, 'Você ficou com a vaga. {A} te abraçou, com força um pouco acima da média.', { mor: -4, ami: 6 }, '{A} ficou com a vaga e com pena de você, que é pior.'],
  ['Dizer que {A} merece mais', 'generosidade', 1, { mor: -6, ami: 16, kar: 3, e: 'T' }, '{A} jogou o mês inteiro no seu lugar e dedicou o primeiro gol a você, soletrando o seu nome para a câmera.'],
  ['Contar que {A} dormiu às quatro', 'rasteira', 1, { mor: 8, ami: -25, kar: -5, e: 'F' }, 'A vaga é sua. {A} nunca perguntou quem contou. Só parou de explicar a novela.']]);
b('amnegocio', X => X.ami && X.f.tier >= 1, '🍕', '{A} tem uma ideia', '{A} quer abrir uma pizzaria com tema de futebol e precisa de alguém que entre com o dinheiro. {A} entra com a ideia.', [
  ['Entrar com o dinheiro', '10% do seu salário', 0.45, { sal: 0.12, ami: 8, hap: 3 }, 'A pizza Impedimento vem com um ingrediente fora do lugar. Lotou. O lucro caiu na conta em dezembro.', { sal: -0.1, ami: 2 }, 'A pizzaria fechou em cinco meses. Sobraram duzentas caixas e vocês jantam nelas até hoje.'],
  ['Dar um conselho e nenhum centavo', 'prudência', 1, { ami: -3, e: 'F' }, 'Você disse "estuda o ponto". {A} estudou, abriu sem você e te dá borda recheada de graça.'],
  ['Oferecer a sua cara para o cardápio', 'fama', 1, { ami: 6, fama: 1, e: 'A' }, 'Agora existe um calzone com o seu nome. É o mais pedido e o menos elogiado.']]);
b('recuo', X => X.S.pos !== 'gol' && X.S.pos !== 'zag' && !X.S.rec && X.a >= 20, '📋', '{T} mexeu na prancheta', '{T} arrastou o seu ímã três dedos para trás e ficou olhando o resultado com ternura. Quer você de <zagueiro|zagueira>.', [
  ['Aceitar a zaga', 'muda a sua posição', 1, { fn: 'zaga', mor: 14, e: 'T' }, 'Você virou <zagueiro|zagueira>. No primeiro treino, cortou uma bola por reflexo e gostou mais do que gostaria de admitir.'],
  ['Recusar com educação', 'arrisca o banco', 0.45, { mor: -4, e: 'F' }, 'Você citou três jogos, dois números e a sua mãe. {T} devolveu o ímã para o lugar.', { mor: -16 }, '{T} devolveu o ímã para o lugar. O lugar era o banco.'],
  ['Trocar o ímã quando {T:ele virar|ela virar}', 'molecagem', 0.5, { hap: 4, mor: 2, e: 'A' }, '{T} olhou a prancheta, estranhou e escalou o que estava lá.', { mor: -12 }, 'A câmera do CT pegou. {T} passou o vídeo na preleção, em câmera lenta.']]);
b('noitada', X => X.a >= 18 && X.a <= 34, '🌃', 'Véspera de clássico', 'São onze da noite, tem jogo amanhã e {A} mandou uma localização com três foguinhos.', [
  ['Ir e voltar cedo', 'dá para tentar', 0.4, { hap: 7, ami: 4, e: 'A' }, 'Você voltou às onze e cinquenta, como prometeu. Ninguém nunca vai acreditar.', { hap: 6, mor: -10, tor: -6, fis: 8 }, 'Você voltou cedo mesmo: cinco e meia da manhã. Um torcedor filmou você dançando com um cone.'],
  ['Mandar um emoji de travesseiro', 'juízo', 1, { mor: 5, hea: 1, e: 'F' }, 'Você dormiu nove horas. No dia seguinte, era a única pessoa do time que sabia que dia era.'],
  ['Buscar todo mundo e levar para casa', 'capitania', 0.6, { mor: 9, ami: 3, kar: 2, e: 'T' }, 'Você encheu a van, deu água para todos e devolveu cada um para a respectiva família.', { hap: 5, mor: -7, fis: 6 }, 'Você foi buscar e ficou. Aparece no fundo da foto, de colete.']]);
b('chuteira', X => !X.S.pat && X.f.tier >= 1, '👟', 'Patrocínio de chuteira', 'Três caixas na sua porta. A Canelada paga muito e a chuteira é cor de marca-texto. A Pé de Moleque paga pouco e calça como meia. A terceira caixa é a sua, preta, de sempre.', [
  ['Canelada: muito dinheiro, muita bolha', 'cachê alto, cansa mais', 1, { sal: 0.3, fis: 8, tor: -2, fn: 'patC' }, 'Você virou outdoor. No escuro, dá para te achar pelo pé.'],
  ['Pé de Moleque: pouco dinheiro, muito conforto', 'cachê baixo, joga melhor', 1, { sal: 0.08, sk: 1, fn: 'patP' }, 'A chuteira é feita por uma família de quatro pessoas, e as quatro foram te ver jogar.'],
  ['Ficar com a preta de sempre', 'a torcida gosta', 1, { tor: 9, fn: 'patN', e: 'F' }, 'Você pintou de preto até a língua da chuteira. No bairro, os meninos pararam de pedir a colorida.']]);
b('fase', X => (X.S.nt || 6.5) < 6.4, '🌧️', 'Fase ruim', 'São onze jogos sem acertar nada. Ontem você tropeçou na faixa de "Bem-vindos". Seu nome virou verbo: "ele {N}ou o lance".', [
  ['Marcar uma psicóloga', 'cabeça', 0.8, { hap: 8, tor: 2, sk: 2, e: 'F' }, 'Ela perguntou para quem você joga. Você ficou quarenta minutos sem responder e saiu mais leve.', { hap: 4 }, 'Vocês falaram de tudo, menos de futebol. Deve ser um bom sinal.'],
  ['Marcar com {aCIDA}, que benze', 'fé', 0.5, { hap: 6, tor: 3, e: 'A' }, 'Ela passou arruda na sua canela e disse "é inveja de gente alta". No jogo seguinte, tudo entrou.', { hap: 2 }, 'Ela benzeu, olhou, benzeu de novo e chamou a irmã.'],
  ['Ficar duas horas a mais todo dia', 'suor', 0.6, { sk: 4, mor: 6, fis: 7, e: 'R' }, 'O roupeiro te deu a chave do portão. A fase foi embora antes dele.', { fis: 12, hap: -3 }, 'Você treinou o erro até ficar excelente nele.']]);
b('coletiva', X => X.S.ult === 'D' || (X.S.nt || 6) < 6.3, '🎙️', 'Coletiva depois da derrota', 'Vinte microfones, um copo d\'água e a pergunta: "De quem foi a culpa?"', [
  ['Minha', 'assume', 1, { tor: 8, mor: 4, e: 'R' }, 'O auditório ficou em silêncio. Ninguém tinha a segunda pergunta pronta.'],
  ['Do gramado', 'clássico do gênero', 0.4, { fama: 1, hap: 3 }, 'O gramado respondeu por nota oficial. O país inteiro te citou por uma semana, com simpatia.', { tor: -7, fama: 1 }, 'O jogo foi em casa. O jardineiro {dc} chama Osvaldo e assistiu à coletiva.'],
  ['Falar que futebol são onze contra onze', 'enrolar', 1, { fama: 0, mor: 2, e: 'F' }, 'Você falou quatro minutos e não disse nada. Um repórter antigo enxugou os olhos.']]);
b('aposta', X => X.a >= 18 && X.f.tier <= 2 && !X.S.apo, '💼', 'Um senhor muito simpático', 'Um senhor simpático pagou o seu café e pediu uma coisa pequena: levar um cartão amarelo antes dos vinte minutos. O envelope é do tamanho do seu ano.', [
  ['Denunciar', 'o certo', 1, { kar: 8, tor: 6, hap: -2, fn: 'apoD' }, 'Você denunciou. Passou três semanas olhando para trás na garagem. O senhor simpático foi preso com um caderno cheio de nomes, sem o seu.'],
  ['Recusar e ir embora', 'sem confusão', 1, { kar: 2, fn: 'apoN' }, 'Você devolveu o envelope e pagou o café. Ele disse que você era uma pessoa difícil. Foi o melhor elogio do mês.'],
  ['Levar o cartão', 'dinheiro agora, risco depois', 1, { sal: 0.8, kar: -12, hap: -5, fn: 'apoS' }, 'Aos dezessete minutos, você chutou a bola para longe e olhou para o chão. O envelope chegou. O seu nome entrou num caderno.']]);
b('atraso', X => X.f.tier <= 1, '💸', 'Quarto mês sem salário', 'O presidente {dc} reuniu o elenco para explicar que o dinheiro "está a caminho". Ele não disse de onde.', [
  ['Liderar a greve de silêncio', 'união', 0.6, { sal: 0.1, mor: 2, tor: 4, e: 'T' }, 'Vocês entraram em campo e ficaram um minuto parados. O dinheiro, que estava a caminho, chegou.', { mor: -6 }, 'Vocês ficaram um minuto parados e tomaram um gol no segundo dez.'],
  ['Aceitar pagamento em mercadoria', 'criativo', 1, { hap: 5, e: 'A' }, 'O patrocinador é uma granja. Você passou o ano com 400 frangos no freezer dos outros.'],
  ['Comprar cesta para os funcionários', 'coração', 1, { sal: -0.08, tor: 12, kar: 6, hap: 4, e: 'T' }, 'O roupeiro levou uma cesta para casa e não falou nada. No outro dia, sua chuteira brilhava.']]);
b('lingua', X => X.exterior && !X.S.lin, '🗣️', 'O vestiário fala outra língua', 'Você entendeu "bola", "não" e uma palavra que todo mundo repete quando você passa.', [
  ['Contratar professor', 'estudo', 0.8, { mor: 7, tor: 4, fn: 'lin', e: 'F' }, 'Em quatro meses você já reclamava do juiz no idioma local, com sotaque e propriedade.', { fn: 'lin' }, 'Você aprendeu a pedir desculpa muito bem. Usou bastante.'],
  ['Aprender com a senhora da padaria', 'convivência', 1, { hap: 6, tor: 6, fn: 'lin', e: 'T' }, 'Você fala como uma senhora de 74 anos. O vestiário acha encantador.'],
  ['Falar português mais alto', 'tradição', 0.4, { hap: 4, tor: 3, fn: 'lin', e: 'A' }, 'O time inteiro agora grita "olha o ladrão" sem saber o que é.', { mor: -6, fn: 'lin' }, 'Ninguém entendeu mais alto.']], { br: 1 });
b('saudade', X => X.exterior, '📦', 'Encomenda de casa', 'Chegou uma caixa: feijão, uma camiseta velha e um bilhete. Lá fora anoiteceu às quatro da tarde.', [
  ['Fazer uma feijoada para o elenco', 'festa', 0.8, { hap: 8, mor: 4, tor: 4, e: 'T' }, 'O zagueiro mais frio do continente repetiu três vezes e pediu para ligar para a mãe dele.', { hap: 4 }, 'O alarme de incêndio do prédio não conhecia feijoada.'],
  ['Ligar para casa e ficar até tarde', 'colo', 1, { hap: 6, fis: 2 }, 'Vocês falaram até a bateria acabar. Ninguém disse a palavra saudade, porque não precisava.'],
  ['Guardar a caixa e ir treinar', 'foco', 1, { sk: 2, hap: -3, e: 'F' }, 'Você treinou sob a neve com a camiseta velha por baixo.']], { br: 1 });
b('mascote', X => X.f.tier >= 1, '🧒', 'De mãos dadas', 'Na entrada em campo, a criança que segura a sua mão está suando frio e pergunta: "Você também tem medo?"', [
  ['Dizer que sim', 'verdade', 1, { hap: 6, tor: 3, kar: 2, e: 'T' }, '"Todo jogo." A criança apertou a sua mão e disse que ia te ajudar. Ajudou.'],
  ['Dizer que não, nunca', 'pose', 1, { hap: 2, e: 'F' }, 'A criança olhou a sua mão, que tremia, e não contou para ninguém.'],
  ['Sair correndo com ela até o meio', 'farra', 1, { hap: 7, tor: 6, e: 'A' }, 'Vocês correram e ela ganhou. A foto está na sala de alguém para sempre.']]);
b('casamae', X => X.f.tier >= 2 && X.mae && !X.S.cas, '🏡', 'Uma casa para {MAE}', '{MAE} mora no mesmo lugar desde que te levava ao treino de ônibus. Você viu uma casa com quintal.', [
  ['Comprar e entregar a chave no almoço', '25% do seu salário', 1, { sal: -0.25, hap: 12, kar: 5, fn: 'casa' }, '{MAE} disse que não precisava, que era longe, que era grande. Depois foi olhar o quintal e demorou para voltar.'],
  ['Reformar a de sempre', '8% do seu salário', 1, { sal: -0.08, hap: 8, kar: 3, fn: 'casa' }, '{MAE} escolheu cada azulejo e fez questão de manter a marca da sua bola na parede.'],
  ['Perguntar o que {MAE:ele|ela} quer', 'escuta', 1, { hap: 6, kar: 3, ligue: 1 }, '{MAE} queria que você aparecesse mais aos domingos. Era mais barato e mais difícil.']]);
b('boato', X => X.f.tier >= 1, '📰', 'Saiu no jornal', 'Um site publicou que você já assinou com {or}. Você descobriu pelo grupo da família.', [
  ['Beijar o escudo no próximo gol', 'promessa', 1, { tor: 11, fn: 'jura', e: 'R' }, 'Você beijou o escudo. A torcida gravou de seis ângulos, para o caso de precisar cobrar.'],
  ['Não confirmar nem negar', 'valoriza', 1, { tor: -5, fama: 2, fn: 'valor', e: 'F' }, 'Você sorriu com um canto só da boca. Seu telefone tocou a noite inteira.'],
  ['Ligar para o jornalista', 'direto', 0.5, { tor: 4, hap: 3 }, 'A fonte dele era um primo seu. Você já sabia qual.', { tor: -3 }, 'Ele publicou a ligação, com o seu "alô" em destaque.']]);
b('tatuagem', X => X.S.tor >= 55, '🖋️', 'Homenagem', 'Um torcedor tatuou o seu rosto nas costas. Ficou parecido com alguém. Ele quer a sua opinião, agora, na frente da filha.', [
  ['"Ficou idêntico!"', 'gentileza', 1, { tor: 6, kar: 2, e: 'T' }, 'Ele chorou. A tatuagem, no espelho, também parecia emocionada.'],
  ['Autografar embaixo, para dar certeza', 'arte', 1, { tor: 8, e: 'A' }, 'Ele tatuou o autógrafo por cima. Agora tem legenda, e ajuda.'],
  ['Perguntar quem é', 'sinceridade', 0.5, { tor: 4, hap: 5, e: 'F' }, 'Ele riu tanto que contou a história na TV. Vocês trocam mensagem no Natal.', { tor: -8 }, 'Silêncio. A filha respondeu: "É você."']]);
b('videogame', X => X.f.tier >= 1, '🎮', 'Seu boneco no videogame', 'Você saiu no jogo de futebol do ano. Nota 61, velocidade 38 e um cabelo que nunca foi seu.', [
  ['Reclamar com a empresa', 'publicamente', 0.5, { fama: 2, tor: 2, e: 'R' }, 'Subiram a sua velocidade para 39 e mandaram um boné.', { hap: -3, fama: 1 }, 'Baixaram a nota para 60, "por temperamento".'],
  ['Jogar com você mesmo até ficar bom', 'teimosia', 1, { hap: 6, fis: 2, e: 'A' }, 'Você ganhou a Copa com o seu boneco, no nível fácil, às três da manhã.'],
  ['Usar a nota no espelho do vestiário', 'combustível', 1, { sk: 3, mor: 3, e: 'F' }, 'O papel com o 38 ficou colado no armário o ano inteiro. Você passou correndo por ele todo dia.']]);
b('grade', X => X.pai, '📣', '{PAI} na arquibancada', '{PAI} grita instruções desde o aquecimento. Hoje o estádio estava vazio e deu para ouvir tudo. {T} também ouviu.', [
  ['Seguir a dica {dPAI}', 'família', 0.5, { hap: 6, tor: 2, e: 'R' }, 'Era para "abrir na direita". Você abriu, e saiu o gol. {PAI} vai falar disso até o fim dos tempos.', { mor: -6 }, 'Era para "abrir na direita". A direita era a {dPAI}.'],
  ['Pedir para {PAI} se acalmar', 'diplomacia', 1, { mor: 4, hap: -2, e: 'F' }, '{PAI} prometeu ficar em silêncio e trouxe uma corneta.'],
  ['Apresentar {PAI} a {T}', 'coragem', 0.6, { mor: 8, hap: 4, e: 'T' }, 'Falaram de você por uma hora, como se você não estivesse ali. Saíram combinando um churrasco.', { mor: -5, hap: 2 }, 'Discordaram sobre o seu melhor pé. Você tem dois e eles brigaram pelos dois.']]);
b('faixa', X => X.S.tor >= 60 && !X.S.cap && X.a >= 23, '🎖️', 'A braçadeira', '{T} jogou a braçadeira de capitão no seu colo, sem cerimônia, enquanto amarrava o próprio sapato.', [
  ['Aceitar', 'responsabilidade', 1, { tor: 5, mor: 6, hap: 6, fn: 'capitao', e: 'T' }, 'Era só um pedaço de pano. Pesou o jogo inteiro, do jeito bom.'],
  ['Dizer que {D} vai fazer bico', 'diplomacia', 1, { dez: 14, mor: 2, e: 'F' }, '{D} ficou sabendo da sua recusa. Não disse nada, mas segurou o elevador para você.'],
  ['Aceitar e fazer um discurso', 'arte', 0.5, { tor: 8, mor: 3, fn: 'capitao', e: 'A' }, 'O discurso teve começo, meio e choro. O time entrou em campo antes do fim, de tão pilhado.', { mor: -2, fn: 'capitao' }, 'O discurso passou de vinte minutos. O juiz bateu na porta.']]);
b('corpo', X => X.a >= 32, '🧊', 'O corpo mandou recado', 'Você levou onze minutos para amarrar a chuteira. O joelho faz um barulho que o fisioterapeuta grava para mostrar aos alunos.', [
  ['Trocar corrida por leitura de jogo', 'cabeça', 1, { sk: 2, fis: -14, e: 'F' }, 'Você corre metade e chega antes. {A} acha que é mágica, mas é preguiça com diploma.'],
  ['Treinar o dobro', 'orgulho', 0.45, { sk: 3, tor: 4, fis: 6, e: 'R' }, 'Você ganhou o tiro de cinquenta metros de alguém de vinte anos. Depois sentou por quarenta minutos.', { fis: 18, hea: -4 }, 'O joelho respondeu por escrito.'],
  ['Banheira de gelo e verdade', 'sinceridade', 1, { fis: -10, hap: 3, mor: 3, e: 'T' }, 'Você avisou {T} que aguenta sessenta minutos bons. {T} agradeceu: do elenco, foi a única conta que fechou.']]);
b('novato', X => X.a >= 30 && !X.S.pro, '🐣', 'Alguém de dezessete anos', 'Subiu da base uma pessoa que corta o cabelo como você, usa meia como você e quer a sua vaga. Disse isso sorrindo. Chama {NOV}.', [
  ['Ensinar tudo', 'legado', 1, { kar: 5, tor: 6, hap: 5, fn: 'novS', e: 'T' }, 'Você ensinou até o truque do escanteio. {NOV} anota num caderno e te chama de <senhor|senhora>. Dói e é bonito.'],
  ['Ensinar quase tudo', 'prudência', 1, { hap: 3, fn: 'novM', e: 'F' }, 'O truque do escanteio você guardou. {NOV} percebeu e não falou nada, por respeito.'],
  ['Mostrar no treino quem manda', 'raça', 0.55, { mor: 4, sk: 1, fn: 'novN', e: 'R' }, 'Você ganhou todos os lances e dormiu às sete da noite.', { hap: -4, fis: 6, fn: 'novN' }, '{NOV} te deu um chapéu e pediu desculpa. A desculpa foi pior.']]);
b('nonato', X => !X.S.ron && X.G.country === 'BR', '🧺', 'Seu Nonato, o roupeiro', 'Seu Nonato lava uniforme {nc} há trinta e oito anos. Hoje ele parou, te olhou e perguntou por que você entra em campo pedindo licença.', [
  ['Pedir um conselho', 'humildade', 1, { sk: 2, hap: 6, fn: 'nonato', e: 'F' }, '"Campo é igual cozinha. Quem fica na porta atrapalha." Você anotou na caneleira.'],
  ['Ajudar com as meias', 'parceria', 1, { tor: 4, kar: 3, hap: 4, fn: 'nonato', e: 'T' }, 'São noventa e quatro pés de meia. Ele conhece o dono de cada uma pelo furo. O seu furo é no dedão.'],
  ['Perguntar quem foi o melhor que ele viu', 'história', 1, { hap: 5, sk: 1, fn: 'nonato', e: 'A' }, 'Ele citou alguém de quem você nunca ouviu falar, que parou aos vinte para cuidar da avó. Ficou um silêncio de máquina de lavar.']]);
b('lista', X => X.quaseSel, '📺', 'A lista sem o seu nome', 'O técnico da seleção leu vinte e seis nomes. Você estava de pé na sala, com a família em volta e um bolo com as cores do país. O seu não estava.', [
  ['Partir o bolo assim mesmo', 'classe', 1, { hap: 4, kar: 2, e: 'T' }, '"Bolo não tem culpa." Todo mundo comeu olhando para baixo, e estava uma delícia.'],
  ['Prometer que na próxima não tem como', 'combustível', 1, { sk: 4, hap: -2, fis: 4, e: 'R' }, 'Você colou a lista na parede do banheiro e treinou o ano inteiro olhando para ela.'],
  ['Ligar para perguntar o motivo', 'cara de pau', 0.35, { fama: 2, hap: 3, fn: 'lembra', e: 'A' }, 'Ele atendeu achando que era a pizza. Conversaram meia hora, e o seu nome ficou anotado na geladeira dele.', { hap: -4 }, 'Era o número de uma serralheria.']]);
b('rede', X => X.f.tier >= 1, '📱', 'Você acordou nos assuntos do momento', 'Uma curtida sua, de madrugada, numa postagem que dizia "{T} não entende nada de futebol".', [
  ['Dizer que foi o cachorro', 'tradição', 0.4, { fama: 2, tor: 5, hap: 4, e: 'A' }, 'O cachorro ganhou conta própria, contrato com ração e um quadro num programa de TV.', { mor: -8, fama: 1 }, 'Você não tem cachorro. Descobriram isso em nove minutos.'],
  ['Pedir desculpa a {T}, ao vivo', 'sinceridade', 1, { mor: 6, tor: 2, e: 'F' }, '{T} disse que também curtiria. Todo mundo riu e ninguém dormiu direito.'],
  ['Curtir mais uma', 'raça', 1, { mor: -14, tor: 6, fama: 2, e: 'R' }, 'A torcida te carregou no colo por uma semana. {T} te carregou para o banco.']]);
b('altitude', X => X.f.tier >= 2, '⛰️', 'Jogo a 3.600 metros', 'O ar acabou no aquecimento. {A} está vendo a avó, e a avó está viva, em outro estado.', [
  ['Jogar curto e parado', 'cabeça', 0.7, { mor: 5, e: 'F' }, 'Vocês ganharam andando. O adversário achou desrespeitoso.', { fis: 5 }, 'Vocês jogaram parados. O adversário mora ali, e corre.'],
  ['Chá de folha e fé', 'cultura local', 1, { hap: 4, fis: -3, e: 'T' }, 'Você tomou quatro chás e conversou com uma lhama por vinte minutos. Voltou ótimo.'],
  ['Provar que é psicológico', 'raça', 0.35, { tor: 8, sk: 1, e: 'R' }, 'Você correu os noventa e disse que era psicológico. Desmaiou no ônibus, com toda a dignidade.', { fis: 14, hea: -3 }, 'Não era psicológico.']]);
b('filme', X => X.f.tier >= 2 && X.S.tor >= 50, '🎬', 'Comercial de xampu', 'Querem você balançando a cabeça em câmera lenta. {CAB}', [
  ['Aceitar e caprichar', '12% do salário', 1, { sal: 0.12, fama: 2, mor: -2, e: 'A' }, 'Foram 63 repetições. O vestiário ganhou um motivo para viver.'],
  ['Aceitar se o elenco inteiro for junto', 'união', 0.6, { sal: 0.05, mor: 5, ami: 4, tor: 4, e: 'T' }, 'Vinte e três pessoas balançando a cabeça em câmera lenta. Ganhou prêmio em festival, na categoria documentário.', { hap: 3 }, 'Só couberam quatro, e {D} ficou no meio.'],
  ['Recusar', 'foco', 1, { tor: 3, mor: 4, e: 'F' }, 'O papel foi para {D}, que aceitou antes de ouvir a proposta.']]);

// lesão: a decisão chega antes de qualquer outra cena
D.LESAO = {
  t: ['joelho', 'tornozelo', 'calcanhar', 'ombro'],
  x: ['O {L} estalou num lance bobo. O médico {dc} olhou a imagem, chamou outro médico, e os dois baixaram a voz.', 'Você caiu sozinh<o|a>, sem ninguém por perto. O {L} inchou antes de a maca chegar.', 'O {L} avisou no aquecimento e você fingiu que era com outra pessoa. Aos vinte minutos, ele parou de avisar.'],
  o: [
    ['Operar e voltar só quando estiver pronto', 'perde o resto da temporada, volta inteir<o|a>', 'Foram sete meses de fisioterapia e uma planta que você viu crescer do outro lado da janela. Você voltou <inteiro|inteira>.'],
    ['Infiltração e campo', 'joga já, com risco de piorar', 'A injeção é maior que o problema, por enquanto. Você volta no próximo jogo.', 'O {L} aguentou onze dias. No décimo segundo, foi embora de vez e levou um pedaço do seu futebol.'],
    ['Gelo, repouso e o chá {dCIDA}', 'volta em dois meses, meio a meio', 'O médico não sabe explicar. {CIDA} sabe, mas não conta. Você voltou bem.', 'O chá era bom. O {L} continuou ruim e você jogou o ano desviando dele.']]
};

// ---------- base (10 a 19) ----------
const BA = D.BASE = [];
const bb = (id, cond, i, t, x, o, e) => BA.push(Object.assign({ id, cond, i, t, x, o }, e || {}));
bb('aloja', null, '🛏️', 'Alojamento', 'São doze beliches, um ventilador e um cheiro que ninguém assume. A sua cama é a de cima, embaixo da goteira.', [
  ['Trocar de cama com {A} por três sobremesas', 'negócio', 1, { hap: 4, e: 'F' }, 'Negócio fechado. Você dorme seco e {A} está um pouco mais redond<o|a>.'],
  ['Transformar a goteira em campeonato', 'farra', 1, { hap: 6, tor: 3, e: 'A' }, 'Quem acerta a gota no copo não arruma a cama. O alojamento inteiro ficou bom nisso e péssimo em arrumar cama.'],
  ['Ligar para casa escondido', 'saudade', 1, { hap: 3, e: 'T' }, 'Você disse que estava tudo ótimo. Do outro lado, alguém também disse.']]);
bb('gomides', X => X.a >= 13 && !X.S.emp, '🕴️', 'Dr. Gomides', 'Um homem de terno bege encostou na grade. Doutor em quê, ele não diz. Oferece uma chuteira nova e um contrato de onze páginas, para assinar hoje.', [
  ['Assinar', 'chuteira na hora', 1, { sk: 3, hap: 5, fn: 'gomides' }, 'Ele levou a sua assinatura, uma foto e trinta por cento de tudo o que você vier a ganhar. A chuteira é ótima.'],
  ['Pedir para alguém da família ler', 'prudência', 1, { kar: 1, e: 'F', fn: 'famAg' }, 'Leram a página nove em voz alta, na cozinha. O Dr. Gomides não voltou para buscar a chuteira.'],
  ['Pedir a chuteira sem o contrato', 'cara de pau', 0.35, { sk: 3, hap: 6, e: 'A', fn: 'famAg' }, 'Ele ficou tão surpreso que deu.', { hap: -2, fn: 'famAg' }, 'Ele guardou a chuteira na mala, junto com umas quarenta iguais.']]);
bb('prova', X => X.escola, '📚', 'Prova no dia do jogo', 'Prova final de matemática às oito. Jogo às nove e meia. O ônibus do clube sai às oito e quinze.', [
  ['Fazer a prova em doze minutos', 'pressa', 0.5, { hap: 6, int: 2, tor: 2, e: 'R' }, 'Você respondeu tudo, pulou o muro e entrou no ônibus andando. Tirou sete e fez gol.', { int: -1, tor: 1 }, 'Você chegou ao jogo com caneta na orelha. Na prova, escreveu a escalação.'],
  ['Fazer a prova direito e perder o jogo', 'escola', 1, { int: 3, mor: -3, e: 'F' }, 'Nota nove. O time perdeu de um a zero e a professora foi a única pessoa que te deu parabéns.'],
  ['Pedir segunda chamada', 'conversa', 0.6, { int: 2, sk: 2, e: 'T' }, 'A professora aceitou, com uma condição: um ingresso para o seu primeiro jogo de verdade.', { int: -3, sk: 2 }, 'A segunda chamada caiu no dia do outro jogo.']]);
bb('tamanho', X => X.a <= 16, '📏', '"Falta altura"', 'O preparador te mediu na porta, fez uma marca e disse "volta quando passar daqui". A marca é alta.', [
  ['Aprender a jogar com o corpo', 'esperteza', 1, { sk: 4, e: 'F' }, 'Você descobriu que quadril também joga. Ninguém mais te derruba, só reclama.'],
  ['Se pendurar na barra todo dia', 'fé', 0.5, { sk: 2, hap: 3, e: 'R' }, 'Você cresceu quatro centímetros. O médico diz que ia crescer de qualquer jeito. O médico não sabe de nada.', { hap: 2 }, 'Você não cresceu, mas seus braços agora chegam ao joelho.'],
  ['Mudar a marca de lugar', 'molecagem', 1, { hap: 6, tor: 3, e: 'A' }, 'Você apagou e refez a marca lá embaixo. Ele estranhou a própria porta por uma semana.']]);
bb('corte', X => X.semAmigo, '🚌', 'Dia de dispensa', 'Hoje saem oito. O treinador da base lê os nomes sem olhar para ninguém. O de {A}, que dorme no beliche de baixo, foi o quinto.', [
  ['Falar por {A}', 'coragem', 0.45, { fn: 'amigo', mor: -2, kar: 4, hap: 6, e: 'T' }, 'Você falou por três minutos sem respirar. {A} ganhou mais seis meses. Vocês não conversaram sobre isso, só dividiram a sobremesa.', { fn: 'amigo', kar: 3, hap: -3 }, 'Não adiantou. {A} foi embora com a mala da escola e entrou em outro clube no mês seguinte. A amizade ficou.'],
  ['Ajudar com a mala', 'companhia', 1, { fn: 'amigo', kar: 3, hap: -2, e: 'T' }, 'Você carregou a mala até o ponto e esperou o ônibus. {A} disse que ia tentar em outro clube. Tentou e passou.'],
  ['Olhar para o chão até acabar', 'alívio', 1, { hap: -3, e: 'F' }, 'Você olhou para o chão. O beliche de baixo ficou vazio um mês e ninguém quis.']]);
bb('grade0', X => X.pai && X.a <= 16, '📣', '{PAI} na grade', '{PAI} veio ver o jogo e já discutiu com o juiz, com o outro pai e com o vendedor de pipoca. O jogo começa em dez minutos.', [
  ['Fazer um gol e apontar para {PAI}', 'amor', 0.55, { hap: 8, tor: 3, e: 'R' }, '{PAI} parou no meio de uma discussão e ficou sem palavra. Foi a primeira vez.', { hap: 2 }, 'O gol não saiu. Você apontou mesmo assim.'],
  ['Pedir para {PAI} torcer mais baixo', 'vergonha', 1, { hap: 1, e: 'F' }, '{PAI} torceu mais baixo, o que ainda se ouvia do estacionamento.'],
  ['Fingir que não conhece', 'sobrevivência', 0.5, { hap: 3, e: 'A' }, 'Funcionou por onze minutos, até {PAI} gritar o seu nome completo.', { hap: -3 }, '{PAI} percebeu e ficou em silêncio. O silêncio foi pior.']]);
bb('chuteira0', X => X.a <= 16, '👟', 'Chuteira de dois números a mais', 'Sua chuteira era do seu primo. Cabe você, uma meia, outra meia e um pouco de jornal.', [
  ['Jogar de meia grossa e calar', 'raça', 1, { sk: 3, e: 'R' }, 'Você aprendeu a dominar com um sapato de palhaço. Qualquer chuteira, depois daquela, foi fácil.'],
  ['Pedir emprestada a de {A} por um tempo', 'parceria', 1, { hap: 4, sk: 2, e: 'T' }, 'Vocês combinaram: <um joga|uma joga> o primeiro tempo, <o outro|a outra> o segundo. O treinador nunca entendeu a substituição.'],
  ['Decorar com canetinha', 'arte', 1, { hap: 6, tor: 3, e: 'A' }, 'Virou moda. Teve gente de chuteira cara desenhando em cima.']]);
bb('apelido', X => !X.S.nk, '🏷️', 'O nome na camisa', 'O roupeiro da base não decora nome. Ele olhou para você, pensou um pouco e disse "{APE}". O alojamento inteiro riu. Já era.', [
  ['Aceitar: {APE}', 'nome de guerra', 1, { hap: 5, fn: 'nkA', e: 'A' }, 'Está na camisa, na chamada e na boca da torcida. Sua mãe não gostou.'],
  ['Exigir {PRI}, o nome de batismo', 'tradição', 1, { hap: 3, fn: 'nkP', e: 'F' }, 'Você soletrou para o roupeiro. Ele escreveu certo na terceira tentativa.'],
  ['Usar {SOB}, o sobrenome da família', 'respeito', 1, { hap: 4, fn: 'nkS', e: 'T' }, 'Em casa, alguém passou a mão no nome bordado e não falou nada por um tempo.']], { pri: 1 });
bb('olheiro', X => X.a >= 14, '🕵️', 'Tem um olheiro na arquibancada', 'Boné, prancheta e um guarda-chuva sem chuva. {A} jura que é olheiro. Pode ser um senhor com um guarda-chuva.', [
  ['Jogar para ele', 'arte', 0.5, { sk: 3, tor: 4, hap: 4, e: 'A' }, 'Era olheiro. Ele anotou alguma coisa e sublinhou duas vezes.', { mor: -4 }, 'Você deu nove dribles na lateral. Era um senhor com um guarda-chuva.'],
  ['Jogar para o time', 'equipe', 1, { sk: 2, mor: 4, e: 'T' }, 'O time ganhou de três. O senhor do guarda-chuva foi embora no intervalo, e {A} não dormiu.'],
  ['Ir lá perguntar', 'cara de pau', 0.6, { hap: 5, sk: 2, e: 'F' }, 'Era olheiro mesmo. Disse que nunca ninguém tinha perguntado.', { hap: 3 }, 'Era o tio do vendedor de pipoca. Você ganhou uma pipoca.']]);
bb('peixe', X => X.S.pf, '🐟', '<Filho|Filha> de peixe', 'O treinador da base descobriu o seu sobrenome. Agora, a cada erro seu, alguém suspira: "{PFN} não errava essa."', [
  ['Pedir para mudarem de assunto', 'personalidade', 1, { sk: 3, e: 'R' }, 'Você errou a próxima e a seguinte. Na terceira, fez de um jeito que {PFN} nunca fez.'],
  ['Ver todos os jogos antigos de {PFN}', 'estudo', 1, { sk: 4, hap: 3, e: 'F' }, '{PFN} errava essa, sim. Você contou: quatorze vezes. Guardou a informação com carinho.'],
  ['Usar a mesma comemoração', 'herança', 1, { hap: 6, tor: 6, e: 'A' }, 'No primeiro gol você repetiu o gesto. Um senhor na arquibancada precisou se sentar.']], { pri: 1 });
bb('finalsub', X => X.a >= 13 && X.S.pos !== 'gol', '🏆', 'Final da categoria', 'Final do sub-qualquer-coisa, campo de terra, trinta pessoas e dois cachorros. Para você, é a final do mundo. Sobrou um pênalti.', [
  ['Pedir a bola', 'coragem', 0.55, { sk: 4, hap: 9, tor: 6, e: 'R', fn: 'taca' }, 'Você bateu, entrou, e trinta pessoas fizeram o barulho de trinta mil. A medalha é de plástico e está guardada até hoje.', { sk: 2, hap: -6 }, 'Você bateu para fora e chorou no ônibus até a rodoviária. {A} segurou a sua mochila.'],
  ['Deixar para {A}', 'equipe', 0.5, { hap: 6, tor: 2, e: 'T', fn: 'taca' }, '{A} fez e correu para você primeiro.', { hap: -2 }, '{A} errou. Você disse que também erraria, o que era mentira e era amizade.'],
  ['Pedir para bater por último', 'cálculo', 0.6, { sk: 3, hap: 6, e: 'F', fn: 'taca' }, 'Nem precisou bater: já tinham ganho. Você comemorou com a perna descansada.', { hap: -4 }, 'Perderam antes da sua vez. Você ficou parad<o|a>, com a bola na mão.']]);

// peneira: um lance por posição
D.PENEIRA = {
  gol: 'O treinador bate palma: "Quero ver esse gol fechado." Vão chutar em você.',
  zag: 'O treinador soltou o atacante mais rápido em cima de você. Tem que ganhar no corpo ou no tempo.',
  lat: 'O treinador apontou o corredor: ida, volta e cruzamento. Sem reclamar.',
  mei: 'O treinador quer ver o passe. Tem quatro na marcação e um buraco pequeno.',
  ata: 'O treinador colocou cinco bolas na marca do pênalti. Fala menos quem faz mais.'
};

// ---------- segunda vida ----------
const V2 = D.V2 = { tec: [], com: [], esc: [] };
const t2 = (id, i, t, x, o, e) => V2.tec.push(Object.assign({ id, i, t, x, o }, e || {}));
const c2 = (id, i, t, x, o, e) => V2.com.push(Object.assign({ id, i, t, x, o }, e || {}));
const e2 = (id, i, t, x, o, e) => V2.esc.push(Object.assign({ id, i, t, x, o }, e || {}));
// técnico — efeitos: pr prestígio · gr grupo · r resultado (soma na campanha) · e estilo · hap fama kar din
t2('dezt', '🔟', '<O seu|A sua> camisa 10 não passa a bola', 'É talentos<o|a>, é teimos<o|a>, e há onze jogos ninguém recebe um passe. Você conhece essa história do outro lado.', [
  ['Contar a sua história com {D}', 0.7, { gr: 10, r: 8, e: 'T' }, 'Você contou tudo, até o jogo de despedida. No domingo saiu o primeiro passe. Foi torto e foi lindo.', { gr: 2 }, 'Você contou tudo. A resposta foi: "Legal, professor<|a>. Quem é {D}?"'],
  ['Banco', 0.5, { gr: 6, r: 6, e: 'F' }, 'Três jogos no banco e voltou passando até para o gandula.', { gr: -8, r: -6 }, 'O time perdeu os três e o banco virou plateia.'],
  ['Montar o time em volta', 0.6, { r: 10, gr: -4, e: 'A' }, 'Dez correm, resta uma pessoa que decide. Funcionou, e você se sentiu um pouco culpad<o|a>.', { r: -6, gr: -6 }, 'Dez correram. A décima primeira pessoa pediu para sair com dor de cabelo.']]);
t2('intervalo', '🚪', 'Intervalo, dois a zero para eles', 'Você tem doze minutos, uma lousa e vinte e três pessoas olhando para o próprio pé.', [
  ['Gritar', 0.5, { r: 9, gr: -2, e: 'R' }, 'A lousa caiu, o time levantou. Viraram para três a dois e ninguém tocou no assunto.', { r: -5, gr: -6 }, 'Você gritou tanto que o adversário ouviu e agradeceu as informações.'],
  ['Apagar a lousa e sentar no chão', 0.6, { r: 7, gr: 8, e: 'T' }, 'Você perguntou o que eles jantaram na véspera do primeiro teste. Voltaram outros.', { gr: 5, r: -3 }, 'Foi uma conversa linda. Perderam de quatro, mais <unidos|unidas>.'],
  ['Trocar três de uma vez', 0.5, { r: 9, e: 'A' }, 'Os três marcaram. Você ajeitou o casaco como se tivesse planejado.', { r: -7 }, 'Uma das três saiu machucada aos dois minutos. Faltou alguém e sobrou explicação.']]);
t2('presid', '☎️', 'O presidente ligou', 'Ele quer que o sobrinho jogue. O sobrinho chegou de óculos escuros e pediu para não ser marcado.', [
  ['Recusar', 0.55, { pr: 6, gr: 8, r: 2, e: 'R' }, 'O elenco soube antes de você desligar. No treino, correram o dobro.', { pr: 2, r: -8 }, 'O reforço que você pediu "ficou preso na alfândega". O sobrinho virou diretor.'],
  ['Escalar por cinco minutos', 0.6, { r: 3, e: 'F' }, 'Cinco minutos, zero toques, presidente feliz. Política é isso.', { r: -4, gr: -5 }, 'Nesses cinco minutos ele cometeu um pênalti, tirou foto e postou.'],
  ['Pôr o sobrinho para treinar de verdade', 0.35, { r: 9, gr: 5, kar: 3, e: 'T' }, 'Ele chorou uma semana, parou de chorar e virou o melhor lateral da divisão. Ninguém está mais surpreso que ele.', { gr: 2 }, 'Durou uma manhã. Deixou os óculos.']]);
t2('retranca', '🚌', 'Jogo fora, contra um gigante', 'O orçamento deles paga o seu elenco, o seu estádio e a rua do estádio.', [
  ['Estacionar o ônibus', 0.55, { r: 8, e: 'F' }, 'Zero a zero. Um torcedor deles dormiu. Você comemorou como título.', { r: -4 }, 'O ônibus tinha sete janelas.'],
  ['Ir para cima', 0.35, { r: 13, pr: 5, e: 'A' }, 'Três a dois. A sua entrevista foi interrompida por alguém te levantando do chão.', { r: -7 }, 'Seis a um. O um foi muito bonito.'],
  ['Mandar os mais novos', 0.45, { r: 7, gr: 5, pr: 2, e: 'T' }, 'Ninguém avisou <os meninos|as meninas> que era impossível.', { r: -4, gr: 3 }, 'Perderam de três e pediram autógrafo.']]);
t2('ami2', '📇', 'Procura-se auxiliar', '{A} está sem clube, sem agenda e sem rumo. Quer trabalhar com você.', [
  ['Contratar {A}', 0.7, { gr: 8, r: 4, hap: 6, ami: 12, e: 'T' }, '{A} não entende de tática, mas sabe quem brigou com quem. Metade do trabalho era isso.', { gr: 3, r: -3, ami: 6 }, '{A} explicou uma novela inteira na preleção. O time adorou e perdeu.'],
  ['Contratar alguém com diploma', 1, { r: 6, ami: -8, e: 'F' }, 'O auxiliar trouxe quatro computadores. {A} mandou "boa sorte" com ponto final.'],
  ['Trabalhar sem ninguém', 0.4, { pr: 4, r: 4, e: 'R' }, 'Você fez tudo: treino, vídeo, ônibus e café.', { r: -5, hea: -2 }, 'Você fez tudo e dormiu em pé durante um escanteio.']], { cond: X => X.ami });
t2('velho', '🦵', 'Veteran<o|a> em fim de linha', 'Trinta e sete anos, joelho de vidro e o vestiário inteiro na mão. Quer renovar. Você sabe exatamente o que é isso.', [
  ['Renovar por mais um ano', 0.6, { gr: 9, r: 3, kar: 3, e: 'T' }, 'Jogou pouco e falou muito, na hora certa. Fez o gol da última rodada de canela.', { r: -5, gr: 5 }, 'Jogou pouco. O joelho entregou antes da renovação secar.'],
  ['Chamar para a comissão técnica', 1, { gr: 6, r: 2, e: 'F' }, 'Aceitou depois de dois dias sem atender o telefone. Você sabia que seriam dois dias.'],
  ['Dizer a verdade', 1, { pr: 2, gr: -4, r: 5, e: 'R' }, 'Você disse em uma frase, como gostaria de ter ouvido. Ficaram os dois olhando o gramado.']]);
t2('torc', '📢', 'A torcida pediu uma substituição', 'Trinta mil pessoas gritam o nome de alguém que está no seu banco. Você tem certeza de que é uma péssima ideia.', [
  ['Atender a torcida', 0.45, { r: 8, pr: 4, e: 'T' }, 'Entrou e marcou. Trinta mil pessoas vão contar que escalaram o time.', { r: -5 }, 'Entrou e foi expuls<o|a>. As trinta mil pessoas olharam para você.'],
  ['Manter a sua ideia', 0.6, { r: 6, pr: 3, e: 'F' }, 'Dois minutos depois saiu o gol de quem ficou. Você não olhou para a arquibancada. Olhou um pouquinho.', { r: -5, pr: -4 }, 'A sua ideia continuou sendo a sua ideia, cada vez mais só sua.'],
  ['Trocar outra pessoa, só de birra', 0.4, { r: 7, hap: 5, e: 'A' }, 'Ninguém entendeu e deu certo. Seus colegas chamaram de "leitura".', { r: -5 }, 'Ninguém entendeu, nem quem entrou.']]);
t2('jovem', '🐣', 'Dezesseis anos e pés de outro planeta', 'O treinador da base te trouxe alguém que não olha para a bola, porque não precisa. É cedo. Tudo é cedo aos dezesseis.', [
  ['Pôr para jogar domingo', 0.5, { r: 10, pr: 5, e: 'A' }, 'O estádio ficou em pé. Você chorou de óculos escuros, por prevenção.', { r: -3, gr: 2 }, 'Tremeu. Você também tremia aos dezesseis, e disse isso no carro.'],
  ['Esperar mais um ano', 1, { gr: 4, kar: 3, e: 'F' }, 'Ficou <bravo|brava> com você por um ano. Depois mandou um recado que você guarda na carteira.'],
  ['Perguntar da escola primeiro', 1, { kar: 5, gr: 5, r: 2, e: 'T' }, 'Nota quatro em matemática. Combinaram: só treina com o time de cima quando chegar a sete. Chegou em um mês.']]);
t2('coletivat', '🎙️', 'Coletiva', 'Perguntaram se você teme pelo cargo. O presidente disse hoje cedo que você está "prestigiado".', [
  ['Rir', 1, { pr: 4, hap: 3, e: 'A' }, 'Você riu por onze segundos. Virou toque de celular.'],
  ['Falar do trabalho a longo prazo', 1, { r: 2, e: 'F' }, 'Longo prazo, no futebol, é até quarta-feira. Você sabe, eles sabem, e todos anotaram.'],
  ['Assumir tudo sozinh<o|a>', 1, { gr: 9, pr: 1, e: 'T' }, 'O elenco assistiu do ônibus. Ninguém comentou, mas no treino chegaram todos meia hora antes.']]);
t2('chuva', '🌧️', 'O campo virou lagoa', 'O juiz perguntou se dá jogo. O seu time toca a bola no chão. O deles, no céu.', [
  ['Dizer que não dá', 0.5, { r: 6, e: 'F' }, 'Remarcaram para quarta, com sol. Você agradeceu à nuvem na entrevista.', { r: -4, gr: -2 }, 'O juiz jogou a bola para cima. Ela caiu e ficou. "Dá jogo", disse ele.'],
  ['Mandar chutar para a frente', 0.55, { r: 8, gr: 2, e: 'R' }, 'Feio, molhado e um a zero. O gol foi de uma poça.', { r: -5 }, 'Vocês chutaram para a frente. O vento chutou de volta.'],
  ['Treinar toque na poça', 0.35, { r: 12, pr: 3, e: 'A' }, 'Tocaram por cima da água, de cavadinha em cavadinha. Um jornalista chamou de escola.', { r: -7 }, 'A bola parou na água sete vezes. Na oitava, parou no gol. No seu.']]);
t2('greve', '💸', 'Salário atrasado', 'Dois meses sem pagar. O elenco sentou no gramado e o presidente mandou bombons.', [
  ['Sentar junto', 0.7, { gr: 14, r: 5, kar: 4, e: 'T' }, 'Você sentou no meio. Na sexta o dinheiro caiu, e o grupo joga por você até hoje.', { gr: 10, pr: -5 }, 'Pagaram o elenco e esqueceram você. O grupo fez uma vaquinha, com cartão.'],
  ['Negociar por eles', 0.6, { gr: 9, r: 4, pr: 3, e: 'F' }, 'Você saiu da sala com metade, uma data e um bombom. Levou os três para o vestiário.', { gr: -3, r: -3 }, 'Você saiu da sala com os bombons.'],
  ['Pedir foco no jogo', 0.4, { r: 6, e: 'R' }, 'Ganharam de raiva. Ninguém te contou de quem era a raiva.', { gr: -11, r: -5 }, 'Jogaram com foco. O foco era o boleto.']]);
t2('esquema', '📐', 'Três zagueiros', 'O auxiliar trouxe um esquema novo num guardanapo. Tem doze jogadores no guardanapo.', [
  ['Usar no domingo', 0.4, { r: 13, pr: 4, e: 'A' }, 'O adversário passou o jogo contando. Um site de tática te dedicou nove parágrafos.', { r: -7 }, 'Quem passou o jogo contando foi o seu time.'],
  ['Testar a semana inteira antes', 0.65, { r: 7, gr: 2, e: 'F' }, 'Na quinta encaixou. No domingo ninguém atravessou a sua área sem pedir licença.', { r: -3 }, 'Na quinta encaixou. No domingo o adversário não tinha visto o treino.'],
  ['Jogar o guardanapo fora', 1, { gr: 4, r: 2, e: 'T' }, 'Você manteve o time que eles conhecem. O auxiliar guardou o guardanapo e o rancor.']]);
t2('vazou', '📱', 'A escalação vazou', 'O time saiu no Bobogram duas horas antes do jogo, com foto da sua lousa e um pedaço do seu dedo.', [
  ['Trocar tudo em dez minutos', 0.45, { r: 10, pr: 3, e: 'A' }, 'O outro treinador montou o time contra um fantasma. Dois a zero.', { r: -6, gr: -3 }, 'Metade do time soube da troca pelo Bobogram também.'],
  ['Manter e descobrir quem foi', 0.6, { r: 4, gr: 5, e: 'F' }, 'Foi o rapaz da lavanderia, orgulhoso do serviço dele no uniforme. Você riu e escondeu a lousa.', { gr: -8 }, 'Você desconfiou de todo mundo. Tinha sido você, na foto de bom-dia.'],
  ['Vazar uma falsa na semana seguinte', 0.55, { r: 9, hap: 4, e: 'R' }, 'Você escalou o cozinheiro na ponta esquerda. Eles puseram duas pessoas para marcar.', { r: -3 }, 'Ninguém caiu, e o cozinheiro se animou.']]);
t2('excasa', '🏟️', 'Do outro lado, {EXC}', 'Domingo é contra {EXC}. A arquibancada que cantava para você agora canta contra o seu time. Alguns se confundem.', [
  ['Cumprimentar todo mundo antes', 1, { pr: 4, hap: 6, gr: 1, e: 'T' }, 'Você demorou vinte minutos para chegar ao banco. O jogo começou sem você e ninguém achou estranho.'],
  ['Preparar como se fosse final', 0.5, { r: 10, pr: 3, e: 'R' }, 'Você conhece cada buraco daquele gramado, e mandou jogar neles.', { r: -5, hap: -3 }, 'Você conhecia o gramado. Reformaram.'],
  ['Mandar o auxiliar no seu lugar', 0.6, { r: 4, e: 'F' }, 'Você viu do ônibus, pelo rádio, e gritou com o rádio.', { r: -4, gr: -3 }, 'O auxiliar pôs o guardanapo em prática.']], { cond: X => !!X.v.EXC });
t2('sono', '🌙', 'Três da manhã', 'Você acordou com uma ideia para a bola parada. Na cozinha, os ímãs da geladeira já são onze contra onze.', [
  ['Anotar e voltar a dormir', 0.6, { r: 6, hea: 1, e: 'F' }, 'De manhã a ideia ainda era boa. Rendeu três gols de escanteio.', { r: 0 }, 'De manhã, a anotação dizia "pombo, segunda trave".'],
  ['Ligar para o auxiliar', 0.5, { r: 8, gr: -1, e: 'R' }, 'Ele atendeu no primeiro toque. Também estava com os ímãs.', { gr: -5 }, 'Quem atendeu foi a sogra do auxiliar. Ela tinha uma ideia melhor.'],
  ['Pedir opinião em casa', 1, { hap: 7, r: 2, e: 'T' }, 'Mexeram em dois ímãs, sem entender de futebol. Ficou melhor, e você não contou para ninguém.']]);

// comentarista — efeitos: au audiência · hap fama kar · e estilo
c2('perna', '🎙️', 'Lance polêmico', 'O juiz marcou, desmarcou e marcou de novo. O narrador passou a palavra para você: "E aí?"', [
  ['"Foi pênalti. Eu cavei uns vinte iguais."', 1, { au: 7, kar: -1, e: 'A' }, 'O estúdio parou. No dia seguinte, três ex-goleiros pediram direito de resposta.'],
  ['"No meu tempo isso era carinho."', 1, { au: 5, e: 'R' }, 'A frase saiu numa caneca. A caneca vende mais que o seu livro.'],
  ['Explicar a regra inteira', 1, { au: -3, pr: 3, e: 'F' }, 'Foram seis minutos sobre a regra. Um árbitro aposentado te mandou flores.']]);
c2('amigoerro', '🫣', '{A} errou feio, ao vivo', '{A} agora é da comissão de um clube e fez uma escalação que nem {A} entendeu. O narrador quer a sua opinião.', [
  ['Dizer o que pensa', 0.5, { au: 9, ami: -4, e: 'R' }, 'Você foi dur<o|a> e just<o|a>. {A} ligou à noite: "Você tem razão, mas precisava falar do meu cabelo?"', { au: 8, ami: -18 }, 'Você se empolgou. {A} assistiu com os filhos.'],
  ['Defender {A}', 1, { au: -3, ami: 10, e: 'T' }, 'Você achou três méritos onde havia um. {A} mandou um queijo.'],
  ['Mudar de assunto para o gramado', 1, { au: 2, e: 'F' }, 'O gramado levou a culpa por tudo, como sempre. Ele não tem assessoria.']], { cond: X => X.ami });
c2('microf', '🔴', 'O microfone estava aberto', 'Você achou que era intervalo e disse o que realmente achava do jogo, do narrador e do sanduíche.', [
  ['Pedir desculpa ao sanduíche', 1, { au: 10, hap: 4, e: 'A' }, 'O país inteiro riu. A padaria batizou o sanduíche com o seu nome e melhorou a receita.'],
  ['Assumir cada palavra', 0.6, { au: 9, e: 'R' }, 'O narrador respondeu no ar, vocês discutiram, e a audiência dobrou. São amigos até hoje, por contrato.', { au: -4, hap: -3 }, 'Duas semanas de gancho. O narrador assinou o memorando com a caneta que você deu.'],
  ['Dizer que era outra pessoa', 0.3, { au: 6, hap: 3, e: 'F' }, 'Um humorista assumiu a autoria e fez carreira em cima. Você agradece todo Natal.', { au: -5 }, 'Só tinha você no estúdio.']]);
c2('bordao', '🗯️', 'Falta um bordão', 'O diretor quer que você tenha um bordão. "Uma coisa curta, que o povo repita em churrasco."', [
  ['"Aí tem que ter chuteira!"', 1, { au: 8, fn: 'bor1', e: 'R' }, 'Ninguém sabe o que significa. Já ouviram numa audiência judicial.'],
  ['"Isso minha avó domina de costas."', 1, { au: 8, fn: 'bor2', e: 'A' }, 'Sua avó virou padrão de medida do futebol nacional.'],
  ['"Calma. Calma. Agora pode."', 1, { au: 7, fn: 'bor3', e: 'F' }, 'Usam em sala de parto, em baliza e em pênalti.']], { cond: X => !X.v.bor, pri: 1 });
c2('dezcom', '🔟', '{D} na cadeira ao lado', 'A emissora contratou {D}. No primeiro programa, {D} falou por quarenta minutos e não te passou a palavra nenhuma vez.', [
  ['Levantar o braço', 1, { au: 11, dez: 12, e: 'T' }, 'Você levantou o braço e ficou. O estúdio entendeu, a internet entendeu e, no fim, {D} também. "Fala, vai."'],
  ['Interromper', 0.6, { au: 7, e: 'R' }, 'Foi a melhor discussão da TV aberta em anos. Durou três blocos e uma propaganda de colchão.', { au: 3, dez: -6 }, '{D} falou por cima. O microfone de {D} é melhor.'],
  ['Pedir um cronômetro no ar', 1, { au: 9, hap: 3, e: 'A' }, 'O cronômetro virou quadro fixo. Tem patrocinador e fila de relógio querendo entrar.']], { cond: X => X.S.dez && X.S.dez.c });
c2('convoc', '📋', 'Sua seleção ideal', 'O programa pediu os seus onze de todos os tempos. Tem uma vaga na sua posição.', [
  ['Se escalar', 0.6, { au: 8, hap: 5, e: 'A' }, 'Você se escalou e pôs a braçadeira. O público achou justo, com ressalvas.', { au: 5 }, 'Você se escalou. Uma enquete te colocou na lateral do ônibus.'],
  ['Escalar {A}', 1, { au: 2, ami: 12, kar: 2, e: 'T' }, '{A} ligou chorando, depois ligou para corrigir a posição.'],
  ['Escalar Seu Nonato, o roupeiro', 1, { au: 6, kar: 4, hap: 4, e: 'F' }, 'Você explicou por quê em dois minutos. Foi o momento mais visto do ano, e o mais quieto.']]);
c2('estagi', '☕', 'O estagiário sabe mais que você', 'O estagiário das estatísticas te corrigiu no ar. Educadamente, com três casas decimais.', [
  ['Pôr o estagiário ao seu lado', 1, { au: 7, kar: 3, e: 'T' }, 'Hoje ele tem programa próprio e te chama de "mestre", com três casas decimais.'],
  ['Dizer que futebol se sente', 1, { au: 5, e: 'R' }, 'A tia de todo mundo concordou. As tias decidem a audiência.'],
  ['Aprender a mexer na planilha', 0.6, { au: 4, int: 2, e: 'F' }, 'Você descobriu que errava mais do que lembrava e contou isso no ar. Gostaram.', { au: -1 }, 'Você apagou a planilha do canal. Inteira.']]);
c2('chuvacom', '☔', 'O jogo não volta', 'Caiu uma tempestade e o jogo parou. São cinquenta minutos ao vivo para encher, e o narrador foi ao banheiro.', [
  ['Contar histórias de vestiário', 1, { au: 9, hap: 5, e: 'T' }, 'Você contou a do ônibus, a do cone e a da pizza. Quando o jogo voltou, reclamaram.'],
  ['Narrar a chuva', 0.6, { au: 10, e: 'A' }, 'Você narrou uma poça contra a outra. A da esquerda ganhou, e tem gente que até hoje torce para ela.', { au: -3 }, 'A chuva deu dois a dois com você.'],
  ['Mostrar a tabela inteira', 1, { au: -4, int: 1, e: 'F' }, 'Você leu a classificação até o vigésimo colocado. O vigésimo mandou um abraço.']]);
c2('juizam', '🟨', 'O juiz sentou à mesa', 'O convidado de hoje é o árbitro que te expulsou numa quarta-feira de chuva. Ele trouxe a súmula.', [
  ['Pedir para ler em voz alta', 1, { au: 9, hap: 4, e: 'A' }, 'A súmula dizia o que você disse. A emissora pôs um apito em cima de nove palavras.'],
  ['Pedir desculpa', 1, { au: 5, kar: 4, e: 'T' }, 'Ele guardou a súmula no bolso e admitiu que não tinha sido falta. Os dois precisaram de água.'],
  ['Dizer que não foi falta', 0.5, { au: 8, e: 'R' }, 'Passaram o lance onze vezes. Na décima segunda, ele baixou a cabeça.', { au: 6, hap: -2 }, 'Passaram o lance onze vezes. Foi muita falta.']]);
c2('idolo', '🎤', 'Alguém que está começando', 'Você chamou de "fraca" a estreia de alguém de dezessete anos. Hoje chegou uma carta da família, sem xingamento nenhum.', [
  ['Ler a carta no ar', 1, { au: 8, kar: 6, e: 'T' }, 'Você leu até o fim e contou da sua própria estreia. O estúdio ficou quieto, e o telefone tocou a noite inteira.'],
  ['Responder à mão', 1, { kar: 7, hap: 3, e: 'F' }, 'Três páginas. Anos depois, a carta apareceu emoldurada no fundo de uma entrevista.'],
  ['Manter a crítica e explicar', 0.6, { au: 5, e: 'R' }, 'Você mostrou onde melhorar, com seta e tudo. Na rodada seguinte, melhorou.', { au: 2, kar: -3 }, 'Você explicou por nove minutos. Era uma pessoa de dezessete anos assistindo com a mãe.']]);

// escolinha — efeitos: al alunos · nm nome (reputação) · jo joia · hap kar
e2('grito', '📢', 'O pai da grade', 'Um pai grita da grade instruções para o filho de oito anos, para o juiz e para o céu. O menino joga olhando para o pai.', [
  ['Dar uma cadeira e um apito sem bolinha', 1, { nm: 5, hap: 4, e: 'A' }, 'Ele soprou a manhã inteira. O filho fez dois gols e olhou para a bola nas duas vezes.'],
  ['Convidar o pai para jogar no fim', 1, { nm: 6, kar: 2, e: 'T' }, 'Ele durou quatro minutos. Pediu água, pediu desculpa e nunca mais gritou "corre".'],
  ['Pedir que saia', 0.6, { nm: 3, e: 'R' }, 'Ele saiu. Os outros pais aplaudiram baixinho, com a mão na bolsa.', { al: -6, nm: -2 }, 'Ele saiu e levou seis crianças no carro.']]);
e2('meia', '🧦', 'Quem não tem chuteira', 'Uma criança chega sempre de chinelo e diz que prefere. Joga descalça e olha a chuteira dos outros quando acha que ninguém está vendo.', [
  ['Deixar uma caixa de chuteiras "perdidas"', 1, { kar: 5, nm: 4, hap: 6, din: -900, e: 'F' }, 'A caixa fica na entrada, sem placa. Todo mundo sabe e ninguém comenta.'],
  ['Fazer o treino de sexta descalço para todos', 1, { kar: 4, nm: 5, hap: 5, e: 'T' }, 'Virou a aula mais disputada da semana. A criança do chinelo ganha de todo mundo.'],
  ['Dar a sua chuteira antiga', 1, { kar: 5, hap: 7, e: 'R' }, 'Ficou grande. A criança encheu de jornal e você precisou olhar para o outro lado um pouco.']]);
e2('joia1', '💎', 'Essa criança é diferente', '{J} tem {JI} anos e faz com a bola uma coisa que você levou dez anos para aprender. Fez três vezes, distraíd{J:o|a}.', [
  ['Ensinar com calma', 1, { jo: 10, kar: 2, e: 'F' }, 'Você ensinou a errar primeiro. {J} errou pouco, por falta de prática.'],
  ['Deixar brincar', 1, { jo: 7, hap: 5, e: 'A' }, 'Você não corrigiu nada. Só pediu para {J} mostrar de novo.'],
  ['Ligar para um clube grande já', 0.4, { jo: 14, nm: 5, e: 'R' }, 'Vieram ver, gostaram e concordaram em esperar. {J} fica com você mais uns anos.', { jo: -8, kar: -2 }, 'Vieram quatro adultos com pranchetas. {J} travou e passou um mês sem querer treinar.']], { joia: 1 });
e2('joia2', '🕴️', 'O sobrinho do Dr. Gomides', 'Terno bege, onze páginas e uma chuteira nova. O sobrinho do Dr. Gomides quer {J}, e a família de {J} precisa do dinheiro.', [
  ['Ler a página nove em voz alta', 1, { jo: 8, kar: 5, nm: 4, e: 'F' }, 'Você conhecia a página nove. A família ouviu até o fim. O terno bege foi embora sem café.'],
  ['Pagar as contas da família até o fim do ano', 1, { jo: 12, kar: 6, din: -14000, e: 'T' }, 'Ninguém assinou nada. {J} só soube muito tempo depois e te mandou uma camisa com o recibo pregado.'],
  ['Deixar a família decidir', 0.5, { jo: 5, e: 'A' }, 'A mãe de {J} mediu o terno de cima a baixo e disse não. Não precisou de você.', { jo: -14 }, 'Assinaram. {J} foi jogar longe, cedo demais, com uma chuteira ótima.']], { joia: 1, cond: X => X.v.jv && X.v.jo && X.v.jo.a >= 13 });
e2('joia3', '🌙', '{J} quer parar', '{J} apareceu à noite, sem avisar. Disse que não aguenta mais todo mundo falando do futuro. Tem {JI} anos.', [
  ['Contar do seu pior jogo', 1, { jo: 12, hap: 4, e: 'T' }, 'Você contou com detalhes, inclusive o ônibus. {J} riu no fim. Apareceu no treino de terça.'],
  ['Dizer que pode parar', 1, { jo: 10, kar: 4, e: 'F' }, '{J} parou por três semanas, dormiu muito e voltou por conta própria. Era isso que faltava: poder.'],
  ['Pegar uma bola e ir para o campo no escuro', 1, { jo: 11, hap: 7, e: 'A' }, 'Vocês jogaram até o vigia apagar a lanterna. Não falaram de futuro nenhuma vez.']], { joia: 1, cond: X => X.v.jv && X.v.jo && X.v.jo.a >= 14 });
e2('campeon', '🏅', 'Torneio de bairro', 'A final é contra a escolinha rica, a que tem ar-condicionado no banco. Os seus vieram de carona, em pé, cantando.', [
  ['Pôr todo mundo para jogar', 0.4, { nm: 9, kar: 4, hap: 8, e: 'T' }, 'Entraram os vinte e dois, e ganharam. Até quem estava com o cadarço amarrado no do outro.', { nm: 4, kar: 4, hap: 5 }, 'Perderam de dois e não perceberam. Estavam ocupados comendo bolo.'],
  ['Escalar os melhores', 0.65, { nm: 8, al: 6, e: 'F' }, 'Taça na estante, fila na matrícula e três crianças que não falaram com você na volta.', { nm: -2, hap: -3 }, 'Perderam. E você ainda precisou explicar para quem não entrou.'],
  ['Trocar o time no intervalo com o deles', 1, { hap: 8, nm: 5, kar: 3, e: 'A' }, 'Misturou tudo. Ninguém soube quem ganhou e o ar-condicionado ficou ligado para todos.']]);
e2('conta', '🧾', 'O aluguel do campo subiu', 'O dono do terreno recebeu proposta de um estacionamento. Dá para sentir no jeito como ele pisa na grama.', [
  ['Leiloar camisas da sua carreira', 0.75, { nm: 6, kar: 2, hap: -1, e: 'R' }, 'A que você usou no gol mais bonito foi arrematada por um vizinho, que devolveu na semana seguinte.', { nm: 1 }, 'O maior lance foi de uma lavanderia.'],
  ['Subir a mensalidade só de quem pode', 1, { al: -3, nm: 3, e: 'F' }, 'Três famílias reclamaram. Uma quarta perguntou se podia pagar por duas.'],
  ['Fazer um jogo beneficente com os velhos amigos', 0.7, { nm: 9, hap: 8, kar: 3, e: 'T' }, 'Juntaram trinta e dois joelhos ruins. O estádio do bairro lotou e o campo ficou.', { nm: 3, hap: 5 }, 'Choveu. Jogaram do mesmo jeito, para onze pessoas e um guarda-chuva sem dono.']]);
e2('menina', '⚽', 'Turma mista', 'Uma avó perguntou se a neta pode treinar com os meninos. A neta já estava em campo, ganhando.', [
  ['"Ela já treina"', 1, { al: 9, nm: 6, kar: 4, hap: 5, e: 'T' }, 'Na semana seguinte vieram nove. Na outra, faltou bola.'],
  ['Abrir uma turma só para elas', 1, { al: 12, nm: 5, din: -4000, e: 'F' }, 'A turma encheu em dois dias e já pediu amistoso contra a de cima.'],
  ['Pedir para ela dar a aula de drible', 1, { nm: 5, hap: 8, al: 5, e: 'A' }, 'Ela tem nove anos e não tem pena de ninguém. Os meninos melhoraram muito, de medo.']]);
e2('joia4', '📏', '{J} cresceu quinze centímetros', '{J} cresceu tudo de uma vez e agora tropeça na própria perna. Tem {JI} anos e pediu desculpa para a bola.', [
  ['Treinar equilíbrio com cabo de vassoura', 1, { jo: 9, e: 'A' }, 'Foram dois meses de vassoura. {J} voltou a driblar, e agora de cima.'],
  ['Mudar {J:o|a} de posição por um tempo', 0.6, { jo: 13, e: 'F' }, 'Na zaga, {J} aprendeu a ver o jogo inteiro. Voltou para a frente sabendo o que o outro lado pensa.', { jo: -3 }, '{J} odiou cada minuto e contou os minutos.'],
  ['Mostrar uma foto sua aos catorze', 1, { jo: 6, hap: 6, e: 'T' }, '{J} olhou a foto, olhou para você e ficou muito mais tranquil{J:o|a}. Rápido até demais.']], { joia: 1, cond: X => X.v.jv && X.v.jo && X.v.jo.a >= 12 && X.v.jo.a <= 15 });
e2('goleirinho', '🧤', 'Ninguém quer ir para o gol', 'São dezoito crianças e dezoito atacantes. O gol está vazio, com um cone fazendo o serviço, e o cone está indo bem.', [
  ['Ir você para o gol', 1, { hap: 8, nm: 3, e: 'R' }, 'Levou onze. Na saída, três crianças pediram para tentar, por pena.'],
  ['Rodízio com apito', 1, { al: 3, nm: 3, e: 'F' }, 'Todo mundo passou pelo gol. Uma criança se recusou a sair e hoje dorme de luva.'],
  ['Dar um nome ao cone', 1, { hap: 7, nm: 5, e: 'A' }, 'O cone se chama Everaldo, tem camisa e já foi pedido em autógrafo.']]);
e2('chuteiranova', '🎽', 'O uniforme chegou errado', 'Encomendaram quarenta camisas. Vieram quarenta aventais, com número nas costas.', [
  ['Jogar de avental', 1, { nm: 9, hap: 7, e: 'A' }, 'O adversário riu até o terceiro gol. Agora tem lista de espera para comprar o avental.'],
  ['Brigar com a confecção', 0.6, { nm: 2, e: 'R' }, 'Trocaram, pediram desculpa e mandaram um pano de prato para cada criança.', { hap: -3 }, 'A confecção mudou de nome e de cidade. Os aventais ficaram.'],
  ['Pedir ajuda às famílias', 1, { nm: 5, kar: 3, al: 2, e: 'T' }, 'Quarenta camisas costuradas em quarenta casas. Nenhuma é igual, e ninguém troca a sua.']]);
e2('exaluno', '🚕', 'Alguém buzinou', 'Um carro parou no portão. Desceu uma pessoa adulta, de uniforme de trabalho, que treinou aqui e nunca virou jogador<|a>. Veio só ver o campo.', [
  ['Jogar uma partida', 1, { hap: 10, nm: 3, e: 'T' }, 'Jogou de sapato, perdeu e saiu com lama até o cotovelo. Volta toda quinta desde então.'],
  ['Mostrar a foto da turma', 1, { hap: 8, kar: 2, e: 'F' }, 'Vocês acharam todo mundo na foto. Tinha enfermeira, padeiro, professora e um que ninguém sabe.'],
  ['Oferecer o apito', 0.7, { al: 6, nm: 5, hap: 5, e: 'R' }, 'Virou seu auxiliar. Tem mais paciência que você, e os pais já notaram.', { hap: 5 }, 'Agradeceu, não podia. Deixou uma caixa de bola nova no porta-malas do seu carro.']]);
e2('chuvesc', '🌧️', 'Choveu no dia do treino', 'Caiu o mundo. O campo virou lagoa, os pais ligaram para saber e as crianças estão no portão, torcendo.', [
  ['Liberar a lama', 1, { hap: 10, nm: 5, al: 3, e: 'A' }, 'Ninguém aprendeu nada de futebol. Falam daquele dia até hoje, e as máquinas de lavar também.'],
  ['Aula de regra, debaixo do telhado', 1, { nm: 2, e: 'F' }, 'Você explicou o impedimento com copos. Uma avó entendeu primeiro e agora explica para o bairro.'],
  ['Cancelar', 1, { hea: 1, hap: -2, e: 'R' }, 'Você cancelou. Quando passou de carro, estavam jogando sem você.']]);
e2('gritaesc', '🤫', 'Perderam de nove', 'Nove a zero. No caminho para o vestiário ninguém fala, e o menor de todos arrasta a bola pela rede.', [
  ['Comprar pastel para todos', 1, { hap: 7, nm: 2, din: -300, e: 'T' }, 'No segundo pastel, alguém disse que o oitavo gol tinha sido bonito. Aí riram.'],
  ['Marcar revanche', 0.45, { nm: 9, hap: 8, e: 'R' }, 'Três meses depois, dois a um. O menor de todos fez o segundo e correu para o lado errado.', { nm: 1, hap: 3 }, 'Na revanche foi seis a zero. Comemoraram os três que faltaram.'],
  ['Contar de quando você levou de nove', 1, { hap: 6, nm: 3, e: 'F' }, 'Você nunca levou de nove. Eles precisavam saber que dava para sobreviver.']]);

// ---------- frases ----------
// ex-craque na rua
D.EXCRAQUE = ['Um motorista de aplicativo te reconheceu pelo joelho. Não cobrou a corrida, mas cobrou aquele pênalti.', 'No mercado, um senhor te abraçou e chorou um pouco. Ele te confundiu com outra pessoa, e você deixou.', 'Uma criança pediu autógrafo para o avô. O avô fingiu que não era nada, atrás de uma coluna.', 'Reprisaram um jogo seu de madrugada. Você assistiu inteiro, e no fim ainda ficou com esperança.', 'Você jogou a pelada de domingo com a turma. Durou onze minutos e rendeu três dias de gelo.', 'O joelho avisou da chuva com seis horas de antecedência. A vizinhança já confia mais nele que no aplicativo.', 'Acharam uma camisa sua num brechó por vinte reais. Você comprou, para não ficar feio.', 'Um taxista te contou o seu próprio gol, errado do começo ao fim. A versão dele era melhor.'];
// temporada simulada: {pos} já entra no fim, montado pelo motor
D.TEMP = {
  otimo: ['Ano grande {nc}: {num}. Em dia de jogo, o padeiro já embrulhava o pão cantando o seu nome.', 'Temporada de gente grande {nc}: {num}. Até a torcida rival decorou a sua cara, para xingar direito.', 'Você sobrou {nc}: {num}. {T} disse na TV que foi {T:ele|ela} quem ensinou.', '{Oc} andou, e você andou na frente: {num}. O cartaz da padaria trocou o seu nome para maiúsculas.', 'Foi o ano em que pediram foto até no dentista: {num} pel{oc}.', 'Você acabou com o campeonato {nc}: {num}. Um menino da rua cortou o cabelo igual ao seu, e a mãe dele quer conversar.', 'Ano de encher álbum {nc}: {num}. A sua figurinha vale três das outras no recreio.', 'Todo domingo teve o seu nome no rádio {nc}: {num}. O locutor já respira no meio dele.', 'Você jogou demais {nc}: {num}. O marcador do rival pediu a sua camisa, e depois pediu férias.', 'Temporada enorme {nc}: {num}. {T} parou de dar instrução e passou a só apontar para você.', 'Ano de dar entrevista de banho tomado {nc}: {num}. O repórter já chega sabendo a resposta.', 'Você carregou {oc} o ano inteiro: {num}. Quem reclamou foi a coluna, em novembro.', 'Que ano {nc}: {num}. Batizaram um sanduíche com o seu nome, e o sanduíche vende.', 'Temporada de rua cheia {nc}: {num}. O moço da banca guarda um jornal para você sem ninguém pedir.', 'Deu tudo certo {nc}, inclusive o que você errou: {num}.'],
  bom: ['Temporada firme {nc}: {num}. Ninguém fez poema, mas ninguém reclamou.', 'Ano honesto {nc}: {num}. {T} te chamou de "peça", e era elogio.', 'Você cumpriu tabela com capricho {nc}: {num}.', '{Oc} fez a parte dele e você a sua: {num}.', 'Mais um ano de estrada {nc}, com onze quentinhas de rodoviária: {num}.', 'Temporada boa de contar {nc}: {num}. O bairro contou por você.', 'Ano correto {nc}: {num}. O jornal te deu seis e meio e você guardou o recorte.', 'Você entregou o combinado {nc}: {num}. {T} balançou a cabeça para o lado certo.', 'Temporada limpa {nc}: {num}. Teve um gol anulado que a sua família ainda discute.', 'Você fez o seu {nc}: {num}. O comentarista te elogiou e trocou o seu nome pelo de {A}.', 'Ano sem susto {nc}: {num}. {T} decorou a escalação e você está nela.', 'Temporada de nota sete {nc}: {num}. A nota oito ficou para quem tem empresário melhor.', 'Você jogou direito {nc}: {num}. Na rua, um senhor te parou, apertou a sua mão e seguiu sem falar nada.', 'Ano de regularidade {nc}: {num}. É o que se diz de quem trabalha e não vira capa.'],
  morno: ['Temporada morna {nc}: {num}. O jornal escreveu seu nome uma vez, com um erro.', 'Ano de banco e meio de semana {nc}: {num}.', '{Oc} não foi longe e você foi junto: {num}.', 'Temporada de altos e baixos {nc}, com destaque para os baixos: {num}.', 'O ano {nc} passou sem deixar bilhete: {num}.', 'Você esquentou o banco {nc} até ele pegar o seu formato: {num}.', 'Temporada de meio-termo {nc}: {num}. O álbum te colou na página errada.', 'Nem frio nem quente {nc}: {num}. O café do clube teve um ano parecido.', 'Ano de empate {nc}: {num}. Até a sua entrevista terminou em zero a zero.', 'Você jogou, saiu, entrou e jogou {nc}: {num}. {T} passou o ano com a mão no queixo.', 'Temporada que ninguém vai reprisar {nc}: {num}. Nem para reclamar.', 'Faltou pouco {nc}, várias vezes: {num}.'],
  taca: ['Ano torto {nc}: {num}. Na foto da taça, você está na ponta, segurando uma alça.', 'O time resolveu por você {nc}: {num}. Você agradeceu um por um, por ordem de armário.', 'Você jogou pouco e errado {nc}: {num}. A medalha veio do mesmo tamanho da dos outros.', 'Ano fraco {nc}: {num}. No desfile, você foi na parte de baixo do caminhão.'],
  ruim: ['Ano para esquecer {nc}: {num}. A torcida não esqueceu.', 'Temporada torta {nc}: {num}. Você tropeçou até na festa de fim de ano.', 'Deu tudo errado {nc}: {num}. O placar eletrônico quebrou em sinal de respeito.', 'Você passou o ano pedindo desculpa {nc}: {num}.', 'Ano de olhar para o chão {nc}: {num}. O chão também não ajudou.', 'Ano de trave {nc}: {num}. Em duas partidas, elegeram a trave a melhor em campo.', 'Nada encaixou {nc}: {num}. No mercado, a moça do caixa disse "ano que vem melhora" sem você perguntar.', 'Ano comprido {nc}: {num}. {T} te chamou para conversar três vezes, e a terceira foi de pé.', 'Você errou até o que treinou {nc}: {num}. Pelo menos treinou.', 'Temporada de chinelo trocado {nc}: {num}. O bairro mudou de assunto quando você chegou.']
};
// só para quem joga no gol
D.TEMPG = {
  otimo: ['Ano de porta trancada {nc}: {num}. Pediram a sua luva para pôr na parede de um bar.', 'Você fechou o gol {nc}: {num}. Um atacante do campeonato admitiu que já chuta pensando no rebote.', '{num} {nc}. A torcida canta o seu nome antes do escanteio dos outros.'],
  bom: ['Você deu conta da pequena área {nc}: {num}. Da grande, a zaga cuidou quase sempre.', 'Temporada segura {nc}: {num}. A luva durou o ano todo, e isso o roupeiro elogiou.'],
  morno: ['Ano de defesa bonita em jogo perdido {nc}: {num}.', 'Você pegou as difíceis e deixou duas fáceis {nc}: {num}. Só falam das duas.'],
  ruim: ['O gol pareceu maior este ano {nc}: {num}. Você pediu para medir, e mediram.', 'Ano de buscar a bola no fundo da rede {nc}: {num}. O gandula já ia na sua frente.']
};
D.DEZC = ['No vestiário, {D} já estava com a 10, o chuveiro bom e a mesma cara.', 'Quem abriu a porta do vestiário foi {D}, com a 10 e uma toalha que era do clube anterior.', '{D} chegou uma semana antes e contou a todo mundo como é jogar com você. Contou do jeito que quis.', 'No sorteio dos armários, o seu ficou do lado do de {D}. Ninguém sorteou nada: {D} pediu.', 'A 10 é de {D}, outra vez. Você já nem pergunta o número, pergunta onde fica o café.', '{D} assinou dois dias depois e disse à imprensa que estava com saudade do seu passe. Do seu passe.'];
D.FIM = {
  o: ['Temporada para guardar.', 'Que ano! O roupeiro pediu para tirar foto com você.', 'Ano de recorte de jornal. A geladeira de casa já não tem espaço.', 'Terminou lá em cima. O telefone do empresário descarregou duas vezes.', 'Você foi de férias com a torcida pedindo para não ir.', 'Ano enorme. Até o juiz se despediu pelo nome.', 'Fim de ano com fila de criança na porta do treino.'],
  b: ['Temporada honesta.', 'Fechou o ano no lucro, sem troco.', 'Deu para o gasto, e sobrou um pouco.', 'Ano bem jogado. As férias estão pagas.', 'Você entregou o combinado e devolveu a chave do armário.'],
  r: ['Uma temporada para o fundo da gaveta.', 'Acabou. O melhor lance do ano foi o apito final.', 'Ano ruim. O mascote também não te olhou nos olhos.', 'Fim. Você saiu pela porta do estacionamento.']
};
D.COPATX = {
  um: ['Leram vinte e seis nomes, e um deles era o seu.', 'O seu nome saiu na lista logo depois de uma tosse do técnico. Em casa, voltaram o vídeo três vezes para ter certeza.', 'A lista da Copa tem vinte e seis nomes. Você achou o seu no meio e contou de novo, a partir dele.'],
  dois: ['É a sua segunda chance com esse uniforme: na outra Copa que você jogou, acabou [F].', 'O roupeiro da seleção te devolveu um pé de meia da outra Copa, aquela que acabou [F]. Estava lavado.', 'Você já sabe onde fica o café da concentração. Na outra Copa, deu para ir até o fim da fila: acabou [F].'],
  vet: ['Os mais novos do grupo perguntam como foi a outra Copa. Você conta tudo e para quando chega na parte em que acabou [F].', 'Na foto oficial, mandaram você sentar. É por respeito, disseram. Na outra Copa acabou [F], e você estava em pé.', 'Metade do time ainda estava na escola na sua primeira Copa. Um deles trouxe a sua figurinha para você assinar.'],
  cam: ['Você tem uma taça dessas e voltou para buscar outra. A mala veio com espaço.', 'No sorteio, apresentaram você como quem já ganhou. Os adversários também ouviram.', 'Todo mundo quer saber qual é a sensação de ganhar. Você responde que passa em quatro anos, e está aqui por isso.']
};
D.BASEANO = ['Mais um ano na base {dc}: treino, escola, treino e arroz com arroz.', 'Na base {dc}, você já reconhece cada buraco do campo pelo nome.', 'O ano na base {dc} rendeu dois dedos de altura e uma cicatriz com história.', 'Outro ano na base {dc}. O roupeiro já separa a sua meia sem perguntar.', 'Você passou o ano na base {dc}, entre a lateral do campo e a prova de ciências.'];
D.SAI = {
  amor: 'Quando você saiu, teve faixa, choro e uma senhora que te entregou um pote de doce. Hoje aplaudem.',
  grana: 'Você saiu por dinheiro e eles lembram. Jogaram notas falsas com a sua cara. A nota é de três.',
  rival: 'Você saiu daqui direto para o rival. A vaia começou no estacionamento.',
  livre: 'Você saiu pela porta dos fundos, no fim do contrato. Uns aplaudem, outros perguntam quem é.'
};
D.ENTREV = ['"O grupo está de parabéns, a gente vem trabalhando durante a semana, inclusive na terça."', '"Futebol é detalhe, e hoje o detalhe foi quatro a zero."', '"Respeito o adversário, mas principalmente o segundo tempo do adversário."', '"Fico feliz pelos três pontos. O meu joelho, nem tanto."', '"Eu vi a bola, a bola me viu, e o resto é com vocês."', '"Agora é descansar a cabeça e levantar o pé. Ou o contrário."', '"Quero mandar um abraço para a rua de casa, que hoje deve estar um barulho só."', '"Se eu soubesse explicar esse gol, eu dava aula."'];
D.TREINO = ['Você treinou finalização até o roupeiro apagar metade da luz.', 'Você correu com um pneu amarrado na cintura. O pneu pediu para sair primeiro.', 'Você treinou cabeceio com {A}. Ninguém lembra o próprio telefone.', 'Você repetiu o mesmo passe duzentas vezes. Na ducentésima primeira, ele saiu sozinho.', 'Você ficou batendo falta no escuro, mirando no barulho da trave.', 'Você subiu a escada da arquibancada quarenta vezes. Conhece cada degrau pelo rangido.', 'Você treinou com a perna ruim até ela ficar só regular.', 'Você driblou oito cones. O nono era um aluno da escolinha, muito parado.', 'Você treinou domínio de bola com o gramado molhado e a meia também.', 'Você correu contra o relógio do clube, que atrasa. Bateu o recorde.', 'Você ficou depois do treino cruzando bola para ninguém. Na última, o jardineiro cabeceou.', 'Você treinou arrancada fugindo do irrigador. Ele começa sem avisar.', 'Você e {A} fizeram dois toques até escurecer. Os últimos vinte foram no susto.', 'Você treinou de olho vendado, por ideia do preparador. O preparador está com gelo na canela.'];
D.TREINOG = ['Você pulou em duzentas bolas. Umas cento e oitenta existiam.', 'Você treinou saída de gol contra três pneus e um primo do roupeiro. O primo é o mais difícil.', 'Você passou a tarde encaixando bola molhada. A luva pediu demissão.', 'Você treinou reflexo com bolinha de tênis, limão e, no fim, o almoço.', 'Você treinou tiro de meta até acertar o ônibus de propósito.', 'Você subiu a escada da arquibancada quarenta vezes. Conhece cada degrau pelo rangido.', 'Você treinou pênalti contra a base inteira. Uma criança de onze anos bateu no ângulo e pediu desculpa.', 'Você ensaiou o grito de "sai!" até o vigia do estacionamento sair.', 'Você caiu para a direita cem vezes e para a esquerda cem. O gramado já tem o seu molde dos dois lados.', 'Você treinou com duas bolas ao mesmo tempo. Pegou uma em cada mão e não soube como levantar.', 'Você estudou vídeo de batedor até sonhar com corridinha.', 'Você treinou saída de soco num saco de areia. O saco ganhou por pontos.', 'Você defendeu chute de olho fechado, só pelo barulho. O barulho mente um pouco.', 'Você pôs a trave no chão da sala, com fita crepe, para acertar o posicionamento. O sofá atrapalhou.'];

B.ftD = D;
})();
