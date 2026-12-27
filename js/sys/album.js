/* BoboLife — Álbum de fotos: polaroides automáticas nos marcos da vida, faixa "A vida em fotos" na tela de morte e álbum da família que passa de geração em geração */
'use strict';
(function () {
const B = window.B;
const AL = (B.sys = B.sys || {}).album = {};
const MAX = 24;       // fotos por vida
const FAM_MAX = 8;    // antepassados guardados no álbum da família
const FAM_PH = 8;     // fotos por antepassado
const LOG_MAX = 4;    // linhas no diário por vida
const esc = s => B.esc(s);
const oo = g => (g === 'f' ? 'a' : 'o');

// ======================================================================
// formato compacto (vai para o save; nada de SVG)
// G.album = { v: avatar, b: país natal, c: país atual, d: 'marcos feitos', s: [ids vistos], dg: nº de diplomas vistos,
//             mi: nº de momentos vistos, n: linhas no diário, pl: [linhas pendentes], p: [fotos], f: [antepassados] }
// foto = [tipo, idade, ano, contexto, s?, outra pessoa?, adesivo?, avatar?]  (zeros finais cortados)
//   contexto = dígito de humor + letras (c realeza, f famoso, h cabelo colorido, m moicano, b calvície, o óculos, e espinhas,
//              k uniforme escolar, s terno, p polo) + ':idDoEmprego.nível' (só no primeiro emprego e na formatura militar)
//   outra pessoa = [gênero+avatar, idade, nome, id?]
// antepassado = { n, l, g, v, b, d, x, gen, p: [fotos] }
// ======================================================================
const avCode = av => {
  if (!av || typeof av !== 'object') return '';
  const c = n => (B.clamp(n | 0, 0, 35)).toString(36);
  return c(av.skin) + c(av.hair) + c(av.style) + c(av.eye) + (av.glasses ? 1 : 0) + (av.beard ? 1 : 0) + (av.freckles ? 1 : 0)
    + (av.tx == null ? '' : c(av.tx) + c((av.cs | 0) / 36) + c((av.cs | 0) % 36) + (av.ct || '')); // textura, semente do corte e corte escolhido (js/avatar.js)
};
const avDec = s => {
  s = String(s || '');
  if (s.length < 7) return null;
  const n = i => parseInt(s[i], 36) || 0;
  const av = { skin: n(0), hair: n(1), style: n(2), eye: n(3), glasses: s[4] === '1', beard: s[5] === '1', freckles: s[6] === '1' };
  if (s.length > 9) { av.tx = n(7); av.cs = n(8) * 36 + n(9); if (s.length > 10) av.ct = s.slice(10); }
  return av;
};
const trim = ph => { while (ph.length > 4 && !ph[ph.length - 1]) ph.pop(); return ph; };

// ======================================================================
// tipos de foto: prioridade (as mais importantes ficam quando o álbum lota), adesivo, fundo
// ======================================================================
const BG = {
  sky: 'linear-gradient(160deg,#e9f1fb,#d3e2f4)',
  baby: 'linear-gradient(160deg,#e3f2ff,#fde3ee)',
  school: 'linear-gradient(160deg,#fff6d8,#ffe0a3)',
  party: 'radial-gradient(#ff5a4e 1.4px,transparent 2px) 0 0/22px 22px,radial-gradient(#4d7cfe 1.4px,transparent 2px) 11px 11px/22px 22px,linear-gradient(160deg,#f1e8ff,#ffdcec)',
  deb: 'radial-gradient(#fff 1.3px,transparent 2px) 0 0/18px 18px,linear-gradient(160deg,#ffe6f2,#f5c3dd)',
  grad: 'linear-gradient(160deg,#e4f6ea,#c6e8d3)',
  work: 'linear-gradient(160deg,#eef1f6,#d6dde8)',
  love: 'radial-gradient(#ffffff 1.3px,transparent 2px) 0 0/16px 16px,linear-gradient(160deg,#fff4f7,#ffd9e4)',
  home: 'linear-gradient(#cfe9ff 64%,#a6d488 64%)',
  road: 'linear-gradient(#d9ecff 66%,#9aa3ad 66% 70%,#c7ccd2 70%)',
  sea: 'linear-gradient(#bfe6ff 62%,#7cc7e8 62%)',
  beach: 'linear-gradient(#c4e8ff 52%,#69c3e0 52% 66%,#ffe2a8 66%)',
  stage: 'radial-gradient(circle at 50% 0,#fff3b8,transparent 62%),linear-gradient(160deg,#3a2f5c,#1f1a33)',
  gold: 'linear-gradient(160deg,#fbeab9,#e6c264)',
  space: 'radial-gradient(#fff 1px,transparent 1.6px) 0 0/16px 16px,radial-gradient(#cfe2ff .8px,transparent 1.3px) 8px 6px/23px 23px,linear-gradient(160deg,#27245a,#0f0d22)',
  night: 'radial-gradient(circle at 50% -10%,#d8ffb0,transparent 58%),linear-gradient(160deg,#22303a,#11181d)',
  luck: 'linear-gradient(160deg,#e7ffe1,#b8efa6)',
  pink: 'linear-gradient(160deg,#ffeef4,#ffd3e3)',
  dream: 'linear-gradient(160deg,#eee8ff,#d2c6ff)',
  tree: 'linear-gradient(160deg,#eef6e6,#d4e9c1)'
};
// p = prioridade base · ic = adesivo · bg = fundo · L = vale uma linha no diário (só a primeira de cada tipo)
const K = {
  nas: { p: 100, ic: '🍼', bg: 'baby' },
  aul: { p: 74, ic: '🎒', bg: 'school' },
  q15: { p: 68, ic: '🎂', bg: 'party' },
  m18: { p: 76, ic: '🎉', bg: 'party' },
  fem: { p: 70, ic: '🎓', bg: 'grad' },
  fac: { p: 86, ic: '🎓', bg: 'grad', L: 1 },
  tec: { p: 72, ic: '🛠️', bg: 'grad' },
  mes: { p: 64, ic: '📜', bg: 'grad' },
  dou: { p: 66, ic: '📜', bg: 'grad' },
  mil: { p: 77, ic: '🎖️', bg: 'grad' },
  inf: { p: 45, ic: '💻', bg: 'grad' },
  emp: { p: 80, ic: '💼', bg: 'work' },
  cas: { p: 96, ic: '💒', bg: 'love', L: 1 },
  fil: { p: 92, ic: '👶', bg: 'baby', L: 1 },
  net: { p: 67, ic: '👶', bg: 'baby' },
  amr: { p: 46, ic: '💘', bg: 'love' },
  bod: { p: 65, ic: '🥇', bg: 'love' },
  cs: { p: 72, ic: '🔑', bg: 'home' },
  car: { p: 56, ic: '🚗', bg: 'road' },
  pai: { p: 76, ic: '🧳', bg: 'sea', L: 1 },
  fam: { p: 75, ic: '⭐', bg: 'stage' },
  rei: { p: 94, ic: '👑', bg: 'gold', L: 1 },
  pos: { p: 88, ic: '🏛️', bg: 'gold' },
  via: { p: 52, ic: '✈️', bg: 'sea' },
  esp: { p: 84, ic: '🚀', bg: 'space', L: 1 },
  apo: { p: 78, ic: '🏖️', bg: 'beach' },
  a80: { p: 68, ic: '🎂', bg: 'party' },
  a100: { p: 97, ic: '💯', bg: 'party', L: 1 },
  meg: { p: 70, ic: '🍀', bg: 'luck', L: 1 },
  can: { p: 60, ic: '🎗️', bg: 'pink' },
  son: { p: 58, ic: '🌠', bg: 'dream' },
  et: { p: 50, ic: '🛸', bg: 'night' },
  leg: { p: 90, ic: '🌳', bg: 'tree' },
  ret: { p: 40, ic: '🖼️', bg: 'sky' }
};
const GRAD = new Set(['fem', 'fac', 'tec', 'mes', 'dou', 'inf']);
const PARTY = new Set(['m18', 'a80', 'a100']);
// prioridade real: a 2ª foto do mesmo tipo vale menos que a 1ª
const prios = list => { const seen = {}; return list.map(ph => { const k = ph[0], n = seen[k] = (seen[k] || 0) + 1; return ((K[k] || K.ret).p) - (n - 1) * 8; }); };
// fotos-chave: as de maior prioridade, em ordem cronológica
const keyPhotos = (list, n) => {
  const pr = prios(list);
  return list.map((ph, i) => ({ ph, i, p: pr[i] })).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, n).sort((a, b) => a.i - b.i).map(x => x.ph);
};
AL.keyPhotos = keyPhotos;

// ======================================================================
// estado
// ======================================================================
const has = (a, k) => (' ' + (a.d || '') + ' ').includes(' ' + k + ' ');
const cnt = (a, k) => (a.d || '').split(' ').filter(x => x === k).length;
const mark = (a, k) => { a.d = a.d ? a.d + ' ' + k : k; };
const seen = (a, id) => Array.isArray(a.s) && a.s.includes(id);
const see = (a, id) => { if (!id) return; a.s = Array.isArray(a.s) ? a.s : []; if (!a.s.includes(id)) a.s.push(id); };
const npcsOf = (G, rels) => (Array.isArray(G.npcs) ? G.npcs : []).filter(p => p && rels.includes(p.rel));
const degreesOf = G => (G.edu && Array.isArray(G.edu.degrees) ? G.edu.degrees : []);
const momentsOf = G => (Array.isArray(G.moments) ? G.moments : []);
const BIKE = /patinete|bicicleta|bike|skate/i;
const ownCasa = (G, minAge) => (G.assets || []).find(a => a && a.kind === 'casa' && !a.si && (a.bought == null || a.bought >= minAge));
const ownCarro = (G, minAge) => (G.assets || []).find(a => a && a.kind === 'carro' && a.cat !== 'bike' && !BIKE.test(a.name || '') && (a.bought == null || a.bought >= minAge));

const fresh = G => ({ v: avCode(G.me && G.me.av), b: G.country || 'BR', c: G.country || 'BR', d: '', s: [], dg: degreesOf(G).length, mi: momentsOf(G).length, n: 0, p: [], f: [] });
// album criado no meio da vida (save antigo, herdeiro): o que já aconteceu não vira foto retroativa
const baseline = (G, a) => {
  a.dg = degreesOf(G).length; a.mi = momentsOf(G).length; a.c = G.country || a.c;
  for (const p of npcsOf(G, ['conjuge', 'filho', 'neto', 'enteado'])) see(a, p.id);
  const age = G.me.age;
  const done = k => { if (!has(a, k)) mark(a, k); };
  if (age > 7) done('aul');
  if (age > 15) done('q15');
  if (age > 18) done('m18');
  if (age > 80) done('a80');
  if (G.job || (G.jobsHad || []).length) done('emp');
  if ((G.flags && G.flags.retired) || (G.ml && G.ml.st === 'reserva')) done('apo');
  if ((G.fame || 0) >= 60) done('fam');
  if (G.royal && G.royal.crowned != null && G.royal.crowned !== age) done('rei');
  if ((G.space && G.space.inSpace) || (G.flags && G.flags.space)) done('esp');
  if ((G.assets || []).some(x => x && x.kind === 'casa')) done('cs');
  if ((G.assets || []).some(x => x && x.kind === 'carro')) done('car');
  if (npcsOf(G, ['namorado', 'noivo', 'conjuge', 'ex', 'excon']).length) done('amr');
  if (npcsOf(G, ['neto']).length) done('net');
};
const st = (G = B.G) => {
  if (!G || !G.me) return null;
  const a = G.album;
  if (a && typeof a === 'object' && Array.isArray(a.p)) return a;
  const n = fresh(G);
  if (a && typeof a === 'object' && Array.isArray(a.f)) n.f = a.f;
  G.album = n;
  if (G.me.age > 0) baseline(G, n);
  return n;
};
AL.st = st;

// ======================================================================
// tirar a foto
// ======================================================================
const moodDigit = G => B.clamp(Math.round(((G.me && G.me.hap) || 60) / 10) + 1, 5, 9);
const isRoyal = G => (G.royal ? ['monarch', 'heir', 'emerito'].includes(G.royal.st) : G.mode === 'royal');
const realNW = G => { let nw = G.money || 0; try { nw = B.netWorth(G); } catch (e) { } return nw / (G.cpi || 1); };
const ctxOf = (G, k, age, withJob) => {
  const me = G.me, tr = Array.isArray(me.traits) ? me.traits : [], dis = id => Array.isArray(G.dis) && G.dis.some(d => d && d.id === id);
  let c = String(moodDigit(G));
  if (isRoyal(G)) c += 'c';
  if ((G.fame || 0) >= 60 && age >= 6) c += 'f';
  if (age >= 13 && age <= 29 && (tr.includes('artista') || tr.includes('aventureiro'))) c += 'h';
  if (me.g !== 'f' && age >= 13 && age <= 40 && tr.includes('encrenqueiro')) c += 'm';
  if (dis('calvicie')) c += 'b';
  if (dis('miopia')) c += 'o';
  if (age >= 11 && dis('acne')) c += 'e';
  if (age >= 6 && age <= 17 && G.edu && ['fund', 'medio'].includes(G.edu.stage)) c += 'k';
  const nw = realNW(G);
  if (age >= 18 && nw >= 3e6) c += 's'; else if (age >= 16 && nw >= 4e5) c += 'p';
  if (withJob && G.job && G.job.id && B.jobDef && B.jobDef(G.job.id)) c += ':' + G.job.id + '.' + (G.job.lvl | 0);
  return c;
};
// outra pessoa na foto (cônjuge, filho, mãe...) — cópia rasa e compacta
const who = (p, ageAt) => p ? trim([(p.g === 'f' ? 'f' : 'm') + avCode(p.av), Math.max(0, ageAt | 0), String(p.first || ''), p.id || 0]) : 0;

const capLine = (ph, own) => { const c = AL.caption(ph, own); return c.t; };
const snap = (G, a, k, o = {}) => {
  const age = o.age != null ? Math.max(0, Math.min(o.age, G.me.age)) : G.me.age;
  const ph = trim([k, age, G.year - (G.me.age - age), ctxOf(G, k, age, o.job), o.s || 0, o.o || 0, o.i || 0, 0]);
  const av = avCode(G.me.av); if (av && av !== a.v) { while (ph.length < 7) ph.push(0); ph[7] = av; }
  mark(a, k); // marca mesmo se a foto não couber: nada de tentar de novo todo ano
  const def = K[k] || K.ret;
  const first = !a.p.some(x => x[0] === k);
  // álbum cheio: sai a foto menos importante (se a nova valer mais); no empate, sai a mais recente
  if (a.p.length >= MAX) {
    const sorted = a.p.concat([ph]).sort((x, y) => x[1] - y[1]);
    const pr = prios(sorted);
    let lo = 0; for (let i = 1; i < sorted.length; i++) if (pr[i] <= pr[lo]) lo = i;
    if (sorted[lo] === ph) return null;
    a.p.splice(a.p.indexOf(sorted[lo]), 1);
  }
  let i = a.p.length; while (i > 0 && a.p[i - 1][1] > age) i--;
  a.p.splice(i, 0, ph);
  if (def.L && first && (a.n || 0) < LOG_MAX && !G.dead) {
    a.n = (a.n || 0) + 1;
    // o bebê ainda pode ser rebatizado logo depois: no diário, sem o nome
    const kg = k === 'fil' && Array.isArray(o.o) && String(o.o[0])[0] === 'f';
    const line = k === 'fil' ? `📸 Foto nova no álbum: ${/a$/.test(String(o.s || '')) ? 'a chegada' : 'o nascimento'} ${kg ? 'da sua primeira filha' : 'do seu primeiro filho'}.` : `📸 Foto nova no álbum: “${capLine(ph, ownerOf(G))}”.`;
    if (o.quiet) (a.pl = a.pl || []).push(line); else B.log(line);
  }
  return ph;
};
const once = (G, a, k, o) => (has(a, k) ? null : snap(G, a, k, o));

// ======================================================================
// detectar marcos (lendo o estado real e os momentos marcantes)
// ======================================================================
const roman = n => { n = Math.max(1, n | 0); const R = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of R) while (n >= v) { s += r; n -= v; } return s; };
const findBy = (G, name, rels) => npcsOf(G, rels).find(p => p.first === name) || null;
// "Viajou para Japão" (texto do momento) → "Viagem para o Japão"
const DEST = { 'Japão': 'Viagem para o Japão', 'Praia no Nordeste': 'Praia no Nordeste', 'Serra Gaúcha': 'Viagem para a Serra Gaúcha', 'Safári na África': 'Safári na África', 'Maldivas': 'Viagem para as Maldivas', 'Parques em Orlando': 'Parques de Orlando', 'Fernando de Noronha': 'Viagem para Noronha' };
const tripCap = t => { const r = /^Viajou para (.+)$/.exec(t); if (r && DEST[r[1]]) return DEST[r[1]]; return t.replace(/^Viajou /, 'Viagem '); };
const kidMoment = (G, id) => momentsOf(G).find(m => m && m.pid === id && m.icon === '👶');

const fromMoment = (G, a, m, quiet) => {
  const t = String(m.t || ''), q = { age: m.age, quiet };
  let r;
  if (t === 'Primeiro dia de aula') { if (m.age <= 8) once(G, a, 'aul', q); return; }
  if ((r = /^Formou-se (.+?) como (.+)$/.exec(t))) return once(G, a, 'mil', Object.assign(q, { s: `${r[1]} como ${r[2]}`, job: true }));
  if (/^Formou-se no curso de informática/.test(t)) return once(G, a, 'inf', q);
  if (/^Foi ao espaço/.test(t)) return once(G, a, 'esp', Object.assign(q, { s: 't' }));
  if (/^Viajou /.test(t) || /^Mochilão/.test(t)) {
    if (cnt(a, 'via') >= 2 || m.age < 3) return;
    return snap(G, a, 'via', Object.assign(q, { s: tripCap(t), i: m.icon || 0, multi: 1 }));
  }
  if (/^GANHOU NA MEGA-BOBO/i.test(t)) return once(G, a, 'meg', q);
  if (/^Venceu o câncer/.test(t)) return once(G, a, 'can', q);
  if ((r = /^Eleit[oa] (?!para )(.+)$/.exec(t)) && m.icon === '🏛️') { const pr = /^president/.test(r[1]); if (cnt(a, 'pos') < (pr ? 3 : 2)) snap(G, a, 'pos', Object.assign(q, { s: B.cap(r[1]), i: pr ? (B.COUNTRIES && B.COUNTRIES[G.country] || {}).flag || 0 : 0, multi: 1 })); return; } // a primeira posse, a segunda e a da Presidência
  if ((r = /^Realizou o sonho: (.+)$/.exec(t))) return once(G, a, 'son', Object.assign(q, { s: r[1] }));
  if (/^Foi abduzid/.test(t)) return once(G, a, 'et', q);
  if ((r = /^Bodas de ouro com (.+)$/.exec(t))) {
    const sp = findBy(G, r[1], ['conjuge']) || (B.spouse && B.spouse());
    return once(G, a, 'bod', Object.assign(q, { o: sp ? who(sp, sp.age - (G.me.age - m.age)) : 0 }));
  }
  if (/^Passou para a reserva/.test(t)) return once(G, a, 'apo', Object.assign(q, { s: 'r' }));
};
const fromDegree = (G, a, d, quiet, ag) => {
  d = String(d || '');
  const q = { quiet, age: ag };
  if (d === 'Ensino Fundamental' || /^Bacharelado em Ciências (Militares|Navais|Aeronáuticas)/.test(d)) return;
  if (/^Ensino Médio/.test(d)) return once(G, a, 'fem', Object.assign(q, { s: /EJA/.test(d) ? 'EJA' : 0 }));
  let r;
  if ((r = /^Mestrado em (.+)$/.exec(d))) return once(G, a, 'mes', Object.assign(q, { s: r[1] }));
  if ((r = /^Doutorado em (.+)$/.exec(d))) return once(G, a, 'dou', Object.assign(q, { s: r[1] }));
  if (/^Técnico em /.test(d) || (B.TECH || []).some(m => m.name === d)) return once(G, a, 'tec', Object.assign(q, { s: d }));
  if (cnt(a, 'fac') >= 2) return;
  const ead = /^Graduação EAD em /.test(d);
  const name = d.replace(/^Graduação EAD em /, '').split(' (')[0].trim();
  if (name) snap(G, a, 'fac', Object.assign(q, { s: ead ? name + '|EAD' : name, multi: 1 }));
};

let BUSY = false; // B.log dentro do scan pode redesenhar a tela: nada de scan dentro de scan
const scan = (G = B.G, quiet) => {
  if (!G || !G.me || BUSY) return;
  const a = st(G); if (!a) return;
  BUSY = true;
  try {
    const me = G.me, age = me.age;
    // linhas guardadas de fotos tiradas fora da virada do ano
    if (!quiet && Array.isArray(a.pl) && a.pl.length) { if (!G.dead) for (const l of a.pl) B.log(l); delete a.pl; }
    // momentos marcantes novos
    const ms = momentsOf(G);
    if (a.mi > ms.length) a.mi = ms.length;
    for (let i = a.mi | 0; i < ms.length; i++) { const m = ms[i]; if (m) try { fromMoment(G, a, m, quiet); } catch (e) { console.error('album momento', e); } }
    a.mi = ms.length;
    // diplomas novos
    const dg = degreesOf(G);
    if (a.dg > dg.length) a.dg = dg.length;
    const mf = ms.filter(m => m && /^(Formou-se|Se formou|Concluiu)/.test(m.t)).pop(); // a formatura que aconteceu num popup só é vista na virada seguinte
    for (let i = a.dg | 0; i < dg.length; i++) fromDegree(G, a, dg[i], quiet, mf && G.me.age - mf.age === 1 ? mf.age : undefined);
    a.dg = dg.length;
    // casamento (cônjuge novo)
    for (const p of npcsOf(G, ['conjuge'])) {
      if (!p.alive || seen(a, p.id)) continue;
      see(a, p.id);
      if (cnt(a, 'cas') >= 3) continue;
      const at = typeof p.married === 'number' && p.married <= age && p.married >= age - 3 ? p.married : age;
      snap(G, a, 'cas', { age: at, quiet, o: who(p, (p.age | 0) - (age - at)), s: G.royal ? 'r' : 0, multi: 1 });
    }
    // filhos (até 4 fotos)
    for (const p of npcsOf(G, ['filho'])) {
      if (seen(a, p.id)) continue;
      see(a, p.id);
      if (cnt(a, 'fil') >= 4) continue;
      const m = kidMoment(G, p.id);
      const at = m && m.age <= age ? m.age : age - ((p.age | 0) >= 1 ? 1 : 0);
      const n = cnt(a, 'fil') + 1;
      snap(G, a, 'fil', { age: at, quiet, o: who(p, (p.age | 0) - (age - at)), s: n + (m && /^Adotou/.test(m.t) ? 'a' : ''), multi: 1 });
    }
    for (const p of npcsOf(G, ['enteado'])) see(a, p.id);
    // primeiro neto
    if (!has(a, 'net')) {
      const ns = npcsOf(G, ['neto']).filter(p => p.alive && !seen(a, p.id)).sort((x, y) => (x.age | 0) - (y.age | 0));
      if (ns.length) {
        const n = ns[0], off = (n.age | 0) === 1 ? 1 : 0;
        snap(G, a, 'net', { age: age - off, quiet, o: who(n, (n.age | 0) - off) });
        ns.forEach(p => see(a, p.id));
      }
    }
    // primeiro amor
    if (!has(a, 'amr') && age >= 13) {
      const pt = npcsOf(G, ['namorado', 'noivo']).find(p => p.alive && (p.age | 0) >= 13);
      if (pt) {
        // o álbum passa na virada: vale a idade em que o namoro começou; quem já namorou antes não está no primeiro amor
        const d = Math.min(3, pt.together | 0, age - 13), outro = ((G.flags && G.flags.partners) | 0) > 1 || npcsOf(G, ['ex', 'excon', 'conjuge']).length > 0;
        once(G, a, 'amr', { age: age - d, quiet, o: who(pt, (pt.age | 0) - d), s: outro ? 'n' : 0 });
      }
      else if (npcsOf(G, ['conjuge']).length) mark(a, 'amr');
    }
    // primeiro emprego
    if (!has(a, 'emp') && G.job) {
      const d = G.job.id && B.jobDef ? B.jobDef(G.job.id) : null;
      const t = (B.jobTitle && B.jobTitle()) || G.job.custom || '';
      const mc = momentsOf(G).find(m => m && /^Contratad/.test(m.t)); // o álbum passa na virada: vale a idade da contratação
      snap(G, a, 'emp', { quiet, s: t || 0, i: (d && d.icon) || 0, job: true, age: mc && mc.age >= age - 1 ? mc.age : age });
    }
    // aposentadoria
    if (!has(a, 'apo') && G.flags && G.flags.retired && age >= 40) { const ma = momentsOf(G).find(m => m && m.t === 'Aposentou-se'); once(G, a, 'apo', { quiet, age: ma && ma.age >= age - 1 ? ma.age : age }); }
    // casa própria e primeiro carro
    if (!has(a, 'cs') && age >= 16) { const h = ownCasa(G, 16); if (h) snap(G, a, 'cs', { quiet, s: h.name || 0, i: h.icon || 0 }); }
    if (!has(a, 'car') && age >= 16) { const c = ownCarro(G, 16); if (c) snap(G, a, 'car', { quiet, s: (/moto/i.test(c.name || '') ? 'moto|' : '') + (c.name || ''), i: c.icon || 0 }); }
    // mudança de país
    if (G.country && a.c !== G.country) {
      const k = G.country, fl = B.COUNTRIES && B.COUNTRIES[k] && B.COUNTRIES[k].flag; a.c = k;
      const mm = ms.filter(m => m && m.icon === fl && /^(Mudou-se|Voltou) para/.test(m.t || '')).pop(); // o álbum passa na virada: vale a idade da mudança
      if (cnt(a, 'pai') < 2 && age >= 1) snap(G, a, 'pai', { age: mm && mm.age >= age - 1 ? mm.age : age, quiet, s: k, i: (B.COUNTRIES && B.COUNTRIES[k] && B.COUNTRIES[k].flag) || 0, multi: 1 });
    }
    // fama
    if (!has(a, 'fam') && (G.fame || 0) >= 60 && !G.royal && age >= 8) once(G, a, 'fam', { quiet, s: (G.followers || 0) >= 1000 ? B.short(G.followers) : 0 });
    // coroação
    const R = G.royal;
    if (!has(a, 'rei') && R && R.st === 'monarch') {
      const at = typeof R.crowned === 'number' && R.crowned <= age && R.crowned >= age - 2 ? R.crowned : age;
      snap(G, a, 'rei', { age: at, quiet, s: `${me.g === 'f' ? 'Rainha' : 'Rei'} ${me.first} ${roman(R.num || 1)}` });
    }
    // missão espacial
    if (!has(a, 'esp') && G.space && G.space.inSpace) once(G, a, 'esp', { quiet, s: 'm' });
    // aniversários redondos (só na idade certa; preso ou em Marte, passa)
    const away = !!(G.prison || (G.space && G.space.away));
    for (const [k, n] of [['q15', 15], ['m18', 18], ['a80', 80], ['a100', 100]]) {
      if (has(a, k)) continue;
      if (age === n && !away) snap(G, a, k, { quiet }); else if (age >= n) mark(a, k);
    }
  } catch (e) { console.error('album scan', e); }
  finally { BUSY = false; delete a._busy; }
};
AL.scan = scan;

// ======================================================================
// legendas (concordância pelo gênero do dono da foto)
// ======================================================================
const firstLow = s => (s ? s[0].toLowerCase() + s.slice(1) : s);
const praP = k => {
  const TR = B.sys && B.sys.travel;
  try { if (TR && TR.praP) return TR.praP(k); } catch (e) { }
  const c = B.COUNTRIES && B.COUNTRIES[k];
  return 'para ' + ((c && c.name) || 'longe');
};
// nome atual da pessoa (o bebê pode ter sido rebatizado depois da foto)
const oName = o => {
  if (!o) return '';
  const G = B.G;
  if (o[3] && G && Array.isArray(G.npcs)) { const p = G.npcs.find(x => x && x.id === o[3]); if (p && p.first) return p.first; }
  return o[2] || '';
};
AL.caption = (ph, own) => {
  const k = ph[0], s = ph[4] ? String(ph[4]) : '', o = ph[5] || null, g = (own && own.g) || 'm', x = oo(g), f = g === 'f';
  const def = K[k] || K.ret;
  let t = '', sub = '', ic = ph[6] || def.ic;
  const nm = oName(o);
  switch (k) {
    case 'nas': t = `Bem-vind${x} ao mundo!`; if (nm) sub = `com a mãe, ${nm}`; break;
    case 'aul': t = 'Primeiro dia de aula'; break;
    case 'q15': if (f) { t = 'Festa de 15 anos'; ic = '👑'; } else t = '15 anos!'; break;
    case 'm18': t = '18 anos: maior de idade!'; break;
    case 'fem': t = s === 'EJA' ? `Formad${x} no supletivo` : 'Formatura do Ensino Médio'; break;
    case 'fac': { const [n, e] = s.split('|'); t = `Formad${x} em ${n || 'uma faculdade'}`; if (e) sub = 'curso a distância'; break; }
    case 'tec': t = `Formad${x} ${firstLow(f ? B.fem(s || 'Técnico') : (s || 'Técnico'))}`; break;
    case 'mes': t = `${f ? 'Mestra' : 'Mestre'} em ${s || 'algo complicado'}`; break;
    case 'dou': t = `${f ? 'Doutora' : 'Doutor'} em ${s || 'algo complicado'}`; break;
    case 'mil': { const [w, r] = s.split(' como '); t = `Formatura ${w || 'militar'}`; if (r) sub = r; break; }
    case 'inf': t = `Formad${x} em informática`; sub = 'na melhor idade'; break;
    case 'emp': if (s && s.length <= 20) t = `Primeiro emprego: ${s}`; else { t = 'Primeiro emprego'; sub = s; } break;
    case 'cas': t = `${s === 'r' ? 'Casamento real' : 'Casamento'}${nm ? ' com ' + nm : ''}`; break;
    case 'fil': {
      const n = parseInt(s, 10) || 1, ad = /a$/.test(s), kg = o && String(o[0])[0] === 'f';
      t = ad ? `${nm || 'A criança'} chegou!` : `Nasceu ${nm || (kg ? 'a bebê' : 'o bebê')}!`;
      sub = n === 1 ? (kg ? 'a primeira filha' : 'o primeiro filho') : `${n}${kg ? 'ª filha' : 'º filho'}`;
      break;
    }
    case 'net': { const kg = o && String(o[0])[0] === 'f'; t = `${kg ? 'Primeira neta' : 'Primeiro neto'}${nm ? ': ' + nm : ''}`; break; }
    case 'amr': t = s === 'n' ? 'Um novo amor' : 'Primeiro amor'; if (nm) sub = `com ${nm}`; break;
    case 'bod': t = 'Bodas de ouro'; if (nm) sub = `com ${nm}`; break;
    case 'cs': t = 'Casa própria!'; sub = s; break;
    case 'car': { const moto = /^moto\|/.test(s); t = moto ? 'Primeira moto' : 'Primeiro carro'; sub = s.replace(/^moto\|/, ''); break; }
    case 'pai': {
      const back = own && own.b && s === own.b;
      t = `${back ? 'De volta' : 'Mudança'} ${praP(s)}`;
      if (!ph[6] && B.COUNTRIES && B.COUNTRIES[s]) ic = B.COUNTRIES[s].flag;
      break;
    }
    case 'fam': t = `Famos${x}!`; if (s) sub = `${s} seguidores`; break;
    case 'rei': t = 'Coroação'; sub = s; break;
    case 'pos': t = `Posse: ${firstLow(s || 'mandato')}`; sub = /^President/.test(s) ? 'a faixa ficou torta' : 'com a roupa emprestada'; break;
    case 'via': t = s || 'Viagem inesquecível'; break;
    case 'esp': t = s === 't' ? 'Turismo espacial' : 'Missão espacial'; sub = s === 't' ? 'a Terra lá de cima' : 'rumo às estrelas'; break;
    case 'apo': t = s === 'r' ? 'Para a reserva' : `Aposentad${x}!`; if (s === 'r') ic = '🎖️'; break;
    case 'a80': t = '80 anos!'; break;
    case 'a100': t = '100 anos!'; sub = `centenári${x}`; break;
    case 'meg': t = 'Ganhou na Mega-Bobo!'; break;
    case 'can': t = 'Venceu o câncer'; break;
    case 'son': t = 'Sonho realizado'; sub = s; break;
    case 'et': t = `Abduzid${x}?!`; sub = 'a foto saiu tremida'; break;
    case 'leg': t = `O legado da família ${s || ''}`.trim(); break;
    default: t = 'Retrato';
  }
  return { t, s: sub, ic };
};

// ======================================================================
// desenho: o avatar é redesenhado na idade da foto, com um "mundo" falso que reproduz o contexto
// ======================================================================
const MOOD = { 5: 50, 6: 62, 7: 72, 8: 82, 9: 90 };
const pctx = c => {
  c = String(c || '');
  const j = c.indexOf(':'), fl = j >= 0 ? c.slice(0, j) : c, job = j >= 0 ? c.slice(j + 1) : '';
  const d = parseInt(fl[0], 10);
  return { mood: MOOD[d] || 72, f: fl.slice(1), job: job ? { id: job.split('.')[0], lvl: parseInt(job.split('.')[1], 10) || 0 } : null };
};
const fakeG = me => ({ me, cpi: 1, money: 0, assets: [], biz: [], invest: null, debt: 0, kidSave: 0, edu: { stage: 'done', degrees: [] }, dis: [], moments: [], fame: 0, followers: 0, career: {}, job: null, prison: null, space: null, royal: null, mode: null, flags: {}, npcs: [], year: 2026 });
const withG = (F, fn) => { const R = B.G; B.G = F; try { return fn(); } finally { B.G = R; } };
const hex6 = /^#[0-9a-fA-F]{6}$/;
const DOME = /(<path d="M\d+(?:\.\d+)? 104 Q[^"]*" fill=")(#[0-9a-fA-F]{3,8})("\/>)/;
const T = 21; // topo da cabeça no viewBox do avatar
const PROP = {
  hat: c => `<g transform="rotate(-14 50 ${T})"><path d="M41 ${T + 2} L50 ${T - 17} L59 ${T + 2}Z" fill="${c}"/><path d="M44.3 ${T - 4} H55.7 M46.8 ${T - 10} H53.2" stroke="#fff" stroke-width="2.2" opacity=".85"/><circle cx="50" cy="${T - 18}" r="3" fill="#ffc83d"/></g>`,
  tiara: `<path d="M39 ${T + 4} L41 ${T - 3} L45.5 ${T + 1} L50 ${T - 6} L54.5 ${T + 1} L59 ${T - 3} L61 ${T + 4} Q50 ${T + 1} 39 ${T + 4}Z" fill="#eef2f8" stroke="#aeb8c7" stroke-width="1"/><circle cx="50" cy="${T - 3}" r="1.9" fill="#ff4f8b"/><circle cx="41.2" cy="${T - 1}" r="1.1" fill="#7fd3ff"/><circle cx="58.8" cy="${T - 1}" r="1.1" fill="#7fd3ff"/>`,
  veil: `<path d="M27 ${T + 10} Q50 ${T - 12} 73 ${T + 10} Q81 60 87 100 L13 100 Q19 60 27 ${T + 10}Z" fill="#ffffff" fill-opacity=".82" stroke="#e7e2ee" stroke-width="1"/>`,
  flowers: [38, 44, 50, 56, 62].map((x, i) => `<circle cx="${x}" cy="${T + 2 - (i === 2 ? 2 : i % 2 ? 1 : 0)}" r="2.8" fill="${i % 2 ? '#ffd1e0' : '#ffffff'}" stroke="#f0a5bf" stroke-width=".8"/>`).join(''),
  faixa: '<path d="M31 82 L39 79 L66 100 H52Z" fill="#ffd54a"/><path d="M33.6 81 L36.4 80 L61.5 100 H56.5Z" fill="#2e9e4f"/><circle cx="52" cy="94" r="3.4" fill="#ffd54a" stroke="#b98a00" stroke-width=".8"/>',
  diploma: `<g transform="rotate(-28 77 88)"><rect x="65" y="85" width="24" height="7" rx="3.5" fill="#fffdf2" stroke="#d6c288" stroke-width="1"/><rect x="75.5" y="84.4" width="3" height="8.2" fill="#e8325a"/></g>`
};
const addFront = (svg, s) => svg.replace(/<\/svg>\s*$/, s + '</svg>');
const addBack = (svg, s) => svg.replace(/(<svg[^>]*>)/, '$1' + s);
const dress = (svg, c) => svg.replace(DOME, (m, a, old, z) => (hex6.test(old) ? a + c + z : m));
const HATC = ['#ff5a4e', '#4d7cfe', '#2bb3a3', '#8e5cf0', '#ff8a3d'];
const hcode = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

const svgSelf = (ph, own) => {
  const k = ph[0], age = ph[1] | 0, c = pctx(ph[3]), fl = c.f, f = own.g === 'f';
  const roy = fl.includes('c');
  const p = { id: 'me', first: own.n || '', g: f ? 'f' : 'm', age, av: avDec(ph[7] || own.v) || undefined, hap: c.mood, traits: [] };
  const vis = p.av && B.sys.espelho && B.sys.espelho.naFoto && B.sys.espelho.naFoto(ph, own); // cabelo, roupa e tatuagem que a pessoa usava naquela idade
  if (vis) p.av.x = vis;
  if (!p.av) delete p.av;
  if (fl.includes('h')) p.traits.push('artista');
  if (fl.includes('m')) p.traits.push('encrenqueiro');
  const F = fakeG(p);
  F.dis = [['b', 'calvicie'], ['o', 'miopia'], ['e', 'acne']].filter(([l]) => fl.includes(l)).map(([, id]) => ({ id, yrs: 1 }));
  if (roy) F.mode = 'royal';
  if (fl.includes('f') || k === 'apo' || k === 'fam') F.fame = 70;
  if (GRAD.has(k)) F.moments = [{ age, icon: '🎓' }];
  const bride = k === 'cas' && f, groom = (k === 'cas' || k === 'bod') && !f;
  if ((fl.includes('k') || k === 'aul') && !(k === 'q15' && f) && !bride) F.edu.stage = 'fund';
  if (k === 'esp') F.space = { inSpace: true };
  if (c.job && (k === 'emp' || k === 'mil') && B.jobDef && B.jobDef(c.job.id)) F.job = { id: c.job.id, lvl: c.job.lvl };
  if (groom || k === 'pos' || (fl.includes('s') && !bride && k !== 'q15')) F.money = 5e6; else if (fl.includes('p') && !bride && k !== 'q15') F.money = 5e5;
  let svg = '';
  try { svg = withG(F, () => B.avatar(p, {})); } catch (e) { console.error('album avatar', e); svg = B.avatar(Object.assign({}, p, { id: 'al' }), { plain: true }); }
  // figurino da ocasião
  if (bride && !roy) svg = dress(svg, '#fbfaf6');
  if (bride) { svg = addBack(svg, PROP.veil); svg = addFront(svg, roy ? '' : PROP.flowers); }
  if (k === 'q15' && f && !roy) svg = addFront(dress(svg, '#ff9fc9'), PROP.tiara);
  if ((PARTY.has(k) || (k === 'q15' && !f)) && !roy) svg = addFront(svg, PROP.hat(HATC[hcode(k + age) % HATC.length]));
  if (GRAD.has(k) && age >= 12) svg = addFront(svg, PROP.diploma);
  if (k === 'pos') svg = addFront(svg, PROP.faixa);
  return svg;
};
const svgOther = (ph, own) => {
  const k = ph[0], o = ph[5]; if (!o) return '';
  const gav = String(o[0] || 'm'), g = gav[0] === 'f' ? 'f' : 'm', age = o[1] | 0, name = oName(o) || o[2] || '';
  const p = { id: o[3] || ('al_' + (o[2] || 'x')), first: name, g, age, bond: 82 };
  const av = avDec(gav.slice(1)); if (av) p.av = av;
  const wed = k === 'cas' || k === 'bod';
  if (wed && g === 'm') p.money = 1e12;
  let svg = '';
  try { svg = withG(fakeG({ id: 'al_me', first: '', g: 'm', age: 30 }), () => B.avatar(p, {})); } catch (e) { console.error('album avatar', e); return ''; }
  if (k === 'cas' && g === 'f') { svg = addBack(dress(svg, '#fbfaf6'), PROP.veil); svg = addFront(svg, PROP.flowers); }
  return svg;
};
// composição: sozinho, casal, ou alguém com um bebê no colo
const size = a => (a < 3 ? 46 : a < 12 ? 58 : a < 15 ? 64 : 70);
const scene = (ph, own) => {
  const me = svgSelf(ph, own), o = ph[5];
  if (!o) { const w = (ph[1] | 0) < 3 ? 74 : 90; return `<span class="al-a" style="width:${w}%;left:${(100 - w) / 2}%">${me}</span>`; }
  const other = svgOther(ph, own);
  const ma = ph[1] | 0, oa = o[1] | 0;
  // o mais novo fica à direita (na frente); o bebê do nascimento é o próprio dono
  const L = ph[0] === 'nas' ? { s: other, a: oa } : { s: me, a: ma };
  const Rr = ph[0] === 'nas' ? { s: me, a: ma } : { s: other, a: oa };
  return `<span class="al-a" style="width:${size(L.a)}%;left:-3%">${L.s}</span><span class="al-a" style="width:${size(Rr.a)}%;right:${Rr.a < 3 ? 3 : -3}%">${Rr.s}</span>`;
};
AL.scene = scene;

// ======================================================================
// polaroides
// ======================================================================
const rotOf = ph => ((hcode(ph[0] + ph[1] + ph[2]) % 11) - 5) * 0.6;
const dateTxt = (ph, own) => `${(ph[1] | 0) === 0 ? 'recém-nascid' + oo(own.g) : B.anos(ph[1] | 0)} · ${ph[2]}`;
const photoBox = (ph, own, sepia) => {
  const c = AL.caption(ph, own), bg = BG[(K[ph[0]] || K.ret).bg] || BG.sky;
  return `<span class="al-ph${ph[0] === 'et' ? ' al-blur' : ''}" style="background:${bg}${sepia ? `;filter:sepia(${sepia})` : ''}">${scene(ph, own)}<span class="al-st" aria-hidden="true">${c.ic}</span></span>`;
};
const polaroid = (ph, own, o = {}) => {
  const c = AL.caption(ph, own);
  const lbl = `${c.t}${c.s ? ', ' + c.s : ''}, ${dateTxt(ph, own)}`;
  return `<button type="button" class="al-pol${o.cls ? ' ' + o.cls : ''}" style="--rot:${rotOf(ph).toFixed(1)}deg"${o.key != null ? ` data-al="${o.key}"` : ''} aria-label="${esc(lbl)}">${photoBox(ph, own, o.sepia)}<span class="al-cap">${esc(c.t)}</span><span class="al-dt">${esc(dateTxt(ph, own))}</span></button>`;
};
AL.polaroid = polaroid;
const ownerOf = G => ({ vs: B.sys.espelho && B.sys.espelho.dono ? B.sys.espelho.dono(G) : null, n: G.me.first, l: G.me.last, g: G.me.g, v: (G.album && G.album.v) || avCode(G.me.av), b: (G.album && G.album.b) || 'BR' });
const ownerAnc = x => ({ n: x.n, l: x.l, g: x.g, v: x.v, b: x.c || 'BR' });
AL.ownerOf = ownerOf; AL.avCode = avCode;

// foto ampliada
const zoom = e => {
  if (!e || !B.ui || !B.ui.modal) return;
  const c = AL.caption(e.ph, e.own);
  const who0 = e.anc ? `<p class="al-zw">${esc(e.anc)}</p>` : '';
  const html = `<div class="al-zoom"><div class="al-pol al-big" style="--rot:${(rotOf(e.ph) / 2).toFixed(1)}deg">${photoBox(e.ph, e.own, e.sepia)}<span class="al-cap">${esc(c.t)}</span><span class="al-dt">${esc(dateTxt(e.ph, e.own))}</span></div>${c.s ? `<p class="al-zs">${esc(c.s)}</p>` : ''}${who0}</div>`;
  B.ui.modal({ html, choices: [{ t: 'Fechar' }] });
};
const bindZoom = (el, reg) => {
  if (!el || !el.querySelectorAll) return;
  el.querySelectorAll('[data-al]').forEach(b => { b.onclick = () => { if (B.sfx) B.sfx('tap'); zoom(reg[+b.dataset.al]); }; });
};

// ======================================================================
// tela do álbum
// ======================================================================
const PHASES = [['Infância', 0, 12], ['Adolescência', 13, 17], ['Juventude', 18, 29], ['Vida adulta', 30, 59], ['Melhor idade', 60, 200]];
const REG = { v: [], d: [] };
let TAB = 'me';
const relLabel = (diff, g) => {
  const f = g === 'f';
  if (diff <= 1) return f ? 'Mãe' : 'Pai';
  if (diff === 2) return f ? 'Avó' : 'Avô';
  if (diff === 3) return f ? 'Bisavó' : 'Bisavô';
  if (diff === 4) return f ? 'Tataravó' : 'Tataravô';
  return f ? 'Antepassada' : 'Antepassado';
};
const grid = (list, own, extra = {}) => `<div class="al-grid">${list.map(ph => { const key = REG.v.push(Object.assign({ ph, own }, extra)) - 1; return polaroid(ph, own, { key, sepia: extra.sepia }); }).join('')}</div>`;
const nFotos = n => (n === 1 ? '1 foto' : `${n} fotos`);
AL.view = () => {
  const G = B.G; if (!G || !G.me) return null;
  scan(G, true);
  const a = st(G), fam = Array.isArray(a.f) ? a.f : [];
  if (TAB === 'fam' && !fam.length) TAB = 'me';
  REG.v = [];
  const own = ownerOf(G);
  const tabs = fam.length ? `<div class="al-tabs" role="tablist"><button type="button" role="tab" class="al-tab${TAB === 'me' ? ' on' : ''}" aria-selected="${TAB === 'me'}" data-tab="me">📸 Minha vida</button><button type="button" role="tab" class="al-tab${TAB === 'fam' ? ' on' : ''}" aria-selected="${TAB === 'fam'}" data-tab="fam">🌳 Família</button></div>` : '';
  const items = [];
  let sum;
  if (TAB === 'me') {
    const ps = a.p;
    sum = ps.length ? `${nFotos(ps.length)} · de ${ps[0][2]} a ${ps[ps.length - 1][2]}` : 'Nenhuma foto ainda';
    if (!ps.length) items.push({ empty: 'Nenhuma foto ainda. A vida mal começou!' });
    for (const [nm, lo, hi] of PHASES) {
      const l = ps.filter(ph => ph[1] >= lo && ph[1] <= hi);
      if (!l.length) continue;
      items.push({ h: nm, r: nFotos(l.length) }, { html: grid(l, own) });
    }
    items.push({ note: esc(`As fotos são tiradas sozinhas nos grandes momentos. Cabem ${MAX} por vida: quando lota, as mais importantes ficam.`) });
  } else {
    const tot = fam.reduce((s, x) => s + ((x.p && x.p.length) || 0), 0);
    sum = `${nFotos(tot)} de ${fam.length === 1 ? '1 antepassado' : fam.length + ' antepassados'}`;
    for (let i = fam.length - 1; i >= 0; i--) {
      const x = fam[i], diff = (G.gen || 1) - (x.gen || 1), o2 = ownerAnc(x);
      const nm = `${x.n || ''}${x.l ? ' ' + x.l : ''}`.trim();
      const rl = relLabel(diff, x.g);
      items.push({ h: `${x.gen || 1}ª geração · ${rl}`, r: `${x.b}–${x.d}` });
      items.push({ note: esc(`${nm}, ${B.anos(x.x | 0)}`) });
      if (x.p && x.p.length) items.push({ html: grid(x.p, o2, { sepia: B.clamp(0.18 * diff, 0.15, 0.7), anc: `${rl} · ${nm}` }) });
      else items.push({ empty: 'Nenhuma foto guardada.' });
    }
    items.push({ note: esc('O álbum da família passa de geração em geração, com as fotos mais importantes de cada um.') });
  }
  return {
    title: 'Álbum de fotos',
    top: `${tabs}<p class="al-sum">${esc(sum)}</p>`,
    items,
    mount: el => {
      el.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { if (B.sfx) B.sfx('tap'); TAB = b.dataset.tab; if (B.ui && B.ui.refresh) B.ui.refresh(); }; });
      bindZoom(el, REG.v);
    }
  };
};

AL.tab = t => { if (t === 'me' || t === 'fam') TAB = t; return TAB; };

B.addMenu('me', {
  id: 'album', order: 54, prison: true, space: true,
  item: G => {
    const a = G.album, n = a && Array.isArray(a.p) ? a.p.length : 0, f = a && Array.isArray(a.f) ? a.f.length : 0;
    return { icon: '📸', t: 'Álbum de fotos', s: (n ? nFotos(n) : 'Nenhuma foto ainda') + (f ? ' · álbum da família' : ''), go: true, fn: () => B.ui.push(AL.view) };
  }
});

// ======================================================================
// ciclo de vida
// ======================================================================
B.on('afterYear', G => scan(G, false), 60);
B.on('death', G => scan(G, true));
const momOf = G => npcsOf(G, ['mae']).find(p => !p.away) || null;
// antepassado compacto: as fotos-chave, com os nomes resolvidos (sem ids)
const archive = old => {
  const oa = old.album;
  let ps = oa && Array.isArray(oa.p) ? keyPhotos(oa.p, FAM_PH) : [];
  ps = ps.map(ph => {
    const c = ph.slice();
    if (Array.isArray(c[5])) {
      const o = c[5].slice(0, 3), p = c[5][3] && (old.npcs || []).find(x => x && x.id === c[5][3]);
      if (p && p.first) o[2] = p.first;
      c[5] = o;
    }
    const vis = B.sys.espelho && B.sys.espelho.codigo && B.sys.espelho.codigo(old, c[1] | 0);
    if (vis) { while (c.length < 8) c.push(0); c[8] = vis; }
    return c;
  });
  if (!ps.length && old.me) ps = [trim(['ret', old.me.age | 0, old.year | 0, ctxOf(old, 'ret', old.me.age | 0, false)])];
  return { n: old.me.first, l: old.me.last, g: old.me.g, v: (oa && oa.v) || avCode(old.me.av), c: (oa && oa.b) || old.country || 'BR', b: old.birthYear | 0, d: old.year | 0, x: old.me.age | 0, gen: old.gen || 1, p: ps };
};
B.on('newLife', (G, legacy, old) => {
  try {
    const a = G.album = fresh(G);
    if (legacy && old && old.me) {
      const prev = old.album && Array.isArray(old.album.f) ? old.album.f : [];
      a.f = prev.concat([archive(old)]).slice(-FAM_MAX);
      baseline(G, a);
      snap(G, a, 'leg', { s: (G.dynasty && G.dynasty.name) || G.me.last || 0, quiet: true });
      delete a.pl; a.n = 0;
      scan(G, true); // coroação na posse, por exemplo
      delete a.pl;
      return;
    }
    const mom = momOf(G);
    snap(G, a, 'nas', { age: 0, o: mom ? who(mom, mom.age) : 0, quiet: true });
    delete a.pl;
    a.mi = momentsOf(G).length;
  } catch (e) { console.error('album newLife', e); }
}, 90);

// ======================================================================
// tela de morte: a vida em fotos
// ======================================================================
B.DEATH.push({
  id: 'album', order: 12,
  html: G => {
    if (!G || !G.me) return '';
    scan(G, true);
    const a = G.album; if (!a || !Array.isArray(a.p) || !a.p.length) return '';
    const own = ownerOf(G), pick = keyPhotos(a.p, 8);
    REG.d = pick.map(ph => ({ ph, own }));
    const kids = npcsOf(G, ['filho']).some(p => p.alive);
    return `<div class="al-death"><h3 class="al-dh">📸 A vida em fotos</h3><div class="al-strip">${pick.map((ph, i) => polaroid(ph, own, { key: i, cls: 'al-sm' })).join('')}</div><p class="al-dn">${esc(nFotos(a.p.length) + ' no álbum' + (kids ? ' · ele fica para a família' : ''))}</p></div>`;
  },
  mount: el => bindZoom(el, REG.d)
});

// ======================================================================
// estilo (injetado uma vez)
// ======================================================================
const CSS = `
.al-tabs{display:flex;gap:6px;margin:2px 2px 6px;background:var(--bg2);border-radius:14px;padding:4px}
.al-tab{flex:1;min-height:38px;border-radius:11px;font:600 15px var(--f-t);color:var(--tx2)}
.al-tab.on{background:var(--card);color:var(--tx);box-shadow:0 0 0 2px var(--tx)}
.al-sum{margin:4px 6px 0;font-size:13px;font-weight:700;color:var(--tx2)}
.al-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:22px 14px;padding:14px 6px 10px}
.al-pol{--hand:'Segoe Print','Bradley Hand','Chalkboard SE','Ink Free','Marker Felt','Comic Sans MS',cursive;position:relative;display:flex;flex-direction:column;width:100%;padding:7px 7px 0;background:#fffdf7;color:#2b2230;border-radius:3px;text-align:center;box-shadow:0 1px 0 rgba(0,0,0,.06),0 7px 16px -4px rgba(20,16,40,.32);transform:rotate(var(--rot,0deg));transition:transform .18s ease}
.al-pol:hover,.al-pol:focus-visible{transform:rotate(0deg) scale(1.03);z-index:2}
.al-pol::before{content:'';position:absolute;top:-8px;left:50%;width:46px;height:15px;margin-left:-23px;background:rgba(255,232,150,.72);border-radius:2px;transform:rotate(calc(var(--rot,0deg) * -2));box-shadow:0 1px 2px rgba(0,0,0,.08)}
.al-ph{position:relative;display:block;width:100%;aspect-ratio:1/1;overflow:hidden;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
.al-a{position:absolute;bottom:0;aspect-ratio:1/1}
.al-a .av{display:block;width:100%;height:100%}
.al-blur .al-a{filter:blur(1.1px)}
.al-st{position:absolute;top:5px;right:5px;font-size:20px;line-height:1;transform:rotate(12deg);filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
.al-cap{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font:400 15px/1.15 var(--hand);color:#2b2230;padding:7px 2px 1px;min-height:2.6em}
.al-dt{display:block;font:700 10.5px/1.2 var(--f-b);color:#6b6577;padding:2px 2px 8px}
.al-death{width:100%;max-width:420px;margin:4px 0 14px;padding:12px 0 4px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px}
.al-dh{font:600 20px/1.15 var(--f-t);color:var(--sun);margin:0 0 2px;text-align:center}
.al-strip{display:flex;gap:14px;overflow-x:auto;padding:16px 14px 12px;scroll-snap-type:x proximity;scrollbar-width:thin;-webkit-overflow-scrolling:touch}
.al-pol.al-sm{flex:none;width:112px;scroll-snap-align:center;padding:5px 5px 0}
.al-sm .al-cap{font-size:12.5px;padding-top:5px}
.al-sm .al-dt{font-size:9.5px;padding-bottom:6px}
.al-sm .al-st{font-size:16px}
.al-dn{margin:0 0 6px;font-size:12.5px;font-weight:700;opacity:.65;text-align:center}
.al-zoom{display:flex;flex-direction:column;align-items:center;white-space:normal}
.al-pol.al-big{width:min(290px,78vw);padding:10px 10px 0;cursor:default}
.al-big:hover{transform:rotate(var(--rot,0deg))}
.al-big .al-cap{font-size:22px;-webkit-line-clamp:3;padding-top:9px}
.al-big .al-dt{font-size:12.5px;padding-bottom:12px}
.al-big .al-st{font-size:30px;top:8px;right:8px}
.al-zs{margin:14px 0 0;font:600 16px/1.3 var(--f-t);color:var(--tx)}
.al-zw{margin:4px 0 0;font-size:13.5px;font-weight:700;color:var(--tx2)}
@media (min-width:700px){.al-grid{grid-template-columns:repeat(auto-fill,minmax(146px,1fr))}}
`;
if (typeof document !== 'undefined' && document.head && document.createElement && !(document.getElementById && document.getElementById('album-css'))) {
  try { const s = document.createElement('style'); s.id = 'album-css'; s.textContent = CSS; document.head.appendChild(s); } catch (e) { }
}
AL.CSS = CSS;
AL.size = (G = B.G) => (G && G.album ? JSON.stringify(G.album).length : 0);
})();
