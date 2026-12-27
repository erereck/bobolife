/* BoboLife — cadeia e recomeço: o tribunal jogável, a cela, os dias que valem, a vida lá fora, a fuga em capítulos,
   a inocência provada e o primeiro dia na rua. Prefixo pz_ · estado em G.pz (compacto).
   CARREGAR DEPOIS de crime.js, heist.js, livro.js, home.js e mini3.js, e ANTES de diario.js.

   Como conversa com o resto:
   · G.prison continua com os mesmos campos (left, total, crime, respect, name, served, gang). Aqui só se acrescenta
     G.prison.pz = 1 (a cela já foi montada) e G.prison.inj = 1 (condenação injusta).
   · K.imprison, K.trial, K.parole, K.review, K.escape, K.prisonView e K.prisonPeople (crime.js) e H.trial (heist.js) são
     trocados ou embrulhados em tempo de execução. A chance de base do julgamento é a mesma de sempre: cada escolha soma ou
     tira em relação à média das opções daquela hora, então quem resolve no automático ou responde sem ler tem a chance antiga.
   · B.sys.prisao.injusto(G, { anos, crime }) começa uma condenação injusta (serve para vidas prontas). */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys || !B.sys.crime) return;
const K = B.sys.crime;
const PZ = B.sys.prisao = {};
const UI = () => B.ui;
const esc = B.esc;
const P$ = x => B.price(x), R$ = v => B.fmt(v);

// ---------- palavras ----------
const g = (m, f) => B.g(m, f), o = () => B.o();
const pg = (p, m, f) => (p && p.g === 'f' ? f : m);
const op = p => pg(p, 'o', 'a');
const ele = p => pg(p, 'ele', 'ela'), Ele = p => pg(p, 'Ele', 'Ela'), dele = p => pg(p, 'dele', 'dela');
const F = p => B.first(p);
const cap = s => B.cap(String(s || ''));
const baixa = s => String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1);
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');
const pl = (n, s, p) => `${B.num(n)} ${n === 1 ? s : p}`;
const seu = p => `${pg(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}`;
const UNICO = ['mae', 'pai', 'conjuge', 'noivo', 'namorado'];
const quem = p => (UNICO.includes(p.rel) ? seu(p) : `${seu(p)} ${F(p)}`);
const val = (x, ...a) => (typeof x === 'function' ? x(...a) : x);
// frase que não se repete na vida; a entrada pode ser função e devolver falso quando não serve
const vary = (k, arr, ...a) => {
  for (let i = 0; i < 8; i++) { const t = val(B.freshPick('pz_' + k, arr), ...a); if (t) return t; }
  for (const x of arr) { const t = val(x, ...a); if (t) return t; }
  return '';
};
const nomeG = (gen, G = B.G) => B.freshName(gen, (G && G.country) || 'BR');

// ---------- estado ----------
const st = (G = B.G) => { if (!G.pz || typeof G.pz !== 'object') G.pz = {}; return G.pz; };
PZ.st = st;
const juv = (G = B.G) => !!K.juv(G);
const fragil = G => G.me.age >= 70 || G.me.hea < 30;
const livre = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const perto = (G, p) => { try { return B.sys.home && B.sys.home.perto ? B.sys.home.perto(G, p) : true; } catch (e) { return true; } };
const presente = p => !!p && p.alive && !p.away;
const bom = (G, d = 1) => { G.flags.goodBehavior = (G.flags.goodBehavior || 0) + d; };
const resp = d => { const P = B.G.prison; if (P) P.respect = B.clamp((P.respect || 0) + d); };
const keep = r => Object.assign({ keep: true }, r);
const minisOff = () => { try { return !!(B.m3 && B.m3.off && B.m3.off()); } catch (e) { return false; } };
const cartas = P => (P && P.ag ? 'longe' : '');

// ======================================================================
// 1. O TRIBUNAL
// Cada passo tem 3 ou 4 respostas. Quem julga tem um gosto, e a pista está na cena de abertura; a testemunha tem um furo,
// e o furo está na fala dela. Etiquetas das respostas: f fatos · c coração · h humildade · r riso · b brevidade.
// ======================================================================
const JUIZ = [
  { k: 'relogio', q: { b: 2, f: 1, c: -1 },
    cena: j => `${j.Oj} ${j.n} olhou o relógio duas vezes antes de sentar. Na mesa, uma marmita esfriando.`,
    bom: j => [`${j.Oj} tampou a marmita de volta, satisfeit${j.o}.`, `${j.Oj} olhou o relógio e gostou do que viu.`],
    ruim: j => [`${j.Oj} levantou a tampa da marmita, cheirou e suspirou.`, `O relógio da parede fez mais barulho que antes.`],
    solto: () => `"Absolvid${o()}. E ainda dá tempo de almoçar."`, preso: () => `"Condenad${o()}. O almoço, pelo visto, vai ser frio para todo mundo."` },
  { k: 'netos', q: { c: 2, h: 1, b: -1 },
    cena: j => `${j.Oj} ${j.n} tem nove porta-retratos na mesa, todos de netos, e virou um deles para você ver.`,
    bom: j => [`${j.Oj} ajeitou um porta-retrato e sorriu de leve.`, `${j.Oj} tirou os óculos para limpar. Demorou limpando.`],
    ruim: j => [`${j.Oj} virou um porta-retrato para baixo.`, `${j.Oj} olhou para a foto do neto mais velho, como quem pede paciência.`],
    solto: () => `"Vá para casa. E ligue para a sua avó, que eu sei como é."`, preso: () => '"Eu condeno com pena. Nos dois sentidos."' },
  { k: 'prof', q: { f: 2, b: 0.5, r: -1 },
    cena: j => `${j.Oj} ${j.n} deu aula de português por vinte anos e está com uma caneta vermelha na mão.`,
    bom: j => [`${j.Oj} escreveu alguma coisa na margem. Parecia um "muito bem".`, `A caneta vermelha ficou parada. É bom sinal.`],
    ruim: j => [`${j.Oj} circulou uma palavra em vermelho. Depois circulou a frase.`, `Deu para ouvir a caneta vermelha daqui.`],
    solto: () => `"Absolvid${o()}. A denúncia tinha onze erros de concordância e um de pessoa."`, preso: () => `"Condenad${o()}. Vai ter tempo para ler. Leia."` },
  { k: 'riso', q: { r: 2, c: 0.5 },
    cena: j => `${j.Oj} ${j.n} está mordendo a caneta para não rir desde que leu a denúncia em voz alta.`,
    bom: j => [`${j.Oj} tossiu para disfarçar. Ninguém acreditou na tosse.`, `${j.Oj} se abaixou para pegar uma caneta que não tinha caído.`],
    ruim: j => [`${j.Oj} parou de achar graça.`, `O sorriso d${j.oj} foi embora sem se despedir.`],
    solto: j => `leu a absolvição depressa e saiu da sala. Do corredor, deu para ouvir a gargalhada.`, preso: () => 'leu a sentença com a cara séria, e pela primeira vez na tarde ninguém teve vontade de rir.', fala: 0 },
  { k: 'lupa', q: { f: 2, h: 1, r: -2 },
    cena: j => `${j.Oj} ${j.n} leu o processo inteiro, inclusive o verso das folhas, e trouxe uma régua.`,
    bom: j => [`${j.Oj} passou a régua embaixo da frase e anotou.`, `${j.Oj} voltou uma folha, conferiu e fez que sim.`],
    ruim: j => [`${j.Oj} voltou três folhas e franziu a testa.`, `${j.Oj} mediu a sua resposta com a régua. Faltou um pedaço.`],
    solto: () => `"Faltam provas na folha 112 e sobram dúvidas em todas as outras. Absolvid${o()}."`, preso: () => `"Está tudo na folha 87. Condenad${o()}."` },
  { k: 'novela', q: { c: 2, r: 0.5, f: -1 },
    cena: j => `${j.Oj} ${j.n} suspirou no meio da denúncia e perguntou se tinha triângulo amoroso.`,
    bom: j => [`${j.Oj} levou a mão ao peito.`, `${j.Oj} chegou a cadeira mais para a frente, para não perder nada.`],
    ruim: j => [`${j.Oj} conferiu o celular por baixo da mesa.`, `${j.Oj} bocejou de boca fechada, com muita educação.`],
    solto: () => `fez uma pausa tão comprida que alguém gritou "fala logo!". E falou: "INOCENTE."`, preso: () => 'fez uma pausa comprida. Quem vê novela sabe que pausa dessas é coisa ruim.', fala: 0 },
  { k: 'cafe', q: { h: 2, b: 1.5, r: -2 },
    cena: j => `${j.Oj} ${j.n} largou o café na segunda-feira. Hoje é quinta. O escrivão está falando baixinho.`,
    bom: j => [`${j.Oj} desfranziu a testa pela primeira vez na semana.`, `${j.Oj} até encostou na cadeira.`],
    ruim: j => [`${j.Oj} olhou para a garrafa térmica do escrivão como quem perdoa um ex.`, `${j.Oj} apertou os olhos. O escrivão parou de respirar.`],
    solto: () => `"Absolvid${o()}. Escrivão, me passa esse café. Eu desisto de desistir."`, preso: () => `"Condenad${o()}. E ninguém me ofereça café."` },
  { k: 'estreia', q: { h: 1.5, f: 1, c: 0.5, r: -0.5 },
    cena: j => `É o primeiro dia de trabalho d${j.oj} ${j.n}. A toga ainda tem o vinco da embalagem.`,
    bom: j => [`${j.Oj} respirou aliviad${j.o} e ticou um item de uma lista.`, `${j.Oj} agradeceu a resposta. Depois lembrou que não precisava.`],
    ruim: j => [`${j.Oj} procurou no manual o que fazer numa hora dessas.`, `${j.Oj} olhou para o escrivão, que olhou para o teto.`],
    solto: () => `bateu o martelo com tanta vontade que a cabeça do martelo voou. "Absolvid${o()}!"`, preso: () => 'leu a sentença com a voz tremendo. Depois do expediente, ligou para a mãe.', fala: 0 },
  { k: 'bairro', q: { h: 1.5, c: 1, f: 0.5, b: 0.5 },
    cena: j => `${j.Oj} ${j.n} cresceu perto da sua rua e corrigiu o nome da travessa na denúncia antes de começar.`,
    bom: j => [`${j.Oj} balançou a cabeça devagar, como quem conhece essa esquina.`, `${j.Oj} quase disse "eu sei". Não disse, mas quase.`],
    ruim: j => [`${j.Oj} cruzou os braços.`, `${j.Oj} já ouviu essa história, e contada por gente melhor.`],
    solto: () => `"Eu conheço essa rua. Ninguém enxerga nada ali de noite. Absolvid${o()}."`, preso: () => `"Eu também cresci naquela rua. Condenad${o()}, e me dói."` }
];
const novoJuiz = G => {
  const usados = st(G).ju || [], pool = JUIZ.filter(x => !usados.includes(x.k)), J = B.pick(pool.length ? pool : JUIZ);
  st(G).ju = usados.concat(J.k).slice(-4);
  const gen = B.chance(0.5) ? 'f' : 'm', t = gen === 'f' ? 'juíza' : 'juiz';
  return { J, k: J.k, g: gen, n: `${nomeG(gen, G)} ${B.lastName(G.country || 'BR')}`, t, o: gen === 'f' ? 'a' : 'o', oj: (gen === 'f' ? 'a ' : 'o ') + t, Oj: (gen === 'f' ? 'A ' : 'O ') + t };
};

// ---------- a prova de cada crime: a forte não adianta negar; a fraca não se sustenta ----------
const PROVA = {
  pichar: { t: 'O caso do muro da prefeitura', s: ['a assinatura: você pichou o próprio nome, com sobrenome', 'uma lata de tinta com a sua digital e a sua lista de compras colada embaixo'], w: ['um vídeo em que só se vê um capuz e um guarda-chuva', 'a letra do muro, comparada com um caderno seu da terceira série'] },
  furto: { t: 'O caso do casaco pesado', s: ['a câmera da loja, onde dá para ler até a estampa da sua camiseta', 'o alarme da mercadoria, que tocou no seu casaco dentro da delegacia'], w: ['uma câmera tão embaçada que podia ser você ou um manequim', 'meia nota fiscal, molhada de chuva'] },
  carteira: { t: 'O caso da carteira no metrô', s: ['a carteira, achada no bolso do seu casaco, com a foto da família da vítima', 'um passageiro que filmou tudo, na vertical, narrando'], w: ['uma pessoa que "acha que sentiu" uma mão', 'um laudo que conta 41 mãos possíveis no mesmo vagão'] },
  golpe: { t: 'O caso do número novo', s: ['vinte e três áudios, todos com a sua voz', 'o Pix, que caiu numa conta com o seu nome, o seu CPF e uma carinha feliz na descrição'], w: ['um número de celular que já foi de nove pessoas', 'o print de um print de um print'] },
  arrombar: { t: 'O caso da casa vazia', s: ['o seu RG, que caiu do bolso e ficou em cima do tapete', 'um bilhete seu na geladeira da casa: "acabou o leite"'], w: ['um vizinho que ouviu "barulho de gente"', 'um fio de cabelo que o laudo diz ser "humano ou de vassoura"'] },
  carro: { t: 'O caso do carro sumido', s: ['a foto do radar, com você ao volante olhando para a câmera', 'o banco do carro, regulado para a sua altura, com a sua garrafinha de água do lado'], w: ['alguém que viu o carro passar "rápido e azul". O carro é vermelho', 'um chaveiro que metade da cidade também tem'] },
  hack: { t: 'O caso do firewall', s: ['o login da invasão, que era o seu e-mail da escola', 'o histórico do seu computador: "como apagar histórico"'], w: ['um endereço de internet que leva a uma lan house fechada', 'um relatório de 400 páginas que nem o perito terminou'] },
  contrabando: { t: 'O caso da van', s: ['a van, estacionada na sua porta, com as caixas dentro', 'uma nota fiscal escrita à mão, com a sua letra: "tudo certo aqui"'], w: ['uma caixa vazia com cheiro de eletrônico novo', 'um recibo em nome de "Fulano de Tal"'] },
  banco: { t: 'O caso do banco', s: ['a foto do cofre, tirada na hora em que você levantou a máscara para espirrar', 'o bilhete do assalto, escrito no verso de um boleto seu'], w: ['um vídeo com oito pessoas usando a mesma máscara de palhaço', 'um sapato 40 esquecido no cofre'] },
  sonegar: { t: 'O caso do imposto esquecido', s: ['a sua declaração, em que o cachorro aparece como dependente e dentista', 'um barco no seu nome e uma renda declarada que não paga nem a boia'], w: ['uma planilha que não fecha nem contra nem a favor', 'um recibo que a chuva transformou em aquarela'] },
  mafia: { t: 'O caso da família', s: ['a foto do jantar anual, com você na segunda fileira, sorrindo', 'a agenda da firma, com o seu nome, o seu ramal e o seu aniversário'], w: ['uma escuta em que só se ouve alguém pedindo pizza', 'um guardanapo com as iniciais de meia cidade'] },
  gg: { t: 'O caso do grande golpe', s: ['a planta do lugar, desenhada no guardanapo da padaria da sua rua', 'um comparsa seu, que postou a foto da equipe na véspera'], w: ['uma luva que não serviu em ninguém da sala', 'um vídeo em que todo mundo está de peruca'] }
};
const COM_VITIMA = ['furto', 'carteira', 'golpe', 'arrombar', 'carro'];

// ---------- quem fala contra ----------
// x: quanto a resposta acerta o furo da fala (some com o gosto de quem julga)
const ACUSA = [
  { k: 'vigia', nm: 'Seu Adalto', n: 'Seu Adalto, o vigia', g: 'm', fala: '"Vi tudo da guarita, às três da manhã. Só não estava de óculos, que estavam no conserto."', ops: T => [
    { t: 'Perguntar quantos dedos você está mostrando', q: { f: 1, r: 1 }, x: 0.05, fu: 1, r: '"Quatro", ele disse, com convicção. Você estava com as mãos no bolso.' },
    { t: '"O senhor está mentindo!"', q: { h: -1 }, x: -0.05, r: 'Ele ficou magoado. Trabalha ali há vinte anos e nunca faltou. A sala ficou do lado dele.' },
    { t: 'Agradecer e não perguntar nada', q: { b: 1 }, r: 'Ele agradeceu de volta. Os óculos ficaram sem explicação.' }] },
  { k: 'cotinha', nm: 'Dona Cotinha', n: 'Dona Cotinha, da janela', g: 'f', fala: '"Eu não reparo na vida dos outros. Mas anotei tudo neste caderno, com hora e roupa."', ops: T => [
    { t: 'Pedir para ler a página daquela noite', q: { f: 1.5 }, x: 0.04, fu: 1, r: 'O caderno dizia: "Choveu. Fechei a janela às sete." O caso foi às nove.' },
    { t: `Perguntar o que o caderno diz d${T.pr.o} ${T.pr.t}`, q: { r: 2 }, r: `Ela folheou, leu em silêncio, olhou para ${T.pr.oj} e fechou o caderno. "Melhor não."` },
    { t: 'Chamar de fofoqueira', q: { h: -1.5 }, x: -0.04, r: 'Dona Cotinha abriu uma página nova e começou a escrever.' }] },
  { k: 'andar', nm: 'Rosimara', n: 'Rosimara, da loja ao lado', g: 'f', fala: '"Reconheci pelo jeito de andar. Eu reconheço todo mundo pelo jeito de andar."', ops: T => [
    { t: 'Pedir que ela reconheça o escrivão', q: { f: 1, r: 1 }, x: 0.04, fu: 1, r: 'O escrivão deu três passos. "É meu primo", ela garantiu. Não era.' },
    { t: 'Ir até a porta com um andar diferente', q: { r: 1 }, x: -0.05, r: 'Você saiu andando feito pinguim. A estenógrafa parou, pensou e digitou "pinguim".' },
    { t: `Ficar sentad${o()} e não mexer nem o pé`, q: { b: 1 }, r: 'Você não mexeu nem o pé. Sem andar, não há o que reconhecer.' }] },
  { k: 'cabo', nm: 'Nogueira', n: 'o cabo Nogueira', g: 'm', fala: '"O elemento se evadiu do local em atitude suspeita."', ops: T => [
    { t: 'Perguntar o que é "atitude suspeita"', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Andar rápido." Estava chovendo? "Estava." E o senhor? "Eu também andei rápido."' },
    { t: 'Perguntar quem é o elemento', q: { r: 1.5 }, r: '"O elemento é o cidadão." E o cidadão? "É o elemento." A sala inteira perdeu o fio.' },
    { t: 'Dizer que ele te persegue há anos', q: { c: 0.5 }, x: -0.05, r: 'Ele tinha chegado de transferência na semana anterior. Isso, infelizmente, ficou provado.' }] },
  { k: 'corrida', nm: 'Valdecir', n: 'Valdecir, motorista de aplicativo', g: 'm', fala: '"Levei a pessoa até lá. Cinco estrelas. Deu boa-noite e não bateu a porta."', ops: T => [
    { t: 'Perguntar se ele lembra do rosto', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Do rosto, não. A gente que dirige conhece as pessoas pela porta."' },
    { t: 'Agradecer as cinco estrelas', q: { r: 1.5 }, x: -0.04, r: 'Você agradeceu. Só depois percebeu o que tinha acabado de confirmar.' },
    { t: 'Mostrar como você fecha uma porta', q: { f: 0.5, r: 1 }, x: 0.01, r: 'Você foi até a porta da sala e mostrou. O fórum inteiro ouviu. "Então não foi essa pessoa", ele admitiu.' }] },
  { k: 'perita', nm: 'Dra. Hilda', n: 'Dra. Hilda, a perita', g: 'f', fala: T => (T.jv ? '"A pegada é número 38. Quase todo mundo desta sala calça 38."' : `"A pegada é número 41. ${g('O réu', 'A ré')} calça 41."`), ops: T => [
    { t: 'Perguntar que número ela calça', q: { f: 1.5, r: 0.5 }, x: 0.04, fu: 1, r: `"${T.jv ? 'Trinta e oito' : 'Quarenta e um'}", ela disse, e olhou para os próprios pés. ${cap(T.pr.oj)} também olhou para os del${T.pr.g === 'f' ? 'a' : 'e'}.` },
    { t: 'Tirar o sapato e mostrar', q: { r: 1 }, x: -0.05, r: `Era ${T.jv ? 38 : 41}. E tinha um furo na meia.` },
    { t: '"Pé não é prova."', q: { b: 1 }, r: '"Pé é começo de prova", ela respondeu. Ninguém soube o que fazer com isso.' }] },
  { k: 'pipoca', nm: 'Seu Nésio', n: 'Seu Nésio, o pipoqueiro', g: 'm', fala: '"Lembro porque pediu doce e salgada no mesmo saco. Isso a gente não esquece."', ops: T => [
    { t: 'Perguntar a que horas foi', q: { f: 1.5 }, x: 0.04, fu: 1, r: 'Foi às cinco da tarde. O caso foi às dez da noite. "Eu lembro é da pipoca", ele se defendeu.' },
    { t: 'Defender a mistura de doce com salgada', q: { r: 2 }, r: 'Você falou por dois minutos. Metade da sala concordou. A outra metade nunca mais vai te olhar do mesmo jeito.' },
    { t: 'Dizer que nunca comeu pipoca', x: -0.06, r: 'Ninguém acreditou, nem a sua defesa. Quem nunca comeu pipoca?' }] },
  { k: 'fila', nm: 'Seu Osmar', n: 'Seu Osmar, que estava na fila', g: 'm', fala: '"Era alto. Ou baixo. Mas era essa pessoa, tenho certeza. Vi de costas."', ops: T => [
    { t: 'Virar de costas e pedir que ele confirme', q: { r: 1, f: 0.5 }, x: 0.03, fu: 1, r: 'Você virou. "Olhando assim, pode ser qualquer um", ele admitiu. De costas, quase todo mundo é qualquer um.' },
    { t: '"Alto ou baixo?"', q: { f: 1.5 }, x: 0.03, fu: 1, r: `"Médio", ele decidiu. ${cap(T.pr.oj)} fechou os olhos por um instante.` },
    { t: 'Dar risada', q: { r: 0.5, h: -1.5 }, x: -0.04, r: 'Ele tinha vindo de ônibus, com a roupa de missa. A risada durou menos do que você queria.' }] },
  { k: 'grupo', nm: 'Neide', n: 'Neide, que administra o grupo do bairro', g: 'f', fala: '"Trouxe impressas as 214 mensagens do grupo sobre aquela noite."', ops: T => [
    { t: 'Pedir para ler a mensagem das nove', q: { f: 1.5 }, x: 0.04, fu: 1, r: 'Às nove, alguém tinha perguntado de quem era o gato. Seguiam-se 63 fotos do gato. Nada sobre você.' },
    { t: 'Perguntar quem manda "bom dia" às quatro da manhã', q: { r: 2 }, r: `Era ${T.pr.oj}. Mora no bairro e dorme pouco.` },
    { t: 'Contar que você silenciou o grupo', q: { b: 0.5 }, x: -0.03, r: '"Todo mundo silenciou", disse Neide, ferida. E olhou para a plateia, um por um.' }] },
  { k: 'padaria', nm: 'Seu Joca', n: 'Seu Joca, da padaria', g: 'm', fala: '"Naquela noite comprou seis pães. Quem compra seis pães está esperando gente. Achei estranho."', ops: T => [
    { t: 'Perguntar quantos pães você sempre compra', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Seis", ele disse. E ficou um tempo pensando no que tinha dito.' },
    { t: 'Perguntar se seis pães são crime', q: { r: 1.5 }, r: '"Crime é o preço", gritou alguém do fundo. Foi preciso pedir silêncio.' },
    { t: 'Dizer que foi outra pessoa que comprou', x: -0.05, r: 'Ele tinha anotado na caderneta. No seu nome. Você devia três semanas.' }] }
];
// a vítima, quando o crime teve uma: sem piada na boca dela
const VITIMA = { k: 'vitima', fala: T => `Falou baixo, sem raiva: "${B.pick(['Eu não quero vingança. Só queria que soubessem que passei três meses sem dormir direito.', 'Não é pelo dinheiro. É que agora eu olho para trás na rua, e antes eu não olhava.', 'Tinha a foto da minha mãe no meio das coisas. O resto eu compro de novo.'])}"`, ops: T => [
  { t: 'Ouvir até o fim, olhando nos olhos', q: { h: 2, c: 1 }, x: 0.04, r: 'Você não disse nada. Não tinha o que dizer, e dessa vez percebeu a tempo.' },
  { t: 'Pedir desculpa ali mesmo', q: { h: 1.5 }, x: T.def === 'negar' || T.def === 'sosia' || T.def === 'alibi' ? -0.07 : 0.03, r: T.def === 'negar' || T.def === 'sosia' || T.def === 'alibi' ? `"Desculpa", você disse. "Mas não tinha sido outra pessoa?", perguntou ${T.j.oj}. O silêncio foi comprido.` : `Você pediu desculpa. ${T.vt.n} fez que sim com a cabeça. Perdão ainda não era, mas era alguma coisa.` },
  { t: 'Dizer que você também anda dormindo mal', x: -0.08, r: 'Na plateia, alguém disse "ah, não" num volume que constou em ata.' }] };
// gente da sua vida que aceitou depor contra
const CONTRA = {
  ex: { fala: '"Comigo era igual: comia a última fatia da pizza e jurava que tinha sido eu."', ops: (T, p) => [
    { t: 'Admitir a fatia', q: { h: 1.5, r: 1 }, r: `Você admitiu a fatia, e só a fatia. ${F(p)} abriu a boca e fechou. Tinha vindo com argumento para mais meia hora.` },
    { t: 'Perguntar o que a fatia tem a ver com o caso', q: { f: 1.5 }, x: 0.03, fu: 1, r: `Nada, ${F(p)} reconheceu. Mas fez questão de que constasse.` },
    { t: 'Perguntar quem ficou com o sofá', x: -0.06, r: 'Vocês discutiram o sofá por oito minutos. A estenógrafa pediu para repetirem a cor.' }] },
  chefe: { fala: '"Sumia grampeador. Não estou acusando ninguém. Só estou dizendo que sumia grampeador."', ops: (T, p) => [
    { t: 'Devolver o grampeador que está na sua mochila', q: { r: 1.5, h: 0.5 }, x: -0.04, r: 'Você tirou o grampeador da mochila e devolveu. Sinceridade também tem hora.' },
    { t: 'Perguntar quantas vezes você chegou tarde', q: { f: 1.5 }, x: T.perf >= 55 ? 0.05 : -0.06, fu: T.perf >= 55 ? 1 : 0, r: T.perf >= 55 ? `"Nenhuma", ${F(p)} teve que dizer. E completou, olhando para o chão: "Segunda-feira faz falta."` : `${F(p)} tirou uma lista do bolso. Era frente e verso.` },
    { t: 'Não perguntar nada', q: { b: 1 }, r: `${F(p)} saiu e, na passagem, conferiu se a mesa tinha grampeador.` }] },
  inimigo: { fala: '"Esperei muito por este dia. Passei até a camisa."', ops: (T, p) => [
    { t: 'Elogiar a camisa', q: { r: 1.5, h: 1 }, r: `"Obrigad${op(p)}", ${ele(p)} disse, sem querer. A raiva perdeu o embalo e não voltou.` },
    { t: `Perguntar o que ${ele(p)} viu`, q: { f: 2 }, x: 0.03, fu: 1, r: 'Não tinha visto nada. Veio "pelo conjunto da obra".' },
    { t: 'Responder à altura', x: -0.06, r: `Vocês dois falaram ao mesmo tempo por três minutos. Quem julgava anotou só a palavra "nossa".`.replace('Vocês dois', B.gpar(p, 'Vocês dois', 'Vocês duas')) }] },
  sogro: { fala: '"Eu avisei. No casamento, eu avisei. Tem vídeo."', ops: (T, p) => [
    { t: `Dizer que ${ele(p)} tinha razão sobre o bufê`, q: { h: 1.5, r: 1 }, x: 0.02, r: `Era uma discussão antiga. ${F(p)} amoleceu na cadeira: "Aquele bufê foi um absurdo."` },
    { t: 'Perguntar o que o vídeo prova', q: { f: 1.5 }, x: 0.02, fu: 1, r: `O vídeo prova que ${ele(p)} avisou. Avisou o quê, ninguém descobriu: a banda estava alta.` },
    { t: 'Pedir para passarem o vídeo', q: { r: 1.5 }, x: -0.05, r: 'Passaram o vídeo. Você dança no minuto quatro. Não ajudou.' }] },
  irmao: { fala: '"Quando a gente era criança, quebrou o vaso e botou a culpa no cachorro. O cachorro estava viajando com o meu tio."', ops: (T, p) => [
    { t: 'Pedir desculpa pelo cachorro', q: { h: 1.5, c: 1 }, r: `"Ele não merecia", você disse. ${F(p)} segurou o riso, depois segurou outra coisa.` },
    { t: `Perguntar se ${ele(p)} viu algo desta vez`, q: { f: 2 }, x: 0.03, fu: 1, r: 'Desta vez, não. Desta vez só tinha o vaso para contar.' },
    { t: 'Contar quem quebrou a janela em seguida', q: { r: 1 }, x: -0.05, r: 'O julgamento virou almoço de domingo. Só faltou alguém mandar os dois para o quarto.'.replace('os dois', B.gpar(p, 'os dois', 'as duas')) }] },
  rival: { fala: (T, p) => `"A gente disputa tudo há ${B.anos(Math.max(1, B.G.year - ((B.G.rv && B.G.rv.y0) || B.G.year - 9)))}. Se fosse coisa ${g('dele', 'dela')}, estaria mais bem-feita."`, ops: (T, p) => [
    { t: 'Aceitar o elogio e sentar', q: { b: 1.5, r: 0.5 }, x: 0.04, fu: 1, r: `Foi a coisa mais gentil que ${F(p)} já disse sobre você, e disse sob juramento.` },
    { t: '"Eu faria melhor mesmo."', q: { r: 1 }, x: -0.07, r: 'Você ouviu a própria frase na metade do caminho. Era tarde.' },
    { t: `Perguntar por que ${ele(p)} veio`, q: { c: 2 }, r: `${F(p)} não respondeu. Mas, na hora de sentar, procurou cadeira na sua fileira, longe da acusação.` }] },
  rival2: { fala: '"Já testemunhei contra essa pessoa uma vez. Hoje eu trouxe gráfico."', ops: (T, p) => [
    { t: 'Pedir para ver o gráfico', q: { r: 1.5, f: 0.5 }, x: 0.02, fu: 1, r: 'O gráfico tinha dois eixos, cinco cores e nenhum dado sobre aquela noite. Estava bonito, isso todos reconheceram.' },
    { t: `Dizer que vai sentir falta ${dele(p)} na prisão`, q: { c: 2 }, x: 0.01, r: `${F(p)} largou a caneta do gráfico. "Contra quem eu vou jogar na quinta?", perguntou, para ninguém.` },
    { t: 'Corrigir uma conta do gráfico', q: { f: 1 }, x: -0.06, r: 'A conta estava certa. Você ficou de pé, com o dedo no gráfico, o tempo exato para todo mundo ver.' }] }
};

// ---------- quem fala a favor ----------
// d: a pista na hora de escolher · fala: o depoimento · ops: o que fazer com ele
const bichoDe = p => p.species || 'Cachorro';
const DEFENDE = [
  { k: 'mae1', rel: ['mae'], d: 'Trouxe uma pasta com todos os seus boletins', fala: p => `"Excelência, esta pessoa devolvia troco. Está aqui: segunda série, comportamento ótimo. Conversava um pouco, mas com educação."`, ops: (p, T) => [
    { t: 'Deixar ela mostrar a pasta inteira', q: { c: 2, b: -1.5 }, r: 'Foram quarenta minutos. No desenho do Dia das Mães, alguém da acusação assoou o nariz.' },
    { t: 'Agradecer e parar por aí', q: { b: 1.5, c: 0.5 }, r: `Ela fechou a pasta devagar. Deixou um boletim em cima da mesa d${T.j.oj}, "para o caso".` },
    { t: 'Perguntar se você já aprontou alguma', q: { f: 0.5 }, x: -0.06, r: '"Só aquela vez do..." Ela olhou para você. "Ah, não era para..." Olhou de novo. "Nunca."' }] },
  { k: 'mae2', rel: ['mae'], d: 'Não dorme desde a intimação e vai dizer o que pensa', fala: p => `"Eu sei quem eu criei. Se fez, vai me ouvir em casa, e a Justiça perto disso vai parecer férias. Mas gente ruim não é."`, ops: (p, T) => [
    { t: 'Perguntar como era a casa de vocês', q: { c: 2 }, r: 'Ela contou do varal, da sopa de letrinhas e do dia em que faltou luz e você segurou a vela. Ninguém conferiu o relógio.' },
    { t: 'Pedir que ela não conte o que vai acontecer em casa', q: { r: 2 }, r: '"Conto depois", ela disse. A sala inteira ficou com um pouco de medo por você.' },
    { t: '"Desculpa, mãe."', q: { h: 2 }, x: T.def === 'negar' && T.tipo === 'crime' ? -0.03 : 0.01, r: 'Você falou baixo, mas o microfone estava ligado. Ela fez que sim com a cabeça e olhou para o teto.' }] },
  { k: 'pai1', rel: ['pai', 'padrasto'], d: p => 'Veio de paletó emprestado. Fala pouco', fala: p => `"Eu não sei falar bonito. Ensinei a dar bom-dia, a pagar o que deve e a não mexer no que é dos outros. ${T0() === 'crime' ? 'Duas eu garanto."' : 'As três eu garanto."'}`, ops: (p, T) => [
    { t: 'Perguntar pelo bom-dia', q: { r: 1.5, c: 0.5 }, r: `"Nunca falhou", ${ele(p)} disse. "Dá bom-dia até para poste." Constou em ata: poste.` },
    { t: 'Dizer que você ainda lembra das três', q: { h: 1.5, c: 1 }, r: `${cap(ele(p))} ajeitou a manga do paletó, que era comprida. Você nunca tinha visto essa pessoa sem saber onde pôr a mão.`.replace('essa pessoa', seu(p)) },
    { t: 'Agradecer e deixar sentar', q: { b: 1.5 }, x: 0.01, r: `Foi o depoimento mais curto do dia. ${cap(ele(p))} parecia ter ensaiado mais.` }] },
  { k: 'avo1', rel: ['avo'], d: 'Só aceitou vir se pudesse servir bolo', fala: p => `"Fazer uma coisa dessas? ${g('Meu neto', 'Minha neta')} não mata nem formiga. Come mais um pedacinho, excelência, que a senhora está abatida."`.replace('a senhora', T1().g === 'f' ? 'a senhora' : 'o senhor').replace('abatida', T1().g === 'f' ? 'abatida' : 'abatido'), ops: (p, T) => [
    { t: 'Deixar servir o bolo', q: { c: 1.5, r: 1, b: -1 }, r: 'O bolo passou até pela mesa da acusação. É difícil acusar alguém de boca cheia.' },
    { t: 'Perguntar sobre aquela noite', q: { f: 1.5 }, x: p.int >= 55 ? 0.04 : -0.05, r: p.int >= 55 ? `${F(p)} lembrou a hora, o programa que passava na TV e quem ligou. Memória de quem joga buraco a dinheiro.` : `${F(p)} contou aquela noite com todos os detalhes. Era outra noite, de outro ano.` },
    { t: 'Explicar que quem julga não pode aceitar bolo', q: { f: 1, h: 1 }, r: `"Então fica para depois", disse ${F(p)}, e deixou o prato onde estava. O prato foi olhado a tarde toda.` }] },
  { k: 'tio1', rel: ['tio'], d: 'Quer ajudar. Esse é o risco', fala: p => '"Nunca! Jamais! Quer dizer, desde aquela vez do jipe, nunca mais."', ops: (p, T) => [
    { t: '"Sem mais perguntas, excelência."', q: { b: 1.5 }, x: 0.05, r: `${F(p)} ainda dizia "mas o jipe foi devolvido" quando desligaram o microfone.` },
    { t: `"Que jipe, ${pg(p, 'tio', 'tia')}?"`, q: { r: 2 }, x: -0.06, r: `Era um jipe de verdade. Tinha fotos. ${F(p)} trouxe as fotos.` },
    { t: 'Explicar que o jipe era de pedal', q: { f: 1, c: 0.5 }, x: 0.01, r: `Era. Você tinha seis anos e devolveu no dia seguinte. "Foi o que eu disse!", insistiu ${F(p)}.` }] },
  { k: 'tio2', rel: ['tio', 'cunhado'], d: 'Passou a noite decorando um texto', fala: p => '"Venho por meio desta. Testemunhar. Que a pessoa. Vírgula. É de bem. Ponto."', ops: (p, T) => [
    { t: 'Pedir que largue o papel', q: { c: 2 }, x: 0.02, r: `Sem o papel, ${F(p)} contou do dia em que você atravessou a cidade para trocar uma lâmpada. Ninguém tinha pedido.` },
    { t: 'Deixar ler até o fim', q: { r: 1.5, b: -1.5 }, r: 'O texto tinha quatro páginas e um "vide verso". No verso tinha uma receita de pudim, que também foi lida.' },
    { t: 'Perguntar quem escreveu', x: -0.06, r: `"Foi você, ontem à noite. Não lembra?"` }] },
  { k: 'irm1', rel: ['irmao'], d: p => (p.bond >= 60 ? 'Te defende desde o recreio' : 'Veio, mas avisou que não vai mentir'), fala: p => '"A gente brigou a infância inteira e nunca sumiu nada meu. Só o lugar na janela."', ops: (p, T) => [
    { t: 'Devolver o lugar na janela, em público', q: { r: 1.5, c: 1 }, r: `Você devolveu o lugar na janela. ${F(p)} pediu para constar. Constou.` },
    { t: 'Perguntar onde você estava naquela noite', q: { f: 2 }, x: p.bond >= 60 ? 0.03 : -0.06, r: p.bond >= 60 ? `"Em casa. Eu liguei às dez para reclamar do trabalho e fiquei uma hora." ${F(p)} trouxe o registro da ligação. Uma hora e quatro minutos.` : `${F(p)} respirou fundo: "Eu disse que não ia mentir." E não mentiu.` },
    { t: 'Agradecer e encerrar', q: { b: 1 }, r: `${F(p)} saiu e te deu um tapa no ombro no caminho. Doeu um pouco. Era carinho.` }] },
  { k: 'primo1', rel: ['primo'], d: 'Vai falar. Muito', fala: p => '"Se foi, foi sem querer. Se foi querendo, tinha motivo. Se não tinha motivo, então não foi."', ops: (p, T) => [
    { t: 'Pedir para resumir', q: { b: 1.5 }, x: 0.03, r: '"Não foi", resumiu. Podia ter começado por aí.' },
    { t: 'Deixar terminar o raciocínio', q: { r: 2, b: -1 }, r: `${F(p)} chegou à conclusão de que ninguém nunca fez nada. Teve gente que anotou.` },
    { t: 'Perguntar qual das três', x: -0.06, r: `${F(p)} pensou com sinceridade. "A do meio", disse. Era a pior.` }] },
  { k: 'par1', nc: 1, rel: ['conjuge', 'noivo', 'namorado'], cond: p => p.bond >= 55, d: 'Veio com a roupa que você deu', fala: p => '"Eu conheço. Ronca, esquece a toalha na cama e não sabe mentir. Se tivesse feito, eu saberia antes da polícia."', ops: (p, T) => [
    { t: 'Perguntar se você fala dormindo', q: { r: 1 }, x: -0.05, r: `"Fala." E o que diz? "Senha de banco, às vezes." ${cap(T.pr.oj)} anotou.` },
    { t: 'Prometer recolher a toalha', q: { r: 1.5, h: 1 }, r: `Ficou registrado em ata, com data. ${F(p)} já pediu uma cópia.` },
    { t: `Só olhar para ${ele(p)}`, q: { c: 2 }, r: 'Ninguém disse nada por uns segundos. O escrivão ficou sem saber o que digitar e digitou reticências.' }] },
  { k: 'par2', nc: 1, rel: ['conjuge', 'noivo', 'namorado'], cond: p => p.bond < 55, d: 'Veio. Já é alguma coisa', fala: p => '"Vim porque me chamaram. O que eu sei é que naquela noite o jantar esfriou."', ops: (p, T) => [
    { t: 'Perguntar a que horas esfriou', q: { f: 2 }, x: 0.02, r: '"Às nove e quinze. Eu fiquei olhando." Era uma informação precisa e, no fundo, sobre outro assunto.' },
    { t: 'Pedir desculpa pelo jantar', q: { h: 1.5, c: 1 }, x: 0.02, r: `${F(p)} não esperava. Ajeitou a bolsa no colo e disse: "Estava bom, sabe? Era o que você gosta."` },
    { t: 'Dizer que a comida já não estava quente', x: -0.08, r: `Alguém na plateia disse "vixe". ${F(p)} pediu para trocar de cadeira.` }] },
  { k: 'filho1', rel: ['filho', 'enteado'], cond: p => p.age >= 12, d: 'Pediu para vir. Você não queria', fala: p => `"Em casa, quem me ensinou a devolver as coisas foi ${g('esse homem', 'essa mulher')} aí."`, ops: (p, T) => [
    { t: `Dizer que tem orgulho ${pg(p, 'dele', 'dela')}`, q: { c: 2, h: 0.5 }, r: `${F(p)} respondeu "eu também", rápido, olhando para o chão. Era tudo o que tinha para ser dito naquela sala.` },
    { t: `Pedir que ${ele(p)} espere lá fora`, q: { h: 1.5, b: 1 }, x: 0.01, r: `Tem coisa que filho não precisa ouvir. ${T.j.Oj} concordou e mandou trazerem uma água.` },
    { t: 'Aproveitar e perguntar da prova de matemática', q: { r: 1.5 }, x: -0.03, r: `"${p.age < 20 ? 'Tirei seis' : 'Isso faz anos'}", disse ${F(p)}. O escrivão riu e pediu desculpa.` }] },
  { k: 'cau1', so: 'causa', rel: ['amigo', 'melhoramigo'], d: 'Veio de longe e não sabe do que se trata', fala: p => '"Eu não vi nada, não sei de nada e moro a dois ônibus daqui. Mas estou do lado certo da sala."', ops: (p, T) => [
    { t: 'Agradecer a viagem', q: { h: 1.5, c: 1 }, r: `"De nada", disse ${F(p)}. "É a terceira sala que eu entro hoje. Nas outras duas eu também te defendi."` },
    { t: 'Perguntar como é ter você de vizinhança', q: { r: 1.5 }, x: -0.04, r: `"Não sei. Eu escolhi morar longe." ${F(p)} voltou para o lugar achando que tinha ajudado.` },
    { t: 'Pedir que fale de você', q: { c: 2 }, x: 0.01, r: `${F(p)} contou da mudança que você ajudou a carregar: quatro andares, sem elevador, com geladeira. A sala inteira sentiu o peso.` }] },
  { k: 'cau2', so: 'causa', rel: ['conjuge', 'noivo', 'namorado'], d: 'Avisou no carro que vai ser imparcial', fala: p => '"Eu já pedi desculpa ao quarteirão inteiro por muita coisa. Por esta, eu queria ouvir os dois lados."', ops: (p, T) => [
    { t: 'Perguntar quem começou', q: { f: 1 }, x: -0.05, r: `"Você." Foi rápido. ${F(p)} ainda emendou: "Mas com motivo."` },
    { t: 'Pedir que conte do bolo de Natal', q: { c: 2 }, x: 0.01, r: 'Todo Natal, vocês levam um pedaço de bolo para a rua inteira, inclusive para quem processa. Teve gente olhando para o chão.' },
    { t: 'Agradecer e encerrar', q: { b: 1.5 }, x: 0.01, r: `${F(p)} voltou para o lugar com um olhar de "a gente conversa em casa".` }] },
  { k: 'ami1', nc: 1, rel: ['amigo', 'melhoramigo'], cond: p => !p.pzk && p.int < 60, d: 'Ensaiou com você e já esqueceu tudo', fala: p => '"A gente estava junto. No cinema. Não, no boliche. No cinema do boliche."', ops: (p, T) => [
    { t: 'Cortar antes que piore', q: { b: 1.5 }, x: 0.05, r: `Você agradeceu com a palavra "suficiente". ${F(p)} saiu achando que tinha ido muito bem.` },
    { t: 'Perguntar que filme era', q: { r: 1.5 }, x: -0.08, r: `"O do pino", disse ${F(p)}. Fez-se um silêncio de respeito.` },
    { t: 'Pedir que conte como vocês se conheceram', q: { c: 2 }, x: 0.01, r: `Essa história ${F(p)} sabe de cor, porque é verdade. Dava para ver a diferença.` }] },
  { k: 'ami2', nc: 1, rel: ['amigo', 'melhoramigo'], cond: p => !p.pzk && p.int >= 60, d: 'Guarda a nota fiscal de tudo', fala: p => '"Naquela noite, às 22h14, dividimos uma porção de mandioca. Tenho o comprovante. Paguei a minha parte e a de todo mundo."', ops: (p, T) => [
    { t: 'Entregar o comprovante', q: { f: 2 }, x: 0.02, r: 'O comprovante passou de mão em mão. Tinha hora, mesa e uma mancha de óleo, que deu credibilidade.' },
    { t: 'Prometer pagar a sua parte', q: { r: 1.5, h: 1 }, r: `${F(p)} pediu que isso também constasse em ata. Constou, com o valor.` },
    { t: 'Perguntar por que só pediram mandioca', q: { r: 0.5 }, x: -0.05, r: `"Porque alguém disse que estava sem dinheiro", disse ${F(p)}. ${cap(T.pr.oj)} levantou a cabeça.` }] },
  { k: 'cela', rel: ['amigo', 'melhoramigo'], cond: p => !!p.pzk, d: 'Dividiu cela com você, e vai contar isso', fala: p => `"Eu conheci na prisão. No Natal, tinha um bolo para três, e quem partiu foi ${g('ele', 'ela')}. Partiu certo no meio, medindo com barbante."`, ops: (p, T) => [
    { t: 'Deixar contar a história do barbante', q: { c: 2, r: 0.5 }, x: 0.01, r: 'A história do barbante levou dez minutos. No fim, tinha gente com vontade de bolo e de chorar.' },
    { t: '"Sem mais perguntas."', q: { b: 1.5 }, x: 0.02, r: `${F(p)} levantou, abotoou o paletó e deu boa-tarde para cada um dos agentes, pelo nome.` },
    { t: 'Perguntar o que mais aconteceu lá', q: { f: 0.5 }, x: -0.05, r: `${F(p)} pensou. "É melhor parar no bolo", disse. Todo mundo reparou.` }] },
  { k: 'trab1', rel: ['chefe', 'colega'], d: 'Vai falar do seu crachá', fala: p => '"Eu nunca vi essa pessoa roubar nem o ar-condicionado dos outros. E olha que a gente briga pelo ar-condicionado."', ops: (p, T) => [
    { t: 'Perguntar em quantos graus fica o ar', q: { r: 2 }, r: `"Vinte e três." A plateia se dividiu. ${T.j.Oj} teve que pedir ordem.` },
    { t: 'Pedir a folha de ponto', q: { f: 2 }, x: T.perf >= 55 ? 0.03 : -0.05, r: T.perf >= 55 ? 'A folha de ponto era bonita de ver. Até o horário de almoço batia.' : 'A folha de ponto apareceu. Foi pedida, foi lida, e era melhor não ter sido.' },
    { t: 'Agradecer e encerrar', q: { b: 1 }, x: 0.01, r: `${F(p)} voltou para a firma a tempo da reunião das três. Era o objetivo.` }] },
  { k: 'cao', rel: ['pet'], cond: p => bichoDe(p) === 'Cachorro', d: 'Testemunha de caráter, de coleira nova', fala: p => `${F(p)} entrou, cheirou a toga de quem julga, deu duas voltas e deitou em cima do seu pé.`, ops: (p, T) => [
    { t: `Deixar ${F(p)} em paz`, q: { c: 2 }, x: 0.01, r: 'Ficou ali até o fim. De vez em quando, suspirava. Os suspiros constaram em ata.' },
    { t: 'Pedir a pata', q: { r: 2 }, x: -0.01, r: `${F(p)} deu a pata. Para a acusação.` },
    { t: 'Mostrar as notas da ração', q: { f: 1.5, h: 0.5 }, x: 0.01, r: 'Doze meses, doze notas de ração, nenhuma atrasada. É difícil ter isso e ser de todo mau.' }] },
  { k: 'gato', rel: ['pet'], cond: p => bichoDe(p) === 'Gato', d: p => `Testemunha de caráter. Veio ${pg(p, 'contrariado', 'contrariada')}`, fala: p => `${F(p)} saiu da caixa, olhou para todo mundo, subiu na mesa e sentou em cima da prova principal.`, ops: (p, T) => [
    { t: 'Não mexer', q: { b: 1, r: 1 }, x: 0.03, r: `A prova principal ficou debaixo ${pg(p, 'do gato', 'da gata')} por uma hora. Ninguém teve coragem. A audiência seguiu sem ela.` },
    { t: 'Fazer carinho enquanto fala', q: { c: 2 }, r: `${F(p)} ronronou no microfone. A estenógrafa digitou "rrrrr".` },
    { t: `Tirar ${F(p)} de cima do papel`, q: { f: 1 }, x: -0.04, r: 'Você tem três arranhões e a prova tem dois furos. A acusação ficou com os dois.' }] },
  { k: 'papag', rel: ['pet'], cond: p => bichoDe(p) === 'Papagaio', d: 'Fala. Ninguém sabe o quê', fala: p => `${F(p)} olhou para a sala, inflou o peito e disse, com a sua voz: "Cadê o boleto? Cadê o boleto?"`, ops: (p, T) => [
    { t: 'Responder que o boleto está pago', q: { f: 1.5, h: 0.5 }, x: 0.02, r: `Você mostrou o comprovante. ${F(p)} ficou em silêncio pela primeira vez em anos.` },
    { t: 'Cobrir a gaiola', q: { b: 1.5 }, r: 'De baixo do pano, ainda deu para ouvir: "Excelência é a vovozinha". Ninguém soube quem ensinou.' },
    { t: 'Deixar falar', q: { r: 2 }, x: -0.03, r: `${F(p)} contou a sua semana inteira, com efeitos sonoros. A parte do micro-ondas foi muito fiel.` }] }
];
// quando não tem ninguém na cadeira das testemunhas
const NINGUEM = { k: 'ninguem', ops: T => [
  { t: `Falar por você mesm${o()}`, q: { c: 1, h: 1 }, x: 0.02, r: 'Você sentou na cadeira das testemunhas e falou de si como quem fala de uma pessoa que conhece há pouco tempo.' },
  { t: '"Não tenho testemunhas, excelência."', q: { b: 2 }, r: 'Você disse de pé, sem baixar a cabeça. A cadeira vazia ficou ali, fazendo o papel dela.' },
  { t: 'Chamar o escrivão', q: { r: 2 }, x: -0.02, r: '"Eu só trabalho aqui", ele disse. Foi o depoimento mais honesto da tarde.' }] };

let TX = null; // julgamento em andamento (as falas de cima consultam)
const T0 = () => (TX ? TX.tipo : 'crime'), T1 = () => (TX ? TX.j : { g: 'f' });

// ---------- o passo a passo ----------
const PESO = 0.028, TETO = 0.28;
const pontos = (q, J) => { let s = 0; for (const k in q || {}) s += (q[k] || 0) * (J.q[k] || 0); return s * PESO; };
const boneco = (gen, age, first) => ({ id: 'pz', first, g: gen, age, bond: 55, av: B.avGen({ beard: gen === 'm' && B.chance(0.35), glasses: B.chance(0.4) }) });
const chance = T => { const s = Math.max(0, Math.min(1, (T.p - 0.03) / TETO, (0.96 - T.p) / TETO)); return B.clamp(T.p + B.clamp(T.adj, -TETO, TETO) * s, 0.03, 0.96); };
const balanca = p => {
  const a = Math.round(B.clamp((p - 0.5) * 46, -20, 20)), d = p > 0.56 ? 'a balança pesa a seu favor' : p < 0.44 ? 'a balança pesa contra você' : 'a balança está equilibrada';
  return `<svg class="pz-bal" viewBox="0 0 80 74" role="img" aria-label="${d}"><g stroke-linecap="round" fill="none"><path d="M40 14v50M26 66h28" stroke="#5b4636" stroke-width="5"/><g style="transform:rotate(${a}deg);transform-origin:40px 16px"><path d="M12 16h56" stroke="#5b4636" stroke-width="5"/><path d="M12 17l-9 22h18zM68 17l-9 22h18z" stroke="#8a7058" stroke-width="2"/><path d="M2 39h20a10 9 0 0 1-20 0z" fill="#ff5a4e"/><path d="M58 39h20a10 9 0 0 1-20 0z" fill="#14a39a"/></g><circle cx="40" cy="14" r="5" fill="#ffc83d"/></g></svg>`;
};
const cena = (T, p, nome) => `<div class="pz-trib"><div class="pz-juiz">${B.avatar(T.j.bon)}<i></i><small>${esc(T.j.n)}</small></div>${balanca(chance(T))}${p ? `<div class="pz-dep">${B.avatar(p)}<i></i><small>${esc(nome || p.first || '')}</small></div>` : ''}</div>`;
const par = t => (t ? `<p>${esc(t)}</p>` : '');
const reac = T => (T.re ? `<div class="pz-re">${par(T.re)}${T.rj ? `<p class="pz-jz">${esc(T.rj)}</p>` : ''}</div>` : '');
// aplica a resposta escolhida: vale a diferença para a média das opções daquela hora
const aplica = (T, ops, i, leva) => {
  const s = ops.map(o1 => pontos(o1.q, T.j.J) + (o1.x || 0)), m = s.reduce((a, b) => a + b, 0) / s.length, op1 = ops[i], d = s[i] - m;
  T.adj += d; T.re = val(op1.r, T) || ''; T.rj = '';
  if (op1.fu) T.fu = op1.fu;
  if (Math.abs(d) >= 0.022) { const L = (d > 0 ? T.j.J.bom : T.j.J.ruim)(T.j).filter(x => !T.dito.includes(x)); if (L.length) { T.rj = B.pick(L); T.dito.push(T.rj); } }
  if (leva !== false) T.lin.push({ d, t: op1.t });
  return op1;
};
const passo = async (T, title, html, ops, extra) => {
  const L = B.shuffle(ops), chs = L.map(x => ({ t: x.t, sub: x.sub })).concat(extra || []);
  const i = await UI().modal({ title, html, choices: chs });
  return { L, i: typeof i === 'number' ? i : 0 };
};
// Fora do Brasil, as testemunhas de sempre ganham nome da terra
const daTerra = (T, w) => {
  if (T.pais === 'BR' || !w.nm) return w;
  const n = nomeG(w.g), tr = x => String(x).split(w.nm).join(n);
  return Object.assign({}, w, { n: /o cabo/.test(w.n) ? `o guarda ${n}` : tr(w.n), nm: n, fala: tr(val(w.fala, T)), ops: X => w.ops(X).map(z => Object.assign({}, z, { t: tr(z.t), r: tr(val(z.r, X)) })) });
};
const novoPromotor = (G, tipo) => { const gen = B.chance(0.5) ? 'f' : 'm', f = gen === 'f', t = tipo === 'causa' ? (f ? 'advogada' : 'advogado') : f ? 'promotora' : 'promotor'; return { g: gen, n: nomeG(gen, G), t, o: f ? 'a' : 'o', oj: (f ? 'a ' : 'o ') + t }; };

// quem, na sua vida, aceitaria falar contra
const contraVida = G => {
  const us = st(G).ac || [], L = [], ad = p => presente(p) && p.age >= 16 && perto(G, p), em = r => B.npcs(r).filter(ad);
  em('ex').filter(p => p.bond < 45).slice(0, 2).forEach(p => L.push(['ex', p]));
  em('chefe').filter(p => p.bond < 45).forEach(p => L.push(['chefe', p]));
  em('inimigo').forEach(p => L.push(['inimigo', p]));
  em('sogro').filter(p => p.bond < 45).forEach(p => L.push(['sogro', p]));
  em('irmao').filter(p => p.bond < 35).forEach(p => L.push(['irmao', p]));
  em('rival').filter(p => p.bond < 55).forEach(p => L.push([us.includes('rival') ? 'rival2' : 'rival', p]));
  const N = L.filter(x => !us.includes(x[0]));
  return N.length ? B.pick(N) : null;
};
// quem pode falar a favor: até três, com jeitos diferentes
const favorVida = (G, tipo) => {
  const us = st(G).td || (st(G).td = []), L = [];
  for (const p of B.shuffle(G.npcs.filter(x => presente(x) && (x.rel === 'pet' || x.age >= 12)))) {
    if (p.rel === 'pet' && !perto(G, B.G.me) && B.chance(0.5)) continue;
    if (p.rel !== 'pet' && p.bond < 25) continue;
    const D = B.shuffle(DEFENDE.filter(d => d.rel.includes(p.rel) && (d.so ? d.so === tipo : !(d.nc && tipo === 'causa')) && (!d.cond || d.cond(p)) && !L.some(x => x.D.k === d.k))).sort((a, b) => us.includes(a.k) - us.includes(b.k))[0];
    if (!D) continue;
    if (p.rel === 'pet' && L.some(x => x.p.rel === 'pet')) continue;
    L.push({ D, p, u: us.includes(D.k) ? 1 : 0, w: B.rand(0, 30) + (UNICO.includes(p.rel) ? 18 : 0) + (p.rel === 'tio' || p.rel === 'pet' || p.pzk ? 14 : 0) - (us.includes(D.k) ? 40 : 0) });
  }
  return L.sort((a, b) => b.w - a.w).slice(0, 3);
};
const rotulo = p => (p.rel === 'pet' ? `${F(p)}, ${pg(p, 'seu', 'sua')} ${String(p.species || 'bicho').toLowerCase()}` : cap(quem(p)));

const LUGAR = ['num aniversário de criança, segurando um balão', 'na fila do cartório, com senha', 'na casa de um conhecido, montando um armário em que sobrou parafuso', 'dormindo, o que é difícil de provar', 'numa reunião de condomínio, que ninguém inventaria'];
const linhasDefesa = T => {
  const s = T.forte, inj = T.tipo === 'engano';
  if (T.linhas) return T.linhas(T);
  const L = [
    { k: 'negar', t: '"Não fui eu."', q: { f: 0.5, b: 0.5 }, x: s ? -0.09 : 0.05, r: s ? 'Você disse que não foi. A prova continuou em cima da mesa, olhando para você.' : inj ? 'Você disse que não foi. Era verdade, e a verdade, dita assim, parece pequena.' : 'Você disse que não foi. Todo mundo olhou para a prova, e a prova não disse nada.' },
    { k: 'sosia', t: '"Era alguém muito parecido comigo."', q: { r: 1.5 }, x: s ? -0.05 : 0.02, r: s ? `Alguém com o seu rosto, a sua roupa e o seu jeito de fechar a porta. "Azar o seu", disse ${T.pr.oj}.` : 'Você pediu que olhassem em volta. Na plateia, três pessoas pareciam com você. Uma até acenou.' },
    { k: 'alibi', t: '"Eu estava em outro lugar."', q: { f: 1.5 }, x: s ? -0.07 : 0.04, r: `Você contou que estava ${B.pick(LUGAR)}. ${s ? `"E a prova, estava onde?", perguntou ${T.pr.oj}.` : `${cap(T.pr.oj)} procurou o furo nessa história e guardou a caneta.`}` },
    { k: 'momento', t: 'Contar o que você estava vivendo', q: { c: 2 }, x: s ? 0.01 : -0.03, r: s ? 'Você contou o ano que teve, sem pôr a culpa no ano. Ficou um silêncio, daqueles que escutam.' : 'Você contou a sua vida para explicar uma coisa que nem estava provada. Era de se pensar antes.' },
    { k: 'confessar', t: inj ? 'Assumir o que você não fez, para acabar logo' : '"Fui eu. Quero responder por isso."', q: { h: 2, c: 0.5 }, x: inj ? -0.14 : s ? 0.05 : -0.07, r: inj ? 'A frase saiu e já não era sua. A sua defesa derrubou a pasta no chão.' : s ? 'A sala esperava uma desculpa e recebeu uma resposta. Até a sua defesa tirou os óculos.' : 'Ninguém tinha conseguido provar nada até você abrir a boca.' }
  ];
  const fora = inj ? 'momento' : B.chance(0.5) ? 'sosia' : 'alibi'; return L.filter(x => x.k !== fora);
};
const PIADA = [
  [() => `"Excelência, se eu fosse bo${B.g('m', 'a')} em crime, vocês não me conheceriam."`, T => T.tipo === 'crime'],
  [() => '"Peço que considerem a minha mãe, que já me deu a pena máxima em casa."', () => B.npcs('mae').some(presente)],
  [() => '"Se me soltarem agora, ainda pego o ônibus das seis. Se for o das sete, aí é pena."', T => T.tipo !== 'causa'],
  [() => '"Prometo nunca mais voltar aqui, nem para reconhecer firma."'],
  [() => '"Eu só queria dizer que esta cadeira também devia ser investigada."'],
  [() => '"Eu confio na Justiça. Quem não confia é o meu cunhado, e ele nem está sendo julgado."', () => B.npcs('cunhado').some(presente)],
  [() => '"Se eu ganhar, prometo reclamar só do estacionamento."', T => T.tipo === 'causa']];
const espera = (T, G) => {
  const w = T.def1 && T.def1.p, kid = B.kids().find(k => k.age < 14 && presente(k)), pet = B.npcs('pet')[0];
  if (kid) return `Você falou d${op(kid)} ${F(kid)}, que tem ${B.anos(kid.age)} e deixou a luz da varanda acesa.`;
  if (w && w.rel !== 'pet') return `Você olhou para ${quem(w)} e esqueceu metade do que ia dizer. A outra metade bastou.`;
  if (pet) return `Você falou d${op(pet)} ${F(pet)}, que não sabe ler intimação e está esperando na porta desde cedo.`;
  return 'Você falou de uma planta. É só uma planta, mas não tem mais ninguém para regar.';
};
const falasFinais = (T, G) => {
  if (T.finais) return T.finais(T);
  const conf = T.def === 'confessar' || T.def === 'momento', L = [
    { k: 'fatos', t: 'Repassar os furos da acusação', q: { f: 2 }, x: T.fu ? 0.05 : -0.05, r: T.fu ? 'Você lembrou, sem levantar a voz, do que a própria testemunha tinha admitido. Não precisou repetir.' : 'Você prometeu cinco furos e chegou a dois. O segundo era o primeiro, com outras palavras.' },
    { k: 'casa', t: 'Falar de quem te espera em casa', q: { c: 2 }, r: espera(T, G) },
    { k: 'mudar', t: 'Dizer o que você faria diferente', q: { h: 2 }, x: conf ? 0.04 : -0.04, r: conf ? 'Você disse o que faria diferente, e era uma lista curta e possível. Isso ajudou mais que o resto.' : `"Diferente do quê, se não foi ${g('o senhor', 'a senhora')}?", perguntou ${T.pr.oj}. Era uma boa pergunta.` },
    { k: 'piada', t: 'Terminar com uma piada', q: { r: 2 }, x: -0.01, r: vary('piada', PIADA.filter(x => !x[1] || x[1](T)).map(x => x[0])) },
    { k: 'curto', t: '"Confio na sua decisão."', q: { b: 2 }, r: 'Cinco segundos de discurso. A estenógrafa agradeceu com os olhos.' }];
  const v = L.map(x => pontos(x.q, T.j.J)), mx = Math.max(...v), fora = B.pick(L.filter((x, i) => v[i] < mx));
  return L.filter(x => x !== fora);
};

const DEFENSOR = {
  def: n => `${n}, da defensoria, ${vary('def', ['com 43 processos numa sacola de feira', 'que leu o seu caso no ônibus e desceu dois pontos depois para terminar', 'com um sapato de cada par e o processo inteiro de cor', 'que tem outro julgamento daqui a quarenta minutos e, mesmo assim, puxou a cadeira para perto', 'com uma marmita na bolsa e três versões da mesma pergunta'])}`,
  par: n => `${n}, ${vary('par', ['que já ganhou dois casos e conta sempre os dois', 'que trouxe uma maleta enorme com um caderno dentro', 'que combinou a gravata com a pasta e quer que alguém repare', 'que chama todo mundo de "colega", inclusive o bebedouro'])}`,
  est: n => `${n}, ${vary('est', ['que cobra por hora e fala devagar', 'que cobrou a consulta, a reconsulta e o cafezinho', 'com três assistentes, um para cada vírgula'])}`
};
const SELO = T => (T.tipo === 'causa' ? [`DISPENSAD${B.g('O', 'A')}`, 'VAI PAGAR'] : T.jv ? ['ARQUIVADO', 'INTERNAÇÃO'] : [`ABSOLVID${B.g('O', 'A')}`, `CONDENAD${B.g('O', 'A')}`]);
const ata = (T, ok, pena) => {
  const L = T.lin.slice().sort((a, b) => b.d - a.d), a = L[0], z = L[L.length - 1], l = (k, v) => (v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '');
  return `<div class="pz-ata"><b class="pz-ata-t">Ata do julgamento</b><h4>${esc(T.caso.t)}</h4><dl>${l(cap(T.j.t), T.j.n)}${l(T.tipo === 'causa' ? 'Reclamou' : 'Contra', T.c1 && T.c1.n)}${l('A favor', T.def1 ? (T.def1.p ? rotulo(T.def1.p) : 'uma cadeira vazia') : '')}${l('Ajudou', a && a.d > 0.015 && a.t)}${l('Atrapalhou', z && z.d < -0.015 && z.t)}${l('Pena', !ok && pena)}</dl>${T.q ? `<blockquote>${esc(T.q)}<cite>${esc(T.qn)}</cite></blockquote>` : ''}<span class="pz-selo${ok ? ' ok' : ''}">${SELO(T)[ok ? 0 : 1]}</span></div>`;
};
const guarda = (G, T, ok) => { const s = st(G); s.tr = (s.tr || []).concat({ a: G.me.age, t: T.caso.t, ok: ok ? 1 : 0, j: T.j.n, q: (T.q || '').slice(0, 150), n: T.qn || '' }).slice(-3); };

const RAPIDO = {
  ok: [() => `Levou dezoito minutos, contando o hino. INOCENTE. Você saiu do fórum pela porta da frente. ⚖️`, () => `INOCENTE. Bateram o martelo e, logo depois, o ponto. ⚖️`, () => `Faltou prova e sobrou cafezinho: INOCENTE. ⚖️`, () => `Leram o seu nome errado, mas a parte do INOCENTE saiu certinha. ⚖️`],
  nao: [() => `Culpad${o()}! O martelo bateu, e não foi a seu favor.`, () => `Culpad${o()}. A sua defesa pediu um minuto e deram trinta segundos.`, () => `Culpad${o()}. Você ensaiou uma cara para essa hora e fez outra.`, () => `Culpad${o()}. A estenógrafa errou a palavra e teve que digitar de novo.`]
};
/* PZ.julgar({ cid, crime, p, yrs, tipo, caso, forte, adv, win, lose, ... })
   tipo: crime · causa (vizinho) · engano (você não fez) · revisao (a prova da inocência). Devolve o resultado para o popup. */
PZ.julgar = async o1 => {
  await null; // o popup que chamou só solta a vez depois que recebe a promessa
  const G = B.G, jv = G.me.age < 18 || (G.prison && juv(G)), tipo = o1.tipo || 'crime';
  const P0 = PROVA[o1.cid] || PROVA.gg, forte = o1.forte != null ? o1.forte : B.chance(0.5);
  const T = TX = { tipo, jv, p: o1.p, adj: 0, j: novoJuiz(G), pr: novoPromotor(G, tipo), lin: [], dito: [], def: '', forte, pais: G.country || 'BR', caso: o1.caso || { t: P0.t }, prova: (x => ((G.country || 'BR') === 'BR' ? x : x.replace('o Pix, que caiu numa conta com o seu nome, o seu CPF e', 'a transferência, que caiu numa conta com o seu nome, o seu endereço e')))(o1.prova || B.pick(forte ? P0.s : P0.w)), perf: G.job ? G.job.perf || 50 : 50, linhas: o1.linhas, finais: o1.finais };
  if (jv && T.j.g !== 'f') T.j = Object.assign(T.j, { g: 'f', t: 'juíza', o: 'a', oj: 'a juíza', Oj: 'A juíza', n: `${nomeG('f', G)} ${B.lastName(T.pais)}` });
  T.j.bon = boneco(T.j.g, B.rand(48, 66), T.j.n.split(' ')[0]);
  const fim = async (auto, p) => {
    const ok = B.chance(p), pena = o1.pena ? val(o1.pena) : o1.yrs ? B.anos(jv ? Math.min(3, o1.yrs) : Math.max(1, o1.yrs)) : '';
    const R = val(ok ? o1.win : o1.lose, T, auto) || {};
    if (auto) return Object.assign({ t: vary(ok ? 'rok' : 'rnao', ok ? RAPIDO.ok : RAPIDO.nao), c: ok ? 'good' : 'bad' }, R.auto || {});
    guarda(G, T, ok); if (ok && T.def1 && T.def1.D && /^tio/.test(T.def1.D.k)) B.setFlag('pz_jipe');
    if (ok && UI().confetti) UI().confetti();
    const J = T.j.J, vd = R.sent || (jv ? (ok ? '"Arquive-se. E eu espero não te ver mais por aqui, a não ser em visita da escola."' : '"Vai ser um tempo de estudo e de oficina. Eu vou querer ver o boletim", disse, e anotou a data para cobrar.') : (ok ? J.solto : J.preso)(T.j));
    const fr = J.fala === 0 && !R.sent && !jv ? `${T.j.Oj} ${vd}` : `${T.j.Oj}: ${vd}`;
    return Object.assign({ title: ok ? 'Acabou!' : 'O martelo bateu', icon: '', html: `${reac(T)}<p class="pz-vd">${esc(fr)}</p>${ata(T, ok, pena)}${R.pos ? par(R.pos) : ''}`, t: vary(ok ? 'dok' : 'dnao', ok ? DIARIO_OK : DIARIO_NAO, T), c: ok ? 'good' : 'bad' }, R.res || {});
  };
  try {
    if (minisOff()) return await fim(true, T.p);
    // 1. abertura
    const L1 = linhasDefesa(T), adv = o1.adv ? DEFENSOR[o1.adv](o1.advN || nomeG(B.chance(0.5) ? 'f' : 'm', G)) : '';
    let s = await passo(T, T.caso.t, `${cena(T)}${T.caso.x ? par(T.caso.x) : ''}${par(T.j.J.cena(T.j))}<p><b>Contra você:</b> ${esc(T.prova)}.</p>${adv ? `<p><b>Do seu lado:</b> ${esc(adv)}.</p>` : ''}`, L1, [{ t: 'Resolver no automático', sub: 'Direto para a sentença', cls: 'ghost' }]);
    if (s.i >= s.L.length) return await fim(true, T.p);
    const d1 = aplica(T, s.L, s.i); T.def = d1.k;
    // 2. quem fala contra
    let W, wp, fala;
    if (o1.contra) { W = o1.contra; wp = W.p || boneco(W.g || 'm', W.age || B.rand(38, 68), W.nm || ''); fala = val(W.fala, T, wp); T.c1 = { n: W.n }; }
    else {
      const cv = tipo === 'crime' || tipo === 'causa' ? contraVida(G) : null;
      if (tipo === 'crime' && COM_VITIMA.includes(o1.cid) && B.chance(0.4)) { const gen = B.chance(0.5) ? 'f' : 'm'; wp = boneco(gen, B.rand(30, 66), nomeG(gen, G)); T.vt = { n: wp.first, g: gen }; W = VITIMA; fala = W.fala(T); T.c1 = { n: `${wp.first}, a vítima` }; }
      else if (cv && B.chance(0.5)) { W = CONTRA[cv[0]]; wp = cv[1]; fala = val(W.fala, T, wp); T.c1 = { n: rotulo(wp), v: 1 }; st(G).ac = (st(G).ac || []).concat(cv[0]).slice(-6); }
      else { const us = st(G).ac || (st(G).ac = []), pool = ACUSA.filter(x => !us.includes(x.k)); W = B.pick(pool.length ? pool : ACUSA); st(G).ac = us.concat(W.k).slice(-6); W = daTerra(T, W); wp = boneco(W.g, B.rand(40, 72), ''); fala = val(W.fala, T); T.c1 = { n: cap(W.n) }; }
    }
    s = await passo(T, T.vt ? `${T.vt.n}, a vítima` : `Contra: ${T.c1.v ? baixa(T.c1.n) : T.c1.n}`, `${cena(T, wp, T.vt ? T.vt.n : W.nm || F(wp))}${reac(T)}${par(fala)}`, W.ops(T, wp));
    aplica(T, s.L, s.i);
    // 3. quem você chama
    const cand = o1.favor ? o1.favor(T) : favorVida(G, tipo);
    if (cand.length) {
      const L3 = cand.map(x => ({ t: rotulo(x.p), sub: val(x.D.d, x.p), q: {}, x: x.p.rel === 'pet' ? 0.005 : ((x.p.bond || 50) - 60) / 1000 + ((x.p.int || 50) - 50) / 1600, w: x }));
      const nada = { t: 'Ninguém. Eu falo por mim', sub: 'Uma cadeira vazia também diz alguma coisa', x: 0 };
      const i3 = await UI().modal({ title: 'Quem fala por você?', html: `${cena(T)}${reac(T)}${par('A defesa pode chamar uma testemunha. Uma só.')}`, choices: L3.concat(nada).map(x => ({ t: x.t, sub: x.sub })) });
      const el = L3.concat(nada)[typeof i3 === 'number' ? i3 : 0];
      const ms = L3.concat(nada).map(x => x.x), m3 = ms.reduce((a, b) => a + b, 0) / ms.length; T.adj += el.x - m3;
      T.def1 = el.w || { p: null }; T.re = ''; T.rj = '';
    } else { T.def1 = { p: null }; }
    // 4. o depoimento
    if (T.def1.p) {
      const { D, p } = T.def1; st(G).td = (st(G).td || []).concat(D.k).slice(-8);
      let fl = val(D.fala, p, T); T.q = fl; T.qn = rotulo(p);
      if (p.rel !== 'pet' && !perto(G, p)) fl = `Por vídeo, com a câmera apontada para a testa: ${fl}`;
      s = await passo(T, rotulo(p), `${cena(T, p)}${reac(T)}${par(fl)}`, val(D.ops, p, T));
      if (p.rel !== 'pet') B.bond(p, 3);
    } else s = await passo(T, 'A cadeira das testemunhas', `${cena(T)}${reac(T)}${par('A cadeira está vazia. Perguntam se você quer chamar alguém.')}`, NINGUEM.ops(T));
    aplica(T, s.L, s.i);
    // 5. a última palavra
    s = await passo(T, 'A última palavra', `${cena(T)}${reac(T)}${par(vary('ult', [`${T.j.Oj} deu a palavra a você. A sala fez aquele silêncio de fila de banco.`, 'Agora é a sua vez. O microfone está ligado, e pela primeira vez no dia ninguém tossiu.', `"Tem alguma coisa a dizer?", perguntou ${T.j.oj}. Você tinha ensaiado no chuveiro, mas lá o eco ajudava.`]))}`, falasFinais(T, G));
    const u = aplica(T, s.L, s.i);
    if (!T.q) { T.q = T.re; T.qn = 'a sua última palavra'; }
    T.ult = u.k;
    return await fim(false, chance(T));
  } finally { TX = null; }
};
const quando = T => (T.def1 && T.def1.p ? T.def1.p : null);
const DIARIO_OK = [
  T => quando(T) && `"${T.caso.t}": você saiu livre. ${cap(quem2(quando(T)))} foi testemunha, e agora tem história para dez anos. ⚖️`,
  T => `"${T.caso.t}": acabou bem. Você saiu do fórum e comprou um pastel na barraca da frente, porque podia. ⚖️`,
  T => `"${T.caso.t}": livre. ${T.j.Oj} ${T.j.n} bateu o martelo e você bateu a mão na testa, de alívio. ⚖️`,
  T => `"${T.caso.t}": a sua defesa ganhou e chorou primeiro que você. ⚖️`];
const DIARIO_NAO = [
  T => quando(T) && quando(T).rel !== 'pet' && `${cap(quem2(quando(T)))} fez o que pôde na cadeira das testemunhas. Na saída, segurou a sua mão até onde deixaram.`,
  T => `"${T.caso.t}": o martelo bateu do lado errado. Alguém do fundo da sala falou o seu nome, baixinho.`,
  T => `"${T.caso.t}": você perdeu. ${T.j.Oj} ${T.j.n} leu a sentença olhando para o papel, e não para você.`];
const quem2 = p => (p.rel === 'pet' ? F(p) : quem(p));

// ---------- as portas de entrada: K.trial e H.trial ----------
const banca = (p, cost) => (!cost ? 'def' : p >= 0.8 ? 'est' : 'par');
K.trial = (c, yrs, p, cost) => {
  const adv = banca(p, cost);
  if (cost) B.money(-cost);
  if (B.trait('sortudo')) p += 0.08;
  if (B.G.record.length > 1) p -= 0.15;
  return PZ.julgar({ cid: c.id || (/organizado/.test(c.t) ? 'mafia' : 'gg'), crime: baixa(c.t), yrs, p, adv,
    win: () => { B.stat('hap', 10); }, lose: () => { K.imprison(yrs, baixa(c.t)); } });
};
if (B.sys.heist && B.sys.heist.trial) {
  const H = B.sys.heist;
  H.trial = (crime, yrs, p, cost) => {
    const S = H.st(), adv = banca(p, cost), N = H.nem ? H.nem() : { O: 'O', n: 'delegado' };
    if (cost) B.money(-cost);
    if (B.trait('sortudo')) p += 0.08;
    if (B.G.record.length > 1) p -= 0.15;
    return PZ.julgar({ cid: 'gg', crime, yrs, p, adv, caso: { t: PROVA.gg.t },
      win: () => { B.stat('hap', 10); H.addHeat(10); return { pos: `${N.O} ${N.n} quebrou o lápis de raiva.`, auto: { t: `INOCENTE, por falta de provas! ${N.O} ${N.n} quebrou o lápis de raiva. ⚖️` } }; },
      lose: () => { K.imprison(yrs, crime); S.heat = 0; S.bobao.wins = (S.bobao.wins || 0) + 1; return { pos: `${N.O} ${N.n} comemorou com um pudim na porta do fórum.`, auto: { t: `Culpad${o()}! ${N.O} ${N.n} comemorou com um pudim na porta do fórum.` } }; } });
  };
}

// ======================================================================
// 2. PEQUENAS CAUSAS — o tribunal também chega em quem nunca fez nada
// N: nome de quem reclama · as falas têm sempre um furo
// ======================================================================
const el = n => (n.g === 'f' ? 'ela' : 'ele'), Oa = n => (n.g === 'f' ? 'a' : 'o');
const CAUSAS = [
  { k: 'manga', t: 'O caso das catorze mangas', x: n => `${n.N} diz que catorze mangas da árvore que você rega caíram no carro del${n.g === 'f' ? 'a' : 'e'}. Quer o conserto e um pedido de desculpa por manga.`,
    s: 'catorze fotos, uma por manga, com hora', w: 'um caroço, num saquinho, com etiqueta', fala: '"A primeira caiu às 14h10. Achei que era tiro. Na segunda, eu já sabia que era manga."', ops: n => [
      { t: 'Perguntar o que foi feito das mangas', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Suco", admitiu. De todas? "De treze. Uma eu guardei para a prova."' },
      { t: 'Oferecer as próximas já em suco', q: { r: 2 }, r: 'Abriu um sorriso e fechou em seguida, lembrando que estava processando você.' },
      { t: 'Dizer que manga não tem dono', q: { b: 0.5 }, x: -0.04, r: '"Então de quem é a mangueira do quintal, a de borracha, que rega ela todo dia?" Era a sua.' }] },
  { k: 'cadeira', t: 'O caso da cadeira de praia', x: n => `${n.N} te emprestou uma cadeira de praia em ${B.G.year - n.r} e quer de volta a cadeira, os verões e um pedido de desculpa.`,
    s: () => `uma foto sua, no verão passado, sentad${o()} na cadeira`, w: 'um bilhete em que está escrito "cadeira", sem nome nem data', fala: '"Era azul, de listra. Desde aquele verão, eu olho o mar em pé."', ops: n => [
      { t: 'Perguntar de quem era a cadeira antes', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Do meu cunhado", admitiu. Na plateia, um homem levantou a mão.' },
      { t: 'Devolver a cadeira ali, na hora', q: { h: 2 }, r: `Você abriu a cadeira no meio da sala. Faltava uma tira. ${n.N} sentou assim mesmo e ficou até o fim.` },
      { t: 'Dizer que não lembra de cadeira nenhuma', x: -0.05, r: 'Da cadeira, não. Já do guarda-sol que veio junto, você lembrou em voz alta.' }] },
  { k: 'wifi', t: 'O caso da rede sem fio', x: n => `${n.N} te processa pelo nome do seu wi-fi, que o quarteirão inteiro consegue ler: "EU OUÇO VOCÊ RONCAR".`,
    s: 'a foto da lista de redes, com a sua em primeiro lugar e sinal cheio', w: 'o depoimento de um roteador, desligado', fala: '"Eu recebo visita. A visita vai procurar a senha e lê aquilo."', ops: n => [
      { t: 'Perguntar se é verdade', q: { f: 1, r: 1 }, x: 0.03, fu: 1, r: '"Às vezes. Mas baixinho." Três pessoas da plateia balançaram a cabeça que não.' },
      { t: 'Trocar o nome da rede na frente de todos', q: { h: 2 }, r: 'Agora a rede se chama "DESCULPA". Sinal cheio. A sala conferiu no celular.' },
      { t: 'Dizer que o recado era para outra pessoa', q: { r: 0.5 }, x: -0.05, r: 'Outros quatro vizinhos se olharam. Agora são cinco processos.' }] },
  { k: 'desperta', t: 'O caso do despertador', x: n => `Seu despertador toca às cinco da manhã. Você não acorda. Quem acorda é ${n.N}, que pede dano moral e uma noite de sono.`,
    s: 'uma gravação de 52 minutos do seu despertador', w: 'um diário do sono, escrito com muita raiva', fala: '"Às cinco e dez toca de novo. Eu levanto, faço café e já fui até correr no lugar dessa pessoa."', ops: n => [
      { t: 'Perguntar se a corrida fez bem', q: { r: 1.5, f: 0.5 }, x: 0.03, fu: 1, r: '"Perdi oito quilos", admitiu, sem querer admitir. "Mas não é esse o ponto."' },
      { t: 'Prometer acordar no primeiro toque', q: { h: 2 }, r: 'Ninguém acreditou, nem você. Mas foi bonito de ouvir.' },
      { t: 'Dizer que você também sofre com o barulho', q: { c: 0.5 }, x: -0.05, r: 'Voltaram a gravação. No minuto 31, dá para ouvir você roncando.' }] },
  { k: 'alho', t: 'O caso do alho refogado', x: n => `${n.N} te processa pelo cheiro da sua comida, que chega todo dia às onze e meia. O convite para almoçar, diz a petição, nunca chegou.`,
    s: 'uma cortina lacrada em plástico, ainda com cheiro de alho', w: 'o próprio nariz, que a perícia não aceitou como aparelho', fala: '"Eu almoço sanduíche. Frio. Olhando para a parede de onde vem o cheiro."', ops: n => [
      { t: 'Convidar para almoçar', q: { c: 2 }, x: 0.01, r: 'O convite foi feito em juízo, com data e cardápio. A acusação pediu cinco minutos para pensar na vida.' },
      { t: 'Perguntar quantos dentes de alho', q: { f: 1, r: 1 }, x: 0.02, fu: 1, r: '"Três. E meia cebola." Estava certo. A sala inteira ficou com fome.' },
      { t: '"É só fechar a janela."', q: { b: 1 }, x: -0.05, r: 'Foi curto e era verdade. Ninguém gostou.' }] },
  { k: 'gato', t: 'O caso do gato que mudou de lado', x: n => `O gato de ${n.N} almoça, janta e dorme na sua casa. A petição fala em "abandono do lar" e não explica de quem.`,
    s: 'um vídeo do gato atravessando a rua, de mochila, segundo a acusação (era a coleira)', w: 'o próprio gato, que dormiu durante a leitura', fala: '"Ele só volta para tomar vacina. E volta magoado comigo."', ops: n => [
      { t: 'Perguntar o que o gato come em casa', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Ração de dieta", admitiu. O gato levantou a cabeça ao ouvir a palavra.' },
      { t: 'Propor guarda compartilhada', q: { h: 1, c: 1 }, r: 'Segundas, quartas e sextas. O gato não foi consultado e já deu a entender que não cumpre.' },
      { t: 'Chamar o gato pelo nome', q: { r: 1 }, x: -0.04, r: 'Ele veio na hora. Esse era justamente o problema.' }] },
  { k: 'musica', t: 'O caso da mesma música', x: n => `Numa noite de sábado, você cantou a mesma música onze vezes. ${n.N} contou.`,
    s: 'uma gravação das onze, em ordem de piora', w: 'a letra da música, com trechos sublinhados', fala: '"Na quarta vez, eu já sabia a letra. Na nona, eu chorei. Emoção não era."', ops: n => [
      { t: 'Perguntar por que não bateu na sua porta', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Porque eu estava fazendo a segunda voz", admitiu.' },
      { t: 'Contar por que era aquela música', q: { c: 2 }, r: 'Era uma noite ruim, e aquela você sabia inteira. Do fundo, alguém disse "canta de novo".' },
      { t: 'Cantar o refrão, para ilustrar', q: { r: 1.5 }, x: -0.03, r: 'A estenógrafa pediu para repetir, por profissionalismo. A plateia pediu que não.' }] },
  { k: 'pote', t: 'O caso do pote sem tampa', x: n => `Em ${B.G.year - n.r}, você devolveu um pote a ${n.N}. Sem a tampa. A ação corre em silêncio desde então.`,
    s: 'o pote, em cima da mesa, sem a tampa, pesando mais que qualquer argumento', w: 'uma tampa que não encaixa em pote nenhum', fala: '"Eu guardo ele virado para a parede, para não ver os outros."', ops: n => [
      { t: 'Perguntar de quem era o pote antes', q: { f: 1.5 }, x: 0.04, fu: 1, r: 'Silêncio. "Da minha irmã. Ela também está procurando a tampa."' },
      { t: 'Prometer que vai achar a tampa', q: { h: 1.5 }, r: '"Isso ninguém nunca cumpriu", disseram da mesa, com uma experiência que não foi explicada.' },
      { t: 'Oferecer um pote novo', x: -0.03, r: '"Novo", repetiu, como quem ouve um palavrão.' }] },
  { k: 'final', t: 'O caso do último capítulo', x: n => `Você contou o final da novela na fila do pão. ${n.N} estava atrás, com sete meses de novela nas costas.`,
    s: 'a câmera da padaria, em que dá para ler nos seus lábios "foi a irmã gêmea"', w: 'um resumo que o jornal publicou antes de você abrir a boca', fala: '"Eu tinha comprado o milho da pipoca. Ele ainda está lá. Eu não consegui estourar."', ops: n => [
      { t: 'Perguntar se já tinha lido o resumo no jornal', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Eu leio, mas com um olho só", admitiu.' },
      { t: 'Pedir desculpa', q: { h: 2 }, r: 'Você pediu desculpa a quem reclamou, à padaria e à irmã gêmea, que também não teve culpa.' },
      { t: 'Avisar que vai ter continuação', q: { r: 1 }, x: -0.06, r: 'Você contou. E contou quem volta. Abriram um segundo processo ali mesmo.' }] },
  { k: 'planta', t: 'O caso da samambaia', x: n => `${n.N} viajou quinze dias e deixou a samambaia com você. Quer justiça pela Vanda. Vanda era a samambaia.`,
    s: 'a samambaia, que a perícia classificou como "chá"', w: 'uma folha que pode ser de qualquer samambaia', fala: '"Quinze dias. Ela já tinha passado por três mudanças e uma reforma."', ops: n => [
      { t: 'Perguntar onde ficaram as instruções', q: { f: 1.5 }, x: 0.04, fu: 1, r: '"Na porta da geladeira." De qual casa? "Da minha." Você nunca teve a chave.' },
      { t: 'Pedir um minuto de silêncio', q: { c: 1.5, r: 1 }, r: 'A sala inteira ficou de pé. Teve enterro menos bonito.' },
      { t: 'Contar que você conversava com ela', q: { h: 1.5 }, x: -0.02, r: `Conversava e não regava. "Ela morreu ouvindo", disse ${n.N}, e todo mundo pensou nisso por um instante.` }] }
];
const linhasCausa = T => [
  { k: 'negar', t: 'Negar tudo', q: { b: 1, f: 0.5 }, x: T.forte ? -0.07 : 0.05, r: T.forte ? 'Você negou. A prova foi levantada bem alto, para a sala inteira ver.' : 'Você negou, e a prova, coitada, não ajudou ninguém.' },
  { k: 'confessar', t: 'Assumir e pedir desculpa', q: { h: 2 }, x: T.forte ? 0.04 : -0.05, r: T.forte ? 'A outra parte tinha ensaiado para uma briga e ficou com o discurso na mão.' : 'Você assumiu uma coisa que ninguém ia conseguir provar. O escrivão chegou a te olhar com dó.' },
  { k: 'momento', t: 'Contar o seu lado, do começo', q: { c: 1.5, b: -1 }, r: 'O começo era uma mudança, um cachorro e uma tomada. Fazia sentido, mas demorou.' },
  { k: 'sosia', t: 'Reclamar de volta', q: { r: 1.5, h: -0.5 }, x: -0.01, r: 'Você abriu a sua própria lista: o secador às seis, a guirlanda que fica até abril, a buzina. Do outro lado, alguém começou a anotar.' }];
const NOVELINHA = {
  ok: ['"Improcedente. E, da próxima vez, usem a campainha um do outro."', '"Ninguém deve nada a ninguém. Vão para casa, que pelo visto é no mesmo lugar."', '"Improcedente. Eu fiz faculdade por cinco anos e quero que constem os cinco."'],
  nao: ['"Vai pagar, vai se desculpar e vai dar bom-dia no portão. Nessa ordem."', '"Procedente. O pedido de desculpa é por escrito, com letra que dê para ler."', '"Procedente. E eu vou passar lá para conferir, porque é caminho."']
};
const LADO_VIZ = [n => `Na saída, ${n.N} ofereceu carona. Vocês moram na mesma rua, e ficar a pé seria pior para os dois.`, n => `${n.N} te esperou na porta do fórum e perguntou se você também achou o ar-condicionado forte.`, n => `No dia seguinte, ${n.N} deu bom-dia primeiro. Baixo, mas deu.`];
const vizinho = G => {
  const nb = G.hm && G.hm.nb;
  if (nb && nb.first && B.chance(0.75)) return { N: (B.sys.home.nbName && B.sys.home.nbName()) || nb.first, g: nb.g, age: nb.age, nb: 1, r: B.rand(4, 11) };
  const gen = B.chance(0.5) ? 'f' : 'm'; return { N: nomeG(gen, G), g: gen, age: B.rand(35, 75), r: B.rand(4, 11) };
};
const amansa = (G, n, d) => { const nb = n.nb && G.hm && G.hm.nb; if (nb) nb.bond = B.clamp((nb.bond || 50) + d); };
const real = G => { try { return !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)); } catch (e) { return false; } };
const deLuto = G => G.npcs.some(p => !p.alive && ['mae', 'pai', 'filho', 'conjuge', 'irmao'].includes(p.rel) && typeof p.deathYear === 'number' && G.year - p.deathYear <= 1);
PZ.causa = (G, c) => {
  const D = c.D, n = c.n, forte = B.chance(0.5), multa = P$(B.rand(8, 60) * 10);
  return PZ.julgar({ tipo: 'causa', p: 0.5, forte, prova: val(forte ? D.s : D.w), caso: { t: D.t }, linhas: linhasCausa, pena: `${R$(multa)} e um pedido de desculpa`,
    contra: { n: n.N, nm: n.N, g: n.g, age: n.age, fala: D.fala, ops: () => D.ops(n) },
    win: () => { B.stat('hap', 6); amansa(G, n, 4); return { sent: B.freshPick('pz_nok', NOVELINHA.ok), pos: vary('lviz', LADO_VIZ, n), res: { t: vary('vcausa', [() => `"${D.t}" foi a julgamento e você ganhou. ${n.N} não ganhou, mas contou para a rua inteira do seu discurso.`, () => `Você ganhou "${D.t}". ${n.N} tirou uma foto da sala, por lembrança, e você saiu nela, de olho fechado.`, () => `"${D.t}" terminou bem para você. O escrivão pediu para avisarem quando tiver outra.`]) }, auto: { t: `"${D.t}" durou onze minutos. Você ganhou, e ninguém soube explicar por quê.` } }; },
    lose: () => { B.money(-multa); B.stat('hap', -3); amansa(G, n, 8); return { sent: B.freshPick('pz_nnao', NOVELINHA.nao), pos: vary('lviz', LADO_VIZ, n), res: { t: `"${D.t}": você perdeu e pagou ${R$(multa)}. O pedido de desculpa foi por escrito e está na geladeira de ${n.N}.` }, auto: { t: `"${D.t}": você perdeu, pagou ${R$(multa)} e pediu desculpa por escrito.` } }; } });
};
B.ev(B.evCap({ id: 'pz_causa', min: 24, max: 84, p: 0.011, icon: '📬', title: 'Chegou uma intimação',
  cond: G => livre(G) && !real(G) && !deLuto(G) && G.me.hea > 25,
  setup: G => { const u = st(G).ca || [], L = CAUSAS.filter(x => !u.includes(x.k)), D = B.pick(L.length ? L : CAUSAS); st(G).ca = u.concat(D.k).slice(-6); return { D, n: vizinho(G) }; },
  volta: (G, c) => { c.D = CAUSAS.find(x => c.D && x.k === c.D.k); return !!c.D; },
  text: (G, c) => `${c.D.x(c.n)} O caso é seu, e a cadeira do fórum também.`,
  choices: [
    { t: 'Ir ao tribunal', sub: 'Vale chamar testemunha', fx: (G, c) => PZ.causa(G, c) },
    { t: 'Bater na porta com um bolo', sub: 'Resolver entre vizinhos', fx: (G, c) => { B.money(-P$(45)); amansa(G, c.n, 14); B.stat('hap', 3); return { t: `Você bateu na porta com um bolo. ${c.n.N} disse que não ia desistir da ação por causa de um bolo. Desistiu na segunda fatia.`, c: 'good' }; } },
    { t: 'Pagar logo e não aparecer', fx: (G, c) => { const m = P$(B.rand(10, 40) * 10); B.money(-m); amansa(G, c.n, -8); return { t: `Você pagou ${R$(m)} e não foi. ${c.n.N} foi, de roupa nova, e contou a história para o escrivão.` }; } }
  ] }, { cd: 16, max: 2, tema: 'forum', tcd: 6 }));

// ======================================================================
// 3. A CELA — duas ou três pessoas com nome, história e mania
// No caderno, a história de quem é culpado muda um detalhe a cada vez. A de quem é inocente não muda nunca, por mais
// esquisita que seja. f: a história (s = o detalhe) · s: os detalhes · in: o que aconteceu de verdade com quem é inocente · tp: passar o tempo · an: linha do ano · fu: o que virou lá fora
// ======================================================================
const TIPO = {
  poeta: { m: ['escreve cartas de amor para quem não sabe escrever', 'escreve cartas de amor para quem não sabe escrever'], i: '✍️', sk: 'escrita',
    f: s => `Eu ia dar o curso, juro. Eram ${s} alunos. Faltava só a sala, o professor e o curso.`, s: ['doze', 'trinta', 'cinquenta', 'uns cem', 'doze turmas de trinta'], in: 'Eu dava aula de redação de graça, para doze alunos. Alguém abriu um curso com o meu nome e cobrou.',
    tp: (p) => `${F(p)} te ensinou a começar uma carta sem "espero que esta te encontre bem". Você passou a tarde riscando a primeira linha.`,
    an: p => `${F(p)} escreveu a mesma carta de amor para sete namoradas do pavilhão. Trocou o nome em seis.`, fu: ['publicou um livrinho com as cartas, sem os nomes', 'dá oficina de poesia na biblioteca do bairro'] },
  doce: { m: ['faz doce com o que aparecer', 'faz doce com o que aparecer'], i: '🍮', sk: 'culinaria',
    f: s => `O caminhão já estava aberto. Eram ${s} caixas de leite condensado. Eu só fechei a porta. Por dentro.`, s: ['quatro', 'vinte', 'oitenta', 'duzentas', 'contando assim por cima, mil'], in: 'Eu descarregava caminhão. Eram quatro caixas, e quem assinou a nota foi o chefe.',
    tp: p => `${F(p)} fez um pudim com pão dormido, leite em pó e um segredo que não contou. Vocês comeram de olhos fechados.`,
    an: p => `${F(p)} fez um bolo de aniversário para a cela com bolacha e café. Ninguém fazia aniversário.`, fu: ['abriu uma barraca de doce que faz fila', 'vende pudim na porta da faculdade e já tem freguês com nome'] },
  feijao: { m: ['cria um pé de feijão numa caneca e o chama de Rosângela', 'cria um pé de feijão numa caneca e o chama de Rosângela'], i: '🌱', sk: 'jardinagem',
    f: s => `A porta estava aberta e eu entrei só para ${s}.`, s: ['beber água', 'usar o banheiro', 'ver as horas', 'salvar um gato', 'elogiar a cortina'], in: 'Eu entrei só para fechar o registro. Estava vazando água na calçada, e a rua inteira viu.',
    tp: p => `Vocês mudaram a Rosângela para uma caneca maior. Foi rápido, mas ninguém falou alto nesse dia.`,
    an: p => `A Rosângela, o pé de feijão de ${F(p)}, deu duas vagens. A cela inteira tem opinião sobre o que fazer.`, fu: ['cuida das praças de três bairros', 'tem uma banca de mudas e a maior delas se chama Rosângela'] },
  xadrez: { m: ['joga xadrez com peças de miolo de pão e come as que perde', 'joga xadrez com peças de miolo de pão e come as que perde'], i: '♟️', sk: 'xadrez',
    f: s => `Eu só atravessei a ponte com ${s}. Ninguém falou que não podia.`, s: ['um rádio', 'três televisões', 'uma van', 'duas vans', 'uma van dentro de outra van'], in: 'Eu atravessei com um rádio, que era meu, com nota. A nota sumiu do processo.',
    tp: p => `Vocês jogaram até a noite. ${F(p)} perdeu a rainha e jantou a rainha.`,
    an: p => `${F(p)} ganhou o torneio de xadrez da ala. As peças do adversário estavam mais frescas.`, fu: ['ensina xadrez numa escola, com peças que ninguém pode comer', 'joga na praça e aposta café'] },
  sono: { m: ['narra futebol dormindo', 'narra futebol dormindo'], i: '⚽', sk: 'futebol',
    f: s => `O carro era igualzinho ao meu: ${s}.`, s: ['a mesma cor', 'a mesma marca', 'a mesma buzina', 'quatro rodas', 'e olha que eu nem tenho carro'], in: 'O carro era igual ao meu, da mesma cor. A chave até entrou. Eu percebi na esquina e voltei para devolver.',
    tp: p => `${F(p)} te contou o melhor jogo que já viu. De madrugada, contou de novo, dormindo, com outro placar.`,
    an: p => `${F(p)} narrou uma final inteira dormindo. Aos quarenta do segundo tempo, a ala toda estava acordada, torcendo.`, fu: ['narra o campeonato do bairro numa rádio pequena', 'é a voz do alto-falante da feira'] },
  letra: { m: ['arruma tudo em ângulo reto, até o cobertor dos outros', 'arruma tudo em ângulo reto, até o cobertor dos outros'], i: '📐', sk: 'desenho',
    f: s => `Eu só passei a limpo a assinatura ${s}, que tinha a letra feia.`, s: ['do meu patrão', 'do gerente', 'do meu cunhado', 'do prefeito', 'de umas pessoas aí'], in: 'Eu era da papelada. Passei a limpo o que o meu patrão mandou. A letra era minha, a ideia era dele.',
    tp: p => `${F(p)} te ensinou a dobrar camiseta em quatro movimentos. É a primeira vez que alguma coisa sua fica em pé sozinha.`,
    an: p => `${F(p)} mediu a cela com barbante e avisou que ela é torta. Ninguém dormiu direito depois disso.`, fu: ['faz letreiro de loja, e a cidade ficou mais bonita', 'trabalha numa gráfica e ainda alinha a mesa dos outros'] },
  voz: { m: ['imita qualquer voz do rádio, inclusive a do chuvisco', 'imita qualquer voz do rádio, inclusive a do chuvisco'], i: '📻', sk: 'atuacao',
    f: s => `Eu liguei errado. A pessoa achou que era ${s} e eu fiquei com vergonha de corrigir.`, s: ['a sobrinha', 'o banco', 'a operadora', 'o bispo', 'a sobrinha, o banco e o bispo, no mesmo dia,'], in: 'Eu trabalhava atendendo telefone. A voz da gravação é a minha, mas o roteiro era da firma.',
    tp: p => `${F(p)} fez a novela inteira para a cela: o vilão, a mocinha e a porta rangendo.`,
    an: p => `${F(p)} deu a previsão do tempo pela grade. Errou, mas com uma voz que deu vontade de levar guarda-chuva.`, fu: ['dubla propaganda de supermercado', 'conta história em hospital, com todas as vozes'] },
  carta: { m: ['relê a mesma carta toda noite, em voz baixa', 'relê a mesma carta toda noite, em voz baixa'], i: '✉️', velho: 1, sk: 'escrita',
    f: s => `Eu assinei ${s} sem ler. Estava sem os óculos.`, s: ['um papel', 'dois papéis', 'uma resma', 'um cheque', 'a compra de um barco'], in: 'Eu assinei um papel sem ler. Estava sem os óculos, e quem me deu a caneta era da família.',
    tp: p => `${F(p)} te deixou ler a carta. Tinha quatro linhas, e a última era sobre o portão, que ainda range.`,
    an: p => `Chegou carta nova para ${F(p)}. ${Ele(p)} leu a antiga primeiro, por respeito.`, fu: ['mora com a filha e consertou o portão', 'cuida da portaria de uma escola e sabe o nome de todo mundo'] },
  barco: { m: ['mede tudo em palmo e aumenta um pouco', 'mede tudo em palmo e aumenta um pouco'], i: '🎣', sk: 'marcenaria',
    f: s => `Eu puxei a corda e veio um barco. Tinha uns ${s} metros. Eu ia fazer o quê?`, s: ['três', 'cinco', 'nove', 'catorze', 'três, mas de altura'], in: 'O barco era de três metros e era meu. O meu vizinho pintou o dele igual e o dele sumiu.',
    tp: p => `${F(p)} te contou do maior peixe da vida. No começo da história, cabia na mão. No fim, tiveram que subir no beliche.`,
    an: p => `${F(p)} jura que pescou uma sardinha no ralo do banho. A cela decidiu, por votação, acreditar.`, fu: ['conserta barco e mede com trena, por ordem da esposa', 'vende isca e história na beira da represa'] }
};
// no Centro Socioeducativo: colegas de quarto, sem crime e sem caderno
const TIPOJ = {
  capitais: { m: ['sabe todas as capitais do mundo e faz questão de provar', 'sabe todas as capitais do mundo e faz questão de provar'], i: '🌍', tp: p => `${F(p)} te tomou as capitais da África. Você errou nove e acertou Moroni, que ninguém acerta.`, an: p => `${F(p)} ganhou o quiz da unidade e pediu de prêmio um mapa. Ficou na parede do quarto.` },
  caderno: { m: ['desenha todo mundo com cabeça de bicho, e acerta o bicho', 'desenha todo mundo com cabeça de bicho, e acerta o bicho'], i: '✏️', sk: 'desenho', tp: p => `${F(p)} te desenhou com cabeça de tatu. Você não gostou, mas é você.`, an: p => `${F(p)} fez o mural da quadra. O diretor é uma coruja, e pediu uma cópia.` },
  cachorro: { m: ['sente falta do cachorro e conta dele todo dia', 'sente falta do cachorro e conta dele todo dia'], i: '🐕', tp: p => `${F(p)} te contou do dia em que o cachorro aprendeu a abrir o portão. Vocês ficaram ${B.gpar(p, 'quietos', 'quietas')} um tempo depois.`, an: p => `Levaram o cachorro de ${F(p)} no dia de visita. A unidade inteira fez fila para passar a mão.` },
  leitura: { m: ['está aprendendo a ler e lê em voz alta até rótulo', 'está aprendendo a ler e lê em voz alta até rótulo'], i: '📖', tp: p => `Você ajudou ${F(p)} com a leitura. O texto era uma embalagem de bolacha, e o final surpreendeu os dois.`.replace('os dois', B.gpar(p, 'os dois', 'as duas')), an: p => `${F(p)} leu a primeira carta de casa sem ajuda. Depois leu de novo, para o quarto todo.` },
  bola: { m: ['fala do gol que fez aos nove anos como se fosse ontem', 'fala do gol que fez aos nove anos como se fosse ontem'], i: '⚽', sk: 'futebol', tp: p => `Vocês treinaram falta até apagarem a luz da quadra. ${F(p)} acertou o travessão e comemorou assim mesmo.`, an: p => `${F(p)} fez um gol de cabeça e passou a semana medindo a própria cabeça.` }
};
const TP = c => TIPO[c.k] || TIPOJ[c.k] || TIPO.poeta;
const INOC = c => c.in === 1;
const ficc = c => ({ id: 'pz' + c.u, first: c.n, last: c.l, g: c.g, age: c.a, bond: c.b, av: c.av, hap: 60 });
const cela = (G = B.G) => (st(G).ce || []);
const novoColega = (G, jv, usados, inoc) => {
  const T = jv ? TIPOJ : TIPO, L = Object.keys(T).filter(k => !usados.includes(k)), k = B.pick(L.length ? L : Object.keys(T)), g0 = G.me.g === 'f' ? 'f' : 'm';
  const s = st(G); s.u = (s.u || 0) + 1;
  let f = nomeG(g0, G); for (let i = 0; i < 6 && (f === 'Rosângela' || cela(G).some(x => x.n === f)); i++) f = nomeG(g0, G); // Rosângela é o pé de feijão
  const av = B.avGen({ beard: g0 === 'm' && !jv && B.chance(0.45), glasses: k === 'carta' || B.chance(0.15) });
  return { u: s.u, k, g: g0, n: f, l: B.lastName(G.country || 'BR'), a: jv ? B.rand(14, 17) : T[k].velho ? B.rand(60, 72) : B.rand(22, 58), b: B.rand(28, 45), y: inoc ? B.rand(6, 11) : B.rand(2, 9), av, in: inoc ? 1 : 0, v: [] };
};
const montaCela = G => {
  const P = G.prison, s = st(G); if (!P || P.ag) return;
  const jv = juv(G); if (P.pz === 1 && s.ce) return;
  P.pz = 1;
  const n = jv ? 2 : Math.min(3, 2 + (B.chance(0.5) ? 1 : 0)), L = [], qi = jv ? -1 : B.rand(0, n - 1), us = (s.ck || []).slice();
  for (let i = 0; i < n; i++) { const c = novoColega(G, jv, us.concat(L.map(x => x.k)), i === qi); L.push(c); }
  s.ck = us.concat(L.map(x => x.k)).slice(-5);
  s.ce = L; s.cn = B.rand(2, 48); s.y0 = G.year; s.a0 = G.me.age; s.dias = 0; s.wy = {}; s.vs = s.vs || {}; s.fu = null; s.cs = null; s.kq = null; s.sm = null; s.nl = [];
  if (!s.ro) s.ro = null;
  s.lis = null; s.rc = null; s.jv = jv ? 1 : 0;
  const fiel = G.npcs.filter(p => presente(p) && ['mae', 'pai', 'avo', 'conjuge', 'irmao', 'filho', 'melhoramigo'].includes(p.rel) && p.age >= 18 && p.bond >= 35 && perto(G, p)).sort((a, b) => (b.bond + (b.rel === 'mae' ? 18 : 0)) - (a.bond + (a.rel === 'mae' ? 18 : 0)))[0];
  s.fiel = fiel ? fiel.id : null;
  const some = B.npcs(['amigo', 'melhoramigo']).filter(p => presente(p) && p !== fiel && p.bond < 70);
  s.sum = some.length ? B.pick(some).id : null;
};
// save antigo, ou prisão aberta por outro arquivo: monta na primeira vez que a tela abre
const garante = G => { if (G.prison && !G.prison.ag && !(G.prison.pz === 1 && st(G).ce)) { const p0 = G.prison; montaCela(G); if (p0.served > 0) st(G).y0 = G.year - p0.served; } };

const numero = c => c.v.length;
const conta = (G, c) => {
  const T = TP(c);
  if (!B.limit('pz_ouv' + c.u, 1)) return { t: `${c.n} já contou este ano. "Deixa um pouco para o ano que vem."`, icon: T.i };
  const D = INOC(c) ? T.f(T.s[0]) : T.f(T.s[Math.min(c.v.length, T.s.length - 1)]);
  if (c.v.length < 5) c.v.push(INOC(c) ? 0 : Math.min(c.v.length, T.s.length - 1));
  c.b = B.clamp(c.b + 4);
  const abre = c.v.length === 1 ? vary('conta1', [n => `${n} sentou na beira do beliche: `, n => `${n} conferiu se o corredor estava vazio, que é o jeito dali de começar uma história: `, n => `"Eu sou inocente", disse ${n}, e esperou você rir. Você não riu. `], c.n) : vary('conta2', [n => `Você pediu de novo, e ${n} contou de novo: `, n => `${n} contou a mesma história, com outra pausa: `, n => `De luz apagada, ${n} voltou ao assunto: `], c.n);
  return keep({ t: `${abre}"${D}"${c.v.length === 1 ? ' Você anotou no caderno.' : ' Você abriu o caderno e comparou.'}`, icon: T.i, nolog: c.v.length > 1 });
};
const passaTempo = (G, c) => {
  const T = TP(c);
  if (!B.limit('pz_tp' + c.u, 1)) return { t: `Você e ${c.n} já esgotaram o assunto deste ano. Ficaram num silêncio bom.`, icon: T.i };
  c.b = B.clamp(c.b + B.rand(12, 18)); B.stat('hap', 4); if (T.sk) B.skill(T.sk, B.rand(2, 4)); resp(2);
  return keep({ t: vary('tp_' + c.k, [].concat(T.tp), ficc(c)), icon: T.i, c: 'good' });
};
const viewColega = u => () => {
  const G = B.G, c = cela(G).find(x => x.u === u); if (!c || !G.prison) return { title: 'Sua cela', items: [{ empty: 'O beliche está vazio, com o colchão dobrado.' }] };
  const T = TP(c), jv = juv(G), f = ficc(c), items = [], s0 = st(G);
  items.push({ icon: '🃏', t: 'Passar o tempo', s: 'Amizade e um pouco do ofício', dis: B.used('pz_tp' + u), fn: () => UI().act(() => passaTempo(G, c)) });
  if (!jv) {
    items.push({ icon: '👂', t: c.v.length ? 'Pedir para contar de novo' : 'Perguntar como veio parar aqui', s: 'Uma vez por ano', dis: B.used('pz_ouv' + u), fn: () => UI().act(() => conta(G, c)) });
    if (c.v.length) items.push({ h: `📓 Seu caderno: ${pl(c.v.length, 'versão', 'versões')}` }, { html: `<ol class="pz-cad">${c.v.map(i => `<li>“${esc(T.f(T.s[i] || T.s[0]))}”</li>`).join('')}</ol>` });
    if (c.v.length === 1) items.push({ note: ((s0.livrou ? 'Todo mundo aqui diz que é inocente. De vez em quando, alguém é.' : 'Todo mundo aqui diz que é inocente, e um deles é.') + ' Quem inventa esquece os detalhes. Pergunte de novo no ano que vem.').replace('um deles', G.me.g === 'f' ? 'uma delas' : 'um deles') });
    const cs = st(G).cs;
    if (c.v.length >= 2 && !c.ok && !(cs && !cs.fim)) items.push({ icon: '⚖️', t: `Acreditar em ${c.n}`, s: 'Levar a história para a defensora', hot: true, fn: () => UI().act(() => PZ.acredita(G, c)) });
    if (cs && cs.w === u && !cs.fim) items.push({ icon: '🗂️', t: 'O caso', s: resumoCaso(cs), go: true, hot: true, fn: () => UI().push(viewCaso) });
  }
  return { title: c.n, top: `<div class="prof"><div class="pa">${B.avatar(f)}</div><div><h4>${esc(c.n)} ${esc(c.l)}</h4><p>${B.anos(c.a)} · ${esc(jv ? 'divide o quarto com você' : c.y <= 1 ? 'sai no ano que vem' : `sai em ${c.y} anos`)}</p><p>${esc(cap(pg(f, T.m[0], T.m[1])))}</p></div></div><div class="meters"><div class="meter"><span>Amizade</span><span class="tr"><i style="width:${c.b}%;background:var(--teal)"></i></span><span>${c.b}%</span></div></div>`, items };
};
// quem sai da cela com amizade vira gente da sua vida
const viraAmigo = (G, c, quieto) => {
  if (c.b < 58 || c.np || juv(G) && c.b < 66) return null;
  const f = B.newNpc({ rel: 'amigo', g: c.g, age: c.a, first: c.n, last: c.l, bond: B.clamp(c.b), av: c.av });
  f.pzk = c.k; c.np = f.id; f.met = G.me.age; return f;
};
const colegasAno = G => {
  const s = st(G), jv = juv(G), out = [];
  for (const c of cela(G).slice()) {
    c.a++; if (!jv || c.y > 1) c.y--;
    if (c.y <= 0) {
      s.ce = s.ce.filter(x => x !== c);
      if (s.fu && s.fu.cu) s.fu.cu = s.fu.cu.filter(u => u !== c.u);
      if (s.cs && s.cs.w === c.u && !s.cs.fim) s.cs = null;
      const am = viraAmigo(G, c); if (!am) exCela(G, c);
      out.push(vary('saiu', am ? SAIU_AM : SAIU, ficc(c), c));
    }
  }
  if (s.ce.length < 2 && G.prison.left > 1) { const c = novoColega(G, jv, s.ce.map(x => x.k).concat(s.ck || []), !jv && !s.ce.some(INOC) && (!s.livrou || B.chance(0.35))); s.ce.push(c); s.ck = (s.ck || []).concat(c.k).slice(-5); if (!out.length) out.push(vary('chegou', CHEGOU, ficc(c), c)); }
  return out[0] || '';
};
const exCela = (G, c) => { const s = st(G); s.ex = (s.ex || []).concat({ k: c.k, n: c.n, l: c.l, g: c.g, a: c.a, y: G.year, b: c.b, av: c.av }).slice(-3); };
const SAIU = [p => `${F(p)} saiu hoje. Deixou para você o travesseiro bom, que era o segredo mais bem guardado do quarto.`, p => `${F(p)} foi embora de manhã cedo. O beliche de cima parou de ranger, e vocês demoraram a dormir.`, p => `${F(p)} terminou o tempo del${pg(p, 'e', 'a')}. Deu a mão para cada um, e a volta demorou mais que o previsto.`];
const SAIU_AM = [p => `${F(p)} saiu e prometeu escrever. Todo mundo promete. A carta chegou em onze dias.`, p => `${F(p)} foi embora com um saco plástico e o seu endereço anotado na mão. Fechou a mão até o portão.`, p => `${F(p)} saiu. Na semana seguinte, entrou de novo, pela fila da visita, com um bolo.`];
const CHEGOU = [(p, c) => `Chegou gente nova: ${F(p)}, que ${pg(p, TP(c).m[0], TP(c).m[1])}. Já avisou no primeiro dia.`, (p, c) => `${F(p)} ficou com a cama de cima. ${Ele(p)} ${pg(p, TP(c).m[0], TP(c).m[1])}, e vai ficar um bom tempo.`];

// ---------- mais do convívio (para o ano seguinte não repetir) ----------
const MAIS = {
  poeta: { tp: [p => `${F(p)} te pediu uma palavra que rime com "saudade" sem ser "cidade". Vocês procuraram a noite inteira. Era "metade".`, p => `Vocês escreveram uma carta a quatro mãos para a operadora de telefone. Foi a mais apaixonada das três versões.`, p => `${F(p)} leu um poema novo e perguntou o que você achou. Você disse a verdade. ${Ele(p)} escreveu outro, sobre você.`],
    an: [p => `${F(p)} fez um poema para a diretora. O pedido de colchão novo foi aprovado na mesma tarde.`, p => `${F(p)} corrigiu a placa do refeitório. Agora está escrito "refeição" com cedilha, e a comida continua igual.`] },
  doce: { tp: [p => `${F(p)} te ensinou o ponto do brigadeiro com a tampa de uma panela que não existe. Você treinou o movimento.`, p => `Vocês trocaram três sabonetes por meio quilo de açúcar. Foi a melhor negociação do ano.`, p => `${F(p)} cozinhou de memória, em voz alta, o almoço de domingo inteiro. Vocês jantaram ouvindo.`],
    an: [p => `Descobriram o doce de ${F(p)}. A direção confiscou tudo e, no dia seguinte, perguntou se tinha mais.`, p => `${F(p)} fez cocada sem coco. Ninguém sabe do que era, e ninguém quis perguntar.`] },
  feijao: { tp: [p => `${F(p)} te deixou regar a Rosângela. Ficou do lado, conferindo a quantidade com o olho.`, p => `Vocês fizeram uma estaca de palito para a Rosângela. Ela está mais reta que muita gente.`, p => `${F(p)} te ensinou a olhar a terra com o dedo antes de regar. "Com gente é igual", disse.`],
    an: [p => `Teve revista na ala, e o guarda perguntou o que era a caneca. "É a Rosângela", disse ${F(p)}. O guarda anotou o nome.`, p => `${F(p)} plantou um feijão da Rosângela para cada cela do corredor. A família cresceu.`] },
  xadrez: { tp: [p => `${F(p)} te ensinou a abertura espanhola. Você comeu um bispo por engano e outro de propósito.`, p => `Vocês jogaram sem tabuleiro, só falando as casas. Na jogada vinte, cada um estava ganhando.`, p => `Você ganhou de ${F(p)} pela primeira vez. ${Ele(p)} apertou a sua mão, embrulhou o rei e te deu de lembrança.`],
    an: [p => `Acabou o pão, e ${F(p)} fez as peças de sabão. O torneio ficou mais limpo.`, p => `${F(p)} joga por carta com alguém de outro estado. Uma jogada por mês. Está perdendo desde março.`] },
  sono: { tp: [p => `${F(p)} te ensinou a narrar. Você treinou com duas baratas, e foi um clássico.`, p => `Vocês escalaram o time dos sonhos da ala. Discutiram duas horas por causa do lateral.`, p => `${F(p)} pediu para você gravar na memória o que ${ele(p)} fala dormindo. Era um pênalti. Você contou que entrou.`],
    an: [p => `${F(p)} cochilou na missa e gritou gol. O padre parou, pensou e deu a bênção.`, p => `${F(p)} narrou um jogo de botão no pátio. Vendeu mais emoção que a final de verdade.`] },
  letra: { tp: [p => `Vocês arrumaram a prateleira por tamanho, depois por cor, depois por tamanho de novo. ${F(p)} suspirou de paz.`, p => `${F(p)} te ensinou a fazer letra de convite. Você escreveu o seu nome bonito pela primeira vez.`, p => `${F(p)} fez uma régua com um pedaço de cano. Vocês descobriram que o beliche tem seis graus de inclinação e uma história.`],
    an: [p => `${F(p)} escreveu todas as etiquetas da biblioteca. Teve gente que pegou livro só para olhar a lombada.`, p => `${F(p)} alinhou as mesas do refeitório de madrugada, com autorização. A fila do almoço andou mais rápido e ninguém entendeu.`] },
  voz: { tp: [p => `${F(p)} te ensinou a fazer voz de gerente de banco. Você negou um empréstimo para a cela inteira.`, p => `Vocês dublaram a novela sem som. Na versão da cela, a vilã abriu uma padaria.`, p => `${F(p)} fez a voz da sua mãe, só de te ouvir falar. Ficou igual. Vocês pararam a brincadeira ali.`],
    an: [p => `${F(p)} imitou a sirene do almoço vinte minutos antes. Quatrocentas pessoas fizeram fila.`, p => `${F(p)} fez o Papai Noel no dia de visita das crianças. Uma delas pediu um cavalo, e ${ele(p)} imitou o cavalo.`] },
  carta: { tp: [p => `${F(p)} te contou do portão, da rua e do pé de acerola. Você já saberia chegar na casa sem endereço.`, p => `Vocês responderam a carta juntos. Levou uma tarde, e ficou com cinco linhas. "Uma a mais que a dela", disse ${F(p)}.`.replace('juntos', B.gpar(p, 'juntos', 'juntas')), p => `Você limpou os óculos de ${F(p)} com a barra da camisa. ${Ele(p)} leu até o rótulo do sabonete, de tão contente.`],
    an: [p => `A ala fez uma vaquinha para os óculos novos de ${F(p)}. A primeira coisa que ${ele(p)} viu foi que a cela era pequena. A segunda foi vocês.`, p => `${F(p)} fez aniversário. A ala cantou baixo, por causa da hora, e ficou mais bonito assim.`] },
  barco: { tp: [p => `${F(p)} te ensinou nove nós. Você ainda está pres${o()} pelo dedo no sexto.`, p => `Vocês pescaram da janela com linha de costura. Pegaram uma meia, e era de alguém importante.`, p => `${F(p)} contou a mesma pescaria de ontem. Hoje tinha um tubarão. Você perguntou o nome dele.`],
    an: [p => `${F(p)} fez um barco de palito com 1.200 peças. Diz que são 3.000. É lindo dos dois jeitos.`, p => `Choveu tanto que o pátio alagou. ${F(p)} ficou na porta, de braços cruzados, com cara de dono do porto.`] },
  capitais: { tp: [p => `${F(p)} fez um mapa no chão com tampinha de garrafa. Você viajou até a Mongólia e voltou para o lanche.`, p => `Vocês inventaram um país. A capital é o refeitório, e o hino é curto.`, p => `${F(p)} perguntou para onde você iria primeiro. Você disse "para casa". "Capital?", ${ele(p)} perguntou. Você disse o nome da sua rua.`], an: [p => `${F(p)} corrigiu a professora de geografia, com educação. Foram olhar no atlas, e ${ele(p)} tinha razão.`] },
  caderno: { tp: [p => `${F(p)} te ensinou a desenhar mão. Ficou com seis dedos, e ${ele(p)} disse que era estilo.`, p => `Vocês fizeram um gibi. O herói tem o poder de sair mais cedo da aula.`, p => `${F(p)} desenhou o seu quarto de casa só com o que você contou. Faltou o gato. Você pediu o gato.`], an: [p => `${F(p)} ganhou um estojo novo da professora. Guarda os lápis por ordem de saudade.`] },
  cachorro: { tp: [p => `${F(p)} te mostrou a foto do cachorro. A foto está gasta de um lado, que é o lado do carinho.`, p => `Vocês treinaram um assobio que o cachorro reconhece. Um vira-lata da rua respondeu.`, p => `${F(p)} te deixou escolher o nome do próximo cachorro. Você levou uma semana, com responsabilidade.`], an: [p => `${F(p)} disse que vai ser veterinári${op(p)}. A técnica anotou no relatório e sublinhou.`] },
  leitura: { tp: [p => `Vocês leram uma página inteira hoje. Era do regulamento, e ${F(p)} discordou de dois artigos.`, p => `${F(p)} leu a placa da saída em voz alta. "Sa-í-da." Leu de novo, mais rápido.`, p => `Você e ${F(p)} revezaram um livro de aventura, um parágrafo cada. Apagaram a luz bem no crocodilo.`], an: [p => `${F(p)} leu o cardápio para a fila inteira, com emoção. Era arroz.`] },
  bola: { tp: [p => `Vocês inventaram uma comemoração de gol. Tem onze passos, e ainda não deu para usar.`, p => `${F(p)} te contou do gol dos nove anos com um tijolo no lugar do zagueiro. Você entendeu tudo.`, p => `Vocês jogaram golzinho com bola de meia no corredor até a monitora entrar. Ela entrou no gol.`], an: [p => `${F(p)} virou técnic${op(p)} do time dos menores. Grita muito e abraça mais.`] }
};
for (const k in MAIS) { const T = TIPO[k] || TIPOJ[k]; T.tp = [].concat(T.tp, MAIS[k].tp); T.an = [].concat(T.an, MAIS[k].an); }

// ======================================================================
// 4. DIAS QUE VALEM — escolhe a rotina uma vez, ela anda sozinha todo ano
// Remição (Lei de Execução Penal): 3 dias de trabalho = 1 dia a menos · 12 horas de estudo = 1 dia · 1 livro com resenha = 4 dias (até 12 por ano).
// O jogo conta por ano: a cada 365 dias juntados, um ano a menos. No último ano, metade disso já abre a porta mais cedo.
// ======================================================================
const TRAB = {
  padaria: { i: '🍞', t: 'Padaria', s: 'Pão para 400 às cinco da manhã', of: 'padeir@', sk: 'culinaria', jobs: ['confeiteiro', 'cozinheiro', 'auxiliar_cozinha'], an: [() => 'O pão da padaria da ala ficou tão bom que os guardas passaram a chegar mais cedo.', () => 'Você acertou o ponto do pão doce. A diretora pediu a receita por ofício, em duas vias.', () => `Você já faz a massa de olho fechado. Às cinco da manhã, é o único jeito.`] },
  horta: { i: '🥬', t: 'Horta', s: 'Alface, couve e um espantalho com nome', of: 'jardineir@', sk: 'jardinagem', jobs: ['jardineiro', 'lavrador', 'feirante'], an: [() => 'A horta deu tanta couve que a ala aprendeu dezesseis jeitos de comer couve.', () => 'Você plantou tomate no canto do muro onde bate sol. Agora aquele canto tem fila.', () => 'O espantalho da horta ganhou o uniforme antigo do diretor. Os passarinhos respeitam.'] },
  marcenaria: { i: '🪚', t: 'Marcenaria', s: 'Carteiras para as escolas da cidade', of: 'marceneir@', sk: 'marcenaria', jobs: ['marceneiro', 'servente'], an: [() => 'As carteiras da oficina foram para uma escola da cidade. Embaixo de uma delas, você assinou.', () => 'Você fez um banco que não balança. Teve gente que veio de outra ala para sentar.', () => 'Você consertou a porta da biblioteca. É estranho ser a pessoa que faz uma porta daqui abrir.'] },
  costura: { i: '🧵', t: 'Costura', s: 'Uniformes, bolas e uma cortina de teatro', of: 'costureir@', sk: 'desenho', jobs: ['costureiro'], an: [() => 'Você costurou quarenta bolas de futebol. Uma saiu quadrada e virou travesseiro.', () => 'A cortina do teatrinho da ala é sua. No dia da estreia, aplaudiram a cortina.', () => 'Você fez a barra da calça da ala inteira. Agora todo mundo anda olhando para a frente.'] },
  biblioteca: { i: '📚', t: 'Biblioteca', s: 'O carrinho de livros passa de cela em cela', of: 'bibliotecári@', sk: 'escrita', jobs: ['auxiliar_administrativo', 'repositor'], an: [() => 'Você empurra o carrinho de livros. O mais pedido do ano foi um manual de barcos.', () => 'Alguém devolveu um romance com 23 anos de atraso. Você perdoou a multa.', () => 'Você pôs uma ficha em cada livro para o leitor deixar recado. Já tem duas histórias de amor e uma reclamação.'] }
};
const ofic = k => TRAB[k].of.replace('@', o());
const ESTUDO = {
  escola: { i: '🎒', t: 'Supletivo', s: 'Dois anos, e o diploma do Ensino Médio', cond: G => G.edu.level < 2 },
  tecnico: { i: '🛠️', t: 'Curso técnico', s: 'Dois anos, com certificado que vale lá fora', cond: G => G.edu.level >= 2 && !(G.edu.majors || []).includes(tecDe(G)) },
  leitura: { i: '📖', t: 'Clube de leitura', s: 'Um livro por mês, com resenha: 4 dias a menos por livro', cond: () => true }
};
const TEC_POR = { padaria: 't_cozinha', horta: 't_logistica', marcenaria: 't_eletrica', costura: 't_logistica', biblioteca: 't_ti' };
const tecDe = G => { const r = st(G).ro; return TEC_POR[(r && r.w) || 'biblioteca'] || 't_ti'; };
const TEMPO = {
  time: { i: '⚽', t: 'Time da ala', s: 'Campeonato, camisa emprestada e um juiz teimoso', sk: 'futebol', hea: 4, an: [() => `O time da ala chegou à final e perdeu nos pênaltis. O goleiro era o padre.`, () => 'O time da ala foi campeão. A taça é uma leiteira, e ninguém esquenta leite nela.', () => 'Você fez um gol de canela na semifinal. No resumo da rádio, foi de trivela.', () => `Você virou ${g('o capitão', 'a capitã')} do time. A braçadeira é uma manga de camisa.`] },
  coral: { i: '🎶', t: 'Coral', s: 'Quarenta vozes e um triângulo', sk: 'canto', hea: 1, an: [() => 'O coral cantou no Natal. O diretor chorou e disse que era alergia ao pinheiro, que era de plástico.', () => 'O coral foi cantar no teatro da cidade, com escolta. Foram aplaudidos de pé, e a escolta também.', () => 'Você ganhou um solo de quatro segundos. Ensaiou onze meses.'] },
  radio: { i: '📻', t: 'Rádio da ala', s: 'Recados, música e o horóscopo inventado', sk: 'atuacao', hea: 0, an: [() => 'No seu programa de rádio, o horóscopo de Áries foi "dia bom para ficar em casa". Ninguém achou graça, e depois todo mundo achou.', () => 'A rádio da ala leu no ar uma carta de amor sem assinatura. Dezenove pessoas se reconheceram.', () => 'Você entrevistou a cozinheira na rádio. Ela não revelou o que era aquilo de quinta-feira.'] },
  domino: { i: '🎲', t: 'Dominó no pátio', s: 'Batida alta e paz na mesa', sk: 'xadrez', hea: 1, an: [() => 'Você ganhou o torneio de dominó batendo tão forte que pediram silêncio na ala vizinha.', () => 'Faz dois meses que a dupla do canto não perde. Desconfiam do jeito que ela tosse.', () => 'O dominó do pátio perdeu uma peça. Agora o cinco-e-dois é uma bolacha com pintas.'] }
};
// no Centro Socioeducativo: as mesmas oficinas, à tarde, depois da aula
const TRABJ = { padaria: 'Oficina de pão, depois da aula', horta: 'Canteiro, regador e um espantalho com nome', marcenaria: 'Bancos, caixas e uma casinha de cachorro', costura: 'Bolas, bandeirinhas e a cortina do teatro', biblioteca: 'Cuidar dos livros e indicar para os outros' };
const OFJ = [() => 'O instrutor da oficina pediu para você mostrar aos novos como faz. Você mostrou devagar, do jeito que queria que tivessem mostrado.', () => 'Teve feira dos trabalhos da oficina. A sua família comprou o seu, pelo preço cheio.', () => 'Você errou a mesma peça quatro vezes e acertou na quinta. O instrutor guardou as cinco, em fila.', () => 'O seu trabalho da oficina foi parar na sala da diretora. Ela mostra para as visitas.'];
const TLJ = [() => 'Teve festival na unidade: teatro, música e um número de mágica em que a moeda sumiu de verdade.', () => 'O jogo contra o time dos monitores acabou empatado. Os dois lados dizem que ganharam.', () => 'Você apresentou uma coisa no sarau da unidade. Tremeu no começo e quis repetir no final.'];
const cx = (G, k) => (st(G).wy || {})[k] || 0;
const rotinaTxt = G => { const r = st(G).ro; if (!r) return 'Trabalho, estudo e tempo livre. Escolha uma vez e ela anda sozinha'; return [r.w && TRAB[r.w].t, r.e && ESTUDO[r.e].t, r.l && TEMPO[r.l].t].filter(Boolean).join(' · '); };
const diasDe = r => (r ? (r.w ? 82 : 0) + (r.e === 'leitura' ? 46 : r.e ? 78 : 0) : 0);
const viewRotina = () => {
  const G = B.G, s = st(G), jv = juv(G), r = s.ro || {}; if (!G.prison) return { title: 'Seus dias', items: [{ empty: 'Os dias agora são seus.' }] };
  const set = (c, k) => () => { s.ro = Object.assign({}, s.ro || {}); if (s.ro[c] === k) delete s.ro[c]; else s.ro[c] = k; if (!s.ro.w && !s.ro.e && !s.ro.l) s.ro = null; if (s.ro && s.ro.e === 'tecnico' && !ESTUDO.tecnico.cond(G)) delete s.ro.e; UI().refresh ? UI().refresh() : 0; };
  const item = (c, k, X) => ({ icon: X.i, t: X.t, s: X.s, r: r[c] === k ? '✔' : '', hot: r[c] === k, fn: set(c, k) });
  const it = [];
  if (!jv) it.push({ html: `<div class="pz-rem"><b>${B.num(s.dias || 0)} de 365 dias remidos</b><div class="mb"><i style="width:${Math.min(100, (s.dias || 0) / 3.65)}%"></i></div><small>${s.ro ? `A sua rotina rende uns ${diasDe(s.ro)} dias por ano.` : '3 dias de trabalho tiram 1 da pena. 12 horas de estudo tiram outro. Cada livro com resenha tira 4.'}</small></div>` });
  else it.push({ note: 'Oficina e escola contam na avaliação da equipe técnica.' });
  it.push({ h: jv ? 'Oficina' : 'Trabalho' }); Object.keys(TRAB).forEach(k => { const sb = jv ? TRABJ[k] : TRAB[k].s; it.push(Object.assign(item('w', k, TRAB[k]), { s: cx(G, k) ? `${sb} · ${B.anos(cx(G, k))} de prática` : sb })); });
  it.push({ h: 'Estudo' }); if (jv) it.push(Object.assign(item('e', 'leitura', ESTUDO.leitura), { s: 'Um livro por mês, à escolha' }), { note: 'A escola da unidade é todo dia e já vale por si.' }); else Object.keys(ESTUDO).filter(k => ESTUDO[k].cond(G)).forEach(k => it.push(item('e', k, k === 'tecnico' ? Object.assign({}, ESTUDO.tecnico, { t: (B.majorDef(tecDe(G)) || {}).name || 'Curso técnico' }) : ESTUDO[k])));
  it.push({ h: 'Tempo livre' }); Object.keys(TEMPO).forEach(k => it.push(jv ? Object.assign(item('l', k, TEMPO[k]), { t: TEMPO[k].t.replace(' da ala', ' da unidade'), s: { time: 'Campeonato e camisa emprestada', coral: 'Vozes, palmas e um triângulo', radio: 'Recados, música e horóscopo inventado', domino: 'Batida alta e paz na mesa' }[k] }) : item('l', k, TEMPO[k])));
  it.push({ note: 'Toque de novo para tirar. Vale a partir do próximo ano.' });
  return { title: jv ? 'Seus dias na unidade' : 'Seus dias', items: it };
};
// o ano da rotina: ganhos, remição, diplomas. Devolve uma linha para o diário (no máximo uma sai por ano)
const rotinaAno = G => {
  const s = st(G), r = s.ro, P = G.prison, out = []; if (!r) return out;
  s.wy = s.wy || {};
  const jv = juv(G);
  if (r.w) {
    const T = TRAB[r.w]; s.wy[r.w] = (s.wy[r.w] || 0) + 1; B.skill(T.sk, B.rand(4, 7)); bom(G);
    if (s.wy[r.w] === 2) { s.of = r.w; out.push([9, `Dois anos de ${T.t.toLowerCase()}, e veio o certificado: agora você é ${ofic(r.w)}. Está escrito, com carimbo.`, 'good']); B.memory(`Aprendeu a ser ${ofic(r.w)} na ${jv ? 'unidade' : 'prisão'}`, T.i); }
    else out.push([3, () => (jv ? vary('ofj', OFJ) : vary('an_' + r.w, T.an))]);
  }
  if (r.e) {
    B.stat('int', B.rand(1, 3)); if (r.e !== 'leitura' || B.chance(0.5)) bom(G);
    if (r.e !== 'leitura') {
      const k = 'e_' + r.e; s.wy[k] = (s.wy[k] || 0) + 1;
      if (s.wy[k] >= 2) {
        const e = G.edu; e.degrees = e.degrees || []; e.majors = e.majors || [];
        if (r.e === 'escola' && e.level < 2) { e.level = 2; e.degrees.push('Ensino Médio (supletivo)'); out.push([10, 'Você terminou o Ensino Médio. A beca era um lençol tingido, e ficou bem em todo mundo.', 'good big']); B.memory('Terminou o Ensino Médio na prisão', '🎒'); }
        if (r.e === 'tecnico') { const m = B.majorDef(tecDe(G)); if (m && !e.majors.includes(m.id)) { e.level = Math.max(e.level, 3); e.majors.push(m.id); e.degrees.push(m.name); out.push([10, `Você se formou: ${m.name}. O diploma veio num envelope, e o envelope passou por seis mãos com cuidado.`, 'good big']); B.memory('Concluiu ' + m.name, '🛠️'); } }
        s.wy[k] = 0; r.e = 'leitura';
      }
    } else out.push([2, () => vary('livro', LIVRO)]);
  }
  if (r.l) { const T = TEMPO[r.l]; B.stat('hap', 3); if (T.hea) B.stat('hea', fragil(G) ? 1 : T.hea); if (T.sk) B.skill(T.sk, B.rand(2, 4)); resp(3); cela(G).forEach(c => { c.b = B.clamp(c.b + 2); }); out.push([4, () => (jv ? vary('tlj', TLJ) : vary('an_' + r.l, T.an))]); }
  if (r.w && r.e) { s.vir = (s.vir || 0) + 1; if (s.vir === 4) { const GR = B.sys.growth, tr = G.me.traits || []; const t = GR && (tr.includes('encrenqueiro') ? GR.lose('encrenqueiro', 'quatro anos de rotina') : tr.includes('preguicoso') ? GR.gain('esforcado', 'quatro anos de rotina') : ''); if (t) out.push([8, `Quatro anos acordando cedo para fazer uma coisa com as mãos. ${t}`, 'good']); } }
  if (!jv) {
    s.dias = (s.dias || 0) + diasDe(r) + (r.w || r.e ? B.rand(-6, 8) : 0);
    if (s.dias >= 365 && P.left > 1) { s.dias -= 365; P.left--; s.rmt = (s.rmt || 0) + 1; out.push([11, () => vary('rem', REM), 'good']); }
    else if (P.left === 2 && s.dias >= 183) { s.dias = 0; P.left = 1; s.rmt = (s.rmt || 0) + 1; }
  } else if (B.chance(0.5)) bom(G);
  return out;
};
const REM = [() => 'Chegou a conta da remição: um ano a menos. Você leu o papel três vezes, e nas três dizia a mesma coisa.', () => 'Somaram os seus dias de trabalho e estudo: um ano a menos. Foi a primeira vez que hora extra valeu a pena, literalmente.', () => 'Mais um ano remido. Você riscou 365 dias da parede de uma vez, e o giz acabou.'];
const LIVRO = [() => 'No clube de leitura, vocês leram um policial. Metade da ala acertou o culpado na página 12.', () => 'A sua resenha do mês tinha uma frase só: "Chorei no ônibus da página 90." Valeu os quatro dias.', () => 'O clube de leitura brigou por causa do final de um romance. Fizeram uma votação e o final perdeu.', () => 'Você leu um livro de 700 páginas em que o personagem principal quer sair de uma ilha. Recomendou com ressalvas.', () => 'O clube de leitura leu poesia. Um guarda parou na porta para ouvir e disse que estava só conferindo a porta.'];

// ======================================================================
// 5. LÁ FORA CONTINUA — quem vem no domingo, quem some, quem pergunta
// ======================================================================
const VEM = ['mae', 'pai', 'irmao', 'conjuge', 'namorado', 'noivo', 'filho', 'enteado', 'melhoramigo', 'amigo', 'avo', 'neto', 'tio', 'primo'];
const visitas = G => B.npcs(VEM).filter(p => presente(p) && (!['amigo', 'tio', 'primo'].includes(p.rel) || p.bond >= 55)).sort((a, b) => (b.id === st(G).fiel) - (a.id === st(G).fiel) || b.bond - a.bond);
const dom = (G, p) => (st(G).vs || {})[p.id] || 0;
const TRAZ = ['um pote de feijão que passou por três revistas', 'bolo de fubá cortado em quadradinhos, por exigência do portão', 'as fotos do aniversário, reveladas, porque celular não entra', 'um casaco com o seu cheiro antigo', 'notícia de todo mundo, em ordem alfabética', 'uma revista de palavras cruzadas já começada'];
const visita = (G, p) => {
  if (!B.limit('visit_' + p.id, 1)) return { t: `${F(p)} já veio este ano nesse dia especial. Os domingos normais continuam.`, icon: '🪑' };
  const s = st(G), longe = !perto(G, p);
  if (longe) { B.bond(p, 3); B.stat('hap', 4); return keep({ t: `${F(p)} mora longe e pediu uma visita por vídeo. A imagem travou no meio de um sorriso, e ficou uma foto boa.`, icon: '📹', c: 'good' }); }
  if (p.id === s.fiel) { s.vs = s.vs || {}; s.vs[p.id] = dom(G, p) + 1; B.bond(p, 4); B.stat('hap', 6); return keep({ t: vary('visf', [() => `${F(p)} veio, como todo domingo. Hoje trouxe ${B.pick(TRAZ)}.`, () => `${F(p)} veio, e já conhece a fila inteira pelo nome. Guardam lugar para ${ele(p)}, e ${ele(p)} guarda para os outros.`, () => `${F(p)} veio mais cedo e ficou até o último minuto. Vocês não falaram nada de importante. Era o combinado.`, () => `${F(p)} veio e arrumou a gola da sua camisa por cima da mesa. O guarda olhou para o outro lado.`]), icon: '🫂', c: 'good' }); }
  if (!B.chance(Math.max(0.12, p.bond / 100))) return keep({ t: vary('naoveio', [() => `Você pôs a melhor camisa e esperou ${F(p)}. A cadeira da frente ficou vazia até o sinal.`, () => `${F(p)} não veio. Mandou dizer que era ${p.age < 18 ? 'semana de prova' : 'o trabalho'}. Podia ser.`, () => `${F(p)} chegou até o portão e voltou. Quem contou foi o guarda, com jeito.`]), icon: '🪑' });
  s.vs = s.vs || {}; s.vs[p.id] = dom(G, p) + 1; B.bond(p, 6); B.stat('hap', 6);
  const kid = ['filho', 'enteado', 'neto'].includes(p.rel) && p.age < 12;
  return keep({ t: kid ? vary('viskid', [() => `${F(p)} trouxe um desenho em que você está maior que a casa. "É para caber", explicou.`, () => `${F(p)} passou a visita inteira te mostrando um dente mole. Foi a melhor visita do ano.`, () => `${F(p)} perguntou se você tem amigos aqui. Você apresentou, um por um.`]) : vary('vis', [() => `${F(p)} veio e trouxe ${B.pick(TRAZ)}.`, () => `${F(p)} veio. Vocês falaram uma hora sobre o preço do tomate, que era o jeito de falar do resto.`, () => `${F(p)} veio com uma lista de assuntos num papelzinho. Não deu tempo da metade, e o papelzinho ficou com você.`, () => `${F(p)} te contou a novela inteira em vinte minutos, com os atores trocados.`, () => `Vocês passaram a visita inteira rindo de uma história velha. O guarda deu mais cinco minutos e fingiu que o relógio parou.`, () => `${F(p)} segurou a sua mão por cima da mesa e reclamou da fila por quarenta minutos. Era carinho.`]), icon: '🫂', c: 'good' });
};
const CARTA = [
  { t: 'Contar a verdade', s: 'Como é, sem enfeite', fx: (G, p) => (p.bond >= 45 || B.chance(0.6) ? [7, vary('cver', [() => `Você contou como é, inclusive a parte do medo. ${F(p)} respondeu em cinco dias, com a letra apressada: "Obrigad${op(p)} por não fingir."`, () => `Você escreveu que sente falta até de lavar a louça. ${F(p)} respondeu com a foto da pia cheia: "Está te esperando."`, () => `Você contou o que fez e o que pensa disso agora. ${F(p)} respondeu em uma linha: "Li duas vezes. Domingo eu vou."`])] : [2, `Você contou tudo. ${F(p)} demorou dois meses para responder, e respondeu sobre outra coisa. Mas respondeu.`]) },
  { t: 'Dizer que está tudo bem', s: 'Um clássico', fx: (G, p) => [B.rand(1, 3), vary('cbem', [() => `Você escreveu que estava tudo ótimo, que a comida era boa e que tinha engordado. ${F(p)} respondeu: "Que bom." E mandou um casaco.`, () => `Você escreveu que estava tudo bem quatro vezes na mesma página. ${F(p)} contou as vezes.`, () => `Você escreveu que aqui é tranquilo e que dorme cedo. ${F(p)} respondeu que também está tudo ótimo por lá. Vocês mentem com a mesma letra.`])] },
  { t: 'Contar uma história da cela', s: 'Material não falta', fx: (G, p) => { const c = B.pick(cela(G)); return [5, c ? `Você contou de ${c.n}, que ${pg(c, TP(c).m[0], TP(c).m[1])}. ${vary('cres', [() => `${F(p)} leu em voz alta na mesa do almoço, fazendo as vozes.`, () => `${F(p)} respondeu com três perguntas, todas sobre ${c.n}.`, () => `Na carta seguinte, ${F(p)} mandou um abraço para você e outro para ${c.n}.`])}` : `Você contou do dia em que a gelatina tremeu sozinha. ${F(p)} leu em voz alta no almoço.`]; } }
];
const escreve = async (G, p) => {
  if (B.used('pz_carta' + p.id)) return { t: `A carta deste ano para ${F(p)} já foi. O correio daqui tem o ritmo dele.`, icon: '✉️' };
  const i = await UI().modal({ icon: '✉️', title: `Carta para ${F(p)}`, text: p.age < 7 ? `${F(p)} ainda não lê sozinh${op(p)}. Alguém vai ler em voz alta.` : 'Uma folha, frente e verso. O que você escreve?', choices: CARTA.map(c => ({ t: c.t, sub: c.s })) });
  if (!G.prison || !B.limit('pz_carta' + p.id, 1)) return null;
  const [d, t] = (CARTA[i] || CARTA[0]).fx(G, p); B.bond(p, d); B.stat('hap', 2); B.skill('escrita', 1);
  return keep({ t, icon: '✉️', c: d >= 5 ? 'good' : '' });
};
const viewPessoaV = id => () => {
  const G = B.G, p = B.npc(id); if (!p || !G.prison) return { title: 'Visitas', items: [{ empty: 'O horário de visita acabou.' }] };
  const n = dom(G, p), it = [
    { icon: '🫂', t: perto(G, p) ? 'Pedir uma visita' : 'Visita por vídeo', s: p.bond >= 60 ? 'Vem com certeza, ou quase' : p.bond >= 30 ? 'Talvez venha' : 'Faz tempo que não aparece', dis: B.used('visit_' + id), fn: () => UI().act(() => visita(G, p)) },
    { icon: '✉️', t: 'Escrever uma carta', s: 'Uma por ano', dis: B.used('pz_carta' + id), fn: () => UI().act(() => escreve(G, p)) }];
  if (B.sys.conversa && B.sys.conversa.item) it.unshift(B.sys.conversa.item(p));
  if (PARF.includes(p.rel) && p.bond < 30) it.push({ note: `Você e ${esc(F(p))} estão por um fio. Carta ajuda. Verdade ajuda mais.` });
  return { title: F(p), top: `<div class="prof"><div class="pa">${B.avatar(p)}</div><div><h4>${esc(B.name(p))}</h4><p>${esc(B.relName(p))} · ${B.anos(p.age)}</p><p>${n ? `${pl(n, 'visita', 'visitas')} nesta temporada` : 'Ainda não veio'}</p></div></div><div class="meters"><div class="meter"><span>Relação</span><span class="tr"><i style="width:${p.bond}%;background:var(--tom)"></i></span><span>${Math.round(p.bond)}%</span></div></div>`, items: it };
};
const PARF = ['conjuge', 'noivo', 'namorado'];
const pp0 = K.prisonPeople;
K.prisonPeople = () => {
  const G = B.G, P = G.prison; if (!P || P.ag) return pp0(); garante(G);
  const L = visitas(G), s = st(G), sm = s.sum && B.npc(s.sum);
  const it = L.length ? L.slice(0, 14).map(p => ({ av: p, t: B.name(p), s: `${B.relName(p)}${p.id === s.fiel ? ' · vem todo domingo' : dom(G, p) ? ` · ${pl(dom(G, p), 'visita', 'visitas')}` : ''}`, meter: { v: p.bond }, go: true, fn: () => UI().push(viewPessoaV(p.id)) })) : [{ empty: 'Ninguém na lista de visitas. O pessoal da pastoral passa às quintas, com violão.' }];
  if (sm && sm.alive && AMZ.includes(sm.rel)) it.push({ av: sm, t: B.name(sm), s: 'Prometeu vir. Ainda não veio', go: true, fn: () => UI().push(viewPessoaV(sm.id)) });
  return { title: 'Lá fora', items: [{ note: juv(G) ? 'Visita aos sábados e domingos. Carta, quando quiser.' : 'Domingo é dia de visita. Carta leva uma semana para sair e outra para chegar.' }].concat(it) };
};
const AMZ = ['amigo', 'melhoramigo'];
// a pergunta: uma por pena
B.ev({ id: 'pz_quando', min: 20, max: 80, p: 0.5, once: false, prison: true, icon: '🖍️',
  cond: G => !!G.prison && !G.prison.ag && G.prison.pz === 1 && !st(G).kq && G.prison.left >= 2 && !juv(G) && kidQ(G).length > 0,
  setup: G => { const k = B.pick(kidQ(G)); st(G).kq = { id: k.id, r: 0 }; return { k }; },
  title: (G, c) => 'Quando você volta?', text: (G, c) => `${F(c.k)}, ${B.anos(c.k.age)}, esperou a visita quase acabar para perguntar. Trouxe a pergunta decorada de casa: "Quando você volta?"`,
  choices: [
    { t: 'Contar nos dedos', fx: (G, c) => { const n = G.prison.left; st(G).kq.r = 1; B.bond(c.k, 10); return { t: `Você contou ${pl(n, 'dedo', 'dedos')}${n > 10 ? `, com os ${dele(c.k)} emprestados` : ''}. ${F(c.k)} fechou a mão com os dedos dentro e levou para casa.`, c: 'good' }; } },
    { t: 'Dizer que você está viajando a trabalho', fx: (G, c) => { st(G).kq.r = 2; B.bond(c.k, 2); return { t: `${F(c.k)} olhou para a grade, para o guarda e para você. "Então traz um presente", disse. ${Ele(c.k)} sabia.` }; } },
    { t: 'Dizer a verdade: você errou e está pagando', fx: (G, c) => { st(G).kq.r = 3; B.bond(c.k, 6); B.stat('karma', 3); const inj = G.prison.inj; return { t: inj ? `Você disse que foi um engano e que os adultos estavam consertando. "Adulto demora", disse ${F(c.k)}.` : `Você disse que fez uma coisa errada e que estava pagando. ${F(c.k)} pensou. "Eu também já quebrei um vaso", disse, e te deu a mão.`, c: 'good' }; } }
  ] });
const kidQ = G => B.npcs(['filho', 'enteado']).filter(k => presente(k) && k.age >= 4 && k.age <= 11 && k.bond >= 20 && perto(G, k));

// ---------- a linha do ano: no máximo uma, do assunto que há mais tempo não aparece ----------
const linhaFora = G => {
  const s = st(G), jv = juv(G), out = [], P = G.prison, f = s.fiel && B.npc(s.fiel), n = G.year - (s.y0 || G.year);
  if (f && presente(f)) {
    if (f.bond >= 25) { s.vs = s.vs || {}; s.vs[f.id] = dom(G, f) + B.rand(44, 51); B.bond(f, 3); out.push(['fiel', 4, () => vary('fiel', FIEL, f, dom(G, f), n)]); }
  } else if (f && !f.alive && s.lf !== f.id) { s.lf = f.id; s.fiel = null; out.push(['fiel', 12, `No domingo, a cadeira ${pg(f, 'do seu', 'da sua')} ${B.relName(f).toLowerCase()} ficou vazia, e um guarda antigo tirou o quepe. Você não precisou explicar.`]); }
  const sm = s.sum && B.npc(s.sum);
  if (sm && sm.alive && AMZ.includes(sm.rel) && !s.sm && n >= 1) { s.sm = 1; B.bond(sm, -12); out.push(['some', 6, vary('some', SOME, sm)]); }
  const pr = B.partner(); if (pr && presente(pr) && n >= 1) out.push(['par', 4, () => vary(pr.bond >= 45 ? 'parb' : 'parm', pr.bond >= 45 ? PARB : PARM, pr)]);
  const k = B.pick(kidQ(G)) || null; if (k) out.push(['kid', 4, () => vary('kid', KIDL, k, s.kq)]);
  const c = B.pick(cela(G)); if (c) out.push(['cela', 4, () => vary('ac_' + c.k, [].concat(TP(c).an), ficc(c))]);
  if (!jv) out.push(['mundo', 2, () => vary('mundo', MUNDO)]); else out.push(['mundo', 2, () => vary('mundoj', MUNDOJ)]);
  return out.filter(x => x[2]);
};
const FIEL = [
  (p, n) => `${cap(quem(p))} veio todo domingo. Com o último, foram ${n}. Quem conta é você. ${Ele(p)} diz que perdeu a conta.`,
  (p, n) => `Choveu o ano inteiro aos domingos. ${cap(quem(p))} comprou um guarda-chuva melhor.`,
  (p, n) => `Os guardas já chamam ${quem(p)} pelo nome e guardam a cadeira do canto, que não bambeia.`,
  (p, n) => `${cap(quem(p))} não faltou um domingo. Numa das vezes, dormiu sentad${op(p)}. Vocês ficaram assim, uma hora, e foi uma boa visita.`,
  (p, n) => `${cap(quem(p))} ficou amig${op(p)} da fila da visita. Já tem grupo, rifa e uma excursão marcada.`,
  (p, n) => p.rel === 'mae' && 'Sua mãe discutiu com a revista por causa de um pudim. O pudim entrou.',
  (p, n) => p.age >= 60 && `${cap(quem(p))} pega dois ônibus para vir. Esse ano o segundo mudou de linha, e ${ele(p)} saiu de casa meia hora mais cedo para dar no mesmo.`];
const SOME = [p => `${F(p)} disse que viria no domingo. Faz um ano que é domingo que vem.`, p => `${F(p)} parou de responder as cartas. A última dizia "a gente se fala".`, p => `Você soube por outra pessoa que ${F(p)} mudou de casa. A sua carta deve ter chegado para alguém.`];
const PARB = [p => `${F(p)} guarda o seu lado da cama. Contou isso na visita, como quem fala do tempo.`, p => `No aniversário de vocês, ${F(p)} trouxe um bolo. Partiram com a régua da oficina.`, p => `${F(p)} consertou o chuveiro sozinh${op(p)} e trouxe a peça velha para te mostrar.`, p => `${F(p)} te escreve toda terça. A carta conta a semana, e no fim tem sempre um "aqui está chovendo", mesmo quando não está.`];
const PARM = [p => `${F(p)} veio duas vezes este ano. Na segunda, vocês dois olharam muito para o relógio.`.replace('vocês dois', B.gpar(p, 'vocês dois', 'vocês duas')), p => `A carta de ${F(p)} tinha uma página, com espaço sobrando embaixo.`, p => `${F(p)} disse que está tudo bem em casa. Disse muito rápido.`];
const KIDL = [(k, q) => `${F(k)} mandou a marca da altura num barbante. Você amarrou no beliche: cresceu quatro dedos.`, (k, q) => `Na escola pediram para desenhar a família. ${F(k)} te desenhou na janela, dando tchau.`, (k, q) => q && q.r === 1 && `${F(k)} veio na visita e abaixou um dedo. Tinha contado certo.`, (k, q) => q && q.r === 2 && `${F(k)} perguntou da viagem. Você inventou uma cidade, e ${ele(k)} pediu para ver no mapa.`, (k, q) => `${F(k)} aprendeu a andar de bicicleta. Quem segurou o banco te contou tudo, com o vento e o tombo.`];
const MUNDO = [() => 'Mais um ano. Você riscou os tracinhos da parede e descobriu que alguém tinha riscado antes, e parado no mesmo número.', () => `Você virou ${g('o rei', 'a rainha')} do truco do pavilhão. O reinado durou até quinta.`, () => 'O cardápio mudou de nome. O prato, não.', () => 'Um passarinho fez ninho na luminária do corredor. A ala inteira passou a falar baixo até ele voar.', () => 'Faltou luz na noite da final. A ala acompanhou pela gritaria do bairro e acertou o placar.', () => 'Você aprendeu a cortar cabelo com a régua como guia. Todo mundo ficou com cara de segunda-feira.', () => 'Trocaram a lâmpada do corredor. Fazia quatro anos que ela piscava, e três pessoas não conseguiram dormir com a nova.', () => 'O relógio do pátio parou às dez e dez. Ninguém pediu para consertar.'];
const MUNDOJ = [() => 'A professora do supletivo leu a sua redação para a turma. Não disse de quem era. Todo mundo olhou para você.', () => `Você virou ${g('o rei', 'a rainha')} do pingue-pongue da unidade. A raquete tem até capa.`, () => 'A assistente social disse que você está mudando. Você perguntou se era de tamanho. Era também.', () => 'Na oficina, você fez um pão que cresceu demais e saiu do forno com forma de nuvem. Comeram a nuvem.', () => 'Plantaram um pé de manga no pátio da unidade. O técnico disse que demora anos, e que é essa a ideia.'];

// ======================================================================
// 6. A IDEIA — a fuga em capítulos. É desenho animado: quase sempre dá errado, e dá errado bonito.
// pc: as três peças · uma por ano, com calma ou na pressa · ds: desconfiança (0-100)
// ======================================================================
const PLANO = {
  colher: { i: '🥄', t: 'O túnel de colher', s: 'Uma colher, um pôster e muita paciência', pc: [
      ['Uma colher', () => 'Você guardou a colher da sopa na manga. O resto da semana, tomou sopa com educação e com a mão.'],
      ['Um pôster para tapar o buraco', () => 'O único pôster da papelaria era de um golfinho. O golfinho agora esconde a liberdade.'],
      ['Um balde para a terra', () => 'A terra foi parar na horta, um bolso por dia. As cenouras nunca estiveram tão bonitas.']],
    fim: ['O túnel saiu na sala do diretor. No dia do aniversário do diretor. Cantaram parabéns, cortaram o bolo e só então chamaram a guarda.', 'O túnel fez uma curva sem avisar e saiu na sua própria cela, do outro lado do golfinho.', 'Você calculou certo a distância e errou a direção. Saiu no refeitório, no meio da fila, e ainda pegou bandeja.'],
    ok: 'O túnel saiu num bueiro, do outro lado da rua. O golfinho ficou olhando para o lado.', mem: 'com uma colher de sopa' },
  algodao: { i: '☁️', t: 'O fardo de algodão', s: 'A oficina manda algodão para fora toda terça', pc: [
      ['Dois sacos de estopa', () => 'Os sacos vieram da cozinha e cheiram a batata. O fardo vai ter esse detalhe.'],
      ['Algodão para o recheio', () => 'O algodão saiu de onze travesseiros, um punhado de cada. A ala reclama de torcicolo.'],
      ['Um prendedor de nariz', () => 'Algodão faz espirrar. O prendedor veio do varal, e você treina falar com ele: "bom dia" sai "bob dia".']],
    fim: ['Descobriram que fardo de algodão não espirra. O seu espirrou três vezes, e alguém disse "saúde".', 'O caminhão saiu com você dentro e parou na cidade: era a lavanderia da própria prisão, filial dois.', 'O fardo foi escolhido para a exposição da oficina. Você ficou dois dias no saguão, com uma etiqueta de segundo lugar.'],
    ok: 'O caminhão andou, andou e parou num semáforo. Um fardo de algodão desceu, atravessou na faixa e sumiu.', mem: 'vestindo uma fantasia de fardo de algodão' },
  coral: { i: '🎶', t: 'A turnê do coral', s: 'Se o coral sai para cantar, o coral sai', pc: [
      ['As partituras', () => 'O repertório tem três músicas. Uma delas fala de uma porta aberta, e ninguém da direção reparou.'],
      ['Um convite de fora', () => 'Você escreveu para um festival de corais. O festival respondeu, encantado, com dois pontos de exclamação.'],
      ['Uma batina com bolso', () => 'A batina do coral ganhou um bolso interno. Cabe um boné, um bigode e um sanduíche.']],
    fim: ['O coral foi, cantou tão bem que pediram bis, e no bis já tinham contado as cabeças. Ganharam o festival e voltaram com a taça e a escolta.', 'Você saiu pela coxia e entrou no palco de novo, pelo outro lado. A plateia achou que fazia parte.', 'Na hora de sumir, vocês todos tiveram a mesma ideia. O palco ficou com um triângulo e nenhum coral. Repararam.'],
    ok: 'No meio do bis, uma das vozes foi ficando mais baixa, mais baixa, e sumiu. Era a sua, e já estava na rodoviária.', mem: 'no bis de um festival de corais' },
  balao: { i: '🎈', t: 'O balão de lençóis', s: 'Quarenta lençóis e uma noite de festa junina', pc: [
      ['Quarenta lençóis', () => 'Quarenta lençóis sumiram do varal, de dois em dois. A lavanderia culpou o vento, que não tem defesa.'],
      ['Um cesto que aguente', () => 'O cesto de roupa suja aguenta uma pessoa e meia. A meia pessoa vai ser o lanche.'],
      ['O caderno dos ventos', () => 'Você anotou o vento por três meses. O caderno parece poesia: "terça, brisa. Quarta, nada. Quinta, quase."']],
    fim: ['O balão subiu quatro metros, girou devagar e pousou no pátio, em cima da quadrilha. Você dançou até ser reconhecid@.', 'O balão subiu lindo. Sem o cesto. Você ficou embaixo, dando tchau para os lençóis.', 'O vento mudou e o balão entrou pela janela da diretora, que estava regando as plantas. Ela regou o balão.'],
    ok: 'O balão passou por cima do muro na hora dos fogos. A festa inteira aplaudiu, achando que era número do programa.', mem: 'num balão de quarenta lençóis' },
  teatro: { i: '🎭', t: 'A peça chamada "A Fuga"', s: 'Ensaiar na frente de todo mundo é o disfarce', pc: [
      ['Um roteiro', () => 'A peça tem três atos. No terceiro, todos saem pela porta da frente. A direção elogiou o realismo.'],
      ['Um uniforme de guarda, de figurino', () => 'O figurino ficou tão bom que um guarda de verdade te pediu para cobrir o turno dele.'],
      ['Os convites da plateia', () => 'A diretora convidou a família. A primeira fila vai estar ocupada batendo palma.']],
    fim: ['A peça foi tão bem que pediram outra sessão. E outra. Na quarta, você esqueceu de fugir.', 'No terceiro ato, vocês saíram pela porta. Um crítico na plateia achou o final previsível e chamou a segurança.', 'O guarda do figurino e o guarda de verdade se encontraram no corredor e pediram o crachá um do outro. Só um tinha.'],
    ok: 'No terceiro ato, você saiu pela porta da frente, como estava no roteiro. A plateia ficou quinze minutos aplaudindo a porta.', mem: 'no terceiro ato de uma peça chamada "A Fuga"' }
};
const fuga = G => { const f = st(G).fu; return f && PLANO[f.k] ? f : null; };
const podeFugir = G => G.prison && !juv(G) && !G.prison.ag && !fragil(G) && G.prison.left >= 2;
const cumplices = G => { const f = fuga(G); return f ? cela(G).filter(c => (f.cu || []).includes(c.u)) : []; };
const chFuga = G => { const f = fuga(G); return B.clamp(0.2 + cumplices(G).length * 0.05 - (f.ds || 0) / 260 + (B.trait('sortudo') ? 0.04 : 0) + (B.trait('atleta') ? 0.03 : 0), 0.04, 0.36); };
const viewFuga = () => {
  const G = B.G, s = st(G), f = fuga(G); if (!podeFugir(G)) return { title: 'A ideia', items: [{ empty: 'Falta tão pouco que a melhor saída é a porta.' }] };
  if (!f) {
    s.fo = s.fo && s.fo.length ? s.fo : B.shuffle(Object.keys(PLANO)).slice(0, 3);
    return { title: 'A ideia', items: [{ note: 'Toda cela tem uma ideia. Leva três anos, precisa de três peças e quase nunca dá certo. Se der errado, são mais 2 anos.' }].concat(s.fo.map(k => ({ icon: PLANO[k].i, t: PLANO[k].t, s: PLANO[k].s, go: true, fn: () => { s.fu = { k, pc: [], ds: 0, cu: [], y: G.year }; s.fo = null; UI().refresh && UI().refresh(); } }))) };
  }
  const P = PLANO[f.k], it = [], n = f.pc.length, desc = f.ds >= 60 ? 'Os guardas fazem perguntas com "por acaso"' : f.ds >= 30 ? 'Um guarda te olhou duas vezes' : 'Ninguém desconfia';
  it.push({ html: `<div class="pz-pl">${P.pc.map((x, i) => `<div class="${i < n ? 'ok' : ''}"><i>${i < n ? '✔' : i + 1}</i>${esc(x[0])}</div>`).join('')}</div>` });
  it.push({ icon: '👀', t: 'Desconfiança', s: desc, meter: { v: f.ds, c: 'var(--tom)' } });
  if (n < 3) {
    const us = B.used('pz_peca');
    it.push({ h: `Próxima peça: ${P.pc[n][0].toLowerCase()}` });
    it.push({ icon: '🐢', t: 'Com calma', s: us ? 'Uma peça por ano' : 'Mais discreto, mas pode não sair este ano', dis: us, fn: () => UI().act(() => peca(G, 0)) });
    it.push({ icon: '🐇', t: 'Na pressa', s: us ? 'Uma peça por ano' : 'Sai este ano, e alguém repara', dis: us, fn: () => UI().act(() => peca(G, 1)) });
  } else it.push({ icon: '🌙', t: 'É hoje', s: `Chance de ${Math.round(chFuga(G) * 100)}%. Se der errado, mais 2 anos`, hot: true, dis: B.used('escape'), fn: () => UI().act(() => tenta(G)) });
  const L = cela(G); if (L.length) it.push({ h: 'Quem vai junto' });
  L.forEach(c => { const d = (f.cu || []).includes(c.u), nq = f.nao === c.u; it.push({ av: ficc(c), t: c.n, s: d ? 'Está dentro' : nq ? 'Prefere sair pela porta' : c.b < 50 ? 'Vocês ainda não têm essa intimidade' : 'Convidar', r: d ? '✔' : '', dis: d || nq || c.b < 50, fn: () => UI().act(() => convida(G, c)) }); });
  it.push({ icon: '🍮', t: 'Desistir da ideia', s: 'E dormir melhor', fn: () => UI().act(() => { st(G).fu = null; B.stat('hap', 3); bom(G); return keep({ t: 'Você desmontou a ideia peça por peça e devolveu tudo ao lugar. Naquela noite, dormiu a noite inteira.', icon: '🍮' }); }) });
  return { title: P.t, items: it };
};
const convida = (G, c) => {
  const f = fuga(G); if (!f || c.b < 50) return null;
  if (INOC(c)) { c.b = B.clamp(c.b + 3); f.nao = c.u; return keep({ t: `${c.n} pensou bastante. "Eu não. Se eu sair pela janela, vão dizer que era culpa minha mesmo." Mas prometeu dormir de costas.`, icon: '🤫' }); }
  f.cu = (f.cu || []).concat(c.u); return keep({ t: vary('dentro', [n => `${n} topou antes de você terminar a frase.`, n => `${n} topou, com uma condição: escolher o lanche.`, n => `${n} topou e já perguntou se pode contar para mais alguém. Você disse que não. ${n} ficou triste.`], c.n), icon: '🤫', c: 'good' });
};
const peca = (G, press) => {
  const f = fuga(G); if (!f || f.pc.length >= 3 || !B.limit('pz_peca', 1)) return null;
  f.ds = B.clamp((f.ds || 0) + (press ? B.rand(20, 30) : B.rand(4, 9)));
  if (!press && B.chance(0.3)) return keep({ t: vary('semp', [() => 'Este ano não deu. Você chegou perto, mas alguém chegou primeiro.', () => 'Você esperou a hora certa. Ela passou de uniforme e perguntou o que você estava esperando.', () => 'Você teve a peça na mão e precisou devolver com um sorriso.']), icon: '🐢' });
  const n = f.pc.length; f.pc.push(1);
  if (f.pd === n) { f.pd = null; return keep({ t: vary('denovo', [p => `Você refez tudo: ${p}. Ficou melhor que da primeira vez, e agora está embaixo do colchão de outra pessoa.`, p => `De novo: ${p}. A prática leva à perfeição, e a perfeição leva à revista. Desta vez, com cuidado.`], PLANO[f.k].pc[n][0].toLowerCase()), icon: PLANO[f.k].i, c: 'good' }); }
  return keep({ t: PLANO[f.k].pc[n][1](), icon: PLANO[f.k].i, c: 'good', nolog: false });
};
const tenta = async G => {
  const f = fuga(G); if (!f || f.pc.length < 3) return null;
  if (B.used('escape')) return { t: 'Este ano os guardas estão com sono leve. No próximo.', icon: '👮' };
  const P = PLANO[f.k]; let ch = chFuga(G);
  const i = await UI().modal({ icon: P.i, title: P.t, text: `Três da manhã. ${cumplices(G).length ? `${lista(cumplices(G).map(c => c.n))} já ${cumplices(G).length > 1 ? 'estão' : 'está'} de sapato.` : 'A cela dorme, ou finge muito bem.'} Se der errado, são mais 2 anos.`, choices: (minisOff() ? [{ t: 'Ir', sub: 'Agora ou nunca mais este ano' }] : [{ t: 'Ir pé ante pé', sub: 'Passar pelos guardas sem encostar' }, { t: 'Resolver no automático', sub: 'Fechar os olhos e ir' }]).concat({ t: 'Voltar para a cama', sub: 'A ideia continua guardada' }) });
  if (i === (minisOff() ? 1 : 2)) return { t: 'Você voltou para a cama e ficou olhando o estrado. A ideia também não dormiu.', icon: '🛏️', toast: true, nolog: true };
  if (!G.prison || !B.limit('escape', 1)) return null;
  if (!minisOff() && i === 0) { const m = await B.mini.maze({ title: `${P.i} ${P.t}`, sub: 'Chegue à saída 🚪 sem encostar nos guardas 👮' }); ch = B.clamp(ch * (m ? 1.35 : 0.7), 0.03, 0.42); }
  if (!G.prison) return null;
  const cu = cumplices(G).map(c => c.n), s = st(G); s.fu = null; s.fo = null; s.nf = (s.nf || 0) + 1;
  if (B.chance(ch)) {
    cumplicesNpc(G, cu); G.prison = null; G.flags.wanted = true; B.setFlag('escaped'); B.stat('hap', 12);
    B.memory(`Fugiu da prisão ${P.mem}`, P.i); solto(G, 'fuga');
    return { t: `${P.ok} VOCÊ FUGIU.${cu.length ? ` ${lista(cu)} ${cu.length > 1 ? 'foram' : 'foi'} para o outro lado.` : ''} Agora é procurad${o()}, e a liberdade vai ter que olhar para trás.`, icon: P.i, c: 'good big', confetti: true };
  }
  G.prison.left += 2; G.prison.total += 2; resp(6); cela(G).forEach(c => { if (cu.includes(c.n)) { c.y += 1; c.b = B.clamp(c.b + 10); } });
  B.memory(`Tentou fugir ${P.mem}`, P.i);
  return keep({ t: `${vary('fim_' + f.k, P.fim).replace('@', o())} (+2 anos)`, icon: P.i, c: 'bad' });
};
const cumplicesNpc = (G, ns) => { cela(G).filter(c => ns.includes(c.n)).forEach(c => { exCela(G, c); }); };
const revista = G => {
  const f = fuga(G); if (!f || !f.pc.length || !B.chance((f.ds || 0) / 260)) return '';
  f.pc.pop(); f.pd = f.pc.length; f.ds = Math.max(0, f.ds - 25);
  return vary('revista', [p => `Teve revista na cela. Acharam ${p.toLowerCase()} e você disse que era para um trabalho da escola. Ninguém perguntou de qual escola.`, p => `Revista geral. Levaram ${p.toLowerCase()}. No formulário, o guarda escreveu: "item sem explicação".`, p => `Na revista, levaram ${p.toLowerCase()}. A ideia voltou uma casa.`], PLANO[f.k].pc[f.pc.length][0]);
};
K.escape = () => { UI().push(viewFuga); return null; };

// ---------- vida de foragido: dá para viver, mas custa ----------
const DISF = [() => `Você raspou o cabelo. Agora parece com alguém procurad${o()}, só que outr${o()}.`, () => 'Você comprou óculos sem grau e um cachorro de aluguel. O cachorro entrega você: não para de olhar para a sua cara.', () => 'Você mudou o jeito de andar. O tornozelo não gostou, mas o porteiro não te reconheceu.', () => `Você virou "${g('Seu Walter', 'Dona Wanda')}", de outra cidade. Já te chamaram duas vezes, e você só olhou na terceira.`];
const viewForagido = () => {
  const G = B.G, s = st(G), m = B.npcs(['mae', 'pai', 'avo', 'conjuge', 'irmao', 'filho']).filter(p => presente(p) && p.age >= 7).sort((a, b) => b.bond - a.bond)[0];
  if (!G.flags.wanted || G.prison) return { title: 'Vida de fuga', items: [{ empty: 'Ninguém está te procurando. Experimente andar devagar.' }] };
  return { title: 'Vida de fuga', items: [
    { note: 'A cada ano, uma chance em quatro de baterem na sua porta. Quem se entrega costuma pegar menos.' },
    { icon: '🥸', t: 'Trocar o disfarce', s: 'Uma vez por ano', dis: B.used('pz_disf'), fn: () => UI().act(() => { if (!B.limit('pz_disf', 1)) return null; B.money(-P$(180)); B.stat('hap', 2); return keep({ t: vary('disf', DISF), icon: '🥸' }); }) },
    m && { icon: '☎️', t: `Ligar para ${quem(m)}`, s: 'De um telefone emprestado, sem dizer o nome', dis: B.used('pz_orel'), fn: () => UI().act(() => { if (!B.limit('pz_orel', 1)) return null; B.bond(m, 4); B.stat('hap', 5); return keep({ t: vary('orel', [p => `Você ligou do telefone da padaria e ficou em silêncio. "Está frio aí?", perguntou ${F(p)}. Estava.`, p => `${F(p)} atendeu e disse, para ninguém: "Quem quer que seja, come direito."`, p => `Vocês falaram três minutos sobre a novela, sem um nome. Na despedida, ${F(p)} disse o seu.`], m), icon: '☎️', c: 'good' }); }) },
    { icon: '🚪', t: 'Se entregar', s: 'De 1 a 4 anos, e parar de olhar para trás', hot: true, fn: () => UI().act(async () => {
      if (!await UI().confirm('Se entregar?', 'Você entra pela porta da frente e volta para a prisão. A pena por se apresentar vai de 1 a 4 anos.', 'Me entregar', 'Ainda não', '🚪')) return null;
      B.stat('karma', 6); K.imprison(B.rand(1, 4), 'fuga (com apresentação espontânea)'); B.stat('hap', 14);
      return keep({ t: 'Você entrou na delegacia, tirou o disfarce e disse o seu nome inteiro. O escrivão pediu para repetir, de tão bem que você falou.', icon: '🚪', c: 'good' }); }) }
  ].filter(Boolean) };
};
B.addMenu('acts', { id: 'pz_forag', order: 3, min: 16, top: true, cond: G => !!(G.flags && G.flags.wanted) && !G.prison, item: () => ({ icon: '🥸', t: 'Vida de fuga', s: 'Você é procurad' + o() + ': disfarce, telefone emprestado ou a porta da frente', go: true, hot: true, fn: () => UI().push(viewForagido) }) });
const FUGIDO = [() => 'Um carro parou na frente da sua casa. Era entrega, para o vizinho. Você passou o resto do dia atrás do sofá.', () => 'Você não foi ao casamento, nem ao batizado, nem à foto. Procurad@ não sai em foto.'.replace('@', o()), () => 'Alguém gritou o seu nome na rua. Era para outra pessoa. Você já estava na esquina.', () => 'Bateram na porta às sete da manhã. Era o Censo. Você respondeu que não mora ninguém aqui.', () => 'Faz um ano que você senta de frente para a porta em todo lugar.'];

// ======================================================================
// 7. PROVAR A INOCÊNCIA — os autos, seis pistas e uma defensora teimosa
// Três fatos estão nos autos. Só a pista que responde a um fato dos autos serve; as outras são lindas e não provam nada.
// Q: { n nome, e1 é você? }
// ======================================================================
const FATO = {
  mao: { a: 'A testemunha viu a pessoa assinar um recibo com a mão esquerda.', p: 'Pedir um exame da letra', i: '✍️', ok: q => `O perito pediu uma assinatura com a mão esquerda. ${q.eu ? 'A sua saiu' : `A de ${q.n} saiu`} parecida com um caranguejo. O perito guardou de lembrança.`, no: () => 'O exame provou que a letra é feia. Ninguém nos autos falou de letra.' },
  chuva: { a: 'Era noite de temporal, e a testemunha reconheceu o rosto do outro lado da avenida.', p: 'Pedir o boletim do tempo', i: '🌧️', ok: () => 'Caíram 63 milímetros naquela hora. Do outro lado da avenida, não dava para reconhecer nem a avenida.', no: () => 'Céu limpo, 22 graus, lua crescente. Um dado bonito, e nos autos ninguém fala do tempo.' },
  hora: { a: 'O caso foi às 21h40, em ponto, do outro lado da cidade.', p: 'Procurar uma ligação daquela noite', i: '☎️', ok: q => `Às 21h40, ${q.eu ? 'você estava' : `${q.n} estava`} no telefone, discutindo com a operadora. A ligação foi gravada. Por eles, "para a sua segurança".`, no: () => 'Acharam uma ligação longa e muito emocionante. Os autos não dizem a que horas foi o caso.' },
  grade: { a: 'A pessoa passou por baixo da grade sem se abaixar. A grade tem um metro e quarenta.', p: 'Medir a grade', i: '📏', ok: q => `A doutora mediu a grade e depois mediu ${q.eu ? 'você' : q.n}. ${q.eu ? 'Sobrou um palmo de você' : `Sobrou um palmo de ${q.n}`} para cima da grade.`, no: () => 'Mediram uma grade com muito capricho. Nos autos não tem grade.' },
  pe: { a: 'A pegada na lama é número 45, de bota.', p: 'Comparar a pegada', i: '👣', ok: q => `Pegada 45. ${q.eu ? 'Você calça' : `${q.n} calça`} ${B.g('40', '37')}. A doutora pôs um pé dentro do outro e tirou a foto.`, no: () => 'Tiraram o molde do seu sapato para comparar com pegada nenhuma, que era a que havia.' },
  cao: { a: 'O cachorro da casa, conhecido por latir para tudo, não latiu.', p: 'Visitar o cachorro', i: '🐕', ok: q => `O cachorro latiu para a doutora, para a pasta da doutora e para a foto ${q.eu ? 'sua' : `de ${q.n}`}. Só não late para quem ele conhece.`, no: () => 'A doutora visitou um cachorro muito simpático. Ele não aparece nos autos, mas ganhou carinho.' }
};
const doutora = G => { const s = st(G); if (!s.df) s.df = `Dra. ${nomeG('f', G)}`; return s.df; };
const TEIMA = ['atende na calçada do fórum, numa cadeira de praia', 'já perdeu a senha do sistema sete vezes e a paciência nenhuma', 'mandou nove cartas para o mesmo gabinete, a última em forma de cartão de Natal', 'anda com o processo num carrinho de feira, para ele não ficar sozinho'];
const abreCaso = (G, w) => { const s = st(G); s.cs = { w, f: B.shuffle(Object.keys(FATO)).slice(0, 3), d: [], n: 0, y: G.year }; return s.cs; };
const quemCaso = (G, cs) => { if (cs.w === 'eu') return { eu: 1, n: G.me.first }; const c = cela(G).find(x => x.u === cs.w); return c ? { eu: 0, n: c.n, c } : null; };
const resumoCaso = cs => (cs.n ? `${pl(cs.n, 'prova boa', 'provas boas')} na pasta` : 'A pasta ainda está fina');
const CHREV = [0.05, 0.35, 0.7, 0.93];
PZ.acredita = (G, c) => {
  if (!B.limit('pz_adv', 1)) return { t: `A ${doutora(G)} já veio este ano. Ela volta no ano que vem.`, icon: '⚖️' };
  c.ok = 1; const d = doutora(G);
  if (!INOC(c)) { c.b = B.clamp(c.b + 6); return keep({ t: vary('culpado', [() => `A ${d} veio, abriu a pasta e perguntou o básico. Em três minutos, ${c.n} confessou e ofereceu café. "Da próxima vez, leia o seu caderno", ela te disse.`, () => `A ${d} ouviu a história de ${c.n} e pediu para ouvir de novo. Na segunda vez, tinha mais um detalhe e mais um crime. Ela fechou a pasta com carinho.`]), icon: '☕' }); }
  abreCaso(G, c.u); c.b = B.clamp(c.b + 15);
  return keep({ t: `A ${d}, que ${vary('teima', TEIMA)}, ouviu ${c.n} três vezes, e as três foram iguais. Era esquisita e era verdade: "${TP(c).in}" Ela pôs a pasta no carrinho. O caso está aberto.`, icon: '🗂️', c: 'good' });
};
const viewCaso = () => {
  const G = B.G, cs = st(G).cs, q = cs && quemCaso(G, cs); if (!cs || cs.fim || !q) return { title: 'O caso', items: [{ empty: 'A pasta está fechada.' }] };
  const us = B.used('pz_pista'), it = [];
  it.push({ html: `<div class="pz-aut"><b>Está nos autos</b>${cs.f.map(k => `<p>${esc(FATO[k].a)}</p>`).join('')}</div>` });
  it.push({ note: us ? `A ${doutora(G)} já saiu atrás da pista deste ano.` : 'Uma pista por ano. Leia os autos antes: só serve a pista que responde ao que está escrito ali.' });
  it.push({ h: 'O que investigar' });
  Object.keys(FATO).forEach(k => { const F0 = FATO[k], f = cs.d.includes(k); it.push({ icon: F0.i, t: F0.p, s: f ? (cs.f.includes(k) ? 'Está na pasta. Prova boa' : 'Não ajudou') : '', r: f ? (cs.f.includes(k) ? '✔' : '✖') : '', dis: f || us, fn: () => UI().act(() => pista(G, k)) }); });
  it.push({ h: 'O tribunal' });
  it.push({ icon: '⚖️', t: 'Pedir a revisão do processo', s: cs.n === 0 ? 'Falta prova. Pelo menos uma' : cs.n === 1 ? 'Com uma prova só, é difícil' : cs.n === 2 ? 'Com duas provas, dá para sonhar' : 'Três provas. É agora', hot: cs.n >= 2, dis: !cs.n || B.used('pz_rev'), fn: () => UI().act(() => revisao(G)) });
  return { title: q.eu ? 'A sua inocência' : `O caso de ${q.n}`, items: it };
};
const pista = (G, k) => {
  const cs = st(G).cs, q = cs && quemCaso(G, cs); if (!q || cs.d.includes(k) || !B.limit('pz_pista', 1)) return null;
  cs.d.push(k); const bomK = cs.f.includes(k); if (bomK) cs.n++;
  if (bomK) B.stat('hap', 4);
  return keep({ t: (bomK ? FATO[k].ok : FATO[k].no)(q), icon: FATO[k].i, c: bomK ? 'good' : '' });
};
const linhasRev = T => {
  const cs = st().cs, L = cs.d.filter(k => cs.f.includes(k)).map(k => ({ k, t: { mao: 'Começar pela mão esquerda', chuva: 'Começar pela chuva', hora: 'Começar pela ligação das 21h40', grade: 'Começar pela grade', pe: 'Começar pela pegada', cao: 'Começar pelo cachorro' }[k], q: { mao: { f: 1.5 }, chuva: { f: 1, b: 1 }, hora: { f: 1.5, r: 0.5 }, grade: { f: 1, r: 1 }, pe: { f: 1.5, b: 0.5 }, cao: { r: 1.5, c: 1 } }[k], r: `A ${doutora(B.G)} pôs a prova em cima da mesa e não disse nada por dez segundos. Foi muito bem dito.` }));
  L.push({ k: 'anos', t: 'Começar pelos anos que já passaram', q: { c: 2 }, r: `Você falou dos ${B.anos(Math.max(1, B.G.prison ? B.G.prison.served : 1))} em ordem, um por um, sem adjetivo.` }, { k: 'nome', t: 'Começar dizendo o seu nome', q: { h: 1.5, b: 1 }, r: 'Você disse o seu nome inteiro e esperou. Naquele papel, até então, você era um número.' });
  return L.slice(0, 4);
};
const finaisRev = T => [
  { k: 'porta', t: 'Dizer a primeira coisa que você vai fazer lá fora', q: { c: 1.5, r: 0.5 }, r: '"Abrir uma porta. Qualquer uma", você disse. A plateia olhou para a porta.' },
  { k: 'doutora', t: `Agradecer à ${doutora(B.G)}`, q: { h: 2 }, r: `Você agradeceu. A ${doutora(B.G)} fez de conta que procurava uma folha no carrinho.` },
  { k: 'prova', t: 'Repetir a prova principal, devagar', q: { f: 2 }, r: 'Você repetiu a prova devagar. Era simples. Sempre tinha sido.' },
  { k: 'curto', t: '"Fui eu que não fui."', q: { b: 1.5, r: 1 }, r: 'Você disse só isso. O escrivão digitou, leu e digitou de novo.' }];
const revisao = async G => {
  const s = st(G), cs = s.cs, q = cs && quemCaso(G, cs); if (!q || !cs.n) return null;
  if (!B.limit('pz_rev', 1)) return { t: 'O pedido deste ano já foi julgado. No próximo, tem outro.', icon: '⚖️' };
  if (!q.eu) {
    if (B.chance(CHREV[Math.min(3, cs.n)])) {
      const c = q.c; cs.fim = 1; s.cs = null; c.b = B.clamp(c.b + 35); const am = viraAmigo(G, c); s.ce = s.ce.filter(x => x !== c); s.livrou = (s.livrou || 0) + 1;
      B.stat('hap', 14); B.stat('karma', 12); bom(G, 2); B.memory(`Provou a inocência de ${c.n}`, '⚖️', am && am.id);
      return { t: vary('livre', [() => `INOCENTE. ${c.n} ouviu a palavra de pé e continuou de pé, com as pernas tremendo. Antes de sair, te entregou o caderno. Na última página, tinha a história, igual às outras, e embaixo: "${g('Ele', 'Ela')} acreditou."`, () => `INOCENTE. A ala soube pelo rádio e bateu na grade com as canecas. ${c.n} saiu com um saco plástico e voltou da porta para arrumar a cama. "Mania", disse.`, () => `INOCENTE. ${c.n} pediu para ler a folha com os próprios olhos. Leu, dobrou, guardou no bolso da camisa e conferiu o bolso quatro vezes até o portão.`]), icon: '🕊️', c: 'good big', confetti: true };
    }
    return keep({ t: `O pedido foi negado por falta de prova. A ${doutora(G)} leu a decisão, dobrou em quatro e calçou a mesa que balançava. "Agora sim", disse. "Próximo."`, icon: '📄', c: 'bad' });
  }
  const gW = B.chance(0.5) ? 'f' : 'm', nW = nomeG(gW, G);
  return PZ.julgar({ tipo: 'revisao', p: CHREV[Math.min(3, cs.n)], forte: false, prova: 'uma foto antiga e um "pode ser que seja"', caso: { t: 'A revisão', x: `A ${doutora(G)} chegou duas horas antes, com o carrinho.` }, linhas: linhasRev, finais: finaisRev,
    contra: { n: `${nW}, a testemunha da foto`, nm: nW, g: gW, fala: '"Me mostraram uma foto e perguntaram se era. Eu disse que podia ser. Escreveram que era."', ops: () => [
      { t: 'Perguntar quantas fotos mostraram', q: { f: 1.5 }, x: 0.03, fu: 1, r: `"Uma", disse ${nW}. A sala repetiu a palavra em voz baixa.` },
      { t: 'Agradecer por ter vindo dizer isso', q: { h: 2 }, r: `${nW} não esperava. "Eu durmo mal desde aquele dia", disse. Você também.` },
      { t: 'Pedir que olhe para você agora', q: { c: 1.5 }, r: `${nW} olhou por muito tempo. "Não", disse. "Não era."` }] },
    win: () => { inocente(G); return { sent: '"Este tribunal leu uma foto no lugar de uma pessoa. A condenação está anulada, com um pedido de desculpa."', res: { t: `INOCENTE. A pessoa certa foi encontrada: calça 45 e mora a duas ruas do fórum. Na foto, vocês não se parecem nem um pouco. Você recebeu ${R$(s.inde || 0)} de indenização e o seu nome de volta.`, c: 'good big' }, auto: { t: `INOCENTE. A condenação foi anulada, e você recebeu ${R$(s.inde || 0)} e o seu nome de volta. ⚖️`, c: 'good big' } }; },
    lose: () => ({ sent: '"O tribunal reconhece o esforço e pede mais uma prova."', res: { t: `A revisão foi negada. A ${doutora(G)} já estava escrevendo o próximo pedido, apoiada no carrinho.` }, auto: { t: `A revisão foi negada. A ${doutora(G)} já está escrevendo a próxima.` } }) });
};
const inocente = G => {
  const s = st(G), P = G.prison, an = P ? P.served : (s.rc && s.rc.n) || 1; s.cs = null;
  const i = G.record.map(r => !!r.inj).lastIndexOf(true); if (i >= 0) G.record.splice(i, 1);
  G.prison = null; s.inde = P$(Math.min(90000, 10000 + 9000 * an)); B.money(s.inde); B.stat('hap', 25); B.setFlag('pz_inocente'); B.memory('Provou a própria inocência', '⚖️'); solto(G, 'inoc');
};
// condenação injusta: começa aqui e pelo evento do reconhecimento por foto
PZ.injusto = (G, q = {}) => {
  K.imprison(q.anos || B.rand(4, 9), q.crime || 'um furto que você não cometeu'); if (!G.prison) return;
  G.prison.inj = 1; const r = G.record[G.record.length - 1]; if (r) r.inj = 1;
  garante(G); abreCaso(G, 'eu');
};
const ENGANO = ['roubo de uma carga de sorvete', 'furto de um relógio de praça', 'roubo de um caminhão de colchões', 'furto da renda de um circo'];
B.ev(B.evCap({ id: 'pz_engano', uma: 1, min: 19, max: 68, p: 0.006, icon: '🖼️', dx: 'A sua foto na delegacia', title: 'Reconhecimento por foto',
  cond: G => livre(G) && !real(G) && G.record.some(r => (r.years || 0) > 0) && !G.flags.wanted && (G.fame || 0) < 60 && G.country === 'BR',
  setup: G => ({ cr: B.pick(ENGANO), h: B.pick(['jantando sozinh' + o(), 'lavando a louça', 'dormindo no sofá, com a TV ligada']) }),
  text: (G, c) => `Bateram na sua porta por causa de um ${c.cr}. Na delegacia ainda tem uma foto sua, antiga, e alguém olhou para ela e disse "pode ser". Dessa vez, você não fez nada. Estava ${c.h}.`,
  choices: [['Defensor público (grátis)', '60% de absolvição', 0.6, 0], ['Advogado particular', '80%', 0.8, 25000]].map(([t, sub, p, v]) => ({ t, sub: v ? 'Mais caro, mais chance: ' + sub : sub, cond: () => !v || B.cash() >= P$(v), fx: (G, c) => {
    if (v) B.money(-P$(v)); const yrs = B.rand(3, 7);
    return PZ.julgar({ tipo: 'engano', cid: 'gg', p, yrs, adv: v ? 'par' : 'def', forte: false, prova: 'uma foto sua de anos atrás e uma testemunha que disse "pode ser"', caso: { t: 'O caso da foto antiga', x: `A acusação é de ${c.cr}. Você nunca viu nada disso na vida.` },
      win: () => { B.stat('hap', 8); }, lose: () => { PZ.injusto(G, { anos: yrs, crime: c.cr }); return { auto: { t: 'Condenad' + o() + ' pelo que você não fez. Uma advogada que você não conhecia te deu um cartão na saída: "Isso não acabou."' }, pos: `Na saída, uma advogada que você nunca tinha visto te entregou um cartão. "Isso não acabou", disse a ${doutora(G)}.` }; } });
  } })) }, { max: 1, cd: 99 }));

// ======================================================================
// 8. SAIR — a porta que não tranca, o currículo com um buraco, quem deu a chance
// ======================================================================
// a lista da parede: três desejos escritos lá dentro e riscados aqui fora
const DESEJO = {
  pastel: { i: '🥟', t: 'Comer um pastel olhando a rua', fx: () => [6, 'Você pediu um de queijo e sentou no meio-fio. Passou um ônibus, um cachorro e uma noiva. Você ficou para ver o resto.', 12] },
  mar: { i: '🌊', t: 'Ver o mar', fx: () => [9, 'Você chegou na areia de sapato e foi entrando. A água estava gelada. Você reclamou alto, por prazer.', 260] },
  luz: { i: '🌙', t: 'Dormir com a luz apagada', fx: () => [6, 'Você apagou a luz. Depois acendeu, só para apagar de novo. Dormiu dez horas.', 0] },
  porta: { i: '🚪', t: 'Abrir uma porta, só por abrir', fx: () => [5, 'Você abriu a porta da frente, olhou o quintal, fechou e abriu outra vez. O vizinho perguntou se estava com defeito. "Está ótima", você disse.', 0] },
  onibus: { i: '🚌', t: 'Andar de ônibus sem destino', fx: () => [6, 'Você foi até o ponto final e voltou, na janela. O motorista perguntou onde você ia descer. Era exatamente a graça.', 9] },
  banho: { i: '🚿', t: 'Tomar um banho sem hora', fx: () => [5, 'Quarenta minutos de banho quente. Bateram na porta e você quase saiu. Era só alguém querendo saber se estava tudo bem. Estava.', 0] },
  cadarco: { i: '👟', t: 'Comprar um tênis com cadarço', fx: () => [5, 'Você deu o laço três vezes na loja. A vendedora disse que ficou ótimo. Você achou que ela estava falando do laço.', 160] },
  feijao: { i: '🍲', t: 'Comer o feijão de casa', cond: G => !!alguemCasa(G), fx: G => { const p = alguemCasa(G); B.bond(p, 5); return [8, `${F(p)} fez o feijão e ficou olhando você comer. Você repetiu três vezes. Na terceira, ninguém falou nada, de propósito.`, 0]; } },
  escola: { i: '🎒', t: 'Buscar na escola', cond: G => !!kidE(G), tt: G => `Buscar ${F(kidE(G))} na escola`, fx: G => { const k = kidE(G); B.bond(k, 12); return [10, `Você chegou uma hora antes. Quando o portão abriu, ${F(k)} veio andando, porque correr é coisa de criança. Nos últimos metros, correu.`, 0]; } }
};
const alguemCasa = G => B.npcs(['mae', 'pai', 'avo', 'conjuge', 'irmao']).filter(p => presente(p) && p.bond >= 35 && perto(G, p))[0];
const kidE = G => B.npcs(['filho', 'enteado', 'neto']).filter(k => presente(k) && k.age >= 5 && k.age <= 14 && perto(G, k))[0];
const listaOk = G => Object.keys(DESEJO).filter(k => !DESEJO[k].cond || DESEJO[k].cond(G));
const nomeD = (G, k) => (DESEJO[k].tt && DESEJO[k].cond(G) ? DESEJO[k].tt(G) : DESEJO[k].t);
const viewLista = () => {
  const G = B.G, s = st(G), L = s.lis || [];
  return { title: 'A lista da parede', items: [{ note: G.prison ? 'Escreva três coisas para fazer quando sair. São para riscar lá fora.' : 'Três coisas que você quer fazer agora que pode.' }].concat(listaOk(G).concat(L.map(x => x.k).filter(k => DESEJO[k] && !listaOk(G).includes(k))).map(k => { const on = L.some(x => x.k === k); return { icon: DESEJO[k].i, t: nomeD(G, k), r: on ? '✔' : '', hot: on, dis: !on && L.length >= 3, fn: () => { s.lis = on ? L.filter(x => x.k !== k) : L.concat({ k }); UI().refresh && UI().refresh(); } }; })) };
};
const cumpre = (G, x) => {
  const D = DESEJO[x.k], s = st(G); if (!D || x.d) return null;
  if (D.cond && !D.cond(G)) return { t: 'Isso vai ter que esperar um pouco.', icon: D.i };
  const [h, t, v] = D.fx(G); if (v) B.money(-P$(v)); B.stat('hap', h); x.d = 1;
  const falta = s.lis.filter(y => !y.d).length;
  if (falta) return keep({ t, icon: D.i, c: 'good' });
  B.setFlag('pz_lista'); B.stat('hap', 8); B.memory('Riscou a lista da parede', '📝');
  return { t: `${t} Era o último item da lista da parede.`, icon: D.i, c: 'good big', confetti: true, html: `<p>${esc(t)}</p><div class="pz-lista"><b>A lista da parede</b>${s.lis.map(y => `<div>${esc(nomeD(G, y.k))}</div>`).join('')}<small>Escrita na cela ${s.cn || 14}. Riscada aos ${G.me.age} anos.</small></div>` };
};

// ---------- saída ----------
const QUEM_VT = ['furto', 'carteira', 'golpe', 'arrombar', 'roub', 'assalt'];
const solto = (G, how) => {
  const s = st(G); if (s.a0 == null) return;
  const jv = s.jv === 1, n = Math.max(1, G.year - (s.y0 || G.year)), rec = G.record[G.record.length - 1], cr = rec ? String(rec.crime || '') : '';
  const kq = s.kq, fiel = s.fiel && B.npc(s.fiel), ns = fiel ? dom(G, fiel) : 0;
  if (how === 'fuga') { s.ce = null; s.rc = null; }
  else {
    const gv = B.chance(0.5) ? 'f' : 'm';
    s.rc = { y: G.year, h: how, n, j: jv ? 1 : 0, vt: how !== 'inoc' && !jv && QUEM_VT.some(x => cr.includes(x)) ? { n: nomeG(gv, G), g: gv } : null };
    if (how === 'cond') s.rc.tz = G.year + Math.max(1, Math.min(4, s.lf0 || 2));
    if (jv) s.ce = null; else s.ce = cela(G).filter(c => c.b >= 50).slice(0, 2);
    G._queue.push(dia1(G, s.rc, fiel, ns, kq, jv)); // entra na fila sem abrir já: antes vem o resultado de quem soltou
  }
  s.a0 = null; s.fu = null; s.fo = null; if (!(s.cs && s.cs.w === 'eu' && how !== 'fuga')) s.cs = null; s.ro = null; s.dias = 0; s.kq = null; s.sum = null; s.vir = 0;
};
PZ.solto = solto;
const dia1 = (G, rc, fiel, ns, kq, jv) => {
  const f = fiel && presente(fiel) ? fiel : null, k = kq && B.npc(kq.id), kid = k && presente(k) ? k : null;
  const port = kid && kq.r === 1 ? ` No portão, ${F(kid)} estava com a mão aberta. "Acabaram os dedos", disse.` : kid && kq.r === 2 ? ` No portão, ${F(kid)} olhou para as suas mãos. "E o presente da viagem?" Você abriu os braços. Serviu.` : kid ? ` No portão, ${F(kid)} te deu a mão e não soltou até em casa.` : '';
  const q = f ? (ns >= 40 ? `${cap(quem(f))} tinha vindo ${B.num(ns)} domingos. ${st(G).d1 ? 'Já conhecia o portão de cor.' : 'Hoje era terça, e veio também.'}` : `${cap(quem(f))} foi te buscar.`) : 'A família tinha anotado o dia errado, então você voltou de ônibus, na janela.';
  const nn = !!f, vz = (st(G).d1 || 0) % 3;
  st(G).d1 = vz + 1;
  if (vz === 1) return { icon: '🌙', title: 'A contagem', valid: () => !B.G.prison && !B.G.dead,
    text: `${q}${port} Às nove da noite você se levantou e ficou de pé ao lado da cama, esperando a contagem. Ninguém passou. Você contou: um.`,
    choices: [
      { t: 'Contar de novo, para conferir', fx: () => { B.stat('hap', 4); return 'Deu um outra vez. Você apagou a luz. O interruptor fica do lado de dentro, e isso demorou a deixar de ser novidade.'; } },
      { t: 'Olhar a rua pela janela', fx: () => { B.stat('hap', 6); return { t: 'Passou um ônibus, um cachorro e um casal discutindo o nome da rua. Você ficou até as duas da manhã, com medo de perder alguma coisa.', c: 'good' }; } },
      { t: 'Fazer café às três da manhã', fx: () => { B.stat('hap', 5); if (nn) B.bond(f, 4); return { t: nn ? `${F(f)} acordou com o cheiro e apareceu de meia: "Aqui não tem horário, né?" Não tinha.` : 'O café saiu forte demais. Você tomou inteiro, porque era seu.', c: 'good' }; } }
    ] };
  if (vz === 2) return { icon: '🍽️', title: 'O primeiro jantar', valid: () => !B.G.prison && !B.G.dead,
    text: `${q}${port} No jantar, você comeu em sete minutos, com o braço em volta do prato, e só percebeu quando ${nn ? `${F(f)} parou de mastigar` : 'a TV ficou muda no intervalo'}.`,
    choices: [
      { t: 'Repetir o prato, devagar', fx: () => { B.stat('hap', 6); return { t: 'O segundo prato levou quarenta minutos. Era arroz com ovo, e você nunca tinha reparado em como arroz com ovo é bom.', c: 'good' }; } },
      { t: 'Lavar a louça toda', fx: () => { B.stat('hap', 4); if (nn) B.bond(f, 5); return `Você lavou, enxugou, guardou e alinhou os copos por tamanho. ${nn ? `${F(f)} tirou um do lugar, de propósito. Você deixou.` : 'Depois tirou um do lugar, de propósito.'}`; } },
      { t: 'Pedir desculpa', fx: () => { B.stat('hap', 3); if (nn) B.bond(f, 3); return nn ? `"Desculpa de quê?", perguntou ${F(f)}, e empurrou a travessa para o seu lado.` : 'Você pediu desculpa para a mesa vazia e puxou a cadeira da frente para apoiar os pés. Podia.'; } }
    ] };
  return { icon: '🚪', title: 'A primeira noite', valid: () => !B.G.prison && !B.G.dead,
    text: `${q}${port} À noite, você parou na frente da porta do quarto e ficou esperando alguém abrir. Levou um tempo para lembrar que ela não tranca por fora.`,
    choices: [
      { t: 'Abrir', fx: () => { B.stat('hap', 6); return { t: 'Você abriu a porta. Depois a da cozinha, a da rua e a da geladeira. Todas abriram.', c: 'good' }; } },
      { t: 'Dormir com ela aberta', fx: () => { B.stat('hap', 5); return { t: `Você dormiu com a porta aberta e a luz do corredor acesa. De madrugada, ${nn ? `${quem(f)} passou, viu e não apagou` : 'um gato que não era seu entrou e ficou'}.`, c: 'good' }; } },
      { t: 'Bater na porta por dentro, sem pensar', fx: () => { B.stat('hap', 3); if (nn) B.bond(f, 5); return { t: nn ? `Você bateu. ${F(f)} abriu do outro lado, com cara de sono: "Pode sair. A casa é sua."` : 'Você bateu, esperou, e ninguém veio. Então rodou a maçaneta e riu sozinh' + o() + ' no corredor.' }; } }
    ] };
};
// ---------- a chance ----------
const CV = [
  { t: 'Escrever a verdade', s: '"Estive preso. Aprendi um ofício."', b: 0.14, r: () => 'Você escreveu a verdade numa linha só. Ficou estranho no papel e leve na mão.' },
  { t: '"Projeto fechado, com equipe residente"', s: 'Tecnicamente correto', b: 0.04, r: () => 'Você escreveu "projeto fechado, com equipe residente e alimentação no local". Duas empresas perguntaram se ainda tinha vaga.' },
  { t: 'Deixar o buraco em branco', s: 'E torcer', b: -0.04, r: () => 'Você deixou em branco. O branco ficou bem no meio da folha, do tamanho exato dos anos.' }];
const vagaDe = G => {
  const s = st(G), J = (s.of && TRAB[s.of] ? TRAB[s.of].jobs : []).concat(['auxiliar_cozinha', 'jardineiro', 'servente', 'gari', 'repositor', 'pintor']);
  for (const id of J) { const d = B.jobDef(id); if (d && !B.sys.career.check(d).length) return d; } return null;
};
const cvFeito = s => s.rc && s.rc.cv != null;
const chance1 = (G, d) => {
  const s = st(G), rc = s.rc; if (!B.limit('pz_vaga', 1)) return { t: 'Você já bateu em todas as portas deste ano. As de vidro foram as piores.', icon: '🚪' };
  const of = s.of && TRAB[s.of].jobs.includes(d.id), p = 0.5 + (of ? 0.2 : 0) + (rc.cv != null ? CV[rc.cv].b : 0) + (rc.h === 'inoc' ? 0.15 : 0) + (rc.nv || 0) * 0.15;
  if (!B.chance(p)) { rc.nv = (rc.nv || 0) + 1; B.stat('hap', -2); return keep({ t: vary('naovaga', [() => 'A entrevista ia bem até a palavra "ficha". Depois dela, a pessoa agradeceu olhando para a porta. Você saiu por ela de cabeça erguida.', () => 'Disseram que iam ligar. Você deixou o telefone em cima da mesa a semana inteira, com o som no máximo.', () => 'A vaga "acabou de ser preenchida". Tinha outra pessoa na recepção esperando pela mesma vaga. Vocês se desejaram sorte.']), icon: '📄' }); }
  const r = B.sys.career.hire(d, ''), ch = B.npcs('chefe').slice(-1)[0]; if (ch) { B.bond(ch, 25); ch.pzCh = 1; }
  rc.jb = 1; B.stat('hap', 8);
  const nm = ch ? F(ch) : 'A gerente';
  return { t: `${vary('simvaga', [() => `${nm} leu o seu currículo, parou no buraco de ${B.anos(rc.n)} e perguntou uma coisa só: "Segunda-feira, às sete, dá?"`, () => `${nm} ouviu a sua história até o fim. "Meu irmão levou dois anos para achar quem ouvisse", disse, e te deu um crachá com o nome escrito à mão.`, () => `${nm} pediu para você mostrar em vez de contar. Você mostrou. Dez minutos depois, já tinha um avental com o seu tamanho.`])} ${r && r.t ? r.t : ''}`, icon: d.icon, c: 'good big', confetti: true };
};
const desculpa = async G => {
  const s = st(G), v = s.rc && s.rc.vt; if (!v) return null; const n = v.n, eV = v.g === 'f' ? 'ela' : 'ele', c = P$(B.rand(6, 18) * 100);
  const i = await UI().modal({ icon: '🔔', title: n, text: `Você achou o endereço de ${n}, que foi quem ficou sem dormir por sua causa. O portão é baixo, e a campainha funciona. ${cap(eV)} não te deve nada, nem abrir.`, choices: [{ t: 'Devolver o que você levou', sub: R$(c) }, { t: 'Pedir desculpa, sem levar nada', sub: 'E ouvir o que vier' }, { t: 'Deixar uma carta e ir embora' }] });
  s.rc.vt = null; B.stat('karma', 7);
  if (i === 2) return keep({ t: `Você deixou a carta na caixa do correio. Na semana seguinte, ela voltou, aberta e dobrada com cuidado, com uma palavra escrita embaixo: "Li."`, icon: '✉️' });
  if (i === 0) B.money(-c);
  if (B.chance(i === 0 ? 0.6 : 0.45)) { B.stat('hap', 7); return keep({ t: `${n} abriu o portão. Ficou um tempo de braços cruzados e disse que não esquecia. Depois disse que ouvir aquilo ajudava. ${i === 0 ? `O dinheiro, ${eV} contou na sua frente, e isso também foi um respeito.` : 'Você foi embora mais devagar do que chegou.'}`, icon: '🔔', c: 'good' }); }
  B.stat('hap', -1);
  return keep({ t: `${n} ouviu pela janela e fechou a cortina. ${cap(eV)} tinha esse direito, e você disse o que tinha que dizer.${i === 0 ? ' O envelope ficou na caixa do correio.' : ''}`, icon: '🔔' });
};
const volta = (G, c) => {
  if (!B.limit('pz_volta' + c.u, 1)) return null; c.b = B.clamp(c.b + 10); B.stat('hap', 4);
  return keep({ t: vary('volta', [n => `Você entrou pela fila da visita, do outro lado da mesa. ${n} olhou a sua roupa e disse: "Bolso! Olha só, bolso!"`, n => `Você levou bolo em quadradinhos para ${n}. Agora você sabe por que é em quadradinhos.`, n => `${n} quis saber da rua. Você contou do ônibus, do preço do café e da porta. ${n} pediu para repetir a parte da porta.`], c.n), icon: '🪑', c: 'good' });
};
const viewRec = () => {
  const G = B.G, s = st(G), rc = s.rc; if (!rc || G.prison) return { title: 'Recomeço', items: [{ empty: 'Essa parte já passou. Que bom.' }] };
  const it = [], L = s.lis || [];
  it.push({ html: `<div class="pz-lista"><b>A lista da parede</b>${L.length ? L.map(x => `<div class="${x.d ? '' : 'n'}">${esc(nomeD(G, x.k))}</div>`).join('') : '<div class="n">(em branco)</div>'}</div>` });
  if (L.length < 3 && !L.some(x => x.d)) it.push({ icon: '📝', t: L.length ? 'Completar a lista' : 'Escrever a lista', s: 'Três coisas para fazer agora que você pode', go: true, hot: true, fn: () => UI().push(viewLista) });
  L.filter(x => !x.d).forEach(x => it.push({ icon: DESEJO[x.k].i, t: nomeD(G, x.k), s: 'Riscar da lista', hot: true, fn: () => UI().act(() => cumpre(G, x)) }));
  if (!rc.j) {
    const d = !G.job && !G.flags.retired && G.me.age < 70 ? vagaDe(G) : null;
    it.push({ h: 'O trabalho' });
    if (G.job) it.push({ note: rc.jb ? 'Alguém te deu uma chance. O crachá está na porta da geladeira.' : 'Você já está trabalhando. O resto é segunda-feira.' });
    if (!cvFeito(s) && !G.job) it.push({ icon: '📄', t: `O currículo com um buraco de ${B.anos(rc.n)}`, s: 'O que escrever ali?', hot: true, fn: () => UI().act(async () => { const i = await UI().modal({ icon: '📄', title: 'O buraco no currículo', text: `Entre um emprego e outro, tem ${B.anos(rc.n)} sem nada escrito. O que vai ali?`, choices: CV.map(c => ({ t: c.t, sub: c.t === 'Escrever a verdade' ? `"Estive pres${o()}. ${s.of ? `Aprendi a ser ${ofic(s.of)}.` : 'Estou pronto.'.replace('pronto', g('pronto', 'pronta'))}"` : c.s })) }); rc.cv = CV[i] ? i : 0; return keep({ t: CV[rc.cv].r(), icon: '📄' }); }) });
    if (d) it.push({ icon: d.icon, t: `Procurar quem dê uma chance: ${B.jt(d.ladder[0][0])}`, s: B.used('pz_vaga') ? 'Você já tentou este ano' : s.of && TRAB[s.of].jobs.includes(d.id) ? `Você é ${ofic(s.of)}, com certificado` : rc.cv == null ? 'Antes, resolva o currículo. Ajuda' : 'Uma tentativa por ano', dis: B.used('pz_vaga'), fn: () => UI().act(() => chance1(G, d)) });
  }
  const ex = [];
  if (rc.vt) ex.push({ icon: '🔔', t: `Procurar ${rc.vt.n}`, s: 'Quem ficou sem dormir por sua causa', fn: () => UI().act(() => desculpa(G)) });
  if (rc.tz && G.year < rc.tz) ex.push({ icon: '📟', t: 'A tornozeleira', s: `Até ${rc.tz}. Apita quando descarrega`, dis: !!rc.cp, fn: () => UI().act(() => { rc.cp = 1; B.stat('hap', 2); return keep({ t: 'Você fez uma capa de crochê para a tornozeleira. Na revisão mensal, o técnico perguntou se aceita encomenda.', icon: '📟' }); }) });
  cela(G).filter(c => !c.np).forEach(c => ex.push({ av: ficc(c), t: `Visitar ${c.n}`, s: `Ainda na cela ${s.cn}. Sai em ${B.anos(Math.max(1, c.y))}`, dis: B.used('pz_volta' + c.u), fn: () => UI().act(() => volta(G, c)) }));
  if (ex.length) { it.push({ h: 'Pontas soltas' }); it.push(...ex); }
  return { title: 'Recomeço', items: it };
};
B.addMenu('acts', { id: 'pz_rec', order: 3.5, min: 12, top: true, cond: G => !!(G.pz && G.pz.rc && !G.prison && G.year - G.pz.rc.y <= 3), item: G => { const s = st(G), f = (s.lis || []).filter(x => !x.d).length; return { icon: '🌅', t: 'Recomeço', s: f ? `Falta riscar ${pl(f, 'item', 'itens')} da lista da parede` : 'A lista, o trabalho e as pontas soltas', go: true, hot: true, fn: () => UI().push(viewRec) }; } });
const RECL = [
  (rc) => rc.tz && B.G.year <= rc.tz && 'A tornozeleira apitou no meio do casamento da sua prima. O padre esperou. O carregador estava no carro.',
  () => 'Você ainda acorda às seis para a contagem. Conta a si mesm@, dá um, e volta a dormir.'.replace('@', o()),
  () => 'Você pediu licença para abrir a geladeira na sua própria casa. Está melhorando: ano passado, pedia para ir ao banheiro.',
  () => 'No mercado, você ficou vinte minutos na prateleira dos sabonetes. Tinha 31. Você cheirou todos.', () => 'Alguém fechou a porta do carro com força e você levantou os braços. Depois coçou a cabeça, para disfarçar.', () => 'Você continua comendo rápido e com o braço em volta do prato. Este ano, alguém roubou uma batata e você deixou.',
  (rc) => rc.jb && 'No fim do ano, a firma te deu a chave para abrir a loja de manhã. Você guardou a chave no bolso da frente e conferiu a tarde inteira.'];
const RECLJ = [() => 'Você ainda acorda na hora da chamada. Fica na cama, ouve o silêncio da casa e dorme de novo.', () => 'A professora nova perguntou de onde você veio. Você disse o nome da outra escola, que também era verdade.', () => 'Uma mudança pequena: você escolhe a roupa de manhã. Demora mais do que devia, e ninguém te apressa.'];
const FIMR = [() => 'Você passou por uma porta hoje e só reparou depois. Faz três anos que saiu, e o corpo finalmente acreditou.', () => 'Faz três anos que você saiu. Alguém da rua perguntou por onde você andou, e você respondeu "num curso interno". Só depois explicou o resto.'];

// ---------- anos depois: a cela reaparece ----------
B.ev(B.evCap({ id: 'pz_reenc', min: 20, max: 90, p: 0.07, icon: '👋', dx: 'O reencontro com gente da cela', title: 'Você conhece essa voz',
  cond: G => livre(G) && !!(G.pz && (G.pz.ex || []).some(x => G.year - x.y >= 3)),
  setup: G => { const c = G.pz.ex.find(x => G.year - x.y >= 3), T = TIPO[c.k]; if (!T || c.a + (G.year - c.y) > 88) { G.pz.ex = G.pz.ex.filter(x => x !== c); return null; } return { c, fu: B.pick(T.fu), T }; },
  text: (G, c) => `Alguém te chamou pelo número da cela, no meio da rua, e só uma pessoa faria isso rindo. Era ${c.c.n}, que ${pg(c.c, c.T.m[0], c.T.m[1])}. Agora ${c.fu}.`,
  choices: [
    { t: 'Abraçar', fx: (G, c) => { const x = c.c; G.pz.ex = G.pz.ex.filter(y => y !== x); const f = B.newNpc({ rel: 'amigo', g: x.g, age: x.a + (G.year - x.y), first: x.n, last: x.l, bond: B.clamp((x.b || 50) + 15), av: x.av }); f.pzk = x.k; f.met = G.me.age; f.pzf = 1; B.stat('hap', 7); return { t: `Vocês se abraçaram no meio da calçada, e a calçada que desse a volta. ${x.n} anotou o seu telefone na mão, por hábito.`, c: 'good' }; } },
    { t: 'Tomar um café e pôr a conversa em dia', fx: (G, c) => { const x = c.c; G.pz.ex = G.pz.ex.filter(y => y !== x); B.stat('hap', 5); return { t: `Vocês tomaram três cafés. ${x.n} perguntou se você ainda dorme do lado da parede. Você dorme.`, c: 'good' }; } },
    { t: 'Acenar de longe', fx: (G, c) => { G.pz.ex = G.pz.ex.filter(y => y !== c.c); return { t: `Você acenou de longe. ${c.c.n} entendeu, acenou de volta e fingiu que era para um ônibus.` }; } }
  ] }, { max: 2, cd: 6 }));

// ======================================================================
// 9. A TELA DA CELA
// ======================================================================
const riscos = n => { let h = ''; for (let i = 0; i < Math.min(n, 30); i++) { const gr = Math.floor(i / 5), k = i % 5, x = 6 + (gr % 6) * 24 + (k < 4 ? k * 4 : 0), y = 6 + Math.floor(gr / 6) * 18; h += k < 4 ? `<path d="M${x} ${y}v11"/>` : `<path d="M${x - 3} ${y + 9}l18-7"/>`; } return `<svg class="pz-ris" viewBox="0 0 150 40" role="img" aria-label="${n} ${n === 1 ? 'risco' : 'riscos'} na parede" fill="none" stroke="#f4efe2" stroke-width="1.8" stroke-linecap="round">${h}</svg>`; };
// o beliche ao fundo: a cama de cima tem o lençol arrumado, a de baixo nem tanto
const BELICHE = `<svg class="pz-bel" viewBox="0 0 150 92" aria-hidden="true"><g fill="none" stroke="#4b4854" stroke-width="5" stroke-linecap="round"><path d="M6 4v86M144 4v86M6 34h138M6 74h138"/></g><path d="M10 24h130v8H10zM10 64h130v8H10z" fill="#d9d3c4"/><rect x="13" y="16" width="28" height="10" rx="5" fill="#f4efe2"/><path d="M46 24q6-8 16-5t20-1 22 2 36 4v8H46z" fill="#c98f6b"/><rect x="13" y="56" width="28" height="10" rx="5" fill="#f4efe2"/><path d="M46 63h94v10H46z" fill="#6f93a8"/></svg>`;
const CURTO = { pastel: 'pastel', mar: 'mar', luz: 'luz apagada', porta: 'uma porta', onibus: 'ônibus', banho: 'banho longo', cadarco: 'cadarço', feijao: 'feijão', escola: 'a escola' };
const cenaCela = (G, P) => {
  const s = st(G), jv = juv(G), L = cela(G), f = fuga(G), D = (s.lis || []).slice(0, 3), gol = f && f.k === 'colher' && f.pc.length >= 2, fe = L.some(c => c.k === 'feijao') || (s.ro && s.ro.w === 'horta');
  const mes = (s.dias || 0) / 365;
  return `<div class="pz-cela${jv ? ' jv' : ''}">${BELICHE}<div class="pz-jan${jv ? ' ab' : ''}" aria-hidden="true"></div><div class="pz-pra" aria-hidden="true">${L.map(c => TP(c).i).concat(s.ro && s.ro.w && TRAB[s.ro.w] ? TRAB[s.ro.w].i : [], s.ro && s.ro.e ? '📖' : []).filter((x, i, A) => A.indexOf(x) === i).slice(0, 4).map(x => `<i>${x}</i>`).join('')}</div>${riscos(P.served)}${D.length ? `<div class="pz-des" aria-hidden="true">${D.map((x, i) => `<span>${i + 1}. ${CURTO[x.k] || ''}</span>`).join('')}</div>` : ''}${gol ? '<div class="pz-pos" aria-hidden="true">🐬</div>' : ''}${fe ? '<div class="pz-fei" aria-hidden="true">🌱</div>' : ''}<div class="pz-gente"><div class="pz-p eu">${B.avatar(G.me)}<small>você</small></div>${L.map(c => `<button class="pz-p" data-u="${c.u}" aria-label="Falar com ${esc(c.n)}">${B.avatar(ficc(c))}<small>${esc(c.n)}</small></button>`).join('')}</div></div>` +
    `<div class="pz-nums"><div><b>${P.left}</b><small>${P.left === 1 ? 'ano pela frente' : 'anos pela frente'}</small></div><div><b>${P.served}</b><small>de ${P.total} já ${P.served === 1 ? 'cumprido' : 'cumpridos'}</small></div>${jv ? '' : `<div><b>${Math.round(mes * 100)}%</b><small>do próximo ano remido</small></div>`}</div><p class="pz-cap">${esc(P.name)}${jv ? '' : ` · cela ${s.cn || 14}`} · ${P.inj ? 'condenad' + o() + ' por engano: ' : ''}${esc(P.crime)}</p>`;
};
const liga = el => { if (!el || !el.querySelectorAll) return; el.querySelectorAll('.pz-p[data-u]').forEach(b => b.addEventListener('click', () => { try { B.sfx('tap'); } catch (e) { } UI().push(viewColega(+b.dataset.u)); })); };
const recorre = G => {
  const P = G.prison; if (!P || !B.limit('appeal', 1)) return { t: 'O recurso deste ano já foi.', icon: '⚖️' };
  if (!B.pay(P$(40000))) return { t: 'O advogado ouviu até a parte do pagamento.', icon: '💸' };
  if (B.chance(0.3)) { const r = Math.min(P.left, B.rand(1, 3)); P.left -= r; if (P.left <= 0) { G.prison = null; B.memory('Saiu da prisão', '🔓'); solto(G, 'recurso'); return { t: `O recurso foi aceito e a pena acabou ali mesmo. O advogado cobrou ${R$(P$(40000))} e te deu a caneta de lembrança.`, icon: '⚖️', c: 'good big', confetti: true }; } return keep({ t: `O recurso foi aceito: ${B.anos(r)} a menos. Estava tudo numa vírgula da página 31. A vírgula custou ${R$(P$(40000))}.`, icon: '⚖️', c: 'good' }); }
  return keep({ t: `O recurso foi negado em duas linhas. O recibo do advogado, de ${R$(P$(40000))}, tinha nove.`, icon: '⚖️', c: 'bad' });
};
const pv0 = K.prisonView;
K.prisonView = () => {
  const G = B.G, P = G.prison; if (!P) return { title: 'Livre', items: [{ empty: 'A porta está aberta.' }] };
  if (P.ag) return pv0();
  garante(G);
  const s = st(G), jv = juv(G), fr = fragil(G), L = cela(G), it = [], cs = s.cs;
  it.push({ h: jv ? 'Quem divide o quarto' : 'Sua cela' });
  L.forEach(c => { const f = ficc(c), T = TP(c), nv = !B.used('pz_tp' + c.u); it.push({ av: f, t: c.n, s: pg(f, T.m[0], T.m[1]).replace(/^./, x => x.toUpperCase()), meter: { v: c.b, c: 'var(--teal)' }, go: true, hot: !!(cs && cs.w === c.u && !cs.fim), fn: () => UI().push(viewColega(c.u)) }); });
  it.push({ h: 'Seus dias', fixo: 1 }); // fixo: os itens dos outros pacotes (ext.js) entram depois, em Na unidade
  it.push({ icon: '🗓️', t: jv ? 'Oficina, escola e tempo livre' : 'Trabalho, estudo e tempo livre', s: s.ro ? rotinaTxt(G) : jv ? 'Escolha uma rotina. Conta na avaliação' : 'Escolha uma rotina: os dias contam para sair antes', go: true, hot: !s.ro, fn: () => UI().push(viewRotina) });
  if (jv) it.push(...(pv0().items || []).filter(x => !/revisão da medida/.test(x.t || '')));
  else it.push(fr ? { icon: '🚶', t: 'Caminhar no pátio', s: 'Saúde, no seu ritmo', dis: B.used('pgym'), fn: () => UI().act(() => { if (!B.limit('pgym', 1)) return null; B.stat('hea', B.rand(1, 3)); return keep({ t: vary('anda', [() => `Você deu vinte voltas no pátio, devagar. Os mais novos abriram caminho e fingiram que era coincidência.`, () => 'Você andou no pátio até o sol mudar de muro. É o seu relógio agora.']), icon: '🚶', c: 'good' }); }) }
    : { icon: '🏋️', t: 'Exercício no pátio', s: 'Saúde', dis: B.used('pgym'), fn: () => UI().act(() => { if (!B.limit('pgym', 1)) return null; B.stat('hea', B.rand(3, 7)); resp(4); return keep({ t: vary('malha', [() => 'Você levantou uma garrafa de areia de cada lado até os braços pedirem para falar com o advogado.', () => 'Você correu no pátio. Vinte voltas para um lado e vinte para o outro, para desentortar.', () => 'Aula de alongamento no pátio, com professor voluntário. A ala descobriu músculos que não constavam no processo.']), icon: '🏋️', c: 'good' }); }) });
  it.push({ h: 'Lá fora', fixo: 1 });
  const vs = visitas(G), f0 = s.fiel && B.npc(s.fiel);
  it.push({ icon: '🫂', t: 'Visitas e cartas', s: f0 && f0.alive && dom(G, f0) ? `${F(f0)} já veio ${pl(dom(G, f0), 'domingo', 'domingos')}` : vs.length ? `${pl(vs.length, 'pessoa', 'pessoas')} na sua lista` : 'Ninguém na lista, por enquanto', go: true, fn: () => UI().push(K.prisonPeople) });
  const nl = (s.lis || []).length; it.push({ icon: '📝', t: 'A lista da parede', s: nl ? `${pl(nl, 'coisa', 'coisas')} para fazer quando sair` : 'Três coisas para fazer quando sair', go: true, fn: () => UI().push(viewLista) });
  it.push({ h: 'Na unidade', fixo: 1 }); // aqui entram o ZapZap, a cozinha, a escrita
  it.push({ h: 'Sair daqui' });
  if (cs && cs.w === 'eu' && !cs.fim) it.push({ icon: '🕊️', t: 'Provar a sua inocência', s: resumoCaso(cs), go: true, hot: true, fn: () => UI().push(viewCaso) });
  if (jv) it.push({ icon: '📝', t: 'Pedir revisão da medida', s: B.used('parole') ? 'O próximo pedido é no ano que vem' : 'Defensora pública, sem custo · uma vez por ano', dis: B.used('parole'), fn: () => UI().act(() => K.review()) });
  else {
    const pode = P.served >= P.total / 3, falta = Math.max(1, Math.ceil(P.total / 3 - P.served));
    it.push({ icon: '📝', t: 'Pedir liberdade condicional', s: B.used('parole') ? 'O próximo pedido é no ano que vem' : pode ? `Chance de ${Math.round(B.clamp(chCond(G) * 100, 0, 100))}%. Trabalho e estudo ajudam` : `Só depois de 1/3 da pena: ${falta === 1 ? 'falta 1 ano' : `faltam ${falta} anos`}`, dis: !pode || B.used('parole'), fn: () => UI().act(() => K.parole()) });
    it.push({ icon: '⚖️', t: 'Recorrer com advogado', s: R$(P$(40000)), dis: B.used('appeal'), fn: () => UI().act(() => recorre(G)) });
    if (podeFugir(G)) it.push({ icon: fuga(G) ? PLANO[fuga(G).k].i : '💡', t: fuga(G) ? PLANO[fuga(G).k].t : 'Uma ideia', s: fuga(G) ? `${fuga(G).pc.length} de 3 peças` : 'Dá para sair de outro jeito. Quase nunca dá certo', go: true, fn: () => UI().push(viewFuga) });
  }
  return { title: jv ? 'A unidade' : 'A cela', top: cenaCela(G, P), items: it, mount: liga };
};
const chCond = G => 0.25 + (G.flags.goodBehavior || 0) * 0.1 - (G.prison && G.prison.gang ? 0.1 : 0);
const CONDOK = [
  () => { const r = B.G.pz && B.G.pz.ro; return r && r.w === 'padaria' ? 'Liberdade condicional! A juíza leu o seu relatório até a parte da padaria e parou ali. "Pode ir. E leve a receita."' : 'Liberdade condicional! A juíza leu o seu relatório até o fim, tirou os óculos e disse: "Pode ir. A porta é por ali, e desta vez ela abre."'; },
  () => 'Liberdade condicional! Devolveram o seu celular, sem bateria, e a sua calça, que encolheu. Ou foi você que cresceu.',
  () => 'Liberdade condicional! Chamaram o seu nome inteiro no corredor, e a ala toda respondeu "presente" por você.',
  P => `Liberdade condicional, depois de ${B.anos(Math.max(1, P.served))}! O guarda do portão disse "até logo", ouviu o que tinha dito e corrigiu para "adeus".`];
const CONDNAO = [
  () => 'Condicional negada. A folha dizia "comportamento insuficiente" e, embaixo, a lápis: "quase".',
  () => 'Condicional negada, com um carimbo torto. A defensora já anotou a data do próximo pedido na mão.',
  G => { const c = cela(G).slice().sort((a, b) => b.b - a.b)[0]; return c ? `Condicional negada. Naquela noite, ${c.n} deixou a própria sobremesa em cima do seu travesseiro e não disse nada.` : 'Condicional negada. Você dobrou a folha em quatro e usou para calçar a mesa.'; },
  () => 'Condicional negada. A comissão achou o seu pedido "bem escrito", e isso não contava ponto.'];
const embrulha = (nome, how) => { const f0 = K[nome]; K[nome] = function () { const G = B.G, P = G && G.prison; if (P && !P.ag) st(G).lf0 = P.left; const r = f0.apply(this, arguments); if (P && !P.ag && r && r.icon) { if (!G.prison) { if (how === 'cond' && nome === 'parole') r.t = vary('cond_ok', CONDOK, P); } else if (/^Condicional negada/.test(r.t || '')) r.t = vary('cond_nao', CONDNAO, G); }
  if (P && !P.ag && !G.prison) solto(G, how); return r; }; };
embrulha('parole', 'cond'); embrulha('review', 'cond');
const im0 = K.imprison;
K.imprison = function () { const G = B.G, r = im0.apply(this, arguments); try { if (G && G.prison && !G.prison.ag) { delete G.prison.pz; st(G).ce = null; montaCela(G); } } catch (e) { console.error('pz', e); } return r; };

// ======================================================================
// 10. O ANO
// ======================================================================
let doAno = [];
B.on('year', G => {
  doAno = [];
  if (!G.prison || G.prison.ag || G.dead) return;
  garante(G);
  const rv = revista(G); if (rv) doAno.push(['rev', 9, rv]);
  rotinaAno(G).forEach(x => doAno.push(['rot', x[0], x[1], x[2]]));
}, 79);
B.on('year', G => {
  if (G.dead) return;
  const s = G.pz; const P = G.prison;
  if (P && !P.ag) {
    garante(G); const c = colegasAno(G); if (c) doAno.push(['cel', 6, c]);
    linhaFora(G).forEach(x => doAno.push(x));
    const S0 = st(G), us = S0.nl || [], top = doAno.filter(x => x[1] >= 8).sort((a, b) => b[1] - a[1])[0], L = doAno.filter(x => !us.includes(x[0])), pool = L.length ? L : doAno;
    doAno = [];
    const e = top || (pool.length ? B.pickW(pool, x => x[1]) : null); if (!e) return;
    S0.nl = us.concat(e[0]).slice(-2);
    if (top) { const t = val(e[2]); if (t) B.log(t, e[3] || ''); } else B.cor({ k: 'pz', p: 4, fn: () => (B.G.prison ? { t: val(e[2]), c: e[3] || '' } : null) });
    return;
  }
  doAno = [];
  if (!s) return;
  if (!P && s.a0 != null) { solto(G, G.flags.wanted ? 'fuga' : 'pena'); return; }
  if (P) return;
  if (G.flags.wanted) { B.stat('hap', -3); B.cor({ k: 'pz_fg', p: 2, fn: () => vary('fugido', FUGIDO) }); }
  cela(G).slice().forEach(c => { c.a++; c.y--; if (c.y <= 0) { const am = viraAmigo(G, c); s.ce = s.ce.filter(x => x !== c); if (am) B.cor({ k: 'pz_am', p: 4, fn: () => `${c.n} saiu e apareceu na sua porta com o travesseiro bom debaixo do braço. "Trouxe o seu", disse.` }); else exCela(G, c); } });
  const am = G.npcs.find(p => p.pzk && p.alive && !p.pzf && TIPO[p.pzk] && G.me.age - (p.met || 0) >= 3);
  if (am && B.chance(0.4)) { am.pzf = 1; B.cor({ k: 'pz_fu', p: 3, fn: () => `Notícia boa de ${F(am)}, da sua antiga cela: ${B.pick(TIPO[am.pzk].fu)}.` }); }
  if (s.rc) {
    const n = G.year - s.rc.y;
    if (n >= 4) { s.rc = null; s.lis = null; }
    else if (n === 3) B.cor({ k: 'pz_rc', p: 4, fn: () => (s.rc.j ? null : vary('fimr', FIMR)) });
    else if (n >= 1) B.cor({ k: 'pz_rc', p: 3, fn: () => (s.rc.j ? vary('reclj', RECLJ) : vary('recl', RECL, s.rc)) });
  }
}, 81);
B.addMenu('acts', { id: 'pz_inoc', order: 3.6, min: 18, top: true, cond: G => !!(G.pz && G.pz.cs && G.pz.cs.w === 'eu' && !G.pz.cs.fim && !G.prison), item: G => ({ icon: '🕊️', t: 'Provar a sua inocência', s: resumoCaso(st(G).cs), go: true, fn: () => UI().push(viewCaso) }) });

// os dois túneis avulsos viraram a ideia em capítulos
['p_tunel', 'cr_p_colher'].forEach(id => { const e = B.EVENTS.find(x => x.id === id); if (e) e.cond = () => false; });

// ---------- conquistas ----------
try {
  const AC = B.sys.ach, add = (id, icon, n, d, chk) => { if (AC && Array.isArray(AC.ALL) && !AC.ALL.some(x => x.id === id)) AC.ALL.push({ id, icon, n, d, chk: G => { try { return !!chk(G); } catch (e) { return false; } } }); };
  add('pz_inoc', '🕊️', 'Fui eu que não fui', 'Prove a própria inocência na revisão do processo', G => G.flags.pz_inocente);
  add('pz_livrou', '📓', 'Leitor atento', 'Descubra quem era inocente na sua cela e prove', G => (G.pz && G.pz.livrou) >= 1);
  add('pz_lista', '📝', 'Riscado da parede', 'Risque tudo o que você escreveu na parede da cela', G => G.flags.pz_lista);
  add('pz_jipe', '🚙', 'Desde aquela vez do jipe', 'Saia livre do tribunal com um tio ou uma tia de testemunha', G => G.flags.pz_jipe);
} catch (e) { console.error('pz ach', e); }

// ======================================================================
// CSS
// ======================================================================
B.css(`
.pz-trib{position:relative;height:122px;margin:0 0 10px;border-radius:16px;overflow:hidden;background:linear-gradient(#7d5a40 0 62%,#5b3f2c 62% 100%);border:3px solid var(--ink)}
.pz-trib::before{content:"";position:absolute;inset:0 0 38% 0;background:repeating-linear-gradient(90deg,transparent 0 34px,rgba(0,0,0,.12) 34px 36px)}
.pz-juiz,.pz-dep{position:absolute;bottom:0;width:92px;text-align:center}
.pz-juiz{left:50%;margin-left:-46px;bottom:14px}
.pz-juiz .av{width:74px;height:74px;display:block;margin:0 auto -14px}
.pz-dep{right:6px;width:88px}
.pz-dep .av{width:62px;height:62px;display:block;margin:0 auto -10px}
.pz-dep .av-emoji{font-size:44px;line-height:52px;height:52px}
.pz-juiz::before{content:"";position:absolute;z-index:1;left:50%;top:53px;width:58px;height:16px;margin-left:-29px;border-radius:24px 24px 0 0;background:#17151f}
.pz-juiz::after{content:"";position:absolute;z-index:1;left:50%;top:53px;width:10px;height:13px;margin-left:-5px;background:#fff;clip-path:polygon(25% 0,75% 0,100% 100%,0 100%)}
.pz-juiz i,.pz-juiz small{z-index:2}
.pz-juiz i,.pz-dep i{display:block;position:relative;height:16px;border-radius:5px 5px 0 0;background:#3d2a1d}
.pz-juiz i{width:118px;margin-left:-13px;height:22px}
.pz-trib small{position:relative;display:block;background:#3d2a1d;color:#fff3dc;font:700 11px/1.2 var(--f-b);padding:0 3px 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pz-juiz small{width:118px;margin-left:-13px;box-sizing:border-box}
.pz-bal{position:absolute;left:8px;bottom:8px;width:70px;height:65px;background:#fff3dc;border-radius:12px;padding:2px;box-sizing:border-box}
.pz-bal g g{transition:transform .5s}
.m-x p{margin:0 0 9px}
.pz-re{background:var(--bg2);border-radius:14px;padding:9px 12px;margin:0 0 10px;font-size:15px;line-height:1.4}
.pz-re p{margin:0}
.pz-jz{margin-top:5px!important;color:var(--tx2);font-size:14px;font-style:italic}
.pz-vd{font:600 18px/1.35 var(--f-t);margin:4px 0 12px!important}
#modalCard:has(.pz-ata) .m-ico{display:none}
.pz-ata{position:relative;text-align:left;background:#fffaf0;color:#2b2533;border:2px solid #d9cdb4;border-radius:6px;padding:12px 14px 16px;margin:0 0 8px;font-size:14px;font-weight:600;overflow:hidden}
.pz-ata-t{display:block;font-size:12px;color:#6d6047}
.pz-ata h4{margin:0 0 8px;font:600 19px/1.15 var(--f-t);padding-bottom:7px;border-bottom:2px dashed #d9cdb4}
.pz-ata dl{margin:0}
.pz-ata dl div{display:flex;gap:8px;padding:2px 0}
.pz-ata dt{flex:0 0 78px;color:#6d6047}
.pz-ata dd{margin:0;flex:1}
.pz-ata blockquote{margin:9px 0 40px;padding:0 0 0 10px;border-left:4px solid #ffc83d;font-weight:700}
.pz-ata cite{display:block;font-style:normal;font-size:12.5px;color:#6d6047}
.pz-selo{position:absolute;right:10px;bottom:10px;transform:rotate(-7deg);border:3px solid #c22f24;color:#c22f24;border-radius:8px;padding:3px 10px;font:700 18px var(--f-t);background:rgba(255,250,240,.85)}
.pz-selo.ok{border-color:#0d7a73;color:#0d7a73}
.pz-cela{position:relative;height:176px;border-radius:18px;overflow:hidden;border:3px solid var(--ink);background:linear-gradient(#8d8a96 0 72%,#6b6874 72% 100%)}
.pz-cela.jv{background:linear-gradient(#7fb8a4 0 72%,#5d8f80 72% 100%)}
.pz-jan{position:absolute;right:16px;top:14px;width:62px;height:46px;border:4px solid #55525e;border-radius:6px;background:repeating-linear-gradient(90deg,transparent 0 10px,#55525e 10px 14px),linear-gradient(#8fd3f5,#ffe2a8)}
.pz-jan.ab{background:linear-gradient(90deg,transparent 46%,#fff 46% 54%,transparent 54%),linear-gradient(#8fd3f5,#ffe2a8);border-color:#fff}
.pz-bel{position:absolute;left:50%;margin-left:-62px;bottom:22px;width:168px;opacity:.75}
.pz-pra{position:absolute;right:10px;top:70px;min-width:66px;text-align:center;border-bottom:4px solid #4b4854;padding:0 3px;line-height:1}
.pz-pra i{font-style:normal;font-size:15px;margin:0 1px}
.pz-ris{position:absolute;left:10px;top:8px;width:150px;height:40px}
.pz-des{position:absolute;left:14px;top:34px;font:600 12px/1.35 var(--f-t);color:#f4efe2;transform:rotate(-3deg)}
.pz-des span{display:block}
.pz-pos{position:absolute;right:92px;top:16px;width:34px;height:42px;background:#fff;border-radius:3px;display:grid;place-items:center;font-size:22px;transform:rotate(2deg)}
.pz-fei{position:absolute;right:20px;top:38px;font-size:18px;line-height:1}
.pz-gente{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-evenly;align-items:flex-end}
.pz-p{width:78px;padding:0;text-align:center;background:none;border:0;color:#fff}
.pz-p .av{width:64px;height:64px;display:block;margin:0 auto -6px}
.pz-p small{position:relative;display:inline-block;max-width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 12px/1 var(--f-b);background:var(--ink);color:#fff;border-radius:99px;padding:4px 9px;margin-bottom:5px}
.pz-p.eu small{background:var(--sun);color:#1e1b2e}
.pz-nums{display:flex;gap:7px;margin:8px 0 2px}
.pz-nums div{flex:1;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:7px 4px;text-align:center}
.pz-nums b{display:block;font:600 21px/1.1 var(--f-t)}
.pz-nums small{font-size:12px;font-weight:700;color:var(--tx2);line-height:1.15;display:block}
.pz-cap{margin:6px 4px 0;font-size:13px;font-weight:700;color:var(--tx2);text-align:center}
.pz-rem{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px}
.pz-rem b{font:600 17px var(--f-t)}
.pz-rem small{display:block;font-weight:600;color:var(--tx2);font-size:13px;line-height:1.35}
.pz-rem .mb{height:10px;border-radius:9px;background:var(--line);overflow:hidden;margin:7px 0}
.pz-rem .mb i{display:block;height:100%;background:var(--teal);border-radius:9px}
.pz-cad{margin:0 0 10px;padding:10px 14px 10px 32px;background:#fffbe8;color:#2b2533;border-radius:4px 14px 14px 4px;border-left:6px solid #ff5a4e;font-weight:600;font-size:14.5px;line-height:1.4}
.pz-cad li{padding:4px 0}
.pz-pl{display:flex;gap:7px;margin:2px 0 8px}
.pz-pl div{flex:1;background:var(--card);border:2px dashed var(--line);border-radius:14px;padding:9px 5px;text-align:center;font-weight:700;font-size:12.5px;line-height:1.2;color:var(--tx2)}
.pz-pl i{display:grid;place-items:center;width:26px;height:26px;margin:0 auto 5px;border-radius:50%;background:var(--bg2);font:600 14px var(--f-t);color:var(--tx)}
.pz-pl .ok{border-style:solid;border-color:var(--teal);color:var(--tx)}
.pz-pl .ok i{background:#0d7a73;color:#fff}
.pz-aut{background:#fffaf0;color:#2b2533;border:2px solid #d9cdb4;border-radius:6px;padding:11px 14px;font-size:14.5px;font-weight:600;line-height:1.4}
.pz-aut b{font:600 16px var(--f-t)}
.pz-aut p{margin:7px 0 0;padding-left:10px;border-left:4px solid #ffc83d}
.pz-lista{background:#696673;color:#fbf7ea;border:3px solid var(--ink);border-radius:16px;padding:13px 16px;margin:4px 0 10px;text-align:left;font:600 17px/1.3 var(--f-t)}
.pz-lista b{display:block;font-size:14px;color:#ffe08a;margin-bottom:4px}
.pz-lista div{padding:3px 0;text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:#ffc83d}
.pz-lista .n{text-decoration:none}
.pz-lista small{display:block;margin-top:7px;font:700 12.5px var(--f-b)}
`);
})();
