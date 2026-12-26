/* BoboLife — Árvore da família: os textos (fama do sobrenome, lemas, tradições, lendas, antepassados, brigas de encontrão)
   e os símbolos do brasão. Carregar logo antes de js/sys/arvore.js. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const X = B.sys.arvoreTxt = {};
const gk = (g, m, f) => (g === 'f' ? f : m);

// ======================================================================
// FEITOS: o que cada vida deixou. y = símbolo no brasão [desenho, nome], f = frase ("Você ..." ou "Rosa ...", o verbo é o mesmo)
// ======================================================================
X.TAG = {
  pres: { y: ['faixa', 'a faixa'], f: () => 'chegou à Presidência' },
  copa: { y: ['taca', 'a taça'], f: () => 'levantou uma Copa do Mundo' },
  rei: { y: ['coroa', 'a coroa'], f: () => 'usou coroa de verdade' },
  esp: { y: ['foguete', 'o foguete'], f: () => 'foi ao espaço e voltou' },
  bola: { y: ['bola', 'a bola'], f: () => 'jogou futebol profissional' },
  mus: { y: ['nota', 'a nota'], f: () => 'viveu de música' },
  cin: { y: ['estrela', 'a estrela'], f: (n, g) => `fez carreira de ${gk(g, 'ator', 'atriz')}` },
  pol: { y: ['palanque', 'o palanque'], f: () => 'viveu de palanque em palanque' },
  bbb: { y: ['olho', 'o olho'], f: () => 'entrou num reality e voltou com assunto para vinte anos' },
  fama: { y: ['estrela', 'a estrela'], f: () => 'não conseguia comprar pão sem tirar foto' },
  mafia: { y: ['chapeu', 'o chapéu'], f: () => 'mandou em gente que ninguém manda' },
  fuga: { y: ['chave', 'a chave'], f: () => 'fugiu da cadeia' },
  espiao: { y: ['chave', 'a chave'], f: () => 'trabalhou "com planilhas", e a família só entendeu depois' },
  cem: { y: ['ampulheta', 'a ampulheta'], f: n => `chegou aos ${n} anos` },
  loto: { y: ['trevo', 'o trevo'], f: () => 'ganhou na loteria' },
  livro: { y: ['pena', 'a pena'], f: () => 'publicou livro' },
  estudo: { y: ['livro', 'o livro'], f: () => 'estudou até faltar parede para diploma' },
  farda: { y: ['espada', 'a espada'], f: () => 'vestiu farda' },
  saude: { y: ['coracao', 'o coração'], f: () => 'cuidou da saúde dos outros' },
  rico: { y: ['moeda', 'a moeda'], f: () => 'juntou mais dinheiro do que conseguiu gastar' },
  taca: { y: ['trofeu', 'o troféu'], f: () => 'encheu a estante de troféu' },
  bem: { y: ['flor', 'a flor'], f: () => 'passou anos ajudando gente que nem conhecia' },
  panela: { y: ['panela', 'a panela'], f: () => 'alimentou meia cidade' },
  prole: { y: ['ninho', 'o ninho'], f: n => `criou ${n} crianças` },
  cas: { y: ['aliancas', 'as alianças'], f: n => `casou ${n} vezes` },
  loja: { y: ['balanca', 'a balança'], f: () => 'abriu negócio próprio' },
  obra: { y: ['martelo', 'o martelo'], f: n => `fez ${n} obras em casa` },
  estrada: { y: ['bussola', 'a bússola'], f: () => 'viveu com a mala aberta no quarto' },
  bicho: { y: ['pata', 'a pata'], f: n => `teve ${n} bichos em casa` },
  preso: { y: ['grades', 'as grades'], f: () => 'foi parar atrás das grades' },
  sonho: { y: ['astro', 'a estrela-guia'], f: () => 'realizou o sonho que escolheu aos 14 anos' },
  firme: { y: ['ancora', 'a âncora'], f: n => `passou ${n} anos no mesmo emprego` },
  santo: { y: ['ramo', 'o ramo'], f: () => 'nunca fez mal a ninguém, e olha que teve motivo' },
  vilao: { y: ['corvo', 'o corvo'], f: (n, g) => `era ${gk(g, 'temido', 'temida')} até pelo cobrador` },
  briga: { f: n => (n > 1 ? `ficou sem falar com ${n} parentes` : 'ficou sem falar com um parente') },
  div: { f: n => (n > 1 ? `se separou ${n} vezes` : 'se separou') },
  duro: { f: () => 'deixou mais boleto do que herança' },
  solto: { f: () => 'nunca casou e nunca explicou' }
};

// ======================================================================
// FAMA DO SOBRENOME: k = feitos que alimentam · lm = lemas · cm = camiseta do encontrão · dn = "o que tem no sangue"
// ======================================================================
X.FAMA = {
  obra: { t: 'que nunca terminam obra', k: { obra: 1 }, lm: ['Falta só o acabamento', 'Ano que vem a gente termina'], cm: '{S} Engenharia: entrega ano que vem', dn: 'obra inacabada' },
  briga: { t: 'que sempre brigam no Natal', k: { briga: 1, div: 0.35 }, lm: ['Primeiro a farofa, depois a verdade', 'Quem tem razão lava a louça'], cm: 'Eu sobrevivi ao Natal dos {S}', dn: 'gente que não está gritando, "só fala assim"' },
  prole: { t: 'que não cabem numa foto só', k: { prole: 1 }, lm: ['Onde comem dois, comem doze', 'Chega pra lá que cabe'], cm: '{S}: confira o crachá antes de abraçar', dn: 'fila para o banheiro' },
  cem: { t: 'que não morrem, só fazem aniversário', k: { cem: 1.1 }, lm: ['Devagar e sempre, com canja', 'Velho é o mundo'], cm: 'Proibido morrer antes do bolo', dn: 'teimosia conservada em canja' },
  duro: { t: 'que pagam tudo em doze vezes', k: { duro: 1 }, lm: ['Devo, não nego', 'Dinheiro não traz felicidade, mas a gente queria conferir'], cm: 'Família {S}: aceitamos Pix', dn: 'boleto' },
  rico: { t: 'que compraram a rua inteira', k: { rico: 1 }, lm: ['O troco fica com a casa', 'Quem guarda tem, quem tem confere'], cm: '{S} S.A.: assembleia anual com churrasco', dn: 'gente que confere a conta do restaurante' },
  fama: { t: 'que não podem ver uma câmera', k: { fama: 1, bbb: 0.8, cin: 0.2 }, lm: ['Sorria, somos nós', 'Pelo lado esquerdo saímos melhor'], cm: 'Autógrafos só depois da sobremesa', dn: 'lado bom do rosto' },
  bola: { t: 'que nasceram de chuteira', k: { bola: 1.2, copa: 0.8 }, lm: ['Suor na camisa, barro no tapete', 'Chuta que passa'], cm: '{S} Futebol e Regatas (de mesa)', dn: 'canela roxa' },
  mus: { t: 'que cantam até em fila de banco', k: { mus: 1.2 }, lm: ['Quem desafina também é da família', 'Do refrão ninguém passa'], cm: 'Coral dos {S}: reclamações por escrito', dn: 'refrão que não sai da cabeça' },
  cin: { t: 'que choram de mentira com lágrima de verdade', k: { cin: 1.2 }, lm: ['Corta e repete', 'Eu choro, você acredita'], cm: 'Elenco dos {S}, nova temporada', dn: 'drama' },
  pol: { t: 'que cumprimentam até poste', k: { pol: 1.1, pres: 1 }, lm: ['Vamos estudar o assunto', 'Aperto de mão não se nega'], cm: 'Vote em qualquer {S}', dn: 'aperto de mão' },
  preso: { t: 'que chamam o delegado pelo primeiro nome', k: { preso: 1, fuga: 0.8, mafia: 1 }, lm: ['Nada a declarar', 'Só falo na presença da minha tia'], cm: 'Eu não estava lá', dn: 'álibi' },
  estudo: { t: 'que corrigem o cardápio do restaurante', k: { estudo: 1 }, lm: ['Cita a fonte ou passa o arroz', 'Na verdade, o correto é outro'], cm: '{S} et al.', dn: 'nota de rodapé' },
  saude: { t: 'que medem a pressão das visitas', k: { saude: 1 }, lm: ['Já tomou água hoje?', 'Isso aí tem que ver'], cm: 'Consulta só depois do almoço', dn: 'receita com letra ilegível' },
  farda: { t: 'que acordam às cinco até no domingo', k: { farda: 1.1 }, lm: ['Cinco minutos antes já é atraso', 'Cama feita, consciência limpa'], cm: 'Pelotão {S}: almoço às 12h em ponto', dn: 'despertador' },
  cas: { t: 'que já sabem a marcha nupcial de cor', k: { cas: 1.1 }, lm: ['Desta vez é para sempre', 'O bolo nunca teve culpa'], cm: 'Fui a todos os casamentos dos {S}', dn: 'arroz jogado em noivo' },
  estrada: { t: 'que nunca estão onde disseram', k: { estrada: 0.9 }, lm: ['Chegando em cinco minutos', 'A mala fica pronta'], cm: '{S}: já saí, tô chegando', dn: 'poeira de estrada' },
  bicho: { t: 'que têm mais bicho do que cadeira', k: { bicho: 0.9 }, lm: ['Cabe mais um', 'O cachorro também vota'], cm: 'Quem convidou foi o cachorro', dn: 'pelo de gato' },
  panela: { t: 'que não deixam visita sair sem marmita', k: { panela: 1 }, lm: ['Você já comeu?', 'Raspa a panela que é sua'], cm: 'Leve um pote. Devolva o pote.', dn: 'feijão' },
  livro: { t: 'que anotam tudo o que você fala', k: { livro: 1 }, lm: ['Está tudo anotado', 'Isso vai virar capítulo'], cm: 'Cuidado: pode virar livro', dn: 'rascunho' },
  bem: { t: 'que chegam antes de alguém pedir ajuda', k: { bem: 1, santo: 0.5 }, lm: ['Já estou indo', 'Um segura a escada, o outro sobe'], cm: 'Precisou, grita um {S}', dn: 'colo' },
  loja: { t: 'que vendem até a sombra', k: { loja: 0.8 }, lm: ['Faço um preço especial', 'O freguês tem quase sempre razão'], cm: 'Compre dos {S} (também animamos festa)', dn: 'troco em bala' },
  loto: { t: 'que têm uma sorte meio suspeita', k: { loto: 1.2 }, lm: ['Sorte a gente não explica, gasta', 'Deu no bilhete'], cm: 'Encoste num {S} antes de apostar', dn: 'trevo' },
  esp: { t: 'que vivem no mundo da lua', k: { esp: 1.3 }, lm: ['A Terra é só a primeira parada', 'Olha para cima, menino'], cm: 'Base de lançamento {S}', dn: 'poeira de cometa' },
  rei: { t: 'que acham que o garçom é súdito', k: { rei: 1.6 }, lm: ['A louça é plebeia', 'Com licença, somos nós'], cm: 'Traje: coroa ou boné', dn: 'sangue azul, meio esverdeado' },
  firme: { t: 'que não largam o osso', k: { firme: 0.8 }, lm: ['Daqui eu não saio', 'Bati o ponto, logo existo'], cm: '{S}: patrimônio tombado', dn: 'crachá' },
  solto: { t: 'que vão ao casamento dos outros pelo bolo', k: { solto: 0.6 }, lm: ['Cama inteira, paz completa', 'O buquê a gente devolve'], cm: 'Não, ainda não casei', dn: 'cama inteira' },
  vilao: { t: 'que dão medo até em cobrador', k: { vilao: 1, mafia: 0.5 }, lm: ['Amigo a gente avisa', 'Se fomos nós, teve motivo'], cm: 'Fale baixo perto dos {S}', dn: 'olhar de quem sabe' },
  santo: { t: 'que pedem desculpa até para a porta', k: { santo: 0.9 }, lm: ['Com licença e obrigado', 'Leva mais um pedaço'], cm: 'Desculpa qualquer coisa', dn: 'pedido de desculpa' },
  taca: { t: 'que levam dominó a sério demais', k: { taca: 1 }, lm: ['Melhor de três', 'Perder é para as visitas'], cm: 'Campeões de tudo, inclusive disso', dn: 'revanche' }
};
X.LEMA0 = ['Chegamos tarde, mas chegamos', 'Um de cada vez, que a porta é estreita', 'Ninguém solta a mão, nem a colher', 'Depois a gente vê', 'Aqui a tampa sempre aparece', 'Fala baixo que a vizinha escuta', 'Quem sai aos seus volta com fome', 'Deu certo da última vez'];
X.CAMISA0 = ['100% {S}, 0% silêncio', 'Vim pela comida', '{S}: família unida, grupo silenciado', 'Pergunte de quem eu sou filho', 'Eu também não sei o nome de todo mundo', 'Ninguém escolhe, mas podia ser pior', 'Hoje eu não falo de política (até as 15h)', 'Somos {S}, desculpe o transtorno'];

// ======================================================================
// TRADIÇÕES: t nome · d como é · l o que acontece nos anos em que ela rende (n = quantas vezes já foi feita)
// ======================================================================
X.TRAD = {
  escada: { i: '📸', t: 'A foto na mesma escada', d: 'Todo ano, todo mundo no mesmo degrau de sempre.', l: ['O fotógrafo pediu para alguém sorrir. Ninguém se mexeu: já é assim faz anos.', 'Um degrau quebrou no meio da pose. A foto ficou ótima.', 'Ampliaram a escada para caber mais gente. Ficou torta, igual à família.'] },
  toalha: { i: '🖊️', t: 'A toalha assinada', d: 'Quem almoça assina a toalha com caneta de tecido. Tem assinatura de ex, de vizinho e de um entregador.', l: ['Sobrou só um cantinho em branco, perto da mancha de molho.', 'Um ex apareceu para conferir se a assinatura dele continuava lá. Continuava.', 'Alguém lavou a toalha com água quente. Metade da família desbotou.'] },
  cadeira: { i: '🪑', t: 'A cadeira vazia', d: 'No Natal, uma cadeira fica vazia para quem não está mais.', l: ['O cachorro sentou nela. Ninguém teve coragem de tirar.', 'Puseram um prato na frente dela. No fim da noite, faltava um pedaço de rabanada.', 'Este ano foram duas cadeiras.'] },
  abajur: { i: '🐟', t: 'O pior presente do ano', d: 'Cada um dá o pior presente que conseguir. Um abajur em forma de peixe circula desde o começo.', l: ['O abajur de peixe ficou com você. De novo.', 'Alguém deu um presente bom por engano e passou a noite se explicando.', 'O abajur de peixe acendeu sozinho às três da manhã. Ninguém comentou no café.'] },
  mergulho: { i: '💦', t: 'O mergulho de roupa', d: 'No primeiro dia do ano, a primeira água que aparecer: mar, rio ou mangueira.', l: ['Este ano foi a caixa d\'água de um tio.', 'Todo mundo pulou. O celular de alguém também.', 'A água estava gelada, e a família descobriu palavrões novos.'] },
  muda: { i: '🌱', t: 'Uma muda para cada bebê', d: 'Nasceu alguém, planta-se uma árvore com o nome da criança.', l: ['A árvore de um primo nunca deu uma fruta. Ninguém comenta na frente dele.', 'Duas crianças brigaram para saber quem estava mais alta: elas ou as árvores.', 'Uma das mudas virou árvore de verdade e já faz sombra na roupa do varal.'] },
  carta: { i: '✉️', t: 'A carta para o próximo', d: 'Cada um escreve uma carta para quem vier depois. A lata só abre quando a família aumenta.', l: ['Leram uma carta antiga em voz alta. Era uma receita de pudim com raiva no meio.', 'A lata emperrou. Dentro dela, as cartas esperaram mais um ano.', 'Uma criança desenhou a carta dela. Foi a única que todo mundo entendeu.'] },
  parabens: { i: '🎂', t: 'O parabéns desafinado', d: 'Aniversário se canta torto de propósito. Quem acerta o tom paga o refrigerante.', l: ['Uma tia afinou sem querer e pagou dois litros.', 'O vizinho pediu para avisarem antes.', 'Foi o parabéns mais feio até hoje. Aplausos de pé.'] },
  domino: { i: '🎲', t: 'O campeonato de dominó', d: 'O troféu é uma garrafa pintada de dourado. A disputa é mais séria do que parece.', l: ['A final acabou quase à meia-noite, com juiz, testemunha e um recurso.', 'O troféu dourado foi roubado e devolvido no mesmo domingo.', 'Quem perdeu ficou de lavar a louça e está lavando até agora.'] },
  apelido: { i: '🏷️', t: 'Ninguém sai sem apelido', d: 'Quem entra na família ganha um apelido no primeiro almoço e não pode recusar.', l: ['O apelido do ano pegou tão bem que foi parar no crachá.', 'Tentaram trocar um apelido antigo. A votação deu empate.', 'Alguém chamou uma prima pelo nome de verdade. Ela não atendeu.'] },
  varal: { i: '👕', t: 'O varal de fotos', d: 'No aniversário da mais velha ou do mais velho, as fotos saem da gaveta e vão para o varal.', l: ['Ventou. Um casamento inteiro foi parar no quintal do lado.', 'Acharam uma foto de alguém que ninguém conhece, abraçado com todo mundo.', 'Um cunhado procurou a foto dele e só achou o cotovelo.'] },
  sopa: { i: '🍲', t: 'A sopa da meia-noite', d: 'Depois de toda festa, quem sobrou toma sopa em pé na cozinha. É onde se conversa de verdade.', l: ['Este ano, a conversa da sopa durou mais que a festa.', 'Alguém contou um segredo na cozinha. Às sete da manhã, já era da família inteira.', 'Faltou colher. Tomaram na xícara, e ficou melhor.'] }
};
X.TRADG = ['Um primo novo perguntou por que fazem isso. Ninguém soube, e continuaram.', 'Faltou gente e sobrou comida.', 'Choveu. Fizeram assim mesmo, com sacola na cabeça.', 'Alguém disse que era a última vez. Dizem isso todo ano.', 'Uma criança corrigiu os adultos no meio. Estava certa.', 'Durou quatro minutos. O resto do dia foi comentando.'];
// linhas do ano (T = nome da tradição, n = quantas vezes)
X.TRADL = [
  (T, n, x) => `${T}, ${n}ª vez. ${x}`,
  (T, n, x) => `Teve de novo: ${T.charAt(0).toLowerCase() + T.slice(1)}. ${x}`,
  (T, n, x) => `Tradição cumprida (${T.charAt(0).toLowerCase() + T.slice(1)}). ${x}`,
  (T, n, x) => `${x} Coisas ${/^[AO] /.test(T) ? 'd' + T.charAt(0).toLowerCase() + T.slice(1) : 'da tradição da família'}.`
];

// ======================================================================
// LENDAS: quatro versões, cada geração conta maior que a anterior. x = { n nome, o, e ele/ela, E, S sobrenome }
// ======================================================================
X.LENDA = {
  // sobre quem viveu antes de tudo (servem para qualquer família)
  peixe: { i: '🐟', t: 'O peixe', v: [x => `Dizem que ${x.n} pescou um peixe de oito quilos.`, x => `Dizem que ${x.n} pescou um peixe de vinte e três quilos com linha de costura.`, x => `Dizem que ${x.n} pescou um peixe de noventa quilos e que ele puxou o barco até a cidade vizinha.`, x => `Dizem que ${x.n} soltou o peixe porque ele pediu. Desde então, ninguém da família se afoga.`] },
  tesouro: { i: '🪙', t: 'O tesouro do quintal', v: [x => `Dizem que ${x.n} enterrou umas moedas no quintal.`, x => `Dizem que ${x.n} enterrou uma lata cheia de moedas e nunca contou onde.`, x => `Dizem que é um baú, e que o mapa está bordado num pano de prato.`, () => 'Três gerações já cavaram. Acharam um sapato, uma dentadura e água encanada.'] },
  nobre: { i: '👑', t: 'O parente nobre', v: [x => `Dizem que ${x.n} tinha um primo barão.`, x => `Dizem que ${x.n} era ${gk(x.g, 'sobrinho', 'sobrinha')} de uma condessa.`, x => `Dizem que ${x.n} recusou uma coroa porque apertava.`, x => `Dizem que os ${x.S} têm direito a um castelo. Só falta achar o papel, que estava aqui agora mesmo.`] },
  joelho: { i: '🌧️', t: 'O joelho que previa chuva', v: [x => `Dizem que o joelho de ${x.n} doía antes de chover.`, x => `Dizem que o joelho de ${x.n} acertava a chuva com dois dias de antecedência.`, x => `Dizem que a prefeitura consultava o joelho de ${x.n} antes de marcar quermesse.`, x => `Dizem que o joelho de ${x.n} acertou três enchentes e uma eleição.`] },
  onca: { i: '🐆', br: 1, t: 'A onça', v: [x => `Dizem que ${x.n} viu uma onça de longe.`, x => `Dizem que ${x.n} espantou uma onça com uma vassoura.`, x => `Dizem que a onça voltou no dia seguinte para devolver a vassoura.`, x => `Dizem que a onça ficou, ganhou nome e dormia no pé da cama de ${x.n}.`] },
  sino: { i: '🔔', t: 'O sino', v: [x => `Dizem que ${x.n} tocou o sino da igreja sem querer.`, x => `Dizem que ${x.n} tocou o sino tão forte que o padre saiu de pijama achando que era domingo.`, x => `Dizem que o sino rachou, e que a cidade acertou os relógios pelo erro de ${x.n} durante um ano.`, x => `Dizem que, quando nasce alguém da família, o sino toca sozinho. O padre atual nega.`] },
  // sobre quem foi jogado (o jogador sabe a verdade)
  bola: { k: 'bola', i: '⚽', t: 'O chute', v: [x => `Dizem que um chute de ${x.n} entortou a trave.`, x => `Dizem que um chute de ${x.n} arrancou a trave, que foi parar na cozinha de uma vizinha.`, x => `Dizem que o goleiro viu a bola de ${x.n} chegando e foi embora do futebol antes de ela entrar.`, x => `Dizem que uma bola de ${x.n} ainda não desceu. Toda vez que passa um avião, alguém da família olha.`] },
  mus: { k: 'mus', i: '🎤', t: 'A nota mais alta', v: [x => `Dizem que ${x.n} cantava tão alto que a janela tremia.`, x => `Dizem que ${x.n} segurou uma nota por quatro minutos e a plateia respirou no lugar ${gk(x.g, 'dele', 'dela')}.`, x => `Dizem que um show de ${x.n} parou uma chuva. O fazendeiro ao lado processou.`, x => `Dizem que, em noite sem vento, ainda dá para ouvir o final daquela nota.`] },
  cin: { k: 'cin', i: '🎬', t: 'A lágrima', v: [x => `Dizem que ${x.n} chorava na hora que o diretor pedia.`, x => `Dizem que ${x.n} chorava de um olho só, à escolha do diretor.`, x => `Dizem que ${x.n} morreu tão bem numa cena que chamaram o padre.`, x => `Dizem que ${x.n} fez uma pedra em cena e a pedra recebeu elogio da crítica.`] },
  pol: { k: 'pol', i: '🗳️', t: 'O discurso', v: [x => `Dizem que ${x.n} fez um discurso de três horas sem beber água.`, x => `Dizem que o discurso de ${x.n} durou seis horas e que um casal se conheceu, noivou e brigou no meio.`, x => `Dizem que ${x.n} apertou a mão de todo mundo do estado, inclusive de duas estátuas.`, x => `Dizem que uma das estátuas votou.`] },
  pres: { k: 'pres', i: '🎖️', t: 'O gabinete', v: [x => `Dizem que ${x.n} tirava um cochilo de dez minutos no gabinete.`, x => `Dizem que ${x.n} assinou uma lei dormindo, e que foi a melhor do mandato.`, x => `Dizem que ${x.n} saiu do palácio com a caneta no bolso, e que ela ainda está em alguma gaveta da família.`, x => `Dizem que quem achar a caneta de ${x.n} manda no país por uma tarde.`] },
  preso: { k: 'preso', i: '⛓️', t: 'O mal-entendido', v: [x => `Na família, ninguém fala em cadeia. Falam em "aquela viagem de ${x.n}".`, x => `Dizem que a viagem de ${x.n} foi a trabalho.`, x => `Dizem que ${x.n} passou uns anos num mosteiro, e que os monges choraram na despedida.`, x => `Dizem que há uma capela com o nome de ${x.n}. Tem grade na janela, mas é por causa dos pombos.`] },
  rico: { k: 'rico', i: '💰', t: 'O dinheiro', v: [x => `Dizem que ${x.n} guardava dinheiro dentro do colchão.`, x => `Dizem que ${x.n} acendeu o fogão com uma nota porque o fósforo estava caro.`, x => `Dizem que ${x.n} comprou um lago e mandou trocar a água.`, x => `Dizem que existe uma conta no nome de ${x.n} num banco que só atende por carta.`] },
  duro: { k: 'duro', i: '🧾', t: 'A dívida', v: [x => `Dizem que ${x.n} devia na padaria.`, x => `Dizem que ${x.n} devia em três padarias e almoçava bem nas três.`, x => `Dizem que o cobrador de ${x.n} se apaixonou, casou na família e perdoou a dívida.`, x => `Dizem que o cobrador é nosso bisavô.`] },
  panela: { k: 'panela', i: '🍲', t: 'O tempero', v: [x => `Dizem que ninguém repetiu o tempero de ${x.n}.`, x => `Dizem que uma viúva voltou a sorrir depois do feijão de ${x.n}.`, x => `Dizem que dois países em guerra pararam para almoçar com ${x.n}.`, x => `Dizem que a panela de ${x.n} nunca foi lavada, e que o tempero é ela.`] },
  farda: { k: 'farda', i: '🎖️', t: 'O despertador', v: [x => `Dizem que ${x.n} acordava antes do galo.`, x => `Dizem que era ${x.n} quem acordava o galo.`, x => `Dizem que o galo pediu transferência.`, x => `Dizem que o galo bateu continência no enterro de ${x.n}.`] },
  saude: { k: 'saude', i: '🩺', t: 'O diagnóstico', v: [x => `Dizem que ${x.n} acertava a doença pelo jeito de a pessoa bater na porta.`, x => `Dizem que ${x.n} curou um surdo gritando.`, x => `Dizem que ${x.n} deu alta para um homem que estava só visitando, e ele saiu melhor do que entrou.`, x => `Dizem que tocar no retrato de ${x.n} tira dor de cabeça. Já tem fila no Natal.`] },
  estudo: { k: 'estudo', i: '📚', t: 'O livro engolido', v: [x => `Dizem que ${x.n} leu a biblioteca inteira do bairro.`, x => `Dizem que ${x.n} corrigiu o dicionário e o dicionário agradeceu.`, x => `Dizem que ${x.n} fazia conta dormindo, em voz alta, e que o vizinho passou no vestibular assim.`, x => `Dizem que existe um teorema com o nome de ${x.n}. Ninguém entende, então deve ser verdade.`] },
  esp: { k: 'esp', i: '🚀', t: 'A pegada', v: [x => `Dizem que ${x.n} trouxe uma pedra do espaço no bolso.`, x => `Dizem que ${x.n} deixou o nome escrito na poeira de lá, com coração em cima do "i" que nem tem.`, x => `Dizem que a pedra do espaço esquenta quando alguém da família mente.`, x => `Dizem que uma luz pisca no céu todo dia 24 de dezembro. É ${x.n} perguntando se sobrou rabanada.`] },
  livro: { k: 'livro', i: '✒️', t: 'O personagem', v: [x => `Dizem que ${x.n} botou a família inteira num livro.`, x => `Dizem que um tio se reconheceu no livro de ${x.n} e passou dez anos sem ir ao almoço.`, x => `Dizem que o vilão do livro de ${x.n} bateu na porta para pedir satisfação.`, x => `Dizem que existe um último capítulo de ${x.n}, e que ele fala de você.`] },
  prole: { k: 'prole', i: '👶', t: 'A chamada', v: [x => `Dizem que ${x.n} errava o nome dos filhos na hora da bronca.`, x => `Dizem que ${x.n} fazia chamada antes do jantar, com lista de presença.`, x => `Dizem que uma vez sobrou uma criança na chamada de ${x.n}, e ela ficou para sempre.`, x => `Dizem que essa criança a mais é a nossa parte da família.`] },
  cem: { k: 'cem', i: '⏳', t: 'A idade', v: [x => `Dizem que ${x.n} mentia a idade para menos.`, x => `Dizem que ${x.n} enterrou três médicos que mandaram parar com o torresmo.`, x => `Dizem que a morte veio buscar ${x.n} duas vezes e ficou para o café nas duas.`, x => `Dizem que ${x.n} ainda aparece no portão às seis da tarde, para ver o movimento.`] },
  fama: { k: 'fama', i: '🌟', t: 'O autógrafo', v: [x => `Dizem que ${x.n} deu autógrafo no próprio boletim de ocorrência.`, x => `Dizem que pediram autógrafo a ${x.n} numa cirurgia, e que a paciente era ${x.e}.`, x => `Dizem que uma cidade inteira cortou o cabelo igual ao de ${x.n}. Inclusive o cachorro.`, x => `Dizem que há uma estátua de ${x.n} numa praça. A família procura a praça até hoje.`] },
  cas: { k: 'cas', i: '💍', t: 'O altar', v: [x => `Dizem que ${x.n} casou tantas vezes que o buquê já vinha com desconto.`, x => `Dizem que o juiz de paz mandava cartão de aniversário para ${x.n}.`, x => `Dizem que, num dos casamentos, ${x.n} errou o nome na hora do sim, e deu certo.`, x => `Dizem que os ex de ${x.n} se reúnem uma vez por ano. Têm até camiseta.`] },
  estrada: { k: 'estrada', i: '🧭', t: 'O sumiço', v: [x => `Dizem que ${x.n} saiu para comprar pão e voltou de outro estado.`, x => `Dizem que ${x.n} saiu para comprar pão e voltou com sotaque.`, x => `Dizem que ${x.n} deu a volta ao mundo e reclamou do pão em todos os lugares.`, x => `Dizem que ainda chega cartão-postal de ${x.n}. O carimbo é deste ano.`] },
  rei: { k: 'rei', i: '👑', t: 'A coroa', v: [x => `Dizem que ${x.n} dormia de coroa.`, x => `Dizem que ${x.n} perdeu uma ilha no baralho e ganhou de volta no par ou ímpar.`, x => `Dizem que ${x.n} decretou feriado porque o travesseiro estava bom.`, x => `Dizem que a coroa original está na família e hoje serve de porta-treco.`] },
  loja: { k: 'loja', i: '🏪', t: 'A venda', v: [x => `Dizem que ${x.n} vendia guarda-chuva em dia de sol.`, x => `Dizem que ${x.n} vendeu gelo no inverno, com garantia.`, x => `Dizem que ${x.n} vendeu a própria sombra para um turista e passou o verão andando só de noite.`, x => `Dizem que o turista voltou para trocar o tamanho.`] },
  bem: { k: 'bem', i: '🌼', t: 'A fila na porta', v: [x => `Dizem que nunca ninguém saiu com fome da casa de ${x.n}.`, x => `Dizem que ${x.n} deu o casaco a um desconhecido, e o desconhecido voltou com outro, mais bonito.`, x => `Dizem que, no enterro de ${x.n}, a cidade fechou e ninguém precisou mandar.`, x => `Dizem que nasce uma flor onde ${x.n} parava para conversar. Por isso a calçada é toda rachada.`] },
  vida: { k: '', i: '🕯️', t: 'O jeito de rir', v: [x => `Dizem que ${x.n} ria tão alto que os vizinhos riam junto sem saber de quê.`, x => `Dizem que a risada de ${x.n} fez um velório inteiro perder a pose.`, x => `Dizem que gravaram a risada de ${x.n} e que ela é usada em programa de TV até hoje.`, x => `Dizem que, quando alguém da família ri sozinho, é ${x.n} contando a piada de novo.`] }
};
X.LENDA0 = ['peixe', 'tesouro', 'nobre', 'joelho', 'onca', 'sino'];
// ordem de preferência para virar lenda (o mais raro primeiro)
X.LORD = ['pres', 'rei', 'esp', 'bola', 'mus', 'cin', 'pol', 'cem', 'livro', 'fama', 'preso', 'farda', 'saude', 'estudo', 'rico', 'cas', 'prole', 'bem', 'panela', 'loja', 'estrada', 'duro'];
// quem conta (q = "Seu tio Beto", l = a versão)
X.CONTA = [
  (q, l) => `${q} contou de novo a história no almoço. A versão deste ano: “${l}”`,
  (q, l) => `Na boca d${/^Sua/.test(q) ? 'a' : 'o'} ${q.charAt(0).toLowerCase() + q.slice(1)}, a história cresceu mais um pouco: “${l}”`,
  (q, l) => `“${l}” ${q} jura que ouviu de quem estava lá.`,
  (q, l) => `Uma criança perguntou se era verdade. ${q} respondeu na hora: “${l}”`
];
X.VERDADE = ['Eu estava lá. Quer dizer, quase.', 'Verdade verdadeira. Pergunta para quem já morreu.', 'Se não foi assim, foi parecido, e assim é melhor.', 'Minha avó jurou com a mão no fogo. O fogo estava apagado.', 'Mentira é, mas é nossa.', 'Metade eu garanto. A outra metade eu enfeitei.'];

// ======================================================================
// ANTEPASSADOS DE ANTES DE 2026
// lv: 2 avós, 3 bisavós, 4 tataravós, 5 para trás · y: [de, até] do acontecido · br: só faz sentido no Brasil
// x = { n, o, e, y ano, b nascimento, S sobrenome }
// ======================================================================
X.HIST = {
  circo: { a: [16, 24], lv: [3, 4], g: 'f', y: [1922, 1958], i: '🎪', s: 'Fugiu com o circo', t: x => `O circo ficou três dias na cidade em ${x.y}. No quarto, foi embora com um leão magro, dois palhaços e ${x.n}. Ela voltou onze anos depois, sabendo engolir fogo e sem querer falar no assunto.` },
  terreno: { a: [28, 55], lv: [4, 5], g: 'm', y: [1888, 1935], i: '📜', s: 'Vendeu o mesmo terreno três vezes', t: x => `Vendeu o mesmo terreno três vezes em ${x.y}, para três compadres. Quando os três apareceram para cercar no mesmo sábado, ${x.n} matou um porco, puxou a viola e saiu de lá padrinho de dois filhos deles.` },
  telefone: { lv: [3], g: 'f', y: [1936, 1964], i: '☎️', s: 'A telefonista que sabia de tudo', t: x => `Foi telefonista na época em que toda ligação passava pela mão de alguém. Sabia de namoro, dívida e testamento. Nunca contou nada, e até hoje tem família nervosa com isso.` },
  porto: { a: [15, 35], lv: [4, 5], g: 'x', br: 1, y: [1886, 1926], i: '🚢', s: 'Ganhou o sobrenome no porto', t: x => `Desceu do navio em ${x.y} com um baú, uma tosse e um sobrenome que o escrivão não soube escrever. Virou ${x.S} porque ${x.S} ele sabia. A família assina um erro de caligrafia desde então.` },
  parteira: { lv: [3, 4, 5], g: 'f', y: [1890, 1955], i: '🧶', s: 'Parteira de meia cidade', t: x => `Foi parteira por quarenta anos e dava um nó num barbante para cada criança que nascia. O barbante tem 812 nós e mora numa lata de biscoito, embaixo das linhas de costura.` },
  lambe: { lv: [3, 4], g: 'm', y: [1920, 1960], i: '📷', s: 'Fotografou todo mundo, menos ele', t: x => `Era retratista de praça, com caixote e pano preto. Fotografou noivo, batizado e um bode premiado. Dele mesmo só existe esta foto, tirada por engano, com metade do rosto.` },
  mangueira: { lv: [3, 4], g: 'f', br: 1, y: [1925, 1965], i: '🥭', s: 'Deu aula debaixo da mangueira', t: x => `Dava aula debaixo de uma mangueira, com o quadro pregado no tronco. Em época de manga, o ditado parava a cada cinco minutos. Alfabetizou três gerações e quase nunca recebeu em dia.` },
  leu: { lv: [3, 4], g: 'f', y: [1950, 1985], i: '✏️', s: 'Aprendeu a ler aos 61', a: [61, 61], t: x => `Assinou com o dedo até os 61 anos. Em ${x.y}, entrou na escola noturna, sentou na primeira fila e só parou quando leu o jornal em voz alta para a rua inteira. A primeira carta que escreveu foi reclamando da prefeitura.` },
  novela: { a: [20, 50], lv: [3], g: 'f', y: [1942, 1960], i: '📻', s: 'Mudou o final da radionovela', t: x => `Escrevia toda semana para a rádio corrigindo a radionovela. Em ${x.y}, leram uma carta dela no ar. A rua inteira ouviu, ela desmaiou, e a novela, por coincidência ou não, mudou o final.` },
  tv: { a: [28, 55], lv: [2, 3], g: 'm', y: [1956, 1974], i: '📺', s: 'Cobrava ingresso para ver TV', t: x => `Comprou a primeira televisão da rua em ${x.y} e cobrava entrada: quem trouxesse o próprio banquinho podia ficar. Em dia de jogo, a sala dele tinha mais gente que a missa.` },
  seca: { a: [28, 42], lv: [3, 4], g: 'f', br: 1, y: [1915, 1958], i: '🥾', s: 'Atravessou a seca a pé', t: x => `Saiu a pé em ${x.y}, ano de seca braba, com quatro filhos e uma galinha. Chegaram ela, os quatro filhos e, por um milagre que ninguém explica, a galinha.` },
  tanque: { lv: [3, 4], g: 'f', y: [1925, 1968], i: '🧺', s: 'Lavou roupa e formou cinco filhos', t: x => `Lavou roupa para fora durante trinta anos. Formou os cinco filhos. No dia da última formatura, botou o sabão em cima da mesa e disse que dali em diante era com eles.` },
  trem: { a: [18, 30], p: 1, lv: [3, 4], g: 'm', y: [1905, 1955], i: '🚂', s: 'Perdeu o trem e ganhou uma família', t: x => `Perdeu o trem das seis em ${x.y} e teve de esperar o das onze. Na plataforma, dividiu um pão com uma moça que também tinha perdido. O relógio da estação estava adiantado. Casaram no ano seguinte, e o relojoeiro foi padrinho.` },
  tresvezes: { lv: [2, 3, 4], g: 'f', y: [1930, 1980], i: '💍', s: 'Casou três vezes com o mesmo homem', t: x => `Casou três vezes com o mesmo marido. Na terceira, o juiz de paz perguntou se ela não preferia abrir uma conta.` },
  fiado: { a: [28, 55], lv: [3, 4], g: 'm', y: [1918, 1962], i: '🥖', s: 'Queimou a caderneta do fiado', t: x => `Tinha uma padaria e uma caderneta de fiado da grossura de uma Bíblia. No Natal de ${x.y}, jogou a caderneta no forno, na frente dos fregueses. Faliu em março. Nunca mais pagou um café na vida.` },
  arruda: { lv: [3, 4, 5], g: 'f', br: 1, y: [1890, 1960], i: '🌿', s: 'Benzia até dor de cotovelo', t: x => `Benzia quebranto, espinhela caída e dor de cotovelo, sempre de graça e sempre com arruda. O médico da cidade mandava os casos difíceis para ela, pela porta dos fundos.` },
  idade: { lv: [3, 4], g: 'm', y: [1915, 1955], i: '🪪', s: 'Mentiu a idade e nunca desmentiu', a: [14, 14], t: x => `Aumentou a idade em três anos para conseguir emprego na fábrica, em ${x.y}, e nunca mais teve coragem de desmentir. Fazia aniversário duas vezes por ano, uma delas escondido.` },
  goleiro: { a: [18, 34], lv: [2, 3], g: 'm', y: [1948, 1985], i: '🧤', s: 'Defendeu um pênalti com o nariz', t: x => `Era goleiro do time da fábrica. Defendeu um pênalti com o rosto em ${x.y} e passou o resto da vida contando a história de perfil, para mostrar o nariz.` },
  baile: { lv: [2, 3], g: 'f', y: [1945, 1978], i: '💃', s: 'Pulava a janela para dançar', t: x => `Pulava a janela para ir ao baile e voltava antes do galo. Um dia o galo cantou mais cedo. O pai estava na janela, de braço cruzado, com uma sandália dela na mão. Ela perguntou se ele queria dançar.` },
  bonde: { a: [49, 62], lv: [3, 4], g: 'm', y: [1950, 1967], i: '🚋', s: 'O motorneiro que parava fora do ponto', t: x => `Conduziu o mesmo bonde por 28 anos e parava fora do ponto para quem tinha criança no colo. Quando tiraram a linha, em ${x.y}, fez o trajeto inteiro a pé durante uma semana, no horário.` },
  sanfona: { lv: [3, 4], g: 'm', br: 1, y: [1920, 1968], i: '🪗', s: 'Tocou em trezentos casamentos', t: x => `Tocou sanfona em mais de trezentos casamentos e só chegou atrasado a um: o dele.` },
  alfinete: { lv: [2, 3, 4], g: 'f', y: [1925, 1975], i: '🧵', s: 'Costurou o vestido da rival', t: x => `Costurou o vestido de noiva da moça que casou com o ex-noivo dela. Entregou no prazo, lindo, com um alfinete na cintura. Jurou até o fim que foi esquecimento.` },
  quiabo: { a: [20, 45], lv: [4, 5], g: 'm', br: 1, y: [1890, 1932], i: '⛏️', s: 'Procurou ouro e achou quiabo', t: x => `Largou tudo em ${x.y} para procurar ouro. Cavou dois anos, achou água e plantou quiabo em volta. A família viveu do quiabo por três gerações, e nesta casa ninguém fala mal de quiabo.` },
  carteiro: { lv: [3, 4, 5], g: 'm', y: [1895, 1950], i: '✉️', s: 'O carteiro que melhorava as notícias', t: x => `Entregava carta a cavalo em três povoados. Quem não sabia ler pedia para ele ler, e ${x.n} dava uma melhorada nas notícias. Dois casamentos da região existem por causa disso.` },
  tear: { a: [18, 45], lv: [3, 4], g: 'f', y: [1910, 1955], i: '🏭', s: 'Desligou o tear', t: x => `Era tecelã. Um dia, em ${x.y}, desligou a máquina e ficou de pé ao lado dela. As outras foram desligando também. O patrão perguntou quem tinha começado. Trezentas mulheres levantaram a mão.` },
  cabra: { a: [17, 30], p: 3, lv: [4, 5], g: 'f', y: [1892, 1938], i: '🐐', s: 'Processou o vizinho por causa de uma cabra', t: x => `Processou o vizinho em ${x.y} porque a cabra dele comeu o enxoval dela. O processo durou dezenove anos. Ela ganhou. A cabra já tinha morrido, e os dois estavam casados havia dezesseis.` },
  parachoque: { lv: [2], g: 'm', br: 1, y: [1968, 1995], i: '🚛', s: 'O para-choque mais famoso da estrada', t: x => `Era caminhoneiro e pintou no para-choque uma frase sobre a sogra que fez sucesso em seis estados. A sogra viajou quatrocentos quilômetros para conferir. Ele pintou por cima ali mesmo, no acostamento.` },
  fita: { a: [20, 48], lv: [2, 3], g: 'f', y: [1984, 2001], i: '📼', s: 'Gravou a novela por cima do casamento', t: x => `Em ${x.y}, gravou o último capítulo da novela por cima da fita do próprio casamento. O marido só descobriu nas bodas de prata, com a família inteira no sofá. O final era ótimo.` },
  onibus: { a: [24, 45], lv: [2, 3], g: 'f', y: [1972, 2002], i: '🚌', s: 'Passou três vezes pelo teimoso', t: x => `Foi a primeira mulher a dirigir ônibus na cidade. Em ${x.y}, um passageiro disse que com ela não ia e desceu. Foi a pé. Naquele dia, ela passou por ele três vezes e buzinou nas três.` },
  orelhao: { a: [30, 66], br: 1, lv: [2, 3], g: 'm', y: [1990, 2010], i: '📞', s: 'O secretário da rua inteira', t: x => `O único orelhão da rua ficava na frente da casa dele. Atendia, anotava recado e gritava o nome de quem era. Quando levaram o aparelho, em ${x.y}, ele continuou na calçada por uns meses, para o caso de ligarem.` },
  sindica: { a: [32, 62], lv: [2, 3], g: 'f', y: [1978, 2012], i: '🔑', s: 'Síndica por dezesseis mandatos', t: x => `Foi síndica por dezesseis mandatos. Em ${x.y}, alguém resolveu se candidatar contra ela. Ganhou por 40 a 1 e, antes do jantar, já sabia quem era o 1.` },
  praia: { a: [24, 50], lv: [2, 3], g: 'm', y: [1966, 1998], i: '🍉', s: 'Foi à praia com onze no carro', t: x => `Em ${x.y}, levou onze pessoas, um cachorro e uma melancia para a praia num carro de cinco lugares. Na volta, sentiu falta da melancia. As pessoas, só foram contar no pedágio.` },
  feira: { a: [38, 58], lv: [2, 3], g: 'f', y: [1955, 1995], i: '🍅', s: 'A voz mais alta da feira', t: x => `Teve barraca na feira por 35 anos, com uma voz que dispensava caixa de som. Quando ficou rouca, em ${x.y}, a feira inteira vendeu metade.` },
  farol: { lv: [3, 4, 5], g: 'm', y: [1895, 1955], i: '🌊', s: 'Cuidou de um farol', t: x => `Cuidou de um farol por 22 anos e só saiu de lá para casar. A noiva gostou mais do farol do que dele. Moraram lá até o fim.` },
  relogio: { lv: [3, 4, 5], g: 'm', y: [1890, 1950], i: '🕰️', s: 'Consertava relógio de ouvido', t: x => `Era relojoeiro e consertava de ouvido. Em casa, os onze relógios marcavam horas diferentes, e ${x.n} dizia que cada um tinha o direito dele.` },
  balao: { a: [18, 35], lv: [4, 5], g: 'm', y: [1900, 1930], i: '🎈', s: 'Subiu num balão por aposta', t: x => `Subiu num balão por aposta em ${x.y}. Ventou. Desceu a quarenta quilômetros dali, no meio de um batizado, e a criança foi registrada com o nome dele.` }
};
X.HISTR = {
  ilha: { a: [25, 60], lv: [2, 3, 4], g: 'm', y: [1900, 1980], i: '🃏', s: 'Perdeu uma ilha no baralho', t: x => `Perdeu uma ilha no baralho em ${x.y} e passou dois anos fingindo que ela estava em reforma.` },
  chapeu: { lv: [2, 3, 4], g: 'f', y: [1900, 1980], i: '👒', s: 'Usou o mesmo chapéu em três guerras', t: x => `Usou o mesmo chapéu em três crises diplomáticas. Quando o chapéu faltou a uma reunião, os embaixadores perguntaram por ele.` },
  estatua: { a: [30, 60], lv: [3, 4, 5], g: 'm', y: [1870, 1940], i: '🗿', s: 'Mandou fazer 31 estátuas', t: x => `Encomendou 31 estátuas de si e não gostou de nenhuma. Estão todas de costas nos jardins do palácio.` },
  dormiu: { a: [17, 45], lv: [3, 4, 5], g: 'f', y: [1870, 1950], i: '💤', s: 'Dormiu na própria coroação', t: x => `Dormiu na própria coroação, em ${x.y}. O arcebispo falou mais baixo para não acordar.` },
  pao: { lv: [2, 3, 4, 5], g: 'f', y: [1880, 1975], i: '🥐', s: 'Fugia do palácio para comprar pão', t: x => `Fugia do palácio de madrugada para comprar pão, com um lenço na cabeça. O padeiro sabia. O padeiro nunca disse nada. Ganhou um título de barão e nunca soube por quê.` }
};
// registro perdido (tratado com respeito: muita família brasileira para aqui)
X.SILENCIO = [
  x => `O papel só traz o primeiro nome. Quem preencheu não perguntou o resto, ou perguntou e não quis escrever. Acontece com muita família brasileira.`,
  x => `Daqui para trás não há papel nenhum. Muita gente chegou ao Brasil sem escolher, e quem tinha a caneta não anotou o nome. A árvore para no papel. A família não.`,
  x => `O cartório da cidade pegou fogo, e o registro foi junto. Sobrou o que passou de boca em boca: que existiu, que cantava baixinho e que todo mundo hoje tem o mesmo queixo.`,
  x => `Na certidão está escrito "ignorado". Alguém na família guardou uma trança de cabelo num envelope, sem dizer de quem era. Pode ser desta moldura.`
];
X.SILENCIOF = [
  x => `O arquivo da cidade pegou fogo, e o registro foi junto. Sobrou o que passou de boca em boca: que existiu, que cantava baixinho e que todo mundo hoje tem o mesmo queixo.`,
  x => `O papel só traz o primeiro nome. O resto da folha a umidade levou.`
];
X.COMUNS = [
  'Quem conheceu diz que você tem as mesmas mãos.',
  'Sumiu das fotos numa mudança e voltou agora, de óculos enormes e cara de quem ia falar alguma coisa.',
  'Deixou um rádio, uma dívida na padaria e o jeito que você tem de coçar a orelha.',
  'Ninguém falava no assunto porque dava saudade. Agora falam toda semana.',
  'Guardava moeda em pote de maionese. O pote apareceu na mudança com um bilhete: "não é pra mexer".',
  'Não perdia um velório e chorava até no de quem não conhecia. O próprio foi o mais cheio da cidade.',
  'Assobiava enquanto fazia conta. A família descobriu que as dívidas tinham melodia.',
  'Tinha um caderno com o aniversário de todo mundo. Na última página, em branco, estava escrito "e os que vierem".',
  'Chamava todo mundo da família pelo nome do irmão errado e acertava o do cachorro.',
  'Foi a única pessoa que leu o manual da panela de pressão. Mandava todo mundo sair da cozinha mesmo assim.',
  'Está em todas as fotos de aniversário, sempre de costas, sempre servindo alguém.',
  'Prometeu parar de fumar em 1º de janeiro durante trinta anos. No trigésimo primeiro, esqueceu de prometer e parou.'
];
X.SILENCIOM = ['A família trocou de celular, e o nome ficou no aparelho antigo.', 'O nome estava num grupo da família que alguém apagou para liberar espaço.'];
// o que sai da caixa
X.CAIXA = [['📷', 'Uma foto sem nome no verso'], ['✉️', 'Uma carta que nunca foi enviada'], ['📄', 'Um documento dobrado em oito'], ['🧣', 'Um lenço bordado com iniciais'], ['🎟️', 'Um bilhete de passagem furado'], ['🗝️', 'Uma chave com etiqueta apagada'], ['💌', 'Um cartão de Natal riscado'], ['🪡', 'Um botão enrolado em papel de seda']];
X.QUEMDISSE = [
  (q, n, k) => `${q} pôs os óculos, virou do outro lado e disse: "Ah, ${k} ${n}."`,
  (q, n, k) => `${q} ficou em silêncio um tempo. "Essa história eu contei só uma vez. É ${k} ${n}."`,
  (q, n, k) => `${q} riu antes de falar. "${n}! Senta, que essa é comprida."`,
  (q, n, k) => `${q} disse que não lembrava e, dois minutos depois, lembrou de tudo: era ${k} ${n}.`
];
X.DNA0 = ['quem guarda pote de sorvete com feijão', 'gente que chega cedo e reclama de quem chega tarde', 'quem fala "tô saindo" ainda no banho', 'gente que cochila com a TV ligada e nega', 'quem conhece alguém que conserta', 'gente que leva casaco no calor', 'parente que ninguém convidou', 'gente que decora placa de carro', 'quem guarda sacola dentro de sacola', 'gente que conversa com planta', 'quem abraça batendo nas costas', 'tia'];
X.DNA1 = ['O site achou 4.112 primos distantes. Um deles é o seu dentista.', 'O site achou um parente de quinto grau que também fez o teste achando que era de gravidez.', 'O laudo veio com um cupom de desconto para o segundo parente.', 'O site recomenda não mostrar o resultado no Natal.', 'Compatibilidade com um ator de novela: 0,01%. Já dá para comentar em festa.'];

// ======================================================================
// ENCONTRÃO: a briga de sempre. q = assunto · fim = como se resolve
// ======================================================================
X.BRIGA = {
  relogio: { q: 'quem ficou com o relógio do avô', fim: 'O relógio estava na gaveta de uma terceira pessoa, que nunca entendeu a briga por um relógio parado.' },
  pudim: { q: 'a receita verdadeira do pudim', fim: 'Foram conferir no caderno da família. A receita era a do verso da lata. As duas versões.' },
  terreno: { q: 'o terreno que ninguém nunca mediu', fim: 'Chamaram alguém para medir. O terreno é da prefeitura há quarenta anos.' },
  foto: { q: 'quem cortou a tia da foto', fim: 'Foi a própria tia. Tinha saído de olho fechado.' },
  picanha: { q: 'quem queimou a picanha', fim: 'O açougueiro foi chamado como testemunha. Era alcatra.' },
  furadeira: { q: 'a furadeira emprestada que nunca voltou', fim: 'A furadeira apareceu. Tinha a etiqueta do vizinho, que também procurava por ela.' },
  convite: { q: 'quem ficou fora de um casamento', fim: 'O convite tinha ido para o endereço antigo. Voltou com o carimbo de "mudou-se" e ninguém abriu.' },
  grupo: { q: 'quem tirou quem do grupo da família', fim: 'Revisaram o histórico. Foi um bebê, com o celular da avó.' },
  panelas: { q: 'o jogo de panelas da bisavó', fim: 'Dividiram: um lado ficou com as panelas, o outro com as tampas. Agora precisam se ver para cozinhar.' },
  domino: { q: 'um roubo no dominó que ninguém esquece', fim: 'Arrastaram o sofá. A peça que faltava estava embaixo dele, junto com uma dentadura.' }
};
X.BRIGAI = [
  (a, b, q) => `Às três da tarde, como manda a tradição, começou: ${a} e ${b}, sobre ${q}.`,
  (a, b, q) => `Durou até a sobremesa. Aí ${a} suspirou, ${b} perguntou "que foi?", e voltou a história: ${q}.`,
  (a, b, q) => `Alguém disse "este ano ninguém vai falar disso". ${a} e ${b} já estavam falando: ${q}.`,
  (a, b, q) => `${a} e ${b} sentaram em pontas opostas. O assunto (${q}) sentou no meio.`
];
// a primeira vez de uma briga
X.BRIGAN = [
  (a, b, q) => `Estava tudo bem até alguém puxar um assunto: ${q}. ${a} largou o garfo. ${b} já tinha largado.`,
  (a, b, q) => `Durou até a sobremesa. ${a} suspirou, ${b} perguntou "que foi?", e foi aí que apareceu: ${q}.`,
  (a, b, q) => `${a} fez uma piada sobre ${q}. ${b} não riu, e a mesa inteira ouviu ${b} não rindo.`,
  (a, b, q) => `Ninguém viu como começou. Quando a farofa voltou para a mesa, ${a} e ${b} já discutiam: ${q}.`
];
X.LUGAR = {
  quintal: { i: '🏡', t: 'No quintal de alguém', c: 0, d: 'De graça, com cadeira de quatro conjuntos diferentes' },
  salao: { i: '🎈', t: 'No salão da comunidade', c: 900, d: 'Tem palco, tem eco e tem hora para acabar' },
  sitio: { i: '🌳', t: 'Num sítio alugado', c: 3500, d: 'Piscina fria, rede disputada e sinal de celular só em cima da pedra' },
  hotel: { i: '🏨', t: 'Num hotel-fazenda inteiro', c: 28000, d: 'A família inteira de roupão no café da manhã', rico: 1 }
};
X.FOTOX = ['Alguém piscou.', 'O dedo de quem tirou aparece no canto.', 'Atrás, uma criança aproveita para comer o bolo.', 'Um cunhado saiu cortado. Ele acha que foi de propósito.', 'Foram dezessete tentativas. Esta é a menos ruim.', 'O cachorro passou na frente e saiu melhor que todo mundo.', 'O timer disparou antes da hora. Ficou essa.'];

// ======================================================================
// SÍMBOLOS DO BRASÃO (24×24, uma cor de preenchimento e outra para o detalhe)
// ======================================================================
X.SIMB = {
  faixa: (c, d) => `<path d="M3 5l4-2 14 14-3 4z" fill="${c}"/><path d="M5.5 5.2l13 13" stroke="${d}" stroke-width="1.6"/><circle cx="17.5" cy="17" r="2.6" fill="${d}"/>`,
  taca: (c, d) => `<path d="M7 3h10v6a5 5 0 0 1-10 0z" fill="${c}"/><path d="M7 5H4c0 4 1.500 5 3.500 5M17 5h3c0 4-1.500 5-3.500 5" stroke="${c}" stroke-width="1.700" fill="none"/><path d="M11 14h2v3h-2z" fill="${c}"/><rect x="7" y="17" width="10" height="3.500" rx="1" fill="${c}"/>`,
  trofeu: (c, d) => `<path d="M12 2.500l2 4 4.400.6-3.200 3.100.8 4.400-4-2.100-4 2.100.8-4.400L5.600 7.100l4.400-.6z" fill="${c}"/><rect x="8" y="16" width="8" height="2" fill="${c}"/><rect x="6" y="18.500" width="12" height="3" rx="1" fill="${c}"/>`,
  coroa: (c, d) => `<path d="M3 18L2 7l5.500 4L12 4l4.500 7L22 7l-1 11z" fill="${c}"/><rect x="3" y="19" width="18" height="2.500" rx="1" fill="${c}"/><circle cx="12" cy="14.500" r="1.500" fill="${d}"/><circle cx="7" cy="14.500" r="1.100" fill="${d}"/><circle cx="17" cy="14.500" r="1.100" fill="${d}"/>`,
  foguete: (c, d) => `<path d="M12 2c4 3 5 7 4.500 12h-9C7 9 8 5 12 2z" fill="${c}"/><circle cx="12" cy="8.500" r="2" fill="${d}"/><path d="M7.500 11L4 16l3.500-.5zM16.500 11L20 16l-3.500-.5z" fill="${c}"/><path d="M10 15.500h4L12 22z" fill="${c}"/>`,
  bola: (c, d) => `<circle cx="12" cy="12" r="9.500" fill="${c}"/><path d="M12 7.500l4 3-1.500 4.700h-5L8 10.500z" fill="${d}"/><path d="M12 2.500v5M21 9.500l-5 1M18 19.500l-3.500-4.300M6 19.500l3.500-4.300M3 9.500l5 1" stroke="${d}" stroke-width="1.300"/>`,
  nota: (c, d) => `<path d="M9 17.500V5l11-2v12.500" stroke="${c}" stroke-width="2.200" fill="none"/><path d="M9 5l11-2v3.500L9 8.500z" fill="${c}"/><ellipse cx="6.300" cy="18" rx="3.300" ry="2.600" fill="${c}"/><ellipse cx="17.300" cy="16" rx="3.300" ry="2.600" fill="${c}"/>`,
  estrela: (c, d) => `<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" fill="${c}"/>`,
  astro: (c, d) => `<path d="M12 1.500l2 8.500 8.500 2-8.500 2-2 8.500-2-8.500-8.500-2 8.500-2z" fill="${c}"/><path d="M5 5l3 3M19 5l-3 3M5 19l3-3M19 19l-3-3" stroke="${c}" stroke-width="1.300"/>`,
  palanque: (c, d) => `<rect x="6" y="9" width="12" height="12" fill="${c}"/><rect x="4" y="7" width="16" height="3" rx="1" fill="${c}"/><path d="M9 7V3.500M15 7V3.500" stroke="${c}" stroke-width="1.700"/><circle cx="9" cy="3.200" r="1.600" fill="${c}"/><circle cx="15" cy="3.200" r="1.600" fill="${c}"/><path d="M9 13h6M9 16h6" stroke="${d}" stroke-width="1.400"/>`,
  olho: (c, d) => `<path d="M1.500 12Q12 1.500 22.500 12 12 22.500 1.500 12z" fill="${c}"/><circle cx="12" cy="12" r="4.300" fill="${d}"/><circle cx="13.500" cy="10.500" r="1.300" fill="${c}"/>`,
  chapeu: (c, d) => `<path d="M6 15Q6.500 5 10 5.500q2 1.500 4 0Q17.500 5 18 15z" fill="${c}"/><ellipse cx="12" cy="16.500" rx="10.500" ry="2.800" fill="${c}"/><path d="M6.200 13.200h11.600" stroke="${d}" stroke-width="2"/>`,
  chave: (c, d) => `<circle cx="7" cy="7.500" r="4.700" fill="none" stroke="${c}" stroke-width="2.600"/><path d="M10.500 11l9.500 9.500M16 16.500l2.700-2.700M18.500 19l2.200-2.200" stroke="${c}" stroke-width="2.600" fill="none"/>`,
  ampulheta: (c, d) => `<path d="M6 3h12v2.500c0 4-4 5-4 6.500s4 2.500 4 6.500V21H6v-2.500c0-4 4-5 4-6.500S6 9.500 6 5.500z" fill="${c}"/><path d="M8.500 6.500h7q-1 2.500-3.500 4-2.500-1.500-3.500-4zM8 19.500q1-3 4-4 3 1 4 4z" fill="${d}"/>`,
  trevo: (c, d) => `<g fill="${c}"><circle cx="8.300" cy="7.500" r="4.300"/><circle cx="15.700" cy="7.500" r="4.300"/><circle cx="8.300" cy="14" r="4.300"/><circle cx="15.700" cy="14" r="4.300"/></g><path d="M12 11q0 6 3 10.500" stroke="${c}" stroke-width="2" fill="none"/>`,
  pena: (c, d) => `<path d="M20.500 2.500Q9 3.500 6.500 14l-3 7.500 1.700.4L8 16q9 .5 12.500-13.500z" fill="${c}"/><path d="M18 5Q11 9 7.500 15.500" stroke="${d}" stroke-width="1.200" fill="none"/>`,
  livro: (c, d) => `<path d="M12 6Q8 3 2 4v14q6-1 10 2 4-3 10-2V4q-6-1-10 2z" fill="${c}"/><path d="M12 6v14M5 8.500q3-.3 5 .8M5 12q3-.3 5 .8M19 8.500q-3-.3-5 .8M19 12q-3-.3-5 .8" stroke="${d}" stroke-width="1.100" fill="none"/>`,
  espada: (c, d) => `<path d="M12 1.500l2 3V15h-4V4.500z" fill="${c}"/><rect x="6" y="14.500" width="12" height="2.600" rx="1.200" fill="${c}"/><rect x="11" y="17" width="2" height="4" fill="${c}"/><circle cx="12" cy="21.300" r="1.700" fill="${c}"/><path d="M12 4.500V14" stroke="${d}" stroke-width=".9"/>`,
  coracao: (c, d) => `<path d="M12 21Q2 14 2 8.200 2 3 7 3q3.400 0 5 3.200Q13.600 3 17 3q5 0 5 5.200Q22 14 12 21z" fill="${c}"/><path d="M4.500 11h4l1.500-3 2.500 6 1.500-3h5" stroke="${d}" stroke-width="1.400" fill="none"/>`,
  moeda: (c, d) => `<circle cx="12" cy="12" r="9.500" fill="${c}"/><circle cx="12" cy="12" r="7" fill="none" stroke="${d}" stroke-width="1.200"/><path d="M14.800 9q-1-1.500-3-1.400-2.500.2-2.500 2 0 1.500 2.700 2.200 3 .7 3 2.400 0 2-2.800 2-2.200 0-3.200-1.600M12 6v12" stroke="${d}" stroke-width="1.300" fill="none"/>`,
  flor: (c, d) => `<g fill="${c}"><circle cx="12" cy="5.500" r="3.600"/><circle cx="6.500" cy="9.500" r="3.600"/><circle cx="17.500" cy="9.500" r="3.600"/><circle cx="8.600" cy="15" r="3.600"/><circle cx="15.400" cy="15" r="3.600"/></g><circle cx="12" cy="10.800" r="3" fill="${d}"/><path d="M12 17v5.500" stroke="${c}" stroke-width="2"/>`,
  panela: (c, d) => `<path d="M4 9h16v8q0 4-4 4H8q-4 0-4-4z" fill="${c}"/><rect x="3" y="7" width="18" height="2.600" rx="1.200" fill="${c}"/><path d="M10 6q0-2.500 2-2.500T14 6" stroke="${c}" stroke-width="1.700" fill="none"/><path d="M4 12H1.500M20 12h2.500" stroke="${c}" stroke-width="2.200"/><path d="M7 13h10" stroke="${d}" stroke-width="1.300"/>`,
  ninho: (c, d) => `<path d="M2 12h20q-1 9-10 9T2 12z" fill="${c}"/><g fill="${c}"><ellipse cx="7.500" cy="9.300" rx="2.700" ry="3.600"/><ellipse cx="12" cy="8.300" rx="2.700" ry="3.600"/><ellipse cx="16.500" cy="9.300" rx="2.700" ry="3.600"/></g><path d="M4 15l6 2M8 14l7 4M14 14.500l6 .5M9 19l7-3" stroke="${d}" stroke-width="1"/>`,
  aliancas: (c, d) => `<circle cx="8.500" cy="13.500" r="5.500" fill="none" stroke="${c}" stroke-width="2.700"/><circle cx="15.500" cy="13.500" r="5.500" fill="none" stroke="${c}" stroke-width="2.700"/><path d="M8.500 3l2.300 2.300-2.300 2.500-2.300-2.500z" fill="${c}"/>`,
  balanca: (c, d) => `<path d="M12 3v17M4.500 6.500h15" stroke="${c}" stroke-width="2"/><rect x="7" y="19.500" width="10" height="2.300" rx="1" fill="${c}"/><path d="M1.500 14l3.300-7.500L8 14q-3.200 3.500-6.500 0zM16 14l3.200-7.500 3.300 7.500q-3.300 3.500-6.500 0z" fill="${c}"/>`,
  martelo: (c, d) => `<path d="M4 7q4-5 11-3.500l1.500 1.500v3L13 9l-2-1-3 .8z" fill="${c}"/><path d="M11 9l2.600-.6L20 19.500q.5 2-1.200 2.300-1.300.2-2-1z" fill="${c}"/>`,
  bussola: (c, d) => `<circle cx="12" cy="12" r="9.500" fill="${c}"/><path d="M12 5l2.200 7L12 19l-2.200-7z" fill="${d}"/><circle cx="12" cy="12" r="1.200" fill="${c}"/><path d="M4.500 12h2M17.500 12h2" stroke="${d}" stroke-width="1.300"/>`,
  pata: (c, d) => `<path d="M12 11q4 0 6 5 1 4.500-3 4.500-1.500 0-3-.8-1.500.8-3 .8-4 0-3-4.500 2-5 6-5z" fill="${c}"/><g fill="${c}"><ellipse cx="4.500" cy="10.500" rx="2.200" ry="3"/><ellipse cx="9" cy="5.500" rx="2.300" ry="3.200"/><ellipse cx="15" cy="5.500" rx="2.300" ry="3.200"/><ellipse cx="19.500" cy="10.500" rx="2.200" ry="3"/></g>`,
  grades: (c, d) => `<rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="${c}" stroke-width="2.400"/><path d="M8 3v18M12 3v18M16 3v18" stroke="${c}" stroke-width="2.100"/>`,
  ancora: (c, d) => `<circle cx="12" cy="4.500" r="2.300" fill="none" stroke="${c}" stroke-width="2"/><path d="M12 7v14M7.500 10h9" stroke="${c}" stroke-width="2.300"/><path d="M3 13q1 8 9 8t9-8" stroke="${c}" stroke-width="2.400" fill="none"/><path d="M1.500 15.500L3 11.500l3.500 2.500zM22.500 15.500L21 11.500 17.500 14z" fill="${c}"/>`,
  ramo: (c, d) => `<path d="M4 21Q14 16 19 3" stroke="${c}" stroke-width="1.800" fill="none"/><g fill="${c}"><path d="M8 18.500q-5-1-5-5.500 5 .5 5 5.500zM12 15q-5-2-4-7 5 1.500 4 7zM15.500 10.500q-4-2.500-2-7 4 2.500 2 7zM10 17q5 2 8-2-4.500-2.500-8 2zM14 12.500q5 .5 6.500-4-5-1-6.500 4z"/></g>`,
  corvo: (c, d) => `<path d="M22 7q-2-3.500-6-3.500-3.500 0-4.500 4Q9 12 2 16l6 .5-1.500 4.500 4-2.500q8 .5 9-9z" fill="${c}"/><circle cx="16.800" cy="7" r="1.100" fill="${d}"/><path d="M11 18l-1 4M13.500 18l0 4" stroke="${c}" stroke-width="1.300"/>`,
  casa: (c, d) => `<path d="M12 3l10 8.500h-3V21H5v-9.500H2z" fill="${c}"/><rect x="10" y="14" width="4" height="7" fill="${d}"/>`
};
})();
