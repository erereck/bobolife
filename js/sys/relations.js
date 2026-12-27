/* BoboLife — relações: profundidade em amor, filhos, pais, irmãos, amigos, sogros, ex e luto (prefixo rl_) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const RL = B.sys.relations = {};

// ---------- helpers ----------
const P$ = x => B.price(x);
const R$ = x => B.fmt(x);
const pickOf = a => (a && a.length ? B.pick(a) : null);
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const dele = p => B.gp(p, 'dele', 'dela');
const o = p => B.gp(p, 'o', 'a');
const seu = p => B.gp(p, 'seu', 'sua');
const quemRel = p => `${seu(p)} ${B.relName(p).toLowerCase()}`;
const quem = p => `${quemRel(p)} ${B.first(p)}`;
const Quem = p => B.cap(quem(p));
const dona = p => (p.g === 'f' ? 'Dona ' : 'Seu ') + p.first;
const gAmor = () => (B.sys.people && B.sys.people.prefG ? B.sys.people.prefG() : (B.me().g === 'm' ? 'f' : 'm'));
const near = (d = 4, lo = 18) => B.clamp(B.age() + B.rand(-d, d), lo, 99);
const temCarro = () => (B.G.assets || []).some(a => a && a.kind === 'carro');
// kids2 (filhos que crescem) é a fonte da verdade sobre a vida do filho: mudança, curso, casamento e netos
const K2 = () => (B.sys && B.sys.kids2) || null;
const podeTerFilho = k => { const K = K2(); return K ? K.parentOk(k) : !!(k && k.married); };
// mora por conta própria (casa, aluguel, república) — ou já é adulto sem pais por perto
const casa = () => { const G = B.G, f = G.flags || {}; return !!(G.home || G.rent || ((f.a_morou_sozinho || f.republica || f.movedOut) && !f.ya_voltou_pais) || (B.age() >= 18 && !B.parents().some(p => !p.away))); };
const yrsMarried = p => (p.married != null ? B.age() - p.married : (p.together || 0));
const spouseOf = s => (s && s.rlInlawOf ? B.npc(s.rlInlawOf) : null);
const isPartner = p => p && ['namorado', 'noivo', 'conjuge'].includes(p.rel);
const MOBILE = ['Cachorro', 'Gato', 'Coelho', 'Porco', 'Cavalo', 'Macaco', 'Papagaio'];

// ---------- onde mora o irmão ----------
// a cidade fica em G.cu.irc (cuidar.js e irmaos.js escrevem). Enquanto é menor, mora com a família; se foi você que se mudou, ele ficou na cidade natal
const IR = B.sys.irmaos = {
  onde: p => { const G = B.G; if (!G || !p || p.rel !== 'irmao') return ''; const c = p.age >= 18 && G.cu && G.cu.irc && G.cu.irc[p.id]; return c || (B.age() >= 18 && G.cd && G.cd.natal) || G.city; },
  perto: p => { const H = B.sys.home; try { return !!p && B.perto(p) && (!H || !H.perto || !!H.perto(B.G, p)); } catch (e) { return !!p && !p.away; } }
};
const perto0 = B.perto, npcs0 = B.npcs;
// o cunhado e o sobrinho pequeno moram na casa do irmão deles: se ele mudou de cidade ou sumiu, a casa inteira está longe
const casaDe = p => (p.rel === 'sobrinho' ? (p.age < 18 && p.ofSib ? B.npc(p.ofSib) : null) : p.rel === 'cunhado' && !p.rlInlawOf ? B.G.npcs.find(s => s.rel === 'irmao' && (p.cunhadoOf === s.id || (p.arS && p.arS === String(s.id).slice(0, 5)))) : null);
B.perto = p => { if (!perto0(p)) return false; if (p.rel === 'irmao') return IR.onde(p) === B.G.city; const s = casaDe(p); return !s || s.rel !== 'irmao' || IR.onde(s) === B.G.city; };
// o irmão que sumiu (G.im.sm) continua na família, só não aparece em almoço, rifa nem foto
B.npcs = k => { const L = npcs0(k), s = k != null && B.G.im && B.G.im.sm; return s ? L.filter(p => p.id !== s) : L; };

// ---------- estado (G.rl) ----------
const st = () => {
  const G = B.G;
  if (!G.rl) {
    G.rl = { v: 1 };
    for (const p of G.npcs) if (!p.alive && p.rlDied == null) p.rlDied = -1; // mortes antigas não contam como "recentes"
  }
  return G.rl;
};
const tagDeaths = G => { for (const p of G.npcs) if (!p.alive && p.rlDied == null) p.rlDied = typeof p.deathYear === 'number' ? p.deathYear : G.year; };
const recentDead = rels => B.G.npcs.filter(p => !p.alive && rels.includes(p.rel) && p.rlDied != null && p.rlDied >= B.G.year - 1);

// seleções comuns
const kidIn = (a, b, f) => pickOf(B.kids().filter(k => k.age >= a && k.age <= b && (!f || f(k))));
const netoIn = (a, b) => pickOf(B.npcs('neto').filter(n => n.age >= a && n.age <= b));
const friend = f => pickOf(B.friends().filter(x => !f || f(x)));
const semAlianca = x => x.cz == null && !(B.G.am && B.G.am.cas && B.G.am.cas[x.id] != null); // cz e am.cas: ano em que o amigo casou (amizades.js)
const withPartner = () => { const p = B.partner(); return p ? { p } : null; };
const inlawSet = g => {
  const p = B.partner(); if (!p) return null;
  const s = pickOf(B.npcs('sogro').filter(x => x.rlInlawOf === p.id && (!g || x.g === g)));
  return s ? { s, p } : null;
};
// cunhado: usa um existente ou cria o irmão/irmã do seu par
const cunhadoSet = () => {
  const ex = pickOf(B.npcs('cunhado').filter(c => c.age >= 18));
  if (ex) return { c: ex };
  const p = B.partner(); if (!p || !['noivo', 'conjuge'].includes(p.rel)) return null;
  const c = B.newNpc({ rel: 'cunhado', age: B.clamp(p.age + B.rand(-7, 7), 18, 90), last: p.last, bond: B.rand(35, 65) });
  c.rlInlawOf = p.id;
  return { c };
};

// ---------- ciclo anual ----------
const makeInlaws = sp => {
  sp.rlInlaws = true;
  // sogros de um casamento anterior saem de cena
  for (const s of B.npcs('sogro')) if (s.rlInlawOf !== sp.id) { s.rel = 'conhecido'; s.rlOldInlaw = true; }
  const made = [], TV = B.sys.travel, fl = B.G.flags, terra = TV && TV.born ? TV.born(B.G) : B.G.country;
  const co = sp.tr_from || (B.COUNTRIES[sp.natalP] ? sp.natalP : '') || (terra !== B.G.country && (sp.met ?? 99) <= B.G.me.age - (fl.tr_fora || 0) ? terra : B.G.country);
  for (const g of ['f', 'm']) {
    const age = sp.age + B.rand(21, 36);
    const alive = age < 60 ? 0.95 : age < 95 ? 0.95 - (age - 60) * 0.026 : 0;
    if (!B.chance(alive)) continue;
    const s = B.newNpc({ rel: 'sogro', country: co, g, age, last: g === 'm' ? sp.last : B.lastName(co), bond: B.rand(35, 70) });
    s.rlInlawOf = sp.id;
    made.push(s);
  }
  if (made.length) B.log(`Com ${B.first(sp)} veio o pacote completo: ${made.map(s => `${B.gp(s, 'o sogro', 'a sogra')}, ${dona(s)} (${s.age} anos)`).join(' e ')}. ${B.freshPick('rl_sogros', ['Bem-vind' + B.o() + ' à família!', 'O grupo da família ganhou mais um membro: você.', 'Prepare o estômago para os almoços de domingo.', 'No primeiro almoço, perguntaram o seu signo e o seu salário, nessa ordem.', 'Você já tem um apelido lá. Ainda não te contaram qual.', 'Na estante da sala tem uma foto com alguém que não é você. Disseram que vão trocar.', 'Perguntaram se você come de tudo. Era uma pergunta séria.', 'Na despedida te deram uma marmita, que ali é o selo de aprovação.'])}`);
};

B.on('newLife', () => { st(); });
B.on('year', G => { st(); tagDeaths(G); }, 15);
B.on('afterYear', G => { if (!G || !G.me) return; st(); tagDeaths(G); });
B.on('year', G => {
  const S = st();
  const pt = B.partner();
  // rompimentos recentes (para a guarda do pet)
  if (S.ptId && (!pt || pt.id !== S.ptId)) {
    const old = B.npc(S.ptId);
    if (old && old.alive && ['ex', 'excon'].includes(old.rel)) { S.breakYear = G.year; S.breakId = old.id; }
  }
  S.ptId = pt ? pt.id : null;
  // sogros chegam com o noivado/casamento
  if (pt && ['noivo', 'conjuge'].includes(pt.rel) && !pt.rlInlaws) makeInlaws(pt);
  exSogros();
  // netos "encomendados"
  for (const k of B.kids()) {
    if (!k.rlBaby || G.year <= k.rlBaby) continue;
    delete k.rlBaby;
    const sp = K2() && K2().spouseOf(k), g = B.chance(0.5) ? 'm' : 'f';
    const n = B.newNpc({ rel: 'neto', g, first: B.freshName(g, G.country), age: 0, last: k.last, av: B.mixAv(k.av, sp ? sp.av : null), bond: B.rand(65, 95) });
    n.parentId = k.id; if (K2()) K2().tagNeto(n, k);
    B.log(`Nasceu ${B.gp(n, 'o', 'a')} bebê de ${B.first(k)}: ${B.gp(n, 'seu neto', 'sua neta')} ${n.first}! Aquele "e os netinhos?" deu resultado. 👶`, 'good');
    B.memory(`Nasceu ${B.gp(n, 'o neto', 'a neta')} ${n.first}`, '👶');
  }
}, 62);
// relação terminou: sogros viram ex-sogros
const exSogros = () => {
  for (const s of B.npcs(['sogro', 'cunhado'])) {
    if (!s.rlInlawOf) continue;
    const sp = B.npc(s.rlInlawOf);
    if (!sp || ['noivo', 'conjuge'].includes(sp.rel)) continue; // quem ficou viúvo mantém os sogros; de ex (mesmo já falecido) eles viram ex-sogros
    const wasSogro = s.rel === 'sogro';
    s.rel = 'conhecido'; s.rlExSogro = wasSogro; s.rlExCunhado = !wasSogro;
    if (wasSogro) B.log(`${dona(s)} agora é ${B.gp(s, 'seu ex-sogro', 'sua ex-sogra')}. ${B.freshPick('rl_exs', ['Ainda curte suas fotos.', 'Saiu do grupo da família com um áudio de despedida de 6 minutos.', 'Pediu de volta a forma de pudim que tinha te emprestado.', 'Continua mandando bom-dia, agora sem flor.', 'Disse que casamento acaba, mas receita de família fica. Pediu a receita de volta.'])}`);
  }
};
B.on('year', exSogros, 14);

// ======================================================================
// AÇÕES POR PESSOA
// ======================================================================
const busy = { t: 'Vocês já fizeram isso este ano. Fica pro ano que vem.', icon: '⏳' };
const lim = (k, p) => B.limit('rl_' + k + '_' + p.id, 1);
const A = (icon, t, fn, s) => ({ icon, t, s, fn: () => B.ui.act(fn) });

// --- vida a dois ---
RL.jantar = p => {
  const c = P$(150);
  if (B.cash() < c) return { t: 'Sem dinheiro nem pro miojo gourmet. Fica pra próxima.', icon: '💸' };
  if (!lim('jantar', p)) return busy;
  B.money(-c);
  const r = Math.random() * 100 + B.skill('culinaria') * 0.6 + (B.trait('romantico') ? 10 : 0);
  if (r > 75) {
    B.bond(p, B.rand(8, 13)); B.stat('hap', B.rand(4, 7)); B.skill('culinaria', 2);
    return { t: `Você preparou ${B.pick(['um risoto de camarão', 'um estrogonofe com batata palha caseira', 'uma moqueca caprichada', 'um macarrão quatro queijos'])} à luz de velas, com playlist e guardanapo de pano. ${B.first(p)} ficou sem palavras — e repetiu duas vezes.`, icon: '🕯️', c: 'good' };
  }
  if (r > 35) {
    B.bond(p, B.rand(4, 8)); B.skill('culinaria', 1);
    return { t: `Jantar surpresa: o arroz grudou um pouquinho e a vela pingou no pudim, mas a intenção salvou a noite. ${B.first(p)} achou a coisa mais fofa do mundo.`, icon: '🍝', c: 'good' };
  }
  B.bond(p, B.rand(2, 5)); B.stat('hap', 2);
  return { t: 'O alarme de incêndio disparou no meio do jantar surpresa. Vocês acabaram comendo pizza na calçada, rindo, enquanto os bombeiros abanavam a fumaça. Romântico do jeito errado — mas romântico.', icon: '🔥' };
};
RL.dr = p => {
  if (!lim('dr', p)) return busy;
  const ok = 0.5 + (B.trait('carismatico') ? 0.15 : 0) - (B.trait('encrenqueiro') ? 0.15 : 0) - (p.bond < 35 ? 0.1 : 0);
  const r = Math.random();
  if (r < ok) {
    B.bond(p, B.rand(6, 12) + (p.bond < 50 ? 3 : 0)); B.stat('hap', 3);
    return { t: `Vocês sentaram pra discutir a relação. ${B.pick(['Teve sinceridade, teve lágrima e teve um "eu também sinto isso". Saíram de mãos dadas.', 'Combinaram de conversar mais e reclamar menos. Até fizeram uma lista na porta da geladeira.', `${B.first(p)} falou coisas que guardava há meses e você ouviu de verdade. Foi a melhor briga que vocês já tiveram.`])}`, icon: '🗣️', c: 'good' };
  }
  if (r < ok + 0.32) {
    B.bond(p, -B.rand(4, 9)); B.stat('hap', -3);
    if (p.rel === 'namorado' && p.bond < 15 && B.chance(0.5)) { p.rel = 'ex'; B.stat('hap', -6); return { t: `A DR saiu do controle e terminou com a frase mais temida: "acho melhor a gente dar um tempo". ${B.first(p)} levou a escova de dentes.`, icon: '💔', c: 'bad' }; }
    return { t: `A DR começou com "a gente precisa se comunicar melhor" e terminou numa briga sobre ${B.pick(['quem esqueceu de tirar a carne do congelador em março', 'o tom do seu "tá bom"', 'aquele joinha seco que você mandou no zap', 'quem passou a senha do Bobflix pra metade do prédio'])}. Ninguém dormiu bem.`, icon: '🗯️', c: 'bad' };
  }
  B.bond(p, 2);
  return { t: `No meio da DR, alguém riu da própria cara séria. ${B.gpar(p, 'Os dois', 'As duas')} caíram na gargalhada e esqueceram o que estavam discutindo. Problema resolvido? Ninguém sabe. Mas o clima melhorou.`, icon: '😂' };
};
RL.serenata = p => {
  if (!lim('serenata', p)) return busy;
  const sk = B.skill('canto') + B.skill('violao') * 0.8 + B.skill('piano') * 0.3;
  const onde = p.rel === 'conjuge' || p.livesWith ? 'na porta do quarto' : `debaixo da janela de ${B.first(p)}`;
  const inst = B.skill('violao') >= 30 ? 'um violão afinado' : 'uma caixinha de som e muita coragem';
  if (sk + B.rand(0, 60) > 85) {
    B.bond(p, B.rand(10, 15)); B.stat('hap', 6); B.skill('canto', 2);
    return { t: `Você fez uma serenata ${onde} com ${inst}. Os vizinhos aplaudiram, um senhor pediu bis e ${B.first(p)} desceu de pantufa.`, icon: '🎸', c: 'good' };
  }
  if (B.chance(0.55)) { B.bond(p, B.rand(3, 6)); B.skill('canto', 1); return { t: `Você cantou ${onde}, desafinad${B.o()} como um pato resfriado. ${B.first(p)} riu tanto que perdoou cada nota errada.`, icon: '🎤', c: 'good' }; }
  B.bond(p, 1); B.stat('hap', -2);
  return { t: `No segundo verso da serenata, um vizinho jogou um balde d'água e o cachorro do prédio começou a uivar junto. ${B.first(p)} filmou tudo. Pelo menos agora vocês têm um vídeo ${p.rel === 'conjuge' ? 'pras bodas' : 'pro casamento'}.`, icon: '🌧️', c: 'bad' };
};
RL.votos = async p => {
  const yrs = yrsMarried(p);
  const opts = [['Cerimônia simples no quintal', 2500], ['Na praia, pé na areia', 12000], ['Festão com a família toda', 40000]];
  const i = await B.ui.modal({ icon: '💒', title: 'Renovar os votos', text: `${B.anos(yrs)} de casamento com ${B.first(p)}. Como vai ser a renovação dos votos?`, choices: opts.map(x => ({ t: `${x[0]} · ${R$(P$(x[1]))}` })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  const c = P$(opts[i][1]);
  if (!B.pay(c)) return { t: 'Não tem dinheiro pra isso agora. O amor aceita parcelamento; o buffet, não.', icon: '💸', c: 'bad' };
  p.rlVows = B.age(); B.bond(p, 10 + i * 4); B.stat('hap', 8 + i * 3);
  B.memory(`Renovou os votos com ${B.first(p)}`, '💒');
  const extra = [`O cachorro levou as alianças até o altar (e quase engoliu uma).`, 'Uma onda levou o sapato do padrinho no meio do "sim".', 'O tio fez um discurso de 40 minutos e a sobrinha dormiu no colo do DJ.'][i];
  return { t: `Você e ${B.first(p)} renovaram os votos depois de ${B.anos(yrs)} ${B.gpar(p, 'juntos', 'juntas')}. ${extra} O "sim" saiu ainda mais convicto que da primeira vez.`, icon: '💒', c: 'good big', confetti: true };
};

// --- criação ---
RL.licao = p => {
  if (!lim('licao', p)) return busy;
  const [mat, top] = B.pick(p.age >= 14
    ? [['física', 'movimento uniformemente variado'], ['química', 'estequiometria'], ['matemática', 'a fórmula de Bhaskara'], ['história', 'a Revolução Francesa']]
    : [['matemática', 'frações'], ['português', 'sujeito e predicado'], ['ciências', 'fotossíntese'], ['geografia', 'o relevo brasileiro']]);
  if (B.chance(0.3 + B.me().int / 200)) {
    p.int = B.clamp(p.int + B.rand(2, 4)); B.bond(p, B.rand(4, 7));
    return { t: `Você ajudou ${B.first(p)} na lição de ${mat}. Explicou ${top} tão bem que ${ele(p)} tirou 10 — e você descobriu que ainda lembra das coisas.`, icon: '📚', c: 'good' };
  }
  if (B.chance(0.55)) { p.int = B.clamp(p.int + 1); B.bond(p, 3); return { t: `Você tentou explicar ${top}, se enrolou tod${B.o()} e, no fim, foi ${B.first(p)} que explicou pra você. Aprendizado em dobro.`, icon: '📚' }; }
  B.bond(p, -2);
  return { t: `Você ajudou ${B.first(p)} na lição de ${mat} com toda a confiança do mundo. Nota: 3. A professora mandou um bilhete: "Por gentileza, não ajude mais."`, icon: '📝', c: 'bad' };
};
RL.seria = p => {
  if (!lim('seria', p)) return busy;
  const tema = B.pick(['o futuro', 'as notas', 'responsabilidade', 'o tempo de tela', 'as amizades', 'respeito dentro de casa']);
  const r = Math.random();
  if (r < 0.45) { B.bond(p, B.rand(6, 10)); p.int = B.clamp(p.int + 1); return { t: `Você chamou ${B.first(p)} pra uma conversa séria sobre ${tema}. Pela primeira vez em meses, ${ele(p)} tirou o fone do ouvido... e falou. Vocês se entenderam de verdade.`, icon: '🧐', c: 'good' }; }
  if (r < 0.8) { B.bond(p, -2); return { t: `Você fez o discurso inteiro sobre ${tema}. ${B.first(p)} respondeu "tá" e "uhum" 23 vezes e voltou pro quarto. Será que entrou alguma coisa?`, icon: '🙄' }; }
  B.bond(p, 4); B.stat('hap', -2);
  return { t: `No meio da conversa séria sobre ${tema}, ${B.first(p)} virou o jogo: "E você, que vive dizendo que vai começar a academia na segunda?" Você ficou sem resposta. Ponto pra ${ele(p)}.`, icon: '😶' };
};
RL.dirigir = p => {
  if (!lim('dirigir', p)) return busy;
  const r = Math.random();
  if (r < 0.5) { p.rlDrive = true; B.bond(p, B.rand(6, 10)); B.stat('hap', 2); return { t: `Domingo de manhã, estacionamento vazio do mercado: você ensinou ${B.first(p)} a dirigir. ${Ele(p)} só deixou o carro morrer 14 vezes. Promissor!`, icon: '🚗', c: 'good' }; }
  if (r < 0.85) { B.bond(p, 3); B.stat('hap', -3); return { t: `${B.first(p)} confundiu o freio com a embreagem, você gritou "FREIA!" em três tons diferentes e agora tem uma veia nova pulsando na testa. Aula 1 de muitas.`, icon: '😱' }; }
  const c = P$(1500); B.money(-c); B.bond(p, -2);
  return { t: `${B.first(p)} deu ré no único poste do estacionamento. ${temCarro() ? 'O conserto do para-choque' : 'O conserto do carro emprestado do vizinho'} custou ${R$(c)}. ${Ele(p)} jura que o poste "apareceu do nada".`, icon: '💥', c: 'bad' };
};
RL.netos = p => {
  if (!lim('netos', p)) return busy;
  const tem = B.npcs('neto').some(n => n.parentId === p.id);
  if (podeTerFilho(p) && B.chance(0.12 + (p.bond > 70 ? 0.05 : 0))) { // neto só de filho casado ou em união estável (20 a 45 anos)
    p.rlBaby = B.G.year; B.stat('hap', 10); B.bond(p, 5);
    return { t: `Você soltou o clássico "${tem ? 'e o próximo netinho?' : 'e os netinhos?'}"... e ${B.first(p)} sorriu: "Ia contar no Natal, mas... vem aí!" Você gritou tão alto que o vizinho veio ver se estava tudo bem.`, icon: '🍼', c: 'good big' };
  }
  if (B.chance(0.5)) { B.bond(p, -4); return { t: `"${tem ? 'E o próximo netinho?' : 'E os netinhos?'}" — ${B.first(p)} revirou os olhos tão forte que deu pra ouvir. "${B.g('Pai', 'Mãe')}, eu mal consigo cuidar de uma planta."`, icon: '🙄' }; }
  B.bond(p, -1); B.stat('hap', 1);
  return { t: `${B.first(p)} respondeu: "Já te dei um neto" e apresentou ${B.pick(['um gato chamado Cleiton', 'um cachorro de suéter', 'uma suculenta muito bem cuidada'])}. Não era bem o que você esperava, mas é fofo.`, icon: '🐾' };
};
RL.passeio = p => {
  const c = P$(250);
  if (B.cash() < c) return { t: 'Sem dinheiro pro passeio. A pracinha é de graça, pelo menos.', icon: '💸' };
  if (!lim('passeio', p)) return busy;
  B.money(-c);
  const lugar = B.pick(['ao zoológico', 'ao parque de diversões', 'ao aquário', 'ao circo', 'ao planetário']);
  if (B.chance(0.72)) {
    B.bond(p, B.rand(7, 12)); B.stat('hap', B.rand(3, 6));
    return { t: `Você levou ${B.first(p)} ${lugar}. ${B.pick([`${Ele(p)} voltou dizendo que vai ser astronauta, domador de leão e dentista. Tudo ao mesmo tempo.`, `${Ele(p)} comeu algodão-doce até ficar com bigode cor-de-rosa.`, `${Ele(p)} dormiu no carro, abraçad${o(p)} no bichinho de pelúcia novo.`])}`, icon: '🎡', c: 'good' };
  }
  B.bond(p, 4); B.stat('hap', -1);
  return { t: `Você levou ${B.first(p)} ${lugar} e ${B.pick([`${ele(p)} vomitou depois da xícara maluca`, `você perdeu ${ele(p)} de vista por cinco minutos — os mais longos da sua vida`, 'choveu e vocês comeram pipoca murcha debaixo de uma marquise'])}. Mesmo assim, ${B.first(p)} disse que foi o melhor dia de todos.`, icon: '🎪' };
};
RL.agrado = p => {
  const v = P$(B.rand(20, 100));
  if (B.cash() < v) return { t: 'Nem um trocadinho sobrando no bolso.', icon: '💸' };
  if (!lim('agrado', p)) return busy;
  B.money(-v); B.npcCash(p, v); B.bond(p, B.rand(6, 10));
  return { t: `Você deu ${R$(v)} escondido pra ${B.first(p)} e sussurrou "não conta pros seus pais". ${B.pick(['Gastou tudo em figurinha.', 'Comprou um presente pra você com metade. Você quase chorou.', 'Contou pros pais em menos de cinco minutos.'])}`, icon: '🤫', c: 'good' };
};

// --- pais e avós ---
RL.almoco = p => {
  const c = P$(180);
  if (B.cash() < c) return { t: `Sem dinheiro pra restaurante. O almoço vai ser na casa ${dele(p)} mesmo — de novo.`, icon: '💸' };
  if (!lim('almoco', p)) return busy;
  if (B.chance(0.3)) { B.bond(p, B.rand(5, 8)); B.stat('hap', 3); return { t: `Na hora da conta, ${B.first(p)} brigou com você pela maquininha. Vocês quase saíram no tapa. ${Ele(p)} venceu, pagou tudo e ainda te mandou pra casa com marmita.`, icon: '🧾', c: 'good' }; }
  B.money(-c); B.bond(p, B.rand(6, 10)); B.stat('hap', 3);
  return { t: `Você levou ${quemRel(p)} pra almoçar num ${B.pick(['rodízio de churrasco', 'restaurante por quilo chique', 'italiano da esquina'])}. ${B.pick([`${Ele(p)} pegou só salada e três sobremesas.`, `${Ele(p)} contou histórias suas de bebê pro garçom.`, `${Ele(p)} disse que a comida "tava boa, mas a minha é melhor".`])}`, icon: '🍽️', c: 'good' };
};
RL.celular = p => {
  if (!lim('celular', p)) return busy;
  const coisa = B.pick(['mandar áudio curto', 'trocar a senha', 'desligar a atualização automática', 'tirar selfie sem o dedo na frente', 'aumentar a letra do zap']);
  const r = Math.random();
  if (r < 0.45) { B.bond(p, B.rand(5, 8)); return { t: `Você ensinou ${B.first(p)} a ${coisa}. ${Ele(p)} aprendeu de primeira e passou o resto do dia se achando.`, icon: '📱', c: 'good' }; }
  if (r < 0.8) { B.bond(p, 3); B.stat('hap', -2); return { t: `Você explicou onze vezes como ${coisa}. Na décima segunda, ${B.first(p)} disse: "Ah, mas no meu não tem esse botão." Tinha.`, icon: '😩' }; }
  B.bond(p, 4); B.stat('hap', 2);
  return { t: `Você ensinou ${B.first(p)} a mandar figurinha. Erro fatal: agora você recebe trinta "Bom dia, Deus abençoe 🌹" por dia, todos com glitter.`, icon: '🌹' };
};
RL.conselho = p => {
  if (!lim('conselho', p)) return busy;
  if (B.chance(0.6)) {
    B.bond(p, B.rand(4, 7)); B.stat('hap', 4); if (B.chance(0.4)) B.stat('int', 1);
    return { t: `Você pediu um conselho para ${B.first(p)}, que disse: ${B.pick(['"Não deixa pra amanhã o que dá pra fazer hoje. A não ser lavar louça."', '"Junta dinheiro, mas não esquece de viver."', '"Quem tem amigo tem tudo."', '"Se não vai importar daqui a cinco anos, não gasta cinco minutos se estressando."'])} Você anotou no celular e nunca mais achou a nota.`, icon: '🧭', c: 'good' };
  }
  B.bond(p, 3); B.stat('hap', 1);
  return { t: `Você pediu um conselho para ${B.first(p)}, que respondeu: ${B.pick([`"Compra dólar." Você tinha perguntado sobre ${B.age() < 14 ? 'a prova de geografia' : 'o seu namoro'}.`, '"Na minha época a gente resolvia isso com chá de boldo."', '"Faz um concurso público." Você tinha perguntado sobre o seu cabelo.'])} Pelo menos rendeu uma risada.`, icon: '🤷' };
};

// --- irmãos, primos, cunhados ---
RL.infancia = p => {
  if (!lim('infancia', p)) return busy;
  const nossas = IR.lembra ? IR.lembra(p) : [], mem = nossas.length && B.chance(0.5) ? B.pick(nossas) : B.freshPick('rl_infancia', ['a vez que vocês quebraram o vaso da vó e culparam o cachorro', 'as brigas pelo controle do videogame', 'a fantasia de Festa Junina costurada com toalha de mesa', 'aquela viagem de carro em que alguém vomitou na serra', 'quando vocês venderam geladinho na porta de casa e comeram o estoque', 'o verão em que só tinha um ventilador, e ele girava', 'a feira de ciências do vulcão que não apagava']);
  if (B.chance(0.8)) { B.bond(p, B.rand(6, 10)); B.stat('hap', 3); return { t: `Você e ${B.first(p)} passaram a tarde lembrando ${mem}. Riram até doer a barriga.`, icon: '📼', c: 'good' }; }
  B.bond(p, -3);
  return { t: `Relembrando ${mem}, vocês descobriram que cada um lembra de um jeito — e a culpa, claro, sempre foi do outro. Briga reaberta, anos depois.`, icon: '😤', c: 'bad' };
};
RL.fofoca = p => {
  if (!lim('fofoca', p)) return busy;
  const alvo = B.pick(['o tio que vende curso de investimento', 'a prima que noivou pela terceira vez', 'quem vai levar a maionese no Natal', 'o namorado novo da tia', 'o primo que "trabalha com internet"']);
  if (B.chance(0.75)) { B.bond(p, B.rand(5, 8)); B.stat('hap', 3); return { t: `Você e ${B.first(p)} passaram uma hora fofocando sobre ${alvo}. Nada une mais uma família do que falar dela.`, icon: '☕', c: 'good' }; }
  B.bond(p, 2); B.stat('hap', -3);
  return { t: `Você e ${B.first(p)} fofocaram sobre ${alvo}... e você mandou o áudio no grupo errado. No grupo da família. Com a pessoa dentro.`, icon: '🙊', c: 'bad' };
};

// --- amigos ---
RL.bola = p => {
  if (!lim('bola', p)) return busy;
  const sport = B.pick(['futebol', 'vôlei', 'futevôlei', 'basquete']);
  B.stat('hea', 2);
  if (B.chance(0.12 + (B.age() > 40 ? 0.1 : 0))) {
    B.stat('hea', -B.rand(3, 7)); B.bond(p, 3);
    return { t: `Você chamou ${B.first(p)} pra jogar ${sport}. Dois minutos de aquecimento e você distendeu um músculo que nem sabia que tinha. ${B.first(p)} te levou pra casa ${B.age() < 18 ? 'no ombro, reclamando do seu peso' : 'de carona'}.`, icon: '🤕', c: 'bad' };
  }
  if (sport === 'futebol') B.skill('futebol', 2);
  if (B.chance(0.5)) { B.bond(p, B.rand(5, 9)); B.stat('hap', 4); return { t: `Você e ${B.first(p)} jogaram ${sport} até escurecer. ${B.pick(['Você fez uma jogada de cinema (pelo menos na sua memória).', 'O placar se perdeu. A resenha, não.', 'Teve até torcida: três crianças e um cachorro.'])}`, icon: '⚽', c: 'good' }; }
  B.bond(p, 4); B.stat('hap', 2);
  return { t: `Você e ${B.first(p)} jogaram ${sport}. Seu time perdeu de ${B.rand(6, 12)} a ${B.rand(0, 3)} e a culpa, claro, foi da bola.`, icon: '🥅' };
};
RL.segredo = p => {
  if (!lim('segredo', p)) return busy;
  const s = B.pick(['que você chora em comercial de margarina', 'que ainda dorme com a luz do corredor acesa', 'que nunca viu aquele filme que todo mundo cita', 'que canta no chuveiro imitando cantora de sertanejo', 'que já fingiu estar sem sinal pra fugir de ligação', 'que tem um nome secreto pra cada planta da casa']);
  const safe = (p.rel === 'melhoramigo' ? 0.85 : 0.6) + (p.bond - 50) / 200;
  if (B.chance(safe)) { B.bond(p, B.rand(8, 12)); B.stat('hap', 3); return { t: `Você contou pra ${B.first(p)} ${s}. ${Ele(p)} guardou segredo e, de quebra, te contou um segredo ainda pior. Amizade selada.`, icon: '🤐', c: 'good' }; }
  B.bond(p, -6); B.stat('hap', -6);
  return { t: `Você contou pra ${B.first(p)} ${s}. Uma semana depois, já sabiam até no ponto de ônibus. ${B.first(p)} jura que "só contou pra uma pessoa". Foram umas quinze.`, icon: '📢', c: 'bad' };
};

// --- passado ---
RL.stalk = p => {
  if (!lim('stalk', p)) return busy;
  const r = Math.random();
  if (r < 0.35) { B.stat('hap', -4); return { t: `Você stalkeou o Bobogram de ${B.first(p)} até as fotos de anos atrás e viu ${ele(p)} com alguém novo na praia. Fechou o app com uma dor existencial e um "nem ligo" muito pouco convincente.`, icon: '📱', c: 'bad' }; }
  if (r < 0.7) { B.stat('hap', 4); return { t: `Você stalkeou o Bobogram de ${B.first(p)}: ${B.pick([`cortou a franja sozinh${o(p)}`, 'virou coach de produtividade', 'posta frase motivacional às 5h da manhã', 'vende curso de como ficar rico (e mora com a mãe)'])}. Você dormiu em paz.`, icon: '😌', c: 'good' }; }
  B.stat('hap', -5); B.bond(p, 2);
  return { t: `Stalkeando o perfil de ${B.first(p)} de madrugada, seu dedo escorregou e você curtiu uma foto de cinco anos atrás. Pânico total. ${B.first(p)} mandou só um "?".`, icon: '😱', c: 'bad' };
};

// --- sogros ---
RL.comida = p => {
  if (!lim('comida', p)) return busy;
  const prato = B.pick(['o feijão tropeiro', 'o salpicão', 'a farofa', 'o bolo de fubá', 'a maionese de domingo', 'o churrasco']);
  const sp = spouseOf(p);
  if (B.chance(0.8)) {
    B.bond(p, B.rand(6, 10)); if (sp && sp.alive) B.bond(sp, 2);
    return { t: `Você elogiou ${prato} de ${dona(p)}. ${Ele(p)} fingiu modéstia por dois segundos e depois te deu a receita, uma marmita e um lugar fixo no coração.`, icon: '😋', c: 'good' };
  }
  B.bond(p, -4);
  return { t: `Você elogiou ${prato} de ${dona(p)}... só que quem fez foi a vizinha. ${dona(p)} sorriu de um jeito que ainda te dá arrepios.`, icon: '😬', c: 'bad' };
};
RL.domingo = p => {
  if (!lim('domingo', p)) return busy;
  const sp = spouseOf(p);
  const r = Math.random();
  if (r < 0.25 && sp && sp.alive) { B.bond(p, 5); B.stat('hap', 4); return { t: `No almoço de domingo, ${dona(p)} tirou o álbum de fotos e mostrou ${B.first(sp)} de fralda na piscininha, aos dois anos. Você ganhou munição pra vida toda.`, icon: '📸', c: 'good' }; }
  if (r < 0.6) { B.bond(p, 3); B.stat('hap', -2); return { t: `Almoço de domingo na casa de ${dona(p)}: entre o arroz e a sobremesa, você respondeu ${B.pick(['"e o netinho, quando vem?"', '"e esse emprego aí, paga bem?"', '"ainda tá com aquele carro?"'])} umas cinco vezes. Interrogatório com farofa.`, icon: '🍗' }; }
  B.bond(p, B.rand(5, 8)); B.stat('hap', 3); B.stat('hea', -1);
  return { t: `Almoço de domingo na casa de ${dona(p)}: quatro tipos de carne, três de maionese e a frase "come mais, tá magr${B.o()}". Você saiu rolando — e muito amad${B.o()}.`, icon: '🍖', c: 'good' };
};

// --- lista de ações por pessoa (sem duplicar P.actionsFor) ---
RL.actionsFor = p => {
  const a = B.age(), r = p.rel, out = [];
  let h = 'Momentos';
  if (isPartner(p) && a >= 14) {
    h = 'Vida a dois';
    if (a >= 16) out.push(A('🍝', 'Jantar romântico surpresa', () => RL.jantar(p), R$(P$(150))));
    out.push(A('🗣️', 'Discutir a relação (DR)', () => RL.dr(p)));
    out.push(A('🎸', 'Fazer uma serenata', () => RL.serenata(p)));
    if (r === 'conjuge' && yrsMarried(p) >= 10 && (p.rlVows == null || a - p.rlVows >= 10)) out.push(A('💒', 'Renovar os votos', () => RL.votos(p), `${B.anos(yrsMarried(p))} de casados`));
  }
  if (['filho', 'enteado'].includes(r) && a >= 18) {
    h = 'Criação';
    if (p.age >= 6 && p.age <= 17) out.push(A('📚', 'Ajudar na lição de casa', () => RL.licao(p)));
    if (p.age >= 13 && p.age <= 19) out.push(A('🧐', 'Ter uma conversa séria', () => RL.seria(p)));
    if (p.age >= 17 && p.age <= 22 && !p.rlDrive) out.push(A('🚗', 'Ensinar a dirigir', () => RL.dirigir(p)));
    if (r === 'filho' && p.age >= 25 && a >= 42 && !p.rlBaby) out.push(A('👶', 'Pedir netos', () => RL.netos(p)));
  }
  if (r === 'neto') h = B.g('Coisas de vovô', 'Coisas de vovó');
  if (r === 'sobrinho') h = B.g('Coisas de tio', 'Coisas de tia');
  if (r === 'afilhado') h = B.g('Coisas de dindo', 'Coisas de dinda');
  if (['filho', 'enteado', 'neto', 'sobrinho', 'afilhado'].includes(r) && p.age >= 3 && p.age <= 12 && a >= 18) out.push(A('🎡', 'Passeio especial', () => RL.passeio(p), R$(P$(250))));
  if (r === 'neto' && p.age >= 4 && p.age <= 17 && a >= 40) out.push(A('🤫', 'Dar um dinheirinho escondido', () => RL.agrado(p)));
  if (['mae', 'pai', 'avo', 'padrasto'].includes(r) && !p.away) {
    h = 'Em família';
    if (a >= 18) out.push(A('🍽️', 'Levar para almoçar no domingo', () => RL.almoco(p), R$(P$(180))));
    if (p.age >= 55 && a >= 12) out.push(A('📱', 'Ensinar a usar o celular', () => RL.celular(p)));
    if (a >= 10) out.push(A('🧭', 'Pedir conselho', () => RL.conselho(p)));
  }
  if (r === 'irmao' && a >= 14 && p.age >= 14) { h = 'Em família'; out.push(A('📼', 'Relembrar a infância', () => RL.infancia(p))); }
  if (['irmao', 'primo', 'cunhado'].includes(r) && a >= 12 && p.age >= 12) { h = 'Em família'; out.push(A('☕', 'Fofocar sobre a família', () => RL.fofoca(p))); }
  if (['amigo', 'melhoramigo'].includes(r)) {
    h = 'Amizade';
    if (a >= 8 && a <= 65 && p.age >= 8 && p.age <= 65) out.push(A('⚽', 'Chamar pra jogar bola', () => RL.bola(p)));
    if (a >= 10 && p.age >= 10) out.push(A('🤐', 'Contar um segredo', () => RL.segredo(p)));
  }
  if (['ex', 'excon'].includes(r) && a >= 14) { h = 'Passado'; out.push(A('🕵️', 'Stalkear o Bobogram', () => RL.stalk(p))); }
  if (r === 'sogro' && a >= 16) {
    h = B.gp(p, 'Com o sogro', 'Com a sogra');
    out.push(A('😋', 'Elogiar a comida', () => RL.comida(p)));
    out.push(A('🍖', `Almoço de domingo na casa ${dele(p)}`, () => RL.domingo(p)));
    if (p.age >= 55) out.push(A('📱', 'Ensinar a usar o celular', () => RL.celular(p)));
  }
  return out.length ? [{ h }, ...out] : null;
};
B.addMenu('person', { id: 'rl_person', order: 30, cond: (G, p) => !!(p && p.alive && p.rel !== 'pet'), item: (G, p) => RL.actionsFor(p) });

// ======================================================================
// EVENTOS — SOGROS E CUNHADOS
// ======================================================================
B.ev({
  id: 'rl_sogra_visita', min: 20, max: 80, p: 0.05,
  setup: () => { const x = inlawSet(); return x && ['conjuge', 'noivo'].includes(x.p.rel) && casa() ? x : null; },
  icon: '🧳', dx: (G, c) => (c.s && c.s.g === 'm' ? 'A visita surpresa do sogro' : 'A visita surpresa da sogra'), title: 'Visita surpresa',
  text: (G, c) => `Domingo, 7h da manhã, a campainha toca. É ${dona(c.s)}, ${quemRel(c.s)}, com uma mala, um isopor e a frase: "Vim passar uns diazinhos!" Ninguém sabe quantos dias cabem num "diazinhos".`,
  choices: [
    { t: 'Receber com café e bolo', fx: (G, c) => { B.bond(c.s, 8); B.bond(c.p, 4); B.stat('hap', -2); return { t: `Você passou um café, cortou o bolo e ouviu histórias por quatro dias. ${dona(c.s)} foi embora elogiando você pra família inteira — e reorganizou sua cozinha toda. Você nunca mais achou o abridor de latas.`, c: 'good' }; } },
    { t: 'Fingir que não tem ninguém em casa', sub: 'arriscado', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 3); return 'Vocês ficaram deitados no chão da sala, em silêncio, por 40 minutos. Funcionou. A adrenalina foi melhor que a de qualquer filme.'; } B.bond(c.s, -12); B.bond(c.p, -6); return { t: `${dona(c.s)} ligou pro seu celular — que tocou alto, do outro lado da porta. Climão eterno.`, c: 'bad' }; } },
    { t: (G, c) => `Deixar ${B.first(c.p)} resolver`, fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.p, 3); return `${B.first(c.p)} convenceu ${dona(c.s)} a ficar só o fim de semana. Diplomacia nível ONU.`; } B.bond(c.p, -5); B.stat('hap', -4); return { t: `${B.first(c.p)} disse "claro, fica o quanto quiser". ${Ele(c.s)} ficou três semanas.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_sogra_palpite', min: 20, max: 70, p: 0.06,
  setup: () => { const x = inlawSet(); const k = kidIn(0, 10); return x && k ? Object.assign(x, { k, what: B.pick([k.age <= 2 ? 'a papinha' : 'o lanche', k.age <= 6 ? 'o banho' : 'a lição de casa', 'uma bronca']) }) : null; },
  icon: '👵', title: 'Palpite de avó',
  text: (G, c) => `${dona(c.s)} assistiu você dar ${c.what} em ${B.first(c.k)} e soltou: "Na minha época a gente fazia diferente... e olha como ${B.first(c.p)} ficou ótim${o(c.p)}!"`,
  choices: [
    { t: 'Agradecer e fazer do seu jeito', fx: (G, c) => { B.stat('hap', 2); B.bond(c.s, -1); return 'Você sorriu, disse "vou pensar nisso" e continuou fazendo exatamente igual. Técnica milenar de sobrevivência familiar.'; } },
    { t: (G, c) => `Deixar fazer do jeito ${dele(c.s)}`, fx: (G, c) => { B.bond(c.s, 8); B.bond(c.k, 2); if (B.chance(0.5)) { B.stat('hap', -2); return `Do jeito ${dele(c.s)}... funcionou. Você vai fingir que não viu.`; } B.stat('hap', -4); return { t: `Do jeito ${dele(c.s)}, ${B.first(c.k)} comeu açúcar até as 22h e não dormiu. Mas ${B.gp(c.s, 'o vovô', 'a vovó')} saiu de lá mais feliz que nunca.`, c: 'bad' }; } },
    { t: 'Responder com um artigo científico', fx: (G, c) => { B.bond(c.s, -8); B.bond(c.p, -3); B.stat('hap', 3); return { t: `Você mandou um PDF de 40 páginas no zap de ${dona(c.s)}. Recebeu de volta um áudio de seis minutos que começava com "olha, ${B.g('meu filho', 'minha filha')}...".`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_receita_disputada', min: 20, max: 85, p: 0.05,
  setup: () => { const x = inlawSet('f'), m = B.npcs('mae')[0], H = B.sys.home, vem = p => !H || !H.perto || H.perto(B.G, p); return x && m && vem(m) && vem(x.s) ? Object.assign(x, { m }) : null; }, // as duas na mesma mesa: só se moram no mesmo país que você
  icon: '🥗', title: 'A guerra do salpicão',
  text: (G, c) => `Ceia de Natal. Sua mãe e ${dona(c.s)} trouxeram o MESMO salpicão. As duas juram que a receita é "de família". A mesa ficou em silêncio. Todos os olhos viraram pra você.`,
  choices: [
    { t: 'O da minha mãe é melhor', fx: (G, c) => { B.bond(c.m, 6); B.bond(c.s, -10); B.bond(c.p, -4); return { t: `Sua mãe sorriu vitoriosa. ${B.first(c.p)} passou o resto da ceia comendo farofa em silêncio. A guerra fria do salpicão começou.`, c: 'bad' }; } },
    { t: (G, c) => `O de ${dona(c.s)} é melhor`, fx: (G, c) => { B.bond(c.s, 10); B.bond(c.p, 4); B.bond(c.m, -8); return { t: 'Sua mãe disse "tá bom" num tom que congelou o peru. Você vai ouvir sobre isso até o fim dos tempos.', c: 'bad' }; } },
    { t: 'Comer os dois e declarar empate técnico', fx: (G, c) => { B.stat('hea', -2); B.stat('hap', 2); B.bond(c.m, 2); B.bond(c.s, 2); return 'Você comeu dois pratos de cada e declarou empate. Diplomacia perfeita. Seu estômago não concordou.'; } },
    { t: 'Revelar que as duas copiaram da caixinha de creme de leite', sub: 'arriscado', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 6); B.bond(c.m, 3); B.bond(c.s, 3); return { t: 'Silêncio... e as duas caíram na risada. Era verdade. Nasceu uma amizade improvável entre as duas.', c: 'good' }; } B.bond(c.m, -6); B.bond(c.s, -6); return { t: 'As duas se uniram contra você. Pela primeira vez na história, concordaram em alguma coisa.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_sogro_churrasco', min: 20, max: 75, p: 0.05,
  setup: G => { const x = inlawSet('m'); return x && x.p.married != null && G.me.age - x.p.married > 12 ? null : x; }, // teste de nora depois de vinte anos de casados, não
  icon: '🥩', title: 'O teste da picanha',
  text: (G, c) => `Churrasco na casa ${B.npcs('sogro').length > 1 ? 'dos seus sogros' : 'do seu sogro'}. ${dona(c.s)} te entregou a faca e a picanha: "Corta aí pra gente." A conversa parou. É o teste definitivo de ${B.g('genro', 'nora')}.`,
  choices: [
    { t: 'Cortar contra a fibra, com confiança', fx: (G, c) => { if (B.skill('culinaria') > 20 || B.chance(0.5)) { B.bond(c.s, 12); B.stat('hap', 4); return { t: `Fatias perfeitas. ${dona(c.s)} te olhou como quem olha um filho. Agora você tem lugar cativo do lado da churrasqueira.`, c: 'good' }; } B.bond(c.s, -5); return { t: `Você cortou a favor da fibra. A picanha virou chiclete. ${dona(c.s)} suspirou como quem perde a fé na humanidade.`, c: 'bad' }; } },
    { t: 'Devolver a faca com respeito', fx: (G, c) => { B.bond(c.s, 3); return `"Esse reino é seu, ${dona(c.s)}." Ele gostou da humildade. Você continua no banco de reservas da churrasqueira.`; } },
    { t: 'Sugerir abacaxi com canela', fx: (G, c) => { if (B.chance(0.4)) { B.bond(c.s, 6); return 'Ele torceu o nariz... e depois comeu seis pedaços. "Não conta pra ninguém."'; } B.bond(c.s, -8); return { t: 'Ele ficou dez segundos em silêncio e voltou a virar a linguiça sem dizer nada. A conversa acabou ali.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_sogra_chave', min: 22, max: 75, p: 0.04,
  setup: () => { const x = inlawSet(); return x && x.p.rel === 'conjuge' && casa() ? x : null; },
  icon: '🔑', title: 'A cópia da chave',
  text: (G, c) => `${dona(c.s)} pediu uma cópia da chave da sua casa "pra emergências". ${B.first(c.p)} já disse que sim antes de você abrir a boca.`,
  choices: [
    { t: 'Entregar a chave', fx: (G, c) => { B.bond(c.s, 8); if (B.chance(0.5)) { B.stat('hap', -2); return `Na terça seguinte você chegou em casa e ${dona(c.s)} tinha ${B.pick(['lavado suas cortinas', 'trocado os móveis de lugar', 'deixado uma lasanha e um bilhete com críticas à sua geladeira', 'regado a sua planta de plástico'])}. Emergência, segundo ${ele(c.s)}.`; } return `${Ele(c.s)} nunca usou a chave. Avisou que não usou, em três domingos diferentes. Como sabia que você tinha trocado o tapete, não explicou.`; } },
    { t: 'Dar uma chave que não abre nada', sub: 'malandragem', fx: (G, c) => { B.stat('karma', -2); B.stat('hap', 3); if (B.chance(0.3)) { B.bond(c.s, -15); return { t: `${dona(c.s)} tentou usar a chave num domingo. Não abriu. ${Ele(c.s)} sabe. ${Ele(c.s)} sempre sabe.`, c: 'bad' }; } return `${dona(c.s)} guardou a chave falsa no chaveiro com todo o carinho. No Natal, mostrou para a família inteira: "é da casa deles". Você serviu mais arroz e não olhou para ninguém.`; } },
    { t: 'Negar com jeitinho', fx: (G, c) => { B.bond(c.s, -6); B.bond(c.p, -3); return { t: `"Imagina, não precisa se incomodar!" ${dona(c.s)} entendeu o recado. E vai lembrar disso em todo aniversário.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_sogros_bodas', min: 22, max: 75, p: 0.04,
  setup: () => {
    const p = B.partner(); if (!p) return null;
    const ss = B.npcs('sogro').filter(x => x.rlInlawOf === p.id);
    const sa = ss.find(x => x.g === 'f'), so = ss.find(x => x.g === 'm');
    return sa && so ? { p, sa, so } : null;
  },
  icon: '🎤', title: 'Discurso nas bodas',
  text: (G, c) => `Seus sogros, ${dona(c.sa)} e ${dona(c.so)}, vão comemorar bodas e a família decidiu que VOCÊ vai fazer o discurso. Na frente de 80 convidados. E do tio que filma tudo.`,
  choices: [
    { t: 'Discurso emocionante', fx: (G, c) => { const ch = B.trait('carismatico') ? 0.75 : B.trait('timido') ? 0.3 : 0.5; if (B.chance(ch)) { B.bond(c.sa, 10); B.bond(c.so, 10); B.bond(c.p, 5); B.stat('hap', 6); return { t: 'Você falou de amor, paciência e da vez em que eles brigaram pelo controle remoto. Choradeira geral. Até o garçom.', c: 'good' }; } B.stat('hap', -5); B.bond(c.sa, 2); B.bond(c.so, 2); return { t: 'Você travou no meio, disse "enfim... parabéns pelo... tempo" e sentou. O tio filmou. Já está no grupo da família.', c: 'bad' }; } },
    { t: 'Fazer um stand-up sobre o casamento deles', sub: 'arriscado', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.sa, 6); B.bond(c.so, 6); B.stat('hap', 6); B.followers(B.rand(50, 800)); return { t: 'A plateia gargalhou, os sogros riram até chorar e o vídeo rodou o zap. Você é a nova atração cômica da família.', c: 'good' }; } B.bond(c.sa, -10); B.bond(c.so, -10); B.bond(c.p, -6); return { t: `A piada sobre ${dona(c.so)} roncar "igual trator" não pegou. Ele não riu. Ninguém riu. Silêncio de biblioteca.`, c: 'bad' }; } },
    { t: 'Passar o microfone pro primo', fx: () => { B.stat('hap', 1); return 'O primo pegou o microfone e cantou um sertanejo de sofrência inteiro, de olhos fechados. Ninguém lembra do discurso; todo mundo lembra do show.'; } }
  ]
});

B.ev({
  id: 'rl_sogra_zap', min: 20, max: 80, p: 0.05,
  setup: () => inlawSet(),
  icon: '📲', dx: 'Indireta no grupo da família', title: 'Indireta no grupo',
  text: (G, c) => `${dona(c.s)} postou no grupo da família: "Tem gente que nunca liga pra perguntar como os outros estão, né? 🙄🌹" Todo mundo sabe que é pra você.`,
  choices: [
    { t: 'Ligar na hora', fx: (G, c) => { B.bond(c.s, 8); B.stat('hap', -1); return { t: 'Você ligou. A conversa durou 1h40 e incluiu o joanete da vizinha. Mas a indireta foi apagada.', c: 'good' }; } },
    { t: 'Responder com figurinha de bom dia com glitter', fx: (G, c) => { if (B.chance(0.6)) { B.bond(c.s, 4); return `${dona(c.s)} respondeu com outra figurinha. Paz celebrada via glitter.`; } B.bond(c.s, -4); return { t: `${dona(c.s)} entendeu como deboche. Era deboche.`, c: 'bad' }; } },
    { t: 'Fingir que está sem internet', fx: (G, c) => { B.bond(c.s, -5); B.bond(c.p, -2); B.stat('hap', 2); return `${B.first(c.p)} recebeu um áudio de quatro minutos sobre o assunto. Você só ouviu os suspiros do outro lado do sofá.`; } }
  ]
});

B.ev({
  id: 'rl_sogra_mudar', min: 30, max: 85, p: 0.05,
  setup: () => {
    const p = B.partner(); if (!p) return null;
    const ss = B.npcs('sogro').filter(x => x.rlInlawOf === p.id);
    return ss.length === 1 && ss[0].age >= 72 ? { p, s: ss[0] } : null;
  },
  icon: '🏠', title: 'Morar com a gente?',
  text: (G, c) => `${dona(c.s)} ficou sozinh${o(c.s)} e está com a saúde mais frágil. ${B.first(c.p)} perguntou, com os olhos marejados, se ${ele(c.s)} pode vir morar com vocês.`,
  choices: [
    { t: 'Claro que pode', fx: (G, c) => { B.bond(c.p, 12); B.bond(c.s, 15); B.stat('karma', 5); B.stat('hap', -3); c.s.rlLivesWith = true; return { t: `${dona(c.s)} se mudou com catorze caixas e um papagaio de porcelana. A casa ficou mais cheia, mais barulhenta e, você admite, mais quentinha.`, c: 'good' }; } },
    { t: () => `Contratar uma cuidadora (${R$(P$(15000))})`, cond: () => B.cash() >= P$(15000), fx: (G, c) => { B.money(-P$(15000)); B.bond(c.p, 5); B.bond(c.s, 5); return { t: `Vocês contrataram uma cuidadora ótima e visitam ${dona(c.s)} todo domingo. Todo mundo ficou bem.`, c: 'good' }; } },
    { t: (G, c) => `Propor revezamento entre os irmãos ${dele(c.p)}`, fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.p, 3); return 'Os cunhados toparam o revezamento. Escala no grupo, planilha colorida. Organização de dar inveja.'; } B.bond(c.p, -8); B.stat('hap', -3); return { t: 'Os cunhados sumiram. Um mudou de cidade "por coincidência". Sobrou pra vocês do mesmo jeito.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_cunhado_folgado', min: 22, max: 75, p: 0.05,
  cond: () => casa() && !B.sys.travel.abroad(B.G),
  setup: cunhadoSet,
  icon: '🛋️', title: (G, c) => (c && c.c ? B.gp(c.c, 'Cunhado folgado', 'Cunhada folgada') : 'Cunhado folgado'),
  text: (G, c) => `${Quem(c.c)} veio "passar o fim de semana" na sua casa. Já passou a conta de luz. ${Ele(c.c)} come o seu iogurte, usa sua toalha e chama a senha do wi-fi de "nossa senha".`,
  choices: [
    { t: 'Ter uma conversa franca', fx: (G, c) => { if (B.chance(0.5 + (B.trait('carismatico') ? 0.2 : 0))) { B.bond(c.c, -3); B.stat('hap', 5); return { t: `${B.first(c.c)} pediu desculpas, lavou a louça pela primeira vez e foi embora. Deixou um bilhete: "valeu, ${B.g('cunhadão', 'cunhadinha')}!"`, c: 'good' }; } B.bond(c.c, -10); B.stat('hap', -3); return { t: `${B.first(c.c)} ficou ofendid${o(c.c)}, reclamou com a família toda e... continuou morando aí.`, c: 'bad' }; } },
    { t: 'Cobrar aluguel', fx: (G, c) => { if (B.chance(0.4)) { B.money(P$(800)); return `Pagou! ${R$(P$(800))} em moedas de dez centavos, mas pagou.`; } B.bond(c.c, -8); return { t: `${B.first(c.c)} riu, achou que era piada e pediu pra você comprar mais iogurte.`, c: 'bad' }; } },
    { t: 'Desligar o wi-fi "sem querer"', fx: (G, c) => { B.stat('hap', 4); B.bond(c.c, -4); return `Sem internet, ${B.first(c.c)} durou 36 horas e foi embora "resolver umas coisas". Estratégia limpa, sem conflito, só levemente diabólica.`; } }
  ]
});

B.ev({
  id: 'rl_cunhado_negocio', min: 25, max: 70, p: 0.04,
  setup: () => { const x = cunhadoSet(); return x ? Object.assign(x, { v: P$(B.rand(5, 20) * 1000), neg: B.pick(['um food truck de açaí com tapioca', 'uma loja de capinhas de celular temáticas de novela', 'uma pastelaria gourmet de pistache', 'uma hamburgueria só de hambúrguer de jaca']) }) : null; },
  icon: '💼', dx: 'A sociedade em família', title: 'Sociedade em família',
  text: (G, c) => `${Quem(c.c)} quer você de sóci${B.o()} num "negócio que não tem como dar errado": ${c.neg}. Investimento: ${R$(c.v)}.`,
  choices: [
    { t: 'Investir', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); const r = Math.random(); if (r < 0.3) { const g = Math.round(c.v * B.randf(1.8, 3.5)); B.money(g); B.bond(c.c, 12); return { t: `Deu certo! O negócio bombou e você recebeu ${R$(g)} de volta. Agora todo almoço de família vira reunião de sócios.`, c: 'good' }; } if (r < 0.7) { B.money(Math.round(c.v / 2)); B.bond(c.c, -3); return `O negócio fechou em oito meses. Você recuperou metade do dinheiro e ganhou oitocentos cartões de visita com o seu nome e a palavra “sóci${B.o()}”.`; } B.bond(c.c, -10); B.stat('hap', -6); return { t: `O negócio faliu antes de abrir. ${B.first(c.c)} jura que a culpa foi "do mercado". Você jura que foi ${dele(c.c)}.`, c: 'bad' }; } },
    { t: 'Recusar com educação', fx: (G, c) => { B.bond(c.c, -5); return `${B.first(c.c)} disse que você "não tem visão". Seis meses depois, o negócio ${B.pick(['tinha falido', 'ainda estava "quase abrindo"'])}. Você não disse nada. Mas pensou.`; } },
    { t: 'Ajudar com uma planilha em vez de dinheiro', fx: (G, c) => { B.stat('int', 1); B.bond(c.c, 3); return `Você montou uma planilha. ${B.first(c.c)} viu que o lucro era negativo e desistiu sozinh${o(c.c)}. Você salvou o dinheiro e a paz da família.`; } }
  ]
});

// ======================================================================
// EVENTOS — CASAL
// ======================================================================
B.ev({
  id: 'rl_sonho_traicao', min: 18, max: 80, p: 0.04,
  setup: () => { const x = withPartner(); return x ? Object.assign(x, { alvo: B.pick(['alguém da academia', 'a pessoa que entrega o gás', 'um colega dos tempos de escola', 'a apresentadora do jornal']) }) : null; },
  icon: '💭', title: 'Traição no sonho',
  text: (G, c) => `${Quem(c.p)} acordou de cara amarrada e não quer papo. O motivo: sonhou que você ${o(c.p)} traía com ${c.alvo}. No sonho. Que você nem teve.`,
  choices: [
    { t: 'Pedir desculpas pelo sonho', fx: (G, c) => { B.bond(c.p, 5); return { t: `Você pediu desculpas por um crime que não cometeu, num mundo que não existe. ${B.first(c.p)} aceitou. Amor é isso.`, c: 'good' }; } },
    { t: () => `Ficar ofendid${B.o()} de volta`, fx: (G, c) => { B.bond(c.p, -6); B.stat('hap', -3); return { t: `Você disse que, no SEU sonho, quem traía era ${ele(c.p)}. Agora são duas pessoas emburradas por causa de dois sonhos.`, c: 'bad' }; } },
    { t: 'Fazer um café da manhã caprichado', fx: (G, c) => { B.money(-P$(40)); B.bond(c.p, 7); B.stat('hap', 2); return { t: `Pão na chapa, suco e um bilhete: "No mundo real, só você." ${B.first(c.p)} derreteu. Os sonhos que lutem.`, c: 'good' }; } }
  ]
});

B.ev({
  id: 'rl_ciume_colega', min: 20, max: 65, p: 0.05,
  cond: () => B.hasJob(),
  setup: () => { const x = withPartner(); return x ? Object.assign(x, { col: B.freshName(gAmor(), B.G.country) }) : null; },
  icon: '👀', dx: G => B.temFirma(G) ? 'Ciúme de colega de trabalho' : 'Ciúme da clientela', title: 'Quem é?',
  text: (G, c) => `${Quem(c.p)} viu você rindo de uma mensagem de ${c.col}, ${B.temFirma(G) ? 'do trabalho' : 'da clientela'}, e perguntou com uma calma assustadora: "Quem é ${c.col}?"`,
  choices: [
    { t: (G, c) => `Apresentar ${c.col} pra ${B.first(c.p)}`, fx: (G, c) => { if (B.chance(0.6)) { B.bond(c.p, 4); return `Vocês três tomaram um café. ${c.col} falou 40 minutos sobre planilhas. O ciúme morreu de tédio.`; } B.bond(c.p, -2); B.stat('hap', -3); return { t: `${c.col} e ${B.first(c.p)} se deram tão bem que agora marcam corrida juntos no sábado. Quem está com ciúmes agora é você.`, c: 'bad' }; } },
    { t: 'Mostrar a mensagem', fx: (G, c) => { B.bond(c.p, 3); return `Era um meme de capivara. ${B.first(c.p)} riu também. Crise evitada.`; } },
    { t: () => B.temFirma() ? 'Levar seu par ao happy hour da firma' : 'Levar seu par junto no próximo serviço', fx: (G, c) => { B.bond(c.p, 6); B.stat('hap', 3); return { t: !B.temFirma(G) ? `${B.first(c.p)} foi junto, contou três piadas e saiu de lá com um bolo. Agora ${c.col} pergunta mais por ${ele(c.p)} do que por você.` : `${B.first(c.p)} foi ao happy hour, ganhou todo mundo no karaokê e agora seus colegas perguntam mais por ${ele(c.p)} do que por você.`, c: 'good' }; } },
    { t: 'Dizer "não te devo satisfação"', fx: (G, c) => { B.bond(c.p, -10); B.stat('hap', -3); return { t: 'A frase saiu e ficou pairando no ar como cheiro de queimado. Três dias de silêncio.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_parceiro_esqueceu', min: 16, max: 45, p: 0.04,
  setup: () => { const p = B.partner(); return p && p.rel !== 'conjuge' && (p.together || 0) >= 1 ? { p } : null; },
  icon: '🗓️', title: 'Esqueceu a data',
  text: (G, c) => `Hoje faz ${B.anos(c.p.together)} que você e ${B.first(c.p)} estão ${B.gpar(c.p, 'juntos', 'juntas')}. Você preparou tudo. ${B.first(c.p)} lembrou... às 23h50, quando viu a sua cara.`,
  choices: [
    { t: 'Cobrar com classe', fx: (G, c) => { if (B.chance(0.6)) { B.bond(c.p, 6); return { t: `${B.first(c.p)} pediu desculpas e, no fim de semana, apareceu com um álbum de fotos feito à mão. Valeu a espera.`, c: 'good' }; } B.bond(c.p, -4); return { t: `${B.first(c.p)} saiu correndo e voltou com um bombom de posto de gasolina. Embrulhado em guardanapo.`, c: 'bad' }; } },
    { t: 'Fazer um drama digno de novela', fx: (G, c) => { B.stat('hap', 3); B.bond(c.p, 2); return `Você se jogou no sofá, olhou pela janela e suspirou: "Tudo bem, eu já me acostumei a ser esquecid${B.o()}." ${B.first(c.p)} riu tanto que o clima melhorou. Atuação premiada.`; } },
    { t: 'Fingir que também esqueceu', fx: (G, c) => { B.bond(c.p, 2); B.stat('karma', -1); return `Você escondeu o presente embaixo da cama e disse "nossa, eu também esqueci!". ${B.gpar(c.p, 'Os dois', 'As duas')} saíram pra comer pastel. Empate técnico.`; } }
  ]
});

const APELIDO = { m: ['Kléber Wesley', 'Juninho Tsunami', 'Brayan Lucas', 'Tchutchuco'], f: ['Kellen Kristina', 'Pituca', 'Brendha Vitória', 'Jujubinha'] };
B.ev({
  id: 'rl_nome_bebe', min: 18, max: 55, p: 0.35,
  cond: () => !!B.partner() && B.kids().some(k => k.age <= 1),
  setup: () => { const p = B.partner(); const k = kidIn(0, 1); return p && k ? { p, k, ap: B.pick(APELIDO[k.g === 'f' ? 'f' : 'm']), hom: B.pick(['um jogador de futebol', 'uma personagem de novela', 'um cantor de pagode antigo', 'um bisavô que ninguém conheceu']) } : null; },
  icon: '🍼', dx: 'O apelido do bebê', title: 'A guerra do apelido',
  text: (G, c) => `${Quem(c.p)} insiste em chamar ${B.first(c.k)} de "${c.ap}", em homenagem a ${c.hom}. A família inteira já se dividiu em dois grupos de zap.`,
  choices: [
    { t: 'Aceitar o apelido', fx: (G, c) => { B.bond(c.p, 5); B.stat('hap', 2); c.k.nick = c.ap; return `"${c.ap}" pegou. A creche, a avó e até o pediatra chamam assim. O nome do registro virou só formalidade.`; } },
    { t: 'Vetar com firmeza', fx: (G, c) => { B.bond(c.p, -4); return `Você vetou. ${B.first(c.p)} aceitou... mas, quando ninguém está olhando, sussurra "${c.ap}" pro bebê. E o bebê sorri.`; } },
    { t: 'Acordo: o apelido vai pro próximo pet', fx: (G, c) => { const pet = B.addPet({ species: B.pick(['Cachorro', 'Gato']), name: c.ap, age: 0, g: c.k.g === 'f' ? 'f' : 'm' }); B.bond(c.p, 4); B.stat('hap', 5); return { t: `Acordo selado: vocês adotaram ${pet.species === 'Gato' ? B.gp(pet, 'um gatinho', 'uma gatinha') : B.gp(pet, 'um cachorrinho', 'uma cachorrinha')} e deram a ${B.gp(pet, 'ele', 'ela')} o nome de ${c.ap}. Todo mundo saiu ganhando, principalmente o pet.`, c: 'good' }; } }
  ]
});

B.ev({
  id: 'rl_traicao_namoro', min: 18, max: 60, p: 0.04,
  setup: () => { const p = B.partner(); return p && p.rel !== 'conjuge' && p.bond < 50 ? { p } : null; },
  icon: '🔥', title: 'O perfil ainda ativo',
  text: (G, c) => `Uma amiga te mandou um print: o perfil de ${B.first(c.p)} continua ativo ${B.age() >= 18 ? 'no Bobinder' : 'no Bobogram, com status de paquera'}, com foto nova e bio "solteir${o(c.p)} e feliz". Atualizado ontem.`,
  choices: [
    { t: 'Terminar na hora', fx: (G, c) => { c.p.rel = 'ex'; B.bond(c.p, -30); B.stat('hap', -10); B.memory(`Terminou com ${B.first(c.p)} depois de descobrir uma traição`, '💔'); return { t: 'Você mandou o print com uma única palavra: "tchau". Bloqueou em tudo, chorou no banho, cantou sofrência e, uma semana depois, já estava rindo com os amigos.', c: 'bad' }; } },
    { t: 'Conversar antes de decidir', fx: (G, c) => { if (B.chance(0.4)) { B.bond(c.p, 5); return { t: `${B.first(c.p)} jurou que o perfil era antigo e que "o app atualizou sozinho". Você conferiu: era verdade. Mesmo assim, ${ele(c.p)} apagou a conta na sua frente.`, c: 'good' }; } c.p.rel = 'ex'; B.bond(c.p, -20); B.stat('hap', -8); return { t: 'A conversa revelou que não era bug nenhum. Vocês terminaram ali, sem gritos, mas com muita verdade.', c: 'bad' }; } },
    { t: 'Criar um perfil falso pra testar', sub: 'novela', fx: (G, c) => { if (B.chance(0.5)) { c.p.rel = 'ex'; B.stat('hap', -6); B.followers(B.rand(100, 3000)); return { t: `${B.first(c.p)} ${B.age() >= 18 ? 'deu match no' : 'mandou mensagem pro'} seu perfil falso em quatro minutos. Você revelou tudo no encontro, como numa novela das nove. Fim do namoro, começo de uma ótima história pra contar.`, c: 'bad' }; } B.bond(c.p, -12); B.stat('karma', -2); return { t: `${B.first(c.p)} percebeu o perfil falso pelas suas fotos de comida. Agora quem está desconfiad${o(c.p)} é ${ele(c.p)}.`, c: 'bad' }; } },
    { t: 'Fingir que não recebeu', fx: (G, c) => { B.stat('hap', -6); B.bond(c.p, -5); return { t: 'Você guardou o print e a dúvida. Os dois ocupam espaço demais na sua cabeça.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_bodas_prata', min: 40, max: 100, p: 0.6,
  cond: () => { const s = B.spouse(); return !!s && yrsMarried(s) >= 25 && yrsMarried(s) < 30; },
  setup: () => { const p = B.spouse(); return p ? { p } : null; },
  icon: '🥈', title: 'Bodas de prata',
  text: (G, c) => `Bodas de prata! Vinte e cinco anos de casamento com ${B.first(c.p)}. ${B.pick(['Vocês já brigaram por todas as coisas possíveis e continuam aqui.', 'Ainda dá pra lembrar do nervosismo no altar — e do tio que dormiu na cerimônia.', 'O álbum do casamento saiu da gaveta. Alguns penteados deviam ter ficado lá.', 'A batedeira que vocês ganharam no casamento ainda funciona. Vocês também.'])}`,
  choices: [
    { t: () => `Festa com os amigos (${R$(P$(10000))})`, cond: () => B.cash() >= P$(10000), fx: (G, c) => { B.money(-P$(10000)); B.bond(c.p, 12); B.stat('hap', 10); B.memory(`Bodas de prata com ${B.first(c.p)}`, '🥈'); return { t: B.pick(['Teve valsa, bolo de dois andares e um telão com as fotos mais constrangedoras do casamento. Metade dos cabelos foi vaiada.', 'Um convidado dormiu durante a valsa, como vinte e cinco anos atrás. Era o mesmo convidado.']), c: 'good' }; } },
    { t: () => `A viagem que vocês adiaram por 25 anos (${R$(P$(7000))})`, cond: () => B.cash() >= P$(7000), fx: (G, c) => { B.money(-P$(7000)); B.bond(c.p, 14); B.stat('hap', 12); B.memory(`Bodas de prata com ${B.first(c.p)}`, '🥈'); return { t: B.pick(['Vocês finalmente fizeram aquela viagem dos sonhos. Valeu cada parcela e cada ano de espera.', 'Vocês levaram o guia comprado há vinte e cinco anos. Metade dos lugares tinha fechado. A outra metade valeu a viagem.']), c: 'good' }; } },
    { t: 'Café na cama e um álbum de fotos', fx: (G, c) => { B.bond(c.p, 8); B.stat('hap', 6); B.memory(`Bodas de prata com ${B.first(c.p)}`, '🥈'); return { t: B.pick(['Simples e perfeito: café, fotos antigas e muitas risadas dos cortes de cabelo de antigamente.', `O café virou no lençol. ${B.first(c.p)} salvou primeiro o álbum e depois você.`]), c: 'good' }; } }
  ]
});

B.ev({
  id: 'rl_bodas_ouro', min: 60, max: 120, p: 0.7,
  cond: () => { const s = B.spouse(); return !!s && yrsMarried(s) >= 50; },
  setup: () => { const p = B.spouse(); return p ? { p } : null; },
  icon: '🥇', title: 'Bodas de ouro',
  text: (G, c) => `Bodas de ouro! Cinquenta anos ao lado de ${B.first(c.p)}. ${B.pick(['A família inteira veio, alguém fez uma faixa e o bolo em formato de coração saiu meio torto. Perfeito.', 'O bolo tem o nome de vocês, com um erro de português. A festa inteira viu, e ninguém vai falar nada.'])}`,
  choices: [
    { t: 'Fazer um discurso', fx: (G, c) => { B.bond(c.p, 15); B.stat('hap', 15); B.memory(`Bodas de ouro com ${B.first(c.p)}`, '🥇'); return { t: B.pick([`Você olhou pra ${B.first(c.p)} e disse só: "Eu faria tudo de novo. Até as brigas." Não sobrou um olho seco na festa.`, `Você levou três folhas. Leu a primeira linha, olhou pra ${B.first(c.p)} e guardou as três no bolso. Foi o melhor discurso da noite.`]), c: 'good big' }; } },
    { t: 'Dançar a música do casamento', fx: (G, c) => { B.stat('hea', -1); B.bond(c.p, 12); B.stat('hap', 14); B.memory(`Bodas de ouro com ${B.first(c.p)}`, '🥇'); return { t: B.pick([`Vocês dançaram devagarinho, entre ${B.npcs('neto').length ? 'os netos' : B.kids().length ? 'os filhos' : 'os sobrinhos'} e os joelhos que estalavam. Foi o momento mais bonito da festa.`, 'A música do casamento tem quatro minutos. Vocês dançaram dois, sentaram um e voltaram para o final.']), c: 'good big' }; } },
    { t: 'Contar como vocês se conheceram (versão sem cortes)', fx: (G, c) => { B.bond(c.p, 10); B.stat('hap', 12); B.memory(`Bodas de ouro com ${B.first(c.p)}`, '🥇'); return { t: B.pick([`A família descobriu detalhes que ${B.kids().length ? 'nem os filhos' : 'ninguém'} sabia${B.kids().length ? 'm' : ''}. Rendeu gargalhada, vergonha e um "eu não precisava saber disso, ${B.npcs('neto').length ? B.g('vô', 'vó') : B.kids().length ? B.g('pai', 'mãe') : 'gente'}!".`, `Você contou a sua versão, e ${B.first(c.p)} contou a ${B.gp(c.p, 'dele', 'dela')}. Não batem em quase nada. A família votou e ficou com a ${B.gp(c.p, 'dele', 'dela')}.`]), c: 'good big' }; } }
  ]
});

B.ev({
  id: 'rl_dupla_encontro', min: 18, max: 60, p: 0.04,
  setup: () => { const p = B.partner(); const f = friend(semAlianca); return p && f ? { p, f } : null; },
  icon: '🍷', title: 'Encontro duplo',
  text: (G, c) => `Encontro duplo: você, ${B.first(c.p)}, ${quem(c.f)} e o crush novo ${dele(c.f)}, que se apresentou como "empreendedor de si mesmo" e falou de cripto até a sobremesa.`,
  choices: [
    { t: 'Mudar de assunto com maestria', fx: (G, c) => { B.bond(c.f, 4); B.bond(c.p, 3); return { t: `Você puxou o assunto "pets" e salvou a noite. Seu par te olhou com admiração e ${B.gp(c.f, 'seu amigo', 'sua amiga')} mandou "te devo uma" no zap.`, c: 'good' }; } },
    { t: (G, c) => `Trocar olhares de deboche com ${B.first(c.p)}`, fx: (G, c) => { B.bond(c.p, 6); B.bond(c.f, -3); return `Vocês se comunicaram só com sobrancelhas a noite inteira. Nunca se sentiram tão cúmplices. ${B.first(c.f)} percebeu. Um pouquinho.`; } },
    { t: (G, c) => `Ser sincer${B.o()} com ${B.first(c.f)} depois`, fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.f, 8); return { t: `"Ainda bem que você falou! Achei que só eu tinha percebido." A amizade saiu fortalecida.`, c: 'good' }; } B.bond(c.f, -6); return { t: `${B.first(c.f)} defendeu o crush com unhas e dentes. Duas semanas depois, terminaram. O crush virou "aquela pessoa".`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_ninho_vazio', min: 42, max: 75, p: 0.08,
  cond: () => { const ks = B.kids(); return !!B.spouse() && ks.length > 0 && ks.every(k => k.age >= 18); },
  setup: () => { const p = B.spouse(), ks = B.kids(); return p ? { p, k: ks.length === 1 ? ks[0] : null } : null; },
  icon: '🪺', title: 'Ninho vazio',
  text: (G, c) => `${c.k ? `${B.first(c.k)} cresceu` : 'Os filhos cresceram'} e a casa ficou silenciosa demais. Você e ${B.first(c.p)} se olharam no sofá: "E agora, o que a gente faz?"`,
  choices: [
    { t: (G, c) => `Aprender dança de salão ${B.gpar(c.p, 'juntos', 'juntas')}`, fx: (G, c) => { B.bond(c.p, 10); B.stat('hea', 2); B.stat('hap', 6); B.skill('danca', 5); return { t: 'Vocês pisaram no pé um do outro por três meses. No quarto mês, ganharam um concurso de forró no clube. O professor chorou.', c: 'good' }; } },
    { t: 'Adotar um pet', fx: (G, c) => { const sp = B.pick(['Cachorro', 'Gato']); const pet = B.addPet({ species: sp, age: B.rand(0, 3) }); B.stat('hap', 8); B.bond(c.p, 4); return { t: `Vocês adotaram ${pet.first}, ${sp === 'Gato' ? B.gp(pet, 'um gato', 'uma gata') : B.gp(pet, 'um cachorro', 'uma cachorra')} de abrigo. Em uma semana, ${pet.first} já tinha mais fotos no celular que ${c.k ? B.first(c.k) : 'os filhos'}.`, c: 'good' }; } },
    { t: (G, c) => `Transformar o quarto ${c.k ? `de ${B.first(c.k)}` : 'dos filhos'} em academia`, fx: (G, c) => { B.stat('hap', 5); B.stat('hea', 3); B.kids().forEach(k => B.bond(k, -2)); return `Em 48 horas, o quarto virou academia. ${c.k ? `${B.first(c.k)} se ofendeu` : 'Os filhos ficaram ofendidos'}. A esteira virou cabide em duas semanas.`; } }
  ]
});

B.ev({
  id: 'rl_spoiler', min: 16, max: 70, p: 0.04,
  setup: () => { const x = withPartner(); return x ? Object.assign(x, { serie: B.pick(['A Casa dos Bobos', 'Crimes em Bobolândia', 'Amor de Novela 3', 'O Último Pastel']) }) : null; },
  icon: '📺', title: 'Traição de série',
  text: (G, c) => `Você e ${B.first(c.p)} tinham um pacto sagrado: assistir "${c.serie}" ${B.gpar(c.p, 'juntos', 'juntas')}. Ontem à noite, ${B.first(c.p)} te pegou no episódio 7. Sozinh${B.o()}. De fone de ouvido.`,
  choices: [
    { t: 'Negar tudo', fx: (G, c) => { if (B.chance(0.3)) { B.stat('hap', 2); return '"Eu só estava testando se o áudio estava bom." Por algum milagre, colou.'; } B.bond(c.p, -6); return { t: `O histórico do Bobflix não mente. Você foi desmascarad${B.o()} com print e data.`, c: 'bad' }; } },
    { t: 'Confessar e reassistir junto', fx: (G, c) => { B.bond(c.p, 3); return 'Você assistiu tudo de novo fingindo surpresa em cada cena. Merecia um prêmio de atuação.'; } },
    { t: 'Dar spoiler do final', sub: 'caos', fx: (G, c) => { B.bond(c.p, -10); B.stat('hap', 3); return { t: `Você revelou o final. ${B.first(c.p)} saiu da sala em silêncio. Até hoje usa isso contra você em toda discussão.`, c: 'bad' }; } }
  ]
});

// ======================================================================
// EVENTOS — EX, ROMPIMENTOS
// ======================================================================
B.ev({
  id: 'rl_excon_cafe', min: 28, max: 85, p: 0.04,
  setup: () => { const e = pickOf(B.npcs('excon')); return e ? { e } : null; },
  icon: '☕', dx: 'Café com ex', title: 'Café com o passado',
  text: (G, c) => `${Quem(c.e)} te chamou pra um café, anos depois do divórcio. "A gente era bom de briga, né?", disse, rindo.`,
  choices: [
    { t: 'Virar amigos', fx: (G, c) => { c.e.rel = 'amigo'; c.e.bond = Math.max(c.e.bond, 45); B.stat('hap', 4); return { t: 'Vocês descobriram que funcionam muito melhor como amigos. Agora se encontram pra falar mal da mesma série.', c: 'good' }; } },
    { t: 'Dar uma segunda chance ao amor', cond: () => !B.partner(), fx: (G, c) => { if (B.chance(0.4)) { c.e.rel = 'namorado'; c.e.together = 0; c.e.bond = Math.max(c.e.bond, 60); B.stat('hap', 8); return { t: 'Uma coisa levou à outra e vocês estão namorando de novo. A família ficou confusa. O cartório, mais ainda.', c: 'good' }; } B.bond(c.e, -5); return { t: 'No segundo café, vocês brigaram pelo mesmo motivo de dez anos atrás. Algumas coisas não mudam.', c: 'bad' }; } },
    { t: 'Agradecer e seguir em frente', fx: () => { B.stat('hap', 3); return 'Vocês se despediram com um abraço e sem mágoa. Encerramento bonito, digno de último capítulo de novela.'; } }
  ]
});

B.ev({
  id: 'rl_pet_guarda', min: 18, max: 85, p: 0.4,
  cond: G => !!(G.rl && G.rl.breakYear >= G.year - 1),
  setup: G => {
    const ex = B.npc(G.rl.breakId);
    const pets = B.npcs('pet');
    if (!ex || !ex.alive || !['ex', 'excon'].includes(ex.rel) || !pets.length) return null;
    return { ex, pet: pickOf(pets.filter(x => MOBILE.includes(x.species))) || B.pick(pets) };
  },
  icon: '🐾', title: 'Guarda do pet',
  text: (G, c) => `Com o fim do relacionamento com ${B.first(c.ex)}, surgiu a questão mais difícil de todas: quem fica com ${c.pet.first}?`,
  choices: [
    { t: 'Guarda compartilhada', fx: (G, c) => { B.bond(c.ex, 6); B.stat('hap', 2); return { t: `Fins de semana alternados, uma planilha e um grupo no zap só pra falar de ${c.pet.first}. A separação mais civilizada da história.`, c: 'good' }; } },
    { t: () => `Brigar na justiça (${R$(P$(5000))})`, cond: () => B.canPay(P$(5000)), fx: (G, c) => { B.pay(P$(5000)); B.bond(c.ex, -15); if (B.chance(0.5)) { B.bond(c.pet, 5); B.stat('hap', 4); return `Depois de ${R$(P$(5000))} em advogados, o juiz te deu a guarda de ${c.pet.first}. ${B.first(c.ex)} ganhou o direito de mandar foto no aniversário.`; } c.pet.alive = false; c.pet.rel = 'conhecido'; c.pet.cause = 'foi morar com ' + B.first(c.ex); B.stat('hap', -8); return { t: `Você gastou ${R$(P$(5000))} e perdeu a guarda. ${c.pet.first} foi morar com ${B.first(c.ex)}. Dói mais que o término.`, c: 'bad' }; } },
    { t: (G, c) => `Deixar ${c.pet.first} escolher`, cond: (G, c) => MOBILE.includes(c.pet.species), fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.pet, 10); B.stat('hap', 5); return { t: `Vocês ficaram cada um num canto da sala chamando. ${c.pet.first} veio correndo até você. Vitória emocional.`, c: 'good' }; } c.pet.alive = false; c.pet.rel = 'conhecido'; c.pet.cause = 'foi morar com ' + B.first(c.ex); B.stat('hap', -6); return { t: `${c.pet.first} correu até ${B.first(c.ex)}... que estava segurando um petisco. Traição dupla.`, c: 'bad' }; } },
    { t: (G, c) => `Deixar com ${B.first(c.ex)}`, cond: () => !B.canPay(P$(5000)), fx: (G, c) => { c.pet.alive = false; c.pet.rel = 'conhecido'; c.pet.cause = 'foi morar com ' + B.first(c.ex); B.bond(c.ex, 8); B.stat('hap', -4); return `Você arrumou a mala de ${c.pet.first}: ração, coberta e uma meia sua. ${B.first(c.ex)} manda foto todo domingo. A meia aparece em todas.`; } }
  ]
});

B.ev({
  id: 'rl_amigo_ex', min: 16, max: 50, p: 0.04,
  setup: () => { const f = friend(); const ex = pickOf(B.npcs('ex')); return f && ex ? { f, ex } : null; },
  icon: '😳', title: (G, c) => `${B.gp(c.f, 'Amigo', 'Amiga')} com ${B.gp(c.ex, 'o ex', 'a ex')}`,
  text: (G, c) => `Você descobriu pelo Bobogram que ${quem(c.f)} está namorando ${B.first(c.ex)}, ${seu(c.ex)} ex. A foto tinha legenda: "quando é pra ser, é pra ser 💕".`,
  choices: [
    { t: 'Dar sua bênção', fx: (G, c) => { B.stat('karma', 3); B.bond(c.f, 6); B.stat('hap', -2); return { t: 'Você comentou "felicidades! 🙏". Foram vinte minutos para escolher o emoji.', c: 'good' }; } },
    { t: 'Confrontar', fx: (G, c) => { B.bond(c.f, -15); if (B.chance(0.3)) { c.f.rel = 'inimigo'; return { t: `A conversa virou gritaria na porta da padaria. ${B.first(c.f)} agora é ${B.gp(c.f, 'seu inimigo', 'sua inimiga')}.`, c: 'bad' }; } return { t: `${B.first(c.f)} pediu desculpas por não ter contado antes. A amizade ficou trincada, mas de pé.`, c: 'bad' }; } },
    { t: 'Comentar "kkkkk" na foto', fx: (G, c) => { B.stat('hap', 3); B.stat('karma', -2); B.bond(c.f, -5); return '"kkkkk". Só isso. O comentário mais passivo-agressivo da história do Bobogram. Teve 87 curtidas.'; } }
  ]
});

B.ev({
  id: 'rl_sogra_ex', min: 22, max: 90, p: 0.08,
  setup: () => { const s = pickOf(B.npcs('conhecido').filter(x => x.rlExSogro)); return s ? { s, ex: B.npc(s.rlInlawOf) } : null; },
  icon: '💐',
  fx: (G, c) => { B.stat('hap', 2); B.bond(c.s, 3); return { t: `${B.gp(c.s, 'Seu ex-sogro', 'Sua ex-sogra')}, ${dona(c.s)}, continua curtindo suas fotos e mandando "bom dia, ${B.g('meu genro querido', 'minha nora querida')} 🌹". ${Ele(c.s)} já avisou: o término é assunto ${c.ex ? B.gp(c.ex, 'do filho', 'da filha') : 'da família'}, não ${dele(c.s)}.`, c: 'good' }; }
});

// ======================================================================
// EVENTOS — LUTO E RECOMEÇOS
// ======================================================================
B.ev({
  id: 'rl_viuvez', min: 20, max: 120, p: 0.9, once: false,
  cond: () => recentDead(['conjuge']).some(p => !p.rlMourned && p.rlLuto == null),
  setup: () => { const p = recentDead(['conjuge']).find(x => !x.rlMourned && x.rlLuto == null); if (!p) return null; p.rlLuto = B.G.year; return { p }; },
  icon: '🕊️', dx: 'Saudade de quem se foi', title: 'Saudade',
  text: (G, c) => `A casa ficou grande demais sem ${B.first(c.p)}. ${B.pick(['A xícara favorita continua no mesmo lugar.', 'Ainda dá pra sentir o perfume no travesseiro.', 'Às vezes você ainda põe dois pratos na mesa, sem perceber.'])} O luto chegou sem pedir licença.`,
  choices: [
    { t: 'Ficar perto da família e dos amigos', fx: (G, c) => { mourn(c); B.stat('hap', 6); B.npcs(['filho', 'neto', 'irmao', 'melhoramigo', 'amigo', 'mae', 'pai']).forEach(p => B.bond(p, 4)); return { t: 'A família e os amigos se revezaram pra não te deixar só — teve até a vizinha do bolo de fubá. A saudade não foi embora, mas ficou mais leve de carregar.', c: 'good' }; } },
    { t: 'Participar de um grupo de apoio', fx: (G, c) => { mourn(c); B.stat('hap', 8); B.stat('int', 1); return { t: 'No grupo de apoio, você conheceu pessoas que entendiam sem precisar de explicação. Teve choro, teve café ralo e, aos poucos, voltou a ter riso.', c: 'good' }; } },
    { t: (G, c) => `Cuidar das plantas que ${B.first(c.p)} amava`, fx: (G, c) => { mourn(c); B.stat('hap', 5); B.skill('jardinagem', 6); return { t: `Você assumiu o jardim de ${B.first(c.p)}. Cada flor que abre parece um recado: "tô por aqui".`, c: 'good' }; } },
    { t: (G, c) => `Visitar o lugar favorito de vocês (${R$(P$(4000))})`, cond: () => B.cash() >= P$(4000), fx: (G, c) => { mourn(c); B.money(-P$(4000)); B.stat('hap', 10); return { t: `Você voltou ao lugar favorito de ${B.gpar(c.p, 'vocês dois', 'vocês duas')} e deixou um pouco de saudade por lá. Voltou mais em paz, com a certeza de que ${B.first(c.p)} teria adorado.`, c: 'good' }; } }
  ]
});
function mourn(c) { c.p.rlMourned = true; const S = st(); S.widowYear = B.G.year; S.widowId = c.p.id; B.memory(`Aprendeu a conviver com a saudade de ${B.first(c.p)}`, '🕊️'); }

B.ev({
  id: 'rl_recomecar', min: 25, max: 100, p: 0.15,
  cond: G => !!(G.rl && G.rl.widowYear && G.year - G.rl.widowYear >= 2) && !B.partner(),
  setup: G => { const d = B.npc(G.rl.widowId); return d ? { d } : null; },
  icon: '💃', dx: 'Amar de novo', title: 'Recomeçar?',
  text: (G, c) => `Já faz um tempo desde que ${B.first(c.d)} se foi. Seus amigos acham que talvez seja hora de voltar a sair — um deles até te inscreveu num baile ${B.age() >= 60 ? 'da terceira idade' : 'de forró'} sem perguntar.`,
  choices: [
    { t: 'Ir ao baile', fx: (G, c) => { if (B.chance(0.5)) { const n = B.newNpc({ rel: 'namorado', g: gAmor(), age: near(6), bond: 62 }); n.together = 0; B.stat('hap', 10); B.memory(`Recomeçou ao lado de ${n.first}`, '💃'); return { t: `Você foi meio sem jeito... e saiu de lá com o telefone de ${n.first}, que dança muito mal e ri muito bem. Vocês estão namorando. ${B.first(c.d)} ia aprovar.`, c: 'good' }; } B.stat('hap', 5); return { t: 'Você dançou com todo mundo, tomou guaraná quente e riu como não ria há muito tempo. Não rolou romance; rolou vida.', c: 'good' }; } },
    { t: () => `Ainda não estou pront${B.o()}`, fx: () => { B.stat('hap', 2); return 'Seus amigos entenderam. Em vez do baile, fizeram uma noite de pizza na sua casa, do jeitinho que você precisava.'; } },
    { t: 'Baixar o Bobinder', fx: (G, c) => { if (B.chance(0.35)) { const n = B.newNpc({ rel: 'namorado', g: gAmor(), age: near(6), bond: 60 }); n.together = 0; B.stat('hap', 8); return { t: `O algoritmo te apresentou ${n.first}. Primeiro encontro numa confeitaria; o segundo, numa feira de artesanato. Recomeço com açúcar.`, c: 'good' }; } B.stat('hap', -2); return 'Seu primeiro match foi um primo de segundo grau. Você desinstalou o app no mesmo minuto.'; } }
  ]
});

const firstLove = () => {
  const exs = B.npcs('ex').slice().sort((a, b) => (a.met || 0) - (b.met || 0));
  if (exs.length && (exs[0].met || 0) <= 25) return { fl: exs[0], fresh: false };
  return { fl: B.person({ rel: 'conhecido', g: gAmor(), age: near(2), bond: 55 }), fresh: true };
};
B.ev({
  id: 'rl_primeiro_amor_velorio', min: 30, max: 90, p: 0.15,
  cond: G => !(B.sys.travel && B.sys.travel.abroad && B.sys.travel.abroad(G)) && recentDead(['avo', 'tio', 'mae', 'pai', 'irmao', 'primo']).length > 0,
  setup: () => { const d = pickOf(recentDead(['avo', 'tio', 'mae', 'pai', 'irmao', 'primo'])); return d ? Object.assign({ d }, firstLove()) : null; },
  icon: '🥀', dx: 'O primeiro amor no velório', title: 'Reencontro inesperado',
  text: (G, c) => `${c.d.rlDied < G.year ? 'Na missa de um ano' : 'No velório'} de ${quem(c.d)}, entre um café amargo e um abraço apertado, alguém tocou no seu ombro: ${B.first(c.fl)}, ${c.fresh ? 'sua maior paixonite dos tempos de escola' : 'seu primeiro amor'}. Os anos passaram, mas o sorriso é o mesmo.`,
  choices: [
    { t: 'Conversar a noite toda', fx: (G, c) => { if (c.fresh) B.G.npcs.push(c.fl); if (!B.partner() && B.chance(0.45)) { c.fl.rel = 'namorado'; c.fl.together = 0; c.fl.bond = 62; B.stat('hap', 8); B.memory(`Reencontrou ${B.first(c.fl)}, o primeiro amor`, '🥀'); return { t: `Vocês conversaram até o fim do velório e continuaram numa padaria. ${B.first(c.d)} sempre dizia que vocês combinavam. Talvez tivesse razão.`, c: 'good' }; } c.fl.rel = 'amigo'; c.fl.bond = Math.max(c.fl.bond || 0, 55); B.stat('hap', 4); return { t: 'Vocês trocaram telefones e prometeram não sumir de novo. Dessa vez, parece que vão cumprir.', c: 'good' }; } },
    { t: 'Só um abraço e um "quanto tempo!"', fx: () => { B.stat('hap', 2); return 'Um abraço, um "você não mudou nada" (mentira gentil dos dois lados) e cada um seguiu seu caminho. Algumas histórias ficam melhores no passado.'; } },
    { t: 'Fugir pro banheiro de nervoso', fx: (G, c) => { B.stat('hap', -2); return `Você passou 20 minutos trancad${B.o()} no banheiro ensaiando o que dizer. Quando saiu, ${B.first(c.fl)} já tinha ido, levando o seu guarda-chuva por engano. Era um ótimo motivo para ligar. Você comprou outro.`; } }
  ]
});

// ======================================================================
// EVENTOS — AMIGOS
// ======================================================================
B.ev({
  id: 'rl_amigo_some_volta', min: 22, max: 75, p: 0.05,
  setup: () => {
    const mud = (B.G.in && B.G.in.m && B.G.in.m.muda || [])[2]; // o amigo de infância que se mudou tem o próprio reencontro
    const am = B.G.am || {}, tur = [].concat(am.ids || [], am.ex || []); // quem é da turma tem o próprio sumiço (amizades.js); quem perdeu o contato há pouco ainda não sumiu
    const old = pickOf(B.npcs('conhecido').filter(x => x.id !== mud && !tur.includes(x.id) && !(x.xa > 1 && B.G.year - x.xa < 4) && !x.rlExSogro && !x.rlOldInlaw && !x.rlExCunhado && Math.abs(x.age - B.age()) <= 12 && x.age >= 18));
    const f = old || B.person({ rel: 'conhecido', age: near(4), bond: 35 });
    return { f, fresh: !old, v: P$(B.rand(3, 15) * 100), anos: old && old.xa > 1 ? B.G.year - old.xa : B.rand(4, 9) };
  },
  icon: '👻', dx: 'Amigo sumido que voltou', title: 'Sumiu e voltou',
  text: (G, c) => `Depois de ${c.anos} anos sem dar sinal de vida, ${B.first(c.f)} mandou: "E aí, sumid${B.o()}! Que saudade! Tô precisando de uma forcinha... ${R$(c.v)}, te pago semana que vem."`,
  choices: [
    { t: 'Emprestar', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); if (c.fresh) B.G.npcs.push(c.f); if (B.chance(0.3)) { B.money(Math.round(c.v * 1.1)); c.f.rel = 'amigo'; c.f.bond = Math.max(c.f.bond, 50); return { t: `Milagre: ${B.first(c.f)} pagou! Com juros e uma caixa de bombom. Você vai contar essa história pros netos.`, c: 'good' }; } B.stat('karma', 1); return { t: `${B.first(c.f)} agradeceu muito... e sumiu de novo. Você recebe de volta na próxima passagem do cometa Halley.`, c: 'bad' }; } },
    { t: 'Perguntar onde esteve esse tempo todo', fx: (G, c) => { if (B.chance(0.5)) { if (c.fresh) B.G.npcs.push(c.f); c.f.rel = 'amigo'; c.f.bond = Math.max(c.f.bond, 50); B.stat('hap', 4); return { t: `${B.first(c.f)} contou tudo: mudança, emprego novo, um coração partido. Vocês conversaram até o celular esquentar, e o dinheiro não voltou ao assunto.`, c: 'good' }; } return `${B.first(c.f)} respondeu "longa história" e repetiu o pedido do Pix. Algumas pessoas não mudam.`; } },
    { t: 'Responder só a parte da saudade', fx: (G, c) => { B.stat('hap', 2); return `"Nossa, que saudade mesmo! Bjs." Técnica ninja. ${B.first(c.f)} mandou um "kkk" e sumiu de novo.`; } }
  ]
});

B.ev({
  id: 'rl_amigo_infancia', min: 25, max: 80, p: 0.05,
  setup: G => ({ f: (() => { const T = B.sys.travel, k = T && T.born ? T.born(G) : G.country, g = B.chance(0.5) ? 'm' : 'f'; return B.person(Object.assign({ rel: 'amigo', age: near(1), bond: 55 }, k !== G.country ? { g, first: B.freshName(g, k), last: B.lastName(k) } : {})); })(), what: B.pick(['trocava figurinha da Copa', 'fazia guerra de mamona na rua', 'jurou amizade eterna com pacto de cuspe', 'fundou um clube secreto na casa da árvore']) }),
  icon: '🧸', title: 'Amizade de infância',
  text: (G, c) => `Um perfil apareceu no Bobogram: ${B.name(c.f)}, ${B.gp(c.f, 'seu melhor amigo', 'sua melhor amiga')} de infância, com quem você ${c.what}. Faz uns ${B.age() - 10} anos que vocês não se falam.`,
  choices: [
    { t: 'Marcar um encontro', fx: (G, c) => { B.G.npcs.push(c.f); if (B.chance(0.75)) { c.f.bond = 62; B.stat('hap', 8); return { t: 'Vocês se encontraram num boteco e, em cinco minutos, parecia que o tempo não tinha passado. Riram das mesmas bobagens de antes.', c: 'good' }; } c.f.bond = 40; B.stat('hap', 2); return 'O encontro foi... estranho. Vocês descobriram que só tinham em comum o passado. Mesmo assim, foi bom rever.'; } },
    { t: 'Curtir a foto e só', fx: () => { B.stat('hap', 1); return 'Uma curtida silenciosa, cheia de nostalgia. Às vezes é só isso que o coração pede.'; } },
    { t: 'Criar um grupo da turma da rua', fx: (G, c) => { B.G.npcs.push(c.f); B.stat('hap', 6); return { t: 'O grupo "Turma da Rua 💛" foi criado. Em uma semana tinha 23 pessoas, 400 fotos antigas e uma briga sobre quem quebrou a janela da Dona Zuleica.', c: 'good' }; } }
  ]
});

B.ev({
  id: 'rl_amigo_mudanca', min: 18, max: 60, p: 0.05,
  setup: () => { const f = friend(x => x.age >= 18); return f ? { f } : null; },
  icon: '📦', title: 'Ajuda na mudança',
  text: (G, c) => `${Quem(c.f)} vai se mudar e pediu "uma ajudinha rápida". Detalhe: é sábado, 7h, quarto andar, sem elevador. E tem uma geladeira duplex.`,
  choices: [
    { t: 'Carregar tudo', fx: (G, c) => { B.stat('hea', -3); B.bond(c.f, 10); B.stat('hap', -1); return { t: `Você carregou um sofá-cama por quatro andares. Ganhou uma pizza, uma dor nas costas e a gratidão eterna de ${B.first(c.f)}.`, c: 'good' }; } },
    { t: 'Inventar um compromisso', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 2); return 'Você disse que tinha "batizado do sobrinho". Colou.'; } B.bond(c.f, -10); return { t: `Você disse que estava doente. Aí apareceu num story do churrasco. ${B.first(c.f)} viu. Claro que viu.`, c: 'bad' }; } },
    { t: () => `Pagar um frete (${R$(P$(400))})`, cond: () => B.cash() >= P$(400), fx: (G, c) => { B.money(-P$(400)); B.bond(c.f, 6); return 'Você pagou o frete e apareceu só no final, pra comer a pizza. Estratégia de mestre.'; } }
  ]
});

B.ev({
  id: 'rl_encontro_cegas', min: 20, max: 55, p: 0.05,
  cond: () => !B.partner(),
  setup: () => { const f = friend(x => x.age >= 18); return f ? { f, n: B.person({ rel: 'conhecido', g: gAmor(), age: near(5), bond: 50 }) } : null; },
  icon: '🙈', title: 'Encontro às cegas',
  text: (G, c) => `${Quem(c.f)} jura que tem "a pessoa perfeita" pra você e já marcou um encontro às cegas. "Confia em mim", disse ${ele(c.f)}, que nunca acertou nem o sabor da pizza.`,
  choices: [
    { t: 'Ir ao encontro', fx: (G, c) => { const r = Math.random(); if (r < B.tarda(0.4)) { B.G.npcs.push(c.n); c.n.rel = 'namorado'; c.n.together = 0; c.n.bond = 62; B.bond(c.f, 8); B.stat('hap', 10); B.memory(`Começou a namorar ${c.n.first} (encontro às cegas)`, '🙈'); return { t: `${c.n.first} chegou atrasad${o(c.n)}, derrubou o guardanapo e riu de si mesm${o(c.n)}. Você se encantou na hora. ${B.first(c.f)} vai cobrar o crédito pelo resto da vida.`, c: 'good' }; } if (r < 0.75) { B.stat('hap', -3); return { t: `${c.n.first} passou o jantar falando do ex. E do ex do ex. Você pediu a conta antes da sobremesa.`, c: 'bad' }; } B.G.npcs.push(c.n); c.n.rel = 'amigo'; B.stat('hap', 3); return `Vocês não se apaixonaram, mas descobriram que torcem pro mesmo time. Viraram parceiros de estádio.`; } },
    { t: 'Recusar educadamente', fx: (G, c) => { B.bond(c.f, -2); return `${B.first(c.f)} ficou chatead${o(c.f)}. Diz que "a pessoa perfeita" agora namora outra pessoa. Que pena (ou não).`; } },
    { t: 'Mandar o primo no seu lugar', sub: 'caos', fx: (G, c) => { B.stat('hap', 4); B.bond(c.f, -3); return `Você mandou seu primo no seu lugar. Ele e ${c.n.first} marcaram a data. Você vai ser ${B.g('padrinho', 'madrinha')} do casamento.`; } }
  ]
});

B.ev({
  id: 'rl_reencontro_turma', min: 28, max: 70, p: 0.05,
  cond: G => G.evDone.a_reencontro_turma == null && G.evDone.w_reencontro_turma == null && !(B.sys.exterior && B.sys.exterior.imig(G)), // um reencontro de turma por vida
  setup: G => (G.evDone.a_reencontro_turma != null || G.evDone.w_reencontro_turma != null || G.evDone.md_turma_1 != null ? null : { n: B.age() - 18 }),
  icon: '🎓', title: 'Reencontro da turma',
  text: (G, c) => `Convite no zap: "Reencontro da turma do colégio — ${c.n} anos de formatura! 🎓" O grupo já tem 47 mensagens sobre quem engordou, quem ficou rico e quem casou com quem.`,
  choices: [
    { t: 'Ir e brilhar', fx: () => { if (B.chance(0.3 + B.me().look / 200 + (B.cash() > P$(500000) ? 0.2 : 0))) { B.stat('hap', 8); return { t: `Você chegou arrasando, contou suas histórias e foi eleit${B.o()} "quem mais melhorou com a idade". Vingança doce contra a sétima série.`, c: 'good' }; } B.stat('hap', -3); return { t: 'Você chegou e descobriu que o valentão da escola virou coach motivacional. Ele passou duas horas te dando conselhos não pedidos.', c: 'bad' }; } },
    { t: 'Ir só pela comida', fx: () => { B.stat('hap', 4); B.stat('hea', -1); return `Você comeu 40 coxinhas, cumprimentou o garçom e foi embora satisfeit${B.o()}. Decisão impecável.`; } },
    { t: 'Mandar só um "saudades, galera!"', fx: () => { B.stat('hap', 1); return 'Você ficou em casa assistindo aos stories da festa. Viu tudo, sem precisar de roupa nova. Vitória moderna.'; } }
  ]
});

B.ev({
  id: 'rl_viagem_grupo', min: 18, max: 50, p: 0.05,
  setup: () => { const fs = B.shuffle(B.friends()); return fs.length >= 2 ? { a: fs[0], b: fs[1] } : null; },
  icon: '🏖️', title: 'A viagem dos amigos',
  text: (G, c) => `O grupo "VIAGEM DOS AMIGOS 2.0 ✈️" existe há ${B.rand(3, 7)} anos. Hoje, finalmente, alguém propôs uma data. ${B.first(c.a)} já disse que "talvez não consiga" e ${B.first(c.b)} quer ir pra um lugar que não tem nem estrada.`,
  choices: [
    { t: () => `Assumir a organização (${R$(P$(2500))})`, cond: () => B.cash() >= P$(2500), fx: (G, c) => { B.money(-P$(2500)); if (B.chance(0.55)) { B.stat('hap', 12); B.bond(c.a, 8); B.bond(c.b, 8); B.incFlag('trips'); return { t: 'Você fez planilha, reservou pousada e cobrou Pix de todo mundo. A viagem ACONTECEU. Você é uma lenda viva do grupo.', c: 'good' }; } B.stat('hap', -2); B.bond(c.a, -3); return { t: 'Você organizou tudo. Na véspera, metade desistiu. Vocês foram em três e se divertiram mesmo assim — mas o rancor ficou.', c: 'bad' }; } },
    { t: 'Deixar o grupo resolver', fx: () => 'O grupo votou, debateu, fez enquete... e a viagem foi adiada para "o ano que vem". O grupo agora se chama VIAGEM DOS AMIGOS 3.0.' },
    { t: 'Sair do grupo', fx: (G, c) => { B.bond(c.a, -4); B.bond(c.b, -4); B.stat('hap', 2); return 'Você saiu do grupo. Mandaram "?" no privado. Paz no celular, e um vazio na hora do bom-dia.'; } }
  ]
});

B.ev({
  id: 'rl_amigo_termino', min: 16, max: 60, p: 0.05,
  setup: () => { const f = friend(x => x.age >= 15 && semAlianca(x)); return f ? { f } : null; },
  icon: '🍦', title: 'Coração partido às 3h',
  text: (G, c) => `O celular toca no meio da noite. É ${quem(c.f)}, aos prantos: terminou o namoro. "Tô indo aí", disse ${ele(c.f)}, sem perguntar.`,
  choices: [
    { t: 'Abrir a porta com sorvete e lenço', fx: (G, c) => { B.bond(c.f, 10); B.stat('hap', -1); return { t: `Vocês passaram a madrugada vendo comédia romântica e falando mal de quem merecia. Às 6h, ${B.first(c.f)} já ria de novo. Você dormiu em pé, no ônibus da volta.`, c: 'good' }; } },
    { t: 'Dar um conselho sincero', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.f, 6); return `"Você merece alguém que responda suas mensagens no mesmo mês." ${B.first(c.f)} anotou num papel e guardou na carteira.`; } B.bond(c.f, -5); return { t: 'Você disse que sempre achou aquela pessoa meio chata. Na quinta, eles voltaram. Agora os encontros da turma são constrangedores.', c: 'bad' }; } },
    { t: 'Dizer "eu avisei"', fx: (G, c) => { B.bond(c.f, -8); return { t: `"Eu avisei." Duas palavras, muita verdade, zero empatia. ${B.first(c.f)} ficou uma semana sem falar com você.`, c: 'bad' }; } }
  ]
});

const sobrinhoDe = (c, born) => {
  if (c.s.rel !== 'irmao') return '';
  const terra = c.s.tr_from || (B.G.flags && B.G.flags.tr_born) || B.G.country;
  const n = B.newNpc({ rel: 'sobrinho', ofSib: c.s.id, country: terra, g: c.bg, age: 0, last: c.s.g === 'm' ? c.s.last : B.lastName(terra), av: B.mixAv(c.s.av, null), bond: B.rand(55, 85) });
  return born ? ` Bem-vind${o(n)} à família, ${n.first}!` : ` Meses depois nasceu ${B.gp(n, 'seu sobrinho', 'sua sobrinha')}, ${n.first}.`;
};
B.ev({
  id: 'rl_cha_revelacao', min: 22, max: 55, p: 0.05,
  setup: () => { const s = pickOf(B.npcs(['irmao', 'amigo', 'melhoramigo']).filter(x => x.age >= 22 && x.age <= 42)); return s ? { s, bg: B.chance(0.5) ? 'm' : 'f', how: B.pick(['soltar os balões coloridos', 'cortar o bolo com recheio colorido', 'disparar o canhão de fumaça']) } : null; },
  icon: '🎈', title: 'Chá revelação',
  text: (G, c) => `${Quem(c.s)} vai fazer um chá revelação e te encarregou do momento principal: ${c.how}. Azul ou rosa, só você sabe.`,
  choices: [
    { t: 'Fazer tudo como combinado', fx: (G, c) => { if (B.chance(0.6)) { B.bond(c.s, 8); return { t: `Na hora H, tudo funcionou! Gritos, confete e choro. ${B.first(c.s)} te abraçou como se você tivesse feito o parto.${sobrinhoDe(c)}`, c: 'good' }; } B.bond(c.s, 2); B.stat('hap', -2); return `Deu pane e saiu só um "pfff" cinzento. Todo mundo ficou olhando. Alguém gritou: "É... cinza?!". Virou meme na família.${sobrinhoDe(c)}`; } },
    { t: 'Dar spoiler sem querer', fx: (G, c) => { B.bond(c.s, -6); return { t: `Na véspera do chá, você escreveu no grupo: "Mal posso esperar pra conhecer ${c.bg === 'm' ? 'o menino' : 'a menina'}!" ${B.first(c.s)} ainda não te perdoou totalmente.${sobrinhoDe(c)}`, c: 'bad' }; } },
    { t: 'Trocar as cores de brincadeira', sub: 'arriscado', fx: (G, c) => { if (B.chance(0.3)) { B.stat('hap', 5); B.bond(c.s, 3); return `Todo mundo achou genial depois que você explicou a pegadinha. Quase todo mundo.${sobrinhoDe(c)}`; } B.bond(c.s, -12); return { t: `A família comemorou, ligou pra todo mundo... e era o contrário. A explicação levou horas. Você está banid${B.o()} de futuros chás.${sobrinhoDe(c)}`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_pedido_flashmob', min: 18, max: 50, p: 0.04,
  setup: () => { const f = friend(x => x.age >= 18); return f ? { f, ritmo: B.pick(['axé', 'K-pop', 'forró', 'funk melody']) } : null; },
  icon: '💃', title: 'Pedido com flash mob',
  text: (G, c) => `${Quem(c.f)} vai pedir o crush em casamento com um flash mob no shopping e te escalou pra dançar. Você tem uma semana pra decorar uma coreografia de ${c.ritmo}.`,
  choices: [
    { t: 'Ensaiar todas as noites', fx: (G, c) => { B.skill('danca', 6); B.bond(c.f, 8); if (B.chance(0.7)) { B.stat('hap', 6); B.followers(B.rand(100, 2000)); return { t: 'No dia, você arrasou. O crush disse SIM, o shopping aplaudiu de pé e alguém te chamou pra dançar num comercial de iogurte.', c: 'good' }; } return 'Você errou o passo e derrubou o vaso da loja de cosméticos... mas o crush disse SIM na mesma hora. No vídeo, o barulho do vaso parece de propósito.'; } },
    { t: 'Dançar no improviso', fx: (G, c) => { B.bond(c.f, 4); B.followers(B.rand(200, 6000)); if (B.chance(0.4)) { B.stat('hap', 6); return { t: 'Seu improviso foi tão caótico que viralizou: "pessoa aleatória rouba a cena em pedido de casamento". O crush disse sim. Você virou figurinha.', c: 'good' }; } B.stat('hap', -3); return { t: 'Você fez a dança do robô no meio do pedido. O vídeo tem 2 milhões de visualizações. Nos comentários, ninguém perguntou se o pedido foi aceito. Foi.', c: 'bad' }; } },
    { t: 'Ficar só segurando a plaquinha', fx: (G, c) => { B.bond(c.f, 3); return '"CASA COMIGO?" em letras douradas. Você segurou a plaquinha com toda a dignidade e de cabeça para baixo. O crush entortou o pescoço, leu e disse sim, ainda torto.'; } }
  ]
});

B.ev({
  id: 'rl_despedida_solteiro', min: 20, max: 50, p: 0.04,
  setup: () => { const f = friend(x => x.age >= 20); return f ? { f } : null; },
  icon: '🥳', title: (G, c) => 'Despedida de solteir' + (c && c.f && c.f.g === 'f' ? 'a' : 'o'),
  text: (G, c) => `${Quem(c.f)} vai casar e você foi escalad${B.o()} pra organizar a despedida de solteir${o(c.f)}. O orçamento do grupo: ${R$(P$(300))}. As expectativas: Las Vegas.`,
  choices: [
    { t: 'Churrasco com karaokê', fx: (G, c) => { B.bond(c.f, 8); B.stat('hap', 5); return { t: `Teve picanha, sofrência no microfone e ${B.first(c.f)} chorando ao cantar "a música do casal". O casal, depois se soube, tem outra música.`, c: 'good' }; } },
    { t: (G, c) => `Fantasiar ${B.gp(c.f, 'o noivo', 'a noiva')} e sair pela cidade`, fx: (G, c) => { const fant = B.pick(['abacaxi', 'super-herói de bairro', 'pinguim', 'boneco de posto']); if (B.chance(0.6)) { B.bond(c.f, 10); B.stat('hap', 6); return { t: `${B.first(c.f)} passou a noite vestid${o(c.f)} de ${fant}, pedindo moedas "pra ajudar no casamento". Arrecadou uma fortuna em balas e fotos.`, c: 'good' }; } B.bond(c.f, -5); return { t: `${B.first(c.f)} encontrou ${B.pick(['o chefe', 'a futura sogra', 'o padre que vai fazer o casamento'])} na rua, vestid${o(c.f)} de ${fant}. Ninguém riu. Só você.`, c: 'bad' }; } },
    { t: 'Delegar pro grupo', fx: (G, c) => { B.bond(c.f, -3); return 'O grupo decidiu por uma "noite de pizza e jogo de tabuleiro". Foi a despedida mais calma da história. Às 22h todo mundo já tinha ido dormir.'; } }
  ]
});

// o convite de padrinho ou madrinha: a criança, os quarenta anos seguintes e o caderno ficam em js/sys/afilhado.js
B.ev({
  id: 'rl_padrinho_batismo', min: 20, max: 54, p: 0.03,
  cond: G => !!B.sys.afilhado && B.sys.afilhado.pode(G),
  setup: G => B.sys.afilhado.convite(G),
  icon: '🧸', dx: 'O convite', title: () => B.g('Quer ser padrinho?', 'Quer ser madrinha?'),
  text: (G, c) => B.sys.afilhado.texto(c),
  choices: [
    { t: () => `Aceitar emocionad${B.o()}`, fx: (G, c) => { const AF = B.sys.afilhado, s = AF.aceita(c); B.bond(c.s, 12); B.stat('karma', 3); B.stat('hap', 6); return { t: AF.T('Você disse sim antes de %P terminar a frase. %N espirrou em cima de você. Ficou combinado.', s), c: 'good' }; } },
    { t: () => `Aceitar, mas avisar que é péssim${B.o()} com datas`, fx: (G, c) => { const AF = B.sys.afilhado, s = AF.aceita(c, 1); B.bond(c.s, 8); B.stat('hap', 4); return { t: AF.T('“Eu esqueço aniversário”, você avisou. “Eu também”, disse %P. %N tem onze dias e já sabe com quem está lidando.', s), c: 'good' }; } },
    { t: 'Recusar com carinho', fx: (G, c) => { const AF = B.sys.afilhado, s = AF.recusa(c); B.bond(c.s, -8); return { t: AF.T('%P disse que entendia, e entendeu mesmo, lá por agosto. %N ganhou <outro padrinho|outra madrinha>, que toca violão.', s), c: 'bad' }; } },
    { t: 'Dizer que vai pensar', fx: (G, c) => { const AF = B.sys.afilhado, s = AF.pensa(c); return AF.T('“Pensa com calma”, disse %P. %N arrotou. Você entendeu aquilo como um prazo.', s); } }
  ]
});

B.ev({
  id: 'rl_amigos_separacao', min: 25, max: 65, p: 0.04,
  setup: () => { const f = friend(x => x.age >= 28 && !(B.G.am && B.G.am.cas && B.G.am.cas[x.id] != null && B.G.year - B.G.am.cas[x.id] < 4)); return f ? { f } : null; },
  icon: '⚖️', title: 'A guarda dos amigos',
  text: (G, c) => `${Quem(c.f)} se separou depois de anos de relacionamento. Agora vem a parte mais difícil: a partilha dos amigos. ${Ele(c.f)} quer saber de que lado você está.`,
  choices: [
    { t: (G, c) => `Ficar do lado de ${B.first(c.f)}`, fx: (G, c) => { B.bond(c.f, 8); return { t: `Você jurou lealdade eterna e saiu do grupo do casal. ${B.first(c.f)} te chamou de "família". O ex-casal ainda disputa a guarda do grupo do churrasco.`, c: 'good' }; } },
    { t: () => `Ficar neutr${B.o()}, igual à Suíça`, fx: (G, c) => { B.bond(c.f, -3); B.stat('karma', 1); return 'Você declarou neutralidade. Agora vai a dois aniversários, duas confraternizações e mente pros dois sobre onde passou o Réveillon.'; } },
    { t: 'Tentar reconciliar o casal', fx: (G, c) => { if (B.chance(0.25)) { B.bond(c.f, 12); B.stat('hap', 5); return { t: 'Contra todas as probabilidades, eles voltaram! E agora você é o cupido oficial da turma.', c: 'good' }; } B.bond(c.f, -6); return { t: 'Você marcou um jantar "casual" com os dois. Não foi casual. Não foi jantar. Foi uma guerra com farofa.', c: 'bad' }; } }
  ]
});

// ======================================================================
// EVENTOS — FAMÍLIA
// ======================================================================
const volta = (c, w) => { if (IR.partilha) IR.partilha(c.s, c.obj.d, w); }; // o objeto volta anos depois (irmaos.js)
const HERANCA = [
  { n: 'TV de tubo', d: 'a TV de tubo de 29 polegadas (que nem liga mais)', icon: '📺' },
  { n: 'Panela de pressão da família', d: 'a panela de pressão "que nunca explodiu"', icon: '🍲' },
  { n: 'Caderno de receitas', d: 'o caderno de receitas escrito à mão', icon: '📒' },
  { n: 'Relógio cuco', d: 'o relógio cuco da sala', icon: '🕰️' },
  { n: 'Coleção de discos', d: 'a coleção de discos de vinil', icon: '💿' }
];
B.ev({
  id: 'rl_heranca_briga', min: 20, max: 90, p: 0.4,
  cond: () => recentDead(['mae', 'pai']).length > 0 && B.npcs('irmao').some(s => s.age >= 16),
  setup: () => { const d = pickOf(recentDead(['mae', 'pai'])); const s = pickOf(B.npcs('irmao').filter(x => x.age >= 16 && !(d && d.rel === 'mae' && x.rlHalf))); return d && s ? { d, s, obj: B.pick(HERANCA) } : null; },
  icon: '📦', dx: 'A partilha da herança', title: 'Partilha',
  text: (G, c) => `Depois da partida de ${quem(c.d)}, chegou a parte chata: dividir as coisas. Você e ${quem(c.s)} estão de olho no mesmo objeto: ${c.obj.d}.`,
  choices: [
    { t: 'Abrir mão pra evitar briga', fx: (G, c) => { volta(c, 'p'); B.bond(c.s, 10); B.stat('karma', 4); B.stat('hap', -1); return { t: `Você deixou o objeto com ${B.first(c.s)}. Ganhou um abraço demorado e a certeza de que ${B.first(c.d)} teria ficado orgulhos${o(c.d)}.`, c: 'good' }; } },
    { t: 'Brigar até o fim', fx: (G, c) => { B.bond(c.s, -15); if (B.chance(0.5)) { B.addItem({ kind: 'item', name: c.obj.n, icon: c.obj.icon, value: P$(200) }); volta(c, 'eu'); B.stat('hap', 2); return { t: `Você ficou com o objeto — e com ${B.gp(c.s, 'um irmão', 'uma irmã')} que agora só fala com você por áudio de três segundos.`, c: 'bad' }; } volta(c, 'tia'); B.stat('hap', -5); return { t: 'Vocês brigaram tanto que a tia mais velha confiscou o objeto "até vocês aprenderem". Ninguém ficou com nada.', c: 'bad' }; } },
    { t: 'Resolver no par ou ímpar, como na infância', fx: (G, c) => { B.bond(c.s, 6); B.stat('hap', 4); const won = B.chance(0.5); if (won) B.addItem({ kind: 'item', name: c.obj.n, icon: c.obj.icon, value: P$(200) }); volta(c, won ? 'eu' : 'p'); return { t: `Vocês tiraram par ou ímpar, como quando brigavam pela janela do carro. ${won ? 'Você ganhou' : `${B.first(c.s)} ganhou`}, mas o melhor foi rir junto pela primeira vez desde o velório.`, c: 'good' }; } }
  ]
});

B.ev({
  id: 'rl_comparacao_irmao', min: 18, max: 60, p: 0.04,
  setup: () => { const pa = pickOf(B.parents().filter(x => !x.away)); const s = pickOf(B.npcs('irmao').filter(x => x.age >= 18)); return pa && s ? { pa, s, feito: B.pick([...(s.age >= 25 ? ['comprou apartamento', `foi promovid${o(s)}`] : ['passou em tudo na faculdade', 'arrumou o quarto sem ninguém pedir']), 'faz academia todo dia']) } : null; },
  icon: '⚖️', dx: 'A comparação na família', title: 'A comparação',
  text: (G, c) => `Almoço de família. ${B.cap(quemRel(c.pa))} soltou, "sem maldade nenhuma": "Olha só ${B.first(c.s)}, que ${c.feito}. E você, hein?"`,
  choices: [
    { t: 'Rir e mudar de assunto', fx: () => { B.stat('hap', -1); return 'Você riu, pegou mais farofa e perguntou da novela. Esquiva digna de lutador profissional.'; } },
    { t: 'Listar suas conquistas, uma por uma', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.pa, 3); B.stat('hap', 3); return `Você listou tudo, até o certificado de segundo lugar na natação. ${B.first(c.pa)} ficou impressionad${o(c.pa)} e pediu desculpas.`; } B.stat('hap', -3); return { t: `No meio da lista, ${B.first(c.pa)} interrompeu: "Isso é bom, mas ${B.first(c.s)}..." Você desistiu.`, c: 'bad' }; } },
    { t: (G, c) => `Fazer aliança com ${B.first(c.s)}`, fx: (G, c) => { B.bond(c.s, 8); B.bond(c.pa, -2); return { t: `${B.first(c.s)} piscou pra você e disse: "${c.pa.rel === 'mae' ? 'Mãe' : 'Pai'}, para com isso." Solidariedade fraterna. Vocês saíram pra tomar sorvete depois.`, c: 'good' }; } }
  ]
});

B.ev({
  id: 'rl_irmao_sofa', min: 18, max: 60, p: 0.04,
  cond: () => casa(),
  setup: () => { const s = pickOf(B.npcs('irmao').filter(x => x.age >= 18 && !x.royal && !x.married)); return s ? { s } : null; }, // irmão da realeza (que pode ser o monarca) não pede sofá
  icon: '🛋️', title: 'Uns dias no sofá',
  text: (G, c) => `${Quem(c.s)} brigou com ${B.pick(['o senhorio', 'quem dividia o apê', 'a vida'])} e pediu pra ficar "uns dias" no seu sofá. Chegou com uma mochila, um violão e um peixe beta chamado Godofredo.`,
  choices: [
    { t: 'Acolher', fx: (G, c) => { B.bond(c.s, 10); B.stat('hap', -2); B.addPet({ species: 'Peixe', name: 'Godofredo', age: 1 }); return { t: `${B.first(c.s)} ficou dois meses. Lavou a louça às vezes; tocou violão sempre. No fim, vocês ficaram mais próximos do que nunca — e o Godofredo ficou com você.`, c: 'good' }; } },
    { t: 'Dar um prazo de duas semanas', fx: (G, c) => { B.bond(c.s, 4); return `${B.first(c.s)} saiu em treze dias e meio. Você ficou impressionad${B.o()} e um pouquinho com saudade.`; } },
    { t: 'Dizer que não dá', fx: (G, c) => { B.bond(c.s, -10); return { t: `${B.first(c.s)} foi pra casa de um amigo e contou pra família que você "fechou a porta pro próprio sangue". A versão ${dele(c.s)} tem até trilha sonora.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_meio_irmao', min: 16, max: 80, p: 0.02,
  setup: () => {
    const dad = B.allNpcs('pai')[0]; if (!dad) return null;
    if ((B.G.gen || 1) > 1 && !dad.alive && B.G.gh && B.G.gh.h && B.G.gh.h.i === dad.id) return null;
    if ((B.G.gen || 1) > 1 && !dad.alive && B.G.log[0] && (B.G.log[0].items || []).some(i => String(i.t || '').includes(' de ' + B.name(dad) + '. Geração '))) return null; // esse pai foi vivido por você na vida passada: não tem filho escondido
    // a idade precisa caber na vida do pai: nascido com o pai entre 16 anos e a morte dele
    const since = dad.alive ? 0 : (dad.deathYear != null ? Math.max(0, B.G.year - dad.deathYear) : B.age());
    const dadNow = dad.alive ? dad.age : (dad.deathAge ?? dad.age) + since;
    const lo = Math.max(14, since, B.age() - 8), hi = Math.min(95, dadNow - 16, B.age() + 8);
    if (hi < lo) return null;
    const g = B.chance(0.5) ? 'm' : 'f';
    return { dad, h: B.person({ rel: 'irmao', g, first: B.freshName(g, 'BR'), age: B.rand(lo, hi), last: dad.last, bond: 45 }) };
  },
  icon: '🧬', title: (G, c) => (c && c.h ? B.gp(c.h, 'Meio-irmão?', 'Meia-irmã?') : 'Meio-irmão?'),
  text: (G, c) => `Chegou uma mensagem estranha: "Oi! Acho que somos ${B.gpar(c.h, 'irmãos', 'irmãs')}. Meu pai também ${c.dad.alive ? 'é' : 'era'} ${B.name(c.dad)}." Quem escreveu foi ${B.first(c.h)}, ${c.h.age} anos. A foto de perfil tem exatamente o seu nariz.`,
  choices: [
    { t: 'Marcar um encontro', fx: (G, c) => { c.h.rlHalf = true; B.G.npcs.push(c.h); B.stat('hap', 5); B.memory(`Descobriu ${B.gp(c.h, 'um meio-irmão', 'uma meia-irmã')}: ${B.first(c.h)}`, '🧬'); if (c.dad.alive) B.bond(c.dad, -5); return { t: `Vocês se encontraram num café. Mesmo jeito de rir, mesma mania de roer a tampa da caneta. Não tinha como negar: você ganhou ${B.gp(c.h, 'um meio-irmão', 'uma meia-irmã')}.${c.dad.alive && !c.dad.away ? ` ${B.first(c.dad)} ficou vermelho como pimentão quando soube.` : ''}`, c: 'good' }; } },
    { t: () => `Pedir exame de DNA (${R$(P$(800))})`, cond: () => B.cash() >= P$(800), fx: (G, c) => { B.money(-P$(800)); if (B.chance(0.8)) { c.h.rlHalf = true; B.G.npcs.push(c.h); B.stat('hap', 4); return { t: `O DNA confirmou: 99,9%. Você ganhou ${B.gp(c.h, 'um meio-irmão', 'uma meia-irmã')}. ${c.h.age >= 18 ? 'Pra comemorar, vocês dividiram o boleto do exame.' : 'Pra comemorar, vocês dividiram um sorvete de dois sabores.'}`, c: 'good' }; } c.h.rel = 'amigo'; B.G.npcs.push(c.h); return 'O exame deu negativo: era só coincidência de nariz. Vocês riram e viraram ' + B.gpar(c.h, 'amigos', 'amigas') + ' mesmo assim.'; } },
    { t: 'Ignorar a mensagem', fx: () => { B.stat('hap', -2); return 'Você arquivou a conversa. Mas, de vez em quando, abre a foto e fica comparando narizes no espelho.'; } }
  ]
});

B.ev({
  id: 'rl_pai_ausente', min: 12, max: 70, p: 0.05,
  cond: () => B.npcs('pai').some(p => p.away),
  setup: () => { const d = B.npcs('pai').find(p => p.away); return d ? { d, gift: B.pick(['um pacote de pão de queijo', 'uma caixa de bombom meio derretido', 'um álbum de fotos amassado']) } : null; },
  icon: '🚪', dx: 'O pai que apareceu', title: 'Quem é vivo sempre aparece',
  text: (G, c) => `Depois de anos sem notícias, ${B.first(c.d)} — seu pai, aquele que saiu pra "comprar cigarro" — apareceu na porta. Mais velho, mais grisalho, segurando ${c.gift}. "Será que a gente pode conversar?"`,
  choices: [
    { t: 'Dar uma chance', fx: (G, c) => { if (B.chance(0.75)) { c.d.away = false; c.d.bond = B.clamp(Math.max(c.d.bond, 25) + B.rand(5, 15)); B.stat('hap', 4); B.memory(`Reencontrou o pai, ${B.first(c.d)}`, '🫂'); return { t: 'A conversa foi difícil, longa e cheia de silêncios. Mas no fim teve um abraço meio desajeitado. É um começo — e começos são bonitos.', c: 'good' }; } B.stat('hap', -6); return { t: 'Ele prometeu voltar no domingo. Não voltou. Algumas pessoas não mudam — e tudo bem você seguir em frente.', c: 'bad' }; } },
    { t: 'Ouvir, mas manter distância', fx: (G, c) => { B.bond(c.d, 5); B.stat('hap', 2); return 'Você ouviu tudo de braços cruzados. Não perdoou, não brigou. Disse "vamos ver". Pela primeira vez, a escolha foi sua.'; } },
    { t: 'Fechar a porta', fx: (G, c) => { B.bond(c.d, -10); B.stat('hap', 1); return '"Desculpa, agora sou eu que vou ali comprar cigarro." E fechou a porta. Dramático, merecido, com trilha sonora imaginária.'; } }
  ]
});

B.ev({
  id: 'rl_reconciliacao', min: 20, max: 90, p: 0.05,
  setup: () => { const p = pickOf(B.npcs(['mae', 'pai', 'irmao', 'filho', 'avo']).filter(x => x.bond < 25 && !x.away && x.age >= 16)); return p ? { p, why: B.pick(['Uma briga boba virou anos de silêncio.', 'Ninguém lembra mais exatamente o motivo da briga.', 'Os almoços de família viraram campo minado.']) } : null; },
  icon: '🕊️', title: 'Fazer as pazes?',
  text: (G, c) => `Faz tempo que você e ${quem(c.p)} não se falam direito. ${c.why} Hoje, vendo uma foto antiga, bateu saudade.`,
  choices: [
    { t: 'Ligar e pedir desculpas', fx: (G, c) => { if (B.chance(0.55 + c.p.bond / 200 + (B.trait('carismatico') ? 0.15 : 0))) { B.bond(c.p, 25); B.stat('hap', 10); B.stat('karma', 3); B.memory(`Fez as pazes com ${B.first(c.p)}`, '🕊️'); return { t: `${B.first(c.p)} atendeu no segundo toque. Teve choro, risada e um "eu também senti sua falta". Anos de silêncio desmancharam em meia hora.`, c: 'good' }; } B.bond(c.p, 5); return `${B.first(c.p)} atendeu frio e respondeu com monossílabos. Mas atendeu. É uma porta entreaberta.`; } },
    { t: 'Mandar a foto com um coração', fx: (G, c) => { B.bond(c.p, 10); B.stat('hap', 3); return { t: `Você mandou a foto antiga com um "lembra disso? ❤️". ${B.first(c.p)} respondeu: "como eu ia esquecer". Um começo.`, c: 'good' }; } },
    { t: 'Deixar pra depois', fx: () => { B.stat('hap', -3); return 'Você guardou a foto e o orgulho na gaveta. Os dois continuam lá, ocupando espaço.'; } }
  ]
});

B.ev({
  id: 'rl_amigo_oculto_familia', min: 12, max: 90, p: 0.05, cond: G => G.evDone.a_amigo_secreto !== G.me.age,
  setup: () => { const t = pickOf(B.npcs(['mae', 'pai', 'avo', 'tio', 'primo', 'irmao', 'cunhado', 'sogro']).filter(x => x.age >= 10 && !x.away)); return t ? { t, pedido: B.pick(['"não precisa de nada"', 'pediu "qualquer coisinha"', `mandou uma lista com catorze itens, todos acima do limite de ${R$(P$(50))}`]) } : null; },
  icon: '🎁', title: 'Amigo oculto da família',
  text: (G, c) => `Amigo oculto da família no Natal. Você tirou ${quem(c.t)}, que ${c.pedido}.`,
  choices: [
    { t: 'Fazer um presente criativo à mão', fx: (G, c) => { if (B.chance(0.5 + (B.trait('artista') ? 0.25 : 0))) { B.bond(c.t, 8); return { t: `Você montou um porta-retrato com fotos antigas da família. ${B.first(c.t)} passou o dedo em cada foto e postou no Bobogram. Você ganhou o Natal.`, c: 'good' }; } B.bond(c.t, -2); return { t: `O "presente criativo" era um vale-abraço desenhado à mão. ${B.first(c.t)} sorriu amarelo. Muito amarelo.`, c: 'bad' }; } },
    { t: 'Dar meias', fx: (G, c) => { B.bond(c.t, 1); return 'Meias. Clássico. Seguro. Inesquecível pelos motivos errados.'; } },
    { t: 'Reembrulhar um presente do ano passado', sub: 'arriscado', fx: (G, c) => { if (B.chance(0.6)) { B.stat('hap', 3); return 'Passou batido. Reciclagem também é uma forma de amor (ao planeta).'; } B.bond(c.t, -6); return { t: `${B.first(c.t)} abriu e disse: "Ué, mas esse não fui eu que te dei no ano passado?" Foi.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_grupo_familia', min: 14, max: 90, p: 0.05,
  setup: () => { const t = pickOf(B.npcs(['tio', 'avo', 'primo', 'mae', 'pai', 'sogro']).filter(x => x.age >= 30 && !x.away)); return t ? { t, fake: B.pick(['"cientistas comprovam: chá de boldo cura saudade"', '"o governo vai taxar o ar a partir de segunda"', '"manga com leite agora dá multa"', '"o Bobogram vai cobrar por foto de bom dia"']) } : null; },
  icon: '📢', title: 'Grupo da família',
  text: (G, c) => `No grupo da família, ${quem(c.t)} compartilhou que ${c.fake}. Já tem uma fila de "AMÉM" e uma tia perguntando se é verdade.`,
  choices: [
    { t: 'Corrigir com fontes', fx: (G, c) => { if (B.chance(0.4)) { B.bond(c.t, 2); B.stat('int', 1); return { t: `${B.first(c.t)} respondeu "obrigad${o(c.t)}, não sabia!" e apagou. Um milagre de Natal fora de época.`, c: 'good' }; } B.bond(c.t, -5); return { t: `${B.first(c.t)} respondeu: "Você que tá desinformad${B.o()}, vi num site sério." O site se chamava "verdadeoculta.bobo".`, c: 'bad' }; } },
    { t: 'Mandar figurinha de capivara rindo', fx: () => { B.stat('hap', 2); return 'A figurinha gerou 40 respostas e a notícia sumiu lá em cima. Distração estratégica.'; } },
    { t: 'Silenciar o grupo por um ano', fx: () => { B.stat('hap', 4); return 'Você silenciou o grupo. Saúde mental recuperada. Perdeu uns aniversários, um bolo de pote e a discussão sobre quem tinha silenciado o grupo.'; } }
  ]
});

B.ev({
  id: 'rl_avo_historias', min: 14, max: 60, p: 0.05,
  setup: () => { const v = pickOf(B.npcs('avo').filter(x => x.age >= 72)); return v ? { v, n: B.rand(30, 90), hist: B.pick([`de como conheceu ${v.g === 'f' ? 'seu avô' : 'sua avó'} num baile de Carnaval`, 'da enchente que levou até a vaca do vizinho', 'do dia em que viu um disco voador no sítio', `de quando ia pra escola descalç${o(v)}, "e era feliz"`]) } : null; },
  icon: '🎙️', title: 'Aquela história de novo',
  text: (G, c) => `${B.cap(quemRel(c.v))} ${B.first(c.v)} está contando pela ${c.n}ª vez a história ${c.hist}.`,
  choices: [
    { t: 'Gravar as histórias no celular', fx: (G, c) => { B.bond(c.v, 10); B.stat('hap', 6); c.v.rlRecorded = true; B.memory(`Gravou as histórias de ${B.first(c.v)}`, '🎙️'); return { t: 'Você gravou horas de histórias, risadas e causos. No fundo dá para ouvir a panela, a novela e alguém perguntando se é para pôr mais água no feijão.', c: 'good' }; } },
    { t: 'Fingir surpresa, como se fosse a primeira vez', fx: (G, c) => { B.bond(c.v, 6); return `"Nossa, sério?!", você disse no ponto certo, como sempre. ${B.first(c.v)} pôs um detalhe novo, um cachorro, para agradecer.`; } },
    { t: 'Completar a frase final antes', fx: (G, c) => { B.bond(c.v, 3); B.stat('hap', 2); return `Você soltou o final antes ${dele(c.v)}. ${B.first(c.v)} te olhou séri${o(c.v)}... e caiu na risada: "Então você presta atenção, hein?"`; } }
  ]
});

// ======================================================================
// EVENTOS — FILHOS E NETOS
// ======================================================================
B.ev({
  id: 'rl_filho_bloqueou', min: 28, max: 70, p: 0.05,
  setup: () => { const k = kidIn(13, 17); return k ? { k } : null; },
  icon: '🚫', dx: 'O bloqueio no Bobogram', title: 'Bloqueio',
  text: (G, c) => `Você comentou "${B.gp(c.k, 'lindo', 'linda')} d${B.g('o papai', 'a mamãe')} ❤️❤️" na foto de ${B.first(c.k)} no Bobogram. Dez minutos depois: bloquead${B.o()}.`,
  choices: [
    { t: 'Criar um perfil fake pra continuar acompanhando', fx: (G, c) => { B.stat('hap', 2); if (B.chance(0.5)) { B.bond(c.k, -6); return { t: `${B.first(c.k)} descobriu o perfil "Fã Secret${B.o()} 123" em dois dias. O nível de vergonha alheia na casa bateu recorde histórico.`, c: 'bad' }; } return 'Ninguém descobriu (ainda). Você viu a foto de um cabelo novo três dias antes de o cabelo chegar em casa, e teve que fazer cara de surpresa.'; } },
    { t: 'Respeitar o espaço', fx: (G, c) => { B.bond(c.k, 6); return { t: `Você não falou nada. Um mês depois, ${B.first(c.k)} te desbloqueou e curtiu uma foto sua de 2 anos atrás. Você não comentou. Contou para todo mundo, mas não comentou.`, c: 'good' }; } },
    { t: () => `Desligar o wi-fi até ser desbloquead${B.o()}`, fx: (G, c) => { B.bond(c.k, -4); B.stat('hap', 3); return `Em 4 minutos e 32 segundos você foi desbloquead${B.o()}. No quinto minuto, com o sinal de volta, veio um coração. Um só.`; } }
  ]
});

B.ev({
  id: 'rl_filho_sai_casa', min: 36, max: 75, p: 0.08,
  cond: () => !K2(), // o kids2 já narra a saída de casa (kd_mudanca), sabendo se o filho estuda, casou ou voltou
  setup: () => { const k = kidIn(18, 24, x => !x.rlMoved); return k ? { k, why: B.pick(['passou numa faculdade em outra cidade', 'arrumou emprego e vai dividir apê com amigos', 'quer "ter o próprio espaço"']) } : null; },
  icon: '🎒', title: 'Saindo de casa',
  text: (G, c) => `${B.first(c.k)} anunciou que vai sair de casa: ${c.why}. A mochila já está pronta; o seu coração, nem tanto.`,
  choices: [
    { t: () => `Ajudar com a mudança (${R$(P$(3000))})`, cond: () => B.cash() >= P$(3000), fx: (G, c) => { c.k.rlMoved = true; B.money(-P$(3000)); B.bond(c.k, 10); B.stat('hap', -3); return { t: `Você montou móveis, encheu a geladeira e deixou um bilhete: "qualquer coisa, liga". ${B.first(c.k)} ligou no mesmo dia: "Como liga o fogão?"`, c: 'good' }; } },
    { t: () => `Chorar escondid${B.o()} no banheiro`, fx: (G, c) => { c.k.rlMoved = true; B.bond(c.k, 4); B.stat('hap', -6); return `Você disse "que bom, ${B.gp(c.k, 'filho', 'filha')}!" com um sorriso enorme e depois chorou 40 minutos abraçad${B.o()} no travesseiro que ficou.`; } },
    { t: 'Transformar o quarto em escritório no mesmo dia', fx: (G, c) => { c.k.rlMoved = true; B.stat('hap', 5); B.bond(c.k, -6); return { t: `Antes do Ubobo chegar, você já estava medindo o quarto com a trena. ${B.first(c.k)} viu pela janela do carro e mandou: "Sério isso?" Sério.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_filho_nemnem', min: 50, max: 80, p: 0.05,
  setup: () => { const k = kidIn(28, 35, x => !x.rlMoved && !x.married); return k ? { k, roupa: B.pick(['o tênis de corrida (que nunca correu)', 'a roupa de academia (que nunca foi)', 'o uniforme do futsal de quinta']) } : null; },
  icon: '🛏️', dx: 'O filho que não sai de casa', title: 'O eterno hóspede',
  text: (G, c) => `${B.first(c.k)} tem ${c.k.age} anos, mora com você, ocupa o banheiro por 40 minutos e chama a geladeira de "nossa". Ontem pediu pra você lavar ${c.roupa}.`,
  choices: [
    { t: 'Dar um ultimato com prazo', fx: (G, c) => { if (B.chance(0.5)) { c.k.rlMoved = true; B.bond(c.k, -3); B.stat('hap', 6); return { t: `Seis meses de prazo. Em cinco, ${B.first(c.k)} arrumou um apê minúsculo. Você chorou na despedida. Às seis da tarde já tinha medido o quarto com a trena.`, c: 'good' }; } B.bond(c.k, -8); return { t: `${B.first(c.k)} ficou ofendid${o(c.k)} e passou três dias "pensando no futuro" deitad${o(c.k)} no sofá. O ultimato segue em negociação.`, c: 'bad' }; } },
    { t: 'Cobrar um aluguel simbólico', fx: (G, c) => { B.money(P$(3000)); B.bond(c.k, -2); return `Pagou! Via Pix agendado, com a mensagem "obrigad${o(c.k)} pela hospedagem 🙄". Você achou o Pix ofensivo e o valor justo.`; } },
    { t: 'Deixar ficar — alguém tem que cuidar do wi-fi', fx: (G, c) => { B.bond(c.k, 6); B.stat('hap', -2); return `Acordo fechado: ${B.first(c.k)} cuida da internet, do controle remoto e das senhas. Você cuida do resto. Caiu a internet na terça, e você reclamou com o suporte, que estava de pijama.`; } }
  ]
});

B.ev({
  id: 'rl_filho_apresenta_par', min: 35, max: 80, p: 0.06,
  setup: () => { const k = kidIn(18, 30, x => !x.married); return k ? { k, desc: B.pick(['é coach quântico e quer alinhar seus chakras antes da sobremesa', `tem uma tatuagem do rosto de ${k.first} no braço`, k.age >= 21 ? `tem quinze anos a mais que ${k.first} e chama você de "parça"` : 'chama você de "parça" desde o primeiro minuto', 'não come carne e trouxe uma lasanha de jaca', 'é educada demais, do tipo que agradece até a porta — o que é suspeito']) } : null; },
  icon: '💑', title: 'Conhecendo o mozão',
  text: (G, c) => `${B.first(c.k)} trouxe "o mozão" pra jantar e conhecer a família. Quando a campainha toca, você descobre que a pessoa ${c.desc}.`,
  choices: [
    { t: 'Receber de braços abertos', fx: (G, c) => { B.bond(c.k, 8); return { t: `Você recebeu o mozão como se fosse da família. Depois, ${B.first(c.k)} mandou: "obrigad${o(c.k)} por não me envergonhar". A régua estava baixa, mas você passou.`, c: 'good' }; } },
    { t: 'Fazer um interrogatório', fx: (G, c) => { B.bond(c.k, -6); B.stat('hap', 3); return { t: `Você perguntou salário, signo, time e intenções. O mozão suou. ${B.first(c.k)} não fala com você há dois dias, mas você tem um dossiê completo.`, c: 'bad' }; } },
    { t: (G, c) => `Mostrar fotos de ${B.first(c.k)} bebê`, fx: (G, c) => { B.bond(c.k, -3); B.stat('hap', 5); return `Você tirou o álbum: ${B.first(c.k)} de fralda na piscininha, ${B.first(c.k)} vestid${o(c.k)} de abóbora, ${B.first(c.k)} chorando no colo do Papai Noel. O mozão amou. ${B.first(c.k)} queria sumir.`; } }
  ]
});

B.ev({
  id: 'rl_filho_imaginario', min: 20, max: 60, p: 0.08,
  setup: () => { const k = kidIn(3, 6); return k ? { k, n: B.pick(['Seu Jurandir', 'Capitão Bolacha', 'Dona Formiga', 'Tico Tufão']), mania: B.pick(['exige um lugar na mesa do jantar', 'tem medo do aspirador de pó', 'é um dinossauro vegetariano de três metros', 'é o "dono" oficial do controle da TV']) } : null; },
  icon: '👻', title: 'O amigo imaginário',
  text: (G, c) => `${B.first(c.k)} tem um amigo imaginário chamado ${c.n}, que ${c.mania}.`,
  choices: [
    { t: (G, c) => `Pôr um prato na mesa para ${c.n}`, fx: (G, c) => { B.bond(c.k, 8); B.stat('hap', 3); return { t: `Você serviu ${c.n} com todo o respeito. ${B.first(c.k)} ficou radiante. ${c.n}, segundo relatos, achou o feijão meio sem sal.`, c: 'good' }; } },
    { t: 'Explicar que amigos imaginários não existem', fx: (G, c) => { B.bond(c.k, -6); return { t: `${B.first(c.k)} chorou e explicou que ${c.n} ficou de coração partido. Você foi colocad${B.o()} de castigo por ${c.n}. Por uma semana.`, c: 'bad' }; } },
    { t: (G, c) => `Fazer amizade com ${c.n} também`, fx: (G, c) => { B.bond(c.k, 10); B.stat('hap', 5); return { t: `Agora vocês três brincam juntos. ${c.n} é imbatível no esconde-esconde: ninguém nunca acha.`, c: 'good' }; } }
  ]
});

B.ev({
  id: 'rl_filho_teatro', min: 22, max: 65, p: 0.06,
  setup: () => { const k = kidIn(4, 10); return k ? { k, papel: B.pick(['a árvore número 3', 'um pé de alface', 'o sol (sem falas)', 'a ovelha que tosse']) } : null; },
  icon: '🎭', title: 'Apresentação da escola',
  text: (G, c) => `Apresentação de fim de ano na escola de ${B.first(c.k)}. ${Ele(c.k)} vai ser ${c.papel} e pediu, com os olhos brilhando: "Você vai, né?"`,
  choices: [
    { t: 'Ir e filmar tudo', fx: (G, c) => { B.bond(c.k, 10); B.stat('hap', 5); return { t: `Você chegou cedo, pegou a primeira fila e gritou o nome de ${B.first(c.k)} quando ${ele(c.k)} entrou. ${Ele(c.k)} acenou pra você no meio da cena. Melhor espetáculo do mundo.`, c: 'good' }; } },
    { t: 'Ir e chorar descontroladamente', fx: (G, c) => { B.bond(c.k, 8); B.stat('hap', 6); return { t: 'Você chorou na primeira fala. Na segunda, o casal do lado te passou um lencinho. Na terceira, eles também choravam.', c: 'good' }; } },
    { t: 'Não dá, tenho compromisso', fx: (G, c) => { B.bond(c.k, -10); B.stat('hap', -4); return { t: `Você assistiu ao vídeo depois. ${B.first(c.k)} procurou você na plateia a apresentação inteira. Essa doeu.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_filho_vestibular', min: 33, max: 75, p: 0.06,
  // com o kids2, a escolha do curso vem antes do ENEM (15–16 anos, caminho ainda em aberto): o curso conversado em casa vira o curso prestado
  setup: () => { const k = K2() ? kidIn(15, 16, x => !(x.kd && (x.kd.path || (x.kd.m && x.kd.m.enem != null)))) : kidIn(16, 18); return k ? { k, curso: B.pick(['Artes Cênicas', 'Música', 'Filosofia', 'Gastronomia', 'Cinema', 'Dança']), opina: B.pick(['A família inteira já opinou.', 'Uma vizinha perguntou se "isso dá dinheiro".', 'O tio disse que "isso não é profissão".']) } : null; },
  icon: '🎓', title: 'Escolha de curso',
  text: (G, c) => `${B.first(c.k)} anunciou que quer prestar vestibular para ${c.curso}. ${c.opina}`,
  choices: [
    { t: 'Apoiar 100%', fx: (G, c) => { B.bond(c.k, 12); c.k.int = B.clamp(c.k.int + 2); c.k.rlCurso = c.curso; return { t: `Você disse: "Vai fundo." ${B.first(c.k)} te abraçou forte e estudou como nunca. Seja o que for, vai ser com vontade.`, c: 'good' }; } },
    { t: 'Sugerir Medicina ou Direito', fx: (G, c) => { B.bond(c.k, -8); return { t: `${B.first(c.k)} revirou os olhos tão forte que quase viu o próprio cérebro. A conversa terminou com uma porta batendo.`, c: 'bad' }; } },
    { t: 'Propor um meio-termo', fx: (G, c) => { B.bond(c.k, 3); c.k.rlCurso = c.curso; return `Você sugeriu ${c.curso} com um curso técnico de garantia. ${B.first(c.k)} topou, desconfiad${o(c.k)}. Negociação digna de diplomata.`; } }
  ]
});

B.ev({
  id: 'rl_filho_carro', min: 36, max: 75, p: 0.05,
  cond: () => temCarro(),
  setup: () => { const k = kidIn(18, 26); return k ? { k, pra: B.pick(['ir a uma festa', 'levar o crush pra jantar', 'viajar com os amigos no feriado']) } : null; },
  icon: '🔑', dx: 'O carro emprestado', title: 'Me empresta o carro?',
  text: (G, c) => `${B.first(c.k)} pediu seu carro emprestado pra ${c.pra}. Promete devolver "do jeitinho que pegou".`,
  choices: [
    { t: 'Emprestar', fx: (G, c) => { const r = Math.random(); if (r < 0.5) { B.bond(c.k, 8); return { t: `O carro voltou limpo, abastecido e com um cheirinho de ${B.pick(['pipoca', 'perfume barato', 'cachorro molhado'])}. Você aceitou.`, c: 'good' }; } if (r < 0.8) { B.bond(c.k, 5); return 'O carro voltou com o tanque vazio e 40 embalagens de salgadinho no banco de trás. Mas inteiro.'; } const v = P$(1500); B.money(-v); return { t: `${B.first(c.k)} voltou com um amassado no para-choque e a frase "o poste apareceu do nada". O conserto custou ${R$(v)}.`, c: 'bad' }; } },
    { t: 'Emprestar com 15 regras plastificadas', fx: (G, c) => { B.bond(c.k, 2); return 'Você entregou a chave com uma lista plastificada. Regra 7: "não mexa nas minhas músicas salvas". Foi a única quebrada.'; } },
    { t: 'Negar', fx: (G, c) => { B.bond(c.k, -6); return { t: `${B.first(c.k)} foi de Ubobo e mandou o print da corrida: ${R$(P$(87))}. Legenda: "obrigad${o(c.k)} pelo apoio".`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_filhos_brigam', min: 25, max: 65, p: 0.05,
  setup: () => { const ks = B.shuffle(B.kids().filter(k => k.age >= 5 && k.age <= 17)); return ks.length >= 2 ? { a: ks[0], b: ks[1], why: B.pick(['de quem senta na janela do carro', 'do último biscoito do pacote', 'de quem escolhe o desenho', 'de quem olhou pra quem primeiro']) } : null; }, // "por causa de + o" virava "de o"
  icon: '🥊', dx: 'Briga de irmãos', title: (G, c) => (c && B.gpar2(c.a, c.b, false, true) ? 'Guerra de irmãs' : 'Guerra de irmãos'),
  text: (G, c) => `${B.first(c.a)} e ${B.first(c.b)} estão brigando — de novo — por causa ${/^d[eo] /.test(c.why) ? c.why : 'de ' + c.why}. Os gritos já chegaram aos vizinhos.`,
  choices: [
    { t: 'Dividir tudo exatamente ao meio', fx: (G, c) => { B.bond(c.a, 2); B.bond(c.b, 2); return `Você usou régua, balança e cronômetro. Justiça perfeita. ${B.gpar2(c.a, c.b, 'Os dois', 'As duas')} reclamaram igualmente — sinal de que foi justo.`; } },
    { t: (G, c) => `Castigo ${B.gpar2(c.a, c.b, 'pros dois', 'pras duas')}`, fx: (G, c) => { B.bond(c.a, -4); B.bond(c.b, -4); return `${B.gpar2(c.a, c.b, 'Os dois', 'As duas')} de castigo. Em dez minutos estavam ${B.gpar2(c.a, c.b, 'unidos', 'unidas')}... contra você. Pelo menos pararam de brigar entre si.`; } },
    { t: 'Deixar que se resolvam', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.a, 3); B.bond(c.b, 3); B.stat('hap', 2); return { t: `Você foi tomar um café. Quando voltou, ${B.gpar2(c.a, c.b, 'os dois brincavam juntos', 'as duas brincavam juntas')} como se nada tivesse acontecido. Crianças.`, c: 'good' }; } B.money(-P$(80)); B.stat('hap', -4); return { t: 'Eles se resolveram... com o vaso da sala no meio. O vaso não sobreviveu.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'rl_filho_casamento', min: 45, max: 90, p: 0.06,
  cond: () => !K2(), // o kids2 já narra o casamento do filho (kd_casamento) e cria o genro ou a nora: sem casamento contado duas vezes
  setup: () => { const k = kidIn(23, 40, x => !x.married); return k ? { k } : null; },
  icon: '💒', title: 'Casamento na família',
  text: (G, c) => `${B.first(c.k)} vai se casar! E veio com a pergunta que ${B.g('todo pai', 'toda mãe')} teme: "Você ajuda com a festa?" O orçamento cabe num pedido de empréstimo.`,
  choices: [
    { t: () => `Bancar a festa (${R$(P$(30000))})`, cond: () => B.cash() >= P$(30000), fx: (G, c) => { B.money(-P$(30000)); c.k.married = true; B.bond(c.k, 15); B.stat('hap', 10); B.memory(`Casamento de ${B.first(c.k)}`, '💒'); return { t: `Você bancou a festa, dançou a valsa e fez um discurso que fez até o DJ chorar. ${B.first(c.k)} disse que foi o dia mais feliz da vida ${dele(c.k)}.`, c: 'good' }; } },
    { t: () => `Ajudar com uma parte (${R$(P$(8000))})`, cond: () => B.cash() >= P$(8000), fx: (G, c) => { B.money(-P$(8000)); c.k.married = true; B.bond(c.k, 8); B.stat('hap', 7); B.memory(`Casamento de ${B.first(c.k)}`, '💒'); return { t: 'Você pagou os docinhos e o DJ. Os bem-casados foram os melhores que a família já provou.', c: 'good' }; } },
    { t: 'Oferecer apoio emocional', fx: (G, c) => { c.k.married = true; B.bond(c.k, -3); B.stat('hap', 3); return `Você ofereceu "todo o seu amor". ${B.first(c.k)} agradeceu e fez um casamento simples no cartório, com churrasco na laje depois. Foi lindo do mesmo jeito.`; } }
  ]
});

B.ev({
  id: 'rl_neto_pede', min: 50, max: 110, p: 0.06, once: false,
  setup: () => { const n = netoIn(5, 16); return n ? { n, pedido: B.pick([n.age >= 9 ? 'me dá um celular novo? O meu é de três anos atrás!' : 'me dá aquele brinquedo que apareceu na TV? Todo mundo da escola tem!', 'posso dormir aqui sábado? Lá em casa não pode comer doce.', 'me ensina a fazer aquele bolo?', `me empresta dinheiro? Te pago quando eu for famos${o(n)}.`]) } : null; },
  icon: '🧒', title: 'Pedido de neto',
  text: (G, c) => `${Quem(c.n)} chegou com aquela carinha: "${B.g('Vovô', 'Vovó')}, ${c.pedido}"`,
  choices: [
    { t: 'Dizer sim, claro', fx: (G, c) => { B.money(-P$(B.rand(50, 400))); B.bond(c.n, 8); B.stat('hap', 3); return { t: `Você disse sim, claro. Avós existem pra isso. Os pais de ${B.first(c.n)} reclamaram; você fingiu que não ouviu.`, c: 'good' }; } },
    { t: 'Negociar: só com nota boa', fx: (G, c) => { B.bond(c.n, 3); c.n.int = B.clamp(c.n.int + 1); return `Acordo fechado. ${B.first(c.n)} tirou 9 em matemática e cobrou no mesmo dia. Você cumpriu, orgulhos${B.o()}.`; } },
    { t: 'Dizer não com carinho', fx: (G, c) => { B.bond(c.n, -3); return `"Agora não, meu bem." ${B.first(c.n)} fez bico por três minutos e depois pediu pra ver desenho com você. Rancor de neto dura pouco.`; } }
  ]
});

B.ev({
  id: 'rl_neto_dancinha', min: 55, max: 100, p: 0.05,
  setup: () => { const n = netoIn(8, 20); return n ? { n } : null; },
  icon: '🕺', title: 'Dancinha viral',
  text: (G, c) => `${Quem(c.n)} quer gravar uma dancinha viral com você pro Bobogram. "Vai ser rapidinho, ${B.g('vô', 'vó')}!" Foram 47 tentativas.`,
  choices: [
    { t: 'Topar e dançar com tudo', fx: (G, c) => { B.followers(B.rand(500, 50000)); B.fame(1); B.stat('hea', -1); B.bond(c.n, 10); B.stat('hap', 6); return { t: `O vídeo viralizou! "${B.g('Vovô', 'Vovó')} que dança melhor que o neto" teve milhões de visualizações. Agora te reconhecem na fila do pão.`, c: 'good' }; } },
    { t: 'Dançar do jeito do seu tempo', fx: (G, c) => { B.bond(c.n, 6); B.stat('hap', 4); B.followers(B.rand(50, 3000)); return { t: `Você fez o passinho da sua época. ${B.first(c.n)} achou "vintage". A internet achou icônico.`, c: 'good' }; } },
    { t: 'Recusar e dar um sermão sobre celular', fx: (G, c) => { B.bond(c.n, -5); B.followers(B.rand(100, 8000)); return `"Na minha época a gente brincava na rua!" ${B.first(c.n)} gravou o sermão. Viralizou do mesmo jeito.`; } }
  ]
});

// ======================================================================
// EVENTOS AUTOMÁTICOS (só diário)
// ======================================================================
B.ev({
  id: 'rl_auto_casal_irmaos', min: 40, max: 110, p: 0.06,
  setup: () => { const p = B.spouse(); return p && yrsMarried(p) >= 15 ? { p } : null; },
  icon: '👫',
  fx: (G, c) => { B.stat('hap', 2); B.bond(c.p, 2); return `Um garçom perguntou se você e ${B.first(c.p)} eram ${B.gpar(c.p, 'irmãos', 'irmãs')}. Depois de tantos anos ${B.gpar(c.p, 'juntos', 'juntas')}, vocês até riem igual.`; }
});
B.evCap(B.ev({
  id: 'rl_auto_mae_liga', min: 18, max: 65, p: 0.04, once: false,
  setup: () => { const m = B.npcs('mae')[0]; return m && !B.moraCom(m) ? { m } : null; },
  icon: '📞',
  fx: (G, c) => { B.bond(c.m, 1); return B.freshPick('rl_auto_mae_liga', [`Sua mãe ligou só pra saber se você já comeu, se está agasalhad${B.o()} e se viu a previsão do tempo. Três vezes na mesma semana.`, 'Sua mãe mandou um áudio de cinco minutos que começava com "não é nada urgente".', 'Sua mãe descobriu as figurinhas e agora manda quinze por dia. Todas de gatinho.', 'Sua mãe ligou pra contar a novela inteira e, no fim, perguntou "e você, tudo bem?". Você respondeu em quatro segundos.', 'Sua mãe te mandou a foto de um bolo que ela fez, com a legenda "tá vendo o que você perde não vindo aqui".', 'Sua mãe ligou de vídeo com a câmera no queixo durante 20 minutos. Foi uma ótima conversa com o queixo dela.']); }
}), { cd: 6, max: 4 });
B.ev({
  id: 'rl_auto_pai_piada', min: 10, max: 60, p: 0.035, once: false,
  setup: () => { const d = B.npcs('pai').find(p => !p.away); return d ? { d } : null; },
  icon: '🤓',
  fx: (G, c) => { B.bond(c.d, 1); return B.pick(['Seu pai mandou no grupo da família uma piada de tiozão tão ruim que deu a volta e ficou boa.', 'Seu pai passou 40 minutos explicando o caminho até um lugar que você ia de GPS.', 'Seu pai atendeu o celular gritando "ALÔ" como se a ligação viesse de outro planeta.']); }
});
B.ev({
  id: 'rl_auto_amigo_meme', min: 14, max: 60, p: 0.035, once: false,
  setup: () => { const f = friend(); return f ? { f } : null; },
  icon: '😂',
  fx: (G, c) => { B.bond(c.f, 3); return `Você e ${B.first(c.f)} trocaram ${B.rand(200, 900)} memes este ano. Pesquisas indicam: amizade é 90% isso.`; }
});
B.ev({
  id: 'rl_auto_irmao_foto', min: 14, max: 70, p: 0.05,
  setup: () => { const s = pickOf(B.npcs('irmao').filter(x => x.age >= 12)); return s ? { s } : null; },
  icon: '🖼️',
  fx: (G, c) => { B.stat('hap', -1); B.bond(c.s, 1); return `${Quem(c.s)} postou no grupo da família uma foto sua de criança ${B.pick([`vestid${B.o()} de abelha`, 'com a franja cortada em casa', 'chorando no colo do Papai Noel'])}. Já tem 32 reações.`; }
});
B.ev({
  id: 'rl_auto_filho_girias', min: 30, max: 80, p: 0.05,
  setup: () => { const k = kidIn(12, 20); return k ? { k } : null; },
  icon: '🙊',
  fx: (G, c) => `Você tentou usar uma gíria nova perto de ${B.first(c.k)}. ${Ele(c.k)} pediu, por favor, que você nunca mais fizesse isso.`
});
B.ev({
  id: 'rl_auto_neto_desenho', min: 45, max: 110, p: 0.05,
  setup: () => { const n = netoIn(3, 9); return n ? { n } : null; },
  icon: '🖍️',
  fx: (G, c) => { B.stat('hap', 3); B.bond(c.n, 2); return { t: `${Quem(c.n)} te desenhou como ${B.pick(['um dinossauro de óculos', 'uma batata feliz', 'um super-herói de bengala', 'um sol de bigode'])}. O desenho está na geladeira, com honras de obra-prima.`, c: 'good' }; }
});
B.ev({
  id: 'rl_auto_sogra_marmita', min: 20, max: 80, p: 0.05,
  setup: () => { const s = pickOf(B.npcs('sogro').filter(x => x.g === 'f')); return s ? { s } : null; },
  icon: '🍱',
  fx: (G, c) => { B.bond(c.s, 2); B.stat('hap', 1); return `${dona(c.s)} mandou uma marmita de ${B.pick(['feijoada', 'escondidinho', 'arroz-doce', 'galinhada'])} "porque você está muito magr${B.o()}". Você não está. Mas aceitou.`; }
});
B.ev({
  id: 'rl_auto_pet_ciume', min: 16, max: 80, p: 0.05,
  setup: () => { const p = B.partner(); const pet = pickOf(B.npcs('pet').filter(x => ['Cachorro', 'Gato'].includes(x.species))); return p && pet ? { p, pet } : null; },
  icon: '🐶',
  fx: (G, c) => `${c.pet.first} decidiu que ${B.first(c.p)} é ${B.gp(c.p, 'seu rival', 'sua rival')} oficial e deita exatamente no lugar ${dele(c.p)} no sofá. Todo santo dia.`
});
B.ev({
  id: 'rl_auto_genro', min: 45, max: 100, p: 0.06,
  setup: () => { const k = pickOf(B.kids().filter(x => x.married)); return k ? { k } : null; },
  icon: '🤝',
  fx: (G, c) => { B.stat('hap', 2); return `O par de ${B.first(c.k)} começou a te chamar de "${B.g('sogrão', 'sogrinha')}". Você finge que não gosta.`; }
});
B.ev({
  id: 'rl_auto_avo_doce', min: 2, max: 10, p: 0.05,
  setup: () => { const v = pickOf(B.npcs('avo')); return v ? { v } : null; },
  icon: '🍬',
  fx: (G, c) => { B.bond(c.v, 2); B.stat('hap', 2); return { t: `${B.cap(quemRel(c.v))} ${B.first(c.v)} te deu doce escondido antes do almoço. ${B.osPais()} fingiram não ver. Aliança secreta firmada.`, c: 'good' }; }
});

})();
