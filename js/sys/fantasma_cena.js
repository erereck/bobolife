/* BoboLife — Depois do fim (gh_): os desenhos, na tela de 360x300 de comodo_cena.js. Não guarda estado.
   CARREGAR DEPOIS de filme_cena.js, comodo_cena.js e fantasma_txt.js, ANTES de fantasma.js. */
'use strict';
(function () {
const B = window.B, GH = B && B.sys && B.sys.fantasma, AT = B && B.sys && B.sys.filme && B.sys.filme.arte, D = B && B.sys && B.sys.comodoDes;
if (!GH || !AT || !AT.ator || !D || !D.cena) return;
const A = GH.arte = {};
const { R, E, P, L, T, G, gr, ob, mix, ator, bicho, ceu, arvore, predios } = AT, C = AT.C.C, n1 = v => Math.round(v * 10) / 10;
const LG = '#ffe9a8', S = (x, y, a, b) => E(x, y, a, b, '#1a1420', ' opacity=".22"');
const tinge = (s, c, k) => String(s || '').replace(/(url\(|href=")?#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (m, u) => (u ? m : mix(m, c, k)));
const an = (nome, s, seg, ex = '') => `<g class="gh-a" style="animation-name:${nome};animation-duration:${seg}s;${ex}">${s}</g>`;

// onde fica cada coisa: eu, lugar (sentado), luz da cozinha, prego da chave, vaso, mesa, relógio, janela, saída, cadeira do velório
const LAY = {
  sala: { eu: [70, 150], lugar: [216, 170], luz: [23, 68, 37, 137], prego: [66, 124], vaso: [334, 236], mesa: [196, 243], rel: [40, 44, 11], jan: [266, 50, 60, 98], sai: [300, 214], cad: [36, 270] },
  salao: { eu: [58, 156], lugar: [226, 178], luz: null, prego: [28, 96], vaso: [334, 236], mesa: [200, 250], rel: [122, 64, 11], jan: [276, 40, 60, 150], sai: [300, 220], cad: [40, 272] },
  quiti: { eu: [100, 156], lugar: [216, 172], luz: [34, 96, 82, 108], prego: [124, 132], vaso: [326, 238], mesa: [194, 240], rel: [72, 62, 11], jan: [260, 58, 56, 92], sai: [296, 214], cad: [36, 270] },
  asilo: { eu: [92, 154], lugar: [270, 172], luz: null, prego: [184, 120], vaso: [326, 240], mesa: [198, 176], rel: [48, 66, 11], jan: [258, 56, 60, 96], sai: [300, 214], cad: [40, 272] },
  praca: { eu: [86, 158], lugar: [222, 178], luz: null, prego: [0, 0], vaso: [318, 250], mesa: [286, 210], rel: null, jan: [60, 40, 240, 120], sai: [312, 238], cad: [40, 272] }
};
const lay = A.lay = V => LAY[V.onde] || LAY.sala;

// ==== O LUGAR
const praca = V => {
  const r = D.rng(V.sd || 7), noite = V.hr === 2, cv = V.hr === 3, cw = noite ? 'noite' : cv ? 'chuva' : V.hr === 1 ? 'ouro' : 'manha', gr1 = noite ? '#2c4a44' : cv ? '#5b7a5c' : '#8fb65a', gr2 = noite ? '#24403c' : cv ? '#4d6b50' : '#7ea54e';
  let s = G(ceu(cw, r), 'translate(0 -30) scale(1.125)') + G(predios(r, 190, noite ? '#1c2548' : cv ? '#4c586a' : '#c9a98a', noite ? '#ffd98a' : '', 96), 'translate(0 -14) scale(1.125)');
  s += R(0, 186, 360, 114, gr1) + P('M0 224 Q180 196 360 224 V276 Q180 244 0 276Z', noite ? '#4a4a5c' : cv ? '#8b8a86' : '#dccaa4') + P('M0 270 Q180 238 360 270 V300 H0Z', gr2);
  s += arvore(34, 206, 1.12, noite ? '#2d5a4a' : cv ? '#477a52' : '#4c9a56') + arvore(338, 200, 0.94, noite ? '#28523f' : '#5aa05a');
  s += R(127, 84, 5, 130, '#2e3440') + L('M129 86 q2 -12 20 -10', '#2e3440', 4) + E(150, 77, 10, 4.4, V.luz || noite ? '#fff0b0' : '#cfd5dc') + (V.luz || noite ? P('M140 80 H160 L196 226 H104Z', LG, ' opacity=".2"') : '');
  s += S(214, 232, 66, 7) + R(156, 206, 7, 28, '#3a3f4c') + R(266, 206, 7, 28, '#3a3f4c') + [168, 180, 192].map(y => R(150, y, 128, 8, '#a8683a', 3)).join('') + R(146, 204, 136, 9, '#bd7a46', 3);
  if (V.placa) s += R(204, 181, 22, 9, '#e3b53a', 1) + L('M208 184h14M208 187h10', '#7a5a1a', 1);
  if (V.carro) s += S(310, 244, 34, 4) + R(282, 204, 54, 30, '#c8563c', 4) + R(278, 200, 62, 6, '#fbf7ee', 2) + C(292, 238, 6.5, '#2e3440') + C(326, 238, 6.5, '#2e3440') + L('M282 160 V200 M336 160 V200', '#8a6a4c', 3) + P('M272 162 L309 142 L346 162Z', '#f2c23a') + T('CAFÉ', 309, 224, 13, { c: '#fbf7ee', b: 800 });
  if (cv) s += `<path d="${AT.FX.chuva(r)}" stroke="#cfe0ee" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`;
  return `<svg viewBox="0 0 360 300" aria-hidden="true" focusable="false">${s}</svg>`;
};
A.base = V => {
  if (V.onde === 'praca') return { svg: praca(V), hits: [] };
  const c = D.cena(V.d); return { svg: c.svg.replace(/^<svg /, '<svg focusable="false" '), hits: c.hits || [] };
};

// ==== A PORTA DE IR EMBORA
const A_SAI = {
  corredor: () => gr('#fff4d0', '#f0c98a', '', -28, -140, 56, 140) + [[0, 1], [7, 0.8], [14, 0.6]].map(([d, o]) => L(`M${-28 + d} 0 V${-140 + d * 2.4} H${28 - d} V0`, '#c98f52', 2, ` opacity="${o}"`)).join('') + R(-9, -78, 18, 66, '#fffdf0') + R(-26, -96, 6, 9, '#a9743c') + R(20, -96, 6, 9, '#a9743c'),
  quarto: () => gr('#ffedc4', '#f6cf96', '', -28, -140, 56, 140) + R(-24, -44, 40, 20, '#fbf7ee', 4) + R(-24, -34, 48, 24, '#8fb0e0', 4) + C(12, -78, 17, '#fffbe4', ' opacity=".8"') + P('M4 -70 L8 -86 H18 L22 -70Z', '#f2b04a') + R(12, -70, 2, 20, '#6b4a2c'),
  porta: () => gr('#f6a860', '#ffe9b4', '', -28, -140, 56, 140) + C(8, -74, 13, '#fff6d0') + P('M-28 -46 Q0 -60 28 -44 V0 H-28Z', '#9cbf62') + P('M-6 0 Q2 -30 -2 -50 H4 Q16 -26 18 0Z', '#e8d3a4')
};
A.saida = (k, ab) => {
  if (k === 'onibus') return S(0, 4, 52, 7) + R(-46, -158, 92, 158, '#2f6fb0', 9) + R(-46, -34, 92, 12, '#f2c23a') + R(-38, -152, 76, 19, '#14121c', 4) + T('AQUI', 0, -137, 15, { c: '#ffc24a', f: 'mono', b: 700 }) + R(-30, -126, 60, 124, '#14121c', 3) + (ab ? gr('#fff0c4', '#f3c37e', '', -27, -123, 54, 118) + R(-27, -14, 54, 9, '#5a5f70') + R(-14, -62, 22, 40, '#8a4a5a', 5) + R(10, -100, 3, 86, '#d9dee6') + R(-33, -126, 8, 124, '#9fc4dc', 2) + R(25, -126, 8, 124, '#9fc4dc', 2) + P('M-27 0 H27 L52 42 H-56Z', '#fff0b0', ' opacity=".4"') : R(-27, -123, 26, 118, '#9fc4dc') + R(1, -123, 26, 118, '#9fc4dc')) + C(-38, -12, 5, '#fff6cc') + C(38, -12, 5, '#fff6cc');
  const m = '#7a5238', f = '#5a3a28'; return R(-35, -147, 70, 147, f, 2) + (ab ? (A_SAI[k] || A_SAI.porta)() + P('M-28 -140 L-52 -151 V13 L-28 0Z', m) + P('M-31 -128 L-47 -135 V-76 L-31 -73Z M-31 -62 L-47 -64 V-2 L-31 -9Z', f, ' opacity=".55"') + C(-47, -66, 2.4, '#f2c23a') + P('M-28 0 H28 L64 46 H-74Z', '#fff0b0', ' opacity=".42"') : R(-28, -140, 56, 140, m) + R(-19, -128, 38, 50, f, 2, ' opacity=".5"') + R(-19, -66, 38, 52, f, 2, ' opacity=".5"') + C(20, -68, 2.6, '#f2c23a') + R(-28, -3, 56, 4, '#fff6cc') + P('M-28 1 H28 L46 22 H-46Z', '#fff0b0', ' opacity=".4"'));
};

// ==== O QUE FICOU DAS OUTRAS VISITAS
const xic = (x, y, k = 1, cor = '#fbf7ee') => G(S(0, 1, 9, 2.6) + P('M-6 -9 H6 Q6 0 0 0 Q-6 0 -6 -9Z', cor) + L('M6 -7 q6 0 1 5', cor, 1.8) + E(0, -9, 6, 1.7, '#5a3420'), `translate(${x} ${y}) scale(${k})`);
const vapor = (x, y) => an('ghVapor', L(`M${x - 3} ${y} q-4 -7 0 -13 t0 -12 M${x + 4} ${y} q-4 -7 0 -13 t0 -12`, '#ffffff', 2, ' opacity=".7"'), 2.6, 'animation-iteration-count:infinite');
const ctrl = (x, y, rot = 0) => G(R(-11, -4, 22, 8, '#26222e', 2.6) + C(-6, 0, 1.6, '#e0453a') + [0, 4, 8].map(i => C(i - 1, -1.4, 1, '#cfd5dc') + C(i - 1, 1.6, 1, '#cfd5dc')).join(''), `translate(${n1(x)} ${n1(y)}) rotate(${rot})`);
const chavinha = (x, y, k = 1, cor = '#e3b53a', rot = 0) => G(C(0, 0, 3.2, 'none', ` stroke="${cor}" stroke-width="1.8"`) + L('M0 3 V13 M0 9 h3.4 M0 12 h2.6', cor, 1.8), `translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${k})`);
const relo = (x, y, r, at, papel) => C(x + 1.4, y + 1.8, r, '#23122e', ' opacity=".2"') + C(x, y, r, '#3a3338') + C(x, y, r * 0.84, '#fdf8ea') + [0, 90, 180, 270].map(g => G(R(-0.5, -r * 0.76, 1, 2.4, '#3a3338'), `translate(${x} ${y}) rotate(${g})`)).join('') + G(L(`M0 0 V${n1(-r * 0.46)}`, '#3a3338', 1.7), `translate(${x} ${y}) rotate(${at ? 235 : 239})`) + `<g transform="translate(${x} ${y})"><g ${at === 2 ? 'class="gh-a" style="animation-name:ghGira;animation-duration:1.8s"' : `transform="rotate(${at ? 298 : 340})"`}>${L(`M0 0 V${n1(-r * 0.66)}`, '#3a3338', 1.2)}</g></g>` + C(x, y, 1.1, '#d0312d') + (papel ? G(R(-13, -5, 26, 10, '#fff3a8') + T('some 7', 0, 2.6, 7, { c: '#3a3338', f: 'mao', b: 700 }), `translate(${x + 1} ${y + r + 8}) rotate(-4)`) : '');
const planta = (x, y, i) => { const h = i > 3 ? 236 : i > 2 ? 196 : 150, c = ['#3f8a4e', '#56a862']; let s = L(`M${x} ${y - 6} Q${x - 14} ${y - h * 0.6} ${x - 4} ${y - h}`, '#3f7a44', 3); for (let k = 0; k < (i > 2 ? 9 : 6); k++) { const t = 0.32 + k * 0.68 / (i > 2 ? 9 : 6), yy = y - h * t, lado = k % 2 ? 1 : -1; s += G(P('M0 0 Q10 -13 27 -6 Q14 5 0 0Z', c[k % 2]), `translate(${n1(x - 6 + (k % 3))} ${n1(yy)}) scale(${lado} 1)`); } return s; };
const flor = (x, y, k = 1) => G([0, 72, 144, 216, 288].map(g => G(E(0, -5, 3.4, 5, '#f7a8c0'), `rotate(${g})`)).join('') + C(0, 0, 2.8, '#f7d774'), `translate(${x} ${y}) scale(${k})`);
A.marcas = (V, U) => { // U = { ato: visita em que foi feito }
  const y = lay(V), i = V.i, pr = V.onde === 'praca'; let s = '', tem = k => U[k] != null && U[k] < i;
  if (V.amiga) s += G(S(0, 1, 17, 3) + L('M-11 0 V-22 M11 0 V-22 M-9 -22 V-52 M9 -22 V-52', '#8a5a34', 3.4) + R(-13, -25, 26, 5, '#a9743c', 2) + R(-11, -53, 22, 9, '#a9743c', 2) + R(-10, -39, 20, 5, '#a9743c', 2), `translate(${y.cad[0]} ${y.cad[1]})`);
  if (V.dica && !V.vai) { if (V.dica === 'onibus') s += pr ? '' : `<svg x="${y.jan[0]}" y="${y.jan[1]}" width="${y.jan[2]}" height="78" viewBox="0 0 ${y.jan[2]} 78" overflow="hidden">` + an('ghPassa', R(0, 48, 44, 24, '#2f6fb0', 4) + R(4, 52, 9, 9, '#ffe9a8', 1) + R(16, 52, 9, 9, '#ffe9a8', 1) + R(28, 52, 9, 9, '#ffe9a8', 1) + C(10, 73, 4, '#14121c') + C(34, 73, 4, '#14121c'), 9, 'animation-iteration-count:infinite;animation-timing-function:linear') + '</svg>'; else if (V.dica === 'quarto') s += `<g opacity=".85">${G(A.saida('quarto', 0), `translate(${y.sai[0]} ${y.sai[1] - 6}) scale(.92)`)}</g>`; else s += P('M0 262 L70 240 L84 246 L0 284Z', '#fff0b0', ' opacity=".35"') + R(0, 196, 14, 3, '#fff6cc'); }
  if (pr) { if (tem('planta')) s += L('M318 262 V250', '#3f8a4e', 2) + flor(318, 248, 1.1) + R(300, 258, 8, 5, '#b5562f', 1) + R(328, 258, 8, 5, '#b5562f', 1); if (tem('cafe')) s += xic(160, 205, 0.8); return s; }
  if (tem('relogio') && y.rel) s += relo(y.rel[0], y.rel[1], y.rel[2], 1, 1);
  if (tem('chave')) s += i >= 5 ? R(y.prego[0] - 9, y.prego[1] - 17, 18, 26, '#8a5a2c', 1) + R(y.prego[0] - 7, y.prego[1] - 15, 14, 22, '#f7f0df') + chavinha(y.prego[0], y.prego[1] - 9, 1.05, '#8a7a5a') : [0, 1, 2, 3].map(k => chavinha(y.prego[0] - 6 + k * 4.4, y.prego[1] - 6 + (k % 2) * 3, 0.8, ['#e3b53a', '#b9c0c9', '#c98a4a', '#e3b53a'][k], k * 7 - 10)).join('');
  if (tem('cortina')) s += [y.jan[0] - 8, y.jan[0] + y.jan[2] + 6].map(x => R(x, y.jan[1] + y.jan[3] - 9, 4, 12, '#e3b53a', 1) + R(x + 1.4, y.jan[1] + y.jan[3] - 9, 1.2, 12, '#a87f1e')).join('');
  if (tem('cadeira') && V.onde !== 'asilo') s += G(R(-14, -13, 28, 22, '#c2417c', 6) + L('M-9 -8 Q0 -2 9 -8 M-9 4 Q0 -1 9 4', '#e07fb0', 1.6), `translate(${y.lugar[0]} ${y.lugar[1] + 19}) rotate(-6)`);
  if (tem('bicho')) s += E(y.lugar[0] + 40, 268, 26, 8, '#5f7f99') + E(y.lugar[0] + 40, 265, 19, 5, '#cfe0ec');
  if (tem('controle')) s += L(`M${y.mesa[0] + 8} ${y.mesa[1]} Q${y.mesa[0] + 26} ${y.mesa[1] + 22} ${y.mesa[0] + 44} ${y.mesa[1] - 26}`, '#e8d9b4', 1.5) + ctrl(y.mesa[0], y.mesa[1], -8);
  if (tem('cafe')) s += xic(y.mesa[0] - 24, y.mesa[1] + 3) + xic(y.mesa[0] - 6, y.mesa[1] - 2, 1, '#f2c9a0');
  if (tem('planta')) s += planta(y.vaso[0], y.vaso[1] - 22, i);
  return s;
};
A.enfeite = V => { // Natal
  if (!V.natal || V.ano) return ''; const y = lay(V), cs = ['#e0453a', '#f2c23a', '#3fa35a', '#5fb0f0']; let s = '';
  const fio = V.onde === 'praca' ? [128, 82, 330, 96, 34] : [30, 26, 352, 26, 22]; s += L(`M${fio[0]} ${fio[1]} Q${(fio[0] + fio[2]) / 2} ${fio[1] + fio[4] * 2} ${fio[2]} ${fio[3]}`, '#2f4a3a', 1.6);
  for (let i = 0; i <= 12; i++) { const t = i / 12, x = fio[0] + (fio[2] - fio[0]) * t, yy = fio[1] + (fio[3] - fio[1]) * t + fio[4] * 4 * t * (1 - t); s += `<g class="gh-luzinha" style="animation-delay:${(i % 4) * 0.35}s">${C(x, yy + 4, 7, cs[i % 4], ' opacity=".22"')}${E(x, yy + 4, 2.6, 3.6, cs[i % 4])}</g>`; }
  if (V.onde !== 'praca') s += G(S(0, 2, 26, 4) + R(-4, -12, 8, 14, '#7a4f2c') + P('M0 -96 L18 -66 H10 L26 -40 H15 L32 -10 H-32 L-15 -40 H-26 L-10 -66 H-18Z', '#2f7a4a') + P('M0 -106 l3 7 l7 .6 l-5 5 l1.6 7 l-6.6 -3.6 l-6.6 3.6 l1.6 -7 l-5 -5 l7 -.6z', '#f7d774') + [[-9, -60], [8, -52], [-14, -30], [3, -34], [17, -22], [-20, -15], [0, -15]].map((p, i) => C(p[0], p[1], 2.7, cs[i % 4])).join('') + R(20, -13, 17, 14, '#c2417c', 1) + R(27, -13, 3, 14, '#f7d774') + R(-40, -10, 15, 11, '#3f6fc0', 1) + R(-34, -10, 3, 11, '#fbf7ee'), `translate(${y.vaso[0] - 8} 272) scale(1.05)`);
  return s;
};

// ==== GENTE
const VAGA = { 1: [150], 2: [150, 284], 3: [112, 160, 284], 4: [88, 136, 254, 298] };
const alt = a => (a < 3 ? 19 : a < 6 ? 22 : a < 9 ? 25 : a < 12 ? 28 : a < 15 ? 31 : 33);
A.lugares = V => { const L0 = V.gente || [], pr = V.onde === 'praca'; return L0.map((p, i) => { const t = alt(p.age); return { x: p.tp === 'fim' && i ? 246 : pr ? 300 : VAGA[L0.length][i], t, y: (pr ? 256 : t < 29 ? 258 : 248) - t * 2.94 }; }); };
A.gente = (V, cara = {}) => {
  const Y = A.lugares(V), esc = V.hr === 2 ? 0.2 : V.hr === 3 ? 0.13 : 0; let s = '';
  const ordem = (V.gente || []).map((p, i) => i).sort((a, b) => Y[a].t < Y[b].t ? 1 : -1);
  for (const i of ordem) { const p = V.gente[i], o = Object.assign({ m: V.i === 1 && !p.novo ? 'neutro' : 'feliz' }, cara[i]); s += `<g class="gh-gente" data-g="${i}">` + S(Y[i].x, Y[i].y + Y[i].t * 2.92, Y[i].t * 0.8, 4) + ator({ p }, Y[i].x, Y[i].y, Y[i].t, { pe: true, m: o.m, b: o.b || (p.age < 12 ? 'solto' : i % 2 ? 'cintura' : 'solto'), vira: o.vira }) + '</g>'; }
  return esc ? tinge(s, '#1b1f4a', esc) : s;
};
A.bichoXY = V => (V.onde === 'praca' ? [176, 254] : [(V.gente || []).length > 2 ? 214 : 206, 262]);
A.bicho = (V, x, y, vira) => (V.bicho ? `<g class="gh-pet" style="transform:translate(${x}px,${y}px)">` + S(0, 17, 17, 3.4) + tinge(bicho({ pet: V.bicho.species, p: { first: V.bicho.first } }, 0, 0, 38, { vira }), '#1b1f4a', V.hr === 2 ? 0.2 : 0) + '</g>' : '');

// ==== VOCÊ: o seu rosto, mais claro, sem pé nenhum
let u = 0;
A.vulto = (p, t = 34, m = 'feliz', b) => {
  const i = 'ghm' + (++u), k = t / 34, s = tinge(ator({ p: Object.assign({}, p, { rel: 'amigo' }) }, 0, 0, t, { m, b }), '#e8efff', 0.42);
  return `<defs><linearGradient id="${i}g" x1="0" y1="0" x2="0" y2="1"><stop offset=".46" stop-color="#fff"/><stop offset=".96" stop-color="#000"/></linearGradient><radialGradient id="${i}h"><stop offset="0" stop-color="#eef4ff" stop-opacity=".6"/><stop offset="1" stop-color="#cfdcff" stop-opacity="0"/></radialGradient><mask id="${i}" maskUnits="userSpaceOnUse" x="-90" y="-60" width="180" height="150"><rect x="-90" y="${n1(-44 * k)}" width="180" height="${n1(120 * k)}" fill="url(#${i}g)"/></mask></defs><ellipse cx="0" cy="${n1(14 * k)}" rx="${n1(48 * k)}" ry="${n1(62 * k)}" fill="url(#${i}h)"/><g mask="url(#${i})" opacity=".78">${s}</g>`;
};

// ==== O QUE VOCÊ ACABOU DE FAZER
const sopro = (x, y, x2, y2) => [0, 9, -8].map((d, i) => `<path class="gh-sopro" style="animation-delay:${i * 0.14}s" d="M${x} ${y + d} Q${(x + x2) / 2} ${y - 26 + d} ${x2} ${y2 + d} q14 6 9 -7 q-5 -7 -10 0" pathLength="100" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`).join('');
const voa = (s, a, b, seg, alto) => `<g class="gh-a" style="--x0:${a[0]}px;--y0:${a[1]}px;--xm:${(a[0] + b[0]) / 2}px;--ym:${Math.min(a[1], b[1]) - alto}px;--x1:${b[0]}px;--y1:${b[1]}px;animation-name:ghVoa;animation-duration:${seg}s;transform:translate(${b[0]}px,${b[1]}px)">${s}</g>`;
A.luzCozinha = (V, novo) => {
  const q = lay(V).luz; let s;
  if (V.onde === 'praca') s = P('M140 80 H160 L196 226 H104Z', LG, ' opacity=".34"') + E(150, 77, 11, 5, '#fffbe4') + C(150, 77, 26, LG, ' opacity=".35"');
  else if (q) s = G(gr('#fff3c0', '#ffd98a', '', q[0], q[1], q[2], q[3]), '', ' opacity=".6"') + P(`M${q[0]} ${q[1] + q[3]} H${q[0] + q[2]} L${q[0] + q[2] + 88} 300 H${q[0] - 23}Z`, LG, ' opacity=".3"') + C(q[0] + q[2] / 2, q[1] + 16, 6, '#fffbe4') + C(q[0] + q[2] / 2, q[1] + 16, 14, '#fffbe4', ' opacity=".45"');
  else s = P('M0 96 L44 116 V214 L150 300 H0Z', LG, ' opacity=".42"') + R(0, 96, 7, 122, '#fffbe4', 0, ' opacity=".8"');
  return novo ? an('ghAcende', s, 1.1) : s;
};
A.efeito = (V, k, eu) => {
  const y = lay(V), pr = V.onde === 'praca', e = eu || y.eu;
  if (k === 'cafe') { const m = y.mesa; return (pr ? xic(160, 205, 0.8) + vapor(160, 193) : xic(m[0] - 24, m[1] + 3) + xic(m[0] - 6, m[1] - 2, 1, '#f2c9a0') + vapor(m[0] - 24, m[1] - 9) + vapor(m[0] - 6, m[1] - 14)) + `<path class="gh-sopro" d="M${m[0] - 20} ${m[1] - 22} q-46 -30 -20 -66 t60 -40 t70 -10" pathLength="100" fill="none" stroke="#e8c79a" stroke-width="5" stroke-linecap="round" opacity=".45"/>`; }
  if (k === 'chave') return voa(chavinha(0, -6, 1.5), y.prego, [y.vaso[0], y.vaso[1] - 30], 1.6, 40) + an('ghSome', C(y.vaso[0], y.vaso[1] - 26, 12, '#fff6cc', ' opacity=".6"'), 1.9, 'animation-delay:1.3s;opacity:0');
  if (k === 'controle') return voa(ctrl(0, 0, 74), y.mesa, [y.mesa[0] + 48, 276], 1.1, 6) + sopro(y.mesa[0] - 34, y.mesa[1] - 12, y.mesa[0] - 4, y.mesa[1] - 6);
  if (k === 'cadeira') return S(y.lugar[0], y.lugar[1] + 38, 24, 5);
  if (k === 'cortina') { if (pr) return Array.from({ length: 13 }, (_, i) => an('ghFolha', P(`M${150 + i * 10} ${236 + (i % 3) * 7}q7 -9 14 0q-7 9 -14 0z`, ['#d98a2f', '#c25a2c', '#e3b04a'][i % 3]), 1.7 + (i % 4) * 0.2, `animation-delay:${i * 0.06}s;transform-origin:214px 200px`)).join('') + sopro(110, 214, 280, 176); const j = y.jan; return sopro(e[0] + 26, e[1], j[0] - 6, j[1] + 44) + `<g class="gh-a gh-pano" style="animation-name:ghPano;animation-duration:2.6s;transform-origin:${j[0] + j[2]}px ${j[1]}px">${P(`M${j[0] - 4} ${j[1] - 2} H${j[0] + j[2] + 4} V${j[1] + j[3] - 6} q-9 7 -17 0 q-9 -7 -17 0 q-9 7 -17 0 q-9 -7 -17 0Z`, '#ffffff', ' opacity=".82"')}${L([0.2, 0.4, 0.6, 0.8].map(t => `M${n1(j[0] + j[2] * t)} ${j[1]} q4 ${n1(j[3] * 0.5)} 0 ${n1(j[3] - 8)}`).join(' '), '#c9d4e2', 1.4)}</g>`; }
  if (k === 'quadro') return (V.quadros || []).map(h => L(`M${h.x - 5} ${h.y + 6} q-5 5 -2 11 M${h.x + h.w + 5} ${h.y + h.h - 6} q5 -5 2 -11`, '#ffffff', 2, ' class="gh-a" style="animation-name:ghSome;animation-duration:1.8s;opacity:0"')).join('');
  if (k === 'relogio' && y.rel) return relo(y.rel[0], y.rel[1], y.rel[2], 2, 0);
  if (k === 'planta') { const v = pr ? [318, 250] : [y.vaso[0] - 4, y.vaso[1] - 46]; return an('ghBrota', pr ? L('M318 262 V250', '#3f8a4e', 2) + flor(318, 248, 1.2) : flor(v[0], v[1], 1.5) + flor(v[0] + 13, v[1] + 14, 1.05) + flor(v[0] - 14, v[1] + 11, 1.1), 1.4, `transform-origin:${v[0]}px ${v[1]}px`); }
  return '';
};
if (typeof document === 'undefined') return;
B.css(`
@keyframes ghVoa{0%{transform:translate(var(--x0),var(--y0)) rotate(0)}50%{transform:translate(var(--xm),var(--ym)) rotate(170deg)}100%{transform:translate(var(--x1),var(--y1)) rotate(360deg)}}
@keyframes ghAcende{0%{opacity:0}14%{opacity:.9}22%{opacity:.15}38%{opacity:1}46%{opacity:.5}100%{opacity:1}}
@keyframes ghVapor{0%{opacity:0;transform:translateY(5px)}35%{opacity:1}100%{opacity:0;transform:translateY(-12px)}}
@keyframes ghSome{25%{opacity:1}}
@keyframes ghGira{0%{transform:rotate(340deg)}100%{transform:rotate(-422deg)}}
@keyframes ghPano{22%{transform:skewX(26deg) scaleX(1.12)}46%{transform:skewX(8deg)}68%{transform:skewX(18deg) scaleX(1.07)}100%{transform:none;opacity:0}}
@keyframes ghFolha{60%{transform:rotate(-250deg) scale(.7)}100%{transform:rotate(-360deg)}}
@keyframes ghBrota{0%{transform:scale(0)}70%{transform:scale(1.2)}100%{transform:scale(1)}}
@keyframes ghPassa{0%{transform:translateX(74px)}100%{transform:translateX(-60px)}}
@keyframes ghTraco{0%{stroke-dashoffset:100;opacity:0}20%{opacity:.85}70%{stroke-dashoffset:0;opacity:.7}100%{stroke-dashoffset:-60;opacity:0}}
@keyframes ghBoia{0%{transform:translateY(-2.4px)}100%{transform:translateY(2.4px)}}
@keyframes ghPisca{50%{opacity:.35}}
.gh-a{animation-fill-mode:both;animation-timing-function:ease-in-out}
.gh-sopro{stroke-dasharray:100;animation:ghTraco 1.7s ease-in-out both}
.gh-luzinha{animation:ghPisca 2.4s ease-in-out infinite}
`);
})();
