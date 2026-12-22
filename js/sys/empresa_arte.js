/* BoboLife — as fachadas dos negócios, desenhadas em SVG na hora (sem imagem e sem fonte de fora). Prefixo em_.
   CARREGAR ANTES de js/sys/empresa.js. Só desenha: não guarda estado nem mexe na vida.

   B.fachada.svg(d, o) → texto SVG 360x220
   d = { k: tipo de SP.BIZ, nv: tamanho 0..3, nome, y0: ano de fundação, ano: ano da cena, tinta: anos desde a última pintura,
         fama: 0..100, cor: índice de FA.CORES, let: estilo do letreiro (FA.LETRAS), pto: ponto (FA.fundos), seed,
         gente: [pessoas para B.avatar] (até 3, atrás do balcão), cad: { v: 1 sentado | 0 cadeira vazia, p: pessoa } (o freguês de sempre),
         viz: { n: nome, c: cor } (a loja do lado), ex: 'letras' (enfeites: veja EXTRA), faixa: texto curto, un: unidades, fim: 1 fechou, hoje: título da placa }
   o = { mini: 1 } sem rostos e sem miudezas (listas) */
'use strict';
(function () {
const B = window.B;
const FA = B.fachada = {};
const W = 360, H = 220, CH = 178; // CH: altura do chão
const INK = '#1e1b2e';

// ---------- cor, sorteio com semente, números curtos ----------
const n1 = v => { const r = Math.round(v * 10) / 10; return r === 0 ? 0 : r; };
const rgb = h => { h = h.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (y[i] - v) * t))).toString(16).padStart(2, '0')).join(''); };
const esc = s => B.esc(String(s ?? ''));
const semente = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h >>>= 0; return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
FA.semente = semente;
FA.CORES = [
  { n: 'Tomate', a: '#ff5a4e', b: '#fff4ec', p: '#ffd9b8' }, { n: 'Sol', a: '#ffb81f', b: '#fff8e2', p: '#ffeec2' }, { n: 'Mar', a: '#2f7fd6', b: '#eef6ff', p: '#cfe4f7' },
  { n: 'Horta', a: '#2f9e5b', b: '#f1fbef', p: '#d6edcd' }, { n: 'Uva', a: '#8a55d6', b: '#f8f1ff', p: '#e2d4f5' }, { n: 'Chiclete', a: '#f0629a', b: '#fff1f7', p: '#ffd5e4' },
  { n: 'Turquesa', a: '#14a39a', b: '#ecfbf8', p: '#c5ebe4' }, { n: 'Asfalto', a: '#3a3650', b: '#ffc83d', p: '#d9d7e2' }
];
FA.LETRAS = [{ k: 'pin', n: 'Pintado à mão' }, { k: 'luz', n: 'Luminoso' }, { k: 'neo', n: 'Neon' }, { k: 'azu', n: 'Azulejo' }, { k: 'lou', n: 'Lousa e giz' }];

// ---------- formas ----------
const R = (x, y, w, h, f, o = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${f}" ${o}/>`;
const T3 = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`, T2 = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const P = (d, f = 'none', o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const C = (x, y, r, f, o = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" ${o}/>`;
const E = (x, y, a, b, f, o = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}" ${o}/>`;
const L = (x1, y1, x2, y2, c, w = 1.6) => `<path d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const FT = "font-family=\"Fredoka,Nunito,system-ui,sans-serif\"";
// larguras aproximadas da fonte do jogo, para o nome sempre caber
const larg = s => { let t = 0; for (const c of String(s)) t += /[ilI.,'’!|:]/.test(c) ? 0.3 : /[mwMW&@]/.test(c) ? 0.88 : /[A-ZÀ-Ú]/.test(c) ? 0.68 : c === ' ' ? 0.26 : /[frtj]/.test(c) ? 0.42 : 0.56; return t || 1; };
const texto = (s, x, y, w, max, f, o = '') => { const fs = Math.min(max, w / larg(s)); return `<text x="${n1(x)}" y="${n1(y + fs * 0.35)}" font-size="${n1(fs)}" text-anchor="middle" fill="${f}" ${FT} font-weight="600" ${o}>${esc(s)}</text>`; };
// quebra em até 2 linhas, o mais equilibrado possível
const quebra = s => { s = String(s || ''); const w = s.split(' '); if (larg(s) < 6.4 || w.length < 2) return [s]; let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.max(larg(a), larg(b)); if (!best || d < best.d) best = { d, l: [a, b] }; } return best.l; };

// ---------- gente (de corpo inteiro, simples) ----------
const PELE = () => B.SKINS || ['#f6c9a1'];
const CAB = ['#1d1713', '#3d2616', '#5c3a1e', '#a86a2c', '#7a3420', '#c9c4bd'];
const ROUPA = ['#ff5a4e', '#2bb3a3', '#4d7cfe', '#ffb627', '#8e5cf0', '#3fbf6f', '#f2709c', '#5bc0eb', '#e8e4da', '#6b6480'];
// pessoa em pé, com os pés em (x, y); s = altura
const pessoa = (r, x, y, s, o = {}) => {
  const u = s / 40, pele = o.pele || PELE()[Math.floor(r() * PELE().length)], cab = o.cab || CAB[Math.floor(r() * CAB.length)], cam = o.cam || ROUPA[Math.floor(r() * ROUPA.length)], calca = ['#33405f', '#4a4458', '#7a6a58', '#26303f'][Math.floor(r() * 4)];
  const saia = r() < 0.3, est = Math.floor(r() * 4), vira = o.vira || (r() < 0.5 ? -1 : 1);
  let g = `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(u * 100) / 100})">`;
  g += saia ? P('M-6 -15L-8.5 -6H8.5L6 -15Z', calca, T2) + L(-3, -6, -3, -0.6, pele, 3) + L(3, -6, 3, -0.6, pele, 3) : P('M-5.6 -16H5.6L5 -1H1L0 -11L-1 -1H-5Z', calca, T2);
  g += P('M-6.6 -14Q-7.4 -25.6 0 -25.6Q7.4 -25.6 6.6 -14Z', cam, T2);
  if (o.avental) g += P('M-4.4 -21H4.4L5.2 -10H-5.2Z', '#fff', 'opacity=".95"');
  g += o.braco ? L(5 * vira, -22, 11 * vira, -27, pele, 2.6) : L(6.6, -22, 8, -14.6, pele, 2.4) + L(-6.6, -22, -8, -14.6, pele, 2.4);
  if (est === 1 && !o.costas) g += P('M-7.4 -31Q-8.6 -21 -5.6 -21H5.6Q8.6 -21 7.4 -31Z', cab);
  g += C(0, -31.6, 7, pele, T2);
  g += o.costas ? P(est === 1 ? 'M-7.4 -31Q-7.6 -39.4 0 -39.4Q7.6 -39.4 7.4 -31Q7.8 -22 0 -22Q-7.8 -22 -7.4 -31Z' : 'M-7.2 -31Q-7.4 -39.4 0 -39.4Q7.4 -39.4 7.2 -31Q5 -27 0 -27Q-5 -27 -7.2 -31Z', cab, T2)
    : P(est === 2 ? 'M-7.6 -31.5Q-9.6 -42 0 -41.6Q9.6 -42 7.6 -31.5Q6 -36.4 0 -36.4Q-6 -36.4 -7.6 -31.5Z' : 'M-7.2 -31.6Q-7.6 -39.8 0 -39.8Q7.6 -39.8 7.2 -31.6Q5 -36 -1 -35.4Q-5 -35 -7.2 -31.6Z', cab) + C(-2.4 + vira * 0.8, -31, 0.95, INK) + C(2.4 + vira * 0.8, -31, 0.95, INK) + P(`M${-1.8 + vira * 0.6} -27.8Q${vira * 0.6} -26.4 ${1.8 + vira * 0.6} -27.8`, 'none', T2.replace('1.6', '1'));
  if (est === 3) g += P('M-7.6 -34.4Q-7 -41 0 -41Q7 -41 7.6 -34.4Z', cam, T2) + L(7 * vira, -34.6, 11 * vira, -34.2, INK, 2.2);
  if (o.sacola) g += R(6.4, -14, 6, 7, '#fff', T2) + P('M7.8 -14Q9.4 -17.4 11 -14', 'none', T2.replace('1.6', '1'));
  if (o.chuva) g += P('M-13 -43Q-12 -56 0 -56Q12 -56 13 -43Q8.6 -46 4.4 -43Q0 -46 -4.4 -43Q-8.6 -46 -13 -43Z', cam, T2) + L(0, -43, 7, -24, INK, 1.4);
  return g + '</g>';
};
// rosto de verdade (o mesmo avatar do jogo), para a janela do balcão
const rosto = (p, x, y, s) => { let v = ''; try { v = B.avatar(p, { plain: true }); } catch (e) { v = ''; } const i = v.indexOf('>'); return !v.startsWith('<svg') ? '' : `<svg x="${n1(x)}" y="${n1(y)}" width="${n1(s)}" height="${n1(s)}" viewBox="0 0 100 100">${v.slice(i + 1)}`; };
const mosca = (x, y, v = 1) => `<g transform="translate(${n1(x)} ${n1(y)})">${P(`M${-22 * v} 9Q${-14 * v} -5 ${-9 * v} 2T${-3 * v} 0`, 'none', `stroke="${INK}" stroke-width="1" stroke-dasharray="1.6 2.4" stroke-linecap="round" opacity=".7"`)}${E(-1.6, -2.6, 2.6, 1.5, '#fff', `stroke="${INK}" stroke-width=".8" transform="rotate(-30)"`)}${E(1.6, -2.4, 2.6, 1.5, '#fff', `stroke="${INK}" stroke-width=".8" transform="rotate(30)"`)}${E(0, 0, 2.7, 1.9, INK)}</g>`;
const planta = (x, y, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${P('M0 -10Q-11 -16 -9 -25Q-1 -22 0 -12Q-3 -27 3 -32Q8 -24 1 -12Q4 -22 12 -23Q11 -13 0 -10Z', '#3f9b57', T2)}${P('M-6.4 -11H6.4L5 0H-5Z', '#c96a42', T2)}</g>`;
const gato = (x, y, c = '#e0a15a') => `<g transform="translate(${n1(x)} ${n1(y)})">${P('M8 -2Q16 -4 13 -13', 'none', `stroke="${INK}" stroke-width="5" stroke-linecap="round"`)}${P('M8 -2Q16 -4 13 -13', 'none', `stroke="${c}" stroke-width="2.4" stroke-linecap="round"`)}${P('M-7 0Q-9 -10 0 -11Q10 -11 10 0Z', c, T2)}${P('M-12 -10L-11.4 -18L-7.4 -15.4H-3.4L0.4 -18L1 -10Q0 -5 -5.6 -5Q-11 -5 -12 -10Z', c, T2)}${C(-8, -11, 0.9, INK)}${C(-3.2, -11, 0.9, INK)}${P('M-6.4 -8.8L-5.6 -8L-4.8 -8.8', 'none', T2.replace('1.6', '1'))}</g>`;
const arvore = (x, y, s, c = '#7cb98a') => R(x - 2 * s, y - 16 * s, 4 * s, 16 * s, mix(c, '#5b4634', 0.6)) + C(x, y - 24 * s, 12 * s, c) + C(x - 9 * s, y - 18 * s, 8 * s, c) + C(x + 9 * s, y - 18 * s, 8 * s, c);
const coqueiro = (x, y, h, t = 6) => { const X = x + t, Y = y - h; let s = P(`M${n1(x - 3)} ${n1(y)}Q${n1(x + t * 0.2)} ${n1(y - h * 0.5)} ${n1(X - 1.6)} ${n1(Y)}H${n1(X + 1.6)}Q${n1(x + t * 0.5 + 3)} ${n1(y - h * 0.5)} ${n1(x + 3)} ${n1(y)}Z`, '#a97b4f', T2); for (const [a, b, c, d] of [[-20, 2, -11, -12], [-15, 13, -14, -3], [20, 1, 11, -13], [16, 12, 14, -4], [3, -15, -2, -9]]) s += P(`M${n1(X)} ${n1(Y)}Q${n1(X + c)} ${n1(Y + d)} ${n1(X + a)} ${n1(Y + b)}Q${n1(X + c * 0.7)} ${n1(Y + d * 0.25 + 2)} ${n1(X)} ${n1(Y)}Z`, '#3f9b57', T2.replace('1.6', '1.2')); return s + C(X - 1.6, Y + 2, 2.2, '#7a5230') + C(X + 2, Y + 2.4, 2.2, '#7a5230'); };

// ---------- céu, bairro e chão ----------
const CEU = { sol: ['#cdeaff', '#f2faff'], tarde: ['#ffd9a8', '#fff0d8'], nublado: ['#dde4ea', '#f1f3f4'], chuva: ['#b9c6d2', '#dbe3e9'], noite: ['#2c2f5c', '#4a4a7e'] };
const nuvem = (x, y, s, c) => P(`M${n1(x - 16 * s)} ${n1(y)}Q${n1(x - 20 * s)} ${n1(y - 9 * s)} ${n1(x - 9 * s)} ${n1(y - 9 * s)}Q${n1(x - 5 * s)} ${n1(y - 17 * s)} ${n1(x + 4 * s)} ${n1(y - 12 * s)}Q${n1(x + 15 * s)} ${n1(y - 13 * s)} ${n1(x + 16 * s)} ${n1(y)}Z`, c);
const janelas = (x, y, w, h, nx, ny, c) => { let s = ''; const dx = w / nx, dy = h / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += R(x + dx * (i + 0.28), y + dy * (j + 0.28), dx * 0.44, dy * 0.44, c); return s; };
FA.fundos = {
  casa: (r, t, c) => { let s = P(`M14 118L62 88L110 118V${CH}H14Z`, c) + P('M8 121L62 86L116 121', 'none', `stroke="${mix(c, '#b5654a', 0.5)}" stroke-width="6" stroke-linejoin="round"`); s += R(236, 116, 110, CH - 116, mix(c, '#ffffff', 0.15)) + L(250, 126, 336, 122, '#8d8894', 1.2); ['#ff9d8f', '#fff', '#9cc7f2', '#ffe08a'].forEach((k, i) => { s += R(258 + i * 19, 125 - i * 0.9, 12, 15, mix(k, c, 0.25)); }); return s; },
  escola: (r, t, c) => R(212, 96, 160, CH - 96, mix(c, '#ffe3a3', 0.55)) + janelas(222, 104, 140, 40, 5, 1, mix(c, '#7da5c6', 0.7)) + R(212, 150, 160, 28, mix(c, '#7fb3e6', 0.55)) + texto('E. M. DO BAIRRO', 300, 100, 90, 8, mix(c, INK, 0.45)) + [0, 1, 2, 3, 4].map(i => C(228 + i * 30, 164, 5, ['#ff8d80', '#ffd25e', '#8ed3a4', '#c5a4ef', '#ffb4cf'][i])).join('') + arvore(24, CH, 1.7, mix(c, '#6faf7d', 0.6)),
  centro: (r, t, c) => { let s = ''; [[0, 44, 44], [40, 78, 38], [250, 30, 46], [292, 62, 34], [322, 14, 44]].forEach(([x, y, w], i) => { const k = mix(c, '#8fa0b8', 0.3 + (i % 3) * 0.08); s += R(x, y, w, CH - y, k) + janelas(x + 3, y + 5, w - 6, CH - y - 30, 3, 9, mix(k, t ? '#ffe08a' : '#ffffff', t ? 0.7 : 0.4)); }); return s; },
  esquina: (r, t, c) => R(-4, 100, 62, CH - 100, mix(c, '#e6b99b', 0.45)) + janelas(2, 106, 54, 40, 2, 1, mix(c, '#8b9fb5', 0.6)) + R(296, 82, 80, CH - 82, mix(c, '#b9c8a8', 0.45)) + janelas(302, 90, 66, 54, 3, 2, mix(c, '#8b9fb5', 0.6)) + arvore(20, CH, 1.2, mix(c, '#6faf7d', 0.6)),
  rodov: (r, t, c) => { const k = mix(c, '#93a5b3', 0.45); return P(`M206 92Q290 70 374 92V${CH}H206Z`, k) + R(212, 104, 160, 9, mix(k, '#2f6fd6', 0.5)) + texto('RODOVIÁRIA', 292, 108.5, 90, 7.4, '#fff') + R(246, 128, 118, 40, mix(c, '#ffb627', 0.5), 'rx="6"') + janelas(250, 131, 108, 18, 6, 1, mix(c, '#5d7f99', 0.7)) + C(270, 170, 7, '#5b5866') + C(338, 170, 7, '#5b5866') + R(0, 112, 40, CH - 112, mix(c, '#d1b8a0', 0.4)); },
  praca: (r, t, c) => { const k = mix(c, '#fff', 0.35), v = mix(c, '#6faf7d', 0.6); return P(`M292 ${CH}V96L306 78V52L317 34L328 52V78L342 96V${CH}Z`, k) + L(317, 34, 317, 24, mix(c, INK, 0.4), 1.6) + L(313, 28, 321, 28, mix(c, INK, 0.4), 1.6) + C(317, 66, 5, mix(c, '#7da5c6', 0.7)) + P(`M310 ${CH}V140Q317 128 324 140V${CH}Z`, mix(c, '#8a5a3a', 0.6)) + arvore(24, CH, 2, v) + arvore(270, CH, 1.5, v) + arvore(352, CH, 1.4, v); },
  feira: (r, t, c) => { let s = ''; [[-14, '#8ed3a4'], [28, '#ffd25e'], [250, '#9cc7f2'], [294, '#ffb4cf'], [336, '#ff9d8f']].forEach(([x, k]) => { const q = mix(k, c, 0.35); s += P(`M${x} 126L${x + 20} 112L${x + 40} 126Z`, q) + R(x + 2, 126, 36, 6, mix(q, '#ffffff', 0.4)) + R(x + 5, 132, 2, CH - 132, mix(c, INK, 0.35)) + R(x + 33, 132, 2, CH - 132, mix(c, INK, 0.35)) + R(x + 2, 152, 36, 14, mix(c, '#c79a6b', 0.5)); for (let i = 0; i < 5; i++) s += C(x + 7 + i * 6.5, 150, 3.4, mix(['#ff7a5c', '#7cc36a', '#ffb627'][(i + x + 20) % 3 | 0] || '#7cc36a', c, 0.25)); }); return s; },
  praia: (r, t, c) => R(0, 112, W, 40, mix(t ? '#24406b' : '#5fc3de', c, 0.1)) + [0, 1, 2, 3, 4, 5].map(i => P(`M${i * 66 - 8} ${122 + (i % 3) * 9}q8 -4 16 0t16 0`, 'none', 'stroke="#fff" stroke-width="1.6" opacity=".7"')).join('') + P(`M0 150Q90 142 180 150T360 148V${CH + 20}H0Z`, t ? '#b59a72' : '#ffe2a8'),
  morro: (r, t, c) => { let s = P(`M-10 ${CH}Q60 70 160 104Q250 40 372 110V${CH}Z`, mix(c, '#7fae78', 0.5)); [[20, 128], [48, 112], [80, 118], [250, 84], [276, 98], [304, 86], [330, 106], [262, 122], [300, 124]].forEach(([x, y], i) => { const k = mix(['#ff9d8f', '#ffd25e', '#9cc7f2', '#c5a4ef', '#8ed3a4'][i % 5], c, 0.3); s += R(x, y, 20, 18, k) + R(x + 4, y + 5, 5, 5, mix(c, '#5d7f99', 0.7)) + R(x + 12, y + 7, 5, 11, mix(k, INK, 0.35)); }); return s; },
  distrito: (r, t, c) => { const k = mix(c, '#93a0a8', 0.4); return P(`M0 ${CH}V122L30 106V122L60 106V122L90 106V${CH}Z`, k) + R(286, 70, 12, CH - 70, k) + R(312, 84, 12, CH - 84, k) + R(270, 128, 100, CH - 128, mix(k, '#ffffff', 0.15)) + nuvem(300, 62, 0.8, mix(c, '#ffffff', 0.5)) + nuvem(326, 78, 0.6, mix(c, '#ffffff', 0.5)); },
  vidro: (r, t, c) => { let s = ''; [[-6, 58, 44], [36, 92, 30], [282, 26, 40], [320, 66, 46]].forEach(([x, y, w], i) => { const k = mix(c, '#7fb0cf', 0.35 + (i % 2) * 0.12); s += R(x, y, w, CH - y, k); for (let j = 0; j < 9; j++) s += R(x, y + 6 + j * 14, w, 1.4, mix(k, '#ffffff', 0.4)); }); return s; }
};
const cena = (d, r, mini) => {
  const q = r(), pto = FA.fundos[d.pto] ? d.pto : 'esquina';
  const cl = d.fim ? 'nublado' : (d.fama || 0) < 25 ? 'nublado' : q < 0.5 ? 'sol' : q < 0.68 ? 'tarde' : q < 0.8 ? 'chuva' : q < 0.9 ? 'nublado' : 'noite';
  const [a, b] = CEU[cl], noite = cl === 'noite', fim = d.fim;
  let s = R(0, 0, W, H, a) + R(0, 78, W, CH - 78, b, 'opacity=".75"');
  if (cl === 'sol') s += C(326, 30, 15, '#ffd34d') + nuvem(70, 40, 1.1, '#fff') + nuvem(230, 26, 0.8, '#fff');
  if (cl === 'tarde') s += C(300, 74, 20, '#ffb35c') + nuvem(90, 46, 1.2, '#ffe9cc');
  if (cl === 'nublado') s += nuvem(60, 42, 1.4, '#c9d2d9') + nuvem(210, 30, 1.2, '#d3dadf') + nuvem(320, 46, 1.3, '#c9d2d9');
  if (cl === 'chuva') s += nuvem(70, 36, 1.7, '#93a3b3') + nuvem(200, 28, 1.6, '#a3b1bf') + nuvem(318, 38, 1.6, '#93a3b3');
  if (noite) { s += C(324, 30, 13, '#fff3c4') + C(330, 26, 12, a); for (let i = 0; i < 14; i++) s += C(r() * W, r() * 76, 0.9, '#fff'); }
  s += FA.fundos[pto](r, noite, mix(b, noite ? '#2c2f5c' : '#b9b3bd', noite ? 0.55 : 0.28));
  // futuro: um entregador que não precisa de calçada
  if (d.ano >= 2055 && !fim && !mini) { const x = 40 + r() * 60, y = 22 + r() * 16; s += L(x - 11, y - 4, x + 11, y - 4, INK, 1.6) + L(x - 14, y - 5.6, x - 6, y - 5.6, '#6b6480', 1.2) + L(x + 6, y - 5.6, x + 14, y - 5.6, '#6b6480', 1.2) + R(x - 5, y - 4, 10, 5, '#e8e4da', T2) + L(x, y + 1, x, y + 6, INK, 1) + R(x - 5, y + 6, 10, 8, '#d9a066', T2); }
  const praia = pto === 'praia';
  s += R(0, CH, W, 17, praia ? '#f2d08f' : '#cfcac0') + R(0, CH + 17, W, H, praia ? '#e9c680' : noite ? '#3b3950' : '#6f6b7a');
  if (!praia) s += R(0, CH + 15.4, W, 2.6, '#a9a398') + [0, 1, 2, 3, 4].map(i => R(18 + i * 80, H - 13, 34, 3, noite ? '#8d89a3' : '#e7e3d8', 'rx="1.5"')).join('');
  if (!praia && (pto === 'centro' || pto === 'esquina' || pto === 'praca') && !mini) for (let i = 0; i < 9; i++) s += P(`M${i * 44 - 10} ${CH + 6}q11 -5 22 0t22 0`, 'none', 'stroke="#8f8a80" stroke-width="2.6"');
  s += L(0, CH, W, CH, INK, 2);
  return { s, noite, chuva: cl === 'chuva', cl };
};

// ---------- peças da loja ----------
const toldo = (x, y, w, h, a, b, n, o = {}) => {
  const k = Math.max(4, Math.round(w / (n || 15))), dx = w / k, e = o.e == null ? 6 : o.e; let s = '';
  for (let i = 0; i < k; i++) { const c = i % 2 ? b : a, x1 = x + i * dx, x2 = x1 + dx, t1 = x + e + (w - 2 * e) * i / k, t2 = x + e + (w - 2 * e) * (i + 1) / k; s += P(`M${n1(t1)} ${n1(y)}H${n1(t2)}L${n1(x2)} ${n1(y + h)}Q${n1(x2 - dx / 2)} ${n1(y + h + dx * 0.62)} ${n1(x1)} ${n1(y + h)}Z`, c, `stroke="${INK}" stroke-width="1"`); }
  return s + P(`M${n1(x + e)} ${n1(y)}H${n1(x + w - e)}L${n1(x + w)} ${n1(y + h)}M${n1(x + e)} ${n1(y)}L${n1(x)} ${n1(y + h)}`, 'none', T3);
};
const letreiro = (d, x, y, w, h, c, r, o = {}) => {
  const st = (FA.LETRAS[d.let] || FA.LETRAS[0]).k, ls = quebra(d.nome), n = ls.length, tin = d.pat, noite = o.noite;
  const F = { pin: [c.a, '#fff'], luz: ['#fff', mix(c.a, INK, c.a === '#ffb81f' ? 0.45 : 0.12)], neo: ['#221f38', mix(c.a, '#ffffff', 0.45)], azu: ['#f7f9fc', '#1f5fae'], lou: ['#2d3a36', '#f6f3e6'] }[st];
  const bg = mix(F[0], '#cfc6b4', tin * 0.35), fg = F[1];
  let s = R(x, y, w, h, bg, `rx="${st === 'azu' || st === 'pin' ? 2 : 7}" ${T3}`);
  if (st === 'azu') { for (let i = 1; i < Math.round(w / 13); i++) s += L(x + i * w / Math.round(w / 13), y + 1.4, x + i * w / Math.round(w / 13), y + h - 1.4, '#d6dfeb', 0.8); s += R(x + 3, y + 3, w - 6, h - 6, 'none', 'stroke="#1f5fae" stroke-width="1.4"'); }
  if (st === 'luz') s += R(x + 3, y + 3, w - 6, h - 6, 'none', `rx="5" stroke="${mix(c.a, '#ffffff', 0.35)}" stroke-width="1.6"`);
  if (st === 'lou') s += R(x, y, w, h, 'none', 'rx="7" stroke="#8a5a3a" stroke-width="3.4"');
  if (st === 'pin') s += R(x + 3, y + 3, w - 6, h - 6, 'none', 'stroke="#fff" stroke-width="1" opacity=".55"');
  const lh = (h - 7) / n, out = [];
  ls.forEach((t, i) => {
    const X = x + w / 2, Y = y + 3.5 + lh * (i + 0.5), mx = Math.min(lh * (n > 1 ? 1.02 : 0.86), 25);
    // letreiro velho sem tinta: uma letra escorrega
    const fs = Math.min(mx, (w - 14) / larg(t));
    if (tin > 0.78 && i === n - 1 && t.length > 4 && !o.inteiro) {
      let k = 1 + Math.floor(r() * (t.length - 2)); if (t[k] === ' ') k++;
      const cs = [...t], tot = larg(t) * fs; let xx = X - tot / 2, g = '';
      cs.forEach((ch, j) => { const lw = larg(ch) * fs; if (ch !== ' ') g += `<text x="${n1(xx + lw / 2)}" y="${n1(Y + fs * 0.35)}" font-size="${n1(fs)}" text-anchor="middle" fill="${fg}" ${FT} font-weight="600"${j === k ? ` transform="rotate(24 ${n1(xx + lw / 2)} ${n1(Y - fs * 0.2)}) translate(0 ${n1(fs * 0.3)})"` : ''}>${esc(ch)}</text>`; xx += lw; });
      out.push(g);
    } else out.push(texto(t, X, Y, w - 14, mx, fg, st === 'neo' ? `stroke="${c.a}" stroke-width=".7"` : st === 'lou' ? 'font-style="italic"' : ''));
  });
  if (noite && (st === 'neo' || st === 'luz')) s = R(x - 5, y - 5, w + 10, h + 10, mix(c.a, '#ffffff', 0.3), 'rx="12" opacity=".35"') + s;
  return s + out.join('');
};
const placaDesde = (d, x, y, ouro) => { const t = `DESDE ${d.y0}`; return `<g transform="translate(${n1(x)} ${n1(y)})">${R(-25, -7, 50, 14, ouro ? '#ffd76a' : '#7a4a2b', `rx="4" ${T2}`)}${R(-22.6, -4.8, 45.2, 9.6, 'none', `rx="2.4" stroke="${ouro ? '#a8741a' : '#e9c48f'}" stroke-width=".9"`)}${texto(t, 0, 0, 40, 7.6, ouro ? INK : '#fff3dc')}</g>`; };
const porta = (x, y, w, h, c, o = {}) => R(x, y, w, h, o.aberta ? '#3b3240' : mix('#9fc8dd', '#ffffff', 0.25), T3) + (o.aberta ? P(`M${n1(x)} ${n1(y)}L${n1(x - w * 0.42)} ${n1(y + 4)}V${n1(y + h)}H${n1(x)}Z`, mix(c, '#ffffff', 0.15), T2) + C(x - w * 0.32, y + h * 0.52, 1.5, INK) : L(x + w * 0.5, y + 2, x + w * 0.5, y + h - 1, INK, 1.4) + C(x + w * 0.4, y + h * 0.5, 1.3, INK) + C(x + w * 0.6, y + h * 0.5, 1.3, INK));
const janela = (x, y, w, h, noite, o = '') => R(x, y, w, h, noite ? '#ffe39a' : '#cfe9f4', T3 + ' ' + o) + (noite ? '' : P(`M${n1(x + w * 0.12)} ${n1(y + h - 2)}L${n1(x + w * 0.34)} ${n1(y + 2)}H${n1(x + w * 0.46)}L${n1(x + w * 0.24)} ${n1(y + h - 2)}Z`, '#fff', 'opacity=".45"'));
const balcaoGente = (d, x, y, w, h, mini) => { // rostos de verdade na janela, com as cabeças acima do balcão
  if (mini) return '';
  const g = (d.gente || []).slice(0, Math.max(1, Math.floor(w / 30))), n = g.length; if (!n) return '';
  const s = Math.min(38, h * 0.95, w / n + 6), dx = w / n; return g.map((p, i) => rosto(p, x + dx * (i + 0.5) - s / 2, y + h - s * 0.86, s)).join('');
};
let nid = 0;
const recorta = (x, y, w, h, s) => { const i = 'emf' + (++nid % 1e6); return `<clipPath id="${i}">${R(x, y, w, h, '#000')}</clipPath><g clip-path="url(#${i})">${s}</g>`; };

// ---------- o que aparece na vitrine de cada ramo ----------
const FORMA = { // o produto, desenhado pequeno: (x, y, s)
  coxinha: (x, y, s) => P(`M${n1(x)} ${n1(y - s)}Q${n1(x + s * 0.25)} ${n1(y - s * 0.6)} ${n1(x + s * 0.62)} ${n1(y - s * 0.3)}Q${n1(x + s * 0.7)} ${n1(y)} ${n1(x)} ${n1(y)}Q${n1(x - s * 0.7)} ${n1(y)} ${n1(x - s * 0.62)} ${n1(y - s * 0.3)}Q${n1(x - s * 0.25)} ${n1(y - s * 0.6)} ${n1(x)} ${n1(y - s)}Z`, '#e8993f', T2.replace('1.6', '1')),
  pastel: (x, y, s) => P(`M${n1(x - s * 0.8)} ${n1(y)}L${n1(x - s * 0.7)} ${n1(y - s * 0.62)}Q${n1(x)} ${n1(y - s * 0.9)} ${n1(x + s * 0.7)} ${n1(y - s * 0.62)}L${n1(x + s * 0.8)} ${n1(y)}Z`, '#f2b457', T2.replace('1.6', '1')),
  bolo: (x, y, s) => R(x - s * 0.7, y - s * 0.5, s * 1.4, s * 0.5, '#8a4f2c', T2.replace('1.6', '1')) + R(x - s * 0.7, y - s * 0.72, s * 1.4, s * 0.26, '#fff1df', T2.replace('1.6', '1')) + C(x, y - s * 0.86, s * 0.16, '#ff5a4e'),
  pao: (x, y, s) => E(x, y - s * 0.32, s * 0.6, s * 0.34, '#eeb75f', T2.replace('1.6', '1')) + L(x - s * 0.24, y - s * 0.44, x + s * 0.1, y - s * 0.4, '#b97b2c', 1),
  prato: (x, y, s) => E(x, y - s * 0.12, s * 0.8, s * 0.2, '#fff', T2.replace('1.6', '1')) + P(`M${n1(x - s * 0.5)} ${n1(y - s * 0.2)}Q${n1(x)} ${n1(y - s * 0.95)} ${n1(x + s * 0.5)} ${n1(y - s * 0.2)}Z`, '#c96a42', T2.replace('1.6', '1')),
  copo: (x, y, s) => P(`M${n1(x - s * 0.3)} ${n1(y - s * 0.85)}H${n1(x + s * 0.3)}L${n1(x + s * 0.22)} ${n1(y)}H${n1(x - s * 0.22)}Z`, '#a9d86a', T2.replace('1.6', '1'))
};
const manequim = (x, y, s, cor, t) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(s * 100) / 100})">${L(0, 0, 0, -14, '#8a8696', 2)}${E(0, 0, 7, 2, '#8a8696')}${t === 1 ? P('M-6 -40Q0 -36 6 -40L9 -31L5.6 -30L10 -12H-10L-5.6 -30L-9 -31Z', cor, T2) : t === 2 ? P('M-9 -40L-4 -42Q0 -38 4 -42L9 -40L12 -30L7.6 -28.6L7 -22H-7L-7.6 -28.6L-12 -30Z', cor, T2) + P('M-6.6 -22H6.6L6 -6H1.4L0 -17L-1.4 -6H-6Z', '#33405f', T2) : P('M-8 -40Q0 -37 8 -40L9.6 -18H-9.6Z', cor, T2) + L(-3, -18, -4, -10, '#e8d9c9', 3) + L(3, -18, 4, -10, '#e8d9c9', 3)}${L(0, -41, 0, -45, '#e8d9c9', 3.4)}${E(0, -49, 4.4, 5.6, '#e8d9c9', T2)}</g>`;
const VIT = {
  pastel: (d, x, y, w, h, c, r, m) => { let s = R(x, y, w, h, '#fff3df') + balcaoGente(d, x, y, w * 0.72, h - 11, m); s += R(x, y + h - 13, w, 13, '#d7dde2') + L(x, y + h - 13, x + w, y + h - 13, INK, 1.4); for (let i = 0; i < Math.floor(w * 0.6 / 15); i++) s += FORMA[d.forma || 'pastel'](x + 12 + i * 15, y + h - 13, 9); return s + R(x + w - 26, y + h - 27, 18, 14, '#aab4bd', T2) + P(`M${n1(x + w - 22)} ${n1(y + h - 30)}q-3 -5 0 -9M${n1(x + w - 14)} ${n1(y + h - 30)}q-3 -5 0 -9`, 'none', 'stroke="#b8b2c0" stroke-width="1.4" stroke-linecap="round"'); },
  lanch: (d, x, y, w, h, c, r, m) => { let s = R(x, y, w, h, '#fff0d6') + R(x, y, w, 9, mix(c.a, '#ffffff', 0.55)) + balcaoGente(d, x, y, w, h - 13, m) + R(x + 4, y + h - 17, w - 8, 17, '#eaf6fb', T2) + L(x + 5, y + h - 9, x + w - 5, y + h - 9, '#9db6c2', 1); const n = Math.floor((w - 14) / 12); for (let i = 0; i < n; i++) s += FORMA[d.forma || 'coxinha'](x + 12 + i * 12, y + h - 1.6, 7.4) + (i % 2 ? FORMA.pao(x + 12 + i * 12, y + h - 9.4, 6.4) : ''); return s; },
  loja: (d, x, y, w, h, c, r, m) => { let s = R(x, y, w, h, '#fdf3f8') + L(x + 4, y + 9, x + w - 4, y + 9, '#8a8696', 1.6); const n = Math.max(2, Math.floor(w / 44)); for (let i = 0; i < Math.floor(w / 9); i++) if (i % 5 > 1) s += P(`M${n1(x + 8 + i * 9 - 3)} ${n1(y + 11)}h6v11h-6z`, ROUPA[Math.floor(r() * ROUPA.length)], 'opacity=".75"'); s += balcaoGente(d, x + w * 0.3, y, w * 0.42, h - 2, m); for (let i = 0; i < n; i++) s += manequim(i === 0 ? x + 15 : i === n - 1 ? x + w - 15 : x + w * (i + 0.5) / n, y + h - 1, Math.min(1, h / 56), [c.a, '#ffb627', '#4d7cfe', '#3fbf6f'][i % 4], i % 3 + 1); return s; },
  acad: (d, x, y, w, h, c, r, m) => { let s = R(x, y, w, h, '#e9edf2') + R(x, y + h - 6, w, 6, '#5b5866'); s += balcaoGente(d, x + w * 0.55, y, w * 0.45, h - 4, m); const X = x + w * 0.24; s += P(`M${n1(X - 14)} ${n1(y + h - 6)}L${n1(X + 14)} ${n1(y + h - 10)}V${n1(y + h - 30)}`, 'none', `stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`) + pessoa(r, X - 3, y + h - 8, Math.min(34, h * 0.72), { braco: 1, vira: 1, cam: c.a }); s += R(x + w * 0.44, y + h - 15, 22, 2.4, '#8a8696') + C(x + w * 0.44, y + h - 14, 5, INK) + C(x + w * 0.44 + 22, y + h - 14, 5, INK); return s; },
  rest: (d, x, y, w, h, c, r, m) => { let s = R(x, y, w, h, '#ffe9c9'); const n = Math.max(1, Math.floor(w / 46)); s += balcaoGente(d, x, y, w, h - 9, m); for (let i = 0; i < n + 1; i++) { const X = x + w * (i + 0.5) / (n + 1); s += L(X, y, X, y + 8, INK, 1.2) + P(`M${n1(X - 6)} ${n1(y + 13)}Q${n1(X)} ${n1(y + 4)} ${n1(X + 6)} ${n1(y + 13)}Z`, c.a, T2) + C(X, y + 14, 2.2, '#ffe39a'); } s += R(x, y + h - 9, w, 9, '#fff') + L(x, y + h - 9, x + w, y + h - 9, INK, 1.2); for (let i = 0; i < n + 1; i++) s += FORMA[d.forma || 'prato'](x + w * (i + 0.5) / (n + 1), y + h - 8, 10); return s; },
  startup: (d, x, y, w, h, c, r, m) => { let s = R(x, y, w, h, '#e8f0ff') + R(x + 5, y + 5, w * 0.36, h * 0.44, '#fff', T2) + P(`M${n1(x + 9)} ${n1(y + h * 0.4)}l${n1(w * 0.08)} -5l${n1(w * 0.07)} 3l${n1(w * 0.12)} ${n1(-h * 0.24)}`, 'none', `stroke="${c.a}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`); s += balcaoGente(d, x + w * 0.42, y, w * 0.58, h - 9, m) + R(x + 3, y + h - 11, w - 6, 3.4, '#d9a066', T2); const n = Math.floor(w / 34); for (let i = 0; i < n; i++) s += R(x + 9 + i * 32, y + h - 22, 15, 10, '#3a3650', T2) + R(x + 11 + i * 32, y + h - 20, 9, 1.6, '#7ee0b2') + R(x + 11 + i * 32, y + h - 17, 6, 1.6, '#ffd25e'); return s; },
  mercado: (d, x, y, w, h, c, r, m) => { let s = R(x, y, w, h, '#fffaf0'); for (let j = 0; j < 2; j++) { const Y = y + 14 + j * 15; s += L(x + 3, Y, x + w - 3, Y, '#a9a398', 1.8); for (let i = 0; i < Math.floor((w - 8) / 7); i++) s += R(x + 5 + i * 7, Y - 9, 5, 9, ROUPA[Math.floor(r() * 8)], 'rx="1"'); } return s + balcaoGente(d, x, y, w, h - 9, m) + R(x, y + h - 10, w, 10, mix(c.a, '#ffffff', 0.3)) + L(x, y + h - 10, x + w, y + h - 10, INK, 1.4); },
  banco: (d, x, y, w, h, c, r, m) => { let s = R(x, y, w, h, '#eef1fb') + R(x + w * 0.08, y + 7, 40, 25, c.a, `rx="4" ${T2}`) + R(x + w * 0.08 + 5, y + 14, 8, 6, '#ffd76a', 'rx="1"') + L(x + w * 0.08 + 5, y + 26, x + w * 0.08 + 24, y + 26, '#fff', 1.6); return s + balcaoGente(d, x + w * 0.45, y, w * 0.5, h - 8, m) + R(x + w * 0.44, y + h - 9, w * 0.54, 9, '#fff', T2) + R(x + 5, y + h - 15, 38, 11, INK, 'rx="2"') + texto('SENHA 4.582', x + 24, y + h - 9.6, 34, 6, '#7ee0b2'); }
};

// ---------- a loja (serve à maioria dos ramos) ----------
const TAM = [{ x: 108, w: 128, h: 92 }, { x: 74, w: 180, h: 108 }, { x: 52, w: 216, h: 142 }, { x: 34, w: 246, h: 142 }];
const loja = (d, r, a, c, mini) => {
  const t = TAM[d.nv], x = t.x, w = t.w, y = CH - t.h, par = d.par, nv = d.nv, noite = a.noite; let s = '';
  const terreo = 74, yT = CH - terreo;
  s += R(x, y, w, t.h, par, T3);
  // tijolo aparente e reboco cansado
  if (d.pat > 0.4) { const n = Math.round(d.pat * 5); for (let i = 0; i < n; i++) { const X = x + 8 + r() * (w - 34), Y = y + 6 + r() * (t.h - 40); s += P(`M${n1(X)} ${n1(Y)}q8 -5 16 0q6 7 -2 11q-10 3 -14 -2q-4 -5 0 -9z`, '#c98262', 'opacity=".75"') + L(X + 2, Y + 4, X + 14, Y + 4, '#a8654a', 0.8) + L(X + 7, Y, X + 7, Y + 4, '#a8654a', 0.8); } }
  if (nv === 0) s += P(`M${x - 5} ${y}H${x + w + 5}L${x + w - 4} ${y - 9}H${x + 4}Z`, mix('#b5654a', '#8f8a80', d.pat * 0.5), T3);
  else s += R(x - 4, y - 7, w + 8, 9, mix(c.a, INK, 0.25), T3);
  // andares de cima
  if (nv >= 2) { const n = nv === 2 ? 4 : 5, yy = y + 9, hj = 21; for (let i = 0; i < n; i++) { const X = x + 14 + i * (w - 28) / n, jw = (w - 28) / n - 10; s += janela(X + 5, yy, jw, hj, noite) + R(X + 3, yy + hj, jw + 4, 3.4, '#fff', T2); if ((d.ex || '').includes('p') && i % 2 === 0) s += P(`M${n1(X + 5)} ${n1(yy + hj)}q3 -8 6 -1q3 -8 6 0q3 -7 6 1z`, '#3f9b57', T2.replace('1.6', '1')); } }
  const yL = yT - (nv >= 2 ? 24 : nv === 1 ? 30 : 16), hL = nv === 0 ? 24 : nv === 1 ? 29 : 31;
  // vitrine e porta
  const pw = nv === 0 ? 27 : 32, ph = 49, px = x + w - pw - (nv === 0 ? 10 : 14), vx = x + 10, vw = px - vx - (nv === 0 ? 9 : 14) - pw * 0.36, vy = yT + 19, vh = nv === 0 ? 40 : 43;
  s += porta(px, CH - ph, pw, ph, c.a, { aberta: !d.fim });
  if (d.fim) s += R(vx, vy, vw, vh, '#8d8896', T3) + [0, 1, 2, 3, 4, 5].map(i => L(vx + 2, vy + 5 + i * 7, vx + vw - 2, vy + 5 + i * 7, '#6f6b7a', 1.6)).join('') + R(px, CH - ph, pw, ph, '#8d8896', T3) + [0, 1, 2, 3, 4, 5, 6].map(i => L(px + 2, CH - ph + 5 + i * 7, px + pw - 2, CH - ph + 5 + i * 7, '#6f6b7a', 1.6)).join('') + `<g transform="rotate(-6 ${n1(vx + vw / 2)} ${n1(vy + 20)})">${R(vx + vw / 2 - 38, vy + 10, 76, 21, '#fff', T2)}${texto('PASSA-SE O PONTO', vx + vw / 2, vy + 20.5, 68, 9.4, '#d4362b')}</g>`;
  else {
    s += recorta(vx, vy, vw, vh, (VIT[d.k] || VIT.lanch)(d, vx, vy, vw, vh, c, r, mini) + (noite ? R(vx, vy, vw, vh, '#ffdf8a', 'opacity=".16"') : P(`M${n1(vx + vw * 0.72)} ${n1(vy + vh)}L${n1(vx + vw * 0.9)} ${n1(vy)}H${n1(vx + vw * 0.96)}L${n1(vx + vw * 0.78)} ${n1(vy + vh)}Z`, '#fff', 'opacity=".28"'))) + R(vx, vy, vw, vh, 'none', T3) + R(vx - 3, vy + vh, vw + 6, 4, mix(par, INK, 0.25), T2);
    if ((d.ex || '').includes('j') && !mini) s += gato(vx + vw - 16, vy + vh, '#e0a15a');
  }
  const tw = w - (nv === 0 ? 2 : 8);
  if (!d.fim || d.pat < 0.9) s += toldo(x + (w - tw) / 2, yT, tw, 13, d.ca, d.cb, 16);
  // letreiro: em cima do toldo; nas lojas grandes, no alto do prédio
  s += nv >= 3 ? L(x + 60, y - 6, x + 60, y - 1, INK, 3) + L(x + w - 60, y - 6, x + w - 60, y - 1, INK, 3) + letreiro(d, x + 30, y - 33, w - 60, 30, c, r, a) : letreiro(d, x + (nv === 0 ? 9 : 16), yL - 4, w - (nv === 0 ? 18 : 32), hL, c, r, a);
  if (nv === 3) s += R(x + 8, yT - 14, w - 16, 12, mix(c.a, '#ffffff', 0.12), T2) + texto(d.slogan || 'MATRIZ', x + w / 2, yT - 8, w - 40, 7.6, '#fff');
  d.geo = { x, w, y, px, pw, vx, vy, vw, vh, yT, portaX: px + pw / 2, topo: y };
  return s;
};

// ---------- ramos com desenho próprio ----------
const RAMO = {
  pastel: (d, r, a, c, mini) => {
    if (d.nv >= 1) return loja(d, r, a, c, mini);
    const x = 112, w = 132, yT = 92; let s = R(x + 4, yT, 4, CH - yT, '#8a8696', T2) + R(x + w - 8, yT, 4, CH - yT, '#8a8696', T2);
    s += R(x + 7, yT + 22, w - 14, 38, '#fff3df');
    s += recorta(x + 7, yT + 14, w - 14, 46, balcaoGente(d, x + 12, yT + 16, w * 0.6, 44, mini));
    s += R(x, CH - 34, w, 34, mix(c.a, '#ffffff', 0.12), T3) + R(x - 3, CH - 38, w + 6, 6, '#d7dde2', T2) + texto(d.slogan || 'CALDO DE CANA', x + w / 2, CH - 16, w - 26, 13, '#fff');
    s += R(x + w - 34, CH - 53, 24, 15, '#aab4bd', T2) + P(`M${x + w - 28} ${CH - 56}q-3 -5 0 -10M${x + w - 18} ${CH - 56}q-3 -5 0 -10`, 'none', 'stroke="#fff" stroke-width="2" stroke-linecap="round"');
    for (let i = 0; i < 4; i++) s += FORMA[d.forma || 'pastel'](x + 14 + i * 16, CH - 38, 9);
    if (d.fim) s += R(x + 6, yT + 14, w - 12, CH - yT - 48, '#6f7fa0', T3) + `<g transform="rotate(-5 178 126)">${R(140, 116, 76, 20, '#fff', T2)}${texto('PASSA-SE O PONTO', 178, 126, 68, 9.4, '#d4362b')}</g>`;
    s += toldo(x - 12, yT - 8, w + 24, 22, d.ca, d.cb, 17, { e: 12 }) + letreiro(d, x + 6, yT - 32, w - 12, 25, c, r, a);
    d.geo = { x, w, y: yT - 32, px: x + w - 30, pw: 26, vx: x + 7, vy: yT + 14, vw: w - 14, vh: 46, yT, portaX: x + w * 0.5, topo: yT - 32, barraca: 1 };
    return s;
  },
  foodtruck: (d, r, a, c, mini) => {
    const cam = (x, y, k, nome) => {
      const w = 170 * k, h = 78 * k; let s = '';
      const cor = d.par2;
      s += P(`M${n1(x + w - 2)} ${n1(y - h * 0.72)}H${n1(x + w + 24 * k)}Q${n1(x + w + 34 * k)} ${n1(y - h * 0.44)} ${n1(x + w + 38 * k)} ${n1(y - h * 0.36)}V${n1(y - 9 * k)}H${n1(x + w - 2)}Z`, cor, T3) + P(`M${n1(x + w + 5 * k)} ${n1(y - h * 0.64)}H${n1(x + w + 21 * k)}L${n1(x + w + 29 * k)} ${n1(y - h * 0.38)}H${n1(x + w + 5 * k)}Z`, '#cfe9f4', T2);
      s += R(x, y - h - 9 * k, w, h, cor, `rx="${n1(7 * k)}" ${T3}`) + R(x, y - 24 * k, w, 7 * k, d.ca);
      const jx = x + 18 * k, jy = y - h + 13 * k, jw = w * 0.66, jh = 34 * k;
      s += R(jx, jy, jw, jh, '#fff3df', T3);
      s += recorta(jx, jy, jw, jh, balcaoGente(d, jx, jy, jw, jh, mini || !nome) + (d.fim ? R(jx, jy, jw, jh, '#8d8896') : '')) + R(jx, jy, jw, jh, 'none', T3) + R(jx - 5, jy + jh, jw + 10, 5 * k, '#d7dde2', T2);
      if (!d.fim) for (let i = 0; i < 3; i++) s += FORMA[d.forma || 'pao'](jx + 12 * k + i * 15 * k, jy + jh, 9 * k);
      s += toldo(jx - 6, jy - 9 * k, jw + 12, 11 * k, d.ca, d.cb, 15 * k, { e: 4 });
      for (const X of [x + 32 * k, x + w - 6 * k]) s += C(X, y - 7 * k, 12 * k, '#2e2b3b', T2) + C(X, y - 7 * k, 5 * k, '#c9c5cf');
      s += C(x + w + 36 * k, y - 20 * k, 3 * k, '#ffe39a', T2);
      return s;
    };
    let s = '';
    if (d.nv >= 2 && !d.fim) s += cam(226, CH - 2, 0.62, 0);
    if (d.nv >= 3 && !d.fim) s += cam(-46, CH - 2, 0.62, 0);
    s += cam(70, CH + 4, 1, 1) + letreiro(d, 84, CH - 107, 138, 25, c, r, a);
    if (d.fim) s += `<g transform="rotate(-5 140 140)">${R(98, 126, 76, 20, '#fff', T2)}${texto('VENDE-SE', 136, 136, 60, 12, '#d4362b')}</g>`;
    for (let i = 0; i < 11; i++) { const t = i / 10, X = 62 + t * 190, Y = CH - 110 + Math.sin(t * Math.PI) * -12 - 6; s += C(X, Y, 2.3, i % 2 ? '#ffd34d' : c.a, `stroke="${INK}" stroke-width=".8"`); }
    d.geo = { x: 70, w: 170, y: CH - 107, px: 204, pw: 24, vx: 88, vy: CH - 61, vw: 112, vh: 34, portaX: 176, topo: CH - 112, barraca: 1 };
    return s;
  },
  pousada: (d, r, a, c, mini) => {
    const nv = d.nv, w = [120, 156, 192, 232][nv], x = 172 - w / 2, an = [1, 1, 2, 3][nv], ha = 40, h = an * ha + 22, y = CH - h; let s = '';
    s += coqueiro(x - 22, CH, 82, -8) + (nv > 0 ? coqueiro(x + w + 24, CH, 70, 8) : '');
    s += R(x, y, w, h, d.par, T3) + P(`M${n1(x - 11)} ${n1(y + 3)}L${n1(x + w * 0.2)} ${n1(y - 24)}H${n1(x + w * 0.8)}L${n1(x + w + 11)} ${n1(y + 3)}Z`, mix('#c98a4a', '#9d978a', d.pat * 0.6), T3);
    for (let i = 1; i < 6; i++) s += L(x + w * i / 6 - (i < 3 ? 4 : i > 3 ? -4 : 0), y + 1, x + w * (0.2 + 0.6 * i / 6), y - 22, mix('#8a5a2c', '#7a7468', d.pat * 0.6), 1.2);
    const n = [2, 3, 4, 5][nv];
    for (let j = 0; j < an - (an > 1 ? 1 : 0); j++) for (let i = 0; i < n; i++) { if (an === 1) break; const jw = w / n - 15, X = x + w * (i + 0.5) / n - jw / 2, Y = y + 9 + j * ha; s += janela(X, Y, jw, 21, a.noite) + R(X - 3, Y + 21, jw + 6, 7, d.ca, T2) + L(X + 2, Y + 24, X + jw - 2, Y + 24, '#fff', 1); }
    const vy = CH - 44, vw = w * 0.5, vx = x + 11;
    if (d.fim) s += R(vx, vy, vw, 34, '#8d8896', T3) + `<g transform="rotate(-5 ${n1(vx + vw / 2)} ${n1(vy + 17)})">${R(vx + vw / 2 - 34, vy + 7, 68, 19, '#fff', T2)}${texto('PASSA-SE O PONTO', vx + vw / 2, vy + 16.5, 60, 9, '#d4362b')}</g>`;
    else s += recorta(vx, vy, vw, 34, R(vx, vy, vw, 34, '#fff3df') + balcaoGente(d, vx, vy, vw, 34, mini)) + R(vx, vy, vw, 34, 'none', T3) + R(vx - 4, vy + 34, vw + 8, 5, '#a97b4f', T2);
    s += porta(x + w - 38, CH - 46, 25, 46, c.a, { aberta: !d.fim });
    s += letreiro(d, x + w * 0.14, y - 26, w * 0.72, 25, c, r, a);
    if (!d.fim && !mini) { const X = x + w + 6; s += L(X, CH - 34, X, CH, '#a97b4f', 3) + L(X + 44, CH - 34, X + 44, CH, '#a97b4f', 3) + P(`M${n1(X)} ${CH - 30}Q${n1(X + 22)} ${CH - 6} ${n1(X + 44)} ${CH - 30}Q${n1(X + 22)} ${CH - 17} ${n1(X)} ${CH - 30}Z`, d.ca, T2); }
    d.geo = { x, w, y, px: x + w - 38, pw: 25, vx, vy, vw, vh: 34, portaX: x + w - 25, topo: y - 26 };
    return s;
  },
  fabrica: (d, r, a, c, mini) => {
    const nv = d.nv, w = [150, 186, 220, 250][nv], x = [96, 72, 52, 36][nv], h = [72, 80, 88, 96][nv], y = CH - h, n = [2, 3, 4, 5][nv]; let s = '';
    for (let i = 0; i < Math.min(3, 1 + Math.floor(nv / 1.2)); i++) { const X = x + 14 + i * 26; s += R(X, y - 50, 14, 52, mix('#c96a42', '#9d978a', d.pat * 0.5), T3) + R(X - 2, y - 53, 18, 6, '#fff', T2) + (d.fim ? '' : nuvem(X + 14 + i * 3, y - 58 - i * 4, 0.62, '#fff')); }
    let p = `M${x} ${CH}V${y}`; const dx = w / n; for (let i = 0; i < n; i++) p += `L${n1(x + dx * i)} ${n1(y - 17)}L${n1(x + dx * (i + 1))} ${n1(y)}`; p += `V${CH}Z`; s += P(p, d.par, T3);
    s += letreiro(d, x + 12, y + 5, w - 24 - 34, 27, c, r, a);
    // um chinelo gigante no telhado
    s += `<g transform="translate(${n1(x + w - 24)} ${n1(y + 12)}) rotate(14)">${E(0, 0, 12, 27, d.ca, T3)}${E(0, 0, 8.6, 23, mix(d.ca, '#ffffff', 0.35))}${P('M0 -15L-9 2M0 -15L9 2', 'none', `stroke="${INK}" stroke-width="5" stroke-linecap="round"`)}${P('M0 -15L-9 2M0 -15L9 2', 'none', `stroke="${d.cb}" stroke-width="2.6" stroke-linecap="round"`)}</g>`;
    const vy = CH - 35, vw = w * 0.52, vx = x + 11;
    s += d.fim ? R(vx, vy, vw, 35, '#8d8896', T3) + `<g transform="rotate(-5 ${n1(vx + vw / 2)} ${n1(vy + 17)})">${R(vx + vw / 2 - 34, vy + 7, 68, 19, '#fff', T2)}${texto('PASSA-SE O PONTO', vx + vw / 2, vy + 16.5, 60, 9, '#d4362b')}</g>`
      : recorta(vx, vy, vw, 26, R(vx, vy, vw, 26, '#eef1f6') + balcaoGente(d, vx, vy, vw, 28, mini)) + R(vx, vy, vw, 26, 'none', T3) + R(vx - 4, vy + 25, vw + 8, 5, '#5b5866', T2) + [0, 1, 2, 3, 4, 5].slice(0, Math.floor(vw / 17)).map(i => E(vx + 9 + i * 16, vy + 23.4, 6, 2.6, ROUPA[i % 7], T2.replace('1.6', '1'))).join('');
    s += porta(x + w - 40, CH - 40, 27, 40, c.a, { aberta: !d.fim });
    d.geo = { x, w, y, px: x + w - 40, pw: 27, vx, vy, vw, vh: 30, portaX: x + w - 26, topo: y - 20 };
    return s;
  },
  banco: (d, r, a, c, mini) => {
    if (d.nv === 0) return loja(d, r, a, c, mini);
    const w = [0, 150, 180, 214][d.nv], x = 164 - w / 2, h = [0, 126, 142, 150][d.nv], y = CH - h; let s = R(x, y, w, h, mix('#8fc1dc', a.noite ? '#2c2f5c' : '#ffffff', 0.12), T3);
    for (let j = 0; j < 5; j++) for (let i = 0; i < Math.round(w / 26); i++) { const dx = (w - 8) / Math.round(w / 26); s += R(x + 5 + i * dx, y + 34 + j * 13, dx - 3, 9, a.noite && r() < 0.5 ? '#ffe39a' : mix('#dff2fb', '#8fc1dc', r() * 0.7)); }
    s += P(`M${n1(x + w * 0.1)} ${CH}L${n1(x + w * 0.4)} ${n1(y)}H${n1(x + w * 0.52)}L${n1(x + w * 0.22)} ${CH}Z`, '#fff', 'opacity=".2"');
    s += letreiro(d, x + 14, y + 4, w - 28, 27, c, r, a);
    const vy = CH - 42, vw = w - 62, vx = x + 10;
    s += (d.fim ? R(vx, vy, vw, 38, '#8d8896', T3) + texto('FORA DO AR', vx + vw / 2, vy + 19, vw - 20, 12, '#fff') : recorta(vx, vy, vw, 38, VIT.banco(d, vx, vy, vw, 38, c, r, mini)) + R(vx, vy, vw, 38, 'none', T3)) + porta(x + w - 42, CH - 44, 29, 44, c.a, { aberta: !d.fim });
    d.geo = { x, w, y, px: x + w - 42, pw: 29, vx, vy, vw, vh: 38, portaX: x + w - 27, topo: y };
    return s;
  },
  startup: (d, r, a, c, mini) => {
    if (d.nv >= 1) return loja(d, r, a, c, mini);
    // o começo: a garagem da família, com a porta levantada
    const x = 100, w = 144, y = 92; let s = R(x, y, w, CH - y, d.par, T3) + P(`M${x - 10} ${y + 3}L${x + w / 2} ${y - 34}L${x + w + 10} ${y + 3}Z`, mix('#b5654a', '#8f8a80', d.pat * 0.5), T3);
    const vx = x + 13, vy = y + 34, vw = w - 26, vh = CH - vy;
    s += d.fim ? R(vx, vy, vw, vh, '#c9c5cf', T3) + [0, 1, 2, 3, 4].map(i => L(vx + 2, vy + 9 + i * 9, vx + vw - 2, vy + 9 + i * 9, '#8d8896', 1.6)).join('') + texto('FECHADO PARA PIVOTAR', vx + vw / 2, vy + 22, vw - 20, 10, '#d4362b') : recorta(vx, vy, vw, vh, VIT.startup(d, vx, vy, vw, vh, c, r, mini)) + R(vx, vy, vw, vh, 'none', T3) + R(vx - 2, vy - 7, vw + 4, 8, '#c9c5cf', T2);
    s += letreiro(d, x + 17, y + 3, w - 34, 23, c, r, a);
    d.geo = { x, w, y, px: x + w - 34, pw: 24, vx, vy, vw, vh, portaX: x + w - 22, topo: y - 20, barraca: 1 };
    return s;
  }
};

// ---------- enfeites que o jogador conquista: letra → desenho por cima da fachada ----------
const EXTRA = {
  b: (d, g) => { const Y0 = d.k === 'foodtruck' ? 34 : g.barraca && d.k === 'pastel' ? g.topo - 30 : d.k === 'pousada' ? g.y + 1 : d.k === 'banco' && d.nv ? g.y + 31 : g.topo === g.y && d.nv < 3 ? g.topo - 17 : g.topo + 4; let s = P(`M${n1(g.x - 8)} ${n1(Y0)}Q${n1(g.x + g.w / 2)} ${n1(Y0 + 22)} ${n1(g.x + g.w + 8)} ${n1(Y0)}`, 'none', `stroke="${INK}" stroke-width="1"`); for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12, X = g.x - 8 + (g.w + 16) * t, Y = Y0 + 22 * 2 * t * (1 - t); s += P(`M${n1(X - 4.6)} ${n1(Y)}h9.2v10l-4.6 -3.6l-4.6 3.6z`, ['#ffd34d', '#2f9e5b', '#4d7cfe', '#ff5a4e'][i % 4], `stroke="${INK}" stroke-width=".8"`); } return s; },
  l: (d, g) => { let s = ''; for (let i = 0; i < 15; i++) { const t = i / 14, X = g.x - 4 + (g.w + 8) * t; s += C(X, g.topo - 3 + Math.sin(i * 1.3) * 2.4, 2.3, ['#ffd34d', '#ff5a4e', '#7ee0b2', '#8fc6ff'][i % 4], `stroke="${INK}" stroke-width=".7"`); } return s; },
  g: (d, g) => { const X = Math.max(4, g.x + 2); return g.barraca ? '' : `<g transform="translate(${n1(X + 3)} ${CH - 22})" opacity=".9">${P('M0 12Q4 -4 12 4T26 0', 'none', 'stroke="#f0629a" stroke-width="4" stroke-linecap="round"')}${P('M4 16Q12 8 18 14T30 10', 'none', 'stroke="#4d7cfe" stroke-width="3" stroke-linecap="round"')}</g>`; },
  p: (d, g) => planta(g.vx + 2, CH + 4, 0.9) + (d.nv > 0 ? planta(g.px + g.pw + 9, CH + 4, 0.8) : ''),
  f: (d, g) => `<g transform="translate(${n1(g.px + g.pw + 2)} ${n1(CH - 40)}) rotate(4)">${R(0, 0, 27, 18, '#fff', T2)}${texto('FIADO SÓ', 13.5, 6, 23, 5.4, '#d4362b')}${texto('AMANHÃ', 13.5, 12.6, 23, 6, INK)}</g>`,
  c: (d, g) => d.cad && g.x < 92 ? '' : `<g transform="translate(${n1(Math.max(20, g.x - 26))} ${CH + 10})">${P('M-9 0L-6 -26H6L9 0', '#8a5a3a', T2)}${R(-9, -30, 18, 22, '#2d3a36', T2)}${L(-6, -24, 5, -24, '#f6f3e6', 1.2)}${L(-6, -20, 3, -20, '#ffd34d', 1.2)}${L(-6, -16, 5, -16, '#f6f3e6', 1.2)}</g>`,
  t: (d, g) => `<g transform="translate(${n1(g.vx + g.vw - 17)} ${n1(g.vy + 3)})">${R(0, 0, 15, 10, '#26303f', T2)}${R(2, 2, 11, 6, '#7cc36a')}${C(7.5, 5, 1.1, '#fff')}</g>`
};
FA.EXTRAS = { b: 'Bandeirinhas', l: 'Varal de luzinhas', g: 'Grafite', p: 'Vasos de planta', f: 'Placa "Fiado só amanhã"', c: 'Cavalete na calçada', t: 'TV ligada no jogo', j: 'Gato na vitrine' };

// ---------- o freguês de sempre, na mesa dele ----------
const cantinho = (d, x, mini) => {
  const k = d.cad, y = CH + 9; let s = `<g transform="translate(${n1(x)} ${y})">`;
  s += L(-13, 0, -13, -13, INK, 2.2) + L(-4, 0, -4, -12, INK, 2.2) + L(-13.4, -13, -13.4, -28, INK, 2.4) + R(-15, -14, 13, 3.4, '#d9a066', T2);
  if (k.v && !mini) s += P('M-13 -13Q-14 -27 -7.6 -27Q-1.6 -27 -1.6 -14Z', '#7d8b6a', T2) + P('M-8 -14H4V-1', 'none', 'stroke="#4a4458" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"') + rosto(k.p, -20, -48, 25);
  s += L(9, 0, 9, -17, INK, 2.2) + E(9, 0, 6, 1.6, INK) + E(9, -18, 11, 3, '#fff', T2);
  s += P('M6 -25H12.4L11.6 -19.4H6.8Z', '#fff', T2.replace('1.6', '1.1')) + P('M12.2 -24q3.4 .4 0 3.4', 'none', T2.replace('1.6', '1'));
  if (k.v) s += P('M8 -28q-1.6 -3 0 -5.6M11 -28q-1.6 -3 0 -5.6', 'none', 'stroke="#fff" stroke-width="1.3" stroke-linecap="round"');
  else s += L(-8, -15, -10, -22, '#3f9b57', 1.6) + C(-10.4, -23.6, 2.8, '#ff5a4e', T2.replace('1.6', '1')) + C(-10.4, -23.6, 0.9, '#ffd34d') + (mini ? '' : R(-17.4, -27, 8.4, 5.4, '#ffd76a', T2.replace('1.6', '1')));
  return s + '</g>';
};
const vizinho = (d, r, mini) => { // a loja do lado: menor, novinha e com o nome de quem saiu daqui
  const v = d.viz, x = 283, w = 82, y = 108, c = FA.CORES[v.c % FA.CORES.length]; let s = R(x, y, w, CH - y, c.p, T3) + R(x - 3, y - 5, w + 6, 7, mix(c.a, INK, 0.25), T3);
  s += janela(x + 7, y + 42, 36, 22, 0) + porta(x + 50, y + 38, 19, CH - y - 38, c.a) + toldo(x + 2, y + 27, w - 4, 9, c.a, c.b, 12, { e: 4 });
  const ls = quebra(v.n); s += R(x + 5, y + 5, w - 10, 20, c.a, T2) + ls.map((t, i) => texto(t, x + w / 2, y + 15 + (ls.length > 1 ? (i ? 4.4 : -4.4) : 0), w - 16, ls.length > 1 ? 8.4 : 12, c.b)).join('');
  return s;
};

FA.svg = (d0, o = {}) => {
  const d = Object.assign({ nv: 0, fama: 50, cor: 0, let: 0, tinta: 0, ano: 2026, y0: 2026, seed: 1, nome: '' }, d0);
  d.nv = Math.max(0, Math.min(3, d.nv | 0));
  const mini = !!o.mini, r = semente(d.seed + ':' + d.ano), c = FA.CORES[d.cor % FA.CORES.length] || FA.CORES[0];
  d.pat = Math.max(0, Math.min(1, (d.tinta || 0) / 22)); if (d.fim) d.pat = Math.max(d.pat, 0.5);
  const gasto = (h, k) => mix(h, '#cbbfa9', d.pat * k);
  d.ca = gasto(c.a, 0.5); d.cb = gasto(c.b, 0.55); d.par = gasto(c.p, 0.6); d.par2 = gasto(c.p, 0.4);
  const a = cena(d, r, mini);
  let s = a.s;
  const temViz = d.viz && !d.fim && !(d.k === 'foodtruck' && d.nv > 1) && d.k !== 'fabrica' && d.k !== 'pousada';
  if (temViz) s += vizinho(d, r, mini);
  const semVaga = d.nv >= 3 && temViz;
  s += (RAMO[d.k] || loja)(d, r, a, c, mini);
  const g = d.geo, ex = String(d.ex || '');
  for (const k of Object.keys(EXTRA)) if (ex.includes(k) && !(mini && 'fctg'.includes(k)) && !d.fim) s += EXTRA[k](d, g);
  if (d.copa && !ex.includes('b') && !d.fim) s += EXTRA.b(d, g);
  const idade = d.ano - d.y0;
  if (idade >= 10 && !(mini && d.nv === 0)) s += d.k === 'foodtruck' ? placaDesde(d, 218, CH - 38, idade >= 50) : g.barraca ? placaDesde(d, g.x + g.w / 2, d.k === 'startup' ? 80 : g.topo - 6.5, idade >= 50) : placaDesde(d, g.px + g.pw / 2 - (d.nv === 0 ? 0 : 1), CH - (d.k === 'pousada' ? 53 : d.k === 'fabrica' ? 46 : 55), idade >= 50);
  if (d.faixa && !d.fim) { const fx = g.vx - 2, fw = Math.min(g.vw + 4, 118), fy = g.vy - 3; s += `<g transform="rotate(-3 ${n1(fx + fw / 2)} ${n1(fy + 7)})">${R(fx, fy, fw, 15, '#fff', T2)}${texto(d.faixa, fx + fw / 2, fy + 7.4, fw - 8, 10, '#d4362b')}</g>`; }
  if (idade >= 100 && !d.fim && !mini) s += `<g transform="translate(${n1(g.x + 15)} ${n1(g.topo + 12)})">${C(0, 0, 12, '#ffd76a', T2)}${texto(String(idade), 0, 0, 17, 11, INK)}</g>`;
  if (d.cad && !d.fim) s += cantinho(d, Math.max(24, Math.min(g.x - 20, 60)), mini);
  // movimento: a fila ou a mosca
  if (!d.fim) {
    const f = d.fama || 0, X0 = g.portaX + 12;
    if (f < 25) s += mosca(g.portaX + 4, CH - 32) + (mini ? '' : mosca(g.vx + g.vw * 0.4, g.vy - 6 + 26, -1));
    else {
      const n = f < 42 ? 1 : f < 60 ? 2 : f < 76 ? 4 : f < 90 ? 6 : 9, sh = a.chuva;
      const passo = Math.min(19, (W + (n > 6 ? 14 : -10) - X0) / n);
      for (let i = n - 1; i >= 0; i--) s += pessoa(r, X0 + i * passo + (i % 2) * 1.5, CH + 11 + (i % 3) * 1.4, 37 + r() * 5 - (r() < 0.12 ? 11 : 0), { costas: i === 0 || r() < 0.35, vira: -1, chuva: sh && r() < 0.75, sacola: r() < 0.16 });
      if (f >= 42 && f < 76 && !mini && !(d.cad && g.x < 60)) s += pessoa(r, Math.max(14, g.x - 46), CH + 13, 38, { vira: 1, sacola: true, chuva: sh });
    }
  }
  if (a.chuva) { let q = ''; for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * H; q += `M${n1(x)} ${n1(y)}l-2.4 8`; } s += P(q, 'none', 'stroke="#eef6ff" stroke-width="1.1" stroke-linecap="round" opacity=".8"'); }
  if (d.fim) s += `<g opacity=".9">${P(`M${n1(g.x - 2)} ${CH}q6 -13 10 -1q4 -16 9 0q4 -9 7 1z`, '#6f9a63', T2)}${P(`M${n1(g.x + g.w - 26)} ${CH}q5 -11 9 0q4 -13 8 0z`, '#6f9a63', T2)}</g>`;
  const alt = o.alt || `Fachada: ${d.nome}`;
  return `<svg viewBox="0 0 ${W} ${H}" class="em-fa" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
};
})();
