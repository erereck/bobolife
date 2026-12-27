/* BoboLife — A foto de todo ano (1 de 3): o desenho (prefixo oh_). Sem estado e sem sorteio: a mesma ficha dá sempre a mesma foto, daqui a oitenta anos também.
   Quadro de 360 × 340. Lugares (uma letra): A a E em pé atrás · F a I no sofá · J a N no chão · O a R no colo de quem está em F a I · W na cadeira de rodas, à esquerda.
   ficha da pessoa q = { P pessoa pronta para o avatar, s lugar, c careta, r peça, k cor, t chapéu, tk cor do chapéu }
   careta (uma letra) = . pronta · p piscou · m meio olho · e d c olhou para a esquerda, a direita, cima · b falando · j bocejo · s espirro · l língua · g gargalhada · h mão na cara · t celular
     x X chifrinho em quem está à direita ou à esquerda · v de costas · w tremido · o de boca cheia · n dedo no nariz · r biquinho · z dormindo · k chorando · f metade fora do quadro · q emburrado
   A.cena(d) = a foto parada · A.viva(d, usa) = a mesma cena com todas as caretas de `usa` guardadas, para foto.js ligar e desligar. */
'use strict';
(function () {
const B = window.B, AR = B && B.sys && B.sys.cenas; if (!B || !B.sys) return;
const A = B.sys.fotoArte = {};
const hash = A.hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ (h >>> 16)) >>> 0; };
A.hora = hr => { const m = (hr * 7) % 12 * 5; return `${(hr % 12) || 12}h${m ? String(m).padStart(2, '0') : ''}`; };
// ---------- lugares ----------
const FX = [34, 106, 180, 254, 326], SX = [69, 143, 217, 291], CX = [38, 110, 180, 250, 322], AT = 'ABCDE', SO = 'FGHI', CH = 'JKLMN', CO = 'OPQR';
A.AT = AT; A.SO = SO; A.CH = CH; A.CO = CO;
// onde fica o rosto (x, y), o tamanho e a camada de cada lugar, conforme a idade de quem está nele
const lugar = A.lugar = (s, a) => {
  let i = AT.indexOf(s); if (i >= 0) return a < 12 ? { x: FX[i], y: 122, k: 0.8, z: 0 } : a < 18 ? { x: FX[i], y: 105, k: 0.86, z: 0 } : { x: FX[i], y: 97 + (i % 2) * 5, k: 0.9, z: 0 };
  i = SO.indexOf(s); if (i >= 0) return a < 3 ? { x: SX[i], y: 206, k: 0.66, z: 1 } : a < 12 ? { x: SX[i], y: 180, k: 0.84, z: 1 } : a < 18 ? { x: SX[i], y: 168, k: 0.94, z: 1 } : { x: SX[i], y: 163, k: 1, z: 1 };
  i = CO.indexOf(s); if (i >= 0) return { x: SX[i] + 9, y: 219, k: a < 3 ? 0.6 : 0.66, z: 1.5 };
  if (s === 'W') return { x: 51, y: 192, k: 0.95, z: 2 };
  i = Math.max(0, CH.indexOf(s)); return a < 3 ? { x: CX[i], y: 278, k: 0.66, z: 2 } : a < 12 ? { x: CX[i], y: 258, k: 0.82, z: 2 } : { x: CX[i], y: 251, k: 0.86, z: 2 };
};
const vizinho = A.vizinho = (s, d) => { for (const F of [AT, SO, CH]) { const i = F.indexOf(s); if (i >= 0) return F[i + d] || ''; } return ''; };

if (!AR || !AR.kit) return; // sem o ateliê das cenas (robô no node) as regras funcionam e o desenho não existe
const AV = { get COR() { return B.av.COR; }, look: (p, o) => B.av.look(p, o), lum: c => B.av.lum(c), shade: (c, k) => B.av.shade(c, k) }; // js/avatar.js pode chegar depois
const { P, S, C, E, Q, G, T, gira, gente, n, mix, PELE, bant, balao, planta, caixa } = AR.kit, W = A.W = 360, H = A.H = 340, INK = '#2b2230', sh = AV.shade;
let UID = 0;

// ---------- uma pessoa ----------
const CALCA = ['#33405e', '#4a4038', '#5b6f80', '#2f3542', '#6b5a7a', '#7a6a4e'], LONGA = /^(soc|tri|alt|mol|jns|cou|blz)$/;
const corpo = q => {
  const p = q.P, a = p.age, bb = a < 3, kd = a < 12, L = lugar(q.s, a), hr = bb ? 27 : kd ? 25 : 23, cy = bb ? 50 : kd ? 47 : 45, bw = bb ? 30 : kd ? 34 : 40, nk = cy + hr, pl = PELE(p), cor = bb ? q.cor || AV.COR[q.k] : AV.COR[q.k] || AV.COR[6], som = sh(cor, AV.lum(cor) > 0.8 ? 0.88 : 0.82), lg = LONGA.test(q.r), cal = CALCA[hash(p.id + 'c') % 6], w = kd ? 11 : 13, y0 = nk + 25, xs = i => 50 + (i ? 1 : -1) * (bw - 7);
  const o = Object.assign({ m: q.m == null ? 72 : q.m, corta: L.z ? 130 : 150 }, bb ? { k: cor } : { r: q.r || 'tee', ck: q.k }, q.t ? { t: q.t, tk: q.tk } : {});
  let s = gente(p, 50, cy, 1, o), leg = '';
  const braco = (i, ex, ey, hx, hy) => S(`M${ex} ${ey}L${hx} ${hy}`, lg ? som : pl, w - 1) + S(`M${xs(i)} ${y0}L${ex} ${ey}`, som, w) + C(hx, hy, w * 0.48, pl);
  if (L.z === 1 && !bb) leg = S(`M37 126Q34 134 35 144V${kd ? 164 : 176}M63 126Q66 134 65 144V${kd ? 164 : 176}`, cal, 17) + S(kd ? 'M35 170h-4M65 170h4' : 'M35 183h-6M65 183h6', '#2b2535', 9);
  else if (L.z === 2 && q.s !== 'W') leg = bb ? S('M34 100Q26 112 40 112M66 100Q74 112 60 112', cal, 13) : S('M30 122Q14 136 46 137M70 122Q86 136 54 137', cal, 17) + S('M45 140h-9M56 140h9', '#2b2535', 8);
  else if (L.z === 1.5) leg = S('M36 100Q32 110 34 118M64 100Q68 110 66 118', cal, 13);
  const roda = q.s === 'W' ? { t: Q(16, 74, 68, 62, '#3a4152', 9), f: S('M37 126V166M63 126V166', cal, 17) + S('M36 173h-7M64 173h7', '#2b2535', 9) + S('M24 178h52', '#7d879b', 4) + `<ellipse cx="7" cy="140" rx="8" ry="37" fill="none" stroke="#22252f" stroke-width="5.500"/><ellipse cx="93" cy="140" rx="8" ry="37" fill="none" stroke="#22252f" stroke-width="5.500"/>` + S('M12 114h16M72 114h16', '#22252f', 6) } : null;
  let bl = '', br = ''; if (!bb && (L.z >= 1)) { bl = braco(0, 5, 114, L.z === 2 && !roda ? 30 : 36, 125); br = braco(1, 95, 114, L.z === 2 && !roda ? 70 : 64, 125); }
  return { q, p, a, bb, kd, L, hr, cy, bw, nk, pl, cor, som, w, y0, xs, braco, b: (roda ? roda.t : '') + s + leg + (roda ? roda.f : ''), l: bl, r: br, ey: cy + 1, my: cy + 13, tr: `translate(${n(L.x - 50 * L.k)} ${n(L.y - cy * L.k)}) scale(${L.k})` };
};
// a careta por cima da cara. { s desenho, nl nr esconde o braço, tr transforma a pessoa, tras desenho atrás da fila (em coordenadas da foto) }
const careta = (z, c) => {
  const { p, pl, ey, my, cy, hr, kd, bb, L, braco } = z, olhos = B.EYES[(p.av || {}).eye] || B.EYES[0], tapa = E(41, ey, 4.9, 5.3, pl) + E(59, ey, 4.9, 5.3, pl), fecha = tapa + S(`M37 ${ey}q4 3.200 8 0M55 ${ey}q4 3.200 8 0`, INK, 2), boca = E(50, my + 1, 7.4, 4.4, pl);
  const olha = (dx, dy) => E(41, ey, 3.8, 4.4, '#fff') + E(59, ey, 3.8, 4.4, '#fff') + C(41 + dx, ey + dy, 2.4, olhos) + C(59 + dx, ey + dy, 2.4, olhos), dir = f => (bb ? '' : braco(1, 97, 108, ...f)), aberta = (a, b) => boca + E(50, my + 1.6, a, b, '#7a2030');
  const baixo = tapa + S(`M37 ${ey + 1}h8M55 ${ey + 1}h8`, INK, 2) + S(`M38 ${ey + 3}h6M56 ${ey + 3}h6`, sh(pl, 0.8), 1);
  switch (c) {
    case 'p': return { s: fecha };
    case 'm': return { s: E(41, ey, 4.9, 5.3, pl) + S(`M37 ${ey + 1}q4 2 8 0`, INK, 2) + P(`M54 ${ey - 6}h10v6.500h-10z`, pl) + S(`M54.500 ${ey + 0.4}h9`, INK, 1.8) };
    case 'e': return { s: olha(-2.2, 0.4) }; case 'd': return { s: olha(2.2, 0.4) }; case 'c': return { s: olha(0, -2.6) + E(50, my + 1.4, 3, 2.6, '#7a2030') };
    case 'b': return { s: aberta(4.6, 4.2) + S(`M46.500 ${my - 0.6}h7`, '#fff', 1.4) };
    case 'j': return { s: fecha + aberta(5.6, 7) + dir([66, my + 10]), nr: 1 };
    case 's': return { s: tapa + S(`M37 ${ey - 3}l7 3l-7 3M63 ${ey - 3}l-7 3l7 3`, INK, 2.2) + aberta(4, 5) + S(`M42 ${my + 12}l-5 7M50 ${my + 13}v9M58 ${my + 12}l5 7M46 ${my + 16}h.01M55 ${my + 17}h.01`, '#cfeaf5', 2.6), tr: 'translate(0 5) rotate(7 50 90)' };
    case 'l': return { s: aberta(5.4, 4) + P(`M46.500 ${my + 2}h7v5.500q-3.500 4.500 -7 0z`, '#ef7f86') };
    case 'g': return { s: tapa + S(`M37 ${ey + 2}q4 -6 8 0M55 ${ey + 2}q4 -6 8 0`, INK, 2.3) + boca + P(`M41.500 ${my - 2}H58.500Q57.500 ${my + 9} 50 ${my + 9}Q42.500 ${my + 9} 41.500 ${my - 2}z`, '#7a2030') + Q(43.4, my - 2, 13.2, 3, '#fff', 1), tr: 'rotate(-5 50 90)' };
    case 'h': return { s: (bb ? '' : braco(1, 99, 100, 63, ey)) + P(`M54 ${ey - 9}q9 -5 17 1l1 10q-8 9 -17 4z`, pl) + S(`M56 ${ey - 5}l12 -1M55 ${ey - 1}l14 0M56 ${ey + 3}l12 1`, sh(pl, 0.8), 1), nr: 1 };
    case 't': return { s: baixo + (bb ? '' : braco(0, 6, 116, 40, 106) + braco(1, 94, 116, 60, 106)) + Q(41, 88, 18, 28, '#22252f', 3) + Q(43, 91, 14, 21, '#bfe3f7', 1) + S('M46 96h8M46 100h6', '#fff', 1.6) + C(40, 108, 5, pl) + C(60, 108, 5, pl), nl: 1, nr: 1 };
    case 'x': case 'X': { const d = c === 'x' ? 1 : -1, x = L.x + d * (L.z === 1 ? 74 : 72), v = z.v; const vx = v ? v.L.x : x, vy = v ? v.L.y - v.hr * v.L.k - (v.kd ? 7 : 9) : L.y - 30, w = 9 * L.k, sx = L.x + d * 30 * L.k, sy = L.y + 50 * L.k; return { s: olha(d * 2, 0.4), tras: S(`M${n(sx)} ${n(sy)}L${n((sx + vx) / 2 + d * 6)} ${n(vy + 26)}L${n(vx)} ${n(vy + 4)}`, z.som, w + 1) + S(`M${n((sx + vx) / 2 + d * 6)} ${n(vy + 26)}L${n(vx)} ${n(vy + 2)}`, pl, w) + S(`M${n(vx - 2)} ${n(vy)}l-5 -15M${n(vx + 2)} ${n(vy)}l5 -15`, sh(pl, 0.92), 5.4) }; }
    case 'v': { const K = AV.look(Object.assign({}, p, { rel: 'amigo' }), { plain: true }), cr = K.bald === 2 || K.corte === 'cr', f = cr ? sh(pl, 0.95) : K.cor; return { s: E(50, cy - 0.5, hr + 0.6, hr + 2.6, f) + (cr ? S(`M43 ${cy + 15}q7 3 14 0`, sh(pl, 0.8), 1.6) : S(`M38 ${cy - 10}q-2 14 2 26M50 ${cy - 14}v32M62 ${cy - 10}q2 14 -2 26`, sh(f, AV.lum(f) < 0.12 ? 1.9 : 0.8), 1.4, ' opacity=".55"')) }; }
    case 'w': return { s: '', treme: 1 };
    case 'o': return { s: E(39, my - 1, 5, 4.4, '#ff7b7b', ' opacity=".3"') + aberta(5, 3) + dir([57, my + 11]) + P(`M50 ${my - 3}q9 5 8 12q-1 6 -8 6t-8 -6q-1 -7 8 -12z`, '#d98a3a') + S(`M47 ${my + 5}h.01M53 ${my + 8}h.01M49 ${my + 11}h.01`, '#f0b468', 2), nr: 1 };
    case 'n': return { s: olha(-1.4, 1) + dir([57, cy + 13]) + S(`M56 ${cy + 11}L52 ${cy + 8}`, sh(pl, 0.9), 4), nr: 1 };
    case 'r': return { s: olha(0, 0.4) + P(`M35 ${ey - 5}h12v2.400h-12zM53 ${ey - 5}h12v2.400h-12z`, pl) + boca + E(50, my + 1, 4, 3, '#d8566f') + S(`M46.500 ${my + 1}h7`, '#a83350', 1.2) + (bb || kd ? '' : dir([80, cy + 24]) + S(`M80 ${cy + 20}l-5 -9M84 ${cy + 20}l4 -9`, pl, 4)), nr: bb || kd ? 0 : 1 };
    case 'z': return { s: fecha + aberta(2.6, 2.2) + T('z', 80, cy - 16, 13, '#6d7fa8') + T('z', 90, cy - 27, 17, '#6d7fa8'), tr: 'translate(3 4) rotate(9 50 90)' };
    case 'k': return { s: fecha + aberta(6.6, 6.4) + S(`M38 ${ey + 5}v10M62 ${ey + 5}v10`, '#8fd0ee', 3) };
    case 'q': return { s: P(`M35.500 ${ey - 6}h11v5h-11zM53.500 ${ey - 6}h11v5h-11z`, pl) + S(`M36 ${ey - 1}h10M54 ${ey - 1}h10`, INK, 1.6) + boca + S(`M44 ${my + 2.6}q6 -4.500 12 0`, '#7a2030', 2) };
    case 'f': return { s: olha(L.x < 180 ? 2 : -2, 0.4), fora: L.x < 180 ? -1 : 1 };
  }
  return { s: '' };
};
const monta = (z, c, id) => { // a pessoa parada numa careta
  const k = careta(z, c), m = z.b + (k.nl ? '' : z.l) + (k.nr ? '' : z.r) + k.s, g = k.tr ? `<g transform="${k.tr}">${m}</g>` : m, desl = k.fora ? `translate(${n(k.fora * (z.L.x < 180 ? z.L.x + 10 : 370 - z.L.x))} 0) ` : '';
  const um = `<g transform="${desl}${z.tr}">${g}</g>`; if (!k.treme) return um;
  return `<g id="${id}" opacity=".5">${um}</g><use href="#${id}" x="9" y="-3"/><use href="#${id}" x="-8" y="2"/><use href="#${id}" x="3" y="4"/>`;
};

// ---------- a sala ----------
const PAR = ['#e9d8b6', '#bcd5cf', '#dac8d8', '#ebccb1', '#cad6b2', '#bccbe0', '#efdea3', '#dcb4a4'], PISO = ['#b98a5a', '#a9774a', '#c79c6c', '#9c7450'];
const parede = d => {
  const c = PAR[d.pa % 8], e = sh(c, 0.945), t = Math.floor(d.pa / 8) % 4; let s = Q(0, 0, W, 266, c);
  if (t === 1) s += S(Array.from({ length: 9 }, (_, i) => `M${20 + i * 40} 0V262`).join(''), e, 15, ' stroke-linecap="butt"'); else if (t === 2) s += S(Array.from({ length: 40 }, (_, i) => `M${20 + (i % 10) * 36 + (Math.floor(i / 10) % 2) * 18} ${22 + Math.floor(i / 10) * 40}h.01`).join(''), e, 8); else if (t === 3) s += Q(0, 176, W, 90, e) + Q(0, 172, W, 5, sh(c, 1.08));
  if (d.oc === 'obr') s += P('M0 0H132Q120 40 138 78T126 150T140 262H0z', sh(PAR[(d.pa + 3) % 8], 1), ' opacity=".95"');
  return s + Q(0, 262, W, 78, PISO[d.pa % 4]) + S(`M0 282H${W}M0 306H${W}M60 264v18M212 264v18M128 283v22M300 283v22M36 307v33M236 307v33`, sh(PISO[d.pa % 4], 0.92), 1.4) + Q(0, 257, W, 7, sh(c, 1.12)) + E(180, 322, 172, 26, ['#c9665a', '#5d8a9c', '#d9b060', '#7c8f5e'][d.te % 4], ' opacity=".8"') + `<ellipse cx="180" cy="322" rx="158" ry="20" stroke="#fff3dc" stroke-width="2" opacity=".5" stroke-dasharray="7 6"/>`;
};
const janela = d => { const x = 276, y = 14, w = 58, h = 46, nt = d.no, m = '#fbf6ea'; return Q(x - 4, y - 4, w + 8, h + 8, m, 2) + Q(x, y, w, h, nt ? '#27325c' : d.oc === 'chu' ? '#a9bccb' : '#a5daf2') + (nt ? S('M288 24h.01M301 34h.01M322 22h.01', '#fff', 1.8) + P('M318 30a8 8 0 1 0 7 11a7 7 0 0 1 -7 -11z', '#fff3cf') : P(`M${x} ${y + h}v-12q16 -12 30 -3q14 -8 28 2v13z`, '#7fb98a') + (d.oc === 'chu' ? S('M284 20l-3 9M299 26l-3 9M315 19l-3 9M327 30l-3 9M291 40l-3 9', '#eef6fa', 1.6) : C(x + 45, y + 11, 6, '#ffe89a'))) + (d.de === 'jan' ? G(x + 19, y + 31, P('M-15 15Q-14 8 0 7Q14 8 15 15z', '#4a4560') + E(0, -2, 9.5, 11.5, nt ? '#b99a86' : '#dcb596') + P('M-10 -4Q-10 -16 0 -16Q10 -16 10 -4Q6 -11 0 -11Q-6 -11 -10 -4z', '#5b4636') + S('M-3.600 -2h.01M3.600 -2h.01', INK, 2.4) + S('M-2 4.400h4', '#8a4a44', 1.4)) : '') + S(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, m, 2.6); };
const relogio = d => { const h = d.hr % 12, m = (d.hr * 7) % 12 * 5, a = (v, r) => `${n(60 + Math.sin(v) * r)} ${n(38 - Math.cos(v) * r)}`, A1 = (h + m / 60) * Math.PI / 6, A2 = m * Math.PI / 30; return C(60, 38, 18, '#7a5136') + C(60, 38, 14.6, '#fffaf0') + S('M60 26v2M60 48v2M48 38h2M70 38h2', '#8a7a6a', 1.6) + S(`M60 38L${a(A1, 7)}`, INK, 2.8) + S(`M60 38L${a(A2, 11)}`, INK, 1.8); };
// a foto de antes, pendurada: só manchas de cor nos lugares certos
const miudo = f => { let s = Q(0, 0, W, 262, PAR[f.pa % 8]) + Q(0, 262, W, 78, '#a9774a') + Q(14, 176, 332, 116, TEC[f.te % 6][0], 22); const O = f.g.slice().sort((a, b) => lugar(a.s, a.P.age).z - lugar(b.s, b.P.age).z); for (const q of O) { const L = lugar(q.s, q.P.age), r = 25 * L.k; s += E(L.x, L.y + 66 * L.k, 36 * L.k, 44 * L.k, AV.COR[q.k] || '#888') + C(L.x, L.y - 6, r + 4, AV.look(q.P, { plain: true }).cor) + C(L.x, L.y, r, PELE(q.P)); } return s; };
const quadro = d => {
  if (d.oc === 'mud') return Q(146, 12, 68, 60, '#ffffff', 1, ' opacity=".28"') + S('M180 10h.01', '#6d5a48', 4);
  if (d.de === 'esp') return C(180, 42, 29, '#c9a45a') + C(180, 42, 24.5, '#dcebf0') + `<clipPath id="oh${++UID}c"><circle cx="180" cy="42" r="24.500"/></clipPath><g clip-path="url(#oh${UID}c)">` + Q(150, 12, 60, 60, sh(PAR[d.pa % 8], 0.9)) + (d.ft ? G(180, 44, E(0, 24, 20, 20, AV.COR[d.ft.k] || '#5a6a8a') + C(0, -3, 12.5, AV.look(d.ft.P, { plain: true }).cor) + C(0, 0, 11, PELE(d.ft.P)) + Q(-9, -4, 18, 12, '#2b2b35', 2) + C(0, 2, 4, '#7a8aa0')) : '') + P('M193 26l2.500 7l7 2.500l-7 2.500l-2.500 7l-2.500 -7l-7 -2.500l7 -2.500z', '#fff') + '</g>';
  const f = d.ant, s = Q(144, 12, 72, 62, '#7a5136', 2) + Q(148, 16, 64, 54, '#fbf6ea') + (f ? G(151, 18.5, miudo(f), 0.161) : S('M160 58l12 -16l9 10l8 -8l12 14z', '#9ab89a', 2) + C(196, 28, 4, '#f3c66b')); return d.qd ? gira(s, d.qd, 148, 14) : s;
};
// o sofá: um só, a vida inteira. te = pano, us = estrago (0 a 7)
const TEC = [['#d8b98d', 'f'], ['#7f9471', 'x'], ['#7d95b3', 'l'], ['#a8535c', 'b'], ['#d2a045', 'c'], ['#5f9486', 'o']];
const pano = (d, c, id) => { const t = TEC[d.te % 6][1], e = sh(c, 0.86), l = sh(c, 1.14); return `<pattern id="${id}" width="${t === 'f' || t === 'o' ? 30 : t === 'b' ? 34 : t === 'c' ? 8 : 22}" height="${t === 'f' || t === 'o' ? 30 : 22}" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${c}"/>` + (t === 'f' ? S('M8 4v8M4 8h8M23 19v8M19 23h8', '#c9574f', 4.6) + S('M8 8h.01M23 23h.01', '#ffe29a', 3.4) + S('M12 13l3 3M27 28l3 2M15 3l3 -2', '#6f9464', 2) : t === 'x' ? Q(0, 0, 11, 22, e, 0, ' opacity=".6"') + Q(0, 0, 22, 11, e, 0, ' opacity=".6"') + S('M16.500 0v22M0 16.500h22', '#f2e6c4', 1, ' opacity=".7"') : t === 'l' ? Q(0, 0, 11, 40, l, 0) + S('M16 0v40', '#fff6e2', 1.4) : t === 'b' ? S('M17 11h.01', e, 4) : t === 'c' ? S('M4 0V22', e, 2.4) : P('M7 16Q0 9 7 1Q14 9 7 16zM22 30Q15 23 22 15Q29 23 22 30z', l) + S('M7 15V4M22 29V18', e, 1)) + '</pattern>'; };
const sofa = d => {
  const u = d.us, c = mix(TEC[d.te % 6][0], '#b9a78c', Math.min(0.5, u * 0.065)), id = 'oh' + (++UID) + 's', f = `url(#${id})`, e = sh(c, 0.7), so = (x, y, w, h, r, o) => Q(x, y, w, h, '#23122e', r, ` opacity="${o}"`);
  let s = pano(d, c, id) + E(180, 300, 178, 9, '#23122e', ' opacity=".2"') + Q(22, 288, 13, 13, '#5b3b22', 2) + (u < 5 ? Q(325, 288, 13, 13, '#5b3b22', 2) : Q(316, 294, 30, 7, '#b5484a', 1) + Q(318, 288, 27, 6, '#3f6f8a', 1) + S('M320 297.500h22', '#fff3d6', 1.4));
  s += Q(20, 170, 320, 84, f, 18) + so(20, 170, 320, 84, 18, 0.05) + Q(26, 172, 308, 10, '#fff', 6, ' opacity=".16"') + S('M106 180v54M180 180v54M254 180v54', e, 2.2, ' opacity=".55"');
  if (u >= 3) s += P('M108 168h92v44q-7.600 9 -15.300 0q-7.600 9 -15.300 0q-7.700 9 -15.400 0q-7.700 9 -15.300 0q-7.700 9 -15.400 0q-7.600 9 -15.300 0z', '#f4ead2') + S('M110 178h88M110 190h88M110 202h88M120 169v44M136 169v44M152 169v44M168 169v44M184 169v44', '#d77c74', 1.5, ' stroke-dasharray="3 3"');
  s += so(28, 226, 304, 10, 4, 0.25) + Q(28, 232, 304, 32, f, 8) + Q(32, 233, 296, 7, '#fff', 4, ' opacity=".18"') + S('M180 234v28', e, 2.2, ' opacity=".55"') + Q(24, 260, 312, 31, f, 5) + so(24, 260, 312, 31, 5, 0.16);
  s += [4, 320].map((x, i) => Q(x, 204, 36, 89, f, 13) + so(x, 204, 36, 89, 13, i ? 0.1 : 0.04) + E(x + 18, 212, 13, 6, '#fff', ' opacity=".2"')).join('');
  if (u >= 1) s += P('M238 240q10 -6 20 0q9 3 3 11q-6 8 -18 5q-13 -5 -5 -16z', '#8a3f52', ' opacity=".42"');
  if (u >= 2) s += d.ga ? S('M10 222l5 26M17 220l5 30M24 222l5 27', '#f1e6d2', 1.8) + S('M13 250l-2 7M22 252l1 8', '#f1e6d2', 1.2) : S('M12 232q4 -10 9 0t9 0M13 244h14M20 238v14M12 262q6 -8 14 0', '#3b56a8', 1.7);
  if (u >= 4) s += gira(Q(60, 262, 30, 22, '#5d7fa8', 2) + S('M61.500 263.500h27v19h-27z', '#fff3dc', 1.3, ' stroke-dasharray="3 2.500"'), -7, 75, 273);
  if (u >= 6) s += gira(Q(318, 236, 40, 11, '#b7bcc4', 1) + Q(318, 246, 40, 9, '#a6acb6', 1), 8, 338, 245) + S('M200 264q5 3 0 6t0 6t0 6', '#8a8f99', 2);
  if (u >= 7) s += P('M206 230h48v24h-48z', '#e8dfca') + S('M208 238h44M208 246h44', '#c9574f', 1.6);
  return s;
};
// o lugar de quem morreu: a marca no estofado e uma coisa que ficou
const FICOU = {
  casaco: G0 => S('M-18 -46Q0 -56 18 -46L22 -14L10 -10L8 -32V6H-8V-32L-10 -10L-22 -14z', G0, 2) + P('M-18 -46Q0 -56 18 -46L22 -14L10 -10L8 -32V4H-8V-32L-10 -10L-22 -14z', G0) + S('M0 -48V4', sh(G0, 0.7), 1.6) + S('M3 -30h.01M3 -18h.01M3 -6h.01', '#fff3dc', 2.6),
  oculos: () => gira(Q(-15, -12, 30, 20, '#c9574f', 1) + Q(-13, -12, 26, 17, '#fffaf0', 1) + S('M0 -12v17M-10 -7h7M-10 -3h6M3 -7h7M3 -3h5', '#b8ab98', 1.2), -6) + S('M-9 -8a5 5 0 1 0 .01 0M7 -8a5 5 0 1 0 .01 0M-4 -5h6', INK, 1.8),
  chapeu: () => E(0, 0, 23, 7, '#c79a55') + P('M-13 -1Q-13 -18 0 -17Q13 -18 13 -1z', '#d9ae69') + S('M-13 -4q13 5 26 0', '#7a4a2a', 3.4),
  almofada: () => P('M-19 6Q-15 -10 -18 -26Q0 -22 18 -26Q15 -10 19 6Q0 2 -19 6z', '#e9b7bd') + S('M-10 -17l20 14M10 -17l-20 14', '#fff3dc', 2) + C(0, -10, 3, '#fff3dc'),
  urso: () => C(-8, -31, 4.4, '#a8744a') + C(8, -31, 4.4, '#a8744a') + E(0, -6, 12, 12, '#b98255') + C(0, -23, 10, '#b98255') + E(0, -20, 4.6, 3.4, '#ecd0a8') + S('M-4 -25h.01M4 -25h.01M0 -21h.01', INK, 2.4) + S('M-10 -8l-6 5M10 -8l6 5M-6 5h-4M6 5h4', '#a8744a', 6),
  pote: q => P('M-16 -8h32l4 10h-40z', '#4d7cfe') + E(0, -8, 16, 4, '#2f56b8') + T(String(q || '').slice(0, 8), 0, 0, 6.4, '#fff')
};
const vaga = (v, d) => { const L = lugar(v.s, 40), i = SO.indexOf(v.s); if (i >= 0) return E(SX[i], 243, 27, 6, '#23122e', ' opacity=".26"') + E(SX[i], 205, 24, 17, '#23122e', ' opacity=".1"') + G(SX[i], v.o === 'casaco' ? 216 : 240, FICOU[v.o] ? FICOU[v.o](AV.COR[v.k] || '#8a6fa8') : ''); if (AT.includes(v.s)) return ''; return G(L.x, 318, (FICOU[v.o] || FICOU.urso)(v.n)); };
const ENF = { // o que a ocasião põe na sala: [atrás de todo mundo, na frente do sofá]
  nat: () => [G(18, 250, P('M0 -150L-34 -86H-18L-44 -40H-26L-50 0H50L26 -40H44L18 -86H34z', '#3f8f5c') + S('M-22 -88q22 12 42 0M-32 -42q32 16 62 0M-42 -6q42 14 82 0', '#ffd23f', 2) + ['#e8443a', '#ffd23f', '#5bc0eb', '#e8443a', '#f4f1ea', '#5bc0eb'].map((c, i) => C([-8, 12, -20, 4, 24, -26][i], [-104, -78, -54, -36, -22, -18][i], 4.4, c)).join('') + P('M0 -164l4 9l10 1l-7.500 6l2.500 10l-9 -5.500l-9 5.500l2.500 -10l-7.500 -6l10 -1z', '#ffd23f'), 0.94), ''],
  ani: () => [bant(0, 6, 360, 6, 40) + G(108, 66, balao(0, 0, '#ff5a4e', 0.9)) + G(248, 60, balao(0, 0, '#4d7cfe', 0.9)) + G(14, 74, balao(0, 0, '#ffb627', 0.9)), ''],
  mud: () => [caixa(2, 178, 50, 78, 'LOUÇA') + caixa(312, 120, 46, 60, 'DIVERSOS') + caixa(306, 180, 54, 78, 'NÃO SEI'), ''],
  jog: d => [bant(0, 8, 360, 8, 44, d.br ? ['#2f9e54', '#ffd23f', '#2f6fd6'] : ['#e8443a', '#fff6e2', '#2f6fd6']), ''],
  chu: () => ['', G(342, 318, P('M-13 -20h26l-4 20h-18z', '#5bc0eb') + E(0, -20, 13, 4, '#dff4fb') + S('M0 -46v7M0 -34v6', '#9fd6ee', 3))],
  jun: () => [bant(0, 10, 360, 4, 46) + bant(0, 40, 360, 34, 70), ''],
  cas: () => [['#ffffff', '#f7b5c4'].map((c, j) => S(Array.from({ length: 13 }, (_, i) => `M${6 + i * 29 + j * 13} ${n(6 + Math.abs(i - 6) * 1.6 + j * 7)}h.01`).join(''), c, 15)).join('') + S('M20 14l5 8M88 6l5 9M150 4l4 9M214 6l5 8M282 8l5 9M338 14l3 9', '#6fa06c', 4), ''],
  obr: () => [G(338, 258, S('M-14 0L-4 -170M20 0L8 -170M-12 -30h30M-10 -62h26M-8 -94h22M-6 -126h18', '#c9a26a', 6)), G(28, 326, P('M-14 -22h28l-3 22h-22z', '#d6dae0') + E(0, -22, 14, 4, PAR[4]))],
  cal: () => ['', G(26, 322, S('M0 0V-58', '#8a93a3', 5) + E(0, 1, 16, 5, '#6d7586') + C(0, -66, 23, '#dfe6ee') + S('M0 -66q-14 -12 -4 -19M0 -66q17 -6 19 6M0 -66q-2 18 -15 13', '#5bc0eb', 8) + C(0, -66, 4, '#6d7586'))]
};
const MAO = (x, y, pl) => S(`M${x - 7} ${y}l-1 9M${x - 2} ${y}v12M${x + 3} ${y}v12M${x + 8} ${y}l1 9`, sh(pl, 0.9), 5.4) + E(x, y - 2, 10.5, 6.5, pl) + S(`M${x + 4} ${y + 7}h.01`, '#e2b64a', 4);
const DET = d => ({ // detalhes que ficam no chão ou nos móveis
  mal: G(352, 316, Q(-34, -38, 34, 38, '#8a5a34', 4) + S('M-23 -38v-7h12v7', '#5a3a22', 3) + S('M-28 -38V0M-6 -38V0', '#5a3a22', 2) + Q(-26, -26, 14, 8, '#fff3d6', 1)),
  sap: G(150, 303, P('M-22 0q-3 -8 4 -8q8 0 14 5l0 3zM2 0q-3 -8 4 -8q8 0 14 5l0 3z', '#3a2b2b') + S('M-18 -5q4 -1 8 1M6 -5q4 -1 8 1', '#fff', 1.2, ' opacity=".5"')),
  car: gira(Q(167, 240, 26, 19, '#fffaf0', 1) + S('M168 241l12 9l12 -9', '#c9b79a', 1.4) + C(180, 250, 2.8, '#c9574f'), -9, 180, 250) + Q(164, 252, 32, 9, '#23122e', 3, ' opacity=".16"')
})[d.de] || '';

// ---------- bicho ----------
const PELO = [['#c98a4b', '#a56c34', '#efd0a0'], ['#8a5a34', '#6a4224', '#d9b48a'], ['#4a3f42', '#322a2e', '#b9a9a0'], ['#ecdcc0', '#cbb692', '#fffaf0'], ['#dc9d50', '#b97a34', '#f6d7a6'], ['#9b9287', '#7a7268', '#e6e0d6']], PG = ['raj', 'lar', 'pre', 'fra', 'bra', 'tri'];
const bicho = A.bicho = (b, o = {}) => { // pés em 0,0; altura perto de 78
  const h = hash(b.id), GA = B.sys.gato && B.sys.gato.A, VB = B.sys.caramelo;
  if (b.e === 'Gato' && GA && GA.gato) return G(0, 0, GA.gato(o.v ? 'costas' : b.a > 12 ? 'pao' : 'sent', PG[h % 6], { o: o.v ? 'm' : 'a' }), b.a < 1 ? 0.62 : 0.86);
  if (b.e === 'Cachorro' && VB && VB.dogG) { const c = PELO[h % 6]; let s = VB.dogG({ lk: { t: 1, e: (h >>> 4) % 4, m: (h >>> 6) % 4, col: (h >>> 8) % 5 }, v: b.a > 9 ? 0.7 : 0, f: b.a < 1 ? 0.8 : 0, g: ((h >>> 3) % 3 - 1) * 0.6, lingua: !o.v }); s = s.replace(/#cf873a/g, c[0]).replace(/#a96a28/g, c[1]).replace(/#efc48a/g, c[2]); return G(-60 * 0.76, -111 * 0.76, s, 0.76); }
  return AR.kit.bicho({ id: b.id, first: b.n, species: b.e, icon: b.i }, 0, 0, 3.4);
};
const corB = b => { const h = hash(b.id), GA = B.sys.gato && B.sys.gato.A; return b.e === 'Gato' && GA ? [GA.PEL[PG[h % 6]].b, GA.PEL[PG[h % 6]].d] : [PELO[h % 6][0], PELO[h % 6][1]]; };

// ---------- o que passa na frente da câmera. v = [nome, onde (0 a 35)] ----------
const FRENTE = {
  rb: (v, d) => { const [c, e] = corB(d.b), x = n(388 - v * 12.4); return S(`M${x + 40} 352Q${x + 6} 300 ${x + 4} 250T${x - 10} 158Q${x - 18} 122 ${x + 14} 112`, c, 40) + S(`M${x + 10} 304h.01M${x + 4} 262h.01M${x} 216h.01M${x - 9} 170h.01`, e, 26, ' opacity=".5"'); },
  fo: (v, d) => { const c = corB(d.b), y = n(350 - Math.sin(v / 35 * Math.PI) * 116); return G(196, y, E(0, 60, 128, 100, c[0]) + P('M-112 6Q-150 60 -118 110L-86 40zM112 6Q150 60 118 110L86 40z', c[1]) + E(0, 40, 74, 50, sh(c[0], 1.16)) + E(0, 14, 34, 23, '#2b2024') + E(-9, 6, 10, 5, '#fff', ' opacity=".4"') + S('M0 38v14', '#2b2024', 5) + S('M-62 -14h.01M62 -14h.01', '#2b2024', 15) + S('M-59 -17h.01M65 -17h.01', '#fff', 5)); },
  de: (v, d) => { const pl = d.ft ? PELE(d.ft.P) : '#d9a27c', x = v % 2 ? 18 : 342; return gira(E(x, 4, 70, 92, pl) + E(x, 34, 60, 62, sh(pl, 0.93), ' opacity=".6"') + P(`M${x - 22} 84Q${x} 104 ${x + 22} 84L${x + 18} 58Q${x} 48 ${x - 18} 58z`, sh(pl, 1.12)), v % 2 ? -24 : 24, x, 4); },
  bo: v => { const t = v / 35, x = n(-20 + t * 400), y = n(210 - Math.sin(t * Math.PI) * 130); return G(x, y, C(0, 0, 25, '#fffaf0') + P('M0 -10l9.500 7l-3.600 11h-11.800l-3.600 -11z', INK) + S('M0 -10V-24M9.500 -3l13 -5M6 8l9 12M-6 8l-9 12M-9.500 -3l-13 -5', INK, 2.4)) + S(`M${x - 34} ${y - 8}h-20M${x - 36} ${y + 6}h-28`, '#fffaf0', 3, ' opacity=".7"'); },
  lu: (v, d) => Q(0, 0, W, H, '#0f1026', 0, ' opacity=".8"') + d.g.map(q => { const L = lugar(q.s, q.P.age), y = L.y + L.k; return 'pzgsjk'.includes(q.c) ? '' : S(`M${n(L.x - 9 * L.k)} ${n(y)}h.01M${n(L.x + 9 * L.k)} ${n(y)}h.01`, '#fff', 7.4 * L.k) + S(`M${n(L.x - 8.4 * L.k)} ${n(y)}h.01M${n(L.x + 9.6 * L.k)} ${n(y)}h.01`, INK, 3.6 * L.k); }).join(''),
  to: () => ''
};
A.FRENTE = FRENTE;

// ---------- a foto ----------
const ordem = g => g.map((q, i) => [q, i]).sort((a, b) => { const x = lugar(a[0].s, a[0].P.age), y = lugar(b[0].s, b[0].P.age); return x.z - y.z || (x.z === 1.5 ? 0 : Math.abs(y.x - 180) - Math.abs(x.x - 180)); });
const camadas = (d, faz) => { // faz(z, i) devolve [atrás da fila, a pessoa]
  const Z = d.g.map(corpo), em = {}; Z.forEach(z => { em[z.q.s] = z; }); const L = { 0: ['', ''], 1: ['', ''], 1.5: ['', ''], 2: ['', ''] };
  for (const [q, i] of ordem(d.g)) { const z = Z[i]; z.v = q.c === 'X' || (d.usa && d.usa[i] && d.usa[i].includes('X')) ? em[vizinho(q.s, -1)] : em[vizinho(q.s, 1)]; const r = faz(z, i), l = L[z.L.z]; l[0] += r[0]; l[1] += r[1]; }
  const en = (ENF[d.oc] || (() => ['', '']))(d), pb = d.b && !(d.fr && (d.fr[0] === 'rb' || d.fr[0] === 'fo')) ? `<g class="oh-bi">${G(d.b.x, d.b.y, bicho(d.b, { v: d.b.c === 'v' }))}</g>` : d.b && d.usa ? `<g class="oh-bi">${G(d.b.x, d.b.y, bicho(d.b))}</g>` : '';
  const vz = (d.v || []).map(v => vaga(v, d)), maoS = d.de === 'mao' && em[d.dm] ? MAO(em[d.dm].L.x + 25, em[d.dm].L.y + 38, '#c99a7c') : '';
  return parede(d) + janela(d) + relogio(d) + `<g class="oh-qd">${quadro(d)}</g>` + en[0] + L[0][0] + L[0][1] + sofa(d) + (d.v || []).map((v, i) => (SO.includes(v.s) ? vz[i] : '')).join('') + (d.de === 'car' ? DET(d) : '') + L[1][0] + L[1][1] + maoS + L[1.5][1] + (d.de !== 'car' ? DET(d) : '') + en[1] + (d.v || []).map((v, i) => (SO.includes(v.s) ? '' : vz[i])).join('') + L[2][0] + (d.b && d.b.y < 300 ? pb + L[2][1] : L[2][1] + pb);
};
const moldura = (s, o) => `<svg class="${o.cls || 'oh-s'}" viewBox="${o.vb || `0 0 ${W} ${H}`}" role="img" aria-label="${B.esc(o.alt || 'A foto da família')}" fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const luzDe = d => (d.no ? Q(0, 0, W, H, '#ff9d3c', 0, ' opacity=".07"') : '') + (d.vl ? Q(0, 0, W, H, '#c98a2f', 0, ` opacity="${n(Math.min(0.2, d.vl / 300))}"`) : '');
A.miolo = d => {
  const u = 'oh' + (++UID), s = camadas(d, (z, i) => { const k = careta(z, z.q.c); return [k.tras || '', monta(z, z.q.c, u + 'p' + i)]; }), f = d.fr && FRENTE[d.fr[0]] ? FRENTE[d.fr[0]](d.fr[1], d) : '';
  const m = s + luzDe(d) + f; return d.fr && d.fr[0] === 'to' ? `<rect width="${W}" height="${H}" fill="#3a3040"/><g transform="rotate(${d.fr[1] % 2 ? -8 : 8} 180 170) scale(1.04) translate(-7 -6)">${m}</g>` : m;
};
A.cena = (d, o = {}) => moldura(A.miolo(d), Object.assign({ alt: d.alt }, o));
A.viva = (d, o = {}) => { // cada pessoa leva as caretas do roteiro, escondidas; foto.js troca por data-i e data-c
  const s = camadas(d, (z, i) => {
    const U = [...new Set(d.usa[i])].filter(c => c !== '.'); let tras = '', f = ''; const T0 = {};
    for (const c of U) { const k = careta(z, c); T0[c] = k; if (k.tras) tras += `<g data-t="${i}" data-c="${c}" display="none">${k.tras}</g>`; if (k.s) f += `<g data-o="${c}" display="none">${k.s}</g>`; }
    A.TR[i] = { T: T0, tr: z.tr, L: z.L };
    return [tras, `<g data-i="${i}"><g class="oh-r"><g class="oh-m" transform="${z.tr}"><g class="oh-g">${z.b}<g data-b="l">${z.l}</g><g data-b="r">${z.r}</g>${f}</g></g></g></g>`];
  });
  return moldura(s + luzDe(d) + '<g class="oh-fr"></g>', Object.assign({ cls: 'oh-s oh-v', alt: d.alt }, o));
};
A.TR = [];
A.quadroVazio = (d, o) => moldura(Q(0, 0, W, H, '#d9cdb8') + Q(10, 10, 340, 320, '#efe6d4') + S('M180 134v44M158 156h44', '#c9bba2', 0) + G(180, 168, S('M-30 -14h14l6 -10h20l6 10h14v36h-60z', '#b5a58a', 4) + S('M0 -4a10 10 0 1 0 .01 0', '#b5a58a', 4) + S('M-44 34L44 -36', '#b5a58a', 5)) + S('M14 14l26 26M346 14l-26 26M14 326l26 -26M346 326l-26 -26', '#d5c8b0', 2), Object.assign({ alt: 'Moldura vazia' }, o));
})();
