/* BoboLife — Amizades que duram: a turma de uma vida (prefixo am_, estado G.am).
   Entre os 15 e os 25 anos, 3 a 5 amigos viram "a turma": grupo com nome no ZapZap, piada interna, rituais de todo ano
   (churrasco, amigo secreto, viagem, aniversários, o grupo que some e volta), marcos de décadas (padrinhos, mudanças,
   a briga que racha a turma, o primeiro bebê, a doença, os reencontros de 10, 20 e 30 anos) e a velhice, quando a turma
   vai diminuindo. Quase tudo vai para o diário; são só dois popups na vida, com pelo menos 5 anos entre eles.
   Tela "Minha turma de amigos" em Pessoas e três ações no perfil de quem é da turma. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const AM = B.sys.amizades = {};
const UI = () => B.ui;

// ======================================================================
// UTILIDADES
// ======================================================================
const P$ = x => B.price(x);
const R$ = v => B.fmt(v);
const F = p => B.first(p);
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const dele = p => B.gp(p, 'dele', 'dela');
const oP = p => B.gp(p, 'o', 'a');
const de = p => B.gp(p, 'do', 'da') + ' ' + F(p);
const pro = p => B.gp(p, 'pro', 'pra') + ' ' + F(p);
const esc = s => B.esc(s);
const lista = a => (a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const nomes = arr => lista(arr.map(F));
const one = a => (a && a.length ? B.pick(a) : null);
const livre = G => !!G && !!G.me && !G.dead && !G.prison && !B.away();
// grupo "você + arr": feminino só quando todo mundo (você incluíd@) é mulher
const femG = arr => !!B.G && B.G.me.g === 'f' && arr.length > 0 && arr.every(p => p && p.g === 'f');
// grupo só de NPCs (sem você)
const fem3 = arr => arr.length > 0 && arr.every(p => p && p.g === 'f');
const NUMS = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito'];
// anos de turma por extenso (o reencontro pode sair até 3 anos depois da data redonda: o texto usa a conta real)
const UNI = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
const DEZ1 = ['dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZN = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta'];
const ext = n => (n < 10 ? UNI[n] || String(n) : n < 20 ? DEZ1[n - 10] : n < 80 ? DEZN[Math.floor(n / 10)] + (n % 10 ? ' e ' + UNI[n % 10] : '') : String(n));
const Ext = n => B.cap(ext(n));
const vcs = arr => { const n = arr.length + 1; if (n === 2) return B.gpar(arr[0], 'vocês dois', 'vocês duas'); if (n <= 4) return 'vocês ' + NUMS[n]; return femG(arr) ? 'vocês todas' : 'vocês todos'; };
const Vcs = arr => B.cap(vcs(arr));
const jts = arr => (femG(arr) ? 'juntas' : 'juntos');
const amigosW = arr => (fem3(arr) ? 'amigas' : 'amigos');
const vieram = arr => (arr.length === 1 ? 'veio' : 'vieram');

// ======================================================================
// ESTADO — G.am (criado sob demanda; saves antigos não têm)
//   ids: membros (só ids) · nm: nome do grupo · pj: [piada, id do membro da piada, ano] · y0/a0: ano e sua idade na formação
//   ori: de onde veio a turma · cid/ct: cidade e país da turma · mk: marcos [ano, código, id, id2]
//   lg: { id: [lugar, 1 se fora do país, ano] } quem mora longe · cas: { id: ano } quem casou · bb: ids com filho (1º = primeiro da turma)
//   sm: { id: ano em que sumiu } · mo: ids já vistos mortos · dd: mortes que já tiveram despedida · lu: { id: linhas de saudade }
//   pad: padrinhos convidados · padP: id do par desse casamento · wd: { idDoPar: ano } casamentos seus já contados
//   br: { a, b, y } briga em aberto · n: contadores dos rituais · u: frases já usadas · ly: ano da última linha · pop: ano do último popup
// ======================================================================
const st = (G = B.G) => {
  if (!G) return { ids: [], mk: [], u: {}, lg: {}, cas: {}, sm: {}, lu: {}, n: {}, wd: {}, bb: [], mo: [], dd: [], pad: [] };
  let s = G.am;
  if (!s || typeof s !== 'object') s = G.am = { v: 1 };
  for (const k of ['ids', 'mk', 'bb', 'mo', 'dd', 'pad']) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of ['u', 'lg', 'cas', 'sm', 'lu', 'n', 'wd']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  return s;
};
const temTurma = (G = B.G) => !!(G && G.am && G.am.nm);
const nm = () => st().nm || 'a turma';
const NM = () => `“${nm()}”`;
const mk = (code, a, b, y) => { const s = st(), G = B.G; s.mk.push([y || G.year, code].concat(a ? [a] : [], b ? [b] : [])); if (s.mk.length > 40) s.mk.splice(0, s.mk.length - 40); };
const cnt = k => { const s = st(); s.n[k] = (s.n[k] | 0) + 1; };

// variações: lista de funções (c) => texto|null; sorteia uma ainda não usada nesta vida (guarda só os índices)
const vary = (key, arr, c) => {
  const s = st(), u = Array.isArray(s.u[key]) ? s.u[key] : (s.u[key] = []);
  const ok = [];
  arr.forEach((f, i) => { let t = null; try { t = typeof f === 'function' ? f(c) : f; } catch (e) { console.error('am texto', key, e); t = null; } if (t && typeof t === 'string') ok.push([i, t]); });
  if (!ok.length) return null;
  let fr = ok.filter(x => !u.includes(x[0]));
  if (!fr.length) { s.u[key] = u.filter(i => !ok.some(x => x[0] === i)); fr = ok; }
  const v = B.fresco ? B.fresco('am_' + key, fr.map(x => x[0])) : null, [i, t] = fr.find(x => x[0] === v) || B.pick(fr);
  s.u[key].push(i);
  return t;
};

// ======================================================================
// MEMBROS
// ======================================================================
const AMIG = ['amigo', 'melhoramigo'];
const PAR = ['namorado', 'noivo', 'conjuge'];
const SUMIU = ['conhecido', 'colega'];
const membros = () => st().ids.map(id => B.npc(id)).filter(Boolean);
const isMembro = p => !!p && !!B.G && !!B.G.am && Array.isArray(B.G.am.ids) && B.G.am.ids.includes(p.id);
// amigos da turma (o par fica de fora)
const amigos = () => membros().filter(p => p.alive && AMIG.includes(p.rel));
const naTurma = () => membros().filter(p => p.alive && (AMIG.includes(p.rel) || PAR.includes(p.rel)));
const sumidos = () => membros().filter(p => p.alive && SUMIU.includes(p.rel));
const mortos = () => membros().filter(p => !p.alive);
const longe = p => !!(p && st().lg[p.id]);
const perto = () => amigos().filter(p => !longe(p));
// preposições com lugar: países com artigo (o Canadá, a Irlanda) e cidades com artigo (o Rio de Janeiro, o Recife)
const ART = { 'Canadá': 'o', 'Japão': 'o', 'Chile': 'o', 'Uruguai': 'o', 'México': 'o', 'Irlanda': 'a', 'Austrália': 'a', 'Alemanha': 'a', 'Itália': 'a', 'Argentina': 'a', 'Espanha': 'a', 'França': 'a', 'Inglaterra': 'a', 'Rio de Janeiro': 'o', 'Recife': 'o', 'Porto': 'o', 'Cairo': 'o' };
const lugarX = p => { const x = st().lg[p.id]; return x ? x[0] : null; };
const praLugar = p => { const l = lugarX(p); if (!l) return 'pra longe'; return (ART[l] === 'o' ? 'pro ' : 'pra ') + l; };
const emLugar = p => { const l = lugarX(p); if (!l) return 'longe'; return (ART[l] === 'o' ? 'no ' : ART[l] === 'a' ? 'na ' : 'em ') + l; };
const deLugar = p => { const l = lugarX(p); if (!l) return 'longe'; return (ART[l] === 'o' ? 'do ' : ART[l] === 'a' ? 'da ' : 'de ') + l; };
const deL = l => (ART[l] === 'o' ? 'do ' : ART[l] === 'a' ? 'da ' : 'de ') + l;
// você mora longe da turma (outra cidade ou outro país)
const euLonge = (G = B.G) => { const s = G.am; return !!(s && s.cid && (G.country !== s.ct || G.city !== s.cid)); };
const euFora = (G = B.G) => { const s = G.am; return !!(s && s.ct && G.country !== s.ct); };
const real = (G = B.G) => !!G.royal;
const casados = () => amigos().filter(p => st().cas[p.id] != null);

// nome livre para membro novo: ninguém vivo, nem família (viva ou falecida), nem amigo que já partiu
const nomeLivre = g => {
  const G = B.G, used = B.takenNames ? B.takenNames() : new Set();
  used.add(G.me.first);
  for (const p of G.npcs) if (p && p.first && p.rel !== 'pet' && (p.alive || AMIG.includes(p.rel) || isMembro(p))) used.add(p.first);
  let n = null;
  for (let i = 0; i < 16; i++) { n = B.firstName(g, G.country); if (!used.has(n)) return n; }
  return n;
};
const novoMembro = (G, teen) => {
  const g = B.chance(0.5) ? 'm' : 'f', a = G.me.age;
  const age = teen ? B.clamp(a + B.rand(-1, 1), 13, 19) : B.clamp(a + B.rand(-2, 3), 16, 99);
  return B.newNpc({ rel: 'amigo', g, first: nomeLivre(g), age, bond: B.rand(56, 70) });
};

// ======================================================================
// NOME DO GRUPO E PIADA INTERNA
// ======================================================================
const NOMES = [
  ['Os de Sempre', 'As de Sempre'], ['Bonde do Rolê', 'Bonde do Rolê'], ['Família Escolhida', 'Família Escolhida'],
  ['Os Inimigos do Fim', 'As Inimigas do Fim'], ['Comitê do Churrasco', 'Comitê do Churrasco'], ['Liga dos Atrasados', 'Liga das Atrasadas'],
  ['Os Sem Juízo', 'As Sem Juízo'], ['Clube do Pastel', 'Clube do Pastel'], ['Conselho dos Desocupados', 'Conselho das Desocupadas'],
  ['Patrulha da Pizza', 'Patrulha da Pizza'], ['Só os Brabos', 'Só as Brabas'], ['Fundão Eterno', 'Fundão Eterno']
];
let evita = ''; // nome da turma de quem partiu: a do herdeiro não pode ser a mesma
const NOMES_REAL = [['Herdeiros do Recreio', 'Herdeiras do Recreio'], ['Os Plebeus de Coração', 'As Plebeias de Coração'], ['Távola Redonda do Zap', 'Távola Redonda do Zap']];
// p: precisa de um membro · ad: só se a turma nasceu adulta · tn: só adolescente · rl: só realeza · nr: nunca na realeza
const PIADA = [
  { t: () => 'o "só mais uma" que virou café da manhã', ad: 1, nr: 1 },
  { t: () => 'o "só mais uma partida" que virou café da manhã', tn: 1 },
  { t: c => `a vez em que ${F(c.p)} chamou o garçom de "mãe"`, p: 1, nr: 1 },
  { t: c => `o miojo que ${F(c.p)} conseguiu queimar no micro-ondas`, p: 1 },
  { t: () => 'a viagem pra praia em que choveu os cinco dias', nr: 1 },
  { t: c => `o "confia" que ${F(c.p)} fala antes de toda furada`, p: 1 },
  { t: c => `a pizza de abacaxi de ${c.y}` },
  { t: c => `o dia em que ${F(c.p)} entrou no carro errado e puxou papo com o motorista`, p: 1, nr: 1 },
  { t: () => 'o grito de "ACABOU O GELO" em qualquer crise' },
  { t: c => `${F(c.p)} jurando que sabe cantar e o karaokê discordando`, p: 1 },
  { t: () => 'o bolo de aniversário que caiu de cara no chão e foi comido mesmo assim' },
  { t: c => `a vez em que ${F(c.p)} fez reverência pro mordomo achando que era o rei`, p: 1, rl: 1 },
  { t: () => 'o chá das cinco que virou guerra de bolinho de chuva no salão nobre', rl: 1 }
];
// procura o membro da piada (também numa vida anterior, para o legado)
const piadaDe = (s, look) => {
  if (s && s.pjx) return s.pjx; // piada que aconteceu de verdade (adolescencia.js)
  const pj = s && Array.isArray(s.pj) ? s.pj : null; const d = pj && PIADA[pj[0]];
  if (!d) return 'aquela história que ninguém de fora entende';
  const p = d.p ? look(pj[1]) : null;
  if (d.p && !p) return 'aquela história que ninguém de fora entende';
  try { return d.t({ p, y: pj[2] }); } catch (e) { return 'aquela história que ninguém de fora entende'; }
};
const piada = () => piadaDe(st(), id => B.npc(id));
const escolhePiada = (G, ps, teen) => {
  const roy = real(G);
  const ok = PIADA.map((d, i) => [d, i]).filter(([d]) => (!d.ad || !teen) && (!d.tn || teen) && (!d.rl || roy) && (!d.nr || !roy));
  const [d, i] = B.pick(ok);
  const p = d.p ? B.pick(ps) : null;
  return [i, p ? p.id : 0, G.year];
};

// ZapZap: o grupo dos amigos ganha o nome da turma (e não volta a mudar sozinho aos 18)
const zapNome = (G, nome, quem) => {
  try {
    const c = G.zap && G.zap.c && G.zap.c.ami; if (!c || c.left || c.nm === nome) return;
    c.nm = nome; c.teen = false; c.ic = '🫂';
    if (Array.isArray(c.msgs)) { c.msgs.push({ k: 'y', t: `${quem ? F(quem) : 'Você'} mudou o nome do grupo para “${nome}”`, y: G.year }); c.t = (G.zap.tk = (G.zap.tk || 0) + 1); }
  } catch (e) { console.error('am zap', e); }
};

// ======================================================================
// FORMAÇÃO DA TURMA (15–25 anos; mais tarde só se houver amigo de verdade)
// ======================================================================
const ORI = { escola: 'do colégio', facul: 'da faculdade', trampo: 'do trabalho', bairro: 'do bairro', real: 'do colégio real', legado: 'de longa data' };
const candidatos = G => {
  const a = G.me.age, teen = a < 18;
  return B.friends().filter(p => p.alive && !p.away && !p.snTurma && !p.mudou && p.age >= 13 && (teen ? (p.age <= 19 && Math.abs(p.age - a) <= 3) : (p.age >= a - 7 && p.age <= a + 9)));
};
const formar = (G, modo) => {
  const s = st(G), a = G.me.age, teen = a < 18;
  const trio = G.es && Array.isArray(G.es.trio) ? G.es.trio.concat(Array.isArray(G.es.ex) ? G.es.ex : []) : [];
  const L = modo === 'legado' ? [] : candidatos(G).sort((x, y) => ((trio.includes(y.id) ? 30 : 0) + (y.rel === 'melhoramigo' ? 20 : 0) + (y.bond || 0)) - ((trio.includes(x.id) ? 30 : 0) + (x.rel === 'melhoramigo' ? 20 : 0) + (x.bond || 0)));
  // ninguém com o mesmo primeiro nome na turma (nem o seu): "Lily e Lily" não dá pra contar história
  const ps = [], usados = new Set([G.me.first]), quer = B.rand(3, 5);
  for (const p of L) { if (ps.length >= quer) break; if (usados.has(p.first)) continue; ps.push(p); usados.add(p.first); }
  const novos = [];
  while (ps.length < 3) { const p = novoMembro(G, teen); ps.push(p); novos.push(p); }
  for (const p of ps) B.bond(p, B.rand(3, 6));
  s.ids = ps.map(p => p.id);
  s.y0 = modo === 'legado' ? G.year - B.clamp(a - 18, 1, 25) : G.year; s.a0 = a - (G.year - s.y0);
  s.cid = G.city; s.ct = G.country;
  s.ori = real(G) ? 'real' : modo === 'legado' ? 'legado' : ps.some(p => trio.includes(p.id)) ? 'escola' : (G.edu && (G.edu.stage === 'facul' || ((G.edu.level || 0) >= 4 && a <= 27))) ? 'facul' : G.job ? 'trampo' : 'bairro';
  const fem = femG(ps), lst = (real(G) ? NOMES_REAL : NOMES).filter(x => !evita || !x.includes(evita));
  s.nm = B.pick(lst)[fem ? 1 : 0];
  s.pj = escolhePiada(G, ps, teen);
  mk('f', 0, 0, s.y0);
  zapNome(G, s.nm, ps[0]);
  return { ps, novos };
};
const textoFormacao = (G, ps, novos) => {
  const s = st(G), c = { ps, a: ps[0], novos, G };
  const dica = ' (Pessoas → Minha turma de amigos)';
  if (real(G)) return vary('form', [
    () => `No colégio real, você, ${nomes(ps)} viraram uma turma: “${s.nm}”. Os seguranças do palácio já sabem o nome de todo mundo. A piada interna nasceu na primeira semana: ${piada()}.`,
    () => `${F(c.a)} criou o grupo “${s.nm}” com você e mais ${ps.length - 1} do colégio real. O mordomo foi adicionado por engano e saiu em silêncio. Piada interna: ${piada()}.`
  ], c) + dica;
  if (s.a0 >= 26) return vary('form', [
    () => `Aos ${s.a0} anos, quando você achava que amizade nova era coisa de escola, ganhou uma turma: ${nomes(ps)}, ${ORI[s.ori]}. O grupo se chama “${s.nm}” e já tem piada interna: ${piada()}.`,
    () => `Sem ninguém combinar, você, ${nomes(ps)} viraram uma turma ${ORI[s.ori]}. O grupo no ZapZap ganhou nome, “${s.nm}”, e a primeira piada interna: ${piada()}.`
  ], c) + dica;
  return vary('form', [
    () => `Foi acontecendo, e um dia você, ${nomes(ps)} eram uma turma. Nasceu o grupo “${s.nm}” no ZapZap, com direito a uma piada interna que não tem tradução: ${piada()}.`,
    () => `${F(c.a)} criou o grupo “${s.nm}”, adicionou você, ${nomes(ps.slice(1))} e mandou: "agora é oficial". A primeira piada interna nasceu no mesmo dia: ${piada()}.`,
    c2 => s.ori === 'escola' && `Do recreio pro resto da vida: você, ${nomes(ps)} viraram uma turma de verdade. O grupo “${s.nm}” já tem regra (proibido áudio de mais de um minuto, desrespeitada no mesmo dia) e piada interna: ${piada()}.`,
    c2 => novos.length && novos.length < ps.length && `${F(ps.find(p => !novos.includes(p)))} apresentou ${nomes(novos)} pra você, e em poucos meses vocês eram uma turma só: “${s.nm}”. A piada interna veio de brinde: ${piada()}.`
  ], c) + dica;
};
const tentarFormar = (G, s) => {
  if (!livre(G)) return;
  const a = G.me.age;
  if (a < 15 || a > 40) return;
  const L = candidatos(G);
  let p;
  // realeza: os amigos vêm do colégio real, mesmo sem amigo antes
  if (real(G) && a <= 25) p = a <= 17 ? 0.18 : 0.3;
  else if (a <= 17) p = L.length ? 0.2 : 0;
  else if (a <= 22) p = L.length ? 0.3 : 0;
  else if (a <= 25) p = L.length ? 0.5 : 0.05;
  // turma tardia: do trabalho, do bairro
  else p = L.length ? 0.15 : 0.03;
  if (!B.chance(p)) return;
  const { ps, novos } = formar(G);
  s.ly = G.year;
  B.log(textoFormacao(G, ps, novos), 'good');
  B.memory(`Nasceu a turma “${s.nm}”`, '🫂');
};

// ======================================================================
// CICLO DO ANO: formação, quem sumiu, quem partiu, padrinhos e casamentos
// ======================================================================
const sync = (G, s) => {
  for (const p of membros()) {
    if (!p.alive) {
      if (!s.mo.includes(p.id)) { s.mo.push(p.id); mk('mor', p.id, 0, typeof p.deathYear === 'number' ? p.deathYear : G.year); }
      // passou da hora: sem despedida atrasada
      if (!s.dd.includes(p.id) && typeof p.deathYear === 'number' && G.year - p.deathYear > 2) s.dd.push(p.id);
      continue;
    }
    if (SUMIU.includes(p.rel)) { if (s.sm[p.id] == null) s.sm[p.id] = G.year; }
    else if (s.sm[p.id] != null && AMIG.includes(p.rel)) delete s.sm[p.id];
  }
  // convite de padrinho só vale para o noivado atual
  const nv = B.npcs('noivo')[0];
  if (s.pad.length && (!nv || nv.id !== s.padP)) { s.pad = []; s.padP = null; }
  // quem saiu da turma (virou inimigo, ex...) não segue convidado
  s.pad = s.pad.filter(id => { const p = B.npc(id); return p && p.alive && AMIG.includes(p.rel); });
};
// casamentos por outros caminhos (na prisão, casamento real arranjado): uma linha da turma
const outrosCasamentos = (G, s) => {
  const sp = B.spouse();
  if (!sp || s.wd[sp.id] != null || typeof sp.married !== 'number' || sp.married !== G.me.age) return;
  s.wd[sp.id] = G.year; s.pad = []; s.padP = null;
  mk('casei', sp.id);
  const ps = amigos(); if (!ps.length) return;
  if (G.prison) B.log(`A turma ${NM()} não pôde entrar no casamento na prisão, mas mandou um vídeo com ${nomes(ps.slice(0, 3))} gritando "VIVA ${B.gpar(sp, 'OS NOIVOS', 'AS NOIVAS')}" e um bolo que passou por três revistas.`, 'good');
  else if (G.royal) B.log(`No casamento real, a turma ${NM()} ficou numa fileira lá atrás. ${F(ps[0])} acenou pra você no meio dos votos e foi advertid${oP(ps[0])} pelo cerimonial. Valeu cada segundo.`, 'good');
  else B.log(`A turma ${NM()} foi em peso ao seu casamento com ${F(sp)} e foi a última a ir embora da festa.`, 'good');
};
// despedida da turma no ano da morte (só se nenhum evento já contou a história)
const ULT_MSG = ['um "kkkkkk" sem contexto', 'uma figurinha de gato de óculos escuros', 'um "bora marcar!" que ficou pra depois', '"chego em 5 min" (nunca chegava em 5 min)', 'uma foto do almoço, sem legenda'];
const despedida = (G, s) => {
  for (const p of mortos()) {
    if (s.dd.includes(p.id)) continue;
    const y = typeof p.deathYear === 'number' ? p.deathYear : G.year;
    if (G.year - y > 1) continue;
    // a notícia espera a volta (ou some depois de 2 anos)
    if (B.away()) continue;
    // quem tinha sumido do grupo: a notícia da morte já saiu no diário (core.js); a turma lembra no ano seguinte
    // (o texto de "última pessoa da turma", se for o caso, sai na hora)
    if (SUMIU.includes(p.rel) && G.year === y) {
      if (s.ult !== G.year && ultimo(G, s, p)) s.dd.push(p.id);
      continue;
    }
    s.dd.push(p.id);
    // o par (viuvez: vidaados/phases) e quem saiu brigado da turma não ganham a despedida da turma
    if (!AMIG.includes(p.rel) && !SUMIU.includes(p.rel)) continue;
    // o texto do último da turma já disse tudo
    if (s.ult === G.year) continue;
    // o último de todos: o texto é outro (e o momento marcante também)
    if (ultimo(G, s, p)) continue;
    if (p.rel === 'amigo') B.memory(`${F(p)}, da turma “${s.nm}”, partiu`, '🕯️', p.id);
    const ps = amigos(), b = one(ps.filter(x => !longe(x)));
    // a história já foi contada por um evento (hospital, doença): não repete
    const blk = G.log.find(x => x && x.year === y) || G.log[G.log.length - 1];
    const n = blk ? blk.items.filter(it => String(it.t || '').includes(F(p))).length : 0;
    if (n >= 2) continue;
    const rival = s.br && (s.br.a === p.id || s.br.b === p.id) ? B.npc(s.br.a === p.id ? s.br.b : s.br.a) : null;
    const c = { p, b, rival, G };
    if (SUMIU.includes(p.rel)) {
      if (!membros().some(x => x.alive)) continue;
      // lembrança um ano depois (a notícia em si já saiu no ano da morte)
      const t0 = vary('lembra_sumido', [
        () => `Faz um ano que ${F(p)} partiu. ${Ele(p)} andava sumid${oP(p)} do grupo ${NM()}, e mesmo assim a turma ainda relê, de vez em quando, as mensagens antigas, de quando ${ele(p)} respondia.`,
        () => `Um ano sem ${F(p)}. Fazia tempo que ${ele(p)} não aparecia no grupo ${NM()}, e no dia ${b ? F(b) + ' escreveu' : 'alguém escreveu'}: "a gente devia ter insistido mais". Teve quem respondesse só com um joinha.`,
        () => `${F(p)}, que tinha sumido do grupo ${NM()} bem antes de partir, ganhou uma homenagem atrasada: a turma trocou a foto do grupo por uma ${dele(p)}, da época em que ${ele(p)} ainda mandava áudio de cinco minutos.`
      ], c);
      if (t0) { B.log(t0, 'bad'); B.stat('hap', -2); }
      continue;
    }
    const t = G.prison
      ? vary('desp_preso', [
        () => `A notícia chegou numa carta da turma: ${F(p)} partiu. Você passou a noite olhando pro teto da cela, lembrando ${piada()}.`,
        () => `${b ? F(b) : 'Alguém da turma'} contou no dia de visita: ${F(p)} se foi. Na saída, você pediu ${b ? 'pra ' + ele(b) : 'pra turma'} levar uma flor no seu nome.`
      ], c)
      : vary('desp', [
        () => `No grupo ${NM()}, o número de ${F(p)} continua salvo. A última mensagem ${dele(p)} continua lá: ${B.pick(ULT_MSG)}.`,
        () => `A turma se despediu de ${F(p)} do jeito ${dele(p)}: relembrando no velório ${piada()}, até a funerária pedir para falar mais baixo.`,
        () => `${F(p)} se foi, e o churrasco de fim de ano vai ter uma cadeira vazia. ${b ? F(b) : 'A turma'} já avisou: "ali fica o casaco, e o casaco não sai".`,
        () => rival && rival.alive && `Na despedida de ${F(p)}, ${F(rival)} chorou mais que todo mundo. ${B.gpar2 ? B.gpar2(p, rival, 'Os dois', 'As duas') : 'Os dois'} nunca chegaram a fazer as pazes.`
      ], c);
    if (t) { B.log(t, 'bad'); B.stat('hap', -B.rand(2, 5)); }
    if (rival && s.br) s.br = null;
  }
};
// "você é a última pessoa da turma" (texto emocional, uma vez)
const ultimo = (G, s, recem) => {
  if (s.ult || G.me.age < 55 || s.ids.length < 3) return false;
  if ((G.evDone || {}).ol_ultimo_turma != null) return false;
  const ms = membros(); if (ms.some(p => p.alive)) return false;
  const mt = ms.filter(p => !p.alive); if (mt.length < 2) return false;
  s.ult = G.year; mk('ult');
  recem = mt.reduce((a, p) => ((p.deathYear || 0) > (a.deathYear || 0) ? p : a), recem);
  const c = { p: recem, mt, G }, tot = s.ids.length + 1, outros = mt.filter(p => p !== recem);
  B.log(G.prison
    ? `Chegou na prisão a notícia: ${F(recem)} se foi, e agora a turma ${NM()} é só você. Você riscou ${tot} tracinhos na parede da cela, um pra cada um da turma, e contou baixinho a piada interna (${piada()}). Riu sozinh${B.o()}. Riu por ${tot}.`
    : vary('ult', [
      () => `Com a partida de ${F(recem)}, você ficou sendo a última pessoa da turma ${NM()}. O grupo no ZapZap continua lá, com ${tot} nomes e só uma pessoa que responde. Às vezes você manda um bom-dia mesmo assim, para o caso de ${nomes(outros.concat(recem))} responderem. Alguém tem que manter a turma de pé.`,
      () => `${F(recem)} se foi, e agora a turma ${NM()} é só você. Você abriu a foto de ${s.y0}, todo mundo sorrindo na escada, e contou de novo, pra sala vazia, ${piada()}. Riu sozinh${B.o()}. Riu por ${tot}.`
    ], c), 'bad');
  B.memory(`${B.g('Último', 'Última')} da turma “${s.nm}”`, '🕯️');
  return true;
};

B.on('year', G => {
  if (!G || G.dead || !G.me) return;
  const s = st(G);
  if (!s.nm) { tentarFormar(G, s); return; }
  sync(G, s);
}, 85);
B.on('year', G => {
  if (!G || G.dead || !G.me || !temTurma(G)) return;
  const s = st(G);
  sync(G, s);
  outrosCasamentos(G, s);
  despedida(G, s);
}, 93);

// ======================================================================
// EVENTOS: regras comuns (uma linha da turma por ano; popups com 5 anos de distância)
// ======================================================================
const POP_GAP = 5;
const popOk = G => { const s = G.am; return !s || s.pop == null || G.year - s.pop >= POP_GAP; };
const ev = d => {
  const c0 = d.cond, s0 = d.setup, f0 = d.fx, isPop = !!d.choices, inPrison = !!d.prison, rit = !!d.rit;
  delete d.rit;
  d.cond = G => {
    if (!G || !G.me || G.dead || !temTurma(G)) return false;
    if (!inPrison && !livre(G)) return false;
    if (G.am.ly === G.year) return false;
    if (isPop && !popOk(G)) return false;
    // ano de aniversário da turma: o reencontro vem primeiro
    if (rit && devido(G)) return false;
    return !c0 || !!c0(G, G.am);
  };
  d.setup = G => {
    const s = st(G);
    if (s.ly === G.year || (isPop && !popOk(G))) return null;
    const c = s0 ? s0(G, s) : {};
    if (!c) return null;
    if (isPop) { s.pop = G.year; s.ly = G.year; }
    return c;
  };
  if (f0) d.fx = (G, c) => { st(G).ly = G.year; return f0(G, c); };
  return B.ev(d);
};
// contexto básico dos rituais: quem está por perto
const roda = (min = 1) => { const ps = B.shuffle(perto()); if (ps.length < min) return null; return { ps: ps.slice(0, 4), a: ps[0], b: ps[1] || null }; };
const idade = G => (G.me.age < 18 ? 'teen' : G.me.age >= 68 ? 'old' : 'ad');
const bondTodos = (ps, lo, hi) => ps.forEach(p => B.bond(p, B.rand(lo, hi)));
const presente = G => (G.me.age < 18 ? B.pick(['um chaveiro de pelúcia', 'meias de dinossauro', 'uma caneca com a foto da turma', 'um caderno com capa de gatinho']) : G.me.age >= 68 ? B.pick(['um chinelo ortopédico', 'um porta-retrato com a foto da turma', 'um pote de doce de leite caseiro']) : B.pick(['uma caneca escrito "amizade não tem preço (essa caneca tem)"', 'um livro que você também queria ler', 'um kit de churrasco com avental', 'uma planta que vai morrer em um mês', 'um jogo de tabuleiro que ninguém vai jogar']));
// [pra onde, onde]
const DEST_BR = [['pra Porto Seguro', 'em Porto Seguro'], ['pra Ouro Preto', 'em Ouro Preto'], ['pra Bonito', 'em Bonito'], ['pra Arraial do Cabo', 'em Arraial do Cabo'], ['pra Chapada Diamantina', 'na Chapada Diamantina'], ['pra Ilhabela', 'em Ilhabela'], ['pra Jericoacoara', 'em Jericoacoara'], ['pra Gramado', 'em Gramado'], ['pra Paraty', 'em Paraty'], ['pra Maragogi', 'em Maragogi']];
const DEST_X = [['pras montanhas', 'nas montanhas'], ['pra uma cidadezinha do interior', 'numa cidadezinha do interior'], ['pra uma ilha', 'numa ilha']];
const destino = G => B.pick(G.country === 'BR' ? DEST_BR : DEST_X);

// ---------- RITUAIS (só diário) ----------
const CHURRAS = {
  ad: [
    c => c.b && `Churrasco de fim de ano da turma ${NM()} na laje ${de(c.a)}: ${F(c.a)} esqueceu o carvão, ${F(c.b)} trouxe só gelo. Comeram pão com maionese, muito bem conservada.`,
    c => `No churrasco de fim de ano da turma, ${F(c.a)} assumiu a churrasqueira e queimou a picanha "de propósito, pra selar". Todo mundo aplaudiu do mesmo jeito.`,
    c => `Churrasco da turma na casa ${de(c.a)}. O cachorro ${dele(c.a)} roubou uma linguiça inteira da grelha e virou o assunto do ano.`,
    c => `Fim de ano, churrasco da turma, a mesma playlist de ${c.y0} e ${F(c.a)} chorando no pagode às onze da noite. Alguém já leva o lenço.`,
    c => c.G.year - c.y0 >= 8 && `No churrasco de fim de ano, alguém propôs refazer a primeira foto da turma, de ${c.y0}. Saiu a foto, saíram as entradas no cabelo e saiu a saudade.`,
    c => c.far && `${F(c.far)} veio ${deLugar(c.far)} só pro churrasco de fim de ano. A turma fez faixa no portão e ${F(c.far)} jurou que não ia chorar. Chorou.`,
    c => c.b && `Churrasco da turma: ${F(c.b)} chegou com uma salada "pra equilibrar" e foi zoad${oP(c.b)} até a sobremesa. A salada sobrou inteira; a zoeira, não.`
  ],
  teen: [
    c => `Rolê de fim de ano da turma: pizza na casa ${de(c.a)}, refrigerante quente e um filme de terror que ninguém viu, porque ${vcs(c.ps)} não pararam de conversar.`,
    c => `A turma ${NM()} fez a confraternização de fim de ano na pracinha: pipoca, violão desafinado e ${F(c.a)} jurando que ${vcs(c.ps)} vão ser ${femG(c.ps) ? 'amigas' : 'amigos'} pra sempre.`,
    c => `Na festa de fim de ano da turma, a mãe ${de(c.a)} fez cachorro-quente pra todo mundo e ainda postou a foto no grupo da família dela, com legenda em letras maiúsculas.`,
    c => c.b && `Fim de ano da turma na casa ${de(c.b)}: campeonato de videogame, ${F(c.a)} perdeu todas e pediu revanche "até o carnaval".`
  ],
  old: [
    c => `O churrasco de fim de ano da turma virou almoço com dieta: carne magra, salada e ${F(c.a)} contrabandeando uma linguiça no guardanapo. Ninguém dedurou.`,
    c => `Fim de ano da turma: cadeiras de praia na varanda ${de(c.a)}, bolo de fubá e as mesmas histórias de sempre, contadas pela milésima vez e com finais novos.`,
    c => `No almoço de fim de ano da turma, ${F(c.a)} levou a mesma travessa de maionese de sempre. A travessa já é patrimônio da turma; a receita, segredo de estado.`,
    c => c.b && `A turma se reuniu pro almoço de fim de ano. ${F(c.a)} cochilou na cadeira depois do pavê e ${F(c.b)} tirou foto. Algumas coisas não mudam desde ${c.y0}.`
  ],
  real: [
    c => `Churrasco de fim de ano da turma no jardim do palácio: ${F(c.a)} ensinou o chef real a fazer farofa, e a guarda real pediu a receita.`,
    c => `A turma ${NM()} fez o churrasco de fim de ano numa ala do palácio. ${F(c.a)} sentou no trono "só pra foto" e o mordomo quase desmaiou.`,
    c => `Fim de ano da turma no palácio: ${F(c.a)} trouxe o espetinho, você trouxe os seguranças, e o protocolo real ganhou um capítulo novo sobre linguiça.`
  ]
};
ev({
  id: 'am_churras', rit: 1, min: 15, max: 110, p: 0.12, once: false, icon: '🍖',
  cond: G => !euLonge(G) && perto().length >= 1,
  setup: G => { const c = roda(1); if (!c) return null; c.G = G; c.y0 = st().y0; c.far = one(amigos().filter(p => longe(p) && !st().lg[p.id][1])) || (B.chance(0.3) ? one(amigos().filter(longe)) : null); return c; },
  fx: (G, c) => {
    const k = real(G) ? 'real' : idade(G);
    const t = vary('ch_' + k, CHURRAS[k], c); if (!t) return null;
    bondTodos(c.ps, 2, 4); if (c.far) B.bond(c.far, 4); B.stat('hap', B.rand(2, 4)); cnt('ch');
    return { t, c: 'good' };
  }
});

const SECRETO = [
  c => `Amigo secreto da turma, teto de ${c.teto}: você tirou ${F(c.a)} e deu ${c.pres}. Por coincidência, ${F(c.a)} tinha tirado você e te deu exatamente a mesma coisa. Ninguém combinou.`,
  c => `No amigo secreto da turma, ${F(c.a)} fez um discurso de dez minutos pra descrever quem tinha tirado, e no fim era ${B.gp(c.a, 'ele mesmo', 'ela mesma')}. Teve que sortear tudo de novo.`,
  c => `Amigo secreto da turma ${NM()}: ${F(c.a)} deu um vale-abraço escrito à mão e foi o presente mais disputado da noite.`,
  c => `No amigo secreto da turma, ${F(c.a)} ganhou mais uma caneca. Já tem uma prateleira só pras canecas da turma, em ordem cronológica.`,
  c => `Ninguém conseguiu marcar uma data, então o amigo secreto da turma foi por chamada de vídeo: cada um abriu o presente na câmera e ${F(c.a)} se emocionou com um chaveiro.`,
  c => `No amigo secreto, você tirou ${F(c.a)} e, depois de três semanas pensando, comprou ${c.pres}. ${F(c.a)} amou. Ou atua muito bem.`,
  c => c.b && `O amigo secreto da turma virou amigo da onça: ${F(c.b)} trocou de presente com ${F(c.a)} escondido e as duas trocas deram errado. Rendeu a melhor discussão do ano.`
];
const SECRETO_SEM = [
  c => `No amigo secreto da turma, o dinheiro não deu e você levou um vale-churrasco desenhado à mão pra ${F(c.a)}. Foi o presente mais comentado (e mais cobrado) da noite.`,
  c => `Sem grana pro amigo secreto, você embrulhou um pote de brigadeiro caseiro pra ${F(c.a)}. Sumiu em quatro minutos. Ninguém lembra dos outros presentes.`
];
ev({
  id: 'am_secreto', rit: 1, min: 15, max: 110, p: 0.1, once: false, icon: '🎁',
  cond: G => !euLonge(G) && perto().length >= 1,
  setup: G => { const c = roda(1); if (!c) return null; c.G = G; c.teto = R$(P$(G.me.age < 18 ? 30 : 60)); c.pres = presente(G); return c; },
  fx: (G, c) => {
    let t;
    if (G.me.age >= 18 && !real(G) && !B.pay(P$(60))) t = vary('sec_sem', SECRETO_SEM, c);
    else t = vary('sec', SECRETO, c);
    if (!t) return null;
    B.bond(c.a, B.rand(2, 4)); B.stat('hap', B.rand(1, 3)); cnt('as');
    return t;
  }
});

const VIAGEM = [
  c => c.b && `Viagem da turma ${c.d[0]}: gente demais num carro de cinco lugares, ${F(c.a)} no comando da playlist e ${F(c.b)} ${B.gp(c.b, 'enjoado', 'enjoada')} desde o pedágio. Voltaram sem nenhuma foto boa e com histórias pra dez anos.`,
  c => `A turma finalmente fez a viagem planejada desde ${c.y0 + 1}: casa alugada ${c.d[1]}, chuva todos os dias e um campeonato de truco que terminou em briga e abraço.`,
  c => c.b && `Viagem da turma ${c.d[0]}: ${F(c.a)} esqueceu a mala no posto, ${F(c.b)} perdeu o chinelo no caminho e você voltou da cor de um camarão. Melhor viagem da vida (até a próxima).`,
  c => c.G.me.age >= 40 && `Viagem da turma ${c.d[0]}, versão adulta: todo mundo dormindo às dez da noite, ${F(c.a)} levou o próprio travesseiro e ${vcs(c.ps)} passaram o café da manhã comparando dor nas costas.`,
  c => c.G.me.age >= 58 && `Excursão da turma ${c.d[0]}: ônibus fretado, ${F(c.a)} puxando "parabéns" pro motorista, que não fazia aniversário, e a noite acabou às nove com chá de camomila.`,
  c => `Viagem da turma ${c.d[0]}: a casa alugada tinha uma cama a menos e um galo a mais. ${F(c.a)} dormiu na rede e fez as pazes com o galo no domingo.`,
  c => c.b && `A turma viajou ${c.d[0]}. ${F(c.a)} planejou tudo numa planilha, ${F(c.b)} perdeu a planilha, e daí em diante foi ótimo.`,
  c => c.b && `Viagem da turma ${c.d[0]}: erraram o caminho duas vezes, almoçaram num posto e ${F(c.b)} comprou um queijo do tamanho de um pneu. O queijo voltou no banco da frente.`
];
const VIAGEM_REAL = [
  c => c.b && `Viagem da turma no iate real: ${F(c.a)} enjoou antes de sair do porto e ${F(c.b)} tentou pescar com um colar da coroa. A guarda costeira ainda comenta.`,
  c => `A turma ${NM()} foi pro chalé de inverno da família real. ${F(c.a)} confundiu a lareira histórica com churrasqueira. O retrato do bisavô sobreviveu por pouco.`
];
const VIAGEM_SEM = [
  c => `Era pra ser a viagem da turma ${c.d[0]}, mas o dinheiro só deu pra um bate-volta até a praia mais perto. ${F(c.a)} levou farofa, você levou o guarda-sol, e foi ótimo mesmo assim.`,
  c => `A viagem ${c.d[0]} ficou pra quando alguém enriquecer. No lugar dela, a turma passou o domingo no açude, com melancia gelada e uma boia pra todo mundo. ${F(c.a)} dormiu na boia e foi parar do outro lado.`,
  c => `A vaquinha da viagem ${c.d[0]} fechou em valor de pastel. Vocês comeram o pastel, planejaram o roteiro num guardanapo e ${F(c.a)} guardou o guardanapo.`
];
ev({
  id: 'am_viagem', rit: 1, min: 18, max: 80, p: 0.05, once: false, icon: '🏖️',
  cond: G => !euLonge(G) && perto().length >= 2 && !((G.evDone || {}).rl_viagem_grupo >= G.me.age - 1),
  setup: G => { const c = roda(2); if (!c) return null; c.G = G; c.y0 = st().y0; c.d = destino(G); return c; },
  fx: (G, c) => {
    let t;
    if (real(G)) t = vary('vg_real', VIAGEM_REAL, c);
    else if (!B.pay(P$(900))) t = vary('vg_sem', VIAGEM_SEM, c);
    else { t = vary('vg', VIAGEM, c); B.incFlag('trips'); }
    if (!t) return null;
    bondTodos(c.ps, 3, 6); B.stat('hap', B.rand(4, 7)); cnt('vg');
    return { t, c: 'good' };
  }
});

const NIVER_OK = [
  c => `Aniversário ${de(c.a)}: você mandou parabéns à meia-noite em ponto, com um áudio desafinado. ${F(c.a)} disse que foi o melhor presente. (Foi o único até as sete da manhã.)`,
  c => c.b && `No aniversário ${de(c.a)}, a turma fez a festa surpresa mais óbvia do mundo: ${F(c.a)} viu o bolo no carro ${de(c.b)} três horas antes e fingiu surpresa com talento de novela.`,
  c => `${F(c.a)} fez ${c.a.age} anos e a turma mandou fazer um bolo com a foto mais feia ${dele(c.a)}. ${Ele(c.a)} comeu a própria cara com dignidade.`,
  c => `No seu aniversário de ${c.G.me.age}, a turma ${NM()} apareceu sem avisar, com bolo de padaria, vela de número errado e o "parabéns" cantado em ritmos que não se conheciam.`,
  c => c.G.me.age >= 18 && `Aniversário ${de(c.a)} no bar de sempre. O garçom já sabe: mesa grande, ${F(c.a)} na ponta e a conta dividida em uma discussão de quarenta minutos.`
];
const NIVER_ESQ = [
  c => `Você esqueceu o aniversário ${de(c.a)}. Lembrou três dias depois, por causa de uma foto no grupo, e mandou um "atrasado, mas de coração". Visualizado. Sem resposta.`,
  c => `Você esqueceu o aniversário ${de(c.a)} e foi expost${B.o()} no grupo ${NM()} com print e tudo. De castigo, pagou o pastel da turma inteira.`,
  c => `O aniversário ${de(c.a)} passou e você nem viu. ${F(c.a)} fingiu que não ligou e te mandou uma figurinha de um gato chorando. Ligou.`
];
ev({
  id: 'am_niver', rit: 1, min: 15, max: 110, p: 0.1, once: false, icon: '🎂',
  cond: G => !euLonge(G) && perto().length >= 1,
  setup: G => { const c = roda(1); if (!c) return null; c.G = G; return c; },
  fx: (G, c) => {
    const esq = B.chance(0.22 + (B.trait('preguicoso') ? 0.15 : 0) - (B.trait('bondoso') ? 0.08 : 0));
    const t = esq ? vary('nv_esq', NIVER_ESQ, c) : vary('nv_ok', NIVER_OK, c);
    if (!t) return null;
    if (esq) { B.bond(c.a, -B.rand(3, 6)); cnt('es'); return { t, c: 'bad' }; }
    B.bond(c.a, B.rand(3, 5)); B.stat('hap', 2); cnt('an');
    return { t, c: 'good' };
  }
});

const ZAP = [
  c => `O grupo ${NM()} ficou quatro meses em silêncio. Aí ${F(c.a)} mandou um meme às 3h12 e, em dez minutos, eram 200 mensagens. Ninguém dorme nessa turma.`,
  c => `${F(c.a)} mandou no grupo, às três da manhã: "gente, vocês lembram ${c.lembra}?". Às 3h01 estava todo mundo online. Suspeito.`,
  c => c.G.year - c.y0 >= 3 && `O grupo da turma fez ${B.anos(c.G.year - c.y0)}. ${F(c.a)} achou a primeira mensagem, um "e aí, bora?" no vácuo, e isso rendeu oitenta figurinhas.`,
  c => c.G.me.age < 55 && `Silêncio total no grupo ${NM()} desde o carnaval. Você mandou "tá todo mundo vivo?" e recebeu ${c.ps.length} figurinhas de esqueleto dançando. Turma saudável.`,
  c => `${F(c.a)} mudou a foto do grupo pra uma foto de ${c.y0 + 1}. Todo mundo reclamou da própria cara e ninguém deixou trocar.`,
  c => `Alguém mandou no grupo a piada interna de sempre (${piada()}) e a turma inteira riu como se fosse a primeira vez. Não era a primeira vez. Nem a centésima.`,
  c => c.G.me.age >= 62 && `O grupo da turma agora é metade bom-dia com flor e metade resultado de exame. ${F(c.a)} mandou um "bom dia" com glitter às 5h40. Você respondeu às 5h41.`
];
ev({
  id: 'am_zap', rit: 1, min: 15, max: 110, p: 0.09, once: false, icon: '💬',
  cond: G => amigos().length >= 1,
  setup: G => { const ps = B.shuffle(amigos()); if (!ps.length) return null; return { ps: ps.slice(0, 4), a: ps[0], G, y0: st().y0, lembra: B.pick(['daquela pizza de abacaxi', 'da excursão da escola', 'do primeiro churrasco da turma', 'de quando a gente achava que ia ser rico']) }; },
  fx: (G, c) => { const t = vary('zap', ZAP, c); if (!t) return null; B.bond(c.a, B.rand(1, 3)); B.stat('hap', 1); return t; }
});

// morando longe: a turma vira chamada de vídeo
const VIDEO = [
  c => `Morando ${c.onde}, a turma virou chamada de vídeo: ${c.ps.length + 1} quadradinhos na tela, um congelado na cara mais feia e todo mundo falando ao mesmo tempo. Três horas.`,
  c => c.b && `Chamada de vídeo com a turma ${NM()}: ${F(c.a)} mostrou a casa nova, ${F(c.b)} mostrou o cachorro e você mostrou a vista ${c.fora ? 'de outro país' : 'de ' + c.G.city}. A bateria acabou antes do assunto.`,
  c => `A turma mandou um vídeo do churrasco de fim de ano com um cartaz: "FALTA VOCÊ". Você assistiu doze vezes e não contou pra ninguém.`,
  c => c.fora && `Fuso horário: quando a turma acorda, você está indo dormir; quando você manda meme, ${eles(c.ps)} já estão no trabalho. Mesmo assim, o grupo nunca ficou uma semana quieto.`,
  c => !c.fora && `Você voltou pra ${c.cid} num feriado e a turma organizou um churrasco de boas-vindas no mesmo dia. ${F(c.a)} disse que você está com sotaque novo. Você negou. Com sotaque novo.`,
  c => c.fora && `Você voltou pra ${c.cid} nas férias e a turma te sequestrou do aeroporto direto pro bar de sempre. ${F(c.a)} pediu pra você "falar alguma coisa na língua de lá". Você pediu um pastel.`
];
const eles = arr => (fem3(arr) ? 'elas' : 'eles');
ev({
  id: 'am_video', rit: 1, min: 15, max: 110, p: 0.16, once: false, icon: '📹',
  cond: G => euLonge(G) && amigos().length >= 1,
  setup: G => { const ps = B.shuffle(amigos()); if (!ps.length) return null; const s = st(), fora = euFora(G); return { ps: ps.slice(0, 4), a: ps[0], b: ps[1] || null, G, fora, cid: s.cid, onde: fora ? 'fora do país' : 'em ' + G.city }; },
  fx: (G, c) => { const t = vary('vid', VIDEO, c); if (!t) return null; bondTodos(c.ps, 2, 3); B.stat('hap', 2); cnt('vc'); return { t, c: 'good' }; }
});

// preso: carta da turma
const CARTA = [
  c => c.b && `A turma ${NM()} mandou uma carta, com a letra ${de(c.a)} e desenhos ${de(c.b)}. Dizia: "a gente guardou o seu lugar no churrasco". Você leu umas quarenta vezes.`,
  c => `No dia de visita, ${F(c.a)} apareceu com bolo de pote e as notícias da turma. O agente revistou o bolo. O bolo sobreviveu.`,
  c => `Chegou um pacote da turma: meias, biscoito e uma foto de todo mundo segurando um cartaz "AGUENTA FIRME". ${B.g('Seu colega de cela pediu pra ser adotado', 'Sua colega de cela pediu pra ser adotada')} pelo grupo.`,
  c => `A turma escreveu uma carta coletiva, cada um com uma cor de caneta. ${F(c.a)} escreveu a piada interna (${piada()}) e você riu alto no pátio.`
];
ev({
  id: 'am_carta', min: 15, max: 110, p: 0.35, once: false, prison: true, icon: '✉️',
  cond: G => !!G.prison && amigos().length >= 1,
  setup: G => { const ps = B.shuffle(amigos()); return ps.length ? { a: ps[0], b: ps[1] || null, G } : null; },
  fx: (G, c) => { const t = vary('carta', CARTA, c); if (!t) return null; B.bond(c.a, 2); B.stat('hap', B.rand(2, 4)); cnt('ca'); return { t, c: 'good' }; }
});
// em missão espacial
B.ev({
  id: 'am_espaco', min: 18, max: 90, p: 0.5, icon: '🚀',
  cond: G => temTurma(G) && B.away() && !G.dead && amigos().length >= 1 && G.am.ly !== G.year,
  setup: G => { const a = one(amigos()); return a ? { a } : null; },
  fx: (G, c) => { st(G).ly = G.year; B.stat('hap', 3); return { t: `A turma ${NM()} assistiu à sua decolagem no telão de um bar, com bandeira e churrasco. Pela câmera da nave, você leu o cartaz que ${F(c.a)} segurava: "TRAZ UMA PEDRA DE LEMBRANÇA".`, c: 'good' }; }
});

// ---------- MARCOS (diário) ----------
// alguém da turma casa (se a_padrinho / ya_traje_padrinhos já não contaram)
ev({
  id: 'am_casou', min: 22, max: 60, p: 0.05, once: false, icon: '💐',
  cond: G => !euLonge(G) && amigos().some(p => p.age >= 22 && p.age <= 55 && st().cas[p.id] == null) && (st().n.cs | 0) < 3 && !['a_padrinho', 'ya_traje_padrinhos'].some(id => (G.evDone || {})[id] === G.me.age),
  setup: G => {
    const m = one(amigos().filter(p => p.age >= 22 && p.age <= 55 && st().cas[p.id] == null)); if (!m) return null;
    return { m, b: one(perto().filter(p => p !== m)), G };
  },
  fx: (G, c) => {
    const s = st(G), m = c.m;
    const t = vary('cas', [
      () => c.b && !longe(m) && `${F(m)} casou! A turma ${NM()} ocupou a mesa perto do bufê, ${F(c.b)} pegou o buquê sem querer e você dançou a música da cordinha com a avó de alguém.`,
      () => c.b && !longe(m) && `Casamento ${de(m)}: a turma chegou atrasada, sentou do lado da caixa de som e foi a última a ir embora. ${F(c.b)} fez um discurso sem ser convidad${oP(c.b)}.`,
      () => longe(m) && `${F(m)} casou ${emLugar(m)}, e a turma assistiu pela transmissão no celular, cada um na sua casa, de roupa de festa da cintura pra cima.`,
      () => !longe(m) && `${F(m)} casou numa cerimônia pequena, no quintal. A turma ${NM()} cuidou da decoração: ficou torta, colorida e perfeita.`,
      () => !longe(m) && `${F(m)} casou, e a turma ${NM()} deu um presente só, rachado por todo mundo: uma batedeira. Tem gente que ainda não pagou a parte.`,
      () => !longe(m) && `No casamento ${de(m)}, a turma dançou uma coreografia ensaiada por três semanas. Cada um lembrou de uma parte diferente.`,
      () => !longe(m) && `${F(m)} casou às quatro da tarde, debaixo de um sol de trinta e oito graus. O bolo entregou os pontos antes dos votos.`
    ], c);
    if (!t) return null;
    s.cas[m.id] = G.year; s.n.cs = (s.n.cs | 0) + 1; mk('cas', m.id);
    B.bond(m, B.rand(3, 6)); B.stat('hap', 3);
    return { t, c: 'good' };
  }
});

// alguém da turma se muda para longe (outra cidade ou outro país)
const FORA = ['Portugal', 'Canadá', 'Irlanda', 'Japão', 'Austrália', 'Alemanha', 'Chile'];
ev({
  id: 'am_longe', min: 24, max: 60, p: 0.04, once: false, icon: '🧳',
  cond: G => amigos().filter(p => !longe(p) && p.age >= 22 && p.age <= 62).length >= 2 && Object.keys(st().lg).filter(id => st().ids.includes(id)).length < 2 && (st().n.lg | 0) < 2 && (G.evDone || {}).a_amigo_exterior !== G.me.age,
  setup: G => {
    const m = one(amigos().filter(p => !longe(p) && p.age >= 22 && p.age <= 62)); if (!m) return null;
    const tc = st().ct || G.country, cs = ((B.COUNTRIES[tc] || {}).cities || []).filter(x => x !== G.city && x !== st().cid);
    const fora = !cs.length || B.chance(0.4);
    return { m, fora, place: fora ? B.pick(FORA.filter(x => x !== (B.COUNTRIES[tc] || {}).name)) : B.pick(cs), b: one(perto().filter(p => p !== m)), G };
  },
  fx: (G, c) => {
    const s = st(G), m = c.m;
    s.lg[m.id] = [c.place, c.fora ? 1 : 0, G.year]; s.n.lg = (s.n.lg | 0) + 1; mk('lg', m.id);
    const t = c.fora ? vary('lg_fora', [
      () => `${F(m)} vai morar ${emLugar(m)}. A turma fez a despedida no aeroporto, com cartaz e tudo. No grupo, o nome ${dele(m)} ganhou uma bandeirinha nova.`,
      () => `${F(m)} conseguiu um emprego ${emLugar(m)} e se mudou com duas malas e o violão. No grupo ${NM()}, ${ele(m)} prometeu: "nada muda". Mudou o fuso, só.`,
      () => c.b && `Despedida ${de(m)}, que se mudou ${praLugar(m)}: churrasco, discurso ${de(c.b)} e uma camiseta da turma pra ${ele(m)} usar "lá fora". ${F(m)} foi de cara firme até o detector de metais.`
    ], c) : vary('lg_cid', [
      () => `${F(m)} passou num concurso em ${c.place} e se mudou. A despedida foi no bar de sempre; teve discurso, choro e uma conta que demorou a fechar.`,
      () => `${F(m)} foi transferid${oP(m)} pra ${c.place}. A turma ajudou na mudança: quatro horas de caixa, uma geladeira entalada na porta e uma promessa de "todo feriado eu volto".`,
      () => `${F(m)} se mudou ${ART[c.place] === 'o' ? 'pro' : 'pra'} ${c.place} por causa de um amor novo. A turma aprovou a pessoa por videochamada, com sabatina e segunda chamada.`
    ], c);
    B.bond(m, 3); B.stat('hap', -2);
    return t;
  }
});

// alguém some do grupo (e pode voltar anos depois)
ev({
  id: 'am_some', min: 25, max: 58, p: 0.03, icon: '👻',
  cond: G => amigos().filter(p => p.rel === 'amigo' && !longe(p)).length >= 3 && !Object.keys(st().sm).length,
  setup: G => { const m = one(amigos().filter(p => p.rel === 'amigo' && !longe(p))); return m ? { m, G } : null; },
  fx: (G, c) => {
    const s = st(G), m = c.m;
    m.rel = 'conhecido'; B.bond(m, -15); s.sm[m.id] = G.year; mk('some', m.id);
    return vary('some', [
      () => `${F(m)} sumiu: parou de responder o grupo ${NM()}, faltou no churrasco, visualiza e não responde. As apostas estão divididas entre o emprego novo, o amor novo e o celular quebrado.`,
      () => `${F(m)} saiu do grupo da turma sem dar tchau. Apareceu pra todo mundo "${F(m)} saiu" e o grupo passou um dia sem mandar nem bom-dia, que é o jeito da turma de ficar magoada.`,
      () => `${F(m)} parou de aparecer. No grupo ${NM()}, alguém escreveu o nome dentro de um ponto de interrogação, e ninguém soube responder.`,
      () => `Faz meses que ${F(m)} só reage com joinha no grupo ${NM()}. O último joinha foi numa foto de velório. A turma está preocupada.`,
      () => `${F(m)} sumiu do churrasco da turma. Guardaram uma linguiça até as nove da noite, por esperança.`
    ], c);
  }
});
// quem sumiu volta / quem mora longe volta de vez
const jaVoltou = p => st().mk.some(m => m[1] === 'volta' && m[2] === p.id); // a mesma pessoa não some e reaparece duas vezes com festa
ev({
  id: 'am_volta', min: 26, max: 80, p: 0.06, once: false, icon: '🔁',
  cond: G => (st().n.vt | 0) < 2 && ((G.evDone || {}).rl_amigo_some_volta == null || (G.evDone || {}).rl_amigo_some_volta < G.me.age - 1) && (sumidos().some(p => G.year - (st().sm[p.id] || G.year) >= 3 && !jaVoltou(p)) || amigos().some(p => longe(p) && G.year - st().lg[p.id][2] >= 6)),
  setup: G => {
    const s = st(G);
    const sm = sumidos().filter(p => G.year - (s.sm[p.id] || G.year) >= 3 && !jaVoltou(p)), lg = amigos().filter(p => longe(p) && G.year - s.lg[p.id][2] >= 6);
    const k = sm.length && (!lg.length || B.chance(0.5)) ? 'sm' : 'lg';
    const m = one(k === 'sm' ? sm : lg); if (!m) return null;
    return { m, k, n: G.year - (k === 'sm' ? s.sm[m.id] : s.lg[m.id][2]), b: one(perto().filter(p => p !== m)), G };
  },
  fx: (G, c) => {
    const s = st(G), m = c.m;
    s.n.vt = (s.n.vt | 0) + 1;
    if (c.k === 'sm') {
      m.rel = 'amigo'; m.bond = Math.max(m.bond || 0, 48); delete s.sm[m.id]; mk('volta', m.id);
      return { t: vary('volta', [
        () => `${F(m)}, que tinha sumido do grupo havia uns ${B.anos(c.n)}, reapareceu com um "gente, tô ${B.gp(m, 'vivo', 'viva')}" e uma foto de ${B.gp(m, 'bigode novo', 'cabelo novo')}, cachorro novo e o mesmo sorriso. Em uma hora, parecia que nunca tinha saído.`,
        () => `Depois de uns ${B.anos(c.n)} sem dar sinal, ${F(m)} apareceu no churrasco da turma com uma torta e um pedido de desculpas. A torta explicou o que dava. ${c.b ? F(c.b) + ' só puxou uma cadeira.' : 'A turma só puxou uma cadeira.'}`,
        () => `${F(m)} voltou pro grupo ${NM()} como quem volta da padaria: "e aí, o que eu perdi?". Perdeu uns ${B.anos(c.n)} de piada interna. A turma resumiu tudo em áudio, e o resumo ficou maior.`,
        () => `${F(m)} tocou a sua campainha com um saco de gelo na mão, uns ${B.anos(c.n)} depois do último churrasco. “Atrasei”, disse. A turma riu até tarde.`,
        () => `Uns ${B.anos(c.n)} depois de sumir, ${F(m)} mandou no grupo ${NM()}: “que horas amanhã?”. Não tinha nada marcado. Marcaram.`,
        () => `${F(m)} reapareceu na turma depois de uns ${B.anos(c.n)}. Ninguém perguntou nada na primeira hora. Na segunda, perguntaram tudo ao mesmo tempo.`
      ], c), c: 'good' };
    }
    const lugarAntes = deLugar(m);
    delete s.lg[m.id]; mk('voltou', m.id);
    B.bond(m, 6);
    return { t: vary('voltou', [
      () => `${F(m)} voltou ${lugarAntes} de vez, com sotaque novo e saudade velha. A turma fez faixa no desembarque: "BEM-VIND${oP(m).toUpperCase()} DE VOLTA, ${F(m).toUpperCase()}".`,
      () => `Depois de ${B.anos(c.n)} longe, ${F(m)} voltou pra ficar. No primeiro churrasco, ${ele(m)} pediu "o de sempre" e o garçom era outro. Inventaram um "de sempre" na hora.`
    ], c), c: 'good' };
  }
});
// gente nova adotada pela turma (quando ela encolhe)
ev({
  id: 'am_novo', min: 22, max: 58, p: 0.05, once: false, icon: '🆕',
  cond: G => !euLonge(G) && amigos().length < 3 && st().ids.length < 7 && (st().n.nv | 0) < 2,
  setup: G => {
    const a = G.me.age;
    const nomesT = new Set(naTurma().map(p => p.first).concat(G.me.first));
    const ex = one(B.friends().filter(p => !isMembro(p) && !longe(p) && !p.snTurma && !nomesT.has(p.first) && p.age >= a - 8 && p.age <= a + 10 && p.age >= 18));
    return { ex, b: one(perto()), G };
  },
  fx: (G, c) => {
    const s = st(G), p = c.ex || novoMembro(G, false);
    s.ids.push(p.id); s.n.nv = (s.n.nv | 0) + 1; mk('novo', p.id); B.bond(p, 6);
    const ori = c.ex ? 'que você já conhecia de outros carnavais' : B.pick(['do seu trabalho', 'da academia', 'do futebol de quinta', 'do curso de inglês']);
    return { t: vary('novo', [
      () => `${F(p)}, ${ori}, foi oficialmente adotad${oP(p)} pela turma ${NM()}: ganhou apelido no primeiro churrasco e foi adicionad${oP(p)} no grupo sem ser consultad${oP(p)}.`,
      () => c.b && `${F(c.b)} levou ${F(p)}, ${ori}, pro churrasco da turma. Na segunda vez, ${ele(p)} já sabia a piada interna. Na terceira, já contava melhor que todo mundo.`
    ], c), c: 'good' };
  }
});

// a briga que racha a turma (POPUP, uma vez na vida)
ev({
  id: 'am_racha', min: 22, max: 50, p: 0.04, icon: '💥',
  cond: G => !euLonge(G) && perto().length >= 3 && !st().br,
  setup: G => {
    const ps = B.shuffle(perto()); if (ps.length < 3) return null;
    const a = ps[0], b = ps[1], s = st(G);
    const tema = B.pick([
      `um Pix de ${R$(P$(B.rand(4, 15) * 100))} que nunca voltou`,
      'política, num churrasco de domingo',
      'quem ficou com a caixinha de som da última viagem',
      `uma vaga de emprego que ${F(a)} indicou pra ${F(b)} e deu muito errado`,
      'um spoiler do último episódio da série que a turma via junta',
      `um comentário ${de(a)} sobre o novo amor ${de(b)}`
    ]);
    return { a, b, tema, nm: s.nm, cash: B.cash() >= P$(300) && G.me.age >= 18 };
  },
  title: 'A turma rachou',
  text: (G, c) => `A turma “${c.nm}” rachou: ${F(c.a)} e ${F(c.b)} brigaram feio por causa de ${c.tema}. O grupo virou dois, “${c.nm} (oficial)” e “${c.nm} 2.0”, e ${B.gpar2 ? B.gpar2(c.a, c.b, 'os dois', 'as duas') : 'os dois'} te chamaram no privado pra saber de que lado você está.`,
  choices: [
    { t: (G, c) => `Ficar do lado ${de(c.a)}`, fx: (G, c) => lado(G, c, c.a, c.b) },
    { t: (G, c) => `Ficar do lado ${de(c.b)}`, fx: (G, c) => lado(G, c, c.b, c.a) },
    { t: () => `Fazer um churrasco da paz na sua casa (${R$(P$(300))})`, cond: (G, c) => !!c.cash, fx: (G, c) => {
      const s = st(G); mk('racha', c.a.id, c.b.id);
      if (!B.pay(P$(300))) { s.br = { a: c.a.id, b: c.b.id, y: G.year }; return { t: 'Na hora de comprar a carne, o dinheiro não deu. O churrasco da paz ficou pra depois, e a turma continua em dois grupos.', c: 'bad' }; }
      if (B.chance(0.45 + (B.trait('carismatico') ? 0.2 : 0) - (B.trait('timido') ? 0.1 : 0))) {
        B.bond(c.a, 6); B.bond(c.b, 6); B.stat('hap', 6); B.stat('karma', 2); mk('paz', c.a.id, c.b.id); s.br = null;
        return { t: `No meio do churrasco da paz, você pôs a música que tocava na primeira viagem da turma. ${F(c.a)} e ${F(c.b)} se olharam, riram e se abraçaram. Os dois grupos viraram um só de novo, com você de ${B.g('herói', 'heroína')} da diplomacia.`, c: 'good' };
      }
      B.bond(c.a, -3); B.bond(c.b, -3); B.stat('hap', -3); s.br = { a: c.a.id, b: c.b.id, y: G.year };
      return { t: `${F(c.a)} chegou ao meio-dia, ${F(c.b)} às seis da tarde, e cada um ficou num canto do quintal. Você passou o churrasco inteiro levando recado de um lado pro outro, feito pombo-correio com avental.`, c: 'bad' };
    } },
    { t: 'Silenciar os dois grupos e esperar a poeira baixar', fx: (G, c) => {
      const s = st(G); s.br = { a: c.a.id, b: c.b.id, y: G.year }; mk('racha', c.a.id, c.b.id); B.stat('hap', -2);
      return 'Você silenciou os dois grupos por um ano. Quando olhou de novo, tinha 1.200 mensagens não lidas e nenhuma coragem de ler.';
    } }
  ]
});
const lado = (G, c, x, y) => {
  const s = st(G); s.br = { a: c.a.id, b: c.b.id, y: G.year }; mk('racha', c.a.id, c.b.id);
  B.bond(x, B.rand(6, 10)); B.bond(y, -B.rand(12, 18)); B.stat('hap', -3);
  if ((y.bond || 0) < 30) { y.rel = 'conhecido'; s.sm[y.id] = G.year; return { t: `Você ficou do lado ${de(x)}. ${F(y)} saiu do grupo ${NM()} levando junto a caixinha de som e metade das fotos boas. A turma ficou menor e mais quieta.`, c: 'bad' }; }
  return { t: `Você ficou do lado ${de(x)}. ${F(y)} continua no grupo, mas só reage às mensagens com um joinha seco. A turma anda pisando em ovos.`, c: 'bad' };
};
// a reconciliação, anos depois
ev({
  id: 'am_paz', min: 24, max: 90, p: 0.16, icon: '🕊️',
  cond: G => { const b = st().br; if (!b || G.year - b.y < 2) return false; const x = B.npc(b.a), y = B.npc(b.b); return !!(x && y && x.alive && y.alive); },
  setup: G => { const s = st(G), b = s.br; const x = B.npc(b.a), y = B.npc(b.b); if (!x || !y || !x.alive || !y.alive) return null; return { x, y, n: G.year - b.y, onde: B.pick(['no aniversário de alguém', 'num velório de um tio', 'na fila do mercado', 'no casamento de um primo']), G }; },
  fx: (G, c) => {
    const s = st(G);
    for (const p of [c.x, c.y]) { if (SUMIU.includes(p.rel)) { p.rel = 'amigo'; delete s.sm[p.id]; } p.bond = Math.max(p.bond || 0, 50); }
    s.br = null; mk('paz', c.x.id, c.y.id); B.stat('hap', 5);
    return { t: vary('paz', [
      () => `Depois de ${B.anos(c.n)}, ${F(c.x)} e ${F(c.y)} se esbarraram ${c.onde}. Um "foi mal" de cada lado, um abraço desajeitado e o grupo ${NM()} voltou a ser um só. O assunto foi enterrado, com endereço.`,
      () => `${F(c.x)} mandou no grupo antigo: "saudade de quando a gente era um grupo só". ${F(c.y)} respondeu com a figurinha da turma. Em uma semana, ${B.gpar2 ? B.gpar2(c.x, c.y, 'os dois', 'as duas') : 'os dois'} estavam dividindo a mesma porção de batata no bar.`
    ], c), c: 'good' };
  }
});

// o primeiro bebê da turma (seu ou de alguém)
ev({
  id: 'am_filho', min: 20, max: 48, p: 0.08, icon: '🍼',
  cond: G => !st().bb.length && !st().bb0 && (meuBebe(G) || (!temFilho() && amigos().some(p => p.age >= 22 && p.age <= 45))),
  setup: G => {
    const k = meuBebe(G);
    if (k) return { k, ps: amigos().slice(0, 4), G };
    const m = one(amigos().filter(p => p.age >= 22 && p.age <= 45)); if (!m) return null;
    return { m, bg: B.chance(0.5) ? 'm' : 'f', b: one(perto().filter(p => p !== m)), G };
  },
  fx: (G, c) => {
    const s = st(G);
    if (c.k) {
      s.bb0 = 'eu'; mk('bbeu', c.k.id);
      const ps = c.ps;
      return { t: vary('bb_eu', [
        () => `Você foi ${B.g('o primeiro', 'a primeira')} da turma ${NM()} a ter filho. A turma inteira se autodeclarou "${fem3(ps) ? 'tia' : 'tio'} de consideração" de ${F(c.k)}, e o grupo agora tem uma foto de bebê por hora.`,
        () => ps.length && `${F(c.k)} nasceu e virou ${B.gp(c.k, 'o mascote', 'a mascote')} oficial da turma ${NM()}. ${F(ps[0])} já comprou um body escrito "${B.gp(c.k, 'MEU TIO', 'MINHA TIA')} É ${B.gp(ps[0], 'O', 'A')} ${F(ps[0]).toUpperCase()}".`
      ], c), c: 'good' };
    }
    const m = c.m; s.bb.push(m.id); mk('bb', m.id); B.bond(m, 4);
    return { t: vary('bb', [
      () => longe(m) && `${F(m)} foi ${B.gp(m, 'o primeiro', 'a primeira')} da turma a ter filho: ${c.bg === 'm' ? 'um menino' : 'uma menina'}. Nasceu ${emLugar(m)}, de madrugada, e a turma ${NM()} viu tudo por vídeo: a testa do médico, o teto, a testa do médico e, no fim, um pé.`,
      () => !longe(m) && `${F(m)} foi ${B.gp(m, 'o primeiro', 'a primeira')} da turma a ter filho: ${c.bg === 'm' ? 'um menino' : 'uma menina'}. A turma ${NM()} chegou na maternidade em bando, com balão, e foi expulsa pela enfermeira em seis minutos. Na foto, todo mundo chora no vidro. O bebê que aparece é outro.`,
      () => c.b && `${F(m)} teve ${c.bg === 'm' ? 'um menino' : 'uma menina'} e virou ${B.gp(m, 'o primeiro pai', 'a primeira mãe')} da turma. ${F(c.b)} se autoproclamou ${B.gp(c.b, 'padrinho', 'madrinha')} "de consideração" e já comprou um macacão minúsculo do time.`,
      () => !longe(m) && `Primeiro bebê da turma ${NM()}: ${c.bg === 'm' ? 'o filho' : 'a filha'} ${de(m)}. O churrasco de fim de ano agora termina às oito, "por causa da criança", e o som desliga com um dedo na boca.`
    ], c), c: 'good' };
  }
});
// você já tinha filho (de antes da turma, adotado, enteado não conta): ninguém da turma foi "o primeiro"
const temFilho = () => B.allNpcs('filho').length > 0;
const meuBebe = G => { const s = G.am; return one(B.kids().filter(k => k.age <= 1 && s && typeof s.y0 === 'number' && G.year - k.age >= s.y0)); };

// o amigo que adoece (POPUP, uma vez na vida)
const DOENCA = ['um problema sério no coração', 'um câncer descoberto cedo', 'uma infecção grave que levou à UTI', 'uma doença autoimune com nome de dezoito letras'];
const sara = (G, c, pCura, t1, t2) => {
  const m = c.m;
  if (B.chance(pCura)) { m.hea = Math.max(m.hea || 0, 55); mk('doe', m.id); B.stat('hap', 4); return { t: t1, c: 'good' }; }
  mk('doe', m.id); B.killNpc(m, 'doença');
  return { t: t2, c: 'bad' };
};
ev({
  id: 'am_doente', min: 35, max: 68, p: 0.04, icon: '🏥', dx: 'Alguém da turma adoeceu', title: 'Alguém da turma adoeceu',
  cond: G => !euLonge(G) && perto().some(p => p.age >= 30) && perto().length >= 2,
  setup: G => { const m = one(perto().filter(p => p.age >= 30)); if (!m) return null; return { m, d: B.pick(DOENCA), b: one(perto().filter(p => p !== m)), nm: st().nm, cash: B.cash() >= P$(2000) }; },
  text: (G, c) => `${F(c.m)}, da turma “${c.nm}”, foi internad${oP(c.m)} com ${c.d}. O grupo, que vivia de meme, ficou sério de uma hora pra outra. ${c.b ? F(c.b) + ' perguntou' : 'Alguém perguntou'}: "o que a gente faz?"`,
  choices: [
    { t: 'Organizar um rodízio de visitas', fx: (G, c) => { B.bond(c.m, 12); bondTodos(perto().filter(p => p !== c.m), 2, 4); return sara(G, c, 0.8,
      `A turma montou uma escala no grupo: cada dia alguém no hospital, com revista, fofoca e pudim escondido. Semanas depois, ${F(c.m)} saiu de alta com uma lista de piadas novas sobre a comida de lá.`,
      `A turma se revezou no hospital por semanas, com revista, fofoca e pudim escondido. ${F(c.m)} partiu numa quinta à tarde, com a turma inteira no corredor, de mãos dadas.`); } },
    { t: () => `Fazer uma vaquinha pro tratamento (${R$(P$(2000))})`, cond: (G, c) => !!c.cash, fx: (G, c) => {
      if (!B.pay(P$(2000))) return { t: 'Você ia mandar o Pix, mas o dinheiro não estava lá. Mandou mensagem todo dia, que também ajuda.', c: 'bad' };
      B.bond(c.m, 10); B.stat('karma', 3); return sara(G, c, 0.85,
      `A vaquinha da turma pagou o tratamento que o plano não cobria. ${F(c.m)} se recuperou e prometeu devolver "em churrasco", em suaves prestações eternas.`,
      `A vaquinha pagou o melhor tratamento possível, mas não foi suficiente. ${F(c.m)} partiu agradecendo à turma, e a família devolveu o que sobrou com um bilhete que você guarda até hoje.`); } },
    { t: 'Mandar mensagem todo dia', fx: (G, c) => { B.bond(c.m, 5); return sara(G, c, 0.75,
      `Você mandou mensagem todo dia, nem que fosse um meme. ${F(c.m)} se recuperou e disse que os memes ruins foram parte do tratamento.`,
      `Você mandou mensagem todo dia, até o dia em que ${F(c.m)} não respondeu mais. A última resposta ${dele(c.m)} foi um "kkkkk" no meme que você mandou. Você guarda até hoje.`); } },
    { t: 'Não ter coragem de aparecer', fx: (G, c) => { B.bond(c.m, -8); B.stat('hap', -3); return sara(G, c, 0.75,
      `Você não conseguiu ir. ${F(c.m)} se recuperou e, no primeiro churrasco depois da alta, te deu um abraço e disse só: "da próxima vez, aparece".`,
      `Você não conseguiu ir, e agora não dá mais: ${F(c.m)} partiu. A saudade veio junto com o arrependimento, e os dois sentaram do seu lado no velório.`); } }
  ]
});

// reencontros de 10, 20, 30 (e 50) anos de turma
const REUNIAO = ['a_reencontro_turma', 'rl_reencontro_turma', 'w_reencontro_turma', 'md_turma_2'];
const semReuniao = G => !REUNIAO.some(id => { const a = (G.evDone || {})[id]; return a != null && a >= G.me.age - 1; });
const anosTurma = (G, n) => { const s = G.am; return !!(s && typeof s.y0 === 'number' && G.year - s.y0 >= n && G.year - s.y0 <= n + 3); };
// você mora longe da turma: o reencontro tem uma viagem no meio
const VEIO = [' Você pegou avião só pra isso e chegou com presente pra todo mundo e fuso de sobra.', ' Você veio de outro país com uma mala de mão e voltou pagando excesso de bagagem.', ' Foram duas conexões pra chegar, e você cochilou na primeira meia hora. Roncou na segunda.', ' Dessa vez a passagem foi comprada com seis meses de antecedência, e você contou os dias no calendário da cozinha.'];
const veioDeLonge = G => (!euLonge(G) ? '' : euFora(G) ? VEIO[ANIV.filter(([id]) => { const a = (G.evDone || {})[id]; return a != null && a < G.me.age; }).length % VEIO.length] : ` Você veio de ${G.city} só pra isso.`);
const vieramLonge = L => (L.length ? ` ${B.cap(nomes(L))} ${vieram(L)} de longe só pra isso.` : '');
const ANIV = [['am_dez', 10], ['am_vinte', 20], ['am_trinta', 30], ['am_cinquenta', 50]];
const devido = G => ANIV.some(([id, n]) => (G.evDone || {})[id] == null && anosTurma(G, n)) && naTurma().length >= 1 && semReuniao(G) && !G.prison;
const reencontro = (id, n, p, fx) => ev({
  id, min: 18, max: 120, p, icon: n >= 30 ? '🥂' : '📸',
  cond: G => anosTurma(G, n) && naTurma().length >= 1 && semReuniao(G) && !(G.prison),
  setup: G => { if (!semReuniao(G)) return null; const ps = B.shuffle(amigos()); const px = ps.filter(p => !longe(p)).concat(ps.filter(longe)); return { ps, a: px[0] || null, b: px[1] || null, far: ps.filter(longe), sm: sumidos(), mt: mortos().filter(p => AMIG.includes(p.rel) || SUMIU.includes(p.rel)), G, n: G.year - st().y0 }; },
  fx: (G, c) => { const r = fx(G, c); if (r) { bondTodos(c.ps, 3, 6); B.stat('hap', B.rand(4, 7)); mk('r' + n); st(G).rY = G.year; } return r; }
});
reencontro('am_dez', 10, 0.55, (G, c) => {
  if (!c.a) return null;
  const antes = G.me.age - c.n < 18 ? 'aparelho nos dentes, franja e zero boletos' : 'cabelo, energia e zero boletos';
  return { t: vary('r10', [
    () => `${Ext(c.n)} anos de turma ${NM()}! ${F(c.a)} achou a primeira foto do grupo, de ${st().y0}, e a turma refez a pose no mesmo lugar. Antes: ${antes}. Agora: olheiras, boletos e a mesma risada.`,
    () => `A turma fez ${ext(c.n)} anos e comemorou com bolo e um vídeo montado por ${F(c.a)}: as piores fotos de cada um, em ordem cronológica. Você aparece de boca aberta em todas.`,
    () => `${Ext(c.n)} anos de turma ${NM()}. ${F(c.a)} levou um bolo e uma vela só, porque a data certa ainda está em discussão. Cantaram do mesmo jeito.`,
    () => `Fez ${ext(c.n)} anos que a turma ${NM()} existe. Marcaram às oito, chegaram às nove e meia, e ${F(c.a)} ainda disse “como sempre” ao ver você na porta.`,
    () => `No aniversário de ${ext(c.n)} anos da turma, cada um contou a primeira lembrança que tinha dos outros. ${F(c.a)} lembrava do seu tênis. Só do tênis.`,
    () => `${Ext(c.n)} anos de turma ${NM()}: ${F(c.a)} fez camisetas para todo mundo, no tamanho que cada um vestia no começo.`,
    () => `A turma ${NM()} fez ${ext(c.n)} anos. Contaram a mesma história do ônibus errado, e pela primeira vez você entrou nela.`,
    () => `Para os ${ext(c.n)} anos da turma, combinaram um jantar chique. Às onze da noite, estavam todos no cachorro-quente da esquina, de roupa boa.`
  ], c) + veioDeLonge(G), c: 'good' };
});
reencontro('am_vinte', 20, 0.55, (G, c) => {
  if (AM.vinte) { const r = AM.vinte(G, c); if (r) return r; } // turma com história de adolescência (adolescencia.js)
  const vivos = naTurma(); if (!vivos.length) return null;
  const s = st(G), volta = c.sm[0] || null;
  if (volta && B.chance(0.6)) { volta.rel = 'amigo'; volta.bond = Math.max(volta.bond || 0, 45); delete s.sm[volta.id]; mk('volta', volta.id); }
  const ps = amigos();
  const t = vary('r20', [
    () => `${Ext(c.n)} anos de turma ${NM()}! ${Vcs(ps)} alugaram uma chácara pra comemorar${c.far.length ? `, e ${nomes(c.far)} ${vieram(c.far)} de longe só pra isso` : ''}. Teve a piada interna de sempre (${piada()}), gente dormindo às dez e um brinde "aos próximos vinte".${volta && volta.rel === 'amigo' ? ` Até ${F(volta)}, que andava sumid${oP(volta)}, apareceu, e chegou antes do gelo.` : ''}`,
    () => !G.royal && !c.far.length && `Festa de ${ext(c.n)} anos da turma: ${lista(ps.filter(p => p !== volta).map(F).concat('você'))}, na mesma mesa de bar onde tudo começou. O bar já trocou de dono, de nome e de cardápio; a turma, só de cabelo.${volta && volta.rel === 'amigo' ? ` Até ${F(volta)}, que andava sumid${oP(volta)}, apareceu e foi recebid${oP(volta)} com um grito.` : ''}`,
    () => G.royal && `${Ext(c.n)} anos de turma ${NM()}, comemorados no salão de baile do palácio: ${lista(ps.map(F).concat('você'))}, a playlist do colégio real e o mordomo jurando que não dançou. Dançou. Tem vídeo.`
  ], { G });
  B.memory(`${Ext(c.n)} anos da turma “${s.nm}”`, '🥂');
  return { t: t + veioDeLonge(G), c: 'good' };
});
reencontro('am_trinta', 30, 0.55, (G, c) => {
  const ps = amigos(); if (!ps.length) return null;
  const s = st(G), mt = c.mt;
  const t = mt.length
    ? `${Ext(c.n)} anos de turma ${NM()}. Na mesa, ${lista(ps.map(F).concat('você'))}, mais grisalhos e mais barulhentos. Teve uma cadeira vazia com um copo cheio, ${mt.length === 1 ? 'pra ' + F(mt[0]) : 'pra ' + nomes(mt)}. O garçom entendeu.${vieramLonge(c.far)}`
    : vary('r30', [
      () => `${Ext(c.n)} anos de turma ${NM()}: ${lista(ps.map(F).concat('você'))}, juntos de novo pra contar as mesmas histórias com detalhes cada vez mais inventados. ${F(ps[0])} jura que a pizza de ${s.y0 + 2} tinha um metro.${vieramLonge(c.far)}`,
      () => `A turma fez ${ext(c.n)} anos e ganhou um álbum de verdade, de papel, montado por ${F(ps[0])}. Na última página, uma foto em branco com a legenda: "a próxima".`,
      () => `${Ext(c.n)} anos de turma ${NM()}. ${F(ps[0])} fez a conta: disseram “vamos marcar” umas novecentas vezes e marcaram umas dez. Esta conta como duas.`
    ], { G });
  B.memory(`${Ext(c.n)} anos da turma “${s.nm}”`, '🥂');
  return { t: (femG(ps) ? t.replace('juntos de novo', 'juntas de novo').replace('mais grisalhos e mais barulhentos', 'mais grisalhas e mais barulhentas') : t) + veioDeLonge(G), c: 'good' };
});
reencontro('am_cinquenta', 50, 0.6, (G, c) => {
  const ps = amigos(); if (!ps.length) return null;
  const s = st(G);
  B.memory(`${Ext(c.n)} anos da turma “${s.nm}”`, '🎖️');
  const atr = c.n - 50;
  return { t: `${atr > 0 ? `Bodas de ouro da turma ${NM()}, comemoradas com ${atr === 1 ? 'um ano' : ext(atr) + ' anos'} de atraso: ${ext(c.n)} anos de grupo.` : `Bodas de ouro da turma ${NM()}: cinquenta anos de grupo.`} ${ps.length === 1 ? `Você e ${F(ps[0])} comemoraram com o bolo que tinha e café sem açúcar, ${B.gpar(ps[0], 'os dois', 'as duas')} rindo da mesma piada de sempre (${piada()})` : `${Vcs(ps)} comemoraram com bolo de padaria, café sem açúcar e a mesma piada de sempre (${piada()})`}. ${c.mt.length ? ` Teve um brinde ${c.mt.length === 1 ? B.gp(c.mt[0], 'pro', 'pra') + ' ' + F(c.mt[0]) : 'pra quem já foi: ' + nomes(c.mt)}.` : ''} ${vary('r50f', [() => 'O neto de alguém filmou. Vai ser o vídeo mais assistido da família.', () => 'Na saída, a despedida foi mais comprida que a festa.', () => 'Alguém propôs repetir no mês que vem, e desta vez marcaram a data.', () => 'Só na rua lembraram da foto.'], { G })}`, c: 'good' };
});

// saudade de quem partiu (1 ou 2 linhas por pessoa, anos depois; divide a vaga de "luto" do ano com o phases.js)
const lutoLivre = G => !(G.ph && G.ph.b && G.ph.b.l === G.me.age) && !mortos().some(p => p.deathYear === G.year || p.deathYear === G.year - 1);
const alvoSaudade = G => {
  const s = st(G), L = [];
  for (const p of mortos()) {
    if (!AMIG.includes(p.rel) && !SUMIU.includes(p.rel)) continue;
    const y = typeof p.deathYear === 'number' ? p.deathYear : null; if (y == null) continue;
    const n = G.year - y, k = s.lu[p.id] | 0;
    if ((k === 0 && n >= 2 && n <= 6) || (k === 1 && n >= 7 && n <= 20)) L.push(p);
  }
  return one(L);
};
ev({
  id: 'am_saudade', min: 20, max: 130, p: 0.3, once: false, icon: '🕯️',
  cond: G => lutoLivre(G) && !!alvoSaudade(G),
  setup: G => { if (!lutoLivre(G)) return null; const p = alvoSaudade(G); if (!p) return null; return { p, k: st().lu[p.id] | 0, n: G.year - p.deathYear, ps: amigos(), G }; },
  fx: (G, c) => {
    const s = st(G), p = c.p;
    const t = c.k === 0 ? vary('sd1', [
      () => c.ps.length && `Faz ${B.anos(c.n)} que ${F(p)} partiu. No churrasco da turma, ainda tem quem guarde o último pedaço de picanha ${pro(p)}. Ninguém come. Ninguém comenta.`,
      () => `Você ouviu no rádio a música que ${F(p)} cantava errado em todo karaokê da turma. Cantou errado também, de propósito.`,
      () => c.ps.length && `No aniversário ${de(p)}, a turma mandou mensagem pra família ${dele(p)}. ${Ele(p)} ia achar isso brega. Ia amar.`,
      () => `Você achou no celular um áudio antigo ${de(p)}, rindo sem parar no dia da piada interna (${piada()}). Ouviu três vezes e ${c.ps.length ? 'mandou no grupo. Ninguém escreveu nada; todo mundo ouviu.' : 'mandou no grupo da turma, que hoje só você lê. Ficou guardado ali, junto com o resto.'}`
    ], c) : vary('sd2', [
      () => c.ps.length && `${F(p)} virou verbo na turma: quando alguém chega atrasado, a turma diz que "deu uma de ${F(p)}". ${Ele(p)} ia rir alto.`,
      () => c.ps.length && `Na foto da turma deste ano ficou um espaço vazio no canto, do jeito que ${F(p)} sempre ficava. Ninguém combinou. Aconteceu.`,
      () => `Você contou pra alguém mais novo uma história ${de(p)}, daquelas da turma. Contou rindo. Foi a primeira vez que doeu menos.`
    ], c);
    if (!t) return null;
    s.lu[p.id] = c.k + 1;
    G.ph = G.ph && typeof G.ph === 'object' ? G.ph : {}; G.ph.b = G.ph.b && typeof G.ph.b === 'object' ? G.ph.b : {}; G.ph.b.l = G.me.age;
    B.stat('hap', c.k === 0 ? -1 : 1);
    return t;
  }
});

// ======================================================================
// AÇÕES NO PERFIL DE QUEM É DA TURMA
// ======================================================================
const churrasco = () => {
  const G = B.G;
  if (!temTurma(G)) return null;
  if (!B.limit('am_churras', 1)) return { t: 'A turma já se reuniu este ano por sua conta. O fígado de todo mundo agradece a pausa.', icon: '🍖' };
  const s = st(G), a = G.me.age, ps = euLonge(G) ? amigos() : perto();
  if (!ps.length) return { t: 'Não tem ninguém da turma por perto pra chamar agora.', icon: '🫂' };
  const c = { ps: ps.slice(0, 4), a: B.pick(ps), G };
  c.b = one(ps.filter(p => p !== c.a));
  let t, icon = '🍖';
  if (euLonge(G)) {
    icon = '📹'; cnt('vc');
    t = vary('ac_video', [
      () => `Você chamou a turma pra uma chamada de vídeo. ${F(c.a)} entrou de dentro do ônibus, ${c.b ? F(c.b) + ' entrou com o bebê de alguém no colo' : 'alguém entrou sem câmera'} e a ligação durou até a bateria de todo mundo pedir arrego.`,
      () => `Chamada de vídeo da turma ${NM()}: cada um com a sua cerveja${a < 18 ? ' (de guaraná)' : ''}, ${vcs(c.ps)} brindaram na tela ao mesmo tempo e alguém derrubou o celular no copo. Valeu como churrasco.`,
      () => `Você marcou uma chamada com a turma e ${F(c.a)} montou um "churrasco virtual": cada um assou alguma coisa na própria casa e mostrou na câmera. A sua linguiça foi eleita a pior. Com justiça.`,
      () => `Chamada de vídeo da turma: ${F(c.a)} esqueceu o microfone ligado e a turma inteira ouviu a discussão sobre quem ia lavar a louça. Viraram juízes. Você votou contra ${ele(c.a)}.`,
      () => `Você chamou a turma pra uma chamada e ficaram duas horas só relembrando: a piada interna de sempre (${piada()}), as viagens, quem ficou careca primeiro. Desligou com saudade e cara de quem riu demais.`,
      () => `Chamada de vídeo da turma ${NM()} no domingo à noite: ${F(c.a)} mostrou a reforma da cozinha cômodo por cômodo, com narração de corretor de imóveis. Ninguém teve coragem de desligar.`,
      () => `Você marcou uma chamada com a turma pra "só dez minutinhos". Foram duas horas e meia, três cafés e uma discussão sobre qual foi o melhor churrasco de todos os tempos. Deu empate técnico.`,
      () => `Na chamada da turma, ${F(c.a)} apareceu de touca de banho e jurou que era moda. ${c.b ? F(c.b) : 'Alguém'} tirou print, e o print virou a foto do grupo por um mês.`,
      () => `Chamada de vídeo da turma: metade travou, a outra metade falou ao mesmo tempo, e mesmo assim deu pra combinar o próximo encontro ao vivo. "Ano que vem, sem falta." Todo ano é sem falta.`
    ], c);
  } else if (a < 18) {
    const qm = B.parents().some(p => p.rel === 'mae' && !p.away) ? 'Sua mãe bancou a pizza' : B.parents().some(p => !p.away) ? 'Seu pai bancou a pizza' : 'Quem cuida de você bancou a pizza';
    t = vary('ac_teen', [
      () => `Você chamou a turma pra um rolê em casa. ${qm}, ${F(c.a)} trouxe o videogame e ${vcs(c.ps)} ficaram acordad${femG(c.ps) ? 'as' : 'os'} até as três da manhã contando história de terror.`,
      () => `Rolê da turma na sua casa: ${qm} e ainda fez pipoca. ${F(c.a)} ganhou todas no videogame e foi ${B.gp(c.a, 'proibido', 'proibida')} de escolher o próximo jogo.`,
      () => `Você chamou a turma pra ver um filme em casa. ${qm}. O filme ninguém viu; a fofoca, todo mundo ouviu.`,
      () => `Rolê da turma na sua casa: ${qm}, ${F(c.a)} trouxe um jogo de tabuleiro e a partida acabou em briga, abraço e revanche marcada.`
    ], c);
  } else if (G.royal) {
    t = vary('ac_real', [
      () => `Você chamou a turma pro palácio. O chef real tentou fazer churrasco e serviu a picanha em fatias de dois milímetros com flor comestível. ${F(c.a)} pediu farofa ao mordomo. O mordomo vai precisar de férias.`,
      () => `Churrasco da turma no jardim real: ${F(c.a)} ensinou a guarda real a virar o espeto sem perder a postura. Os pavões do jardim levaram duas linguiças.`,
      () => `Você chamou a turma pra uma noite de jogos no salão nobre. ${F(c.a)} ganhou o truco contra o embaixador convidado e exigiu "protocolo de campeão". Ganhou uma salva de palmas e um pão de queijo.`,
      () => c.b && `A turma veio pro palácio e ${F(c.b)} descobriu a passagem secreta da biblioteca. Vocês passaram a tarde nela, como no colégio, até a governanta mandar todo mundo pra fora.`,
      () => `Piquenique da turma nos jardins do palácio: toalha xadrez no gramado oficial, ${F(c.a)} dividindo coxinha com o cisne do lago e a guarda real fingindo que estava tudo dentro do protocolo.`
    ], c);
  } else {
    const cost = P$(a >= 68 ? 200 : 350);
    if (!B.pay(cost)) {
      t = vary('ac_sem', [
        () => `Você chamou a turma pra um churrasco, mas o dinheiro só deu pro carvão. Virou churrasco "cada um traz o seu": ${F(c.a)} trouxe frango, ${c.b ? F(c.b) : 'alguém'} trouxe pão de alho, e foi um dos melhores.`,
        () => `Sem dinheiro pra carne, você chamou a turma pra um "churrasco de pão": pão de alho, pão com linguiça e pão com pão. ${F(c.a)} disse que foi gourmet.`
      ], c);
    } else if (a >= 68) {
      t = vary('ac_old', [
        () => `Você chamou a turma pra um almoço em casa (${R$(cost)}): carne macia "por causa da dentadura de alguém", ${F(c.a)} contando a mesma história de sempre e todo mundo rindo como se fosse nova.`,
        () => `Almoço da turma na sua casa: ${F(c.a)} chegou com uma torta, ${c.b ? F(c.b) + ' chegou com a lista de remédios' : 'alguém chegou com a lista de remédios'} e a tarde passou entre o dominó e o cochilo.`,
        () => `Você chamou a turma pra almoçar (${R$(cost)}). ${F(c.a)} pediu a receita do arroz, anotou num guardanapo e perdeu o guardanapo antes da sobremesa. Vai pedir de novo semana que vem.`,
        () => `Almoço da turma ${NM()} na sua casa (${R$(cost)}): ${vcs(c.ps)} olharam o álbum de fotos antigo e discutiram por meia hora em que ano tinha sido a viagem da chuva. Ninguém acertou.`
      ], c);
    } else {
      t = vary('ac_ch', [
        () => `Você chamou a turma pra um churrasco (${R$(cost)}). ${F(c.a)} ficou na churrasqueira, ${c.b ? F(c.b) + ' cuidou da música' : 'alguém cuidou da música'} e você cuidou de reclamar do ponto da carne. Sol, pagode e a mesma piada de sempre.`,
        () => `Churrasco da turma na sua casa (${R$(cost)}). Choveu, todo mundo se espremeu debaixo do toldo e a festa rendeu mais. ${F(c.a)} disse que foi o melhor de todos. Diz isso todo ano.`,
        () => `Você bancou o churrasco da turma (${R$(cost)}). O vizinho reclamou do som às dez, foi convidado às dez e cinco e saiu às duas da manhã abraçado com ${F(c.a)}.`,
        () => `Churrasco na sua casa com a turma ${NM()} (${R$(cost)}): ${F(c.a)} trouxe uma linguiça "artesanal" de procedência duvidosa. Estava ótima. Ninguém pergunta mais nada.`,
        () => c.b && `Churrasco da turma na sua laje (${R$(cost)}): ${F(c.a)} e ${F(c.b)} disputaram a churrasqueira no par ou ímpar, melhor de cinco. Enquanto isso, a carne passou do ponto. Foi servida como "bem passada".`,
        () => `Você chamou a turma (${R$(cost)}) e, pela primeira vez na história, ninguém atrasou. ${F(c.a)} desconfiou tanto que conferiu a data no celular três vezes.`,
        () => `Churrasco da turma (${R$(cost)}): faltou gelo às quatro, sobrou farofa às nove e ${F(c.a)} dormiu na rede com o boné na cara. Um clássico.`,
        () => c.b && `No churrasco que você bancou (${R$(cost)}), ${F(c.b)} inventou um campeonato de dominó valendo a última coxinha de frango. A final durou quarenta minutos e terminou em acusação de roubo.`,
        () => `Churrasco da turma ${NM()} na sua casa (${R$(cost)}): alguém trouxe o violão, faltou quem soubesse tocar, e ${vcs(c.ps)} cantaram a mesma música de sempre, em tons diferentes, até a vizinha bater palma da janela.`
      ], c);
    }
    cnt('ch');
  }
  if (!t) return null;
  bondTodos(c.ps, 4, 8); B.stat('hap', B.rand(4, 6));
  return { t, icon, c: 'good', keep: true };
};
const audio = p => {
  const G = B.G;
  if (!B.limit('am_audio_' + p.id, 1)) return { t: `Você já mandou um áudio enorme pra ${F(p)} este ano. ${Ele(p)} ainda está ouvindo.`, icon: '🎙️' };
  const c = { p, G, longe: longe(p) || euLonge(G) };
  const t = vary('audio', [
    () => `Você mandou um áudio de 5 minutos pra ${F(p)}. Começou com "rapidinho", passou pelo joelho, pela vizinha e por uma receita de bolo e terminou com "enfim, era isso". ${F(p)} respondeu com um de 7.`,
    () => `Seu áudio de 5 minutos pra ${F(p)} tinha quatro minutos de barulho de ônibus e um de desabafo. ${F(p)} ouviu tudo e respondeu: "tô contigo, sempre".`,
    () => `${F(p)} ouviu seu áudio de 5 minutos em velocidade 2x e mesmo assim se emocionou no final. Disse que foi cisco.`,
    () => `Você gravou um áudio de 5 minutos pra ${F(p)}, apagou, gravou de novo e mandou o primeiro. ${F(p)} respondeu: "kkkkkk te amo, doid${B.o()}".`,
    () => c.longe && `Você mandou um áudio de 5 minutos pra ${F(p)}. Com a distância e o fuso, ${ele(p)} ouviu de madrugada e respondeu com um áudio sonolento de 6, que terminava em ronco.`,
    () => G.me.age >= 65 && `Você mandou um áudio de 5 minutos pra ${F(p)} e, no meio, esqueceu o que ia dizer. ${F(p)} respondeu que também não lembrava o que ia responder. Combinaram de se ligar.`,
    () => `Você mandou um áudio de 5 minutos pra ${F(p)} só pra contar uma fofoca. ${F(p)} respondeu em texto: "não ouvi, resume". Você mandou outro áudio, de 6.`,
    () => `Seu áudio de 5 minutos pra ${F(p)} foi interrompido pelo interfone, pelo cachorro e por uma panela no fogo. ${F(p)} disse que foi o melhor podcast da semana.`,
    () => `Você mandou um áudio de 5 minutos pra ${F(p)} lembrando de uma história da turma. No fim, ${ele(p)} respondeu: "não foi assim que aconteceu" e mandou a versão ${dele(p)}, de 9 minutos.`
  ], c);
  B.bond(p, B.rand(4, 8)); B.stat('hap', 2);
  return { t, icon: '🎙️', c: 'good', keep: true };
};
const convidaPad = p => {
  const G = B.G, s = st(G), nv = B.npcs('noivo')[0];
  if (!nv) return { t: 'Não tem casamento marcado. Ainda.', icon: '💍' };
  if (s.pad.includes(p.id)) return { t: `${F(p)} já é ${B.gp(p, 'padrinho', 'madrinha')} do seu casamento e já está ensaiando o discurso.`, icon: '💐' };
  if (s.pad.length >= 4) return { t: 'Você já tem quatro padrinhos da turma. Mais um e o altar não comporta.', icon: '💐' };
  if (!B.limit('am_pad_' + p.id, 1)) return { t: 'Calma: um convite por ano, que padrinho também precisa de tempo pra se emocionar.', icon: '💐' };
  s.pad.push(p.id); s.padP = nv.id;
  B.bond(p, B.rand(8, 12)); B.stat('hap', 3);
  const pad = B.gp(p, 'padrinho', 'madrinha'), c = { p, nv, pad };
  const t = vary('pad', [
    () => `Você chamou ${F(p)} pra ser ${pad} do seu casamento com ${F(nv)}. ${F(p)} gritou tão alto que o vizinho mandou mensagem perguntando se estava tudo bem.`,
    () => `${F(p)} aceitou ser ${pad} antes de você terminar a frase e já mandou no grupo ${NM()}: "SEGURA ESSE DISCURSO".`,
    () => `Você entregou o convite de ${pad} pra ${F(p)} dentro de uma caixinha com bombom. ${F(p)} chorou, comeu o bombom e chorou de novo.`,
    () => longe(p) && `Você convidou ${F(p)} por vídeo pra ser ${pad}. ${F(p)} já está vendo passagem ${deLugar(p)} e jurou que não perde por nada.`
  ], c);
  return { t, icon: '💐', c: 'good', keep: true };
};
B.addMenu('person', {
  id: 'am_person', order: 32, min: 13,
  cond: (G, p) => !!p && p.alive && temTurma(G) && isMembro(p) && AMIG.includes(p.rel),
  item: (G, p) => {
    const out = [{ h: `Turma “${G.am.nm}”` }];
    const a = G.me.age, lg = euLonge(G);
    const chUsed = B.used('am_churras');
    if (a >= 13) out.push({ icon: lg ? '📹' : '🍖', t: lg ? 'Chamar a turma pra uma chamada de vídeo' : a < 18 ? 'Chamar a turma pra um rolê' : a >= 68 ? 'Chamar a turma pra um almoço' : 'Chamar a turma pra um churrasco', s: chUsed ? 'Já rolou este ano' : lg || a < 18 || G.royal ? 'A turma toda' : R$(P$(a >= 68 ? 200 : 350)), dis: !!chUsed, fn: chUsed ? null : () => UI().act(churrasco) });
    if (a >= 11 && p.age >= 11) { const u = B.used('am_audio_' + p.id); out.push({ icon: '🎙️', t: 'Mandar áudio de 5 minutos', s: u ? 'Já mandou este ano' : (longe(p) ? `${B.gp(p, 'Ele', 'Ela')} mora ${emLugar(p)}` : 'Começa com "rapidinho"'), dis: !!u, fn: u ? null : () => UI().act(() => audio(p)) }); }
    const nv = B.npcs('noivo')[0];
    if (nv && a >= 18 && nv.id !== p.id && p.age >= 14) {
      const s = st(G), ja = s.pad.includes(p.id), pad = B.gp(p, 'padrinho', 'madrinha');
      out.push(ja ? { icon: '💐', t: `${B.cap(pad)} do seu casamento`, s: `Casamento com ${F(nv)}`, dis: true } : { icon: '💐', t: `Convidar pra ser ${pad}`, s: `Casamento com ${F(nv)}`, fn: () => UI().act(() => convidaPad(p)) });
    }
    return out.length > 1 ? out : null;
  }
});

// ======================================================================
// CASAMENTO: os padrinhos da turma entram na festa ("Marcar o casamento", people.js + vidaados.js)
// ======================================================================
// n: nome de quem discursa (completo se tiver o mesmo nome do par)
const DISCURSO = [
  (x, n) => `${n} fez o discurso inteiro sobre a piada interna da turma (${piada()}). Metade dos convidados riu; a outra metade pediu explicação.`,
  (x, n) => `${n} chorou do "sim" até o bolo e saiu em todas as fotos com o nariz vermelho.`,
  (x, n) => `${n} quase perdeu as alianças e achou no último segundo, no bolso do paletó errado.`,
  (x, n) => `${n} puxou a música da cordinha e a festa nunca mais foi a mesma.`
];
const casamentoTxt = (G, p) => {
  const s = st(G);
  if (s.wd[p.id] != null) return '';
  s.wd[p.id] = G.year;
  const pads = s.padP === p.id ? s.pad.map(id => B.npc(id)).filter(x => x && x.alive && AMIG.includes(x.rel)) : [];
  s.pad = []; s.padP = null;
  mk('casei', p.id, pads.length ? pads[0].id : 0);
  if (pads.length) s.mpad = pads.map(x => x.id).slice(0, 4);
  pads.forEach(x => B.bond(x, 5));
  const ps = amigos();
  let w = null; try { const VD = B.sys.vidaados; if (VD && VD.rec) w = VD.rec(p).w; } catch (e) { w = null; }
  if (isMembro(p)) return `Casamento dentro da turma ${NM()}: ${ps.length ? nomes(ps) + ' disseram que sempre souberam.' : 'a turma sempre soube.'}`;
  if (pads.length) {
    const titulo = pads.length === 1 ? B.gp(pads[0], 'Seu padrinho', 'Sua madrinha') : fem3(pads) ? 'Suas madrinhas' : 'Seus padrinhos';
    const nn = x => (x.first === p.first ? B.name(x) : F(x)), quem = B.pick(pads);
    return `${titulo}: ${lista(pads.map(nn))}, da turma ${NM()}${w === 0 ? `, ${pads.length === 1 ? 'testemunha' : 'testemunhas'} no cartório` : ''}. ${B.pick(DISCURSO)(quem, nn(quem))}`;
  }
  if (!ps.length) return '';
  const aqui = ps.filter(B.perto);
  if (!aqui.length) return B.freshPick('am_casa_l', [`A turma ${NM()} mandou um vídeo de parabéns com todo mundo falando ao mesmo tempo.`, `De longe, a turma ${NM()} acompanhou o casamento por chamada de vídeo e aplaudiu três segundos atrasada.`]);
  if (w === 0) return `${nomes(aqui.slice(0, 2))}, da turma ${NM()}, ${aqui.length === 1 ? 'foi a testemunha' : 'foram as testemunhas'}${B.freshPick('am_teste', [', e o almoço depois virou festa.', '. Uma caneta falhou na hora de assinar, e a do juiz de paz sumiu no fim.', '. Assinaram, choraram e perguntaram onde ia ser o almoço, nessa ordem.'])}`;
  return B.freshPick('am_casa_f', [`A turma ${NM()} ocupou a mesa do fundo e foi a última a ir embora.`, `A turma ${NM()} pediu a mesma música três vezes. Na terceira, o DJ entregou o microfone.`, `Na foto oficial, a turma ${NM()} aparece inteira, e só uma pessoa está olhando para a câmera.`]);
};
{
  const PE = B.sys.people;
  if (PE && typeof PE.wedding === 'function' && !PE.wedding._am) {
    const w0 = PE.wedding;
    const w = async function (p) {
      const res = await w0.apply(this, arguments);
      try {
        const G = B.G;
        if (G && temTurma(G) && p && p.rel === 'conjuge' && res && typeof res === 'object' && typeof res.t === 'string') { const x = casamentoTxt(G, p); if (x) res.t += ' ' + x; }
      } catch (e) { console.error('am wedding', e); }
      return res;
    };
    w._am = true; if (w0._vd) w._vd = true;
    PE.wedding = w;
  }
}

// ======================================================================
// TELA "MINHA TURMA DE AMIGOS" (Pessoas)
// ======================================================================
B.css(`
.am-top{margin:4px 2px 10px;padding:12px 14px;background:var(--card);border:2px solid var(--ink);border-radius:var(--r);text-align:center}
.am-nm{font:600 21px/1.2 var(--f-t);color:var(--tx)}
.am-sub{margin-top:3px;font-size:13px;font-weight:700;color:var(--tx2)}
.am-pj{margin-top:8px;font-size:14px;color:var(--tx);font-style:italic}
`);
const MK = {
  f: () => ['🫂', 'Nasceu a turma'],
  cas: m => m[2] && [ '💐', `${F(m[2])} casou` ],
  casei: m => m[2] && ['💒', `Você casou com ${F(m[2])}` + (m[3] ? ` · ${B.gp(m[3], 'padrinho', 'madrinha')}: ${F(m[3])}` : '')],
  lg: m => m[2] && ['🧳', `${F(m[2])} se mudou`],
  voltou: m => m[2] && ['🛬', `${F(m[2])} voltou pra ficar`],
  some: m => m[2] && ['👻', `${F(m[2])} sumiu do grupo`],
  volta: m => m[2] && ['🔁', `${F(m[2])} voltou pro grupo`],
  novo: m => m[2] && ['🆕', `${F(m[2])} entrou pra turma`],
  racha: m => m[2] && m[3] && ['💥', `A turma rachou: ${F(m[2])} × ${F(m[3])}`],
  paz: m => m[2] && m[3] && ['🕊️', `${F(m[2])} e ${F(m[3])} fizeram as pazes`],
  bb: m => m[2] && ['🍼', `${F(m[2])} teve o primeiro bebê da turma`],
  bbeu: m => m[2] && ['🍼', `Primeiro bebê da turma: ${F(m[2])}, ${B.gp(m[2], 'seu filho', 'sua filha')}`],
  doe: m => m[2] && ['🏥', `${F(m[2])} adoeceu` + (m[2].alive ? ' e se recuperou' : '')],
  r10: () => ['📸', 'Dez anos de turma'], r20: () => ['🥂', 'Vinte anos de turma'], r30: () => ['🥂', 'Trinta anos de turma'], r40: () => ['🥂', 'Quarenta anos de turma'], r50: () => ['🎖️', 'Cinquenta anos de turma'],
  mor: m => m[2] && ['🕯️', `${F(m[2])} partiu`],
  ult: () => ['🕯️', `Você ficou sendo ${B.g('o último', 'a última')} da turma`]
};
const mkItem = m => {
  const f = MK[m[1]]; if (!f) return null;
  const mm = m.slice(); if (mm[2]) { const p = B.npc(mm[2]); if (!p) return null; mm[2] = p; }
  if (mm[3]) { const q = B.npc(mm[3]); mm[3] = q || null; }
  let r = null; try { r = f(mm); } catch (e) { r = null; }
  return r ? { icon: r[0], t: r[1], s: String(m[0]) } : null;
};
const rowVivo = (G, p) => {
  const s = st(G), bits = [];
  bits.push(PAR.includes(p.rel) ? B.relName(p) : B.relName(p));
  bits.push(B.anos(p.age));
  if (longe(p)) bits.push('mora ' + emLugar(p));
  if (s.pad.includes(p.id)) bits.push(B.gp(p, 'padrinho', 'madrinha') + ' do seu casamento');
  else if (Array.isArray(s.mpad) && s.mpad.includes(p.id)) bits.push(B.gp(p, 'foi seu padrinho', 'foi sua madrinha'));
  return { av: p, t: B.name(p), s: bits.join(' · '), meter: { v: p.bond ?? 50 }, go: true, fn: () => UI().push(() => B.sys.people.viewPerson(p.id)) };
};
const viewTurma = () => {
  const G = B.G, s = st(G);
  if (!s.nm) return { title: 'Minha turma de amigos', items: [
    { empty: G.me.age < 15 ? 'Turma de verdade costuma nascer lá pelos 12 anos. Até lá, é amizade de recreio.' : 'Ainda não rolou uma turma. Amizade de verdade às vezes demora: faça amigos e cuide deles, que ela aparece.' },
    { icon: '🤝', t: 'Fazer amigos', s: 'Conhecer gente nova', fn: () => UI().act(B.sys.people.makeFriend) }
  ] };
  const items = [];
  const vivos = naTurma(), sm = sumidos(), mt = mortos(), fora = membros().filter(p => p.alive && !AMIG.includes(p.rel) && !PAR.includes(p.rel) && !SUMIU.includes(p.rel));
  items.push({ h: 'Na turma', r: String(vivos.length + 1) });
  items.push({ icon: G.me.g === 'f' ? '🙋‍♀️' : '🙋‍♂️', t: 'Você', s: `Na turma desde ${s.y0}` });
  vivos.forEach(p => items.push(rowVivo(G, p)));
  if (sm.length || fora.length) {
    items.push({ h: 'Afastados' });
    sm.forEach(p => items.push({ av: p, t: B.name(p), s: `Sumiu do grupo${s.sm[p.id] ? ' em ' + s.sm[p.id] : ''} · ${B.anos(p.age)}`, go: true, fn: () => UI().push(() => B.sys.people.viewPerson(p.id)) }));
    fora.forEach(p => items.push({ av: p, t: B.name(p), s: `${B.relName(p)} · fora da turma`, go: true, fn: () => UI().push(() => B.sys.people.viewPerson(p.id)) }));
  }
  if (mt.length) {
    items.push({ h: 'Saudades', r: String(mt.length) });
    mt.forEach(p => items.push({ av: p, t: B.name(p), s: `✝ ${B.anos(p.deathAge ?? p.age)}${typeof p.deathYear === 'number' ? ' · partiu em ' + p.deathYear : ''}`, go: true, fn: () => UI().push(() => B.sys.people.viewPerson(p.id)) }));
  }
  const n = s.n, rit = [];
  if (n.ch) rit.push({ icon: '🍖', t: 'Churrascos', r: String(n.ch) });
  if (n.as) rit.push({ icon: '🎁', t: 'Amigos secretos', r: String(n.as) });
  if (n.vg) rit.push({ icon: '🏖️', t: 'Viagens da turma', r: String(n.vg) });
  if (n.an || n.es) rit.push({ icon: '🎂', t: 'Aniversários', s: `${n.an | 0} lembrados · ${n.es | 0} esquecidos` });
  if (n.vc) rit.push({ icon: '📹', t: 'Chamadas de vídeo', r: String(n.vc) });
  if (n.ca) rit.push({ icon: '✉️', t: 'Cartas da turma', r: String(n.ca) });
  items.push({ h: 'Rituais' });
  if (rit.length) items.push(...rit); else items.push({ empty: 'Os rituais da turma estão começando. Churrasco, amigo secreto e viagem vêm com o tempo.' });
  const ms = s.mk.slice().reverse().map(mkItem).filter(Boolean).slice(0, 14);
  items.push({ h: 'Marcos' }, ...(ms.length ? ms : [{ empty: 'A história da turma está só começando.' }]));
  if (G.me.age >= 13 && !G.prison) {
    items.push({ h: 'Este ano' });
    const u = B.used('am_churras'), lg = euLonge(G);
    if (vivos.length) items.push({ icon: lg ? '📹' : '🍖', t: lg ? 'Chamar a turma pra uma chamada de vídeo' : G.me.age < 18 ? 'Chamar a turma pra um rolê' : G.me.age >= 68 ? 'Chamar a turma pra um almoço' : 'Chamar a turma pra um churrasco', s: u ? 'Já rolou este ano' : 'A turma toda', dis: !!u, fn: u ? null : () => UI().act(churrasco) });
    items.push({ icon: '✏️', t: 'Renomear o grupo', s: `Hoje: “${s.nm}”`, fn: () => UI().act(renomear) });
  }
  const ida = G.year - s.y0, sub = `Desde ${s.y0} · ${ida < 1 ? 'grupo novinho' : B.anos(ida) + ' de grupo'} · turma ${ORI[s.ori] || 'de sempre'}`;
  const top = `<div class="am-top"><div class="am-nm">💬 ${esc(s.nm)}</div><div class="am-sub">${esc(sub)}</div><div class="am-pj">😂 Piada interna: ${esc(piada())}</div></div>`;
  if (AM.extra) AM.extra(G, items); // lugar, código, arcos e a lata (adolescencia.js)
  return { title: 'Minha turma de amigos', top, items };
};
const renomear = async () => {
  const G = B.G, s = st(G);
  if (!s.nm) return null;
  if (!B.limit('am_nome', 2)) return { t: 'Chega de trocar o nome do grupo este ano: ninguém sabe mais em qual conversa está.', icon: '✏️' };
  const v = await UI().ask('Nome do grupo', 'Como a turma vai se chamar no ZapZap?', s.nm, { icon: '💬', max: 28 });
  const n = String(v || '').replace(/[<>"“”]/g, '').trim().slice(0, 28);
  if (!n || n === s.nm) return null;
  s.nm = n; zapNome(G, n, null);
  const a = one(amigos());
  return { t: `Você mudou o nome do grupo para “${n}”. ${a ? F(a) + ' reclamou por dez minutos e depois mudou a foto do grupo pra combinar.' : 'Ninguém reclamou. Ninguém respondeu, também.'}`, icon: '✏️', keep: true };
};
B.addMenu('people', {
  id: 'am', order: 14, min: 12, top: true,
  cond: G => temTurma(G) || G.me.age >= 26,
  item: G => {
    const s = st(G);
    if (!s.nm) return { icon: '🫂', t: 'Minha turma de amigos', s: 'Ainda não rolou uma turma', go: true, fn: () => UI().push(viewTurma) };
    const n = naTurma().length + 1;
    return { icon: '🫂', t: 'Minha turma de amigos', s: `“${s.nm}” · ${n === 1 ? 'só você agora' : n + ' na turma'}`, go: true, fn: () => UI().push(viewTurma) };
  }
});

// ======================================================================
// TELA DE MORTE
// ======================================================================
B.DEATH.push({ id: 'am', order: 84, html: G => {
  const s = G && G.am; if (!s || !s.nm) return '';
  const ms = (s.ids || []).map(id => G.npcs.find(p => p.id === id)).filter(Boolean);
  const vivos = ms.filter(p => p.alive && (AMIG.includes(p.rel) || PAR.includes(p.rel))), mt = ms.filter(p => !p.alive);
  const n = s.n || {}, rit = [n.ch ? `${n.ch} ${n.ch === 1 ? 'churrasco' : 'churrascos'}` : '', n.as ? `${n.as} ${n.as === 1 ? 'amigo secreto' : 'amigos secretos'}` : '', n.vg ? `${n.vg} ${n.vg === 1 ? 'viagem' : 'viagens'}` : ''].filter(Boolean);
  const anos = Math.max(0, ((G.dead && G.dead.year) || G.year) - (s.y0 || G.year));
  const t = `🫂 <b>A turma “${esc(s.nm)}”</b>: ${anos < 1 ? 'menos de um ano' : B.anos(anos)} de grupo${rit.length ? ', ' + esc(lista(rit)) : ''}.` +
    (vivos.length ? ` ${vivos.length === 1 ? 'Ficou' : 'Ficaram'}: ${esc(nomes(vivos))}.` : '') + (mt.length ? ` ${mt.length === 1 ? 'Foi' : 'Foram'} antes: ${esc(nomes(mt))}.` : '');
  return `<div class="zap-death">${t}</div>`;
} });

// ======================================================================
// LEGADO: a turma de quem partiu vai ao velório; herdeiro adulto já chega com a turma dele
// ======================================================================
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !G || !G.me || !old) return;
  try {
    const so = old.am;
    if (so && so.nm && Array.isArray(so.ids) && Array.isArray(old.npcs)) {
      const look = id => old.npcs.find(p => p.id === id) || null;
      const vivos = so.ids.map(look).filter(p => p && p.alive && AMIG.includes(p.rel));
      const quem = old.me.g === 'f' ? 'sua mãe' : 'seu pai', dq = old.me.g === 'f' ? 'da sua mãe' : 'do seu pai';
      const gi = ((G.gen || 2) - 2) % 3, um = vivos.length === 1;
      if (vivos.length) B.log(`${[`Da turma “${so.nm}”, ${nomes(vivos)} ${vieram(vivos)} ao velório ${dq}. ${um ? 'Contou' : 'Contaram'} histórias que você nunca tinha ouvido, e uma delas envolvia ${piadaDe(so, look)}.`, `No velório ${dq}, ${nomes(vivos)}, da turma “${so.nm}”, ${um ? 'ficou' : 'ficaram'} do lado do café. Lá pelas tantas o assunto virou ${piadaDe(so, look)}, e metade da sala teve que rir baixinho.`, `Na saída do velório ${dq}, ${nomes(vivos)} ${um ? 'pôs' : 'puseram'} na sua mão uma foto velha: a turma “${so.nm}” inteira, e ninguém olhando para a câmera.`][gi]}${G.me.age < 10 ? ` E ainda ${um ? 'te deu' : 'te deram'} um pacote de bala escondido.` : ''}`);
      else if (so.ids.length >= 3) B.log(gi ? `Entre as flores do velório ${dq} tinha um vaso pequeno, com um cartão: “Guarda o meu lugar. Turma ${so.nm}”. ${so.ids.some(id => (look(id) || {}).alive) ? 'A floricultura disse que foi pago em moeda, por alguém com pressa.' : 'Da turma, não tinha sobrado ninguém para mandar. A floricultura disse que estava pago havia anos.'}` : `No velório ${dq} chegou uma coroa de flores com a faixa: "Da turma ${so.nm}". Ninguém sabe quem mandou: ${so.ids.some(id => (look(id) || {}).alive) ? 'fazia anos que a turma tinha perdido o contato' : 'a turma inteira já tinha ido antes'}. Você prefere acreditar que ${quem} deixou encomendada, só pra ter a última palavra.`);
    }
    // herdeiro adulto: a turma dele já existe
    if (G.me.age >= 20 && G.me.age <= 80 && !temTurma(G)) {
      evita = (so && so.nm) || '';
      let ps; try { ps = formar(G, 'legado').ps; } finally { evita = ''; }
      // aniversários da turma que já passaram (ela existe há anos) não são comemorados agora
      const k = G.year - G.am.y0; for (const [id, n] of ANIV) if (n <= k + 1) G.evDone[id] = G.me.age;
      B.log([`A sua turma de sempre, “${G.am.nm}” (${nomes(ps)}), apareceu inteira pra te dar um abraço nesse dia difícil. Tem coisa que só amigo de longa data sabe fazer: ficar em silêncio do seu lado.`, `A sua turma, “${G.am.nm}” (${nomes(ps)}), levou você para casa depois de tudo, lavou a louça da semana e foi embora sem esperar obrigado.`, `No grupo da sua turma, “${G.am.nm}” (${nomes(ps)}), ninguém soube o que escrever. Meia hora depois estava todo mundo no seu portão.`, `“${G.am.nm}”, a sua turma (${nomes(ps)}), ocupou uma fileira inteira do velório e não disse uma frase pronta. Alguém trouxe um lanche que ninguém tinha pedido. Acabou em cinco minutos.`][((G.gen || 2) - 2) % 4], 'good');
    }
  } catch (e) { console.error('am legado', e); }
}, 60);

// ======================================================================
// GANCHOS EM EVENTOS DE OUTROS PACOTES (wrappers em tempo de execução, encadeados)
// ======================================================================
const EV = id => B.EVENTS.find(e => e && e.id === id);
// tag: um wrapper de cada tipo por evento (dá pra ter a troca de amigo e a checagem de presença no mesmo evento)
const wrapSetup = (id, f, tag = 's', semTurma) => {
  const e = EV(id), k = '_am_' + tag; if (!e || e[k]) return;
  const s0 = e.setup;
  e.setup = function (G) { const c = s0 ? s0.apply(this, arguments) : {}; if (!c || !G || !(semTurma || temTurma(G))) return c; try { return f(G, c); } catch (er) { console.error('am ' + id, er); return c; } };
  e[k] = true;
};
const afterChoice = (id, re, f) => {
  const e = EV(id); if (!e || !Array.isArray(e.choices)) return;
  for (const ch of e.choices) {
    if (!ch || typeof ch.fx !== 'function' || ch._am || !re.test(typeof ch.t === 'function' ? String(ch.t) : String(ch.t || ''))) continue;
    const fx0 = ch.fx;
    ch.fx = function (G, c) { const res = fx0.apply(this, arguments); try { if (G && temTurma(G)) f(G, c, res); } catch (er) { console.error('am ' + id, er); } return res; };
    ch._am = true;
  }
};
const wrapFx = (id, f) => {
  const e = EV(id); if (!e || typeof e.fx !== 'function' || e._amF) return;
  const f0 = e.fx;
  e.fx = function (G) { const r = f0.apply(this, arguments); try { return G && temTurma(G) ? f(G, r) : r; } catch (er) { console.error('am ' + id, er); return r; } };
  e._amF = true;
};
const andCond = (id, f) => {
  const e = EV(id); if (!e || e._amC) return;
  const c0 = e.cond;
  const w = function (G) { if (!f(G)) return false; return !c0 || c0.apply(this, arguments); };
  w.toString = () => String(c0 || '') + '\n' + String(f);
  e.cond = w; e._amC = true;
};
// troca o amigo sorteado por alguém da turma (com a mesma restrição); se o sorteado da turma não serve, troca ou cancela
const trocaAmigo = (G, c, key, ok, prob) => {
  const f = c[key];
  const cand = euLonge(G) ? [] : amigos().filter(p => p !== f && !longe(p) && ok(p));
  if (f && isMembro(f) && !ok(f)) { if (!cand.length) return null; c[key] = B.pick(cand); return c; }
  if (cand.length && (!f || !isMembro(f)) && B.chance(prob)) c[key] = B.pick(cand);
  return c;
};
const PRESENCA = ['ya_crossfit', 'ya_cha_bebe', 'ya_festa_1ano', 'md_pescaria', 'md_sitio', 'rz_mudanca_amigo', 'rl_dupla_encontro', 'rl_amigo_mudanca', 'rl_encontro_cegas', 'rl_amigo_termino', 'rl_cha_revelacao', 'rl_pedido_flashmob', 'rl_despedida_solteiro', 'gr_maratona', 'ph_p_conta', 'a_amigo_internado', 'k_matar_aula', 'rl_viagem_grupo', 'ya_traje_padrinhos', 'a_padrinho'];
const npcsDe = c => Object.values(c || {}).filter(v => v && typeof v === 'object' && v.id && typeof v.alive === 'boolean');
const ganchos = () => {
  // convites de casamento de amigos: alguém da turma que ainda não casou
  for (const id of ['a_padrinho', 'ya_traje_padrinhos']) {
    wrapSetup(id, (G, c) => {
      const r = trocaAmigo(G, c, 'f', p => p.age >= 20 && st(G).cas[p.id] == null, 0.7); if (!r) return null;
      if (isMembro(r.f)) { st(G).cas[r.f.id] = G.year; mk('cas', r.f.id); }
      return r;
    });
  }
  afterChoice('a_padrinho', /^Aceitar/, (G, c) => { if (c && c.f && isMembro(c.f)) { const s = st(G); s.fpad = (Array.isArray(s.fpad) ? s.fpad : []).concat(c.f.id).slice(-6); } });
  // amigo que se muda para fora (adults.js)
  wrapSetup('a_amigo_exterior', (G, c) => {
    const r = trocaAmigo(G, c, 'f', p => !longe(p) && p.age >= 22 && (!B.sys.home || !B.sys.home.perto || B.sys.home.perto(G, p)), 0.6); if (!r || longe(r.f)) return null;
    if (r.f && typeof r.l === 'string') { st(G).lg[r.f.id] = [r.l.replace(/^pr[ao] /, ''), 1, G.year]; if (isMembro(r.f)) { st(G).n.lg = (st(G).n.lg | 0) + 1; mk('lg', r.f.id); } } // vale também para quem não é da turma: não volta para o churrasco do mês seguinte
    return r;
  }, 's', true);
  // bebê de amigo (young.js): o primeiro da turma fica registrado
  wrapSetup('ya_amigo_bebe', (G, c) => {
    const r = trocaAmigo(G, c, 'f', p => !st(G).bb.includes(p.id) && p.age >= 20 && p.age <= 46, 0.6); if (!r) return null;
    if (isMembro(r.f)) { const s = st(G); if (!s.bb.length && !s.bb0 && !temFilho()) mk('bb', r.f.id); s.bb.push(r.f.id); }
    return r;
  });
  // viagem dos amigos (relations.js): a turma que viaja é a sua
  wrapSetup('rl_viagem_grupo', (G, c) => {
    const ps = B.shuffle(perto()); if (ps.length >= 2 && B.chance(0.8) && !euLonge(G)) { c.a = ps[0]; c.b = ps[1]; }
    return c;
  });
  afterChoice('rl_viagem_grupo', /organiza/, (G, c, res) => { if (res && res.c === 'good' && c && isMembro(c.a)) cnt('vg'); });
  // Dia do Amigo e amigo no hospital: de preferência alguém da turma
  wrapSetup('hol_amigo', (G, c) => trocaAmigo(G, c, 'f', () => true, 0.7) || c);
  wrapSetup('a_amigo_internado', (G, c) => trocaAmigo(G, c, 'f', p => p.age >= 60, 0.7) || c);
  // "o último da turma" do colégio (old.js) não repete o da sua turma de amigos
  // eventos que pedem o amigo do lado (mudança, maratona, chá de bebê...): quem da turma mora longe, ou você longe da turma, não aparece
  for (const id of PRESENCA) wrapSetup(id, (G, c) => (npcsDe(c).some(p => AMIG.includes(p.rel) && (longe(p) || (isMembro(p) && euLonge(G)))) ? null : c), 'perto', true);
  // pedido, despedida de solteiro e lista de presentes: só pra quem da turma ainda não casou (e quem vai casar fica registrado)
  for (const [id, casa] of [['rl_pedido_flashmob', 0], ['rl_despedida_solteiro', 1], ['ya_lista_presentes', 1]]) wrapSetup(id, (G, c) => {
    const m = npcsDe(c).find(p => isMembro(p) && AMIG.includes(p.rel)); if (!m) return c;
    const s = st(G); if (s.cas[m.id] != null) return null;
    if (casa) { s.cas[m.id] = G.year; mk('cas', m.id); }
    return c;
  }, 'sol');
  // vale também para o amigo de fora da turma: quem já casou não noiva outra vez anos depois, nem termina "o namoro" (relations.js)
  for (const id of ['a_padrinho', 'ya_traje_padrinhos', 'rl_pedido_flashmob', 'rl_despedida_solteiro', 'ya_lista_presentes']) wrapSetup(id, (G, c) => {
    const p = npcsDe(c).find(x => AMIG.includes(x.rel)); if (!p) return c;
    if (p.cz == null) p.cz = G.year; else if (G.year - p.cz > 2) return null;
    return c;
  }, 'cz', true);
  // bebê de amigo: fica registrado quem da turma tem filho (e quem foi o primeiro)
  for (const id of ['ya_cha_bebe', 'ya_festa_1ano', 'rl_padrinho_batismo']) wrapSetup(id, (G, c) => {
    const f = c.f || c.s, m = f && isMembro(f) && AMIG.includes(f.rel) ? f : null; if (!m || c.k) return c;
    const s = st(G); if (!s.bb.includes(m.id)) { if (!s.bb.length && !s.bb0 && !temFilho()) mk('bb', m.id); s.bb.push(m.id); }
    return c;
  }, 'bb');
  // indicação de emprego "aqui perto" (phases.js): quem da turma mora longe passa a vez pra quem está perto
  wrapSetup('ph_vaga', (G, c) => { if (c.p && isMembro(c.p) && (longe(c.p) || euLonge(G))) { const q = one(euLonge(G) ? [] : perto()); if (q) c.p = q; } return c; }, 'perto');
  andCond('ol_ultimo_turma', G => !(G.am && G.am.ult));
  // reencontro da turma do colégio não cai no mesmo ano do aniversário da sua turma de amigos
  for (const id of REUNIAO) wrapSetup(id, (G, c) => (G.am && G.am.rY === G.year ? null : c));
  // "o grupo dos amigos foi renomeado de Rolê": o grupo tem nome, e é o da turma
  wrapFx('ya_noivados', (G, r) => (typeof r === 'string' && r.includes('"Rolê"') ? `Mais um noivado na turma. No grupo ${NM()}, alguém sugeriu trocar o nome pra "Lista de Casamentos". Quase passou.` : r));
};
ganchos();
B.on('newLife', () => ganchos(), 6);

// exposto para testes e outros pacotes
AM.state = st;
AM.reencontro = (id, n, p, fx) => { ANIV.push([id, n]); return reencontro(id, n, p, fx); };
AM.membros = membros;
AM.amigos = amigos;
AM.isMembro = isMembro;
AM.view = viewTurma;
AM.acts = { churrasco, audio, convidaPad, renomear };
AM._qa = { formar: (G = B.G) => { const r = formar(G); B.log(textoFormacao(G, r.ps, r.novos), 'good'); return r; }, despedida: (G = B.G) => despedida(G, st(G)), sync: (G = B.G) => sync(G, st(G)), casamentoTxt };
})();
