/* BoboLife — Depois do fim (gh_): quem morreu pode ficar mais um pouco em casa. CARREGAR DEPOIS de fantasma_cena.js e ANTES de ese.js.
   GH.plano(G) é o roteiro, sempre o mesmo para a mesma vida (nada de sorteio). Não mexe em número nenhum, em B.meta nem nas vidas guardadas.
   Só grava no fim: G.gh = { f: 1, s: 1 foi | 0 ficou, a: o que mais fez, u: [o que fez], m: a mania, k: por onde saiu, r: 1 praça }
   Em quem continua a família: G.gh.h = { a, s, r: parentesco, g, i: id, v: ano da visita, z: ano da última linha, e: 0 a 3 }. Sem G.gh, nada disto roda. */
'use strict';
(function () {
const B = window.B, GH = B && B.sys && B.sys.fantasma, X = GH && GH.X;
if (!B || !B.on || !X || !B.DEATH) return;
const A = GH.arte, D = B.sys.comodoDes, CO = B.sys.comodo, DOM = typeof document !== 'undefined', NO = Object.keys(X.ATO);
const hash = s => { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x45d9f3b) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
const lista = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || '');
const seguro = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);

// ==== O MOLDE
const SEU = { pai: ['seu pai', 'sua mãe'], mae: ['seu pai', 'sua mãe'], avo: ['seu avô', 'sua avó'], padrasto: ['seu padrasto', 'sua madrasta'] };
const seu = (r, g, n) => (SEU[r] ? SEU[r][g === 'f' ? 1 : 0] : n || 'quem morava aqui');
const doDe = s => (/^seu /.test(s) ? 'do ' + s : /^sua /.test(s) ? 'da ' + s : 'de ' + s);
const chama = (p, me) => (!p ? me.first : p.rel === 'filho' ? (me.g === 'f' ? 'mãe' : 'pai') : p.rel === 'neto' ? (me.g === 'f' ? 'vó' : 'vô') : me.first);
const lingua = s => seguro(() => { const t = B.sys.exterior.tr(s); return B.sys.exterior.semCeia(B.G) ? t.replace('no meio da ceia', 'no meio do jantar').replace(/^Cearam /, 'Jantaram ').replace('bolinhas de Natal', 'enfeites de Ano-Novo') : t; }, s); // casa em outro país: a farofa da ceia vira a de lá
const tx = GH.tx = (s, c) => {
  const f = c.p && c.p.g === 'f', ef = c.g === 'f', V = c.V || c.eu || '', fam = V && V[0] === V[0].toLowerCase(), v = { N: c.p ? c.p.first : '', A: c.a ? c.a.first : '', B: c.b ? c.b.first : '', V, Vc: cap(V), dV: fam ? (ef ? 'da ' : 'do ') + V : 'de ' + V, oV: fam ? (ef ? 'a ' : 'o ') + V : V, eu: c.eu || '', S: c.S || '', Sc: cap(c.S || ''), D: c.S ? doDe(c.S) : '', m: c.m || '', q: c.q || '', l: c.l || '' };
  return lingua(cap(String(s).replace(/^~/, '').replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m, w) => (f ? w : m)).replace(/<([^<>|/]+)\|([^<>]+)>/g, (_, m, w) => (ef ? w : m)).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m))));
};

// ==== QUEM FICOU
const NATURAL = /velhice|dormiu|infarto|AVC|câncer|pneumonia|complicações de|insuficiência|causas naturais|saúde debilitada|aneurisma|derrame|gripe|coração/i;
const viv = p => !!(p && p.alive && !p.away && p.cause !== 'fugiu' && p.first), PAR = ['conjuge', 'noivo', 'namorado'];
const dura = (p, n) => p.age + n <= 82 + hash((p.id || '') + p.first) % 15 || (n === 1 && p.age < 100);
const env = (p, n) => ({ id: p.id, first: p.first, g: p.g, av: p.av, rel: p.rel, bond: p.bond, a0: p.age, age: p.age + n });
const CORES = [[0, 1], [1, 0], [2, 1], [3, 0], [4, 0], [5, 0], [6, 0]];
const cara = (k, base) => { const h = i => hash(k + '#' + i), s = base ? Math.max(0, Math.min(6, ((base.skin | 0) + (h(1) % 3) - 1))) : h(1) % 7; return { skin: s, hair: base ? base.hair | 0 : CORES[s][h(2) % 2] === 0 ? 0 : 1, style: h(3) % 6, eye: h(4) % 3, glasses: h(5) % 6 === 0, beard: h(6) % 3 === 0, freckles: h(7) % 7 === 0, tx: base && base.tx != null ? base.tx : s > 3 ? 2 + h(8) % 2 : h(8) % 3, cs: h(9) % 100 }; };
const nome = (G, k, g, fora) => { const p0 = B.pick; let i = 0; try { for (; i < 9; i++) { B.pick = l => l[hash(k + '|' + i + '|' + l.length) % l.length]; const n = B.firstName(g, G.country || 'BR'); if (!fora.includes(n)) { fora.push(n); return n; } } } catch (e) { } finally { B.pick = p0; } return g === 'f' ? 'Sônia' : 'Valdir'; };
const CAO = { first: 'o cachorro da rua', species: 'Cachorro', rua: 1 }, PETN = ['Farofa', 'Tapioca', 'Quindim', 'Jiló', 'Paçoca', 'Amora', 'Feijão', 'Cocada', 'Pamonha', 'Chuchu', 'Rapadura', 'Biscoito'];
const alguem = (G, k, g, age, fora, base) => ({ id: 'gh' + k, first: nome(G, k, g, fora), g, age, a0: age, av: cara(k, base), rel: 'novo', novo: 1 });
const dormindo = G => seguro(() => (G.so && G.so.n && B.sys.sono.V[G.so.r] ? { r: G.so.r, q: (G.so.a && G.so.a.q) || '' } : null), null);
const amigo = G => seguro(() => { const a = G.in && G.in.a, z = a && B.sys.quintal.AMI[a.i]; return z && G.me.age >= 14 ? z.n : ''; }, '');
const mania = G => seguro(() => { const c = (G.kx && G.kx.c) || {}, BR = B.sys.casal.BR, L = Object.keys(c).filter(i => c[i].b && BR[c[i].b[0]] && X.KX[c[i].b[0]] >> c[i].b[1] & 1 && !c[i].fim).sort((a, b) => (c[b].n || 0) - (c[a].n || 0)); return L.length ? BR[c[L[0]].b[0]].ig[c[L[0]].b[1]] : ''; }, '');
const BASE = { sala: 1, salao: 1, quiti: 1, asilo: 1 }, SALA = { par: 'd2', piso: 'tabua', vista: 'jard', mad: '#c99a62', pisoC: undefined, tv: 1 };

// ==== O ROTEIRO
const plano = GH.plano = G => {
  const me = G.me, sd = me.first + '|' + G.birthYear + '|' + G.year, R = k => hash(sd + '|' + k), um = (l, k) => l[R(k) % l.length], fora = [me.first].concat(G.npcs.map(p => p.first));
  const L0 = seguro(() => CO.lugar(G), Object.assign({ t: 'sala' }, SALA)), causa = String((G.dead && G.dead.cause) || ''), suave = me.age < 30 || !NATURAL.test(causa);
  const de = r => G.npcs.filter(p => viv(p) && r.includes(p.rel)), bd = (a, b) => (b.bond || 0) - (a.bond || 0);
  const par = de(PAR).sort((a, b) => PAR.indexOf(a.rel) - PAR.indexOf(b.rel) || bd(a, b))[0] || null, fil = de(['filho', 'enteado']).sort(bd), net = de(['neto']).filter(p => p.age >= 1).sort(bd), pai = de(['mae', 'pai']).sort(bd), irm = de(['irmao']).filter(p => (p.bond || 0) >= 30).sort(bd);
  const perto = pai.length && (me.age < 45 || !fil.length) ? pai : [], tem = [par].concat(fil, net, pai, irm).filter(Boolean).length > 0, rua = L0.t === 'sem' && !tem, ondeC = L0.t === 'asilo' || !BASE[L0.t] ? 'sala' : L0.t;
  const P = { G, sd, R, um, me, suave, tem, rua, L0, sono: dormindo(G), ami: amigo(G), kx: mania(G), g: me.g, v: [], ano: seguro(() => B.sys.exterior.semCeia(G), false) };
  const h = G.gh && G.gh.h; if (h && h.s === 0) { const o = G.npcs.find(p => p.id === h.i && !p.alive); if (o) P.outro = Object.assign(env(o, 0), { S: seu(o.rel, o.g, o.first) }); }
  const tipo = P.tipo = p => (p.novo ? p.tp || 'nov' : PAR.includes(p.rel) ? (p.bond < 38 ? 'parf' : 'par') : ['filho', 'enteado', 'neto'].includes(p.rel) ? (p.a0 < 13 && p.age < 14 ? 'cri' : p.a0 < 13 && p.age < 22 ? 'cre' : p.bond < 35 ? 'filf' : 'fil') : ['mae', 'pai'].includes(p.rel) ? 'pai' : 'irm');
  // o seu bicho, enquanto dura; depois, outro
  const cg = p => +/Cachorro|Caramelo|Gato/.test(p.species), bichos = de(['pet']).sort((a, b) => cg(b) - cg(a)), teve = G.npcs.some(p => p.rel === 'pet');
  const bicho = n => { const b = bichos.find(p => (p.age || 0) + n <= Math.min(p.maxAge || 99, /Gato/.test(p.species) ? 17 : /Cachorro|Caramelo/.test(p.species) ? 14 : 20)); if (b) return { first: b.first, species: b.species, g: b.g, v: 1 }; if (n < 3 || !(teve || R('pet') % 2)) return null; const k = (n > 14) + (n > 29); return { first: PETN.filter(x => !fora.includes(x))[(R('pn') + k * 5) % 9], species: (R('ps') >> k) % 2 ? 'Gato' : 'Cachorro', g: 'm', v: 0 }; };
  let nova = null; const chega = n => { if (!nova) { const g = R('ng') % 3 ? 'f' : 'm'; nova = { y: n, N: alguem(G, 'n' + sd, g, 33 + R('ni') % 7, fora), A: null }; nova.A = alguem(G, 'a' + sd, R('ag') % 2 ? 'f' : 'm', 5 + R('ai') % 3, fora, nova.N.av); } const q = p => Object.assign({}, p, { age: p.a0 + n - nova.y }); return [q(nova.N), q(nova.A)].filter(p => p.age < 88); };
  // quem cuida da casa vazia
  const cuida = () => { const a = de(['melhoramigo', 'amigo']).filter(p => (p.bond || 0) >= 55 && dura(p, 1)).sort((x, y) => (x.rel === y.rel ? bd(x, y) : x.rel === 'melhoramigo' ? -1 : 1))[0], nb = G.hm && G.hm.nb, z = a || (nb && nb.first && nb.age < 92 ? Object.assign({ id: 'nb', av: cara(nb.first) }, nb) : alguem(G, 'v' + sd, R('vg') % 3 ? 'f' : 'm', 61 + R('vi') % 15, fora)); return Object.assign(env(z, 1), { novo: 1, tp: 'viz', q: (z.g === 'f' ? 'sua ' : 'seu ') + (a ? 'amig' : 'vizinh') + (z.g === 'f' ? 'a' : 'o') }); };
  const cafe = rua && Object.assign(alguem(G, 'c' + sd, R('cg') % 2 ? 'f' : 'm', 52, fora), { tp: 'pra', q: 'do carrinho de café' });
  let antes = null;
  [1, 3, 8, 15, 30].forEach((n, j) => {
    if (rua && (j === 1 || j === 2)) return;
    const i = j + 1, viv2 = l => l.filter(p => p && dura(p, n)).map(p => env(p, n)), F = { par: viv2([par]), fil: viv2(fil), net: viv2(net), pai: viv2(perto.length ? perto : i < 4 && !fil.length && !par ? pai : []), irm: viv2(irm) };
    const v = { i, n, hr: [0, 1, 3, 0, 2, 1][i], natal: i === 4, ano: P.ano, onde: i > 1 || L0.t !== 'asilo' ? ondeC : 'asilo', gente: [], sd: R('sd' + i) % 9999 };
    const meninos = F.fil.filter(p => p.age < 18), criv = F.fil.concat(F.net).filter(p => p.a0 >= 1 && p.age >= 4 && p.age < 13), grandes = F.fil.filter(p => p.age >= 18), netG = F.net.filter(p => p.age >= 13);
    const pega = (...L) => { for (const l of L) if (l && l.length) return l[0]; return null; }, junta = (...p) => { v.gente = [...new Set(p.filter(Boolean))]; };
    if (rua) { v.onde = 'praca'; v.placa = i > 3; if (i === 4) { v.carro = 1; v.gente = [cafe]; } v.t = 'pra'; v.bicho = CAO; }
    else if (i === 1 && L0.t === 'asilo') { const g = R('kg') % 2 ? 'f' : 'm', c = alguem(G, 'k' + sd, g, 79 + R('ki') % 10, fora); c.tp = 'col'; c.q = g === 'f' ? 'sua parceira de bingo' : 'seu parceiro de bingo'; v.gente = [c]; v.t = 'col'; }
    else if (!tem) {
      if (i === 1) { v.gente = [cuida()]; v.t = 'viz'; v.bicho = bichos.length ? bicho(1) : null; }
      else if (i === 3) { v.onde = 'praca'; v.t = 'pra'; v.bicho = CAO; v.gente = []; }
      else { v.gente = chega(n); v.t = 'nov'; }
    } else if (i === 1) junta(pega(F.par, meninos, me.age < 40 ? F.pai : null, grandes, F.pai, netG, F.irm, F.net), F.par.length ? pega(meninos, criv) : meninos[1]);
    else if (i === 2) { const c = pega(criv); junta(c || pega(grandes.filter(p => !antes || p.id !== antes), F.par, F.pai, F.irm, netG, F.fil, F.net), c ? pega(F.fil.filter(p => p.id !== c.id && p.age >= 20), F.par) : null); }
    else if (i === 3) { const l = [grandes, F.fil, netG, F.par, F.pai, F.irm, F.net].map(q => q.filter(p => p.id !== antes)).concat([F.par, F.fil, F.net, F.pai, F.irm]), a = pega(...l); junta(a, pega(F.par.filter(p => a && p.id !== a.id), criv.filter(p => a && p.id !== a.id))); }
    else if (i === 4) { const l = grandes.slice(0, 2).concat(F.par, meninos, netG, F.pai, F.net.filter(p => p.age < 13), F.irm); junta(...l.slice(0, 4)); }
    else { const a = pega(grandes, netG, F.irm.filter(p => p.age < 85), F.par.filter(p => p.age < 85)); junta(a); }
    if (tem && !v.t && !v.gente.length) { v.gente = chega(n); v.t = 'nov'; }
    v.nv = v.t === 'nov' && nova.y === n;
    if (v.bicho === undefined) v.bicho = !tem && i === 2 ? null : bicho(n);
    if (i === 5) { // a criança que você nunca conheceu
      if (nova && nova.y < n) v.gente = v.gente.filter(p => p.id === nova.A.id).concat(v.gente.filter(p => p.id !== nova.A.id)).slice(0, 1);
      const g = R('zg') % 2 ? 'f' : 'm', kid = { id: 'ghz' + sd, first: '', g, age: 6 + R('zi') % 3, a0: 6, av: cara('z' + sd, nova ? nova.A.av : rua ? null : me.av), rel: 'novo', novo: 1, tp: 'fim' };
      v.lider = v.gente[0] || null; v.C = kid; v.gente = v.gente.slice(0, 1).concat([kid]);
    } else v.lider = v.gente[0] || null;
    if (!v.t) v.t = v.lider ? tipo(v.lider) : 'nov';
    antes = v.lider && v.lider.id; v.amiga = !!P.ami; v.dica = P.sono && tem && (i === 3 || i === 4) && P.sono.r;
    P.v.push(v);
  });
  return P;
};

// ==== AS FRASES. st.U = ato: visita · us frase já dita · ec ato já lembrado
const ctx = (P, v, p, x) => Object.assign({ g: P.me.g, eu: P.me.first, V: chama(p && !p.novo ? p : null, P.me), p: p || v.lider || { first: '', g: 'f' }, a: v.gente.find(q => q !== (p || v.lider)) || null, b: v.bicho, S: P.outro && P.outro.S }, x);
const escolhe = (P, st, k, L) => { const l = (L || []).filter(t => !(P.suave && t[0] === '~')); if (!l.length) return ''; const n = l.filter(t => !st.us[t]), q = n.length ? n : l, t = q[P.R(k + q.length) % q.length]; st.us[t] = 1; return t; };
const OUTRO = { filf: 'fil', parf: 'par', cre: 'fil' };
const bichoT = b => (b.rua ? 'pra' : (b.v ? '' : 'n') + (/Cachorro|Caramelo/.test(b.species) ? 'cao' : /Gato/.test(b.species) ? 'gato' : b.v ? 'out' : 'cao'));
const reacoes = (P, v, k, t) => { const r = X.ATO[k].r; if (v.i === 5 && !P.rua) return r.fim; if (k === 'bicho') return v.bicho ? r[bichoT(v.bicho)] : null; if (v.natal && !P.rua) return r.tod; let l = r[t] || (OUTRO[t] && r[OUTRO[t]]); if (l && P.suave && !l.some(x => x[0] !== '~')) l = OUTRO[t] ? r[OUTRO[t]] : null; return l; };
// o que dá para fazer: até quatro, primeiro o que você ainda não viu
const pode = (P, v, k) => { const a = X.ATO[k]; if (P.suave && a.j) return false; if (v.onde === 'praca' && !a.praca) return false; if (k === 'bicho' && !v.bicho) return false; if (k === 'quadro' && !(v.quadros || []).length) return false; const l = reacoes(P, v, k, v.t); return !!(l && l.some(x => !(P.suave && x[0] === '~'))); };
const oferta = GH.oferta = (P, v, st) => {
  const L = NO.filter(k => pode(P, v, k) && !(P.rua && st.U[k] != null)).map(k => ({ k, w: (st.U[k] != null ? 200 : 0) + (st.of[k] || 0) * 100 + (v.i === 1 && (k === 'luz' || k === 'cadeira') ? -60 : 0) + (v.t === 'viz' && k === 'planta' ? -70 : 0) + (k === 'bicho' && v.bicho.v ? -40 : 0) + P.R('of' + v.i + k) % 50 })).sort((a, b) => a.w - b.w).slice(0, P.suave ? 3 : 4).map(x => x.k);
  return L.sort((a, b) => NO.indexOf(a) - NO.indexOf(b));
};
const ecoDe = (P, v, st, qual) => { const U = Object.keys(st.U).filter(k => st.U[k] < v.i && !(k === 'bicho' && qual !== 'k' && !v.bicho)); return U.sort((a, b) => (st.ec[a] || 0) - (st.ec[b] || 0) || (v.natal || v.i === 5 ? (X.ATO[b].j || 0) - (X.ATO[a].j || 0) : 0) || st.U[b] - st.U[a] || P.R('e' + a) - P.R('e' + b))[0] || ''; };
// { a: a abertura, e: o eco, s: a surpresa }
const abertura = GH.abertura = (P, v, st) => {
  const c = ctx(P, v), T0 = X.ABRE[v.n] || {}, o = { a: '', e: '', s: '' }, diz = (t, x) => (t ? tx(t, Object.assign({}, c, x)) : '');
  if (P.rua) o.a = diz(v.natal ? X.NATALR : T0.pra[0]);
  else if (v.natal) {
    const k = ecoDe(P, v, st); st.ec[k] = 1; const h0 = k && escolhe(P, st, 'nt', X.ATO[k].t), h = h0 && P.ano ? h0.replace('do peru', 'do pote de arroz').replace('na noite de Natal', 'na virada do ano') : h0;
    if (v.t === 'nov') o.a = diz(X.NATALN); o.e = diz(h || X.CONTA);
  } else {
    let t = '';
    if (v.i === 5) { const l5 = (!v.lider || (v.t === 'nov' && (v.nv || v.lider.id[2] !== 'a')) ? T0.ninguem : v.t === 'nov' ? T0.nov : T0.fil); t = l5[P.R('ab5') % l5.length]; }
    else if (v.t === 'nov') t = v.nv ? X.CHEGA : X.MORA;
    else if (v.t === 'viz' && v.bicho) t = T0.vizb[0];
    else t = escolhe(P, st, 'ab' + v.i, T0[v.t] || T0[OUTRO[v.t]]);
    o.a = (v.i === 1 && X.VEIO[P.L0.t] ? X.VEIO[P.L0.t] + ' ' : '') + diz(t);
    if (v.i > 1) { const k = ecoDe(P, v, st); if (k && v.onde !== 'praca') { st.ec[k] = (st.ec[k] || 0) + 1; o.e = diz(v.i === 5 ? X.ATO[k].f : X.ATO[k].e[v.i === 2 ? 0 : 1]); } }
  }
  if (v.i === 1 && P.outro) o.s = diz(X.OUTRO); else if (P.ami && v.i === (P.outro ? 2 : 1)) o.s = X.CADEIRA;
  if (v.i === 3 && v.dica) o.s = X.SAIDA[v.dica].v;
  return o;
};
const reage = GH.reage = (P, v, st, k, vez) => {
  const outro = v.t !== 'nov' && v.gente.find(p => p !== v.lider && p.first), p = v.i === 5 ? null : vez === 1 && outro ? outro : v.lider, t = p ? (p === v.lider ? v.t : P.tipo(p)) : v.t;
  let l = reacoes(P, v, k, t), q = p; if (!l) { l = reacoes(P, v, k, v.t); q = v.lider; }
  return { t: tx(escolhe(P, st, 'r' + v.i + k, l), ctx(P, v, q)), q: q ? v.gente.indexOf(q) : v.gente.length - 1 };
};
const favorito = st => (st.U.luz != null ? 'luz' : Object.keys(st.U).sort((a, b) => (st.vz[b] || 0) - (st.vz[a] || 0) || (X.ATO[b].j || 0) - (X.ATO[a].j || 0) || st.U[a] - st.U[b])[0] || 'cadeira');
const maniaDe = (P, st) => P.kx || X.ATO[Object.keys(st.U).filter(k => k !== 'luz').sort((a, b) => (st.vz[b] || 0) - (st.vz[a] || 0) || P.R('m' + a) - P.R('m' + b))[0] || favorito(st)].m;
const saidaDe = P => (P.rua && !(P.sono && P.sono.r === 'onibus') ? 'praca' : P.sono ? P.sono.r : 'porta');
const despede = GH.despede = (P, v, st, foi) => {
  if (!foi) return [P.rua ? X.FICOUR : X.FICOU[st.U.luz != null ? 0 : 1]];
  const k = saidaDe(P), S = X.SAIDA[k], f = favorito(st), out = [tx(X.ATO[f].z, ctx(P, v)) + ' ' + S.i];
  if ((f === 'bicho' && !v.bicho) || P.rua) out[0] = S.i; const q = P.sono && P.sono.q; if (q) out.push(tx(S.q, { q }));
  if (P.outro) out.push(tx(X.JUNTOS, { S: P.outro.S })); else if (P.ami) out.push(tx(X.AMIGO, {}).replace('{a}', P.ami));
  out.push(P.rua ? X.TCHAUR : tx(X.TCHAU, { g: P.g })); return out;
};

// ==== NA TELA DE MORTE
const mudo = () => !!(B.sys.ese && B.sys.ese.mudo);
const podeFicar = GH.pode = G => !!(G && G.dead && G.me && G.me.age >= 16 && A && CO && D && !mudo());
const BL = { id: 'gh', order: 15, html: G => {
  if (!podeFicar(G)) return ''; const g = G.gh, C = X.CARTAO;
  if (!g || !g.f) return `<div class="gh-cv"><span>${seguro(() => plano(G).rua, 0) ? C.chamar : C.chama}</span><button type="button" class="gh-b1" data-gh="vai">${C.b}</button></div>`;
  const L = (g.u || []).filter(k => X.ATO[k]).map(k => X.ATO[k][g.r ? 'kp' : 'k']);
  return `<div class="gh-cv gh-foi" tabindex="-1"><b>${g.s ? C.foi : C.fica}</b>${L.length ? `<p>${B.esc(g.r ? `Na praça ficaram ${lista(L)}.` : `Na casa ficaram ${lista(L.concat('uma criança que ' + g.m))}.`)}</p>` : ''}${g.s ? '' : `<button type="button" class="gh-b1" data-gh="vai">${C.volta}</button>`}</div>`;
}, mount: el => { const b = el.querySelector('[data-gh]'); if (b) b.onclick = () => { B.sfx('tap'); try { GH.abre(B.G); } catch (e) { console.error('fantasma', e); } }; } };
B.DEATH.push(BL);

// ==== O HERDEIRO
B.on('newLife', (G, legado, old) => {
  const g = legado && old && old.gh; if (!g || !g.f || !G || !G.me) return;
  const p = G.npcs.find(x => !x.alive && x.first === old.me.first && x.g === old.me.g && SEU[x.rel]) || {}, h = hash(old.me.first + G.me.first + G.year);
  const og = old.gh.h, ga = X.HER[g.a] ? g.a : 'luz'; // a mesma mania duas gerações seguidas: na segunda é só uma linha, na terceira é silêncio
  G.gh = { h: { n: og && og.a === ga ? ((og.n || 0) + 1) % 3 : 0, a: ga, s: g.s ? 1 : 0, r: p.rel || (old.me.g === 'f' ? 'mae' : 'pai'), g: old.me.g, i: p.id || '', v: G.year + 5 + h % 8, z: G.year + 21 + (h >> 4) % 9, e: 0 } };
}, 70);
const casaH = (G, c) => { const h = (G && G.gh && G.gh.h) || { a: 'luz', s: 1, r: 'pai', g: 'm' }; return { z: X.HER[h.a] || X.HER.luz, c: Object.assign({ g: G.me.g, S: seu(h.r, h.g, '') + (G && ['mae', 'pai'].includes(h.r) && G.npcs.filter(p => p.rel === h.r).length > 1 && (G.npcs.find(p => p.id === h.i) || {}).first ? ' ' + G.npcs.find(p => p.id === h.i).first : '') }, c) }; };
const diz = (G, k) => { const o = casaH(G); return tx(o.z[k], o.c); };
const emCasa = G => !G.dead && !G.prison && !B.away() && seguro(() => { const t = CO.lugar(G).t; return t !== 'asilo' && t !== 'sem'; }, true);
const EV = B.ev({ id: 'gh_visita', p: 0, min: 12, max: 115, icon: '🏠', cond: G => !!(G.gh && G.gh.h && G.gh.h.e === 1), title: G => diz(G, 't'), text: G => diz(G, 'x'), dx: G => diz(G, 't').toLowerCase(),
  choices: [0, 1, 2].map(i => ({ t: G => casaH(G).z.c[i][0], fx: G => { const o = casaH(G); return { t: tx(o.z.c[i][1], o.c), icon: X.ATO[(G.gh && G.gh.h && G.gh.h.a) || 'luz'].ic, nolog: 1 }; } })) });
B.on('afterYear', G => {
  const h = G && G.gh && G.gh.h; if (!h || h.e > 2 || !emCasa(G)) return;
  if (!h.e) { if (G.me.age > 6) { h.e = h.n ? 3 : 1; if (h.n !== 2) B.log(diz(G, h.n ? 'n' : 'l')); } return; }
  if (h.e === 1) { if (G.year < h.v || G.me.age < 12 || G._queue.length > 2) return; h.e = 2; G.yr.pops = (G.yr.pops || 0) + 1; B.fireEvent(EV); return; }
  if (G.year >= h.z) { h.e = 3; B.log(diz(G, h.s ? 's' : 'f')); }
}, 60);
if (!DOM || !A) return;

const calmo = () => seguro(() => !!window.matchMedia('(prefers-reduced-motion: reduce)').matches, false);
const som = (L, v = 0.045) => { try { L.forEach((f, i) => B.som.tone(f, 1.3, 'sine', v, i * 0.15)); } catch (e) { } };
const NOTA = { luz: [523, 784], cafe: [392, 494, 587], chave: [1047, 1319], controle: [330, 262], cadeira: [294, 349], cortina: [440, 587, 698], quadro: [349, 330], relogio: [659, 622], bicho: [587, 784, 988], planta: [392, 523, 659] };
// o cômodo de verdade, com a mobília da vida que acabou, e o tempo passando nele
const casa = (P, v, st) => {
  if (v.onde === 'praca') { v.luz = 0; return A.base(v); }
  if (!P.cp) { P.cp = JSON.parse(JSON.stringify(P.G, (k, x) => (k === '_queue' || k === '_pending' || k === 'log' ? undefined : x))); P.cp.log = [{ age: P.me.age, year: P.G.year, items: [] }]; }
  const g0 = B.G, Lc = Object.assign({}, P.L0, { t: v.onde }); if (!BASE[P.L0.t]) Object.assign(Lc, SALA);
  let d; try { B.G = P.cp; d = CO.dados(P.cp, { L: Lc, hr: v.hr }); } finally { B.G = g0; }
  d.pets = []; d.bag = 0; d.giz = null; d.chin = (d.chin || []).slice(0, v.i < 3 && v.t !== 'nov' ? 2 : 0); d.pz = Object.assign({}, d.pz);
  const m = (k, id) => { if (d.pz[k]) d.pz[k] = [id, 0, '']; }, eu = { id: 'gheu', k: 'portaret', o: { b: d.eu, mo: '#e0a92e', r: -3 } }, nova = v.t === 'nov';
  if (v.i >= 4 || nova) { m('sofa', nova ? P.um(['d1', 'v2', 'b2', 'm1'], 'sf') : P.um(['v1', 'd1', 'm1', 'b2'], 'sg')); m('tapete', P.um(['v1', 'p1', 'd0'], 'tp')); }
  if (nova && !v.nv) { d.par = P.um(['d1', 'd3', 'd4'], 'pp'); d.parA = 0; }
  if (v.i === 5) { d.par = P.um(['v1', 'p1', 'v2', 'd1'].filter(x => x !== d.par), 'p5'); d.parA = 4; m('sofa', P.um(['m1', 'v3', 'p2', 'b1'], 'sh')); m('cortina', P.um(['d0', 'm1'], 'ct')); d.tv = 2; }
  d.ob = nova || v.i === 5 ? (d.ob || []).filter(o => /^(foto|casal|viagem|capsula)$/.test(o.k)).slice(0, nova ? 1 : 3) : d.ob || []; if (nova || v.i === 5) { d.gel = []; d.marcas = nova ? [] : d.marcas; }
  d.ob = [eu].concat(d.ob); if ((nova && !v.nv) || v.i === 5) { const b = p => [p.av.skin | 0, p.av.hair | 0, p.g, p.age, p.av.style | 0, 0, p.av.glasses ? 1 : 0, 3], G2 = v.gente.filter(p => p.novo && p.av); if (G2.length > 1) d.ob.splice(1, 0, { id: 'ghnv', k: 'foto', o: { p: [b(G2[0]), b(G2[1])], fu: '#dfe9d2', mo: '#e9e2d4' } }); }
  if (st.U.quadro != null) d.ob.forEach((o, i) => { const z = D.OB[o.k]; if (z && z.z === 'p') o.torto = 6 + (i % 3) * 1.5; });
  v.d = d; const b = A.base(v), pq = new Set(d.ob.filter(o => D.OB[o.k] && D.OB[o.k].z === 'p').map(o => o.id)); v.quadros = b.hits.filter(h => pq.has(h.id)); return b;
};
let aberto = null;
GH.abre = G => {
  if (!podeFicar(G)) return null; if (aberto) aberto();
  const P = plano(G), volta = !!(G.gh && G.gh.f && !G.gh.s), st = { U: {}, us: {}, of: {}, ec: {}, vz: {} }, quieto = calmo(), esc = B.esc;
  const tela = document.createElement('div'), outros = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName));
  tela.className = 'gh-tela' + (quieto ? ' gh-calmo' : ''); tela.tabIndex = -1; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', 'Depois do fim');
  tela.innerHTML = `<div class="gh-col"><header><div class="gh-jan" aria-hidden="true">${'<i></i>'.repeat(P.v.length)}</div><button class="gh-x" aria-label="Fechar"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z"/></svg></button></header><div class="gh-palco"><div class="gh-fundo"></div><svg class="gh-por" viewBox="0 0 360 300" aria-hidden="true" focusable="false"><g class="gh-m"></g><g class="gh-g"></g><g class="gh-p"></g><g class="gh-e2"></g><g class="gh-e"></g><g class="gh-f"></g></svg><div class="gh-veu"></div></div><div class="gh-tx"><h2></h2><p class="gh-q"></p><div class="gh-fala" aria-live="polite"></div><div class="gh-bt"></div></div></div>`;
  document.body.appendChild(tela); outros.forEach(e => { e.inert = true; });
  const $ = q => tela.querySelector(q), palco = $('.gh-palco'), fala = $('.gh-fala'), bt = $('.gh-bt'), jan = [...tela.querySelectorAll('.gh-jan i')]; let v = null, vez = 0, morto = false, rel = [], cor = {};
  const depois = (f, ms) => { rel.push(setTimeout(() => { if (!morto) f(); }, quieto ? Math.min(ms, 60) : ms)); };
  const poe = (q, s) => { $(q).innerHTML = s; };
  const eu = (xy, k = 1) => { const g = $('.gh-e'); g.style.transform = `translate(${xy[0]}px,${xy[1]}px) scale(${k})`; v.xy = xy; };
  const senta = () => { const l = A.lay(v).lugar; eu([v.C ? 198 : l[0] - (P.outro ? 34 : 0), l[1]]); };
  const base = () => { poe('.gh-fundo', casa(P, v, st).svg); };
  const marcas = novo => { poe('.gh-m', A.marcas(v, st.U) + A.enfeite(v) + (v.aceso ? A.luzCozinha(v, novo) : '') + (v.vai ? `<g transform="translate(${A.lay(v).sai[0]} ${A.lay(v).sai[1]})">${A.saida(saidaDe(P), 1)}</g>` : '')); };
  const pintaG = () => poe('.gh-g', A.gente(v, cor));
  const pet = (xy, vira) => { if (!v.bicho) return poe('.gh-p', ''); const g = $('.gh-p').firstElementChild; if (g) g.style.transform = `translate(${xy[0]}px,${xy[1]}px)`; else poe('.gh-p', A.bicho(v, xy[0], xy[1], vira)); };
  const diz2 = (L, cls = '') => { fala.innerHTML = L.filter(Boolean).map((t, i) => `<p class="${i ? 'gh-eco' : ''}${cls}" style="--i:${i}">${esc(t)}</p>`).join(''); tela.scrollTop = 0; };
  const botoes = L => { bt.innerHTML = L.map((b, i) => `<button class="gh-bb ${b.c || ''}" data-i="${i}">${b.ic ? `<span aria-hidden="true">${b.ic}</span>` : ''}${esc(b.t)}</button>`).join(''); bt.className = 'gh-bt' + (L.length > 1 ? ' gh-dois' : '') + (L.length < 3 ? ' gh-fixo' : ''); bt.querySelectorAll('button').forEach(e => { e.onclick = () => { if (bt.dataset.mudo) return; L[+e.dataset.i].fn(); }; }); };
  const foca = () => { try { tela.focus({ preventScroll: true }); } catch (e) { } };
  const quem = () => { const L = v.gente.filter(p => p.first).map(p => `${p.first} (${p.q || p.age})`); if (v.C) L.push('uma criança'); if (v.bicho && !v.bicho.rua) L.push(v.bicho.first); return (v.onde === 'praca' ? 'Na praça' : v.onde === 'asilo' ? 'Na casa de repouso' : 'Em casa') + (L.length ? ': ' + lista(L) : ''); };
  const opcoes = (L, fim) => L.map(k => ({ t: tx((v.onde === 'praca' && X.ATO[k].praca) || X.ATO[k].n, ctx(P, v)), ic: X.ATO[k].ic, fn: () => faz(k) })).concat(fim ? [{ t: fim, c: 'gh-lev', fn: passa }] : []);
  const monta = j => {
    v = P.v[j]; v.j = j; vez = 0; cor = {}; rel.forEach(clearTimeout); rel = []; tela.dataset.hr = v.hr; jan.forEach((e, k) => { e.className = k <= j ? 'on' : ''; }); base(); marcas(); pintaG(); poe('.gh-f', ''); poe('.gh-p', '');
    const y = A.lay(v), ini = v.gente.length > 2 && !P.outro ? y.lugar : y.eu; poe('.gh-e', `<g class="gh-boia">${A.vulto(env(P.me, 0), 34, 'feliz')}</g>`); eu(ini);
    if (P.outro && v.onde !== 'praca') { const o = ini === y.lugar ? y.eu : y.lugar; poe('.gh-e2', `<g transform="translate(${o[0]} ${o[1]}) scale(.94)"><g class="gh-boia" style="animation-delay:-1.2s">${A.vulto(P.outro, 34, 'feliz')}</g></g>`); } else poe('.gh-e2', '');
    const b = A.bichoXY(v); pet(b, b[0] < ini[0]);
    $('h2').textContent = v.natal ? (P.ano ? 'Ano-Novo' : 'Natal') + ', 15 anos depois' : B.anos(v.n) + ' depois'; $('.gh-q').textContent = quem(); const o = GH.abertura(P, v, st); diz2([o.a, o.e, o.s]);
    v.L = oferta(P, v, st); v.L.forEach(k => { st.of[k] = (st.of[k] || 0) + 1; }); botoes(opcoes(v.L)); tela.classList.remove('gh-baixo'); if (tela.scrollHeight > tela.clientHeight + 90) tela.classList.add('gh-baixo'); palco.classList.remove('gh-escuro'); som([262, 330, 392].map(f => f * (1 + (j % 3) * 0.125)), 0.03);
  };
  const faz = k => {
    const y = A.lay(v), r = reage(P, v, st, k, vez), fora = v.onde === 'praca' && !P.rua; vez++; if (!fora) { st.vz[k] = (st.vz[k] || 0) + 1; if (st.U[k] == null) st.U[k] = v.i; } v.feito = (v.feito || []).concat(k); som(NOTA[k]);
    if (k === 'cadeira') senta(); else if (k === 'luz' && v.onde !== 'praca' && v.gente.length < 3) eu(y.eu);
    if (k === 'quadro') base(); if (k === 'luz') v.aceso = 1; if (v.aceso) marcas(k === 'luz'); poe('.gh-f', A.efeito(v, k, v.xy));
    if (k === 'bicho' && v.bicho) pet([v.xy[0] + (v.xy[0] > 180 ? -34 : 36), Math.min(262, v.xy[1] + 92)]);
    cor = {}; if (r.q >= 0) cor[r.q] = { m: v.natal || v.i === 5 ? 'riso' : 'feliz', b: { luz: 'queixo', cafe: 'queixo', relogio: 'uma', quadro: 'uma', chave: 'cintura' }[k] || (v.i === 5 ? 'acena' : 'solto') }; if (v.natal) v.gente.forEach((p, i) => { cor[i] = Object.assign({ m: 'riso' }, cor[i]); }); pintaG();
    diz2([r.t]); bt.dataset.mudo = 1; setTimeout(() => { delete bt.dataset.mudo; }, quieto ? 0 : 420);
    if (v.i === 5) return botoes([{ t: 'Olhar mais um pouco', c: 'gh-lev', fn: porta }]);
    if (vez < 2) botoes(opcoes(v.L.filter(q => !v.feito.includes(q)))); else botoes([{ t: v.i === 4 ? 'Deixar passar bastante tempo' : 'Deixar o tempo passar', c: 'gh-lev', fn: passa }]); foca();
  };
  // tela baixa com letra grande: o palco encolhe e a tela desce até o texto aparecer inteiro em cima dos botões
  const cabe = () => { if (tela.scrollHeight > tela.clientHeight + 8) { tela.classList.add('gh-baixo'); tela.scrollTop = tela.scrollHeight; } };
  const passa = () => { B.sfx('tap'); bt.dataset.mudo = 1; palco.classList.add('gh-escuro'); fala.innerHTML = ''; bt.innerHTML = ''; depois(() => { delete bt.dataset.mudo; monta(v.j + 1); foca(); }, 620); };
  // a mania e a porta
  const porta = () => {
    B.sfx('tap'); v.vai = 1; poe('.gh-f', ''); marcas(); som([392, 523, 659, 784]); const S = X.SAIDA[saidaDe(P)]; st.m = st.m || maniaDe(P, st); if (v.xy !== A.lay(v).eu) eu(A.lay(v).eu);
    diz2([volta || P.rua ? '' : tx(X.MANIA, { m: st.m }), S.o].filter(Boolean)); botoes([{ t: S.b, c: 'gh-lev', fn: () => fim(1) }, { t: 'Ficar', fn: () => fim(0) }]); foca();
    cabe();
  };
  const fim = foi => {
    const u = Object.keys(st.U).sort((a, b) => (X.ATO[b].j || 0) - (X.ATO[a].j || 0) || (st.vz[b] || 0) - (st.vz[a] || 0) || st.U[a] - st.U[b]).slice(0, 3), g = { f: 1, s: foi, a: favorito(st), u, m: st.m || '', k: saidaDe(P) }; if (P.rua) g.r = 1; if (G.gh && G.gh.h) g.h = G.gh.h;
    if (B.G === G) { G.gh = g; if (B.sys.ach && B.sys.ach.check) B.sys.ach.check(true); B.save(); } const y = A.lay(v), L = despede(P, v, st, foi); bt.innerHTML = '';
    if (foi) { tela.classList.add('gh-indo'); eu([y.sai[0], y.sai[1] - 66], 0.86); som([523, 659, 784, 1047], 0.05); if (P.outro) $('.gh-e2').style.opacity = 0; depois(() => { palco.classList.add('gh-claro'); $('.gh-e').style.opacity = 0; if (v.C) { cor = {}; cor[v.gente.length - 1] = { m: 'riso', b: 'acena' }; pintaG(); } }, 1500); depois(() => { palco.classList.remove('gh-claro'); v.vai = 0; v.dica = ''; v.aceso = 0; marcas(); }, 3300); }
    else { senta(); v.vai = 0; v.dica = ''; marcas(); som([392, 330, 262]); }
    diz2(L, ' gh-dev'); depois(() => { botoes([{ t: 'Voltar', c: 'gh-lev', fn: fecha }]); foca(); cabe(); }, foi ? 2600 : 900);
  };
  const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(); } e.stopPropagation(); };
  const fecha = () => { if (morto) return; morto = true; aberto = null; rel.forEach(clearTimeout); document.removeEventListener('keydown', tecla, true); outros.forEach(e => { e.inert = false; }); tela.remove(); const c = document.querySelector('#scr-death .gh-cv'); if (c && B.G === G) { const pai = c.parentNode; c.outerHTML = BL.html(G); BL.mount(pai); } const b = document.querySelector('.gh-b1') || document.querySelector('.gh-cv'); if (b) b.focus({ preventScroll: true }); };
  $('.gh-x').onclick = () => { B.sfx('tap'); fecha(); }; document.addEventListener('keydown', tecla, true); aberto = fecha;
  if (volta) { (G.gh.u || []).forEach((k, i) => { if (X.ATO[k]) { st.U[k] = i + 1; st.vz[k] = 1; } }); st.m = G.gh.m; monta(P.v.length - 1); $('h2').textContent = 'Você ainda está aqui'; porta(); } else monta(0);
  foca(); return { tela, P, st, v: () => v };
};
B.css(`
.gh-cv{width:100%;max-width:420px;margin:2px auto 14px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 12px;font-size:14.5px;line-height:1.35;color:rgba(255,255,255,.72)}
.gh-b1{min-height:44px;padding:8px 4px;background:none;border:0;color:#ffdf9a;font:700 15.5px var(--f-t);text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.gh-foi{outline:0;flex-direction:column;background:rgba(255,255,255,.06);border-radius:16px;padding:12px 16px 8px;text-align:center}.gh-foi b{color:#ffdf9a;font:600 16px var(--f-t)}.gh-foi p{margin:4px 0;line-height:1.45}
.gh-tela{position:fixed;inset:0;z-index:400;background:#15131f;color:#f7f1e6;overflow:auto;outline:0;overscroll-behavior:contain}
.gh-col{min-height:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}
.gh-col header{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 4px 18px}
.gh-jan{display:flex;gap:7px}.gh-jan i{width:13px;height:15px;border-radius:3px 3px 1px 1px;background:#2b2840;transition:.8s}.gh-jan i.on{background:#ffd98a;box-shadow:0 0 10px rgba(255,217,138,.55)}
.gh-x{width:44px;height:44px;border:0;background:none;color:#f7f1e6;opacity:.75;display:grid;place-items:center;cursor:pointer}
.gh-palco{position:relative;width:100%;aspect-ratio:360/300;overflow:hidden;background:#15131f}
.gh-fundo,.gh-por,.gh-veu{position:absolute;left:0;bottom:0;width:100%;aspect-ratio:360/300}.gh-fundo>svg{display:block;width:100%;height:100%}.gh-baixo .gh-palco{aspect-ratio:360/206}
.gh-veu{background:#15131f;opacity:0;pointer-events:none;transition:opacity .55s}.gh-escuro .gh-veu{opacity:1}.gh-claro .gh-veu{background:#fff4d6;opacity:.96;transition:opacity 1.2s}
.gh-e{transition:transform 1.1s cubic-bezier(.4,0,.2,1),opacity .9s}.gh-e2{transition:opacity 1.4s}.gh-indo .gh-e{transition-duration:1.7s,.9s}.gh-pet{transition:transform 1s ease-in-out}
.gh-boia{animation:ghBoia 2.6s ease-in-out infinite alternate}
.gh-tx{flex:1;display:flex;flex-direction:column;padding:14px 20px 0}
.gh-tx h2{margin:0;font:600 22px/1.15 var(--f-t);color:#ffdf9a}.gh-q{margin:3px 0 10px;font-size:14px;line-height:1.35;color:rgba(247,241,230,.68)}
.gh-fala{flex:1;min-height:92px}.gh-fala p{margin:0 0 9px;font-size:18px;line-height:1.42;text-wrap:pretty;animation:ghEntra .5s both;animation-delay:calc(var(--i)*.35s)}.gh-fala .gh-eco{font-size:16.5px;color:rgba(247,241,230,.82)}
.gh-fala .gh-dev{animation-duration:1s;animation-delay:calc(var(--i)*1.1s)}
@keyframes ghEntra{from{opacity:0;transform:translateY(5px)}}
.gh-bt{display:grid;gap:9px;padding:12px 0 calc(14px + env(safe-area-inset-bottom))}.gh-fixo{position:sticky;bottom:0;background:linear-gradient(transparent,#15131f 14px)}.gh-bt.gh-dois{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.gh-bb{min-height:52px;padding:9px 12px;border:1.5px solid rgba(255,223,154,.32);border-radius:14px;background:#231f33;color:#f7f1e6;font:600 15.5px/1.2 var(--f-t);display:flex;align-items:center;gap:9px;text-align:left;cursor:pointer}.gh-bb span{font-size:19px;flex:none}
.gh-bb:active{transform:scale(.98)}.gh-bb:focus-visible,.gh-x:focus-visible,.gh-b1:focus-visible{outline:3px solid #ffdf9a;outline-offset:2px}
.gh-lev{background:#ffdf9a;color:#2a2036;border-color:transparent}.gh-lev,.gh-lev+.gh-bb{justify-content:center;text-align:center}
@media (max-height:680px){.gh-tela:not(.gh-baixo) .gh-palco{aspect-ratio:360/270}.gh-tx{padding-top:10px}.gh-fala{min-height:70px}.gh-fala p{font-size:17px}.gh-fala .gh-eco{font-size:16px}.gh-bb{min-height:46px;padding:6px 10px;gap:7px}.gh-col header{padding-top:0;padding-bottom:0}.gh-fala p{margin-bottom:6px;line-height:1.36}.gh-q{margin-bottom:6px}}
.gh-calmo *{animation:none!important;transition:none!important}.gh-calmo .gh-sopro,.gh-calmo .gh-pano{display:none}
`);
})();
