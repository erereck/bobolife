/* BoboLife — Escola de samba, parte 1: o ateliê (só desenho, tudo em SVG feito na hora; prefixo cv_).
   A.peca[k]     esculturas pequenas, dentro de uma caixa de 60×60 apoiada no chão (x de -30 a 30, y de -60 a 0).
                 A mesma peça vira cabeça de fantasia, enfeite de carro alegórico, brasão e figurinha do roteiro.
   A.bandeira()  o pavilhão da escola · A.bloco[tipo](o) cada pedaço do desfile: { w, h, c: [camadas de html] }
   Quem usa: js/sys/carnaval.js. Este arquivo não guarda estado nem escreve no diário. */
'use strict';
(function () {
const B = window.B;
if (!B) return;
B.sys = B.sys || {};
const A = B.sys.cvArte = {};

const INK = '#2b2230', OURO = '#ffc83d', OUROE = '#e09b1a', BRANCO = '#fff';
const PELES = ['#5a3420', '#7c4a2a', '#a46a3f', '#6b3f26', '#c98a5a', '#e3a878'];
A.PELES = PELES;
const n1 = v => +(+v).toFixed(1);
const c = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${e}/>`;
const el = (x, y, rx, ry, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${e}/>`;
const r = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''} fill="${f}"${e}/>`;
const p = (d, f, e = '') => `<path d="${d}" fill="${f}"${e}/>`;
const l = (d, cor, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${e}/>`;
const g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const tx = (x, y, s, tam, cor, e = '') => `<text x="${x}" y="${y}" font-size="${tam}" fill="${cor}" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="700"${e}>${B.esc(s)}</text>`;
// cara simpática: dois olhos e um sorriso
const cara = (x, y, s = 1, cor = INK) => l(`M${n1(x - 6 * s)} ${y}h.01M${n1(x + 6 * s)} ${y}h.01`, cor, n1(4.4 * s)) + l(`M${n1(x - 5 * s)} ${n1(y + 6 * s)}q${n1(5 * s)} ${n1(5 * s)} ${n1(10 * s)} 0`, cor, n1(2 * s));
const mix = (hex, t, alvo = 0) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(v + (alvo - v) * t); return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f((n >> 8) & 255) << 8) + f(n & 255)).toString(16).slice(1); };
const esc1 = h => mix(h, 0.22), cla = h => mix(h, 0.35, 255);
A.mix = mix;

// ======================================================================
// AS PEÇAS
// ======================================================================
const P = A.peca = {
  estrela: () => p('M0-60 8-39 30-37 13-23 19-1 0-13-19-1-13-23-30-37-8-39Z', OURO) + p('M0-60 8-39 30-37 13-23 19-1 0-13Z', OUROE, ' opacity=".45"') + cara(0, -30, 0.8),
  pao: () => p('M-28-19C-28-41-15-52 0-52S28-41 28-19C28-4 14 0 0 0S-28-4-28-19Z', '#f0ae3c') + p('M-23-26C-20-43-4-49 10-46-2-43-14-36-18-20Z', '#ffd682') + c(16, -36, 2, '#c97f1f') + c(20, -26, 1.6, '#c97f1f') + c(-18, -10, 2, '#c97f1f') + cara(0, -25, 1.1),
  capivara: () => r(-22, -13, 8, 13, '#7d4e2a', 3) + r(6, -13, 8, 13, '#7d4e2a', 3) + p('M-29-14C-31-31-16-37-2-34 2-47 26-51 29-36 31-25 24-21 17-21L16-8C10-3-22-3-27-7Z', '#b27a47') + r(-14, -11, 7, 11, '#96622f', 3) + r(13, -11, 7, 11, '#96622f', 3) + c(6, -44, 3.6, '#7d4e2a') + el(27, -34, 4, 6, '#7d4e2a') + l('M16-37h.01', INK, 4) + c(13, -52, 6, '#ff9330') + p('M13-58q5-4 7 0-4 2-7 0Z', '#3fbf6f'),
  onibus: () => r(-30, -48, 60, 40, '#2456c8', 8) + r(-30, -21, 60, 6, '#ff9a3d') + r(-27, -45, 54, 8, '#171427', 2) + tx(0, -38.6, 'FIM DA LINHA', 6.6, '#ffae42') + r(-26, -35, 13, 12, '#cfe9ff', 2) + r(-11, -35, 13, 12, '#cfe9ff', 2) + r(4, -35, 9, 12, '#cfe9ff', 2) + r(16, -35, 11, 20, '#a9d2f3', 2) + c(-16, -7, 7, '#171427') + c(-16, -7, 3, '#aab') + c(15, -7, 7, '#171427') + c(15, -7, 3, '#aab') + c(28, -13, 2, '#fff3b0'),
  boleto: () => g('rotate(-4)', r(-21, -58, 42, 57, BRANCO, 3) + r(-21, -58, 42, 11, '#d8dbe8', 3) + r(-16, -55, 14, 5, '#7c839c', 2) + l('M-15-41H15M-15-35H9M-15-29H13', '#b4b9ca', 2.6) + [-15, -12, -10, -6, -4, 0, 2, 6, 9, 12].map((x, i) => r(x, -19, i % 3 ? 1.6 : 2.6, 13, INK)).join('')) + g('translate(4,-30) rotate(-16)', r(-20, -7, 40, 13, 'none', 3, ' stroke="#e23b34" stroke-width="2.4"') + tx(0, 3.4, 'VENCIDO', 9, '#e23b34')),
  coxinha: () => p('M1-60C6-46 27-31 27-16 27-4 14 0 0 0S-27-4-27-16C-27-31-5-46 1-60Z', '#dd9233') + p('M0-52C-4-40-20-30-21-16-14-30 2-36 0-52Z', '#f6bd68') + c(14, -28, 1.7, '#b06d18') + c(19, -16, 1.7, '#b06d18') + c(-20, -9, 1.7, '#b06d18') + c(8, -42, 1.5, '#b06d18') + cara(1, -20, 1),
  pombo: () => l('M-4-8V0M5-8V0M-7 0h6M2 0h6', '#e8615a', 2.4) + p('M-30-26C-16-22-14-44 4-42 24-40 24-8 2-7-14-6-22-14-30-26Z', '#8f97ad') + p('M-20-22C-8-14 8-16 12-30 14-14-2-8-14-14Z', '#6d7590') + c(12, -46, 11, '#7c86a5') + p('M4-41q9 7 17 1l-2 8q-8 5-14 0Z', '#5fae9c') + p('M22-49l9 4-9 3Z', '#f3b13c') + c(14, -48, 3.4, BRANCO) + c(15, -48, 1.8, INK),
  chuva: () => l('M0-50V-6q0 6-6 6t-6-6', '#7a4a2b', 3.6) + p('M-30-30C-28-50-14-58 0-58S28-50 30-30Q25-36 20-30 15-36 10-30 5-36 0-30-5-36-10-30-15-36-20-30-25-36-30-30Z', '#e8325a') + p('M-10-30C-10-46-5-56 0-58 5-56 10-46 10-30 5-36 0-30-5-36-10-30Z', '#ff9db1') + l('M0-62V-58', INK, 3),
  lua: () => p('M8-60C-14-60-28-46-28-29S-14 0 6-1C-6-8-11-18-10-31S-4-54 8-60Z', '#ffe58f') + p('M8-60C-14-60-28-46-28-29S-14 0 6-1C-14-6-20-16-20-30S-10-54 8-60Z', '#fff4c4') + l('M-17-33h.01', INK, 4) + l('M-19-22q4 4 8 1', INK, 2) + g('translate(17,-26) scale(.42)', p('M0-30 8-9 30-7 13 7 19 29 0 17-19 29-13 7-30-7-8-9Z', OURO)) + g('translate(10,-48) scale(.2)', p('M0-30 8-9 30-7 13 7 19 29 0 17-19 29-13 7-30-7-8-9Z', OURO)),
  cafe: () => l('M-8-48q-5-6 0-11M3-46q-5-7 0-13', '#e9e4f2', 3) + l('M17-32q13-1 11 9t-14 8', BRANCO, 4.4) + p('M-24-38H20V-20C20-5 10-3-2-3S-24-5-24-20Z', BRANCO) + el(-2, -38, 22, 5.4, '#e4e0ec') + el(-2, -38, 18.6, 3.8, '#5a3420') + el(-2, -2, 27, 3.4, '#d8d3e4') + cara(-2, -23, 0.9),
  relogio: () => l('M-15-5-21 0M15-5 21 0', '#a63a32', 4) + c(-15, -51, 8, '#e8584e') + c(15, -51, 8, '#e8584e') + c(0, -27, 25, '#e8584e') + c(0, -27, 19, BRANCO) + l('M0-27V-39M0-27 8-22', INK, 3) + l('M0-43v2M0-13v2M-16-27h2M14-27h2', '#9a93ad', 2.4) + l('M-5-58q5-5 10 0', '#a63a32', 3),
  tv: () => l('M-10-59 0-47 13-60', '#4a4360', 3) + r(-30, -48, 60, 44, '#6a4a34', 7) + r(-25, -43, 38, 33, '#171427', 5) + ['#ffc83d', '#2bb3a3', '#f2709c', '#4d7cfe', BRANCO].map((f, i) => r(-23 + i * 6.8, -41, 6.9, 29, f)).join('') + c(21, -36, 4, OURO) + c(21, -24, 3, '#e4d7c8') + l('M17-14h8M17-10h8', '#3e2a1c', 2) + l('M-18-4-22 0M18-4 22 0', '#3e2a1c', 4),
  livro: () => p('M0-49C-8-56-20-56-30-52V-5C-20-9-8-9 0-3 8-9 20-9 30-5V-52C20-56 8-56 0-49Z', '#c8324f') + p('M0-47C-7-52-17-52-26-49V-9C-17-12-7-11 0-6Z', BRANCO) + p('M0-47C7-52 17-52 26-49V-9C17-12 7-11 0-6Z', '#efeaf6') + l('M-21-41q8-2 16 1M-21-33q8-2 16 1M-21-25q8-2 16 1M5-40q8-3 16-1M5-32q8-3 16-1M5-24q8-3 11-2', '#b9b2c9', 2.2),
  pipa: () => l('M4-16Q-14-10-2-5T-16 0', '#cfd3e6', 1.8) + p('M6-60 28-38 4-16-14-42Z', '#ff5a4e') + p('M6-60 28-38 5-40Z', OURO) + p('M4-16-14-42 5-40Z', '#4d7cfe') + l('M6-60 4-16M-14-42 28-38', INK, 1.6) + p('M-9-9l-6-3 1 6ZM-4-4l6-4 0 6Z', OURO),
  controle: () => g('rotate(8)', r(-13, -59, 26, 58, '#2f3350', 9) + c(0, -50, 4, '#ff5a4e') + [-40, -31, -22].map(y => [-6, 0, 6].map(x => c(x, y, 2.3, '#c9cde0')).join('')).join('') + r(-8, -15, 6, 9, OURO, 2) + r(2, -15, 6, 9, '#2bb3a3', 2)),
  cachorro: () => l('M20-10Q32-14 27-27', '#c4853c', 6) + p('M-16 0V-22C-16-34 18-36 21-14L22 0Z', '#d79a4e') + p('M-8 0V-20q8 8 14 0V0Z', '#f0cf98') + r(-17, -6, 11, 6, '#c4853c', 3) + r(4, -6, 11, 6, '#c4853c', 3) + p('M-22-54C-30-50-27-36-22-34L-16-46Z', '#a86a28') + p('M20-54C28-50 25-36 20-34L14-46Z', '#a86a28') + el(-1, -42, 19, 16, '#d79a4e') + el(-1, -35, 10, 7.5, '#f0cf98') + el(-1, -39, 3.6, 2.6, INK) + l('M-9-46h.01M7-46h.01', INK, 4.6) + l('M-5-33q4 4 8 0', INK, 1.8) + p('M-2-32h5v4q-2.500 3-5 0Z', '#ff7b8a'),
  panela: () => l('M-9-50q-5-5 0-10M7-50q-5-5 0-10', '#e9e4f2', 3) + r(-31, -32, 62, 6, '#3c3f55', 3) + p('M-25-37H25V-9Q25 0 15 0H-15Q-25 0-25-9Z', '#565b78') + p('M-25-37H-14V0H-15Q-25 0-25-9Z', '#6f7594') + el(0, -37, 25, 7, '#3c3f55') + el(0, -38, 21, 5, '#3a1f1a') + [[-12, -39], [-3, -37], [7, -39], [14, -37], [2, -41]].map(([x, y]) => el(x, y, 3, 1.9, '#6b3a2c')).join('') + r(-2, -44, 13, 5, '#e58a7a', 2.5, ' transform="rotate(-14 4 -41)"') + r(-6, -20, 12, 3, OURO, 1.5),
  chinelo: () => g('rotate(-14) translate(-2,-2)', p('M-13-56C2-64 13-52 11-36 9-22 14-14 10-5 6 2-8 2-11-6-14-16-10-22-15-34-18-44-20-52-13-56Z', '#2bb3a3') + p('M-11-53C1-59 9-50 7-36 5-22 10-14 7-6 4-1-6-1-8-7-11-16-7-22-12-34-14-43-16-50-11-53Z', '#8fe3d6') + l('M-3-47Q-14-36-9-26M-3-47Q9-40 5-27', OURO, 4.4) + c(-3, -48, 2.6, OUROE)),
  ventilador: () => l('M0-14V-4', '#6b7391', 5) + el(0, -2, 17, 3.6, '#6b7391') + c(0, -35, 25, '#dfe8f5') + [0, 120, 240].map(a => `<path d="M0-35C-4-52 14-58 18-48 14-40 6-38 0-35Z" fill="#4d7cfe" transform="rotate(${a} 0 -35)"/>`).join('') + c(0, -35, 25, 'none', ' stroke="#8b95b5" stroke-width="3"') + l('M-17-52Q0-35-17-18M17-52Q0-35 17-18', '#a9b3cf', 1.4) + c(0, -35, 5, OURO),
  bola: () => c(0, -29, 28, BRANCO) + p('M0-40 10-32 6-20H-6L-10-32Z', INK) + p('M0-57 9-55 5-48H-5L-9-55ZM27-36 28-26 22-26 18-36ZM-27-36-28-26-22-26-18-36ZM15-5 20-14 13-14 9-6ZM-15-5-20-14-13-14-9-6Z', INK) + l('M0-40V-48M10-32 18-36M6-20 13-14M-6-20-13-14M-10-32-18-36', INK, 2) + p('M-20-10A28 28 0 0 0 26-20 30 30 0 0 1-20-10Z', '#cfd3e6', ' opacity=".6"'),
  taca: () => l('M-17-50Q-31-50-28-39T-12-29M17-50Q31-50 28-39T12-29', OUROE, 4.6) + p('M-19-57H19C19-34 12-23 0-22-12-23-19-34-19-57Z', OURO) + p('M-13-57H-5C-5-38-4-28-1-22-9-24-13-36-13-57Z', '#ffe58f') + r(-4, -24, 8, 13, OUROE) + r(-15, -12, 30, 12, '#4a3a2c', 3) + r(-9, -9, 18, 5, OURO, 1.5) + g('translate(1,-36) scale(.24)', p('M0-30 8-9 30-7 13 7 19 29 0 17-19 29-13 7-30-7-8-9Z', BRANCO)),
  microfone: () => g('rotate(20 0 -30)', r(-5, -34, 10, 34, '#3b3f58', 4) + r(-7, -38, 14, 6, OURO, 2) + c(0, -48, 13, '#aeb6cf') + l('M-11-53H11M-13-47H13M-11-41H11M-5-60V-36M5-60V-36', '#7f88a6', 1.6) + el(-4, -53, 4, 3, '#e6eaf5')) + l('M20-50q5 4 4 10M25-57q8 6 6 18', OURO, 2.6),
  claquete: () => g('rotate(-7 -28 -40)', r(-28, -52, 56, 11, INK, 2) + [0, 1, 2, 3].map(i => p(`M${-24 + i * 14}-52h7l-5 11h-7Z`, BRANCO)).join('')) + r(-28, -39, 56, 38, '#2f2a44', 3) + r(-28, -39, 56, 8, INK) + [0, 1, 2, 3].map(i => p(`M${-26 + i * 14}-39h7l5 8h-7Z`, BRANCO)).join('') + l('M-22-24H22M-22-15H-2M6-15H22M-22-7H8', '#8f88a8', 2.2),
  urna: () => r(-14, -59, 28, 26, BRANCO, 2, ' transform="rotate(-6 0 -46)"') + l('M-7-50H8M-7-44H4', '#b4b9ca', 2.4) + p('M-28-35H28L24 0H-24Z', '#5c7cd8') + r(-30, -39, 60, 9, '#3f5cb3', 3) + r(-15, -37, 30, 4.5, INK, 2) + c(0, -16, 9, OURO) + l('M-4-16l3 3 6-6', INK, 2.6),
  coroa: () => p('M-28-8-30-43-14-28 0-55 14-28 30-43 28-8Z', OURO) + p('M0-55 14-28 30-43 28-8H0Z', OUROE, ' opacity=".5"') + r(-28, -11, 56, 11, OUROE, 3) + c(0, -56, 4.4, '#e8325a') + c(-30, -44, 3.8, '#4d7cfe') + c(30, -44, 3.8, '#4d7cfe') + c(-14, -5.500, 3, '#e8325a') + c(0, -5.500, 3, '#2bb3a3') + c(14, -5.500, 3, '#e8325a'),
  foguete: () => p('M-6-8Q0 6 6-8Z', '#ff8a3d') + p('M-10-26-22-12-19-5-9-13ZM10-26 22-12 19-5 9-13Z', '#e8325a') + p('M0-60C11-50 14-32 10-10H-10C-14-32-11-50 0-60Z', '#eef1f8') + p('M0-60C11-50 14-32 10-10H0Z', '#c9cfe2') + p('M0-60C6-55 9-49 11-43H-11C-9-49-6-55 0-60Z', '#e8325a') + c(0, -32, 6.4, '#4d7cfe') + c(0, -32, 3.8, '#bfe3ff'),
  disco: () => p('M-10-18-22 0H22L10-18Z', '#fff3a8', ' opacity=".75"') + p('M-15-33C-15-50 15-50 15-33Z', '#bfe9ff') + c(0, -37, 6, '#5fce7b') + l('M-2.500-38h.01M2.500-38h.01', INK, 2.6) + el(0, -28, 30, 9.500, '#8b7fd6') + el(0, -31, 25, 6, '#b1a7ee') + c(-18, -27, 2.600, OURO) + c(0, -24, 2.600, OURO) + c(18, -27, 2.600, OURO),
  coracao: () => p('M0-6C-32-26-32-54-14-55-4-56 0-46 0-46S4-56 14-55C32-54 32-26 0-6Z', '#e8325a') + p('M-22-44C-20-50-14-51-10-50-16-48-18-42-18-36-22-38-23-41-22-44Z', '#ff9db1') + c(-7, -8, 7.500, 'none', ` stroke="${OURO}" stroke-width="3.400"`) + c(5, -8, 7.500, 'none', ` stroke="${OUROE}" stroke-width="3.400"`),
  chupeta: () => c(0, -46, 11, 'none', ' stroke="#4d7cfe" stroke-width="5"') + p('M-24-32C-24-41-10-39 0-36 10-39 24-41 24-32S10-21 0-24C-10-21-24-23-24-32Z', '#5b9dff') + p('M-7-25H7C7-18 12-14 12-8 12 2-12 2-12-8-12-14-7-18-7-25Z', '#ffd9a8') + c(-13, -32, 2.400, BRANCO) + c(13, -32, 2.400, BRANCO),
  casa: () => r(12, -56, 7, 14, '#a5583c') + r(-23, -34, 46, 34, '#ffe0a8') + p('M-31-31 0-58 31-31Z', '#e8584e') + p('M0-58 31-31H0Z', '#c2413a') + r(-7, -21, 14, 21, '#7a4a2b', 2) + c(3.500, -10, 1.500, OURO) + r(-19, -27, 9, 9, '#8fd0f2', 1.500) + r(10, -27, 9, 9, '#8fd0f2', 1.500) + c(0, -41, 4, '#fff3b0'),
  capelo: () => p('M-15-30V-14C-15-6 15-6 15-14V-30L0-24Z', '#3b3f5c') + p('M0-52 31-37 0-22-31-37Z', '#24273c') + p('M0-52 31-37 0-22Z', '#343857') + l('M0-37 23-31V-14', OURO, 2.600) + p('M20-14h6l1 10h-8Z', OURO) + r(-20, -5, 26, 5, BRANCO, 2.500) + c(8, -2.500, 3, '#e8325a'),
  maleta: () => l('M-10-40V-49Q-10-53-6-53H6Q10-53 10-49V-40', '#5b3a22', 5) + r(-29, -42, 58, 41, '#9a6236', 6) + r(-29, -42, 58, 18, '#b57a48', 6) + r(-29, -25, 58, 3.500, '#6d4324') + r(-6, -29, 12, 11, OURO, 2) + c(0, -23, 2, '#6d4324'),
  aviao: () => g('rotate(-18 0 -30)', p('M-30-34-36-50-27-49-17-36Z', '#4d7cfe') + p('M-28-36H16C28-36 33-31 33-28S28-20 16-20H-14C-22-20-28-28-28-36Z', '#eef1f8') + p('M-28-31C-24-22-18-20-14-20H16C28-20 33-25 33-28Z', '#c9cfe2') + p('M-2-27 2-4 10-4 14-27Z', '#4d7cfe') + p('M2-36-4-54 3-54 14-36Z', '#3b62cf') + [-12, -5, 2, 9].map(x => c(x, -31, 1.900, '#4d7cfe')).join('') + p('M20-34q8 1 9 5h-9Z', '#4d7cfe')),
  colher: () => g('rotate(24 0 -30)', el(0, -48, 12, 15, '#c3cadd') + el(-2, -50, 8, 11, '#e9edf7') + p('M-3-35H3L5-2Q0 3-5-2Z', '#aab2c9')),
  grade: () => c(-8, -17, 17, '#3b3f58') + el(-14, -24, 5, 3.500, '#7d84a3') + [[7, -32], [14, -39], [21, -46]].map(([x, y]) => c(x, y, 4, 'none', ' stroke="#8f97b5" stroke-width="3"')).join('') + l('M16-55a9 9 0 0 1 14 6', '#8f97b5', 5) + tx(-7, -12, '1', 13, '#e6eaf5'),
  moedas: () => [[-15, -4], [-15, -11], [-15, -18], [13, -4], [13, -11], [13, -18], [13, -25], [13, -32]].map(([x, y]) => el(x, y, 14, 5, OUROE) + el(x, y - 2, 14, 5, OURO)).join('') + c(-14, -42, 13, OURO) + c(-14, -42, 9.500, OUROE) + tx(-14, -37, '$', 14, '#fff3b0'),
  trevo: () => l('M0-28Q4-10 12 0', '#1f8a4c', 4.400) + [0, 90, 180, 270].map(a => `<path d="M0-32C-14-38-17-54-7-55-2-55 0-51 0-50 0-51 2-55 7-55 17-54 14-38 0-32Z" fill="${a % 180 ? '#35b567' : '#4fcf82'}" transform="rotate(${a + 45} 0 -32)"/>`).join('') + c(0, -32, 3, '#1f8a4c'),
  medalha: () => p('M-16-60H-4L4-32-6-30Z', '#4d7cfe') + p('M16-60H4L-4-32 6-30Z', '#e8325a') + c(0, -19, 18, OURO) + c(0, -19, 13, OUROE) + g('translate(0,-20) scale(.34)', p('M0-30 8-9 30-7 13 7 19 29 0 17-19 29-13 7-30-7-8-9Z', '#fff3b0')),
  maos: () => p('M-28-2V-24C-28-30-20-30-20-24L-18-18-3-22C2-22 3-16-2-14L-10-12-1-13 14-20C20-22 23-16 18-12L2-2Z', '#7c4a2a') + p('M0-28C-18-40-16-56-6-56-1-56 0-51 0-51S1-56 6-56C16-56 18-40 0-28Z', '#ff5a4e'),
  bolo: () => r(-25, -26, 50, 25, '#f7b7c8', 5) + p('M-25-21C-25-32 25-32 25-21 20-13 16-22 11-17 6-9 2-21-4-16-10-10-13-22-18-16-22-12-25-16-25-21Z', BRANCO) + r(-29, -4, 58, 4, '#c9cfe2', 2) + [-12, 0, 12].map((x, i) => r(x - 1.800, -42, 3.600, 14, ['#4d7cfe', OURO, '#2bb3a3'][i], 1) + p(`M${x}-52q5 6 0 9-5-3 0-9Z`, '#ff8a3d')).join(''),
  gato: () => l('M18-4Q32-10 24-26', '#55506e', 5) + p('M-18 0C-20-26-10-30 0-30S20-26 18 0Z', '#6a6488') + p('M-7 0V-18q7 6 14 0V0Z', '#a9a3c4') + p('M-18-60-19-40-4-51ZM18-60 19-40 4-51Z', '#6a6488') + el(0, -40, 19, 15, '#6a6488') + el(0, -34, 8, 5.500, '#c9c4dd') + l('M-8-43v3M8-43v3', '#fff3a8', 5) + l('M-8-43v3M8-43v3', INK, 2) + p('M-2-37h4l-2 3Z', '#ff9db1') + l('M-22-36l9 1M-22-31l9-1M22-36l-9 1M22-31l-9-1', '#d8d4e8', 1.300),
  violao: () => g('rotate(26 0 -26)', r(-3.500, -60, 7, 34, '#5b3a22') + r(-6, -66, 12, 9, '#3e2614', 2) + p('M0-34C12-36 14-26 11-22 20-14 16 2 0 2S-20-14-11-22C-14-26-12-36 0-34Z', '#d2812f') + c(0, -18, 5.500, '#3e2614') + r(-7, -7, 14, 3, '#3e2614', 1) + l('M-1.500-56V-5M1.500-56V-5', '#f6e3c0', 0.900)),
  celular: () => g('rotate(-7 0 -30)', r(-17, -60, 34, 59, '#24273c', 7) + r(-14, -55, 28, 47, '#4d7cfe', 3) + r(-14, -55, 28, 16, '#8fb0ff', 3) + p('M0-19C-11-27-9-36-4-36-1-36 0-33 0-33S1-36 4-36C9-36 11-27 0-19Z', '#ff5a4e') + r(-9, -15, 18, 3, BRANCO, 1.500)),
  montanha: () => p('M-31 0-8-48 6-22 14-34 31 0Z', '#7f8db8') + p('M-8-48 6-22 14-34 31 0H-4Z', '#66749f') + p('M-8-48-16-31-10-34-6-28-2-33 2-29Z', BRANCO) + l('M-8-48V-61', INK, 2) + p('M-8-61 6-57-8-53Z', '#e8325a'),
  sol: () => Array.from({ length: 12 }, (_, i) => `<path d="M-4.500-47 0-60 4.500-47Z" fill="${i % 2 ? '#ff9330' : OURO}" transform="rotate(${i * 30} 0 -30)"/>`).join('') + c(0, -30, 18, OURO) + c(0, -30, 14.500, '#ffe07a') + cara(0, -33, 0.95),
  flor: () => l('M0-30V0', '#2f9e57', 4) + p('M0-12C10-22 20-18 22-12 14-6 6-6 0-10ZM0-6C-9-16-18-13-20-8-13-2-6-2 0-4Z', '#3fbf6f') + [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-53" rx="7.500" ry="10" fill="#ff5fa2" transform="rotate(${a} 0 -39)"/>`).join('') + c(0, -39, 8, OURO) + cara(0, -41, 0.55),
  predio: () => r(-27, -34, 20, 34, '#c96a48') + r(-5, -56, 21, 56, '#e08a5a') + r(17, -42, 13, 42, '#a8533a') + [[-23, -29], [-15, -29], [-23, -20], [-15, -20], [-23, -11], [-15, -11], [-1, -50], [7, -50], [-1, -41], [7, -41], [-1, -32], [7, -32], [-1, -23], [7, -23], [21, -36], [21, -27], [21, -18]].map(([x, y], i) => r(x, y, 5, 5.500, i % 4 === 1 ? '#7a3a28' : '#fff0b8')).join('') + r(2, -10, 7, 10, '#5b2f22') + l('M5.500-56V-63', '#5b2f22', 2),
  costura: () => r(-30, -7, 60, 7, '#7a4a2b', 2) + p('M-24-7V-17H-6V-28C-6-34 0-36 8-36H-20C-28-36-28-52-18-52H16C26-52 28-46 28-36V-7Z', '#26303f') + c(26, -40, 7, OURO) + c(26, -40, 3, OUROE) + l('M-19-36V-20M-19-20v5', '#cfd6e6', 2.600) + p('M-30-15q8-5 16 0 6 4 12 0V-9H-30Z', '#e8325a') + l('M-10-46H12M-10-42H4', OURO, 1.800) + r(2, -58, 7, 6, '#e8325a', 1),
  pandeiro: () => c(0, -30, 27, '#c06a2b') + c(0, -30, 21.500, '#fbeccb') + c(-5, -35, 11, '#fff8e8') + [0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a} 0 -30)">${r(-6, -58.500, 12, 6.500, '#7a3f16', 2)}${el(0, -55.500, 4.400, 2.400, OURO)}</g>`).join(''),
  mosquito: () => l('M-10-24-22-14-20-2M-4-22-8-8-6 0M6-22 12-10 10 0M12-26 24-18 24-4', INK, 2) + p('M-2-34C-12-58-30-56-28-46-26-38-12-32-2-34ZM4-34C10-60 28-60 28-50 28-40 14-32 4-34Z', '#cfe3f5', ' opacity=".9"') + el(3, -27, 15, 6.500, '#454061', ' transform="rotate(12 3 -27)"') + l('M-1-32l-3 10M6-31l-3 10M12-29l-3 9', BRANCO, 2.200) + c(-14, -31, 7, '#2f2b45') + c(-16, -33, 2.400, '#ff5a4e') + l('M-20-28-30-22', '#2f2b45', 2.200),
  robo: () => l('M0-56V-50', '#7d84a3', 3) + c(0, -58, 3.400, '#ff5a4e') + r(-17, -51, 34, 24, '#c9cfe2', 7) + r(-13, -46, 26, 13, INK, 5) + l('M-6-40h.01M6-40h.01', '#7ef0c8', 5) + r(-14, -25, 28, 19, '#8f97b5', 5) + r(-7, -21, 14, 8, OURO, 2) + l('M-15-21-25-14M15-21 25-28', '#8f97b5', 4.600) + c(26, -30, 3.400, '#c9cfe2') + c(-26, -12, 3.400, '#c9cfe2') + r(-11, -7, 7, 7, '#5f6684', 2) + r(4, -7, 7, 7, '#5f6684', 2),
  carta: () => r(-29, -46, 58, 40, '#fdf3dc', 4) + p('M-29-43 0-20 29-43V-46H-29Z', '#ecd9ae') + l('M-28-44 0-21 28-44', '#c9ac72', 2) + c(0, -20, 7.500, '#e8325a') + p('M0-15.500C-5-19-4-23.500-1.500-23.500 0-23.500 0-22 0-22S0-23.500 1.500-23.500C4-23.500 5-19 0-15.500Z', BRANCO) + r(15, -42, 9, 10, '#4d7cfe', 1),
  globo: () => c(0, -31, 27, '#4d9cf0') + p('M-18-50C-8-54-2-46-8-40-14-36-12-28-20-26-28-30-26-44-18-50ZM4-44C14-50 24-44 25-34 18-30 12-36 8-34 2-36 0-40 4-44ZM-6-22C4-24 14-20 10-10 4-4-6-6-8-12-10-18-10-20-6-22Z', '#5fce7b') + l('M-20-8Q0 6 20-8', OUROE, 4) + r(-3, -5, 6, 5, OUROE),
  cadeira: () => r(-17, -60, 34, 38, '#b0253f', 8) + r(-13, -56, 26, 30, '#e8325a', 6) + l('M-17-54V0M17-54V0', OURO, 4.600) + c(-17, -58, 4, OURO) + c(17, -58, 4, OURO) + r(-21, -25, 42, 9, OURO, 4) + r(-18, -29, 36, 8, '#ff7b8a', 4) + g('translate(0,-42) scale(.3)', p('M0-30 8-9 30-7 13 7 19 29 0 17-19 29-13 7-30-7-8-9Z', OURO)),
  coruja: () => p('M-24-4C-28-30-24-58-20-58L-10-50Q0-54 10-50L20-58C24-58 28-30 24-4 14 2-14 2-24-4Z', '#6a4fc2') + p('M-15-4C-18-22-8-30 0-30S18-22 15-4C8 0-8 0-15-4Z', '#cfd6e6') + l('M-8-20q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0M-6-12q2 3 4 0 2 3 4 0 2 3 4 0', '#9aa4bf', 1.600) + c(-9.500, -40, 9.500, BRANCO) + c(9.500, -40, 9.500, BRANCO) + c(-9.500, -39, 4, INK) + c(9.500, -39, 4, INK) + p('M-19-46Q-9-42-1-41L-1-50-18-52ZM19-46Q9-42 1-41L1-50 18-52Z', '#5a41ab') + p('M-3.500-36h7L0-30Z', '#ff9330'),
  chuchu: () => p('M2-52C14-52 13-38 18-30 27-16 20 0 2 0S-24-14-18-28C-13-38-10-52 2-52Z', '#8fd14f') + l('M-7-42Q-17-24-9-6M8-44Q20-26 13-6M1-48V-4', '#5fa02e', 2.200) + cara(1, -23, 1) + g('translate(2,-46) scale(.44)', p('M-28-8-30-43-14-28 0-55 14-28 30-43 28-8Z', OURO) + r(-28, -11, 56, 11, OUROE, 3) + c(0, -56, 5, '#8a2f7b')),
  caixa: () => l('M-20-8V0M20-8V0M-20-8 20 0M20-8-20 0', '#9a5a3a', 3) + p('M-25-40H25L20-6H-20Z', '#2f9fd6') + p('M-25-40H-12L-10-6H-20Z', '#63c2ec') + el(0, -40, 26, 7, '#2583b5') + p('M-24-43C-18-52 18-52 24-43Z', '#63c2ec') + g('translate(0,-22) scale(.4)', p('M0-30 8-9 30-7 13 7 19 29 0 17-19 29-13 7-30-7-8-9Z', OURO)),
  peixe: () => p('M14-30 31-46V-14Z', '#ff8a3d') + p('M-30-30C-20-52 12-50 20-30 12-10-20-8-30-30Z', '#ffb04a') + p('M-6-46Q4-58 10-44ZM-4-14Q4-4 10-17Z', '#ff8a3d') + l('M-6-40q7 10 0 20M4-39q6 9 0 18', '#ff8a3d', 2.400) + c(-18, -34, 4.600, BRANCO) + c(-19, -34, 2.400, INK) + l('M-28-26q4 2 7 0', INK, 1.800),
  cacto: () => r(-15, -12, 30, 12, '#c96a48', 3) + r(-18, -15, 36, 6, '#e08a5a', 2) + r(-9, -56, 18, 42, '#3fa35c', 9) + l('M-9-28H-18V-40M9-22H19V-38', '#3fa35c', 9) + l('M-3-50V-18M3-50V-18', '#2c7d43', 1.600) + p('M-6-55Q0-66 6-55Z', '#ff5fa2') + cara(0, -38, 0.7),
  porco: () => r(-17, -8, 8, 8, '#e0708f', 3) + r(9, -8, 8, 8, '#e0708f', 3) + el(0, -24, 27, 19, '#ff9db1') + p('M-22-45-16-32-26-32ZM-6-46-2-36-12-37Z', '#e0708f') + el(-22, -23, 7, 6, '#ffbccb') + l('M-24-23h.01M-20-23h.01', '#b8486a', 2.600) + l('M-13-29h.01', INK, 4) + r(-4, -42, 14, 3.600, '#a83d5e', 1.800) + c(4, -52, 7, OURO) + c(4, -52, 4.200, OUROE) + l('M27-26q5-3 2-8', '#e0708f', 2.600),
  bicicleta: () => c(-18, -13, 12, 'none', ' stroke="#2f3350" stroke-width="3"') + c(18, -13, 12, 'none', ' stroke="#2f3350" stroke-width="3"') + l('M-18-13-8-35H10L18-13M-8-35 0-13 10-35M0-13H-18M10-35 7-45H15', '#e8325a', 3.600) + r(-15, -41, 14, 5, INK, 2.500) + c(0, -13, 3.400, OURO),
  mochila: () => l('M-9-52Q0-64 9-52', '#3b62cf', 4) + r(-23, -52, 46, 51, '#4d7cfe', 14) + r(-17, -26, 34, 22, '#3b62cf', 6) + l('M-17-20H17', OURO, 2.400) + c(6, -20, 2.600, OURO) + l('M-16-38H16', '#2f50ad', 2.400) + g('translate(0,-42) scale(.18)', p('M0-30 8-9 30-7 13 7 19 29 0 17-19 29-13 7-30-7-8-9Z', OURO)),
  cracha: () => l('M-14-60 0-44 14-60', '#4d7cfe', 5) + r(-21, -45, 42, 44, BRANCO, 5) + r(-21, -45, 42, 11, '#4d7cfe', 5) + r(-6, -47, 12, 5, '#c9cfe2', 2) + c(0, -23, 7, '#a46a3f') + p('M-11-7C-11-16 11-16 11-7Z', '#2f3350') + l('M-12-4H12', '#c9cfe2', 2.200),
  pato: () => l('M-4-6V0M6-6V0M-8 0h7M2 0h8', '#ff9330', 3) + p('M-30-24C-22-12-20-34 0-30L6-32C28-34 28-6 4-5-16-4-26-12-30-24Z', '#ffd84d') + p('M-14-20C-4-12 10-14 12-24 10-8-6-8-14-20Z', OUROE) + c(8, -45, 13, '#ffd84d') + p('M19-47 32-43 19-39Z', '#ff9330') + c(11, -48, 2.200, INK) + l('M4-57q3-5 7-4', OUROE, 2.600),
  estetoscopio: () => l('M-14-56V-38Q-14-26-2-26T10-38V-56M-2-26V-14Q-2-4 10-4T22-16V-20', '#3b3f58', 4.600) + c(22, -26, 7.500, '#c9cfe2') + c(22, -26, 3.600, '#7d84a3') + c(-14, -57, 3.400, OURO) + c(10, -57, 3.400, OURO) + p('M-20-8C-29-15-27-22-23-22-21-22-20-20-20-20S-19-22-17-22C-13-22-11-15-20-8Z', '#e8325a'),
  balanca: () => l('M0-56V-6M-24-46H24', OUROE, 4) + c(0, -56, 4, OURO) + r(-15, -6, 30, 6, OUROE, 2) + l('M-24-46-31-24M-24-46-17-24M24-46 17-24M24-46 31-24', OURO, 1.600) + p('M-33-24H-15C-16-15-32-15-33-24ZM15-24H33C32-15 16-15 15-24Z', OURO),
  paraquedas: () => p('M-30-36C-28-58 28-58 30-36Q22-42 15-36 8-42 0-36-8-42-15-36-22-42-30-36Z', '#ff5a4e') + p('M-15-36C-15-52-6-54 0-54S15-52 15-36Q8-42 0-36-8-42-15-36Z', OURO) + l('M-30-36 0-14M30-36 0-14M-15-36 0-14M15-36 0-14', '#cfd3e6', 1.300) + c(0, -14, 5, '#7c4a2a') + p('M-6-9H6L4 0H-4Z', '#4d7cfe'),
  mala: () => l('M-7-44V-58H7V-44', '#7d84a3', 3) + r(-22, -45, 44, 41, '#2bb3a3', 7) + l('M-11-45V-4M0-45V-4M11-45V-4', '#1f8a7e', 2.400) + c(-13, -2, 3, INK) + c(13, -2, 3, INK) + r(2, -36, 15, 9, OURO, 2, ' transform="rotate(12 9 -32)"') + c(-10, -20, 5.500, '#ff5a4e'),
  vela: () => p('M-19-4Q0 4 19-4V-10H-19Z', OUROE) + r(-7, -40, 14, 34, '#fff7e2', 3) + p('M-7-36q4 6 7 0 4 8 7 0v-4H-7Z', '#f0e2bd') + p('M0-60C10-50 8-42 0-41-8-42-9-50 0-60Z', '#ff9330') + p('M0-53C4-48 4-43 0-42-4-43-4-48 0-53Z', '#ffe58f'),
  bandeja: () => l('M0-44V-6', '#c9cfe2', 3) + el(0, -44, 28, 5, '#c9cfe2') + el(0, -46, 26, 4, '#eef1f8') + r(-20, -61, 8, 15, '#ffb04a', 2) + r(-20, -61, 8, 4, BRANCO, 2) + c(2, -52, 6.500, '#dd9233') + c(14, -51, 5.500, '#dd9233') + p('M-14 0Q0-12 14 0Z', '#7d84a3'),
  jaca: () => l('M0-52V-60', '#6b4a24', 4) + el(0, -26, 21, 27, '#9db53a') + el(-4, -29, 14, 21, '#b8cd52') + [[-9, -42], [0, -44], [9, -40], [-13, -32], [-4, -33], [6, -31], [14, -28], [-12, -21], [-2, -20], [8, -19], [-7, -10], [3, -9]].map(([x, y]) => c(x, y, 1.700, '#718622')).join('') + cara(0, -27, 0.9)
};
// um momento qualquer sem peça própria vira medalhão com o emoji dele
A.medalhao = em => c(0, -30, 29, OUROE) + c(0, -30, 25.500, '#fff3d0') + `<text x="0" y="-19" font-size="31" text-anchor="middle">${em}</text>`;
const peca = k => (P[k] ? P[k]() : /^e:/.test(k || '') ? A.medalhao(k.slice(2)) : P.estrela());
A.desenho = peca;
// peça solta, para listas e roteiro
A.icone = (k, tam = 40) => `<svg viewBox="-34 -66 68 70" width="${tam}" height="${tam}" aria-hidden="true">${peca(k)}</svg>`;

// ======================================================================
// O PAVILHÃO
// ======================================================================
let uid = 0;
const novoId = () => 'cvd' + (uid = (uid + 1) % 1e6);
// E = { c1, c2, peca, g: gema da borda }
const raios = (x, y, R, cor, n = 16) => { let d = ''; for (let i = 0; i < n; i += 2) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; d += `M${x} ${y}L${n1(x + Math.cos(a) * R)} ${n1(y + Math.sin(a) * R)}L${n1(x + Math.cos(b) * R)} ${n1(y + Math.sin(b) * R)}Z`; } return p(d, cor); };
const pano = E => r(0, 0, 120, 84, E.c1) + raios(60, 40, 110, E.c2) + c(60, 40, 29, BRANCO) + c(60, 40, 29, 'none', ` stroke="${OURO}" stroke-width="4"`) + g('translate(60,60) scale(.68)', peca(E.peca)) + r(1.5, 1.5, 117, 81, 'none', 0, ` stroke="${OURO}" stroke-width="3"`);
A.bandeira = (E, w = 120) => `<svg viewBox="0 0 120 84" width="${w}" height="${n1(w * 0.7)}" class="cv-pav" role="img" aria-label="Pavilhão da escola ${B.esc(E.n || '')}">${pano(E)}</svg>`;

// ======================================================================
// GENTE. Origem no chão, entre os pés; mais ou menos 62 de altura.
// o = { p: pele, c1, c2, r: roupa, b: braços, ch: chapéu (svg), pl: nº de plumas, cb: cor do cabelo, cara: svg da cabeça }
// ======================================================================
const pluma = (n, abre, raio, c1, c2, y = -38, w = 4.4) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${n1(y - raio)}" rx="${w}" ry="${n1(raio * 0.64)}" fill="${i % 2 ? c2 : c1}" transform="rotate(${n1(-abre / 2 + abre * i / Math.max(1, n - 1))} 0 ${y})"/>`).join('');
const CAB = ['#1b1210', '#2b1a12', '#3b2314'];
const BR = {
  v: q => l('M-7-44-15-51-13-63M7-44 15-51 13-63', q, 4.2),                       // os dois para cima
  t: q => l('M-7-44-16-46-23-54M7-44 14-36 8-29', q, 4.2),                        // um acena, outro na cintura
  a: q => l('M-7-44-17-42-26-46M7-44 17-42 26-46', q, 4.2),                       // abertos
  f: q => l('M-7-44-12-34-4-30M7-44 12-34 4-30', q, 4.2),                         // para a frente (tocando)
  b: q => l('M-7-44-11-34-10-25M7-44 11-34 10-25', q, 4.2)                        // soltos
};
const chapeu = {
  panama: (c1 = BRANCO, c2 = INK) => el(0, -59.5, 11, 2.6, c1) + p('M-7-60C-7-68 7-68 7-60Z', c1) + r(-7, -62.4, 14, 2.6, c2),
  cartola: (c1, c2) => el(0, -60, 10, 2.4, c1) + r(-6.500, -72, 13, 12, c1, 1) + r(-6.500, -64, 13, 3, c2),
  turbante: (c1, c2) => p('M-8.500-56C-11-68 11-68 8.500-56Q0-61-8.500-56Z', c1) + l('M-7-60Q0-66 7-60', c2, 1.6) + c(4, -65, 3.4, c1),
  coque: () => c(0, -62, 4.6, '#d9d6e2') + p('M-7.600-54A7.600 7.600 0 0 1 7.600-54Q0-60-7.600-54Z', '#d9d6e2'),
  peruca: () => p('M-9-50C-12-66 12-66 9-50Q8-58 0-59-8-58-9-50Z', '#f4f2fa') + c(-9, -51, 3, '#f4f2fa') + c(9, -51, 3, '#f4f2fa'),
  bone: c1 => p('M-7.500-56C-7.500-65 7.500-65 7.500-56Z', c1) + r(-1, -57.500, 12, 2.600, c1, 1.3),
  penacho: (c1, c2) => pluma(5, 90, 11, c1, c2, -58, 3) + p('M-7.500-56Q0-63 7.500-56L6-60Q0-65-6-60Z', OURO)
};
A.chapeu = chapeu;
const cabeca = o => o.cara || (c(0, -54, 7.4, o.p) + (o.cb === 0 ? '' : p('M-7.6-53.5A7.600 7.600 0 0 1 7.600-53.500Q4-59 0-59-4-59-7.600-53.500Z', o.cb || CAB[0])) + l('M-2.700-54h.01M2.700-54h.01', INK, 1.800) + l('M-2.700-50.700q2.700 2.500 5.400 0', '#fff', 1.500));
const gente = o => {
  const q = o.p, c1 = o.c1, c2 = o.c2, R = o.r || 'curta'; let s = '';
  if (o.pl) s += pluma(o.pl, o.ab || 150, o.ra || 17, o.pc1 || c2, o.pc2 || c1);
  if (R === 'capa' || R === 'nobre') s += p('M-8-46C-21-32-21-10-18-2 -8 1 8 1 18-2 21-10 21-32 8-46Z', c2) + l('M-18-3Q0 2 18-3', OURO, 1.800);
  if (R === 'curta' || R === 'capa' || R === 'nobre' || R === 'camisa') {
    const pe = R === 'camisa' ? BRANCO : R === 'nobre' ? BRANCO : c2;
    s += (o.sa ? l('M-3.500-25-9-14-5-3M3.500-25 7-3', pe, 5.400) : l('M-3.500-25-5.500-3M3.500-25 5.500-3', pe, 5.400)) + l('M-7.500-1.500h4M4-1.500h4', INK, 3.200);
    s += p('M-8.500-45Q0-49 8.500-45L7-24H-7Z', c1);
    if (R === 'camisa') s += l('M-2-46 0-43 2-46', c2, 1.800) + r(-7, -27, 14, 3, c2);
    else s += p('M-7-27H7L12-17Q0-13-12-17Z', c1) + l('M-12-17Q0-13 12-17', OURO, 1.800) + p('M-8.500-45Q0-38 8.500-45L7-41Q0-35-7-41Z', OURO) + c(0, -30, 2.200, OURO);
  } else if (R === 'terno') {
    s += l('M-3.500-25-5-3M3.500-25 5-3', c1, 6.400) + l('M-7.500-1.500h4M3.500-1.500h4', INK, 3.200) + p('M-9-45Q0-49 9-45L8-21H-8Z', c1) + p('M-3.600-46.500 0-36 3.600-46.500Z', BRANCO) + l('M0-44V-38', c2, 2.200) + l('M0-36V-22', esc1(c1), 1);
  } else if (R === 'longa') {
    s += p('M-7.500-45Q0-49 7.500-45L6-32C12-20 15-8 15-1 5 2-5 2-15-1-15-8-12-20-6-32Z', c1) + l('M-14.500-3Q0 1 14.500-3', c2, 3) + l('M-6-32H6', OURO, 1.800);
  } else if (R === 'baiana') {
    s += p('M-5-34C-24-31-30-9-29-3-10 4 10 4 29-3 30-9 24-31 5-34Z', c1) + l('M-28-6Q0 1 28-6', c2, 3.400) + l('M-25-15Q0-8 25-15', BRANCO, 2) + l('M-20-24Q0-18 20-24', c2, 1.600) + p('M-8-45Q0-49 8-45L6-32H-6Z', BRANCO) + p('M-8-45Q0-49 8-45L-3-31-7-34Z', c2, ' opacity=".9"') + l('M-5-45Q0-38 5-45', OURO, 1.600);
  } else if (R === 'gala') { // porta-bandeira
    s += p('M-5-35C-30-32-38-8-37-3-12 5 12 5 37-3 38-8 30-32 5-35Z', c1) + p('M-5-35C-14-30-18-10-17 0-6 2 6 2 17 0 18-10 14-30 5-35Z', c2) + l('M-36-6Q0 3 36-6', OURO, 2.600) + l('M-31-17Q0-8 31-17', BRANCO, 1.600) + p('M-7.500-45Q0-49 7.500-45L5.500-33H-5.500Z', c1) + l('M-5.500-34H5.500', OURO, 2.200);
  } else if (R === 'penas') { // passista
    s += l(o.sa ? 'M-3-26-8-14-5-3M3-26 7-3' : 'M-3-26-6-3M3-26 8-14 5-3', q, 5) + l('M-6.500-2h3M4-2h3', OURO, 3) + p('M-7-45Q0-48 7-45L5-34 7-25H-7L-5-34Z', q) + p('M-7.500-44Q0-39 7.500-44L6.500-38Q0-35-6.500-38Z', c1) + p('M-8-28Q0-24 8-28L10-19Q0-23-10-19Z', c1) + l('M-8-28Q0-24 8-28', OURO, 1.800);
  }
  s += (BR[o.b || 'v'])(R === 'terno' ? c1 : R === 'nobre' || R === 'camisa' ? (R === 'camisa' ? c1 : c1) : q);
  if (o.b && o.mao) s += o.mao;
  return s + cabeca(o) + (o.ch || '');
};
A.gente = gente;
// a cabeça do avatar de alguém no lugar da cabeça do boneco (n: legenda em cima)
const rosto = (av, tam = 25, busto) => { const s = String(av || ''); return /<svg/.test(s) ? s.replace(/<svg[^>]*>/, busto ? `<svg x="${-tam / 2}" y="${-54 - tam * 0.56}" width="${tam}" height="${tam}" viewBox="14 1 72 72">` : `<svg x="${-tam / 2}" y="${n1(-53 - tam * 0.6)}" width="${tam}" height="${n1(tam * 0.9)}" viewBox="15 0 70 63" style="overflow:hidden">`) : null; };
const placa = (x, y, t, cor = OURO) => { const w = Math.max(30, String(t).length * 6.200 + 12); return g(`translate(${x},${y})`, r(-w / 2, -15, w, 15, cor, 7.500) + p('M-4.500-1h9L0 5Z', cor) + tx(0, -4, t, 10, INK)); };

// ======================================================================
// BLOCOS DO DESFILE (o chão é y = 0; y negativo sobe)
// cada bloco: { w, c: [camadas html] }. Camada anda sozinha (transform), então o celular só move imagem pronta.
// ======================================================================
const cam = (w, h, s, an = '', x = 0, y = 0, extra = '') => `<div class="cv-l${an ? ' cv-' + an : ''}" style="left:${n1(x)}px;bottom:${n1(y)}px;width:${w}px;height:${h}px${extra}"><svg viewBox="0 ${-h + 5} ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}</svg></div>`;
const chapPeca = (k, s = 0.4, y = -59) => g(`translate(0,${y}) scale(${s})`, peca(k));
const usa = (id, x, y, s = 1) => `<use href="#${id}" transform="translate(${n1(x)},${n1(y)})${s !== 1 ? ` scale(${s})` : ''}"/>`;
const sombra = (x, w, y = 1) => el(x, y, w, 3.500, '#0d0a1c', ' opacity=".28"');
// três tons de pele, a mesma fantasia: o desenho é feito uma vez e repetido
const trio = (o, f) => { const id = novoId(); return { id, d: `<defs>${[0, 1, 2].map(i => `<g id="${id}${i}">${gente(Object.assign({}, o, { p: PELES[(i * 2 + (o.se || 0)) % PELES.length], cb: CAB[i], sa: i % 2 }, f ? f(i) : {}))}</g>`).join('')}</defs>` }; };

const BL = A.bloco = {};
// o.eu = { av, r: roupa, n: legenda } entra na frente, maior que os outros
const destaque = (x, y, o, eu, s = 1.18) => { const f = rosto(eu.av); return g(`translate(${x},${y}) scale(${s})`, gente(Object.assign({ p: eu.p || PELES[2] }, o, f ? { cara: f, ch: o.chE || '' } : {}))) + (eu.n ? placa(x, y - 78 * s, eu.n) : ''); };

BL.comissao = o => {
  const w = 236, a = trio({ c1: o.c1, c2: o.c2, r: 'capa', b: 'a', ch: chapeu.penacho(o.c2, BRANCO) }, i => ({ b: ['a', 'v', 't'][i] }));
  return { w, c: [
    cam(w, 150, sombra(118, 46) + r(78, -26, 80, 27, o.c2, 8) + r(78, -26, 80, 5, OURO, 2.500) + g('translate(118,-24) scale(1.45)', peca(o.peca)), 'g'),
    cam(w, 92, a.d + usa(a.id + 0, 26, -4) + usa(a.id + 2, 74, 0) + usa(a.id + 1, 162, 0) + usa(a.id + 0, 210, -4), 'a')
  ] };
};
// ala comum: duas fileiras; a cabeça de fantasia é a peça do tema
BL.ala = o => {
  const n = o.n || 4, w = 34 * n + 62, a = trio({ c1: o.c1, c2: o.c2, r: o.r || 'curta', b: 'v', ch: chapPeca(o.peca, 0.42), pl: o.r === 'terno' ? 0 : 7, pc1: o.c3 || BRANCO, pc2: o.c2, se: o.se }, i => ({ b: ['v', 't', 'v'][i] }));
  const tras = Array.from({ length: n }, (_, i) => usa(a.id + (i + 1) % 3, 48 + i * 35, 0, 0.94)).join('');
  const fr = Array.from({ length: n }, (_, i) => o.eu && i === (n >> 1) - 0 ? '' : usa(a.id + i % 3, 30 + i * 35, 0)).join('');
  const eux = o.eu ? destaque(30 + (n >> 1) * 35, 0, { c1: o.c1, c2: o.c2, r: o.r || 'curta', b: 'v', pl: 9, pc1: OURO, pc2: o.c2, chE: chapPeca(o.peca, 0.4, -66) }, o.eu) : '';
  return { w, c: [cam(w, 108, a.d + tras, 'b', 0, 15), cam(w, o.eu ? 134 : 108, sombra(w / 2, w / 2 - 20) + fr + eux, 'a')] };
};
BL.baianas = o => {
  const w = 250, a = trio({ c1: o.c1, c2: o.c2, r: 'baiana', b: 'a', ch: chapeu.turbante(BRANCO, o.c2), cb: 0 });
  return { w, c: [
    cam(w, 86, a.d + usa(a.id + 1, 72, 0, 0.95) + usa(a.id + 0, 128, 0, 0.95) + usa(a.id + 2, 184, 0, 0.95), 'r2', 0, 16),
    cam(w, o.eu ? 112 : 86, sombra(w / 2, 112) + usa(a.id + 2, 44, 0) + (o.eu ? '' : usa(a.id + 0, 125, 0)) + usa(a.id + 1, 206, 0) + (o.eu ? destaque(125, 0, { c1: o.c1, c2: o.c2, r: 'baiana', b: 'a', chE: g('translate(0,-7)', chapeu.turbante(BRANCO, o.c2)) }, o.eu, 1.15) : ''), 'r1')
  ] };
};
BL.casal = o => {
  const w = 210, E = o.E, meu = o.eu;
  const bandeirinha = `<svg x="0" y="0" width="64" height="45" viewBox="0 0 120 84">${pano(E)}</svg>`;
  const A1 = meu && meu.lado === 'm', A2 = meu && meu.lado === 'f';
  // dois mestres-salas ou duas porta-bandeiras também dançam (o.g1, o.g2)
  const mk = (x, f, eu, b) => { const R = f ? { r: 'gala', b, c1: o.c1, c2: o.c2 } : { r: 'nobre', b, c1: o.c1, c2: o.c2, sa: 1 }; const ch = f ? g('translate(0,-1)', p('M-7-59-8-67-3-62 0-69 3-62 8-67 7-59Z', OURO)) : chapeu.peruca(); return eu && eu.av ? destaque(x, 0, Object.assign(R, { chE: f ? g('translate(0,-9)', p('M-8-58-9-67-3-61 0-70 3-61 9-67 8-58Z', OURO)) : '' }), eu, 1.1) : g(`translate(${x},0) scale(1.08)`, gente(Object.assign(R, { p: PELES[f ? 0 : 2], cb: f ? CAB[0] : 0, ch }))); };
  const g1 = o.g1 || 'm', g2 = o.g2 || 'f';
  return { w, c: [
    cam(w, 128, sombra(58, 24) + mk(58, g1 === 'f', o.eu1 || (A1 && meu), 't'), 'c'),
    cam(w, 150, l('M160-34V-128', OURO, 3) + c(160, -130, 3.600, OURO), '', 0, 0) ,
    `<div class="cv-l cv-pano" style="left:159px;bottom:76px;width:64px;height:45px"><svg viewBox="0 0 120 84" width="64" height="45" aria-hidden="true">${pano(E)}</svg></div>`,
    cam(w, 128, sombra(140, 40) + mk(140, g2 === 'f', o.eu2 || (A2 && meu), 't'), 'r1')
  ] };
};
const surdo = (c1, c2) => g('translate(0,-20)', el(0, 10, 12, 4, esc1(c1)) + r(-12, -6, 24, 16, c1) + l('M-12-4-6 9 0-4 6 9 12-4', c2, 1.400) + el(0, -6, 12, 4, '#f8f1e2') + el(0, -6, 12, 4, 'none', ` stroke="${OURO}" stroke-width="1.600"`)) + l('M7-33 3-27', '#e9dcc0', 2) + c(3, -27, 2.600, BRANCO);
const tambor = () => g('translate(0,-29)', el(0, 0, 8, 3, '#f8f1e2') + r(-8, 0, 16, 4, OURO) + el(0, 4, 8, 3, OUROE) + el(0, 0, 8, 3, '#fff')) + l('M9-36 2-30', '#e9dcc0', 1.600);
const choc = () => l('M-13-63H13', '#cfd6e6', 3) + [-10, -5, 0, 5, 10].map(x => c(x, -63, 2.400, OURO)).join('');
BL.bateria = o => {
  const w = 300, base = { c1: o.c1, c2: o.c2, r: 'camisa', ch: o.ch ? chapPeca(o.ch, 0.34) : chapeu.panama(BRANCO, o.c2) };
  const id = novoId(), d = `<defs><g id="${id}a">${gente(Object.assign({}, base, { p: PELES[0], b: 'f' }))}${surdo(o.c1, o.c2)}</g><g id="${id}b">${gente(Object.assign({}, base, { p: PELES[4], b: 'f', cb: CAB[1] }))}${tambor()}</g><g id="${id}c">${gente(Object.assign({}, base, { p: PELES[1], b: 'v' }))}${choc()}</g></defs>`;
  const fila = (k, n, x0, dx, y, s) => Array.from({ length: n }, (_, i) => usa(id + k[i % k.length], x0 + i * dx, y, s)).join('');
  const eu = o.eu && !o.eu.rainha ? destaque(150, 0, { c1: o.c1, c2: o.c2, r: 'camisa', b: 'f' }, o.eu, 1.12) + g('translate(150,0) scale(1.12)', surdo(o.c1, o.c2)) : '';
  return { w, c: [
    cam(w, 92, d + fila('cbc', 7, 40, 37, 0, 0.92), 'b', 0, 32),
    cam(w, 88, fila('bcb', 7, 28, 40, 0, 0.96), 'a', 0, 17),
    cam(w, eu ? 124 : 84, sombra(w / 2, 136) + fila('aba', 7, 32, 39.300, 0, 1).replace(eu ? new RegExp(`<use href="#${id}b" transform="translate\\(149.900,0\\)"/>`) : /$^/, '') + eu, 'b')
  ] };
};
// a rainha/madrinha e o mestre, na frente da bateria
BL.rainha = o => {
  const w = 128, eu = o.eu;
  const R = { c1: o.c1, c2: o.c2, r: eu && eu.g === 'm' ? 'curta' : 'penas', b: 't', pl: 13, ab: 190, ra: 24, pc1: o.c2, pc2: OURO, sa: 1 };
  return { w, c: [cam(w, 138, sombra(62, 26) + (eu && eu.av ? destaque(62, 0, R, eu, 1.2) : g('translate(62,0) scale(1.2)', gente(Object.assign(R, { p: PELES[0], ch: chapeu.penacho(o.c1, OURO) })))), 'c')] };
};
BL.passistas = o => {
  const w = 236, id = novoId();
  const mu = i => gente({ p: PELES[[0, 3, 4][i]], c1: o.c1, c2: o.c2, r: 'penas', b: i % 2 ? 'v' : 't', pl: 9, ab: 170, ra: 17, pc1: o.c1, pc2: o.c2, sa: i % 2, cb: CAB[0], ch: chapeu.penacho(o.c2, BRANCO) });
  const ho = gente({ p: PELES[1], c1: BRANCO, c2: o.c1, r: 'terno', b: 't', ch: chapeu.panama(BRANCO, o.c1) });
  const meu = o.eu ? destaque(118, 0, o.eu.g === 'm' ? { c1: BRANCO, c2: o.c1, r: 'terno', b: 't', chE: '' } : { c1: o.c1, c2: o.c2, r: 'penas', b: 't', pl: 11, ab: 180, ra: 20, pc1: OURO, pc2: o.c2, sa: 1 }, o.eu, 1.15) : '';
  return { w, c: [
    cam(w, 100, `<defs><g id="${id}0">${mu(0)}</g><g id="${id}1">${ho}</g><g id="${id}2">${mu(2)}</g></defs>` + usa(id + 1, 74, 0, 0.95) + usa(id + 2, 160, 0, 0.95), 'c2', 0, 14),
    cam(w, 130, sombra(118, 100) + usa(id + 0, 34, 0) + (o.eu ? meu : usa(id + 2, 118, 0)) + usa(id + 0, 202, 0), 'c')
  ] };
};
BL.velha = o => {
  const w = 236, id = novoId();
  const F = (i) => gente({ p: PELES[[0, 2, 1][i]], c1: o.c1, c2: o.c2, r: 'longa', b: i % 2 ? 'a' : 't', ch: chapeu.coque(), cb: 0 }), M = i => gente({ p: PELES[[1, 0, 3][i]], c1: BRANCO, c2: o.c1, r: 'terno', b: i % 2 ? 't' : 'b', ch: chapeu.panama(o.c1, BRANCO), cb: '#d9d6e2' });
  const me = o.eu;
  return { w, c: [
    cam(w, 84, `<defs><g id="${id}0">${F(0)}</g><g id="${id}1">${M(1)}</g><g id="${id}2">${F(2)}</g><g id="${id}3">${M(0)}</g></defs>` + usa(id + 3, 62, 0, 0.95) + usa(id + 2, 118, 0, 0.95) + usa(id + 1, 174, 0, 0.95), 'd', 0, 14),
    cam(w, 108, sombra(118, 100) + usa(id + 0, 34, 0) + (me ? destaque(118, 0, { c1: me.g === 'm' ? BRANCO : o.c1, c2: me.g === 'm' ? o.c1 : o.c2, r: me.g === 'm' ? 'terno' : 'longa', b: 't' }, me, 1.14) : usa(id + 1, 118, 0)) + usa(id + 2, 202, 0), 'd2')
  ] };
};
// alegoria. o = { peca, c1, c2, nome (letreiro), eu, tags: {serra, fita, apagao, empurra} , gente: 0 sem composições }
BL.carro = o => {
  const w = 262, T = o.tags || {}, c1 = o.c1, c2 = o.c2, base = `M8-42Q10-58 28-58H234Q252-58 254-42L246-7H16Z`;
  const arco = Array.from({ length: 12 }, (_, i) => `M${14 + i * 19.500}-41q9.750 17 19.500 0`).join('');
  const leque = (x, a) => g(`translate(${x},-54)`, pluma(9, 150, 27, c1 === '#ffffff' ? c2 : cla(c1), c2, 0, 6.500));
  let corpo = sombra(131, 122, 0) + leque(38) + leque(224) + p(base, c1) + p('M8-42Q10-58 28-58H234Q252-58 254-42Z', c2) + l(arco, c2, 4) + l(arco, OURO, 1.400) + l('M9-42H253', OURO, 3) + l('M17-8H245', esc1(c1), 4);
  corpo += r(56, -92, 150, 35, c1, 10) + l('M60-86H202', OURO, 2.400) + Array.from({ length: 7 }, (_, i) => p(`M${70 + i * 20.500}-79l7 8-7 8-7-8Z`, c2)).join('') + r(84, -108, 94, 18, c2, 8) + l('M88-104H174', OURO, 2);
  if (o.nome) { const t = String(o.nome).slice(0, 26), fs = Math.min(15, 250 / Math.max(10, t.length) * 1.050); corpo += r(131 - 78, -39, 156, 24, '#171427', 6) + r(131 - 78, -39, 156, 24, 'none', 6, ` stroke="${OURO}" stroke-width="2"`) + tx(131, -39 + 12 + fs * 0.360, t, n1(fs), '#ffe58f'); }
  if (T.fita) corpo += [[70, -72, -18], [178, -84, 24], [120, -52, 6], [214, -30, -30]].map(([x, y, a]) => g(`translate(${x},${y}) rotate(${a})`, r(-15, -4, 30, 8, '#c9cfe2', 1) + l('M-12-1H12M-12 2H12', '#9aa4bf', 0.800))).join('');
  const luz = Array.from({ length: 15 }, (_, i) => c(24 + i * 15.300, -50, 2.500, i % 2 ? '#fff3b0' : BRANCO)).join('') + Array.from({ length: 6 }, (_, i) => c(92 + i * 16, -98, 2.200, '#fff3b0')).join('');
  const comp = (x, i) => g(`translate(${x},-57) scale(.8)`, gente({ p: PELES[i ? 1 : 3], c1: c2, c2: c1, r: 'longa', b: i ? 't' : 'v', pl: 9, ab: 170, ra: 19, pc1: BRANCO, pc2: c1, ch: chapeu.penacho(c1, OURO) }));
  const esc = o.alto ? 1.850 : 1.700, es = peca(o.peca);
  const id = novoId();
  const estatua = T.serra // o carro não passou no portão: metade de cima viaja do lado
    ? `<defs><clipPath id="${id}"><rect x="-40" y="-32" width="80" height="40"/></clipPath></defs>` + g(`translate(131,-106) scale(${esc})`, `<g clip-path="url(#${id})">${es}</g>` + l('M-24-32H24', '#fff3d0', 1.500, ' stroke-dasharray="3 3"'))
    : g(`translate(131,-106) scale(${esc})`, es);
  const C = [cam(w, 150, corpo)];
  if (!T.apagao) C.push(cam(w, 110, luz, 'luz'));
  C.push(cam(w, 232, estatua, T.serra ? '' : 'g'));
  C.push(cam(w, 150, (o.gente === 0 ? '' : comp(38, 0) + comp(224, 1)) + (T.apagao ? [34, 80, 131, 180, 228].map(x => c(x, -66, 4, '#fff') + c(x, -66, 11, '#fff', ' opacity=".25"')).join('') : ''), 'b'));
  if (o.eu) C.push(cam(w, 262, (o.eu.trono ? '' : '') + destaque(o.eu.x || 86, -91, { c1: OURO, c2: c1, r: o.eu.g === 'm' ? 'terno' : 'longa', b: 't', pl: 9, ab: 170, ra: 18, pc1: c2, pc2: BRANCO }, o.eu, o.eu.trono ? 1.42 : 0.92), 'a'));
  let W = w;
  if (T.serra) { const id2 = novoId(); C.push(cam(112, 150, `<defs><clipPath id="${id2}"><rect x="-40" y="-70" width="80" height="38"/></clipPath></defs>` + sombra(56, 44) + g('translate(56,24) scale(1.45)', `<g clip-path="url(#${id2})">${es}</g>`) + g('translate(20,0)', gente({ p: PELES[2], c1, c2, r: 'camisa', b: 'v', ch: chapeu.bone(c2) })) + g('translate(94,0)', gente({ p: PELES[0], c1, c2, r: 'camisa', b: 'v', ch: chapeu.bone(c2) })), 'a', w - 6)); W += 104; }
  if (T.empurra) { const a = trio({ c1, c2, r: 'camisa', b: 'a', ch: chapeu.bone(c2) }); C.push(cam(120, 84, a.d + usa(a.id + 0, 18, 0) + usa(a.id + 1, 44, 0) + usa(a.id + 2, 70, 0) + usa(a.id + 0, 96, 0), 'b', W - 12)); W += 100; }
  return { w: W, c: C };
};
BL.som = o => {
  const w = 218, eu = o.eu;
  const caix = (x, y) => r(x, y, 26, 30, '#26222f', 3) + c(x + 13, y + 10, 6.500, '#4a4560') + c(x + 13, y + 10, 2.600, '#8f88a8') + c(x + 13, y + 23, 4, '#4a4560');
  const corpo = sombra(108, 98) + r(12, -52, 192, 42, o.c1, 7) + r(12, -52, 192, 7, OURO, 3) + tx(108, -24, o.nome || 'CARRO DE SOM', 14, BRANCO) + c(48, -7, 9, '#171427') + c(48, -7, 4, '#aab') + c(168, -7, 9, '#171427') + c(168, -7, 4, '#aab') + caix(16, -82) + caix(16, -112) + caix(174, -82) + caix(174, -112);
  const mic = l('M8-44 9-50', PELES[1], 4) + g('translate(9,-49) rotate(-20) scale(.24)', peca('microfone'));
  const cavaco = g('translate(0,-22) rotate(-58) scale(.52)', peca('violao'));
  const cant = eu ? destaque(108, -52, { c1: BRANCO, c2: o.c1, r: eu.g === 'f' ? 'longa' : 'terno', b: 't', mao: '' }, eu, 1.050) : g('translate(108,-52)', gente({ p: PELES[1], c1: BRANCO, c2: o.c1, r: 'terno', b: 't', ch: chapeu.panama(BRANCO, o.c1) }) + mic);
  return { w, c: [cam(w, 122, corpo), cam(w, 150, g('translate(68,-52) scale(.92)', gente({ p: PELES[0], c1: o.c2, c2: BRANCO, r: 'terno', b: 'f', ch: chapeu.panama(BRANCO, o.c2) }) + cavaco) + g('translate(150,-52) scale(.92)', gente({ p: PELES[4], c1: o.c2, c2: BRANCO, r: 'longa', b: 'v' })) + cant, 'a')] };
};
BL.mirins = o => {
  const w = 214, a = trio({ c1: o.c1, c2: o.c2, r: 'curta', b: 'v', ch: chapPeca(o.peca, 0.5) });
  return { w, c: [cam(w, 78, a.d + [44, 82, 120, 158].map((x, i) => usa(a.id + (i + 1) % 3, x, 0, 0.66)).join(''), 'c2', 0, 12), cam(w, o.eu ? 106 : 74, sombra(106, 90) + [26, 66, 106, 146, 186].map((x, i) => (o.eu && i === 2 ? '' : usa(a.id + i % 3, x, 0, 0.7))).join('') + (o.eu ? destaque(106, 0, { c1: o.c1, c2: o.c2, r: 'curta', b: 'v', pl: 7, pc1: OURO, pc2: o.c2 }, o.eu, 0.860) : ''), 'c')] };
};
// ala da saudade: roupa branca, uma vela na mão, sem plumas
BL.saudade = o => {
  const w = 214, a = trio({ c1: '#f4f2fa', c2: '#dcd7ea', r: 'longa', b: 'f', mao: g('translate(0,-26) scale(.3)', peca('vela')) });
  return { w, c: [cam(w, 82, a.d + usa(a.id + 1, 52, 0, 0.95) + usa(a.id + 2, 106, 0, 0.95) + usa(a.id + 0, 160, 0, 0.95), 'd', 0, 14), cam(w, 78, sombra(106, 90) + usa(a.id + 0, 28, 0) + usa(a.id + 1, 80, 0) + usa(a.id + 2, 132, 0) + usa(a.id + 0, 184, 0), 'd2')] };
};
// bichos e intrusos na pista
BL.bicho = o => ({ w: 86, c: [cam(86, 74, sombra(43, 22) + g('translate(43,0) scale(.95)', peca(o.peca || 'cachorro')), 'c')] });
// gente conhecida na arquibancada vira medalhão com placa: { av, n }
BL.camarote = o => {
  const L = (o.l || []).slice(0, 4), w = 40 + L.length * 54;
  return { w, c: [cam(w, 118, r(6, -56, w - 12, 57, '#3a3166', 8) + r(6, -56, w - 12, 8, OURO, 4) + tx(w / 2, -20, o.t || 'CAMAROTE DA FAMÍLIA', Math.min(13, w / 14), '#ffe58f') + L.map((x, i) => g(`translate(${47 + i * 54},-14) scale(1.350)`, rosto(x.av, 27, 1) || c(0, -52, 9, PELES[2]))).join('') + r(6, -56, w - 12, 8, OURO, 4), 'd')] };
};

// ======================================================================
// CENÁRIO
// ======================================================================
const CEU = {
  noite: ['#241c52', '#4a2f7c', '#7a3f8c'], tarde: ['#5a3b8e', '#d0587e', '#ffb072'], manha: ['#5b7fd6', '#f2a48c', '#ffe0a3'], chuva: ['#1d2140', '#353a63', '#565c86']
};
A.cenario = (k = 'noite', w = 520, h = 330) => {
  const C = CEU[k] || CEU.noite, id = novoId(), cor = ['#ff7b6e', '#ffc83d', '#58c9bd', '#7f9dff', '#f59bc0', '#fff', '#b79af0'];
  // público: uma telha de 130×54 repetida
  const pessoa = (x, y, i) => { const b = i % 3 === 0; return (b ? l(`M${x - 5} ${y + 3}L${x - 9} ${y - 9}M${x + 5} ${y + 3}L${x + 9} ${y - 9}`, PELES[i % 6], 2.600) : '') + p(`M${x - 8} ${y + 17}Q${x - 8} ${y + 4} ${x} ${y + 4}T${x + 8} ${y + 17}Z`, cor[(i * 5) % 7]) + c(x, y, 5, PELES[(i * 3 + 1) % 6]); };
  const telha = [0, 1, 2].map(li => Array.from({ length: 7 }, (_, i) => pessoa(9 + i * 18.600 + (li % 2) * 9.300, 12 + li * 17, i + li * 5)).join('')).join('');
  const est = k === 'noite' ? Array.from({ length: 16 }, (_, i) => c((i * 97) % w, 10 + (i * 53) % 90, i % 3 ? 1 : 1.700, '#fff', ' opacity=".7"')).join('') : '';
  const astro = k === 'manha' ? c(w * 0.780, 104, 26, '#fff0c2') : k === 'noite' ? c(w * 0.860, 40, 15, '#ffeeb8') + c(w * 0.860 - 6, 36, 13, C[0]) : '';
  return {
    fundo: `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset=".6" stop-color="${C[1]}"/><stop offset="1" stop-color="${C[2]}"/></linearGradient><pattern id="${id}p" width="130.200" height="54" patternUnits="userSpaceOnUse" y="${h - 176}">${telha}</pattern></defs>`
      + r(0, 0, w, h, `url(#${id}s)`) + est + astro + r(0, h - 184, w, 74, '#1d1838', 0, ' opacity=".72"') + r(0, h - 176, w, 54, `url(#${id}p)`, 0, ` opacity="${k === 'manha' ? 0.9 : 0.62}"`) + r(0, h - 122, w, 12, '#171130') + Array.from({ length: Math.ceil(w / 60) }, (_, i) => r(8 + i * 60, h - 119, 44, 6, cor[i % 5], 3, ' opacity=".8"')).join('')
      + r(0, h - 110, w, 110, k === 'manha' ? '#a99bb8' : '#6a5f8c') + r(0, h - 110, w, 10, '#0d0a1c', 0, ' opacity=".18"') + r(0, h - 18, w, 5, '#fff', 0, ' opacity=".5"') + '</svg>',
    papel: (() => { let s = ''; for (let i = 0; i < 34; i++) s += r((i * 67) % 260, (i * 41) % 330, 4.500, 7, cor[i % 7], 1.200, ` transform="rotate(${(i * 47) % 180} ${(i * 67) % 260} ${(i * 41) % 330})"`); return s; })(),
    pingo: (() => { let s = ''; for (let i = 0; i < 40; i++) { const x = (i * 71) % 260, y = (i * 43) % 330; s += `M${x} ${y}l-3 13`; } return l(s, '#cfe0ff', 1.500, ' opacity=".6"'); })()
  };
};
// a fita inteira do desfile: lista de blocos já prontos
A.fita = bs => { let x = 0; const at = []; const h = bs.map(b => { const gap = b.gap == null ? 26 : b.gap; const s = `<div class="cv-b" style="left:${n1(x)}px;width:${n1(b.w)}px">${b.c.join('')}</div>`; at.push([x, b.w]); x += b.w + gap; return s; }).join(''); return { h, w: x, at }; };

if (B.css) B.css(`
.cv-pav{display:block;border-radius:4px;box-shadow:0 3px 0 rgba(30,27,46,.25)}
.cv-cena{position:relative;overflow:hidden;contain:paint;background:#241c52;touch-action:pan-y}
.cv-cena>.cv-fundo,.cv-cena>.cv-fundo svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.cv-faixa{position:absolute;left:0;bottom:12px;height:260px;will-change:transform}
.cv-b{position:absolute;bottom:0;height:260px}
.cv-l{position:absolute;will-change:transform;transform-origin:50% 100%}
.cv-l svg{display:block;overflow:visible}
.cv-l.cv-pano svg{overflow:hidden}
.cv-a{animation:cvA .62s ease-in-out infinite alternate}
.cv-b2,.cv-l.cv-b{animation:cvA .62s ease-in-out -.62s infinite alternate}
.cv-l.cv-b{height:auto}
.cv-c{animation:cvC .44s ease-in-out infinite alternate}
.cv-c2{animation:cvC .44s ease-in-out -.44s infinite alternate}
.cv-d{animation:cvA 1.1s ease-in-out infinite alternate}
.cv-d2{animation:cvA 1.1s ease-in-out -1.1s infinite alternate}
.cv-g{animation:cvG 1.7s ease-in-out infinite alternate}
.cv-r1{animation:cvR 1s ease-in-out infinite alternate}
.cv-r2{animation:cvR 1s ease-in-out -1s infinite alternate}
.cv-luz{animation:cvL .8s steps(2,jump-none) infinite}
.cv-pano{transform-origin:0 50%!important;animation:cvP 1.15s ease-in-out infinite alternate}
.cv-chuva,.cv-papel{position:absolute;left:0;right:0;top:-330px;bottom:0;pointer-events:none;will-change:transform}
.cv-papel{animation:cvQ 7s linear infinite}
.cv-chuva{animation:cvQ .9s linear infinite}
.cv-feixe{position:absolute;bottom:38%;width:70px;height:260px;background:linear-gradient(to top,rgba(255,240,190,.32),rgba(255,240,190,0));clip-path:polygon(44% 100%,56% 100%,100% 0,0 0);transform-origin:50% 100%;animation:cvF 5s ease-in-out infinite alternate;pointer-events:none}
.cv-feixe+.cv-feixe{animation-duration:6.4s;animation-direction:alternate-reverse}
@keyframes cvA{to{transform:translate3d(0,-5px,0)}}
@keyframes cvC{from{transform:rotate(-2.4deg)}to{transform:translate3d(0,-6px,0) rotate(2.4deg)}}
@keyframes cvG{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}
@keyframes cvR{from{transform:rotate(-2deg) scaleX(.97)}to{transform:rotate(2deg) scaleX(1.03)}}
@keyframes cvL{from{opacity:1}to{opacity:.35}}
@keyframes cvP{from{transform:skewY(-5deg) scaleX(.94)}to{transform:skewY(5deg) scaleX(1.02)}}
@keyframes cvQ{to{transform:translate3d(0,330px,0)}}
@keyframes cvF{from{transform:rotate(-26deg)}to{transform:rotate(22deg)}}
.cv-cena.pausa *{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){.cv-cena *{animation:none!important}}
`);
})();
