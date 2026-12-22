/* BoboLife — a casa por dentro, o desenho (1 de 5): ferramentas, parede, piso, janela, porta da cozinha e as peças que se compram.
   Funções sem estado: recebem dados prontos e devolvem SVG. Quem decide o que existe é js/sys/comodo.js.
   Ordem de carga: comodo_des.js, comodo_obj.js, comodo_cena.js, comodo_txt.js, comodo.js.
   O cômodo mede 360 × 300. A luz entra pela janela, à direita: lado direito claro, sombra caindo para a esquerda. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const D = B.sys.comodoDes = {};
const W = D.W = 360, H = D.H = 300;

// ======================================================================
// FERRAMENTAS
// ======================================================================
const n = v => +(+v).toFixed(1);
const rng = D.rng = s => { let h = (s >>> 0) || 1; return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = D.hash = s => { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; };
const rgb = h => { h = h.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; const v = parseInt(h, 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const esc = (h, t = 0.2) => mix(h, '#20152c', t);   // escurece puxando para o roxo: sombra bonita, não cinza
const cla = (h, t = 0.2) => mix(h, '#fff6e2', t);   // clareia puxando para o amarelo da janela
const r = (x, y, w, h, f, q = 0, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${q ? ` rx="${q}"` : ''} fill="${f}"${e}/>`;
const c = (x, y, q, f, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q)}" fill="${f}"${e}/>`;
const el = (x, y, a, b, f, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${e}/>`;
const p = (d, f, e = '') => `<path d="${d}" fill="${f}"${e}/>`;
const st = (d, s, w, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${e}/>`;
const pol = (P, f, e = '') => p('M' + P.map(q => n(q[0]) + ' ' + n(q[1])).join('L') + 'Z', f, e);
const g = (x, y, k, s, rot = 0, e = '') => `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${k !== 1 ? ` scale(${Array.isArray(k) ? k.map(v => +v.toFixed(3)).join(' ') : +k.toFixed(3)})` : ''}"${e}>${s}</g>`;
const op = v => ` opacity="${v}"`;
const tx = (x, y, t, s, f, e = '') => `<text x="${n(x)}" y="${n(y)}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Fredoka,Nunito,Trebuchet MS,sans-serif" font-weight="700"${e}>${B.esc(String(t))}</text>`;
// degradês e estampas entram numa lista e vão para <defs> no fim
let DF = [], N = 0;
const lg = (x1, y1, x2, y2, stops) => { const id = 'd' + (++N); DF.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</linearGradient>`); return `url(#${id})`; };
const rg = (x, y, q, stops) => { const id = 'd' + (++N); DF.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(q)}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</radialGradient>`); return `url(#${id})`; };
const pat = (w, h, s, tr = '') => { const id = 'd' + (++N); DF.push(`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${tr ? ` patternTransform="${tr}"` : ''}>${s}</pattern>`); return `url(#${id})`; };
const clip = s => { const id = 'd' + (++N); DF.push(`<clipPath id="${id}">${s}</clipPath>`); return ` clip-path="url(#${id})"`; };
const sombra = (x, y, a, b, o = 0.22) => el(x, y, a, b, '#23122e', op(o));
D.f = { n, rng, hash, mix, esc, cla, r, c, el, p, st, pol, g, op, tx, lg, rg, pat, clip, sombra };
D.inicio = () => { DF = []; N = 0; };
D.defs = () => (DF.length ? `<defs>${DF.join('')}</defs>` : '');
// envelhecer: a cor perde força e puxa para o pó
const gasto = D.gasto = (cor, a) => (a > 3 ? mix(cor, '#b9a78c', Math.min(0.42, (a - 3) * 0.018)) : cor);

// ======================================================================
// ESTAMPAS (servem para parede, sofá, cama, cortina, almofada)
// ======================================================================
const flor = (x, y, q, a, b) => [0, 72, 144, 216, 288].map(k => { const t = k * Math.PI / 180; return c(x + Math.cos(t) * q * 0.62, y + Math.sin(t) * q * 0.62, q * 0.46, a); }).join('') + c(x, y, q * 0.36, b);
const E = D.E = {
  liso: () => null,
  flor: (f, a, b, k = 1) => pat(22 * k, 22 * k, r(0, 0, 22 * k, 22 * k, f) + flor(6 * k, 6 * k, 4.2 * k, a, b) + flor(17 * k, 17 * k, 3.4 * k, mix(a, f, 0.35), b) + st(`M${9 * k} ${9 * k}q${3 * k} ${1 * k} ${4 * k} ${4 * k}`, mix('#5f8f5a', f, 0.3), 0.9 * k)),
  lista: (f, a, w = 12, dir = 0) => pat(w, w, r(0, 0, w, w, f) + r(0, 0, w / 2, w, a), dir ? `rotate(${dir})` : ''),
  poa: (f, a, w = 14) => pat(w, w, r(0, 0, w, w, f) + c(w * 0.25, w * 0.25, w * 0.14, a) + c(w * 0.75, w * 0.75, w * 0.14, a)),
  xadrez: (f, a, w = 12) => pat(w, w, r(0, 0, w, w, f) + r(0, 0, w / 2, w, a, 0, op(0.55)) + r(0, 0, w, w / 2, a, 0, op(0.55))),
  onca: (f, a, b) => pat(20, 18, r(0, 0, 20, 18, f) + [[4, 4], [14, 7], [6, 13], [17, 15]].map(([x, y], i) => c(x, y, 1.7, b) + st(`M${x - 2.6} ${y - 1}q1.4 -2.6 3.6 -1.6M${x + 2.6} ${y + 0.6}q-0.8 2.6 -3.4 1.8`, a, 1.5)).join('')),
  zebra: (f, a) => pat(26, 12, r(0, 0, 26, 12, f) + p('M0 1Q8 6 26 2L26 5Q10 9 0 5ZM0 9Q14 12 26 8L26 10Q12 13 0 11Z', a)),
  folha: (f, a, b) => pat(48, 44, r(0, 0, 48, 44, f) + [[10, 26, -20, a], [32, 14, 30, b], [38, 40, -50, a], [16, 4, 60, b]].map(([x, y, q, k]) => g(x, y, 1, p('M0 10Q-9 0 0 -13Q9 0 0 10Z', k) + st('M0 9V-10M0 3l-4 -4M0 3l4 -4M0 -2l-3.6 -3.6M0 -2l3.6 -3.6', mix(k, f, 0.35), 0.8), q)).join('')),
  arabesco: (f, a) => pat(30, 38, r(0, 0, 30, 38, f) + p('M15 3Q23 11 15 17Q7 11 15 3ZM15 35Q21 28 15 21Q9 28 15 35Z', a) + st('M15 19Q3 19 4 9Q9 9 8 14M15 19Q27 19 26 9Q21 9 22 14M15 19Q5 23 1 31M15 19Q25 23 29 31', a, 1.5)),
  crochê: (f, a) => pat(16, 16, r(0, 0, 16, 16, f) + c(8, 8, 6.4, 'none', ` stroke="${a}" stroke-width="1.3" stroke-dasharray="2 1.2"`) + c(8, 8, 2.6, 'none', ` stroke="${a}" stroke-width="1.2"`) + c(0, 0, 1.5, a) + c(16, 0, 1.5, a) + c(0, 16, 1.5, a) + c(16, 16, 1.5, a)),
  retalho: (cs) => pat(36, 36, cs.slice(0, 9).map((k, i) => r((i % 3) * 12, Math.floor(i / 3) * 12, 12, 12, k) + (i % 2 ? c((i % 3) * 12 + 6, Math.floor(i / 3) * 12 + 6, 2, cla(k, 0.55)) : st(`M${(i % 3) * 12 + 2} ${Math.floor(i / 3) * 12 + 10}l8 -8`, esc(k, 0.18), 1))).join('') + st('M0 12H36M0 24H36M12 0V36M24 0V36', '#fff6e2', 0.7, ' stroke-dasharray="2 2"')),
  tijolo: (f, a, j) => pat(24, 14, r(0, 0, 24, 14, j) + r(0.6, 0.6, 22.4, 5.8, f, 1) + r(-11.4, 7.6, 22.4, 5.8, a, 1) + r(12.6, 7.6, 22.4, 5.8, mix(f, a, 0.5), 1)),
  foguete: (f) => pat(40, 40, r(0, 0, 40, 40, f) + g(11, 13, 0.8, p('M0 -9Q5 -4 4 5H-4Q-5 -4 0 -9Z', '#f4f1ea') + p('M-4 2L-7 7H-3ZM4 2L7 7H3Z', '#ff5a4e') + c(0, -2, 1.8, '#4d7cfe') + p('M-2 6L0 11L2 6Z', '#ffb627'), 24) + c(30, 8, 1.4, '#ffe08a') + c(24, 30, 1, '#fff') + c(35, 24, 1.6, '#ffe08a') + g(29, 32, 0.8, c(0, 0, 4, '#ffb627') + el(0, 0, 7.4, 1.8, 'none', ' stroke="#fff" stroke-width="1" transform="rotate(-18)"'))),
  dino: (f, a) => pat(44, 36, r(0, 0, 44, 36, f) + [[4, 15, 1, a], [26, 32, 0.9, mix(a, '#ffb627', 0.5)]].map(([x, y, k, q]) => g(x, y, k, p('M0 0Q0 -7 7 -7Q9 -14 14 -13Q17 -12 16 -9L12 -8Q12 -2 11 0H9V-3H4V0Z', q) + c(13.4, -11, 0.8, '#1e1b2e') + p('M2 -6l1 -2l1 1.6l1.2 -2l1 1.8Z', esc(q, 0.25)))).join('')),
  uni: (f) => pat(40, 36, r(0, 0, 40, 36, f) + g(12, 18, 1, el(0, 0, 6, 5, '#fff') + p('M2 -4L5 -12L6 -3Z', '#ffc83d') + p('M-5 -3Q-10 0 -7 6Q-4 3 -3 1Z', '#f2709c') + c(3, -1, 0.9, '#1e1b2e') + c(-1, -1, 0.9, '#1e1b2e') + st('M0.8 -1H1.6M4.6 -1.4L7 -2', '#1e1b2e', 0.5) + c(3, -1, 1.9, 'none', ' stroke="#1e1b2e" stroke-width=".5"') + c(-1, -1, 1.9, 'none', ' stroke="#1e1b2e" stroke-width=".5"')) + c(30, 8, 1.6, '#ffc83d') + c(30, 27, 2, '#8ed3f0') + c(24, 32, 1.3, '#f2709c')),
  barco: (f) => pat(38, 30, r(0, 0, 38, 30, f) + g(10, 14, 1, p('M-6 0H6L4 4H-4Z', '#d0453b') + p('M0 -1V-9L5 -1Z', '#fff') + p('M-0.8 -1V-7L-4 -1Z', '#ffc83d')) + st('M22 24q3 -3 6 0t6 0M24 8q2 -2 4 0t4 0', '#ffffff', 1, op(0.7)))
};
const pinta = (cor, ex) => ex || cor;

// ======================================================================
// PAREDES: b cor de base · f(b) estampa · rd rodapé · mb meia-parede
// ======================================================================
const PAR = D.PAR = {
  d1: { b: '#f3e7d3' }, d2: { b: '#efe3dd' }, d3: { b: '#e4ebe4' }, d4: { b: '#f6efe2' },
  v1: { b: '#f5e6d6', f: () => E.flor('#f5e6d6', '#e79a92', '#e8b84a', 0.95) },
  v2: { b: '#bfe0cf', rd: '#f4f1e6' },
  v3: { b: '#f2ead9', mb: k => E.azul(k) },
  m1: { b: '#cfd0d3' },
  m2: { b: '#b9b4ae', f: () => pat(120, 90, r(0, 0, 120, 90, '#b9b4ae') + el(30, 24, 34, 18, '#c6c1ba', op(0.7)) + el(92, 60, 36, 20, '#aca69f', op(0.6)) + el(60, 80, 30, 10, '#c2bcb4', op(0.6)) + st('M8 60q14 -8 24 2M80 14q12 6 26 -2', '#a49d95', 0.8, op(0.7))) },
  m3: { b: '#2f5d62', rd: '#244a4e' },
  p1: { b: '#a9d9e6', rd: '#ffffff' },
  p2: { b: '#f4f6f4', f: () => pat(18, 60, r(0, 0, 18, 60, '#f4f6f4') + r(0, 0, 1.4, 60, '#d5dcdb') + r(1.4, 0, 1.2, 60, '#ffffff')) },
  p3: { b: '#ffd9a8', mb: () => '#f2a65e' },
  b1: { b: '#c1775a', f: () => E.tijolo('#c47a5c', '#b3694d', '#d9b8a2'), rd: '#8d5139' },
  b2: { b: '#f3dfb6', f: () => E.lista('#f3dfb6', '#dd8f77', 26) },
  b3: { b: '#e6dcc3', f: () => pat(64, 58, r(0, 0, 64, 58, '#e6dcc3') + r(3, 3, 26, 5, '#6d6457', 0, op(0.75)) + [11, 14, 17, 20, 23, 26].map(y => r(3, y, 26, 1.2, '#8b8070', 0, op(0.55))).join('') + r(34, 3, 27, 17, '#b7ab93') + el(47, 14, 6, 5, '#8b8070') + [24, 27, 30, 33, 36].map(y => r(34, y, 27, 1.2, '#8b8070', 0, op(0.55))).join('') + r(3, 32, 20, 4, '#6d6457', 0, op(0.7)) + [40, 43, 46, 49, 52].map(y => r(3, y, 26, 1.2, '#8b8070', 0, op(0.5))).join('') + r(34, 41, 16, 14, '#c9bda5')) },
  x1: { b: '#6d1f3a', f: () => E.arabesco('#6d1f3a', '#c99a3f'), rd: '#c99a3f', gr: 1 },
  x2: { b: '#e0a95f', f: () => E.onca('#e6b46c', '#4a2a18', '#b9722f'), rd: '#4a2a18' },
  x3: { b: '#1f5a48', f: () => E.folha('#1d5444', '#2f8a5e', '#59b36f'), rd: '#123a2f', tuc: 1 },
  x4: { b: '#ff9ec4', f: () => pat(30, 30, r(0, 0, 30, 30, '#ff9ec4') + p('M15 3l2.2 5.6l6 .4l-4.6 3.8l1.6 5.8L15 15.4l-5.2 3.2l1.6 -5.8L6.8 9l6 -.4Z', '#ffd84d')), rd: '#ffd84d' },
  k1: { b: '#a8ddf5', f: () => pat(110, 74, r(0, 0, 110, 74, '#a8ddf5') + [[26, 22, 1], [82, 52, 0.8]].map(([x, y, k]) => g(x, y, k, el(0, 4, 20, 6.5, '#fff') + c(-7, 0, 8, '#fff') + c(5, -3, 10, '#fff'))).join('') + g(84, 14, 1, st('M-6 0q3 -4 6 0q3 -4 6 0', '#6fb4d4', 1.4))) },
  k2: { b: '#d9efc2', f: () => E.dino('#d9efc2', '#5cae6b') },
  k3: { b: '#2f3a70', f: () => pat(70, 60, r(0, 0, 70, 60, '#2f3a70') + [[10, 12, 2.6], [44, 8, 1.6], [58, 34, 2.8], [26, 40, 1.8], [38, 54, 1.2], [8, 50, 1.4]].map(([x, y, q]) => p(`M${x} ${y - q * 1.6}l${q * 0.45} ${q}l${q} ${q * 0.6}l${-q} ${q * 0.6}l${-q * 0.45} ${q}l${-q * 0.45} ${-q}l${-q} ${-q * 0.6}l${q} ${-q * 0.6}Z`, '#ffe98a')).join('')), rd: '#ffe98a', br: 1 },
  k4: { b: '#ffd6de', f: () => E.poa('#ffd6de', '#fff', 20) },
  pedra: { b: '#9b9690', f: () => pat(46, 30, r(0, 0, 46, 30, '#827d78') + r(0.8, 0.8, 26, 13.4, '#a8a39c', 3) + r(28.4, 0.8, 16.8, 13.4, '#989289', 3) + r(-8, 15.8, 24, 13.4, '#9e988f', 3) + r(17.6, 15.8, 20, 13.4, '#aca7a0', 3) + r(39.2, 15.8, 24, 13.4, '#9e988f', 3)), rd: '#6f6a65' },
  madeira: { b: '#c79564', f: () => pat(80, 34, r(0, 0, 80, 34, '#c79564') + r(0, 0, 80, 1.6, '#9c6d43') + r(0, 17, 80, 1.6, '#9c6d43') + r(30, 0, 1.4, 17, '#9c6d43') + r(62, 17, 1.4, 17, '#9c6d43') + st('M4 8q12 -3 22 0M38 11q16 -3 34 0M6 26q20 -4 44 0', '#b5814f', 1.2) + el(56, 6, 3, 1.6, '#a87546')), rd: '#8a5c37' },
  palacio: { b: '#e9e2cf', f: () => E.arabesco('#ece5d3', '#dccfa8'), rd: '#c9a54a', gr: 1 },
  cela: { b: '#a9b0ab', mb: () => '#7f9a8c' }
};
E.azul = () => pat(20, 20, r(0, 0, 20, 20, '#f7fafb') + st('M0 10L10 0L20 10L10 20Z', '#3f79b8', 1.6) + c(10, 10, 3, '#3f79b8') + c(10, 10, 1.2, '#f7fafb') + c(0, 0, 3, '#6fa3d6') + c(20, 0, 3, '#6fa3d6') + c(0, 20, 3, '#6fa3d6') + c(20, 20, 3, '#6fa3d6') + st('M0 0H20M0 0V20', '#d5e0e8', 0.7));

// ======================================================================
// A CAIXA DO CÔMODO: teto, paredes, rodapé, piso
// L = { bx recuo lateral, cy teto, fy linha do piso, vy ponto de fuga do piso }
// ======================================================================
const LAY = D.LAY = {
  m: { bx: 15, cy: 16, fy: 202, vy: 46 },
  p: { bx: 30, cy: 26, fy: 202, vy: 70 },
  g: { bx: 0, cy: 10, fy: 210, vy: 60 }
};
// projeta um ponto do chão: u de -1 a 1 na boca da cena, y na tela
const xf = (L, u, y) => 180 + u * 180 * (y - L.vy) / (H - L.vy);
const yd = (L, t) => { const a = L.fy - L.vy, b = H - L.vy; return L.vy + 1 / ((1 / a) + ((1 / b) - (1 / a)) * t); }; // t 0 = fundo, 1 = frente, passos iguais de profundidade
D.xf = xf; D.yd = yd;
const quad = (L, u0, u1, y0, y1) => `M${n(xf(L, u0, y0))} ${n(y0)}L${n(xf(L, u1, y0))} ${n(y0)}L${n(xf(L, u1, y1))} ${n(y1)}L${n(xf(L, u0, y1))} ${n(y1)}Z`;
const PISO = D.PISO = {
  tabua: (L, R, cor = '#b9814f') => {
    let a = '', b = '', q = '', j = ''; const U = 13;
    for (let i = -U; i < U; i++) { const s = quad(L, i / U * 1.9, (i + 1) / U * 1.9, L.fy, H), k = R(); if (k < 0.33) a += s; else if (k < 0.6) b += s; for (let m = 0; m < 2; m++) { const y = yd(L, R()); j += `M${n(xf(L, i / U * 1.9, y))} ${n(y)}H${n(xf(L, (i + 1) / U * 1.9, y))}`; } q += `M${n(xf(L, i / U * 1.9, L.fy))} ${L.fy}L${n(xf(L, i / U * 1.9, H))} ${H}`; }
    return r(0, L.fy, W, H - L.fy, cor) + p(a, esc(cor, 0.07)) + p(b, cla(cor, 0.1)) + st(q, esc(cor, 0.3), 0.7, op(0.7)) + st(j, esc(cor, 0.32), 0.8, op(0.8));
  },
  taco: (L, R, cor = '#a86d3f') => {
    const A = ['', '', '']; const U = 9, V = 8;
    for (let v = 0; v < V; v++) for (let i = -U; i < U; i++) { const y0 = yd(L, v / V), y1 = yd(L, (v + 1) / V), u0 = i / U * 1.9, u1 = (i + 1) / U * 1.9; if ((i + v) & 1) for (let k = 0; k < 3; k++) A[Math.floor(R() * 3)] += quad(L, u0 + (u1 - u0) * k / 3, u0 + (u1 - u0) * (k + 1) / 3, y0, y1); else for (let k = 0; k < 3; k++) A[Math.floor(R() * 3)] += quad(L, u0, u1, y0 + (y1 - y0) * k / 3, y0 + (y1 - y0) * (k + 1) / 3); }
    return r(0, L.fy, W, H - L.fy, cor) + p(A[0], esc(cor, 0.13)) + p(A[1], cla(cor, 0.12)) + p(A[2], cor);
  },
  caco: (L, R) => { // o caquinho vermelho de quintal e varanda
    const cs = ['#b5453a', '#c65a44', '#9d3a34', '#d9b24d', '#3a3338'], A = cs.map(() => ''); const U = 13, V = 11;
    for (let v = 0; v < V; v++) for (let i = -U; i < U; i++) { const y0 = yd(L, v / V), y1 = yd(L, (v + 1) / V), u0 = i / U * 1.9, u1 = (i + 1) / U * 1.9, j = () => (R() - 0.5) * 0.045, k = R(); const P = [[xf(L, u0 + 0.012 + j(), y0 + 0.6), y0 + 0.6], [xf(L, u1 - 0.012 + j(), y0 + 0.9), y0 + 0.9 + R()], [xf(L, u1 - 0.012 + j(), y1 - 0.6), y1 - 0.6 - R()], [xf(L, u0 + 0.012 + j(), y1 - 0.8), y1 - 0.8]]; A[k < 0.4 ? 0 : k < 0.68 ? 1 : k < 0.86 ? 2 : k < 0.95 ? 3 : 4] += 'M' + P.map(q => n(q[0]) + ' ' + n(q[1])).join('L') + 'Z'; }
    return r(0, L.fy, W, H - L.fy, '#d8c4ab') + A.map((a, i) => p(a, cs[i])).join('');
  },
  porc: (L, R, cor = '#e6e1d8', jt) => {
    let a = '', q = ''; const U = 5, V = 5;
    for (let v = 0; v < V; v++) { const y0 = yd(L, v / V), y1 = yd(L, (v + 1) / V); q += `M0 ${n(y0)}H${W}`; for (let i = -U; i < U; i++) if (R() < 0.4) a += quad(L, i / U * 1.9, (i + 1) / U * 1.9, y0, y1); }
    for (let i = -U; i <= U; i++) q += `M${n(xf(L, i / U * 1.9, L.fy))} ${L.fy}L${n(xf(L, i / U * 1.9, H))} ${H}`;
    return r(0, L.fy, W, H - L.fy, cor) + p(a, cla(cor, 0.35)) + st(q, jt || esc(cor, 0.16), 0.9) + p(`M${W * 0.62} ${L.fy}L${W * 0.9} ${L.fy}L${W * 0.72} ${H}L${W * 0.3} ${H}Z`, '#ffffff', op(0.16));
  },
  ladr: (L, R, c1 = '#e9e2d2', c2 = '#3b6f86', c3 = '#c9674a') => {
    let a = '', b = '', q = ''; const U = 8, V = 7;
    for (let v = 0; v < V; v++) { const y0 = yd(L, v / V), y1 = yd(L, (v + 1) / V), ym = (y0 + y1) / 2; for (let i = -U; i < U; i++) { const u0 = i / U * 1.9, u1 = (i + 1) / U * 1.9, um = (u0 + u1) / 2, z = (um2, y) => `${n(xf(L, um2, y))} ${n(y)}`; a += `M${z(um, y0)}L${z(u1, ym)}L${z(um, y1)}L${z(u0, ym)}Z`; const d = (u1 - u0) * 0.22; b += `M${z(um, y0 + (y1 - y0) * 0.28)}L${z(um + d, ym)}L${z(um, y1 - (y1 - y0) * 0.28)}L${z(um - d, ym)}Z`; } q += `M0 ${n(y0)}H${W}`; }
    return r(0, L.fy, W, H - L.fy, c1) + p(a, c2) + p(b, c3) + st(q, esc(c1, 0.2), 0.5, op(0.6));
  },
  carpete: (L, R, cor = '#8fa3a8') => r(0, L.fy, W, H - L.fy, cor) + Array.from({ length: 26 }, () => el(R() * W, L.fy + R() * (H - L.fy), 5 + R() * 14, 1.6 + R() * 2, R() < 0.5 ? cla(cor, 0.12) : esc(cor, 0.08), op(0.55))).join(''),
  cimento: (L, R, cor = '#a5a29b') => r(0, L.fy, W, H - L.fy, cor) + Array.from({ length: 9 }, () => el(R() * W, L.fy + R() * (H - L.fy), 18 + R() * 34, 4 + R() * 6, R() < 0.5 ? cla(cor, 0.12) : esc(cor, 0.09), op(0.6))).join('') + st(`M${n(60 + R() * 60)} ${H}q8 -18 -4 -30t6 -26`, esc(cor, 0.35), 0.8, op(0.6)),
  marmore: (L, R) => { let a = '', q = ''; const U = 6, V = 5; for (let v = 0; v < V; v++) for (let i = -U; i < U; i++) if ((i + v) & 1) a += quad(L, i / U * 1.9, (i + 1) / U * 1.9, yd(L, v / V), yd(L, (v + 1) / V)); for (let i = 0; i < 9; i++) { const x = R() * W, y = L.fy + 8 + R() * 70; q += `M${n(x)} ${n(y)}q${n(8 + R() * 12)} ${n(-4 + R() * 8)} ${n(22 + R() * 20)} ${n(-2 + R() * 6)}`; } return r(0, L.fy, W, H - L.fy, '#f1ece2') + p(a, '#3d3a45') + st(q, '#cfc6b8', 0.8, op(0.8)); },
  pedra: (L, R) => { const cs = ['#8d8780', '#9d978f', '#7f7972'], A = ['', '', '']; const V = 6; for (let v = 0; v < V; v++) { let u = -1.9 - R() * 0.2; const y0 = yd(L, v / V), y1 = yd(L, (v + 1) / V); while (u < 1.9) { const w = 0.16 + R() * 0.16; A[Math.floor(R() * 3)] += quad(L, u + 0.008, u + w - 0.008, y0 + 0.7, y1 - 0.7); u += w; } } return r(0, L.fy, W, H - L.fy, '#5f5a55') + A.map((a, i) => p(a, cs[i])).join(''); }
};
const caixa = D.caixa = (d, L, R) => {
  const P = PAR[d.par] || PAR.d1, base = gasto(P.b, d.parA || 0), old = Math.min(0.32, (d.parA || 0) * 0.012);
  const f = P.f ? P.f() : base, fy = L.fy, bx = L.bx, cy = L.cy, lado = L.bx ? fy + (fy - 90) * bx / (180 - bx) : fy;
  const rd = P.rd || cla(base, 0.6);
  let s = '';
  s += r(0, 0, W, fy + 2, f);
  if (old && P.f) s += r(0, 0, W, fy, '#b9a78c', 0, op(old));
  if (P.mb) { const m = P.mb(); s += r(0, fy - 62, W, 62, m) + r(0, fy - 65, W, 4, cla(base, 0.5)) + r(0, fy - 61, W, 1.4, '#23122e', 0, op(0.16)); }
  if (P.tuc) s += g(292, 46, 1, tucano());
  // luz da janela espalhada na parede e sombra nos cantos
  s += r(0, 0, W, fy, lg(0, 0, W, 0, [[0, '#2a1838', 0.26], [0.45, '#2a1838', 0.05], [0.8, '#fff1c9', 0.16], [1, '#2a1838', 0.08]]));
  s += r(0, cy, W, 34, lg(0, cy, 0, cy + 34, [[0, '#2a1838', 0.17], [1, '#2a1838', 0]]));
  s += PISO[d.piso] ? PISO[d.piso](L, R, d.pisoC) : PISO.tabua(L, R, d.pisoC);
  s += r(0, fy, W, H - fy, lg(0, fy, 0, H, [[0, '#23122e', 0.3], [0.22, '#23122e', 0.06], [0.7, '#23122e', 0], [1, '#23122e', 0.2]]));
  // rodapé
  s += r(bx, fy - 6, W - bx * 2, 6.6, rd) + r(bx, fy - 6, W - bx * 2, 1.2, '#ffffff', 0, op(0.4)) + r(bx, fy, W - bx * 2, 1.6, '#23122e', 0, op(0.28));
  if (bx) {
    s += pol([[0, 0], [bx, cy], [bx, fy], [0, lado]], '#23122e', op(0.3)) + pol([[W, 0], [W - bx, cy], [W - bx, fy], [W, lado]], '#23122e', op(0.16));
    s += pol([[0, lado - 9], [bx, fy - 6], [bx, fy], [0, lado]], esc(rd, 0.3)) + pol([[W, lado - 9], [W - bx, fy - 6], [W - bx, fy], [W, lado]], esc(rd, 0.14));
    s += st(`M${bx} ${cy}V${fy}M${W - bx} ${cy}V${fy}`, '#23122e', 0.8, op(0.22));
  }
  // teto e sanca
  const tt = d.teto || '#f7f2e8';
  s += pol([[0, 0], [W, 0], [W - bx, cy], [bx, cy]], esc(tt, 0.06)) + r(bx, cy, W - bx * 2, 4, cla(tt, 0.4)) + r(bx, cy + 4, W - bx * 2, 1.4, '#23122e', 0, op(0.16));
  if (P.gr || d.t === 'salao') s += r(bx, cy + 5.4, W - bx * 2, 2.2, P.gr ? '#c99a3f' : cla(tt, 0.2)) + Array.from({ length: 30 }, (_, i) => r(bx + 3 + i * 12.1, cy + 1, 6, 2, esc(tt, 0.12))).join('');
  return s;
};
const tucano = () => st('M-26 12Q0 4 30 10', '#5b3b22', 3) + p('M-6 8Q-12 -8 0 -13Q10 -14 10 -4Q9 8 0 12Q-6 18 -10 22Q-10 14 -6 8Z', '#1f1b28') + p('M2 -10Q9 -10 8 -3Q6 3 1 2Q-2 -4 2 -10Z', '#fff4d6') + p('M8 -10Q24 -12 27 0Q18 -5 9 -3Z', '#ff9d2e') + p('M22 -7Q27 -5 27 0Q24 -3 21 -3.6Z', '#1f1b28') + c(6, -8, 1.6, '#4d9cfe') + c(6, -8, 0.8, '#1f1b28') + st('M-2 11v3M2 11v3', '#4d7cfe', 1.4);

// ======================================================================
// JANELA E A VISTA · hr: 0 dia, 1 fim de tarde, 2 noite, 3 chuva
// ======================================================================
const CEU = [['#6fc3ec', '#c9ecf6'], ['#f28f5b', '#ffd9a0'], ['#141a44', '#3a3f7a'], ['#8794a6', '#c3ccd5']];
D.CEU = CEU;
const pred = (R, y, cor, luz, hr, k = 1) => { let s = '', l = ''; for (let x = -4; x < 104;) { const w = 9 + R() * 13, h = (18 + R() * 42) * k; s += `M${n(x)} ${y}V${n(y - h)}H${n(x + w)}V${y}Z`; if (R() < 0.3) s += `M${n(x + w / 2 - 0.6)} ${n(y - h)}V${n(y - h - 7)}H${n(x + w / 2 + 0.6)}V${n(y - h)}Z`; for (let a = y - h + 4; a < y - 4; a += 5.4) for (let b = x + 2; b < x + w - 2; b += 3.8) if (R() < (hr === 2 ? 0.5 : 0.75)) l += `M${n(b)} ${n(a)}h1.9v2.6h-1.9Z`; x += w + (R() < 0.3 ? 2 : 0); } return p(s, cor) + p(l, luz); };
D.vista = (tipo, hr, R, w, h) => { // desenha em 100 x 100 e quem chama estica
  const S = CEU[hr] || CEU[0]; let s = r(0, 0, 100, 100, lg(0, 0, 0, 100, [[0, S[0]], [1, S[1]]]));
  const nv = (x, y, k, o = 0.9) => g(x, y, k, el(0, 3, 13, 4, '#fff') + c(-4, 0, 5.4, '#fff') + c(4, -2, 6.6, '#fff'), 0, op(o));
  if (hr === 0) s += c(80, 18, 8, '#fff3b8') + c(80, 18, 13, '#fff3b8', op(0.35)) + nv(28, 22, 1) + nv(62, 36, 0.7, 0.8);
  if (hr === 1) s += c(66, 46, 11, '#ffe9a6') + c(66, 46, 18, '#ffe9a6', op(0.35)) + r(8, 26, 40, 3, '#ffb98a', 1.5, op(0.8)) + r(44, 18, 34, 2.4, '#ffcfa2', 1.2, op(0.8));
  if (hr === 2) { s += c(76, 20, 7, '#fdf6d2') + c(73, 18, 6, S[0]); for (let i = 0; i < 16; i++) s += c(R() * 100, R() * 50, 0.5 + R() * 0.5, '#fff', op(0.85)); }
  const esc2 = k => (hr === 2 ? mix(k, '#10143a', 0.66) : hr === 1 ? mix(k, '#e07a4c', 0.26) : hr === 3 ? mix(k, '#77828f', 0.45) : k);
  const lz = hr === 2 ? '#ffd873' : hr === 1 ? '#ffe2a8' : '#e8f4fa';
  if (tipo === 'cid') s += pred(R, 100, esc2('#a9bccb'), esc2('#c9d8e2'), hr) + pred(R, 100, esc2('#7c93a8'), lz, hr, 0.72) + el(20, 100, 22, 12, esc2('#4f9a55')) + el(60, 103, 30, 12, esc2('#3f8a4b'));
  else if (tipo === 'mar') s += r(0, 56, 100, 44, lg(0, 56, 0, 100, [[0, esc2('#2f8fc0')], [1, esc2('#57c3c9')]])) + st('M10 66h14M40 72h20M66 63h16M20 80h18M58 84h22', hr === 2 ? '#8fa6d8' : '#e9fbff', 1.2, op(0.7)) + p('M0 100V86Q30 78 60 88T100 84V100Z', esc2('#f0d9a4')) + g(24, 92, 1, st('M0 0Q3 -20 -2 -34', esc2('#8a6238'), 3) + [[-62, 20], [-20, 22], [20, 22], [60, 18], [160, 17]].map(([a, q]) => g(-2, -34, 1, p(`M0 0Q${q / 2} -6 ${q} 3Q${q / 2} 1 0 0Z`, esc2('#3d9150')), a)).join('')) + (hr !== 2 ? g(70, 58, 1, p('M-6 0H6L4 3H-4Z', '#d0453b') + p('M0 -1V-10L6 -1Z', '#fff')) : '');
  else if (tipo === 'roca') s += p('M0 66Q20 44 42 58Q66 38 100 60V100H0Z', esc2('#79b59a')) + p('M0 78Q30 62 62 74T100 70V100H0Z', esc2('#8acb59')) + p('M0 90Q40 80 100 88V100H0Z', esc2('#6fb24a')) + g(24, 80, 1, r(-1.5, -10, 3, 12, esc2('#7a5232')) + c(0, -16, 9, esc2('#3b8a47')) + c(-4, -18, 5, esc2('#57a853'))) + r(58, 70, 14, 9, esc2('#fbf3e2')) + p('M55 70L65 62L75 70Z', esc2('#c8553d')) + r(63, 74, 3.6, 5, hr === 2 ? '#ffd873' : '#5b3b22');
  else if (tipo === 'neve') s += p('M0 70Q24 44 46 62Q70 40 100 62V100H0Z', esc2('#c4d6e4')) + p('M0 86Q40 74 100 84V100H0Z', esc2('#f4f8fb')) + [[20, 86, 1], [76, 84, 1.3], [90, 88, 0.9]].map(([x, y, k]) => g(x, y, k, p('M0 -26L8 -10H-8ZM0 -18L10 0H-10Z', esc2('#4d8268')) + p('M0 -26L4 -18H-4Z', '#fff'))).join('') + Array.from({ length: 14 }, () => c(R() * 100, R() * 90, 0.9, '#fff')).join('');
  else if (tipo === 'jard') s += p('M0 74Q50 64 100 74V100H0Z', esc2('#8acb59')) + r(0, 66, 100, 9, esc2('#e9dcc4')) + g(22, 82, 1.2, r(-1.6, -12, 3.2, 14, esc2('#7a5232')) + c(0, -20, 11, esc2('#3b8a47')) + c(-5, -23, 6, esc2('#57a853')) + [[-4, -16], [5, -20], [1, -26], [-8, -20]].map(q => c(q[0], q[1], 1.4, esc2('#ffc83d'))).join('')) + r(58, 82, 26, 2.6, esc2('#a8713f')) + r(61, 84, 2, 6, esc2('#7a4f2c')) + r(79, 84, 2, 6, esc2('#7a4f2c')) + r(58, 76, 26, 2, esc2('#a8713f')) + Array.from({ length: 9 }, () => c(R() * 100, 88 + R() * 10, 1.5, esc2(['#ff5a4e', '#ffc83d', '#f2709c'][Math.floor(R() * 3)]))).join('');
  else if (tipo === 'quin') s += r(0, 58, 100, 42, esc2('#e2cfae')) + r(0, 56, 100, 4, esc2('#c9b18a')) + p('M56 58V34L78 20L104 34V58Z', esc2('#f3e4c8')) + p('M50 37L78 17L108 37L106 41L78 23L52 41Z', esc2('#c8553d')) + r(72, 38, 12, 12, lz) + st('M78 38V50M72 44H84', esc2('#8a6238'), 1) + g(24, 84, 1.3, r(-2, -18, 4, 22, esc2('#7a5232')) + c(0, -28, 14, esc2('#3b8a47')) + c(-6, -33, 8, esc2('#57a853')) + [[-6, -24], [6, -28], [1, -36], [-10, -30], [9, -22]].map(q => el(q[0], q[1], 1.7, 2.3, esc2('#ffb627'))).join('')) + st('M34 66Q60 76 98 64', '#f4f1ea', 0.8) + [[46, '#ff5a4e'], [60, '#4d7cfe'], [76, '#ffffff']].map(([x, k]) => p(`M${x} 70l3 -2h5l3 2l-2 3l-1.4 -.8v9h-5.2v-9l-1.4 .8Z`, esc2(k))).join('');
  else if (tipo === 'muro') s += r(0, 26, 100, 74, esc2('#b9b2a6')) + r(0, 22, 100, 5, esc2('#9d968a')) + st('M0 46H100M0 66H100M0 86H100M20 26V46M60 26V46M40 46V66M80 46V66M20 66V86M60 66V86', esc2('#a49d92'), 0.8) + st('M0 22q5 -9 10 0q5 -9 10 0q5 -9 10 0q5 -9 10 0q5 -9 10 0q5 -9 10 0q5 -9 10 0q5 -9 10 0q5 -9 10 0q5 -9 10 0', '#5a5f66', 0.9);
  if (hr === 3) s += r(0, 0, 100, 100, '#6f7d8c', 0, op(0.22)) + st(Array.from({ length: 30 }, () => { const x = R() * 110, y = R() * 100; return `M${n(x)} ${n(y)}l-2 7`; }).join(''), '#e9f2f7', 0.8, op(0.65));
  return s;
};
// janela com moldura; bx = canto; devolve o desenho
D.janela = (x, y, w, h, o) => {
  const m = o.mad || '#f7f1e4', e2 = esc(m, 0.18), a = clip(r(x, y, w, h, '#000')); let s = '';
  s += r(x - 6, y - 5, w + 12, h + 10, m, 1.5) + r(x - 6, y - 5, w + 12, 1.6, '#fff', 0, op(0.6)) + r(x - 1.4, y - 1.4, w + 2.8, h + 2.8, e2);
  s += `<g${a}><g transform="translate(${n(x)} ${n(y)}) scale(${+(w / 100).toFixed(3)} ${+(h / 100).toFixed(3)})">${D.vista(o.v, o.hr, o.R, w, h)}</g>${p(`M${x + w * 0.1} ${y + h}L${x + w * 0.42} ${y}H${x + w * 0.56}L${x + w * 0.24} ${y + h}Z`, '#fff', op(o.hr === 2 ? 0.06 : 0.2))}</g>`;
  const cols = o.cols || 2, lin = o.lin || 2;
  for (let i = 1; i < cols; i++) s += r(x + w * i / cols - 1.4, y, 2.8, h, m) + r(x + w * i / cols + 0.9, y, 0.7, h, e2);
  for (let i = 1; i < lin; i++) s += r(x, y + h * i / lin - 1.2, w, 2.4, m);
  s += r(x - 9, y + h + 4, w + 18, 5, cla(m, 0.3), 1) + r(x - 9, y + h + 9, w + 18, 1.8, '#23122e', 0, op(0.2));
  if (o.grade) s += st(Array.from({ length: 5 }, (_, i) => `M${n(x + (i + 0.5) * w / 5)} ${y}V${y + h}`).join(''), '#5a5f66', 3) + st(`M${x} ${y + h / 2}H${x + w}`, '#5a5f66', 2);
  return s;
};

// ======================================================================
// CORTINAS: desenhadas em volta da janela (x,y,w,h)
// ======================================================================
const pano = (x, y, w, h, f, cor, abre, R, barra) => { // um lado da cortina, com dobras
  const k = 5, L1 = []; let d = `M${n(x)} ${n(y)}H${n(x + w)}`; const bx = x + (abre > 0 ? 0 : 0);
  let bot = ''; for (let i = k; i >= 0; i--) bot += `${i === k ? 'L' : 'Q'}${i === k ? `${n(x + w * (1 + abre * 0.12))} ${n(y + h)}` : `${n(bx + w * (i + 0.5) / k)} ${n(y + h + 3.4)} ${n(bx + w * i / k - (abre < 0 && i === 0 ? -abre * w * 0.12 : 0))} ${n(y + h)}`}`;
  d += bot + 'Z'; let s = p(d, f);
  for (let i = 0; i < k; i++) { const a = x + w * (i + 0.18) / k; s += p(`M${n(a)} ${n(y)}Q${n(a + 1.5)} ${n(y + h * 0.5)} ${n(a - 0.4)} ${n(y + h + 1)}H${n(a + w / k * 0.42)}Q${n(a + w / k * 0.5)} ${n(y + h * 0.5)} ${n(a + w / k * 0.3)} ${n(y)}Z`, '#23122e', op(0.11)); }
  if (barra) s += st(`M${n(x)} ${n(y + h - 5)}H${n(x + w)}`, barra, 2.4);
  return s;
};
const varao = (x, w, y, cor, bola) => r(x, y - 2.4, w, 3, cor, 1.5) + r(x, y - 2.2, w, 1, '#fff', 0.5, op(0.35)) + (bola === 'x' ? '' : c(x, y - 0.9, 3.2, cor) + c(x + w, y - 0.9, 3.2, cor) + c(x + w + 0.8, y - 1.8, 1, '#fff', op(0.6)));
const COR = D.COR = {
  d0: (x, y, w, h, R, a) => { const k = gasto('#e9dcc3', a); return varao(x - 14, w + 28, y - 9, '#8a6238') + pano(x - 12, y - 8, 19, h + 26, k, k, -1, R) + pano(x + w - 7, y - 8, 19, h + 26, k, k, 1, R); },
  v1: (x, y, w, h, R, a) => { const f = pat(9, 9, r(0, 0, 9, 9, '#fffaf0', 0, op(0.82)) + c(4.5, 4.5, 2.4, 'none', ' stroke="#e2d3b4" stroke-width=".8"') + c(0, 0, 1, '#e2d3b4') + c(9, 9, 1, '#e2d3b4')); let s = varao(x - 12, w + 24, y - 8, '#b98a4a'); s += pano(x - 10, y - 7, w * 0.36 + 10, h + 12, f, '', -1, R) + pano(x + w * 0.64, y - 7, w * 0.36 + 10, h + 12, f, '', 1, R); let b = ''; for (let i = 0; i < 9; i++) b += `Q${n(x - 10 + (w + 20) * (i + 0.5) / 9)} ${n(y + 15)} ${n(x - 10 + (w + 20) * (i + 1) / 9)} ${n(y + 7)}`; return s + p(`M${x - 10} ${y - 8}H${x + w + 10}V${y + 7}`.replace(/V.*/, `V${y + 7}`) + `H${x - 10}` + 'Z', f) + p(`M${x - 10} ${y + 6}${b}Z`, '#fffaf0') + st(`M${x - 10} ${y + 5}H${x + w + 10}`, '#e79a92', 1.4); },
  v2: (x, y, w, h, R, a) => { const f = E.flor(gasto('#f7dcc6', a), '#d9594f', '#ffc83d', 0.9); let b = ''; for (let i = 0; i < 7; i++) b += `Q${n(x - 14 + (w + 28) * (i + 0.5) / 7)} ${n(y + 17)} ${n(x - 14 + (w + 28) * (i + 1) / 7)} ${n(y + 7)}`; return pano(x - 14, y - 6, 23, h + 40, f, '', -1, R, '#d9594f') + pano(x + w - 9, y - 6, 23, h + 40, f, '', 1, R, '#d9594f') + p(`M${x - 14} ${y - 12}H${x + w + 14}V${y + 7}H${x - 14}Z`, f) + p(`M${x - 14} ${y + 6}${b}Z`, f) + st(`M${x - 14} ${y - 11}H${x + w + 14}`, '#d9594f', 2.4) + st(`M${x - 14} ${y + 7}${b}`, '#d9594f', 1.4); },
  m1: (x, y, w, h, R, a) => { let s = r(x - 4, y - 8, w + 8, 6, '#d9dbde', 1.5); const k = Math.round(h * 0.56 / 4.6); for (let i = 0; i < k; i++) s += r(x - 3, y - 1 + i * 4.6, w + 6, 3.2, '#eef0f2', 0.8) + r(x - 3, y + 1.6 + i * 4.6, w + 6, 0.8, '#23122e', 0, op(0.16)); return s + st(`M${x + 8} ${y}V${y + k * 4.6}M${x + w - 8} ${y}V${y + k * 4.6}M${x + w - 2} ${y}V${y + h * 0.9}`, '#b9bdc4', 0.9) + c(x + w - 2, y + h * 0.9, 1.8, '#b9bdc4'); },
  m2: (x, y, w, h, R, a) => { const k = gasto('#e9e6df', a); return varao(x - 18, w + 36, y - 12, '#26232f', 'x') + pano(x - 17, y - 11, 24, h + 84, k, k, -1, R) + pano(x + w - 7, y - 11, 24, h + 84, k, k, 1, R); },
  p1: (x, y, w, h, R, a) => varao(x - 14, w + 28, y - 9, '#e8dcc4') + p(`M${x + w - 4} ${y - 8}H${x + w + 14}V${y + h + 28}Q${x + w + 6} ${y + h + 20} ${x + w - 2} ${y + h + 30}Z`, '#ffffff', op(0.88)) + p(`M${x - 12} ${y - 8}H${x + 14}Q${x + 6} ${y + h * 0.5} ${x - 24} ${y + h + 8}Q${x - 30} ${y + h + 20} ${x - 42} ${y + h + 14}Q${x - 26} ${y + h * 0.6} ${x - 12} ${y - 8}Z`, '#ffffff', op(0.9)) + st(`M${x - 4} ${y}Q${x - 10} ${y + h * 0.6} ${x - 32} ${y + h + 10}M${x + 5} ${y}Q${x} ${y + h * 0.5} ${x - 26} ${y + h + 10}M${x + w + 4} ${y}V${y + h + 20}`, '#c9dbe2', 1.2, op(0.8)),
  p2: (x, y, w, h, R, a) => { let s = varao(x - 8, w + 16, y - 8, '#c9a26a'); for (let i = 0; i < 9; i++) { const X = x - 2 + (w + 4) * i / 8, len = h * (0.5 + (i % 3) * 0.17); s += st(`M${n(X)} ${y - 7}V${n(y + len)}`, '#e8dcc4', 0.9); for (let q = 6; q < len; q += 13) s += g(X, y + q, 0.72, p('M0 -5Q6 -2 4 4H-4Q-6 -2 0 -5Z', ['#ffd9c9', '#fff4e2', '#f7b9a4'][(i + q) % 3]) + st('M0 -4V3M-2 -3L-3 3M2 -3L3 3', '#d99a86', 0.6)); } return s; },
  b1: (x, y, w, h, R, a) => { let s = varao(x - 8, w + 16, y - 8, '#8a6238'); const cs = ['#ff5a4e', '#ffc83d', '#14a39a', '#4d7cfe', '#f2709c', '#e9dcc3']; for (let i = 0; i < 13; i++) { const X = x - 4 + (w + 8) * i / 12, len = h + 8 - Math.abs(i - 6) * -1.6 - (i > 3 && i < 9 ? h * 0.35 : 0); let b = ''; for (let q = 0; q < len; q += 4.6) b += c(X, y - 5 + q, 1.6, cs[Math.floor((i * 3 + q / 4.6) % 6)]); s += st(`M${n(X)} ${y - 7}V${n(y + len - 5)}`, '#cbb894', 0.5) + b; } return s; },
  b2: (x, y, w, h, R, a) => { const f = E.lista('#dfe8ee', '#a9c1d3', 14, 90); return p(`M${x - 12} ${y - 9}Q${x + w * 0.25} ${y - 2} ${x + w * 0.5} ${y - 8}Q${x + w * 0.75} ${y - 2} ${x + w + 12} ${y - 10}L${x + w + 9} ${y + h * 0.55}Q${x + w * 0.6} ${y + h * 0.62} ${x + w * 0.44} ${y + h * 0.9}Q${x + 2} ${y + h * 0.74} ${x - 10} ${y + h * 0.8}Z`, f) + st(`M${x + w * 0.5} ${y - 7}Q${x + w * 0.46} ${y + h * 0.4} ${x + w * 0.44} ${y + h * 0.86}M${x + 6} ${y - 4}L${x + 4} ${y + h * 0.72}`, '#7f9bb0', 1, op(0.6)) + [[x - 11, y - 8], [x + w * 0.5, y - 7], [x + w + 11, y - 9]].map(q => c(q[0], q[1], 1.8, '#8a8f99')).join(''); },
  x1: (x, y, w, h, R, a) => { const k = gasto('#8e1f3a', a); return pano(x - 22, y - 6, 34, h + 92, k, k, -1, R, '#e0b34a') + pano(x + w - 12, y - 6, 34, h + 92, k, k, 1, R, '#e0b34a') + p(`M${x - 24} ${y - 16}H${x + w + 24}V${y}Q${x + w * 0.84} ${y + 20} ${x + w * 0.5} ${y + 2}Q${x + w * 0.16} ${y + 20} ${x - 24} ${y}Z`, esc(k, 0.12)) + st(`M${x + w + 24} ${y}Q${x + w * 0.84} ${y + 20} ${x + w * 0.5} ${y + 2}Q${x + w * 0.16} ${y + 20} ${x - 24} ${y}`, '#e0b34a', 2.6, ' stroke-dasharray="2 2.4"') + r(x - 26, y - 19, w + 52, 5, '#e0b34a', 2) + st(`M${x - 20} ${y + h * 0.7}Q${x - 6} ${y + h * 0.78} ${x + 10} ${y + h * 0.66}M${x + w - 10} ${y + h * 0.66}Q${x + w + 6} ${y + h * 0.78} ${x + w + 20} ${y + h * 0.7}`, '#e0b34a', 3); },
  x2: (x, y, w, h, R, a) => { const f = E.onca('#e6b46c', '#4a2a18', '#b9722f'); return varao(x - 18, w + 36, y - 11, '#d4a72c') + pano(x - 17, y - 10, 27, h + 60, f, '', -1, R) + pano(x + w - 10, y - 10, 27, h + 60, f, '', 1, R); },
  x3: (x, y, w, h, R, a) => { const cs = ['#ff5a4e', '#ffb627', '#ffe45c', '#3fbf6f', '#4d7cfe', '#8e5cf0']; let s = varao(x - 16, w + 32, y - 10, '#ffffff'); [[x - 15, -1], [x + w - 11, 1]].forEach(([X, q]) => cs.forEach((k, i) => { s += p(`M${n(X + i * 4.4)} ${y - 9}H${n(X + i * 4.4 + 4.6)}V${n(y + h + 26 + (i % 2) * 3)}H${n(X + i * 4.4)}Z`, k); })); return s; },
  k1: (x, y, w, h, R, a) => { const f = E.foguete('#4a5bb0'); return varao(x - 13, w + 26, y - 9, '#ffb627') + pano(x - 12, y - 8, 22, h + 22, f, '', -1, R) + pano(x + w - 10, y - 8, 22, h + 22, f, '', 1, R); },
  k2: (x, y, w, h, R, a) => { const f = E.lista('#fff6e2', '#ffb1a8', 9); return varao(x - 13, w + 26, y - 9, '#14a39a') + pano(x - 12, y - 8, 22, h + 20, f, '', -1, R, '#14a39a') + pano(x + w - 10, y - 8, 22, h + 20, f, '', 1, R, '#14a39a'); }
};

// ======================================================================
// SOFÁS — base em (0,0), 120 de largura, 58 de altura
// ======================================================================
const alm = (x, y, k, cor, f, rot = 0) => g(x, y, k, p('M-9 -9Q0 -7 9 -9Q7 0 9 9Q0 7 -9 9Q-7 0 -9 -9Z', f || cor) + st('M-7.4 7.4Q0 6 7.4 7.4', esc(cor, 0.3), 1, op(0.5)), rot);
const pe = (x, h, cor, w = 4) => p(`M${x - w / 2} ${-h}H${x + w / 2}L${x + w / 4} 0H${x - w / 4}Z`, cor);
const sofaBase = (o) => {
  const k = o.cor, f = o.f || k, e1 = esc(k, 0.16), e2 = esc(k, 0.32), l1 = cla(k, 0.22), q = o.q ?? 9, br = o.br ?? 15, ph = o.ph ?? 6, alt = o.alt ?? 58, as = o.as ?? 2;
  let s = '';
  s += (o.pes || [-50, 50]).map(x => pe(x, ph + 2, o.pc || '#5b3b22')).join('');
  // encosto
  s += r(-56, -alt, 112, alt - 16, f, q) + r(-56, -alt, 112, alt - 16, lg(0, -alt, 0, -16, [[0, l1, 0.55], [0.3, l1, 0], [0.7, '#23122e', 0], [1, '#23122e', 0.32]]), q);
  if (o.cap) for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) s += c(i * 19 + (j ? 9.5 : 0), -alt + 11 + j * 12, 1.4, e2) + st(`M${i * 19 + (j ? 9.5 : 0)} ${-alt + 11 + j * 12}q-5 5 -9.5 12M${i * 19 + (j ? 9.5 : 0)} ${-alt + 11 + j * 12}q5 5 9.5 12`, e1, 0.8, op(0.6));
  // assento
  s += r(-52, -24, 104, 24 - ph, f, 3) + r(-52, -24, 104, 24 - ph, '#23122e', 3, op(0.2));
  const aw = 98 / as; for (let i = 0; i < as; i++) { const x = -49 + i * aw; s += r(x + 0.6, -30, aw - 1.2, 12.5, f, 4.5) + r(x + 0.6, -30, aw - 1.2, 12.5, lg(0, -30, 0, -17, [[0, l1, 0.6], [0.5, l1, 0], [1, '#23122e', 0.25]]), 4.5); }
  if (o.enc) for (let i = 0; i < as; i++) { const x = -49 + i * aw; s += r(x + 1.4, -alt + 5, aw - 2.8, alt - 35, f, 6) + r(x + 1.4, -alt + 5, aw - 2.8, alt - 35, lg(0, -alt + 5, 0, -30, [[0, l1, 0.5], [0.5, l1, 0], [1, '#23122e', 0.22]]), 6); }
  // braços
  const ab = o.ab ?? 40; if (ab) [-1, 1].forEach(m => { const x = m < 0 ? -60 : 60 - br; s += r(x, -ab, br, ab - ph, f, o.aq ?? 6.5) + r(x, -ab, br, ab - ph, m > 0 ? lg(x, 0, x + br, 0, [[0, '#23122e', 0.12], [1, l1, 0.45]]) : lg(x, 0, x + br, 0, [[0, '#23122e', 0.3], [1, '#23122e', 0.08]]), o.aq ?? 6.5) + el(x + br / 2, -ab + 6, br / 2 - 1.6, 5, l1, op(m > 0 ? 0.55 : 0.28)); });
  return s;
};
const SOF = D.SOF = {
  d0: a => { const k = gasto('#b98d72', a); return sofaBase({ cor: k, enc: 1 }) + alm(-34, -34, 0.95, '#e9dcc3', null, -8); },
  d1: a => { const k = gasto('#7f93a8', a); return sofaBase({ cor: k, enc: 1 }) + alm(33, -34, 0.95, '#f3c66b', null, 8); },
  v1: a => { const f = E['crochê']('#d77c74', '#fff2df'); return sofaBase({ cor: '#b5655f', q: 12, br: 16 }) + p('M-52 -58H52Q56 -58 56 -52V-34Q42 -28 28 -34T0 -34T-28 -34T-56 -34V-52Q-56 -58 -52 -58Z', f) + st('M-56 -34Q-42 -28 -28 -34T0 -34T28 -34T56 -34', '#fff2df', 1.6) + r(-61, -42, 17, 13, f, 5) + r(44, -42, 17, 13, f, 5) + alm(0, -33, 1, '#fff2df', E['crochê']('#fff2df', '#d77c74'), 0); },
  v2: a => { const b = gasto('#e9d2b0', a), f = E.flor(b, '#c9574f', '#f2c14e', 1.15); return sofaBase({ cor: b, f, q: 14, br: 18, aq: 9, ph: 3, pc: '#7a4f2c', enc: 1 }) + st('M-54 -5H54', '#b98a4a', 3, ' stroke-dasharray="1.6 2.2"'); },
  v3: a => { const m = '#7a4a2a', f = pat(5, 5, r(0, 0, 5, 5, '#e8cf9c') + st('M0 0L5 5M5 0L0 5', '#b98f52', 0.8)); return [-46, 0, 46].map(x => pe(x, 26, m, 5)).join('') + p('M-50 -56Q-26 -66 0 -56Q26 -66 50 -56V-26H-50Z', m) + p('M-45 -53Q-24 -61 -3 -53V-30H-45ZM45 -53Q24 -61 3 -53V-30H45Z', f) + r(-52, -28, 104, 7, cla(m, 0.12), 3) + r(-48, -33, 96, 7, '#c9574f', 3.4) + r(-48, -33, 96, 2.4, '#fff', 1.4, op(0.25)) + st('M-52 -27Q-60 -40 -50 -46M52 -27Q60 -40 50 -46', m, 4); },
  m1: a => { const k = gasto('#a7adb5', a); return sofaBase({ cor: k, enc: 1, q: 5, aq: 4, br: 11, as: 3, ab: 36, ph: 8, pc: '#c79564', pes: [-52, 52] }) + alm(-32, -36, 0.9, '#f2b63d', null, -6) + alm(-20, -34, 0.8, '#3a4658', null, 10); },
  m2: a => { const k = gasto('#3d4a57', a); return sofaBase({ cor: k, q: 2, aq: 2, br: 8, as: 1, ab: 34, alt: 46, ph: 11, pc: '#c9c9cf', pes: [-55, -18, 18, 55] }) + r(20, -52, 22, 13, '#e9e6df', 3); },
  m3: a => { const ks = ['#e2725b', '#f0b35a', '#7fb3a6'].map(k => gasto(k, a)); return ks.map((k, i) => g(-39 + i * 39.5, (i === 1 ? -2 : 0), 1, r(-19, -50 + i * 3, 38, 34, k, 7) + r(-19, -50 + i * 3, 38, 12, '#fff', 6, op(0.16)) + r(-20, -28, 40, 26, k, 7) + r(-20, -14, 40, 12, '#23122e', 6, op(0.2)) + r(-18, -27, 36, 6, '#fff', 3, op(0.18)))).join('') + alm(39, -34, 0.9, '#fff2df', null, 12); },
  p1: a => { const m = '#c08d52', f = pat(8, 7, r(0, 0, 8, 7, '#d3a467') + st('M0 1.8H8M0 5.2H8', '#a8763f', 1.2) + st('M2 0V3.5M6 3.5V7', '#e6c28a', 1.6)); return pe(-50, 8, m) + pe(50, 8, m) + r(-57, -54, 114, 40, f, 14) + r(-60, -36, 14, 32, f, 7) + r(46, -36, 14, 32, f, 7) + r(-50, -20, 100, 14, f, 3) + r(-48, -30, 47, 12, '#f8f6ee', 5) + r(1, -30, 47, 12, '#f8f6ee', 5) + r(-48, -21, 96, 3, '#23122e', 1, op(0.15)) + alm(-32, -39, 1.05, '#2f8fc0', E.lista('#f8f6ee', '#2f8fc0', 6), -6) + alm(30, -39, 1.05, '#2f8fc0', null, 6); },
  p2: a => { const m = '#c79a66', t = (x, y, w, h) => r(x, y, w, h, m, 1) + r(x, y, w, 1.4, cla(m, 0.4)) + r(x, y + h - 1.2, w, 1.2, esc(m, 0.25)); return [-50, 0, 50].map(x => r(x - 6, -8, 12, 8, esc(m, 0.25))).join('') + t(-58, -14, 116, 6) + [-50, 0, 50].map(x => r(x - 6, -20, 12, 6, esc(m, 0.3))).join('') + t(-58, -25, 116, 6) + [-54, -30, 0, 30, 54].map(x => r(x - 4, -56, 8, 32, esc(m, 0.18))).join('') + t(-58, -56, 116, 8) + t(-58, -44, 116, 8) + r(-55, -34, 110, 10, '#3f9aa6', 4) + r(-55, -34, 110, 3.4, '#fff', 2, op(0.25)) + alm(-36, -42, 1, '#ffd36b', null, -8) + alm(-16, -41, 0.95, '#f5f1e4', E.lista('#f5f1e4', '#3f9aa6', 6), 6) + alm(36, -42, 1, '#ff8a6b', null, 8); },
  p3: a => { const cs = ['#ff5a4e', '#ffc83d', '#14a39a', '#fff2df']; let s = st('M-64 -92L-48 -60M64 -92L48 -60', '#e9dcc3', 2) + c(-64, -93, 3, '#6a6e78') + c(64, -93, 3, '#6a6e78') + [-46, -40, -34, 34, 40, 46].map(x => st(`M${x < 0 ? -56 : 56} -76L${x} -50`, '#e9dcc3', 0.9)).join(''); const id = clip('<path d="M-54 -56Q-40 -4 0 -4T54 -56Q30 -26 0 -26T-54 -56Z"/>'); s += p('M-54 -56Q-34 -30 0 -30T54 -56Q38 -36 30 -30Q0 -14 -30 -30Q-44 -40 -54 -56Z', '#b04a3e') + `<g${id}>` + Array.from({ length: 13 }, (_, i) => r(-60 + i * 9.4, -62, 9.6, 62, cs[i % 4])).join('') + r(-60, -30, 120, 30, '#23122e', 0, op(0.14)) + '</g>'; for (let i = 0; i < 17; i++) { const x = -40 + i * 5, y = -4 - Math.pow(Math.abs(x) / 54, 2) * 26 + 0.5; s += st(`M${x} ${n(y - 2)}v6`, '#fff2df', 1.2); } return s + alm(-20, -28, 0.9, '#fff2df', null, -20); },
  b1: a => { const k = gasto('#7a4329', a * 0.5); return sofaBase({ cor: k, q: 13, br: 19, aq: 9.5, cap: 1, ph: 6 }) + [-55, -47, 47, 55].map(x => [-14, -22, -30].map(y => c(x, y, 0.9, '#d4a95a')).join('')).join('') + st('M-30 -26l6 3l-2 3l5 1M18 -24l4 4l5 -1', cla(k, 0.4), 0.8, op(0.8)); },
  b2: a => { const k = gasto('#8a9a3b', a * 0.6); return sofaBase({ cor: k, q: 4, aq: 5, br: 10, as: 3, ab: 34, enc: 1, ph: 11, pc: '#6b4226', pes: [-53, 53] }) + [-33, 0, 33].map(x => c(x, -44, 1.5, esc(k, 0.35))).join('') + alm(30, -35, 0.95, '#e07b39', E.lista('#e07b39', '#f3c66b', 7), 8); },
  b3: a => { const k = '#2f6fb0', az = pat(10, 10, r(0, 0, 10, 10, k) + c(3, 3, 1, '#ffc83d') + c(8, 7, 1, '#ff5a4e') + st('M5 1l2 2', '#8ed3f0', 0.8)); return st('M-52 0V-22M52 0V-22M0 0V-22', '#8a8f99', 4) + r(-58, -26, 116, 8, '#5a5f66', 4) + [-1, 1].map(m => r(m * 29 - 27, -60, 54, 34, az, 9) + r(m * 29 - 27, -60, 54, 34, lg(0, -60, 0, -26, [[0, '#fff', 0.22], [1, '#23122e', 0.25]]), 9) + r(m * 29 - 28, -31, 56, 10, az, 5) + st(`M${m * 29 - 12} -61Q${m * 29} -70 ${m * 29 + 12} -61`, '#ffc83d', 3)).join('') + st('M58 -20V-92', '#ffc83d', 3) + r(54, -66, 8, 8, '#d0312d', 2) + tx(58, -60.4, 'PARE', 3, '#fff'); },
  x1: a => { const k = gasto('#e0243c', a * 0.6); return el(-34, -2, 7, 3, esc(k, 0.5)) + el(34, -2, 7, 3, esc(k, 0.5)) + p('M-60 -34Q-44 -66 -16 -60Q-6 -58 0 -52Q6 -58 16 -60Q44 -66 60 -34Q40 -30 0 -30T-60 -34Z', k) + p('M-60 -34Q-30 -26 0 -28T60 -34Q46 -2 0 -2T-60 -34Z', esc(k, 0.12)) + p('M-60 -34Q-30 -24 0 -26T60 -34Q30 -34 0 -36T-60 -34Z', esc(k, 0.42)) + p('M-46 -42Q-34 -57 -18 -54Q-34 -50 -46 -42Z', '#fff', op(0.42)) + p('M-30 -13Q0 -6 30 -14Q0 -2 -30 -13Z', '#fff', op(0.3)); },
  x2: a => { const f = E.onca('#e6b46c', '#4a2a18', '#b9722f'), o = '#d4a72c'; return [-50, -12, 26, 52].map(x => p(`M${x - 3} -14Q${x + 5} -6 ${x - 1} 0H${x + 4}Q${x + 8} -8 ${x + 4} -14Z`, o)).join('') + p('M-58 -14V-54Q-56 -66 -42 -62Q-32 -56 -36 -42Q-20 -34 0 -46Q20 -56 36 -34Q50 -30 58 -26V-14Z', f) + p('M-58 -24H58V-12H-58Z', f) + r(-58, -24, 116, 3, '#fff', 0, op(0.25)) + r(-60, -14, 120, 4.4, o, 2) + st('M-57 -54Q-56 -66 -42 -62Q-32 -56 -36 -42Q-20 -34 0 -46Q20 -56 36 -34Q50 -30 57 -26', o, 2.4) + g(-46, -30, 1, el(0, 0, 11, 5, '#8e1f3a') + el(0, -1.4, 9, 2.6, '#fff', op(0.2))); },
  x3: a => { const o = '#d4a72c', v = '#7b1fa2'; return [-52, 52].map(x => r(x - 5, -16, 10, 16, o, 2) + c(x, -2, 4, o)).join('') + p('M-54 -20V-66L-44 -76L-34 -66L-20 -82L0 -70L20 -82L34 -66L44 -76L54 -66V-20Z', o) + p('M-46 -22V-60Q-24 -70 0 -62Q24 -70 46 -60V-22Z', v) + Array.from({ length: 10 }, (_, i) => c(-36 + (i % 5) * 18, -52 + Math.floor(i / 5) * 13, 1.5, '#ffe08a')).join('') + r(-50, -32, 100, 14, v, 5) + r(-50, -32, 100, 4, '#fff', 2.4, op(0.25)) + r(-54, -20, 108, 6, o, 2) + r(-62, -44, 13, 32, o, 5) + r(49, -44, 13, 32, o, 5) + c(-55.5, -46, 5, o) + c(55.5, -46, 5, o) + c(0, -74, 4, '#e0243c') + c(-20, -83, 2.4, '#4d9cfe') + c(20, -83, 2.4, '#4d9cfe'); }
};
// estragos: g gato 1–3 · c cachorro · s suco · r remendo · b afundado
D.estrago = (dm, a, sd) => {
  let s = ''; const has = k => String(dm || '').includes(k), nv = +(String(dm || '').match(/g(\d)/) || [0, 0])[1];
  if (has('b') || a >= 16) s += el(-12, -25, 24, 4.6, '#23122e', op(0.24)) + st('M-34 -27Q-12 -19 10 -27', '#23122e', 1, op(0.3));
  if (has('s')) s += p('M12 -30q7 -4 13 0q6 2 4 7q-2 5 -9 4q-9 1 -10 -4q-1 -5 2 -7Z', '#7a2f55', op(0.4));
  if (has('r') || a >= 12) s += g(-30, -12, 1, r(-6, -5, 12, 10, '#e8a24a', 1) + st('M-7 -6L7 6', '#c47a2c', 0) + st('M-7.4 -4h3M-7.4 0h3M-7.4 4h3M4.6 -4h3M4.6 0h3M4.6 4h3M-4 -6.4v2.6M0 -6.4v2.6M4 -6.4v2.6M-4 3.8v2.6M0 3.8v2.6M4 3.8v2.6', '#fff2df', 0.8), -7);
  if (nv) { // o braço da direita é o preferido do gato
    const L1 = nv > 2 ? 11 : nv > 1 ? 8 : 5, R = rng(sd + 5); let a1 = '';
    for (let i = 0; i < L1; i++) { const x = 46 + i * (13 / L1), y = -36 + R() * 5; a1 += `M${n(x)} ${n(y)}q${n(R() * 2 - 1)} ${n(8 + R() * 6)} ${n(R() * 2.4 - 1.2)} ${n(16 + R() * 8)}`; }
    s += st(a1, '#fff2df', 0.9, op(0.85)) + st(a1, '#23122e', 0.4, op(0.35) + ' transform="translate(.8 .3)"');
    if (nv > 1) s += p('M47 -20q-3 5 1 8q-4 3 2 6q5 1 7 -2q5 0 4 -5q3 -5 -3 -7q-6 -4 -11 0Z', '#fdf7ea') + st('M49 -15q3 2 5 -1M51 -10q3 1 5 -2', '#d9cbb0', 0.9);
    if (nv > 2) s += p('M-60 -30q4 6 0 11q5 2 3 8l-4 1Z', '#fdf7ea') + st('M52 -6q-3 4 -8 4M56 -5q4 4 8 3M48 -8q-6 6 -10 5', '#fff2df', 1) + el(66, -1.2, 5, 2.2, '#fdf7ea') + el(40, -0.6, 4, 1.8, '#fdf7ea');
  }
  if (has('c')) s += p('M-60 -8q5 1 6 4q3 0 3 4h-9Z', '#fdf7ea') + st('M-56 -7q-6 2 -8 6', '#fff2df', 1);
  return s;
};

// ======================================================================
// CAMA — de lado, base em (0,0), 124 de largura; cabeceira à esquerda
// ======================================================================
const roupa = { // roupa de cama
  d0: () => ({ k: '#8fb4d9' }), d1: () => ({ k: '#e8a7a0' }),
  v1: () => ({ k: '#e6c79c', f: E.retalho(['#e79a92', '#f2c97d', '#8fb9a8', '#f7ead2', '#7fa3c7', '#d77c74', '#f2c97d', '#b5a0cf', '#8fb9a8']) }),
  v2: () => ({ k: '#efa9b8', f: pat(10, 10, r(0, 0, 10, 10, '#efa9b8') + c(2.5, 2.5, 1.6, '#f8cbd5') + c(7.5, 7.5, 1.6, '#f8cbd5')) }),
  m1: () => ({ k: '#b7bbc2' }), m2: () => ({ k: '#eae6dd', b: '#c9674a' }),
  p1: () => ({ k: '#9fd3df', f: E.barco('#9fd3df') }),
  b1: () => ({ k: '#38508a', b: '#e9e6df' }), b2: () => ({ k: '#c96a4a', f: E.xadrez('#d98b62', '#7c3a2c', 12) }),
  x1: () => ({ k: '#7a2f9e', br: 1 }), x2: () => ({ k: '#e6b46c', f: E.onca('#e6b46c', '#4a2a18', '#b9722f') }),
  k1: () => ({ k: '#3c4c9c', f: E.foguete('#3c4c9c') }), k2: () => ({ k: '#bfe3a4', f: E.dino('#bfe3a4', '#3f9a58') }), k3: () => ({ k: '#d9c8f5', f: E.uni('#d9c8f5') }),
  time: o => ({ k: (o && o[0]) || '#1f8a4c', f: E.lista((o && o[0]) || '#1f8a4c', (o && o[1]) || '#ffffff', 16) })
};
D.CAM = roupa;
D.cama = (id, o = {}) => {
  const q = (roupa[id] || roupa.d0)(o.time), m = o.mad || '#b07b4b', f = q.f || gasto(q.k, o.a || 0), t = o.w || 1; let s = '';
  s += r(-62, -50, 8, 50, m, 3) + r(-62, -50, 8, 3, cla(m, 0.4), 1.5) + r(56, -30, 7, 30, m, 3) + r(-58, -17, 118, 9, esc(m, 0.12), 1);
  if (o.grade) s += st('M-20 -26V-42H26V-26M-8 -42V-26M4 -42V-26M15 -42V-26', '#c9ced6', 2.2);
  s += r(-55, -28, 112, 13, '#fbf7ee', 4) + r(-55, -19, 112, 4, '#23122e', 2, op(0.12));
  s += p('M-50 -29Q-50 -39 -38 -39Q-24 -40 -23 -30Q-24 -26 -36 -26Q-50 -26 -50 -29Z', '#ffffff') + st('M-46 -31Q-36 -28 -27 -32', '#d5dbe2', 1.2);
  s += p('M-20 -31Q10 -37 40 -33Q58 -32 58 -26V-8Q46 -4 34 -8T8 -8T-16 -9Q-22 -18 -20 -31Z', f) + p('M-20 -31Q10 -37 40 -33Q58 -32 58 -26V-8Q46 -4 34 -8T8 -8T-16 -9Q-22 -18 -20 -31Z', lg(0, -36, 0, -4, [[0, '#fff', q.br ? 0.55 : 0.26], [0.4, '#fff', 0], [0.7, '#23122e', 0.04], [1, '#23122e', 0.26]]));
  s += p('M-20 -31Q-8 -34 -4 -34Q-8 -22 -2 -8Q-8 -7 -16 -9Q-22 -18 -20 -31Z', q.b || '#fbf7ee') + st('M12 -33Q8 -20 14 -8M34 -32Q38 -20 32 -8', '#23122e', 1, op(0.12));
  if (o.baguncada) s += p('M22 -36Q34 -46 46 -36Q56 -36 54 -30Q38 -26 22 -31Z', cla(gasto(q.k, 0), 0.12)) + p('M-14 -14Q-22 -4 -12 0Q-2 2 4 -4L8 -9Z', f);
  return s;
};

// ======================================================================
// TAPETES — em perspectiva no chão; cx, y0 fundo, y1 frente, u meia-largura
// ======================================================================
const tapQ = (L, u0, u1, y0, y1, k0, k1, v0, v1) => { const X = (k, y) => xf(L, u0 + (u1 - u0) * k, y), Y = v => y0 + (y1 - y0) * v; return `M${n(X(k0, Y(v0)))} ${n(Y(v0))}L${n(X(k1, Y(v0)))} ${n(Y(v0))}L${n(X(k1, Y(v1)))} ${n(Y(v1))}L${n(X(k0, Y(v1)))} ${n(Y(v1))}Z`; };
const TAP = D.TAP = {
  d0: { f: (L, T, a) => p(T(0, 1, 0, 1), gasto('#c9a98a', a)) + p(T(0.04, 0.96, 0.1, 0.9), gasto('#dcc3a5', a)) },
  v1: { red: 1, f: (L, T, a, e) => [['#d77c74', 1], ['#fff2df', 0.86], ['#8fb9a8', 0.72], ['#fff2df', 0.56], ['#f2c97d', 0.42], ['#d77c74', 0.24]].map(([k, q]) => e(q, gasto(k, a))).join('') + e(1.03, 'none', ` stroke="#fff2df" stroke-width="2.4" stroke-dasharray="3 3"`) },
  v2: { f: (L, T, a) => { let s = p(T(0, 1, 0, 1), gasto('#8e2f35', a)) + p(T(0.03, 0.97, 0.07, 0.93), gasto('#e0b878', a)) + p(T(0.06, 0.94, 0.14, 0.86), gasto('#7a2430', a)) + p(T(0.12, 0.88, 0.25, 0.75), gasto('#32466e', a)); for (let i = 0; i < 7; i++) s += p(T(0.15 + i * 0.105, 0.21 + i * 0.105, 0.42, 0.58), gasto(i % 2 ? '#e0b878' : '#c9574f', a)); for (let i = 0; i < 16; i++) s += p(T(0.07 + i * 0.054, 0.09 + i * 0.054, 0.17, 0.22) + T(0.07 + i * 0.054, 0.09 + i * 0.054, 0.79, 0.84), '#f3dcb0'); return s; }, fr: 1 },
  m1: { f: (L, T, a) => p(T(0, 1, 0, 1), gasto('#ece7dd', a)) + p(T(0, 0.34, 0, 0.55) + T(0.62, 1, 0.5, 1), gasto('#c9674a', a)) + p(T(0.3, 0.68, 0.3, 0.78), gasto('#33424f', a)) + p(T(0.1, 0.4, 0.7, 1), gasto('#efb64c', a)) },
  m2: { red: 0, f: (L, T, a) => p(T(0, 1, 0, 1), gasto('#efe6d6', a * 1.6)), fel: 1 },
  p1: { f: (L, T, a) => { const f = pat(6, 5, r(0, 0, 6, 5, '#d9bd86') + st('M0 1.2H6M0 3.8H6', '#bd9d62', 1)); return p(T(0, 1, 0, 1), f) + p(T(0, 0.035, 0, 1) + T(0.965, 1, 0, 1), '#4f7f8c'); } },
  p2: { f: (L, T, a) => p(T(0, 1, 0, 1), '#f7f5ec') + p([0, 1, 2, 3, 4].map(i => T(0, 1, i * 0.21 + 0.04, i * 0.21 + 0.13)).join(''), gasto('#2f7fae', a)), fr: 1 },
  b1: { f: (L, T, a) => { const cs = ['#c96a4a', '#e0b04e', '#5f8f8a', '#b5709b', '#7f93a8', '#d9a07a']; let s = ''; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) s += p(T(i / 6, (i + 1) / 6, j / 3, (j + 1) / 3), gasto(cs[(i * 2 + j * 5) % 6], a)); return s; } },
  b2: { boi: 1 },
  x1: { zeb: 1 },
  x2: { red: 1, f: (L, T, a, e) => e(1, '#d4a72c') + e(0.9, '#3a1c4a') + e(0.8, '#d4a72c') + e(0.76, '#6d1f3a') + e(0.4, '#d4a72c') + e(0.34, '#3a1c4a') },
  x3: { f: (L, T, a) => p(T(0, 1, 0, 1), '#5a2a86') + p(T(0.03, 0.97, 0.06, 0.94), '#e0b34a') + p(T(0.05, 0.95, 0.12, 0.88), '#7b2f9e') + p([0, 1, 2, 3, 4].map(i => T(0.14 + i * 0.16, 0.24 + i * 0.16, 0.34, 0.66)).join(''), '#36c5c0') + p([0, 1, 2, 3, 4].map(i => T(0.165 + i * 0.16, 0.215 + i * 0.16, 0.42, 0.58)).join(''), '#ffe08a'), voa: 1, fr: 1 },
  k1: { f: (L, T, a) => p(T(0, 1, 0, 1), '#7cc46a') + p(T(0.06, 0.94, 0.12, 0.34) + T(0.06, 0.94, 0.68, 0.9) + T(0.06, 0.16, 0.12, 0.9) + T(0.84, 0.94, 0.12, 0.9) + T(0.46, 0.56, 0.12, 0.9), '#6b7078') + p([0, 1, 2, 3, 4, 5, 6, 7].map(i => T(0.18 + i * 0.09, 0.22 + i * 0.09, 0.215, 0.245) + T(0.18 + i * 0.09, 0.22 + i * 0.09, 0.775, 0.805)).join(''), '#fff') + p(T(0.24, 0.38, 0.42, 0.6), '#5bc0eb') + p(T(0.64, 0.74, 0.42, 0.6), '#ff8a6b') },
  k2: { nuv: 1 },
  time: { f: (L, T, a, e, o) => p(T(0, 1, 0, 1), (o && o[0]) || '#1f8a4c') + p([0, 1, 2, 3].map(i => T(0.08 + i * 0.25, 0.17 + i * 0.25, 0, 1)).join(''), (o && o[1]) || '#ffffff') + p(T(0.36, 0.64, 0.22, 0.78), '#fff') + p(T(0.4, 0.6, 0.3, 0.7), (o && o[0]) || '#1f8a4c') }
};
D.tapete = (id, L, o = {}) => {
  const d = TAP[id] || TAP.d0, cx = o.cx ?? 196, y0 = o.y0 ?? 222, y1 = o.y1 ?? 284, hw = o.hw ?? 96, a = o.a || 0; let s = '';
  const uc = (cx - 180) / 180, u0 = uc - hw / 180 * 0.86, u1 = uc + hw / 180 * 0.86, T = (k0, k1, v0, v1) => tapQ(L, u0, u1, y0, y1, k0, k1, v0, v1), my = (y0 + y1) / 2 - 1, ry = (y1 - y0) / 2, e = (q, f, ex = '') => el(cx, my, hw * q, ry * q, f, ex);
  if (d.boi) return el(cx, my + 1.5, hw * 0.96, ry * 0.96, '#23122e', op(0.14)) + g(cx, my, [hw / 100, ry / 32], p('M-60 -26Q-34 -20 -10 -24Q0 -32 12 -24Q40 -20 62 -27Q70 -20 60 -13Q66 0 62 12Q74 20 64 28Q44 20 14 25Q0 30 -14 25Q-44 21 -66 28Q-74 20 -62 12Q-66 0 -61 -13Q-70 -20 -60 -26Z', '#f6efe2') + p('M-48 -16Q-30 -22 -20 -10Q-24 2 -40 0Q-54 -4 -48 -16ZM8 -14Q26 -20 40 -10Q48 2 34 8Q14 8 6 0Q0 -8 8 -14ZM-34 10Q-18 6 -10 14Q-14 22 -28 20Q-40 18 -34 10ZM46 12q10 -2 12 6q-8 6 -14 0Z', '#5b3524'));
  if (d.zeb) return el(cx, my + 1.5, hw * 0.96, ry * 0.96, '#23122e', op(0.14)) + g(cx, my, [hw / 100, ry / 32], p('M-60 -26Q-34 -20 -10 -24Q0 -32 12 -24Q40 -20 62 -27Q70 -20 60 -13Q66 0 62 12Q74 20 64 28Q44 20 14 25Q0 30 -14 25Q-44 21 -66 28Q-74 20 -62 12Q-66 0 -61 -13Q-70 -20 -60 -26Z', '#fbf6ea') + p('M-50 -20Q-44 0 -52 20L-46 22Q-38 0 -44 -21ZM-34 -21Q-26 0 -36 23L-29 23Q-18 0 -28 -21ZM-16 -22Q-8 0 -17 24L-9 24Q0 0 -8 -24ZM4 -27Q10 0 2 26L9 26Q18 0 11 -24ZM22 -22Q30 0 20 23L27 22Q38 0 29 -21ZM40 -21Q48 0 38 22L45 22Q56 0 47 -22Z', '#26202e'));
  if (d.nuv) return el(cx, my + 2, hw, ry * 1.04, '#23122e', op(0.12)) + [[-0.62, 0.1, 0.36], [-0.25, -0.24, 0.46], [0.22, -0.2, 0.5], [0.62, 0.08, 0.36], [0, 0.24, 0.62], [-0.38, 0.3, 0.4], [0.4, 0.3, 0.4]].map(([x, y, q]) => el(cx + x * hw, my + y * ry, hw * q, ry * q * 1.25, '#f7fbff')).join('') + el(cx - hw * 0.1, my - ry * 0.2, hw * 0.4, ry * 0.4, '#fff') + st(`M${cx - hw * 0.2} ${my + 2}q3 3 6 0M${cx + hw * 0.08} ${my + 2}q3 3 6 0M${cx - 5} ${my + 7}q3 3 7 0`, '#8fb4d9', 1.6);
  if (d.red) { s += el(cx, my + 2, hw * 1.02, ry * 1.04, '#23122e', op(0.15)) + d.f(L, T, a, e, o.time); }
  else {
    const lift = d.voa ? 7 : 0;
    s += `<g transform="translate(0 ${lift ? 4 : 1.6})">${p(T(0, 1, 0, 1), '#23122e', op(lift ? 0.26 : 0.18))}</g>`; if (lift) s += `<g transform="translate(0 ${-lift})">`;
    s += d.f(L, T, a, e, o.time);
    if (d.fr) for (let i = 0; i < 12; i++) { const y = y0 + (y1 - y0) * (i + 0.5) / 12; s += st(`M${n(xf(L, u0, y))} ${n(y)}h-5M${n(xf(L, u1, y))} ${n(y)}h5`, '#f3e6c8', 1.3); }
    if (d.fel) { const R = rng(77); let q = '', q2 = ''; for (let i = 0; i < 70; i++) { const y = y0 + 2 + R() * (y1 - y0 - 3), x = xf(L, u0 + (u1 - u0) * (0.02 + R() * 0.96), y); (R() < 0.5 ? (q += `M${n(x)} ${n(y)}q1.6 -3 3.4 -.6`) : (q2 += `M${n(x)} ${n(y)}q-1.6 -3 -3.4 -.6`)); } s += st(q, '#fffaf0', 1.6) + st(q2, '#d9cbb0', 1.4); }
    if (lift) s += '</g>';
  }
  if (String(o.dm || '').includes('c')) { const x = xf(L, u1, y1); s += p(`M${n(x + 4)} ${n(y1 + 2)}q-6 -3 -8 -9q-4 3 -9 0q-3 5 -9 5l2 7Z`, o.chao || '#a9764a') + st(`M${n(x - 8)} ${n(y1 - 8)}l4 5M${n(x - 16)} ${n(y1 - 4)}l3 4`, '#f3e6c8', 1.2); }
  if (String(o.dm || '').includes('s')) s += el(cx - hw * 0.4, my + ry * 0.35, 13, 4.4, '#7a2f55', op(0.32)) + el(cx - hw * 0.4 + 12, my + ry * 0.35 + 3, 4, 1.6, '#7a2f55', op(0.32));
  return s;
};

// ======================================================================
// LUMINÁRIAS — t: 'c' chão (base em 0,0) · 't' teto (0,0 no teto) · 'm' mesa (vai em cima de um banquinho)
// q: ponto da luz em relação à origem · k: cor da luz
// ======================================================================
const LUZ = D.LUZ = {
  d0: { t: 'c', q: [0, -92], k: '#ffd98a', f: () => el(0, -1, 11, 3, '#5a5460') + r(-1.2, -84, 2.4, 83, '#6d6675') + p('M-13 -82L-8 -104H8L13 -82Z', '#f3e3bd') + p('M-13 -82L-8 -104H-1L-3 -82Z', '#fff', op(0.35)) },
  v1: { t: 'm', q: [0, -28], k: '#ffc06b', f: () => el(0, -1, 7, 2.4, '#8a5a2e') + p('M-3 -2Q-6 -8 -2.4 -13Q-1.4 -16 -1.6 -19H1.6Q1.4 -16 2.4 -13Q6 -8 3 -2Z', '#c98a4a') + p('M-15 -18Q-12 -34 -7 -36H7Q12 -34 15 -18Z', '#d9786f') + p('M-15 -18Q-12 -34 -7 -36H-3Q-7 -30 -7 -18Z', '#fff', op(0.22)) + st('M-15 -17H15', '#f3d08a', 2) + Array.from({ length: 11 }, (_, i) => st(`M${-14 + i * 2.8} -16v5`, '#f3d08a', 1.1)).join('') },
  v2: { t: 't', q: [0, 30], k: '#ffd98a', f: () => st('M0 0V16', '#d4a72c', 1.6) + el(0, 1, 6, 2.6, '#d4a72c') + el(0, 24, 22, 5, '#e9d6a0') + [-18, -9, 0, 9, 18].map(x => p(`M${x - 5} 24Q${x} 40 ${x + 5} 24Z`, '#fff4d6') + p(`M${x - 3} 25Q${x - 1} 34 ${x} 25Z`, '#fff')).join('') + [-22, -13, -4, 4, 13, 22].map(x => st(`M${x} 26v10`, '#bfe3ee', 1.2, ' stroke-dasharray="1.6 1.4"')).join('') },
  m1: { t: 'c', q: [-34, -92], k: '#ffe2ad', f: () => el(6, -2, 13, 4, '#d8d8dc') + el(6, -4, 13, 4, '#efeff2') + st('M8 -4V-70Q6 -112 -20 -112Q-33 -112 -34 -100', '#3a3643', 2.4) + p('M-46 -92Q-44 -104 -34 -104T-22 -92Z', '#3a3643') + el(-34, -92, 12, 2.6, '#ffe9b8') },
  m2: { t: 't', q: [0, 46], k: '#ffbd6b', f: () => [[-14, 34], [0, 48], [14, 40]].map(([x, h]) => st(`M${x / 3} 0L${x} ${h - 10}`, '#26232f', 1) + r(x - 2, h - 11, 4, 5, '#b98a4a', 1) + el(x, h, 5, 6.4, '#ffe3ae') + st(`M${x - 2} ${h - 3}q2 7 4 0`, '#ff9d2e', 1)).join('') + r(-7, -1, 14, 3, '#26232f', 1) },
  p1: { t: 'm', q: [0, -24], k: '#ffd98a', f: () => el(0, -1, 7, 2.4, '#b98f52') + r(-3, -15, 6, 14, '#e8d3a4', 2) + st('M-3 -12H3M-3 -9H3M-3 -6H3M-3 -3H3', '#b98f52', 1) + p('M-13 -15L-9 -32H9L13 -15Z', '#f7f3e6') + st('M-12 -19H12M-11 -23H11M-10 -27H10', '#e0d3b0', 1) },
  p2: { t: 'c', q: [0, -30], k: '#ffc873', f: () => r(-12, -4, 24, 4, '#f4f6f4', 1) + r(-11, -38, 22, 34, '#fff6dd') + st('M-11 -4V-38M11 -4V-38M0 -4V-38M-11 -21H11', '#f4f6f4', 2.4) + p('M-14 -38L-7 -47H7L14 -38Z', '#f4f6f4') + st('M-5 -47Q0 -58 5 -47', '#c9ced6', 1.8) + r(-3.4, -20, 6.8, 14, '#fbf3e2', 1) + p('M0 -30Q4 -24 0 -20Q-4 -24 0 -30Z', '#ff9d2e') },
  b1: { t: 'm', q: [0, -22], k: '#ff7ab8', f: () => p('M-8 0L-5 -10H5L8 0Z', '#b9bdc4') + p('M-5 -10L-8 -26Q-6 -36 -4 -40H4Q6 -36 8 -26L5 -10Z', '#ff9ec4') + p('M-4 -40L-2.4 -46H2.4L4 -40Z', '#b9bdc4') + c(-1, -17, 3.4, '#ff3d7f') + el(2, -26, 3, 4.4, '#ff3d7f') + c(-2, -34, 2, '#ff3d7f') + p('M-6 -27Q-5 -34 -3.4 -38L-4 -14Z', '#fff', op(0.4)) },
  b2: { t: 'm', q: [0, -30], k: '#ffd98a', f: () => p('M-10 0Q-13 -12 -4 -17V-22H4V-17Q13 -12 10 0Z', '#4f9a6a', op(0.86)) + p('M-8 -3Q-10 -11 -5 -14L-6 -2Z', '#fff', op(0.4)) + p('M-13 -22L-8 -38H8L13 -22Z', '#e9d3a4') + st('M-12 -26H12', '#b5453a', 1.6) },
  b3: { t: 'c', q: [0, -62], k: '#ffd25c', f: () => r(-1.6, -44, 3.2, 44, '#5a5f66') + el(0, -1, 10, 3, '#3d4048') + r(-9, -82, 18, 40, '#2b2f36', 3.4) + c(0, -74, 5, '#d0312d') + c(0, -62, 5.4, '#ffd23f') + c(0, -50, 5, '#2a7d46') + st('M-7 -79Q0 -83 7 -79M-7 -67Q0 -71 7 -67M-7 -55Q0 -59 7 -55', '#16181d', 1.8) + c(0, -62, 8, '#ffd23f', op(0.3)) },
  x1: { t: 't', q: [0, 34], k: '#ffe2ad', f: () => st('M0 0V14', '#d4a72c', 2) + el(0, 1.4, 8, 3, '#d4a72c') + st('M-30 26Q-26 38 0 36T30 26M-18 22Q-14 34 0 32T18 22', '#d4a72c', 2.4) + [-30, -18, 18, 30, 0].map(x => r(x - 1.6, x === 0 ? 12 : 14, 3.2, 10, '#fff8e6') + p(`M${x} ${x === 0 ? 5 : 7}q2.6 4 0 7q-2.6 -3 0 -7Z`, '#ffb627')).join('') + Array.from({ length: 15 }, (_, i) => { const x = -28 + i * 4, y = 36 - Math.abs(x) * 0.22; return st(`M${x} ${n(y)}v${7 + (i % 3) * 3}`, '#cfe9f5', 0.8) + p(`M${x} ${n(y + 6 + (i % 3) * 3)}l1.8 3l-1.8 3l-1.8 -3Z`, '#e8f7ff'); }).join('') + c(0, 46, 3.4, '#e8f7ff') },
  x2: { t: 'p', q: [0, 0], k: '#ff6fa8', f: () => g(0, 0, 1, st('M-4 24V6M2 24V8Q2 3 -3 3Q-14 2 -13 -7Q-9 -13 -1 -9Q6 -5 9 -12Q10 -22 3 -24Q-3 -25 -4 -20L-7 -17', '#ffb3d1', 4.4, op(0.4)) + st('M-4 24V6M2 24V8Q2 3 -3 3Q-14 2 -13 -7Q-9 -13 -1 -9Q6 -5 9 -12Q10 -22 3 -24Q-3 -25 -4 -20L-7 -17', '#ff4f93', 2.2) + st('M-13 -7Q-6 0 2 -4', '#ff4f93', 1.8) + st('M-14 26H12', '#5be0e6', 1.8)) },
  x3: { t: 't', q: [0, 30], k: '#c9b3ff', f: () => st('M0 0V16', '#8a8f99', 1.2) + c(0, 29, 13, '#aab3c9') + Array.from({ length: 5 }, (_, i) => Array.from({ length: 6 }, (_, j) => { const y = 19 + i * 4.6, w = Math.sqrt(Math.max(0, 169 - (y + 2 - 29) ** 2)), x = -w + j * w / 3; return r(x + 0.4, y, Math.max(0.6, w / 3 - 0.9), 3.7, ['#e9efff', '#c5a8ff', '#ff9ed2', '#9ee6ff', '#ffe08a', '#dfe6f7'][(i * 2 + j) % 6], 0.4); }).join('')).join('') + c(-4, 24, 2.4, '#fff') },
  k1: { t: 'm', q: [0, -15], k: '#ffeaa0', f: () => el(0, -1, 9, 2.4, '#c79564') + r(-1.4, -5, 2.8, 5, '#c79564') + c(0, -16, 12, '#fff3c4') + c(-4, -19, 2.6, '#ecd894') + c(4, -12, 2, '#ecd894') + c(3, -21, 1.5, '#ecd894') + st('M-4 -13q2 2 4 0', '#c9a94f', 1) },
  k2: { t: 'm', q: [0, -18], k: '#ffb0a0', f: () => p('M-6 0Q-5 -8 -4 -13H4Q5 -8 6 0Z', '#fff6e2') + p('M-15 -12Q-13 -29 0 -29T15 -12Q0 -8 -15 -12Z', '#ff5a4e') + c(-6, -19, 2.6, '#fff') + c(4, -23, 2.2, '#fff') + c(9, -15.6, 1.8, '#fff') + r(-1.6, -6, 3.2, 6, '#c79564', 1.4) + c(-3, -9, 0.6, '#1e1b2e') + c(3, -9, 0.6, '#1e1b2e') },
  bulbo: { t: 't', q: [0, 26], k: '#ffe08a', f: () => st('M0 0Q3 10 0 18', '#3a3643', 1.4) + r(-2.4, 17, 4.8, 5, '#8a8f99', 1) + el(0, 27, 5, 6, '#fff0b8') }
};

// ======================================================================
// PLANTAS — base em (0,0). a = anos que ela tem: cresce até onde a parede deixa
// ======================================================================
const vaso = (w, h, k, tp) => { const e1 = esc(k, 0.22); return tp === 'red' ? p(`M${-w / 2} ${-h}H${w / 2}Q${w * 0.56} ${-h * 0.2} ${w * 0.26} 0H${-w * 0.26}Q${-w * 0.56} ${-h * 0.2} ${-w / 2} ${-h}Z`, k) + p(`M${-w / 2} ${-h}H${-w * 0.1}Q${-w * 0.2} ${-h * 0.3} ${-w * 0.1} 0H${-w * 0.26}Q${-w * 0.56} ${-h * 0.2} ${-w / 2} ${-h}Z`, e1, op(0.45)) : p(`M${-w / 2} ${-h}H${w / 2}L${w * 0.36} 0H${-w * 0.36}Z`, k) + p(`M${-w / 2} ${-h}H${-w * 0.12}L${-w * 0.1} 0H${-w * 0.36}Z`, e1, op(0.45)) + r(-w / 2 - 1.4, -h - 1, w + 2.8, h * 0.2 + 1.4, cla(k, 0.16), 1.2); };
const folhaL = (x, y, len, ang, w, k) => g(x, y, 1, p(`M0 0Q${w} ${-len * 0.5} 0 ${-len}Q${-w} ${-len * 0.5} 0 0Z`, k) + st(`M0 -1V${-len * 0.86}`, esc(k, 0.2), 0.7, op(0.7)), ang);
const V1 = ['#2f7a41', '#44984b', '#6bbb5a'];
const PLA = D.PLA = {
  d0: a => vaso(20, 18, '#c8704a') + [[-34, 34], [-14, 42], [8, 44], [28, 36], [48, 26]].map(([q, l], i) => folhaL(0, -17, l + Math.min(14, a), q, 7, V1[i % 3])).join(''),
  v1: a => { const l = Math.min(1, 0.42 + a * 0.06); let s = ''; const R = rng(5); for (let i = 0; i < 17; i++) { const x = -26 + i * 3.3, len = (26 + R() * 34) * l; let d = '', f = ''; const X = x * 1.05, m = `M${n(x * 0.3)} -92Q${n(x * 0.9)} -98 ${n(X)} ${n(-84 + len * 0.3)}T${n(X * 1.08)} ${n(-84 + len)}`; d += st(m, V1[i % 3], 1.6); for (let q = 0.1; q < 1; q += 0.13) { const yy = -84 + len * q; f += `M${n(X * (1 + q * 0.06))} ${n(yy)}l-4 2.4M${n(X * (1 + q * 0.06))} ${n(yy)}l4 2.4`; } s += d + st(f, V1[(i + 1) % 3], 1.8); } return st('M0 -130L-10 -92M0 -130L10 -92', '#d9c08c', 1) + p('M-12 -94H12L8 -80H-8Z', '#c8704a') + s; },
  v2: a => vaso(18, 14, '#b56a8f', 'red') + [[-50, 13], [-20, 16], [14, 16], [46, 13]].map(([q, l], i) => folhaL(0, -13, l, q, 7, '#4b8a55')).join('') + [[-7, -25], [0, -29], [7, -24], [-3, -21], [4, -20]].map(q => flor(q[0], q[1], 4, '#8e5cf0', '#ffe08a')).join('') + g(20, 0, 1, vaso(14, 15, '#6f8fa8') + [[-12, 44], [2, 52], [14, 42]].map(([q, l]) => p('', '') + g(0, -14, 1, p(`M-2.6 0L-2 ${-l * 0.7}L0 ${-l}L2.4 ${-l * 0.7}L2.6 0Z`, '#3f7f4b') + st(`M-2.4 -8l4 -2M-2.2 -16l4 -2M-2 -24l4 -2M-1.8 -32l3 -1.6`, '#b9d67f', 0.8), q)).join('')),
  v3: a => vaso(22, 18, '#8a5a3a') + [[-46, 30], [-24, 40], [0, 46], [24, 40], [46, 30], [-10, 28], [12, 28]].map(([q, l]) => g(0, -17, 1, p(`M0 0Q11 ${-l * 0.5} 0 ${-l}Q-11 ${-l * 0.5} 0 0Z`, '#3f8a4b') + p(`M0 ${-l * 0.12}Q5 ${-l * 0.5} 0 ${-l * 0.86}Q-5 ${-l * 0.5} 0 ${-l * 0.12}Z`, '#d9e8a8', op(0.85)), q)).join(''),
  m1: a => { const L1 = Math.min(7, 4 + Math.floor(a / 3)), F = (x, y, q, k) => g(x, y, k, p('M0 0Q-15 -3 -16 -16Q-15 -30 0 -32Q15 -30 16 -16Q15 -3 0 0Z', V1[1]) + st('M0 0V-28', cla(V1[1], 0.35), 1) + p('M-16 -12L-6 -9L-16 -17ZM-15 -22L-5 -17L-12 -27ZM16 -12L6 -9L16 -17ZM15 -22L5 -17L12 -27Z', '#ffffff', op(0.001)) + st('M-15.6 -14L-6 -10M-13 -24L-5 -18M15.6 -14L6 -10M13 -24L5 -18', '#1e4d2b', 2.2), q); return vaso(24, 22, '#efece4') + [[-20, -52, -36, 0.86], [18, -56, 30, 0.9], [-4, -72, -6, 1], [27, -32, 62, 0.72], [-28, -30, -66, 0.72], [10, -88, 14, 0.86], [-18, -84, -22, 0.8]].slice(0, L1).map(([x, y, q, k]) => st(`M0 -20Q${x * 0.3} ${y * 0.6} ${x} ${y}`, '#3b7a45', 1.8) + F(x, y + 6, q, k)).join(''); },
  m2: a => [[-13, '#d9d3c7'], [0, '#e2725b'], [13, '#7fb3a6']].map(([x, k], i) => g(x, 0, 1, vaso(11, 9, k) + (i === 1 ? [0, 60, 120, 180, 240, 300].map(q => g(0, -12, 1, p('M0 0Q3 -3 0 -7Q-3 -3 0 0Z', '#8fc3a0'), q)).join('') + c(0, -12, 1.8, '#c9e6c9') : i ? [-24, 0, 24].map(q => g(0, -8, 1, p('M-2 0V-9Q0 -13 2 -9V0Z', '#7fae6a'), q)).join('') : p('M-5 -9Q-3 -14 -1 -10Q1 -15 5 -9Z', a > 2 ? '#b39a6a' : '#7fae6a')))).join(''),
  p1: a => { const h = Math.min(92, 48 + a * 4); let s = vaso(24, 20, '#e8d3a4'); s += st(`M0 -18Q6 ${-h * 0.6} 1 ${-h}`, '#a67845', 6) + st(Array.from({ length: Math.floor(h / 9) }, (_, i) => `M${n(1 + Math.sin(i / 3) * 2)} ${-22 - i * 8}h5`).join(''), '#8a5f33', 1); return s + [[-78, 34], [-40, 38], [-8, 32], [30, 36], [70, 34], [110, 26], [-115, 26]].map(([q, l], i) => g(1, -h, 1, p(`M0 0Q8 ${-l * 0.6} 2 ${-l}Q-4 ${-l * 0.5} 0 0Z`, V1[i % 3]) + st(`M1 -4L1.6 ${-l * 0.9}`, cla(V1[i % 3], 0.3), 0.7), q)).join('') + c(-3, -h + 3, 3.2, '#8a5f33') + c(4, -h + 4, 3.2, '#7a5230'); },
  p2: a => vaso(20, 15, '#2f8fc0') + [[-76, 24], [-52, 30], [-28, 32], [28, 32], [52, 30], [76, 24]].map(([q, l]) => folhaL(0, -13, l, q, 5, '#5fa86a')).join('') + [[-22, 20], [0, 24], [22, 20], [-11, 23], [11, 23]].map(([q, l]) => folhaL(0, -14, l, q, 5, q % 2 ? '#ff5a4e' : '#ff8a6b')).join('') + c(0, -20, 3, '#ffc83d'),
  b1: a => { const l = Math.min(1, 0.35 + a * 0.08), F = (x, y, q) => g(x, y, 1, p('M0 0Q-6 -3 -5 -8Q-2 -10 0 -7Q2 -10 5 -8Q6 -3 0 0Z', '#5cae5a') + p('M0 -1Q-2 -4 -1 -6', '#d6e89a'), q); let s = p('M-5 0Q-9 -8 -3 -14V-19H3V-14Q9 -8 5 0Z', '#8a5a2e', op(0.8)) + p('M-4 -3Q-6 -8 -2.6 -12L-3 -2Z', '#fff', op(0.35)); const P = [[0, -20], [-8, -30], [-17, -24], [-22, -12], [-24, 0], [-22, 10], [-26, 20]], Q = [[0, -20], [9, -32], [19, -28], [25, -16], [24, -3], [28, 8]]; [P, Q].forEach(Z => { const m = Math.max(3, Math.round(Z.length * l)); s += st('M' + Z.slice(0, m).map(q => q.join(' ')).join('L'), '#3f8a4b', 1.6) + Z.slice(1, m).map((q, i) => F(q[0], q[1], i % 2 ? 60 : -50) + F(q[0] + 3, q[1] + 3, i % 2 ? 150 : 200)).join(''); }); return s; },
  b2: a => { const h = Math.min(58, 24 + a * 1.6); return r(-9, -17, 18, 17, '#c9ced6', 1) + r(-9, -13, 18, 9, '#ff5a4e') + tx(0, -6, 'ERVILHA', 4, '#fff') + st('M-9 -16.4H9', '#9aa0a9', 1.4) + r(-5.5, -16 - h, 11, h, '#4f9a5a', 5.5) + r(-1.6, -16 - h + 2, 1.4, h - 3, '#8cc98a', 0.7, op(0.7)) + (h > 34 ? st(`M-5 ${-16 - h * 0.4}Q-14 ${-16 - h * 0.4} -13 ${-22 - h * 0.6}`, '#4f9a5a', 6) + st(`M5 ${-16 - h * 0.55}Q13 ${-16 - h * 0.55} 12 ${-20 - h * 0.76}`, '#4f9a5a', 5.4) : '') + st(Array.from({ length: Math.floor(h / 6) }, (_, i) => `M-6 ${-20 - i * 6}l-2 -1M6 ${-21 - i * 6}l2 -1M1 ${-22 - i * 6}l1.6 -1.6`).join(''), '#f6f1d8', 0.9) + flor(0, -17 - h, 5, '#ff6fa8', '#ffe08a'); },
  x1: a => vaso(20, 16, '#f7f3ea', 'red') + st('M-3 -15Q-10 -50 -22 -62M3 -15Q12 -48 26 -56', '#5fa86a', 1.8) + [[-8, -38], [-13, -48], [-18, -56], [-24, -62], [11, -36], [16, -45], [22, -52], [29, -56]].map(q => g(q[0], q[1], 0.9, [0, 72, 144, 216, 288].map(t => g(0, 0, 1, el(0, -4, 3, 4.4, '#f7d3ee'), t)).join('') + p('M-2.4 0Q0 5 2.4 0Q0 -3 -2.4 0Z', '#c2378f') + c(0, 0, 1, '#ffc83d'))).join('') + folhaL(-1, -14, 22, -66, 9, '#3f8a4b') + folhaL(1, -14, 22, 66, 9, '#44984b') + folhaL(0, -14, 16, 30, 7, '#3f8a4b'),
  x2: a => { let s = el(0, -1, 15, 4, '#3a3643') + st('M0 -2Q4 -44 0 -80', '#8a6a3f', 4); return s + [[-80, 34], [-42, 38], [-6, 34], [34, 38], [76, 34]].map(([q, l]) => g(0, -80, 1, p(`M0 0Q9 ${-l * 0.6} 2 ${-l}Q-5 ${-l * 0.5} 0 0Z`, '#1fae7a') + [0.3, 0.55, 0.8].map((t, i) => c(1.4, -l * t, 1.5, ['#ff5a4e', '#ffe45c', '#5be0e6'][i])).join(''), q)).join('') + [-14, -30, -46, -62].map((y, i) => c(2, y, 1.6, ['#ff5a4e', '#ffe45c', '#5be0e6', '#ff6fa8'][i])).join(''); },
  x3: a => { const k = Math.min(1.35, 0.9 + a * 0.03); return vaso(24, 20, '#6d4aa0') + g(0, -18, k, st('M0 0Q-8 -20 4 -34M0 0Q-18 -8 -24 -20M0 0Q16 -8 24 -16', '#4f9a3f', 3) + folhaL(0, 0, 18, -76, 7, '#5cae4a') + folhaL(0, 0, 18, 74, 7, '#5cae4a') + g(6, -40, 1, p('M-13 2Q-14 -14 2 -14Q14 -12 13 0Q4 -4 -2 0Q-8 2 -13 2Z', '#e0243c') + p('M-13 3Q-6 12 4 9Q13 6 13 1Q4 -2 -2 2Q-8 4 -13 3Z', '#b8182f') + c(-5, -8, 1.8, '#ffd0d6') + c(3, -10, 1.6, '#ffd0d6') + c(8, -5, 1.4, '#ffd0d6') + p('M-11 2l2.4 3l2 -3.6l2.4 3.4l2 -4l2.4 3l2 -4l2.4 3l2 -3.6l1.6 2', 'none', ' stroke="#fff" stroke-width="1.4"'), -10) + g(-25, -24, 0.62, p('M-13 2Q-14 -14 2 -14Q14 -12 13 0Q0 -2 -13 2Z', '#e0243c') + p('M-13 3Q0 14 13 1Q0 0 -13 3Z', '#b8182f'), -40)); },
  k1: a => r(-8, -13, 16, 13, '#e9f6fb', 2, op(0.8)) + st('M-8 -13H8', '#b9d6e2', 1.4) + el(0, -4, 6.6, 3.6, '#fff') + el(1, -7, 2.4, 1.7, '#7a4a2a') + st(`M1 -8Q-3 ${-16 - Math.min(16, a * 3)} 3 ${-22 - Math.min(20, a * 4)}`, '#5cae4a', 1.6) + folhaL(1, -18, 8, -60, 4, '#6bbb5a') + folhaL(2, -20, 8, 56, 4, '#5cae4a') + (a > 3 ? folhaL(3, -34, 7, -50, 4, '#6bbb5a') + folhaL(3, -36, 7, 40, 4, '#5cae4a') : ''),
  morta: () => vaso(20, 18, '#c8704a') + st('M0 -17Q-6 -30 -14 -30M0 -17Q4 -34 12 -26M0 -17Q0 -34 -4 -40', '#9a7b4f', 1.8) + p('M-14 -30q-6 2 -5 7q5 -1 5 -7ZM12 -26q6 3 4 8q-5 -2 -4 -8ZM-4 -40q-6 0 -6 5q6 0 6 -5Z', '#b59460') + el(-13, -0.6, 3.4, 1.2, '#b59460') + el(15, -0.4, 3, 1, '#b59460')
};
D.flor = flor; D.folhaL = folhaL; D.vaso = vaso; D.alm = alm; D.pano = pano;
})();
