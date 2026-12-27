/* BoboLife — sonhos de vida, descobertas da adolescência, tutorial e easter eggs */
'use strict';
(function () {
const B = window.B;
const D = B.sys.dreams = {};
const f = k => B.G.flags[k];
const real = v => v / (B.G.cpi || 1);
const C = () => B.G.career || {};
// gênero do jogador (seguro mesmo sem jogo carregado)
const gg = (m, fe) => (B.G && B.G.me && B.G.me.g === 'f' ? fe : m);

D.LIST = [
  { id: 'rico', icon: '💰', get n() { return gg('Ficar milionário', 'Ficar milionária'); }, chk: G => real(B.netWorth()) >= 1e6 },
  { id: 'famoso', icon: '🌟', get n() { return gg('Ser famoso', 'Ser famosa'); }, chk: G => G.fame >= 70 },
  { id: 'familia', icon: '👨‍👩‍👧‍👦', n: 'Ter uma família grande', chk: G => (f('marriages') || 0) >= 1 && (f('kids') || 0) >= 3 },
  { id: 'viajar', icon: '✈️', n: 'Conhecer o mundo', chk: G => (f('trips') || 0) >= 8 || (f('countries') || 0) >= 2 },
  { id: 'doutor', icon: '📜', n: 'Fazer um doutorado', chk: G => G.edu.level >= 6 },
  { id: 'medico', icon: '🩺', get n() { return gg('Virar médico', 'Virar médica'); }, chk: G => { const d = G.job && B.jobDef(G.job.id); return !!(d && d.req && d.req.major && d.req.major.includes('medicina')); } },
  { id: 'atleta', icon: '⚽', get n() { return gg('Ser jogador de futebol profissional', 'Ser jogadora de futebol profissional'); }, chk: G => C().fb && ['pro', 'aposentado'].includes(C().fb.stage) },
  { id: 'artista', icon: '🎤', n: 'Fazer sucesso na música', chk: G => C().music && C().music.hits >= 1 },
  { id: 'ator', icon: '🎬', n: 'Brilhar na TV ou no cinema', chk: G => C().act && C().act.lvl >= 3 },
  { id: 'politico', icon: '🏛️', get n() { return gg('Ser eleito para um cargo', 'Ser eleita para um cargo'); }, chk: G => C().pol && C().pol.terms >= 1 },
  { id: 'casa', icon: '🏡', n: 'Ter a casa própria quitada', chk: G => G.assets.some(a => a.kind === 'casa' && !a.loan) },
  { id: 'amor', icon: '💘', n: 'Encontrar o amor da vida', chk: G => G.npcs.some(p => p.alive && (p.rel === 'conjuge' || p.rel === 'noivo' || (p.rel === 'namorado' && p.together >= 10)) && p.bond >= 85) },
  { id: 'topo', icon: '💼', n: 'Chegar ao topo da carreira', chk: G => f('topCareer') || f('president') || !!(C().act && C().act.lvl >= 5) || !!(C().music && C().music.hits >= 5) || !!(C().fb && (C().fb.ballon || (C().fb.stage !== 'base' && C().fb.caps >= 30))) },
  { id: 'empresa', icon: '🏪', n: 'Ter um negócio de sucesso', chk: G => (G.biz || []).some(b => real(b.value) >= 1e6) },
  { id: 'cem', icon: '💯', n: 'Viver até os 100 anos', chk: G => G.me.age >= 100 },
  { id: 'bondade', icon: '😇', n: 'Ser uma pessoa muito boa', chk: G => G.karma >= 90 && G.me.age >= 30 },
  { id: 'aventura', icon: '🧗', n: 'Viver aventuras épicas', chk: G => ['everest', 'space', 'worldRecord', 'skydive', 'abducted'].filter(k => f(k)).length + ((G.xp && G.xp.h) || []).length + (G.cx && G.cx.yt >= 3 ? 1 : 0) >= 2 },
  { id: 'genio', icon: '🧠', n: 'Ser a pessoa mais inteligente da sala', chk: G => G.me.int >= 98 }
];
D.def = id => D.LIST.find(d => d.id === id);

// idade máxima para um sonho ainda fazer sentido (atleta aos 75 não dá)
D.MAXAGE = { atleta: 25, doutor: 55, medico: 45, familia: 45, ator: 60, artista: 60, politico: 70, topo: 60, empresa: 70, aventura: 70, viajar: 75 };
D.choose = (G, again) => {
  const a = G.me.age;
  const ok = d => d.id !== G.dream && !(d.id === 'rico' && B.netWorth() >= 1e6) && (!D.MAXAGE[d.id] || a <= D.MAXAGE[d.id]) && (d.id !== 'cem' || a >= 30) && (d.id !== 'amor' || !(B.partner() || G.npcs.some(p => !p.alive && p.rel === 'conjuge'))) && !(() => { try { return d.chk(G); } catch (e) { return false; } })() && !(G.dreamsDone || []).includes(d.id);
  const opts = B.shuffle(D.LIST.filter(ok)).slice(0, 4);
  if (opts.length < 2) return;
  B.popup({
    icon: '🌠', title: again ? 'Um novo sonho?' : 'Seu grande sonho',
    text: again ? 'Você anda pensando no que realmente quer da vida. Qual é o seu sonho agora?' : 'Deitad' + B.o() + ' olhando para o teto, você pensou no futuro. Qual é o seu maior sonho na vida?',
    choices: opts.map(d => ({ t: `${d.icon} ${d.n}`, fx: () => { G.dream = d.id; G.dreamDone = null; B.memory('Sonho: ' + d.n, '🌠'); return { t: `Seu grande sonho agora é: ${d.n[0].toLowerCase() + d.n.slice(1)}. Vá atrás!`, c: 'good' }; } }))
      .concat(again ? [{ t: 'Manter o sonho atual', fx: () => 'Você decidiu seguir firme no seu sonho.' }] : [{ t: 'Ainda não sei...', fx: () => { const f = G.flags; f.dreamNao = (f.dreamNao || 0) + 1; f.dreamAsk = f.dreamNao < 2 ? G.me.age + 4 : 99; return 'Tudo bem não saber ainda. A vida é longa (ou nem tanto).'; } }])
  });
};

B.on('afterYear', G => {
  const a = G.me.age;
  if (!G.dream && a >= 14 && a <= 30 && (!G.flags.dreamAsk || G.flags.dreamAsk <= a) && !G.prison && !G.dead) {
    if (a === 14 || G.flags.dreamAsk === a) { if (a < 17 && B.anoCheio && B.anoCheio(G)) G.flags.dreamAsk = a + 1; else D.choose(G); } // com três popups no ano, a pergunta do sonho espera o seguinte
  }
  if (G.dream && !G.dreamDone && !G.dead) {
    const d = D.def(G.dream);
    let ok = false; try { ok = d && d.chk(G); } catch (e) { }
    if (ok) {
      G.dreamDone = a; (G.dreamsDone = G.dreamsDone || []).push(d.id);
      B.stat('hap', 25);
      const deLuto = G.npcs.some(p => !p.alive && ['mae', 'pai', 'conjuge', 'filho', 'irmao'].includes(p.rel) && p.deathYear === G.year);
      B.log(`🌠 SONHO REALIZADO: ${d.n}! ${deLuto ? 'Num ano de saudade, você queria ter contado para quem faltou.' : 'Você chorou de felicidade.'}`, 'good big');
      B.memory('Realizou o sonho: ' + d.n, '🌠');
      B.incFlag('dreams');
      if (B.ui) { B.ui.toast('Sonho realizado: ' + d.n, '🌠', 'ach'); B.confetti(160); }
    }
  }
  // crise existencial: sonho esquecido
  if (G.dream && !G.dreamDone && a >= 45 && a % 10 === 5 && !G.prison && !G.dead && !G.flags.dreamDe && B.chance(0.6)) { G.flags.dreamDe = (G.flags.dreamDe || 0) + 1; D.choose(G, true); }
}, 94);

// descoberta da orientação na adolescência
B.ev({
  id: 'd_orientacao', min: 13, max: 17, p: 0.3, cond: G => G.me.orient !== 'h', icon: '🌈', dx: 'Contar de quem você gosta', title: 'Descoberta',
  text: G => G.me.orient === 'g' ? `Você percebeu que se sente atraíd${B.o()} por pessoas do mesmo gênero. Tudo faz mais sentido agora.` : 'Você percebeu que se sente atraíd' + B.o() + ' por pessoas de mais de um gênero. Tudo faz mais sentido agora.',
  choices: [
    { t: 'Contar para a família', fx: G => { B.setFlag('out'); const ps = B.parents(); let txt = ''; if (B.chance(0.8)) { ps.forEach(p => B.bond(p, 8)); B.stat('hap', 12); txt = `Sua família te abraçou forte. ${B.npcs('mae').some(p => !p.away) ? 'Sua mãe' : 'Metade da família'} disse que "já sabia", e uma tia quer muito conhecer seu primeiro amor.`; } else { ps.forEach(p => B.bond(p, -6)); B.stat('hap', 2); txt = ps.length > 1 ? 'Seus pais disseram que precisam de um tempo para entender. Mas, no jantar seguinte, já estavam pesquisando sobre o assunto.' : ps.length ? `${B.gp(ps[0], 'Seu pai', 'Sua mãe')} disse que precisa de um tempo para entender. Mas, no jantar seguinte, já estava pesquisando sobre o assunto.` : 'Sua família disse que precisa de um tempo para entender. Mas, no jantar seguinte, já estava pesquisando sobre o assunto.'; } return { t: txt, c: /um tempo/.test(txt) ? '' : 'good' }; } },
    { t: 'Contar só para os amigos', fx: () => { B.friends().forEach(p => B.bond(p, 8)); B.stat('hap', 8); return { t: 'Seus amigos fizeram uma festa surpresa "de boas-vindas". Teve bolo com glitter.', c: 'good' }; } },
    { t: 'Guardar para mim por enquanto', fx: () => { B.stat('hap', 2); return 'Você decidiu que vai contar quando se sentir pront' + B.o() + '. No seu tempo.'; } }
  ]
});

// tutorial e easter eggs no nascimento
B.on('newLife', (G, legacy) => {
  if (!legacy && /^bobo$/i.test(G.me.first)) { G.me.traits = ['fotogenico', 'sortudo']; B.log('Seus pais te batizaram com o nome do jogo. Você é, literalmente, o Bobo desta história. Ganhou sorte e fotogenia de brinde. 🤡', 'good'); B.setFlag('egg_bobo'); }
  if (!legacy && /^(neo|morpheus)$/i.test(G.me.first)) { G.me.int = 100; B.log('Você nasceu e a primeira coisa que fez foi desviar de uma colher em câmera lenta. Inteligência no máximo.', 'good'); }
  if (!legacy && G.me.birth.d === 29 && G.me.birth.m === 2) B.log('Você nasceu num 29 de fevereiro!');
}, 90);
D.tutorial = () => {
  if (B.meta.tut) return;
  B.meta.tut = true; B.saveMeta();
  B.ui.toast('Letra pequena? Dá para aumentar em ☰ → Ajustes.', '🔤'); // o resto está em Como jogar
};

// ficha: seu sonho
D.items = () => {
  const G = B.G;
  if (G.me.age < 14) return [];
  const d = G.dream && D.def(G.dream);
  return [{ h: 'Sonho de vida' }, d ? { icon: d.icon, t: d.n, s: G.dreamDone ? `Realizado aos ${G.dreamDone} anos ✅` : 'Ainda em busca... toque para mudar', hot: !!G.dreamDone, busca: 'sonho sonhos', fn: G.dreamDone ? null : () => { B.ui.close(); D.choose(G, true); B.ui.pump(); } } : { icon: '🌠', t: 'Escolher um sonho', s: 'O que você quer da vida?', busca: 'sonho sonhos', fn: () => { B.ui.close(); D.choose(G); B.ui.pump(); } }];
};
})();
