/* BoboLife — vida no sítio: a terra, a roça de um ano para o outro, as árvores que passam de geração, bichos, vizinho e contas (prefixo si_).
   Estado em G.si. Desenho em sitiocena.js, frases em sitiotxt.js, telas em sitiotela.js.
   tp: 'dono' (é um bem em G.assets) · 'arr' (pedaço arrendado) · 'avo' (sítio de um avô, para visitar) · '' (só a lembrança de um que se foi, em ex)
   Árvore: { k: tipo, y: ano, n/g: quem plantou, r: geração de quem plantou, pa: idade ao plantar, nt: frase, co: com quem, v: lugar no desenho, bal: balanço, e: [[nome, ano]] de quem comeu } */
'use strict';
(function () {
const B = window.B, C = B.sys.sitioCena, T = B.sys.sitioTxt;
const X = B.sys.sitio = {};
const S = (k, d) => B.stat(k, d);
const P = x => B.price(x);
const esc = s => B.esc(s);
const art = T.art, cap = s => B.cap(s);
const MAXT = 13, MAXB = 8;
X.MAXT = MAXT; X.MAXB = MAXB;

// ======================================================================
// CONSULTAS
// ======================================================================
const st = (G = B.G) => (G && G.si && typeof G.si === 'object' ? G.si : null);
const tem = s => !!s && (s.tp === 'dono' || s.tp === 'arr' || s.tp === 'avo');
const meu = s => !!s && s.tp === 'dono';
const bem = (G, s) => (s && s.uid ? (G.assets || []).find(a => a.uid === s.uid) : null);
const aqui = (G = B.G) => !!G && G.country === 'BR' && !G.prison && !B.away();
const mora = (G = B.G) => { const s = st(G); return meu(s) && !!s.uid && G.home === s.uid; };
// quanto você aparece por lá: mora · fds (todo fim de semana) · raro · longe (preso, no exterior, no espaço)
const presenca = (G, s) => (!aqui(G) ? 'longe' : mora(G) ? 'mora' : s.md === 'raro' || distante(G, s) ? 'raro' : 'fds');
// de uma cidade à outra dá para ir no sábado e voltar no domingo? Fora destas rodas, não: vira lugar de feriado
const RODA = [['São Paulo', 'Campinas', 'Santos', 'Ribeirão Preto'], ['Rio de Janeiro', 'Niterói', 'Juiz de Fora'], ['Belo Horizonte', 'Juiz de Fora'], ['Goiânia', 'Brasília'], ['Goiânia', 'Uberlândia'], ['Uberlândia', 'Ribeirão Preto'], ['Recife', 'João Pessoa', 'Caruaru', 'Maceió'], ['João Pessoa', 'Natal'], ['Maceió', 'Aracaju'], ['Salvador', 'Feira de Santana'], ['Fortaleza', 'Sobral'], ['Curitiba', 'Joinville', 'Blumenau', 'Florianópolis'], ['Porto Alegre', 'Pelotas']];
const distante = (G = B.G, s = st(G)) => {
  const a = s && s.c, b = G && G.city, F = B.sys.cidades && B.sys.cidades.info; if (!meu(s) || !a || !b || a === b || !aqui(G) || !F || !F(a) || !F(b)) return false;
  return !RODA.some(r => r.includes(a) && r.includes(b));
};
X.distante = distante;
const menor = G => G.me.age < 18;
const net = (s, G) => T.PF[s.pf].net + (s.up && s.up.ant ? 1 : 0);
X.st = st; X.tem = () => tem(st()); X.meu = meu; X.bem = bem; X.aqui = aqui; X.mora = mora; X.presenca = presenca; X.net = net;

// parentesco com quem plantou, pela distância de gerações
const GRAU = [['', ''], ['pai', 'mãe'], ['avô', 'avó'], ['bisavô', 'bisavó'], ['trisavô', 'trisavó'], ['tataravô', 'tataravó']];
const grau = (G, t) => Math.max(0, (G.gen || 1) - (t.r == null ? 1 : t.r));
const parente = (d, g) => { const x = GRAU[Math.min(5, d)]; return g === 'f' ? x[1] : x[0]; };
const seu = (d, g) => (g === 'f' ? 'sua ' : 'seu ') + parente(d, g);
const quem = (G, t) => { const d = grau(G, t); return d ? `${seu(d, t.g)} ${t.n}` : 'você'; };
X.grau = grau; X.quem = quem; X.seu = seu;

// ---------- árvores ----------
const idade = (G, t) => Math.max(0, G.year - t.y);
const prim = t => { const f = T.AR[t.k].fr[0]; return f >= 14 && f < 90 ? f + ((t.y * 7 + (t.v || 0)) % 3) : f; }; // jabuticabeira e araucária: 14 a 16 anos
const luto = (G, s, t) => !!(s && s.lg && G.year === s.lg.y && t.r < (G.gen || 1)); // no ano em que quem plantou morre, a árvore não dá
const nivel = (G, t, s = st(G)) => { const f = T.AR[t.k].fr, i = idade(G, t); return luto(G, s, t) || i < prim(t) ? 0 : i >= f[2] ? 3 : i >= f[1] ? 2 : 1; };
const frutaNa = (G, t, e, s) => (T.AR[t.k].es.includes(e) ? nivel(G, t, s) : 0);
const florNa = (G, t, e, s) => !(s && luto(G, s, t)) && T.AR[t.k].fl === e && idade(G, t) >= Math.min(prim(t), T.AR[t.k].flor || 99) - 1;
X.idade = idade; X.prim = prim; X.nivel = nivel; X.frutaNa = frutaNa; X.florNa = florNa;
const vaga = (s, k) => { const u = s.t.map(t => t.v), L = k === 'jab' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0]; const v = L.find(i => !u.includes(i)); return v == null ? -1 : v; };
const maxT = s => (s.tp === 'arr' ? 3 : MAXT);
X.maxT = maxT;
const planta = (G, s, k, o = {}) => {
  const v = vaga(s, k); if (v < 0 || s.t.length >= maxT(s)) return null;
  const t = Object.assign({ k, y: G.year, n: G.me.first, g: G.me.g, r: G.gen || 1, pa: G.me.age, v }, o);
  s.t.push(t); return t;
};
X.planta = planta;

// ======================================================================
// CRIAÇÃO
// ======================================================================
const novoVz = G => { const g = B.chance(0.5) ? 'm' : 'f'; return { n: B.freshName ? B.freshName(g, 'BR') : B.firstName(g, 'BR'), g, a: B.rand(44, 68), k: B.rand(0, T.VZ.length - 1), b: B.rand(40, 60) }; };
const sinais = s => { // dois sinais; cada um acerta sete em cada dez
  const W = ['bom', 'chuva', 'seca', 'frio'];
  s.w = B.pickW([{ k: 'bom', w: 40 }, { k: 'chuva', w: 20 }, { k: 'seca', w: 20 }, { k: 'frio', w: 20 }]).k;
  s.sg = [0, 1].map(() => { const k = B.chance(0.7) ? s.w : B.pick(W); return [k, B.rand(0, T.SINAIS[k].length - 1)]; });
  if (s.sg[0][0] === s.sg[1][0] && s.sg[0][1] === s.sg[1][1]) s.sg[1][1] = (s.sg[1][1] + 1) % T.SINAIS[s.sg[1][0]].length;
};
const cria = (G, o) => {
  const pf = o.pf || 'brejo';
  const s = Object.assign({
    v: 1, tp: 'dono', uid: null, nm: 'Sítio Sossego', pf, c: G.city || '', y0: G.year, sd: B.rand(1, 9999), casa: 0, up: {},
    ct: T.PF[pf].so.map(x => ({ s: x, k: '', y: G.year })), t: [], b: [], md: 'fds', cas: null, cq: 0, vz: novoVz(G), cer: 0, dst: 'fam',
    lw: 'bom', cz: null, cu: [], din: { g: 0, r: 0, ov: 0 }, cd: [], ul: [], ger: [[G.me.first, G.year]]
  }, o);
  sinais(s);
  return s;
};
const nomeLivre = () => B.pick(T.NOMES);
X.novoBicho = T.novoBicho = (G, s, k, o = {}) => {
  const D = T.BI[k], usados = s.b.map(b => b.n), nm = D.nm.filter(n => !usados.includes(n)), gs = D.ge.map((g, i) => i).filter(i => !s.b.some(b => b.k === k && b.m === i));
  const b = Object.assign({ k, n: B.freshPick('si_n_' + k, nm.length ? nm : D.nm), y: G.year, v: B.rand(D.vida[0], D.vida[1]), m: gs.length ? B.pick(gs) : B.rand(0, D.ge.length - 1), c: B.rand(0, (C.CORES[k] || [0]).length - 1) }, o);
  s.b.push(b); return b;
};
X.cria = cria; X.nomeLivre = nomeLivre;

// o sítio que se foi vira lembrança: as árvores continuam crescendo na terra de outra pessoa
const perde = (G, s, why, dono) => {
  const a = bem(G, s), g = B.chance(0.5) ? 'm' : 'f';
  G.si = { v: 1, tp: '', lg: s.lg || null, vaso: s.vaso, ex: { nm: s.nm, pf: s.pf, c: s.c, casa: s.casa, up: s.up, t: s.t, sd: s.sd, y: G.year, why, nw: dono || { n: B.freshName ? B.freshName(g, 'BR') : 'Lourdes', g, a: B.rand(35, 58) }, vz: s.vz, p: Math.round((a ? a.value : P(90000)) / (G.cpi || 1)), ger: s.ger } };
  if (G.home && G.home === s.uid) G.home = null;
};
X.perde = perde;

// dívida: antes de levar o sítio inteiro, a cobrança leva só o pasto (até duas vezes). Mesma conta, metade da terra; as árvores ficam
const MO = B.sys.money;
if (MO && MO.sellOne) {
  const so = MO.sellOne;
  MO.sellOne = function (G, why) {
    const s = st(G), a = meu(s) ? bem(G, s) : null, m0 = G.money, casaA = !!a && G.home === a.uid, r = so.apply(this, arguments);
    if (!r || !a || G.assets.includes(a) || (s.fat || 0) >= 2 || -m0 > P(250000)) return r;
    const v = Math.round((G.money - m0) / 2); G.money -= v;
    a.value = Math.round(a.value / 2); if (a.loan) { a.loan = Math.round(a.loan / 2); a.yearly = Math.round((a.yearly || 0) / 2); }
    G.assets.push(a); if (casaA) G.home = a.uid; s.fat = (s.fat || 0) + 1;
    const bl = G.log[G.log.length - 1], it = bl && bl.items[bl.items.length - 1], fica = s.t.length ? 'As árvores ficaram' : 'A casa ficou';
    if (it && String(it.t).includes(a.name)) it.t = s.fat === 1 ? `${why === 'banco' ? '🏦 O banco' : '💸 A dívida'} ia levar ${T.o(s.nm)} ${s.nm} de porteira fechada. Você vendeu só o pasto de baixo, por ${B.fmt(v)}, e mudou a cerca de lugar. ${fica} do lado de cá.` : `${why === 'banco' ? '🏦' : '💸'} Mais um pedaço d${T.o(s.nm)} ${s.nm} foi embora na dívida, por ${B.fmt(v)}. Sobraram a casa, a horta e o pomar. Da varanda ainda dá para ver o resto.`;
    return r;
  };
}

// sítio que já era seu (tela de imóveis, save antigo) ganha terra, vizinho e porteira
const adota = (G, a) => {
  const v = st(G), s = cria(G, { pf: 'pisc', uid: a.uid, nm: a.name && a.name.length <= 30 ? a.name : 'Sítio com Piscina', casa: 1, up: { pis: 1 }, c: G.city || '' });
  if (v && tem(v)) { s.vaso = v.vaso; if (v.t && v.t.length) s.ex = v.ex || null; } else if (v) { s.ex = v.ex || null; s.vaso = v.vaso; }
  a.si = 1; G.si = s; return s;
};
const sync = (G = B.G) => {
  if (!G || !G.me) return null;
  let s = st(G);
  // o novo dono do sítio que foi da família também envelhece e passa adiante
  const w = s && s.ex && s.ex.nw; if (w && w.a + G.year - (w.y || s.ex.y || G.year) > 80) { const g = B.chance(0.5) ? 'm' : 'f'; s.ex.nw = { n: B.freshName(g, 'BR'), g, a: B.rand(32, 50), y: G.year }; }
  if (meu(s) && !bem(G, s)) { perde(G, s, 'divida'); s = st(G); }
  if (!meu(s) && G.me.age >= 18) { const a = (G.assets || []).find(x => x.kind === 'casa' && x.cat === 'sitio' && !x.tenant); if (a) s = adota(G, a); }
  if (meu(s)) { const a = bem(G, s); if (a.tenant) a.tenant = false; }
  return s;
};
X.sync = sync;

// vira dono: usado na compra, na herança e quando o arrendatário fecha negócio
X.vira = (G, s, v, o = {}) => {
  const D = T.PF[s.pf], rest = Math.round(o.resto || 0);
  const a = B.addItem({ kind: 'casa', name: s.nm, icon: '🌳', value: v, price: v, cond: s.casa ? 70 : 45, cat: 'sitio', si: 1, addr: `Zona rural, a ${D.h >= 60 ? (D.h % 60 ? `${Math.floor(D.h / 60)}h${D.h % 60}` : `${D.h / 60}h`) : D.h + ' min'} de ${s.c || G.city}`, loan: rest, yearly: rest ? Math.round(rest / 5) : 0 });
  s.tp = 'dono'; s.uid = a.uid; if (s.vaso) { planta(G, s, s.vaso.k, { y: s.vaso.y, co: `da muda ${art(T.AR[s.vaso.k], 'do', 'da')} ${T.AR[s.vaso.k].n} de ${s.vaso.n}` }); s.vaso = null; }
  return a;
};

// ======================================================================
// SAFRA E CONTAS DO ANO
// ======================================================================
const COMB = { r: ['a'], a: ['r', 'c'], u: ['r'], c: ['a'] }; // chão parecido o bastante
const cuidado = (G, s) => { const p = presenca(G, s), c = T.cas(G, s); return ({ mora: 0.45, fds: 0.2, raro: -0.2, longe: -0.5 })[p] + (c ? 0.4 : 0) + (s.tp === 'avo' ? 0.4 : 0); };
const mato = (G, s) => meu(s) && !T.cas(G, s) && ['raro', 'longe'].includes(presenca(G, s));
X.mato = mato;
const colhe = (G, s, c) => {
  const D = T.CR[c.k]; if (!D) return null;
  const anos = G.year - c.y; if (D.per && anos < D.per) return null; // café e cana ainda formando
  let q = 1.35 + (D.so === c.s ? 0.6 : (COMB[D.so] || []).includes(c.s) ? 0.05 : -0.45);
  const w = D.w[s.lw] || 0; q += w * (w < 0 && s.pro === G.year - 1 ? 0.2 : 0.75);
  if (!D.per && (c.r || 0) >= 3) q -= Math.min(1, 0.3 * (c.r - 2));
  if (c.p === 'fei' && c.k !== 'fei') q += 0.45;
  if (c.p === '-') q += 0.35;
  q += cuidado(G, s) + B.skill('jardinagem') / 260 + B.randf(-0.5, 0.5);
  return B.clamp(Math.round(q), 0, 3);
};
const DST = {
  fam: { n: 'Comer em casa e dar para a família', ic: '🍽️', m: 0.25, d: 'Rende pouco dinheiro e muito almoço.' },
  feira: { n: 'Vender na feira de sábado', ic: '🧺', m: 1, d: 'Acordar às quatro, vender até meio-dia, voltar com troco e fofoca.' },
  gel: { n: 'Fazer queijo, geleia e conserva', ic: '🫙', m: 1.35, up: 'for', d: 'Rende mais, com o fogão aceso o fim de semana inteiro.' },
  cesta: { n: 'Mandar cestas para a cidade', ic: '📦', m: 1.2, net: 1, d: 'Assinatura mensal. O assinante sempre pergunta pelo morango em janeiro.' },
  doa: { n: 'Repartir com a vizinhança', ic: '🤲', m: 0, d: 'Não rende um centavo. Você nunca mais vai comprar ovo, vela ou opinião.' }
};
X.DST = DST;
X.dstOk = (G, s, k) => { const d = DST[k]; return !d ? false : d.up && !(s.up && s.up[d.up]) ? 'Precisa do forno de barro' : d.net && net(s, G) < d.net ? 'Precisa de internet no sítio' : ''; };

const safra = (G, s) => {
  const p = presenca(G, s), full = p === 'mora' && !G.job && G.me.age < 80, esc0 = full ? 2.5 : p === 'mora' ? 1.4 : 1, d = DST[X.dstOk(G, s, s.dst) ? 'fam' : s.dst] || DST.fam;
  let roca = 0; s.ul = []; const res = [];
  for (const c of s.ct) {
    const q = c.k ? colhe(G, s, c) : null; s.ul.push(q == null ? -1 : q);
    if (q != null) { roca += T.CR[c.k].v * [0.1, 0.5, 0.95, 1.35][q] * esc0 * d.m; res.push([c.k, q]); }
    c.uk = c.k; const per = c.k && T.CR[c.k].per;
    if (c.k && !per) { c.r = (c.r || 0) + 1; c.p = c.k; c.y = G.year; } else if (!c.k) { c.p = '-'; c.r = 0; c.y = G.year; }
  }
  s.ulk = s.ct.map(c => c.uk);
  const nb = k => s.b.filter(b => b.k === k).length, gal = nb('gal'), vac = nb('vac'), olho = p !== 'longe' || !!T.cas(G, s);
  const ovos = olho ? gal * 130 : 0, vende = d.m > 0.5;
  s.din.ov = (s.din.ov || 0) + ovos;
  const L = [];
  if (meu(s) && !menor(G)) {
    L.push(['m', -({ mora: 3000, fds: 2100, raro: 800, longe: 800 })[p]]);
    if (p === 'fds') L.push(['c', -T.PF[s.pf].comb]);
    const cb = s.b.reduce((x, b) => x + T.BI[b.k].mt, 0); if (cb) L.push(['b', -cb]);
    if (T.cas(G, s)) L.push(['k', -20500]);
    if (s.est && p === 'mora' && G.job) L.push(['e', -T.PF[s.pf].h * 40]);
  } else if (s.tp === 'arr' && !menor(G)) L.push(['a', -3000], ['c', -Math.round(T.PF[s.pf].comb * (G.money < 0 ? 0.2 : 0.6))]);
  if (roca) L.push(['r', s.tp === 'arr' ? roca * 0.8 : roca]);
  if (meu(s) && olho) {
    if (ovos && vende) L.push(['o', gal * 130]);
    if (vac && (p === 'mora' || T.cas(G, s) || p === 'fds')) L.push(['l', vac * (s.dst === 'gel' ? 2100 : vende ? 1500 : 500)]);
    if (s.hs && s.casa && s.up.var && p !== 'raro') L.push(['h', 3200 + Math.min(2600, 700 * s.t.filter(t => nivel(G, t) >= 2).length)]);
  }
  s.cd = L.map(x => [x[0], Math.round(x[1])]);
  if (menor(G)) return res;
  const out = L.reduce((x, y) => x + Math.min(0, y[1]), 0), inn = L.reduce((x, y) => x + Math.max(0, y[1]), 0);
  s.din.g += Math.round(-out); s.din.r += Math.round(inn);
  if (out) B.money(P(out)); if (inn) (B.earn || B.money)(P(inn));
  return res;
};

// ======================================================================
// O ANO NO SÍTIO (no máximo uma linha no diário)
// ======================================================================
const fire = id => { const e = B.EVENTS.find(x => x.id === id); return !!e && B.fireEvent(e, true); };
const listaR = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const anos = n => B.anos(n);
const nomeS = s => s.nm;

const causoNovo = (G, s) => {
  s.cz = null;
  if (G.me.age < 8 || (presenca(G, s) === 'longe') || !B.chance(s.tp === 'avo' ? 0.35 : 0.62)) return;
  const L = T.CAUSOS.filter(k => { if (s.cu.includes(k.id)) return false; if (s.tp === 'avo' && ['cerca', 'loteio', 'internet', 'parente', 'bomba'].includes(k.id)) return false; try { return k.q(G, s); } catch (e) { return false; } });
  if (!L.length) { s.cu = s.cu.slice(-6); return; }
  const f = L.find(k => k.forte && B.chance(0.5)), k = f || B.pickW(L.map(x => ({ x, w: x.raro ? 0.35 : ['geada', 'seca'].includes(x.id) ? 3 : x.forte ? 0.2 : 1 }))).x;
  s.cz = { id: k.id, y: G.year }; s.cu.push(k.id); if (s.cu.length > 14) s.cu.shift();
};

const viraAno = (G, s) => {
  const cand = [], diz = (p, t, c, f) => cand.push({ p, t, c, f }), nm = nomeS(s);
  if (s.vis == null) s.vis = G.year;
  const perto = G.year - s.vis <= 3; // só vira assunto no diário para quem aparece por lá
  s.lw = s.w || 'bom';
  const res = safra(G, s);
  sinais(s);
  // vizinho e cerca
  if (s.vz) {
    s.vz.a++;
    if (meu(s) && !menor(G) && s.cer < 18 && B.chance(0.7)) s.cer += s.vz.cp ? 1 : 2;
    if (s.vz.a > 76 && B.chance(0.05 + (s.vz.a - 76) * 0.02)) {
      const v0 = s.vz, v1 = novoVz(G); v1.a = Math.max(30, v0.a - B.rand(26, 34)); v1.b = Math.round((v0.b + 50) / 2); s.vz = v1;
      if (v0.b >= 60) S('hap', -2);
      diz(perto ? 7 : 2, `🕊️ ${T.trato(v0)}, do sítio ao lado, morreu aos ${v0.a} anos. ${art(v1, 'O filho', 'A filha')}, ${v1.n}, assumiu a terra e a tradição da cerca.`, '');
    }
  }
  // caseiro
  if (s.cas) {
    const c = G.npcs.find(p => p.id === s.cas);
    if (!c || !c.alive) { s.cas = null; if (c) diz(6, `${nm} ficou sem ninguém para cuidar depois que ${B.first(c)} partiu. A enxada ${art(c, 'dele', 'dela')} está encostada no mesmo lugar.`, ''); }
    else if (c.age >= 74) { s.cas = null; B.bond(c, 6); diz(6, `${B.first(c)} se aposentou de cuidar do sítio aos ${c.age} anos. Deixou a chave, um caderno de luas e a recomendação de não confiar no bode.`, ''); }
    else if (G.money < -P(6000) && !menor(G)) { s.cas = null; diz(8, `Sem dinheiro para o salário, você dispensou ${B.first(c)}. ${art(c, 'Ele', 'Ela')} entendeu, deixou tudo capinado e levou uma muda de lembrança.`, 'bad'); }
    else c.bond = Math.max(c.bond || 50, 50);
  }
  if (s.md === 'fds' && meu(s) && !menor(G) && G.money < 0) s.md = 'raro';
  // bichos envelhecem e se despedem
  for (const b of s.b.slice()) {
    if (G.year - b.y < b.v) continue;
    s.b.splice(s.b.indexOf(b), 1); s.lap = Math.min(5, (s.lap || 0) + 1); if (perto) S('hap', -2);
    const a = s.t.length ? s.t.reduce((x, y) => (y.y < x.y ? y : x)) : null;
    diz(perto ? 6 : 1, `${T.BI[b.k].ic} ` + cap(B.freshPick('si_adeus', T.ADEUS).replace(/\{n\}/g, `${art(T.BI[b.k], 'o', 'a')} ${b.n}`).replace('{i}', anos(G.year - b.y)).replace('{arv}', a ? `${art(T.AR[a.k], 'do', 'da')} ${T.AR[a.k].n}` : 'da varanda')), '');
  }
  // árvores: a primeira fruta de cada uma
  for (const t of s.t) {
    if (t.ff || t.k === 'ipe' || idade(G, t) < prim(t)) continue;
    if (t.r < (G.gen || 1)) { t.ff = 1; continue; } // de outra geração: quem cuida é o momento do herdeiro
    if (t.k === 'jab' && s.tp !== 'avo' && aqui(G) && G.evDone.si_primeira == null && G.me.age >= 8) { if (fire('si_primeira')) continue; }
    t.ff = 1; t.e = (t.e || []).concat([[G.me.first, G.year]]).slice(-6);
    if (t.k !== 'ban') diz(5, `${T.AR[t.k].ic} ${cap(art(T.AR[t.k], 'o', 'a'))} ${T.AR[t.k].n} que você plantou em ${t.y} deu ${T.AR[t.k].fg === 'm' ? 'os primeiros' : 'as primeiras'} ${T.AR[t.k].frus}.` + ' ' + B.freshPick(aqui(G) ? 'si_ff' : 'si_ffl', !aqui(G) ? ['A foto chegou pelo celular. Você ampliou até enxergar o cabinho.', 'De longe, você só pôde perguntar se estava doce. Estava.', 'Guardaram uma para você no congelador, com o seu nome numa fita crepe.'] : ['Eram seis. Você contou duas vezes.', 'Colheita pequena, torta e defendida com unhas e dentes.', 'Você comeu em pé, na frente de todo mundo, sem oferecer.', 'Metade foi dos passarinhos, que não agradeceram.']), 'good');
  }
  // a vida lá: quem mora, quem vai e volta
  const pr = presenca(G, s);
  if (pr !== 'raro' || !distante(G, s)) { if (pr !== 'longe') delete s.lj; } else if (s.lj !== G.city && !menor(G)) { // mudou para longe: o fim de semana acabou
    s.lj = G.city; const cd = B.sys.cidades, dia = cd.info(G.city).r === cd.info(s.c).r ? 'um dia inteiro' : 'dois dias', sq = s.cas ? '' : ' Falta alguém para cuidar no dia a dia.';
    diz(7, '🚗 ' + B.freshPick('si_longe', [
      `${cap(cd.em(G.city))}, você fica a ${dia} de estrada do sítio. ${cap(nm)} virou lugar de feriado grande.${sq}`,
      `Na primeira sexta-feira ${cd.em(G.city)}, você pegou a bota e lembrou da distância. ${cap(nm)} agora é só nas férias.${sq}`,
      `Você mediu no mapa: ${dia} de estrada até ${nm}. ${T.trato(s.vz)} prometeu mandar foto da porteira toda semana.${sq}`,
      `${cap(nm)} ficou a ${dia} de estrada. Dá para ir no Natal, na Páscoa e quando a saudade tiver desconto na passagem.${sq}`
    ]), '');
  }
  if (pr === 'mora') { S('hap', 1); if (B.chance(0.4)) S('hea', 1); if (s.est && G.job) S('hap', -1); diz(1, '🌾 ' + B.freshPick('si_mora', T.MORA), ''); }
  if (meu(s) && res.length && !menor(G)) {
    const bons = res.filter(r => r[1] >= 2), maus = res.filter(r => r[1] === 0), tot = s.cd.reduce((x, y) => x + y[1], 0), melhor = bons.sort((a, b) => b[1] - a[1])[0], pior = maus[0];
    const fr = [melhor ? `${art(T.CR[melhor[0]], 'o', 'a')} ${T.CR[melhor[0]].n} ${T.CR[melhor[0]].b}` : '', pior ? `${art(T.CR[pior[0]], 'o', 'a')} ${T.CR[pior[0]].n} ${T.CR[pior[0]].m}` : ''].filter(Boolean);
    if (fr.length) diz(2, `🌾 ${cap(nm)}: ${fr.join('; ')}. ${tot >= 0 ? `Sobraram ${B.fmt(P(tot))}, valor que você conferiu três vezes.` : `Depois das contas, o ano custou ${B.fmt(P(-tot))}.`}`, '');
  }
  if (meu(s) && mato(G, s) && !menor(G)) diz(2, B.freshPick('si_mato', [`🌿 Faz tempo que ninguém abre a porteira d${T.o(nm)} ${nm}. O mato já responde pela casa.`, `🌿 ${T.trato(s.vz)} ligou para avisar que ${T.o(nm)} ${nm} está "bem natural".`, `🌿 N${T.o(nm)} ${nm}, o capim passou da janela e parou para olhar dentro.`]), '');
  causoNovo(G, s);
  if (s.cz && s.cz.id === 'donovende') diz(4, `🤝 ${T.trato(s.dono)} quer conversar com você sobre vender a terra. Está em Ações, no seu sítio.`, '');
  const m = cand.sort((a, b) => b.p - a.p)[0];
  if (!m) return;
  if (m.p >= 5) B.log(m.t, m.c || '');
  else if (B.chance(perto ? 0.5 : 0.1)) B.cor({ k: 'sitio', p: m.p >= 4 ? 3 : 1, fn: () => ({ t: m.t, c: m.c || '' }) });
};

// ---------- o sítio do avô: quem é o dono hoje ----------
const donoNpc = (G, s) => G.npcs.find(p => p.id === s.dn);
X.donoNpc = donoNpc;
const donoTxt = (G, s) => { const p = donoNpc(G, s); return p ? `${p.g === 'f' ? 'sua' : 'seu'} ${B.relName(p).toLowerCase()} ${B.first(p)}` : 'da família'; };
X.donoTxt = donoTxt;
const anoAvo = (G, s) => {
  const p = donoNpc(G, s), viva = p && p.alive;
  if (!viva) {
    const h = G.npcs.find(x => x.alive && !x.away && (x.rel === 'mae' || x.rel === 'pai'));
    if (h && p && !['mae', 'pai'].includes(p.rel) && G.me.age < 40) { s.dn = h.id; B.log(`🌳 ${T.o(s.nm, 1)} ${s.nm}, que era de ${B.first(p)}, ficou com ${h.g === 'f' ? 'a sua mãe' : 'o seu pai'}. As árvores não perceberam a mudança.`); }
    else if (G.me.age >= 18 && aqui(G)) fire('si_avo_oferta');
    else if (G.me.age >= 18 || !h) { if (G.me.age >= 18) perde(G, s, 'familia'); }
    return;
  }
  if (!s.mu && G.me.age >= 5 && G.me.age <= 12 && aqui(G) && B.chance(0.45)) { fire('si_avo_muda'); return; }
  if (G.me.age >= 26 && aqui(G) && ['mae', 'pai'].includes(p.rel) && B.chance(p.age >= 70 ? 0.2 : 0.05)) fire('si_avo_oferta');
};

B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  let s = sync(G); if (!s) return;
  if (s.tp === 'avo') { anoAvo(G, s); s = st(G); }
  if (s.lg && !s.lg.ok && G.year > s.lg.y) fire(s.ex && !tem(s) ? 'si_cerca_alheia' : 'si_heranca');
  if (tem(s)) viraAno(G, s);
}, 73);
// o vizinho da casa é o vizinho do sítio: a mesma pessoa nas duas telas
const casaVz = G => {
  const s = st(G), h = G.hm; if (!mora(G) || !s.vz || !h || !h.nb || h.nb.si === s.vz.n) return;
  Object.assign(h.nb, { first: s.vz.n, g: s.vz.g, age: s.vz.a, bond: s.vz.b, si: s.vz.n });
};
X.casaVz = casaVz;
// despejo com sítio no nome: a mudança vai para lá (money.js). Devolve a frase, ou '' se não der
X.abrigo = G => {
  const s = st(G); if (!aqui(G) || !meu(s) || !s.casa || !bem(G, s)) return ''; const lg = distante(G, s); if (lg && G.job) return '';
  if (lg) { G.city = s.c; if (B.sys.cidades && B.sys.cidades.track) B.sys.cidades.track(G); }
  s.est = 0; s.mv = G.year; G.home = s.uid; B.setFlag('movedOut'); delete G.flags.comFilho; if (G.hm) G.hm.intro = null; if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G); casaVz(G);
  B.memory('Foi morar no sítio', '🌾');
  return B.freshPick('si_abrigo', [`A mudança inteira coube na carroceria e parou n${T.o(s.nm)} ${s.nm}. ${T.trato(s.vz)} já estava na cerca, com um bolo. A porteira não cobra aluguel.`, `Você passou a chave por baixo da porta e pegou a estrada d${T.o(s.nm)} ${s.nm}. De noite, contou as estrelas e os móveis que não couberam.`, `Sobrou ${T.o(s.nm)} ${s.nm}, que estava lá o tempo todo. ${T.trato(s.vz)} ajudou a descarregar e não fez nenhuma pergunta até o café.`]);
};
B.on('year', G => { if (G && G.me && !G.dead) casaVz(G); }, 71.5);

// ======================================================================
// NOVA VIDA E HERANÇA
// ======================================================================
// uma em cada cinco crianças brasileiras tem um avô com sítio
const semente = G => {
  if (G.country !== 'BR' || G.royal || (G.mode && G.mode !== 'normal' && G.mode !== 'livre') || !B.chance(0.2)) return;
  const a = G.npcs.filter(p => p.alive && p.rel === 'avo' && !p.away && p.age <= 78); if (!a.length || G.me.age > 6) return;
  const v = B.pick(a), Y = G.year, por = { n: v.first, g: v.g, r: (G.gen || 1) - 2 };
  const s = cria(G, { tp: 'avo', pf: 'avo', dn: v.id, nm: nomeLivre(), casa: 1, up: { gal: 1, for: 1, cur: 1 }, ger: [[v.first, Y - B.rand(22, 34)]] });
  const pl = (k, d) => planta(G, s, k, Object.assign({ y: Y - d, pa: Math.max(16, v.age - d), ff: 1 }, por));
  const j = pl('jab', B.rand(20, 30)); j.nt = B.pick(T.PLACAS); pl('man', B.rand(12, 24)); pl('lar', B.rand(6, 18)); if (B.chance(0.5)) pl('ipe', B.rand(8, 20));
  ['mil', 'cou', 'man', 'fei'].forEach((k, i) => { s.ct[i].k = k; });
  X.novoBicho(G, s, 'gal', { y: Y - 2 }); X.novoBicho(G, s, 'gal', { y: Y - 1 }); X.novoBicho(G, s, B.pick(['vac', 'bur', 'bod']), { y: Y - 2 });
  G.si = s;
};
B.on('newLife', (G, leg, old) => {
  if (!G || !G.me) return;
  if (!leg) { delete G.si; semente(G); return; }
  const o = old && old.si; if (!o || typeof o !== 'object' || (!tem(o) && !o.ex)) return;
  const s = JSON.parse(JSON.stringify(o)); G.si = s;
  s.lg = { y: old.year, n: old.me.first, g: old.me.g, a: old.me.age, ok: 0 }; s.vis = null; s.cz = null; s.mu = 0; s.est = 0; s.md = s.md || 'fds';
  if (!tem(s)) return;
  if (s.tp === 'avo') { const p = G.npcs.find(x => x.id === s.dn); if (!p || !p.alive) perde(G, s, 'familia'); return; }
  if (s.tp === 'arr') { if (G.me.age < 18) perde(G, s, 'arr'); return; }
  // o bem: com um herdeiro só, o jogo já trouxe; com vários, o sítio não é vendido, vira sociedade de irmãos
  const oa = (old.assets || []).find(a => a.uid === s.uid); if (!oa) { perde(G, s, 'divida'); return; }
  let a = G.assets.find(x => x.uid === s.uid);
  const eq = Math.max(1, (oa.value || 0) - (B.sys.assets && B.sys.assets.payoff ? B.sys.assets.payoff(oa) : oa.loan || 0)) * 0.92;
  if (!a) {
    const inh = B.inheritance(old), n = Math.max(1, inh.kids.length + (inh.sp ? 1 : 0)), tenho = Math.max(0, G.money) + (G.kidSave || 0), q = Math.min(1 / n, tenho / eq);
    if (!(q > 0.1)) { perde(G, s, 'divida'); return; }
    let custo = Math.round(eq * q); const ks = Math.min(G.kidSave || 0, custo); if (ks) { G.kidSave -= ks; custo -= ks; } G.money -= Math.min(Math.max(0, G.money), custo);
    a = Object.assign({}, oa, { value: Math.round(oa.value * q), loan: Math.round((oa.loan || 0) * q), yearly: Math.round((oa.yearly || 0) * q), tenant: false });
    G.assets.push(a); s.pt = +q.toFixed(3);
    s.soc = G.npcs.filter(p => p.alive && p.rel === 'irmao' && inh.kids.some(k => k.id === p.id)).map(p => p.id).slice(0, 4);
    const irs = s.soc.map(id => G.npcs.find(p => p.id === id)).filter(Boolean);
    B.log(`🌳 ${T.o(s.nm, 1)} ${s.nm} ninguém quis vender. ${irs.length ? `Ficou em sociedade com ${listaR(irs.map(p => B.first(p)))}, e quem abre a porteira é você.` : 'Ficou na família, e quem abre a porteira é você.'}`, 'good');
  }
  else B.log(`🔑 A chave d${T.o(s.nm)} ${s.nm} veio num envelope com terra no fundo.${s.t.some(t => t.k === 'jab' && idade(G, t) >= prim(t)) ? ' A jabuticabeira não deu nada este ano.' : ''}`);
  // sítio só vira a sua casa se já era a casa da família
  if (G.home === s.uid && old.home !== s.uid) { const h = G.assets.find(x => x.kind === 'casa' && x.uid !== s.uid && !x.tenant); G.home = h ? h.uid : null; }
  // caseiro continua no posto
  const c = s.cas && (old.npcs || []).find(p => p.id === s.cas && p.alive);
  if (c) { if (!G.npcs.some(p => p.id === c.id)) G.npcs.push(Object.assign({}, c, { rel: 'conhecido', bond: 60 })); } else s.cas = null;
  s.ger = (s.ger || []).concat([[G.me.first, G.year]]).slice(-8);
}, 5);

// ======================================================================
// PLAQUINHA E ILUSTRAÇÕES DOS POPUPS
// ======================================================================
const linhas = t => { const D = T.AR[t.k], L = [`${t.n} plantou em ${t.y}${t.co ? ', ' + t.co : ''}.`]; (t.e || []).forEach(x => L.push(`${x[0]} ${D.fru ? 'comeu' : 'viu a flor'} em ${x[1]}.`)); return L; };
const placa = t => `<div class="si-placa"><b>${esc(T.AR[t.k].N)}</b>${linhas(t).map(x => `<span>${esc(x)}</span>`).join('')}${t.nt ? `<i>“${esc(t.nt)}”</i>` : ''}</div>`;
X.placa = placa; X.linhas = linhas;
const retrato = (G, t, o = {}) => C.retrato({ k: t.k, i: idade(G, t), f: o.f != null ? o.f : nivel(G, t), fl: o.fl, sd: (t.y + (t.v || 0) * 31) || 1, bal: t.bal }, Object.assign({ alt: `${T.AR[t.k].N} de ${anos(idade(G, t))}` }, o));
X.retrato = retrato;
// o popup nasce com texto simples (é o que fica salvo); o desenho entra na hora de mostrar
const ILUS = {};
const pop0 = B.popup;
B.popup = def => {
  const f = def && def.ev && ILUS[def.ev];
  if (f && !def.html) { try { def.html = f(B.G, def.ctx || {}, def.text); if (def.html) def.icon = ''; } catch (e) { console.error('sítio', e); } }
  return pop0(def);
};
const par = x => String(x || '').split('\n').filter(Boolean).map(l => `<p>${esc(l)}</p>`).join('');
const tc = (s, c) => (s && s.t ? s.t : s && s.ex ? s.ex.t : []).find(t => t.y === c.y && t.v === c.v) || null;

// ======================================================================
// EVENTOS (só disparam por aqui, nunca no sorteio)
// ======================================================================
const EV = d => B.ev(Object.assign({ p: 0, cond: () => false }, d));
const FAMI = ['conjuge', 'noivo', 'namorado', 'filho', 'neto', 'irmao', 'mae', 'pai', 'avo', 'tio', 'primo', 'sobrinho', 'cunhado', 'genro', 'padrasto', 'enteado'];
const familia = G => G.npcs.filter(p => p.alive && !p.away && FAMI.includes(p.rel) && (!B.sys.home || !B.sys.home.perto || B.sys.home.perto(G, p)));
X.familia = familia;

// ---------- 1. a muda plantada com o avô ----------
EV({ id: 'si_avo_muda', min: 5, max: 12, icon: '🌱',
  setup: G => { const s = st(G), a = s && s.tp === 'avo' ? donoNpc(G, s) : null; return a && a.alive && !s.mu && G.me.age >= 5 && G.me.age <= 12 ? { a, nm: s.nm } : null; },
  title: (G, c) => `Domingo n${T.o(c.nm)} ${c.nm}`,
  text: (G, c) => `${c.a.g === 'f' ? 'Sua avó' : 'Seu avô'} ${B.first(c.a)} te chamou no quintal com uma pá pequena e um saquinho de terra. Dentro tem um graveto com quatro folhas.\n"Isto é uma jabuticabeira. Demora uns quinze anos para dar fruta", ${c.a.g === 'f' ? 'ela' : 'ele'} disse. "Eu não tenho pressa. Você tem?"`.replace(/Sua avó|Seu avô/, m => (['mae', 'pai'].includes(c.a.rel) ? (c.a.g === 'f' ? 'Sua mãe' : 'Seu pai') : m)),
  choices: [
    { t: 'Plantar e pôr o seu nome na plaquinha', fx: (G, c) => { const s = st(G); if (!s || s.tp !== 'avo') return null; s.mu = 1; const co = `com ${c.a.g === 'f' ? 'a' : 'o'} ${['mae', 'pai'].includes(c.a.rel) ? (c.a.g === 'f' ? 'mãe' : 'pai') : (c.a.g === 'f' ? 'avó' : 'avô')} ${B.first(c.a)}`; planta(G, s, 'jab', { co }); B.bond(c.a, 10); S('hap', 8); B.skill('jardinagem', 4); B.memory(`Plantou uma jabuticabeira ${co}`, '🌱', c.a.id); return { t: `Você escreveu o seu nome numa tábua, com uma letra ao contrário. ${B.first(c.a)} não corrigiu. Amarrou a tábua no pé e disse que agora a árvore tinha dono.`, c: 'good' }; } },
    { t: 'Dizer que queria uma de chocolate', fx: (G, c) => { const s = st(G); if (!s) return null; s.mu = 1; planta(G, s, 'jab', { n: B.first(c.a), g: c.a.g, r: (G.gen || 1) - (['mae', 'pai'].includes(c.a.rel) ? 1 : 2), pa: c.a.age }); B.bond(c.a, 4); S('hap', 4); return `${B.first(c.a)} riu até tossir e plantou assim mesmo. Na plaquinha escreveu: "Para quem queria chocolate".`; } }
  ] });

// ---------- 2. o sítio da família procura dono ----------
EV({ id: 'si_avo_oferta', min: 18, icon: '🔑',
  setup: G => { const s = st(G); if (!s || s.tp !== 'avo' || G.me.age < 18) return null; const a = donoNpc(G, s); return { nm: s.nm, a: a || null, vivo: !!(a && a.alive), an: a ? B.first(a) : '', ag: a ? a.g : 'm', rl: a ? B.relName(a).toLowerCase() : 'avô' }; },
  title: (G, c) => c.nm,
  text: (G, c) => { const s = st(G), t = s && s.t.find(x => x.co), i = t ? idade(G, t) : 0; return (c.vivo ? `${c.ag === 'f' ? 'Sua' : 'Seu'} ${c.rl} ${c.an} pôs a chave d${T.o(c.nm)} ${c.nm} em cima da mesa. "Eu já não dou conta da ladeira. Alguém tem que abrir aquela porteira."` : `Na divisão das coisas de ${c.an || 'família'}, sobrou uma que não dava para dividir: ${T.o(c.nm)} ${c.nm}. A família decidiu que era com você.`) + (t ? `\nA jabuticabeira que você plantou lá já tem ${anos(i)}.` : '\nO telhado pinga, a horta resiste e a jabuticabeira grande continua no lugar.'); },
  choices: [
    { t: 'Ficar com o sítio', sub: 'A terra é sua. As despesas também', fx: (G, c) => { const s = st(G); if (!s || s.tp !== 'avo') return null; s.y0 = G.year; s.ger = (s.ger || []).concat([[G.me.first, G.year]]); X.vira(G, s, P(60000)); s.md = 'fds'; S('hap', 8); B.memory(`Ficou com ${T.o(s.nm)} ${s.nm}, da família`, '🌳'); return { t: `A chave tem um chaveiro de barbante e abre a porteira só com um tranco para a esquerda. ${T.trato(s.vz)}, na cerca, tirou o chapéu para você. A cerca já estava um pouco mais para cá.`, c: 'good' }; } },
    { t: 'Dizer que a sua vida não deixa', fx: (G, c) => { const s = st(G); if (!s) return null; const g = B.chance(0.5) ? 'm' : 'f'; perde(G, s, 'familia', { n: B.freshName(g, 'BR'), g, a: B.rand(35, 55) }); S('hap', -2); return `Um parente distante, ${G.si.ex.nw.n}, ficou com o sítio. Prometeu não cortar nenhuma árvore. Você anotou o telefone.`; } }
  ] });

// ---------- 3. as primeiras jabuticabas de quem plantou ----------
EV({ id: 'si_primeira', min: 8, icon: '🫐',
  setup: G => { const s = st(G); if (!tem(s)) return null; const t = s.t.find(x => x.k === 'jab' && !x.ff && x.r === (G.gen || 1) && idade(G, x) >= prim(x)); return t ? { y: t.y, v: t.v, i: idade(G, t), n: B.rand(5, 9), pa: t.pa || 0, co: t.co || '' } : null; },
  title: () => 'As primeiras jabuticabas',
  text: (G, c) => `Você plantou aquele graveto ${c.i} anos atrás, ${c.pa < 13 ? 'quando ainda escrevia o próprio nome torto' : `aos ${c.pa}`}${c.co && c.pa < 13 ? ', ' + c.co : ''}. Hoje, no tronco, apareceram as primeiras frutas.\nSão ${['cinco', 'seis', 'sete', 'oito', 'nove'][c.n - 5]}. Você contou de um lado, depois do outro.`,
  choices: [
    { t: 'Comer todas, ali mesmo, sem contar para ninguém', fx: (G, c) => { const t = tc(st(G), c); if (t) { t.ff = 1; t.e = (t.e || []).concat([[G.me.first, G.year]]); } S('hap', 10); B.memory(`Comeu as primeiras jabuticabas do pé que plantou em ${c.y}`, '🫐'); return { t: `${c.i} anos de espera, dois minutos de fruta. A sua boca roxa entregou tudo no almoço.`, c: 'good' }; } },
    { t: 'Repartir com a família', cond: G => familia(G).length > 0, fx: (G, c) => { const t = tc(st(G), c), f = familia(G).slice(0, 8); if (t) { t.ff = 1; t.e = (t.e || []).concat([[G.me.first, G.year]]); } S('hap', 9); S('karma', 2); f.forEach(p => B.bond(p, 4)); B.memory(`Repartiu as primeiras jabuticabas do pé que plantou em ${c.y}`, '🫐'); return { t: `Deu ${f.length + 1 > c.n ? 'meia para cada um, cortada com faca de pão' : 'uma para cada um, e a sobra ficou no pires até alguém ter coragem'}. Todo mundo disse que era a melhor da vida, e ninguém estava exagerando.`, c: 'good' }; } },
    { t: 'Deixar para os passarinhos', fx: (G, c) => { const t = tc(st(G), c); if (t) t.ff = 1; S('karma', 5); S('hap', 6); return 'O sabiá comeu cinco e deixou a última no pé, furada. Você comeu a parte que não estava furada. Deu para entender o que vem pela frente.'; } }
  ] });
ILUS.si_primeira = (G, c, tx) => { const t = tc(st(G), c); return t ? `<div class="si-mom">${retrato(G, t, { f: 1, id: 'siP' })}</div>${par(tx)}` : ''; };

// ---------- 4. o herdeiro encontra a árvore carregada ----------
// escolhe a árvore: de outra geração, ainda não provada por esta, já com idade de dar fruta; jabuticabeira na frente
const herdada = (G, s) => {
  const L = (tem(s) ? s.t : s.ex ? s.ex.t : []).filter(t => t.r < (G.gen || 1) && t.k !== 'ipe' && t.k !== 'ban' && idade(G, t) >= prim(t) && !(t.e || []).some(e => e[1] > s.lg.y));
  const nota = t => (t.k === 'jab' ? 1000 : 0) + (grau(G, t) === 1 ? 200 : 0) + (t.nt ? 60 : 0) + (t.co ? 40 : 0) + idade(G, t);
  return L.sort((a, b) => nota(b) - nota(a))[0] || null;
};
// a jabuticabeira ainda nova de quem morreu merece a espera: outra árvore não ocupa o lugar dela antes de cinco anos
const espera = (G, s, t) => t.k !== 'jab' && (tem(s) ? s.t : s.ex ? s.ex.t : []).some(x => x.k === 'jab' && x.r < (G.gen || 1) && idade(G, x) < prim(x) && prim(x) - idade(G, x) <= 8) && G.year - s.lg.y < 9;
const ctxM = (G, ex) => {
  const s = st(G); if (!s || !s.lg || s.lg.ok || G.year <= s.lg.y || G.me.age < 5 || !aqui(G) || (ex ? tem(s) || !s.ex : !tem(s))) return null;
  const t = herdada(G, s); if (!t || espera(G, s, t)) return null;
  const pr = prim(t), d = grau(G, t), viu = s.lg.y - t.y >= pr && d === 1;
  return { k: t.k, y: t.y, v: t.v, n: t.n, g: t.g, d, i: idade(G, t), pa: t.pa || 0, viu, nova: idade(G, t) <= pr + 2, nt: t.nt || '', e: (t.e || []).slice(-3), sf: Math.max(0, s.lg.y - t.y - pr), lgn: s.lg.n, lgg: s.lg.g, pz: G.year - s.lg.y, x: B.rand(0, 2) };
};
const marcaE = (G, c) => { const s = st(G); if (s && s.lg) s.lg.ok = G.year; const t = tc(s, c); if (t) { t.ff = 1; t.e = (t.e || []).concat([[G.me.first, G.year]]).slice(-6); } return t; };
const ANT = c => (c.e.filter(e => e[0] !== c.n).length ? ' ' + c.e.filter(e => e[0] !== c.n).map(e => `${e[0]} comeu em ${e[1]}.`).join(' ') : '');
const signo = c => `Na plaquinha está escrito: "${c.n}, ${c.y}.${c.nt ? ' ' + c.nt : ''}"${ANT(c) ? ' Embaixo, com outra letra:' + ANT(c) : ''}`;
EV({ id: 'si_heranca', min: 5, icon: '🌳',
  setup: G => ctxM(G, false),
  title: (G, c) => `${cap(art(T.AR[c.k], 'o', 'a'))} ${T.AR[c.k].n} ${c.nova && !c.viu ? 'deu fruta' : 'carregou'}`,
  text: (G, c) => {
    const s = st(G), D = T.AR[c.k], q = seu(c.d, c.g), Q = cap(q), A = art(D, 'o', 'a'), kid = G.me.age < 12;
    const abre = !c.viu && c.d === 1
      ? `${Q} plantou ${art(D, 'este', 'esta')} ${D.n} aos ${c.pa} anos${c.pa >= 50 ? ', sabendo fazer a conta' : ''}. Nunca viu uma fruta.`
      : c.d === 1 ? (c.pz <= 2 ? `No ano em que ${q} morreu, ${A} ${D.n} não deu nada. ${T.trato(s && s.vz)} disse que é assim mesmo, que árvore sente.` : `Desde que ${q} morreu, ${A} ${D.n} vinha dando pouco. ${T.trato(s && s.vz)} dizia que árvore sente e que era para ter paciência.`)
      : `${Q} plantou. ${cap(seu(1, c.lgg))} ${c.e.some(e => e[0] === c.lgn) ? 'comeu a vida inteira' : 'cuidou'}. No ano em que ${c.lgg === 'f' ? 'ela' : 'ele'} morreu, ${A} ${D.n} não deu nada.`;
    const meio = c.nova && !c.viu ? `Você abriu a porteira só para ver se estava tudo fechado, e ${art(D, 'ele', 'ela')} tinha dado ${c.k === 'jab' ? 'as primeiras jabuticabas' : 'as primeiras frutas'}.` : c.k === 'jab' ? 'Este ano você abriu a porteira e parou. Estava preta de fruta, do chão até a forquilha, galho por galho.' : `Este ano você abriu a porteira e parou. Tinha ${D.fru} no pé, no chão e em cima do telhado.`;
    const fim = kid ? 'Você ficou na ponta do pé para alcançar a tábua.' : ['Você leu duas vezes, a segunda em voz alta.', 'Fazia muito tempo que você não via aquela letra.', 'Você passou o dedo no nome antes de encostar na fruta.'][c.x];
    return `${abre}\n${meio}\n${signo(c)}\n${fim}`;
  },
  choices: [
    { t: 'Comer no pé, até não caber mais', fx: (G, c) => { const t = marcaE(G, c), D = T.AR[c.k]; S('hap', 14); S('hea', 1); mem(G, c); return { t: c.k === 'jab' ? `Você comeu encostado no tronco até o sol baixar, cuspindo caroço longe, como ${c.d === 1 ? seu(1, c.g) : 'todo mundo da família'} fazia. A casca estala igual. O gosto é o mesmo e a companhia, de algum jeito, também.`.replace('encostado', B.g('encostado', 'encostada')) : `Você comeu ali mesmo, com o caldo escorrendo até o cotovelo. ${cap(seu(c.d, c.g))} dizia que ${D.fru} se come assim ou não se come.`, c: 'good', html: ilusRes(G, t, {}, null) }; } },
    { t: 'Encher a bacia e chamar a família', cond: G => familia(G).length > 0, fx: (G, c) => { const t = marcaE(G, c), f = familia(G); S('hap', 12); S('karma', 2); f.forEach(p => B.bond(p, 6)); mem(G, c); return { t: `Vieram ${f.length > 7 ? 'todos, até quem não se falava' : f.length === 1 ? B.first(f[0]) + ', com duas bacias' : f.length > 3 ? f.slice(0, 3).map(p => B.first(p)).join(', ') + ' e o resto' : listaR(f.map(p => B.first(p)))}. Comeram de pé, em roda, falando ${c.d === 1 ? (c.g === 'f' ? 'dela como se ela fosse' : 'dele como se ele fosse') : 'dos antigos como se alguém fosse'} chegar a qualquer momento com mais uma vasilha.`, c: 'good', bacia: 1, html: ilusRes(G, t, { bacia: 1, casa: 1 }, null) }; } },
    { t: 'Plantar outra ao lado', sub: 'Para quem vier depois de você', fx: (G, c) => { const s = st(G), t = marcaE(G, c), D = T.AR[c.k]; S('hap', 11); S('karma', 3); B.skill('jardinagem', 3); const nv = tem(s) ? planta(G, s, c.k, { co: `do caroço da árvore de ${c.n}` }) : null; mem(G, c); return { t: `Você comeu ${(D.fg === 'm' ? 'um' : 'uma')}, guardou o caroço no bolso e abriu uma cova do tamanho da mão, a cinco passos do tronco. ${nv ? `A plaquinha nova tem o seu nome e o ano de ${G.year}.` : 'Não havia mais lugar no pomar, então foi do lado de fora da cerca.'} ${G.me.age < 12 ? 'Você fez a conta nos dedos e faltou dedo. Firmou a terra com o pé, como viu fazerem.' : 'Você também fez a conta. Sorriu e firmou a terra.'}`, c: 'good', html: ilusRes(G, t, { outra: 1 }, null) }; } }
  ] });
const mem = (G, c) => B.memory(`Comeu ${T.AR[c.k].fru} do pé que ${seu(c.d, c.g).replace(/^seu /, 'o ').replace(/^sua /, 'a ')} ${c.n} plantou em ${c.y}`, '🌳');
const ilusRes = (G, t, o) => (t ? `<div class="si-mom">${retrato(G, t, Object.assign({ f: Math.max(2, nivel(G, t)), id: 'siH' }, o))}${placa(t)}</div>` : '');
// o texto do resultado vai embaixo do desenho
const comTexto = fx => function (G, c) { const r = fx(G, c); if (r && r.html) r.html += par(r.t); return r; };
{ const e = B.EVENTS.find(x => x.id === 'si_heranca'); e.choices.forEach(ch => { ch.fx = comTexto(ch.fx); }); }
ILUS.si_heranca = (G, c, tx) => { const s = st(G), t = tc(s, c); if (!t) return ''; const L = String(tx).split('\n'); return `<div class="si-mom">${retrato(G, t, { f: c.nova ? 1 : 3, casa: tem(s) && s.casa ? 1 : 0, id: 'siH' })}</div>${par(L.slice(0, 2).join('\n'))}${placa(t)}${par(L.slice(3).join('\n'))}`; };

// ---------- 5. a árvore ficou do outro lado da cerca ----------
EV({ id: 'si_cerca_alheia', min: 8, icon: '🌳',
  setup: G => { const c = ctxM(G, true); if (!c) return null; const x = st(G).ex; return Object.assign(c, { nm: x.nm, why: x.why, dn: x.nw.n, dg: x.nw.g }); },
  title: (G, c) => (c.why === 'lote' ? 'A rotatória' : 'Do outro lado da cerca'),
  text: (G, c) => { const D = T.AR[c.k], q = seu(c.d, c.g); return (c.why === 'lote'
    ? `Onde era ${T.o(c.nm)} ${c.nm} hoje tem duzentas casas iguais e um pórtico romano. No meio da rotatória ficou ${art(D, 'o', 'a')} ${D.n} que ${q} plantou em ${c.y}. Contam que o tratorista desligou a máquina, leu a plaquinha e foi embora.\nEstá ${art(D, 'carregado', 'carregada')}. Os carros dão a volta.`
    : `Você passou na estrada d${T.o(c.nm)} ${c.nm}, que já não é da família. Por cima da cerca deu para ver ${art(D, 'o', 'a')} ${D.n} que ${q} plantou em ${c.y}, ${art(D, 'carregado', 'carregada')} de cima a baixo.\n${c.dn}, ${art({ g: c.dg }, 'o dono', 'a dona')}, viu você ${B.g('parado', 'parada')} ali, leu o seu rosto e abriu a porteira sem perguntar nada.`) + `\n${signo(c)}`; },
  choices: [
    { t: 'Comer uma. Só uma', fx: (G, c) => { marcaE(G, c); S('hap', 9); mem(G, c); return { t: c.why === 'lote' ? 'O porteiro do condomínio veio perguntar em que casa você morava. Você apontou para a árvore. Ele pensou um pouco e voltou para a guarita.' : `Você comeu uma. ${c.dn} buscou uma sacola e disse que a árvore dá mais do que a família dá conta, e que a plaquinha nunca ninguém tirou.`, c: 'good' }; } },
    { t: 'Pedir uma muda', sub: 'Num vaso, até você ter um chão', fx: (G, c) => { const s = st(G); marcaE(G, c); s.vaso = { k: c.k, y: G.year, n: c.n }; S('hap', 10); mem(G, c); return { t: `Você saiu de lá com um graveto num balde de margarina. Ele vai morar na varanda até você ter terra. No dia em que tiver, já sabe onde plantar.`, c: 'good' }; } }
  ] });
ILUS.si_cerca_alheia = (G, c, tx) => { const t = tc(st(G), c); if (!t) return ''; const L = String(tx).split('\n'); return `<div class="si-mom">${retrato(G, t, { f: c.nova ? 1 : 3, id: 'siE' })}</div>${par(L.slice(0, 2).join('\n'))}${placa(t)}`; };

// ======================================================================
// TELA DE MORTE: o que ficou plantado
// ======================================================================
B.DEATH.push({ id: 'sitio', order: 31, html: G => {
  try {
    const s = st(G), L = (tem(s) ? s.t : s && s.ex ? s.ex.t : []).filter(t => t.r === (G.gen || 1)); if (!L.length) return '';
    const Y = (G.dead && G.dead.year) || G.year, falta = t => prim(t) - (Y - t.y), jv = L.slice().sort((a, b) => (b.k === 'jab') - (a.k === 'jab') || a.y - b.y).slice(0, 4);
    const lin = t => { const D = T.AR[t.k], f = falta(t); return `<div class="si-dl"><span>${C.mini({ k: t.k, i: Y - t.y, f: nivel(G, t), sd: t.y })}</span><p><b>${esc(D.N)}</b>, ${t.y}. ${D.fru ? (f > 0 ? `Ainda não deu fruta. Vai dar lá por ${Y + f}.` : (t.e || []).some(e => e[0] === G.me.first) ? 'Você provou.' : 'Já dá fruta.') : 'Floresce em agosto.'}${t.nt ? ` <i>“${esc(t.nt)}”</i>` : ''}</p></div>`; };
    const nova = jv.some(t => falta(t) > 0);
    return `<div class="si-death"><h3>🌳 O que ficou plantado</h3>${jv.map(lin).join('')}<p class="si-df">${esc(tem(s) ? s.nm : s.ex.nm)}${L.length > jv.length ? ` · mais ${L.length - jv.length} no pomar` : ''}${nova && B.kids().length ? ' · alguém vai comer dessa fruta' : ''}</p></div>`;
  } catch (e) { console.error('sítio', e); return ''; }
} });

B.css(`
.si-placa{display:block;margin:10px auto 6px;max-width:300px;padding:12px 16px 12px;border-radius:9px;background:linear-gradient(176deg,#d9ac6c,#c08c4c 55%,#b27f42);color:#3a2410;border:2px solid #7a5230;box-shadow:inset 0 0 0 2px rgba(255,236,200,.28),0 3px 0 #7a5230;text-align:center;line-height:1.35;transform:rotate(-.8deg)}
.si-placa b{display:block;font:600 18px var(--f-t);margin-bottom:2px}.si-placa span{display:block;font-weight:700;font-size:14px}.si-placa i{display:block;margin-top:5px;font-size:15px;font-weight:700}
.si-mom{margin:0 0 10px}.m-x .si-mom+p,.m-x .si-placa+p{margin-top:8px}.m-x p{margin:0 0 8px}
.si-death{width:100%;max-width:100%;box-sizing:border-box;margin:4px 0 14px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);text-align:left}
.si-death h3{margin:0 0 8px;font:600 17px var(--f-t)}.si-dl{display:flex;gap:10px;align-items:center;margin:6px 0}.si-dl span{flex:none;width:42px;height:42px;border-radius:10px;overflow:hidden}.si-dl p{margin:0;font-size:14px;line-height:1.35}.si-df{margin:8px 0 0;font-size:13px;opacity:.75}
`);
})();
