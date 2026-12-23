/* BoboLife — o prédio em corte: o desenho (prefixo ap_). CARREGAR DEPOIS de bairro_arte.js e ANTES de js/sys/predio.js.
   Só desenha: recebe um descritor e devolve texto SVG de 360 x 384. Usa os traços da rua (bairro_arte.js) e da paisagem (paisagem_arte.js).
   d = { y ano, sd semente, n letreiro, f número do andar de cima, cor, nova 1 pintura nova, c: [10 janelas, de cima para baixo, esquerda e direita],
         po: { p pessoa, tot 1 totem }, el: { q 1 quebrado, nv 1 novo, r andar onde está }, g: { k guerra, a, b janelas }, ob 1 andaime, te 'horta'|'piscina', cam, vaga }
   janela = { k 'm' morador | 'e' você | 'v' vazio | 'x' quem ninguém viu, n número, m mania, p pessoa (NPC simples), on luz acesa, si 1 prancheta } */
'use strict';
(function () {
const B = window.B, VA = B.sys.paisagemArte, BA = B.sys.bairroArte;
if (!VA || !BA || !BA.int) return;
const RP = B.sys.predioArte = {};
const { G, S, P, C, Q, n, f, sorte, mix, esc, cla, gato } = VA.int, { letra, painel, parab, gente, carroF, drone } = BA.int;
const W = RP.W = 360, H = RP.H = 384, Y0 = 46, AN = 52, LW = 136, XL = [22, 202], RD = ' stroke-linecap="round"', TR = Y0 + 5 * AN, CH = TR + 54;
RP.sala = i => ({ x: XL[i % 2], y: Y0 + (i >> 1) * AN, w: LW, h: AN });
const PAR = ['#ffe7b8', '#ffdcc4', '#e8efc8', '#d9ecf2', '#f3dcec', '#efe3cf', '#dfe0f5'], FAC = ['#c98a6b', '#8fa7b8', '#b9a27f', '#a78bb0', '#7fa593', '#c4a25e'];
const caixa = (x, w, h, c = '#cf9a5c', b = 0) => Q(x, b - h, w, h, c, 1) + S(`M${n(x + w / 2)} ${b - h}v${n(h)}`, esc(c, 0.18), 1.6) + Q(x + 2, b - h + 2, 5, 3, '#fff6e0');
const vasoP = (x, h, c = '#4f9a5c') => P(`M${x - 5} -8h10l-1.600 8h-6.800z`, '#c56a45') + S(`M${x} -8v-${h}M${x} -${n(h * 0.6 + 8)}l-6 -5M${x} -${n(h * 0.5 + 8)}l6 -6M${x} -${n(h * 0.9 + 8)}l-5 -4M${x} -${n(h * 0.85 + 8)}l5 -5`, c, 2.2, RD);
const sofa = (x, c) => Q(x, -15, 34, 12, c, 3) + Q(x - 3, -11, 7, 9, esc(c, 0.12), 2) + Q(x + 30, -11, 7, 9, esc(c, 0.12), 2) + S(`M${x + 1} -1.500v1.500M${x + 33} -1.500v1.500`, '#4a3a30', 2);
const quadroP = (x, y, c) => Q(x, y, 13, 10, '#8a6a4a', 1) + Q(x + 1.6, y + 1.6, 9.8, 6.8, c);
// o que cada mania põe na sala: [desenho atrás da pessoa, onde ela fica, pose, desenho na frente]
const MO = {
  fof: [() => Q(8, -36, 19, 36, '#8a5a3c', 1) + C(17.5, -23, 2.6, '#ffe08a') + C(17.5, -23, 1.1, '#2b2130') + C(24, -16, 1.2, '#ffe08a') + sofa(88, '#c46f8f'), 40, '', ''],
  mus: [() => S('M28 0v-14M58 0v-14', '#4a4258', 2) + Q(22, -19, 42, 6, '#2b2f3f', 1) + Q(24, -17.500, 38, 3, '#ffffff') + S('M28 -17.500v2M33 -17.500v2M40 -17.500v2M45 -17.500v2M50 -17.500v2M57 -17.500v2', '#2b2f3f', 1.4) + '<text x="30" y="-25" font-size="11" fill="#7a5a9a">♪</text><text x="50" y="-30" font-size="8" fill="#7a5a9a">♫</text>' + quadroP(104, -36, '#8fb3e8'), 78, '', ''],
  fur: [() => [[14, -34], [22, -28], [30, -36], [40, -30], [20, -20], [34, -22], [48, -35], [46, -23], [12, -25]].map(p => C(p[0], p[1], 1.5, '#7a6a58')).join('') + S('M92 0l5 -31M112 0l-5 -31M95 -10h14M96 -20h12', '#c99257', 2, RD), 62, '', () => S('M72 -19h8M80 -19l6 0', '#3a4258', 2.4, RD) + Q(68, -22, 8, 6, '#e8a520', 1)],
  pla: [() => [12, 27, 98, 112, 126].map((x, i) => vasoP(x, 10 + (i * 7) % 13, i % 2 ? '#5fae67' : '#3f8a50')).join('') + S('M18 -44v8M58 -44v6M104 -44v9', '#8a7a66', 1) + C(18, -33, 5, '#5fae67') + C(58, -35, 4.6, '#4f9a5c') + C(104, -32, 5, '#6fb46a'), 62, '', () => P('M72 -20h7v6h-7z', '#5bc0eb') + S('M79 -16l5 -3M85 -18l1 5M88 -17l1 5', '#5bc0eb', 1.4, RD)],
  reg: [() => Q(94, -38, 32, 38, '#8a5a3c', 1) + S('M96 -26h28M96 -14h28', '#6b4430', 1.4) + [97, 102, 107, 112, 117].map((x, i) => Q(x, -36, 4, 9, ['#c4473e', '#3f6fa8', '#2f7a55'][i % 3]) + Q(x + 1, -24, 4, 9, ['#3f6fa8', '#c9a13f', '#c4473e'][i % 3])).join('') + S('M10 -1.500h60', '#ffd23f', 2.4) + S('M20 -3v3M30 -3v3M40 -3v3M50 -3v3M60 -3v3', '#5a4a10', 0.9), 78, '', () => Q(69, -24, 9, 7, '#c4473e', 0.8) + S('M70.500 -22h5', '#fff', 0.8)],
  gat: [() => sofa(76, '#6f9fb5') + G(20, 0, gato('#3a3a44'), 1) + G(38, 0, gato('#e09a4a'), 1) + G(90, -15, gato('#d8d2c6'), 0.9) + G(118, -15, gato('#3a3a44'), 0.9) + Q(14, -36, 16, 2, '#a8784a') + G(22, -36, gato('#8a7f76'), 0.8), 58, '', ''],
  coz: [() => Q(10, -18, 44, 18, '#e9eef2', 1) + S('M10 -9h44M32 -18v18', '#b9c4cc', 1) + Q(18, -26, 14, 8, '#c4473e', 1) + Q(38, -24, 10, 6, '#7f8a96', 1) + S('M23 -29q-3 -4 0 -7t0 -6M29 -29q3 -4 0 -7M43 -27q-2 -4 0 -7', '#ffffff', 1.5, RD) + S('M92 -30h34', '#a8784a', 2) + [96, 104, 112, 120].map(x => C(x, -25, 2.6, '#fff6e0') + S(`M${x} -30v3`, '#a8784a', 0.8)).join(''), 68, '', ''],
  luz: [() => Q(100, -14, 24, 14, '#a8784a', 1) + Q(110, -22, 3.500, 8, '#fff6e0') + P('M111.800 -28q3.500 4 0 6q-3.500 -2 0 -6z', '#ffb03a') + C(112, -24, 13, '#ffd86a').replace('/>', ' opacity=".28"/>') + Q(14, -26, 6, 9, '#ffffff', 1) + Q(16, -23, 2, 3.500, '#8a8f99'), 72, 'senta', ''],
  ins: [() => sofa(66, '#5a6a9a') + Q(12, -26, 26, 17, '#23262f', 1) + Q(14, -24, 22, 13, '#8fdcf2') + S('M18 -9h14', '#23262f', 2) + P('M36 -24L62 -34V-4L36 -11z', '#8fdcf2', ' opacity=".22"') + C(118, -34, 6, '#fff6e0') + S('M118 -38v4l3 2', '#4a4258', 1.2, RD), 84, 'senta', ''],
  est: [() => P('M34 0l4 -4h38l4 4z', '#3a4258') + S('M74 -4l6 -24h-9', '#5b6472', 2.4, RD) + quadroP(100, -36, '#6fd0a8') + Q(104, -12, 6, 12, '#5bc0eb', 1), 54, 'oi', () => S('M30 -26h-9M32 -18h-7M30 -10h-8', '#8a7a66', 1.3, RD)],
  cai: [() => caixa(6, 20, 15) + caixa(27, 17, 19, '#d8a868') + caixa(8, 16, 12, '#c08a50', -15) + caixa(92, 21, 21) + caixa(96, 14, 13, '#d8a868', -21) + caixa(114, 17, 14, '#c08a50') + caixa(114, 15, 12, '#cf9a5c', -14), 68, '', () => caixa(73, 11, 9, '#e0b070')],
  bin: [() => Q(96, -38, 30, 26, '#ffffff', 1) + Q(98, -36, 26, 22, '#33457a') + S('M111 -36v22', '#ffffff', 1.4) + C(118, -31, 2.4, '#fff1b8') + Q(12, -16, 26, 3, '#a8784a') + S('M15 -13v13M35 -13v13', '#8a5a3c', 2) + Q(18, -21, 13, 5, '#2f5a45', 0.6), 72, '', () => S('M75 -31h9', '#23262f', 3.4, RD) + C(85, -31, 2.4, '#4a5160')],
  cof: [() => Q(10, -38, 22, 38, '#7a5a44', 1) + [-32, -25, -18, -11].map(y => Q(27, y, 6, 4, '#c9cfd8', 0.8)).join('') + S('M34 -15l10 4l10 -3', '#c9cfd8', 1.2, ' stroke-dasharray="2 1.500"') + Q(98, -20, 22, 20, '#5b6472', 2) + C(109, -10, 4.4, '#c9cfd8') + C(109, -10, 1.4, '#3a4258'), 68, '', ''],
  mov: [() => sofa(24, '#c9723f') + S('M14 -2h-8M68 -2h8M62 -20q10 -12 22 -6', '#8a7a66', 1.4, RD) + P('M86 -29l1 6l-6 -2z', '#8a7a66') + G(112, -2, '<g transform="rotate(-14)">' + Q(-9, -28, 19, 28, '#8a5a3c', 1) + S('M.500 -28v28', '#6b4430', 1) + '</g>'), 80, '', '']
};
const casaEu = () => sofa(84, '#ff7a5c') + Q(12, -30, 24, 16, '#23262f', 1) + Q(14, -28, 20, 12, '#5bc0eb') + Q(10, -12, 28, 12, '#a8784a', 1) + quadroP(62, -38, '#ffd86a') + S('M112 0v-26', '#8a7a66', 1.6) + P('M104 -26l4 -9h8l4 9z', '#ffb627');
const sala = (l, i, d) => {
  const R = sorte(d.sd * 13 + i * 7), on = l.on, c = on ? PAR[Math.floor(R() * PAR.length)] : '#2b3152', { x, y } = RP.sala(i), b = y + AN - 5; let s = Q(x, y, LW, AN - 5, c), o = '';
  if (l.k === 'v') s += P(`M${x + 50} ${b}v-30h26v30z`, '#232845') + S(`M${x + 18} ${y + 14}h22M${x + 100} ${y + 20}l12 -4`, '#3a4166', 1.6, RD);
  else if (l.k === 'x') { o = Q(8, -36, 46, 32, '#fff3cf', 1) + S('M8 -36h46', '#8a7a66', 2) + [10, 17, 24, 32, 40, 48].map(k => S(`M${k} -35v30`, '#e6cf9a', 2.4)).join('') + P('M36 -5q-1 -17 4 -19q-2 -7 4 -7t4 7q5 2 4 19z', '#8a6f4a', ' opacity=".55"'); s = Q(x, y, LW, AN - 5, on ? '#ffe7b8' : '#2b3152') + G(x + 38, b, on ? o : Q(8, -36, 46, 32, '#363d66', 1)); }
  else {
    const M = l.k === 'e' ? [casaEu, 58, 'oi', ''] : MO[l.m] || MO.fof;
    s += Q(x, b - 3, LW, 3, on ? esc(c, 0.2) : '#232845') + G(x, b - 1, (on ? '' : '<g opacity=".34">') + M[0]() + (on ? '' : '</g>'));
    if (on && l.p) s += gente(l.p, l.p.age, x + M[1], b, M[2], 0.98) + (typeof M[3] === 'function' ? G(x, b - 1, M[3]()) : '');
    if (!on) s += `<text x="${x + 62}" y="${y + 26}" font-size="13" font-weight="700" fill="#8f9bd0" font-family="Fredoka,Nunito,sans-serif">z z</text>`;
    if (l.si) s += G(x + LW - 15, b - 28, Q(-6, -8, 12, 16, '#a8784a', 1) + Q(-4.6, -5.500, 9.200, 12, '#ffffff') + Q(-2.500, -9.500, 5, 3, '#8a8f99', 0.6) + S('M-3 -2h6M-3 1h6M-3 4h4', '#8fa0bd', 0.9));
  }
  if (l.k === 'e') s += S(`M${x + 1.5} ${y + 1.5}h${LW - 3}v${AN - 8}h-${LW - 3}z`, '#ff5a4e', 3, ' stroke-linejoin="round"');
  return s;
};
const placaN = (x, y, t, on) => Q(x, y, 7 + String(t).length * 6.1, 13, on ? '#ff5a4e' : '#23263f', 3).replace('/>', ` opacity="${on ? 1 : 0.72}"/>`) + letra(x + (7 + String(t).length * 6.1) / 2, y + 6.8, t, 10.5, 40, '#ffffff');

RP.svg = d => {
  const y = d.y, R = sorte(d.sd || 1), tq = {}, fc = d.nova ? mix(FAC[d.cor % 6], '#ffffff', 0.34) : FAC[d.cor % 6], bai = d.f - 4; let s = '';
  // noite, cidade e lua
  s += Q(0, 0, W, H, '#2a3566') + Q(0, 0, W, 90, '#232c58') + C(330, 22, 9, '#fff1c9') + C(326, 20, 8, '#232c58');
  for (let i = 0; i < 16; i++) s += C(R() * W, 4 + R() * 38, 0.8, '#ffffff');
  for (const [x0, x1] of [[0, 14], [346, 360]]) for (let k = 0; k < 2; k++) { const h = 90 + R() * 150, x = x0 + k * 8 - 3; s += Q(x, CH - h, 12, h, '#1f274d'); for (let q = 0; q < 5; q++) s += Q(x + 3 + (q % 2) * 4, CH - h + 10 + q * 17, 2.4, 3.4, R() < 0.6 ? '#ffd86a' : '#39437a'); }
  if (y >= 2050) s += drone(56, 20);
  s += Q(10, Y0 - 5, 340, 6, esc(fc, 0.28), 1) + Q(12, Y0 - 12, 3, 8, esc(fc, 0.2)) + Q(345, Y0 - 12, 3, 8, esc(fc, 0.2)) + S(`M14 ${Y0 - 11}h332`, esc(fc, 0.2), 1.6);
  s += Q(160, 14, 40, 28, esc(fc, 0.12), 1) + Q(157, 11, 46, 4, esc(fc, 0.3), 1) + letra(180, 27, 'ÁGUA', 9, 30, cla(fc, 0.55));
  if (y < 2062) s += parab(228, Y0 - 5) + S(`M246 ${Y0 - 5}v-26M240 ${Y0 - 28}h12M242 ${Y0 - 23}h8`, '#8d96b8', 1.3);
  if (y >= 2040) s += painel(268, Y0 - 6, 1.1) + painel(294, Y0 - 6, 1.1);
  if (d.te === 'horta') { s += Q(34, Y0 - 13, 96, 8, '#8a5a3c', 1); for (let i = 0; i < 9; i++) s += S(`M${40 + i * 11} ${Y0 - 13}v-${8 + (i * 5) % 7}M${40 + i * 11} ${Y0 - 16}l-3 -3M${40 + i * 11} ${Y0 - 17}l3 -3`, '#5fae67', 1.8, RD) + f(i % 2 === 0, C(43 + i * 11, Y0 - 17, 2.3, '#e4574a')); }
  if (d.te === 'piscina') s += Q(40, Y0 - 17, 82, 12, '#ff7a5c', 6) + Q(43, Y0 - 17, 76, 6, '#8fdcf2', 3) + G(96, Y0 - 15, P('M-6 -2q0 4 6 4t6 -5l-3 1q-2 -1 -4 0v-3q0 -3 -3 -3t-2 6z', '#ffd23f')) + S(`M132 ${Y0 - 5}v-24`, '#c9cfd8', 1.6) + P(`M118 ${Y0 - 27}q14 -11 28 0z`, '#ffc72e');
  if (d.te) tq.te = { x: 30, y: 8, w: 104, h: 36 };
  s += Q(14, Y0, 332, 5 * AN, fc) + Q(14, Y0, 5, 5 * AN, esc(fc, 0.12)) + Q(341, Y0, 5, 5 * AN, esc(fc, 0.12));
  d.c.forEach((l, i) => { s += sala(l, i, d); });
  // poço do elevador
  s += Q(162, Y0, 36, TR - Y0 + 54, '#1c2140'); for (let r = 0; r < 5; r++) s += Q(162, Y0 + r * AN + 47, 36, 1.4, '#39406b') + Q(158, Y0 + r * AN + 12, 4, 30, '#5b6472') + Q(198, Y0 + r * AN + 12, 4, 30, '#5b6472');
  const er = d.el.q ? 2.55 : d.el.r, ey = Y0 + er * AN + 8; s += S(`M174 ${Y0}V${n(ey)}M186 ${Y0}V${n(ey)}`, '#6f7aa8', 1.2);
  s += G(180, ey, (d.el.q ? '<g transform="rotate(5)">' : '<g>') + Q(-15, 0, 30, 38, d.el.nv ? '#dfe5ee' : '#b08a5a', 2) + Q(-12, 3, 24, 32, d.el.q ? '#4a4458' : '#fff0c4', 1) + S('M0 3v32', d.el.nv ? '#9aa3b0' : '#8a6a44', 1.4) + f(d.cam, C(9, 6, 1.8, '#e4574a')) + '</g>');
  if (d.el.q) s += Q(161, TR + 20, 38, 13, '#ffd23f', 1.5) + letra(180, TR + 26.6, 'PARADO', 8.6, 33, '#2b2130');
  for (let r = 0; r < 5; r++) s += letra(180, Y0 + r * AN + 4.5, String(d.f - r) + 'º', 9, 26, '#aab4e6');
  for (let r = 1; r <= 5; r++) s += Q(14, Y0 + r * AN - 5, 148, 5, esc(fc, 0.22)) + Q(198, Y0 + r * AN - 5, 148, 5, esc(fc, 0.22));
  tq.el = { x: 160, y: n(Y0 + Math.min(4, Math.round(er)) * AN), w: 40, h: 50 };
  // térreo: portaria e garagem
  s += Q(14, TR, 148, 54, mix(fc, '#fff1d6', 0.5)) + Q(198, TR, 148, 54, '#4a5068') + Q(14, TR + 50, 332, 4, '#8d8779');
  if (bai > 1) s += P(`M14 ${TR - 3}l12 -5l12 9l12 -9l12 9l12 -9l12 9l12 -9l12 9l12 -9l12 9l12 -9l11 6v9h-143zM198 ${TR - 3}l12 -5l12 9l12 -9l12 9l12 -9l12 9l12 -9l12 9l12 -9l12 9l12 -9l12 9l4 -3v7h-148z`, '#2a3566') + letra(272, TR + 7, `mais ${bai - 1} ${bai === 2 ? 'andar' : 'andares'} aqui`, 9, 120, '#aab4e6');
  s += Q(24, TR + 30, 54, 20, '#8a5a3c', 1) + Q(21, TR + 27, 60, 4, '#6b4430', 1) + Q(28, TR + 9, 22, 13, '#6b4430', 1) + [31, 36, 41, 46].map(x => C(x, TR + 13, 1.2, '#ffe08a') + C(x, TR + 18, 1.2, '#ffe08a')).join('');
  if (d.po.tot) s += Q(94, TR + 14, 18, 36, '#2b2f3f', 3) + Q(96, TR + 17, 14, 16, '#5bc0eb', 1.5) + S(`M100 ${TR + 23}h.01M106 ${TR + 23}h.01M100 ${TR + 28}q3 2 6 0`, '#12324a', 1.8, RD) + Q(50, TR + 32, 3, 18, '#c9723f') + C(103, TR + 40, 1.6, '#4fd07a');
  else if (d.po.p) s += gente(d.po.p, d.po.p.age, 104, TR + 50, 'oi', 0.98);
  s += Q(130, TR + 10, 26, 40, '#cfe8f0', 1) + S(`M143 ${TR + 10}v40`, '#8d96a8', 1.4);
  tq.po = { x: 18, y: TR, w: 142, h: 50 };
  s += S(`M206 ${TR + 48}v-28M270 ${TR + 48}v-28M336 ${TR + 48}v-28`, '#ffd23f', 1.6);
  const gv = d.g && d.g.k === 'vaga'; s += G(238, TR + 49, carroF('#e4574a', y), 0.96) + letra(238, TR + 21, gv ? '13' : '12', 10, 20, '#ffd23f') + letra(303, TR + 21, '13', 10, 20, '#ffd23f');
  if (gv) s += [288, 300, 312, 322].map((x, k) => G(x, TR + 49 + (k % 2), P('M-4 0l3 -11h2l3 11z', '#ff7a2e') + S('M-2.300 -4h4.600', '#ffffff', 1.8))).join(''); else s += G(303, TR + 49, S('M-11 -5a5 5 0 1 0 .1 0M11 -5a5 5 0 1 0 .1 0', '#c9cfd8', 1.4) + S('M-11 0l6 -11h9l7 11M-5 -11l-2 -3h4M4 -11l2 -5h4', '#5bc0eb', 1.6, RD));
  tq.ga = { x: 200, y: TR + 8, w: 142, h: 42 };
  // a guerra, onde ela dói
  if (d.g) {
    const a = RP.sala(d.g.a), b = RP.sala(d.g.b), k = d.g.k, bx = b.x + 112, by = b.y;
    if (k === 'cano') s += S(`M${bx} ${by - 4}v9`, '#5bc0eb', 3, RD) + [14, 24, 33].map(q => P(`M${bx} ${by + q - 4}q3 4 0 6q-3 -2 0 -6z`, '#5bc0eb')).join('') + G(bx, by + AN - 6, P('M-7 -9h14l-2 9h-10z', '#e4574a') + S('M-7 -9q7 -7 14 0', '#8a8f99', 1.1));
    if (k === 'cao') s += G(a.x + 116, a.y + AN - 6, VA.bicho({ id: 'uiva' + d.sd, first: 'Rex', species: 'Cachorro' }), 1) + letra(a.x + 114, a.y + 12, 'AUUU', 9, 30, '#7a4a30');
    if (k === 'gude') s += [0, 1, 2, 3, 4, 5].map(q => C(a.x + 20 + q * 19, a.y + AN - 2.500, 2.300, ['#5bc0eb', '#ffc72e', '#e4574a', '#4fd07a'][q % 4])).join('');
    if (k === 'tapete') for (const q of [a, b]) { const lx = q.x === XL[0] ? q.x + LW - 22 : q.x + 2; s += P(`M${lx} ${q.y + AN - 6}h20v-3h-20z`, q === a ? '#4a7f55' : '#c4473e') + S(`M${lx + 4} ${q.y + AN - 7.500}h12`, '#fff6e0', 0.9); }
    if (k === 'bilhete') for (const q of [a, b]) s += G(q.x + 118, q.y + AN - 8, '<g transform="rotate(-12)">' + Q(-7, -7, 14, 9, '#ffffff', 0.6) + S('M-5 -4h10M-5 -1.500h6', '#8fa0bd', 0.9) + '</g>');
  }
  // andaime e tela da obra
  if (d.ob) { s += Q(200, Y0 - 8, 148, 5 * AN + 8, '#4fb07a').replace('/>', ' opacity=".2"/>') + S([0, 1, 2, 3, 4].map(r => `M200 ${Y0 + r * AN + 24}h148`).join('') + [204, 250, 298, 344].map(x => `M${x} ${Y0 - 8}V${CH - 4}`).join(''), '#c9a13f', 1.8) + S(`M204 ${Y0 + 24}l46 ${AN}M298 ${Y0 + 24 + AN}l46 ${AN}`, '#c9a13f', 1.2); }
  d.c.forEach((l, i) => { const q = RP.sala(i); s += placaN(q.x + 3, q.y + 3, l.n, l.k === 'e'); });
  // calçada e letreiro
  s += Q(0, CH - 1, W, 26, '#4a4f6b') + Q(0, CH - 1, W, 4, '#8d8f9f') + Q(74, CH + 4, 212, 19, '#1c2140', 5) + S(`M79 ${CH + 4}h202`, '#ffd86a', 1.2) + letra(180, CH + 14, d.n, 13.5, 196, '#ffe9a0');
  tq.pl = { x: 74, y: CH - 2, w: 212, h: 26 };
  RP.toque = tq;
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${s}</svg>`;
};
// o salão da assembleia: L = [{ p pessoa, v 1 a favor | 0 contra | -1 em dúvida | 2 você }]
RP.salao = L => {
  const w = 340, k = Math.min(48, (w - 20) / L.length), x0 = (w - k * (L.length - 1)) / 2; let s = Q(0, 0, w, 86, '#e9dcc3') + Q(0, 66, w, 20, '#b98f66') + S('M10 8q40 16 80 2t80 2t80 0t80 -3', '#8a7a66', 0.9) + [26, 58, 92, 128, 160, 196, 232, 268, 302].map((x, i) => P(`M${x} ${12 + (i % 2) * 3}h9l-4.500 9z`, ['#ff5a4e', '#ffc72e', '#2f9e5b', '#3f7fe0'][i % 4])).join('');
  L.forEach((o, i) => { const x = x0 + i * k; s += S(`M${n(x - 8)} 80v-14h16v14M${n(x - 8)} 66v-13`, '#ffffff', 2.4, RD) + gente(o.p, o.p.age, x, 80, o.v === 1 ? 'oi' : 'senta', 0.98) + (o.v === -1 ? letra(x + 1, 33, '?', 17, 20, '#c4473e') : o.v === 2 ? P(`M${n(x - 5)} 30h10l-5 6z`, '#ff5a4e') : ''); });
  return `<svg viewBox="0 0 ${w} 86" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${s}</svg>`;
};
})();
