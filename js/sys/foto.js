/* BoboLife — A foto de todo ano (3 de 3): quem está no sofá, o roteiro das caretas, a foto que fica e as contas da vida inteira (prefixo oh_). A tela é foto_tela.js.
   G.oh = { sd semente própria, te o pano do sofá, u0 estrago com que o sofá chegou, cv já foi convidado, lm janela do último lembrete, lr alguém já reparou no fundo de uma, p: [pessoa], f: [foto], h: a última foto de quem veio antes }
   pessoa = [id, nome, gênero, parentesco, traços, ano em que nasceu, espécie?]
   foto = { y ano, a idade, j janela, o ocasião, ti e tn o título (ocasião + número, nome), s 'ppLC' por pessoa (índice em base 36, Lugar, Careta), d detalhe, dm lugar da mão, b [pessoa, x, y, careta], r [o que passou, quando], c quem bateu, v [[pessoa, lugar, objeto]], w parede, l legenda, x roupa de quem joga, hs história lida, po foto que ela refaz }
   moldura vazia = { y, a, j, z motivo }. Nunca há imagem no save: o desenho é refeito daqui. Os sorteios são contas com a semente, para o "E se?" repetir a vida igual. */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys || !B.sys.fotoTxt || !B.sys.fotoArte || !B.addMenu) return;
const X = B.sys.fotoTxt, A = B.sys.fotoArte, OH = B.sys.foto = {}, { AT, SO, CH, CO, hash } = A, DOM = typeof document !== 'undefined';
const id = G => G.me.age, cap = s => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }, fp = (k, L) => (L.length > 1 ? B.freshPick('oh_' + k, L) : L[0]);
// igual ao fp quando só parte da lista serve: guarda o índice da lista inteira, senão a memória do que já saiu aponta para a frase errada
const fq = (k, L, ok) => { const w = B.G.wtx && typeof B.G.wtx === 'object' ? B.G.wtx : (B.G.wtx = {}), c = 'oh_' + k, u = Array.isArray(w[c]) ? w[c] : (w[c] = []), T0 = L.map((_, i) => i).filter(i => ok(L[i])); if (!T0.length) return ''; let I = T0.filter(i => !u.includes(i)); if (!I.length) { const z = u.filter(i => T0.includes(i)).pop(); I = T0.length > 1 ? T0.filter(i => i !== z) : T0; w[c] = u.filter(i => !I.includes(i)); } const i = B.fresco ? B.fresco(c, I) : B.pick(I); w[c].push(i); return L[i]; };
const JAN = OH.JAN = [[5, 8], [9, 14], [15, 21], [22, 31], [32, 43], [44, 56], [57, 69], [70, 130]], janela = a => JAN.findIndex(j => a >= j[0] && a <= j[1]);
const fora = G => !!(G.prison || (B.away && B.away()) || (G.rs && G.rs.in) || (G.space && (G.space.inSpace || G.space.away)));
const semente = G => hash([G.me.first, G.me.last, G.me.g, G.year - id(G), G.me.av ? G.me.av.cs : 0].join('|')) % 1e6 + 1;
const st = OH.st = G => { if (!G.oh || typeof G.oh !== 'object' || !G.oh.sd) { const h = G.oh && G.oh.h; G.oh = { sd: semente(G), te: 0, p: [], f: [] }; G.oh.te = G.oh.sd % 6; if (h) G.oh.h = h; } return G.oh; };
const batidas = OH.batidas = G => (G && G.oh && Array.isArray(G.oh.f) ? G.oh.f.filter(f => !f.z) : []), normais = G => batidas(G).filter(f => f.po == null);
const R = (G, ...k) => (hash(((G.oh && G.oh.sd) || semente(G)) + '|' + k.join('|')) % 100000) / 100000, um = (G, L, ...k) => L[Math.floor(R(G, ...k) * L.length)];
const HORA = OH.hora = G => A.hora(1 + st(G).sd % 12);

// ---------- pessoas ----------
const c36 = n => Math.max(0, Math.min(35, n | 0)).toString(36), code = av => (!av ? '' : c36(av.skin) + c36(av.hair) + c36(av.style) + c36(av.eye) + (av.glasses ? 1 : 0) + (av.beard ? 1 : 0) + (av.freckles ? 1 : 0) + (av.tx == null ? '' : c36(av.tx) + c36((av.cs | 0) / 36) + c36((av.cs | 0) % 36) + (av.ct || '')));
const deco = s => { const n = i => parseInt(s[i], 36) || 0, av = { skin: n(0), hair: n(1), style: n(2), eye: n(3), glasses: s[4] === '1', beard: s[5] === '1', freckles: s[6] === '1' }; if (s.length > 9) { av.tx = n(7); av.cs = n(8) * 36 + n(9); if (s.length > 10) av.ct = s.slice(10); } return av; };
const reg = (G, p) => { const me = p === G.me; return [me ? 'me' : p.id, String(p.first || '').split(' ')[0].slice(0, 12), p.g === 'f' ? 'f' : 'm', me ? 'me' : p.rel, code(p.av), G.year - p.age].concat(p.rel === 'pet' ? [p.species || ''] : []); };
const guarda = (G, r) => { const P = G.oh.p; let i = P.findIndex(q => q[0] === r[0]); if (i < 0) { i = P.length; P.push(r); } else P[i] = r; return i; };
const pessoa = (r, y, x) => ({ id: 'oh_' + r[0], first: r[1], g: r[2], age: Math.max(0, y - r[5]), rel: 'amigo', alive: true, traits: [], av: Object.assign(deco(r[4] || '0000000'), x ? { x } : {}) });
const SEU = ['mae', 'pai', 'avo', 'tio', 'irmao', 'primo', 'filho', 'neto', 'conjuge', 'cunhado', 'sobrinho', 'sogro', 'enteado', 'padrasto', 'noivo', 'genro', 'afilhado'], UNICO = ['mae', 'pai', 'conjuge', 'noivo'];
const nome = OH.nome = (G, r) => { if (r[0] === 'me') return 'você'; const v = G.npcs.find(q => q.id === r[0]), k = v ? v.rel : r[3], p = { id: r[0], first: r[1], g: r[2], rel: k }; return SEU.includes(k) ? `${r[2] === 'f' ? 'sua' : 'seu'} ${B.relName(p).toLowerCase()}${UNICO.includes(k) ? '' : ' ' + r[1]}` : r[1]; }; // o parentesco é o de hoje: quem virou ex sai só com o nome
const bicho = r => `${r[2] === 'f' ? 'a' : 'o'} ${r[1]}`;
const T = OH.T = (G, t, c) => { // c: Q, V, B = registro; o resto entra como está
  const eu = G.me.g === 'f', q = c.Q, v = c.V, b = c.B, F = c.F ? nome(G, c.F) : 'a pilha de livros', W = Object.assign({ S: G.me.last || G.me.first, H: HORA(G), F, y: G.year }, c.x, q ? { q: nome(G, q), Q: cap(nome(G, q)) } : {}, v ? { v: nome(G, v), V: cap(nome(G, v)) } : {}, b ? { B: bicho(b), ob: bicho(b) } : {});
  let s = String(t).replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, h, f) => (q && q[2] === 'f' ? f : h)).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, h, f) => (v && v[2] === 'f' ? f : h)).replace(/\(([^()|]*)\|([^()|]*)\)B/g, (m, h, f) => (b && b[2] === 'f' ? f : h)).replace(/«([^«»|]*)\|([^«»|]*)»/g, (m, h, f) => (eu ? f : h));
  s = s.replace(/\{(\w+)\}/g, (m, k, i, all) => { const w = W[k]; if (w == null) return m; const a = all.slice(0, i); return !a || /[.!?:“] $|“$/.test(a) && !/: $/.test(a) ? cap(String(w)) : String(w); });
  return s.replace(/\b([Dd])e ([oa]) (?=[A-ZÀ-Ý])/g, '$1$2 ').replace(/\b([Ee])m ([oa]) (?=[A-ZÀ-Ý])/g, (m, e, o) => (e === 'E' ? 'N' : 'n') + o + ' ').replace(/às 1h/g, 'à 1h').replace(/\.\.(?!\.)/g, '.');
};

// ---------- quem veio ----------
const ORD = ['conjuge', 'filho', 'enteado', 'mae', 'pai', 'padrasto', 'neto', 'irmao', 'avo', 'noivo', 'namorado', 'genro', 'sogro', 'cunhado', 'tio', 'sobrinho', 'primo', 'afilhado', 'melhoramigo'];
const vivo = p => p.alive !== false && !p.away && !p.prison && !p.preso && !p.coma && (p.bond == null || p.bond >= 14 || p.age < 12), mora = (G, p) => B.perto(p) && (!B.sys.home || !B.sys.home.perto || B.sys.home.perto(G, p)), presente = (G, p) => vivo(p) && mora(G, p), LACO = ['mae', 'pai', 'irmao', 'filho', 'avo', 'neto'];
const quem = OH.quem = G => {
  const a = id(G); let L = G.npcs.filter(p => ORD.includes(p.rel) && vivo(p) && !(p.rel === 'namorado' && a < 18) && !(a < 18 && B.outraCasa && B.outraCasa(p)));
  const aqui = L.filter(p => mora(G, p)), longe = L.filter(p => LACO.includes(p.rel) && !aqui.includes(p) && p.age >= 12 && p.age < 85 && R(G, 'vem', p.id, janela(a)) < 0.7).slice(0, 3); L = aqui.length < 4 ? aqui.concat(longe) : aqui; const fam = L.filter(p => p.rel !== 'melhoramigo'); if (fam.length >= 4) L = fam; const v = p => ORD.indexOf(p.rel);
  return L.sort((p, q) => v(p) - v(q) || (q.bond || 0) - (p.bond || 0) || (p.id < q.id ? -1 : 1)).slice(0, 14);
};
const pets = G => G.npcs.filter(p => p.rel === 'pet' && p.alive !== false && !p.away), cadeira = G => !!(G.ob && ((G.ob.c && G.ob.c.pc === 'cad') || (G.ob.ex && G.ob.ex.pc === 'cad')));
const chave = G => { try { const k = String((B.sys.home && B.sys.home.sync && (B.sys.home.sync(G) || {}).key) || 'p'); return (G.assets || []).some(a => a.fam && k === 'c:' + a.uid) ? 'p' : k; } catch (e) { return 'p'; } };

// ---------- quem senta onde ----------
const cria = a => a >= 3 && a < 12, zona = s => (AT.includes(s) ? 'a' : SO.includes(s) || s === 'W' ? 's' : CH.includes(s) ? 'c' : 'o');
const senta = (G, L, ant, vagos) => { // L = [{ r, a }]; ant = { id: lugar } da foto passada
  const ocup = new Set(vagos), usa = (e, s) => { e.s = s; ocup.add(s); }, livre = Z => [...Z].filter(s => !ocup.has(s)), eu = L.find(e => e.r[0] === 'me'), bb = L.filter(e => e.a < 3), G0 = L.filter(e => e.a >= 3), meu = G.oh.sd % 2 ? 'G' : 'H';
  if (eu) { if (cadeira(G)) { usa(eu, 'W'); ocup.add('F'); ocup.add('J'); } else { const s = ant.me && zona(ant.me) === 's' && ant.me !== 'W' ? ant.me : meu; usa(eu, ocup.has(s) ? livre('GHFI')[0] || 'C' : s); } }
  const poucos = G0.length + vagos.filter(s => SO.includes(s)).length <= 4, nobre = e => (e.a >= 62 ? 0 : ['mae', 'pai', 'conjuge'].includes(e.r[3]) ? 1 : e.a >= 12 ? (e.r[3] === 'padrasto' ? 2 : 3) : 4);
  const F = G0.filter(e => !e.s), bom = (e, s) => s && !ocup.has(s) && (cria(e.a) ? (poucos ? zona(s) === 's' : zona(s) === 'c' || zona(s) === 's') : e.a >= 62 ? zona(s) === 's' || zona(s) === 'a' : zona(s) === 'a' || (zona(s) === 's')) && s !== 'W';
  for (const e of F.slice().sort((p, q) => nobre(p) - nobre(q))) { const s = ant[e.r[0]]; if (bom(e, s) && (zona(s) !== 's' || poucos || nobre(e) < 2 || F.filter(x => nobre(x) < nobre(e)).length < 3)) usa(e, s); }
  const perto = s => Math.abs(SO.indexOf(s) - SO.indexOf(eu && SO.includes(eu.s) ? eu.s : 'G'));
  for (const e of F.filter(x => !x.s).sort((p, q) => nobre(p) - nobre(q) || q.a - p.a)) {
    const so = livre(SO).sort((p, q) => perto(p) - perto(q)), at = livre('CBDAE'), ch = livre('LKMJN');
    usa(e, (poucos || nobre(e) < 3 ? so[0] : cria(e.a) ? ch[0] : null) || (cria(e.a) ? ch[0] || so[0] || at[0] : at[0] || so[0] || ch[0]) || livre(AT + SO + CH)[0] || 'C');
  }
  const colo = s => CO[SO.indexOf(s)]; for (const e of bb) { const C = L.filter(x => SO.includes(x.s) && x.a >= 14 && !ocup.has(colo(x.s))).sort((p, q) => (['mae', 'pai', 'conjuge', 'me', 'filho', 'genro'].includes(p.r[3]) ? 0 : 1) - (['mae', 'pai', 'conjuge', 'me', 'filho', 'genro'].includes(q.r[3]) ? 0 : 1)); usa(e, C.length ? colo(C[0].s) : livre('LKMJN')[0] || livre(CO)[0] || 'L'); }
};

// ---------- roupa: conta com a pessoa e a foto ----------
const roupa = (G, r, f, a, x) => {
  const h = hash(r[0] + '|' + f.y), VELHO = a >= 60, P = a < 3 ? ['tee'] : a < 12 ? ['tee', 'tri', 'gv', 'reg', 'mol'] : VELHO ? ['soc', 'pol', 'tri', 'gv', r[2] === 'f' ? 'bab' : 'soc'] : ['tee', 'pol', 'soc', 'gv', 'mol', 'tri', 'jns', r[2] === 'f' ? 'bab' : 'tee'], q = { r: P[h % P.length], k: (h >>> 5) % 12, t: '', tk: 0 }, y = (h >>> 11) % 10;
  if (f.o === 'nat') { if (y < 4 && a >= 3) { q.t = 'gor'; q.tk = 0; } q.k = [0, 3, 9, 0, 11, 2, 3][(h >>> 5) % 7]; } else if (f.o === 'jog' && y < 8) { q.k = 2; q.r = a < 3 ? 'tee' : 'tim'; } else if (f.o === 'jun' && a >= 3) { if (y < 6) q.t = 'pal'; q.r = 'soc'; } else if (f.o === 'cal' && a >= 3) q.r = r[2] === 'f' ? 'alc' : 'reg'; else if (f.o === 'cas' && a >= 12) { q.r = r[2] === 'f' ? 'bab' : 'blz'; q.k = r[2] === 'f' ? [8, 5, 7, 4, 2][(h >>> 5) % 5] : [11, 10, 11, 6][(h >>> 5) % 4]; } else if (f.o === 'chu' && a >= 3 && y < 6) q.r = 'mol';
  if (q.r === 'mol' && (f.o === 'cal' || f.o === 'jog')) q.r = 'tee';
  if (x && a >= 3 && !/^(jog|cas|jun)$/.test(f.o)) { if (x.r && B.av.PECA && B.av.PECA[x.r]) q.r = x.r; if (x.k != null) q.k = x.k; }
  return q;
};
// da ficha salva para o desenho
const dados = OH.dados = (G, f, o = {}) => {
  const P = o.p || G.oh.p, g = [], n = o.n == null ? (o.p ? 5 : batidas(G).indexOf(f)) : o.n;
  for (let i = 0; i + 3 < f.s.length; i += 4) { const r = P[parseInt(f.s.slice(i, i + 2), 36)]; if (!r) continue; const a = Math.max(0, f.y - r[5]), x = r[0] === 'me' ? f.x : null; g.push(Object.assign({ P: pessoa(r, f.y, x), s: f.s[i + 2], c: f.s[i + 3], m: 72 }, roupa(G, r, f, a, x))); }
  const d = { pa: f.w | 0, te: o.te != null ? o.te : st(G).te, us: Math.min(7, f.u | 0), oc: f.o === 'luz' || f.o === 'nen' || f.o === 'sau' || f.o === 'vis' || f.o === 'so' || f.o === 'neto' ? 'dom' : f.o, hr: 1 + (o.sd || st(G).sd) % 12, no: /^(nat|jun|luz)$/.test(f.o) || (f.o === 'jog' && f.y % 2) ? 1 : 0, br: (G.country || 'BR') === 'BR', g, de: f.d, dm: f.dm, ga: P.some(r => r[6] === 'Gato' && r[5] <= f.y), qd: st(G).sd % 5 === 0 || f.d === 'qd' ? 6 : 0, fr: f.r || null, vl: Math.max(0, Math.min(60, (G.year - f.y))) };
  if (f.b && P[f.b[0]]) { const r = P[f.b[0]]; d.b = { id: r[0], n: r[1], e: r[6], a: Math.max(0, f.y - r[5]), x: f.b[1], y: f.b[2], c: f.b[3] }; }
  if (f.c != null && f.c >= 0 && P[f.c]) d.ft = { P: pessoa(P[f.c], f.y), k: hash(P[f.c][0]) % 12 };
  d.v = (f.v || []).map(v => ({ s: v[1], o: v[2], k: hash(P[v[0]] ? P[v[0]][0] : 1) % 9, n: P[v[0]] ? P[v[0]][1] : '' }));
  if (!o.seca) { const L = batidas(G), i = L.indexOf(f), q = o.p ? null : i > 0 ? L[i - 1] : i < 0 && L.length ? L[L.length - 1] : null; d.ant = q ? dados(G, q, { seca: 1 }) : !o.p && G.oh.h ? dados(G, G.oh.h.f, { seca: 1, p: G.oh.h.p, te: G.oh.h.te, sd: G.oh.sd }) : null; }
  d.alt = o.alt || (f.ti ? `${OH.titulo(G, f)}, ${f.y}. ${f.l || ''} ${OH.miuda(f)}` : 'A foto da família'); return d;
};
OH.antes = G => (G.oh && G.oh.h ? dados(G, G.oh.h.f, { p: G.oh.h.p, te: G.oh.h.te, sd: G.oh.sd, alt: 'A última foto de ' + G.oh.h.n }) : null);

// ---------- a ocasião ----------
const casou = G => (G.moments || []).some(m => m && m.age === id(G) && /^Casou-se com/.test(m.t || '')), estrangeiro = G => (G.country || 'BR') !== 'BR';
const ocasiao = (G, D) => {
  const ja = batidas(G).map(f => f.o), nv = D.L.filter(e => e.a < 2 && e.r[0] !== 'me' && !G.oh.p.some(r => r[0] === e.r[0]))[0];
  const sd = D.v.find(v => ['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo', 'neto'].includes(v.r[3])); if (sd && ja.filter(o => o === 'sau').length < 2) return ['sau', sd.r[1]]; if (D.L.length === 1) return ['so']; if (casou(G)) return ['cas']; if (nv && !ja.includes('nen')) return ['nen', nv.r[1]];
  const u = batidas(G).slice(-1)[0]; if (u && u.w !== D.w && !ja.includes('mud')) return ['mud'];
  const O = ['dom', 'vis', 'nat', 'ani', 'jog', 'chu', 'jun', 'obr', 'cal', 'luz'].filter(o => !ja.includes(o) && !(o === 'jun' && estrangeiro(G)) && !(o === 'vis' && D.L.length < 5) && !(o === 'jun' && D.L.length < 4)); return [um(G, O.length ? O : ['dom', 'nat', 'ani'], 'oc', D.n)];
};

// ---------- as caretas de cada um: a pessoa é a mesma a vida inteira ----------
const JEITO = { b: 'zkebc', c: 'lxwncgvedkoX', j: 'trqepjghm', a: 'pmbtghedjsoxXc', v: 'pzbesmcjgd' };
const jeito = (r, a) => { const L = JEITO[a < 3 ? 'b' : a < 12 ? 'c' : a < 18 ? 'j' : a < 65 ? 'a' : 'v'], h = hash(r[0] + 'jeito'); return [0, 1, 2, 3].map(i => L[(h >>> (i * 5)) % L.length]); };
OH.TQ = 50; OH.DT = 200;
const roteiro = (G, D) => {
  const n = D.L.length, N = OH.TQ, dona = s => D.L.find(e => e.s === s), k0 = D.n + '|' + D.y;
  const jaE = new Set(); D.L.forEach((e, i) => {
    const t = Array(N).fill('.'), J = jeito(e.r, e.a), r = (...k) => R(G, 'rt', k0, e.r[0], ...k), poe = (c, a, d) => { if ((c === 'x' && !dona(A.vizinho(e.s, 1))) || (c === 'X' && !dona(A.vizinho(e.s, -1)))) c = c === 'x' && dona(A.vizinho(e.s, -1)) ? 'X' : c === 'X' && dona(A.vizinho(e.s, 1)) ? 'x' : 'l'; if (e.s === 'W' && /[xXw]/.test(c)) c = 'g'; if (e.a < 3 && /[xXlvwon]/.test(c)) c = 'b'; for (let j = a; j < a + d; j++) t[((j % N) + N) % N] = c; };
    const q = n <= 2 ? 5 : n <= 4 ? 4 : n <= 8 ? 3 : 2, vez = N / q; let off = Math.floor(r('o') * vez);
    for (let j = 0; j < q; j++) { const c = r('v', j) < 0.72 ? J[Math.floor(r('c', j) * 4)] : 'pedcbmg'[Math.floor(r('d', j) * 7)], len = c === 'p' ? 2 + Math.floor(r('l', j) * 3) : 4 + Math.floor(r('l', j) * 5); poe(c, off + Math.floor(j * vez + r('t', j) * (vez - 7)), len); }
    for (let j = 6 + Math.floor(r('p') * 9); j < N; j += 9 + Math.floor(r('p', j) * 8)) if (t[j] === '.' && e.a >= 1) t[j] = 'p';
    // a contagem chama: quase todo mundo se arruma no "três, dois", e um ou outro estraga no "já"
    if (r('ar') < 0.62) for (let j = 33; j < 41; j++) if (t[j] !== '.' && r('fica', t[j]) < 0.8) t[j] = '.';
    if (!jaE.has('est') && r('est') < 1.6 / n) { poe(J[Math.floor(r('ec') * 4)], 39 + Math.floor(r('et') * 2), 5); if (R(G, 'dois', k0) < 0.6) jaE.add('est'); }
    e.t = t.join('');
  });
  // alguém que não cabe: sai pela metade na foto inteira
  if (n >= 9 && R(G, 'met', k0) < 0.6) { const b = D.L.filter(e => /[AEN]/.test(e.s) && e.a >= 12 && e.r[0] !== 'me')[0]; if (b) b.t = b.t.replace(/[^p]/g, 'f').replace(/p/g, 'f'); }
  // o que passa na frente da câmera, por um pedaço do roteiro
  const O = []; if (D.b && /^(Gato|Cachorro)$/.test(D.b.r[6])) O.push('rb', 'rb', 'fo'); if (D.ft) O.push('de'); if (D.L.some(e => cria(e.a))) O.push('bo'); O.push('to'); const luz = D.oc[0] === 'luz';
  D.fr = luz ? ['lu', 30, 9] : R(G, 'fr', k0) < 0.62 ? [um(G, O, 'fq', k0), [6, 14, 22, 36, 43][Math.floor(R(G, 'fa', k0) * 5)], 7 + Math.floor(R(G, 'fl', k0) * 3)] : null;
  if (D.b) { const a = Math.floor(R(G, 'bv', k0) * N), d = 8 + Math.floor(R(G, 'bd', k0) * 8); D.b.t = Array.from({ length: N }, (_, j) => ((j - a + N) % N < d ? 'v' : '.')).join(''); }
};
const passa = OH.passa = (D, t) => { const f = D.fr; if (!f) return null; const j = ((t - f[1]) % OH.TQ + OH.TQ) % OH.TQ; if (j >= f[2]) return null; return [f[0], f[0] === 'de' || f[0] === 'to' ? D.n + 1 : Math.round((j + 0.5) / f[2] * 35)]; };

// ---------- montar a cena ----------
const OBJ = (r, a) => (r[6] ? 'pote' : a < 14 ? 'urso' : (r[2] === 'f' ? ['almofada', 'oculos', 'casaco'] : ['casaco', 'chapeu', 'oculos'])[hash(r[0]) % 3]);
OH.pronta = (G, op = {}) => {
  const s = st(G), L0 = batidas(G), u = normais(G).slice(-1)[0], n = L0.length, D = { n, y: G.year, a: id(G), j: janela(id(G)), v: [], w: 0, L: [] }, F = quem(G), ant = {};
  if (u) for (let i = 0; i + 3 < u.s.length; i += 4) { const r = s.p[parseInt(u.s.slice(i, i + 2), 36)]; if (r) ant[r[0]] = u.s[i + 2]; }
  D.w = hash(s.sd + chave(G)) % 32; if (u && s.k0 === chave(G)) D.w = u.w; D.k0 = chave(G);
  for (const pid in ant) { if (pid === 'me') continue; const p = G.npcs.find(q => String(q.id) === pid), r = s.p.find(q => String(q[0]) === pid); if (r && p && p.alive === false && !r[6] && zona(ant[pid]) !== 'o' && D.v.length < 2) D.v.push({ r, s: ant[pid], o: OBJ(r, G.year - r[5]) }); }
  // de cinco para cima, alguém da casa segura a câmera
  const GA = ['cunhado', 'genro', 'tio', 'primo', 'sobrinho', 'padrasto', 'enteado', 'afilhado', 'irmao', 'neto', 'melhoramigo', 'pai', 'filho', 'sogro', 'mae', 'namorado', 'noivo', 'avo', 'conjuge']; let ft = null;
  if (F.length >= 5) { const C = F.filter(p => p.age >= 13 && p.age < 80).sort((p, q) => GA.indexOf(p.rel) - GA.indexOf(q.rel)); if (C.length) { const m = C.slice(0, 3), v = m.map(p => L0.filter(f => f.c != null && s.p[f.c] && s.p[f.c][0] === p.id).length); ft = R(G, 'ft', n) < 0.55 ? m[v.indexOf(Math.max(...v))] : m[Math.floor(R(G, 'fu', n) * m.length)]; } }
  D.ft = ft ? { r: reg(G, ft), a: ft.age } : null; const J = F.filter(p => p !== ft).slice(0, 13 - D.v.length - (cadeira(G) ? 2 : 0)); D.L = [{ r: reg(G, G.me), a: id(G) }].concat(J.map(p => ({ r: reg(G, p), a: p.age })));
  senta(G, D.L, ant, D.v.map(v => v.s)); D.oc = op.oc ? [op.oc] : ocasiao(G, D);
  const pt = pets(G), b = pt.length ? pt[Math.floor(R(G, 'pt', n) * pt.length)] : null; if (b) { const oc = new Set(D.L.map(e => e.s)), V = [['J', 40], ['N', 318], ['K', 112], ['M', 248], ['L', 180]].filter(q => !oc.has(q[0]) && !(q[0] === 'J' && oc.has('W'))); D.b = { r: reg(G, b), x: V.length ? V[0][1] : 214, y: V.length ? 330 : 341 }; }
  const DE = ['jan', 'mal', 'sap', 'car', 'qd'].concat(D.ft ? ['esp', 'esp'] : [], ['mao', 'mao']).filter(d => !L0.some(f => f.d === d) && !(d === 'mal' && D.L.some(e => e.s === 'N')) && !(d === 'sap' && D.L.some(e => /[KL]/.test(e.s))) && !(d === 'car' && D.L.some(e => e.s === 'L')) && !(d === 'qd' && D.n === 0));
  D.d = D.oc[0] === 'mud' ? '' : DE.length ? um(G, DE, 'de', n) : ''; if (D.d === 'mao') { const c = D.L.filter(e => /[FGHI]/.test(e.s) && e.a >= 12 && e.r[0] !== 'me')[0]; if (c) D.dm = c.s; else D.d = 'jan'; } if (D.b && D.d === 'mal' && D.b.x > 300) D.b.x = 250; if (D.b && D.d === 'sap' && D.b.x > 90 && D.b.x < 200) D.b.x = 262; if (D.b && D.d === 'car' && D.b.x === 180) D.b.x = 262;
  const x = G.me.av && G.me.av.x; if (x) { D.x = {}; for (const k of ['c', 'h', 'b', 'o', 'q', 'v', 'r', 'k', 'sd', 'q2', 'l', 'i']) if (x[k] != null && x[k] !== '') D.x[k] = x[k]; }
  D.u = Math.min(7, (s.u0 | 0) + D.j); D.po = null; if (op.po) refaz(G, D, op.po); roteiro(G, D); if (D.po != null) ensaio(G, D);
  const TT = X.OC[D.oc[0]][0], tj = L0.map(f => f.ti), TL = TT.filter((q, i) => !tj.includes(D.oc[0] + i)); D.tt = um(G, TL.length ? TL : TT, 'tt', n); D.ti = D.oc[0] + TT.indexOf(D.tt); D.t = T(G, D.tt, { x: { N: D.oc[1] || G.me.first } }); D.g = T(G, um(G, X.OC[D.oc[0]][1], 'gg', n), { x: { N: D.oc[1] || G.me.first } }); return D;
};
const desenho = OH.desenho = (G, D, t, viva) => { // a cena em cartaz; viva: com todas as caretas do roteiro
  const f = { y: D.y, o: D.oc[0], w: D.w, u: D.u, d: D.d, dm: D.dm, x: D.x, s: '', l: '' }, P = D.L.map(e => e.r), c36b = i => i.toString(36).padStart(2, '0'); f.s = D.L.map((e, i) => c36b(i) + e.s + (t == null ? '.' : e.t[t])).join('');
  if (D.b) { P.push(D.b.r); f.b = [P.length - 1, D.b.x, D.b.y, t == null ? '.' : D.b.t[t]]; } if (D.ft) { P.push(D.ft.r); f.c = P.length - 1; } f.v = D.v.map(v => { P.push(v.r); return [P.length - 1, v.s, v.o]; }); if (t != null) f.r = passa(D, t);
  const d = dados(G, f, { p: P, n: D.n, te: st(G).te, sd: st(G).sd, alt: 'A família se arrumando no sofá' }), q = normais(G).slice(-1)[0]; d.ant = q ? dados(G, q, { seca: 1 }) : OH.antes(G); if (viva) d.usa = D.L.map(e => e.t); return d;
};

// ---------- trocar dois de lugar ----------
OH.troca = (G, D, i, j) => { // i, j: índice em D.L; -1 é quem segura a câmera. devolve { ok, t }
  if (i === j) return null; const e = i < 0 ? null : D.L[i], g = j < 0 ? null : D.L[j], nm = q => cap(nome(G, q.r)), diz = (k, a, b) => T(G, fp(k, X[k.toUpperCase()]), { Q: a.r, V: b.r });
  if (!e || !g) { const p = e || g, k = D.ft; if (!k || !p) return null; if (p.a < 12) return { t: `${nm(p)} segurou a câmera ao contrário e fotografou o próprio nariz. Melhor não.` }; if (zona(p.s) === 's' && p.s === 'W') return { t: 'Ninguém quer essa foto sem você na frente dela.' }; const s = p.s, v = { r: k.r, a: k.a, s }; D.L[D.L.indexOf(p)] = v; D.ft = { r: p.r, a: p.a }; D.tr = [k.r[0], p.r[0]]; roteiro(G, D); return { ok: 1, t: p.r[0] === 'me' ? T(G, 'Você pega a câmera. {Q} senta no seu lugar e já reclama da mola.', { Q: k.r }) : k.r[0] === 'me' ? 'Você volta para a frente da câmera.' : T(G, '{Q} entra na foto. {V} fica com a câmera e com a pose de quem entende.', { Q: k.r, V: p.r }) }; }
  if (e.s === 'W' || g.s === 'W') return { t: 'A cadeira de rodas fica na ponta, onde não tem perna de ninguém no caminho.' };
  const bb = e.a < 3 ? e : g.a < 3 ? g : null; if (bb) { const o = bb === e ? g : e; if (o.a < 3) { const s = e.s; e.s = g.s; g.s = s; } else if (!SO.includes(o.s) || o.a < 14) return { t: `${nm(bb)} precisa de um colo do sofá, com gente crescida em volta.` }; else { const c = CO[SO.indexOf(o.s)], q = D.L.find(x => x !== bb && x.s === c); if (q) q.s = bb.s; bb.s = c; } D.tr = [bb.r[0], o.r[0]]; roteiro(G, D); return { ok: 1, t: T(G, '{Q} foi para o colo de {v}, que parou de respirar para não balançar.', { Q: bb.r, V: o.r }) }; }
  for (const [p, q] of [[e, g], [g, e]]) if (p.a >= 66 && zona(q.s) === 'c') return { t: T(G, p.r[0] === 'me' ? 'Você olhou para o chão, o chão olhou para você. Do sofá você não sai.' : '{Q} olhou para o chão e disse que, se sentar ali, é para morar.', { Q: p.r }) };
  const s = e.s; e.s = g.s; g.s = s; D.tr = [e.r[0], g.r[0]]; roteiro(G, D); return { ok: 1, t: diz('troca', e.r[0] === 'me' ? g : e, e.r[0] === 'me' ? e : g) };
};

// ---------- bater ----------
const FECHA = 'pzgsjkv', MEIO = 'mh', NEM = 't', PESO = { x: 5, X: 5, s: 5, z: 4, k: 4, l: 4, n: 6, w: 4, v: 5, o: 4, h: 4, t: 3, f: 3, g: 3, r: 3, q: 3, j: 3, m: 3, b: 2, p: 2.4, c: 2, e: 1.5, d: 1.5 };
const NUM = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze'];
const olhos = L => L.reduce((n, e) => n + (FECHA.includes(e.c) || e.c === NEM ? 0 : MEIO.includes(e.c) || e.c === 'f' ? 1 : 2), 0);
const legenda = (G, D, L, fr) => {
  const n = L.length, mal = L.filter(e => e.c !== '.'), eu = L.find(e => e.r[0] === 'me'), dorme = L.filter(e => 'pz'.includes(e.c)), B0 = D.b && { B: D.b.r }, x = { n: NUM[n] || n, k: '' }, h = R(G, 'lg', D.n, L.map(e => e.c).join('')), viz = e => { const d = e.c === 'X' ? -1 : 1, v = L.find(q => q.s === A.vizinho(e.s, d)) || L.find(q => q.s === A.vizinho(e.s, -d)) || L.find(q => q !== e && q.r[0] !== 'me') || e; return v; };
  const F = D.ft && D.ft.r[0] !== 'me' ? D.ft.r : null, so = s => T(G, s, Object.assign({ x, F: F || undefined }, B0)), vale = t => (F || !/\{F\}/.test(t)) && (D.b || !/\{o?B\}/.test(t));
  if (D.po != null) return ''; if (D.v.length) return T(G, fq('vago', X.VAGO, q => (n >= 6 || !/apertou|em pé/.test(q)) && (D.ft || !/Quem bate/.test(q)) && (SO.includes(D.v[0].s) || !/estofado|Deixaram|em pé/.test(q))), { x: { N: D.v[0].r[1] } });
  if (fr && (fr[0] === 'lu' || h < 0.72)) { const K = fq('fr' + fr[0], X.FR[fr[0]], vale); if (K) return so(K); }
  if (!eu && h < 0.7) return so(fp('sem', X.SEM)); if (n === 1) return mal.length ? T(G, fp('e' + eu.c, X.EU[eu.c] || X.EU.p), { Q: eu.r, V: eu.r }) : so(fp('so', X.SO));
  const velho = batidas(G).flatMap(f => (f.v || []).map(v => [G.oh.p[v[0]], v[1]])).map(([r, s]) => [r, L.find(e => e.s === s)]).find(([r, e]) => r && e && e.a < 12 && e.r[0] !== 'me' && !G.oh.p.some(q => q[0] === e.r[0])); if (velho) return T(G, fp('volta', X.VOLTA), { Q: velho[1].r, x: { N: velho[0][1] } });
  if (!mal.length) return so(fq('ok', X.OK, vale));
  if (dorme.length >= 3 && dorme.length >= n * 0.4) { x.k = NUM[dorme.length] || String(dorme.length); return so(fp('mt', X.MUITOS)); }
  if (n >= 5 && mal.length >= n * 0.8 && h < 0.6) return so(fp('caos', X.CAOS)); if (n >= 5 && mal.length === 1 && mal[0].r[0] !== 'me' && h < 0.4) return T(G, fp('okf', X.OKF), { Q: mal[0].r });
  if (D.b && D.bc === 'v' && h < 0.25) return so(fp('bc', X.BC));
  if (eu && eu.c !== '.' && X.EU[eu.c === 'X' ? 'x' : eu.c] && h < 0.55) return T(G, fp('e' + eu.c, X.EU[eu.c === 'X' ? 'x' : eu.c]), { Q: eu.r, V: viz(eu).r });
  const C = mal.filter(e => e.r[0] !== 'me'); if (!C.length) return T(G, fp('e' + eu.c, X.EU[eu.c === 'X' ? 'x' : eu.c]), { Q: eu.r, V: viz(eu).r }); C.sort((p, q) => PESO[q.c] + R(G, 'ps', D.n, q.r[0]) * 2.5 - PESO[p.c] - R(G, 'ps', D.n, p.r[0]) * 2.5);
  const e = C[0], k = e.c === 'X' ? 'x' : e.c, v = viz(e); return T(G, fq('l' + k, X.L[k], t => vale(t) && !(v.r[0] === 'me' && /\{[Vv]\}/.test(t) && k !== 'x' && k !== 'g')) || X.L[k][0], { Q: e.r, V: v.r, F: F || undefined, x });
};
OH.titulo = (G, f) => { const m = /^([^\d]+)(\d+)$/.exec(f.ti || 'dom0'), L = (X.OC[m[1]] || X.OC.dom)[0]; return T(G, L[m[2]] || L[0], { x: { N: f.tn || G.me.first } }); };
OH.miuda = f => miuda(lista(f).map(e => ({ c: e[2] })), f.r);
const miuda = (L, fr) => { const n = L.length, o = olhos(L); return `${n === 1 ? '1 pessoa' : n + ' pessoas'}, ${o === 0 ? 'nenhum olho aberto' : o === 1 ? '1 olho aberto' : o + ' olhos abertos'}` + ({ rb: ' e 1 rabo', fo: ' e 1 focinho', de: ' e 1 dedo', bo: ' e 1 bola' }[fr && fr[0]] || ''); };
OH.bate = (G, D, t) => { // t = instante do roteiro. A foto entra no save aqui, inteira
  const s = st(G), fr = passa(D, t); t = Math.floor(t); D.L.forEach(e => { e.c = e.t[t]; }); if (D.b) D.bc = D.b.t[t];
  const f = { y: D.y, a: D.a, j: D.j, o: D.oc[0], ti: D.ti, w: D.w, u: D.u, s: D.L.map(e => guarda(G, e.r).toString(36).padStart(2, '0') + e.s + e.c).join('') }; f.l = legenda(G, D, D.L, fr); if (D.oc[1]) f.tn = D.oc[1];
  if (D.b) f.b = [guarda(G, D.b.r), D.b.x, D.b.y, D.bc]; if (fr) f.r = fr; if (D.ft) f.c = guarda(G, D.ft.r); if (D.v.length) f.v = D.v.map(v => [guarda(G, v.r), v.s, v.o]); if (D.d) f.d = D.d; if (D.dm) f.dm = D.dm; if (D.x && Object.keys(D.x).length) f.x = D.x;
  if (D.po != null) { const n = D.L.filter(e => e.alvo).length, k = D.L.filter(e => e.alvo && e.c === e.alvo).length; f.po = D.po; f.l = `${k} de ${n} iguais à foto de ${s.f[D.po].y}. ${k === n ? 'Até a careta.' : k === 0 ? 'O sofá, pelo menos, acertou.' : 'Os outros tentaram.'}`; }
  s.k0 = D.k0; s.f.push(f); s.cv = 1; const nota = consequencia(G, D); B.stat('hap', D.v.length ? 1 : 3);
  B.log(T(G, fp('feito', X.FEITO), { x: { t: D.t, y: f.y, l: f.l } }), 'good'); D.nota = nota; D.foto = f; return f;
};
const consequencia = (G, D) => {
  const npc = r => G.npcs.find(p => p.id === r[0]), eu = D.L.find(e => e.r[0] === 'me'), k = D.ft && D.ft.r, cam = r => batidas(G).filter(f => f.c != null && G.oh.p[f.c] && G.oh.p[f.c][0] === r[0]).length;
  if (k && k[0] !== 'me') { const c = cam(k), p = npc(k); if (c >= 3 || (D.tr && D.tr.includes(k[0])) || R(G, 'nf', D.n) < 0.4) { if (p) B.bond(p, c >= 3 ? -4 : -2); return c >= 3 ? T(G, X.FORA2, { Q: k, x: { k: c } }) : T(G, fp('fora', X.FORA).replace('[ele|ela]', k[2] === 'f' ? 'ela' : 'ele'), { Q: k }); } }
  if (!eu) return ''; const V = [-1, 1].map(d => D.L.find(e => e.s === A.vizinho(eu.s, d))).filter(e => e && e.a >= 6); if (!V.length) return '';
  const e = V[Math.floor(R(G, 'nl', D.n) * V.length)], K = X.LADO.filter(l => D.ft || !/\{F\}/.test(l[1])), t = fp('lado', K.map(l => l[1])), l = K.find(q => q[1] === t), p = npc(e.r); if (p) B.bond(p, l[0]); return T(G, t, { Q: e.r, F: D.ft && D.ft.r });
};
// sem dedo: robô, simulação, minijogos desligados
OH.auto = (G, op) => { const D = OH.pronta(G, op), t = Math.floor(R(G, 'auto', D.n, G.year) * OH.TQ); return OH.bate(G, D, t); };

// ---------- a mesma pose, uma vida depois ----------
const original = G => { const L = st(G).f; return L.findIndex(f => !f.z && f.po == null && f.a <= 14 && f.s.length >= 8 && f.s.includes(L.length ? G.oh.p.findIndex(r => r[0] === 'me').toString(36).padStart(2, '0') : '!')); };
const pequeno = G => G.npcs.filter(p => ['neto', 'filho', 'sobrinho', 'enteado', 'afilhado'].includes(p.rel) && presente(G, p) && p.age >= 3 && p.age <= 14).sort((p, q) => (p.rel === 'neto' ? 0 : 1) - (q.rel === 'neto' ? 0 : 1) || q.age - p.age)[0];
OH.podePose = G => { if (!G.oh || id(G) < 50 || fora(G) || G.oh.f.some(f => f.po != null)) return null; const i = original(G), p = i >= 0 && pequeno(G); return p ? { i, p } : null; };
const refaz = (G, D, po) => { // a criança no lugar que era de quem joga; quem joga no lugar de quem cuidava
  const s = st(G), f = s.f[po.i], O = []; for (let i = 0; i + 3 < f.s.length; i += 4) O.push({ r: s.p[parseInt(f.s.slice(i, i + 2), 36)], s: f.s[i + 2], c: f.s[i + 3] });
  const meu = O.find(o => o.r[0] === 'me'), dono = O.filter(o => ['mae', 'pai', 'avo', 'padrasto'].includes(o.r[3]) && zona(o.s) !== 'o').sort((p, q) => (SO.includes(p.s) ? 0 : 1) - (SO.includes(q.s) ? 0 : 1))[0], T0 = [D.ft].concat(D.L).filter(Boolean), cr = T0.find(e => e.r[0] === po.p.id) || { r: reg(G, po.p), a: po.p.age }, me = T0.find(e => e.r[0] === 'me'), resto = T0.filter(e => e !== cr && e !== me && e.a >= 3), L = [];
  const bota = (e, o) => { e.s = o.s; e.alvo = o.c; L.push(e); }; bota(cr, meu); const livres = O.filter(o => o !== meu && o !== dono && zona(o.s) !== 'o'); bota(me, dono || livres.shift() || { s: meu.s === 'G' ? 'H' : 'G', c: '.' });
  for (const o of livres) { const velho = zona(o.s) === 'c'; const i = resto.findIndex(e => (velho ? e.a < 60 : zona(o.s) === 'a' ? e.a >= 8 : true)); if (i >= 0) bota(resto.splice(i, 1)[0], o); }
  D.L = L; D.v = []; D.ft = null; D.po = po.i; D.oc = ['neto', po.p.first.split(' ')[0]]; D.d = ''; delete D.dm; if (D.b) { D.b.x = f.b ? f.b[1] : D.b.x; D.b.y = f.b ? f.b[2] : D.b.y; if (L.some(e => zona(e.s) === 'c') && !f.b) delete D.b; }
};
const ensaio = (G, D) => { D.L.forEach((e, i) => { const n = OH.TQ, d = 9 + Math.floor(R(G, 'ed', e.r[0]) * 14), a = 32 - Math.floor(R(G, 'en', e.r[0]) * (d - 4)); if ((e.alvo === 'x' && !D.L.some(q => q.s === A.vizinho(e.s, 1))) || (e.alvo === 'X' && !D.L.some(q => q.s === A.vizinho(e.s, -1)))) e.alvo = 'l'; let t = ''; for (let j = 0; j < n; j++) t += j >= a && j < a + d ? e.alvo : e.t[j] === e.alvo ? '.' : e.t[j]; e.t = t; }); D.fr = null; };

// ---------- as contas da parede ----------
const lista = f => { const L = []; for (let i = 0; i + 3 < f.s.length; i += 4) L.push([parseInt(f.s.slice(i, i + 2), 36), f.s[i + 2], f.s[i + 3]]); return L; };
OH.contas = G => {
  const F = batidas(G), P = G.oh.p, n = F.length, out = [], C = X.CONTA, k = {}, soma = (i, w) => { const o = k[i] || (k[i] = { p: 0, n: 0, c: 0, f: 0, l: 0 }); o[w]++; }; if (n < 2) return out;
  F.forEach(f => { lista(f).forEach(([i, s, c]) => { soma(i, 'n'); if (FECHA.includes(c)) soma(i, 'p'); if (c === 'f') soma(i, 'f'); if (c !== '.') soma(i, 'l'); }); if (f.c != null) soma(f.c, 'c'); });
  const maior = w => Object.keys(k).sort((a, b) => k[b][w] - k[a][w])[0], pi = maior('p'), ca = maior('c'), x = (t, i, q) => T(G, um(G, t, 'ct', n, t.length), { Q: i == null ? undefined : P[i], x: q });
  if (k[pi].p >= 2) out.push(x(P[pi][0] === 'me' ? (k[pi].p > 2 ? C.piscaeu : C.piscaeu.slice(1)) : C.pisca, pi, { k: k[pi].p, t: k[pi].n })); if (k[ca].c >= 2 && P[ca][0] !== 'me') out.push(x(C.cam.map(t => t.replace('[ele|ela]', P[ca][2] === 'f' ? 'ela' : 'ele')), ca, { k: k[ca].c }));
  const nunca = Object.keys(k).find(i => k[i].n >= 3 && k[i].l === k[i].n && i !== pi); if (nunca) out.push(x(C.nenhum, nunca)); const ch = F.slice().sort((a, b) => b.s.length - a.s.length)[0]; if (ch.s.length / 4 >= 8) out.push(x(C.cheia, null, { y: ch.y, k: ch.s.length / 4 }));
  const eu = P.findIndex(r => r[0] === 'me'), lg = {}; F.forEach(f => { const e = lista(f).find(q => q[0] === eu); if (e) lg[e[1]] = (lg[e[1]] || 0) + 1; }); const m = Math.max(0, ...Object.values(lg)); const a0 = F[0].s.length / 4, a1 = F[n - 1].s.length / 4; if (Math.abs(a0 - a1) >= 4) out.push(x(C.fim, null, { k: a0, t: a1 }));
  // quem ficou do lado de quem joga, e quem está só nas primeiras
  const ld = {}, cd = {}; F.forEach((f, j) => { const L = lista(f), e = L.find(q => q[0] === eu); L.forEach(q => { (cd[q[0]] = cd[q[0]] || []).push(j); if (e && (q[1] === A.vizinho(e[1], 1) || q[1] === A.vizinho(e[1], -1))) ld[q[0]] = (ld[q[0]] || 0) + 1; }); });
  const lo = Object.keys(ld).sort((a, b) => ld[b] - ld[a])[0]; if (lo && ld[lo] >= 3) out.push(x(C.lado, lo, { k: ld[lo], t: n }));
  const at = Object.keys(cd).filter(i => { const p = G.npcs.find(q => q.id === P[i][0]); return p && p.alive === false && cd[i].length >= 2 && cd[i][cd[i].length - 1] === cd[i].length - 1 && cd[i].length < n; }).sort((a, b) => cd[b].length - cd[a].length)[0]; if (at) out.push(x(C.ate.map(t => t.replace('[dele|dela]', P[at][2] === 'f' ? 'dela' : 'dele')), at, { k: cd[at].length }));
  out.sort((a, b) => R(G, 'co', a) - R(G, 'co', b)); if (out.length < 3 && m >= 3) out.push(x(C.lugar, null, { k: m, t: n })); if (out.length < 3) out.push(x(n % 2 ? C.sofa : C.rel, null, { t: n })); return out.slice(0, 3);
};

// ---------- reparar no fundo, anos depois ----------
OH.detalhe = (G, f) => { // o que há para ver nesta foto: [tipo, história] ou null
  if (f.z || f.hs != null || G.year - f.y < 12 || G.dead) return null; let k = f.d; const L = batidas(G); if (k === 'esp' && (f.c == null || !G.oh.p[f.c] || G.oh.p[f.c][0] === 'me')) k = ''; if ((!k || !X.HIST[k]) && L.length >= 3 && !L.some(q => q.hs != null && q.hk === 'rel')) k = 'rel'; const H = X.HIST[k]; if (!H) return null; return [k, H[hash(G.oh.sd + k) % H.length]];
};
const ctxD = (G, f) => { const e = f.dm && lista(f).find(q => q[1] === f.dm), r = e && G.oh.p[e[0]]; return { F: f.c != null ? G.oh.p[f.c] : undefined, x: { a: G.year - f.y, y: f.y, N: r ? (r[0] === 'me' ? 'você' : nome(G, r)) : '' } }; };
OH.repara = (G, f) => { const h = OH.detalhe(G, f); if (!h) return null; const c = ctxD(G, f), t = s => T(G, s, c); return { t: t(h[1].t), x: t(h[1].x), o: h[1].o.map((o, i) => [t(o[0]), () => { if (f.hs != null) return ''; f.hs = i; if (h[0] === 'rel') f.hk = 'rel'; const e = o[2] || {}; if (e.h) B.stat('hap', e.h); if (e.i) B.stat('int', e.i); return t(o[1]); }]) }; };

// ---------- quando ----------
const pode = G => !!G.me && !G.dead && id(G) >= 5 && !fora(G), feita = (G, j) => !!(G.oh && G.oh.f.some(f => f.j === j && f.po == null));
OH.devida = G => pode(G) && !feita(G, janela(id(G)));
const motivo = (G, j) => { const N = X.NAO, a = JAN[j], p = G.npcs.find(q => q.alive === false && ['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo'].includes(q.rel) && q.deathYear > G.year - 5), k = G.prison ? 'preso' : fora(G) ? 'longe' : p ? 'luto' : a[0] >= 22 && B.kids().some(c => c.age < 5) ? 'filho' : a[0] >= 22 && G.job && R(G, 'mt', j) < 0.45 ? 'trab' : 'nada'; const L = N[k].filter(t => p || !/\{N\}/.test(t)); return T(G, um(G, L, 'mo', j), { x: { N: p ? p.first : '' } }); };
B.on('year', G => { // sorteio nenhum: só a moldura que ficou vazia e, para quem já tem foto, uma lembrança por janela
  if (!G.oh || !normais(G).length || !G.me) return; const a = id(G), j = janela(a); if (j < 1) return;
  if (a === JAN[j][0] && !feita(G, j - 1) && G.oh.f.some(f => f.j < j - 1)) G.oh.f.push({ y: G.year - 1, a: a - 1, j: j - 1, z: motivo(G, j - 1) });
  if (G.oh.lm !== j && !feita(G, j) && a >= JAN[j][0] + 2 && pode(G) && B.cor) { G.oh.lm = j; const u = normais(G).slice(-1)[0]; B.cor({ k: 'oh_foto', p: 3, fn: () => (OH.devida(G) ? T(G, um(G, X.LEMBRA, 'lb', j), { x: { y: u.y } }) : '') }); }
  // uma vez na vida alguém repara no fundo de uma foto velha
  if (!G.oh.lr && a >= 24 && pode(G) && B.cor && R(G, 'lr', a) < 0.12) { const f = G.oh.f.find(q => OH.detalhe(G, q)), p = quem(G).filter(q => q.age >= 10 && mora(G, q))[0]; if (f) { G.oh.lr = 1; const L = X.REL.filter(q => p || !/\{Q\}/.test(q)); B.cor({ k: 'oh_fundo', p: 3, fn: () => T(G, um(G, L, 'lrt'), { Q: p && reg(G, p), x: { y: f.y } }) }); } }
}, 96);
const solto = () => !(B.sys.modos && B.sys.modos.vivendo) && !(B.sys.ese && B.sys.ese.mudo), semDedo = OH.semDedo = () => !DOM || !solto() || !OH.tela || !!(B.meta.settings.fast || B.meta.settings.minis === false);
// do popup para o sofá: a promessa segura a fila, e o próximo popup do ano espera a foto acabar
// (se outra tela cheia estiver aberta, espera ela fechar; se o ano virar, desiste)
const noSofa = (G, op, y = G.year) => new Promise(ok => { const vai = () => setTimeout(() => { if (B.G !== G || G.dead || G.prison || G.year !== y) return ok(); if (B.ui.ocupada && B.ui.ocupada()) return vai(); let t = null; try { t = OH.tela('foto', op); } catch (e) { console.error(e); } if (t) t._sai = ok; else ok(); }, 60); vai(); });
const chamou = G => quem(G).filter(p => p.age >= 14)[0];
B.ev({ id: 'oh_foto', min: 5, max: 84, p: 0.05, icon: '📷', dx: 'A foto da família', cond: G => !(G.oh && (G.oh.cv || G.oh.f.length)) && pode(G) && !(G.de && Array.isArray(G.de.l) && G.de.l.includes('oh')) && quem(G).length >= 2 && !!chamou(G),
  setup: G => { const p = chamou(G); if (!p) return null; const e = X.EV[B.rand(0, X.EV.length - 1)]; return { p, t: e[0], x: T(G, e[1], { F: reg(G, p) }) }; }, title: (G, c) => c.t, text: (G, c) => c.x,
  choices: [{ t: 'Ir para o sofá', fx: G => { st(G).cv = 1; if (semDedo()) { const f = OH.auto(G); return { t: f.l, c: 'good', nolog: true }; } return noSofa(G); } }, { t: 'Hoje não', fx: G => { st(G).cv = 1; return T(G, B.freshPick('oh_evn', X.EVN), {}); } }] });
// no Natal que já existe, a foto é mais uma coisa que dá para fazer
(B.tarde || (f => f()))(() => { // outros pacotes mexem nestes Natais antes e podem chegar depois (as ondas do index.html)
  for (const i of ['pave', 'peru', 'filhos', 'idoso']) { const e = B.EVENTS.find(q => q.id === 'hol_natal_' + i); if (e && Array.isArray(e.choices)) e.choices.push({ t: 'Chamar todo mundo para a foto', cond: G => OH.devida(G) && quem(G).length >= 2, fx: G => { st(G).cv = 1; if (semDedo()) return { t: OH.auto(G, { oc: 'nat' }).l, c: 'good', nolog: true }; return noSofa(G, { oc: 'nat' }); } }); }
});
B.on('newLife', (G, leg, old) => { try { const L = leg && old && batidas(old); if (!L || !L.length) return; const f = JSON.parse(JSON.stringify(L[L.length - 1])), P = [], ix = i => { let k = P.indexOf(old.oh.p[i]); if (k < 0) { P.push(old.oh.p[i]); k = P.length - 1; } return k; }; f.s = lista(f).map(([i, s, c]) => ix(i).toString(36).padStart(2, '0') + s + c).join(''); if (f.b) f.b[0] = ix(f.b[0]); if (f.c != null) f.c = ix(f.c); if (f.v) f.v = f.v.map(v => [ix(v[0]), v[1], v[2]]); delete f.hs; const te = old.oh.te, sd = old.oh.sd; G.oh = null; const s = st(G); s.te = te; s.sd = Math.floor(s.sd / 12) * 12 + sd % 12 || 12; s.u0 = 2; s.h = { n: old.me.first, te, p: P.map(r => r.slice()), f }; } catch (e) { console.error('foto herança', e); } }, 61);

// ---------- portas ----------
const sub = G => { const L = batidas(G), u = L[L.length - 1]; return !L.length ? (G.oh && G.oh.h ? `Na parede, a última de ${G.oh.h.n}` : 'O mesmo sofá, uma pose só') : OH.devida(G) ? `Está na hora de outra. A última é de ${u.y}` : L.length === 1 ? `Uma na parede, de ${u.y}` : `${L.length} na parede, de ${L[0].y} a ${u.y}`; };
B.addMenu('acts', { id: 'oh_menu', order: 47.4, min: 5, grupo: 'gente', busca: 'foto fotografia retrato família sofá câmera pose álbum parede moldura', cond: G => pode(G) && !(B.sys.ese && B.sys.ese.mudo), item: G => ({ icon: '📷', t: 'A foto da família', s: sub(G), go: true, fn: () => { if (OH.vista && solto()) B.ui.push(OH.vista()); else if (OH.devida(G)) { const f = OH.auto(G); if (B.ui.toast) B.ui.toast(f.l, '📷'); } } }) });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'oh', de: ['acts', 'oh_menu'], tela: /^A foto da família$/, ja: G => !!(G.oh && (G.oh.cv || G.oh.f.length)), ok: G => (!OH.devida(G) || quem(G).length < 2 ? 0 : id(G) < 9 ? 2 : id(G) >= 30 ? 2 : 1), t: X.CV });
if (B.PORTAS) B.PORTAS.push({ id: 'oh', order: 18, icon: '🛋️', t: 'A foto de todo ano', s: G => { const L = batidas(G); return `${L.length} fotos no mesmo sofá, de ${L[0].y} a ${L[L.length - 1].y}`; }, cond: G => batidas(G).length >= 2 && !!OH.tela, fn: () => OH.tela('fim') });
if (B.sys.ach && B.sys.ach.ALL) for (const [k, ic, n, d] of X.ACH) B.sys.ach.ALL.push({ id: k, icon: ic, n, d, chk: G => { const L = batidas(G); return k === 'oh_oito' ? L.length >= 6 : k === 'oh_todos' ? L.some(f => f.s.length >= 32 && olhos(lista(f).map(e => ({ c: e[2] }))) === f.s.length / 2) : L.some(f => f.po != null); }, death: false });
OH._t = { quem, senta, roteiro, T, janela, um, lista, original, legenda, code, olhos };
})();
