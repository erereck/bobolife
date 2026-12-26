/* BoboLife — Pequeno: as ações de sempre, do tamanho de quem tem menos de 12 anos (sem estado próprio)
   Correr, ler, ir ao cinema e treinar um hobby usavam o texto de adulto desde os 3 anos ("Você correu 5 km", "Dom Casmurro", kanji).
   Aqui a conta continua a de acts.js (limites, efeitos, quem paga): só muda a frase, e o hobby aparece na idade dele.
   E o bebê e a criança de 3 a 7 ganham mais o que fazer. CARREGAR depois de hobbies2.js, livro.js, atelie.js e quintal.js; antes de ese.js. */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.acts;
if (!X || !B.addMenu) return;
const id = () => B.age(), act = f => () => B.ui.act(f);
const fp = (k, L) => B.freshPick('pq_' + k, L);
const r = (k, icon, L, c) => ({ t: fp(k, L), icon, c: c == null ? 'good' : c });
// embrulha X[n] sem perder as marcas de quem embrulhou antes; f recebe o que a original devolveu
const troca = (n, ate, f) => { const f0 = X[n]; if (typeof f0 !== 'function') return; X[n] = Object.assign(function () { const v = f0.apply(this, arguments); try { return v && !B.G.prison && id() < ate ? f(v, arguments) || v : v; } catch (e) { console.error('pequeno ' + n, e); return v; } }, f0); };
const texto = (v, k, L) => { v.t = fp(k, L); return v; };

// ---------- correr, ler, passear ----------
troca('run', 10, v => v.icon === '🦵' ? texto(v, 'run0', ['Suas pernas mandaram sentar. Você sentou.', 'Chega de correr por este ano. O tênis pediu.']) : v.icon !== '🐕' && v.icon !== '🚶' ? texto(v, 'run', [
  'Você correu até o poste e voltou. Fez isso até o poste cansar.', 'Você apostou corrida com a própria sombra. Empate.', 'Você correu atrás das pombas da praça. Nenhuma pareceu preocupada.', 'Você correu o parque inteiro com um sorvete na mão. O sorvete chegou pela metade.', 'Você correu, caiu, conferiu se alguém tinha visto e só então decidiu não chorar.']) : null);
const LIVROS = ['O Pequeno Bobo', 'Chapeuzinho Bobo', 'A Bisa Bobolina', 'O Menino Bobinho', 'O Jacaré que Perdeu o Ônibus', 'A Vaca que Queria Ser Quarta-feira', 'Onde Foi Parar a Outra Meia?', 'O Dinossauro Tinha Razão', 'Cem Perguntas para a Lua', 'A Formiga e o Elevador'];
troca('read', 12, v => { if (v.icon !== '📚') return null; const l = fp('livro', LIVROS), fim = (/Inteligência \+\d+\./.exec(v.t) || ['Você já sabia de cor.'])[0];
  v.t = (id() < 6 ? fp('ler3', [`Você “leu” “${l}” pelas figuras. A sua versão tem mais tiros de canhão e um final melhor.`, `Leram “${l}” para você. Na terceira vez, você já corrigia quem lia.`, `Você escolheu “${l}” pela capa e pediu para pular a parte triste.`, `Você folheou “${l}” de trás para a frente. Também funciona.`]) : fp('ler6', [`Você leu “${l}”.`, `Você leu “${l}” com o dedo embaixo da linha.`, `Você leu “${l}” debaixo da coberta, com lanterna. A lanterna acabou antes.`, `Você leu “${l}” duas vezes, para conferir se terminava igual.`])) + ' ' + fim; return v; });
troca('library', 11, v => { if (v.icon !== '🏛️') return null; if (/fez amizade/.test(v.t)) { v.t = v.t.replace('Você estudou na biblioteca e fez', 'Na biblioteca, você fez'); return v; }
  return texto(v, 'bib', ['Na biblioteca tem uma cadeira do seu tamanho. Você viu dois livros e mudou a cadeira de lugar quatro vezes.', 'Você sentou no tapete da biblioteca, ouviu uma história e pediu a mesma.', 'Você falou baixo por uma hora inteira. A família perguntou o que tinham feito com você.', 'Você levou três livros emprestados. Um era só de receita, mas tinha bolo na capa.']); });
const FILMES = ['Bobolândia: O Musical', 'O Ovo que Sabia Nadar', 'Três Pinguins e um Ônibus', 'A Fada do Dente Volta Amanhã', 'Dinossauros de Férias', 'O Gato que Era Prefeito'];
troca('movie', 11, v => { if (v.icon !== '🎬') return null; v.t = `Você assistiu “${fp('filme', FILMES)}” no cinema. ${fp('cine', ['A cadeira fechou com você dentro. Duas vezes.', 'Você perguntou o que ia acontecer. Nove vezes.', 'A pipoca acabou no trailer.', 'Você precisou ir ao banheiro bem na hora do dragão.', 'No escuro, você deu a mão a alguém. Era da família, por sorte.'])}`; return v; });
troca('park', 11, v => v.icon === '🤢' ? texto(v, 'parque0', ['Você comeu algodão-doce antes do carrossel. O cavalinho não merecia.', 'Uma maçã do amor, duas voltas de xícara maluca. A camisa da família conta o resto.']) : v.icon === '🎡' ? texto(v, 'parque', [
  'Você foi no carrossel, no trenzinho e no carrossel. A montanha-russa pediu mais vinte centímetros.', 'Você foi na roda-gigante com um adulto. Quem gritou foi o adulto.', 'Você ganhou um peixe de pelúcia na pescaria e deu mais valor a ele do que aos brinquedos todos.', 'Você bateu o carrinho em todo mundo e pediu desculpa a cada batida.']) : null);
troca('beach', 11, v => v.icon === '🦐' ? texto(v, 'praia0', [`Passaram protetor em você inteir${B.o()}, menos numa orelha. A orelha virou um camarão.`]) : v.icon === '🏖️' ? texto(v, 'praia', [
  'Você cavou até achar água e avisou que a praia inteira era assim por baixo.', 'Você fez um castelo com quatro torres e um estacionamento. O mar levou primeiro o estacionamento.', 'Você enterrou os próprios pés e comunicou que não ia mais embora.', 'Você pulou sete ondas, a pedido da família. Depois pulou mais trinta, por conta própria.']) : null);
troca('tantrum', 12, v => v.c === 'good' ? texto(v, 'birra1', ['Você se jogou no chão do mercado e berrou. Ganhou o brinquedo. Vitória!', 'Você prendeu a respiração no corredor dos brinquedos. Alguém piscou primeiro, e não foi você.', 'Você abraçou a caixa e disse que ela já era da família. Colou.'])
  : v.c === 'bad' ? texto(v, 'birra0', ['Você fez birra e levou um “quando chegar em casa a gente conversa”.', 'Você se jogou no chão da loja. A família passou por cima e foi pagar.', 'Você chorou sem lágrima. Pediram para ver a lágrima.', 'Você berrou tanto que outra criança parou de berrar para assistir.']) : null);
troca('junk', 12, v => texto(v, 'besteira', ['Você comeu brigadeiro antes do almoço, no almoço e em lugar do almoço.', 'Você trocou a sopa por um pacote de salgadinho. A sopa não reclamou.', 'Você comeu sorvete até a testa doer. Esperou passar e continuou.']));
troca('viewMind', 6, v => { for (const x of v.items) if (x && x.t === 'Ler um livro') x.t = 'Ver um livro'; return v; });

// ---------- hobbies ----------
const IDADE = { canto: 3, danca: 3, desenho: 3, bateria: 3, jardinagem: 4, futebol: 4, natacao: 4, piano: 5, culinaria: 5, luta: 5, atuacao: 5, ingles: 5, violao: 6, xadrez: 6, escrita: 6, espanhol: 7, japones: 8, fotografia: 8, programacao: 9, marcenaria: 10 };
troca('viewHobbies', 10, v => { const some = Object.keys(IDADE).filter(k => id() < IDADE[k] && !B.skill(k)).map(k => B.SKILLS[k].name); v.items = v.items.filter(x => !(x && x.meter && some.includes(x.t))); return v; });
const TREINO = {
  canto: () => ['Você cantou a mesma música quarenta vezes. Na trigésima, a casa inteira já fazia a segunda voz.', 'Você cantou no banho até o dedo enrugar.', 'Você cantou para o ventilador. Ele fez o coro.'],
  danca: () => ['Você rodou até cair, esperou a sala parar e rodou para o outro lado.', 'Você dançou em cima do tapete. Fora dele era lava.', 'Você inventou um passo e deu aula dele para dois bonecos. Um aprendeu.'],
  desenho: () => ['Você desenhou a família. Saiu todo mundo do mesmo tamanho, menos o sol, que saiu maior.', 'Você desenhou um cavalo. Perguntaram que nuvem era aquela.', 'Você gastou o azul inteiro num mar. O resto do ano vai ser no deserto.'],
  bateria: () => ['Duas panelas, uma tampa e uma colher de pau. O vizinho de baixo bateu no teto, no ritmo certo.', 'Você batucou na mesa até o copo andar sozinho.', 'Você tocou bateria no sofá. Do sofá saíram poeira e uma moeda.'],
  jardinagem: () => ['Você plantou um feijão no algodão e foi conferir onze vezes no mesmo dia.', 'Você regou a planta, o tapete e um pé de meia.', 'Nasceu um brotinho. Você deu nome e boa-noite.'],
  futebol: () => ['Você chutou a bola, correu atrás e chutou de novo, sem time e sem adversário. Ganhou.', 'Dois chinelos fizeram de trave. No fim do jogo, faltava um.', 'Era a sua vez de ir para o gol. A bola também achou que era.'],
  natacao: () => ['Você atravessou a piscina rasa segurando a borda. Contou como travessia.', 'Você soprou bolinhas debaixo d’água até o professor lembrar que também tem braço.', 'Você pulou na água tapando o nariz, quatorze vezes. A última, sem tapar.'],
  piano: () => ['Você achou o “Parabéns” com um dedo só. Levou a tarde.', 'Você tocou só as teclas pretas, que pareciam as mais importantes.'],
  culinaria: () => ['Você quebrou o ovo na borda da tigela. Metade foi para dentro. Do fogo cuidou um adulto.', 'Você enrolou brigadeiro. Saíram doze da panela e chegaram sete à mesa.', 'Você cortou a massa do biscoito com a boca de um copo. Sobrou massa crua, e ninguém perguntou dela.'],
  luta: () => [`Você amarrou a faixa sozinh${B.o()}. Ela durou até a metade da aula.`, 'Você treinou cair no tatame. Cair você já sabia, mas agora é com técnica.', 'Você fez a saudação com tanto capricho que esqueceu de lutar.'],
  atuacao: () => ['Você foi um leão, um ônibus e uma senhora na fila, tudo na mesma tarde.', 'Você morreu de mentira no tapete da sala, por seis minutos. Passaram por cima.', 'Você fez uma peça com três meias. A do meio esqueceu a fala.'],
  ingles: () => ['Você aprendeu as cores em inglês e passou a semana apontando.', 'Você cantou uma música em inglês com muita certeza e nenhuma palavra.'],
  violao: () => ['O violão é quase do seu tamanho. Você abraçou, esticou o braço e saiu uma nota.', 'Você aprendeu um acorde. A música inteira ficou com ele.'],
  xadrez: () => ['Você aprendeu que o cavalo anda em L e saiu andando em L pela sala.', 'Você perdeu a dama cedo. Um peão atravessou o tabuleiro e virou outra. Você achou justo.'],
  escrita: () => ['Você escreveu a história de um tatu que foi à Lua. A palavra “fim” ocupou uma página.', 'Você escreveu uma história de monstro com final feliz e leu em voz alta no jantar, com direito a rugido.', 'Você escreveu três páginas sem ponto final. Quem leu em voz alta ficou sem ar.'],
  espanhol: () => ['Você aprendeu a contar até dez em espanhol. Do seis em diante, é fé.', 'Você pediu água em espanhol. É a mesma palavra, mas você fez a voz.'],
  japones: () => ['Você escreveu o seu nome em japonês e colou na porta. Ninguém pôde dizer que estava errado.', 'Você aprendeu a dizer “bom dia” em japonês e usou de noite.'],
  fotografia: () => ['Você tirou sessenta fotos. Em quarenta aparece o seu dedo.', 'Você fotografou a família da sua altura. São só joelhos, mas dá para saber quem é quem.'],
  programacao: () => ['Você montou um jogo em que um gato atravessa a rua. Ele ainda não olha para os lados.', 'Você mandou o bonequinho andar dez passos. Ele andou. Faltou combinar com a parede.'],
  marcenaria: () => ['Você lixou uma tábua a tarde inteira, com um adulto cuidando da serra. É a tábua mais lisa da rua.', 'Você pregou três tábuas e chamou de casa de passarinho. Um passarinho veio ver e está pensando.']
};
{ const f0 = X.practiceLine; X.practiceLine = Object.assign(function (k) { const G = B.G; return G && G.me.age < 12 && !G.prison && TREINO[k] && !(k === 'escrita' && G.lv && G.lv.w) ? fp('t_' + k, TREINO[k]()) : f0.apply(this, arguments); }, f0); }

// ---------- o bebê (0 a 2) e o desenho da tarde ----------
const DES = ['Esponja Bobinha', 'Turma da Bobica', 'Castelo Rá-Tim-Bobo', 'Os Bobosauros', 'Galinha Bobinha Pintadinha'];
const NEM = { t: 'Agora não. Chegou a hora do banho.', icon: '🛁' };
const bebe = (k, icon, t, s, st, L) => ({ icon, t, s, fn: act(() => { if (!B.limit('pq_' + k, 1)) return Object.assign({}, NEM); for (const q in st) B.stat(q, st[q]); return r(k, icon, L); }) });
const BEBE = a => [
  a < 1 ? bebe('pe', '🦶', 'Pegar o próprio pé', 'Está ali, mexendo', { hap: 3 }, ['Você pegou o próprio pé e levou à boca. Era seu desde o começo.', 'Você passou a manhã atrás do seu pé. Ele não corre, mas foge.', 'Você achou o segundo pé. Isso muda tudo.']) : null,
  a < 1 ? bebe('olho', '👀', 'Encarar uma visita', 'Sem piscar', { int: 1, hap: 1 }, ['Você encarou uma visita por quatro minutos. Ela começou a se explicar.', 'Você olhou para a visita, depois para um ponto atrás dela. Ela virou para conferir.', 'Você sorriu para a parede. A visita sentou em outro lugar.']) : null,
  a === 1 ? bebe('chao', '🚼', 'Engatinhar até onde não pode', 'Atrás do sofá tem coisa', { int: 1, hap: 2 }, ['Você chegou atrás do sofá. Tem um botão, uma ervilha antiga e muito silêncio.', 'Você engatinhou até a tigela do bicho de alguém. Tiraram a tigela, e sobrou o susto.', 'Você foi pelo corredor em velocidade de reunião atrasada. Pegaram você na porta do banheiro.']) : null,
  a >= 1 ? bebe('mao', '🥣', 'Comer com a mão', 'A colher é para bater', { hap: 3 }, ['Você comeu com a mão. Uma parte entrou pela boca.', 'Você provou o purê com o cotovelo. Está no ponto.', 'Você ofereceu um pedaço de banana para cada pessoa da casa. O mesmo pedaço.', 'Jogaram um pano embaixo da sua cadeira. Você jogou o resto.']) : null,
  a === 2 ? bebe('torre', '🧱', 'Empilhar e derrubar', 'Principalmente derrubar', { int: 2, hap: 1 }, ['Você empilhou seis blocos e derrubou com um dedo. O barulho é a melhor parte.', 'Você fez uma torre do seu tamanho e pediu para alguém tirar uma foto. Derrubou antes da foto.', 'Você empilhou três potes, um sapato e o controle da TV. Procuraram o controle até a noite.']) : null,
  a === 2 ? bebe('risco', '🖍️', 'Rabiscar onde der', 'A parede é grande', { hap: 3 }, ['Você achou um giz e uma parede. Quando chegaram, já era uma obra.', 'Você riscou um círculo quase fechado no chão. Entrou nele e não deixou ninguém entrar.', 'Você desenhou no próprio joelho e mostrou para todo mundo, joelho por joelho.']) : null
];
troca('view', 12, v => {
  const a = id();
  if (a >= 3) { const d = v.items.find(x => x && x.k === 'desenho'); if (d) d.fn = act(() => { if (!B.limit('cartoon', 2)) return null; B.stat('hap', 3); const n = B.pick(DES); return { t: fp('des', [`Você ficou 4 horas vendo ${n}.`, `Você viu ${n} de cabeça para baixo no sofá. Desse lado, o vilão parece simpático.`, `Você viu o episódio de ${n} que já sabia de cor. Disse todas as falas meio segundo antes.`, `Acabou ${n}, e você ficou para ver o comercial de sabão. Também tinha história.`]), icon: '📺' }; }); return v; }
  const [ch, dorme, choc] = v.items;
  if (!choc || choc.t !== 'Brincar com chocalho') return null;
  dorme.fn = act(() => { if (!B.limit('pq_dorme', 2)) return { t: 'Você não está com sono. Está com sono, mas não aceita.', icon: '😤' }; B.stat('hea', 1); return r('dorme', '😴', ['Você dormiu 16 horas seguidas. Inveja de todos os adultos.', 'Você dormiu no colo. Quem segurava ficou com vontade de ir ao banheiro por duas horas.', 'Você só dormiu com o carro andando. Deram onze voltas no quarteirão.', 'Você dormiu na hora em que chegaram as visitas e acordou na hora em que saíram.'], ''); });
  choc.fn = act(() => { if (!B.limit('pq_choc', 2)) return { t: 'O chocalho sumiu. Ninguém na casa sabe de nada.', icon: '🤐' }; B.stat('hap', 3); return r('choc', '🧸', ['Você balançou o chocalho e descobriu que o mundo é incrível.', 'Você jogou o chocalho no chão. Devolveram. Você jogou de novo. Podia passar o dia nisso.', 'Você balançou o chocalho no ouvido de quem dormia. Agora são dois sem dormir.', 'Você mordeu o chocalho. Ele fez barulho por dentro.'], ''); });
  v.items = [ch, dorme, choc, ...BEBE(a).filter(Boolean)];
  return v;
});

// ---------- o quintal de quem tem de 3 a 7 ----------
const Q = B.sys.quintal, V0 = Q && Q.view;
if (V0) Q.view = function () {
  const v = V0.apply(this, arguments);
  try {
    const a = id(); if (!v || !Array.isArray(v.items) || a < 3 || a > 7) return v;
    const it = [
      bebe('barro', '🟤', 'Fazer bolo de barro', 'A receita é de cabeça', { hap: 3 }, ['Você fez um bolo de barro com cobertura de folha e vendeu fatias. Pagaram em pedrinhas, e você deu troco.', 'Você serviu bolo de barro para a família. Todo mundo mastigou de mentira. Uma pessoa pediu a receita.', 'O bolo de barro desandou. Você explicou que foi o forno.', 'Você fez um bolo de barro com três andares e uma vela que era um graveto. Cantaram parabéns para ninguém.']),
      bebe('formiga', '🐜', 'Seguir uma formiga', 'Ela sabe aonde vai', { int: 2, hap: 1 }, ['Você seguiu uma formiga por meia hora. Ela entrou num buraco, e você ficou esperando.', 'Você pôs uma migalha no caminho das formigas. Fizeram fila, e você organizou.', 'Você seguiu uma formiga até o vizinho. Voltaram os dois, com o vizinho.', 'Você contou as formigas do muro. Eram “todas”.']),
      bebe('poca', '🌧️', 'Pular numa poça', 'De propósito', { hap: 4 }, ['Você pulou na poça com os dois pés. A poça ficou menor, e a roupa, mais pesada.', 'Era para olhar a poça. Você olhou por dentro.', 'Você pulou em três poças e meia. Na meia, escorregou.', 'Você perguntou se podia pular na poça. Já estava no ar.'])
    ];
    v.items.unshift({ h: 'No quintal' }, ...it);
  } catch (e) { console.error('pequeno quintal', e); }
  return v;
};
})();
