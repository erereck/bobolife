/* BoboLife — A janela: a faixa ilustrada no topo do diário e, no fim, todas as janelas da vida (prefixo vi_).
   Estado: G.vi = { s: semente, h: [retratos: {y, l lugar, c cidade, p país, g ids, x data, k ids que faltam, o casa}] }.
   Preferência: B.meta.settings.janela = 'fechada' (só existe quando está recolhida).
   Regras: nenhum número da vida muda aqui, nada vai para o diário, e recolhida não desenha nada. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const VA = B.sys.paisagemArte, VC = B.sys.paisagemCidades;
if (!VA || !VA.cena || !VC) return;
const VI = B.sys.paisagem = {};
const { hash, sorte, um } = VA.int;
const esc = s => B.esc(s);
const gp = (p, m, f) => (p && p.g === 'f' ? f : m);
const o = () => B.o();
const HM = () => B.sys.home;
const seg = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };

// ======================================================================
// ESTADO
// ======================================================================
const MAXH = 18;
const st = (G = B.G) => {
  if (!G) return null;
  if (!G.vi || typeof G.vi !== 'object' || !Array.isArray(G.vi.h)) G.vi = { s: hash([G.me && G.me.first, G.me && G.me.last, G.birthYear, G.gen, JSON.stringify((G.me && G.me.av) || 0)].join('|')), h: [] };
  return G.vi;
};
VI.st = st;

// ======================================================================
// ONDE VOCÊ ESTÁ
// ======================================================================
const CAT = { quitinete: 'kit', apto: 'apto', casa: 'casa', sobrado: 'sobrado', cobertura: 'cobertura', praia: 'praia', sitio: 'sitio', mansao: 'mansao', castelo: 'castelo', ilha: 'ilha' };
const casaMinha = G => (G.home && (G.assets || []).find(a => a.uid === G.home && a.kind === 'casa')) || null;
const lugar = (G, y = G.year) => {
  const a = G.me.age, s = st(G).s;
  if (G.prison) return { l: 'cela' };
  if (G.space && G.space.away) { const f = seg(() => B.sys.space.phase(), 'ida'); return f === 'superficie' ? { l: 'marte' } : { l: 'nave', fase: f }; }
  if (a === 0) return { l: 'maternidade' };
  const w = seg(() => HM().where(G), a < 18 ? 'pais' : 'sem'), ed = (G.edu && G.edu.stage) || '';
  const ml = G.ml && G.ml.st === 'ativo' ? G.ml : null;
  if (ml && (a < 20 || (s + y) % 3 === 0)) return { l: 'quartel', f: ml.f };
  if (w !== 'palacio' && a >= 6 && a <= 17 && ['fund', 'medio', 'tecnico'].includes(ed) && (a === 6 || (s + y) % 3 === 0)) return { l: 'escola' };
  if (w !== 'palacio' && a >= 17 && a < 40 && ['facul', 'pos'].includes(ed) && (s + y) % 3 === 0) return { l: 'escola', fac: 1 };
  if (w === 'palacio') return { l: 'palacio' };
  if (w === 'casa') { const h = casaMinha(G); if (h) return { l: CAT[h.cat] || (/s[ií]tio|ch[aá]cara|fazenda/i.test(h.name || '') ? 'sitio' : /apart|apto/i.test(h.name || '') ? 'apto' : 'casa'), h }; }
  if (w === 'aluguel') {
    const r = G.rent || {}, nm = r.name || '';
    if (r.ml || /vila militar/i.test(nm)) return { l: 'vila' };
    if (/rep[uú]blica/i.test(nm)) return { l: 'republica' };
    if (/^quarto/i.test(nm)) return { l: 'quarto' };
    if (/quitinete|kitnet|st[uú]dio/i.test(nm)) return { l: 'kit' };
    if (/casa\b/i.test(nm) && !/apart|apto/i.test(nm)) return { l: 'casa' };
    return { l: 'apto' };
  }
  if (w === 'pais') return { l: seg(() => HM().paisPredio(G), false) ? 'paisap' : 'pais' };
  if (seg(() => HM().comFilho(G), null)) return { l: 'filho', host: HM().comFilho(G) };
  if (G.flags && G.flags.republica && a < 30) return { l: 'republica' };
  return { l: a < 18 ? 'pais' : seg(() => B.sys.travel.abroad(G), false) ? 'quarto' : 'favor' };
};
VI.lugar = lugar;
const porNome = nm => (/mans[aã]o/i.test(nm) ? 'mansao' : /cobertura/i.test(nm) ? 'cobertura' : /s[ií]tio|ch[aá]cara|fazenda/i.test(nm) ? 'sitio' : /praia/i.test(nm) ? 'praia' : /sobrado/i.test(nm) ? 'sobrado' : /castelo/i.test(nm) ? 'castelo' : /ilha/i.test(nm) ? 'ilha' : /quitinete|kitnet|est[uú]dio|loft/i.test(nm) ? 'kit' : /apart|apto/i.test(nm) ? 'apto' : 'casa');
// a mesma casa tem sempre a mesma cara, inclusive para quem herda
const semente = (G, L) => (L.h ? hash('casa' + (L.h.uid || L.h.name)) : st(G).s);

// ======================================================================
// QUEM ESTÁ POR PERTO
// ======================================================================
const VIVE = p => p && p.alive && !p.away;
const perto = (G, p) => seg(() => HM().perto(G, p), true);
const FAMDAQUI = ['pais', 'paisap', 'palacio', 'escola', 'maternidade'];
const gente = (G, L) => {
  const a = G.me.age, l = L.l, R = [], add = p => { if (VIVE(p) && !R.includes(p) && p.rel !== 'pet') R.push(p); }, N = G.npcs || [];
  if (['cela', 'nave', 'marte', 'quartel', 'quarto', 'favor'].includes(l)) return R;
  const w = seg(() => HM().where(G), 'sem');
  if (l === 'escola') { if (a <= 7) N.filter(p => p.rel === 'mae' || p.rel === 'pai').slice(0, 1).forEach(add); N.filter(p => ['amigo', 'melhoramigo'].includes(p.rel) && Math.abs(p.age - a) < 4).slice(0, 2).forEach(add); if (!L.fac) N.filter(p => p.rel === 'irmao' && p.age >= 6 && p.age < 18).slice(0, 1).forEach(add); return R; }
  if (l === 'republica') { N.filter(p => ['amigo', 'melhoramigo'].includes(p.rel) && Math.abs(p.age - a) < 6).slice(0, 2).forEach(add); return R; }
  if (l === 'maternidade') { N.filter(p => p.rel === 'mae').forEach(add); N.filter(p => p.rel === 'pai').forEach(add); return R; }
  const comPais = w === 'pais' || (w === 'palacio' && a < 25);
  if (comPais) { N.filter(p => p.rel === 'mae' || p.rel === 'pai').forEach(add); N.filter(p => p.rel === 'padrasto').slice(0, 1).forEach(add); }
  const pt = N.find(p => p.alive && p.rel === 'conjuge') || N.find(p => p.alive && ['noivo', 'namorado'].includes(p.rel) && p.livesWith);
  if (pt) add(pt);
  if (L.host) add(L.host);
  N.filter(p => (p.rel === 'filho' || p.rel === 'enteado') && (p.age < 18 || (!p.rlMoved && !p.married && p.age < 30)) && perto(G, p)).sort((x, y) => x.age - y.age).forEach(add);
  if (comPais) N.filter(p => p.rel === 'irmao' && p.age < 21 && !p.rlMoved && !p.married).sort((x, y) => Math.abs(x.age - a) - Math.abs(y.age - a)).forEach(add);
  if (G.cu && G.cu.p) N.filter(p => ['mae', 'pai'].includes(p.rel) && G.cu.p[p.id] && G.cu.p[p.id].pl === 'casa').forEach(add);
  return R.slice(0, 6);
};
// quem morava aqui e partiu há pouco: fica a cadeira
const falta = (G, L) => {
  if (['cela', 'nave', 'marte', 'quartel', 'escola', 'maternidade', 'republica', 'quarto', 'favor'].includes(L.l)) return null;
  const w = seg(() => HM().where(G), 'sem');
  return (G.npcs || []).filter(p => p && !p.alive && typeof p.deathYear === 'number' && G.year - p.deathYear <= 3 && (p.deathAge ?? p.age) >= 35 && (p.rel === 'conjuge' || p.rel === 'noivo' || (['mae', 'pai', 'avo'].includes(p.rel) && (w === 'pais' || (G.cu && G.cu.p && G.cu.p[p.id] && G.cu.p[p.id].pl === 'casa'))))).sort((x, y) => (y.rel === 'conjuge') - (x.rel === 'conjuge') || y.deathYear - x.deathYear)[0] || null;
};
const deLuto = G => (G.npcs || []).some(p => p && !p.alive && p.deathYear === G.year && ['mae', 'pai', 'conjuge', 'noivo', 'filho', 'irmao', 'enteado'].includes(p.rel));

// ======================================================================
// O TEMPO: sai da semente da vida e do ano, sempre igual para o mesmo ano
// ======================================================================
const SUL = ['BR', 'AR', 'AO', 'AU'];
const tempo = (s, y, c, p, l, x, luto) => {
  const R = sorte((s ^ Math.imul(y, 0x9e3779b1)) >>> 0), k = VC.de(c, p).k, sul = SUL.includes(p); let e = um(R, ['v', 'o', 'i', 'p']), h, t = '';
  const r = R(); h = r < 0.36 ? 'd' : r < 0.6 ? 'm' : r < 0.82 ? 't' : r < 0.95 ? 'n' : 'a';
  const q = R(); if (q < ({ u: 0.34, s: 0.07 }[k] || 0.17)) t = 'chuva'; else if (q < 0.42) t = 'nublado';
  if (x === 'natal') { h = R() < 0.75 ? 'n' : 't'; e = sul ? 'v' : 'i'; t = ''; }
  if (x === 'reveillon') { h = 'n'; e = sul ? 'v' : 'i'; t = ''; }
  if (x === 'junina') { h = R() < 0.8 ? 'n' : 't'; e = sul ? 'i' : 'v'; t = ''; }
  if (x === 'copa') { h = R() < 0.7 ? 'd' : 't'; e = sul ? 'i' : 'v'; t = ''; }
  if (x === 'carnaval') { h = um(R, ['d', 't', 'n']); e = 'v'; t = ''; }
  if (x === 'bruxa') { h = R() < 0.6 ? 'n' : 't'; e = 'o'; t = ''; }
  if (['cas', 'form', 'niver'].includes(x)) { t = ''; if (h === 'a') h = 't'; }
  if (l === 'escola' && (h === 'n' || h === 'a')) h = 'm';
  if (l === 'maternidade' && t === 'chuva') t = '';
  if (luto) { h = 't'; t = R() < 0.4 ? 'chuva' : 'nublado'; if (e === 'v') e = 'o'; }
  const frio = k === 'f' && ['US', 'CA', 'DE', 'JP', 'KR', 'BO'].includes(p) || c === 'Bariloche';
  if (e === 'i' && frio && l !== 'marte' && (t === 'chuva' || R() < 0.45)) t = 'neve';
  if (k === 's' && e !== 'v') t = t === 'chuva' ? '' : t;
  return { e, h, t };
};
const data = (G, L) => {
  const y = G.year, a = G.me.age, l = L.l, s = st(G).s; if (['cela', 'maternidade', 'marte', 'nave', 'favor'].includes(l) || deLuto(G)) return l === 'nave' && (s + y) % 3 === 0 ? '' : '';
  const R = sorte((s ^ Math.imul(y + 17, 0x85ebca6b)) >>> 0), r = R(), mm = (G.moments || []).filter(m => m.age === a);
  if (mm.some(m => m.icon === '💒' && /^Casou/.test(m.t))) return 'cas';
  if (mm.some(m => m.icon === '🎓')) return 'form';
  if (l === 'quartel') return y % 4 === 2 && r < 0.4 ? 'copa' : '';
  if ([1, 15, 18, 30, 40, 50, 60, 70, 80, 90, 100].includes(a) && r < 0.6) return 'niver';
  if (y % 4 === 2 && r < 0.5 && l !== 'escola') return 'copa';
  const br = G.country === 'BR', q = R();
  if (l === 'escola') return br && q < 0.3 ? 'junina' : '';
  if (q < 0.1) return 'natal';
  if (q < 0.17) return 'reveillon';
  if (q < 0.26) return br || G.country === 'PT' ? 'junina' : ['US', 'CA', 'GB'].includes(G.country) ? 'bruxa' : '';
  if (q < 0.32 && br) return 'carnaval';
  return '';
};

// o que passa na rua e o que você leva na mão, sorteado pelo ano (e pela vida que você tem)
const mudou = G => { const h = st(G).h.filter(q => !['escola', 'quartel', 'maternidade'].includes(q.l)), u = h[h.length - 1], a = h[h.length - 2]; return !!(u && a && u.y === G.year && (u.l !== a.l || u.c !== a.c)); };
const FORA = ['pais', 'casa', 'sobrado', 'filho', 'vila', 'republica', 'escola'], ALTO = ['apto', 'paisap', 'cobertura', 'kit'];
const rua = (R, l, T, x, p, a) => {
  if (x || T.t === 'chuva' || R() > 0.56) return ''; const dia = T.h !== 'n', L = [];
  if (FORA.includes(l)) { if (T.t === 'neve' || (T.e === 'i' && T.t === 'neve')) return 'neveboneco'; L.push('pombos', 'banco', 'bici', 'gari'); if (dia && T.e !== 'i') L.push('sorvete'); L.push('pipoca'); if (dia) L.push('balao'); if (dia && (p === 'BR' || a < 16)) L.push('pipas', 'pipas'); }
  else if (ALTO.includes(l)) { L.push('bici'); if (l !== 'kit') { L.push('churrasco'); if (dia) L.push('pipas', 'balao'); else L.push('telescopio', 'telescopio'); } }
  else if (['praia', 'sitio', 'mansao', 'palacio', 'castelo'].includes(l) && dia) L.push('pipas', 'balao', l === 'praia' ? 'sorvete' : 'bici');
  return L.length ? um(R, L) : '';
};
const naMao = (G, R, d) => {
  const a = G.me.age, c = G.career || {}, k = G.skills || {}, L = []; if (a < 3 || d.t === 'chuva' || G.prison || (G.space && G.space.away)) return ''; if (R() > 0.62) return '';
  if (a < 13) { L.push('bola', 'livro'); if (FORA.includes(d.l) && d.h !== 'n') L.push('pipa', 'pipa'); }
  else { if (c.music || (k.violao || 0) >= 35) L.push('violao', 'violao', 'violao'); if (c.fb || (k.futebol || 0) >= 45) L.push('bola', 'bola', 'bola'); if (c.pol || c.act || (k.canto || 0) >= 55) L.push('micro'); const js = G.job && !G.job.pt; if (js && a < 66) L.push('mala'); if (a < 20) L.push('celular', 'celular', 'livro'); else L.push('cafe', 'celular', 'sacola', 'livro'); if (a >= 60) L.push('regador', 'flor', 'cafe'); if (a >= 35 && ['casa', 'pais', 'sobrado', 'sitio', 'filho'].includes(d.l)) L.push('regador'); }
  return um(R, L);
};
// ======================================================================
// O DESCRITOR DA CENA
// ======================================================================
const DOFUTURO = ['dirig', 'trem', 'chuva', 'rio', 'pombo'];
const COR_CARRO = ['#ff5a4e', '#4d7cfe', '#e6ebee', '#3a4148', '#ffb627', '#8b98a5', '#2bb3a3'];
const obra = (G, L) => {
  const h = L.h, r = []; let c = '';
  const ref = h ? h.hmRef || [] : (G.hm && G.hm.ref) || [];
  if (Array.isArray(ref)) { if (ref.includes('piscina')) r.push('p'); if (ref.includes('jardim')) r.push('j'); if (ref.includes('varanda')) r.push('v'); }
  const car = (G.assets || []).find(a => /carro/.test(a.kind || '')); if (car) c = hash(car.uid || car.name) % COR_CARRO.length;
  return r.join('') + (c === '' ? '' : 'c' + c);
};
const obraDe = t => { t = String(t || ''); const m = t.match(/c(\d)/); return { pis: t.includes('p'), jar: t.includes('j'), var: t.includes('v'), car: m ? COR_CARRO[+m[1]] : '' }; };
const vizinha = G => { const nb = G.hm && G.hm.nb; return nb ? Object.assign({ id: 'viz' + nb.first, alive: true }, { first: nb.first, last: nb.last || '', g: nb.g, age: Math.max(18, nb.age || 40) }) : { id: 'viz' + st(G).s, first: 'Vizinha', last: '', g: 'f', age: 58, alive: true }; };
const semAv = p => (p.av ? p : Object.assign({}, p, { av: avDe(p) }));
const avDe = p => { const h = hash(p.id + p.first); return { skin: h % 7, hair: (h >>> 3) % 8, style: (h >>> 6) % 6, eye: (h >>> 9) % 4, glasses: (h >>> 12) % 3 === 0, beard: false, freckles: false }; };
const cena = (G, L) => {
  const y = G.year, x = data(G, L), T = tempo(st(G).s, y, G.city, G.country, L.l, x, deLuto(G)), fal = falta(G, L), casado = L.l !== 'cela';
  const pets = casado && !['maternidade', 'quartel', 'escola', 'republica', 'nave', 'marte', 'favor', 'quarto'].includes(L.l) ? (G.npcs || []).filter(p => p.alive && p.rel === 'pet' && p.species !== 'ET marciano' && (p.species !== 'Cavalo' || ['sitio', 'mansao', 'casa', 'pais'].includes(L.l))).slice(0, 2) : [];
  const FU = B.sys.futuro, fu = FU && FU.viva && y > 2030 ? DOFUTURO.filter(i => seg(() => FU.viva(i, G), false)) : [];
  const g = [{ p: G.me, a: G.me.age, eu: 1, agora: 1 }].concat(gente(G, L).map(p => ({ p: semAv(p), a: p.age, agora: 1 })));
  const d = Object.assign({ y, c: G.city, p: G.country, l: L.l, f: L.f, fac: L.fac, fase: L.fase, v: semente(G, L), x, g, b: pets, cad: fal ? { p: fal, f: fal.g === 'f' } : null, fu, ob: obraDe(obra(G, L)), fr: g.some(q => !q.eu && q.a <= 2) || G.me.age === 1 || G.me.age === 2 }, T);
  const R = sorte((st(G).s ^ Math.imul(y + 5, 0xc2b2ae35)) >>> 0); d.ex = !deLuto(G) && mudou(G) && x !== 'cas' ? (FORA.includes(L.l) && L.l !== 'escola' ? 'mudanca' : ALTO.includes(L.l) ? 'caixas' : '') : rua(R, L.l, T, x, G.country, G.me.age); d.mao = naMao(G, R, d);
  if (!d.mao && G.me.age >= 3 && !deLuto(G) && R() < 0.3) g[0].oi = 1; if (g[1] && g[1].a > 17 && R() < 0.24) g[1].mao = um(R, ['cafe', 'sacola', 'livro', 'flor']);
  const gv = G.gv && G.gv.p; if (gv && typeof gv === 'object') for (const q of g) if (q.eu ? gv.g === 'eu' : gv.gid === q.p.id) q.gr = 1;
  if (FU && FU.robo && seg(() => FU.robo(G), null)) d.robo = 1;
  if (['pais', 'casa', 'sobrado', 'filho'].includes(L.l)) { const nb = vizinha(G); d.nbp = nb; d.nb = VA.cara(semAv(nb), nb.age); }
  return d;
};
VI.cena = cena;

// ---------- em palavras, para quem não vê o desenho ----------
const NOMEL = { maternidade: 'a maternidade', pais: 'a casa da família', paisap: 'a varanda do apartamento da família', escola: 'a escola', republica: 'a república', kit: 'a quitinete', quarto: 'o quarto alugado', favor: 'o sofá de favor', apto: 'a varanda do apartamento', cobertura: 'a cobertura', casa: 'a sua casa', sobrado: 'o seu sobrado', praia: 'a casa de praia', sitio: 'o sítio', mansao: 'a mansão', castelo: 'o castelo', ilha: 'a ilha', vila: 'a vila militar', quartel: 'o quartel', palacio: 'o palácio', cela: 'a cela', nave: 'a nave', marte: 'a base em Marte', filho: 'a casa que te acolheu' };
const HORAN = { d: 'meio-dia', m: 'manhã', t: 'fim de tarde', n: 'noite', a: 'amanhecer' }, ESTN = { v: 'verão', o: 'outono', i: 'inverno', p: 'primavera' };
const DATAN = { natal: 'Natal', reveillon: 'virada do ano', junina: 'festa junina', copa: 'ano de Copa', carnaval: 'Carnaval', bruxa: 'noite das bruxas', cas: 'dia de casamento', form: 'formatura', niver: 'aniversário' };
const nomeL = d => (d.l === 'escola' && d.fac ? 'a faculdade' : d.l === 'filho' && d.g[1] ? `a casa de ${d.g[1].p.first}` : NOMEL[d.l] || 'a sua casa');
const legenda = d => {
  const L0 = nomeL(d), t = L0.replace(/^./, c => c.toUpperCase()).replace(/^(A|O) /, '');
  const q = d.l === 'marte' ? 'Marte' : d.l === 'nave' ? (d.fase === 'volta' ? 'A caminho da Terra' : 'A caminho de Marte') : d.c;
  const ce = d.l === 'marte' || d.l === 'nave' ? '' : `${HORAN[d.h].replace(/^./, c => c.toUpperCase())} de ${ESTN[d.e]}${d.t === 'chuva' ? ', com chuva' : d.t === 'neve' ? ', com neve' : ''}${d.x ? `, ${DATAN[d.x]}` : ''}.`;
  return `${t.replace(/^./, c => c.toUpperCase())}, ${q}, ${d.y}. ${ce}`.trim();
};
VI.legenda = legenda;

// ======================================================================
// TOQUES: uma graça curta por coisa. Sem efeito nenhum nos números.
// ======================================================================
// baralho na memória: não repete até acabar, e não pesa no save
const BAR = {};
const tira1 = (k, a) => { if (!BAR[k] || BAR[k].n !== a.length || !BAR[k].i.length) { const i = a.map((_, j) => j).sort(() => Math.random() - 0.5); if (BAR[k] && a.length > 1 && i[0] === BAR[k].u) i.push(i.shift()); BAR[k] = { n: a.length, i, u: -1 }; } BAR[k].u = BAR[k].i.shift(); return a[BAR[k].u]; };
const nbNome = G => { const nb = G.hm && G.hm.nb; if (!nb) return 'A vizinha'; return nb.age >= 55 && (!nb.c || nb.c === 'BR' || nb.c === 'AO') ? gp(nb, 'Seu ', 'Dona ') + nb.first : nb.first; };
const gatoNome = G => { const c = G.hm && G.hm.nb && G.hm.nb.cat; return c ? c[0] : 'O gato do vizinho'; };
const TQ = {
  janela: c => { const n = nbNome(c.G); return ['Quem está na janela', [`${n} acenou da sua janela. Veio pedir açúcar e ficou para o café.`, `${n} apareceu na sua janela para avisar que o portão está aberto.`, `${n} sabe a que horas você dormiu ontem. Contou isso sorrindo.`, `${n} acenou com a xícara. A xícara é sua.`, `${n} abriu a sua janela. Disse que a casa precisava respirar.`, `${n} perguntou se está tudo bem. Já sabia a resposta.`, `${n} fechou a cortina devagar, do jeito de quem não estava olhando.`, `${n} jura que viu uma onça. Era o gato, de lado.`, `${n} trouxe um bolo e ficou para ver se você gostou.`, `${n} regou as plantas. As plantas são de plástico, e ninguém teve coragem.`, `${n} mandou você entrar porque ia chover. Choveu.`, `${n} estava só testando a janela. Está aprovada.`]]; },
  arvore: c => ['A árvore', c.d.neve ? ['O galho soltou um monte de neve exatamente onde você ia pisar.', 'A árvore está pelada e serena. Você está de três casacos.', 'Um esquilo passou, viu a neve e desistiu do dia.'] : ['Caiu uma folha. A árvore já começou a próxima.', 'Três passarinhos saíram voando. Um esqueceu para onde ia.', 'Tem uma pipa presa lá em cima. Ninguém da rua assume.', 'A árvore viu tudo o que aconteceu nesta rua. Por sorte, é discreta.', 'Um galho apontou para a sua janela. Foi só o vento.', 'Um casal de pássaros está discutindo a decoração do ninho.', 'Alguém gravou duas letras no tronco. Uma foi riscada depois.', 'Você abraçou a árvore quando ninguém estava vendo. A vizinha viu.']],
  varal: c => ['O varal', c.d.fr ? ['Uma dúzia de fraldas no varal. É o resultado de uma manhã.', 'O vento levou uma fralda. Que bom que era a limpa.', 'Fraldas, fraldas e uma meia minúscula sem par.'] : ['O vento levou uma meia. A outra vai passar o ano procurando.', 'Uma camiseta foi parar no quintal do vizinho. Ele já está usando.', 'A roupa estava quase seca. Foi só alguém dizer isso em voz alta.', 'Tem um pregador aí que está na família há mais tempo que você.']],
  piscina: () => ['A piscina', ['Caiu uma folha na piscina. Limpar custa mais que a folha.', '"A água está ótima", disse quem já entrou e está tremendo.', 'Três parentes ligaram perguntando se você está em casa.', 'Tem uma boia de flamingo aí. Ninguém sabe de quem é.']],
  carro: c => ['O carro', ['O carro fez um barulho novo. Você aumentou o rádio e resolveu.', 'O alarme disparou. A rua inteira olhou, menos você.', 'Tinha um papel no para-brisa. Era só propaganda de pizza. Você respirou.', 'O banco de trás guarda farelo de três viagens diferentes.'].concat(c.d.y >= 2045 ? ['O carro estacionou sozinho e olhou em volta para ver se alguém viu.'] : [])],
  balanco: () => ['A cadeira de balanço', ['A cadeira range no mesmo tom desde que foi comprada. Já virou música da casa.', 'Você balançou duas vezes e cochilou na terceira.', 'Quem senta nessa cadeira começa a frase com "no meu tempo".', 'A cadeira balançou sozinha. Todo mundo concordou que foi o vento.']],
  bandeira: c => ['A bandeira', c.d.l === 'marte' ? ['Aqui quase não venta. A bandeira balança por um arame e muita fé.', 'Pregaram a bandeira torta. Refazer custa 40 milhões.'] : ['A bandeira enrolou no mastro. Três pessoas olharam e ninguém se ofereceu.', 'O vento parou bem na hora da foto.', 'A bandeira subiu torta. Vai ficar torta, com muito respeito.', 'Deu um vento bonito. Todo mundo estufou o peito sem querer.']],
  sentinela: () => ['A sentinela', ['A sentinela perguntou quem vem lá. Era você. Você mostrou a carteira.', 'A sentinela não pisca desde as seis. Já tem aposta no alojamento.', 'A sentinela espirrou em posição de sentido.', 'A sentinela tem uma bala de menta no bolso e um segredo.']],
  tanque: c => c.d.f === 'mb' ? ['O navio', ['O navio apitou. Duas gaivotas pediram transferência.', 'Lavaram o convés. O mar molhou de novo em seguida.', 'O navio balançou. O café também.']] : c.d.f === 'fab' ? ['O avião', ['O avião passou baixo. Todo varal da região mudou de dono.', 'Lá em cima, silêncio. Aqui embaixo, caiu um pedaço do reboco.', 'O avião fez uma curva linda. O pessoal do rancho nem levantou o garfo.']] : ['O tanque', ['O tanque pegou na quarta tentativa. Moral alta.', 'O tanque faz 400 metros por litro, descendo.', 'Alguém lavou o tanque ontem. Suas costas lembram quem foi.']],
  galinha: () => ['As galinhas', ['A galinha correu para um lado, mudou de ideia e correu para o outro.', 'A galinha botou um ovo e fez um discurso.', 'A galinha te encarou. Ela sabe quem fez a canja.', 'As duas brigaram por um grão de milho. Tinha um saco inteiro do lado.']],
  pomar: () => ['O pomar', ['Caiu uma laranja. A vaca viu primeiro.', 'Tem fruta para a família, para os vizinhos e para um sabiá muito folgado.', 'Você escolheu a laranja mais bonita. Estava azeda de propósito.', 'O pé está carregado. Alguém vai ouvir a palavra "geleia" o mês inteiro.']],
  vaca: () => ['A vaca', ['A vaca mugiu. Era só isso mesmo.', 'A vaca mastigou olhando para você por um minuto inteiro. Você piscou primeiro.', 'A vaca tem um lugar preferido, que é o meio da estrada.']],
  rede: () => ['A rede', ['A rede deu uma volta completa. Por sorte, vazia.', 'Deitar é fácil. Sair da rede exige planejamento.', 'Você ia só descansar os olhos. Perdeu a tarde inteira, sem arrependimento.', 'O gancho rangeu. O almoço foi reforçado.']],
  guarda: () => ['O guarda-sol', ['O vento levou o guarda-sol. Você correu com dignidade só nos primeiros dez metros.', 'Areia no protetor, protetor na areia.', 'Passou alguém vendendo queijo na brasa. Você acordou na hora.']],
  fonte: () => ['A fonte', ['Tem 37 moedas na fonte. Trinta e seis são suas.', 'Um passarinho tomou banho e foi embora sem pagar.', 'A fonte engasgou, tossiu e voltou com elegância.']],
  mansao: () => ['A mansão', ['São doze janelas. Você usa duas e um pedaço da cozinha.', 'Acendeu a luz do terceiro quarto de hóspedes. Não tem hóspede.', 'Alguém acenou da sacada. Era para o jardineiro.']],
  armadura: () => ['A armadura', ['A armadura se mexeu. Tem um rato morando no capacete.', 'A armadura faz guarda há séculos e nunca pediu aumento.', 'Você cumprimentou a armadura por educação. De novo.']],
  caranguejo: () => ['O caranguejo', ['O caranguejo passou de lado, como quem deve dinheiro.', 'O caranguejo levantou a garra. Você acenou de volta, na dúvida.', 'O caranguejo chegou antes de você e se comporta como síndico.']],
  veleiro: () => ['O veleiro', ['O veleiro deu meia-volta. Esqueceram o protetor solar.', 'Alguém acenou do barco. Você acenou. Ninguém se conhece.', 'O veleiro está parado há três dias. Chamam isso de regata.']],
  guarda_real: () => ['O guarda real', ['O guarda não riu. Por dentro, foi um escândalo.', 'Um pombo pousou no chapéu. O guarda não se mexeu. O pombo gostou do bairro.', 'O guarda piscou. Vai constar no relatório.', 'Você fez careta. O guarda respirou meio segundo mais fundo.']],
  sino: c => c.d.fac ? ['A faculdade', ['A biblioteca está cheia. A tomada é o item mais disputado.', 'Três pessoas dormem no gramado. Duas têm prova agora.', 'O xerox fechou para o almoço às dez.', 'Todo mundo tem um grupo de estudos. Ninguém sabe onde ele se reúne.']] : ['A escola', ['Tocou o sinal. O portão nunca viu tanta velocidade.', 'Alguém escreveu na parede. A professora corrigiu a concordância.', 'A cantina abriu. A fila já estava pronta.', 'Tem uma bola no telhado desde a turma passada.']],
  gangorra: () => ['A gangorra', ['A gangorra só funciona com alguém disposto a perder.', 'A gangorra rangeu. Três crianças gritaram "minha vez".', 'Você sentou numa ponta. A sua mochila subiu na outra.']],
  bike: () => ['A bicicleta', ['Levaram o banco da bicicleta. Só o banco.', 'A bicicleta está presa por três cadeados e muita esperança.', 'O pneu está murcho desde o primeiro semestre.']],
  republica: () => ['A república', ['Alguém ligou o som. Alguém pediu para baixar. É a mesma pessoa, em dias diferentes.', 'A louça da pia completou um semestre.', 'A escala da faxina voou pela janela. Ninguém desceu para buscar.', 'Moram quatro no contrato. No banheiro tem onze escovas.']],
  sofa: c => c.d.l === 'favor' ? ['O sofá', ['O sofá é de dois lugares. Você ocupa um comprimento e meio.', 'Dentro do sofá: duas moedas, um controle e um biscoito.', 'Você dobrou o lençol às sete para ninguém reparar. Repararam e fizeram café.']] : ['O sofá na calçada', ['Deixaram o sofá na calçada para alguém levar. Levaram as almofadas.', 'Dentro do sofá: duas moedas, um controle e um primo.', 'O sofá entrou pela janela em março. Pela janela ele não sai mais.']],
  gato: c => { const n = gatoNome(c.G); return ['O gato e o vaso', [`${n} olhou para o vaso. Olhou para você. Derrubou o vaso.`, `${n} derrubou o vaso e ficou olhando, para conferir a gravidade.`, 'O vaso caiu. O gato assistiu com interesse científico.', 'O vaso caiu. O gato estava do lado, sem uma gota de remorso.', `${n} passeia na sua varanda e acha que você é a visita.`, `${n} empurrou o vaso um centímetro. Amanhã tem mais.`, 'O vaso caiu, quicou e sobreviveu. O gato anotou.', `${n} deitou no único pedaço de sol da varanda. Era o seu.`]]; },
  planta: () => ['A planta', ['A planta cresceu um dedo. Nos planos dela, a varanda inteira é só o começo.', 'Você conversou com a planta. Ela ouviu melhor que muita gente.', 'Nasceu uma folha nova. Você já contou para três pessoas.', 'A planta antiga morreu e você comprou outra igual. Ninguém precisa saber.', 'Você tirou uma folha seca com todo o cuidado. Caíram mais quatro.', 'Você regou. Lembrou que já tinha regado. A planta está fazendo natação.']],
  mesinha: () => ['A mesinha', ['O vaso de flores tombou. A toalha bebeu quase tudo.', 'Duas cadeiras. Uma é sua, a outra é da roupa dobrada.', 'O café esfriou enquanto você olhava a vista. Valeu.']],
  geladeira: c => ['A geladeira', ['Você abriu a geladeira, olhou e fechou. Lá dentro, nada mudou.', c.d.p === 'BR' ? 'Tem um pote de sorvete no congelador. É feijão.' : 'Tem um pote de sorvete no congelador. É sopa.', 'O ímã da pizzaria é a peça mais valiosa da porta.', 'A luz da geladeira é a melhor iluminação da casa.']],
  fogao: () => ['O fogão', ['A água ferveu. É o prato mais seguro que você faz.', 'Queimou embaixo e ficou cru em cima. Na média, está no ponto.', 'A tampa pulou. O macarrão quis dar opinião.', 'Só uma boca funciona, e ela sabe da própria importância.']],
  vaso: () => ['O vaso', ['A plantinha virou para o sol. Faz bem para vocês dois.', 'O vaso escorregou e você pegou no ar. Ninguém viu. Nunca ninguém vê.', 'Você regou a planta de plástico. De novo.']],
  retrato: () => ['O retrato', ['O retrato é do finado marido da dona da casa. O olhar dele te acompanha até a cozinha.', 'O retrato entortou três graus. A dona da casa percebeu lá do quintal.', 'O senhor do retrato parece saber do pacote de bolacha.']],
  tv: () => ['A televisão', ['A antena só pega com alguém segurando. Você ficou em pé até o fim da novela.', 'Um tapa do lado e a TV voltou. Dois tapas e ela mudou de canal.', 'Entrou chuvisco na tela. A dona da casa achou que a história melhorou.']],
  colcha: () => ['A cama', ['Colcha de crochê: três anos de trabalho e um calor que ninguém pediu.', 'A cama range uma nota só. Você já compôs em cima.', 'Embaixo da cama tem uma mala, dois chinelos e um silêncio.']],
  mala: () => ['A mala', ['A mala continua feita. Desfazer seria admitir.', 'Sua vida cabe numa mala, e o zíper reclama.', 'Você procurou uma meia e achou uma foto. Demorou mais do que devia.']],
  painel: () => ['O painel', ['Tocou um alarme. Era o alarme que avisa que os alarmes funcionam.', 'Acendeu uma luz vermelha. A base respondeu "hum".', 'Você apertou um botão. Todo mundo olhou.']],
  horta: () => ['A horta', ['A alface cresceu para todos os lados. Ninguém explicou a ela onde é em cima.', 'Nasceu um tomate. A tripulação inteira tirou foto com ele.', 'A alface tem nome. Vai ser um jantar difícil.']],
  garrafa: () => ['O suco solto', ['O suco escapou. Três pessoas de boca aberta resolveram a situação.', 'A gota passou na sua frente com a calma do universo.', 'Você correu atrás do suco. Sem chão, isso leva um tempo.']],
  jipe: () => ['O jipe', ['O jipe andou dois metros. Em Marte, isso dá manchete.', 'O jipe atolou. O guincho mais próximo está a milhões de quilômetros.', 'O jipe virou a câmera para você. Alguém na Terra viu o seu pijama.']],
  domo: () => ['O domo', ['No domo faz 21 graus. Lá fora, 60 negativos. Ninguém briga pelo ar-condicionado.', 'Alguém deixou a porta aberta por um segundo. O alarme chamou a pessoa pelo nome.', 'É a única árvore do planeta, e ela sabe.']],
  voce: () => ['Você', ['Você bocejou. Cinco adultos comemoraram.', 'Você abriu um olho, avaliou a situação e fechou.', 'Você chorou. A ala inteira respondeu em coro.', 'Três quilos e pouco, e já com opinião formada.', 'Você segurou um dedo e não soltou mais.']],
  berco: () => ['O bebê ao lado', ['O bebê do lado chegou vinte minutos antes e já age como veterano.', 'O bebê do lado dormiu segurando o próprio pé.', 'O bebê do lado espirrou. Você levou um susto e gostou.']],
  berco2: () => ['O outro bebê', ['Trocaram a touca, não o bebê. Conferiram duas vezes.', 'O outro bebê soluçou. Foi o acontecimento da tarde.', 'O outro bebê já sorriu. A família dele contou para o corredor inteiro.']],
  beliche: () => ['O beliche', ['A cama de cima range. A de baixo responde.', 'O colchão tem a forma de quem veio antes.', 'Quem dorme em cima ronca. Você já sabe a música de cor.']],
  riscos: c => ['Os riscos na parede', ['Alguém perdeu a conta e recomeçou do zero.', 'Você fez mais um risco. O dia ficou com nome.', c.G.prison && c.G.prison.left > 0 ? `Pela sua conta, falta${c.G.prison.left > 1 ? 'm' : ''} ${B.anos(c.G.prison.left)}.` : 'Você contou de novo. Deu igual.']],
  rato: () => ['O rato', ['O rato entrou, olhou em volta e saiu. Ele pode.', 'O rato levou metade do pão e deixou a outra metade, por educação.', 'O rato tem visita marcada toda quinta.']],
  mudanca: () => ['O caminhão de mudança', ['O caminhão chegou. Sua vida inteira coube, menos o sofá.', 'A caixa escrita "frágil" veio embaixo. Sempre vem.', 'Falta uma caixa. Você só vai lembrar qual em novembro.', 'O pessoal da mudança já conhece a sua coleção de potes sem tampa.']],
  caixas: () => ['As caixas da mudança', ['Tem uma caixa escrita "coisas". Ninguém abre há dias.', 'Você achou o abridor na caixa do banheiro.', 'A última caixa vai ficar fechada até a próxima mudança.', 'Você sentou numa caixa e jantou em cima da outra. Primeira noite boa.']],
  sorvete: () => ['O carrinho de sorvete', ['O sorvete derreteu no caminho entre a mão e a boca.', 'Você pediu de uva. Sua língua vai contar para todo mundo.', 'O carrinho tocou a musiquinha. Apareceram onze pessoas do nada.', 'Hoje só tinha de milho. Você levou dois.']],
  pipoca: () => ['O carrinho de pipoca', ['Doce ou salgada? Você pediu metade e metade, e o silêncio foi pesado.', 'Uma pipoca caiu. Quatro pombos assinaram contrato.', 'O cheiro chegou antes do carrinho. A fila chegou antes dos dois.']],
  pombos: () => ['Os pombos', ['Os pombos voaram dois metros e pousaram. Já foi muita coisa.', 'Um pombo te encarou. Ele lembra do pão de ontem.', 'Três pombos em reunião. Você era a pauta.']],
  banco: () => ['O banco da praça', ['Você ia sentar. A tinta ainda está fresca.', 'Riscaram um coração no banco. As iniciais não são suas, mas você torceu.', 'Neste banco já se resolveu o país umas quinhentas vezes.']],
  bici: () => ['A bicicleta', ['A corrente saiu. Agora a sua mão também está de luto.', 'A bicicleta virou cabide há uns meses. Está indo bem no cargo.', 'Você prometeu pedalar toda manhã. A bicicleta ouviu e não comentou.']],
  gari: () => ['A lixeira', ['Alguém separou o lixo certinho. Alguém misturou tudo de novo.', 'Tem um bilhete na lixeira: "não é aqui". É ali.', 'O caminhão passou cedo. Você correu de chinelo atrás dele.']],
  pipas: () => ['As pipas', ['Uma pipa cortou a outra. A rua inteira saiu correndo olhando para cima.', 'A pipa azul está ganhando. Ninguém sabe do quê.', 'A linha acabou, a pipa foi embora e alguém aprendeu a perder.']],
  balao: () => ['O balão', ['O balão passou devagar. Alguém lá em cima acenou para a cidade inteira.', 'O balão sumiu atrás dos prédios. Você ficou torcendo.', 'De lá de cima, a sua casa é um pontinho com gente dentro.']],
  churrasco: () => ['A churrasqueira', ['O vizinho de cima fechou a janela. O de baixo perguntou que horas sai.', 'Todo mundo dá palpite. Só um segura o garfo.', 'O pão de alho saiu primeiro e acabou antes de esfriar.']],
  telescopio: () => ['O telescópio', ['Você apontou para a Lua e achou a janela de alguém. Pediu desculpa em voz baixa.', 'Você viu um anel em volta de um planeta. Chamou todo mundo. Saiu do foco.', 'Era uma estrela cadente ou um avião. Você fez o pedido do mesmo jeito.']],
  neveboneco: () => ['O boneco de neve', ['O boneco de neve ficou parecido com alguém da família. Ninguém diz quem.', 'O nariz caiu. Um passarinho agradeceu a cenoura.', 'O boneco de neve durou três dias a mais que o combinado.']],
  robo: c => { const r = seg(() => B.sys.futuro.robo(c.G), {}) || {}, n = r.n || r.nm || 'O robô'; return ['O robô', [`${n} varreu a calçada. Varreu de novo, porque ninguém elogiou.`, `${n} regou a planta, o tapete e um pedaço do sofá.`, `${n} disse bom dia para o micro-ondas. São da mesma marca.`, `${n} parou para olhar a vista. Ninguém programou isso.`]]; },
  fogueira: () => ['A fogueira', ['A fogueira estalou. Todo mundo deu um passo para trás e fingiu que não.', 'A batata-doce está pronta há dez minutos e vai ficar quente para sempre.', 'Alguém pulou a fogueira. Alguém da família foi atrás segurando o chinelo.']],
  comida: () => ['A mesa da festa', ['Tem milho cozido, bolo de milho, pamonha e curau. E uma maçã, para variar.', 'Alguém já comeu o canto do bolo. Ninguém viu, todo mundo sabe.', 'O pé de moleque ganhou do dente. De novo.']],
  bola: () => ['A bola', ['Você chutou. A bola fez o que quis.', 'Gol. O goleiro era o portão.', 'A bola caiu no quintal ao lado. Acabou o campeonato.', 'Três embaixadinhas. Na sua história vão ser trinta.']],
  arvnatal: () => ['A árvore de Natal', ['Queimou uma luzinha. As outras 99 apagaram por solidariedade.', 'A estrela da ponta está torta em todas as fotos da família.', 'O presente com o seu nome tem jeito de meia.', 'Uma bolinha caiu e rolou. Vai aparecer em março, embaixo do sofá.']],
  fogos: () => ['Os fogos', ['Estourou um azul. Você disse "olha", para ninguém e para todo mundo.', 'Você fez um pedido. Foi o mesmo do ano passado.', 'Dez, nove, oito... alguém gritou "feliz ano novo" no sete.', 'O último demorou. Todo mundo ficou esperando mais um.']],
  estandarte: () => ['O bloco', ['O estandarte entortou no vento. O bloco achou que era coreografia.', 'Glitter. Sai da sua casa em três anos.', 'O bloco saía às oito. Às onze só tinha chegado a tuba.']],
  bolo: () => ['O bolo', ['Você soprou. Uma vela acendeu de novo. Era daquelas.', 'Cortaram fatias iguais, segundo quem cortou.', 'Cantaram parabéns em quatro tons. Um deles estava certo.', 'Você fez um pedido. O balão amarelo ouviu e não vai contar.']],
  abobora: () => ['As abóboras', ['A abóbora ficou com a cara de quem viu o preço dos doces.', 'Bateram na porta. Era um fantasma de um metro, pedindo chocolate.', 'A vela apagou. Ficou bem mais assustador.']],
  cadeira: c => { const p = c.d.cad.p, n = p.first; return [`A cadeira de ${n}`, [`A cadeira de ${n}. Ninguém combinou nada, mas ninguém senta.`, `Bateu um vento e a cadeira rangeu do jeito de sempre.`, `Você ainda separa uma xícara a mais.`, `${n} sentava aqui e dizia que ia chover. Quase sempre acertava.`, `Deu vontade de contar para ${n} uma coisa boba do dia.`]]; }
};
const tqEu = G => {
  const a = G.me.age, i = [];
  if (G.prison) return ['Você olhou a janela. Passou um avião. Você ficou até o fim.', 'Você deu doze passos. A cela tem seis.', 'Você decorou o formato daquela nuvem.', 'Você contou até mil. Sobrou dia.'];
  if (G.space && G.space.away) return ['Você deu uma cambalhota. Não dá mais para saber qual é o chão.', 'Você procurou a Terra pela janela e deu tchau.', 'Você tentou espreguiçar e foi parar do outro lado.'];
  if (a >= 6 && deLuto(G)) return ['Você ficou na janela um tempo. Ninguém perguntou nada, e foi bom assim.', 'Você achou um casaco que não era seu e guardou no mesmo lugar.', 'Você riu de uma lembrança e deixou a risada durar.', 'Você arrumou a mesa e contou um prato a mais. Deixou ele lá.'];
  if (a <= 2) return ['Você tentou morder o próprio pé. Conseguiu.', 'Você achou a sua mão. De novo. Que dia.', 'Você riu de uma coisa que só você viu.'];
  if (a <= 12) return ['Você acenou para um avião. Deu para ver que o avião gostou.', 'Você achou um graveto perfeito. Ninguém pode jogar fora.', 'Joelho ralado, dia excelente.', 'Você foi pisando só nas linhas da calçada. O resto era lava.'];
  if (a <= 19) return ['Você disse "já vou" e continuou onde estava.', 'Você fingiu que não era com você. Era com você.', 'Você testou um jeito novo de andar. Voltou ao antigo.', 'Você passou vinte minutos escolhendo a pose espontânea.'];
  if (a < 65) return ['Você acenou para alguém que acenava para outra pessoa.', 'Você saiu, voltou para conferir a porta e ela estava trancada.', 'Você se espreguiçou e alguma coisa estalou. Melhor não investigar.', 'Você lembrou de uma vergonha antiga. Passou. Voltou.', 'Você parou um minuto para olhar a vista. Fazia tempo.', 'Você tirou do bolso uma nota velha. Melhor notícia da semana.', 'Você ensaiou uma resposta genial para uma conversa de três anos atrás.', 'Você deu um tropeço e emendou numa corridinha. Ninguém acreditou.'];
  return ['Você acenou para a rua inteira. A rua inteira acenou de volta.', 'Você levantou, esqueceu por quê e aproveitou para olhar a vista.', 'Você contou a história de sempre. Ficou melhor que da última vez.', 'Você cumprimentou uma pessoa jovem de 60 anos.', `Você ficou olhando o fim do dia, sem pressa nenhuma.`];
};
const tqGente = (G, p, d) => {
  const n = p.first, a = p.age;
  if (a >= 6 && G.me.age >= 4 && deLuto(G)) return [`${n} sentou do seu lado. Não precisou dizer nada.`, `${n} segurou a sua mão um pouco mais que o normal.`, `${n} fez café para todo mundo e esqueceu de pôr o pó. Vocês beberam a água quente.`, `${n} começou a contar uma história antiga. Você já sabia o final e quis ouvir.`];
  if (p.rel === 'mae' || p.rel === 'pai') { const m = gp(p, 'Seu pai', 'Sua mãe'); return G.me.age < 2 ? [`${m} fez uma careta. Você avaliou e aprovou.`, `${m} contou os seus dedos de novo. Continuam certos.`, `${m} dormiu em pé por quatro segundos.`] : [`${m} avisou que vai chover e foi buscar um guarda-chuva para você.`, `${m} arrumou a gola da sua roupa sem perguntar.`, `${m} pediu para você sorrir na foto. Saiu com o dedo na frente.`, `${m} perguntou se você já comeu. A resposta não importa.`]; }
  if (['conjuge', 'noivo', 'namorado'].includes(p.rel)) return [`${n} sorriu para você e depois perguntou da conta de luz.`, `${n} guardou o último pedaço para você. Deu uma mordida, mas guardou.`, `${n} disse "olha a lua". Era um poste. Vocês olharam assim mesmo.`, `${n} riu da sua piada antes do fim. Já conhecia.`, `${n} tirou um fiapo do seu ombro. Pode ser que nem houvesse fiapo.`];
  if (p.rel === 'filho' || p.rel === 'enteado') return a < 2 ? [`${n} jogou o brinquedo no chão. Você pegou. ${n} jogou de novo.`, `${n} olhou para você e deu um sorriso de um dente só.`] : a < 12 ? [`${n} mostrou um desenho. É você, com sete dedos e muito feliz.`, `${n} perguntou por que o céu é azul. E depois, por que o porquê.`, `${n} pediu colo por cinco minutos. Você ficou meia hora.`, `${n} inventou uma brincadeira. As regras mudam quando você ganha.`] : a < 20 ? [`${n} respondeu "tá". Foi uma conversa longa, para os padrões atuais.`, `${n} riu de alguma coisa no celular. Não vai explicar.`, `${n} já está quase da sua altura e faz questão de medir.`] : [`${n} disse que se muda no mês que vem. É o décimo mês que vem.`, `${n} trouxe roupa para lavar e ${d.p === 'BR' ? 'um pão de queijo' : 'um doce'} como argumento.`];
  if (p.rel === 'irmao') return [`${n} te empurrou de leve. Foi carinho, segundo ${gp(p, 'ele', 'ela')}.`, `${n} contou até três para a foto e saiu correndo no dois.`, `${n} jurou que não foi ${gp(p, 'ele', 'ela')}. Jurou antes da pergunta.`];
  if (d.l === 'filho') return [`${n} trouxe um café sem você pedir.`, `${n} arrumou a sua manta e fingiu que passava por ali.`, `${n} aumentou a televisão só um pouco, do jeito que você gosta.`];
  return [`${n} acenou. Você acenou. Ninguém tinha assunto, e foi ótimo.`, `${n} contou uma história pela metade. A outra metade fica para amanhã.`, `${n} bocejou, você bocejou, e assim passou a tarde.`];
};
const tqBicho = p => {
  const n = p.first || 'O bicho', a = gp(p, 'o', 'a');
  if (p.species === 'Cachorro') return [`${n} latiu para uma sacola. A sacola recuou.`, `${n} enterrou alguma coisa. Confira os seus chinelos.`, `${n} girou três vezes e deitou no mesmo lugar.`, `${n} abanou o rabo e derrubou um copo. Ninguém ficou com raiva.`];
  if (p.species === 'Gato') return [`${n} piscou devagar. Em gato, isso é um abraço.`, `${n} te ignorou com muito empenho.`, `${n} ficou olhando para um canto vazio. Você preferiu não perguntar.`, `${n} entrou numa caixa menor que ${a === 'o' ? 'ele' : 'ela'} e venceu.`];
  if (p.species === 'Papagaio') return [`${n} repetiu uma palavra que você não ensinou.`, `${n} imitou o telefone. Você levantou para atender.`, `${n} deu bom dia. São seis da tarde.`];
  return [`${n} olhou para você como quem lembra da hora da comida.`, `${n} continua achando que a casa é ${gp(p, 'dele', 'dela')}.`, `${n} fez uma pausa importante e não explicou.`];
};
VI.tira = (k, a) => tira1(k, a); VI.TQ = TQ; VI.tqEu = tqEu; VI.tqGente = tqGente; VI.tqBicho = tqBicho;
// rótulo e frase de um ponto da cena
const fala = VI.fala = (k, h, d, G) => {
  if (k === 'eu') return ['Você', tqEu(G), 'eu' + (G.prison ? 'p' : '') + Math.floor(G.me.age / 20)];
  if (k === 'gente') return [h.q.p.first, tqGente(G, h.q.p, d), 'g' + h.q.p.rel + (h.q.p.age < 2 ? 0 : h.q.p.age < 12 ? 1 : h.q.p.age < 20 ? 2 : 3)];
  if (k === 'bicho') return [h.b.first || 'O bicho', tqBicho(h.b), 'b' + h.b.species];
  const f = TQ[k]; if (!f) return null; const r = f({ G, d }); return [r[0], r[1], k + (d.neve ? 'n' : '') + (d.fr ? 'f' : '') + (d.f || '') + (d.fac || '')];
};
// escolhe até 4 pontos, bem separados, sem encostar no botão de recolher
const ALVO = 47;
const ORDEM = h => (h.k === 'cadeira' ? 0 : h.datas ? 1 : h.k === 'voce' ? 1 : h.ext ? 1.5 : h.k === 'robo' ? 2 : h.k === 'bicho' ? 3 : h.casa === 1 ? 2.5 : h.k === 'eu' ? 4 : h.k === 'gente' ? 5 : 6);
const DATAK = ['fogueira', 'comida', 'bola', 'arvnatal', 'fogos', 'estandarte', 'bolo', 'abobora'];
const pontos = (hs, d, G) => {
  let casa = 0; const L = hs.filter(h => TQ[h.k] || ['eu', 'gente', 'bicho'].includes(h.k)).map(h => Object.assign({}, h, { datas: DATAK.includes(h.k), casa: TQ[h.k] && !DATAK.includes(h.k) && !['cadeira', 'robo'].includes(h.k) && !h.ext ? ++casa : 0 }));
  L.sort((x, y) => ORDEM(x) - ORDEM(y)); const R = [];
  for (const h of L) {
    const w = Math.max(ALVO, h.w), hh = Math.max(ALVO, h.h); let x = h.x + h.w / 2 - w / 2, y = Math.max(0, Math.min(92 - hh, h.y + h.h / 2 - hh / 2));
    x = Math.max(0, Math.min(360 - w, x)); if (x + w > 316 && y < 40) { y = 40; }
    const alt = Math.min(hh, 92 - y), q = { x, y, w, h: alt, k: h.k, src: h };
    const bate = R.some(r => { const ix = Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x), iy = Math.min(r.y + r.h, q.y + q.h) - Math.max(r.y, q.y); return ix > 6 && iy > 6; });
    if (!bate) R.push(q); if (R.length >= 4) break;
  }
  return R.sort((a, b) => a.x - b.x);
};
VI.pontos = pontos;

// ======================================================================
// A FAIXA
// ======================================================================
const temDom = () => typeof document !== 'undefined' && !!document.head;
const cfg = () => B.meta.settings || (B.meta.settings = {});
const fechada = () => cfg().janela === 'fechada';
let el = null, tela = null, dentro = null, vivo = null, bolha = null, svgAtual = '', larg = 0, alt = 0, chave = '', dAtual = null, pend = 0, tBolha = 0;
const assina = G => { const L = lugar(G), me = G.me; return [G.year, me.age, L.l, L.fase || '', G.city, st(G).s, L.h ? L.h.uid : '', obra(G, L), JSON.stringify(me.av || 0).length + '.' + hash(JSON.stringify(me.av || 0)), gente(G, L).map(p => p.id).join(), (falta(G, L) || {}).id || '', (G.npcs || []).filter(p => p.rel === 'pet' && p.alive).length, (G.moments || []).filter(m => m.age === me.age && (m.icon === '💒' || m.icon === '🎓')).length, G.job ? G.job.id : '', G.hm && G.hm.nb ? G.hm.nb.first : ''].join('|'); };
// o desenho sai em fatias curtas, uma por quadro, num rascunho fora da tela: nenhum pedaço segura o celular
let vez = 0, rascunho = null;
const FATIA = 4, quadro = f => requestAnimationFrame(f);
const traca = (svg, minha, pronto) => {
  if (!larg || !alt) { larg = el.clientWidth; alt = el.clientHeight; } if (!larg || !alt) return;
  const k = Math.min(2, window.devicePixelRatio || 1), w = Math.round(larg * k), h = Math.round(alt * k); if (!rascunho) rascunho = document.createElement('canvas'); rascunho.width = w; rascunho.height = h;
  const x = rascunho.getContext('2d'); if (!x) { pronto(); return ativa(); } const passo = VA.pincel(x, svg, 0, 0, w, h);
  const vai = () => { if (minha !== vez) return; if (!passo(FATIA)) return quadro(vai); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } tela.getContext('2d').drawImage(rascunho, 0, 0); pronto(); };
  quadro(vai);
};
const pinta = () => {
  const G = B.G; if (!el || !G || !G.me || G.dead || fechada()) return; const minha = ++vez;
  let d, r; try { const L = lugar(G); d = cena(G, L); r = VA.cena(d); } catch (e) { console.error('paisagem', e); el.hidden = true; return; }
  el.hidden = false;
  traca(r.svg, minha, () => { dAtual = d; svgAtual = r.svg; if (vivo.firstChild) vivo.textContent = ''; el.style.background = r.ceu; quadro(() => { if (minha === vez) botoes(d, r, G); }); });
};
const botoes = (d, r, G) => {
  d.pts = pontos(r.hot, d, G); el.setAttribute('aria-label', 'Sua janela. ' + legenda(d));
  dentro.innerHTML = d.pts.map((p, i) => { const f = fala(p.k, p.src, d, G); return `<button type="button" class="vi_h" data-i="${i}" aria-label="${esc(f ? f[0] : 'Tocar')}" style="left:${(p.x / 3.6).toFixed(2)}%;top:${(p.y / 0.92).toFixed(2)}%;width:${(p.w / 3.6).toFixed(2)}%;height:${(p.h / 0.92).toFixed(2)}%"></button>`; }).join('');
};
// só quando alguém toca numa coisa o desenho vira elemento de verdade, para ela poder se mexer
const ativa = () => { if (!vivo.firstChild && svgAtual) vivo.innerHTML = svgAtual; };
const calaBoca = () => { clearTimeout(tBolha); if (bolha && !bolha.hidden) { bolha.hidden = true; el.classList.remove('fala'); } };
const diz = (t, px) => { if (!bolha) return; bolha.textContent = t; bolha.hidden = false; el.classList.add('fala'); bolha.className = 'vi_bolha' + (px < 40 ? ' esq' : px > 60 ? ' dir' : ''); clearTimeout(tBolha); tBolha = setTimeout(calaBoca, Math.min(7000, 2200 + t.length * 45)); };
const toca = i => {
  const G = B.G, d = dAtual; if (!G || !d || !d.pts || !d.pts[i]) return; const p = d.pts[i], h = p.src, f = fala(p.k, h, d, G); if (!f) return;
  diz(tira1(f[2] || p.k, f[1]), (p.x + p.w / 2) / 3.6); if (B.sfx) B.sfx('tap');
  const alvo = h.el || { berco2: 'berco2', fogos: 'fogos' }[h.k] || h.k; ativa(); let g = vivo.querySelector(`[data-k="${alvo}"]`); if (h.k === 'fogos') g = vivo.querySelector('.vi_e');
  if (g) { if (!g.querySelector('[class^=vi_]')) g.classList.add('pula'); g.classList.remove('go'); if (g.getBoundingClientRect) g.getBoundingClientRect(); g.classList.add('go'); setTimeout(() => g.classList.remove('go'), 2700); }
};
VI.toca = toca;
// some ou volta, e lembra
const recolhe = v => {
  if (v) cfg().janela = 'fechada'; else delete cfg().janela; if (B.saveMeta) B.saveMeta();
  if (!el) return; el.classList.toggle('fechada', !!v); const b = el.querySelector('.vi_seta'); b.setAttribute('aria-expanded', v ? 'false' : 'true'); b.setAttribute('aria-label', v ? 'Abrir a janela' : 'Recolher a janela');
  if (v) { dentro.innerHTML = ''; vivo.textContent = ''; svgAtual = ''; vez++; tela.width = tela.height = 1; chave = ''; dAtual = null; el.style.background = ''; calaBoca(); } else { larg = 0; atual(true); }
};
VI.recolhe = recolhe;
const monta = () => {
  const jogo = document.getElementById('scr-game'), top = document.getElementById('top'); if (!jogo || !top || !top.insertAdjacentElement) return false;
  el = document.createElement('section'); el.id = 'vi'; el.setAttribute('role', 'group');
  el.innerHTML = '<canvas class="vi_cv" aria-hidden="true"></canvas><div class="vi_in vi_vivo"></div><div class="vi_in vi_toque"></div><p class="vi_bolha" role="status" hidden></p><button type="button" class="vi_seta" aria-label="Recolher a janela" aria-expanded="true"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  top.insertAdjacentElement('afterend', el); dentro = el.querySelector('.vi_toque'); vivo = el.querySelector('.vi_vivo'); tela = el.querySelector('.vi_cv'); bolha = el.querySelector('.vi_bolha');
  el.addEventListener('click', e => { const t = e.target.closest ? e.target : null; if (!t) return; if (t.closest('.vi_seta')) { if (B.sfx) B.sfx('tap'); return recolhe(!fechada()); } const h = t.closest('.vi_h'); if (h) return toca(+h.dataset.i); if (bolha && !bolha.hidden) return calaBoca(); if (dAtual) diz(legenda(dAtual), 50); });
  if ('ResizeObserver' in window) new ResizeObserver(E => { const c = E[0].contentRect, w = Math.round(c.width), h = Math.round(c.height); if (fechada() || !w || !h || (w === larg && h === alt)) return; larg = w; alt = h; if (vez) pinta(); }).observe(el);
  if (fechada()) { el.classList.add('fechada'); const b = el.querySelector('.vi_seta'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Abrir a janela'); }
  return true;
};
// chamado a cada render: quase sempre só compara uma chave curta. O desenho sai depois do toque, fora do caminho do +1 ano
const atual = ja => {
  if (!temDom() || !B.ui || B.ui.cur !== 'game' || !B.G || !B.G.me) return; if (!el && !monta()) return; if (fechada()) return; if (B.G.dead) return;
  let k; try { k = assina(B.G); } catch (e) { return; } if (k === chave) return; const nova = !chave || ja; chave = k; calaBoca();
  clearTimeout(pend); if (nova) { pend = 0; const v = vez; if (larg) pinta(); else quadro(() => setTimeout(() => { if (v === vez) pinta(); })); dica(); } else pend = setTimeout(() => { pend = 0; if (B.ui.cur === 'game') pinta(); }, 60);
};
VI.atual = atual;
const dica = () => { if (cfg().janelaDica || !B.G || B.G.me.age > 60) return; cfg().janelaDica = 1; if (B.saveMeta) B.saveMeta(); setTimeout(() => { if (dAtual && bolha && bolha.hidden && B.ui.cur === 'game') diz('Esta é a sua janela. Ela cresce com você, e quase tudo nela responde ao toque.', 50); }, 900); };

// ======================================================================
// RETRATOS: uma linha curta por fase, para o fim
// ======================================================================
const retrato = (G, L) => {
  const g = gente(G, L).slice(0, 5).map(p => p.id), f = falta(G, L), x = data(G, L), r = { y: G.year, l: L.l, c: G.city, p: G.country };
  if (g.length) r.g = g; if (x) r.x = x; if (f) r.k = f.id; const ob = obra(G, L); if (ob) r.o = ob; if (L.f) r.f = L.f; if (L.fac) r.a = 1; if (L.fase === 'volta') r.r = 1; if (L.h) r.v = semente(G, L);
  const pt = (G.npcs || []).filter(p => p.alive && p.rel === 'pet').slice(0, 2).map(p => p.id); if (pt.length && !['cela', 'maternidade', 'quartel', 'escola', 'nave', 'marte'].includes(L.l)) r.b = pt; return r;
};
const PASSAGEM = ['escola', 'quartel'];
const anota = G => {
  const s = st(G), h = s.h, L = lugar(G), u = h[h.length - 1]; if (u && u.y === G.year) { if (u.l !== L.l && !PASSAGEM.includes(L.l)) h[h.length - 1] = retrato(G, L); else if (u.l === L.l) h[h.length - 1] = retrato(G, L); return; }
  const mesma = q => q && q.l === L.l && q.c === G.city && (q.v || 0) === (L.h ? semente(G, L) : 0), res = PASSAGEM.includes(L.l);
  const casa = h.slice().reverse().find(q => !PASSAGEM.includes(q.l));
  let vale = false; const x = data(G, L);
  if (!u) vale = true;
  else if (res) vale = !h.some(q => q.l === L.l && (q.a || 0) === (L.fac || 0));
  else if (!mesma(casa)) vale = true;
  else { const fa = falta(G, L), n = gente(G, L).length, m = (casa.g || []).length; vale = G.year - casa.y >= 12 || (G.year - casa.y >= 4 && Math.abs(n - m) >= 1) || (x === 'cas') || (!!fa && !h.some(q => q.k === fa.id) && G.year - casa.y >= 2); }
  if (vale) h.push(retrato(G, L)); while (h.length > MAXH) { let mi = 1, mv = 1e9; for (let i = 1; i < h.length - 1; i++) { const v = (h[i + 1].y - h[i - 1].y) + (h[i].x === 'cas' ? 8 : 0) + (h[i].l !== h[i - 1].l ? 7 : 0) + (h[i].l === 'cela' || h[i].l === 'marte' ? 9 : 0); if (v < mv) { mv = v; mi = i; } } h.splice(mi, 1); }
};
VI.anota = anota;
// quem continua a família leva as janelas em que já aparecia: as mesmas casas, agora vistas por quem era criança
const herda = (G, old, s) => {
  const b = G.birthYear, N = G.npcs || [], A = old.npcs || [], eu = A.find(p => p.first === G.me.first && p.rel === 'filho' && Math.abs(p.age - G.me.age) < 1), v0 = old.vi && old.vi.s, H = (old.vi && Array.isArray(old.vi.h) && old.vi.h) || [];
  const pais = N.filter(p => p.rel === 'mae' || p.rel === 'pai').map(p => p.id), velho = N.find(p => ['mae', 'pai'].includes(p.rel) && p.first === old.me.first && !p.alive), mapa = id => { const o1 = A.find(p => p.id === id), n1 = o1 && N.find(p => p.first === o1.first && p.last === o1.last && Math.abs(p.age - o1.age) < 2); return n1 && n1.id; };
  if (velho) s.w = [velho.id, old.birthYear];
  const em = y => { let q = H[0] || { c: G.city, p: G.country }; for (const r of H) if (r.y <= y) q = r; return { c: q.c, p: q.p }; }, h = s.h = [Object.assign({ y: b, l: 'maternidade', g: pais }, em(b))];
  let n = 0; for (const r of H) { if (r.y <= b || r.y > b + 22 || r.y >= G.year || PASSAGEM.includes(r.l) || !eu || !(r.g || []).includes(eu.id)) continue; const q = { y: r.y, l: r.l, c: r.c, p: r.p, v: r.v || v0, g: [velho && velho.id].concat((r.g || []).filter(id => id !== eu.id).map(mapa)).filter(Boolean) }; if (['natal', 'reveillon', 'junina', 'copa', 'carnaval'].includes(r.x)) q.x = r.x; if (r.o) q.o = r.o; h.push(q); n++; }
  if (!n && G.me.age > 4) h.push(Object.assign({ y: b + 4, l: 'pais', g: pais }, em(b + 4))); if (G.me.age > 7 && !h.some(q => q.y === b + 7)) h.push(Object.assign({ y: b + 7, l: 'escola' }, em(b + 7)));
  h.sort((x, y) => x.y - y.y);
};
// save antigo (sem retratos): refaz a infância e as cidades por onde a pessoa passou
const reconstroi = G => {
  const s = st(G); if (s.h.length || !G.birthYear || G.me.age < 1) return; const b = G.birthYear, pais = (G.npcs || []).filter(p => p.rel === 'mae' || p.rel === 'pai').map(p => p.id), mor = (G.cd && Array.isArray(G.cd.morou) && G.cd.morou) || [];
  if ((G.gen || 1) > 1 && G.dynasty && G.me.age > 0 && G.log && G.log.length && G.log[0].age > 0) return;
  const c0 = (G.cd && G.cd.natal) || (mor[0] && mor[0].c) || G.city, p0 = (G.cd && G.cd.nk) || (mor[0] && mor[0].k) || G.country, h = s.h;
  h.push({ y: b, l: 'maternidade', c: c0, p: p0, g: pais }); const pr = typeof G.paisPredio === 'boolean' && G.paisPredio ? 'paisap' : 'pais';
  if (G.me.age > 3) h.push({ y: b + 3, l: pr, c: c0, p: p0, g: pais }); if (G.me.age > 7) h.push({ y: b + 7, l: 'escola', c: c0, p: p0 }); if (G.me.age > 14) h.push({ y: b + 14, l: pr, c: c0, p: p0, g: pais });
  for (const m of mor.slice(1, 6)) if (m && m.from > b + 17 && m.from < G.year) h.push({ y: m.from, l: 'apto', c: m.c, p: m.k || G.country });
  // o que as memórias contam: saiu de casa, casou, comprou
  const onde = y => { let c = c0, p = p0; for (const m of mor) if (m && m.from <= y) { c = m.c; p = m.k || p; } return { c, p }; }, cas = (G.moments || []).find(m => m.icon === '💒' && /^Casou/.test(m.t)), cj = (G.npcs || []).find(p => p.rel === 'conjuge');
  const junto = y => { const g = cj && cas && y >= b + cas.age ? [cj.id] : []; (G.npcs || []).filter(p => p.rel === 'filho' && y - (G.year - p.age) >= 0 && y - (G.year - p.age) < 18).slice(0, 3).forEach(p => g.push(p.id)); return g; };
  let ml = 'apto'; for (const m of (G.moments || []).slice()) {
    if (!(m.age >= 17) || m.age >= G.me.age) continue; const y = b + m.age, imv = /^Comprou um imóvel: (.+)/.exec(m.t); if (imv) ml = porNome(imv[1]); else if (m !== cas && !/^Saiu da casa dos pais/.test(m.t)) continue;
    if (h.some(q => q.y === y)) continue; const r = Object.assign({ y, l: ml }, onde(y)), g = junto(y); if (g.length) r.g = g; if (m === cas) r.x = 'cas'; h.push(r);
  }
  const cs = casaMinha(G); if (cs && cs.bought >= 18 && cs.bought < G.me.age && !h.some(q => q.y >= b + cs.bought)) { const y = b + cs.bought, r = Object.assign({ y, l: CAT[cs.cat] || porNome(cs.name), v: hash('casa' + (cs.uid || cs.name)) }, onde(y)), g = junto(y); if (g.length) r.g = g; h.push(r); }
  h.sort((x, y) => x.y - y.y); while (h.length > MAXH - 4) h.splice(5, 1); s.v9 = 1;
};
VI.reconstroi = reconstroi;
B.on('newLife', (G, her, old) => { liga(); const s = st(G); s.h = []; if (old && old.me && G.me.age > 0) seg(() => herda(G, old, s)); anota(G); }, 90);
B.on('afterYear', G => { if (!G || !G.me || G.dead) return; reconstroi(G); anota(G); }, 92);

// ======================================================================
// O FIM: todas as janelas da vida, da maternidade até a última
// ======================================================================
const idadeEm = (G, p, y) => { if (p.id === 'me') return y - G.birthYear; const w = st(G).w; if (w && w[0] === p.id) return y - w[1]; const nasc = p.alive === false && typeof p.deathYear === 'number' ? p.deathYear - (p.deathAge ?? p.age) : G.year - p.age; return y - nasc; };
const refaz = (G, r, fim) => {
  const N = id => (G.npcs || []).find(p => p.id === id), a = r.y - G.birthYear, g = (r.g || []).map(N).filter(Boolean).map(p => ({ p: semAv(Object.assign({}, p, { alive: true })), a: Math.max(0, idadeEm(G, p, r.y)) })).filter(q => q.a < 116);
  if (!fim) g.unshift({ p: G.me, a, eu: 1 }); const k = r.k && N(r.k), T = tempo(st(G).s, r.y, r.c, r.p, r.l, r.x, false);
  return Object.assign({ y: r.y, c: r.c, p: r.p, l: r.l, f: r.f, fac: r.a, fase: r.r ? 'volta' : 'ida', v: r.v || st(G).s, x: r.x || '', g, b: (r.b || []).map(N).filter(Boolean), cad: fim ? { p: G.me, f: G.me.g === 'f' } : k ? { p: k, f: k.g === 'f' } : null, fu: [], ob: obraDe(r.o), mudo: 1 }, T, fim ? { h: 'n', t: '', x: '', mudo: 1 } : {});
};
const janelas = G => {
  const s = st(G); if (!s.h.length) reconstroi(G); const L = s.h.map(r => ({ r, d: refaz(G, r), a: r.y - G.birthYear }));
  if (!L.length) return []; const u = s.h[s.h.length - 1]; let ur = u;
  if (!G.prison && !['nave', 'marte', 'maternidade', 'escola', 'quartel'].includes(u.l)) { ur = Object.assign({}, u, { y: G.year }); if (G.year - u.y >= 3) L.push({ r: ur, d: refaz(G, Object.assign({}, ur, { x: '' })), a: G.me.age }); }
  const semCad = ['cela', 'nave', 'marte', 'maternidade', 'escola', 'quartel', 'republica'].includes(ur.l), z = refaz(G, Object.assign({}, ur, { y: G.year, g: ur.g ? ur.g.filter(id => { const p = (G.npcs || []).find(q => q.id === id); return p && p.alive; }) : [], x: '', k: null }), 1); if (semCad) z.cad = null;
  L.push({ r: ur, d: z, a: G.me.age, fim: 1 }); return L;
};
VI.janelas = janelas;
const curto = d => nomeL(Object.assign({ g: [] }, d)).replace(/^(a|o) /, '').replace(/^varanda do apartamento da família/, 'apartamento da família').replace(/^varanda do apartamento$/, 'apartamento').replace(/^sua |^seu /, '').replace(/^./, c => c.toUpperCase());
const rotulo = j => (j.fim ? 'A mesma janela' : j.a <= 0 ? 'Recém-chegad' + o() : B.anos(j.a)), sub = j => `${curto(j.d)} · ${j.d.l === 'marte' ? 'Marte' : j.d.l === 'nave' ? 'no caminho' : j.d.c} · ${j.d.y}`;
const parado = () => { try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };
let filme = 0;
const passa = (box, J, i, anda) => {
  clearTimeout(filme); const j = J[i], tela = box.querySelector('.vi_tela'), cap = box.querySelector('.vi_cap'); if (!j || !tela || !box.isConnected) return;
  const q = document.createElement('div'); q.className = 'vi_qd' + (j.fim ? ' fim' : ''); q.innerHTML = VA.cena(j.d).svg; tela.appendChild(q); while (tela.children.length > 2) tela.firstChild.remove();
  cap.innerHTML = `<b>${esc(rotulo(j))}</b><span>${esc(sub(j))}</span>`; box.querySelector('.vi_bar').style.width = `${((i + 1) / J.length) * 100}%`; box._i = i;
  if (anda && i < J.length - 1) filme = setTimeout(() => passa(box, J, i + 1, true), i === J.length - 2 ? 1900 : i === 0 ? 1500 : 1050);
  else if (i >= J.length - 1) { box.classList.add('acabou'); const b = box.querySelector('[data-vi=play]'); if (b) b.textContent = '↺ Ver de novo'; }
};
const folha = (box, J) => {
  const f = box.querySelector('.vi_folha'); if (!f.hidden) { f.hidden = true; return; } f.hidden = false; if (f.children.length) return;
  f.innerHTML = J.map((j, i) => `<button type="button" class="vi_m" data-j="${i}" aria-label="${esc(rotulo(j) + ', ' + sub(j))}"><span class="vi_mq"></span><small><b>${esc(j.fim ? 'Fim' : j.a <= 0 ? '0' : String(j.a))}</b> ${esc(curto(j.d))}</small></button>`).join('') ;
  let i = 0; const L = f.querySelectorAll('.vi_mq'), um1 = () => { if (!f.isConnected || i >= L.length) return; L[i].innerHTML = VA.cena(J[i].d, { par: 'xMidYMax slice', vb: '14 0 332 92' }).svg; i++; setTimeout(um1, 12); }; um1();
};
// a folha virando imagem, para guardar ou mandar
const carrega = svg => new Promise(res => { let u = null; const fim = v => { try { if (u) URL.revokeObjectURL(u); } catch (e) { } res(v); }; try { u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })); const im = new Image(); im.onload = () => fim(im); im.onerror = () => fim(null); setTimeout(() => fim(null), 4000); im.src = u; } catch (e) { fim(null); } });
const guarda = async (G, J, btn) => {
  const t0 = btn.textContent; btn.disabled = true; btn.textContent = 'Revelando...';
  try {
    const cols = J.length > 8 ? 2 : 1, W = 1080, m = 44, vao = 22, w = (W - m * 2 - vao * (cols - 1)) / cols, h = Math.round(w * 92 / 332), leg = 46, par = J.length % 2 === 0, W2 = W - m * 2, h2 = Math.round(W2 * 92 / 332), cel = [];
    let y0 = 190; J.forEach((j, i) => { const larga = cols === 2 && (i === J.length - 1 || (par && i === 0)); if (larga || cols === 1) { cel.push([m, y0, larga ? W2 : w, larga ? h2 : h]); y0 += (larga ? h2 : h) + leg; } else { const c = (i - (par ? 1 : 0)) % 2; cel.push([m + c * (w + vao), y0, w, h]); if (c) y0 += h + leg; } });
    const H = y0 + 74;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.fillStyle = '#1e1b2e'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffc83d'; x.font = '800 54px system-ui,Arial,sans-serif'; x.fillText('As janelas de ' + G.me.first, m, 96, W - m * 2); x.fillStyle = '#cfc9e0'; x.font = '600 30px system-ui,Arial,sans-serif'; x.fillText(`${G.birthYear} a ${G.year} · ${B.anos(G.me.age)}`, m, 146);
    for (let i = 0; i < J.length; i++) {
      const j = J[i], [cx, cy, w, h] = cel[i], svg = VA.cena(j.d, { vb: '14 0 332 92', par: 'xMidYMax slice' }).svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${h}" `), im = await carrega(svg);
      x.save(); x.beginPath(); x.rect(cx, cy, w, h); x.clip(); x.fillStyle = '#cfe8f2'; x.fillRect(cx, cy, w, h); if (im) x.drawImage(im, cx, cy, w, h); x.restore();
      x.fillStyle = '#ffffff'; x.font = '700 22px system-ui,Arial,sans-serif'; x.fillText(`${rotulo(j)} · ${curto(j.d)}, ${j.d.y}`, cx, cy + h + 29, w);
    }
    x.fillStyle = '#8f88a8'; x.font = '600 34px system-ui,Arial,sans-serif'; x.fillText(B.MARCA, m, H - 26, W - m * 2);
    const url = cv.toDataURL('image/png'), bl = await new Promise(r => cv.toBlob(r, 'image/png')), nm = 'janelas-bobolife.png'; let fl = null; try { fl = new File([bl], nm, { type: 'image/png' }); } catch (e) { }
    const pode = !!(fl && navigator.canShare && navigator.share && (() => { try { return navigator.canShare({ files: [fl] }); } catch (e) { return false; } })());
    const i = await B.ui.modal({ icon: '🪟', title: 'As janelas da sua vida', html: `<img class="vi_img" src="${url}" alt="Folha com todas as janelas da vida de ${esc(B.name(G.me))}"><p class="vi_dica">Segure o dedo na imagem para salvar.</p>`, choices: pode ? [{ t: '📤 Compartilhar' }, { t: 'Baixar' }, { t: 'Fechar' }] : [{ t: 'Baixar' }, { t: 'Fechar' }] });
    if (pode && i === 0) { try { await navigator.share({ files: [fl], text: B.convida('🪟 Tudo que passou pela minha janela.') }); } catch (e) { } } else if ((pode && i === 1) || (!pode && i === 0)) { const a = document.createElement('a'), u = URL.createObjectURL(bl); a.href = u; a.download = nm; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); }
  } catch (e) { console.error('paisagem folha', e); if (B.ui && B.ui.toast) B.ui.toast('Não deu para revelar a folha.', '⚠️'); }
  btn.disabled = false; btn.textContent = t0;
};
B.DEATH.push({
  id: 'vi_janelas', order: 6,
  html: G => { if (!G || !G.me) return ''; const n = seg(() => janelas(G).length, 0); return n < 2 ? '' : `<section class="vi_fim" aria-label="As janelas da sua vida"><h3>As janelas da sua vida</h3><div class="vi_tela" aria-hidden="true"></div><div class="vi_trilho" aria-hidden="true"><i class="vi_bar"></i></div><p class="vi_cap" aria-live="off"></p><div class="vi_bts"><button type="button" class="btn" data-vi="play">▶ Passar</button><button type="button" class="btn" data-vi="folha">Todas juntas</button><button type="button" class="btn" data-vi="guarda" hidden>Guardar imagem</button></div><div class="vi_folha" hidden></div></section>`; },
  mount: (box, G) => {
    if (!temDom()) return; const J = janelas(G), sec = box.querySelector('.vi_fim'); if (!sec || J.length < 2) return;
    const quieto = parado(); passa(sec, J, quieto ? J.length - 2 : 0, false);
    sec.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (B.sfx) B.sfx('tap'); if (b.dataset.vi === 'play') { sec.classList.remove('acabou'); b.textContent = quieto ? 'Próxima janela' : '↺ Do começo'; passa(sec, J, quieto && sec._i < J.length - 1 && sec._q ? sec._i + 1 : 0, !quieto); sec._q = 1; } else if (b.dataset.vi === 'folha') { folha(sec, J); sec.querySelector('[data-vi=guarda]').hidden = sec.querySelector('.vi_folha').hidden; } else if (b.dataset.vi === 'guarda') guarda(G, J, b); else if (b.dataset.j) { passa(sec, J, +b.dataset.j, false); sec.scrollIntoView({ block: 'nearest' }); } });
    if (!quieto && 'IntersectionObserver' in window) { const ob = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { ob.disconnect(); filme = setTimeout(() => { if (sec.isConnected && !sec._i) { const b = sec.querySelector('[data-vi=play]'); if (b) b.textContent = '↺ Do começo'; passa(sec, J, 1, true); } }, document.querySelector('.dz.chega') ? 4200 : 1300); } }, { threshold: 0.75 }); ob.observe(sec.querySelector('.vi_tela')); }
  }
});

// ======================================================================
// LIGAÇÕES
// ======================================================================
B.addMenu('cfg', { id: 'vi_cfg', order: 6.5, prison: true, item: () => { const f = fechada(); return { icon: '🪟', t: 'Janela no topo do diário', s: f ? 'Recolhida. Toque para abrir' : 'Aberta. Toque para recolher', busca: 'paisagem cena desenho topo', fn: () => { recolhe(!f); if (B.ui && B.ui.toast) B.ui.toast(f ? 'Janela aberta.' : 'Janela recolhida.', '🪟'); if (B.ui && B.ui.refresh) B.ui.refresh(); } }; } });
function liga() { const UI = B.ui; if (!UI || typeof UI.render !== 'function' || UI.render._vi) return; const f = UI.render; const w = function () { const r = f.apply(this, arguments); try { atual(); } catch (e) { console.error('paisagem', e); } return r; }; w._vi = 1; UI.render = w; }
liga();
B.css(`
#vi{--viA:clamp(74px,12.4vh,102px);flex:none;position:relative;height:var(--viA);overflow:hidden;background:#bfe3f2;contain:strict;cursor:default}
.vi_cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.vi_vivo{pointer-events:none}
.vi_in{position:absolute;bottom:0;left:50%;width:min(100%,calc(var(--viA)*3.913));aspect-ratio:360/92;transform:translateX(-50%)}
.vi_svg{display:block;width:100%;height:100%;overflow:visible}
.vi_h{position:absolute;padding:0;background:none;border:0;border-radius:12px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.vi_h::before{content:'';position:absolute;inset:-3px}
.vi_h:focus-visible,.vi_seta:focus-visible{outline:3px solid #ffc83d;outline-offset:-3px}
.vi_seta{position:absolute;right:0;top:0;width:44px;height:44px;display:flex;align-items:flex-start;justify-content:flex-end;padding:6px;background:none;color:#1e1b2e;z-index:2}
.vi_seta svg{background:rgba(255,255,255,.72);border-radius:50%;padding:3px;width:22px;height:22px}
.vi_bolha{position:absolute;left:50%;top:5px;transform:translateX(-50%);width:max-content;max-width:min(270px,72%);margin:0;padding:6px 11px 7px;background:#fff;color:#1e1b2e;border-radius:12px;font:600 13px/1.25 var(--f-b);box-shadow:0 2px 8px rgba(0,0,0,.22);z-index:3;pointer-events:none;text-align:left}
.vi_bolha[hidden]{display:none}
.vi_bolha.esq{left:8px;transform:none}.vi_bolha.dir{left:auto;right:42px;transform:none}
#vi.fechada{height:15px;background:var(--ink);overflow:visible;contain:none;z-index:2}
#vi.fechada .vi_in,#vi.fechada .vi_cv{display:none}
#vi.fechada .vi_seta{left:0;right:0;width:100%;height:44px;top:-14px;align-items:center;justify-content:center;padding:0 0 1px;color:var(--sun)}
#vi.fechada~#ticker::after{bottom:-14px}
#vi.fechada .vi_seta svg{background:none;transform:rotate(180deg);padding:0;width:16px;height:16px}
.vi_t *{transform-box:fill-box}
.vi_s{transform:translateY(17px)}
.go .vi_s{animation:vi_sobe 2.6s ease-in-out}
.go .vi_br{animation:vi_acena 1.2s ease-in-out;transform-origin:0 100%}
.go .vi_b{animation:vi_bate 1.1s ease-in-out;transform-origin:0 0}
.go .vi_c{animation:vi_gira 1.5s ease-in-out;transform-origin:50% 100%}
.go .vi_v{animation:vi_cai 2.6s ease-in;transform-origin:50% 100%}
.go .vi_x{animation:vi_corre 1.6s ease-in-out}
.go .vi_o{animation:vi_cresce 1.1s ease-in-out;transform-origin:50% 100%}
.vi_e.go,.go .vi_e{animation:vi_brilha 1.1s ease-in-out;transform-origin:50% 50%;transform-box:fill-box}
.go .vi_f,.go .vi_g{animation:vi_solta 1.4s ease-out}
.vi_t.pula.go{animation:vi_pula .55s ease-out 2}
@keyframes vi_sobe{0%,100%{transform:translateY(17px)}18%,82%{transform:none}}
@keyframes vi_acena{0%,100%{transform:rotate(0)}25%,75%{transform:rotate(24deg)}50%{transform:rotate(-12deg)}}
@keyframes vi_bate{0%,100%{transform:none}25%{transform:skewX(-16deg)}60%{transform:skewX(12deg)}}
@keyframes vi_gira{0%,100%{transform:rotate(0)}22%{transform:rotate(-9deg)}55%{transform:rotate(8deg)}80%{transform:rotate(-4deg)}}
@keyframes vi_cai{0%{transform:none}14%{transform:rotate(-14deg)}40%,72%{transform:translate(-3px,42px) rotate(-120deg)}73%{transform:translate(0,-30px);opacity:0}100%{transform:none;opacity:1}}
@keyframes vi_corre{0%,100%{transform:none}30%{transform:translateX(-13px)}65%{transform:translateX(9px)}}
@keyframes vi_cresce{0%,100%{transform:none}45%{transform:scale(1.18)}}
@keyframes vi_brilha{0%,100%{transform:none}30%{transform:scale(.55);opacity:.3}65%{transform:scale(1.2);opacity:1}}
@keyframes vi_solta{0%{transform:none}70%{transform:translateY(-7px);opacity:.2}100%{transform:none;opacity:1}}
@keyframes vi_pula{0%,100%{transform:translateY(0)}45%{transform:translateY(-5px)}}
/* tela curta em pé: a cena fica menor e o céu de cima passa por trás do topo */
@media(max-height:700px) and (orientation:portrait){#vi:not(.fechada){--viA:68px;margin-top:-12px}#vi:not(.fechada) .vi_seta{top:12px}.vi_h::before{inset:-5px}.vi_bolha{top:16px;max-width:min(330px,calc(100% - 54px))}#vi.fala{contain:size layout;overflow:visible;clip-path:inset(12px 0 -80px);z-index:1}#vi.fala>.vi_vivo{clip-path:inset(0 -400px)}#vi.fala~#ticker{z-index:0}}
@media (max-height:470px){#vi{display:none}}
.dx-vi_janelas{width:100%;max-width:420px}
.vi_fim{margin:14px 0 6px;text-align:center}
.vi_fim h3{font:600 18px var(--f-t);margin:0 0 8px;color:#fff}
.vi_tela{position:relative;aspect-ratio:360/98;overflow:hidden;border-radius:12px;background:#2a2640;box-shadow:0 0 0 3px #ffffff22}
.vi_qd{position:absolute;inset:0;animation:vi_entra2 .3s ease-out}
.vi_qd.fim{animation:vi_entra2 1.2s ease-out}
@keyframes vi_entra2{from{opacity:0}to{opacity:1}}
.vi_trilho{height:4px;border-radius:4px;background:#ffffff1f;margin:8px 0 0;overflow:hidden}.vi_bar{display:block;height:100%;width:0;background:var(--sun);transition:width .3s}
.vi_cap{margin:7px 0 10px;min-height:40px;color:#fff;font:600 13px/1.35 var(--f-b)}.vi_cap b{display:block;font:600 17px var(--f-t);color:var(--sun)}.vi_cap span{opacity:.85}
.vi_bts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.vi_bts .btn{box-shadow:inset 0 0 0 2px #ffffff2e;margin:0;min-height:46px;font-size:15px;padding:8px 10px}.vi_bts .btn:last-child{grid-column:1/-1}
.vi_folha{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.vi_folha[hidden]{display:none}
.vi_m:last-child:nth-child(odd),.vi_m:first-child:nth-last-child(even),.vi_m:first-child:nth-last-child(even)~.vi_m:last-child{grid-column:1/-1}
.vi_m{padding:0;background:none;color:#fff;text-align:left;cursor:pointer;min-width:0}.vi_mq{display:block;aspect-ratio:332/92;border-radius:7px;overflow:hidden;background:#2a2640}
.vi_m small{display:block;font:600 12px/1.3 var(--f-b);margin-top:4px;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vi_m b{color:var(--sun)}
.vi_img{display:block;width:100%;max-height:min(52vh,calc(100vh - 430px));min-height:180px;object-fit:contain;border-radius:10px;background:#1e1b2e}.vi_dica{font-size:13px;opacity:.8;margin:8px 0 0}
`);
})();
