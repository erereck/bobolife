/* BoboLife — conquistas, selos de vida e desafios */
'use strict';
(function () {
const B = window.B;
const AC = B.sys.ach = {};
const f = k => B.G.flags[k];
const real = v => v / (B.G.cpi || 1);
const C = () => B.G.career || {};

const L = [
  ['aniver1', '🎂', 'Primeiro aninho', 'Complete 1 ano de vida', G => G.me.age >= 1],
  ['maior', '🔞', 'Maior de idade', 'Chegue aos 18 anos', G => G.me.age >= 18],
  ['noventa', '👵', 'Sabedoria anciã', 'Chegue aos 90 anos', G => G.me.age >= 90],
  ['cem', '💯', 'Centenário', 'Chegue aos 100 anos', G => G.me.age >= 100],
  ['medio', '🎓', 'Diploma na mão', 'Termine o Ensino Médio', G => G.edu.level >= 2],
  ['facul', '🎓', 'Bacharel', 'Termine uma faculdade', G => G.edu.level >= 4],
  ['doutor', '📜', 'Doutor(a) de verdade', 'Conclua um doutorado', G => G.edu.level >= 6],
  ['enem900', '📝', 'Nota mil (quase)', 'Tire 900+ no ENEM', G => (f('enemBest') || 0) >= 900],
  ['honras', '🏅', 'Summa cum laude', 'Forme-se com honras', G => f('honors')],
  ['oab', '⚖️', 'Doutor(a) advogado(a)', 'Passe na OAB', G => f('oab')],
  ['concurso', '🏛️', 'Estabilidade', 'Passe em um concurso público', G => f('passouConcurso')],
  ['topo', '🏆', 'Topo da carreira', 'Chegue ao último cargo de uma profissão', G => f('topCareer')],
  ['aposent', '🏖️', 'Merecido descanso', 'Aposente-se', G => f('retired')],
  ['milion', '💰', 'Milionário(a)', 'Tenha patrimônio de R$ 1 milhão (valores de hoje)', G => real(B.netWorth()) >= 1e6],
  ['multi', '💎', 'Multimilionário(a)', 'Patrimônio de R$ 100 milhões', G => real(B.netWorth()) >= 1e8],
  ['bilion', '🤑', 'Bilionário(a)', 'Patrimônio de R$ 1 bilhão', G => real(B.netWorth()) >= 1e9],
  ['jovemrico', '🧒', 'Prodígio financeiro', 'R$ 1 milhão antes dos 25', G => G.me.age <= 25 && real(B.netWorth()) >= 1e6],
  ['semestudo', '🧢', 'Faculdade da vida', 'R$ 10 milhões sem faculdade', G => G.edu.level <= 3 && real(B.netWorth()) >= 1e7],
  ['serasa', '📉', 'Nome sujo', 'Vá parar no Serabobo', G => f('serasa')],
  ['famoso', '⭐', 'Famosinho(a)', 'Alcance 50% de fama', G => G.fame >= 50],
  ['superstar', '🌟', 'Superstar', 'Alcance 90% de fama', G => G.fame >= 90],
  ['viral', '🚀', 'Viralizou', 'Tenha um post viral', G => f('viral')],
  ['milseg', '📱', 'Um milhão!', 'Alcance 1 milhão de seguidores', G => G.followers >= 1e6],
  ['verif', '✅', 'Selo azul', 'Seja verificado(a) no Bobogram', G => G.social && G.social.verified],
  ['cancel', '💀', 'Cancelado(a)', 'Seja cancelado(a) na internet', G => f('canceled')],
  ['namoro', '💘', 'Primeiro amor', 'Comece um namoro', G => (f('partners') || 0) >= 1 || G.npcs.some(p => ['namorado', 'noivo', 'conjuge'].includes(p.rel))],
  ['casou', '💒', 'Felizes para sempre', 'Case-se', G => (f('marriages') || 0) >= 1],
  ['tricasou', '💍', 'Colecionador(a) de alianças', 'Case-se 3 vezes', G => (f('marriages') || 0) >= 3],
  ['divorcio', '📄', 'Partilha de bens', 'Divorcie-se', G => (f('divorces') || 0) >= 1],
  ['traidor', '😈', 'Coração dividido', 'Tenha um caso', G => f('cheater')],
  ['filho', '👶', 'Papai/Mamãe', 'Tenha um filho', G => (f('kids') || 0) >= 1],
  ['familiao', '👨‍👩‍👧‍👦', 'Time de futebol', 'Tenha 6 filhos', G => (f('kids') || 0) >= 6],
  ['avo', '👴', 'Vovô/Vovó', 'Ganhe um neto', G => G.npcs.some(p => p.rel === 'neto')],
  ['bobinder', '🔥', 'Deu match', 'Comece um namoro pelo Bobinder', G => (f('appDates') || 0) >= 1],
  ['pets', '🐾', 'Protetor(a) dos animais', 'Adote 5 pets', G => (f('pets') || 0) >= 5],
  ['preso', '⛓️', 'Atrás das grades', 'Vá preso(a)', G => (f('prisonTimes') || 0) >= 1],
  ['fuga', '🏃', 'Fuga de Alcatraz', 'Fuja da prisão', G => f('escaped')],
  ['banco', '🏦', 'La Casa de Bobo', 'Assalte um banco e escape', G => f('bankRobber')],
  ['mafia', '🕴️', 'Família', 'Entre para a máfia', G => !!G.mafia || f('godfather')],
  ['chefao', '👑', 'O Poderoso Bobão', 'Vire o Chefão da máfia', G => f('godfather')],
  ['vereador', '🗳️', 'Vossa Excelência', 'Vença uma eleição', G => C().pol && C().pol.terms >= 1],
  ['presidente', '🇧🇷', 'Presidente da República', 'Seja eleito(a) presidente', G => f('president')],
  ['impeach', '📉', 'Despejado(a) do Palácio', 'Sofra impeachment', G => f('impeached')],
  ['peneira', '⚽', 'Promessa do futebol', 'Passe numa peneira', G => !!C().fb],
  ['selecao', '🟡', 'Amarelinha', 'Seja convocado(a) para a Seleção', G => f('selecao')],
  ['copa', '🏆', 'Campeão(ã) do mundo', 'Vença a Copa como jogador(a)', G => f('worldCup')],
  ['ballon', '🥇', 'Melhor do mundo', 'Ganhe a Bola de Ouro', G => C().fb && C().fb.ballon >= 1],
  ['hit', '🔥', 'Hitmaker', 'Lance um hit musical', G => C().music && C().music.hits >= 1],
  ['premiomus', '🎶', 'Prêmio Bobo de Música', 'Ganhe um prêmio musical', G => C().music && C().music.awards >= 1],
  ['novela', '📺', 'Protagonista', 'Seja protagonista de novela', G => C().act && C().act.lvl >= 3],
  ['hollywood', '🎬', 'Boboywood', 'Vire estrela de Boboywood', G => C().act && C().act.lvl >= 5],
  ['bbb', '📺', 'Campeão(ã) do BBB', 'Vença o Bobo Brother Brasil', G => f('bbbWin')],
  ['empreend', '🏪', 'Empreendedor(a)', 'Abra um negócio', G => (f('bizOpened') || 0) >= 1],
  ['unicornio', '🦄', 'Unicórnio', 'Sua startup vale bilhões', G => f('unicorn')],
  ['falencia', '🪦', 'Passa-se o ponto', 'Vá à falência', G => (f('bankrupt') || 0) >= 1],
  ['loteria', '🍀', 'Sortudo(a) do ano', 'Ganhe na Mega-Bobo', G => f('lotteryWin')],
  ['cassino', '🎰', 'A casa perdeu', 'Ganhe um prêmio grande no cassino', G => f('bigWin')],
  ['trader', '📈', 'Lobo da Bolsa', 'Lucre R$ 1 milhão numa operação', G => f('bigTrade')],
  ['casa', '🔑', 'Casa própria', 'Compre um imóvel', G => (f('housesBought') || 0) >= 1],
  ['imob', '🏘️', 'Magnata imobiliário', 'Tenha 5 imóveis', G => G.assets.filter(a => a.kind === 'casa').length >= 5],
  ['cnh', '🚗', 'Habilitado(a)', 'Tire a carteira de motorista', G => G.licenses && G.licenses.carro],
  ['viajante', '✈️', 'Passaporte carimbado', 'Faça 10 viagens', G => (f('trips') || 0) >= 10],
  ['mundo', '🌎', 'Cidadão(ã) do mundo', 'More em 3 países diferentes', G => (f('countries') || 0) >= 2],
  ['espaco', '🚀', 'Astronauta amador', 'Vá ao espaço', G => f('space')],
  ['everest', '🏔️', 'Topo do mundo', 'Escale o Everest', G => f('everest')],
  ['recorde', '🏆', 'Livro dos recordes', 'Quebre um recorde mundial', G => f('worldRecord')],
  ['et', '🛸', 'Contato imediato', 'Seja abduzido(a)', G => f('abducted')],
  ['poliglota', '🗣️', 'Poliglota', 'Inglês, espanhol e japonês acima de 70', G => B.skill('ingles') >= 70 && B.skill('espanhol') >= 70 && B.skill('japones') >= 70],
  ['mestre', '🥋', 'Mestre', 'Leve uma habilidade a 100', G => Object.values(G.skills).some(v => v >= 100)],
  ['genio', '🧠', 'Gênio', 'Inteligência 100%', G => G.me.int >= 100],
  ['beleza', '✨', 'Beleza estonteante', 'Aparência 100%', G => G.me.look >= 100],
  ['feliz', '😁', 'Felicidade plena', 'Felicidade 100% depois dos 60', G => G.me.age >= 60 && G.me.hap >= 100],
  ['santo', '😇', 'Santo(a)', 'Karma acima de 95', G => G.karma >= 95],
  ['vilao', '😈', 'Vilão(ã) de novela', 'Karma abaixo de 5', G => G.karma <= 5],
  ['cancer', '🎗️', 'Guerreiro(a)', 'Vença o câncer', G => f('beatCancer')],
  ['doador', '🩸', 'Sangue bom', 'Doe sangue 5 vezes', G => (f('bloodDonations') || 0) >= 5],
  ['volunt', '🤲', 'Coração de ouro', 'Faça trabalho voluntário 5 vezes', G => (f('volunteer') || 0) >= 5],
  ['militar', '🎖️', 'Pronto(a) para servir', 'Sirva o Exército', G => f('militar')],
  ['dinastia', '🌳', 'Dinastia', 'Jogue 3 gerações da mesma família', G => (G.gen || 1) >= 3],
  ['dinastia5', '🏰', 'Linhagem real', 'Jogue 5 gerações', G => (G.gen || 1) >= 5],
  ['plastica', '💉', 'Bisturi amigo', 'Faça 3 cirurgias plásticas', G => (f('plastic') || 0) >= 3],
  ['tattoo', '🐉', 'Pele de galeria', 'Faça 5 tatuagens', G => (f('tattoos') || 0) >= 5],
  ['sonho', '🌠', 'Sonho realizado', 'Realize seu sonho de vida', G => !!G.dreamDone],
  ['bobo', '🤡', 'O verdadeiro Bobo', 'Batize seu personagem com o nome do jogo', G => f('egg_bobo')],
  ['filantropo', '💝', 'Filantropo(a)', 'Doe R$ 1 milhão para caridade', G => (f('donated') || 0) >= 1e6],
  ['processo', '⚖️', 'Causa ganha', 'Vença 3 processos na Justiça', G => (f('suitsWon') || 0) >= 3],
  ['falencia_pessoal', '📉', 'Do pó ao pó', 'Declare falência pessoal', G => (f('personalBankrupt') || 0) >= 1],
  ['tio', '🧸', 'Tio(a) coruja', 'Ganhe um sobrinho', G => G.npcs.some(p => p.rel === 'sobrinho')]
];
const DEATH = [
  ['bizarro', '🫒', 'Morte bizarra', 'Morra de um jeito ridículo', G => /azeitona|sabonete|raio|paraquedas|touro/.test(G.dead.cause)],
  ['rapido', '⚡', 'Viveu rápido', 'Morra antes dos 30', G => G.dead.age < 30],
  ['solteirao', '🧍', 'Solteiro(a) convicto(a)', 'Chegue aos 70 sem nunca casar', G => G.dead.age >= 70 && !(f('marriages') > 0) && !G.npcs.some(p => ['noivo', 'namorado'].includes(p.rel) && (p.together || 0) >= 10)],
  ['herdeiro_gato', '🐈', 'Herança felina', 'Deixe sua fortuna para um gato', G => f('heir') === 'gato' && B.netWorth() > 0]
];
AC.ALL = L.concat(DEATH).map(([id, icon, n, d, chk]) => ({ id, icon, n, d, chk, death: DEATH.some(x => x[0] === id) }));
AC.unlock = id => {
  const a = AC.ALL.find(x => x.id === id); if (!a || B.meta.ach[id]) return;
  B.meta.ach[id] = { t: Date.now(), who: B.G ? B.name(B.G.me) : '' };
  B.saveMeta();
  if (B.G) { B.G.achLife = B.G.achLife || []; B.G.achLife.push(id); }
  if (B.G && B.G.dead) { (B.G.achFim = B.G.achFim || []).push(id); return; } // na despedida não tem aviso nem confete: a porta "O que você construiu" conta (js/ext.js)
  if (B.ui && B.ui.toast) { B.ui.toast(`Conquista: ${B.gx ? B.gx(a.n) : a.n}`, a.icon, 'ach'); B.sfx('ach'); B.confetti(50); }
};
AC.check = (death) => {
  const G = B.G; if (!G || G.god) return;
  for (const a of AC.ALL) {
    if (B.meta.ach[a.id] || (a.death && !death)) continue;
    try { if (a.chk(G)) AC.unlock(a.id); } catch (e) { }
  }
};
B.on('afterYear', () => AC.check(false), 99);

// ---------- selos de vida ----------
AC.titles = G => {
  const nw = real(B.netWorth(G)), o = G.me.g === 'f' ? 'a' : 'o', c = G.career || {};
  const T = [];
  const add = (score, icon, n) => T.push({ score, icon, n });
  if (nw >= 1e9) add(100, '🤑', 'Bilionári' + o); else if (nw >= 1e8) add(85, '💎', 'Magnata'); else if (nw >= 1e6) add(55, '💰', 'Milionári' + o);
  if (nw < -50000) add(40, '📉', 'Endividad' + o);
  if (f('president')) add(98, '🇧🇷', 'Presidente'); else if (c.pol && c.pol.terms) add(60, '🏛️', 'Polític' + o);
  if (f('worldCup')) add(97, '🏆', 'Campeã' + (o === 'a' ? '' : 'o') + ' do mundo'); else if (c.fb && c.fb.ballon) add(92, '🥇', 'Melhor do mundo'); else if (c.fb && c.fb.stage !== 'base' && c.fb.caps >= 30) add(79, '⚽', 'Craque da Seleção'); else if (c.fb && c.fb.stage !== 'base') add(58, '⚽', 'Jogador' + (o === 'a' ? 'a' : '') + ' de futebol');
  if (c.music && c.music.hits >= 3) add(80, '🎤', 'Estrela da música'); else if (c.music && c.music.hits) add(50, '🎵', 'Artista de um hit só');
  if (c.act && c.act.lvl >= 5) add(90, '🎬', 'Estrela de Boboywood'); else if (c.act && c.act.lvl >= 3) add(70, '📺', 'Estrela da TV');
  const cx = G.cx || {}, hu = G.hu || {}, tw = (G.tw || {}).s, dz = G.dz || {};
  if (cx.df || cx.dn) add(82, '🎪', 'Don' + o + ' de circo'); else if (cx.yt >= 5) add(59, '🎪', 'Artista de circo');
  if (hu.lv >= 2) add(hu.es ? 74 : 61, '🎙️', 'Comediante');
  if (tw && tw.ed >= 6) add(53, '📺', 'Apresentador' + (o === 'a' ? 'a' : '') + ' de TV');
  if (dz.ve >= 5) add(47, '🎨', 'Artista plástic' + o);
  if (f('bbbWin')) add(75, '📺', 'Campeã' + (o === 'a' ? '' : 'o') + ' do BBB');
  if (G.fame >= 80) add(78, '🌟', 'Celebridade'); else if (G.fame >= 50) add(48, '⭐', 'Subcelebridade');
  if (f('godfather')) add(88, '👑', (o === 'a' ? 'Chefona' : 'Chefão') + ' da máfia');
  if (G.record.length >= 3) add(65, '⛓️', 'Criminos' + o + ' de carreira'); else if (G.record.length) add(35, '🚔', 'Ex-detent' + o);
  if (f('escaped')) add(62, '🏃', 'Fugitiv' + o);
  if (G.karma >= 90) add(72, '😇', 'Sant' + o); else if (G.karma <= 10) add(66, '😈', 'Vilã' + (o === 'a' ? '' : 'o'));
  if (G.me.int >= 90 && G.edu.level >= 5) add(68, '🧠', 'Gênio');
  if (G.me.look >= 92) add(45, '✨', o === 'a' ? 'Musa' : 'Galã');
  if ((f('kids') || 0) >= 5) add(56, '👨‍👩‍👧‍👦', 'Pai/Mãe de família numerosa'.replace('Pai/Mãe', o === 'a' ? 'Mãe' : 'Pai'));
  if ((f('marriages') || 0) >= 3) add(52, '💍', 'Romântic' + o + ' incorrigível');
  if ((f('trips') || 0) >= 10) add(46, '✈️', 'Viajante');
  if (f('topCareer')) add(50, '💼', 'Workaholic');
  if (f('unicorn')) add(86, '🦄', 'Gênio das startups'); else if ((f('bizOpened') || 0) >= 1 && nw >= 5e6 && (G.biz || []).some(b => B.real(b.value, G) >= 5e5)) add(60, '🏪', 'Empresári' + o + ' de sucesso');
  if (f('lotteryWin')) add(64, '🍀', 'Sortud' + o);
  if (G.me.age >= 100) add(70, '💯', 'Centenári' + o);
  if (G.me.age < 25) add(44, '🕯️', 'Partiu cedo demais');
  if (f('space')) add(54, '🚀', 'Astronauta');
  if (G.edu.level <= 1 && G.me.age >= 30 && nw < 50000) add(20, '🛋️', 'Vagabund' + o + ' profissional');
  if (G.dreamDone) add(57, '🌠', 'Realizou o sonho');
  if (!T.length) add(10, '🌱', 'Vida simples');
  T.sort((a, b) => b.score - a.score);
  return T;
};

// ---------- desafios ----------
AC.CHALLENGES = [
  { id: 'c_pres50', icon: '🇧🇷', n: 'Presidente antes dos 50', chk: G => f('president') && G.me.age <= 50 },
  { id: 'c_bisemfac', icon: '🧢', n: 'Bilionário(a) sem faculdade', chk: G => G.edu.level <= 3 && real(B.netWorth()) >= 1e9 },
  { id: 'c_6kids', icon: '👶', n: 'Ter 6 filhos', chk: G => (f('kids') || 0) >= 6 },
  { id: 'c_100', icon: '💯', n: 'Viver até os 100', chk: G => G.me.age >= 100 },
  { id: 'c_copa', icon: '🏆', n: 'Ser campeão(ã) do mundo', chk: G => f('worldCup') },
  { id: 'c_bbb', icon: '📺', n: 'Vencer o Bobo Brother Brasil', chk: G => f('bbbWin') },
  { id: 'c_fuga', icon: '🏃', n: 'Fugir da prisão', chk: G => f('escaped') },
  { id: 'c_loteria', icon: '🍀', n: 'Ganhar na loteria', chk: G => f('lotteryWin') },
  { id: 'c_3cas', icon: '💍', n: 'Casar 3 vezes', chk: G => (f('marriages') || 0) >= 3 },
  { id: 'c_hollywood', icon: '🎬', n: 'Chegar a Boboywood', chk: G => G.career.act && G.career.act.lvl >= 5 },
  { id: 'c_santo', icon: '😇', n: 'Morrer com karma de santo(a)', chk: G => G.karma >= 95 },
  { id: 'c_chefao', icon: '👑', n: 'Virar o Chefão da máfia', chk: G => f('godfather') },
  { id: 'c_doutor', icon: '📜', n: 'Doutorado antes dos 30', chk: G => G.edu.level >= 6 && G.me.age < 30 },
  { id: 'c_milion18', icon: '🧒', n: 'Milionário(a) aos 18', chk: G => G.me.age <= 18 && real(B.netWorth()) >= 1e6 }
];
B.on('afterYear', G => {
  if (!G.challenge || G.flags.challengeDone) return;
  const c = AC.CHALLENGES.find(x => x.id === G.challenge);
  if (c && c.chk(G)) {
    G.flags.challengeDone = true;
    B.meta.challenges = B.meta.challenges || {}; B.meta.challenges[c.id] = Date.now(); B.saveMeta();
    B.log(`🎯 DESAFIO CONCLUÍDO: ${B.gx ? B.gx(c.n) : c.n}!`, 'good big');
    B.memory('Concluiu o desafio: ' + (B.gx ? B.gx(c.n) : c.n), '🎯');
    if (B.ui) { B.ui.toast('Desafio concluído: ' + (B.gx ? B.gx(c.n) : c.n), '🎯', 'ach'); B.confetti(140); }
  }
}, 98);
})();
