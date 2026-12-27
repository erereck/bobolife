/* BoboLife — Saga: o que passa de uma geração para a outra (prefixo sz_)
   CARREGAR DEPOIS de saga_txt.js, arvore.js, avos.js, frescor.js e firma.js; em seguida saga_cenas.js; ANTES de js/music.js.

   A ideia: a frase da família ENCOLHE a cada geração, e a história CRESCE.
   · Feitos: escolhas que você já faz nos eventos do jogo (saga_txt.js, X.F) viram a fama do sobrenome. Nada de pontos na tela.
   · Pendências: cada vida deixa uma ou duas coisas na gaveta (X.PE, X.SO, X.RX). O herdeiro topa com elas em cena; pode resolver ou deixar.
   · Cena: evento comum com p 0, menos no ano sorteado (G.yr.sz). No máximo uma por ano, na vaga de popup que o ano já tinha.
   · Livro: capítulos guardados em fatos curtos; o parágrafo é escrito na hora de abrir (sempre igual, pelo mesmo sorteio).

   Estado G.sz (vai junto no save e passa pelo legado; nada em B.meta):
     d: [[feito, ano, extra]] desta vida · o: [[pendência, ano, extra]] desta vida · i: [idade, ano] em que assumiu
     c: capítulos das vidas passadas · p: pendências herdadas · f: a frase { i, l nível, s, n, g, ge, y, k explicada }
     on: { a, y, i } a pessoa do ônibus · h: a casa que saiu da família · r: a primeira receita perdida · rm: ramos { ge, ok }
     z: o encontro { y, n } · x: frases do livro desta vida · u: o que já foi usado · fo: linhas marcadas para depois
     ly/ll: ano da última cena e da última linha · nq: quantas vezes reconheceram você */
'use strict';
(function () {
const B = window.B, SZ = B && B.sys && B.sys.saga;
if (!SZ || !B.on || !B.ev) return;
const X = SZ.X, UI = () => B.ui, esc = s => B.esc(s);
const MAXC = 10, TETO = 11500;

// ======================================================================
// UTILIDADES
// ======================================================================
const st = (G = B.G) => {
  if (!G.sz || typeof G.sz !== 'object') G.sz = { v: 1 };
  const s = G.sz; for (const k of ['d', 'o', 'c', 'p', 'x', 'u', 'fo']) if (!Array.isArray(s[k])) s[k] = [];
  // save de antes da saga, já com gerações atrás: os capítulos saem do que a dinastia guardou
  if ((G.gen || 1) > 1 && !s.i) { const c = G.me && G.dynasty && G.dynasty.lives ? antigos(G) : [], u = c[c.length - 1]; s.i = u ? [Math.max(0, u.d - G.birthYear), u.d] : [0, G.birthYear || G.year]; if (!s.c.length) { s.c = c.slice(-MAXC); if (c.length > MAXC) s.c[0] = c[0]; } }
  return s;
};
const cod = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; return h >>> 0; };
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
const num = n => NUM[n] || String(n);
const sobren = G => (G.dynasty && G.dynasty.name) || G.me.last || '';
const gp = (p, m, f) => (p && p.g === 'f' ? f : m);
const PAR = [null, ['pai', 'mãe'], ['avô', 'avó'], ['bisavô', 'bisavó'], ['trisavô', 'trisavó'], ['tataravô', 'tataravó']];
const par = (d, g) => PAR[Math.min(5, Math.max(1, d))][g === 'f' ? 1 : 0];
const ge = G => G.gen || 1;
// quem contava já é de outra geração: 45 anos dão um pai, 80 um avô
const faixa = n => (n <= 45 ? 1 : n <= 80 ? 2 : 3);
const minus = s => (s && !/^[A-ZÀ-Ú]{2}/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s); // sigla (CTO) fica como está
const luto = G => G.npcs.some(p => p && !p.alive && p.deathYear === G.year && ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'neto', 'avo', 'melhoramigo'].includes(p.rel));
const pesoAno = G => { const b = G.log[G.log.length - 1]; return (b && b.age === G.me.age ? b.items.length : 0) + ((G.yr && G.yr.npop) || 0); };
const reino = G => { try { return !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)); } catch (e) { return false; } };
const livre = G => !G.dead && !G.prison && !B.away();
const usou = (G, k) => st(G).u.includes(k);
const usa = (G, k) => { const s = st(G); if (!s.u.includes(k)) s.u.push(k); if (s.u.length > 90) s.u = s.u.slice(-90); };
// roda algo como se a vida que acabou ainda fosse a de agora (textos com gênero dependem de B.G)
const como = (G, fn) => { const g = B.G; B.G = G; try { return fn(); } finally { B.G = g; } };
// lembranças não contam no sorteio de ninguém: o que é estável sai do nome e do ano
const pega = (a, semente) => a[cod(semente) % a.length];
// no livro, a variação anda junto com a geração: dois capítulos seguidos nunca começam igual
const roda = (a, k, chave) => a[(cod((k.l || '') + chave) + k.ge) % a.length];

// ---------- as marcas dos textos ----------
// c: { q: antepassado { n, g, ge }, Y: ano, e: gênero guardado, ... qualquer {chave} }
const tx = (t, c = {}, G = B.G) => {
  const q = c.q || {}, d = Math.max(1, ge(G) - (q.ge || ge(G) - 1)), w = par(d, q.g) + (d === 1 && q.n && (G.npcs || []).filter(p => p.rel === (q.g === 'f' ? 'mae' : 'pai')).length > 1 ? ' ' + q.n : ''), f = q.g === 'f', gap = faixa(G.year - (c.Y || G.year));
  const m = par(gap, 'm'), a = par(gap, 'f');
  return String(t == null ? '' : t).replace(/\{([\wÀ-ú$]+)\}/g, (z, k) => {
    if (c[k] != null && k !== 'q') return c[k];
    switch (k) {
      case 'N': return q.n; case 'aN': return (f ? 'a ' : 'o ') + q.n; case 'AN': return (f ? 'A ' : 'O ') + q.n; case 'dN': return (f ? 'da ' : 'do ') + q.n; case 'pN': return (f ? 'à ' : 'ao ') + q.n;
      case 'Q': return (f ? 'a sua ' : 'o seu ') + w; case 'CQ': return (f ? 'A sua ' : 'O seu ') + w; case 'dQ': return (f ? 'da sua ' : 'do seu ') + w;
      case 'ele': return f ? 'ela' : 'ele'; case 'Ele': return f ? 'Ela' : 'Ele'; case 'dele': return f ? 'dela' : 'dele'; case 'o': return f ? 'a' : 'o';
      case 'uS': return B.gp ? B.gp(G.me, 'Um', 'Uma') : 'Um'; case 'O': return B.o(G.me); case 'S': return sobren(G); case 'hoje': return G.year;
      case 'pm': return 'meu ' + m; case 'Pm': return 'Meu ' + m; case 'dpm': return 'do meu ' + m; case 'apm': return 'para o meu ' + m;
      case 'mm': return 'minha ' + a; case 'Mm': return 'Minha ' + a; case 'dmm': return 'da minha ' + a;
      case 'xm': return c.e === 'f' ? 'minha ' + a : 'meu ' + m; case 'Xm': return c.e === 'f' ? 'Minha ' + a : 'Meu ' + m;
    }
    return z;
  });
};
Object.assign(SZ, { st, cod, num, par, tx, livre, luto, usou, usa, reino, sobren, pega, minus, faixa, pesoAno });

// ======================================================================
// FEITOS E PENDÊNCIAS: o que a vida vai deixando, sem avisar
// ======================================================================
const anota = (k, G, c) => {
  const s = st(G), F = X.F[k]; if (!F || G.dead || s.d.some(x => x[0] === k)) return;
  const r = [k, G.year];
  if (F.e && c && (c.g === 'm' || c.g === 'f')) r.push(c.g);
  if (F.o && c && c.obj && c.obj.d) r.push(String(c.obj.d).slice(0, 60), (c.s && c.s.id) || '');
  s.d.push(r); if (s.d.length > 14) s.d.shift();
};
const deve = (k, G, c, r) => {
  const P = X.PE[k], s = st(G), modo = (P.w.find(w => w[2]) || [])[2]; if (G.dead || s.o.some(x => x[0] === k)) return;
  if (modo === 'bad' && !(r && r.c === 'bad')) return;
  if (modo === 'nada' && !/não foi contemplad/.test((r && r.t) || r || '')) return;
  const x = [k, G.year]; if (k === 'amigo') { if (!c || !c.f || !c.v) return; x.push({ w: c.f.first, v: Math.round(c.v) }); }
  s.o.push(x); s.o = s.o.slice(-6);
};
// chamado depois da escolha feita (saga liga isto quando o jogo inteiro carregou)
const liga = () => {
  const por = {}; for (const e of B.EVENTS) por[e.id] = e;
  const poe = (id, i, fn) => {
    const ch = por[id] && por[id].choices && por[id].choices[i]; if (!ch || typeof ch.fx !== 'function') return;
    const f0 = ch.fx;
    ch.fx = function (G, c) { const r = f0.apply(this, arguments); try { if (r && r.then) r.then(z => fn(B.G, c, z)); else fn(G, c, r); } catch (e) { console.error('sz feito', e); } return r; };
  };
  for (const k in X.F) for (const [id, i] of X.F[k].w || []) poe(id, i, (G, c) => anota(k, G, c));
  for (const k in X.PE) for (const [id, i] of X.PE[k].w) poe(id, i, (G, c, r) => deve(k, G, c, r));
};
SZ.anota = anota;

// ======================================================================
// O CAPÍTULO: fatos curtos de uma vida (só lê; serve para a vida em andamento e para a que acabou)
// ======================================================================
const prof = G => {
  try {
    const J = (G.jobsHad || []).length ? B.jobDef(G.jobsHad[G.jobsHad.length - 1]) : null, deJ = J ? B.jt((J.ladder[Math.min((G.flags.bestLvl || {})[J.id] || 0, J.ladder.length - 1)] || [J.name])[0]) : '';
    const t = B.screens && B.screens.lastProfession ? B.screens.lastProfession(G) : B.jobTitle() || deJ;
    return !t || t === '—' || /^(Aposentad|Desempregad|Estudante|Sem )/.test(t) ? deJ : t;
  } catch (e) { return ''; }
};
// o livro lembra da vida inteira: quem jogou, atuou, cantou e governou não vira só "cantor"
const oficio = G => {
  const c = G.career || {}, f = G.flags || {}, g = (m, w) => (G.me.g === 'f' ? w : m), L = [], p = G.dead && G._arj && !/^(Aposentad|Desempregad)/.test(G._arj) ? G._arj : prof(G);
  if (!G.dead) return p;
  if (c.fb && c.fb.stage && c.fb.stage !== 'base') L.push(f.worldCup ? g('campeão', 'campeã') + ' do mundo' : g('jogador', 'jogadora') + (c.fb.caps >= 30 ? ' da Seleção' : ' de futebol'));
  if (c.act && c.act.lvl >= 3) L.push(c.act.lvl >= 5 ? g('astro', 'estrela') + ' de Boboywood' : g('ator', 'atriz'));
  if (c.music && (c.music.hits || c.music.fans >= 1e5)) L.push(g('cantor', 'cantora'));
  if (G.cx && (G.cx.df || G.cx.dn)) L.push(g('dono', 'dona') + ' de circo');
  const ko = c.pol && (c.pol.office || c.pol.endOff), of = ko && B.sys.special && B.sys.special.office(ko);
  if (f.president) L.push('presidente da República'); else if (of) L.push(B.sys.special.offN(of).toLowerCase()); else if (c.pol && c.pol.terms) L.push(/^(Prefeit|Veread|Deputad|Senador|Governador|Ministr)/.test(p) ? p.toLowerCase() : g('político', 'política'));
  if (G.royal && (G.royal.st === 'monarch' || G.royal.wasMon)) L.push(g('rei', 'rainha'));
  if (L.length > 1) return B.cap(lista(L));
  if (G.cx && G.cx.yt >= 3 && /^Palhaç[oa] de semáforo/i.test(p) && !L.length) return g('Palhaço', 'Palhaça') + ' de circo';
  if (L[0] && (!p || f.president || /^(Ex-|Jogador|Don[oa] de c)|aposentad/.test(p))) return B.cap(L[0]);
  return B.cap(p.replace(/^Ex-/, '').replace(/^(Ator|Atriz) aposentad[oa]$/, '$1'));
};
const capitulo = G => como(G, () => {
  const s = st(G), me = G.me, N = G.npcs, fs = N.filter(p => p.rel === 'filho');
  const anos = p => (p.alive ? G.year : p.deathYear || G.year) - G.birthYear - (p.married || 0), am = N.filter(p => p.rel === 'conjuge').sort((a, b) => anos(b) - anos(a) || b.alive - a.alive)[0];
  const y0 = s.i ? s.i[1] : G.birthYear, k = { n: me.first, l: me.last, g: me.g, ge: ge(G), b: G.birthYear, d: G.year, a: me.age, y0, ih: s.i ? s.i[0] : 0, ci: G.dynasty && G.dynasty.lives && G.dynasty.lives.length ? G.city : (s.ci || G.city), co: G.country || 'BR', av: Object.assign({}, me.av) };
  const j = oficio(G); if (j) k.j = j;
  if (am) k.p = [am.first, am.g]; else if ((G.flags.marriages || 0) > 0) k.pd = 1;
  if (fs.length) { k.k = fs.length; if (fs.every(p => p.g === 'f')) k.kf = 1; }
  if (G.dream && X.SO[G.dream] && (G.dreamDone || sonhoVago(G))) k.s = [G.dream, G.dreamDone || 0];
  // até quatro feitos: os que têm cena primeiro, sem repetir demais a mesma fama
  const cot = {}; k.f = s.d.slice().sort((a, b) => (X.F[b[0]].q ? 1 : 0) - (X.F[a[0]].q ? 1 : 0) || a[1] - b[1]).filter(x => { const t = X.F[x[0]].t; cot[t] = (cot[t] || 0) + 1; return cot[t] <= 2; }).slice(0, 4).sort((a, b) => a[1] - b[1]);
  if (s.f && s.f.ge === k.ge) k.fr = 1; else if (s.f) k.fl = s.f.l;
  if (s.x.length) k.x = s.x.slice(0, 4);
  const w = mundo(G, y0); if (w.length) k.w = w;
  return k;
});
// o que o mundo ganhou e perdeu enquanto a pessoa jogava: só ids e anos
const mundo = (G, y0) => {
  try {
    const FU = B.sys.futuro; if (!FU || !FU.todas) return [];
    const L = FU.todas(G).filter(e => e.c && e.c.n && !e.r), nov = L.filter(e => e.y0 >= Math.max(y0, 2030) && e.y0 <= G.year), foi = L.filter(e => e.yf && e.yf > y0 && e.yf <= G.year && e.y0 < e.yf - 6);
    const r = []; if (nov.length) r.push([nov[0].id, nov[0].y0]); if (nov.length > 2) { const m = nov[Math.floor(nov.length * 0.6)]; r.push([m.id, m.y0]); }
    const z = foi.filter(e => !r.some(q => q[0] === e.id)).pop(); if (z) r.push([z.id, z.y0, z.yf]);
    return r;
  } catch (e) { return []; }
};

// ---------- o que fica na gaveta ----------
const brigado = G => {
  const h = st(G).d.find(x => x[0] === 'heranca'), L = G.npcs.filter(p => p.alive && p.rel === 'irmao' && p.age >= 22 && !p.away);
  return (h && L.find(p => p.id === h[3] && (p.bond ?? 50) < 60)) || L.filter(p => (p.bond ?? 50) < 38).sort((a, b) => a.bond - b.bond)[0];
};
const terra = G => { try { return B.sys.travel.born(G) || 'BR'; } catch (e) { return G.country || 'BR'; } };
// quem teve par não deixa o cartão "sem destinatário" na gaveta
const sonhoVago = G => !!(G.dream && !G.dreamDone && X.SO[G.dream]) && !(G.dream === 'amor' && ((G.flags.marriages || 0) > 0 || G.npcs.some(p => ['conjuge', 'noivo', 'namorado'].includes(p.rel))));
const gaveta = G => como(G, () => {
  const s = st(G), me = G.me, sem = me.first + G.birthYear, dono = { n: me.first, g: me.g, ge: ge(G), co: G.country || 'BR' }, novas = [];
  if (me.age >= 18) {
    const ir = brigado(G);
    if (ir) { const h = s.d.find(x => x[0] === 'heranca' && x[2] && x[3] === ir.id), K = ['escada', 'travessa', 'foto', 'tv']; novas.push(Object.assign({ k: 'carta', w: ir.first, wg: ir.g, wi: ir.id, m: h ? 'obj' : pega(K, sem + 'rx'), y: h ? h[1] : Math.max(G.birthYear + 18, G.year - 6 - cod(sem) % 14) }, h ? { ob: h[2] } : {}, dono, { co: terra(G) })); } // o irmão ficou na terra dos dois
    const O = s.o.slice().sort((a, b) => cod(sem + a[0]) - cod(sem + b[0]));
    const fonte = x => novas.push(Object.assign({ k: x[0], y: x[1] }, x[2] || {}, dono));
    if (!novas.length && O.length) fonte(O.shift());
    if (sonhoVago(G)) novas.push(Object.assign({ k: 'so', id: G.dream, y: G.year, a: me.age }, dono)); else if (O.length) fonte(O.shift());
    if (!novas.length && me.age >= 30) {
      const fu = duravel(G), K = ['livro', 'oculos'].concat(fu ? ['aposta'] : []).filter(k => !s.u.includes(k) && !s.p.some(p => p.k === k)), k = K.length && pega(K, sem + 'k');
      if (k) novas.push(Object.assign({ k, y: k === 'livro' ? Math.max(G.birthYear + 12, G.year - 18 - cod(sem) % 20) : G.year - 1 - cod(sem) % 9 }, k === 'aposta' ? { b: fu.id, y: Math.max(fu.y0, G.year - 1 - cod(sem) % 9) } : {}, dono));
    }
  }
  // o que já era de antes e ninguém resolveu continua no fundo; não cabem mais de três
  const velhas = s.p.filter(p => !p.ok && !novas.some(n => n.k === p.k && n.k !== 'so')).sort((a, b) => (b.k === 'carta' ? 1 : 0) - (a.k === 'carta' ? 1 : 0) || b.y - a.y).slice(0, Math.max(0, 3 - novas.length));
  return novas.slice(0, 2).concat(velhas);
});
// alguma novidade do mundo que ainda existe (no singular, para caber na frase)
const novidades = G => { try { return B.sys.futuro.todas(G).filter(e => e.c && e.c.n && !e.r && /^[oa] /.test(e.c.n) && e.y0 <= G.year); } catch (e) { return []; } };
const duravel = (G, menos) => { const L = novidades(G).filter(e => e.viva && e.id !== menos); return L.length ? L[(cod(G.me.first) + G.birthYear) % L.length] : null; };
const apostaCtx = (p, G) => {
  const n = (() => { try { return B.sys.futuro.POR[p.b].n; } catch (e) { return 'a moda'; } })(), e = novidades(G).find(z => z.id === p.b) || {}, f2 = duravel(G, p.b), de = p.g === 'f' ? 'a ' : 'o ', fim = e.yf && e.yf <= G.year;
  const quem = fim ? `${de}${p.n} ganhou` : `${de}${p.n} perdeu`, cabo = fim ? `${B.cap(n)} acabou em ${e.yf}. ${B.cap(de)}${p.n} ganhou.` : `${B.cap(n)} continua firme. ${B.cap(de)}${p.n} perdeu.`;
  return { fu: n, quem, res2: cabo, res: cabo + (fim ? ' No verso do papel já estava escrito: “eu disse”.' : ` No verso, presas com fita, estavam as moedas do sorvete, de ${p.y}. Hoje pagam a casquinha, sem o sorvete.`), fu2: f2 ? B.sys.futuro.POR[f2.id].n : 'a paciência da vizinha', b2: f2 ? f2.id : p.b, daqui: G.year + 40 };
};
const defP = p => (p.k === 'so' ? X.SO[p.id] : X.PE[p.k]) || null;
const ctxP = (p, G = B.G) => Object.assign({}, p.k === 'aposta' ? apostaCtx(p, G) : {}, { q: { n: p.n, g: p.g, ge: p.ge }, Y: p.y, w: p.w, v: p.v ? B.fmt(p.v) : '', n: Math.max(1, G.year - p.y), ob: p.ob });

// objeto na gaveta (para o herdeiro) e a mesma coisa vista por quem morreu
const objeto = (p, G) => (p.k === 'carta' ? `um envelope fechado, com o nome ${p.wg === 'f' ? 'da' : 'do'} ${p.w}` : tx(defP(p).o, ctxP(p, G), G));
const aberto = (p, G) => p.k === 'carta' ? `Uma carta para ${p.w}, fechada` : p.k === 'so' ? B.cap(tx(X.SO[p.id].o, ctxP(p, G), G)) : tx(X.PE[p.k].ab, ctxP(p, G), G);
Object.assign(SZ, { capitulo, gaveta, defP, ctxP, objeto, aberto, brigado });

// ======================================================================
// A PASSAGEM
// ======================================================================
const cabe = s => {
  // teto do save: os capítulos do meio perdem detalhe antes de alguém sumir; o fundador fica inteiro
  while (s.c.length > MAXC) s.c.splice(1, 1);
  let i = 1; while (JSON.stringify(s).length > TETO && i < s.c.length) { const k = s.c[i++]; delete k.x; delete k.w; if (k.f) k.f = k.f.slice(0, 1); }
};
// save antigo, com gerações que passaram antes da saga existir: capítulos só com o que a dinastia guardou
const antigos = G => {
  const L = (G.dynasty && G.dynasty.lives) || [], ar = (G.ar && G.ar.l) || [];
  const cem = (B.meta && B.meta.cemetery) || [];
  return L.map((v, i) => { const a = ar.find(z => z.y0 === v.born && z.y1 === v.died) || {}, n = String(v.name || '').split(' ')[0], z = cem.find(q => q.name === v.name && q.born === v.born) || (G.npcs || []).find(p => !p.alive && p.first === n && p.deathYear === v.died) || {}; const k = { n, l: G.dynasty.name, g: z.g || (/a$/i.test(n) ? 'f' : 'm'), ge: i + 1, b: v.born, d: v.died, a: v.age, y0: i ? L[i - 1].died : v.born, ih: i ? L[i - 1].died - v.born : 0, ci: a.c || G.city, co: G.country || 'BR', f: [], v0: 1 }; if (a.j && !/^Aposentad/.test(a.j)) k.j = a.j; if (a.n) k.k = a.n; return k; });
};
const receita = (G, old, s) => {
  if (s.r) return; const CZ = B.sys.cozinha, L = (G.cz && G.cz.lost) || [], R = (old.cz && old.cz.rec) || []; if (!CZ || !CZ.title) return;
  const x = L.find(z => !z.cx && !((old.cz && old.cz.lost) || []).some(q => q.n === z.n && q.y === z.y)); if (!x) return;
  const r = R.find(z => z && !((G.cz.rec || []).some(q => q.id === z.id)) && CZ.title(z).slice(0, 7) === x.n.slice(0, 7)); if (!r) return;
  s.r = { n: x.n, t: x.t || minus(x.n), y: x.y, d: r.d, og: r.og, on: r.on, k: r.k, y0: r.y0, ge: ge(old) };
};
const casa = (G, old, s) => {
  if (s.h || reino(old) || old.prison) return; const H = B.sys.home, w = H && H.where ? H.where(old) : ''; if (w !== 'casa' && w !== 'aluguel') return;
  if (w === 'casa' && G.assets.some(a => a.uid === old.home)) return;
  const a = w === 'casa' ? old.assets.find(z => z.uid === old.home) : null; if (w === 'casa' && !a) return;
  const ap = a ? a.cat === 'apto' || /[Aa]partamento/.test(a.name || '') : /[Aa]p(artamento|ê|to)|[Kk]itnet|[Qq]uitinete/.test(JSON.stringify(old.rent || ''));
  s.h = { y: old.year, ap: ap ? 1 : 0, al: a ? 0 : 1, ci: old.city, co: old.country || 'BR', v: Math.round((a ? a.value : 0) / (old.cpi || 1)) || 280000, n: old.me.first, g: old.me.g, ge: ge(old) };
  const vi = (old.npcs || []).find(p => p.rel === 'conjuge' && p.alive && !p.away); if (vi) s.h.vi = vi.id; // quem ficou continua morando lá
};
B.on('newLife', (G, legado, old) => {
  try {
    if (!legado || !old || !old.me) { G.sz = { v: 1, ci: G.city }; st(G); return; }
    const o = st(old), k = capitulo(old), p = gaveta(old), s = G.sz = { v: 1, i: [G.me.age, G.year] }; st(G);
    s.c = (o.c.length || ge(old) < 2 ? o.c : antigos(Object.assign({}, G, { dynasty: Object.assign({}, G.dynasty, { lives: G.dynasty.lives.slice(0, -1) }) }))).concat(k);
    s.u = o.u.slice(); for (const k of ['livro', 'oculos', 'aposta']) if (p.some(q => q.k === k) && !s.u.includes(k)) s.u.push(k);
    s.p = p.map((q, i) => { const r = Object.assign({}, q); delete r.t; r.q = G.year + (q.k === 'carta' ? 1 + cod(G.me.first) % 2 : 3 + i * 5 + cod(G.me.first + q.k + q.y) % 4); return r; });
    for (const z of ['on', 'h', 'r', 'rm', 'z']) if (o[z]) s[z] = o[z];
    if (o.f) { s.f = Object.assign({}, o.f); if (!s.f.k) s.f.l = Math.min(4, s.f.l + 1); delete s.f.k; }
    receita(G, old, s); const h0 = !!s.h; casa(G, old, s); if (!h0 && s.h) s.nh = 1;
    s.ng = 1; cabe(s);
  } catch (e) { console.error('sz newLife', e); G.sz = null; st(G); }
}, 92);
SZ.fundador = G => { const c = st(G).c; return c.find(k => k.ge === 1) || c[0] || null; };
SZ.antes = G => { const c = st(G).c; return c[c.length - 1] || null; };

// ======================================================================
// A FAMA DO SOBRENOME
// ======================================================================
// [{ t, n: peso, L: [[feito, ano, extra, capítulo]] }], da mais forte para a mais fraca
SZ.fama = (G = B.G) => {
  const s = st(G), T = {}, poe = (x, q, w) => { const F = X.F[x[0]]; if (!F || F.t === 'n') return; const z = T[F.t] = T[F.t] || { t: F.t, n: 0, L: [] }; z.n += w; z.L.push([x[0], x[1], x[2], q]); };
  for (const k of s.c) for (const x of k.f || []) poe(x, k, 1 / (1 + 0.3 * (ge(G) - k.ge - 1)));
  const eu = { n: G.me.first, g: G.me.g, ge: ge(G) }; for (const x of s.d) poe(x, eu, 0.6);
  return Object.values(T).sort((a, b) => b.n - a.n);
};
SZ.feito = (k, c, G) => tx(X.F[k].f, c, G);

// ======================================================================
// O ANO: no máximo uma cena, na vaga que já existia
// ======================================================================
SZ.C = [];
SZ.cena = d => {
  const e = Object.assign({}, d), s0 = d.setup; e.once = false; e.szCena = true;
  e.cond = G => !!(G.yr && G.yr.sz === d.id);
  e.setup = G => { const c = s0(G); if (c) st(G).ly = G.year; return c; };
  Object.defineProperty(e, 'p', { enumerable: true, get: () => (B.G && B.G.yr && B.G.yr.sz === d.id ? 1 : 0) });
  SZ.C.push(e); B.ev(e); return e;
};
const pode = (e, G) => { try { return G.me.age >= (e.min || 20) && G.me.age <= (e.max || 110) && !!e.se(G); } catch (er) { console.error('sz cond', e.id, er); return false; } };
const sorteia = G => {
  const s = st(G); if (!livre(G) || reino(G) || G.me.age < 20 || luto(G)) return null;
  const gap = s.ly == null ? 9 : G.year - s.ly; if (gap < 2) return null;
  const L = SZ.C.filter(e => pode(e, G)); if (!L.length) return null;
  const pri = L.find(e => e.pri && e.pri(G)); if (pri) return pri.id;
  if (gap < 3 || (G.yr.vh && B.chance(0.8)) || !B.chance(gap >= 6 ? 0.75 : 0.5)) return null;
  return B.pickW(L, e => (typeof e.peso === 'function' ? e.peso(G) : e.peso || 1)).id;
};
B.on('year', G => {
  if (!G || G.dead || !G.yr || G.me.age < 20 || G.yr.igCap != null || G._queue.length > 1) return;
  const id = sorteia(G); if (!id) return;
  G.yr.sz = id; if (G.yr.vh) G.yr.vh = null; // a cena dos avós fica para outro ano: o sorteio deles a encontra de novo
}, 89.5);
const D = B.diario;
if (D && D.ordena) {
  const o0 = D.ordena;
  D.ordena = function (L) {
    const G = B.G, id = G && G.yr && G.yr.sz, eu = id && L.find(e => e.id === id);
    let r = o0.call(this, L.filter(e => !e.szCena)); if (!eu) return r;
    if (B.chance(0.3)) r = r.filter(e => !e.choices); // de vez em quando o ano da cena é só dela: a conta de popups não sobe
    return [eu].concat(r);
  };
}

// ======================================================================
// O DIÁRIO
// ======================================================================
SZ.depois = (G, anos, t, c, id) => { const s = st(G); s.fo.push([G.year + anos, t, c || ''].concat(id == null ? [] : [id])); s.fo = s.fo.slice(-4); };
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');
SZ.lista = lista;
const linhaGaveta = G => {
  const s = st(G), q = SZ.antes(G); if (!q || !s.p.length) return null;
  if (!s.p.some(p => p.ge === q.ge)) { const a = s.p[0]; return tx(`Você arrumou a gaveta {dQ}. Nada ali era {dele}: `, { q }, G) + lista(s.p.map(p => objeto(p, G))) + tx(', tudo do tempo {dN}.', { q: a }, G).replace('tudo ', s.p.length > 1 ? 'tudo ' : ''); }
  const nov = s.p.filter(p => p.ge === q.ge).map(p => objeto(p, G)), vel = s.p.filter(p => p.ge !== q.ge).map(p => objeto(p, G)), c = { q };
  const L = lista((nov.length < 2 ? [['três pilhas gastas', 'as mesmas três pilhas gastas', 'quatro pilhas gastas (eram três)', 'a coleção de pilhas gastas da família'][Math.min(q.ge, 4) - 1] || 'três pilhas gastas'] : []).concat(nov)), v = vel.length ? ` No fundo, de antes ${gp(q, 'dele', 'dela')}, ${lista(vel)}.` : '';
  return tx(roda(['Você arrumou a gaveta {dQ}. Tinha ', 'Sobrou a gaveta {dQ} para arrumar. Dentro, ', 'Na gaveta {dQ} você achou '], q, 'gv'), c, G) + L + '.' + v + roda([' Você fechou devagar.', ' Você jogou fora só as pilhas. Depois buscou de volta.', ''], q, 'gf').replace(/^ Você jogou.*/, m => (nov.length < 2 ? m : ''));
};
const linhaCasa = G => { const h = st(G).h, o = h.ap ? 'o apartamento' : 'a casa', q = { q: h }; return h.al ? tx(`O dono pediu de volta ${o} onde {Q} morava. Você ${(h.co || 'BR') === (G.country || 'BR') ? 'entregou a chave' : 'mandou a chave pelo correio'} e ficou com a cópia, que não abre mais nada.`, q, G) : tx(`Venderam ${o} {dQ} para dividir a herança. Você ficou com a chave, que não abre mais nada.`, q, G); };
// o que pode sair este ano: [chave, peso, texto()]
const linhas = G => {
  const s = st(G), L = [], br = k => (k.co || 'BR') === (G.country || 'BR'), nao = k => !s.u.includes(k);
  for (const k of s.c) for (const x of k.f || []) {
    const F = X.F[x[0]], d = ge(G) - k.ge, i = Math.min(d, (F.x || []).length) - 1, ch = 'x:' + k.ge + x[0] + d; if (!F.x || i < 0 || !nao(ch)) continue;
    L.push([ch, d > 1 ? 3 : 2, () => { const c = { q: k, Y: x[1], e: x[2] }; return tx(F.u ? X.CONTA[0] : B.freshPick('sz_conta', X.CONTA), Object.assign({ f: tx(F.f, c, G), x: tx(F.x[i], c, G) }, c), G); }]);
  }
  const T = SZ.fama(G)[0]; if (T && T.n >= 1.3 && ge(G) > 1 && !reino(G) && s.c.some(br)) X.RUA[T.t].forEach((t, i) => { const ch = 'r:' + T.t + i; if (nao(ch)) L.push([ch, 1.5, () => tx(t, {}, G)]); });
  for (const z of X.SANGUE) { const cs = s.c.filter(k => { const d = ge(G) - k.ge; return d >= z.d[0] && d <= z.d[1]; }); if (!cs.length || !nao('s:' + ge(G) + z.id) || (z.esc && !G.npcs.some(p => p.alive && p.rel === 'filho' && p.age >= 6 && p.age <= 14))) continue; const k = z.d[0] > 1 ? cs[0] : pega(cs, G.me.first + z.id); L.push(['s:' + ge(G) + z.id, 1, () => tx(z.t, { q: k, Y: z.id === 'cotovelo' ? k.b + 25 : k.b }, G)]); }
  if (s.f && ge(G) > s.f.ge) X.FRC.forEach((t, i) => { const ch = 'f:' + ge(G) + i; if (!nao(ch)) return; let x = null; if (t.t) { x = G.npcs.find(p => p.alive && p.rel === 'filho' && p.age >= t.x); if (!x) return; } L.push([ch, 1.2, () => tx(t.t || t, { q: s.f, F: SZ.frase(G, 1), X: x && x.first, xo: x && B.o(x) }, G)]); });
  return L;
};
// nua: sem o ponto final, para caber no meio de outra frase
SZ.frase = (G = B.G, nua) => { const f = st(G).f, t = f ? X.FR[f.i].c[f.l] : ''; return nua ? t.replace(/\.$/, '') : t; };
B.on('afterYear', G => {
  if (!G || G.dead || !G.me) return;
  try {
    const s = st(G);
    // a infância da primeira geração: alguém no ônibus
    const fo = B.frescor && B.frescor.fio ? B.frescor.fio('onibus') : 8; // quase metade das vidas; nas outras, a família fica sabendo pelo livro
    if (ge(G) === 1 && !s.on && fo && G.me.age >= fo && G.me.age <= 12 && !G.prison && !reino(G) && pesoAno(G) <= 6) {
      if (B.frescor) B.frescor.anota('e:sz_on');
      s.on = { a: G.me.age, y: G.year, i: B.fresco ? B.fresco('sz_on', X.ON.map((_, i) => i)) : 0 };
      B.log(`No ônibus 318, uma pessoa que você nunca viu sentou do seu lado, acertou o seu nome e disse: “${X.ON[s.on.i].s}” ${B.freshPick('sz_onf', ['Desceu antes de você responder.', 'Deu sinal e desceu sem olhar para trás.', 'Quando você virou para perguntar, o banco estava vazio.', 'No ponto seguinte já tinha sumido no meio das mochilas.'])}`); return;
    }
    if (!livre(G) || G.me.age < 12) return;
    const n = pesoAno(G);
    // quem ia receber a carta morreu antes dela: o envelope fica, e a família passa a ter dois lados
    for (const p of s.p) if (p.k === 'carta' && !p.ok && !p.mo) { const t = G.npcs.find(z => z.id === p.wi); if (t && !t.alive) { p.mo = 1; if (ge(G) === p.ge + 1) SZ.depois(G, 1, tx(`O envelope {dN} para ${p.w} continua na gaveta. Agora não tem mais para quem entregar.`, { q: p }, G)); } }
    s.fo = s.fo.filter(z => z[3] == null || G.npcs.some(p => p.id === z[3] && p.alive)); // quem ia responder morreu antes
    if (s.fo.length && s.fo[0][0] <= G.year) { const x = s.fo.find(z => z[0] <= G.year); if (n <= 7 || G.year - x[0] >= 2) { s.fo = s.fo.filter(z => z !== x); B.log(x[1], x[2]); s.ll = G.year; return; } }
    if (ge(G) < 2 || !s.c.length) return;
    if (ge(G) === 2 && !s.on && !reino(G)) { const k = SZ.fundador(G); if (k && k.b) { const a = 8 + cod(k.n) % 4; s.on = { a, y: k.b + a, i: cod(k.n + k.b) % X.ON.length }; } } // fundador que não viu a cena em vida: ela contava
    if (s.ng && G.year > s.i[1] && (n <= 6 || G.year - s.i[1] >= 2)) { delete s.ng; const t = linhaGaveta(G); if (t) { B.log(t); s.ll = G.year; return; } }
    if (s.nh && !s.ng && G.year - s.i[1] >= 2 && n <= 7 && !(s.h && s.h.vi && G.npcs.some(p => p.id === s.h.vi && p.alive && !p.away))) { delete s.nh; B.log(linhaCasa(G)); s.ll = G.year; return; }
    if (s.ng || luto(G)) return;
    const gap = G.year - (s.ll == null ? s.i[1] : s.ll); if (gap < 3) return;
    const L = linhas(G); if (!L.length) return; const z = B.pickW(L, x => x[1]);
    const sai = () => { usa(G, z[0]); st(G).ll = G.year; return z[2](); };
    if (gap >= 5 && n <= 4 && B.chance(0.6)) { B.log(sai()); return; }
    B.cor({ k: 'sz:' + z[0], p: gap >= 5 ? 4 : 3, fn: sai });
  } catch (e) { console.error('sz ano', e); }
}, 56);

// ======================================================================
// O LIVRO DA FAMÍLIA
// ======================================================================
const casou = k => (k.p ? [`casou com ${k.p[0]}`] : k.pd ? ['casou', 'descasou'] : []);
const filhos = (k, viva) => (k.k ? `${viva ? 'tem' : 'teve'} ${k.k === 1 ? (k.kf ? 'uma filha' : 'um filho') : (k.k === 2 && k.kf ? 'duas' : num(k.k)) + (k.kf ? ' filhas' : ' filhos')}` : '');
const deO = q => (q.g === 'f' ? 'da ' : 'do ') + q.n;
// viva: o capítulo de quem está jogando
const paragrafo = (k, ant, G, viva) => {
  const sem = k.n + k.b, P = [], c = { q: k, b: k.b, ci: B.emCid(k.ci), ih: k.ih, y0: k.y0, d: k.d, a: k.a, fi: gp(k, 'filho', 'filha'), dP: ant ? deO(ant) : '' }, s = st(G), t3 = (t, x) => tx(t, Object.assign({}, c, x || {}), G);
  if (viva) P.push(ant ? t3('O livro está com {N} desde {y0}, quando tinha {ih} anos.') : t3('Por enquanto, a história é só de {N}, que nasceu {ci}, em {b}.'));
  else P.push(t3(roda(ant ? X.AB2 : X.AB1, k, 'ab')));
  const v = [k.j ? (viva ? 'é ' : 'foi ') + minus(k.j) : '', ...casou(k), filhos(k, viva)].filter(Boolean); if (v.length) P.push(B.cap(lista(v)) + '.');
  if (k.fr && s.f) P.push(t3(`É {dele} a frase da família: “${X.FR[s.f.i].c[0]}”`));
  const f = (k.f || []).map(x => ({ y: x[1], t: X.F[x[0]].t, f: tx(X.F[x[0]].f, { q: k, Y: x[1] }, G) + (x[0] === 'heranca' && x[2] ? ` (${x[2]})` : '') }));
  if (f.length === 1) P.push(t3(roda(X.F1, k, 'f1'), f[0]));
  else if (f.length) { const polo = t => ('hg'.includes(t) ? 1 : 'be'.includes(t) ? -1 : 0); P.push(`Em ${f[0].y}, ${f[0].f}. Em ${f[1].y}, ${f[1].f}.` + (polo(f[0].t) * polo(f[1].t) < 0 ? ' ' + roda(X.F2S, k, 'f2') : '')); if (f[2]) P.push(t3(roda(X.F3, k, 'f3'), f[2])); }
  if (k.s) { const S = X.SO[k.s[0]]; const so = { sv: t3(S.sv), ob: t3(S.o), si: k.s[1] }; P.push(k.s[1] ? t3(typeof k.s[1] === 'number' && k.s[1] > 5 ? roda(X.SIM, k, 'so') : X.SIM[0], so) : viva ? t3(`Quer ${S.sv}.`) : t3(roda(X.NAO, k, 'so'), so)); }
  for (const x of k.x || []) P.push(x + '.');
  if (k.fl != null && s.f && (!ant || (ant.fl || 0) !== k.fl)) P.push(k.fl ? t3(pega(viva ? ['Na boca {dele}, a frase da família já é “{F}”', 'Diz “{f}” e acha que a frase sempre foi assim.'] : ['Na boca {dele}, a frase da família já era “{F}”', 'Dizia “{f}” e achava que a frase sempre tinha sido assim.'], sem + 'fl'), { F: X.FR[s.f.i].c[Math.min(4, k.fl)], f: X.FR[s.f.i].c[Math.min(4, k.fl)].replace(/\.$/, '') }) : t3((viva ? 'Diz' : 'Dizia') + ' a frase da família inteira, sem pular palavra.'));
  if (!viva) {
    if (s.h && s.h.ge === k.ge && !s.h.al) P.push(s.h.ok ? `${s.h.ap ? 'O apartamento foi vendido' : 'A casa foi vendida'} em ${s.h.y} e voltou em ${s.h.ok}.` : `${s.h.ap ? 'O apartamento foi vendido' : 'A casa foi vendida'} em ${s.h.y}. A chave ficou.`);
    P.push(t3(roda(X.MOR, k, 'mo')));
  }
  if (k.ge === 1 && s.on && (ge(G) > 1 || s.z)) P.push(s.z ? t3(`Aos ${s.on.a} anos, no 318, uma pessoa desconhecida sentou do lado {dele} e disse: “${X.ON[s.on.i].s}” Era ${s.z.n}, vind${s.z.g === 'f' ? 'a' : 'o'} de ${s.z.y}.`) : t3(`Contava que, aos ${s.on.a} anos, uma pessoa desconhecida sentou do lado {dele} no ônibus e disse: “${X.ON[s.on.i].s}” Ninguém nunca soube quem era.`));
  return P.join(' ').replace(/([.!?…])(”?)\s*\./g, '$1$2');
};
const mundoTxt = k => {
  const FU = B.sys.futuro, n = id => { try { return FU.POR[id].n; } catch (e) { return ''; } }, W = (k.w || []).filter(x => n(x[0])); if (!W.length) return '';
  const nv = W.filter(x => !x[2]), fo = W.find(x => x[2]), plu = s => /^(os|as) /.test(s);
  return [nv.length ? roda(X.NOM, k, 'nm').replace('{c}', '') + `${nv.length > 1 || plu(n(nv[0][0])) ? 'chegaram' : 'chegou'} ${nv.map(x => `${n(x[0])} (${x[1]})`).join(' e ')}.` : '', fo ? `${B.cap(n(fo[0]))} ${plu(n(fo[0])) ? 'acabaram' : 'acabou'} em ${fo[2]}.` : ''].filter(Boolean).join(' ');
};
const ruaTxt = G => {
  const F = SZ.fama(G).filter(z => z.n >= 0.55), dest = z => z.L.slice().sort((a, b) => a[1] - b[1])[0];
  if (!F.length) return 'Por enquanto, a rua não tem opinião sobre este sobrenome. É uma vantagem.';
  const a = dest(F[0]), c = x => ({ q: x[3], Y: x[1], f: tx(X.F[x[0]].f, { q: x[3], Y: x[1] }, G) });
  let r = `Os ${sobren(G)} têm fama de ${X.TAG[F[0].t]}. ` + tx(X.DEV.h, c(a), G);
  if (F[1] && F[1].n >= F[0].n * 0.4) r += ' ' + tx(X.DEV.x, Object.assign({ t: X.TAG[F[1].t] }, c(dest(F[1]))), G);
  return r;
};
const ORD = ['', 'Primeira', 'Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta', 'Sétima', 'Oitava', 'Nona', 'Décima'];
const livro = (G = B.G) => {
  const s = st(G), C = s.c.length || ge(G) < 2 ? s.c : antigos(G), eu = capitulo(G);
  return C.map((k, i) => ({ k, h: (ORD[k.ge] || k.ge + 'ª') + ' geração', n: `${k.n} ${k.l || ''}`.trim(), dt: `${k.b} a ${k.d}`, p: paragrafo(k, C[i - 1], G), w: mundoTxt(k) }))
    .concat(G.dead ? [{ k: eu, eu: 1, h: (ORD[eu.ge] || eu.ge + 'ª') + ' geração', n: `${eu.n} ${eu.l || ''}`.trim(), dt: `${eu.b} a ${eu.d}`, p: paragrafo(eu, C[C.length - 1], G), w: mundoTxt(eu) }] : [{ k: eu, eu: 1, viva: 1, h: (ORD[eu.ge] || eu.ge + 'ª') + ' geração', n: `${eu.n} ${eu.l || ''}`.trim(), dt: `desde ${eu.b}`, p: paragrafo(eu, C[C.length - 1], G, true), w: mundoTxt(eu) }]);
};
const naGaveta = G => { const p = st(G).p.filter(q => !q.ok); return p.length ? p.map(q => aberto(q, G)) : []; };
const emTexto = G => { const L = livro(G), g = naGaveta(G); return [`O LIVRO DOS ${sobren(G).toUpperCase()}`, ruaTxt(G)].concat(L.map(x => `${x.h.toUpperCase()}: ${x.n} (${x.dt})\n${x.p}${x.w ? '\n' + x.w : ''}`), g.length ? ['Ainda na gaveta: ' + g.map(minus).join('; ') + '.'] : []).join('\n\n'); };
const rosto = x => { const k = x.k; if (x.viva) return B.avatar(B.G.me); if (!k.av) return '<span class="sz-sr" aria-hidden="true">?</span>'; return B.avatar({ id: 'sz' + k.ge, first: k.n, g: k.g, age: Math.min(k.a, Math.max(k.ih, 46)), av: k.av, alive: true, hap: 70, hea: 90 }); };
const copia = t => B.copia(B.convida(t), 'O livro foi copiado.', '📖');
const viewLivro = () => {
  const G = B.G; if (!G || !G.me) return { title: 'O livro da família', items: [] };
  const L = livro(G), g = naGaveta(G);
  return {
    title: 'O livro da família',
    top: `<div class="sz-lv"><header><h3>Os ${esc(sobren(G))}</h3><p>${esc(ruaTxt(G))}</p></header>${L.map(x => `<article class="sz-c${x.viva ? ' viva' : ''}"><div class="sz-r">${rosto(x)}</div><div class="sz-h"><small>${esc(x.h)}</small><b>${esc(x.n)}</b><span>${esc(x.dt)}</span></div><p>${esc(x.p)}</p>${x.w ? `<p class="sz-w">${esc(x.w)}</p>` : ''}</article>`).join('')}${g.length ? `<footer><b>Ainda na gaveta</b><ul>${g.map(t => `<li>${esc(t)}</li>`).join('')}</ul></footer>` : ''}</div>`,
    items: [{ icon: '📋', t: 'Copiar o livro', s: 'Para guardar ou mandar para a família', fn: () => copia(emTexto(B.G)) }]
  };
};
Object.assign(SZ, { livro, emTexto, viewLivro, ruaTxt, paragrafo, antigos });

// ---------- onde aparece: Árvore da família e tela de morte ----------
const htmlGaveta = G => { const p = gaveta(G); return p.length ? `<div class="sz-gv"><b>Fica na gaveta</b><ul>${p.map(q => `<li>${esc(aberto(q, G))}</li>`).join('')}</ul></div>` : ''; };
B.DEATH.push({ id: 'sz', order: 88, html: G => { const L = livro(G), x = L[L.length - 1]; return `<div class="sz-d"><h3>📖 ${L.length > 1 ? 'O livro da família' : 'A primeira página'}</h3><p>${esc(x.p)}</p>${L.length > 1 ? '<button class="btn ghost" type="button" data-sz="1">Abrir o livro inteiro</button>' : ''}</div>`; },
  mount: el => { const b = el.querySelector && el.querySelector('[data-sz]'); if (b) b.onclick = () => { B.sfx('tap'); UI().push(viewLivro); }; } });
B.quando(() => {
  try { liga(); } catch (e) { console.error('sz liga', e); }
  const AR = B.sys.arvore;
  if (AR && AR.view && !AR.view._sz) {
    const v0 = AR.view;
    AR.view = function () {
      const v = v0.apply(this, arguments), G = B.G;
      try { if (v && v.items && G && G.me && v.items.length > 1) { const n = ge(G), c = st(G).c[0]; v.items.splice(1, 0, { icon: '📖', t: 'O livro da família', s: n > 1 ? `${B.cap(n === 2 ? 'duas' : num(n))} gerações, de ${c ? c.b : G.birthYear} até hoje` : 'A primeira página é a sua', go: true, fn: () => UI().push(viewLivro) }); } } catch (e) { console.error('sz árvore', e); }
      return v;
    };
    AR.view._sz = 1; if (AR.instala) AR.instala();
  }
  const S = B.screens;
  if (S && S.death && !S.death._sz) {
    const d0 = S.death;
    S.death = function () {
      const r = d0.apply(this, arguments);
      try { const f = document.getElementById('dFam'), h = f && B.G && B.G.dead ? htmlGaveta(B.G) : ''; if (h) { const d = document.createElement('div'); d.innerHTML = h; f.parentNode.insertBefore(d.firstChild, f.nextSibling && f.nextSibling.nextSibling || null); } } catch (e) { console.error('sz morte', e); }
      return r;
    };
    S.death._sz = 1; S.death._ext = d0._ext;
  }
});
SZ.htmlGaveta = htmlGaveta;

B.css(`
.sz-lv{padding:2px 2px 6px}
.sz-lv header{padding:4px 6px 14px;border-bottom:2px solid var(--line)}
.sz-lv h3{font:600 22px/1.15 var(--f-t);margin:0 0 6px}
.sz-lv header p,.sz-lv footer p{margin:0;line-height:1.5}
.sz-c{display:grid;grid-template-columns:62px 1fr;gap:2px 12px;padding:18px 6px;border-bottom:1px solid var(--line)}
.sz-c>p{grid-column:1/-1;margin:8px 0 0;line-height:1.55}
.sz-r{width:62px;height:62px;border-radius:50%;overflow:hidden;background:var(--bg2);align-self:center}
.sz-r svg{width:100%;height:100%;display:block}
.sz-sr{display:grid;place-items:center;width:100%;height:100%;font:600 24px var(--f-t);opacity:.5}
.sz-h{align-self:center;display:flex;flex-direction:column;gap:1px;min-width:0}
.sz-h small{font-size:12px;font-weight:700;opacity:.7}
.sz-h b{font:600 18px/1.2 var(--f-t)}
.sz-h span{font-size:14px;opacity:.75;font-variant-numeric:tabular-nums}
.sz-c>.sz-w{font-size:14px;opacity:.75;margin-top:6px}
.sz-lv footer{padding:14px 6px 4px}.sz-lv footer ul{margin:4px 0 0;padding:0 0 0 20px;line-height:1.5}
.sz-gv{width:100%;max-width:420px;margin:2px auto 14px;padding:12px 16px;border-radius:14px;background:rgba(255,255,255,.08);text-align:left}
.sz-gv b{font:600 16px var(--f-t);color:var(--sun)}
.sz-gv ul{margin:4px 0 0;padding:0 0 0 18px}.sz-gv li{line-height:1.4;margin:3px 0}
.sz-d p{line-height:1.5;text-align:left}
.sz-2{display:flex;justify-content:center;gap:14px;margin:0 0 12px}
.sz-2 figure{margin:0;width:112px;text-align:center}.sz-2 figure>div{width:112px;height:112px;border-radius:18px;overflow:hidden;background:var(--bg2)}
.sz-2 svg{width:100%;height:100%;display:block}.sz-2 figcaption{font:600 15px/1.25 var(--f-t);margin-top:6px}.sz-2 small{display:block;font:700 13px var(--f-b,inherit);opacity:.7}
.sz-q{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:var(--bg2);font-size:15px;line-height:1.45;text-align:left}
`);
})();
