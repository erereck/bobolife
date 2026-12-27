/* BoboLife — O Grande Golpe (planejar assaltos mirabolantes com comparsas trapalhões) + crime 2.0 (eventos cr_) */
'use strict';
(function () {
const B = window.B;
const H = B.sys.heist = {};
const UI = () => B.ui;
const K = () => B.sys.crime;

B.css(`.cr-death{margin:12px 0;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.08);font-size:14px;line-height:1.45;text-align:left}
.cr-death b{font-family:var(--f-t);font-weight:600}`);

// ---------- estado ----------
const NONE = Object.freeze({ n: 0, ok: 0, loot: 0, legend: 0, heat: 0, hist: [], ex: [], traitor: null, reformed: false, book: null, spoon: 0, bobao: { n: 0, wins: 0, ret: false } });
H.st = () => {
  const G = B.G;
  if (!G.heist) G.heist = { n: 0, ok: 0, loot: 0, legend: 0, heat: 0, hist: [], ex: [], plan: null, traitor: null, alias: null, tip: 0, spoon: 0, book: null, reformed: false, bobao: { n: 0, wins: 0, ret: false } };
  const S = G.heist;
  if (!S.bobao) S.bobao = { n: 0, wins: 0, ret: false };
  if (!S.hist) S.hist = [];
  if (!S.ex) S.ex = [];
  return S;
};
const st = H.st;
H.hs = G => (G && G.heist) || NONE;
H.crook = G => G.record.length > 0 || H.hs(G).n > 0;
H.addHeat = d => { const S = st(); S.heat = B.clamp((S.heat || 0) + d); return S.heat; };
// nêmesis: Delegado Bobão (ou a sobrinha, depois que ele se aposenta)
H.nem = () => {
  const S = B.G && B.G.heist;
  return S && S.bobao && S.bobao.ret ? { n: 'Delegada Bobina', O: 'A', o: 'a', ele: 'ela' } : { n: 'Delegado Bobão', O: 'O', o: 'o', ele: 'ele' };
};
H.meet = () => { const S = st(); S.bobao.n++; };
const vezes = n => n === 1 ? '1 vez' : n + ' vezes';

// ---------- alvos (lista cresce com golpes bem-sucedidos) ----------
H.TARGETS = [
  { id: 'quermesse', icon: '⛪', n: 'Quermesse da igreja', need: 0, tier: 0, base: 0.62, arrest: 0.35, loot: [2000, 8000], eq: 300, yrs: [1, 2], church: true,
    d: 'O caixa do bingo da festa junina. Segurança: duas beatas e um cachorro.', what: 'do caixa do bingo (e uma prenda: um frango assado)', crime: 'furto na quermesse da igreja' },
  { id: 'padaria', icon: '🥖', n: 'Cofre da padaria', need: 0, tier: 1, base: 0.58, arrest: 0.4, loot: [6000, 25000], eq: 800, yrs: [1, 3],
    d: 'O cofre do Seu Joaquim, com o lucro de 30 anos de pão francês.', what: 'do cofre, além de uma dúzia de sonhos de creme', crime: 'roubo do cofre da padaria' },
  { id: 'joalheria', icon: '💍', n: 'Joalheria do shopping', need: 1, tier: 2, base: 0.5, arrest: 0.5, loot: [40000, 150000], eq: 4000, yrs: [2, 5],
    d: 'Vitrines cheias de brilho e um vigia que só assiste novela.', what: 'em joias, relógios e um anel de brinde', crime: 'assalto à joalheria do shopping' },
  { id: 'cassino', icon: '🛳️', n: 'Cassino flutuante', need: 1, tier: 3, base: 0.45, arrest: 0.55, loot: [100000, 400000], eq: 9000, yrs: [3, 6],
    d: 'Um navio-cassino clandestino ancorado na baía. Fichas, roletas e um capitão desconfiado.', what: 'em fichas e dinheiro vivo, e ainda deram tchau pro capitão', crime: 'golpe no cassino flutuante' },
  { id: 'momo', icon: '👑', n: 'Coroa do Rei Momo', need: 2, tier: 4, base: 0.42, arrest: 0.55, loot: [150000, 500000], eq: 12000, yrs: [3, 7],
    d: 'A coroa cravejada do Rei Momo, guardada no barracão da escola de samba.', what: 'vendendo a coroa para um colecionador excêntrico', crime: 'roubo da coroa do Rei Momo', mem: 'Roubou a coroa do Rei Momo' },
  { id: 'museu', icon: '🖼️', n: 'Museu da Bobolândia', need: 2, tier: 5, base: 0.38, arrest: 0.6, loot: [300000, 1000000], eq: 25000, yrs: [4, 9],
    d: 'A "Mona Bobo", o quadro mais famoso da Bobolândia. Ela sorri pra você.', what: 'vendendo a Mona Bobo para um colecionador misterioso (que pendurou o quadro no banheiro)', crime: 'roubo da Mona Bobo', mem: 'Roubou a Mona Bobo do museu' },
  { id: 'trem', icon: '🚂', n: 'Trem pagador', need: 3, tier: 6, base: 0.34, arrest: 0.62, loot: [500000, 1600000], eq: 40000, yrs: [5, 10],
    d: 'O trem que leva o salário de uma cidade inteira. Clássico dos clássicos.', what: 'em malotes de dinheiro, e o trem nem atrasou', crime: 'assalto ao trem pagador', mem: 'Assaltou o trem pagador' },
  { id: 'bcentral', icon: '🏛️', n: 'Banco Central da Bobônia', need: 4, tier: 7, base: 0.26, arrest: 0.7, loot: [1200000, 4000000], eq: 100000, yrs: [8, 15],
    d: 'O cofre do Banco Central da Bobônia. Dizem que é impossível. Dizem.', what: 'em barras de ouro (as de chocolate ficaram pra trás)', crime: 'assalto ao Banco Central da Bobônia', mem: 'Assaltou o Banco Central da Bobônia' },
  { id: 'bufunfa', icon: '🏰', n: 'Cofre do Dr. Bufunfa', need: 5, tier: 8, base: 0.22, arrest: 0.7, loot: [2500000, 7000000], eq: 160000, yrs: [8, 16],
    d: 'A mansão-fortaleza de um bilionário excêntrico que dorme abraçado ao cofre.', what: 'do cofre do Dr. Bufunfa, que acordou abraçado a um travesseiro', crime: 'roubo do cofre do Dr. Bufunfa', mem: 'Esvaziou o cofre do Dr. Bufunfa' }
];
const tgt = id => H.TARGETS.find(t => t.id === id);

// ---------- comparsas ----------
// defs: [defeito, o que acontece no golpe, efeito (+1 ajuda / -1 atrapalha)]
H.SPEC = {
  hacker: { n: ['Hacker', 'Hacker'], icon: '💻', nick: ['Bit', 'Wi-Fi', 'Pendrive', 'Ctrl+C'], defs: [
    ['usa a senha 1234 em tudo', '{n} tentou a senha 1234 no sistema de segurança. Funcionou.', 1],
    ['só hackeia com o modo escuro ligado', '{n} perdeu dez minutos procurando o modo escuro no sistema do alvo.', -1],
    ['posta tudo no Bobogram', '{n} postou um story "trabalhando 🤫" no meio do golpe.', -1],
    ['digita com dois dedos', '{n} catou milho no teclado enquanto o alarme tocava.', -1]] },
  motorista: { n: ['Motorista de fuga', 'Motorista de fuga'], icon: '🚗', nick: ['Ré', 'Turbo', 'Pneu', 'Embreagem'], defs: [
    ['só sabe dirigir de ré', '{n} fugiu de ré a 120 por hora. A polícia achou que vocês estavam chegando, não indo embora.', 1],
    ['para em todo sinal amarelo', '{n} parou no sinal amarelo no meio da fuga. E ainda deu seta.', -1],
    ['enjoa em curva', '{n} pediu pra parar o carro "só um minutinho" no meio da fuga.', -1]] },
  disfarce: { n: ['Mestre do disfarce', 'Mestra do disfarce'], icon: '🎭', nick: ['Camaleão', 'Mil Caras', 'Peruca'], defs: [
    ['sempre se disfarça de freira', '{n} apareceu vestid{o} de freira. De novo. Os seguranças pediram uma bênção e abriram a porta.', 1],
    ['esquece de tirar o bigode falso', '{n} esqueceu o bigode falso no rosto e foi reconhecid{o} pela vizinha.', -1],
    ['se disfarça de poste', '{n} se disfarçou de poste e um cachorro... bom, deixa pra lá.', -1],
    ['imita sotaque francês em tudo', '{n} disse "bonjour" pro segurança, que respondeu em francês fluente.', -1]] },
  arrombador: { n: ['Arrombador', 'Arrombadora'], icon: '🔓', nick: ['Chave', 'Gazua', 'Clique'], defs: [
    ['abre qualquer cofre, menos o cadeado da própria bicicleta', '{n} abriu o cofre em 30 segundos e passou 40 minutos brigando com o cadeado da bicicleta.', -1],
    ['assobia enquanto trabalha', '{n} assobiou o hino do time enquanto trabalhava. O vigia, torcedor do mesmo time, assobiou junto e não estranhou nada.', 1],
    ['tem alergia a poeira de cofre', '{n} espirrou catorze vezes dentro do cofre.', -1]] },
  escavador: { n: ['Escavador', 'Escavadora'], icon: '⛏️', nick: ['Tatu', 'Minhoca', 'Pá'], defs: [
    ['cava sempre na direção errada', '{n} cavou na direção errada e saiu num cofre vizinho, que estava aberto. Sorte de principiante.', 1],
    ['é claustrofóbic{o}', '{n} se recusou a entrar no duto e foi pela porta da frente.', -1],
    ['para pra almoçar a cada metro', '{n} parou pra comer uma marmita no meio da operação. Com farofa.', -1]] },
  distracao: { n: ['Especialista em distração', 'Especialista em distração'], icon: '🎆', nick: ['Faísca', 'Confete', 'Tagarela'], defs: [
    ['puxa conversa sobre signo com todo mundo', '{n} prendeu o segurança numa conversa de 40 minutos sobre ascendente em Panela de Pressão.', 1],
    ['solta rojão de festa junina na hora errada', '{n} soltou um rojão antes da hora. O bairro inteiro olhou.', -1],
    ['faz dancinha pra câmera sem parar', '{n} fez uma dancinha pra câmera de segurança. Viralizou.', -1]] },
  brutamontes: { n: ['Brutamontes', 'Brutamontes'], icon: '💪', nick: ['Armário', 'Geladeira', 'Bigorna'], defs: [
    ['chora em filme da Bobflix', '{n} viu a foto da família do vigia na mesa e começou a chorar alto.', -1],
    ['tem pavor de pombo', 'Um pombo entrou pela janela e {n} saiu correndo e gritando.', -1],
    ['pede desculpa pra tudo', '{n} pediu licença com tanta educação que o vigia ajudou a carregar as malas.', 1]] },
  cerebro: { n: ['Cérebro do plano', 'Cérebro do plano'], icon: '🧠', nick: ['Professor', 'Prancheta', 'Gênio'], defs: [
    ['faz planos com 47 etapas', 'O plano de 47 etapas de {n} previu até a hora do cafezinho do vigia.', 1],
    ['explica tudo com fantoches', '{n} explicou o plano com fantoches. Ninguém entendeu a parte do jacaré.', -1],
    ['esquece o próprio plano', '{n} esqueceu o plano no meio e começou a improvisar.', -1]] },
  olheiro: { n: ['Olheiro', 'Olheira'], icon: '👀', nick: ['Coruja', 'Binóculo', 'Radar'], defs: [
    ['dorme no posto', '{n} dormiu no posto e roncou no rádio.', -1],
    ['é míope e não usa óculos', '{n} gritou "sujou!" para um cabide.', -1],
    ['avisa tudo pelo grupo da família', '{n} mandou "deu bom 👍" no grupo da família por engano. A tia respondeu com uma figurinha de bom-dia.', -1]] },
  golpista: { n: ['Vigarista de lábia', 'Vigarista de lábia'], icon: '🎩', nick: ['Lábia', 'Conversa', 'Papo-Reto'], defs: [
    ['conta a mesma história toda vez', '{n} contou a história do primo do interior pro gerente, que se emocionou e entregou as chaves.', 1],
    ['confessa tudo quando fica nervos{o}', '{n} ficou nervos{o} e quase confessou tudo pro garçom.', -1],
    ['vende rifa até pros seguranças', '{n} vendeu rifa pra todos os seguranças. Eles ficaram tão distraídos conferindo os números que nem viram vocês passar.', 1]] }
};
const fill = (s, c) => s.replace(/\{n\}/g, c.first).replace(/\{o\}/g, c.g === 'f' ? 'a' : 'o');
const specOf = c => H.SPEC[c.spec] || H.SPEC.hacker;
const specName = c => specOf(c).n[c.g === 'f' ? 1 : 0];
const defOf = c => specOf(c).defs[c.d] || specOf(c).defs[0];
const cname = c => `${c.first} "${c.nick}"`;
const stars = v => '★'.repeat(B.clamp(Math.round(v / 20), 1, 5)) + '☆'.repeat(5 - B.clamp(Math.round(v / 20), 1, 5));
const loyalTxt = v => v >= 75 ? '💎 total' : v >= 50 ? '🤝 razoável' : '🐍 duvidosa';
H.genCrew = (n = 6) => B.shuffle(Object.keys(H.SPEC)).slice(0, n).map(sp => {
  const g = B.chance(0.5) ? 'm' : 'f', S = H.SPEC[sp], skill = B.rand(35, 95);
  return { first: B.firstName(g, B.G.country), nick: B.pick(S.nick), g, spec: sp, d: B.rand(0, S.defs.length - 1), skill, loyal: B.rand(25, 95), cut: Math.round(6 + skill / 10 + B.rand(0, 4)) };
});

// ---------- planos ----------
H.HOWS = [
  { id: 'silencio', icon: '🤫', n: 'Na ponta dos pés', d: 'De madrugada, com luvas, lanterna e meias por cima do sapato.', p: 0, mult: 1, heat: 8, eq: 1.2, games: ['alarme', 'cofre'], syn: ['hacker', 'arrombador', 'olheiro'] },
  { id: 'disfarce', icon: '🎭', n: 'Disfarce', d: 'Entrar pela porta da frente fingindo ser outra pessoa. O que poderia dar errado?', p: 0.04, mult: 0.85, heat: 12, eq: 0.7, games: ['pose'], syn: ['disfarce', 'golpista', 'distracao'] },
  { id: 'tunel', icon: '🕳️', n: 'Túnel', d: 'Meses cavando por baixo, fingindo ter uma loja de bolos ao lado.', p: 0.02, mult: 1.15, heat: 10, eq: 1.5, games: ['tunel', 'cofre'], syn: ['escavador', 'cerebro', 'brutamontes'] },
  { id: 'caos', icon: '💥', n: 'Caos total', d: 'Confete, fanfarra, rojão e gritaria. Ninguém vai entender nada.', p: -0.06, mult: 1.4, heat: 25, eq: 1, games: ['briga', 'fuga'], syn: ['distracao', 'brutamontes', 'motorista'] }
];
const how = id => H.HOWS.find(h => h.id === id);
const lvl3 = (r, a, b, c) => r >= 2 ? a : r >= 1 ? b : c;
H.GAMES = {
  alarme: { n: 'desarmar o alarme', run: async () => {
    const r = +(await B.mini.simon({ title: '🔐 Desarmar o alarme', sub: 'Repita a sequência do painel de segurança', rounds: 5 })) || 0;
    return { p: (r - 2.5) * 0.05, t: r >= 5 ? 'O alarme foi desarmado sem um bipe.' : r >= 3 ? 'O alarme deu um bipinho, mas ninguém ouviu.' : 'O alarme disparou um "uóóóó" constrangedor.' };
  } },
  cofre: { n: 'abrir o cofre', run: async T => {
    const r = +(await B.mini.timing({ title: '🔓 Abrir o cofre', sub: 'Pare o ponteiro na zona verde', speed: 1 + T.tier * 0.08 })) || 0;
    return { p: lvl3(r, 0.12, 0.03, -0.15), t: lvl3(r, 'O cofre abriu com um clique de novela.', 'O cofre abriu depois de umas boas sacudidas.', 'A maçaneta do cofre quebrou na sua mão.') };
  } },
  pose: { n: 'manter a cara de paisagem', run: async () => {
    const r = +(await B.mini.timing({ title: '🎭 Cara de paisagem', sub: 'Pare na zona verde para passar pela portaria sem levantar suspeita', speed: 1.2 })) || 0;
    return { p: lvl3(r, 0.14, 0.04, -0.16), t: lvl3(r, 'Ninguém desconfiou do disfarce. Nem sua mãe te reconheceria.', 'O porteiro te olhou torto, mas deixou passar.', 'Seu bigode falso caiu bem na frente do porteiro.') };
  } },
  tunel: { n: 'atravessar o túnel', run: async () => {
    const ok = !!(await B.mini.maze({ title: '🕳️ O túnel', sub: 'Chegue ao cofre 🚪 sem esbarrar nos vigias 👮' }));
    return { p: ok ? 0.12 : -0.15, t: ok ? 'O túnel saiu bem embaixo do cofre. Engenharia de primeira.' : 'O túnel desabou e vocês brotaram no meio da praça, cobertos de terra.' };
  } },
  briga: { n: 'encarar o segurança', run: async T => {
    const ok = !!(await B.mini.fight({ name: B.pick(['Segurança Valdomiro', 'Vigia Cleiton', 'Seu Juvenal do Portão', 'Seu Nestor da Ronda']), power: 40 + T.tier * 5 }));
    return { p: ok ? 0.1 : -0.18, t: ok ? 'O segurança caiu sentado de susto e ficou lá, contando estrelinhas.' : 'O segurança te imobilizou com um abraço de urso e chamou reforço.' };
  } },
  fuga: { n: 'a fuga', run: async () => {
    if (typeof B.mini.race === 'function') {
      const r = +(await B.mini.race({ title: '🚐 A fuga', sub: 'Desvie das viaturas, dos cones e do carrinho de pipoca!', car: '🚐', dur: 18000 })) || 0;
      return { p: lvl3(r, 0.12, 0.03, -0.15), t: lvl3(r, 'A fuga foi de cinema: nenhum arranhão, e a polícia ficou rodando numa rotatória.', 'A van chegou toda amassada, mas chegou. A polícia ficou pra trás.', 'A van de fuga foi parar num pasto. Uma vaca assistiu a tudo.') };
    }
    const ok = !!(await B.mini.maze({ title: '🏃 A fuga', sub: 'Chegue à saída 🚪 sem encostar nos guardas 👮' }));
    return { p: ok ? 0.1 : -0.15, t: ok ? 'Vocês saíram pelos fundos enquanto a polícia cercava a frente.' : 'Vocês correram em círculos pelo estacionamento por vinte minutos.' };
  } }
};

// ---------- fama no submundo ----------
H.legendInfo = v => v >= 70 ? { t: 'Lenda do crime', i: '👑' } : v >= 45 ? { t: B.g('Mestre do golpe', 'Mestra do golpe'), i: '🎩' } : v >= 25 ? { t: 'Profissional do crime', i: '💼' } : v >= 10 ? { t: 'Aprendiz do crime', i: '🎒' } : { t: B.g('Ladrão de galinha', 'Ladra de galinha'), i: '🐔' };
const heatTxt = v => v >= 75 ? 'Tem seu retrato na parede, cheio de alfinetes' : v >= 50 ? 'Está na sua cola' : v >= 25 ? 'Desconfia de você' : v > 0 ? 'Ouviu falar de você' : 'Nem lembra que você existe';
const ALIAS = () => B.pick([B.g('O Fantasma', 'A Fantasma'), 'Mão de Seda', B.g('O Gato', 'A Gata'), B.g('O Professor', 'A Professora'), 'Sombra da Bobolândia', B.g('O Raposo', 'A Raposa'), 'Luva de Pelica']);
const RES = { ok: { icon: '💰', t: 'deu certo' }, traido: { icon: '🐍', t: 'traição de comparsa' }, fuga: { icon: '🏃', t: 'fiasco, mas deu pra fugir' }, preso: { icon: '🚓', t: 'pego pela polícia' } };
const resTxt = r => r === 'traido' ? `traíd${B.o()} por um comparsa` : r === 'preso' ? `peg${B.o()} pela polícia` : (RES[r] || RES.fuga).t;

// ---------- cálculos ----------
const curPlan = () => { const S = B.G && B.G.heist; return S && S.plan ? S.plan : null; };
const crewOf = P => P.crew.map(i => P.pool[i]).filter(Boolean);
const equipCost = (T, h) => B.price(T.eq * h.eq);
H.chance = (T, h, crew) => {
  const S = st(), G = B.G;
  let p = T.base + h.p;
  crew.forEach(c => { p += c.skill / 100 * (h.syn.includes(c.spec) ? 0.13 : 0.05); });
  if (B.trait('malandro')) p += 0.04; if (B.trait('sortudo')) p += 0.04; if (B.trait('genio')) p += 0.03; if (B.trait('azarado')) p -= 0.06;
  if (G.mafia) p += 0.04;
  if (G.flags.wanted) p -= 0.08;
  p += Math.min(0.1, (S.legend || 0) / 1000) - (S.heat || 0) / 400 + (S.tip || 0);
  return B.clamp(p, 0.05, 0.9);
};
const pct = p => Math.round(p * 100);

H.newPlan = () => { const S = st(); S.plan = { tgt: null, how: null, crew: [], pool: H.genCrew(6), step: 1 }; return S.plan; };
H.goHome = () => { UI().open(K().view); UI().push(H.view); };

// ---------- prisão / julgamento (coerente com crime.js) ----------
H.bust = o => {
  const G = B.G, S = st(), N = H.nem();
  S.bobao.n++;
  const yrs = B.rand(o.yrs[0], o.yrs[1]);
  const c1 = B.price(25000), c2 = B.price(200000);
  const ch = [{ t: 'Defensor público (grátis)', sub: '30% de absolvição', fx: () => H.trial(o.crime, yrs, 0.3, 0) }];
  if (B.cash() >= c1) ch.push({ t: 'Advogado particular', sub: `${B.fmt(c1)} · 55%`, fx: () => H.trial(o.crime, yrs, 0.55, c1) });
  if (B.cash() >= c2) ch.push({ t: 'Advogado estrela', sub: `${B.fmt(c2)} · 82%`, fx: () => H.trial(o.crime, yrs, 0.82, c2) });
  ch.push({ t: 'Fugir pela janela do banheiro', sub: 'Tudo ou nada', fx: () => {
    if (B.chance(0.22 + (B.trait('atleta') ? 0.15 : 0))) { G.flags.wanted = true; H.addHeat(25); return { t: `Você se espremeu pela janelinha do banheiro e sumiu! ${N.O} ${N.n} ficou segurando um sapato seu. Agora você é procurad${B.o()}.`, c: 'good' }; }
    K().imprison(yrs + 3, o.crime + ' e tentativa de fuga'); S.heat = 0; S.bobao.wins = (S.bobao.wins || 0) + 1;
    return { t: `Você ficou entalad${B.o()} na janelinha do banheiro. Os bombeiros precisaram de sabão. Mais 3 anos de pena.`, c: 'bad' };
  } });
  B.popup({ icon: '🚓', title: `${N.O} ${N.n} te pegou!`, text: `${o.text} Pena prevista: até ${B.anos(o.yrs[1])}.`, choices: ch });
};
H.trial = (crime, yrs, p, cost) => {
  const S = st(), N = H.nem();
  if (cost) B.money(-cost);
  if (B.trait('sortudo')) p += 0.08;
  if (B.G.record.length > 1) p -= 0.15;
  if (B.chance(p)) { B.stat('hap', 10); H.addHeat(10); return { t: `O juiz bateu o martelo: INOCENTE, por falta de provas! ${N.O} ${N.n} quebrou o lápis de raiva. ⚖️`, c: 'good' }; }
  K().imprison(yrs, crime); S.heat = 0; S.bobao.wins = (S.bobao.wins || 0) + 1;
  return { t: `Culpad${B.o()}! ${N.O} ${N.n} comemorou com um pudim na porta do fórum.`, c: 'bad' };
};

// ---------- execução ----------
H.execute = async () => {
  const G = B.G, S = st(), P = S.plan;
  if (!P || G.prison || G.dead) return null;
  const T = tgt(P.tgt), h = how(P.how), crew = crewOf(P);
  if (!T || !h || crew.length < 2) return { t: 'O plano está incompleto.', icon: '📋' };
  if (B.used('cr_heist')) return { t: 'Você já deu um golpe este ano. Até bandido tira férias.', icon: '🏖️' };
  const eq = equipCost(T, h);
  if (B.cash() < eq) return { t: `Falta dinheiro para o equipamento (${B.fmt(eq)}).`, icon: '💸' };
  B.limit('cr_heist', 1);
  B.money(-eq);
  const N = H.nem();
  let p = H.chance(T, h, crew), gBad = 0;
  const lines = [];
  if (S.reformed) { S.reformed = false; H.addHeat(25); lines.push(`${N.O} ${N.n} soube que ${B.g('seu consultor favorito', 'sua consultora favorita')} voltou ao crime e levou pro lado pessoal.`); }
  for (const gk of h.games) {
    const r = await H.GAMES[gk].run(T);
    if (!B.G || B.G !== G || G.dead || G.prison) return null;
    p += r.p; lines.push(r.t); if (r.p < 0) gBad++;
  }
  const trig = B.shuffle(crew.filter(() => B.chance(0.35))).slice(0, 2);
  trig.forEach(c => { const d = defOf(c); lines.push(fill(d[1], c)); p += d[2] * 0.07; });
  let traitor = null;
  for (const c of B.shuffle(crew)) if (!traitor && B.chance((100 - c.loyal) / 100 * 0.22)) traitor = c;
  B.stat('karma', -(6 + T.tier * 2) - (T.church ? 5 : 0));
  B.incFlag('crimes');
  S.n++; S.tip = 0;
  S.ex = S.ex.concat(crew.filter(c => c !== traitor).map(c => ({ first: c.first, nick: c.nick, g: c.g, spec: c.spec }))).slice(-8);
  const ok = B.chance(B.clamp(p, 0.05, 0.92));
  const hist = r => S.hist.push({ age: G.me.age, year: G.year, tn: T.n, res: r, loot: r === 'ok' || r === 'traido' ? Math.round(net) : 0 });
  let net = 0, out;
  if (ok) {
    const loot = Math.round(B.price(B.rand(T.loot[0], T.loot[1])) * h.mult * B.randf(0.9, 1.1));
    const cut = crew.reduce((s, c) => s + c.cut, 0) / 100;
    net = Math.round(loot * (1 - cut));
    let txt;
    if (traitor && B.chance(0.65)) {
      net = Math.round(net * 0.2);
      S.traitor = { first: traitor.first, nick: traitor.nick, g: traitor.g, v: Math.round(loot * (1 - cut) - net) };
      txt = `O golpe deu certo: ${B.fmt(loot)} ${T.what}... até a hora de dividir. ${cname(traitor)} sumiu com as malas e deixou um bilhete: "Nada pessoal. Beijos." Sobraram só ${B.fmt(net)} pra você.`;
      hist('traido');
      S.legend = B.clamp(S.legend + 2 + T.tier);
    } else {
      txt = `${gBad ? 'Contra todas as probabilidades: ' : ''}GOLPE PERFEITO! Vocês levaram ${B.fmt(loot)} ${T.what}. Descontada a parte dos comparsas, ${B.fmt(net)} ficaram com você.`;
      if (traitor) { H.addHeat(20); txt += ` Mas ${cname(traitor)} andou falando demais num boteco, e ${N.o} ${N.n} ouviu tudo.`; }
      hist('ok');
      const before = S.legend;
      S.legend = B.clamp(S.legend + 3 + T.tier * 3);
      if (!S.alias) { S.alias = ALIAS(); txt += ` A imprensa já te chama de "${S.alias}".`; }
      if (before < 70 && S.legend >= 70) { B.memory('Virou lenda do crime', '👑'); B.setFlag('cr_lenda'); B.fame(4); txt += ' Agora você é oficialmente uma LENDA DO CRIME.'; }
    }
    S.ok++; S.loot += net;
    B.money(net);
    G.flags.crimeLoot = (G.flags.crimeLoot || 0) + net;
    H.addHeat(h.heat + T.tier * 4);
    B.stat('hap', B.rand(6, 14));
    if (T.tier >= 5) B.fame(B.rand(1, 3));
    if (T.id === 'bcentral') B.setFlag('bankRobber');
    if (T.mem) B.memory(T.mem, T.icon); else if (S.ok === 1) B.memory('Primeiro grande golpe', '💼');
    out = { t: [...lines, txt].join(' '), icon: T.icon, c: 'good', confetti: T.tier >= 4 && net > 0, title: 'O Grande Golpe' };
  } else {
    let ap = T.arrest + (S.heat || 0) / 300;
    const drv = crew.find(c => c.spec === 'motorista');
    if (drv) ap -= 0.08 + drv.skill / 1000;
    if (B.trait('atleta')) ap -= 0.05; if (B.trait('sortudo')) ap -= 0.05; if (B.trait('azarado')) ap += 0.08;
    if (G.mafia) ap -= 0.05;
    let tl = '';
    if (traitor) { ap += 0.3; tl = ` Pior: ${cname(traitor)} tinha te dedurado.`; S.traitor = { first: traitor.first, nick: traitor.nick, g: traitor.g, v: 0 }; }
    const fail = !gBad ? 'Tudo ia bem... até que não ia mais. Um detalhe bobo pôs tudo a perder.' : B.pick(['Deu tudo errado.', 'O plano desandou.', 'Foi um fiasco digno de filme de comédia.']);
    const story = [...lines, fail].join(' ') + tl;
    if (B.chance(B.clamp(ap, 0.1, 0.95))) {
      hist('preso');
      H.bust({ crime: T.crime, yrs: T.yrs, text: `${story} ${N.O} ${N.n} já esperava do lado de fora, com algemas e um sorriso.` });
      out = null;
    } else {
      hist('fuga');
      H.addHeat(12);
      B.stat('hap', -B.rand(3, 8));
      out = { t: `${story} Vocês fugiram de mãos abanando, e o equipamento ficou pra trás.`, icon: '🏃', c: 'bad', title: 'O Grande Golpe' };
    }
  }
  S.plan = null;
  if (S.hist.length > 30) S.hist.splice(0, S.hist.length - 30);
  H.goHome();
  return out;
};

// ---------- telas ----------
const gone = () => ({ title: 'O Grande Golpe', items: [{ empty: 'Esse plano foi pro lixo.' }, { icon: '📌', t: 'Voltar ao quadro de cortiça', go: true, fn: H.goHome }] });
const step = P => !P.tgt ? H.viewTarget : P.crew.length < 2 || P.step < 3 ? H.viewCrew : !P.how ? H.viewPlan : H.viewReview;
H.view = () => {
  const G = B.G, S = st(), P = curPlan(), N = H.nem(), L = H.legendInfo(S.legend);
  const items = [{ note: '📌 Todo grande golpe começa com um quadro de cortiça, fotos e barbante vermelho. Escolha o alvo, monte a equipe e decida o plano. Um golpe por ano.' }];
  items.push({ icon: L.i, t: L.t + (S.alias ? ` · "${S.alias}"` : ''), s: S.n ? `${S.ok} de ${S.n} golpes deram certo · ${B.fmt(S.loot)} no bolso` : 'Nenhum golpe no currículo... ainda', meter: { v: S.legend, c: '#7b5cff' } });
  if (S.heat > 0 || S.bobao.n) items.push({ icon: '🚨', t: N.n, s: heatText(S, N), meter: { v: S.heat, c: '#ff5a4e' } });
  if (S.reformed) items.push({ note: `☕ Você é ${B.g('consultor', 'consultora')} da polícia. Dar um golpe agora seria trair a confiança d${N.o} ${N.n}.` });
  items.push({ h: 'O plano' });
  if (B.used('cr_heist')) items.push({ icon: '⏳', t: 'O golpe deste ano já foi', s: 'Até bandido tira férias. Volte no ano que vem.', dis: true });
  else if (P) {
    const T = P.tgt && tgt(P.tgt);
    items.push({ icon: '📋', t: 'Continuar o plano', s: T ? `Alvo: ${T.n} · ${P.crew.length} comparsa${P.crew.length === 1 ? '' : 's'}` : 'Falta escolher o alvo', go: true, hot: true, fn: () => UI().push(step(P)) });
    items.push({ icon: '🗑️', t: 'Rasgar o plano', s: 'Começar do zero', fn: () => { S.plan = null; UI().refresh(); } });
  } else items.push({ icon: '📌', t: 'Montar um novo plano', s: 'Alvo, comparsas e estratégia · os comparsas só esperam até o fim do ano', go: true, hot: true, fn: () => { H.newPlan(); UI().push(H.viewTarget); } });
  if (S.hist.length) {
    items.push({ h: 'Golpes anteriores' });
    S.hist.slice(-5).reverse().forEach(x => items.push({ icon: (RES[x.res] || RES.fuga).icon, t: x.tn, s: `Aos ${x.age} anos · ${resTxt(x.res)}`, r: x.loot ? B.fmt(x.loot) : '' }));
  }
  return { title: 'O Grande Golpe', items };
};
const heatText = (S, N) => heatTxt(S.heat) + (S.bobao.wins ? ` · já te prendeu ${vezes(S.bobao.wins)}` : '');
H.viewTarget = () => {
  const S = st(), P = curPlan(); if (!P) return gone();
  const items = [{ note: 'Etapa 1/4 · Escolha o alvo. Alvos maiores aparecem conforme seus golpes dão certo.' }];
  let teaser = false;
  H.TARGETS.forEach(T => {
    const ok = S.ok >= T.need;
    if (!ok) { if (teaser) return; teaser = true; items.push({ icon: '🔒', t: '???', s: `Aparece depois de ${T.need} golpe${T.need > 1 ? 's' : ''} bem-sucedido${T.need > 1 ? 's' : ''}`, dis: true }); return; }
    items.push({ icon: T.icon, t: T.n, s: `${T.d} · pena até ${B.anos(T.yrs[1])}`, r: 'até ' + B.fmt(B.price(T.loot[1])), hot: P.tgt === T.id, fn: () => { P.tgt = T.id; P.step = Math.max(P.step, 2); UI().push(H.viewCrew); } });
  });
  return { title: 'Escolha o alvo', items };
};
H.toggle = i => {
  const P = curPlan(); if (!P) return;
  const k = P.crew.indexOf(i);
  if (k >= 0) P.crew.splice(k, 1);
  else if (P.crew.length >= 3) { UI().toast('No máximo 3 comparsas. Mais que isso vira excursão.', '🙅'); return; }
  else P.crew.push(i);
  UI().refresh();
};
H.viewCrew = () => {
  const P = curPlan(); if (!P || !P.tgt) return gone();
  const items = [{ note: 'Etapa 2/4 · Escolha <b>2 ou 3</b> comparsas. Cada um leva uma parte do bolo, e nenhum é perfeito.' }];
  P.pool.forEach((c, i) => {
    const on = P.crew.includes(i);
    items.push({ icon: specOf(c).icon, t: cname(c), s: `${specName(c)} · ${fill(defOf(c)[0], c)} · talento ${stars(c.skill)} · lealdade ${loyalTxt(c.loyal)} · cobra ${c.cut}%`, r: on ? '✅' : '', hot: on, fn: () => H.toggle(i) });
  });
  const crew = crewOf(P), n = crew.length;
  items.push({ icon: '➡️', t: n >= 2 ? 'Fechar a equipe' : `Escolha mais ${2 - n}`, s: n ? `Equipe: ${crew.map(c => c.first).join(', ')} · ${crew.reduce((s, c) => s + c.cut, 0)}% do bolo` : 'Ninguém na equipe ainda', go: n >= 2, dis: n < 2, fn: n >= 2 ? () => { P.step = Math.max(P.step, 3); UI().push(H.viewPlan); } : null });
  return { title: 'Recrutar comparsas', items };
};
H.viewPlan = () => {
  const P = curPlan(); if (!P || !P.tgt || P.crew.length < 2) return gone();
  const T = tgt(P.tgt), crew = crewOf(P);
  const items = [{ note: 'Etapa 3/4 · Como vai ser? Comparsas que combinam com o plano rendem muito mais.' }];
  H.HOWS.forEach(h => {
    const syn = crew.filter(c => h.syn.includes(c.spec)).length;
    items.push({ icon: h.icon, t: h.n, s: `${h.d} · combina com ${h.syn.map(s => H.SPEC[s].n[0]).join(', ')}${syn ? ` (${syn} na equipe!)` : ''} · equipamento ${B.fmt(equipCost(T, h))}`, r: `~${pct(H.chance(T, h, crew))}%`, hot: P.how === h.id, fn: () => { P.how = h.id; P.step = 4; UI().push(H.viewReview); } });
  });
  return { title: 'Escolher o plano', items };
};
H.viewReview = () => {
  const P = curPlan(); if (!P || !P.tgt || !P.how || P.crew.length < 2) return gone();
  const S = st(), T = tgt(P.tgt), h = how(P.how), crew = crewOf(P);
  const eq = equipCost(T, h), used = B.used('cr_heist') > 0, can = B.cash() >= eq;
  const items = [{ note: 'Etapa 4/4 · Confira o plano. Depois de executar, não tem volta.' }, { h: 'O alvo' },
    { icon: T.icon, t: T.n, s: `Rende de ${B.fmt(B.price(T.loot[0]))} a ${B.fmt(B.price(T.loot[1]))}, antes da parte dos comparsas` },
    { h: 'A equipe', r: crew.reduce((s, c) => s + c.cut, 0) + '% do bolo' },
    ...crew.map(c => ({ icon: specOf(c).icon, t: cname(c), s: `${specName(c)} · ${fill(defOf(c)[0], c)}` })),
    { h: 'O plano' },
    { icon: h.icon, t: h.n, s: 'Minijogos: ' + h.games.map(g => H.GAMES[g].n).join(' + ') },
    { note: `Chance estimada: <b>~${pct(H.chance(T, h, crew))}%</b> (os minijogos podem mudar tudo) · Equipamento: <b>${B.esc(B.fmt(eq))}</b> · Se der ruim: até <b>${B.esc(B.anos(T.yrs[1]))}</b> de cadeia.${S.heat >= 50 ? ` 🚨 ${B.esc(H.nem().n)} está de olho em você.` : ''}` },
    { icon: '🚨', t: 'EXECUTAR O GOLPE!', s: used ? 'Já teve golpe este ano' : !can ? `Falta dinheiro para o equipamento (${B.fmt(eq)})` : 'Respire fundo...', hot: !used && can, dis: used || !can, fn: used || !can ? null : () => UI().act(H.execute) },
    { icon: '🗑️', t: 'Desistir do plano', s: 'Os comparsas vão embora resmungando', fn: () => { S.plan = null; H.goHome(); } }
  ];
  return { title: 'Revisar o plano', items };
};

// ---------- menu ----------
B.addMenu('crime', { id: 'cr_heist', order: 10, min: 18, top: true,
  item: G => {
    const S = H.hs(G), P = S.plan;
    const s = B.used('cr_heist') ? 'O golpe deste ano já foi' : P && P.tgt ? `Plano em andamento: ${(tgt(P.tgt) || {}).n || 'alvo secreto'}` : S.n ? `${H.legendInfo(S.legend).t} · ${S.ok} golpe${S.ok === 1 ? '' : 's'} na conta` : 'Alvo, comparsas trapalhões e um plano mirabolante';
    return [{ h: 'O Grande Golpe' }, { icon: '💼', t: 'Planejar um grande golpe', s, go: true, fn: () => UI().push(H.view) }];
  } });

// ---------- ciclo anual ----------
B.on('year', G => {
  const S = G.heist; if (!S) return;
  S.plan = null;
  S.heat = Math.max(0, (S.heat || 0) - (G.prison ? 15 : 7));
  if (!G.prison) S.spoon = 0;
}, 81);
B.on('newLife', (G, legacy, old) => {
  if (legacy && old && old.heist && old.heist.ok > 0) G.flags.cr_heir = { n: old.me.first, g: old.me.g, legend: old.heist.legend || 0, alias: old.heist.alias || '' };
});
B.DEATH.push({ id: 'cr_heist', order: 62, html: G => {
  const S = G.heist; if (!S || !S.n) return '';
  const L = H.legendInfo(S.legend), N = H.nem();
  const bo = S.bobao && S.bobao.n ? ` ${N.O} ${B.esc(N.n)} ${S.bobao.wins ? 'te prendeu ' + vezes(S.bobao.wins) : 'nunca conseguiu te prender'}.` : '';
  return `<div class="cr-death"><b>${L.i} Ficha do crime</b><br>${B.esc(L.t)}${S.alias ? ` · "${B.esc(S.alias)}"` : ''}: ${S.ok} de ${S.n} golpes deram certo, ${B.esc(B.fmt(S.loot))} no total.${bo}</div>`;
} });
})();

/* ================= eventos crime 2.0 (cr_) ================= */
(function () {
const B = window.B;
const H = B.sys.heist;
const hs = H.hs, crook = H.crook, N = () => H.nem();
const heat = G => hs(G).heat || 0;
const met = G => !!(hs(G).bobao && hs(G).bobao.n);
const free = G => !G.prison;
const cg = (p, m, f) => p && p.g === 'f' ? f : m;
const P = () => B.G.prison || { left: 0, total: 0, respect: 0, served: 0 };
const resp = d => { const p = B.G.prison; if (p) p.respect = B.clamp((p.respect || 0) + d); };
const addYears = n => { const p = B.G.prison; if (p) { p.left += n; p.total += n; } };
const good = d => { B.G.flags.goodBehavior = (B.G.flags.goodBehavior || 0) + d; };
// menor (ou quem cumpre medida no Centro Socioeducativo): unidade, ala e internos em vez de presídio, pavilhão e detentos
const juv = () => B.age() < 18 || /Socioeducativo/.test((B.G.prison && B.G.prison.name) || '');

// ----- para quem tem ficha / histórico de golpes -----
B.ev({ id: 'cr_detetive_cola', min: 18, max: 90, p: 0.07, once: false, cond: G => free(G) && crook(G) && (heat(G) >= 15 || G.record.length > 0),
  setup: () => ({ d: B.pick(['um vendedor de pipoca', 'uma estátua viva', 'um entregador de pizza', 'um arbusto ambulante', 'uma vovó do tricô']) }),
  icon: '🕵️', dx: 'O detetive na sua cola', title: 'Na sua cola',
  text: (G, c) => `Faz uma semana que ${c.d} te segue por todo lado. O disfarce é ótimo, mas o bigode é falso e tem uma antena saindo do chapéu. É ${N().o} ${N().n}, ${N().o === 'a' ? 'a policial mais teimosa' : 'o policial mais teimoso'} da Bobolândia.`,
  choices: [
    { t: 'Despistar no shopping', fx: () => { H.meet(); if (B.chance(0.55 + (B.trait('atleta') ? 0.15 : 0))) { H.addHeat(-15); return { t: 'Você entrou no provador, trocou de casaco três vezes e saiu pela loja de colchões. Despistad' + B.o() + '!', c: 'good' }; } H.addHeat(5); return { t: `Você se perdeu no shopping. ${N().O} ${N().n} te achou na praça de alimentação e ainda pagou seu pastel.`, c: 'bad' }; } },
    { t: 'Comprar algo e puxar papo', fx: () => { H.meet(); B.stat('hap', 3); return `Vocês conversaram sobre futebol por uma hora. ${N().O === 'A' ? 'Ela' : 'Ele'} é gente boa. Ainda vai te prender, mas é gente boa.`; } },
    { t: 'Levar uma vida exemplar por um mês', fx: () => { H.meet(); B.stat('karma', 2); H.addHeat(-8); return `Você foi à missa, à feira e à academia todo dia. ${N().O} ${N().n} quase morreu de tédio e foi embora.`; } }
  ] });

B.ev({ id: 'cr_comparsa_volta', min: 20, max: 90, p: 0.05, once: false, cond: G => free(G) && crook(G),
  setup: G => { const ex = hs(G).ex && hs(G).ex.length ? B.pick(hs(G).ex) : null; const g = ex ? ex.g : B.pick(['m', 'f']); return { p: ex || { first: B.firstName(g, G.country), nick: B.pick(['Bigode', 'Tampinha', 'Ligeirinho', 'Cabeção']), g }, k: B.rand(0, 2), v: B.price(B.rand(2, 8) * 1000) }; },
  icon: '🧳', dx: 'O comparsa voltou', title: 'Um velho conhecido',
  text: (G, c) => `${c.p.first} "${c.p.nick}", ${cg(c.p, 'seu antigo comparsa', 'sua antiga comparsa')}, apareceu na sua porta com uma mala e um sorriso amarelo: "${['Tô precisando de uma grana emprestada. Te pago no próximo golpe, palavra!', 'Tenho um plano infalível. Só falta você.', 'Virei coach! Quer comprar meu curso Do Crime ao Milhão?'][c.k]}"`,
  choices: [
    { t: (G, c) => `Emprestar ${B.fmt(c.v)}`, cond: (G, c) => c.k === 0 && G.money >= c.v, fx: (G, c) => { B.money(-c.v); if (B.chance(0.3)) { B.money(c.v * 2); return { t: `Milagre: ${c.p.first} voltou um mês depois e te pagou o dobro. "Juros de amizade."`, c: 'good' }; } return { t: `${c.p.first} sumiu com o dinheiro. Às vezes manda um áudio de 8 minutos dizendo que "tá quase".`, c: 'bad' }; } },
    { t: 'Ouvir o plano', cond: (G, c) => c.k === 1, fx: (G, c) => { if (B.chance(0.5)) { H.st().tip = 0.08; return { t: 'O plano envolvia um pato, uma escada e um caminhão de melancia. Mas tinha UMA ideia boa, que você anotou. (+chance no próximo golpe)', c: 'good' }; } return `O plano envolvia um pato, uma escada e um caminhão de melancia. Você agradeceu e ${c.p.first} foi embora ofendid${c.p.g === 'f' ? 'a' : 'o'}.`; } },
    { t: 'Comprar o curso', cond: (G, c) => c.k === 2 && G.money >= B.price(497), fx: () => { B.money(-B.price(497)); B.stat('hap', -2); return 'O curso tinha três aulas: "Acredite", "Acredite mais" e "Compre o módulo 2".'; } },
    { t: 'Relembrar os velhos tempos', fx: () => { B.stat('hap', 5); H.addHeat(3); return 'Vocês passaram a tarde rindo das trapalhadas antigas. A vizinha ouviu umas partes e anotou num caderninho.'; } },
    { t: 'Fechar a porta', fx: (G, c) => `Você fechou a porta. ${c.p.first} ficou cantando pagode na calçada até as 2h da manhã.` }
  ] });

B.ev({ id: 'cr_reconhecido', min: 18, max: 95, p: 0.05, cond: G => free(G) && (G.record.length > 0 || hs(G).legend >= 10),
  icon: '👵', dx: 'Reconheceram você na rua', title: 'Eu conheço você!',
  text: () => `Na fila do pão, uma senhora apertou os olhos, apontou e gritou: "EU CONHEÇO VOCÊ! Você é ${B.g('aquele', 'aquela')} do jornal!" A fila se virou, com o pão na mão.`,
  choices: [
    { t: () => `Dizer que é ${B.g('seu gêmeo', 'sua gêmea')} do mal`, fx: () => { if (B.chance(0.6)) return `Ela acreditou e ainda deu um conselho: "Não fica igual ${B.g('a ele', 'a ela')}, hein?"`; H.addHeat(5); return { t: 'Ela não acreditou e tirou uma selfie com você "pra mostrar pras amigas".', c: 'bad' }; } },
    { t: 'Dar um autógrafo', fx: () => { B.fame(2); H.addHeat(6); B.stat('hap', 4); return { t: 'Você autografou o pacote de pão dela. Agora ela conta pra todo mundo que é sua fã número um.', c: 'good' }; } },
    { t: 'Sair correndo sem o pão', fx: () => { B.stat('hap', -3); return 'Você fugiu sem o pão. No dia seguinte, o padeiro tinha guardado o seu, com um bilhete: "Sem julgamentos."'; } }
  ] });

B.ev({ id: 'cr_documentario', min: 20, max: 95, p: 0.06, cond: G => free(G) && (hs(G).ok >= 2 || G.flags.bankRobber || G.flags.escaped),
  icon: '🎬', title: 'Bobflix quer sua história',
  text: () => `A Bobflix anunciou um documentário em seis episódios: "O Golpe do Século". É sobre você. O trailer tem trilha dramática, imagens de drone e ${N().o} ${N().n} olhando a chuva pela janela.`,
  choices: [
    { t: 'Dar entrevista com o rosto borrado', fx: () => { const v = B.price(B.rand(30000, 80000)); B.money(v); B.fame(4); H.addHeat(10); B.memory('Virou documentário da Bobflix', '🎬'); return { t: `Você recebeu ${B.fmt(v)} pela entrevista. O borrão no seu rosto ficou tão famoso que ganhou fã-clube.`, c: 'good' }; } },
    { t: 'Processar a Bobflix', cond: G => G.money >= B.price(15000), fx: () => { B.money(-B.price(15000)); if (B.chance(0.4)) { const v = B.price(B.rand(60000, 150000)); B.money(v); return { t: `Você ganhou o processo e ${B.fmt(v)} de indenização. O documentário saiu mesmo assim, com outro nome: "O Golpe de Alguém".`, c: 'good' }; } return { t: 'Você perdeu o processo. O juiz admitiu que já tinha maratonado a série.', c: 'bad' }; } },
    { t: () => B.g('Assistir escondido com pipoca', 'Assistir escondida com pipoca'), fx: () => { B.stat('hap', 6); return `${B.g('O ator que te interpreta', 'A atriz que te interpreta')} é muito mais ${B.g('bonito', 'bonita')} que você. Você aprovou.`; } }
  ] });

B.ev({ id: 'cr_bobao_cafe', min: 22, max: 85, p: 0.05, cond: G => free(G) && met(G) && hs(G).ok >= 1 && !hs(G).reformed && !hs(G).bobao.ret,
  icon: '☕', dx: 'Café com o delegado', title: 'Café com o inimigo',
  text: () => `O Delegado Bobão te chamou para um café na padaria. Mexendo o açúcar bem devagar, ele propôs: "Você é ${B.g('bom', 'boa')} nisso. Que tal trabalhar do lado certo? Preciso de alguém que pense como bandido."`,
  choices: [
    { t: () => `Aceitar e virar ${B.g('consultor', 'consultora')} da polícia`, fx: () => { const S = H.st(); S.reformed = true; S.heat = 0; B.stat('karma', 10); const v = B.price(B.rand(40000, 90000)); B.money(v); B.memory(`Virou ${B.g('consultor', 'consultora')} da polícia`, '☕'); return { t: `Agora você ensina a polícia a pegar gente como... você. Ganhou ${B.fmt(v)} no primeiro ano, e o café é de graça.`, c: 'good' }; } },
    { t: 'Recusar educadamente', fx: () => { H.addHeat(5); return 'Você agradeceu, pagou o café dele e foi embora. Ele anotou isso num caderninho.'; } },
    { t: 'Roubar o pão de queijo dele', fx: () => { B.stat('karma', -1); H.addHeat(10); B.stat('hap', 5); return 'Você roubou o pão de queijo dele na cara dura. Ele sorriu: "Vou te pegar, nem que seja pela fome."'; } }
  ] });

B.ev({ id: 'cr_bobao_aposenta', min: 25, max: 100, p: 0.05, cond: G => free(G) && crook(G) && hs(G).bobao.n >= 3 && !hs(G).bobao.ret,
  icon: '🎂', title: 'A aposentadoria do Delegado',
  text: () => `Depois de 35 anos de polícia, o Delegado Bobão se aposentou. No discurso de despedida, ele disse: "Só me arrependo de uma coisa: não ter pegado ${B.me().first} de vez." Todo mundo olhou para a porta. Você estava lá, disfarçad${B.o()} de garçom.`,
  choices: [
    { t: 'Servir um pedaço de bolo pra ele', fx: () => { const S = H.st(); S.bobao.ret = true; S.heat = Math.max(0, S.heat - 20); B.stat('karma', 3); B.stat('hap', 5); return { t: 'Ele comeu o bolo, te encarou por um tempão e disse: "O bigode é falso." Depois piscou e deixou pra lá. Quem assumiu o caso foi a sobrinha dele, a Delegada Bobina.', c: 'good' }; } },
    { t: 'Fazer um discurso surpresa', fx: () => { const S = H.st(); S.bobao.ret = true; S.heat = Math.max(0, S.heat - 30); B.fame(2); return { t: 'Você pegou o microfone e agradeceu "pelos anos de perseguição". Ele chorou, você chorou. Foi lindo e esquisito. A sobrinha dele, a Delegada Bobina, anotou seu nome.', c: 'good' }; } },
    { t: 'Sair de fininho com os docinhos', fx: () => { const S = H.st(); S.bobao.ret = true; S.heat = Math.max(0, S.heat - 10); B.stat('karma', -1); return 'Você saiu com uma bandeja de brigadeiros. Ele viu. Ele sempre vê. A sobrinha dele, a Delegada Bobina, também viu.'; } }
  ] });

B.ev({ id: 'cr_ficha_emprego', min: 18, max: 65, p: 0.05, cond: G => free(G) && G.record.length > 0 && !G.job,
  icon: '📋', dx: 'A pergunta sobre a ficha', title: 'A pergunta da ficha',
  text: G => `Na entrevista de emprego, a moça do RH sorriu: "Só uma formalidade: você tem antecedentes criminais?" Ela já estava com a sua ficha impressa na mão. ${G.record.length >= 2 ? 'Eram quatro páginas, frente e verso.' : 'Era uma página só, mas em letra bem grande.'}`,
  choices: [
    { t: 'Contar a verdade', fx: () => { B.stat('karma', 3); if (B.chance(0.45)) { B.stat('hap', 5); return { t: 'Ela gostou da sinceridade e te indicou para um programa de reinserção. Você saiu de lá com uma cesta básica e esperança.', c: 'good' }; } B.stat('hap', -3); return { t: 'Ela agradeceu a sinceridade e disse que "entraria em contato". Não entrou.', c: 'bad' }; } },
    { t: 'Dizer que é um caso de homônimo', fx: () => { if (B.chance(0.3)) { B.stat('hap', 2); return 'Ela acreditou! Pena que a vaga já era do sobrinho do dono.'; } B.stat('karma', -2); return { t: 'Sua foto estava na ficha. Ela riu até chorar.', c: 'bad' }; } },
    { t: 'Vender seu peixe: "conheço todos os truques"', fx: () => { if (B.chance(0.5)) { const v = B.price(B.rand(5000, 15000)); B.money(v); return { t: `A empresa te contratou como ${B.g('consultor', 'consultora')} de segurança por um mês (${B.fmt(v)}). Você achou catorze falhas no prédio, inclusive no cofre.`, c: 'good' }; } return { t: 'O segurança te acompanhou até a saída. Por precaução.', c: 'bad' }; } }
  ] });

B.ev({ id: 'cr_fas', min: 20, max: 90, p: 0.05, cond: G => free(G) && hs(G).legend >= 25,
  icon: '💌', title: 'Fã-clube do crime',
  text: 'Você começou a receber cartas de fãs anônimos. Um deles, um adolescente chamado Juninho, quer ser seu aprendiz: "Me ensina a ser lenda que nem você?"',
  choices: [
    { t: 'Responder que o crime não compensa', fx: () => { B.stat('karma', 6); return { t: 'Você escreveu três páginas sobre o lado ruim do crime. Juninho virou contador. A mãe dele te mandou um bolo.', c: 'good' }; } },
    { t: 'Aceitar o aprendiz', fx: () => { B.stat('karma', -5); H.addHeat(8); const S = H.st(); S.legend = B.clamp(S.legend + 3); return `Juninho é péssimo: tentou furtar um chiclete e devolveu pedindo desculpas. Você está orgulhos${B.o()} mesmo assim.`; } },
    { t: 'Ignorar as cartas', fx: () => 'As cartas continuam chegando. Uma delas veio perfumada.' }
  ] });

B.ev({ id: 'cr_traidor', min: 18, max: 95, p: 0.08, cond: G => free(G) && !!hs(G).traitor,
  setup: G => ({ t: hs(G).traitor }),
  icon: '🐍', title: 'O traidor',
  text: (G, c) => `Numa churrascaria rodízio, você viu ${c.t.first} "${c.t.nick}", ${cg(c.t, 'o comparsa', 'a comparsa')} que te traiu no golpe, atacando a picanha com um relógio de ouro no pulso.`,
  choices: [
    { t: 'Perdoar e pegar uma picanha', fx: () => { H.st().traitor = null; B.stat('karma', 6); B.stat('hap', 4); return { t: 'Você deu um tapinha nas costas e sentou na mesa ao lado. Rancor engorda mais que picanha.', c: 'good' }; } },
    { t: 'Cobrar sua parte', fx: (G, c) => { H.st().traitor = null; const v = Math.round((c.t.v || B.price(20000)) * 0.5); if (B.chance(0.45) && v > 0) { B.money(v); return { t: `${c.t.first} ficou tão sem graça que pagou o rodízio e te devolveu ${B.fmt(v)}.`, c: 'good' }; } return { t: `${c.t.first} saiu correndo pela porta dos fundos, levando um espeto de coração de frango.`, c: 'bad' }; } },
    { t: 'Armar uma vingança cômica', fx: (G, c) => { H.st().traitor = null; B.stat('karma', -2); B.stat('hap', 7); return `Você trocou o sal pelo açúcar na mesa de ${c.t.first} e pediu pros garçons cantarem parabéns. A churrascaria inteira cantou. Vingança servida.`; } }
  ] });

B.ev({ id: 'cr_bobao_porta', min: 18, max: 95, p: 0.09, once: false, cond: G => free(G) && G.me.age >= 18 && heat(G) >= 50,
  icon: '🚔', title: 'Mandado de busca',
  text: () => `Seis da manhã. ${N().O} ${N().n} bateu na sua porta com um mandado de busca, um café e uma lupa enorme: "Bom dia! Vim só dar uma olhadinha."`,
  choices: [
    { t: 'Esconder tudo no colchão', fx: G => { H.meet(); if (B.chance(0.35 + heat(G) / 300)) { H.bust({ crime: 'golpes anteriores', yrs: [2, 6], text: `${N().O === 'A' ? 'Ela' : 'Ele'} levantou o colchão na primeira tentativa: "Todo mundo esconde no colchão."` }); return { t: 'O esconderijo não deu certo...', c: 'bad' }; } H.addHeat(-20); return { t: `${N().O === 'A' ? 'Ela' : 'Ele'} procurou em tudo, menos no colchão. "Ninguém mais esconde nada no colchão", disse, deitad${N().o} nele.`, c: 'good' }; } },
    { t: 'Receber com bolo de fubá', fx: () => { H.meet(); if (B.chance(0.65)) { H.addHeat(-15); return { t: 'Foram três pedaços de bolo, elogios à decoração e nenhuma busca. Bolo de fubá: a melhor defesa.', c: 'good' }; } H.addHeat(-5); return 'Comeu o bolo E revirou a casa inteira. Não achou nada, mas levou a receita.'; } },
    { t: 'Fingir que não tem ninguém em casa', fx: () => { H.meet(); H.addHeat(-5); return `${N().O} ${N().n} esperou na porta por duas horas. Você passou duas horas sem respirar.`; } }
  ] });

B.ev({ id: 'cr_bobao_cartao', min: 19, max: 100, p: 0.04, once: false, icon: '💌', cond: G => free(G) && met(G) && !hs(G).bobao.ret && hs(G).n > 0,
  fx: () => `Você recebeu um cartão de aniversário do Delegado Bobão: "${B.pick(['Parabéns! Ainda vou te pegar. Abraços.', 'Feliz aniversário! Que esse seja seu último ano em liberdade. Com carinho.', 'Muitos anos de vida (de preferência atrás das grades)!'])}"` });

B.ev({ id: 'cr_ex_cela', min: 20, max: 85, p: 0.05, cond: G => free(G) && (G.flags.prisonTimes || 0) >= 1,
  setup: () => ({ v: B.price(10000) }),
  icon: '🍲', dx: 'A colega de cela com negócio próprio', title: 'Sabor da Liberdade',
  text: () => `${B.g('Seu ex-colega de cela, o Marretinha', 'Sua ex-colega de cela, a Marretinha')}, abriu um restaurante chamado "Sabor da Liberdade" e quer você de ${B.g('sócio', 'sócia')}: "A comida é igual à da cadeia, só que boa."`,
  choices: [
    { t: (G, c) => `Investir ${B.fmt(c.v)}`, cond: (G, c) => G.money >= c.v, fx: (G, c) => { B.money(-c.v); if (B.chance(0.55)) { const v = Math.round(c.v * B.randf(2, 4)); B.money(v); return { t: `O restaurante bombou! A fila dobra o quarteirão pela "lasanha da liberdade". Você já recebeu ${B.fmt(v)}.`, c: 'good' }; } return { t: B.g('O restaurante fechou em três meses. O', 'O restaurante fechou em três meses. A') + ' Marretinha te devolveu o investimento em marmitas.', c: 'bad' }; } },
    { t: 'Ajudar na divulgação', fx: () => { B.stat('karma', 3); B.stat('hap', 3); B.followers(B.rand(50, 400)); return { t: `Você postou uma foto do prato do dia. ${B.g('Ele', 'Ela')} mandou trinta marmitas de agradecimento.`, c: 'good' }; } },
    { t: 'Desejar boa sorte', fx: () => `${B.g('O', 'A')} Marretinha te deu um abraço de urso e uma coxinha.` }
  ] });

B.ev({ id: 'cr_convite', min: 25, max: 85, p: 0.06, cond: G => free(G) && hs(G).legend >= 45 && !hs(G).reformed,
  icon: '✉️', title: 'O convite misterioso',
  text: 'Um envelope preto apareceu debaixo da sua porta: "Para a lenda. O próximo golpe será lembrado por séculos. Tenho a planta do cofre." Assinado: O Arquiteto.',
  choices: [
    { t: 'Aceitar a planta do cofre', fx: () => { const S = H.st(); S.tip = 0.12; H.addHeat(5); B.stat('karma', -2); return { t: 'A planta era detalhadíssima, com até a senha do Wi-Fi dos vigias. (+chance no próximo golpe)', c: 'good' }; } },
    { t: 'Queimar o envelope', fx: () => { B.stat('karma', 3); return 'Você queimou o envelope. A fumaça formou, juro, um ponto de interrogação.'; } },
    { t: 'Entregar para a polícia', fx: () => { B.stat('karma', 5); H.addHeat(-15); H.meet(); return { t: `${N().O} ${N().n} examinou o envelope e te olhou desconfiad${N().o}: "Por que logo você recebeu isso?" Boa pergunta.`, c: 'good' }; } }
  ] });

B.ev({ id: 'cr_heranca', min: 16, max: 70, p: 0.25, cond: G => free(G) && !!G.flags.cr_heir,
  setup: G => ({ h: G.flags.cr_heir }),
  icon: '📦', dx: 'A caixa do crime no sótão', title: 'A caixa no sótão',
  text: (G, c) => `No sótão, você achou uma caixa ${c.h.g === 'f' ? 'da sua mãe' : 'do seu pai'}: um quadro de cortiça, fotos de cofres, barbante vermelho e um bilhete: "Para continuar o legado${c.h.alias ? ` de '${c.h.alias}'` : ''}. Ou não."`,
  choices: [
    { t: 'Seguir os passos da família', fx: (G, c) => { const S = H.st(); S.legend = B.clamp(S.legend + Math.round((c.h.legend || 0) / 3)); B.stat('karma', -3); return 'Você herdou a fama no submundo... e uma agenda cheia de contatos duvidosos.'; } },
    { t: 'Doar tudo para um museu', fx: () => { B.stat('karma', 5); B.fame(2); return { t: 'O Museu da Bobolândia montou a exposição "A Arte do Golpe". Fez mais sucesso que a Mona Bobo.', c: 'good' }; } },
    { t: 'Queimar tudo na churrasqueira', fx: () => { B.stat('karma', 3); return 'Você queimou tudo na churrasqueira. Junto, sem querer, foi uma linguiça.'; } }
  ] });

// ----- para todos -----
B.ev({ id: 'cr_celular', min: 18, max: 85, p: 0.03, cond: free,
  icon: '📱', dx: 'O celular sumido no show', title: 'Cadê meu celular?',
  text: 'No meio do show de pagode, você colocou a mão no bolso e... nada. Seu celular sumiu. Só sobrou um chiclete e um recibo de farmácia.',
  choices: [
    { t: 'Rastrear pelo aplicativo', fx: () => { if (B.chance(0.45)) { const v = B.price(B.rand(200, 450)); B.money(-v); return { t: `O mapa mostrou o celular numa feira do rolo. Você comprou ele de volta por ${B.fmt(v)}. Pelo menos veio com capinha nova.`, c: 'good' }; } B.money(-Math.max(B.price(200), Math.min(B.price(2500), Math.round(Math.max(0, B.cash()) * 0.6)))); return { t: 'O celular aparecia num lugar diferente a cada minuto. Você desistiu quando ele apareceu no meio do mar e comprou outro.', c: 'bad' }; } },
    { t: 'Correr atrás do suspeito', fx: () => { if (B.chance(0.35 + (B.trait('atleta') ? 0.15 : 0))) { B.stat('hap', 2); return 'Você alcançou o suspeito: era o seu primo. O celular estava no seu outro bolso o tempo todo.'; } B.money(-Math.max(B.price(200), Math.min(B.price(2500), Math.round(Math.max(0, B.cash()) * 0.6)))); B.stat('hap', -5); return { t: 'Você correu meio bairro atrás da pessoa errada, perdeu o show e teve que comprar outro celular.', c: 'bad' }; } },
    { t: 'Comprar outro e seguir a vida', fx: () => { B.money(-B.price(2500)); B.stat('hap', -3); return `Você comprou outro celular${B.rico() ? '' : ' em 12 vezes'}. ${B.npcs('avo').some(p => p.g === 'f') ? 'Sua avó ligou pra perguntar' : 'Meia agenda ligou pra perguntar'} por que você mudou de número.`; } }
  ] });

B.ev({ id: 'cr_heroi', min: 16, max: 80, p: 0.03, cond: free,
  icon: '🦸', title: 'Assalto na padaria',
  text: 'Você estava na fila do pão quando um sujeito com uma meia na cabeça entrou gritando: "Isso é um assalto! Passa os sonhos de creme!" Ele estava armado com... uma baguete.',
  choices: [
    { t: 'Partir pra cima', fx: () => { if (B.chance(0.45 + B.skill('luta') / 200 + (B.trait('atleta') ? 0.1 : 0))) { B.fame(3); B.stat('karma', 5); B.stat('hap', 10); B.memory(B.g('Herói', 'Heroína') + ' da padaria', '🦸'); return { t: `Você desarmou o bandido com um golpe de bisnaga. Saiu no jornal do bairro: "${B.g('HERÓI', 'HEROÍNA')} DA PADARIA!" Pão de graça por um ano.`, c: 'good' }; } B.stat('hea', -4); return { t: 'Ele te acertou com a baguete. Doeu mais no orgulho. O bandido fugiu com doze sonhos.', c: 'bad' }; } },
    { t: 'Ser uma boa testemunha', fx: () => { B.stat('karma', 3); B.setFlag('cr_testemunha'); return `Você decorou tudo: altura, roupa e até a cor da meia. A polícia ficou impressionada: "Você vai ser chamad${B.o()} para depor."`; } },
    { t: 'Se esconder atrás do balcão', fx: () => { B.stat('hap', -2); B.stat('karma', -1); return 'Você se escondeu atrás do balcão e comeu dois pães de queijo de nervoso. Não pagou. Tecnicamente, você também roubou.'; } }
  ] });

B.ev({ id: 'cr_testemunha', min: 16, max: 90, p: 0.5, cond: G => free(G) && !!G.flags.cr_testemunha,
  icon: '⚖️', title: 'Testemunha no tribunal',
  text: () => `Você foi chamad${B.o()} para depor no julgamento do Bandido da Baguete. O advogado de defesa te olhou nos olhos: "${B.g('O senhor', 'A senhora')} tem CERTEZA de que era uma baguete, e não um pão italiano?"`,
  choices: [
    { t: 'Manter a versão', fx: () => { B.stat('karma', 3); B.stat('hap', 3); return { t: 'Você não se abalou. O réu foi condenado a prestar serviço comunitário... numa padaria.', c: 'good' }; } },
    { t: 'Explicar a diferença entre os pães', fx: () => { B.stat('int', 1); return 'Você deu uma aula sobre baguete, bisnaga e pão de fôrma. O juiz suspendeu a sessão para o lanche.'; } },
    { t: 'Pedir para ver a prova', fx: () => { B.stat('hap', 4); return 'A prova tinha sido comida pelo escrivão. Caso arquivado por falta de baguete.'; } }
  ] });

B.ev({ id: 'cr_bilhete', min: 18, max: 90, p: 0.03, cond: free,
  setup: () => ({ v: B.price(B.rand(20, 60) * 100), big: B.price(500000) }),
  icon: '🎟️', title: 'O bilhete premiado',
  text: (G, c) => `Um senhor muito simpático te parou na rua: "${B.g('Moço', 'Moça')}, tenho um bilhete premiado da Bobo-Sena, mas perdi meus documentos e não posso sacar. Te vendo por ${B.fmt(c.v)} e você saca ${B.fmt(c.big)}!" Um "desconhecido" que passava confirmou: "É verdade, eu vi no jornal!"`,
  choices: [
    { t: 'Comprar o bilhete', cond: (G, c) => G.money >= c.v, fx: (G, c) => { B.money(-c.v); if (B.chance(0.02)) { B.money(c.big); B.memory('Ganhou com um bilhete "premiado" de rua', '🎟️'); return { t: `Por um milagre estatístico, o bilhete era verdadeiro! Você sacou ${B.fmt(c.big)}. O senhor simpático deve estar se remoendo até hoje.`, c: 'good' }; } B.stat('hap', -8); return { t: 'Na lotérica, a atendente riu: o bilhete era de um sorteio de vinte anos atrás. O senhor e o "desconhecido" estavam num bar, brindando juntos.', c: 'bad' }; } },
    { t: 'Desconfiar e ir embora', fx: () => { B.stat('int', 1); return { t: `Você disse "não, obrigad${B.o()}" e seguiu. Na semana seguinte, os dois saíram no jornal: "Dupla do Bilhete é presa pela 17ª vez".`, c: 'good' }; } },
    { t: 'Chamar a polícia', fx: () => { B.stat('karma', 4); if (B.chance(0.5)) return { t: 'A polícia chegou e reconheceu a dupla na hora: "De novo vocês dois?!"', c: 'good' }; return 'Quando a polícia chegou, os dois tinham sumido. Deixaram só o bilhete, que era um panfleto de pizzaria.'; } },
    { t: 'Aplicar um contragolpe', cond: G => B.trait('malandro') || hs(G).n > 0, fx: () => { if (B.chance(0.5)) { const v = B.price(B.rand(500, 2000)); B.money(v); B.stat('karma', -3); return { t: `Você ofereceu um "relógio de ouro" de camelô em troca do bilhete e ainda levou ${B.fmt(v)} de troco. Golpista que cai em golpe não reclama.`, c: 'good' }; } B.stat('hap', -2); return 'Eles perceberam na hora: "Ih, é do ramo." Os três riram e foram tomar um caldo de cana.'; } }
  ] });

B.ev({ id: 'cr_guinchado', min: 18, max: 90, p: 0.04, once: false, cond: G => free(G) && G.assets.some(a => a.kind === 'carro' && !a.impounded),
  setup: G => { const car = B.pick(G.assets.filter(a => a.kind === 'carro' && !a.impounded)); return car ? { car } : null; },
  icon: '🚛', title: 'Cadê o carro?',
  text: (G, c) => `Você saiu do mercado e a vaga estava vazia: nada de ${c.car.name || 'carro'}. No chão, uma plaquinha: "Guinchado: guia rebaixada". A guia era tão rebaixada que nem dava pra ver.`,
  choices: [
    { t: 'Pagar o pátio', fx: () => { const v = B.price(B.rand(600, 1500)); B.money(-v); return { t: `Você pagou ${B.fmt(v)} entre guincho, diárias e uma "taxa de liberação" que ninguém soube explicar.`, c: 'bad' }; } },
    { t: 'Discutir com o agente de trânsito', fx: () => { if (B.chance(0.25)) { B.stat('hap', 5); return { t: 'Você argumentou tão bem que o agente pediu desculpas e liberou o carro de graça. Milagre!', c: 'good' }; } B.money(-B.price(1800)); B.stat('hap', -4); return { t: 'Você discutiu, ele multou. Depois multou de novo, "por excesso de argumento".', c: 'bad' }; } },
    { t: 'Andar a pé por um mês', fx: () => { B.stat('hea', 3); B.money(-B.price(900)); return 'Você só buscou o carro um mês depois. Ficou mais saudável, e a conta do pátio, mais gorda.'; } }
  ] });

B.ev({ id: 'cr_vizinho', min: 18, max: 90, p: 0.03, cond: free,
  icon: '🔦', title: 'O vizinho suspeito',
  text: 'Alta madrugada. Pela janela, você viu o vizinho arrastando um tapete enrolado, enorme e pesado, até o porta-malas. Ele olhou para os lados. Duas vezes.',
  choices: [
    { t: 'Chamar a polícia', fx: () => { H.meet(); B.stat('hap', -2); return `${N().O} ${N().n} em pessoa apareceu com seis viaturas. Dentro do tapete: outro tapete. O vizinho coleciona tapetes persas e agora não te dá mais bom-dia.`; } },
    { t: 'Investigar pelo olho mágico', fx: () => { B.stat('hap', 4); return { t: 'Mistério resolvido: ele faz bolo de rolo gigante de madrugada pra vender na feira. Te deu um pedaço para você não contar a receita.', c: 'good' }; } },
    { t: 'Voltar a dormir', fx: () => 'Você voltou a dormir. No dia seguinte, ele estava lavando o tapete na calçada, cantando sertanejo.' }
  ] });

B.ev({ id: 'cr_carteira', min: 12, max: 90, p: 0.03, cond: free,
  setup: () => ({ v: B.price(B.rand(150, 900)) }),
  icon: '👛', title: 'Carteira achada',
  text: (G, c) => `Você achou uma carteira caída na calçada. Dentro: ${B.fmt(c.v)}, os documentos de um tal Seu Anselmo e a foto de um poodle de laço.`,
  choices: [
    { t: 'Devolver ao dono', fx: () => { B.stat('karma', 6); if (B.chance(0.5)) { const r = B.price(200); B.money(r); return { t: `Seu Anselmo chorou, o poodle latiu, e você ganhou ${B.fmt(r)} de recompensa e um convite para o aniversário do cachorro.`, c: 'good' }; } B.stat('hap', 4); return { t: 'Seu Anselmo te deu um abraço apertado e um pote de doce de leite caseiro.', c: 'good' }; } },
    { t: 'Ficar com o dinheiro', fx: (G, c) => { B.money(c.v); B.stat('karma', -6); return 'Você ficou com o dinheiro e mandou os documentos pelo correio. O poodle da foto parecia te julgar.'; } },
    { t: 'Entregar na delegacia', fx: G => { B.stat('karma', 4); if (crook(G)) { H.meet(); H.addHeat(-5); return { t: `${N().O} ${N().n} olhou pra você, olhou pra carteira e olhou pra você de novo: "Hã... obrigad${N().o}?" Está confus${N().o} até agora.`, c: 'good' }; } return { t: 'O delegado mandou plastificar uma carteirinha de "cidadãos exemplares".', c: 'good' }; } }
  ] });

B.ev({ id: 'cr_alarme', min: 6, max: 100, p: 0.01, once: false, icon: '🚨', cond: free,
  fx: () => B.pick(['O alarme do carro do vizinho tocou das 3h às 4h da manhã. Ninguém roubou nada: o alarme só queria atenção.', 'Um alarme de loja disparou quando você passou. Era o chocolate que você tinha pagado. A fila inteira te olhou mesmo assim.', 'O alarme da casa do vizinho tocou porque um gato entrou pela janela. O gato saiu de lá com um bife.']) });

B.ev({ id: 'cr_retrato', min: 16, max: 80, p: 0.025, cond: free,
  icon: '🖼️', title: 'Retrato falado',
  text: 'O jornal mostrou o retrato falado de um suspeito de "furtar 300 coxinhas de um casamento". O desenho é a sua cara. Literalmente. Até a pinta.',
  choices: [
    { t: 'Ir à delegacia esclarecer', fx: () => { B.stat('karma', 2); return `Você provou que estava num velório naquele dia. O delegado pediu desculpas e uma selfie, "porque você é igualzinh${B.o()} ao desenho".`; } },
    { t: 'Mudar o visual', fx: () => { B.stat('look', B.rand(-3, 3)); return 'Você mudou o cabelo, comprou óculos e passou a andar de chapéu. Agora parece o retrato falado de outro suspeito.'; } },
    { t: 'Abraçar a fama', fx: () => { B.fame(1); B.followers(B.rand(500, 3000)); B.stat('hap', 4); return { t: 'Você postou "fui eu? 👀" no Bobogram, ganhou milhares de seguidores e até um convite de casamento. Cuidado com as coxinhas.', c: 'good' }; } }
  ] });

B.ev({ id: 'cr_palestra', min: 12, max: 60, p: 0.03, cond: G => free(G) && (B.inSchool() || B.temFirma(G)),
  icon: '🎤', title: 'Palestra de segurança',
  text: () => `${N().O} ${N().n} veio dar uma palestra ${B.inSchool() ? 'na sua escola' : 'no seu trabalho'} sobre golpes: "Nunca passe código por telefone! E nunca compre bilhete premiado na rua!" Os slides têm clip-art do século passado.`,
  choices: [
    { t: 'Prestar atenção', fx: () => { B.stat('int', 3); return 'Você aprendeu catorze golpes diferentes e como evitar cada um. (Ou como aplicar. Depende de quem você é.)'; } },
    { t: 'Dormir no fundo', fx: () => { B.stat('hap', 2); return 'Você dormiu e babou no caderno. Sonhou que era um pão de queijo.'; } },
    { t: 'Perguntar: "E se o ladrão for muito bom?"', fx: () => { H.meet(); H.addHeat(2); return `${N().O === 'A' ? 'Ela' : 'Ele'} parou, te olhou por cima dos óculos e anotou seu nome: "Ótima pergunta." Por algum motivo, isso te deu um arrepio.`; } }
  ] });

B.ev({ id: 'cr_varal', min: 10, max: 100, p: 0.02, icon: '🧦', cond: free,
  fx: () => 'Roubaram as roupas do seu varal. Só levaram as meias sem par. O ladrão tem padrões.' });

B.ev({ id: 'cr_juri', min: 21, max: 75, p: 0.03, cond: free,
  icon: '⚖️', title: 'Júri popular',
  text: () => `Você foi convocad${B.o()} para o júri popular. O réu, Seu Zé do Bode, é acusado de levar o bode premiado da quermesse "pra passear" e só devolver três dias depois. O bode parece feliz.`,
  choices: [
    { t: 'Votar pela absolvição', fx: () => { B.stat('karma', 2); return 'Absolvido! O bode compareceu à leitura da sentença e comeu a gravata do promotor.'; } },
    { t: 'Votar pela condenação', fx: () => 'Condenado a doar uma cesta básica e a pedir desculpas ao bode. O bode não aceitou.' },
    { t: 'Inventar uma dor de dente', fx: () => { B.stat('karma', -1); B.stat('hap', 2); return 'O juiz te dispensou, mas te viu no mesmo dia comendo pipoca no parque.'; } }
  ] });

B.ev({ id: 'cr_seguranca', min: 14, max: 70, p: 0.03, cond: free,
  icon: '🛍️', title: () => B.g('Suspeito', 'Suspeita') + ' no shopping',
  text: 'O segurança do shopping está te seguindo desde a praça de alimentação. Você está de moletom com capuz e carregando uma mochila enorme. Na mochila tem... marmita.',
  choices: [
    { t: 'Abrir a mochila na frente dele', fx: () => { B.stat('hap', 3); return 'Ele viu a marmita de arroz, feijão e ovo e ficou com fome. Vocês dividiram o ovo.'; } },
    { t: 'Reclamar com a gerência', fx: () => { if (B.chance(0.5)) { const v = B.price(B.rand(100, 400)); B.money(v); return { t: `A gerência pediu desculpas e te deu um vale-compras de ${B.fmt(v)}. O segurança agora te dá tchauzinho.`, c: 'good' }; } return 'A gerência estava em reunião. O segurança continuou te seguindo, agora com um colega.'; } },
    { t: 'Despistar de brincadeira', fx: () => { B.stat('hap', 4); return `Você entrou numa loja de perucas e saiu loir${B.o()}. Ele ainda está procurando a pessoa de antes.`; } }
  ] });

B.ev({ id: 'cr_ladrao_trapalhao', min: 16, max: 90, p: 0.03, cond: free,
  icon: '🦝', title: 'Barulho na cozinha',
  text: 'De madrugada, você ouviu um barulho na cozinha. Era um ladrão entalado na janelinha basculante: metade dentro, metade fora, pedindo ajuda baixinho.',
  choices: [
    { t: 'Chamar a polícia', fx: () => { B.stat('karma', 2); return 'A polícia precisou de manteiga pra soltar o ladrão. Ele agradeceu a todos com muita educação.'; } },
    { t: 'Soltar e oferecer um café', fx: () => { B.stat('karma', 5); if (B.chance(0.5)) return { t: 'Ele chorou, contou a vida e prometeu mudar de profissão. Um mês depois, mandou um cartão: virou confeiteiro.', c: 'good' }; const v = B.price(B.rand(200, 800)); B.money(-v); return { t: 'Você soltou o ladrão, serviu café, e ele foi embora levando sua torradeira. Gratidão tem limite.', c: 'bad' }; } },
    { t: 'Tirar uma foto pro grupo do bairro', fx: () => { B.followers(B.rand(100, 1500)); B.stat('hap', 4); return 'A foto viralizou: "O Ladrão do Basculante". Ele virou meme e, dizem, até ganhou patrocínio.'; } }
  ] });

B.ev({ id: 'cr_livro_sucesso', min: 18, max: 100, p: 0.35, cond: G => free(G) && !!hs(G).book,
  icon: '📚', title: 'O livro da cela virou livro de verdade',
  text: () => `O livro que você escreveu na prisão${hs(B.G).book === 'romance' ? ', aquele com o delegado bigodudo como vilão,' : ''} foi publicado por uma editora! O lançamento vai ser numa livraria do centro.`,
  choices: [
    { t: 'Fazer turnê de lançamento', fx: () => { H.st().book = null; const v = B.price(B.rand(20000, 150000)); B.money(v); B.fame(B.rand(3, 6)); B.skill('escrita', 4); B.memory('Publicou o livro escrito na prisão', '📚'); return { t: `Fila na porta, autógrafos e entrevista na rádio. O livro rendeu ${B.fmt(v)}.`, c: 'good' }; } },
    { t: 'Doar os direitos para a biblioteca do presídio', fx: () => { H.st().book = null; B.stat('karma', 10); B.stat('hap', 6); B.memory('Doou seu livro à biblioteca do presídio', '📚'); return { t: 'A biblioteca do presídio ganhou 500 livros novos. Seus ex-colegas de cela leem em voz alta, fazendo as vozes.', c: 'good' }; } }
  ] });

// ----- dentro da prisão -----
B.ev({ id: 'cr_p_colher', min: 16, max: 90, p: 0.12, once: false, prison: true, cond: G => !!G.prison && G.prison.left >= 2 && !juv() && G.me.age < 70, // menor internado não cava túnel
  icon: '🥄', title: 'O túnel de colher',
  text: () => { const s = H.st().spoon || 0; return s <= 0 ? 'Você achou uma colher de sopa esquecida no refeitório. Olhou para a parede da cela. A parede olhou para você. Ali começou um projeto de vida.' : `Seu túnel de colher já tem ${s}% do caminho. Ninguém desconfia: o buraco fica atrás de um pôster de uma dupla sertaneja.`; },
  choices: [
    { t: 'Cavar mais um pouco', fx: G => {
      const S = H.st(); S.spoon = (S.spoon || 0) + B.rand(15, 35);
      if (S.spoon < 100) return `Você cavou mais um pouco. O túnel está em ${S.spoon}%. A colher, em 3%.`;
      S.spoon = 0;
      if (B.chance(0.55 + (B.trait('atleta') ? 0.1 : 0))) { G.prison = null; G.flags.wanted = true; B.setFlag('escaped'); B.stat('hap', 12); B.memory('Fugiu da prisão cavando com uma colher', '🥄'); return { t: `Depois de anos de colheradas, você saiu do outro lado... no meio de uma festa infantil. Cantou parabéns e sumiu. LIVRE! (e procurad${B.o()})`, c: 'good big' }; }
      addYears(2); resp(10); return { t: 'O túnel saiu bem na cozinha da prisão, na hora do almoço. Os guardas te deram uma colher nova... e mais 2 anos.', c: 'bad' };
    } },
    { t: 'Dar um tempo (os guardas andam desconfiados)', fx: () => 'Você pendurou o pôster de volta e assobiou com cara de inocente.' },
    { t: 'Desistir e usar a colher pra comer pudim', fx: () => { H.st().spoon = 0; B.stat('hap', 4); good(1); return { t: 'Você tapou o buraco com miolo de pão e comeu um pudim inteiro. Paz interior.', c: 'good' }; } }
  ] });

B.ev({ id: 'cr_p_culinaria', min: 16, max: 100, p: 0.1, prison: true, cond: G => !!G.prison,
  icon: '👨‍🍳', title: 'Aula de culinária',
  text: () => `Um chef famoso da TV, o Chef Bobô, veio dar uma aula de culinária ${juv() ? 'na unidade' : 'no presídio'}. O tema: "Alta gastronomia com ingredientes de cantina".`,
  choices: [
    { t: 'Caprichar num escondidinho', fx: () => { B.skill('culinaria', 8); resp(8); good(1); return { t: `Seu escondidinho de miojo com salsicha ganhou elogio do chef: "Rústico. Ousado. Quase ilegal de tão bom." ${juv() ? 'A ala inteira' : 'O pavilhão inteiro'} quer a receita.`, c: 'good' }; } },
    { t: 'Fazer o clássico bolo com uma lima dentro', fx: () => { if (B.chance(0.3)) { resp(15); return { t: `${juv() ? 'Os monitores' : 'Os guardas'} acharam a lima, mas comeram o bolo mesmo assim e elogiaram a massa. Você virou lenda da confeitaria ${juv() ? 'da unidade' : 'do presídio'}.`, c: 'good' }; } addYears(1); return { t: `${juv() ? 'O monitor' : 'O guarda'} mordeu a lima e lascou um dente. Mais 1 ano ${juv() ? 'de internação' : 'de pena'} e uma conta de dentista.`, c: 'bad' }; } },
    { t: 'Só provar tudo', fx: () => { B.stat('hap', 5); B.stat('hea', -2); return 'Você provou tudo e passou mal de tanto comer. Valeu cada garfada.'; } }
  ] });

B.ev({ id: 'cr_p_radio', min: 16, max: 100, p: 0.1, prison: true, cond: G => !!G.prison,
  icon: '📻', title: 'Rádio Grade FM',
  text: () => `A direção liberou uma rádio interna ${juv() ? 'na unidade' : 'no presídio'}, a Rádio Grade FM, e procura alguém para apresentar um programa. O microfone é um chuveirinho adaptado, mas o som é bom.`,
  choices: [
    { t: 'Programa de música brega', fx: () => { B.stat('hap', 6); resp(10); return { t: 'Seu programa "Sofrência Atrás das Grades" virou febre. Até o diretor pede música: sempre a mesma, sempre chorando.', c: 'good' }; } },
    { t: 'Programa de conselhos amorosos', fx: () => { resp(6); B.skill('escrita', 3); return { t: juv() ? 'Você deu conselhos amorosos para metade da ala. Três namoros por carta depois, virou cupido oficial da unidade.' : 'Você deu conselhos amorosos para metade do pavilhão. Três casamentos depois, virou cupido oficial do presídio.', c: 'good' }; } },
    { t: () => (juv() ? 'Fofocas da ala' : 'Fofocas do pavilhão'), fx: () => { if (B.chance(0.5)) { resp(15); return { t: `Seu programa de fofoca é o mais ouvido ${juv() ? 'da unidade' : 'da prisão'}. Você sabe de tudo, de todos.`, c: 'good' }; } if (juv()) { B.stat('hap', -6); resp(-5); return { t: 'Você contou a fofoca errada sobre o grandalhão da ala. Ele passou uma semana sem falar com você, e a direção tirou seu programa do ar.', c: 'bad' }; } B.stat('hea', -8); resp(-5); return { t: `Você contou a fofoca errada sobre ${B.g('o', 'a')} Armário. ${B.g('Ele', 'Ela')} não gostou nada da edição de hoje.`, c: 'bad' }; } }
  ] });

B.ev({ id: 'cr_p_casamento', min: 18, max: 90, p: 0.12, prison: true, cond: G => !!G.prison && !juv() && !!B.partner() && B.partner().rel !== 'conjuge',
  setup: () => { const p = B.partner(); return p && p.rel !== 'conjuge' ? { p } : null; },
  icon: '💒', title: 'Casamento na prisão',
  text: (G, c) => `${B.first(c.p)} fez uma surpresa no dia de visita: ajoelhou no pátio, na frente de todo mundo, e pediu: "Casa comigo? Aqui mesmo, sábado que vem!" O pavilhão inteiro prendeu a respiração.`,
  choices: [
    { t: 'Sim! Casar na prisão', fx: (G, c) => { c.p.rel = 'conjuge'; c.p.married = B.age(); B.bond(c.p, 20); B.stat('hap', 15); resp(10); B.incFlag('marriages'); B.memory('Casou-se com ' + B.first(c.p) + ' na prisão', '💒'); return { t: `O casamento foi no refeitório. O bolo era da cantina, ${B.g('os padrinhos eram os detentos mais tatuados', 'as madrinhas eram as detentas mais tatuadas')}, e o "sim" foi o mais emocionante que o presídio já viu.`, c: 'good' }; } },
    { t: 'Pedir para esperar você sair', fx: (G, c) => { if (B.chance(c.p.bond / 100)) { B.bond(c.p, 5); return `${B.first(c.p)} entendeu e prometeu esperar. Já marcou a data no calendário, com caneta vermelha.`; } B.bond(c.p, -10); return { t: `${B.first(c.p)} ficou chatead${B.gp(c.p, 'o', 'a')} e foi embora sem se despedir.`, c: 'bad' }; } },
    { t: 'Recusar', fx: (G, c) => { B.bond(c.p, -30); if (B.chance(0.5)) { c.p.rel = 'ex'; return { t: `${B.first(c.p)} levantou, sacudiu o joelho e terminou com você ali mesmo.`, c: 'bad' }; } return { t: `O silêncio no pátio foi ensurdecedor. ${B.first(c.p)} ainda te visita, mas agora traz menos bolo.`, c: 'bad' }; } }
  ] });

B.ev({ id: 'cr_p_livro', min: 16, max: 100, p: 0.1, prison: true, cond: G => !!G.prison && G.prison.total >= 2 && !hs(G).book,
  icon: '✍️', title: () => (juv() ? 'O livro do alojamento' : 'O livro da cela'),
  text: () => `Com tanto tempo livre, você começou a escrever um livro num caderno de brochura, com um toquinho de lápis. ${juv() ? B.g('Os internos', 'As internas') + ' da ala' : B.g('Os detentos', 'As detentas')} já disputam pra ler os capítulos.`,
  choices: [
    { t: 'Memórias honestas', fx: () => { B.skill('escrita', 8); H.st().book = 'memorias'; return { t: juv() ? 'Você escreveu "Memórias de um Bobo na Unidade". O capítulo do refeitório faz a ala inteira chorar.' : 'Você escreveu "Memórias de um Bobo Atrás das Grades". O capítulo do refeitório faz todo mundo chorar.', c: 'good' }; } },
    { t: 'Romance policial', fx: () => { B.skill('escrita', 8); H.st().book = 'romance'; return { t: 'Você escreveu um romance policial em que o vilão é um delegado bigodudo e atrapalhado. Qualquer semelhança é mera coincidência.', c: 'good' }; } },
    { t: 'Livro de poesias', fx: () => { B.skill('escrita', 6); B.stat('hap', 5); H.st().book = 'poesia'; return { t: `Você escreveu poemas sobre o sol visto da janela. ${juv() ? 'O monitor mais sério leu' : 'O Armário leu'} e pediu um autógrafo.`, c: 'good' }; } }
  ] });

B.ev({ id: 'cr_p_visita_bobao', min: 18, max: 100, p: 0.1, prison: true, cond: G => !!G.prison && hs(G).n >= 1 && met(G),
  icon: '🍮', title: 'Visita inesperada',
  text: () => `${N().O} ${N().n} veio te visitar com um pudim. Sentou, cruzou as mãos e perguntou: "Agora que acabou, me conta: como você fez aquilo?"`,
  choices: [
    { t: 'Contar tudo', fx: G => { resp(-10); if (G.prison && G.prison.left > 1) { G.prison.left--; return { t: `Você contou o plano inteiro. Foi tudo anotado, com emoção. O juiz reduziu sua pena em 1 ano por colaboração, mas ${B.g('os detentos', 'as detentas')} te olham torto.`, c: 'good' }; } return `Você contou o plano inteiro. Foi tudo anotado, com emoção. ${B.g('Os detentos', 'As detentas')} te olham torto.`; } },
    { t: 'Inventar uma história absurda', fx: () => { B.stat('hap', 5); return 'Você disse que tudo foi planejado por um papagaio. A palavra "papagaio" foi anotada com muita seriedade.'; } },
    { t: 'Só comer o pudim', fx: () => { B.stat('hap', 4); B.stat('hea', 1); return 'Você comeu o pudim inteiro em silêncio. A visita foi embora satisfeita com o mistério.'; } }
  ] });

B.ev({ id: 'cr_p_talentos', min: 14, max: 100, p: 0.1, prison: true, cond: G => !!G.prison,
  icon: '🎙️', title: 'Show de talentos',
  text: () => `Vai ter show de talentos ${juv() ? 'na unidade' : 'no presídio'}! O prêmio é uma semana sem lavar a louça.`,
  choices: [
    { t: 'Cantar uma balada romântica', fx: () => { if (B.chance(0.3 + B.skill('canto') / 150)) { resp(12); B.stat('hap', 8); return { t: `Você fez até ${juv() ? 'o monitor mais sério' : 'o carcereiro'} chorar. ${B.g('Campeão', 'Campeã')} da semana sem louça!`, c: 'good' }; } return `Você desafinou no refrão. ${juv() ? 'A ala' : 'O pavilhão'} vaiou, mas com carinho.`; } },
    { t: 'Fazer stand-up', fx: () => { if (B.chance(0.5)) { resp(10); return { t: `Sua piada sobre a comida ${juv() ? 'do refeitório' : 'da cadeia'} derrubou o refeitório de tanto rir.`, c: 'good' }; } resp(-5); return { t: `A piada morreu ali. ${juv() ? B.g('Um interno', 'Uma interna') : B.g('Um detento', 'Uma detenta')} tossiu. Foi o som mais alto da noite.`, c: 'bad' }; } },
    { t: 'Número de mágica: fazer algo sumir', fx: () => { resp(8); B.stat('karma', -1); return { t: 'Você fez sumir o relógio do diretor. Devolveu, claro. Ele ainda está tentando entender como.', c: 'good' }; } }
  ] });

B.ev({ id: 'cr_p_xadrez', min: 14, max: 100, p: 0.1, prison: true, cond: G => !!G.prison,
  icon: '♟️', title: 'Xadrez no xadrez',
  text: () => juv() ? 'Torneio de xadrez na unidade! Na final, você enfrenta o Professor, o educador mais antigo da casa, que jura ter vencido um computador no século passado.' : `Torneio de xadrez no presídio! Na final, você enfrenta ${B.g('o Professor, chefe', 'a Professora, chefona')} do pavilhão, que jura ter vencido um computador no século passado.`,
  choices: [
    { t: 'Jogar pra ganhar', fx: () => { if (B.chance(0.25 + B.skill('xadrez') / 120)) { B.skill('xadrez', 6); resp(15); return { t: `Xeque-mate! ${juv() ? 'O Professor' : B.g('O Professor', 'A Professora')} apertou sua mão: "Tem futuro." ${juv() ? 'A ala inteira bateu palmas.' : 'O pavilhão inteiro bateu nas grades.'}`, c: 'good' }; } B.skill('xadrez', 3); return juv() || B.G.me.g !== 'f' ? 'O Professor te deu xeque-mate em sete lances e explicou cada um com paciência de vovô.' : 'A Professora te deu xeque-mate em sete lances e explicou cada um com paciência de vovó.'; } },
    { t: () => (juv() ? 'Deixar o Professor ganhar' : B.g('Deixar o chefe ganhar', 'Deixar a chefona ganhar')), fx: () => { resp(8); return juv() ? 'Você perdeu de propósito, mas com estilo. O Professor percebeu, riu e passou a te emprestar os livros de xadrez dele.' : `Você perdeu de propósito, mas com estilo. ${B.g('O Professor', 'A Professora')} percebeu e gostou: agora você é protegid${B.o()} ${B.g('dele', 'dela')}.`; } }
  ] });

B.ev({ id: 'cr_p_horta', min: 14, max: 100, p: 0.08, prison: true, cond: G => !!G.prison,
  icon: '🍅', title: () => (juv() ? 'A horta da unidade' : 'A horta do presídio'),
  text: () => `${juv() ? 'A unidade' : 'O presídio'} inaugurou uma horta comunitária. Você ganhou um canteiro e um regador furado.`,
  choices: [
    { t: 'Plantar tomates', fx: () => { B.skill('jardinagem', 6); good(1); return { t: 'Seus tomates ficaram tão bonitos que viraram molho na cantina. A gororoba melhorou 12%.', c: 'good' }; } },
    { t: 'Plantar girassóis', fx: () => { B.skill('jardinagem', 5); B.stat('hap', 5); return { t: juv() ? 'A ala ficou mais colorida e até o monitor mais sério sorriu.' : `O pavilhão ficou mais colorido e até ${B.g('o', 'a')} Armário sorriu.`, c: 'good' }; } },
    { t: 'Esconder chocolate entre as alfaces', fx: () => { if (B.chance(0.5)) { resp(6); return { t: `Seu "hortifrúti de chocolate" virou o comércio mais disputado ${juv() ? 'da ala' : 'do pavilhão'}.`, c: 'good' }; } resp(-5); return { t: `${juv() ? 'O monitor' : 'O guarda'} achou o esconderijo, confiscou o chocolate... e comeu na sua frente.`, c: 'bad' }; } }
  ] });
})();
