/* BoboLife — Melhor idade (60+): menu de atividades com rotina, a "turma da praça" (amigos idosos fixos que envelhecem e partem) e eventos leves. Prefixo sn_ · estado em G.sn */
'use strict';
(function () {
const B = window.B;
const SN = B.sys.senior = {};
const UI = () => B.ui;

// ======================================================================
// UTILIDADES
// ======================================================================
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const S = (k, d) => B.stat(k, d);
const o = () => B.o();
const one = a => (a && a.length ? B.pick(a) : null);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const gg = (g, m, f) => (g === 'f' ? f : m);
const oa = p => B.gp(p, 'o', 'a');
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const dele = p => B.gp(p, 'dele', 'dela');
const seu = p => (p.g === 'f' ? 'Dona ' : 'Seu ') + p.first;          // "Seu Durval" / "Dona Nair"
const doSeu = p => (p.g === 'f' ? 'da ' : 'do ') + seu(p);            // "do Seu Durval"
const nm = p => B.first(p);
const vo = () => B.g('vô', 'vó');
const netos = (a = 0, b = 200) => B.npcs('neto').filter(n => n.age >= a && n.age <= b);
const netoW = n => `${B.gp(n, 'seu neto', 'sua neta')} ${nm(n)}`;
const NetoW = n => B.cap(netoW(n));
const sorte = () => (B.trait('sortudo') ? 0.12 : 0) - (B.trait('azarado') ? 0.12 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const charme = (b = 0.5) => L(b + (B.trait('carismatico') ? 0.2 : 0) - (B.trait('timido') ? 0.12 : 0));
const esperto = (b = 0.45) => L(b + ((B.me().int || 50) - 50) / 120 + (B.trait('genio') ? 0.15 : 0));
const fraco = () => (B.me().hea || 0) < 25;      // saúde fraquinha: atividades mais leves
const fraquinho = () => (B.me().hea || 0) < 12;  // saúde muito baixa: só o essencial
const prefG = () => (B.sys.people && B.sys.people.prefG ? B.sys.people.prefG() : (B.me().g === 'm' ? 'f' : 'm'));
const gOk = g => { const me = B.me(); return me.orient === 'b' || (me.orient === 'g' ? g === me.g : g !== me.g); };
const lista = arr => arr.length <= 1 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];
const tripsN = G => (G.flags.trips || 0) + (G.flags.tr_mochila || 0) + (G.flags.tr_fora || 0);

const NOMES = {
  m: ['Durval', 'Juvenal', 'Osvaldo', 'Valdemar', 'Nestor', 'Genésio', 'Aristides', 'Benedito', 'Clóvis', 'Laerte', 'Moacir', 'Sebastião', 'Waldir', 'Otacílio', 'Jurandir', 'Leopoldo', 'Anselmo', 'Romualdo',
    'Ademar', 'Agenor', 'Alcides', 'Arlindo', 'Belmiro', 'Dorival', 'Euclides', 'Fausto', 'Geraldo', 'Hermes', 'Lindolfo', 'Nelson', 'Orlando', 'Rubens', 'Tadeu', 'Virgílio', 'Amadeu', 'Teodoro'],
  f: ['Nair', 'Zilda', 'Odete', 'Dirce', 'Iolanda', 'Neusa', 'Jurema', 'Cleide', 'Filomena', 'Rosário', 'Benedita', 'Ercília', 'Wanda', 'Zuleica', 'Diva', 'Celeste', 'Hilda', 'Alzira',
    'Adelaide', 'Albertina', 'Aurora', 'Carmelita', 'Conceição', 'Dalva', 'Edite', 'Eunice', 'Glória', 'Ivone', 'Lourdes', 'Marlene', 'Nadir', 'Olga', 'Penha', 'Terezinha', 'Zenaide', 'Matilde']
};
// manias da turma (cada membro tem uma; aparecem nos textos)
const QUIRKS = [
  () => 'que jura que nunca perdeu no dominó (perde toda semana)',
  () => 'que sabe de cor a escalação de todas as Copas',
  () => 'que leva bolo de fubá pra praça toda quinta',
  () => 'que conta a mesma piada do papagaio há trinta anos',
  () => 'que é a central de notícias do bairro',
  p => `que reclama do joelho, mas é ${B.gp(p, 'o primeiro', 'a primeira')} a chegar no baile`,
  () => 'que fotografa tudo com um tablet do tamanho de uma janela',
  p => `que dá conselho de saúde sem nunca ter sido ${B.gp(p, 'médico', 'médica')}`,
  () => 'que não perde um capítulo de novela',
  () => 'que chama cada pombo da praça pelo nome',
  () => 'que anda com uma garrafa térmica de café pra turma inteira',
  () => 'que guarda a primeira moeda que ganhou na vida'
];
// a história que a turma conta no velório (mesma ordem das manias)
const STORIES = [
  p => `a vez em que ${ele(p)} perdeu no dominó e pôs a culpa no vento`,
  p => `o dia em que ${ele(p)} recitou a escalação de um time que já não existe, no meio da missa, e o padre completou o ataque`,
  p => `a quinta-feira em que o bolo de fubá ${dele(p)} solou e ${ele(p)} anunciou, com a cara mais séria do mundo, que era "pudim de fubá"`,
  p => `a piada do papagaio, pela última vez, do jeitinho que ${ele(p)} contava`,
  p => `a fofoca que ${ele(p)} espalhou sobre um casamento que nunca existiu (e que quase aconteceu, de tanto que falaram)`,
  p => `a noite em que ${ele(p)} reclamou do joelho até a banda começar e depois dançou até o salão fechar`,
  p => `a história das três mil fotos tremidas que ${ele(p)} tirou da turma, todas com o dedo na frente`,
  p => `a história do chá de casca de cebola que ${ele(p)} jurava curar até dor de cotovelo`,
  p => `o dia em que ${ele(p)} chorou no último capítulo da novela e pôs a culpa na cebola`,
  p => `a vez em que ${ele(p)} apresentou cada pombo da praça, pelo nome, ao prefeito`,
  p => `a história do café da garrafa térmica ${dele(p)}, tão forte que acordava a praça inteira`,
  p => `a história da moedinha da sorte que ${ele(p)} mostrava pra todo mundo, como se fosse ouro`
];
const EXCURSOES = ['as águas termais de Caldas Bobas', 'a Festa da Uva de Bobolândia', 'o Santuário do Bom Bobo', 'a cidade das flores, Holambobo', 'uma praia fora de temporada', 'a fábrica de chocolate de Campos do Bobão', 'a Feira do Doce de Leite de Bobópolis'];

// ======================================================================
// ESTADO (G.sn) E TURMA DA PRAÇA
// ======================================================================
const st = () => {
  const G = B.G;
  if (!G.sn) G.sn = { turma: [], q: {}, gone: [], pend: [], n: {}, cd: {}, niv: {}, pop: null, lastY: null, made: 0, lastNew: 0, crush: null };
  const s = G.sn;
  if (!Array.isArray(s.turma)) s.turma = [];
  if (!Array.isArray(s.gone)) s.gone = [];
  if (!Array.isArray(s.pend)) s.pend = [];
  for (const k of ['q', 'n', 'cd', 'niv', 'last']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  // saves antigos: as excursões de ônibus somavam em G.flags.trips (agora têm contador próprio, G.flags.sn_trips)
  if (s.excOld == null) s.excOld = G.flags && G.flags.sn_trips == null ? (s.n.exc || 0) : 0;
  return s;
};
// sorteio que evita repetir as últimas frases da mesma atividade (a rotina anual não vira disco arranhado)
// (guarda as últimas n; por padrão quase um rodízio: só as 2 mais antigas ficam liberadas)
const varia = (key, arr, n) => {
  const s = st(), L = Array.isArray(s.last[key]) ? s.last[key] : [], tag = t => String(t).slice(0, 40);
  const fresh = arr.filter(t => !L.includes(tag(t)));
  const ok = fresh.length ? fresh : arr, v = B.fresco ? B.fresco('sn_' + key, ok.map(x => arr.indexOf(x))) : -1, t = v >= 0 ? arr[v] : B.pick(ok);
  s.last[key] = L.concat(tag(t)).slice(-Math.max(1, Math.min(n || arr.length - 2, arr.length - 1)));
  return t;
};
const TREL = ['amigo', 'melhoramigo', 'namorado', 'noivo', 'conjuge'];
const turma = () => { const G = B.G, s = G && G.sn; if (!s || !Array.isArray(s.turma)) return []; return s.turma.map(id => B.npc(id)).filter(p => p && p.alive && TREL.includes(p.rel)); };
const amigos = () => turma().filter(p => p.rel === 'amigo' || p.rel === 'melhoramigo');
const isTurma = p => { const s = B.G && B.G.sn; return !!(s && p && Array.isArray(s.turma) && s.turma.includes(p.id)); };
const qIdx = p => { const s = st(); let i = s.q[p.id]; if (i == null || !QUIRKS[i]) { i = (String(p.id).charCodeAt(0) || 0) % QUIRKS.length; s.q[p.id] = i; } return i; };
const quirk = p => QUIRKS[qIdx(p)](p);
const qTag = p => quirk(p).replace(/^que /, '');
const nomesTurma = (arr = turma()) => lista(arr.map(seu));
const bondTurma = (a, b) => turma().forEach(p => B.bond(p, B.rand(a, b)));
const tm1 = () => one(amigos()) || one(turma());
const tm2 = () => { const t = B.shuffle(turma()); return t.length >= 2 ? [t[0], t[1]] : null; };
const quemP = p => (isTurma(p) && (p.rel === 'amigo' || p.rel === 'melhoramigo') ? seu(p) : nm(p)); // amigo da praça é "Seu/Dona"; família e par, pelo nome

// coloca uma pessoa (nova ou existente) na turma, com mania própria
const addToTurma = p => {
  const s = st();
  if (!s.turma.includes(p.id)) s.turma.push(p.id);
  p.snTurma = true;
  if (s.q[p.id] == null) {
    // primeiro as manias que ninguém da turma teve, nem quem já partiu
    const livres = ids => { const u = new Set(ids.map(id => s.q[id]).filter(x => x != null)); return QUIRKS.map((_, i) => i).filter(i => !u.has(i)); };
    const novas = livres(Object.keys(s.q)), free = novas.length ? novas : livres(s.turma);
    s.q[p.id] = B.pick(free.length ? free : QUIRKS.map((_, i) => i));
  }
  return p;
};
// nome livre: ninguém vivo com o mesmo nome, nem quem partiu da turma, nem falecido recente da família ou dos amigos
// (sem "Dona Hilda" nova sentada no banco no ano da homenagem à outra Dona Hilda)
const LUTO = ['mae', 'pai', 'padrasto', 'irmao', 'avo', 'tio', 'primo', 'filho', 'neto', 'enteado', 'sogro', 'sobrinho', 'cunhado', 'genro', 'conjuge', 'noivo', 'namorado', 'ex', 'amigo', 'melhoramigo', 'conhecido'];
const nomeLivre = g => {
  const G = B.G, s = G.sn, gone = new Set(s && Array.isArray(s.gone) ? s.gone.map(x => x.id) : []);
  const vivos = new Set([G.me.first]), used = new Set([G.me.first, ...((G.flags && G.flags.snAntigos) || []), ...(G.flags && G.flags.ol_reencontro_n ? [G.flags.ol_reencontro_n] : [])]); // + turma das gerações anteriores (sem o Seu Genésio da avó de volta)
  if (G.evDone && G.evDone.s_fantasma_1 != null) ['Zuleica', 'Odete', 'Filomena', 'Juvenal', 'Sebastião'].forEach(n => used.add(n)); // o fantasma da casa já tem um desses nomes
  for (const p of G.npcs || []) {
    if (!p || !p.first) continue;
    if (p.rel === 'pet' || p.species) used.add(p.first.replace(/^(Seu|Dona) /, ''));
    if (p.alive) { vivos.add(p.first); used.add(p.first); continue; }
    if (gone.has(p.id) || p.snTurma || (LUTO.includes(p.rel) && (p.deathYear == null || G.year - p.deathYear <= 15))) used.add(p.first);
  }
  // fora do Brasil e de Portugal, a turma da praça tem nome do lugar
  if (B.G && B.G.country && B.G.country !== 'BR' && B.G.country !== 'PT') return B.freshName(g, B.G.country);
  const pool = NOMES[g].filter(n => !used.has(n));
  if (pool.length) return B.pick(pool);
  const pool2 = NOMES[g].filter(n => !vivos.has(n)); // sem saída: pelo menos ninguém vivo com o mesmo nome
  return B.pick(pool2.length ? pool2 : NOMES[g]);
};
// legado: os nomes da turma da praça das vidas anteriores da família ficam guardados (até 40)
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !G || !old || !Array.isArray(old.npcs)) return;
  const prev = (old.flags && Array.isArray(old.flags.snAntigos)) ? old.flags.snAntigos : [];
  G.flags.snAntigos = [...new Set(prev.concat(old.npcs.filter(p => p && p.snTurma && p.first).map(p => p.first)))].slice(-40);
});
const mkMember = (opt = {}) => {
  const G = B.G;
  const g = opt.g || (B.chance(0.5) ? 'm' : 'f');
  // quem chega depois tende a ser mais novo (a turma se renova sem virar um velório por ano)
  const age = B.clamp(opt.age != null ? opt.age : G.me.age + (opt.late ? B.rand(-12, 0) : B.rand(-4, 6)), 60, 104);
  const p = B.newNpc({ rel: 'amigo', g, first: opt.first || nomeLivre(g), age, bond: opt.bond || B.rand(55, 75), hea: B.rand(70, 95), job: 'Aposentad' + gg(g, 'o', 'a') });
  return addToTurma(p);
};
const makeTurma = (G, s) => {
  const n = B.rand(3, 4), gs = B.shuffle(['m', 'f', B.chance(0.5) ? 'm' : 'f', B.chance(0.5) ? 'm' : 'f']);
  const list = [];
  for (let i = 0; i < n; i++) list.push(mkMember({ g: gs[i] }));
  s.made = G.year; s.lastNew = G.year;
  B.log(`Você virou ${B.g('frequentador', 'frequentadora')} do banco da praça e, sem perceber, ganhou uma turma: ${nomesTurma(list)}. ${B.freshPick('sn_praca', ['Dominó às terças, fofoca todo dia.', 'Já guardam o seu lugar com uma sacola.', 'A hora nunca foi combinada, e às quatro a mesa está cheia.', 'O assunto é sempre quem faltou.'])} (Ações → Melhor idade)`, 'good');
  B.memory('Ganhou uma turma no banco da praça', '🪑');
};
// mortes e afastamentos da turma
const sync = (G, s) => {
  const keep = [];
  for (const id of s.turma) {
    const p = B.npc(id); if (!p) continue;
    if (!p.alive) {
      if (!s.gone.some(x => x.id === id)) { const y = p.deathYear || G.year; s.gone.push({ id, y }); s.pend.push({ id, y }); }
      continue;
    }
    if (!TREL.includes(p.rel)) continue; // perdeu o contato, virou ex...
    keep.push(id);
  }
  s.turma = keep;
  s.pend = s.pend.filter(x => B.npc(x.id) && G.year - x.y <= 5);
  if (s.gone.length > 40) s.gone = s.gone.slice(-40);
};

B.on('year', G => {
  if (!G || G.dead || !G.me || G.me.age < 60) return;
  const s = st();
  sync(G, s);
  if (G.prison || B.away()) return;
  if (!s.made) { makeTurma(G, s); return; }
  const active = s.lastY != null && G.year - s.lastY <= 2; // frequenta a praça: a amizade não esfria
  for (const p of amigos()) if (active && p.bond < 20) p.bond = 20;
  // depois dos 85 a turma encolhe devagar (entra gente nova só quando sobra 1 ou ninguém)
  if (turma().length < (G.me.age >= 85 ? 2 : 3) && G.year - (s.lastNew || 0) >= 3 && G.me.age < 100 && B.chance(active ? 0.35 : 0.12)) {
    const p = mkMember({ late: true }); s.lastNew = G.year;
    B.log(`Gente nova no banco da praça: ${seu(p)}, ${quirk(p)}, entrou pra turma.`, 'good');
  }
}, 58);

// ======================================================================
// ATIVIDADES DO MENU
// ======================================================================
const hidro = (G, pay) => {
  if (fraquinho()) { S('hap', 2); return { t: 'O corpo pediu repouso, então você foi à hidro só pra ver. Sentad' + o() + ' na beira da piscina, de chapéu, cuidou das toucas da turma e deu nota pras coreografias.', icon: '🏊' }; }
  pay();
  if (fraco()) { S('hap', 2); S('hea', 1); return { t: 'Com a saúde pedindo calma, você ficou na parte rasa, batendo os pezinhos na água e conversando com o professor. Também conta como aula.', icon: '🏊', c: 'good' }; }
  S('hea', B.rand(2, 5)); S('hap', B.rand(2, 4)); G.fit = Math.min(14, (G.fit || 0) + 2);
  const a = tm1(); if (a) B.bond(a, B.rand(2, 4));
  if (B.chance(0.05)) { S('hea', -2); return { t: `Você escorregou na borda da piscina, fez um "ploft" digno de filme e saiu ${B.g('ileso', 'ilesa')}. Só o orgulho precisou de gelo.`, icon: '🏊' }; }
  return { t: varia('hidro', [
    `Aula de hidro com sertanejo no último volume. ${a ? seu(a) + ' jura' : 'A turma jura'} que perdeu dois quilos; a balança jura que não.`,
    `Você fez a aula inteira com o macarrão de piscina debaixo do braço, como ${B.g('um gondoleiro', 'uma gondoleira')} de Veneza.`,
    `${a ? seu(a) + ' chegou' : 'Uma senhora chegou'} de touca florida e óculos de mergulhador. Na semana seguinte, a turma inteira estava igual.`,
    'O professor pediu polichinelo dentro d\'água. Metade da turma afundou, a outra metade riu tanto que engoliu água. Ele anotou alguma coisa na prancheta e não pediu mais.',
    'A piscina estava gelada e vocês fizeram a aula inteira gritando "uuuh!" em coro, como torcida de estádio.'
  ]), icon: '🏊', c: 'good' };
};
const domino = G => {
  const a = tm1(), t = turma();
  S('hap', B.rand(3, 6)); if (B.chance(0.5)) S('int', 1);
  bondTurma(2, 4);
  if (!a) return { t: 'Você sentou na mesa de dominó da praça e um senhor desconhecido topou uma partida. Ele joga calado e sem piedade. Você voltou no dia seguinte.', icon: '🎲', c: 'good' };
  const b = t.find(x => x !== a);
  return { t: varia('domino', [
    `Você e ${seu(a)} bateram a dupla do banco ao lado com uma carroça de seis no final. Teve grito, abraço e a mesa quase virou.`,
    `${seu(a)} gritou "TRUCO!" com uma mão que não valia nada e vocês perderam feio. Você ainda está tentando entender a lógica.`,
    'A partida foi interrompida três vezes: pelo pipoqueiro, por uma discussão sobre novela e por um pombo que pousou em cima das pedras.',
    `${seu(a)} perdeu e acusou a mesa de estar torta. Vocês mudaram de mesa. ${Ele(a)} perdeu de novo.`,
    `Vocês jogaram das 14h às 18h e só pararam porque o vigia acendeu a luz da praça. Placar final: ninguém lembra${b ? ', mas ' + seu(b) + ' jura que ganhou' : ''}.`,
    `${seu(a)}, ${quirk(a)}, passou a partida inteira contando vantagem. Você ganhou em silêncio, e foi isso que doeu.`
  ]), icon: '🎲', c: 'good' };
};
const coral = G => {
  B.skill('canto', B.rand(2, 4)); S('hap', B.rand(3, 6));
  const a = tm1(); if (a) B.bond(a, 2);
  if (fraco()) return { t: 'Você ensaiou sentad' + o() + ', na primeira fila, com uma garrafinha de água e uma almofada. O maestro diz que a sua voz vale por duas.', icon: '🎶', c: 'good' };
  const s = st(), L = [
    'O maestro dividiu as vozes: sopranos, contraltos, tenores e "os que cantam alto". Você ficou no último grupo, com orgulho.',
    B.npcs('pet').some(p => p.species === 'Gato') ? 'Você ensaiou "Saudade de Rodoviária" o ano inteiro. Em casa, o gato sai da sala no refrão e volta para o final.' : 'Você ensaiou "Saudade de Rodoviária" o ano inteiro. O vizinho, que nunca foi ao coral, já sabe a segunda voz.',
    'O coral ganhou camiseta nova, com o seu nome bordado errado. Você usa mesmo assim, toda semana.',
    `${a ? seu(a) + ' entrou' : 'Um vizinho entrou'} no coral só pelo lanche do intervalo. Canta pouco, come muito e é muito querid${a ? oa(a) : 'o'}.`
  ];
  // voz afinada: variantes (o elogio do maestro, com intervalo, para não virar refrão)
  if (B.skill('canto') >= 55) {
    L.push('O maestro te deu o solo da valsa no ensaio geral. Você ensaiou no chuveiro até o vizinho pedir bis pela janela.',
      'O coral da paróquia vizinha tentou te contratar com uma proposta irrecusável: lanche melhor. Você ficou, por lealdade (e pelo bolo de cenoura).',
      `Agora é você quem dá o tom antes de cada música. O maestro só aponta e você solta o "lááá", ${B.g('sério e compenetrado', 'séria e compenetrada')}.`);
    if (G.year - (s.cd.afinada ?? -99) >= 6) L.push('O maestro te chamou de "a voz mais afinada do bairro" na frente de todo mundo. Você olhou para trás, procurando de quem ele estava falando, com muito capricho.');
  }
  const t = varia('coral', L);
  if (/voz mais afinada/.test(t)) s.cd.afinada = G.year;
  return { t, icon: '🎶', c: 'good' };
};
const baile = (G, pay) => {
  pay();
  const ic = B.g('🕺', '💃');
  if (fraco()) { S('hap', 3); return { t: 'Você foi ao baile, sentou numa mesa perto do salão e marcou o ritmo com o pé. Vieram três pessoas buscar você para dançar. Na quarta, você já respondia antes da pergunta.', icon: ic, c: 'good' }; }
  S('hap', B.rand(4, 8)); S('hea', 1); B.skill('danca', 2);
  const s = st();
  if (!B.partner() && B.chance(0.14)) {
    const g = prefG(), n = nomeLivre(g);
    s.crush = { g, n, y: G.year };
    return { t: `${gg(g, 'Um cavalheiro de terno risca de giz', 'Uma dama de vestido de bolinhas')}, ${gg(g, 'Seu ', 'Dona ')}${n}, dançou três músicas seguidas com você e pediu seu telefone. A turma já está fazendo fofoca.`, icon: '💘', c: 'good' };
  }
  const a = tm1();
  return { t: varia('baile', [
    'Forró, bolero e samba de gafieira até as 22h, que é a madrugada da terceira idade.',
    a ? `${seu(a)} te tirou pra dançar um bolero e pisou no seu pé quatro vezes. Pediu desculpa cinco.` : 'Um senhor muito educado te tirou pra dançar e pisou no seu pé quatro vezes. Pediu desculpa cinco.',
    'O DJ do baile tem 74 anos e trabalha sentado. Quando tocou “a sua música”, ele levantou.',
    'Você ganhou o concurso de dança da noite: uma cesta com panetone, vinho de garrafão e um pano de prato bordado.'
  ]), icon: ic, c: 'good' };
};
const INFO = [
  'Primeira aula do curso de informática para idosos: falar com a tela sem gritar, discordar da geladeira com educação e descobrir que a "nuvem" não fica no céu.',
  'Aula de ZapZap: tinham mudado todos os botões de lugar outra vez. Você aprendeu onde foi parar cada um. Na saída, mudaram de novo.',
  'Aula de BoboTube: você aprendeu a procurar receita de pudim, pular a propaganda e não clicar em "ganhe um celular grátis".',
  'Aula de videochamada: pela primeira vez, a família viu o seu rosto inteiro, e não só a sua testa e o teto da sala.',
  'Aula de segurança: você aprendeu a desconfiar de link, de prêmio e de "parente com número novo". A professora te deu estrelinha no caderno.'
];
// os cursos 60+ moram aqui (Melhor idade); o certificado também aparece em Cursos → Certificados (cursos.js, G.cs)
// e libera os "usos reais" de lá (ex.: o golpe evitado do cs_ev_golpe_vovo)
const certCurso = (G, id, n) => {
  G.cs = G.cs || {}; G.cs.certs = Array.isArray(G.cs.certs) ? G.cs.certs : [];
  if (!G.cs.certs.some(x => x.id === id)) G.cs.certs.push({ id, n, y: G.year });
};
const info = G => {
  const s = st(), k = (s.n.info || 1) - 1; // já incrementado
  S('int', B.rand(2, 4)); S('hap', 2);
  if (k < INFO.length - 1) return { t: INFO[k], icon: '💻', c: 'good' };
  if (k === INFO.length - 1) {
    B.setFlag('sn_digital', G.year);
    certCurso(G, 'cs_idoso_info', 'Informática para 60+');
    B.memory('Formou-se no curso de informática para idosos', '💻');
    return { t: INFO[k] + ` Com isso, você se formou no curso! Ganhou certificado, foto com a turma e o título de suporte técnico oficial da praça.`, icon: '🎓', c: 'good' };
  }
  S('karma', 2);
  const a = tm1(), mon = `monitor${B.g('', 'a')} voluntári${o()}`;
  // o primeiro ano depois da formatura anuncia a volta como monitor(a); depois, a rotina varia
  if (k === INFO.length) return { t: `Agora você volta ao curso como ${mon}. Ensinou uma senhora de 88 anos a mandar figurinha e ganhou um bolo de cenoura de pagamento.`, icon: '💻', c: 'good' };
  return { t: varia('info', [
    `Mais um ano como ${mon} do curso: você ensinou uma senhora de 88 anos a mandar figurinha e ganhou um bolo de cenoura de pagamento.`,
    a ? `${seu(a)} te ligou três vezes pra perguntar onde fica "o botão da internet". Era o wi-fi desligado. Você cobrou em pão de queijo.` : 'A vizinha te ligou três vezes pra perguntar onde fica "o botão da internet". Era o wi-fi desligado. Você cobrou em pão de queijo.',
    'Você ajudou a turma nova do curso a criar e-mail. Metade usou o nome do neto como senha. Você deu um sermão sobre segurança e uma bala de menta.',
    'Você deu uma aula inteira sobre "como não cair no golpe do Pix". A turma aplaudiu de pé, e uma senhora pediu pra você ensinar o golpe também, "só pra entender".',
    'Você ensinou um senhor de 91 anos a fazer chamada de vídeo. Ele ligou pra bisneta na mesma hora e chorou. Você também.',
    'A professora faltou e você assumiu a turma: print, figurinha e como sair do grupo da família sem ninguém perceber. Aula mais concorrida do semestre.'
  ]), icon: '💻', c: 'good' };
};
const UNATI = [
  ['História da Arte', null, 'Agora você visita exposição e diz "isso aí é barroco". Já disse do extintor.'],
  ['Astronomia', null, 'Agora você aponta pro céu e explica as constelações pro porteiro, que finge interesse muito bem.'],
  ['Espanhol para viagem', 'espanhol', 'A professora proibiu inventar palavra terminada em "ción". Você ficou uma aula inteira sem assunto.'],
  ['Fotografia com celular', 'fotografia', 'Suas fotos de flor da praça viraram exposição no corredor da universidade. Nenhuma tem o dedo na frente.'],
  ['Filosofia', null, 'Você agora responde "depende do que você entende por almoço" quando perguntam o que tem pro almoço.'],
  ['Inglês básico', 'ingles', 'O livro ensina a pedir informação na rua. Você treinou com um turista perdido, e agora são dois sem saber onde fica o museu.'],
  ['Escrita de memórias', 'escrita', 'Você escreveu três páginas sobre um portão. A professora escreveu na margem: "E o cachorro?" Você não tinha contado do cachorro.'],
  ['Culinária saudável', 'culinaria', 'Você aprendeu a fazer brigadeiro de batata-doce e levou para a família. Comeram a forminha e devolveram o recheio.']
];
const unati = G => {
  const c0 = varia('unati', UNATI.map(u => u[0])), [c, sk, tx] = UNATI.find(u => u[0] === c0) || B.pick(UNATI);
  S('int', B.rand(3, 5)); S('hap', B.rand(2, 4)); if (sk) B.skill(sk, 4);
  // a UATI não acaba (cada ano tem oficina nova), mas o certificado sai no 4º semestre
  const n = st().n.unati || 1, tem = !!(G.cs && (G.cs.certs || []).some(x => x.id === 'cs_uati'));
  if (n >= UATI_CERT && !tem) {
    certCurso(G, 'cs_uati', 'UATI (Universidade Aberta da Terceira Idade)');
    B.memory('Se formou na Universidade Aberta da Terceira Idade', '🏛️');
    S('hap', 4);
    return { t: `${n === UATI_CERT ? 'Quarto semestre' : 'Mais um semestre'} na Universidade Aberta da Terceira Idade, agora de ${c}. ${tx} Com ele veio o certificado, entregue numa cerimônia com bolo, discurso da coordenadora e a turma inteira de beca emprestada.`, icon: '🎓', c: 'good' };
  }
  const abre = n < UATI_CERT && !tem ? `Semestre ${n} de ${UATI_CERT} na Universidade Aberta da Terceira Idade: ${c}, com caderno novo e lanche na cantina.`
    : varia('unatiAbre', [`Mais um semestre na Universidade Aberta da Terceira Idade, agora de ${c}. Certificado você já tem; o que te leva lá é a turma.`, `Matrícula renovada na Universidade Aberta da Terceira Idade: este ano, ${c}. A coordenadora já te chama de "${B.g('veterano', 'veterana')} de honra".`, `De volta à Universidade Aberta da Terceira Idade, com ${c} na grade e a mesma carteira perto da janela.`]);
  return { t: `${abre} ${tx}`, icon: '🎓', c: 'good' };
};
const UATI_CERT = 4;
const horta = G => {
  B.skill('jardinagem', B.rand(3, 5)); S('hap', B.rand(2, 4));
  if (fraco()) { S('hea', 1); return { t: `Você cuidou da horta comunitária sentad${o()} num banquinho: regou o que alcançava e deu opinião sobre o resto. A couve cresceu bonita mesmo assim.`, icon: '🌱', c: 'good' }; }
  S('hea', B.rand(1, 3));
  const a = tm1(), fam = B.npcs(['filho', 'neto']).filter(p => p.age >= 3);
  const s = st();
  if (fam.length && G.year - (s.cd.hortaFam ?? -99) >= 3 && B.chance(0.35)) {
    s.cd.hortaFam = G.year; fam.forEach(p => B.bond(p, 1));
    return { t: varia('hortaFam', [
      'A horta deu tanta couve e tanto tomate que você distribuiu sacolinhas pra família inteira, com recomendações de preparo que ninguém pediu.',
      'Você chegou ao almoço de domingo com uma abóbora debaixo do braço e um maço de couve no outro. Ninguém sabia o que fazer com a abóbora: virou doce, sopa e enfeite de mesa.',
      'Os tomates da horta viraram molho caseiro em potes de vidro, com etiqueta escrita à mão. A família inteira ganhou um, com instruções e ameaça de devolver o pote.'
    ], 2), icon: '🥬', c: 'good' };
  }
  return { t: varia('horta', [
    'Você plantou alface, couve e uma pimenta que já fez um homem adulto pedir leite. A horta comunitária agradece.',
    'Sua abóbora cresceu tanto que precisou de duas pessoas pra carregar. Foi parar na sopa da igreja.',
    a ? `Você e ${seu(a)} discutiram uma hora sobre a melhor hora de regar. Os tomates cresceram ignorando ${B.gpar(a, 'os dois', 'as duas')}.` : 'Você e um vizinho discutiram uma hora sobre a melhor hora de regar. Os tomates cresceram ignorando os dois.',
    'As formigas levaram metade das suas mudas, em fila, no meio da manhã. Você acompanhou até o formigueiro. Estava tudo muito bem organizado.'
  ]), icon: '🌱', c: 'good' };
};
const volun = G => {
  S('karma', B.rand(4, 7) + (B.trait('bondoso') ? 2 : 0)); S('hap', B.rand(3, 5)); B.incFlag('volunteer');
  return { t: varia('volun', [
    'Você tricotou doze sapatinhos pro berçário do hospital. Um deles saiu do tamanho de uma bota. Foi o mais disputado.',
    'Você ensinou a receita do seu bolo de fubá pras crianças da escola do bairro. Saíram quarenta bolos e uma cozinha irreconhecível.',
    'Você separou trezentos casacos na campanha do agasalho. Num bolso tinha uma lista de compras: pão, vela, desculpa pra Neide. Você pôs de volta.',
    'Você passou o sábado ouvindo os moradores do lar de idosos do bairro. Ouviu a mesma história de pescaria seis vezes e riu em todas.',
    'Você leu histórias pra uma roda de crianças na biblioteca do bairro. Fez voz de lobo, de vovó e de caçador; as crianças pediram bis do lobo.',
    'Você serviu sopa na quermesse beneficente da paróquia e ainda convenceu o padre a repetir o prato. A arrecadação dobrou.',
    'Você entrou no mutirão de pintura da escola do bairro. Pintou mais o próprio chapéu do que a parede, mas o muro ficou lindo.'
  ]), icon: '🤲', c: 'good' };
};
const excursao = (G, pay) => {
  if (fraquinho()) { S('hap', 2); return { t: 'O médico vetou a excursão deste ano. A turma voltou com lembrancinha pra você: um chaveiro, uma garrafa de licor de jabuticaba e fotos de todo mundo fazendo joinha.', icon: '🚌' }; }
  pay();
  const a = tm1(), dest = varia('excDest', EXCURSOES);
  // ônibus fretado não é avião: contador próprio (não libera upgrade, voo atrasado nem mala extraviada)
  S('hap', B.rand(6, 10)); bondTurma(3, 5); B.incFlag('sn_trips');
  if (fraco()) return { t: `Excursão da turma para ${dest}! Com a saúde pedindo calma, você aproveitou do seu jeito: janelinha no ônibus, banco na sombra e o melhor pastel da viagem.`, icon: '🚌', c: 'good' };
  if (B.chance(0.06)) return { t: `Excursão da turma para ${dest}! O ônibus quebrou na serra e a turma fez um piquenique no acostamento, com farofa e cantoria. Quando o motor pegou, ninguém quis subir.`, icon: '🚌', c: 'good' };
  const ida = varia('excIda', [
    'Ônibus fretado saindo às 5h, com karaokê a bordo e uma caixa de som que só tocava brega.',
    'A saída era às 6h; às 5h40 a turma inteira já estava na porta do ônibus, de boné, pochete e garrafinha d\'água.',
    'O motorista pôs uma seresta para tocar, e em dez minutos tinha bolero no corredor. Ele pediu para dançarem só nas retas.',
    a ? `${seu(a)} levou farofa, frango assado e um isopor que pesava mais que a mala.` : 'Uma senhora levou farofa, frango assado e um isopor que pesava mais que a mala.',
    'O guia esqueceu o microfone ligado e contou para a esposa, no telefone, o que achava da turma. Achava bem. Ganhou três marmitas.',
    'No meio da estrada, o ônibus inteiro cantou parabéns pro motorista, que nem fazia aniversário.',
    'Teve bingo no corredor do ônibus, com cartela xerocada e prêmio de pano de prato. O pano de prato foi e voltou no colo de quem ganhou, dobrado, como documento.',
    'A coordenadora da excursão fez chamada três vezes antes de sair e, mesmo assim, voltou pra buscar um senhor que tinha ido ao banheiro.',
    'O ar-condicionado do ônibus tinha duas opções: Polo Norte e desligado. A turma votou e venceu o casaco.',
    'Na primeira curva da serra, alguém puxou uma moda de viola, e a turma cantou até o motorista pedir trégua.'
  ]);
  const parada = varia('excParada', [
    'Na parada do restaurante de beira de estrada, você comprou pamonha, doce de leite e um chapéu de palha de que não precisava.',
    'Na parada da estrada, a fila do banheiro deu volta no posto; a do pastel, também.',
    'No restaurante de beira de estrada, o bufê a quilo foi atacado com tanta vontade que o dono veio cumprimentar a excursão.',
    'Na volta, metade do ônibus dormiu de boca aberta. A outra metade tirou foto.',
    'Na volta, você trouxe uma sacola de lembrancinhas: chaveiro pra família inteira e um ímã de geladeira pra você mesm' + o() + '.',
    'No ponto turístico, a turma tirou a mesma foto quinze vezes, porque sempre alguém piscava. Ficou a primeira.',
    'Na hora do almoço, a turma juntou três mesas, pediu "o prato que serve dois" pra cada um e ainda levou marmita pra viagem.'
  ]);
  const abre = varia('excAbre', [`Excursão da turma para ${dest}!`, `Destino da excursão deste ano: ${dest}.`, `Lá foi a turma pra ${dest}!`, `A turma da excursão escolheu ${dest}, e você foi junto.`], 2);
  return { t: `${abre} ${ida} ${parada}`, icon: '🚌', c: 'good' };
};
const cuidarNetos = G => {
  const n = one(netos(0, 12));
  if (!n) return { t: 'Não tem neto pequeno na família agora. A caixa de brinquedos continua no corredor, pronta.', icon: '🧸' };
  B.bond(n, B.rand(5, 8)); S('hap', B.rand(3, 6));
  if (fraco()) return { t: `Com a saúde fraquinha, você cuidou d${oa(n)} ${nm(n)} do sofá: contou histórias, cantou cantiga e foi muito obedecid${o()}. ${B.me().g === 'f' && n.g === 'f' ? 'As duas cochilaram juntas' : 'Os dois cochilaram juntos'}.`, icon: '🧸', c: 'good' };
  S('hea', -1);
  if (n.age < 3) return { t: `Você passou a tarde com ${netoW(n)} no colo, cantando cantiga e trocando fralda com a técnica de quem já trocou milhares. Dormiu antes do bebê.`, icon: '🍼', c: 'good' };
  if (n.age <= 6) return { t: B.pick([
    `Massinha no sofá, desenho na parede (autorizado por você) e bolo de caneca. O desenho é você, segundo ${nm(n)}. Você resolveu não perguntar o que é a parte de cima.`,
    `Você brincou de esconde-esconde com ${netoW(n)} e se escondeu tão bem atrás da cortina que cochilou lá mesmo.`
  ]), icon: '🧸', c: 'good' };
  return { t: B.pick([
    `Você buscou ${netoW(n)} na escola, ajudou no dever de matemática (do jeito antigo, que a professora não aceita) e perdeu no videogame com dignidade.`,
    `Você ensinou ${netoW(n)} a jogar dominó. Na terceira partida, ${ele(n)} já estava ganhando e contando vantagem igualzinho à turma da praça.`
  ]), icon: '🧸', c: 'good' };
};

// k: id · lim: vezes por ano · cost: R$ de hoje · full: mensagem de limite
const ACTS = [
  { k: 'hidro', icon: '🏊', t: 'Hidroginástica', s: 'Saúde e alegria', lim: 2, cost: 80, fn: hidro, full: 'Duas aulas de hidro por ano já deixaram a ponta dos seus dedos enrugada o bastante.' },
  { k: 'domino', icon: '🎲', t: 'Dominó e truco na praça', s: 'Turma, cabeça e fofoca', lim: 3, fn: domino, full: 'Você já jogou dominó demais este ano. Os pombos já sabem as suas jogadas.' },
  { k: 'coral', icon: '🎶', t: 'Coral do bairro', s: 'Ensaios do ano · canto', lim: 1, fn: coral, full: 'Os ensaios deste ano já acabaram. O maestro pediu pra você poupar a voz.' },
  { k: 'baile', icon: '💃', t: 'Baile da terceira idade', s: 'Dança e paquera', lim: 2, cost: 30, fn: baile, full: 'Dois bailes por ano: o joelho fez questão de estipular o limite.' },
  { k: 'info', icon: '💻', t: 'Curso de informática para idosos', s: 'ZapZap, BoboTube e golpes', lim: 1, fn: info, full: 'O módulo deste ano já terminou. A professora mandou praticar em casa.' },
  { k: 'unati', icon: '🎓', t: 'Universidade Aberta da Terceira Idade', s: 'Um semestre por ano · inteligência', lim: 1, fn: unati, full: 'Você já fez o semestre deste ano. As matrículas abrem de novo no ano que vem.' },
  { k: 'horta', icon: '🌱', t: 'Horta comunitária', s: 'Terra na mão, cabeça leve', lim: 2, fn: horta, full: 'A horta já está regada até demais. As alfaces pediram um descanso.' },
  { k: 'volun', icon: '🤲', t: 'Voluntariado', s: 'Karma, alegria e uma tarde ocupada', lim: 1, fn: volun, full: 'Você já fez o seu voluntariado deste ano. A ONG agradece e manda lembranças.' },
  { k: 'exc', icon: '🚌', t: 'Excursão com o grupo', s: 'Ônibus fretado e parada pro pastel', lim: 1, cost: 450, fn: excursao, full: 'A excursão do ano já foi. O grupo está juntando dinheiro pra próxima.' },
  { k: 'netos', icon: '🧸', t: 'Cuidar dos netos', s: 'Vínculo com os pequenos', lim: 2, fn: cuidarNetos, need: () => netos(0, 12).length > 0, full: 'Você já cuidou dos netos o bastante este ano. Os pais estão com ciúme.' }
];
const runAct = A => {
  const G = B.G;
  if (!G || G.dead || G.prison || B.away()) return null;
  if (A.need && !A.need()) return { t: 'Agora não dá: não tem neto pequeno por perto.', icon: A.icon };
  const key = 'sn_' + A.k;
  if (B.used(key) >= A.lim) return { t: A.full, icon: A.icon };
  const cost = A.cost ? P(A.cost) : 0;
  if (cost && B.cash() < cost && !(['exc', 'hidro'].includes(A.k) && fraquinho())) return { t: `${A.t} custa ${R$(cost)}, e este mês o dinheiro não deu.`, icon: '💸' };
  B.limit(key, A.lim);
  const s = st(); s.lastY = G.year; s.n[A.k] = (s.n[A.k] || 0) + 1;
  let paid = false;
  const pay = () => { if (!paid && cost) { paid = true; B.pay(cost); } };
  // atividade feita de verdade: vai pro diário mesmo com os atributos no teto (antes virava só toast)
  const r = A.fn(G, pay);
  if (r && r.t) r.keep = true;
  return r;
};
const recruit = () => {
  const G = B.G;
  if (!G || G.dead || G.prison || B.away()) return null;
  if (turma().length >= 4) return { t: 'O banco da praça já está lotado: a turma está completa.', icon: '🪑' };
  if (!B.limit('sn_recruta', 1)) return { t: 'Você já puxou conversa com a praça inteira este ano. Até com os pombos.', icon: '🐦' };
  const s = st(), p = mkMember();
  if (!s.made) s.made = G.year;
  s.lastY = G.year; s.lastNew = G.year;
  S('hap', 4);
  return { t: `Você sentou no banco da praça, comentou o calor e ${seu(p)}, ${quirk(p)}, discordou. Meia hora depois ainda discordava. Entrou pra turma.`, icon: '🪑', c: 'good' };
};
// prosa com um membro da turma (tela da pessoa)
const prosa = p => {
  const G = B.G;
  if (!G || G.dead || G.prison || B.away() || !p || !p.alive) return null;
  if (!B.limit('sn_prosa_' + p.id, 1)) return { t: `Você e ${seu(p)} já colocaram todo o assunto do ano em dia. Até o do ano que vem.`, icon: '🪑' };
  B.bond(p, B.rand(4, 7)); S('hap', 2);
  const s = st(); s.lastY = G.year;
  return { t: `Você passou a tarde no banco da praça com ${seu(p)}, ${quirk(p)}. ${varia('prosa', [
    'Falaram de remédio, de neto e do preço do tomate, nessa ordem.',
    'Teve pipoca, milho pros pombos e uma opinião forte sobre cada pessoa que passou.',
    `${Ele(p)} contou uma história que você já ouviu umas vinte vezes. Você riu como se fosse a primeira.`,
    'Vocês resolveram todos os problemas do país antes do café esfriar. Pena que ninguém perguntou.'
  ])}`, icon: '🪑', c: 'good', keep: true };
};

// ======================================================================
// TELA "MELHOR IDADE"
// ======================================================================
SN.view = () => {
  const G = B.G, s = st(), tm = turma();
  const items = [];
  if (fraco()) items.push({ note: '🩺 Com a saúde fraquinha, as atividades ficam mais leves. O médico mandou ir com calma (e a turma concorda).' });
  items.push({ h: 'Turma da praça', r: tm.length ? String(tm.length) : '' });
  if (tm.length) tm.forEach(p => items.push({ av: p, t: seu(p), s: `${B.anos(p.age)} · ${qTag(p)}`, meter: { v: p.bond }, go: true, fn: () => UI().push(() => B.sys.people.viewPerson(p.id)) }));
  else items.push({ empty: s.made ? 'A praça anda quieta. Os bancos esperam gente nova.' : 'Você ainda não tem turma na praça.' });
  const gone = s.gone.map(x => B.npc(x.id)).filter(p => p && !p.alive).slice(-4);
  if (gone.length) items.push({ note: '🕯️ Saudades: ' + B.esc(lista(gone.map(p => `${seu(p)} (${p.deathAge ?? p.age})`))) });
  if (tm.length < 4) items.push({ icon: '🪑', t: 'Puxar conversa no banco da praça', s: 'Fazer amizade com gente da sua idade', fn: () => UI().act(recruit) });
  items.push({ h: 'Atividades' });
  for (const A of ACTS) {
    if (A.need && !A.need()) continue;
    const used = B.used('sn_' + A.k) >= A.lim;
    items.push({ icon: A.k === 'baile' ? B.g('🕺', '💃') : A.icon, t: A.t, s: used ? 'Já foi este ano' : A.s, r: A.cost ? R$(P(A.cost)) : 'grátis', fn: () => UI().act(() => runAct(A)) });
  }
  return { title: 'Melhor idade', items };
};
SN.acts = ACTS; SN.run = runAct; SN.turma = turma; SN.st = st; SN.recruit = recruit; SN.prosa = prosa; SN.sync = () => sync(B.G, st());

B.addMenu('acts', {
  id: 'sn_menu', order: 35, min: 60, top: true,
  item: G => {
    const tm = turma();
    return { icon: B.g('👴', '👵'), t: 'Melhor idade', s: tm.length ? 'Turma: ' + nomesTurma(tm.slice(0, 3)) + (tm.length > 3 ? '…' : '') : 'Hidro, dominó, baile e mais', go: true, fn: () => UI().push(SN.view) };
  }
});
B.addMenu('person', {
  id: 'sn_prosa', order: 40, min: 60,
  cond: (G, p) => !!p && p.alive && isTurma(p),
  item: (G, p) => ({ icon: '🪑', t: 'Prosa no banco da praça', s: 'Turma da praça', fn: () => UI().act(() => prosa(p)) })
});

// ======================================================================
// EVENTOS
// ======================================================================
// todos: 60+, livre, na Terra. Popups do pacote: no máximo 1 a cada 2 anos (exceto os marcados com free).
const GAP = 2;
const base = G => !!G && !!G.me && !G.dead && !G.prison && !B.away() && G.me.age >= 60;
const popOk = G => { const s = G.sn; return !s || s.pop == null || G.year - s.pop >= GAP; };
const ev = d => {
  const c0 = d.cond, s0 = d.setup, cd = d.cd, isPop = !!d.choices, free = !!d.free;
  delete d.cd; delete d.free;
  if (cd) d.once = false;
  d.cond = G => {
    if (!base(G)) return false;
    if (isPop && !free && !popOk(G)) return false;
    if (cd) { const y = G.sn && G.sn.cd && G.sn.cd[d.id]; if (y != null && G.year - y < cd) return false; }
    return !c0 || !!c0(G);
  };
  // a elegibilidade do ano é calculada uma vez só: confere de novo na hora de disparar (nada de 2 popups do pacote no mesmo ano)
  d.setup = G => { if (isPop && !free && !popOk(G)) return null; const c = s0 ? s0(G) : {}; if (!c) return null; const s = st(); if (isPop) s.pop = G.year; if (cd) s.cd[d.id] = G.year; return c; };
  return B.ev(d);
};
const memTurma = (t, icon, p) => B.memory(t, icon, p ? p.id : undefined);

// ---------- campeonato de dominó ----------
ev({
  id: 'sn_domino', min: 60, max: 98, p: 0.1,
  cond: () => turma().length >= 1,
  setup: () => { const a = tm1(); return a ? { a, riv: B.pick(['os Irmãos Bobato', 'a dupla do banco da igreja', 'o casal campeão do bairro vizinho', 'a dupla do Bar do Bobão']) } : null; },
  icon: '🎲', title: 'Campeonato de dominó',
  text: (G, c) => `Campeonato de dominó da praça! Você faz dupla com ${seu(c.a)}, ${quirk(c.a)}. Na final, vocês enfrentam ${c.riv}. Tem torcida, faixa e, de prêmio, um frango assado e a vaquinha da turma.`,
  choices: [
    { t: 'Jogar sério, contando cada pedra', fx: (G, c) => {
      if (esperto(0.4)) { B.money(P(300)); S('hap', 10); B.bond(c.a, 6); memTurma(`Campe${B.g('ão', 'ã')} de dominó da praça com ${seu(c.a)}`, '🏆', c.a); return ok(`Você contou as pedras, calculou as pontas e bateu com uma carroça de seis. Campe${B.g('ão', 'ã')}! O frango foi dividido com a torcida, a vaquinha rendeu ${R$(P(300))} e o troféu de plástico mora na sua estante.`); }
      B.bond(c.a, 3); S('hap', -1); return `Vocês perderam por um ponto. ${seu(c.a)} jura que a pedra escorregou; você jura que viu ${ele(c.a)} trocar duas pedras. Revanche marcada pro ano que vem.`;
    } },
    { t: 'Jogar na conversa, distraindo os adversários', fx: (G, c) => {
      if (charme(0.45)) { B.money(P(300)); S('hap', 8); B.bond(c.a, 5); return ok('Você puxou assunto de novela, ' + (B.npcs('neto').length ? 'de neto' : 'de sobrinho') + ' e do preço do tomate. Os adversários se perderam nas contas e vocês ganharam. Ninguém sabe se foi estratégia ou fofoca.'); }
      S('hap', 2); return 'Os adversários eram meio surdos e não ouviram uma palavra. Ganharam em silêncio absoluto, com um sorrisinho no canto da boca.';
    } },
    { t: 'Dar a vaga a quem quer muito e virar torcida', fx: (G, c) => { S('hap', 5); S('karma', 2); bondTurma(2, 4); return ok('Você fez faixa, levou pipoca e gritou mais que torcida de final de Copa. A dupla que ficou com a vaga ganhou e te dedicou o frango.'); } }
  ]
});

// ---------- namoro na terceira idade ----------
ev({
  id: 'sn_namoro', min: 60, max: 92, p: 0.08,
  cond: G => !B.partner() && G.me.hea >= 15,
  setup: G => {
    const s = st();
    const cand = amigos().filter(p => p.age >= 60 && gOk(p.g) && p.bond >= 45);
    if (cand.length && B.chance(0.5)) return { kind: 'turma', p: B.pick(cand) };
    if (s.crush && G.year - s.crush.y <= 3) return { kind: 'baile', g: s.crush.g, n: s.crush.n };
    const g = prefG();
    return { kind: 'novo', g, n: nomeLivre(g), lugar: B.pick(['aula de hidroginástica', 'horta comunitária', 'fila da farmácia', 'missa das sete']) };
  },
  icon: '💘', dx: 'O sorvete com gente da praça', title: 'Frio na barriga',
  text: (G, c) => c.kind === 'turma'
    ? `Depois de anos de dominó e fofoca na praça, ${seu(c.p)} apareceu de ${B.gp(c.p, 'camisa passada e perfume', 'batom novo e vestido de domingo')} e, meio sem jeito, perguntou se você aceitava "um sorvete na praça, só nós dois".`
    : c.kind === 'baile'
      ? `${gg(c.g, 'Aquele cavalheiro', 'Aquela dama')} do baile, ${gg(c.g, 'Seu ', 'Dona ')}${c.n}, conseguiu seu telefone com a turma e ligou: quer dançar com você de novo. "Só nós dois, sem a turma fofocando."`
      : `Na ${c.lugar}, ${gg(c.g, 'Seu ', 'Dona ')}${c.n} sempre guarda um lugar do lado pra você. Hoje, finalmente, veio o convite: um café com pão de queijo. A turma já está sabendo, claro.`,
  choices: [
    { t: 'Aceitar e ir de roupa nova', fx: (G, c) => {
      const age = B.clamp(G.me.age + B.rand(-6, 5), 60, 104);
      if (charme(0.62)) {
        let p = c.p;
        if (c.kind === 'turma' && p && p.alive) { p.rel = 'namorado'; p.together = 0; B.bond(p, 15); }
        else p = B.newNpc({ rel: 'namorado', g: c.g, first: c.n, age, bond: B.rand(65, 85) });
        if (c.kind !== 'turma') p.together = 0;
        B.incFlag('partners'); S('hap', 12); st().crush = null;
        B.memory(`Começou a namorar ${nm(p)} aos ${G.me.age} anos`, '💘', p.id);
        return ok(`O ${c.kind === 'novo' ? 'café' : 'sorvete'} virou cinema com meia-entrada, e o cinema virou namoro. Vocês andam de mãos dadas pela praça, e a turma finge que não está olhando (está).`);
      }
      if (c.kind === 'turma' && c.p) B.bond(c.p, 4); else B.newNpc({ rel: 'amigo', g: c.g, first: c.n, age, bond: 60 });
      S('hap', 2);
      return 'Foi uma tarde ótima, mas vocês descobriram que torcem pra times rivais e discordam até sobre o ponto do arroz. Amizade, sim; namoro, melhor não.';
    } },
    { t: 'Ir devagar: "pressa a gente não tem mais"', fx: (G, c) => {
      if (c.kind === 'turma' && c.p) B.bond(c.p, 8);
      else B.newNpc({ rel: 'amigo', g: c.g, first: c.n, age: B.clamp(G.me.age + B.rand(-6, 5), 60, 104), bond: 65 });
      S('hap', 5);
      return ok('Vocês combinaram um café por semana, sem compromisso. A turma da praça já abriu um bolão pra adivinhar quando isso vira namoro.');
    } },
    { t: 'Recusar com carinho', fx: (G, c) => { S('hap', 1); if (c.kind === 'turma' && c.p) B.bond(c.p, -1); st().crush = null; return 'Você agradeceu, disse que o seu coração anda ocupado com a novela e com a família, e ganhou um abraço demorado. A amizade ficou intacta.'; } }
  ]
});

// ---------- golpe do falso neto ----------
ev({
  id: 'sn_falso_neto', min: 62, max: 100, p: 0.08,
  setup: () => {
    const real = one(netos(12));
    // com netos pequenos, o golpista vem com história de carro (é ela que a resposta "nem sabem dirigir" desmonta)
    const peq = !real && netos().length > 0, CARRO = ['Bati o carro numa viatura.', 'Levei uma multa numa blitz e guincharam o carro.'];
    return { real, peq, guess: real ? nm(real) : B.pick(['Juninho', 'Netinho', 'Rafinha']), v: P(B.pick([2000, 3500, 5000])), hist: B.pick(peq ? CARRO : CARRO.concat(['Perdi a carteira numa viagem e o hotel não me deixa sair.', 'Quebrei o celular e estou sem dinheiro na rodoviária.'])) };
  },
  icon: '☎️', dx: 'O golpe do falso neto', title: 'Não reconhece a minha voz?',
  text: (G, c) => `Ligação às sete da manhã, número desconhecido, voz de choro: "${B.cap(vo())}? Sou eu! Não reconhece a minha voz?" Você arriscou: "${c.guess}?" A voz melhorou na hora: "Isso, sou eu! ${c.hist} Preciso de ${R$(c.v)} agora. Não conta pra ninguém, tá?"`,
  choices: [
    { t: 'Correr pro banco e mandar o dinheiro', fx: (G, c) => {
      if (B.cash() < c.v) { S('hap', -1); return `Você foi ao banco decidid${o()} a ajudar, mas o saldo não chegava nem perto. O gerente perguntou o motivo, ouviu a história e disse, com carinho: "Isso é golpe." Foi a primeira vez que o seu saldo protegeu você.`; }
      B.pay(c.v); S('hap', -6); B.incFlag('ol_golpes');
      if (c.real) { B.bond(c.real, 3); return ruim(`Você mandou ${R$(c.v)}. À noite, ${nm(c.real)} ligou pra dar boa-noite, sem saber de nada. Era golpe, e dos bem ensaiados. ${Ele(c.real)} prometeu te visitar toda semana, pra você nunca mais confundir a voz.`); }
      return ruim(`Você mandou ${R$(c.v)}. Só no caminho de volta caiu a ficha: era golpe, e dos bem ensaiados. Na praça, quando você contou, três pessoas confessaram que já tinham caído no mesmo.`);
    } },
    { t: 'Desconfiar e fazer uma pergunta que só o neto saberia', fx: (G, c) => {
      const curso = B.flag('sn_digital') || (st().n.info || 0) >= 5;
      if (curso || esperto(0.45)) { S('int', 2); S('hap', 4); return ok(`Você perguntou: "Qual é o apelido que eu te dei quando você era bebê?". Silêncio. A voz arriscou "Campeão?". Errado: era "Pudinzinho". Você desligou com a calma de ${B.g('um delegado', 'uma delegada')} de novela.${curso ? ' A aula de segurança do curso de informática valeu cada centavo (era de graça).' : ''}`); }
      S('hap', 1); return 'A voz respondeu tudo com tanta confiança que você ficou na dúvida. Disse que ia pensar e desligou. Ligaram de volta uma vez, para perguntar se você já tinha pensado.';
    } },
    { t: (G, c) => `Desligar e ligar pr${oa(c.real)} ${nm(c.real)} de verdade`, cond: (G, c) => !!c.real && c.real.alive, fx: (G, c) => { B.bond(c.real, 5); S('hap', 4); S('karma', 1); return ok(`${nm(c.real)} atendeu de boca cheia, no intervalo ${c.real.age < 18 ? 'da escola' : 'do trabalho'}, comendo pastel, sem problema nenhum na vida além ${c.real.age < 18 ? 'da prova de sexta' : 'do boleto do mês'}. ${Ele(c.real)} ficou tão comovid${oa(c.real)} com o susto que agora liga toda semana "pra você conhecer a voz verdadeira".`); } },
    { t: (G, c) => { if (!c.peq) return 'Responder: "Mas eu não tenho neto!"'; const ns = netos(); return ns.length === 1 ? `Responder: "Mas ${B.gp(ns[0], 'meu neto', 'minha neta')} ainda nem sabe dirigir!"` : 'Responder: "Mas meus netos ainda nem sabem dirigir!"'; }, cond: (G, c) => !c.real, fx: () => { S('hap', 4); return ok('Do outro lado, um silêncio constrangido. O golpista gaguejou, pediu desculpas e desligou. Dez minutos depois, ligou de novo com outra voz. Agora era sobrinho. Você perguntou pelo neto.'); } }
  ]
});

// ---------- neto ensinando o celular ----------
const SABERES = ['assobiar com os dedos', 'fazer pipa com jornal e linha', 'escrever uma carta à mão, com envelope e selo', 'jogar bolinha de gude', 'descascar laranja numa tira só'];
ev({
  id: 'sn_neto_celular', min: 60, max: 98, p: 0.08,
  cond: () => netos(9, 35).length > 0,
  setup: () => { const n = one(netos(9, 35)); return n ? { n, x: B.pick(SABERES), pro: B.flag('sn_digital') || (st().n.info || 0) >= 5 } : null; },
  icon: '📱', dx: 'A aula de celular', title: 'Aula particular',
  text: (G, c) => `${NetoW(c.n)} sentou do seu lado no sofá, pegou o seu celular e decretou: "Hoje você aprende de uma vez: videochamada, figurinha e print. Sem desistir no meio!"${c.pro ? ` Mal sabe ${ele(c.n)} que você é ${B.g('formado', 'formada')} no curso de informática da terceira idade.` : ''}`,
  choices: [
    { t: 'Anotar tudo num caderninho, passo a passo', fx: (G, c) => {
      B.bond(c.n, 6); S('int', 3); B.setFlag('sn_celular', G.year);
      if (c.pro) return ok(`Você deixou ${nm(c.n)} explicar tudo, com paciência. No fim, mostrou um atalho secreto que aprendeu no curso. ${Ele(c.n)} ficou de queixo caído: "Desde quando você sabe isso?"`);
      return ok(`Você encheu seis páginas: "apertar o verde", "não apertar o vermelho sem querer", "print = foto da tela (pra quê, meu Deus?)". Na mesma noite, fez sua primeira videochamada pr${oa(c.n)} ${nm(c.n)}, filmando o próprio queixo. ${Ele(c.n)} conversou com o queixo por quarenta minutos.`);
    } },
    { t: 'Fingir que entendeu, pra não dar trabalho', fx: (G, c) => { B.bond(c.n, 2); S('hap', 1); return `Você balançou a cabeça pra tudo. Dois dias depois, mandou uma foto do próprio dedão pro grupo da igreja e ligou sem querer pra uma rádio. ${nm(c.n)} recebeu o chamado de emergência: "Vem cá, que o celular está possuído."`; } },
    { t: 'Trocar a aula: ensinar algo do seu tempo', fx: (G, c) => { B.bond(c.n, 7); S('hap', 4); return ok(`Em troca da aula de celular, você ensinou ${nm(c.n)} a ${c.x}. ${Ele(c.n)} levou o resto do dia e só foi embora quando conseguiu. O celular ficou esquecido no seu sofá.`); } }
  ]
});

// ---------- 90 anos ----------
ev({
  id: 'sn_niver90', min: 90, max: 90, p: 0.7, free: true,
  setup: () => {
    const fam = B.npcs(['filho', 'neto', 'conjuge', 'irmao', 'sobrinho']), tm = turma();
    const par = B.partner() || one(netos(14)) || one(tm);
    return { fam: fam.length > 0, tm: tm.length > 0, par, aj: netos(6).length >= 2 ? 'dois netos ajudando' : tm.length >= 2 ? 'dois amigos da praça ajudando' : 'meio salão ajudando' };
  },
  icon: '🎂', title: 'Noventa!',
  text: (G, c) => `90 anos! ${c.fam && c.tm ? 'A família e a turma da praça juntaram forças' : c.fam ? 'A família caprichou' : c.tm ? 'A turma da praça se organizou' : 'A vizinhança inteira se juntou'}: salão da paróquia enfeitado, bolo de três andares e um telão com fotos da sua vida inteira, inclusive aquela do cabelo azul, que você jurava ter apagado.`,
  choices: [
    { t: 'Soprar as 90 velinhas (ou pelo menos tentar)', fx: (G, c) => { S('hap', 10); B.memory('Festa de 90 anos', '🎂'); return ok(`Foram três tentativas, ${c.aj} e um extintor de prontidão. Na quarta, você apagou tudo sozinh${o()} e o salão veio abaixo.`); } },
    { t: (G, c) => `Abrir a pista com ${quemP(c.par)} numa valsa`, cond: (G, c) => !!c.par && c.par.alive, fx: (G, c) => { S('hap', 12); B.bond(c.par, 8); if (G.me.hea < 40) S('hea', -1); B.memory('Dançou a valsa na festa de 90 anos', '🎂', c.par.id); return ok(`Você e ${quemP(c.par)} abriram a pista com uma valsa lenta. No meio, o tecladista emendou um forró, e ninguém mais segurou o salão.`); } },
    { t: 'Fazer um discurso curto (de quarenta minutos)', fx: () => { S('hap', 8); B.kids().forEach(k => B.bond(k, 3)); bondTurma(2, 3); B.memory('Discurso na festa de 90 anos', '🎂'); return 'Você agradeceu a Deus, à família, à turma da praça, ao médico, ao farmacêutico e ao moço do gás. O bolo esperou. Ninguém reclamou.'; } }
  ]
});

// ---------- exame de rotina ----------
ev({
  id: 'sn_exame', min: 62, max: 100, p: 0.07,
  setup: () => {
    const cr = B.G.dis.find(d => { const df = B.DISEASES[d.id]; return df && df.cure === 'med'; });
    const t = B.shuffle(turma());
    return { a: t[0] || null, b: t[1] || null, cr: cr ? cr.id : null };
  },
  icon: '🩸', title: 'Check-up anual',
  text: (G, c) => `Check-up anual: doze horas de jejum, coleta de sangue às 6h e uma fila de gente com fome e mau humor.${c.a ? ` ${seu(c.a)} marcou no mesmo dia, "pra gente ir junto e tomar café depois".` : ''}`,
  choices: [
    { t: 'Fazer todos os exames direitinho', fx: (G, c) => {
      S('hea', B.rand(3, 5));
      const d = c.cr && G.dis.find(x => x.id === c.cr);
      if (d) { d.treated = true; return ok(`O médico olhou os resultados, ajustou a sua medicação pra ${B.DISEASES[d.id].name} e disse: "Continue assim." Na saída, você deixou a receita bem à mostra no bolso, para alguém perguntar.`); }
      return ok('Resultados ótimos! O médico perguntou o seu segredo. Você respondeu "dominó e fofoca". Ele anotou.');
    } },
    { t: 'Ir pensando só no café da padaria', fx: () => { S('hap', 5); S('hea', 1); return 'Você fez os exames pensando no pão na chapa. Saiu do laboratório com o algodão no braço e foi direto pra padaria pedir "o maior café com leite da casa e dois pães de queijo". O envelope do exame serviu de descanso para o copo. Tem uma roda bem em cima do colesterol.'; } },
    { t: 'Comparar os resultados com a turma', cond: (G, c) => !!c.a && c.a.alive, fx: (G, c) => { S('hap', 4); S('hea', 2); bondTurma(3, 5); return ok(`Na praça, a turma abriu os envelopes como se fosse boletim. ${seu(c.a)} ganhou no colesterol, ${c.b ? seu(c.b) : 'você'} na glicose, e você levou o título de "melhor vitamina D do bairro". Teve até pódio no banco.`); } }
  ]
});

// ---------- voltar a estudar aos 70 ----------
ev({
  id: 'sn_estudar', min: 69, max: 78, p: 0.08,
  cond: G => G.flags.ol_estudo == null && G.me.hea >= 20 && !B.inSchool(),
  setup: G => ({ low: B.eduLevel() < 2 }),
  icon: '📘', title: 'De volta aos cadernos',
  text: (G, c) => c.low
    ? `Você nunca terminou a escola: a vida chamou cedo, o trabalho também. Aos ${G.me.age} anos, a escola do bairro abriu uma turma de supletivo à noite, e a diretora passou na sua porta com a ficha de matrícula já meio preenchida.`
    : `Aos ${G.me.age} anos, você decidiu que o cérebro já descansou demais. A escola de idiomas do bairro tem uma turma "60+, sem pressa", e a escola de música, uma de violão "pra quem tem tempo e paciência".`,
  choices: [
    { t: 'Voltar pra escola, de mochila e tudo', sub: 'acerte 2 de 3', cond: (G, c) => c.low, fx: async G => {
      const r = B.mini && B.mini.quiz ? await B.mini.quiz({ title: '📘 Prova do supletivo', sub: 'Acerte 2 de 3', n: 3, lvl: [1, 2] }) : { correct: B.rand(0, 3) };
      const pts = ((r && r.correct) || 0) + (G.me.int >= 60 ? 1 : 0);
      if (pts >= 2) {
        const e = G.edu; e.level = Math.max(e.level || 0, 2); e.degrees = e.degrees || []; e.degrees.push('Ensino Médio (EJA)'); if (!B.inSchool()) e.stage = 'done';
        S('hap', 15); S('int', 4); B.memory(`Concluiu o Ensino Médio aos ${G.me.age} anos`, '📘');
        return ok(`Você estudou o ano inteiro à noite, de caderno de capa dura e estojo novo. Na formatura do supletivo, a turma da praça ocupou a primeira fila com uma faixa: "${B.g('NOSSO FORMANDO', 'NOSSA FORMANDA')}". Diploma do Ensino Médio na mão, aos ${G.me.age} anos!`);
      }
      S('int', 2); S('hap', 1);
      return 'A prova de matemática venceu desta vez. Mas você aprendeu porcentagem, e a feira inteira está revendo os descontos.';
    } },
    { t: 'Fazer as aulas de leitura e escrita da paróquia', cond: (G, c) => c.low, fx: () => { S('int', 3); B.skill('escrita', 4); S('hap', 5); return ok('Toda quarta, caderno de caligrafia e café com bolo. No fim do ano, você escreveu um bilhete de amor pra família inteira, sem nenhum erro de ortografia (a professora revisou).'); } },
    { t: 'Aprender inglês "pra entender os filmes sem legenda"', cond: (G, c) => !c.low, fx: () => { B.skill('ingles', B.rand(8, 12)); S('int', 2); S('hap', 5); return ok('Em seis meses você viu um filme inteiro sem legenda. Entendeu que ele estava bravo com ela. Era o garçom, mas estava bravo mesmo.'); } },
    { t: 'Aprender violão (finalmente)', cond: (G, c) => !c.low, fx: () => { B.skill('violao', B.rand(8, 12)); S('hap', 6); return ok('Os dedos doeram, os vizinhos sofreram e o violão desafinou mais que você. Seis meses depois, você tocou "Saudade de Rodoviária" na praça, inteira. São três acordes. Você ficou esperando os aplausos entre um e outro.'); } },
    { t: 'Deixar pra lá: "eu estudei na escola da vida"', fx: () => { S('hap', 1); return 'Você deixou pra lá. O panfleto do curso ficou preso na geladeira, e toda manhã você corrige a vírgula dele com o olho.'; } }
  ]
});

// ---------- reencontro na excursão ----------
const faz = (G, c) => ({ 3: 'trinta', 4: 'quarenta', 5: 'cinquenta', 6: 'sessenta', 7: 'setenta', 8: 'oitenta' }[Math.round((G.me.age - (/primeiro emprego/.test(c.quem) ? 20 : 11)) / 10)] || 'cinquenta');
const QUEM = {
  m: ['seu colega de carteira do primário', 'seu vizinho de infância, parceiro de pique-esconde e de joelho ralado', 'seu colega do primeiro emprego, aquele do cafezinho'],
  f: ['sua colega de carteira do primário', 'sua vizinha de infância, parceira de pique-esconde e de joelho ralado', 'sua colega do primeiro emprego, aquela do cafezinho']
};
ev({
  id: 'sn_reencontro', min: 62, max: 92, p: 0.07,
  cond: G => G.me.hea >= 20 && !(B.sys.exterior && B.sys.exterior.imig(G)),
  setup: G => {
    const amor = !B.partner() && !(G.moments || []).some(m => /o primeiro amor/.test(m.t || '')) && B.chance(0.5); // primeiro amor só se reencontra uma vez
    const g = amor ? prefG() : (B.chance(0.5) ? 'm' : 'f');
    return { amor, g, n: nomeLivre(g), dest: B.pick(EXCURSOES), quem: amor ? 'seu primeiro amor, do tempo do bilhetinho na carteira da escola' : B.pick(QUEM[g].slice(0, (G.jobsHad || []).length ? 3 : 2)) };
  },
  icon: '🚌', dx: (G, c) => (c.amor ? 'Um amor antigo no ônibus' : 'O reencontro na excursão'), title: 'Poltrona 24',
  text: (G, c) => `Excursão para ${c.dest}. Você sentou na poltrona 23 e, na 24, sentou... ${gg(c.g, 'Seu ', 'Dona ')}${c.n}! ${B.cap(c.quem)}. Uns ${faz(G, c)} anos depois, ${gg(c.g, 'ele', 'ela')} te reconheceu pela risada.`,
  choices: [
    { t: 'Passar a viagem inteira colocando o papo em dia', fx: (G, c) => {
      const p = B.newNpc({ rel: 'amigo', g: c.g, first: c.n, age: B.clamp(G.me.age + B.rand(-2, 2), 60, 104), bond: B.rand(62, 75), job: 'Aposentad' + gg(c.g, 'o', 'a') });
      const entra = turma().length < 4; if (entra) addToTurma(p);
      S('hap', 7);
      return ok(`Foram quatro horas de estrada e ${faz(G, c)} anos de assunto. Na parada do restaurante de beira de estrada, vocês dividiram um pastel e discordaram sobre quem quebrou a vidraça. ${entra ? `Agora ${gg(c.g, 'ele', 'ela')} também bate ponto no banco da praça.` : 'Vocês trocaram telefone e juraram não sumir de novo.'}`);
    } },
    { t: 'Reacender a chama na janela do ônibus', cond: (G, c) => c.amor && !B.partner(), fx: (G, c) => {
      const age = B.clamp(G.me.age + B.rand(-3, 3), 60, 104);
      if (charme(0.55)) { const p = B.newNpc({ rel: 'namorado', g: c.g, first: c.n, age, bond: 85 }); p.together = 0; B.incFlag('partners'); S('hap', 14); B.memory(`Reencontrou o primeiro amor, ${nm(p)}, numa excursão`, '💞', p.id); return ok(`Na volta, vocês dividiram o fone de ouvido e a mesma música de ${faz(G, c)} anos atrás. Desceram do ônibus de mãos dadas, sob os aplausos da excursão inteira.`); }
      B.newNpc({ rel: 'amigo', g: c.g, first: c.n, age, bond: 70 }); S('hap', 4);
      return 'Vocês lembraram do bilhetinho, palavra por palavra. Eram bilhetes diferentes. Desceram do ônibus amigos, e curiosos.';
    } },
    { t: 'Fingir que está dormindo, de vergonha', fx: (G, c) => { S('hap', 5); B.newNpc({ rel: 'amigo', g: c.g, first: c.n, age: B.clamp(G.me.age + B.rand(-2, 2), 60, 104), bond: 55 }); return `Você passou a viagem de olho fechado, sem dormir. Na parada, ${gg(c.g, 'ele', 'ela')} cutucou o seu ombro: "Eu sei que é você. Ninguém ronca acordado desse jeito." Vocês riram até a volta.`; } }
  ]
});

// ---------- tatuagem aos 75, com a turma ----------
ev({
  id: 'sn_tatuagem', min: 75, max: 92, p: 0.09,
  cond: G => turma().length >= 2 && G.me.hea >= 25,
  setup: () => { const ab = tm2(); if (!ab) return null; const amor = B.partner() || one(netos(0)) || one(B.kids()); return { a: ab[0], b: ab[1], n: turma().length + 1, amor: amor ? nm(amor) : 'Mãe' }; },
  icon: '🖋️', title: 'Tatuagem da turma',
  text: (G, c) => `${seu(c.a)} chegou na praça com uma ideia: a turma inteira vai fazer a mesma tatuagem, uma pedra de dominó, a dupla de seis, "pra ficar marcado pra sempre". ${seu(c.b)} já está de manga arregaçada. O estúdio dá desconto pra quem tem mais de 75.`,
  choices: [
    { t: 'Topar: a dupla de seis no braço', fx: (G, c) => { B.incFlag('tattoos'); S('hap', 8); bondTurma(5, 7); B.memory(`Tatuou uma pedra de dominó com a turma da praça aos ${G.me.age} anos`, '🖋️'); return ok(`Você segurou a mão ${doSeu(c.a)}, fechou os olhos e aguentou firme. Agora a turma tem uniforme: ${c.n} braços enrugados com a mesma pedra de dominó. O tatuador disse que foi o grupo mais corajoso (e mais falante) que ele já atendeu.`); } },
    { t: 'Fazer uma só sua: o nome de quem você ama', fx: (G, c) => { B.incFlag('tattoos'); S('hap', 6); return ok(`Você tatuou "${c.amor}" dentro de um coração, com letra caprichada. A turma achou tão bonito que ${seu(c.b)} desistiu do dominó e fez igual, com outro nome.`); } },
    { t: 'Ir só pra segurar a mão de quem tem medo', fx: (G, c) => { B.bond(c.b, 5); B.bond(c.a, 3); S('karma', 2); S('hap', 3); return ok(`Você não tatuou nada, mas segurou a mão de todo mundo e contou piada durante as agulhadas. ${seu(c.b)} disse que sem você não teria aguentado.`); } },
    { t: 'Fazer de henna, "pra testar"', fx: () => { S('hap', 3); return 'A henna saiu em duas semanas. Você passa caneta por cima aos domingos, antes de ir para a praça. A turma sabe e não comenta.'; } }
  ]
});

// ---------- primeira viagem de avião ----------
const VOOS_BR = ['Salvador', 'Recife', 'Fortaleza', 'Manaus', 'Natal', 'Maceió', 'Porto Alegre', 'Curitiba', 'Foz do Iguaçu', 'Florianópolis', 'Belém'];
ev({
  id: 'sn_aviao', min: 62, max: 92, p: 0.08,
  // só viagens de verdade contam (a excursão de ônibus tem contador próprio; em saves antigos, desconta as que somaram em trips)
  cond: G => tripsN(G) - (st().excOld || 0) < 1 && !(G.moments || []).some(m => /^(Mudou-se para|Emigrou|Interc[âa]mbio|Viaj|Viagem|Mochilão) |[Pp]ilot|[Cc]omissári|astronauta/.test(m.t || '')) && !G.flags.exchange && !G.flags.countries && !G.flags.space && !G.flags.a_europa && !G.flags.sn_aviao && G.me.hea >= 20 && !G.royal && (G.fame || 0) < 30 && B.netWorth(G) < P(1500000),
  setup: G => {
    const giver = one(B.npcs(['filho', 'neto']).filter(p => p.age >= 20 && !p.away));
    const pool = VOOS_BR.filter(c => c !== G.city);
    return { giver, dest: G.country === 'BR' ? B.pick(pool) : 'o outro lado do país' };
  },
  icon: '✈️', title: 'Primeira vez no avião',
  text: (G, c) => `Aos ${G.me.age} anos, a sua primeira viagem de avião! ${c.giver ? B.cap(B.gp(c.giver, c.giver.rel === 'neto' ? 'seu neto' : 'seu filho', c.giver.rel === 'neto' ? 'sua neta' : 'sua filha')) + ' ' + nm(c.giver) + ' deu de presente' : 'Você ganhou no sorteio do bingo da paróquia'} uma passagem para ${c.dest}. Você chegou ao aeroporto quatro horas antes, de roupa de missa, com farofa na bolsa e a identidade na mão desde casa.`,
  choices: [
    { t: 'Pedir a janela e não piscar na decolagem', fx: (G, c) => { S('hap', 12); fim(G, c); return ok('Você grudou o nariz na janela e narrou tudo em voz alta: "Olha as casinhas! Olha a nuvem por baixo!". O passageiro do lado, que voa toda semana, olhou pela janela pela primeira vez em anos.'); } },
    { t: 'Rezar da decolagem ao pouso', fx: (G, c) => { S('hap', 8); S('karma', 1); fim(G, c); return ok('Você rezou o terço inteiro, emendou outro e, no pouso, puxou uma salva de palmas. O avião todo aplaudiu junto, até o piloto.'); } },
    { t: 'Aceitar todos os lanchinhos que oferecerem', fx: (G, c) => { S('hap', 9); fim(G, c); return ok(`Biscoito, suco, amendoim e mais um biscoito "pra levar pros netos". Você desembarcou com a bolsa cheia de saquinhos e um saco de enjoo dobrado, sem uso, que achou bonito.`); } }
  ]
});
function fim(G, c) { B.setFlag('sn_aviao', G.year); B.incFlag('trips'); if (c.giver && c.giver.alive) B.bond(c.giver, 6); B.memory(`Andou de avião pela primeira vez aos ${G.me.age} anos`, '✈️'); }

// ---------- apresentação do coral ----------
ev({
  id: 'sn_coral_show', min: 61, max: 100, p: 0.14,
  cond: G => (st().n.coral || 0) >= 1 && G.me.hea >= 12,
  setup: () => ({ lugar: B.pick(['na Cantata de Natal da praça', 'no teatro municipal, de casa cheia', 'na abertura da festa junina do bairro', 'no shopping, entre a loja de colchão e a praça de alimentação']), a: tm1() }),
  icon: '🎤', dx: 'A estreia do coral', title: 'Noite de estreia',
  text: (G, c) => `Chegou o grande dia: o coral da terceira idade vai se apresentar ${c.lugar}. Beca nova, pastilha de mel no bolso e o maestro suando frio.${c.a ? ` ${seu(c.a)} está na plateia com um cartaz com o seu nome.` : ''}`,
  choices: [
    { t: 'Encarar o solo', fx: G => {
      if (L(0.35 + (B.skill('canto') || 0) / 150)) { S('hap', 12); B.skill('canto', 3); B.fame(1); B.memory(`Fez o solo do coral aos ${G.me.age} anos`, '🎤'); return ok('Você soltou a voz e o lugar silenciou. No agudo final, até o maestro fechou os olhos. Aplausos de pé, choro na plateia e um convite pra cantar no casamento da neta da vizinha. O noivo ainda não sabe.'); }
      S('hap', 4); return 'No meio do solo, você esqueceu a letra e cantou "lá-lá-lá" com tanta convicção que a plateia achou que era arranjo novo. O maestro, inclusive.';
    } },
    { t: () => `Fazer a segunda voz, firme e afinad${o()}`, fx: () => { B.skill('canto', 2); S('hap', 6); return ok('Você segurou a segunda voz do começo ao fim. Ninguém repara na segunda voz. Na saída, o maestro apertou a sua mão e não disse nada, o que nele é raro.'); } },
    { t: 'Puxar a plateia pra cantar junto', fx: () => { S('hap', 8); S('karma', 1); bondTurma(2, 3); return ok('No último número, você virou pra plateia e regeu todo mundo. O lugar inteiro cantou junto, até o segurança. O maestro fingiu que estava no roteiro.'); } }
  ]
});

// ---------- briga na turma ----------
ev({
  id: 'sn_briga', min: 62, max: 95, p: 0.07,
  cond: () => amigos().length >= 2,
  setup: () => { const t = B.shuffle(amigos()); return t.length >= 2 ? { a: t[0], b: t[1], tema: B.pick(['quem é o vilão de verdade da novela', 'se o pão de queijo é de Minas ou "do Brasil todo"', 'qual foi a melhor Seleção de todos os tempos', 'se tomate é fruta ou legume', 'quem roubou no último dominó']) } : null; },
  icon: '😤', dx: 'A briga na praça', title: 'Climão no banco',
  text: (G, c) => `${seu(c.a)} e ${seu(c.b)} brigaram feio. A discussão era ${c.tema}. Faz uma semana que ${c.a.g === 'f' && c.b.g === 'f' ? 'uma senta numa ponta do banco, a outra' : 'um senta numa ponta do banco, o outro'} na outra, e você no meio, fazendo de pombo-correio.`,
  choices: [
    { t: 'Organizar um café da paz', fx: (G, c) => { B.bond(c.a, 5); B.bond(c.b, 5); S('karma', 2); S('hap', 3); return ok('Você marcou um café na padaria "por acaso" com ' + (c.a.g === 'f' && c.b.g === 'f' ? 'as duas' : 'os dois') + '. Teve bico, cara feia e, no terceiro pão de queijo, um abraço. A turma voltou a sentar no meio do banco.'); } },
    { t: (G, c) => `Tomar o partido ${doSeu(c.a)}`, fx: (G, c) => { B.bond(c.a, 6); B.bond(c.b, -6); return `Você ficou do lado ${doSeu(c.a)}. ${seu(c.b)} passou duas semanas sem te dar bom-dia, até concluir que você tinha razão (segundo você).`; } },
    { t: 'Montar um júri popular no coreto', fx: (G, c) => { S('hap', 5); B.bond(c.a, 2); B.bond(c.b, 2); return ok('Você montou um tribunal no coreto: o pipoqueiro de testemunha, os pombos de plateia e o padre de juiz. Deu empate. Os dois recorreram, juntos, sentados do mesmo lado.'); } }
  ]
});

// ---------- velório de um amigo da turma ----------
// o velório vira popup no máximo a cada 5 anos; as outras perdas a turma homenageia no diário (sn_homenagem)
const VEL_CD = 5;
const recente = G => st().pend.filter(x => G.year - x.y <= 1);
const velOk = G => { const s = st(); return popOk(G) && (s.velY == null || G.year - s.velY >= VEL_CD); };
ev({
  id: 'sn_velorio', min: 60, max: 130, p: 0.6, once: false,
  cond: G => recente(G).length > 0 && velOk(G),
  setup: G => {
    const s = st(), r = recente(G); if (!r.length || !velOk(G)) return null;
    const e = r[r.length - 1]; s.pend = s.pend.filter(x => x !== e); s.velY = G.year;
    const p = B.npc(e.id); if (!p) return null;
    return { p, tarde: G.year - e.y >= 1, tm: turma(), par: ['namorado', 'noivo', 'conjuge'].includes(p.rel) };
  },
  icon: '🕊️', dx: 'O velório na turma da praça', title: 'A turma se despede',
  text: (G, c) => `${c.par ? `${nm(c.p)}, o seu amor e parte da turma da praça,` : seu(c.p)} partiu aos ${c.p.deathAge ?? c.p.age} anos${c.tarde ? ' no ano passado. Na missa de um ano' : '. No velório'}, ${c.tm.length ? `${nomesTurma(c.tm)} ${c.tm.length === 1 ? 'chegou' : 'chegaram'} junto com você, de roupa escura e olhos vermelhos` : 'você chegou cedo, de roupa escura e olhos vermelhos'}. Alguém trouxe flores da horta comunitária; alguém trouxe uma caixa de dominó.`,
  choices: [
    { t: (G, c) => `Contar a história mais engraçada ${c.par ? 'de ' + nm(c.p) : doSeu(c.p)}`, fx: (G, c) => { S('hap', 3); S('karma', 2); bondTurma(2, 4); return ok(`Você contou ${STORIES[qIdx(c.p)](c.p)}. Riram no meio das lágrimas, primeiro os netos. A família agradeceu: "${Ele(c.p)} ia adorar."`); } },
    { t: 'Jogar uma última partida de dominó em homenagem', fx: (G, c) => { S('hap', 2); bondTurma(4, 6); return ok(`Depois ${c.tarde ? 'da missa' : 'do enterro'}, ${c.tm.length ? 'a turma voltou' : 'você voltou'} pra praça e jogou uma partida com uma cadeira vazia na mesa. Em cima dela, uma pedra de dominó, a dupla de seis, guardando o lugar ${c.par ? 'de ' + nm(c.p) : doSeu(c.p)}.`); } },
    { t: 'Fazer uma vaquinha pra uma plaquinha no banco', fx: (G, c) => { S('hap', 3); S('karma', 3); if (B.cash() >= P(100)) B.money(-P(100)); B.memory(`A turma da praça homenageou ${c.par ? nm(c.p) : seu(c.p)} com uma plaquinha no banco`, '🕊️', c.p.id); return ok(`A plaquinha ficou pronta em uma semana: "Aqui sentava ${c.par ? nm(c.p) : seu(c.p)}." Ninguém senta mais naquela ponta. A turma se aperta no resto do banco e não explica para quem chega.`); } }
  ]
});
// quando não coube popup (ou você estava longe), a turma homenageia do mesmo jeito, no diário
ev({
  id: 'sn_homenagem', min: 60, max: 130, p: 0.9, once: false,
  cond: G => st().pend.some(x => G.year - x.y >= 2 || (G.year - x.y >= 1 && !velOk(G))),
  setup: G => {
    const s = st(), e = s.pend.find(x => G.year - x.y >= 2 || (G.year - x.y >= 1 && !velOk(G))); if (!e) return null;
    s.pend = s.pend.filter(x => x !== e);
    const p = B.npc(e.id); return p ? { p } : null;
  },
  icon: '🕊️', title: 'Homenagem',
  fx: (G, c) => { S('hap', 1); bondTurma(1, 2); const q = ['namorado', 'noivo', 'conjuge'].includes(c.p.rel) ? nm(c.p) : seu(c.p); return `${(d => d === 2 ? 'Dois anos depois, a' : d === 3 ? 'Três anos depois, a' : d > 3 ? 'Anos depois, a' : 'A')(G.year - (c.p.deathYear || G.year))} turma da praça fez uma homenagem a ${q}: ${B.freshPick('sn_homi', ['um minuto de silêncio antes do dominó', 'uma cadeira vazia na mesa de dominó até o fim do mês', 'uma partida inteira sem ninguém reclamar do parceiro', 'três versões da mesma história, cada uma com um culpado', `um bolo de fubá na praça, do jeito que ${ele(c.p)} gostava`, 'uma roda de histórias no coreto, com mais risada que choro'])}.${B.freshPick('sn_hom', [' No fim, uma pessoa que ninguém conhecia também contou a sua.', ' Depois apareceu uma história inédita, com testemunha.', ' O pipoqueiro fechou o carrinho e veio ficar junto.', ' Ninguém quis ser o primeiro a ir embora.', ''])}`; }
});

// ---------- aniversários com a turma (diário) ----------
ev({
  id: 'sn_niver_turma', min: 80, max: 100, p: 0.75, once: false,
  cond: G => [80, 85, 95, 100].includes(G.me.age) && !st().niv[G.me.age] && turma().length >= 1,
  setup: G => { const t = B.shuffle(turma()); st().niv[G.me.age] = 1; return t.length ? { a: t[0], b: t[1] || null } : null; },
  icon: '🎂', title: 'Parabéns na praça',
  fx: (G, c) => { S('hap', 4); bondTurma(2, 3); return `A turma da praça comemorou os seus ${G.me.age} anos no banco de sempre: ${seu(c.a)} levou um bolo de cenoura, ${c.b ? seu(c.b) : 'alguém'} trouxe refrigerante quente e todo mundo cantou parabéns desafinado. Os pombos ganharam o resto do bolo.`; }
});

// ---------- vida na praça (diário, sem popup) ----------
ev({
  id: 'sn_fofoca', min: 60, max: 110, p: 0.07, cd: 4,
  cond: () => turma().length >= 1,
  setup: () => { const a = tm1(); return a ? { a } : null; },
  icon: '🗞️', title: 'Notícia da praça',
  fx: (G, c) => { S('hap', 2); return `Na praça, ${seu(c.a)} trouxe a notícia da semana: ${B.pick(['o padeiro vai casar de novo', 'a farmácia da esquina vai virar outra farmácia', 'o neto da vizinha passou em Medicina (ou em "medição", ninguém entendeu direito)', 'a prefeitura quer trocar os bancos da praça, e a turma já fez abaixo-assinado'])}. Em uma hora, o bairro sabia.`; }
});
ev({
  id: 'sn_futebol', min: 60, max: 110, p: 0.05, cd: 5,
  cond: () => turma().length >= 2,
  setup: () => { const a = tm1(); return a ? { a } : null; },
  icon: '⚽', title: 'Seleção de todos os tempos',
  fx: (G, c) => { S('hap', 2); return `A turma passou a tarde escalando a Seleção de todos os tempos. ${seu(c.a)} escalou a si ${B.gp(c.a, 'mesmo', 'mesma')} no banco de reservas. Ninguém teve coragem de cortar.`; }
});
ev({
  id: 'sn_bolo', min: 60, max: 110, p: 0.05, cd: 5,
  cond: () => turma().length >= 1,
  setup: () => { const t = turma(), a = t.find(p => qIdx(p) === 2) || one(t); return a ? { a } : null; },
  icon: '🍰', title: 'Bolo na praça',
  fx: (G, c) => { S('hap', 2); return `${seu(c.a)} levou um bolo de fubá pra praça e a turma devorou tudo em sete minutos. Você levou um pedaço escondido pra casa, embrulhado no guardanapo.`; }
});
ev({
  id: 'sn_baile_rei', min: 60, max: 100, p: 0.3,
  cond: () => (st().n.baile || 0) >= 3,
  icon: '👑', title: 'Realeza do baile',
  fx: () => { S('hap', 6); B.memory(`Eleit${B.o()} ${B.g('rei', 'rainha')} do baile da terceira idade`, '👑'); return ok(`Você foi eleit${o()} ${B.g('rei', 'rainha')} do baile da terceira idade! Ganhou faixa, coroa de papelão dourado e o direito de escolher a primeira música de cada mês.`); }
});
ev({
  id: 'sn_horta_premio', min: 60, max: 100, p: 0.3,
  cond: () => (st().n.horta || 0) >= 3,
  icon: '🎃', title: 'Abóbora campeã',
  fx: () => { S('hap', 5); B.skill('jardinagem', 2); B.memory('Ganhou o concurso de abóbora gigante do bairro', '🎃'); return ok('A abóbora que você cultivou na horta comunitária ganhou o concurso da feira do bairro: 31 quilos! Saiu foto no jornalzinho da paróquia, você de chapéu e a abóbora de laço.'); }
});
ev({
  id: 'sn_suporte', min: 60, max: 105, p: 0.25,
  cond: () => (st().n.info || 0) >= 5 && turma().length >= 1,
  setup: () => { const a = tm1(); return a ? { a } : null; },
  icon: '🛠️', title: 'Suporte técnico da praça',
  fx: (G, c) => { S('hap', 3); B.bond(c.a, 2); return `Você virou o suporte técnico oficial da turma: ${seu(c.a)} liga toda semana porque "a internet sumiu". Quase sempre é o wi-fi desligado. Você cobra em bolo.`; }
});

})();
