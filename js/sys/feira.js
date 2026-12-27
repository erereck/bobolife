/* BoboLife — feira de domingo (bc_), 3 de 4: as regras. Nada aqui toca na tela; o robô joga por FE.auto e FE.autoVenda.
   G.bc = { c país, n visitas, v: { feirante: [visitas, compras, último ano, ano de base, vezes sem dinheiro, nome, nome do par, quem era antes, 1º ano, já deu algo] },
     o: [{ i objeto, y ano, p pago, w: c comigo | s sala | d dado | v vendido | x acabou | h devolvido | r relíquia, r a verdade já saiu, to, tn, s a coisa que era sua }],
     vi vistos, su ano da coisa sua, ul [qual última peça, compras], vg ano da última venda, ld ano da última linha }. Preços em reais de hoje até B.price. */
'use strict';
(function () {
const B = window.B, FE = B && B.sys && B.sys.feira, X = FE && FE.X; if (!X) return;
const A = FE.A, cap = B.cap, S = B.sys;
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 13), 1540483477); return (h ^ (h >>> 15)) >>> 0; };
const seguro = (f, d = null) => { try { return f(); } catch (e) { console.error('feira', e); return d; } };
const est = FE.est = (G = B.G) => { const s = G.bc = G.bc || { c: G.country || 'BR', n: 0 }; s.v = s.v || {}; s.o = s.o || []; s.vi = s.vi || []; return s; };
const sem = (G, k) => hash(G.me.first + G.birthYear + (G.me.last || '') + (G.country || '') + k), real = FE.real = v => B.fmt(B.price(v));
const pesa = l => { let t = l.reduce((s, x) => s + x[1], 0) * B.randf(0, 1); for (const x of l) if ((t -= x[1]) <= 0) return x[0]; return l[l.length - 1][0]; };
const lista = l => (l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]);

// ---------- texto ----------
const diz = FE.diz = (s, d = {}, f = B.G.me.g === 'f') => String(s).replace(/\{([^{}/]*)\/([^{}]*)\}/g, (m, a, b) => (f ? b : a)).replace(/\{(\w+)\}/g, (m, k) => d[k] ?? '');
const formas = (a, c) => { const f = a[0] === 'a'; return { o: `${a} ${c}`, O: `${cap(a)} ${c}`, um: a[1] ? 'uns' : f ? 'uma' : 'um', do: `d${a} ${c}`, pel: `pel${a} ${c}`, a: f ? 'a' : 'o' }; };
const OBJ = FE.OBJ = {}, novo = o => { const [c, r = ''] = o[2].split('|'); OBJ[o[0]] = { i: o[0], a: o[1], c, l: c + r, ds: o[3], v: o[4], tg: o[5], h: o[6], df: o[7], q: o[8] || X.ULTV[X.ULT.indexOf(o) % X.ULTV.length] || X.ULTV[0], f: formas(o[1], c) }; };
X.OBJ.concat(Object.values(X.LA), X.ULT).forEach(novo);
// o que é seu, venha da banca ou da sua história
const def = FE.def = o => (o.s ? Object.assign({ v: 10, tg: '', h: '', l: o.s.c, f: formas(o.s.a, o.s.c) }, o.s) : OBJ[o.i]);
const pes = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}`, pesN = p => (/^(mae|pai)$/.test(p.rel) ? pes(p) : `${pes(p)} ${p.first}`), vivos = r => B.npcs(r).filter(p => !p.away), daqui = r => vivos(r).filter(p => B.perto(p) && (!S.home || !S.home.perto || S.home.perto(B.G, p)));

// ---------- quem está na feira ----------
const nomeDe = (G, g, k, velho) => {
  const N = ((S.exterior || {}).NOMES || {})[G.country] || B.NAMES[(B.COUNTRIES[G.country] || {}).lang] || B.NAMES.pt, l = velho && G.country === 'BR' ? X.NOMES[g === 'f' ? 1 : 0] : N[g], fora = new Set(B.takenNames ? B.takenNames(1) : []);
  Object.values(est(G).v).forEach(v => fora.add(v[5]).add(v[6]).add(String(v[7]).split(' ').pop())); let i = sem(G, k); for (let z = 0; z < 40 && fora.has(l[i % l.length]); z++) i += 7; return l[i % l.length];
};
const trata = (G, id, g, n, idade) => (id === 'jul' || idade < 40 ? n : id === 'prof' ? `Professor ${n}` : /^(BR|PT|AO)$/.test(G.country) ? `${g === 'f' ? 'Dona' : 'Seu'} ${n}` : `${g === 'f' ? 'Senhora' : 'Senhor'} ${n}`);
const rosto = (G, k, x, idade) => { const h = sem(G, k + 'r'), [a, b] = { JP: [0, 1], KR: [0, 1], AO: [4, 6] }[G.country] || [0, 6]; return { skin: Math.min(a + h % (b - a + 1), B.SKINS.length - 1), hair: /JP|KR|AO/.test(G.country) ? 0 : (h >> 4) % 4, style: (h >> 7) % 6, glasses: idade > 58 && h % 3 === 0 ? 1 : 0, x }; };
FE.feirante = (G, id) => {
  const s = est(G), d = X.VEND[id], key = G.country === s.c ? id : id + G.country, g = d.s, v = s.v[key] = s.v[key] || [0, 0, 0, G.year, 0, nomeDe(G, g, key, d.a > 40)]; let idade = d.a + G.year - v[3], herdou = 0;
  if (idade > 82) { v[7] = trata(G, id, g, v[5], 70); idade = 36 + sem(G, key + v[3]) % 9; v[3] = G.year - idade + d.a; v[5] = nomeDe(G, g, key + G.year); v[6] = 0; herdou = 1; }
  const n = v[5], F = { id, d, v, idade, novo: herdou, n: trata(G, id, g, n, idade), first: n, cres: id === 'jul' && idade >= 14, P: { id: 'bc' + key, first: n, g, age: idade, av: rosto(G, key + n, d.x, idade) } };
  if (d.par === 3) { F.par = { bicho: 1 }; F.n += ` e o ${X.SOCIO[sem(G, 's') % 4]}`; }
  else if (d.par) { const pn = v[6] = v[6] || nomeDe(G, 'm', key + 'p' + v[3], 1); F.par = { fundo: d.par === 1, P: { id: 'bcp' + key, first: pn, g: 'm', age: Math.min(95, idade + 5), av: Object.assign(rosto(G, key + pn, d.par === 1 ? { r: 'pij', k: 1 } : { r: 'soc', k: 5, b: 'bg' }, 70), { style: 5 }) } }; if (d.par === 2) F.n += ` e ${trata(G, id, 'm', pn, idade)}`; }
  const f = F.cres ? X.JUL.filter(z => idade >= z[0]).pop() : 0; F.t = f ? diz(f[1], { n }) : d.t; F.j = herdou ? diz(X.HERDA[(v[3] + sem(G, key)) % X.HERDA.length], { v: v[7], n: F.n }) : f ? f[2] : diz(d.j[(sem(G, key) + G.year) % 2], { y: G.year - (id === 'ult' ? 11 : 30) }); return F;
};

// ---------- a coisa que é sua: sai da sua história de verdade ----------
const BIC = { urso: '+k1', dinossauro: '+k2', elefante: '+v1' };
FE.minhas = G => {
  const L = [], a = G.me.age, c = G.career || {}, add = (w, k, s, d = {}) => L.push([{ k, s, d }, w]);
  seguro(() => { const p = (G.inf || {}).pel; if (p && p.n && a >= 14) { const q = vivos(['mae', 'pai', 'avo'])[0]; add(4, 'pel', { a: p.a || 'o', c: `${p.t} ${p.n}`, l: `${p.t} de pelúcia ${p.n}`, ds: BIC[p.t] || '+k1' }, { B: p.n, q: q && pesN(q), da: q ? B.gp(q, 'do ', 'da ') + pesN(q) : 'de quem costurou' }); } });
  seguro(() => { const o = ((G.dz || {}).ob || []).filter(o => o.d && o.n && /^[vd]$/.test(o.on) && G.year - (o.py || o.y) >= 3).pop(); if (o) add(6, 'arte', { a: 'o', c: `quadro “${o.n}”`, ds: 'dzq', ex: { d: S.atelie.encolhe(o.d, 900), m: o.m || 'n' }, z: o.i }, { B: o.n, y: o.y }); });
  if (c.fb && c.fb.stage === 'pro' && a >= 27) add(5, 'figu', { a: 'a', c: 'sua figurinha', ds: 'figu' });
  seguro(() => { const m = ((B.meta || {}).cemetery || []).filter(x => x && x.name && x.age >= 12 && !/[<>{}]/.test(x.name)).slice(0, 12), x = m[sem(G, 'v') % (m.length || 1)]; if (x) { const t = [['a', 'colher', 'colher'], ['a', 'chave', 'bcchav'], ['o', 'relógio', 'relogio']][hash(x.name) % 3]; add(2, 'vida', { a: t[0], c: t[1] + ' de ' + x.name.split(' ')[0], ds: t[2] }, { B: x.name, y: x.born + 20 }); } });
  return L;
};

// ---------- a visita ----------
FE.pode = G => !!G && !G.dead && !G.prison && !B.away() && G.me.age >= 5;
FE.abre = (G = B.G) => {
  if (!FE.pode(G) || !B.limit('bc_ida', 2)) return null;
  const s = est(G), a = G.me.age, kid = a < 12, teen = !kid && a < 18, ad = vivos(['mae', 'pai', 'avo', 'padrasto', 'tio']).find(p => p.age >= 18), V = { G, s, kid, teen, A: ad ? pes(ad) : 'quem cuida de você', grana: kid ? 5 : teen ? 20 : null, L: [] }; s.n++;
  V.tem = () => V.grana ?? B.real(G.money, G); V.nome = X.LUGAR[G.country] || X.LUGAR.BR; V.ceu = B.freshPick('bc_ceu', X.CEU); { const L = X.CEUX.filter(z => seguro(() => z[0](G))); if (L.length && B.chance(0.35)) V.ceu = B.fresco ? B.fresco('bc_ceux', L.map(z => z[1])) : L[0][1]; }
  if (kid) V.ceu = `${cap(V.A)} levou você e lhe deu ${real(5)}. ` + B.freshPick('bc_ceuk', ['Avisou que não tem mais.', 'Disse que era muito.', 'Mandou guardar no bolso de dentro.']);
  else if (teen) V.ceu += ` Você tem ${real(20)} da mesada.`; else if (G.royal) V.ceu = `Você foi ${B.g('disfarçado', 'disfarçada')}: chapéu, óculos escuros e um sobrenome comum. Todo mundo fez que não viu.`;
  // cada vida cruza com cinco dos seis; o da última peça quase nunca falta
  const E = Object.keys(X.VEND).slice(1).sort((x, y) => sem(G, x) - sem(G, y)).slice(0, 4), r = s.n * 2 + sem(G, '') % 4, q = [E[r % 4], E[(r + 1) % 4]]; q.splice(s.n % 3, 0, s.n % 4 ? 'ult' : E[(r + 2) % 4]);
  const usa = new Set(s.o.map(o => o.i)), la = X.LA[G.country];
  const pega = (F, i) => {
    if (F.id === 'ult') { s.ul = s.ul || [B.fresco ? B.fresco('bc_ul', X.ULT.map((z, i) => i)) : sem(G, 'u') % 3, 0]; return OBJ[X.ULT[s.ul[0]][0]]; } if (la && i === (s.n + 1) % 3 && !usa.has(la[0])) { usa.add(la[0]); return OBJ[la[0]]; }
    const L = X.OBJ.filter(o => !usa.has(o[0]) && (a > 17 || o[0] !== 'lic') && (!kid || /k/.test(o[5]) || o[4] <= 22) && (F.id !== 'jul' || F.cres || /k/.test(o[5]))), N = L.filter(o => !s.vi.includes(o[0])), ha = o => (B.frescor && B.frescor.ha ? [0.3, 0.04, 0.08, 0.15, 0.3, 0.5][B.frescor.ha('bc_o' + o[0])] || 1 : 1), o = pesa((N.length ? N : L.length ? L : X.OBJ).map(o => [o, 1 + ([...F.d.g].some(x => o[5].includes(x)) ? 4 : 0) + (kid && /k/.test(o[5]) ? 3 : 0)]).map(q => [q[0], q[1] * ha([q[0]])]))[0];
    if (B.frescor && B.frescor.anota) B.frescor.anota('bc_o' + o); usa.add(o); s.vi.push(o); if (s.vi.length > 45) s.vi.splice(0, 15); return OBJ[o];
  };
  V.b = q.map((id, i) => { const F = FE.feirante(G, id); return { F, o: pega(F, i) }; });
  // uma vez na vida, a coisa na mesa é sua
  if (!s.su && s.n >= 2 && a >= 9 && B.chance([0, 0, 0.3, 0.45, 0.65][s.n] || 1)) { const M = FE.minhas(G); if (M.length) { const m = pesa(M), b = V.b.find(b => b.F.id !== 'ult'), z = X.MEU[m.k]; s.su = G.year; b.su = m; b.o = Object.assign(def({ s: m.s }), { v: z.v, h: diz(z.n, { k: B.anos(Math.max(2, G.year - (m.d.y || G.year - 20))) }), df: z.d }); } }
  return V;
};

// ---------- a mesa ----------
const passo = FE.passo = v => (v < 30 ? 1 : v < 120 ? 5 : 10), redondo = v => Math.max(1, Math.round(v / passo(v)) * passo(v)), pega1 = (k, l) => B.freshPick('bc_' + k, l);
const capt = N => pega1('cap' + N.cara, X.CAP[N.cara] || X.CAP.neutro);
const fala = (N, cara, k) => { const c = N.F.cres && X.JULA[k]; N.cara = cara; N.fala = diz(pega1(N.F.id + (c ? 'c' : '') + k, c || N.F.d[k]), Object.assign({ p: real(N.pr), x: real(N.of || 0), k: B.anos(Math.max(1, N.V.G.year - N.F.v[8])) }, N.o.f)); N.cap = capt(N); };
FE.mesa = (V, i) => {
  const b = V.b[i]; if (b.N) return b.N; const { F, o } = b, d = F.d, G = V.G, v = F.v, ul = V.s.ul, N = b.N = { V, b, F, o, l: 0, pc: d.pc, args: {}, fase: 'mesa', su: b.su, hist: o.h };
  if (V.kid) { N.pr = B.rand(8, 13); N.piso = B.rand(3, 5); } else { N.pr = redondo(Math.max(2, (V.teen ? Math.min(o.v, 15) : o.v) * d.m * B.randf(0.8, 1.25))); N.piso = Math.max(1, Math.min(N.pr - 1, Math.round(N.pr * B.randf(d.f[0], d.f[1])))); }
  if (!v[8]) v[8] = G.year; const volta = v[0]++ > 0 && !F.novo, comprou = F.id === 'ult' ? ul[1] : v[1] && !F.cres && B.chance(0.4); fala(N, 'neutro', comprou && !F.novo ? 'co' : volta ? 'vo' : F.cres ? 'vo' : 'oi');
  if (v[4] && volta && !comprou && !d.mu && d.par !== 2 && !F.cres && B.chance(0.5)) N.fala = G.year - v[2] === 1 ? 'Ano passado você também estava sem dinheiro. Melhorou?' : 'Da última vez você estava sem dinheiro. Melhorou?';
  v[2] = G.year; if (V.kid) N.cap = diz(pega1('adu', X.KID.adu), { A: cap(V.A) });
  // gente famosa: cada um reage de um jeito, sempre o mesmo
  let fam = !V.kid && !G.royal && !d.mu && F.id !== 'jul' && ((G.fame || 0) >= 45 || B.astro(G)) ? ['sobe', 'graca', ''][sem(G, F.id + 'f') % 3] : ''; if (fam === 'graca' && (v[9] || b.su)) fam = '';
  if (F.novo && F.id === 'ult') { const g = ul[1] && !V.kid; N.fala = diz(X.DEPOSITO[g ? 0 : 1], { v: v[7] }); if (g) { N.fase = 'graca'; N.cara = 'triste'; } } else if (fam) { N.fala = diz(pega1('fama' + fam, X.FAMA[fam])); if (fam === 'sobe') { N.pr = redondo(N.pr * 1.8); N.piso = Math.round(N.piso * 1.6); } if (fam === 'graca') { v[9] = 1; N.fase = 'graca'; N.cara = 'sorri'; } }
  N.ask = N.pr; if (b.su) N.meu = diz(X.MEU[b.su.k].a, Object.assign({}, o.f, b.su.d)); return N;
};
FE.args = N => (N.su && !N.args.meu ? ['meu'] : ['din', 'elo', 'def', 'sil']).map(k => ({ k, t: k === 'def' ? N.o.df : X.ARG[k][N.V.kid ? 1 : 0], e: X.ARG[k][2], usado: !!N.args[k] }));
// um argumento por lance; cada feirante cai por uma coisa
FE.arg = (N, k) => {
  if (N.fase !== 'mesa' || N.args[k] || N.falou) return N; const { F, V } = N, v = F.v, diga = (c, t) => { N.cara = c; N.fala = t; N.cap = `Agora é ${real(N.pr)}.`; return N; }; N.args[k] = N.falou = 1;
  if (k === 'meu') { if (/^(vo|jul|cao)$/.test(F.id)) { N.pr = 0; N.fase = 'graca'; diga('susto', F.d.mu ? 'O cachorro cheirou a peça, cheirou você e empurrou com o focinho. “Leva”, disse o jornal, baixinho.' : pega1('da', X.ESPANTO.da)); N.cap = ''; return N; } N.pr = redondo(N.pr * 1.4); N.piso = Math.round(N.piso * 1.3); return diga('pensa', pega1('conta', X.ESPANTO.conta)); }
  if (k === 'din' && !V.kid && !V.teen && B.rico(V.G)) { N.piso = Math.round(N.piso * 1.12); N.pr = redondo(N.pr * 1.08); return diga(F.d.mu ? 'firme' : 'ri', F.d.mu ? 'Ninguém ali acreditou.' : pega1('rico', X.RICO)); }
  const [z, bom, ruim] = (F.cres ? X.JULA : F.d).arg[k]; let m = z; if (k === 'din') m += 0.07 * Math.min(2, v[4]++); if (V.kid && k !== 'def') m -= k === 'sil' ? 0.2 : 0.08;
  N.piso = Math.max(1, Math.round(N.piso * (1 + m))); const ok = m < -0.015, p = redondo(N.pr * (1 + (ok ? m * 0.55 : m > 0.04 && !V.kid ? 0.06 : 0))); if (p > N.piso && p <= N.ask * 1.15) N.pr = p;
  N.cara = m <= -0.12 ? (k === 'elo' ? 'contente' : 'sua') : ok ? 'pensa' : m > 0.04 ? 'contente' : 'firme'; N.fala = diz(V.kid && ok && !F.d.mu && X.KID[k] ? pega1('kid' + k, X.KID[k]) : (ok && bom) || ruim, { p: real(N.pr) }); N.cap = capt(N); return N;
};
const lado = (N, k) => diz(pega1('lado' + k, X.LADO[k]).replace(/@/g, B.gp(N.F.P, 'o', 'a')), { f: real(N.piso) });
const fecha = (N, p) => {
  const { V, b, F, o } = N, G = V.G, m = b.su, it = N.it = { i: o.i || 'su', y: G.year, p, w: 'c' }; N.fase = 'fim'; b.feito = N.ok = 1; N.pago = p; if (V.grana == null) B.money(-Math.min(G.money, B.price(p))); else V.grana = Math.max(0, V.grana - p);
  F.v[1]++; if (F.id === 'ult') V.s.ul[1]++; V.L.push(it); const l = V.s.o; l.push(it); if (l.length > 26) { const i = l.findIndex(o => /[vxhr]/.test(o.w)); l.splice(Math.max(0, i), 1); }
  const k = N.nota = !p ? 'gratis' : p <= N.piso * 1.07 + 0.5 ? 'levou' : p <= N.piso * 1.4 ? 'justo' : 'caro'; B.stat('hap', k === 'caro' ? 1 : 2); fala(N, k === 'levou' ? 'triste' : k === 'caro' ? 'sorri' : 'contente', 'ok'); N.lado = p ? lado(N, k) : '';
  if (m) { // a coisa volta para casa
    const z = X.MEU[m.k]; it.s = m.s; it.r = 1; N.volta = diz(m.k === 'pel' && !m.d.q ? z.s : B.pick(z.l), Object.assign({}, o.f, m.d)); B.stat('hap', 6); B.memory(`Achou na feira ${m.k === 'figu' ? 'a própria cara' : o.f.o}`, '🧺');
    if (m.k === 'arte') seguro(() => { G.dz.ob.find(o => o.i === m.s.z).on = 'g'; it.w = 'h'; });
  }
  return N;
};
FE.leva = N => (N.fase === 'graca' ? fecha(N, 0) : N.fase !== 'fim' && N.V.tem() + 0.01 >= N.pr ? fecha(N, N.pr) : N);
FE.oferta = (N, x) => {
  if (N.fase !== 'mesa' || !(x > 0) || x > N.V.tem() + 0.01) return N; const P = N.piso, r = x / P, rep = x === N.of, ult = ++N.l >= 3; N.of = x; N.falou = 0; if (x >= N.pr) return fecha(N, N.pr);
  if (r >= 1 && (r >= 1.18 || ult || rep || B.chance(0.35))) return fecha(N, x); if (r < 0.5) { N.riu = 1; if (--N.pc <= 0) { fala(N, 'bravo', 'br'); N.fase = 'fim'; N.b.feito = 1; return N; } } // ri uma vez; na segunda, guarda a peça
  const [f, c, k] = r >= 1 ? [0.72, 'sua', 'su'] : r >= 0.8 ? [0.5, 'pensa', 'pe'] : r >= 0.5 ? [0.16, 'firme', 'ne'] : [0, 'ri', 'ri']; N.pr = Math.min(N.pr, Math.max(x + 1, redondo(N.pr - (N.pr - Math.max(P, x)) * f))); fala(N, c, ult ? 'ul' : k); if (ult) N.fase = 'ul'; return N;
};
// ir embora é o mais forte e o mais perigoso: ele chama de volta, ou não. Só uma vez
FE.sai = N => {
  if (N.fase === 'fim') return N; const p = Math.max(1, Math.min(N.pr - passo(N.pr), redondo(Math.max(N.piso, N.of || 0) * B.randf(1, 1.12))));
  if (/^(mesa|ul)$/.test(N.fase) && p < N.pr && B.chance(B.clamp(N.F.d.v + (N.l ? 0.08 * N.l : -0.25) - (N.riu ? 0.25 : 0), 0.05, 0.92))) { N.pr = p; N.fase = 'volta'; fala(N, 'sua', 'ca'); return N; }
  fala(N, 'firme', 'de'); N.cap = ''; N.fase = 'fim'; N.b.feito = 1; N.lado = lado(N, 'nada'); return N;
};
// fim do passeio: uma linha no diário, nunca mais
FE.fim = V => {
  if (V.txt) return V.txt; const L = V.L, n = Math.min(L.length, V.kid ? 1 : 2), su = V.b.find(b => b.su && (b.N || {}).ok); V.txt = su ? su.N.volta + (V.L.some(x => x.p) ? ` Custo da manhã: ${real(V.L.reduce((s, x) => s + x.p, 0))}.` : '') : diz(pega1('fim' + (V.kid ? 'k' : '') + n, (V.kid ? X.FIMK : X.FIM)[n]), { l: lista(L.map(it => def(it).f.o)), pel: n ? def(L[0]).f.pel : '' });
  const c = L.reduce((s, x) => s + x.p, 0); if (V.b.some(b => b.N)) B.log(su ? `Na feira, você parou de andar. ${su.N.meu.replace(/^(.+?[^A-Z”]\.) .*$/, '$1')} ${V.txt}` : V.txt + (!n ? '' : c ? ` Custo da manhã: ${real(c)}.` : ' Saiu de graça.'), n ? 'good' : ''); return V.txt;
};
// sem tela: o robô e a simulação passeiam sozinhos
FE.auto = (G = B.G) => {
  const V = FE.abre(G); if (!V) return 'A feira já desmontou. Agora, só no ano que vem.';
  for (let i = B.rand(0, 1); i < 2; i++) for (let N = FE.mesa(V, i), z = 0; z < 9 && N.fase !== 'fim'; z++) {
    if (N.fase !== 'mesa') { if (N.fase === 'graca' || B.chance(0.6)) FE.leva(N); if (N.fase !== 'fim') FE.sai(N); continue; }
    if (B.chance(0.6)) FE.arg(N, B.pick(FE.args(N)).k); const x = Math.min(Math.floor(V.tem()), Math.round(N.pr * B.randf(0.45, 0.8))); if (N.fase === 'mesa') { if (x > 0) FE.oferta(N, x); else FE.sai(N); }
  }
  return { t: FE.fim(V), nolog: true, keep: true, icon: '🧺', title: V.nome };
};

// ---------- o que veio da feira ----------
const meus = FE.meus = G => est(G).o.filter(o => /[cs]/.test(o.w)), vale = FE.vale = o => { const d = def(o); return o.r && d.q && d.q[0] === 'd' ? d.v * d.q[3] : 0; };
FE.madura = (o, G = B.G) => { const d = def(o); return !o.r && !!d.q && G.year - o.y >= d.q[1]; };
// devolve { t } ou { t, op } quando alguém bate na porta
FE.olha = (o, G = B.G) => { const d = def(o), q = d.q; if (!FE.madura(o, G)) return { t: pega1('nada', ['Você virou, sacudiu, cheirou. Por enquanto, é só isso mesmo.', 'Você olhou bem de perto. Nada. Mas agora está mais limpo.']) }; o.r = 1; if (q[0] === 'x') o.w = 'x'; B.stat('hap', 2); return { t: diz(q[2], d.f), op: q[0] === 'h' ? q[3] : null }; };
FE.responde = (o, k) => { const d = def(o), r = d.q[3][k], v = d.v * (r[4] || 0); B.stat('karma', r[2]); B.stat('hap', r[3]); if (v) B.money(B.price(v)); if (!k && /cas|pla/.test(o.i)) o.w = 'h'; return r[1] + (v ? ` (+${real(v)})` : ''); };
FE.vende = o => { const v = vale(o); o.w = 'v'; B.money(B.price(v)); return v; };
FE.sala = (o, G = B.G) => { if (o.w === 's') { o.w = 'c'; return 0; } const l = est(G).o.filter(x => x.w === 's'); if (l.length > 2) l[0].w = 'c'; o.w = 's'; return 1; };
FE.podeRel = (o, G = B.G) => G.me.age >= 40 && G.year - o.y >= 15 && !!S.heirloom && S.heirloom.list(G).length < 6;
FE.reliquia = (o, G = B.G) => { const H = S.heirloom, d = def(o), F = G.me.first; o.w = 'r'; H.list(G).push(Object.assign(H.fromCand({ n: `${cap(d.c)} de ${F}`, nl: `${d.c} de ${F}`, a: d.a, icon: '🧺', v: vale(o) || d.v, y: o.y, q: d.h ? `veio da feira com uma frase: “${d.h.replace(/\.$/, '')}”` : 'voltou para casa por uma feira', line: `${F} trouxe ${d.f.o} de uma feira de domingo, ${pago(o)}, e nunca explicou.` }, G), { mb: d.c, ob: A ? A.chave(d.ds)[0] : '' })); if (!G.flags.hl_got) G.flags.hl_got = 'sim'; };
// presente: quem ganha reage do seu jeito
const TIPO = { filho: 'fil', neto: 'fil', conjuge: 'par', noivo: 'par', namorado: 'par', mae: 'mae', pai: 'pai', avo: 'avo', irmao: 'irm', melhoramigo: 'ami', amigo: 'ami', tio: 'qq', sobrinho: 'qq', primo: 'qq', sogro: 'qq', enteado: 'fil', padrasto: 'qq', cunhado: 'qq' }, ORDEM = Object.keys(TIPO);
FE.gente = o => daqui(ORDEM).filter(p => p.age >= (o.i === 'lic' ? 18 : 2) && p.first).sort((a, b) => ORDEM.indexOf(a.rel) - ORDEM.indexOf(b.rel) || b.bond - a.bond).slice(0, 14);
const tipo = p => (p.age < 12 ? 'cri' : p.bond < 25 ? 'frio' : TIPO[p.rel]);
FE.da = (o, p, G = B.G) => {
  const d = def(o), t = tipo(p), L = X.DEU.filter(x => x[1] === t), M = L.filter(x => d.tg.includes(x[0])), m = M.length && B.chance(0.75), r = B.freshPick('bc_deu' + t + (m ? M[0][0] : ''), m ? M : L.filter(x => x[0] === '*'));
  Object.assign(o, { w: 'd', to: p.id, tn: p.first, dy: G.year }); B.bond(p, t === 'frio' ? 3 : m ? 9 : 5); B.stat('karma', 1); return { t: diz(r[2], Object.assign({}, d.f, { N: p.first, Q: cap(pes(p)), dele: B.gp(p, 'dele', 'dela') }), p.g === 'f'), icon: '🎁', title: `Para ${p.first}`, c: 'good' };
};
// o que está na sala (comodo.js pergunta)
const pago = o => (o.p ? `por ${real(o.p)}` : 'de graça');
FE.naCasa = (G, ate) => (!G.bc || !A ? [] : G.bc.o.filter(o => o.w === 's' && o.y <= ate).map((o, i) => { const d = def(o), [k, op] = A.chave(d.ds, d.ex); return { id: 'bc:' + o.i + o.y, k, tk: 'bcf', dado: { t: o.r && d.q && d.q[0] !== 'h' && ate >= G.year ? diz(d.q[2], d.f) : d.h ? `“${d.h}” Foi o que disseram na feira, ${pago(o)}.` : `Era da casa, sumiu e voltou ${pago(o)}, numa feira.` }, o: op, w: 90 - i, t: d.f.O, y: o.y, nd: d.f.o }; }));

// ---------- o ano: uma linha a cada quatro anos, no máximo, e só para quem comprou ----------
B.on('afterYear', G => {
  const s = G.bc; if (!s || !s.o || !s.o.length || G.dead || G.prison || (S.modos && S.modos.vivendo)) return; const cor = (k, fn) => { s.ld = G.year; B.cor({ k, p: 3, fn }); };
  for (const o of s.o) if (o.w === 'd' && !o.f) { const p = B.npc(o.to); if (p && !p.alive) { o.f = 1; if (G.year - o.dy >= 3) { o.w = 'c'; return cor('bc_gav', () => diz(X.GAVETA, Object.assign({}, def(o).f, { n: p.first }))); } } }
  if (G.year - (s.ld || 0) < 4 || !B.chance(0.22)) return;
  const viu = s.o.find(o => /[cs]/.test(o.w) && FE.madura(o, G) && def(o).q[0] !== 'h'), deu = s.o.find(o => o.w === 'd' && !o.e && G.year - o.dy >= 5 && (B.npc(o.to) || {}).age >= 12);
  if (deu && !(viu && B.chance(0.6))) { const p = B.npc(deu.to); deu.e = 1; cor('bc_eco', () => { B.bond(p, 3); return diz(pega1('eco', X.ECO), Object.assign({}, def(deu).f, { n: p.first, N: p.first, k: B.anos(G.year - deu.dy) })); }); } else if (viu) cor('bc_ver', () => FE.olha(viu, G).t);
}, 62);

// ---------- vender: a casa no quintal ----------
FE.motivo = G => {
  const s = est(G), vg = s.vg || 0; if (G.me.age < 20 || G.royal || vg === G.year) return null; const dv = (G.moments || []).filter(m => /^Divorciou-se de /.test(m.t) && G.year - m.year <= 2).pop(), ky = (G.dc || {}).ky;
  return dv && vg < dv.year ? { k: 'sepa', pid: dv.pid } : ky > G.birthYear + 18 && G.year - ky <= 1 && vg < ky ? { k: 'muda' } : G.me.age >= 28 && G.year - vg >= 8 ? { k: 'vel' } : null;
};
FE.venda = (G = B.G) => {
  const m = FE.motivo(G); if (!m) return null; const V = X.VG, W = { G, t: V[m.k][0], s: V[m.k][1], i: 0, L: [], tot: 0, sobra: [] };
  // o que vai para a mesa: duas coisas da sua história, uma da feira e o que toda casa tem
  const I = (seguro(() => S.comodo.historia(G).filter(o => !/^(rel|dz|bc|cas|fil|net|pais|marca|bodas|urna|sap$|capsula$)/.test(o.id) && /^[oa] (?!diploma)/.test(o.nd || '') && !(G.dc.x || {})[o.id])) || []).sort((a, b) => a.w - b.w).slice(0, 2).map(o => ({ w: o.id, a: o.nd[0], c: o.nd.slice(2), l: o.nd.slice(2), k: o.k, o: o.o, v: 40 + hash(o.id) % 90 }));
  // quem aparece: até três da sua vida, o resto é da rua
  const Q = [], ex = daqui(['excon', 'ex']).sort((a, b) => (b.id === m.pid) - (a.id === m.pid))[0], mp = daqui(['mae', 'pai']), quem = (k, p) => { if (p && Q.length < 3) Q.push([V[k + 2] && pega1('vg' + k, ['a', 'b']) === 'b' ? V[k + 2] : V[k], p, k]); }; if (m.k === 'sepa' || B.chance(0.4)) quem('ex', ex); if (mp.length) { const p = B.pick(mp); quem('mae', p); } quem('fil', daqui(['filho', 'enteado']).find(p => p.age >= 5 && p.age <= 13)); quem('ami', daqui(['melhoramigo', 'amigo']).find(p => !(G.am && G.am.lg && G.am.lg[p.id])));
  const D = V.des.map(z => z[0]).sort(() => B.rand(0, 1) - 0.5), D2 = []; while (D.length) { const z = B.fresco ? B.fresco('bc_des', D) : D[0]; D2.push(V.des.find(q => q[0] === z)); D.splice(D.indexOf(z), 1); if (D2.length > 4) break; } const n = Math.min(5, Q.length + 3); while (Q.length < n) Q.push([D2.shift(), null, 'des']); const O = [0, 3, 1, 4, 2].filter(i => i < n), bc = meus(G).filter(o => !o.s && !vale(o))[0], T = V.tem.filter(t => !I.some(x => t[1].split(/\W/)[0] === x.c.split(/\W/)[0]));
  // a coisa da feira fica por último: quem a pega é gente da rua
  while (I.length < n - (bc ? 1 : 0)) { const t = T.splice(B.rand(0, T.length - 1), 1)[0], [c, r = ''] = t[1].split('|'); I.push({ a: t[0], c, l: c + r, ds: t[2], v: t[3] }); }
  if (bc) { const d = def(bc); I[n - 1] = { bc, a: d.a[0], c: d.c, l: d.l, ds: d.ds, v: d.v }; }
  W.r = O.map(q => { const it = I[q], [T, p, k] = Q[q], of = k === 'fil' ? Math.min(6, it.v) : redondo(it.v * B.randf(0.45, 0.85)); return { it, k, p, T, of, mais: redondo(of * 1.6), D: Object.assign(formas(it.a, it.c), p ? { N: p.first, Q: cap(pes(p)) } : {}) }; }); return W;
};
FE.vfala = (R, j) => diz(R.T[j], Object.assign({ p: real(R.of) }, R.D));
// j: 0 vender · 1 pedir mais · 2 não vender
FE.vresp = (W, j) => {
  const R = W.r[W.i++], G = W.G, s = est(G); s.vg = G.year; const ok = j === 0 || (j === 1 && B.chance({ mae: 0.75, fil: 0.35, des: 0.45 }[R.k] || 0.6)), v = !ok ? 0 : j ? R.mais : R.of; if (R.p) B.bond(R.p, j === 0 ? 3 : j === 1 ? -2 : R.k === 'fil' ? 4 : 1);
  if (ok) { W.tot += v; B.money(B.price(v)); W.L.push(R.it); if (R.it.bc) R.it.bc.w = 'v'; if (R.it.w && G.dc) (G.dc.x = G.dc.x || {})[R.it.w] = -G.year; } else W.sobra.push(R.it); return { t: FE.vfala(R, j === 0 ? 1 : j === 2 ? 4 : ok ? 2 : 3), ok, v };
};
FE.vfim = W => { if (W.fim) return W.fim; const s = W.sobra[0], n = W.L.length; W.fim = `${W.t}: você ${n ? `vendeu ${lista(W.L.map(x => `${x.a} ${x.c}`))} e fez ${real(W.tot)}.` : 'não vendeu nada, e doeu menos do que devia.'} ${s ? diz(pega1('sobra', X.VG.sobra), formas(s.a, s.c)) : W.i < W.r.length ? 'O resto você guardou de volta.' : 'Não sobrou nada. A casa fez eco, e você disse “oi” para testar.'}`; if (W.i) { B.stat('hap', 2); B.log(W.fim, n ? 'good' : ''); } return W.fim; };
FE.autoVenda = (G = B.G) => { const W = FE.venda(G); if (!W) return 'Hoje não.'; while (W.i < W.r.length) FE.vresp(W, B.rand(0, 2)); return { t: FE.vfim(W), nolog: true, keep: true, icon: '🏷️', title: W.t }; };
})();
