/* BoboLife — personalidade que evolui: os traços mudam conforme o que você faz da vida (eventos gr_) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const GR = B.sys.growth = {};

// ---------- gancho: ações do ano que passou ----------
// O +1 ano zera G.yr (e com ele B.used) ANTES de rodar os hooks. Para medir o que o jogador fez no ano,
// guardamos uma cópia de G.yr.acts em G.yrLast logo antes do reset. Mesmo bloco em goals.js: quem carregar
// primeiro instala (B._yrLastHook). Só copia quando o +1 ano vai mesmo acontecer (mesmas condições do ageUp).
if (!B._yrLastHook && typeof B.ageUp === 'function') {
  B._yrLastHook = true;
  const ageUp0 = B.ageUp;
  B.ageUp = function () {
    const G = B.G;
    if (G && G.me && !G.dead && !(G._queue && G._queue.length)) {
      G.yrLast = { age: G.me.age, acts: Object.assign({}, (G.yr && G.yr.acts) || {}), grade: G.edu ? G.edu.grade : 0, stage: G.edu ? G.edu.stage : 'none' };
    }
    return ageUp0.apply(this, arguments);
  };
}
// quantas vezes a ação (id de B.limit) foi feita no ano que acabou de terminar
B.usedLast = B.usedLast || (id => { const y = B.G && B.G.yrLast; return (y && y.acts && y.acts[id]) || 0; });

// ---------- traços: nomes com gênero, conflitos ----------
const MAX = 3;          // no máximo 3 traços ao mesmo tempo
const T = 5;            // pressão necessária para um traço mudar
const DECAY = 0.75;     // a pressão esfria 25% ao ano: só comportamento sustentado (≈1,25 ponto/ano ou mais) muda alguém
const COOLDOWN = 4;     // anos mínimos entre duas mudanças
const ROLL = 0.4;       // chance por ano quando há pressão suficiente
const RELAPSE = 15;     // traço perdido não volta por comportamento antes de 15 anos
const CONFLICT = [['otimista', 'ansioso'], ['preguicoso', 'esforcado'], ['sortudo', 'azarado'], ['timido', 'carismatico'], ['economico', 'gastador'], ['bondoso', 'encrenqueiro']];
const INNATE = new Set(['genio', 'sortudo', 'azarado', 'fotogenico', 'saudavel']); // de nascença: não somem por comportamento
const GOOD = new Set(['otimista', 'atleta', 'genio', 'esforcado', 'carismatico', 'sortudo', 'romantico', 'artista', 'aventureiro', 'economico', 'fotogenico', 'bondoso', 'saudavel']);
const BAD = new Set(['ansioso', 'preguicoso', 'timido', 'azarado', 'encrenqueiro', 'gastador']);
const opp = t => { for (const [a, b] of CONFLICT) { if (a === t) return b; if (b === t) return a; } return null; };
// [adjetivo m, adjetivo f, nome m, nome f]
const TR = {
  otimista: ['otimista', 'otimista', 'Otimista', 'Otimista'], ansioso: ['ansioso', 'ansiosa', 'Ansioso', 'Ansiosa'],
  atleta: ['atleta', 'atleta', 'Atleta nato', 'Atleta nata'], genio: ['um gênio', 'um gênio', 'Gênio', 'Gênio'],
  preguicoso: ['preguiçoso', 'preguiçosa', 'Preguiçoso', 'Preguiçosa'], esforcado: ['esforçado', 'esforçada', 'Esforçado', 'Esforçada'],
  carismatico: ['carismático', 'carismática', 'Carismático', 'Carismática'], timido: ['tímido', 'tímida', 'Tímido', 'Tímida'],
  sortudo: ['sortudo', 'sortuda', 'Sortudo', 'Sortuda'], azarado: ['azarado', 'azarada', 'Azarado', 'Azarada'],
  romantico: ['romântico', 'romântica', 'Romântico', 'Romântica'], encrenqueiro: ['encrenqueiro', 'encrenqueira', 'Encrenqueiro', 'Encrenqueira'],
  artista: ['artista', 'artista', 'Artista', 'Artista'], aventureiro: ['aventureiro', 'aventureira', 'Aventureiro', 'Aventureira'],
  economico: ['pão-duro', 'pão-dura', 'Pão-duro', 'Pão-dura'], gastador: ['gastador', 'gastadora', 'Gastador', 'Gastadora'],
  fotogenico: ['fotogênico', 'fotogênica', 'Fotogênico', 'Fotogênica'], bondoso: ['bondoso', 'bondosa', 'Bondoso', 'Bondosa'],
  malandro: ['malandro', 'malandra', 'Malandro', 'Malandra'], saudavel: ['dono de um metabolismo de ouro', 'dona de um metabolismo de ouro', 'Metabolismo de ouro', 'Metabolismo de ouro']
};
const fem = () => !!(B.G && B.G.me && B.G.me.g === 'f');
GR.adj = t => { const r = TR[t]; if (r) return fem() ? r[1] : r[0]; const d = B.TRAITS[t]; return d ? d.name.toLowerCase() : String(t); };
GR.tname = t => { const r = TR[t]; if (r) return fem() ? r[3] : r[2]; const d = B.TRAITS[t]; return d ? d.name : String(t); };
const icon = t => (B.TRAITS[t] && B.TRAITS[t].icon) || '🧬';
const tcls = (t, gained) => GOOD.has(t) ? (gained ? 'good' : 'bad') : BAD.has(t) ? (gained ? 'bad' : 'good') : '';

// ---------- estado (G.gr) ----------
// p: pressão por movimento · j: jornada [{a, k:'+'|'-', t, o?, w}] · last: idade da última mudança
// born: traços de nascença · snap: retrato do ano anterior (para medir variações) · hs: anos seguidos de felicidade alta
const st = () => {
  const G = B.G;
  if (!G.gr) G.gr = { p: {}, j: [], last: -99, born: (G.me.traits || []).slice(), snap: null, hs: 0 };
  return G.gr;
};
GR.state = st;
const rec = (k, t, why, o) => {
  const s = st(), e = { a: B.G.me.age, k, t, w: why || '' };
  if (o) e.o = o;
  s.j.push(e); if (s.j.length > 40) s.j.splice(0, s.j.length - 40);
  s.last = B.G.me.age;
};
const lostAt = t => { const j = st().j; for (let i = j.length - 1; i >= 0; i--) if ((j[i].k === '-' && j[i].t === t) || (j[i].k === '+' && j[i].o === t)) return j[i].a; return -1; };
const gainAge = t => { const j = st().j; for (let i = j.length - 1; i >= 0; i--) if (j[i].t === t && j[i].k === '+') return j[i].a; return -1; };
// quem sai quando já há 3 traços: o comportamental com menos apoio (pressão); empate → o mais antigo
const weakest = except => {
  const G = B.G, s = st();
  const ts = (G.me.traits || []).filter(x => !INNATE.has(x) && x !== except);
  if (!ts.length) return null;
  return ts.slice().sort((a, b) => ((s.p[a] || 0) - (s.p[b] || 0)) || (gainAge(a) - gainAge(b)))[0];
};

// ganha um traço: o conflitante é substituído; com 3 traços, o mais fraco sai. Devolve a frase ou '' (nada mudou).
GR.gain = (t, why, o = {}) => {
  const G = B.G; if (!G || !G.me || !B.TRAITS[t]) return '';
  const s = st();
  const tr = G.me.traits = G.me.traits || [];
  if (tr.includes(t)) return '';
  const c = tr.find(x => opp(t) === x);
  let dropped = null;
  if (c) tr.splice(tr.indexOf(c), 1);
  else if (tr.length >= MAX) { dropped = weakest(t); if (!dropped) return ''; tr.splice(tr.indexOf(dropped), 1); }
  tr.push(t);
  rec('+', t, why, c || dropped);
  s.p[t] = 0; if (c) s.p[c] = 0;
  if (!o.noMem) B.memory(`Tornou-se ${GR.adj(t)}`, icon(t));
  if (c) return `Você deixou de ser ${GR.adj(c)} e virou ${GR.adj(t)}.`;
  if (dropped) return `Agora você é ${GR.adj(t)}. O lado ${TR[dropped] ? TR[dropped][0] : GR.adj(dropped)} foi ficando para trás.`; // "o lado" pede o adjetivo no masculino
  return `Agora você é ${GR.adj(t)}.`;
};
// perde um traço. Se ele for o único, troca pelo oposto (quando existe e swap != false) para ninguém ficar sem personalidade.
GR.lose = (t, why, o = {}) => {
  const G = B.G; if (!G || !G.me) return '';
  const s = st(), tr = G.me.traits || [];
  if (!tr.includes(t)) return '';
  if (tr.length <= 1) { const x = opp(t); return x && o.swap !== false ? GR.gain(x, why, o) : ''; }
  tr.splice(tr.indexOf(t), 1);
  rec('-', t, why);
  s.p[t] = 0;
  return `Você deixou de ser ${GR.adj(t)}. Quem diria.`;
};

// ---------- leitura do comportamento ----------
// soma contagens de ações do ano (ids de B.limit); id terminado em '_' soma todos os ids por pessoa (ex.: 'spend_' → spend_<id>)
const sum = (A, keys) => {
  let n = 0;
  for (const k of keys) {
    if (k.endsWith('_')) { for (const x in A) if (x.startsWith(k)) n += A[x] || 0; }
    else n += A[k] || 0;
  }
  return n;
};
const FKEYS = ['trips', 'countries', 'crimes', 'prisonTimes', 'divorces', 'fired', 'bankrupt', 'personalBankrupt', 'friendsMade', 'bigPurchases'];
// torneios de hobby do ano (B.limit 'hb_<k>' em hobbies2.js) e pódios do ano por tipo de hobby: competir também é exercitar
const hbComp = (A, kind) => Object.keys(B.SKILLS || {}).filter(k => B.SKILLS[k][kind]).reduce((n, k) => n + (A['hb_' + k] || 0), 0);
const hbPod = (G, kind, age) => (Array.isArray(G.trophies) ? G.trophies : []).filter(t => t && t.age === age && B.SKILLS && B.SKILLS[t.k] && B.SKILLS[t.k][kind]).length;
const skillSum = (G, kind) => Object.keys(B.SKILLS || {}).filter(k => B.SKILLS[k][kind]).reduce((s, k) => s + ((G.skills && G.skills[k]) || 0), 0);
const MENTAL = new Set(['depressao', 'ansiedade', 'burnout', 'insonia']);
const snap = G => {
  const f = {}; for (const k of FKEYS) f[k] = G.flags[k] || 0;
  return { f, m: Math.round(((G.money || 0) + (G.kidSave || 0)) / (G.cpi || 1)), sp: skillSum(G, 'sport'), ar: skillSum(G, 'art'), dis: G.dis.map(d => d.id), mi: (G.moments || []).length };
};
const salaryReal = G => { try { return G.job && B.sys.career ? B.sys.career.salary(G) / (G.cpi || 1) : 0; } catch (e) { return 0; } };
const busy = G => !!(G.job || B.inSchool() || G.prison || (G.biz && G.biz.length) || G.tube || G.royal || (G.career && Object.keys(G.career).some(k => G.career[k])));

/* Critérios (pontos do ano → pressão de cada traço; pressão = pressão*0,75 + pontos; muda quando passa de 5):
   esforcado      estudar, ler, biblioteca, provas, pesquisa, trabalhar duro, hora extra, cursos, candidaturas (hobby vale meio);
                  ter emprego de tempo integral, nota 80+ e faculdade/pós somam um pouco
   preguicoso     matar aula, desenho na TV, besteira; adulto (20–59) sem estudo/trabalho/carreira (descontado o que estudou)
   bondoso        karma acima de 68 (quanto mais alto, mais pontos) + voluntariado, doações, doar sangue, igreja
   -bondoso       karma abaixo de 30 por anos → perde 'bondoso'
   malandro       crimes (ações e contador de crimes), máfia
   encrenqueiro   brigas, insultos e discussões com pessoas, briga na prisão, ir preso (+ um pouco dos crimes)
   carismatico    festas, baladas, karaokê, churrasco, fazer amigos, conversar/passar tempo com pessoas; muitos amigos, ter par, fama
   timido         adulto sem amigos, sem par e sem vida social
   otimista       felicidade 80+ por 3 anos seguidos ou mais (90+ conta mais)
   ansioso        mortes de pessoas próximas, doenças novas (mentais pesam mais), divórcio, demissão, falência, prisão, felicidade < 30
   -ansioso       terapia, meditação, benzedeira, chá, spa, felicidade alta → perde 'ansioso'
   atleta         academia, corrida, treinos (futebol, prisão, agente), ganho em habilidades esportivas, jogador profissional, torneios e pódios de hobbies esportivos
   aventureiro    viagens e países novos, mochilão, loucuras (paraquedas, Everest, touro mecânico, OVNI, recorde, tatuagem...)
   gastador       spa, plástica, cassino, loteria, raspadinha, compra de seguidores, compras e bens caros, compras milionárias
   economico      adulto que fechou o ano com bem mais dinheiro (≥35% do salário ou R$ 10 mil reais) sem gastança
   artista        ganho em habilidades artísticas, ensaios, lançamentos, testes e concursos de música; carreira artística, torneios e pódios de hobbies artísticos
   sossegar       sem exercício (40+), sem viagens/loucuras (40+), sem brigas/crimes (30+), sem crimes (35+) e sem arte (30+) por
                  uns 10 anos → perde atleta, aventureiro, encrenqueiro, malandro e artista
   Se o jogador tem o traço oposto (ex.: preguiçoso e estuda muito), primeiro ele PERDE o oposto; só depois pode ganhar.
   Anti vai e volta: traço perdido não volta por comportamento antes de 15 anos; com 3 traços, o novo precisa de pressão
   bem maior (1,4×) e o mais fraco precisa estar com menos da metade dela. */
const metrics = (G, A, pv, nw) => {
  const age = G.me.age, d = k => Math.max(0, (nw.f[k] || 0) - (pv.f[k] || 0)), e = G.edu || {};
  const jd = G.job && B.jobDef ? B.jobDef(G.job.id) : null;
  const study = sum(A, ['study', 'read', 'library', 'exam', 'research', 'eja', 'oab', 'law', 'as_study', 'workhard', 'overtime', 'wk_curso', 'wk_projeto', 'm2_typing', 'apply_', 'pread']) + sum(A, ['hobby']) * 0.5;
  const effort = study * 0.7 + (G.job && !(jd && jd.pt) ? 0.4 : 0) + (B.inSchool() && (e.grade || 0) >= 80 ? 0.8 : 0) + (['facul', 'pos'].includes(e.stage) ? 0.3 : 0);
  const lazy = sum(A, ['skip']) + sum(A, ['cartoon']) * 0.5 + (A.junk || 0) * 0.5 + (age >= 20 && age < 60 && !busy(G) ? 1.5 : 0);
  const K = G.karma ?? 50;
  const kind = (K >= 68 ? (K - 63) / 8 : 0) + sum(A, ['volunteer', 'donate', 'blood', 'church']) * 0.8;
  const crime = Math.max(sum(A, ['crime', 'steal', 'cr_heist', 'mafia', 'mafiajob', 'corrupt', 'bicho']), d('crimes'));
  const jailed = d('prisonTimes') + (G.prison ? 0.5 : 0);
  const fights = sum(A, ['fight_', 'insult_', 'argue_', 'pfight']);
  const friends = B.friends().length;
  const social = sum(A, ['makefriend', 'socialize', 'party', 'club', 'houseparty', 'karaoke', 'bbq', 'carnival', 'gala', 'kidparty', 'speech']) + sum(A, ['talk_', 'spend_', 'hug_', 'comp_', 'date_', 'gift_']) * 0.25 + d('friendsMade') * 0.5;
  const charm = social * 0.5 + (friends >= 5 ? 0.8 : friends >= 3 ? 0.3 : 0) + (B.partner() ? 0.2 : 0) + ((G.fame || 0) >= 40 ? 0.4 : 0);
  const hap = G.me.hap;
  let deaths = 0; const mo = G.moments || []; for (let i = Math.min(pv.mi, mo.length); i < mo.length; i++) if (mo[i] && mo[i].icon === '🕯️') deaths++;
  let ill = 0; for (const id of nw.dis) if (!pv.dis.includes(id)) { const def = B.DISEASES[id] || {}; ill += MENTAL.has(id) ? 1.5 : (def.hit || 0) >= 4 ? 1 : 0.3; }
  const loss = deaths * 1.5 + ill + d('divorces') * 1.5 + d('fired') + d('bankrupt') + d('personalBankrupt') + (hap < 30 ? 1 : 0) + jailed * 0.5;
  const calm = sum(A, ['therapy', 'meditate', 'benze', 'tea', 'spa']) + (hap >= 75 ? 0.5 : 0);
  const sport = sum(A, ['gym', 'run', 'pgym', 'fbtrain', 'ag_train', 'peneira']) * 0.8 + Math.max(0, nw.sp - pv.sp) / 6 + (G.career && G.career.fb && G.career.fb.stage === 'pro' ? 1.5 : 0)
    + hbComp(A, 'sport') * 0.8 + hbPod(G, 'sport', age - 1) * 0.4;
  const crazy = sum(A, ['sky', 'everest', 'bull', 'ufo', 'record', 'pepper', 'tattoo', 'bbb', 'tv', 'escape']);
  const adv = (d('trips') + d('countries') + (A.tr_mochilao || 0) * 0.5) * 1.1 + crazy * 0.8;
  const bought = (G.assets || []).filter(a => a.bought === age - 1 && (a.price || 0) >= B.price(5000)).length;
  const spend = sum(A, ['spa', 'plastic', 'casino', 'lottery', 'scratch', 'buyfol', 'shop_']) * 0.6 + bought * 0.6 + d('bigPurchases') * 1.5;
  const inc = salaryReal(G), dm = nw.m - pv.m;
  const save = age >= 18 && inc > 0 && spend < 0.6 && dm >= Math.max(10000, inc * 0.35) ? (dm >= Math.max(50000, inc * 0.6) ? 2 : 1.3) : 0;
  const art = Math.max(0, nw.ar - pv.ar) / 8 + sum(A, ['rehearse', 'single', 'album', 'audition', 'kidsong', 'kidcontest']) * 0.4 + (G.career && (G.career.music || G.career.act) ? 0.6 : 0)
    + hbComp(A, 'art') * 0.5 + hbPod(G, 'art', age - 1) * 0.3;
  return {
    esforcado: effort, preguicoso: Math.max(0, lazy - study * 0.3), bondoso: kind, '-bondoso': K <= 30 ? (35 - K) / 6 : 0,
    malandro: crime * 0.8 + (G.mafia ? 1 : 0), encrenqueiro: fights * 0.7 + jailed * 1.5 + crime * 0.3,
    carismatico: charm, timido: age >= 16 && friends === 0 && !B.partner() && social < 1 ? 1.3 : 0,
    otimista: (st().hs >= 3 ? 1.2 + (hap >= 90 ? 0.5 : 0) : 0), ansioso: loss, '-ansioso': calm,
    atleta: sport, aventureiro: adv, gastador: spend, economico: save, artista: art * 0.7,
    // sossegar com a idade: traço que não é exercitado por muitos anos vai embora
    '-atleta': age >= 40 && sport < 0.3 && !(G.ob && G.ob.c) && !(G.career && G.career.fb && G.career.fb.stage === 'pro') ? 1.3 : 0, '-aventureiro': age >= 40 && adv < 0.3 ? 1.3 : 0,
    '-encrenqueiro': age >= 30 && !fights && !crime && !G.prison ? 1.3 : 0, '-malandro': age >= 35 && !crime && !G.mafia ? 1.3 : 0,
    '-artista': age >= 30 && art < 0.2 && !(jd && jd.cat === 'Artes') ? 1.3 : 0
  };
};

// o que uma pressão faria agora: { k: 'gain'|'lose', t } ou null
const moveFor = (key, tr) => {
  if (key[0] === '-') { const t = key.slice(1); return tr.includes(t) && tr.length > 1 ? { k: 'lose', t, key } : null; }
  if (tr.includes(key)) return null;
  const o = opp(key);
  if (o && tr.includes(o)) return tr.length > 1 ? { k: 'lose', t: o, key } : { k: 'gain', t: key, key };
  return { k: 'gain', t: key, key };
};

// textos: por que mudou
const WHY = {
  esforcado: () => 'Tanto livro, tanta hora de estudo e de trabalho... alguma coisa mudou em você.',
  preguicoso: () => B.freshPick('gw_pre', ['O sofá já tem o formato exato do seu corpo. Vocês viraram uma coisa só.', 'Você combinou de começar na segunda. Não disse qual.', 'O controle remoto já sabe o caminho da sua mão.', 'Você pediu a comida, e depois pediu que alguém fosse até a porta.']),
  bondoso: () => B.G.prison ? 'Você divide o café, o sabonete e o lado bom da cela. Já tem gente estranhando.' : B.freshPick('gw_bon', ['De tanto fazer o bem, virou hábito. Até os pombos da praça te reconhecem.', 'Você segura o elevador até para quem ainda está na calçada.', 'Metade da vizinhança viaja e deixa a chave com você.', 'De tanto dizer “pode deixar que eu levo”, você já conhece o peso de cada sacola da rua.']),
  malandro: () => 'Tanto "esquema" e tanta lábia... você já não sai de uma conversa sem levar vantagem.',
  encrenqueiro: () => 'Briga aqui, confusão ali... a vizinhança já atravessa a rua quando te vê.',
  carismatico: () => 'Tanta festa, tanto papo e tanto amigo: você virou a alma de qualquer rolê.',
  timido: () => `Muito tempo sozinh${B.o()}: até pedir pizza por telefone já dá frio na barriga.`,
  otimista: () => B.G.prison ? 'Choveu no banho de sol, e você elogiou o cheiro da terra.' : B.freshPick('gw_oti', ['Anos seguidos de felicidade deixaram marca: você passou a enxergar o lado bom de tudo.', 'Choveu no seu passeio e você elogiou o cheiro da terra.', 'Você anda guardando os dias bons, e a gaveta encheu.', 'O elevador parou, e você aproveitou para conhecer o pessoal.', 'Você perdeu o ônibus e agradeceu, porque o dia estava bom para andar.', 'Seu time perdeu, e você achou o uniforme bonito.']),
  ansioso: () => 'Foram perdas, sustos e preocupações demais. Sua cabeça não desliga mais.',
  atleta: () => 'Academia, corrida, treino... seu corpo já pede exercício sozinho.',
  aventureiro: () => 'Tanta viagem e tanta loucura viraram vício: a rotina já te dá coceira.',
  gastador: () => 'Compra aqui, comprinha ali... o cartão já te chama pelo apelido.',
  economico: () => 'Você juntou dinheiro com tanta disciplina que já reaproveita até saquinho de chá.',
  artista: () => 'De tanto ensaiar e criar, a arte deixou de ser hobby e virou parte de você.'
};
// motivo curto na jornada
const TAG = {
  esforcado: 'Estudo e trabalho', preguicoso: 'Muito sofá', bondoso: 'Boas ações', '-bondoso': 'Karma lá embaixo', malandro: 'Crimes e esquemas',
  encrenqueiro: 'Brigas e confusão', carismatico: 'Vida social agitada', timido: 'Isolamento', otimista: 'Anos felizes', ansioso: 'Perdas e sustos',
  '-ansioso': 'Terapia e calma', '-atleta': 'Sedentarismo', '-aventureiro': 'Vida pacata', '-encrenqueiro': 'Sossegou', '-malandro': 'Largou a malandragem', '-artista': 'A arte ficou na gaveta', atleta: 'Treinos', aventureiro: 'Viagens e loucuras', gastador: 'Gastança', economico: 'Poupança', artista: 'Arte'
};
// frase extra quando o traço oposto vai embora (só diário)
const LOSE_WHY = {
  preguicoso: () => 'O esforço venceu o sofá.', esforcado: () => 'O sofá venceu.', encrenqueiro: () => 'Fazer o bem acalmou seu pavio curto.',
  bondoso: () => 'O mundo (e suas escolhas) endureceram seu coração.', timido: () => 'Tanto rolê te destravou.',
  carismatico: () => `Muito tempo sozinh${B.o()} enferrujou seu charme.`, ansioso: () => 'A cabeça finalmente desacelerou.',
  otimista: () => 'A vida deu umas rasteiras e o copo agora parece meio vazio.', gastador: () => 'O cartão de crédito agradece.',
  economico: () => 'O cofrinho foi aberto e não fechou mais.',
  // perdas por "sossegar" (chave da pressão)
  '-atleta': () => 'A academia virou só uma lembrança (e um boleto).', '-aventureiro': () => 'Hoje a maior aventura é achar vaga no estacionamento.',
  '-encrenqueiro': () => 'Com o tempo, seu pavio ficou bem mais comprido.', '-malandro': () => 'A malandragem se aposentou antes de você.',
  '-artista': () => 'Os pincéis e o violão estão pegando poeira.'
};

// popup curto oferecendo a mudança (o jogador pode resistir)
const offerGain = (G, mv) => {
  const t = mv.t, why = TAG[mv.key] || 'A vida', s = st();
  return B.softPop({
    icon: icon(t), title: `Ficando ${GR.adj(t)}?`,
    text: `${(WHY[mv.key] || WHY[t] || (() => 'A vida está te mudando.'))()} ${B.freshPick('gr_oferta', [`Já teve gente comentando que você anda ${GR.adj(t)}.`, `De uns tempos pra cá, a palavra que usam para você é “${GR.adj(t)}”.`, `Se continuar nesse passo, você vai acabar ${GR.adj(t)}.`, `Duas pessoas, sem combinar, chamaram você de ${GR.adj(t)}.`])}`,
    choices: [
      { t: 'Abraçar a mudança', fx: () => { const r = GR.gain(t, why); if (!r) return 'No fim, você continuou do mesmo jeito.'; B.stat('hap', 2); return { t: '🧬 ' + r, c: tcls(t, true) }; } },
      { t: 'Nem pensar, eu sou assim', fx: () => { const nn = s.nn || (s.nn = {}); nn[mv.key] = [B.G.me.age, ((nn[mv.key] || [])[1] || 0) + 1]; s.p[mv.key] = T * 0.3; s.last = B.G.me.age; return B.freshPick('gr_naomudo', ['Você bateu o pé e continuou do seu jeito. Por enquanto.', 'Você pensou bem e decidiu continuar igual. O espelho pediu recontagem.', 'Você voltou a ser você no mesmo dia. A saída durou menos que o café.', `Você avisou a si mesm${B.o()} que não ia mudar. Você entendeu e não insistiu.`, 'Você segurou o seu jeito com as duas mãos. Ele tentou sair pela janela mais uma vez e sossegou.', 'Ficou tudo como estava. Mudar dava um trabalho danado, e era terça.']); } }
    ]
  });
};

B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(), age = G.me.age;
  const nw = snap(G), pv = s.snap;
  s.snap = nw;
  s.hs = G.me.hap >= 80 ? (s.hs || 0) + 1 : G.me.hap < 65 ? 0 : (s.hs || 0);
  if (age < 8 || !pv) return;
  const A = (G.yrLast && G.yrLast.age === age - 1) ? G.yrLast.acts : {};
  let m; try { m = metrics(G, A, pv, nw); } catch (e) { console.error('growth', e); return; }
  const tr = G.me.traits = G.me.traits || [];
  const cand = [];
  for (const key in m) {
    s.p[key] = Math.round(((s.p[key] || 0) * DECAY + m[key]) * 100) / 100;
    const mv = moveFor(key, tr);
    if (!mv) { s.p[key] = Math.min(s.p[key], T * 1.5); continue; } // já é assim: a pressão vira "apoio" ao traço
    if (s.p[key] < T) continue;
    if (mv.k === 'gain') {
      const nn = s.nn && s.nn[key]; if (nn && (nn[1] >= 2 || age - nn[0] < RELAPSE)) continue; // ouviu "nem pensar": não insiste
      if (lostAt(mv.t) >= 0 && age - lostAt(mv.t) < RELAPSE) continue; // perdeu há pouco: não volta tão cedo (sem vai e volta)
      if (tr.length >= MAX && !tr.includes(opp(mv.t))) { // lotado: o novo precisa ser bem mais forte que o mais fraco
        const w = weakest(mv.t);
        if (!w || s.p[key] < T * 1.4 || (s.p[w] || 0) > s.p[key] * 0.5) continue;
      }
    }
    cand.push({ mv, r: s.p[key] / T });
  }
  if (age < 10 || age - (s.last ?? -99) < COOLDOWN || !cand.length) return;
  if (!B.chance(ROLL)) return;
  cand.sort((a, b) => b.r - a.r);
  const mv = cand[0].mv;
  if (mv.k === 'lose') {
    const r = GR.lose(mv.t, TAG[mv.key] || 'A vida', { swap: mv.key !== '-bondoso' });
    if (r) B.log(`🧬 ${r} ${((mv.key[0] === '-' && LOSE_WHY[mv.key]) || LOSE_WHY[mv.t] || (() => ''))()}`.trim(), tcls(mv.t, false));
    s.p[mv.key] = 0;
    return;
  }
  if ((G.yr.pops || 0) >= 1 || !offerGain(G, mv)) { // já houve popup de sistema este ano (ou não coube): muda só no diário
    const r = GR.gain(mv.t, TAG[mv.key] || 'A vida');
    if (r) B.log(`🧬 ${(WHY[mv.key] || (() => ''))()} ${r}`.trim(), tcls(mv.t, true));
  }
  s.p[mv.key] = 0;
}, 93);

// ---------- ficha: 🧬 Sua personalidade ----------
const origin = t => {
  const a = gainAge(t);
  if (a >= 0) return `desde os ${B.anos(a)}`;
  return st().born.includes(t) ? 'de nascença' : 'adquirido pelo caminho';
};
const tendencies = () => {
  const G = B.G, s = st(), tr = G.me.traits || [], out = [];
  for (const key in s.p) {
    const mv = moveFor(key, tr);
    if (!mv || s.p[key] < T * 0.5) continue;
    out.push({ mv, v: Math.min(100, Math.round(s.p[key] / T * 100)) });
  }
  return out.sort((a, b) => b.v - a.v).slice(0, 2);
};
const jt = e => B.cap(e.k === '+' ? `virou ${GR.adj(e.t)}${e.o ? ` (deixou de ser ${GR.adj(e.o)})` : ''}` : `deixou de ser ${GR.adj(e.t)}`);
GR.view = () => {
  const G = B.G, s = st(), tr = G.me.traits || [];
  const items = [{ h: 'Traços atuais', r: `${tr.length} de ${MAX}` }];
  if (!tr.length) items.push({ empty: 'Nenhum traço marcante no momento. Uma página em branco!' });
  for (const t of tr) items.push({ icon: icon(t), t: GR.tname(t), s: `${(B.TRAITS[t] && B.TRAITS[t].d) || ''} · ${origin(t)}` });
  const tend = tendencies();
  if (tend.length) {
    items.push({ h: 'Em formação' });
    for (const x of tend) items.push({ icon: icon(x.mv.t), t: x.mv.k === 'gain' ? `Ficando ${GR.adj(x.mv.t)}` : `Deixando de ser ${GR.adj(x.mv.t)}`, s: TAG[x.mv.key] || '', meter: { v: x.v, c: '#8e5cf0' } });
  }
  items.push({ h: 'Jornada' });
  if (!s.j.length) items.push({ empty: `Você continua ${B.g('o mesmo', 'a mesma')} de sempre. Por enquanto.` });
  else for (const e of s.j.slice().reverse()) items.push({ icon: icon(e.t), t: jt(e), s: `Aos ${B.anos(e.a)}${e.w ? ' · ' + e.w : ''}` });
  items.push({ note: 'Sua personalidade muda devagar, conforme o que você faz da vida: estudar, treinar, viajar, ajudar, aprontar... No máximo 3 traços ao mesmo tempo.' });
  return { title: 'Sua personalidade', items };
};
B.addMenu('me', {
  id: 'gr_ficha', order: 20, prison: true, min: 6,
  item: G => {
    const tr = G.me.traits || [], n = st().j.length;
    const line = tr.length ? tr.map(t => icon(t) + ' ' + GR.tname(t)).join(' · ') : 'Sem traços marcantes';
    return { icon: '🧬', t: 'Sua personalidade', s: line + (n ? ` · ${n === 1 ? '1 mudança' : n + ' mudanças'}` : ''), go: true, fn: () => B.ui.push(GR.view) };
  }
});

// ---------- eventos de virada de chave ----------
const sp = r => r ? ' ' + r : '';
const okc = (t, c = 'good') => ({ t, c });

B.ev({
  id: 'gr_lista', min: 45, max: 52, p: 0.05, cond: G => !B.trait('aventureiro') && !G.prison,
  icon: '📜', dx: 'Coisas para fazer antes dos 30', title: 'A lista dos 15 anos',
  text: 'A crise de meia-idade chegou com papelada: arrumando o armário, você achou a lista "Coisas para fazer antes dos 30" que escreveu aos 15 anos. Nenhum item riscado.',
  choices: [
    { t: () => `Cumprir a lista inteira agora (${B.fmt(B.price(6000))})`, sub: 'Paraquedas, mochilão, tatuagem...', fx: () => {
      if (!B.pay(B.price(6000))) return { t: 'Você queria cumprir a lista, mas o saldo cumpriu primeiro o item "ficar sem dinheiro".', c: 'bad' };
      B.stat('hap', 12); B.incFlag('trips');
      return okc(`Você pulou de paraquedas, fez um mochilão e tatuou "carpe diem" (com erro de grafia).${sp(GR.gain('aventureiro', 'Crise de meia-idade'))}`);
    } },
    { t: 'Escrever uma lista nova, mais realista', fx: () => { B.stat('hap', 5); return '"1. Dormir 8 horas. 2. Achar o controle remoto." Você já riscou o item 2.'; } },
    { t: 'Jogar a lista fora', fx: () => { B.stat('hap', -3); return { t: 'A lista foi para o lixo. Seu eu de 15 anos está decepcionado.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'gr_terapia', min: 16, max: 80, p: 0.05, cond: G => B.trait('ansioso') && !G.prison,
  icon: '🛋️', title: 'Terapia, enfim',
  text: 'Depois de anos roendo unha e repassando conversas antigas antes de dormir, você marcou terapia. Na primeira sessão, falou 50 minutos sem respirar.',
  choices: [
    { t: () => `Levar a sério (${B.fmt(B.price(3000))} no ano)`, cond: () => B.cash() >= B.price(3000), fx: () => {
      B.pay(B.price(3000)); B.stat('hap', 6);
      if (B.chance(0.75)) { B.cure('ansiedade'); B.stat('hap', 4); return okc(`Meses de sessões depois, você aprendeu a respirar antes de surtar.${sp(GR.lose('ansioso', 'Terapia'))}`); }
      return 'A terapia ajudou, mas a ansiedade é teimosa. Um passo de cada vez.';
    } },
    { t: 'Procurar atendimento gratuito', sub: 'A fila é longa', cond: G => !(G.royal && B.sys.royal && B.sys.royal.active(G)), fx: () => {
      B.stat('hap', 3);
      if (B.chance(0.5)) { B.cure('ansiedade'); return okc(`A fila demorou, mas o psicólogo do posto era ótimo.${sp(GR.lose('ansioso', 'Terapia'))}`); }
      return 'A fila andou devagar e você desistiu no meio. Mas pelo menos deu o primeiro passo.';
    } },
    { t: 'Achar que é frescura', fx: () => { B.stat('hap', -3); return { t: 'Você desistiu e voltou a conversar com o teto sobre o mesmo assunto.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'gr_por_um_triz', min: 16, max: 85, p: 0.02, cond: G => !G.prison,
  icon: '🚚', dx: 'O caminhão que quase pegou você', title: 'Por um triz',
  text: () => `Um caminhão desgovernado passou a um palmo de você na faixa de pedestres. Você ficou dez minutos parad${B.o()} na calçada, ouvindo o próprio coração.`,
  choices: [
    { t: 'Passar a andar na linha', fx: () => {
      const r = B.trait('encrenqueiro') ? GR.lose('encrenqueiro', 'Quase-acidente') : B.trait('aventureiro') ? GR.lose('aventureiro', 'Quase-acidente', { swap: false }) : '';
      if (!r) { B.stat('karma', 2); B.stat('hea', 2); }
      return okc(`Você passou a olhar para os dois lados até em rua sem saída e a pensar duas antes de arrumar confusão.${sp(r)}`);
    } },
    { t: 'Viver como se não houvesse amanhã', fx: () => { B.stat('hap', 6); return okc(`A vida é curta e você acabou de provar isso. Hora de aproveitar!${sp(GR.gain('aventureiro', 'Quase-acidente'))}`); } },
    { t: 'Nunca mais sair de casa', fx: () => { B.stat('hap', -4); return { t: `Você passou a pedir tudo por aplicativo e a desconfiar de qualquer caminhão.${sp(GR.gain('ansioso', 'Quase-acidente'))}`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'gr_mentor', min: 11, max: 24, p: 0.04, cond: G => !B.trait('esforcado') && !G.prison && (B.inSchool() || !!G.job),
  setup: G => ({ esc: B.inSchool(), who: B.inSchool() ? B.pick(['Um professor', 'Uma professora']) : B.pick(['Um colega mais experiente', 'Uma colega mais experiente']) }),
  icon: '🌱', dx: (G, c) => (c.esc ? 'Uma conversa depois da aula' : 'Uma conversa no fim do expediente'), title: 'Alguém acreditou em você',
  text: (G, c) => `${c.who} te chamou ${c.esc ? 'depois da aula' : 'no fim do expediente'}: "Você tem potencial. E eu vou te cobrar por isso." Você anotou a data.`,
  choices: [
    { t: 'Aceitar o desafio', fx: (G, c) => {
      B.stat('int', 3);
      if (c.esc && B.inSchool()) G.edu.grade = B.clamp(G.edu.grade + 5);
      else if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + 5);
      return okc(`Você começou a entregar tudo no prazo (e até antes).${sp(GR.gain('esforcado', 'Um mentor acreditou'))}`);
    } },
    { t: 'Dizer "vou pensar"', fx: () => { B.stat('hap', 1); return 'Você ficou de pensar. Continua no "vou ver".'; } }
  ]
});

B.ev({
  id: 'gr_palco', min: 10, max: 35, p: 0.05, cond: G => B.trait('timido') && !G.prison,
  icon: '🎤', title: () => `Empurrad${B.o()} pro palco`,
  text: G => G.me.age < 18 ? 'Na apresentação da escola, quem ia falar faltou. A professora olhou direto pra você.' : 'No aniversário de um amigo, o karaokê chamou seu nome. Alguém te inscreveu escondido. Todo mundo está olhando.',
  choices: [
    { t: 'Encarar o palco', fx: () => {
      if (B.chance(0.6)) { B.stat('hap', 8); const r = B.chance(0.5) ? GR.gain('carismatico', 'Venceu o medo do palco') : GR.lose('timido', 'Venceu o medo do palco'); return okc(`Você travou nos primeiros segundos... e depois arrasou. Aplausos de pé!${sp(r)}`); }
      B.stat('hap', -4); return { t: `Você esqueceu tudo, ficou vermelh${B.o()} e saiu do palco de costas. Aplaudiram, achando que fazia parte.`, c: 'bad' };
    } },
    { t: 'Fingir dor de barriga', fx: () => `Você passou a apresentação trancad${B.o()} no banheiro. Seguro, mas meio triste.` }
  ]
});

B.ev({
  id: 'gr_fatura', min: 20, max: 75, p: 0.03, cond: G => !G.prison && B.comum(G),
  setup: () => ({ n: B.rand(9, 23) }),
  icon: '🧾', title: 'A fatura do cartão',
  text: (G, c) => `Você finalmente abriu a fatura do cartão: ${c.n} assinaturas que você não lembra de ter feito, incluindo um aplicativo de horóscopo para pets.`,
  choices: [
    { t: () => `Cortar tudo e virar ${GR.adj('economico')}`, fx: () => { const v = B.price(B.rand(800, 2500)); B.money(v); return okc(`Você cancelou tudo, renegociou o celular, passou a levar marmita e economizou ${B.fmt(v)}.${sp(GR.gain('economico', 'A fatura do cartão'))}`); } },
    { t: 'Assinar mais uma (a vida é curta)', fx: () => { B.stat('hap', 3); return { t: `Você assinou um clube de meias do mês. A felicidade dura 30 dias, renováveis.${sp(GR.gain('gastador', 'A fatura do cartão'))}`, c: '' }; } },
    { t: 'Fechar o aplicativo do banco', fx: () => 'O que os olhos não veem, a fatura cobra. Isso é problema para o seu eu do futuro.' }
  ]
});

B.ev({
  id: 'gr_ninguem_parava', min: 12, max: 85, p: 0.04, cond: G => !G.prison,
  icon: '🌧️', dx: 'As compras no temporal', title: 'Ninguém parava',
  text: 'Debaixo de um temporal, uma senhora tentava juntar as compras que rolaram pela calçada. Dezenas de pessoas passavam direto.',
  choices: [
    { t: 'Parar e ajudar', fx: G => {
      B.stat('karma', 5); B.stat('hap', 4);
      const r = G.karma >= 60 && B.chance(0.7) ? GR.gain('bondoso', 'Ajudou quem precisava') : '';
      return okc(`Você ficou encharcad${B.o()}, mas recolheu tudo. Ela te deu um abraço e uma bala de goma.${sp(r)}`);
    } },
    { t: 'Seguir em frente', fx: () => { B.stat('karma', -3); return { t: 'Você seguiu, mas a cena ficou na sua cabeça até a hora de dormir.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'gr_maratona', min: 18, max: 60, p: 0.04, cond: G => !B.trait('atleta') && !G.prison,
  setup: () => ({ f: B.pick(B.friends()) || null }),
  icon: '🏃', title: 'Desafio da meia maratona',
  text: (G, c) => `${c.f ? B.first(c.f) : 'Um colega'} te desafiou a correr uma meia maratona daqui a seis meses. Você não corre nem atrás do ônibus.`,
  choices: [
    { t: 'Treinar de verdade', fx: G => {
      if (G.me.hea >= 55 && B.chance(0.7)) { B.stat('hea', 5); G.fit = Math.min(14, (G.fit || 0) + 5); return okc(`Seis meses de treino depois, você cruzou a linha de chegada mancando, junto com um senhor fantasiado de banana. Medalha no peito!${sp(GR.gain('atleta', 'Meia maratona'))}`); }
      B.stat('hea', -3); B.stat('hap', -2); return { t: 'Você treinou duas semanas e torceu o tornozelo descendo do meio-fio.', c: 'bad' };
    } },
    { t: () => `Correr fantasiad${B.o()} de banana`, fx: () => { B.stat('hap', 6); return okc('Você completou 5 km e virou o meme oficial da prova.'); } },
    { t: 'Torcer de longe com um pastel', fx: () => { B.stat('hap', 2); return 'Você torceu da barraca de pastel. Também é esporte.'; } }
  ]
});

B.ev({
  id: 'gr_fila', min: 16, max: 80, p: 0.04, cond: G => !G.prison,
  icon: '🥖', dx: 'Furaram a fila', title: 'Furaram a fila',
  text: 'Na fila do pão, alguém passou na sua frente com a maior cara de pau, bem na hora do pão quentinho.',
  choices: [
    { t: 'Tirar satisfação', fx: () => {
      if (B.chance(0.5)) { B.stat('hap', 4); return okc('Você reclamou alto e a padaria te apoiou. O fura-fila voltou pro fim, envergonhado.'); }
      B.stat('hea', -2); B.stat('karma', -2);
      const r = B.chance(0.5) ? GR.gain('encrenqueiro', 'Briga na padaria') : '';
      return { t: `A discussão virou bate-boca, que virou empurra-empurra. Você saiu sem pão e com fama.${sp(r)}`, c: 'bad' };
    } },
    { t: 'Respirar fundo e deixar pra lá', fx: () => {
      B.stat('hap', 1);
      const r = B.trait('encrenqueiro') && B.chance(0.6) ? GR.lose('encrenqueiro', 'Aprendeu a contar até dez') : '';
      return { t: `Você contou até dez. Até vinte. No vinte e um, o pão acabou.${sp(r)}`, c: r ? 'good' : '' };
    } }
  ]
});

B.ev({
  id: 'gr_recomeco', min: 20, max: 85, p: 0.05, cond: G => G.me.hap < 45 && !B.trait('otimista') && !G.prison,
  icon: '🌅', dx: 'O dia em que melhorou', title: 'Um dia, do nada',
  text: 'Depois de uma fase difícil, você acordou cedo, abriu a janela e o sol bateu bem no seu rosto. Pela primeira vez em muito tempo, deu vontade de sorrir.',
  choices: [
    { t: 'Decidir que o pior já passou', fx: () => { B.stat('hap', 10); return okc(`Você fez café, ligou para quem gosta e saiu para caminhar. A vida ainda pesa, mas agora você olha para o lado bom.${sp(GR.gain('otimista', 'Recomeço'))}`); } },
    { t: 'Fechar a cortina', fx: () => { B.stat('hap', -2); return 'Você fechou a cortina e voltou pra cama. Fica pra outro dia.'; } }
  ]
});

B.ev({
  id: 'gr_apagao', min: 14, max: 70, p: 0.04, cond: G => !B.trait('carismatico') && !G.prison,
  icon: '🔦', title: 'O grande apagão',
  text: 'Um apagão deixou o bairro no escuro por dois dias: geladeira descongelando, celular morrendo e vizinhos perdidos no corredor.',
  choices: [
    { t: 'Organizar a vizinhança', fx: () => {
      if (B.chance(B.trait('timido') ? 0.45 : 0.7)) { B.stat('hap', 6); B.stat('karma', 2); return okc(`Você juntou todo mundo, fez um churrasco com a carne que ia estragar e virou ${B.sys.home && B.sys.home.predio && B.sys.home.predio(B.G) ? B.g('o síndico honorário', 'a síndica honorária') : B.g('o xerife honorário da rua', 'a xerife honorária da rua')}.${sp(GR.gain('carismatico', 'Liderou no apagão'))}`); }
      B.stat('hap', 1); return 'Você tentou organizar, mas falou para as paredes: estavam todos procurando sinal no telhado.';
    } },
    { t: 'Ficar no quarto com uma lanterna', fx: () => { B.stat('int', 1); return 'Você leu um livro à luz de lanterna, do prólogo ao preço. Nada mal, na verdade.'; } }
  ]
});

B.ev({
  id: 'gr_esquema', min: 18, max: 60, p: 0.03, cond: G => !B.trait('malandro') && !G.prison,
  icon: '🎟️', title: 'Um esquema "sem risco"',
  text: 'Um conhecido te chamou para revender ingressos de show com "um pequeno ágio". Só precisa de lábia e zero vergonha na cara.',
  choices: [
    { t: 'Entrar no esquema', fx: () => {
      B.stat('karma', -4);
      if (B.chance(0.2)) { B.stat('hap', -4); return { t: 'O primeiro comprador era fiscal do evento. Você devolveu tudo e ainda levou um sermão.', c: 'bad' }; }
      const v = B.price(B.rand(1500, 5000)); B.money(v);
      return { t: `Você vendeu tudo em duas horas e lucrou ${B.fmt(v)}. Descobriu um talento perigoso.${sp(GR.gain('malandro', 'Revenda de ingressos'))}`, c: '' };
    } },
    { t: 'Recusar', fx: () => { B.stat('karma', 2); return 'Você recusou. Seu conhecido te chamou de careta. Sua consciência agradece.'; } }
  ]
});

})();
