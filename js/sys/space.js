/* BoboLife — carreira especial: Astronauta do Programa Espacial Bobo (PEB). Órbita, estação, Lua e Marte. Estado em G.space */
'use strict';
(function () {
const B = window.B;
const AS = B.sys.space = {};
const UI = () => B.ui;
const esc = s => B.esc(s);

B.css(`.asx{border:2px solid rgba(255,255,255,.25);border-radius:var(--r);padding:12px 14px;margin:16px 0;font-size:14px;text-align:left}
.asx b{font-family:var(--f-t);letter-spacing:.5px}.asx p{margin:6px 0 0;opacity:.9}`);

// ================= dados =================
const NEED = 5; // pontos de treino para virar astronauta
const MAJ = ['engenharia', 'fisica', 'computacao', 'aviacao'];
const SCI = ['Ciências', 'Física e Química', 'Matemática'];
const MIS = [
  { k: 'orbita', icon: '🛰️', n: 'Voo orbital', s: 'Dar umas voltas na Terra', req: null, pay: 40000 },
  { k: 'estacao', icon: '🧪', n: 'Temporada na Estação Espacial Bobo', s: 'Seis meses de experimentos', req: 'orbita', pay: 90000 },
  { k: 'lua', icon: '🌕', n: 'Missão à Lua', s: 'Um pequeno passo para você...', req: 'estacao', pay: 220000 },
  { k: 'marte', icon: '🔴', n: 'Missão a Marte', s: 'Três anos longe de casa', req: 'lua', pay: 0 }
];
const misDef = k => MIS.find(m => m.k === k);
const PH = { ida: 'a caminho de Marte', superficie: 'na superfície de Marte', volta: 'voltando para a Terra' };

// ================= estado =================
const norm = s => {
  if (!s || typeof s !== 'object') return null;
  s.st = s.st || 'civil';
  s.train = s.train | 0;
  s.m = Object.assign({ orbita: 0, estacao: 0, lua: 0, marte: 0 }, s.m && typeof s.m === 'object' ? s.m : {});
  if (s.away && typeof s.away !== 'object') s.away = null;
  if (s.away) { s.away.y = s.away.y | 0; s.away.n = s.away.n || 3; s.st = 'pronto'; }
  s.inSpace = !!s.away; // o avatar desenha capacete de astronauta
  return s;
};
const S = () => (B.G && B.G.space ? norm(B.G.space) : null);
const st = () => norm(B.G.space || (B.G.space = { st: 'civil', train: 0, m: {}, away: null, ticket: false }));
const isAway = G => !!(G && G.space && G.space.away);
const phase = () => { const s = S(), a = s && s.away; return !a ? null : a.y <= 1 ? 'ida' : a.y === 2 ? 'superficie' : 'volta'; };
const total = s => s ? s.m.orbita + s.m.estacao + s.m.lua + s.m.marte : 0;
const misN = n => n === 1 ? "1 missão" : n + " missões";
const inProgram = G => !!(G.space && ['treino', 'pronto'].includes(G.space.st));
const fly = G => !!(G.space && total(norm(G.space)) > 0);
AS.state = S;
AS.away = () => isAway(B.G);
AS.phase = phase;

const reqs = () => {
  const G = B.G, a = G.me.age, why = [], s = S();
  const majors = (G.edu && G.edu.majors) || [];
  const tech = MAJ.some(m => majors.includes(m)) || !!(G.licenses || {}).piloto || !!(G.job && G.job.id === 'astronauta');
  if (!tech) why.push('faculdade de Engenharia, Física, Computação ou Aviação (ou brevê de piloto)');
  if (G.me.hea < 60) why.push('saúde 60%+');
  if (a < 21) why.push('ter 21 anos');
  if (a > 50) why.push('ter até 50 anos');
  if (G.flags.wanted) why.push('não estar foragid' + B.o());
  if (B.inSchool() && G.edu.stage !== 'pos') why.push('terminar os estudos');
  if (s && s.quitY === G.year) why.push('esperar o ano que vem');
  return why;
};

// ================= entrada: prova e sorteio =================
AS.apply = async () => {
  const G = B.G, why = reqs();
  if (why.length) return { t: 'Você ainda não preenche os requisitos: ' + why.join(', ') + '.', icon: '🚫' };
  if (!B.limit('as_apply', 1)) return { t: 'O PEB só abre inscrições uma vez por ano.', icon: '📅' };
  let pool = B.QUIZ.filter(q => SCI.includes(q.cat) && (q.lvl || 1) >= 2);
  if (pool.length < 5) pool = B.QUIZ.filter(q => SCI.includes(q.cat));
  const q = await B.mini.quiz({ title: '🧑‍🚀 Prova do PEB', sub: 'Ciências, física e matemática. Acerte 3 de 5.', n: 5, pool: pool.length >= 5 ? pool : null, time: 18 });
  if (B.G !== G || G.dead) return null;
  const bonus = (G.me.int >= 80 ? 1 : 0) + (G.job && G.job.id === 'astronauta' ? 1 : 0);
  if (q.correct + bonus >= 3) {
    const s = st(); s.st = 'treino'; s.train = 0; s.joined = G.year;
    B.memory('Aprovad' + B.o() + ' no Programa Espacial Bobo', '🧑‍🚀');
    return { t: `Você acertou ${q.correct}/5 e passou no exame médico (o médico só pediu para maneirar no torresmo). Bem-vind${B.o()} ao Programa Espacial Bobo! Agora começa o treinamento.`, icon: '🧑‍🚀', c: 'good big', confetti: true };
  }
  return { t: `Você acertou ${q.correct}/5 e foi reprovad${B.o()}. O examinador explicou, com paciência, que buraco negro não é "um buraco pintado de preto".`, icon: '📝', c: 'bad', keep: true };
};
const winTicket = how => {
  const G = B.G, s = st();
  s.ticket = true; s.st = 'treino'; s.train = 0; s.joined = G.year;
  B.memory('Ganhou uma vaga no espaço ' + how, '🎟️');
  return `VOCÊ GANHOU UMA VAGA NO PROGRAMA ESPACIAL BOBO ${how}! Sem prova, sem diploma: só treinamento pela frente.`;
};
AS.ticket = () => {
  const G = B.G;
  if (G.me.age < 18) return { t: 'O sorteio é só para maiores de 18 anos.', icon: '🎟️' };
  if (G.me.age > 50) return { t: 'O sorteio "Bobo no Espaço" é para quem tem de 18 a 50 anos: o treinamento é puxado. Você pode torcer pelos sorteados, de pijama.', icon: '🎟️' };
  if (!B.limit('as_ticket', 1)) return { t: 'Um bilhete por ano. É a regra (e o bom senso).', icon: '🎟️' };
  if (!B.pay(B.price(50))) return { t: 'Sem dinheiro nem para o bilhete.', icon: '💸' };
  const p = 0.015 + (B.trait('sortudo') ? 0.015 : 0) - (B.trait('azarado') ? 0.007 : 0);
  if (B.chance(p)) return { t: winTicket('no sorteio "Bobo no Espaço"'), icon: '🎟️', c: 'good big', confetti: true };
  return { t: B.pick(['Não foi dessa vez. A vaga ficou com um senhor de Itabuna que tem medo de altura.', 'Bilhete sem prêmio. Pelo menos veio uma raspadinha de brinde (também sem prêmio).', 'Você não ganhou. O sorteado foi um papagaio que estava no colo de um participante. Recorreram.']), icon: '🎟️' };
};

// ================= treinamento =================
const trainDone = () => {
  const s = S();
  if (s && s.st === 'treino' && s.train >= NEED) { s.st = 'pronto'; B.memory('Formou-se astronauta', '🧑‍🚀'); return ` 🎉 TREINAMENTO CONCLUÍDO! Você é astronauta oficial do PEB e está apt${B.o()} para voar.`; }
  return '';
};
AS.centrifuge = async () => {
  const G = B.G, s = st();
  if (!B.limit('as_centri', 1)) return { t: 'Uma centrífuga por ano. Sua labirintite agradece.', icon: '🌀' };
  const r = await B.mini.timing({ title: '🌀 Centrífuga', sub: 'Aguente 8G sem desmaiar: pare no verde!', speed: 1.3, rounds: 2 });
  if (B.G !== G || G.dead) return null;
  s.train += r;
  const t = r >= 2 ? 'Você girou a 8G e saiu sem despentear o cabelo. Os instrutores ficaram com inveja.' : r === 1 ? 'Você aguentou a centrífuga, mas passou o resto do dia andando de lado.' : 'Você desmaiou na centrífuga e sonhou que era uma coxinha num micro-ondas.';
  return { t: t + trainDone(), icon: '🌀', c: r ? 'good' : 'bad', keep: true };
};
AS.pool = () => {
  const s = st();
  if (!B.limit('as_pool', 1)) return { t: 'A piscina do PEB fecha para manutenção (e para você descansar).', icon: '🏊' };
  s.train += 1; B.skill('natacao', 3); B.stat('hea', 2);
  return { t: B.pick(['Treino de caminhada espacial no fundo da piscina, de roupa de astronauta. Parece fácil até a primeira câimbra.', 'Seis horas debaixo d\'água apertando parafusos de mentira. Você saiu enrugad' + B.o() + ' como uva-passa.']) + trainDone(), icon: '🏊', c: 'good' };
};
AS.study = () => {
  const G = B.G, s = st();
  if (!B.limit('as_study', 1)) return { t: 'Seu cérebro já está em órbita de tanto estudar este ano.', icon: '📚' };
  B.stat('int', B.rand(1, 3));
  if (B.chance(G.me.int / 100 + 0.2)) { s.train += 1; return { t: 'Aulas de mecânica orbital e de russo-bobo. Você até entendeu por que o foguete não pode simplesmente "ir reto".' + trainDone(), icon: '📚', c: 'good' }; }
  return { t: 'Você dormiu na aula de mecânica orbital e acordou com a cara grudada numa equação.', icon: '📚', keep: true };
};

// ================= missões =================
const reward = (k, extraFame) => {
  const G = B.G, s = st(), d = misDef(k);
  s.m[k]++; s.lastY = G.year;
  const pay = B.price(d.pay); if (pay) B.money(pay);
  const fame = { orbita: 6, estacao: 8, lua: 15 }[k] + (extraFame || 0);
  B.fame(fame); B.followers(B.rand(2000, 20000) * fame);
  if (!B.flag('space')) B.setFlag('space');
  if (s.m[k] === 1) B.memory({ orbita: 'Foi ao espaço como astronauta', estacao: 'Morou na Estação Espacial Bobo', lua: 'Pisou na Lua' }[k], d.icon);
  if (k === 'lua') B.setFlag('as_lua');
  return pay ? ` Pagamento da missão: ${B.fmt(pay)}.` : '';
};
// morte em missão: primeiro o relato, depois o óbito (antes o diário dizia 'Você morreu' e só então contava o que houve)
const fatal = (cause, t, icon) => { B.log(t, 'bad big'); B.die(cause); return { t, icon, c: 'bad big', nolog: true }; };
const preflight = () => {
  const G = B.G;
  if (G.space && G.space.backY === G.year) return { t: 'Você acabou de voltar de Marte: o médico do PEB exige um ano de readaptação à gravidade (você ainda solta o copo achando que ele vai flutuar).', icon: '🩺' };
  if (G.me.hea < 50) return { t: 'O médico do PEB vetou: saúde abaixo de 50%. Vá se cuidar e volte depois.', icon: '🩺' };
  if (G.me.age >= 61) return { t: 'O PEB agradece, mas acha melhor você comandar as missões aqui de baixo.', icon: '👴' };
  if (B.used('as_mission') >= 1) return { t: 'Uma missão por ano. Foguete não é Ubobo.', icon: '🚀' };
  return null;
};
AS.orbit = async () => {
  const G = B.G, pf = preflight(); if (pf) return pf;
  B.limit('as_mission', 1);
  const r = await B.mini.timing({ title: '🚀 Lançamento', sub: 'Ignição na hora certa: pare no verde!', speed: 1.15 });
  if (B.G !== G || G.dead) return null;
  if (r === 0) { B.stat('hap', -4); return { t: 'Contagem regressiva abortada a 3 segundos do lançamento: alguém deixou a porta do foguete aberta. Missão adiada para o ano que vem.', icon: '🛑', c: 'bad' }; }
  const i = await UI().modal({ icon: '🛰️', title: 'Em órbita!', text: 'Você está dando voltas na Terra a 28 mil km/h. Um alarme apita: um painel solar emperrou. O que fazer?', choices: [{ t: '📡 Deixar o controle da missão resolver' }, { t: '🔧 Sair para consertar', sub: 'Arriscado: glória ou desastre' }, { t: '📸 Tirar selfie com a Terra' }] });
  if (B.G !== G || G.dead) return null;
  let t, extra = r === 2 ? 2 : 0;
  if (i === 1) {
    if (B.chance(0.015)) return fatal('acidente numa caminhada espacial', 'Você saiu para consertar o painel, mas o cabo de segurança não estava preso. Virou lenda do PEB e um pontinho brilhante no céu.', '🌠');
    if (B.chance(0.25)) { B.stat('hea', -B.rand(8, 15)); t = 'Você consertou o painel, mas bateu o capacete três vezes e voltou com um galo espacial.'; }
    else { extra += 5; t = 'Você consertou o painel com fita isolante e um clipe. O controle da missão aplaudiu de pé.'; }
  } else if (i === 2) { B.followers(B.rand(20000, 120000)); t = 'Sua selfie com a Terra ao fundo bombou no Bobogram. A legenda "minha casa 🌍" ganhou prêmio de criatividade.'; }
  else t = 'O controle da missão resolveu o painel em dez minutos. Você passou o resto do voo grudad' + B.o() + ' na janela, sem conseguir falar nada.';
  B.stat('hap', B.rand(8, 14));
  return { t: `${r === 2 ? 'Lançamento perfeito! ' : ''}${t}${reward('orbita', extra)}`, icon: '🛰️', c: 'good', confetti: true };
};
const EXP = [
  ['🌱', 'Plantar feijão no algodão em gravidade zero', 'O feijão cresceu para todos os lados ao mesmo tempo. Virou capa de revista científica.', 'O feijão fugiu do algodão e está até hoje flutuando em algum lugar da estação.'],
  ['🐜', 'Estudar formigas astronautas', 'As formigas construíram um formigueiro em espiral. Os cientistas ficaram de queixo caído.', 'As formigas se organizaram e roubaram todo o seu açúcar em dois dias.'],
  ['🧀', 'Ver se pão de queijo cresce no espaço', 'O pão de queijo cresceu redondinho e flutuante. Descoberta histórica para a culinária mineira!', 'O pão de queijo virou uma bola dura que quicou pela estação por uma semana.'],
  ['💧', 'Fazer uma bolha de água gigante', 'Você fez uma bolha de água do tamanho de uma melancia. O vídeo foi usado em escolas do país inteiro.', 'A bolha estourou no painel de controle. Ninguém morreu, mas o micro-ondas nunca mais foi o mesmo.']
];
AS.station = async () => {
  const G = B.G, pf = preflight(); if (pf) return pf;
  B.limit('as_mission', 1);
  const opts = B.shuffle(EXP).slice(0, 3);
  const i = await UI().modal({ icon: '🧪', title: 'Estação Espacial Bobo', text: 'Você chegou à Estação Espacial Bobo para seis meses de trabalho. Qual experimento vai liderar?', choices: opts.map(e => ({ t: e[0] + ' ' + e[1] })) });
  if (B.G !== G || G.dead) return null;
  const e = opts[B.clamp(i | 0, 0, opts.length - 1)];
  const ok = B.chance(0.6 + G.me.int / 250);
  let t = ok ? e[2] : e[3];
  if (ok) B.stat('int', B.rand(2, 4));
  const j = await UI().modal({ icon: '🛸', title: 'Tempo livre na estação', text: 'Seis meses é muito tempo. Como você passa as horas vagas?', choices: [{ t: '🏃 Esteira todo santo dia' }, { t: '📺 Novela com delay de satélite' }, { t: '🎸 Tocar violão flutuando' }] });
  if (B.G !== G || G.dead) return null;
  if (j === 0) { B.stat('hea', B.rand(3, 6)); t += ' Na folga, esteira todo dia: você voltou com a canela mais forte do que nunca.'; }
  else if (j === 1) { B.stat('hap', B.rand(4, 8)); t += ' Na folga, novela com delay: você descobria o vilão sempre um dia depois do Brasil inteiro.'; }
  else { B.skill('violao', 4); B.followers(B.rand(30000, 200000)); t += ' Seu vídeo tocando violão flutuando viralizou: "Forró pé de serra em gravidade zero".'; }
  B.stat('hap', B.rand(5, 10));
  return { t: t + reward('estacao', ok ? 3 : 0), icon: '🧪', c: 'good' };
};
AS.moon = async () => {
  const G = B.G, pf = preflight(); if (pf) return pf;
  B.limit('as_mission', 1);
  const i = await UI().modal({ icon: '🌕', title: 'Aproximação lunar', text: 'O módulo lunar desce em direção à superfície. Como pousar?', choices: [{ t: '🤖 Piloto automático', sub: 'Seguro' }, { t: '🕹️ Pouso manual', sub: 'Arriscado: mais glória, mais perigo' }] });
  if (B.G !== G || G.dead) return null;
  let t, extra = 0;
  if (i === 1) {
    const r = await B.mini.timing({ title: '🌕 Pouso lunar', sub: 'Pouse suave: pare no verde!', speed: 1.5 });
    if (B.G !== G || G.dead) return null;
    if (r >= 2) { extra = 8; t = 'Pouso manual perfeito, suave como pousar um pudim na mesa. O controle da missão chorou.'; }
    else if (r === 1) { extra = 3; t = 'Pouso manual meio torto, mas inteiro. Uma perna do módulo ficou num buraquinho.'; }
    else {
      if (B.chance(0.04)) return fatal('pouso lunar desastrado', 'O pouso manual não deu certo. O módulo virou uma cratera nova, que hoje leva o seu nome.', '🌑');
      B.stat('hea', -B.rand(10, 18)); t = 'Pouso forçado! O módulo quicou três vezes e parou de lado. Você saiu engatinhando, mas saiu.';
    }
  } else t = 'O piloto automático pousou tranquilo, tocando uma musiquinha de elevador.';
  const flag = (B.COUNTRIES[G.country] || B.COUNTRIES.BR).flag;
  const j = await UI().modal({ icon: '👣', title: 'Na Lua!', text: (st().m.lua ? B.pick(['De volta à Lua! Você desceu a escadinha como quem chega na casa da avó.', 'Mais uma vez na Lua. Sua pegada da última visita continua lá, intacta.', 'Lua de novo. O silêncio continua total, e você já sabe onde fica a melhor vista da Terra.']) : 'Você deu o primeiro passo na Lua. O silêncio é total.') + ' E agora?', choices: [{ t: flag + ' Fincar a bandeira' }, { t: '⚽ Embaixadinha em baixa gravidade' }, { t: '✍️ Escrever seu nome no pó lunar' }, { t: '🪨 Guardar uma pedrinha de lembrança' }] });
  if (B.G !== G || G.dead) return null;
  if (j === 0) { extra += 2; t += ' Você fincou a bandeira. Ela ficou meio torta, mas a foto ficou histórica.'; }
  else if (j === 1) { B.skill('futebol', 3); t += ' Você fez 312 embaixadinhas. A bola subiu tanto que entrou em órbita.'; }
  else if (j === 2) { t += ` Você escreveu "${B.first(G.me)} esteve aqui" no pó lunar. Vai durar milhões de anos. Sem chuva, sem faxina.`; }
  else if (B.chance(0.5)) { B.addItem({ kind: 'item', name: 'Pedrinha lunar', icon: '🪨', value: B.price(50000) }); t += ' Você escondeu uma pedrinha lunar no bolso do traje. Ninguém percebeu.'; }
  else t += ' Você escondeu uma pedrinha no traje, mas o PEB confiscou na volta. Ficou só a saudade.';
  B.stat('hap', B.rand(10, 16));
  return { t: t + reward('lua', extra), icon: '🌕', c: 'good big', confetti: true };
};
AS.mars = async () => {
  const G = B.G, s = st(), pf = preflight(); if (pf) return pf;
  if (s.m.marte) return { t: 'Você já foi a Marte. Deixe um pouco de planeta vermelho para os outros.', icon: '🔴' };
  if (G.me.hea < 60) return { t: 'Para Marte, o PEB exige saúde 60%+. É uma viagem longa.', icon: '🩺' };
  if (G.flags.wanted || G.mafia) return { t: 'A checagem de antecedentes do PEB encontrou umas pendências suas aqui embaixo. Marte vai ter que esperar.', icon: '🗂️' };
  // agenda: emprego, mandato e contrato de jogador acabam na decolagem; o resto (coroa, música, canal...) precisa caber
  const SPc = B.sys.special, keep = SPc && SPc.busy ? SPc.busy(G, 'space').filter(f => !['job', 'pol', 'fb'].includes(f.k)) : [];
  if (keep.length >= ((SPc && SPc.MAX_FULL) || 2)) return { t: `Sua agenda já está lotada com ${keep.map(x => x.n).join(' e ')}. Marte vai ter que esperar.`, icon: '🗓️' };
  if (G.royal && G.royal.st === 'monarch') return { t: 'O Conselho Real vetou: monarca não passa 3 anos fora do planeta.', icon: '👑' };
  if (!await UI().confirm('Missão a Marte', 'A viagem dura 3 anos: um de ida, um na superfície e um de volta. Emprego, mandato, contrato de jogador e matrícula em curso ficam para trás, e quase nada da vida na Terra vai acontecer com você nesse tempo. Partir?', 'Partir para Marte!', 'Agora não', '🔴')) return null;
  if (!B.limit('as_mission', 1)) return null;
  const hadJob = !!G.job;
  if (G.job) B.sys.career.quit(true);
  const r = await B.mini.timing({ title: '🚀 Lançamento para Marte', sub: 'Ignição na hora certa: pare no verde!', speed: 1.2 });
  if (B.G !== G || G.dead) return null;
  if (SPc && SPc.endFor) SPc.endFor(G, ['pol', 'fb', 'edu']);
  s.away = { y: 0, n: 3, y0: G.year }; s.inSpace = true;
  if (G.career) G.career.special = 'Astronauta em missão a Marte';
  B.fame(6);
  B.memory('Partiu para Marte', '🚀');
  return { t: `${r >= 1 ? 'Decolagem impecável!' : 'A contagem regressiva travou no "2" por meia hora, mas vocês decolaram.'} Você partiu para Marte com mais quatro astronautas, 800 pacotes de comida em tubo e um pen drive com todas as novelas do ano.${hadJob ? ' Seu emprego ficou para trás (a chefia disse que "entende", mas não paga).' : ''} Até daqui a 3 anos, Terra!`, icon: '🔴', c: 'good big', confetti: true, keep: true };
};
const comeHome = G => {
  const s = G.space;
  s.away = null; s.inSpace = false; s.m.marte++; s.backY = G.year; s.hero = true;
  if (G.career && G.career.special === 'Astronauta em missão a Marte') G.career.special = null;
  const pay = B.price(400000);
  B.money(pay); B.fame(25); B.followers(B.rand(300000, 3000000)); B.stat('hap', 15);
  B.setFlag('as_marte'); B.setFlag('space');
  B.memory('Voltou de Marte', '🔴');
  B.log(`🌍 Pouso no oceano, resgate de bote e abraço no médico: depois de 3 anos, você voltou de Marte! Bônus de missão: ${B.fmt(pay)}. O mundo inteiro quer saber como é lá em cima.`, 'good big');
};

// ================= ações em Marte (no espaço) =================
AS.callHome = async () => {
  const G = B.G;
  const ps = B.npcs(['mae', 'pai', 'conjuge', 'namorado', 'noivo', 'filho', 'melhoramigo', 'irmao', 'avo']).slice(0, 4);
  if (!ps.length) return { t: 'Você gravou um recado para casa, mas não tinha para quem mandar. Mandou para a operadora de celular, que respondeu com uma promoção.', icon: '📞' };
  if (B.used('as_away') >= 2) return { t: 'A banda de comunicação do mês acabou. Culpa do plano pré-pago da nave.', icon: '📵' };
  const i = await UI().modal({ icon: '📞', title: 'Recado para casa', text: 'A mensagem leva 20 minutos para chegar à Terra. Para quem você manda?', choices: ps.map(p => ({ t: `${B.relName(p)} ${B.first(p)}` })).concat([{ t: 'Deixa pra lá' }]) });
  if (B.G !== G || i == null || i < 0 || i >= ps.length) return null;
  if (!B.limit('as_away', 2)) return null;
  const p = ps[i];
  B.bond(p, B.rand(6, 12)); B.stat('hap', B.rand(3, 6));
  return { t: B.pick([`Você mandou um vídeo para ${B.first(p)} mostrando a Terra pela janela. A resposta chegou 40 minutos depois: um áudio de 9 minutos chorando.`, `${B.first(p)} respondeu seu recado perguntando se você está se agasalhando direito. No espaço. A -270 °C.`, `Você e ${B.first(p)} jogaram uma partida de "adedanha interplanetária" com 20 minutos de delay entre cada letra.`]), icon: '📞', c: 'good' };
};
AS.awayAct = kind => {
  const G = B.G, ph = phase();
  if (!B.limit('as_away', 2)) return { t: 'Por hoje chega: o comandante decretou hora do soninho flutuante.', icon: '😴' };
  if (kind === 'exp') { B.stat('int', B.rand(1, 3)); if (B.chance(0.35)) B.fame(2); return { t: B.pick(ph === 'superficie' ? ['Você coletou amostras de solo marciano. Uma delas parece um pão de queijo fossilizado.', 'Você mediu o vento marciano com um cata-vento de festa junina. A ciência agradece.'] : ['Você testou como a farofa se comporta em gravidade zero. Resultado: farofa em todo lugar, para sempre.', 'Você estudou o efeito da viagem nos seus músculos. Spoiler: eles foram embora antes de você.']), icon: '🔬', c: 'good', keep: true }; } // keep: a missão muda só G.space (sem isso, vira toast e não entra no diário)
  if (kind === 'gym') { B.stat('hea', B.rand(2, 5)); return { t: 'Duas horas de esteira presa por elásticos. Você corre, corre e não sai do lugar. Igual à vida na Terra.', icon: '🏋️', c: 'good', keep: true }; }
  B.stat('hap', B.rand(2, 5));
  return { keep: true, t: ph === 'superficie' ? 'Você viu o pôr do sol azul de Marte. Ninguém na Terra vai acreditar que é azul.' : ph === 'volta' ? 'A Terra vai ficando maior na janela a cada dia. Dá para ver até onde fica a sua cidade (mais ou menos).' : 'Você olhou pela janela e viu a Terra virar um pontinho azul. Deu um aperto no peito e uma vontade danada de comer coxinha.', icon: '🪟', c: 'good' };
};

// ================= aposentadoria e palestras =================
AS.retire = async () => {
  const G = B.G, s = st();
  if (s.away) return null;
  if (!await UI().confirm('Pendurar o capacete?', 'Encerrar sua carreira de astronauta no PEB?', 'Aposentar', 'Ainda não', '🧑‍🚀')) return null;
  s.st = 'aposentado'; s.retY = G.year;
  B.memory('Aposentou-se do Programa Espacial Bobo', '🧑‍🚀');
  return { t: `Você pendurou o capacete depois de ${misN(total(s))}. O PEB te deu uma placa, um bolo em formato de foguete e uma vaga vitalícia no estacionamento.`, icon: '🧑‍🚀', c: 'good', keep: true };
};
AS.quitTraining = async () => {
  const G = B.G, s = st();
  if (!await UI().confirm('Desistir do treinamento?', 'Você vai sair do PEB e perder o progresso do treino.', 'Desistir', 'Continuar', '🚪')) return null;
  s.st = 'civil'; s.train = 0; s.quitY = G.year; s.ticket = false;
  return { t: 'Você devolveu o macacão laranja. Pelo menos aprendeu a comer de cabeça para baixo.', icon: '🚪', keep: true };
};
AS.talk = () => {
  const s = st();
  if (!B.limit('as_talk', 1)) return { t: 'Uma palestra por ano. Sua garganta precisa de oxigênio.', icon: '🎤' };
  const v = B.price(Math.round(B.rand(3000, 7000) * (1 + Math.min(4, total(s)) * 0.5) * (s.m.marte ? 1.5 : 1)));
  B.money(v); B.fame(1);
  return { t: `Você deu uma palestra sobre o espaço ${B.pick(['numa escola pública', 'num congresso de engenharia', 'num cruzeiro para aposentados', 'num evento de coaching (constrangedor)'])} e recebeu ${B.fmt(v)}. Alguém sempre pergunta se a Terra é plana.`, icon: '🎤', c: 'good' };
};

// ================= tela =================
AS.view = () => {
  const G = B.G, s = S(), a = G.me.age;
  const stTxt = !s || s.st === 'civil' ? 'Programa Espacial Bobo' : s.away ? 'Astronauta ' + PH[phase()] : s.st === 'treino' ? 'Astronauta em treinamento' : s.st === 'pronto' ? 'Astronauta do PEB' : 'Astronauta aposentad' + B.o();
  const done = s ? [s.m.orbita && '🛰️', s.m.estacao && '🧪', s.m.lua && '🌕', s.m.marte && '🔴'].filter(Boolean).join(' ') : '';
  const top = `<div class="prof"><div class="pa" style="font-size:50px">${s && s.away ? '🔴' : '🚀'}</div><div><h4>${esc(stTxt)}</h4><p>${s && total(s) ? `${misN(total(s))} ${done}` : 'O céu não é o limite, é o escritório.'}</p><p>Fama: ${G.fame}%</p></div></div>`;
  const items = [];
  if (!s || s.st === 'civil') {
    const why = reqs();
    items.push({ note: 'O PEB procura gente com formação em Engenharia, Física, Computação ou Aviação (ou brevê de piloto), saúde boa e coragem. Ou muita sorte no sorteio.' });
    if (why.length) items.push({ note: '🚫 Falta: ' + esc(why.join(', ')) });
    items.push({ icon: '📝', t: 'Candidatar-se ao PEB', s: 'Prova de ciências (5 questões) e exame médico', dis: why.length > 0, hot: !why.length, fn: why.length ? null : () => UI().act(AS.apply) });
    if (a <= 50) items.push({ icon: '🎟️', t: 'Bilhete "Bobo no Espaço"', s: `${B.fmt(B.price(50))} · sorteia uma vaga por ano`, dis: a < 18, fn: a >= 18 ? () => UI().act(AS.ticket) : null });
  } else if (s.st === 'treino') {
    items.push({ h: 'Treinamento', r: `${Math.min(s.train, NEED)}/${NEED}` });
    items.push({ icon: '🎯', t: 'Progresso do treino', meter: { v: Math.min(100, s.train / NEED * 100) }, r: Math.round(Math.min(100, s.train / NEED * 100)) + '%' });
    items.push({ icon: '🌀', t: 'Centrífuga', s: 'Minijogo · até 2 pontos', fn: () => UI().act(AS.centrifuge) });
    items.push({ icon: '🏊', t: 'Caminhada espacial na piscina', s: '+1 ponto · natação', fn: () => UI().act(AS.pool) });
    items.push({ icon: '📚', t: 'Aulas de mecânica orbital', s: 'Inteligência ajuda', fn: () => UI().act(AS.study) });
    items.push({ icon: '🚪', t: 'Desistir do treinamento', fn: () => UI().act(AS.quitTraining) });
  } else if (s.st === 'pronto' && s.away) {
    const ph = phase();
    items.push({ note: `🔴 Missão a Marte: ano ${Math.max(1, s.away.y)} de ${s.away.n}, ${esc(PH[ph])}. A vida aqui embaixo está em pausa.` });
    items.push({ icon: '📞', t: 'Mandar recado para casa', s: '20 minutos de atraso', fn: () => UI().act(AS.callHome) });
    items.push({ icon: '🔬', t: ph === 'superficie' ? 'Coletar amostras' : 'Fazer experimento', fn: () => UI().act(() => AS.awayAct('exp')) });
    items.push({ icon: '🏋️', t: 'Esteira com elásticos', s: 'Contra a perda de massa óssea', fn: () => UI().act(() => AS.awayAct('gym')) });
    items.push({ icon: '🪟', t: 'Olhar pela janela', fn: () => UI().act(() => AS.awayAct('win')) });
  } else if (s.st === 'pronto') {
    items.push({ h: 'Missões', r: B.used('as_mission') ? 'feita este ano' : '1 por ano' });
    for (const m of MIS) {
      const locked = m.req && !s.m[m.req];
      const doneM = m.k === 'marte' && s.m.marte;
      items.push({ icon: m.icon, t: m.n + (s.m[m.k] ? ` (${s.m[m.k]}x)` : ''), s: locked ? 'Requer: ' + misDef(m.req).n.toLowerCase() : doneM ? 'Missão cumprida!' : m.s, r: m.pay ? B.fmt(B.price(m.pay)) : '', dis: !!(locked || doneM), fn: locked || doneM ? null : () => UI().act(AS[{ orbita: 'orbit', estacao: 'station', lua: 'moon', marte: 'mars' }[m.k]]) });
    }
    items.push({ h: 'Carreira' });
    if (total(s)) items.push({ icon: '🎤', t: 'Dar palestra sobre o espaço', s: 'Dinheiro e um pouco de fama', fn: () => UI().act(AS.talk) });
    items.push({ icon: '🧑‍🚀', t: 'Pendurar o capacete', s: 'Aposentar-se do PEB', fn: () => UI().act(AS.retire) });
  } else {
    items.push({ note: `Aposentad${B.o()} do PEB desde ${s.retY || G.year}. ${misN(total(s))} no currículo.` });
    items.push({ icon: '🎤', t: 'Dar palestra sobre o espaço', s: 'Todo mundo quer ouvir', fn: () => UI().act(AS.talk) });
  }
  return { title: 'Programa Espacial', top, items };
};

B.addMenu('career', { id: 'as_peb', order: 62, min: 16, item: G => {
  const s = G.space ? norm(G.space) : null;
  let sub = 'Do bilhete premiado a Marte';
  if (s && s.away) sub = 'Em missão: ' + PH[phase()];
  else if (s && s.st === 'treino') sub = `Em treinamento · ${Math.min(s.train, NEED)}/${NEED}`;
  else if (s && s.st === 'pronto') sub = `Astronauta · ${misN(total(s))}`;
  else if (s && s.st === 'aposentado') sub = 'Astronauta aposentad' + B.o();
  return [{ h: 'Programa Espacial Bobo' }, { icon: '🚀', t: 'Programa Espacial', s: sub, go: true, hot: !!(s && s.away), fn: () => UI().push(AS.view) }];
} });

// ================= ciclo anual =================
B.on('year', G => {
  const s = G.space; if (!s) return;
  norm(s);
  if (G.prison) return;
  if (s.away) {
    const a = s.away; a.y++;
    if (a.y > a.n) { comeHome(G); return; }
    B.money(B.price(120000));
    B.stat('hea', -B.rand(1, 3));
    if (a.y === 2) { B.log('🔴 Você pisou em Marte! O chão é vermelho, o céu é cor de caramelo e o silêncio é absoluto. Salário de missão depositado lá na Terra.', 'good big'); B.memory('Pisou em Marte', '🔴'); B.setFlag('as_pisou_marte'); }
    else if (a.y === 1) B.log('🚀 Ano 1 da missão: a caminho de Marte. Você já assistiu a todos os filmes da nave duas vezes e sabe o nome de cada parafuso.');
    else B.log('🚀 Ano 3 da missão: voltando para a Terra. A janela agora mostra um pontinho azul que cresce um pouco a cada semana.');
    return;
  }
  if (inProgram(G) && G.me.age >= 61) { s.st = 'aposentado'; s.retY = G.year; B.log('🧑‍🚀 Aos 61, o PEB te aposentou com honras (e um bolo em formato de foguete).', 'good'); }
}, 55);

// enquanto o jogador está em Marte, só eventos do espaço acontecem (os demais ficam para a volta)
const fire0 = B.fireEvent;
if (typeof fire0 === 'function' && !fire0._as) {
  const f1 = function (e, force) {
    const G = B.G;
    if (!force && isAway(G) && e && !String(e.id || '').startsWith('as_') && !e.space) return false;
    return fire0.apply(this, arguments);
  };
  f1._as = true; B.fireEvent = f1;
}

// ================= eventos =================
const free = G => !G.prison && !isAway(G);
B.ev({ id: 'as_sorteio', min: 18, max: 60, p: 0.008, cond: G => free(G) && (!G.space || G.space.st === 'civil'), icon: '🎟️', title: 'Bilhete dourado',
  text: 'Dentro da caixa de cereal "Bobrilhos", entre as bolinhas açucaradas, você encontrou um bilhete dourado: "PARABÉNS! Você ganhou uma vaga no Programa Espacial Bobo!" Tem até um holograma de foguete.',
  choices: [
    { t: 'Aceitar a vaga!', fx: () => ({ t: winTicket('num bilhete de cereal'), c: 'good big' }) },
    { t: 'Vender o bilhete', fx: () => { const v = B.price(80000); B.money(v); return { t: `Um colecionador pagou ${B.fmt(v)} pelo bilhete. Você comprou uma luneta e ficou olhando para o céu, pensativ${B.o()}.`, c: 'good' }; } },
    { t: 'Dar para um dos avós', cond: () => B.npcs('avo').some(a => a.age <= 85), fx: () => { const p = B.pick(B.npcs('avo').filter(a => a.age <= 85)); B.bond(p, 15); B.stat('karma', 6); return { t: `${B.relName(p)} ${B.first(p)} foi para a órbita e voltou dizendo que a Terra é "redondinha igual pão de queijo". Agora só fala disso no grupo da família.`, c: 'good' }; } }
  ] });

B.ev({ id: 'as_vizinho', min: 21, max: 60, p: 0.1, cond: G => free(G) && G.space && G.space.st === 'treino', icon: '🧒', title: 'O foguete do vizinho',
  text: 'O filho do vizinho soube que você está treinando para astronauta e apareceu com um foguete de garrafa PET, bicarbonato e vinagre. "Me ajuda a lançar?"',
  choices: [
    { t: 'Ajudar no lançamento', fx: () => { B.stat('hap', 6); B.stat('karma', 3); return { t: 'O foguete subiu 30 metros e caiu no quintal da Dona Cleide. O menino disse que você é o ídolo dele.', c: 'good' }; } },
    { t: 'Dar uma aula de física', fx: () => { B.stat('int', 2); return 'Você explicou a terceira lei de Newton por 40 minutos. O menino dormiu, e o foguete nem saiu do chão.'; } },
    { t: () => `Dizer que está ocupad${B.o()}`, fx: () => { B.stat('karma', -2); return 'O menino lançou sozinho e o foguete foi mais longe que qualquer coisa que você já lançou.'; } }
  ] });

B.ev({ id: 'as_comida_tubo', min: 18, max: 65, p: 0.12, cond: G => free(G) && inProgram(G),
  fx: () => { B.stat('hap', 1); return '🧑‍🚀 Treinamento de alimentação: você provou feijoada liofilizada em tubo. Tem gosto de saudade com um toque de pasta de dente.'; } });

B.ev({ id: 'as_foto_terra', min: 18, max: 70, p: 0.12, cond: G => free(G) && fly(G), icon: '🌍', title: 'A foto da Terra',
  text: 'Revendo as fotos da sua última missão, você achou uma imagem perfeita: a Terra inteira, azul e branca, flutuando no escuro. O que fazer com ela?',
  choices: [
    { t: 'Postar no Bobogram', fx: () => { B.followers(B.rand(50000, 400000)); B.fame(2); return { t: 'A foto viralizou com a legenda "olha a nossa casinha". Um terraplanista comentou "photoshop" e foi soterrado de respostas.', c: 'good' }; } },
    { t: 'Imprimir e dar para a mãe', cond: () => B.npcs('mae').some(p => !p.away), fx: () => { const p = B.npcs('mae').find(p => !p.away); B.bond(p, 10); return { t: `Sua mãe emoldurou a foto e pendurou na sala, ao lado da sua foto de formatura do prezinho.`, c: 'good' }; } },
    { t: 'Colocar de papel de parede', fx: () => { B.stat('hap', 4); return 'Agora, toda vez que você desbloqueia o celular, lembra que tudo o que existe cabe numa bolinha azul. E que tem 47 mensagens não lidas.'; } }
  ] });

B.ev({ id: 'as_recado', min: 18, max: 80, p: 0.35, once: false, cond: G => isAway(G) && !G.prison,
  setup: () => { const p = B.pick(B.npcs(['mae', 'pai', 'conjuge', 'namorado', 'noivo', 'filho', 'avo', 'melhoramigo'])); return p ? { p } : null; },
  icon: '📼', title: 'Mensagem da Terra',
  text: (G, c) => `Chegou um vídeo ${B.gp(c.p, 'do seu', 'da sua')} ${B.relName(c.p).toLowerCase()}, ${B.first(c.p)}: "Oi! Aqui está tudo bem, o cachorro do vizinho latiu a noite toda e a novela está ótima. Você está comendo direito aí no espaço?"`,
  choices: [
    { t: 'Responder com um vídeo emocionante', fx: (G, c) => { B.bond(c.p, 10); B.stat('hap', 5); return { t: `Você gravou um vídeo com a Terra ao fundo. ${B.first(c.p)} mostrou para o bairro inteiro.`, c: 'good' }; } },
    { t: 'Pedir para gravarem a novela', fx: (G, c) => { B.bond(c.p, 4); B.stat('hap', 3); return `${B.first(c.p)} prometeu gravar todos os capítulos. Na volta, vão ser 600 horas de novela esperando por você.`; } },
    { t: 'Mostrar como se come flutuando', fx: (G, c) => { B.bond(c.p, 6); B.followers(B.rand(1000, 20000)); return `Você comeu uma ervilha flutuante em câmera lenta. ${B.first(c.p)} riu tanto que mandou o vídeo para o grupo da família.`; } }
  ] });

B.ev({ id: 'as_saudade', min: 18, max: 80, p: 0.45, once: false, cond: G => isAway(G) && !G.prison,
  fx: () => { B.stat('hap', -1); return '🛸 ' + B.pick(['Você sonhou com um pão francês quentinho com manteiga e acordou abraçad' + B.o() + ' num tubo de purê.', 'A saudade bateu: você daria tudo por um pastel de feira e um caldo de cana.', 'Você ensinou a tripulação a jogar truco. Agora ninguém mais fala com ninguém.', 'Você tentou fazer brigadeiro em gravidade zero. A cozinha da nave nunca mais foi a mesma.']); } });

B.ev({ id: 'as_aniversario', min: 18, max: 80, p: 0.3, cond: G => isAway(G) && !G.prison,
  fx: () => { B.stat('hap', 3); return `🎂 Seu aniversário de ${B.age()} anos no espaço: bolo em tubo, velinhas de LED (fogo é proibido) e um "parabéns pra você" cantado por quatro astronautas desafinados.`; } });

B.ev({ id: 'as_et', min: 18, max: 80, p: 0.5, cond: G => isAway(G) && !G.prison && phase() === 'superficie' && !G.space.et, icon: '👽', title: 'Contato imediato',
  text: 'Coletando pedras atrás de uma duna, você deu de cara com uma criaturinha verde, do tamanho de um gato, de olhos enormes. Ela inclinou a cabeça, fez "blip" e cheirou sua bota.',
  choices: [
    { t: 'Adotar como bichinho de estimação', fx: G => { G.space.et = true; B.addPet({ species: 'ET marciano', name: B.pick(['Zorg', 'Blip', 'Marcinho', 'Pipoca Espacial']), icon: '👽', maxAge: 300, age: B.rand(3, 12), bond: 85 }); B.setFlag('as_et'); B.memory('Adotou um ET em Marte', '👽'); B.stat('hap', 10); return { t: 'Você escondeu o ET no compartimento de luvas. Ele ronrona em frequência de rádio. Agora você tem um pet marciano!', c: 'good big' }; } },
    { t: 'Dividir um pão de queijo com ele', fx: G => { G.space.et = true; B.setFlag('as_et_amigo'); B.stat('hap', 6); B.stat('karma', 5); return { t: 'O ET provou o pão de queijo, fez "BLIIIP!" de felicidade e voltou para a duna. Diplomacia interplanetária via culinária mineira.', c: 'good' }; } },
    { t: 'Avisar a base', fx: G => { G.space.et = true; B.fame(4); return 'A base pediu uma foto. A foto saiu tremida. Agora tem um fórum inteiro na internet discutindo se aquilo era um ET ou o seu dedo.'; } }
  ] });

B.ev({ id: 'as_tempestade', min: 18, max: 80, p: 0.45, cond: G => isAway(G) && !G.prison && phase() === 'superficie', icon: '🌪️', title: 'Tempestade de areia',
  text: 'Uma tempestade de areia gigante se aproxima da base. O rover "Teimoso", carregado de amostras, ficou lá fora, a 2 km.',
  choices: [
    { t: 'Ficar na base jogando dominó', sub: 'Seguro', fx: () => { B.stat('hap', 3); return 'Vocês passaram três dias jogando dominó enquanto a tempestade uivava. O rover sobreviveu sozinho, só ficou meio empoeirado.'; } },
    { t: 'Sair para salvar o rover', sub: 'Perigoso: risco de vida', fx: () => {
      if (B.chance(0.04)) return fatal('tempestade de areia marciana', 'Você saiu para salvar o rover e a tempestade te levou. O rover voltou sozinho para a base, com as amostras. E com a sua foto colada no painel.');
      if (B.chance(0.35)) { B.stat('hea', -B.rand(8, 15)); return { t: 'Você trouxe o rover de volta, mas com areia até dentro dos ouvidos e uma tosse marciana.', c: 'bad' }; }
      B.fame(6); B.memory('Salvou o rover Teimoso numa tempestade em Marte', '🌪️'); return { t: 'Você trouxe o Teimoso de volta no meio da tempestade. Os cientistas da Terra te chamam de "herói das amostras".', c: 'good' };
    } }
  ] });

B.ev({ id: 'as_mandioca', min: 18, max: 80, p: 0.4, cond: G => isAway(G) && !G.prison && phase() === 'superficie', icon: '🌱', title: 'Horta marciana',
  text: 'A base tem uma estufa experimental e um saquinho de sementes para testar. O que plantar no primeiro canteiro de Marte?',
  choices: [
    { t: 'Mandioca, claro', fx: () => { B.setFlag('as_mandioca'); B.memory('Plantou mandioca em Marte', '🌱'); B.fame(3); return { t: 'A mandioca brotou em solo marciano! Você entrou para a história como a primeira pessoa a plantar mandioca em Marte.', c: 'good' }; } },
    { t: 'Feijão', fx: () => { B.stat('hap', 4); return 'O feijão cresceu tão rápido que um astronauta jurou ter visto um gigante no topo do pé.'; } },
    { t: 'Cacto (para garantir)', fx: () => 'O cacto se adaptou tão bem que agora espeta todo mundo que passa no corredor. Igual ao da sua casa.' }
  ] });

B.ev({ id: 'as_heroi', min: 18, max: 90, p: 0.95, cond: G => free(G) && !!G.space && !!G.space.hero, icon: '🎉', title: 'Recepção triunfal',
  text: G => `${G.city} parou para te receber! Tem carro de bombeiro, banda marcial, faixa escrita "BEM-VIND${B.o().toUpperCase()} DE MARTE" e um tio vendendo camiseta com a sua cara.`,
  choices: [
    { t: 'Fazer um discurso emocionante', fx: G => { G.space.hero = false; B.fame(5); B.memory('Recebid' + B.o() + ' como ' + B.g('herói', 'heroína') + ' em ' + G.city, '🎉'); return { t: 'Você falou sobre a pequenez da Terra vista de longe e a multidão chorou. O prefeito te deu a chave da cidade (que não abre nada).', c: 'good' }; } },
    { t: 'Sambar em cima do carro de bombeiro', fx: G => { G.space.hero = false; B.stat('hap', 10); B.followers(B.rand(100000, 600000)); B.memory('Sambou no desfile de volta de Marte', '🎉'); return { t: 'Seu samba em cima do carro de bombeiro virou meme nacional: "astronauta raiz".', c: 'good' }; } },
    { t: () => `Correr para abraçar a família`, fx: G => { G.space.hero = false; B.parents().forEach(p => B.bond(p, 12)); const pt = B.partner(); if (pt) B.bond(pt, 12); B.stat('hap', 12); B.memory('Reencontrou a família depois de Marte', '🫂'); return { t: 'Você ignorou as câmeras e correu para abraçar a família. A foto do abraço estampou todos os jornais.', c: 'good' }; } }
  ] });

B.ev({ id: 'as_gravidade', min: 18, max: 90, p: 0.7, cond: G => free(G) && !!G.space && G.space.backY != null && G.year - G.space.backY <= 1,
  fx: () => { B.stat('hea', 2); return '🥛 Readaptação à gravidade: você soltou o copo no ar achando que ia flutuar. Três vezes na mesma semana. A louça da casa diminuiu pela metade.'; } });

B.ev({ id: 'as_terraplanista', min: 22, max: 90, p: 0.06, cond: G => free(G) && fly(G), icon: '🌐', title: 'O tio terraplanista',
  text: 'No grupo da família, seu tio mandou um vídeo de 47 minutos "provando" que sua missão espacial foi gravada num estúdio em Goiânia.',
  choices: [
    { t: 'Discutir com argumentos', fx: () => { B.stat('hap', -4); return 'Você mandou fotos, vídeos e cálculos. Ele respondeu com um áudio de 12 minutos e um "pesquise". Empate técnico.'; } },
    { t: 'Mandar a foto da Terra redonda', fx: () => { B.stat('hap', 2); return '"Lente olho de peixe", ele respondeu. Mas a tia curtiu sua foto, e isso já é uma vitória.'; } },
    { t: 'Silenciar o grupo por um ano', fx: () => { B.stat('hap', 5); return 'Paz. Silêncio absoluto. Quase como estar no espaço de novo.'; } }
  ] });

B.ev({ id: 'as_programa_tv', min: 18, max: 85, p: 0.1, cond: G => free(G) && !!G.space && (norm(G.space).m.lua > 0 || G.space.m.marte > 0), icon: '📺', title: 'Convite para a TV',
  text: 'O "Domingão do Bobão" quer você no palco do programa, ao vivo, para contar como é andar na Lua (e participar do quadro de dança).',
  choices: [
    { t: 'Contar causos do espaço', fx: () => { B.fame(4); return { t: 'Você contou da vez em que espirrou dentro do capacete. O auditório gargalhou e a audiência bateu recorde.', c: 'good' }; } },
    { t: 'Demonstrar o andar lunar no palco', fx: () => { B.fame(3); B.followers(B.rand(50000, 300000)); const a = B.pick(B.npcs('avo')); return { t: `Seu "andar lunar" em câmera lenta virou dança de TikBobo. Até ${a ? B.gp(a, 'seu avô', 'sua avó') : 'o porteiro do prédio'} fez.`, c: 'good' }; } },
    { t: 'Recusar: astronauta não dança', fx: () => { B.stat('hap', 2); return 'Você recusou com elegância. Chamaram seu primo no lugar. Ele dançou mal e ficou famoso.'; } }
  ] });

B.ev({ id: 'as_carta', min: 20, max: 85, p: 0.07, cond: G => free(G) && fly(G), icon: '✉️', title: 'Carta de uma fã mirim',
  text: '"Oi, astronauta. Meu nome é Ana Clara, tenho 8 anos e quero ser igual a você. Como faz para ir ao espaço sem a minha mãe deixar?"',
  choices: [
    { t: 'Visitar a escola dela', fx: () => { B.stat('karma', 6); B.stat('hap', 6); return { t: 'Você visitou a escola com o traje espacial. A Ana Clara não parou de sorrir, e a turma inteira agora quer ser astronauta (e um quer ser foguete).', c: 'good' }; } },
    { t: 'Mandar uma foto autografada', fx: () => { B.stat('karma', 3); return 'Você mandou uma foto autografada com a dedicatória: "Estude ciências e obedeça a sua mãe (por enquanto)".'; } },
    { t: 'Deixar a carta para depois', fx: () => { B.stat('karma', -2); return 'A carta ficou na gaveta. Às vezes você lembra dela e sente uma pontinha de culpa.'; } }
  ] });

B.ev({ id: 'as_et_terra', min: 18, max: 120, p: 0.12, once: false, cond: G => free(G) && G.npcs.some(p => p.alive && p.rel === 'pet' && p.species === 'ET marciano'),
  fx: G => { const p = G.npcs.find(x => x.alive && x.rel === 'pet' && x.species === 'ET marciano'); return '👽 ' + B.pick([`${B.first(p)}, seu ET de estimação, comeu o controle remoto e agora muda de canal com a mente.`, `${B.first(p)} aprendeu a assistir novela e chora em todos os finais de capítulo.`, `O veterinário examinou ${B.first(p)} e pediu demissão.`, `${B.first(p)} fez amizade com o gato do vizinho. Os dois ficam olhando para o céu à noite.`]); } });

B.ev({ id: 'as_lixo_espacial', min: 18, max: 90, p: 0.05, cond: G => free(G) && fly(G),
  fx: () => '🛰️ Você descobriu que a luva que perdeu em órbita agora é catalogada oficialmente como lixo espacial. Ela tem até número de registro. Você sente uma ponta de orgulho.' });

// ================= extras: tela de morte, conquistas, selos =================
B.DEATH.push({ id: 'as_registro', order: 41, html: G => {
  const s = G.space; if (!s) return '';
  norm(s);
  if (!total(s)) return '';
  const parts = [];
  if (s.m.orbita) parts.push(`🛰️ ${s.m.orbita} voo(s) orbital(is)`);
  if (s.m.estacao) parts.push(`🧪 ${s.m.estacao} temporada(s) na Estação Espacial Bobo`);
  if (s.m.lua) parts.push('🌕 pisou na Lua');
  if (s.m.marte) parts.push('🔴 foi a Marte e voltou');
  if (s.et) parts.push(G.flags.as_et ? '👽 adotou um ET' : '👽 conheceu um ET');
  if (G.flags.as_mandioca) parts.push('🌱 plantou mandioca em Marte');
  return `<div class="asx"><b>🚀 REGISTRO DO PROGRAMA ESPACIAL BOBO</b><p>${esc(parts.join(' · '))}.</p></div>`;
} });
if (B.sys.ach && Array.isArray(B.sys.ach.ALL)) {
  const A = B.sys.ach.ALL, f = k => B.G.flags[k];
  if (!A.some(a => a.id === 'as_lua')) A.push({ id: 'as_lua', icon: '🌕', n: 'Um pequeno passo', d: 'Pise na Lua como astronauta', chk: () => !!f('as_lua'), death: false });
  if (!A.some(a => a.id === 'as_marte')) A.push({ id: 'as_marte', icon: '🔴', n: 'Marciano(a) honorário(a)', d: 'Volte de uma missão a Marte', chk: () => !!f('as_marte'), death: false });
  if (!A.some(a => a.id === 'as_et')) A.push({ id: 'as_et', icon: '👽', n: 'Pet de outro mundo', d: 'Adote um ET em Marte', chk: () => !!f('as_et'), death: false });
  const t0 = B.sys.ach.titles;
  if (typeof t0 === 'function' && !t0._as) {
    const t1 = G => { const T = t0(G); try { if (G.flags.as_marte) T.push({ score: 87, icon: '🔴', n: B.g('Marciano honorário', 'Marciana honorária') }); else if (G.flags.as_lua) T.push({ score: 77, icon: '🌕', n: 'Pisou na Lua' }); T.sort((a, b) => b.score - a.score); } catch (e) { } return T; };
    t1._as = true; Object.keys(t0).forEach(k => { t1[k] = t0[k]; }); B.sys.ach.titles = t1;
  }
}
})();
