/* BoboLife — ano de Copa (3 de 3): o resultado, o álbum, o bafo e a linha do diário. Prefixo kp_.
   Textos em copa_txt.js, desenhos em copa_arte.js.

   UM RESULTADO SÓ: quem decide a Copa de cada ano é KP.ed(G, ano), sem sorteio na hora: sai da semente da vida e do ano, então a mesma vida
   (e o "E se?" dela) sempre tem os mesmos campeões, e nada precisa ser guardado. Ele preenche as marcas que o jogo já usava
   (w_copa, quiz_copa_fora, selCopa, selFora) logo depois da convocação (futebol.js, ordem 3) e antes do calendário (world.js, ordem 4),
   que então não tem mais nada para decidir. Se quem joga foi à Copa, o resultado é o que aconteceu em campo e fica em G.kp.o.
   Eles e elas jogam no mesmo ano (como futebol.js já fazia). A edição "principal" é a de quem foi mais longe.

   G.kp = { s semente · z ano em que o pacote entrou num save antigo (antes dele, nenhum título inventado) · o { ano: fase } o que já estava decidido
     u [cenas do diário já usadas] · np popups de Copa nesta vida, pp ano do último · x [álbuns achados na arrumação]
     a [ álbum ] }
   álbum = { y ano · n ordem na vida · m 24 letras ('.' vazia, a letra é a inclinação) · r repetidas · q [novas ainda na mão] · p pacotinhos · b comprados
     t { quem já trocou } · v [número] você está nele · l [craques das suas vidas] · i papel de quem entrou no lugar (T.INT), ik feito à mão · g autografado · f fechado
     s, k, de, eu: só no álbum herdado (semente, seleção, dono, quem é a figurinha "você") · gv para quem foi dado } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys || !B.sys.copa || !B.sys.copa.A || !B.on) return;
const KP = B.sys.copa, T = KP.T, A = KP.A, SP = B.sys.special || {};
const UI = () => B.ui, esc = s => B.esc(s), P = x => B.price(x), R$ = x => B.fmt(x);
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), um = a => a[Math.floor(Math.random() * a.length)], sfx = s => { try { if (B.sfx) B.sfx(s); } catch (e) { } };
const calmo = () => { try { return !!(B.conforto && B.conforto.calmo && B.conforto.calmo()); } catch (e) { return false; } };

// ======================================================================
// SORTE QUE NÃO MUDA: tudo que é do mundo sai da semente
// ======================================================================
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = s => { let a = hash(s); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mistura = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = l[i]; l[i] = l[j]; l[j] = x; } return l; };
const pesa = (l, r) => { let t = 0; for (const x of l) t += x[1]; t *= r(); for (const x of l) { t -= x[1]; if (t < 0) return x[0]; } return l[0][0]; };
// nome e rosto vêm das funções do jogo, que usam Math.random: aqui ele é trocado pela semente enquanto a função roda
const fixo = (r, fn) => { const R0 = Math.random; Math.random = r; try { return fn(); } finally { Math.random = R0; } };

// ======================================================================
// OS PAÍSES: [nome, artigo, bandeira, força deles, força delas, nomes no jogo?]
// ======================================================================
const PA = KP.PA = {
  BR: ['Brasil', 'o', '🇧🇷', 12, 12, 1], AR: ['Argentina', 'a', '🇦🇷', 10, 2, 1], FR: ['França', 'a', '🇫🇷', 11, 8, 1], DE: ['Alemanha', 'a', '🇩🇪', 10, 11, 1], IT: ['Itália', 'a', '🇮🇹', 7, 3, 1], ES: ['Espanha', 'a', '🇪🇸', 10, 12, 1],
  GB: ['Inglaterra', 'a', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 8, 10, 1], PT: ['Portugal', '', '🇵🇹', 6, 2, 1], NL: ['Holanda', 'a', '🇳🇱', 6, 6, 0], BE: ['Bélgica', 'a', '🇧🇪', 4, 1, 0], HR: ['Croácia', 'a', '🇭🇷', 4, 0.5, 0], UY: ['Uruguai', 'o', '🇺🇾', 4, 0.5, 0], MA: ['Marrocos', '', '🇲🇦', 2, 0.5, 0],
  US: ['Estados Unidos', 'os', '🇺🇸', 1.5, 16, 1], JP: ['Japão', 'o', '🇯🇵', 2, 7, 1], MX: ['México', 'o', '🇲🇽', 1.5, 1, 1], CA: ['Canadá', 'o', '🇨🇦', 0.6, 5, 1], KR: ['Coreia do Sul', 'a', '🇰🇷', 1, 1, 1], AU: ['Austrália', 'a', '🇦🇺', 0.7, 4, 1], NO: ['Noruega', 'a', '🇳🇴', 1, 5, 0],
  CO: ['Colômbia', 'a', '🇨🇴', 1.5, 1.5, 0], SN: ['Senegal', 'o', '🇸🇳', 1.5, 0.3, 0], AO: ['Angola', '', '🇦🇴', 0.5, 0.3, 1], BO: ['Bobônia', 'a', '🏰', 0.6, 0.6, 0]
};
const COD = Object.keys(PA), sg = (k, i) => ({ em: ['em', 'no', 'na', 'nos'], de: ['de', 'do', 'da', 'dos'], por: ['por', 'pelo', 'pela', 'pelos'], o: ['', 'o', 'a', 'os'] }[i][['', 'o', 'a', 'os'].indexOf(PA[k][1])]);
const pais = (i, k) => (sg(k, i) + ' ' + PA[k][0]).trim();
// chance de a sua seleção ganhar numa das duas Copas do ano
const SORTE = { BR: 0.105, AR: 0.08, FR: 0.08, DE: 0.08, IT: 0.07, ES: 0.08, GB: 0.07, US: 0.07, PT: 0.05, JP: 0.05, MX: 0.04, CA: 0.04, AU: 0.04, KR: 0.03, AO: 0.025, BO: 0.03 };
const FASE = { c: 5, v: 4, s: 3, q: 2, o: 1, g: 0 }, FN = { c: ['campeão', 'campeã'], v: ['vice', 'vice'], s: ['semifinal', 'semifinal'], q: ['quartas', 'quartas'], o: ['oitavas', 'oitavas'], g: ['primeira fase', 'primeira fase'] };

// ======================================================================
// ESTADO
// ======================================================================
const ehCopa = KP.ano = y => y % 4 === 2;
const st = KP.st = G => {
  let S = G.kp; if (!S || typeof S !== 'object') S = G.kp = {};
  if (S.s == null) {
    S.s = hash([G.me.first, G.me.last, G.birthYear, (G.npcs || []).slice(0, 3).map(p => p.first).join('.')].join('|')) % 1e9;
    if (G.me.age > 6) S.z = G.year; // save de antes deste pacote: o que já passou não vira título de surpresa
    S.o = {}; const fl = G.flags || {}; if (S.z && SP.copaRes && ehCopa(G.year) && SP.copaRes(G)) S.o[G.year] = SP.copaRes(G) === 'campeao' ? 'c' : 'q';
    if (!S.z && sel(G).br) for (const [y, v] of [[fl.quiz_copa_fora, 'q'], [fl.w_copa, 'c']]) if (y && y < G.year && ehCopa(y)) S.o[y] = v; // a Copa que a manchete contou quando você era bebê
    if (S.z) for (const b of G.log || []) { const y = G.birthYear + (b.age | 0); if (ehCopa(y) && !S.o[y] && (b.items || []).some(x => /É CAMPEÃ[O]? D|TAÇA NA MÃO|campeão da Copa|campeão do mundo/i.test(String(x && (x.t || x[0]) || '')))) S.o[y] = 'c'; }
    if (fl.worldCup && G.ft && G.ft.cp && G.ft.cp.fim === 'V') S.o[G.ft.cp.y] = 'c';
  }
  if (!Array.isArray(S.a)) S.a = []; if (!Array.isArray(S.u)) S.u = []; if (!S.o) S.o = {};
  return S;
};
const fbOf = G => (G.career && G.career.fb) || null;
const chamado = KP.chamado = G => { const f = fbOf(G); return !!(f && f.called === G.year); };
const sel = G => { const s = SP.selecao ? SP.selecao(G) : { k: 'BR', br: true, n: 'Seleção Brasileira' }; return PA[s.k] ? s : Object.assign({}, s, { k: 'BR' }); };

// ======================================================================
// A COPA DE CADA ANO
// ======================================================================
const sedes = {}; // cada país recebe a Copa uma vez a cada 24 edições: ninguém vê duas no mesmo lugar
const sedeDe = (s, y) => { const l = sedes[s] || (sedes[s] = mistura(COD, rng('sede' + s))); return l[Math.floor(y / 4) % l.length]; };
let mem = {};
// o que você fez em campo (futebol.js), quando já acabou
const campo = (G, y) => { const cp = G.ft && G.ft.cp; return cp && cp.y === y && cp.fim != null && ehCopa(y) ? (cp.fim === 'V' ? 'c' : 'oqsv'[lim(+cp.fim || 0, 0, 3)]) : ''; };
const ed = KP.ed = (G, y, s, k) => {
  const S = st(G); s = s == null ? S.s : s; k = k || sel(G).k; const herd = s !== S.s, ov = herd ? '' : S.o[y] || campo(G, y), z = !herd && S.z && y < S.z ? 1 : 0, ch = [s, k, y, ov, z, G.me.g].join();
  if (mem[ch]) return mem[ch];
  const E = { y, sede: sedeDe(s, y), k };
  for (const g of ['m', 'f']) {
    const r = rng(`copa${s}.${y}.${g}`), i = g === 'm' ? 3 : 4, L = COD.filter(c => c !== k).map(c => [c, PA[c][i]]), a = r(), b = r(); let f = a < (SORTE[k] || 0.04) ? 'c' : b < 0.07 ? 'v' : b < 0.19 ? 's' : b < 0.53 ? 'q' : b < 0.8 ? 'o' : 'g';
    if (ov) f = g === G.me.g ? ov : f === 'c' ? 's' : f; else if (z && f === 'c') f = 'q';
    const c1 = pesa(L, r), c2 = pesa(L.filter(x => x[0] !== c1), r);
    E[g] = { f, c: f === 'c' ? k : c1, v: f === 'v' ? k : c2, op: f === 'v' ? c1 : f === 'c' ? c2 : r() < 0.35 ? c1 : pesa(L.filter(x => x[0] !== c1), r) };
  }
  const d = FASE[E.m.f] - FASE[E.f.f]; E.g = ov ? G.me.g : d > 0 ? 'm' : d < 0 ? 'f' : hash('eg' + s + y) % 2 ? 'm' : 'f';
  if (Object.keys(mem).length > 200) mem = {};
  return (mem[ch] = E);
};
// quem joga em cada seleção: três nomes por vez, e cada um fica três Copas (chega, brilha, se despede)
const POS = [['Goleiro', 'Goleira'], ['Zagueiro', 'Zagueira'], ['Lateral', 'Lateral'], ['Meia', 'Meia'], ['Meia', 'Meia'], ['Atacante', 'Atacante'], ['Atacante', 'Atacante']];
const LING = { UY: 'AR', CO: 'MX', BE: 'FR', BO: 'BR' };
const nomeDe = (r, g, k) => fixo(r, () => { const c = LING[k] || k; let n = ''; for (let i = 0; i < 9; i++) { const a = B.firstName(g, c), b = B.lastName(c); n = a + ' ' + b; if (a !== b && (!B.homonimo || !B.homonimo(a, b))) break; } return n; });
const rosto = (s, n, g, age) => { const r = rng('cara' + s + n); return { id: 'kp', g, first: n, age, hap: 74, hea: 80, av: fixo(r, () => B.avGen({})) }; };
const craque = (s, k, g, e, j) => { // j 0 veterano · 1 no auge · 2 estreia
  const i = e + 2 - j; let n; if (k === 'BR') { const l = mistura(g === 'f' ? T.NF : T.NM, rng('nm' + s + g)); n = l[i % l.length]; } else { n = nomeDe(rng(`cq${s}.${k}.${g}.${i}`), g, k); if (n === falta(s, k).n) n = nomeDe(rng(`cr${s}.${k}.${g}.${i}`), g, k); }
  const h = hash(n + s), a = 31 - j * 4 - h % 2; return { n, g, po: POS[h % POS.length], num: 1 + h % 23, p: rosto(s, n, g, a) };
};
const edicao = y => Math.floor((y - 1902) / 4);
KP.heroi = (G, y) => { const E = ed(G, y), h = craque(st(G).s, E.k, E.g, edicao(y), 1); return h.n; };

// ======================================================================
// OS TEXTOS: {m|f} de quem está na figurinha · [m|f] e {o} de quem joga
// ======================================================================
const tx = (s, o = {}) => { const me = B.G && B.G.me; return String(s).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, m, f) => (o.g === 'f' ? f : m)).replace(/\[([^[\]|]*)\|([^\]]*)\]/g, (_, m, f) => (me && me.g === 'f' ? f : m)).replace(/\{o\}/g, me && me.g === 'f' ? 'a' : 'o').replace(/([Ee]m|por) \{pais\}/g, (m, p) => { if (!o.pais) return m; const t = pais(p.toLowerCase(), o.pais); return p[0] === 'E' ? B.cap(t) : t; }).replace(/\{pais\}/g, o.pais ? PA[o.pais][0] : '').replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m)); };
const nomeP = p => (B.sys.descoberta && B.sys.descoberta.nome ? B.sys.descoberta.nome(p) : B.first(p)).replace(/^Seu |^Sua /, m => m.toLowerCase()); // “seu primo Caio”, “sua mãe”, “Rafael”
const deP = p => { const n = nomeP(p); return (/^seu /.test(n) ? 'do ' : /^sua /.test(n) ? 'da ' : 'de ') + n; };
const perto = p => { try { return !p.away && (!B.perto || B.perto(p)); } catch (e) { return !p.away; } };
const gente = (rel, a = 0, b = 130, f) => (B.npcs(rel) || []).filter(p => p.age >= a && p.age <= b && perto(p) && (!f || f(p)));
// quem falta: uma pessoa só, a vida inteira
const falta = KP.falta = (s, k) => { const r = rng('falta' + s), g = r() < 0.5 ? 'm' : 'f', i = 1 + Math.floor(r() * 5), l = g === 'f' ? T.FF : T.FM; return { g, i, n: k === 'BR' ? l[Math.floor(r() * l.length)] : nomeDe(rng('faltan' + s), g, k) }; };

// ======================================================================
// AS 24 FIGURINHAS
// ======================================================================
const PAGS = ['A Seleção', 'O mundo', 'As lendas', 'A Copa por dentro'];
const chave = c => `${c.name}|${c.born}`;
const noCemiterio = k => ((B.meta && B.meta.cemetery) || []).find(c => c && c.name && chave(c) === k);
// a pessoa da figurinha “você” num álbum herdado (se a lápide já saiu da lista, um rosto qualquer com o nome certo)
const quemEra = r => { if (!r.eu) return null; const c = noCemiterio(r.eu); if (c && c.av) return c; const n = r.eu.split('|')[0]; return { name: n, g: 'm', av: rosto(r.s, n, 'm', 30).av }; };
const ehCraque = c => c && c.av && c.name && /do mundo$|^Jogador|^Craque|Bola de Ouro/i.test(c.title || '');
const meuDe = (G, age) => { const p = { id: 'kp', g: G.me.g, first: G.me.first, age, hap: 80, hea: 80, av: G.me.av }; try { const E = B.sys.espelho, v = E && E.naFoto && E.naFoto([0, age], G); if (v) p.av = Object.assign({}, p.av, { x: v }); } catch (e) { } return p; };
const apelido = G => (G.ft && G.ft.nk) || G.me.first + ' ' + G.me.last;
let mAlb = { k: '', v: null };
const album = KP.album = (G, r) => {
  const S = st(G), s = r.s != null ? r.s : S.s, k = r.k || sel(G).k, ch = [s, k, r.y, r.n, r.v, r.i, r.l, r.eu, r.de, G.me.g].join('.'); if (mAlb.k === ch) return mAlb.v;
  const E = ed(G, r.y, s, k), e = edicao(r.y), F = falta(s, k), R = rng(`alb${s}.${r.y}`), te = A.TEMA[(hash('tema' + s) + r.n * 3) % 8], pt = (hash('pt' + s) + r.n) % 6, O = [], usa = {};
  const fila = (nome, lista, q) => { const l = usa[nome] || (usa[nome] = { l: mistura(lista, rng('fila' + nome + s)), i: r.n * q }); return l.l[l.i++ % l.l.length]; };
  const novoN = (n, g, c) => { for (let i = 0; i < 8 && O.some(o => o.n === n); i++) n = nomeDe(rng(`dn${s}.${r.y}.${O.length}.${i}`), g, c); return n; };
  const poe = o => { o.i = O.length; o.nu = O.length + 1; o.F = te; if (o.pt == null) o.pt = pt; O.push(o); return o; };
  // 1: a Seleção, três deles e três delas, com um lugar que nunca enche
  const pos = [0, 1, 2, 3, 4, 5], ca = { m: [], f: [] }; for (const g of ['m', 'f']) for (let j = 0; j < 3; j++) ca[g].push(craque(s, k, g, e, j)); let gv = r.v ? (r.eu ? quemEra(r).g : G.me.g) : '';
  pos.forEach(i => {
    if (i === F.i) { const d = Math.max(0, Math.floor((r.y - Math.max(G.birthYear + 5, r.y0 || 0)) / 4)), c = r.c != null ? r.c : d, t = T.FAL[Math.min(c, T.FAL.length - 1)]; poe({ t: 'f', n: F.n, g: F.g, sub: tx(t[0], F), d: tx(t[1], F), ic: PA[k][2], C: A.cor(k), p: rosto(s, F.n, F.g, 19 + c * 4), as: r.g ? 1 : 0 }); return; }
    let g = (i + (F.i % 2 === 0 ? (F.g === 'm' ? 0 : 1) : F.g === 'm' ? 1 : 0)) % 2 === 0 ? 'm' : 'f'; if (!ca[g].length) g = g === 'm' ? 'f' : 'm';
    if (gv === g) { gv = ''; ca[g].pop(); const c = quemEra(r), a = r.a || G.me.age; poe({ t: 'v', n: c ? c.name : apelido(G), g, sub: `Camisa ${r.v[0]}`, d: c ? 'Está no álbum da família e na família do álbum.' : tx(fila('voce', T.VOCE, 1), { cid: cidade(R) }), ic: PA[k][2], C: A.cor(k), p: c ? { id: 'kp', g: c.g, first: c.name, age: a, hap: 80, hea: 80, av: c.av } : meuDe(G, a) }); return; }
    const c = ca[g].splice(ca[g].length > 1 ? 1 : 0, 1)[0], gk = c.po[0] === 'Goleiro'; poe({ t: 'j', n: novoN(c.n, g, k), g, sub: c.po[g === 'f' ? 1 : 0] + ' · ' + c.num, d: tx(gk ? fila('gol', T.GOL, 1) : fila('jog', T.JOG, 7), { g }), ic: PA[k][2], C: A.cor(k), p: c.p });
  });
  // 2: seis países
  const la = mistura(COD.filter(c => c !== k && (PA[c][5] || LING[c]) && c !== E.sede), R).sort((x, y) => (PA[y][3] + PA[y][4]) * 0.06 + R() - (PA[x][3] + PA[x][4]) * 0.06 - R()).slice(0, 5); if (E.sede !== k && (PA[E.sede][5] || LING[E.sede])) la.push(E.sede); else la.push(COD.find(c => c !== k && PA[c][5] && !la.includes(c)));
  mistura(la, R).forEach((c, i) => { const g = i % 2 ? 'f' : 'm', q = craque(s, c, g, e, i % 3), de = i % 2 === 0; poe({ t: 'j', n: novoN(q.n, g, c), g, sub: `${q.po[g === 'f' ? 1 : 0]} · ${PA[c][0]}`, d: tx(de ? fila('fora', k === 'BR' ? T.FORA : T.FORA.filter(x => !/Brasil|português|Muita casa|o nosso/.test(x)), 3) : q.po[0] === 'Goleiro' ? fila('gol', T.GOL, 1) : fila('jog', T.JOG, 7), { g, pais: c }), ic: PA[c][2], C: A.cor(c), p: q.p, pt: (pt + 1) % 6 }); });
  // 3: quatro lendas (as suas vidas passadas primeiro), o estádio e a taça
  const le = (r.l || []).slice(0, 3);
  for (const x of le) {
    if (x === 'eu') { poe({ t: 'l', n: apelido(G), g: G.me.g, sub: 'Lenda em atividade', d: tx(fila('eul', T.EUL, 1), {}), ic: PA[k][2], C: A.cor(k), p: meuDe(G, 26) }); continue; }
    const c = noCemiterio(x); if (!c) continue; const d = fila('pas', T.PAS.filter(t => !/\{[bd]\}/.test(t) || c.died < r.y), 1); poe({ t: 'l', n: c.name, g: c.g, sub: c.died < r.y ? `${c.born} a ${c.died}` : 'Fora do tempo', d: tx(d, { g: c.g, a: c.age, b: c.born, d: c.died }), ic: PA[k][2], C: A.cor(k), p: { id: 'kp', g: c.g, first: c.name, age: Math.min(28, c.age), hap: 78, hea: 80, av: c.av }, pas: 1 });
  }
  while (O.length < 16) { const g = (O.length + r.n) % 2 ? 'f' : 'm', n = k === 'BR' ? fila('ln' + g, g === 'f' ? T.LF : T.LM, 2) : nomeDe(rng(`ld${s}.${r.n}.${O.length}`), g, k), a = 1914 + 4 * (hash(n) % 11); poe({ t: 'l', n, g, sub: `Lenda · ${a}`, d: tx(fila('len', T.LEN, 4), { g }), ic: PA[k][2], C: A.cor(k), p: rosto(s, n, g, 27) }); }
  const co = (nome, lista, t, q = 1) => { const x = fila(nome, lista, q); return poe({ t, ic: x[0], n: x[1], d: x[2], pt: (pt + O.length) % 6 }); };
  co('est', T.EST, 'c').sub = B.cap(pais('em', E.sede)); poe({ t: 'b', ic: '🏆', n: 'A taça', sub: 'A que todo mundo quer', d: fila('tac', T.TAC, 1) });
  // 4: mascote, bola e quatro coisas
  const ma = co('mas', T.MAS, 'c'); ma.sub = 'Mascote oficial'; co('bol', T.BOL, 'c').sub = 'A bola da Copa'; for (let i = 0; i < 4; i++) co('coi', T.COI, 'c', 4);
  // você no lugar de quem falta
  if (r.i != null) { const q = T.INT[r.i], o = O[F.i], a = r.a || G.me.age, c = quemEra(r); O[F.i] = { t: 'i', kid: r.ik, i: F.i, nu: q[1], n: c ? c.name : r.ik ? G.me.first : apelido(G), g: c ? c.g : G.me.g, sub: tx(q[0]), d: tx(q[3]), ic: q[2], C: A.cor(k), p: c ? { id: 'kp', g: c.g, first: c.name, age: a, hap: 90, hea: 80, av: c.av } : Object.assign(meuDe(G, a), { hap: 90 }), F: te, pt }; O.fora = o; }
  O.E = E; O.F = te; O.pt = pt; O.mas = [ma.ic, ma.n]; O.fal = F; O.k = k;
  mAlb = { k: ch, v: O }; return O;
};
const cidade = r => { const l = (B.COUNTRIES.BR || {}).cities || ['Recife']; return l[Math.floor(r() * l.length)]; };
T.EUL = ['Você, na idade em que o joelho obedecia. O colecionador disse que a pose é boa e o cabelo é da época.', 'Viraram você em lenda ainda em vida. Economiza flores.', 'Um menino perguntou se você jogava bem. Você mostrou esta e deixou que ela respondesse.', 'A legenda diz “craque”. A sua família diz “tira o prato da mesa”.'];
const capaDe = (G, r, at) => { const O = album(G, r); return A.capa({ y: r.y, sede: B.cap(pais('em', O.E.sede)), F: O.F, pt: O.pt, mas: O.mas, dono: r.de || '', velho: G.year - r.y }, at); };
const cheias = r => { let n = 0; for (const c of r.m) if (c !== '.') n++; return n; };

// ======================================================================
// COMEÇAR, RASGAR, COLAR
// ======================================================================
const rich = G => { try { return !!(B.rico && B.rico()) || !!(B.astro && B.astro()); } catch (e) { return false; } };
const doAno = KP.doAno = (G, y = G.year) => ((G.kp && G.kp.a) || []).find(r => r.y === y && r.s == null) || null;
const abreAlbum = KP.abreAlbum = (G, p = 4) => {
  let r = doAno(G); if (r) return r; const S = st(G), F = falta(S.s, sel(G).k), f = fbOf(G); // o álbum do ano passado não guarda mais o que era só da banca
  r = { y: G.year, n: S.a.filter(x => x.s == null).length, m: '.'.repeat(24), r: 0, q: [], p, b: 0, t: {}, a: G.me.age, c: Math.max(0, Math.floor((G.year - G.birthYear - 5) / 4)) };
  if (chamado(G)) r.v = [(G.ft && G.ft.num) || 10];
  const l = ((B.meta && B.meta.cemetery) || []).filter(ehCraque).slice(0, 12); if (l.length) r.l = mistura(l, rng('lenda' + S.s + r.n)).slice(0, r.n % 2 ? 2 : 1).map(chave);
  if (f && f.stage !== 'pro' && f.stage !== 'base' && (f.caps > 0 || f.titles > 4)) r.l = ['eu'].concat(r.l || []).slice(0, 3);
  r.fi = F.i; S.a.push(r); return r;
};
// acabou o ano: fica só o que o papel guarda
const arquiva = G => { for (const r of st(G).a) if (r.y < G.year && r.t) { for (const i of r.q || []) if (r.m[i] === '.') poeLetra(r, i, 'm'); delete r.t; delete r.q; delete r.p; delete r.b; delete r.bf; delete r.rr; } };
const poeLetra = (r, i, c) => { r.m = r.m.slice(0, i) + c + r.m.slice(i + 1); };
const vagas = (r, comF) => { const v = []; for (let i = 0; i < 24; i++) if (r.m[i] === '.' && !(r.q || []).includes(i) && (comF || i !== r.fi)) v.push(i); return v; };
const soFalta = r => !vagas(r).length && !(r.q || []).length && r.m[r.fi] === '.';
// três figurinhas: novas na mão, repetidas no monte
const rasga = (G, r) => {
  const ns = [], rs = []; let voce = 0; const O = album(G, r), eu = O.findIndex(o => o.t === 'v');
  for (let j = 0; j < 3; j++) {
    const v = vagas(r); let i = -1;
    if (!v.length && r.m[r.fi] === '.' && !r.q.includes(r.fi) && Math.random() < 0.01) i = r.fi;
    else if (v.length && Math.random() < 0.42 + 0.5 * v.length / 23) i = eu >= 0 && v.includes(eu) && Math.random() < 0.5 ? eu : um(v);
    if (i >= 0) { r.q.push(i); ns.push(i); } else { const c = []; for (let q = 0; q < 24; q++) if (r.m[q] !== '.' || r.q.includes(q)) c.push(q); let q = c.length ? um(c) : -1; if (q === r.fi) q = c.find(x => x !== r.fi); if (eu >= 0 && c.includes(eu) && Math.random() < 0.4) q = eu; if (q == null || q < 0) { const w = vagas(r); q = um(w); r.q.push(q); ns.push(q); continue; } r.r++; rs.push(q); if (q === eu) voce = 1; }
  }
  return { ns, rs, voce };
};
const enche = (G, r, n, torto) => { const v = mistura(vagas(r), Math.random).slice(0, Math.max(0, n - cheias(r))); for (const i of v) poeLetra(r, i, A.letra((Math.random() - 0.5) * (torto || 5))); return r; };

// fechou: 24 de 24, com quem faltava ou com você no lugar
const fechou = (G, r) => {
  if (r.f || cheias(r) < 24) return null; r.f = r.i != null ? 2 : 1; const k = G.me.age < 14;
  B.stat('hap', r.f === 1 ? 10 : 7); if (r.f === 1) { if (k) B.setFlag('k_album_completo'); B.setFlag('rz_album_completo'); }
  B.memory(r.f === 1 ? `Completou o álbum da Copa de ${r.y}` : `Completou o álbum da Copa de ${r.y}, com ${B.g('um intruso', 'uma intrusa')} no lugar de quem faltava`, '📒');
  const F = album(G, r).fal.n, t = tx(B.freshPick('kp_full' + r.f, r.f === 1 ? T.FULL : T.FULLI), { g: G.me.g, F });
  B.log(`📒 O álbum da Copa está completo${r.f === 1 ? '' : ', com você no lugar de ' + F}. ${t}`, r.f === 1 ? 'good big' : 'good'); if (B.save) B.save();
  return t;
};

// ======================================================================
// QUEM TROCA COM VOCÊ
// ======================================================================
const trocas = (G, r) => {
  const a = G.me.age, L = [], p1 = (k, l) => { if (l.length) L.push([k, l[hash(k + r.y) % l.length]]); };
  p1('primo', gente('primo', 5, 40)); p1('avo', gente('avo')); if (a < 18) p1('pais', gente(['mae', 'pai', 'padrasto'])); p1('amigo', gente(['amigo', 'melhoramigo'], Math.min(a, 18) - 6)); if (a >= 18) { if (B.temFirma(G)) p1('firma', gente(['colega', 'chefe'])); p1('par', gente(['conjuge', 'noivo', 'namorado'])); p1('filho', gente(['filho', 'enteado', 'neto'], 5, 15)); }
  const O = mistura(L, rng('tr' + st(G).s + r.y)).slice(0, 2); O.push(['banca', null]);
  return O.map(([k, p]) => { const d = T.TROCA[k], o = { g: p ? p.g : 'm', N: p ? B.cap(nomeP(p)) : '', k, p }, h = hash(k + r.y + st(G).s); return Object.assign(o, { c: d.c, v: d.v, torto: d.torto, a: tx(d.a[h % d.a.length], o), d: tx(d.d[(h >>> 3) % d.d.length], o) }); });
};
const ICT = { primo: '🧒', avo: '👓', pais: '💼', amigo: '🤝', firma: '🗂️', par: '💛', filho: '🧃', banca: '📰' };
const trocaCom = async (G, r, q) => {
  const v = mistura(vagas(r), Math.random).slice(0, q.v); if (!v.length || r.r < q.c) return;
  r.t[q.k] = 1; r.r -= q.c; if (q.p) B.bond(q.p, 3); B.stat('hap', 2);
  if (q.torto) v.forEach((i, j) => poeLetra(r, i, j === 1 || v.length === 1 ? 'z' : A.letra(j ? 11 : -9))); else r.q.push(...v);
  const O = album(G, r); V.pg = Math.floor(v[0] / 6); sfx('good');
  await UI().modal({ title: q.torto ? 'Uma ajuda' : 'Trocado', plain: true, html: `<div class="kp-tr">${v.map((i, j) => `<span style="transform:rotate(${q.torto ? A.grau(r.m[i]) : (j - (v.length - 1) / 2) * 6}deg)">${A.fig(O[i])}</span>`).join('')}</div><p class="kp-l">${esc(q.d)}</p>`, choices: [{ t: q.torto ? 'Deixar assim' : 'Levar para o álbum', cls: 'primary' }] });
  UI().refresh();
};

// ======================================================================
// A TELA
// ======================================================================
let V = { pg: 0, msg: '', y: 0, rasg: 0, nv: -1 };
const R_ = G => { const p = gente(['mae', 'pai', 'padrasto', 'avo'])[0]; return p ? B.cap(nomeP(p)) : 'Quem cuida de você'; };
const fala = (t, ic) => { V.msg = t; V.ic = ic || ''; };
const pagina = (G, r, pg) => { const O = album(G, r), q = (r.q || [])[0]; return { tit: pg === 0 && O.k === 'BR' ? 'A Seleção' : pg === 0 ? 'A seleção ' + pais('de', O.k) : PAGS[pg], sub: `Copa ${r.y}`, F: O.F, S: O.slice(pg * 6, pg * 6 + 6).map(o => ({ o, i: o.i, c: r.m[o.i], on: o.i === q, falta: o.t === 'f', nova: o.i === V.nv })) }; };

const bandeja = (G, r) => {
  const O = album(G, r), q = r.q || [];
  if (q.length) { const o = O[q[0]]; return `<div class="kp-bj"><button type="button" class="kp-mao" id="kpMao" aria-label="${esc(`Colar a ${o.nu}, ${o.n}`)}">${A.fig(o, 'aria-hidden="true"')}</button><div class="kp-dz"><p>${esc(o.d)}</p><div class="kp-bt"><button type="button" class="btn primary" id="kpCola">Colar</button>${q.length > 1 ? `<button type="button" class="btn soft" id="kpTudo">Colar as ${q.length}</button>` : ''}</div></div></div>`; }
  if (r.f) return `<div class="kp-bj vz"><div class="kp-dz só"><p><b>24 de 24.</b> ${esc(r.f === 2 ? 'Com você no meio, como devia ser.' : 'Não falta ninguém.')}</p></div></div>`;
  if (r.p > 0) return `<div class="kp-bj"><button type="button" class="kp-pk" id="kpPac" aria-label="Rasgar um pacotinho">${A.pacote(O)}</button><div class="kp-dz"><p>${esc(V.msg || (cheias(r) ? (st(G).a.length > 1 ? `Faltam ${24 - cheias(r)}.` : 'Passe o dedo no picote, ou toque.') : st(G).a.length > 1 ? T.ABRE[(st(G).s + (r.y >> 2)) % T.ABRE.length || 0] : 'O álbum ainda estala quando abre. Rasgue o primeiro.'))}</p><div class="kp-bt"><button type="button" class="btn primary" id="kpRas">Rasgar</button><small>${r.p === 1 ? 'É o último pacotinho' : `Você tem ${r.p} pacotinhos`}</small></div></div></div>`;
  const F = O.fal; return `<div class="kp-bj vz"><div class="kp-dz só"><p>${esc(V.msg || (soFalta(r) ? `Falta uma. É ${F.n}. É sempre ${F.n}.` : r.r >= 1 ? 'Acabaram os pacotinhos. Sobraram as repetidas, que também são moeda.' : 'Acabaram os pacotinhos.'))}</p></div></div>`;
};
const colaUma = (G, r, letra) => { const i = r.q.shift(); if (i == null) return; poeLetra(r, i, letra || A.letra((Math.random() - 0.5) * 5)); V.nv = i; V.msg = ''; sfx('tap'); grava(); return i; };
const depois = async (G, r) => { // colou: vira a página para a próxima, ou fecha o álbum
  if ((r.q || []).length) V.pg = Math.floor(r.q[0] / 6);
  if (cheias(r) === 24 && !r.f) { const t = fechou(G, r), O = album(G, r); if (O[r.fi]) V.pg = 0; UI().refresh(); if (B.confetti && !calmo()) B.confetti(140); sfx('good'); await UI().modal({ title: r.f === 1 ? 'Álbum completo' : 'Vinte e três e você', plain: true, html: `<div class="kp-tr"><span>${A.fig(O[r.fi])}</span></div><p class="kp-l">${esc(t)}</p>`, choices: [{ t: 'Fechar o álbum com as duas mãos', cls: 'primary' }] }); }
  else if (soFalta(r) && !r.av) { r.av = 1; fala(`Vinte e três. Falta uma só, e é ${album(G, r).fal.n}.`); }
  UI().refresh();
};
const abreVer = async (G, r, i, solto) => {
  const O = album(G, r), o = O[i], n = await UI().modal({ title: '', plain: true, html: `<div class="kp-um">${A.fig(o)}</div><p class="kp-l">${esc(o.d)}</p>`, choices: [{ t: 'Voltar', cls: 'primary' }, { t: 'Salvar imagem', cls: 'soft' }] });
  if (n === 1) await salva(A.fig(o), 800, 1120, 'figurinha-da-copa.png');
};
// SVG virado imagem não enxerga as fontes da página; o canvas enxerga. As letras saem do desenho e são escritas por cima (os emojis ficam onde estão)
const letras = (svg, w, h) => {
  const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden';
  try {
    d.innerHTML = svg; document.body.appendChild(d); const sv = d.querySelector('svg'), L = []; sv.style.cssText = `display:block;box-sizing:border-box;margin:0;padding:0;border:0;max-width:none;max-height:none;transform:none;width:${w}px;height:${h}px`; const R = sv.getBoundingClientRect(), k = w / R.width;
    for (const x of [...sv.querySelectorAll('text')]) {
      if (!/[0-9A-Za-zÀ-ú]/.test(x.textContent)) continue; const p = x.querySelectorAll('tspan');
      for (const e of p.length ? p : [x]) { if (!e.textContent) continue; const o = e.getStartPositionOfChar(0), m = e.getScreenCTM(), c = getComputedStyle(e), q = getComputedStyle(x); L.push({ s: e.textContent, x: o.x, y: o.y, m: [m.a * k, m.b * k, m.c * k, m.d * k, (m.e - R.left) * k, (m.f - R.top) * k], f: `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`, c: c.fill, o: (+c.fillOpacity || 1) * (+q.opacity || 1), b: c.stroke !== 'none' && c.stroke, bw: parseFloat(c.strokeWidth) }); }
      x.setAttribute('data-fora', '1');
    }
    sv.querySelectorAll('[data-fora]').forEach(x => x.remove()); sv.removeAttribute('style'); return [sv.outerHTML.replace(/ xmlns="[^"]*"/, ''), L];
  } catch (e) { return [svg, []]; } finally { d.remove(); }
};
// qualquer desenho do jogo em canvas, com a letra certa (o rótulo também usa)
B.svgImg = async (svg, w, h) => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready; const [sem, L] = letras(svg, w, h);
    const s = sem.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `), img = new Image(), url = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml;charset=utf-8' }));
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
    for (const l of L) { c.setTransform(...l.m); c.font = l.f; c.fillStyle = l.c; c.globalAlpha = l.o; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; if (l.b) { c.lineJoin = 'round'; c.strokeStyle = l.b; c.lineWidth = l.bw; c.strokeText(l.s, l.x, l.y); } c.fillText(l.s, l.x, l.y); }
    return cv;
};
const salva = async (svg, w, h, nm) => {
  try {
    if (await B.mandaImg(await B.svgImg(svg, w, h), nm, 'Meu álbum da Copa. Troco repetida.') === 'baixou') UI().toast('Imagem salva.', '🖼️');
  } catch (e) { UI().toast('Não deu para salvar a imagem. O print funciona.', '📸'); }
};

// o dedo: arrastar a figurinha até o lugar dela (o jeito de soltar vira a inclinação), virar a página, rasgar o pacotinho. Todo gesto tem botão.
const liga = (G, r, el, vivo) => {
  const $ = s => el.querySelector(s), pw = $('.kp-pw');
  const vira = d => { const n = lim(V.pg + d, 0, 3); if (n === V.pg) return; V.pg = n; V.nv = -1; sfx('tap'); UI().refresh(); };
  const a = $('#kpAnt'), p = $('#kpPro'); if (a) a.onclick = () => vira(-1); if (p) p.onclick = () => vira(1);
  let sx = null, sy = 0, foi = false; if (pw) {
    pw.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; foi = false; }); pw.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) { foi = true; vira(dx < 0 ? 1 : -1); } }); pw.addEventListener('pointercancel', () => { sx = null; });
    const toca = s => { const i = +s.dataset.s; if (r.m[i] !== '.') { sfx('tap'); abreVer(G, r, i); } else if (vivo && (r.q || [])[0] === i) { colaUma(G, r); depois(G, r); } else UI().toast(`Falta a ${album(G, r)[i].nu}, ${album(G, r)[i].n}.`, '📒'); };
    pw.querySelectorAll('.kp-s').forEach(s => { s.addEventListener('click', () => { if (!foi) toca(s); }); s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toca(s); } }); });
  }
  if (!vivo) return;
  const c = $('#kpCola'), t = $('#kpTudo'), m = $('#kpMao'), k = $('#kpPac'), ra = $('#kpRas');
  if (c) c.onclick = () => { colaUma(G, r); depois(G, r); };
  if (t) t.onclick = () => { while (r.q.length) colaUma(G, r); depois(G, r); };
  if (ra) { const f = () => { if (V.rasg) return; V.rasg = 1; sfx('tap'); if (k) k.classList.add('ab'); setTimeout(() => { V.rasg = 0; if (B.G !== G || !r.p) return; r.p--; const x = rasga(G, r), O = album(G, r); grava(); V.nv = -1; V.msg = x.ns.length ? '' : x.voce ? um(T.VOCER) : `Três repetidas: ${x.rs.map(i => O[i].n).join(', ')}.`; if (x.ns.length) V.pg = Math.floor(r.q[0] / 6); if (x.ns.includes(r.fi)) { sfx('good'); if (B.confetti && !calmo()) B.confetti(60); } if (x.ns.length && x.rs.length) UI().toast(x.voce ? um(T.VOCER) : `Repetida: ${x.rs.map(i => O[i].n).join(' e ')}.`, '🃏'); UI().refresh(); }, calmo() ? 60 : 380); }; ra.onclick = f; if (k) { k.onclick = f; k.addEventListener('pointermove', e => { if (e.buttons && Math.abs(e.movementX) > 7) f(); }); } }
  if (m) {
    let d = null; const solta = () => { if (d && d.f) d.f.remove(); m.style.opacity = ''; d = null; };
    m.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { m.setPointerCapture(e.pointerId); } catch (x) { } });
    m.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.f) { if (Math.hypot(dx, dy) < 7) return; const q = m.getBoundingClientRect(); d.f = m.cloneNode(true); d.f.removeAttribute('id'); d.f.className = 'kp-voa'; d.f.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px`; document.body.appendChild(d.f); m.style.opacity = '0'; } d.g = lim(dx * 0.05, -12, 12); d.f.style.transform = `translate(${dx}px,${dy - 34}px) rotate(${d.g}deg)`; });
    m.addEventListener('pointerup', e => {
      if (!d) return; if (!d.f) { solta(); colaUma(G, r); depois(G, r); return; }
      const alvo = el.querySelector(`.kp-s[data-s="${r.q[0]}"]`), q = alvo && alvo.getBoundingClientRect(), v = d.f.getBoundingClientRect(), x = v.left + v.width / 2, y = v.top + v.height / 2; const cx = q ? x - (q.left + q.width / 2) : 999, cy = q ? y - (q.top + q.height / 2) : 999; solta();
      if (q && Math.abs(cx) < q.width * 0.62 && Math.abs(cy) < q.height * 0.62) { colaUma(G, r, A.letra(cx / q.width * 22 + (cy > 0 ? 1 : -1))); depois(G, r); }
    });
    m.addEventListener('pointercancel', solta); m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); colaUma(G, r); depois(G, r); } });
  }
};
const topo = (G, r, vivo) => {
  const O = album(G, r), n = cheias(r);
  return `<div class="kp" style="--kp1:${O.F[1]};--kp2:${O.F[2]}"><div class="kp-nv0"><button type="button" id="kpAnt" class="kp-ar" aria-label="Página anterior"${V.pg ? '' : ' disabled'}>‹</button><div class="kp-ct"><b>${n} de 24</b><span>${vivo && r.r ? `${r.r} ${r.r === 1 ? 'repetida' : 'repetidas'}` : `página ${V.pg + 1} de 4`}</span></div><button type="button" id="kpPro" class="kp-ar" aria-label="Próxima página"${V.pg < 3 ? '' : ' disabled'}>›</button></div><div class="kp-pw">${A.pagina(pagina(G, r, V.pg), `role="group" aria-label="Página ${V.pg + 1} de 4"`)}</div>${vivo ? bandeja(G, r) : ''}</div>`;
};
const paga = v => B.pay(v);
let svT = 0; const grava = () => { clearTimeout(svT); const G = B.G; svT = setTimeout(() => { try { if (B.G === G && G && !G.dead && B.save) B.save(); } catch (e) { } }, 900); };
const itensVivos = (G, r) => {
  const I = [], a = G.me.age, k = a < 18, so = soFalta(r), O = album(G, r), F = O.fal, S = st(G), L = 23 - cheias(r) - (r.q || []).length;
  if (!r.f) {
    if (k) { if (r.b < 5) I.push({ icon: '🙏', t: 'Pedir mais um pacotinho', s: r.b >= 4 ? 'Você já pediu quatro vezes' : 'Com jeito', fn: () => { r.b++; if (r.b > 4) { fala(tx(B.freshPick('kp_nega', T.NEGA), { R: R_(G) })); UI().refresh(); return; } r.p++; fala(tx(B.freshPick('kp_pede', T.PEDE), { R: R_(G) })); sfx('tap'); UI().refresh(); } }); }
    else {
      const v = P(6), v4 = P(24); if (r.b < 24) I.push({ icon: '🎴', t: 'Comprar quatro pacotinhos', s: 'Na banca da esquina', r: R$(v4), dis: B.cash() < v4, fn: () => { if (!paga(v4)) return UI().toast('O dinheiro não deu nem para o chiclete.', '💸'); r.b += 4; r.p += 4; fala(tx(S.a.length > 2 && r.b > 4 && Math.random() < 0.25 ? B.freshPick('kp_comprav', T.COMPRAV) : B.freshPick('kp_compra', T.COMPRA))); UI().refresh(); } });
      if (rich(G) && L > 0) { const c = P(480); I.push({ icon: '📦', t: 'Mandar comprar a caixa fechada', s: 'Oitenta pacotinhos numa noite', r: R$(c), dis: B.cash() < c, fn: () => { if (!paga(c)) return; r.q = []; r.p = 0; enche(G, r, 23); r.r += 90; r.b = 24; r.av = 1; fala(T.CAIXA); UI().refresh(); } }); }
    }
    if (!so && L > 0) for (const q of trocas(G, r)) if (!r.t[q.k]) I.push({ icon: ICT[q.k], t: q.k === 'banca' ? 'Trocar na banca' : q.torto ? `Deixar ${nomeP(q.p)} ajudar` : `Trocar com ${nomeP(q.p)}`, s: q.a, r: q.c ? `${q.c} por ${q.v}` : 'de graça', dis: r.r < q.c, fn: () => trocaCom(G, r, q) });
    if ((r.bf || 0) < 3) { const q = rivalBafo(G, r); I.push({ icon: '✋', t: `Bater bafo com ${q.n}`, s: r.r < 2 ? 'Precisa de duas repetidas' : so ? `Dizem que ${F.n} está no monte` : a < 18 ? 'No recreio, valendo repetida' : 'Quinze segundos, mão em concha', dis: r.r < 2, fn: () => jogaBafo(G, r, q) }); }
    if (so) {
      const g2 = hash('pochete' + S.s + r.y) % 2 ? 'f' : 'm', FF = { g: g2, F: F.n }; if (!r.rr) I.push({ icon: '👝', t: 'Falar com a pochete', s: tx(T.RARA.a[(S.s + (r.y >> 2)) % T.RARA.a.length || 0], FF), r: '9 por 1', dis: r.r < 9, fn: async () => { r.rr = 1; if (Math.random() < 0.38) { r.r -= 9; r.q.push(r.fi); V.pg = 0; sfx('good'); await UI().modal({ icon: '👝', title: F.n, text: tx(B.freshPick('kp_raok', T.RARA.ok), FF), choices: [{ t: 'Colar', cls: 'primary' }] }); } else fala(tx(B.freshPick('kp_rano', T.RARA.no), FF)); UI().refresh(); } });
      I.push({ icon: '✂️', t: 'Colar você no lugar', s: a < 14 ? 'Canetinha, tesoura sem ponta e coragem' : 'A gráfica da esquina faz na hora', r: a < 18 ? '' : R$(P(9)), dis: a >= 18 && B.cash() < P(9), hot: 1, fn: () => intruso(G, r) });
    }
  }
  return I;
};
const intruso = async (G, r) => {
  const O = album(G, r), kid = G.me.age < 14 ? 1 : 0, prev = T.INT.map((q, i) => i);
  const i = await UI().modal({ title: `No lugar de ${O.fal.n}`, text: kid ? 'A canetinha está sem tampa. Quem você vai ser?' : 'O moço da gráfica perguntou o que escreve embaixo.', choices: prev.map(j => ({ t: tx(T.INT[j][0]) })).concat([{ t: 'Deixar o quadrado vazio', cls: 'soft' }]) });
  if (i == null || i >= T.INT.length) return; if (G.me.age >= 18 && !paga(P(9))) return;
  r.i = i; if (kid) r.ik = 1; r.a = G.me.age; poeLetra(r, r.fi, A.letra(kid ? -4 : 1)); V.pg = 0; V.nv = r.fi; await depois(G, r);
};
const outros = (G, r) => { const S = st(G), I = [], n = S.a.filter(x => x !== r).length; if (r && cheias(r)) I.push({ icon: '🖼️', t: 'Salvar esta página', s: PAGS[V.pg], fn: () => { salva(A.pagina(pagina(G, r, V.pg)), 1080, 1098, `album-copa-${r.y}.png`); } }); if (n) I.push({ icon: '📦', t: 'Caixa de álbuns', s: n === 1 ? 'Um álbum guardado' : `${n} álbuns guardados`, go: 1, fn: () => UI().push(KP.caixa) }); I.push({ icon: '🌍', t: 'As Copas da sua vida', s: 'Quem ganhou, e onde você estava', go: 1, fn: () => UI().push(KP.copas) }); return I; };
KP.view = () => {
  const G = B.G, S = st(G), r = doAno(G); if (!ehCopa(G.year)) return KP.caixa();
  if (V.y !== G.year || V.g !== G) V = { y: G.year, g: G, pg: r && r.q && r.q.length ? Math.floor(r.q[0] / 6) : 0, msg: '', nv: -1 };
  if (!r) {
    const v = P(64), k = G.me.age < 18, F = falta(S.s, sel(G).k), E = ed(G, G.year), prov = { y: G.year, n: S.a.filter(x => x.s == null).length, m: '.'.repeat(24), a: G.me.age, c: 0, fi: F.i };
    return { title: 'Álbum da Copa', top: `<div class="kp"><div class="kp-cp">${capaDe(G, prov)}</div></div>`, items: [{ note: chamado(G) ? 'Vinte e quatro figurinhas. Uma delas é você.' : `Vinte e quatro figurinhas. ${F.n} está na página 1, no papel. Em figurinha, veremos.` }, { icon: '📒', t: k ? 'Pedir o álbum' : 'Comprar o álbum', s: 'Com quatro pacotinhos', r: k ? '' : R$(v), dis: !k && B.cash() < v, hot: 1, fn: () => { if (!k && !paga(v)) return; abreAlbum(G); if (k) fala(`${R_(G)} apareceu com o álbum e quatro pacotinhos. Disse que era só desta vez.`); sfx('good'); if (B.save) B.save(); UI().refresh(); } }, ...outros(G, null)] };
  }
  const O = album(G, r);
  return { title: 'Álbum da Copa', top: topo(G, r, true), items: itensVivos(G, r).map(i => { const f = i.fn; return Object.assign(i, { fn: () => { const x = f(); grava(); return x; } }); }).concat(outros(G, r)), mount: el => liga(G, r, el, true), O };
};

// ======================================================================
// A CAIXA: os álbuns que ficaram
// ======================================================================
const valor = (G, r) => { const d = G.year - r.y, m = lim(d / 40, 0.5, 1.5); return Math.round(P((r.g ? 3200 : r.f === 1 ? 1500 : r.f === 2 ? 45 : cheias(r) >= 20 ? 80 : 40) * m) / 5) * 5; };
KP.caixa = () => {
  const G = B.G, S = st(G), L = S.a.filter(r => !(r.y === G.year && r.s == null)).slice().reverse();
  return { title: 'Caixa de álbuns', top: `<div class="kp"><div class="kp-gr">${L.map((r, i) => `<button type="button" data-kp="${S.a.indexOf(r)}" class="kp-cb${r.gv ? ' dado' : ''}">${capaDe(G, r, 'aria-hidden="true"')}<b>${r.y}</b><small>${r.gv ? 'com ' + esc(r.gv) : r.f === 1 ? 'completo' : `${cheias(r)} de 24`}</small></button>`).join('')}</div></div>`,
    items: [L.length ? { note: L.some(r => r.s != null) ? 'Tem álbum aqui que é mais velho que você.' : 'Cheiro de cola, de gaveta e de quatro em quatro anos.' } : { note: 'A caixa está vazia. A próxima Copa resolve.' }, { icon: '🌍', t: 'As Copas da sua vida', s: 'Quem ganhou, e onde você estava', go: 1, fn: () => UI().push(KP.copas) }],
    mount: el => el.querySelectorAll('[data-kp]').forEach(b => { b.onclick = () => { sfx('tap'); const r = S.a[+b.dataset.kp]; V = { y: G.year, g: G, pg: 0, msg: '', nv: -1 }; UI().push(velho(r)); }; }) };
};
const velho = r => () => {
  const G = B.G, S = st(G), I = [], d = G.year - r.y; if (!S.a.includes(r)) return null;
  const cri = r.gv ? [] : gente(['neto', 'filho', 'sobrinho', 'enteado'], 4, 14); I.push({ note: r.gv ? `Este mora com ${esc(r.gv)}. Você só tem a foto das páginas.` : r.de ? `Era de ${esc(r.de)}. A cola ainda segura.` : r.f === 1 ? 'Completo. Você pode conferir de novo, se quiser.' : r.f === 2 ? 'Vinte e três e você.' : r.g ? `Falta ${album(G, r).fal.n}, mas a assinatura está lá.` : `Ficou em ${cheias(r)} de 24.` });
  if (!r.gv && d >= 8) for (const p of cri.slice(0, 2)) I.push({ icon: '🎁', t: `Dar para ${nomeP(p)}`, s: 'Nunca viu figurinha de papel', fn: async () => { r.gv = B.first(p); B.bond(p, 12); B.stat('hap', 6); const t = tx(B.freshPick('kp_dar', T.DAR), { N: B.cap(nomeP(p)), g: p.g, Ele: '' }); B.log(`📒 Você deu o álbum da Copa de ${r.y} para ${nomeP(p)}.`, 'good'); B.memory(`Deu o álbum de ${r.y} para ${B.first(p)}`, '📒', p.id); await UI().modal({ icon: '📒', title: `O álbum de ${r.y}`, text: t, choices: [{ t: 'Ficar olhando', cls: 'primary' }] }); UI().refresh(); } });
  if (!r.gv && d >= 24 && G.me.age >= 18 && !B.away()) { const v = valor(G, r); I.push({ icon: '🔎', t: 'Vender para o colecionador', s: d >= 40 ? 'Ele já ligou duas vezes' : 'Ele compra pelo cheiro', r: R$(v), fn: async () => { const F = album(G, r).fal, i = await UI().modal({ icon: '🔎', title: `Vender o álbum de ${r.y}?`, text: `Ele paga ${R$(v)}. O álbum não volta.`, choices: [{ t: 'Guardar de novo', cls: 'primary' }, { t: 'Vender', cls: 'soft' }] }); if (i !== 1) return; S.a = S.a.filter(x => x !== r); B.money(v); const t = tx(T.VENDE[r.g ? 'g' : r.f === 1 ? 'f' : r.f === 2 ? 'i' : 'n'], { v: R$(v), g: F.g }); B.log(`📒 Você vendeu o álbum da Copa de ${r.y}. ${t}`); UI().back(); await UI().modal({ icon: '📒', title: 'Vendido', text: t, choices: [{ t: 'Contar o dinheiro', cls: 'primary' }] }); } }); }
  if (cheias(r)) I.push({ icon: '🖼️', t: 'Salvar esta página', s: PAGS[V.pg], fn: () => { salva(A.pagina(pagina(G, r, V.pg)), 1080, 1098, `album-copa-${r.y}.png`); } });
  return { title: `Copa de ${r.y}`, top: topo(G, r, false), items: I, mount: el => liga(G, r, el, false) };
};
const lugarDe = (G, y) => { const a = y - G.birthYear; return a < 1 ? 'no colo' : `${a} ${a === 1 ? 'ano' : 'anos'}`; };
KP.copas = () => {
  const G = B.G, S = st(G), k = sel(G).k, L = []; for (let y = G.year; y >= G.birthYear; y--) if (ehCopa(y)) L.push(y);
  const rola = y => y === G.year && chamado(G) && !(S.o[y] || campo(G, y)), li = L.map(y => { const E = ed(G, y), cam = rola(y), c = g => `<span class="${E[g].c === k ? 'ouro' : ''}"><i aria-hidden="true">${PA[E[g].c][2]}</i>\u00a0${esc(PA[E[g].c][0])}</span>`, mel = E[E.g].f; return `<li${mel === 'c' && !cam ? ' class="v"' : ''}><div><b>${y}</b><small>${esc(B.cap(pais('em', E.sede)))}<br>${lugarDe(G, y)}</small></div>${cam ? '<p>A bola ainda está rolando. Você está lá.</p>' : `<p class="d"><u>Eles</u>${c('m')}<u>Elas</u>${c('f')}</p><em>${mel === 'c' ? '🏆' : esc(FN[mel][E.g === 'f' ? 1 : 0])}</em>`}</li>`; }).join('');
  const t = L.filter(y => !rola(y)).reduce((n, y) => { const E = ed(G, y); return n + (E.m.f === 'c' ? 1 : 0) + (E.f.f === 'c' ? 1 : 0); }, 0);
  return { title: 'As Copas da sua vida', top: `<div class="kp"><ul class="kp-ls">${li}</ul></div>`, items: [{ note: L.length ? `Você viu ${pais('o', k)} ganhar ${t === 0 ? 'nenhuma. Ainda' : t === 1 ? 'uma' : t}. À direita, até onde ${PA[k][1] === 'a' ? 'ela foi' : PA[k][1] === 'os' ? 'eles foram' : 'ele foi'}.` : 'A primeira ainda vem.' }] };
};

// ======================================================================
// BAFO: quinze segundos, mão em concha
// ======================================================================
const rivalBafo = (G, r) => { const a = G.me.age, l = a < 18 ? gente(['amigo', 'melhoramigo', 'primo', 'irmao'], Math.max(5, a - 4), a + 4) : gente(['filho', 'neto', 'enteado', 'sobrinho'], 6, 15).concat(gente(['colega', 'amigo', 'melhoramigo', 'conjuge'], 16)); const p = l.length ? l[(hash('bf' + r.y) + (r.bf || 0)) % l.length] : null; return { p, n: p ? B.first(p) : nomeDe(rng('bf' + r.y + (r.bf || 0)), 'm', G.country).split(' ')[0] }; };
const jogaBafo = async (G, r, q) => {
  const so = soFalta(r), O = album(G, r), tem = O.filter(o => r.m[o.i] !== '.' && o.t !== 'f'), figs = mistura(tem, Math.random).slice(0, 5).map(o => A.fig(o, 'aria-hidden="true"')); r.bf = (r.bf || 0) + 1;
  const x = await B.m3.play('kp_bafo', { figs, n: q.n, F: O.F }); if (B.G !== G || !r.t) return;
  let t; if (q.p) B.bond(q.p, 2);
  if (x.quit) t = `Você recolheu as suas e disse que era hora do lanche. ${q.n} olhou o relógio.`;
  else if (x.auto) { r.r += 2; const v = vagas(r); if (v.length) r.q.push(um(v)); else r.r++; t = tx(B.freshPick('kp_bafoa', T.BAFOA), { N: q.n }); if (!v.length) t = t.replace('uma nova', 'mais uma repetida'); }
  else { const k = x.q, n = Math.min(r.r, 2 + Math.floor(Math.random() * 3)); if (k === 0) r.r -= n; else r.r += k === 1 ? 3 : 7; t = tx(B.freshPick('kp_bafo' + k, T.BAFO[k]), { N: q.n, q: ['', 'uma', 'duas', 'três', 'quatro'][n] || n }); if (k === 0 && n === 1) t = t.replace('Foram uma embora', 'Foi uma embora'); const v = vagas(r); if (k === 2 && v.length) { r.q.push(um(v)); t += ' No meio, tinha uma nova.'; } else if (k === 2 && so && Math.random() < 0.3) { r.q.push(r.fi); t += ` E lá embaixo, de cara para o chão, estava ${O.fal.n}.`; sfx('good'); } B.stat('hap', [0, 1, 3][k]); }
  fala(''); if ((r.q || []).length) V.pg = Math.floor(r.q[0] / 6); await UI().modal({ icon: '✋', title: 'Bafo', text: t, choices: [{ t: 'Guardar o monte', cls: 'primary' }] }); UI().refresh();
};
const TARDE = B.tarde || (f => f());
TARDE(() => { if (B.mini && B.m2 && B.m2.session) B.mini.kp_bafo = (o = {}) => B.m2.session('kp_bafo', { fallback: 0, max: 60000 }, S => {
  const N = 12, TT = 15000, F = o.F || A.TEMA[0], figs = o.figs && o.figs.length ? o.figs : [''], ca = calmo(); let v = 0, seq = 0, ini = 0, dur = 1250, solto = true, joga = false, k = 2.5, ult = 0;
  S.render(`<div class="m2-hud kp-hd"><span>Viradas <b class="m2-h">0 de ${N}</b></span><span>⏱️ <b class="m2-t">15 s</b></span></div><div class="kp-bf${ca ? ' calmo' : ''}" id="kpBf" role="button" tabindex="0" aria-label="Bater a mão no monte"><div class="kp-mt">${Array.from({ length: N }, (_, i) => `<div class="kp-cd" style="--i:${i};--r:${(hash('r' + i) % 17) - 8}deg;--bk:${F[1]};--b2:${F[2]}"><span></span><em>${figs[i % figs.length]}</em></div>`).join('')}</div><i class="kp-al"></i><i class="kp-an" id="kpAn"></i><span class="kp-pm" id="kpPm">✋</span><b class="kp-pp" id="kpPp"></b></div><p class="m-x kp-di">Bata quando o anel encostar no monte.</p>`);
  const an = S.q('#kpAn'), pm = S.q('#kpPm'), pp = S.q('#kpPp'), hd = S.q('.m2-h'), tt = S.q('.m2-t'), cd = S.qa('.kp-cd'), c0 = S.q('#kpBf');
  const novo = () => { ini = S.clock(); dur = 1300 - Math.min(5, seq) * 80 + (hash('d' + seq + N) % 260) - 130; solto = true; an.className = 'kp-an'; };
  const fim = () => { joga = false; const q = v >= 10 ? 2 : v >= 4 ? 1 : 0; S.report(v); S.finish(q, { icon: ['🫳', '✋', '🖐️'][q], title: q === 2 ? 'O monte é seu' : q === 1 ? 'Deu briga' : 'Só vento', text: v === 0 ? 'Nenhuma virou.' : v === 1 ? 'Uma virou.' : `${v} viraram.`, sound: q ? 'good' : 'bad' }); };
  const bate = () => {
    if (!joga || !solto) return; solto = false; seq++; const e = Math.abs(k - 1), g = e < 0.13 ? 2 : e < 0.32 ? 1 : 0; an.className = 'kp-an p' + g; pm.classList.remove('go'); void pm.offsetWidth; pm.classList.add('go'); sfx(g ? 'tap' : 'bad'); S.pop(pp, g === 2 ? 'Em cheio!' : g ? 'Virou uma' : k > 1 ? 'Cedo' : 'Tarde', 'p' + g);
    for (let j = 0; j < g && v < N; j++) { const c = cd[N - 1 - v]; const a = hash('vo' + v) % 100, l = v % 2 ? 1 : -1; c.style.setProperty('--x', `${l * (74 + a * 0.36)}px`); c.style.setProperty('--y', `${(a * 1.3) - 62}px`); c.style.setProperty('--z', `${(a % 50) - 25}deg`); c.classList.add('v'); v++; }
    hd.textContent = `${v} de ${N}`; if (v >= N) S.after(650, fim); else S.after(g ? 420 : 560, novo);
  };
  S.tap(c0, bate); S.onKey = e => { if (e.key === ' ' || e.key === 'Enter') { bate(); return true; } return false; };
  S.onQuit = () => { S.report(v, { quit: true }); return 0; };
  S.countdown(pp, () => {
    S.restart(); joga = true; novo();
    S.loop(() => { if (!joga) return; const t = S.clock(), s = Math.max(0, Math.ceil((TT - t) / 1000)); if (s !== ult) { ult = s; tt.textContent = s + ' s'; } if (solto) { const f = (t - ini) / dur; k = 2.5 - 1.95 * f; if (f >= 1) { novo(); k = 2.5; } an.style.transform = `translate(-50%,-50%) scale(${k.toFixed(3)})`; } if (t >= TT) fim(); });
  }, 420);
}); });

// ======================================================================
// A VIRADA DO ANO: um resultado e uma linha
// ======================================================================
const PERTINHO = ['mae', 'pai', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'melhoramigo', 'avo'];
const luto = G => G.npcs.some(p => p && !p.alive && PERTINHO.includes(p.rel) && p.deathYear != null && G.year - p.deathYear <= 1);
const euLonge = G => { const X = B.sys.exterior; try { if (X && X.imig) return !!X.imig(G); } catch (e) { } return !!(G.flags && G.flags.tr_born && G.flags.tr_born !== G.country); };
const cena = (G, E, f) => {
  const S = st(G), a = G.me.age, br = sel(G).br, C = [], add = (k, w) => C.push([k, w]), fora = br && (euLonge(G) || G.country !== 'BR'), preso = !!G.prison, O = {};
  if (preso) add(a < 18 || /Socioeducativo/.test(G.prison.name || '') ? 'j' : 'z', 1);
  else if (B.away()) add('m', 1);
  else if (luto(G) && a >= 12) add('l', 1);
  else if (a >= 18 && (G.me.hea || 50) < 25 && Math.random() < 0.6) add('h', 1);
  else if (E.sede === G.country && Math.random() < 0.8) add('s', 1);
  else if (fora && a >= 14 && Math.random() < 0.85) add('x', 1);
  else {
    add(a < 12 ? 'k' : a < 18 ? 't' : a < 65 ? 'a' : 'v', 1); if (a >= 65 && a < 80) add('a', 0.4);
    const p = B.partner(), fi = gente(['filho', 'enteado'], 4, 12)[0], ne = gente('neto', 6, 22)[0], bb = gente(['filho'], 0, 1)[0];
    if (a >= 18 && B.temFirma(G)) add('w', 1.6); if (a >= 18 && p && perto(p)) { add('p', 2); O.PAR = nomeP(p); } if (a >= 18 && fi) { add('f', 2); O.FILHO = nomeP(fi); } if (a >= 18 && bb) add('b', 3); if (ne && a >= 50) { add('n', 3); O.NETO = nomeP(ne); }
    if (rich(G) && a >= 18) add('r', 2.5); if (a >= 18 && G.edu && G.edu.stage === 'facul') add('u', 3); if (a >= 8 && f !== 'c' && !doAno(G)) add('q', 0.7);
  }
  const q = f === 'c' ? 'c' : 'd', L = [];
  T.CENA.forEach((c, i) => { const w = C.find(x => x[0] === c[0]); if (!w || (c[1] !== '*' && c[1] !== q) || (c[2] && G.country !== 'BR') || S.u.includes(i) || (G.career && G.career.fb && /não ligava para futebol/.test(c[3]))) return; L.push([i, w[1] * (c[1] === '*' ? 1 : q === 'c' ? 7 : 2.4)]); });
  if (!L.length) return ''; let i = pesa(L, Math.random); if (B.fresco) try { const l = L.map(x => x[0]), w = mistura(l, Math.random).slice(0, 6).concat(i, i, i), z = B.fresco('kp_cena', [...new Set(w)]); if (l.includes(z)) i = z; } catch (e) { }
  S.u.push(i); let n = 0; for (let y = G.birthYear; y <= G.year; y++) if (ehCopa(y)) n++;
  return tx(T.CENA[i][3].replace(/(^|[.!?] )\{(PAR|FILHO|NETO)\}/g, (m, p, k) => p + B.cap(O[k] || '')), Object.assign({ H: KP.heroi(G, E.y), F: falta(S.s, sel(G).k).n, ORD: n + 'ª' }, O));
};
const RUIM = { m: 'Já a seleção masculina', f: 'Já a seleção feminina' };
// sorteia pelo índice da lista inteira: o filtro da sede muda de Copa para Copa e não pode embaralhar o que já saiu
const sorteia = (G, k, L, ok) => {
  const w = G.wtx && typeof G.wtx === 'object' ? G.wtx : (G.wtx = {}), u = Array.isArray(w[k]) ? w[k] : (w[k] = []); let C = L.map((_, i) => i).filter(i => ok(L[i])); if (!C.length) C = L.map((_, i) => i);
  let N = C.filter(i => !u.includes(i)); if (!N.length) { u.splice(0, u.length - Math.max(1, Math.floor(L.length / 3))); N = C.filter(i => !u.includes(i)); if (!N.length) N = C; }
  const i = B.fresco ? B.fresco(k, N) : B.pick(N); u.push(i); return L[i];
};
const linhaRes = (G, E) => {
  const se = sel(G), g = E.g, x = E[g], o = E[g === 'm' ? 'f' : 'm'], og = g === 'm' ? 'f' : 'm', H = KP.heroi(G, E.y), D = { H, SEDE: pais('em', E.sede), oOP: pais('o', x.op), dOP: pais('de', x.op), sel: se.n, SEL: se.n.toUpperCase() };
  if (x.f === 'c' && o.f === 'c') return (se.br ? '🏆🏆 O BRASIL É CAMPEÃO DA COPA' : `🏆🏆 A ${D.SEL} É CAMPEÃ DA COPA`) + ', com elas e com eles, no mesmo ano!';
  const pen = l => /pênaltis/.test(l), F = G.flags, LR = (se.br ? T.RES : T.RESX)[x.f];
  let l0 = sorteia(G, 'kp_r' + (se.br ? '' : 'x') + x.f, LR, l => (!l.includes('{SEDE}') || (E.sede !== G.country && (E.sede !== x.op || !l.includes('{oOP}')))) && !(x.f !== 'c' && pen(l) && F.kpPen && E.y - F.kpPen < 22)); if (x.f !== 'c' && pen(l0)) F.kpPen = E.y;
  let t = tx(l0, D);
  if (x.f === 'c' && Math.random() < 0.35) t += ` ${RUIM[og]} ${{ v: 'perdeu a final', s: 'parou na semifinal', q: 'parou nas quartas', o: 'parou nas oitavas', g: 'parou na primeira fase' }[o.f]}.`;
  return t;
};
B.on('year', G => { // o que ficou do ano passado
  if (!G.me || G.me.age < 5 || !G.kp) return; const S = st(G), cp = G.ft && G.ft.cp; mem = {};
  if (cp && cp.y < G.year && !S.o[cp.y] && campo(G, cp.y)) S.o[cp.y] = campo(G, cp.y);
  if (S.ch && S.ch < G.year) { if (!S.o[S.ch]) S.o[S.ch] = 'q'; delete S.ch; }
  arquiva(G);
}, 2);
B.on('year', G => {
  if (!ehCopa(G.year) || !G.me || G.me.age < 5) return; const S = st(G), a = G.me.age, fl = G.flags, f = fbOf(G);
  if (chamado(G)) { S.ch = G.year; const n = (G.ft && G.ft.num) || 10; const li = () => tx(B.freshPick('kp_vc', T.SAIU), { n }); if (!S.vc) { S.vc = 1; B.log(li(), 'good'); } else B.cor({ k: 'kp_voce', p: 3, fn: li }); return; }
  const se = sel(G); if (SP.copaRes && SP.copaRes(G) != null) { S.o[G.year] = SP.copaRes(G) === 'campeao' ? 'c' : 'q'; return; }
  const E = ed(G, G.year), r = E[E.g].f, br = E.m.c === 'BR' || E.f.c === 'BR';
  if (se.br) fl[r === 'c' ? 'w_copa' : 'quiz_copa_fora'] = G.year; else { fl[r === 'c' ? 'selCopa' : 'selFora'] = G.year; fl[br ? 'w_copa' : 'quiz_copa_fora'] = G.year; }
  const L = linhaRes(G, E);
  const eu = B.sys.astro && B.sys.astro.copa ? B.sys.astro.copa(G) : ''; // quem já jogou uma Copa assiste de outro jeito (astro.js)
  if (r === 'c') { B.stat('hap', 8); if (!S.t1) { S.t1 = 1; B.memory(`Viu ${pais('o', se.k)} ser ${/^os?$|^$/.test(PA[se.k][1]) ? 'campeão' : 'campeã'} do mundo`, '🏆'); } B.log(`${L} ${eu || cena(G, E, r)}`.trim(), 'good'); }
  else { B.stat('hap', -2); const c = eu || cena(G, E, r); B.log((/^(O álbum|Saiu o álbum|A banca)/.test(c) ? `${c} ${L}` : `${L} ${c}`).trim()); }
  if (f && f.stage === 'pro' && f.tier >= 2 && a >= 18 && !G.prison && Math.random() < 0.6) B.cor({ k: 'kp_nao', p: 1, fn: () => B.freshPick('kp_nao', T.NAO) });
}, 3.5);
T.SAIU = ['📒 Saiu o álbum da Copa, e a camisa {n} é você. Na banca, ninguém te reconheceu sem a moldura.', '📒 Você está no álbum da Copa. A sua família comprou quarenta pacotinhos e ainda não tirou você.', '📒 Uma criança te parou na rua para pedir autógrafo em você mesm{o}, em papel, com a camisa {n}.', '📒 O álbum da Copa saiu com o seu rosto na página 1. O porteiro já tem três e perguntou se você quer trocar.'];
T.NAO = ['📒 Saiu o álbum da Copa. Você procurou o seu nome na página 1, depois nas outras, e devolveu para a banca sem amassar.', '📒 O álbum da Copa saiu sem você. O menino da banca disse que deve ter sido erro da gráfica. Você deu gorjeta por um chiclete.', '📒 No álbum da Copa, no lugar em que você ia estar, tem alguém sorrindo. Você achou o sorriso exagerado.'];
// anos depois, o álbum reaparece
B.on('year', G => {
  if (!G.kp || !G.kp.a || ehCopa(G.year) || !G.me || G.me.age < 25 || G.prison || B.away()) return; const L = G.kp.a.filter(r => !r.gv && !r.ac && r.s == null && G.year - r.y >= 12 && cheias(r) >= 6);
  if (!L.length || Math.random() > 0.05) return; const r = um(L); B.cor({ k: 'kp_caixa', p: 2, fn: () => { r.ac = 1; return tx(r.m[r.fi] === '.' && Math.random() < 0.5 ? T.ACHAF : B.freshPick('kp_acha', T.ACHA), { y: r.y }); } });
}, 62);
// a herança: até dois álbuns passam para quem continua a família
B.on('newLife', (G, legado, old) => {
  try {
    if (!legado || !G || !old || !old.kp || !Array.isArray(old.kp.a)) return; const S = old.kp, k = sel(old).k, eu = `${B.name(old.me)}|${old.birthYear}`, nota = r => (r.gv === G.me.first ? 100 : 0) + (r.f === 1 ? 40 : 0) + (r.v ? 30 : 0) + (r.g ? 20 : 0) + (r.f === 2 ? 10 : 0) + cheias(r) / 24;
    const L = S.a.filter(r => cheias(r) >= 8 && (!r.gv || r.gv === G.me.first)).sort((x, y) => nota(y) - nota(x)).slice(0, 2); if (!L.length) return;
    G.kp = { a: L.map(r => { const n = { y: r.y, n: r.n, m: r.m, a: r.a, c: r.c, fi: r.fi, s: r.s != null ? r.s : S.s, k: r.k || k, de: r.de || old.me.first }; for (const q of ['v', 'l', 'i', 'ik', 'g', 'f']) if (r[q] != null) n[q] = r[q]; if (n.v || n.i != null || (n.l || []).includes('eu')) n.eu = r.eu || eu; return n; }) };
  } catch (e) { console.error('kp herança', e); }
}, 66);

// ======================================================================
// OS POPUPS: no máximo um por Copa e quatro na vida, contando os que já existiam
// ======================================================================
const EV = id => (B.EVENTS || []).find(e => e && e.id === id), ano = G => ehCopa(G.year);
const pode = G => { const S = G.kp; return KP.semTeto || !S || (S.pp !== G.year && (S.np || 0) < 4); };
const abre = () => { const u = UI(); try { if (u && u.open) u.open(KP.view); } catch (e) { console.error('kp abrir', e); } return null; };
const bom = (t, h) => { B.stat('hap', h || 5); return { t, c: 'good' }; }, assim = (t, h) => { if (h) B.stat('hap', h); return t; };
const vizinho = G => { const n = nomeDe(rng('viz' + st(G).s + G.year), Math.random() < 0.5 ? 'f' : 'm', G.country); return n.split(' ')[0]; };
const casaCheia = G => gente((G.country || 'BR') !== 'BR' ? ['conjuge', 'filho'] : ['mae', 'pai', 'irmao', 'tio', 'avo', 'conjuge', 'cunhado', 'filho', 'primo'], 12);
B.ev({
  id: 'kp_banheiro', min: 10, max: 95, p: 0.03, icon: '🚿', title: 'Gol, e você no banheiro', dx: 'O gol que saiu quando você saiu', cond: G => ano(G) && sel(G).br && !chamado(G) && !G.prison && !B.away() && !luto(G) && casaCheia(G).length >= 2,
  setup: G => { const l = mistura(casaCheia(G), Math.random); return { a: l[0], b: l[1] }; },
  text: (G, c) => `Jogo do Brasil, zero a zero. Você foi ao banheiro e o Brasil fez gol. Quando abriu a porta, a sala estava olhando para você, com a mesma ideia. Foi ${nomeP(c.a)} quem falou: “Volta”.`,
  choices: [
    { t: 'Voltar para o banheiro', fx: (G, c) => { B.bond(c.a, 5); return bom(`Você acompanhou o resto pelo som, sentad${B.o()} na borda do boxe, com um prato de pastel no colo. O Brasil ganhou de três. No jogo seguinte, já tinha uma almofada lá dentro.`, 6); } },
    { t: 'Sentar no sofá', fx: (G, c) => { B.bond(c.a, -3); return assim(`Você sentou e, em quatro minutos, o jogo empatou. Ninguém disse nada. ${B.cap(nomeP(c.b))} apontou o corredor com o queixo.`, -1); } },
    { t: 'Propor um rodízio', fx: (G, c) => { B.bond(c.b, 6); return bom(`Dez minutos cada um. O gol da vitória saiu na vez ${deP(c.b)}, que não viu e nunca mais deixou ninguém esquecer.`, 5); } }
  ]
});
B.ev({
  id: 'kp_atraso', min: 16, max: 95, p: 0.03, icon: '📺', title: 'Oito segundos', dx: 'A TV do vizinho na frente da sua', cond: G => ano(G) && !chamado(G) && !G.prison && !B.away() && !luto(G),
  setup: G => { const S = st(G), i = T.CENA.findIndex(c => /oito segundos na frente/.test(c[3])); if (S.u.includes(i)) return null; S.u.push(i); return { n: vizinho(G) }; },
  text: (G, c) => `A televisão do vizinho está oito segundos na frente da sua. Nesta Copa, você soube de todos os gols pela parede. Hoje tem jogo, e ${c.n} já pigarreou.`,
  choices: [
    { t: 'Ir ver o jogo na casa dele', fx: (G, c) => bom(`Você levou amendoim. A TV de ${c.n} também estava atrasada. Quem grita primeiro é o andar de cima.`, 5) },
    { t: 'Gritar “gol” antes', sub: 'com a bola no meio do campo', fx: (G, c) => { B.stat('karma', -1); return bom(`Aos doze minutos, com a bola na lateral, você gritou. A parede ficou muda. Depois, ouviu ${c.n} ligar para a operadora. Foi o seu melhor momento na Copa.`, 6); } },
    { t: 'Ver de fone', fx: () => assim('De fone, você não ouviu o vizinho. Também não ouviu a campainha, a chaleira nem a chuva entrando pela janela. Mas o gol foi surpresa.', 3) }
  ]
});
B.ev({
  id: 'kp_casamento', min: 20, max: 90, p: 0.02, icon: '💒', title: 'O casamento e a final', dx: 'Um casamento no dia da final', cond: G => ano(G) && !chamado(G) && !G.prison && !B.away() && !luto(G) && gente(['amigo', 'melhoramigo', 'primo', 'colega'], 20).length > 0,
  setup: G => { const l = gente(['amigo', 'melhoramigo', 'primo', 'colega'], 20); return { p: um(l) }; },
  text: (G, c) => `${B.cap(nomeP(c.p))} marcou o casamento para o dia da final da Copa, às quatro da tarde. Jura que não percebeu. Você leva as alianças.`,
  choices: [
    { t: 'Ir com um fone só', fx: (G, c) => { B.bond(c.p, 2); return bom('No “aceito”, metade da igreja ficou de pé. O padre esperou, perguntou se tinha valido, e continuou.', 5); } },
    { t: 'Ir e deixar o celular em casa', fx: (G, c) => { B.bond(c.p, 10); return bom(`Você soube do resultado pela cara do garçom. ${B.first(c.p)} reparou que você era a única pessoa olhando para o altar, e não esqueceu.`, 4); } },
    { t: 'Oferecer uma TV para a festa', fx: (G, c) => { B.bond(c.p, 5); return bom('A TV ficou atrás do bolo. Em todas as fotos da mesa, os noivos olham um pouco para a esquerda.', 6); } }
  ]
});
B.ev({
  id: 'kp_velorio', min: 16, max: 100, p: 0.02, icon: '📻', title: 'A final no velório', dx: 'A final da Copa num velório', cond: G => ano(G) && !chamado(G) && !G.prison && !B.away() && !luto(G),
  setup: G => { const g = Math.random() < 0.5 ? 'm' : 'f'; const gente = new Set([G.me.first].concat(G.npcs.map(p => p.first))), r = rng('vel' + st(G).s); let nm = ''; for (let i = 0; i < 20 && (!nm || gente.has(nm)); i++) nm = nomeDe(r, g, G.country).split(' ')[0]; return { g, n: (g === 'f' ? 'Dona ' : 'Seu ') + nm }; },
  text: (G, c) => tx('{n}, da sua rua, morreu na véspera da final. Tinha 91 anos e a tabela da Copa preenchida. Na capela, às quatro da tarde, alguém ligou um radinho debaixo da cadeira, bem baixo.', c),
  choices: [
    { t: 'Deixar o radinho', fx: () => assim('Na hora do gol, quarenta pessoas fecharam a mão ao mesmo tempo, em silêncio. A família disse depois que foi a homenagem mais bonita.', 3) },
    { t: 'Pedir para desligarem', fx: () => assim('Desligaram. Dali a cinco minutos, a filha mais velha veio até você e perguntou, no seu ouvido, quanto estava.', 1) },
    { t: 'Completar a tabela', sub: 'está no bolso do paletó', fx: (G, c) => { B.stat('karma', 3); return assim(tx('Você escreveu o placar da final no quadrinho que faltava e pôs a tabela de volta no bolso {dele|dela}. {n} tinha errado por um gol. Você arredondou.', c), 4); } }
  ]
});
B.ev({
  id: 'kp_falta', min: 16, max: 90, p: 0.05, icon: '🥫', title: 'Quem faltava', dx: 'A figurinha que faltava, em pessoa', cond: G => ano(G) && !G.prison && !B.away() && !!G.kp && !!G.kp.a && G.kp.a.some(r => r.s == null && r.m[r.fi] === '.' && cheias(r) >= 10),
  setup: G => { const S = st(G), r = S.a.filter(x => x.s == null && x.m[x.fi] === '.' && cheias(x) >= 10).pop(); if (!r || Math.floor((G.year - G.birthYear - 5) / 4) > 7) return null; const F = falta(S.s, sel(G).k); return { y: r.y, F: F.n, g: F.g }; },
  text: (G, c) => tx(`Fila do mercado. Na sua frente, com seis latas de ervilha na mão, está ${c.F}. Em pessoa. O seu álbum de ${c.y} tem um quadrado vazio com esse nome.`, c),
  choices: [
    { t: 'Contar que falta a figurinha', fx: (G, c) => bom(tx('“Também falta para mim”, disse {F}. “Comprei quarenta pacotinhos. Vieram três goleiros.”', c), 5) },
    { t: 'Correr em casa e buscar o álbum', fx: (G, c) => { const r = doAno(G, c.y); if (r) r.g = 1; B.memory(`${c.F} autografou o quadrado vazio`, '✍️'); return bom(tx('Quando você voltou, a fila inteira estava esperando, e {F} também. Assinou dentro do quadrado vazio, com cuidado para não sair da linha.', c), 9); } },
    { t: 'Não incomodar', fx: (G, c) => assim(tx('Você não disse nada. {F} pagou, juntou as latas e, antes de sair, deixou uma no seu carrinho. Você ainda não abriu.', c), 3) }
  ]
});
const troca = (id, o) => { const e = EV(id); if (e) Object.assign(e, o); return e; };
// os que já existiam: mesmos ids, mesma ordem de opções
const contado = r => `O álbum está em ${cheias(r)} de 24.`;
TARDE(() => { // quem está sendo remendado pode chegar depois (as ondas do index.html)
  const e = EV('k_figurinhas'); if (e && e.choices && e.choices.length >= 3) {
    Object.assign(e, { p: 0.38, title: 'Febre das figurinhas', dx: 'O álbum da Copa no recreio', cond: G => ano(G) && !doAno(G) && !G.prison, text: G => `Ano de Copa. O recreio virou bolsa de valores. Tem gente que já fechou uma página, e ninguém viu ${falta(st(G).s, sel(G).k).n} ainda.` }); const C = e.choices;
    C[0].fx = G => { const r = abreAlbum(G, 2), ok = Math.random() < 0.3 + (G.me.int || 50) / 220; enche(G, r, ok ? 19 : 11, 12); r.r = ok ? 3 : 1; return ok ? bom(`Você trocou quinze repetidas, uma por uma, com cara de quem não precisava. ${contado(r)}`, 6) : assim(`Você trocou quinze figurinhas por uma que já tinha. O mercado é cruel. ${contado(r)}`, -2); };
    C[1].fx = async G => { const r = abreAlbum(G, 2), O = album(G, r), x = await B.m3.play('kp_bafo', { figs: O.slice(6, 11).map(o => A.fig(o, 'aria-hidden="true"')), F: O.F }), q = x.quit ? 0 : x.q; enche(G, r, [9, 14, 19][q], 14); r.r = [0, 4, 9][q]; r.bf = 1; return q === 2 ? bom(`Você virou o monte inteiro. A mão ficou vermelha até a saída. ${contado(r)}`, 6) : q ? bom(`Você virou umas, perdeu outras e ganhou plateia. ${contado(r)}`, 3) : assim(`Você perdeu metade das repetidas para uma menina do 4º ano, que é profissional. ${contado(r)}`, -2); };
    C[2].fx = G => { B.money(-P(60)); const r = abreAlbum(G, 0); enche(G, r, 23, 9); r.r = 27; r.av = 1; return bom(`Trinta pacotinhos, uma tarde e nenhum sinal de ${falta(st(G).s, sel(G).k).n}. Sobraram vinte e sete do goleiro reserva. ${contado(r)}`, 4); };
    if (!C.some(c => c.kp)) C.push({ kp: 1, t: 'Abrir o álbum', sub: 'com seis pacotinhos', fx: G => { abreAlbum(G, 6); return abre(); } });
  }
  const z = EV('rz_figurinha_copa'); if (z && z.choices && z.choices.length >= 4) {
    const c0 = z.cond; Object.assign(z, { p: 0.045, dx: 'O álbum da Copa', cond: G => ano(G) && !doAno(G) && !chamado(G) && (!c0 || c0(G)), setup: G => { if (doAno(G)) return null; const r = abreAlbum(G, 0); enche(G, r, 23, 6); r.r = 11; r.av = 1; return { F: falta(st(G).s, sel(G).k).n }; }, volta: (G, c) => { if (c.F) return; const r = doAno(G) || abreAlbum(G, 0); enche(G, r, 23, 6); r.r = 11; r.av = 1; c.F = falta(st(G).s, sel(G).k).n; }, text: (G, c) => `Ano de Copa. Você jurou que não ia fazer o álbum de figurinhas. Está em 23 de 24, e a que falta é ${c.F}, como sempre.` }); const C = z.choices;
    const veio = (G, r) => { poeLetra(r, r.fi, 'l'); r.f = 1; B.setFlag('rz_album_completo'); B.memory(`Completou o álbum da Copa de ${r.y}`, '📒'); };
    C[0].fx = (G, c) => { const r = doAno(G) || abreAlbum(G, 0), v = P(B.rand(200, 600)); if (!B.pay(v)) return assim(`O dinheiro acabou antes do álbum. Faltou ${c.F}.`, -2); if (Math.random() < 0.45) { veio(G, r); return bom(`Mais ${R$(v)} em pacotinhos, e ${c.F} saiu no último. Você mostrou o álbum completo para a família inteira, que fingiu se importar.`, 9); } r.r += 60; return assim(`Mais ${R$(v)} em pacotinhos. Vieram sessenta repetidas e um arrependimento. ${c.F}, nada.`, -1); };
    C[1].fx = (G, c) => { const r = doAno(G) || abreAlbum(G, 0); if (Math.random() < 0.2) { r.r = Math.max(0, r.r - 9); veio(G, r); return bom(`Um menino de nove anos tinha ${c.F}. Pediu nove repetidas, o seu relógio por um minuto e respeito. O álbum fechou.`, 9); } return assim(um([`Uma menina de oito anos te convenceu a trocar três boas por quatro do goleiro reserva. Você saiu feliz. Ela saiu rica.`, `As crianças da banca riram quando você disse que procurava ${c.F}. Riram baixo, com pena.`]), 3); };
    C[2].fx = (G, c) => { const v = P(150), r = doAno(G) || abreAlbum(G, 0); if (!B.pay(v)) return 'Você não tinha o dinheiro. O cara misterioso foi embora, misterioso.'; if (Math.random() < 0.4) { veio(G, r); return bom(`Era legítima. O cara sumiu numa moto, como em filme, e ${c.F} ficou. Álbum completo.`, 8); } return assim(`Era o goleiro reserva com um bigode de caneta. O cara sumiu numa moto, como em filme. Foram ${R$(v)}.`, -3); };
    C[3].fx = (G, c) => assim(`O álbum foi para a gaveta com um quadrado vazio. ${c.F} deve estar em outra gaveta, de outra pessoa.`, -1);
    if (!C.some(c => c.kp)) C.push({ kp: 1, t: 'Abrir o álbum', sub: 'tem mais de um jeito de fechar', fx: () => abre() });
  }
  // o que estas cenas automáticas contavam virou a linha do ano, com o resultado certo
  for (const id of ['k_copa', 'hol_copa_expediente', 'hol_copa_idoso', 'hol_copa_prisao', 'rz_a_jogo_firma']) troca(id, { cond: () => false });
  for (const [id, p] of [['hol_copa_bolao', 0.07], ['hol_copa_rua', 0.05]]) troca(id, { p });
  // o ano de Copa tem um resultado só: a manchete não sorteia outro
  for (const n of B.NEWS || []) if (n && n.fx && /\bCopa\b(?! do Bob)|campeão do mundo de novo|cai nos pênaltis e a nação/.test(n.t || '')) { const c0 = n.cond; n.cond = G => G.me.age < 5 && (!c0 || c0(G)); } // com bebê fica como era: o berço não conhece este arquivo
  for (const id of ['hol_copa_bolao', 'hol_copa_rua', 'hol_copa_longe', 'rz_figurinha_copa', 'k_figurinhas', 'kp_banheiro', 'kp_atraso', 'kp_casamento', 'kp_velorio', 'kp_falta']) {
    const e = EV(id); if (!e) continue; const c0 = e.cond, s0 = e.setup; e.cond = G => pode(G) && (!c0 || c0(G));
    e.setup = G => { if (!pode(G)) return null; const c = s0 ? s0(G) : {}; if (!c) return null; const S = st(G); S.pp = G.year; S.np = (S.np || 0) + 1; return c; };
  }
});

// ======================================================================
// ONDE FICA
// ======================================================================
B.addMenu('fun', { id: 'kp_album', order: 4, min: 6, cond: G => !G.prison && !B.away() && (ehCopa(G.year) || !!(G.kp && G.kp.a && G.kp.a.length)), item: G => { const c = ehCopa(G.year), r = c && doAno(G), n = c ? 0 : G.kp.a.length; return { icon: '📒', t: c ? 'Álbum da Copa' : 'Caixa de álbuns', s: c ? (r ? (r.f ? 'Completo' : `${cheias(r)} de 24`) : 'Figurinhas, bafo e uma que não sai') : n === 1 ? 'Um álbum da Copa guardado' : `${n} álbuns da Copa guardados`, go: 1, busca: 'figurinha figurinhas album copa bafo pacotinho selecao futebol', fn: () => UI().push(KP.view) }; } });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({
  id: 'kp', de: ['fun', 'kp_album'], tela: /^(Álbum da Copa|Caixa de álbuns)$/, ja: G => !!(G.kp && G.kp.a && G.kp.a.length), ok: G => (!ehCopa(G.year) || G.me.age < 7 || G.prison || B.away() ? 0 : G.me.age < 13 ? 3 : 2),
  t: [
    G => { const p = gente(['primo', 'irmao', 'amigo', 'melhoramigo'], 6, 60)[0]; return p ? `📒 ${B.cap(nomeP(p))} abriu um pacotinho na sua frente, tirou três figurinhas e perguntou, sem levantar o olho, se você ainda sabe bater bafo.` : ''; },
    G => { const p = gente(['filho', 'neto', 'enteado'], 5, 14)[0]; return p && G.me.age >= 20 ? `📒 ${B.cap(nomeP(p))} deixou uma figurinha em cima do seu travesseiro, com um bilhete: “tenho repetida”.` : ''; },
    G => `📒 O álbum da Copa chegou à banca. A primeira página já tem o nome de ${falta(st(G).s, sel(G).k).n}, e um quadrado vazio embaixo.`
  ]
});
TARDE(() => { const AC = B.sys.ach; if (AC && Array.isArray(AC.ALL)) for (const d of [
  { id: 'kp_lugar', icon: '✂️', n: 'Convocação por conta própria', d: 'Cole você no lugar da figurinha que falta', chk: G => !!(G.kp && G.kp.a && G.kp.a.some(r => r.f === 2 && r.s == null)) },
  { id: 'kp_voce', icon: '🪞', n: 'Repetida de si', d: 'Cole no álbum da Copa a sua própria figurinha oficial', chk: G => !!(G.kp && G.kp.a && G.kp.a.some(r => r.v && r.s == null && cheias(r) >= 12)) }
]) if (!AC.ALL.some(x => x.id === d.id)) AC.ALL.push(Object.assign({ death: false }, d)); });

if (B.css) B.css(`
.kp{--kpi:#1e1b2e}.kp button{font-family:var(--f-t)}
.kp-nv0{display:flex;align-items:center;gap:8px;margin:0 0 8px}
.kp-ar{width:48px;height:44px;border-radius:14px;border:2.5px solid var(--ink);background:var(--card);color:var(--tx);font:700 26px/1 var(--f-t);touch-action:manipulation;flex:none}.kp-ar:disabled{opacity:.3}
.kp-ct{flex:1;text-align:center;min-width:0;line-height:1.2}.kp-ct b{display:block;font:700 20px/1.15 var(--f-t);color:var(--tx)}.kp-ct span{font:600 14px var(--f-b);color:var(--tx2)}
.kp-pw{touch-action:pan-y;user-select:none;-webkit-user-select:none}.kp-pg{display:block;width:100%;max-width:440px;margin:0 auto;height:auto}
.kp-s{cursor:pointer;outline:none}.kp-s:focus-visible rect:first-child{stroke:#1e1b2e;stroke-width:5}
.kp-on{animation:kp-on 1s ease-in-out infinite alternate}@keyframes kp-on{to{fill-opacity:.2}}
.kp-nv{animation:kp-nv .26s ease-out}@keyframes kp-nv{from{opacity:.2}}
.kp-bj{display:flex;align-items:center;gap:14px;margin:12px 0 4px;min-height:128px}
.kp-mao{flex:none;width:98px;padding:0;border:0;background:none;touch-action:none;cursor:grab;filter:drop-shadow(0 4px 0 rgba(0,0,0,.25))}.kp-mao svg,.kp-voa svg{display:block;width:100%;height:auto}
.kp-voa{position:fixed;z-index:999;padding:0;border:0;background:none;pointer-events:none;filter:drop-shadow(0 12px 10px rgba(0,0,0,.35))}
.kp-pk{flex:none;width:92px;padding:0;border:0;background:none;touch-action:none}.kp-pk svg{display:block;width:100%;height:auto;overflow:visible}.kp-pk .tp{transition:transform .34s ease-in,opacity .34s}.kp-pk.ab .tp{transform:translate(70px,-22px) rotate(24deg);opacity:0}
.kp-dz{flex:1;min-width:0}.kp-dz p{margin:0 0 10px;font:600 16px/1.35 var(--f-b);color:var(--tx)}.kp-dz.só{text-align:center}.kp-dz.só p{margin:6px 0}.kp-bj.vz{min-height:0;margin:14px 0 10px}
.kp-bt{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.kp-bt .btn{flex:0 1 auto;min-height:46px;padding:8px 16px;width:auto}.kp-bt small{font:600 14px var(--f-b);color:var(--tx2)}
.kp-cp{max-width:210px;margin:4px auto 10px}.kp-capa{display:block;width:100%;height:auto}
.kp-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:14px 12px;margin:4px 0 10px}.kp-cb{padding:0;border:0;background:none;color:var(--tx);text-align:center}.kp-cb b{display:block;font:700 17px var(--f-t);margin-top:4px}.kp-cb small{font:600 14px var(--f-b);color:var(--tx2)}.kp-cb.dado svg{opacity:.4}
.kp-tr{display:flex;justify-content:center;gap:4px;margin:4px 0 10px}.kp-tr span{flex:0 1 128px}.kp-tr svg,.kp-um svg{display:block;width:100%;height:auto}.kp-um{max-width:232px;margin:0 auto 10px}.kp-l{font:600 17px/1.4 var(--f-b);margin:0;text-align:center}
.kp-ls{list-style:none;margin:0;padding:0}.kp-ls li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) 62px;gap:8px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--line)}.kp-ls b{font:700 19px var(--f-t);color:var(--tx)}.kp-ls small{display:block;font:600 14px/1.25 var(--f-b);color:var(--tx2)}.kp-ls p{margin:0;font:600 14px/1.5 var(--f-b);color:var(--tx)}.kp-ls p i{font-style:normal}.kp-ls p.d{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 7px;line-height:1.35}.kp-ls u{text-decoration:none;color:var(--tx2)}.kp-ls .ouro{font-weight:900}.kp-ls em{font:700 14px/1.2 var(--f-t);font-style:normal;color:var(--tx2);text-align:right}.kp-ls .v{background:rgba(255,200,61,.18);border-radius:12px}.kp-ls .v em{font-size:24px}
.kp-bf{position:relative;height:300px;border-radius:18px;border:3px solid var(--ink);background:repeating-linear-gradient(92deg,#c99a62 0 26px,#c29058 26px 52px);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.kp-mt{position:absolute;left:50%;top:50%;perspective:700px}.kp-cd{position:absolute;width:70px;height:98px;left:-35px;top:-49px;transform:translateY(calc(var(--i)*-1.6px)) rotate(var(--r));transition:transform .34s ease-out;transform-style:preserve-3d}.calmo .kp-cd{transition:none}
.kp-cd span{position:absolute;inset:0;border-radius:7px;border:2px solid #1e1b2e;background:radial-gradient(circle at 50% 50%,var(--b2) 0 17px,transparent 18px),var(--bk)}.kp-cd em{position:absolute;inset:0;display:none}.kp-cd em svg{width:100%;height:100%;display:block}
.kp-cd.v{transform:translate(var(--x),var(--y)) rotate(var(--z))}.kp-cd.v span{display:none}.kp-cd.v em{display:block}
.kp-al,.kp-an{position:absolute;left:50%;top:50%;width:124px;height:124px;border-radius:50%;pointer-events:none}.kp-al{transform:translate(-50%,-50%);border:3px dashed rgba(255,255,255,.85)}.kp-an{border:6px solid #fff;box-shadow:0 0 0 2.5px #1e1b2e;transform:translate(-50%,-50%) scale(2.5)}.kp-an.p2{border-color:#ffd23d}.kp-an.p1{border-color:#8fe3c6}.kp-an.p0{opacity:.35}
.kp-pm{position:absolute;left:50%;top:50%;font-size:84px;line-height:1;margin:-46px 0 0 -46px;opacity:0;pointer-events:none}.kp-pm.go{animation:kp-pm .4s ease-out}@keyframes kp-pm{0%{opacity:.95;transform:scale(1.5)}35%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(1)}}
.kp-pp{position:absolute;left:0;right:0;top:14px;text-align:center;font:700 25px var(--f-t);color:#fff;-webkit-text-stroke:5px #1e1b2e;paint-order:stroke fill;pointer-events:none}.kp-di{margin:10px 0 0}.kp-hd{padding-right:40px}
@media(max-height:680px){.kp-pg{max-width:318px}.kp-bj{min-height:112px;margin-top:8px}.kp-mao{width:84px}.kp-pk{width:78px}}@media(max-height:480px){.kp-bf{height:calc(100vh - 150px);min-height:150px}}
@media(prefers-reduced-motion:reduce){.kp-on,.kp-nv,.kp-pm.go{animation-duration:.01s}.kp-cd,.kp-pk .tp{transition:none}}
`);
KP._qa = { ed, album, craque, rng, hash, cena, linhaRes, abreAlbum, enche, rasga, cheias, falta, vagas, trocas, st, sel, doAno, soFalta, fechou, pagina, intruso, tx, velho };
})();
