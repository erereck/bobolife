/* BoboLife — Passa o celular: duas pessoas, um aparelho, duas vidas que se cruzam.
   Motor próprio: NÃO usa B.G, B.save, B.saveMeta, B.log nem UI.act. A vida normal do jogador não é lida nem escrita aqui.
   Guarda tudo em localStorage 'bobolife.dois.v1' (e, se houver nuvem, num documento separado, 'bobodois').
   Os textos ficam em dois_textos.js, que carrega DEPOIS deste.

   Como funciona: V é a partida. V.f é uma fila de passos {k, ...}. PASSO[k] tem vm(V, s) (o que mostrar) e faz(V, s, i, dado) (o que muda).
   Passo com p 0 ou 1 é segredo daquela pessoa; com p null, as duas olham. Quando a fila acaba, monta() escreve o próximo capítulo. */
'use strict';
(function () {
const B = window.B;
if (!B) return;
B.sys = B.sys || {};
const T = { E: [], S: [], C: [], Q: [] };
const VV = B.sys.dois = { T };
const KEY = 'bobolife.dois.v1', META = 'bobolife.meta.v1';
const UI = () => B.ui;
const $ = id => (typeof document !== 'undefined' && document.getElementById ? document.getElementById(id) : null);
const esc = s => B.esc(String(s == null ? '' : s));
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const um = a => a[Math.floor(Math.random() * a.length)];
const mistura = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = R(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const anos = n => (n === 1 ? 'um ano' : n + ' anos');
// oito capítulos. FX: quais faixas dos textos (1 a 11, ver CAP11 em dois_textos.js) valem em cada um
const CAP = [[0, 0], [6, 9], [10, 13], [14, 17], [18, 24], [25, 33], [34, 45], [46, 60], [61, 76]];
const FX = [[0], [1], [2], [3], [4, 5], [5, 6], [7, 8], [8, 9, 10], [10, 11]];
const dentro = (c, a, b) => FX[c].some(f => f >= a && f <= b);
const CAP11 = [[0, 0], [6, 9], [10, 13], [14, 17], [18, 21], [22, 26], [27, 32], [33, 39], [40, 47], [48, 56], [57, 66], [67, 76]];
const faixas = (o, c) => FX[c].reduce((r, f) => r.concat(((o && o[f]) || []).map ? ((o && o[f]) || []).map(t => [t, f]) : [[o[f], f]]), []);
VV.CAP = CAP;

// ======================================================================
// GUARDAR
// ======================================================================
const vazio = () => ({ v: 1, cur: null, l: [], vi: [], n: 0 });
let D = null;
const dados = () => {
  if (D) return D;
  const d = B.store.get(KEY, null);
  D = d && typeof d === 'object' && Array.isArray(d.l) ? Object.assign(vazio(), d) : vazio();
  return D;
};
VV.dados = dados;
VV.cur = () => dados().cur;
let subT = 0;
const nuvem = () => { const c = B.cloud; return c && c.ready && c.db && c.base ? c.db.doc(c.base + 'bobodois') : null; };
const sobe = ja => {
  try {
    if (!nuvem()) return;
    clearTimeout(subT);
    subT = setTimeout(async () => { try { if (!dados().nu) await desce(); const n = nuvem(); if (n && dados().nu) { if (!D.ap) { const s = await n.get(), d = s && s.exists ? JSON.parse(s.data().d || 'null') : null; if (soma(d)) B.store.set(KEY, D); } await n.set({ t: Date.now(), d: JSON.stringify(dados()) }); if (D.ap) { delete D.ap; B.store.set(KEY, D); } } } catch (e) { } }, ja ? 0 : 8000);
  } catch (e) { }
};
const guarda = () => { const d = dados(); d.t = Date.now(); const ok = B.store.set(KEY, d); sobe(); return ok; };
VV.guarda = guarda;
// a nuvem só soma, e é lida antes de cada envio; a partida de lá só entra na primeira leitura (marca nu), e se não houver uma aqui.
// sem conseguir ler, também não escreve, para não apagar as histórias de outro aparelho
let lendo = null;
// junta as histórias de lá com as daqui · x: histórias que a pessoa apagou, para não voltarem
const soma = d => {
  if (!d || !Array.isArray(d.l)) return false;
  const L = dados(), x = new Set((L.x || []).concat(d.x || []).slice(-60)), tem = new Set(L.l.map(h => h.id)), antes = L.l.length, nov = d.l.filter(h => h && !tem.has(h.id) && !x.has(h.id));
  if (x.size) L.x = [...x]; L.l = L.l.filter(h => !x.has(h.id)); L.n = Math.max(L.n || 0, d.n || 0);
  if (!nov.length && L.l.length === antes) return false;
  L.l = L.l.concat(nov).sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 12); return true;
};
const desce = () => {
  if (dados().nu) { if (D.ap) sobe(true); return Promise.resolve(false); }
  const n = nuvem(); if (!n) return Promise.resolve(false);
  return lendo = lendo || (async () => {
    try {
      const s = await n.get(), d = s && s.exists ? JSON.parse(s.data().d || 'null') : null, L = dados();
      if (L.nu) return false;
      let mudou = false;
      if (d && Array.isArray(d.l)) {
        mudou = soma(d);
        if (!L.cur && d.cur) { L.cur = d.cur; mudou = true; }
      }
      L.nu = 1; B.store.set(KEY, L); return mudou;
    } catch (e) { return false; } finally { lendo = null; }
  })();
};
VV.desce = desce;
// "Apagar todos os dados" apaga também as histórias a dois, e a cópia vazia impede a nuvem de trazer de volta
if (B.store && B.store.del && !B.store.del._vv) {
  const d0 = B.store.del;
  B.store.del = function (k) { const r = d0.apply(this, arguments); if (k === META) { try { D = vazio(); D.nu = D.ap = 1; B.store.set(KEY, D); sobe(true); } catch (e) { } } return r; };
  B.store.del._vv = true;
}

// ======================================================================
// TEXTO: {X} quem lê, {Y} a outra pessoa, {A} e {B} papéis (ver o topo de dois_textos.js)
// ======================================================================
const PREP = { o: ['o ', 'a '], O: ['O ', 'A '], do: ['do ', 'da '], Do: ['Do ', 'Da '], no: ['no ', 'na '], No: ['No ', 'Na '], pro: ['pro ', 'pra '], Pro: ['Pro ', 'Pra '], ao: ['ao ', 'à '], pelo: ['pelo ', 'pela '], com: ['com o ', 'com a '] };
const PRON = { ele: ['ele', 'ela'], Ele: ['Ele', 'Ela'], dele: ['dele', 'dela'], Dele: ['Dele', 'Dela'], nele: ['nele', 'nela'], lo: ['lo', 'la'] };
const duas = V => V.p[0].g === 'f' && V.p[1].g === 'f';
// duas mulheres: "os dois" vira "as duas", "um do outro" vira "uma da outra" (só onde o texto fala do par)
const PAR = [[/\b([Oo])s dois\b(?! (lados|braços|times))/g, (m, a) => (a === 'O' ? 'As duas' : 'as duas')], [/\b([DdNn])os dois\b/g, '$1as duas'], [/\baos dois\b/g, 'às duas'], [/\b([Nn]enhum|[Uu]m) (?=das duas)/g, '$1a '], [/\b([Cc])ada um\b/g, '$1ada uma'],
  [/\b([Uu])m(?= (?:d?o|ao|para o|apontou|ouviu|empurrou|escondeu|ligou|avisa|viu|segurando|puxou|culpou|deu para o|sabe|defende|nunca|ficou|disse|contou|começava|aprontou|deve|joga|mandou|adivinhou|de vocês)(?![a-zà-ú]))/g, '$1ma'], [/\bnenhum vai\b/g, 'nenhuma vai'], [/\b(d?|n?)o outro\b(?! (lado|cômodo|dia))/g, '$1a outra'], [/\bO outro\b(?! (lado|cômodo|dia))/g, 'A outra'], [/\bao outro\b/g, 'à outra'],
  [/\b([Vv])ocês dois\b/g, '$1ocês duas'], [/\bjuntos\b/g, 'juntas'], [/\bsérios\b/g, 'sérias'], [/\bcomovidos\b/g, 'comovidas'], [/\bcasados\b/g, 'casadas'], [/\bo primeiro a\b/g, 'a primeira a'], [/só ele sabia/g, 'só ela sabia']];
const fem = s => PAR.reduce((t, [a, b]) => t.replace(a, b), s);
const tx = (V, q, s, e) => {
  e = e || {};
  if ((q == null || e.d) && !e.cru && duas(V)) s = fem(String(s));
  const quem = r => {
    const A = e.A == null ? q : e.A, Bq = e.B == null ? (A == null ? null : 1 - A) : e.B, X = q == null ? A : q, Y = q == null ? Bq : 1 - q;
    if (r === 'X') return V.p[X]; if (r === 'Y') return V.p[Y];
    if (r === 'A') return V.p[A]; if (r === 'B') return V.p[Bq];
    if (r === 'P') return V.p[X].am || { n: 'alguém', g: 'm' };
    if (r === 'Q') return V.p[Y].am || { n: 'alguém', g: 'm' };
    if (r === 'C') return { n: V.caio, g: 'm' };
    if (r === 'K') return e.K || V.p[X].fi || { n: 'a criança', g: 'f' };
    return null;
  };
  const eu = q == null ? (e.A == null ? 0 : e.A) : q, ou = q == null ? (e.B == null ? 1 - eu : e.B) : 1 - q;
  const mae = (l, pr) => { const irm = V.rel === 'irmaos', m = irm ? 'a mãe de vocês' : l === 'M' ? 'a sua mãe' : 'a mãe ' + PREP.do[V.p[ou].g === 'f' ? 1 : 0] + V.p[ou].n; return pr === 'A' ? m.replace(/^a/, 'A') : pr === 'da' ? 'd' + m : pr === 'pra' ? 'pr' + m : m; };
  return String(s).replace(/\{([^{}]+)\}/g, (t, k) => {
    if (e[k] != null && typeof e[k] !== 'object' && !/^[AB]$/.test(k)) return e[k];
    let m;
    if (k.includes('|')) {
      m = /^([XYABPQK2]):(.*)$/.exec(k);
      const [a, b] = (m ? m[2] : k).split('|');
      if (m && m[1] === '2') return duas(V) ? b : a;
      return (m ? quem(m[1]) : V.p[eu]).g === 'f' ? b : a;
    }
    if (/^[XYABPQCK]$/.test(k)) return quem(k).n;
    if ((m = /^(a|A|da|pra)(M|N)$/.exec(k))) return mae(m[2], m[1]);
    if ((m = /^([A-Za-z]+)([XYABPQCK])$/.exec(k))) { const p = quem(m[2]), f = p.g === 'f' ? 1 : 0; if (PREP[m[1]]) return PREP[m[1]][f] + p.n; if (PRON[m[1]]) return PRON[m[1]][f]; }
    if (k === 'pet') return V.pet ? V.pet.n : 'o cachorro';
    if (k === 'cid') return V.cid;
    if (k === 'data') return V.data;
    if (k === 'df') return V.df;
    if (k === 'hb') return String(12 + V.df).padStart(2, '0');
    if (k === 'jeito') return T.jeito[(V.p[eu].am || {}).j || 0];
    return t;
  });
};
VV.tx = tx;

// efeitos: "f3 Yb-2 l5 #lig3 +marca=valor". Sem dono: quem lê (nos segredos) ou os dois (nas cruzadas)
const ef = (V, q, s, e) => {
  e = e || {};
  String(s || '').split(/\s+/).filter(Boolean).forEach(w => {
    let m = /^([XYAB]?)([fbs])(-?\d+)$/.exec(w);
    const donos = r => (r === 'A' ? [e.A] : r === 'B' ? [e.B] : r === 'X' ? [q] : r === 'Y' ? [1 - q] : q == null ? [0, 1] : [q]);
    if (m) { donos(m[1]).forEach(i => { const p = V.p[i], k = { f: 'fe', b: 'bo', s: 'sa' }[m[2]]; p[k] = lim(p[k] + (+m[3]), 0, 100); }); return; }
    if ((m = /^l(-?\d+)$/.exec(w))) { const n = +m[1]; V.laco = lim(V.laco + (n > 0 && V.laco > 60 ? n * 0.55 : n), 0, 100); return; }
    if ((m = /^([XYAB]?)#([a-z]+)(\d+)$/.exec(w))) { donos(m[1]).forEach(i => { V.p[i].ct[m[2]] = (V.p[i].ct[m[2]] || 0) + (+m[3]); }); return; }
    if ((m = /^\+([a-z]+)(?:=(\w+))?$/.exec(w))) marca(V, q, m[1], m[2] || 1, e);
  });
};
const marca = (V, q, k, v, e) => {
  if (k === 'pet') { if (v !== '3') V.pet = { n: um(T.pets), d: v === 'A' ? e.A : v === 'B' ? e.B : 2 }; return; }
  if (k === 'pote') { V.pot = V.pot || { a: q }; V.pot.k = v; V.pot.com = v === 'vai' ? 1 - V.pot.a : v === 'la' ? 1 - q : q; return; }
  if (k === 'acha') { const a = 1 - q; V.p[a].am = pessoa(V, Math.random() < 0.5 ? 'f' : 'm'); V.p[a].am.c = 0; return; }
  V.fl[k] = v;
};

// ======================================================================
// NASCER
// ======================================================================
const nome = (g, fora) => { let n = ''; for (let i = 0; i < 40; i++) { n = B.firstName ? B.firstName(g, 'BR') : um(g === 'f' ? ['Ana', 'Lia'] : ['Rui', 'Davi']); if (!fora.includes(n)) break; } return n; };
VV.nome = nome;
const pessoa = (V, g) => ({ n: nome(g, [V.p[0].n, V.p[1].n, V.caio, 'Dirce'].concat(V.p.map(p => (p.am ? p.am.n : '')))), g, j: R(0, T.jeito.length - 1), c: 0 });
const limpa = s => String(s || '').replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
VV.nova = o => {
  const ps = [0, 1].map(i => { const x = (o.p && o.p[i]) || {}, g = x.g === 'f' ? 'f' : 'm'; return { n: limpa(x.n) || nome(g, []), g, av: x.av || B.avGen(), fe: 60, bo: 30, sa: R(62, 78), tr: null, am: null, fi: null, ap: '', mk: [], ct: { men: 0, cai: 0, bem: 0, mal: 0, due: 0, acu: 0, lig: 0, atr: 0, cho: 0 }, prox: [] }; });
  if (ps[0].n.toLowerCase() === ps[1].n.toLowerCase()) ps[1].n = (ps[1].g === 'f' ? 'Outra ' : 'Outro ') + ps[1].n;
  const rel = ['amigos', 'irmaos', 'rivais'].includes(o.rel) ? o.rel : 'amigos';
  const fem = n => ps.some(p => p.n.toLowerCase().endsWith(n.toLowerCase()));
  const d = R(1, 28), V = {
    v: 1, rel, rom: rel !== 'irmaos' && !!o.rom, cid: o.cid || um(B.COUNTRIES.BR.cities), data: (d === 1 ? '1º' : d) + ' de ' + um(MES), p: ps, pr: 0, df: R(3, 41), ini: R(0, 1),
    laco: rel === 'rivais' ? 28 : 52, cap: 0, quem: null, f: [], r: [null, null], r2: [null, null], u: {}, fl: {}, cas: 0, seg: [], carta: ['', ''], pv: [null, null], pet: null, pot: null, pts: [0, 0],
    caio: ['Caio', 'Dudu', 'Beto'].find(n => !fem(n)), met: R(0, T.metade.length - 1), nm: null, fim: null, esp: [], pre: [], t0: Date.now()
  };
  V.f = [{ k: 'berco' }, { k: 'duelo', d: 'nasce' }];
  return V;
};
const idade = (V, q) => { const f = V.fim; if (f) return f.a === q ? f.ia : f.ib && V.f[0] && ['banco', 'segs', 'placar', 'fim', 'morre2'].includes(V.f[0].k) ? f.ib : f.ia; const c = CAP[V.cap] || CAP[1]; return V.cap ? Math.round((c[0] + c[1]) / 2) : 0; };
VV.idade = idade;
const mi = s => s.charAt(0).toLowerCase() + s.slice(1);
const jb = (V, q) => { const p = V.p[q], j = p.tr && T.J.find(x => x.id === p.tr); return j ? j.n[p.g === 'f' ? 1 : 0] : ''; };
VV.jb = jb;
const boneco = (V, q, o) => {
  const p = V.p[q], a = o && o.age != null ? o.age : idade(V, q), av = Object.assign({}, p.av, { x: Object.assign({ v: 1 }, (p.av && p.av.x) || {}, { r: 'tee', k: q ? 4 : 0 }) });
  return B.avatar({ id: 'vv' + q, first: p.n, g: p.g, av, age: a, hap: p.fe, bond: o && o.bond != null ? o.bond : lim(p.fe, 30, 100), alive: true }, { plain: true });
};
const cara = (V, q, o) => { try { return boneco(V, q, o); } catch (e) { return ''; } };

// ======================================================================
// ESCOLHER CENAS (sem repetir na partida e, se der, nem na partida seguinte)
// ======================================================================
const serve = (V, x, q) => { if (V.u[x.id]) return false; if (x.re && !(x.re === 'casal' ? V.cas : V.rel === x.re && !V.cas)) return false; try { return !x.se || !!x.se(V, q); } catch (e) { return false; } };
const usa = (V, x) => { V.u[x.id] = 1; const d = dados(); d.vi = d.vi.filter(i => i !== x.id).concat(x.id).slice(-70); return x; };
const acha = (V, L, c, q) => {
  const ok = L.filter(x => dentro(c, x.c[0], x.c[1]) && serve(V, x, q)); if (!ok.length) return null;
  const vi = dados().vi, peso = x => (vi.includes(x.id) ? 0 : 4) + (x.re ? 3 : 0) + (dentro(c + 1 < CAP.length ? c + 1 : c, x.c[0], x.c[1]) ? 0 : 2) + Math.random() * 3;
  return usa(V, ok.map(x => [peso(x), x]).sort((a, b) => b[0] - a[0])[0][1]);
};
const por = (L, id) => L.find(x => x.id === id);

// as linhas dos anos: primeiro o que o outro fez, depois trabalho, casa, e o resto da vida
const linhas = (V, q, c, prim) => {
  const p = V.p[q], L = p.prox.splice(0, 2).map(t => ({ t, v: 1 })), mx = 2;
  const bota = (a, ch, d) => {
    if (!a || L.length >= mx || (ch != null && Math.random() > ch)) return;
    const k = a.map(t => (Array.isArray(t) ? t : [t, 0])).filter(t => !V.u['§' + t[0].slice(0, 26)]); if (!k.length) return;
    const [t, f] = um(k); V.u['§' + t.slice(0, 26)] = 1; L.push({ t: tx(V, q, t, { d }), f });
  };
  const j = p.tr && T.J.find(x => x.id === p.tr);
  if (prim && !V.cas) bota(faixas(T.Nrel[V.rel], c), 1, 1);
  if (j && c >= 5) bota(j.l[[0, 0, 1, 2][c - 5]], c === 6 ? 0.6 : 1);
  if (V.pet && (c === 5 || c === 6) && (V.pet.d === 2 || V.pet.d === q)) bota(T.pet[c + 1], 0.8);
  if (p.fi && c >= 7) bota(faixas(T.filho, c).filter(t => !V.cas || !/tio\|tia|“\{Y\}”/.test(t[0])), 0.8);
  if (V.cas && c >= 5) bota(T.casal, 0.85, 1); else if (p.am && p.am.c && c >= 7) bota(T.par, 0.6);
  while (L.length < mx) { const n = L.length; bota(faixas(T.N, c), 1, 1); if (L.length === n) break; }
  // cada linha cai numa idade que combina com a faixa dela, sem repetir
  const [a, b] = CAP[c], us = [];
  L.forEach(l => { const g = l.f ? CAP11[l.f] : [a, b], lo = Math.max(a, g[0]), hi = Math.min(b, g[1]); let n = R(lo, hi); for (let i = 0; i < 30 && us.includes(n); i++) n = R(lo, hi); us.push(n); l.a = n; delete l.f; });
  return L.sort((x, y) => x.a - y.a);
};

// ======================================================================
// O CAPÍTULO
// ======================================================================
const duelo = (V, ids) => { const L = ids.filter(d => !V.u['d_' + d]); if (!L.length) return null; const d = um(L); V.u['d_' + d] = 1; return { k: 'duelo', d }; };
const monta = V => {
  if (V.cap >= CAP.length - 1) return ofim(V);
  const c = ++V.cap, X = (V.ini + c) % 2, Y = 1 - X, F = [{ k: 'cap', q: X }], tu = [[], []], co = [];
  V.r = [null, null]; V.r2 = [null, null];
  V.p.forEach(p => { if (c >= 3) { p.ct.lig += R(9, 160); p.ct.atr += R(2, 70); p.ct.cho += R(0, 3); } p.sa = lim(p.sa - (c > 5 ? R(3, 9) : R(0, 3)), 5, 100); });
  const cada = f => [X, Y].forEach(q => { const s = f(q); if (s) tu[q].push(s); });
  const cena = q => { const e = acha(V, T.E, c, q); if (e) tu[q].push({ k: 'cena', q, id: e.id }); };
  const sobre = (q, id) => { const s = id ? usa(V, por(T.S, id)) : acha(V, T.S, c, q); if (s) tu[q].push({ k: 'sobre', q, id: s.id }); };
  let cz = null, vt = null;
  const cruza = id => { const x = id ? por(T.C, id) : null; cz = x && serve(V, x) ? usa(V, x) : acha(V, T.C, c); };
  const L4 = mistura(T.apelidos), LV = mistura(T.votos);
  if (c === 2) { cada(q => ({ k: 'apel', q, L: L4.splice(0, 4) })); co.push({ k: 'apelR' }, { k: 'colar' }); }
  if (c === 3) { cada(q => ({ k: 'carta', q })); cada(q => ({ k: 'preve', q, L: mistura(T.J.filter(j => !V.pre.includes(j.id))).slice(0, 4).map(j => { V.pre.push(j.id); return j.id; }) })); }
  if (c === 4) { cada(q => { const pv = V.pv[1 - q], L = mistura([pv].concat(mistura(T.J.filter(j => j.id !== pv && j.id !== V.pv[q])).slice(q ? 0 : 2, q ? 2 : 4).map(j => j.id)).filter(Boolean)); return { k: 'carr', q, L }; }); co.push({ k: 'carrR' }); }
  if (c === 5 && V.cas) { cada(q => ({ k: 'votos', q, L: LV.splice(0, 3) })); co.push({ k: 'votosR' }); }
  if (c === 5 && !V.cas) cada(q => { const g = Math.random() < 0.5 ? 'f' : 'm', a = pessoa(V, g), b = pessoa(V, g === 'f' ? 'm' : 'f'); if (b.j === a.j) b.j = (a.j + 1) % T.jeito.length; return { k: 'amor', q, a, b }; });
  if (c === 6 && V.cas) { const g = Math.random() < 0.5 ? 'f' : 'm', L = mistura(T.nomes[g]); cada(q => ({ k: 'bebeC', q, g, L: L.splice(0, 3) })); co.push({ k: 'bebeCR', g }); }
  if (c === 6 && !V.cas) {
    cada(q => ({ k: 'bebe', q }));
    // um brinde por partida: os dois casam, mas o discurso é de um só
    const bq = V.p[1 - Y].am ? Y : V.p[1 - X].am ? X : null;
    if (bq != null) { tu[bq].push({ k: 'brinde', q: bq, L: mistura(T.brinde.o.map((_, i) => i)).slice(0, 3) }); co.push({ k: 'brindeR', q: bq }); }
    V.p.forEach(p => { if (p.am) p.am.c = 1; });
  }
  const cara5 = Math.random() < 0.5;
  // no 6 sem casal já tem filho, brinde e nome: a cena fica para o casal
  if (c !== 6 || V.cas || !co.length) cena(X);
  const kk = V.cas ? 'c' : '';
  if (c === 1 || c === 4 || ((c === 2 || c === 8) && cara5)) sobre(Y);
  if (c === 5) { sobre(Y, 'pote1' + kk); V.pot = { a: Y, k: 'meu', com: Y }; }
  if (c === 7 && V.pot) { if (V.pot.k === 'vai') sobre(X, 'pote3' + kk); else sobre(1 - V.pot.a, 'pote2' + kk); }
  if (c === 4 && V.rom) { cada(q => ({ k: 'rom', q })); co.push({ k: 'romR' }); }
  else if (c === 4 || (c === 5 && V.rom && cara5)) cruza(Math.random() < 0.75 ? (V.cas ? 'gato' : 'cachorro') : null);
  else if ((c === 2 && !cara5) || (c === 5 && cara5) || (c === 7 && cara5)) vt = acha(V, T.Q, c);
  else if (c === 8) cruza(um(['foto', 'volante', 'rua', V.cas ? null : 'rua', null]));
  else if (c !== 2 && c !== 5 && ((c !== 3 && (c !== 6 || V.cas || !co.length)) || cara5)) cruza();
  if (cz) { cada(q => ({ k: 'cruz', q, id: cz.id })); co.push({ k: 'cruzR', id: cz.id }); }
  if (vt) { cada(q => ({ k: 'voto', q, id: vt.id })); co.push({ k: 'votoR', id: vt.id }); }
  const riv = V.rel === 'rivais', dd = { 3: cz ? null : ['controle', 'coberta', 'coxinha'], 5: ['sofa', 'geladeira'], 7: ['panela', 'balao', 'ovo', 'foto'] }[c] || (riv && { 2: ['controle', 'coberta'], 8: ['senha', 'ovo'] }[c]);
  const dl = dd && duelo(V, dd);
  F.push({ k: 'anos', q: X, L: linhas(V, X, c, true) }, ...tu[X], { k: 'anos', q: Y, L: linhas(V, Y, c, false) }, ...tu[Y]);
  F.push(...co); if (dl) F.push(dl);
  if (c === CAP.length - 1) F.push({ k: 'retrato' });
  V.f = F;
};
const segredo = (V, a, k, t) => V.seg.push({ a, k, t, y: V.cap ? R(CAP[V.cap][0], CAP[V.cap][1]) : 0 });

// ======================================================================
// PASSOS
// ======================================================================
const PASSO = {};
const sai = V => { V.f.shift(); };
const troca = (V, ...s) => { V.f.splice(0, 1, ...s); };
const depois = (V, k, s) => { const i = V.f.findIndex(x => x.k === k); if (i < 0) V.f.push(s); else V.f.splice(i, 0, s); };
const OK = [{ t: 'Continuar', c: 'pri' }];

PASSO.berco = { vm: V => ({ p: null, i: '👶', av: [0, 1], age: 0, h: 'O mesmo dia', x: tx(V, null, T.nasce[V.rel], { A: 0, B: 1 }), ops: OK }), faz: sai };
PASSO.nasceu = { vm: V => ({ p: null, av: [0, 1], age: 0, h: tx(V, null, '{A} chegou primeiro', { A: V.pr }), x: tx(V, null, T.nasceu[V.rel], { A: V.pr }), ops: OK }), faz: sai };

const CAIO = [0, 1, 2, 3, 4, 5, 7, [8, 9, 10], 11];
PASSO.cap = {
  vm: (V, s) => {
    const c = V.cap, e = { ic: CAP[8][0] + 11 }, k = CAIO[c], L = [T.Caio[Array.isArray(k) ? (s.kc = s.kc || um(k)) : k], T.Dirce[c]].filter(Boolean).map(t => tx(V, null, t, e));
    if (V.pet && c === 7) L[0] = tx(V, null, T.petF); 
    return { p: null, cls: 'cap', mini: L.length > 1, tag: 'Capítulo ' + c + ' de ' + (CAP.length - 1), av: c < 2 ? [0, 1] : null, ret: c < 2 ? null : cartoes(V), laco: c < 2 ? null : nivel(V), lt: c < 2 ? '' : tx(V, null, T.laco[V.cas ? 'casal' : V.rel][nivel(V)]), pl: c > 1 && V.rel === 'rivais' ? V.pts : null, h: tx(V, null, T.caps[c]), sub: 'dos ' + CAP[c][0] + ' aos ' + CAP[c][1] + ' anos', L: L.map(t => ({ t })), nota: L.length > 1 ? '' : tx(V, s.q, c === 1 ? T.primeira : c === 2 ? T.parar : um2(V, T.espera)), ops: [{ t: 'Sou ' + tx(V, s.q, '{oX}'), c: 'q' + s.q }] };
  },
  faz: (V, s) => { V.quem = s.q; sai(V); }
};
// frase fixa por passo, para não mudar a cada desenho da tela
const um2 = (V, L) => { const s = V.f[0]; if (s.fr == null || s.fr >= L.length) { const liv = L.map((_, i) => i).filter(i => !V.esp.includes(i)); s.fr = um(liv.length ? liv : L.map((_, i) => i)); V.esp = V.esp.concat(s.fr).slice(-16); } return L[s.fr]; };

PASSO.anos = { vm: (V, s) => ({ p: s.q, tag: 'Os seus anos', av: [s.q], h: 'Dos ' + CAP[V.cap][0] + ' aos ' + CAP[V.cap][1], L: s.L, ops: OK }), faz: sai };

PASSO.cena = {
  vm: (V, s) => { const e = por(T.E, s.id); return { p: s.q, i: e.i, tag: 'Só você viu', h: tx(V, s.q, e.t), x: tx(V, s.q, e.x), ops: e.o.map(o => ({ t: tx(V, s.q, o[0]) })) }; },
  faz: (V, s, i) => { const o = por(T.E, s.id).o[i]; ef(V, s.q, o[1]); troca(V, { k: 'cenaR', q: s.q, id: s.id, o: i }, { k: 'conta', q: s.q, id: s.id, o: i, M: mistura([0, 1, 2]).slice(0, 2) }); }
};
PASSO.cenaR = { vm: (V, s) => { const e = por(T.E, s.id); return { p: s.q, i: e.i, h: tx(V, s.q, e.o[s.o][0]), x: tx(V, s.q, e.o[s.o][2]), ops: OK }; }, faz: sai };
PASSO.conta = {
  vm: (V, s) => {
    const e = por(T.E, s.id);
    if (s.inv) return { p: s.q, i: '✏️', h: 'A sua mentira', x: tx(V, s.q, '{Y} vai ler: “' + e.p + '” E você respondeu…'), inp: { max: 110, ph: 'Escreve com cara de verdade' }, ops: [{ t: 'É isso que eu conto', c: 'pri', d: 1 }, { t: 'Voltar', c: 'fan' }] };
    return { p: s.q, av: [1 - s.q], tag: tx(V, s.q, '{Y} vai perguntar'), h: '“' + tx(V, s.q, e.p) + '”', x: prim(V, 'ct') ? tx(V, s.q, 'O que você responde? {EleY} vai ler e decidir se acredita. Pode mentir.') : '', ops: [{ t: tx(V, s.q, e.o[s.o][3]), s: 'a verdade' }].concat(s.M.map(m => ({ t: tx(V, s.q, e.f[m]), s: 'mentira' }))).concat([{ t: 'Inventar outra mentira', c: 'fan' }]) };
  },
  faz: (V, s, i, d) => {
    const e = por(T.E, s.id), vai = (t, m) => { sai(V); const z = { k: 'julga', q: 1 - s.q, id: s.id, o: s.o, t, m }, j = V.f.findIndex(x => !('q' in x) || COMUM[x.k]); V.f.splice(j < 0 ? V.f.length : j, 0, z); };
    if (s.inv) { if (i === 0) { const t = limpaT(d, 110); if (!t) return false; return vai(t, 1); } s.inv = 0; return; }
    if (i === 0) return vai(tx(V, s.q, e.o[s.o][3]), 0);
    if (i <= s.M.length) return vai(tx(V, s.q, e.f[s.M[i - 1]]), 1);
    s.inv = 1;
  }
};
const limpaT = (s, n) => String(s || '').replace(/[<>{}]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
const COMUM = { julga: 1, julgaR: 1, brindeR: 1, nome: 1 };

// q aqui é quem julga
PASSO.julga = {
  vm: (V, s) => { const e = por(T.E, s.id), a = 1 - s.q; return { p: null, av: [a], tag: V.p[s.q].n + ' perguntou: “' + tx(V, a, e.p) + '”', h: '“' + s.t + '”', x: tx(V, s.q, um2(V, T.jx)), ops: [{ t: 'Acredito', c: 'q' + s.q }, { t: 'Conversa!', c: 'q' + s.q + ' fo' }] }; },
  faz: (V, s, i) => {
    const a = 1 - s.q, A = V.p[a], J = V.p[s.q], e = por(T.E, s.id), vd = tx(V, a, e.o[s.o][3]), r = { k: 'julgaR', q: s.q, id: s.id, i, m: s.m, vd, pr: R(0, T.prenda.length - 1) };
    if (s.m) A.ct.men++;
    if (i === 0) { if (s.m) { J.ct.cai++; segredo(V, a, 'x', A.n + ' disse: “' + s.t.replace(/[.]$/, '') + '”. A verdade: “' + vd + '”'); } V.laco = lim(V.laco + 1, 0, 100); }
    else if (s.m) { A.fe = lim(A.fe - 4, 0, 100); V.pts[s.q]++; V.laco = lim(V.laco - 1, 0, 100); }
    else { J.ct.acu++; J.fe = lim(J.fe - 3, 0, 100); A.fe = lim(A.fe + 4, 0, 100); V.pts[a]++; V.laco = lim(V.laco - 1, 0, 100); }
    const usados = V.fl.pr || []; if (usados.includes(r.pr)) { const l = T.prenda.map((_, z) => z).filter(z => !usados.includes(z)); if (l.length) r.pr = um(l); } V.fl.pr = usados.concat(r.pr).slice(-9);
    troca(V, r);
  }
};
PASSO.julgaR = {
  vm: (V, s) => {
    const a = 1 - s.q, e = { A: a, B: s.q };
    if (s.i === 0) return { p: null, i: '🤝', h: tx(V, null, 'Acreditado'), x: tx(V, null, um2(V, T.acr), e), ops: OK };
    if (s.m) return { p: null, cls: 'mau', av: [a], bond: 15, h: um2(V, T.pego), x: '“' + s.vd + '”', sub: tx(V, null, 'A verdade, segundo {oA}:', e), pr: tx(V, null, '{A}, a sua pena: ' + T.prenda[s.pr] + '.', e), ops: [{ t: 'Pena cumprida', c: 'pri' }] };
    return { p: null, cls: 'bom', av: [a], bond: 95, h: 'Era verdade', x: tx(V, null, um2(V, T.eraV), e), pr: tx(V, null, '{A}, a sua pena: ' + T.prenda[s.pr] + '.', { A: s.q, B: a }), ops: [{ t: 'Pena cumprida', c: 'pri' }] };
  }, faz: sai
};

PASSO.sobre = {
  vm: (V, s) => { const e = por(T.S, s.id); return { p: s.q, i: e.i, tag: tx(V, s.q, 'Sobre {oY}. {EleY} não vai saber'), h: tx(V, s.q, e.t), x: tx(V, s.q, V.rel === 'irmaos' && e.irm ? e.irm : e.x), ops: e.o.map(o => ({ t: tx(V, s.q, o[0]) })) }; },
  faz: (V, s, i) => {
    const o = por(T.S, s.id).o[i], y = 1 - s.q;
    ef(V, s.q, o[1]); if (o[3]) V.p[y].prox.push(tx(V, y, o[3]));
    if (o[4] === 'm') { V.p[s.q].ct.mal++; segredo(V, s.q, 'm', tx(V, null, o[5], { A: s.q })); }
    if (o[4] === 'b') { V.p[s.q].ct.bem++; segredo(V, s.q, 'b', tx(V, null, o[5], { A: s.q })); }
    troca(V, { k: 'sobreR', q: s.q, id: s.id, o: i });
  }
};
PASSO.sobreR = { vm: (V, s) => { const e = por(T.S, s.id); return { p: s.q, i: e.i, h: tx(V, s.q, e.o[s.o][0]), x: tx(V, s.q, e.o[s.o][2]), ops: OK }; }, faz: sai };

// as duas respostas, viradas juntas
PASSO.cruz = {
  vm: (V, s) => { const e = por(T.C, s.id); return { p: s.q, i: e.i, tag: tx(V, s.q, '{Y} responde a mesma coisa'), h: tx(V, s.q, e.t), x: tx(V, s.q, e.x, { d: 1 }), ops: e.o.map(o => ({ t: tx(V, s.q, o, { d: 1 }) })) }; },
  faz: (V, s, i) => { V.r[s.q] = i; sai(V); }
};
PASSO.cruzR = {
  vm: (V, s) => {
    const e = por(T.C, s.id), r = V.r;
    if (!s.vir) return { p: null, i: e.i, tag: tx(V, null, '{2:Os dois|As duas} responderam'), h: tx(V, null, e.t, { A: 0 }), x: prim(V, 'vr') ? tx(V, null, T.virX) : 'Contem até três.', cartas: [null, null], ops: [{ t: 'No três, vira', c: 'pri' }] };
    const A = r[0] <= r[1] ? 0 : 1, a = Math.min(r[0], r[1]), b = Math.max(r[0], r[1]);
    return { p: null, i: e.i, cls: 'vira', h: tx(V, null, e.t, { A: 0 }), cartas: [0, 1].map(q => tx(V, q, e.o[r[q]], { d: 1 })), x: tx(V, null, e.r['' + a + b][1], { A, B: 1 - A }), ops: OK };
  },
  faz: (V, s) => {
    if (s.vir) return sai(V);
    const e = por(T.C, s.id), r = V.r, A = r[0] <= r[1] ? 0 : 1, a = Math.min(r[0], r[1]), b = Math.max(r[0], r[1]);
    ef(V, null, e.r['' + a + b][0], { A, B: 1 - A }); s.vir = 1;
  }
};

// a explicação comprida só aparece nas primeiras vezes (duas, para cada pessoa ler a sua)
const prim = (V, k) => { const s = V.f[0]; if (s.pv == null) { V.fl['x' + k] = (V.fl['x' + k] || 0) + 1; s.pv = V.fl['x' + k] <= 2 ? 1 : 0; } return !!s.pv; };
PASSO.voto = {
  vm: (V, s) => { const e = por(T.Q, s.id); return { p: s.q, i: e.i, tag: 'Voto secreto', h: tx(V, s.q, e.q, { d: 1 }), x: prim(V, 'vt') ? tx(V, s.q, T.votoX, { d: 1 }) : tx(V, s.q, '{Y} também vota.'), ops: [{ t: tx(V, s.q, '{Y}'), c: 'q' + (1 - s.q) }, { t: 'Eu', c: 'q' + s.q }] }; },
  faz: (V, s, i) => { V.r[s.q] = i ? s.q : 1 - s.q; sai(V); }
};
PASSO.votoR = {
  vm: (V, s) => {
    const e = por(T.Q, s.id);
    if (!s.vir) return { p: null, i: e.i, h: tx(V, null, e.q), x: prim(V, 'vr') ? tx(V, null, T.virX) : 'Contem até três.', cartas: [null, null], ops: [{ t: 'No três, vira', c: 'pri' }] };
    const como = V.r[0] === V.r[1] ? 'sim' : V.r[0] === 0 ? 'eu' : 'outro';
    return { p: null, i: e.i, cls: 'vira', tag: tx(V, null, e.q), cartas: [0, 1].map(q => (V.r[q] === q ? 'Eu' : V.p[V.r[q]].n)), sub: tx(V, null, um2(V, T.Qe[como]), { A: s.a }), h: '', x: tx(V, null, e.r, { A: s.a }), ops: OK };
  },
  faz: (V, s) => { if (s.vir) return sai(V); const e = por(T.Q, s.id); s.a = V.r[0] === V.r[1] ? V.r[0] : R(0, 1); ef(V, null, e.fx, { A: s.a, B: 1 - s.a }); V.p[s.a].mk.push(tx(V, null, e.mk, { A: s.a })); s.vir = 1; }
};

PASSO.apel = {
  vm: (V, s) => (s.inv ? { p: s.q, i: '✏️', h: 'O apelido', x: tx(V, s.q, 'Vai ficar para a vida toda. Pensa no que {eleY} merece.'), inp: { max: 16, ph: 'Apelido', l: 1 }, ops: [{ t: 'Pegou', c: 'pri', d: 1 }, { t: 'Voltar', c: 'fan' }] }
    : { p: s.q, av: [1 - s.q], tag: 'O apelido', h: tx(V, s.q, 'Como {oY} vai ser {Y:chamado|chamada}?'), x: 'Toda turma escolhe um. O seu pegou.', ops: s.L.map(t => ({ t })).concat([{ t: 'Escrever outro', c: 'fan' }]) }),
  faz: (V, s, i, d) => {
    if (s.inv) { if (i === 0) { const t = limpaT(d, 16).replace(/\n/g, ' ').trim(); if (!t) return false; V.p[1 - s.q].ap = t; return sai(V); } s.inv = 0; return; }
    if (i === s.L.length) { s.inv = 1; return; } V.p[1 - s.q].ap = s.L[i]; sai(V);
  }
};
PASSO.apelR = { vm: V => ({ p: null, av: [0, 1], tag: 'Pegou', h: '“' + V.p[0].ap + '” e “' + V.p[1].ap + '”', x: tx(V, null, V.p[0].ap.toLowerCase() === V.p[1].ap.toLowerCase() ? T.apelI : um2(V, T.apelR), { A: 0, a0: V.p[0].ap, a1: V.p[1].ap }), ops: OK }), faz: sai };
PASSO.colar = { vm: V => { const m = T.metade[V.met]; return { p: null, i: '📿', h: '“' + m[0] + '” e “' + m[1] + '”', x: tx(V, null, T.colar[V.rel], { A: 0, m0: m[0], m1: m[1], m: m[0] + m[1] }), ops: OK }; }, faz: sai };

PASSO.carta = {
  vm: (V, s) => ({ p: s.q, tag: 'Aos dezessete anos', h: T.carta.t, x: tx(V, s.q, T.carta.x[V.rel]), inp: { max: 300, ph: tx(V, s.q, '{Y},'), area: 1, chips: T.carta.ini.map(t => tx(V, s.q, t)) }, ops: [{ t: 'Fechar o envelope', c: 'pri', d: 1 }, { t: 'Não sei escrever. Me ajuda', c: 'fan' }] }),
  faz: (V, s, i, d) => { const t = limpaT(d, 300); if (i === 0) { if (t.length < 3) return false; V.carta[s.q] = t; } else { const L = T.carta.pronta[V.rel].filter(x => x !== V.fl.cp); V.fl.cp = um(L); V.carta[s.q] = tx(V, s.q, V.fl.cp); troca(V, { k: 'cartaR', q: s.q }); return; } sai(V); }
};
PASSO.cartaR = { vm: (V, s) => ({ p: s.q, i: '✉️', h: 'O que saiu', x: '“' + V.carta[s.q] + '”', ops: [{ t: 'Fechar o envelope', c: 'pri' }] }), faz: sai };

const jj = (V, q, id) => { const j = T.J.find(x => x.id === id); return j.n[V.p[q].g === 'f' ? 1 : 0]; };
PASSO.preve = {
  vm: (V, s) => ({ p: s.q, av: [1 - s.q], tag: 'Um palpite, em segredo', h: tx(V, s.q, 'O que {oY} vai ser?'), x: tx(V, s.q, 'Você dobrou o papel e guardou na meia. Um dia vocês conferem.'), ops: s.L.map(id => ({ t: T.J.find(j => j.id === id).i + ' ' + jj(V, 1 - s.q, id) })) }),
  faz: (V, s, i) => { V.pv[s.q] = s.L[i]; sai(V); }
};
PASSO.carr = {
  vm: (V, s) => ({ p: s.q, i: '💼', h: 'O que você vai fazer da vida?', x: tx(V, s.q, 'Uma dessas {oY} já adivinhou.'), ops: s.L.map(id => { const j = T.J.find(x => x.id === id); return { t: j.i + ' ' + jj(V, s.q, id), s: j.d }; }) }),
  faz: (V, s, i) => { V.p[s.q].tr = s.L[i]; sai(V); }
};
PASSO.carrR = {
  vm: V => ({ p: null, av: [0, 1], i: '', tag: 'O papel da meia', h: tx(V, null, um2(V, T.papel)), L: [0, 1].map(q => { const ok = V.pv[1 - q] === V.p[q].tr; return { q, t: tx(V, null, ok ? '{A} virou {j}. {B} tinha escrito exatamente isso. Está insuportável.' : '{A} virou {j}. No papel de {B} estava escrito “{v}”.', { A: q, j: mi(jb(V, q)), v: mi(jj(V, q, V.pv[1 - q])) }) }; }), ops: OK }),
  faz: V => { [0, 1].forEach(q => { if (V.pv[1 - q] === V.p[q].tr) { V.laco = lim(V.laco + 5, 0, 100); V.pts[1 - q]++; } }); sai(V); }
};

PASSO.rom = {
  vm: (V, s) => ({ p: s.q, av: [1 - s.q], tag: 'Isto fica entre você e o celular', h: tx(V, s.q, 'Você repara {noY}?'), x: tx(V, s.q, T.romX, { d: 1 }), ops: (T.romO[V.rel] || T.romO.amigos).map(t => ({ t })) }),
  faz: (V, s, i) => { V.r2[s.q] = i; sai(V); }
};
PASSO.romR = {
  vm: (V, s) => (s.sim == null ? { p: null, i: '🌙', h: 'O destino leu', x: tx(V, null, T.romL), ops: [{ t: 'E aí?', c: 'pri' }] } : s.sim ? { p: null, av: [0, 1], bond: 100, cls: 'bom', h: '💞', x: tx(V, null, um2(V, T.romSim[V.rel] || T.romSim.amigos)), ops: OK } : { p: null, i: '🍉', h: 'Nada mudou', x: tx(V, null, um2(V, T.romNao)), ops: OK }),
  faz: (V, s) => { if (s.sim != null) return sai(V); s.sim = V.r2[0] === 0 && V.r2[1] === 0 ? 1 : 0; V.r2 = [null, null]; if (s.sim) { V.cas = 1; V.laco = lim(V.laco + 18, 0, 100); V.p.forEach((p, i) => { p.am = { n: V.p[1 - i].n, g: V.p[1 - i].g, j: 0, c: 1, vv: 1 }; }); } }
};
PASSO.votos = { vm: (V, s) => ({ p: s.q, i: '💍', tag: tx(V, s.q, T.votosTit, { d: 1 }), h: 'A sua promessa', x: tx(V, s.q, T.votosX), ops: s.L.map(t => ({ t: tx(V, s.q, t) })) }), faz: (V, s, i) => { V.r2[s.q] = tx(V, s.q, s.L[i]); sai(V); } };
PASSO.votosR = { vm: V => ({ p: null, i: '💒', cls: 'bom', h: tx(V, null, 'Leiam em voz alta'), cartas: [0, 1].map(q => String(V.r2[q])), x: tx(V, null, um2(V, T.votosR)), ops: OK }), faz: V => { V.laco = lim(V.laco + 5, 0, 100); V.r2 = [null, null]; sai(V); } };

PASSO.amor = {
  vm: (V, s) => ({ p: s.q, i: '🌷', h: T.amor.t, x: tx(V, s.q, T.amor.x, { a: s.a.n, b: s.b.n, ja: T.jeito[s.a.j], jb: T.jeito[s.b.j] }), ops: [{ t: 'Sair com ' + s.a.n }, { t: 'Sair com ' + s.b.n }, { t: 'Ficar em casa', c: 'fan' }] }),
  faz: (V, s, i) => { if (i < 2) { const a = i ? s.b : s.a; V.p[s.q].am = { n: a.n, g: a.g, j: a.j, c: 0 }; V.p[s.q].fe = lim(V.p[s.q].fe + 5, 0, 100); } const L = i < 2 ? T.amor.r : T.amor.nao; troca(V, { k: 'amorR', q: s.q, n: i < 2 ? R(0, L.length - 1) : R(0, L.length - 1), s: i < 2 ? 1 : 0 }); }
};
PASSO.amorR = { vm: (V, s) => ({ p: s.q, i: s.s ? '☕' : '📺', h: s.s ? tx(V, s.q, 'Você e {P}') : 'Uma ótima noite', x: tx(V, s.q, (s.s ? T.amor.r : T.amor.nao)[s.n], { p: V.p[s.q].am ? V.p[s.q].am.n : '' }), ops: OK }), faz: sai };

PASSO.bebe = {
  vm: (V, s) => { const c = !!V.p[s.q].am; return { p: s.q, i: '🍼', h: 'Uma pessoa pequena', x: tx(V, s.q, c ? T.bebe.par : T.bebe.so), ops: (c ? T.bebe.o : T.bebe.oso).map(t => ({ t: tx(V, s.q, t) })) }; },
  faz: (V, s, i) => {
    const z = V.p[s.q].am ? i : i + 1; troca(V, { k: 'bebeR', q: s.q, z });
    if (z < 2) { const g = Math.random() < 0.5 ? 'f' : 'm', ja = V.f.filter(x => x.k === 'nome').reduce((a, x) => a.concat(x.L), []); const fora = [V.p[0].n, V.p[1].n].concat(ja); depois(V, 'retrato', { k: 'nome', q: s.q, g, L: mistura(T.nomes[g].filter(n => !fora.includes(n))).slice(0, 4) }); }
  }
};
PASSO.bebeR = { vm: (V, s) => ({ p: s.q, i: ['📄', '☎️', '🍬'][s.z], h: ['Três leituras', 'Uma terça-feira', 'O sistema'][s.z], x: tx(V, s.q, T.bebe.r[s.z]), ops: OK }), faz: sai };
// quem escolhe o nome é o outro
PASSO.nome = {
  vm: (V, s) => ({ p: null, av: [1 - s.q], i: '🍼', tag: tx(V, null, s.g === 'f' ? 'A filha {doA} chegou' : 'O filho {doA} chegou', { A: s.q }), h: tx(V, null, '{B} escolhe o nome', { A: s.q }), x: tx(V, null, um2(V, T.nomeX), { A: s.q }), ops: s.L.map(t => ({ t, c: 'q' + (1 - s.q) })) }),
  faz: (V, s, i) => { V.p[s.q].fi = { n: s.L[i], g: s.g }; V.fl['nm' + s.q] = 1; V.laco = lim(V.laco + 3, 0, 100); troca(V, { k: 'nomeR', q: s.q }); }
};
PASSO.nomeR = { vm: (V, s) => ({ p: null, i: '📜', h: V.p[s.q].fi.n, x: tx(V, null, um2(V, T.nomeR), { A: s.q, K: V.p[s.q].fi }), ops: OK }), faz: sai };
PASSO.bebeC = { vm: (V, s) => ({ p: s.q, i: '🍼', h: 'O papel do cartório', x: tx(V, s.q, T.bebeC, { gen: s.g === 'f' ? 'uma menina' : 'um menino' }), ops: s.L.map(t => ({ t })).concat([{ t: 'Não. Somos só nós', c: 'fan' }]) }), faz: (V, s, i) => { V.r2[s.q] = i < s.L.length ? s.L[i] : ''; sai(V); } };
const VOG = /[aeiouáéíóúâêôãõ]/i;
const junta = (a, b) => { const corta = (s, fim) => { const c = s.split(''), m = Math.floor(c.length / 2); for (let d = 0; d < c.length; d++) { for (const i of [m + d, m - d]) { if (i > 1 && i < c.length - 1 && !VOG.test(c[i]) && VOG.test(c[i - 1])) return fim ? s.slice(i) : s.slice(0, i); } } return fim ? s.slice(m) : s.slice(0, m); }; const r = corta(a, 0) + corta(b, 1).toLowerCase(); return r === a || r === b ? a.slice(0, Math.max(2, a.length - 2)) + b.slice(-3).toLowerCase() : r; };
VV.junta = junta;
PASSO.bebeCR = {
  vm: (V, s) => { const r = V.r2; if (!s.vir) return { p: null, i: '📜', h: 'Dois papéis', x: prim(V, 'vr') ? tx(V, null, T.virX) : 'Contem até três.', cartas: [null, null], ops: [{ t: 'No três, vira', c: 'pri' }] }; return { p: null, i: '📜', cls: 'vira', h: s.n || 'Só nós', cartas: r.map(x => x || 'Não'), x: tx(V, null, s.n ? T.cartorio : r[0] || r[1] ? T.samambaia : T.soNos, { A: r[0] ? 0 : 1, nn: r[0] || r[1] || '', kk: s.n || '' }), ops: OK }; },
  faz: (V, s) => { if (s.vir) { V.r2 = [null, null]; return sai(V); } const r = V.r2; s.vir = 1; if (r[0] && r[1]) { s.n = R(0, 1) ? junta(r[0], r[1]) : junta(r[1], r[0]); const k = { n: s.n, g: s.g }; V.p[0].fi = k; V.p[1].fi = k; } }
};
PASSO.brinde = { vm: (V, s) => ({ p: s.q, i: '🥂', h: T.brinde.t, x: tx(V, s.q, T.brinde.x), ops: s.L.map(i => ({ t: tx(V, s.q, T.brinde.o[i][0]) })) }), faz: (V, s, i) => { V.fl['br' + s.q] = s.L[i]; sai(V); } };
PASSO.brindeR = { vm: (V, s) => ({ p: null, i: '🥂', av: [], tag: tx(V, null, 'O casamento {doB} com {oQ}', { A: s.q }), h: tx(V, null, 'O brinde {doA}', { A: s.q }), x: tx(V, null, T.brinde.o[V.fl['br' + s.q] || 0][2], { A: s.q }), ops: OK }), faz: (V, s) => { ef(V, s.q, T.brinde.o[V.fl['br' + s.q] || 0][1]); sai(V); } };

// ---------- no dedo ----------
PASSO.duelo = {
  vm: (V, s) => { const d = T.D[s.d]; return { p: null, i: d.i, cls: 'du', h: tx(V, null, d.t), x: tx(V, null, d.x), duelo: s.d, ops: [] }; },
  faz: (V, s, i, r) => {
    const d = T.D[s.d]; r = r || { w: R(0, 1) };
    if (s.d === 'nasce') { V.pr = r.w; return troca(V, { k: 'nasceu' }); }
    if (d.k === 'junto') { V.laco = lim(V.laco + [-4, 2, 7][r.n || 0], 0, 100); V.p.forEach(p => { p.fe = lim(p.fe + (r.n || 0), 0, 100); }); return troca(V, { k: 'dueloR', d: s.d, n: r.n || 0, ms: r.ms }); }
    if (r.w == null || r.w < 0) return troca(V, { k: 'dueloR', d: s.d, w: -1 });
    V.p[r.w].ct.due++; V.pts[r.w]++; V.p[r.w].fe = lim(V.p[r.w].fe + 4, 0, 100);
    troca(V, { k: 'dueloR', d: s.d, w: r.w, t: r.t });
  }
};
PASSO.dueloR = {
  vm: (V, s) => {
    const d = T.D[s.d];
    if (s.n != null) return { p: null, i: d.i, cls: s.n ? 'bom' : 'mau', h: ['Não passou', 'Passou', 'Voando'][s.n], sub: s.ms != null ? 'diferença média: ' + s.ms + ' milésimos' : '', x: tx(V, null, d.r[s.n]), ops: OK };
    if (s.w < 0) return { p: null, i: '💥', cls: 'mau', h: 'Ninguém ganhou', x: tx(V, null, d.p || 'Ficou por isso mesmo.'), ops: OK };
    return { p: null, av: [s.w], bond: 95, h: tx(V, null, '{A} ganhou', { A: s.w }), sub: s.t ? tx(V, null, s.t) : '', x: tx(V, null, d.g, { A: s.w }), ops: OK };
  }, faz: sai
};

// ---------- retrato de fim de capítulo ----------
const nivel = V => { const L = T.laco[V.cas ? 'casal' : V.rel]; return lim(Math.floor(V.laco / 100 * L.length), 0, L.length - 1); };
const estado = (V, q) => {
  const p = V.p[q], r = [];
  if (p.tr) r.push(jb(V, q) + (V.cap >= 8 ? (p.g === 'f' ? ', aposentada' : ', aposentado') : ''));
  if (V.cas) r.push('com ' + V.p[1 - q].n); else if (p.am) r.push((p.am.c ? (p.g === 'f' ? 'casada com ' : 'casado com ') : 'saindo com ') + p.am.n);
  if (p.fi) r.push((p.fi.g === 'f' ? 'filha: ' : 'filho: ') + p.fi.n);
  if (V.pet && V.cap < 7 && (V.pet.d === 2 || V.pet.d === q)) r.push('cachorro: ' + V.pet.n);
  if (!r.length) r.push(V.cap < 4 ? 'na escola' : 'por aí');
  return r;
};
const cartoes = V => [0, 1].map(q => ({ q, n: V.p[q].n, ap: V.p[q].ap, L: estado(V, q), m: [V.p[q].fe, V.p[q].bo, V.p[q].sa] }));
PASSO.retrato = {
  vm: V => ({ p: null, cls: 'ret', ret: cartoes(V), h: tx(V, null, T.laco[V.cas ? 'casal' : V.rel][nivel(V)]), sub: 'aos ' + CAP[V.cap][1] + ' anos', laco: nivel(V), pl: V.rel === 'rivais' ? V.pts : null, ops: OK }),
  faz: sai
};

// ======================================================================
// O FIM
// ======================================================================
const ofim = V => {
  const F = T.F, a = V.p[0].sa + R(-14, 14) <= V.p[1].sa + R(-14, 14) ? 0 : 1, ia = R(77, 86), n = R(1, 8);
  V.fim = { a, ia, n, ib: ia + n, c1: R(0, F.causa.length - 1), c2: 0, d: [], s: -1, g: -1, z: [0, 0] };
  V.fim.c2 = (V.fim.c1 + R(1, F.causa.length - 1)) % F.causa.length;
  const s = 1 - a, A = V.p[a], jt = A.tr ? T.J.find(x => x.id === A.tr) : null, meio = [], ex = { A: a, B: s };
  if (A.mk.length) meio.push(tx(V, null, F.meio.mk, Object.assign({ mk: um(A.mk) }, ex)));
  if (V.fl['nm' + a] && A.fi && !V.cas) meio.push(tx(V, null, F.meio.filho, Object.assign({ K: A.fi }, ex)));
  if (V.pet) meio.push(tx(V, null, F.meio.pet, ex));
  if (jt) meio.push(tx(V, null, F.meio.job, Object.assign({ 'um job': (A.g === 'f' ? 'uma ' : 'um ') + mi(jb(V, a)) }, ex)));
  mistura(F.meio.gen).forEach(t => { if (meio.length < 4) meio.push(tx(V, null, t, ex)); });
  const ab = mistura(F.abre[V.cas ? 'casal' : V.rel]).slice(0, 3).map(t => tx(V, null, t, ex)), fe = mistura(F.fecha.filter(t => V.pot || !/pote/.test(t))).slice(0, 3);
  V.f = [{ k: 'morte' }, { k: 'disc', q: s, n: 0, L: ab }, { k: 'disc', q: s, n: 1, L: mistura(meio).slice(0, 3) }, { k: 'disc', q: s, n: 2, L: fe }, { k: 'discX', q: s }, { k: 'discL' }, { k: 'caixa' }, { k: 'carta1' }, { k: 'carta2' }, { k: 'sinal', q: a, L: mistura(F.sinais.map((_, i) => i)).slice(0, 4) }, { k: 'sinalV', q: s }, { k: 'sinalR' }, { k: 'morre2' }, { k: 'banco' }, { k: 'segs', i: -1 }, { k: 'placar', i: 0, L: perguntas(V) }, { k: 'fim' }];
};
const exf = V => ({ A: V.fim.a, B: 1 - V.fim.a, n: anos(V.fim.n) });
PASSO.morte = { vm: V => { const f = V.fim, F = T.F, e = Object.assign(exf(V), { causa: F.causa[f.c1] }); return { p: null, cls: 'noite', av: [f.a], bond: 60, sub: tx(V, null, '{A}, ' + f.ia + ' anos', e), h: tx(V, null, '{A} foi primeiro', e), x: tx(V, null, '{A} morreu {causa}. ' + (f.a === V.pr ? F.antes : F.depois), e), nota: tx(V, null, F.fica, e), ops: OK }; }, faz: sai };
PASSO.disc = { vm: (V, s) => ({ p: s.q, i: '🎤', cls: 'noite', tag: tx(V, s.q, T.F.falaT), h: T.F.falaX[s.n], x: s.n ? '“' + V.fim.d.join(' ') + '”' : '', ops: s.L.map(t => ({ t })) }), faz: (V, s, i) => { V.fim.d.push(s.L[i]); sai(V); } };
PASSO.discX = { vm: (V, s) => ({ p: s.q, i: '✏️', cls: 'noite', h: T.F.sua, x: 'É a última do discurso. Ninguém vai corrigir.', inp: { max: 160, ph: 'Se quiser' }, ops: [{ t: 'Pôr no discurso', c: 'pri', d: 1 }, { t: 'Está bom assim', c: 'fan' }] }), faz: (V, s, i, d) => { if (i === 0) { const t = limpaT(d, 160); if (!t) return false; V.fim.d.push(t); } sai(V); } };
PASSO.discL = { vm: V => ({ p: null, cls: 'noite', av: [1 - V.fim.a], bond: 32, sub: tx(V, null, T.F.leia, exf(V)), h: '', cita: V.fim.d, ops: [{ t: 'Palmas', c: 'pri' }] }), faz: sai };
PASSO.caixa = { vm: V => ({ p: null, i: '👟', cls: 'noite', h: 'Uma caixa de sapato', x: tx(V, null, T.F.caixa, exf(V)), ops: [{ t: 'Abrir', c: 'pri' }] }), faz: sai };
PASSO.carta1 = { vm: V => ({ p: null, cls: 'noite', tag: tx(V, null, T.F.carta1, exf(V)), papel: V.carta[V.fim.a], ass: V.p[V.fim.a].n, h: '', ops: [{ t: 'Tem mais uma coisa na caixa', c: 'pri' }] }), faz: sai };
PASSO.carta2 = { vm: V => ({ p: null, cls: 'noite', x: tx(V, null, T.F.carta2, exf(V)), papel: V.carta[1 - V.fim.a], velha: 1, ass: V.p[1 - V.fim.a].n, h: '', ops: OK }), faz: sai };
PASSO.sinal = { vm: (V, s) => ({ p: s.q, i: '👻', cls: 'noite', h: 'Um sinal', x: tx(V, s.q, T.F.sinalX), ops: s.L.map(i => ({ t: T.F.sinais[i][0] })) }), faz: (V, s, i) => { V.fim.s = s.L[i]; V.fim.sl = mistura(s.L); sai(V); } };
PASSO.sinalV = { vm: (V, s) => ({ p: s.q, i: '🏠', cls: 'noite', h: 'Quatro coisas', x: tx(V, s.q, T.F.sinalV), ops: V.fim.sl.map(i => ({ t: T.F.sinais[i][1] })) }), faz: (V, s, i) => { V.fim.g = V.fim.sl[i]; if (V.fim.g === V.fim.s) V.laco = lim(V.laco + 4, 0, 100); sai(V); } };
PASSO.sinalR = { vm: V => { const ok = V.fim.s === V.fim.g; return { p: null, i: ok ? '☕' : '🌬️', cls: 'noite', h: tx(V, null, ok ? '{A:Era ele|Era ela}' : '{A:Não era ele|Não era ela}', exf(V)), x: tx(V, null, ok ? T.F.sinalSim : T.F.sinalNao, Object.assign(exf(V), { s: T.F.sinais[V.fim.s][1].replace(/\.$/, '').replace(/^./, c => c.toLowerCase()) })), ops: OK }; }, faz: sai };
PASSO.morre2 = { vm: V => { const e = Object.assign(exf(V), { causa: T.F.causa[V.fim.c2] }); return { p: null, cls: 'noite', av: [1 - V.fim.a], sub: tx(V, null, '{B}, ' + V.fim.ib + ' anos', e), h: tx(V, null, 'E {B} também', e), x: tx(V, null, um2(V, T.F.morre2) + ' ' + T.F.dif, e), ops: OK }; }, faz: sai };
PASSO.banco = {
  vm: (V, s) => {
    const f = V.fim, e = Object.assign(exf(V), { pote: V.pot ? T.F.bancoPote : T.F.bancoSem }), F = T.F, m = T.metade[V.met];
    s.L = s.L || [mistura(F.diz1.filter(t => V.pot || !/tampa/.test(t))).slice(0, 3), mistura(F.diz2).slice(0, 3)];
    const fala = q => ({ q, t: s.d && s.d[q === f.a ? 0 : 1] });
    if (!s.d) return { p: null, cls: 'dia', av: [f.a], h: 'O banco', x: tx(V, null, F.banco, e), sub: tx(V, null, '{A} fala primeiro:', e), ops: s.L[0].map(t => ({ t, c: 'q' + f.a })) };
    if (s.d.length < 2) return { p: null, cls: 'dia', av: [f.a, 1 - f.a], h: s.d[0], x: tx(V, null, '{B} sentou. E respondeu:', e), ops: s.L[1].map(t => ({ t, c: 'q' + (1 - f.a) })) };
    return { p: null, cls: 'dia', av: [f.a, 1 - f.a], falas: [fala(f.a), fala(1 - f.a)], h: '', x: tx(V, null, F.metade, { A: 0, m0: m[0], m1: m[1], m: m[0] + m[1] }), ops: OK };
  },
  faz: (V, s, i) => { if (!s.d) s.d = [s.L[0][i]]; else if (s.d.length < 2) s.d.push(s.L[1][i]); else { V.fim.fl = s.d; sai(V); } }
};
// se houver segredo demais, fica um recorte fixo (as mentiras que colaram têm preferência)
const mistura2 = (a, n) => a.map((x, i) => [x.k === 'x' ? 0 : 1, (x.t.length * 7 + i * 13) % 17, x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).slice(0, n).map(z => z[2]);
const ordena = V => { const m = V.seg.filter(x => x.k !== 'b'), b = V.seg.filter(x => x.k === 'b'); const o = (x, y) => x.y - y.y; return mistura2(m, 5).sort(o).concat(mistura2(b, 3).sort(o)); };
PASSO.segs = {
  vm: (V, s) => {
    const L = ordena(V);
    if (s.i < 0) return { p: null, i: '🗃️', h: 'A caixa de segredos', x: tx(V, null, L.length ? T.F.seg0 + ' ' + T.F.segX : T.F.segNada), sub: L.length ? (L.length === 1 ? 'um segredo' : L.length + ' segredos') : '', ops: [{ t: L.length ? 'Abrir' : 'Desconfiar e seguir', c: 'pri' }] };
    const x = L[s.i], pb = x.k === 'b' && (!s.i || L[s.i - 1].k !== 'b');
    return { p: null, av: [x.a], bond: x.k === 'b' ? 95 : 40, cls: x.k === 'b' ? 'bom' : 'mau', tag: (s.i + 1) + ' de ' + L.length, sub: 'aos ' + x.y + ' anos', h: pb ? 'Também teve isto' : { x: 'Uma mentira que colou', m: 'Pelas costas', b: 'Sem assinar' }[x.k], x: x.t, ops: [{ t: s.i < L.length - 1 ? 'Próximo' : 'Fechar a caixa', c: 'pri' }], nota: s.i === L.length - 1 ? tx(V, null, T.F.segFim) : '' };
  },
  faz: (V, s) => { if (s.i >= ordena(V).length - 1) return sai(V); s.i++; }
};
const perguntas = V => {
  const c = k => [V.p[0].ct[k] || 0, V.p[1].ct[k] || 0], tem = k => c(k)[0] !== c(k)[1] && c(k)[0] + c(k)[1] > 0;
  const L = [um(['lig', 'atr'].concat(tem('cho') && Math.max(...c('cho')) >= 3 ? ['cho'] : []))];
  const m = mistura(['bem', 'mal', 'due', 'acu', 'cai'].filter(tem)).slice(0, 1);
  return L.concat(m, ['men']);
};
PASSO.placar = {
  vm: (V, s) => {
    const k = s.L[s.i], d = T.F.P[k], n = [0, 1].map(q => V.p[q].ct[k] || 0), w = n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1, un = v => v + ' ' + (v === 1 ? d[1] : d[2]);
    if (!s.vir) return { p: null, i: '👉', tag: 'No três, apontem', h: tx(V, null, d[0]), x: tx(V, null, um2(V, T.aponta)), cartas: [null, null], ops: [{ t: 'Três!', c: 'pri' }] };
    return { p: null, av: w < 0 ? [0, 1] : [w], tag: tx(V, null, d[0]), h: w < 0 ? 'Empate' : V.p[w].n, cartas: n.map(un), x: w < 0 ? tx(V, null, um2(V, T.F.emp)) : tx(V, null, T.F.com[k] || ''), pr: k === 'men' && w >= 0 ? tx(V, null, 'Combinado: {A} ' + um3(V, T.F.prem) + '.', { A: w }) : '', ops: OK };
  },
  faz: (V, s) => { if (!s.vir) { s.vir = 1; delete s.fr; return; } s.vir = 0; delete s.fr; s.i++; if (s.i >= s.L.length) { sai(V); fecha(V); } }
};
const um3 = (V, L) => { const s = V.f[0]; if (s.f3 == null) s.f3 = R(0, L.length - 1); return L[s.f3]; };
const resumo = V => ({ rel: V.rel, cas: V.cas, laco: V.laco, men: V.p[0].ct.men + V.p[1].ct.men, bem: V.p[0].ct.bem + V.p[1].ct.bem, mal: V.p[0].ct.mal + V.p[1].ct.mal, junto: V.fl.junto, pote: V.pot && V.pot.k === 'la', acu: V.p[0].ct.acu + V.p[1].ct.acu, cai: V.p[0].ct.cai + V.p[1].ct.cai, sin: V.fim.s === V.fim.g, emp: V.pts[0] === V.pts[1] && V.pts[0] > 0, p0: V.pts[0], pv: [0, 1].filter(q => V.pv[1 - q] === V.p[q].tr).length });
const fecha = V => {
  const r = resumo(V), t = T.titulos.find(x => { try { return x[0](r) && (!x[4] || x[4] === V.rel); } catch (e) { return false; } }) || T.titulos[T.titulos.length - 1];
  V.tit = { i: t[1], n: tx(V, null, t[2]), t: tx(V, null, t[3], Object.assign(exf(V), { p0: r.p0, acu: r.acu, cai: r.cai })) };
  const d = dados(); d.n = (d.n || 0) + 1;
  d.l.unshift({ id: V.t0, n: V.p.map(p => p.n), g: V.p.map(p => p.g), av: V.p.map(p => p.av), ap: V.p.map(p => p.ap), id2: [V.fim.a === 0 ? V.fim.ia : V.fim.ib, V.fim.a === 1 ? V.fim.ia : V.fim.ib], job: V.p.map((_, q) => jb(V, q)), rel: V.rel, cas: V.cas, cid: V.cid, tit: V.tit, met: T.metade[V.met].join('|'), c: V.p.map(p => [p.ct.men, p.ct.lig, p.ct.bem, p.ct.mal, p.ct.due]), mk: V.p.map(p => p.mk[0] || ''), ca: V.carta });
  d.l = d.l.slice(0, 12);
};
PASSO.fim = {
  vm: V => ({ p: null, cls: 'fim', av: [0, 1], i: '', tag: tx(V, null, '{A} e {B}, ' + V.cid, { A: 0 }), h: V.tit.i + ' ' + V.tit.n, x: V.tit.t, stats: placarFim(V), ops: [{ t: 'Guardar a imagem', c: 'pri', f: 'img' }, { t: 'Trocar de vida e jogar de novo', f: 'novo' }, { t: 'Sair', c: 'fan', f: 'sair' }] }),
  faz: () => { }
};
const placarFim = V => [0, 1].map(q => { const p = V.p[q], r = []; if (p.tr) r.push(jb(V, q)); if (p.ap) r.push('“' + p.ap + '”'); r.push(p.ct.men + (p.ct.men === 1 ? ' mentira' : ' mentiras')); return { q, n: p.n, L: r }; });

// ======================================================================
// ANDAR
// ======================================================================
VV.PASSO = PASSO;
VV.vm = V => { if (!V.f.length) monta(V); const s = V.f[0]; return PASSO[s.k].vm(V, s); };
// devolve false quando a resposta não valeu (campo vazio)
VV.faz = (V, i, d) => { const s = V.f[0], r = PASSO[s.k].faz(V, s, i, d); if (r === false) return false; if (!V.f.length) monta(V); return true; };
VV._ = { esc, cara, lim, R, um, CAP, idade, jb, sobe, vazio, zera: () => { D = null; } };
VV.descarta = () => { dados().cur = null; guarda(); };
})();
