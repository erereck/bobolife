/* BoboLife — Política de verdade (prefixo pl_, estado G.pl): campanha com santinho, jingle, vice e debate; noite da apuração;
   gabinete com três forças (povo, plenário e imprensa); promessas que voltam para cobrar; obras; crises; presidência;
   e a cidade que você deixou, desenhada em SVG, com a sua estátua de nariz errado, que o herdeiro ainda visita.
   Os cargos, as idades e os limites de mandato continuam em special.js (SP.OFFICES); G.career.pol guarda o que sempre guardou
   (party, office, termLeft, pop, terms, corrupt, ran, consec, endY, endOff) e a aprovação do povo É G.career.pol.pop.
   Sátira sem lado: partidos, números, nomes e apelidos são inventados. Números de partido começam com zero de propósito:
   nenhum partido de verdade tem número assim. */
'use strict';
(function () {
const B = window.B;
const SP = B.sys.special;
if (!SP || !SP.OFFICES) return;
const PL = B.sys.politica = {};
const UI = () => B.ui;
const esc = s => B.esc(String(s ?? ''));
const P$ = x => B.price(x);
const cap = B.cap;
const rand = B.rand, chance = B.chance, pick = B.pick, clamp = B.clamp;
const fp = (k, a) => B.freshPick('pl_' + k, a);
const val = (f, ...a) => (typeof f === 'function' ? f(...a) : f);
const lista = a => (a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const low1 = s => (/^Ficha Limpa/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

// ======================================================================
// ESTADO — G.pl (compacto; criado só para quem entra na política)
//   c, i: plenário e imprensa (0-100) · gb: gabinete [{ n, g, j função, d defeito, y }] · vi: vice { n, g, d, id?, er? }
//   m: mandato em curso { o cargo, y0, c cidade, n decisões suas no ano, q papéis na mesa, qy ano da mesa, ap aprovação na posse }
//   pr: promessas [{ k, o, y, s 0 aberta | 1 cumprida | 2 quebrada, p progresso }]
//   ob: obras [{ k, y, s 0 em obras | 1 pronta | 2 abandonada | 3 inaugurada sem acabar, f anos que faltam, o cargo, c cidade, q -1 superfaturada | 0 | 1 caprichada }]
//   h: mandatos [{ o, a, b, p aprovação, f fim }] · el: eleições [[ano, cargo, ganhou, %]] · ap: apelido · us: decisões já vistas
//   k: marcas de decisões { marca: ano } · cp: campanha aberta · cpi: { y, m } · tr: dinheiro desviado (em reais de hoje) · ine: inelegível até
//   es: estátua { y, nz nariz, r restaurações, c cidade } · sc: escola { y, n nome na fachada } · lc: ano da última crise
//   hx: o que a geração anterior deixou { n, g, av, o, b, ob, es, sc, ap, c, im }
// ======================================================================
const pol = (G = B.G) => (G && G.career && G.career.pol) || null;
const st = PL.st = (G = B.G) => {
  let s = G.pl;
  if (!s || typeof s !== 'object') s = G.pl = { v: 1 };
  if (s.c == null) s.c = 50;
  if (s.i == null) s.i = 50;
  ['gb', 'pr', 'ob', 'h', 'el', 'us'].forEach(k => { if (!Array.isArray(s[k])) s[k] = []; });
  if (!s.k || typeof s.k !== 'object') s.k = {};
  return s;
};
const tem = (G = B.G) => !!(G && G.pl && typeof G.pl === 'object');
const off = (G = B.G) => { const p = pol(G); return p && p.office ? SP.office(p.office) : null; };
const EXEC = ['prefeito', 'governador', 'presidente'];
const exec = k => EXEC.includes(k);
const ESF = { vereador: 'mun', prefeito: 'mun', depest: 'est', governador: 'est', depfed: 'nac', senador: 'nac', presidente: 'nac' };
const RANK = ['vereador', 'depest', 'prefeito', 'depfed', 'senador', 'governador', 'presidente'];
const maior = (a, b) => (RANK.indexOf(a) >= RANK.indexOf(b) ? a : b);
const cargo = (k, G = B.G) => { const o = SP.office(k); return o ? SP.offN(o) : ''; };
const cargoL = k => cargo(k).toLowerCase().replace('república', 'República');
const cargoG = (k, g) => { const s = SP.office(k).n; return (g === 'f' ? s.replace(/(\w+)o\(a\)/, '$1a').replace(/(\w+)r\(a\)/, '$1ra') : s.replace(/\(a\)/g, '')).toLowerCase().replace('república', 'República'); };
const ART = { 'Rio de Janeiro': 1, 'Recife': 1 };
const emC = c => (ART[c] ? 'no ' : 'em ') + c, deC = c => (ART[c] ? 'do ' : 'de ') + c;
const CASA = { vereador: 'a Câmara', prefeito: 'a Câmara', depest: 'a Assembleia', governador: 'a Assembleia', depfed: 'o Congresso', senador: 'o Senado', presidente: 'o Congresso' };
const LUG = { mun: 'a cidade', est: 'o estado', nac: 'o país' };
const contr = (p, s) => { const a = s[0] === 'a'; return ({ de: a ? 'da' : 'do', em: a ? 'na' : 'no', por: a ? 'pela' : 'pelo', a: a ? 'à' : 'ao' })[p] + s.slice(1); };

// texto: <m|f> você · {m|f} e %A a pessoa da cena · [m|f] e %B a segunda pessoa · %N seu nome · %L seu cargo
// %C "a Câmara" · %nC "na Câmara" · %dC "da Câmara" · %R "a cidade" · %nR "na cidade" · %dR "da cidade" · %ec "em Londrina" · %dc "de Londrina"
const T = (t, c = {}) => {
  const G = B.G, k = c.o || (pol(G) && pol(G).office) || 'vereador', casa = CASA[k], lug = LUG[ESF[k]], city = c.c || (tem(G) && G.pl.m && G.pl.m.c) || G.city;
  return String(val(t, G, c) ?? '')
    .replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => B.g(a, b))
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (c.a && c.a.g === 'f' ? b : a))
    .replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, a, b) => (c.b && c.b.g === 'f' ? b : a))
    .replace(/%nC/g, contr('em', casa)).replace(/%dC/g, contr('de', casa)).replace(/%aC/g, contr('a', casa)).replace(/%C/g, casa)
    .replace(/%nR/g, contr('em', lug)).replace(/%dR/g, contr('de', lug)).replace(/%R/g, lug)
    .replace(/%ec/g, emC(city)).replace(/%dc/g, deC(city))
    .replace(/%A/g, c.a ? c.a.n || c.a.first : 'alguém').replace(/%B/g, c.b ? c.b.n || c.b.first : 'alguém')
    .replace(/%N/g, G.me.first).replace(/%L/g, cargoL(k)).replace(/%Y(\d+)/g, (m, n) => G.year - n);
};

// ======================================================================
// PARTIDOS (inventados; o número começa com zero para não ser o de ninguém)
// ======================================================================
const PART = [
  { s: 'PBB', n: 'Partido dos Bobos Brasileiros', i: '🎈', num: '07', d: 'O estatuto tem uma página, e metade dela é desenho.', b: { p: 5 }, bt: 'começa bem com o povo' },
  { s: 'PTF', n: 'Partido do Tanto Faz', i: '🤷', num: '08', d: 'Vota a favor, contra e do contrário.', b: { c: 6 }, bt: 'começa bem com o plenário' },
  { s: 'PDQ', n: 'Partido Depende de Quem', i: '🎲', num: '09', d: 'A posição oficial sai depois que a reunião acaba.', b: { v: 1 }, bt: 'mais verba na campanha' },
  { s: 'MURO', n: 'Movimento Unido dos Reticentes e Omissos', i: '🧱', num: '04', d: 'Fundado em cima de um. Nunca desceu.', b: { c: 3, i: 3 }, bt: 'não briga com ninguém' },
  { s: 'PFIC', n: 'Partido do Feijão em Cima', i: '🍛', num: '05', d: 'Rompeu com o Feijão Embaixo num almoço, há 40 anos. Sobrou metade da travessa.', b: { p: 3, i: 2 }, bt: 'militância barulhenta' },
  { s: 'PFEB', n: 'Partido do Feijão Embaixo', i: '🍚', num: '06', d: 'Defende que o arroz é teto, não chão.', b: { p: 3, i: 2 }, bt: 'militância barulhenta' },
  { s: 'PAUSA', n: 'Partido da Pausa pro Café', i: '☕', num: '03', d: 'Reuniões curtas, garrafa térmica cheia.', b: { i: 6 }, bt: 'começa bem com a imprensa' },
  { s: 'FILA', n: 'Frente Independente Lá de Trás', i: '🚶', num: '02', d: 'O presidente é um mistério. Todos acham que é o da frente.', b: { p: 2, v: 1 }, bt: 'um pouco de povo, um pouco de verba' }
];
const art = (x, m, f) => (x.s === 'FILA' ? f : m); // a Frente é a única sigla feminina
const strPart = x => `${x.s} — ${x.n}`;
const VELHOS = { 'PNEND': 'MURO', 'PSN': 'FILA', 'PVB': 'PAUSA', 'PCM': 'MURO' }; // siglas das versões anteriores
const partOf = (p = pol()) => { const s = String((p && p.party) || '').split(' — ')[0]; return PART.find(x => x.s === s) || PART.find(x => x.s === VELHOS[s]) || PART[0]; };

// ======================================================================
// AS TRÊS FORÇAS
// ======================================================================
const FOR = {
  p: { i: '👥', n: 'Povo', w: ['de cara fechada', 'com o pé atrás', 'dando uma chance', 'gostando', 'pedindo selfie'] },
  c: { i: '🏛️', n: 'Plenário', w: ['amolando a faca', 'de má vontade', 'em cima do muro', 'na sua mão', 'comendo na sua mão'] },
  i: { i: '📰', n: 'Imprensa', w: ['de lupa na mão', 'desconfiada', 'anotando', 'simpática', 'encantada'] }
};
const nivel = v => (v < 22 ? 0 : v < 42 ? 1 : v < 58 ? 2 : v < 78 ? 3 : 4);
const COR5 = ['#ff5a4e', '#ff9f1c', '#f5c400', '#7bc96f', '#2ec27e'];
const forca = (G, k) => Math.round(k === 'p' ? (pol(G) ? pol(G).pop : 50) : st(G)[k]);
const mexe = (G, e) => {
  const s = st(G), p = pol(G), out = {};
  for (const k of ['p', 'c', 'i']) {
    let d = Math.round(e[k] || 0); if (!d) continue;
    const v0 = forca(G, k);
    if (d > 0 && v0 > 70) d = Math.max(1, Math.round(d * 0.6)); // lá em cima, cada ponto custa mais
    const v1 = clamp(v0 + d);
    if (k === 'p') { if (p) p.pop = v1; } else s[k] = v1;
    if (v1 !== v0) out[k] = v1 - v0;
  }
  if (e.k) B.stat('karma', e.k);
  if (e.h) B.stat('hap', e.h);
  if (e.f) B.fame(e.f);
  if (e.x) G.flags.politicalXP = (G.flags.politicalXP || 0) + e.x;
  return out;
};
const chips = d => { const a = ['p', 'c', 'i'].filter(k => d[k]); return a.length ? `<div class="pl-chs">${a.map(k => `<span class="pl-ch ${d[k] > 0 ? 'up' : 'dn'}" title="${FOR[k].n}">${FOR[k].i} ${d[k] > 0 ? '+' : '−'}${Math.abs(d[k])}</span>`).join('')}</div>` : ''; };
const soma = d => ['p', 'c', 'i'].reduce((n, k) => n + (d[k] || 0), 0);
// resultado padrão de uma ação: texto no diário e, no cartão, quem gostou e quem não gostou
const res = (t, d, icon, ex) => { if (!ex && B.lgt && !(d && d.i < -3) && B.G && B.G.pl && B.G.pl.m) B.lgt(t, { k: 'gab' }); return res0(t, d, icon, ex); }; // cena de gabinete: o diário escolhe (longas.js)
const res0 = (t, d, icon, ex) => Object.assign({ t, html: `<p class="pl-rx">${esc(t)}</p>${chips(d || {})}`, icon, c: soma(d || {}) > 2 ? 'good' : soma(d || {}) < -2 ? 'bad' : '', keep: true }, ex || {});
const toca = e => ['p', 'c', 'i'].filter(k => e && e[k]).map(k => FOR[k].i).join(' ');

// ======================================================================
// GABINETE: três pessoas com nome e defeito
// ======================================================================
const FUN = [['chefe de gabinete', '🗂️'], ['assessor de imprensa|assessora de imprensa', '📣'], ['motorista', '🚗']];
// b: ajuda por ano · r: chance de virar notícia
const DEF = {
  ok: { t: 'Responde "ok" a tudo, inclusive a multa.', b: { c: 2 }, r: 0.5 },
  vaza: { t: 'Conta tudo para o cunhado. O cunhado tem um blog.', b: { i: 3 }, r: 1.3 },
  slide: { t: 'Só pensa em slides. Já fez um para pedir o almoço.', b: { c: 2 }, r: 0.3 },
  rifa: { t: 'Vende rifa no expediente. O prêmio é sempre a mesma airfryer.', b: { p: 2 }, r: 1.1 },
  chora: { t: 'Chora em inauguração, até nas dos outros.', b: { p: 3 }, r: 0.4 },
  dorme: { t: 'Cochila de olho aberto. Dizem que é técnica.', b: {}, r: 0.4 },
  casa: { t: 'É da família. Trata o gabinete como a cozinha de casa.', b: { p: 1, c: 1 }, r: 1.4 },
  primo: { t: 'É parente de alguém importante. Ninguém descobriu de quem.', b: { c: 4 }, r: 1.6 },
  honesto: { t: 'Honestidade excessiva: já devolveu clipe.', b: { i: 2 }, r: 0 },
  gritao: { t: 'Fala gritando, inclusive segredo.', b: { p: 2 }, r: 0.9 },
  atrasa: { t: 'Chega sempre ontem, com o assunto de amanhã.', b: { i: -1 }, r: 0.5 },
  carimbo: { t: 'Carimba o que passar na frente. Já carimbou um pão.', b: { c: 3 }, r: 1.2 },
  poeta: { t: 'Escreve ofício em rima.', b: { p: 2, i: 1 }, r: 0.3 }
};
const funN = a => { const x = FUN[a.j][0].split('|'); return a.g === 'f' && x[1] ? x[1] : x[0]; };
const nomeNovo = g => { const u = new Set((tem() ? st().gb.concat(st().vi || []) : []).map(x => x.n).concat(B.G.me.first)); for (let i = 0; i < 9; i++) { const n = B.freshName(g, 'BR'); if (!u.has(n)) return n; } return B.freshName(g, 'BR'); };
// rosto de quem não é personagem do jogo: sai do nome, sempre o mesmo, sem ocupar o save
const cara = v => (v.id && B.npc(v.id)) || { id: 'pl_' + v.n, first: v.n, g: v.g, age: 32 + hash(v.n + v.g) % 34, alive: true, av: (h => ({ skin: h % B.SKINS.length, hair: (h >> 3) % 6, style: (h >> 6) % 6, eye: (h >> 9) % B.EYES.length, glasses: h % 5 === 0, beard: h % 3 === 0, freckles: h % 11 === 0 }))(hash(v.n + v.g + 'x')) };
const novoAss = (G, j) => { const s = st(G), g = chance(0.5) ? 'f' : 'm', us = s.gb.map(x => x && x.d); return { n: nomeNovo(g), g, j, d: pick(Object.keys(DEF).filter(k => k !== 'casa' && !us.includes(k))), y: G.year }; };
const montaGab = G => { const s = st(G); for (let j = 0; j < 3; j++) if (!s.gb[j]) s.gb[j] = novoAss(G, j); return s.gb; };
// quem aparece na cena: sempre a mesma pessoa para o mesmo papel no mesmo ano
const assDe = (G, k) => { const g = montaGab(G); return g[hash(k + G.year) % 3]; };

// ======================================================================
// MANDATO EM CURSO
// ======================================================================
const mand = (G = B.G) => {
  const p = pol(G); if (!p || !p.office) return null;
  const s = st(G);
  if (!s.m || s.m.o !== p.office) {
    // save da versão 9 no meio do mandato, ou posse por outro caminho
    const o = SP.office(p.office), T0 = o.term || 4;
    s.m = { o: p.office, y0: G.year - Math.max(0, T0 - (p.termLeft || T0)), c: G.city, n: 0, q: [], qy: 0, ap: p.pop };
    montaGab(G);
    if (exec(p.office) && !s.vi) s.vi = novoVice(G);
  }
  return s.m;
};
const anoMand = (G, m = mand(G)) => Math.max(1, G.year - m.y0);
const totMand = k => SP.office(k).term || 4;

// ######################################################################
// CAMPANHA: textos
// ######################################################################
// ---------- slogans (%N nome). r: só na reeleição · q: só com promessa quebrada · e: esfera ----------
const SLOG = [
  '%N: já tentamos coisa pior.', 'Chega de promessa. Esta é a última.', 'Um buraco de cada vez.', '%N faz. Depois a gente vê o quê.',
  'Menos fila, mais cadeira.', 'Quem conhece %N, avisa.', 'Trabalho, trabalho e, na sexta, meio período.', 'O futuro passa aqui às 18h40.',
  '%N: cabe direitinho na urna.', 'Experiência para quem tem pressa.', 'Com começo, meio e rotatória.', 'Se der errado, eu aviso.',
  'Honestidade acima da média.', 'Atende telefone. Responde mensagem.', 'Vamos juntos. Ou em dois carros.', '%N: sem letra miúda*',
  'A mudança que cabe no caminhão.', 'Coragem para começar segunda.', '%N ouve. Às vezes, até o fim.', 'Muita ideia e um café na mão.',
  'Ninguém pediu, mas %N veio.', 'Seriedade, com intervalo.', 'A gente merece um banco com encosto.', '%N: <testado|testada> em casa.',
  { t: 'Agora com mais quatro anos.', r: 1 }, { t: '%N de novo. Já sabe onde fica o banheiro.', r: 1 }, { t: '%N: falta só a tampa.', r: 1 },
  { t: 'Desta vez é sério.', q: 1 }, { t: 'Prometi. E prometo de novo.', q: 1 }
];
// ---------- jingles ----------
const JING = [
  { k: 'forro', i: '🪗', n: 'Forró de carro de som', l: ['Ô %N, ô %N, vem me socorrer,', 'que o asfalto acabou antes de eu descer!'], ok: 'Pegou na feira. Teve gente dançando com a sacola na mão.', no: 'O carro de som quebrou no refrão e ficou 40 minutos repetindo "vem, vem, vem".' },
  { k: 'marcha', i: '🎺', n: 'Marchinha', l: ['Quem chegou trazendo a sua cadeira?', 'É %N, que trabalha até sexta-feira!'], ok: 'As avós aprovaram. As avós votam cedo.', no: 'Tocou em agosto. Todo mundo achou que era feriado.' },
  { k: 'bolero', i: '🌹', n: 'Bolero', l: ['Disseste que voltavas, e não voltou ninguém...', '%N promete a volta, e o troco também.'], ok: 'Um casal voltou a dançar na calçada. Virou reportagem.', no: 'Três pessoas ligaram chorando. Nenhuma anotou o número.' },
  { k: 'rap', i: '🎤', n: 'Rap do bairro', l: ['Bairro, presta atenção, aperta e confirma,', '%N na área, com projeto e com firma!'], ok: 'A molecada decorou. Quem não vota ensinou para quem vota.', no: 'Você tentou cantar junto. Há registro.' },
  { k: 'sofrido', i: '🎸', n: 'Sertanejo sofrido', l: ['Meu bem levou o carro, o sofá e o botijão,', 'só não levou meu voto: esse é do coração!'], ok: 'Tocou no posto, no salão e na oficina. O número foi junto.', no: 'O público lembrou da ex e esqueceu do candidato.' },
  { k: 'infantil', i: '🧸', n: 'Música infantil', l: ['Um buraquinho, dois buraquinhos, três buraquinhos,', '%N vai tapar todos, todos eles, todinhos!'], ok: 'Os pais passaram dois meses sem conseguir tirar da cabeça.', no: 'As crianças inventaram outra letra. A delas é melhor.' },
  { k: 'rock', i: '🤘', n: 'Rock de garagem', l: ['NÃO TEM! NÃO TEM! NÃO TEM MAIS FILA!', '(tem, mas a gente vai conversar)'], ok: 'A banda era formada por três contadores. O público respeitou.', no: 'Ninguém entendeu a letra, inclusive o vocalista.' }
];
// ---------- vices e coordenadores: s campanha · m mandato (por ano) · pt trama para a cadeira (0-2) ----------
const VDEF = {
  outros: { t: 'Já foi vice de quatro pessoas. Nenhuma terminou o mandato.', s: 3, m: { c: 3 }, pt: 2, g: '%B deu entrevista dizendo que está "{preparad@} para qualquer eventualidade". Olhou para você na palavra eventualidade.' },
  fala: { t: 'Fala muito. Mesmo.', s: 1, m: { i: 1 }, pt: 0, g: 'No comício, %B pegou o microfone às 19h. Você falou às 21h, para o pessoal da limpeza.' },
  galo: { t: 'Leva um galo a todo lugar. O galo tem crachá.', s: 3, m: { p: 2 }, pt: 0, g: 'O galo de %B cantou no meio do seu minuto de silêncio.' },
  dorme: { t: 'Dorme em qualquer cadeira que tenha encosto.', s: 0, m: {}, pt: 0, g: '%B dormiu no palanque, em pé, de braço erguido. Saiu ótimo na foto.' },
  rico: { t: '{Dono|Dona} de uma rede de colchões. Paga tudo, inclusive opinião.', s: 1, v: 2, m: { c: 2 }, pt: 1, g: '%B distribuiu travesseiro com a sua cara. A Justiça Eleitoral recolheu 600. As pessoas pediram de volta.' },
  sosia: { t: 'É a cara do seu adversário.', s: -1, m: { p: 1 }, pt: 1, g: 'Metade do santinho foi impressa com a cara do adversário. Era %B, de terno novo.' },
  canta: { t: 'Canta o jingle até no elevador.', s: 2, m: { i: -1 }, pt: 0, g: '%B cantou o jingle no velório do ex-prefeito. A viúva confirmou presença na urna.' },
  misterio: { t: 'Ninguém sabe o que pensa. Nem perguntando.', s: 1, m: { c: 2 }, pt: 1, g: 'Perguntaram a %B sobre o programa de governo. {Ele|Ela} sorriu durante onze segundos. Virou análise.' },
  erra: { t: 'Erra o seu nome. Sempre pelo mesmo outro nome.', s: 1, m: {}, pt: 0, er: 1, g: '%B pediu voto para "%E" em rede local. Uma pessoa chamada %E ganhou 212 votos sem ser candidata.' },
  bonito: { t: '{Sai mais bonito|Sai mais bonita} que você em toda foto. Já percebeu.', s: 3, m: { p: 1 }, pt: 1, g: 'O fotógrafo pediu para você dar um passinho para o lado. Depois, outro.' }
};
const ERRADO = { m: ['Valdir', 'Adilson', 'Jurandir', 'Osvaldo'], f: ['Marlene', 'Sueli', 'Ivonete', 'Zuleide'] };
const vT = (t, v) => T(String(t).replace(/\{preparad@\}/g, v.g === 'f' ? 'preparada' : 'preparado').replace(/\{/g, '[').replace(/\}/g, ']').replace(/%E/g, v.er || 'Valdir'), { b: v });
const novoVice = (G, us = []) => {
  const g = chance(0.5) ? 'f' : 'm', d = pick(Object.keys(VDEF).filter(k => !us.includes(k)));
  const v = { n: nomeNovo(g), g, d, y: G.year }; if (VDEF[d].er) v.er = pick(ERRADO[G.me.g === 'f' ? 'f' : 'm'].filter(x => x !== G.me.first));
  return v;
};
// ---------- adversários ----------
const OPS = [
  ['Adalgisa da Rotatória', 'f', 'Quer uma rotatória em cada cruzamento, inclusive nos que já têm.', 'Rotatória resolve'],
  ['Toninho Cimento', 'm', 'Concretou o próprio jardim como prova de compromisso.', 'Se é sólido, é Toninho'],
  ['Marluce do Coreto', 'f', 'Discursa sempre do mesmo coreto. Já pediu a tomada.', 'Marluce sobe, a cidade ouve'],
  ['Professor Amâncio Slide', 'm', 'Traz 74 slides. Pede silêncio no 3.', 'Próximo slide, por favor'],
  ['Zuleide Já Volta', 'f', 'Abre toda resposta com "já volto nesse ponto". Nunca voltou.', 'Já volto'],
  ['Betão do Guincho', 'm', 'Rebocou os carros dos indecisos. Diz que foi coincidência.', 'Betão puxa'],
  ['Ivone Duas Vias', 'f', 'Só promete com firma reconhecida.', 'Assinado, Ivone'],
  ['Genésio Meio-Termo', 'm', 'Concorda com você e com quem discorda de você.', 'Nem oito, nem nove'],
  ['Rosemeire Ata', 'f', 'Registra tudo em ata, até o cumprimento.', 'Consta em ata'],
  ['Nivaldo Planilha', 'm', 'Calculou que você vai perder por 0,3 ponto. Mostrou a conta.', 'Os números não mentem, eu que somei'],
  ['Doutora Glicéria', 'f', 'É doutora em cafeteiras. Ninguém pergunta.', 'Confie na Doutora'],
  ['Waldomiro Obra Pronta', 'm', 'Inaugura coisas dos outros antes dos donos.', 'Cheguei primeiro'],
  ['Conceição Megafone', 'f', 'Não usa microfone. Nunca precisou.', 'DÁ PRA OUVIR AÍ ATRÁS?'],
  ['Seu Lírio do Bandeirão', 'm', 'Leva uma bandeira tão grande que ninguém nunca viu o rosto dele.', 'Atrás dela, eu']
];
// ---------- promessas: k, cargos, texto (depois de "Prometo"), dificuldade 1-3, obra que cumpre, apelidos [cumpriu, quebrou], cobrança ----------
const PROM = PL.PROM = {
  lomb: { e: ['vereador'], t: 'uma lombada na Rua das Acácias', d: 1, ob: 'lomb', ap: ['<Rei|Rainha> da Lombada', 'Sem Lombada'], q: 'a lombada da Rua das Acácias' },
  banc: { e: ['vereador'], t: 'banco com encosto e sombra na pracinha', d: 1, ob: 'banc', ap: ['<Pai|Mãe> da Pracinha', 'Banco de Reservas'], q: 'os bancos da pracinha' },
  ponto: { e: ['vereador', 'prefeito'], t: 'ponto de ônibus com teto', d: 1, ob: 'ponto', ap: ['<Senhor|Senhora> Teto', 'Pega-Chuva'], q: 'o teto do ponto de ônibus' },
  pastel: { e: ['vereador'], t: 'o Feriado Municipal do Pastel', d: 2, ap: ['<Padrinho|Madrinha> do Pastel', 'Pastel de Vento'], q: 'o Feriado do Pastel', ok: 'O Feriado Municipal do Pastel foi aprovado: toda terceira quinta de maio, a cidade para e frita.' },
  rua: { e: ['vereador'], t: 'trocar a lâmpada da rua de trás', d: 1, ap: ['Luz da Rua de Trás', 'Lâmpada Queimada'], q: 'a lâmpada da rua de trás', ok: 'A lâmpada da rua de trás acendeu. Os moradores saíram para olhar e descobriram que tinham vizinhos.' },
  core: { e: ['vereador', 'prefeito'], t: 'um coreto novo na praça', d: 1, ob: 'core', ap: ['<Maestro|Maestra> do Coreto', 'Coreto de Papel'], q: 'o coreto' },
  ponte: { e: ['prefeito'], t: 'a ponte sobre o rio', d: 3, ob: 'ponte', ap: ['<Senhor|Senhora> Ponte', 'Meia-Ponte'], q: 'a ponte' },
  chaf: { e: ['prefeito'], t: 'um chafariz que dança', d: 2, ob: 'chaf', ap: ['<Rei|Rainha> do Chafariz', 'Torneira Seca'], q: 'o chafariz que dança' },
  sema: { e: ['prefeito'], t: 'semáforos que conversam entre si', d: 2, ob: 'sema', ap: ['Sinal Verde', 'Sinal Amarelo'], q: 'os semáforos que conversam' },
  parq: { e: ['prefeito'], t: 'um parque com lago', d: 2, ob: 'parq', ap: ['Dedo Verde', 'Grama Sintética'], q: 'o parque com lago' },
  pisc: { e: ['prefeito', 'governador'], t: 'acabar com a enchente da Avenida Central', d: 3, ob: 'pisc', ap: ['Pé Seco', 'Galocha'], q: 'o fim da enchente' },
  bus: { e: ['prefeito'], t: 'ônibus no horário', d: 3, ap: ['Pontual', 'Sete e Quarenta'], q: 'os ônibus no horário', ok: 'Os ônibus passaram a chegar no horário. Durante um mês, a cidade inteira perdeu o ônibus.' },
  buraco: { e: ['prefeito'], t: 'zero buraco até o fim do mandato', d: 3, ap: ['Tapa-Tudo', 'Queijo Suíço'], q: 'o zero buraco', ok: 'A cidade ficou 24 horas sem nenhum buraco. Na 25ª, apareceu um, pequeno, com cara de quem pede desculpa.' },
  fila: { e: ['depest', 'depfed', 'governador'], t: 'uma fila só para tudo no cartório', d: 2, ap: ['Fila Única', 'Senha 408'], q: 'a fila única', ok: 'Os cartórios adotaram a fila única. É uma só, dobra a esquina e tem até quem more nela.' },
  via: { e: ['depest', 'depfed', 'senador'], t: 'o fim da segunda via da segunda via', d: 2, ap: ['Via Expressa', 'Três Vias'], q: 'a segunda via', ok: 'Acabou a segunda via da segunda via. Para celebrar, saiu um decreto em três vias.' },
  boleto: { e: ['depfed', 'senador'], t: 'que nenhum boleto vença no domingo', d: 2, ap: ['Domingo Livre', 'Segunda-Feira'], q: 'o boleto de domingo', ok: 'Nenhum boleto vence mais no domingo. Vencem todos na segunda, às 8h, de mãos dadas.' },
  audio: { e: ['depfed', 'senador'], t: 'limite de um minuto para áudio no zap', d: 3, ap: ['Um Minutinho', 'Áudio de Sete Minutos'], q: 'o limite dos áudios', ok: 'Virou lei: áudio tem no máximo um minuto. As tias passaram a mandar nove de um minuto.' },
  gina: { e: ['depest', 'depfed'], t: 'um ginásio com banheiro que tranca', d: 2, ob: 'gina', ap: ['<Capitão|Capitã> do Ginásio', 'Porta Sem Trinco'], q: 'o ginásio' },
  trem: { e: ['governador'], t: 'o trem até a capital', d: 3, ob: 'trem', ap: ['Trem Bom', 'Trem Atrasado'], q: 'o trem' },
  viad: { e: ['governador'], t: 'o viaduto do trevo', d: 2, ob: 'viad', ap: ['Via Alta', 'Viaduto Voador'], q: 'o viaduto' },
  hreg: { e: ['governador'], t: 'um hospital regional com elevador', d: 3, ob: 'hreg', ap: ['<Doutor|Doutora> Obra', 'Escada de Emergência'], q: 'o hospital regional' },
  univ: { e: ['presidente'], t: 'uma universidade no meio do nada', d: 2, ob: 'univ', ap: ['<Reitor|Reitora> do Nada', 'Nota de Rodapé'], q: 'a universidade' },
  fogu: { e: ['presidente'], t: 'um foguete brasileiro', d: 3, ob: 'fogu', ap: ['Dez, Nove, Oito', 'Rojão'], q: 'o foguete' },
  past: { e: ['presidente'], t: 'o Monumento Nacional ao Pastel', d: 2, ob: 'past', ap: ['<Pai|Mãe> do Pastel', 'Massa Podre'], q: 'o Monumento ao Pastel' },
  segunda: { e: ['presidente'], t: 'que a segunda-feira comece ao meio-dia', d: 3, ap: ['Meio-Dia', 'Segunda Cedo'], q: 'a segunda-feira ao meio-dia', ok: 'A segunda-feira agora começa ao meio-dia. Um estudo descobriu que o mau humor se mudou para a terça.' },
  bisc: { e: ['presidente'], t: 'resolver de vez se é biscoito ou bolacha', d: 3, ap: ['<Pacificador|Pacificadora> do Pacote', 'Farelo'], q: 'o biscoito e a bolacha', ok: 'Saiu o Acordo Nacional: o certo é "pacotinho". Metade do país assinou. A outra metade também, por engano.' },
  feriad: { e: ['presidente'], t: 'que feriado de domingo passe para a sexta', d: 2, ap: ['Sexta-Feira', 'Domingo à Noite'], q: 'o feriado da sexta', ok: 'Feriado que cai no domingo agora pula para a sexta. Os feriados de sábado pediram o mesmo tratamento.' },
  tomada: { e: ['presidente'], t: 'um tipo só de tomada no país inteiro', d: 3, ap: ['<Padrinho|Madrinha> da Tomada', 'Adaptador'], q: 'a tomada única', ok: 'O país tem um tipo só de tomada. Os adaptadores foram para um museu, e ligaram o museu com um adaptador.' },
  hinol: { e: ['presidente'], t: 'legenda na segunda parte do hino', d: 1, ap: ['Legenda', 'Lá, Lá, Lá'], q: 'a legenda do hino', ok: 'O hino ganhou legenda nos estádios. Na segunda parte, quarenta mil pessoas descobriram ao mesmo tempo o que vinham cantando.' },
  chuva: { e: ['vereador', 'prefeito'], t: 'um achados e perdidos só de guarda-chuva', d: 1, ap: ['Guarda-Chuva', 'Chuva de Vento'], q: 'o achados e perdidos', ok: 'Abriu o achados e perdidos de guarda-chuva. No primeiro dia, devolveram novecentos. Choveu, e levaram mil e duzentos.' },
  pombo: { e: ['prefeito'], t: 'um acordo com os pombos da praça', d: 2, ap: ['Paz na Praça', 'Telhado Sujo'], q: 'o acordo com os pombos', ok: 'Os pombos agora têm um prédio só deles, com vista para a estátua. Moram no prédio e trabalham na estátua.' },
  curva: { e: ['governador'], t: 'placa que avise antes da curva', d: 1, ap: ['Curva Certa', 'Contramão'], q: 'a placa da curva', ok: 'As placas passaram para antes das curvas. Os motoristas antigos sentem falta da surpresa.' },
  pamo: { e: ['governador'], t: 'pamonha em todas as rodovias do estado', d: 2, ap: ['<Rei|Rainha> da Pamonha', 'Palha Seca'], q: 'a pamonha das rodovias', ok: 'Tem pamonha a cada quarenta quilômetros de rodovia. A velocidade média caiu, e ninguém reclamou.' },
  miuda: { e: ['depest', 'depfed', 'senador'], t: 'letra miúda do tamanho das outras', d: 2, ap: ['Letra de Forma', 'Asterisco'], q: 'a letra miúda', ok: 'Os contratos agora vêm com letra grande. O do plano de celular tem 340 páginas e para em pé.' },
  espera: { e: ['depfed', 'senador'], t: 'música melhor nas ligações em espera', d: 1, ap: ['<Maestro|Maestra> da Espera', 'Sua Ligação É Importante'], q: 'a música da espera', ok: 'A música de espera melhorou tanto que as pessoas reclamam quando alguém atende.' }
};
const promN = k => (PROM[k] ? PROM[k].t : '');
// ---------- na rua: c custo em verba · s atributo que ajuda · v [ganho, perda] ----------
const RUA = [
  { k: 'pastel', i: '🥟', t: 'Comer pastel na feira', c: 0, p: 0.68, v: [3, -2], ok: ['Você comeu quatro pastéis e ouviu quarenta reclamações. As duas coisas pesaram, mas valeu.', 'O pasteleiro te deu o quinto "por conta da casa". A fila inteira viu.'], no: ['O recheio estava a 200 graus. Você acenou de boca aberta por seis barracas.', 'Pingou vinagrete na camisa branca. A foto que rodou foi a do vinagrete.'] },
  { k: 'porta', i: '🚪', t: 'Bater de porta em porta', c: 0, p: 0.75, v: [3, -1], ok: ['Foram 140 portas, 31 cafés e um cachorro que te seguiu até o comitê.', 'Dona Neuza te segurou por uma hora. Dona Neuza conhece a rua toda. Valeu por oitenta portas.'], no: ['Ninguém atendeu. Depois você soube: acharam que era a cobrança do condomínio.', 'Você bateu na porta do adversário. Ele fez café. Foi constrangedor e gostoso.'] },
  { k: 'bebe', i: '👶', t: 'Segurar bebês para foto', c: 0, p: 0.6, v: [3, -3], ok: ['O bebê sorriu exatamente na hora da foto. O fotógrafo chorou.', 'Sete bebês, nenhum chorou. Um dormiu no seu ombro e você ficou sem agenda até as quatro.'], no: ['O bebê chorou, o fotógrafo fotografou e a mãe pediu o seu número. Para reclamar.', 'O bebê puxou o seu microfone de lapela e disse mais que você.'] },
  { k: 'som', i: '📢', t: 'Carro de som', c: 1, p: 0.7, v: [5, -3], ok: ['O jingle passou em todos os bairros. Um papagaio aprendeu o refrão e está em campanha própria.', 'O carro de som entrou na carreata do adversário e o público cantou o seu. Aconteceu.'], no: ['O carro de som passou na frente da escola na hora da prova. A escola inteira tirou a mesma nota.', 'O motorista ligou o som às 6h de domingo. Agora todo mundo conhece o seu nome.'] },
  { k: 'santo', i: '🪪', t: 'Cem mil santinhos', c: 1, p: 0.72, v: [4, -2], ok: ['Teve santinho até no bolso de quem não saiu de casa.', 'O santinho saiu tão bonito que uma prima sua mandou emoldurar.'], no: ['A gráfica trocou o seu número pelo telefone de uma pizzaria. A pizzaria agradeceu.', 'Choveu. A cidade amanheceu com a sua cara colada na calçada.'] },
  { k: 'video', i: '🤳', t: 'Vídeo no Bobogram', c: 1, p: 0.55, st: 'fama', v: [6, -3], ok: ['O vídeo em que você tenta abrir um portão emperrado passou de um milhão. Ninguém lembra a proposta. Todos lembram do portão.', 'Você explicou o orçamento usando brigadeiros. Fechou a conta e sobrou um.'], no: ['Você dançou. Vinte e dois segundos. Não há mais o que dizer.', 'O corretor trocou "gestão" por "digestão" na legenda. Ficou nove horas no ar.'] },
  { k: 'bocha', i: '🎳', t: 'Bocha com os aposentados', c: 0, p: 0.66, v: [3, -2], ok: ['Você perdeu de 12 a 1, com classe. Saiu de lá com 34 votos e um apelido que ninguém quis explicar.', 'Você errou a bola e acertou a garrafa térmica. Riram tanto que votaram.'], no: ['Você ganhou. Foi um erro.', 'Discutiram a sua última jogada até escurecer. Ninguém perguntou da campanha.'] },
  { k: 'live', i: '🎥', t: 'Live de seis horas', c: 0, p: 0.45, st: 'int', v: [5, -3], ok: ['Você respondeu 312 perguntas. Na quinta hora, alguém pediu conselho amoroso, e você acertou.', 'Foram seis horas sem corte. Às 23h, vocês já se chamavam pelo primeiro nome.'], no: ['Você esqueceu a câmera ligada depois do "boa noite". O Brasil conheceu o seu pijama.', 'Teve pico de nove pessoas, sendo três da sua equipe.'] },
  { k: 'obra', i: '🚧', t: 'Visitar a obra parada do adversário', c: 1, p: 0.6, v: [6, -4], ok: ['Você almoçou de marmita dentro da obra parada há onze anos. O mato te serviu de sombra.', 'Você levou um bolo de aniversário para a obra. Ela fez oito anos.'], no: ['Assim que você chegou, a obra voltou a andar. Ninguém sabe como. Aplaudiram o adversário.', 'Era a obra errada. Era a sua.'] },
  { k: 'horario', i: '📺', t: 'Propaganda caprichada na TV', c: 2, p: 0.72, v: [8, -4], ok: ['Trinta segundos, um cachorro, um pôr do sol. As pessoas pararam de lavar a louça.', 'A propaganda não dizia nada, mas dizia muito bem.'], no: ['O locutor leu também as instruções: "agora mais emocionado". Foi ao ar assim.', 'O efeito especial te deixou com seis dedos. O debate da semana foi sobre os dedos.'] },
  { k: 'pesq', i: '📊', t: 'Encomendar uma pesquisa', c: 1, p: 0.8, v: [3, -1], ok: ['A pesquisa mostrou que 38% gostam de você e 41% estavam procurando o controle remoto. Já dá para trabalhar.', 'A pesquisa descobriu que a sua voz passa confiança ao telefone. Passaram a ligar para todo mundo.'], no: ['A pesquisa deu você em segundo, atrás de "tanto faz".', 'O instituto entrevistou doze pessoas. Todas primas.'] },
  { k: 'famoso', i: '✍️', t: 'Dar autógrafo em santinho', c: 0, p: 0.85, v: [7, -2], se: G => (G.fame || 0) >= 45, ok: ['A fila do autógrafo deu a volta no quarteirão. Você assinou 2.300 santinhos e um gesso.', 'Metade foi por causa da fama. A outra metade foi por causa da metade.'], no: ['Pediram para você fazer "aquela cena". Você fez. A proposta ficou para outro dia.'] },
  { k: 'bola', i: '⚽', t: 'Jogo beneficente no campinho', c: 0, p: 0.82, v: [6, -2], se: G => !!(G.career.fb && ['pro', 'aposentado'].includes(G.career.fb.stage)), ok: ['Você fez um golaço de cavadinha e pediu voto na comemoração. O goleiro prometeu dois.', 'Foram 45 minutos. O joelho reclamou por três semanas; o eleitorado, não.'], no: ['Você perdeu um pênalti no jogo beneficente. A torcida foi beneficente só até ali.'] },
  { k: 'banho', i: '🚌', t: 'Pegar o ônibus das seis', c: 0, p: 0.7, v: [4, -2], ok: ['Você foi em pé, segurando a mochila de três pessoas. Desceram seis pontos depois, convencidas.', 'O ônibus quebrou e você ajudou a empurrar. Não foi combinado. Foi a melhor ação da campanha.'], no: ['Você deu sinal e o ônibus passou direto. Estava filmando.', 'Você sentou no lugar preferencial. Tem foto, tem vídeo e tem a senhora.'] }
];
// ---------- debate ----------
// estilos: n dado (inteligência) · f frase (carisma e fama) · h história (karma) · m mudar de assunto (malandragem)
const EST = { n: { i: '📊', n: 'Dado' }, f: { i: '🎤', n: 'Frase' }, h: { i: '👵', n: 'História' }, m: { i: '🌀', n: 'Rodeio' } };
const viva = G => { try { return !!(B.sys.home && B.npcs(['mae']).some(p => p.alive)); } catch (e) { return false; } };
const DEB = [
  { x: '"<O senhor|A senhora> sabe quanto custa a passagem de ônibus?"', e: ['mun', 'est'], o: [['n', 'Dizer o preço, com os centavos', 'Você acertou até o troco. O mediador conferiu no celular, desapontado.'], ['f', '"Custa o sono de quem acorda às cinco."', 'A plateia fez "ôôô". Virou legenda antes do intervalo.'], ['m', 'Perguntar se é a da ida ou a da volta', 'O mediador foi verificar. Você ganhou quarenta segundos e um eleitor indeciso.']] },
  { x: '"Qual foi o último livro que <o senhor|a senhora> leu?"', e: ['mun', 'est', 'nac'], o: [['n', 'Citar o livro, o capítulo e a página', 'Você citou a página 212. Alguém na plateia tinha o livro e gritou "é verdade!".'], ['h', '"O caderno de receitas da minha avó"', 'Você contou o que estava escrito na última folha. O mediador pediu a receita no ar.'], ['m', '"Leio pessoas"', 'Não quer dizer nada, e mesmo assim aplaudiram.']] },
  { x: '"Por que a obra da Avenida Central nunca acaba?"', e: ['mun', 'est'], o: [['n', 'Explicar o edital em um minuto', 'Você explicou o edital em 58 segundos. Um engenheiro da plateia se emocionou.'], ['f', '"Porque ninguém quer ir embora de lá."', 'Riram os dois lados. O cinegrafista tremeu a câmera.'], ['h', 'Falar do dono da banca que envelheceu olhando para ela', 'O seu Dito abriu a banca antes da obra e vai se aposentar antes dela. O seu Dito estava na plateia.']] },
  { x: '"Um defeito <do senhor|da senhora>, por favor."', e: ['mun', 'est', 'nac'], o: [['h', 'Contar um defeito de verdade', 'Você admitiu que chega atrasad<o|a> e que mente que está "chegando". O país se reconheceu.'], ['f', '"Acredito em prazo de entrega."', 'A plateia riu de um jeito meio triste.'], ['m', '"Vou deixar {o meu adversário|a minha adversária} responder essa."', '{Ele|Ela} respondeu. Gastou o tempo {dele|dela} inteiro falando de você.']] },
  { x: '"De onde vai sair o dinheiro para tudo isso?"', e: ['mun', 'est', 'nac'], o: [['n', 'Abrir a planilha', 'Os números fechavam. A plateia não sabia o que fazer com essa informação e bateu palma.'], ['m', '"Ótima pergunta."', 'Você repetiu "ótima pergunta" três vezes, em tons diferentes. O tempo acabou.'], ['f', '"Do mesmo lugar para onde ele vai hoje."', 'O silêncio durou quatro segundos. Depois, não.']] },
  { x: '"Qual é a primeira coisa que <o senhor|a senhora> vai fazer se ganhar?"', e: ['mun', 'est', 'nac'], o: [['h', G => (viva(G) ? '"Ligar para a minha mãe"' : '"Ligar para quem me criou"'), G => (viva(G) ? 'As mães da plateia aprovaram por unanimidade.' : 'A plateia inteira olhou para o próprio celular. Uns três ligaram na hora.')], ['n', 'Listar cinco medidas em ordem', 'Você listou cinco. Lembrou das cinco. É mais raro do que parece.'], ['f', '"Procurar o interruptor."', 'Virou camiseta na mesma noite.']] },
  { x: '"Cachorro-quente leva purê?"', e: ['mun', 'est', 'nac'], o: [['f', '"Leva o que o povo quiser."', 'As duas torcidas acharam que você estava do lado delas.'], ['h', 'Contar do carrinho em frente à sua escola', 'Você descreveu o molho. Três emissoras foram atrás do carrinho.'], ['m', '"Isso é competência municipal."', 'O mediador anotou. Um jurista confirmou, em rede nacional, que não é.']] },
  { x: '"Como <o senhor|a senhora> vai lidar com o Congresso?"', e: ['nac'], o: [['n', 'Mostrar quantos votos faltam e com quem falar', 'Você tinha a lista de cabeça, com aniversário e time. Os líderes desligaram a TV para pensar.'], ['f', '"Com paciência e café."', 'O setor cafeeiro emitiu nota de apoio.'], ['h', 'Comparar com o almoço de domingo da sua família', 'Todo mundo tem um tio que obstrui a sobremesa. Ficou claro para todos.']] },
  { x: '"<O senhor|A senhora> é a favor ou contra?" (o áudio falhou e ninguém ouviu o assunto)', e: ['mun', 'est', 'nac'], o: [['m', '"Sou a favor do debate sobre isso."', '{O adversário|A adversária} disse que era contra. Era a data do Natal.'], ['f', '"Sou contra quem não ouviu a pergunta."', 'O técnico de som ganhou uma salva de palmas.'], ['n', 'Pedir para repetir', 'Você foi <o único|a única> que pediu. A imprensa chamou de "estadista".']] },
  { x: '"Defina {o seu adversário|a sua adversária} em uma palavra."', e: ['mun', 'est', 'nac'], o: [['f', '"Pontual."', 'Ninguém entendeu se era elogio. {Ele|Ela} passou o resto do debate desconfiad{o|a}.'], ['h', 'Contar de quando {ele|ela} te emprestou um guarda-chuva', 'O estúdio amoleceu. {Ele|Ela} também, por engano.'], ['m', '"Posso usar duas?"', 'Usou catorze.']] }
];
const DEB_NO = {
  n: ['Você citou o número com três zeros a mais. Continuou por elegância.', 'Você consultou o papel. O papel era a lista do mercado: "ovos", você declarou, com firmeza.', 'O dado era de outra cidade, de outro ano e de outro assunto.'],
  f: ['A frase de efeito não fez efeito. Dava para ouvir o ar-condicionado.', 'Você ensaiou a frase no espelho. O espelho gostou mais.', 'Você esqueceu o final da frase e terminou com "né?".'],
  h: ['A história era boa, mas era longa. O microfone foi cortado na parte da vaca.', 'Você se emocionou antes de chegar na parte emocionante.', 'No meio da história, uma prima sua corrigiu um detalhe pelo Bobogram, ao vivo.'],
  m: ['O mediador disse: "A pergunta não era essa." Disse também quando você tentou a segunda vez.', 'Você mudou de assunto e caiu num assunto pior.', 'A manobra foi tão longa que você voltou, sem querer, para a pergunta.']
};
// tréplica: o ataque usa a sua vida (o primeiro que servir, em ordem de gravidade)
const ATQ = [
  { se: G => (G.record || []).some(r => r.age >= 18), t: '"<O candidato|A candidata> já morou em prédio com grade em todas as janelas. E não era por causa de criança."', c: '<Ex-Detento|Ex-Detenta>' },
  { se: G => !!quebrada(G), t: G => `"Em ${quebrada(G).y}, me prometeram ${promN(quebrada(G).k)}. Trouxe uma cadeira para esperar." (Mostrou a cadeira.)` },
  { se: G => !!(G.flags && G.flags.impeached) || st(G).h.some(x => x.f === 'cas'), t: '"Da última vez, <o candidato|a candidata> saiu do gabinete tão depressa que esqueceu o casaco. Trouxe o casaco."' },
  { se: G => st(G).ob.some(x => x.s >= 2), t: G => { const x = st(G).ob.find(z => z.s >= 2); return `"Fui visitar ${OB[x.k].a} ${OB[x.k].n} que <ele|ela> começou. Levei um lanche. Deu tempo de comer, digerir e escrever este discurso."`; } },
  { l: 1, se: G => !!G.flags.bbbYear, t: '"<O candidato|A candidata> já foi a um reality para ficar três meses numa piscina. O mandato é de quatro anos e não tem piscina."' },
  { l: 1, se: G => !!(G.career.music && G.career.music.hits), t: '"Canta muito bem. Mas o povo não quer bis, quer calçada."' },
  { l: 1, se: G => !!(G.career.act && G.career.act.lvl >= 2), t: '"É <um grande ator|uma grande atriz>. E está atuando agora."' },
  { se: G => !!(G.career.fb && G.career.fb.stage === 'aposentado'), t: '"No campo, <ele|ela> reclamava do juiz. Imagine com um juiz de verdade."' },
  { l: 1, se: G => G.me.age >= 70, t: '"Com todo o respeito à experiência, <o candidato|a candidata> chamou o tablet de prancheta."' },
  { l: 1, se: G => G.me.age <= 25, t: '"Tenho gravatas mais velhas que <o candidato|a candidata>."' },
  { se: G => B.rico(G), t: '"<O candidato|A candidata> fala em ônibus, mas perguntou ao cobrador se aceitava cheque."' },
  { l: 1, se: G => (G.flags.divorces || 0) >= 2, t: '"Quem não termina casamento vai terminar mandato?"' },
  { l: 1, se: () => true, t: '"<O candidato|A candidata> é gente boa. Eu também tenho um primo gente boa. Não dou a chave do carro."' }
];
const TREP = [
  { k: 'ri', i: '😄', t: 'Rir junto', st: 'f', ok: ['Você riu primeiro e riu melhor. {O adversário|A adversária} ficou segurando a própria piada, sem ter onde colocar.', 'Você completou a piada {dele|dela} com uma mais engraçada. O corte tem dois milhões de visualizações.'], no: ['Você riu sozinh<o|a>, por tempo demais.', 'O riso saiu pelo nariz. O microfone era bom.'] },
  { k: 'as', i: '🤲', t: 'Assumir e pedir desculpa', st: 'h', ok: ['Você disse "é verdade, errei" e parou de falar. O estúdio não estava preparado para isso.', 'Você assumiu olhando para a câmera certa. Isso também conta.'], no: ['Você pediu desculpa por coisas que ninguém sabia.', 'O pedido de desculpa durou mais que a acusação.'],
    t2: 'Dar razão', ok2: ['Você disse "é verdade" e parou de falar. O estúdio não estava preparado para isso.', 'Você concordou com um sorriso e devolveu o tempo que sobrou. {O adversário|A adversária} não soube o que fazer com ele.'], no2: ['Você concordou com tanta vontade que {o adversário|a adversária} ganhou uma salva de palmas.', 'Você deu razão, explicou por que dava e deu mais um pouco. O mediador agradeceu e cortou.'] },
  { k: 'ct', i: '🗡️', t: 'Contra-atacar', st: 'n', ok: ['Você devolveu com data, hora e protocolo. {O adversário|A adversária} pediu água.', 'Você leu em voz alta uma frase {dele|dela} de seis anos atrás. {Ele|Ela} disse que não concordava com aquilo.'], no: ['Você atacou, {ele|ela} se fez de triste e o público ficou com pena de quem não tinha começado.', 'Você acusou {o adversário|a adversária} de uma coisa que foi você que fez.'] }
];
// ---------- 2º turno ----------
const PEDIDO = ['uma rotatória com o nome da mãe', 'a Secretaria de Assuntos do Primo', 'um feriado no aniversário do cachorro', 'uma vaga coberta, para sempre', 'que o brasão ganhe um tamanduá', 'a chave da sala do cafezinho', 'uma estátua de costas para a sede do outro partido', 'meia hora por semana ao microfone, sem assunto'];
// ---------- apuração: zonas por esfera ----------
const ZON = {
  mun: ['Vila Antena', 'Jardim das Tomadas', 'Morro do Varal', 'Centro Velho', 'Conjunto Boa Ideia', 'Parque dos Boletos', 'Bairro do Meio', 'Alto da Caixa d\'Água', 'Beira-Rio', 'Vila Quase Lá'],
  est: ['as cidades com rodoviária', 'as cidades que têm coreto', 'o interior do interior', 'a capital', 'as cidades com nome de árvore', 'as cidades de uma rua só', 'a região dos lagos secos', 'as cidades com festa do milho'],
  nac: ['as cidades com nome de peixe', 'as cidades onde faz frio de manhã', 'quem mora perto de rio', 'quem mora perto de shopping', 'as cidades com ladeira', 'o voto no exterior', 'as cidades que têm uma estátua esquisita', 'as capitais, menos uma', 'os lugares onde o celular não pega']
};
const Z_BOM = ['%Z: deu você, com folga. Ninguém da sua equipe sabia que ia lá.', '%Z: a sua maior votação. Foi onde você errou o nome do lugar.', '%Z: você na frente. Tocaram o jingle na contagem.', '%Z: você ganhou até na mesa dos fiscais do outro lado.', '%Z: deu você. O fiscal conferiu três vezes e depois pediu um santinho.', '%Z: vitória grande. Foi onde a van quebrou e vocês ficaram para o almoço.', '%Z: quase todo mundo votou em você. O resto pediu desculpa.', '%Z: você em primeiro. Disseram que foi pelo pastel.'];
const Z_MAU = ['%Z: péssimo. O seu cartaz estava de cabeça para baixo desde agosto.', '%Z: você ficou atrás do voto em branco.', '%Z: 11 votos. Vocês passaram três dias lá.', '%Z: a concorrência nasceu lá. Você só soube hoje.', '%Z: você ficou em último, atrás de quem desistiu em julho.', '%Z: quase nada. O seu comício caiu no dia da final do bingo.', '%Z: poucos votos. Acharam que o seu número era de uma pizzaria.', '%Z: derrota. Ainda estão com o seu jingle na cabeça, e foi por isso.'];
// ---------- derrota ----------
const PERDEU = [
  { i: '🤝', t: 'Ligar para dar os parabéns', e: { p: 6, i: 5, k: 3 }, r: ['Você ligou, deu os parabéns e desejou sorte. Caiu na caixa postal. O recado virou exemplo em aula de educação cívica.', 'Você ligou às dez da noite. Do outro lado pediram para esperar na linha, e você ouviu o seu próprio jingle como música de espera.', 'Você ligou para cumprimentar. A pessoa eleita atendeu achando que era a pizzaria. Vocês conversaram vinte minutos.', 'Você ligou e deu os parabéns. Do outro lado havia música, fogos e alguém gritando o seu nome no lugar errado da rima.', 'Você cumprimentou quem ganhou pelo viva-voz, com a equipe ouvindo. Foi elegante até a hora em que você achou que tinha desligado.'] },
  { i: '🫵', t: 'Culpar a equipe', e: { p: -3, c: 2 }, r: ['Você culpou a urna, a chuva e o número. O número era bom, disse o contador.', 'Você culpou o jingle, o santinho, o fotógrafo e o clima. O clima foi o único que não respondeu.', 'Você disse que perdeu "por falha de comunicação". A equipe só ficou sabendo pela imprensa.', 'Você pediu a cabeça do marqueteiro. Ele mandou a fatura.', 'Você listou onze culpados. Um deles nem trabalhou na campanha, mas pediu desculpa.'] },
  { i: '📣', t: 'Lançar a próxima candidatura agora mesmo', e: { p: 2, i: -3, x: 5 }, r: ['Às 22h14 você reconheceu a derrota. Às 22h15 lançou a próxima candidatura. O palanque ainda estava quente.', 'Você riscou o ano no banner e escreveu outro por cima, à mão. A equipe aplaudiu de pé, porque as cadeiras já tinham sido devolvidas.', 'Você lançou a próxima campanha no discurso da derrota. Metade do público bateu palma. A outra metade procurava a chave do carro.', 'Você anunciou que volta em dois anos. O dono do carro de som deu desconto por fidelidade.'] },
  { i: '🛋️', t: 'Ir para casa dormir', e: { h: 6 }, r: ['Você foi para casa, regou as plantas e contou para elas. Elas já estavam meio caídas.', 'Você dormiu onze horas. Ninguém pediu foto, ninguém pediu ponte. O travesseiro venceu no primeiro turno.', 'Você chegou em casa, tirou o sapato e guardou os santinhos que sobraram. São 40 mil. Vão durar como rascunho até a velhice.', 'Você desligou o telefone, comeu o bolo da vitória direto da forma e dormiu de sapato. O bolo estava ótimo.', 'Você foi para casa a pé. Ninguém te parou, e a rua estava bonita. Na sua porta tinha um santinho seu, com o rosto para cima.'] }
];
const VITORIA = [
  { i: '🎤', t: 'Agradecer a todos, um por um', e: { p: 5 }, r: ['Você agradeceu ao porteiro do comitê antes de agradecer ao partido. O partido anotou, e o porteiro também.', 'Você agradeceu nominalmente a 214 pessoas. A 215ª ficou magoada.', 'Você agradeceu até ao sonoplasta. O sonoplasta soltou uma vinheta de emoção.', 'Você agradeceu tanto que a equipe de limpeza começou a varrer em volta de você.', 'Você agradeceu à família, aos vizinhos e a um senhor que só estava passando. Ele chorou mais que todos.'] },
  { i: '🕊️', t: 'Chamar os adversários para conversar', e: { c: 7, i: 3 }, r: ['Você ligou para o adversário e ele atendeu no meio do discurso dele. Vocês combinaram o café ao vivo, sem querer.', 'Você convidou os adversários para um café. Foram todos, e um deles pediu o emprego.', 'Você disse que governa para quem votou e para quem não votou. Quem não votou ergueu a cabeça, desconfiado.', 'Você estendeu a mão aos adversários. Um deles contou os dedos depois.', 'Você propôs união. O outro lado pediu a união por escrito, com firma reconhecida.'] },
  { i: '🍽️', t: 'Prometer um churrasco para todo mundo', e: { p: 8, i: -5 }, r: ['Você prometeu churrasco e cumpriu. Deu uma linguiça para cada noventa pessoas, e fizeram uma votação.', 'O churrasco foi anunciado às 23h e desmentido às 8h. Já havia fila.', 'A equipe fez a conta do churrasco: 19 toneladas de linguiça. Ficou combinado que "simbolicamente".', 'Você prometeu churrasco. Em dez minutos, a fila do pão de alho dobrava o quarteirão, e nem carvão havia.', 'Você anunciou o churrasco. Os vegetarianos pediram audiência, os vizinhos pediram silêncio e a equipe pediu demissão.'] }
];
// fechamento da noite: o que aconteceu na sua própria seção
const quebrada = G => st(G).pr.filter(x => x.s === 2).sort((a, b) => b.y - a.y)[0] || null;

// ######################################################################
// DECISÕES DO GABINETE
// D(id, cargos, ícone, título, texto, opções, extra)
// opção: [rótulo, efeitos, resultado, chance?, efeitos se der errado, resultado se der errado]
// efeitos: p povo · c plenário · i imprensa · k karma · h humor · f fama · x experiência · $ dinheiro seu (hoje) · ob começa a obra · m marca · fn(G, c)
// extra: se(G) condição · a(G) pessoa da cena (senão, alguém do gabinete)
// ######################################################################
const DEC = PL.DEC = {};
const D = (id, o, i, t, x, ops, ex) => { DEC[id] = Object.assign({ id, o: o.split(' '), i, t, x, ops }, ex || {}); };
const aI = b => G => b + (G.me.int - 50) / 200;                                              // argumento
const aC = b => G => b + (B.trait('carismatico') ? 0.15 : 0) - (B.trait('timido') ? 0.1 : 0) + (G.fame || 0) / 500; // simpatia
const sk = (k, b) => G => b + (B.skill(k) || 0) / 160;
const parente = kinds => G => B.npcs(kinds).filter(p => p.age >= 20 && p.age <= 75 && !p.away && B.sys.home.perto(G, p) && !st(G).gb.some(x => x.id === p.id) && !(st(G).vi && st(G).vi.id === p.id)).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0] || null;
const obra = (k, s = [1, 3]) => G => st(G).ob.some(x => x.k === k && s.includes(x.s) && !(ESF[st(G).m ? st(G).m.o : ''] === 'mun' && x.c !== G.city));

// ---------- vereador ----------
D('bode', 'vereador', '🐐', 'O bode da praça', 'Um bode mora na praça e comeu o edital da dedetização. A vizinhança se dividiu, e o bode está engordando com isso.', [
  ['Dar a ele o título de cidadão honorário', { p: 8, i: 3, c: -4 }, 'O bode recebeu o título, ficou dois minutos na tribuna e comeu o diploma. Foi a sessão mais assistida do ano.'],
  ['Levar para um sítio', { p: -5, c: 5 }, 'O bode foi para um sítio. Voltou a pé em nove dias, mais magro e com mais apoio popular.'],
  ['Criar uma comissão para ouvir o bode', { c: 6, i: -5 }, 'A comissão se reuniu quatro vezes. O bode faltou a todas. O relatório tem 80 páginas, e ele comeu 30.']
]);
D('lomb8', 'vereador', '🛞', 'A oitava lombada', 'A Rua das Acácias tem duzentos metros e sete lombadas. Os moradores pedem a oitava.', [
  ['Aprovar a oitava', { p: 6, i: -3 }, 'A oitava encostou na sétima. Tecnicamente, aquilo agora é um palco.'],
  ['Tirar três', { p: -6, i: 6 }, 'Você tirou três. No lugar, os moradores puseram cadeiras de praia.'],
  ['Ir medir com uma trena', { p: 4, c: 2 }, 'Você passou a manhã de trena na mão e saiu com dois apelidos e um convite para batizado.']
]);
D('rua2', 'vereador', '🪧', 'Uma rua, dois nomes', 'Duas famílias querem dar nome à mesma rua: a do Seu Anacleto, que tapou o primeiro buraco, e a da Dona Filó, que denunciou o buraco.', [
  ['Rua Anacleto e Filó', { c: 4, p: 4 }, 'A rua se chama Anacleto de um lado e Filó do outro. O carteiro pediu transferência.'],
  ['Sortear na frente de todo mundo', { p: 8, i: 2 }, 'Deu Filó. A família do Anacleto pediu recontagem do único papelzinho.', 0.6, { p: -3, i: 3 }, 'O vento levou os dois papéis. A rua passou a se chamar Rua do Vento, e ninguém reclamou, o que é inédito.'],
  ['Deixar sem nome', { p: -4, c: 2, i: -2 }, 'Ela segue conhecida como "aquela ali". Os entregadores já aceitaram.']
]);
D('semaf4', 'vereador', '🚸', 'Quatro segundos', 'O semáforo da escola dá quatro segundos para atravessar. A diretora mandou um vídeo da turma do maternal tentando.', [
  ['Exigir trinta segundos', { p: 8, c: -2 }, 'Agora são trinta segundos. O maternal atravessa em fila, e os motoristas aprenderam a respirar.'],
  ['Atravessar junto, com a imprensa', { p: 4, i: 7 }, 'Você atravessou de mãos dadas com onze crianças e chegou ao outro lado com nove tipos de gripe.'],
  ['Responder com um ofício', { p: -7, c: 3 }, 'O ofício levou quatro meses para chegar do outro lado da rua. O maternal continua tentando em quatro segundos.']
]);
D('quorum', 'vereador', '🪭', 'Quórum', 'Quarta-feira, duas da tarde. Estão no plenário você, a taquígrafa e um ventilador.', [
  ['Discursar assim mesmo', { i: 4, p: 3 }, 'Você falou por doze minutos. A taquígrafa disse que foi o melhor discurso que ela já resumiu.'],
  ['Contar o ventilador', { c: 6, i: -5 }, 'O quórum foi atingido com o ventilador. Ele balançou a cabeça a tarde inteira e votou com o governo.'],
  ['Ir embora', { p: -5, h: 3 }, 'Você foi embora às 14h10. O ventilador ficou até as seis e hoje é mais bem avaliado.']
]);
D('caramelo', 'vereador', '🐕', 'Visita de um cidadão', 'Um vira-lata caramelo entrou no plenário, deitou na mesa diretora e não sai. A sessão está parada há uma hora. Ele, há duas.', [
  ['Nomear mascote oficial', { p: 9, c: -3 }, 'Tem crachá, almoço e 89% de aprovação. Você pediu para tirar uma foto com ele. Ele aceitou.'],
  ['Ceder a sua cadeira', { p: 6, i: 5, c: -4 }, 'Você passou o dia em pé. O cachorro votou "presente" em tudo.'],
  ['Negociar com um pão de queijo', { c: 5, p: 2 }, 'Ele levou o pão de queijo e a ata. A ata nunca mais foi vista.']
]);
D('poste', 'vereador', '💡', 'O poste no meio da rua', 'Asfaltaram a Rua Nova com o poste no meio. A companhia de luz alega que o poste chegou primeiro.', [
  ['Enfeitar o poste', { p: 7, i: 1 }, 'Pintaram, puseram luzinhas e um banco em volta. Já houve um pedido de casamento. No meio da rua.'],
  ['Brigar com a companhia', { p: 4, i: 4, c: -4 }, 'O poste andou quarenta centímetros em oito meses. É o recorde da companhia.'],
  ['Declarar que é uma rotatória', { c: 5, i: -2 }, 'Por lei, aquilo agora é uma rotatória. Os carros respeitam mais a lei que o poste.']
]);
D('salario', 'vereador depest depfed senador', '💰', 'Sessão das 23h50', '%C vota hoje, às 23h50, o aumento do próprio salário. O item está escondido entre a data da festa junina e a cor do tapete.', [
  ['Votar contra, de pé e com luz acesa', { p: 10, i: 5, c: -10 }, 'Você votou contra e pediu para constar em ata. O aumento caiu por um voto. Ninguém dividiu o elevador com você naquela noite.'],
  ['Votar a favor, baixinho', { p: -11, i: -6, c: 9, $: 18000 }, 'Você disse "sim" num volume que só os cachorros ouviram. O cachorro contou para a imprensa.'],
  ['Estar no banheiro na hora', { c: 3, p: -3, i: -2 }, 'Você passou quarenta minutos no banheiro. Havia outros nove lá. Quase deu quórum.']
]);
D('campinho', 'vereador', '🥅', 'O campinho', 'A molecada joga bola num terreno da prefeitura há vinte anos. Uma construtora quer levantar ali o Residencial Vista do Campinho.', [
  ['Tombar o campinho', { p: 9, c: -6 }, 'O campinho virou patrimônio, com traves de chinelo e tudo. A construtora manteve o nome do prédio, em outro bairro.'],
  ['Decidir nos pênaltis contra a construtora', { p: 8, i: 6 }, 'Você bateu o último pênalti, no ângulo. O engenheiro da construtora chutou de sapato social e escorregou na cláusula três.', sk('futebol', 0.5), { p: -5, i: 3 }, 'Você chutou por cima. A bola caiu no terreno do prédio novo. Foi simbólico.'],
  ['Aprovar o prédio com quadra no térreo', { c: 6, p: -3 }, 'Saiu o prédio, com quadra. A quadra tem horário, uniforme, taxa e um senhor que apita.']
]);
D('wifi', 'vereador prefeito', '📶', 'Internet na praça', 'A praça ganhou internet de graça. A senha tem um cedilha, um til e a data de fundação da cidade, que ninguém sabe.', [
  ['Trocar a senha por "praca123"', { p: 7 }, 'Mil e duzentas pessoas se conectaram ao mesmo tempo. A praça nunca esteve tão cheia e tão calada.'],
  ['Fazer uma placa com a senha', { p: 3, i: -2 }, 'A placa saiu com a senha errada. A cidade está tentando variações em grupo, aos domingos. Virou tradição.'],
  ['Pôr a senha em aula de história', { i: 6, p: -2, k: 2 }, 'Hoje toda criança sabe a data de fundação da cidade. Os adultos pedem emprestado para elas.']
]);
D('feira', 'vereador', '🥟', 'Patrimônio imaterial', 'Os feirantes querem o pastel reconhecido como patrimônio %dR. As padarias querem o pão de queijo. As duas delegações trouxeram amostra.', [
  ['Pastel', { p: 6, c: -2 }, 'O pastel foi reconhecido. As padarias responderam com um pão de queijo recheado de pastel.'],
  ['Pão de queijo', { p: 5, c: -2 }, 'Deu pão de queijo. A feira passou uma semana servindo o pastel sem falar com ninguém.'],
  ['Provar mais uma vez, por segurança', { h: 5, i: -3, p: 2 }, 'Você provou durante três semanas. O parecer saiu com manchas e nenhuma conclusão.']
]);
D('arvore', 'vereador prefeito', '🌳', 'A figueira', 'Uma figueira de noventa anos levantou a calçada, derrubou um muro e está negociando com uma garagem.', [
  ['Mudar a calçada', { p: 6, i: 4, c: -2 }, 'A calçada agora faz a curva da árvore. Os carrinhos de bebê agradecem, e a figueira cresceu dois palmos, de vaidade.'],
  ['Podar', { p: -6, c: 3 }, 'Você autorizou "uma poda leve". Sobrou um cabide.'],
  ['Tombar a árvore e cobrar entrada', { p: -2, i: -4, c: 5 }, 'Houve quem pagasse. A figueira tem hoje mais seguidores que a cidade.']
]);

// ---------- prefeito ----------
D('banco3', 'vereador', '🪑', 'O banco da praça', 'Consertaram o banco da praça e ele ficou virado para a parede. Os dois senhores que sentam ali todo dia dizem que gostaram.', [
  ['Virar o banco', { p: 3, i: 3 }, 'Viraram o banco. Os dois senhores passaram a sentar no chão, de frente para a parede.'],
  ['Deixar como está', { p: 4 }, 'O banco ficou. Alguém pintou uma janela na parede, com cortina e um gato.'],
  ['Sentar lá com eles', { p: 6, h: 4, c: -2 }, 'Você sentou. Em meia hora, entendeu a parede. Faltou a duas reuniões.']
]);
D('sirene', 'vereador', '🕛', 'A sirene do meio-dia', 'A fábrica fechou, mas a sirene do meio-dia continua tocando, e ninguém sabe quem liga. O bairro inteiro almoça por ela.', [
  ['Mandar desligar', { p: -6, i: 4 }, 'Desligaram. O bairro almoçou às três, com raiva, e você almoçou sem ninguém na mesa ao lado.'],
  ['Tombar a sirene', { p: 7, i: 2 }, 'A sirene virou patrimônio, com placa. No dia da placa, tocou onze minutos atrasada, de emoção.'],
  ['Descobrir quem liga', { p: 3, h: 3 }, 'Era o vigia, aposentado há seis anos. Ele tem a chave e um relógio muito bom. Você não contou para ninguém.', 0.6, { p: 1 }, 'Você ficou de campana até meio-dia e um. A sirene tocou nas suas costas.']
]);
D('l407', 'prefeito', '🚌', 'A linha 407', 'A linha 407 leva 1h40 para andar seis quilômetros, porque dá a volta na casa do cunhado de um ex-diretor.', [
  ['Cortar a volta', { p: 9, c: -5 }, 'O cunhado comprou uma bicicleta. A cidade chegou cedo no trabalho e não soube o que fazer com o tempo.'],
  ['Andar no 407 com o secretário', { p: 5, i: 5 }, 'Vocês saíram às 7h e chegaram às 8h40 com nove reclamações, duas mudas de planta e um currículo.'],
  ['Pôr um sanfoneiro no ônibus', { p: 4, i: -3, h: 2 }, 'A viagem continua com 1h40, mas agora tem bis.']
]);
D('tarifa', 'prefeito', '🪙', 'Vinte centavos', 'A planilha diz que a passagem precisa subir vinte centavos. A planilha não pega ônibus.', [
  ['Subir', { p: -10, c: 4 }, 'Subiu vinte centavos. Ninguém tem vinte centavos. Os cobradores estão dando troco em bala.'],
  ['Segurar e cortar gasto do gabinete', { p: 8, c: -6 }, 'Você cortou o café, a floricultura e o segundo carro. %A trouxe garrafa térmica de casa e cobra aluguel da xícara.'],
  ['Subir, mas com ventilador nos ônibus', { p: -3, i: 3, c: 2 }, 'O ventilador vem de fábrica virado para o motorista. É um começo.']
]);
D('buraco3', 'prefeito', '🕳️', 'O aniversariante', 'Um buraco da Avenida Central fez três anos. Teve bolo, vela e perfil no Bobogram, com mais seguidores que a prefeitura.', [
  ['Tapar no meio da festa', { p: 7, i: 6 }, 'Você chegou com o caminhão na hora do parabéns. A última foto do buraco é sua, de pá na mão.'],
  ['Mandar um cartão', { p: -4, i: 4, f: 1 }, 'O cartão dizia "felicidades e muitos anos de vida". O buraco agradeceu e cresceu.'],
  ['Inaugurar como lago', { p: -8, i: -6, c: 3 }, 'Vieram três patos. A imprensa mediu a profundidade com uma vara e um estagiário.']
]);
D('noel', 'prefeito', '🎅', 'Doze metros de Natal', 'Chegou a decoração de fim de ano: um Papai Noel inflável de doze metros que não para em pé.', [
  ['Amarrar no prédio da prefeitura', { p: 6, i: 4 }, 'De longe, parece que ele está olhando pela sua janela. De perto também.'],
  ['Deixar deitado, "descansando"', { p: 8, i: 1 }, 'As crianças aprovaram. Os pais também: foi o primeiro Papai Noel com quem se identificaram.'],
  ['Devolver', { p: -5, c: 4 }, 'A empresa aceitou de volta, vazio. A foto dele murchando na praça passou no jornal da noite, em câmera lenta.']
]);
D('niver', 'prefeito', '🎂', 'Aniversário da cidade', 'Tem verba para uma festa: um cantor famoso por quarenta minutos ou dezesseis artistas daqui por dois dias.', [
  ['O famoso', { p: 6, i: -5 }, 'Ele cantou quarenta minutos e chamou a cidade pelo nome da vizinha. Duas vezes.'],
  ['Os dezesseis', { p: 5, i: 6, c: 1 }, 'O dentista do posto tocou bateria. Metade da cidade descobriu que tinha primo sanfoneiro.'],
  ['Subir no palco você mesm<o|a>', { p: 9, i: 5, f: 2 }, 'Você cantou três músicas. A guarda municipal pediu bis pelo rádio.', sk('canto', 0.3), { p: -4, i: 6, h: 2 }, 'Você cantou três músicas. A queima de fogos foi antecipada em vinte minutos.']
]);
D('capiv', 'prefeito', '🦫', 'Ocupação', 'Quarenta capivaras ocuparam o gramado da prefeitura e não aceitam reunião.', [
  ['Declarar área de proteção', { p: 8, i: 4, c: -4 }, 'As capivaras ficaram com o gramado. O estacionamento, por enquanto, é compartilhado.'],
  ['Contratar um consultor de capivaras', { c: 5, i: -7 }, 'O consultor passou dois meses observando e concluiu que são capivaras.'],
  ['Mudar a rota com uma trilha de milho', { p: 5, c: 3 }, 'Deu certo. Agora elas estão na Câmara.', 0.65, { p: 2, i: 4 }, 'Vieram mais sessenta.']
]);
D('quase', 'prefeito', '🏚️', 'Faltam a porta e a placa', 'A gestão anterior deixou uma creche 94% pronta. Faltam a porta e a placa, e a placa já veio com o nome da gestão anterior.', [
  ['Terminar e dar o crédito', { p: 6, c: 6, k: 4 }, 'Você inaugurou a creche com a placa dos outros. A gestão anterior foi, chorou e te deu um abraço de quem não tinha argumento.'],
  ['Terminar e trocar a placa', { p: 4, i: -8 }, 'A placa nova ficou por cima da velha. A velha é maior.'],
  ['Deixar sem porta', { p: -9, c: 2 }, 'A creche tem tudo, menos entrada. Os pais entregam as crianças pela janela da secretaria.']
]);
D('radar', 'prefeito', '📸', 'O radar da Rua Quinze', 'O radar novo multou a ambulância, o desfile da escola e um senhor empurrando uma geladeira.', [
  ['Cancelar as multas', { p: 7, c: -3 }, 'O senhor da geladeira emoldurou a multa. Dizia "42 km/h", e ele tem orgulho.'],
  ['Regular o radar', { i: 4, p: 2 }, 'Regulado, o radar não multou mais ninguém. Descobriram depois que estava desligado.'],
  ['Manter: lei é lei', { p: -8, i: 2, c: 4 }, 'A ambulância passou a esperar o sinal. O desfile agora é devagar.']
]);
D('relogio', 'prefeito', '🕰️', 'Quarenta minutos', 'O relógio da praça atrasa quarenta minutos desde antes de você nascer. A cidade se acostumou e chega a tudo quarenta minutos depois.', [
  ['Consertar', { p: -5, i: 4 }, 'No dia seguinte, a cidade inteira se atrasou quarenta minutos para tudo. Pediram o relógio antigo de volta.'],
  ['Mudar o horário oficial', { p: 8, c: -5 }, 'O horário local é agora quarenta minutos mais tarde. O ônibus intermunicipal chega antes de sair.'],
  ['Pôr uma plaquinha: "some 40"', { p: 5, i: 2 }, 'As crianças aprenderam a somar. A rede municipal subiu quatro posições em matemática.']
]);
D('merenda', 'prefeito', '🌭', 'Ato na porta', 'A nutricionista tirou a salsicha da merenda. Há crianças de oito anos na porta da prefeitura, com cartaz e palavra de ordem rimada.', [
  ['Receber a comissão de crianças', { p: 7, i: 5 }, 'A negociação durou duas horas. A líder tem sete anos e cedeu só na parte da beterraba.'],
  ['Ficar com a nutricionista', { p: -4, i: 6, k: 2 }, 'A salsicha não voltou. Um menino te chamou de "adulto", com nojo.'],
  ['Salsicha às sextas', { p: 6, c: 2, i: -2 }, 'A frequência escolar às sextas chegou a 104%. Apareceram alunos de outra cidade.']
]);
D('mascote', 'prefeito', '🧱', 'O mascote', 'O concurso para escolher o mascote da cidade foi vencido, no voto, por um paralelepípedo com olhos.', [
  ['Aceitar o resultado', { p: 8, i: 2 }, 'O Paralelo desfila todo ano. Quem está dentro da fantasia é %A, e dentro dela não entra vento.'],
  ['Refazer o concurso', { p: -6, i: -3, c: 3 }, 'O segundo concurso foi vencido por outro paralelepípedo, primo do primeiro.'],
  ['Pôr um chapéu nele', { p: 5, i: 3 }, 'Com chapéu, ficou a cara do seu antecessor. Ninguém comenta. Todo mundo fotografa.']
]);
D('irma', 'prefeito', '🌸', 'Cidade-irmã', 'Uma cidade do outro lado do mundo quer ser irmã da sua. Mandou trezentas mudas de cerejeira e um intérprete muito educado.', [
  ['Plantar tudo na avenida', { p: 7, i: 4 }, 'Floresceram todas na mesma semana. A cidade parou para olhar e bateu o carro.'],
  ['Retribuir com um carregamento de goiabada', { p: 5, i: 5, h: 2 }, 'A cidade-irmã mandou um agradecimento de quatro páginas. O intérprete resumiu: "mandem mais".'],
  ['Responder "ok"', { i: -5, c: 2 }, 'O intérprete olhou o "ok" por muito tempo. Traduziu com três parágrafos, por vergonha.']
]);
D('pontef', 'prefeito', '🌉', 'O outro lado', 'A ponte ficou pronta. O outro lado, não: do lado de lá tem um pasto, uma cerca e uma vaca que não foi consultada.', [
  ['Fazer uma rua do lado de lá', { p: 8, c: -6, m: 'rualado' }, 'Fizeram a rua. Ela liga a ponte à cerca. É a melhor pavimentação da região.'],
  ['Pôr um mirante na ponta', { p: 6, i: 5 }, 'A ponte virou passeio de domingo. As pessoas vão até o fim, olham a vaca e voltam.'],
  ['Homenagear a vaca', { p: 7, i: -2, c: -1 }, 'A ponte leva o nome da vaca. No dia da inauguração, ela virou de costas.']
], { se: obra('ponte') });
D('espuma', 'prefeito', '🫧', 'Espuma', 'Alguém despejou sabão em pó no chafariz. A praça está debaixo de um metro de espuma e tem gente levando roupa.', [
  ['Decretar o Dia da Espuma', { p: 9, i: 2, c: -2 }, 'Todo ano tem. O comércio de sabão patrocina, e os cachorros da cidade nunca estiveram tão brancos.'],
  ['Investigar', { i: -3, c: 4 }, 'A guarda concluiu que foi "alguém com sabão". O inquérito cheira bem.'],
  ['Entrar na espuma', { p: 7, i: 5, h: 5 }, 'Você entrou de roupa social e saiu quarenta minutos depois. Acharam também uma bicicleta e um vereador.']
], { se: obra('chaf') });

// ---------- plenário (deputados e senador) ----------
D('chave2', 'prefeito', '🗝️', 'A chave da cidade', 'A cidade tem uma chave simbólica de um metro, para dar a visitantes ilustres. Um visitante de 1998 devolveu a dele. Veio com um bilhete: "não abriu nada".', [
  ['Mandar fazer uma porta', { p: 7, i: 2 }, 'A porta fica no meio da praça, sem parede. A chave abre. Tem fila para passar, aos domingos.'],
  ['Pendurar no gabinete', { c: 2 }, 'A chave caiu às quatro da tarde em cima da mesa de reunião. Foi a reunião mais curta do ano.'],
  ['Dar a chave a quem varre a praça', { p: 8, k: 3 }, 'O varredor recebeu a chave, apoiou na vassoura e disse que já tinha a outra, a do portão de serviço.']
]);
D('mudo', 'prefeito', '📞', 'Ouvidoria', 'A ouvidoria recebeu três mil ligações no mês. Duas mil e setecentas são da mesma senhora, que liga para saber se está tudo bem.', [
  ['Ligar de volta', { p: 6, h: 5 }, 'Você ligou. Ela perguntou se você tinha almoçado. Você tinha uma cidade para tocar e ficou quarenta minutos.'],
  ['Contratar a senhora', { p: 5, c: 3 }, 'Agora é ela quem atende. As reclamações caíram pela metade, porque as pessoas ficam com vergonha.'],
  ['Limitar a uma ligação por dia', { p: -5, i: -3 }, 'Ela passou a ligar uma vez e não desligar.']
]);
D('placaer', 'prefeito', '🪧', 'Bem-vindo', 'A placa na entrada da cidade foi trocada e saiu com o nome da cidade vizinha. A cidade vizinha está gostando.', [
  ['Trocar a placa de madrugada', { p: 2, i: -2 }, 'Trocaram às três da manhã. O funcionário aproveitou e corrigiu uma vírgula que incomodava desde a outra gestão.'],
  ['Propor uma troca de placas', { p: 6, c: 2 }, 'As duas cidades trocaram de nome por um fim de semana. Quatro pessoas voltaram para a casa errada, e uma ficou.'],
  ['Dizer que foi homenagem', { i: 4, p: -3 }, 'A vizinha agradeceu a homenagem e mandou um queijo. O queijo tinha o nome da cidade deles, certo.', 0.55, { i: -4, p: -3 }, 'O repórter perguntou homenagem a quê. Você olhou para a placa. A placa não ajudou.']
]);
D('piscina2', 'prefeito', '🏊', 'Verão', 'A piscina pública abriu com água, salva-vidas e um cartaz de dezenove proibições. A última é "proibido molhar".', [
  ['Arrancar o cartaz', { p: 8, i: -2 }, 'Você arrancou o cartaz e levou uma bolada. Pelo item sete, a bolada era proibida.'],
  ['Deixar três regras', { p: 5, c: 2 }, 'Ficaram três: não corra, não empurre e devolva a boia. A boia nunca foi devolvida.'],
  ['Mergulhar de roupa', { p: 9, i: -5, h: 5 }, 'Você mergulhou de roupa, sapato e crachá. A foto rodou o país, e o relógio ainda tem água dentro.']
]);
D('receita', 'depest depfed senador', '🎂', 'O papel errado', 'Você está na tribuna, com cinco minutos e o plenário cheio. %A imprimiu uma receita de bolo de fubá no lugar do discurso.', [
  ['Ler a receita com convicção', { p: 9, i: 6 }, 'Você leu "bata até ficar homogêneo" olhando para a oposição. Aplaudiram de pé. O bolo ficou famoso.', aC(0.55), { p: 2, i: -5 }, 'Você perdeu o fio em "uma pitada de sal". O taquígrafo pediu para repetir a temperatura do forno.'],
  ['Improvisar', { c: 4, i: 3 }, 'Você improvisou cinco minutos sem dizer nada errado. É mais difícil do que falar certo.', aI(0.55), { c: -4, p: -2 }, 'Você disse "e digo mais" quatro vezes e não disse mais.'],
  ['Pedir uma questão de ordem', { c: 6, p: -3 }, 'Ninguém sabia qual era a questão nem qual era a ordem. O assunto rendeu a tarde.']
]);
D('vista', 'depest depfed senador', '📁', 'Pedido de vista', 'Voltou ao plenário um projeto que alguém pediu para ler com calma em %Y31. Ninguém lembra do que trata. A pasta tem cheiro.', [
  ['Votar a favor, por respeito', { c: 5, i: -4 }, 'Aprovado por unanimidade. Era a autorização para trocar uma lâmpada do plenário. Acenderam para comemorar. Não acendeu.'],
  ['Ler o projeto inteiro', { i: 7, c: -2, x: 3 }, 'Era bom. Resolvia, em %Y31, um problema que começou em %Y20.'],
  ['Pedir vista de novo', { c: 4, p: -5 }, 'Você pediu vista até a próxima geração. A pasta voltou para a gaveta e suspirou.']
]);
D('madruga', 'depest depfed senador', '🥱', 'Quatro da manhã', 'Votação às quatro da manhã. O colega do lado dorme de boca aberta, e o painel espera o voto dele.', [
  ['Acordar com jeitinho', { c: 6 }, 'Você deu um toque no ombro. Ele acordou, votou, agradeceu e perguntou em que cidade estava.'],
  ['Apertar por ele', { c: 3, i: -9, k: -5 }, 'Você apertou. Havia uma câmera, duas testemunhas e, mais tarde, um pedido de desculpas em nota.'],
  ['Mandar uma foto para a imprensa', { i: 7, c: -9 }, 'A foto correu o país. Ele mandou imprimir e hoje usa na campanha: "%N me acorda, eu voto por você".']
]);
D('dianac', 'depest depfed senador', '📅', 'Dia de quê?', 'Chegaram 41 propostas de data comemorativa. Só cabe uma na pauta.', [
  ['Dia do Chinelo Arrebentado', { p: 7, m: 'dia1' }, 'Aprovado. A data é celebrada com um pé só.'],
  ['Dia do Primo Distante', { p: 6, h: 2, m: 'dia2' }, 'Aprovado. No primeiro ano, 14 mil pessoas receberam visita sem aviso.'],
  ['Dia do Guarda-Chuva Esquecido', { p: 7, m: 'dia3' }, 'Aprovado. A cerimônia foi remarcada por causa da chuva. Ninguém tinha guarda-chuva.'],
  ['Nenhuma: tem coisa mais séria', { i: 7, p: -3, c: -4 }, 'Você votou contra todas. O autor da proposta do Primo Distante é seu primo distante.']
]);
D('dia2', 'depest depfed senador', '🎉', 'Primeira edição', 'Chegou a primeira comemoração da data que você criou. Tem palanque, bolo e pouca gente.', [
  ['Discursar como se fosse uma multidão', { p: 5, i: 3 }, 'Na gravação, com o ângulo certo, eram milhares. Eram dezenove, e uma era a dona do bolo.', aC(0.6), { i: -4 }, 'O vento virou a câmera e mostrou as cadeiras. As cadeiras eram muito bonitas.'],
  ['Transformar em feriado', { p: 9, c: -8 }, 'Virou feriado. O comércio ficou sem entender, fechou e gostou.'],
  ['Mandar uma nota', { p: -4, c: 2 }, 'A nota foi lida em voz alta por alguém que achava que era outra data.']
], { se: G => ['dia1', 'dia2', 'dia3'].some(k => st(G).k[k] && G.year > st(G).k[k]) });
D('emenda', 'depest depfed senador', '🏗️', 'Três prefeitos na sala de espera', 'Você tem direito a uma emenda. Na sala de espera há três prefeitos, cada um com uma maquete no colo.', [
  ['O ginásio', { p: 5, c: 2, ob: 'gina' }, 'O prefeito do ginásio chorou em cima da maquete. A maquete já veio com goteira.'],
  ['O posto de saúde', { p: 6, i: 3, ob: 'hosp' }, 'O prefeito do posto saiu correndo para dar a notícia e esqueceu a maquete. Ela serve de peso de papel.'],
  ['Dividir por três', { c: 7, p: -4, i: -4 }, 'Cada um recebeu um terço. Há hoje um terço de ginásio, um terço de posto e uma escada.']
], { se: G => !st(G).ob.some(x => x.k === 'gina' || x.k === 'hosp') });
D('cafe', 'depest depfed senador', '☕', 'O cafezinho', 'Descobriram que o cafezinho %dC custa mais que a reforma do telhado. O telhado, aliás, está pingando no café.', [
  ['Cortar o café', { p: 8, i: 5, c: -12 }, 'Foram onze dias. A produtividade não mudou, e isso foi o que mais assustou.'],
  ['Trazer garrafa térmica de casa', { p: 6, c: -2, i: 3 }, 'A sua garrafa virou ponto de encontro. Três acordos foram fechados em volta dela, e um deles era sobre açúcar.'],
  ['Defender que é instrumento de trabalho', { c: 8, p: -7 }, 'Você defendeu o café por vinte minutos sem parar para respirar. Foi a melhor prova possível.']
]);
D('novecentas', 'depest depfed senador', '📚', 'Novecentas páginas', 'O líder do partido pede o seu voto num projeto de 900 páginas, para daqui a uma hora. Você leu a capa.', [
  ['Ler o que der', { i: 7, c: -3, x: 3 }, 'Na página 611 havia uma receita de pudim e um imposto novo. O imposto caiu. O pudim foi mantido.', aI(0.6), { i: -2, c: -3 }, 'Você leu 40 páginas e discursou contra. Eram 40 páginas de agradecimento.'],
  ['Votar com o líder', { c: 9, p: -4 }, 'Você votou "sim". Só depois soube que tinha virado madrinha de uma estrada.'.replace('madrinha', '<padrinho|madrinha>')],
  ['Perguntar ao estagiário', { c: 2, i: 4 }, 'O estagiário leu tudo no ônibus e fez um resumo em guardanapo. O guardanapo foi anexado ao processo.']
]);
D('turma7', 'depest depfed senador', '🎒', 'O sétimo ano', 'Uma turma de sétimo ano visita %C. Uma menina levanta a mão e pergunta o que exatamente você faz.', [
  ['Contar a verdade', { p: 7, i: 3, k: 2 }, 'Você explicou que passa metade do dia esperando a outra metade. A menina anotou "igual meu pai".'],
  ['Mostrar o botão de votar', { p: 5, c: -1 }, 'Você deixou cada um apertar o botão desligado. O sétimo ano aprovou sorvete por unanimidade. O botão estava ligado.', 0.6, { p: 6, c: -5 }, 'O botão estava ligado. Tramita no plenário o Projeto do Sorvete, com relatoria do 7º B.'],
  ['Chamar %A para responder', { p: -3, c: 2 }, '%A falou por quinze minutos. A menina virou para a professora e disse: "então ninguém sabe".']
]);
D('sobras', 'depest depfed senador', '🪑', 'A comissão que sobrou', 'Distribuíram as comissões. Para você ficou a presidência da Comissão de Assuntos que Sobraram.', [
  ['Aceitar com gosto', { c: 5, p: 3, x: 3 }, 'Você herdou a comissão com três cadeiras, um mimeógrafo e um caso não resolvido sobre galinhas. Está adorando.'],
  ['Exigir uma comissão de verdade', { c: -7, i: 3, p: 2 }, 'Você foi transferid<o|a> para a Comissão de Protocolo. Ela protocola as outras.'],
  ['Convocar audiência pública', { p: 6, i: 5, c: -2 }, 'Apareceram 400 pessoas com assuntos que sobraram. A mais nova tem um assunto de %Y18.']
]);
D('sogra', 'depest depfed senador vereador', '👏', 'Moção de aplausos', 'Um colega pede o seu voto para uma moção de aplausos à própria sogra.', [
  ['Aprovar', { c: 6, i: -3 }, 'A sogra veio receber. Falou por meia hora, corrigiu a gravata do genro e foi embora levando o microfone.'],
  ['Emendar: a todas as sogras', { p: 7, c: 2 }, 'Aprovado por unanimidade e medo.'],
  ['Votar contra', { c: -7, p: 2, i: 3 }, 'Você votou contra. No Natal, uma sogra que não é sua te mandou um cartão em branco.']
]);
D('trocapart', 'depest depfed senador vereador', '🔄', 'Janela partidária', 'O %P te convidou para trocar de partido. Oferece uma sala maior e um lugar com janela, no sentido literal.', [
  ['Trocar', { c: 8, p: -5, i: -4, fn: (G, c) => { pol(G).party = strPart(c.pt); } }, 'Você trocou de partido na terça e discursou contra o partido antigo na quarta, por engano, com o discurso velho.'],
  ['Ficar onde está', { p: 4, c: -2 }, 'Você ficou. O seu partido comemorou com um bolo que dizia "bem-vind<o|a>", reaproveitado.'],
  ['Pedir só a janela', { h: 3, c: 2 }, 'Você ganhou a janela. Dá para o prédio ao lado, que tem uma janela que dá para a sua.']
], { extra: G => ({ pt: pick(PART.filter(x => x !== partOf())) }) });

// ---------- governador ----------
D('elevador', 'depest depfed senador', '🛗', 'Entre o segundo e o terceiro', 'O elevador %dC parou entre dois andares com você, dois adversários e o relator do orçamento. O técnico chega em uma hora.', [
  ['Votar alguma coisa', { c: 8, i: -2 }, 'Vocês aprovaram três emendas e uma pizza. A pizza chegou pelo alçapão, antes do técnico.'],
  ['Puxar conversa sobre os filhos', { c: 6, h: 3 }, 'Os três têm filho com a mesma professora. Quando a porta abriu, ninguém queria sair no meio da história.'],
  ['Subir pelo alçapão', { p: 5, c: -3 }, 'Você saiu pelo teto, com graxa até a gola, e chegou a tempo de votar. Votou no botão errado.', 0.5, { p: -2, h: -3 }, 'Você entalou da cintura para cima. O relator segurou o seu sapato por cinquenta minutos.']
]);
D('minuto1', 'depest depfed senador', '🤐', 'Um minuto de silêncio', 'Pediram um minuto de silêncio por uma árvore que caiu. Já dura quatro, porque ninguém quer ser a pessoa que recomeça a falar.', [
  ['Recomeçar', { i: 4, c: -4 }, 'Você disse "bom" e 80 cabeças viraram. Dá para dizer que foi o seu discurso mais ouvido.'],
  ['Ficar em silêncio também', { c: 5 }, 'Durou onze minutos. Foi a sessão mais elogiada da década, e a ata tem uma linha.'],
  ['Plantar outra no lugar', { p: 7, k: 3 }, 'Você saiu na ponta do pé e voltou com terra na mão. A muda tem uma placa e já dá sombra para uma formiga.']
]);
D('morro', 'governador', '⛰️', 'O morro da divisa', 'Duas cidades disputam um morro na divisa. O morro não se manifestou.', [
  ['Dividir ao meio', { c: 5, p: 2 }, 'A linha passou no meio de uma casa. A família janta numa cidade e lava a louça na outra.'],
  ['Dar independência ao morro', { p: 6, i: 5, c: -5 }, 'O morro tem hoje onze habitantes, hino e um embaixador.'],
  ['Disputa de cabo de guerra', { p: 9, i: 2 }, 'Quatro mil pessoas de cada lado. Ganhou a cidade da esquerda, e o morro andou meio metro.', 0.6, { p: 5, i: -4 }, 'A corda arrebentou. Oito mil pessoas sentaram ao mesmo tempo. Tremeu em três municípios.']
]);
D('trecho', 'governador', '🛣️', 'O trecho bom', 'Uma rodovia estadual tem um trecho tão bom, mas tão bom, que os motoristas param para tirar foto. São 300 metros.', [
  ['Descobrir quem fez e contratar', { p: 8, i: 5, c: -4 }, 'Foi a Dona Elza, com dois sobrinhos e um rolo emprestado. Hoje ela é secretária de Estado e não atende depois das seis.'],
  ['Usar na propaganda', { p: 4, i: -4 }, 'O comercial mostrou os 300 metros por trinta segundos, bem devagar.'],
  ['Levar turistas', { p: 5, c: 3 }, 'Tem mirante, guia e uma lojinha que vende asfalto em potinho.']
]);
D('milho', 'governador', '🌽', 'A festa do milho', 'A festa do milho começa em vinte minutos, a noventa quilômetros. O helicóptero oficial está de tanque cheio e olhando para você.', [
  ['Ir de helicóptero', { p: -6, i: -8, h: 3 }, 'O vento das hélices estourou metade do milho em exposição. Tecnicamente, você inventou a pipoca aérea.'],
  ['Pegar carona num trator', { p: 9, i: 5 }, 'Você chegou com três horas de atraso, coberto de palha e com o voto do tratorista.'.replace('coberto', '<coberto|coberta>')],
  ['Mandar %V', { p: 2, c: 4, fn: G => { st(G).k.vice = G.year; } }, '%V foi, discursou e coroou a Rainha do Milho. A foto saiu em página inteira. Você saiu na legenda, no nome da estrada.']
], { se: G => !!st(G).vi });
D('hino', 'governador', '🎼', 'O hino do estado', 'Uma pesquisa mostrou que 91% das pessoas cantam o hino do estado fazendo "lá-lá-lá" da segunda estrofe em diante.', [
  ['Oficializar o lá-lá-lá', { p: 10, i: 3, c: -3 }, 'O hino agora tem uma estrofe e quatro minutos de lá-lá-lá. Nunca foi cantado com tanta emoção.'],
  ['Distribuir a letra', { p: -3, i: 4 }, 'Foram impressos dois milhões de folhetos. Leram a letra e entenderam por que ninguém cantava.'],
  ['Fazer um concurso para um hino novo', { p: 4, c: -5, i: 3 }, 'Venceu uma música sobre uma ex. O estado inteiro sabe de cor e já chorou no estádio.']
]);
D('secador', 'governador', '💨', 'Quatro mil ventiladores', 'As escolas pediram ventilador. A licitação entregou quatro mil secadores de cabelo.', [
  ['Devolver e refazer', { c: -4, i: 6, p: 3 }, 'Vieram os ventiladores certos, em maio. Em maio faz frio.'],
  ['Pôr no modo frio e distribuir', { p: 5, i: -4 }, 'Cada aluno tem o seu. A sala não ficou mais fresca, mas a foto da formatura ficou um espetáculo.'],
  ['Trocar com o sindicato dos cabeleireiros', { p: 7, c: 2 }, 'Os cabeleireiros tinham quatro mil ventiladores e nenhuma explicação. Trocaram. Ninguém pergunta.']
]);
D('dezoito', 'governador', '🚑', 'Dezoito prefeitos', 'Dezoito prefeitos pediram audiência no mesmo dia. Todos querem a mesma ambulância.', [
  ['Sortear', { p: 3, i: 3, c: -3 }, 'Ganhou uma cidade de 900 habitantes, que não tem rua onde a ambulância caiba.'],
  ['Escala: três semanas para cada um', { p: 6, c: 5 }, 'A ambulância virou itinerante. Tem mais quilômetro que o ônibus da banda.'],
  ['Comprar dezoito', { p: 9, i: 2, c: -8 }, 'Vieram dezoito, todas iguais. Na primeira noite, os motoristas pegaram a errada e trocaram de cidade.']
]);
D('represa', 'governador', '🌊', 'A cidade debaixo d\'água', 'A represa baixou e a cidade antiga apareceu inteira, com praça, padaria e uma placa de "volto já".', [
  ['Abrir para visita', { p: 8, i: 5 }, 'Seu Ovídio, de 88 anos, encontrou a própria casa e reclamou da pintura.'],
  ['Procurar quem escreveu a placa', { p: 5, i: 7 }, 'Acharam o padeiro. Ele voltou.'],
  ['Encher de novo, sem alarde', { p: -6, c: 4 }, 'A água subiu na madrugada. A padaria tinha acabado de vender o primeiro pão em cinquenta anos.']
]);
D('pedagio', 'governador', '🚧', 'O segundo pedágio', 'A concessionária quer pôr um pedágio a oitocentos metros do outro. Diz que é para quem esqueceu de pagar o primeiro.', [
  ['Negar', { p: 10, c: -6 }, 'Você negou. A concessionária botou no lugar uma placa: "Aqui teria um pedágio". Muita gente freia mesmo assim.'],
  ['Autorizar, com banheiro limpo', { p: -5, c: 7, i: 1 }, 'O banheiro é tão bom que tem gente que paga só para usar. Já ganhou prêmio.'],
  ['Trocar um pelo outro', { p: 2, c: 3 }, 'Fecharam o primeiro e abriram o segundo. O cobrador é o mesmo e foi andando.']
]);
D('lago', 'governador', '🦆', 'O Instituto do Lago', 'Você descobriu um órgão estadual com 63 funcionários que cuida de um lago. O lago secou em %Y42.', [
  ['Fechar', { p: 6, i: 6, c: -9 }, 'Fechou. No último dia, os 63 fizeram um minuto de silêncio na beira. Choveu um pouco.'],
  ['Encher o lago', { p: 8, c: 4, i: -2 }, 'O lago voltou, com pato e tudo. Os 63 funcionários ficaram muito nervosos: era a primeira vez.'],
  ['Mudar para Instituto da Saudade do Lago', { p: 2, c: 7, i: -5 }, 'O orçamento dobrou. A saudade precisa de estrutura.']
]);
D('onca', 'governador', '🐆', 'A onça', 'A onça do zoológico estadual fugiu. Foi encontrada na Assembleia, deitada debaixo do ar-condicionado.', [
  ['Esperar ela acordar', { p: 5, i: 5, c: -6 }, 'Ela dormiu duas sessões. Nunca houve tanta pontualidade na saída.'],
  ['Ir buscar com o tratador', { p: 8, i: 6, h: -2 }, 'Você entrou atrás do tratador, atrás de uma cadeira, atrás de %A. A onça bocejou. Saiu na capa.'],
  ['Dar um crachá', { p: 4, c: 3, i: -2 }, 'Tem crachá de assessora. É a única que os deputados respeitam em plenário.']
]);

// ---------- presidente ----------
D('biscoito', 'presidente', '🍪', 'Crise: biscoito ou bolacha', 'Um ministro disse "bolacha" numa entrevista. O outro corrigiu ao vivo: "biscoito". O país está parado há dois dias.', [
  ['Decretar que é biscoito', { p: 3, i: -4, c: 1 }, 'Meio país comemorou. A outra metade passou a comprar "bolacha" em voz alta, na sua frente.'],
  ['Decretar que é bolacha', { p: 3, i: -4, c: 1 }, 'Meio país comemorou. A outra metade mandou pacotes para o palácio, com o rótulo grifado.'],
  ['Comer os dois ao vivo e não dizer nada', { p: 9, i: 5 }, 'Foram onze minutos de mastigação em rede nacional. A crise acabou no farelo.', aC(0.65), { p: -4, i: 6 }, 'Você engasgou e pediu água. Um especialista jura que ouviu "bol". A crise dobrou.']
]);
D('feijao', 'presidente', '🍛', 'Crise: o feijão', 'O almoço oficial serviu o feijão por cima do arroz. Metade do país ligou. A outra metade está esperando a linha desocupar.', [
  ['Pratos divididos, com uma parede de farofa', { p: 8, c: 5 }, 'A Farofa da Conciliação foi servida em porcelana. O PFIC e o PFEB almoçaram na mesma mesa pela primeira vez. De costas.'],
  ['Demitir o cozinheiro', { p: -7, i: -5 }, 'O cozinheiro abriu um restaurante em frente ao palácio. Tem fila, e você sente o cheiro.'],
  ['Virar o prato de cabeça para baixo', { p: 5, i: 6, c: -3 }, 'Tecnicamente, atendeu os dois lados. A toalha era do Império.']
]);
D('gato', 'presidente', '🐈', 'O gato do palácio', 'Um gato mora no palácio há três governos. Hoje, dormiu em cima do acordo comercial, e a delegação estrangeira está esperando.', [
  ['Esperar o gato acordar', { p: 7, i: 4, c: -2 }, 'A cerimônia atrasou duas horas. Assinaram em volta dele. Há uma pata no canto do documento, com valor legal.'],
  ['Tirar o gato', { p: -9, c: 3 }, 'Você tirou o gato. Foi a manchete dos dois países.'],
  ['Nomear o gato chefe do cerimonial', { p: 8, i: 3 }, 'É o cerimonial mais rígido da história. Ninguém senta antes dele.']
]);
D('minist', 'presidente', '🗃️', 'Sobrou um ministério', 'Sobrou o Ministério dos Assuntos Diversos. Três partidos disputam a cadeira. A cadeira é boa.', [
  ['Dar a quem tem mais voto', { c: 11, p: -4, i: -5 }, 'O ministro novo perguntou qual era o assunto. "Diversos", você respondeu. Ele pediu um exemplo.'],
  ['Chamar uma pessoa técnica', { i: 8, p: 3, c: -8 }, 'A ministra organizou os assuntos em ordem alfabética. O plenário considerou uma provocação.'],
  ['Ficar só com a cadeira', { h: 4, p: 5, c: -5 }, 'Você extinguiu o ministério e levou a cadeira. As suas costas aprovam o governo.']
]);
D('abaixo', 'presidente', '📝', 'Contra a segunda-feira', 'Quatro milhões de pessoas assinaram pelo fim da segunda-feira. A entrega das caixas atrasou, porque era segunda.', [
  ['Receber as caixas', { p: 8, i: 2 }, 'Você recebeu as caixas e assinou também. A segunda-feira não comentou.'],
  ['Explicar que o problema é o domingo à noite', { i: 7, p: -2, x: 2 }, 'O discurso ficou conhecido como "o da vinheta". Especialistas concordaram, com tristeza.'],
  ['Trocar a segunda pela terça de lugar', { p: 5, c: -7, i: -3 }, 'Durou uma semana. Houve duas terças e um padeiro que nunca se recuperou.']
]);
D('fila9', 'presidente', '🧍', 'A fila', 'Há uma fila de novecentas pessoas em frente a um ministério. Ninguém sabe para que é. Já tem gente vendendo lugar.', [
  ['Descobrir onde ela começa', { i: 6, p: 4 }, 'O primeiro da fila achava que o segundo sabia. Ele só tinha parado para amarrar o sapato, na terça.'],
  ['Abrir um guichê no fim dela', { p: 9, c: -3 }, 'O guichê carimba um papel e deseja bom dia. A satisfação é de 96%.'],
  ['Entrar na fila', { p: 7, i: 5, c: -3 }, 'Você ficou três horas. Fez amizade, ganhou um biscoito e saiu sem saber para que era.']
]);
D('nariz', 'presidente', '🪙', 'A moeda com o seu rosto', 'Veio a prova da moeda comemorativa com o seu rosto. O rosto é seu. O nariz é de outra pessoa.', [
  ['Aprovar assim mesmo', { p: 8, i: 4, m: 'nariz' }, 'Virou item de colecionador. Há um senhor em outra cidade recebendo cumprimentos.'],
  ['Mandar refazer', { p: -3, i: -5 }, 'Na segunda prova, o nariz ficou certo e as orelhas sumiram. Na terceira, você está de perfil, olhando para o outro lado.'],
  ['Pôr o caramelo no lugar', { p: 12, c: -3 }, 'A moeda do vira-lata caramelo esgotou em nove minutos. Ninguém quer gastar.']
]);
D('jogo', 'presidente', '📺', 'Terça, às quatro', 'A seleção joga na terça, às quatro da tarde. Os ministros querem saber, por curiosidade, se vai ter ponto facultativo.', [
  ['Decretar', { p: 9, i: -3 }, 'O país parou às 15h. O jogo foi zero a zero. O churrasco, não.'],
  ['Trabalhar com telão', { p: 5, i: 3, c: 2 }, 'A reunião ministerial teve gol, replay e uma votação aprovada no grito.'],
  ['Expediente normal', { p: -10, i: 5 }, 'Houve expediente. Houve também 41 milhões de consultas médicas às 15h50.']
]);
D('decreto', 'presidente', '✒️', 'O papel 140', 'Você assinou 212 papéis hoje. O de número 140 nomeou um micro-ondas para o segundo escalão.', [
  ['Exonerar o micro-ondas', { i: -3, c: 3 }, 'Ele foi exonerado a pedido. Recebeu uma placa e férias proporcionais.'],
  ['Manter: é o único sem processo', { p: 8, i: 3, c: -4 }, 'O micro-ondas despacha às 11h45 e às 12h15. Há fila.'],
  ['Pôr a culpa em %A', { i: -5, k: -4, c: 2 }, '%A disse que foi você quem assinou. Mostrou a assinatura. É realmente a sua.']
]);
D('interp', 'presidente', '☎️', 'O parente estrangeiro', 'Uma presidente estrangeira ligou às quatro. O intérprete, com sono, traduziu "parceria" como "parente".', [
  ['Entrar no clima e perguntar da família', { p: 6, i: 5 }, 'Vocês falaram de netos por meia hora. O acordo saiu com desconto de prima.', aC(0.6), { i: -4, c: -2 }, 'Você perguntou do marido. Era assunto delicado. O acordo esfriou.'],
  ['Desligar e ligar de novo', { i: -2, c: 4 }, 'Na segunda ligação, traduziram "bom dia" como "boa sorte". Também serviu.'],
  ['Falar você mesm<o|a>, sem intérprete', { i: 7, p: 4 }, 'Você conduziu a conversa inteira. A embaixada pediu a gravação para usar em aula.', sk('ingles', 0.25), { i: -6, p: 3 }, 'Você fechou o acordo. Só depois descobriram que o país comprou nove mil cabras.']
]);
D('bobonia', 'presidente', '👑', 'Visita de Estado', 'A comitiva do Reino da Bobônia chegou um dia antes. O palácio está em faxina, e você, de chinelo.', [
  ['Receber de chinelo', { p: 9, i: 4, c: -2 }, 'O rei olhou para os seus pés, olhou para os dele e tirou o sapato. Foi a visita mais longa da história da diplomacia.'],
  ['Pedir vinte minutos', { i: 2, c: 3, p: -1 }, 'O rei esperou no jardim com o jardineiro. Hoje o jardineiro é visconde.'],
  ['Mandar %V no seu lugar', { c: 4, p: -4, fn: G => { st(G).k.vice = G.year; } }, '%V recebeu a comitiva e saiu na foto oficial. A Bobônia acha até hoje que é quem manda.']
], { se: G => !!st(G).vi && !G.royal });
D('graficos', 'presidente', '📉', 'Os três gráficos', 'O ministro da Economia trouxe três gráficos. Um deles, segurou de cabeça para baixo a reunião inteira. Era o que estava bom.', [
  ['Apertar o cinto do palácio', { p: 5, i: 5, c: -8 }, 'Cortaram o tapete, o segundo garçom e a segunda sobremesa. O segundo garçom era muito querido.'],
  ['Gastar e torcer', { p: 8, i: -7, c: 5 }, 'Funcionou por oito meses. No nono, o ministro virou o gráfico.'],
  ['Explicar a verdade na televisão', { i: 7, p: 2, x: 3 }, 'Você explicou com uma pizza. O país entendeu a dívida e pediu pizza. As pizzarias tiveram o melhor trimestre da série.', aI(0.55), { p: -8, i: -2 }, 'Você explicou com uma pizza. Todo mundo achou que ia ter pizza.']
]);
D('aviao', 'presidente', '✈️', 'O avião', 'O avião presidencial tem 31 lugares, e só uma poltrona reclina. Ministros têm chegado seis horas antes do voo.', [
  ['Rodízio por ordem alfabética', { c: 6, i: 2 }, 'O ministro Abílio nunca foi tão cordial. O ministro Zacarias pediu demissão no ar.'],
  ['Dar a poltrona ao copiloto', { p: 6, i: 4, c: -5 }, 'O copiloto recusou, por segurança. Depois aceitou, por cansaço.'],
  ['Viajar em avião de carreira', { p: 9, i: 5, h: -3 }, 'Você foi no assento do meio, com um bebê de cada lado. Pousou com 4 pontos a mais e uma mancha no ombro.']
]);
D('foguetef', 'presidente', '🚀', 'O que vai dentro', 'O foguete está pronto. O contador também. Falta decidir o que vai dentro.', [
  ['Um satélite do tempo', { i: 8, p: 4, x: 3 }, 'A previsão melhorou 40%. Agora ela avisa que vai chover e chove.'],
  ['Um pastel, pela ciência', { p: 9, i: -2 }, 'O pastel orbita a Terra a cada 92 minutos. Continua quente por dentro.'],
  ['Cartas de crianças', { p: 8, i: 5, k: 3 }, 'Foram 60 mil cartas. A maioria pergunta se tem Wi-Fi.']
], { se: obra('fogu', [1]) });

// ---------- qualquer cargo ----------
D('tapete', 'presidente', '🧵', 'O tapete', 'Restauraram o tapete do salão nobre. Embaixo havia onze cartas, quatro moedas antigas e uma declaração de guerra que ninguém enviou.', [
  ['Expor num museu', { p: 5, i: 5 }, 'A declaração de guerra está numa vitrine. O país citado mandou flores e pediu uma cópia.'],
  ['Ler as cartas', { h: 5 }, 'Eram bilhetes de amor entre o cozinheiro e a telefonista. O país que você governa parou por uma tarde para saber o final.'],
  ['Pôr tudo de volta', { c: 3 }, 'Você pôs tudo de volta e acrescentou um bilhete seu. Quem levantar o tapete em sessenta anos vai entender.']
]);
D('minuto5', 'presidente', '📡', 'Rede nacional', 'Faltam quarenta segundos para o pronunciamento. O texto na tela é o do ano passado, e o país já está vendo a vinheta.', [
  ['Ler o do ano passado', { i: -5, c: 2 }, 'Você desejou feliz ano que já tinha acabado. Três jornais elogiaram a coerência.'],
  ['Falar sem papel', { p: 9, i: 3 }, 'Você falou quatro minutos sem papel e terminou com "é isso, gente". Virou estampa de camiseta.', aC(0.55), { p: -5, i: -4 }, 'Você falou quatro minutos sem papel e três sem verbo.'],
  ['Pedir mais um minuto de vinheta', { p: 2, i: -1 }, 'A vinheta tocou seis vezes. Tem gente que casou com essa música.']
]);
D('cadeira', 'presidente', '🪑', 'A cadeira', 'A cadeira presidencial range. Range nas reuniões, nas fotos e em todas as pausas dramáticas.', [
  ['Trocar de cadeira', { i: -4, h: 3 }, 'A cadeira nova custou o preço de uma cadeira, e a manchete, o de um mandato.'],
  ['Passar óleo com as próprias mãos', { p: 7, i: 2 }, 'Você deitou no chão do gabinete com uma latinha. O ministro da Defesa segurou a lanterna.'],
  ['Usar a rangida a seu favor', { c: 7 }, 'Agora você se mexe na cadeira quando alguém mente. Tem ministro que já confessou coisa de outro governo.']
]);
D('vizinho2', 'presidente', '🛂', 'O vizinho de cima', 'O país vizinho pediu emprestado um guindaste há dois anos. Hoje, a televisão deles mostrou a inauguração de um guindaste.', [
  ['Pedir de volta, com jeito', { i: 4, c: 2 }, 'Você perguntou se eles ainda estavam usando. Devolveram com o tanque cheio e um pote de doce.', aC(0.6), { i: -4 }, 'Eles disseram que devolveram em março. Mandaram foto. Na foto é uma escavadeira, e também é sua.'],
  ['Pedir outra coisa emprestada', { p: 6 }, 'Você pediu um navio. Estão os dois países agora esperando, com muita educação.'],
  ['Mandar o manual', { h: 3, i: 3 }, 'Você mandou o manual pelo embaixador. O guindaste voltou em quinze dias, dentro da caixa.']
]);
D('audio', '*', '🎧', 'Áudio no grupo errado', '%A mandou no grupo da imprensa o áudio em que você chama o orçamento de "aquele trem".', [
  ['Confirmar: é um trem mesmo', { p: 7, i: 3, c: -4 }, 'A sinceridade pegou. O orçamento passou a ser chamado assim até no documento oficial, em nota de rodapé.'],
  ['Dizer que foi tirado de contexto', { i: -5, c: 3 }, 'Pediram o contexto. O contexto era pior.'],
  ['Mandar outro áudio, de sete minutos', { i: 2, p: -3 }, 'Ninguém ouviu até o fim. O assunto morreu por volta do minuto dois.']
]);
D('primo', '*', '👔', 'Um cargo para %A', '%A quer um cargo com você. Não sabe qual, mas tem que ter ar-condicionado.', [
  ['Nomear', { i: -10, c: 3, k: -5, fn: (G, c) => { B.bond(c.a, 14); st(G).k.primo = G.year; } }, '%A foi {nomeado|nomeada} coordenador{|a} de Integração. Perguntaram do quê. {Ele|Ela} disse que estava integrando.'],
  ['Dizer não, no almoço de domingo', { i: 4, k: 4, h: -3, fn: (G, c) => { B.bond(c.a, -10); } }, 'Você disse não entre o arroz e a salada. {Ele|Ela} não falou mais com você, mas pediu para passar o vinagrete por intermédio de uma tia.'],
  ['Indicar um curso', { p: 3, k: 2, fn: (G, c) => { B.bond(c.a, chance(0.5) ? 6 : -5); } }, '%A fez o curso, passou num concurso e hoje te atende num balcão. Sem furar fila.']
], { a: parente(['primo', 'irmao', 'tio', 'cunhado', 'genro']), se: G => !st(G).k.primo });
D('fotof', '*', '🖼️', 'A foto oficial', 'A foto oficial saiu com você de olho fechado. Já imprimiram oitocentas e penduraram seiscentas.', [
  ['Deixar', { p: 7, i: 2 }, 'As pessoas acharam sereno. Um posto de saúde pendurou na sala de repouso.'],
  ['Refazer', { p: -3, i: -4 }, 'Na nova, você está de olho aberto demais. Recolheram das creches.'],
  ['Desenhar os olhos à caneta', { p: 6, i: 4 }, '%A desenhou os olhos nas seiscentas. Nenhum par é igual. Um deles pisca.']
]);
D('caneta', '*', '🖊️', 'A caneta', 'A caneta de assinar coisas importantes sumiu. %A diz que não viu, com a caneta atrás da orelha.', [
  ['Apontar para a orelha', { h: 3, c: 2 }, '%A levou a mão à orelha e disse que alguém tinha colocado ali. A investigação foi encerrada.'],
  ['Comprar outra, do próprio bolso', { p: 4, i: 4, $: -900 }, 'Você comprou a caneta e a nota fiscal foi parar no jornal. Pela primeira vez, a favor.'],
  ['Assinar com giz de cera', { p: 5, i: 1, c: -3 }, 'O decreto saiu em roxo. Juridicamente, vale. Visualmente, também.']
]);
D('radio', '*', '📻', 'Ao vivo, sete da manhã', 'O locutor da rádio pergunta, ao vivo, quanto custa o pão francês. Você não toma café desde terça.', [
  ['Arriscar um preço', { p: 7, i: 3 }, 'Você acertou. O locutor ficou sem o quadro seguinte.', aI(0.5), { p: -8, i: 2 }, 'Você errou por um zero. A padaria da sua rua pôs o seu preço numa plaquinha, para rir.'],
  ['Dizer que quem compra é %A', { p: -3, i: -2 }, '%A ligou para a rádio, deu o preço e fez uma queixa sobre horário de almoço.'],
  ['Ir até a padaria, no ar', { p: 8, i: 6 }, 'Você desceu com o microfone, comprou três pães e esqueceu a entrevista. A audiência dobrou.']
]);
D('agenda2', '*', '🗓️', 'Duas agendas', '%A marcou duas inaugurações na mesma hora, a sessenta quilômetros uma da outra.', [
  ['Ir às duas, correndo', { p: 6, h: -4, i: 2 }, 'Você cortou a fita da primeira pela metade e terminou na segunda.'],
  ['Mandar um cartaz seu em tamanho real', { p: 2, i: -5, h: 2 }, 'O cartaz foi muito cumprimentado. Uma senhora disse que ele ouve melhor.'],
  ['Trocar tudo por uma videochamada', { p: -4, c: 3 }, 'Você inaugurou uma escola congelad<o|a> em "é com muito org".']
]);
D('meme', '*', '🤳', 'Você virou meme', 'Uma foto sua no meio de um espirro virou meme. Há versões com você no lugar da lua, de um vulcão e de um ventilador.', [
  ['Postar a sua favorita', { p: 8, i: 2, f: 1 }, 'Você postou a do ventilador. Uma fábrica de ventiladores comentou.'],
  ['Processar', { p: -8, i: -4, c: 1 }, 'O processo virou meme. O oficial de justiça posou.'],
  ['Mandar fazer uma camiseta', { p: 6, c: 2 }, 'O gabinete inteiro usou na sexta. Alguém disse "saúde" e ninguém trabalhou mais naquele dia.']
]);
D('carta', '*', '💌', 'Carta de uma menina', 'Uma menina de oito anos escreveu pedindo "um lugar com mais sombra". Desenhou uma árvore, um banco e você, muito mais <alto|alta>.', [
  ['Plantar árvores onde ela mora', { p: 9, i: 3, k: 4, c: -2 }, 'Plantaram quarenta mudas na rua dela. Ela regou as quarenta e mandou a conta da água.'],
  ['Responder à mão', { p: 5, i: 4, k: 4 }, 'Você respondeu à mão, em duas páginas. Ela levou para a escola e tirou dúvida sobre a sua letra.'],
  ['Usar a resposta-padrão', { p: -5, c: 2 }, 'A resposta dizia "Prezado Senhor Construtor". Ela tem oito anos e guardou.']
]);
D('jantar', '*', '🍲', 'O prato na geladeira', '%A reclama que você não janta em casa há três meses. O seu prato tem até etiqueta, com data.', [
  ['Ir embora às seis, hoje e sempre', { c: -5, h: 8, k: 3, fn: (G, c) => { B.bond(c.a, 12); } }, 'Você saiu às seis. O porteiro perguntou se tinha acontecido alguma coisa. Tinha.'],
  ['Levar {ele|ela} para conhecer o gabinete', { p: 3, h: 4, fn: (G, c) => { B.bond(c.a, 6); } }, '{Ele|Ela} sentou na sua cadeira, recebeu dois prefeitos e resolveu um problema de encanamento.'],
  ['Prometer que semana que vem', { c: 3, h: -4, fn: (G, c) => { B.bond(c.a, -9); } }, '%A já ouviu promessa sua em palanque, em rádio e em santinho. Agora ouviu na cozinha.']
], { a: G => { const p = B.partner() && B.partner().age >= 18 ? B.partner() : null; return p && B.moraCom(p) ? p : B.kids().filter(k => k.age >= 7 && k.age <= 20 && B.moraCom(k))[0] || null; } });
D('viceocio', '*', '🪴', 'O tédio de %V', '%V pediu uma sala maior e uma tarefa. Qualquer uma.', [
  ['Dar uma missão de verdade', { c: 6, p: 3, fn: G => { st(G).k.vice = G.year; } }, '%V resolveu em uma semana o que estava parado havia dois anos. A equipe comemorou. Você sorriu com cuidado.'],
  ['Dar a sala, sem a tarefa', { c: 2, i: -2 }, 'A sala tem 90 metros quadrados e uma planta. %V conversa com a planta. Dizem que ela já declarou apoio.'],
  ['Pedir um relatório sobre as salas', { c: -4, h: 3 }, 'O relatório tem 214 páginas e conclui que a menor sala é a sua.']
], { se: G => !!st(G).vi && exec(pol(G).office) });
D('cobra', '*', '🪧', 'O menino do cartaz', G => `Um menino está na porta com um cartaz: "CADÊ ${PROM[aberta(G).k].q.toUpperCase()}?" Veio ontem, veio hoje e trouxe um banquinho.`, [
  ['Convidar para entrar e marcar um prazo', { p: 6, i: 5, fn: G => { empurra(G, aberta(G), 25); } }, 'Ele anotou o prazo no verso do cartaz. A equipe trabalha melhor desde então, porque ele vem conferir.'],
  ['Dar um capacete e mostrar o projeto', { p: 7, i: 3, fn: G => { empurra(G, aberta(G), 15); } }, 'Ele achou dois erros na planta. Os dois eram de verdade.'],
  ['Sair pelos fundos', { p: -8, i: -5 }, 'Ele tinha um irmão nos fundos. Com outro cartaz.']
], { se: G => !!aberta(G) && anoMand(G) >= 2 });
const POOL = k => Object.values(DEC).filter(d => d.o[0] === '*' || d.o.includes(k));
const aberta = G => st(G).pr.find(x => x.s === 0) || null;

// ######################################################################
// OBRAS
// a: artigo · n nome · i ícone · o cargos que lançam · f anos de obra · ok: linha da inauguração · av: placa · e: efeito ao ficar pronta
// ######################################################################
const OB = PL.OB = {
  lomb: { a: 'a', n: 'lombada da Rua das Acácias', i: '🛞', o: ['vereador'], f: 1, e: { p: 5 }, ok: 'A lombada da Rua das Acácias foi entregue. O primeiro carro a passar foi o seu. O escapamento ficou lá.' },
  banc: { a: 'os', n: 'bancos com encosto da pracinha', i: '🪑', o: ['vereador'], f: 1, e: { p: 6 }, ok: 'Os bancos da pracinha têm encosto. Dona Neuza sentou às 8h e não há previsão de saída.' },
  ponto: { a: 'o', n: 'ponto de ônibus com teto', i: '🚏', o: ['vereador', 'prefeito'], f: 1, e: { p: 6 }, ok: 'O ponto de ônibus ganhou teto. Choveu de lado no mesmo dia.' },
  core: { a: 'o', n: 'coreto', i: '🎪', o: ['vereador', 'prefeito'], f: 1, e: { p: 5, i: 2 }, ok: 'O coreto foi inaugurado com a banda municipal, que tem quatro músicos e cinco tubas.' },
  bibl: { a: 'a', n: 'biblioteca', i: '📚', o: ['vereador', 'depest', 'depfed', 'senador'], f: 2, e: { i: 7, p: 3 }, ok: 'A biblioteca abriu. O livro mais emprestado é o de receitas, e volta com manteiga.' },
  hort: { a: 'a', n: 'horta comunitária', i: '🥬', o: ['vereador'], f: 1, e: { p: 6, k: 1 }, ok: 'A horta comunitária deu 200 quilos de abobrinha. A cidade inteira está fugindo dos vizinhos que oferecem abobrinha.' },
  ponte: { a: 'a', n: 'ponte', i: '🌉', o: ['prefeito'], f: 3, e: { p: 10, i: 4 }, ok: 'A ponte ficou pronta. Ela sai da cidade, atravessa o rio e chega a um pasto.' },
  chaf: { a: 'o', n: 'chafariz que dança', i: '⛲', o: ['prefeito'], f: 2, e: { p: 8 }, ok: 'O chafariz dança. Só sabe uma valsa, mas não erra.' },
  sema: { a: 'os', n: 'semáforos que conversam', i: '🚦', o: ['prefeito'], f: 1, e: { p: 6, i: 2 }, ok: 'Os semáforos agora conversam entre si. Descobriu-se que não gostam da Rua Quinze.' },
  parq: { a: 'o', n: 'parque com lago', i: '🦆', o: ['prefeito'], f: 2, e: { p: 9, i: 2 }, ok: 'O parque abriu com lago, pista e onze patos. Os patos já têm chefe.' },
  pisc: { a: 'o', n: 'piscinão', i: '🕳️', o: ['prefeito', 'governador'], f: 3, e: { p: 9, i: 5 }, ok: 'O piscinão ficou pronto. Quando chove, a Avenida Central continua sendo uma avenida.' },
  cicl: { a: 'a', n: 'ciclovia', i: '🚲', o: ['prefeito'], f: 1, e: { p: 5, i: 3 }, ok: 'A ciclovia foi entregue. Tem 3 quilômetros e uma banca de jornal no meio, que não quis sair.' },
  crec: { a: 'a', n: 'creche', i: '🧸', o: ['prefeito', 'depest', 'depfed'], f: 2, e: { p: 8, i: 3, k: 2 }, ok: 'A creche abriu com 120 crianças. No fim do dia, tinha 121. Ninguém reclama.' },
  roda: { a: 'a', n: 'roda-gigante', i: '🎡', o: ['prefeito'], f: 2, e: { p: 9, i: -2 }, ok: 'A roda-gigante municipal está girando. Lá de cima dá para ver a cidade inteira e o que falta nela.' },
  gina: { a: 'o', n: 'ginásio', i: '🏀', o: ['depest', 'depfed', 'senador'], f: 2, e: { p: 7 }, ok: 'O ginásio foi inaugurado. A porta do banheiro tranca. Houve aplausos.' },
  hosp: { a: 'o', n: 'posto de saúde', i: '🏥', o: ['prefeito', 'depest', 'depfed', 'senador'], f: 2, e: { p: 9, i: 3, k: 2 }, ok: 'O posto de saúde abriu com médico, enfermeira e uma balança que diz a verdade.' },
  hreg: { a: 'o', n: 'hospital regional', i: '🏨', o: ['governador'], f: 3, e: { p: 11, i: 5, k: 2 }, ok: 'O hospital regional tem seis andares e elevador. As pessoas vão visitar parentes que nem estão internados.' },
  trem: { a: 'o', n: 'trem até a capital', i: '🚆', o: ['governador'], f: 3, e: { p: 11, i: 5 }, ok: 'O trem chegou à capital. Tinha gente chorando na plataforma, e duas eram do governo.' },
  viad: { a: 'o', n: 'viaduto do trevo', i: '🛣️', o: ['governador'], f: 2, e: { p: 7, i: -1 }, ok: 'O viaduto está pronto. Falta ligar nas pontas, o que os engenheiros chamam de "detalhe".' },
  farol: { a: 'o', n: 'farol', i: '🗼', o: ['governador'], f: 2, e: { p: 6, i: -3 }, ok: 'O farol foi aceso, a 400 quilômetros do mar. Desde então, nenhum navio bateu ali.' },
  univ: { a: 'a', n: 'universidade no meio do nada', i: '🎓', o: ['presidente'], f: 3, e: { p: 8, i: 8 }, ok: 'A universidade abriu no meio do nada. O nada já tem três lanchonetes e uma república.' },
  fogu: { a: 'o', n: 'foguete', i: '🚀', o: ['presidente'], f: 3, e: { p: 9, i: 6 }, ok: 'O foguete subiu. O país inteiro contou junto, e metade parou no três para não dar azar.' },
  past: { a: 'o', n: 'Monumento Nacional ao Pastel', i: '🥟', o: ['presidente'], f: 2, e: { p: 10, i: -4 }, ok: 'O Monumento Nacional ao Pastel tem nove andares e é oco, como manda a tradição.' }
};
const doOb = k => ({ a: 'da', o: 'do', os: 'dos', as: 'das' }[OB[k].a]);
const obN = (k, c) => `${OB[k].a} ${OB[k].n}`;
const obPl = k => OB[k].a === 'os' || OB[k].a === 'as';
const obG = (k, m, f) => (OB[k].a[0] === 'a' ? f : m) + (obPl(k) ? 's' : '');
const emObra = G => st(G).ob.filter(x => x.s === 0);
const obLim = k => (exec(k) ? 2 : 1);
const podeOb = (G, k) => { const m = mand(G); if (!m) return []; const feito = new Set(st(G).ob.filter(x => ESF[m.o] !== 'mun' || x.c === m.c).map(x => x.k)); return Object.keys(OB).filter(x => OB[x].o.includes(m.o) && !feito.has(x)); };
const lanca = (G, k, modo) => {
  const s = st(G), m = mand(G), f = Math.max(1, OB[k].f + (modo === 0 ? -1 : modo === -1 ? 1 : 0));
  const x = { k, y: G.year, s: 0, f, o: m.o, c: m.c, q: modo };
  s.ob.push(x); return x;
};
// fica pronta: efeito, promessa cumprida e uma linha no diário
const entrega = (G, x) => {
  x.s = 1; x.f = 0; x.p = G.year;
  const d = mexe(G, OB[x.k].e), pr = st(G).pr.find(z => z.s === 0 && PROM[z.k] && PROM[z.k].ob === x.k);
  if (pr) { pr.s = 1; pr.c = G.year; pr.p = 100; mexe(G, { p: 5, i: 3 }); }
  B.log(OB[x.k].ok + (pr ? ' Estava no santinho.' : ''), 'good');
  B.memory(`Entregou ${obN(x.k)}`, OB[x.k].i);
  return d;
};
const LANCA = [
  { m: 1, i: '📐', t: 'Fazer direito', s: 'Demora o que tem que demorar' },
  { m: 0, i: '🏃', t: 'Fazer correndo', s: 'Um ano a menos. Alguma coisa vai ficar torta' },
  { m: -1, i: '💼', t: 'Superfaturar', s: 'Uma parte vai para você. Isso é crime, e deixa nota fiscal' }
];
const L_DIR = ['Assentaram a primeira pedra. Você assentou. Ela ficou torta, e o pedreiro arrumou depois que todo mundo foi embora.', 'Começou a obra, com tapume, placa e um senhor de mãos para trás olhando pelo buraco.', 'A licitação foi tão limpa que uma das empresas pediu desculpa.', 'O engenheiro apresentou o cronograma. Ninguém riu, e isso já foi um bom sinal.', 'Fizeram estudo de solo, de vento e de sombra. O de sombra saiu primeiro, porque era no bar.', 'A obra começou na data prevista. A imprensa mandou um repórter para entender o que houve.', 'Você pôs capacete, segurou a planta de cabeça para baixo e concordou com tudo. Fizeram certo mesmo assim.'];
const L_COR = ['A obra começou à noite, com holofote e vuvuzela. Vai ficar pronta antes, se ninguém olhar de perto.', 'Você cortou a fita da pedra fundamental e o concreto já estava seco. Ninguém quis perguntar.', 'Cinco turmas trabalham ao mesmo tempo. Duas delas estão construindo a mesma parede.', 'Você pediu pressa, e o engenheiro perguntou se podia tirar uma etapa. Tirou a de conferir.', 'O cimento ainda está mole, e a placa já está pronta. É uma placa bonita.', 'A obra está correndo tanto que o vizinho sincronizou o sono com a betoneira.'];
const L_SUP = [v => `O cimento saiu pelo preço de queijo importado. ${v} foram parar numa conta no nome de um papagaio.`, v => `A nota fiscal tem três pregos por ${v}. São pregos muito bem relacionados.`, v => `Contrataram um consultor de vento. O consultor é você, e o vento custou ${v}.`, v => `A obra tem 14 engenheiros. Existem dois. Os outros doze renderam ${v}.`, v => `Pagaram ${v} por uma maquete. A maquete é uma caixa de sapato, com janelas.`, v => `Compraram areia importada do deserto por ${v}. O caminhão veio da esquina.`];
const pegaDin = (G, v) => { const s = st(G), p = pol(G); const c = P$(v); s.tr = Math.round((s.tr || 0) + v); p.corrupt = (p.corrupt || 0) + 1; G.flags.pl_cor = G.year; B.money(c); B.stat('karma', -12); return B.fmt(c); };
const fazObra = async G => {
  const m = mand(G), ops = podeOb(G);
  if (!ops.length) return { t: `Você já construiu ou está construindo tudo o que cabe a um cargo desses.`, icon: '🏗️' };
  if (emObra(G).length >= obLim(m.o)) return { t: 'Já tem obra demais em andamento. O fornecedor de tapume pediu um tempo.', icon: '🚧' };
  if (B.used('pl_obra')) return { t: 'Uma obra nova por ano. A segunda, só no papel do ano que vem.', icon: '🏗️' };
  const ord = ops.sort((a, b) => (st(G).pr.some(z => z.s === 0 && PROM[z.k] && PROM[z.k].ob === b) ? 1 : 0) - (st(G).pr.some(z => z.s === 0 && PROM[z.k] && PROM[z.k].ob === a) ? 1 : 0)).slice(0, 7);
  const i = await UI().modal({ icon: '🏗️', title: 'Que obra começar?', text: exec(m.o) ? 'O orçamento dá para uma por ano.' : 'Você indica, o orçamento paga. Uma por ano.', choices: ord.map(k => ({ t: `${OB[k].i} ${cap(OB[k].n)}`, sub: `${B.anos(OB[k].f)} de obra${st(G).pr.some(z => z.s === 0 && PROM[z.k].ob === k) ? ' · você prometeu' : ''}`, cls: 'soft' })).concat([{ t: 'Deixar para depois' }]) });
  if (i == null || i >= ord.length) return null;
  const k = ord[i];
  const j = await UI().modal({ icon: OB[k].i, title: cap(obN(k)), text: 'Como vai ser?', choices: LANCA.map(l => ({ t: `${l.i} ${l.t}`, sub: l.s, cls: 'soft' })).concat([{ t: 'Pensar melhor' }]) });
  if (j == null || j > 2) return null;
  B.limit('pl_obra', 1);
  const modo = LANCA[j].m; lanca(G, k, modo);
  if (modo === -1) { const v = SP.office(m.o).sal * B.randf(0.5, 1.4); const t = fp('lsup', L_SUP)(pegaDin(G, v)); return res(t, mexe(G, { p: 1 }), '💼', { c: 'bad' }); }
  return res(modo ? fp('ldir', L_DIR) : fp('lcor', L_COR), mexe(G, modo ? { p: 3 } : { p: 4, i: -2 }), OB[k].i);
};
const FITA = ['Você cortou a fita. Por trás da fita havia outra fita, e atrás da segunda ainda não havia nada.', 'A tesoura não cortava. Você acabou rasgando a fita com os dentes, sob aplausos.', 'Você inaugurou a parte da frente. A parte de trás é um pano pintado por um artista local, e é muito boa.', 'A banda tocou, a fita caiu e um azulejo também.', 'Você inaugurou, posou e pediu que ninguém encostasse em nada.'];
const inaugura = async G => {
  const xs = emObra(G); if (!xs.length) return { t: 'Não tem nada para inaugurar. Nem pela metade.', icon: '✂️' };
  if (!B.limit('obra', 1)) return { t: 'Uma fita por ano. A tesoura é da prefeitura.', icon: '✂️' };
  let x = xs[0];
  if (xs.length > 1) { const i = await UI().modal({ icon: '✂️', title: 'Inaugurar o quê?', text: 'Nenhuma está pronta.', choices: xs.map(z => ({ t: cap(OB[z.k].n), cls: 'soft' })).concat([{ t: 'Nada' }]) }); if (i == null || i >= xs.length) { B.G.yr.acts.obra = 0; return null; } x = xs[i]; }
  x.s = 3; x.f = 0; x.p = G.year;
  const pr = st(G).pr.find(z => z.s === 0 && PROM[z.k].ob === x.k); let ex = '';
  if (pr) { if (chance(0.5)) { pr.s = 1; pr.c = G.year; pr.p = 100; ex = ' Contou como promessa cumprida, porque ninguém foi olhar.'; } else { pr.s = 2; pr.c = G.year; ex = ' Foram olhar. Não contou como promessa cumprida.'; } }
  return res(`${fp('fita', FITA)} Era ${obN(x.k)}.${ex}`, mexe(G, { p: 7, i: -7 }), '✂️');
};

// ######################################################################
// PROMESSAS: tirar do papel
// ######################################################################
const PAPEL = {
  ok: ['O projeto andou três mesas. A quarta mesa pediu uma via colorida.', 'Você convenceu dois colegas no elevador, que parou entre os andares. Tempo não faltou.', 'O texto ganhou um artigo, dois parágrafos e o apoio de um deputado que achou que era outro projeto.', '%A organizou tudo numa pasta. Pela primeira vez, a pasta tem o que o rótulo diz.', 'Você levou o café, o projeto e a caneta. Assinaram pelo café.'],
  no: ['O projeto voltou da comissão com uma mancha de café e a palavra "será?".', 'Pediram um estudo de impacto. O estudo pediu outro estudo.', 'A reunião foi marcada, remarcada e realizada sem você.', 'O papel sumiu. Acharam embaixo da perna de uma mesa, fazendo um trabalho importante.']
};
const empurra = (G, x, d) => {
  if (!x || x.s !== 0) return false;
  const p = PROM[x.k];
  if (p.ob) { const o = st(G).ob.find(z => z.k === p.ob && z.s === 0); if (o && o.f > 1 && d >= 15) o.f--; return false; }
  x.p = clamp((x.p || 0) + Math.round(d / Math.max(1, p.d * 0.7)));
  if (x.p < 100) return false;
  x.s = 1; x.c = G.year; mexe(G, { p: 9, i: 4 });
  B.log(p.ok + ' Estava no santinho.', 'good'); B.memory(`Cumpriu a promessa: ${p.t}`, '📜');
  return true;
};
const tira = async G => {
  const xs = st(G).pr.filter(x => x.s === 0 && !PROM[x.k].ob); if (!xs.length) return null;
  if (!B.limit('law', 1)) return { t: 'O papel já andou este ano. Papel cansa.', icon: '📜' };
  let x = xs[0]; if (xs.length > 1) { const i = await UI().modal({ icon: '📜', title: 'Qual promessa?', text: 'Dá para empurrar uma por ano.', choices: xs.map(z => ({ t: cap(promN(z.k)), sub: `${z.p || 0}% do caminho`, cls: 'soft' })) }); if (i == null) { B.G.yr.acts.law = 0; return null; } x = xs[i]; }
  const f = 0.45 + forca(G, 'c') / 200 + (G.me.int - 50) / 250, bom = chance(f), a = assDe(G, 'papel');
  if (empurra(G, x, bom ? rand(48, 70) : rand(12, 22))) return res(T('Você conseguiu. Está no papel, assinado, com o seu nome escrito certo.'), { p: 9, i: 4 }, '📜', { nolog: true, confetti: true });
  const t = T(bom ? fp('papok', PAPEL.ok) : fp('papno', PAPEL.no), { a });
  return { t, html: `<p class="pl-rx">${esc(t)}</p><p class="pl-mini">${esc(cap(PROM[x.k].q))}: ${x.p}% do caminho</p>`, icon: '📜', keep: true, c: bom ? '' : '' };
};

// ######################################################################
// CAMPANHA: regras e telas
//   G.pl.cp = { o cargo, y ano, st passo, v verba, sc pontos, h margens das pesquisas, op adversários, sl, ji, vi, pr, r rodada de rua,
//               ru opções da rodada, rd já usadas, dq perguntas, d índice, es estilos usados, at ataque, fb último retorno, res apuração }
// ######################################################################
const camp = (G = B.G) => (tem(G) && G.pl.cp) || null;
const LOVE = ['namorado', 'noivo', 'conjuge'];
const rival = G => { try { const R = B.sys.rival, r = R && R.rival && R.rival(G); return r && r.alive && !r.away && r.age >= 21 && r.age <= 80 && G.rv && G.rv.ok && !LOVE.includes(r.rel) && (!G.rv.ct || G.rv.ct === G.country) ? r : null; } catch (e) { return null; } };
const opDe = (G, x) => { if (!x) return null; if (x.r) { const r = B.npc(x.r); if (r) return { n: r.first, full: B.name(r), g: r.g, av: r, d: 'Você conhece essa cara há tempo demais.', s: 'Eu sei quem é ' + G.me.first }; } const o = OPS[x.i || 0]; return { n: o[0], full: o[0], g: o[1], d: o[2], s: o[3] }; };
const fora = G => { try { return !!(B.sys.travel && B.sys.travel.abroad && B.sys.travel.abroad(G)); } catch (e) { return G.country !== 'BR'; } };
const fichaAte = G => { // Ficha Limpa: 8 anos depois do fim da pena (o que aconteceu antes dos 18 não conta)
  const ys = (G.record || []).filter(r => r.age >= 18).map(r => G.birthYear + r.age + (r.years || 0) + 8);
  return Math.max(0, ...ys, (tem(G) && G.pl.ine) || 0);
};
// por que não dá para se candidatar agora (null = dá)
const porque = (G, o) => {
  const p = pol(G), a = G.me.age;
  if (a < o.min) return `Idade mínima: ${o.min} anos`;
  if (G.year % 4 !== o.cyc) return `Próxima eleição: ${SP.nextElection(o.cyc)}`;
  if (fichaAte(G) > G.year) return `Ficha Limpa: só a partir de ${fichaAte(G)}`;
  if (SP.termLimited(p, o, G)) { const u = st(G).h.filter(x => x.o === o.k).pop(); let y = (u ? u.b : G.year) + 4; while (y % 4 !== o.cyc) y++; return `Já foram dois mandatos sem pausa: a Constituição só deixa a partir de ${y}`; }
  return null;
};
const trava = G => {
  if (G.career.fb && G.career.fb.stage === 'pro') return { t: B.g('Jogador', 'Jogadora') + ' em atividade não se candidata. Pendure as chuteiras primeiro (muito craque fez assim).', icon: '⚽' };
  if (G.royal && G.royal.st === 'monarch') return { t: 'Monarca não se candidata: você já manda no reino inteiro.', icon: '👑' };
  if (G.country === 'BO') return { t: 'Na Bobônia, quem governa é a Coroa. A urna do reino é uma chapeleira.', icon: '👑' };
  if (SP.mlAtivo(G)) return { t: 'Militar da ativa não se candidata. Peça baixa (ou passe para a reserva) antes.', icon: '🪖' };
  if (fora(G)) return { t: 'Você mora fora. Para pedir voto, primeiro é preciso voltar para casa e reclamar do calor como todo mundo.', icon: '🧳' };
  const C = B.sys.cidadania;
  if (G.country === 'BR' && C && C.situ) {
    const s = C.situ(G, G.year, G.me.age);
    if (s === 'nb') return { t: 'Só quem tem cidadania brasileira pode ser candidato.', icon: '🛂' };
    if (s === 'sem' || s === 'can') return { t: s === 'sem' ? 'Sem título de eleitor não dá para se candidatar. Você ia ser a única pessoa a não poder votar em você.' : 'O seu título está cancelado. Regularize no cartório eleitoral antes.', icon: '🗳️' };
    if (s === 'sus') return { t: 'Com os direitos políticos suspensos, não tem candidatura.', icon: '⚖️' };
  }
  const f = SP.agendaFull(G, 'pol'); if (f) return { t: f, icon: '🗓️' };
  return null;
};
const reel = (G, k) => { const p = pol(G); return !!(p && (p.office === k || (p.endY === G.year && p.endOff === k))); };
// quanto cada cargo pede de você (o diff de special.js continua valendo para o custo da campanha e para a fama)
const DIF_ = { vereador: 39, depest: 50, prefeito: 57, depfed: 58, senador: 68, governador: 75, presidente: 89 };
const DEGRAU = { vereador: 4, depest: 8, prefeito: 10, depfed: 11, senador: 14, governador: 16, presidente: 18 };
const baseSc = (G, o) => {
  const me = G.me, p = pol(G), s = st(G), at = p.endY === G.year || p.office, ult = p.office ? p.pop : (s.h.length ? s.h[s.h.length - 1].p : p.pop);
  // até onde você já chegou (save antigo sem histórico: conta os mandatos), e quanto tempo faz
  const deg = Math.max(s.h.reduce((n, h) => Math.max(n, DEGRAU[h.o] || 0), 0), p.office ? DEGRAU[p.office] : 0, Math.min(3, p.terms || 0) * 4), fz = s.h.length && !p.office ? G.year - s.h[s.h.length - 1].b : 0;
  const cumpr = s.pr.filter(x => x.s === 1).length, queb = s.pr.filter(x => x.s === 2).length;
  return me.int * 0.16 + me.look * 0.08 + (G.fame || 0) * 0.34 + G.karma * 0.1 + Math.min((G.flags.politicalXP || 0) * 0.35, 20) + deg - Math.min(8, fz / 2)
    + (B.trait('carismatico') ? 8 : 0) + (B.trait('malandro') ? 4 : 0) + (B.trait('timido') ? -4 : 0)
    + (at ? 4 + ((ult ?? 50) - 50) * (reel(G, o.k) ? 0.45 : 0.32) : s.h.length ? ((ult ?? 50) - 50) * 0.32 * Math.max(0, 1 - fz / 14) : 0) + clamp(cumpr * 2 - queb * 2.5, -9, 8) + (s.i - 50) * 0.08 + (s.hx ? s.hx.im || 0 : 0) + (partOf(p).b.p || 0) * 0.4;
};
const margem = (G, cp) => baseSc(G, SP.office(cp.o)) + cp.sc - DIF_[cp.o];
const chanceTxt = m => (m > 14 ? 'Favorit' + B.o() + ' nas pesquisas' : m > 4 ? 'Boas chances' : m > -5 ? 'Disputa apertada' : m > -16 ? 'Correndo por fora' : 'Seria uma zebra histórica');
const num = v => B.num(v);
const pc = v => v.toFixed(1).replace('.', ',').replace(',0', '') + '%';
const VAGAS = { vereador: 21, depest: 60, depfed: 46 };
const CORTE = { vereador: 3100, depest: 41000, depfed: 88000 };
const prop = k => !!SP.office(k).prop;
const posDe = (k, m) => (m >= 0 ? Math.max(1, VAGAS[k] - Math.round(m * 0.8)) : VAGAS[k] + 1 + Math.round(-m * 1.1));
const votDe = (k, m) => Math.max(3, CORTE[k] * Math.exp(clamp(m > 24 ? 24 + (m - 24) * 0.35 : m, -90, 52) / 26));
const shares = (m, w) => { const R = 100 - w, a = R * (0.5 + clamp(m, -44, 44) / 100); return [a, R - a, w]; };

SP.run = o => abreCamp(o);
const abreCamp = async o => {
  const G = B.G, p = pol(G); if (!p) return null;
  const t = trava(G); if (t) return t;
  const pq = porque(G, o); if (pq) return { t: pq + '.', icon: '📜' };
  if (camp(G) && camp(G).y === G.year) { UI().push(PL.viewCamp); return null; }
  if (B.used('election')) return { t: 'Você já foi candidat' + B.o() + ' este ano. A urna precisa descansar.', icon: '🗳️' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (p.office && exec(p.office)) {
    if (!await UI().confirm('Largar o cargo?', `Para concorrer a ${cargoL(o.k)}, você precisa renunciar ao mandato de ${cargoL(p.office)}. Se perder, fica sem os dois.`, 'Renunciar e concorrer', 'Ficar onde estou', '🏳️')) return null;
    fechaMandato(G, 'sai'); B.log(`Você renunciou ao mandato de ${cargoL(p.endOff)} para ser candidat${B.o()} a ${cargoL(o.k)}.`);
  }
  B.limit('election', 1); B.bigUse(); p.ran = G.year;
  const s = st(G), us = [], esf = ESF[o.k];
  const op = [], rv = rival(G);
  if (rv && rv.age >= o.min && chance(0.45)) op.push({ r: rv.id });
  while (op.length < 2) { const i = rand(0, OPS.length - 1); if (!us.includes(i) && !(s.ops || []).slice(-3).includes(i)) { us.push(i); op.push({ i }); } }
  s.ops = (s.ops || []).concat(us).slice(-5);
  const dq = []; const D0 = DEB.map((d, i) => i).filter(i => DEB[i].e.includes(esf) && !(s.dq || []).includes(i));
  while (dq.length < 3 && D0.length) dq.push(D0.splice(rand(0, D0.length - 1), 1)[0]);
  for (let i = 0; dq.length < 3; i++) if (DEB[i].e.includes(esf) && !dq.includes(i)) dq.push(i);
  s.dq = (s.dq || []).concat(dq).slice(-6);
  s.cp = { o: o.k, y: G.year, st: 'cofre', v: 3 + (partOf(p).b.v || 0), sc: 0, h: [], op, dq, d: 0, es: [], rd: [], r: 0, pr: [], w: rand(9, 17) };
  s.cp.h.push(Math.round(margem(G, s.cp)));
  B.log(`Você se lançou candidat${B.o()} a ${cargoL(o.k)} ${art(partOf(p), 'pelo', 'pela')} ${partOf(p).s}.`);
  UI().push(PL.viewCamp);
  return null;
};

// ---------- santinho ----------
const santinho = (G, cp, peq) => {
  const pt = partOf(), nu = pt.num + (cp.o === 'vereador' ? String(hash(G.me.first + G.birthYear) % 900 + 100) : cp.o === 'depest' ? String(hash(G.me.first) % 900 + 100) : cp.o === 'depfed' ? String(hash(G.me.first) % 90 + 10) : cp.o === 'senador' ? String(hash(G.me.first) % 9 + 1) : '');
  return `<div class="pl-santo" role="img" aria-label="Santinho: ${esc(B.name(G.me))} para ${esc(cargoL(cp.o))}, número ${nu}">
  <div class="pl-sav">${B.avatar(G.me)}</div>
  <div class="pl-sti"><small>${pt.i} ${esc(pt.s)} · ${esc(cargoL(cp.o))}</small><b>${esc(G.me.first)}${(st(G).ap && reel(G, cp.o)) ? ` <em>"${esc(st(G).ap)}"</em>` : ''}</b>${cp.sl ? `<q>${esc(cp.sl)}</q>` : '<q class="pl-vz">(slogan aqui)</q>'}${cp.vi ? `<small>${exec(cp.o) ? 'Vice' : 'Coordenação'}: ${esc(cp.vi.n)}</small>` : ''}</div>
  <div class="pl-nu">${nu.split('').map(d => `<i>${d}</i>`).join('')}</div></div>`;
};
// ---------- pesquisa ----------
const pesquisa = (G, cp) => {
  const h = cp.h || [], m = h.length ? h[h.length - 1] : margem(G, cp), ant = h.length > 1 ? h[h.length - 2] : m;
  const seta = dl => (dl ? ` <em class="pl-dl ${dl > 0 ? 'up' : 'dn'}">${dl > 0 ? '▲' : '▼'}${Math.abs(dl)}</em>` : '');
  if (prop(cp.o)) {
    const V = VAGAS[cp.o], ps = posDe(cp.o, m), px = z => clamp(100 - (z / (V * 2)) * 100, 3, 97), p0 = posDe(cp.o, ant);
    return `<div class="pl-pq"><div class="pl-pqh"><b>Pesquisa</b><span>${ps}º lugar, para ${V} vagas${seta(p0 - ps)}</span></div><div class="pl-reg" role="img" aria-label="Você está em ${ps}º lugar; são ${V} vagas"><i class="pl-cor"></i><i class="pl-eu" style="left:${px(p0)}%" data-l="${px(ps)}"></i></div><div class="pl-regl"><span>fora</span><span>dentro</span></div></div>`;
  }
  const ind = Math.max(3, 24 - h.length * 2), calc = (z, i) => shares(z, cp.w).map(v => v * (100 - i) / 100), sh = calc(m, ind), s0 = h.length > 1 ? calc(ant, ind + (h.length <= 10 ? 2 : 0)) : sh, ops = cp.op.map(x => opDe(G, x));
  const larg = v => Math.max(2, Math.min(100, v * 1.5)).toFixed(1), L = [[G.me.first, sh[0], s0[0], 1], [ops[0].n, sh[1], s0[1]], [ops[1].n, sh[2], s0[2]]].sort((a, b) => b[1] - a[1]);
  return `<div class="pl-pq"><div class="pl-pqh"><b>Pesquisa</b><span>${Math.round(ind)}% de indecisos</span></div>${L.map(l => `<div class="pl-bar${l[3] ? ' eu' : ''}"><span>${esc(l[0])}${l[3] ? seta(Math.round(l[1]) - Math.round(l[2])) : ''}</span><i><u style="width:${larg(l[2])}%" data-w="${larg(l[1])}"></u></i><b>${Math.round(l[1])}%</b></div>`).join('')}</div>`;
};
const PASSOS = ['cofre', 'slogan', 'jingle', 'vice', 'promessa', 'rua', 'debate', 'treplica', 'urna'];
const vai = (G, cp, passo, fb, d) => { // soma pontos, guarda a pesquisa e muda de passo
  if (d) cp.sc += d;
  cp.h.push(Math.round(margem(G, cp))); if (cp.h.length > 14) cp.h.shift();
  cp.st = passo; cp.fb = fb || ''; cp.up = 1; B.save(); if (UI().render) UI().render(); UI().refresh();
};
const RETS = { bom: 'up', mau: 'dn' };
const fbk = (t, d) => ({ t, d });
const listaP = ks => lista(ks.map(promN).sort((a, b) => (/^(que|resolver|acabar|trocar|zero|ônibus|semáforos|banco|limite) /.test(a) ? 1 : 0) - (/^(que|resolver|acabar|trocar|zero|ônibus|semáforos|banco|limite) /.test(b) ? 1 : 0)));

// ---------- opções de cada passo ----------
const cofres = o => [
  { t: 'Só o fundo do partido', s: 'O partido manda 3 caixas de santinho e boa sorte', v: 0, c: 0, d: 0 },
  { t: 'Uma ajuda do próprio bolso', v: 2, c: o.diff * 400, d: 1 },
  { t: 'Uma boa ajuda do próprio bolso', v: 4, c: o.diff * 4000, d: 2 },
  { t: 'Quebrar o cofrinho', v: 6, c: o.diff * 25000, d: 3 }
];
const FB_COF = [
  ['O tesoureiro do partido te entregou um envelope, três caixas de santinho e uma caneta que não é brinde: é para devolver.', 'O fundo do partido cobre o básico. O básico é um banner e a vontade.'],
  ['Você pôs dinheiro do próprio bolso. O bolso acompanhou a decisão com preocupação.', 'Entrou um reforço na campanha. O tesoureiro pediu para você assinar em três lugares e respirar.'],
  ['A campanha agora tem gráfica, van e alguém que atende o telefone falando "comitê".', 'Com essa verba, dá até para errar uma vez.'],
  ['O comitê tem ar-condicionado, recepcionista e um telão. Os voluntários estão com vergonha de trazer marmita.', 'Você quebrou o cofrinho. O gerente do banco ligou para saber se era sequestro.']
];
const sorteiaSlogan = (G, cp) => {
  const k = cp.o, re = reel(G, k), q = !!quebrada(G), us = (st(G).sv = st(G).sv || []);
  const P = SLOG.map((x, i) => (typeof x === 'string' ? { t: x, i } : Object.assign({ i }, x))).filter(x => (!x.r || re) && (!x.q || q));
  let L = P.filter(x => !us.includes(x.i)); if (L.length < 3) { us.length = 0; L = P; }
  const out = []; const sp = L.filter(x => x.r || x.q); if (sp.length) out.push(pick(sp));
  while (out.length < 3) { const x = pick(L); if (!out.includes(x)) out.push(x); }
  out.forEach(x => us.push(x.i)); if (us.length > 18) us.splice(0, us.length - 18); cp.so = out.map(x => T(x.t));
  return cp.so;
};
const jingL = (G, j) => j.l.map(x => x.replace(/%N/g, G.me.first));
const vicesDe = (G, cp) => {
  if (cp.vo) return cp.vo;
  const us = [], out = [];
  const min = exec(cp.o) ? 21 : 18, gente = B.npcs(['melhoramigo', 'amigo', 'irmao', 'primo', 'cunhado']).filter(p => p.age >= min && p.age <= 78 && !p.away && B.sys.home.perto(G, p) && (p.bond || 0) >= 45 && !(G.rv && G.rv.id === p.id)).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  const F = ['fala', 'galo', 'dorme', 'canta', 'bonito', 'misterio'], dg = gente ? F[hash(gente.id) % F.length] : ''; if (dg) us.push(dg); // parente tem sempre o mesmo defeito
  for (let i = 0; i < 3; i++) { const v = novoVice(G, us); us.push(v.d); if (i === 2 && gente) { v.n = gente.first; v.g = gente.g; v.id = gente.id; v.d = dg; delete v.er; } out.push(v); }
  return (cp.vo = out);
};
const promsDe = (G, cp) => {
  if (cp.po) return cp.po;
  const s = st(G), no = new Set(s.pr.filter(x => x.s < 2).map(x => x.k).concat(cp.pr));
  s.ob.forEach(x => { if (x.s !== 2) for (const k in PROM) if (PROM[k].ob === x.k && (ESF[cp.o] !== 'mun' || x.c === G.city)) no.add(k); });
  let L = Object.keys(PROM).filter(k => PROM[k].e.includes(cp.o) && !no.has(k)); if (L.length < 2) L = Object.keys(PROM).filter(k => PROM[k].e.includes(cp.o) && !cp.pr.includes(k));
  const ja = new Set(s.pr.map(x => x.k)), out = []; while (out.length < 3 && L.length) { const N = out.length < 2 ? L.filter(k => !ja.has(k)) : [], k = pick(N.length ? N : L); L.splice(L.indexOf(k), 1); out.push(k); } // primeiro, o que ainda não foi prometido
  return (cp.po = out.sort((a, b) => PROM[a].d - PROM[b].d));
};
const DIF = ['', 'Fácil de cumprir', 'Dá trabalho', 'Dificílima de cumprir'];
const ruasDe = (G, cp) => {
  if (cp.ru) return cp.ru;
  const L = RUA.filter(r => (!r.se || r.se(G)) && !cp.rd.includes(r.k)), out = [];
  const esp = L.filter(r => r.se); if (esp.length && chance(0.7)) out.push(pick(esp).k);
  if (!out.length || cp.v < 1) { const z = L.filter(r => !r.c && !out.includes(r.k)); if (z.length) out.push(pick(z).k); }
  while (out.length < 3) { const r = pick(L); if (!out.includes(r.k)) out.push(r.k); }
  return (cp.ru = out);
};
const chRua = (G, r) => clamp((r.p + (r.st === 'int' ? (G.me.int - 50) / 250 : r.st === 'fama' ? (G.fame || 0) / 400 : (B.trait('carismatico') ? 0.08 : 0))) * 100, 10, 95) / 100;
const chDeb = (G, e, us) => clamp(100 * ((e === 'n' ? 0.3 + G.me.int / 190 : e === 'f' ? 0.42 + (B.trait('carismatico') ? 0.16 : 0) + (G.fame || 0) / 450 : e === 'h' ? 0.36 + G.karma / 230 : 0.44 + (B.trait('malandro') ? 0.18 : 0)) - 0.22 * us.filter(x => x === e).length), 8, 93) / 100;
const ATQ_AB = { se: G => !!st(G).pr.find(x => x.s === 0), t: G => { const x = st(G).pr.find(z => z.s === 0), n = G.year - x.y; return `"${n < 2 ? 'Um ano depois' : cap(['', '', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito'][Math.min(8, n)]) + ' anos depois'}, ${PROM[x.k].q} continua no santinho. O santinho, pelo menos, foi entregue."`; } };
const ataque = (G, cp) => {
  if (cp.at != null) return cp.at;
  const L = [ATQ_AB].concat(ATQ), s = st(G), us = s.atq || [];
  const i = L.map((x, j) => j).filter(j => { try { return L[j].se(G); } catch (e) { return false; } });
  const j = i.find(z => !us.includes(z)) ?? i[i.length - 1];
  s.atq = us.concat(j).slice(-4); cp.al = L[j].l || 0; return (cp.at = T(val(L[j].t, G)));
};
const chTrep = (G, k) => (k === 'ri' ? 0.45 + (B.trait('carismatico') ? 0.15 : 0) + (G.fame || 0) / 500 : k === 'as' ? 0.4 + G.karma / 250 : 0.32 + G.me.int / 200);

// ---------- a tela ----------
PL.viewCamp = () => {
  const G = B.G, cp = camp(G);
  if (!cp || G.prison || G.dead) return { title: 'Campanha', items: [{ empty: 'O comitê já foi desmontado. Sobrou um banner servindo de cortina.' }] };
  const o = SP.office(cp.o), ops = cp.op.map(x => opDe(G, x)), items = [], add = x => items.push(x);
  if (cp.res) return PL.viewApura();
  const n = PASSOS.indexOf(cp.st), bar = `<div class="pl-ps" aria-label="Etapa ${n + 1} de ${PASSOS.length}">${PASSOS.map((x, i) => `<i class="${i < n ? 'ok' : i === n ? 'on' : ''}"></i>`).join('')}</div>`;
  const fb = cp.fb ? `<div class="pl-fb ${cp.fb.d > 0 ? 'up' : cp.fb.d < 0 ? 'dn' : ''}">${esc(cp.fb.t)}</div>` : '';
  let q = '';
  if (cp.st === 'cofre') {
    q = 'Quem paga a campanha?';
    cofres(o).forEach((c, i) => { const custo = P$(c.c), da = G.money >= custo; add({ icon: ['📦', '👛', '💼', '🐷'][i], t: c.t, s: c.c ? (da ? `${B.fmt(custo)} · verba ${cp.v + c.v}` : `${B.fmt(custo)}: não cabe no bolso`) : `${c.s} · verba ${cp.v}`, dis: !da, fn: da ? () => { if (c.c && !B.pay(custo)) return; if (c.c) cp.bol = custo; cp.v += c.v; vai(G, cp, 'slogan', fbk(fp('cof' + i, FB_COF[i]), c.d), c.d); } : null }); });
  } else if (cp.st === 'slogan') {
    q = 'Escolha o slogan. Vai para o santinho.';
    (cp.so || sorteiaSlogan(G, cp)).forEach(t => add({ icon: '💬', t, fn: () => { cp.sl = t; vai(G, cp, 'jingle', fbk(fp('fsl', ['A gráfica imprimiu cem mil. Agora é esse mesmo.', 'O marqueteiro leu em voz alta e fechou os olhos. Ninguém soube interpretar.', 'Testaram o slogan com doze pessoas. Onze sorriram e uma pediu o endereço.', 'O slogan já está num adesivo de para-choque. O para-choque é do marqueteiro.']), 1), 1); } }));
    if (!(cp.rr >= 2)) add({ icon: '🎲', t: 'Pedir outros três', s: 'O marqueteiro suspira', cls: 'slim', fn: () => { cp.rr = (cp.rr || 0) + 1; sorteiaSlogan(G, cp); B.save(); UI().refresh(); } });
  } else if (cp.st === 'jingle') {
    q = 'E o jingle?';
    if (!cp.jo) { const jv = (st(G).jv = st(G).jv || []), a = JING.map((x, i) => i).filter(i => !jv.includes(i)); cp.jo = []; while (cp.jo.length < 3) cp.jo.push(a.splice(rand(0, a.length - 1), 1)[0]); }
    cp.jo.forEach(i => { const j = JING[i]; add({ icon: j.i, t: j.n, s: `♪ ${jingL(G, j).join(' ')}`, fn: () => { const bom = chance(0.62 + (B.skill('canto') || 0) / 500); cp.ji = i; const jv = st(G).jv; jv.push(i); if (jv.length > 4) jv.shift(); vai(G, cp, 'vice', fbk(bom ? j.ok : j.no, bom ? 1 : -1), bom ? 3 : -1); } }); });
  } else if (cp.st === 'vice') {
    q = exec(cp.o) ? 'Quem vai de vice?' : 'Quem coordena a campanha?';
    vicesDe(G, cp).forEach(v => { const D0 = VDEF[v.d], np = v.id && B.npc(v.id); add({ icon: '🧑‍💼', av: cara(v), t: v.n + (np ? ` (${B.relName(np).toLowerCase()})` : ''), s: vT(D0.t, v), fn: () => { cp.vi = v; if (D0.v) cp.v += D0.v; if (np) B.bond(np, 6); vai(G, cp, 'promessa', fbk(fp('fvi', [`${v.n} topou na hora e já pediu para mudar a foto do santinho.`, `${v.n} aceitou por telefone, chorou e perguntou quanto pagava. Não pagava.`, `${v.n} disse que precisava pensar. Pensou enquanto você ainda estava na linha.`, `${v.n} chegou ao comitê com mala, travesseiro e três ideias. Uma é boa.`]), 0), D0.s); } }); });
  } else if (cp.st === 'promessa') {
    const max = exec(cp.o) ? 2 : 1;
    q = max === 1 ? 'Uma promessa. Vão cobrar.' : cp.pr.length ? 'Mais uma promessa. Também vão cobrar.' : 'Duas promessas. Vão cobrar as duas.';
    promsDe(G, cp).forEach(k => { const p = PROM[k], ja = st(G).pr.find(x => x.k === k && x.s === 2); add({ icon: p.ob ? OB[p.ob].i : '📜', t: cap(p.t), s: ja ? `Você já prometeu em ${ja.y}. Lembram.` : DIF[p.d], fn: () => { cp.pr.push(k); cp.po = null; const d = ja ? 0 : [0, 1, 3, 5][p.d]; vai(G, cp, cp.pr.length >= max ? 'rua' : 'promessa', fbk(ja ? 'Alguém na plateia gritou "de novo?". Você acenou, como se fosse elogio.' : fp('fpr', ['A plateia aplaudiu. Um senhor de caderninho anotou, com data e hora.', 'Você prometeu. Três pessoas filmaram, de ângulos diferentes.', 'Aplaudiram. Lá no fundo, alguém disse "vou guardar esse santinho".', 'A equipe comemorou. O engenheiro da equipe pediu para sentar.']), d), d); } }); });
  } else if (cp.st === 'rua') {
    q = `Na rua · semana ${cp.r + 1} de 3 · verba ${cp.v}`;
    ruasDe(G, cp).forEach(k => { const r = RUA.find(x => x.k === k), da = cp.v >= r.c; add({ icon: r.i, t: r.t, s: (r.c ? `Verba ${r.c}` : 'De graça') + (chRua(G, r) > 0.72 ? ' · costuma dar certo' : chRua(G, r) < 0.55 ? ' · arriscado' : ''), dis: !da, fn: da ? () => {
      cp.v -= r.c; cp.rd.push(k); cp.ru = null; const bom = chance(chRua(G, r)), d = bom ? r.v[0] : r.v[1]; cp.r++;
      let t = fp('ru_' + k + (bom ? 1 : 0), bom ? r.ok : r.no), ex = 0;
      if (cp.r === 2 && cp.vi && VDEF[cp.vi.d].g) { t += ' ' + vT(VDEF[cp.vi.d].g, cp.vi); ex = ['fala', 'rico', 'sosia', 'erra', 'outros'].includes(cp.vi.d) ? -2 : 1; }
      vai(G, cp, cp.r >= 3 ? 'debate' : 'rua', fbk(t, d + ex), d + ex);
    } : null }); });
  } else if (cp.st === 'debate') {
    const x = DEB[cp.dq[cp.d]];
    q = `Debate · pergunta ${cp.d + 1} de 3`;
    items.push({ html: `<div class="pl-deb"><span aria-hidden="true">🎙️</span><p>${esc(T(x.x, { a: ops[0] }))}</p></div>` });
    x.o.forEach(([e, t, r]) => add({ icon: EST[e].i, t: T(t, { a: ops[0] }), s: `${EST[e].n}${cp.es.includes(e) ? ' · você já usou, e perceberam' : ''}`, fn: () => { const bom = chance(chDeb(G, e, cp.es)); cp.es.push(e); cp.d++; vai(G, cp, cp.d >= 3 ? 'treplica' : 'debate', fbk(T(bom ? r : fp('deb_' + e, DEB_NO[e]), { a: ops[0] }), bom ? 1 : -1), bom ? 4 : -3); } }));
  } else if (cp.st === 'treplica') {
    q = 'Tréplica';
    items.push({ html: `<div class="pl-deb"><span class="pl-dv" aria-hidden="true">${B.avatar(ops[0].av || cara({ n: ops[0].n, g: ops[0].g }))}</span><p><b>${esc(ops[0].n)}:</b> ${esc(ataque(G, cp))}</p></div>` });
    TREP.forEach(r => add({ icon: r.i, t: cp.al && r.t2 ? r.t2 : r.t, fn: () => { const bom = chance(chTrep(G, r.k)), lv = cp.al && r.t2 ? 2 : ''; vai(G, cp, 'urna', fbk(T(fp('tr_' + r.k + lv + (bom ? 1 : 0), r[(bom ? 'ok' : 'no') + lv]), { a: ops[0] }), bom ? 1 : -1), bom ? 6 : -4); } }));
  } else if (cp.st === 'urna') {
    q = 'Domingo de eleição';
    add({ icon: '🗳️', t: 'Votar e esperar a apuração', s: 'A família já ocupou o sofá', hot: true, go: true, fn: () => { decide(G); cp.up = 1; B.save(); UI().refresh(); } });
  }
  if (cp.st !== 'urna') add({ icon: '🕶️', t: 'Deixar o resto com o marqueteiro', s: 'Ele resolve. Não pergunte como', cls: 'slim', fn: () => { resto(G, cp); B.save(); UI().refresh(); } });
  const adv = !prop(cp.o) && cp.st === 'cofre' ? `<p class="pl-adv">Contra você: <b>${esc(ops[0].full)}</b> (${esc(ops[0].d)}) e <b>${esc(ops[1].full)}</b> (${esc(ops[1].d)})</p>` : '';
  return { title: ['depest', 'depfed'].includes(cp.o) ? 'Campanha' : 'Campanha para ' + cargoL(cp.o).replace(' da República', ''), top: `${bar}${santinho(G, cp)}${pesquisa(G, cp)}${fb}${adv}<h4 class="pl-q">${esc(q)}</h4>`, items, mount: el => { if (cp.up) { cp.up = 0; el.scrollTop = 0; } setTimeout(() => { el.querySelectorAll('[data-w]').forEach(u => { u.style.width = u.dataset.w + '%'; }); el.querySelectorAll('[data-l]').forEach(u => { u.style.left = u.dataset.l + '%'; }); }, 40); } };
};
// o marqueteiro termina a campanha (também quando o ano vira com a campanha aberta)
const resto = (G, cp) => {
  const max = exec(cp.o) ? 2 : 1, i = PASSOS.indexOf(cp.st);
  if (!cp.sl) cp.sl = (cp.so || sorteiaSlogan(G, cp))[0];
  if (cp.ji == null) cp.ji = rand(0, JING.length - 1);
  if (!cp.vi) cp.vi = vicesDe(G, cp)[rand(0, 1)];
  while (cp.pr.length < max) { cp.po = null; cp.pr.push(promsDe(G, cp)[0]); }
  cp.sc += Math.round(rand(3, 10) * (1 - i / 9)); cp.st = 'urna'; cp.up = 1;
  cp.fb = fbk(T(fp('mkt', ['O marqueteiro sumiu por três semanas e voltou bronzeado. A campanha andou.', 'O marqueteiro resolveu tudo por áudio. Você não ouviu nenhum até o fim.', 'O marqueteiro cuidou de tudo e te mandou uma foto sua num evento em que você não foi.', 'O marqueteiro contratou um dublê para os comícios de terça. O dublê é mais pontual.'])) + ` Prometeu, em seu nome, ${listaP(cp.pr)}.`, 0);
  cp.h.push(Math.round(margem(G, cp)));
};

// ######################################################################
// NOITE DA APURAÇÃO
//   cp.res = { m margem final, won, pct, f quadros [[% urnas, números..., comentário, bom?]], i quadro atual, t2 fase do 2º turno, ... }
// ######################################################################
const PCTS = [3, 14, 29, 46, 61, 78, 91, 97, 100];
const familia = G => B.npcs(['mae', 'pai', 'irmao', 'conjuge', 'filho', 'avo', 'tio', 'primo', 'sogro', 'cunhado', 'neto', 'genro']).filter(p => p.age >= 16 && !p.away && B.sys.home.perto(G, p)).length;
const secao = (G, m) => {
  const f = familia(G), v = Math.max(1, Math.round(m > 0 ? rand(38, 96) + m : m < -14 ? Math.min(rand(2, 9), Math.max(2, f)) : rand(9, 34)));
  if (f >= 3 && v < f) return `A sua seção: ${v} votos. A sua família tem ${f} pessoas que votam ali. O almoço de domingo está mantido, com pauta.`;
  if (m > 0) return fp('secw', [`A sua seção: ${v} votos seus. O porteiro da escola pediu para tirar foto com a urna.`, `A sua seção: ${v} votos, e uma vizinha gritou da janela que um deles era dela.`, `A sua seção deu ${v} votos. A mesária garante que não olhou, mas piscou.`]);
  return fp('secl', [`A sua seção: ${v} votos. A vizinha que jurou votar em você está evitando o elevador.`, `A sua seção: ${v} votos. Um a menos do que as promessas que você ouviu na fila.`, `A sua seção deu ${v} votos. O seu barbeiro votou no adversário e avisou antes, com a navalha na mão.`]);
};
const CHEG = ['Primeiras urnas. São da mesa em que o mesário ganhou a corrida até o carro.', 'Abriram as primeiras urnas. Uma prima sua já está dando a sua vitória como certa e o número do bufê.', 'Primeiras urnas. O comentarista disse que "ainda é cedo" e falou por quarenta minutos.'];
const MEIO = ['A transmissão caiu por dois minutos. Alguém do comitê desmaiou de pé.', 'O marqueteiro foi até a varanda e não voltou.', 'O comentarista desenhou um mapa. O mapa parece um pastel.', 'Serviram o café do comitê. Ninguém percebeu que era chá.', 'Metade do comitê parou de olhar para a tela. A outra metade narra para ela.'];
const VIR_B = ['VIRADA! O comitê pulou ao mesmo tempo. O vizinho de baixo ligou.', 'VIROU! O jingle começou a tocar sozinho no celular de alguém.', 'VIRADA! Alguém abraçou a televisão.'];
const VIR_M = ['O outro lado virou. O comitê ficou tão quieto que deu para ouvir a geladeira.', 'Viraram. O bufê perguntou, com delicadeza, se ainda era para servir.', 'Viraram o placar. Um primo seu desligou a TV, como se resolvesse.'];
const QUASE = ['Falta pouco. Ninguém no comitê está piscando.', 'Falta uma urna. Ela está vindo de barco.', 'Faltam as últimas urnas. O motorista que está trazendo parou para um pastel.'];
// caminho dos números até o resultado: começa longe, balança e, em disputa apertada, vira perto do fim
const quadros = (G, cp, m, tur) => {
  const zs = ZON[ESF[cp.o]].slice(), k = cp.o, aperto = Math.abs(m) < 12, vir = aperto ? chance(0.75) : Math.abs(m) < 20 && chance(0.25), sinal = m >= 0 ? 1 : -1, F = [];
  const usadas = [];
  const xs = PCTS.map(p => {
    const falta = 1 - p / 100; let x = m;
    if (p < 100) { const amp = 6 + Math.abs(m) * 0.6; x = m + (vir ? -sinal * (amp + Math.abs(m)) * (falta > 0.2 ? 0.9 : falta > 0.08 ? 0.45 : 0.1) : randf2(-amp, amp) * falta) + randf2(-2, 2) * falta; if (p >= 97 && Math.sign(x) !== sinal) x = sinal * 0.4; }
    return x;
  });
  // a conta tem que fechar: o que falta contar não pode dar mais de 88% para um lado só
  for (let i = PCTS.length - 2; i >= 0; i--) { const a = PCTS[i], b = PCTS[i + 1], t = xs[i + 1] * b, l = 38 * (b - a); xs[i] = clamp(xs[i], (t - l) / a, (t + l) / a); }
  PCTS.forEach((p, i) => {
    const x = xs[i];
    const ant = i ? F[i - 1].x : x, virou = i && Math.sign(ant) !== Math.sign(x) && p > 20;
    let c, b = x > ant ? 1 : -1;
    if (!i) c = fp('cheg', CHEG);
    else if (virou) { b = x > 0 ? 1 : -1; c = fp(x > 0 ? 'virb' : 'virm', x > 0 ? VIR_B : VIR_M); }
    else if (p === 61) { c = secao(G, m); b = m > 0 ? 1 : -1; }
    else if (p === 97) { c = fp('quase', QUASE); b = 0; }
    else if (p === 100) c = '';
    else if (i === 3 && chance(0.6)) { c = fp('meio', MEIO); b = 0; }
    else { const z = zs.splice(rand(0, zs.length - 1), 1)[0] || 'O último bairro'; c = fp(b > 0 ? 'zb' : 'zm', b > 0 ? Z_BOM : Z_MAU).replace('%Z', cap(z)); if (ESF[k] !== 'mun') c = c.replace('11 votos', '0,3%').replace('três dias', 'três semanas'); usadas.push(z); }
    const q = { p, x, c, b };
    if (prop(k)) { q.v = Math.round(votDe(k, x) * p / 100); q.o = posDe(k, x); }
    else q.s = shares(x, tur === 2 ? 0 : cp.w).map(z => Math.round(z * 10) / 10);
    F.push(q);
  });
  F.forEach(q => { q.x = Math.round(q.x * 10) / 10; });
  for (let i = F.length - 2; i >= 0; i--) if (F[i].v != null) F[i].v = Math.min(F[i].v, Math.floor(F[i + 1].v * 0.96)); // voto contado não some
  return F;
};
const randf2 = (a, b) => B.randf(a, b);
const decide = G => {
  const cp = camp(G), o = SP.office(cp.o);
  let m = margem(G, cp) + B.randf(-6, 6); if (Math.abs(m) < 0.4) m = m < 0 ? -0.4 : 0.4;
  cp.res = { m, tur: 1, i: 0, st: 'conta' };
  cp.res.f = quadros(G, cp, m, 1);
  const u = cp.res.f[cp.res.f.length - 1];
  if (o.prop) { cp.res.won = m >= 0; cp.res.v = u.v; cp.res.pos = u.o; } else {
    const sen = cp.o === 'senador'; // para o Senado não existe segundo turno: ganha quem tem mais voto
    cp.res.seg = !sen && u.s[0] < 50 && u.s[1] < 50; // ninguém passou da metade: 2º turno
    cp.res.won = sen ? u.s[0] > u.s[1] : u.s[0] >= 50; cp.res.pct = u.s[0];
  }
  cp.fb = '';
};
// 2º turno: a terceira colocação escolhe um lado, e cobra por isso
const segundo = (G, d, ped) => {
  const cp = camp(G), r = cp.res; let m = r.m + d + B.randf(-4, 4); if (Math.abs(m) < 0.5) m = m < 0 ? -0.5 : 0.5;
  r.m = m; r.tur = 2; r.i = 0; r.st = 'conta'; r.f = quadros(G, cp, m, 2);
  const u = r.f[r.f.length - 1]; r.pct = u.s[0]; r.won = m >= 0; r.seg = false; if (ped) r.ped = ped;
};
const fimConta = G => { const cp = camp(G), r = cp.res; r.i = r.f.length - 1; if (r.seg) { r.st = 'seg'; r.pd = r.pd || fp('ped', PEDIDO); } else { aplica(G); r.st = 'fala'; r.f = [r.f[r.f.length - 1]]; } cp.up = 1; B.save(); };

// ---------- o resultado vale: posse ou derrota ----------
const pctTxt = (cp, r) => (r.v != null ? `${num(r.v)} votos` : `${pc(r.pct)} dos votos`);
const aplica = G => {
  const s = st(G), cp = camp(G), r = cp.res, p = pol(G), o = SP.office(cp.o); if (r.ap) return; r.ap = 1;
  // a candidatura do ano inteiro cabe na linha do resultado
  const blE = G.log[G.log.length - 1], tiraL = re => { const i = blE ? blE.items.findIndex(x => typeof x.t === 'string' && re.test(x.t)) : -1; return i >= 0 ? blE.items.splice(i, 1)[0].t : ''; };
  const larg = (tiraL(/^Você renunciou ao mandato de .+ para ser candidat/).match(/mandato de (.+?) para ser/) || [])[1], conc = tiraL(/^Você se lançou candidat/) ? `${larg ? `largou o mandato de ${larg}, ` : ''}concorreu ${art(partOf(p), 'pelo', 'pela')} ${partOf(p).s} e ` : '';
  const bolso = cp.bol ? ` Do seu bolso saíram ${B.fmt(cp.bol)}.` : ''; // o dinheiro da campanha aparece no diário
  const mesmo = p.endY === cp.y && p.endOff === o.k, mand0 = s.m && s.m.o === o.k ? s.m : null;
  s.el.push([cp.y, o.k, r.won ? 1 : 0, r.v != null ? r.v : Math.round(r.pct * 10) / 10]); if (s.el.length > 14) s.el.shift();
  G.flags.politicalXP = (G.flags.politicalXP || 0) + 5;
  try { const C = B.sys.cidadania; if (C && C.votouEmSi) C.votouEmSi(G, r.tur === 2); } catch (e) { }
  if (!r.won) {
    B.stat('hap', -8);
    if (o.prop && r.pos <= VAGAS[o.k] + 3) s.sup = { o: o.k, y: cp.y, n: r.pos - VAGAS[o.k] };
    B.log((o.prop ? `Você ${conc}teve ${num(r.v)} votos para ${cargoL(o.k)} e ficou em ${r.pos}º lugar. Eram ${VAGAS[o.k]} vagas.${s.sup && s.sup.y === cp.y ? ` Ficou de ${['', 'primeir', 'segund', 'terceir'][s.sup.n]}${B.o()} suplente.` : ''}` : `Você ${conc}perdeu a eleição para ${cargoL(o.k)}${r.tur === 2 ? ' no segundo turno' : ''}, com ${pc(r.pct)} dos votos. ${cap(opDe(G, cp.op[0]).full)} venceu.`) + bolso, 'bad');
    if (mesmo || (s.m && s.m.fim)) encerra(G);
    return;
  }
  if (p.office && p.office !== o.k) fechaMandato(G, 'sobe');
  if (mesmo) { s.pr.forEach(x => { if (x.s === 0) x.y = x.y; }); } else encerra(G);
  s.sup = null;
  p.office = o.k; p.termLeft = o.term || 4; p.terms = (p.terms || 0) + 1;
  p.pop = clamp(Math.round((mesmo ? (p.pop + 55) / 2 : 54) + clamp(r.m, 0, 20) * 0.5 + rand(-4, 5)), 40, 76);
  p.consec = (p.consec && p.consec.office === o.k && mesmo) ? { office: o.k, n: p.consec.n + 1 } : { office: o.k, n: 1 };
  G.career.special = SP.offN(o);
  if (G.job) B.sys.career.quit(true);
  B.stat('hap', 20); B.fame(o.diff / 6);
  B.memory(`${mesmo ? 'Reeleit' : 'Eleit'}${B.o()} ${cargoL(o.k)}`, '🏛️');
  if (o.k === 'presidente') B.setFlag('president');
  s.m = { o: o.k, y0: G.year, c: G.city, n: 0, q: [], qy: 0, ap: p.pop, y1: mesmo && mand0 ? mand0.y1 || mand0.y0 : G.year };
  s.vi = exec(o.k) ? cp.vi : null;
  if (!mesmo) { const b = partOf(p).b; s.c = clamp(50 + (b.c || 0) + (exec(o.k) ? 0 : 4)); s.i = clamp(Math.round((s.i + 50) / 2) + (b.i || 0)); }
  montaGab(G);
  cp.pr.forEach(k => { const v = s.pr.find(x => x.k === k); if (v) s.pr.splice(s.pr.indexOf(v), 1); s.pr.push({ k, o: o.k, y: G.year, s: 0, p: 0 }); });
  if (s.pr.length > 14) s.pr.splice(0, s.pr.length - 14);
  if (r.ped) s.ped = r.ped;
  mesa(G);
  const desce = o.k !== 'presidente' && G.flags.president && !mesmo && (s.ds = (s.ds || 0) + 1) < 3 ? ' ' + fp('desce', ['Na diplomação, te chamaram de presidente duas vezes, e você atendeu nas duas.', 'O gabinete novo cabe dentro do elevador do antigo. Você já escolheu onde vai a planta.', 'A faixa presidencial ficou em casa, na gaveta das toalhas boas.', 'Um segurança do palácio mandou lembrança e perguntou se a sede nova tem gato.']) : ''; // quem já foi presidente e volta para um cargo menor
  B.log(`Você ${conc}foi ${mesmo ? 'reeleit' : 'eleit'}${B.o()} ${cargoL(o.k)}${r.tur === 2 ? ' no segundo turno' : ''}, com ${pctTxt(cp, r)}! Prometeu ${listaP(cp.pr)}.${bolso}${desce}`, 'good big');
};

// ---------- a tela da apuração ----------
const placar = (G, cp, q, r) => {
  if (prop(cp.o)) {
    const V = VAGAS[cp.o], x = clamp(100 - (q.o / (V * 2)) * 100, 3, 97), d = q.o <= V;
    return `<div class="pl-vt"><b data-v>${num(q.v)}</b><small>votos</small></div><div class="pl-reg gr"><i class="pl-cor"></i><i class="pl-eu" data-x style="left:${x}%"></i></div><div class="pl-regl"><span>fora</span><b data-o class="${d ? 'up' : 'dn'}">${q.o}º de ${V} vagas</b><span>dentro</span></div>`;
  }
  const ops = cp.op.map(x => opDe(G, x)), L = [[G.me.first, q.s[0], 1], [ops[0].n, q.s[1], 0]]; if (r.tur === 1) L.push([ops[1].n, q.s[2], 0]);
  return L.map((l, i) => `<div class="pl-bar gr${l[2] ? ' eu' : ''}"><span>${esc(l[0])}</span><i><u data-b="${i}" style="width:${Math.min(100, l[1] * 1.45).toFixed(1)}%"></u></i><b data-p="${i}">${pc(l[1])}</b></div>`).join('');
};
let relogio = 0;
PL.viewApura = () => {
  const G = B.G, cp = camp(G), r = cp && cp.res; if (!r) return { title: 'Apuração', items: [{ empty: 'As urnas já foram guardadas.' }] };
  const q = r.f[Math.min(r.i, r.f.length - 1)], fim = r.st !== 'conta', items = [], ops = cp.op.map(x => opDe(G, x));
  const topo = `<div class="pl-tv${fim ? (r.st === 'seg' ? '' : r.won ? ' ok' : ' no') : ''}"><div class="pl-tvh"><b>${r.tur === 2 ? 'SEGUNDO TURNO' : 'APURAÇÃO'}</b><span data-u>${q.p}% das urnas</span></div><div class="pl-tvp"><i data-w style="width:${q.p}%"></i></div>${placar(G, cp, q, r)}<p class="pl-cm" data-c aria-live="polite">${esc(fim ? '' : q.c)}</p></div>`;
  let sub = '';
  if (r.st === 'conta') {
    items.push({ icon: '⏩', t: 'Pular para o resultado', s: 'O coração agradece', fn: () => { fimConta(G); UI().refresh(); } });
  } else if (r.st === 'seg') {
    sub = `<h4 class="pl-q">Ninguém passou da metade. Vai ter segundo turno.</h4><p class="pl-adv"><b>${esc(ops[1].full)}</b> ficou de fora com ${pc(q.s[2])} e aceita te apoiar. Em troca, quer ${esc(r.pd)}.</p>`;
    items.push({ icon: '🤝', t: 'Aceitar', s: 'Ganha os votos e a dívida', fn: () => { mexe(G, { i: -4 }); segundo(G, 5, r.pd); cp.up = 1; B.save(); UI().refresh(); } });
    items.push({ icon: '☕', t: 'Oferecer só um café', s: 'Pode dar muito certo ou esfriar', fn: () => { segundo(G, chance(0.5) ? 6 : -4); cp.up = 1; B.save(); UI().refresh(); } });
    items.push({ icon: '🙅', t: 'Agradecer e recusar', s: 'A imprensa gosta. Os votos, não sei', fn: () => { mexe(G, { i: 5 }); segundo(G, rand(-2, 3)); cp.up = 1; B.save(); UI().refresh(); } });
  } else {
    const t = r.won ? (r.m < 5 ? fp0(r, 'vw', ['Foi por pouco. Já conta como inteiro.', 'Ganhou no sufoco. O comitê vai precisar de um cardiologista.', 'Por um triz. O triz pediu para ser citado no discurso.']) : fp0(r, 'vf', ['Vitória com folga. A folga é a última que você vai ver por um tempo.', 'Vitória clara. Uma prima sua avisou que sabia.', 'Ganhou bem. O bufê, que você cancelou por superstição, foi chamado de volta.']))
      : (r.m > -5 ? fp0(r, 'dl', ['Foi quase. Quase não toma posse.', 'Perdeu por um fio. O fio foi reeleito.', 'Faltou uma rua. A sua equipe sabe qual.']) : fp0(r, 'df', ['Não deu. O jingle, em compensação, ficou.', 'Perdeu com sobra. Sobrou santinho, sobrou banner, sobrou coxinha.', 'Não foi desta vez. O povo falou, e falou outro nome.']));
    sub = `<h3 class="pl-rs ${r.won ? 'up' : 'dn'}">${esc(r.won ? `${reelT(G, cp)} ${cargoL(cp.o)}!` : 'Você perdeu')}</h3><p class="pl-adv">${esc(t)}</p>`;
    const su = st(G).sup; if (!r.won && su && su.y === cp.y && su.o === cp.o) sub += `<p class="pl-adv">Você é ${G.me.g === 'f' ? 'a' : 'o'} ${su.n}${G.me.g === 'f' ? 'ª' : 'º'} suplente. ${su.n === 1 ? 'Se uma cadeira vagar, o telefone toca.' : 'Tem gente na sua frente, e todo mundo ali anda bem de saúde.'}</p>`;
    if (cp.op[0].r && !r.sf) sub += `<p class="pl-adv">${esc(fp0r(r, r.won ? [`${ops[0].n} ligou para dar os parabéns e desligou antes de você atender.`, `${ops[0].n} disse que o resultado "diz muito sobre a cidade". Não disse o quê.`, `${ops[0].n} mandou flores. O cartão veio em branco, assinado com força.`] : [`${ops[0].n} ganhou de você em rede local. Vai lembrar disso em todos os natais, até o fim.`, `${ops[0].n} agradeceu a você no discurso da vitória, pelo nome completo. Duas vezes.`, `${ops[0].n} mandou um convite para a posse. Na primeira fila.`]))}</p>`;
    if (cp.fb) sub += `<div class="pl-fb">${esc(cp.fb.t)}</div>`;
    if (!r.sf) {
      sub += `<h4 class="pl-q">${r.won ? 'O que dizer no palanque?' : 'E agora?'}</h4>`;
      (r.won ? VITORIA : PERDEU).forEach((v, i) => items.push({ icon: v.i, t: v.t, fn: () => { r.sf = 1; const e = Object.assign({}, v.e); if (!r.won) { delete e.p; } mexe(G, e); cp.fb = fbk(T(fp('fl' + (r.won ? 'w' : 'l') + i, v.r)), 0); cp.up = 1; { const bl = G.log[G.log.length - 1], ln = bl && bl.items.find(x => /^Você .*(foi (re)?eleit[oa] |teve [\d.]+ votos para |perdeu a eleição para )/.test(x.t || '')); if (ln && ln.t.length < 330) ln.t += ' ' + cp.fb.t; else B.log(cp.fb.t); } B.save(); UI().refresh(); } }));
    } else items.push({ icon: r.won ? '🏛️' : '🏠', t: r.won ? (cp.o === 'presidente' ? 'Subir a rampa' : exec(cp.o) ? 'Assumir a cadeira' : 'Tomar posse') : 'Recolher os cavaletes', s: r.won ? 'O gabinete espera, com infiltração' : 'Tem outra em dois anos', hot: r.won, fn: () => { delete G.pl.cp; B.save(); UI().back(); UI().render(); if (r.won && UI().confetti) UI().confetti(); } });
  }
  return { title: 'Noite da apuração', top: topo + sub, items, mount: el => {
    if (cp.up) { cp.up = 0; el.scrollTop = 0; }
    if (r.st !== 'conta') { if (!r.fx) { r.fx = 1; if (r.st === 'fala') { B.sfx(r.won ? 'good' : 'bad'); if (r.won && UI().confetti) UI().confetti(); } } return; }
    const id = ++relogio, $ = x => el.querySelector(x);
    const passo = () => {
      if (id !== relogio || !UI().sheetOpen() || camp(B.G) !== cp || r.st !== 'conta' || !el.querySelector('.pl-tv')) return;
      if (r.i >= r.f.length - 1) { fimConta(G); UI().refresh(); return; }
      r.i++; const z = r.f[r.i];
      $('[data-u]').textContent = z.p + '% das urnas'; $('[data-w]').style.width = z.p + '%';
      if (z.v != null) { const V = VAGAS[cp.o]; $('[data-v]').textContent = num(z.v); $('[data-x]').style.left = clamp(100 - (z.o / (V * 2)) * 100, 3, 97) + '%'; const oo = $('[data-o]'); oo.textContent = `${z.o}º de ${V} vagas`; oo.className = z.o <= V ? 'up' : 'dn'; }
      else z.s.forEach((v, i) => { const b = $(`[data-b="${i}"]`), p = $(`[data-p="${i}"]`); if (b) { b.style.width = Math.min(100, v * 1.45) + '%'; p.textContent = pc(v); } });
      if (z.c) { const c = $('[data-c]'); c.textContent = z.c; c.className = 'pl-cm ' + (z.b > 0 ? 'up' : z.b < 0 ? 'dn' : ''); }
      B.sfx('tap');
      setTimeout(passo, z.p >= 91 ? 1900 : 1700);
    };
    setTimeout(passo, 1300);
  } };
};
// frase que não muda quando a tela redesenha
const fp0r = (r, a) => { if (r.tr == null) r.tr = fp('rvl' + (r.won ? 1 : 0), a); return r.tr; };
const fp0 = (r, k, a) => { if (r.tx == null) r.tx = fp(k, a); return r.tx; };
const reelT = (G, cp) => { const m = st(G).m; return (m && m.y1 && m.y1 < m.y0 ? 'Reeleit' : 'Eleit') + B.o(); };

// ######################################################################
// MANDATO
// ######################################################################
const imp = (G, o, pp) => ({ o, a: st(G).m ? st(G).m.y0 : G.year, b: G.year, p: Math.round(pp) });
// tira do cargo. f: fim (acabou) | sai (renunciou) | sobe (foi para outro) | cas (cassação ou impeachment) | per (prisão, mudança de país, Marte)
const fechaMandato = (G, f) => {
  const s = st(G), p = pol(G), k = p.office || (s.m && s.m.o); if (!k) return;
  s.h.push(Object.assign(imp(G, k, p.pop), { f })); if (s.h.length > 10) s.h.shift();
  if (p.office) { p.endOff = p.office; if (f === 'fim') p.endY = G.year; p.office = null; p.termLeft = 0; if (G.career.special && [SP.office(k).n, SP.offN(SP.office(k))].includes(G.career.special)) G.career.special = null; }
  if (s.m) s.m.fim = G.year;
  if (f !== 'fim') encerra(G);
  estatua(G, k, p.pop, f);
};
// fecha as contas: promessa aberta vira promessa quebrada, obra pela metade fica pela metade, e a rua escolhe o apelido
const encerra = G => {
  const s = st(G); if (!s.m) return;
  const o = s.m.o, meus = s.pr.filter(x => x.o === o && x.y >= (s.m.y1 || s.m.y0));
  meus.forEach(x => { if (x.s === 0) { x.s = 2; x.c = G.year; } });
  s.ob.forEach(x => { if (x.s === 0) x.s = 2; });
  const ok = meus.filter(x => x.s === 1).sort((a, b) => PROM[b.k].d - PROM[a.k].d), no = meus.filter(x => x.s === 2).sort((a, b) => PROM[b.k].d - PROM[a.k].d);
  if (ok.length || no.length) {
    const ap = T(ok.length && (!no.length || PROM[ok[0].k].d >= PROM[no[0].k].d || chance(0.4)) ? PROM[ok[0].k].ap[0] : PROM[no[0].k].ap[1]);
    const jp = s.apu || (s.apu = []), novo = ap !== s.ap && !jp.includes(ap) && jp.length < 4; s.ap = ap;
    if (novo) { jp.push(ap); B.cor({ k: 'pol', p: 2, fn: () => fp('apel', [`Na padaria, já te chamam de "${ap}". Pegou.`, `Alguém gritou "${ap}!" do outro lado da rua. Você olhou. Foi um erro.`, `O seu apelido agora é ${ap}. Está até no contato do celular da sua família.`, `Um carro passou buzinando: "${ap}!" Não deu para saber se era carinho.`]) }); }
  }
  s.m = null; s.vi = null; s.gb = [];
};
// alguém acabou com o mandato por fora (prisão, emigração, Marte): acerta o estado
const acerta = G => { const s = tem(G) ? G.pl : null, p = pol(G); if (s && p && s.m && !p.office && !s.m.fim) { p.endOff = s.m.o; s.h.push(Object.assign(imp(G, s.m.o, p.pop), { f: 'per' })); encerra(G); } };

// ---------- a mesa do ano ----------
const quemCtx = (G, x) => {
  const s = st(G), d = DEC[x.id], c = { o: s.m.o, c: s.m.c, b: s.vi };
  if (d.a) { c.a = B.npc(x.a); if (!c.a || !c.a.alive) return null; } else c.a = montaGab(G)[x.j || 0];
  if (x.pt) c.pt = PART.find(z => z.s === x.pt);
  return c;
};
const tx = (t, c) => cap(T(String(val(t, B.G, c)).replace(/%V/g, c.b ? c.b.n : 'o vice').replace(/%P/g, c.pt ? c.pt.s : ''), c));
const mesa = G => {
  const s = st(G), m = mand(G); if (!m || m.qy === G.year) return;
  m.qy = G.year; m.q = [];
  const n = exec(m.o) ? 3 : 2; let L = POOL(m.o).filter(d => !s.us.includes(d.id));
  if (L.length < n + 3) { s.us = s.us.slice(-8); L = POOL(m.o).filter(d => !s.us.includes(d.id)); }
  const serve = d => { try { return !d.se || d.se(G); } catch (e) { return false; } };
  L = L.filter(serve);
  const prio = L.filter(d => d.se && ['pontef', 'espuma', 'dia2', 'cobra', 'foguetef'].includes(d.id));
  let gerais = 0;
  for (let i = 0; i < 40 && m.q.length < n && L.length; i++) {
    const d = !i && prio.length && chance(0.7) ? pick(prio) : pick(L); L = L.filter(x => x !== d);
    const ger = d.o[0] === '*'; if (ger && gerais >= 1) continue; // no máximo um assunto genérico por ano: o resto é do cargo
    const x = { id: d.id }; if (d.a) { const a = d.a(G); if (!a) continue; x.a = a.id; } else x.j = rand(0, 2);
    if (d.extra) x.pt = d.extra(G).pt.s;
    if (ger) gerais++;
    m.q.push(x); s.us.push(d.id);
  }
  if (s.us.length > 44) s.us.splice(0, s.us.length - 44);
};
const aplicaDec = (G, x, i, mult = 1) => { // devolve { t, d }
  const d = DEC[x.id], c = quemCtx(G, x), op = d.ops[i]; if (!c || !op) return null;
  let e = op[1], t = op[2]; if (op[3] != null && !chance(clamp(100 * val(op[3], G), 8, 92) / 100)) { e = op[4]; t = op[5]; }
  const dl = {}; for (const k in e) dl[k] = ['p', 'c', 'i'].includes(k) ? Math.round(e[k] * mult) : e[k];
  if (mult < 1) { delete dl.$; delete dl.h; }
  const r = mexe(G, dl);
  if (dl.$) B.money(P$(dl.$)); if (dl.m) st(G).k[dl.m] = G.year;
  if (dl.ob && !st(G).ob.some(z => z.k === dl.ob)) lanca(G, dl.ob, 1);
  if (dl.fn && mult === 1) dl.fn(G, c);
  return { t: tx(t, c), d: r, c };
};
// linha do diário com o assunto na frente
const diz = (h, t, c) => { if (B.lgt) B.lgt(t, { k: 'pol', n: h || '', ti: h && !t.toLowerCase().includes(h.toLowerCase()) ? h : '' }); B.log(t, c || ''); const G = B.G, b = G.log[G.log.length - 1], it = b && b.items[b.items.length - 1]; if (it && it.t === t && h && !t.toLowerCase().includes(h.toLowerCase())) it.h = h; };
const decideJa = (G, x) => async () => {
  const s = st(G), m = mand(G); if (!m || !m.q.includes(x)) return null;
  const d = DEC[x.id], c = quemCtx(G, x); if (!c) { m.q.splice(m.q.indexOf(x), 1); return null; }
  const i = await UI().modal({ icon: d.i, title: tx(d.t, c), text: tx(d.x, c), choices: d.ops.map(op => ({ t: tx(op[0], c), sub: [toca(op[1]) && 'Mexe com ' + toca(op[1]), op[3] != null ? 'pode dar errado' : ''].filter(Boolean).join(' · '), cls: 'soft' })) });
  if (i == null || !m.q.includes(x)) return null;
  m.q.splice(m.q.indexOf(x), 1); m.n = (m.n || 0) + 1; G.flags.politicalXP = (G.flags.politicalXP || 0) + 1;
  const r = aplicaDec(G, x, i); if (!r) return null;
  diz(tx(d.t, c), r.t, soma(r.d) > 5 ? 'good' : soma(r.d) < -5 ? 'bad' : '');
  return res(r.t, r.d, d.i, { nolog: true });
};
// o que ficou na mesa no fim do ano: o gabinete resolve, do jeito dele
const sobrou = G => {
  const m = st(G).m; if (!m || !m.q.length) return; let dito = !!m.n;
  m.q.splice(0).forEach(x => {
    const d = DEC[x.id], i = rand(0, d.ops.length - 1), c = quemCtx(G, x); if (!c) return; const a = c.a && !c.a.id ? c.a : montaGab(G)[0];
    const r = aplicaDec(G, x, i, 0.4); if (!r || dito) return; dito = true;
    const ti = tx(d.t, c), op = low1(tx(d.ops[i][0], c));
    if (/^"/.test(op)) return;
    B.cor({ k: 'pol', p: 1, fn: () => fp('gabr', [`Você não olhou a mesa, e ${a.n} resolveu o caso "${ti}" sem você: ${op}.`, `${a.n} achou que você estava de férias e decidiu o caso "${ti}": ${op}.`, `O caso "${ti}" foi resolvido no corredor por ${a.n}: ${op}. Você soube pela placa.`, `Alguém assinou por você no caso "${ti}": ${op}. A letra é de ${a.n}.`]) });
  });
};

// ---------- ano ----------
B.on('year', G => {
  const p = pol(G); if (!p) return;
  const s0 = tem(G) ? G.pl : null;
  // campanha aberta que ninguém terminou: o ano virou e a urna não esperou
  if (s0 && s0.cp) {
    const cp = s0.cp;
    if (cp.res && cp.res.ap) delete s0.cp;
    else if (G.prison || B.away() || fora(G)) { delete s0.cp; B.log(`A sua candidatura a ${cargoL(cp.o)} terminou sem você.`); }
    else {
      const y = G.year; G.year = cp.y; // a eleição foi no ano que passou
      try { if (!cp.res) { resto(G, cp); decide(G); } if (cp.res.seg) segundo(G, rand(-2, 3)); aplica(G); } catch (e) { console.error('pl campanha', e); }
      G.year = y; delete s0.cp;
    }
  }
  acerta(G);
  if (!p.office) { if (s0) depois(G); return; }
  if (G.prison || B.away()) { SP.endFor(G, ['pol']); acerta(G); return; }
  const o = SP.office(p.office), m = mand(G), s = st(G), sal = o.sal;
  B.earn(P$(sal));
  G.flags.inssYears = (G.flags.inssYears || 0) + 1; G.flags.salSum = (G.flags.salSum || 0) + Math.min(sal, 95000); G.flags.salN = (G.flags.salN || 0) + 1; // mandato conta para o INSS, até o teto
  sobrou(G); m.n = 0;
  // o ano no poder: desgaste, gabinete e vice
  const b = { p: rand(-8, 2) + (50 - p.pop) * 0.13, c: rand(-4, 4), i: rand(-4, 4) };
  montaGab(G).forEach(a => { const z = DEF[a.d] || DEF.ok; for (const k in z.b) b[k] += z.b[k] * 0.5; });
  if (s.vi && VDEF[s.vi.d]) { const z = VDEF[s.vi.d].m; for (const k in z) b[k] += z[k] * 0.6; }
  b.c += (50 - s.c) * 0.12; b.i += (50 - s.i) * 0.12;
  p.pop = clamp(Math.round(p.pop + b.p)); s.c = clamp(Math.round(s.c + b.c)); s.i = clamp(Math.round(s.i + b.i));
  // obras
  s.ob.filter(x => x.s === 0).forEach(x => { x.f--; if (x.f <= 0) entrega(G, x); });
  p.termLeft--;
  if (investiga(G)) return;
  if (exec(p.office) && ((p.pop < 15 && chance(0.35)) || (p.pop < 30 && s.c < 22 && chance(0.4)))) { B.popup(julgamento(G)); return; }
  if (p.termLeft <= 0) {
    const k = p.office, cu = s.pr.filter(x => x.o === k && x.s === 1 && x.y >= (m.y1 || m.y0)).length, ab = s.pr.filter(x => x.o === k && x.s === 0).length;
    B.log(`Seu mandato de ${cargoL(k)} terminou com ${Math.round(p.pop)}% de aprovação.${!cu && ab > 1 ? ' ' + B.freshPick('pl_nada', [`Nenhuma das ${ab === 2 ? 'duas' : ab} promessas do santinho saiu do papel.`, `As ${ab === 2 ? 'duas' : ab} promessas do santinho continuam lá, em ótimo estado de conservação.`, `Das ${ab === 2 ? 'duas' : ab} promessas do santinho, sobrou o santinho.`]) : cu + ab === 1 ? (cu ? ' A única promessa do santinho saiu do papel.' : ' A única promessa do santinho continua no santinho.') : cu + ab ? ` Do santinho, ${cu ? `${cu === 1 ? 'uma promessa saiu' : cu === 2 ? 'duas promessas saíram' : cu + ' promessas saíram'} do papel` : 'nada saiu do papel'}${ab ? ` e ${ab === 1 ? 'uma ficou' : ab === 2 ? 'duas ficaram' : ab + ' ficaram'} nele` : ''}.` : ''}`);
    fechaMandato(G, 'fim'); return;
  }
  mesa(G);
}, 78);
// fora do cargo
const depois = G => {
  const s = G.pl;
  if (s.m && s.m.fim && s.m.fim < G.year) encerra(G);
  if (G.prison || B.away()) return;
  if (investiga(G)) return;
  // obra parada às vezes é terminada por outra pessoa, com outra placa
  const x = s.ob.find(z => z.s === 2 && G.year - z.y >= 5 && !z.t);
  if (x && chance(0.12)) { x.t = 1; if (chance(0.55)) { x.s = 1; x.p = G.year; x.x = 1; B.cor({ k: 'pol', p: 2, fn: () => fp('outro', [`Terminaram ${obN(x.k)} que você começou em ${x.y}. O seu nome não está na placa. Você foi conferir duas vezes.`, `Inauguraram ${obN(x.k)}, aquela de ${x.y}. Ninguém te chamou. Você foi e ficou lá atrás, batendo palma.`]) }); } }
};

// ---------- corrupção: tem preço ----------
const OPER = ['Operação Fundo de Gaveta', 'Operação Sofá-Cama', 'Operação Pastel de Vento', 'Operação Porquinho', 'Operação Meia Furada', 'Operação Troco Errado', 'Operação Nota de Três', 'Operação Tapete Mágico'];
const investiga = G => {
  const p = pol(G), s = st(G), n = p.corrupt || 0; if (!n || G.flags.pl_cor == null) return false;
  if (G.year - G.flags.pl_cor > 8 || G.flags.pl_cor >= G.year) return false;
  const q = Math.min(0.34, 0.03 + n * 0.03) * (s.i < 35 ? 1.4 : 1) * (p.office ? 1 : 0.8) * (s.gb.some(a => a && a.d === 'honesto') ? 1.3 : 1);
  if (!chance(q)) return false;
  B.popup(operacao(G)); return true;
};
const pega = (G, fator, ex) => {
  const p = pol(G), s = st(G), n = p.corrupt || 1, tinha = p.office;
  if (tinha) fechaMandato(G, 'cas');
  const dev = Math.min(Math.max(0, G.money), Math.round(P$(s.tr || 200000) * fator.d)); if (dev) B.money(-dev);
  s.tr = 0; s.ine = G.year + 8; G.flags.pl_cor = null; p.corrupt = 0; s.k.preso = G.year;
  const op = s.opn || OPER[0];
  B.sys.crime.imprison(clamp(Math.round((2 + n * 1.3) * fator.a), 1, 12), `corrupção (${op})`);
  return { t: ex + (dev ? ` Bloquearam ${B.fmt(dev)}.` : ''), icon: '🚔', c: 'bad big' };
};
const operacao = G => {
  const s = st(G), op = fp('oper', OPER), al = s.ob.filter(x => x.q === -1 && !x.ca).sort((a, b) => b.y - a.y)[0]; if (al) al.ca = 1; s.opn = op; G.flags.pl_cor = Math.min(G.flags.pl_cor, G.year - 1);
  return { icon: '🚔', title: op, text: T(`Seis da manhã. A Polícia Federal tocou a campainha com um mandado e muita educação. Levaram o computador, três caixas de papel e a airfryer, "por precaução". Querem saber ${al ? `${doOb(al.k)} ${OB[al.k].n}` : 'de um dinheiro que não se explica'}.`), choices: [
    { t: 'Contar tudo e devolver', sub: 'Pena menor', fx: () => pega(G, { a: 0.5, d: 1.2 }, 'Você contou tudo em quatro horas. O delegado pediu para você ir mais devagar, porque a caneta falhou.') },
    { t: 'Dizer que o dinheiro é do papagaio', sub: 'Pode colar', fx: () => { if (chance(0.22)) { s.i = clamp(s.i - 15); if (pol(G).office) pol(G).pop = clamp(pol(G).pop - 18); G.flags.pl_cor = G.year; return { t: 'Faltou prova, e o papagaio não abriu o bico. Você saiu pela porta da frente. A vizinhança toda estava na calçada.', icon: '🦜', c: '' }; } return pega(G, { a: 1, d: 1 }, 'O papagaio foi intimado e recitou, na frente do delegado, a agência e a conta.'); } },
    { t: 'Sair pela garagem', sub: 'Tem sempre uma garagem', fx: () => pega(G, { a: 1.25, d: 1 }, 'O portão da garagem é automático e lento. Vocês se olharam durante onze segundos.') }
  ] };
};
const DESV = [v => `Você passou ${v} para uma empresa de fachada. A fachada é bonita. Atrás, tem um terreno.`, v => `${v} viraram "consultoria em consultoria". A nota tem três páginas de reticências.`, v => `Você escondeu ${v} dentro de um aspirador de pó. A faxineira pediu demissão, por escrito.`, v => `O contrato dos copinhos de café rendeu ${v}. São copinhos lindos.`, v => `${v} saíram do cofre público e entraram num piano. Ninguém na sua casa toca piano.`, v => `Um seminário sobre transparência custou ${v}. Ninguém viu o seminário.`, v => `${v} foram para a manutenção de um elevador. O prédio é térreo.`, v => `A gráfica cobrou ${v} por um folheto. O folheto tem uma dobra e o nome do dono, que é você.`];
SP.corrupt = async () => {
  const G = B.G, p = pol(G); if (!p || !p.office) return null;
  if (B.used('corrupt')) return { t: 'Calma. A Polícia Federal também lê o Diário Oficial.', icon: '👀' };
  if (!await UI().confirm('Desviar verba?', 'O dinheiro entra hoje. A campainha pode tocar em qualquer manhã dos próximos oito anos.', 'Desviar', 'Fechar a gaveta', '💼')) return null;
  B.limit('corrupt', 1); mand(G);
  const v = SP.office(p.office).sal * B.randf(0.6, 2.6), t = pegaDin(G, v);
  if (chance(0.08 + (p.corrupt || 0) * 0.05)) { B.popup(operacao(G)); return { t: fp('desv', DESV)(t), icon: '💼', c: 'bad', keep: true }; }
  return { t: fp('desv', DESV)(t), icon: '💼', keep: true };
};
PL.propina = v => { const G = B.G; if (!pol(G)) return; const s = st(G); s.tr = Math.round((s.tr || 0) + v / (G.cpi || 1)); G.flags.pl_cor = G.year; };

// ---------- impeachment e cassação ----------
const nomeJ = G => (pol(G).office === 'presidente' ? 'IMPEACHMENT' : 'cassação');
const cai = (G, t) => {
  const p = pol(G), pres = p.office === 'presidente', k = p.office;
  fechaMandato(G, 'cas'); st(G).ine = G.year + 8;
  if (pres) { B.setFlag('impeached'); B.memory('Sofreu impeachment', '📉'); } else B.memory(`Perdeu o mandato de ${cargoL(k)} por votação`, '📉');
  B.stat('hap', -15);
  return { t, icon: '📉', c: 'bad big' };
};
const julgamento = G => {
  const pres = pol(G).office === 'presidente', imp = pol(G).office !== 'prefeito', s = st(G), v = s.vi; // governador também sofre impeachment
  const [qt, cx] = pres ? ['quarenta', 'trinta e uma'] : pol(G).office === 'governador' ? ['dezoito', 'treze'] : ['nove', 'seis']; // cabe no tamanho da casa
  const quer = v && VDEF[v.d] && VDEF[v.d].pt > 1;
  return { icon: '⚖️', title: imp ? 'Pedido de impeachment' : 'Pedido de cassação', text: T(`O plenário perdeu a paciência e a votação é hoje, às 20h. ${v ? `${v.n}, ${v.g === 'f' ? 'a sua vice' : 'o seu vice'}, ${quer ? 'já mediu a sua cadeira' : 'mandou mensagem de apoio com um erro de digitação que muda tudo'}.` : ''} Faltam ${qt} votos indecisos.`),
    valid: () => { const p = pol(G); return !!(p && p.office); }, choices: [
      { t: `Ligar para os ${qt}, um por um`, sub: 'Depende do 🏛️', fx: () => { if (chance(clamp(18 + s.c * 1.1, 10, 80) / 100)) { s.c = clamp(s.c + 14); return { t: `Você ligou para os ${qt}. Lembrou do nome de todos os cachorros. Ficou no cargo por dois votos, e agora deve ${qt} favores.`, icon: '📞', c: 'good' }; } return cai(G, `O telefone caiu na caixa postal ${cx} vezes. A votação foi rápida. ${imp ? 'Você sofreu impeachment.' : 'O seu mandato foi cassado.'}`); } },
      { t: 'Falar direto com o povo', sub: 'Depende do 👥', fx: () => { const p = pol(G); if (chance(clamp(12 + p.pop + (B.trait('carismatico') ? 18 : 0) + (G.fame || 0) / 4, 10, 75) / 100)) { p.pop = clamp(p.pop + 16); return { t: 'Você falou onze minutos, sem papel. Às 19h50, a praça estava cheia, e o plenário olhou pela janela. O pedido caiu.', icon: '🎤', c: 'good' }; } return cai(G, `Você falou direto com o povo. O povo estava vendo outro canal. ${imp ? 'O impeachment passou' : 'A cassação passou'} às 21h12.`); } },
      { t: 'Renunciar às 19h55', sub: 'Evita a votação. A Ficha Limpa, não', fx: () => { const k = pol(G).office; fechaMandato(G, 'sai'); st(G).ine = G.year + 8; B.memory(`Renunciou ao mandato de ${cargoL(k)}`, '🏳️'); B.stat('hap', -8); return { t: 'Você renunciou às 19h55, com uma carta de três linhas e uma vírgula fora do lugar. Às 20h, o plenário não sabia o que fazer com o painel.', icon: '🏳️', c: 'bad' }; } }
    ] };
};

// ######################################################################
// AÇÕES DO GABINETE
// ######################################################################
const TARDE = {
  p: { t: 'Andar na feira, sem comitiva', ok: ['Você foi à feira sem comitiva e voltou com três sacolas, uma denúncia e um pé de manjericão.', 'Você ajudou a empurrar um carro. O motorista só te reconheceu quando pegou no tranco.', 'Você jogou dominó na praça e perdeu para um senhor que não sabia quem você era. Ele ainda não sabe.', 'Você ouviu reclamação por duas horas, sentad<o|a> num caixote. Resolveu uma. A do caixote.'], no: ['Choveu, a feira acabou cedo e você ficou com um guarda-chuva que não era seu.', 'Você entrou na fila do pastel e abriram uma fila só para você. Vaiaram a segunda fila.', 'Você apertou a mão de um manequim na porta da loja. Já tinha gente filmando.', 'Você perguntou o preço do tomate e fez cara de susto. O feirante perguntou onde você estava nos últimos anos.'], b: 0.78 },
  c: { t: 'Café com o plenário', ok: ['Você serviu café para doze pessoas de seis partidos. Só falaram de joelho, e saíram aliados.', 'Você decorou o nome dos netos de todo mundo. O orçamento passou.', 'Você perdeu de propósito no baralho. O líder da oposição ficou tão feliz que votou a favor de tudo na quinta.', 'O café atrasou, faltou açúcar e o acordo saiu no elevador.'], no: ['Você elogiou o projeto de um na frente do outro. O café esfriou em cinco segundos.', 'Serviram o descafeinado. Consideraram uma provocação.', 'Você trocou o nome de dois colegas que não se falam há onze anos. Agora não falam com você.', 'Vieram quarenta para doze cadeiras. A disputa pelas cadeiras criou dois blocos novos.'], b: 0.75 },
  i: { t: 'Entrevista coletiva', ok: ['Você respondeu todas as perguntas, inclusive a do microfone que estava desligado.', 'Perguntaram sobre o orçamento e você explicou com laranjas. Venderam-se muitas laranjas.', 'Você disse "não sei, vou descobrir e volto". E voltou. Três jornalistas precisaram se sentar.', 'Você errou um número, corrigiu na hora e pediu desculpa. A manchete foi o pedido de desculpa.'], no: ['Você disse "sem comentários" e depois comentou por vinte minutos.', 'Perguntaram do cachorro do gabinete. Você se enrolou. Não há cachorro no gabinete.', 'Você levou um gráfico. O gráfico estava de cabeça para baixo, e ficou melhor assim.', 'Você chamou a coletiva para as sete. Vieram dois repórteres e um rapaz que procurava o banheiro.'], b: 0.72 }
};
const DORMIR = ['Você dormiu quatro horas no sofá do gabinete. O país, a cidade e a sala continuaram iguais.', 'Você dormiu com um relatório no rosto. Quem passou achou que era leitura intensa.', 'Você acordou às seis com a marca do botão da almofada na testa e uma ideia boa. A ideia foi embora no café.', 'Você tirou a tarde para dormir. Nenhum problema novo apareceu. Isso está sendo estudado.', 'Você roncou. Do outro lado da parede, uma reunião inteira esperou você concordar.', 'Você sonhou que estava despachando. Acordou cansad<o|a> e com tudo por assinar.', 'Você cochilou na cadeira e girou devagar até a janela. O jardineiro acenou.'];
const tarde = async G => {
  const ks = ['p', 'c', 'i'];
  if (B.used('pl_tarde')) return { t: 'Você só tem uma tarde livre por ano. Já foi, e foi uma quarta.', icon: '🌤️' };
  const j = await UI().modal({ icon: '🌤️', title: 'Uma tarde livre', text: 'A agenda abriu um buraco de quatro horas. Com quem?', choices: ks.map(k => ({ t: `${FOR[k].i} ${TARDE[k].t}`, sub: `${FOR[k].n} ${FOR[k].w[nivel(forca(G, k))]}`, cls: 'soft' })).concat([{ t: 'Dormir', sub: 'Também é gestão', cls: 'soft' }]) });
  if (j == null) return null; B.limit('pl_tarde', 1);
  if (j === 3) { B.stat('hap', 5); B.stat('hea', 2); return { t: T(fp('tdor', DORMIR)), icon: '😴', keep: true }; }
  const k = ks[j], x = TARDE[k], ok = chance(x.b + (B.trait('carismatico') ? 0.1 : 0));
  return res(T(fp('t' + k + (ok ? 1 : 0), ok ? x.ok : x.no)), mexe(G, { [k]: ok ? rand(6, 9) : -3 }), FOR[k].i);
};

// ---------- presidência ----------
const PRON = [
  { t: 'Três minutos', s: 'Antes da novela', ok: ['Você falou três minutos, disse uma coisa e desejou boa noite. O país achou que tinha caído o sinal.', 'Três minutos exatos. A novela começou na hora, e você ganhou o respeito de quem segura o controle.'], e: { p: 5, i: 1 } },
  { t: 'Doze minutos', s: 'Come o primeiro bloco da novela', ok: ['Foram doze minutos, com gráfico e um copo d\'água que apareceu em todas as montagens. O gráfico, ninguém lembra.', 'Você explicou tudo em doze minutos. No último, o gato do palácio atravessou a tela e ficou com a audiência.'], e: { p: 2, i: 5 } },
  { t: 'Quarenta e cinco minutos', s: 'No lugar do último capítulo', ok: ['Você falou em cima do último capítulo. O país não sabe até hoje quem era o pai do menino, e a culpa é sua.', 'Quarenta e cinco minutos, em horário nobre. No fim, você contou como terminava a novela. Contou errado.'], e: { p: -11, i: -3, c: 5 } }
];
const pron = async G => {
  if (B.used('pl_pron')) return { t: 'Um pronunciamento por ano. As emissoras pediram, por escrito.', icon: '📺' };
  const i = await UI().modal({ icon: '📺', title: 'Rede nacional', text: 'Todas as TVs do país vão mostrar você às 20h30. Quanto tempo?', choices: PRON.map(x => ({ t: x.t, sub: x.s, cls: 'soft' })).concat([{ t: 'Deixar a novela em paz' }]) });
  if (i == null || i > 2) return null; B.limit('pl_pron', 1);
  return res(fp('pron' + i, PRON[i].ok), mexe(G, PRON[i].e), '📺');
};
const PAIS = [
  ['Grão-Ducado da Poltrônia', 'onde é falta de educação levantar primeiro', ['O jantar começou às oito. Ninguém podia levantar primeiro. Vocês assinaram três acordos e viram o sol nascer.', 'Você levantou primeiro. Um violinista parou de tocar. O acordo saiu mesmo assim, em pé.']],
  ['República Insular do Sotaque', 'onde falam a sua língua, só que ao contrário', ['Você disse "bom dia" e entenderam "devolvam a ilha". Resolveu-se com um mapa e muita sobremesa.', 'O discurso foi ovacionado. Só depois te contaram que você tinha lido o cardápio.']],
  ['Principado de Guarda-Sol', 'que tem 4 km de praia e 9 ministérios', ['Vocês assinaram um acordo de cooperação em areia. Ninguém trouxe areia. Todos levaram.', 'O príncipe te recebeu de bermuda. Você estava de terno. Os dois fingiram que era o combinado.']],
  ['Federação de Garoa do Norte', 'onde não para de garoar desde a independência', ['Você elogiou o sol. Ele não aparecia havia 40 anos. Apareceu. Você virou nome de avenida.', 'A cerimônia foi ao ar livre. A sua assinatura escorreu. O tratado agora é uma aquarela, e está em museu.']],
  ['República de Alto-Falante', 'onde sussurrar é crime', ['O presidente de lá te deu bom dia, e você ouviu até a volta. Fecharam acordo sobre trigo, aos gritos.', 'Você pediu silêncio um instante. Traduziram como declaração de guerra. Durou onze minutos.']],
  ['Ilhas do Fuso', 'onde sempre é ontem', ['Vocês marcaram a reunião para ontem, e deu certo.', 'Você chegou na hora. A comitiva deles já tinha ido embora amanhã.']]
];
const MALA = [['🧀 Um queijo', 'O queijo foi recebido com honras militares.'], ['🪕 Um berimbau', 'O presidente deles tentou tocar durante o hino. O hino melhorou.'], ['🛌 Uma rede', 'A rede foi instalada na sala do trono, e o expediente de lá nunca mais foi o mesmo.']];
const viagem = async G => {
  if (B.used('pl_viag')) return { t: 'Uma viagem oficial por ano. O avião está na oficina, com ciúme.', icon: '✈️' };
  const s = st(G), us = s.via || [], L = PAIS.map((x, i) => i).filter(i => !us.includes(i)), i = pick(L.length ? L : PAIS.map((x, j) => j)), P = PAIS[i];
  const j = await UI().modal({ icon: '✈️', title: 'Viagem oficial', text: `Convite: ${P[0]}, ${P[1]}. O que levar de presente?`, choices: MALA.map(m => ({ t: m[0], cls: 'soft' })).concat([{ t: 'Ficar em casa' }]) });
  if (j == null || j > 2) return null; B.limit('pl_viag', 1); s.via = us.concat(i).slice(-5);
  const bom = chance(0.65);
  return res(`${P[0]}. ${P[2][bom ? 0 : 1]} ${MALA[j][1]}`, mexe(G, bom ? { i: 7, p: 2, c: -3 } : { i: 2, p: 4, c: -4 }), '✈️');
};
const FAIXA = [
  { t: 'Passar com um abraço', r: ['Você passou a faixa com um abraço comprido. A faixa enroscou no botão, e vocês ficaram ali, unidos pela República, por quatro minutos.'], e: { p: 5, i: 5 } },
  { t: 'Deixar um bilhete no bolso da faixa', r: ['A faixa não tem bolso. Você costurou um. O bilhete dizia onde fica a chave do banheiro e em quem não confiar. Era a mesma pessoa.'], e: { p: 4, i: 3 } },
  { t: 'Ir embora com ela, sem querer', r: ['Você só percebeu em casa, na hora do banho. Mandou de volta por motoboy. O motoboy usou no caminho, e fez muito bem.'], e: { p: 6, i: -2 } }
];
const faixa = async G => {
  const i = await UI().modal({ icon: '🎗️', title: 'Passar a faixa', text: 'A pessoa que ganhou a eleição está no pé da rampa. A banda já tocou o hino duas vezes para ganhar tempo.', choices: FAIXA.map(x => ({ t: x.t, cls: 'soft' })) });
  if (i == null) return null; st(G).k.faixa = G.year; const x = FAIXA[i];
  mexe(G, { i: x.e.i }); pol(G).pop = clamp(pol(G).pop + x.e.p); B.memory('Passou a faixa presidencial', '🎗️');
  return { t: x.r[0], icon: '🎗️', c: 'good', keep: true };
};

// ---------- gabinete ----------
PL.viewGab = () => {
  const G = B.G, p = pol(G), m = p && p.office ? mand(G) : null;
  if (!m) return { title: 'Gabinete', items: [{ empty: 'As cadeiras já são de outras pessoas. Uma ainda tem o seu casaco.' }] };
  const s = st(G), items = [{ note: 'Cada pessoa ajuda de um jeito e atrapalha de outro. Dá para trocar uma por ano.' }];
  montaGab(G).forEach((a, j) => { items.push({ icon: FUN[j][1], av: cara(a), t: `${a.n}, ${funN(a)}`, s: (DEF[a.d] || DEF.ok).t, r: (t => (t ? '+ ' + t : ''))(toca(DEF[a.d] && Object.fromEntries(Object.entries(DEF[a.d].b).filter(e => e[1] > 0)))), fn: () => UI().act(() => troca(G, j)) }); });
  if (s.vi) items.push({ h: 'Vice' }, { icon: '🪑', av: cara(s.vi), t: s.vi.n, s: vT(VDEF[s.vi.d].t, s.vi), r: VDEF[s.vi.d].pt > 1 ? '👀' : '' });
  return { title: 'Gabinete', items };
};
const troca = async (G, j) => {
  const s = st(G), a = s.gb[j]; if (B.used('pl_troca')) return { t: 'Uma troca por ano. O crachá demora a sair.', icon: '🪪' };
  const n1 = novoAss(G, j), n2 = novoAss(G, j), gente = B.npcs(['irmao', 'primo', 'melhoramigo', 'amigo', 'filho', 'tio']).filter(p => p.age >= 18 && p.age <= 75 && !p.away && !s.gb.some(x => x.id === p.id) && !(s.vi && s.vi.id === p.id) && B.sys.home.perto(G, p)).sort((x, y) => (y.bond || 0) - (x.bond || 0))[0];
  while (n2.d === n1.d || n2.d === 'casa') n2.d = pick(Object.keys(DEF));
  for (let i = 0; i < 9 && n2.n === n1.n; i++) n2.n = nomeNovo(n2.g);
  const ch = [n1, n2].map(x => ({ t: `${x.n}`, sub: DEF[x.d].t, cls: 'soft' }));
  if (gente) ch.push({ t: `${gente.first} (${B.relName(gente).toLowerCase()})`, sub: 'É de confiança. A imprensa vai adorar', cls: 'soft' });
  const i = await UI().modal({ icon: FUN[j][1], title: `Trocar ${a.n}?`, text: `${a.n}, ${funN(a)}. ${(DEF[a.d] || DEF.ok).t}`, choices: ch.concat([{ t: 'Deixar como está' }]) });
  if (i == null || i >= ch.length) return null; B.limit('pl_troca', 1);
  let d = {}; const x = i === 2 ? { n: gente.first, g: gente.g, j, d: 'casa', y: G.year, id: gente.id } : [n1, n2][i];
  if (i === 2) { d = mexe(G, { i: -6, c: 2, k: -2 }); B.bond(gente, 10); }
  s.gb[j] = x;
  const c = { a, b: x };
  return res(T(fp('troca', ['%A saiu com uma caixa de papelão e a planta do corredor. A planta era do corredor. %B já sentou.', '%A deixou o cargo e um bilhete colado no monitor: "a senha é esta". Não era. %B está tentando.', 'Você agradeceu a %A pelos serviços prestados. {Ele|Ela} perguntou quais. %B assumiu às duas.', '%B chegou com caneca própria. %A foi embora levando a cafeteira, que ninguém sabia que era dele.'.replace('dele', '{dele|dela}')]), c), d, FUN[j][1]);
};

// ######################################################################
// TELA PRINCIPAL
// ######################################################################
const FAIXAS = (G, pq) => `<div class="pl-av${pq ? ' pq' : ''}">${B.avatar(G.me)}${pol(G) && pol(G).office === 'presidente' ? '<svg class="pl-fx" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 78 L38 73 L78 100 L62 100Z" fill="#1d9a8a"/><path d="M33.5 76.4 L35.6 75 L73 100 L69 100Z" fill="#ffd84d"/></svg>' : ''}</div>`;
const barras = G => `<div class="pl-fs">${['p', 'c', 'i'].map(k => { const v = forca(G, k), n = nivel(v); return `<div class="pl-f" role="img" aria-label="${FOR[k].n}: ${v} de 100, ${FOR[k].w[n]}"><span class="pl-fi">${FOR[k].i}</span><div><b>${FOR[k].n}</b><small>${FOR[k].w[n]}</small><i><u style="width:${Math.max(3, v)}%;background:${COR5[n]}"></u></i></div></div>`; }).join('')}</div>`;
const mesaItems = G => { const m = st(G).m; return m.q.map((x, i) => { const c = quemCtx(G, x); if (!c) return null; const d = DEC[x.id]; return { icon: d.i, t: tx(d.t, c), s: i ? 'Decidir' : 'Decidir antes que o gabinete decida', go: true, hot: true, fn: () => UI().act(decideJa(G, x)) }; }).filter(Boolean); };
const rowsCamp = G => {
  const p = pol(G), out = [], cp = camp(G);
  if (cp && cp.y === G.year) return [{ icon: '📣', t: cp.res ? 'Voltar para a apuração' : 'Voltar para a campanha', s: `Candidat${B.o()} a ${cargoL(cp.o)}`, hot: true, go: true, fn: () => UI().push(PL.viewCamp) }];
  const L = SP.OFFICES.filter(o => G.year % 4 === o.cyc && o.k !== p.office), ok = L.filter(o => !porque(G, o));
  if (G.year % 4 !== 0 && G.year % 4 !== 2) { out.push({ note: `Sem eleição este ano. Municipais em ${SP.nextElection(0)}, gerais em ${SP.nextElection(2)}.` }); return out; }
  if (B.used('election')) { out.push({ note: 'As urnas deste ano já foram lacradas.' }); return out; }
  const tv = trava(G); if (tv) { out.push({ note: `${tv.icon} ${tv.t}` }); return out; }
  out.push({ h: `Eleições ${G.year % 4 === 0 ? 'municipais' : 'gerais'} de ${G.year}` });
  ok.sort((a, b) => (reel(G, b.k) ? 1 : 0) - (reel(G, a.k) ? 1 : 0)).forEach(o => { const m = baseSc(G, o) + 14 - DIF_[o.k]; out.push({ icon: reel(G, o.k) ? '🔁' : '🗳️', t: (reel(G, o.k) ? 'Tentar a reeleição para ' : 'Candidatar-se a ') + cargoL(o.k), s: chanceTxt(m), go: true, fn: () => UI().act(() => abreCamp(o)) }); });
  const no = L.filter(o => porque(G, o)); if (no.length) { const ms = [...new Set(no.map(o => porque(G, o)))]; out.push({ note: ms.length === 1 && no.length > 1 ? `${ok.length ? 'Nenhuma outra vaga' : 'Nenhuma vaga'} para você agora. ${ms[0]}.` : no.map(o => `${cargo(o.k)}: ${low1(porque(G, o))}`).join(' · ') }); }
  return out;
};
const cidRow = G => { const s = tem(G) ? G.pl : null; return s && (s.ob.length || s.es || s.hx) ? [{ icon: '🏙️', t: tituloCid(G), s: resumoCid(G), go: true, fn: () => UI().push(PL.viewCidade) }] : []; };
const PRES_NOTE = 'Atrás das grades não tem santinho, comício nem urna. A política fica para depois.';
SP.viewPol = PL.view = () => {
  const G = B.G, p = pol(G);
  if (G.prison) return { title: 'Política', items: [{ empty: PRES_NOTE }] };
  if (!p) return filia(G);
  acerta(G);
  if (!p.office) return semCargo(G, p);
  const m = mand(G), s = st(G), o = SP.office(p.office), items = []; if (m.qy !== G.year) mesa(G);
  const ano = anoMand(G, m), tot = o.term || 4, y = Math.min(tot, tot - p.termLeft + 1);
  const top = `<div class="pl-card">${FAIXAS(G)}<div class="pl-ct"><b>${esc(cargo(o.k))}${ESF[o.k] === 'mun' ? ` ${esc(deC(m.c))}` : ''}</b><small>${y}º ano de ${tot} · ${esc(partOf(p).s)}${s.ap ? ` · "${esc(s.ap)}"` : ''}</small></div></div>${barras(G)}`;
  const q = mesaItems(G);
  items.push({ h: q.length ? 'Na sua mesa' : 'Mesa limpa' });
  if (q.length) items.push(...q); else items.push({ note: ano === 0 || m.y0 === G.year && !m.n ? 'Você acabou de tomar posse.' : 'Tudo decidido este ano. O carimbo está descansando.' });
  items.push({ h: 'Fazer' });
  const pr = s.pr.filter(x => x.s === 0), cheio = emObra(G).length >= obLim(o.k) || !!B.used('pl_obra');
  pr.forEach(x => { const P = PROM[x.k], ob = P.ob && s.ob.find(z => z.k === P.ob && z.s === 0); items.push({ icon: '📌', t: cap(P.t), s: P.ob ? (ob ? `Prometido em ${x.y} · ${ob.f === 1 ? 'fica pronto no ano que vem' : `faltam ${B.anos(ob.f)} de obra`}` : `Prometido em ${x.y} · ${cheio ? 'na fila: tem obra na frente' : 'falta começar a obra'}`) : `Prometido em ${x.y} · empurrar o papel`, meter: { v: P.ob ? (ob ? clamp(100 - ob.f / (OB[P.ob].f + 0.5) * 100, 12, 90) : 3) : Math.max(3, x.p || 0) }, dis: !!(P.ob && !ob && cheio), fn: P.ob && !ob && cheio ? null : () => UI().act(() => (P.ob ? (ob ? { t: 'A obra está andando. O engenheiro pediu para você parar de ir lá de capacete.', icon: '👷', nolog: true, keep: true } : fazObra(G)) : tira(G))) }); });
  const em = emObra(G);
  if (podeOb(G).length && em.length < obLim(o.k) && !B.used('pl_obra')) items.push({ icon: '🏗️', t: 'Começar uma obra', s: em.length ? `Em andamento: ${em.map(x => OB[x.k].n).join(', ')}` : 'Uma por ano', fn: () => UI().act(() => fazObra(G)) });
  if (em.length) items.push({ icon: '✂️', t: 'Inaugurar antes de acabar', s: cap(em.map(x => OB[x.k].n).join(', ')), dis: !!B.used('obra'), fn: B.used('obra') ? null : () => UI().act(() => inaugura(G)) });
  if (o.k === 'presidente') items.push({ icon: '📺', t: 'Pronunciamento', s: 'Em todas as TVs, na hora da novela', dis: !!B.used('pl_pron'), fn: B.used('pl_pron') ? null : () => UI().act(() => pron(G)) }, { icon: '✈️', t: 'Viagem oficial', s: 'Levar presente é obrigatório', dis: !!B.used('pl_viag'), fn: B.used('pl_viag') ? null : () => UI().act(() => viagem(G)) });
  items.push({ icon: '🌤️', t: 'Uma tarde livre', s: B.used('pl_tarde') ? 'Só no ano que vem' : 'Agradar alguém ou dormir', dis: !!B.used('pl_tarde'), fn: B.used('pl_tarde') ? null : () => UI().act(() => tarde(G)) });
  items.push({ h: 'Gabinete' });
  items.push({ icon: '🗂️', t: 'Quem trabalha com você', s: montaGab(G).map(a => a.n).join(', ') + (s.vi ? ` e ${s.vi.n} (vice)` : ''), go: true, fn: () => UI().push(PL.viewGab) });
  items.push(...cidRow(G));
  const rc = rowsCamp(G).filter(x => !x.note); if (rc.length > 1 || (camp(G) && rc.length)) items.push(...rc);
  items.push({ icon: '💼', t: 'Desviar verba', s: 'Crime. Paga bem e tem campainha', dis: !!B.used('corrupt'), fn: B.used('corrupt') ? null : () => UI().act(SP.corrupt) });
  items.push({ icon: '🏳️', t: 'Renunciar ao cargo', s: `${B.fmt(P$(o.sal))} por ano vão embora junto`, fn: () => UI().act(async () => { if (!await UI().confirm('Renunciar?', 'Abrir mão do mandato? O que está no santinho fica no santinho.', 'Renunciar', 'Cancelar', '🏳️')) return null; const k = p.office; fechaMandato(G, 'sai'); return { t: fp('ren', [`Você renunciou ao mandato de ${cargoL(k)} numa coletiva emocionada. O microfone também falhou de emoção.`, `Você renunciou ao mandato de ${cargoL(k)} por carta. Pediram para assinar de novo, porque a caneta era de brinde.`, `Você entregou o cargo de ${cargoL(k)}, a chave e o crachá. O crachá abria mais portas.`]), icon: '🏳️' }; }) });
  return { title: cargo(o.k), top, items };
};
const filia = G => ({ title: 'Política', items: [{ note: 'Todo mundo começa num partido. Escolha o seu: cada um dá um empurrãozinho diferente.' }, ...PART.map(x => ({ icon: x.i, t: x.s + ' · ' + x.n, s: `${x.d} (${cap(x.bt)})`, fn: () => UI().act(() => {
  if (SP.mlAtivo(G)) return { t: 'Militar da ativa não pode se filiar a partido. Peça baixa antes.', icon: '🪖' };
  if (fora(G)) return { t: 'Morando fora, a ficha de filiação volta pelo correio. Fica para quando você voltar.', icon: '🧳' };
  G.career.pol = { party: strPart(x), office: null, termLeft: 0, pop: 50, terms: 0, corrupt: 0 }; const s = st(G); s.c = clamp(50 + (x.b.c || 0)); s.i = clamp(50 + (x.b.i || 0));
  return { t: fp('fili', [`Você se filiou ${art(x, 'ao', 'à')} ${x.n}. Ganhou uma ficha, um broche e uma cadeira de plástico com o seu nome.`, `Você se filiou ${art(x, 'ao', 'à')} ${x.n}. A reunião de boas-vindas tinha quatro pessoas e um bolo para cinquenta.`, `Você se filiou ${art(x, 'ao', 'à')} ${x.n}. Já te puseram em nove grupos de mensagem.`]), icon: x.i, c: 'good' };
}) }))] });
const APOIO = [
  (n, w) => (w ? `Você subiu no palanque de ${n}. Ganhou. No discurso da vitória, você foi citad<o|a> entre o som e a iluminação.` : `Você apoiou ${n} publicamente. Perdeu, e culpou o seu abraço.`),
  (n, w) => (w ? `${n} usou a sua foto no santinho e venceu. Agora atende o seu telefonema no terceiro toque.` : `${n} usou a sua foto no santinho, maior que a própria. Foi o problema.`),
  (n, w) => (w ? `Você gravou um vídeo para ${n}. Deu certo, apesar da sua camisa.` : `Você gravou um vídeo para ${n}. O vídeo teve mais votos que a candidatura.`)
];
const semCargo = (G, p) => {
  const s = st(G), items = [], x = partOf(p), ex = s.h.length || p.terms > 0, ult = s.h[s.h.length - 1];
  const kM = s.h.reduce((k, h) => (k ? maior(k, h.o) : h.o), null);
  const top = `<div class="pl-card">${FAIXAS(G)}<div class="pl-ct"><b>${ex ? `Ex-${esc(kM ? cargoL(kM) : B.g('político', 'política'))}` : `Filiad${B.o()} ${art(x, 'ao', 'à')} ${esc(x.s)}`}</b><small>${x.i} ${esc(x.n)}${s.ap ? ` · "${esc(s.ap)}"` : ''}</small></div></div>`;
  if (ult && ult.o === 'presidente' && ult.f === 'fim' && ult.b === G.year && s.k.faixa !== G.year && (SP.termLimited(p, SP.office('presidente'), G) || (B.used('election') && !camp(G)))) items.push({ icon: '🎗️', t: 'Passar a faixa', s: 'Estão te esperando na rampa', hot: true, go: true, fn: () => UI().act(() => faixa(G)) });
  items.push(...rowsCamp(G));
  items.push({ h: 'Enquanto isso' });
  if (!ex || p.terms < 1) items.push({ icon: '📣', t: 'Militar pelo partido', s: 'Ganha experiência política', dis: !!B.used('militar'), fn: B.used('militar') ? null : () => UI().act(() => { if (!B.limit('militar', 1)) return null; G.flags.politicalXP = (G.flags.politicalXP || 0) + rand(4, 9); p.pop = clamp(p.pop + 2); return { t: (z => (B.lgt ? B.lgt(z, { k: 'cam' }) : z))(T(fp('mili', ['Você distribuiu santinho no semáforo. Um motorista leu inteiro e o sinal abriu.', 'Você passou o sábado dobrando panfleto. Dobrou 3.000 e guardou um, que saiu perfeito.', 'Você segurou bandeira por seis horas. O vento era do outro partido.', 'Você cuidou do som do comício e, sem querer, transmitiu a conversa do camarim. Foi a parte mais aplaudida.', 'Você montou o palanque, desmontou o palanque e descobriu que sobraram dois parafusos.', 'Você colou cartaz a noite toda. De manhã, tinha um anúncio de gás por cima.', 'Você foi à reunião do diretório. Discutiram duas horas sobre a cor da pasta.', 'Você puxou o coro no comício. O coro foi para outro lado e você acompanhou.', 'Você ligou para sessenta filiados. Quarenta perguntaram quando saía o churrasco.', 'Você segurou o guarda-chuva da candidata. Ficou só você molhando, o que ela elogiou.', 'Você digitou a ata da convenção. Trocou um nome sem querer e a pessoa virou tesoureira.', 'Você ficou na porta da feira entregando santinho. Uma senhora embrulhou o peixe em dezoito deles.', 'Você passou a tarde convencendo um eleitor. No fim, ele contou que votava em outra cidade.', 'Você pintou uma faixa de doze metros e, no décimo primeiro, faltou parede para o último nome.', 'Você dirigiu o carro de som. O volume só tinha dois jeitos: desligado e casamento.', 'Você organizou a carreata. Eram nove carros, uma moto e um caminhão de mudança que entrou sem saber.', 'Você sorriu em quarenta e duas fotos ao lado de quem ia sorrir na urna.', 'Você montou a barraquinha do partido na praça. Vieram pedir informação sobre o ônibus, e você deu.', 'Você fez a lista dos apoios. Metade era a mesma pessoa, com e sem o sobrenome.']))), icon: '📣', keep: true }; }) });
  else {
    items.push({ icon: '🎤', t: 'Dar uma palestra', s: 'Uma por ano. Tem coffee break', dis: !!B.used('pl_pal'), fn: B.used('pl_pal') ? null : () => UI().act(() => { B.limit('pl_pal', 1); const v = SP.starEarn(P$((3000 + RANK.indexOf(kM || 'vereador') * 3200) * B.randf(0.7, 1.4) * (s.k.preso ? 0.5 : 1))); B.earn(v); return { t: T(s.k.preso && chance(0.5) ? fp('palep', ['A palestra era sobre ética. Você descobriu isso no palco, pelo banner.', 'Apresentaram você como "um caso". Ninguém completou a frase.', 'Um advogado da primeira fila levantava a mão toda vez que você ia dar um exemplo.', 'Você contou como perdeu tudo. Foi a palestra mais útil do congresso, e a única sem slide.', 'O detector de metais da entrada apitou com você. Era a fivela do cinto. A plateia já tinha comentado.', 'Te pediram para falar de superação. Você falou de fila de visita, e uma cozinheira do evento concordou com tudo.', 'O contrato proibia falar do processo. Você falou de culinária por quarenta minutos, com bastante emoção.', 'No fim, pediram uma selfie com o polegar para cima. Você perguntou para que lado ia a foto.']) : fp('pales', ['Você deu a palestra "O que aprendi no poder". Durou uma hora. O resumo cabe num guardanapo, e venderam o guardanapo.', 'Você palestrou para 80 pessoas. Uma delas tomou nota de tudo e, no fim, perguntou quem era você.', 'A plateia queria saber dos bastidores. Você contou a história da tesoura que não cortava. Pediram bis.', 'Na hora das perguntas, um senhor levantou com o seu santinho, plastificado. Queria só conferir uma coisa.', 'A palestra foi às 8h de um sábado. Os únicos acordados eram você e o rapaz do coffee break.', 'O microfone falhou no segundo minuto. Você falou uma hora no grito, e disseram que foi mais sincero.', 'Você mostrou 94 slides. No último estava escrito "obrigad<o|a>", e foi o único que fotografaram.', 'Te apresentaram com o cargo errado, para mais. Você deixou para corrigir no final e esqueceu.', 'A palestra era para empresários. Mandaram o ônibus do ensino fundamental. As perguntas foram bem melhores.', 'Era um congresso de dentistas. Você falou de promessa por uma hora, e ninguém conseguiu abrir a boca.', 'Você contou a mesma história de sempre. Uma senhora da terceira fila mexeu os lábios junto, até o fim.', 'O organizador pediu uma mensagem de esperança. Você disse que o almoço já ia sair. Aplaudiram de pé.', 'O tradutor de Libras acrescentou opiniões. A parte da plateia que entendeu riu a palestra inteira.', 'Sobrou tempo e você abriu para perguntas. A única foi sobre a vaga do estacionamento.', 'Você subiu ao palco com a música errada. Era a do mágico, que vinha depois e ficou sem entrada.', 'O auditório tinha 300 lugares e 12 pessoas, todas na última fila. Você desceu e falou de lá.'])) + ` Cachê: ${B.fmt(v)}.`, icon: '🎤', keep: true }; }) });
    if (G.year % 2 === 0 && !fora(G)) items.push({ icon: '🤝', t: 'Apoiar um candidato', s: 'Emprestar o abraço', dis: !!B.used('pl_apoio') || !!B.used('election'), fn: B.used('pl_apoio') || B.used('election') ? null : () => UI().act(async () => { const a = OPS[rand(0, 6)], b = OPS[rand(7, 13)]; const i = await UI().modal({ icon: '🤝', title: 'Quem merece o seu abraço?', text: 'Os dois ligaram no mesmo dia.', choices: [a, b].map(z => ({ t: z[0], sub: z[2], cls: 'soft' })).concat([{ t: 'Não atender' }]) }); if (i == null || i > 1) return null; B.limit('pl_apoio', 1); const w = chance(clamp(30 + p.pop * 0.45, 25, 75) / 100); s.i = clamp(s.i + (w ? 2 : -2)); return { t: T(fp('apoio', APOIO)([a, b][i][0], w)), icon: '🤝', keep: true }; }) });
    if (B.sys.livro && B.sys.livro.view && G.me.age >= 50) items.push({ icon: '✒️', t: 'Escrever as memórias', s: 'Todo mundo quer saber de quem você vai falar mal', go: true, fn: () => UI().push(B.sys.livro.view) });
    if (!s.sc && !fora(G)) items.push({ icon: '🏫', t: 'Pedir uma escola com o seu nome', s: 'No balcão da prefeitura', fn: () => UI().act(() => { s.sc = { y: G.year, n: nomeErrado(G) }; return { t: T(fp('escola', ['Você pediu uma escola com o seu nome. A lei só permite nome de quem já morreu. O funcionário guardou o pedido e disse, com gentileza: "sem pressa".', 'Você pediu uma escola com o seu nome. O funcionário explicou que só depois de morrer, olhou a sua ficha e marcou "aguardando".'])), icon: '🏫', keep: true }; }) });
  }
  items.push(...cidRow(G));
  if (s.pr.length || s.el.length) items.push({ icon: '📌', t: 'O santinho, conferido', s: contaProm(s), go: true, fn: () => UI().push(PL.viewHist) });
  items.push({ icon: '🚪', t: 'Mudar de partido', s: `Hoje: ${x.s}`, cls: 'slim', fn: () => UI().act(async () => { if (B.used('pl_part')) return { t: 'Uma mudança por ano. A ficha ainda está molhada.', icon: '🚪' }; const L = PART.filter(z => z !== x); const i = await UI().modal({ icon: '🚪', title: 'Para qual?', text: x.d, choices: L.map(z => ({ t: `${z.i} ${z.s}`, sub: z.d, cls: 'soft' })).concat([{ t: 'Ficar' }]) }); if (i == null || i >= L.length) return null; B.limit('pl_part', 1); p.party = strPart(L[i]); s.i = clamp(s.i - 3); return { t: fp('muda', [`Você trocou ${art(x, 'o', 'a')} ${x.s} ${art(L[i], 'pelo', 'pela')} ${L[i].s}. O broche novo é igual, só que virado.`, `Você saiu ${art(x, 'do', 'da')} ${x.s} e entrou ${art(L[i], 'no', 'na')} ${L[i].s}. A reunião de despedida e a de boas-vindas foram na mesma sala.`, `Agora você é ${art(L[i], 'do', 'da')} ${L[i].s}. O pessoal ${art(x, 'do', 'da')} ${x.s} pediu de volta a cadeira de plástico.`]), icon: L[i].i }; }) });
  return { title: 'Política · ' + x.s, top, items };
};
const contaProm = s => { const a = s.pr.filter(x => x.s === 1).length, b = s.pr.filter(x => x.s === 2).length, c = s.pr.filter(x => x.s === 0).length; return [a ? `${a} ${a === 1 ? 'cumprida' : 'cumpridas'}` : '', b ? `${b} no papel` : '', c ? `${c} em aberto` : ''].filter(Boolean).join(' · ') || `${s.el.length} ${s.el.length === 1 ? 'eleição' : 'eleições'}`; };
const FIMT = { fim: '', sai: ' (renunciou)', sobe: ' (saiu para outro cargo)', cas: ' (perdeu o mandato)', per: ' (interrompido)' };
PL.viewHist = () => {
  const G = B.G, s = st(G), items = [];
  if (s.pr.length) items.push({ h: 'Promessas' }, ...s.pr.slice().reverse().map(x => ({ icon: x.s === 1 ? '✅' : x.s === 2 ? '🪧' : '📌', t: cap(promN(x.k)), s: x.s === 1 ? `Prometida em ${x.y}, cumprida em ${x.c}` : x.s === 2 ? `Prometida em ${x.y}. O menino do cartaz cresceu` : `Prometida em ${x.y}. Ainda dá tempo` })));
  if (s.h.length) items.push({ h: 'Mandatos' }, ...s.h.slice().reverse().map(h => ({ icon: '🏛️', t: cap(cargoL(h.o)), s: `${h.a}–${h.b}${FIMT[h.f] || ''} · saiu com ${h.p}% de aprovação` })));
  if (s.el.length) items.push({ h: 'Urnas' }, ...s.el.slice().reverse().map(e => ({ icon: e[2] ? '🎉' : '📦', t: `${e[0]} · ${cap(cargoL(e[1]))}`, s: `${e[2] ? 'Eleit' + B.o() : 'Não foi desta vez'} · ${prop(e[1]) && e[3] > 100 ? num(e[3]) + ' votos' : pc(+e[3])}` })));
  return { title: 'O santinho, conferido', items: items.length ? items : [{ empty: 'Nenhuma promessa ainda. Aproveite a sensação.' }] };
};

// ######################################################################
// CRISES (popups raros: no máximo um a cada 2 anos de mandato)
// ######################################################################
const livre = G => { const p = pol(G); if (!p || !p.office || G.prison || B.away()) return false; const s = st(G); mand(G); return !(s.lc && G.year - s.lc < 2) && anoMand(G) >= 1; };
const crise = (id, d) => { const c0 = d.cond, s0 = d.setup; return B.ev(Object.assign({ id: 'pl_' + id, min: 18, max: 95, once: false }, d, { cond: G => livre(G) && (!c0 || c0(G)), setup: G => { const c = s0 ? s0(G) : {}; if (c) st(G).lc = G.year; return c; } })); };
const rs = (t, d, i, ex) => Object.assign({ t, html: `<p class="pl-rx">${esc(t)}</p>${chips(d)}`, icon: i, c: soma(d) > 2 ? 'good' : soma(d) < -2 ? 'bad' : '' }, ex || {});
const temPisc = G => st(G).ob.some(x => x.k === 'pisc' && x.s === 1);

B.evCap(crise('enchente', { p: 0.2, icon: '🌧️', dx: 'A enchente na avenida', title: 'A Avenida Central', cond: G => ['prefeito', 'governador'].includes(pol(G).office) && !temPisc(G),
  text: G => T(fp('ench', ['Choveu em quarenta minutos o que era para o mês. A Avenida Central virou um rio, e tem gente chamando canoa pelo aplicativo.', 'A Avenida Central encheu. Um sofá passou em frente à prefeitura, com um gato em cima, muito calmo.', 'Encheu de novo. O repórter está com água na cintura, e a previsão é de mais repórter.'])),
  choices: [
    { t: 'Ir para a rua de galocha', fx: G => rs('Você passou a noite de galocha, puxando barco. Carregou três geladeiras, uma avó e o gato do sofá. O gato arranhou, mas votou.', mexe(G, { p: 10, i: 5, h: -3 }), '🥾') },
    { t: 'Sobrevoar a área', fx: G => rs('Você sobrevoou a área. A foto mostra você olhando pela janela, sequinh' + B.o() + '. Todo mundo reparou no "sequinh' + B.o() + '".', mexe(G, { p: -10, i: -7 }), '🚁') },
    { t: 'Prometer o piscinão, agora vai', fx: G => { const s = st(G), ja = s.ob.some(x => x.k === 'pisc'); if (!ja && OB.pisc.o.includes(pol(G).office)) { lanca(G, 'pisc', 1); return rs('Você assinou o piscinão ali mesmo, em cima de um capô. A obra começou na segunda. O capô era de um vereador.', mexe(G, { p: 6, c: -4, i: 3 }), '🕳️'); } return rs('Você prometeu o piscinão. A avenida inteira respondeu junto: "de novo?"', mexe(G, { p: -5, i: -3 }), '🕳️'); } }
  ] }), { cd: 4, max: 4 });

B.evCap(crise('greve', { p: 0.13, icon: '🚍', title: 'Greve', cond: G => exec(pol(G).office), setup: G => ({ q: fp('grq', [['os motoristas de ônibus', 'Levaram os ônibus para passear, vazios, em fila, na sua rua.'], ['as merendeiras', 'As crianças estão do lado delas. Levaram cartaz, tambor e pirulito.'], ['os garis', 'No terceiro dia, a cidade descobriu quanto lixo ela faz. No quarto, o cheiro contou.'], ['os carimbadores', 'Nada anda. Descobriu-se que nada andava antes também, mas agora tem faixa.'], ['os professores', 'Deram aula pública na sua calçada. Você aprendeu fração.']]) }),
  text: (G, c) => `Greve: ${c.q[0]} pararam por salário. ${c.q[1]}`,
  choices: [
    { t: 'Sentar e negociar até sair', fx: (G, c) => { if (chance(0.55 + (G.me.int - 50) / 250 + (forca(G, 'c') - 50) / 300)) return rs('A reunião durou dezenove horas, sete garrafas de café e uma dor nas costas coletiva. Saiu acordo às 4h. Abraçaram-se todos, e um dormiu em pé.', mexe(G, { p: 8, i: 6, c: -3, h: -2 }), '🤝'); return rs('Vocês negociaram dezenove horas e só concordaram sobre o horário do almoço. A greve durou mais duas semanas.', mexe(G, { p: -6, i: 2 }), '☕'); } },
    { t: 'Dar o aumento e cortar em outro lugar', fx: G => rs('Você deu o aumento e cortou a verba do coffee break do plenário. A greve acabou. A do plenário começou, em silêncio.', mexe(G, { p: 9, c: -12, i: 2 }), '💸') },
    { t: 'Esperar cansar', fx: G => rs('Você esperou. Eles também. Eles têm mais gente e trouxeram churrasqueira.', mexe(G, { p: -11, i: -4, c: 3 }), '⏳') }
  ] }), { cd: 4, max: 3 });

const ESC = [
  (a) => `${a.n} usou o carro oficial para levar a sogra à praia. Dezesseis vezes. Em fevereiro.`,
  (a) => `${a.n} comprou 400 quilos de queijo com a verba do gabinete. O queijo não foi encontrado. O cheiro, sim.`,
  (a) => `${a.n} empregou a família inteira, incluindo ${a.g === 'f' ? 'um tio que já morreu e bate ponto' : 'uma tia que já morreu e bate ponto'}.`,
  (a) => `${a.n} alugou a sua sala de reuniões para festa infantil. Aos sábados. Tinha até pacote com mágico.`,
  (a) => `${a.n} vendeu rifa de um carro oficial. O ganhador veio buscar.`,
  (a) => `${a.n} respondeu a um jornalista com um áudio que era para a namorada. O áudio cita você, em falsete.`.replace('a namorada', a.g === 'f' ? 'o namorado' : 'a namorada')
];
B.evCap(crise('assessor', { p: 0.16, icon: '🗞️', title: 'O gabinete na manchete', setup: G => { const g = montaGab(G), w = g.map((a, j) => ({ j, w: (DEF[a.d] || DEF.ok).r })), x = B.pickW(w, z => z.w + 0.02); return { j: x.j, t: fp('esca', ESC)(g[x.j]) }; },
  text: (G, c) => `Saiu na primeira página: ${c.t}`,
  choices: [
    { t: 'Demitir antes do almoço', fx: (G, c) => { const s = st(G), a = s.gb[c.j]; if (!a) return null; s.gb[c.j] = novoAss(G, c.j); if (a.id && B.npc(a.id)) B.bond(B.npc(a.id), -18); return rs(`Você demitiu ${a.n} às 11h40. No lugar entrou ${s.gb[c.j].n}. ${(DEF[s.gb[c.j].d] || DEF.ok).t}`, mexe(G, { i: 5, p: 2, c: -2 }), '📦'); } },
    { t: 'Dizer que não sabia de nada', fx: (G, c) => { const a = st(G).gb[c.j]; if (chance(0.4)) return rs('Você disse que não sabia, e era verdade. Isso piorou um pouco, mas passou.', mexe(G, { i: -4, p: -3 }), '🤷'); return rs(`Você disse que não sabia. Apareceu uma foto sua na festa, com chapeuzinho, ao lado de ${a ? a.n : 'todo mundo'}.`, mexe(G, { i: -11, p: -8 }), '🎉'); } },
    { t: 'Assumir e pagar do próprio bolso', fx: G => { const v = Math.min(Math.max(0, G.money), P$(rand(9, 26) * 1000)); B.money(-v); return rs(`Você pagou ${B.fmt(v)} do próprio bolso e pediu desculpa. O jornal procurou onde estava a pegadinha e não achou.`, mexe(G, { i: 9, p: 7, k: 4 }), '🧾'); } }
  ] }), { cd: 4, max: 4 });

const CPIN = ['CPI do Cafezinho', 'CPI das Diárias', 'CPI do Tapume', 'CPI da Caneta', 'CPI do Queijo', 'CPI da Placa'];
B.evCap(crise('cpi', { p: 0.18, icon: '🔎', title: 'CPI', cond: G => anoMand(G) >= 2 && ((pol(G).corrupt || 0) > 0 || forca(G, 'c') < 38 || forca(G, 'i') < 32), setup: () => ({ n: fp('cpin', CPIN) }),
  text: (G, c) => cap(T('%C')) + T(` abriu a ${c.n} para investigar o seu gabinete. São onze integrantes, um relator de óculos na ponta do nariz e transmissão ao vivo o dia inteiro. Já tem gente que assiste como novela.`),
  choices: [
    { t: 'Responder tudo, com papel na mão', fx: (G, c) => { const sujo = (pol(G).corrupt || 0) > 0; if (chance(clamp(0.45 + (G.me.int - 50) / 150 - (sujo ? 0.35 : 0), 0.08, 0.9))) return rs(`Você levou quatro caixas de documentos e respondeu por nove horas. A ${c.n} terminou por falta de assunto. O relator pediu cópia da planilha.`, mexe(G, { i: 10, c: 5, p: 5 }), '🗄️'); if (sujo) { G.flags.pl_cor = Math.min(G.flags.pl_cor ?? G.year, G.year - 1); pol(G).corrupt++; } return rs(`Você levou quatro caixas de documentos. O relator achou, na terceira, um que não era para estar ali.${sujo ? ' Mandou cópia para a Polícia Federal.' : ' Era a sua declaração de amor à geladeira do gabinete.'}`, mexe(G, { i: -8, p: -6 }), '📎'); } },
    { t: 'Fazer um acordo com o relator', fx: (G, c) => { st(G).k.cpi = G.year; return rs(`O relatório da ${c.n} saiu com 600 páginas, sendo 598 de agradecimento. O relator agora tem uma avenida com o nome da mãe.`, mexe(G, { c: 7, i: -11, k: -6 }), '🤝'); } },
    { t: 'Ficar em silêncio', fx: G => rs('Você usou o direito de ficar em silêncio por seis horas. Um integrante da mesa dormiu. Todo mundo viu, e ninguém falou em outra coisa.', mexe(G, { p: -5, i: -3, c: 2 }), '🤐') }
  ] }), { cd: 5, max: 3 });

B.evCap(crise('vice', { p: 0.2, icon: '🪑', cond: G => exec(pol(G).office) && !!st(G).vi && VDEF[st(G).vi.d] && VDEF[st(G).vi.d].pt > 0 && anoMand(G) >= 2, title: 'A cadeira',
  text: G => { const v = st(G).vi; return vT(fp('vicx', ['Você voltou do almoço e %B estava na sua cadeira. Tinha regulado a altura.', '%B mandou fazer cartão de visita com o seu cargo e, embaixo, em letra pequena, "em breve".', '%B jantou com meio plenário. O cardápio foi impresso com a data da posse {dele|dela}.']), v); },
  choices: [
    { t: 'Levar para jantar e conversar', fx: G => { const v = st(G).vi; if (chance(0.6)) return rs(vT('Vocês jantaram. Na sobremesa, %B confessou que só queria uma janela. Você deu a janela.', v), mexe(G, { c: 8 }), '🍮'); return rs(vT('Vocês jantaram. %B levou um gravador e a conta ficou com você.', v), mexe(G, { c: -8, i: -4 }), '🎙️'); } },
    { t: 'Mandar representar você bem longe', fx: G => rs(vT('%B foi {enviado|enviada} para a inauguração de um farol, de barco. A viagem dura três semanas. O seu café voltou a ter gosto.', st(G).vi), mexe(G, { c: -3, h: 5 }), '⛴️') },
    { t: 'Trocar a cadeira por uma pior', fx: G => rs(vT('Você trocou a sua cadeira por uma que range. %B sentou, ouviu o barulho e perdeu o interesse.', st(G).vi), mexe(G, { c: 4, p: 2 }), '🪑') }
  ] }), { cd: 5, max: 2 });

// suplente: a vaga pode cair no seu colo
B.ev({ id: 'pl_suplente', min: 18, max: 85, p: 0.3, once: false, icon: '📞', dx: 'O telefone da suplência', title: 'O telefone da suplência',
  cond: G => { const p = pol(G), s = tem(G) && G.pl.sup; return !!(p && !p.office && s && s.n === 1 && G.year > s.y && G.year - s.y <= 3) && !G.prison && !fora(G) && !B.away() && !trava(G); },
  setup: G => { const s = G.pl.sup; return { o: s.o, y: s.y, q: fp('supq', ['foi morar com a filha, num lugar sem sinal', 'ganhou na rifa um sítio e não volta', 'virou secretário de Assuntos que Ninguém Quis', 'descobriu que tem alergia ao carpete do plenário']) }; },
  text: (G, c) => `Lembra que você ficou de ${B.g('primeiro', 'primeira')} suplente em ${c.y}? O titular ${c.q}. A cadeira de ${cargoL(c.o)} é sua até ${c.y + 4}, se você quiser.`,
  choices: [
    { t: 'Assumir hoje mesmo', fx: (G, c) => { const p = pol(G), s = st(G); s.sup = null; encerra(G); p.office = c.o; p.termLeft = Math.max(1, c.y + 4 - G.year); p.terms = (p.terms || 0) + 1; p.pop = rand(44, 56); p.consec = { office: c.o, n: 1 }; G.career.special = SP.offN(SP.office(c.o)); if (G.job) B.sys.career.quit(true); s.m = { o: c.o, y0: c.y, c: G.city, n: 0, q: [], qy: 0, ap: p.pop, y1: c.y }; montaGab(G); mesa(G); B.memory(`Assumiu como ${cargoL(c.o)}, vind${B.o()} da suplência`, '🏛️'); return { t: `Você assumiu a cadeira de ${cargoL(c.o)}. Ainda estava quente. Na gaveta, havia um pente e um bilhete: "boa sorte com o carpete".`, icon: '🏛️', c: 'good big' }; } },
    { t: 'Deixar para o próximo da fila', fx: G => { G.pl.sup = null; return { t: 'Você deixou a vaga para o segundo suplente. Ele atendeu antes de o telefone tocar.', icon: '📞' }; } }
  ] });

// ######################################################################
// A CIDADE QUE VOCÊ DEIXOU (SVG)
// Cada obra é desenhada em volta de (0,0), com a base no chão, e tem um lugar fixo na paisagem.
// Estados: em obras (transparente, com tapume e guindaste), parada (mato), inaugurada sem acabar (painel escorado), feita correndo (torta)
// e superfaturada (menor do que na nota).
// ######################################################################
const jan = (x, y, w, h, nx, ny, c = '#fff6c9') => { let s = ''; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += `<rect x="${x + i * w * 1.8}" y="${y + j * h * 1.7}" width="${w}" height="${h}" fill="${c}"/>`; return s; };
const cruz = (x, y, r, c = '#1aa179') => `<path d="M${x - r / 3} ${y - r}h${r / 1.5}v${r / 1.5}h${r / 1.5}v${r / 1.5}h${-r / 1.5}v${r / 1.5}h${-r / 1.5}v${-r / 1.5}h${-r / 1.5}v${-r / 1.5}h${r / 1.5}z" fill="${c}"/>`;
const arv = (x, y, r = 7, c = '#3f9d5a') => `<path d="M${x - 1} ${y}v${-r}h2v${r}z" fill="#7a5236"/><circle cx="${x}" cy="${y - r - r * 0.6}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.3}" cy="${y - r - r}" r="${r * 0.55}" fill="#fff" opacity=".14"/>`;
const gente = (x, y, c) => `<circle cx="${x}" cy="${y - 7.4}" r="1.7" fill="#a86b45"/><path d="M${x - 1.8} ${y}v-4.2q1.8 -2.4 3.6 0v4.2z" fill="${c}"/>`;
const DES = {
  lomb: () => `<path d="M-13 1q13 -9 26 0z" fill="#ffc83d"/><path d="M-6 -2.6l3 3.6h4l-3.400 -4.4zM3.500 -3.300l3 4.300h3.600l-3.400 -3.200z" fill="#2b2230"/>`,
  banc: () => [-20, 14].map(x => `<g transform="translate(${x} 0)"><path d="M-8 -9h16v2.200h-16zM-8 -5.800h16v2h-16z" fill="#c07a43"/><path d="M-8.600 -3.400h17.200v1.900h-17.200z" fill="#a4632f"/><path d="M-7 -1.500v2.700M7 -1.500v2.700" stroke="#2b2230" stroke-width="1.300"/></g>`).join('') + gente(-22, -2.600, '#8e5cf0'),
  ponto: () => `<path d="M-12 0v-19M10 0v-19" stroke="#5b6b7a" stroke-width="1.800"/><path d="M-15 -19h29l-2 -4h-25z" fill="#2bb3a3"/><path d="M-9 -5h16v2h-16z" fill="#c07a43"/><circle cx="15.500" cy="-17" r="3.600" fill="#ffc83d"/><path d="M15.500 -13.500v13.500" stroke="#5b6b7a" stroke-width="1.300"/>${gente(-4, 0, '#ff5a4e')}${gente(2, 0, '#4d7cfe')}`,
  core: () => `<path d="M-17 0h34v-4h-34z" fill="#d9c7a8"/><path d="M-13 -4v-16M-4.500 -4v-16M4.500 -4v-16M13 -4v-16" stroke="#fff" stroke-width="2"/><path d="M-13 -8h26" stroke="#fff" stroke-width="1.200"/><path d="M-19 -19q19 -5 38 0l-14 -10q-5 -4 -10 0z" fill="#e8604f"/><path d="M0 -31v-6" stroke="#2b2230"/><path d="M0 -37l6 2l-6 2z" fill="#ffc83d"/><circle cx="0" cy="-9" r="3" fill="#ffc83d"/><path d="M0 -9l5 -4" stroke="#ffc83d" stroke-width="2"/>`,
  bibl: () => `<path d="M-19 0h38v-22h-38z" fill="#f0dfc0"/><path d="M-21 -22h42l-21 -9z" fill="#b5623f"/>${[-14, -6, 2, 10].map(x => `<path d="M${x} -2h4v-17h-4z" fill="#fffaf0"/>`).join('')}<path d="M-6 -26q3 -2 6 0q3 -2 6 0v-3.600q-3 -2 -6 0q-3 -2 -6 0z" fill="#fff" stroke="#2b2230" stroke-width=".7"/>`,
  hort: () => `<path d="M-18 0h36v-3h-36z" fill="#8a5a3a"/>${[-14, -7, 0, 7, 14].map(x => `<path d="M${x} -3q-4 -5 -1.500 -7q1.500 3 1.500 5q0 -4 3 -6q1 5 -3 8z" fill="#3f9d5a"/>`).join('')}<ellipse cx="5" cy="-4" rx="7" ry="2.600" fill="#8fce5a" transform="rotate(-12 5 -4)"/>`,
  chaf: G => `<ellipse cx="0" cy="-2" rx="19" ry="6" fill="#d7dee6"/><ellipse cx="0" cy="-3.400" rx="16" ry="4.400" fill="#5bc0eb"/><path d="M-2 -4h4v-10h-4z" fill="#c3ccd6"/><ellipse cx="0" cy="-14" rx="7" ry="2" fill="#d7dee6"/><g fill="none" stroke="#a9e2fa" stroke-width="1.700" stroke-linecap="round" stroke-dasharray="3 2"><path d="M0 -15q-3 -16 -12 11"/><path d="M0 -15q3 -16 12 11"/><path d="M0 -15v-9"/><path d="M0 -15q-1 -20 -6 11M0 -15q1 -20 6 11"/><animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.200s" repeatCount="indefinite"/></g>`,
  sema: () => [-9, 9].map((x, i) => `<g transform="translate(${x} 0)"><path d="M0 0v-13" stroke="#5b6b7a" stroke-width="1.700"/><rect x="-3.200" y="-25" width="6.400" height="13" rx="1.800" fill="#2b2230"/><circle cx="0" cy="-22.400" r="1.500" fill="${i ? '#5a4650' : '#ff5a4e'}"/><circle cx="0" cy="-18.600" r="1.500" fill="#5a5440"/><circle cx="0" cy="-14.800" r="1.500" fill="${i ? '#3fe08a' : '#40554a'}"/></g>`).join('') + `<path d="M-16 -36h13q2 0 2 2v4q0 2 -2 2h-5l-2 3l-1 -3h-5q-2 0 -2 -2v-4q0 -2 2 -2z" fill="#fff"/><path d="M4 -34h11q2 0 2 2v3q0 2 -2 2h-3l-2 3l-1 -3h-5q-2 0 -2 -2v-3q0 -2 2 -2z" fill="#fff"/><g fill="#2b2230"><circle cx="-12" cy="-32" r=".9"/><circle cx="-9.500" cy="-32" r=".9"/><circle cx="-7" cy="-32" r=".9"/><path d="M7 -31.500h6v1h-6z"/></g>`,
  parq: () => `<ellipse cx="0" cy="-2" rx="32" ry="10" fill="#8fce6b"/><ellipse cx="4" cy="-2" rx="19" ry="5.600" fill="#5bc0eb"/>${arv(-25, 0, 7)}${arv(27, -2, 6, '#57b06a')}${arv(-17, -6, 5, '#57b06a')}${[[-3, -2], [5, -4], [11, -1]].map(([x, y]) => `<path d="M${x - 3} ${y}q3 2.400 6 0q-1 -2 -3 -1.600q-2 -2.600 -3 1.600z" fill="#fff"/><circle cx="${x - 2.200}" cy="${y - 2}" r="1.100" fill="#fff"/><path d="M${x - 3.300} ${y - 2}h-1.500" stroke="#ff9f1c" stroke-width=".9"/>`).join('')}`,
  pisc: () => `<ellipse cx="0" cy="-3" rx="24" ry="7.500" fill="#aeb8c2"/><ellipse cx="0" cy="-2" rx="20" ry="5.600" fill="#7d8894"/><ellipse cx="0" cy="-.6" rx="17" ry="4" fill="#4fa9d6"/><path d="M15 -5v-11" stroke="#5b6b7a" stroke-width="1.200"/><rect x="8" y="-22" width="15" height="7" rx="1.300" fill="#ffc83d"/><path d="M10.500 -18.500q1.700 -2 3.400 0t3.400 0t3.200 0" stroke="#2b2230" fill="none"/>`,
  crec: () => `<path d="M-17 0h34v-15h-34z" fill="#ffd3a8"/><path d="M-20 -15h40l-8 -9h-24z" fill="#4d7cfe"/><rect x="-4" y="-10" width="8" height="10" rx="4" fill="#fff"/>${jan(-14, -11, 5, 5, 1, 1, '#a9e2fa')}${jan(9, -11, 5, 5, 1, 1, '#a9e2fa')}<rect x="-10" y="-31" width="6.500" height="6.500" fill="#ff5a4e"/><rect x="-3" y="-31" width="6.500" height="6.500" fill="#ffc83d"/><rect x="4" y="-31" width="6.500" height="6.500" fill="#2bb3a3"/>`,
  roda: () => { let s = `<path d="M-14 0L0 -28L14 0" stroke="#8b98a5" stroke-width="2.600" fill="none"/><g><circle cx="0" cy="-28" r="22" fill="none" stroke="#e8604f" stroke-width="2.200"/><circle cx="0" cy="-28" r="18.500" fill="none" stroke="#ffb9ae" stroke-width="1"/>`; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * 22, y = -28 + Math.sin(a) * 22; s += `<path d="M0 -28L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#ffb9ae"/><rect x="${(x - 3.200).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="6.400" height="5.400" rx="1.600" fill="${['#ffc83d', '#2bb3a3', '#4d7cfe', '#8e5cf0'][i % 4]}"/>`; } return s + `<circle cx="0" cy="-28" r="3" fill="#ffc83d"/></g>`; },
  gina: () => `<path d="M-21 0h42v-12h-42z" fill="#e6ebf0"/><path d="M-23 -12q23 -21 46 0z" fill="#ff8a3d"/><path d="M-12 -18.500q12 -7 24 0" stroke="#fff" fill="none"/><rect x="-6" y="-9" width="12" height="9" fill="#26303f"/><circle cx="-14" cy="-6" r="2.600" fill="#ff8a3d" stroke="#2b2230" stroke-width=".7"/><rect x="12" y="-8.500" width="5" height="8.500" fill="#2bb3a3"/>`,
  hosp: () => `<path d="M-17 0h34v-18h-34z" fill="#fff"/><path d="M-18.500 -18h37v-3h-37z" fill="#1aa179"/>${cruz(0, -11.500, 4)}<rect x="-4" y="-6" width="8" height="6" fill="#a9e2fa"/>${jan(-14.500, -13, 4.500, 5, 1, 1, '#a9e2fa')}${jan(10, -13, 4.500, 5, 1, 1, '#a9e2fa')}`,
  hreg: () => `<path d="M-15 0h30v-42h-30z" fill="#fbfdff"/><path d="M15 0h7v-46h-7z" fill="#cfd9e2"/>${jan(-12, -33, 4, 3, 4, 6, '#9fd3ea')}${cruz(-1, -45.500, 4)}<rect x="16.500" y="-30" width="4" height="6" fill="#ffc83d"/><path d="M18.500 -46v16" stroke="#5b6b7a" stroke-width=".7"/>`,
  viad: () => `<path d="M-34 -20h68v4.500h-68z" fill="#aeb8c2"/><path d="M-34 -21.500h68" stroke="#7d8894" stroke-width="1.200"/>${[-22, 0, 22].map(x => `<path d="M${x - 2.500} 0v-15.500h5v15.500z" fill="#98a4b0"/>`).join('')}<path d="M34 -20l3 1.500l-2 1.200l3 1.800h-4zM-34 -20l-3 1.500l2 1.200l-3 1.800h4z" fill="#98a4b0"/><g transform="translate(26 -21.500)"><rect x="-6" y="-4.500" width="12" height="3.600" rx="1" fill="#ff5a4e"/><path d="M-3.500 -4.500l1.500 -2.600h4l1.700 2.600z" fill="#ff5a4e"/><circle cx="-3" cy="-.8" r="1.300"/><circle cx="3" cy="-.8" r="1.300"/></g>`,
  farol: () => `<path d="M-6 0l2 -36h8l2 36z" fill="#fff"/><path d="M-5.500 -9h11l-.4 -8h-10.200zM-4.600 -25h9.200l-.4 -7h-8.400z" fill="#e8604f"/><rect x="-5" y="-42" width="10" height="6" fill="#ffe27a"/><path d="M-6 -42h12l-6 -5z" fill="#2b2230"/><path d="M5 -40.500l46 -9v18z" fill="#fff3b0" opacity=".45"/>`,
  univ: () => `<path d="M-18 0h36v-3h-36z" fill="#d9c7a8"/><path d="M-15 -3h30v-14h-30z" fill="#fff6e4"/><path d="M-18 -17h36l-18 -9z" fill="#8e5cf0"/>${[-12.500, -5, 2.500, 10].map(x => `<path d="M${x} -3.500h2.600v-13h-2.600z" fill="#e2cfa9"/>`).join('')}<path d="M-8 -29l8 -3.500l8 3.500l-8 3.500z" fill="#26303f"/><path d="M6 -29v5" stroke="#ffc83d"/>`,
  past: () => `<path d="M-14 0h28l-3 -8h-22z" fill="#d7dee6"/><path d="M-10 -8h20v-3h-20z" fill="#c3ccd6"/><g><path d="M-22 -12q2 -24 22 -25q20 1 22 25z" fill="#eda93b"/><path d="M-22 -12q2 -24 22 -25q20 1 22 25" fill="none" stroke="#c67f1f" stroke-width="2.600" stroke-dasharray="2.600 2"/><path d="M-12 -18q3 -9 10 -11" stroke="#ffdf95" stroke-width="2.200" fill="none" stroke-linecap="round"/><circle cx="6" cy="-20" r="1.500" fill="#d58e27"/><circle cx="11" cy="-16" r="1.200" fill="#d58e27"/><circle cx="1" cy="-16" r="1.100" fill="#d58e27"/></g>${gente(-19, 0, '#4d7cfe')}${gente(19, 0, '#ff5a4e')}`,
  fogu: G => fogTxt()
};
const fogTxt = () => `<path d="M-12 0h24v-3h-24z" fill="#98a4b0"/><path d="M9 -3v-36" stroke="#e8604f" stroke-width="2"/><path d="M9 -12h-4M9 -22h-4M9 -32h-4" stroke="#e8604f"/>${fogNave(0, -4)}`;
const fogNave = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-4.500 0v-20q0 -9 4.500 -14q4.500 5 4.500 14v20z" fill="#fff"/><path d="M-4.500 -20q0 -9 4.500 -14q4.500 5 4.500 14z" fill="#2bb3a3"/><path d="M-4.500 -8l-4 8h4zM4.500 -8l4 8h-4z" fill="#ffc83d"/><circle cx="0" cy="-15" r="2.200" fill="#5bc0eb" stroke="#2b2230" stroke-width=".6"/></g>`;
// onde fica cada obra: [x, y, escala] (as que não estão aqui têm desenho próprio na paisagem)
const LUGAR = { farol: [28, 112, 0.95], viad: [92, 112, 0.92], univ: [166, 108, 0.9], past: [222, 113, 0.98], hreg: [262, 126, 0.92], fogu: [328, 124, 0.95],
  roda: [36, 168, 0.95], gina: [86, 170, 0.9], bibl: [132, 169, 0.86], crec: [174, 170, 0.86], hosp: [214, 171, 0.9],
  parq: [40, 201, 0.95], pisc: [341, 230, 0.76], chaf: [82, 224, 0.95], core: [196, 212, 0.95], banc: [146, 229, 0.9], hort: [238, 207, 0.85], ponto: [22, 236, 0.86], sema: [232, 241, 0.86], lomb: [120, 247, 1] };
const ORDEM = ['farol', 'univ', 'viad', 'past', 'hreg', 'fogu', 'roda', 'gina', 'bibl', 'crec', 'hosp', 'parq', 'hort', 'core', 'pisc', 'chaf', 'banc', 'ponto', 'sema', 'lomb'];
const tapume = (w = 30) => { let s = ''; const n = Math.round(w / 6); for (let i = 0; i < n; i++) s += `<rect x="${(-w / 2 + i * w / n).toFixed(1)}" y="-9" width="${(w / n).toFixed(1)}" height="9" fill="${i % 2 ? '#fff' : '#ff9f1c'}"/>`; return s; };
const guind = `<path d="M13 0v-34M13 -34h-24M13 -34h8M13 -30l-6 -4M-8 -34v9" stroke="#e0a800" stroke-width="1.900" fill="none"/><rect x="17" y="-35" width="5" height="5" fill="#98a4b0"/><rect x="-11" y="-25" width="6" height="4" fill="#c07a43"/>`;
const mato = `<path d="M-15 0q-1 -7 -4 -9M-14 0q1 -6 3 -10M-6 0q-1 -5 -3 -7M6 0q1 -8 4 -11M7 0q-1 -6 -3 -8M14 0q1 -5 3 -7" stroke="#4f9a4a" stroke-width="1.600" fill="none" stroke-linecap="round"/>`;
const poe = x => {
  const L = LUGAR[x.k]; if (!L) return '';
  const e = L[2] * (x.q === -1 && x.s === 1 ? 0.7 : 1), inc = x.q === 0 && x.s === 1 ? ' rotate(-5)' : '', d = DES[x.k](x);
  const g = c => `<g transform="translate(${L[0]} ${L[1]}) scale(${e.toFixed(2)})${inc}">${c}</g>`;
  if (x.k === 'lomb' && x.s !== 1) return g(`${tapume(20)}`);
  if (x.s === 0) return g(`<g opacity=".4">${d}</g>${guind}${tapume(30)}`);
  if (x.s === 2) return g(`<g opacity=".45" filter="url(#plCz)">${d}</g>${tapume(30)}${mato}`);
  if (x.s === 3) return g(`${d}<path d="M16 0l9 -15M-16 0l-9 -15" stroke="#a4632f" stroke-width="1.800"/><path d="M20 0l3 -8l3 8z" fill="#ff8a3d"/>`);
  if (x.k === 'fogu') return `<path d="M328 121q-2 -40 -16 -64" stroke="#fff" stroke-width="5" fill="none" opacity=".65" stroke-linecap="round" stroke-dasharray="1 7"/><g transform="translate(309 50) rotate(-24) scale(.62)">${fogNave(0, 0)}<path d="M-3 1q3 12 6 0z" fill="#ff8a3d"/></g><g transform="translate(328 124) scale(.95)"><path d="M-12 0h24v-3h-24z" fill="#98a4b0"/><path d="M9 -3v-36" stroke="#e8604f" stroke-width="2"/></g>`;
  return g(d);
};
// ponte: sai da cidade, cruza o rio e chega a um pasto. Pela metade, para no meio do rio.
const ponte = x => {
  if (!x) return '';
  const arco = (a, b) => { let s = ''; for (let i = a; i < b; i += 22) s += `<path d="M${i + 2} 195v-7q9 -9 18 0v7z" fill="#7fc4e8"/>`; return s; };
  const fim = x.s === 1 ? 336 : 290;
  return `<g${x.s === 2 ? ' filter="url(#plCz)"' : ''}><path d="M240 180h${fim - 240}v15h${240 - fim}z" fill="#d8b48a"/>${arco(247, fim - 18)}<path d="M238 180h${fim - 238}" stroke="#b5835a" stroke-width="3"/><path d="M240 175.500h${fim - 240}" stroke="#fff" stroke-width="1.600" stroke-dasharray="1.500 5"/>${x.s === 1 ? '' : `<path d="M${fim} 178l5 3l-3 3l5 4l-7 7z" fill="#d8b48a"/><g transform="translate(${fim - 5} 178)"><path d="M-6 0v-7h12v7" stroke="#2b2230" fill="none"/><path d="M-8 -11h16v5h-16z" fill="#ff9f1c"/><path d="M-4 -11l-2 5M2 -11l-2 5M8 -11l-2 5" stroke="#fff" stroke-width="1.500"/></g>`}</g>`;
};
const vaca = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-7 -8h13q2 0 2 2v3h-15z" fill="#fff"/><path d="M-4 -8h4v3h-4zM3 -5h3v2h-3z" fill="#2b2230"/><path d="M-6 -3v4M-3 -3v4M3 -3v4M6 -3v4" stroke="#2b2230" stroke-width="1.300"/><path d="M-7 -8q-5 -2 -6 1l1 3q4 1 5 -1z" fill="#fff"/><path d="M-13 -5h3v2h-2.500z" fill="#ffb1b1"/><path d="M-11 -9l-1 -2M-8 -9.500l1 -1.800" stroke="#c9a26a" stroke-width="1.100"/><path d="M8 -7q3 2 2 6" stroke="#2b2230" fill="none" stroke-width=".9"/></g>`;

// ---------- estátua ----------
const NARIZ = {
  bat: ['de batata', '<ellipse cx="50" cy="52" rx="8" ry="6.500"/><circle cx="46" cy="54.500" r="1.300" class="f"/><circle cx="54" cy="54.500" r="1.300" class="f"/>'],
  tor: ['torto', '<path d="M49 43q13 6 7 13q-6 3 -11 -1q5 -1 4 -12z"/><circle cx="54.500" cy="55" r="1.200" class="f"/>'],
  pin: ['comprido demais', '<path d="M47 47q24 1 27 5q-2 4 -26 4z"/>'],
  big: ['de outra pessoa', '<path d="M46 45h8l3 10h-14z"/><path d="M50 57q-9 -4 -14 3q8 2 14 -1q6 3 14 1q-5 -7 -14 -3z" class="b"/>'],
  bol: ['de palhaço', '<circle cx="50" cy="52" r="7.500"/><ellipse cx="47.500" cy="49" rx="2" ry="1.400" class="l"/>'],
  sum: ['faltando', '<path d="M44 47l5 -2l6 4l1 6l-7 2l-5 -4z" class="f"/><path d="M46 49l3 2l-1 3M53 51l-2 2" class="r"/>']
};
const estFake = e => ({ id: e.id || 'est', first: e.f, g: e.g, av: e.av, age: clamp(e.a || 45, 24, 74), alive: true, hap: 60, bond: 60, job: 'Diretor' });
const mistura = (a, b, t) => a.map((v, i) => (v + (b[i] - v) * t));
const bronze = idade => { const t = clamp(idade / 45, 0, 1), c = mistura([0.82, 0.6, 0.32], [0.44, 0.7, 0.58], t), k = c.map(v => [v * 0.29, v * 0.5, v * 0.13]); return `${k[0].map(v => v.toFixed(3)).join(' ')} 0 ${(c[0] * 0.2).toFixed(2)} ${k[1].map(v => v.toFixed(3)).join(' ')} 0 ${(c[1] * 0.2).toFixed(2)} ${k[2].map(v => v.toFixed(3)).join(' ')} 0 ${(c[2] * 0.2).toFixed(2)} 0 0 0 1 0`; };
const corEst = idade => { const t = clamp(idade / 45, 0, 1), c = mistura([190, 138, 74], [104, 164, 138], t).map(Math.round); return { n: `rgb(${c})`, f: `rgb(${c.map(v => Math.round(v * 0.45))})`, l: `rgb(${c.map(v => Math.min(255, Math.round(v * 1.35)))})`, b: `rgb(${c.map(v => Math.round(v * 0.6))})` }; };
const busto = (e, ano, x, y, w, id) => {
  let av = ''; try { av = B.avatar(estFake(e), { plain: true }) || ''; } catch (err) { av = ''; }
  const idade = Math.max(0, ano - e.y), c = corEst(idade), n = NARIZ[e.nz] || NARIZ.bat;
  av = av.replace(/class="av[^"]*"/, '').replace('<svg ', `<svg x="0" y="0" width="100" height="100" `).replace(/<title>.*?<\/title>/, '').replace(/role="img"|aria-label="[^"]*"/g, '');
  const nariz = n[1].replace(/class="f"/g, `fill="${c.f}"`).replace(/class="l"/g, `fill="${c.l}"`).replace(/class="b"/g, `fill="${c.b}"`).replace(/class="r"/g, `stroke="${c.f}" stroke-width="1" fill="none"`);
  return `<g transform="translate(${x - w / 2} ${y - w}) scale(${w / 100})"><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${bronze(idade)}"/></filter><g filter="url(#${id})">${av}</g><g fill="${c.n}" stroke="${c.f}" stroke-width=".8" stroke-linejoin="round">${nariz}</g></g>`;
};
const pombo = (x, y, s = 1, fl = 1, c = '#9aa6b8') => `<g transform="translate(${x} ${y}) scale(${s * fl} ${s})"><path d="M-5 -2q4 -5 8 -2l5 3q-6 4 -11 2z" fill="${c}"/><circle cx="-4.500" cy="-4.500" r="2.200" fill="${c}"/><path d="M-6.500 -4.500l-2 .6l2 .7z" fill="#ffb627"/><circle cx="-5" cy="-5" r=".5" fill="#2b2230"/><path d="M-1 1v2M1 1v2" stroke="#e8705a" stroke-width=".7"/><path d="M-1 -3q4 -1 6 2" stroke="#7a8698" fill="none" stroke-width=".9"/></g>`;
const nPombos = (e, ano) => clamp(Math.floor((ano - Math.max(e.y, e.l || 0)) / 3) + 1, 0, 13);
const poleiros = [[-0.02, -0.98], [-0.42, -0.12], [0.4, -0.13], [0.16, -0.9], [-0.2, -0.88], [-0.62, 0.3], [0.6, 0.3], [-0.52, 0.62], [0.5, 0.62], [0.26, 0.3], [-0.3, 0.3], [0.86, 0.62], [-0.84, 0.62]];
const estatuaSvg = (e, ano, x, y, w, id) => { // pedestal com a base em y
  const h = w * 0.62, ps = nPombos(e, ano);
  let s = `<ellipse cx="${x}" cy="${y}" rx="${w * 0.72}" ry="${w * 0.12}" fill="#2b2230" opacity=".14"/><path d="M${x - w * 0.5} ${y}h${w}v${-h * 0.18}h${-w}z" fill="#c3b8a6"/><path d="M${x - w * 0.36} ${y - h * 0.18}h${w * 0.72}v${-h * 0.7}h${-w * 0.72}z" fill="#ded4c2"/><path d="M${x - w * 0.44} ${y - h * 0.88}h${w * 0.88}v${-h * 0.12}h${-w * 0.88}z" fill="#c3b8a6"/><rect x="${x - w * 0.22}" y="${y - h * 0.66}" width="${w * 0.44}" height="${h * 0.3}" rx="1" fill="#b98a4a"/>`;
  s += busto(e, ano, x, y - h, w, id);
  const k = w / 46;
  for (let i = 0; i < ps; i++) { const [a, b] = poleiros[i], yb = b < 0 ? y - h + b * w * 0.86 + w * 0.02 : y - h + b * h; s += pombo((x + a * w).toFixed(1), yb.toFixed(1), (0.62 * k).toFixed(2), i % 2 ? -1 : 1, i % 3 ? '#9aa6b8' : '#c6cedb'); }
  if (ps > 4) s += `<path d="M${x - w * 0.12} ${y - h - w * 0.82}q-1 5 1 8M${x + w * 0.18} ${y - h - w * 0.7}q1 4 0 7" stroke="#fff" stroke-width="${(1.6 * k).toFixed(1)}" stroke-linecap="round" fill="none" opacity=".85"/>`;
  return s;
};

// ---------- a paisagem ----------
const casa = (x, y, w, h, c, t, r) => `<path d="M${x} ${y}h${w}v${-h}h${-w}z" fill="${c}"/>${r ? `<path d="M${x - 2} ${y - h}h${w + 4}l${-w / 2 - 2} ${-r}z" fill="${t}"/>` : `<path d="M${x - 1} ${y - h}h${w + 2}v-2.500h${-w - 2}z" fill="${t}"/>`}`;
const nuvem = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".85"><ellipse cx="0" cy="0" rx="16" ry="6"/><circle cx="-5" cy="-4" r="6"/><circle cx="5" cy="-5" r="7.500"/></g>`;
// L: { ob, es:[estátuas], sc, ano, tarde, alt }
const paisagem = L => {
  const ob = L.ob.filter(x => OB[x.k]), tem1 = k => ob.find(x => x.k === k), pronto = k => ob.some(x => x.k === k && x.s === 1), n = ob.length, id = 'pl' + (++uid);
  const ceu = L.tarde ? ['#ffb58a', '#ffe3b3'] : ['#9fdcf7', '#fff4d6'];
  let s = `<svg viewBox="0 0 360 250" class="pl-svg" role="img" aria-label="${esc(L.alt)}"><defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ceu[0]}"/><stop offset="1" stop-color="${ceu[1]}"/></linearGradient><filter id="plCz"><feColorMatrix type="saturate" values=".15"/></filter></defs><rect width="360" height="250" fill="url(#${id}c)"/>`;
  s += `<circle cx="${L.tarde ? 296 : 288}" cy="${L.tarde ? 84 : 34}" r="${L.tarde ? 19 : 14}" fill="${L.tarde ? '#ff7f50' : '#ffd84d'}"/>${nuvem(64, 32, 1)}${nuvem(190, 24, 0.8)}${nuvem(132, 58, 0.55)}`;
  s += `<path d="M0 118q40 -34 88 -14q40 -30 92 -6q44 -22 88 6q46 -26 92 2v80h-360z" fill="${L.tarde ? '#a9b98a' : '#a8d8b0'}"/><path d="M0 132q50 -26 110 -12q60 -20 120 2q60 -16 130 2v76h-360z" fill="${L.tarde ? '#8fae72' : '#86c98f'}"/>`;
  // rio e pasto
  s += `<path d="M260 147q42 -13 100 -9v112h-124q-6 -42 10 -78q6 -15 14 -25z" fill="#7cc77a"/><path d="M297 125q5 11 -11 20q-24 15 -22 43q4 30 -2 62h58q2 -30 6 -50q7 -33 -19 -50q-10 -8 -5 -25z" fill="#5bb8e6"/><path d="M288 158q8 -3 16 0M282 206q10 -4 20 0M284 232q9 -3 18 0" stroke="#fff" stroke-width="1.300" opacity=".6" fill="none"/>`;
  s += `<path d="M334 178h26M336 170v16M346 170v16M356 170v16" stroke="#a4632f" stroke-width="1.500"/>${vaca(345, 202)}`;
  // trem na encosta
  const tr = tem1('trem');
  if (tr) { const ate = tr.s === 1 ? 360 : 206; s += `<path d="M0 141h${ate}" stroke="#7a5236" stroke-width="3.400" stroke-dasharray="1.600 3"/><path d="M0 139.500h${ate}" stroke="#5b6b7a" stroke-width="1.200"/>`; s += tr.s === 1 ? `<g transform="translate(286 139)"><g><path d="M-26 0h18v-8h-18zM-7 0h18v-8h-18z" fill="#e8604f"/><path d="M12 0h14q2 0 1 -3q-2 -5 -8 -5h-7z" fill="#2bb3a3"/>${jan(-24, -6.500, 3, 3, 3, 1)}${jan(-5, -6.500, 3, 3, 3, 1)}<path d="M-26 .8h52" stroke="#2b2230"/></g></g>` : `<g transform="translate(206 141)">${tapume(16)}</g>`; }
  ORDEM.slice(0, 6).forEach(k => { const x = tem1(k); if (x) s += poe(x); });
  // cidade
  s += `<path d="M0 168q120 -10 250 2q-14 38 -10 80h-240z" fill="#d9e8b4"/>`;
  const C = [[4, 20, 17, '#ffd3a8', '#c9674d', 8, 'roda'], [28, 16, 26, '#cfe3f5', '#7d9ab5', 0, 'roda'], [50, 20, 15, '#fbe9a6', '#b5623f', 8, 'roda'], [74, 15, 30, '#f3d5dc', '#b87f8f', 0, 'gina'], [92, 20, 16, '#d6ecc8', '#7a9a5c', 8, 'gina'], [116, 24, 22, '#fff1d6', '#c9674d', 0, 0], [148, 18, 16, '#cfe3f5', '#5d7fa3', 8, 'crec'], [170, 14, 28, '#e4d6f2', '#8e78ad', 0, 'crec'], [188, 20, 15, '#ffd3a8', '#c9674d', 8, 'hosp'], [212, 17, 22, '#fbe9a6', '#b5835a', 0, 'hosp'], [232, 14, 13, '#f3d5dc', '#b5623f', 7, 0]];
  const cresc = Math.min(8, n);
  C.forEach(([x, w, h, c, t, r, k], i) => { if (k && tem1(k)) return; const hh = h + (r ? 0 : cresc * 1.2); s += casa(x, 166 + (i % 3), w, hh, c, t, r) + (r ? `<rect x="${x + w / 2 - 2}" y="${160 + (i % 3)}" width="4" height="6" fill="#7a5236"/>` : jan(x + 2.500, 166 + (i % 3) - hh + 4, 2.600, 3, Math.floor((w - 3) / 4.700), Math.floor((hh - 6) / 5.200))); });
  // prefeitura, com o relógio 40 minutos atrasado
  if (!tem1('bibl')) s += `<path d="M112 168h34v-17h-34z" fill="#fff6e4"/><path d="M110 151h38l-19 -8z" fill="#c9674d"/><path d="M124 145h10v-12h-10z" fill="#fff6e4"/><path d="M122.500 133h13l-6.500 -6z" fill="#c9674d"/><circle cx="129" cy="139" r="3.300" fill="#fff" stroke="#2b2230" stroke-width=".8"/><path d="M129 139v-2.200M129 139l1.800 1" stroke="#2b2230" stroke-width=".8"/>${jan(115, 156, 3, 5, 5, 1, '#a9d5e8')}<path d="M126 168v-7h6v7z" fill="#7a5236"/>`;
  ORDEM.slice(6, 11).forEach(k => { const x = tem1(k); if (x) s += poe(x); });
  if (L.sc) s += `<g transform="translate(62 189)"><path d="M-20 0h40v-14h-40z" fill="#fff1d6"/><path d="M-22 -14h44v-3h-44z" fill="#4d7cfe"/><rect x="-18" y="-12" width="36" height="5" fill="#fff" stroke="#4d7cfe" stroke-width=".5"/><text x="0" y="-8.200" font-size="4" text-anchor="middle" font-weight="700" fill="#26303f">${esc(L.sc.toUpperCase().slice(0, 16))}</text><rect x="-3" y="-6" width="6" height="6" fill="#7a5236"/></g>`;
  // praça
  s += `<ellipse cx="142" cy="222" rx="92" ry="19" fill="#efe3c8"/><ellipse cx="142" cy="222" rx="92" ry="19" fill="none" stroke="#dccaa2" stroke-width="1.500" stroke-dasharray="5 3"/><path d="M0 241h242l2 9h-244z" fill="#6c7784"/><path d="M4 246h236" stroke="#fff" stroke-width="1.200" stroke-dasharray="7 6"/>`;
  const ci = tem1('cicl'); if (ci) s += `<path d="M0 238.500h${ci.s === 1 ? 241 : 96}" stroke="${ci.s === 2 ? '#c9a59a' : '#e8604f'}" stroke-width="4"/>${ci.s === 1 ? `<g transform="translate(176 238)"><rect x="-5" y="-11" width="10" height="11" fill="#2bb3a3"/><path d="M-7 -11h14v-2.500h-14z" fill="#fff"/></g><g transform="translate(58 238)" stroke="#2b2230" stroke-width=".9" fill="none"><circle cx="-3.500" cy="-2" r="2.200"/><circle cx="3.500" cy="-2" r="2.200"/><path d="M-3.500 -2l2.500 -3.500h3l1.500 3.500M-1 -5.500l1.500 3.500"/><circle cx="0" cy="-10" r="1.600" fill="#a86b45" stroke="none"/><path d="M0 -8.500v3.200" stroke="#4d7cfe" stroke-width="2"/></g>` : `<g transform="translate(100 240)">${tapume(12)}</g>`}`;
  if (!tem1('parq')) s += arv(14, 208, 8) + arv(34, 200, 6, '#57b06a');
  s += ponte(tem1('ponte'));
  ORDEM.slice(11).filter(k => !['banc', 'chaf', 'ponto', 'sema', 'lomb'].includes(k)).forEach(k => { const x = tem1(k); if (x) s += poe(x); });
  if (!L.es.length) s += `<path d="M134 224h16v-5h-16z" fill="#c3b8a6"/>${pombo(141, 216, 0.6)}${gente(158, 226, '#8e5cf0')}`;
  else L.es.slice(0, 2).forEach((e, i) => { s += i ? estatuaSvg(e, L.ano, 226, 226, 25, id + 'b') : estatuaSvg(e, L.ano, 142, 226, 46, id + 'a'); });
  ['chaf', 'banc', 'ponto', 'sema', 'lomb'].forEach(k => { const x = tem1(k); if (x) s += poe(x); });
  if (pronto('ponte') || pronto('parq')) s += gente(108, 234, '#4d7cfe') + gente(114, 235, '#ffb627');
  return s + '</svg>';
};
let uid = 0;

// ######################################################################
// DEPOIS: estátua, escola, visita, herança
// ######################################################################
const estatua = (G, k, pop, f) => { // quem governou bem (ou muito) ganha estátua; o nariz é por conta da casa
  const s = st(G); if (s.es || f === 'per') return;
  const feitas = s.ob.filter(x => x.s === 1).length, anos = s.h.reduce((n, h) => n + Math.max(0, h.b - h.a), 0);
  const exe = s.h.reduce((n, h) => n + (exec(h.o) ? h.b - h.a : 0), 0);
  if (exe < 3 && anos < 8) return; // vereador de um mandato só não ganha estátua
  const q = f === 'cas' ? 0.12 : (exec(k) ? 0.3 : 0.1) + feitas * 0.12 + (pop - 50) / 90 + (anos >= 8 ? 0.2 : 0);
  if (!chance(clamp(q * 100, 0, 96) / 100)) return;
  s.es = { y: G.year, nz: pick(Object.keys(NARIZ)), a: G.me.age, c: (s.m && s.m.c) || G.city };
  B.log(T(fp('est', ['Fizeram uma estátua sua na praça. O corpo está ótimo. O nariz é %z.', 'Inauguraram a sua estátua. Quando o pano caiu, a praça ficou em silêncio: o nariz é %z.', 'A sua estátua ficou pronta. O escultor pediu desculpa antes de tirar o pano. O nariz é %z.']).replace('%z', NARIZ[s.es.nz][0].replace(/^faltando$/, 'um espaço vazio'))), 'good');
  B.memory('Ganhou uma estátua na praça', '🗿');
};
const nomeErrado = G => { // o nome que vai parar na fachada
  const n = G.me.first, tr = [[/ph/i, 'f'], [/ck/i, 'qui'], [/ss/, 'ç'], [/ç/, 'ss'], [/z$/, 's'], [/s$/, 'z'], [/lh/, 'li'], [/nh/, 'ni'], [/c([ei])/, 'ss$1'], [/x/, 'ch'], [/l([aeiou])/, 'll$1'], [/n([aeiou])/, 'nn$1'], [/r([aeiou])/, 'rr$1'], [/([aeiou])$/, '$1h'], [/$/, 'o']];
  const x = tr.find(z => z[0].test(n) && n.replace(z[0], z[1]) !== n); return x ? cap(n.replace(x[0], x[1])) : n + 'h';
};
const idEst = G => (G.me.g === 'f' ? 'A sua mãe' : 'O seu pai');

// ---------- textos da cidade ----------
const tituloCid = G => { const s = G.pl, meu = s.ob.length || s.es; if (!meu && s.hx) return s.hx.im == null ? 'A cidade' : `A cidade que ${s.hx.r} deixou`; return pol(G) && pol(G).office ? 'A cidade que você está deixando' : 'A cidade que você deixou'; };
const resumoCid = G => { const s = G.pl, ob = todas(G), p = ob.filter(x => x.s === 1).length, q = ob.filter(x => x.s >= 2).length, e = ests(G)[0]; return [p ? `${p} ${p === 1 ? 'obra' : 'obras'}` : '', q ? `${p ? '' : q === 1 ? '1 obra ' : ''}${p || q !== 1 ? q + (p ? '' : ' obras') + ' ' : ''}pela metade` : '', e ? `estátua com nariz ${NARIZ[e.nz][0]}` : ''].filter(Boolean).join(' · ') || 'Em obras'; };
const todas = G => { const s = G.pl, meu = s.ob.map(x => Object.assign({ eu: 1 }, x)), ks = new Set(meu.map(x => x.k)); return meu.concat(s.hx ? (s.hx.ob || []).filter(x => !ks.has(x.k)) : []); };
const ests = G => { const s = G.pl, out = []; if (s.es) out.push(Object.assign({ id: 'me', f: G.me.first, g: G.me.g, av: G.me.av, eu: 1 }, s.es)); if (s.hx && s.hx.es) out.push(Object.assign({ id: 'hx', f: s.hx.n, g: s.hx.g, av: s.hx.av }, s.hx.es)); return out; };
const estado = x => (x.s === 0 ? `Em obras · ${x.f === 1 ? 'fica pronta no ano que vem' : `faltam ${B.anos(x.f)}`}` : x.s === 2 ? `Parada desde ${x.y}. O tapume já é patrimônio` : x.s === 3 ? `Inaugurada em ${x.p}, sem a parte de trás` : x.x ? `Começou em ${x.y}. Outra pessoa terminou e pôs a placa` : `Pronta desde ${x.p}${x.q === 0 ? ', um pouco torta' : x.q === -1 ? '. Menor do que na nota fiscal' : ''}`);
const PLACA = [
  x => `"Entregue em ${x.p || x.y}. A placa custou 11% da obra."`,
  x => `"${x.p || x.y}. Uma realização de muitos. Os nomes de muitos não couberam."`,
  x => `"Aqui, em ${x.p || x.y}, foi cortada uma fita. A tesoura encontra-se no museu."`,
  x => `"${x.p || x.y}. Cuide do que é seu." Alguém escreveu embaixo, a caneta: "é nosso".`,
  x => `"Nesta data de ${x.p || x.y}, sob chuva." Não chovia. A placa foi feita antes.`,
  x => `A placa tem três erros de português e uma homenagem à gráfica.`,
  x => `"${x.p || x.y}. Não sente na placa." É o texto inteiro.`
];
const PLACA_P = ['"Entrega prevista para o próximo semestre." Não diz de qual ano.', '"Estamos trabalhando para você." Um passarinho mora no O.', '"Desculpe o transtorno." Assinado por cinco gestões, uma embaixo da outra.', '"Obra: 90 dias." Alguém corrigiu à mão, várias vezes.'];
const leva = x => { const h = hash(x.k + x.y); return x.s === 1 ? PLACA[h % PLACA.length](x) : PLACA_P[h % PLACA_P.length]; };
const PASSEIO = {
  bom: ['Um senhor te parou para agradecer. Não lembrava bem pelo quê, mas agradeceu com força.', 'Uma moça te ofereceu metade do pastel. Era a metade com recheio.', 'Duas crianças brincavam de campanha eleitoral. Uma era você. Ganhou.', 'O pipoqueiro não deixou você pagar. A fila reclamou, reconheceu você e deixou também.'],
  mau: ['Um senhor de caderninho leu em voz alta tudo o que você prometeu. A praça ouviu até o fim.', 'Um cachorro latiu só para você. O dono disse que ele nunca faz isso.', 'Alguém gritou o seu apelido de dentro de um ônibus. O ônibus inteiro repetiu.', 'Você sentou num banco e o banco esvaziou.'],
  est: ['Você ficou olhando a sua estátua. Um pombo olhou para você, olhou para ela e escolheu ela.', 'Um casal pediu para você tirar uma foto deles com a estátua. Não te reconheceram. Foi por causa do nariz.', 'Um menino perguntou quem era aquele. "Sou eu", você disse. Ele olhou o seu nariz e riu com educação.']
};
const VISITA = { // herdeiro(a) na praça: %D = "a sua mãe"/"o seu pai"
  bom: ['Uma senhora te reconheceu pelo queixo e contou uma história %E que você não conhecia. Você ficou até escurecer.', 'O jardineiro disse que tem gente que ainda deixa flor. Hoje tinha uma margarida e um santinho plastificado.', 'Você sentou no banco e deu bom dia para a estátua. Um senhor ao lado respondeu por ela.', 'Uma turma de escola fazia trabalho sobre %D. Erraram a data. Você deixou.'],
  mau: ['Um senhor de caderninho veio cobrar uma promessa %E. Você prometeu ver o que dava para fazer. É de família.', 'Escreveram uma coisa no pedestal. Você esfregou com a manga até sair quase tudo.', 'Um homem parou, olhou para a estátua e balançou a cabeça. Depois olhou para você e pediu desculpa.'],
  so: ['A praça estava vazia. Você contou para a estátua como andam as coisas em casa. O nariz ajuda: não dá para levar a sério e chorar ao mesmo tempo.', 'Choveu um pouco e a estátua ficou com cor de nova. Você também ficou ali, sem guarda-chuva.']
};
const POMBO = ['Você espantou os pombos com um jornal. Eles deram uma volta na praça e pousaram em você.', 'Você levou balde, escova e uma hora de sábado. A estátua ficou limpa. O nariz ficou mais evidente.', 'Você limpou a estátua inteira. Um pombo assistiu do coreto, com paciência.', 'Os pombos saíram um por um, como quem deixa uma reunião. O mais velho não saiu. Você respeitou.'];
const pomboN = n => (n === 1 ? 'Um pombo mora nela' : n > 9 ? 'Não dá mais para ver o cabelo' : `${n} pombos moram nela`);

PL.viewCidade = () => {
  const G = B.G, s = tem(G) ? st(G) : null; if (!s || !(s.ob.length || s.es || s.hx)) return { title: 'A cidade', items: [{ empty: 'Ainda não tem nada seu na paisagem.' }] };
  const ob = todas(G), es = ests(G), e = es[0], her = !!(s.hx && (!e || !e.eu)), n = e ? nPombos(e, G.year) : 0, items = [], hx = s.hx;
  const alt = `Desenho da cidade com ${ob.length ? lista(ob.map(x => `${obN(x.k)}${x.s === 1 ? '' : x.s === 0 ? ' em obras' : ' pela metade'}`)) : 'uma praça'}${e ? ` e uma estátua de ${e.f} com o nariz ${NARIZ[e.nz][0]}` : ''}`;
  const cid = (e && e.c) || (s.m && s.m.c) || (hx && hx.c) || G.city;
  const top = `<div class="pl-cena">${paisagem({ ob, es, sc: hx && hx.sc ? hx.sc : null, ano: G.year, tarde: her, alt })}<div class="pl-leg"><b>${esc(cid)}, ${G.year}</b>${s.ap || (hx && hx.ap) ? `<span>obra de "${esc(s.ap || hx.ap)}"</span>` : ''}</div></div>`;
  if (e) items.push({ icon: '🗿', t: e.eu ? 'A sua estátua, de perto' : `A estátua ${hx.g === 'f' ? 'da sua mãe' : 'do seu pai'}`.replace(/(da sua mãe|do seu pai)/, hx ? hx.d : '$1'), s: `Nariz ${NARIZ[e.nz][0]} · ${n ? pomboN(n) : 'recém-lavada'}`, go: true, fn: () => UI().push(PL.viewEstatua) });
  const pertoC = !fora(G) && !G.prison && !B.away();
  if (pertoC) items.push({ icon: her ? '🪑' : '🚶', t: her ? 'Sentar um pouco na praça' : 'Dar uma volta', s: B.used('pl_volta') ? 'Hoje já foi' : her ? 'Tem um banco de frente para ela' : 'Ver o que dizem de você', dis: !!B.used('pl_volta'), fn: B.used('pl_volta') ? null : () => UI().act(() => {
    B.limit('pl_volta', 1);
    if (her) { const k = chance(0.3) ? 'so' : (hx.im || 0) >= 0 ? 'bom' : 'mau'; B.stat('hap', k === 'mau' ? 1 : 5); const t = fp('vis' + k, VISITA[k]).replace(/%D/g, hx.r).replace(/%E/g, hx.d); return { t, icon: '🪑', c: k === 'mau' ? '' : 'good', keep: true }; }
    const q = s.pr.filter(x => x.s === 1).length - s.pr.filter(x => x.s === 2).length + (forca(G, 'p') - 50) / 18, k = s.es && chance(0.35) ? 'est' : q >= 0 ? 'bom' : 'mau'; B.stat('hap', k === 'mau' ? -3 : 4);
    return { t: fp('pas' + k, PASSEIO[k]), icon: '🚶', c: k === 'mau' ? 'bad' : '', keep: true };
  }) });
  if (hx && hx.sc) items.push({ icon: '🏫', t: `Escola Municipal ${hx.sc}`, s: `Era para ser ${hx.n}. Já mandaram três ofícios` });
  if (ob.length) { items.push({ h: 'O que está de pé (ou quase)' }); ob.slice().sort((a, b) => (a.s === 1 ? 0 : 1) - (b.s === 1 ? 0 : 1) || a.y - b.y).forEach(x => items.push({ icon: OB[x.k].i, t: cap(OB[x.k].n), s: estadoG(x), fn: () => UI().act(() => ({ t: 'Na placa: ' + leva(x), icon: '🪧', nolog: true, keep: true })) })); }
  if (s.pr.length && !her) items.push({ icon: '📌', t: 'O santinho, conferido', s: contaProm(s), go: true, fn: () => UI().push(PL.viewHist) });
  return { title: tituloCid(G).length < 27 ? tituloCid(G) : her ? `A cidade ${hx.d}` : 'A sua cidade', top, items };
};
// concordância do estado com o gênero e o número da obra
const estadoG = x => { let t = estado(x); const f = OB[x.k].a[0] === 'a', pl = obPl(x.k); if (!f) t = t.replace(/^Parada/, 'Parado').replace(/^Inaugurada/, 'Inaugurado').replace(/^Pronta/, 'Pronto').replace('fica pronta', 'fica pronto').replace('um pouco torta', 'um pouco torto'); if (pl) t = t.replace(/^(Parad|Inaugurad|Pront)([oa])/, '$1$2s').replace(/fica pront([oa])/, 'ficam pront$1s').replace(/um pouco tort([oa])/, 'um pouco tort$1s').replace('Menor do', 'Menores do').replace(/^Começou/, 'Começaram'); return t; };
PL.viewEstatua = () => {
  const G = B.G, e = tem(G) && st(G) ? ests(G)[0] : null; if (!e) return { title: 'Estátua', items: [{ empty: 'O pedestal está vazio. Um pombo aguarda.' }] };
  const s = G.pl, n = nPombos(e, G.year), al = e.eu ? s.es : s.hx.es, items = [];
  const dono = e.eu ? cap(e.f) : s.hx.n;
  const top = `<div class="pl-cena"><svg viewBox="0 0 200 190" class="pl-svg" role="img" aria-label="Estátua de ${esc(e.f)} com o nariz ${esc(NARIZ[e.nz][0])} e ${n} ${n === 1 ? 'pombo' : 'pombos'}"><rect width="200" height="190" fill="#bfe8fa"/><path d="M0 140q60 -20 200 -4v54h-200z" fill="#a8d8b0"/><ellipse cx="100" cy="178" rx="96" ry="14" fill="#efe3c8"/>${arv(18, 158, 14)}${arv(184, 156, 12, '#57b06a')}${estatuaSvg(e, G.year, 100, 178, 104, 'ple' + (++uid))}<g fill="#3d2a10" text-anchor="middle" font-family="var(--f-t),sans-serif" font-weight="700"><text x="100" y="143.500" font-size="8.500"${e.f.length > 8 ? ' textLength="40" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(e.f.toUpperCase())}</text><text x="100" y="151" font-size="5">${e.y}</text></g></svg><div class="pl-leg"><b>${esc(dono)}</b><span>${e.eu ? 'por um escultor que trabalhou de memória' : esc(s.hx.t)}</span></div></div>`;
  const perto = !fora(G) && !G.prison && !B.away();
  if (n && perto) items.push({ icon: '🐦', t: 'Espantar os pombos', s: pomboN(n), fn: () => UI().act(() => { al.l = G.year; B.stat('hap', 2); return { t: T(fp('pombo', POMBO)), icon: '🐦', keep: true }; }) });
  const c = P$(3800);
  if (perto) items.push({ icon: '👃', t: 'Pagar para arrumarem o nariz', s: `${B.fmt(c)} · o escultor garante`, dis: G.money < c || !!B.used('pl_nariz'), fn: G.money < c || B.used('pl_nariz') ? null : () => UI().act(() => { B.limit('pl_nariz', 1); if (!B.pay(c)) return null; const L = Object.keys(NARIZ).filter(k => k !== al.nz); al.nz = pick(L); al.r = (al.r || 0) + 1; return { t: fp('nariz', ['O escultor trabalhou por três dias atrás de um pano. O nariz agora é %z. Ele acha que melhorou.', 'Arrumaram. Agora o nariz é %z. O recibo diz "restauração artística".', 'O escultor tirou o nariz antigo, olhou bem e pôs um %z. Disse que esse é definitivo, como disse do outro.', 'Pronto: nariz %z. A prefeitura avisou que a garantia cobre só o pedestal.']).replace('%z', NARIZ[al.nz][0]).replace('um faltando', 'um que não veio').replace('o nariz agora é faltando', 'o nariz agora está faltando').replace('Agora o nariz é faltando', 'Agora o nariz está faltando').replace('O nariz agora é faltando', 'O nariz agora está faltando'), icon: '👃', keep: true }; }) });
  return { title: e.eu ? 'A sua estátua' : 'A estátua', top, items };
};

// ---------- herança ----------
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !old || !old.pl || typeof old.pl !== 'object') return;
  const o = old.pl, p = old.career && old.career.pol, ob = (o.ob || []).filter(x => x && OB[x.k] && x.s !== 0), hs = o.h || [];
  if (ob.length || o.es || (o.sc && hs.length)) {
    const k = hs.reduce((a, h) => (a ? maior(a, h.o) : h.o), null) || 'vereador', u = hs[hs.length - 1];
    const hk = hs.filter(h => h.o === k), cu = (o.pr || []).filter(x => x.s === 1).length, qb = (o.pr || []).filter(x => x.s === 2).length;
    const im = clamp(Math.round(((u ? u.p : 50) - 50) / 7 + cu * 1.2 - qb * 1.2 - (o.k && o.k.preso ? 5 : 0)) + 8, 0, 16) - 8;
    const f = old.me.g === 'f'; G.pl = { v: 1, hx: { n: old.me.first, g: old.me.g, av: old.me.av, t: `${cap(cargoG(k, old.me.g))}, ${hk.length ? (hk[0].a === hk[hk.length - 1].b ? hk[0].a : `${hk[0].a} a ${hk[hk.length - 1].b}`) : old.year}`, r: f ? 'a sua mãe' : 'o seu pai', d: f ? 'da sua mãe' : 'do seu pai', ob: ob.map(x => ({ k: x.k, y: x.y, s: x.s === 0 ? 2 : x.s, q: x.q, p: x.p, x: x.x })), es: o.es || null, ap: o.ap || null, c: (o.es && o.es.c) || (ob[0] && ob[0].c) || old.city, im, sc: o.sc && hs.length ? o.sc.n : null } };
  } else if (o.hx) { // a família não governou nesta geração: a praça continua lá
    const h = Object.assign({}, o.hx), avo = h.r && /av[óô]/.test(h.r); h.r = avo ? 'a sua família' : h.g === 'f' ? 'a sua avó' : 'o seu avô'; h.d = avo ? 'da sua família' : h.g === 'f' ? 'da sua avó' : 'do seu avô'; h.im = Math.round((h.im || 0) / 2); G.pl = { v: 1, hx: h };
  }
}, 40);

// ---------- menus ----------
B.addMenu('acts', { id: 'pl_gab', order: 12, grupo: 'papel', min: 16, top: false, cond: G => !!(pol(G) && !G.prison && !B.away() && (pol(G).office || (camp(G) && camp(G).y === G.year))), item: G => {
  if (camp(G) && camp(G).y === G.year) return { icon: '📣', t: 'A sua campanha', s: `Candidat${B.o()} a ${cargoL(camp(G).o)}`, go: true, busca: 'politica eleicao debate santinho', fn: () => UI().push(PL.viewCamp) };
  const m = mand(G); if (m && m.qy !== G.year) mesa(G); const n = m ? m.q.length : 0;
  return { icon: '🏛️', t: 'Gabinete', s: n ? `${n === 1 ? 'Um caso' : n + ' casos'} na sua mesa` : 'Mesa limpa', go: true, busca: 'politica mandato prefeito vereador deputado presidente obra promessa', fn: () => UI().push(SP.viewPol) };
} });
B.addMenu('me', { id: 'pl_cid', order: 46, min: 8, prison: false, cond: G => tem(G) && !!((G.pl.ob || []).some(x => x.s) || G.pl.es || G.pl.hx) && !(pol(G) && pol(G).office), item: G => { st(G); return { icon: '🏙️', t: tituloCid(G), s: resumoCid(G), go: true, busca: 'cidade estatua praca ponte obra politica', fn: () => UI().push(PL.viewCidade) }; } });

// ---------- morte ----------
B.DEATH.push({ id: 'politica', order: 31, html: G => {
  if (!tem(G)) return ''; const s = st(G); if (!s.h.length && !(pol(G) && pol(G).office)) return '';
  if (pol(G) && pol(G).office) { s.h.push(Object.assign(imp(G, pol(G).office, pol(G).pop), { f: 'mor' })); pol(G).office = null; pol(G).termLeft = 0; encerra(G); }
  if (!s.ob.length && !s.es) return '';
  const ob = todas(G), es = ests(G), a = s.pr.filter(x => x.s === 1).length, b = s.pr.filter(x => x.s !== 1).length;
  return `<div class="pl-box"><h3>🏙️ A cidade que ${G.me.g === 'f' ? 'ela' : 'ele'} deixou</h3><div class="pl-cena">${paisagem({ ob, es, sc: s.sc ? s.sc.n : null, ano: G.year, tarde: true, alt: `Desenho da cidade com o que ${G.me.first} construiu: ${lista(ob.map(x => obN(x.k))) || 'uma estátua'}` })}</div>
  <p>${esc([lista(s.ob.filter(x => x.s === 1).slice(0, 4).map(x => obN(x.k))) ? cap(lista(s.ob.filter(x => x.s === 1).slice(0, 4).map(x => obN(x.k)))) + ' continuam aí.'.replace('continuam', s.ob.filter(x => x.s === 1).length === 1 && !obPl(s.ob.find(x => x.s === 1).k) ? 'continua' : 'continuam') : '', s.ob.some(x => x.s >= 2) ? `${cap(obN(s.ob.find(x => x.s >= 2).k))} também, pela metade.` : '', es.length && es[0].eu ? 'Os pombos já escolheram a estátua.' : '', a + b ? `Promessas: ${a} de ${a + b}.` : '', s.ap ? `Apelido final: ${s.ap}.` : ''].filter(Boolean).join(' '))}</p></div>`;
} });
// obituário: um parágrafo sobre a vida pública
const embrulhaObito = () => {
  const P = B.sys.press; if (!P || typeof P.obit !== 'function' || P.obit._pl) return;
  const o0 = P.obit;
  P.obit = function (G = B.G) {
    const ob = o0.apply(this, arguments);
    try {
      if (ob && Array.isArray(ob.paras) && tem(G) && (G.pl.h || []).length && !ob.paras.some(p => p && p._pl)) {
        const s = st(G), k = s.h.reduce((a, h) => (a ? maior(a, h.o) : h.o), null), pr = s.ob.filter(x => x.s === 1), f = G.me.g === 'f', t = [];
        t.push(`${f ? 'Conhecida' : 'Conhecido'} na vida pública${s.ap ? ` como "${s.ap}"` : ''}, foi ${cargoG(k, G.me.g)}${pr.length ? ` e entregou ${lista(pr.slice(0, 3).map(x => obN(x.k)))}` : ''}.`);
        const q = quebrada(G); if (q) t.push(`${cap(PROM[q.k].q)}, que prometeu em ${q.y}, ${/^(os|as) | e (o|a|os|as) /i.test(PROM[q.k].q) ? 'seguem' : 'segue'} em estudo.`);
        if (s.es) t.push('A estátua ficou de fora do anúncio, a pedido da família, por causa do nariz.');
        ob.paras.splice(Math.max(1, ob.paras.length - 1), 0, t.join(' '));
      }
    } catch (e) { console.error('pl obito', e); }
    return ob;
  };
  Object.keys(o0).forEach(k => { P.obit[k] = o0[k]; }); P.obit._pl = true;
};
B.on('newLife', () => embrulhaObito(), 6); embrulhaObito();

// ---------- manchete do ano na faixa do topo ----------
const MANCH = [
  G => { const x = emObra(G)[0]; return x && `Obra ${doOb(x.k)} ${OB[x.k].n} segue no prazo, diz placa`; },
  G => { const x = aberta(G); return x && `Menino do cartaz completa ${B.anos(Math.max(1, G.year - x.y))} em frente ao gabinete`; },
  G => st(G).vi && `${st(G).vi.n}, vice, nega interesse na cadeira e mede a cadeira`,
  G => forca(G, 'c') < 35 && `Plenário e gabinete voltam a se falar, por bilhete`,
  G => forca(G, 'p') > 70 && `Pesquisa: ${Math.round(forca(G, 'p'))}% aprovam ${cargoL(pol(G).office)}; os outros estavam no banho`,
  G => forca(G, 'p') < 30 && `Pesquisa: aprovação ${G.me.g === 'f' ? 'da' : 'do'} ${cargoL(pol(G).office)} cai e pede para ninguém ligar`,
  G => `Gabinete compra 200 grampeadores; faltam os grampos`,
  G => `${montaGab(G)[0].n}, do gabinete, responde "ok" e trava votação`
];
B.on('afterYear', G => {
  const p = pol(G); if (!p || !p.office || G.prison || !G.news || G.news.year !== G.year || !chance(0.5)) return;
  const t = MANCH.map(f => { try { return f(G); } catch (e) { return null; } }).filter(Boolean); if (t.length) G.news = { year: G.year, t: fp('manch', t.concat([])) };
}, 60);

// ---------- conquistas ----------
const AC = B.sys.ach;
if (AC && Array.isArray(AC.ALL)) [
  { id: 'pl_santinho', icon: '📌', n: 'Estava no santinho', d: 'Cumpra 3 promessas de campanha numa vida', chk: G => tem(G) && (G.pl.pr || []).filter(x => x.s === 1).length >= 3 },
  { id: 'pl_estatua', icon: '🗿', n: 'O nariz não é meu', d: 'Ganhe uma estátua na praça', chk: G => tem(G) && !!G.pl.es },
  { id: 'pl_cidade', icon: '🏙️', n: 'Fui eu que fiz', d: 'Entregue 6 obras numa vida', chk: G => tem(G) && (G.pl.ob || []).filter(x => x.s === 1).length >= 6 },
  { id: 'pl_pombo', icon: '🐦', n: 'Herança pública', d: 'Espante os pombos da estátua de alguém da sua família', chk: G => tem(G) && !!(G.pl.hx && G.pl.hx.es && G.pl.hx.es.l && G.pl.hx.es.l >= G.birthYear + 1 && G.gen > 1) }
].forEach(a => { if (!AC.ALL.some(x => x.id === a.id)) AC.ALL.push(a); });

// ======================================================================
// ESTILO
// ======================================================================
B.css(`
.pl-rx{margin:0 0 10px}
.pl-mini{margin:6px 0 0;font-size:13px;color:var(--tx2);font-weight:700}
.pl-chs{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.pl-ch{display:inline-flex;gap:5px;align-items:center;padding:4px 11px;border-radius:99px;font:700 14px var(--f-b)}
.pl-ch.up{background:#dcf7e6;color:#14683c}.pl-ch.dn{background:#ffe2de;color:#a62a1f}
.pl-card{display:flex;align-items:center;gap:12px;margin:2px 0 10px}
.pl-av{position:relative;width:72px;height:72px;flex:none;border-radius:20px;overflow:hidden;background:#d8eefb}
.pl-av .av{width:100%;height:100%;display:block}
.pl-av .pl-fx{position:absolute;inset:0;width:100%;height:100%}
.pl-ct{min-width:0;display:flex;flex-direction:column;gap:2px}
.pl-ct b{font:700 19px/1.15 var(--f-t)}
.pl-ct small{color:var(--tx2);font-weight:700;font-size:13px;line-height:1.3}
.pl-fs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:6px}
.pl-f{background:var(--bg2);border-radius:14px;padding:9px 8px 10px;text-align:center;min-width:0}
.pl-fi{font-size:22px;line-height:1}
.pl-f b{display:block;font:700 14px var(--f-t);margin-top:3px}
.pl-f small{display:flex;align-items:center;justify-content:center;font-size:11.5px;line-height:1.15;color:var(--tx2);font-weight:700;min-height:28px}
.pl-f i{display:block;height:7px;border-radius:9px;background:rgba(0,0,0,.09);overflow:hidden;margin-top:5px}
.pl-f u{display:block;height:100%;border-radius:9px;transition:width .5s}
.pl-ps{display:flex;gap:4px;margin:0 0 10px}
.pl-ps i{flex:1;height:5px;border-radius:9px;background:var(--bg2)}
.pl-ps i.ok{background:var(--teal)}.pl-ps i.on{background:var(--tom)}
.pl-santo{position:relative;display:grid;grid-template-columns:86px 1fr;gap:0 12px;align-items:center;background:linear-gradient(135deg,#fff3c4,#ffd98a);border-radius:16px;padding:10px 12px;color:#2b2230;box-shadow:0 2px 0 rgba(0,0,0,.12);margin-bottom:10px}
.pl-sav{width:86px;height:86px;border-radius:14px;overflow:hidden;background:#fff}
.pl-sav .av{width:100%;height:100%;display:block}
.pl-sti{min-width:0;display:flex;flex-direction:column;gap:3px;align-self:start}
.pl-sti small{font-weight:800;font-size:12px;opacity:.75;line-height:1.2}
.pl-sti b{font:700 21px/1.05 var(--f-t)}
.pl-sti em{font-style:normal;font-size:14px}
.pl-sti q{quotes:none;font-weight:700;font-size:14px;line-height:1.25}
.pl-sti q.pl-vz{opacity:.45}
.pl-nu{grid-column:1/-1;display:flex;gap:5px;justify-content:flex-end;margin-top:8px}
.pl-nu i{font:800 19px/1 var(--f-t);font-style:normal;background:#fff;border:2px solid #2b2230;border-radius:7px;padding:4px 8px;min-width:29px;text-align:center}
.pl-pq{background:var(--bg2);border-radius:14px;padding:9px 12px 10px;margin-bottom:10px}
.pl-pqh{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin-bottom:6px}
.pl-pqh b{font:700 14px var(--f-t)}.pl-pqh span{font-size:12.5px;font-weight:700;color:var(--tx2)}
.pl-dl{font-weight:800;font-style:normal;font-size:12px}.pl-dl.up{color:#14683c!important}.pl-dl.dn{color:#a62a1f!important}
.pl-bar{display:grid;grid-template-columns:minmax(96px,41%) 1fr 38px;gap:8px;align-items:center;font-size:13px;font-weight:700;margin:4px 0}
.pl-bar>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl-bar>i{height:13px;border-radius:9px;background:rgba(0,0,0,.08);overflow:hidden}
.pl-bar u{display:block;height:100%;border-radius:9px;background:#9aa6b8;transition:width .9s cubic-bezier(.3,.9,.4,1)}
.pl-bar.eu u{background:var(--tom)}
.pl-bar b{text-align:right;font-variant-numeric:tabular-nums}
.pl-bar.gr{grid-template-columns:1fr auto;gap:3px 8px;font-size:15px;margin:9px 0}.pl-bar.gr>i{grid-column:1/-1;grid-row:2}.pl-bar.gr>i{height:22px;background:rgba(255,255,255,.14)}
.pl-reg{position:relative;height:16px;border-radius:9px;background:linear-gradient(90deg,#ffb9b0 0 50%,#a9e8c2 50% 100%);margin:4px 0 3px}
.pl-reg.gr{height:26px;border-radius:13px}
.pl-cor{position:absolute;left:50%;top:-3px;bottom:-3px;width:3px;margin-left:-1.5px;background:var(--ink);border-radius:3px}
.pl-eu{position:absolute;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--tom);border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);transition:left .9s cubic-bezier(.3,.9,.4,1)}
.pl-reg.gr .pl-eu{width:28px;height:28px;margin:-14px 0 0 -14px}
.pl-regl{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;color:var(--tx2)}
.pl-fb{border-radius:14px;padding:11px 13px;font-weight:600;font-size:15px;line-height:1.35;background:var(--bg2);margin-bottom:10px;border-left:5px solid #b9c2cf}
.pl-fb.up{border-color:#2ec27e}.pl-fb.dn{border-color:#ff5a4e}
.pl-adv{font-size:14px;line-height:1.4;color:var(--tx2);font-weight:600;margin:0 0 10px}
.pl-adv b{color:var(--tx)}
.pl-q{font:700 18px/1.2 var(--f-t);margin:6px 0 8px}
.pl-deb{display:flex;gap:10px;align-items:flex-start;background:#26203a;color:#fff;border-radius:16px;padding:12px 14px;margin-bottom:10px}
.pl-deb span{font-size:26px;line-height:1;flex:none}.pl-deb .pl-dv{width:46px;height:46px;border-radius:50%;overflow:hidden;background:#cfe6f5}.pl-dv svg{display:block;width:100%;height:100%}.pl-deb p{margin:0;font-weight:700;font-size:16px;line-height:1.35}
.pl-tv{background:#26203a;color:#fff;border-radius:18px;padding:14px 14px 12px;margin-bottom:12px;border:3px solid #26203a}
.pl-tv.ok{border-color:#2ec27e}.pl-tv.no{border-color:#ff8a7e}
.pl-tvh{display:flex;justify-content:space-between;align-items:center;margin-bottom:7px}
.pl-tvh b{font:800 14px var(--f-t);letter-spacing:.06em;background:#ff5a4e;border-radius:6px;padding:3px 9px}
.pl-tvh span{font-weight:700;font-size:13px;font-variant-numeric:tabular-nums}
.pl-tvp{height:4px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden;margin-bottom:12px}
.pl-tvp i{display:block;height:100%;background:#ffd84d;transition:width .9s}
.pl-tv .pl-bar u{background:#8f9bb3}.pl-tv .pl-bar.eu u{background:#ffd84d}
.pl-tv .pl-regl{color:#cfd3e6;margin-top:7px}.pl-tv .pl-regl b{font-size:15px;color:#fff}.pl-tv .pl-regl b.up{color:#7ff0b4}.pl-tv .pl-regl b.dn{color:#ffb0a7}
.pl-vt{text-align:center;margin-bottom:8px}.pl-vt b{font:800 38px/1 var(--f-t);font-variant-numeric:tabular-nums}.pl-vt small{display:block;font-weight:700;opacity:.7}
.pl-cm{margin:12px 0 0;min-height:60px;font-weight:600;font-size:15px;line-height:1.35;border-top:1px solid rgba(255,255,255,.16);padding-top:10px}
.pl-tv.ok .pl-cm,.pl-tv.no .pl-cm,.pl-cm:empty{display:none}
.pl-cm.up{color:#9df5c3}.pl-cm.dn{color:#ffc3bb}
.pl-rs{font:800 26px/1.1 var(--f-t);margin:2px 0 4px}.pl-rs.up{color:#14683c}.pl-rs.dn{color:#a62a1f}
.pl-cena{border-radius:18px;overflow:hidden;background:#cfeefb;margin-bottom:12px;box-shadow:0 2px 0 rgba(0,0,0,.1)}
.pl-svg{display:block;width:100%;height:auto}
.pl-leg{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:8px 13px 9px;background:#fff8e6;color:#2b2230;font-size:13px;font-weight:700}
.pl-leg b{font:700 15px var(--f-t);flex:none}.pl-leg span{text-align:right;opacity:.75}
.pl-box p{font-size:14px;line-height:1.4}
`);

PL.D = DEC; PL.aplicaDec = aplicaDec; PL.quemCtx = quemCtx; PL.quadros = quadros; PL.VDEF = VDEF; PL.T = T; PL.camp = camp; PL.st = st; PL.mesa = mesa; PL.mand = mand; PL.RUA = RUA; PL.DEB = DEB; PL.baseSc = baseSc; PL.margem = margem; PL.decide = decide; PL.aplica = aplica; PL.resto = resto; PL.operacao = operacao; PL.julgamento = julgamento; PL.fechaMandato = fechaMandato; PL.encerra = encerra; PL.paisagem = paisagem; PL.LUGAR = LUGAR; PL.NARIZ = NARIZ; PL.PART = PART; PL.estatua = estatua; PL.segundo = segundo;
})();
