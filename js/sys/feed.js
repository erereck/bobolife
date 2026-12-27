/* BoboLife — o Bobogram por dentro: feed do ano, perfil, primeiro post (rd_). DEPOIS de fame.js, feed_txt.js e fama.js, ANTES de menus.js e ext.js.
   G.rd = { r, r0 semente, fy/f: feed do ano, v: { voz: [pid, capítulo, ano] }, sn/sy: retrato dos cargos, fa/fay: fatos do ano, p/p0: seus posts { c, y, i, l, t, q, g, w, v, r, m, f },
     m: pendências [tipo, pid, ano], h: xará, k: criança, x: marcas, z: { frase: ano }, um: momentos já contados, an: perfil de quem veio antes } */
'use strict';
(function () {
const B = window.B, T = B && B.sys && B.sys.feedTxt, F = B && B.sys && B.sys.fame;
if (!T || !F) return;
const une = Object.assign, FD = B.sys.feed = {}, UI = () => B.ui, esc = s => B.esc(s), cap = s => B.cap(s);
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const FAM = ['mae', 'pai', 'avo'], FOTO = [...FAM, 'irmao', 'tio', 'melhoramigo', 'amigo', 'conjuge'], PERTO = [...FOTO, 'filho', 'neto'];

// sorteio próprio: o resto do jogo sorteia igual
const st = G => {
  const s = G.rd && typeof G.rd === 'object' ? G.rd : (G.rd = {});
  if (!(s.r >= 0)) s.r = hash(G.me.first + ':' + G.birthYear + ':rede');
  for (const k of ['f', 'p', 'm', 'fa']) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of ['v', 'x', 'k', 'z']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  return s;
};
let dentro = false;
const sorte = fn => {
  const G = B.G; if (dentro || !G || !G.rd) return fn();
  const s = st(G), r0 = Math.random; let a = s.r;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  dentro = true;
  try { return fn(); } finally { Math.random = r0; dentro = false; s.r = a >>> 0; }
};

const g2 = (g, m, f) => (g === 'f' ? f : m);
const MEU = { mae: ['meu filho', 'minha filha'], pai: ['meu filho', 'minha filha'], avo: ['meu neto', 'minha neta'], tio: ['meu sobrinho', 'minha sobrinha'], irmao: ['meu irmão', 'minha irmã'], primo: ['meu primo', 'minha prima'] };
const chamo = p => ({ mae: 'mãe', pai: 'pai', avo: g2(p.g, 'vô', 'vó'), tio: g2(p.g, 'tio ', 'tia ') + p.first, sogro: g2(p.g, 'seu ', 'dona ') + p.first }[p.rel] || p.first);
// como o diário fala da pessoa: "sua mãe", "sua tia Ivone", "Caio"
const quem = p => {
  const s = p.g === 'f' ? 'sua ' : 'seu ', n = B.first(p);
  return /^(mae|pai)$/.test(p.rel) ? s + chamo(p) : /^(avo|tio|primo|irmao|cunhado|sogro|filho|neto|sobrinho|chefe)$/.test(p.rel) ? s + B.relName(p).toLowerCase() + ' ' + n : n;
};
const min1 = s => (s = String(s), /^.[A-ZÁÉÍÓÚÂÊÔÃÕ]/.test(s) ? s : s[0].toLowerCase() + s.slice(1).replace('-M', '-m'));
const mo = (t, c = {}) => {
  const G = B.G, a = c.a || {}, q = c.q || {}, me = G.me, M = MEU[a.rel], eu = M ? g2(me.g, M[0], M[1]) : me.first;
  t = t.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, x, y) => g2(a.g, x, y)).replace(/\[([^|[\]]*)\|([^|[\]]*)\]/g, (_, x, y) => g2(me.g, x, y)).replace(/<([^|<>]*)\|([^|<>]*)>/g, (_, x, y) => g2(q.g, x, y));
  const mae = c.fam || {}, V = {
    n: c.d ? quem(a) : a.first, e: c.e || me.first, E: B.name(me), q: q.first, m: eu, v: ['mae', 'pai', 'avo'].includes(a.rel) ? eu : me.first, V: a.first ? chamo(a) : '', s: a.first ? B.name(a) : '',
    t: c.t && min1(c.t), T: c.t && cap(String(c.t)), D: g2((q.first ? q : a).g, 'Seu', 'Dona'), P: cap(mae.p || ''), p: mae.p, M: cap(q.m || ''), i: c.i, k: c.k, y: c.y, z: c.z, c: G.city
  };
  return t.replace(/\$(quem|Quem|[a-zA-Z])/g, (m, k, i, s) => { let v = k === 'quem' || k === 'Quem' ? (a.first ? quem(a) : '') : V[k]; if (v == null) return ''; v = String(v); return k === 'Quem' || !i || /[.!?…”:] $/.test(s.slice(0, i)) && !/^\d/.test(v) && 'nmvVq'.includes(k) || (k === 'v' && s[i - 1] === '“') ? cap(v) : v; }).replace(/ (de|para) (seu|sua) /g, (_, d, x) => (d === 'de' ? ' d' : ' para ') + (x === 'seu' ? 'o ' : 'a ') + x + ' ');
};
// a frase que faz mais tempo que não sai (com anos: só se já passou esse tempo)
const fila = (k, n) => { const z = st(B.G).z; return B.shuffle([...Array(n).keys()]).sort((a, b) => (z[k + a] || 0) - (z[k + b] || 0)); };
const raro = (k, n, anos) => { const i = fila(k, n)[0], z = B.G.rd.z, y = B.G.year; if (anos && y - (z[k + i] || 0) < anos) return -1; z[k + i] = y; return i; };
const voz = (p, t) => (p && p.id && vozDe(st(B.G), p) === 'ti' ? t.toUpperCase() : t);

const QUEM = { ti: 'f 45 130 tio avo mae sogro primo conhecido', pe: 'm 40 130 tio pai irmao cunhado primo avo', bu: '- 62 130 avo pai mae tio sogro', jo: '- 13 21 filho neto sobrinho primo irmao amigo melhoramigo', mo: '- 16 64 amigo colega primo irmao melhoramigo', su: '- 14 95 amigo primo conhecido melhoramigo irmao',
  co: '- 22 66 colega chefe conhecido cunhado primo', ri: '- 25 110 primo cunhado conhecido tio irmao', in: '- 15 110 cunhado conhecido inimigo primo tio sogro', bi: '- 14 110 amigo melhoramigo colega irmao conhecido', ra: '- 16 115 amigo irmao tio cunhado conhecido', ca: '- 40 130 conhecido tio pai sogro cunhado', cz: '- 16 110 melhoramigo amigo irmao primo conjuge' };
const TEM = 'mae pai irmao avo tio primo amigo melhoramigo namorado noivo conjuge ex excon filho neto colega chefe inimigo conhecido sogro cunhado sobrinho genro padrasto enteado'.split(' ');
const posta = p => p && p.alive && !p.away && !p.species && !p.royal && p.age >= 13 && TEM.includes(p.rel);
const de = (r, L = B.G.npcs.filter(posta)) => L.filter(p => r.split(' ').includes(p.rel));
const so = G => G.npcs.filter(posta).length < 10;
const um = L => (L.length ? B.pick(L) : null);
const vozDe = (s, p) => Object.keys(s.v).find(k => s.v[k][0] === p.id) || '';
const temFio = (s, k) => s.v[k][0] && s.v[k][1] < T.V[k].f.length;
const vozes = (G, s) => {
  const y = G.year, us = new Set();
  for (const k in s.v) { const v = s.v[k], p = v[0] && B.npc(v[0]), jo = k === 'jo'; if (!v[0]) continue; if (posta(p) && !(jo && p.age > 21)) us.add(p.id); else { if (jo) s.x.jo = v[1]; if (k === 'bi' && p) s.x.bi = p.first; if (jo || !v[1]) delete s.v[k]; else v[0] = 0; } }
  for (const k of B.shuffle(Object.keys(QUEM))) {
    const o = s.v[k]; if (o && (o[0] && (temFio(s, k) || k === 'bi') || y - o[2] < (k === 'bi' ? 1 : 14))) continue;
    const [g, a0, a1, ...R] = QUEM[k].split(' '), L = de(R.join(' ')).filter(p => !us.has(p.id) && (g === '-' || p.g === g) && p.age >= +a0 && p.age <= +a1 && p.first !== 'Sebastião'); if (!L.length) continue;
    const p = B.pickW(L, x => R.length * 2 - R.indexOf(x.rel)); us.add(p.id); s.v[k] = [p.id, k === 'jo' ? (s.x.jo || 0) % T.V.jo.f.length : 0, y - 9];
  }
};

const retrato = (G, s) => { s.sn = {}; s.sy = G.year; for (const p of G.npcs) if (posta(p) && p.age >= 18 && p.job) s.sn[p.id] = p.job; };
const LUTO = { mae: 'irmao tio', pai: 'irmao tio', conjuge: 'filho', avo: 'pai mae tio', irmao: 'mae pai irmao', tio: 'primo tio mae pai', amigo: 'amigo melhoramigo', melhoramigo: 'amigo' }, NADA = /^(Desempreg|Estudante|Vestibul|Aposent|Chefe$|$)/;
const fatos = (G, s) => {
  const y = G.year, L = [], add = (k, p, q, t) => { if (posta(p) && !L.some(f => f[1] === p.id)) L.push([k, p.id, q ? [B.first(q), q.g] : 0, t || 0]); }, K5 = k => G.npcs.find(x => k && String(x.id).slice(0, 5) === k);
  for (const p of G.npcs) {
    if (!p.alive) { if (p.deathYear === y && !p.species && LUTO[p.rel]) add('lut', um(de(LUTO[p.rel]).filter(x => x.id !== p.id)), p); continue; }
    if (p.met === G.me.age && p.met) {
      if (p.rel === 'sobrinho' && p.age < 2) { add('fil', K5(p.arP), p); add('net', um(de('mae pai')), p); }
      if (p.rel === 'neto' && p.age < 2) add('fil', B.npc(p.parentId), p);
      if (p.rel === 'cunhado') add('cas', K5(p.arS), p);
      if (p.rel === 'padrasto') add('cas', um(de('mae pai')), p);
    }
    if (!posta(p)) continue;
    const j0 = s.sy === y - 1 && s.sn && s.sn[p.id], j = p.job || '', l = j0 && j !== j0 && B.ladderOf(j), l0 = l && B.ladderOf(j0);
    if (j0 && j !== j0) { if (!NADA.test(j)) add(l0 && l[0] === l0[0] ? 'pro' : 'job', p, 0, j); else if (!NADA.test(j0) && /^[AD]e?[sp]/.test(j)) add(j[0] === 'A' ? 'apo' : 'dem', p, 0, j0); }
    if (p.age >= 30 && p.age <= 80 && p.age % 10 === 0) add('niv', p, 0, p.age);
  }
  s.fa = B.shuffle(L).sort((a, b) => (a[0] === 'niv') - (b[0] === 'niv')).slice(0, 4); s.fay = y;
};
const ASS = [[/^Casou-se com (\S+)/, 'cas', '💒'], [/^Ficou noiv\S+ de (\S+)/, 'noi', '💍'], [/^Começou a namorar ([^\s,]+)/, 'nam', '💘'], [/^(?:Nasceu|Chegou) (?:o filho|a filha) (\S+)/, 'fil', '👶'], [/^(?:Nasceu|Chegou) (?:o neto|a neta) ([^\s,]+)/, 'net', '👶'], [/^Formou-se/, 'for', '🎓'], [/^Contratad/, 'emp', '🪪'], [/^Promovid/, 'pro', '🪑'], [/^Aposentou-se/, 'apo', '🏖️'],
  [/^Comprou .*(?:casa|apartamento|sobrado|sítio|chácara)/i, 'cmp', '🔑'], [/^(?:Viajou|Primeira viagem|Mochilão|Réveillon)/, 'via', '🧳'], [/^Mudou-se|^Voltou para o B/, 'mud', '📦'], [/^Adotou/, 'pet', '🐾'], [/^(?:Mãe|Pai|Avó|Avô|Irmã|Irmão|Marido|Esposa|Tia|Tio|(?:Melhor a|A)mig[oa]) (\S+).* faleceu/, 'lut', '🕯️'], [/^Divorciou-se/, 'fim', '📄'], [/^(?:Fez \d+ anos|Festa surpresa de)/, 'niv', '🎂'], [/^Viu o .*campeã/, 'tit', '🏆'], [/anos da turma/, 'tur', '🥂'], [/^Saiu da prisão/, 'pri', '🔓']];
const NAO = /assalt|roub|crime|pris|pres[oa] |fug|golpe|segred|tra[ií]|matou|amante|Nasceu em|Nasceu com|Tornou-se|Sonho:|Primeira palavra|Achou o botão|mist[ée]rio|testamento|seguidores|verificado|rival|faleceu|Perdeu|cair pra|polícia|denunci|doença|cirurgia|décima terceira|cápsula|benefício|adult[oa] da casa/i;
const assunto = m => { for (const [r, c, i] of ASS) { const x = r.exec(m.t); if (x) return { c, m: i, t: m.t, q: x[1] || '', pid: m.pid }; } return NAO.test(m.t) || m.t.length > 62 ? null : { c: 'mom', m: m.icon, t: m.t, q: '' }; };
const generoDe = (G, a) => { const p = (a.pid && B.npc(a.pid)) || (a.q && G.npcs.find(x => x.first === a.q)); return p ? p.g : /filha|neta|Mãe|Avó|Irmã |Esposa|Tia/.test(a.t) ? 'f' : 'm'; };
const evs = G => (G.zc && G.zc.ev) || {};
const meus = (G, s) => {
  const y = G.year, L = [];
  G.moments.forEach((m, i) => { const a = i >= (s.um || 0) && m.year >= y - 1 && assunto(m), k = a && { cas: 'cs', fil: 'fl', for: 'fo', apo: 'ap' }[a.c]; if (k) L.push([k, a.q, generoDe(G, a)]); });
  for (const k of ['ej', 'po', 'dm', 'fm', 'md', 'pz']) if (evs(G)[k] === y) L.push([k]);
  if (G.followers > 2e5 && !s.x.fa) L.push(['fa']);
  s.um = G.moments.length; return B.shuffle(L).slice(0, 2);
};

const era = G => { const d = ((G.rd || {}).r0 || 0) % 7 - 3; let e = 0; T.ERA.forEach((x, i) => { if (i && G.year >= x.y + d) e = i; }); return e; };
const monta = (G, s) => {
  const y = G.year, a = G.me.age, L = [], topo = [], x = s.x, ev = evs(G), livre = p => !L.some(z => z.p === p.id), cad = (k, n) => y - (x[k] || 0) >= n; let p;
  for (const k in s.z) if (y - s.z[k] > 25 && k[0] !== 'v') delete s.z[k]; // v: as respostas de feed_txt ML valem uma vez por vida
  vozes(G, s); if (s.fay !== y) { fatos(G, s); retrato(G, s); }
  const e = era(G); if (e > (x.er || 0)) { p = e > 3 && um(de('neto filho sobrinho').filter(p => p.age < 30)); topo.push({ k: 'e', i: e, p: p ? p.id : 0, j: B.rand(0, 1) }); } x.er = e;
  if (s.p0 && !x.fim && a >= 72 && (a >= 82 || G.me.hea < 35)) topo.push({ k: 'z' });
  const mor = de('mae pai conjuge irmao filho', G.npcs).find(p => !p.alive && p.deathYear === y), cx = mor ? 'lut' : ev.fm === y ? 'fim' : ev.dm === y ? 'dem' : G.me.hap < 30 ? '_' : '';
  p = s.p.filter(p => y - p.y >= 5 && !/lut|dem|fim|pri/.test(p.c)).sort((m, n) => Math.abs(y - m.y - 10) - Math.abs(y - n.y - 10))[0];
  if (cx && p && cad('ha', 4)) { x.ha = y; topo.push({ k: 'ha', i: qual(p), c: cx, n: y - p.y, g: mor ? mor.g : 'm' }); }
  if (x.k13 === y && (p = de('mae')[0] || de('pai')[0])) topo.push({ k: 'k', p: p.id, n: 190 + (s.r0 % 60) });
  for (const [k, q, g] of meus(G, s)) {
    const u = p => (T.V[vozDe(s, p)] || {})['u' + k], W = de('mae pai avo amigo melhoramigo irmao primo tio sogro cunhado colega').filter(p => p.bond >= 25 && B.first(p) !== q && livre(p) && (u(p) || !/sogro|cunhado|colega/.test(p.rel))), t = /ej|po|dm/.test(k) ? B.jobTitle() : '';
    if (!W.length || (t == null && k !== 'dm')) continue; p = B.pickW(W, p => (u(p) ? 5 : FAM.includes(p.rel) ? 3 : 1)); if (k === 'fa') x.fa = y;
    L.push({ k: 'u', p: p.id, a: k, v: u(p) && !raro(vozDe(s, p) + 'u' + k, 1, 25) ? vozDe(s, p) : '', q: q ? [q, g] : 0, t });
  }
  for (const [k, id, q, t] of s.fa.slice(0, 3)) { p = B.npc(id); if (L.length > 3 || !posta(p) || !livre(p)) continue; if (k === 'niv' && L.some(z => z.a === k)) continue; const v = vozDe(s, p), tv = v && T.V[v][k] && raro(v + k, 1, 25) === 0, i = tv ? 0 : k === 'niv' ? raro(k + t, 1, 9) : raro(k, T.F[k].t.length, 9); if (i >= 0) L.push({ k: 'a', p: id, a: k, v: tv ? v : '', q, t, i }); }
  const E = [], pode = (k, n, L, w, fn) => { const p = um(L); if (p && (!n || cad(k, n))) E.push([w, () => { if (n) x[k] = y; return une({ k, p: p.id }, fn(p)); }]); };
  if (a >= 16) pode('x', 6, de('ex excon'), 2, () => ({ i: raro('ex', a >= 30 ? 3 : 2) }));
  pode('s', 5, de('sogro'), 2, () => ({ i: raro('sg', 3) }));
  pode('b', 0, de('filho enteado').filter(p => p.age < 17 && !(x.bl || []).includes(p.id)), 9, p => { x.bl = (x.bl || []).concat(p.id); });
  pode('d', so(G) ? 1 : 5, G.npcs.filter(p => !p.alive && !p.species && PERTO.includes(p.rel) && obito(p) < y && y - obito(p) < 40 && p.id !== x.mu), 2, p => { const d = y - obito(p); x.mu = p.id; return { i: B.rand(0, 1), n: Math.max(2, Math.round(46 * Math.pow(0.86, d)) + B.rand(0, 3)), m: [raro('mo', T.MOR.p.length), d < 14 ? B.rand(0, 2) : -1] }; });
  if ((x.mi || 0) < T.MAIS.length) pode('m', 7, de('tio primo amigo colega conhecido cunhado irmao').filter(p => p.age > 23), 2, () => ({ i: (x.mi = (x.mi || 0) + 1) - 1 }));
  xara(G, s, E);
  for (let j = B.rand(1, 2); j && E.length; j--) { const o = B.pickW(E, z => z[0]); E.splice(E.indexOf(o), 1); const r = o[1](); if (r.k === 'd' || livre({ id: r.p })) L.push(r); }
  const alvo = B.rand(6, 7), casa = lojas(G), fio = B.shuffle(Object.keys(s.v)).filter(k => temFio(s, k) && y - s.v[k][2] >= 3 && livre({ id: s.v[k][0] })).sort((m, n) => s.v[m][2] - s.v[n][2]);
  while (L.length < alvo - !!casa.length && fio.length) { const k = fio.shift(), v = s.v[k]; L.push({ k: 'f', p: v[0], v: k, i: v[1]++, y: v[2] }); v[2] = y; if (k === 'ri' && v[1] === 7 && x.rif) pend(s, 'rif', v[0], y); }
  while (L.length < Math.min(8 - topo.length, alvo) && casa.length) L.push(casa.shift());
  if (cad('ad', 8) && (x.ai || 0) < T.AD.length && a >= 16 && L.length + topo.length < 8 && B.chance(0.6)) { x.ay = x.ay || y; x.ad = y; x.ai = (x.ai || 0) + 1; L.push({ k: 'g', i: x.ai - 1 }); }
  const G5 = B.shuffle(de(PERTO.join(' ') + ' primo cunhado conhecido colega'));
  for (const p of G5.filter(livre).concat(G5, G5)) if (L.length < alvo - topo.length && (livre(p) || L.length < 5)) { const o = dia(G, p, L.length + topo.length < 5); if (o) L.push(o); }
  const V = B.shuffle(Object.keys(s.v).filter(k => s.v[k][0])).slice(0, 3);
  for (const o of B.shuffle(L)) { const h = hash(o.k + (o.p || o.n + o.i) + y), inst = /^[ltrg]$/.test(o.k); o.l = inst ? 9 + h % 340 : 4 + h % 58; if (V.length && /^[faun]$/.test(o.k) && o.a !== 'lut' && s.v[V[0]][0] !== o.p) { const k = V.shift(); o.c = [B.rand(0, 3), s.v[k][0], k]; } }
  s.f = topo.concat(B.shuffle(L)).slice(0, 8); s.fy = y;
};
const dia = (G, p, c) => {
  const y = G.year, z = G.rd.z, t = p.age > 17 && p.job && !NADA.test(p.job) && p.job, k = 'n';
  const foto = () => {
    let a; const m = p.bond >= 30 && FOTO.includes(p.rel) && um(G.moments.filter(m => m.year < y - 3 && m.age > 3 && (p.met || 0) < m.age && p.age - y + m.year > 6 && !z['tb' + m.year] && (a = assunto(m)) && !TRISTE.test(a.c))), i = m ? raro('tm', T.TBT.length, 3) : -1;
    if (i >= 0) { z['tb' + m.year] = y; a = assunto(m); return { k, p: p.id, i, m: { c: a.c, m: a.m, t: a.t, y: m.year } }; }
  }, hoje = () => { const i = raro('di', T.DIA.length, c ? 4 : 9); return i > 0 || (!i && t) ? { k, p: p.id, i, t } : null; };
  return (B.chance(0.6) && foto()) || hoje() || foto();
};
const lojas = G => {
  const L = [], S = B.sys, bota = (o, k, n) => { o.i = raro(k, n, so(G) ? 6 : 18); if (o.i >= 0) L.push(o); };
  try {
    const k = G.tc && G.tc.yk, r = G.bz && S.bairro.atual(), H = r && r.h ? B.shuffle(r.h.filter(h => T.LOJA[h.t] && h.n && !(h.st > 1))) : [], l = G.job && !G.job.custom && G.me.age >= 18 && S.firma.lugar(G.job.id);
    if (l && l.k !== 'aut') bota({ k: 'r' }, 'fi', 3);
    for (const h of H) if (L.length < 3) { const o = { k: 'l', t: h.t, n: h.n, q: h.p ? [h.p[0], h.p[1]] : 0 }; if (h.st) { if (!raro('fe' + h.n, 1, 25)) L.unshift(une(o, { i: 9 })); } else bota(o, h.t, T.LOJA[h.t].length); }
    if (G.tc && S.time.teams[G.tc.t]) { if (k && k.y === G.year && T.TIME[k.k]) L.unshift({ k: 't', i: k.k }); else bota({ k: 't' }, 'tm', 3); }
  } catch (e) { console.error('rede lugar', e); }
  return L;
};
const xara = (G, s, E) => {
  const y = G.year, h = s.h, bota = fn => E.push([4, () => une({ k: 'h' }, fn())]);
  if (!h) { const p = um(de('mae pai avo').filter(p => p.age >= 38 && p.bond >= 40)); if (p) bota(() => { s.h = { c: um((B.COUNTRIES[G.country].cities || []).filter(c => c !== G.city)) || G.city, e: 1, p: p.id, y0: y, y }; return { p: p.id, i: 0 }; }); return; }
  const p = B.npc(h.p), passo = (e, o) => () => { h.e = e; h.y = y; return o; }; if (!p) return;
  if (h.e < 4 && posta(p) && y - h.y >= 3) bota(passo(h.e + 1, { p: p.id, i: h.e }));
  else if (h.e >= 2 && h.e < 5 && !p.alive && y > p.deathYear) bota(passo(5, { i: 5, n: Math.max(2, p.deathYear - h.y0), q: [B.first(p), p.g, { mae: 'minha mãe', pai: 'meu pai' }[p.rel] || g2(p.g, 'meu avô', 'minha avó')] }));
  else if (h.e === 5 && G.me.age >= 70 && y - h.y >= 6) bota(passo(6, { i: 6 }));
};
const obito = p => p.deathYear || ((B.G.ph || {}).dy || {})[p.id] || 0;
const qual = p => p.y + p.c + p.i;
const pend = (s, k, p, y) => { if (T.ML[k] && !(k === 'soc' && B.G.me.age < 22) && T.ML[k].some((_, i) => !s.z['v' + k + i]) && s.m.length < 8 && !s.m.some(m => m[0] === k && m[1] === p)) s.m.push([k, p, y]); };

const ICO = { pad: '🥖', bar: '🍻', ban: '📰', sal: '💇', ofi: '🔧', mer: '🛒', cos: '🧵' };
const conta = (G, o) => {
  const s = G.rd, inst = (ic, first, sub) => ({ inst: 1, ic, first, sub, g: 'm' });
  if (o.k === 't') return inst('⚽', (B.sys.time.teams[G.tc.t] || {}).n || 'O time', 'o seu time');
  if (o.k === 'l') return inst(ICO[o.t], o.n, 'na sua rua');
  if (o.k === 'r') return inst('🏢', 'A firma', 'conta oficial');
  if (o.k === 'g') return inst('⛱️', 'Guarda-sol Horizonte', 'patrocinado');
  if (o.k === 'h' && o.i > 4) return { id: 'xara', first: G.me.first, last: G.me.last, g: G.me.g, age: G.me.age + 2, av: s.h.av || (s.h.av = B.avGen()), alive: true, sub: 'de ' + s.h.c };
  return B.npc(o.p);
};
const leia = (G, o) => {
  const a = conta(G, o), s = G.rd, c = { a, q: o.q ? { first: o.q[0], g: o.q[1], m: o.q[2] } : null, t: o.t, i: o.n, k: o.k === 'h' ? s.h.c : o.k === 'g' ? s.x.ay : o.q && o.k === 'l' ? o.q[0] : o.n || 'o dono' }, V = o.v && T.V[o.v], F = T.F[o.a] || {};
  // resposta pronta descansa doze anos depois de usada
  const desc = (k, R) => R.map((x, j) => [x[0], x[1], x[2], 'r' + k + j]).filter(x => { const u = s.z[x[3]]; return !(u < G.year && G.year - u < 12); });
  let z, R, up = o.k === 's' || (a.id && vozDe(s, a) === 'ti' && !(o.v === 'ti' && o.k === 'f' && o.i === 5));
  if (o.k === 'f') { z = V.f[o.i]; c.k = o.y; if (o.v === 'bi' && !o.i && s.x.bi) { z = T.BI2; c.k = s.x.bi; } if (o.v === 'ri' && o.i === 6) z = [z[0], T.RIFA[s.x.rif ? 1 : 0], z[2], z[3]]; R = desc(o.v, V.r); if (z[2]) R = [[z[2], z[3], z[4]]].concat(R.length ? [R[hash(a.id + o.i) % R.length]] : []); }
  if (o.k === 'a') { if (o.a === 'niv') { c.i = o.t; c.y = G.year - o.t; } z = V ? V[o.a] : o.a === 'niv' ? ['mesa:🎂', F.t[o.t]] : F.t[o.i]; const f = F.r ? o.a : o.a === 'net' ? 'fil' : 'job'; R = desc(f, T.F[f].r); }
  if (o.k === 'u') { z = V ? V['u' + o.a] : T.U[o.a][FAM.includes(a.rel) ? 'P' : 'A'][0]; R = desc('u', T.U.r); }
  if (o.k === 'n') { z = o.m ? T.TBT[o.i] : T.DIA[o.i]; R = o.m ? desc('u', T.U.r) : desc('n', T.DIA_R); }
  if (o.k === 't') { z = T.TIME[o.i] || T.TIME.nada[o.i]; R = desc('t', T.TIME_R); }
  if (o.k === 'l') { z = o.i === 9 ? T.FECHOU : T.LOJA[o.t][o.i]; R = o.i === 9 ? [] : desc('l', T.LOJA_R); }
  if (o.k === 'r') { z = T.FIRMA[o.i]; R = desc('f', T.FIRMA_R); }
  if (o.k === 'g') { z = [o.i === 5 ? 'praia:⛱️' : 'ceu:⛱️', T.AD[o.i]]; R = []; }
  if (o.k === 's') { z = [['mesa:🍰', 'mesa:🍗', 'sala:🌸'][o.i], T.SOG[o.i]]; R = T.SOG_R; }
  if (o.k === 'h') [z, R] = o.i < 4 ? [T.HOM[o.i], T.HOM_R] : o.i === 5 ? [T.HOM_FIM, T.HOM_FIMR] : [T.HOM_VELHO, T.HOM_VELHOR];
  if (typeof z === 'string') z = ['', z];
  const m = t => (/^\$/.test(t) ? cap(mo(t, c)) : mo(t, c)), g = t => (up ? m(t).toUpperCase() : m(t));
  return { a, m, g, sc: z[0], t: g(z[1]), x: o.k === 'h' && o.i < 4 ? m(z[2]) : '', R };
};

// Firefox até o 124 não tem Intl.Segmenter: aí uma expressão regular separa os emojis
let SG = null; // montar um separador custa mais que usar
const figuras = s => (Intl.Segmenter ? Array.from((SG = SG || new Intl.Segmenter('pt', { granularity: 'grapheme' })).segment(s), x => x.segment) : s.match(/[\u{1F1E6}-\u{1F1FF}]{2}|\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]*(?:\u200D\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]*)*|[^]/gu) || []);
const cena = (sc, o = {}) => {
  const [f, e] = sc.split(':'), E = figuras(e || '');
  return `<div class="rd-ce rd-${f}${o.p ? ' rd-p' : ''}" aria-hidden="true">${o.av ? `<i class="rd-eu">${o.av}</i>` : ''}${E.map((x, i) => `<i style="--i:${i}">${x}</i>`).join('')}${o.b || f === 'cam' ? `<small>${o.b || '● CÂM 1 03:12'}</small>` : ''}</div>`;
};
const P = (c, t) => `<p class="rd-${c}">${esc(t)}</p>`;
const fala = (n, t) => `<p class="rd-co"><b>${esc(n)}</b> ${esc(t)}</p>`;
const bot = (d, t, x = '') => `<button type="button" class="rd-b" data-rd="${d}"${x}>${esc(t)}</button>`;
const ops = (d, L) => `<div class="rd-op">${L.map((t, j) => bot(`${d}|${j}`, t)).join('')}</div>`;
const caixa = (cab, corpo, cls = '') => `<article class="rd-c ${cls}">${cab}${corpo}</article>`;
const cabeca = (a, sub = a.sub != null ? a.sub : B.relName(a).toLowerCase()) => `<header class="rd-h"><span class="rd-av" aria-hidden="true">${a.inst ? a.ic : B.avatar(a)}</span><span><b>${esc(a.inst ? a.first : B.name(a))}</b><small>${esc(sub)}</small></span></header>`;
let ABA = 'feed', ABRE = -1;
const curtiu = (o, e) => (e === 3 ? (o.me && o.me.l ? 'Você curtiu. Quantas pessoas mais, só quem postou sabe.' : '') : o.me && o.me.l ? `Você e mais ${B.num(o.l)} pessoas` : `${B.num(o.l)} curtidas`);
const cartao = (G, o, i) => {
  const s = G.rd, e = era(G), me = o.me || {}, k = o.k, a = o.p && B.npc(o.p), c = { a, k: o.n }, esc1 = L => (me.o != null ? P('re', L[me.o][1]) : ops('o|' + i, L.map(x => x[0]))), diz = t => fala(a.first, voz(a, mo(t, c)));
  if (k === 'e') return caixa('', P('av1', '📣 ' + T.ERA[o.i].a) + (a ? P('co', mo(T.NETO[o.j], { a, d: 1 })) : ''), 'rd-top');
  if (k === 'k') return caixa(cabeca(a, 'primeira pessoa a seguir você'), P('t', mo(T.K13, { i: o.n, fam: { p: quem(a) } })), 'rd-top');
  if (k === 'z') return caixa('', P('av1', T.FIM.q) + P('su', T.FIM.s) + `<div class="rd-op">${bot('z', 'Quero ver')}</div>`, 'rd-top');
  if (k === 'ha') {
    const p = me.p || s.p.find(p => qual(p) === o.i), X = T.HA[o.c], c = { q: { g: o.g } }; if (!p) return '';
    return caixa('', P('su', T.HA.t) + P('av1', `Há ${o.n} anos`) + mini(G, p, 1) + P('t', `“${legenda(p)[0]}”`) + P('su', X[0]) + esc1(X[1].map((x, j) => [x[0], j > 1 ? `Você, para você de ${p.y}: “${mo(x[1], c)}”` : mo(x[1], c)])), 'rd-top');
  }
  if (!a && 'xbdms'.includes(k)) return '';
  if (k === 'x') { const f = T.EX.f[o.i]; c.k = G.year - 3 - hash(a.id) % 4; return caixa(cabeca(a), P('su', mo(T.EX.a, c)) + cena(f[0]) + P('t', mo(f[1], c)) + esc1(T.EX.o.map(z => [z[0], mo(z[1], c)]))); }
  if (k === 'b') return caixa(cabeca({ inst: 1, ic: '🔒', first: '@' + a.first.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '.real' }, 'perfil privado'), P('su', mo(T.BLO.a, c)) + esc1(T.BLO.o.map(z => [z[0], mo(z[1], c)])));
  if (k === 'd') return caixa(cabeca(a, `${B.relName(a).toLowerCase()} · ${obito(a) - a.age}–${obito(a)}`), P('t', mo(T.MOR.a[o.i], c)) + fala('Alguém da família', mo(T.MOR.p[o.m[0]], c)) + (o.m[1] < 0 ? '' : P('co', mo(T.MOR.b[o.m[1]], c))) + esc1(T.MOR.o.map((z, j) => [mo(z[0], c), z[1] || T.MOR.d[j]])), 'rd-lu');
  if (k === 'm') { const X = T.MAIS[o.i], q = `“${X[5][0]}”`; return caixa(cabeca(a), P('t', mo(X[0], c) + (me.o == null ? '…' : ' ' + mo(X[1], c))) + (me.o == null ? ops('o|' + i, ['ver mais', `Comentar “${X[2]}”`]) : me.o ? fala('Você', X[2]) + diz(X[3]) : me.r == null ? ops('r|' + i, [q]) : fala('Você', X[5][0]) + diz(X[5][1]))); }
  const D = leia(G, o), w = o.c && B.npc(o.c[1]), R = me.r != null && D.R[me.r], ab = D.R.length && !R;
  return caixa(cabeca(D.a), (o.m ? mini(G, o.m, 1) + P('t', D.t) + P('su', `${o.m.t} · ${o.m.y}`) : D.sc ? cena(D.sc, { b: e === 1 ? '▶ 0:03' : e === 2 && k !== 'g' ? 'escrito por gente' : '' }) + P('t', D.t) : P('t rd-gr', D.t)) + (D.x ? P('co', D.x) : '') + (o.a === 'lut' ? '' : P('l', curtiu(o, e))) + (w && w.alive ? fala(w.first, voz(w, mo(T.V[o.c[2]].c[o.c[0]], { a: w, e: D.a.first }))) : '') + (R ? fala('Você', D.m(R[0])) + fala(D.a.first, D.g(R[1])) : '')
    + (k === 'g' ? '' : `<div class="rd-ac">${bot(`c|${i}`, `${me.l ? '❤️' : '🤍'} ${o.a === 'lut' ? 'Abraçar' : T.ERA[e].b}`, ` aria-pressed="${!!me.l}"`)}${ab ? bot(`a|${i}`, '💬 Comentar', ` aria-expanded="${ABRE === i}"`) : ''}</div>`) + (ab && ABRE === i ? ops('r|' + i, D.R.map(x => D.m(x[0]))) : ''), k === 'g' ? 'rd-ad' : '');
};

const TRISTE = /^(lut|dem|fim|pri)$/, LEVE = /^(selfie|food|dance|live|mom|pol)$/;
T.L.pol = T.POL.map(x => [x[1], x[2]]);
const legenda = p => { const c = { q: { first: p.q, g: p.g }, i: p.n, z: B.num(p.n || 14) }, X = p.i === -1 ? T.ASS[p.n] : p.i === -2 ? T.AUTO : p.c === 'p0' ? [T.P0[p.i], T.P0R[p.i]] : (T.L[p.c] || T.L.mom)[p.i] || T.L.mom[0]; return [mo(X[0], c), t => voz(t, mo(X[1], une({ a: t }, c)))]; };
const FUNDO = { cas: 'festa', noi: 'mesa', fil: 'sala', net: 'sala', for: 'festa', emp: 'sala', pro: 'sala', dem: 'rua', apo: 'praia', cmp: 'rua', via: 'praia', pet: 'mato', lut: 'noite', fim: 'preto', niv: 'mesa', tit: 'mato', tur: 'mesa', mud: 'rua', pri: 'rua', food: 'mesa', dance: 'festa', live: 'noite', pol: 'papel', mom: '', p0: '' };
const FIXO = { selfie: '', food: '🍝', dance: '💃', live: '🎥', pol: '🌶️' };
const sc = p => (FUNDO[p.c] || (FUNDO[p.c] == null ? 'ceu' : ['ceu', 'rua', 'mato', 'festa', 'noite'][hash(p.t) % 5])) + ':' + (FIXO[p.c] != null ? FIXO[p.c] : p.m || '⭐');
const euCom = (a, v) => B.avatar(une({}, B.G.me, { age: a, hap: 70 }, v && { av: v, id: 0 }), { age: a });
const mini = (G, p, gd) => cena(sc(p), { p: !gd, av: /selfie|cas|for|dance|niv|p0/.test(p.c) ? euCom(Math.max(13, p.y - G.birthYear), p.av) : '' });
const LIK = f => Math.max(3, Math.round(f * (f < 300 ? 0.35 : f < 5e3 ? 0.18 : f < 1e5 ? 0.07 : f < 1e6 ? 0.045 : f < 2e7 ? 0.03 : 0.018) * B.randf(0.7, 1.3)));
const plateia = f => Math.max(2, Math.round(Math.min(f * 0.02, 9e6)));
const novoPost = (G, s, a, i, y, f) => {
  const L = de(PERTO.join(' ')).filter(p => p.bond >= 25 && B.first(p) !== a.q), w = L.length && B.pickW(L, p => ({ mae: 6, pai: 4, conjuge: 3, melhoramigo: 3, avo: 2 }[p.rel] || 1)), p = { c: a.c, y, i, l: LIK(f) }, ks = Object.keys(s.v).filter(k => s.v[k][0] && s.v[k][0] !== w.id);
  if (a.t) p.t = a.t; if (a.m) p.m = a.m; if (a.q) { p.q = a.q; p.g = generoDe(G, a); } if (w) p.w = w.id; if (i === -1) p.n = a.n; else if (a.c === 'niv') p.n = y - G.birthYear; else if (a.c === 'live') p.n = plateia(f);
  if (ks.length && a.c !== 'lut' && B.chance(0.7)) { const k = B.pick(ks); p.v = [k, B.rand(0, 3), s.v[k][0]]; }
  if (f >= 5e4) p.f = raro('fas', T.FAS.length); else if (B.chance(0.25)) p.f = -1 - B.rand(0, T.BOTS.length - 1);
  if (a.c === 'p0') { if (y === G.year) p.av = JSON.parse(JSON.stringify(G.me.av)); s.p0 = p; return p; }
  s.p.push(p); while (s.p.length > 18) s.p.splice(Math.max(0, s.p.findIndex(z => LEVE.test(z.c))), 1);
  return p;
};
const legs = (c, n = 3) => { const L = fila('L' + c, (T.L[c] || T.L.mom).length).filter(i => c !== 'selfie' || i !== 7 || B.G.me.age > 34).slice(0, n); L.forEach(i => { B.G.rd.z['L' + c + i] = B.G.year; }); return L; };
// conta antiga: a grade e o primeiro post nascem dos momentos
const herda = (G, s) => {
  if (s.p.length || s.p0) return; const L = G.moments.filter(m => m.age >= 13 && m.year < G.year).map(m => [m.year, assunto(m)]).filter(x => x[1] && !TRISTE.test(x[1].c)); if (!L.length) return;
  const [y0, a0] = L.shift(), n = Math.min(8, L.length); novoPost(G, s, une(a0, { c: 'p0' }), B.rand(0, 2), y0, 60);
  for (let i = 0; i < n; i++) { const [y, a] = L[Math.floor(i * L.length / n)]; novoPost(G, s, a, legs(a.c, 1)[0], y, Math.min(G.followers || 60, 40 + 12 * (y - G.birthYear - 13))); }
};
const temas = (G, s) => {
  const y = G.year, L = [], poe = a => { if (a && ![s.p0].concat(s.p).some(p => p && p.t === a.t && p.y > y - 3) && !L.some(z => z.c === a.c && a.c !== 'mom')) L.push(a); };
  for (let i = G.moments.length - 1; i >= 0 && L.length < 3 && G.moments[i].year >= y - 1; i--) poe(assunto(G.moments[i]));
  if (evs(G).dm === y) poe({ c: 'dem', m: '📦', t: 'Demitid' + B.o() }); if (evs(G).fm === y) poe({ c: 'fim', m: '🛏️', t: 'Fim de namoro' });
  return L;
};
let PUB = null;
const viewPub = () => {
  const G = B.G, s = st(G), e = era(G), f = G.followers || 0; if (!G.social) return null;
  if (!PUB) {
    const it = (c, icon, t, s) => ({ icon, t, s, go: true, fn: () => { PUB = { a: typeof c === 'string' ? { c } : c }; UI().refresh(); } }), M = temas(G, s);
    return { title: 'Publicar', items: [...(M.length ? [{ h: 'Aconteceu com você' }, ...M.map(a => it(a, a.m, a.t)), { h: 'Ou então' }] : []), it('selfie', '🤳', 'Uma selfie', 'Aparência conta muito'), it('dance', '💃', 'A dancinha' + (T.MODA[e] || ''), 'Dança ajuda'), it('food', '🍝', 'O prato', 'Culinária ajuda'), it('live', '🎥', 'Uma live' + (T.LIVE[e] || ''), 'Carisma conta'), it('pol', '🌶️', 'Uma opinião', 'Viraliza ou cancela')] };
  }
  const a = PUB.a; if (!PUB.L) sorte(() => { PUB.L = legs(a.c); if (!/pol|lut/.test(a.c)) { if (e === 2 && !raro('auto', 1, 4)) PUB.L[2] = -2; else if (f >= 1e6) { PUB.L[2] = -1; a.n = raro('ass', T.ASS.length); } } });
  const p = i => une({}, a, { i, y: G.year, g: generoDe(G, a), n: i === -1 ? a.n : a.c === 'live' ? plateia(f) : G.me.age });
  return { title: 'Escolha a legenda', top: `<div class="rd">${mini(G, p(0), 1)}${a.t ? P('su', a.t) : ''}</div>`,
    items: PUB.L.map(i => ({ icon: i === -1 ? '💼' : i < 0 ? '🤖' : '✍️', t: legenda(p(i))[0], s: i === -1 ? 'a assessoria mandou pronta' : i < 0 ? 'a rede escreveu por você' : '', fn: () => { PUB = null; ABA = 'perfil'; UI().back(); UI().act(() => FD.posta(a, i)); } })) };
};
const comentou = p => { const w = B.npc(p.w); return w ? ` ${cap(quem(w))} comentou: “${legenda(p)[1](w)}”` : ''; };
FD.posta = (a, i) => {
  const G = B.G, s = st(G), pol = a.c === 'pol', r = pol ? F.drama(T.POL[i][0]) : F.post(a.c); if (!r || !r.rd) return r;
  return sorte(() => {
    const p = novoPost(G, s, a, i, G.year, G.followers || 0), t = legenda(p)[0], g = r.rd.d >= 1 ? ` +${B.short(r.rd.d)} seguidores.` : ''; s.x.pp = G.year; if (r.rd.viral) p.l *= 9;
    if (pol) return une(r, { t: r.t + comentou(p) });
    return r.rd.viral ? { t: `Você publicou “${t}” e VIRALIZOU! 🚀${g}${comentou(p)}`, icon: '🚀', c: 'good big' } : { t: `Você publicou: “${t}”${comentou(p)}${g}`, icon: '📱', c: 'good', toast: true };
  });
};
const viewPost = i => () => {
  const G = B.G, s = st(G), p = i < 0 ? s.p0 : s.p[i]; if (!p) return null;
  const L = legenda(p), w = B.npc(p.w), v = p.v && B.npc(p.v[2]), nome = x => B.first(x) + (x.alive ? '' : ' 🤍'), mor = [w, v].filter(x => x && !x.alive).length;
  return { title: i < 0 ? 'O primeiro post' : String(p.y), top: `<div class="rd">${mini(G, p, 1)}${p.t ? P('su', `${p.t} · ${quando(G, p)}`) : ''}${P('t rd-gr', L[0])}${P('l', `${B.short(p.l)} curtidas${w && p.l > 5e3 ? mo('. A mais antiga é de $n', { a: w, d: 1 }) : ''}`)}${w ? fala(nome(w), L[1](w)) : ''}${v ? fala(nome(v), voz(v, mo(T.V[p.v[0]].c[p.v[1]], { a: v }))) : ''}${p.f >= 0 ? fala('@' + ['ju.da.silva', 'tio_do_churras', 'naosouumrobo', 'marcia.oficial2'][p.y % 4], mo(T.FAS[p.f])) : p.f < 0 ? fala('@user' + (8273600 + p.y), mo(T.BOTS[-1 - p.f])) : ''}${p.r ? fala('Você', p.r) : ''}${i < 0 && mor && s.x.fim ? P('su', mo(mor > 1 ? T.FIM.m : T.FIM.m1, { k: mor })) : ''}</div>`,
    items: i < 0 && s.x.fim === -1 ? [{ h: 'Responder' }, ...T.FIM.o.map((t, j) => ({ icon: '💬', t, fn: () => UI().act(() => { s.x.fim = j + 1; p.r = t; B.stat('hap', 4); return { t: mo(T.FIM.d, { i: G.year - p.y }), icon: '📱' }; }) }))] : [] };
};
const viewMorto = id => () => {
  const G = B.G, p = B.npc(id), an = st(G).an, h = hash(id), d = obito(p), n = G.year - d;
  return { title: B.name(p), top: `<div class="rd">${cabeca(p, `${B.relName(p).toLowerCase()} · a conta continua aberta`)}${an && an.n === p.first ? an.p.map(x => caixa('', cena(x[2]) + P('su', `${x[1]} · ${x[0]}`) + P('t', x[3]))).join('') : ''}${[0, 1, 2].filter(j => !j || (j < 3 - n / 12 && j * 2 < n)).map(j => fala(d ? Math.min(G.year, d + 1 + j * 2) : 'Alguém da família', mo(T.MOR.p[(h + j * 3) % T.MOR.p.length], { a: p }))).join('')}</div>`, items: [] };
};
const perfil = (G, s) => {
  const S = G.social, f = G.followers, L = s.p.map((p, i) => [p, i]).sort((a, b) => b[0].y - a[0].y || b[1] - a[1]).concat(s.p0 ? [[s.p0, -1]] : []), np = Math.max(S.posts, L.length), vs = de(PERTO.join(' '), G.npcs).filter(p => !p.alive).sort((a, b) => obito(b) - obito(a)).slice(0, 8);
  return { top: `<div class="prof"><div class="pa">${B.avatar(G.me)}</div><div><h4>${B.short(f)} seguidores ${S.verified ? '✅' : ''}</h4><p>${np} publicaç${np > 1 ? 'ões' : 'ão'} · fama ${G.fame}%</p>${S.lastPubli ? `<p>Publis no último ano: ${B.fmt(S.lastPubli)}</p>` : ''}</div></div>`,
    items: [{ icon: '📸', t: 'Publicar', s: 'Escolha o assunto e a legenda', hot: true, go: true, fn: () => { PUB = null; UI().push(viewPub); } },
      { html: `<div class="rd rd-gd">${L.map(([p, i]) => `<button type="button" class="rd-g" data-rd="g|${i}" aria-label="${esc(p.y + ': ' + legenda(p)[0])}">${mini(G, p)}</button>`).join('')}</div>` },
      ...(vs.length ? [{ h: 'Contas que continuam abertas' }, ...vs.map(p => ({ av: p, t: B.name(p), s: B.relName(p) + (obito(p) ? ' · ' + obito(p) : ''), go: true, fn: () => UI().push(viewMorto(p.id)) }))] : []),
      { h: 'A conta' }, ...F.conta()] };
};

// o primeiro post costuma ser uma lembrança: a data é a dela
const quando = (G, p) => { const m = p.c === 'p0' && (G.moments || []).find(z => z.t === p.t); return m && m.year < p.y ? `${m.year}, postado em ${p.y}` : p.y; };
const viewP0 = () => {
  const G = B.G, L = []; if (G.social) return null;
  for (const m of G.moments.slice().reverse()) { const a = assunto(m); if (a && L.length < 3 && !TRISTE.test(a.c) && !L.some(z => z.t === a.t)) L.push(a); }
  if (!L.length) L.push({ m: '👋', t: 'Nasceu em ' + G.city, q: '' });
  return { title: 'O primeiro post', items: [{ note: 'Escolha com calma. A rede não esquece.' }, ...L.map((a, i) => ({ icon: a.m, t: T.P0[i], s: a.t, fn: () => { ABA = 'feed'; UI().back(); UI().act(() => {
    const r = F.cria(), s = st(G); s.r0 = s.r % 997; sorte(() => novoPost(G, s, une(a, { c: 'p0' }), i, G.year, Math.min(G.followers, 400))); G.social.posts++; if (G.me.age < 18) s.x.k13 = G.year;
    r.t += ` Primeiro post: “${T.P0[i]}”${comentou(s.p0)}`; return r;
  }); } }))] };
};
const criador = G => ['mae', 'pai', 'avo', 'padrasto', 'tio'].map(r => de(r).find(p => p.age >= 18)).find(p => p);
const nomeConta = p => `d${/^seu/.test(quem(p)) ? 'o' : 'a'} ${quem(p)}`;
let KR = '';
const viewPais = () => {
  const G = B.G, p = criador(G), a = G.me.age, k = (G.rd && G.rd.k) || {}; if (!p) return { title: 'Bobogram', items: [{ empty: 'O Bobogram só aceita maiores de 13 anos (oficialmente).' }] };
  const fw = G.moments.find(m => /^Primeira palavra/.test(m.t)), pal = fw && (/[“"](.+?)[”"]/.exec(fw.t) || [])[1], O = a < 4 || KR ? [] : T.KIDO.filter(o => !k[o[2]]);
  return { title: 'O perfil ' + nomeConta(p), top: `<div class="rd">${cabeca(p, `${B.relName(p).toLowerCase()} · publica você`)}</div>`,
    items: [KR ? { note: esc(KR) } : O.length ? { h: 'Você pode' } : null, ...O.map(o => ({ icon: { car: '🤪', apa: '🗑️', bic: '🚲' }[o[2]], t: o[0], fn: () => { const s = st(G); s.k[o[2]] = G.year; s.k.p = p.id; KR = o[1]; UI().refresh(); B.save(); } })),
      { html: `<div class="rd">${T.KID.map((x, i) => (i > a || i < a - 6 || (i === 2 && !pal) ? '' : caixa('', (x[0] ? cena(x[0], { av: i > 1 && !/🐄|🖍|🦷|🌳|🎒/.test(x[0]) ? euCom(i) : '' }) : '') + P(x[0] ? 't' : 't rd-gr', mo(i === 2 && (p.rel === 'mae' ? /^mam/i : /^pap/i).test(pal) ? T.KID2 : x[1], { a: p, k: pal })) + P('l', `${i ? B.anos(i) : 'recém-nascid' + B.o()} · ${11 + hash(G.me.first + i) % 70} curtidas`)))).reverse().join('')}</div>` }].filter(x => x) };
};

F.view = FD.view = () => {
  const G = B.G, o = B.o(); if (G.me.age < 13) return viewPais();
  if (!G.social) return { title: 'Bobogram', items: [{ note: `A rede social dos bobos. Poste, viralize, fique famos${o}, seja cancelad${o}. A sua família já está lá.` }, { icon: '📱', t: 'Criar conta no Bobogram', s: 'Começa pelo primeiro post', hot: true, go: true, fn: () => UI().push(viewP0) }] };
  const s = st(G), e = (s.r0 == null && (s.r0 = s.r % 997), era(G));
  if (s.fy !== G.year) sorte(() => { const g = s.f.find(o => o.k === 's'); if (g && !g.me) pend(s, 'sog', g.p, s.fy); herda(G, s); monta(G, s); ABRE = -1; });
  const pf = ABA === 'perfil' && perfil(G, s), aba = (k, t) => `<button type="button" role="tab" data-rd="t|${k}" aria-selected="${ABA === k}">${t}</button>`, tudo = () => s.f.map((o, i) => { try { return cartao(G, o, i); } catch (x) { console.error('rede cartão', o.k, x); return ''; } }).join('');
  return { title: 'Bobogram', top: `<div class="rd"><div class="rd-tb" role="tablist">${aba('feed', 'Feed')}${aba('perfil', 'Seu perfil')}</div>${pf ? '' : P('su rd-lm', T.ERA[e].l)}</div>${pf ? pf.top : ''}`,
    items: pf ? pf.items : [{ html: `<div class="rd rd-e${e}">${tudo()}${P('su rd-lm', 'Você chegou ao fim. Volte no ano que vem.')}</div>` }],
    mount: el => el.querySelectorAll('.rd').forEach(d => d.addEventListener('click', ev => { const b = ev.target.closest('[data-rd]'); if (b) { B.sfx('tap'); FD.toque(b.dataset.rd); } })) };
};
FD.toque = d => {
  const G = B.G, s = st(G), x = s.x, y = G.year, [k, a, b] = d.split('|'), i = +a, j = +b, o = s.f[i], p = o && B.npc(o.p), laco = n => { if (p && p.alive) B.bond(p, n); };
  if (k === 't') { ABA = a; ABRE = -1; return UI().refresh(); }
  if (k === 'g') return UI().push(viewPost(i));
  if (k === 'z') { x.fim = x.fim || -1; s.f = s.f.filter(o => o.k !== 'z'); return UI().push(viewPost(-1)); }
  if (!o) return; const me = o.me = o.me || {}, marca = m => { if (m === 'bem') laco(2); else if (m === 'rif') x.rif = y; else if (m && p) pend(s, m, p.id, y); };
  if (k === 'c') { me.l = me.l ? 0 : 1; if (!me.lb) { me.lb = 1; laco(1); } }
  if (k === 'a') ABRE = ABRE === i ? -1 : i;
  if (k === 'r' && me.r == null) { me.r = j; ABRE = -1; laco(1); if (o.k !== 'm') { const r = leia(G, o).R[j]; marca(r[2]); if (r[3]) s.z[r[3]] = y; } }
  if (k === 'o' && me.o == null) {
    me.o = j;
    if (o.k === 'x') marca(T.EX.o[j][2]); if (o.k === 'b') marca(T.BLO.o[j][2]); if (o.k === 'd' && j < 2) marca('mor');
    if (o.k === 'm' && j) B.log(mo(T.MAIS[o.i][4], { a: p, d: 1 }));
    if (o.k === 'ha' && (me.p = s.p.find(p => qual(p) === o.i))) { if (!j) s.p.splice(s.p.indexOf(me.p), 1); if (j === 1) s.p.push(une({}, me.p, { y, l: 42 })); if (j === 2) me.p.r = mo(T.HA[o.c][1][2][1], { q: { g: o.g } }); }
  }
  B.save(); UI().refresh();
};

const volta = (G, s) => {
  const y = G.year;
  for (const m of s.m.slice()) {
    const p = B.npc(m[1]), n = y - m[2], L = T.ML[m[0]]; if (m[0] === 'blq' ? p && p.alive && p.age < 18 : n < 1) continue;
    if (!p || (!p.alive && m[0] !== 'mor') || n > 9) { s.m.splice(s.m.indexOf(m), 1); continue; }
    return () => { s.m = s.m.filter(x => x !== m); return mo(L[raro('v' + m[0], L.length)], { a: p, d: 1 }); };
  }
};
const crianca = (G, s) => {
  const k = s.k, y = G.year, a = G.me.age, p = B.npc(k.p); if (!p) return; const V = T.KIDV, diz = (id, t) => () => { const n = k[id]; k[id] = -1; return mo(t, { a: p, fam: { p: quem(p) }, y: n }); };
  if (k.car > 0 && G.moments.some(m => m.year === y && /^Casou-se/.test(m.t))) return diz('car', V.car[0]);
  if (!p.alive) return k.apa > 0 && a > 17 && p.deathYear >= y - 1 ? diz('apa', V.apl) : null;
  if (k.car > 0 && a > 24 && a % 10 === 0) return diz('car', V.car[1]);
  if (k.apa > 0 && a > 23 && B.chance(0.15)) return diz('apa', V.apa);
  if (k.bic > 0 && a > 20 && B.chance(0.15)) return diz('bic', V.bic);
};
B.on('afterYear', G => {
  if (!G.rd || G.dead || G.prison || B.away()) return; const s = st(G), x = s.x, conta = G.social && s.fy && G.me.age > 12;
  try { sorte(() => {
    if (conta && G.year - s.fy < 7) { fatos(G, s); retrato(G, s); } else { delete s.sn; s.fa = []; }
    if (conta && x.pp !== G.year - 1) { const a = temas(G, s).find(a => !/dem|fim/.test(a.c)); if (a) novoPost(G, s, a, legs(a.c, 1)[0], G.year, G.followers || 0); }
    let f = crianca(G, s), w = 4; const e = conta && era(G);
    if (!f && conta) f = volta(G, s);
    // o que você mexeu volta mesmo, com três anos de folga entre uma vez e outra
    if (f && G.year - (x.vo || 0) > 2) { x.vo = G.year; B.log(f(), '', { e: 2 }); f = 0; w = 0; }
    if (w && !f && conta && s.p0 && !x.fim && !x.fl && G.me.age >= 72 && (G.me.age >= 82 || G.me.hea < 35)) f = () => { x.fl = 1; return T.FIM.l; };
    if (w && !f && conta && e > (x.ed || 0)) { w = 3; f = () => { x.ed = e; return T.ERA[e].d; }; }
    if (f) B.cor({ k: 'rd' + w + G.year, p: w, fn: () => sorte(f) });
  }); } catch (e) { console.error('rede ano', e); }
}, 57);
B.on('year', () => { KR = ''; }, 77);
B.on('newLife', (G, legado, old) => {
  ABA = 'feed'; ABRE = -1; PUB = null; KR = ''; const s = legado && G && old && old.rd; if (!s || !s.p0) return;
  try { B.G = old; const p = [s.p0].concat(s.p.slice().sort((a, b) => b.l - a.l).slice(0, 2)).map(p => [p.y, p.t || '', sc(p), legenda(p)[0]]); G.rd = { an: { n: old.me.first, p } }; } catch (e) { console.error('rede herança', e); } finally { B.G = G; }
}, 61);

B.addMenu('acts', { id: 'rd_mae', order: 46, min: 3, max: 12, grupo: 'gente', cond: G => !G.social && !!criador(G), item: G => ({ icon: '📱', t: 'O Bobogram ' + nomeConta(criador(G)), s: 'Você é o assunto', go: true, busca: 'bobogram rede social foto mae pai', fn: () => { KR = ''; UI().push(FD.view); } }) });

B.DEATH.push({ id: 'rd', order: 25.7, html: G => {
  const p = G && G.rd && G.rd.p0; if (!p) return '';
  try { const w = B.npc(p.w), L = legenda(p); return `<div class="rd">${caixa('', mini(G, p, 1) + P('su', `${p.t} · ${quando(G, p)}`) + P('t rd-gr', L[0]) + (w ? fala(B.first(w) + (w.alive ? '' : ' 🤍'), L[1](w)) : '') + (p.r ? fala(`Você, ${G.year - p.y} anos depois`, p.r) : ''))}</div>`; } catch (e) { console.error('rede fim', e); return ''; }
} });

B.css(`.rd{margin:0 0 4px}.rd-tb{display:flex;gap:6px;padding:4px;border-radius:14px;background:var(--bg2)}.rd-tb button{flex:1;min-height:44px;border-radius:11px;font:600 16px var(--f-t);color:var(--tx2)}.rd-tb button[aria-selected=true]{background:var(--card);color:var(--tx);box-shadow:inset 0 -3px 0 var(--sun-d)}
.rd-c{margin:0 0 12px;padding:12px;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--tx)}.rd-c p,.rd>p{margin:8px 0 0}.rd-h{display:flex;gap:10px;align-items:center;margin:0 0 8px}.rd-h b{display:block;font:600 16.5px/1.2 var(--f-t)}.rd-h small{color:var(--tx2);font-size:14px}
.rd-av{width:42px;height:42px;flex:none;border-radius:50%;overflow:hidden;background:var(--bg2);display:grid;place-items:center;font-size:21px}.rd-av .av,.rd-eu .av{width:100%;height:100%}
.rd-ce{position:relative;display:flex;align-items:center;justify-content:center;gap:10px;height:168px;border-radius:14px;overflow:hidden;font-size:54px;line-height:1}.rd-ce i{font-style:normal;transform:translateY(calc((var(--i,0) - 1)*7px)) rotate(calc((var(--i,0) - 1)*5deg))}.rd-ce small{position:absolute;left:8px;bottom:8px;padding:2px 7px;border-radius:7px;background:rgba(0,0,0,.6);color:#fff;font:600 12.5px var(--f-b)}
.rd-ce .rd-eu{align-self:flex-end;width:112px;height:124px;transform:none}.rd-p{height:auto;aspect-ratio:1;border-radius:0;font-size:30px;gap:2px}.rd-p .rd-eu{width:66%;height:72%}.rd-p .rd-eu~i{position:absolute;right:5px;top:6px;font-size:19px;transform:none}
.rd-praia{background:linear-gradient(#8fd3f0 48%,#3aa6c9 48% 62%,#f3dca4 62%)}.rd-sala{background:linear-gradient(#f3d9c4 70%,#b98560 70%)}.rd-noite{background:linear-gradient(#1b2145,#3d3a78)}.rd-mesa{background:linear-gradient(#ffe9bd 58%,#c98f5a 58%)}.rd-rua{background:linear-gradient(#cfe4ee 60%,#6f7078 60%)}.rd-mato{background:linear-gradient(#bfe6f2 50%,#6fb36a 50%)}.rd-ceu{background:linear-gradient(#ffb88a,#ffe0b0)}.rd-preto{background:#15141c}.rd-papel{background:repeating-linear-gradient(#fdfbf4 0 21px,#cfd8e6 21px 22px)}.rd-festa{background:radial-gradient(circle at 20% 20%,#ffd76a 0 5px,transparent 6px) 0 0/46px 46px,linear-gradient(#b7568f,#6d3f8f)}.rd-cam{background:repeating-linear-gradient(#1f2f28 0 3px,#263a31 3px 6px);filter:grayscale(.5)}
.rd-t{font-size:16px;line-height:1.4;overflow-wrap:anywhere}.rd-gr{font:600 19px/1.3 var(--f-t)}.rd-c .rd-gr{padding:16px 14px;border-radius:14px;background:var(--bg2)}.rd-l{color:var(--tx2);font-size:14px;font-weight:700}.rd-co,.rd-re{font-size:15px;line-height:1.4}.rd-su{color:var(--tx2);font-size:14.5px;line-height:1.4}.rd .rd-lm{text-align:center;margin:8px 0 10px}.rd-av1{font:600 18px/1.3 var(--f-t)}.rd-re{padding:10px 12px;border-radius:12px;background:var(--bg2)}
.rd-ac{display:flex;gap:8px;margin-top:8px}.rd-op{display:flex;flex-direction:column;gap:6px;margin-top:10px}.rd-b{min-height:44px;padding:7px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg2);color:var(--tx);font:600 15px/1.25 var(--f-t);text-align:left}.rd-ac .rd-b{flex:1;text-align:center}.rd-b[aria-pressed=true]{border-color:var(--tom)}
.rd-top{border:2px solid var(--sun-d)}.rd-lu{background:var(--bg2)}.rd-ad{border-style:dashed}.rd-gd{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin:12px 0;border-radius:14px;overflow:hidden}.rd-g{padding:0;display:block}.rd button:focus-visible{outline:3px solid var(--tom);outline-offset:-3px}
.rd-e2 .rd-c{border-radius:26px}.rd-e3 .rd-c,.rd-e3 .rd-ce{border-radius:4px}.rd-e4 .rd-c,.rd-e5 .rd-c{border-width:0 0 1px;border-radius:0;padding:12px 2px;background:none}.rd-e6 .rd-ce{border:8px solid #fff;border-bottom-width:26px;border-radius:3px}`);
FD._ = { leia, monta, viewP0, viewPub, viewPost, viewMorto, legenda, pend, aba: k => { ABA = k; } };
B.quando(() => { for (const d of B.MENU.social || []) if (d.id === 'tube') { const c = d.cond; d.cond = G => ABA === 'perfil' && (!c || c(G)); } });
})();
