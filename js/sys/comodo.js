/* BoboLife — a casa por dentro (5 de 5): estado, o que aparece na sala, decorar, visitas, mudança, lembranças do herdeiro e a casa década a década.
   Prefixo dc_. Estado em G.dc:
   { v, s semente, p { sofa|cama|tapete|cortina|luz|planta|parede: [id, ano, estrago, de quem], quadro: [[id, ano, '', de quem]], enfeite: [...] },
     q quartinho [[lugar, id, ano, estrago, de quem]], x { idDoObjeto: 1 guardado na caixa · -ano foi embora }, t [em destaque], qb { idDoObjeto: ano em que quebrou e foi colado },
     k endereço, ky ano da chegada, kt tipo de cômodo, bt ano desde quando valem as marcas do batente, sn [fotos da década], mv mudança pendente, hr [objetos herdados], hp escolha pendente do herdeiro,
     od [id de quem não gosta, id do quadro], gz [ano, criança, moldura], u último ano em que o jogador mexeu na casa, ly último ano com linha no diário }
   Os objetos da história não ficam guardados: saem de G.moments e dos outros sistemas a cada desenho. */
'use strict';
(function () {
const B = window.B, D = B.sys.comodoDes, T = B.sys.comodoTxt, C = B.sys.comodo = {};
const UI = () => B.ui, esc = B.esc, P = B.price, HM = () => B.sys.home;
const hash = D.hash, rng = D.rng;
const seguro = (f, r) => { try { const v = f(); return v === undefined ? r : v; } catch (e) { return r; } };
const nada = v => v == null || v === '';
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const junta = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]);
const lcf = s => (s ? s[0].toLowerCase() + s.slice(1) : s);
const PARES = ['namorado', 'noivo', 'conjuge'];
const SL1 = ['parede', 'sofa', 'cama', 'tapete', 'cortina', 'luz', 'planta'], SLOTS = SL1.concat(['quadro', 'enfeite']);

// ======================================================================
// ESTADO E LUGAR
// ======================================================================
const st = C.st = (G = B.G) => {
  if (!G) return null;
  let s = G.dc;
  if (!s || typeof s !== 'object') s = G.dc = { v: 1, s: Math.floor(Math.random() * 1e6) + 1 };
  if (!s.s) s.s = 7;
  if (!s.p || typeof s.p !== 'object') s.p = {};
  for (const k of ['q', 't', 'sn', 'hr']) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of ['x', 'qb']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  for (const k of ['quadro', 'enfeite']) if (s.p[k] && !Array.isArray(s.p[k][0])) delete s.p[k];
  return s;
};
const onde = G => seguro(() => HM().where(G), 'sem');
const propria = G => (G.home ? (G.assets || []).find(a => a.uid === G.home) : null);
const FRIO = { CA: 1, DE: 1, GB: 1 }, LITORAL = /Rio de Janeiro|Salvador|Recife|Fortaleza|Florian|Natal|Macei|Santos|Miami|Nice|Barcelona|Funchal|Faro|Sydney|Canc|Busan|Luanda|Benguela/;
const NOME = { bebe: 'Quarto de bebê', crianca: 'Quarto de criança', teen: 'Quarto na casa dos pais', quartinho: 'Quarto', quiti: 'Quitinete', sala: 'Sala', salao: 'Salão', asilo: 'Quarto na casa de repouso', cela: 'Cela', cabine: 'Cabine', sem: 'Um canto emprestado' };
// tipo do cômodo, pelo lugar onde a pessoa mora de verdade
const lugar = C.lugar = (G = B.G) => {
  const s = st(G), a = G.me.age, w = onde(G), h = propria(G), r = G.rent, hx = k => hash(s.s + k), dia = (h && h.uid) || (r && (r.hmId || r.name)) || w;
  const casaP = seguro(() => HM().predio(G), true), vCid = FRIO[G.country] && !casaP ? 'neve' : LITORAL.test(G.city || '') && hx('mar' + dia) % 3 === 0 ? 'mar' : casaP ? 'cid' : hx('q' + dia) % 2 ? 'quin' : 'jard';
  const L = { t: 'sala', vista: vCid, par: ['d1', 'd2', 'd3', 'd4'][hx('par' + dia) % 4], piso: ['tabua', 'taco', 'tabua', 'porc'][hx('pi' + dia) % 4], mad: D.MADS[hx('mad') % 5], tv: (G.year % 100, a > 62 ? 0 : hx('tv') % 5 ? 1 : 0), n: '' };
  if (B.away()) { const ph = seguro(() => (G.space.away.y === 2 ? 'marte' : 'orbita'), 'orbita'); return Object.assign(L, { t: 'cabine', vista: ph, n: ph === 'marte' ? 'Base em Marte' : 'Nave da missão' }); }
  if (G.prison) return Object.assign(L, { t: 'cela', par: 'cela', piso: 'cimento', vista: 'muro', n: 'Cela' });
  if (r && r.dc === 'asilo') return Object.assign(L, { t: 'asilo', par: ['v2', 'd3', 'd4'][hx('as') % 3], piso: 'porc', vista: 'jard', n: 'Casa de Repouso Bobo Bem-Viver' });
  if (a < 18 || w === 'pais') {
    const rico = ['rica', 'milionaria'].includes(G.cls) || w === 'palacio';
    L.t = a <= 2 ? 'bebe' : a <= 11 ? 'crianca' : 'teen'; L.par = a <= 2 ? ['k1', 'k4', 'd1', 'd3'][hx('pb') % 4] : a <= 11 ? ['d1', 'k1', 'k2', 'k4', 'd3'][hx('pc') % 5] : ['d1', 'm1', 'k3', 'd3', 'd2'][hx('pt') % 5];
    L.piso = rico ? 'carpete' : ['tabua', 'taco', 'cimento'][hx('pip') % 3]; if (L.piso === 'cimento' && G.cls !== 'pobre') L.piso = 'tabua'; L.pisoC = L.piso === 'carpete' ? ['#a9b7c4', '#c9b39a', '#b5a7c4'][hx('cp') % 3] : undefined;
    L.n = a >= 18 ? 'Seu quarto de sempre' : 'Seu quarto'; return L;
  }
  if (w === 'palacio') return Object.assign(L, { t: 'salao', par: 'palacio', piso: 'marmore', vista: 'jard', mad: '#5b3b2e', tv: 2, n: 'Sala do palácio' });
  if (w === 'sem') { const f = seguro(() => HM().comFilho(G), null); return Object.assign(L, f ? { t: 'quartinho', n: `Quarto na casa ${B.gp(f, 'do', 'da')} ${f.first}` } : { t: 'sem', par: 'd4', piso: 'cimento', n: 'Um canto emprestado' }); }
  if (h) {
    const c = h.cat || '', nm = h.name || ''; L.n = nm || 'Sua casa';
    if (c === 'quitinete' || /quitinete|kitnet|studio|estúdio/i.test(nm)) L.t = 'quiti';
    else if (c === 'mansao' || c === 'castelo' || c === 'cobertura') { L.t = 'salao'; L.piso = 'marmore'; L.tv = 2; L.mad = '#5b3b2e'; if (c === 'castelo') { L.par = 'pedra'; L.piso = 'pedra'; L.vista = 'roca'; L.pilar = '#a8a39c'; } if (c === 'cobertura') L.vista = L.vista === 'mar' ? 'mar' : 'cid'; if (c === 'mansao') L.vista = 'jard'; }
    else if (c === 'praia' || c === 'ilha') { L.vista = 'mar'; L.piso = 'tabua'; L.pisoC = '#d9b98a'; L.mad = '#e9e2d4'; L.par = 'd4'; }
    else if (c === 'sitio') { L.vista = 'roca'; L.par = 'madeira'; L.piso = 'caco'; }
    else if (c === 'casa') L.piso = ['tabua', 'taco', 'caco', 'ladr'][hx('pi' + dia) % 4];
    return L;
  }
  const nm = (r && r.name) || ''; L.n = nm || 'Sua casa';
  if (/república|quarto em/i.test(nm)) L.t = 'quartinho'; else if (/quitinete|kitnet|studio|estúdio|flat/i.test(nm)) { L.t = 'quiti'; L.piso = ['ladr', 'porc', 'taco'][hx('pq' + dia) % 3]; } else if (/alto padrão|cobertura/i.test(nm)) { L.piso = 'tabua'; L.pisoC = '#a9794d'; L.tv = 2; }
  return L;
};
const keyOf = G => { const a = G.me.age; if (B.away() || G.prison) return (G.dc && G.dc.k) || null; const w = onde(G); return a < 18 || w === 'pais' ? 'pais' : seguro(() => HM().sync(G).key, w) || w; };
C.daSala = t => ['sala', 'salao', 'quiti', 'asilo'].includes(t);
const slotsDe = t => (t === 'cela' || t === 'cabine' ? [] : ['parede', ['sala', 'salao', 'quiti', 'asilo'].includes(t) ? 'sofa' : 'cama'].concat(t === 'asilo' ? ['cama'] : [], ['tapete', 'cortina', 'luz', 'planta', 'quadro', 'enfeite'])).filter(k => !(t === 'bebe' && k === 'cama') && !(t === 'sem' && ['cama', 'cortina', 'luz', 'planta', 'parede'].includes(k)));
const MAXQ = { sala: 3, salao: 4, quiti: 2, teen: 3, crianca: 2, bebe: 1, quartinho: 2, asilo: 2, sem: 1 }, MAXE = { sala: 4, salao: 4, quiti: 3, teen: 3, crianca: 3, bebe: 2, quartinho: 3, asilo: 2, sem: 1 };

// móveis de quem nunca escolheu nada: sorteio fixo por vida, com cara de "veio com a casa"
const PADRAO = {
  sofa: ['d0', 'd1', 'd0', 'b2', 'm1', 'd1', 'v2'], cama: ['d0', 'd1', 'v2', 'm1', 'b1'], tapete: ['d0', 'b1', 'd0', 'p1', 'm1', 'v1'], cortina: ['d0', 'm1', 'd0', 'v1', 'm2', 'd0'], luz: ['d0', 'd0', 'b2', 'm2', 'v1', 'm1'], planta: ['d0', 'b1', 'v3', 'm2', 'v1', 'd0', 'b2']
}, PADK = { cama: ['k1', 'k2', 'k3', 'd0', 'v1'], tapete: ['k1', 'k2', 'b1', 'd0'], cortina: ['k1', 'k2', 'd0'], luz: ['k1', 'k2', 'k1'], planta: ['k1', 'd0'] }, PADR = { sofa: ['m2', 'v3', 'd1', 'b1'], tapete: ['x2', 'v2', 'm2'], cortina: ['x1', 'm2'], luz: ['x1', 'v2', 'x1'], planta: ['m1', 'p1', 'v3'] };
const padrao = (G, k, t, ch) => {
  if (k === 'quadro' || k === 'enfeite') return null;
  const s = st(G), l = (t === 'crianca' || t === 'bebe' ? PADK[k] : t === 'salao' ? PADR[k] : null) || PADRAO[k]; if (!l) return null;
  if (t === 'asilo' && k === 'luz') return 'v1';
  return l[hash(s.s + k + (t === 'crianca' || t === 'bebe' ? 'k' : t === 'teen' ? '' : ch ?? s.k ?? '')) % l.length];
};
const idade = (G, y) => Math.max(0, G.year - (y ?? G.year));
const pecas = (G, L, ate) => { // o que está em uso agora: { sofa: [id, anos, estrago], … }
  const s = st(G), o = {}; const Y = ate ?? G.year;
  for (const k of ['sofa', 'cama', 'tapete', 'cortina', 'luz', 'planta']) { const e = s.p[k]; o[k] = e ? [e[0], Math.max(0, Y - e[1]), e[2] || ''] : [padrao(G, k, L.t), Math.max(0, Y - Math.max(G.birthYear, (s.ky || Y) - hash(s.s + k + 'i') % 5)), '']; }
  return o;
};
const emUso = (G, k) => { const s = st(G), L = lugar(G); return s.p[k] ? { id: s.p[k][0], y: s.p[k][1], dm: s.p[k][2] || '', de: s.p[k][3], minha: true } : { id: k === 'parede' ? L.par : padrao(G, k, L.t), y: s.ky || G.year, dm: '', minha: false }; };

// ======================================================================
// GENTE EM MINIATURA
// ======================================================================
const bu = (p, a) => { const v = p.av || {}, m = Math.abs((v.style | 0)) % 6; return [v.skin | 0, B.clamp(v.hair | 0, 0, 7), p.g, Math.max(0, a | 0), m, v.beard && a > 17 ? 1 : 0, v.glasses ? 1 : 0, hash(p.id || p.first) % 8]; };
const decAv = (s, a) => { const n = i => parseInt(s[1 + i], 36) || 0; return [n(0), Math.min(7, n(1)), s[0] === 'f' ? 'f' : 'm', a | 0, n(2) % 6, s[6] === '1' && a > 17 ? 1 : 0, s[5] === '1' ? 1 : 0, (n(3) + a) % 8]; };
const nasc = (G, p) => { if (p.id === 'me') return G.birthYear; const f = p.deathYear ?? (p.alive === false && p.deathAge != null && p.diedY != null ? p.diedY : null); return p.alive === false ? (f != null ? f - (p.deathAge ?? p.age ?? 0) : G.year - (p.age || 0)) : G.year - (p.age || 0); };
const idadeEm = (G, p, y) => Math.max(0, y - nasc(G, p));
const eu = (G, y) => bu(G.me, y - G.birthYear);
const achaN = (G, n, pid) => (pid && G.npcs.find(p => p.id === pid)) || G.npcs.find(p => p.first === n && [...PARES, 'ex'].includes(p.rel)) || G.npcs.find(p => p.first === n);
// altura em centímetros: curva média com um jeito de cada um
const ALT = [50, 75, 87, 96, 103, 110, 116, 122, 128, 134, 139, 145, 151, 157, 162, 166, 169, 171];
const cm = (p, a) => { const f = 0.95 + (hash((p.id || '') + p.first) % 100) / 900, base = ALT[Math.min(17, Math.max(0, a))] - (p.g === 'f' && a > 13 ? (a - 13) * 1.9 : 0); return Math.round(base * f); };
C.cm = cm;
const CMAR = ['#d0312d', '#2f6fd6', '#2a9d5c', '#e08a1e', '#8e4fd0', '#d64f8a', '#1f8f96'];
// quem mora junto
const morando = (G, t = lugar(G).t) => {
  if (t === 'cela' || t === 'cabine') return [];
  const paisC = onde(G) === 'pais' || G.me.age < 18, l = [];
  for (const p of G.npcs) { if (!p.alive || p.away) continue; if (paisC) { if ((['mae', 'pai'].includes(p.rel) && !B.outraCasa(p)) || (p.rel === 'irmao' && p.age < 20) || (p.rel === 'filho' && p.age < 18)) l.push(p); } else if (p.rel === 'conjuge' || (p.rel === 'noivo' && t !== 'quartinho') || (p.rel === 'filho' && p.age < 18 && t !== 'asilo')) l.push(p); }
  return l;
};
const petsC = G => G.npcs.filter(p => p.rel === 'pet' && p.alive && !p.away);
const PSP = { Cachorro: 'cao', Gato: 'gato', Coelho: 'coelho', Tartaruga: 'tartaruga', Porco: 'porco', Macaco: 'macaco', Hamster: 'hamster', Cobra: 'cobra' };
const bicho = p => PSP[p.species] || (/capivara/i.test(p.species || '') ? 'capivara' : /jacar/i.test(p.species || '') ? 'jacare' : null);

// ======================================================================
// OS OBJETOS DA HISTÓRIA (ate = ano da foto; serve para agora e para as décadas passadas)
// ======================================================================
const LUGARV = [[/praia|ilha|nordeste|cruzeiro|caribe|mar\b|havaí|cancún|maldivas|noronha|bahia|recife|salvador|funchal/i, 'praia'], [/neve|esqui|chile|canad|suíça|bariloche|islând|alaska|antárt|noruega|finlând/i, 'neve'], [/paris|frança|europa|itália|londres|inglaterra|reino unido|alemanha|portugal|espanha/i, 'torre'], [/egito|deserto|marrocos|méxico|peru|dubai/i, 'pira'], [/japão|china|coreia|tailândia|índia|ásia|kyoto/i, 'temp'], [/nova york|estados unidos|são paulo|cidade|austrália|argentina|intercâmbio/i, 'pred'], [/sítio|interior|campo|fazenda|minas|mochil/i, 'roca']];
const lug = t => (LUGARV.find(x => x[0].test(t)) || [0, ['praia', 'torre', 'pred', 'neve'][hash(t) % 4]])[1];
const historia = C.historia = (G = B.G, ate = G.year, lite) => {
  const s = st(G), out = [], vistos = new Set(), ditos = new Set(), agora = ate >= G.year;
  const add = (id, k, tk, dado, o, w, titulo, y, nd) => { if (vistos.has(id)) return; vistos.add(id); const F = T.OB[tk]; const l = Array.isArray(F) ? F : [F], h0 = hash(id + s.s); let t = ''; for (let z = 0; z < l.length; z++) { try { t = l[(h0 + z) % l.length](dado || {}); } catch (e) { t = ''; } if (t && !ditos.has(t.replace(/\d+/g, '#'))) break; } ditos.add(t.replace(/\d+/g, '#')); out.push({ id, k, o: o || {}, t: titulo, s: t, w, y, nd: nd || (/^(O|A|Os|As) /.test(titulo) ? lcf(titulo) : titulo) }); };
  const M = (G.moments || []).filter(m => m.year <= ate), P2 = id => G.npcs.find(p => p.id === id), acha = re => { for (const m of M) { const q = re.exec(m.t); if (q) return [m, q]; } return null; };
  if (B.sys.atelie && B.sys.atelie.naCasa) B.sys.atelie.naCasa(G, ate).forEach(q => add(q.id, q.k, q.tk, q.dado, q.o, q.w, q.t, q.y)); // os quadros que você pintou (atelie.js)
  if (B.sys.feira && B.sys.feira.naCasa) B.sys.feira.naCasa(G, ate).forEach(q => add(q.id, q.k, q.tk, q.dado, q.o, q.w, q.t, q.y, q.nd)); // o que veio da feira (feira.js)
  if (B.sys.planta && B.sys.planta.naCasa) seguro(() => B.sys.planta.naCasa(G, ate).forEach(q => add(q.id, q.k, q.tk, q.dado, q.o, q.w, q.t, q.y))); // o vaso (planta.js)
  if (B.sys.orelhao && B.sys.orelhao.naCasa) seguro(() => B.sys.orelhao.naCasa(G, ate).forEach(q => add(q.id, q.k, q.tk, q.dado, q.o, q.w, q.t, q.y))); // a linha cruzou (orelhao.js)
  // casamentos
  const div = {}; for (const m of M) { const q = /^Divorciou-se de (.+?)$/.exec(m.t); if (q) (div[q[1]] = div[q[1]] || []).push(m.year); }
  let nCas = 0;
  M.forEach((m, i) => {
    const q = /^Casou-se com ([^,(.]+)|^Casamento real com ([^,(.]+)/.exec(m.t); if (!q) return; const n = (q[1] || q[2]).trim(), p = achaN(G, n, m.pid); nCas++;
    const dv = (div[n] || []).find(y => y >= m.year), morto = p && p.alive === false; const par = p || { first: n, g: B.g('f', 'm'), av: { skin: hash(n) % 7, hair: hash(n) % 3, style: hash(n) % 6 }, id: n, age: G.me.age, alive: true };
    if (dv != null) { if (ate - dv <= 5 && dv >= (s.ky || 0)) add('marca:' + m.year, 'marca', 'marca', { n }, {}, 74, 'A marca da foto', dv); return; }
    add('cas:' + m.year, 'casal', morto ? 'casalv' : 'casal', { n, y: m.year, d: 'O dia do sim' }, { p: [eu(G, m.year), bu(par, idadeEm(G, par, m.year))] }, 95, `O casamento com ${n}`, m.year, 'a foto do casamento');
  });
  { const b = acha(/^Bodas de (prata|ouro|diamante)[^,]* com (.+)$/); if (b && !(div[b[1][2]] || []).length) { const p = achaN(G, b[1][2], b[0].pid); if (p) add('bodas', 'casal', 'bodas', { n: p.first, y: b[0].year }, { p: [eu(G, b[0].year), bu(p, idadeEm(G, p, b[0].year))], ouro: 1 }, 84, `As bodas de ${b[1][1]}`, b[0].year, `a foto das bodas de ${b[1][1]}`); } }
  // filhos, pais, bisavós de coração
  const kids = G.npcs.filter(p => p.rel === 'filho' && nasc(G, p) <= ate).sort((a, b) => nasc(G, a) - nasc(G, b));
  kids.slice(0, 4).forEach((p, i) => { const a = Math.min(idadeEm(G, p, ate), 4 + hash(p.id) % 6); if (a < 1) return; add('fil:' + p.id, 'portaret', 'filho', { n: p.first, a: B.anos(a), o: p.g === 'f' ? 'a' : 'o' }, { b: bu(p, a), mo: ['#c79564', '#e9e2d4', '#14a39a', '#e0a92e'][i % 4], r: i % 2 ? 3 : -3 }, 80 - i * 4, p.first, nasc(G, p) + a, `o retrato de ${p.first}`); });
  if (kids[0] && ate - nasc(G, kids[0]) < 40) add('sap', 'sapatinho', 'sapatinho', { n: kids[0].first }, {}, 46, `O sapatinho de ${kids[0].first}`, nasc(G, kids[0]));
  const netos = G.npcs.filter(p => p.rel === 'neto' && nasc(G, p) <= ate - 1);
  if (netos.length) { const p = netos[0], a = Math.min(idadeEm(G, p, ate), 6); add('net', 'portaret', 'filho', { n: p.first, a: B.anos(Math.max(1, a)), o: p.g === 'f' ? 'a' : 'o' }, { b: bu(p, a), mo: '#e0a92e', r: 2 }, 66, p.first, nasc(G, p) + a, `o retrato de ${p.first}`); }
  if (ate - G.birthYear >= 18) { const ps = G.npcs.filter(p => ['mae', 'pai'].includes(p.rel) && p.alive === false && (p.deathYear ?? s.h0 ?? G.year) <= ate).slice(0, 2); if (ps.length) add('pais', 'foto', 'pais', { R: cap(ps.length > 1 ? (ps.every(p => p.g === 'f') ? 'suas mães' : 'seus pais') : ps[0].rel === 'mae' ? 'sua mãe' : 'seu pai') }, { p: ps.map(p => bu(p, 45)), fu: '#e6dcc6', mo: '#8a5a34' }, 82, junta(ps.map(p => p.first)), null, `a foto de ${junta(ps.map(p => p.first))}`); }
  // estudo
  M.forEach(m => { const q = /^Formou-se em (.+?)(?: com .*)?$/.exec(m.t); if (q && !/ensino/i.test(q[1])) add('dip:' + m.year, 'diploma', 'diploma', { c: q[1], y: m.year }, { c: ['#c9303c', '#2f6fd6', '#2a8f4c'][hash(q[1]) % 3] }, 70, `O diploma de ${q[1]}`, m.year); else if (/^Concluiu o mestrado|^Defesa .*aprovada|doutorad/i.test(m.t)) add('dip2:' + m.year, 'diploma', 'diploma', { c: /dout|tese/i.test(m.t) ? 'doutorado' : 'mestrado', y: m.year }, { c: '#8e4fd0', mo: '#3a3643' }, 68, /dout|tese/i.test(m.t) ? 'O diploma do doutorado' : 'O diploma do mestrado', m.year); });
  { const q = acha(/^Formou-se no Ensino Médio/); if (q && !out.some(o => o.k === 'diploma')) add('dipm', 'diploma', 'escola', { y: q[0].year }, { c: '#2f6fd6' }, 44, 'O diploma do Ensino Médio', q[0].year); }
  // troféus, bola e gramado
  { const q = acha(/^CAMPE(ÃO|Ã) DO MUNDO/); if (q) add('mundo', 'taca', 'mundo', { y: q[0].year }, { p: 1 }, 97, 'A Copa do Mundo', q[0].year); }
  { const q = acha(/Bola de Ouro/); if (q) add('bola', 'bola', 'bola', { y: q[0].year }, {}, 96, 'A Bola de Ouro', q[0].year); }
  seguro(() => { const tr = (Array.isArray(G.trophies) ? G.trophies : []).filter(x => (x.year ?? 0) <= ate); const l = B.sys.hobbies2.top(Object.assign({}, G, { trophies: tr }), 6); l.slice(0, 5).forEach((x, i) => { const md = /medalh/i.test(x.n) || x.icon === '🏅' || x.icon === '🥇' || x.icon === '🥈' || x.icon === '🥉'; add('tro:' + hash(x.n + x.year), md ? 'medalha' : 'taca', md ? 'medalha' : 'taca', { n: x.n, y: x.year }, { p: x.p || 1 }, 72 - i * 5, x.n, x.year, `${md ? 'a medalha' : 'o troféu'} “${x.n}”`); }); });
  seguro(() => { if (!G.ft || !(G.ft.cid || G.career && G.career.fb)) return; const c = B.sys.futebol.club(G.ft.cid || (G.career.fb || {}).club); if (!c || !c.a) return; const q = acha(/futebol|jogador|profissional|clube|base d/i); add('camisa', 'camisa', 'camisa', { n: c.n, nu: G.ft.num || 10 }, { t: [c.a, c.b], nu: G.ft.num || 10 }, 78, `A camisa ${G.ft.num || 10}`, q ? q[0].year : null); if (Array.isArray(G.ft.fig) && G.ft.fig.length && agora) add('figu', 'figu', 'figu', {}, {}, 40, 'O álbum de figurinhas', null); });
  seguro(() => { const tm = B.sys.time.team(G); if (!tm) return; const c = B.sys.futebol.club(tm); if (c && ate - G.birthYear >= 6) add('flam', 'flamula', 'flamula', { n: c.n }, { t: [c.a, c.b] }, 38, `A flâmula ${/^(Soc|Assoc|Port)/.test(c.n) ? 'da' : 'do'} ${c.n}`, null); });
  // palco
  seguro(() => { const mu = G.career && G.career.music; if (!mu) return; const S2 = B.sys.musica, ds = ((G.mu && G.mu.d) || []).filter(d => (d.y ?? 0) <= ate).slice().sort((a, b) => (b.h ? 1 : 0) - (a.h ? 1 : 0) || b.y - a.y); const oq = M.filter(m => /^Lançou o (hit|álbum) [“"]/.test(m.t)); if (ds.length) ds.slice(0, 2).forEach((d, i) => add('dis:' + d.k, 'disco', 'disco', { n: d.t, y: d.y }, i || lite || !agora ? { m: d.h ? 'o' : 'p' } : { svg: seguro(() => String(S2.capaDisco(d, true, G)).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, ''), '') }, 86 - i * 6, `“${d.t}”`, d.y, `o disco “${d.t}”`)); else oq.slice(-2).forEach((m, i) => { const n = /[“"](.+?)[”"]/.exec(m.t); add('dis:' + m.year, 'disco', 'disco', { n: n ? n[1] : 'O disco', y: m.year }, { m: i ? 'p' : 'o' }, 84 - i * 6, n ? `“${n[1]}”` : 'O disco', m.year, n ? `o disco “${n[1]}”` : 'o disco'); }); if (ds.length || oq.length) add('mic', 'mic', 'mic', {}, {}, 42, 'O microfone', null); });
  seguro(() => { const CN = B.sys.cinema, l = CN.obras(G).filter(o => o.ano <= ate && o.q >= 0).sort((a, b) => (b.premio ? 100 : 0) + b.q - (a.premio ? 100 : 0) - a.q); l.slice(0, 2).forEach((o, i) => add('car:' + hash(o.t + o.ano), 'cartaz', 'cartaz', { n: o.t, y: o.ano, p: o.papel === 'figuração' ? '' : lcf(String(o.desc || '')).slice(0, 70) }, i || lite || !agora ? { s: hash(o.t), b: eu(G, o.ano) } : { svg: seguro(() => idUnico(B.cartaz.svg(CN.dados(G, o.w))), '') }, 88 - i * 6, `“${o.t}”`, o.ano, `o cartaz de “${o.t}”`)); });
  { const q = acha(/Troféu Bobo de Ouro|Bobo de Ouro/); if (q) add('bobo', 'bobo', 'bobo', { y: q[0].year }, {}, 90, 'O Troféu Bobo de Ouro', q[0].year); }
  { const l = M.filter(m => /^Ganhou a Placa/i.test(m.t)); if (l.length) { const m = l[l.length - 1]; add('placa', 'placa', 'placa', { y: m.year }, { m: /diamante/i.test(m.t) ? 'diamante' : /ouro/i.test(m.t) ? 'ouro' : 'prata' }, 76, 'A placa do BoboTube', m.year); } }
  // poder e farda
  { const q = acha(/^Passou a faixa presidencial|^(Ree|E)leit[oa] president[ea]( da República| do Brasil)?$/); if (q) add('faixa', 'faixa', 'faixa', { y: q[0].year }, { b: eu(G, q[0].year) }, 98, 'O retrato oficial', q[0].year); }
  seguro(() => { if (!G.pl) return; const h = (G.pl.h || []); if (h.length) add('sant', 'santinho', 'santinho', { y: h[0].y ?? h[0].y0 ?? ate }, { b: eu(G, Math.min(ate, h[0].y ?? h[0].y0 ?? ate)), nu: String(10 + hash(s.s + 'n') % 89) }, 48, 'O santinho de campanha', null); if (G.pl.es && G.pl.es.y <= ate) add('estat', 'busto', 'busto', { nz: G.pl.es.nz }, { b: eu(G, G.pl.es.y), nz: G.pl.es.nz ? 1 : 0 }, 73, 'A miniatura da estátua', G.pl.es.y); });
  { const q = acha(/^Serviu o Exército|condecora|Medalha .*(Exército|militar|bravura|mérito)/i); if (q) add('mil', 'medmil', 'medmil', { y: q[0].year }, {}, 54, 'A medalha militar', q[0].year); }
  // pacotes que podem ou não estar no jogo: tudo sai dos momentos que eles gravam
  M.forEach(m => { const q = /^Ganhou (o ouro|a prata|o bronze) .* nas Olimpíadas (.+)$/.exec(m.t); if (q) add('oli:' + m.year, 'olimp', 'olimp', { l: q[2], y: m.year }, { p: { o: { ouro: 1, bronze: 3 }, a: { prata: 2 } }[q[1][0]][q[1].slice(2)] || 1 }, 96, 'A medalha de ' + q[1].slice(2), m.year); });
  { const q = acha(/^Amarrou a faixa preta/); if (q) add('faixap', 'faixap', 'faixap', {}, {}, 68, 'A faixa preta', q[0].year); }
  { const q = acha(/^Foi campe(?:ão|ã) do Carnaval com (o|a) (.+)$/); if (q) add('samba', 'flamula', 'samba', { y: q[0].year }, { t: seguro(() => { const e = B.sys.cvTxt.ESC.find(e => e.n === q[1][2]); return e && e.c1 ? [e.c1, e.c2] : null; }) || ['#8e2f8f', '#ffd23f'] }, 71, `A flâmula d${q[1][1]} ${q[1][2]}`, q[0].year); }
  { const q = acha(/^Pus (?:o|a) (.+) na parede da sala$/); if (q) add('caram', 'caram', 'caramelo', { n: q[1][1] }, {}, 60, q[1][1], q[0].year, 'a foto de ' + q[1][1]); }
  { const q = acha(/^Abriu (?:o MEI |a própria empresa \()?((?=[A-ZÀ-Ú“"]).+?)\)?$/); if (q && !/ em sociedade |Karaokê do Quarto/.test(q[1][1])) add('nota1', 'nota1', 'nota1', { n: q[1][1], y: q[0].year }, {}, 47, 'A primeira nota', q[0].year); }
  seguro(() => { const LN = B.sys.lendas, f = (G.ln && G.ln.f) || []; let b = null; for (const id of f) { const d = LN.DEF[id]; if (!d || !d.obj) continue; const m = M.find(x => x.t === (d.m || d.n)); if (m && (!b || d.r >= b.d.r)) b = { d, m }; } if (b) add('lenda', 'redoma', 'lenda', { C: cap(b.d.obj[1]) }, {}, 73, 'A lembrança sem explicação', b.m.year); });
  // golpes de sorte e de azar: uma linha da vida, um objeto
  const UM = [[/^Emoldurou o bilhete premiado/, 'bilhete', 'bilhete', 88, 'O bilhete lavado'], [/fóssil de dinossauro/, 'fossil', 'fossil', 79, 'O fóssil do quintal'], [/cartola mágica/, 'cartola', 'cartola', 77, 'A cartola do Astolfini'], [/cápsula do tempo/, 'capsula', 'capsula', 45, 'A cápsula do tempo'], [/^Venceu o MasterBobo/, 'chef', 'chef', 80, 'O chapéu do MasterBobo'], [/^Venceu o Bobo Brother/, 'olho', 'olho', 85, 'O troféu do Bobo Brother'], [/^Coroad|^Foi coroad/, 'coroa', 'coroa', 91, 'A coroa de passeio'], [/^Pisou em Marte|^Voltou de Marte/, 'pedra', 'marte', 93, 'A pedra de Marte'], [/^Fugiu da prisão (cavando|com uma colher)/, 'colher', 'colher', 87, 'A colher da fuga'], [/^Guardou a maleta/, 'maleta', 'maleta', 57, 'A maleta'], [/^(Pulou|Saltou) de paraquedas/, 'para', 'para', 63, 'A foto do salto'], [/pipa mais alta do bairro/, 'pipa', 'pipa', 58, 'A pipa campeã'], [/^Quitou a casa/, 'quitado', 'quitado', 65, 'O último boleto'], [/^Vendeu a casa da família/, 'casinha', 'casinha', 64, 'A casa da família']];
  for (const [re, k, tk, w, tt] of UM) { const q = acha(re); if (q) add(k, k, tk, { y: q[0].year }, k === 'para' ? { b: eu(G, q[0].year) } : {}, w, tt, q[0].year); }
  { const q = acha(/^Foi ao espaço|^Morou na Estação Espacial|^Pisou na Lua|^Partiu para Marte|^Pisou em Marte/); if (q && G.space) { add('patch', 'patch', 'patch', { y: q[0].year }, { m: acha(/Marte/) ? 1 : 0 }, 81, 'O emblema da missão', q[0].year); add('capac', 'capacete', 'capacete', {}, {}, 69, 'O capacete da missão', q[0].year); } }
  { const q = acha(/^Fundou a cervejaria (.+)$/); if (q) add('garrafa', 'garrafa', 'garrafa', { n: q[1][1] }, {}, 59, `A garrafa nº 1 da ${q[1][1]}`, q[0].year); }
  { const l = M.filter(m => /^Resolveu o mistério: /.test(m.t)); if (l.length) { const m = l[l.length - 1], n = m.t.replace(/^Resolveu o mistério: /, '').replace(/[.“”"]/g, ''); add('cort', 'cortica', 'cortica', { n }, {}, 71, 'O quadro de cortiça', m.year); if (l.length > 1) add('lupa', 'lupa', 'lupa', {}, {}, 39, 'A lupa', m.year); } }
  seguro(() => { const q = M.filter(m => /^Virou best-seller com|^Publicou o livro|^Lançou o livro/.test(m.t)).pop(), l = ((G.lv && G.lv.b) || []).filter(b => b.st === 'pub' && (b.py ?? b.y) <= ate).sort((a, b) => (b.q || 0) - (a.q || 0)); const n = l[0] ? l[0].t : q ? (/[“"](.+?)[”"]/.exec(q.t) || [])[1] : null; if (n) add('meulivro', 'livro', 'livrop', { n }, { s: hash(n) }, 67, `“${n}”`, l[0] ? l[0].py ?? l[0].y : q.year, `o livro “${n}”`); });
  if (G.spy && G.spy.on !== false && seguro(() => Object.keys(G.spy).length > 0 && /agente|espi/i.test(JSON.stringify(M.map(m => m.t))), false)) add('espi', 'oculosx', 'oculosx', {}, {}, 43, 'Os óculos escuros', null);
  // viagens
  { const vs = M.filter(m => /^Viajou (pra|para|pro|com)|^Viagem|^Mochil|^Intercâmbio|^Realizou a viagem|^Primeira viagem/.test(m.t)), us = new Set(); vs.slice().reverse().forEach((m, i) => { let n = m.t.replace(/^Viajou (pra|para|pro)( as| os| o| a)? /, '').replace(/^Realizou a viagem dos sonhos: /, '').replace(/ \(.*?\)/, '').replace(/[.!]$/, ''); if (/^Viajou com/.test(n)) n = 'Estrada ' + n.slice(7); if (n.length > 42 || us.has(n) || us.size >= 4) return; us.add(n); const l = lug(m.t); if (us.size % 2 === 1) add('via:' + m.year, 'viagem', 'viagem', { n: cap(n), y: m.year }, { l, b: eu(G, m.year) }, 60 - us.size * 6, cap(n), m.year, 'a foto da viagem'); else add('via:' + m.year, 'mini', 'mini', { n, y: m.year }, { l: l === 'praia' ? 'praia' : l }, 47, 'A lembrancinha de viagem', m.year); }); }
  // família grande, bichos que já foram, relíquias
  seguro(() => { const f = (((G.ar || {}).s || {}).ft || []).filter(x => x.y <= ate).pop(); if (f && f.q && f.q.length > 1) add('turma', 'turma', 'turma', { y: f.y, l: f.l || 'família' }, { l: lug(String(f.l || 'praia')), p: f.q.slice(0, 13).map(x => decAv(String(x[1] || 'm0000000'), x[2] || 30)) }, 92, 'O encontrão da família', f.y, 'a foto do encontrão'); });
  G.npcs.filter(p => p.rel === 'pet' && p.alive === false && (PSP[p.species] || /Papagaio|Calopsita|Porquinho|Furão|Capivara/i.test(p.species || '')) && (p.deathYear ?? ate) <= ate && ate - (p.deathYear ?? ate) < 45).slice(-2).forEach((p, i) => add('urna:' + p.id, 'urna', 'urna', { n: p.first, y: p.deathYear ?? ate, a: B.anos(p.age || 1), g: p.g }, { c: ['#5f8fa8', '#a8705f', '#7a9a5f'][hash(p.id) % 3] }, 62 - i * 8, p.first, p.deathYear, `a urna de ${p.first}`));
  const RK = { relogio: 'relogio', anel: 'anel', coxinha: 'coxinha', caderno: 'caderno', violao: 'violao', radio: 'radio', terco: 'terco', espada: 'espada', costura: 'costura', panela: 'panela', foto: 'fotopb', chapeu: 'chapeu', moeda: 'moeda', bule: 'bule', lps: 'lps', xp_ilha: 'sapatinho', xp_trem: 'maleta', xp_balao: 'fotopb', xp_rio: 'chapeu', xp_caverna: 'pedra', xp_museu: 'fossil' };
  seguro(() => { B.sys.heirloom.list(G).slice(0, 4).forEach((r, i) => { const h = Array.isArray(r.story) ? r.story[r.story.length - 1] : ''; add('rel:' + r.id, (r.ob && D.OB[r.ob] ? r.ob : RK[r.k]) || 'caderno', 'relicario', { t: cap(r.n), s: String((typeof h === 'string' && h.length > 8 ? h : h && h.t) || `Está na família desde ${r.y0}.`).replace(/^\d{4} · /, '') }, {}, 75 - i * 6, cap(r.n), r.y0, r.nl ? `${r.a || 'o'} ${r.nl}` : null); }); });
  // música de quarto, robô, coisas do futuro
  const sk = G.skills || {}, ag = ate - G.birthYear;
  if (sk.violao > 0 && !vistos.has('rel:v')) add('violao', 'violao', sk.violao < 25 ? 'violao0' : 'violao', {}, { po: sk.violao < 25 ? 1 : 0 }, 61, sk.violao < 25 ? 'O violão parado' : 'O seu violão', null); else if (ag >= 20 && hash(s.s + 'vi') % 4 === 0) add('violao', 'violao', 'violao0', {}, { po: 1, c: '#b5713a' }, 36, 'O violão que você nunca aprendeu', null);
  if (sk.piano > 15) add('teclado', 'teclado', 'teclado', {}, {}, 55, 'O teclado', null);
  if (sk.bateria > 15) add('bateria', 'bateria', 'bateria', {}, {}, 56, 'A bateria', null);
  if (agora) {
    seguro(() => { const r = B.sys.futuro.robo(G); if (r) add('robo', 'robo', 'robo', { n: r.n, a: B.anos(Math.max(1, G.year - r.y)), h: r.c < 28 ? -1 : 0 }, { hu: r.c < 28 ? -1 : 0, c: ['#8fd0d6', '#f2b8a0', '#b9c98a', '#c5b3e6'][hash(r.n) % 4], av: hash(r.n) % 2 }, 89, r.n, r.y, `o robô ${r.n}`); });
    if (seguro(() => B.sys.futuro.viva('cadeira', G), false)) add('cadroupa', 'cadeira', 'cadeira', {}, {}, 52, 'A Cadeira de Roupa', null);
    if (G.hm && G.hm.obra || acha(/obra infinita/)) add('obra', 'obra', 'obra', {}, {}, 83, 'A obra', null);
    if (seguro(() => B.sys.sitio.tem(G), false)) add('pote', 'pote', 'pote', { n: seguro(() => G.si.nm, '') }, { c: ['#e0702e', '#8e2f5a', '#d9a52e'][hash(s.s) % 3] }, 50, 'O doce do sítio', null);
    for (const a of G.assets || []) { if (/Quadro de artista/i.test(a.name)) add('arte', 'arte', 'arte', {}, {}, 87, 'O quadro famoso', null); else if (/NFT/i.test(a.name)) add('nft', 'nft', 'nft', {}, {}, 51, 'O macaco digital', null); else if (/^Bicicleta/i.test(a.name)) add('bici', 'bici', 'bici', { n: a.name }, { c: ['#14a39a', '#d0312d', '#4d7cfe'][hash(a.name) % 3] }, 49, a.name, null, 'a ' + lcf(a.name)); }
    const pq = kids.filter(p => p.alive && !p.away && p.age <= 9 && p.age >= 1); if (pq.length && C.daSala(lugar(G).t)) add('brinq', 'brinq', 'brinq', { n: pq[pq.length - 1].first }, {}, 58, 'Os brinquedos espalhados', null);
    if (G.me.age >= 82) add('andador', 'andador', 'andador', {}, {}, 53, 'O andador', null);
    petsC(G).forEach(p => { if (p.species === 'Peixe') add('aqua', 'aquario', 'aquario', { n: p.first }, { c: ['#ff8a3d', '#4d9cfe', '#ffc83d'][hash(p.id) % 3] }, 82, p.first, null, `o aquário de ${p.first}`); else if (p.species === 'Papagaio') add('gaio', 'gaiola', 'gaiola', { n: p.first }, {}, 82, p.first, null, `a gaiola de ${p.first}`); });
  }
  // coisas de quarto: criança e adolescente têm manias antes de ter história
  if (ag < 18 || (agora && onde(G) === 'pais')) { const h = hash(s.s + 'mania'), jv = ag >= 12; if (ag >= 3) { add('desk', 'mural', 'mural', {}, { s: h % 5 }, jv ? 12 : 57, 'Os seus desenhos', null); if (h % 2) add('bolak', 'bolaf', 'bolaf', {}, {}, 41, 'A bola', null); if (!jv) add('brink', 'brinq', 'brinq', { n: G.me.first }, {}, 37, 'Os seus brinquedos', null); } if (jv) { add('banda', 'cartaz', 'banda', { n: ['Os Sem Sinal', 'Banda Larga', 'Ninguém Perguntou', 'Domingo à Noite'][h % 4], y: G.birthYear + 13 }, { s: h }, 35, 'O pôster da banda', null); if (h % 3 === 0) add('skt', 'skate', 'bici', { n: 'O skate' }, {}, 34, 'O skate', null); } }
  // o que veio de quem veio antes
  if (s.h0 == null || ate >= s.h0) s.hr.forEach((r, i) => add('her:' + i, r.k, 'herdado', { de: r.de, s: r.s }, r.o, 94 - i * 3, r.t, null, r.n));
  if (G.prison && agora) return cela(G, out, add, M);
  return out;
};
// na cela só entra o que cabe numa parede de concreto
const cela = (G, l, add, M) => { const L = []; const ps = G.npcs.filter(p => p.alive && ['filho', 'conjuge', 'mae', 'pai', 'namorado', 'irmao', 'amigo'].includes(p.rel) && p.bond > 35).sort((a, b) => b.bond - a.bond).slice(0, 2); const v = l.filter(o => o.k === 'viagem').slice(0, 1); const n0 = l.length; ps.forEach((p, i) => add('cph:' + p.id, 'foto', 'carta', { n: p.first }, { p: [bu(p, p.age)], mo: '#f4f1ea' }, 90 - i, p.first, null)); add('cmu', 'mural', 'muralp', {}, { s: hash(G.me.first) % 5 }, 70, 'Os desenhos do correio', null); add('cli', 'livro', 'livroc', {}, { s: 2 }, 60, 'O livro da biblioteca', null); add('cca', 'caderno', 'caderno', {}, {}, 58, 'O caderno', null); return l.slice(n0).concat(v); };
const idUnico = svg => String(svg).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/(id="|url\(#|href="#)([\w-]+)/g, '$1cz$2');

// ---------- geladeira, chinelos, marcas ----------
const geladeira = (G, ate = G.year) => {
  const l = [], s = st(G); const ks = G.npcs.filter(p => ['filho', 'neto'].includes(p.rel) && p.alive !== false).map(p => ({ p, a: idadeEm(G, p, ate) })).filter(x => x.a >= 3 && x.a <= 12).sort((a, b) => a.a - b.a);
  if (G.me.age < 12 && ate >= G.year && G.me.age >= 3) ks.push({ p: G.me, a: G.me.age });
  const dz = B.sys.atelie && B.sys.atelie.naGeladeira && B.sys.atelie.naGeladeira(G, ate); if (dz) { l.push({ k: 'des', id: 'gdz', dz: dz.d, v: 0, s: 1, n: G.me.first, a: B.anos(dz.a), eu: true }); const i = ks.findIndex(x => x.p === G.me); if (i >= 0) ks.splice(i, 1); } // o desenho de verdade, feito com o dedo
  ks.slice(0, dz ? 2 : 3).forEach(({ p, a }) => l.push({ k: 'des', id: 'gd:' + p.id, v: hash(p.id + (ate >> 1)) % 5, s: hash(p.id + ate), n: p.first, a: B.anos(a), eu: p === G.me }));
  (G.moments || []).filter(m => m.year <= ate && /^Viajou (pra|para|pro) /.test(m.t)).slice(-3).forEach((m, i) => { const n = m.t.replace(/^Viajou (pra|para|pro)( as| os| o| a)? /, '').replace(/ \(.*?\)/, ''); l.push({ k: 'ima', id: 'gi:' + m.year, v: lug(m.t), n }); });
  l.push({ k: 'bol', id: 'gb' }); return l;
};
const CHIN = ['#ff5a4e', '#4d7cfe', '#14a39a', '#ffb627', '#8e5cf0', '#f2709c', '#5b8f3f', '#e07b39'];
const chinelos = (G, L) => { const l = [{ c: CHIN[hash(st(G).s + 'ch') % 8], q: G.me.age < 12 ? 0.72 : 1, t: G.me.age > 68 ? 1 : 0 }]; morando(G, L.t).slice(0, 5).forEach(p => l.push({ c: CHIN[hash(p.id + 'c') % 8], q: p.age < 12 ? 0.68 : 1, t: p.age > 68 ? 1 : 0 })); const v = viuvo(G); if (v) l.push({ c: CHIN[hash(v.id + 'c') % 8], q: 1 }); return l; };
const viuvo = G => G.npcs.find(p => p.alive === false && p.rel === 'conjuge' && p.deathYear != null && G.year - p.deathYear <= 4);
const marcasDe = (G, y0, y1) => { // [{ p, c, h: [[idade, cm, ano]] }]
  const l = []; const ks = G.npcs.filter(p => p.rel === 'filho').concat(G.npcs.filter(p => p.rel === 'neto').slice(0, 3)); ks.forEach(p => { const n = nasc(G, p), mo = p.alive === false ? (p.deathYear ?? y1) : 1e9, h = []; for (let a = 3; a <= 17; a++) { const y = n + a; if (y >= y0 && y <= y1 && y <= mo && y <= G.year) h.push([a, cm(p, a), y]); } if (h.length) l.push({ p, c: CMAR[hash(p.id) % 7], h }); });
  const us = new Set(); l.forEach((m, i) => { let k = 0; while (us.has(m.c) && k < 7) { m.c = CMAR[(CMAR.indexOf(m.c) + 1) % 7]; k++; } us.add(m.c); }); return l;
};
const nmin = G => { const s = st(G); return s.bt ?? s.ky ?? G.year; };

// ======================================================================
// MONTAR A CENA
// ======================================================================
const fantasma = G => { const m = (G.moments || []).find(x => /^Divide a casa com o fantasma (.+)$/.test(x.t)); return m ? m.t.replace(/^Divide a casa com o fantasma /, '') : ''; };
const visivel = (G, l) => { const s = st(G); return l.filter(o => !s.x[o.id]).sort((a, b) => (s.t.includes(b.id) ? 200 : 0) + b.w - (s.t.includes(a.id) ? 200 : 0) - a.w); };
const dadosCena = C.dados = (G = B.G, o = {}) => {
  const s = st(G), L = o.L || lugar(G), pz = o.pz || pecas(G, L), prov = o.prov, H = visivel(G, historia(G, G.year, o.lite));
  const q = (s.p.quadro || []).slice(0, MAXQ[L.t] || 2).map(x => x[0]), e = (s.p.enfeite || []).slice(0, MAXE[L.t] || 2).map(x => x[0]);
  const par = s.p.parede && !['cela', 'cabine', 'sem'].includes(L.t) ? s.p.parede[0] : L.par, parA = s.p.parede ? idade(G, s.p.parede[1]) : Math.min(12, idade(G, s.ky));
  const d = { t: L.t, par, parA, piso: L.piso, pisoC: L.pisoC, vista: L.vista, hr: o.hr || 0, sd: hash(s.s + (s.k || '')) % 9999 + 1, tv: L.tv, mad: L.mad, pilar: L.pilar, pz, quadro: L.t === 'cela' ? [] : q, enfeite: L.t === 'cela' ? [] : e, eu: bu(G.me, G.me.age), tm: corTime(G) };
  if (prov) { if (prov[0] === 'parede') { d.par = prov[1]; d.parA = 0; } else if (prov[0] === 'quadro') d.quadro = [prov[1]].concat(q.filter(x => x !== prov[1])).slice(0, MAXQ[L.t] || 2); else if (prov[0] === 'enfeite') d.enfeite = [prov[1]].concat(e.filter(x => x !== prov[1])).slice(0, MAXE[L.t] || 2); else d.pz = Object.assign({}, pz, { [prov[0]]: [prov[1], prov[2] || 0, prov[3] || ''] }); }
  const temGel = ['sala', 'quiti'].includes(L.t);
  d.ob = H.map(x => ({ id: x.id, k: x.k, o: s.qb[x.id] ? Object.assign({}, x.o, { qb: 1 }) : x.o }));
  if (!temGel && C.daSala(L.t)) { const g0 = geladeira(G).filter(x => x.k === 'des'); if (g0.length) d.ob.splice(Math.min(5, d.ob.length), 0, { id: 'muralc', k: 'mural', o: { s: (g0.find(x => !x.dz) || g0[0]).v } }); }
  if (temGel) { d.gel = geladeira(G); d.apx = !!(G.moments || []).find(m => /geladeira apaixonada/i.test(m.t)); }
  d.chin = chinelos(G, L); d.pets = (L.t === 'cela' ? [] : petsC(G)).map((p, i) => ({ s: bicho(p), c: hash(p.id) % 5, i: p.id })).filter(p => p.s);
  d.marcas = L.t === 'sala' ? marcasDe(G, nmin(G), G.year).map(m => ({ c: m.c, h: m.h.map(x => x[1]) })) : [];
  if (L.t === 'bebe' || L.t === 'crianca') { d.alt = []; for (let a = L.t === 'bebe' ? 1 : 2; a <= G.me.age; a++) d.alt.push(cm(G.me, a)); }
  if (L.t === 'cela') d.riscos = seguro(() => Math.max(0, Math.round(G.prison.served || 0)), 0);
  if (s.gz && L.t === 'sala' && (s.gz[2] || G.year - s.gz[0] < 6)) d.giz = { s: hash(s.gz[1]), m: s.gz[2] ? 1 : 0 };
  if (fantasma(G)) d.fant = 1 + hash(s.s) % 2;
  const cr = morando(G, L.t).filter(p => p.age < 10).length; d.bag = L.t === 'cabine' || L.t === 'cela' ? 0 : L.t === 'teen' ? 3 : Math.min(3, cr + (G.hm && G.hm.astral < 35 ? 1 : 0) + hash(s.s + G.year) % 2);
  return d;
};
const corTime = C.corTime = G => seguro(() => { const c = B.sys.futebol.club(B.sys.time.team(G)); return c && c.a ? [c.a, c.b] : null; }, null) || ['#1f8a4c', '#ffffff'];
let MEMO = { k: '', v: null };
const cena = C.cena = (G = B.G, o = {}) => { const d = dadosCena(G, o), k = JSON.stringify(d); if (MEMO.k === k) return MEMO.v; const v = D.cena(d); v.d = d; MEMO = { k, v }; return v; };

// ======================================================================
// TOCAR E OUVIR: uma frase por objeto
// ======================================================================
const anosTxt = n => (n < 1 ? 'menos de um ano' : B.anos(n));
const velho = (k, a, sd) => { const l = T.velho[k]; if (!l) return ''; const f = l.find(x => a >= x[0]); if (!f) return ''; const t = f[1][hash(sd + k) % f[1].length]; return t.replace('{a}', anosTxt(a)).replace('{A}', cap(anosTxt(a))); };
const pica = (l, sd) => l[hash(sd) % l.length];
const falaPeca = (G, k, e, extra) => {
  const s = st(G), q = T.peca(k, e.id), a = idade(G, e.y), dm = String(e.dm || ''), t = [];
  const es = ['g3', 'g2', 'g1', 'm', 'c', 's', 'r'].find(x => dm.includes(x)); const vq = velho(k, a, s.s);
  t.push(e.minha || e.id !== padrao(G, k, lugar(G).t) ? q.d : vq ? '' : q.d); if (es) t.push(pica(T.estrago[es], s.s + es)); else if (vq) t.push(vq);
  if (e.de) t.push(`Presente ${e.de === 'sua mãe' ? 'da' : 'de'} ${e.de}.`);
  if (s.od && extra && s.od[1] === e.id) { const p = B.npc(s.od[0]); if (p && p.alive && PARES.includes(p.rel)) t.push(pica(T.ODIO, p.id)({ n: p.first })); }
  return { t: q.veio && !e.minha ? T.SLOT[k][0] : q.n, s: t.filter(Boolean).join(' ') };
};
const irDecor = (k, i) => () => UI().push(viewDecor(k, i));
const fala = C.fala = (G, id) => {
  const s = st(G), L = lugar(G), p = (t, x, b) => ({ t, s: x, b: b || [] }), sd = s.s + G.year;
  if (SL1.includes(id)) { if (['cela'].includes(L.t)) return p('O beliche', pica(T.FIXO.camap, sd)); if (L.t === 'cabine') return p('Saco de dormir', T.FIXO.camae[0]); if (L.t === 'sem' && id === 'cama') return p('Colchão', T.FIXO.camas[0]); const e = emUso(G, id), f = falaPeca(G, id, e); if (id === 'cama' && !e.minha) f.s = pica(T.FIXO.cama, sd); const b = [['Trocar', irDecor(id)]]; if (['sofa', 'cortina', 'tapete', 'cama'].includes(id) && /[gcs]/.test(e.dm) && !/r/.test(e.dm)) b.unshift(['Remendar · ' + B.fmt(P(60)), () => remenda(id)]); return p(f.t, f.s, b); }
  if (/^q\d+$/.test(id) || /^e\d+$/.test(id)) { const k = id[0] === 'q' ? 'quadro' : 'enfeite', e = (s.p[k] || [])[+id.slice(1)]; if (!e) return p('', ''); const f = falaPeca(G, k, { id: e[0], y: e[1], dm: e[2], de: e[3], minha: true }, true); return p(f.t, f.s, [['Trocar', irDecor(k)], [k === 'quadro' ? 'Tirar da parede' : 'Guardar', () => { tira(G, k, +id.slice(1)); }]]); }
  if (id === 'janela') return p('A janela', pica(T.FIXO.janela[L.vista] || T.FIXO.janela.cid, sd));
  if (id === 'tv') return p('A televisão', pica(T.FIXO.tv, sd)); if (id === 'pc') return p('O computador', pica(T.FIXO.pc, sd)); if (id === 'lareira') return p('A lareira', pica(T.FIXO.lareira, sd)); if (id === 'painel') return p('O painel', pica(T.FIXO.painel, sd));
  if (id === 'chinelos') { const v = viuvo(G); return p('Os chinelos', v ? T.FIXO.chinelom({ n: v.first }) : L.t === 'cela' ? 'Um par só. Ninguém pediu emprestado.' : morando(G, L.t).length ? pica(T.FIXO.chinelos, sd) : 'Um par só, sempre no mesmo lugar. Quem mora sozinho pode deixar no meio do caminho.'); }
  if (id === 'regua') return p('A girafa', pica(T.FIXO.regua, sd) + ` Hoje: ${(cm(G.me, G.me.age) / 100).toFixed(2).replace('.', ',')} m.`);
  if (id === 'marcas') { const m = marcasDe(G, nmin(G), G.year), ult = m.map(x => { const h = x.h[x.h.length - 1]; return `${x.p.first}, ${(h[1] / 100).toFixed(2).replace('.', ',')} m aos ${h[0]}`; }); return p('O batente da porta', (m.length > 1 ? T.FIXO.marcas2({ n: junta(m.map(x => x.p.first)) }) : T.FIXO.marcas({ n: m[0].p.first })) + ' ' + cap(junta(ult)) + '.'); }
  if (id === 'riscos') { const n = seguro(() => Math.round(G.prison.served || 0), 0); return p('Os riscos na parede', T.FIXO.riscos({ n })); }
  if (id === 'fantasma') return p(fantasma(G), T.FIXO.fantasma({ n: fantasma(G) }));
  if (id === 'rabisco') { const n = s.gz ? s.gz[1] : ''; return p('Arte na parede', (s.gz && s.gz[2] ? T.FIXO.rabiscom : T.FIXO.rabisco)({ n }), s.gz && !s.gz[2] ? [['Pôr moldura · ' + B.fmt(P(45)), () => { if (!B.pay(P(45))) return semGrana(P(45)); s.gz[2] = 1; toca(G); return { toast: `A arte de ${n} ganhou moldura`, icon: '🖼️' }; }], ['Limpar', () => { delete s.gz; toca(G); return { toast: 'Saiu quase tudo', icon: '🧽' }; }]] : []); }
  if (id === 'gel') return p('Bilhete na geladeira', bilhete(G));
  if (/^g[dib]/.test(id)) { const g = geladeira(G).find(x => x.id === id); if (!g) return p('A geladeira', bilhete(G)); const tk = { des: g.eu ? 'meudes' : 'des', ima: 'ima', bol: 'bol' }[g.k]; return p({ des: 'Desenho na geladeira', ima: 'Ímã de viagem', bol: 'O boleto' }[g.k], pica(T.OB[tk], id + s.s)({ n: g.n, a: g.a })); }
  if (id === 'gdz') { const g = G.dz && G.dz.gl; return p('O seu desenho', g ? `Aos ${B.anos(g.a)}, você desenhou isto. ${g.v[0][1]} garante: “${g.v[0][2]}”.${g.rp ? '' : ' Ninguém perguntou o que era.'}` : '', [['Ver de perto', () => B.ui.push(B.sys.atelie.viewGeladeira)]]); }
  if (/^dz:/.test(id)) { const h = historia(G, G.year, true).find(x => x.id === id), o = G.dz && G.dz.ob.find(x => 'dz:' + x.i === id); return h && o ? p(h.t, h.s, [['Ver de perto', () => B.ui.push(B.sys.atelie.viewObra(o.i))], ['Tirar da parede', () => { o.on = 'g'; toca(G); return { toast: 'Voltou para o ateliê', icon: '🎨' }; }]]) : p('', ''); }
  if (id === 'fj') { const h = historia(G, G.year, true).find(x => x.id === id); return h ? p(h.t, h.s, [['Cuidar', () => B.sys.planta.abre()]]) : p('', ''); }
  if (id === 'muralc') return p('Desenhos da família', pica(T.OB.mural, s.s));
  if (/^pet/.test(id)) { const x = B.npc(id.slice(3)); return x ? p(x.first, pica(x.g === 'f' ? T.PETF : T.PET, x.id + G.year)(x)) : p('', ''); }
  const h = historia(G, G.year, true).find(x => x.id === id); if (!h) return p('', '');
  const b = L.t === 'cela' || L.t === 'cabine' ? [] : [['Guardar na caixa', () => { s.x[id] = 1; s.t = s.t.filter(x => x !== id); toca(G); return { toast: 'Foi para a caixa', icon: '📦' }; }]];
  return p(h.t, h.s + (s.qb[id] ? ` Colado desde ${s.qb[id]}.` : ''), b);
};
const semGrana = v => ({ t: `Faltou dinheiro: sai por ${B.fmt(v)}. A sala continua como está, e ela entende.`, icon: '💸', nolog: true, keep: true });
const toca = G => { st(G).u = G.year; };
const bilhete = G => {
  const s = st(G), L = lugar(G), y = G.year, m = morando(G, L.t), rb = seguro(() => B.sys.futuro.robo(G), null), B2 = T.BILHETE, h = hash(s.s + 'b' + y), op = [];
  const par = m.find(p => PARES.includes(p.rel)), kid = m.find(p => p.rel === 'filho' && p.age >= 6 && p.age < 18), mae = m.find(p => p.rel === 'mae') || m.find(p => p.rel === 'pai');
  if (par) op.push(['“' + B2.par[h % B2.par.length]({ eu: par.first[0] + '.' }) + '”', par]); if (kid) op.push(['“' + B2.filho[h % B2.filho.length] + '”', kid]); if (mae) op.push(['“' + B2.mae[h % B2.mae.length] + '”', mae]); if (rb) op.push(['“' + B2.robo[h % B2.robo.length] + '”', { first: rb.n }]);
  if (L.t === 'quartinho' && /república/i.test(L.n)) op.push(['“' + B2.republica[h % B2.republica.length] + '”', null]);
  if (!op.length) return '“' + B2.so[h % B2.so.length] + '” A letra é sua.';
  const [t, q] = op[(h >> 3) % op.length]; return q ? `${t} Assinado: ${q.first}.` : t;
};

// ======================================================================
// MEXER NAS PEÇAS
// ======================================================================
const MAXG = 14;
const guarda = (G, k, e) => { if (!e || T.peca(k, e[0]).veio || e[3] === 'sua mãe') return; const s = st(G); s.q.push([k, e[0], e[1], e[2] || ''].concat(e[3] ? [e[3]] : [])); if (s.q.length > MAXG) s.q.shift(); };
const poe = (G, k, e) => { // e = [id, ano, estrago, de]; devolve o que saiu
  const s = st(G), L = lugar(G); let saiu = null;
  if (k === 'quadro' || k === 'enfeite') { const l = s.p[k] || (s.p[k] = []), mx = (k === 'quadro' ? MAXQ : MAXE)[L.t] || 2; l.unshift(e); if (l.length > mx) { saiu = l.splice(mx)[0]; guarda(G, k, saiu); } } else { saiu = s.p[k] || null; if (k !== 'parede') guarda(G, k, saiu); s.p[k] = e; }
  return saiu;
};
const tira = (G, k, i) => { const s = st(G), l = s.p[k]; if (!l || !l[i]) return; guarda(G, k, l.splice(i, 1)[0]); if (!l.length) delete s.p[k]; toca(G); if (s.od && k === 'quadro') delete s.od; return { toast: 'Foi para o quartinho', icon: '📦' }; };
const remenda = k => { const G = B.G, s = st(G), e = s.p[k]; const v = P(60); if (!B.pay(v)) return semGrana(v); if (e) e[2] = String(e[2]).replace(/[gcs]\d?/g, '') + 'r'; toca(G); return { toast: 'Remendado', icon: '🧵' }; };
const astral = (G, n) => { const a = G.yr.acts, u = a.dc_ast || 0, m = Math.max(0, Math.min(n, 6 - u)); if (!m || !G.hm || typeof G.hm.astral !== 'number') return; a.dc_ast = u + m; G.hm.astral = B.clamp(G.hm.astral + m); };
const preco = (k, id) => P(T.peca(k, id).p);
const resp = G => { const ps = G.npcs.filter(p => p.alive && !p.away && ['mae', 'pai'].includes(p.rel)); return ps.find(p => p.rel === 'mae') || ps[0] || G.npcs.find(p => p.alive && p.rel === 'avo') || null; };
const guardaIgual = (s, k, id) => s.q.some(e => e[0] === k && e[1] === id);
const compra = (k, id) => {
  const G = B.G, s = st(G);
  if ((Array.isArray((s.p[k] || [])[0]) ? s.p[k].some(e => e[0] === id) : s.p[k] && s.p[k][0] === id)) return { t: 'Essa já está aí. Duas seria coleção.', icon: '🛋️', nolog: true, keep: true };
  const q = T.peca(k, id), v = preco(k, id), kid = G.me.age < 18; let paga = 'eu';
  if (kid && G.money < v) {
    if (G.me.age < 4) return { t: 'Você apontou e falou “dá”. Ninguém entendeu o quê.', icon: '👶', nolog: true, keep: true };
    const r = resp(G); if (!B.limit('dc_pede')) return { t: 'Já teve um pedido este ano. O próximo, só no aniversário.', icon: '🙅', nolog: true, keep: true };
    const f = { pobre: 0.35, media: 0.6, rica: 0.8, milionaria: 0.95 }[G.cls] || 0.6, caro = q.p > ({ pobre: 150, media: 500, rica: 3000, milionaria: 20000 }[G.cls] || 500);
    const quem = r ? { mae: 'Sua mãe', pai: 'Seu pai', avo: B.gp(r, 'Seu avô', 'Sua avó') }[r.rel] : 'Quem cuida de você';
    if (caro || !B.chance(f + ((r && r.bond) || 50) / 500)) return { t: B.freshPick('dc_nao', [`${quem} olhou o preço, olhou para você, e contou como era o quarto de quando era criança.`, `${quem} disse “vamos ver”. Você já sabe o que isso quer dizer.`, `${quem} perguntou se você já arrumou o que tem. A conversa mudou de rumo.`, `${quem} disse que no Natal. Não disse qual.`]), icon: '🙅', nolog: true, keep: true };
    paga = quem;
  } else if (!B.pay(v)) return semGrana(v);
  if (guardaIgual(s, k, id)) s.q = s.q.filter(e => !(e[0] === k && e[1] === id)); const saiu = poe(G, k, [id, G.year, '']); toca(G); astral(G, 2); if (B.used('dc_hap') < 3) { B.limit('dc_hap', 3); B.stat('hap', 1); }
  if (!kid && k === 'sofa' && !s.f1) { s.f1 = 1; if (!(G.moments || []).some(m => /primeiro sofá/i.test(m.t))) B.memory('Comprou o primeiro sofá que escolheu: ' + lcf(q.n), '🛋️'); }
  const nome = `“${q.n}”`; const pr = B.limit('dc_log');
  tela.prov = null;
  if (pr) B.log(paga === 'eu' ? `Você mexeu na casa: chegou ${nome}${saiu && !T.peca(k, saiu[0]).veio ? `, e “${T.peca(k, saiu[0]).n}” foi para o quartinho` : ''}.` : `${paga} topou: chegou ${nome} no seu quarto.`, 'cor');
  return { toast: paga === 'eu' ? `${q.n} chegou` : `${paga} topou`, icon: T.SLOT[k][1] };
};
const usa = i => { const G = B.G, s = st(G), e = s.q[i]; if (!e) return; s.q.splice(i, 1); poe(G, e[0], [e[1], e[2], e[3] || ''].concat(e[4] ? [e[4]] : [])); tela.prov = null; toca(G); return { toast: 'Voltou para a casa', icon: T.SLOT[e[0]][1] }; };
const doa = i => { const G = B.G, s = st(G), e = s.q[i]; if (!e) return; s.q.splice(i, 1); tela.prov = null; toca(G); B.karma && B.limit('dc_doa', 2) && B.karma(1); return { t: cap(pica(T.MUD.doa, e[1] + G.year)(`“${T.peca(e[0], e[1]).n}”`)), icon: '🎁', nolog: true, keep: true }; };
// faz a ação de um botão da cena e redesenha
const faz = async f => { const r = await f(); if (r && r.toast) { UI().toast(r.toast, r.icon); B.save(); UI().render(); UI().refresh(); } else if (r) await UI().act(() => r); else { B.save(); UI().refresh(); } };

// ======================================================================
// TELAS
// ======================================================================
const tela = C.tela = { hr: 0, prov: null, sel: null, slot: null };
const HRS = ['Dia', 'Tardinha', 'Noite', 'Chuva'];
const VTXT = { cid: 'para a cidade', mar: 'para o mar', roca: 'para o morro', neve: 'para a neve', jard: 'para o jardim', quin: 'para o quintal', muro: 'para o muro', orbita: 'para o planeta', marte: 'para Marte' };
const altCena = (G, c) => { const L = lugar(G), n = c.hits.filter(h => !SL1.includes(h.id)).length; return `${NOME[L.t]}: ${L.n}. Janela ${VTXT[L.vista] || ''}${c.d.pets.length ? `, com ${junta(petsC(G).slice(0, 3).map(p => p.first))}` : ''}. ${n} objetos para tocar.`; };
const rotulo = (G, id) => { if (SL1.includes(id)) return T.SLOT[id][0]; const F = { janela: 'Janela', tv: 'Televisão', pc: 'Computador', lareira: 'Lareira', painel: 'Painel', chinelos: 'Chinelos', regua: 'Régua de altura', marcas: 'Marcas de altura no batente', riscos: 'Riscos na parede', fantasma: 'Fantasma', rabisco: 'Desenho na parede', gel: 'Bilhete na geladeira', muralc: 'Desenhos da família', gb: 'Boleto' }; if (F[id]) return F[id]; if (/^gd/.test(id)) return 'Desenho na geladeira'; if (/^gi/.test(id)) return 'Ímã de viagem'; if (/^pet/.test(id)) { const p = B.npc(id.slice(3)); return p ? p.first : 'Bicho'; } const s = st(G); if (/^[qe]\d+$/.test(id)) { const k = id[0] === 'q' ? 'quadro' : 'enfeite', e = (s.p[k] || [])[+id.slice(1)]; return e ? T.peca(k, e[0]).n : ''; } const h = (rotulo.h || []).find(x => x.id === id); return h ? h.t : 'Objeto'; };
const botoes = (G, c) => { rotulo.h = historia(G, G.year, true); const l = c.hits.map(h => { const w = Math.max(30, h.w), a = Math.max(30, h.h); let x = h.x - (w - h.w) / 2, y = h.y - (a - h.h) / 2; x = Math.max(0, Math.min(D.W - w, x)); y = Math.max(0, Math.min(D.H - a, y)); return { id: h.id, x, y, w, h: a, z: w * a }; }).sort((a, b) => b.z - a.z); return l.map(h => `<button type="button" data-dc="${esc(h.id)}" aria-label="${esc(rotulo(G, h.id))}" style="left:${(h.x / 3.6).toFixed(2)}%;top:${(h.y / 3).toFixed(2)}%;width:${(h.w / 3.6).toFixed(2)}%;height:${(h.h / 3).toFixed(2)}%"></button>`).join(''); };
const dica = G => { const L = lugar(G), s = st(G); return L.t === 'cela' ? 'Toque no que você colou na parede.' : L.t === 'cabine' ? 'Tudo flutua. Toque no que passar.' : s.u ? 'Toque em qualquer coisa para saber a história dela.' : 'Sua casa, com as coisas que aconteceram com você. Toque em qualquer uma.'; };
const bloco = (G, o = {}) => { const c = cena(G, { hr: tela.hr }), L = lugar(G); return `<div class="dc"><div class="dc-c"><img src="${D.uri(c.svg)}" width="360" height="300" alt="${esc(altCena(G, c))}" decoding="async"><div class="dc-t">${botoes(G, c)}</div></div><div class="dc-f" aria-live="polite"><p>${esc(dica(G))}</p></div>${L.t === 'cabine' ? '' : `<div class="seg dc-h" role="group" aria-label="Hora do dia">${HRS.map((n, i) => (`<button type="button" data-dc-h="${i}" class="${i === tela.hr ? 'on' : ''}" aria-pressed="${i === tela.hr}">${n}</button>`)).join('')}</div>`}</div>`; };
const trocaImg = (im, svg) => { if (!im) return; const u = D.uri(svg), n = new Image(); let ok = false; const vai = () => { if (ok) return; ok = true; im.src = u; }; n.onload = vai; n.src = u; if (n.decode) n.decode().then(vai, vai); setTimeout(vai, 400); };
const liga = el => {
  const cx = el.querySelector('.dc'); if (!cx || cx._dc) return; cx._dc = 1; const G = B.G, f = cx.querySelector('.dc-f'), t = cx.querySelector('.dc-t'), im = cx.querySelector('.dc-c img');
  const abre = id => {
    const r = fala(G, id); if (!r.t && !r.s) return; t.querySelectorAll('.on').forEach(x => x.classList.remove('on')); const bt = [...t.children].find(x => x.dataset.dc === id); if (bt) bt.classList.add('on');
    f.innerHTML = `<h4>${esc(r.t)}</h4><p>${esc(r.s)}</p>${r.b.length ? `<div class="dc-b">${r.b.map((b, i) => `<button type="button" data-i="${i}">${esc(b[0])}</button>`).join('')}</div>` : ''}`;
    f.querySelectorAll('.dc-b button').forEach(b => { b.onclick = () => faz(r.b[+b.dataset.i][1]); }); if (B.sfx) seguro(() => B.sfx('tap'));
  };
  const reb = () => t.querySelectorAll('[data-dc]').forEach(b => { b.onclick = () => abre(b.dataset.dc); }); reb();
  cx.querySelectorAll('[data-dc-h]').forEach(b => { b.onclick = () => { tela.hr = +b.dataset.dcH; cx.querySelectorAll('[data-dc-h]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); const c = cena(G, { hr: tela.hr }); trocaImg(im, c.svg); t.innerHTML = botoes(G, c); reb(); }; });
};
// ---------- decorar ----------
const viewDecor = C.viewDecor = (k0) => {
  tela.prov = null; tela.sel = null; tela.slot = k0 || null;
  return () => {
    const G = B.G, s = st(G), L = lugar(G), sl = slotsDe(L.t); if (!sl.length) return { title: 'Decorar', items: [{ empty: 'Aqui a decoração é por conta da casa.' }] }; if (!sl.includes(tela.slot)) tela.slot = sl.includes('sofa') ? 'sofa' : sl[1] || sl[0]; const k = tela.slot, c = cena(G, { hr: 0, prov: tela.prov });
    const mult = k === 'quadro' || k === 'enfeite', atuais = mult ? (s.p[k] || []).map(e => e[0]) : [emUso(G, k).id], kid = G.me.age < 12, tm = !!seguro(() => B.sys.time.team(G), null);
    const meus = s.q.map((e, i) => ({ e, i })).filter(x => x.e[0] === k), cat = T.CAT[k].filter(x => (x[0] !== 'time' || tm) && !(k === 'cama' && L.t === 'asilo' && x[2] === 'k')).slice().sort((a, b) => (kid ? (b[2] === 'k') - (a[2] === 'k') : (a[2] === 'k') - (b[2] === 'k')));
    const sel = tela.sel, ig = (a, b) => a && a[0] === b[0] && a[1] === b[1];
    const mini = (id, q) => `<img src="${D.uri(D.miniatura(k, id, { tm: corTime(G), eu: bu(G.me, G.me.age) }))}" width="96" height="72" alt="" loading="lazy" decoding="async">`;
    const cards = meus.map(({ e, i }) => `<button type="button" class="dc-k${ig(sel, ['q', i]) ? ' on' : ''}" data-q="${i}">${mini(e[1])}<b>${esc(T.peca(k, e[1]).n)}</b><small>No quartinho</small></button>`).concat(cat.map(([id, n, gs, p]) => { const us = atuais.includes(id); return `<button type="button" class="dc-k${ig(sel, ['c', id]) ? ' on' : ''}${us ? ' us' : ''}" data-c="${id}">${mini(id)}<b>${esc(n)}</b><small>${us ? 'Na sua casa' : B.fmt(P(p))}</small></button>`; })).join('');
    let info; if (sel) { const id = sel[0] === 'q' ? (s.q[sel[1]] || [])[1] : sel[1], q = T.peca(k, id), us = sel[0] === 'c' && atuais.includes(id), men = G.me.age < 18 && G.money < P(q.p); info = `<h4>${esc(q.n)}</h4><p>${esc(q.d)}</p><div class="dc-b">${us ? '<button type="button" data-a="nada">Já está em casa</button>' : sel[0] === 'q' ? '<button type="button" class="pr" data-a="usa">Pôr de volta</button><button type="button" data-a="doa">Doar</button>' : `<button type="button" class="pr" data-a="compra">${men ? 'Pedir' : 'Comprar'} · ${B.fmt(P(q.p))}</button>`}<button type="button" data-a="sai">Desistir</button></div>`; } else info = `<p>${mult ? `Cabem ${(k === 'quadro' ? MAXQ : MAXE)[L.t] || 2} aqui. O mais antigo vai para o quartinho.` : 'Toque numa peça para ver como ela fica na sala.'}</p>`;
    return {
      title: C.daSala(L.t) ? 'Decorar a casa' : 'Decorar o quarto', top: `<div class="dc dc-d"><div class="dc-c"><img src="${D.uri(c.svg)}" width="360" height="300" alt="${esc('Prévia: ' + NOME[L.t])}" decoding="async"></div><div class="dc-s" role="group" aria-label="O que trocar">${sl.map(x => `<button type="button" data-s="${x}" class="${x === k ? 'on' : ''}" aria-pressed="${x === k}">${esc(T.SLOT[x][0])}</button>`).join('')}</div><div class="dc-f" aria-live="polite">${info}</div><div class="dc-g">${cards}</div></div>`, items: [],
      mount: el => {
        const cx = el.querySelector('.dc-d'); if (!cx) return; const g = cx.querySelector('.dc-g'), re = () => { tela.rol = g.scrollLeft; UI().refresh(); }; if (tela.rol && tela.rk === k) g.scrollLeft = tela.rol; tela.rk = k;
        cx.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { tela.slot = b.dataset.s; tela.prov = null; tela.sel = null; tela.rol = 0; UI().refresh(); }; });
        const sb = cx.querySelector('.dc-s .on'); if (sb && sb.scrollIntoView) seguro(() => { sb.parentElement.scrollLeft = sb.offsetLeft - 90; });
        cx.querySelectorAll('.dc-k').forEach(b => { b.onclick = () => { if (b.dataset.q != null) { const e = s.q[+b.dataset.q]; tela.sel = ['q', +b.dataset.q]; tela.prov = [k, e[1], idade(G, e[2]), e[3]]; } else { tela.sel = ['c', b.dataset.c]; tela.prov = atuais.includes(b.dataset.c) ? null : [k, b.dataset.c]; } re(); }; });
        cx.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { const a = b.dataset.a, q = tela.sel; tela.rol = g.scrollLeft; if (a === 'compra') { const r = faz(() => compra(k, q[1])); tela.sel = null; return r; } tela.sel = null; if (a === 'usa') return faz(() => usa(q[1])); if (a === 'doa') return faz(() => doa(q[1])); tela.prov = null; UI().refresh(); }; });
      }
    };
  };
};
// ---------- tudo o que a casa guarda ----------
const viewTudo = () => {
  const G = B.G, s = st(G), L = lugar(G), c = cena(G, { hr: 0 }), H = historia(G, G.year, true).filter(o => !(s.x[o.id] < 0)), na = new Set(c.hits.map(h => h.id)), vis = H.filter(o => na.has(o.id)), cx = H.filter(o => !na.has(o.id)).sort((a, b) => b.w - a.w);
  const li = (o, on) => ({ html: `<button type="button" class="dc-o" data-o="${esc(o.id)}"><img src="${D.uri(D.solto(o.k, o.o))}" width="56" height="56" alt="" loading="lazy"><span><b>${esc(o.t)}</b><small>${esc(o.s)}</small><em>${on ? 'Guardar na caixa' : 'Pôr na sala'}</em></span></button>` });
  return {
    title: 'O que a casa guarda', items: [].concat(vis.length ? [{ h: 'À vista', r: String(vis.length) }] : [], vis.map(o => li(o, true)), cx.length ? [{ h: 'Na caixa', r: String(cx.length) }, { note: 'O que não coube ou você guardou. Ao pôr na sala, outra coisa pode dar o lugar.' }] : [], cx.map(o => li(o, false)), H.length ? [] : [{ empty: 'Ainda não aconteceu nada que caiba numa estante. Dê uns anos.' }]),
    mount: el => el.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { const id = b.dataset.o; if (na.has(id)) { s.x[id] = 1; s.t = s.t.filter(x => x !== id); } else { delete s.x[id]; s.t = [id].concat(s.t.filter(x => x !== id)).slice(0, 10); } toca(G); B.save(); UI().refresh(); }; })
  };
};

// ======================================================================
// VISITA
// ======================================================================
const GOS = ['v', 'm', 'p', 'b', 'x'];
const gostoDe = p => (p.age > 58 && hash(p.id) % 3 ? 'v' : GOS[hash(p.id + 'g') % 5]);
const OPOSTO = { v: 'm', m: 'x', p: 'v', b: 'm', x: 'm' };
const convid = G => { const L = lugar(G), aqui = new Set(morando(G, L.t).map(p => p.id)), ord = { mae: 1, pai: 1, filho: 2, irmao: 3, amigo: 4, neto: 5, sogro: 3, sogra: 3, avo: 2, namorado: 2, ex: 6, chefe: 7, primo: 5, tio: 5 }; return G.npcs.filter(p => p.alive && !p.away && !aqui.has(p.id) && ord[p.rel] && p.age >= 5 && (G.me.age > 17 || ord[p.rel] < 6 && p.rel !== 'namorado')).sort((a, b) => ord[a.rel] - ord[b.rel] || (b.bond || 0) - (a.bond || 0)).slice(0, 12); };
const comenta = C.comenta = (G, p) => {
  const s = st(G), c = cena(G, { hr: 0 }), ids = new Set(c.hits.map(h => h.id)), gs = gostoDe(p), V = T.VIS, out = [], op = [], u = (k, l, a) => B.freshPick('dc_' + k, l)(a), u0 = (k, l) => B.freshPick('dc_' + k, l), fam = ['mae', 'pai', 'filho', 'irmao', 'avo', 'neto'].includes(p.rel);
  const qt = !C.daSala(lugar(G).t); out.push(qt ? u('chq', V.chegaq, { n: p.first }) : u(fam ? 'chf' : 'ch', fam ? V.chegaf : V.chega, { n: p.first }));
  const ps = []; for (const k of slotsDe(lugar(G).t)) { if (k === 'quadro' || k === 'enfeite') (s.p[k] || []).forEach((e, i) => { if (ids.has((k === 'quadro' ? 'q' : 'e') + i)) ps.push({ k, id: e[0], y: e[1], dm: e[2] || '', de: e[3] }); }); else if (s.p[k] && ids.has(k)) ps.push({ k, id: s.p[k][0], y: s.p[k][1], dm: s.p[k][2] || '', de: s.p[k][3] }); }
  const q = x => T.peca(x.k, x.id), seu = ps.find(x => x.de === p.first), ama = ps.filter(x => q(x).g === gs && x.k !== 'parede' && x.de !== p.first), ode = ps.filter(x => q(x).g === OPOSTO[gs] && x.de !== p.first), ja = new Set(), um = l => { const x = B.pick(l.filter(z => !ja.has(z))); if (x) ja.add(x); return x; }; let d = 0;
  if (seu) op.push([5, () => { d += 1; ja.add(seu); return u('deu', V.deu, { p: q(seu).n }); }]);
  if (ama.length) { op.push([3, () => { const x = um(ama); if (!x) return ''; d += 2; return u('ama', V.ama, { p: q(x).n }); }]); }
  if (ode.length) op.push([3, () => { const x = um(ode); if (!x) return ''; d -= 1; if (PARES.includes(p.rel) && x.k === 'quadro') s.od = [p.id, x.id]; return u('ode', V.odeia, { p: q(x).n }); }]);
  const gt = ps.find(x => /g[123]/.test(x.dm)), gato = petsC(G).find(x => x.species === 'Gato'); if (gt && gato) op.push([4, () => u('gat', V.gato, { p: gt.k === 'cortina' ? 'pano da cortina' : gt.k === 'cama' ? 'cobertor' : 'sofá', g: (gato.g === 'f' ? 'a ' : 'o ') + gato.first, G: gato.first })]);
  const vl = ps.filter(x => G.year - x.y >= 12); if (vl.length && !(G.year - (s.vv ?? -99) < 9)) op.push([2, () => { const x = um(vl); if (!x) return ''; s.vv = G.year; return u('vel', V.velho, { p: q(x).n, a: B.anos(G.year - x.y) }); }]);
  const H = historia(G, G.year, true).filter(o => ids.has(o.id) && o.w >= 45 && o.k !== 'marca' && o.k !== 'brinq' && o.k !== 'andador'); if (H.length) op.push([4, () => { const o = B.pick(H.slice(0, 6)), c1 = o.nd.replace(/^(o|a|os|as) /, 'd$1 '), c2 = o.nd.replace(/^(o|a|os|as) /, 'n$1 '), viu = o.y != null && o.y >= G.year - p.age + 6, X = { p: o.nd, d: c1 === o.nd ? 'de ' + o.nd : c1, e: c2 === o.nd ? 'em ' + o.nd : c2 }; if (o.id === 'fil:' + p.id || (o.id === 'net' && o.t === p.first)) return u0('hisE', V.hist.eu); if (o.id === 'sap' && o.t.endsWith(' ' + p.first)) return u0('hisS', V.hist.sap); if (viu && /^(cas|bodas|turma|dip|tro|mundo|bola$|dis)/.test(o.id) && B.chance(0.35)) return V.hist.viu[0](X); const tp = /^(urna|pais)/.test(o.id) ? 'l' : /^(fil|net|cas|bodas|turma)/.test(o.id) ? 'f' : /^(dip|tro:|oli:|faixap|samba|mundo|bola$|bobo|placa|dis:|car:|faixa|camisa|mil|chef|patch|capac|meulivro|fossil|olho|cort)/.test(o.id) ? 'o' : 'g'; return u('his' + tp, V.hist[tp], X); }]);
  if (ids.has([...ids].find(i => /^marca:/.test(i)))) op.push([3, () => V.marca[0]]);
  const mk = marcasDe(G, nmin(G), G.year).filter(m => m.p.alive && m.p.age <= 16 && m.p.id !== p.id); if (ids.has('marcas') && mk.length) op.push([2, () => u('cri', V.crianca, { p: mk[0].p.first })]);
  const ge = [...new Set(ps.map(x => q(x).g))].filter(g => g !== 'n' && g !== 'k'); if (ge.length >= 4) op.push([1.2, () => u0('mis', V.mistura)]); const dom = GOS.find(g => ps.filter(x => q(x).g === g).length >= 4); if (dom && !(G.year - (s.vt ?? -99) < 7)) op.push([4, () => { s.vt = G.year; return u0('tu' + dom, V.tudo[dom]).replace('@', B.gp(p, 'o', 'a')); }]);
  if (!ps.length && H.length < 2 && G.me.age >= 18) op.push([5, () => u0('vaz', V.vazio)]);
  const falt = s.q.find(e => e[4] === p.first); if (falt) op.push([9, () => { d -= 2; return u('cad', V.cad, { p: T.peca(falt[0], falt[1]).n }); }]);
  let L = op, n = Math.min(op.length, 2 + (B.chance(0.4) ? 1 : 0)); while (n-- > 0 && L.length) { const x = B.pickW(L.map(o => ({ o, w: o[0] })), z => z.w).o; L = L.filter(o => o !== x); const t = x[1](); if (t) out.push(t); }
  if (!falt && p.age >= 14 && !['ex', 'chefe'].includes(p.rel) && B.chance(0.16)) { const tem = new Set((s.p.enfeite || []).map(e => e[0]).concat(s.q.map(e => e[1]))), l = T.CAT.enfeite.filter(x => x[2] !== 'k' && x[3] < 300 && !tem.has(x[0])); if (l.length && ids.size) { const x = l.find(z => z[2] === gs) || B.pick(l); poe(G, 'enfeite', [x[0], G.year, '', p.first]); out.push(u('pre', V.pres, { p: lcf(x[1]) })); d += 1; } }
  else { const f = qt ? (G.me.age < 16 && p.age < 16 ? u0('fimk', V.fimk) : u0('fimq', V.fimq)) : u0('fim', V.fim); if (f) out.push(f); }
  return { t: out.join(' '), d };
};
const chama = p => { const G = B.G; if (B.used('dc_visita') >= 2) return { t: 'Duas visitas no mesmo ano já é temporada. A sala pediu descanso.', icon: '🛋️', nolog: true, keep: true }; if (!B.limit('dc_v' + p.id)) return { t: `${p.first} já veio este ano. Se vier de novo, vai reparar no que falta.`, icon: '🚪', nolog: true, keep: true }; B.limit('dc_visita', 2); toca(G); const r = comenta(G, p); B.bond(p, B.clamp(3 + r.d, 0, 6)); B.stat('hap', 2); return { t: r.t, icon: '🚪', title: `${p.first} veio ver a casa`, av: p, c: 'cor', nolog: B.used('dc_vlog') > 0 || !B.limit('dc_vlog'), keep: true }; };
const viewVisita = () => { const G = B.G, l = convid(G), u = B.used('dc_visita'); return { title: 'Chamar visita', items: [{ note: u >= 2 ? 'Já vieram duas pessoas este ano. Ano que vem tem mais.' : 'Quem vier vai olhar tudo e vai falar. Até duas visitas por ano.' }].concat(l.map(p => ({ icon: B.av ? undefined : '👤', av: p, t: p.first, s: `${B.relName(p)} · ${B.anos(p.age)}`, dis: u >= 2 || !!B.used('dc_v' + p.id), fn: () => UI().act(() => chama(p)) })), l.length ? [] : [{ empty: 'Ninguém para chamar por enquanto. A casa é toda sua.' }]) }; };

// ======================================================================
// MUDANÇA
// ======================================================================
const candMud = G => { const s = st(G), l = []; for (const k of SLOTS) { if (k === 'parede') continue; const e = s.p[k]; if (!e) continue; if (Array.isArray(e[0])) e.forEach((x, i) => l.push({ id: `p:${k}:${x[0]}`, n: T.peca(k, x[0]).n, img: () => D.miniatura(k, x[0], { tm: corTime(G), eu: bu(G.me, G.me.age) }) })); else if (!T.peca(k, e[0]).veio) l.push({ id: `p:${k}:${e[0]}`, n: T.peca(k, e[0]).n, img: () => D.miniatura(k, e[0], { tm: corTime(G) }) }); } const H = visivel(G, historia(G, G.year, true)).filter(o => !['fjv', 'obra', 'robo', 'brinq', 'marca', 'andador', 'aquario', 'gaiola'].includes(o.k)); H.slice(0, Math.max(4, 9 - l.length)).forEach(o => l.push({ id: o.id, n: o.t, d: o.nd, img: () => D.solto(o.k, o.o), h: 1 })); return l.slice(0, 12); };
const fechaMud = (G, fica, bat, quieto) => { // fica = Set do que foi doado
  const s = st(G), l = candMud(G), out = [], vai = l.filter(x => !fica.has(x.id)); let lv = null, ft = null;
  l.filter(x => fica.has(x.id)).forEach(x => { if (x.id.startsWith('p:')) { const [, k, id] = x.id.split(':'); if (Array.isArray((s.p[k] || [])[0])) { s.p[k] = s.p[k].filter(e => e[0] !== id); if (!s.p[k].length) delete s.p[k]; } else delete s.p[k]; } else s.x[x.id] = -G.year; if (/^(fil|net|pais|cas|bodas|turma)/.test(x.id)) ft = x; else lv = x; });
  if (ft && !quieto) out.push(cap(B.freshPick('dc_dft', T.MUD.foto)(ft.d)));
  if (lv && !quieto) out.push(cap(B.freshPick('dc_doa', T.MUD.doa)(lv.d || `“${lv.n}”`)));
  const fr = vai.filter(x => x.h && !s.qb[x.id]); if (fr.length && B.chance(0.55)) { const x = B.pick(fr); s.qb[x.id] = G.year; if (!quieto) out.push(cap(B.freshPick('dc_que', T.MUD.quebra)(x.d || `“${x.n}”`))); } else if (!quieto) out.push(B.freshPick('dc_int', T.MUD.inteiro));
  if (s.mv && s.mv.m) { if (bat === 'serra' || bat === 'papel') { s.bt = s.mv.m; if (!quieto) out.push(B.freshPick('dc_bat', T.MUD[bat])); } else { s.bt = null; if (!quieto) out.push(B.freshPick('dc_bat', T.MUD.deixa)); } }
  delete s.mv; return out.join(' ');
};
const MU = { f: null, b: 'serra' };
const viewMud = () => {
  const G = B.G, s = st(G), mv = s.mv; if (!mv) return { title: 'Mudança', items: [{ empty: 'O caminhão já foi.' }] };
  if (MU.y !== mv.y || !MU.f) { MU.y = mv.y; MU.f = new Set(); MU.b = 'serra'; } const l = candMud(G);
  return {
    title: 'Mudança', top: `<div class="dc-m"><p>Endereço novo. Toque no que <b>não</b> vai no caminhão. O resto vai, e uma coisa costuma chegar diferente.</p><div class="dc-mg">${l.map(x => `<button type="button" data-m="${esc(x.id)}" class="${MU.f.has(x.id) ? 'no' : ''}" aria-pressed="${MU.f.has(x.id)}"><img src="${D.uri(x.img())}" width="72" height="54" alt=""><b>${esc(x.n)}</b><small>${MU.f.has(x.id) ? 'Fica para doar' : 'Vai'}</small></button>`).join('')}</div>${mv.m ? `<h4>As marcas de altura no batente</h4><div class="seg dc-h" role="group" aria-label="O batente">${[['serra', 'Serrar e levar'], ['papel', 'Copiar no papel'], ['deixa', 'Deixar lá']].map(([k, n]) => `<button type="button" data-b="${k}" class="${MU.b === k ? 'on' : ''}" aria-pressed="${MU.b === k}">${n}</button>`).join('')}</div>` : ''}</div>`,
    items: [{ icon: '🚚', t: 'Fechar o caminhão', s: MU.f.size ? `${l.length - MU.f.size} ${l.length - MU.f.size === 1 ? 'coisa vai' : 'coisas vão'}, ${MU.f.size} ${MU.f.size === 1 ? 'fica' : 'ficam'} para doar` : 'Vai tudo', go: true, fn: () => UI().act(() => { const t = fechaMud(G, MU.f, MU.b); MU.f = null; toca(G); UI().back && UI().back(); return { t, icon: '🚚', title: 'A mudança', c: 'cor', keep: true }; }) }],
    mount: el => { el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { const id = b.dataset.m; if (MU.f.has(id)) MU.f.delete(id); else MU.f.add(id); UI().refresh(); }; }); el.querySelectorAll('[data-b]').forEach(b => { b.onclick = () => { MU.b = b.dataset.b; UI().refresh(); }; }); }
  };
};

// ======================================================================
// O HERDEIRO ESCOLHE TRÊS
// ======================================================================
const sel3 = new Set();
const pegaHer = (G, ix) => { const s = st(G), hp = s.hp; if (!hp) return; s.hr = ix.map(i => hp.l[i]).filter(Boolean).map(x => ({ k: x.k, o: x.o, t: x.t, s: x.s, n: x.n, de: x.de || hp.de })).slice(0, 5); delete s.hp; sel3.clear(); };
const viewHer = () => {
  const G = B.G, s = st(G), hp = s.hp; if (!hp) return { title: 'Lembranças', items: [{ empty: 'As lembranças já estão na sua casa.' }] };
  return {
    title: `As coisas de ${hp.de}`, top: `<div class="dc-m"><p>Os parentes combinaram: três para cada um. Quais ficam com você?</p><div class="dc-mg">${hp.l.map((x, i) => `<button type="button" data-m="${i}" class="${sel3.has(i) ? 'on' : ''}" aria-pressed="${sel3.has(i)}"><img src="${D.uri(D.solto(x.k, x.o))}" width="64" height="64" alt=""><b>${esc(x.t)}</b><small>${esc(x.s)}</small></button>`).join('')}</div></div>`,
    items: [{ icon: '📦', t: sel3.size === Math.min(3, hp.l.length) ? 'Levar para casa' : `Escolha ${Math.min(3, hp.l.length)} (${sel3.size} até agora)`, s: sel3.size ? junta([...sel3].map(i => hp.l[i].t)) : 'O resto fica com a família', dis: sel3.size !== Math.min(3, hp.l.length), fn: () => UI().act(() => { const l = [...sel3].map(i => hp.l[i].n); pegaHer(G, [...sel3]); toca(G); UI().back && UI().back(); return { t: `Você levou ${junta(l)}. O resto foi dividido em silêncio, com um pouco de discussão sobre o liquidificador.`, icon: '📦', title: `De ${hp.de} para você`, c: 'cor', keep: true }; }) }],
    mount: el => el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { const i = +b.dataset.m; if (sel3.has(i)) sel3.delete(i); else if (sel3.size < 3) sel3.add(i); else { UI().toast('Só três. Desmarque um para trocar.', '✋'); return; } UI().refresh(); }; })
  };
};

// ======================================================================
// DÉCADA A DÉCADA: a mesma sala, uma embaixo da outra, com o batente inteiro do lado
// ======================================================================
const DECS = [5, 15, 25, 35, 45, 55, 65, 75, 85, 95, 105, 115];
const tiraSnap = G => { const s = st(G), L = lugar(G), pz = pecas(G, L); return [G.year, L.t, (s.p.parede && !['cela', 'cabine', 'sem'].includes(L.t) ? s.p.parede[0] : L.par), L.piso, L.vista, slotsDe(L.t).filter(k => pz[k]).map(k => k + ':' + pz[k][0] + ':' + pz[k][1] + (pz[k][2] ? ':' + pz[k][2] : '')).join('|'), (s.p.quadro || []).slice(0, 3).map(e => e[0]).join(), (s.p.enfeite || []).slice(0, 3).map(e => e[0]).join(), petsC(G).filter(bicho).slice(0, 2).map(p => bicho(p) + (hash(p.id) % 5)).join(), L.n.slice(0, 40), L.pisoC || 0, morando(G, L.t).length]; };
const achaSnap = (G, y) => { const s = st(G); return s.sn.filter(x => Math.abs(x[0] - y) <= 4).sort((a, b) => Math.abs(a[0] - y) - Math.abs(b[0] - y))[0] || null; };
// década sem foto (save antigo, ou ninguém fotografou): reconstrói pelo que o diário conta
const supoe = (G, a) => {
  const s = st(G), y = G.birthYear + a, M = G.moments || [], ano = re => { const m = M.find(x => re.test(x.t) && x.year <= y); return m ? m.year : null; }, saiu = ano(/^Saiu da casa dos pais/), casa = ano(/^Comprou a casa própria|^Recebeu as chaves|^Comprou um imóvel|^Comprou o? ?(apê|apartamento|casa)/), t = a <= 2 ? 'bebe' : a <= 11 ? 'crianca' : a < 18 ? 'teen' : casa != null ? 'sala' : saiu != null ? 'quiti' : a < 30 ? 'teen' : 'sala', hx = k => hash(s.s + k + a);
  const pz = {}; for (const k of ['sofa', 'cama', 'tapete', 'cortina', 'luz', 'planta']) pz[k] = [padrao(G, k, t, 'x' + (casa || saiu)), Math.min(a, hx(k) % 9), ''];
  const pt = G.npcs.filter(p => p.rel === 'pet' && bicho(p) && nasc(G, p) <= y && (p.alive !== false || (p.deathYear ?? G.year) >= y)).slice(0, 2).map(p => bicho(p) + (hash(p.id) % 5)).join();
  return [y, t, t === 'crianca' ? ['d1', 'k1', 'k2', 'k4', 'd3'][hash(s.s + 'pc') % 5] : t === 'teen' ? ['d1', 'm1', 'k3', 'd3', 'd2'][hash(s.s + 'pt') % 5] : ['d1', 'd2', 'd3', 'd4', 'v2', 'p1'][hash(s.s + 'sp' + (casa || saiu)) % 6], ['tabua', 'taco', 'porc'][hash(s.s + 'pi' + (casa || saiu)) % 3], ['cid', 'quin', 'jard'][hash(s.s + 'vi' + (casa || saiu)) % 3], Object.entries(pz).map(([k, v]) => `${k}:${v[0]}:${v[1]}`).join('|'), '', '', pt, NOME[t], 0, 1];
};
const decadas = C.decadas = (G = B.G) => { const a0 = G.dead ? G.dead.age : G.me.age, l = DECS.filter(a => a <= a0 - 4).map(a => { const x = achaSnap(G, G.birthYear + a); return { a: x ? x[0] - G.birthYear : a, x: x || supoe(G, a) }; }); const fim = G.dc && G.dc.fim; l.push({ a: a0, x: fim || tiraSnap(G), fim: 1 }); return l.filter((q, i) => i === 0 || q.a > l[i - 1].a); };
const cenaDec = (G, q, i, ant) => {
  const s = st(G), [y, t, par, piso, vista, pzs, qs, es, pt, n, pc] = q.x, pz = {}; String(pzs || '').split('|').forEach(z => { const [k, id, a, dm] = z.split(':'); if (k) pz[k] = [id, +a || 0, dm || '']; });
  const H = historia(G, y, true).filter(o => !(s.x[o.id] === 1) && !(s.x[o.id] < 0 && -s.x[o.id] <= y) && (q.fim || !['robo', 'cadeira', 'obra', 'pote', 'brinq', 'andador'].includes(o.k))).sort((a, b) => b.w - a.w), a = y - G.birthYear;
  const idM = marcasDe(G, y - 9, y), pes = Math.max(1, Math.min(5, q.x[11] ?? 1)), d = { t, par, parA: 3, piso, pisoC: pc || undefined, vista, hr: 0, sd: hash(s.s + t + n) % 9999 + 1, tv: a > 62 || y - G.birthYear < 25 ? 0 : 1, mad: D.MADS[hash(s.s + 'mad') % 5], pz, quadro: qs && t !== 'cela' ? qs.split(',') : [], enfeite: es && t !== 'cela' ? es.split(',') : [], eu: eu(G, y), tm: corTime(G), ob: H.map(o => ({ id: o.id, k: o.k, o: s.qb[o.id] && s.qb[o.id] <= y ? Object.assign({}, o.o, { qb: 1 }) : o.o })), pets: pt && t !== 'cela' ? pt.split(',').map((z, j) => ({ s: z.slice(0, -1), c: +z.slice(-1), i: j })) : [], chin: Array.from({ length: pes }, (_, j) => ({ c: CHIN[hash(s.s + 'ch' + (j || '')) % 8], q: j > 1 ? 0.7 : 1 })), gel: geladeira(G, y), marcas: [], bag: t === 'teen' ? 2 : 1 };
  if (t === 'crianca' || t === 'bebe') { d.alt = []; for (let z = 2; z <= a; z++) d.alt.push(cm(G.me, z)); } if (t === 'cela') d.riscos = Math.min(20, seguro(() => Math.round(G.prison.served), 3)); if (fantasma(G)) d.fant = 1;
  return { d, H, idM, y, a, n };
};
const JB = 58; // largura do batente na tira
const jamba = (ms, y0, topo) => { // o batente de uma altura só, com os riscos da década: cor é criança, número é idade
  const { r, st: stk, tx, n } = D.f; let s = r(0, 0, JB, 300, '#efe4cd') + r(0, 0, JB, 300, 'url(#jb)') + r(JB - 3, 0, 3, 300, '#23122e', 0, ' opacity=".18"') + r(0, 0, 2, 300, '#fff', 0, ' opacity=".6"') + stk('M9 0Q12 80 8 150T11 300M30 0Q27 110 32 190T29 300M46 0Q50 90 45 170T48 300', '#ddcdab', 0.9);
  if (topo) s += r(0, 0, JB, 7, '#fbf6ea') + r(0, 7, JB, 1.6, '#23122e', 0, ' opacity=".18"');
  const ys = [], livre = y => ys.every(q => Math.abs(q - y) > 8.6), Yd = c => 290 - (c - 88) * 2.9, tr = [];
  ms.forEach((m, i) => m.h.forEach(([a, c]) => { const Y = Yd(c); if (Y > 12) s += stk(`M${4 + (i % 3) * 2} ${n(Y)}H${17 + (i % 3) * 2}`, m.c, 2); }));
  ms.forEach(m => { const u = m.h[m.h.length - 1]; tr.push([u, m, 1]); }); ms.forEach(m => { if (m.h.length > 1) tr.push([m.h[0], m, 0]); }); ms.forEach(m => m.h.slice(1, -1).forEach(h => tr.push([h, m, 0])));
  tr.forEach(([h, m, nome]) => { let y = Yd(h[1]) + 3; if (y < 14) return; if (nome) { let k = 0; while (!livre(y) && k++ < 5) y += 8.7; const y2 = y; if (!livre(y2)) return; ys.push(y2); s += tx(38, y2, `${m.p.first.length > 7 ? m.p.first.slice(0, 6) + '.' : m.p.first}`, 8.4, m.c); return; } if (livre(y)) { ys.push(y); s += tx(29, y, String(h[0]), 7.4, m.c); } });
  return s;
};
const linhaDec = (G, q, i, tot) => { const c = cenaDec(G, q, i), v = D.cena(c.d); const dentro = v.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${360 + JB} 300" width="${720 + JB * 2}" height="600"><defs><linearGradient id="jb" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#23122e" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#23122e" stop-opacity=".12"/></linearGradient></defs>${jamba(c.idM, c.y, i === 0)}<svg x="${JB}" y="0" width="360" height="300" viewBox="0 0 360 300">${dentro}</svg></svg>`; const na = new Set(v.hits.map(h => h.id)); return { svg, c, vis: c.H.filter(o => na.has(o.id)) }; };
const legDec = (G, L, i) => { const q = L[i], ant = i ? L[i - 1] : null, tp = q.c.d.t, novo = q.vis.filter(o => !ant || !ant.vis.some(x => x.id === o.id)).filter(o => !['mural', 'bolaf', 'skate', 'brinq'].includes(o.k)).slice(0, 3).map(o => semArt(o.nd)), foi = ant ? ant.vis.filter(o => /^cas:/.test(o.id) && !q.vis.some(x => x.id === o.id) && q.vis.some(x => /^marca:/.test(x.id))).map(o => semArt(o.nd)) : []; const de = Math.min(10, Math.floor(q.c.a / 10)), us = L.us || (L.us = {}), ops = q.fim && G.dead ? T.DECF : T.DECT[tp] || (tp === 'teen' && q.c.a >= 18 ? T.DECP[Math.min(8, de)] : null) || T.DEC[de] || T.DEC[10], j0 = hash(st(G).s + de) % ops.length; let t0 = ''; for (let z = 0; z < ops.length && !t0; z++) { const x = ops[(j0 + z) % ops.length]; if (!us[x] || us[x] === i + 1) { us[x] = i + 1; t0 = x; } } return (t0 || '') + (novo.length ? ` ${ant ? 'Chegou' : 'Na estante'}: ${junta(novo)}.` : '') + (foi.length ? ` Saiu da parede: ${foi[0]}.` : ''); };
const semArt = t => String(t).replace(/^(o|a|os|as) /, '');
const todas = G => { const d = decadas(G), L = d.map((q, i) => Object.assign(linhaDec(G, q, i, d.length), { fim: q.fim })); return { d, L }; };
const viewDec = C.viewDec = () => {
  const G = B.G, { d, L } = todas(G); const kd = marcasDe(G, 0, 9999);
  return {
    title: 'A casa, década a década', top: `<div class="dc-z"><p>${kd.length ? `A mesma vida, uma sala embaixo da outra. No batente, a altura de ${esc(junta(kd.map(m => m.p.first).slice(0, 5)))}.` : 'A mesma vida, uma sala embaixo da outra.'}</p>${L.map((q, i) => `<figure><img src="${D.uri(q.svg)}" width="${360 + JB}" height="300" alt="${esc(`${NOME[d[i].x[1]]} em ${q.c.y}, aos ${B.anos(q.c.a)}`)}"${i > 1 ? ' loading="lazy"' : ''} decoding="async"><figcaption><b>${q.c.y} · ${B.anos(q.c.a)}</b> ${esc(q.c.n)}<span>${esc(legDec(G, L, i))}</span></figcaption></figure>`).join('')}</div>`,
    items: [{ icon: '🖼️', t: 'Salvar a imagem', s: 'Todas as salas numa tira só', go: true, fn: () => salva(G) }]
  };
};
const carrega = svg => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = D.uri(svg); });
const salva = C.salva = async G => {
  if (typeof document === 'undefined') return;
  try {
    const { L } = todas(G), W = 900, H = Math.round(W * 300 / (360 + JB)), top = 132, lg = 122, HH = top + L.length * (H + lg) + 62, k = Math.min(1, 14000 / HH), cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(HH * k); const x = cv.getContext('2d'); x.scale(k, k); const F = getComputedStyle(document.body).fontFamily || 'sans-serif';
    x.fillStyle = '#fbf5e6'; x.fillRect(0, 0, W, HH); x.fillStyle = '#26232f'; x.textAlign = 'center'; const nm = B.name(G.me); let z = 52; do { x.font = `800 ${z}px ${F}`; z -= 3; } while (x.measureText('A casa de ' + nm).width > W - 80 && z > 24); x.fillText('A casa de ' + nm, W / 2, 72); x.font = `600 27px ${F}`; x.fillStyle = '#7a6d5a'; x.fillText(`${G.birthYear} a ${G.dead ? G.dead.year : G.year}`, W / 2, 110); x.textAlign = 'left';
    for (let i = 0; i < L.length; i++) {
      const im = await carrega(L[i].svg), y = top + i * (H + lg), a = `${L[i].c.y} · ${B.anos(L[i].c.a)}`; x.drawImage(im, 0, y, W, H); x.fillStyle = '#26232f'; x.font = `800 30px ${F}`; x.fillText(a, 28, y + H + 42); const w = x.measureText(a).width; x.font = `600 24px ${F}`; x.fillStyle = '#7a6d5a'; let t = L[i].c.n; while (x.measureText(t).width > W - w - 90 && t.length > 6) t = t.slice(0, -2); x.fillText(t, 28 + w + 18, y + H + 42);
      x.fillStyle = '#3c3648'; const ls = ['']; for (const p of legDec(G, L, i).split(' ')) { const u = ls[ls.length - 1]; if (x.measureText(u + ' ' + p).width > W - 60 && u) ls.push(p); else ls[ls.length - 1] = u ? u + ' ' + p : p; } if (ls.length > 2) ls[1] = ls[1].replace(/[,.]?$/, '…'); ls.slice(0, 2).forEach((q, n) => x.fillText(q, 28, y + H + 74 + n * 29));
    }
    x.textAlign = 'center'; x.fillStyle = '#7a6d5a'; x.font = `800 34px ${F}`; x.fillText(B.MARCA, W / 2, HH - 24);
    const nome = `bobolife-casa-${String(G.me.first).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')}.jpg`, blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92)); let file = null; const u = URL.createObjectURL(blob);
    try { file = new File([blob], nome, { type: 'image/jpeg' }); } catch (e) { file = null; } const a = document.createElement('a'); a.href = u; a.download = nome; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
    const pode = !!(file && navigator.canShare && navigator.share && seguro(() => navigator.canShare({ files: [file] }), false)); const i = await UI().modal({ icon: '', title: 'A casa, década a década', html: `<div style="height:42vh;overflow:auto;border-radius:12px"><img src="${u}" alt="Tira com todas as salas" style="display:block;width:100%"></div><p style="margin-top:10px">Se o download não começou, segure o dedo na imagem.</p>`, choices: pode ? [{ t: 'Compartilhar' }, { t: 'Fechar' }] : [{ t: 'Fechar' }] });
    if (pode && i === 0) try { await navigator.share({ files: [file], text: B.convida('🏠 A casa de ' + nm + ', década a década.') }); } catch (e) { } setTimeout(() => URL.revokeObjectURL(u), 8000);
  } catch (e) { console.error('comodo imagem', e); UI().toast('Não consegui gerar a imagem.', '⚠️'); }
};

// ======================================================================
// CASA DE REPOUSO, por vontade própria
// ======================================================================
const custoRep = G => { const r = (G.pension || 0) + (G.job ? seguro(() => B.sys.career.salary(G), 0) / (G.cpi || 1) : 0); return Math.round(Math.min(96000, Math.max(9000, r * 0.4)) / 100) * 100; };
const vaiRepouso = async () => {
  const G = B.G, c = custoRep(G), sp = B.partner(), cj = sp && sp.rel === 'conjuge' ? sp : null; if (!(await UI().confirm('Casa de Repouso Bobo Bem-Viver', `Quarto com janela para o jardim, bingo às quintas e ninguém mandando você subir escada. Sai por ${B.fmt(P(c))} por ano.${cj ? ` ${cj.first} vai junto.` : ''}${G.home ? ' A sua casa continua sua, vazia.' : ''} As coisas favoritas vão com você.`, 'Fazer a mala', 'Ainda não', '🌷'))) return null;
  G.home = null; G.rent = { name: 'Quarto na Casa de Repouso Bobo Bem-Viver', cost: c, city: G.city, dc: 'asilo' }; seguro(() => HM().sync(G)); const s = st(G); vira(G); s.mv = null; delete s.mv; toca(G); B.memory('Escolheu morar na Casa de Repouso Bobo Bem-Viver', '🌷');
  return { t: `Você se mudou para a Casa de Repouso Bobo Bem-Viver com uma mala, um porta-retrato e a sua poltrona. Na primeira noite já tinha apelido. ${cj ? cj.first + ' ficou com o lado da janela.' : 'A vizinha de porta avisou que o pudim de quinta é disputado.'}`, icon: '🌷', c: 'good' };
};
const voltaCasa = async () => { const G = B.G, l = (G.assets || []).filter(a => a.kind === 'casa' && !a.tenant && !['ilha'].includes(a.cat)); const old = G.rent; G.rent = null; if (l.length) { G.home = l[0].uid; seguro(() => HM().sync(G)); return { t: `Você voltou para casa. ${l[0].name} estava com cheiro de fechado e com todas as suas coisas no lugar.`, icon: '🏠', c: 'good' }; } const r = await HM().moveOut(); if (!G.rent && !G.home) G.rent = old; return r; };

// ======================================================================
// O ANO
// ======================================================================
// uma linha de diário sobre a casa: rara, e só com folga de anos. Peso 3 é coisa que se vê na sala (sofá destruído, parede desenhada): de dez em dez anos sai garantida
const linha = (G, k, fn, p = 1) => { const s = st(G), gap = s.u != null && G.year - s.u <= 8 ? 3 : 7, d = s.ly == null ? 99 : G.year - s.ly; if (d < gap) return; const sai = () => { const t = fn(); if (t) { st(B.G).ly = B.G.year; return { t, c: 'cor' }; } }; if (p === 3 && d >= 10 && B.chance(0.7)) { const r = sai(); if (r) B.log(r.t, r.c); return; } B.cor({ k: 'dc_' + k, p: d >= 15 && p < 3 ? 2 : p, fn: sai }); };
// o que era do quarto dos pais fica com os pais; o que é de criança e foi você que comprou vai para a caixa
const deixaPais = G => { const s = st(G); for (const k of SL1) { const e = s.p[k]; if (!e || k === 'parede') continue; const g = T.peca(k, e[0]).g; if (e[3] || T.peca(k, e[0]).veio) delete s.p[k]; else if (g === 'k') { guarda(G, k, e); delete s.p[k]; } } for (const k of ['quadro', 'enfeite']) if (s.p[k]) { s.p[k] = s.p[k].filter(e => { const c = T.peca(k, e[0]).g === 'k'; if (c && !e[3]) guarda(G, k, e); return !c; }); if (!s.p[k].length) delete s.p[k]; } };
const vira = G => { const s = st(G), k = keyOf(G); if (k == null || s.k === k) return false; const prim = s.k == null, de = s.k; const m0 = prim ? null : marcasDe(G, nmin(G), G.year).length ? nmin(G) : null; s.k = k; s.kt = lugar(G).t; s.ky = prim ? (k === 'pais' ? G.birthYear : Math.max(G.birthYear + 16, Math.min(G.year, (G.hm && G.hm.movedY) || G.year))) : G.year; if (!prim) { delete s.p.parede; if (de === 'pais') deixaPais(G); if (s.gz && !s.gz[2]) delete s.gz; if (de !== 'pais' && de !== 'sem' && G.me.age >= 18) { s.mv = { y: G.year }; if (m0 != null) s.mv.m = m0; s.bt = null; } } return !prim; };
C.vira = vira;
B.on('newLife', (G, her, old) => {
  G.dc = null; const s = st(G);
  if (her && old) seguro(() => {
    const os = st(old), G0 = B.G; let l = []; B.G = old; try { l = historia(old, old.year, true).filter(o => !os.x[o.id] || os.x[o.id] === 1).filter(o => !/^(fj$|rel:|fil:|dz:|net|pais|desk|brin|bolak|banda|skt|obra|robo|aqua|gaio|andador|marca|flam|cadroupa|figu|pote)/.test(o.id)).sort((a, b) => b.w - a.w); } finally { B.G = G0; }
    const jaF = new Set(), nm = old.me.first, c = l.slice(0, 7).map(o => ({ k: o.k, o: limpa(o), t: o.t, n: o.nd, s: /^her:/.test(o.id) ? o.s.replace(/^Era de [^.]+\. /, '') : outroOlhar(o, nm, jaF), de: /^her:/.test(o.id) ? (os.hr[+o.id.slice(4)] || {}).de : undefined }));
    if (c.length) { if (c.length <= 3) s.hr = c.map(x => Object.assign(x, { de: x.de || nm })); else s.hp = { y: G.year, de: nm, l: c }; }
    if (G.home && old.home === G.home && G.me.age >= 18) { s.p = JSON.parse(JSON.stringify(os.p || {})); s.q = (os.q || []).slice(0, 8); s.s = os.s; s.ky = os.ky; s.k = keyOf(G); s.kt = lugar(G).t; if (os.gz) s.gz = os.gz.slice(); if (os.bt != null) s.bt = os.bt; }
  });
  if (her) s.h0 = G.year; vira(G);
}, 90);
// objeto que passa adiante: sem desenho pesado dentro
const limpa = o => { const x = Object.assign({}, o.o); delete x.svg; delete x.qb; if (o.k === 'disco' && !x.m) x.m = 'o'; if (o.k === 'cartaz' && x.s == null) x.s = hash(o.t); if (x.s > 99) x.s %= 97; return x; };
const outroOlhar = (o, n, ja) => { const V = { casal: ['Os dois ainda não sabiam de você.', 'Você reconheceu o próprio queixo nas duas famílias.', 'De perto, dá para ver a mão um do outro bem apertada.'], diploma: ['Você cresceu ouvindo quanto custou.', 'Toda visita via isso primeiro. Você vinha logo depois.'], taca: ['Você não podia pegar. Agora pode.', 'Você guardava bolinha de gude dentro. Ainda tem uma.'], medalha: ['Você já usou escondido, na frente do espelho.', 'Ficava alta demais para a sua mão. Continua parecendo.'], violao: ['Desafinado, e com a mesma teia.', 'Só tocava em aniversário, e só a primeira parte.'], urna: ['O bicho que você chamava de irmão.', 'Dormia no pé da sua cama, contra as regras.', 'Você deu o nome, ou jura que deu.'], disco: ['Tocou em todas as suas festas, por insistência da casa.', 'Você sabe a letra desde antes de falar.'], cartaz: ['Na escola, ninguém acreditava.', 'Você já dormiu embaixo dele, com medo e com orgulho.'], viagem: ['A viagem que virou história de todo almoço.', 'Cada ano a história ganhava um detalhe.'], mini: ['Você nunca soube de onde era.', 'Já caiu quatro vezes. Três foram suas.'], sapatinho: ['O primeiro da família. Talvez seja seu.'], camisa: ['Continua sem lavar.'], turma: ['Você está ali no meio, fazendo careta.'], livro: ['A dedicatória é para você.'], faixa: ['Em casa, a faixa não mandava em nada.'], arte: ['O sorriso torto que olhava você jantar.'], garrafa: ['A garrafa que ninguém abriu, por amor e por medo.'], cortica: ['Você conhecia o caso de cor.'], bici: ['Foi nela que você aprendeu a cair.'] }, gen = [`${n} contava essa história toda vez que chegava visita.`, `Tem a marca da mão de ${n}, se olhar contra a luz.`, `${n} dizia que um dia isso seria seu, em tom de ameaça.`, `Você só entendeu o valor quando o lugar ficou vazio.`]; const l = (V[o.k] || []).concat(gen).filter(x => !ja.has(x)), v = (V[o.k] || []).filter(x => !ja.has(x)), r = pica(v.length ? v : l.length ? l : gen, n + o.id); ja.add(r); return r; };
B.on('year', G => {
  const s = st(G), a = G.me.age; if (G.dead) return;
  if (s.mv && G.year - s.mv.y >= 1) { const t = fechaMud(G, new Set(), 'serra', true); void t; }
  vira(G); s.kt = lugar(G).t; const L = lugar(G), t = L.t;
  if (s.hp && G.year - s.hp.y >= 2) pegaHer(G, [0, 1, 2]);
  if (t !== 'cela' && t !== 'cabine') {
    const cs = morando(G, t), pt = petsC(G), sala = C.daSala(t);
    // o gato trabalha
    const gt = pt.find(p => p.species === 'Gato' && p.age >= 1); if (gt && B.chance(0.2)) { const k = sala ? (B.chance(0.75) ? 'sofa' : 'cortina') : 'cama', e = s.p[k] || (s.p[k] = [padrao(G, k, t), G.year - idade(G, s.ky) % 9, '']), g = +(String(e[2]).match(/g(\d)/) || [0, 0])[1]; if (g < 3) { e[2] = String(e[2] || '').replace(/g\d/, '') + 'g' + Math.min(k === 'sofa' ? 3 : 1, g + 1); const nm = `${gt.g === 'f' ? 'A' : 'O'} ${gt.first}`; if (k === 'sofa' && g + 1 >= 3) linha(G, 'gato', () => B.freshPick('dc_mg', T.MEXE.gato)({ g: gt.first }), 3); else if (k === 'cortina' && g === 0) linha(G, 'gatoc', () => T.MEXE.gatoc[0]({ g: gt.first }), 2); void nm; } }
    const co = pt.find(p => p.species === 'Cachorro' && p.age <= 2); if (co && B.chance(0.3)) { const k = sala && B.chance(0.5) ? 'sofa' : 'tapete', e = s.p[k] || (s.p[k] = [padrao(G, k, t), G.year - 1, '']); if (!/c/.test(e[2])) { e[2] = (e[2] || '') + 'c'; linha(G, 'cao', () => (k === 'tapete' ? T.MEXE.cao[0] : T.MEXE.cao[1])({ g: co.first }), 2); } }
    const cr = cs.filter(p => p.rel === 'filho' && p.age >= 2 && p.age <= 6)[0]; if (cr && sala) { if (B.chance(0.12)) { const e = s.p.sofa || (s.p.sofa = [padrao(G, 'sofa', t), G.year - 2, '']); if (!/s/.test(e[2])) { e[2] = (e[2] || '') + 's'; const dog = pt.some(p => p.species === 'Cachorro'); linha(G, 'suco', () => B.freshPick('dc_mu', dog ? T.MEXE.suco : T.MEXE.sucos)({ n: cr.first }), 2); } } else if (t === 'sala' && !s.gz && cr.age >= 3 && B.chance(0.14)) { s.gz = [G.year, cr.first, 0]; linha(G, 'giz', () => (s.gz ? B.freshPick('dc_gz', T.MEXE.giz)({ n: cr.first }) : ''), 3); } }
    // planta: morre de saudade ou de excesso
    { const e = s.p.planta; if (e && !/m/.test(e[2] || '') && e[0] !== 'x2' && G.year - e[1] >= 3 && B.chance(0.035)) { e[2] = 'm'; linha(G, 'planta', () => B.freshPick('dc_pl', T.MEXE.morta)); } }
    // a mãe redecora, o par também
    const mae = cs.find(p => p.rel === 'mae'); if (onde(G) === 'pais' && mae && a >= 4 && a <= 24 && (s.lm == null || G.year - s.lm >= 5) && B.chance(0.22)) { s.lm = G.year; const k = B.pick(['cortina', 'tapete', 'cama', 'luz']), gs = a < 11 ? 'k' : gostoDe(mae), l = T.CAT[k].filter(x => x[2] === gs || (a >= 11 && x[2] === 'v')).filter(x => x[0] !== emUso(G, k).id && x[0] !== 'time'); if (l.length) { const x = B.pick(l), v = T.peca(k, emUso(G, k).id).n; poe(G, k, [x[0], G.year, '', 'sua mãe']); linha(G, 'mae', () => (/(sempre|dia|casa)$/.test(v) ? T.MEXE.mae[1] : B.freshPick('dc_mm', T.MEXE.mae.filter(f => a >= 6 && a <= 17 || !/escola/.test(String(f)))))({ p: x[1], v }), 2); } }
    const par = cs.find(p => p.rel === 'conjuge'); if (par && sala && (s.lp == null ? G.year - (par.married ?? G.year) >= 1 : G.year - s.lp >= 9) && B.chance(0.2)) { s.lp = G.year; const k = B.pick(['tapete', 'cortina', 'luz', 'planta', 'sofa', 'enfeite']), l = T.CAT[k].filter(x => x[2] === gostoDe(par) && x[3] < 3500); const recente = s.p[k] && !Array.isArray(s.p[k][0]) && G.year - s.p[k][1] < 5; if (l.length && !recente) { const x = B.pick(l), v = k === 'enfeite' ? '' : T.peca(k, emUso(G, k).id).n; if (k !== 'enfeite' || !(s.p.enfeite || []).some(e => e[0] === x[0])) { poe(G, k, [x[0], G.year, '', par.first]); linha(G, 'par', () => (!v || /(sempre|dia|casa|aqui)$/.test(v) ? B.freshPick('dc_mp', T.MEXE.par.slice(0, 2)) : B.freshPick('dc_mp2', T.MEXE.par))({ n: par.first, p: x[1], v }), 2); } } }
    if (par && s.p.quadro && !s.od && B.chance(0.25)) { const q = s.p.quadro.find(e => T.peca('quadro', e[0]).g === OPOSTO[gostoDe(par)]); if (q) { s.od = [par.id, q[0]]; linha(G, 'odio', () => B.freshPick('dc_mo', T.MEXE.odio)({ n: par.first, p: T.peca('quadro', q[0]).n }), 3); } }
    if (s.od) { const p = B.npc(s.od[0]); if (!p || !p.alive || !PARES.includes(p.rel) || !(s.p.quadro || []).some(e => e[0] === s.od[1])) delete s.od; }
  }
  if (a % 10 === 5 || (a > 5 && a % 10 > 5 && !achaSnap(G, G.year - (a % 10) + 5) && s.sn.length)) { if (!s.sn.some(x => G.year - x[0] < 5)) { s.sn.push(tiraSnap(G)); if (s.sn.length > 12) s.sn.shift(); } }
  // nada cresce sem fim
  const ks = Object.keys(s.x); if (ks.length > 40) ks.slice(0, ks.length - 40).forEach(k => delete s.x[k]); const kb = Object.keys(s.qb); if (kb.length > 8) kb.slice(0, kb.length - 8).forEach(k => delete s.qb[k]);
}, 74);
B.on('death', G => { seguro(() => { const s = st(G); s.fim = tiraSnap(G); }); }, 5);

// ---------- um popup raro, e só para quem brinca de decorar ----------
B.evCap && B.ev(B.evCap({
  id: 'dc_quadro', min: 20, max: 88, p: 0.05, icon: '🖼️', title: 'O quadro ou a paz',
  cond: G => { const s = G.dc; if (!s || !s.od || s.u == null || G.year - s.u > 6 || !C.daSala(lugar(G).t)) return false; const p = B.npc(s.od[0]); return !!(p && p.alive && !(B.anoCheio && B.anoCheio(G))); },
  setup: G => { const s = G.dc; return { p: B.npc(s.od[0]), q: T.peca('quadro', s.od[1]) }; },
  text: (G, c) => `${c.p.first} sentou no sofá, olhou para “${c.q.n}” e disse, com a voz de quem ensaiou: “Eu convivo com muita coisa nesta casa.”`,
  choices: [
    { t: 'O quadro fica', fx: (G, c) => { B.bond(c.p, -3); B.stat('hap', 1); return `O quadro ficou. ${c.p.first} trocou de lugar no sofá e agora senta de costas para a arte.`; } },
    { t: 'Levar para o quartinho', fx: (G, c) => { const s = st(G), i = (s.p.quadro || []).findIndex(e => e[0] === c.q.id); if (i >= 0) tira(G, 'quadro', i); delete s.od; B.bond(c.p, 6); return `“${c.q.n}” foi para o quartinho. ${c.p.first} fez um jantar especial e não disse por quê.`; } },
    { t: 'Pendurar no banheiro', fx: (G, c) => { const s = st(G); delete s.od; B.bond(c.p, 2); return `O acordo foi histórico: o quadro ficou no banheiro uma semana. As visitas demoravam demais lá dentro, e ele voltou para a sala, absolvido.`; } }
  ]
}, { cd: 14, max: 2, tema: 'dc_casa', tcd: 8 }));

// ======================================================================
// PORTAS DE ENTRADA
// ======================================================================
const azul = G => { const s = st(G), L = lugar(G), dec = slotsDe(L.t).length > 0, a = G.me.age; return [{ tiles: [dec && a >= 3 ? { icon: '🎨', t: 'Decorar', s: `${T.total} peças`, fn: () => UI().push(viewDecor()) } : null, dec && a >= 6 ? { icon: '🚪', t: 'Chamar visita', s: B.used('dc_visita') >= 2 ? 'Só ano que vem' : 'Vão reparar em tudo', fn: () => UI().push(viewVisita) } : null, { icon: '📦', t: 'O que a casa guarda', s: 'Expor ou pôr na caixa', fn: () => UI().push(viewTudo) }, a >= 7 ? { icon: '🎞️', t: 'Década a década', s: 'A mesma vida, sala por sala', fn: () => UI().push(viewDec) } : null].filter(Boolean) }]; };
const pend = G => { const s = st(G), l = []; if (s.hp) l.push({ icon: '🎁', t: `Escolher três lembranças de ${s.hp.de}`, s: 'O resto fica com a família', go: true, fn: () => UI().push(viewHer) }); if (s.mv && candMud(G).length > 1) l.push({ icon: '🚚', t: 'Arrumar a mudança', s: 'O que vai, o que fica e o que quebra', go: true, fn: () => UI().push(viewMud) }); return l; };
const viewQuarto = C.viewQuarto = () => { const G = B.G, L = lugar(G); vira(G); return { title: L.t === 'cela' ? 'Sua cela' : L.t === 'cabine' ? 'Sua cabine' : 'Seu quarto', top: bloco(G), items: pend(G).concat(L.t === 'cela' || L.t === 'cabine' ? [] : azul(G)), mount: liga }; };
const instala = () => {
  const H = HM(); if (!H || H._dc) return; H._dc = 1; const v0 = H.view;
  H.view = () => {
    const v = v0(), G = B.G; if (!v || !G || G.prison || B.away() || G.me.age < 18) return v; vira(G); const L = lugar(G);
    const it = (v.items || []).slice(), r = [];
    if (L.t === 'asilo') r.push({ icon: '🏠', t: 'Sair da casa de repouso', s: 'Voltar para a sua casa ou alugar um canto', go: true, fn: () => UI().act(voltaCasa) }); else if (G.me.age >= 70 && !G.royal && onde(G) !== 'palacio') r.push({ icon: '🌷', t: 'Mudar para a casa de repouso', s: `${B.fmt(P(custoRep(G)))} por ano, com bingo`, go: true, fn: () => UI().act(vaiRepouso) });
    const m0 = v.mount; return Object.assign({}, v, { top: bloco(G) + (v.top || ''), items: pend(G).concat(azul(G), it, r), mount: el => { liga(el); if (m0) m0(el); } });
  };
  const d = (B.MENU.assets || []).find(x => x.id === 'hm_casa'); if (d) { const i0 = d.item; d.item = (G, a) => { const r = i0(G, a); if (r && !Array.isArray(r)) { r.busca = (r.busca || '') + ' decorar decoração sala sofá quadro planta visita parede cortina tapete década objetos móveis'; const p = seguro(() => pend(G), []); if (p.length && !G.prison) { r.s = p[0].t; const s = st(G); if ((s.hp || s.mv) && G.year - (s.hp || s.mv).y < 1 && s.hp) r.hot = true; } } return r; }; }
};
instala();
C._t = { compra, usa, doa, tira, poe, remenda, chama, comenta, convid, viewVisita, viewTudo, viewMud, viewHer, viewQuarto, pecas, padrao, emUso, vaiRepouso, voltaCasa, marcasDe, bilhete, linhaDec, legDec, todas, tiraSnap, candMud, fechaMud, pegaHer, slotsDe, morando };
B.addMenu('assets', { id: 'dc_quarto', order: 5, max: 17, top: true, item: G => { const s = st(G); return { icon: '🧸', t: 'Seu quarto', s: s.hp ? `Escolher lembranças de ${s.hp.de}` : G.me.age < 3 ? 'O móbile, a girafa e você' : 'Ver, decorar e receber visita', go: true, busca: 'quarto decorar cama parede brinquedos pôster objetos década', fn: () => UI().push(viewQuarto) }; } });
B.addMenu('acts', { id: 'dc_cela', order: 34, prison: 'only', item: () => ({ icon: '🧱', t: 'Sua cela', s: 'O que você colou na parede', go: true, busca: 'cela parede riscos fotos', fn: () => UI().push(viewQuarto) }) });
B.addMenu('acts', { id: 'dc_cabine', order: 6, space: true, cond: () => B.away(), item: () => ({ icon: '🛰️', t: 'Sua cabine', s: 'O que você trouxe da Terra, boiando', go: true, busca: 'cabine janela objetos', fn: () => UI().push(viewQuarto) }) });
B.DEATH.push({ id: 'dc', order: 57, html: G => (G && G.me && G.me.age >= 12 && G.dc ? `<div class="dc-mt"><h3>A casa, década a década</h3><button type="button" class="dc-mb" data-dc-mt aria-label="Ver a casa em cada década da vida"><span></span></button><p>Do quarto de criança à última sala, com ${marcasDe(G, 0, 9999).length ? 'as marcas de altura no batente' : 'tudo o que ficou na parede'}.</p></div>` : ''), mount: (root, G) => { const b = root.querySelector('[data-dc-mt]'); if (!b) return; seguro(() => { const d = decadas(G), q = linhaDec(G, d[d.length - 1], d.length - 1, d.length); const im = new Image(); im.alt = ''; im.width = 360 + JB; im.height = 300; im.decoding = 'async'; im.src = D.uri(q.svg); b.querySelector('span').replaceWith(im); }); b.onclick = () => UI().open(viewDec); } });

B.css(`
.dc{margin:-2px 0 12px}
.dc-c{position:relative;border-radius:var(--r);overflow:hidden;background:#e9dcc6;aspect-ratio:6/5;line-height:0}
.dc-c img{width:100%;height:100%;display:block}
.dc-t{position:absolute;inset:0}
.dc-t button{position:absolute;padding:0;margin:0;border:0;background:none;border-radius:9px;min-height:0;min-width:0;-webkit-tap-highlight-color:transparent}
.dc-t button.on{box-shadow:0 0 0 2.5px #fff,0 0 0 4.5px rgba(35,18,46,.55)}
.dc-t button:focus-visible{outline:3px solid var(--sun);outline-offset:1px}
.dc-f{min-height:74px;padding:10px 2px 8px}
.dc-f h4{margin:0 0 2px;font:700 17px/1.25 var(--f-t)}
.dc-f p{margin:0;line-height:1.42;color:var(--tx)}
.dc-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:9px}
.dc-b button{min-height:44px;padding:8px 15px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--tx);font:600 15px var(--f-t)}
.dc-b .pr{background:var(--ink);border-color:var(--ink);color:var(--sun)}
.dc .dc-h{flex-wrap:nowrap}.dc .dc-h button,.dc-m .dc-h button{padding:6px 4px;font-size:14px}
.dc-s{display:flex;gap:6px;overflow-x:auto;padding:10px 0 2px;scrollbar-width:none}.dc-s::-webkit-scrollbar{display:none}
.dc-s button{flex:none;min-height:44px;padding:6px 14px;border-radius:22px;border:2px solid var(--line);background:var(--bg2);color:var(--tx);font:600 15px var(--f-t)}
.dc-s .on{background:var(--ink);border-color:var(--ink);color:var(--sun)}
.dc-d .dc-f{min-height:112px}
.dc-g{display:grid;grid-auto-flow:column;grid-template-rows:auto auto;grid-auto-columns:112px;gap:9px;overflow-x:auto;padding:2px 2px 10px;scroll-snap-type:x proximity}
.dc-k{scroll-snap-align:start;display:flex;flex-direction:column;text-align:left;padding:6px;border-radius:13px;border:2px solid var(--line);background:var(--card);color:var(--tx);gap:3px}
.dc-k img{width:100%;height:auto;border-radius:8px;display:block}
.dc-k b{font:600 13px/1.2 var(--f-t);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:31px}
.dc-k small{color:var(--tx2);font-size:12.5px;margin-top:auto}
.dc-k.on{border-color:var(--teal);box-shadow:0 0 0 2px var(--teal)}.dc-k.us{background:var(--bg2)}
.dc-o{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:9px;border-radius:14px;border:0;background:var(--card);color:var(--tx);margin-bottom:8px}
.dc-o img{flex:none;border-radius:10px;width:60px;height:60px}.dc-o b,.dc-o small,.dc-o em{display:block}.dc-o b{font:600 15.5px/1.25 var(--f-t)}.dc-o small{color:var(--tx2);font-size:13.5px;line-height:1.35;margin:2px 0}.dc-o em{font:600 13.5px var(--f-t);color:var(--teal)}
.dc-m p{margin:2px 0 12px;line-height:1.42}.dc-m h4{margin:14px 0 8px;font:700 16px var(--f-t)}
.dc-mg{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin-bottom:12px}
.dc-mg button{display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--tx);text-align:left}
.dc-mg img{width:100%;height:86px;object-fit:contain;background:#efe3cd;border-radius:9px}.dc-mg b{font:600 14.5px/1.22 var(--f-t)}.dc-mg small{color:var(--tx2);font-size:13px;line-height:1.3}
.dc-mg .no{opacity:.62;border-style:dashed}.dc-mg .on{border-color:var(--teal);box-shadow:0 0 0 2px var(--teal)}
.dc-z{margin:0 -4px}.dc-z>p{margin:0 4px 12px;line-height:1.42}
.dc-z figure{margin:0;line-height:0}.dc-z img{width:100%;height:auto;aspect-ratio:418/300;display:block}
.dc-z figure:first-of-type img{border-radius:12px 12px 0 0}
.dc-z figcaption{line-height:1.38;font-size:14px;color:var(--tx2);padding:7px 8px 11px calc(13.9% + 9px);background:linear-gradient(90deg,#e6dac0 13.88%,var(--card) 13.88%)}
.dc-z figure:last-of-type figcaption{border-radius:0 0 12px 12px}
.dc-z figcaption b{color:var(--tx);font:700 15px var(--f-t)}.dc-z figcaption span{display:block;color:var(--tx);margin-top:1px}
.dc-mt{background:rgba(255,255,255,.08);border-radius:18px;padding:14px;margin:12px 0;text-align:left;color:#fff}.dc-mt h3{margin:0 0 9px;font:700 17px var(--f-t)}.dc-mt p{margin:9px 0 0;font-size:14.5px;line-height:1.4;opacity:.9}
.dc-mb{display:block;width:100%;padding:0;border:0;border-radius:12px;overflow:hidden;background:#e9dcc6;aspect-ratio:418/300;line-height:0}.dc-mb img{width:100%;height:100%;display:block}
`);
})();
