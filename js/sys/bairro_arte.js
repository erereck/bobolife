/* BoboLife — a rua: o desenho (prefixo bz_). CARREGAR DEPOIS de paisagem_arte.js e bairro_txt.js e ANTES de js/sys/bairro.js.
   Só desenha: recebe um descritor e devolve texto SVG de 360 x 336. Não guarda estado nem mexe na vida.
   d = { y ano, sd semente, pl nome na placa, pf 1 placa mexida a canetão | 2 placa oficial nova, pr pedaço trocado,
         l: [6 lotes: 0 a 2 na calçada de cima, 3 a 5 na de baixo],
         cao: {n}, arv: 0 toco | 1 árvore | 2 muda | 3 árvore com placa, qm quebra-mola, jun festa junina, luz luzinhas,
         o: { k feito dos oito anos, i lote, n anos desde então, I inicial, m mexeu de novo, hl destaca } }
   lote = { k tipo, st: 'a' aberto | 'f' fechado | 'v' vazio | 'o' obra, n letreiro, ic ícone, sd, p pessoa (NPC simples), eu 1, pred 1, gr grade, mu muro } */
'use strict';
(function () {
const B = window.B, VA = B.sys.paisagemArte, RA = B.sys.bairroArte = {};
const { G, S, P, C, Q, n, f, um, sorte, mix, esc, cla, gato } = VA.int;
const W = RA.W = 360, H = RA.H = 336, Y1 = 134, Y2 = 308;
const CX = [60, 180, 300, 60, 180, 300], BY = i => (i < 3 ? Y1 : Y2);
// letras de tampinha: 7 linhas de 5 pontos
RA.PT = { A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhe', H: 'hhhvhhh', I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hhha444', Z: 'v1248gv' };
RA.lote = i => ({ x: CX[i] - 58, y: BY(i) - 104, w: 116, h: 112 });
const COR = ['#f3c25f', '#ee8d73', '#86c3ad', '#9dbce6', '#e6aec8', '#c3ce70', '#efe0c2', '#b3a0d8', '#f0a75a', '#7fb7c4'];
const TELHA = ['#c4573c', '#a9482f', '#8d5a44', '#b86a3e'];
const FT = 'font-family="Fredoka,Nunito,system-ui,sans-serif" text-anchor="middle"';
const larg = s => { let t = 0; for (const c of String(s)) t += /[ilI.,'!|: ]/.test(c) ? 0.3 : /[mwMW&]/.test(c) ? 0.86 : /[A-ZÀ-Ú]/.test(c) ? 0.68 : 0.55; return t || 1; };
const letra = (x, y, s, max, w, c, e = '') => { const z = Math.min(max, w / larg(s)); return `<text x="${n(x)}" y="${n(y + z * 0.35)}" font-size="${z.toFixed(1)}" font-weight="600" fill="${c}" ${FT}${e}>${B.esc(s)}</text>`; };
const RD = ' stroke-linecap="round"';

// ---------- peças ----------
const vidro = y => (y < 2070 ? '#bfe3ee' : '#cfd3f4');
const jan = (x, y, w, h, v, m = '#ffffff') => Q(x - 1.4, y - 1.4, w + 2.8, h + 2.8, m, 1) + Q(x, y, w, h, v) + S(`M${n(x + w / 2)} ${n(y)}v${h}M${n(x)} ${n(y + h * 0.45)}h${w}`, m, 1.1) + P(`M${n(x + 1.5)} ${n(y + h * 0.4)}l${n(w * 0.28)} ${n(-h * 0.34)}h2l${n(-w * 0.28)} ${n(h * 0.34)}z`, '#ffffff', ' opacity=".5"');
const janF = (x, y, w, h, c) => Q(x - 1.4, y - 1.4, w + 2.8, h + 2.8, esc(c, 0.3), 1) + Q(x, y, w, h, c) + S(`M${n(x + w / 2)} ${n(y)}v${h}` + [0.25, 0.5, 0.75].map(k => `M${n(x + 1)} ${n(y + h * k)}h${n(w - 2)}`).join(''), esc(c, 0.3), 0.9);
const porta = (x, h, c) => Q(x - 7.4, -h - 1.4, 14.8, h + 1.4, '#ffffff', 1) + Q(x - 6, -h, 12, h, c) + Q(x - 4, -h + 3, 8, h * 0.32, esc(c, 0.18), 0.8) + C(x + 3.6, -h * 0.42, 1, '#ffe08a');
const mato = (x, c = '#5da35f') => P(`M${n(x - 6)} 0q-1 -6 3 -6q1 -4 5 -2q5 -1 4 4q3 1 1 4z`, c);
const vasoF = (x, c) => P(`M${n(x - 3.4)} -6h6.800l-1.200 6h-4.400z`, '#c56a45') + S(`M${n(x)} -6v-5M${n(x)} -8l-3 -3M${n(x)} -8l3 -3`, '#4f9a5c', 1.3, RD) + C(x, -12, 2, c) + C(x - 3.4, -11, 1.7, c) + C(x + 3.4, -11, 1.7, c);
const tampo = (x, y) => Q(x - 7, y - 11, 14, 2, '#d8a35c', 1) + S(`M${n(x)} ${n(y - 9)}v9M${n(x - 3)} ${n(y)}h6`, '#6b5640', 1.3, RD);
const banco = (x, y, c = '#e4574a') => Q(x - 3, y - 6.4, 6, 1.6, c, 0.6) + S(`M${n(x - 2.4)} ${n(y - 5)}v5M${n(x + 2.4)} ${n(y - 5)}v5`, c, 1.1, RD);
const cadeira = (x, y) => S(`M${n(x - 4)} ${n(y)}v-6.500h8v6.500M${n(x - 4)} ${n(y - 6.5)}v-8.500`, '#3f7f9a', 1.5, RD + ' stroke-linejoin="round"') + S(`M${n(x - 4)} ${n(y - 8.5)}h1M${n(x - 4)} ${n(y - 11)}h1`, '#3f7f9a', 1.2);
const painel = (x, y, k) => G(x, y, P('M0 0l4 -8h16l-4 8z', '#2d4a86') + S('M5.300 0l4 -8M10.600 0l4 -8M2 -4h16', '#8fb3e8', 0.8), k);
const parab = (x, y) => S(`M${n(x)} ${n(y)}v-5`, '#6f7785', 1.2) + P(`M${n(x - 5)} ${n(y - 10)}q0 7 7.500 7z`, '#e8edf2') + S(`M${n(x - 1.6)} ${n(y - 6.6)}l4 -3.600`, '#6f7785', 0.9);
const ar = (x, y) => Q(x, y, 11, 7, '#e9eef2', 1) + C(x + 4, y + 3.5, 2.3, '#aab4bf') + S(`M${n(x + 8)} ${n(y + 2)}v3.200`, '#aab4bf', 0.9);
const drone = (x, y) => S(`M${n(x - 7)} ${n(y - 2)}h14`, '#3a4258', 1.5, RD) + Q(x - 3, y - 3, 6, 4, '#3a4258', 1.4) + S(`M${n(x - 10)} ${n(y - 4)}h6M${n(x + 4)} ${n(y - 4)}h6`, '#8fa0bd', 1.1, RD) + S(`M${n(x)} ${n(y + 1)}v3`, '#3a4258', 0.8) + Q(x - 3, y + 4, 6, 5, '#c99257', 0.6);
const patoF = (k = 1) => P('M-6 -5q-1 5 7 5q8 0 7 -7l-3 2q-3 -2 -6 0l1 -4q0 -5 -5 -5q-5 0 -4 5z', '#fff6d8') + C(-3.4, -8.6, 3.8, '#fff6d8') + P('M-6.600 -9.400l-4 1.600l4 1.200z', '#f08a24') + C(-4.6, -9.6, 0.8, '#2a2130') + S('M-1 1v3M3 1v3', '#f08a24', 1.2, RD);
const tenis = (x, y, c, k = 1) => G(x, y, S('M0 0l-3 7M0 0l3 8', '#f4f4f4', 0.8) + P('M-6.500 7h3.500l1 2.400q3.200 .3 3.200 2.400h-7.700z', c) + S('M-6.500 12.200h7.700', '#ffffff', 1.1) + P('M1 8h3.500l1 2.400q3.200 .3 3.200 2.400h-7.700z', esc(c, 0.12)) + S('M1 13.200h7.700', '#ffffff', 1.1), k);
const flamula = (x0, y0, x1, y1, sd) => { const R = sorte(sd), N = Math.round((x1 - x0) / 11), L = []; let s = S(`M${x0} ${y0}Q${n((x0 + x1) / 2)} ${n(Math.max(y0, y1) + 14)} ${x1} ${y1}`, '#7a6a5a', 0.7); for (let i = 1; i < N; i++) { const t = i / N, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * (Math.max(y0, y1) + 14) + t * t * y1; L.push(P(`M${n(x - 3)} ${n(y)}h6v8l-3 -2.500l-3 2.500z`, um(R, ['#ff5a4e', '#ffc72e', '#2f9e5b', '#3f7fe0', '#f2709c']))); } return s + L.join(''); };
const gente = (p, idade, x, y, pose = '', k = 0.92) => { try { return G(x, y, VA.pessoa(VA.cara(p, idade), pose), k); } catch (e) { return ''; } };

// ---------- telhado e casa ----------
const casa = (l, y, sd) => {
  const R = sorte(sd * 7 + 3), v = vidro(y), forma = sd % 3, fase = Math.max(0, Math.floor((y - 2020 + sd % 9) / 17)), c = COR[(sd + fase * 3) % 10], t = TELHA[(sd >> 2) % 4], pc = ['#7a4a30', '#3f6b7a', '#8c3b3b', '#5b6b3e'][(sd + fase) % 4], shut = l.k === 'fec' || l.st === 'v';
  const h = forma === 1 ? 78 : forma === 2 ? 58 : 50, w = 96, cz = shut ? mix(c, '#b9b3aa', 0.42) : c;
  const jj = (x, yy, ww, hh) => (shut ? janF(x, yy, ww, hh, '#a98f74') : jan(x, yy, ww, hh, v));
  let s = Q(-w / 2, -h, w, h, cz) + Q(-w / 2, -7, w, 7, esc(cz, 0.16));
  if (forma === 0) s += P(`M${-w / 2 - 5} ${-h}L${-w / 2 + 12} ${-h - 21}H${w / 2 - 12}L${w / 2 + 5} ${-h}z`, t) + S(`M${-w / 2 + 2} ${-h - 7}H${w / 2 - 2}M${-w / 2 + 8} ${-h - 14}H${w / 2 - 8}`, esc(t, 0.16), 1.3) + jj(-39, -36, 19, 16) + jj(20, -36, 19, 16) + porta(0, 27, pc);
  else if (forma === 1) s += Q(-w / 2 - 3, -h - 5, w + 6, 6, esc(cz, 0.28), 1) + jj(-38, -69, 18, 16) + jj(20, -69, 18, 16) + Q(-14, -70, 28, 28, esc(cz, 0.14)) + jj(-9, -68, 18, 24) + S('M-17 -42h34M-17 -50h34M-17 -50v8M-11.300 -50v8M-5.600 -50v8M0 -50v8M5.600 -50v8M11.300 -50v8M17 -50v8', '#ffffff', 1.2) + jj(-38, -32, 18, 15) + porta(27, 27, pc) + jj(-10, -32, 18, 15);
  else s += P(`M${-w / 2 - 2} ${-h}v-10h20q4 -12 28 -12q24 0 28 12h24v10z`, esc(cz, 0.12)) + C(0, -h - 8, 4.2, cla(cz, 0.4)) + S(`M${-w / 2 - 2} ${-h}h${w + 4}`, cla(cz, 0.45), 2) + jj(-38, -44, 17, 24) + jj(-10, -44, 17, 24) + porta(28, 30, pc);
  const topo = forma === 1 ? -h - 5 : forma === 2 ? -h - 10 : -h - 14;
  if (l.k !== 'fec') {
    if (y < 2046 && sd % 3 !== 1) s += parab(-26, topo + (forma === 2 ? 1 : 2));
    if (y >= 2034 + sd % 14) s += painel(4, topo, 1) + f(y > 2056, painel(-20, topo, 1));
    if (y >= 2028 && y < 2072 && sd % 2) s += ar(forma === 0 ? 40 : 36, forma === 1 ? -50 : -20);
    if (y >= 2052 + sd % 12) s += S(`M${-w / 2 + 2} ${-h + 2}q3 9 0 16M${-w / 2 + 8} ${-h + 2}q-3 7 1 12M${w / 2 - 4} ${-h + 2}q-3 9 0 18`, '#4f9a5c', 3.4, RD);
  }
  // jardinzinho e mureta
  s += shut && l.k !== 'fec' ? mato(-30, '#8a9a56') + mato(-12, '#8a9a56') + mato(12, '#7d8f4e') : mato(-42) + f(sd % 2, vasoF(-24, um(R, ['#f2709c', '#ffd23f', '#e8604f'])));
  return { s, c: cz, h: h - topo - h, topo };
};
const predio = (l, y, sd) => {
  const c = ['#d9d3c8', '#c7d2da', '#e2cdb8', '#cfc4dd'][sd % 4], v = vidro(y), an = 7, fh = 13.4, h = an * fh + 14; let s = Q(-37, -h, 74, h, c) + Q(-37, -h, 9, h, esc(c, 0.1)) + Q(-40, -h - 4, 80, 5, esc(c, 0.25), 1);
  for (let a = 0; a < an; a++) for (let k = 0; k < 3; k++) { const x = -23 + k * 20, yy = -h + 5 + a * fh, on = l.eu && a === 3 && k === 1; s += Q(x - 0.8, yy - 0.8, 14.6, 8.6, on ? '#ff5a4e' : '#ffffff', 0.8) + Q(x, yy, 13, 7, on ? '#ffe08a' : v) + f((a * 3 + k + sd) % 5 === 0, S(`M${x} ${yy + 8.6}h13`, '#4f9a5c', 2, RD)); }
  s += Q(-13, -15, 26, 15, '#5b6472') + Q(-10, -12, 20, 12, v) + S('M0 -12v12', '#5b6472', 1.2) + f(y >= 2040, painel(-14, -h - 4, 1) + painel(8, -h - 4, 1)) + f(y < 2060, S(`M26 ${-h - 4}v-13M22 ${-h - 14}h8M23.500 ${-h - 11}h5`, '#6f7785', 1.1)) + mato(-46) + mato(46);
  if (l.n && !l.eu) s += letra(0, -18.5, l.n, 6.4, 58, '#4a4a58');
  return { s, c, topo: -h };
};
const obra = (l, y, sd) => {
  let s = Q(-50, -34, 100, 34, '#7fa2b8'); for (let i = 0; i < 9; i++) s += S(`M${-39 + i * 10} -34v34`, '#6a8ba0', 1);
  return { s: P('M-30 -34v-34h52v34', '#c9b9a5') + S('M-30 -51h52M-4 -68v34', '#a8957e', 2) + S('M34 -34v-58M34 -88h-46M-6 -88v14', '#e8a520', 2.4) + s + Q(-32, -28, 64, 21, '#ffffff', 2) + letra(0, -20.500, l.n || 'EM BREVE', 8, 56, '#2b3a55') + letra(0, -12, 'breve lançamento', 5, 50, '#6a7688'), c: '#7fa2b8', topo: -68 };
};

// ---------- lojas ----------
const DENTRO = {
  pad: y => Q(-44, -30, 52, 22, '#fff4dc') + S('M-44 -19h52', '#d8b27a', 1.4) + [-38, -28, -18, -8, 2].map((x, i) => `<ellipse cx="${x}" cy="${-22}" rx="4.200" ry="2.300" fill="${i % 2 ? '#c98a4b' : '#dfa45e'}"/>`).join('') + [-36, -24, -12, 0].map(x => P(`M${x - 4} -10q4 -6 8 0z`, '#d9994f')).join(''),
  bar: y => Q(-44, -32, 56, 32, '#4a3530') + S('M-42 -21h52M-42 -13h52', '#7a5a48', 1.5) + [-38, -32, -26, -20, -12, -4, 4].map((x, i) => Q(x - 1.4, -27, 2.8, 6, ['#6fae7a', '#d08a3a', '#b8d4dc'][i % 3], 0.8)).join('') + Q(-44, -11, 56, 11, '#a8683e') + tampo(-34, 11) + banco(-43, 11) + banco(-25, 11),
  sal: y => Q(-44, -32, 54, 26, '#fbe3ee') + Q(-38, -29, 13, 15, '#cfeaf5', 6) + Q(-16, -29, 13, 15, '#cfeaf5', 6) + P('M-35 -8v-7h8v7zM-13 -8v-7h8v7z', '#b0426e') + G(46, 0, Q(-2.500, -30, 5, 17, '#ffffff', 1) + S('M-2 -16l4 -3M-2 -21l4 -3M-2 -26l4 -3', '#e4574a', 1.8)),
  ofi: y => Q(-46, -33, 62, 33, '#4c5363') + G(-15, 0, P('M-19 -4v-8l5 -9h26l6 9v8z', '#d06a4a') + Q(-11, -19, 22, 6.500, '#bcdbe6', 1) + Q(-15, -7, 6, 3, '#ffe08a', 1) + Q(9, -7, 6, 3, '#ffe08a', 1) + Q(-16, -4, 6, 4, '#23262f') + Q(10, -4, 6, 4, '#23262f')) + C(45, -5, 5, '#2b2f3a') + C(45, -5, 2, '#9aa3b0') + C(45, -14, 5, '#2b2f3a') + C(45, -14, 2, '#9aa3b0'),
  mer: y => Q(-44, -32, 54, 30, '#eef4e4') + S('M-44 -22h54M-44 -14h54', '#b9c79f', 1.3) + [-39, -31, -23, -15, -7, 1].map((x, i) => Q(x - 2.6, -29, 5.2, 7, ['#e4574a', '#3f7fe0', '#ffc72e', '#2f9e5b'][i % 4], 0.8)).join('') + [-38, -20, -2].map((x, i) => Q(x - 8, -7, 16, 7, '#c08a50', 1) + [-5, 0, 5].map(d => C(x + d, -8, 2.8, ['#ff8a3d', '#d8433c', '#8fbf4d'][i])).join('')).join(''),
  cos: y => Q(-44, -32, 54, 26, '#f1ebfa') + G(-27, -7, P('M-4 -18q4 -3 8 0l-1.500 6l6.500 12h-18l6.500 -12z', '#ffffff') + S('M0 0v2', '#8a7a66', 1.4) + C(0, -21, 1.800, '#d8c1a4')) + Q(-10, -14, 16, 2, '#8a5a3c') + P('M-8 -14v-7h11v3h-7v4z', '#2b2f3a') + C(3, -12.500, 1.400, '#c9cfd8'),
  nov: (y, l) => Q(-44, -32, 54, 26, '#f4f8fb') + `<text x="-17" y="-13" font-size="17" text-anchor="middle">${l.ic || '🏪'}</text>`,
  est: () => ''
};
const TOLDO = { pad: ['#e4574a', '#fff4e6'], bar: ['#e8a520', '#fff6df'], sal: ['#d95b92', '#fff0f6'], ofi: ['#3f6fa8', '#e8f0fa'], mer: ['#2f9e5b', '#f2fbef'], cos: ['#8a55d6', '#f6f0ff'], nov: ['#14a39a', '#ecfbf8'] };
const loja = (l, y, sd) => {
  const fase = Math.max(0, Math.floor((y - 2020 + sd % 9) / 19)), c = mix(COR[(sd + fase * 3) % 10], '#ffffff', 0.16), [t1, t2] = TOLDO[l.k] || TOLDO.nov, fech = l.st !== 'a', holo = y >= 2066, alt = 62;
  let s = Q(-54, -alt, 108, alt, c) + Q(-54, -6, 108, 6, esc(c, 0.18));
  if (l.sob) s += Q(-54, -alt - 24, 108, 26, cla(c, 0.18)) + jan(-40, -alt - 19, 16, 13, vidro(y)) + jan(-8, -alt - 19, 16, 13, vidro(y)) + jan(24, -alt - 19, 16, 13, vidro(y));
  const topo = -alt - (l.sob ? 24 : 0);
  s += Q(-56, topo - 4, 112, 5, esc(c, 0.26), 1);
  // porta de aço ou vitrine
  if (fech) { s += Q(-46, -34, 92, 34, '#b3bac3'); for (let i = 0; i < 6; i++) s += S(`M-46 ${-29 + i * 5.4}h92`, '#98a1ac', 1.1); s += Q(-9, -25, 18, 13, '#fffbe8', 0.8) + S('M-6 -21h12M-6 -17.500h8', '#8a8f99', 0.9) + f(sd % 2, S('M-38 -8q6 -12 11 -3t10 -2M20 -10q7 -9 9 0t9 -4', '#5a6cc0', 1.5, RD)); }
  else { s += (DENTRO[l.k] || DENTRO.nov)(y, l) + (l.k === 'ofi' ? Q(20, -30, 16, 30, '#ffffff', 1) + Q(21.5, -28.5, 13, 28.500, '#3f6fa8') : Q(18, -31, 20, 31, '#ffffff', 1) + Q(19.5, -29.5, 17, 29.500, vidro(y)) + S('M23 -14v5', '#5b6472', 1.4, RD)) + f(l.gr, S([-42, -36, -30, -24, -18, -12, -6, 0, 6].map(x => `M${x} -33v28`).join('') + 'M-44 -20h54', '#4a5160', 0.9)); }
  // toldo
  s += P('M-50 -45h100l4 11h-108z', t2); for (let i = 0; i < 9; i += 2) s += P(`M${n(-50 + i * 100 / 9)} -45H${n(-50 + (i + 1) * 100 / 9)}L${-42 + i * 12} -34H${-54 + i * 12}z`, t1);
  for (let i = 0; i < 9; i++) s += P(`M${-54 + i * 12} -34h12q0 4.500 -6 4.500t-6 -4.500z`, i % 2 ? t2 : t1);
  if (y >= 2034 + sd % 12) s += holo ? G(0, topo - 2, Q(-54, -3, 108, 3, '#2d4a86', 1) + S('M-50 -1.500h100', '#8fb3e8', 0.7)) : painel(-46, topo - 4, 0.9);
  // letreiro
  const Ty = topo - (holo ? 13 : 0);
  if (holo) s += Q(-50, Ty + 4, 100, 15, '#2a2547', 4) + Q(-50, Ty + 4, 100, 15, t1, 4).replace('/>', ' opacity=".35"/>') + letra(0, Ty + 11.6, l.n || '', 11, 90, '#fff7d0') + S(`M-30 ${Ty + 19}l-4 6M30 ${Ty + 19}l4 6`, '#c9b8ff', 1, ' opacity=".7"');
  else s += Q(-50, topo + 1, 100, 15, fech ? '#d7d2c8' : '#fffaf0', 2) + letra(0, topo + 8.6, l.n || '', 11, 92, fech ? '#8d8779' : esc(t1, 0.25));
  return { s, c, topo };
};
const banca = (l, y) => {
  const fech = l.st !== 'a', t = '#2f7fd6'; let s = mato(-46) + mato(47) + S('M-50 -26h100M-50 -18h100M-50 -10h100', '#c9b28e', 2) + S('M-48 -30v30M-24 -30v30M24 -30v30M48 -30v30', '#a98f6a', 2.2);
  s += Q(-36, -48, 72, 48, fech ? '#8fa3b5' : '#3a86c8', 2) + Q(-42, -54, 84, 8, esc(t, 0.2), 3);
  if (fech) { s += Q(-31, -38, 62, 34, '#b3bac3'); for (let i = 0; i < 6; i++) s += S(`M-31 ${-33 + i * 5.400}h62`, '#98a1ac', 1.1); s += Q(-8, -26, 16, 12, '#fffbe8', 0.8) + S('M-5 -22h10M-5 -18.500h6', '#8a8f99', 0.9); }
  else { s += Q(-31, -38, 62, 38, '#22303f'); const cc = y < 2050 ? ['#e4574a', '#ffc72e', '#7fd0c0', '#f2f2f2', '#d95b92', '#8fb3e8'] : ['#9db4cf', '#b7c7dc', '#8aa3c2', '#c9d6e6']; for (let a = 0; a < 3; a++) for (let k = 0; k < 6; k++) { if (a === 1 && k > 1 && k < 4) continue; s += Q(-29 + k * 10, -36 + a * 11, 8, 9.500, cc[(a * 2 + k * 5) % cc.length], 0.6) + S(`M${-27 + k * 10} ${-29 + a * 11}h4`, '#ffffff', 0.9); } }
  return { s: s + Q(-34, -66, 68, 13, '#fffaf0', 2) + letra(0, -59.5, l.n || '', 9.5, 62, '#1f5a9c'), c: t, topo: -62 };
};
const estac = l => ({ s: Q(-54, -5, 108, 5, '#8d929b') + [-40, -16, 8].map((x, i) => S(`M${x - 11} 0v-15`, '#ffffff', 1.4) + G(x, -4, carroF(['#d8433c', '#e9edf2', '#4a7fb5'][i], 2040), 0.62)).join('') + Q(32, -30, 18, 30, '#ffc72e', 1) + Q(35, -26, 12, 9, '#22303f') + S('M50 -12h-34', '#e4574a', 2.4, RD) + S('M-46 0v-52', '#6f7785', 2) + C(-46, -56, 9, '#2f7fd6') + letra(-46, -56, 'P', 12, 12, '#ffffff'), c: '#8d929b', topo: -60 });

// ---------- o que cada casa põe na calçada (atrás da pessoa) ----------
const CALC = {
  fof: () => cadeira(-19, 10) + S('M-34 9q-5 1 -9 0M-30 11q-6 2 -12 1', '#8fc7dd', 1.6, RD) + P('M-33 3h6v6h-6z', '#5bc0eb') + S('M-27 5l4 -3', '#5bc0eb', 1.2),
  mur: () => S('M-44 10h34', '#ffd23f', 1.8) + [-44, -36, -28, -20, -12].map(x => S(`M${x} 8.500v3`, '#7a5c10', 0.9)).join('') + Q(-10, 6, 6, 6, '#e8a520', 1.5),
  mus: () => `<text x="-30" y="-52" font-size="11" fill="#5a4a7a">♪</text><text x="-18" y="-60" font-size="8" fill="#5a4a7a">♫</text>`,
  gat: () => G(-38, 9, gato('#3a3a44'), 0.9) + G(-24, 11, gato('#e09a4a'), 0.85) + G(40, 8, gato('#d8d2c6'), 0.8) + G(-8, -52, gato('#8a7f76'), 0.7),
  bol: () => C(-40, 6, 3.6, '#ffffff') + C(-40, 6, 1.4, '#2b2f3f') + C(-32, 7, 3.4, '#ff8a3d') + C(-35, 1, 3.4, '#ffc72e') + C(-25, 7, 3.2, '#5bc0eb') + C(-29, 1, 3, '#e4574a'),
  vas: () => P('M-40 11q5 -7 11 0z', '#c98a3f') + C(-36, 7, 1.2, '#d8a53f') + C(-32, 6, 1.2, '#b8702f'),
  cri: () => S('M-34 8a4 4 0 1 0 .1 0M-22 8a4 4 0 1 0 .1 0M-34 4l5 -5h6l-2 5M-24 -4l2 7', '#e4574a', 1.3) + S('M34 -30q8 -20 4 -40', '#ffffff', 0.7) + P('M38 -78l6 7l-6 8l-6 -8z', '#ffc72e') + P('M38 -78l6 7h-12z', '#e4574a'),
  lon: () => P('M-52 11q0 -8 7 -9l5 -8h17l6 8q7 1 7 9z', '#6f8fa6') + S('M-45 2h31M-30 -6v16', '#5c7a90', 1.1) + Q(-49, 10, 7, 2.5, '#23262f', 1) + Q(-19, 10, 7, 2.500, '#23262f', 1),
  fec: () => vasoF(-34, '#f2709c') + vasoF(34, '#ffffff')
};
const POSE = { fof: [-18, 8, 'senta'], mur: [16, 11, ''], mus: [-24, 10, ''], gat: [12, 11, ''], bol: [8, 11, 'oi'], vas: [-22, 11, ''], cri: [-8, 11, ''], lon: [20, 11, 'oi'], pad: [30, 10, 'oi'], bar: [2, 10, ''], ban: [0, 4, ''], sal: [30, 10, ''], ofi: [34, 11, ''], mer: [30, 10, 'oi'], cos: [30, 10, ''], nov: [30, 10, 'oi'] };
const MAOS = { vas: () => S('M6 -14L13 1', '#a8743f', 1.500, RD) + P('M11 -1l5 0l3 6h-8z', '#e0b34a'), mus: () => G(6, -21, S('M0 0h11', '#e8b030', 2, RD) + P('M10 -2.500l5 -2.500v10l-5 -2.500z', '#e8b030')), bar: () => P('M-4 -15h8v8q-4 3 -8 0z', '#ffffff'), ofi: () => S('M7 -11l6 -5', '#9aa3b0', 2, RD), pad: () => '' };

const varal = (x0, y, w, sd) => { const R = sorte(sd * 3 + 1); let s = S(`M${x0} ${y + 6}v-22M${x0 + w} ${y + 6}v-22`, '#8a7a66', 1.800, RD) + S(`M${x0} ${y - 15}q${w / 2} 5 ${w} 0`, '#f5f2ea', 0.900); for (let i = 0; i < 5; i++) { const x = x0 + 9 + i * (w - 16) / 5, c = um(R, ['#ff5a4e', '#ffffff', '#3f7fe0', '#ffc72e', '#f2709c', '#2f9e5b']); s += i % 2 ? P(`M${n(x)} ${y - 13}h10v5l1 8h-4l-2 -6l-2 6h-4l1 -8z`, c) : P(`M${n(x - 1)} ${y - 13}l3 -.500q2 2 4 0l3 .500l2 4l-2.500 1v8h-7v-8l-2.500 -1z`, c); } return s; };
// ---------- rua ----------
const carroF = (c, y) => (y < 2044 ? P('M-22 -4v-7q0 -3 4 -3.500l5 -7.500q1.500 -2 4 -2h12q3 0 5 2l6 7.500q8 .5 8 4v6.500z', c) + P('M-11 -14.500l3.500 -6h7v6zM1.500 -20.500h5.500l4.500 6h-10z', '#cfe8f0') + C(-12, -4, 4.2, '#23262f') + C(-12, -4, 1.700, '#c9cfd8') + C(12, -4, 4.2, '#23262f') + C(12, -4, 1.700, '#c9cfd8') + Q(20, -10, 2.500, 2.500, '#ffe08a', 1)
  : y < 2068 ? P('M-22 -4q-2 -9 5 -11q8 -9 18 -9q12 0 17 9q6 2 4 11z', c) + P('M-12 -14.500q5 -6 12 -6v6zM2 -20.500q8 0 12 6h-12z', '#d8f0f6') + C(-12, -4, 4, '#2b2f3a') + C(12, -4, 4, '#2b2f3a') + S('M-20 -9h4', '#8fe0c0', 1.6, RD)
    : P('M-21 -6q-2 -17 21 -17q23 0 21 17q-3 3 -21 3t-21 -3z', c) + P('M-14 -10q1 -9 14 -9q13 0 14 9z', '#e4e8ff') + S('M-15 0h30', '#a8b4ff', 2, RD + ' opacity=".7"') + `<ellipse cx="0" cy="3" rx="17" ry="2" fill="#1c1a2b" opacity=".22"/>`);
const arvore = (x, y, k, v) => G(x, y, P('M-3 0q1 -14 -1 -20h5q-1 8 1 20z', '#7a5636') + C(-8, -26, 9, mix('#4f9a5c', '#c9a13f', v)) + C(7, -27, 10, mix('#5fae67', '#d8b04a', v)) + C(-1, -36, 10, mix('#68b86c', '#e0bd58', v)), k);
const CARROS = ['#e4574a', '#3f7fe0', '#f0f2f5', '#ffc72e', '#2f9e5b', '#8a55d6', '#ff8a3d'];
const TEN = ['#e4574a', '#3f7fe0', '#ffc72e', '#2f9e5b', '#f2709c', '#26303f', '#8e5cf0', '#ff8a3d'];

RA.svg = d => {
  const y = d.y, R = sorte((d.sd || 1) + y), RF = sorte(d.sd || 1), e = Math.max(0, y - 2026), o = d.o, bk = {}; let s = '';
  // céu e cidade ao fundo
  const ceu = y < 2045 ? '#bfe5f4' : y < 2065 ? '#c9e6e8' : y < 2085 ? '#d3dff6' : '#efd9e8';
  s += Q(0, 0, W, 150, ceu) + C(318, 24, 13, '#fff1b8') + P('M20 26q6 -9 14 -4q8 -8 15 1q9 0 7 7h-36q-6 -1 0 -4z', '#ffffff', ' opacity=".8"') + P('M196 18q5 -7 11 -3q7 -6 12 1q8 0 6 5h-29q-5 -1 0 -3z', '#ffffff', ' opacity=".7"');
  const cid = mix(ceu, '#5f7596', 0.24); for (let i = 0; i < 13; i++) { const a = 14 + RF() * 20 + Math.min(58, e * 0.62) * RF(), w = 17 + RF() * 12, x = i * 29 - 6; s += y >= 2075 && i % 4 === 1 ? P(`M${n(x)} 134V${n(100 - a)}q${n(w / 2)} -16 ${n(w)} 0V134z`, cid) : Q(x, 100 - a, w, 40 + a, cid); }
  if (y >= 2050) s += drone(100 + (y * 7) % 60, 20 + (y % 5) * 2); if (y >= 2072) s += drone(262, 14);
  // chão
  s += Q(0, Y1 - 3, W, 22, '#d9d0c0') + Q(0, Y1 + 13, W, 3, '#b9ae9b') + Q(0, 150, W, 40, y < 2070 ? '#757a86' : '#6c7390') + S('M6 170H354', y < 2070 ? '#e6dfae' : '#a8b4ff', 2, ' stroke-dasharray="16 12"') + Q(0, 188, W, Y2 - 188, '#9cc27c') + Q(0, 187, W, 3, '#b9ae9b') + Q(0, Y2 - 3, W, 22, '#d9d0c0') + Q(0, Y2 + 16, W, 3, '#b9ae9b') + Q(0, Y2 + 19, W, 12, y < 2070 ? '#757a86' : '#6c7390');
  for (let i = 0; i < 9; i++) s += S(`M${20 + i * 40} ${Y1 + 1}v12M${20 + i * 40} ${Y2 + 1}v15`, '#c8bda9', 0.9);
  // árvore de cada lado e fundo do quintal de baixo
  [8, 122, 238, 352].forEach((x, i) => { s += arvore(x, 214 + (i % 2) * 6, 0.62, 0); });
  s += varal(38, 214, 82, d.sd) + (d.sd % 3 ? P('M150 203q12 -4 26 0v9q-13 4 -26 0z', '#6fb3d8') + `<ellipse cx="163" cy="203" rx="13" ry="3" fill="#bfe6f4"/>` : S('M150 212l6 -14l6 14M184 212l6 -14l6 14M156 198h34', '#c9574a', 1.800, RD) + S('M166 198v9M180 198v9M166 207h14', '#8a7a66', 1.100)) + G(292, 212, d.sd % 2 ? Q(-12, -8, 24, 8, '#a8784a', 1) + [-8, -3, 2, 7].map(x => S(`M${x} -8v-6`, '#4f9a5c', 2.200, RD) + C(x, -14, 1.800, '#e4574a')).join('') : P('M-9 0v-9l9 -8l9 8v9z', '#c9825a') + P('M-3.500 0v-5q3.500 -4 7 0v5z', '#4a3530'));
  // lotes
  const L = d.l || [], corpo = L.map((l, i) => { const sd = l.sd || i * 13 + 5; const r = l.st === 'o' ? obra(l, y, sd) : l.pred || l.k === 'pre' ? predio(l, y, sd) : l.k === 'ban' ? banca(l, y) : l.k === 'est' ? estac(l) : (B.sys.bairroTxt.T[l.k] || {}).l ? loja(l, y, sd) : casa(l, y, sd); bk[i] = r; return r; });
  const poe = i => {
    const l = L[i]; if (!l) return ''; const x = CX[i], b = BY(i); let g = G(x, b, corpo[i].s);
    if (l.mu) g += Q(x + 48, b - 24, 5, 24, '#b98a66') + S(`M${x + 48} ${b - 16}h5M${x + 48} ${b - 8}h5`, '#96694a', 0.9);
    if (l.eu && !l.pred) g += G(x, b, P('M-7 0h14v3h-14z', '#c9bda8') + f(!l.pred, Q(-44, -15, 12, 9, '#ff5a4e', 1.5) + S('M-38 -6v6', '#7a6a5a', 1.6)));
    if (d.luz || l.luz) { for (let k = 0; k < 11; k++) g += C(x - 50 + k * 10, b + Math.max(corpo[i].topo, -84) + 4 + (k % 2) * 3, 1.900, ['#ff5a4e', '#ffe14a', '#4fd07a', '#5aa8ff'][k % 4]); }
    return g;
  };
  for (const i of [0, 1, 2]) s += poe(i);
  // fios e postes
  const tem = o && o.k === 'tenis', fios = y < 2062;
  if (fios) { for (const x of [119, 241]) s += S(`M${x} ${Y1 + 6}V24M${x - 9} 30h18`, '#6b5b4c', 2.4, RD) + S(`M${x} 44q8 -5 12 0`, '#6b5b4c', 1.4) + C(x + 13, 46, 2.400, '#ffe9a0'); s += S('M0 26Q60 38 119 28Q180 42 241 28Q300 38 360 26M0 31Q60 45 119 32Q180 48 241 32Q300 45 360 31', '#4a4250', 0.8); }
  else { for (const x of [119, 241]) s += S(`M${x} ${Y1 + 6}V52q0 -8 10 -8`, '#8d96a8', 2, RD) + C(x + 12, 45, 3, '#fff3b8'); if (tem) s += S(`M119 34V${Y1 + 6}M241 34V${Y1 + 6}`, '#6b5b4c', 2.2, RD) + S('M119 34Q180 48 241 34', '#4a4250', 0.9); }
  if (tem) { const N = Math.max(1, Math.min(11, o.n < 4 ? 1 : 1 + Math.floor(o.n / 5))), B0 = fios ? [119, 32, 180, 48, 241, 32] : [119, 34, 180, 48, 241, 34]; for (let k = 0; k < N; k++) { const t = N === 1 ? 0.5 : 0.08 + 0.84 * k / (N - 1), X = (1 - t) * (1 - t) * B0[0] + 2 * t * (1 - t) * B0[2] + t * t * B0[4], Y = (1 - t) * (1 - t) * B0[1] + 2 * t * (1 - t) * B0[3] + t * t * B0[5], eu = k === Math.floor(N / 2); s += tenis(X, Y, eu ? (o.n > 20 ? '#cfc8bd' : '#f4f0e6') : TEN[k % 8], eu ? 1 : 0.82); } bk.o = { x: 150, y: 30, w: 62, h: 38 }; }
  // gente da calçada de cima
  const calcada = i => {
    const l = L[i]; if (!l || l.st === 'o' || l.st === 'v' && l.k !== 'fec') return ''; const x = CX[i], b = BY(i); let g = '';
    if (CALC[l.k] && l.st === 'a') g += G(x, b, CALC[l.k]());
    if (l.p && l.st === 'a' && !l.pred) { const q = POSE[l.k] || [20, 11, ''], pp = gente(l.p, l.p.age, x + q[0], b + q[1], q[2], l.k === 'ban' ? 0.8 : 0.92); g += pp + f(MAOS[l.k] && !q[2], G(x + q[0], b + q[1], (MAOS[l.k] || (() => ''))(), 0.92)); }
    if (l.cone) for (let k = 0; k < l.cone; k++) g += G(x - 46 + k * 13, b + 15 + (k % 2) * 3, P('M-4 0l3 -11h2l3 11z', '#ff7a2e') + S('M-2.300 -4h4.600', '#ffffff', 1.800));
    if (l.galo) g += G(x + 42, b + 11, VA.bicho({ id: 'galo', first: 'Galo', species: 'Galinha' }), 1.1);
    if (l.folha) g += P(`M${x - 50} ${b + 12}q4 -9 11 -8t10 8z`, '#c98a3f') + S(`M${x - 44} ${b - 30}l3 6M${x - 30} ${b - 38}l-3 7M${x + 6} ${b - 34}l4 5`, '#d8a53f', 2.200, RD);
    if (l.k === 'ban' && l.st === 'a') g += Q(x - 14, b - 13, 28, 13, '#2a6aa8') + Q(x - 16, b - 15, 32, 3, '#fffaf0', 1);
    if (l.eu && l.p) g = gente(l.p, l.p.age, x + (l.pred ? 24 : -16), b + 10, 'oi', 0.96) + G(x + (l.pred ? 24 : -16), b - (l.p.age < 10 ? 20 : 30), P('M-4 -4h8l-4 5z', '#ff5a4e'));
    if (l.p2 && l.st === 'a') g += gente(l.p2, l.p2.age, x - 8, b + 11, '', 0.9);
    return g;
  };
  // o que ficou dos oito anos, pintado na parede ou no chão
  const oi = o && o.i != null ? o.i : 0, ox = CX[oi], ob = BY(oi);
  if (o && o.k === 'gol') { const gx = ox - 50; s += Q(gx - 2, ob - 27, 46, 27, mix(bk[oi].c.length === 7 ? bk[oi].c : '#cfc3b0', '#ffffff', 0.12)) + S(`M${gx + 3} ${ob}v-20l36 -3.500V${ob}`, '#ffffff', 2.600, RD + ' stroke-linejoin="round"') + f(o.m, S(`M${gx + 3} ${ob}v-20M${gx + 39} ${ob - 23}V${ob}`, '#ffffff', 3.600, RD)) + C(gx + 11, ob + 9, 3.4, '#ffffff') + C(gx + 11, ob + 9, 1.300, '#2b2f3f'); bk.o = { x: gx - 2, y: ob - 30, w: 46, h: 42 }; }
  if (o && o.k === 'mao') { const mx = ox + 45, my = ob + 7; s += Q(mx - 14, my - 7, 28, 14, '#ece5d6', 1) + mao(mx - 6, my, 0.95) + pata(mx + 7, my, 0.95) + f(o.m, Q(mx - 32, my - 7, 17, 14, '#ece5d6', 1) + mao(mx - 23, my + .5, 1.2)); bk.o = { x: mx - 20, y: my - 16, w: 36, h: 32 }; }
  for (const i of [0, 1, 2]) s += calcada(i);
  // rua: quebra-mola, tampinhas, carro, cachorro
  if (d.qm) s += Q(222, 150, 17, 38, '#5f6470', 3) + S('M225 153l11 7M225 163l11 7M225 173l11 7', '#ffc72e', 3);
  const car = um(R, CARROS);
  if (!d.jun) s += G(284, 184, carroF(car, y), 0.95) + f(e % 3 === 0 && y >= 2030, G(262 - 170, 166, `<g transform="scale(-1 1)">${carroF(um(R, CARROS), y)}</g>`, 0.8));
  if (o && o.k === 'tampa') { const l = RA.PT[o.I] || RA.PT.B; let k = 0; l.split('').forEach((c, r) => { const v = parseInt(c, 32); for (let q = 0; q < 5; q++) if (v & (16 >> q)) { k++; s += C(190 + q * 5.2, 153 + r * 5.200, 2.200, k % 7 === 3 ? '#e4574a' : k % 5 === 1 ? '#dfe5ea' : '#f2c53d'); } }); bk.o = { x: 183, y: 149, w: 36, h: 38 }; }
  // casas de baixo
  for (const i of [3, 4, 5]) s += poe(i);
  // árvore da rua
  const ax = 119, ay = Y2 + 10; if (d.arv === 0) s += Q(ax - 6, ay - 6, 12, 7, '#9a7146', 1.500) + `<ellipse cx="${ax}" cy="${ay - 6}" rx="6" ry="2.200" fill="#d9b27c"/>`; else if (d.arv === 2) s += G(ax, ay, S('M0 0v-17M0 -9l-5 -5M0 -12l5 -5', '#6b8a4a', 1.800, RD) + C(-5, -15, 3, '#6fb46a') + C(5, -18, 3, '#6fb46a') + C(0, -20, 3.4, '#6fb46a') + S('M5 0v-14', '#b08a5a', 1.1)); else s += arvore(ax, ay, 1.28, 0) + f(d.arv === 3, Q(ax - 8, ay - 20, 16, 8, '#ffffff', 1) + letra(ax, ay - 16, 'FICA', 5.600, 13, '#2f7a45'));
  bk.arv = { x: ax - 20, y: ay - (d.arv === 0 ? 16 : 56), w: 40, h: d.arv === 0 ? 30 : 60 };
  // telefone de lata: da janela da frente até a sua
  if (o && o.k === 'lata') { s += S(`M176 ${Y1 - 28}Q214 190 186 ${Y2 - 34}`, '#fff3cf', 1.7) + [[191, 150], [196, 196], [192, 240]].slice(0, o.n < 5 ? 1 : 3).map(([a, b]) => C(a + 3, b, 2, '#e4574a')).join('') + G(176, Y1 - 28, Q(-4, -5, 8, 7, '#c9d2db', 1) + S('M-4 -2.500h8', '#8fa0b0', 1)) + G(186, Y2 - 34, Q(-4, -3, 8, 7, '#c9d2db', 1) + S('M-4 .5h8', '#8fa0b0', 1)); bk.o = { x: 172, y: 146, w: 42, h: 92 }; }
  if (o && o.k === 'mao' && oi > 2) { const mx = ox + 45, my = ob + 7; s += Q(mx - 14, my - 7, 28, 14, '#ece5d6', 1) + mao(mx - 6, my, 0.95) + pata(mx + 7, my, 0.95) + f(o.m, Q(mx - 32, my - 7, 17, 14, '#ece5d6', 1) + mao(mx - 23, my + .5, 1.2)); }
  if (o && o.k === 'gol' && oi > 2) { const gx = ox - 50; s += Q(gx - 2, ob - 27, 46, 27, mix(bk[oi].c, '#ffffff', 0.12)) + S(`M${gx + 3} ${ob}v-20l36 -3.500V${ob}`, '#ffffff', 2.600, RD + ' stroke-linejoin="round"') + C(gx + 11, ob + 9, 3.4, '#ffffff'); }
  if (o && o.k === 'degrau') { const x = CX[4] + (L[4] && L[4].pred ? 0 : (L[4].sd % 3 === 0 ? 0 : L[4].sd % 3 === 1 ? 27 : 28)); s += P(`M${x - 11} ${Y2}h22v5h-13q-5 -.5 -9 -2.500z`, '#efe6d3') + P(`M${x - 13} ${Y2 + 5}h26v4h-15q-6 -.500 -11 -2.500z`, '#c4b79f'); bk.o = { x: x - 16, y: Y2 - 10, w: 32, h: 26 }; }
  for (const i of [3, 4, 5]) s += calcada(i);
  if (o && o.k === 'pato') { const px = 336, ofi = o.n >= 14; s += ofi ? S(`M${px} 226V186`, '#8d96a8', 2.400) + P(`M${px} 154l20 34h-40z`, '#ffc72e', ' stroke="#2a2130" stroke-width="2.200" stroke-linejoin="round"') + G(px + 1, 182, patoF(), 0.8) : G(ox - 30, ob - 6, Q(-21, -12, 42, 15, '#c98f55', 1.500) + letra(0, -8, 'CUIDADO', 6.400, 36, '#3b2314') + letra(0, -1.500, 'COM O PATO', 5.600, 38, '#3b2314')); bk.o = ofi ? { x: px - 20, y: 152, w: 40, h: 44 } : { x: ox - 53, y: ob - 22, w: 46, h: 26 }; if (o.m) s += G(232, 184, patoF(), 1.05); }
  // placa da rua
  const pl = d.pl || '', pw = 104, nova = d.pf === 2; s += S('M16 190V146', '#8d96a8', 2.600, RD) + Q(6, 142, pw, 17, nova ? '#1f5fae' : '#2f6f9f', 2.500) + Q(7.500, 143.500, pw - 3, 14, 'none', 2).replace('/>', ' stroke="#ffffff" stroke-width="1"/>');
  if (d.pf === 1) { const z = Math.min(11, (pw - 10) / larg(pl)); s += `<text x="${6 + pw / 2}" y="${n(150.5 + z * 0.35)}" font-size="${z.toFixed(1)}" font-weight="600" fill="#ffffff" ${FT}>${RA.torto(d.p0 || '', pl)}</text>`; } else s += letra(6 + pw / 2, 150.5, pl, 11, pw - 10, '#ffffff');
  if (o && o.k === 'placa') bk.o = { x: 4, y: 138, w: pw + 4, h: 25 }; else bk.pl = { x: 4, y: 138, w: pw + 4, h: 25 };
  // cachorro de todos
  if (d.cao) { s += G(142, 187, VA.bicho({ id: d.cao.n, first: d.cao.n, species: 'Cachorro' }), 1); bk.cao = { x: 124, y: 166, w: 38, h: 26 }; }
  if (d.jun) s += flamula(0, 118, 180, 122, 5) + flamula(180, 122, 360, 118, 9) + G(250, 183, S('M-9 0l18 -5M-9 -5l18 5', '#7a4a2a', 3.400, RD) + P('M-7 -4q-3 -9 3 -14q0 5 3 6q-1 -8 4 -12q0 7 4 11t0 9z', '#ff8a2a') + P('M-3 -4q-1 -5 3 -8q1 4 3 5q1 2 -1 3z', '#ffd84a'));
  if (o && o.hl && bk.o) { const b = bk.o; s += `<ellipse cx="${n(b.x + b.w / 2)}" cy="${n(b.y + b.h / 2)}" rx="${n(b.w / 2 + 9)}" ry="${n(b.h / 2 + 8)}" fill="none" stroke="#fff27a" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>`; }
  RA.toque = bk;
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${s}</svg>`;
};
// a placa mexida: o que mudou sai em letra de mão
RA.torto = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; let k = 0; while (k < a.length - i && k < b.length - i && a[a.length - 1 - k] === b[b.length - 1 - k]) k++; return `${B.esc(b.slice(0, i))}<tspan fill="#ffd84a" font-weight="700" font-style="italic" dy="-1.200">${B.esc(b.slice(i, b.length - k))}</tspan><tspan dy="1.200">${B.esc(b.slice(b.length - k))}</tspan>`; };
const mao = (x, y, k) => G(x, y, P('M-3 5q-2 -5 -.500 -7h6q1.500 2 0 7z', '#85765f') + S('M-2.400 -1l-1.200 -5M-.500 -1.500l-.300 -6M1.500 -1.500l.700 -5.500M3 0l2.600 -3.600M-3 2l-3 -1.500', '#85765f', 1.700, RD), k);
const pata = (x, y, k) => G(x, y, `<ellipse cx="0" cy="2" rx="3.400" ry="2.800" fill="#a89a84"/>` + C(-3.4, -1.5, 1.3, '#85765f') + C(-1.2, -3.2, 1.4, '#85765f') + C(1.2, -3.200, 1.4, '#85765f') + C(3.4, -1.5, 1.3, '#85765f'), k);
RA.int = { letra, larg, painel, parab, gente, carroF, mato, drone, vasoF }; // para o corte do prédio (js/sys/predio_arte.js)
})();
