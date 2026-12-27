/* BoboLife — Baralho na mesa (bj_): truco e rouba-monte com a gente da sua vida, sem a tela. Textos em baralho_txt.js (antes), tela em baralho_tela.js (depois).
   Cacoete: cada pessoa tem UM gesto que só sai quando ela blefa, o mesmo aos 12 e aos 90. O jogo nunca avisa. O adversário decide só com visao(), nunca com a sua mão.
   G.bj = { p: { id: { v, d: vitórias suas e dela, y0, y1: anos, u: última [seus, dela, lugar], k: 1 foi rouba-monte, q: blefe seu que ela engoliu [ano, cartas, valor, ano da pergunta, 1 mentiu],
     r: o dela que você engoliu, b: [pedidos que ela viu, blefes], vi: gestos vistos, n, ny: gesto na margem e ano, m: 1 regra de Minas, 2 vira, o: [aposta devida, ano], x: partida parada [seus, dela, vez, alvo],
     f: vezes que fingiram não ver, e: luto feito, s: página que era do pai } }, d: cartas que sumiram [[carta, material, ano, frase, nº]], j: partida na mesa,
     u: falas recentes, h: caderneta de quem veio antes, c: convite feito, pr: aprendeu } */
'use strict';
(function () {
const B = window.B; if (!B || !B.on || !B.sys || !B.sys.baralho || !B.sys.baralho.X) return;
const BJ = B.sys.baralho, X = BJ.X, UI = () => B.ui;

// ---------- utilidades ----------
const st = G => { if (!G.bj || typeof G.bj !== 'object') G.bj = {}; if (!G.bj.p) G.bj.p = {}; return G.bj; };
const ler = (G, id) => (G && G.bj && G.bj.p && G.bj.p[id]) || null;
const reg = (G, id) => { const s = st(G); return s.p[id] || (s.p[id] = { v: 0, d: 0, y0: G.year }); };
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
const N = p => B.first(p), cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s), CH = p => Math.random() < p;
const fami = p => /^(mae|pai|avo|tio|irmao|primo|sogro|cunhado|filho|neto|sobrinho|enteado|padrasto|conjuge)$/.test(p.rel);
const rot = p => (fami(p) ? `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}${/^(mae|pai|conjuge)$/.test(p.rel) ? '' : ' ' + N(p)}` : N(p));
const doRot = p => (fami(p) ? B.gp(p, 'do ', 'da ') : 'de ') + rot(p);
const G1 = { avo: 'v', mae: 'm', pai: 'm', padrasto: 't', irmao: 'i', primo: 'i', cunhado: 'a', conjuge: 'c', noivo: 'c', namorado: 'c', amante: 'c', amigo: 'a', melhoramigo: 'a', conhecido: 'a', filho: 'f', enteado: 'f', sobrinho: 'f', neto: 'f', tio: 't', sogro: 's', colega: 'k', chefe: 'k', ex: 'e', excon: 'e', inimigo: 'e', rival: 'e', cela: 'z' };
const naPraca = (G, p) => !!(G.sn && Array.isArray(G.sn.turma) && G.sn.turma.includes(p.id));
const grupo = p => { const g = G1[p.rel] || 'a', G = B.G; if (g === 'a' && G && naPraca(G, p)) return 'q'; return g === 'c' && p.rel !== 'conjuge' && !(p.age >= 18 && G.me.age >= 18 && B.moraCom(p)) ? 'a' : g; };
const genio = p => { const Z = B.sys.conversa; try { if (Z && Z.genio) return Z.genio(p); } catch (e) { /* sem gênio */ } return 'DSMPRA'[hash(p.id + 'g') % 6]; };
const alz = (G, p) => { const r = G.cu && G.cu.p && G.cu.p[p.id]; return !!(r && r.m === 2); };
const pertoDe = (G, p) => { try { const H = B.sys.home; return B.perto(p) && ((((G.cu || {}).irc || {})[p.id]) || G.city) === G.city && (!H || !H.perto || !!H.perto(G, p)); } catch (e) { return !p.away; } }; // G.cu.irc: o irmão que mora em outra cidade (cuidar.js)
const simula = () => !!(B.sys.ese && B.sys.ese.mudo) || !!(B.sys.modos && B.sys.modos.vivendo);
Object.assign(BJ, { st, ler, reg, hash, grupo, genio, alz });

// colega de cela não é NPC: vira gente só enquanto a mesa está posta
const cela = G => (G.prison && G.pz && Array.isArray(G.pz.ce) ? G.pz.ce : []);
const daCela = c => ({ id: 'pz' + c.u, first: c.n, last: c.l, g: c.g, age: c.a, bond: c.b, av: c.av, int: 40 + hash('i' + c.n) % 50, rel: 'cela', alive: true });
BJ.gente = id => { const G = B.G; if (/^pz\d+$/.test(id)) { const c = cela(G).find(x => 'pz' + x.u === id); return c ? daCela(c) : null; } return B.npc(id) || null; };
BJ.pode = p => {
  const G = B.G; if (!G || G.dead || !p || !p.alive || p.rel === 'pet' || p.away || B.away() || G.me.age < 5 || !(p.age >= 5)) return false;
  return G.prison ? p.rel === 'cela' : p.rel !== 'cela' && pertoDe(G, p);
};
BJ.crianca = p => B.G.me.age < 10 || p.age < 10;

const VOC = { neto: ['vô', 'vó'], filho: ['pai', 'mãe'], sobrinho: ['tio', 'tia'], primo: ['primo', 'prima'], cunhado: ['cunhado', 'cunhada'], v: ['meu neto', 'minha neta'], m: ['filho', 'filha'], i: ['mano', 'mana'], c: ['amor', 'amor'], t: ['garoto', 'garota'], s: ['meu genro', 'minha nora'], k: ['colega', 'colega'], z: ['parceiro', 'parceira'], q: ['meu jovem', 'minha jovem'] };
const voc = p => { const g = grupo(p), me = B.G.me, V = VOC[p.rel] || ((g === 't' && me.age >= 30) || (g === 'q' && me.age > p.age - 12) ? 0 : VOC[g]); return V ? B.g(V[0], V[1]) : me.first; };
const tx = BJ.tx = (t, p, x = {}) => String(t).replace(/\{([^{}|]+)\|([^{}]*)\}/g, (m, a, b) => B.gp(p, a, b)).replace(/\{([\wã]+)\}/g, (m, k) => {
  if (x[k] != null) return x[k];
  const g = (a, b) => B.gp(p, a, b), T = { N: () => N(p), eu: () => B.G.me.first, voc: () => voc(p), Voc: () => cap(voc(p)), ele: () => g('ele', 'ela'), Ele: () => g('Ele', 'Ela'), dele: () => g('dele', 'dela'), o: () => g('o', 'a'), O: () => B.o(), rot: () => rot(p), Rot: () => cap(rot(p)), doRot: () => doRot(p), Quem: () => (p.rel === 'avo' ? g('Vô ', 'Vó ') : '') + N(p) };
  return T[k] ? T[k]() : m;
});
// fala de mesa: junta o que é da relação, do gênio e de qualquer um, e não repete o que saiu há pouco (nesta vida, entre todas as pessoas)
const cod = s => (hash(s) % 1296).toString(36).padStart(2, '0');
const usou = t => { const u = st(B.G).u || '', c = cod(t); for (let i = u.length - 2; i >= 0; i -= 2) if (u.substr(i, 2) === c) return i + 1; return 0; };
// a que nunca saiu ou, se todas já saíram, uma das que saíram há mais tempo; no empate, a que as últimas vidas não ouviram (frescor.js)
const novo = BJ.novo = L => { const s = st(B.G), v = L.map(t => [t, usou(t)]).sort((a, b) => a[1] - b[1]), z = v.filter(x => !x[1]), Z = (z.length ? z : v.slice(0, Math.ceil(v.length / 3))).map(x => x[0]), t = B.fresco ? B.fresco('bj', Z) : B.pick(Z); s.u = ((s.u || '') + cod(t)).slice(-180); return t; };
BJ.fala = (p, k, x) => {
  const e = genio(p), F = X.F[k] || [], meu = [], ge = [], tod = []; let g = grupo(p); if (k[0] === 'r' && p.age > 13 && 'aie'.includes(g)) g = 't'; // fala de criança só na boca de criança
  for (const l of F) { const i = l.indexOf('|', 0), q = i > 0 && i < 8 && /^[a-zDSMPRA+]+$/.test(l.slice(0, i)) ? l.slice(0, i) : '*', t = q === '*' ? l : l.slice(i + 1); if (q.includes('+') && B.G.me.age < 18) continue; if (q === '*') tod.push(t); else if (q.includes(g)) meu.push(t); else if (q.includes(e)) ge.push(t); }
  const r = Math.random(), L = meu.length && r < 0.6 ? meu : ge.length && r < 0.8 ? ge : tod.length ? tod : meu.concat(ge); if (!L.length) return '';
  const lv = L.concat(L === meu ? [] : tod).filter(t => !usou(t)); const seco = { pede: ['Truco!', 'TRUCO!'], corre: ['Corro.', 'Fujo.', 'Leva.'] }[k]; if (!lv.length && seco && CH(0.6)) return B.pick(seco); return tx(novo(lv.length ? lv : meu.concat(ge, tod)), p, x);
};

// ---------- o cacoete ----------
const GE = X.GESTO;
BJ.cacoete = p => { const L = GE.map((g, i) => i).filter(i => !GE[i][1] || GE[i][1](p)); return L[hash(p.id + 'bj') % L.length]; };
// as manias inocentes dela: cinco, sempre as mesmas, nenhuma é o cacoete
const manias = BJ.manias = p => { const c = BJ.cacoete(p), L = [], n = GE.length; let h = hash(p.id + 'mn'); for (let i = 0; L.length < 5 && i < 60; i++) { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; const k = h % n; if (k !== c && !L.includes(k) && (!GE[k][1] || GE[k][1](p))) L.push(k); } return L; };
BJ.gesto = (p, blefe) => { return blefe ? BJ.cacoete(p) : B.pick(manias(p)); };
BJ.gestoTxt = (p, i) => tx(GE[i][0], p);

// ---------- as cartas: 0 a 39 = valor * 4 + naipe. valores: 4 5 6 7 q j k a 2 3. naipes: ouros, espadas, copas, paus ----------
const VAL = BJ.VAL = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'], VNOME = ['quatro', 'cinco', 'seis', 'sete', 'dama', 'valete', 'rei', 'ás', 'dois', 'três'], NNOME = ['ouros', 'espadas', 'copas', 'paus'];
BJ.nome = c => `${VNOME[c >> 2]} de ${NNOME[c & 3]}`;
BJ.artigo = c => (c >> 2 === 4 ? 'a ' : 'o ') + BJ.nome(c);
const MINAS = { 3: 13, 14: 12, 29: 11, 12: 10 };
const forca = BJ.forca = (c, vi, mn) => { if (mn) return MINAS[c] || c >> 2; const m = ((vi >> 2) + 1) % 10; return c >> 2 === m ? 10 + (c & 3) : c >> 2; };
const TODAS = Array.from({ length: 40 }, (_, i) => i);
const fimMao = BJ.fimMao = r => {
  const [a, b, c] = r; if (r.length < 2) return -1;
  if (r.length === 2) return a === 2 ? (b === 2 ? -1 : b) : b === 2 ? a : a === b ? a : -1;
  return c !== 2 ? c : a;
};
const prox = v => ({ 1: 3, 3: 6, 6: 9, 9: 12 }[v] || 0);

// ---------- a partida ----------
// j = { a alvo, mn regra de Minas, t tentos, v valor, up quem subiu, mo quem começa, vz de quem é a vez, c mãos, o mãos inteiras, vi vira, me na mesa, ca vazas, r resultados,
//       pd pedido no ar { q, v }, on quem decide a mão de onze, fe 1 sem truco nesta mão, bf 1 está a fim de blefar, ap aposta, lu lugar }. Lado 0 é você, 1 é a pessoa
const nova = BJ.nova = (p, o = {}) => { const j = { p: p.id, a: o.a || 6, mn: o.mn ? 1 : 0, t: o.t || [0, 0], mo: CH(0.5) ? 1 : 0, ap: o.ap || '', lu: o.lu || 0 }; dar(j, p); return j; };
const dar = BJ.dar = (j, p) => {
  const M = B.shuffle(TODAS); j.c = [M.slice(0, 3), M.slice(3, 6)]; j.o = [j.c[0].slice(), j.c[1].slice()]; j.vi = j.mn ? -1 : M[6];
  j.v = 1; j.up = -1; j.vz = j.l = j.mo; j.mo = 1 - j.mo; j.me = [-1, -1]; j.ca = []; j.r = []; j.pd = null; j.pq = [0, 0]; j.fe = 0; j.on = -1; j.fm = null;
  const x = j.t.map(v => v === j.a - 1); if (x[0] && x[1]) j.fe = 1; else if (x[0] || x[1]) { j.fe = 1; j.on = x[0] ? 0 : 1; }
  j.bf = CH(perfil(p).ble) ? 1 : 0;
};
const podePedir = BJ.podePedir = (j, q) => !j.fm && !j.pd && !j.fe && j.on < 0 && j.vz === q && j.up !== q && prox(j.v) > 0 && prox(j.v) <= j.a;
const encerra = (j, w, val) => { j.fm = { w, v: val }; if (w < 2) j.t[w] = Math.min(j.a, j.t[w] + val); j.pd = null; return j.fm; };
BJ.pede = (j, q) => { j.pd = { q, v: prox(j.v) }; j.pq[q] = 1; };
BJ.podeSubir = (j, q) => !!j.pd && j.pd.q !== q && prox(j.pd.v) > 0 && prox(j.pd.v) <= j.a;
BJ.responde = (j, k) => { const d = j.pd; if (!d) return null; if (k === 'nao') return encerra(j, d.q, j.v); j.v = d.v; j.up = d.q; if (k === 'mais') { j.pd = { q: 1 - d.q, v: prox(d.v) }; j.pq[1 - d.q] = 1; } else j.pd = null; return null; };
BJ.onze = (j, vai) => { const q = j.on; j.on = -1; if (!vai) return encerra(j, 1 - q, 1); j.v = 3; return null; };
// joga uma carta. Devolve { vaza: 0, 1, 2 ou null, fm: fim da mão ou null }
BJ.joga = (j, q, c) => {
  const i = j.c[q].indexOf(c); if (i < 0 || j.vz !== q || j.pd || j.fm) return null; j.c[q].splice(i, 1); j.me[q] = c;
  if (j.me[1 - q] < 0) { j.vz = 1 - q; return { vaza: null, fm: null }; }
  const a = forca(j.me[0], j.vi, j.mn), b = forca(j.me[1], j.vi, j.mn), w = a > b ? 0 : b > a ? 1 : 2;
  j.r.push(w); j.ca.push(j.me); j.me = [-1, -1]; if (w < 2) j.l = w; j.vz = j.l; const f = fimMao(j.r);
  return { vaza: w, fm: f < 0 ? null : encerra(j, f, j.v) };
};
BJ.acabou = j => (j.t[0] >= j.a ? 0 : j.t[1] >= j.a ? 1 : -1);

// ---------- quem está do outro lado ----------
// ped: pede com carta boa · ble: mãos em que está a fim de blefar · cor: coragem para aceitar · err: distração
const PERF = { D: [0.55, 0.28, -0.02, 0.16], S: [0.6, 0.32, 0.05, 0.05], M: [0.9, 0.52, 0.08, 0.12], P: [0.7, 0.6, 0.1, 0.14], R: [0.8, 0.34, 0.02, 0.03], A: [0.45, 0.24, -0.1, 0.08] };
const NEUTRO = { ped: 0.75, ble: 0.22, cor: 0.02, err: 0.05 };
const perfil = BJ.perfil = p => { const [a, b, c, d] = PERF[genio(p)] || PERF.R, h = hash(p.id + 'pf'); return { ped: a, ble: Math.min(0.7, b + ((h % 9) - 4) / 60), cor: c + ((h >> 4) % 7 - 3) / 100, err: B.clamp(d + (60 - (p.int || 50)) / 500 + (p.age < 13 ? 0.12 : 0), 0.01, 0.4) }; };
// o que um lado sabe: a própria mão, a mesa, o que já saiu, e a carta remendada na mão do outro
const visao = BJ.visao = (j, q) => {
  const rem = remendadas(j), viu = j.ca.reduce((s, m) => s.concat(m), j.me.filter(c => c >= 0));
  return { m: j.c[q].slice(), n: j.c[1 - q].length, vi: j.vi, mn: j.mn, viu, mesa: j.me[1 - q], r: j.r.map(w => (w === 2 ? 2 : w === q ? 0 : 1)), sei: j.c[1 - q].filter(c => rem.includes(c)), v: j.v, t: [j.t[q], j.t[1 - q]], a: j.a };
};
const remendadas = BJ.remendadas = j => { const s = B.G && B.G.bj; return s && s.d && LU(j.lu).casa ? s.d.map(x => x[0]) : []; };
const escolhe = (m, contra, r, f) => { // jogada simples: a menor que ganha, ou a menor de todas; abrindo, a maior
  const o = m.slice().sort((a, b) => f(a) - f(b)); if (contra >= 0) { const g = o.find(c => f(c) > f(contra)); if (g != null) return g; const e = r.length && r[0] === 0 ? o.find(c => f(c) === f(contra)) : null; return e != null ? e : o[0]; }
  return o[o.length - 1];
};
// chance de levar a mão, sorteando as cartas que ainda não apareceram. ini: já escolheu esta carta
const chance = (V, ini, n = 60) => {
  const f = c => forca(c, V.vi, V.mn), fora = new Set(V.m.concat(V.viu, V.sei, V.vi >= 0 ? [V.vi] : [])), R = TODAS.filter(c => !fora.has(c)); let g = 0;
  for (let k = 0; k < n; k++) {
    const e = V.sei.slice(); for (let i = 0; e.length < V.n; i++) { const z = i + Math.floor(Math.random() * (R.length - i)); [R[i], R[z]] = [R[z], R[i]]; e.push(R[i]); }
    const m = V.m.slice(), r = V.r.slice(); let mesa = V.mesa, vez = 0, w = fimMao(r), c1 = ini;
    while (w < 0 && (m.length || mesa >= 0)) {
      let a, b; if (vez === 0) { a = c1 != null ? c1 : escolhe(m, mesa, r, f); c1 = null; m.splice(m.indexOf(a), 1); if (mesa >= 0) { b = mesa; mesa = -1; } else { b = escolhe(e, a, r.map(x => (x === 2 ? 2 : 1 - x)), f); e.splice(e.indexOf(b), 1); } }
      else { b = escolhe(e, -1, r.map(x => (x === 2 ? 2 : 1 - x)), f); e.splice(e.indexOf(b), 1); a = escolhe(m, b, r, f); m.splice(m.indexOf(a), 1); }
      const x = f(a), y = f(b), q = x > y ? 0 : y > x ? 1 : 2; r.push(q); if (q < 2) vez = q; w = fimMao(r);
    }
    if (w === 0) g++; else if (w === 2) g += 0.3;
  }
  return g / n;
};
// decide pelo lado q. Devolve { k: 'carta' | 'pede' | 'sim' | 'nao' | 'mais' | 'vai' | 'foge', c, f, bl: 1 é blefe }
BJ.pensa = (j, q, P, r) => {
  const V = visao(j, q), f = chance(V);
  if (j.on === q) { const vai = f > 0.4 - P.cor; return { k: vai ? 'vai' : 'foge', f, bl: vai && f < 0.42 ? 1 : 0 }; }
  if (j.pd && j.pd.q !== q) {
    // quem viu você blefar muito paga mais para ver; a conta usa só o que apareceu na mesa
    const b = q === 1 && r && r.b ? r.b : [0, 0], fama = ((b[1] + 1) / (b[0] + 3) - 0.33) * 0.4, v = j.pd.v, falta = V.t[1] + j.v >= j.a;
    const f2 = f - 0.1 + fama + (Math.random() - 0.5) * P.err, min = (v === 3 ? 0.27 : 0.25) - P.cor;
    if (falta || f2 > min) { if (BJ.podeSubir(j, q) && (f2 > 0.72 ? CH(P.ped) : f2 < 0.4 && !falta && CH(P.ble * 0.3))) return { k: 'mais', f, bl: f < 0.42 ? 1 : 0 }; return { k: 'sim', f, bl: f < 0.36 ? 1 : 0 }; }
    return { k: 'nao', f, bl: 0 };
  }
  if (podePedir(j, q)) {
    if (f > 0.7 && CH(P.ped * (j.r.length ? 0.9 : 0.55))) return { k: 'pede', f, bl: 0 };
    const quer = q === 1 ? j.bf : CH(P.ble * 0.5);
    if (quer && !j.pq[q] && f < 0.46 && CH(j.r.length ? 0.95 : 0.6)) return { k: 'pede', f, bl: 1 };
  }
  if (V.m.length === 1) return { k: 'carta', c: V.m[0], f, bl: 0 };
  const L = V.m.map(c => [c, chance(V, c, 36) - forca(c, V.vi, V.mn) * 0.004]).sort((a, b) => b[1] - a[1]);
  return { k: 'carta', c: CH(P.err) ? L[1][0] : L[0][0], f, bl: 0 };
};
BJ.aplica = (j, q, d) => { if (d.k === 'carta') return BJ.joga(j, q, d.c); if (d.k === 'pede') { BJ.pede(j, q); return null; } if (d.k === 'vai' || d.k === 'foge') { BJ.onze(j, d.k === 'vai'); return null; } BJ.responde(j, d.k); if (d.k === 'nao') j.correu = q; return null; };
const vezDe = BJ.vezDe = j => (j.on >= 0 ? j.on : j.pd ? 1 - j.pd.q : j.vz);

// f correu de um blefe, e ninguém mostra a carta. Fica guardado o maior que ainda não foi conversado
BJ.guardaBlefe = (G, j, f) => {
  const q = 1 - f, r = reg(G, j.p), k = q === 0 ? 'q' : 'r', v = j.pd ? j.pd.v : 3, velho = r[k];
  if (chance(visao(j, q), null, 90) >= 0.3 || (velho && velho[2] > v)) return false; r[k] = [G.year, j.o[q].slice(), v]; return true;
};
BJ.contaPedido = (G, j) => { if (!j.pq[0] || j.correu != null) return; const r = reg(G, j.p), b = r.b || (r.b = [0, 0]), alto = j.o[0].some(c => forca(c, j.vi, j.mn) >= 8); if (b[0] < 40) b[0]++; if (!alto) b[1] = Math.min(b[0], b[1] + 1); };

// ---------- rouba-monte, com 28 cartas (ás a sete) ----------
const BAIXAS = TODAS.filter(c => [7, 8, 9, 0, 1, 2, 3].includes(c >> 2));
const topo = m => (m.length ? m[m.length - 1] >> 2 : -1);
BJ.novaR = (p, o = {}) => { const M = B.shuffle(BAIXAS); return { p: p.id, k: 'r', mt: [[], []], c: [M.slice(0, 4), M.slice(4, 8)], me: M.slice(8, 12), dk: M.slice(12), vz: CH(0.5) ? 1 : 0, ap: o.ap || '', lu: o.lu || 0, fg: 0 }; };
BJ.podeRoubar = (j, q, c) => topo(j.mt[1 - q]) === c >> 2;
BJ.jogaR = (j, q, c, finge) => {
  const i = j.c[q].indexOf(c); if (i < 0 || j.vz !== q) return null; j.c[q].splice(i, 1); let k = 'larga', n = 0;
  if (!finge && BJ.podeRoubar(j, q, c)) { k = 'rouba'; n = j.mt[1 - q].length; j.mt[q] = j.mt[q].concat(j.mt[1 - q], c); j.mt[1 - q] = []; }
  else { const L = j.me.filter(x => x >> 2 === c >> 2); if (L.length) { k = 'pega'; n = L.length; j.me = j.me.filter(x => !L.includes(x)); j.mt[q] = j.mt[q].concat(L, c); } else j.me.push(c); }
  if (finge) j.fg++; j.vz = 1 - q;
  if (!j.c[0].length && !j.c[1].length) { if (j.dk.length >= 8) { j.c = [j.dk.slice(0, 4), j.dk.slice(4, 8)]; j.dk = j.dk.slice(8); } else j.fim = 1; }
  return { k, n };
};
// gente grande de coração mole às vezes não vê o monte da criança. Criança às vezes não vê mesmo
BJ.pensaR = (j, q, p) => {
  const me = B.G.me, eu = q === 0, id = eu ? me.age : p.age, ou = eu ? p.age : me.age, m = j.c[q], rb = m.find(c => BJ.podeRoubar(j, q, c)), n = j.mt[1 - q].length;
  if (rb != null && n) { if (id >= 16 && ou < 10) { const mole = eu ? 0.4 : ({ D: 0.75, A: 0.6, P: 0.35, M: 0.3, S: 0.5, R: 0.25 }[genio(p)] || 0.4) + (p.rel === 'avo' ? 0.15 : 0); if (CH(mole)) return { c: rb, finge: true }; return { c: rb }; } if (id >= 10 || CH(0.75)) return { c: rb }; }
  const g = m.map(c => [c, j.me.filter(x => x >> 2 === c >> 2).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]); if (g.length && (id >= 10 || CH(0.85))) return { c: g[0][0] };
  const L = m.filter(c => !BJ.podeRoubar(j, q, c) && !j.me.some(x => x >> 2 === c >> 2)); return { c: B.pick(L.length ? L : m) };
};
BJ.placarR = j => [j.mt[0].length, j.mt[1].length];

// ---------- lugar, baralho da família, regra de minas ----------
const LU = BJ.LU = i => X.LUGAR[i] || X.LUGAR[0], onde = BJ.onde = (i, p) => tx(LU(i).t, p), li = k => Math.max(0, X.LUGAR.findIndex(l => l.k === k));
BJ.lugar = (G, p) => {
  if (G.prison) return li('cela');
  const real = B.sys.royal && B.sys.royal.active && B.sys.royal.active(G), g = grupo(p), a = G.me.age, r = G.cu && G.cu.p && G.cu.p[p.id];
  if (r && (r.pl === 'ilpi' || r.pl === 'ilpp')) return li('repouso');
  if (real) return li('palacio');
  if (g === 'q') return li('praca');
  if (a >= 6 && a <= 17 && p.age <= 18 && !fami(p) && ['a', 'e', 'k'].includes(g) && B.inSchool()) return li('recreio');
  if (g === 'k' && a >= 16) return li('firma');
  if (g === 's') return li('sogra');
  if (g === 'e') return li('bar') && a >= 18 ? li('bar') : li('recreio');
  const L = ['varanda', 'cozinha', 'sala'].concat(g === 'a' && a >= 18 ? ['bar', 'bar'] : [], G.si && ['dono', 'arr'].includes(G.si.tp) ? ['sitio'] : []);
  return p.rel === 'avo' && hash(p.id + G.year) % 5 < 3 ? li('varanda') : li(L[hash(p.id + G.year + 'l') % L.length]);
};
// falta uma carta desde antes de você; as outras vão sumindo, com muitos anos no meio
BJ.familia = G => { const s = st(G); if (!s.d || !s.d.length) { const h = hash(G.birthYear + G.me.first + (G.me.last || '')); s.d = [[h % 5 < 2 ? 14 : h % 40, 0, G.birthYear - 4 - h % 21, X.FALTA0[h % X.FALTA0.length], -1]]; } return s.d; };
const bichoDe = G => { const L = G.npcs.filter(p => p.rel === 'pet' && p.alive && ['Cachorro', 'Gato', 'Coelho', 'Papagaio', 'Bode', 'Macaco'].includes(p.species)); return L[0] || null; };
BJ.some = (G, p) => {
  const d = BJ.familia(G), u = d[d.length - 1]; if (d.length >= 4 || G.year - u[2] < 9 || G.me.age < 9 || !ler(G, p.id) || !CH(0.3)) return '';
  const L = TODAS.filter(c => !d.some(x => x[0] === c)), c = B.pick(L), pet = bichoDe(G), M = X.FALTA.map((f, i) => i).filter(i => (!X.FALTA[i][1] || pet) && !d.some(x => x[4] === i)), k = d.length === 2 ? 2 : 1, i = B.pick(M), a = BJ.artigo(c);
  const t = tx(X.FALTA[i][0], p, { C: cap(a), ac: a, nac: 'n' + a, pet: pet ? pet.first : '' }); d.push([c, k, G.year, t, i]); return `${t} No lugar entrou ${BJ.material(k)}.`;
};
BJ.material = k => (k < 2 ? 'um pedaço de ' : 'uma ') + X.MATERIAL[k];
const CMG = /^(Belo Horizonte|Uberlândia|Juiz de Fora)$/;
BJ.deMinas = p => { const G = B.G; return p.rel === 'avo' && G.country === 'BR' && !(p.country && p.country !== 'BR') && hash(p.id + 'mg') % 5 < (CMG.test(G.city) ? 4 : 1); };

// ---------- apostas (sem dinheiro) ----------
BJ.apostas = p => { const G = B.G, g = grupo(p), a = G.me.age, re = LU(BJ.lugar(G, p)).k === 'recreio', L = X.APOSTA.filter(b => (!re || b.re) && (!b.g || b.g.includes(g)) && a >= (b.min || 0) && a <= (b.max || 130) && p.age >= (b.pm || 0) && (!b.c || b.c(G, p))); const h = b => hash(b.id + p.id + G.year) / 4294967296 + b.v.concat(b.d).filter(usou).length; return L.sort((x, y) => h(x) - h(y)).slice(0, 3); };
BJ.aposta = id => X.APOSTA.find(b => b.id === id) || null;

// ---------- fim de partida: caderneta, aposta, laço ----------
BJ.placar = (r, p) => { const a = r ? r.v : 0, b = r ? r.d : 0; return a === b ? (a ? `empate em ${a} a ${b}` : 'nenhuma partida ainda') : a > b ? `você na frente, ${a} a ${b}` : `${p ? N(p) : 'a outra pessoa'} na frente, ${b} a ${a}`; };
BJ.termina = (G, p, j, w) => {
  const s = st(G), r = reg(G, p.id), pl = j.k === 'r' ? BJ.placarR(j) : j.t, h = r.v + r.d, u0 = r.y1; if (w === 0) r.v++; else if (w === 1) r.d++;
  r.y1 = G.year; r.u = [pl[0], pl[1], j.lu]; if (j.k === 'r') r.k = 1; else delete r.k; delete r.x; if (j.fg) r.f = (r.f || 0) + j.fg; if (s.j && s.j.p === p.id) delete s.j;
  const out = { pl, ap: '' }, b = j.ap ? BJ.aposta(j.ap) : null;
  if (b && w < 2) { if (w === 0 && !r.o && b.dv && CH(0.3)) { r.o = [b.id, G.year]; out.ap = `“${BJ.fala(p, 'deve', { b: b.o, Bb: cap(b.o) })}”`; } else out.ap = tx(novo(w === 0 ? b.v : b.d), p); }
  if (B.limit('bj_' + p.id, 1)) { if (p.rel === 'cela') { const c = cela(G).find(x => 'pz' + x.u === p.id); if (c) c.b = B.clamp(c.b + 5); } else B.bond(p, w === 1 && ['f', 'v'].includes(grupo(p)) ? 5 : 4); if (B.used('bj_hap') < 4) { B.limit('bj_hap', 4); B.stat('hap', w === 0 ? 3 : 2); } }
  const E = B.sys.exterior, lk = LU(j.lu).k; out.t = cap(tx(novo(X.LOG[(j.k === 'r' ? 'rm' : 'tr') + 'vde'[w]].filter(t => !(/vizinho de baixo|No jantar/.test(t) && !/^(sala|cozinha|varanda)$/.test(lk)) && !(/até escurecer/.test(t) && /^(recreio|firma)$/.test(lk)))), p, { pl: `${Math.max(pl[0], pl[1])} a ${Math.min(pl[0], pl[1])}`, lu: onde(j.lu, p) }));
  if (!simula() && B.limit('bj_log', 1)) B.log(E && E.livre && E.fora && E.fora(G) ? E.livre(out.t) : out.t, w === 0 ? 'good' : '');
  if (!h && !s.pr && !simula() && j.k !== 'r' && G.me.age <= 17 && p.age >= 18) { s.pr = 1; B.memory(`Aprendeu truco com ${rot(p)}`, '🃏', p.id); }
  if (u0 != null && G.year - u0 >= 12) out.volta = G.year - u0;
  poda(G); return out;
};
const poda = G => { const s = st(G), k = Object.keys(s.p); if (k.length <= 18) return; const nota = id => { const r = s.p[id], p = BJ.gente(id) || B.npc(id); return (r.v + r.d) + (r.q || r.r ? 4 : 0) + (p && fami(p) ? 20 : 0) + (r.y1 || 0) / 500; }; k.sort((a, b) => nota(a) - nota(b)); delete s.p[k[0]]; };

// joga a partida inteira sem tela, com as mesmas regras e a mesma cabeça dos dois lados
BJ.auto = (G, p, j) => {
  if (j.k === 'r') { let n = 0; while (!j.fim && n++ < 60) { const q = j.vz, d = BJ.pensaR(j, q, p); BJ.jogaR(j, q, d.c, d.finge); } const [a, b] = BJ.placarR(j); return a > b ? 0 : b > a ? 1 : 2; }
  const P1 = perfil(p), r = ler(G, p.id); let n = 0;
  while (BJ.acabou(j) < 0 && n++ < 900) { if (j.fm) { j.correu = null; dar(j, p); continue; } const q = vezDe(j); BJ.aplica(j, q, BJ.pensa(j, q, q ? P1 : NEUTRO, r)); }
  const w = BJ.acabou(j); return w < 0 ? (j.t[0] >= j.t[1] ? 0 : 1) : w;
};
BJ.resumo = (G, p, o = {}) => {
  const lu = BJ.lugar(G, p), cr = BJ.crianca(p), j = cr ? BJ.novaR(p, { lu, ap: o.ap }) : nova(p, { lu, ap: o.ap, a: o.a, mn: BJ.deMinas(p) && (reg(G, p.id).m || 1) === 1 }), w = BJ.auto(G, p, j), f = BJ.termina(G, p, j, w);
  return { t: [f.t, f.ap].filter(Boolean).join(' '), icon: '🃏', c: w === 0 ? 'good' : '', nolog: true, keep: true };
};

// ---------- o que volta: a pergunta de anos atrás ----------
const plural = v => ({ 'ás': 'ases', seis: v, dois: v, 'três': v }[v] || v + 's');
BJ.lista = L => { const m = {}; for (const c of L.slice().sort((a, b) => a - b)) { const v = VNOME[c >> 2]; m[v] = (m[v] || 0) + 1; } const k = Object.keys(m).map(v => (m[v] === 1 ? (v === 'dama' ? 'uma ' : 'um ') + v : (m[v] === 3 ? 'três ' : v === 'dama' ? 'duas ' : 'dois ') + plural(v))); return k.length > 1 ? k.slice(0, -1).join(', ') + ' e ' + k[k.length - 1] : k[0]; };
BJ.vnome = v => ({ 3: 'truco', 6: 'seis', 9: 'nove', 12: 'doze' }[v] || 'truco');
BJ.pergunta = (G, p) => { const r = ler(G, p.id); if (!r || BJ.crianca(p) || alz(G, p)) return null; if (r.q && !r.q[4] && G.year - (r.q[3] || r.q[0]) >= 8) return { k: 'q', d: r.q }; if (r.r && G.year - r.r[0] >= 8 && G.me.age >= 14) return { k: 'r', d: r.r }; return null; };

// ---------- os anos: quem morre com a caderneta aberta, a partida que ficou no meio, o herdeiro ----------
B.on('afterYear', G => {
  const s = G.bj; if (!s || !s.p || G.dead) return;
  if (s.j) { const p = BJ.gente(s.j.p); if (!p || !p.alive) { const r = reg(G, s.j.p); if (s.j.k !== 'r' && s.j.t[0] + s.j.t[1] > 0) r.x = [s.j.t[0], s.j.t[1], vezDe(s.j)]; delete s.j; } }
  if (s.ld === G.year) return;
  const q = G.npcs.find(p => !p.alive && p.deathYear === G.year && s.p[p.id] && s.p[p.id].v + s.p[p.id].d >= 3 && !s.p[p.id].e); if (!q || !B.cor) return;
  const r = s.p[q.id]; r.e = 1; s.ld = G.year; B.cor({ k: 'bj_luto', p: 4, fn: () => tx(novo(r.v > r.d ? X.LUTO.v : r.v < r.d ? X.LUTO.d : X.LUTO.e), q, { a: Math.max(r.v, r.d), b: Math.min(r.v, r.d), y: r.y1, lu: onde((r.u || [])[2], q), dif: ['', 'uma', 'duas'][Math.abs(r.v - r.d)] || Math.abs(r.v - r.d) }) });
}, 70);
B.on('newLife', (G, legado, old) => {
  if (!legado || !old || old === G || !old.bj) return; const o = old.bj, s = st(G), L = [];
  if (o.d) s.d = o.d.slice();
  const eu = Object.keys(o.p || {}).map(id => ({ id, r: o.p[id], p: old.npcs.find(x => x.id === id) })).filter(x => x.p);
  const pai = G.npcs.find(p => !p.alive && (p.rel === 'mae' || p.rel === 'pai') && p.first === old.me.first), meu = eu.find(x => x.p.first === G.me.first && ['filho', 'neto', 'enteado'].includes(x.p.rel));
  if (pai && meu) { const r = meu.r, n = s.p[pai.id] = { v: r.d, d: r.v, y0: r.y0, y1: r.y1, e: 1 }; if (r.u) n.u = [r.u[1], r.u[0], r.u[2]]; if (r.k) n.k = 1; if (r.f) n.f = r.f; if (r.q) { n.r = r.q.slice(0, 3); n.s = 1; } }
  for (const x of eu.filter(x => x !== meu).sort((a, b) => b.r.v + b.r.d - a.r.v - a.r.d).slice(0, 6)) { const vivo = G.npcs.find(p => p.id === x.id); L.push([x.p.first, x.r.v, x.r.d, x.r.n != null ? x.r.n : -1, vivo ? x.id : '', x.r.n != null && x.r.n === BJ.cacoete(x.p) ? 1 : 0]); }
  if (L.length) s.h = { n: old.me.first, g: old.me.g, y: old.year, l: L };
}, 62);

// ---------- entradas: a ficha da pessoa, uma linha em ações, a cela, o convite ----------
const LIGA = () => !simula() && !!BJ.podeTela && BJ.podeTela() && !(B.m3 && B.m3.off && B.m3.off());
const chama = BJ.chama = p => () => { if (LIGA()) { BJ.mesa(p); return; } UI().act(() => BJ.resumo(B.G, p)); };
BJ.nomeJ = p => (BJ.crianca(p) ? 'Jogar rouba-monte' : 'Jogar um truco');
const sub = (G, p) => { const r = ler(G, p.id), j = G.bj && G.bj.j; if (j && j.p === p.id) return j.k === 'r' || !(j.t[0] + j.t[1]) ? 'A partida ficou na mesa' : `A partida parou em ${j.t[0]} a ${j.t[1]}`; return r && r.v + r.d ? cap(BJ.placar(r, p)) : BJ.crianca(p) ? 'Carta igual leva o monte' : 'Valendo a louça'; };
B.addMenu('person', { id: 'bj_pessoa', order: 9, min: 5, cond: (G, p) => !!p && p.rel !== 'pet' && (BJ.pode(p) || (!!ler(G, p.id) && ler(G, p.id).v + ler(G, p.id).d > 0)), item: (G, p) => (BJ.pode(p) ? { icon: '🃏', t: BJ.nomeJ(p), s: sub(G, p), go: true, fn: chama(p) } : { icon: '📓', t: 'A caderneta', s: cap(BJ.placar(ler(G, p.id), p)), go: true, fn: () => UI().push(BJ.vPagina(p.id)) }) });
const ORD = { avo: 9, conjuge: 8, mae: 7, pai: 7, irmao: 6, filho: 6, neto: 6, melhoramigo: 5, sogro: 4, primo: 4, tio: 4, amigo: 3, namorado: 8, noivo: 8, cunhado: 3, colega: 2, chefe: 1 };
BJ.turma = G => { const L = (G.prison ? cela(G).map(daCela) : G.npcs.filter(p => ORD[p.rel] || ler(G, p.id))).filter(BJ.pode), pt = p => { const r = ler(G, p.id); return (r ? 20 + Math.min(20, r.v + r.d) + (G.year - (r.y1 || 0) < 3 ? 5 : 0) : 0) + (ORD[p.rel] || 0) * 2 + (p.bond || 0) / 40; }; return L.sort((a, b) => pt(b) - pt(a)); };
BJ.vMenu = () => {
  const G = B.G, L = BJ.turma(G), s = G.bj || {}, it = [], j = s.j, pj = j && BJ.gente(j.p), pags = s.p ? Object.keys(s.p).filter(id => s.p[id].v + s.p[id].d > 0) : [];
  if (pj && BJ.pode(pj)) it.push({ av: pj, t: `Voltar para a mesa com ${N(pj)}`, s: sub(G, pj), hot: true, go: true, fn: chama(pj) });
  if (L.length) it.push({ h: 'Quem está por perto' }, ...L.filter(p => p !== pj).slice(0, 12).map(p => ({ av: p, t: N(p), s: [p.rel === 'cela' ? 'Divide a cela' : B.relName(p), ler(G, p.id) && ler(G, p.id).v + ler(G, p.id).d ? sub(G, p) : BJ.crianca(p) ? 'rouba-monte' : ''].filter(Boolean).join(' · '), go: true, fn: chama(p) })));
  else it.push({ empty: G.prison ? 'Ninguém na cela quer jogar agora.' : 'Ninguém por perto para dividir a mesa. O baralho espera na gaveta.' });
  if (pags.length || s.h) it.push({ h: 'A gaveta' }, { icon: '📓', t: 'A caderneta', s: pags.length ? `${pags.length === 1 ? 'Uma página' : pags.length + ' páginas'}, um placar para cada pessoa` : `Era ${s.h.g === 'f' ? 'da sua mãe' : 'do seu pai'}`, go: true, fn: () => UI().push(BJ.vCaderneta) });
  return { title: 'Baralho na mesa', items: it };
};
B.addMenu('acts', { id: 'bj_menu', order: 45, min: 5, prison: true, grupo: 'gente', busca: 'truco baralho carta cartas jogar rouba monte caderneta avo blefe', cond: G => !B.away() && (!G.prison || cela(G).length > 0), item: G => { const s = G.bj, j = s && s.j, p = j && BJ.gente(j.p), n = s && s.p ? Object.values(s.p).reduce((t, r) => t + r.v + r.d, 0) : 0; return { icon: '🃏', t: 'Baralho na mesa', s: p && p.alive ? `${N(p)} está esperando você jogar` : n ? `${n === 1 ? 'Uma partida' : n + ' partidas'} na caderneta` : G.me.age < 10 ? 'Rouba-monte com quem estiver em casa' : 'Truco com a sua gente', go: true, fn: () => UI().push(BJ.vMenu) }; } });

const mestre = G => { const L = G.npcs.filter(p => ['avo', 'pai', 'mae', 'tio', 'padrasto'].includes(p.rel) && BJ.pode(p) && p.age >= 30 && (p.bond || 0) >= 40 && !alz(G, p)); return L.length ? B.pickW(L, p => (p.rel === 'avo' ? 5 : p.rel === 'tio' ? 2 : 1)) : null; };
// a mesa só abre depois que a pessoa leu o resultado e fechou a janela
const espera = (G, p) => setTimeout(() => { if (B.G !== G || G.dead || !BJ.pode(p)) return; if (UI().modalOpen()) espera(G, p); else BJ.mesa(p); }, 250);
B.ev({ id: 'bj_convite', min: 10, max: 15, p: 0.09, icon: '🃏', dx: 'O truco', cond: G => !G.prison && !B.away() && !(G.bj && (G.bj.pr || G.bj.c)), title: 'Senta aí',
  setup: G => { const p = mestre(G); if (!p) return null; st(G).c = 1; return { p, i: B.rand(0, X.CONVITE.length - 1) }; },
  text: (G, c) => tx(X.CONVITE[c.i], c.p),
  choices: [
    { t: 'Sentar', cls: 'primary', fx: (G, c) => { if (LIGA()) { espera(G, c.p); return { t: tx('{Quem} embaralhou de um jeito que a carta parecia líquida. “Presta atenção, que eu só explico uma vez.” Explicou quatro.', c.p) }; } return BJ.resumo(G, c.p); } },
    { t: 'Só olhar por cima do ombro', fx: (G, c) => { B.stat('int', 1); return tx('Você ficou de pé, atrás {doRot}, vendo as cartas {dele}. Depois da terceira mão, {ele} disse, sem virar: “Você respira mais forte quando a carta é boa.”', c.p); } },
    { t: 'Agora não', fx: (G, c) => tx('“O baralho não estraga”, disse {rot}, e continuou embaralhando, por via das dúvidas.', c.p) }
  ] });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'bj', de: ['acts', 'bj_menu'], tela: /^Baralho na mesa$/, ja: G => !!(G.bj && (G.bj.pr || Object.keys(G.bj.p || {}).length)), ok: G => (G.me.age < 8 || !BJ.turma(G).length ? 0 : G.me.age >= 60 ? 3 : BJ.turma(G).some(p => p.rel === 'avo') ? 3 : 1),
  t: X.DESCOBERTA.map(f => G => { const p = BJ.turma(G).find(q => q.age >= 14); return p ? tx(f, p) : ''; }) });
})();
