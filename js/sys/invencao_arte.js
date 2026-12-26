/* BoboLife — Bancada de gambiarras (1 de 3): as 36 coisas da mesa e a montagem de duas numa só (prefixo iv_). Só desenha, sem estado.
   Cada coisa mora numa caixa de -50 a 50, com o pé embaixo. A maior vira a base; a outra entra por cima, por dentro, pendurada ou colada no meio.
   z: peso (quem pesa mais é a base) · t: onde a outra pousa · f: o próprio pé · m: [x, y, tamanho] se dá para colar no meio · d: 1 se a outra entra por dentro
   e: 'm' prefere ser colada no meio · k: tamanho quando vai em cima de outra · b: o desenho · v: o que fica na frente de quem entrou */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const A = B.sys.invencaoArte = {};
const K = '#2b2230', T = '#ff5a4e', V = '#14a39a', Y = '#ffc83d', AZ = '#4d7cfe', RO = '#f2709c', MD = '#b9854f', ME = '#c9ced6', BR = '#ffffff';
const n = v => Math.round(v * 10) / 10;
const p = (d, f, x = '') => `<path d="${d}" fill="${f || 'none'}"${x}/>`;
const r = (x, y, w, h, q, f, z = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"${z}/>`;
const c = (x, y, q, f, z = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f || 'none'}"${z}/>`;
const e = (x, y, a, b, f, z = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f || 'none'}"${z}/>`;
const l = (d, w, cor, z = '') => `<path d="${d}" fill="none"${w ? ` stroke-width="${w}"` : ''}${cor ? ` stroke="${cor}"` : ''}${z}/>`;
const cabo = (d, w, cor) => l(d, w + 4.6) + l(d, w, cor);
const S0 = ' stroke="none"', OP = v => ` opacity="${v}"`;
const grade = 'M-19 -12L-14 22M-8 -14L-5 25M4 -14V25M16 -14L13 25M-22 -4H28M-20 8H26M-18 18H25';

const O = A.O = {
  gch: { z: 3, t: [0, -46], f: [0, 34], k: 0.86, b: l('M0 -44V-49') + l('M0 -6V38Q0 47 8 47Q15 47 15 39', 5) + p('M-44 -4Q-40 -44 0 -44Q40 -44 44 -4Q36 -12 29.5 -4Q22 -12 14.5 -4Q7 -12 0 -4Q-7 -12 -14.5 -4Q-22 -12 -29.5 -4Q-36 -12 -44 -4Z', T) + p('M0 -44Q-16 -30 -14.5 -4Q-7 -12 0 -4Q7 -12 14.5 -4Q16 -30 0 -44Z', '#ffb3ab') },
  vent: { z: 8, t: [0, -44], f: [0, 47], m: [0, -10, 0.62], k: 0.8, b: l('M0 22V42', 6) + e(0, 44, 24, 5, V) + c(0, -10, 34, '#dff1f5') + '<g class="iv-gira">' + [0, 120, 240].map(a => p('M0 -10Q-14 -36 5 -38Q18 -30 0 -10Z', V, ` transform="rotate(${a} 0 -10)"`)).join('') + '</g>' + c(0, -10, 24, '', OP(0.3)) + l('M0 -44V24M-34 -10H34', 1.4, '', OP(0.3)) + c(0, -10, 6, Y) },
  pao: { z: 4.9, t: [2, -20], f: [0, 21], m: [0, 0, 0.62], k: 0.78, b: '<g transform="rotate(-12)">' + e(0, 0, 45, 21, '#e2a24f') + p('M-38 -3Q-20 -20 8 -19Q-14 -14 -30 0Z', '#f0bf74', S0) + [-20, 2, 24].map(x => p(`M${x - 7} 6Q${x - 5} -9 ${x + 8} -13Q${x + 6} 2 ${x - 7} 6Z`, '#f9e0ae')).join('') + '</g>' },
  desp: { z: 3.5, t: [0, -36], f: [0, 38], k: 0.66, e: 'm', b: l('M-20 28L-27 40M20 28L27 40', 5) + p('M-36 -14A15 15 0 0 1 -12 -32Z', Y) + p('M36 -14A15 15 0 0 0 12 -32Z', Y) + l('M0 -26V-36M-6 -37H6', 4) + c(0, 4, 32, T) + c(0, 4, 23, BR) + l('M0 -14V-11M0 22V19M-18 4H-15M18 4H15', 2) + l('M0 4V-9M0 4L10 10', 3.4) + c(0, 4, 2.4, K) },
  rede: { z: 9.5, t: [0, 20], f: [0, 46], d: 1, k: 0.9, b: cabo('M-46 46V-42M46 46V-42', 5, MD) + l('M-46 -30L-34 -14M46 -30L34 -14', 2) + p('M-38 -18Q-22 6 0 6Q22 6 38 -18Q32 22 0 24Q-32 22 -38 -18Z', '#d9483e'), v: p('M-38 -18Q-26 16 0 17Q26 16 38 -18Q36 33 0 35Q-36 33 -38 -18Z', Y) + l('M-33 0Q-24 25 0 26Q24 25 33 0', 4, V) + l('M-24 28L-26 36M-12 33L-13 41M0 35V43M12 33L13 41M24 28L26 36', 2) },
  gps: { z: 2, t: [0, -40], f: [0, 36], k: 0.6, e: 'm', b: r(-30, -40, 60, 76, 10, '#3a4156') + r(-23, -32, 46, 52, 4, '#bfe6c8') + l('M-23 6L-4 -6L10 8L23 -4M-8 20L-4 -6L-12 -32', 5, BR) + l('M-4 -6L10 8', 3, AZ) + p('M10 8Q-1 -6 10 -14Q21 -6 10 8Z', T) + c(10, -5, 2.6, BR, S0) + c(0, 28, 3.6, Y) },
  chin: { z: 5.2, t: [-4, -40], f: [-4, 46], m: [-2, 20, 0.46], k: 0.78, b: '<g transform="rotate(10)">' + p('M-13 -44Q16 -50 18 -18Q18 -4 14 14Q12 45 -5 45Q-23 45 -21 14Q-19 -2 -23 -18Q-27 -40 -13 -44Z', V) + p('M-12 -38Q11 -43 12.5 -17Q12 -2 9 14Q7 39 -5 39Q-17 39 -15.5 14Q-14 -2 -17.500 -18Q-20 -36 -12 -38Z', '#7ee0d6', S0) + cabo('M-3 -29Q-19 -14 -20 4M-3 -29Q13 -16 16 2', 5, Y) + '</g>' },
  papa: { z: 4.5, t: [-1, -42], f: [3, 44], m: [7, 14, 0.42], k: 0.8, b: p('M-14 30L-27 47L-2 40Z', T) + l('M-2 38V45M9 38V45', 3.4, Y) + e(0, 10, 23, 30, '#3fbf6b') + e(7, 14, 12, 20, '#ffe89a') + p('M-22 0Q-26 22 -8 34Q-2 14 -10 -4Z', AZ) + p('M12 -31Q33 -30 24 -11Q19 -19 11 -18Z', Y) + c(0, -25, 18, '#3fbf6b') + p('M-6 -42Q-12 -50 -2 -50Q0 -48 2 -42Z', T) + c(5, -28, 5.6, BR) + c(6.500, -28, 2, K, S0) + l('M7 -2V30', 1.6, '#b9854f', ' stroke-dasharray="3 3"') },
  panp: { z: 7, t: [0, -36], f: [0, 37], m: [0, 14, 0.56], k: 0.8, b: r(30, -8, 22, 9, 4, K) + r(-46, -2, 14, 9, 4, K) + r(-34, -8, 68, 45, 8, ME) + p('M-37 -7Q-34 -25 0 -26Q34 -25 37 -7Z', '#aab2bf') + r(-5, -37, 10, 12, 3, T) + l('M-24 4V26', 4, BR, OP(0.7)) + l('M-10 -42Q-16 -48 -10 -54M10 -42Q16 -48 10 -54', 2.4, '', OP(0.45)) },
  viol: { z: 6.8, t: [0, -48], f: [0, 47], m: [0, 24, 0.52], k: 0.84, b: p('M0 -4C-18 -13 -27 3 -19 13C-35 21 -30 46 0 46C30 46 35 21 19 13C27 3 18 -13 0 -4Z', '#e0913f') + r(-4, -42, 8, 48, 1, '#7a4a28') + r(-7, -50, 14, 11, 3, '#7a4a28') + c(0, 19, 8.500, '#5b3318') + r(-10, 34, 20, 4, 1, '#7a4a28') + l('M-1.800 -42V35M1.800 -42V35', 0.9, '#fff3d6') },
  cabi: { z: 6.5, t: [0, -44], f: [0, 22], h: [0, 24], k: 0.82, b: l('M0 -16V-25Q0 -31 6 -34Q13 -38 6 -45Q-2 -49 -7 -42', 4) + cabo('M0 -15L42 17Q46 23 39 23H-39Q-46 23 -42 17Z', 5, MD) },
  vass: { z: 6.6, t: [0, -46], f: [0, 47], k: 0.88, b: r(-3.500, -48, 7, 62, 3, MD) + p('M-18 14H18L27 46Q0 50 -27 46Z', Y) + l('M-9 22L-13 45M0 22V46M9 22L13 45', 2) + r(-19, 9, 38, 10, 4, T) },
  ima: { z: 1.8, t: [0, -34], f: [0, 37], k: 0.56, e: 'm', b: p('M-31 -30V6A31 31 0 0 0 31 6V-30H12V6A12 12 0 0 1 -12 6V-30Z', T) + p('M-31 -30H-12V-15H-31ZM12 -30H31V-15H12Z', '#eef1f5') + l('M-22 -37L-26 -46M-14 -38L-12 -47M22 -37L26 -46M14 -38L12 -47', 2.6, Y) },
  lant: { z: 3.2, t: [-16, -10], f: [-14, 10], k: 0.78, b: p('M18 -15L50 -33V33L18 15Z', '#ffe68a', S0 + OP(0.75)) + r(-42, -10, 48, 20, 6, '#3f6f8f') + p('M4 -10L18 -18V18L4 10Z', Y) + r(-24, -14, 12, 6, 3, T) + l('M-36 -10V10', 2) },
  trav: { z: 7, t: [0, -22], f: [0, 25], m: [0, 0, 0.72], k: 0.86, b: p('M-43 -23Q-30 -28 0 -24Q30 -28 43 -23Q47 0 43 23Q30 28 0 25Q-30 28 -43 23Q-47 0 -43 -23Z', '#f4f8ff') + l('M-26 -24V25M-9 -23V24M9 -23V24M26 -24V25', 5, '#b9d2ff') + l('M-43 -23Q-34 -20 -31 -14M43 23Q34 20 31 14', 2) },
  bici: { z: 10, t: [-10, -13], f: [0, 40], k: 0.95, b: c(-27, 20, 19, '') + c(27, 20, 19, '') + l('M-27 1V39M-46 20H-8M27 1V39M8 20H46', 1.2, '', OP(0.5)) + cabo('M-27 20L-9 -6H17L1 20ZM-9 -6L1 20H-27M27 20L16 -14', 3.6, T) + l('M16 -14L14 -22L27 -24', 4) + l('M-9 -6L-11 -12', 4) + p('M-21 -13Q-12 -19 0 -13Q-10 -9 -21 -13Z', K) + c(1, 20, 4, Y) },
  seca: { z: 5, t: [4, -26], f: [7, 42], m: [4, -11, 0.4], k: 0.8, b: p('M2 2L-2 38Q6 44 14 40L20 0Z', '#c94f7c') + p('M-32 -25H10Q27 -25 27 -11Q27 5 10 5H-32Z', RO) + r(-42, -22, 12, 23, 2, K) + c(12, -10, 8, '#ffd0e0') + l('M8 -13H16M8 -8H16', 1.8) + l('M-47 -17Q-52 -20 -56 -16M-47 -9H-57M-47 -2Q-52 1 -56 -3', 2.4, T) },
  coad: { z: 6, t: [0, -8], f: [0, 41], d: 1, k: 0.82, b: l('M27 -26H48', 5, MD) + e(0, -26, 28, 7, '#c9a877'), v: p('M-28 -26Q-23 24 0 40Q23 24 28 -26Q24 -19 0 -19T-28 -26Z', '#f6e8cb') + p('M-23 2Q-16 28 0 40Q16 28 23 2Q12 9 0 4T-23 2Z', '#7a4a28') + p('M0 43Q-5 50 0 52Q5 50 0 43Z', '#7a4a28') },
  ocul: { z: 1, t: [0, -14], f: [0, 15], k: 0.86, e: 'm', b: l('M-34 -4L-46 -12M34 -4L46 -12', 4) + c(-19, 0, 16, '#bfe3ff') + c(19, 0, 16, '#bfe3ff') + l('M-4 -3Q0 -8 4 -3', 4) + l('M-27 -2Q-25 -9 -19 -10M11 -2Q13 -9 19 -10', 2.6, BR) },
  camp: { z: 2.6, t: [0, -34], f: [0, 33], k: 0.62, b: r(-5, -34, 10, 14, 3, ME) + p('M-34 22Q-34 -22 0 -22Q34 -22 34 22Z', Y) + r(-40, 21, 80, 11, 5, '#7a4a28') + l('M-22 10Q-20 -8 -8 -13', 3.4, '#fff3b8') + l('M-42 -14Q-50 -4 -46 8M42 -14Q50 -4 46 8', 2.6) },
  bald: { z: 7.5, t: [0, 2], f: [0, 42], d: 1, m: [0, 12, 0.5], k: 0.8, b: l('M-32 -20Q0 -66 32 -20', 3.400) + e(0, -20, 32, 8, '#2f56c4'), v: p('M-32 -20Q0 -7 32 -20L24 38Q0 45 -24 38Z', AZ) + l('M-22 -6L-17 28', 4, '#a9c1ff') },
  espe: { z: 4.6, t: [0, -44], f: [0, 48], m: [0, -14, 0.44], k: 0.78, b: r(-5, 12, 10, 36, 5, RO) + e(0, -14, 27, 31, RO) + e(0, -14, 20, 24, '#d8f0fa') + l('M-9 -8L4 -28M-2 -2L10 -20', 3, BR) },
  calc: { z: 2.3, t: [0, -38], f: [0, 39], k: 0.58, e: 'm', b: r(-27, -38, 54, 77, 7, '#4a5568') + r(-20, -31, 40, 17, 3, '#cfe8c2') + `<text x="17" y="-17.500" text-anchor="end" font-family="monospace" font-size="15" font-weight="700" fill="${K}" stroke="none">0,99</text>` + [0, 1, 2].map(j => [0, 1, 2].map(i => r(-20 + i * 14.5, -7 + j * 14, 11, 10, 2.500, i === 2 ? (j ? Y : T) : '#eef1f5')).join('')).join('') },
  capa: { z: 6, t: [0, -36], f: [0, 27], m: [12, -4, 0.42], k: 0.8, b: p('M-36 18Q-43 -37 0 -38Q41 -37 39 4L36 18Q32 27 20 27H-26Q-36 26 -36 18Z', AZ) + p('M-4 -37Q6 -39 12 -36Q2 -20 0 27H-10Q-14 -18 -4 -37Z', BR) + p('M-2 -14H37Q41 4 34 9H4Q-6 4 -2 -14Z', '#2f3a4f') + l('M8 -8H22', 3, '#9fb3d1') },
  carr: { z: 9, t: [4, 8], f: [4, 46], d: 1, k: 0.9, b: l('M-23 -18L-33 -44H-46', 5) + p('M-24 -18H31L25 27H-17Z', '#fff7e2'), v: p('M-24 -18H31L25 27H-17Z', '#fff', OP(0.12)) + l(grade, 2, T) + l('M-24 -18H31L25 27H-17Z', 3.4, T) + c(-9, 37, 8.500, '#eef1f5') + c(18, 37, 8.500, '#eef1f5') + c(-9, 37, 2, K) + c(18, 37, 2, K) },
  esco: { z: 2.900, t: [2, -44], f: [0, 48], k: 0.8, b: '<g transform="rotate(8)">' + r(6, -45, 13, 27, 2, BR) + l('M6 -38H18M6 -31H18M6 -24H18', 1.6, V) + p('M-4 48Q-9 14 -4 -10V-44Q1 -49 7 -44V-10Q12 14 6 48Q1 51 -4 48Z', V) + l('M0 40Q-2 20 1 6', 3, '#a8ece6') + '</g>' },
  boia: { z: 6.2, t: [0, -38], f: [0, 39], m: [0, 0, 0.72], k: 0.78, b: c(0, 0, 26.500, '', ' stroke-width="27"') + c(0, 0, 26.500, '', ` stroke-width="21.500" stroke="${BR}"`) + c(0, 0, 26.500, '', ` stroke-width="21.500" stroke="${T}" stroke-dasharray="20.800 20.800" stroke-linecap="butt" transform="rotate(22)"`) },
  mega: { z: 4, t: [6, -20], f: [-9, 34], k: 0.78, b: p('M-17 9L-12 33H-3L-6 9Z', K) + r(-30, -11, 20, 22, 5, '#eef1f5') + p('M-11 -11L32 -31V31L-11 11Z', T) + e(32, 0, 8, 31, '#ffb3ab') + e(32, 0, 3.4, 13, K) + l('M44 -20L52 -26M46 0H56M44 20L52 26', 3) },
  mola: { z: 9.8, t: [0, -40], f: [0, 47], k: 0.8, b: cabo('M-17 34L17 26L-17 17L17 9L-17 0L17 -8L-17 -17L17 -25L-14 -32', 4.6, '#9aa5b8') + r(-24, 37, 48, 10, 4, K) + r(-24, -41, 48, 9, 4, T) },
  aspi: { z: 9, t: [6, -2], f: [2, 44], m: [2, 20, 0.44], k: 0.86, b: cabo('M-30 12Q-54 -22 -30 -36Q-4 -48 14 -34', 5, '#8a93a6') + p('M8 -40L30 -34L26 -20L6 -28Z', K) + p('M-36 32Q-38 2 -10 -1H16Q37 2 36 32Z', T) + r(-6, 8, 26, 9, 4, '#ffb3ab') + c(-20, 35, 9, '#eef1f5') + c(24, 35, 9, '#eef1f5') + c(-20, 35, 2.4, K) + c(24, 35, 2.4, K) },
  cont: { z: 2.2, t: [0, -44], f: [0, 45], k: 0.58, e: 'm', b: r(-16, -44, 32, 89, 9, '#3a4156') + c(0, -32, 5.500, T) + [0, 1, 2].map(j => [0, 1].map(i => r(-10 + i * 11, -19 + j * 12, 9, 8, 2, '#eef1f5')).join('')).join('') + c(0, 28, 9, Y) + c(0, 28, 3, K) },
  meia: { z: 4.2, t: [-1, -30], f: [10, 45], d: 1, m: [-1, -2, 0.42], k: 0.84, b: e(-1, -42, 15, 4, '#d99a1e'), v: p('M-16 -42Q-1 -36 14 -42V4Q14 14 28 22Q43 32 31 42Q20 49 4 39L-11 27Q-18 20 -16 8Z', Y) + l('M-16 -30Q-1 -25 14 -30M-16 -20Q-1 -15 14 -20', 4.400, V) + p('M28 22Q43 32 31 42Q26 45 19 44Q18 30 28 22Z', T) + p('M-16 8Q-18 20 -11 27L-6 31Q2 18 -16 8Z', T) },
  dent: { z: 2.500, t: [0, -29], f: [0, 31], k: 0.62, e: 'm', b: p('M-31 6Q0 -4 31 6V10Q30 31 0 31Q-30 31 -31 10Z', '#a83a5e') + '<g class="iv-bate">' + p('M-35 -4Q-36 -30 0 -30Q36 -30 35 -4Q18 -10 0 -10T-35 -4Z', RO) + p('M-32 -6Q0 -16 32 -6V3Q24 6 16 2Q8 5 0 1Q-8 5 -16 2Q-24 6 -32 3Z', BR) + l('M-16 -9V2M0 -11V1M16 -9V2', 1.800) + '</g>' + p('M-29 13Q0 6 29 13V20Q15 24 0 21Q-15 24 -29 20Z', BR) + l('M-14 10V21M0 9V21M14 10V21', 1.8) },
  garr: { z: 5.500, t: [0, -40], f: [0, 45], m: [0, 14, 0.4], k: 0.82, b: l('M18 -8Q37 -8 36 9Q35 25 18 24', 5) + r(-18, -20, 36, 65, 7, V) + r(-14, -40, 28, 21, 6, '#eef1f5') + r(-18, 0, 36, 28, 0, '#fff3d6') + l('M-11 -13V-6M-11 34V38', 3.4, '#a8ece6') + p('M-6 20Q-8 8 0 8T6 20Z', '#7a4a28', S0) },
  cofr: { z: 4.7, t: [-2, -20], f: [-2, 40], m: [-4, 8, 0.44], k: 0.78, b: p('M-24 24V39H-13V28M10 28V39H21V22', RO) + l('M-36 2Q-46 -2 -42 -10Q-37 -14 -37 -7', 3) + e(-1, 5, 36, 26, '#ff9fbf') + p('M8 -17L22 -32L27 -11Z', RO) + e(35, 6, 8, 11, RO) + c(33, 3, 1.600, K, S0) + c(33, 10, 1.600, K, S0) + c(20, -2, 2.600, K, S0) + r(-14, -20, 20, 5, 2, K) + c(-4, -33, 9, Y) + l('M-4 -37V-29', 2.4, '#c98a12') },
  radi: { z: 5, t: [-8, -20], f: [0, 31], m: [-17, 6, 0.4], k: 0.8, b: l('M24 -20L42 -49', 3) + c(42, -49, 2.6, T) + r(-39, -20, 78, 51, 9, '#d98e45') + c(-17, 6, 17, '#4a3222') + c(-17, 6, 10, '', ' stroke="#d9b48a" stroke-width="2"') + c(-17, 6, 3.4, '#d9b48a', S0) + r(7, -11, 26, 13, 3, '#ffeeb5') + l('M20 -9V0', 2, T) + c(13, 16, 5.500, '#fff3d6') + c(28, 16, 5.500, '#fff3d6') }
};
A.IDS = Object.keys(O);

const rng = A.rng = s => { let a = (s >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const cod = A.cod = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
const G0 = '<g stroke="' + K + '" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round" fill="none">';
const casca = (vb, s, o = {}) => `<svg class="iv-svg${o.c ? ' ' + o.c : ''}" viewBox="${vb}" ${o.alt ? `role="img" aria-label="${B.esc(o.alt)}"` : 'aria-hidden="true"'} focusable="false">${o.fundo || ''}${G0}${s}</g>${o.frente || ''}</svg>`;
const um = o => o.b + (o.v || '');
// uma coisa só, na mesa
A.coisa = (id, o) => casca('-58 -58 116 116', um(O[id]), o);

// fita, parafuso e fio: o que segura o mundo
const fita = (x, y, a, w, cor) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${p(`M${-w} -4.600L${-w + 2} -1.500L${-w} 1.500L${-w + 2} 4.600H${w}L${w - 2} 1.500L${w} -1.500L${w - 2} -4.600Z`, cor, ' stroke-width="1.700"')}</g>`;
const paraf = (x, y, a) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${c(0, 0, 3.600, '#dfe4ea', ' stroke-width="1.700"')}${l('M-2 0H2', 1.700)}</g>`;
const FITAS = ['#e8e3d2', '#3a4156', '#ffe07a', '#b8c2cf'];
A.base = (a, b) => (O[a].z >= O[b].z ? [a, b] : [b, a]);
// monta a e b numa peça só; devolve { s, vb: [x, y, l, a] }
const monta = A.monta = (a, b) => {
  const [ba, su] = A.base(a, b), X = O[ba], Z = O[su], R = rng(cod(ba + su)), cor = FITAS[Math.floor(R() * 4)], gi = (R() - 0.5) * 14; let s = '', y0 = -52, y1 = 52, xs = 58;
  const poe = (x, y, k, ax, ay, rot) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${k}) translate(${-ax} ${-ay})">${um(Z)}</g>`;
  if (X.h) { // pendurada no cabide
    const k = 0.72, h = (50 - Z.t[1]) * 0.72; s = um(X) + poe(X.h[0], X.h[1] - 3, k, Z.t[0], Z.t[1], gi * 0.7) + fita(-9, X.h[1] - 1, 74, 9, cor) + fita(9, X.h[1] - 1, 106, 9, cor); y1 = X.h[1] + h + 2;
  } else if (Z.e === 'm' && X.m) { // colada no meio
    const k = X.m[2] * (su === 'ocul' ? 1.05 : 1), [x, y] = X.m, q = 34 * k; s = um(X) + poe(x, y, k, 0, (Z.t[1] + Z.f[1]) / 2, gi) + (su === 'ocul' ? fita(x, y - 4 * k, 90, 8, cor) : fita(x - q * 0.86, y - q, -40, 9, cor) + fita(x + q * 0.86, y + q, -40, 9, cor)) + paraf(x + q + 5, y - q * 0.7, 30);
  } else { // em cima ou por dentro
    const k = Z.k, [x, y] = X.t, dn = X.d ? 0 : 4; s = X.b + poe(x, y + dn, k, Z.f[0], Z.f[1], X.d ? gi * 1.2 : gi) + (X.v || '');
    if (!X.d) s += fita(x - 7, y + 1, -28, 12, cor) + fita(x + 7, y + 2, 24, 12, cor) + paraf(x + (gi > 0 ? 15 : -15), y + 8, gi * 5);
    else { const qx = x + (gi > 0 ? 17 : -17); s += fita(qx, y + (ba === 'rede' ? 2 : -6), gi > 0 ? 58 : -58, 11, cor); }
    y0 = Math.min(y0, y + dn - (Z.f[1] + 53) * k - 2);
  }
  // um fio que sai de um lado e entra no outro, porque sempre tem um fio
  if (R() < 0.62) { const L = R() < 0.5 ? -1 : 1, yy = Math.max(y0 + 22, -40); s = l(`M${20 * L} 22Q${56 * L} ${n(18 + R() * 12)} ${46 * L} ${n((22 + yy) / 2)}T${12 * L} ${n(yy + 6)}`, 3, [T, AZ, V][Math.floor(R() * 3)]) + s; }
  return { s, vb: [-xs, n(y0 - 4), xs * 2, n(y1 - y0 + 8)] };
};
// o desenho num quadro de proporção fixa (r = altura ÷ largura)
A.par = (a, b, o = {}) => {
  const M = monta(a, b), q = o.r || 1; let [x, y, w, h] = M.vb; if (h / w > q) { const W = h / q; x -= (W - w) / 2; w = W; } else { const H = w * q; y -= H - h; h = H; }
  const f = 1 + (o.folga || 0); x -= w * (f - 1) / 2; y -= h * (f - 1) / 2; w *= f; h *= f;
  return casca([x, y, w, h].map(n).join(' '), M.s, o);
};
})();
