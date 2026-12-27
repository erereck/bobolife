/* BoboLife — fama (prefixo fa_, estado G.fa): o preço da fama. Gente em volta dela que envelhece junto, os boatos que cobram anos depois,
   a curva inteira (a primeira vez na rua, o auge, o ano em que ninguém pediu foto, a volta), quem foi famoso na infância e o caderno do fã nº 1.
   Textos em fama_txt.js. Carrega depois dos pacotes de carreira, de longas, saga e casal; antes de ese.js.

   · Popups: nenhum a mais. Uma cena só sai no lugar de um popup morno do dia a dia (MORNO), que não combina com quem é famoso.
     A pasta dos 18 anos de quem trabalhou na infância é a única exceção: sai uma vez, e só nessas vidas.
   · Linhas: ocupam a vaga da frase genérica de fame.js ou disputam o espaço da cor. Sorteio próprio (semSorte): as outras contas do ano não mudam.

   G.fa = { r: semente, y0: ano em que começou, px/pxY: auge, cs: [carreiras], of: cargo, m: { rua, ze, vo: anos dos marcos }, lk: { linha: ano }, gp: { grupo: ano },
     fn: fã { n, g, b, c, co, y, p, k, av }, sa/sm/sf: o sanduíche, as: assessoria { n, g, b, y0, f, av }, fo: fotografia do portão { n, g, b, y0, e, av, f }, ev: envelope,
     pd: padeiro { e, y }, pl: boato plantado { k, y }, bo: [{ k, v, e, y, p, n, q, pt }], ht: nome de hotel { i, y }, et: ano da estátua, pa: { id, y },
     pq: [[gesto, ano]], mi: infância { y0, a0, q, v }, cg: caderno (1 com você, 2 voltou para a última linha), cy: ano em que veio, cl: as linhas que você leu, ly/py: última linha e última cena } */
'use strict';
(function () {
const B = window.B, FA = B && B.sys && B.sys.fama, X = FA && FA.X;
if (!X) return;
const SP = B.sys.special, esc = s => B.esc(s), cap = s => B.cap(s), g2 = X.g2;
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');

// ======================================================================
// ESTADO E SORTEIO PRÓPRIO
// ======================================================================
const st = G => {
  const s = G.fa && typeof G.fa === 'object' ? G.fa : (G.fa = {});
  if (!(s.r >= 0)) s.r = hash(G.me.first + ':' + G.birthYear + ':fama:' + G.year);
  for (const k of ['cs', 'bo', 'pq']) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of ['m', 'lk', 'gp']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  return s;
};
FA.st = st;
let dentro = false;
const semSorte = fn => {
  const G = B.G; if (dentro || !G || !G.fa) return fn();
  const s = st(G), r0 = Math.random; let a = s.r;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  dentro = true;
  try { return fn(); } finally { Math.random = r0; dentro = false; s.r = a >>> 0; }
};
const frase = (k, L) => B.freshPick('fa_' + k, L);

// ======================================================================
// GENTE
// ======================================================================
const vale = G => !!(G && G.me && !G.dead && !G.prison && !G.royal && !B.away());
const tem = G => !!(G && G.fa && G.fa.y0);
// gente daqui também tem dono de nome: amigo novo não nasce com o nome do fã
const taken0 = B.takenNames;
B.takenNames = function (todos) { const s = taken0.apply(this, arguments), z = B.G && B.G.fa; if (z) for (const k of ['fn', 'as', 'fo']) if (z[k] && z[k].n) s.add(z[k].n); return s; };
const alguem = (G, g) => { const s = B.takenNames(true); g = g || (B.chance(0.5) ? 'm' : 'f'); let n = B.firstName(g, G.country); for (let i = 0; i < 90 && s.has(n); i++) n = B.firstName(g, G.country); return { n, g }; };
const pes = (p, G) => p && { n: p.n, g: p.g, o: g2(p, 'o', 'a'), u: g2(p, 'um', 'uma'), e: g2(p, 'ele', 'ela'), E: g2(p, 'Ele', 'Ela'), d: g2(p, 'dele', 'dela'), i: Math.max(1, G.year - p.b) };
const agenda = G => { const L = B.sys.longas; try { return L && L.agenda ? L.agenda(G) : null; } catch (e) { return null; } };
// quem apaga incêndio: a pessoa da agenda, quando já existe (longas.js); senão, a daqui
const quem = G => { const a = agenda(G); if (a) return a; const z = G.fa && G.fa.as; return z && !z.f ? z : null; };
// a cara sai do nome: quem abre a tela e fecha o jogo sem passar o ano encontra a mesma pessoa na volta
const cara = (p, extra) => {
  if (p.av) return p.av; const r0 = Math.random; let v;
  try { Math.random = B.cartaz.semente('fa' + p.n + p.b); v = B.avGen(); } finally { Math.random = r0; }
  return (p.av = Object.assign({ skin: v.skin, hair: v.hair, style: v.style, eye: v.eye }, extra || {}));
};
const rosto = (p, G, a) => { try { return B.avatar({ id: 'fa' + p.n + p.b, first: p.n, g: p.g, age: a || Math.max(1, G.year - p.b), av: cara(p), alive: true }); } catch (e) { return ''; } };
const seu = p => `${g2(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${p.first}`;
const doSeu = p => `${g2(p, 'do seu', 'da sua')} ${B.relName(p).toLowerCase()} ${p.first}`;
const PERTO = ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'melhoramigo', 'namorado', 'noivo', 'avo', 'neto', 'padrasto', 'pet'];
const luto = G => G.npcs.some(p => p && !p.alive && p.deathYear === G.year && PERTO.includes(p.rel));
const crianca = (a, b) => { const L = B.kids().filter(k => !k.away && k.age >= a && k.age <= b); return L.length ? B.pick(L) : null; };
// quem cria: pais vivos, senão avós
const cria = () => { let L = B.parents().filter(p => !p.away); if (L.length) return { t: L.length > 1 ? (L.every(p => p.g === 'f') ? 'suas mães' : 'seus pais') : L[0].g === 'f' ? 'sua mãe' : 'seu pai', pl: L.length > 1, b: L.reduce((s, p) => s + (p.bond ?? 50), 0) / L.length, g: L.every(p => p.g === 'f') ? 'f' : 'm' }; L = B.npcs('avo'); if (L.length) return { t: L.length > 1 ? (L.every(p => p.g === 'f') ? 'suas avós' : 'seus avós') : L[0].g === 'f' ? 'sua avó' : 'seu avô', pl: L.length > 1, b: L.reduce((s, p) => s + (p.bond ?? 50), 0) / L.length, g: L.every(p => p.g === 'f') ? 'f' : 'm' }; return { t: 'quem cuida de você', pl: false, b: 60, g: 'm' }; };

// ---------- as carreiras, do jeito que a rua lembra ----------
const carreiras = G => {
  const c = G.career || {}, L = [];
  if (c.fb && (c.fb.stage === 'pro' || c.fb.stage === 'aposentado')) L.push('fb');
  if (c.music) { if (c.music.kid) L.push('mk'); else if ((c.music.fans || 0) >= 30000) L.push('mu'); }
  if (c.act && c.act.lvl >= 2) L.push('cn');
  if (c.pol && c.pol.office) L.push('pl');
  if (G.tube && (G.tube.subs || 0) >= 100000) L.push('tb');
  if (G.flags && G.flags.bbbWin) L.push('rb');
  if (G.ob && Array.isArray(G.ob.jg) && G.ob.jg.length) L.push('ob');
  return L;
};
const obras = G => { try { return B.sys.cinema.obras(G); } catch (e) { return []; } };
const ativa = (G, k) => { const c = G.career || {}; return k === 'fb' ? !!(c.fb && c.fb.stage === 'pro') : k === 'mu' ? !!(c.music && !c.music.kid && (c.music.fans || 0) >= 30000 && G.me.age < 78) : k === 'mk' ? !!(c.music && c.music.kid) : k === 'pl' ? !!(c.pol && c.pol.office) : k === 'tb' ? !!G.tube : k === 'cn' ? obras(G).some(o => o.ano >= G.year - 4) : k === 'ob' ? G.me.age < 38 : true; };
const epi = (G, s) => {
  let L = s.cs.slice(); if (L.includes('mu')) L = L.filter(k => k !== 'mk'); if (!L.length && G.social) L = ['re'];
  if (L.length > 4 && L.includes('pl')) L = L.filter(k => k !== 'pl').slice(0, 3).concat('pl');
  const cx = G.cx || {}, hu = G.hu || {}, tv = G.tw && G.tw.s, q = cx.yt >= 3 ? (cx.on ? 'é do circo' : 'era do circo') : hu.es ? 'conta a própria vida no palco' : tv && tv.ed >= 1 ? (tv.off ? 'tinha um programa' : 'tem um programa') : '';
  if (q && !s.cs.length) return `${B.g('aquele', 'aquela')} que ${q}`;
  if (!L.length) return 'alguém que todo mundo conhece sem saber de onde';
  const x = { s, nov: L.includes('cn') && obras(G).some(o => /novela/i.test(o.v)) };
  return `${B.g('aquele', 'aquela')} que ${lista(L.slice(0, 4).map(k => X.VB[k](x)[ativa(G, k) && (k !== 'pl' || G.career.pol.office === s.of) ? 0 : 1]))}`;
};
FA.epi = G => epi(G, st(G));
const tipo = (G, s) => (s.cs.length ? s.cs.find(k => k !== 'mk') || s.cs[0] : G.social ? 're' : 'qq');
const ctx = G => { const s = st(G), A = quem(G); return { G, s, nome: G.me.first, o: B.o(), n: Math.max(0, G.year - (s.y0 || G.year)), tp: tipo(G, s), ep: epi(G, s), F: pes(s.fn, G), A: pes(A, G), N: pes(s.fo, G), P: B.partner() }; };

// ---------- o gesto pequeno ----------
FA.viu = (G, k) => { if (!G || !G.fa || !G.fa.y0) return; const s = st(G); if (!s.pq.some(z => z[0] === k)) { s.pq.push([k, G.year]); if (s.pq.length > 8) s.pq.shift(); } };
{ const por = {}; for (const e of B.EVENTS) por[e.id] = e;
  for (const k in X.GESTO) { const d = X.GESTO[k]; if (!Array.isArray(d)) continue; for (const [id, i] of d[1]) { const ch = por[id] && por[id].choices && por[id].choices[i]; if (!ch || typeof ch.fx !== 'function') continue; const f0 = ch.fx; ch.fx = function () { const r = f0.apply(this, arguments); try { FA.viu(B.G, k); } catch (e) { console.error('fama gesto', e); } return r; }; } } }
const gesto = k => { const d = X.GESTO[k]; return Array.isArray(d) ? d[0] : d; };

// ======================================================================
// O ANO: quem é famoso, desde quando, e quem está em volta
// ======================================================================
const novoFa = (G, y) => { const s = st(G), p = alguem(G), C = ((B.COUNTRIES[G.country] || B.COUNTRIES.BR).cities || []).filter(c => c !== G.city); return Object.assign(p, { b: (y || G.year) - 14, c: C.length ? B.pick(C) : G.city, co: G.country, y: y || G.year, av: undefined }); };
const sync = G => {
  if (!G || !G.me || G.dead || G.royal) return;
  const f = G.fame || 0, c = G.career || {}, a = G.me.age;
  const mirim = a < 16 && !!((c.music && c.music.kid) || (c.act && (c.act.roles || 0) >= 2) || (G.tube && G.tube.subs >= 50000));
  if (!G.fa && f < 25 && !mirim) return;
  const s = st(G);
  if (mirim && !s.mi) s.mi = { y0: G.year, a0: a, t: c.music && c.music.kid ? 'mu' : 'cn' };
  if (f >= 25 && !s.y0) { const h = (G.hist || []).find(z => (z.fame || 0) >= 25); s.y0 = h ? G.birthYear + h.a : G.year; for (const z of G.hist || []) if ((z.fame || 0) > (s.px || 0)) { s.px = z.fame; s.pxY = G.birthYear + z.a; } }
  if (!s.y0) return;
  if (f > (s.px || 0)) { s.px = f; s.pxY = G.year; }
  for (const k of carreiras(G)) if (!s.cs.includes(k)) s.cs.push(k);
  if (c.pol && c.pol.office) { const O = Object.keys(X.OF); if (O.indexOf(c.pol.office) >= O.indexOf(s.of || 'vereador')) s.of = c.pol.office; }
  semSorte(() => {
    // a carta que nunca coube num popup chega sozinha
    if (!s.fn && f >= 15 && a >= 8 && G.year - s.y0 >= (f >= 30 ? 7 : 4)) { s.fn = novoFa(G); s.sa = 2; s.lk.carta0 = 0; }
    if (s.fn && !s.fn.p && G.year - s.fn.b >= 25) { const K = s.fn.co === G.country ? Object.keys(X.PROF) : ['prof']; s.fn.p = B.fresco ? B.fresco('fa_prof', K) : B.pick(K); }
    if (s.fn && !s.fn.k && G.year - s.fn.b >= 34) s.fn.k = Object.assign(alguem(G), { y: G.year });
  });
};
FA.sync = sync;
B.on('year', G => { try { sync(G); } catch (e) { console.error('fama ano', e); } }, 76);

// ======================================================================
// AS LINHAS. f: vale uma linha de verdade · gr: grupo que se repete (de quantos em quantos anos, no máximo quantas)
// ======================================================================
const boatoCtx = (G, b) => Object.assign({}, b, { p: b.p != null ? B.npc(b.p) : null });
const qBoato = (G, b) => { const c = boatoCtx(G, b); if (c.p == null && (b.k === 'irmao' || b.k === 'separa')) return null; return X.BOATO[b.k].q(c); };
const cobra = (x, b) => { // o que o boato cobra, anos depois
  const G = x.G, d = X.BOATO[b.k], c = boatoCtx(G, b); x.b = { n: G.year - b.y };
  if (b.pt) return X.EPATO(b); if (b.e === 3) return null;
  if (b.p != null && !c.p) return null;
  if (b.e === 2) { const q = qBoato(G, b); return q ? X.EQUIETO(x, b, q) : null; }
  if (d.e) return d.e(x, c); if (c.p && !c.p.alive) return null;
  const F = b.e === 0 ? d.ed : d.ek; return F ? F(x, c) : null;
};
const caiu = x => x.s.px >= 28 && x.G.fame <= x.s.px - 10 && x.G.year - x.s.pxY >= 4;
const LN = [
  { k: 'rua', f: 3, c: x => !x.s.m.rua && x.G.year - x.s.y0 <= 3 && !(x.tp === 'fb' && ((x.G.career.fb || {}).caps || 0) > 0) && ((x.G.fame || 0) < 75 || x.s.of === 'presidente'), t: x => { x.s.m.rua = x.G.year; if (x.tp === 'mu') try { x.mus = B.sys.musica.nome(x.G); } catch (e) { x.mus = ''; } return { t: (x.tp === 'pl' && x.s.of === 'presidente' ? X.RUA.pz[0] : frase('rua_' + x.tp, (X.RUA[x.tp] || []).concat(X.RUA.qq)))(x), c: 'good' }; } },
  { k: 'ass', f: 2, c: x => !agenda(x.G) && !x.s.as && x.G.fame >= 45 && x.G.me.age >= 16, t: x => { const G = x.G, p = alguem(G); x.s.as = Object.assign(p, { b: G.year - B.rand(29, 41), y0: G.year }); if (G.year - x.s.y0 > 15) return `Você ficou sem ninguém para atender o telefone e deu três entrevistas numa manhã, uma delas para um vendedor de colchão. À tarde contratou ${p.n}.`; return frase('ass0', [
    `Ligaram de três jornais no mesmo dia, e você atendeu os três. No dia seguinte ${G.me.age < 18 ? 'a família ' : ''}contratou ${p.n}, que atende no seu lugar e não diz nada, com muita educação.`,
    `Você respondeu a um repórter “depende” e saiu na capa. No dia seguinte ${G.me.age < 18 ? 'a família ' : ''}contratou ${p.n}, que cuida das suas frases e, principalmente, das que você não diz.`, `Uma revista perguntou do seu café da manhã, e a resposta ocupou duas páginas de polêmica. No dia seguinte ${G.me.age < 18 ? 'a família ' : ''}contratou ${p.n}, que agora toma as perguntas antes de você.`, `O seu telefone tocou 61 vezes durante um almoço. Na sobremesa ${G.me.age < 18 ? 'a família ' : ''}contratou ${p.n}, que desligou o telefone.`, `Você mandou um áudio para o jornalista errado, e saiu no jornal certo. Na mesma semana ${G.me.age < 18 ? 'a família ' : ''}contratou ${p.n}, que ouve os seus áudios antes.`]); } },
  { k: 'ass_passa', f: 2, c: x => !!agenda(x.G) && !!x.s.as && !x.s.as.f, t: x => { const a = x.s.as, b = agenda(x.G); a.f = x.G.year; return `${a.n} passou a imprensa para ${b.n}: uma pasta, dois celulares e um conselho, “desconfie de quem liga sorrindo”.`; } },
  { k: 'ass_fim', f: 2, c: x => !!x.s.as && !x.s.as.f && x.G.year - x.s.as.b >= 69, t: x => { x.s.as.f = x.G.year; return B.freshPick('fa_assfim', [`${x.s.as.n} se aposentou e deixou com você o celular do trabalho. São 312 contatos salvos como “NÃO ATENDER”. Um deles é o seu.`, `${x.s.as.n} se aposentou. Deixou com você uma pasta: “coisas que você quase disse”. São quatro volumes.`, `Aposentadoria de ${x.s.as.n}, que cuidou da sua imagem até aqui. No discurso, disse “sem comentários” e recebeu aplausos.`, `${x.s.as.n} se aposentou. No dia seguinte, um repórter ligou, e você atendeu. ${x.s.as.n} sentiu de longe e mandou mensagem: “desliga”.`]); } },
  { k: 'carta0', f: 2, c: x => !!x.s.fn && x.s.lk.carta0 === 0, t: x => { Object.assign(x.s.fn, { b: x.G.year - 14, y: x.G.year }); return `Chegou uma carta em papel de caderno. ${x.F.n}, 14 anos, ${B.deCid(x.s.fn.c)}, queria saber qual é o seu sanduíche. Você respondeu à mão: pão com manteiga.`; } },
  { k: 'fa1', f: 1, c: x => !!x.F && x.F.i >= 18 && x.F.i <= 24 && x.G.fame >= 35, t: x => ({ t: B.pick(X.FA1)(x), c: 'good' }) },
  { k: 'fa2', f: 1, c: x => !!x.F && !!x.s.fn.p && x.F.i >= 26 && (x.s.fn.p === 'prof' || x.s.fn.co === x.G.country) && (x.s.fn.p !== 'enf' || x.G.me.age >= 25), t: x => ({ t: X.PROF[x.s.fn.p][0](x), c: 'good' }) },
  { k: 'fa3', c: x => !!x.F && !!x.s.fn.k && x.F.i <= 46, t: x => X.FA3(x) },
  { k: 'fasan', f: 1, c: x => !!x.F && x.F.i >= 30 && !!x.s.lk.fa1, t: x => ({ t: X.FASAN(x), c: 'good' }) },
  { k: 'faquiz', f: 1, c: x => !!x.F && x.F.i >= 39 && x.s.px >= 55, t: x => ({ t: B.pick(X.FAQUIZ)(x), c: 'good' }) },
  { k: 'faso', f: 2, c: x => !!x.F && x.F.i >= 22 && caiu(x) && x.G.fame < 25, t: x => ({ t: X.FASO(x), c: 'good' }) },
  { k: 'por1', f: 1, c: x => !!x.N && !x.s.fo.f && x.G.year - x.s.fo.y0 >= 2 && x.G.year - x.s.fo.y0 <= 9 && x.G.fame >= 35, t: x => X.POR1[x.s.fo.e](x) },
  { k: 'por2', c: x => !!x.N && !x.s.fo.f && x.G.year - x.s.fo.y0 >= 7 && x.G.fame >= 35, t: x => X.POR2(x) },
  { k: 'por3', f: 1, c: x => !!x.N && !x.s.fo.f && x.G.year - x.s.fo.y0 >= 4 && x.G.fame < 32 && caiu(x), t: x => X.POR3(x) },
  { k: 'pao1', c: x => !!x.s.pd && x.s.pd.e === 1 && x.G.year - x.s.pd.y >= 2, t: x => ({ t: X.PAO1(x), c: 'good' }) },
  { k: 'pao2', f: 1, c: x => !!x.s.pd && x.s.pd.e === 1 && !!x.s.lk.pao1 && x.G.year - x.s.pd.y >= 11, t: x => ({ t: X.PAO2(x), c: 'good' }) },
  { k: 'pl1', f: 1, c: x => !!x.s.pl && x.G.year - x.s.pl.y >= 2 && x.G.fame >= 35, t: x => X.PLANTA[x.s.pl.k][2](x) },
  { k: 'pl2', c: x => !!x.s.pl && !!x.s.lk.pl1 && x.G.year - x.s.lk.pl1 >= 5, t: x => X.PLANTA[x.s.pl.k][3](x) },
  { k: 'pl3', f: 1, c: x => !!x.s.pl && !!x.s.lk.pl1 && x.G.year - x.s.pl.y >= 16 && x.G.fame >= 20, t: x => X.PLANTA[x.s.pl.k][4](x) },
  { k: 'hot1', c: x => !!x.s.ht && x.G.year - x.s.ht.y >= 4, t: x => X.HOT1(nomeHotel(x.s)) },
  { k: 'hot2', c: x => !!x.s.ht && !!x.s.lk.hot1 && x.G.year - x.s.ht.y >= 13, t: x => X.HOT2(nomeHotel(x.s)) },
  { k: 'est', f: 1, c: x => !!x.s.et && x.G.year - x.s.et >= 4, t: () => X.ESTATUA() },
  { k: 'par2', c: x => !!x.s.pa && x.G.year - x.s.pa.y >= 5 && x.G.fame >= 30 && (p => p && p.alive)(B.npc(x.s.pa.id)), t: x => X.PAR2({ p: B.npc(x.s.pa.id) }) },
  { k: 'mirim2', f: 1, c: x => !!x.s.mi && x.G.me.age >= 31 && x.s.mi.a0 <= 11, t: x => X.MIRIM2(x) },
  { k: 'auge', f: 1, c: x => caiu(x) && x.G.fame <= x.s.px * (x.s.px >= 50 ? 0.8 : 0.65), t: x => frase('auge', X.AUGE)(x) },
  { k: 'zero', f: 3, c: x => caiu(x) && x.G.fame < Math.min(25, x.s.px * 0.5) && (!!x.s.lk.auge || x.G.year - x.s.pxY >= 9), t: x => { x.s.m.ze = x.G.year; return frase('zero', X.ZERO)(x); } },
  { k: 'desce', gr: [4, 4], c: x => caiu(x) && x.G.fame < 38 && x.G.fame >= 4 && !!(x.s.lk.auge || x.s.m.ze), t: x => frase('desce', X.DESCE)(x) },
  { k: 'preco', f: 1, gr: [4, 8], c: x => x.G.fame >= 55 && x.G.me.age >= 16, t: x => frase('preco', X.PRECO)(x) },
  { k: 'aponta', gr: [9, 3], c: x => x.G.fame >= 35 && x.s.cs.filter(k => k !== 'mk').length > 0 && x.n >= 3, t: x => (x.s.cs.filter(k => k !== 'mk').length >= 2 ? frase('aponta', X.APONTA) : frase('aponta1', X.APONTA1))(x) },
  { k: 'assl', gr: [6, 4], c: x => !!x.A && x.G.fame >= 45, t: x => frase('assl', X.ASS)(x) }
];
const nomeHotel = s => X.HOTEL()[s.ht.i];
const PES = { 3: 9, 2: 5, 1: 2.5 };
const linhas = x => {
  const s = x.s, G = x.G, L = [];
  for (const d of LN) {
    if (d.gr ? (s.gp[d.k] && (G.year - s.gp[d.k][0] < d.gr[0] || s.gp[d.k][1] >= d.gr[1])) : s.lk[d.k]) continue;
    let ok = false; try { ok = d.c(x); } catch (e) { console.error('fama linha', d.k, e); } if (ok) L.push(d);
  }
  for (const b of s.bo) if (!b.q && G.year - b.y >= 6) { // boato velho bate na porta
    if (G.year - b.y > 26) { b.q = 1; continue; }
    L.push({ k: 'bo_' + b.k + b.y, f: 1, t: y => { b.q = 1; return cobra(y, b); } });
  }
  return L;
};
const diz = (G, d) => { // escreve a linha escolhida; devolve o texto
  const s = st(G), x = ctx(G), r = d.t(x); if (!r) { if (!d.gr) s.lk[d.k] = G.year; return null; }
  if (d.gr) s.gp[d.k] = [G.year, ((s.gp[d.k] || [])[1] || 0) + 1]; else if (!/^bo_/.test(d.k)) s.lk[d.k] = G.year;
  s.ly = G.year; return typeof r === 'string' ? { t: r } : r;
};
const pesoAno = G => { const b = G.log[G.log.length - 1]; return (b && b.age === G.me.age ? b.items.length : 0) + ((G.yr && G.yr.npop) || 0); };
// fame.js ia escrever uma frase genérica: a vaga fica com este pacote
FA.cede = G => { if (!tem(G) || !vale(G) || luto(G)) return false; const s = st(G); if (s.ly === G.year) return false; let n = 0; try { n = linhas(ctx(G)).length; } catch (e) { return false; } if (!n) return false; s.vg = G.year; return true; };
B.on('afterYear', G => {
  if (!G || G.dead || !tem(G) || !vale(G) || G.me.age < 8 || luto(G)) return;
  try { semSorte(() => {
    const s = st(G); if ((G.fame || 0) > (s.px || 0)) { s.px = G.fame; s.pxY = G.year; }
    const x = ctx(G), L = linhas(x); if (!L.length || s.ly === G.year) return;
    const vaga = s.vg === G.year, d = s.ly == null ? 4 : G.year - s.ly, n = pesoAno(G), top = Math.max(...L.map(z => z.f || 0));
    const z = B.pickW(L, q => (q.f ? PES[q.f] : 1) * (top === 3 && q.f !== 3 ? 0.1 : 1));
    if (vaga || (z.f === 3 && n <= 7) || (z.f && d >= 2 && n <= 5 && Math.random() < 0.6) || (z.f && d >= 5 && n <= 6)) { const r = diz(G, z); if (r) B.log(r.t, r.c || ''); return; }
    if (d < 2 || (!z.f && Math.random() < 0.45)) return;
    B.cor({ k: 'fa:' + z.k, p: z.f ? 4 : 3, fn: () => semSorte(() => diz(G, z)) });
  }); } catch (e) { console.error('fama linha', e); }
}, 56);

// ======================================================================
// AS CENAS
// ======================================================================
const CN = {};
const cena = (id, d) => { const c0 = d.cond; CN[id] = B.ev(Object.assign({ id, min: 16, max: 92, p: 0 }, d, { cond: G => vale(G) && !!G.fa && (!!G.fa.y0 || !!G.fa.mi) && c0(G, st(G)) })); };
const boa = t => ({ t, c: 'good' }), ruim = t => ({ t, c: 'bad' }), hap = n => B.stat('hap', n), kar = n => B.stat('karma', n);
const F = (G, n) => (G.fame || 0) >= n;
const queda = (G, s) => s.px >= 30 && G.fame <= s.px - 11 && G.year - s.pxY >= 5;
const volta = (G, n) => { const s = st(G); B.fame(n); if (!s.m.vo) s.m.vo = G.year; };

// ---------- a carta ----------
cena('fa_carta', { min: 8, max: 88, cond: (G, s) => !s.fn && F(G, 30), icon: '✉️', title: 'Papel de caderno', dx: (G, c) => `A carta de ${c.f.n}`,
  setup: G => ({ f: novoFa(G), m: G.country === 'BR' ? 0 : 1 }),
  text: (G, c) => `Chegou uma carta em papel de caderno, com o picote ainda na borda. ${c.f.n}, 14 anos, ${B.deCid(c.f.c)}. Depois do “oi”, uma pergunta só: “Qual é o seu sanduíche?”`,
  choices: [0, 1, 2].map(i => ({ t: (G, c) => ['“Queijo com ' + (c.m ? 'mel' : 'goiabada') + '”', '“Ovo com a gema mole”', '“Pão com manteiga, e só”'][i], fx: (G, c) => { const s = st(G); s.fn = c.f; s.sa = i; if (c.m) s.sm = 1; hap(2); return boa(['Você respondeu à mão, numa folha qualquer. A caneta falhou no “queijo”, e você passou por cima duas vezes. Custou um selo.', 'Você respondeu à mão e desenhou a gema, para não deixar dúvida. Parece um sol. Custou um selo.', 'Você respondeu à mão. Achou a resposta curta e pôs um P.S.: “manteiga dos dois lados”. Custou um selo.'][i]); } }))
    .concat({ t: 'Mandar uma foto autografada', fx: (G, c) => { const s = st(G); s.fn = c.f; s.sa = 2; s.sf = 1; return `Foi uma foto boa, assinada na frente. Dois meses depois chegou outra carta: “Obrigad${g2(c.f, 'o', 'a')}. Mas e o sanduíche?” Você respondeu à mão: pão com manteiga.`; } }) });

// ---------- o preço ----------
cena('fa_padaria', { min: 18, max: 80, cond: (G, s) => F(G, 55) && !s.pd, icon: '🥖', title: 'Quatro pães', dx: 'Quatro pães',
  text: 'Você foi comprar quatro pães. Já são onze celulares na fila, e o padeiro esqueceu o que estava fazendo.',
  choices: [
    { t: 'Tirar foto com todo mundo', fx: G => { st(G).pd = { e: 0, y: G.year }; B.fame(1); return 'Foram trinta e quatro fotos. Em todas, você segura quatro pães frios. Uma delas foi para a parede, do lado do alvará.'; } },
    { t: 'Voltar amanhã, às cinco', fx: G => { st(G).pd = { e: 1, y: G.year }; hap(4); return boa('Às cinco só havia o padeiro, de touca, e o rádio baixinho. Ele pôs os quatro pães no saco e não disse nada. Você voltou no outro dia.'); } },
    { t: 'Passar a pedir em casa', fx: G => { st(G).pd = { e: 2, y: G.year }; return 'Os pães chegaram em oito minutos. Eram quatro pães e três entregadores.'; } }
  ] });
cena('fa_escola', { min: 24, max: 66, cond: G => F(G, 50) && !!crianca(6, 14), icon: '🏫', title: 'Reunião de pais', dx: 'A reunião na escola', setup: G => { const k = crianca(6, 14); return k && { k }; },
  text: (G, c) => `Reunião na escola de ${c.k.first}. A professora queria falar da letra ${g2(c.k, 'dele', 'dela')}. Ninguém estava olhando para a professora.`,
  choices: [
    { t: 'Olhar fixo para ela até todos olharem', fx: (G, c) => { B.bond(c.k, 3); return `Demorou uns quatro minutos. Viraram um por um, como girassol. A letra de ${c.k.first} é mesmo terrível.`; } },
    { t: 'Fazer as fotos primeiro', fx: (G, c) => { B.fame(1); return 'Foram quarenta minutos de foto. A professora esperou corrigindo prova e entrou no fim da fila. Ela também queria.'; } },
    { t: 'Pedir outro horário, só com a professora', fx: (G, c) => { B.bond(c.k, 5); return boa(`Quinta-feira, sete da manhã, cadeirinha de criança. Você ouviu tudo sobre a letra de ${c.k.first} e saiu com giz no joelho.`); } }
  ] });
cena('fa_teatro', { min: 22, max: 60, cond: G => F(G, 55) && !!crianca(5, 10), icon: '🎭', title: 'A plateia virou', dx: 'A peça da escola', setup: G => { const k = crianca(5, 10); return k && { k, r: B.pick(['a segunda árvore', 'a nuvem', 'a pedra do caminho', 'o vento']) }; },
  text: (G, c) => `${c.k.first} fez ${c.r} na peça da escola. Quando você sentou, a plateia inteira virou a cadeira para o seu lado.`,
  choices: [
    { t: 'Sair e assistir pela porta', fx: (G, c) => { B.bond(c.k, 6); hap(2); FA.viu(G, 'porta'); return boa(`Da porta dava para ver metade do palco. ${c.k.first} ficou na outra metade. Mas reconheceu a sua palma, que foi a última a parar.`); } },
    { t: 'Apontar para o palco', fx: (G, c) => { B.bond(c.k, 4); return boa(`Você apontou até o braço cansar. Viraram de volta bem na hora. ${c.k.first} tinha uma fala só, e esqueceu.`); } },
    { t: 'Acenar, já que estão olhando', fx: (G, c) => { B.bond(c.k, -5); return ruim(`Aplaudiram. ${c.k.first}, no palco, achou que era para ${g2(c.k, 'ele', 'ela')} e agradeceu. Depois entendeu.`); } }
  ] });
cena('fa_filho', { min: 30, max: 72, cond: G => F(G, 50) && !!crianca(12, 17), icon: '🎒', title: 'A lista de chamada', dx: 'O seu sobrenome na escola', setup: G => { const k = crianca(12, 17); return k && { k }; },
  text: (G, c) => `${c.k.first} chegou da escola e perguntou, sem tirar a mochila, se dava para tirar o seu sobrenome da lista de chamada.`,
  choices: [
    { t: 'Dizer que dá', fx: (G, c) => { B.bond(c.k, 7); return boa(`Você disse que ligava amanhã. ${c.k.first} ficou ali um tempo, esperando a discussão que não veio, e foi ver o que tinha para jantar.`); } },
    { t: 'Perguntar o que aconteceu', fx: (G, c) => { B.bond(c.k, 5); return boa(`Um colega queria o seu autógrafo em troca de um lugar na mesa. ${c.k.first} deu. Assinou ${g2(c.k, 'ele mesmo', 'ela mesma')}, e ficou igualzinho.`); } },
    { t: 'Dizer que é um nome bonito', fx: (G, c) => { B.bond(c.k, -5); return `“É o seu”, disse ${c.k.first}, e foi para o quarto. Você ficou na cozinha com o nome inteiro.`; } }
  ] });
const velhoAmigo = G => { const t = new Set((G.am && G.am.ids) || []), L = B.friends().filter(p => !t.has(p.id) && !p.away && (p.bond ?? 50) < 78 && p.age >= 16 && (p.met ?? 0) < ((G.fa || {}).y0 || G.year) - G.birthYear); return L.sort((a, b) => (a.bond ?? 50) - (b.bond ?? 50))[0] || null; };
cena('fa_amigo', { min: 18, max: 84, cond: (G, s) => G.country === 'BR' && F(G, 50) && G.year - s.y0 >= 3 && !!velhoAmigo(G), icon: '📵', title: 'Quem não liga mais', dx: (G, c) => `O silêncio de ${c.p.first}`, setup: G => { const p = velhoAmigo(G); return p && { p }; },
  text: (G, c) => `Faz tempo que ${c.p.first} não liga. Por outra pessoa, você soube por quê: “deve estar ocupad${B.o()}, com aquela vida”.`,
  choices: [
    { t: 'Ligar agora', fx: (G, c) => { B.bond(c.p, 14); hap(4); return boa(`Chamou nove vezes. “Achei que era trote”, disse ${c.p.first}. Falaram mal da mesma pessoa por uma hora, como antigamente.`); } },
    { t: 'Mandar convite da área VIP', fx: (G, c) => { B.bond(c.p, -6); return `${c.p.first} foi, ficou do lado da planta e saiu cedo. Mandou uma mensagem agradecendo, com o seu nome e o seu sobrenome.`; } },
    { t: 'Aparecer lá sem avisar', fx: (G, c) => { B.bond(c.p, 16); hap(5); return boa(`${c.p.first} abriu a porta de chinelo, olhou atrás de você procurando uma câmera e não achou. “Tem arroz”, disse.`); } }
  ] });
const parenteDe = G => { const L = B.npcs(['irmao', 'primo', 'cunhado', 'tio']).filter(p => p.age >= 18 && !p.away); return L.length ? B.pick(L) : null; };
cena('fa_parente', { min: 18, max: 86, cond: (G, s) => F(G, 55) && !s.pa && !!parenteDe(G), icon: '📺', title: 'Exclusivo', dx: (G, c) => `${c.p.first} na televisão`,
  setup: G => { const p = parenteDe(G); return p && { p, q: B.pick(['que você tinha medo de escada rolante', 'que você fugiu de casa e voltou para o almoço', 'que você roubava no jogo da memória', 'que você comia a borda e devolvia a pizza']) }; },
  text: (G, c) => `${cap(seu(c.p))} foi a um programa da tarde e contou ${c.q}. Recebeu um cachê e um jogo de panelas.`,
  choices: [
    { t: 'Perguntar quanto pagaram', fx: (G, c) => { st(G).pa = { id: c.p.id, y: G.year }; return `“${B.fmt(B.price(400))}”, disse ${c.p.first}. Você ficou ofendid${B.o()} com o valor.`; } },
    { t: 'Ficar um tempo sem atender', fx: (G, c) => { st(G).pa = { id: c.p.id, y: G.year }; B.bond(c.p, -18); return `Você parou de atender. ${c.p.first} mandou uma das panelas pelo correio. É boa, a panela.`; } },
    { t: 'Ir ao mesmo programa', fx: (G, c) => { st(G).pa = { id: c.p.id, y: G.year }; B.bond(c.p, -5); B.fame(2); return `Você contou a do Natal, com detalhes. Empataram. A audiência foi ótima, e o almoço de domingo ficou bem quieto.`; } }
  ] });
cena('fa_portao', { min: 18, max: 74, cond: (G, s) => F(G, 58) && !s.fo && s.cs.some(k => ['cn', 'mu', 'fb', 'rb', 'ob'].includes(k)), icon: '📸', title: 'O carro vermelho', dx: 'O carro vermelho no portão', setup: G => ({ f: Object.assign(alguem(G), { b: G.year - B.rand(26, 38), y0: G.year }) }),
  text: (G, c) => `Há nove dias tem um carro vermelho parado no seu portão. Dentro estão ${c.f.n}, ${B.anos(G.year - c.f.b)}, uma câmera do tamanho de um pão de forma e uma garrafa térmica vazia.`,
  choices: [
    { t: 'Levar café', fx: (G, c) => { st(G).fo = Object.assign({}, c.f, { e: 0 }); FA.viu(G, 'cafe'); kar(2); return boa(`Você encheu a garrafa. ${c.f.n} agradeceu, avisou que a sua luz de freio está queimada e tirou uma foto sua voltando com o bule.`); } },
    { t: 'Sair pelos fundos', fx: (G, c) => { st(G).fo = Object.assign({}, c.f, { e: 1 }); hap(-2); return 'O muro dos fundos era mais alto do que parecia. A foto saiu na quinta-feira: de um lado as suas pernas, do outro o cachorro do vizinho.'; } },
    { t: 'Posar e pedir para ir embora', fx: (G, c) => { st(G).fo = Object.assign({}, c.f, { e: 2 }); return `Você posou. ${c.f.n} foi embora e voltou no dia seguinte. Pagam mais quando você não está olhando.`; } }
  ] });
const noEnvelope = G => { const k = B.kids().sort((a, b) => b.age - a.age)[0], P = B.partner(), pet = B.npcs('pet')[0]; if (k) return `É você dormindo no banco do carro, de boca aberta, com ${k.first} no colo. No painel dá para ler a hora: três e dez da manhã.`; if (P) return `É você e ${P.first} no portão, rindo de alguma coisa. Nenhum dos dois lembra do quê.`.replace('Nenhum dos dois', B.gpar(P, 'Nenhum dos dois', 'Nenhuma das duas')); if (pet) return `É você de pijama, sentad${B.o()} no degrau, explicando alguma coisa para ${pet.first}.`; return 'É você na janela, de madrugada, regando uma planta e conversando com ela.'; };
cena('fa_envelope', { min: 34, max: 100, urg: 1, cond: (G, s) => !!s.fo && !s.fo.f && G.year - s.fo.y0 >= 14 && (G.year - s.fo.b >= 56 || G.year - s.fo.y0 >= 22), icon: '✉️', title: 'Um envelope pardo', dx: 'O envelope no portão', setup: G => { const f = st(G).fo; return { n: f.n, g: f.g, t: noEnvelope(G) }; },
  text: (G, c) => `${c.n} se aposentou e vendeu o carro vermelho. No seu portão ficou um envelope pardo com uma foto só e um bilhete: “esta eu nunca ofereci a ninguém”.`,
  choices: [
    { t: 'Abrir ali mesmo', fx: (G, c) => { const s = st(G); s.fo.f = G.year; s.ev = 1; s.et2 = c.t; hap(8); B.memory(`A foto que ${c.n} nunca vendeu`, '📷'); return boa(`${c.t} Foi para a parede da sala.`); } },
    { t: 'Guardar fechado', fx: (G, c) => { const s = st(G); s.fo.f = G.year; s.ev = 2; s.et2 = c.t; return 'O envelope está na gaveta das pilhas. De vez em quando você põe contra a luz.'; } }
  ] });
cena('fa_velorio', { min: 14, max: 96, cond: G => G.country === 'BR' && F(G, 50) && !!morto(G), icon: '🕯️', title: 'Uma hora ruim', dx: (G, c) => `O velório ${doSeu(c.p)}`, setup: G => { const p = morto(G); return p && { p }; },
  text: (G, c) => `No velório ${doSeu(c.p)}, um rapaz esperou você ficar sozinh${B.o()} e perguntou, bem baixinho, se era uma hora ruim para uma foto.`,
  choices: [
    { t: 'Tirar a foto', fx: () => 'Você saiu com a cara que tinha. Ele nunca publicou. Meses depois mandou a foto pelo correio, com um pedido de desculpas no verso.' },
    { t: 'Dizer que é', fx: () => { hap(4); return boa('“É”, você disse. Ele guardou o celular, buscou dois cafés e ficou dez minutos do seu lado, sem falar nada. Foi a melhor companhia da noite.'); } },
    { t: 'Ir para o jardim', fx: () => 'No jardim havia mais três pessoas, de celular na mão, fingindo que olhavam as flores. Uma delas ofereceu um lenço.' }
  ] });
const morto = G => { const L = G.npcs.filter(p => !p.alive && p.deathYear === G.year && ['pai', 'mae', 'avo', 'tio', 'irmao', 'melhoramigo', 'primo', 'padrasto'].includes(p.rel)); return L[0] || null; };
cena('fa_mesa', { min: 18, max: 88, cond: G => F(G, 48), icon: '🍽️', title: 'A melhor mesa', dx: 'A mesa do restaurante',
  text: 'Restaurante cheio, fila na calçada. O gerente te viu no fim dela e veio correndo: apareceu uma mesa. Quem está na frente ouviu.',
  choices: [
    { t: 'Aceitar a mesa', fx: () => { kar(-1); return 'A comida estava ótima. Da mesa dava para ver a fila, e da fila dava para ver você mastigando.'; } },
    { t: 'Esperar a sua vez', fx: G => { kar(2); hap(2); FA.viu(G, 'mesa'); return boa('Foram quarenta minutos. O rapaz da frente ia pedir a namorada em casamento lá dentro. Você segurou o anel enquanto ele ensaiava.'); } },
    { t: 'Dar a mesa para quem está na frente', fx: G => { kar(3); FA.viu(G, 'mesa2'); return boa('Era uma família de seis, e a mesa era de quatro. Couberam. Mandaram um pudim para você, na calçada, com uma colher só.'); } }
  ] });
cena('fa_onibus', { min: 16, max: 86, cond: G => F(G, 52), icon: '🚌', title: 'Banco do corredor', dx: 'O menino do ônibus',
  text: G => `${(G.assets || []).some(a => a.kind === 'carro') ? 'O carro quebrou' : 'A carona furou'}, e você pegou o ônibus. O menino do banco do lado te olha desde a ponte. “Você parece muito com você”, disse, por fim.`,
  choices: [
    { t: 'Dizer que é você', fx: () => '“Sei”, ele disse. “E eu sou o motorista.” Desceu no ponto seguinte, rindo.' },
    { t: 'Dizer que todo mundo fala isso', fx: G => { hap(4); FA.viu(G, 'onibus'); return boa('“Deve ser chato”, ele disse. Você concordou. Ele abriu um pacote de biscoito e dividiu até o ponto final.'); } },
    { t: 'Perguntar se ele gosta', sub: 'de você', fx: () => '“Minha mãe gosta. Eu acho normal.” Foi a crítica mais equilibrada do ano.' }
  ] });
cena('fa_hospital', { min: 20, max: 84, cond: G => F(G, 50), icon: '🚑', title: 'Pode passar na frente', dx: 'O dedo torto',
  text: 'Pronto-socorro, duas da manhã, um dedo torto. A moça da recepção te reconheceu e abriu a porta: “pode entrar, nem precisa esperar”.',
  choices: [
    { t: 'Entrar', fx: () => { kar(-3); return 'Enfaixaram o seu dedo em sete minutos, com cinco médicos. Na saída, ninguém da sala de espera perguntou do dedo.'; } },
    { t: 'Esperar a sua vez', fx: G => { kar(3); FA.viu(G, 'vez'); return boa('Foram três horas e uma novela sem som. Quando te chamaram, a sala inteira torceu pelo dedo.'); } },
    { t: 'Perguntar quem chegou primeiro', fx: G => { kar(4); FA.viu(G, 'dino'); return boa('Uma mulher, com um menino com febre no colo. Entraram os dois. Você ficou segurando a mochila, que tinha um dinossauro dentro.'); } }
  ] });
cena('fa_casal', { min: 20, max: 88, cond: G => F(G, 52) && !!B.partner() && !B.partner().away, icon: '🤳', title: 'Que casal lindo', dx: 'A foto no meio da briga', setup: () => ({ p: B.partner() }),
  text: (G, c) => `Você e ${c.p.first} brigavam baixinho no restaurante, por causa de louça, quando uma moça pediu para fotografar o casal. “Vocês são tão lindos.”`,
  choices: [
    { t: 'Abraçar e sorrir', fx: (G, c) => { B.bond(c.p, 6); hap(3); return boa('O abraço durou um pouco mais do que a foto. Ninguém lembrou de voltar para a louça.'); } },
    { t: 'Pedir que ela diga quem tem razão', fx: (G, c) => { B.bond(c.p, 4); return `Ela ouviu os dois lados, de pé, com a bolsa no ombro, e deu razão para ${c.p.first}. Você saiu na foto de braço cruzado.`; } },
    { t: 'Pedir cinco minutos', fx: (G, c) => { B.bond(c.p, 2); return 'Ela esperou na mesa ao lado, com o celular pronto. Briga com plateia não rende. Vocês pediram a sobremesa.'; } }
  ] });
cena('fa_professora', { min: 22, max: 48, cond: G => F(G, 55), icon: '👩‍🏫', title: 'Ao vivo', dx: 'A professora do terceiro ano', setup: G => { const m = B.parents().filter(p => !p.away)[0]; return { y: G.birthYear + 9, m: m || null }; },
  text: (G, c) => `O programa de sábado trouxe uma convidada surpresa: a sua professora do terceiro ano. Ela guardou um bilhete que você devia ter levado para casa, em ${c.y}, e devolvido assinado.`,
  choices: [
    { t: 'Ler no ar', fx: () => { B.fame(2); return 'O bilhete dizia que você conversava demais na aula. O auditório riu. A professora continuou séria. Ela ainda está esperando a assinatura.'; } },
    { t: (G, c) => `Levar para ${c.m && c.m.g === 'f' ? 'a sua mãe' : 'o seu pai'} assinar`, cond: (G, c) => !!(c && c.m && c.m.alive), fx: (G, c) => { B.bond(c.m, 7); hap(4); return boa(`${c.m.g === 'f' ? 'Sua mãe' : 'Seu pai'} leu, assinou e pôs a data certa, de ${c.y}. Depois te deixou sem sobremesa no almoço de domingo.`); } },
    { t: 'Dizer que ela errou de aluno', fx: () => 'Ela te olhou por cima dos óculos. Depois de tantos anos, você ainda confessou em quatro segundos.' }
  ] });
cena('fa_nome', { min: 20, max: 76, cond: (G, s) => F(G, 62) && !s.ht && !s.cs.includes('pl'), icon: '🛎️', title: 'Nome de hotel', dx: 'O seu nome de hotel',
  text: G => { const A = quem(G); return `${A ? A.n + ' avisou' : 'Ligaram do hotel para avisar'} que, com o seu nome na ficha, tem gente dormindo no corredor. Precisa de outro.`; },
  choices: [0, 1, 2].map(i => ({ t: () => X.HOTEL()[i], fx: G => { st(G).ht = { i, y: G.year }; return `${X.HOTEL()[i]} ganhou um quarto de frente e uma toalha dobrada em forma de cisne. Ninguém dormiu no corredor.`; } })) });

// ---------- os boatos ----------
cena('fa_planta', { min: 18, max: 58, cond: (G, s) => F(G, 42) && G.year - s.y0 >= 2 && !s.pl && !!quem(G) && !s.bo.length, icon: '🌱', title: 'Um boato de presente', dx: 'O boato que você plantou',
  setup: G => { const K = Object.keys(X.PLANTA).filter(k => !X.PLANTA[k][6] || X.PLANTA[k][6](G)), a = B.fresco ? B.fresco('fa_pl', K) : B.pick(K), b = B.pick(K.filter(k => k !== a)); return { L: [a, b], n: quem(G).n }; },
  text: (G, c) => `${c.n} diz que os jornais vão inventar alguma coisa de qualquer jeito, e que é melhor a invenção ser sua. Trouxe duas prontas.`,
  choices: Object.keys(X.PLANTA).map(k => ({ t: X.PLANTA[k][0], cond: (G, c) => !!(c && c.L && c.L.includes(k)), fx: (G, c) => { st(G).pl = { k, y: G.year }; B.fame(2); return { t: `${c.n} contou para uma pessoa só, pedindo segredo. Na sexta-feira já estava no rádio.`, dx: 'O boato que você plantou' }; } }))
    .concat({ t: 'Nenhuma. Que falem do meu trabalho', fx: (G, c) => { st(G).pl = { k: 'azul', y: G.year, no: 1 }; delete st(G).pl; st(G).lk.pl0 = G.year; return { t: `${c.n} guardou as duas na pasta. No mês seguinte publicaram que você tem alergia a segunda-feira.`, dx: 'O boato que você não quis' }; } }) });
const livres = (G, x) => Object.keys(X.BOATO).filter(k => !x.s.bo.some(b => b.k === k) && X.BOATO[k].ok(x));
const bctx = G => { const x = ctx(G); x.irm = B.npcs('irmao').filter(p => p.age >= 18 && !p.away)[0] || null; return x; };
cena('fa_boato', { min: 18, max: 86, once: false, cond: (G, s) => F(G, 40) && G.year - s.y0 >= 2 && s.bo.length < 4 && (!s.bo.length || G.year - s.bo[s.bo.length - 1].y >= 6) && (!s.pl || G.year - s.pl.y >= 3) && livres(G, bctx(G)).length > 0, icon: '🗞️', title: 'Andam dizendo',
  dx: (G, c) => `O boato ${c.k === 'cafe' ? 'do bom-dia' : { idade: 'da idade', irmao: 'de quem faz tudo', separa: 'da separação', dente: 'dos dentes', fortuna: 'da fortuna', cabra: 'das cabras', banho: 'do banho', febre: 'da voz' }[c.k]}`,
  setup: G => { const x = bctx(G), L = livres(G, x); if (!L.length) return null; const k = B.fresco ? B.fresco('fa_bo', L) : B.pick(L), d = X.BOATO[k], p = d.p ? d.p(x) : null, A = quem(G); return Object.assign({ k, v: d.v(x), y: G.year, A: A ? A.n : '' }, p ? { p } : {}, k === 'cafe' ? { n: alguem(G, 'f').n } : {}); },
  text: (G, c) => `Andam dizendo ${X.BOATO[c.k].q(c)}. ${X.BOATO[c.k].t(c)}`,
  choices: [
    { t: 'Desmentir', fx: (G, c) => reg(G, c, 0, X.BOATO[c.k].d(c)) },
    { t: 'Confirmar', fx: (G, c) => { B.fame(1); return reg(G, c, 1, X.BOATO[c.k].k(c)); } },
    { t: () => `Ficar quiet${B.o()}`, fx: (G, c) => reg(G, c, 2, frase('quieto', X.QUIETO)()) },
    { t: (G, c) => `Deixar com ${c.A}`, cond: (G, c) => !!(c && c.A), fx: (G, c) => { const pt = !st(G).bo.some(b => b.pt); return reg(G, c, 3, (pt ? X.PATO : X.DOIS)(c.A), pt); } }
  ] });
const reg = (G, c, e, t, pt) => { const b = { k: c.k, v: c.v, e, y: G.year }; if (c.p) b.p = c.p.id; if (c.n) b.n = c.n; if (pt) b.pt = 1; st(G).bo.push(b); return t; };
// boato velho num livro: o que você plantou, o que negou e era verdade, o que confirmou e era mentira
const doLivro = G => { const s = st(G), L = []; if (s.pl && G.year - s.pl.y >= 12) L.push({ q: X.PLANTA[s.pl.k][1], y: s.pl.y, z: 0 }); for (const b of s.bo) if (G.year - b.y >= 12 && !b.pt) { const q = qBoato(G, b), z = b.v && b.e === 0 ? 1 : !b.v && b.e === 1 ? 2 : b.e === 2 ? 3 : -1; if (q && z > 0) L.push({ q, y: b.y, z }); } return L; };
cena('fa_livro', { min: 38, max: 96, cond: (G, s) => s.px >= 50 && G.fame >= 20 && doLivro(G).length > 0, icon: '📕', title: 'Capítulo sete', dx: 'O livro sobre você', setup: G => { const L = doLivro(G); return L.length ? Object.assign({ a: alguem(G) }, L[0]) : null; },
  text: (G, c) => `Saiu um livro sobre a sua vida, de alguém que nunca falou com você. O capítulo sete prova, com três testemunhas, ${c.q}. ${[`Quem inventou isso foi você, em ${c.y}.`, `Em ${c.y}, você jurou que não.`, `Era mentira, e você confirmou em ${c.y}, por graça.`, `Em ${c.y}, você preferiu não responder.`][c.z]}`,
  choices: [
    { t: 'Escrever para a editora', fx: (G, c) => [`A editora respondeu com educação: três testemunhas contra uma. Você não consegue provar que inventou.`, 'Você contou que era verdade. Saiu uma errata de duas linhas, pedindo desculpas por você.', `Mandaram de volta o recorte de ${c.y}, com a sua confirmação sublinhada. “Está tudo documentado.”`, 'Você escreveu, enfim, a resposta que não deu na época. Agradeceram e avisaram que o livro já foi impresso.'][c.z] },
    { t: 'Comprar e ler', fx: () => { hap(2); return 'A pessoa do livro dorme melhor do que você e nunca perde a chave. No capítulo sete, você torceu por ela.'; } },
    { t: 'Entrar na fila do lançamento', fx: (G, c) => { B.fame(1); hap(3); return boa(`${c.a.n}, ${g2(c.a, 'o autor', 'a autora')}, abriu o livro sem levantar a cabeça e perguntou para quem era. Você soletrou.`); } }
  ] });
cena('fa_estatua', { min: 46, max: 90, cond: (G, s) => F(G, 70) && !s.et && !(G.pl && G.pl.es) && G.year - s.y0 >= 14, icon: '🗿', title: 'Em bronze', dx: 'A sua estátua',
  text: 'A prefeitura inaugurou uma estátua sua na praça. Puxaram o pano. É uma pessoa de bronze, isso ninguém discute.',
  choices: [
    { t: 'Dizer que ficou igual', fx: G => { st(G).et = G.year; kar(2); return 'O escultor chorou. Desde então, nas fotos com turista, você faz a cara da estátua, para ninguém reclamar.'; } },
    { t: 'Perguntar quem é', fx: G => { st(G).et = G.year; return 'Fez-se um silêncio de inauguração. Na semana seguinte puseram uma placa com o seu nome, maior do que a estátua.'; } },
    { t: 'Pedir para mexerem só no nariz', fx: G => { st(G).et = G.year; hap(2); return 'Mexeram. Agora o nariz é seu, e o resto continua sendo de outra pessoa.'; } }
  ] });

// ---------- a descida e a volta ----------
cena('fa_bone', { min: 24, max: 96, urg: 1, cond: (G, s) => queda(G, s) && G.fame < 28, icon: '🧢', title: 'De boné', dx: 'O boné e os óculos escuros',
  text: 'Você saiu de boné e óculos escuros, como sempre. Ninguém olhou. Você tirou os óculos. Ninguém olhou.',
  choices: [
    { t: 'Tirar o boné também', fx: () => 'A moça da farmácia olhou, sorriu e perguntou se você tinha o cartão da loja.' },
    { t: 'Pôr tudo de volta e ir embora', fx: () => { hap(2); return 'Na esquina, um cachorro começou a te seguir. Você andou mais devagar, para ele conseguir.'; } },
    { t: 'Tomar um sorvete, já que dá', fx: G => { hap(7); FA.viu(G, 'sorvete'); return boa(`Você tomou o sorvete inteiro, sentad${B.o()} num banco, sem derreter em foto nenhuma. Fazia ${B.anos(Math.max(2, G.year - st(G).y0))}.`); } }
  ] });
cena('fa_onde', { min: 28, max: 90, cond: (G, s) => queda(G, s) && G.fame < 38 && !s.m.vo, icon: '📺', title: 'Por onde anda', dx: 'O quadro “Por onde anda”',
  text: 'Ligaram da televisão. É para o quadro “Por onde anda”. Queriam saber por onde você anda. Você estava na cozinha.',
  choices: [
    { t: 'Ir e contar a vida de hoje', fx: G => { volta(G, 9); const j = B.jobTitle(); return boa(j && G.job ? `Você contou que hoje trabalha como ${j.toLowerCase()}. A apresentadora fez cara de pena. Você fez cara de quem tem férias.` : 'Você contou que hoje dorme cedo e cuida de uma planta. A apresentadora fez cara de pena. A plateia, de inveja.'); } },
    { t: 'Mandar um vídeo da cozinha', fx: G => { volta(G, 12); hap(4); return boa('São quarenta segundos, com o feijão no fogo. No meio, você mexe a panela. Quatro milhões de pessoas viram, e metade pediu a receita.'); } },
    { t: 'Agradecer e não ir', fx: () => 'Fizeram o quadro sem você, com uma foto antiga e música triste. A vizinha tocou a campainha para saber se estava tudo bem.' }
  ] });
cena('fa_careta', { min: 26, max: 92, cond: (G, s) => queda(G, s) && G.fame < 42 && !s.cs.includes('cn') && !s.m.vo, icon: '🧾', title: 'A cara do boleto', dx: 'A careta que voltou',
  text: (G) => `Acharam um vídeo seu de ${st(G).pxY}, pausaram na pior careta e escreveram embaixo: “eu, abrindo o boleto”. Já está em todos os grupos, inclusive no da sua família.`,
  choices: [
    { t: 'Refazer a careta', fx: G => { volta(G, 10); return boa('Você refez a careta com um boleto de verdade na mão. Gente de dezesseis anos te seguiu, achando que era um personagem.'); } },
    { t: 'Pedir para apagarem', fx: G => { volta(G, 7); return 'Apagaram uma. No lugar nasceram trezentas, e numa delas a legenda é o seu pedido.'; } },
    { t: 'Usar também', fx: G => { volta(G, 5); hap(5); return boa('Você respondeu a uma cobrança com a própria careta. Deram mais dez dias.'); } }
  ] });
const neto = () => B.npcs('neto').filter(p => p.age >= 7 && p.age <= 16 && !p.away)[0] || null;
const NUM = { mu: 'cantou o refrão', fb: 'fez onze embaixadinhas', cn: 'chorou só com o olho esquerdo', pl: 'fez um discurso de quarenta segundos', tb: 'gravou uma abertura', ob: 'saltou por cima do tapete' };
cena('fa_neta', { min: 46, max: 98, urg: 1, cond: (G, s) => queda(G, s) && G.fame < 40 && !!neto(), icon: '📱', title: 'O nome igualzinho', dx: (G, c) => `${c.p.first} pesquisou o seu nome`, setup: G => { const p = neto(); return p && { p, m: NUM[tipo(G, st(G))] || 'imitou a si ' + B.g('mesmo', 'mesma') }; },
  text: (G, c) => `${c.p.first} veio te mostrar o celular. “Olha, tem uma pessoa famosa com o nome igualzinho ao seu.”`,
  choices: [
    { t: 'Dizer que é coincidência', fx: (G, c) => { volta(G, 6); B.bond(c.p, 4); return boa(`“Eu falei”, disse ${c.p.first} para o celular. Na segunda-feira os colegas desconfiaram. Na terça vieram dezoito para o lanche.`); } },
    { t: 'Fazer uma demonstração', fx: (G, c) => { volta(G, 11); B.bond(c.p, 6); hap(5); return boa(`Você ${c.m} no meio da cozinha. ${c.p.first} filmou. Nove milhões de pessoas assistiram, e o comentário mais curtido foi: “tá, mas e o bolo ali atrás?”.`); } },
    { t: 'Abrir a caixa do armário', fx: (G, c) => { volta(G, 4); B.bond(c.p, 10); return boa(`Havia fotos, uma faixa e um crachá de ${st(G).pxY}. ${c.p.first} vestiu tudo de uma vez e saiu para mostrar à vizinhança.`); } }
  ] });
cena('fa_neto', { min: 46, max: 98, cond: (G, s) => s.px >= 65 && G.fame >= 45 && !!neto(), icon: '🥐', title: 'Personalidade importante', dx: (G, c) => `O trabalho de ${c.p.first}`, setup: () => { const p = neto(); return p && { p }; },
  text: (G, c) => `${c.p.first} tem um trabalho de escola sobre uma personalidade importante. Veio pedir a sua ajuda, com a cartolina debaixo do braço. Escolheu quem inventou o pão de forma.`,
  choices: [
    { t: 'Ajudar e não comentar', fx: (G, c) => { B.bond(c.p, 8); hap(3); return boa(`Vocês recortaram pão até as dez da noite. Tirou nove. No rodapé, bem pequeno: “agradeço ${B.g('ao meu avô', 'à minha avó')}, que também fez umas coisas”.`); } },
    { t: 'Perguntar se não esqueceu ninguém', fx: (G, c) => { B.bond(c.p, 3); return `${c.p.first} pensou bastante. “O da manteiga?”`; } },
    { t: 'Mostrar os seus prêmios', fx: (G, c) => { B.bond(c.p, 4); return `${c.p.first} ouviu tudo com muito respeito e perguntou se algum era de pão.`; } }
  ] });

// ---------- a surpresa: o caderno ----------
cena('fa_caderno', { min: 58, max: 108, urg: 2, cond: (G, s) => !!s.fn && !s.cg && ((G.year - s.fn.b >= 44 && G.me.age >= 62) || (G.me.age >= 76 && G.year - s.fn.b >= 24)), icon: '📓', title: 'Um caderno espiral', dx: (G, c) => `O caderno de ${c.n}`, setup: G => { const f = st(G).fn, c = caderno(G), p = c.find(l => l.p) || c[0]; return { n: f.n, g: f.g, i: G.year - f.b, c: f.c, y: p.y, t: p.t, s: X.SAN(st(G)) }; },
  text: (G, c) => `Tocaram a campainha. Era ${c.n}, ${B.anos(c.i)}, ${B.deCid(c.c)}, com um caderno espiral apertado no peito. “A gente já se escreveu. Foi sobre um sanduíche.”`,
  choices: [
    { t: 'Ler ali mesmo, na porta', fx: (G, c) => leu(G, c, `Você leu em pé, uma linha por década. Parou na de ${c.y}.`, 9) },
    { t: 'Convidar para entrar e fazer dois sanduíches', fx: (G, c) => leu(G, c, `Você fez dois: ${c.s}. ${c.n} comeu devagar e virou o caderno para o seu lado. Você parou na linha de ${c.y}.`, 13) },
    { t: 'Pedir que termine primeiro', fx: (G, c) => { const s = st(G); s.cg = 2; s.cy = G.year; hap(6); return boa(`“Falta mesmo a última linha”, disse ${c.n}, e levou o caderno de volta. Você ficou na porta até o carro virar a esquina.`); } }
  ] });
const leu = (G, c, ab, h) => { const s = st(G); s.cl = caderno(G).map(z => [z.y, z.t, z.p || 0]); s.cg = 1; s.cy = G.year; hap(h); B.memory(`O caderno de ${c.n}`, '📓'); const fim = `Você tinha esquecido. O caderno, não.`; return { t: `${ab} “${c.t}” ${fim}`, c: 'good', html: `<p>${esc(ab)}</p>${folha(caderno(G))}<p>${esc(fim)}</p>` }; };

// ---------- quem foi famoso na infância ----------
const oQue = G => { const c = G.career || {}; return c.music && c.music.kid ? 'cantando' : 'gravando'; };
cena('fa_mi_festa', { min: 7, max: 13, urg: 1, cond: (G, s) => !!s.mi && G.me.age <= 13, icon: '🎈', title: 'Acharam que você não podia', dx: (G, c) => `O aniversário de ${c.f.n}`, setup: G => ({ f: alguem(G), q: oQue(G) }),
  text: (G, c) => `A sua turma toda foi ao aniversário de ${c.f.n}. Ninguém te chamou. “A gente achou que você ia estar ${c.q}.”`,
  choices: [
    { t: 'Dizer que estava mesmo', fx: () => { hap(-3); return 'De noite você fez um aniversário no quarto, com três bonecos e um copo. Um dos bonecos chegou atrasado e pediu desculpas.'; } },
    { t: 'Fazer uma festa e chamar todo mundo', fx: (G, c) => { hap(8); return boa(`Vieram vinte e dois, e ninguém pediu para você cantar. ${c.f.n} trouxe um pedaço do bolo que tinha guardado para você. Estava duro e estava ótimo.`); } },
    { t: 'Pedir uma semana de folga', fx: () => { const q = cria(); hap(6); return boa(`${cap(q.t)} ${q.pl ? 'desmarcaram' : 'desmarcou'} tudo. Você foi à aula cinco dias seguidos e tirou seis em matemática, muito feliz.`); } }
  ] });
cena('fa_mi_conta', { min: 9, max: 17, urg: 1, cond: (G, s) => !!s.mi && s.mi.q == null && G.kidSave > 0 && G.me.age < 18, icon: '🧮', title: 'A conversa da cozinha', dx: 'A conversa da cozinha', setup: () => ({ q: cria() }),
  text: (G, c) => `Você levantou para beber água e ouviu ${c.q.t} na cozinha, falando baixo do seu dinheiro. Havia uma calculadora na mesa.`,
  choices: [
    { t: 'Entrar e perguntar quanto tem', fx: (G, c) => { st(G).mi.q = 1; hap(4); return boa(`Primeiro foi um susto. Depois puxaram uma cadeira para você e mostraram tudo, coluna por coluna. Você entendeu metade. Gostou da cadeira.`); } },
    { t: 'Beber a água e voltar para a cama', fx: G => { st(G).mi.q = 0; return 'Você bebeu bem devagar, para dar tempo de ouvir. “É do quarto lá de cima”, alguém disse. Podia ser a goteira.'; } },
    { t: 'Perguntar, no café da manhã, se pode parar', fx: (G, c) => { st(G).mi.q = 2; hap(6); return boa(`Fez-se um silêncio de torrada. “Pode”, ${c.q.pl ? 'disseram, quase juntos' : 'foi a resposta, na mesma hora'}. Você não parou. Só queria saber se podia.`.replace('quase juntos', c.q.g === 'f' ? 'quase juntas' : 'quase juntos')); } }
  ] });
cena('fa_mi_18', { min: 18, max: 18, cond: (G, s) => !!s.mi && s.mi.v > 0, icon: '🧾', title: 'A pasta azul', dx: 'A pasta azul', setup: G => { const q = cria(), s = st(G); return { q, v: s.mi.v, n: Math.max(1, G.year - s.mi.y0), r: q.b < 42 ? 1 : 0 }; },
  text: (G, c) => `Você fez dezoito. ${cap(c.q.t)} ${c.q.pl ? 'puseram' : 'pôs'} uma pasta azul na mesa. Dentro estavam a senha da conta, com ${B.fmt(c.v)}, e ${B.anos(c.n)} de notas fiscais.`,
  choices: [
    { t: 'Ler as notas, uma por uma', fx: (G, c) => { if (c.r) { hap(-4); return 'Um terço das notas era de um carro que nunca te buscou. Você dobrou essas e guardou no bolso. A conversa durou o inverno inteiro.'; } hap(5); return boa(`Aulas, táxi, duas gripes, o bolo dos dez anos. No meio havia ${B.fmt(B.price(1.2))} de bala, com a data. A conta fechava.`); } },
    { t: 'Fechar a pasta e agradecer', fx: (G, c) => { B.parents().forEach(p => B.bond(p, c.r ? 2 : 6)); return c.r ? `Você agradeceu. ${cap(c.q.t)} não ${c.q.pl ? 'olharam' : 'olhou'} para você. A pasta foi para a estante, e ninguém encosta nela.` : boa(`${cap(c.q.t)} ${c.q.pl ? 'respiraram' : 'respirou'}. “Tem uma nota de bala aí dentro.” Você disse que lembrava da bala.`); } },
    { t: 'Perguntar se valeu a pena', fx: (G, c) => { B.parents().forEach(p => B.bond(p, 5)); hap(3); return boa(`Ninguém respondeu na hora. De manhã havia um bilhete na geladeira: “${c.q.pl ? 'a gente também estava aprendendo' : 'eu também estava aprendendo'}. Você trabalhava muito bem. Devia ter brincado mais.”`); } }
  ] });
B.on('year', G => {
  if (!G || G.dead || !G.fa || !G.fa.mi || G.me.age !== 18 || !(G.kidSave > 0) || B.kidHer(G) || !vale(G) || G.evDone.fa_mi_18 != null) return;
  st(G).mi.v = G.kidSave; semSorte(() => fire1.call(B, CN.fa_mi_18, true));
}, 91);

// ======================================================================
// A VAGA: quem não consegue comprar pão não vai à xepa como se nada fosse. A cena entra no lugar do popup morno
// ======================================================================
const usados = (() => { const s = new Set(), S = B.sys.saga && B.sys.saga.X; if (S) for (const T of ['F', 'PE']) for (const k in S[T] || {}) for (const w of S[T][k].w || []) s.add(w[0]); return s; })();
const MORNO = new Set(('x_paparazzi x_fa_obcecado x_escandalo a_reuniao_pais a_feira_ciencias a_primeiro_dia_aula a_reencontro_turma w_reencontro_turma rl_reencontro_turma rz_onibus_lotado rz_ubobo_cardapio rz_enquete_bairro rz_feira_xepa rz_padaria_segredo rz_fila_banco rz_foto_documento '
  + 'rz_black_friday rz_rifa_vizinho rz_vizinha_fofoca rz_vendedor_trem rz_vendedor_panela rz_reporter_tv rz_promo_mercado rz_galo rz_tampinha rz_bingo rz_radio_sorteio rz_cobrador_troco rz_praia_lotada rz_cabeleireiro rz_visita_inesperada rz_quermesse rz_zap_audio rz_falta_luz rz_mau_olhado '
  + 'a_motorista_app a_academia a_dieta_moda a_influencer a_corrida_rua a_sosia a_conselho_ponto a_pressao_farmacia a_hidroginastica a_baile a_excursao a_curso_informatica a_assembleia_condominio a_golpe_link a_celular_idoso a_batida_estacionamento '
  + 'md_pelada md_churras_vizinho md_corrida_1 md_beach_tennis md_smartwatch md_gerente md_jardim md_grupo_familia md_dentista ol_bico ol_feira ol_consulta ol_senha ol_prova_vida ol_aparecida ol_gramado ol_coral ol_bingo ol_artesanato ol_pix ol_fila_briga ol_novela_final '
  + 'hm_nb_fofoca hm_nb_reuniao hm_nb_vaga ci_mesario hol_elei_mesario hol_trabalho hol_junina_quermesse hol_rev_metas hol_niver_surpresa cr_retrato ya_delivery ya_vaga_falsa ya_kit_canetas ya_caronas').split(' ').filter(id => !usados.has(id)));
FA.MORNO = MORNO;
// cena com prazo (carta, envelope, caderno) adia qualquer popup avulso do sorteio: sem corrente, sem encruzilhada do E se?, fora das carreiras. O adiado volta outro ano
const avulso = e => e.p > 0 && e.p < 0.2 && !usados.has(e.id) && !/^(cn|mu|ft|pl|tb|ob|ry|ml|as|rb|em|fa)_/.test(e.id) && !(B.sys.ese && B.sys.ese.EV && B.sys.ese.EV[e.id]);
const COMBINA = { a_reuniao_pais: 'fa_escola', a_primeiro_dia_aula: 'fa_escola', a_feira_ciencias: 'fa_teatro', rz_padaria_segredo: 'fa_padaria', rz_promo_mercado: 'fa_padaria', rz_onibus_lotado: 'fa_onibus', rz_cobrador_troco: 'fa_onibus', x_paparazzi: 'fa_portao', x_escandalo: 'fa_boato', x_fa_obcecado: 'fa_carta', hm_nb_fofoca: 'fa_boato', rz_vizinha_fofoca: 'fa_boato', a_reencontro_turma: 'fa_amigo', rl_reencontro_turma: 'fa_amigo', w_reencontro_turma: 'fa_amigo', ol_consulta: 'fa_hospital', a_pressao_farmacia: 'fa_hospital', rz_reporter_tv: 'fa_professora', md_grupo_familia: 'fa_parente' };
const PESO = { fa_carta: 7, fa_portao: 2, fa_planta: 2.5, fa_boato: 1.6, fa_padaria: 2, fa_livro: 1.6, fa_velorio: 8, fa_onde: 2.5, fa_careta: 2.5 };
const prontas = G => Object.values(CN).filter(e => e.id !== 'fa_mi_18' && (e.once === false || G.evDone[e.id] == null) && G.me.age >= e.min && G.me.age <= e.max && (() => { try { return e.cond(G); } catch (er) { console.error('fama cond', e.id, er); return false; } })());
const PRESSA = e => (e.urg === 2 && B.G.me.age >= 68 ? 3 : e.urg || 0);
const escolhe = (G, e) => {
  const s = st(G), ha = s.py == null ? 9 : G.year - s.py, morno = MORNO.has(e.id); if (ha < 1) return null;
  let L = prontas(G); if (!L.length) return null;
  if (luto(G)) { L = L.filter(z => z.id === 'fa_velorio'); if (!L.length) return null; }
  const U = L.filter(z => z.urg || z.id === 'fa_velorio' || (z.id === 'fa_carta' && G.year - s.y0 >= 1));
  if (!morno) { if (!U.length || (ha < 3 && !U.some(z => PRESSA(z) > 2)) || Math.random() > (U.some(z => PRESSA(z) > 2 || (z.id === 'fa_carta' && G.year - s.y0 >= 3)) ? 0.7 : 0.3)) return null; return B.pickW(U, z => 1 + PRESSA(z) * 2); }
  const cb = COMBINA[e.id], par = cb && L.find(z => z.id === cb);
  if (!par && !U.length && (ha < 2 || Math.random() > (ha >= 5 ? 0.85 : 0.6))) return null;
  return B.pickW(L, z => (PESO[z.id] || 1) * (z === par ? 7 : 1) * (z.urg ? 4 : 1));
};
const fire1 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (e && e.choices && !force && !e.chain && G && G.fa && (MORNO.has(e.id) || avulso(e)) && vale(G)) {
    let z = null; try { z = semSorte(() => escolhe(G, e)); } catch (er) { console.error('fama vaga', er); }
    if (z && semSorte(() => fire1.call(B, z, true))) { if (MORNO.has(e.id)) G.evDone[e.id] = G.me.age; st(G).py = G.year; return true; }
  }
  return fire1.apply(this, arguments);
};

// ======================================================================
// O CADERNO DO FÃ: montado na hora, sempre igual, com o que aconteceu de verdade
// ======================================================================
const caderno = (G, fim) => {
  const s = G.fa, f = s && s.fn; if (!f) return [];
  if (s.cg === 1 && Array.isArray(s.cl)) { // o caderno ficou com você: o que já leu não muda, e só entra a linha do fim
    const L = s.cl.map(z => ({ y: z[0], t: z[1], p: z[2] })); return fim ? L.concat(monta(G, fim).filter(z => z.z)) : L;
  }
  return monta(G, fim);
};
// quem adotou um bicho de pelo e ainda o tinha naquele ano
const bicho = y => B.G.npcs.filter(p => p.rel === 'pet' && p.first && ['Cachorro', 'Gato', 'Coelho', 'Hamster'].includes(p.species) && B.G.birthYear + (p.met || 0) <= y && (p.alive ? B.G.year : p.deathYear || 0) >= y)[0];
const monta = (G, fim) => {
  const s = G.fa, f = s.fn;
  const pg = (k, L) => L[hash(f.n + G.me.first + k) % L.length], ate = G.year, R = [], tp = tipo(G, s), nD = Math.floor((ate - f.y) / 10) + 1;
  const usei = new Set(), fato = y => { // uma lembrança com nome, do que saiu naqueles anos
    const O = [], perto = z => z >= y - 7 && z <= y + 2;
    try { if (s.cs.includes('mu')) for (const m of B.sys.musica.lancadas(G)) if (perto(m.l)) O.push(['mu', B.sys.musica.tit(m), m.h ? 3 : 1]); } catch (e) { /* sem disco */ }
    if (s.cs.includes('cn')) for (const o of obras(G)) if (perto(o.ano) && o.q >= 0) O.push(['cn', o.t, o.premio ? 3 : 1]);
    try { if (s.cs.includes('fb')) for (const h of G.ft.hs || []) if (h.a <= y && (h.b || ate) >= y - 6) { const c = B.sys.futebol.club(h.c); if (c && c.n) O.push(['fb', c.n, 2]); } } catch (e) { /* sem clube */ }
    if (s.cs.includes('pl') && y >= s.y0) O.push(['pl', '', 1]); if (s.cs.includes('tb')) O.push(['tb', '', 1]);
    O.sort((a, b) => b[2] - a[2] || hash(a[1] + y) - hash(b[1] + y));
    for (const o of O.slice(0, 6)) { const L = X.FATO[o[0]].map((t, i) => [o[0] + i, t]).filter(z => !usei.has(z[0])); if (!L.length) continue; const z = L[hash(o[1] + y) % L.length]; usei.add(z[0]); return z[1](o[1]); }
    const L = X.FATO.qq.map((t, i) => ['qq' + i, t]).filter(z => !usei.has(z[0])); if (!L.length) return null; const z = L[hash(f.n + y) % L.length]; usei.add(z[0]); return z[1]();
  };
  const fama = y => { const h = (G.hist || []).find(z => z.a === y - G.birthYear); return h ? h.fame || 0 : G.fame || 0; };
  const pq = s.pq.filter(z => z[1] > f.y && z[1] <= ate && gesto(z[0])), ALTO = ['cafe', 'sorvete', 'onibus', 'dino', 'vez', 'mesa2', 'mesa', 'porta'];
  const q = pq.filter(z => z[1] >= f.y + 5).sort((a, b) => (ALTO.includes(b[0]) ? 1 : 0) - (ALTO.includes(a[0]) ? 1 : 0) || hash(a[0] + f.n) - hash(b[0] + f.n))[0] || pq[0], iq = q ? Math.max(1, Math.floor((q[1] - f.y) / 10)) : Math.min(2, nD - 1);
  const dec = z => Math.max(1, Math.floor((z - f.y) / 10)), vaga = {}; // cada lembrança com data vai para a sua década
  if (f.p && s.lk.fa2 && s.lk.fa2 <= ate && dec(s.lk.fa2) !== iq) vaga[dec(s.lk.fa2)] = [s.lk.fa2, X.PROF[f.p][1]];
  if (f.k && f.k.y <= ate && dec(f.k.y) !== iq && !vaga[dec(f.k.y)]) vaga[dec(f.k.y)] = [f.k.y, X.CDK(f.k)];
  for (let i = 0; i < Math.max(nD, iq + 1); i++) {
    const y = f.y + i * 10, a = 14 + i * 10; let t = null, yy = y, p = 0;
    if (!i) { t = s.sf ? X.CD0.f() : X.CD0.s(s); if (nD < 2 && !q) p = 1; }
    else if (i === iq && !q) { const b = bicho(y); t = b ? X.PELO(b.first) : pg('san', X.SANTV)(X.SAN(s).replace(', e só', '')); p = 1; }
    else if (i === iq) { t = `${X.PEQ(gesto(q[0]))} ${pg('tail', X.TAIL)}`; yy = q[1]; p = 1; }
    else if (vaga[i]) [yy, t] = vaga[i];
    else if (fim && y > ate - 3) t = null;
    else if (a >= 34 && fama(y) < 25 && s.px >= 40 && !usei.has('bx')) { usei.add('bx'); t = pg('bx', X.BAIXA); }
    else if (a === 54) t = pg('54', X.CD54);
    else if (a === 64) t = X.CD64(f.k);
    else if (a > 64) t = pg('z' + i, X.CDZ);
    else t = fato(y);
    if (t) R.push({ y: yy, t, p });
  }
  R.sort((a, b) => a.y - b.y);
  if (fim) R.push({ y: ate, t: pg('fim', X.FIM[(G.fame || 0) >= 45 ? 0 : 1]), z: 1 });
  return R;
};
FA.caderno = caderno;
const folha = L => `<ol class="fa-cd">${L.map(l => `<li${l.p ? ' class="p"' : ''}><b>${l.y}</b><span>${esc(l.t)}</span></li>`).join('')}</ol>`;

// ======================================================================
// A TELA: a curva e a gente dela
// ======================================================================
let SEL = null, ANO = null;
const marcos = (G, s) => { const M = [], poe = (y, i, t, d) => { if (y) M.push({ y, i, t, d }); };
  poe(s.m.rua, '👀', 'A primeira vez', 'Foi quando a rua começou a virar a cabeça.');
  if (s.px >= 28) poe(s.pxY, '⭐', 'O auge', caiuG(G, s) ? 'O auge. Na hora, ninguém avisa.' : 'O ponto mais alto, até agora.');
  poe(s.m.ze, '🧢', 'O ano sem foto', 'Doze meses, e ninguém pediu foto.'); poe(s.m.vo, '🔁', 'A volta', 'Voltaram a virar a cabeça.');
  return M.sort((a, b) => a.y - b.y); };
const caiuG = (G, s) => G.fame <= s.px - 10 && G.year - s.pxY >= 5;
const W = 340, H = 150, PX = 8, PT = 14, PB = 22;
const curva = (G, s) => {
  const D = (G.hist || []).map(h => ({ y: G.birthYear + h.a, a: h.a, f: h.fame || 0 })), i0 = Math.max(0, D.findIndex(d => d.f >= 8) - 1); let L = D.slice(i0); if (L.length < 2) L = D.slice(-2); if (L.length < 2) L = [{ y: G.year - 1, a: G.me.age - 1, f: 0 }, { y: G.year, a: G.me.age, f: G.fame || 0 }];
  const y0 = L[0].y, y1 = L[L.length - 1].y, px = y => PX + (W - 2 * PX) * (y - y0) / Math.max(1, y1 - y0), max = Math.max(50, ...L.map(d => d.f)), py = f => PT + (H - PT - PB) * (1 - f / max);
  return { L, px, py, y0, y1 };
};
const textoAno = (G, s, d) => { const m = marcos(G, s).find(z => z.y === d.y), e = fatoAno(G, s, d.y); return `<b>${d.y}, ${B.anos(d.a)}</b>${esc(m ? m.d : e || X.HOJE(d.f))}`; };
const fatoAno = (G, s, y) => { if (s.fn && s.fn.y === y) return `Chegou a carta de ${s.fn.n}, em papel de caderno.`; if (s.fo && s.fo.y0 === y) return `${s.fo.n} parou o carro vermelho no seu portão.`; if (s.pl && s.pl.y === y) return `Você inventou ${X.PLANTA[s.pl.k][1]}.`; const b = s.bo.find(z => z.y === y); if (b) { const q = qBoato(G, b); if (q) return `Andavam dizendo ${q}.`; } if (s.et === y) return 'Inauguraram a sua estátua.'; if (s.cy === y) return `${s.fn.n} trouxe o caderno.`; return ''; };
const svg = (G, s) => {
  const c = curva(G, s), P = c.L.map(d => `${c.px(d.y).toFixed(1)} ${c.py(d.f).toFixed(1)}`), base = H - PB, M = marcos(G, s).filter(m => m.y >= c.y0 && m.y <= c.y1);
  const passo = c.y1 - c.y0 > 45 ? 20 : c.y1 - c.y0 > 14 ? 10 : 5; let eixo = ''; for (let y = Math.ceil(c.y0 / passo) * passo; y <= c.y1; y += passo) { const x = c.px(y); if (x > 16 && x < W - 16) eixo += `<text x="${x.toFixed(1)}" y="${H - 6}" text-anchor="middle">${y}</text><path d="M${x.toFixed(1)} ${base}v4"/>`; }
  const f = y => (c.L.find(d => d.y === y) || { f: 0 }).f;
  return `<svg class="fa-sv" viewBox="0 0 ${W} ${H}" role="img" aria-label="A sua fama, ano a ano, de ${c.y0} a ${c.y1}. O ponto mais alto foi em ${s.pxY}."><path class="fa-ar" d="M${c.px(c.y0).toFixed(1)} ${base}L${P.join('L')}L${c.px(c.y1).toFixed(1)} ${base}Z"/><path class="fa-ln" d="M${P.join('L')}"/><g class="fa-ex"><path d="M${PX} ${base}H${W - PX}"/>${eixo}</g><path class="fa-cu" d=""/>${M.map(m => `<circle class="fa-pt" cx="${c.px(m.y).toFixed(1)}" cy="${c.py(f(m.y)).toFixed(1)}" r="5"/>`).join('')}<circle class="fa-se" r="7" cx="-20" cy="-20"/></svg>`;
};
const historia = (G, s, k) => {
  const x = ctx(G), L = s.lk, o = [];
  if (k === 'fn') { o.push(s.sf ? `Escreveu em ${s.fn.y}, com 14 anos, para saber o seu sanduíche. Você mandou uma foto. ${x.F.E} perguntou de novo.` : `Escreveu em ${s.fn.y}, com 14 anos, para saber o seu sanduíche. Você respondeu: ${X.SAN(s)}.`); if (L.fa1) o.push(`Em ${L.fa1}, foi te ver com o seu nome errado na camiseta.`); if (L.fa2 && s.fn.p) o.push(`Em ${L.fa2}, vocês se esbarraram no trabalho ${x.F.d}.`); if (L.fa3 && s.fn.k) o.push(`É ${g2(s.fn, 'pai', 'mãe')} de ${s.fn.k.n}.`); if (L.fasan) o.push(`O sanduíche “${x.nome}” continua no cardápio.`); if (L.faquiz) o.push('Sabe mais da sua vida do que você, e tem o vídeo para provar.'); if (s.cg === 2) o.push('Está com o caderno. Falta a última linha.'); }
  if (k === 'as') { const A = quem(G); o.push(agenda(G) ? `Cuida da sua agenda desde ${A.y0} e, de quebra, dos incêndios.` : `Atende os jornais no seu lugar desde ${A.y0}.`); const d = s.bo.filter(b => b.e === 3).length; o.push(d ? `Já fez sumir ${d === 1 ? 'um boato' : d + ' boatos'}. Nunca contou como.` : 'Tem uma pasta que você nunca abriu.'); }
  if (k === 'fo') { o.push([`Você levou café no primeiro dia, em ${s.fo.y0}.`, `Você pulou o muro para fugir da câmera, em ${s.fo.y0}. A foto existe.`, `Você posou no primeiro dia, em ${s.fo.y0}. Não adiantou.`][s.fo.e]); if (s.fo.f) o.push(s.ev === 1 ? `Vendeu o carro em ${s.fo.f} e deixou uma foto que nunca ofereceu a ninguém. ${s.et2 || ''}` : `Vendeu o carro em ${s.fo.f} e deixou um envelope. Você ainda não abriu.`); else o.push('O carro continua no portão. Você já sente falta quando não está.'); }
  if (k === 'pd') o.push(L.pao2 ? `Aposentou-se em ${L.pao2}. O quinto pão era dele.` : `Quatro pães no saco, às cinco, desde ${s.pd.y}. Ele nunca disse que sabe quem você é.`);
  if (k === 'ht') o.push(`Hospeda-se no seu lugar desde ${s.ht.y}. ${L.hot2 ? 'Faz aniversário em março.' : L.hot1 ? 'Tem trezentos mil pontos e nenhum documento.' : 'Nunca deixou gorjeta ruim.'}`);
  return o.join(' ');
};
const view = () => {
  const G = B.G; if (!tem(G)) return { title: 'A sua fama', items: [{ empty: 'Por enquanto, dá para comprar pão em paz.' }] };
  const s = st(G), x = ctx(G), items = [], M = marcos(G, s), c = curva(G, s), d0 = c.L.find(d => d.y === ANO);
  const top = `<div class="fa-cab"><p>${esc(X.HOJE(G.fame || 0))}</p><small>Na rua, você é ${esc(x.ep)}.</small></div><div class="fa-cv">${svg(G, s)}<p class="fa-lg" aria-live="polite">${d0 ? textoAno(G, s, d0) : 'Toque na curva para lembrar de um ano.'}</p>${M.length ? `<div class="fa-ms">${M.map(m => `<button type="button" data-fy="${m.y}"><span aria-hidden="true">${m.i}</span>${esc(m.t)}<small>${m.y}</small></button>`).join('')}</div>` : ''}</div>`;
  const pess = [], poe = (k, o) => pess.push(k, o), abre = (k, o) => { items.push(Object.assign({ fn: () => { SEL = SEL === k ? null : k; B.ui.refresh(); } }, o, SEL === k ? { cls: 'fa-ab' } : {})); if (SEL === k) items.push({ html: `<p class="fa-hi" aria-live="polite">${esc(historia(G, s, k))}</p>` }); };
  const A = quem(G);
  if (s.fn || A || s.fo || (s.pd && s.pd.e === 1) || s.ht) items.push({ h: 'Gente da sua fama' });
  if (s.fn) abre('fn', { icon: rosto(s.fn, G), t: `${s.fn.n}, ${B.anos(x.F.i)}`, s: `${g2(s.fn, 'Seu fã', 'Sua fã')} nº 1, ${B.deCid(s.fn.c)}${s.lk.fa2 && s.fn.p ? '. ' + cap(X.PROF[s.fn.p][2][s.fn.g === 'f' ? 1 : 0]) : ''}` });
  if (A) abre('as', { icon: rosto(A, G), t: `${A.n}, ${B.anos(x.A.i)}`, s: 'Apaga os incêndios' });
  if (s.fo) abre('fo', { icon: rosto(s.fo, G), t: `${s.fo.n}, ${B.anos(x.N.i)}`, s: s.fo.f ? 'Era do carro vermelho' : 'Do carro vermelho, no seu portão' });
  if (s.pd && s.pd.e === 1) abre('pd', { icon: '🥖', t: 'O padeiro das cinco', s: 'Poucas palavras' });
  if (s.ht) abre('ht', { icon: '🛎️', t: nomeHotel(s), s: 'É você, nos hotéis' });
  if (s.cg === 1) { items.push({ h: `O caderno de ${s.fn.n}` }); items.push({ html: folha(caderno(G)) }); }
  const bo = s.bo.map(b => [b, qBoato(G, b)]).filter(z => z[1]);
  if (bo.length || s.pl) {
    items.push({ h: 'O que já disseram' });
    const FEZ = ['você desmentiu', 'você confirmou', 'você não respondeu', 'alguém resolveu'];
    items.push({ html: `<ul class="fa-bo">${s.pl ? `<li><b>${esc(cap(X.PLANTA[s.pl.k][1]))}</b><small><i class="v0">invenção sua</i>${s.pl.y}</small></li>` : ''}${bo.map(([b, q]) => `<li><b>${esc(cap(q))}</b><small><i class="v${b.v}">${X.VT[b.v]}</i>${b.y}, ${FEZ[b.e]}</small></li>`).join('')}</ul>` });
  }
  return { title: 'A sua fama', top, items, mount: el => liga(el, G, s) };
};
const liga = (el, G, s) => {
  const sv = el.querySelector('.fa-sv'), lg = el.querySelector('.fa-lg'); if (!sv || !lg) return;
  const c = curva(G, s), se = sv.querySelector('.fa-se'), cu = sv.querySelector('.fa-cu');
  const mostra = d => { ANO = d.y; se.setAttribute('cx', c.px(d.y)); se.setAttribute('cy', c.py(d.f)); cu.setAttribute('d', `M${c.px(d.y).toFixed(1)} ${PT - 6}V${H - PB}`); lg.innerHTML = textoAno(G, s, d); el.querySelectorAll('[data-fy]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.fy === d.y))); };
  const acha = y => c.L.reduce((m, d) => (Math.abs(d.y - y) < Math.abs(m.y - y) ? d : m), c.L[0]);
  const toca = ev => { const r = sv.getBoundingClientRect(), x = (ev.clientX - r.left) / Math.max(1, r.width) * W; mostra(acha(Math.round(c.y0 + (x - PX) / (W - 2 * PX) * (c.y1 - c.y0)))); };
  let baixo = false;
  sv.addEventListener('pointerdown', ev => { baixo = true; toca(ev); }); sv.addEventListener('pointermove', ev => { if (baixo) toca(ev); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) sv.addEventListener(n, () => { baixo = false; });
  el.querySelectorAll('[data-fy]').forEach(b => b.addEventListener('click', () => { if (B.sfx) B.sfx('pop'); mostra(acha(+b.dataset.fy)); }));
  const d0 = c.L.find(d => d.y === ANO); if (d0) mostra(d0);
};
FA.view = view;
B.addMenu('career', { id: 'fa_fama', order: 9, cond: G => tem(G) && !G.royal, item: G => ({ icon: '🌟', t: 'A sua fama', s: X.HOJE(G.fame || 0), go: true, busca: 'fama famoso famosa fa curva auge boato fotografo paparazzi assessoria caderno sucesso', fn: () => { SEL = null; ANO = null; B.ui.push(view); } }) });

// ---------- na despedida ----------
B.DEATH.push({ id: 'fa_caderno', order: 25.5, html: G => {
  const s = G && G.fa; if (!s || !s.y0) return ''; try {
    const f = s.fn, i = f ? G.year - f.b : 0, X2 = [];
    if (s.pl && G.year - s.pl.y >= 3) X2.push(X.PLANTA[s.pl.k][5]);
    if (s.ev === 2 && s.et2) X2.push(`Na gaveta das pilhas acharam o envelope pardo, ainda fechado. ${s.et2}`);
    else if (s.ht && !X2.length) X2.push(`Veio uma coroa de flores em nome de ${nomeHotel(s)}. Ninguém da família conhecia.`);
    const extra = X2.map(t => `<p>${esc(t)}</p>`).join('');
    const L = f ? caderno(G, true) : []; if (L.length < 3) return extra ? `<div class="fa-mo">${extra}</div>` : '';
    const velho = i > 82 && f.k, ab = velho ? (s.cg === 1 ? `O caderno que ${f.n} trouxe em ${s.cy} estava na sua cabeceira. No fim do velório, tinha uma linha a mais, com outra letra.` : `${g2(f.k, 'Um homem', 'Uma mulher')} que ninguém da família conhecia deixou um caderno espiral na mesa do café. Era ${g2(f, 'do pai', 'da mãe')} ${g2(f.k, 'dele', 'dela')}, ${f.n}, ${B.anos(i)}, que não aguentava mais a viagem.`)
      : s.cg === 2 ? `${f.n} voltou, como tinha combinado. Só faltava a última linha.` : s.cg === 1 ? `O caderno que ${f.n} trouxe em ${s.cy} estava na sua cabeceira. No fim do velório, tinha uma linha a mais.`
      : `No fim do velório, ${g2(f, i < 30 ? 'um rapaz' : 'um homem', i < 30 ? 'uma moça' : 'uma mulher')} de ${B.anos(i)}, que a família nunca tinha visto, deixou um caderno espiral na mesa do café.${L.length > 3 ? ' Uma linha por década.' : ''}`;
    if (velho) L[L.length - 1].t = X.FIMK(f);
    return `<div class="fa-mo"><h3>📓 O caderno de ${esc(f.n)}</h3><p>${esc(ab)}</p>${folha(L)}${extra}</div>`;
  } catch (e) { console.error('fama fim', e); return ''; }
} });

// ---------- convite no diário para quem nunca abriu ----------
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'fa', de: ['career', 'fa_fama'], tela: /^A sua fama$/, ok: G => (tem(G) && vale(G) && G.fa.fn && G.year - G.fa.y0 >= 4 ? 2 : 0), t: [
  G => `Alguém desenhou a curva da sua fama num guardanapo, ano por ano, e deixou na mesa. A parte de baixo tem mancha de café.`,
  G => (quem(G) ? `${quem(G).n} imprimiu a sua fama num gráfico e pregou na geladeira, do lado da lista de compras.` : '')
] });
B.on('newLife', () => { SEL = null; ANO = null; }, 92);
FA._ = { CN, LN, linhas, ctx, prontas, semSorte, diz, novoFa, quem, cobra };

if (B.css) B.css(`
.fa-cab{margin:6px 4px 10px;text-align:center}.fa-cab p{margin:0;font:600 21px/1.2 var(--f-t);color:var(--tx)}.fa-cab small{display:block;margin-top:3px;font-size:14.5px;line-height:1.35;color:var(--tx2)}
.fa-cv{margin:0 0 12px;padding:10px 10px 12px;border:1px solid var(--line);border-radius:18px;background:var(--card)}
.fa-sv{display:block;width:100%;height:auto;touch-action:pan-y;cursor:pointer;-webkit-tap-highlight-color:transparent}
.fa-ar{fill:var(--sun);opacity:.28}.fa-ln{fill:none;stroke:var(--sun-d);stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.fa-ex path{stroke:var(--tx2);stroke-width:1;opacity:.5;fill:none}.fa-ex text{font:600 11px var(--f-b);fill:var(--tx2)}
.fa-pt{fill:var(--card);stroke:var(--tom);stroke-width:3}.fa-se{fill:var(--tom);stroke:var(--card);stroke-width:2.5}.fa-cu{stroke:var(--tom);stroke-width:1.5;stroke-dasharray:3 4;fill:none}
.fa-lg{min-height:62px;margin:6px 0 0;padding:9px 12px;border-radius:12px;background:var(--bg2);font-size:15px;line-height:1.4;color:var(--tx)}.fa-lg b{display:block;font:600 16px/1.25 var(--f-t)}
.fa-ms{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.fa-ms button{display:flex;align-items:center;gap:6px;min-height:44px;padding:6px 12px;border-radius:99px;border:1.5px solid var(--line);background:var(--bg2);color:var(--tx);font:600 14.5px var(--f-t)}.fa-ms button small{font:600 13px var(--f-b);color:var(--tx2)}.fa-ms button[aria-pressed=true]{border-color:var(--tom)}
.fa-ms button:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
.fa-hi{margin:-4px 4px 12px;padding:10px 14px;border-left:4px solid var(--sun-d);border-radius:0 12px 12px 0;background:var(--bg2);font-size:15.5px;line-height:1.45;color:var(--tx)}
.fa-bo{list-style:none;margin:0 2px 10px;padding:4px 14px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.fa-bo li{padding:10px 0;border-top:1px solid var(--line)}.fa-bo li:first-child{border-top:0}.fa-bo b{display:block;font-size:15.5px;line-height:1.35;font-weight:700}.fa-bo small{display:block;margin-top:3px;font-size:13.5px;color:var(--tx2)}
.fa-bo i{display:inline-block;margin-right:7px;padding:1px 8px;border-radius:99px;font-style:normal;font-weight:700;color:var(--tx);background:color-mix(in srgb,var(--teal) 24%,transparent)}.fa-bo i.v1{background:color-mix(in srgb,var(--sun) 40%,transparent)}.fa-bo i.v2{background:color-mix(in srgb,var(--tom) 28%,transparent)}
.fa-cd{list-style:none;margin:8px auto 12px;padding:14px 14px 10px 30px;max-width:440px;position:relative;text-align:left;border-radius:6px 14px 14px 6px;color:#2b2230;background:radial-gradient(circle at 12px 50%,#8b7f95 0 4px,transparent 4.6px) 0 0/24px 26px repeat-y,#fffaf0;box-shadow:0 0 0 1px #0002,0 3px 0 #0002}
.fa-cd li{padding:7px 0 8px;border-bottom:1.5px solid #bcd4ea;line-height:1.42}.fa-cd li:last-child{border-bottom:0}
.fa-cd b{display:block;font:700 13px var(--f-b);color:#a33f34}.fa-cd span{font:400 16px/1.42 'Segoe Print','Bradley Hand','Chalkboard SE','Marker Felt','Comic Sans MS',cursive}
.fa-cd li.p{margin:0 -8px 0 -4px;padding-left:4px;padding-right:8px;background:#ffe89a;border-radius:4px}
.fa-mo{width:100%;max-width:440px;margin:4px 0 14px;padding:12px 14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;text-align:center}
.fa-mo h3{font:600 20px/1.15 var(--f-t);color:var(--sun);margin:0 0 6px}.fa-mo p{margin:6px 0;font-size:15px;line-height:1.42}
`);
})();
