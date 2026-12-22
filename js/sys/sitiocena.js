/* BoboLife — o desenho do sítio: paisagem, casa, árvores que crescem, lavoura e bichos, tudo em SVG puro.
   Funções sem estado: recebem dados prontos e devolvem texto. Quem decide o que existe é js/sys/sitio.js.
   Tudo sai do ano em que cada coisa foi feita, então a mesma função desenha o sítio de hoje e o de 60 anos atrás. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const C = B.sys.sitioCena = {};

// ---------- ferramentas ----------
const n = v => +(+v).toFixed(1);
const rng = s => { let h = (s >>> 0) || 1; return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const c = (x, y, r, f, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${e}/>`;
const el = (x, y, a, b, f, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${e}/>`;
const r = (x, y, w, h, f, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${e}/>`;
const p = (d, f, e = '') => `<path d="${d}" fill="${f}"${e}/>`;
const st = (d, s, w, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${e}/>`;
const g = (x, y, k, s, e = '') => `<g transform="translate(${n(x)} ${n(y)})${k !== 1 ? ` scale(${Array.isArray(k) ? k.map(v => +v.toFixed(3)).join(' ') : +k.toFixed(3)})` : ''}"${e}>${s}</g>`;
const esc = s => B.esc(String(s == null ? '' : s));

// estações: 0 verão, 1 outono, 2 inverno, 3 primavera
const PAL = [
  { ceu: ['#4fb8ea', '#a9e2f3', '#e4f6e9'], serra: '#7fb0c9', serra2: '#6da88f', morro: '#5fae57', morro2: '#77bf58', chao: '#8acb59', chao2: '#79bd4d', capim: '#5c9f3f', copa: ['#2c6e3c', '#3b8a47', '#57a853'] },
  { ceu: ['#f6a65b', '#fbd08f', '#fdecc8'], serra: '#c393a3', serra2: '#a8957c', morro: '#9aa04a', morro2: '#b3ae50', chao: '#bcb657', chao2: '#aba54c', capim: '#8a8638', copa: ['#4a6b35', '#658a3e', '#8ba24a'] },
  { ceu: ['#8fbfe3', '#cfe0ef', '#f7e6e4'], serra: '#9db3cf', serra2: '#94a9a5', morro: '#9fac6c', morro2: '#b7bd7a', chao: '#c7c684', chao2: '#b8b772', capim: '#98975a', copa: ['#35633f', '#4a7d4c', '#6d9a5f'] },
  { ceu: ['#6fcdeb', '#bdebf2', '#f3fbe4'], serra: '#88bcd2', serra2: '#79b59a', morro: '#6abb5b', morro2: '#86cb60', chao: '#99d763', chao2: '#87c954', capim: '#62ab43', copa: ['#2f7a41', '#44984b', '#6bbb5a'] }
];
C.EST = ['Verão', 'Outono', 'Inverno', 'Primavera'];

// ======================================================================
// ÁRVORES — base em (0,0), crescendo para cima; t = tamanho 0 a 1,15 · e = estação · f = fruta 0 a 3 · sd = semente
// ======================================================================
const copa = (lobes, cor, R) => {
  let a = '', b = '', d = '';
  for (const [x, y, q] of lobes) {
    a += c(x, y, q, cor[0]);
    b += c(x - q * 0.12, y - q * 0.2, q * 0.82, cor[1]);
    if (R() < 0.8) d += c(x - q * 0.32, y - q * 0.42, q * 0.36, cor[2]);
  }
  return a + b + `<g opacity=".75">${d}</g>`;
};
const qb = (P, t) => { const u = 1 - t; return [u * u * P[0] + 2 * u * t * P[2] + t * t * P[4], u * u * P[1] + 2 * u * t * P[3] + t * t * P[5]]; };
const talo = (P, a, b, cor) => { // galho que afina: dois traços
  const d = `M${P[0]} ${P[1]} Q${P[2]} ${P[3]} ${P[4]} ${P[5]}`;
  return st(d, cor[0], a) + st(d, cor[1], a * 0.45, ` transform="translate(${n(-a * 0.16)} 0)"`) + (b || '');
};
const sombra = (w, h = 4) => el(3, 0.5, w, h, '#1f3a1a', ' opacity=".2"');

const JAB = [[-3, 0, -15, -18, -27, -46], [-1, 0, -7, -26, -11, -54], [1, 0, 5, -28, 7, -56], [3, 0, 17, -18, 26, -46], [0, 0, 26, -12, 35, -38], [-2, 0, -24, -10, -36, -36]];
const T = {
  // a jabuticabeira dá fruta grudada no tronco: é isso que faz todo mundo reconhecer de longe
  jab(o) {
    const R = rng(o.sd + 11), k = PAL[o.e].copa, big = o.big ? 1 : 0;
    let s = '';
    const lob = [[-37, -53, 17], [38, -54, 17], [-25, -70, 19], [26, -70, 19], [0, -80, 21], [-13, -60, 19], [14, -61, 19], [0, -66, 22]];
    s += lob.slice(5).map(q => c(q[0], q[1], q[2], k[0])).join('') + copa(lob.slice(0, 5), k, R);
    JAB.forEach((P, i) => { s += talo(P, i > 3 ? 4 : 5.4, '', ['#a07a5e', '#cfae92']); });
    for (let i = 0; i < 9; i++) { const q = qb(JAB[Math.floor(R() * 4)], 0.1 + R() * 0.6); s += el(q[0] + R() * 2 - 1, q[1], 1.5, 1, '#e6d2bd', ' opacity=".7"'); }
    if (o.fl) for (let i = 0; i < (big ? 150 : 74); i++) { const q = qb(JAB[Math.floor(R() * 6)], 0.08 + R() * 0.8); s += c(q[0] + R() * 5 - 2.5, q[1] + R() * 3 - 1.5, 1.1 + R() * 0.7, i % 5 ? '#ffffff' : '#f4f0c9'); }
    const N = [0, 5, big ? 70 : 34, big ? 230 : 100][o.f || 0];
    let fr = '';
    for (let i = 0; i < N; i++) {
      const q = qb(JAB[Math.floor(R() * 6)], 0.05 + R() * 0.88), rr = 1.55 + R() * 0.75, x = q[0] + R() * 6 - 3, y = q[1] + R() * 3 - 1.5;
      fr += c(x, y, rr, R() < 0.12 ? '#6d2f5e' : '#251030') + (big ? c(x - rr * 0.3, y - rr * 0.35, rr * 0.28, '#b79ac2') : '');
    }
    s += fr;
    // a copa da frente cobre só o alto dos galhos
    s += `<g transform="translate(0 -5)">${copa([[-20, -70, 13], [2, -76, 15], [22, -70, 13], [-38, -58, 10], [39, -58, 10]], k, R)}</g>`;
    if (o.f === 3) for (let i = 0; i < 16; i++) s += c(R() * 64 - 32, R() * 5 - 1, 1.6, '#251030');
    return { s, w: 46 };
  },
  man(o) {
    const R = rng(o.sd + 23), k = ['#1f5a34', '#2f7841', '#4a954c'];
    let s = p('M-6 0 Q-4 -18 -9 -38 L9 -38 Q4 -18 7 0Z', '#6e4d35') + p('M-6 0 Q-4 -18 -9 -38 L-3 -38 Q-1 -18 -2 0Z', '#85603f');
    s += copa([[-36, -46, 20], [36, -46, 20], [-22, -66, 24], [22, -66, 24], [0, -80, 24], [0, -52, 28], [-44, -58, 14], [44, -58, 14]], k, R);
    const N = [0, 4, 9, 20][o.f || 0];
    for (let i = 0; i < N; i++) { const x = R() * 84 - 42, y = -34 - R() * 34; s += st(`M${n(x)} ${n(y - 6)} L${n(x)} ${n(y - 3)}`, '#3c6b34', 0.8) + el(x, y, 2.6, 3.4, i % 3 ? '#f6a21d' : '#e4572e'); }
    return { s, w: 50 };
  },
  lar(o) {
    const R = rng(o.sd + 31), k = PAL[o.e].copa;
    let s = p('M-3 0 Q-2 -14 -4 -26 L4 -26 Q2 -14 3 0Z', '#7a5a40');
    s += copa([[-16, -34, 14], [16, -34, 14], [-10, -48, 14], [10, -48, 14], [0, -40, 17], [0, -56, 11]], k, R);
    const N = [0, 4, 9, 17][o.f || 0];
    for (let i = 0; i < N; i++) { const a = R() * 6.28, q = Math.sqrt(R()); s += c(Math.cos(a) * q * 25, -42 + Math.sin(a) * q * 19, 2.5, '#ff9417') + c(Math.cos(a) * q * 25 - 0.7, -42.8 + Math.sin(a) * q * 19, 0.8, '#ffd08a'); }
    if (o.fl) for (let i = 0; i < 26; i++) { const a = R() * 6.28, q = Math.sqrt(R()); s += c(Math.cos(a) * q * 26, -42 + Math.sin(a) * q * 20, 1.1, '#fff'); }
    return { s, w: 26 };
  },
  goi(o) {
    const R = rng(o.sd + 37), k = ['#4d7c3b', '#6c9c49', '#94bd63'];
    let s = st('M0 0 Q-5 -12 1 -22 Q5 -30 0 -40', '#b08a68', 4) + st('M0 -20 Q8 -26 14 -36', '#b08a68', 2.6) + st('M0 -24 Q-10 -28 -14 -38', '#b08a68', 2.4);
    s += copa([[-15, -44, 11], [15, -42, 11], [0, -54, 13], [-6, -42, 9], [8, -48, 9]], k, R);
    const N = [0, 3, 7, 13][o.f || 0];
    for (let i = 0; i < N; i++) s += c(R() * 40 - 20, -36 - R() * 24, 2.4, i % 4 ? '#e7e06a' : '#f28a8a');
    return { s, w: 23 };
  },
  aba(o) {
    const R = rng(o.sd + 41), k = ['#255c35', '#357a40', '#559a50'];
    let s = p('M-4 0 Q-3 -22 -5 -42 L5 -42 Q3 -22 5 0Z', '#75563f');
    s += copa([[-18, -48, 16], [18, -48, 16], [-14, -68, 17], [14, -68, 17], [0, -86, 16], [0, -58, 20]], k, R);
    const N = [0, 3, 7, 14][o.f || 0];
    for (let i = 0; i < N; i++) { const x = R() * 52 - 26, y = -38 - R() * 42; s += p(`M${n(x)} ${n(y - 5)} q3.4 3.4 2.6 6.4 q-2.6 3.2 -5.2 0 q-.8 -3 2.6 -6.4z`, '#7fae3a'); }
    return { s, w: 32 };
  },
  jac(o) {
    const R = rng(o.sd + 43), k = ['#2a5f33', '#3a7d3c', '#5f9c4a'];
    let s = p('M-6 0 Q-4 -28 -6 -52 L6 -52 Q4 -28 7 0Z', '#6b4b33') + p('M-6 0 Q-4 -28 -6 -52 L-1 -52 Q0 -28 -1 0Z', '#80593a');
    s += copa([[-24, -58, 17], [24, -58, 17], [-14, -78, 18], [14, -78, 18], [0, -92, 15], [0, -66, 22]], k, R);
    const N = [0, 1, 3, 5][o.f || 0];
    for (let i = 0; i < N; i++) { const y = -18 - i * 8, x = i % 2 ? 6 : -6; s += el(x, y, 5, 7, '#a8a63a') + el(x - 1.4, y - 2, 2.2, 3.4, '#c9c55a'); }
    return { s, w: 38 };
  },
  ban(o) {
    const R = rng(o.sd + 47);
    let s = '';
    const pe = (x, h, q) => {
      let a = p(`M${x - 3} 0 Q${x - 2} ${-h / 2} ${x - 2} ${-h} L${x + 2} ${-h} Q${x + 2} ${-h / 2} ${x + 3} 0Z`, '#9bb35a') + p(`M${x - 3} 0 Q${x - 2} ${-h / 2} ${x - 2} ${-h} L${x} ${-h} L${x} 0Z`, '#b6c873');
      for (const [ang, len] of [[-72, 26], [-38, 30], [-8, 30], [24, 30], [58, 28], [82, 22]]) {
        const A = (ang - 90) * Math.PI / 180, L = len * q, ex = x + Math.cos(A) * L, ey = -h + Math.sin(A) * L + Math.abs(ang) * 0.13, mx = x + Math.cos(A) * L * 0.55, my = -h + Math.sin(A) * L * 0.75 - 5;
        a += p(`M${n(x)} ${-h} Q${n(mx - 4)} ${n(my - 4)} ${n(ex)} ${n(ey)} Q${n(mx + 4)} ${n(my + 6)} ${n(x)} ${-h}Z`, ang % 3 ? '#5fae48' : '#79c257') + st(`M${n(x)} ${-h} Q${n(mx)} ${n(my)} ${n(ex)} ${n(ey)}`, '#a9d97e', 0.7);
      }
      return a;
    };
    s += pe(-12, 24, 0.8) + pe(11, 28, 0.85) + pe(0, 36, 1);
    if (o.f) { s += st('M1 -35 Q9 -34 9 -25', '#6c8f3b', 1.6); for (let i = 0; i < 3 + o.f * 2; i++) s += el(9 + (i % 2 ? 2.6 : -2.6), -25 + Math.floor(i / 2) * 3, 2.9, 1.5, '#ffd23f', ' stroke="#d9a516" stroke-width=".4"'); s += el(9, -25 + (3 + o.f * 2) * 1.5 + 2, 2, 3, '#8b2f5b'); }
    return { s, w: 24 };
  },
  // sem folha e toda amarela em agosto; o resto do ano ela descansa
  ipe(o) {
    const R = rng(o.sd + 53), flor = o.e === 2, k = flor ? ['#e8a800', '#ffc81f', '#ffe36b'] : PAL[o.e].copa;
    let s = st('M0 0 Q-2 -22 0 -44', '#6a5141', 5) + st('M0 -28 Q-12 -38 -20 -54', '#6a5141', 2.8) + st('M0 -32 Q12 -40 20 -54', '#6a5141', 2.8) + st('M0 -44 Q-2 -56 2 -68', '#6a5141', 2.6);
    s += `<g opacity="${o.e === 1 ? 0.92 : 1}">${copa([[-22, -56, 13], [22, -56, 13], [-11, -70, 14], [12, -70, 14], [0, -80, 12], [0, -60, 12]], k, R)}</g>`;
    if (flor) for (let i = 0; i < 22; i++) s += el(R() * 62 - 31, R() * 7 - 2, 1.6, 0.9, '#ffc81f');
    return { s, w: 32 };
  },
  pin(o) {
    const R = rng(o.sd + 59);
    let s = p('M-4 0 L-2.4 -84 L2.4 -84 L4 0Z', '#6b4f3c');
    for (const [y, w] of [[-58, 24], [-68, 31], [-78, 35], [-87, 30]]) {
      s += st(`M${-w} ${y - 7} Q${-w * 0.5} ${y + 3} 0 ${y + 2} Q${w * 0.5} ${y + 3} ${w} ${y - 7}`, '#5b4534', 1.8);
      for (let i = 0; i < 7; i++) { const x = -w + (2 * w * i) / 6, dy = -7 * Math.pow(Math.abs(x) / w, 1.6); s += el(x, y + dy - 1.5, 5.4, 3.6, i % 2 ? '#2f6b43' : '#25573a'); }
    }
    s += el(0, -93, 16, 4.4, '#357a4c');
    if (o.f) for (let i = 0; i < 2 + o.f * 2; i++) s += c(R() * 50 - 25, -66 - R() * 22, 2.7, '#7a4a26');
    return { s, w: 30 };
  },
  pit(o) {
    const R = rng(o.sd + 61), k = ['#3f7a3a', '#5b9a48', '#8fbf62'];
    let s = st('M0 0 Q-6 -10 -9 -20', '#8a6a4e', 2.4) + st('M0 0 Q0 -12 2 -22', '#8a6a4e', 2.6) + st('M0 0 Q7 -10 10 -20', '#8a6a4e', 2.2);
    s += copa([[-12, -24, 10], [12, -24, 10], [0, -34, 12], [0, -24, 11]], k, R);
    const N = [0, 5, 12, 24][o.f || 0];
    for (let i = 0; i < N; i++) s += c(R() * 40 - 20, -16 - R() * 26, 1.7, i % 4 ? '#e23b2e' : '#ff8a3d');
    return { s, w: 20 };
  }
};
const muda = (o, k) => { // os primeiros anos: um graveto com estaca e muita fé
  const h = 7 + k * 60;
  return sombra(5, 1.5) + r(3.4, -13, 1.6, 13, '#c9a26a') + st('M0 -8 L4 -8.5', '#e8dcc0', 0.9) + st(`M0 0 Q-1 ${n(-h / 2)} 0 ${n(-h)}`, '#7d6243', 1.5)
    + [[-1, 0.95, -5], [1, 0.95, 5], [-1, 0.62, -5], [1, 0.7, 5.4], [0, 1.12, 0]].map(([sx, q, x]) => el(x, -h * q, 4, 2.2, sx ? '#6cb04f' : '#83c661', ` transform="rotate(${sx * 28} ${x} ${n(-h * q)})"`)).join('');
};
// idade em que cada uma chega ao tamanho de adulta
const ADULTA = { jab: 34, man: 16, lar: 9, goi: 7, aba: 14, jac: 18, ban: 2, ipe: 18, pin: 32, pit: 7 };
C.tam = (k, idade) => { const q = idade / (ADULTA[k] || 12); return q >= 1 ? 1 + Math.min(0.14, (idade - ADULTA[k]) / 420) : 0.1 + 0.9 * Math.pow(Math.max(0, q), 0.8); };
// d = { k, i (idade), e (estação), f (fruta), fl (flor), sd, bal (balanço), kid, big, placa }
C.arvore = d => {
  const t = C.tam(d.k, d.i), o = { e: d.e || 0, f: d.f || 0, fl: !!d.fl, sd: d.sd || 1, big: d.big };
  if (t < 0.2) return muda(o, t) + (d.placa ? plaquinha(-9, d.big) : '');
  const a = (T[d.k] || T.goi)(o), q = d.k === 'ban' ? 1 : t;
  let s = sombra(a.w * q, 2 + 3 * q) + g(0, 0, q, a.s);
  if (d.bal) s += balanco(q, d.kid, d.k);
  if (d.placa) s += plaquinha(-7 - 5 * q, d.big);
  return s;
};
const plaquinha = (x, big) => r(x - 0.8, -7, 1.6, 7, '#8b6239') + r(x - 5, -12, 10, 6, '#d8b072', ' rx="1" stroke="#8b6239" stroke-width=".8"') + (big ? '' : st(`M${x - 3} -10 h6 M${x - 3} -8.2 h4`, '#7a5530', 0.7));
const balanco = (q, kid, k) => {
  const x = 27 * q, y = -44 * q, h = 33 * q;
  return st(`M${n(x - 12)} ${n(y - 1)} L${n(x + 12)} ${n(y + 1)}`, '#8a6a4e', 2.4 * q) + `<g class="si-bal" style="transform-origin:${n(x)}px ${n(y)}px">` + st(`M${n(x - 4)} ${n(y)} V${n(y + h)} M${n(x + 4)} ${n(y)} V${n(y + h)}`, '#e6d3a8', 0.9) + r(x - 6, y + h, 12, 2, '#a8743c', ' rx="1"')
    + (kid ? c(x, y + h - 14, 4, kid.p) + p(`M${n(x - 3.8)} ${n(y + h - 14.5)} a3.9 3.9 0 0 1 7.6 0 q-3.8 -2.4 -7.6 0z`, kid.h) + r(x - 3, y + h - 10.4, 6, 9, kid.c, ' rx="2.6"') + st(`M${n(x - 1.6)} ${n(y + h - 1)} l-2 6 M${n(x + 1.6)} ${n(y + h - 1)} l2.6 5.4`, kid.p, 1.9) : '') + '</g>';
};

// ======================================================================
// LAVOURA — cada canteiro é uma caixa de 92 x 38; fase 0 (vazio) a 3 (pronto)
// ======================================================================
const linhas = (nx, ny, w, f) => { let s = ''; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) s += f(7 + (i + 0.5) * ((w - 14) / nx), 12 + j * (22 / Math.max(1, ny - 1)), i, j); return s; };
const broto = (x, y) => st(`M${n(x)} ${n(y)} v-3`, '#5b9a3c', 1.1) + el(x - 1.8, y - 3.4, 2, 1.1, '#79bf50') + el(x + 1.8, y - 3.6, 2, 1.1, '#79bf50');
const L = {
  mil: { q: [9, 3], d: (x, y, f, R) => { const h = f === 3 ? 19 : 11, cor = f === 3 ? '#8fae3f' : '#5fa83f'; return st(`M${n(x)} ${n(y)} v${-h}`, cor, 1.5) + st(`M${n(x)} ${n(y - h * 0.35)} q-5 -3 -6 1 M${n(x)} ${n(y - h * 0.5)} q5 -4 6.4 0 M${n(x)} ${n(y - h * 0.75)} q-4 -3 -5 0`, cor, 1.2) + (f === 3 ? el(x + 1.8, y - h * 0.52, 1.7, 3.4, '#ffd23f') + st(`M${n(x)} ${n(y - h)} l-1.6 -3 M${n(x)} ${n(y - h)} v-3.6 M${n(x)} ${n(y - h)} l1.6 -3`, '#e0b95a', 0.9) : ''); } },
  fei: { q: [10, 3], d: (x, y, f, R) => el(x, y - 2.4, 4, 2.8 + f * 0.5, '#4f9a3e') + el(x - 1, y - 3.6, 2.4, 1.6, '#7cc05a') + (f === 3 ? st(`M${n(x + 1)} ${n(y - 2)} q2 2 1 4.4`, '#d8c26a', 1.4) : '') },
  man: { q: [7, 3], d: (x, y, f) => st(`M${n(x)} ${n(y)} v${-(6 + f * 2.6)}`, '#a8593c', 1.5) + [-50, -18, 18, 50].map(a => st(`M${n(x)} ${n(y - 6 - f * 2.6)} l${n(Math.sin(a * Math.PI / 180) * 6)} ${n(-Math.cos(a * Math.PI / 180) * 4.6)}`, a % 4 ? '#4c9a49' : '#69b457', 2)).join('') },
  abo: { q: [5, 2], d: (x, y, f, R) => el(x - 4, y - 2, 5.4, 2.9, '#4e9540') + el(x + 3, y - 3, 5.4, 2.9, '#6bb552') + (f === 3 ? el(x + 1, y - 3.2, 6, 4.4, '#f0821e') + el(x + 1, y - 3.2, 2.4, 4.4, '#ff9f3d') + st(`M${n(x + 1)} ${n(y - 7.4)} v-2`, '#4b7a35', 1.6) : f === 2 ? c(x + 1, y - 5, 1.7, '#ffd23f') : '') },
  cou: { q: [7, 3], d: (x, y, f) => el(x - 3, y - 2, 3.6, 2.4, '#2f8f62') + el(x + 3, y - 2, 3.6, 2.4, '#2f8f62') + el(x, y - 4.4, 3.8, 3, '#48ad78') + (f === 3 ? el(x, y - 3.4, 2, 1.6, '#a6e0ae') : '') },
  mor: { q: [8, 3], d: (x, y, f) => el(x, y - 2, 4.2, 2.4, '#3f9448') + el(x - 1, y - 3, 2.4, 1.5, '#6cbc5b') + (f === 3 ? c(x + 2.4, y - 0.8, 1.8, '#e8283c') + c(x - 2.6, y - 0.4, 1.7, '#f0465a') : f === 2 ? c(x + 1.6, y - 3.4, 1.2, '#fff') : '') },
  caf: { q: [6, 2], d: (x, y, f, R, e) => el(x, y - 5, 6, 6.4, '#1f5e38') + el(x - 1.4, y - 7, 3.8, 3.6, '#34804a') + (f === 3 ? (e === 3 ? [[-3, -4], [2, -8], [4, -3], [-1, -9], [0, -3]].map(q => c(x + q[0], y + q[1], 1.1, '#fff')).join('') : [[-3, -4], [2, -7], [4, -3], [-1, -9], [0, -2.4]].map(q => c(x + q[0], y + q[1], 1.2, '#d92c2c')).join('')) : '') },
  can: { q: [11, 3], d: (x, y, f) => { const h = 8 + f * 4.6; return st(`M${n(x)} ${n(y)} q1 ${-h / 2} 0 ${-h}`, '#a9b84c', 1.8) + st(`M${n(x)} ${n(y - h)} q-4 -3 -6 1 M${n(x)} ${n(y - h)} q4 -4 6 0 M${n(x)} ${n(y - h * 0.7)} q4 -3 5 0`, '#7fb547', 1.1); } },
  gir: { q: [8, 3], d: (x, y, f) => { const h = 7 + f * 3.6; return st(`M${n(x)} ${n(y)} v${-h}`, '#5c9a3e', 1.4) + el(x - 2.6, y - h * 0.4, 2.6, 1.3, '#6db04b') + (f === 3 ? c(x, y - h, 3.9, '#ffc21f') + c(x, y - h, 3, '#ffd85c') + c(x, y - h, 1.8, '#6a3d1c') : el(x + 2.4, y - h * 0.7, 2.4, 1.2, '#6db04b')); } },
  tom: { q: [7, 3], d: (x, y, f) => r(x - 0.5, y - 14, 1, 14, '#c79a5c') + el(x, y - 6, 3.6, 4.6, '#3f8d42') + el(x - 0.8, y - 9, 2.4, 2.4, '#66b152') + (f === 3 ? c(x + 2, y - 4.6, 1.9, '#ee3a2b') + c(x - 2, y - 7.6, 1.7, '#f05a3c') + c(x + 1, y - 10, 1.4, '#ffa23f') : '') }
};
const SOLO = { r: ['#8d3f28', '#743020', '#a5573b'], a: ['#dcb77f', '#c79f66', '#ebcd9b'], u: ['#54402f', '#412f22', '#6d5440'], c: ['#aaa093', '#8f867a', '#c6bdb0'] };
// fase de cada planta por estação do ano: planta na primavera, cresce no verão, colhe no outono; as do frio, no inverno
const FRIO = { cou: 1, mor: 1 };
const PERENE = { caf: 1, man: 0, can: 0 };
C.fase = (k, idade, e) => {
  if (!k) return 0;
  if (PERENE[k]) return idade >= 2 ? 3 : idade >= 1 ? 2 : [2, 2, 2, 1][e];
  if (FRIO[k]) return [0, 2, 3, 1][e];
  return [2, 3, 0, 1][e];
};
C.canteiro = o => { // o = { s (solo), k, i (idade), e, sd, w, h, seco, geada, mato }
  const w = o.w || 92, h = 38, z = SOLO[o.s] || SOLO.r, R = rng((o.sd || 1) * 7 + 3), f = o.f != null ? o.f : C.fase(o.k, o.i || 0, o.e);
  let s = r(0, 2, w, h, '#3b2a18', ' rx="5" opacity=".18"') + r(0, 0, w, h, z[1], ' rx="5"') + r(0, 0, w, h - 3, z[0], ' rx="5"');
  for (const y of [13, 24, 35]) s += st(`M5 ${y - 1} H${w - 5}`, z[1], 2.6, ' opacity=".55"') + st(`M5 ${y - 3} H${w - 5}`, z[2], 1, ' opacity=".6"');
  if (o.s === 'c') for (let i = 0; i < 16; i++) s += el(4 + R() * (w - 8), 4 + R() * 29, 1.5 + R(), 1.1, '#d9d2c7');
  if (o.s === 'u') for (let i = 0; i < 5; i++) s += el(8 + R() * (w - 16), 6 + R() * 26, 3.4, 0.9, '#7ea0ad', ' opacity=".45"');
  const P = L[o.k];
  if (P && f === 1) s += linhas(P.q[0], P.q[1], w, (x, y) => broto(x, y));
  else if (P && f >= 2) s += linhas(P.q[0], P.q[1], w, (x, y, i, j) => P.d(x + R() * 1.6 - 0.8, y, f, R, o.e));
  else if (P) for (let i = 0; i < 16; i++) s += st(`M${n(6 + R() * (w - 12))} ${n(8 + R() * 26)} l${n(R() * 5 - 2.5)} -2`, '#d9c07a', 1); // palhada depois da colheita
  if (o.mato) for (let i = 0; i < 22; i++) { const x = 5 + R() * (w - 10), y = 8 + R() * 28; s += st(`M${n(x)} ${n(y)} q-2 -5 -3 -8 M${n(x)} ${n(y)} q0 -6 1 -10 M${n(x)} ${n(y)} q2 -5 4 -7`, R() < 0.5 ? '#5c9440' : '#86a94a', 1.1); }
  if (o.geada) for (let i = 0; i < 40; i++) s += c(4 + R() * (w - 8), 3 + R() * 32, 0.8 + R() * 0.6, '#fff', ' opacity=".85"');
  return s;
};

// ======================================================================
// BICHOS — patas em (0,0), olhando para a direita
// ======================================================================
const olho = (x, y, q = 0.7) => c(x, y, q, '#1e1b2e');
const H = {
  gal: k => st('M-1 0 v-3 M2 0 v-3', '#e8932e', 0.9) + p('M-7 -8 Q-8 -13 -5 -12 Q-3 -9 2 -9 Q4 -13 4.4 -15 Q7 -16 7.4 -13 Q7.4 -4 0 -3 Q-6 -3 -7 -8Z', k || '#fff3df') + p('M-5 -6.5 q3 -3 6 0 q-3 3 -6 0z', '#e6cfae') + p('M4.4 -15 q.4 -2 1.4 -.8 q.8 -1.6 1.6 .4z', '#e23b2e') + p('M7.3 -13.4 l2.4 .9 l-2.4 .8z', '#f3a52b') + c(7, -11.4, 0.9, '#e23b2e') + olho(6.1, -13.6, 0.55),
  gan: k => st('M-1 0 v-4 M3 0 v-4', '#f08a24', 1.2) + p('M-10 -9 Q-11 -6 -4 -3.6 Q5 -3 7 -8 Q7.6 -12 7 -18 Q6.6 -22 9.6 -22 Q12 -22 11.6 -19 Q10.4 -16 10.4 -9 Q9 -2.6 0 -2.6 Q-10 -3 -10 -9Z', k || '#ffffff', ' stroke="#d9d4c6" stroke-width=".5"') + p('M-7 -8 q5 -4 10 0 q-5 4 -10 0z', '#ebe6da') + p('M11.4 -20.8 l4 1.2 l-4 1.2z', '#f08a24') + olho(9.8, -20, 0.6),
  bod: k => st('M-8 0 v-9 M-4 0 v-8 M6 0 v-8 M9 0 v-9', '#8a7560', 1.9) + p('M-11 -10 Q-11 -18 -4 -17.4 L8 -17.4 Q12 -17 12 -11 Q10 -7.4 0 -7.4 Q-10 -7 -11 -10Z', k || '#efe4d2') + p('M-3 -17 h8 q0 7 -4 9 q-5 -1 -4 -9z', '#b98b5e', ' opacity=".55"') + p('M9 -14 Q9 -22 14 -23 Q19 -22 20 -18 Q19 -15.4 15 -15.4 L13 -12Z', k || '#efe4d2') + st('M13 -22.6 q-1 -5 -5 -6 M15.4 -22.8 q0 -5 -3 -7', '#6e5a45', 1.4) + p('M16.6 -15.6 q0 4 -1.6 5 q-1 -2 -.4 -5z', '#d5c5ab') + p('M10.6 -20.6 q-3.4 0 -4 2.4 q3 .8 4.6 -.6z', '#d9c9ae') + olho(16, -19.6) + st('M-11 -14 l-2 -3', k || '#efe4d2', 1.8),
  vac: k => st('M-14 0 v-12 M-8 0 v-11 M9 0 v-11 M14 0 v-12', '#efe9df', 3) + st('M-14 0 v-1 M-8 0 v-1 M9 0 v-1 M14 0 v-1', '#4a3a30', 3) + p('M-18 -14 Q-19 -26 -10 -26 L12 -26 Q18 -26 18 -17 Q17 -9.6 0 -9.6 Q-17 -9 -18 -14Z', '#fbf7f0') + p('M-15 -25 q8 -2 9 4 q-2 7 -8 5 q-5 -3 -1 -9z M3 -26 q9 -1 9 5 q-4 6 -9 3 q-4 -4 0 -8z', k || '#3c2f2a') + el(-5, -9, 4.4, 2.6, '#f5b8b0') + p('M15 -24 Q17 -31 23 -31 Q28 -31 29 -25 Q30 -20 26 -19 Q20 -19 17 -17Z', '#fbf7f0') + p('M16 -28 q4 -4 8 -2.6 q-1 5 -5 6 q-3 -.6 -3 -3.4z', k || '#3c2f2a') + el(27.4, -22, 3.2, 2.6, '#f5b8b0') + c(28.4, -22, 0.5, '#7a4a46') + el(15.6, -28.4, 3, 1.6, '#e4d8c8', ' transform="rotate(24 15.6 -28.4)"') + st('M20 -31 q-1 -3 1 -4 M25 -31.2 q1 -3 0 -4.2', '#d8c49a', 1.5) + olho(24, -27, 0.9) + st('M-18 -22 q-4 4 -3 11', '#fbf7f0', 1.3) + p('M-22 -12 q1 4 2.4 0z', k || '#3c2f2a'),
  bur: k => st('M-11 0 v-13 M-7 0 v-12 M7 0 v-12 M11 0 v-13', '#8f8478', 2.4) + p('M-14 -15 Q-14 -24 -6 -23.4 L9 -24 Q14 -24 14 -17 Q12 -11 0 -11 Q-13 -11 -14 -15Z', k || '#a89c90') + p('M10 -18 L16 -33 Q18 -36 22 -34 L28 -27 Q28.6 -23.6 24.6 -23.6 L20 -26 L16 -15Z', k || '#a89c90') + p('M25 -28.6 l3.2 2.4 q.6 2.8 -3.2 2.6 l-3 -1.4z', '#e9e0d6') + p('M17 -33 Q12 -41 15 -44 Q19 -42 19.6 -34.6Z M20 -34.6 Q20 -42 23.4 -43.6 Q25.4 -40 22.4 -34Z', '#94887c') + st('M11 -20 L16.4 -33', '#5f554c', 2) + olho(21.4, -30.4, 0.9) + st('M-14 -20 q-4 3 -3.4 9', '#8f8478', 1.4) + el(-17.4, -10, 1.3, 2.4, '#5f554c'),
  por: k => st('M-8 0 v-5 M-4 0 v-4 M5 0 v-4 M9 0 v-5', '#d98d8d', 2.6) + p('M-13 -9 Q-13 -18 -2 -18 Q10 -18 13 -13 L16.6 -12.6 Q18 -9 16 -7.4 Q12 -3.4 0 -3.4 Q-13 -3 -13 -9Z', k || '#f5b3ae') + r(15.4, -12.4, 2.4, 4.6, '#e58f8f', ' rx="1"') + p('M6 -17 l1 -4.6 l4 4z', '#e79a98') + olho(11, -12.4) + st('M-13 -11 q-3.4 -1 -2.4 -3.4 q2 -1 1.6 1', '#e58f8f', 1.1),
  ove: k => st('M-6 0 v-5 M-3 0 v-4 M4 0 v-4 M7 0 v-5', '#4d433f', 1.8) + [[-7, -10, 5], [-2, -13, 5.6], [4, -13, 5.4], [8, -9.4, 4.6], [1, -8, 6], [-5, -7, 4.6]].map(q => c(q[0], q[1], q[2], k || '#f7f2e6')).join('') + p('M9 -15 Q13 -18 16 -14 Q17 -9.6 13.6 -8.6 Q10 -9 9 -15Z', '#4d433f') + p('M10 -15 q-3.6 -1 -4 1.6 q2.4 1.4 4.4 0z', '#4d433f') + c(11, -16.4, 2.6, k || '#f7f2e6') + c(13.6, -13, 0.6, '#fff'),
  cav: k => st('M-12 0 v-15 M-8 0 v-14 M9 0 v-14 M13 0 v-15', '#8a5a36', 2.6) + p('M-15 -17 Q-15 -27 -6 -26.4 L11 -27 Q16 -27 16 -19 Q14 -13 0 -13 Q-14 -13 -15 -17Z', k || '#a66a3f') + p('M11 -20 L16 -38 Q19 -42 23 -39 L30 -31 Q30 -27.4 26 -28 L21 -30 L18 -17Z', k || '#a66a3f') + st('M10 -25 L16 -39 L19 -42', '#4d2f1c', 3) + p('M17 -40 l1 -5 l3 4z', k || '#a66a3f') + olho(22.6, -35, 0.9) + st('M-15 -23 Q-21 -20 -19 -8', '#4d2f1c', 3),
  cao: k => st('M-5 0 v-5 M-2 0 v-4 M4 0 v-4 M6.6 0 v-5', k || '#d9944a', 1.7) + p('M-8 -7 Q-8 -11 -3 -11 L6 -11 Q9 -11 9 -7 Q7 -4 0 -4 Q-7 -4 -8 -7Z', k || '#d9944a') + p('M6 -9 Q6 -16 10 -16 Q14 -16 17 -11.6 Q16 -9.6 12 -9.4Z', k || '#d9944a') + p('M8 -15.6 q-3 1 -3 5 q3 .4 4 -2z', '#b06f2e') + c(16.6, -11.8, 0.9, '#1e1b2e') + olho(11.6, -13) + st('M-8 -9 q-4 -2 -4 -6', k || '#d9944a', 1.7, ' class="si-rabo"'),
  gat: k => st('M-4 0 v-4 M-2 0 v-3 M3 0 v-3 M5 0 v-4', k || '#5b5560', 1.4) + p('M-6 -5 Q-6 -9 -1 -9 L5 -9 Q7 -8 6.6 -5 Q5 -3 0 -3 Q-6 -3 -6 -5Z', k || '#5b5560') + c(7.6, -10, 3.4, k || '#5b5560') + p('M5 -12 l.4 -3.4 l2.4 1.8z M8.4 -13.4 l2.2 -1.8 l.2 3.4z', k || '#5b5560') + c(7, -10.2, 0.6, '#ffe36b') + c(9.4, -10.2, 0.6, '#ffe36b') + st('M-6 -7 q-4 -1 -4 -7', k || '#5b5560', 1.5),
  pat: k => p('M-8 -4 Q-9 -8 -4 -7 Q1 -7 3 -8 Q2 -13 5.6 -13 Q9 -13 8.6 -9.6 Q9 -2 0 -1.6 Q-7 -1.6 -8 -4Z', k || '#f7f0df') + p('M8.4 -11 l3.4 .8 l-3.4 1z', '#f08a24') + olho(6.4, -11, 0.55)
};
C.bicho = (k, x, y, q, cor, flip, cls) => g(x, y, flip ? [-q, q] : [q, q], cls ? `<g class="${cls}">${H[k] ? H[k](cor) : ''}</g>` : (H[k] ? H[k](cor) : ''));
C.CORES = { gal: ['#fff3df', '#c4632d', '#4a3b3a', '#e8b04a', '#d8d3cb'], gan: ['#ffffff', '#d9d3c4'], bod: ['#efe4d2', '#8d6b4f', '#5b4a42'], vac: ['#3c2f2a', '#a55a2c', '#6b4a35'], bur: ['#a89c90', '#7d6a58'], por: ['#f5b3ae', '#6b5552'], ove: ['#f7f2e6', '#5a4f4b'] };

// gente: um bonequinho com chapéu de palha
const pessoa = (x, y, q, pele, roupa, cabelo, chapeu, flip) => g(x, y, flip ? [-q, q] : [q, q], el(1, 0, 6, 1.6, '#1f3a1a', ' opacity=".2"') + r(-3.4, -8, 3, 8, '#3f5a86', ' rx="1"') + r(0.6, -8, 3, 8, '#38507a', ' rx="1"') + r(-4.6, -18, 9.2, 11, roupa, ' rx="3"') + st('M4 -16 l3.4 6 M-4 -16 l-2.4 6.4', roupa, 2.6) + c(7.5, -9.6, 1.4, pele) + c(-6.5, -9.2, 1.4, pele) + c(0, -21.6, 4.6, pele) + p('M-4.6 -22 a4.7 4.7 0 0 1 9.2 0 q-1 -2 -4.6 -2 q-4 0 -4.6 2z', cabelo) + (chapeu ? el(0, -24.4, 7.6, 1.9, '#d9b45a') + p('M-4 -24.6 Q-4 -29.6 0 -29.6 Q4 -29.6 4 -24.6Z', '#eccb78') + r(-4, -26, 8, 1.4, '#b5462f') : ''));

// ======================================================================
// CONSTRUÇÕES
// ======================================================================
const casa = o => {
  const v = o.casa, tel = v ? '#cf5b3e' : '#a86b52', tel2 = v ? '#b34a31' : '#8d553f', par = v ? '#fffaf0' : '#e2d3b8', azul = v ? '#2f74b8' : '#8a7f6d';
  let s = el(4, 1, 54, 5, '#1f3a1a', ' opacity=".2"');
  if (o.forno) s += p('M46 0 v-9 a9.5 9.5 0 0 1 19 0 v9z', '#d9a27a') + p('M51 0 v-6 a4.6 4.6 0 0 1 9 0 v6z', '#4a2a20') + (o.fogo ? c(55.4, -3, 2.6, '#ff9d2e') + c(55.4, -2.4, 1.4, '#ffe07a') : '');
  s += r(-38, -33, 76, 33, par) + r(-38, -7, 76, 7, azul) + r(-38, -33, 76, 3, '#000', ' opacity=".08"');
  if (!v) s += p('M-30 -28 h14 v9 h-9 v5 h-5z M14 -14 h16 v7 h-16z', '#b98f66') + st('M-30 -24 h14 M-28 -20 h8 M16 -11 h12 M-24 -28 v9', '#94704d', 0.9);
  // porta e janelas
  s += r(-7, -23, 13, 23, azul, ' rx="1"') + r(-5.4, -21, 4.6, 19, '#000', ' opacity=".12"') + c(3.6, -11, 0.9, '#ffd23f');
  for (const x of [-29, 15]) s += r(x, -23, 14, 12, o.luz ? '#ffe08a' : '#bfe0ee') + r(x - 3.4, -23.6, 4, 13.2, azul) + r(x + 13.4, -23.6, 4, 13.2, azul) + st(`M${x + 7} -23 v12 M${x} -17 h14`, '#fff', 1);
  // telhado colonial
  s += p(`M-47 -31 L-33 -53 ${v ? 'L33 -53' : 'Q0 -49 33 -53'} L47 -31Z`, tel) + p('M-47 -31 L47 -31 L45.6 -28.6 L-45.6 -28.6Z', tel2);
  for (let i = -6; i <= 6; i++) s += st(`M${n(i * 5.2)} -52.4 L${n(i * 7.3)} -31.4`, tel2, 1, ' opacity=".55"');
  s += r(20, -62, 7, 13, '#e8dcc8') + r(19, -63.4, 9, 2.6, tel2);
  if (o.fumaca) s += `<g class="si-fum">${c(24, -68, 3, '#fff', ' opacity=".75"') + c(27, -75, 4.2, '#fff', ' opacity=".55"') + c(31, -84, 5.4, '#fff', ' opacity=".35"')}</g>`;
  if (o.antena) s += st('M-24 -50 v-13', '#6d7480', 1.6) + p('M-31 -68 q2 9 12 8 q-3 -9 -12 -8z', '#dfe5ea', ' stroke="#8b94a0" stroke-width=".8"') + st('M-25.6 -63 l4 -5', '#6d7480', 1.1) + (o.joao ? el(-18, -54, 4.6, 4, '#a5643b') + el(-17, -53.4, 1.7, 2.2, '#4a2a1a') : '');
  if (o.varanda) s += p('M-47 -31 L-70 -23 L-70 -20.6 L-38 -20.6 L-38 -31Z', tel) + r(-69, -21, 2.4, 21, '#8b5e3a') + r(-46, -21, 2, 21, '#8b5e3a') + r(-71, -1.6, 34, 2.4, '#c8a77d') + `<g class="si-rede" style="transform-origin:-56px -18px">${st('M-68 -16 Q-57 -3 -45 -16', '#ffc83d', 3.4) + st('M-66 -14.4 Q-57 -5 -47 -14.4', '#ff5a4e', 1.3)}</g>`;
  return s;
};
const galinheiro = () => el(2, 1, 20, 3, '#1f3a1a', ' opacity=".18"') + r(-14, -15, 28, 13, '#c08a52') + st('M-14 -11 h28 M-14 -7 h28', '#a37141', 0.9) + p('M-18 -14 L0 -26 L18 -14Z', '#b5462f') + p('M-18 -14 h36 l-1.6 2 h-32.8z', '#93361f') + p('M-4 -2 v-6 a4 4 0 0 1 8 0 v6z', '#43281a') + st('M-14 0 v-2 M14 0 v-2', '#7a5230', 1.8) + p('M-4 -2 L-12 1 h4 L4 -2z', '#d9b27c');
const curral = () => { let s = ''; for (let i = 0; i < 5; i++) s += r(i * 14 - 1.2, -14, 2.6, 14, '#8b6239', ' rx=".8"'); return s + r(-2, -12, 60, 2.2, '#a87a4a') + r(-2, -7, 60, 2.2, '#a87a4a'); };
const caixaDagua = () => st('M-7 0 L-5 -26 M7 0 L5 -26 M-6 -9 h12 M-5.6 -17 h11', '#8b6239', 1.8) + r(-8, -40, 16, 14, '#4d8fd0', ' rx="2"') + el(0, -40, 8, 2.4, '#7fb4e4');
const acude = (e, seco, brilho) => {
  const k = seco ? 0.66 : 1, w = 46 * k, h = 14.5 * k;
  return (seco ? el(0, 0, 46, 14.5, '#c9a877') + st('M-38 -3 l7 3 l-3 5 M32 -6 l-6 4 l5 5 M-20 11 l5 -4 M18 11 l-3 -4', '#a5834f', 0.9) : el(0, 1.6, 48, 15.6, '#6d8f49'))
    + el(0, 0, w, h, e === 1 ? '#6fa9b8' : '#58b2d6') + el(-3 * k, -2 * k, w * 0.86, h * 0.72, e === 1 ? '#93c3c4' : '#7ccbe6') + `<g class="si-agua">${st(`M${n(-22 * k)} ${n(-3 * k)} h${n(14 * k)} M${n(4 * k)} ${n(3 * k)} h${n(18 * k)} M${n(-14 * k)} ${n(6 * k)} h${n(10 * k)}`, '#e4f6fb', 1.1, ' opacity=".85"')}</g>`
    + (brilho || '') + st('M-45 -2 q-3 -9 -5 -12 M-43 -1 q0 -9 1 -14 M43 3 q3 -9 6 -11 M41 4 q0 -8 0 -13', '#5c8f3e', 1.4) + el(-42, -15.6, 1.3, 3, '#8a5a34') + el(41, -10, 1.3, 3, '#8a5a34');
};
const piscina = () => p('M-24 -7 h44 l8 14 h-60z', '#e9e2d4') + p('M-20 -4.6 h36 l5.6 9.4 h-47z', '#4fc3e8') + st('M-14 -1 h12 M4 2 h12', '#dff6fd', 1.2);
const cercaV = (x, dx) => { // a cerca do vizinho: anda dois palmos por ano
  let s = ''; const P = [];
  for (let i = 0; i <= 7; i++) { const t = i / 7, y = 150 + t * 170, k = 0.55 + t * 0.6; P.push([x + t * 30 - dx * (0.6 + t * 0.6), y, k]); }
  for (const f of [0.35, 0.72]) s += st('M' + P.map(q => `${n(q[0])} ${n(q[1] - 20 * q[2] * f)}`).join(' L'), '#8d8577', 0.8);
  for (const q of P) s += r(q[0] - 1.6 * q[2], q[1] - 20 * q[2], 3.2 * q[2], 20 * q[2], '#8b6239', ' rx="1"');
  return s;
};
const porteira = (nome, aberta) => {
  const nm = esc(nome), w = clamp(20 + nome.length * 6.1, 92, 178), s0 = r(6, 254, 6, 66, '#7a5230', ' rx="1.6"') + r(w - 10, 254, 6, 66, '#7a5230', ' rx="1.6"');
  const tab = aberta ? `<g transform="translate(12 0) skewY(16) scale(.46 1)">` : '<g transform="translate(12 0)">';
  const L0 = w - 22;
  let t = tab; for (let i = 0; i < 4; i++) t += r(0, 284 + i * 8.4, L0, 4.2, '#a87a4a', ' rx="1"'); t += st(`M2 ${312} L${L0 - 2} 286`, '#8b6239', 3) + r(0, 282, 4, 34, '#8b6239') + r(L0 - 4, 282, 4, 34, '#8b6239') + '</g>';
  return s0 + t + `<g>${r(1, 250, w, 22, '#8b5e34', ' rx="5"') + r(3, 252, w - 4, 18, '#b9854d', ' rx="4"') + st(`M8 257 h${w - 20} M12 266 h${w - 30}`, '#a57340', 0.9)}<text x="${n(w / 2 + 1)}" y="265.6" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="600" font-size="${nome.length > 20 ? 10.4 : 11.6}" fill="#fff8e6"${nome.length > 24 ? ` textLength="${n(w - 14)}" lengthAdjust="spacingAndGlyphs"` : ''}>${nm}</text></g>`;
};
const fogueira = () => st('M-9 0 L6 -5 M9 0 L-6 -5 M-10 -3 h20', '#6b4426', 3) + `<g class="si-fogo">${p('M-8 -3 Q-11 -14 -3 -19 Q-3 -13 1 -26 Q9 -17 7 -11 Q10 -12 9 -3 Q4 1 -8 -3Z', '#ff7a1f') + p('M-4 -3 Q-6 -11 0 -17 Q5 -10 5 -3Z', '#ffd23f')}</g>`;
const bandeirinhas = (x0, y0, x1, y1, q = 9) => { // barbante com caimento
  const B0 = ['#ff5a4e', '#ffc83d', '#14a39a', '#4d7cfe', '#f2709c', '#ffffff'], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 15; let s = st(`M${x0} ${y0} Q${n(mx)} ${n(my)} ${x1} ${y1}`, '#f2ead6', 0.8);
  for (let i = 1; i < q; i++) { const a = qb([x0, y0, mx, my, x1, y1], i / q); s += p(`M${n(a[0] - 3.4)} ${n(a[1])} h6.8 v9 l-3.4 -3 l-3.4 3z`, B0[i % 6]); }
  return s;
};

// lugares do pomar: o primeiro é o de honra, no quintal; o resto sobe o morro (o de trás é desenhado antes)
C.VAGAS = [[140, 216, 0.88], [56, 184, 0.62], [104, 172, 0.56], [18, 172, 0.55], [82, 152, 0.44], [40, 147, 0.42], [126, 151, 0.42], [150, 143, 0.38], [9, 145, 0.38], [62, 137, 0.34], [104, 137, 0.33], [325, 139, 0.36], [172, 158, 0.42]];
C.CANT = [[142, 226], [240, 226], [142, 272], [240, 272]];

// ======================================================================
// A CENA (360 x 320)
// d = { nome, e, noite, w: 'chuva'|'seca'|'frio'|'bom', casa, up: { gal, cur, acu, var, ant, for, pis }, ct: [{ s, k, i }], t: [{ k, i, f, fl, sd, placa, bal, kid }],
//       b: [{ k, cor, n }], pets: [{ k }], cer (palmos), eu: { p, h, c }, cas: { p, h, c }, mora, mato, causo, sd, festa, arr }
// hit: true acrescenta áreas de toque (data-si)
// ======================================================================
C.cena = (d, o = {}) => {
  let P0 = PAL[d.e]; const R = rng(d.sd || 7), up = d.up || {}, id = o.id || 'siA', seca = d.w === 'seca' && d.e !== 3, chuva = d.w === 'chuva' && (d.e === 0 || d.e === 3), frio = d.w === 'frio' && d.e === 2 && !d.festa;
  if (d.noite) P0 = Object.assign({}, P0, { ceu: ['#141b4d', '#2f3d86', '#7a68a8'] });
  const P = seca ? Object.assign({}, P0, { chao: '#cfc277', chao2: '#bfb064', morro: '#a9a65a', morro2: '#c0b566', capim: '#a39545' }) : P0;
  let s = `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${chuva ? '#7f9db3' : P.ceu[0]}"/><stop offset=".55" stop-color="${chuva ? '#b4c8d2' : P.ceu[1]}"/><stop offset="1" stop-color="${chuva ? '#dce6e4' : P.ceu[2]}"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.chao}"/><stop offset="1" stop-color="${P.chao2}"/></linearGradient><radialGradient id="${id}f"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>`;
  s += r(0, 0, 360, 330, `url(#${id}c)`);
  // sol, nuvens, serra
  const sol = [[300, 34], [52, 64], [292, 52], [60, 38]][d.e];
  if (!chuva && !d.noite) s += c(sol[0], sol[1], 26, '#fff6cf', ' opacity=".45"') + c(sol[0], sol[1], 15, d.e === 1 ? '#fff0b8' : d.e === 2 ? '#fffbe6' : '#ffe26a');
  const nuvem = (x, y, q, cor, cls) => `<g class="${cls || 'si-nuv'}">${g(x, y, q, el(0, 0, 26, 9, cor) + c(-11, -5, 9, cor) + c(3, -10, 12, cor) + c(15, -4, 8, cor))}</g>`;
  const cn = d.noite ? '#54609a' : chuva ? '#e3e9ec' : d.e === 1 ? '#fff1da' : '#ffffff';
  s += nuvem(90, 34, 1.05, cn) + nuvem(212, 24, 0.7, cn, 'si-nuv b') + (d.e !== 2 ? nuvem(330, 58, 0.62, cn) : '') + (chuva ? nuvem(150, 48, 1.3, '#c4d0d6') + nuvem(276, 40, 1.4, '#cdd8dc', 'si-nuv b') : '');
  if (d.e === 0 && !chuva) s += g(150, 74, 1, el(0, 0, 40, 10, '#fff') + c(-20, -8, 14, '#fff') + c(2, -18, 19, '#fff') + c(24, -8, 13, '#fff'), ' opacity=".8"');
  s += p('M0 112 L28 84 L58 100 L96 66 L134 96 L168 78 L206 102 L246 72 L286 98 L322 80 L360 100 V150 H0Z', P.serra) + p('M0 122 Q50 96 110 114 T230 110 T360 114 V160 H0Z', P.serra2);
  if (d.e === 2 && !d.noite) s += r(0, 104, 360, 14, '#fff', ' opacity=".45"') + el(120, 120, 110, 7, '#fff', ' opacity=".45"') + el(300, 116, 80, 6, '#fff', ' opacity=".4"');
  if (d.e === 0 || d.e === 3) s += st('M176 52 q4 -4 7 0 q4 -4 7 0 M194 62 q3 -3 5 0 q3 -3 5 0', '#3d5a6c', 1.3);
  // morros
  s += p('M0 136 Q60 104 140 130 T300 126 Q336 120 360 128 V200 H0Z', P.morro) + p('M0 158 Q50 128 120 146 Q200 166 280 144 Q330 134 360 146 V240 H0Z', P.morro2);
  s += p('M0 186 Q80 162 180 176 T360 168 V330 H0Z', `url(#${id}g)`);
  if (d.asfalto) s += p('M300 128 Q330 134 360 131 V137 Q330 141 296 134Z', '#6b6a75') + st('M306 131.5 Q332 136.6 360 134', '#ffe07a', 0.9, ' stroke-dasharray="5 4"');
  // tufos de capim e florzinhas
  for (let i = 0; i < 34; i++) { const x = R() * 360, y = 178 + R() * 140; s += st(`M${n(x)} ${n(y)} q-1.6 -4 -2.6 -5 M${n(x)} ${n(y)} v-5.4 M${n(x)} ${n(y)} q1.6 -4 2.8 -4.6`, P.capim, 1, ' opacity=".7"'); }
  if (d.e === 3 && !seca) for (let i = 0; i < 26; i++) { const x = R() * 360, y = 180 + R() * 138; s += c(x, y, 1.5, ['#fff', '#ffd23f', '#f2709c', '#c58cf0'][i % 4]); }
  if (d.mato) for (let i = 0; i < 60; i++) { const x = R() * 360, y = 184 + R() * 134; s += st(`M${n(x)} ${n(y)} q-3 -7 -5 -10 M${n(x)} ${n(y)} q0 -8 1 -13 M${n(x)} ${n(y)} q3 -7 6 -9`, i % 3 ? '#5f9440' : '#93a94c', 1.2); }
  // estrada de terra
  s += p('M34 330 Q56 276 118 250 Q190 222 214 196 Q222 186 236 180 L252 180 Q240 188 232 200 Q210 236 146 262 Q100 284 96 330Z', d.e === 1 || seca ? '#d6ab72' : '#d9b380') + st('M62 330 Q78 284 132 258 Q196 230 222 196', '#c49a63', 1.6, ' opacity=".6" stroke-dasharray="9 7"');
  if (chuva) s += el(96, 300, 12, 3, '#9dbfcf') + el(172, 236, 8, 2, '#9dbfcf');
  // pomar do morro (o de trás primeiro); a árvore de honra vem depois da casa
  const arv = (d.t || []).map((t, i) => { const vi = (t.v != null ? t.v : i) % C.VAGAS.length; return { t, i, vi, v: C.VAGAS[vi] }; });
  const des = a => g(a.v[0], a.v[1], a.v[2], C.arvore(Object.assign({ e: d.e }, a.t)), o.hit ? ` data-si="t${a.i}"` : '');
  const fundo = arv.filter(a => a.vi !== 0).sort((a, b) => a.v[1] - b.v[1]);
  s += fundo.map(des).join('');
  // construções
  if (d.casa != null) {
    s += g(326, 178, 0.8, caixaDagua());
    if (up.cur) s += g(288, 204, 0.86, curral());
    s += g(258, 186, 0.92, casa({ casa: d.casa, luz: d.noite || d.mora, fumaca: d.mora && !d.mato, antena: up.ant, joao: d.joao, varanda: up.var, forno: up.for, fogo: up.for && d.mora }), o.hit ? ' data-si="casa"' : '');
    if (up.pis) s += g(330, 210, 0.8, piscina());
  }
  if (up.gal) s += g(27, 212, 0.95, galinheiro());
  if (d.lapides) for (let i = 0; i < Math.min(5, d.lapides); i++) s += g(64 + i * 9, 199 + (i % 2) * 2, 0.7, p('M-3.4 0 v-4 a3.4 3.4 0 0 1 6.8 0 v4z', '#cfcac0') + c(4, -1, 1.3, '#f2709c') + c(5.8, -2.2, 1.1, '#ffd23f'));
  if (up.acu) s += g(56, 238, 0.94, acude(d.e, seca) + (seca ? '' : C.bicho('pat', 6, 3, 0.9, '', 0, 'si-pato') + C.bicho('pat', -16, 6, 0.75, '#c98d4a', 1)));
  // canteiros
  (d.ct || []).forEach((k, i) => { const v = C.CANT[i]; if (!v) return; s += g(v[0], v[1], 1, C.canteiro(Object.assign({ e: d.e, sd: i + 3 + (d.sd || 0) % 97, geada: frio, mato: d.mato, w: 94 }, k)), o.hit ? ` data-si="c${i}"` : ''); });
  const honra = arv.find(a => a.vi === 0); if (honra) s += des(honra);
  // cerca do vizinho, com a horta dele do outro lado
  if (!d.arr) s += cercaV(330, clamp(d.cer || 0, -6, 18) * 1.7);
  // bichos
  const Bp = { gal: [[50, 217, 1], [72, 213, 0.9], [14, 222, 0.9]], gan: [[108, 238, 0.95], [22, 262, 0.9]], bod: [[190, 208, 0.92], [104, 214, 0.85]], vac: [[306, 214, 0.86], [272, 212, 0.8]], bur: [[250, 210, 0.72], [318, 217, 0.8]], por: [[177, 222, 0.88], [100, 234, 0.9]], ove: [[104, 208, 0.8], [90, 226, 0.88]], cav: [[204, 188, 0.6]], cao: [[232, 214, 1.05], [110, 240, 1]], gat: d.casa != null && !d.noite ? [[247, 140, 0.8]] : [[222, 208, 0.9]] };
  const usado = {};
  for (const b of (d.b || []).concat(d.pets || [])) { const L0 = Bp[b.k]; if (!L0) continue; const i = usado[b.k] = (usado[b.k] || 0), q = L0[i % L0.length]; usado[b.k]++; s += g(0, 0, 1, C.bicho(b.k, q[0] + (i >= L0.length ? 13 : 0), q[1], q[2], b.cor, (i + (b.k === 'vac' || b.k === 'bur' ? 1 : 0)) % 2, b.k === 'gal' ? 'si-cisca' : ''), o.hit && b.id != null ? ` data-si="b${b.id}"` : ''); }
  // gente
  if (d.cas) s += pessoa(222, 224, 0.9, d.cas.p, d.cas.c, d.cas.h, 1, 1);
  if (d.eu) s += pessoa(d.cas ? 204 : 212, 226, d.eu.q || 0.95, d.eu.p, d.eu.c, d.eu.h, d.eu.q ? 0 : 1, 0);
  // varal
  if (d.mora && d.casa != null && !d.noite) s += g(up.for ? 184 : 296, up.for ? 155 : 170, up.for ? 0.78 : 0.86, st('M0 14 v-14 M34 16 v-14 M0 1 Q17 6 34 3', '#8b6239', 1.2) + r(4, 2, 6, 7, '#ff5a4e') + r(12, 3.4, 7, 6, '#fff') + r(22, 4, 5, 8, '#4d7cfe'));
  // marcas do causo da vez
  s += marca(d.causo, R);
  // porteira com o nome
  s += porteira(d.nome || 'Sítio', d.causo === 'porteira');
  // noite de festa junina: escurece tudo e acende o que é da festa
  if (d.noite) {
    s += p('M0 112 L28 84 L58 100 L96 66 L134 96 L168 78 L206 102 L246 72 L286 98 L322 80 L360 100 V330 H0Z', '#141a4a', ' opacity=".5"') + c(300, 38, 20, '#fdf6d2', ' opacity=".18"') + c(300, 38, 12.5, '#fdf6d2') + c(296, 35, 2.4, '#e8dcb0') + c(303, 42, 1.8, '#e8dcb0');
    for (let i = 0; i < 46; i++) s += c(R() * 360, R() * 78, 0.6 + R() * 0.7, '#fff', ' opacity=".9"');
    s += c(188, 206, 74, `url(#${id}f)`) + c(258, 176, 34, `url(#${id}f)`, ' opacity=".6"');
    for (const x of [236.7, 277.2]) s += r(x - 5, 165, 12.6, 11, '#ffe08a');
    s += bandeirinhas(112, 150, 226, 140, 10) + bandeirinhas(226, 140, 346, 152, 10) + bandeirinhas(120, 176, 216, 158, 8) + g(186, 226, 1.15, fogueira());
    s += pessoa(154, 226, 0.95, '#c98a5a', '#ff5a4e', '#3a2418', 1, 0) + pessoa(166, 229, 0.95, '#e3a878', '#ffc83d', '#5a3a1e', 1, 1) + pessoa(212, 229, 0.95, '#7c4a2a', '#14a39a', '#1e1614', 1, 1) + pessoa(226, 225, 0.8, '#f6c9a1', '#f2709c', '#b5651d', 0, 1);
  }
  if (d.noite) s += c(60, 262, 60, `url(#${id}f)`, ' opacity=".7"') + porteira(d.nome || 'Sítio', true);
  if (chuva) { let q = ''; for (let i = 0; i < 46; i++) { const x = R() * 370, y = R() * 320; q += `M${n(x)} ${n(y)} l-3 9 `; } s += `<g class="si-chu">${st(q, '#ffffff', 1, ' opacity=".55"')}</g>`; }
  if (d.e === 1 && !d.noite) for (let i = 0; i < 9; i++) s += el(R() * 360, 120 + R() * 180, 2, 1.1, '#d98a2b', ` transform="rotate(${Math.floor(R() * 90)} 180 200)"`);
  if (d.e === 3 && !d.noite) s += g(120, 196, 1, `<g class="si-bor">${el(-2, 0, 2.2, 1.6, '#f2709c') + el(2, 0, 2.2, 1.6, '#ffc83d')}</g>`);
  if (frio) s += r(0, 150, 360, 180, '#eef6ff', ' opacity=".2"');
  return s;
};
// o causo aparece no desenho antes de aparecer no texto
const marca = (k, R) => {
  switch (k) {
    case 'formiga': { let s = ''; for (let i = 0; i < 26; i++) { const t = i / 25, x = 356 - t * 124, y = 246 + Math.sin(t * 9) * 4 + t * 10; s += el(x, y, 1.6, 0.9, '#5b1f14') + (i % 3 ? '' : el(x + 0.6, y - 2, 2.4, 1.5, '#6cc04c')); } return s; }
    case 'onca': return g(60, -4, 1, el(24, 196, 24, 12, '#2f5b2c') + c(8, 192, 10, '#37693200'.slice(0, 7)) + el(12, 192, 13, 11, '#376932') + el(34, 191, 14, 11, '#3f7538') + c(20, 192, 2.6, '#ffe36b') + c(28, 192, 2.6, '#ffe36b') + el(20, 192, 0.8, 2.3, '#1e1b2e') + el(28, 192, 0.8, 2.3, '#1e1b2e'));
    case 'disco': return `<g class="si-disc">${p('M150 78 L128 132 L186 132 L164 78Z', '#fff7b0', ' opacity=".4"') + el(157, 74, 22, 6.4, '#a6adba') + p('M146 72 a11 10 0 0 1 22 0z', '#c9f3ff') + c(143, 75, 1.6, '#ff5a4e') + c(157, 77, 1.6, '#ffc83d') + c(171, 75, 1.6, '#14a39a')}</g>`;
    case 'porteira': return C.bicho('vac', 122, 316, 0.95, '#a55a2c', 0);
    case 'abelha': { let s = el(326, 142, 7, 9, '#c98a2e') + st('M320 139 h12 M319.6 143 h12.6 M321 147 h10', '#8f5a17', 0.9); for (let i = 0; i < 14; i++) s += c(308 + R() * 36, 126 + R() * 34, 1.1, i % 2 ? '#1e1b2e' : '#ffc83d'); return s; }
    case 'atola': return g(318, 246, 0.95, c(-8, -3, 7, '#26222e') + c(-8, -3, 3, '#ffc83d') + c(9, -1, 4.6, '#26222e') + r(-6, -14, 20, 9, '#d9402e', ' rx="2"') + r(-10, -24, 10, 12, '#d9402e', ' rx="2"') + r(-8.6, -22, 7, 7, '#bfe4f0') + el(0, 3, 22, 4, '#6b4a2e'));
    case 'raio': return p('M86 60 L70 104 L82 102 L68 146 L98 92 L84 94 L100 60Z', '#ffe36b', ' stroke="#fff" stroke-width="1.4"');
    case 'vidro': return g(136, 219, 1, r(-3, -8, 6, 8, '#bfe6ee', ' rx="1.6" stroke="#6fa4b3" stroke-width=".7"') + r(-2.6, -10, 5.2, 2.4, '#c79a5c') + r(-1.6, -6.6, 3.2, 5, '#fff3cf') + st('M5 -10 l2.6 -2.6 M6 -6 h3.6 M0 -13 v-3.4', '#fff', 1.1));
    case 'promessa': return g(140, 318, 1, r(-1.4, -30, 2.8, 30, '#8b6239') + r(28, -30, 2.8, 30, '#8b6239') + r(-8, -46, 48, 20, '#fff', ' stroke="#2f74b8" stroke-width="1.6" rx="1.6"') + `<text x="16" y="-38" text-anchor="middle" font-size="6" font-weight="800" font-family="Nunito,sans-serif" fill="#2f74b8">AQUI TEM</text><text x="16" y="-30" text-anchor="middle" font-size="7" font-weight="800" font-family="Nunito,sans-serif" fill="#e23b2e">ASFALTO*</text>`);
  }
  return '';
};

// envelope <svg> com largura total
C.svg = (d, o = {}) => `<svg class="si-svg" viewBox="0 14 360 306" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(o.alt || 'Desenho do sítio')}">${C.cena(d, o)}</svg>`;
// só uma árvore, grande, com chão e plaquinha (tela da árvore e momento do herdeiro)
C.retrato = (t, o = {}) => {
  const e = o.e != null ? o.e : 3, P = PAL[e], id = o.id || 'siR', tm = t.k === 'ban' ? 1 : C.tam(t.k, t.i), alt = { jab: 96, man: 106, aba: 104, jac: 108, pin: 98, ipe: 94 }[t.k] || 66, y = 158;
  const q = tm < 0.2 ? 3 : (56 + 82 * Math.min(1, tm)) / (alt * tm);
  return `<svg class="si-ret" viewBox="0 0 320 176" role="img" aria-label="${esc(o.alt || 'Desenho da árvore')}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.ceu[0]}"/><stop offset="1" stop-color="${P.ceu[2]}"/></linearGradient></defs>`
    + r(0, 0, 320, 176, `url(#${id})`) + c(270, 34, 22, '#fff6cf', ' opacity=".5"') + c(270, 34, 13, '#ffe26a') + el(60, 34, 24, 7, '#fff', ' opacity=".9"') + c(52, 29, 8, '#fff', ' opacity=".9"') + c(66, 26, 10, '#fff', ' opacity=".9"')
    + p('M0 128 Q80 100 170 120 T320 112 V176 H0Z', P.morro2) + p('M0 146 Q110 130 200 142 T320 138 V176 H0Z', P.chao)
    + (o.casa ? g(272, 146, 0.62, casa({ casa: 1, luz: 1, fumaca: 1, varanda: 1 })) : '')
    + (o.outra ? g(214, y + 2, 1.5, C.arvore({ k: t.k, i: 0, e, sd: 5, placa: 1 })) : '')
    + g(o.outra || o.casa ? 118 : 160, y, q, C.arvore(Object.assign({}, t, { e, big: 1, placa: 0 })))
    + (o.bacia ? g(o.outra || o.casa ? 186 : 236, 164, 1.2, el(0, 0, 17, 4, '#1f3a1a', ' opacity=".2"') + p('M-16 -9 h32 l-4 9 h-24z', '#c9d2dc') + el(0, -9, 16, 4.4, '#e8edf2') + [[-8, -10], [-3, -11.4], [2, -10], [7, -11], [-5, -8.6], [4, -8.4], [0, -12.6], [10, -9.4], [-11, -9.2]].map(b => c(b[0], b[1], 2.3, '#251030') + c(b[0] - 0.7, b[1] - 0.7, 0.6, '#b79ac2')).join('')) : '')
    + '</svg>';
};
// miniatura quadrada para linhas de lista
C.mini = t => { const tm = C.tam(t.k, t.i), alt = { jab: 100, man: 108, aba: 106, jac: 110, pin: 100, ipe: 96 }[t.k] || 68, q = tm < 0.2 ? 1.5 : Math.min(1.1, 36 / (alt * tm)); return `<svg viewBox="0 0 42 42" width="42" height="42" aria-hidden="true">${r(0, 0, 42, 42, '#dff3f7') + r(0, 34, 42, 8, '#9ad267') + g(21, 38, q, C.arvore(t))}</svg>`; };
C.miniCt = k => `<svg viewBox="0 -8 46 46" width="42" height="42" aria-hidden="true">${C.canteiro(Object.assign({ w: 46, sd: 4 }, k))}</svg>`;
C.miniB = (k, cor) => { const q = { gal: 2.1, gan: 1.5, bod: 1.15, vac: 0.86, bur: 0.8, por: 1.25, ove: 1.5 }[k] || 1; return `<svg viewBox="0 0 42 42" width="42" height="42" aria-hidden="true">${r(0, 0, 42, 42, '#dff3f7') + r(0, 32, 42, 10, '#9ad267') + C.bicho(k, k === 'vac' || k === 'bur' ? 17 : 19, 37, q, cor)}</svg>`; };

if (B.css) B.css(`
.si-cena{position:relative;margin:-8px -12px 0;overflow:hidden;background:#a9e2f3;line-height:0}
.si-svg{display:block;width:100%;height:auto;-webkit-user-select:none;user-select:none}
.si-svg [data-si]{cursor:pointer}
.si-ret{display:block;width:100%;height:auto;border-radius:16px}
.si-nuv{animation:si-nuv 38s ease-in-out infinite alternate}.si-nuv.b{animation-duration:54s;animation-direction:alternate-reverse}
@keyframes si-nuv{from{transform:translateX(-14px)}to{transform:translateX(26px)}}
.si-fum{animation:si-fum 5s ease-in-out infinite alternate}@keyframes si-fum{from{transform:translate(0,2px)}to{transform:translate(4px,-3px)}}
.si-agua{animation:si-agua 4s ease-in-out infinite alternate}@keyframes si-agua{from{transform:translateX(-3px)}to{transform:translateX(4px)}}
.si-bal,.si-rede{animation:si-bal 3.4s ease-in-out infinite alternate}@keyframes si-bal{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
.si-rede{animation-duration:5s}
.si-cisca{animation:si-cisca 2.6s steps(1) infinite}@keyframes si-cisca{0%,60%{transform:none}65%,80%{transform:rotate(16deg)}72%{transform:rotate(4deg)}}
.si-pato{animation:si-pato 9s ease-in-out infinite alternate}@keyframes si-pato{from{transform:translateX(-7px)}to{transform:translateX(8px)}}
.si-rabo{transform-box:fill-box;transform-origin:100% 100%;animation:si-rabo .5s ease-in-out infinite alternate}@keyframes si-rabo{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
.si-fogo{transform-origin:0 0;animation:si-fogo .7s ease-in-out infinite alternate}@keyframes si-fogo{from{transform:scale(1,.94)}to{transform:scale(.94,1.1)}}
.si-disc{animation:si-pato 3s ease-in-out infinite alternate}
.si-bor{animation:si-bor 7s ease-in-out infinite alternate}@keyframes si-bor{0%{transform:translate(-20px,8px)}50%{transform:translate(12px,-12px)}100%{transform:translate(46px,4px)}}
.si-chu{animation:si-chu .55s linear infinite}@keyframes si-chu{from{transform:translate(2px,-8px)}to{transform:translate(-1px,2px)}}
@media (prefers-reduced-motion:reduce){.si-cena *,.si-ret *{animation:none!important}}
.si-parada *{animation:none!important}
`);
})();
