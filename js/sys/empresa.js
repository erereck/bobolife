/* BoboLife — o negócio da família: fachada desenhada, decisões do ano, equipe, freguês de sempre, parede de fotos,
   receita secreta e a passagem para o herdeiro. Prefixo em_, estado G.em.
   CARREGAR DEPOIS de special.js, mei.js, empresa_arte.js, empresa_txt.js e empresa_casos.js.

   Troca as telas SP.viewBiz e SP.viewOne. A conta do lucro continua em special.js (gancho de ano 72): aqui, antes dela (71),
   as escolhas viram um empurrãozinho em b.mkt; depois dela (73), a loja vive o ano (fama, gente, freguês, uma linha no máximo).
   Quem nunca abre a tela tem exatamente a economia de antes.

   G.em = { v, b: { uid do negócio: E }, h: [negócios que ficaram para trás], us: [decisões já vistas], sv: { filho: [vontade, conversas, ano] },
            tu: negócio guardado até os 18, pk: uid à espera da cena das chaves }
   E = { y fundação, g geração, pa país, fu: [donos {n,g,av,y0,y1}], p ponto, sp carro-chefe, c cor, l letreiro, rf última pintura, fa fama,
         eq: [equipe {u,n,g,a,av,t jeito,f função,y,m moral,i? parente,nm? par,st?}], nu, fr freguês, sg segredo, ft fotos, ex enfeites, vz loja do lado,
         dy/d decisões do ano, fs/nd saldo de fama, cm caminho, un portas, so sócio, pc parte da família, su herdeiro combinado, ch chaves entregues, bl bilhete } */
'use strict';
(function () {
const B = window.B, X = B.emTxt, FA = B.fachada, CASOS = B.emCasos;
if (!B.sys.special || !X || !FA || !CASOS) return;
const SP = B.sys.special, UI = () => B.ui, esc = s => B.esc(String(s ?? '')), P$ = x => B.price(x);
const EM = B.sys.empresa = {};
const MAXEQ = 5, MAXFT = 14;
const rnd = s => FA.semente(s);
const um = (r, a) => a[Math.floor(r() * a.length) % a.length];
const cap = s => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };

// ======================================================================
// AVATAR COMPACTO
// ======================================================================
const enc = av => (B.sys.album && B.sys.album.avCode ? B.sys.album.avCode(av) : '');
const dec = s => {
  s = String(s || ''); if (s.length < 7) return undefined;
  const n = i => parseInt(s[i], 36) || 0, av = { skin: n(0), hair: n(1), style: n(2), eye: n(3), glasses: s[4] === '1', beard: s[5] === '1', freckles: s[6] === '1' };
  if (s.length > 9) { av.tx = n(7); av.cs = n(8) * 36 + n(9); if (s.length > 10) av.ct = s.slice(10); }
  return av;
};
const pessoaDe = (x, id, age) => ({ id: id || 'em' + x.n, first: x.n, g: x.g, age: age ?? x.a ?? 40, av: dec(x.av), hap: x.m ?? 70, traits: [] });

// ======================================================================
// ESTADO
// ======================================================================
const st = G => {
  let s = G.em; if (!s || typeof s !== 'object') s = G.em = { v: 1 };
  if (!s.b || typeof s.b !== 'object') s.b = {};
  if (!Array.isArray(s.h)) s.h = [];
  if (!Array.isArray(s.us)) s.us = [];
  return s;
};
const ramo = b => X.RAMO[b.k] || X.RAMO.lanch;
const tipoDe = b => SP.typeOf(b);
const eu = G => ({ n: G.me.first, g: G.me.g, av: enc(G.me.av), y0: G.year });
const nasce = (G, b, o = {}) => {
  const R = ramo(b), r = rnd(b.uid + b.name), y = o.y ?? (G.year - (b.yrs || 0));
  const dono = o.dono ? { n: o.dono.first, g: o.dono.g, av: enc(o.dono.av), y0: y } : Object.assign(eu(G), { y0: y });
  const e = { y, g: 1, pa: G.country, fu: [dono], p: o.p || um(r, R.pt), sp: o.sp ?? Math.floor(r() * R.sp.length), c: o.c ?? Math.floor(r() * FA.CORES.length), l: o.l ?? Math.floor(r() * FA.LETRAS.length), rf: y, fa: 45, eq: [], nu: 1, ft: [['ab', y]], ex: '', fs: 0, nd: 0 };
  if (!o.vazia) { const q = 1 + Math.min(3, EM.nv(b, e)); while (e.eq.length < q) contrata(G, b, e, null, true); for (const s of e.eq) s.y = Math.max(y, G.year - Math.floor(r() * 8)); }
  return e;
};
EM.e = (G, b) => { const s = st(G); return s.b[b.uid] || (s.b[b.uid] = nasce(G, b)); };
const acha = (G, uid) => (G.biz || []).find(b => b.uid === uid);

// tamanho 0..3 pelo quanto o negócio cresceu dentro do teto do ramo
EM.nv = (b, e) => {
  const t = tipoDe(b), v = (b.value || 0) / ((e && e.pc) || 1) / Math.max(1, P$(t.cost)), f = Math.log(Math.max(1, v)) / Math.log(Math.max(2, SP.capMult(t, b)));
  let n = f < 0.2 ? 0 : f < 0.5 ? 1 : f < 0.8 ? 2 : 3;
  if (['fabrica', 'mercado', 'banco'].includes(b.k)) n = Math.min(3, n + 1);
  return e && e.cm === 'peq' ? Math.min(1, n) : n;
};
// um ano comum de lucro: a régua do caixa das decisões
const tipico = b => { const t = tipoDe(b); return Math.max(1, Math.min(b.value || 0, P$(t.cost) * SP.baseMult(t)) * 0.45 * Math.max(0.04, (t.m[0] + t.m[1]) / 2)); };
const redondo = v => { const a = Math.abs(v); if (a < 10) return Math.round(v); const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(a)) - 1)); return Math.round(v / p) * p; };

// ======================================================================
// MOLDES DE TEXTO
// ======================================================================
const FEM = { 'freguês': 'freguesa', aluno: 'aluna', 'usuário': 'usuária' };
const CID = ['Bobópolis', 'Pindaíba do Sul', 'Santa Preguiça', 'Vila Soneca', 'Nova Fofoca', 'Pastelândia', 'Barra do Cochilo', 'São Nunca'];
const nomes = {};
const gente2 = (G, sem) => { if (!nomes[sem]) { const r = rnd(sem), c = B.COUNTRIES[G.country] ? G.country : 'BR', f = B.pick; try { B.pick = a => um(r, a); nomes[sem] = [B.firstName('f', c), B.firstName('m', c)]; } finally { B.pick = f; } } return nomes[sem]; };
// startup e banco não têm balcão, estoque nem letreiro
const TEC = [[/\b([nd])o balcão\b/g, '$1a mesa'], [/\bao balcão\b/g, 'à mesa'], [/\bo balcão\b/g, 'a mesa'], [/\b([nd])o estoque\b/g, '$1a sala de reunião'], [/\b([Oo]) estoque\b/g, (m, x) => (x === 'O' ? 'A' : 'a') + ' sala de reunião'], [/\bletreiro\b/g, 'logotipo'], [/\b(Abrir) a loja\b/g, '$1 as portas'], [/\bloja\b/g, 'empresa'], [/entre as prateleiras/g, 'entre as mesas']];
const T = (s, k) => {
  if (s == null) return ''; s = String(s);
  const G = k.G, b = k.b, e = k.e, R = ramo(b), sp = R.sp[e.sp] || R.sp[0], v = k.v || {}, F = R.g === 'f', pf = sp[3] === 'f', a = F ? 'a' : 'o', l = R.l1 && EM.nv(b, e) > 0 ? R.l1 : R.l;
  const s1 = k.s1 || e.eq[0] || { n: 'a equipe', g: 'f' }, s2 = k.s2 || e.eq[1] || s1, fr = e.fr || { n: 'o freguês de sempre', g: 'm' }, vz = e.vz || { n: '', g: 'm', nm: '' };
  const par = gente2(G, k.sem || b.uid + G.year), ant = e.fu.length > 1 ? e.fu[e.fu.length - 2] : e.fu[0];
  const D = {
    n: b.name, l, L: a + ' ' + l, dL: 'd' + a + ' ' + l, nL: 'n' + a + ' ' + l, pL: 'pel' + a + ' ' + l,
    s: sp[1], p: sp[2], P: (pf ? 'as ' : 'os ') + sp[2], dP: (pf ? 'das ' : 'dos ') + sp[2], um: (pf ? 'uma ' : 'um ') + sp[1], oP: pf ? 'a' : 'o', maq: R.maq,
    c: R.c[0], cs: R.c[1], 1: s1.n, 2: s2.n, d1: 'd' + (s1.g === 'f' ? 'a ' : 'o ') + s1.n, F: fr.n, F0: e.fr && e.fr.v ? fr.n : 'Um dos convidados', v: vz.n, V: vz.nm, A: par[0], B: par[1],
    S: e.so ? e.so.n : par[1], A0: e.y, id: G.year - e.y, ant: ant.n, delu: ant.g === 'f' ? 'dela' : 'dele', delm: ant.g === 'f' ? 'da sua mãe' : 'do seu pai', eu: G.me.first, todos: e.eq.length > 1 ? (e.eq.every(x => x.g === 'f') && G.me.g === 'f' ? 'todas' : 'todos') : (s1.g === 'f' && G.me.g === 'f' ? 'as duas' : 'os dois'),
    Tit: titulo(b, e)
  };
  s = s.replace(/([Uu]ma) \{c\}/g, (m, u) => u + ' ' + (FEM[D.c] || D.c));
  s = s.replace(/\{(\$?[A-Za-z0-9]+)\}/g, (m, t, i, all) => {
    let r = v[t] != null ? v[t] : t[0] === '$' ? B.fmt(P$(+t.slice(1))) : D[t]; if (r == null) return m;
    r = String(r); return /(^|[.!?…]["”]?\s+["“]?|^["“]|:\s+["“])$/.test(all.slice(0, i)) && !/^[$]/.test(t) ? cap(r) : r;
  });
  if (R.gr !== 'com') s = s.replace(/\baventais\b/g, 'uniformes').replace(/\bavental\b/g, 'uniforme').replace(/no pano de prato/g, 'na manga').replace(/pano de prato/g, 'paninho').replace(/\bfregueses\b/g, R.c[1]).replace(/([Uu]ma) freguesa\b/g, (m, u) => u + ' ' + (FEM[R.c[0]] || R.c[0])).replace(/\bfreguês\b/g, R.c[0]);
  if (R.gr === 'tec') for (const [x, y] of TEC) s = s.replace(x, y);
  const gen = { 1: s1.g, 2: s2.g, 12: s1.g === 'f' && s2.g === 'f' ? 'f' : 'm', P: s1.g === 'f' && G.me.g === 'f' ? 'f' : 'm', F: fr.g, v: vz.g };
  return s.replace(/\[([^[\]|]*)\|([^[\]|]*)\](12|1|2|P(?![a-zà-ú])|F(?![a-zà-ú])|v(?![a-zà-ú]))?/g, (m, x, y, q) => ((q ? gen[q] : G.me.g) === 'f' ? y : x)).replace(/([?!…])\.(?!\.)/g, '$1');
};
EM.T = T;
const titulo = (b, e) => { const R = ramo(b), sp = R.sp[e.sp] || R.sp[0]; return ['com', 'rou'].includes(R.gr) && b.k !== 'pousada' ? `${sp[3] === 'f' ? 'A' : 'O'} melhor ${sp[1]} do bairro, e chega` : `${R.g === 'f' ? 'A' : 'O'} ${R.l} do bairro, e chega`; };
const pk = (ch, arr) => (Array.isArray(arr) ? B.freshPick('em_' + ch, arr) : arr);
// linha do diário com o assunto em destaque na frente
const linha = (t, c, h) => { const G = B.G; if (B.lgt) B.lgt(t, { k: 'em', ti: h || '' }); B.log(t, c || ''); if (!h) return; const bl = G.log[G.log.length - 1], it = bl && bl.items[bl.items.length - 1]; if (it && it.t === t && !it.h) it.h = h; };

// ======================================================================
// EQUIPE
// ======================================================================
const jeitos = Object.keys(X.JEITO);
const novaPessoa = (G, b, e, o = {}) => {
  const g = o.g || B.pick(['m', 'f']), usados = new Set(e.eq.map(x => x.t)), J = jeitos.filter(j => !usados.has(j) && !(X.JEITO[j].v && !B.chance(0.5))), t = o.t || B.pick(J.length ? J : jeitos);
  const a = o.a || (X.JEITO[t].v ? B.rand(62, 67) : t === 'estud' ? B.rand(19, 32) : B.rand(19, 54));
  let n = o.n; for (let i = 0; !n || (i < 8 && !o.n && e.eq.some(x => x.n === n)); i++) n = B.freshName(g, G.country);
  const p = B.avGen ? { id: 'x', g, age: a, av: B.avGen({ g, age: a }) } : null;
  return { n, g, a, av: enc(p && p.av), t, f: Math.floor(Math.random() * ramo(b).fn.length), y: G.year, m: B.rand(58, 78) };
};
const contrata = (G, b, e, s) => { // s: pessoa pronta (cartão) ou nada (o anúncio trouxe alguém)
  if (e.eq.length >= MAXEQ) return null; s = s || novaPessoa(G, b, e);
  const x = Object.assign({}, s, { u: e.nu = (e.nu || 0) + 1, y: G.year }); delete x.pq;
  const usadas = new Set(e.eq.map(z => z.f)); if (usadas.has(x.f)) { const l = ramo(b).fn.map((_, i) => i).filter(i => !usadas.has(i)); if (l.length) x.f = B.pick(l); }
  if (X.JEITO[x.t] && X.JEITO[x.t].x && !e.ex.includes(X.JEITO[x.t].x)) e.ex += X.JEITO[x.t].x;
  e.eq.push(x); return x;
};
const sai = (G, b, e, s) => { e.eq = e.eq.filter(x => x !== s); for (const x of e.eq) if (x.nm === s.u) { delete x.nm; delete x.st; } if (!e.eq.length) contrata(G, b, e); };
const func = (b, s) => { const f = ramo(b).fn[s.f] || ramo(b).fn[0]; return f[s.g === 'f' ? 1 : 0]; };
const parente = (G, s) => (s.i ? G.npcs.find(p => p.id === s.i) : null);
const humor = m => (m >= 80 ? '😄' : m >= 58 ? '🙂' : m >= 36 ? '😐' : '😠');
const TRAB = ['filho', 'irmao', 'primo', 'conjuge', 'sobrinho', 'cunhado', 'tio', 'enteado', 'neto'];
const sincroniza = (G, e) => { for (const s of e.eq) if (s.i) { const p = parente(G, s); if (p) { s.a = p.age; s.n = p.first; s.av = enc(p.av) || s.av; } } };

// ======================================================================
// FACHADA
// ======================================================================
const donoPresente = (G, e) => !G.prison && !B.away() && G.country === e.pa;
EM.dados = (G, b, e) => {
  sincroniza(G, e);
  const id = G.year - e.y, sp = ramo(b).sp[e.sp] || ramo(b).sp[0], fr = e.fr, na = donoPresente(G, e) && !e.ch;
  const gente = (na ? [G.me] : []).concat(e.eq.map(s => pessoaDe(s, 'em' + b.uid + s.u)));
  let cad = null;
  if (e.ch && donoPresente(G, e)) cad = { v: 1, p: G.me };
  else if (fr && fr.v) cad = { v: 1, p: pessoaDe(fr, 'emf' + b.uid) };
  else if (fr && fr.q === 'placa') cad = { v: 0 };
  return { k: b.k, nv: EM.nv(b, e), nome: b.name, y0: e.y, ano: G.year, tinta: G.year - (e.rf ?? e.y), fama: e.fa, cor: e.c, let: e.l, pto: e.p, seed: b.uid, gente, cad, viz: e.vz ? { n: e.vz.nm, c: e.vz.c } : null, ex: e.ex,
    faixa: id >= 25 && id % 25 === 0 ? id + ' ANOS!' : e.cm === 'peq' ? 'a melhor do bairro' : '', forma: sp[4] || undefined, copa: G.year % 4 === 2 && G.country === 'BR' };
};
EM.alt = (G, b, e) => `Fachada: ${b.name}, ${['bem pequena', 'pequena', 'grande', 'enorme'][EM.nv(b, e)]}, desde ${e.y}, ${e.fa < 25 ? 'sem movimento' : e.fa < 60 ? 'com algum movimento' : 'com fila na porta'}`;
EM.fachada = (G, b, o) => { const e = EM.e(G, b); return FA.svg(EM.dados(G, b, e), Object.assign({ alt: EM.alt(G, b, e) }, o)); };

// ======================================================================
// DECISÕES DO ANO
// ======================================================================
const caso = id => CASOS.find(d => d.id === id);
const parDe = (e, est) => { // est 0: dois solteiros que combinam · 1: namorando
  const L = e.eq.filter(s => !s.i && s.a >= 19);
  for (const a of L) for (const c of L) if (a.u < c.u && (est ? a.nm === c.u && a.st === 1 : !a.nm && !c.nm && Math.abs(a.a - c.a) <= 12)) return [a, c];
  return null;
};
const tenta = (G, b, e, d) => {
  if (d.r && !d.r.includes(b.k)) return null;
  if ((d.g === 'ini') !== (G.year - e.y < 1 && e.g === 1)) { if (d.g === 'ini' || d.g) return null; }
  if (e.eq.length < (d.n || 0)) return null;
  const eq = B.shuffle(e.eq.slice()), lado = d.j ? eq.filter(s => s.t === d.j) : d.g === 'eq' ? eq : [eq[0]];
  for (const s1 of lado) {
    const k = { G, b, e, gr: ramo(b).gr, s1, s2: eq.find(s => s !== s1), x: c => e.ex.includes(c) };
    k.par = est => { const p = parDe(e, est); if (p) { k.s1 = p[0]; k.s2 = p[1]; } return p; };
    let ok = true; if (d.se) try { ok = d.se(k); } catch (er) { ok = false; }
    if (ok) return k;
  }
  return null;
};
EM.casos = (G, b, e) => { // sorteia uma vez por ano, quando a tela abre
  if (e.dy === G.year && Array.isArray(e.d)) return e.d;
  const s = st(G), ini = G.year - e.y < 1 && e.g === 1, n = ini ? 2 : B.chance(0.45) ? 3 : 2, out = [], gs = {};
  const pool = CASOS.map(d => ({ d, k: tenta(G, b, e, d) })).filter(x => x.k);
  while (out.length < n && pool.length) {
    const ab = ini && !out.length ? pool.filter(y => /^ini_(abre|tec)$/.test(y.d.id)).concat(pool.filter(y => y.d.g === 'ini'))[0] : null;
    const x = ab || B.pickW(pool, y => {
      const i = s.us.lastIndexOf(y.d.id), q = s.us.length - i, v = i < 0 ? 1 : q < 25 || y.d.g === 'raro' || y.d.id[0] === 'z' ? 0.00002 : 0.02 * Math.pow(q / 70, 3);
      const g = y.d.g; if (g && gs[g] && g !== 'ini') return 0.0001;
      return v * (g === 'ini' ? 3 : g === 'raro' ? 0.4 : g === 'her' ? 2.2 : g === 'viz' ? 1.1 : g === 'eq' ? 0.7 : y.d.r && y.d.r.length <= 3 ? 2.4 : y.d.r && y.d.r.length === 4 ? 1.6 : 0.8);
    });
    const ant = s.us.lastIndexOf(x.d.id); if (out.length && ant >= 0 && s.us.length - ant < 45) break; // melhor um ano com menos decisões do que a mesma história de novo
    pool.splice(pool.indexOf(x), 1);
    const g = x.d.g; if (g) gs[g] = 1;
    out.push({ i: x.d.id, a: x.k.s1 ? x.k.s1.u : 0, b: x.k.s2 ? x.k.s2.u : 0, x: Array.isArray(x.d.x) ? B.rand(0, x.d.x.length - 1) : 0 });
    s.us.push(x.d.id);
  }
  if (s.us.length > 70) s.us = s.us.slice(-70);
  e.dy = G.year; e.d = out; return out;
};
const kDe = (G, b, e, c) => ({ G, b, e, gr: ramo(b).gr, s1: e.eq.find(s => s.u === c.a), s2: e.eq.find(s => s.u === c.b), sem: b.uid + G.year + c.i, v: {} });
const faltam = (G, b, e) => EM.casos(G, b, e).filter(c => c.o == null).length;
const podeDecidir = G => !G.prison && !B.away() && !G.dead;
// dinheiro de uma decisão: % de um ano comum; nunca deixa a conta no vermelho
const caixa = (G, b, c) => { let v = redondo(tipico(b) * c / 100); if (v < 0) v = -Math.min(-v, Math.max(0, G.money)); if (v > 0) B.earn(v); else if (v < 0) B.money(v); return v; };
const foto = (e, tipo, ano, leg) => { if (leg) e.ft = e.ft.filter(f => f[2] !== leg); e.ft.push(leg ? [tipo, ano, leg] : [tipo, ano]); while (e.ft.length > MAXFT) { const i = e.ft.findIndex(f => !['ab', 'nt', 'cr', 'lt', 'ch'].includes(f[0])); e.ft.splice(i < 0 ? 1 : i, 1); } };
const vizMais = d => k => { if (k.e.vz) k.e.vz.r = B.clamp((k.e.vz.r || 0) + d, -3, 3); };
EM.FN = {
  exchefe: k => { contrata(k.G, k.b, k.e, novaPessoa(k.G, k.b, k.e, { g: 'm', a: B.clamp(k.G.me.age + 14, 45, 63), t: 'pont' })); },
  estagio: k => { contrata(k.G, k.b, k.e, novaPessoa(k.G, k.b, k.e, { g: 'f', a: 22, t: 'estud' })); },
  hospede: k => { contrata(k.G, k.b, k.e, novaPessoa(k.G, k.b, k.e, { g: 'm', a: 44, t: 'filos' })); },
  namoro: k => { if (k.s1 && k.s2) { k.s1.nm = k.s2.u; k.s2.nm = k.s1.u; k.s1.st = k.s2.st = 1; } },
  casa: k => { if (k.s1 && k.s2) k.s1.st = k.s2.st = 2; },
  sai: k => { if (k.s1) sai(k.G, k.b, k.e, k.s1); }, aposenta: k => { if (k.s1) sai(k.G, k.b, k.e, k.s1); }, fica: k => { if (k.s1) k.s1.fx = 1; },
  'viz+': vizMais(1), 'viz-': vizMais(-1), vizfim: k => { delete k.e.vz; },
  vizvolta: k => { const z = k.e.vz; delete k.e.vz; if (z && k.e.eq.length < MAXEQ) { const s = contrata(k.G, k.b, k.e, novaPessoa(k.G, k.b, k.e, { g: z.g, n: z.n, a: z.a + k.G.year - z.y, t: 'cader' })); if (s) { s.fx = 1; if (z.av) s.av = z.av; } } },
  oferta: async k => { const s = SP.saleNet(k.b, 1, 0.95); return await UI().confirm('A mala', `São ${B.fmt(s.net)} limpos por ${k.b.name}, na hora. ${T('O letreiro', k)} fica com eles.`, 'Vender', 'Fechar a mala', '💼') ? vende(k.G, k.b, k.e, 0.95) : 'Você fechou a mala, devagar. O homem de terno sorriu: "Era o que a gente esperava ouvir de um lugar assim". E pediu um para a viagem.'; },
  socio: k => { const s = SP.saleNet(k.b, 0.3, 1); k.b.value = Math.round(k.b.value * 0.7); k.b.inv = Math.round((k.b.inv || k.b.cost) * 0.7); k.b.cost = Math.round(k.b.cost * 0.7); k.e.pc = (k.e.pc || 1) * 0.7; B.money(s.net); k.e.so = { n: gente2(k.G, k.sem)[1], g: 'm', y: k.G.year }; return `Entraram ${B.fmt(s.net)}, já com o imposto pago. Agora 70% são seus.`; },
  recompra: k => { const v = Math.round(k.b.value / 0.7 * 0.3); if (!B.pay(v)) return `A parte dele custa ${B.fmt(v)}, e você não tem. Ele ficou com a cadeira.`; k.b.value += v; k.b.inv += v; k.b.cost = Math.round(k.b.cost / 0.7); k.e.pc = Math.min(1, k.e.pc / 0.7); if (k.e.pc > 0.99) delete k.e.pc; delete k.e.so; return `Custou ${B.fmt(v)}. A cadeira ele levou.`; },
  vendesocio: k => vende(k.G, k.b, k.e, 0.95)
};
const chip = (ic, t, bom) => `<span class="em-ch ${bom ? 'g' : 'r'}">${ic} ${esc(t)}</span>`;
const aplica = async (k, fx, tit) => {
  const { G, b, e } = k, ch = [];
  if (fx.ft) foto(e, fx.ft[0], G.year, T(fx.ft[1], k));
  if (fx.x && !e.ex.includes(fx.x)) e.ex += fx.x;
  if (fx.c) { const v = caixa(G, b, fx.c); if (v) ch.push(chip('💵', (v > 0 ? '+' : '−') + B.fmt(Math.abs(v)), v > 0)); }
  if (fx.f) { e.fa = B.clamp(e.fa + fx.f); e.fs = (e.fs || 0) + fx.f; ch.push(chip('👥', fx.f > 0 ? 'mais movimento' : 'menos movimento', fx.f > 0)); }
  if (fx.m) { for (const s of e.eq) s.m = B.clamp(s.m + fx.m); ch.push(chip(fx.m > 0 ? '😄' : '😠', fx.m > 0 ? 'equipe feliz' : 'equipe brava', fx.m > 0)); }
  if (fx.m1 && k.s1) { k.s1.m = B.clamp(k.s1.m + fx.m1); if (!fx.m) ch.push(chip(fx.m1 > 0 ? '😄' : '😠', k.s1.n, fx.m1 > 0)); }
  if (fx.h) B.stat('hap', fx.h); if (fx.s) B.stat('hea', fx.s); if (fx.k) B.karma(fx.k);
  let extra = ''; if (fx.fn && EM.FN[fx.fn]) extra = (await EM.FN[fx.fn](k)) || '';
  if (fx.ft) ch.push(chip('📸', 'foi para a parede', true));
  return { ch: ch.join(''), extra };
};
const responde = async (uid, id, j) => {
  const G = B.G, b = acha(G, uid); if (!b) return null;
  const e = EM.e(G, b), c = (e.d || []).find(x => x.i === id), d = caso(id); if (!c || c.o != null || !d || !d.o[j]) return null;
  const k = kDe(G, b, e, c), o = d.o[j]; let t = o[1], fx = o[2] || {};
  if (typeof t === 'number') { const ok = B.chance(B.clamp((t + (G.me.int - 50) / 500 + (B.trait('sortudo') ? 0.05 : 0)) * 100, 5, 95) / 100); t = ok ? o[2] : o[4]; fx = (ok ? o[3] : o[5]) || {}; }
  t = T(t, k); const tit = T(d.t, k), nome = b.name;
  c.o = j; e.nd = (e.nd || 0) + 1; e.ul = G.year;
  const r = await aplica(k, fx, tit), nota = fx.ft || fx.fn || !B.G.yr.acts['em_l' + uid];
  if (nota) { G.yr.acts['em_l' + uid] = 1; linha(t + (r.extra ? ' ' + r.extra : ''), '', /[?…"]/.test(tit) ? nome : `${nome}, ${tit.charAt(0).toLowerCase() + tit.slice(1)}`); }
  return { t, nolog: true, icon: d.i, title: tit, html: `<p>${esc(t)}</p>${r.extra ? `<p>${esc(r.extra)}</p>` : ''}${r.ch ? `<div class="em-chs">${r.ch}</div>` : ''}` };
};
EM.responde = responde;
const abreCaso = (uid, id) => async () => {
  const G = B.G, b = acha(G, uid); if (!b) return; const e = EM.e(G, b), c = (e.d || []).find(x => x.i === id), d = caso(id); if (!c || c.o != null || !d) return;
  const k = kDe(G, b, e, c);
  await UI().modal({ icon: d.i, title: T(d.t, k), text: T(Array.isArray(d.x) ? d.x[c.x] : d.x, k), choices: d.o.map((o, j) => ({ t: T(o[0], k), cls: 'primary', fx: () => responde(uid, id, j) })) });
  UI().render(); UI().refresh(); B.save();
};

// ======================================================================
// FECHAR, VENDER, VOLTAR
// ======================================================================
const paraHistoria = (G, b, e, f, q) => {
  const s = st(G); delete s.b[b.uid];
  e.d = undefined; e.dy = 0;
  s.h.push(Object.assign({ n: b.name, k: b.k, y: e.y, y1: G.year, f, hj: B.rand(0, X.HOJE.length - 1), e }, q ? { q } : {}));
  const com = s.h.filter(x => x.e); com.slice(0, Math.max(0, com.length - 2)).forEach(x => { delete x.e; });
  if (s.h.length > 6) s.h = s.h.slice(-6);
};
function vende(G, b, e, taxa) { // tira da lista, paga e guarda a história
  const s = SP.saleNet(b, 1, taxa || 0.9); G.biz = G.biz.filter(x => x !== b); B.money(s.net); paraHistoria(G, b, e, 'v');
  B.memory('Vendeu ' + b.name, '💰');
  return `Você vendeu ${b.name} por ${B.fmt(s.gross)}${s.ir ? ` e pagou ${B.fmt(s.ir)} de IR sobre o ganho de capital` : ''}.`;
}
const reabre = (G, i) => {
  const s = st(G), h = s.h[i], t = h && SP.BIZ.find(x => x.k === h.k); if (!h || !t) return null;
  if (G.biz.length >= SP.MAX_BIZ) return { t: `Você já toca ${G.biz.length} negócios. Venda um antes de reabrir outro.`, icon: '🗂️' };
  if (SP.mlAtivo(G)) return { t: 'Militar da ativa não pode gerir empresa.', icon: '🪖' };
  const c = P$(t.cost); if (G.money < c) return { t: `Reabrir custa ${B.fmt(c)}. A chave ainda está com você, pelo menos.`, icon: '💸', c: 'bad' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.pay(c)) return null; B.bigUse();
  const b = { uid: B.uid(), k: t.k, type: t.n, name: h.n, icon: t.icon, value: c, cost: c, inv: c, profit: 0, yrs: 0, mkt: 0, mgr: false };
  const velho = h.e, e = velho || nasce(G, b, { y: h.y, vazia: 1 });
  e.y = h.y; e.g = Math.max(2, e.g || 1); e.rf = G.year; e.fa = 50; e.d = undefined; e.dy = 0; e.fs = 0; e.nd = 0; delete e.so; delete e.pc; delete e.vz; delete e.cm; delete e.un; delete e.ch; delete e.su;
  if (e.fu[e.fu.length - 1].n !== G.me.first) { e.fu[e.fu.length - 1].y1 = e.fu[e.fu.length - 1].y1 || h.y1; e.fu.push(eu(G)); if (e.fu.length > 6) e.fu.splice(1, 1); }
  e.eq = (e.eq || []).filter(x => !x.i).slice(0, 1).map(x => Object.assign(x, { a: x.a + (h.y1 ? G.year - h.y1 : 0) })).filter(x => x.a < 72); e.pa = G.country;
  if (!e.eq.length) contrata(G, b, e);
  foto(e, 'ch', G.year, h.f === 'f' ? 'O dia em que abriu de novo.' : 'O dia em que voltou para casa.');
  G.biz.push(b); s.b[b.uid] = e; s.h.splice(i, 1); B.incFlag('bizOpened');
  B.memory('Reabriu ' + b.name, t.icon); B.stat('hap', 8);
  return { t: T(pk('volt', X.VOLTOU), { G, b, e }), icon: '🔑', c: 'good big', confetti: true, uid: b.uid };
};

// ======================================================================
// ABRIR (e reformar): a oficina da fachada
// ======================================================================
let OP = null;
const ideias = (G, t) => { const R = X.RAMO[t.k], n = G.me.first, s = G.me.last || n; const usados = new Set((G.biz || []).map(b => b.name).concat(G.flags.bizNames || [])); return B.shuffle(R.nm.concat([`${t.n.split(' ')[0]} d${B.o()} ${n}`, `Irmãos ${s}`, `Casa ${s}`])).map(x => x.slice(0, 26)).filter(x => !usados.has(x)); };
const falsoB = (G, t, nome) => ({ uid: 'novo' + G.year, k: t.k, name: nome, icon: t.icon, value: P$(t.cost), cost: P$(t.cost), yrs: 0 });
const chipsHtml = (gr, L, sel) => `<div class="em-cs" role="group">${L.map((x, i) => `<button type="button" class="em-c${i === sel ? ' on' : ''}" data-em="${gr}:${i}" aria-pressed="${i === sel}">${x}</button>`).join('')}</div>`;
const ligar = (el, f) => { if (!el || !el.querySelectorAll) return; el.querySelectorAll('[data-em]').forEach(n => { n.onclick = ev => { B.sfx('tap'); const [a, b] = n.dataset.em.split(':'); f(a, b, n, ev); }; }); };
const pecas = (o, R) => [
  { h: 'Onde fica' }, { html: chipsHtml('p', R.pt.map(p => esc(X.PONTO[p][0])), R.pt.indexOf(o.p)) + `<p class="em-dica">${esc(X.PONTO[o.p][1])}.</p>` },
  { h: R.gr === 'com' || R.gr === 'rou' ? 'O carro-chefe' : 'O forte da casa' }, { html: chipsHtml('s', R.sp.map(s => esc(s[0])), o.sp) + `<p class="em-dica">${esc(R.sp[o.sp][5])}</p>` }
];
const pintura = o => [
  { h: 'A cor' }, { html: `<div class="em-cs" role="group">${FA.CORES.map((c, i) => `<button type="button" class="em-cor${i === o.c ? ' on' : ''}" data-em="c:${i}" aria-label="${esc(c.n)}" aria-pressed="${i === o.c}" style="background:${c.a}"></button>`).join('')}</div>` },
  { h: 'O letreiro' }, { html: chipsHtml('l', FA.LETRAS.map(l => esc(l.n)), o.l) }
];
const mexe = (o, R) => (a, i) => { i = +i; if (a === 'p') o.p = R.pt[i]; else if (a === 's') o.sp = i; else if (a === 'c') o.c = i; else if (a === 'l') o.l = i; else if (a === 'n') return void nomear(o); else if (a === 'd') { o.ni = (o.ni + 1) % o.nl.length; o.nome = o.nl[o.ni]; o.op = B.pick(X.OPINIAO); } UI().refresh(); };
const nomear = async o => { const n = await UI().ask('O letreiro', 'O que vai estar escrito lá em cima?', o.nome, { icon: '✏️', max: 26 }); if (n) { o.nome = n.replace(/[<>]/g, '').slice(0, 26); o.op = B.pick(X.OPINIAO); } UI().refresh(); };
EM.viewAbrir = k => () => {
  const G = B.G, t = SP.BIZ.find(x => x.k === k), R = X.RAMO[k], custo = P$(t.cost);
  if (!OP || OP.k !== k || OP.G !== G || OP.y !== G.year) { const nl = ideias(G, t); OP = { k, G, y: G.year, p: R.pt[0], sp: 0, c: B.rand(0, FA.CORES.length - 1), l: 0, nl, ni: 0, nome: nl[0], op: B.pick(X.OPINIAO) }; }
  const o = OP, b = falsoB(G, t, o.nome), falta = custo - G.money;
  const svg = FA.svg({ k, nv: EM.nv(b), nome: o.nome, y0: G.year, ano: G.year, tinta: 0, fama: 44, cor: o.c, let: o.l, pto: o.p, seed: 'novo' + k, gente: [G.me], forma: R.sp[o.sp][4] || undefined }, { alt: 'Prévia da fachada: ' + o.nome });
  return {
    title: 'Abrir as portas',
    top: `<div class="em-pal em-fixo">${svg}</div>`,
    items: [
      { html: `<div class="em-nome"><button type="button" class="em-nb" data-em="n:0" aria-label="Escrever o nome"><b>${esc(o.nome)}</b><span aria-hidden="true">✏️</span></button><button type="button" class="em-dado" data-em="d:0" aria-label="Outra ideia de nome">🎲</button></div><p class="em-dica">${esc(o.op)}</p>` },
      ...pecas(o, R), ...pintura(o),
      falta > 0 ? { icon: '🔒', t: 'Abrir as portas', s: `Faltam ${B.fmt(falta)} para os ${B.fmt(custo)}`, dis: true, cls: 'em-ab' }
        : { icon: '🔑', t: 'Abrir as portas', s: t.unicorn ? 'Alto risco, alto retorno' : 'O primeiro dia é sempre o mais comprido', r: B.fmt(custo), hot: true, cls: 'em-ab', fn: () => EM.abrir(o) }
    ],
    mount: el => ligar(el, mexe(o, R))
  };
};
// quem estará do seu lado no primeiro dia
const candidatos = (G, b, e, n = 3) => {
  const L = [], fam = B.shuffle(G.npcs.filter(p => p.alive && !p.away && TRAB.includes(p.rel) && p.age >= 16 && p.age <= 72 && (p.bond || 0) >= 30 && !Object.values(st(G).b).some(z => z.eq.some(s => s.i === p.id)) && !(B.sys.home && B.sys.home.perto && !B.sys.home.perto(G, p)))).sort((a, c) => (c.rel === 'filho') - (a.rel === 'filho'));
  for (const p of fam.slice(0, n > 2 && B.chance(0.6) ? 2 : 1)) { const us = new Set(e.eq.concat(L).map(x => x.t)); L.push({ n: p.first, g: p.g, a: p.age, av: enc(p.av), t: p.rel === 'primo' && !us.has('pena') ? 'pena' : B.pick(jeitos.filter(j => !us.has(j) && !X.JEITO[j].v && j !== 'ex' && j !== 'cader')), f: 0, m: 72, i: p.id, rel: p.rel }); }
  while (L.length < n) { const s = novaPessoa(G, b, { eq: e.eq.concat(L) }); do s.pq = B.rand(0, X.PORQUE.length - 1); while (L.some(z => z.pq === s.pq)); L.push(s); }
  return L;
};
const TJ = (t, s) => T(t, { G: B.G, b: { uid: 'x', k: 'lanch', name: '', value: 1 }, e: { sp: 0, eq: [], fu: [{ n: '', g: 'm' }] }, s1: s });
EM.abrir = o => {
  const G = B.G, t = SP.BIZ.find(x => x.k === o.k); let novo = null;
  return UI().act(async () => {
    const antes = new Set((G.biz || []).map(b => b.uid)), ui = UI(), ask0 = ui.ask; let r;
    try { ui.ask = async () => o.nome; r = await SP.open(t); } finally { ui.ask = ask0; }
    const b = (G.biz || []).find(x => !antes.has(x.uid)); if (!b) return r;
    const e = st(G).b[b.uid] = nasce(G, b, { p: o.p, sp: o.sp, c: o.c, l: o.l, vazia: 1, y: G.year }); novo = b.uid; OP = null; e.ul = G.year;
    const L = candidatos(G, b, e);
    const i = await ui.modal({ icon: '🤝', title: 'Quem abre a porta com você?', html: `<div class="em-tres">${L.map(s => `<div>${B.avatar(pessoaDe(s, 'emc' + s.n))}<b>${esc(s.n)}</b><small>${esc(s.i ? B.relName({ rel: s.rel, g: s.g }) + '. ' + X.RELCARD[s.rel] : TJ(X.JEITO[s.t].d, s))}</small></div>`).join('')}</div>`, choices: L.map(s => ({ t: s.n, cls: 'primary' })) });
    const s = contrata(G, b, e, limpa(L[i] || L[0]));
    ui.back();
    return { t: r && r.t, icon: t.icon, c: 'good big', confetti: true, title: b.name, html: `<div class="em-pal">${EM.fachada(G, b)}</div><p>${esc(r && r.t)}</p><p>${esc(T(`{1} já está de avental, ${func(b, s)}. Você tem a chave.`, { G, b, e, s1: s }))}</p>` };
  }).then(() => { if (novo && acha(B.G, novo) && UI().push) UI().push(EM.view(novo)); });
};
const limpa = s => { s = Object.assign({}, s); delete s.rel; delete s.pq; return s; };

// ======================================================================
// TELA: LISTA DE NEGÓCIOS
// ======================================================================
const viewBiz0 = SP.viewBiz;
SP.viewBiz = () => {
  const G = B.G; if (G.me.age < 18 && !G.biz.length) return viewBiz0(); // na 14.1 dava para abrir aos 16: quem já tem toca, mas não abre outro
  const s = st(G), abr = G.biz.map(b => { const e = EM.e(G, b), f = podeDecidir(G) ? faltam(G, b, e) : 0; return { icon: EM.fachada(G, b, { mini: 1 }), t: b.name, s: `${f ? (f === 1 ? '1 decisão' : f + ' decisões') + ' esperando' : 'Tudo em ordem'} · ${b.yrs ? `${b.profit >= 0 ? 'lucro' : 'prejuízo'} ${B.fmt(Math.abs(b.profit || 0))}` : 'começando agora'}`, cls: 'em-r', hot: f > 0, fn: () => UI().push(EM.view(b.uid)) }; });
  const itens = [];
  if (abr.length) itens.push({ h: abr.length > 1 ? 'Seus negócios' : 'Seu negócio' }, ...abr);
  if (s.tu) itens.push({ note: `🔑 <b>${esc(s.tu.b.name)}</b> está guardad${ramo(s.tu.b).g === 'f' ? 'a' : 'o'} para você até os 18.` });
  const novos = [{ h: abr.length ? 'Abrir outro' : 'Abrir um negócio', r: 'investimento' }];
  if (G.biz.length >= SP.MAX_BIZ) novos.push({ note: `Você já toca ${G.biz.length} negócios: é o máximo que dá para administrar. Venda um antes de abrir outro.` });
  else novos.push({ note: 'Toque em qualquer um para desenhar a fachada. Só paga quem abre a porta.' }, ...SP.BIZ.map(t => ({ icon: t.icon, t: t.n, s: t.unicorn ? 'Alto risco, alto retorno' : G.money < P$(t.cost) ? '' : 'Dá para abrir hoje', r: B.fmt(P$(t.cost)), fn: () => UI().push(EM.viewAbrir(t.k)) })));
  const velhos = s.h.map((h, i) => ({ h, i })).filter(x => SP.BIZ.some(t => t.k === x.h.k)).reverse();
  const hist = velhos.length ? [{ h: 'Portas que já foram suas' }, ...velhos.map(({ h, i }) => ({ icon: fechada(G, h), t: h.n, s: h.f === 'i' ? `Está com ${h.q}, desde ${h.y1}` : `${h.y} a ${h.y1} · ${TJ2(X.HOJE[h.hj || 0], h)}`, cls: 'em-r', fn: () => UI().push(viewVelho(i)) }))] : [];
  return { title: 'Negócios', items: G.me.age < 18 ? itens : abr.length ? itens.concat(hist, novos) : itens.concat(novos, hist) };
};
const TJ2 = (t, h) => T(t, { G: B.G, b: { uid: 'x' + h.n, k: h.k, name: h.n, value: 1 }, e: h.e || { sp: 0, eq: [], fu: [{ n: '', g: 'm' }] } });
const fechada = (G, h, o = { mini: 1 }) => { const e = h.e || {}, viva = h.f === 'i'; return FA.svg({ k: h.k, nv: 0, nome: h.n, y0: h.y, ano: G.year, tinta: G.year - h.y, fama: viva ? 60 : 0, cor: e.c || 0, let: e.l || 0, pto: e.p || X.RAMO[h.k].pt[0], seed: h.n, fim: viva ? 0 : 1 }, Object.assign({ alt: `${h.n}, ${viva ? 'aberta' : 'de portas fechadas'}` }, o)); };
const viewVelho = i => () => {
  const G = B.G, h = st(G).h[i]; if (!h) return null; const t = SP.BIZ.find(x => x.k === h.k), viva = h.f === 'i';
  return {
    title: h.n, top: `<div class="em-pal">${fechada(G, h, {})}</div><p class="em-dica">${viva ? `Quem abre a porta agora é ${esc(h.q)}. O letreiro é o mesmo.` : esc(TJ2(X.HOJE[h.hj || 0], h))}</p>`,
    items: [
      { icon: '🚶', t: viva ? 'Passar lá' : 'Passar em frente', s: 'Só olhar', fn: () => UI().act(() => { if (!B.limit('em_passa' + h.n, 1)) return { t: 'Você já passou lá este ano. A porta te reconheceu.', icon: '🚶' }; B.stat('hap', viva ? 4 : 2); return { t: TJ2(pk(viva ? 'pvi' : 'pfe', viva ? PASSA_VIVA(h) : PASSA), h), icon: '🚶' }; }) },
      viva ? null : { icon: '🔑', t: h.f === 'f' ? 'Abrir de novo' : 'Comprar de volta', s: 'Volta o nome, a data e quem ainda se lembra', r: B.fmt(P$(t.cost)), fn: () => { let u = null; UI().act(() => { const r = reabre(B.G, i); if (r && r.uid) { u = r.uid; UI().back(); } return r; }).then(() => { if (u) UI().push(EM.view(u)); }); } }
    ].filter(Boolean)
  };
};
const PASSA = ['Você parou do outro lado da rua. Alguém entrou, e por um segundo você quase disse "bom dia".', 'Ficou uma marca do letreiro na parede. Se a luz bate de lado, ainda dá para ler {n}.', 'Uma senhora na calçada comentou: "Aqui já teve {um} que nem te conto". Você pediu para ela contar.', 'Você ainda sabe onde fica o degrau torto. Desviou dele sem olhar.'];
const PASSA_VIVA = h => [`${h.q} te viu pela vitrine e já foi separando o seu lugar.`, `Você quis pagar. ${h.q} apontou para a foto na parede e não aceitou.`, `${h.q} mudou uma prateleira de lugar e ficou esperando você reparar. Você reparou.`];

// ======================================================================
// TELA: O NEGÓCIO
// ======================================================================
const fitaEq = (G, b, e, pode) => `<div class="em-eq">${e.eq.map(s => `<button type="button" data-em="g:${s.u}"><span class="em-av">${B.avatar(pessoaDe(s, 'em' + b.uid + s.u))}<i aria-hidden="true">${humor(s.m)}</i></span><b>${esc(s.n)}</b><small>${esc(func(b, s))}</small></button>`).join('')}${pode && e.eq.length < MAXEQ ? '<button type="button" data-em="g:0" class="mais"><span class="em-av">+</span><b>Contratar</b><small>&nbsp;</small></button>' : ''}</div>`;
EM.view = uid => () => {
  const G = B.G, b = acha(G, uid); if (!b) return null;
  const e = EM.e(G, b), R = ramo(b), id = G.year - e.y, pode = podeDecidir(G), aqui = donoPresente(G, e), D = pode ? EM.casos(G, b, e) : [], fr = e.fr; e.ul = G.year;
  const it = [], n = D.filter(c => c.o == null).length;
  const filhos = B.kids().filter(p => p.age >= 6), sale = SP.saleNet(b);
  it.push({ h: 'Este ano', r: D.length ? (n ? (n === 1 ? 'falta 1' : `faltam ${n}`) : 'tudo resolvido') : '' });
  if (!pode) it.push({ note: G.prison ? 'Daqui de dentro, quem decide é a equipe. Eles mandam notícia no dia de visita.' : 'O sinal daqui não chega até lá. A equipe toca.' });
  else if (!aqui) it.push({ note: 'Você decide de longe, por mensagem. A equipe responde com figurinha.' });
  for (const c of D) { const d = caso(c.i); if (!d) continue; const k = kDe(G, b, e, c); it.push(c.o == null ? { icon: d.i, t: T(d.t, k), s: resumo(T(Array.isArray(d.x) ? d.x[c.x] : d.x, k)), hot: true, cls: 'em-d', fn: abreCaso(uid, c.i) } : { icon: '✓', t: T(d.t, k), s: T(d.o[c.o][0], k), dis: true, cls: 'em-d ok' }); }
  it.push({ h: 'Quem trabalha aqui' }, { html: fitaEq(G, b, e, pode) });
  if (fr && fr.v && !aqui) it.push({ icon: B.avatar(pessoaDe(fr, 'emf' + uid)), t: fr.n, s: 'Sentou na cadeira de sempre e perguntou por você.', cls: 'em-d ok', dis: true });
  else if (fr && (fr.v || !fr.q) && aqui) it.push(fr.v ? { icon: B.avatar(pessoaDe(fr, 'emf' + uid)), t: fr.n, s: fr.nt ? `${fr.g === 'f' ? 'Neta' : 'Neto'} de ${fr.nt}. Senta na mesma cadeira.` : X.FREG[fr.k].q, go: true, fn: () => UI().act(() => senta(uid)) } : { icon: '🪑', t: 'A cadeira de ' + fr.n, s: 'Está vazia. O que você faz com ela?', hot: true, fn: cadeira(uid) });
  if (e.vz && aqui) it.push({ icon: '🏬', t: e.vz.nm, s: `A loja do lado, de ${e.vz.n}, que já trabalhou aqui`, go: true, fn: () => UI().act(() => visitaViz(uid)) });
  it.push({ h: 'A casa' });
  it.push({ icon: '🖼️', t: 'Parede de fotos', s: `${e.ft.length + e.fu.length} quadros, desde ${e.y}`, go: true, fn: () => UI().push(EM.viewParede(uid)) });
  if (R.sp.length) { const S = X.SEG[R.gr]; it.push({ icon: '🤫', t: S.N, s: !e.sg ? 'Ainda não existe. Invente a sua' : e.sg.p ? 'Perdida. Dá para tentar refazer' : e.sg.q ? `Você e ${nomeId(G, e.sg.q) || 'mais uma pessoa'} sabem` : 'Só você sabe', hot: !!(e.sg && e.sg.p), go: true, fn: () => UI().push(EM.viewSegredo(uid)) }); }
  if (filhos.length || G.me.age >= 40) it.push({ icon: '🔑', t: `Quem fica com ${R.g === 'f' ? 'a' : 'o'} ${R.l}`, s: e.ch ? `As chaves estão com ${nomeId(G, e.ch) || 'a família'}` : e.su && nomeId(G, e.su) ? `Combinado: ${nomeId(G, e.su)}` : filhos.length ? 'Ninguém combinou nada ainda' : 'Um dia alguém vai virar essa chave', go: true, fn: () => UI().push(EM.viewHerdeiro(uid)) });
  it.push({ h: 'Administrar' });
  it.push({ icon: e.cm === 'peq' ? '🪴' : '📈', t: 'Crescer ou ficar pequeno', s: e.cm === 'peq' ? titulo(b, e) : (e.un > 1 ? `${e.un} portas abertas` : 'Uma porta só, por enquanto'), go: true, dis: !pode, fn: () => UI().push(EM.viewCrescer(uid)) });
  const mk = SP.mktCost(b);
  it.push({ icon: '📣', t: 'Investir em marketing', s: b.mkt > 0 ? 'Já está na rua este ano' : `${B.fmt(mk)} · melhora o próximo ano`, dis: b.mkt > 0, fn: b.mkt > 0 ? null : () => UI().act(() => { if (!B.limit('mkt_' + uid, 1)) return { t: 'A campanha deste ano já foi. A rua ainda está limpando os panfletos.', icon: '📣' }; if (!B.pay(mk)) return { t: 'Sem caixa para marketing.', icon: '💸' }; b.mkt = 0.12; return { t: pk('mkt', MKT.map(x => T(x, { G, b, e }))), icon: '📣' }; }) });
  it.push({ icon: '🧑‍💼', t: b.mgr ? 'Dispensar o gerente' : 'Contratar um gerente', s: `Menos risco, custa ${B.fmt(SP.mgrCost(b))} por ano (sai do lucro)`, fn: () => UI().act(() => { b.mgr = !b.mgr; b.mgrLoss = 0; return { t: b.mgr ? `Você contratou um gerente experiente por ${B.fmt(SP.mgrCost(b))} por ano. ${e.eq[0].n} mediu o moço de cima a baixo.` : 'Você dispensou o gerente. Ele deixou uma planilha com senha e não deixou a senha.', icon: '🧑‍💼', keep: true }; }) });
  it.push({ icon: '🎨', t: 'Reformar a fachada', s: G.year - e.rf >= 12 ? 'A tinta está pedindo socorro' : 'Cor, letreiro e carro-chefe', r: B.fmt(custoTinta(b)), dis: !pode, fn: () => { RF = null; UI().push(viewReforma(uid)); } });
  if (b.value > P$(3e8) && !b.ipo) it.push({ icon: '🔔', t: 'Abrir capital (IPO)', s: 'Vender 30% na bolsa', fn: () => UI().act(() => ipo(uid)) });
  if (typeof document !== 'undefined') it.push({ icon: '💾', t: 'Salvar a fachada', s: 'Vira uma imagem, para mandar para alguém', fn: () => EM.salvar(uid) });
  it.push({ icon: '💰', t: 'Vender o negócio', s: sale.ir ? `${B.fmt(sale.gross)} − ${B.fmt(sale.ir)} de IR sobre o ganho` : 'A chave muda de bolso', r: B.fmt(sale.net), fn: () => UI().act(async () => { const s = SP.saleNet(b); if (!await UI().confirm('Vender?', `Vender ${b.name} por ${B.fmt(s.gross)}?${s.ir ? ` O Leão fica com ${B.fmt(s.ir)} (15% do ganho de capital).` : ''}`, 'Vender', 'Cancelar')) return null; const t = vende(G, b, e); UI().back(); return { t: `${t} ${e.eq[0] ? `${e.eq[0].n} ficou na porta até você virar a esquina.` : ''}`, icon: '💰', c: 'good' }; }) });
  const chips = [b.yrs ? `💵 ${b.profit >= 0 ? 'lucro' : 'prejuízo'} ${B.fmt(Math.abs(b.profit || 0))}` : G.year - e.y > 1 ? '🎈 de volta este ano' : '🎈 primeiro ano', `🏷️ vale ${B.fmt(b.value)}`, e.fa < 25 ? '🪰 parado' : e.fa < 45 ? '👥 pouca gente' : e.fa < 70 ? '👥 movimento bom' : '👥 fila na porta'];
  if (e.fu.length > 1) chips.push(`👪 ${e.fu.length} gerações`); if (e.so) chips.push(`🤝 ${e.so.n} tem 30%`); else if (e.pc && e.pc < 0.99) chips.push(`👪 ${Math.round(e.pc * 100)}% é seu`);
  return { title: b.name, top: `<div class="em-pal">${EM.fachada(G, b)}</div><p class="em-sub">${esc(b.type)} · ${esc(X.PONTO[e.p] ? X.PONTO[e.p][0].toLowerCase() : '')} · ${id ? 'desde ' + e.y : 'abriu este ano'}</p><div class="em-chs">${chips.map(c => `<span class="em-ch">${esc(c)}</span>`).join('')}</div>`, items: it, mount: el => ligar(el, (a, u) => { if (a === 'g') UI().push(+u ? viewPessoa(uid, +u) : EM.viewContratar(uid)); }) };
};
const resumo = t => { t = String(t); const F = t.match(/[^.!?…]+[.!?…]+["”]?\s*/g) || []; let o = ''; for (const f of F) { if ((o + f).trim().length > 96) break; o += f; } o = o.trim(); if (o.length >= 24) return o; return t.length <= 92 ? t : t.slice(0, 90).replace(/\s+\S*$/, '').replace(/[,.;:]$/, '') + '…'; };
const nomeId = (G, id) => { if (id === 'eu') return 'você'; const p = G.npcs.find(x => x.id === id); return p ? p.first : ''; };
SP.viewOne = uid => EM.view(uid)();
const MKT = ['Você contratou um locutor de carro de som. Ele chora de verdade no fim do texto.', 'Distribuíram três mil panfletos. Um deles chegou à prefeitura, dobrado em chapéu.', 'Fizeram um boneco de ar que dança na calçada. {1} tem ciúme.', 'O anúncio no rádio do bairro saiu entre o horóscopo e o preço da cebola. Horário nobre.'];
const ipo = uid => { const G = B.G, b = acha(G, uid); if (!b || b.ipo) return null; b.ipo = true; const s = SP.saleNet(b, 0.3, 1), e = EM.e(G, b); b.value -= Math.round(b.value * 0.3); b.inv = (b.inv || b.cost || 0) * 0.7; e.pc = (e.pc || 1) * 0.7; B.money(s.net); B.fame(8); B.memory('Levou ' + b.name + ' para a bolsa', '🔔'); return { t: `IPO de sucesso! Você tocou o sino da bolsa e vendeu 30% da empresa por ${B.fmt(s.gross)}${s.ir ? `; ${B.fmt(s.ir)} foram de IR sobre o ganho de capital` : ''}. Embolsou ${B.fmt(s.net)}. ${e.eq[0].n} achou o sino pequeno.`, icon: '🔔', c: 'good big', confetti: true }; };

// ---------- reforma ----------
let RF = null;
const custoTinta = b => redondo(Math.max(P$(400), tipico(b) * 0.06));
const viewReforma = uid => () => {
  const G = B.G, b = acha(G, uid); if (!b) return null; const e = EM.e(G, b), R = ramo(b);
  if (!RF || RF.uid !== uid) RF = { uid, p: e.p, sp: e.sp, c: e.c, l: e.l };
  const o = RF, d = Object.assign(EM.dados(G, b, e), { cor: o.c, let: o.l, tinta: 0, forma: R.sp[o.sp][4] || undefined }), c = custoTinta(b);
  return { title: 'Reformar a fachada', top: `<div class="em-pal em-fixo">${FA.svg(d, { alt: 'Prévia da reforma' })}</div>`, items: [...pintura(o), ...pecas(o, R).slice(2), { icon: '🎨', t: 'Pintar', s: 'A placa com a data continua onde está', r: B.fmt(c), hot: true, fn: () => UI().act(() => { if (!B.limit('em_rf' + uid, 1)) return { t: 'A tinta deste ano ainda está fresca. Tem um passarinho grudado no L.', icon: '🎨' }; if (!B.pay(c)) return { t: 'O pintor quer ver o dinheiro antes da escada.', icon: '💸' }; const novo = o.sp !== e.sp; Object.assign(e, { c: o.c, l: o.l, sp: o.sp, rf: G.year, fa: B.clamp(e.fa + 3) }); B.stat('hap', 2); UI().back(); return { t: novo ? T(`A vitrine agora é de {p}. Os antigos perguntaram o que aconteceu. {1} respondeu: "o futuro".`, { G, b, e }) : pk('tin', TINTA.map(x => T(x, { G, b, e }))), icon: '🎨', c: 'good' }; }) }], mount: el => ligar(el, mexe(o, R)) };
};
const TINTA = ['Fachada nova. O bairro inteiro disse que estava melhor antes e entrou para ver de perto.', 'Embaixo da tinta velha tinha outra tinta, e outra. O pintor parou na quarta e chamou você para ver.', 'Ficou lindo. {1} encostou para conferir se tinha secado. Agora tem uma mão [dele|dela]1 na porta, para sempre.', 'Tinta nova, letreiro limpo. Um ônibus diminuiu para olhar.'];

// ---------- crescer ou ficar pequeno ----------
EM.viewCrescer = uid => () => {
  const G = B.G, b = acha(G, uid); if (!b) return null; const e = EM.e(G, b), R = ramo(b), t = tipoDe(b), capV = SP.capV(b), cheio = b.value >= capV * 0.8, c = Math.round(Math.min(b.value * 0.7, Math.max(0, capV - b.value))), nv = EM.nv(b, e), k = { G, b, e };
  const cresce = (q, dif) => () => UI().act(() => {
    if (!B.limit('exp_' + uid, 1)) return { t: 'Você já inaugurou uma coisa este ano. A faixa ainda está na porta.', icon: '📈' };
    const cv = SP.capV(b), x = Math.round(Math.min(b.value * 0.7, Math.max(0, cv - b.value))); if (x <= 0 || b.value >= cv * 0.8) return { t: 'O mercado da região está saturado: outra porta só ia brigar com as suas.', icon: '📈' };
    if (!B.pay(x)) return { t: 'Sem dinheiro para expandir.', icon: '💸' };
    b.inv = (b.inv || b.cost || 0) + x; b.value = Math.min(cv, Math.round(b.value + x * B.randf(0.8, 1.2))); e.un = (e.un || 1) + dif; const novo = e.cm !== q; if (q !== 'duas') e.cm = q; else if (e.cm === 'peq') delete e.cm;
    B.stat('hap', 4); if (novo && q !== 'duas') B.memory(q === 'franq' ? `${b.name} virou franquia` : `${b.name} chegou ao mercado`, X.CAM[q].i);
    return { t: T(pk('cam' + q, X.CAM[q].ok), k), icon: X.CAM[q].i, c: 'good', confetti: novo };
  });
  const it = [];
  if (e.cm === 'peq') it.push({ html: `<div class="em-cartaz">${esc(titulo(b, e))}<small>desde ${e.y}</small></div>` }, { note: 'Pequeno por escolha. Todo ano que passa assim te faz um pouco mais feliz.' }, { icon: '📈', t: 'Mudar de ideia', s: 'Tirar o cartaz e voltar a pensar grande', fn: () => UI().act(() => { delete e.cm; return { t: `Você tirou o cartaz da parede. Ficou a marca do prego. ${e.eq[0].n} guardou o cartaz, "por via das dúvidas".`, icon: '📈', keep: true }; }) });
  else {
    it.push({ h: 'Do tamanho que dá para varrer' }, { icon: '🪴', t: X.CAM.peq.t, s: nv > 1 ? 'Já passou do tamanho de cuidar no olho' : X.CAM.peq.s, dis: nv > 1, fn: nv > 1 ? null : () => UI().act(() => { e.cm = 'peq'; e.fa = B.clamp(e.fa + 4); B.stat('hap', 6); B.memory(`Decidiu que ${b.name} ficaria pequen${R.g === 'f' ? 'a' : 'o'}`, '🪴'); return { t: T(pk('peq', X.CAM.peq.ok), k), icon: '🪴', c: 'good' }; }) });
    it.push({ h: 'Do tamanho que dá' });
    if (cheio) it.push({ note: 'O mercado da região está cheio de você. Outra porta só ia brigar com as suas.' });
    else {
      it.push({ icon: X.CAM.duas.i, t: (e.un || 1) > 1 ? 'Abrir mais uma loja' : X.CAM.duas.t, s: 'Aumenta o valor do negócio', r: B.fmt(c), fn: cresce('duas', 1) });
      if (!['startup', 'banco', 'fabrica'].includes(b.k)) it.push({ icon: X.CAM.franq.i, t: e.cm === 'franq' ? 'Vender mais franquias' : X.CAM.franq.t, s: nv < 2 ? 'Precisa crescer mais um pouco antes' : 'O seu nome em cidades onde você nunca foi', r: nv < 2 ? null : B.fmt(c), dis: nv < 2, fn: nv < 2 ? null : cresce('franq', 3) });
      if (['pastel', 'foodtruck', 'lanch', 'rest', 'loja'].includes(b.k)) it.push({ icon: X.CAM.ind.i, t: e.cm === 'ind' ? 'Aumentar a produção' : X.CAM.ind.t, s: nv < 2 ? 'Precisa crescer mais um pouco antes' : T('{P} em caixa, com a sua cara desenhada', k), r: nv < 2 ? null : B.fmt(c), dis: nv < 2, fn: nv < 2 ? null : cresce('ind', 1) });
    }
  }
  return { title: 'Crescer ou ficar pequeno', top: `<div class="em-pal">${EM.fachada(G, b)}</div>`, items: it };
};

// ---------- uma pessoa da equipe ----------
const CAFE = ['Vocês tomaram um café sentad[os|as]P na calçada. Falaram de tudo, menos do trabalho. No fim, falaram do trabalho.', '{1} contou de onde veio o apelido. É uma história comprida, com um peru.', 'Você perguntou como estava a vida. {1} respondeu de verdade, e o café esfriou.', '{1} mostrou fotos da família. Você elogiou um cachorro. Era o sobrinho.'];
const viewPessoa = (uid, u) => () => {
  const G = B.G, b = acha(G, uid); if (!b) return null; const e = EM.e(G, b), s = e.eq.find(x => x.u === u); if (!s) return null;
  sincroniza(G, e); const J = X.JEITO[s.t] || X.JEITO.fofo, k = { G, b, e, s1: s }, anos = G.year - s.y, p = parente(G, s), par = s.nm && e.eq.find(x => x.u === s.nm), r = rnd(uid + u + G.year), pode = podeDecidir(G);
  return {
    title: s.n, top: `<div class="prof"><div class="pa">${B.avatar(pessoaDe(s, 'em' + uid + u))}</div><div><h4>${esc(s.n)}</h4><p>${esc(cap(func(b, s)))} · ${B.anos(s.a)}</p><p>${p ? esc(B.relName(p)) + ' · ' : ''}${anos ? 'há ' + B.anos(anos) + ' aqui' : 'chegou este ano'} ${humor(s.m)}</p></div></div><blockquote class="em-fala">${esc(T(um(r, J.f), k))}</blockquote><p class="em-dica">${esc(T(J.d, k))}${par ? ' ' + (s.st === 2 ? T('É casad[o|a]1 com ', k) : 'Namora com ') + esc(par.n) + '.' : ''}</p>`,
    items: [
      { icon: '☕', t: 'Tomar um café', s: 'Dez minutos de conversa', dis: !pode, fn: () => UI().act(() => { if (!B.limit('em_cafe' + uid + u, 1)) return { t: T('{1} olhou para o relógio e para a fila. O café fica para o ano que vem.', k), icon: '☕' }; s.m = B.clamp(s.m + 5); B.stat('hap', 2); if (p) B.bond(p, 3); return { t: T(pk('cafe', CAFE), k), icon: '☕', c: 'good' }; }) },
      { icon: '💵', t: 'Dar um aumento', s: `Custa uns ${B.fmt(redondo(tipico(b) * 0.08))}`, dis: !pode, fn: () => UI().act(() => { if (!B.limit('em_aum' + uid + u, 1)) return { t: T('{1} ainda está comemorando o último.', k), icon: '💵' }; const c = redondo(tipico(b) * 0.08); if (!B.pay(c)) return { t: 'O caixa não deixa.', icon: '💸' }; s.m = B.clamp(s.m + 18); e.fs = (e.fs || 0) + 3; e.nd = e.nd || 0; return { t: T(pk('aum', ['{1} leu o papel duas vezes, dobrou e guardou no bolso da camisa, do lado de dentro.', '{1} disse "não precisava". Já estava com a mão no papel.', '{1} saiu dançando do escritório, bateu a testa na porta e continuou dançando.']), k), icon: '💵', c: 'good' }; }) },
      e.eq.length > 1 ? { icon: '👋', t: 'Dispensar', s: 'Com acerto, bolo e um aperto de mão', dis: !pode, fn: () => UI().act(async () => { if (!await UI().confirm('Dispensar ' + s.n + '?', anos >= 5 ? `São ${anos} anos de casa.` : 'Vai com carta de recomendação.', 'Dispensar', 'Deixar para lá', '👋')) return null; sai(G, b, e, s); for (const x of e.eq) x.m = B.clamp(x.m - (anos >= 5 ? 10 : 4)); if (p) B.bond(p, -14); B.stat('hap', anos >= 5 ? -4 : -1); UI().back(); return { t: T(pk('disp', ['{1} devolveu o avental dobrado e o crachá. O crachá, com um bigode desenhado. Ninguém nunca tinha visto.', '{1} abraçou um por um, pulou você e voltou para te abraçar por último.', '{1} levou a caneca. A marca redonda dela ficou no balcão.']), k), icon: '👋' }; }) } : { note: 'Se esta pessoa for embora, quem abre a porta?' }
    ]
  };
};

// ---------- contratar ----------
let CD = null;
EM.viewContratar = uid => () => {
  const G = B.G, b = acha(G, uid); if (!b) return null; const e = EM.e(G, b);
  if (!CD || CD.uid !== uid || CD.y !== G.year || CD.G !== G) CD = { uid, y: G.year, G, L: candidatos(G, b, e) };
  if (e.eq.length >= MAXEQ) return { title: 'Contratar', items: [{ empty: 'Já são cinco. O banheiro é um só.' }] };
  return {
    title: 'Contratar', items: [{ note: 'Leram a plaquinha da porta. O salário sai do lucro, como o de todo mundo.' }, ...CD.L.map((s, i) => ({ icon: B.avatar(pessoaDe(s, 'emc' + i + s.n)), t: `${s.n}, ${s.a}`, s: s.i ? `${B.relName({ rel: s.rel, g: s.g })}. ${X.RELCARD[s.rel]}` : `${TJ(X.JEITO[s.t].d, s)} ${X.PORQUE[s.pq]}`, cls: 'em-d', fn: () => UI().act(() => {
      if (!B.limit('em_ct' + uid, 2)) return { t: 'Duas pessoas novas por ano já é gente demais aprendendo onde fica o banheiro.', icon: '🪧' };
      const x = contrata(G, b, e, limpa(s)); if (!x) return null; CD.L = CD.L.filter(z => z !== s); if (!CD.L.length) CD = null; if (x.i) B.bond(parente(G, x), 5); UI().back();
      return { t: T(pk('ct', [`{1} começou hoje, ${func(b, x)}. Chegou cedo, de sapato novo.`, `{1} entrou para a equipe, ${func(b, x)}. Já perguntou três coisas que ninguém sabe responder.`, `{1} é ${s.i ? 'da família e agora ' : ''}da casa: ${func(b, x)}. O avental ficou grande. Disse que cresce.`]), { G, b, e, s1: x }), icon: '🤝', c: 'good' };
    }) }))]
  };
};

// ---------- loja do lado ----------
const visitaViz = uid => {
  const G = B.G, b = acha(G, uid), e = b && EM.e(G, b); if (!e || !e.vz) return null; if (!B.limit('em_vz' + uid, 1)) return { t: `Você já foi lá este ano. ${e.vz.n} mandou lembrança pela janela.`, icon: '🏬' };
  const r = e.vz.r || 0; e.vz.r = B.clamp(r + 1, -3, 3); B.stat('hap', 2);
  return { t: T(pk(r < 0 ? 'vz0' : 'vz1', r < 0 ? ['Você entrou, olhou a prateleira e disse "bonito". {v} disse "eu sei". Já é um começo.', '{v} te atendeu como cliente. Cobrou como cliente. No troco, veio uma bala.'] : ['{v} largou tudo e veio até a porta. "Você sempre vai ser [meu chefe|minha chefe]", falou, e cobrou metade.', 'Vocês ficaram na calçada comparando a conta de luz. A de {v} é maior, e [ele|ela]v tem orgulho disso.', '{v} pediu um conselho e não seguiu. Você também nunca seguiu os [dele|dela]v.']), { G, b, e }), icon: '🏬', c: 'good' };
};

// ======================================================================
// O FREGUÊS DE SEMPRE
// ======================================================================
const chegaFreg = (G, b, e) => {
  if (['startup', 'banco', 'fabrica'].includes(b.k)) return;
  const L = [0, 1, 2, 3, 4, 5].filter(i => i !== 4 || ['pastel', 'foodtruck', 'lanch', 'rest'].includes(b.k)), k = B.pick(L), f = X.FREG[k], a = B.rand(60, 70);
  e.fr = { k, n: B.pick(f.n), g: f.g, a, av: enc(B.avGen({ g: f.g, age: a })), y: G.year, c: 0, v: 1 };
};
const senta = uid => {
  const G = B.G, b = acha(G, uid), e = b && EM.e(G, b), fr = e && e.fr; if (!fr || !fr.v) return null;
  if (!podeDecidir(G)) return { t: `${fr.n} pergunta por você todo dia. Respondem que você já vem.`, icon: '🪑' };
  if (fr.cy === G.year) return { t: `${fr.n} acenou com a cabeça. Vocês já conversaram este ano, e silêncio também é conversa.`, icon: '🪑' };
  fr.cy = G.year; e.ul = G.year; const f = X.FREG[fr.k], k = { G, b, e };
  if (fr.nt) { B.stat('hap', 3); return { t: T(pk('neto', [`{F} te contou uma história de ${fr.nt} que você não conhecia. Você contou uma que {F} não conhecia.`, '{F} já senta no canto certo da cadeira, o que não range.', '{F} trouxe um álbum. Numa das fotos, bem no fundo, dá para ver {L}.', `{F} descobriu, embaixo da cadeira, o nome de ${fr.nt} escrito a caneta. Escreveu o seu do lado.`, 'Vocês falaram do tempo, do preço das coisas e do tempo de novo. É assim que começa.', '{F} perguntou se podia pagar no fim do mês. Alguém deve ter contado que dava certo.']), k), icon: '🪑', c: 'good' }; }
  if (fr.c < f.c.length) { const t = T(f.c[fr.c], k); fr.c++; B.stat('hap', 4); B.karma(1); linha(t, '', fr.n); return { t, nolog: true, av: pessoaDe(fr, 'emf' + uid), title: fr.n }; }
  B.stat('hap', 3); return { t: T(pk('fr9', ['Você sentou. {F} não falou nada, você também não, e foi uma ótima conversa.', '{F} guardou a cadeira do lado para você com o chapéu em cima.', 'Vocês dividiram o jornal: {F} ficou com as notícias, você com as palavras cruzadas.', '{F} perguntou se você tem almoçado. Você mentiu. {F} chamou {1} e pediu um prato.']), k), icon: '🪑', c: 'good' };
};
const cadeira = uid => async () => {
  const G = B.G, b = acha(G, uid), e = b && EM.e(G, b), fr = e && e.fr; if (!fr || fr.v || fr.q) return;
  const k = { G, b, e, v: { placa: X.FREG[fr.k].p } }, faz = q => () => { fr.q = q; if (q === 'fecha') caixa(G, b, -3); e.fa = B.clamp(e.fa + 2); foto(e, 'fr', G.year, `${fr.n}, ${fr.y} a ${fr.m}.`); e.ftv = { n: fr.n, g: fr.g, a: fr.a, av: fr.av }; B.stat('hap', 3); for (const s of e.eq) s.m = B.clamp(s.m + 5); const t = T(pk('cad' + q, X.CADEIRA[q][1]), k); linha(t, '', fr.n); return { t, nolog: true, icon: '🪑' }; };
  await UI().modal({ icon: '🪑', title: 'A cadeira de ' + fr.n, text: T(`${B.anos(Math.max(1, fr.m - fr.y))} de casa. Ninguém tem coragem de sentar ali. {1} pergunta, com os olhos, o que vocês vão fazer.`, k), choices: Object.keys(X.CADEIRA).map(q => ({ t: X.CADEIRA[q][0], cls: 'primary', fx: faz(q) })) });
  UI().render(); UI().refresh(); B.save();
};

// ======================================================================
// PAREDE DE FOTOS
// ======================================================================
const INK = '#1e1b2e', T2 = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const cx = s => `<svg viewBox="0 0 90 66" aria-hidden="true">${s}</svg>`;
const CENA = {
  nt: () => cx(`<rect width="90" height="66" fill="#f3ead6"/><g transform="rotate(-4 45 33)"><rect x="14" y="19" width="62" height="29" rx="2" fill="#a9d8a0" ${T2}/><rect x="18" y="23" width="54" height="21" fill="none" stroke="#4f8a55" stroke-width="1"/><circle cx="45" cy="33.5" r="8" fill="#d9f0cf" stroke="#4f8a55"/><path d="M45 29v9m-3-7h5q2 2 0 3h-4q-2 2 0 3h5" stroke="#2f6a3a" stroke-width="1.3" fill="none"/><path d="M24 19v29M60 19l3 29" stroke="#7bb378" stroke-width=".8"/></g>`),
  de: () => cx(`<rect width="90" height="66" fill="#fffef8"/><path d="M4 58q20 -4 40 0t42 -1" stroke="#4fae52" stroke-width="3" fill="none"/><circle cx="76" cy="13" r="7" fill="#ffd34d"/><path d="M76 2v4M76 21v4M65 13h4M83 13h4M68 5l3 3" stroke="#ffb81f" stroke-width="2"/><path d="M10 57V33h30v24M7 34L25 18l18 16" fill="none" stroke="#e0483d" stroke-width="2.6" stroke-linejoin="round"/><rect x="20" y="43" width="9" height="14" fill="none" stroke="#2f7fd6" stroke-width="2"/><circle cx="60" cy="34" r="6" fill="none" stroke="#8a55d6" stroke-width="2.2"/><path d="M60 40v13M60 53l-5 6M60 53l5 6M60 44l-9 -5M60 44l9 -5M60 47l9 4" stroke="#8a55d6" stroke-width="2.2" stroke-linecap="round"/><path d="M57 35q3 3 6 0" stroke="#8a55d6" stroke-width="1.5" fill="none"/>`),
  cr: () => cx(`<rect width="90" height="66" fill="#e6dcc7"/><rect x="24" y="8" width="42" height="50" fill="#fffdf6" ${T2} transform="rotate(3 45 33)"/><path d="M30 18h30M30 25h28M29 32h30M29 39h24M28 46h14" stroke="#5a6fae" stroke-width="1.4" transform="rotate(3 45 33)"/>`),
  ca: () => cx(`<rect width="90" height="66" fill="#ffe3ec"/><rect x="22" y="40" width="46" height="18" rx="2" fill="#fff" ${T2}/><rect x="29" y="27" width="32" height="13" rx="2" fill="#fff" ${T2}/><path d="M22 46q6 5 11.500 0t11.500 0t11.500 0t11.500 0" stroke="#f0629a" stroke-width="2" fill="none"/><path d="M45 25c-9-6-5-14 0-9c5-5 9 3 0 9z" fill="#ff5a4e" ${T2}/><g fill="#ffd34d"><circle cx="10" cy="12" r="2"/><circle cx="78" cy="18" r="2"/><circle cx="16" cy="34" r="1.600"/><circle cx="75" cy="8" r="1.600"/></g>`),
  an: n => cx(`<rect width="90" height="66" fill="#cfe4f7"/><path d="M0 6q22 12 45 4t45 -2" stroke="${INK}" stroke-width="1.2" fill="none"/><g ${T2}><path d="M10 10l8 1l-5 9z" fill="#ff5a4e"/><path d="M27 12l8 0l-4 9z" fill="#ffc83d"/><path d="M54 9l8 -1l-3 9z" fill="#14a39a"/><path d="M71 7l8 0l-4 9z" fill="#f0629a"/></g><rect x="20" y="42" width="50" height="17" rx="3" fill="#fff" ${T2}/><path d="M20 48q6 6 12.5 0t12.5 0t12.5 0t12.5 0v-4q0 -2 -3 -2h-44q-3 0 -3 2z" fill="#ff9f7a" ${T2}/><text x="45" y="40" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="600" font-size="21" fill="#d4362b" stroke="#fff" stroke-width="3" paint-order="stroke">${n}</text>`),
  en: () => cx(`<rect width="90" height="66" fill="#dcecf6"/><g fill="#d9a66a" ${T2}><rect x="10" y="38" width="22" height="19"/><rect x="33" y="38" width="22" height="19"/><rect x="56" y="38" width="22" height="19"/><rect x="21" y="19" width="22" height="19"/><rect x="45" y="19" width="22" height="19"/></g><path d="M21 38v6M44 38v6M67 38v6M32 19v6M56 19v6" stroke="#8a5a3a" stroke-width="3"/>`),
  ds: () => cx(`<rect width="90" height="66" fill="#fff0d6"/><ellipse cx="45" cy="50" rx="34" ry="8" fill="#fff" ${T2}/><path d="M27 47q3 -10 9 0zM37 45q3 -12 9 0zM47 45q3 -11 9 0zM56 48q3 -10 8 0z" fill="#c98a4a" ${T2}/><path d="M45 8l3 7h8l-6 5l2 8l-7 -5l-7 5l2 -8l-6 -5h8z" fill="#ffd34d" ${T2}/>`),
  ff: () => cx(`<rect width="90" height="66" fill="#e2d4f5"/><circle cx="45" cy="38" r="17" fill="#e8b48c" ${T2}/><path d="M22 30q23 -26 46 0q-4 -20 -23 -20t-23 20z" fill="#ff5a4e" ${T2}/><path d="M16 31q29 -10 58 0" fill="none" stroke="${INK}" stroke-width="3"/><path d="M31 36h12v6q-6 5 -12 0zM47 36h12v6q-6 5 -12 0z" fill="${INK}"/><path d="M39 49q6 4 12 0" stroke="#d4362b" stroke-width="2.500" fill="none"/>`),
  vo: () => cx(`<rect width="90" height="66" fill="#cfe4f7"/><path d="M18 24h54" stroke="${INK}" stroke-width="4"/><g fill="#3a3650" ${T2}><rect x="8" y="12" width="7" height="24" rx="2"/><rect x="75" y="12" width="7" height="24" rx="2"/><rect x="15" y="16" width="5" height="16" rx="2"/><rect x="70" y="16" width="5" height="16" rx="2"/></g><circle cx="45" cy="38" r="9" fill="#e8b48c" ${T2}/><path d="M36 36q1 -11 9 -10q8 -1 9 10q-9 -6 -18 0z" fill="#eef0f4" ${T2}/><path d="M34 24v18l5 6M56 24v18l-5 6M35 62q0 -15 10 -15t10 15z" fill="#f0629a" ${T2}/>`),
  ap: () => cx(`<rect width="90" height="66" fill="#d6edcd"/><circle cx="45" cy="33" r="23" fill="#fff" ${T2}/><path d="M45 18v15l9 6" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="${INK}"><circle cx="45" cy="13.500" r="1.500"/><circle cx="45" cy="52.500" r="1.500"/><circle cx="25.500" cy="33" r="1.500"/><circle cx="64.500" cy="33" r="1.500"/></g>`),
  lt: () => cx(`<rect width="90" height="66" fill="#e9dfc8"/><path d="M0 14h90M0 34h90M0 54h90M22 0v14M60 14v20M30 34v20" stroke="#cdbf9f" stroke-width="1.400"/><g fill="none" stroke="#5b5666" stroke-width="2" stroke-linecap="round"><path d="M14 22h9l-6 13M30 25l7 8M37 25l-7 8M45 22q-5 1 -2 5q6 3 2 7q-5 2 -5 -2q1 -3 5 -5q3 -3 0 -5M54 27h8M54 31h8M69 22h-6v5q7 -1 6 4q-2 4 -7 2M75 22v7h6M80 26v9"/><path d="M12 42q30 -4 66 1" stroke-width="1.400"/></g>`),
  ch: () => cx(`<rect width="90" height="66" fill="#ffeec2"/><circle cx="29" cy="33" r="13" fill="#ffc83d" ${T2}/><circle cx="29" cy="33" r="5" fill="#ffeec2" ${T2}/><path d="M42 30h34v14h-7v-7h-6v7h-6v-7h-15z" fill="#ffc83d" ${T2}/>`)
};
const rostos = (L, bg) => `<div class="em-ro" style="background:${bg}">${L.map((p, i) => `<span style="z-index:${9 - i}">${B.avatar(p)}</span>`).join('')}</div>`;
EM.viewParede = uid => () => {
  const G = B.G, b = acha(G, uid); if (!b) return null; const e = EM.e(G, b), R = ramo(b), r = rnd(uid + 'par'), fund = e.fu[0];
  const quadro = (cena, leg, ano, cls = '') => `<figure class="em-q ${cls}" style="--r:${(r() * 5 - 2.5).toFixed(1)}deg"><div class="em-qi">${cena}</div><figcaption>${esc(leg)}${ano ? ` <b>${esc(ano)}</b>` : ''}</figcaption></figure>`;
  const dono = (o, i) => quadro(rostos([{ id: 'emd' + i, first: o.n, g: o.g, age: i === e.fu.length - 1 ? G.me.age : 58, av: i === e.fu.length - 1 ? G.me.av : dec(o.av), hap: 80, traits: [] }], ['#ffe2b8', '#cfe4f7', '#d6edcd', '#ffd5e4', '#e2d4f5', '#c5ebe4'][i % 6]), i ? `${o.n}, ${i + 1}ª geração` : `${o.n}, ${o.g === 'f' ? 'fundadora' : 'fundador'}`, `${o.y0}${o.y1 ? ' a ' + o.y1 : ''}`, i ? 'dono' : 'fund');
  const de = f => {
    const [t, y, leg] = f;
    if (t === 'ab') return quadro(FA.svg({ k: b.k, nv: 0, nome: b.name, y0: y, ano: y, tinta: 0, fama: 44, cor: e.c0 ?? e.c, let: e.l, pto: e.p, seed: uid, ex: '' }, { mini: 1, alt: 'O primeiro dia' }), 'O primeiro dia.', y);
    if (t === 'fr') return quadro(rostos([pessoaDe(e.ftv || { n: '', g: 'm', a: 78 }, 'emfv')], '#efe6d4'), leg || '', 0);
    if (t === 'fm' || t === 'eq') { const L = t === 'eq' ? e.eq.slice(0, 3).map((s, i) => pessoaDe(s, 'emq' + i)) : [Object.assign({}, dec(fund.av) ? pessoaDe(fund, 'emz') : G.me)].concat(e.fu.length < 2 ? G.npcs.filter(p => p.alive && ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'avo'].includes(p.rel)).slice(0, 2) : []); return quadro(rostos(L, '#d9ecf3'), leg || '', y); }
    return quadro((CENA[t] || CENA.ch)(parseInt(leg, 10) || ''), leg || '', y);
  };
  const idade = G.year - e.y;
  return { title: 'Parede de fotos', top: `<div class="em-parede" style="--em:${FA.CORES[e.c % FA.CORES.length].p}"><div class="em-placa${idade >= 50 ? ' ouro' : ''}"><small>${esc(b.name)}</small><b>${idade ? 'Desde ' + e.y : 'Aberto em ' + e.y}</b></div><div class="em-qs">${e.fu.map(dono).join('')}${e.ft.map(de).join('')}</div></div>`, items: [{ note: e.ft.length < 3 ? 'Ainda tem bastante prego sobrando. As fotos aparecem conforme as coisas acontecem.' : e.fu.length > 1 ? `Os quadros passam de uma geração para a outra. Ninguém tem coragem de tirar o ${fund.g === 'f' ? 'da' : 'do'} ${fund.n}.` : 'Quem herdar a loja herda a parede.' }] };
};

// ======================================================================
// O SEGREDO
// ======================================================================
const ideal = (b, e) => { const r = rnd(e.y + b.name + 'seg'), L = [0, 1, 2, 3, 4, 5, 6, 7, 8], o = []; while (o.length < 3) o.push(L.splice(Math.floor(r() * L.length), 1)[0]); return o; };
let SG = null;
const nota = (b, e, r) => { const c = r.filter(i => ideal(b, e).includes(i)).length, z = rnd(b.name + r.slice().sort().join('') + e.y)(); return c === 3 ? 4 : c === 2 ? 3 : c === 1 ? (z < 0.5 ? 2 : 1) : (z < 0.4 ? 1 : 0); };
const familiaSabe = G => G.npcs.filter(p => p.alive && ['filho', 'conjuge', 'irmao', 'neto', 'sobrinho', 'enteado'].includes(p.rel) && p.age >= 7);
EM.viewSegredo = uid => () => {
  const G = B.G, b = acha(G, uid); if (!b) return null; const e = EM.e(G, b), S = X.SEG[ramo(b).gr], k = { G, b, e }, sg = e.sg; if (!SG || SG.uid !== uid || SG.G !== G) SG = { uid, G, r: [], u: '' };
  const provas = ramo(b).gr === 'com' ? X.PROVA : X.PROVA2, falta = !sg || sg.p, it = [];
  const jogadas = () => (G.yr.acts['em_sg' + uid] || 0), max = sg && sg.p ? 2 : 3;
  if (falta) {
    it.push({ note: sg && sg.p ? T(`${esc(sg.d || 'Quem sabia')} levou ${esc(S.n)} junto. Ninguém anotou. Dá para tentar de memória: você lembra do gosto. São três toques.`.replace('do gosto', ramo(b).gr === 'com' ? 'do gosto' : 'de como era'), k) : esc(S.q) });
    it.push({ html: `<div class="em-cs" role="group">${S.it.map((x, i) => `<button type="button" class="em-c${SG.r.includes(i) ? ' on' : ''}" data-em="s:${i}" aria-pressed="${SG.r.includes(i)}">${esc(x[0])}</button>`).join('')}</div>${SG.u ? `<blockquote class="em-fala" aria-live="polite">${esc(SG.u)}</blockquote>` : ''}` });
    const esgotou = jogadas() >= max;
    it.push({ icon: '🥄', t: S.prova, s: esgotou ? 'Chega por este ano. A equipe pediu água' : SG.r.length < 3 ? `Escolha ${3 - SG.r.length === 1 ? 'mais um' : 'mais ' + (3 - SG.r.length)}` : `${max - jogadas()} ${max - jogadas() === 1 ? 'tentativa' : 'tentativas'} este ano`, dis: esgotou || SG.r.length < 3, hot: !esgotou && SG.r.length === 3, fn: esgotou || SG.r.length < 3 ? null : () => prova(uid) });
    if (!sg && SG.n != null && SG.feito) it.push({ icon: '🔒', t: 'Fechar assim', s: `Fica sendo ${S.n} da casa: ${SG.feito.map(i => S.it[i][0]).join(', ')}`, fn: () => UI().act(() => { e.sg = { r: SG.feito.slice(), n: SG.n, y: G.year }; e.fa = B.clamp(e.fa + SG.n * 2); B.stat('hap', 4); const n = SG.n; SG = null; B.memory(`Inventou ${S.n} de ${b.name}`, '🤫'); return { t: T([`Está decidido. Podia ser melhor, mas é ${/^a /.test(S.n) ? 'sua' : 'seu'}, e ninguém mais tem.`, 'Está decidido. Você escreveu num papel, decorou e comeu o papel.', 'Está decidido. Só você sabe. {1} já tentou te embebedar com suco para descobrir.', 'Está decidido, e está um absurdo de bom. Você olhou para os lados antes de guardar.'][Math.max(0, n - 1)], k), icon: '🤫', c: 'good' }; }) });
    if (sg && sg.p) { const q = sg.q && G.npcs.find(p => p.id === sg.q && p.alive); if (q) it.push({ icon: B.avatar(q), t: 'Perguntar para ' + q.first, s: `${B.relName(q)}. Foi a única pessoa que aprendeu`, fn: () => UI().act(() => { if (!B.limit('em_sgq' + uid, 1)) return { t: `${q.first} já disse o que tinha para dizer este ano.`, icon: '🤐' }; if (B.chance(((q.bond || 40) + 10) / 100)) { recupera(uid); B.bond(q, 6); return { t: `${q.first} te puxou para um canto, conferiu as janelas e falou no seu ouvido, uma vez só. São os três toques. Vocês riram do segundo.`, icon: '🤫', c: 'good big', confetti: true }; } return { t: `${q.first} disse que jurou não contar. "Mas esquenta", falou, antes de sair. "Um dia, quando a gente se falar mais."`, icon: '🤐' }; }) }); }
  } else {
    it.push({ html: `<div class="em-rec"><small>${esc(S.N)} de ${esc(b.name)}</small><b>${sg.r.map(i => esc(S.it[i][0])).join('<br>')}</b><span>desde ${sg.y0 || sg.y}${e.fu.length > 1 ? ' · na família há ' + e.fu.length + ' gerações' : ''}</span></div>` });
    const q = sg.q && nomeId(G, sg.q);
    if (sg.q) it.push({ note: q ? `Só você e ${esc(q)} sabem. É assim que tem que ser.` : 'Só você sabe, de novo.' });
    else {
      it.push({ h: 'Contar para uma pessoa da família', r: 'uma só' }); const L = familiaSabe(G);
      if (!L.length) it.push({ empty: 'Ainda não tem ninguém para contar. O segredo aguenta.' });
      for (const p of L.slice(0, 8)) it.push({ av: p, t: p.first, s: `${B.relName(p)}, ${B.anos(p.age)}`, fn: () => UI().act(async () => {
        if (!podeDecidir(G)) return { t: 'Isso não se conta por telefone.', icon: '🤫' };
        if (!await UI().confirm('Contar para ' + p.first + '?', 'É uma pessoa só, para sempre. Quem herdar sem saber vai ter que refazer de memória.', 'Contar', 'Ainda não', '🤫')) return null;
        sg.q = p.id; B.bond(p, 12); B.stat('hap', 5); B.memory(`Contou ${S.n} para ${p.first}`, '🤫', p.id);
        const [a1, a2, a3] = sg.r.map(i => S.it[i][0]); return { t: pk('conta', [`Você esperou todo mundo sair, apagou a luz da frente e contou para ${p.first}. ${B.gp(p, 'Ele', 'Ela')} repetiu baixinho, três vezes: ${a1}, ${a2}, ${a3}.`, `${p.first} ouviu, ficou em silêncio e perguntou: "Só isso?". Só isso. ${B.gp(p, 'Ele', 'Ela')} riu até sentar no chão.`, `Vocês fizeram junt${B.gpar(p, 'os', 'as')}, sem falar. Na hora de ${a2}, ${p.first} olhou para você. Você só fez que sim.`]), icon: '🤫', c: 'good big' };
      }) });
    }
  }
  return { title: S.N, items: it, mount: el => ligar(el, (a, i) => { if (a !== 's') return; i = +i; SG.r = SG.r.includes(i) ? SG.r.filter(x => x !== i) : SG.r.length >= 3 ? SG.r.slice(1).concat([i]) : SG.r.concat([i]); UI().refresh(); }) };
};
const recupera = uid => { const G = B.G, b = acha(G, uid), e = EM.e(G, b); delete e.sg.p; delete e.sg.d; delete e.sg.q; e.fa = B.clamp(e.fa + 8); B.stat('hap', 10); foto(e, 'lt', G.year, 'O dia em que o segredo voltou.'); B.memory(`Recuperou ${X.SEG[ramo(b).gr].n} de ${b.name}`, '🤫'); SG = null; };
const prova = uid => {
  const G = B.G, b = acha(G, uid), e = EM.e(G, b), S = X.SEG[ramo(b).gr], k = { G, b, e, s1: B.pick(e.eq) }, sg = e.sg; if (!B.limit('em_sg' + uid, sg && sg.p ? 2 : 3)) return UI().refresh();
  e.ul = G.year;
  if (sg && sg.p) {
    const c = SG.r.filter(i => sg.r.includes(i)).length;
    if (c === 3) { recupera(uid); return UI().act(() => ({ t: T(ramo(b).gr === 'com' ? 'Você provou e parou com a colher no ar. {1} viu a sua cara e largou o pano. Era o gosto. Era exatamente o gosto. Você tinha uns seis anos de novo.' : 'Você testou e parou com a mão no ar. {1} viu a sua cara e largou tudo. Era assim. Era exatamente assim. Você tinha uns seis anos de novo.', k), icon: '🤫', c: 'good big', confetti: true, title: 'Voltou' })); }
    const f = sg.r.filter(i => !SG.r.includes(i)), p = S.it[f[(G.year + SG.r[0]) % f.length]][1], fr = e.fr && e.fr.v && !e.fr.nt ? e.fr.n : k.s1.n;
    SG.u = `${c === 0 ? 'Nada a ver.' : c === 1 ? 'Um toque está certo.' : 'Dois toques estão certos!'} ${fr} pensou e disse: "${p}"`;
  } else { const n = nota(b, e, SG.r); SG.u = T(pk('prv' + n, (ramo(b).gr === 'com' ? X.PROVA : X.PROVA2)[n]), k); if (SG.n == null || n >= SG.n) { SG.n = n; SG.feito = SG.r.slice(); } }
  UI().refresh(); B.save();
};
EM._sg = () => SG; EM._prova = prova;

// ======================================================================
// QUEM FICA COM A LOJA
// ======================================================================
const quer = (G, p) => { const s = st(G), r = s.sv && s.sv[p.id]; if (r && r[0]) return r[0]; const h = rnd(p.id + 'quer')(); return h < 0.3 ? 'sim' : h < 0.48 ? 'muda' : h < 0.75 ? 'talvez' : 'nao'; };
const guardaQ = (G, p, q) => { const s = st(G); s.sv = s.sv || {}; s.sv[p.id] = [q, ((s.sv[p.id] || [])[1] || 0) + 1, G.year]; };
const respira = (G, p) => { const v = ((G.em && G.em.sv) || {})[p.id]; return !!(v && v[2] && G.year - v[2] < 3); };
EM.quer = quer;
const kv = (G, b, e, p) => ({ G, b, e, s1: e.eq.length ? e.eq.find(s => s.i !== p.id) || { n: 'A freguesa da vez', g: 'f' } : undefined, v: { k: p.first, ele: B.gp(p, 'ele', 'ela'), Ele: B.gp(p, 'Ele', 'Ela'), dele: B.gp(p, 'dele', 'dela') } });
const sabeQuer = (G, p) => p.age >= 12;
EM.viewHerdeiro = uid => () => {
  const G = B.G, b = acha(G, uid); if (!b) return null; const e = EM.e(G, b), R = ramo(b), L = B.kids().filter(p => p.age >= 6), it = [];
  if (e.fu.length > 1) it.push({ note: e.fu.map(f => `<b>${esc(f.n)}</b> (${f.y0}${f.y1 ? ' a ' + f.y1 : ''})`).join(' → ') });
  if (!L.length) it.push({ empty: 'Ninguém para herdar, por enquanto. A chave não tem pressa.' });
  else it.push({ h: L.every(p => p.g === 'f') ? (L.length > 1 ? 'Suas filhas' : 'Sua filha') : L.length > 1 ? 'Seus filhos' : 'Seu filho' });
  for (const p of L) it.push({ av: p, t: p.first, s: (e.ch === p.id ? 'Está com as chaves' : e.su === p.id ? 'É quem vai ficar com tudo' : sabeQuer(G, p) ? T(um(rnd(p.id + 'fr'), X.QUER[quer(G, p)]), kv(G, b, e, p)) : `${B.anos(p.age)}. Hoje quer ser dinossauro.`), hot: e.su === p.id, go: true, cls: 'em-d', fn: () => UI().push(viewFilho(uid, p.id)) });
  it.push({ h: 'Na gaveta do caixa' }, { icon: '✉️', t: e.bl ? 'Reescrever o bilhete' : 'Deixar um bilhete', s: e.bl ? `“${resumo(e.bl)}”` : 'Quem herdar vai ler, palavra por palavra', fn: () => EM.bilhete(uid) });
  return { title: `Quem fica com ${R.g === 'f' ? 'a' : 'o'} ${R.l}`, items: it };
};
EM.bilhete = async uid => { const G = B.G, b = acha(G, uid), e = EM.e(G, b), t = await UI().ask('Um bilhete na gaveta', 'Fica embaixo das moedas, dobrado em quatro. Só vai ser lido por quem abrir a loja depois de você.', e.bl || B.pick(X.BILH), { icon: '✉️', max: 140, ok: 'Guardar na gaveta' }); if (t) { e.bl = String(t).replace(/[<>]/g, '').slice(0, 140); UI().toast('Dobrado em quatro e guardado.', '✉️'); B.save(); } UI().refresh(); };
const viewFilho = (uid, pid) => () => {
  const G = B.G, b = acha(G, uid), p = G.npcs.find(x => x.id === pid && x.alive); if (!b || !p) return null; const e = EM.e(G, b), k = kv(G, b, e, p), q = quer(G, p), dentro = e.eq.find(s => s.i === pid), it = [], pode = podeDecidir(G);
  if (sabeQuer(G, p)) it.push({ icon: '💬', t: 'Conversar sobre o futuro', s: respira(G, p) ? 'Vocês conversaram faz pouco. Deixe o assunto respirar' : 'Sem pressa, na hora de fechar', dis: !pode || respira(G, p), fn: () => conversa(uid, pid) });
  if (p.age >= 16 && !dentro) it.push({ icon: '🤝', t: 'Chamar para trabalhar aqui', s: e.eq.length >= MAXEQ ? 'Já são cinco na equipe' : 'Começa pelo caixa, como todo mundo', dis: !pode || e.eq.length >= MAXEQ, fn: () => UI().act(() => { if (p.age > 72 || Object.values(st(G).b).some(z => z.eq.some(s => s.i === pid))) return { t: `${p.first} já tem as mãos ocupadas.`, icon: '🤝' }; if (q === 'nao' && !B.chance(0.35)) return { t: T('{k} agradeceu e disse que não. Disse com carinho, e mostrou o caderno das coisas {dele}.', k), icon: '🤝' }; const s = contrata(G, b, e, { n: p.first, g: p.g, a: p.age, av: enc(p.av), t: q === 'muda' ? 'inv' : B.pick(['pont', 'canta', 'conta', 'filos', 'apel']), f: 0, m: 74, i: p.id }); B.bond(p, 6); return s ? { t: T(pk('cf', ['{k} chegou no primeiro dia de avental passado. O avental era o seu, de quando você começou.', '{k} errou o troco, a conta e a porta. Na sexta, já abria a loja sem acender a luz.', 'Os fregueses fizeram fila só para dizer que {k} é a sua cara. {k} fingiu que não gostou.']), k), icon: '🤝', c: 'good' } : null; }) });
  if (dentro) it.push({ note: `${esc(p.first)} trabalha aqui ${G.year - dentro.y ? 'há ' + B.anos(G.year - dentro.y) : 'desde este ano'}. É ${esc(func(b, dentro))}.` });
  if (e.su !== pid) it.push({ icon: '📝', t: T('Combinar que vai ser {dele}', k), s: q === 'nao' && sabeQuer(G, p) ? T('{k} não quer. Não vai mudar porque está no papel', k) : B.kids().length > 1 ? 'De palavra. A família inteira fica sabendo' : 'De palavra, entre vocês', dis: p.age < 12, fn: () => UI().act(() => { const mudou = e.su && e.su !== pid; e.su = pid; for (const z of B.kids()) if (z !== p && z.age >= 14 && ['sim', 'muda'].includes(quer(G, z))) B.bond(z, -6); B.bond(p, q === 'nao' ? -4 : 6); return { t: T(q === 'nao' ? pk('su0', ['{k} ouviu, dobrou o guardanapo e disse "se for importante para você". Era. Vocês não falaram mais nisso, o que é um jeito de falar.', '{k} perguntou se podia responder outro dia. Já passou outro dia.', '{k} apertou a sua mão com força demais e foi olhar as abelhas do jardim da frente. Não tem abelha no jardim da frente.']) : mudou ? pk('su2', ['Mudou o combinado. {k} sorriu pela metade e guardou o resto para quando for definitivo.', 'Agora é {k}. A família atualizou as apostas no grupo.', 'Você avisou na ceia, entre o arroz e a sobremesa. Alguém passou a farofa com muita força.', '{k} agradeceu e perguntou até quando. Era uma pergunta justa.']) : pk('su', ['Vocês apertaram as mãos por cima do balcão. {1} foi testemunha e chorou no pano de prato.', 'Está combinado. {k} já olhou para o letreiro de um jeito diferente.', '"Um dia isso tudo vai ser seu", você disse. {k} olhou o teto. "Inclusive a goteira?" Inclusive a goteira.']), k), icon: '📝', c: 'good', keep: true }; }) });
  else if (!e.ch) { const nv = G.me.age >= 60 && p.age >= 18 && q !== 'nao'; it.push({ icon: '🔑', t: 'Entregar as chaves', s: nv ? 'Você fica com a cadeira da calçada' : p.age < 18 ? 'Só depois dos 18' : q === 'nao' ? T('{k} não vai pegar', k) : 'Ainda é cedo. Volte aos 60', dis: !nv || !pode, hot: nv && pode, fn: nv ? () => UI().act(async () => { if (!await UI().confirm('Entregar as chaves?', T('{k} abre amanhã. O lucro continua vindo para a casa de vocês, e você passa a mandar só da calçada.', k), 'Entregar', 'Mais um ano', '🔑')) return null; e.ch = pid; foto(e, 'ch', G.year, `${G.me.first} entrega as chaves para ${p.first}.`); B.bond(p, 15); B.stat('hap', 12); B.memory(`Entregou as chaves de ${b.name} para ${p.first}`, '🔑', p.id); return { t: T('Você tirou a chave do chaveiro. Demorou, porque a argola era dura e porque você quis. {k} fechou a mão em volta dela. No dia seguinte você chegou às oito, sentou na cadeira da calçada e pediu um café. Cobraram.', k), icon: '🔑', c: 'good big', confetti: true }; }) : null }); }
  if (e.su === pid && !e.ch) it.push({ icon: '↩️', t: 'Voltar atrás no combinado', s: 'Ninguém assinou nada', fn: () => UI().act(() => { delete e.su; B.bond(p, -8); return { t: T('Você disse que ia pensar melhor. {k} disse "claro". Foi um "claro" escuro.', k), icon: '↩️' }; }) });
  return { title: p.first, top: `<div class="prof"><div class="pa">${B.avatar(p)}</div><div><h4>${esc(p.first)}</h4><p>${esc(B.relName(p))} · ${B.anos(p.age)}</p><p>${sabeQuer(G, p) ? esc(T('Quer a loja? ' + cap(X.DEV[q]), k)) : 'Ainda nem pensa nisso'}</p></div></div><p class="em-dica">${sabeQuer(G, p) ? esc(T(um(rnd(p.id + 'fr'), X.QUER[q]), k)) : ''}</p>`, items: it };
};
const conversa = async (uid, pid) => {
  const G = B.G, b = acha(G, uid), p = G.npcs.find(x => x.id === pid); if (!b || !p) return; const e = EM.e(G, b), k = kv(G, b, e, p);
  if (!B.limit('em_cv' + pid, 1)) return UI().act(() => ({ t: T('Vocês já conversaram sobre isso este ano. {k} mudou de assunto com muita habilidade.', k), icon: '💬' }));
  const faz = m => () => { const q = quer(G, p), dentro = e.eq.find(s => s.i === pid), t = T(pk('cv' + m + q, X.CONV[m][1][q]), k); let nq = q; if (m === 'ouvir') { B.bond(p, 7); if (q === 'talvez' && dentro && B.chance(0.5)) nq = 'sim'; } if (m === 'contar') { B.bond(p, 4); if (q === 'talvez' && B.chance(0.4)) nq = 'sim'; if (q === 'nao' && dentro && B.chance(0.2)) nq = 'talvez'; } if (m === 'forca') { B.bond(p, q === 'sim' ? 2 : -7); if (q === 'talvez') nq = B.chance(0.5) ? 'sim' : 'nao'; } guardaQ(G, p, nq); B.stat('hap', m === 'forca' && q === 'nao' ? -3 : 3); linha(t, '', b.name); return { t, nolog: true, av: p, title: p.first }; };
  await UI().modal({ av: p, title: p.first, text: T(pk('cv', ['Vocês ficaram até mais tarde, lavando copo. É uma boa hora para falar do futuro {dL}.', 'Fecharam a porta, sobraram duas cadeiras para fora. {k} sentou numa. Você, na outra.', '{k} estava contando moedas com você. Parou numa pilha de dez e perguntou: "E depois?"']), k), choices: ['ouvir', 'contar', 'forca'].map(m => ({ t: T(X.CONV[m][0], k), cls: 'primary', fx: faz(m) })) });
  UI().render(); UI().refresh(); B.save();
};
EM.conversa = conversa;

// ======================================================================
// O ANO
// ======================================================================
let antes = null;
B.on('year', G => { // antes do balanço: as escolhas do ano que passou viram movimento
  antes = null; if (!G.biz || (!G.biz.length && !G.em)) return; const s = st(G);
  for (const u of Object.keys(s.b)) if (!acha(G, u)) { const e = s.b[u]; if (e.nm0) paraHistoria(G, { uid: u, name: e.nm0, k: e.k0 }, e, 'v'); else delete s.b[u]; } // vendido por outra parte do jogo
  for (const b of G.biz) { const e = EM.e(G, b); e.nm0 = b.name; e.k0 = b.k; if (e.nd || e.fs) { b.mkt = (b.mkt || 0) + B.clamp((e.fs || 0) - 1.2 * (e.nd || 0), -18, 18) * 0.002; e.fs = 0; e.nd = 0; } }
  antes = G.biz.slice();
}, 71);
const CH = ['{n}: {h} trocou uma lâmpada sem te avisar. Você reparou da calçada e não falou nada até o almoço.', '{n}: você deu três ordens da cadeira da calçada. {h} cumpriu uma, para te deixar feliz.', '{n}: perguntaram quem manda. {h} apontou para você. Você apontou para {h}.', '{n}: {h} errou uma conta que você também errava. Você riu tanto que teve de sentar. Já estava [sentado|sentada].'];
const SAIU = ['{1} foi embora de {n} para morar perto da filha. Deixou o avental com cheiro de sabão e um bilhete com a senha do estoque.', '{1} passou num concurso e saiu {dL}. Estudava no balcão, em voz baixa. Todo mundo aqui sabe a Constituição.', '{1} deixou {n} para abrir um canal de vídeos sobre sacolas. Já tem mais inscritos do que a loja tem clientes.'];
const LADO = n => [n.g === 'f' ? 'Cantinho da ' + n.n : 'Cantinho do ' + n.n, n.g === 'f' ? 'Espaço da ' + n.n : 'Espaço do ' + n.n, 'Aqui do Lado', 'A Porta 2', 'Outra Coisa', 'Sem Chefe'];
B.on('year', G => {
  const s = G.em; if (!s || G.dead) return; const L = [], ano = G.year;
  if (antes) for (const b of antes) if (!G.biz.includes(b)) { // fechou no balanço
    const e = EM.e(G, b), k = { G, b, e, s1: e.eq.slice().sort((x, y) => x.y - y.y)[0] };
    L.push({ p: 9, c: 3, f: () => ({ t: T(pk('fech', X.FECHOU), k) + ' ' + pk('lic', X.LICAO) }) }); if (B.stat) B.stat('int', 2); paraHistoria(G, b, e, 'f');
  }
  antes = null;
  for (const b of G.biz) {
    const e = EM.e(G, b), t = tipoDe(b), R = ramo(b), id = ano - e.y, k0 = { G, b, e }, visto = e.ul && ano - e.ul <= 4, longe = !donoPresente(G, e), m = Math.max(-1, Math.min(2.4, (b.profit || 0) / tipico(b)));
    e.fa = Math.round(B.clamp(e.fa + (B.clamp(36 + 17 * m, 6, 92) - e.fa) * 0.3 + B.rand(-3, 3))); e.d = undefined;
    // equipe
    sincroniza(G, e);
    for (const x of e.eq.slice()) {
      if (x.i) { const p = parente(G, x); if (!p || !p.alive || (p.age > 78)) { sai(G, b, e, x); continue; } if (p.rel === 'ex' || p.rel === 'excon') { sai(G, b, e, x); continue; } }
      else x.a++;
      x.m = Math.round(B.clamp(x.m + (62 - x.m) * 0.2 + B.rand(-4, 4))); if (x.i) continue;
      const k = { G, b, e, s1: x }, casa = ano - x.y;
      if (x.a >= 71 && B.chance(0.4)) { L.push({ p: 4, c: 2, f: T('{n}: {1} se aposentou, com bolo e relógio. No dia seguinte, às oito, sentou como freguês e reclamou do serviço.', k) }); if (visto) foto(e, 'ap', ano, T('O último dia de {1}. Voltou no seguinte.', k)); sai(G, b, e, x); continue; }
      if (!e.vz && !x.fx && (x.t === 'cader' || x.m < 40) && casa >= 4 && x.a < 60 && e.eq.length > 1 && B.chance(x.t === 'cader' ? 0.22 : 0.08) && !['fabrica', 'startup', 'banco'].includes(b.k)) { e.vz = { n: x.n, g: x.g, a: x.a, av: x.av, nm: B.pick(LADO(x)), c: (e.c + 3) % 8, y: ano, r: x.m >= 60 ? 1 : 0 }; const k2 = { G, b, e, s1: x }; L.push({ p: 6, c: 3, f: T(B.pick(['{1} pediu demissão de {n} levando um bolo. Na segunda-feira, abriu {V}, na porta do lado.', '{1} saiu de {n}. Na semana seguinte tiraram o tapume da loja vizinha, e lá estava [ele|ela]1, acenando: {V}.']), k2) }); sai(G, b, e, x); continue; }
      if (!x.fx && (x.m < 22 ? B.chance(0.5) : B.chance(0.035)) && casa >= 1 && e.eq.length > 1) { L.push({ p: 3, c: 1, f: T(pk('saiu', SAIU), k) }); sai(G, b, e, x); }
    }
    const quant = 1 + Math.min(3, EM.nv(b, e)); if (e.eq.length < quant && B.chance(0.6)) contrata(G, b, e);
    if (!visto) { const p = parDe(e, 0), q = parDe(e, 1); if (q && B.chance(0.3)) { q[0].st = q[1].st = 2; L.push({ p: 5, c: 2, f: T('{1} e {2}, que se conheceram atrás do balcão de {n}, casaram. A foto oficial tem um extintor.', { G, b, e, s1: q[0], s2: q[1] }) }); } else if (p && B.chance(0.05)) { p[0].nm = p[1].u; p[1].nm = p[0].u; p[0].st = p[1].st = 1; } }
    // loja do lado
    if (e.vz && ano - e.vz.y >= 14 && B.chance(0.12)) { L.push({ p: 3, c: 2, f: T('{V}, a loja do lado de {n}, fechou. {v} veio entregar o açúcar que devia desde a inauguração.', k0) }); delete e.vz; }
    // freguês de sempre
    const fr = e.fr;
    if (!fr) { if (id >= 1 && B.chance(0.6)) chegaFreg(G, b, e); }
    else if (fr.v) { fr.a++; if (!fr.nt && fr.a >= 76 && ano - fr.y >= 8 && B.chance(0.1 + (fr.a - 76) * 0.03)) { fr.v = 0; fr.m = ano; L.push(fr.c >= 2 ? { p: 8, c: 0, f: T(X.FREG[fr.k].a, k0), h: b.name } : { p: 7, c: 3, f: T(X.FREG[fr.k].a, k0), h: b.name }); if (!visto) { fr.q = 'placa'; } } }
    else if (ano - fr.m >= 7 && B.chance(0.25)) { const av = fr.n, nt = EM.neto[fr.k], tx = nt.t; e.fr = { k: fr.k, n: nt.n, g: nt.g, a: B.rand(19, 27), av: enc(B.avGen({ g: nt.g, age: 22 })), y: ano, c: 9, v: 1, nt: av }; if (!e.ftv) e.ftv = { n: fr.n, g: fr.g, a: fr.a, av: fr.av }; L.push({ p: 6, c: fr.c >= 2 ? 0 : 3, f: T(tx, k0), h: b.name }); }
    // aniversários, caminho, chaves
    const M = X.MARCO[id]; if (M) { L.push({ p: id >= 25 ? 9 : 7, c: id >= 25 ? 0 : 3, f: T(longe ? B.freshPick('em_longe', [`${id} anos de {n}. Guardaram para você uma fatia do bolo. Chegou a foto da fatia.`, `{n} fez ${id} anos. Cantaram parabéns por vídeo, com o celular encostado no caixa. Você viu o teto e ouviu tudo.`, `${id} anos de {n}. No discurso, disseram o seu nome certo e o ano errado.`]) : B.pick(M), k0), g: 'good' + (id >= 25 ? ' big' : '') }); foto(e, 'an', ano, `${id} anos de portas abertas.`); if (id >= 25) B.memory(`${b.name} fez ${id} anos`, '🎂'); }
    if (e.cm === 'peq') B.stat('hap', 1);
    const s1 = B.pick(e.eq), k1 = { G, b, e, s1, v: { cid: B.pick(CID), h: e.ch ? nomeId(G, e.ch) : '' } };
    if (G.prison) L.push({ p: 2, c: 2, f: () => T(pk('pr', X.ANO.preso), k1) });
    else if (longe) L.push({ p: 2, c: 2, f: () => T(pk('lg', X.ANO.longe), k1) });
    else if (e.ch && k1.v.h) L.push({ p: 2, c: 2, f: () => T(pk('chv', CH), k1) });
    else if (e.cm === 'franq' && B.chance(0.4)) L.push({ p: 2, c: 2, f: () => T(pk('fq', X.FRANQ), k1) });
    else if (B.chance(0.55)) L.push({ p: 1, c: 1, f: () => T(pk('jt' + s1.t, X.JEITO[s1.t].l), k1), h: b.name });
    else if (B.chance(0.7)) { const q = m > 1.3 ? 'bom' : m < 0 ? 'ruim' : 'nada'; L.push({ p: 1, c: 1, f: () => T(pk('an' + q, X.ANO[q]), k1) }); }
    if (b.rv) L.forEach(x => { if (x.p < 3) x.p = 0; });
  }
  // herança guardada até os 18
  if (s.tu && G.me.age >= 18) { const u = s.tu; delete s.tu; u.b.value = Math.round(u.b.value * G.cpi / u.cpi); u.b.inv = Math.round(u.b.inv * G.cpi / u.cpi); u.b.cost = Math.round(u.b.cost * G.cpi / u.cpi); u.b.yrs += ano - u.y; if (G.biz.length < SP.MAX_BIZ) { G.biz.push(u.b); u.e.fu[u.e.fu.length - 1].y0 = ano; for (const x of u.e.eq) x.a += ano - u.y; s.b[u.b.uid] = u.e; s.pk = u.b.uid; } }
  if (s.pk && !G.prison && !G._queue.some(q => q && q.ev === 'em_chaves')) { if (acha(G, s.pk)) chama(G); else delete s.pk; }
  // no máximo uma linha
  const X1 = L.filter(x => x.p > 0).sort((a, b) => b.p - a.p || Math.random() - 0.5)[0]; if (!X1) return;
  const diz = () => { const r = typeof X1.f === 'function' ? X1.f() : X1.f, t = r && r.t ? r.t : r; linha(t, X1.g || '', X1.h); };
  const certo = X1.p >= 4 && ano - (s.lz || 0) >= 6; if (certo) s.lz = ano; // de tempos em tempos, a notícia importante sai de qualquer jeito
  if (X1.c && !certo) B.cor({ k: 'em_ano', p: X1.c, fn: diz }); else diz();
}, 73);
// quem aparece anos depois na mesma cadeira
EM.neto = X.FREG.map(f => { const n = f.nt || ['', '']; return { t: n[0], n: n[1], g: n[2] || 'f' }; });

// ======================================================================
// PASSAR ADIANTE
// ======================================================================
const chama = G => { const d = B.EVENTS.find(x => x.id === 'em_chaves'); if (d) B.fireEvent(d, true); };
B.on('newLife', (G, legado, old) => {
  if (!legado || !old || !Array.isArray(old.biz) || !old.biz.length && !(old.em && old.em.h && old.em.h.length)) return;
  const kid = old.npcs.find(p => p.av === G.me.av && p.first === G.me.first) || {}, os = old.em || {}, s = st(G);
  s.h = (os.h || []).slice(-3).map(h => { h = JSON.parse(JSON.stringify(h)); return h; }); s.us = (os.us || []).slice(-60); if (os.tu) delete s.tu;
  const L = old.biz.slice().filter(b => !b.rv).sort((a, b) => b.value - a.value); let prim = null, ir = '';
  for (const b0 of L) {
    const e0 = (os.b || {})[b0.uid] ? JSON.parse(JSON.stringify(os.b[b0.uid])) : nasce(G, b0, { dono: old.me }), pai = e0.fu[e0.fu.length - 1]; pai.y1 = old.year; pai.av = enc(old.me.av) || pai.av;
    const b = Object.assign({}, b0, { mkt: 0 }), irmao = e0.su && e0.su !== kid.id ? old.npcs.find(p => p.id === e0.su && p.alive) : null;
    if (irmao) { paraHistoria(G, b, e0, 'i', irmao.first); ir = ir || `${b.name} ficou com ${irmao.first}, como estava combinado. Lá dentro tem uma cadeira com o seu nome.`; continue; }
    const pede = b.value * 0.9, tem = (Math.max(0, G.money) + (G.kidSave || 0)) * 0.92, parte = pede > 0 ? Math.min(1, tem / pede) : 0;
    if (parte < 0.25 || G.biz.length >= SP.MAX_BIZ || (s.tu && G.me.age < 18) || G.royal) { paraHistoria(G, b, e0, 'v'); continue; }
    let paga = Math.round(Math.min(tem, pede)); const virou = paga; if (G.kidSave) { const x = Math.min(G.kidSave, paga); G.kidSave -= x; paga -= x; } G.money = Math.max(0, Math.round(G.money - paga));
    if (parte < 1) { b.value = Math.round(b.value * parte); b.cost = Math.round(b.cost * parte); b.profit = Math.round((b.profit || 0) * parte); e0.pc = (e0.pc || 1) * parte; }
    b.inv = Math.round(b.value * 0.9);
    Object.assign(e0, { g: (e0.g || 1) + 1, bn: 0, fs: 0, nd: 0, dy: 0, ul: 0 }); delete e0.d; delete e0.su; delete e0.ch;
    e0.eq = e0.eq.filter(x => { if (!x.i) return true; if (x.i === kid.id) return false; const p = G.npcs.find(z => z.id === x.i); return !!(p && p.alive && p.age < 75); });
    const eu2 = eu(G); eu2.y0 = old.year; e0.fu.push(eu2); if (e0.fu.length > 6) e0.fu.splice(1, 1);
    if (e0.sg && !e0.sg.p) { e0.sg.y0 = e0.sg.y0 || e0.sg.y; if (e0.sg.q === kid.id) delete e0.sg.q; else { e0.sg.p = 1; e0.sg.d = old.me.first; } }
    if (!e0.eq.length) contrata(G, b, e0);
    if (G.me.age < 18) { s.tu = { b, e: e0, cpi: G.cpi, y: G.year }; B.log(`${b.name} ficou guardad${ramo(b).g === 'f' ? 'a' : 'o'} para você. ${e0.eq[0].n} abre a porta todo dia até você fazer 18.${virou > B.price(20000) ? ` Da sua herança, ${B.fmt(virou)} estão ali dentro, em forma de balcão.` : ''}`, ''); continue; }
    G.biz.push(b); s.b[b.uid] = e0; prim = prim || b;
  }
  if (!prim && ir) B.log(ir, '');
  if (prim) { s.pk = prim.uid; const parte = prim.inv; B.log(`Da herança, ${B.fmt(parte)} não vieram em dinheiro. Vieram em forma de ${prim.name}, com porta, letreiro e gente dentro.`, ''); chama(G); }
}, 96);

const falasChave = (G, b, e) => {
  const k = { G, b, e }, q = e.eq.filter(s => !s.i).sort((x, y) => x.y - y.y)[0], P = [], ant = e.fu[e.fu.length - 2] || e.fu[0], anos = G.year - (ant.y0 || e.y); k.s1 = q; k.v = { Q: q ? q.n : '' };
  const muito = q && G.year - q.y >= 3; let a = pk('chA', muito ? X.CHAVE.abre : X.CHAVE.abre0); if (/^"?.*Ela ainda abria/.test(a)) a = a.replace('"Ela ainda abria', '"Essa porta ainda abre'); P.push(T(a, k));
  P.push(T([pk('chD', X.CHAVE.dentro), G.year - G.birthYear < 60 && G.me.age - (G.year - e.y) < 12 ? pk('chC', X.CHAVE.crianca) : ''].filter(Boolean).join(' '), k));
  const fr = e.fr; if (fr && fr.v && !fr.nt) P.push(T(pk('chF', X.CHAVE.freg), k)); else if (fr && !fr.v && fr.q === 'placa') P.push(T(X.CHAVE.vazia[0], k));
  const bl = e.bl ? T(pk('chP', X.CHAVE.papel), k) : T(pk('chS', X.CHAVE.sempapel), k);
  return { P, bl, bi: e.bl || '', de: ant.n, anos };
};
B.ev({ id: 'em_chaves', p: 0, once: false, min: 16, max: 130, icon: '🔑', dx: 'As chaves da empresa', title: 'As chaves',
  setup: G => { const s = st(G), b = acha(G, s.pk); if (!b) return null; const e = EM.e(G, b), f = falasChave(G, b, e); return { u: b.uid, f }; },
  text: (G, c) => c.f.P.concat([c.f.bl + (c.f.bi ? ' “' + c.f.bi + '”' : '')]).join(' '),
  choices: [
    { t: X.FICA[0], cls: 'primary', fx: (G, c) => { const b = acha(G, c.u); delete st(G).pk; if (!b) return { t: 'A porta já tinha outro dono.' }; const e = EM.e(G, b); delete e.bl0; if (e.bl) { e.bl0 = e.bl; delete e.bl; } foto(e, 'ch', G.year, `${G.me.first} vira a chave.`); B.stat('hap', 8); B.memory(`Assumiu ${b.name}, ${ramo(b).g === 'f' ? 'a' : 'o'} ${ramo(b).l} da família`, '🔑'); return { t: T(pk('fica', X.FICA[1]), { G, b, e }), icon: '🔑', c: 'good big' }; } },
    { t: X.VENDE[0], fx: (G, c) => { const b = acha(G, c.u); delete st(G).pk; if (!b) return { t: 'A porta já tinha outro dono.' }; const e = EM.e(G, b), v = Math.round(b.value * 0.9), t = T(pk('vend', X.VENDE[1]), { G, b, e }); G.biz = G.biz.filter(x => x !== b); B.money(v); paraHistoria(G, b, e, 'v'); B.memory(`Vendeu ${b.name}, ${ramo(b).g === 'f' ? 'a' : 'o'} ${ramo(b).l} da família`, '🔑'); return { t: `${t} Entraram ${B.fmt(v)}.`, icon: '🔑' }; } }
  ] });
// a cena das chaves vem com a fachada e o bilhete; sem isso (popup refeito de um save), vale o texto corrido
const pop0 = B.popup;
B.popup = function (d) {
  try { const G = B.G, c = d && d.ev === 'em_chaves' && d.ctx, b = c && acha(G, c.u); if (b && c.f && !d.html) { const f = c.f; d.icon = ''; d.title = b.name; d.html = `<div class="em-pal em-chv">${EM.fachada(G, b)}</div>${f.P.map(p => `<p>${esc(p)}</p>`).join('')}<p>${esc(f.bl)}</p>${f.bi ? `<div class="em-bi">${esc(f.bi)}<small>${esc(f.de)}</small></div>` : ''}`; } } catch (e) { console.error('empresa chaves', e); }
  return pop0.apply(this, arguments);
};
// o filho adolescente e o balcão, uma vez na vida
const nossa = G => (G.biz || []).filter(b => !b.rv && b.yrs >= 3).sort((a, b) => b.yrs - a.yrs)[0];
const adol = G => B.kids().find(p => p.age >= 15 && p.age <= 19 && !p.away);
B.ev({ id: 'em_filho', p: 0.16, min: 33, max: 85, icon: '🧒', title: (G, c) => c.p.first,
  cond: G => !!nossa(G) && !!adol(G) && !B.away() && !(G.em && G.em.sv && G.em.sv[adol(G).id]),
  setup: G => { const b = nossa(G), p = adol(G); return b && p ? { p, u: b.uid } : null; },
  text: (G, c) => { const b = acha(G, c.u) || nossa(G); if (!b) return `${c.p.first} quer falar com você.`; const q = quer(G, c.p); return T({ sim: '{k} apareceu {nL} depois da aula, vestiu um avental que dava duas voltas e perguntou: "Onde eu fico?"', muda: '{k} passou a semana desenhando. Chegou {nL} com um letreiro novo no papel, uma cor nova e outro nome. "É só uma ideia", falou, com 40 páginas na mão.', talvez: 'Perguntaram a {k}, no balcão, se um dia tudo isso vai ser {dele}. {k} olhou para você, olhou para a loja e disse: "Boa pergunta".', nao: '{k} ajudou a fechar a loja, varreu tudo e ficou parad[o|a]k com a vassoura. "Se eu não quiser isso aqui, você fica triste?"' }[q].replace('[o|a]k', B.gp(c.p, 'o', 'a')), kv(G, b, EM.e(G, b), c.p)); },
  choices: [
    { t: 'Puxar uma cadeira e ouvir', cls: 'primary', fx: (G, c) => { const b = acha(G, c.u) || nossa(G); if (!b) return null; const e = EM.e(G, b), q = quer(G, c.p); guardaQ(G, c.p, q); B.bond(c.p, 9); B.stat('hap', 4); return { t: T({ sim: 'Você mostrou o caixa, o estoque e o jeito certo de empurrar a porta. {k} anotou tudo na mão. Na sexta ainda não tinha lavado.', muda: 'Você leu as 40 páginas. A página 12 era boa. {k} viu você marcar a página 12 e não dormiu.', talvez: '"Não precisa saber agora", você disse. {k} soltou o ar. Vocês comeram em pé, falando de outra coisa.', nao: '"Um pouco", você disse. "E passa." {k} te abraçou com a vassoura no meio.' }[q], kv(G, b, e, c.p)), c: 'good' }; } },
    { t: 'Fazer uma piada e seguir', fx: (G, c) => { const b = acha(G, c.u) || nossa(G); if (!b) return null; guardaQ(G, c.p, quer(G, c.p)); B.bond(c.p, -1); return { t: T('{k} riu. Depois ficou olhando o letreiro um tempo, com a cabeça de lado.', kv(G, b, EM.e(G, b), c.p)) }; } }
  ] });

// ======================================================================
// DESPEDIDA: o negócio na tela de morte
// ======================================================================
B.DEATH.push({ id: 'em', order: 47, html: G => {
  try {
    const b = (G.biz || []).filter(x => !x.rv && (x.yrs >= 5 || (G.em && G.em.b && G.em.b[x.uid] && G.em.b[x.uid].fu.length > 1))).sort((x, y) => y.yrs - x.yrs)[0]; if (!b) return '';
    const e = EM.e(G, b), id = G.year - e.y, su = e.su && nomeId(G, e.su), k = { G, b, e };
    return `<div class="em-dx"><div class="em-pal">${EM.fachada(G, b)}</div><p>${esc(T(su ? `{n} abre amanhã, na hora de sempre. Quem vira a chave é ${su}.` : B.kids().length ? '{n} amanheceu com a porta meio aberta. A chave está na família.' : '{n} amanheceu com um papel na porta, assinado por todo mundo da rua, um por linha.', k))}</p><small>${id ? `${B.anos(id)} de portas abertas` : ''}${e.fu.length > 1 ? ` · ${e.fu.length} gerações` : ''}</small></div>`;
  } catch (er) { console.error('empresa fim', er); return ''; }
} });

// ======================================================================
// SALVAR EM IMAGEM
// ======================================================================
EM.salvar = async uid => {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return; const G = B.G, b = acha(G, uid); if (!b) return;
  try {
    const svg = EM.fachada(G, b).replace('<svg ', '<svg width="1080" height="660" '), im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 780; const c = cv.getContext('2d'), e = EM.e(G, b);
    c.fillStyle = '#1e1b2e'; c.fillRect(0, 0, 1080, 780); c.drawImage(im, 0, 0, 1080, 660); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '600 46px Fredoka, Nunito, sans-serif'; c.fillText(b.name, 540, 718, 1000); c.fillStyle = '#ffc83d'; c.font = '600 31px Fredoka, Nunito, sans-serif'; c.fillText(`${G.year > e.y ? 'desde ' + e.y : 'abriu em ' + e.y}${e.fu.length > 1 ? ' · ' + e.fu.length + ' gerações' : ''} · ${B.MARCA}`, 540, 758, 1000);
    const url = cv.toDataURL('image/png'), nome = 'bobolife-' + (b.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'loja') + '.png'; let file = null;
    try { const bl = await new Promise(r => cv.toBlob(r, 'image/png')); if (bl) { file = new File([bl], nome, { type: 'image/png' }); const a = document.createElement('a'), u = URL.createObjectURL(bl); a.href = u; a.download = nome; a.rel = 'noopener'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 8000); } } catch (er) { file = null; }
    let pode = false; try { pode = !!(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (er) { pode = false; }
    const i = await UI().modal({ icon: '', title: b.name, html: `<img class="em-img" src="${url}" alt="${esc(EM.alt(G, b, e))}"><p>${file ? 'Se o download não começou, segure o dedo na imagem para salvar.' : 'Segure o dedo na imagem para salvar.'}</p>`, choices: (pode ? [{ t: 'Mandar para alguém', cls: 'primary' }] : []).concat([{ t: 'Fechar' }]) });
    if (pode && i === 0) try { await navigator.share({ files: [file], text: B.convida(`🏪 ${b.name}. Esta loja foi minha.`) }); } catch (er) { }
  } catch (er) { console.error('empresa imagem', er); UI().toast('Não consegui gerar a imagem.', '⚠️'); }
};

// ======================================================================
// ESTILO
// ======================================================================
B.css(`
.em-fa{display:block;width:100%;height:auto}
.em-pal{border:2px solid var(--ink);border-radius:18px;overflow:hidden;background:#cfe9f7;margin:2px 0 8px}
.em-chv{height:152px;display:flex;align-items:center}
.em-fixo{position:sticky;top:-2px;z-index:3;box-shadow:0 8px 14px -10px rgba(0,0,0,.45)}
.em-sub{margin:0 4px 6px;color:var(--tx2);font-size:14px;font-weight:700;text-align:center}
.em-dica{margin:4px 6px 8px;color:var(--tx2);font-size:14px;line-height:1.35}
.em-chs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0 2px}
.em-ch{font-size:13px;font-weight:800;padding:4px 10px;border-radius:99px;background:var(--bg2);border:1px solid var(--line);color:var(--tx)}
.em-ch.g{color:var(--good)}.em-ch.r{color:var(--bad)}
.em-nome{display:flex;gap:8px;margin-top:4px}
.em-nb{flex:1;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:50px;padding:8px 14px;border-radius:15px;background:var(--card);border:2px solid var(--line);font:600 19px/1.15 var(--f-t);text-align:left}
.em-dado{width:54px;min-height:50px;border-radius:15px;background:var(--sun);font-size:24px;border:2px solid var(--ink)}
.em-cs{display:flex;flex-wrap:wrap;gap:7px;margin:2px 0 4px}
.em-c{min-height:42px;padding:7px 13px;border-radius:99px;background:var(--card);border:2px solid var(--line);font-weight:800;font-size:14px;line-height:1.15;text-align:left}
.em-c.on{border-color:light-dark(var(--ink),var(--sun));background:var(--sun);color:#1e1b2e}
.em-cs .em-cor{flex:1;max-width:44px;height:42px;border-radius:13px;border:2px solid var(--line)}
.em-cor.on{border-color:var(--ink);box-shadow:0 0 0 3px var(--sun)}
.row.em-r{padding:8px;gap:11px}
.row.em-r .ri{width:112px;height:69px;border-radius:11px;border:1.5px solid var(--ink)}
.row.em-r .ri svg{width:112px;height:69px}
.row.em-d .rt small{white-space:normal}
.row.em-d.ok .ri{color:var(--good);font-weight:900}
.row.em-d.ok .rt b{font-size:14.5px}
.em-eq{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:2px 0 8px}
.em-eq button{display:flex;flex-direction:column;align-items:center;padding:6px 0 4px;border-radius:14px;min-width:0}
.em-eq .em-av{position:relative;width:54px;height:54px;border-radius:50%;background:var(--bg2);display:grid;place-items:center;font:600 26px var(--f-t);color:var(--tx2);border:2px solid var(--line)}
.em-eq .em-av .av{width:100%;height:100%;border-radius:50%;overflow:hidden}
.em-eq .em-av i{position:absolute;right:-5px;bottom:-4px;font-size:17px;font-style:normal;line-height:1}
.em-eq b{font-size:13px;line-height:1.2;margin-top:5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.em-eq small{font-size:11px;line-height:1.15;color:var(--tx2);font-weight:700;text-align:center;overflow-wrap:anywhere}
.em-eq .mais .em-av{border-style:dashed}
.em-fala{margin:4px 2px 8px;padding:11px 14px;border-radius:4px 16px 16px 16px;background:var(--bg2);border:1px solid var(--line);font-weight:700;line-height:1.35}
.em-tres{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin:2px 0 6px}
.em-tres .av{width:58px;height:58px;margin:0 auto;display:block}
.em-tres b{display:block;font-size:14.5px;line-height:1.2}.em-tres small{display:block;font-size:12px;line-height:1.25;color:var(--tx2);font-weight:600;margin-top:3px}
.em-parede{background:var(--em,#ffe9c9);background-image:repeating-linear-gradient(90deg,rgba(30,27,46,.045) 0 2px,transparent 2px 22px);border:2px solid var(--ink);border-radius:18px;padding:14px 10px 16px;color:#1e1b2e;box-shadow:inset 0 -12px 0 rgba(120,80,40,.32)}
.em-placa{width:max-content;max-width:94%;margin:0 auto 14px;padding:7px 18px;text-align:center;border-radius:7px;background:#f6f1e4;border:2px solid #1e1b2e;box-shadow:0 2px 0 rgba(0,0,0,.25)}
.em-placa small{display:block;font-size:12px;font-weight:800;line-height:1.2}.em-placa b{font:600 21px/1.1 var(--f-t)}
.em-placa.ouro{background:linear-gradient(180deg,#ffe28a,#f0b93a)}
.em-qs{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:12px 10px}
.em-q{margin:0;width:calc(50% - 8px);max-width:158px;background:#fff;padding:6px 6px 7px;border:1.5px solid #1e1b2e;box-shadow:0 3px 6px rgba(0,0,0,.22);transform:rotate(var(--r,0deg))}
.em-q.fund{width:74%;max-width:230px;border:5px solid #a9743c;outline:1.5px solid #1e1b2e;transform:none}
.em-q.dono{border:4px solid #a9743c;outline:1.5px solid #1e1b2e}
.em-qi{overflow:hidden;background:#eee}.em-qi svg{display:block;width:100%;height:auto}
.em-q figcaption{font-size:12px;line-height:1.25;font-weight:700;text-align:center;margin-top:5px;color:#3a3650}.em-q figcaption b{color:#1e1b2e;white-space:nowrap}
.em-ro{display:flex;justify-content:center;align-items:flex-end;aspect-ratio:90/66;overflow:hidden}
.em-ro span{width:62%;margin:0 -9%;position:relative}.em-ro span:only-child{width:72%}.em-ro .av{display:block;width:100%;height:auto}
.em-cartaz{margin:4px auto 10px;padding:18px 14px;text-align:center;font:600 22px/1.2 var(--f-t);background:#fff8e2;color:#1e1b2e;border:2px solid #1e1b2e;border-radius:6px;transform:rotate(-1deg)}
.em-cartaz small{display:block;font-size:13px;margin-top:5px;font-weight:500}
.em-rec{margin:4px 0 12px;padding:16px 14px 14px;text-align:center;background:#fffdf0;color:#1e1b2e;border:2px dashed #1e1b2e;border-radius:12px}
.em-rec small,.em-rec span{display:block;font-size:13px;font-weight:700;color:#6c6879}.em-rec b{display:block;font:600 21px/1.35 var(--f-t);margin:8px 0}
.em-bi{margin:6px auto 10px;padding:14px 16px;background:#fffdf0;color:#1e1b2e;border:1.5px solid #1e1b2e;border-radius:3px;transform:rotate(-1.2deg);font:italic 600 17px/1.4 Georgia,serif;text-align:center;background-image:linear-gradient(0deg,transparent 49.5%,rgba(30,27,46,.09) 50%,transparent 50.5%),linear-gradient(90deg,transparent 49.7%,rgba(30,27,46,.09) 50%,transparent 50.3%)}
.em-bi small{display:block;margin-top:6px;font-size:14px}
.em-dx{text-align:center;margin:12px 0}.em-dx p{margin:4px 6px;font-weight:700}.em-dx small{opacity:.8;font-weight:700}
.em-img{display:block;width:100%;border-radius:10px;border:2px solid var(--ink)}
.m-x .em-pal{margin-top:0}.m-x .em-chs{margin-top:8px}
`);
})();
