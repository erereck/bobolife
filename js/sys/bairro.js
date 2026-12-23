/* BoboLife — a rua onde se mora (prefixo bz_). CARREGAR DEPOIS de home.js, diario.js, frescor.js, fortuna.js, bairro_txt.js e bairro_arte.js.

   Cada endereço tem uma rua com cinco casas e a sua, sorteadas com uma briga, um segredo e um cachorro. Os vizinhos envelhecem com
   você sem pedir nada: no máximo uma linha do diário a cada dois anos (B.cor) e, de tempos em tempos, uma cena com escolha, que OCUPA
   a vaga de um popup avulso já sorteado (a conta de popups do ano não sobe). O resto da história fica na tela "A rua", em Bens.
   Quem se muda muda de rua; a rua antiga continua andando sozinha e é atualizada quando você volta.
   Entre os 7 e os 10 anos, em parte das vidas (B.frescor.fio), você mexe em uma coisa da rua. Ela fica (s.o) e reaparece em eco, na volta, no desenho e na tela de morte.

   G.bz = { r: [ruas], i: rua atual (-1 sem rua), o: o feito dos oito anos, c: {cena: ano}, uc: ano da última cena, ul: ano da última linha,
            eu: o que a rua já comentou da sua vida, pa: o feito de quem veio antes de você }
   rua = { k endereço, n nome, nv 1 nome mudado, co país, sd semente, y0 chegada, y1 saída, ys último ano vivido, inf 1 infância, h [6 lotes, o 4 é o seu],
           b: briga {k, a, b, e capítulo, y}, g: segredo {k, w, v, l, e pistas, f 1 guardado 2 contado}, d: cachorro [nome, nasceu, morreu], av: árvore }
   casa = { t tipo, p: [nome, gênero, nasceu], q: herdeiro, s: sonho do herdeiro, n: negócio, g: gênero do nome, st: 0 aberto 1 fechado 2 vazio 3 obra,
            a: quanto te conhece, hs: [[ano, código, A, B, L, sonho]] } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on || !B.sys || !B.sys.home || !B.sys.bairroTxt || !B.sys.bairroArte) return;
const BZ = B.sys.bairro = {}, X = B.sys.bairroTxt, RA = B.sys.bairroArte, HM = B.sys.home;
const UI = () => B.ui, esc = s => B.esc(s), LOTES = [0, 1, 2, 3, 5], CH = p => B.chance(p);
const st = (G = B.G) => { if (!G.bz || typeof G.bz !== 'object') G.bz = {}; const s = G.bz; if (!Array.isArray(s.r)) s.r = []; if (!s.c) s.c = {}; if (s.i == null) s.i = -1; return s; };
BZ.st = st;
const fresco = (k, L) => (B.fresco ? B.fresco(k, L) : B.pick(L));
const fio = () => (B.frescor && B.frescor.fio ? B.frescor.fio('rua') : 8); // a idade em que esta vida mexe na rua (0: não mexe), js/sys/frescor.js
const idadeO = (G, o) => (o && o.y != null ? o.y - G.birthYear : 8);

// ======================================================================
// TEXTO: fichas com artigo, preposição e gênero
// ======================================================================
const ART = { d: ['do ', 'da '], n: ['no ', 'na '], a: ['ao ', 'à '] }, SEM = { d: 'de ', n: 'em ', a: 'a ' };
const T = BZ.T = (s, v) => String(s).replace(/\{([A-Za-z]+\d?)(?::([^|}]*)\|([^}]*))?\}/g, (m, k, a, b) => {
  if (a != null) return (/^[A-Z]{2}$/.test(k) ? v[k[0]] && v[k[1]] && v[k[0]].g === 'f' && v[k[1]].g === 'f' : v[k] && v[k].g === 'f') ? b : a;
  const q = v[k] ?? (k === 'i8' ? 8 : null); if (q != null) return typeof q === 'object' ? (q.art ? (q.g === 'f' ? 'a ' : 'o ') : '') + q.n : q;
  let x = k.match(/^([dna])([A-Z])(1?)$/);
  if (x && v[x[2]]) { const o = v[x[2]]; return (o.art || o.t || x[3] ? ART[x[1]][o.g === 'f' ? 1 : 0] : SEM[x[1]]) + (x[3] ? o.f : o.n); }
  x = k.match(/^([A-Z])1$/); if (x && v[x[1]]) return v[x[1]].f;
  return m;
}).replace(/(^|[.!?] )([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
const foi = (so, v) => T('x ' + so.ok, v).slice(2);
const TRAT = { BR: ['Seu ', 'Dona '], AO: ['Seu ', 'Dona '], PT: ['Sr. ', 'Dona '] };
// quem já era adulto quando você nasceu é Seu ou Dona para sempre; os outros viram depois dos 62
const pes = (G, r, p, y = G.year) => { const t = TRAT[r.co], v = t && (p[2] <= G.birthYear - 22 || y - p[2] >= 62) ? t[p[1] === 'f' ? 1 : 0] : ''; return { n: v + p[0], g: p[1], f: p[0], t: v ? 1 : 0 }; };
// quem aparece no diário vem com o apelido da rua: "Dona Lurdes, do portão, ..."
const papel = h => (!h ? '' : h.t === 'nov' && h.n ? (h.g === 'f' ? 'da ' : 'do ') + h.n : X.PAPEL[h.t] || 'da rua');
const ep = (t, v) => (!v.pA || /\{L\}|\{dL\}/.test(t) ? t : t.replace(/^\{A\} (?!e )/, '{A}, {pA}, ').replace(/^Morreu \{A\}([.,])/, 'Morreu {A}, {pA}$1'));
const loj = h => ({ n: h.n, g: h.g, art: 1 });
const nomeRua = BZ.nome = r => X.RUA[r.n][r.nv ? 1 : 0];
const base = (G, r) => ({ R: nomeRua(r), R0: X.RUA[r.n][0], R1: X.RUA[r.n][1], D: r.d[0], n: G.year - r.y0 });
const poeBriga = (v, k) => { const n = X.BRIGA[k].n; v.abriga = n; v.dabriga = 'd' + n; return v; };

// ======================================================================
// ENDEREÇO: que rua é esta
// ======================================================================
const RETIRO = { sitio: 1, castelo: 1, ilha: 1 };
const daFamilia = (G, c) => { const L = G.me.age < 18 ? [] : ((G.bz && G.bz.r) || []).filter(r => /^p@/.test(r.k) && r.co === G.country); return L.length ? L.reduce((a, b) => (b.y0 >= a.y0 ? b : a)).k : 'p' + c; };
const chave = G => {
  if (!G || !G.me || G.dead || G.prison || B.away()) return null;
  const c = '@' + (G.city || ''); if (G.me.age < 18) return 'p' + c;
  const w = HM.where(G); if (w === 'palacio') return null; if (w === 'pais') return daFamilia(G, c);
  if (w === 'casa') { const a = (G.assets || []).find(x => x.uid === G.home); return !a || RETIRO[a.cat] ? null : (a.fam || a.name === 'Casa da infância' ? daFamilia(G, c) : 'c:' + a.uid + c); }
  if (w === 'aluguel') { const s = HM.sync(G); return s && s.key ? s.key + c : null; }
  const f = HM.comFilho && HM.comFilho(G); return f ? 'f:' + f.id + c : 's' + c;
};
const predio = G => (G.me.age < 18 ? HM.paisPredio(G) : HM.predio(G));

// ======================================================================
// NASCE UMA RUA
// ======================================================================
const IDADE = { pad: [36, 56], bar: [35, 55], ban: [38, 60], sal: [28, 50], ofi: [28, 52], mer: [35, 58], cos: [35, 60], fof: [46, 64], mur: [40, 60], mus: [24, 48], gat: [42, 66], bol: [48, 64], vas: [48, 66], cri: [27, 38], lon: [38, 60], nov: [26, 50] };
const nomeNovo = (r, g, co) => { const u = new Set(); r.h.forEach(h => { if (h) { if (h.p) u.add(h.p[0]); if (h.q) u.add(h.q[0]); } }); let n = ''; for (let i = 0; i < 12; i++) { n = B.freshName ? B.freshName(g, co) : B.firstName(g, co); if (!u.has(n)) break; } return n; };
const gera = (r, y, a, b, g) => { g = g || (CH(0.5) ? 'f' : 'm'); return [nomeNovo(r, g, r.co), g, y - B.rand(a, b)]; };
const monta = (G, r, i, t, y) => {
  const d = X.T[t], h = { t, sd: B.rand(1, 99), st: 0, y, a: 0, hs: [] }; r.h[i] = h;
  if (d.vz) { h.st = 2; return h; }
  const I = IDADE[t] || [30, 55]; h.p = gera(r, y, I[0], I[1]);
  if (d.l) { const nome = q => T(q[0], { F: { n: h.p[0], f: h.p[0], g: h.p[1] } }), ja = ((G.bz && G.bz.r) || []).flatMap(x => x.h.map(o => o && o.n)), L = d.nm.filter(q => !ja.includes(nome(q))), nm = B.pick(L.length ? L : d.nm); h.n = nome(nm); h.g = nm[1]; }
  if (d.l || t === 'cri') filho(r, h, y - B.rand(3, Math.max(4, Math.min(17, y - h.p[2] - 21))));
  return h;
};
const filho = (r, h, nasc) => { const g = CH(0.5) ? 'f' : 'm'; h.q = [nomeNovo(r, g, r.co), g, nasc]; h.s = B.rand(0, X.SONHO.length - 1); };
const sorteiaT = (lj, fora, seg) => B.pickW(Object.keys(X.T).filter(t => !!X.T[t].l === lj && X.T[t].w && !fora.includes(t)), t => X.T[t].w * (seg && t === seg ? 3 : 1));
const nova = (G, k, z) => {
  const s = st(G), y = z ? G.birthYear : G.year, co = z ? z.co : G.country, pt = !!TRAT[co], inf = z || (G.me.age <= 8 && !s.r.some(x => x.inf) && !s.o), w = z ? 'pais' : HM.where(G);
  const ns = (pt ? X.RUA.map((_, i) => i).filter(i => X.RUA[i][0] !== 'Rua 8') : X.RUA_FORA).filter(i => !s.r.some(x => x.n === i) && !(s.pa && s.pa.r.n === i));
  const r = { k, n: fresco('bz_ru', ns), co, sd: B.rand(1, 9999), y0: y, ys: y, h: [0, 0, 0, 0, 0, 0], av: 1 }; if (inf) r.inf = 1; if (z ? HM.paisPredio(G) : predio(G)) r.pd = 1;
  const nb = !r.pd && (w === 'casa' || w === 'aluguel') && G.me.age >= 18 && G.hm && G.hm.nb ? G.hm.nb : null;
  const bk = fresco('bz_br', Object.keys(X.BRIGA)), nl = CH(0.55) ? 2 : 3, ts = [];
  while (ts.length < nl) ts.push(sorteiaT(true, ts, inf ? 'pad' : ''));
  const cs = bk === 'som' ? ['mus'] : []; while (cs.length + nl < (nb ? 4 : 5)) { const t = sorteiaT(false, cs.concat(cs.length ? [] : ['fec'], nb && X.NB[nb.kind] ? [X.NB[nb.kind][0]] : [])); if (t === 'mus' && bk !== 'som' && CH(0.7)) continue; cs.push(t); }
  // a casa da frente (lote 1) tem sempre gente; as lojas ficam nas pontas
  const fr = cs.find(t => t !== 'fec'), rest = B.shuffle(ts.concat(cs.filter(t => t !== fr))), pos = nb ? [0, 2, 3] : [0, 2, 3, 5];
  monta(G, r, 1, fr, y); pos.forEach((p, j) => { if (rest[j]) monta(G, r, p, rest[j], y); });
  if (nb) r.h[5] = { nb: 1, t: 'fof', sd: B.rand(1, 99), st: 0, y, a: 0, hs: [] };
  novaBriga(r, bk, y); novoSegredo(r, y);
  r.d = [nomeCao(G, r), y - B.rand(1, 5), 0]; vizinho(G, r); return r;
};
const nomeCao = (G, r) => { const L = X.CAO.filter(n => !r.d || r.d[0] !== n).filter(n => !G.npcs.some(p => p.first === n)); return fresco('bz_ca', L.length ? L : X.CAO); };
const gente = r => LOTES.filter(i => r.h[i] && r.h[i].p && !r.h[i].nb && r.h[i].st === 0);
const novaBriga = (r, k, y) => {
  const L = gente(r); if (L.length < 2) { r.b = null; return; } const cs = L.filter(i => !X.T[r.h[i].t].l);
  let a = k === 'som' ? L.find(i => r.h[i].t === 'mus') : k === 'muro' ? L.find(i => r.h[i].t === 'mur') : null; if (a == null) a = B.pick(cs.length ? cs : L);
  const O = L.filter(i => i !== a), oc = O.filter(i => cs.includes(i)); r.b = { k, a, b: B.pick(oc.length ? oc : O), e: 0, y };
};
const novoSegredo = (r, y) => {
  const L = gente(r), lj = L.filter(i => X.T[r.h[i].t].l && r.h[i].t !== 'nov'), b = r.b, ks = [];
  if (L.length < 2) { r.g = null; return; }
  const pad = L.find(i => r.h[i].t === 'pad'); ks.push('lote', 'foto', 'casa', 'cao'); if (pad != null) ks.push('pao');
  const l = b && L.includes(b.a) && L.includes(b.b) ? lj.find(i => i !== b.a && i !== b.b) : null; if (l != null) ks.push('fiado', 'fiado');
  const k = fresco('bz_sg', [...new Set(ks)]), g = { k, e: 0, y }; let w = B.pick(L), v = B.pick(L.filter(i => i !== w));
  if (k === 'pao') w = pad; if (k === 'fiado') { [w, v] = CH(0.5) ? [b.a, b.b] : [b.b, b.a]; g.l = l; } if (k === 'casa' || k === 'foto' || k === 'lote') { const c = L.filter(i => !X.T[r.h[i].t].l); if (c.length) w = B.pick(c); if (v === w) v = B.pick(L.filter(i => i !== w)); }
  g.w = w; g.v = v; g.p = [r.h[w].p[0], r.h[v] && r.h[v].p ? r.h[v].p[0] : '']; r.g = g;
};
// na casa própria ou alugada, a casa ao lado é a do vizinho que o home.js já conhece
const vizinho = (G, r) => { const h = r.h[5], n = G.hm && G.hm.nb; if (!h || !h.nb) return; if (n) { h.st = 0; h.p = [n.first, n.g, G.year - n.age]; h.kd = n.kind; h.t = (X.NB[n.kind] || X.NB.prest)[0]; } else { h.st = 2; h.p = null; } };

// ======================================================================
// O TEMPO PASSA NA RUA (sem você precisar olhar)
// ======================================================================
const enc = o => (o ? (typeof o === 'string' ? '-' + o : (o.g === 'f' ? 'f' : 'm') + (o.t ? 1 : 0) + o.n) : 0);
const dec = s => (!s ? null : s[0] === '-' ? s.slice(1) : { n: s.slice(2), g: s[0], t: +s[1], f: s.slice(2).replace(/^(Seu|Dona|Sr\.) /, '') });
const hist = (r, i, y, c, v) => { const h = r.h[i]; if (!h || !X.E[c] || (!X.E[c].h && c !== 'mi')) return; h.hs.push([y, c, enc(v.A), enc(v.F || v.B || v.N), v.L ? enc(v.L) : 0, v.sx == null ? 0 : v.sx, v.n || 0]); if (h.hs.length > 5) h.hs.splice(1, 1); };
const lePasso = (r, x) => { const o = dec(x[3]), L = dec(x[4]); if (L) L.art = 1; const v = { A: dec(x[2]) || o, F: o, B: o, N: typeof o === 'object' && o ? o.n : o, L, n: x[6], R: nomeRua(r) }; if (r.b) poeBriga(v, r.b.k); const so = X.SONHO[x[5]] || X.SONHO[0]; v.S = x[1] === 'vi' ? foi(so, v) : so.q; return T(x[1] === 'mi' ? so.mi : X.E[x[1]].h, v); };
const morre = a => a > 50 && CH(B.deathChance(a, 74));
const NOVAS = Object.keys(X.T).filter(t => X.T[t].w && !X.T[t].l && !X.T[t].vz);
const passa = (G, r, y) => {
  const ev = [], P = p => pes(G, r, p, y), V = o => Object.assign(base(G, r), o);
  const diz = (i, c, v) => { v = V(v); v.pA = papel(r.h[i]); hist(r, i, y, c, v); ev.push({ c, i, v, o: (r.h[i] && r.h[i].a) || 0 }); };
  const sozinha = (i, h) => { h.st = 2; h.y = y; h.p = null; h.q = null; };
  const preso = r.b && r.b.e > 0 && r.b.e < 4 ? [r.b.a, r.b.b] : [];
  for (const i of LOTES) {
    const h = r.h[i]; if (!h || h.nb) continue; const d = X.T[h.t], id = h.p ? y - h.p[2] : 0;
    if (h.st === 1) {
      if (y - h.y < 1 || !CH(0.5) || (mora(G, r) && meus(G, r).length && !r.h.some(x => x && x.mb))) continue; const velho = loj(h); // porta fechada espera o seu negócio
      if (!h.fx && y - r.y0 > 8 && CH(0.14) && !r.h.some(x => x && x.t === 'est')) { Object.assign(h, { t: 'est', st: 0, y, p: null, q: null, n: 'Estacionamento', g: 'm' }); diz(i, 'ab', { L: velho, N: { n: 'Estacionamento', g: 'm', art: 1 } }); continue; }
      const L = X.NOVA.map((x, k) => k).filter(k => y >= X.NOVA[k][0] && y <= X.NOVA[k][1] && !r.h.some(o => o && o.n === X.NOVA[k][2])); if (!L.length) continue;
      const z = X.NOVA[B.pick(L)]; Object.assign(h, { t: 'nov', st: 0, y, a: 0, p: gera(r, y, 26, 48), q: null, n: z[2], g: z[3], ic: z[4] }); delete h.nq; delete h.gr; diz(i, 'ab', { L: velho, N: { n: z[2], g: z[3], art: 1 } }); continue;
    }
    if (h.st === 3) { if (y - h.y >= 2) { h.st = 0; h.y = y; h.t = 'pre'; } continue; }
    if (h.st === 2) { if (h.t === 'fec' || y - h.y < 1 || !CH(0.55)) continue; const ant = h.up; h.t = B.pick(NOVAS.filter(t => !r.h.some(o => o && o.t === t))); const I = IDADE[h.t]; h.p = gera(r, y, Math.min(I[0], 34), Math.min(I[1], 50)); h.st = 0; h.y = y; h.a = 0; h.c = 0; if (h.t === 'cri') filho(r, h, y - B.rand(2, 8)); diz(i, 'mu', { A: dec(ant) || P(h.p), F: P(h.p) }); continue; }
    if (!h.p) continue;
    const A = P(h.p), qi = h.q ? y - h.q[2] : 0;
    const K = h.kf && st(G).o && st(G).o.K, ehK = K && h.p[0] === K[0] && h.p[2] === K[2];
    if (morre(id) && !(K && !st(G).o.v && (ehK || id < 62 || (h.q && qi < 20)))) {
      const F = h.q && qi >= 20 ? P(h.q) : null; h.up = enc(A); const br = preso.includes(i) && r.b;
      if (d.l && F) { diz(i, 'he', { A, F, L: loj(h), sx: h.s, S: X.SONHO[h.s].q, n: y }); h.p = h.q; h.q = null; h.nq = y; h.a = Math.min(h.a, 2); }
      else if (d.l) { diz(i, 'mo', { A, n: id }); h.st = 1; h.y = y; h.p = null; h.q = null; }
      else if (F && (h.kf || CH(0.5))) { diz(i, 'hc', { A, F, n: id }); h.p = h.q; h.q = null; h.a = Math.min(h.a, 2); }
      else if (br) { const o = r.h[r.b.a === i ? r.b.b : r.b.a]; diz(i, 'mb', poeBriga({ A, B: o && o.p ? P(o.p) : A, n: id }, r.b.k)); sozinha(i, h); }
      else { diz(i, 'mo', { A, n: id }); sozinha(i, h); }
      ev[ev.length - 1].m = 1; ev[ev.length - 1].tp = h.t; if (br) { r.b.e = 4; r.b.y = y; } if (r.g && r.g.w === i && !r.g.f) r.g = null; if (ehK) delete h.kf; continue;
    }
    if (d.l && h.t !== 'nov' && id >= 65 && h.q && qi >= 21 && CH(0.2)) { diz(i, 'ap', { A, F: P(h.q), L: loj(h), sx: h.s, S: X.SONHO[h.s].q }); h.p = h.q; h.q = null; h.nq = y; if (r.g && r.g.w === i) r.g = null; if (preso.includes(i)) r.b.e = 4; continue; }
    if (h.nq && y - h.nq >= 3 && CH(0.35)) { destino(G, r, i, B.pickW(['vi', 'fi', 'mi'], k => ({ vi: 4, fi: 3, mi: 3 }[k])), y, diz); continue; }
    if (d.l && !h.q && id >= 27 && id <= 42 && CH(0.07)) { filho(r, h, y); diz(i, 'na', { A, F: P(h.q) }); continue; }
    if (!d.l && !h.q && id >= 24 && id <= 40 && CH(0.05)) { filho(r, h, y); diz(i, 'na', { A, F: P(h.q) }); continue; }
    if (d.l && y - h.y > 6 && CH(h.t === 'nov' ? 0.05 : 0.006)) { diz(i, 'fe', { A, L: loj(h) }); h.st = 1; h.y = y; h.p = null; h.q = null; delete h.nq; continue; }
    if (!d.l && !h.fx && !h.kf && !preso.includes(i) && y - r.y0 >= 12 && !r.h.some(o => o && (o.t === 'pre' || o.st === 3)) && CH(0.012)) { const nm = B.pick(X.FOF_NM) + ' ' + h.p[0]; diz(i, 'pr', { A, N: nm }); Object.assign(h, { st: 3, y, n: nm, p: null, q: null }); if (r.g && r.g.w === i && !r.g.f) r.g = null; }
  }
  // casamento entre vizinhos
  if (CH(0.03)) { const L = gente(r).filter(i => { const h = r.h[i], a = y - h.p[2]; return !h.c && a >= 24 && a <= 72 && !(preso.includes(i) && r.b.e < 2); }); const a = L.length > 1 && B.pick(L), b = a !== false && L.find(j => j !== a && Math.abs(r.h[j].p[2] - r.h[a].p[2]) <= 14); if (b != null && b !== false) casa2(G, r, a, b, y, diz, preso.includes(a) && preso.includes(b) ? 'cb' : 'ca'); }
  if (r.g && r.g.k === 'foto' && r.g.f === 2 && !r.g.z && CH(0.2) && r.h[r.g.w].p && r.h[r.g.v].p && r.h[r.g.w].p[0] === r.g.p[0] && r.h[r.g.v].p[0] === r.g.p[1]) { r.g.z = 1; casa2(G, r, r.g.w, r.g.v, y, diz, 'cf'); }
  // o cachorro
  if (r.d[2] ? y - r.d[2] >= 2 : y - r.d[1] >= 12 && CH(0.3)) { if (r.d[2]) { r.d = [nomeCao(G, r), y - 1, 0]; ev.push({ c: 'cv', i: -1, v: V({}) }); } else { r.d[2] = y; ev.push({ c: 'cn', i: -1, v: V({}), cao: 1 }); } }
  // a briga anda um capítulo
  const b = r.b; if (b && b.e < 4) {
    const a = r.h[b.a], z = r.h[b.b]; if (!a || !z || !a.p || !z.p) b.e = 4; else if (y - b.y >= 2 && CH(b.e === 3 ? 0.22 : 0.15)) { b.y = y; b.e++; const v = V({ A: P(a.p), B: P(z.p), pA: papel(a) }), t = T(ep(b.e < 4 ? X.BRIGA[b.k].s[b.e - 1] : X.BRIGA[b.k].f, v), v); ev.push({ c: 'br' + b.k + b.e, i: b.a, v, t }); }
  } else if (b && b.e >= 4 && y - b.y >= 11 && CH(0.2)) { novaBriga(r, B.pick(Object.keys(X.BRIGA).filter(k => k !== b.k && k !== 'som')), y); }
  // uma pista do segredo
  const g = r.g; if (!g && CH(0.06)) novoSegredo(r, y); else if (g && !g.f && g.e < 3 && y - g.y >= 2 && CH(0.14)) { const t = pista(G, r, y); if (t) { g.y = y; ev.push({ c: 'sg' + g.k + g.e, i: g.w, t }); } }
  else if (g && g.f && y - g.y >= 14 && CH(0.15)) novoSegredo(r, y);
  return ev;
};
const vSeg = (G, r, y = G.year) => { const g = r.g, w = r.h[g.w], v = r.h[g.v], l = g.l != null ? r.h[g.l] : r.h[g.w]; if (!w || !w.p || (['fiado', 'foto'].includes(g.k) && (!v || !v.p)) || (['fiado', 'pao'].includes(g.k) && (!l || !l.n))) return null; return Object.assign(base(G, r), { W: pes(G, r, w.p, y), V: v && v.p ? pes(G, r, v.p, y) : null, L: l && l.n ? loj(l) : null, pista: X.CHEIRO[w.t] || 'café', n: Math.max(4, y - r.y0), A0: (r.sd + g.w) % 2 ? 'mais velha' : 'mais nova' }); };
const pista = (G, r, y) => { const g = r.g; if (!g || g.f || g.e > 2) return ''; const v = vSeg(G, r, y); if (!v) { r.g = null; return ''; } return T(X.SEG[g.k].p[g.e++], v); };
const casa2 = (G, r, a, b, y, diz, c) => { if (X.T[r.h[b].t].l && !X.T[r.h[a].t].l) [a, b] = [b, a]; const A = pes(G, r, r.h[a].p, y), Z = pes(G, r, r.h[b].p, y), v = { A, B: Z }; if (r.b) poeBriga(v, r.b.k); diz(a, c, v); hist(r, b, y, c, Object.assign({}, v, { A: Z, B: A })); r.h[a].c = 1; r.h[b].c = 1; if (c === 'cb') { r.b.e = 4; r.b.y = y; } if (!X.T[r.h[b].t].l && !r.h[b].kf) { r.h[b].up = enc(Z); r.h[b].st = 2; r.h[b].y = y; r.h[b].p = null; r.h[b].q = null; } };
// o herdeiro que não queria a loja: vai embora (vi), fica (fi) ou faz as duas coisas (mi)
const destino = (G, r, i, k, y, diz) => { const h = r.h[i]; if (!h || !h.p) return; const F = pes(G, r, h.p, y), v = { A: F, F, L: loj(h), sx: h.s }, so = X.SONHO[h.s] || X.SONHO[0]; delete h.nq; if (k === 'vi') { h.st = 1; h.y = y; h.p = null; h.q = null; v.S = foi(so, v); } diz(i, k, v); };
const ate = (G, r) => { for (let y = (r.ys || G.year) + 1; y <= G.year; y++) passa(G, r, y); r.ys = G.year; };

// ---------- entrar, sair, voltar ----------
const sai = (G, r) => { r.y1 = G.year; const h = r.h[5]; if (h && h.nb) { delete h.nb; delete h.kd; } };
// save de antes desta versão: quem já passou dos 8 ganha a rua da infância (e um degrau gasto)
const antiga = (G, s, k) => {
  const t = B.sys.travel, co = (t && t.born && t.born(G)) || G.country, nt = (G.cd && G.cd.natal) || G.city, kp = /^p@/.test(k || '') && co === G.country ? k : 'p@' + nt, r = nova(G, kp, { co }); s.r.push(r); if (fio()) s.o = { k: 'degrau', y: G.birthYear + 8, i: 4, I: inicial(G), D: r.d[0] };
  if (kp !== k) { const y1 = G.birthYear + Math.max(18, Math.min(G.me.age, 21)); for (let y = r.ys + 1; y <= y1; y++) passa(G, r, y); r.ys = y1; r.y1 = y1; }
};
const entra = G => {
  const s = st(G), k = chave(G), cur = s.r[s.i]; if (cur && cur.k === k) return cur;
  // quem estava num canto emprestado e arrumou endereço na mesma cidade ficou na mesma rua
  if (cur && k && cur.k[0] === 's' && k.slice(k.indexOf('@')) === cur.k.slice(1) && !s.r.some(x => x.k === k)) { cur.k = k; return cur; }
  if (cur) sai(G, cur); s.i = -1; if (!k) return null;
  if (!s.r.length && !s.o && G.me.age > 8 && (G.gen || 1) === 1) antiga(G, s, k);
  let r = s.r.find(x => x.k === k); if (r && r.y1 == null) { r.ys = r.ys || G.year; ate(G, r); } else if (r) { ate(G, r); r.vo = G.year - (r.y1 || G.year); delete r.y1; } else { r = nova(G, k); s.r.push(r); while (s.r.length > 4) { const j = s.r.findIndex(x => !x.inf && x !== r); s.r.splice(j < 0 ? 0 : j, 1); } }
  s.i = s.r.indexOf(r); return r;
};
BZ.atual = () => { const G = B.G; return G && G.me ? entra(G) : null; };
const infancia = s => s.r.find(r => r.inf);
const mora = (G, r) => { const s = st(G); return s.r[s.i] === r; };

// ======================================================================
// A LINHA DO DIÁRIO (no máximo uma, e só se couber)
// ======================================================================
const conhecido = (G, r) => { const L = gente(r).map(i => r.h[i]).sort((a, b) => (b.a + (b.t === 'fof' ? 2 : 0)) - (a.a + (a.t === 'fof' ? 2 : 0))); return L[0] || null; };
const antigo = (G, r) => { const L = gente(r).map(i => r.h[i].p).sort((a, b) => a[2] - b[2]); return L[0] || null; };
// entra em até quatro lugares da roda (uma linha a cada dois anos perde sempre para quarenta candidatas); a primeira que sair vale, as outras calam
const linha = (k, p, t, y) => { const s = st(), a = B.G.year; if (/^(eco|cartao|mo$|he$|hc$|mb$)/.test(k)) s.pe = [k, p, t, y || a]; else delete s.pe; for (let j = 0; j < (p >= 4 ? 5 : 3); j++) B.cor({ k: 'bz_' + k + (j ? '_' + j : ''), p, fn: G => { const q = st(G); if (q.ul === G.year) return null; q.ul = G.year; delete q.pe; if (q.o && /^eco/.test(k)) q.o.e = (q.o.e || 0) | +k.slice(-1); return t; } }); };
// a rua repara no que acontece com você
const daVida = (G, r) => {
  const s = st(G), e = s.eu || (s.eu = {}), novo = e.cj === undefined, par = B.partner && B.partner(), cj = par && par.rel === 'conjuge' ? par.id : 0, out = [], a = G.me.age;
  const usa = k => { if ((e[k] || 0) >= 2) return; out.push(k); };
  if (!novo && a >= 16) {
    if (cj && e.cj !== cj) usa('casou'); if (!cj && e.cj && G.npcs.some(p => p.id === e.cj && p.alive)) usa('sep');
    if (G.npcs.some(p => !p.alive && p.deathYear === G.year && ['mae', 'pai', 'conjuge', 'filho', 'irmao'].includes(p.rel) && !p.away)) usa('luto');
    if (B.kids().some(k => k.rel === 'filho' && k.age === 0)) usa('bebe'); if (e.pr) usa('solto');
    if ((G.fame || 0) >= 60 && (e.fa || 0) < 60) usa('fama'); if (e.jb && !G.job && a < 60 && !(G.flags && G.flags.retired)) usa('desem');
  }
  e.cj = cj; e.jb = G.job ? 1 : 0; e.fa = G.fame || 0; delete e.pr;
  const h = conhecido(G, r); if (!out.length || !h) return null; const k = out.includes('luto') ? 'luto' : out[0], L = X.EU[k], j = (e[k] || 0) % L.length; e[k] = (e[k] || 0) + 1;
  return { k: 'eu_' + k + j, t: (() => { const v = Object.assign(base(G, r), { A: pes(G, r, h.p), pA: papel(h) }); return T(ep(L[j], v), v); })() };
};
const ecos = G => {
  const s = st(G), o = s.o, r = infancia(s); if (!o || !r || G.country !== r.co) return null; const n = G.year - o.y, O = X.OITO[o.k], v = vOito(G, r), e = o.e || 0;
  if (!(e & 1) && n >= 3 && n <= 9 && mora(G, r) && CH(0.4)) return { b: 1, t: T(O.e[0], v) };
  if (!(e & 2) && n >= 15 && n <= 26 && !o.v && CH(0.25)) return { b: 2, t: T(mora(G, r) ? O.e[1].replace('sua rua de infância', 'sua rua') : O.e[1], v) };
  if (!(e & 4) && o.m && O.x && G.year - o.m >= O.x[0] && CH(0.4)) return { b: 4, t: T(O.x[1], v) };
  return null;
};
const vOito = (G, r) => { const s = st(G), o = s.o || {}, h = r.h[o.i], z = antigo(G, r), v = base(G, r); v.I = o.I || ''; if (o.K) v.K = pes(G, r, o.K); v.n = o.y != null ? G.year - o.y : 0; v.i8 = idadeO(G, o); if (o.D) v.D = o.D; v.A = h && h.p ? pes(G, r, h.p) : z ? pes(G, r, z) : { n: 'Um vizinho', g: 'm', f: 'vizinho' }; v.Z = z ? pes(G, r, z) : v.A; return v; };
B.on('year', G => {
  if (!G || !G.me || G.dead) return; const s = st(G);
  if (G.prison) { (s.eu || (s.eu = {})).pr = 1; }
  const r = entra(G); if (!r) return; const y = G.year;
  // a casa da família ficou para você: o vizinho do home.js passa a ser quem já morava ao lado
  const h5 = r.h[5]; if (h5 && !h5.nb && !r.pd && h5.p && !X.T[h5.t].l && G.hm && G.hm.nb && HM.where(G) === 'casa') { Object.assign(G.hm.nb, { first: h5.p[0], g: h5.p[1], age: Math.max(18, y - h5.p[2]), kind: { fof: 'fofoca', mus: 'barulho', mur: 'sindico' }[h5.t] || 'prest', bond: 45 + h5.a * 4 }); h5.nb = 1; }
  vizinho(G, r);
  const ev = r.ys < y ? passa(G, r, y) : []; r.ys = y; meuNegocio(G, r);
  if (G.me.age < 5) return;
  // cena que nasce do que aconteceu
  for (const e of ev) { if (e.c === 'he' && G.me.age >= 16) s.pt = { i: e.i, y }; if (e.m && e.tp === 'fof' && e.c !== 'he' && G.me.age >= 14 && !s.c.bz_caderno && CH(0.6)) { s.cd = { A: enc(e.v.A), y }; e.x = 1; } }
  if (r.vo != null && r.vo >= 3 && !(s.eu && s.eu.pr)) { const n = r.vo, z = antigo(G, r), ult = LOTES.map(i => r.h[i]).filter(Boolean).flatMap(h => h.hs.filter(x => x[0] > y - n)).sort((a, b) => b[0] - a[0])[0]; delete r.vo; if (z) linha('volta', 4, `Você voltou para a ${nomeRua(r)}, ${B.anos(n)} depois. ${T(B.freshPick ? B.freshPick('bz_viz', X.VIS_Z) : X.VIS_Z[0], { Z: pes(G, r, z), n: G.me.age })}${ult ? ' ' + lePasso(r, ult) : ''}`); return; }
  delete r.vo;
  const eu = daVida(G, r); if (eu) return void linha(eu.k, 4, eu.t);
  // quem gostava de você deixa alguma coisa
  const d = ev.find(e => e.m && e.o >= 3 && !e.x && X.DEIXA[e.tp]); if (d) { const [t, m] = X.DEIXA[d.tp]; B.memory(`${d.v.A.n} deixou para você ${m}`, X.T[d.tp].ic); return void linha('deixa', 4, T('Morreu {A}, {pA}. Deixou para você ' + t + '.', d.v)); }
  const ec = ecos(G); if (ec) { return void linha('eco' + s.o.k + ec.b, 4, ec.t); }
  const pe = s.pe; if (pe && y - pe[3] > 1) delete s.pe; if (y - (s.ul ?? -9) < 2) return;
  const L = ev.filter(e => !e.x && (e.t || (X.E[e.c] && X.E[e.c].d.length))); if (!L.length || (s.pe && s.pe[1] === 4 && !L.some(x => x.m))) return void (s.pe && linha(...s.pe));
  const e = L.find(x => x.m) || L.find(x => /^c[abf]$/.test(x.c)) || B.pick(L), t = e.t || (() => { const D = X.E[e.c].d, vz = D.filter(x => !(e.c === 'ca' && /para alugar/.test(x) && X.T[r.h[e.i].t].l)), j = fresco('bz_e' + e.c, vz.map((_, q) => q)); return T(ep(vz[j], e.v), e.v); })();
  linha(e.c, e.m || e.t || /^c[abf]$/.test(e.c) ? 4 : 3, t);
}, 74);
// um negócio seu ocupa a porta que fechou
// os seus negócios que cabem nesta rua (um negócio não fica em duas ruas)
const meus = (G, r) => (G.biz || []).filter(b => !b.rv && !/startup|pousada|fabrica|mercado|banco/.test(b.k || '') && !st(G).r.some(q => q !== r && q.h.some(x => x && x.mb === b.uid)));
// vendeu ou fechou: a porta volta a ficar fechada, mesmo na rua de onde você já saiu
const largou = G => { for (const q of st(G).r) for (const h of q.h) if (h && h.mb && !(G.biz || []).some(b => b.uid === h.mb)) { delete h.mb; h.st = 1; h.y = G.year; } };
const meuNegocio = (G, r) => {
  largou(G); const bs = meus(G, r), h = r.h.find(x => x && x.mb);
  if (h) { const b = bs.find(x => x.uid === h.mb); if (b) { h.n = b.name; return; } delete h.mb; h.st = 1; h.y = G.year; return; }
  const v = bs[0] && (r.h.find(x => x && x.st === 1) || r.h.find(x => x && x.st === 2 && x.t !== 'fec' && !x.nb)); if (!v) return; const t = B.sys.special && B.sys.special.typeOf ? B.sys.special.typeOf(bs[0]) : {}; Object.assign(v, { t: 'nov', st: 0, y: G.year, n: bs[0].name, g: 'm', ic: t.icon || '🏪', mb: bs[0].uid, p: null, q: null, hs: v.hs });
};

// ======================================================================
// CENAS: no máximo três por vida, com 14 anos entre uma e outra, sempre no lugar de um popup avulso
// ======================================================================
const C = BZ.C = [], POR = {};
const cena = d => {
  C.push(d); const e = { id: d.id, p: 0, min: d.min, max: d.max, once: false, bz: 1, icon: d.icon, title: (G, c) => T(d.title, c), text: (G, c) => T(ep(typeof d.text === 'function' ? d.text(G, c) : d.text, c), c), cond: G => serve(G, d),
    setup: G => { const s = st(G), r = entra(G); if (!r && !d.fora) return null; const c = d.mk(G, r, s); if (!c) return null; s.c[d.id] = G.year; s.uc = G.year; if (!d.pri) s.nc = (s.nc || 0) + 1; return c; },
    choices: d.ch.map(x => ({ t: (G, c) => T(typeof x[0] === 'function' ? x[0](G, c) : x[0], c), cls: x[2] && x[2].pr ? 'primary' : undefined, cond: x[2] && x[2].se, fx: (G, c) => { const s = st(G), r = s.r[s.i], z = x[1](G, c, r, s); if (!z) return null; const o = typeof z === 'string' ? { t: z } : z; return Object.assign({}, o, { t: T(o.t, c) }); } })) };
  POR[d.id] = B.ev(e); return e;
};
const serve = (G, d) => { const s = st(G), a = G.me.age, r = s.r[s.i]; if (a < d.min || a > d.max || (s.c[d.id] && !(d.rep && G.year - s.c[d.id] >= d.rep)) || (!r && !d.fora)) return false; try { return !!d.ok(G, r, s); } catch (e) { console.error('bairro', d.id, e); return false; } };
const lutoAgora = G => G.npcs.some(p => !p.alive && p.deathYear === G.year && ['mae', 'pai', 'conjuge', 'filho', 'irmao', 'neto'].includes(p.rel));
const doAno = G => {
  if (!G || G.dead || G.prison || B.away() || G.me.age < 7) return null; const s = st(G), L = C.filter(d => serve(G, d)); if (!L.length) return null;
  const p = L.filter(d => d.pri).sort((a, b) => b.pri - a.pri)[0]; if (p) return p.id;
  if ((s.nc || 0) >= 3 || G.year - (s.uc ?? -99) < 14 || lutoAgora(G) || !CH(0.3)) return null; const q = CF && CF.cota && CF.cota('rua', C.filter(d => !d.pri).map(d => d.id), 3), N = L.filter(d => !d.pri && (!q || q.includes(d.id))); return N.length ? fresco('bz_cn', N.map(d => d.id)) : null;
};
const MORNO = /^(rz|a|pt|md|wk|hm_nb|hol|k|sc|cr|ol|sn|p|ph|es|ya|gr)_/;
const CF = B.frescor;
if (CF && CF.sorteia) {
  const s0 = CF.sorteia;
  CF.sorteia = function () {
    const r = s0.apply(this, arguments);
    try {
      const G = B.G, id = doAno(G), e = id && POR[id]; if (!e) return r; const d = C.find(x => x.id === id);
      if (d.ja) e.p = 1; // só acontece num ano da infância: passa na conta do quintal.js, que segura a segunda cena comum do ano
      const solto = x => x.choices && !x.chain && !x.bz && !x.vhCena && (x.p ?? 0.05) < 0.3 && !/_[2-9]$/.test(x.id);
      let i = r.findIndex(x => solto(x) && MORNO.test(x.id)); if (i < 0 && d.pri) i = r.findIndex(solto); if (i < 0) return d.ja ? [e].concat(r) : r;
      const n = r.slice(); n.splice(i, 1); return [e].concat(n);
    } catch (er) { console.error('bairro cena', er); return r; }
  };
}
B.on('year', () => { POR.bz_oito.p = 0; }, 91);
// a mesma situação já apareceu por outro caminho há pouco tempo
const faz = (G, id, n) => G.evDone[id] != null && G.me.age - G.evDone[id] <= n;
const hap = d => B.stat('hap', d);
const gosta = (r, i, d) => { const h = r && r.h[i]; if (h && !h.nb) h.a = Math.max(0, Math.min(9, (h.a || 0) + d)); };
const alguem = (G, r, f) => { const L = gente(r).filter(i => !f || f(r.h[i], i)); return L.length ? B.pick(L) : null; };
const temLoja = r => LOTES.filter(i => r.h[i] && r.h[i].p && r.h[i].st === 0 && !r.h[i].nb && X.T[r.h[i].t].l && r.h[i].n && !r.h[i].mb);
const cv = (G, r, o) => { const v = base(G, r); for (const k in o) if (o[k] != null) v[k] = typeof o[k] === 'number' ? pes(G, r, r.h[o[k]].p) : o[k]; if (typeof o.A === 'number') v.pA = papel(r.h[o.A]); return v; };

// ---------- 1. os oito anos ----------
const FEITOS = ['placa', 'mao', 'gol', 'tampa', 'lata', 'tenis', 'pato'];
const MUDOU = (a, b) => { let i = 0; while (a[i] === b[i]) i++; let k = 0; while (k < a.length - i && k < b.length - i && a[a.length - 1 - k] === b[b.length - 1 - k]) k++; const n = Math.max(a.length - i - k, b.length - i - k); return n <= 1 ? 'uma letra' : n === 2 ? 'duas letras' : 'umas letras'; };
const inicial = G => (String(G.me.first || 'B').normalize('NFD').replace(/[^A-Za-z]/g, '')[0] || 'B').toUpperCase();
const daqui = (s, r) => { s.r.forEach(x => delete x.inf); r.inf = 1; }; // a rua da infância é a do feito, mesmo para quem se mudou antes
const fez = (k, G, c, r, s) => {
  const O = X.OITO[k]; s.o = { k, y: G.year, i: c.i, I: c.I, D: c.D }; daqui(s, r); const h = r.h[c.i]; if (h) h.fx = 1;
  if (k === 'placa') r.nv = 1; if (k === 'lata') { const f = r.h[1]; s.o.K = c.Kp; f.kf = 1; f.fx = 1; f.q = c.Kp; }
  if (O.mem) B.memory(T(O.mem, c), O.ic); hap(4); return { t: O.r, icon: O.ic, c: 'good' };
};
cena({ id: 'bz_oito', min: 7, max: 10, pri: 9, ja: 1, icon: '🌞', title: '{R0}, três da tarde', ok: (G, r, s) => !s.o && !!fio() && G.me.age >= fio(),
  mk: (G, r, s) => {
    const L = FEITOS.slice(), k = []; while (k.length < 3) { const x = fresco('bz_oi', L); k.push(x); L.splice(L.indexOf(x), 1); }
    const cs = gente(r).filter(i => !X.T[r.h[i].t].l && i !== 1), i = cs.length ? B.pick(cs) : B.pick(gente(r)), f = r.h[1]; const g = CH(0.5) ? 'f' : 'm', q = f && f.q && Math.abs(f.q[2] - G.birthYear) <= 3 ? f.q : [nomeNovo(r, g, r.co), g, G.birthYear + B.rand(-1, 1)];
    return Object.assign(cv(G, r, { A: i }), { k, i, I: inicial(G), Kp: q, K: { n: q[0], f: q[0], g: q[1] }, letras: MUDOU(X.RUA[r.n][0], X.RUA[r.n][1]), tx: B.rand(0, X.OITO_T.length - 1), i8: G.me.age });
  },
  text: (G, c) => X.OITO_T[c.tx],
  ch: [0, 1, 2].map(j => [(G, c) => X.OITO[c.k[j]].b, (G, c, r, s) => fez(c.k[j], G, c, r, s)]).concat([[() => X.OITO.degrau.b, (G, c, r, s) => { s.o = { k: 'degrau', y: G.year, i: 4, I: c.I, D: c.D }; daqui(s, r); hap(3); return { t: X.OITO.degrau.r, icon: '🪜' }; }]]) });

// ---------- 2. a volta ----------
const volta = { cond: (G, s) => { const o = s.o, r = infancia(s); return !!(o && r && !o.v && s.eq !== 3 && G.country === r.co && !G.prison && !B.away()); } };
const voltaMk = (G, r0, s) => { const r = infancia(s); if (!r) return null; const f = mora(G, r) && !(r.vs && G.year - r.vs <= 1) ? 1 : 0; if (!mora(G, r)) ate(G, r); const v = vOito(G, r); v.fica = f; v.n0 = G.year - s.o.y; return v; };
const voltaFim = (G, c, s, j) => {
  const o = s.o, O = X.OITO[o.k]; o.v = j; let t; if (j === 3) { o.m = G.year; t = O.m[1]; } else t = c.fica ? O.F[j - 1][1] : j === 1 ? O.c : O.q;
  B.memory(c.fica ? `Defendeu o que fez na rua aos ${idadeO(G, o)} anos` : `Voltou à rua da infância`, O.ic); hap(8); return { t, icon: O.ic, c: 'good big' };
};
const oO = G => X.OITO[(st(G).o || { k: 'degrau' }).k];
cena({ id: 'bz_volta', min: 30, max: 90, pri: 6, fora: 1, icon: '🏘️', title: '{R}', ok: (G, r, s) => volta.cond(G, s) && (G.me.age >= 60 ? CH(0.3) : G.me.age >= 38 ? CH(0.11) : CH(0.04)), mk: voltaMk,
  text: (G, c) => oO(G)[c.fica ? 'f' : 'v'],
  ch: [[(G, c) => (c.fica ? oO(G).F[0][0] : oO(G).l[0]), (G, c, r, s) => voltaFim(G, c, s, 1), { pr: 1 }], [(G, c) => (c.fica ? oO(G).F[1][0] : oO(G).l[1]), (G, c, r, s) => voltaFim(G, c, s, 2)], [(G) => oO(G).m[0], (G, c, r, s) => voltaFim(G, c, s, 3)]] });
// ---------- 3. a rua de quem veio antes de você ----------
const quemFoi = (G, pa) => { const p = G.npcs.find(x => x.first === pa.f && !x.alive && ['mae', 'pai', 'avo'].includes(x.rel)); if (!p) return { n: pa.f, g: pa.g, f: pa.f }; const n = { mae: 'sua mãe', pai: 'seu pai', avo: p.g === 'f' ? 'sua avó' : 'seu avô' }[p.rel]; return { n, g: p.g, f: p.first, t: 1 }; };
cena({ id: 'bz_heranca', min: 16, max: 75, pri: 3, fora: 1, icon: '🏘️', title: 'A rua onde {P} cresceu', ok: (G, r, s) => !!s.pa && s.pa.r.co === G.country && CH(0.12),
  mk: (G, r, s) => { const pa = s.pa, v = base(G, pa.r), z = antigo(G, pa.r); return Object.assign(v, { P: quemFoi(G, pa), I: pa.o.I, Z: z ? pes(G, pa.r, z) : null }); },
  text: G => { const pa = st(G).pa; return pa ? X.OITO[pa.o.k].h : ''; },
  ch: [['Ficar mais um pouco', (G, c, r, s) => { hap(7); B.memory(T('Achou uma coisa {dP}, na rua onde {P} cresceu', c).replace(/^A/, 'A'), X.OITO[s.pa.o.k].ic); s.pa.v = 1; return { t: B.pick(['Você ficou até escurecer. Um vizinho perguntou se você procurava alguém. Você disse que já tinha achado.', 'Você ficou ali parad' + B.o() + '. Uma pessoa passou, olhou bem para o seu rosto e disse o nome {dP}.']), icon: X.OITO[s.pa.o.k].ic, c: 'good' }; }, { pr: 1 }], ['Tirar uma foto', (G, c, r, s) => { hap(5); s.pa.v = 1; return { t: 'A foto saiu tremida, com um cachorro no canto. É a melhor foto que você tem {dP}.', icon: '📷' }; }]] });

// ---------- 4. o herdeiro que não queria a loja ----------
cena({ id: 'bz_ponto', min: 16, max: 90, pri: 5, rep: 25, icon: '🗝️', title: '{L}', ok: (G, r, s) => !!s.pt && G.year - s.pt.y <= 3 && !!r.h[s.pt.i] && !!r.h[s.pt.i].nq && !!r.h[s.pt.i].p,
  mk: (G, r, s) => { const i = s.pt.i, h = r.h[i]; s.pt = null; return Object.assign(cv(G, r, { F: i }), { L: loj(h), i, sx: h.s, eu: X.SONHO[h.s].eu }); },
  text: '{F} herdou {L} e está na porta com a chave na mão, sem entrar. "Eu {eu}", diz, olhando para o letreiro. "O que você faria?"',
  ch: [['"Eu ficaria com a loja"', (G, c, r) => { destino(G, r, c.i, 'fi', G.year, () => hist(r, c.i, G.year, 'fi', { F: c.F })); gosta(r, c.i, 2); return '{F} virou a chave. Entrou, acendeu a luz e pôs o avental ao contrário. No primeiro dia, deu troco a mais para todo mundo.'; }], ['"Eu iria atrás do que eu queria"', (G, c, r, s) => { const v = { F: c.F, A: c.F, L: c.L, sx: c.sx }; destino(G, r, c.i, 'vi', G.year, () => 0); s.ct = { t: T(X.E.vi.d[0], Object.assign(v, { S: foi(X.SONHO[c.sx], v) })), y: G.year + B.rand(3, 6), i: c.i, h: [enc(c.F), enc(c.L), c.sx] }; return '{F} te deu a chave para segurar, foi até a esquina e voltou para pegar a mochila. Fecharam {L} na sexta. A chave ficou com você.'; }], ['"Dá para fazer as duas coisas?"', (G, c, r) => { destino(G, r, c.i, 'mi', G.year, () => hist(r, c.i, G.year, 'mi', { F: c.F, L: c.L, sx: c.sx })); gosta(r, c.i, 3); hap(2); return '{F} olhou para a loja, olhou para as mãos e fez uma conta no ar. ' + X.SONHO[c.sx].mi; }]] });
// o cartão de quem foi embora chega anos depois
B.on('year', G => { const s = G.bz; if (!s || !s.ct || G.year < s.ct.y || G.dead || G.prison) return; const c = s.ct; delete s.ct; linha('cartao', 4, c.t); }, 75);

// ---------- 5. o caderno ----------
const PAG = ['"Saiu sem casaco."', '"Voltou às duas. Tirou o sapato no portão."', '"Trocou o cabelo. Não elogiei para não acostumar."', '"Passou triste. Mandei bolo."', '"Chegou visita. Sapato bom."', '"Correu para o ônibus. O ônibus esperou. Fui eu que pedi."', '"Cantou no banho. Repertório velho."', '"Não abriu a janela hoje. Fui ver."'];
const viuTudo = { placa: 'Mudou a placa da rua.', mao: 'Pôs a mão no cimento.', gol: 'Pintou um gol no muro.', tampa: 'Escreveu no asfalto com tampinha.', lata: 'Ligou duas janelas com barbante.', tenis: 'Jogou o tênis no fio.', pato: 'Inventou um pato.', degrau: 'Sentou no degrau e olhou a rua. Eu também.' };
cena({ id: 'bz_caderno', min: 14, max: 100, pri: 7, icon: '📓', title: 'O caderno {dA}', ok: (G, r, s) => !!s.cd && G.year - s.cd.y <= 2,
  mk: (G, r, s) => { const A = dec(s.cd.A), o = s.o && r.inf ? s.o : null, y0 = Math.max(r.y0, G.birthYear + 4), ps = B.shuffle(PAG).slice(0, o ? 2 : 3), ys = [y0, Math.round((y0 + G.year) / 2), G.year - 1]; s.cd = null; const L = ps.map((p, j) => `${ys[o ? j * 2 : j]}: ${p}`); if (o) L.splice(1, 0, `${o.y}: "${viuTudo[o.k]} Vi tudo. Não contei a ninguém."`); return Object.assign(base(G, r), { A, L: null, pg: L.join(' '), o: o ? 1 : 0, y0 }); },
  text: 'Morreu {A}, que passou a vida no portão. No velório, te entregaram um caderno: "Era a rua inteira anotada. Esta parte é sua". Começa em {y0}.',
  ch: [['Ler a sua parte', (G, c) => { hap(c.o ? 8 : 5); B.memory(T('Herdou o caderno {dA}', c), '📓'); return { t: '{pg}' + (c.o ? ' Depois disso, vinte páginas sobre o preço do tomate.' : ' No fim, uma linha sublinhada: "gente boa".'), icon: '📓', c: 'good' }; }, { pr: 1 }], ['Guardar sem ler', (G, c) => { hap(3); B.memory(T('Guardou o caderno {dA}, sem ler', c), '📓'); return 'Você pôs o caderno na gaveta. Às vezes abre a gaveta, vê se ele está lá e fecha.'; }], ['Passar para quem for sentar no portão', () => { hap(4); return 'Em uma semana, a cadeira tinha dono novo. Na primeira página nova está escrito: "Entregou o caderno. Desconfio que leu".'; }]] });

// ---------- 6. o segredo ----------
cena({ id: 'bz_segredo', min: 12, max: 95, rep: 18, icon: '🤐', title: 'Um segredo da rua', ok: (G, r) => !!r.g && !r.g.f && r.g.e >= 2 && !!vSeg(G, r), mk: (G, r) => { const v = vSeg(G, r); return Object.assign(v, { sk: r.g.k, wi: r.g.w }); },
  text: (G, c) => X.SEG[c.sk].v,
  ch: [['Guardar o segredo', (G, c, r) => { if (r && r.g) { r.g.f = 1; r.g.y = G.year; } gosta(r, c.wi, 3); hap(3); if (B.karma) B.karma(1); return { t: X.SEG[c.sk].g, icon: '🤐' }; }], ['Contar', (G, c, r) => { if (r && r.g) { r.g.f = 2; r.g.y = G.year; } gosta(r, c.wi, -1); return { t: X.SEG[c.sk].c, icon: '🗣️' }; }]] });

// ---------- 7. a briga chega em você ----------
cena({ id: 'bz_briga', min: 10, max: 95, rep: 22, icon: '⚖️', title: 'Chamaram você', ok: (G, r) => !!r.b && r.b.e >= 1 && r.b.e <= 3 && !!r.h[r.b.a].p && !!r.h[r.b.b].p, mk: (G, r) => Object.assign(poeBriga(cv(G, r, { A: r.b.a, B: r.b.b }), r.b.k), { bk: r.b.k, ai: r.b.a, bi: r.b.b }),
  text: (G, c) => X.BRIGA[c.bk].q ,
  ch: [['Dar razão {aA}', (G, c, r) => { gosta(r, c.ai, 2); gosta(r, c.bi, -2); return '{A} te deu um bolo. {B} mudou de calçada por dois meses, inclusive quando você não estava.'; }], ['Dar razão {aB}', (G, c, r) => { gosta(r, c.bi, 2); gosta(r, c.ai, -2); return '{B} te deu um abraço por cima do portão. {A} te mandou a conta de uma vidraça antiga.'; }],
    [(G, c) => X.BRIGA[c.bk].m[0], (G, c, r) => { if (r && r.b) { r.b.e = 4; r.b.y = G.year; } gosta(r, c.ai, 1); gosta(r, c.bi, 1); hap(3); return { t: X.BRIGA[c.bk].m[1], icon: '🤝' }; }], ['Dizer que não viu nada', () => 'Passou um minuto inteiro. Por fim, {A} e {B} concordaram numa coisa: você não ajuda.']] });

// ---------- 8. o abaixo-assinado ----------
const ABX = {
  cao: { ok: r => !r.d[2], t: '{A} passou com um abaixo-assinado para tirar {D} da rua. São catorze linhas. Na linha nove tem a marca de uma pata.',
    ch: [['Assinar', 'Você assinou. {D} te acompanhou até em casa, abanando o rabo, sem saber de nada. O pedido se perdeu na prefeitura.', -3], ['Devolver a caneta', '{A} anotou o número da sua casa. {D} também passou por lá, mais tarde, e ficou para o jantar.', 3], ['Assinar "Dom Cachorro Primeiro"', 'O pedido chegou à prefeitura com três assinaturas iguais e um Dom Cachorro Primeiro. Arquivaram. {D} continua na rua.', 4]] },
  bar: { ok: r => temLoja(r).some(i => r.h[i].t === 'bar'), t: '{A} passou com um abaixo-assinado para acabar com a música {dL} às dez.',
    ch: [['Assinar', 'A música acabou às dez. Às dez e cinco, a rua descobriu o barulho da sua máquina de lavar.', 0], ['Dizer que gosta da música', 'Às duas da manhã, com o travesseiro na orelha, você manteve a palavra.', 1], ['Pedir só para tirarem aquela', 'Escreveram no pé da página: "menos aquela". A rua inteira assinou. No bar, sabiam qual era.', 4]] },
  mola: { ok: r => !r.qm, t: '{A} passou com um abaixo-assinado pedindo um quebra-mola.', qm: 1,
    ch: [['Assinar', 'A prefeitura fez o quebra-mola do tamanho de um sofá. Quem passa na rua diz "ai" no mesmo lugar.', 1], ['Achar desnecessário', 'Fizeram assim mesmo. Toda vez que você passa por cima, {A} olha se você reclama.', -1], ['Medir o lugar certo a passos', 'Vocês mediram a passos. Ficou em frente à casa {dA}, que acorda com cada caminhão e não pode reclamar.', 4]] },
  nome: { ok: (r, s) => r.nv && s.o && s.o.k === 'placa', t: '{A} passou com um abaixo-assinado para a {R1} voltar a se chamar {R0}. Tem duas assinaturas. As duas são {dA}.',
    ch: [['Assinar', 'Agora são três. A {R1} continua sendo a {R1}.', 1], ['Perguntar quem será que mudou', '{A} olhou para você por um tempo comprido. Você olhou para uma nuvem.', 4], ['Dizer que o nome novo é melhor', '"Isso é", disse {A}, guardando a caneta. "Mas não pela letra."', 5]] }
};
cena({ id: 'bz_abaixo', min: 10, max: 95, rep: 20, icon: '📝', title: 'Abaixo-assinado', ok: (G, r) => gente(r).length > 0,
  mk: (G, r, s) => { const ks = Object.keys(ABX).filter(k => ABX[k].ok(r, s) && (s.ab || '').indexOf(k) < 0); if (!ks.length) return null; const k = ks.includes('nome') ? 'nome' : fresco('bz_ab', ks), bar = r.h.findIndex(h => h && h.t === 'bar' && h.n), i = alguem(G, r, (h, j) => j !== bar); if (i == null) return null; s.ab = (s.ab || '') + k + ' '; return Object.assign(cv(G, r, { A: i }), { q: k, L: bar >= 0 ? loj(r.h[bar]) : null }); },
  text: (G, c) => ABX[c.q].t, ch: [0, 1, 2].map(j => [(G, c) => ABX[c.q].ch[j][0], (G, c, r) => { const x = ABX[c.q].ch[j]; if (ABX[c.q].qm && r) r.qm = 1; if (x[2]) hap(x[2]); return x[1]; }]) });

// ---------- 9. a árvore ----------
const ARV = [
  { t: 'Vieram cortar a árvore da rua. A raiz levantou a calçada {dA}, que ligou para a prefeitura onze vezes. O moço da serra está esperando na sombra dela.',
    c: [['Sentar embaixo da árvore', 'Você sentou. {D} sentou do lado. Às cinco acabou o expediente, e a árvore continuou.', 5, 3], ['Pedir um galho antes', 'Cortaram. Você enfiou o galho na terra, sem esperança. Na primavera, ele tinha três folhas e uma opinião.', 2, 2], ['Deixar cortar', 'Levou quarenta minutos. A calçada {dA} ficou lisa. A rua inteira passou a andar do outro lado, na sombra do poste.', -2, 0]] },
  { t: 'A companhia de luz amarrou uma fita vermelha na árvore da rua. {A} acha que a fita é para cortar. {B} acha que é para não cortar.',
    c: [['Tirar a fita de madrugada', 'Você tirou a fita. Na sexta, o caminhão passou, procurou a fita, não achou e foi embora.', 5, 3], ['Amarrar a fita no poste torto', 'Levaram o poste torto. A rua pedia a troca havia nove anos. A árvore ficou, sem fita.', 5, 3], ['Esperar para ver', 'Era para cortar. Levou quarenta minutos. {B} pediu desculpa ao toco, em nome da rua.', -2, 0]] }
];
cena({ id: 'bz_arvore', min: 9, max: 95, icon: '🌳', title: 'A árvore da rua', ok: (G, r) => r.av === 1 && gente(r).length > 1 && !faz(G, 'ig_arvore_1', 20), mk: (G, r) => { const a = alguem(G, r), b = alguem(G, r, (h, i) => i !== a); return Object.assign(cv(G, r, { A: a, B: b }), { j: fresco('bz_arv', [0, 1]), pA: '' }); },
  text: (G, c) => ARV[c.j].t, ch: [0, 1, 2].map(k => [(G, c) => ARV[c.j].c[k][0], (G, c, r) => { const x = ARV[c.j].c[k]; if (r) { r.av = x[3]; r.ay = G.year; } hap(x[2]); if (x[3] === 3 && B.karma) B.karma(1); return x[3] === 3 ? { t: x[1], icon: '🌳', c: 'good' } : x[3] ? { t: x[1], icon: '🌱' } : x[1]; }, k ? undefined : { pr: 1 }]) });

// ---------- 10. a festa ----------
const FESTA = [
  { t: 'Fecharam a rua com dois cavaletes e um fogão velho. {A} cuida da fogueira, {B} cuida {dA}. Faltam três voluntários.',
    c: [['Ser o padre da quadrilha', 'Você casou seis casais e {D}. Dois casais já eram casados, só que com outras pessoas da quadrilha.', 6], ['Cuidar da pescaria', 'Um menino pescou a chave da sua casa e exigiu o prêmio. Estava no regulamento.', 5], ['Pular a fogueira', 'Você pulou a fogueira. A barra da calça pulou depois.', 5]] },
  { t: 'A festa junina da rua voltou, depois de três anos sem ninguém querer organizar. {A} achou as bandeirinhas. {B} achou o microfone.',
    c: [['Puxar a quadrilha', '"Olha a chuva!", você gritou. Era. Dançaram assim mesmo, com o milho na cabeça.', 6], ['Esconder o microfone', 'Você escondeu tão bem que não achou mais. {B} cantou sem.', 5], ['Cuidar do caixa', 'Sobrou dinheiro. A rua votou entre um extintor e outra fogueira. Venceu a fogueira.', 5]] },
  { y: 2055, t: 'A fogueira da festa junina deste ano é de luz, por causa da lei. {A} trouxe um isqueiro, escondido na meia.',
    c: [['Pular a fogueira de luz', 'Você pulou. A bainha da calça ficou piscando até agosto.', 5], ['Fingir que não viu o isqueiro', 'A fogueira de luz foi um sucesso. A outra, atrás do muro, também.', 6], ['Provar o quentão', 'O quentão também era de luz. {B} tinha do outro, numa garrafa de detergente bem lavada.', 5]] }
];
cena({ id: 'bz_festa', min: 7, max: 95, rep: 16, icon: '🎏', title: 'Festa junina na rua', ok: (G, r, s) => G.country === 'BR' && !faz(G, 'hol_junina_arraia', 6) && gente(r).length > 1 && FESTA.some((f, j) => !((s.fs || 0) >> j & 1) && G.year >= (f.y || 0)),
  mk: (G, r, s) => { const L = [0, 1, 2].filter(j => !((s.fs || 0) >> j & 1) && G.year >= (FESTA[j].y || 0) && (j !== 1 || G.year - r.y0 > 12)); if (!L.length) return null; const j = L[0], a = alguem(G, r), b = alguem(G, r, (h, i) => i !== a); s.fs = (s.fs || 0) | 1 << j; r.fj = G.year; return Object.assign(cv(G, r, { A: a, B: b }), { j, pA: '' }); },
  text: (G, c) => FESTA[c.j].t, ch: [0, 1, 2].map(k => [(G, c) => FESTA[c.j].c[k][0], (G, c) => { const x = FESTA[c.j].c[k]; hap(x[2]); return { t: x[1], icon: '🎏', c: 'good' }; }]) });

// ---------- 11. o assalto ----------
cena({ id: 'bz_assalto', min: 15, max: 90, icon: '🧢', title: 'Assalto {nL}', ok: (G, r) => temLoja(r).some(i => !r.h[i].gr) && gente(r).length > 1, mk: (G, r) => { const L = temLoja(r).filter(i => !r.h[i].gr), i = B.pick(L), b = alguem(G, r, (h, j) => j !== i); const v = Object.assign(cv(G, r, { A: i, B: b }), { L: loj(r.h[i]), i, j: fresco('bz_as', [0, 1]), pA: '' }); r.h[i].gr = 1; hist(r, i, G.year, 'as', { A: v.A }); return v; },
  text: (G, c) => (c.j ? 'Arrombaram {L} de madrugada. Levaram só o cofre, que estava vazio desde a inauguração. {A} quer saber se você ouviu alguma coisa.' : 'Você estava {nL} quando entrou um rapaz de boné e pediu o dinheiro do caixa. {A} pediu um minuto, para achar os óculos.'),
  ch: [[(G, c) => (c.j ? 'Contar que ouviu um assobio' : 'Entregar o que ele pedir'), (G, c, r) => { if (c.j) { hap(4); gosta(r, c.i, 2); return '"Assobiava o quê?", perguntou {A}. Você assobiou. Do outro lado da rua, {B} assobiou a segunda parte, sem pensar. O cofre voltou no mesmo dia.'; } hap(-2); return 'Você entregou o celular. Ele olhou o modelo, olhou para você e devolveu.'; }],
    [(G, c) => (c.j ? 'Dizer que dormiu a noite toda' : 'Ficar bem quiet' + B.o()), (G, c) => { if (c.j) return '{A} anotou. Na semana seguinte, tinha uma câmera nova na rua, virada para a sua janela.'; hap(-3); return 'Ele levou o caixa e deixou o caderno do fiado. A rua comemorou, depois ficou com vergonha de ter comemorado.'; }],
    [(G, c) => (c.j ? 'Perguntar para que servia o cofre' : '"Você não é da família {dB}?"'), (G, c, r) => { if (c.j) { hap(3); return '"Para levarem o cofre", disse {A}. O dinheiro ficava no pote de farinha. Agora você também sabe.'; } if (CH(0.7)) { hap(4); gosta(r, c.i, 2); return { t: 'Era. Ele tirou o boné, devolveu tudo e perguntou se você ia contar em casa. {B} já estava na porta, de chinelo na mão.', icon: '🩴' }; } hap(-4); return 'Não era, e ele se ofendeu. Levou o caixa e a sua jaqueta.'; }]] });

// ---------- 12. o cachorro ----------
const CAO = [
  { t: '{D}, o cachorro de todos, amanheceu mancando. A rua fez uma vaquinha num pote de sorvete, e faltou um pouco.',
    c: [['', '{D} voltou do veterinário com um cone na cabeça e foi agradecer de casa em casa, batendo em todas as portas.', 4], ['Levar no colo até o veterinário', 'Foram onze quadras com {D} no colo. Na volta, {D} veio andando. Quem mancava era você.', 5], ['Cuidar em casa por uma semana', 'Na terça, {D} já estava bem. Só avisou no domingo, depois do almoço.', 4]] },
  { t: '{D}, o cachorro de todos, sumiu numa noite de fogos. A rua saiu procurando, com um pacote de biscoito e uma foto em que ele está de costas.',
    c: [['Procurar na rua de trás', '{D} estava lá, com outro nome, outra coleira e outra tigela. Voltou com você sem se explicar.', 5], ['Espalhar a foto', 'Onze casas ligaram para dizer que o cachorro da foto era o delas. {D} voltou na quarta, mais gordo.', 4], ['Deixar o portão aberto', 'Às quatro da manhã, {D} estava dormindo na sua sala. As outras seis casas que deixaram o portão aberto ficaram sentidas.', 5]] }
];
cena({ id: 'bz_cao', min: 8, max: 95, icon: '🐕', title: '{D}', ok: (G, r) => !r.d[2] && G.year - r.d[1] >= 5, mk: (G, r) => Object.assign(cv(G, r, {}), { j: fresco('bz_cao', [0, 1]), pr: Math.round(B.price(300) / 10) * 10 }),
  text: (G, c) => CAO[c.j].t,
  ch: [0, 1, 2].map(k => [(G, c) => (c.j || k ? CAO[c.j].c[k][0] : G.me.age < 18 ? 'Pôr a mesada no pote' : `Completar a vaquinha · ${B.fmt(c.pr)}`), (G, c, r) => { const x = CAO[c.j].c[k]; if (!c.j && !k && G.me.age >= 18) { if (G.money < c.pr) return 'Você revirou os bolsos e pôs no pote o que tinha. A rua completou, sem comentar.'; B.money(-c.pr); } if (r) r.d[1] += c.j || k < 2 ? 2 : 1; hap(x[2]); if (k === 1 && !c.j && B.karma) B.karma(1); return { t: x[1], icon: '🐕' }; }]) });

// as cenas da volta trazem a rua desenhada (popup refeito de um save fica com o texto corrido)
const pop0 = B.popup;
B.popup = function (d) {
  try { const G = B.G, v = d && d.ev; if (G && !d.html && (v === 'bz_volta' || v === 'bz_heranca' || v === 'bz_oito')) { const s = st(G), r = v === 'bz_heranca' ? s.pa && s.pa.r : infancia(s) || s.r[s.i]; if (r) { d.icon = ''; d.html = `<div class="bz-c bz-p">${desenha(G, r, { hl: v !== 'bz_oito', o: v === 'bz_heranca' ? s.pa.o : null })}</div><p>${esc(d.text)}</p>`; } } } catch (e) { console.error('bairro popup', e); }
  return pop0.apply(this, arguments);
};

// ======================================================================
// O DESENHO E A TELA
// ======================================================================
const npc = (r, i, p, y) => ({ id: 'bz' + r.sd + i + p[0], first: p[0], last: '', g: p[1], age: Math.max(0, y - p[2]), alive: true, rel: 'vizinho' });
const desenha = BZ.desenha = (G, r, x = {}) => {
  const s = st(G), aqui = mora(G, r), y = aqui ? G.year : r.ys, o = x.o || (r.inf && s.o) || null, b = r.b, e = b ? b.e : 0, on = b && e > 0 && e < 4;
  const l = r.h.map((h, i) => {
    if (i === 4) return { k: 'eu', eu: aqui ? 1 : 0, pred: r.pd, st: 'a', sd: r.sd % 97 + 3, p: aqui ? G.me : null }; if (!h) return { k: 'fec', st: 'v', sd: i };
    const L = { k: h.t, st: 'afvo'[h.st], n: h.n, ic: h.ic, sd: h.sd, gr: h.gr, p: h.p ? npc(r, i, h.p, y) : null };
    if (h.t === 'fec') L.st = 'a'; if (on && (b.a === i || b.b === i)) { if (b.k === 'luz') L.luz = 1; if (b.a === i) { if (b.k === 'muro') L.mu = e; if (b.k === 'vaga') L.cone = [0, 1, 2, 7][e]; if (b.k === 'galo') L.galo = 1; if (b.k === 'folha') L.folha = 1; } } return L;
  });
  const d = { y, sd: r.sd, pl: nomeRua(r), p0: X.RUA[r.n][0], pf: r.nv ? (o && o.k === 'placa' && y - o.y < 14 ? 1 : 2) : 0, l, cao: r.d[2] ? null : { n: r.d[0] }, arv: r.av === 2 && y - (r.ay || y) > 9 ? 1 : r.av, qm: r.qm, jun: r.fj === y };
  if (o) d.o = { k: o.k, i: o.i === 4 ? 0 : o.i, n: y - o.y, I: o.I, m: o.m, hl: x.hl };
  return RA.svg(d);
};
const estado = (G, r, i, y) => {
  const h = r.h[i]; if (h.st === 1) return 'Porta de aço abaixada. O papel diz "volto já".'; if (h.st === 3) return `Tapume. Vai ser o ${h.n}.`; if (h.st === 2 && h.t !== 'fec') return 'Vazia, com placa de aluga-se. A placa também é velha.';
  if (h.mb) return 'É o seu negócio. A rua entra só para dar oi, e às vezes compra.'; if (h.nb && h.kd) return (X.NB[h.kd] || X.NB.prest)[1];
  const d = X.T[h.t], D = y >= 2050 && d.d2 && (y + h.sd) % 3 ? d.d2 : d.d; return T(D[(h.sd + Math.floor(y / 6)) % D.length], { A: h.p ? pes(G, r, h.p, y) : null, anos: B.anos(Math.max(2, y - h.y)) });
};
const titulo = (G, r, i, y) => { const h = r.h[i], d = X.T[h.t]; if (h.st === 3) return 'Em obras'; if (h.n && (d.l || h.t === 'pre')) return h.n; if (h.t === 'fec') return 'A casa fechada'; if (!h.p) return 'Casa vazia'; return T(d.r || 'A casa {dA}', { A: pes(G, r, h.p, y) }); };
const ficha = (G, r, id) => {
  const s = st(G), aqui = mora(G, r), y = aqui ? G.year : r.ys;
  if (id === 'cao') return { t: r.d[0], s: T(X.CAO_T[(r.sd + y) % X.CAO_T.length], base(G, r)) };
  if (id === 'arv') { const L = X.ARV_T[r.av]; return { t: r.av === 0 ? 'O toco' : 'A árvore', s: L[r.sd % L.length] }; }
  if (id === 'pl') return { t: nomeRua(r), s: r.eq === 1 ? 'A rua é sua. Os vizinhos continuam reclamando do síndico, que agora é você.' : r.inf ? 'A rua onde você cresceu.' : `Você mora${aqui ? '' : 'va'} aqui desde ${r.y0}.` };
  if (id === 'o') { const v = vOito(G, r); return { t: `Seu, dos ${v.i8} anos`, s: T(X.OITO[s.o.k].t, v) }; }
  const i = +id; if (i === 4) return aqui ? { t: r.pd ? 'Seu prédio' : 'Sua casa', s: r.pd ? X.PRED[r.sd % 2] : X.CASA[r.sd % 3] } : { t: 'Onde você morava', s: `De ${r.y0} a ${r.y1 || y}. Trocaram a cortina.` };
  const h = r.h[i]; if (!h) return { t: 'Terreno', s: 'Mato e uma bola.' }; const bg = r.b && r.b.e > 0 && r.b.e < 4 && (r.b.a === i || r.b.b === i) && r.h[r.b.a].p && r.h[r.b.b].p ? T(X.BRIGA[r.b.k].s[r.b.e - 1], cvY(G, r, y)) : '';
  return { t: titulo(G, r, i, y), s: estado(G, r, i, y), b: bg, h: h.hs.slice(-4).map(x => [x[0], lePasso(r, x)]), bate: aqui && G.me.age >= 5 && !h.nb && !h.mb && h.st !== 1 && h.st !== 3 && (h.st !== 2 || h.t === 'fec') && h.vy !== G.year, foi: aqui && h.vy === G.year };
};
const cvY = (G, r, y) => { const v = base(G, r); v.A = pes(G, r, r.h[r.b.a].p, y); v.B = pes(G, r, r.h[r.b.b].p, y); return v; };
// bater na porta: uma vez por casa por ano
const bate = (G, r, i) => {
  const s = st(G), h = r.h[i], a = G.me.age, g = r.g, k = a < 13 ? 'k' : a >= 18 ? 'a' : ''; h.vy = G.year; h.a = Math.min(9, (h.a || 0) + 1); const v = Object.assign(cv(G, r, {}), h.p ? { A: pes(G, r, h.p) } : {}, h.n ? { L: loj(h) } : {}); let t = '';
  const vez = h.v = (h.v || 0) + 1, L = X.T[h.t].p.filter(x => !x[1] || x[1] === k);
  if (g && g.w === i && !g.f && g.e < 3 && vez > 1 && CH(0.5)) { t = pista(G, r, G.year); if (t) { g.y = G.year; t += ' Você reparou.'; } }
  if (!t && r.b && h.p && r.b.e > 0 && r.b.e < 4 && (r.b.a === i || r.b.b === i) && CH(0.4)) { const o = r.h[r.b.a === i ? r.b.b : r.b.a]; if (o && o.p) { poeBriga(v, r.b.k); v.B = pes(G, r, o.p); t = T(B.pick(X.VIS_B), v); } }
  if (!t && vez <= L.length) t = T(L[(vez - 1 + h.sd) % L.length][0], v);
  if (!t && h.p) { const S = X.VIS.map((x, j) => j).filter(j => { const c = X.VIS[j][1]; return !c || c === k || (c === 'job' && G.job) || (c === 'kid' && B.kids().some(q => q.age < 14)) || (c === 'velho' && G.year - r.y0 >= 15); }); t = T(X.VIS[fresco('bz_vi', S)][0], v); }
  if (!t) t = T(L[(vez + h.sd) % L.length][0], v);
  if ((s.hv || 0) !== G.year) { s.hv = G.year; s.hn = 0; } if (++s.hn <= 2) hap(1); return t;
};
let sel = null;
const LAB = { cao: 'O cachorro da rua', arv: 'A árvore', pl: 'A placa da rua', o: 'O que você fez quando era criança' };
// alvo pequeno (o cachorro, a placa) cresce até caber um dedo, sem sair do desenho
const dedo = q => { const w = Math.max(q.w, 46), h = Math.max(q.h, 42), x = Math.min(RA.W - w, Math.max(0, q.x - (w - q.w) / 2)), y = Math.min(RA.H - h, Math.max(0, q.y - (h - q.h) / 2)); return { x, y, w, h }; };
const botoes = (G, r) => { const y = mora(G, r) ? G.year : r.ys, tq = RA.toque || {}, L = [0, 1, 2, 3, 4, 5].map(i => Object.assign({ id: String(i), a: i === 4 ? 'Sua casa' : r.h[i] ? titulo(G, r, i, y) : 'Terreno' }, RA.lote(i))); for (const k of ['arv', 'cao', 'pl', 'o']) if (tq[k]) L.push(Object.assign({ id: k, a: LAB[k] }, dedo(tq[k]))); return L.map(b => `<button type="button" data-bz="${b.id}" aria-label="${esc(b.a)}" style="left:${(b.x / RA.W * 100).toFixed(2)}%;top:${(b.y / RA.H * 100).toFixed(2)}%;width:${(b.w / RA.W * 100).toFixed(2)}%;height:${(b.h / RA.H * 100).toFixed(2)}%"></button>`).join(''); };
const quadro = (G, r) => { const y = mora(G, r) ? G.year : r.ys, viz = LOTES.filter(i => r.h[i] && r.h[i].p).length; return `<div class="bz"><div class="bz-c" role="group" aria-label="${esc(`A ${nomeRua(r)} em ${y}: ${viz} vizinhos`)}">${desenha(G, r)}<div class="bz-t">${botoes(G, r)}</div></div><div class="bz-f" aria-live="polite"></div></div>`; };
const abertura = (G, r) => (mora(G, r) ? (r.inf && G.me.age > 25 ? 'A mesma rua, desde sempre. Toque numa casa.' : 'Toque numa casa para saber a história dela.') : r.ys === G.year ? `Como está hoje. Você saiu daqui em ${r.y1}.` : `Como estava em ${r.ys}. A rua continuou sem você.`);
const liga = (el, G, r) => {
  const cx = el.querySelector('.bz'); if (!cx || cx._bz) return; cx._bz = 1; const f = cx.querySelector('.bz-f'), t = cx.querySelector('.bz-t');
  const mostra = (id, extra) => {
    sel = id; const q = ficha(G, r, id); t.querySelectorAll('.on').forEach(b => b.classList.remove('on')); const bt = t.querySelector(`[data-bz="${id}"]`); if (bt) bt.classList.add('on');
    f.innerHTML = `<h4>${esc(q.t)}</h4><p>${esc(q.s)}</p>${q.b ? `<p>${esc(q.b)}</p>` : ''}${q.h && q.h.length ? `<ul>${q.h.map(h => `<li><b>${h[0]}</b> ${esc(h[1])}</li>`).join('')}</ul>` : ''}${extra ? `<p class="bz-r">${esc(extra)}</p>` : ''}${q.bate ? '<button type="button" class="bz-b">Bater na porta</button>' : q.foi && !extra ? '<p class="bz-n">Você já passou aqui este ano.</p>' : ''}`;
    const b = f.querySelector('.bz-b'); if (b) b.onclick = () => { const x = bate(G, r, +id); if (B.sfx) B.sfx('pop'); mostra(id, x); B.save(); UI().render(); };
  };
  f.innerHTML = `<p>${esc(abertura(G, r))}</p>`; t.querySelectorAll('[data-bz]').forEach(b => { b.onclick = () => { if (B.sfx) B.sfx('tap'); mostra(b.dataset.bz); }; });
  if (sel && mora(G, r) && t.querySelector(`[data-bz="${sel}"]`)) mostra(sel);
};
// passar na rua antiga: uma vez por ano; se o feito dos oito anos ainda não teve a sua cena, é agora
const passar = async r => {
  const G = B.G, s = st(G); s.pv = G.year; ate(G, r); const z = antigo(G, r); hap(2);
  if (r.inf && volta.cond(G, s) && G.me.age >= 30) { s.c.bz_volta = G.year; s.uc = G.year; const e = POR.bz_volta, c = voltaMk(G, null, s), ch = e.choices, j = await UI().modal({ icon: '', title: nomeRua(r), html: `<div class="bz-c bz-p">${desenha(G, r, { hl: 1 })}</div><p>${esc(e.text(G, c))}</p>`, choices: ch.map((x, q) => ({ t: x.t(G, c), cls: q ? '' : 'primary' })) }); return ch[j >= 0 && j < 3 ? j : 1].fx(G, c); }
  return { t: `Você passou na ${nomeRua(r)}. ${z ? T(B.freshPick ? B.freshPick('bz_viz', X.VIS_Z) : X.VIS_Z[0], { Z: pes(G, r, z), n: G.me.age }) : 'A rua estava dormindo.'}`, icon: '🏘️' };
};
const viewRua = BZ.view = r0 => { sel = null; return () => { if (B.G) largou(B.G);
  const G = B.G, s = st(G), r = r0 && s.r.includes(r0) ? r0 : BZ.atual(), items = [];
  if (!r) return { title: 'A rua', items: [{ empty: G.prison ? 'A sua rua ficou do lado de fora.' : 'Aqui não tem rua. Tem vista.' }].concat(outras(G, null)) };
  if (!mora(G, r) && !G.prison && !B.away()) items.push(G.country !== r.co ? { note: 'Fica em outro país. Daqui, só dá para lembrar.' } : { icon: '👣', t: 'Passar lá', s: s.pv === G.year ? 'Você já passou por lá este ano' : 'Ver como a rua está hoje', dis: s.pv === G.year, fn: s.pv === G.year ? null : () => UI().act(() => passar(r)) });
  return { title: nomeRua(r), top: quadro(G, r), items: items.concat(mora(G, r) ? outras(G, r) : []), mount: el => liga(el, G, r) };
}; };
const outras = (G, r) => { const s = st(G), L = s.r.filter(x => x !== r).sort((a, b) => (b.inf || 0) - (a.inf || 0) || (b.y1 || 0) - (a.y1 || 0)); return L.length ? [{ h: 'Ruas onde você morou' }].concat(L.map(x => ({ icon: x.inf ? '🧒' : '🏘️', t: nomeRua(x), s: x.inf ? 'Onde você cresceu' : `De ${x.y0} a ${x.y1}`, go: true, fn: () => UI().push(viewRua(x)) }))) : []; };
B.addMenu('assets', { id: 'bz_rua', order: 6, min: 4, top: true, cond: G => !!(G.bz && G.bz.r && G.bz.r.length) && !B.away(), item: G => { const s = st(G), r = s.r[s.i], nv = r && LOTES.some(i => r.h[i] && r.h[i].hs.some(x => x[0] === G.year)); return { icon: '🏘️', t: 'A rua', s: r ? `${nomeRua(r)} · ${nv ? 'tem novidade' : r.d[2] ? 'os vizinhos' : 'os vizinhos e ' + r.d[0]}` : 'As ruas onde você morou', go: true, busca: 'rua bairro vizinhos padaria bar cachorro infância fofoca', fn: () => UI().push(viewRua(null)) }; } });

// ======================================================================
// OUTROS PACOTES
// ======================================================================
B.quando(() => {
  // "A rua onde você cresceu" (fortuna.js): a decisão fica valendo na rua
  const e = B.EVENTS.find(x => x.id === 'eq_rua'); if (e && e.choices) e.choices.forEach((c, j) => { const f = c.fx; if (!f || j > 2) return; c.fx = function (G) { const r = f.apply(this, arguments); try { const s = st(G || B.G), q = infancia(s); if (r && q) { s.eq = q.eq = j + 1; if (j) for (const i of LOTES) { const h = q.h[i]; if (h && !(j === 1 && h.t === 'pad') && !h.nb && h.st !== 3 && !(mora(G || B.G, q)) && (j === 2 || i % 2)) Object.assign(h, { t: 'est', st: 0, n: 'Estacionamento', g: 'm', p: null, q: null }); } } } catch (er) { console.error('bairro eq', er); } return r; }; });
  // quem indica a vaga de emprego é alguém da sua rua, com o nome certo
  const v = B.EVENTS.find(x => x.id === 'ph_vaga'); if (v && v.setup) { const f = v.setup; v.setup = function (G) { const c = f.apply(this, arguments); try { const r = st(G).r[st(G).i], L = c && c.inv && r ? temLoja(r) : []; if (L.length) { const h = r.h[B.pick(L)], p = pes(G, r, h.p); c.inv = [p.g, p.n, T('{dL}, na sua rua', { L: loj(h) }).replace(/^D/, 'd')]; } } catch (er) { console.error('bairro vaga', er); } return c; }; }
  const D = B.sys.descoberta; if (D && D.add) D.add({ id: 'bz', de: ['assets', 'bz_rua'], tela: /^Rua /, ja: G => !!(G.bz && G.bz.hv), ok: G => { const s = st(G), r = s.r[s.i]; return !r || G.me.age < 6 ? 0 : LOTES.some(i => r.h[i] && r.h[i].hs.some(x => x[0] >= G.year - 1)) ? 2 : 1; }, t: [G => { const s = st(G), r = s.r[s.i], h = r && conhecido(G, r); return h ? `${pes(G, r, h.p).n} perguntou por que você nunca bate no portão. A rua inteira ouviu.` : ''; }] });
});
// quem herda a vida herda a rua, se ficou na mesma casa; e a rua da infância de quem veio antes
B.on('newLife', (G, leg, old) => {
  G.bz = null; const s = st(G); if (!leg || !old || !old.bz || !Array.isArray(old.bz.r)) return; const cp = x => JSON.parse(JSON.stringify(x));
  const oi = old.bz.r.find(r => r.inf); if (old.bz.o && oi && old.bz.eq !== 3) { const r = cp(oi); r.h.forEach(h => { if (h) { h.hs = []; delete h.nb; } }); s.pa = { o: cp(old.bz.o), r, f: old.me.first, g: old.me.g }; }
  const a = old.bz.r[old.bz.i], k = a && a.k, nk = a && chave(G); if (nk && (k === nk || (nk[0] === 'p' && k[0] !== 'f' && a.co === G.country))) { const r = cp(a); r.k = nk; delete r.inf; r.h.forEach(h => { if (h) { h.a = 0; delete h.fx; } }); s.r.push(r); s.i = 0; }
}, 80);
// na despedida, o que ficou na rua
B.DEATH.push({ id: 'bz', order: 58, html: G => { try { const s = G.bz, r = s && s.r && infancia(s); if (!r || !s.o || s.eq === 3 || G.me.age < 12) return ''; if (!mora(G, r) && r.co === G.country) ate(G, r); return `<div class="bz-d"><h3>A rua</h3><div class="bz-c">${desenha(G, r, { hl: 1 })}</div><p>${esc(T(X.OITO[s.o.k].z, vOito(G, r)))}</p></div>`; } catch (e) { console.error('bairro fim', e); return ''; } } });

B.css(`
.bz{margin:-2px 0 12px}
.bz-c{position:relative;border-radius:var(--r);overflow:hidden;aspect-ratio:360/336;line-height:0;background:#bfe5f4}
.bz-c svg{width:100%;height:100%;display:block}
.bz-t{position:absolute;inset:0}
.bz-t button{position:absolute;padding:0;margin:0;border:0;background:none;border-radius:10px;min-height:0;min-width:0;-webkit-tap-highlight-color:transparent}
.bz-t button::after{content:'';position:absolute;inset:-3px}
.bz-t button.on{box-shadow:0 0 0 2.5px #fff,0 0 0 4.5px rgba(35,18,46,.6)}
.bz-t button:focus-visible{outline:3px solid var(--sun);outline-offset:-2px}
.bz-f{min-height:96px;padding:10px 2px 4px}
.bz-f h4{margin:0 0 2px;font:700 17px/1.25 var(--f-t)}
.bz-f p{margin:0 0 6px;line-height:1.42;color:var(--tx)}
.bz-f ul{list-style:none;margin:2px 0 8px;padding:8px 0 0;border-top:2px solid var(--line)}
.bz-f li{padding:0 0 5px 48px;position:relative;line-height:1.38;color:var(--tx);font-size:15px}
.bz-f li b{position:absolute;left:0;color:var(--tx2);font:600 14px/1.45 var(--f-t)}
.bz-f .bz-r{background:var(--bg2);border-radius:12px;padding:10px 12px}
.bz-f .bz-n{color:var(--tx2);font-size:14px}
.bz-b{min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--tx);font:600 15px var(--f-t)}
.bz-p{margin:0 0 10px;border-radius:14px}[data-texto] .bz-p{width:74%;margin:0 auto 10px}@media(max-height:700px){.bz-p{width:74%;margin:0 auto 10px}}.bz-p+p{margin:0}
@media(orientation:landscape) and (max-height:500px){.bz{display:grid;grid-template-columns:calc((97vh - 76px)*1.07) minmax(0,1fr);gap:14px;align-items:start}.bz-c.bz-p{width:calc(50vh*1.07)}}
.bz-d{background:rgba(255,255,255,.08);border-radius:18px;padding:14px;margin:12px 0;text-align:left;color:#fff}.bz-d h3{margin:0 0 9px;font:700 17px var(--f-t)}.bz-d p{margin:9px 0 0;font-size:15px;line-height:1.4}
`);
BZ.int = { pes, morre, lutoAgora, faz, MORNO }; // para o prédio (js/sys/predio.js)
BZ._t = { passa, ate, nova, entra, serve, doAno, chave, infancia, POR, desenha, ficha, bate, vOito, passar }; // para testes
})();
