/* BoboLife — Momentos desenhados (prefixo ar_): o pincel. Só desenho: não guarda estado, não sorteia nada do jogo e não mexe na vida.
   Ordem: cenas.js (tinta, gente, lugares, objetos) → cenas_quadros.js (um quadro por momento) → cenas_liga.js (que popup ganha qual quadro).
   Tela de 340x120, cortada no meio quando a faixa encolhe: o que importa (os rostos) mora entre y = 28 e y = 92.
   A gente é a do avatar (js/avatar.js) e a da janela (paisagem_arte.js); a hora, a estação, o tempo e a cidade são os mesmos da janela do topo. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const VA = B.sys.paisagemArte, VC = B.sys.paisagemCidades, VI = B.sys.paisagem, AV = B.av;
if (!VA || !VA.int || !VC || !VI || !AV) return;
const AR = B.sys.cenas = {};
const { n, hash, sorte, um, mix, tinge, banho } = VA.int;
const W = 340, H = 120;

// ---------- traços (a tela inteira já nasce sem preenchimento e com ponta redonda) ----------
const P = (d, c, e = '') => `<path d="${d}" fill="${c}"${e}/>`;
const S = (d, c, w = 2, e = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}"${e}/>`;
const C = (x, y, r, c, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"${e}/>`;
const E = (x, y, a, b, c, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${c}"${e}/>`;
const Q = (x, y, w, h, c, r = 0, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${r}"` : ''} fill="${c}"${e}/>`;
const G = (x, y, s, k = 1, e = '') => `<g transform="translate(${n(x)} ${n(y)})${k === 1 ? '' : ` scale(${typeof k === 'number' ? +k.toFixed(3) : k})`}"${e}>${s}</g>`;
const gira = (s, g, x = 0, y = 0) => `<g transform="rotate(${g} ${x} ${y})">${s}</g>`;
const T = (t, x, y, z, c = '#fff', o = {}) => `<text x="${n(x)}" y="${n(y)}" font-size="${n(z)}" font-family="${o.f || "Fredoka,Nunito,'Segoe UI',sans-serif"}" font-weight="${o.b || 700}" fill="${c}" text-anchor="${o.a || 'middle'}"${o.w ? ` textLength="${n(o.w)}" lengthAdjust="spacingAndGlyphs"` : ''}>${B.esc(t)}</text>`;
const vivo = (s, c) => `<g class="ar_${c}">${s}</g>`;
// tira o que a tela já traz de fábrica e encurta as cores: um rosto sai uns 20% menor
// e os contornos (cachos são dezenas de arquinhos) viram passos relativos, sem casa decimal que ninguém enxerga nesse tamanho
const NA = { m: 2, l: 2, h: 1, v: 1, c: 6, q: 4, s: 4, t: 2, a: 7, z: 0 };
const letra = t => t.charCodeAt(0) > 64;
const passo = (d, f) => { // `sol`: o último caractere escrito é letra, então o número seguinte não precisa de espaço
  const K = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g) || []; let i = 0, c = '', o = '', u = '', u2 = '', cx = NaN, cy = NaN, x = 0, y = 0, X = 0, Y = 0, mx = 0, my = 0, MX = 0, MY = 0, sol = false;
  const num = v => { v = Math.round(v * f) / f || 0; let t = '' + v; if (v && v < 1 && v > -1) t = v < 0 ? '-' + t.slice(2) : t.slice(1); o += v < 0 || sol ? t : ' ' + t; sol = false; return v; };
  while (i < K.length) {
    if (letra(K[i])) c = K[i++]; const l = c.toLowerCase(), r = c === l, a = K.slice(i, i += NA[l]).map(Number), L = u === l && l !== 'm' && l !== 'z' ? '' : l; u = l;
    if (l === 'z') { o += 'z'; x = mx; y = my; X = MX; Y = MY; continue; } if (L && l !== 'c') { o += L; sol = true; }
    if (l === 'h' || l === 'v') { if (l === 'h' && Math.abs(a[0]) < 0.1 && r) { o += '.01'; sol = false; continue; } const e = l === 'h' ? (r ? x + a[0] : a[0]) : r ? y + a[0] : a[0]; if (l === 'h') { X += num(e - X); x = e; } else { Y += num(e - Y); y = e; } continue; }
    if (l === 'a') { num(Math.max(a[0], 1 / f)); num(Math.max(a[1], 1 / f)); o += ' 0 ' + a[3] + a[4]; sol = false; const ex = r ? x + a[5] : a[5], ey = r ? y + a[6] : a[6]; if (Math.abs(ex - x) + Math.abs(ey - y) < 0.05) { o += '.01 0'; continue; } X += num(ex - X); Y += num(ey - Y); x = ex; y = ey; continue; }
    const X0 = X, Y0 = Y; let j0 = 0;
    if (l === 'c') { const g = j => [r ? x + a[j] : a[j], r ? y + a[j + 1] : a[j + 1]], p1 = g(0), p2 = g(2); if (Math.abs(p1[0] - 2 * x + cx) + Math.abs(p1[1] - 2 * y + cy) < 0.7) j0 = 2; const w = j0 ? 's' : 'c'; if (L || u2 !== w) { o += w; sol = true; } u2 = w; cx = p2[0]; cy = p2[1]; } else cx = NaN;
    for (let j = j0; j < a.length; j += 2) { const ex = r ? x + a[j] : a[j], ey = r ? y + a[j + 1] : a[j + 1], q = num(ex - X0), w = num(ey - Y0); if (j === a.length - 2) { X = X0 + q; Y = Y0 + w; x = ex; y = ey; } }
    if (l === 'm') { mx = x; my = y; MX = X; MY = Y; if (K[i] && !letra(K[i])) { c = r ? 'l' : 'L'; } }
  }
  return o;
};
let FEITO = new Map(); // o mesmo rosto volta na pergunta, na resposta e no popup seguinte
const curto = (s, f) => s.replace(/ d="(M[^"]+)"/g, (m, d) => { let r = FEITO.get(d); if (!r) { if (FEITO.size > 500) FEITO = new Map(); FEITO.set(d, r = ' d="' + passo(d, f) + '"'); } return r; });
// olhos, orelhas, bochechas e sobrancelhas vêm em par: cada par vira um traço só
const par = s => s.replace(/<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"([^>]*)\/><ellipse cx="([\d.]+)" cy="([\d.]+)" rx="\3" ry="\4"\5\/>/g, (m, a, b, r, q, e, c, d) => `<path d="M${a - r} ${b}a${r} ${q} 0 1 0 ${r * 2} 0a${r} ${q} 0 1 0 ${-r * 2} 0M${c - r} ${d}a${r} ${q} 0 1 0 ${r * 2} 0a${r} ${q} 0 1 0 ${-r * 2} 0"${e}/>`)
  .replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="(#\w+)"\/><circle cx="([\d.]+)" cy="([\d.]+)" r="\3" fill="\4"\/>/g, (m, a, b, r, f, c, d) => `<path d="M${a} ${b}h.01M${c} ${d}h.01" stroke="${f}" stroke-width="${n(r * 2)}"/>`)
  .replace(/<g (stroke="[^"]*" stroke-width="[^"]*")><path d="([^"]*)"\/><path d="([^"]*)"\/><\/g>/g, '<path d="$2$3" $1/>');
const cachos = s => s.replace(/A(\d\.?\d*) \1 0 0 1 [-\d.]+ [-\d.]+A\1 \1 0 0 1 /g, (m, r) => (r < 3 ? `A${r * 2} ${r * 2} 0 0 1 ` : m)); // quem está atrás ganha cachos maiores
const magro = s => s.replace(/ (stroke-linecap|stroke-linejoin)="round"| fill="none"/g, '').replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/g, '#$1$2$3').replace(/(\d\.\d)\d{4,}/g, '$1').replace(/(\d)\.0(?=\D)/g, '$1');
let UID = 0;
const grad = (cs, x, y, w, h) => { const i = 'ar_' + (++UID), m = cs.length - 1; return `<linearGradient id="${i}" x2="0" y2="1">${cs.map((c, j) => `<stop offset="${n(j / m)}" stop-color="${c}"/>`).join('')}</linearGradient>` + Q(x, y, w, h, `url(#${i})`); };

// ======================================================================
// GENTE
// ======================================================================
const PELE = p => B.SKINS[((p.av || {}).skin) | 0] || B.SKINS[2];
const CALCA = ['#33405e', '#4a4038', '#5b6f80', '#2f3542', '#6b5a7a', '#7a6a4e'];
// braços na caixa do avatar: [cotovelo x, y, mão x, y] do lado esquerdo e do direito de quem olha
const BR = {
  alto: [[2, 78, 8, 40], [98, 78, 92, 40]], oi: [0, [100, 84, 100, 48]], oiE: [[0, 84, 0, 48], 0], abraca: [0, [98, 104, 122, 100]], abracaE: [[2, 104, -22, 100], 0], abre: [[-4, 98, -26, 76], [104, 98, 126, 76]],
  segura: [[8, 122, 38, 118], [92, 122, 62, 118]], peito: [[8, 118, 40, 106], 0], boca: [[6, 116, 40, 70], [94, 116, 60, 70]], rosto: [0, [94, 114, 68, 66]], olho: [0, [96, 108, 64, 50]], aponta: [0, [102, 92, 128, 78]], apontaE: [[-2, 92, -28, 78], 0],
  mic: [0, [96, 116, 64, 72]], frente: [[10, 118, 26, 128], [90, 118, 74, 128]], estende: [0, [100, 112, 126, 106]], estendeE: [[0, 112, -26, 106], 0], cintura: [[-6, 108, 14, 130], [106, 108, 86, 130]], colo: [[4, 118, 40, 128], [96, 118, 60, 128]], solto: [[8, 116, 6, 140], [92, 116, 94, 140]]
};
// o avatar acaba no peito (y = 104); aqui a roupa continua para baixo
const desce = (s, f, pele) => s.replace(/d="M(-?[\d.]+) 104 Q([^"]*?) (-?[\d.]+) 104Z"/g, (m, a, q, b) => `d="M${a} 104 Q${q} ${b} 104V${f(a, b)}Z"`).replace(/V104M58/, 'V136M58').replace(/d="M([\d.]+) 105Q([^"]*?) ([\d.]+) 105Z"/, (m, a, q, b) => (pele ? `d="M${a} 105Q${q} ${b} 105V${pele}H${a}Z"` : m));
/* gente(p, x, y, k, o): x, y = centro do rosto; k = tamanho (1 = rosto de 46). o =
   m humor (92 gargalha · 72 sorri · 45 sério · 22 triste · 8 chora) · f roupa (tee, suit, school, coat, jail, knit, polo, guard...) · r peça do espelho + ck cor dela · k cor da roupa · h item de cabeça · tk cor
   b braços (nome ou lista) · pe corpo inteiro · saia · cal calça · an animação · pisca · dorme · ah boca aberta · gira · vira · gravata, veu, faixa: por cima */
const gente = (p, x, y, k = 0.8, o = {}) => {
  if (!p) return '';
  if (AR.vendo) AR.vendo.push([p, x, y, k]); // o gibi (gibi.js) precisa saber onde está cada rosto, para apontar o balão
  const a = p.age == null ? 30 : p.age, bb = a < 3, kd = a < 12, hr = bb ? 27 : kd ? 25 : 23, cy = bb ? 50 : kd ? 47 : 45, bw = bb ? 30 : kd ? 34 : 40, nk = cy + hr, m = o.m == null ? 72 : o.m;
  const q = Object.assign({}, p, { hap: m, bond: m, alive: true, rel: 'amigo' }); let op = p.id === 'me' && !o.uni && !(B.G && B.G.prison) ? { plain: true } : {}; // capelo, capacete e farda só entram em cena quando o quadro pede (uni)
  if (o.f || o.k || o.h || o.r) {
    const L = AV.look(q, { plain: true }), xx = Object.assign({}, L.x, { o: L.glasses || 'no' }), G0 = p.id === 'me' && B.G; delete xx.r; delete xx.t; if (o.r) { xx.r = o.r; xx.k = o.ck || 0; } if (o.t) { xx.t = o.t; xx.tk = o.tk; }
    op = { x: xx, ctx: { f: o.f || 'tee', k: o.k, h: o.h || '', b: L.bald, m: L.moda, d: G0 && (G0.dis || []).some(d => d.id === 'acne') ? ['a'] : [] } };
  }
  else if (o.t) op = { plain: true, x: Object.assign({}, p.id === 'me' ? AV.look(q, { plain: true }).x : (p.av || {}).x, { t: o.t, tk: o.tk }) };
  let s = B.avatar(q, op); if (s[1] !== 's') return ''; s = s.slice(s.indexOf('>') + 1, -6);
  const cm = s.match(/104Z" fill="(#[0-9a-f]{6})"/i), cor = cm ? cm[1] : '#8a8f9c', pl = PELE(p), claro = AV.lum(cor) > 0.8, som = AV.shade(cor, claro ? 0.88 : 0.82), ey = cy + 1, longa = /suit|coat|knit|guard|fire|astro|royal|chef|waiter|jail/.test(o.f || '') || cor === '#2f4a3a' || o.longa;
  if (o.pe) {
    const lg = kd ? 34 : 48, cal = o.cal || CALCA[hash(p.id + (p.first || '')) % 6], dx = kd ? 10 : 12;
    const pernas = (o.anda ? S(`M${50 - dx} 130L${50 - dx - 12} ${128 + lg}M${50 + dx} 130L${50 + dx + 10} ${122 + lg}`, o.saia ? pl : cal, 16) + S(`M${50 - dx - 13} ${134 + lg}h-7M${50 + dx + 15} ${127 + lg}l6 -4`, '#2b2535', 9) : S(`M${50 - dx} 130V${130 + lg}M${50 + dx} 130V${130 + lg}`, o.saia ? pl : cal, 16) + S(`M${50 - dx + 1} ${135 + lg}h-7M${50 + dx - 1} ${135 + lg}h7`, '#2b2535', 9))
      ;
    s = pernas + s + (o.saia ? P(`M${50 - bw + 5} 100L${50 - bw - 3} 152Q50 162 ${50 + bw + 3} 152L${50 + bw - 5} 100z`, cor) : ''); if (!o.saia) s = desce(s, (x0, x1) => `114Q${+x1 - 2} 138 50 138Q${+x0 + 2} 138 ${x0} 114`);
  } else if (!o.so) s = desce(s, x0 => `${o.corta || 190}H${x0}`, o.corta || 190);
  // expressão por cima da cara
  if (o.dorme || o.ah || o.pisca) {
    if (o.dorme) s += E(41, ey, 4.6, 5, pl) + E(59, ey, 4.6, 5, pl) + S(`M37 ${ey}q4 3.4 8 0M55 ${ey}q4 3.4 8 0`, '#2b2230', 2);
    if (o.ah) s += E(50, cy + 13, 7, 4, pl) + E(50, cy + 14, o.ah === 2 ? 6 : 4.2, o.ah === 2 ? 6.4 : 5, '#7a2030');
    if (o.pisca && m >= 15 && m <= 85) s += vivo(E(41, ey, 4.4, 4.8, pl) + E(59, ey, 4.4, 4.8, pl) + S(`M37.5 ${ey}h7M55.5 ${ey}h7`, '#2b2230', 1.8), 'p');
  }
  if (o.sobre) s += o.sobre({ cy, hr, nk, bw, T: cy - hr });
  if (s.includes(`${nk + 4}.6Q50`)) s = s.replace(/<path d="M[\d.]+ 105Q[^>]*>/, P(`M40 ${nk + 7}L43 ${nk + 2}V${nk - 5}H57V${nk + 2}L60 ${nk + 7}V${nk + 15}H40z`, pl)); // debaixo da camisa ninguém vê
  const nua = /alc|reg|omb|gv/.test(o.r), b = typeof o.b === 'string' ? BR[o.b] : o.b, w = kd ? 11 : 13, y0 = nk + 25;
  if (b) s += [0, 1].map(i => { const v = b[i]; if (!v) return ''; const xs = 50 + (i ? 1 : -1) * (bw - 7); return S(`M${v[0]} ${v[1]}L${v[2]} ${v[3]}`, longa ? som : pl, w - 1) + S(`M${xs} ${y0}L${v[0]} ${v[1]}`, nua ? pl : som, w) + (longa ? C(v[2], v[3], w * 0.46, pl) : ''); }).join('');
  if (o.mao) s += o.mao;
  const kk = +k.toFixed(3); s = curto(par(magro(k < 0.78 ? cachos(s.replace(/<path[^>]* opacity="0?\.(6|55)"\/>|<path d="M22 104Q[^>]*>/g, '')) : s)), k < 0.78 ? 1 : 2);
  if (o.gira) s = gira(s, o.gira, 50, cy);
  s = `<g transform="translate(${n(x - (o.vira ? -50 : 50) * k)} ${n(y - cy * k)}) scale(${o.vira ? '-' + kk + ' ' + kk : kk})"${o.op ? ` opacity="${o.op}"` : ''}>${s}</g>`;
  return o.an ? vivo(s, o.an) : s;
};
// gente ao longe: a mesma pessoa nos dez traços da janela; x, y = pés
const longe = (p, x, y, k = 1.5, pose = '', ex = {}) => (p ? G(x, y, (VA.pessoa(VA.cara(p, p.age == null ? 30 : p.age, { agora: 1 }), pose, ex)), k) : '');
// os que a paisagem ainda mostra como emoji ganham desenho aqui
const olho = (x, y) => C(x, y, 0.8, '#2b2230'), MEUS = {
  Papagaio: () => S('M-3 -2l-5 4', '#d4362b', 2.4) + P('M-4 0Q-8 -8 -1 -13Q6 -13 4 -6Q3 -1 -1 0z', '#3fbf6f') + C(2, -12, 4, '#3fbf6f') + P('M5 -14q4 0 3 5q-2 -1 -3.500 -2z', '#ffb627') + P('M-5 -2Q-6 -8 -1 -9Q1 -5 -2 -1z', '#2f8f5a') + olho(3, -13),
  Coelho: () => S('M4 -11v-7M7 -11l1 -7', '#e6ddd0', 2.6) + E(-2, -5, 7, 5, '#f0ece4') + C(5, -9, 4, '#f0ece4') + C(-9, -5, 2.2, '#ffffff') + C(8.6, -8.4, 0.8, '#ff8fa8') + olho(6, -10),
  Hamster: () => C(-2, -9, 1.8, '#c98a4b') + C(4, -9, 1.8, '#c98a4b') + E(0, -5, 7, 5, '#e0a865') + E(2, -3.4, 4, 3, '#fbf0dc') + C(7, -5.4, 0.8, '#ff8fa8') + olho(4, -6.6),
  Peixe: () => Q(-11, -15, 22, 15, '#bfe6f2', 3) + Q(-11, -12, 22, 12, '#7fc6e2', 3) + P('M-3 -6l-5 -3v6z', '#ff8a3d') + E(1, -6, 5, 3, '#ff8a3d') + olho(4, -7) + S('M8 -9h.01M7 -11h.01', '#ffffff', 1.4),
  Tartaruga: () => S('M-5 -1v0M5 -1v0', '#9ad08a', 4) + P('M-9 -2Q-8 -11 0 -11Q8 -11 9 -2z', '#4f9a5c') + S('M-4 -9l-2 6M3 -10l2 7M-6 -6h12', '#3f7f4c', 1) + C(12, -5, 3, '#9ad08a') + olho(13, -6)
};
const bicho = (b, x, y, k = 1.6) => (b ? G(x, y, MEUS[b.species] ? MEUS[b.species]() : magro(VA.bicho(b)), k) : '');
// quem não tem nome na vida: sempre a mesma pessoa para a mesma semente
const fig = (sd, age, g, x = {}) => { const h = hash('ar' + sd), r = i => Math.floor(AV.rng(h, i) * 1000); return Object.assign({ id: 'ar' + sd, first: 'F' + (h % 97), g: g || (h & 1 ? 'f' : 'm'), age, alive: true, av: { skin: r(1) % 7, hair: r(2) % 6, style: r(3) % 6, eye: r(4) % 4, glasses: r(5) % 5 === 0, beard: r(6) % 2 === 0, freckles: false, tx: r(7) % 4, cs: r(8) % 100 } }, x); };
const gatinho = (x, y, c = '#4a3b3a', k = 1.5) => G(x, y, magro(VA.int.gato(c)), k);
const cachorrinho = (x, y, c = '#c98a4b', k = 1) => G(x, y, S('M-9 0V-6M-6 0V-6M5 0V-6M8 0V-6', c, 3) + P('M-11 -5Q-12 -13 -4 -13H6Q11 -13 11 -5z', c) + S('M-11 -11q-5 -2 -4 -7', c, 2.6) + C(12, -16, 6, c) + P('M8 -21l-3 7l5 0z', '#8a5a34') + C(14, -17, 1, '#2b2230') + C(18, -14.6, 1.6, '#2b2230'), k);
const pombo = (x, y, k = 1, c = '#8b95a5') => G(x, y, S('M-1 0v-3M2 0v-3', '#e8604f', 1) + P('M-10 -4Q-4 -12 4 -9L6 -13Q9 -16 11 -12L13 -11L11 -10Q10 -3 1 -3z', c) + C(9, -12, 0.8, '#2b2230'), k);

// ======================================================================
// LUZ E LUGAR
// ======================================================================
const CEU = {
  d: { g: ['#86cdf0', '#e3f5fb'] }, m: { g: ['#a4d8f2', '#fff0d2'], b: ['#ffd9a0', 0.1], p: ['#ffd9a0', 0.03] }, t: { g: ['#7d8fca', '#f4a98c', '#ffe0a0'], b: ['#e9825a', 0.24], p: ['#e9825a', 0.08] }, a: { g: ['#7f9bd4', '#f3c3c4', '#ffe6c4'], b: ['#c79ac0', 0.2], p: ['#c79ac0', 0.06] },
  n: { g: ['#111a40', '#34467f'], b: ['#18214e', 0.55], p: ['#2a3060', 0.16], n: 1 }, chuva: { g: ['#8fa6b5', '#d3dfe3'], b: ['#8496a3', 0.3], p: ['#8496a3', 0.08] }, neve: { g: ['#b3c8d8', '#eef4f7'], b: ['#b9cbd8', 0.2] }
};
const luz = z => (z.t === 'chuva' && z.h !== 'n' ? CEU.chuva : z.t === 'neve' && z.h !== 'n' ? CEU.neve : CEU[z.h] || CEU.d);
const tintas = z => {
  const e = z.e, q = 'qu'.includes(z.ct.k), T = { a: '#b7c9d6', b: '#9db4c6', c: '#6f8798', v: '#94c78b', V: '#4f9566', g: '#a5d67c', G: '#8cc468', m: '#58b4cf', n: '#dff4fa', w: z.noite ? '#ffd87a' : '#c3e4ee', j: z.noite ? '#ffdf8a' : '#ffffff' };
  if (e === 'o' && !q) { T.v = '#e0b15c'; T.V = '#c98446'; T.g = '#c9c77e'; T.G = '#b3ae66'; } if (e === 'i' && !q) { T.v = '#a9b890'; T.V = '#76906c'; T.g = '#bfc78c'; T.G = '#a7b076'; } if (z.t === 'neve') { T.v = '#e3ecf1'; T.V = '#9cb8ab'; T.g = '#f2f6f9'; T.G = '#dde7ee'; } if (['sertao', 'cerrado'].includes(z.ct.t) && e !== 'v') { T.g = '#e0c987'; T.G = '#ccb16c'; }
  return T;
};
const nuvem = (x, y, k, c = '#ffffff', o = 0.9) => P(`M${n(x)} ${n(y)}q${n(-4 * k)} ${n(-9 * k)} ${n(7 * k)} ${n(-9 * k)}q${n(4 * k)} ${n(-9 * k)} ${n(15 * k)} ${n(-4 * k)}q${n(11 * k)} ${n(-4 * k)} ${n(12 * k)} ${n(5 * k)}q${n(9 * k)} ${n(2 * k)} ${n(4 * k)} ${n(8 * k)}z`, c, ` opacity="${o}"`);
const ceu = (z, h = 90, o = {}) => {
  const K = luz(z), R = z.R, sx = o.sx || 282; let s = grad(K.g, 0, 0, W, h);
  if (K.n) { if (z.t !== 'chuva') s += S(Array.from({ length: 14 }, () => `M${n(R() * W)} ${n(4 + R() * (h - 34))}h.01`).join(''), '#ffffff', 1.5, ' opacity=".8"') + P(`M${sx} 12a11 11 0 1 0 10 15a9 9 0 0 1 -10 -15z`, '#fff3cf'); }
  else if (!z.t || z.t === 'nublado') s += z.h === 't' || z.h === 'a' ? C(sx, h - 16, 20, '#fff0c4', ' opacity=".45"') + C(sx, h - 16, 13, '#fff6dc') : C(sx, 20, 15, '#fff3b8', ' opacity=".5"') + C(sx, 20, 10, '#ffe566');
  const q = z.t === 'chuva' ? 3 : z.t ? 2 : 1; for (let i = 0; i < q; i++) s += nuvem(24 + (i + R() * 0.6) * 280 / q, 18 + R() * 12, 0.9 + R() * 0.5, K.n ? '#4a5c98' : z.t === 'chuva' ? '#e6edf0' : '#ffffff', K.n ? 0.6 : 0.85);
  return s;
};
// ao ar livre: céu, a cidade de verdade no horizonte e o chão. o = { y horizonte, cx, k tamanho da cidade, chao: 'rua' | 'grama' | 'areia' | 'patio' }
const fora = (z, o = {}) => {
  z.ar = 1;  const y = o.y || 78, K = luz(z), t = z.ct.t; let c = '';
  if (o.k !== 0) c = P(`M0 ${y}Q40 ${y - 15} 96 ${y - 6}T200 ${y - 9}T340 ${y - 5}V${y}z`, '$v', ' opacity=".6"') + G(o.cx || 210, y, z.ct.a(), o.k || 1.15);
  const gr = { rua: ['#b9bec6', '#d3d7dc'], areia: ['#f3dfae', '#e6cc90'], patio: ['#d8c3a0', '#c7ae86'], grama: ['$g', '$G'] }[o.chao || 'grama'];
  c += (o.chao === 'areia' ? Q(0, y - 1, W, 14, '$m') + S(`M30 ${y + 4}h26M120 ${y + 7}h34M236 ${y + 4}h30`, '$n', 1.6) + P(`M0 ${y + 12}Q60 ${y + 6} 130 ${y + 12}T250 ${y + 10}T340 ${y + 12}V120H0z`, gr[0]) : Q(0, y, W, H - y, gr[0]) + (o.chao === 'rua' ? S(`M-6 ${y + 27}H350`, '#ffffff', 2.4, ' stroke-dasharray="20 16"') + Q(0, y, W, 6, gr[1]) : P(`M0 ${y + 16}Q80 ${y + 8} 170 ${y + 15}T340 ${y + 12}V120H0z`, gr[1])));
  return ceu(z, y + 2, o) + banho(c, tintas(z), [K.b]);
};
const chuva = z => (z.t === 'chuva' ? S(Array.from({ length: 26 }, (_, i) => `M${n(((i * 47) % 350) + z.R() * 9)} ${n(((i * 29) % 108))}l-3 9`).join(''), '#eef6fa', 1.2, ' opacity=".7"') : z.t === 'neve' ? S(Array.from({ length: 26 }, (_, i) => `M${n(((i * 53) % 340) + z.R() * 9)} ${n((i * 31) % 116)}h.01`).join(''), '#ffffff', 2.8) : '');
const folhas = z => (z.t || z.noite ? '' : vivo(z.e === 'p' ? S(`M${n(40 + z.R() * 60)} 30l3 1.5M${n(200 + z.R() * 90)} 44l3 1M${n(130 + z.R() * 60)} 18l3 1.5`, '#f9b9cf', 2.6) : z.e === 'o' ? P(`M${n(50 + z.R() * 60)} 34q5 -6 9 0q-4 6 -9 0zM${n(220 + z.R() * 70)} 22q5 -6 9 0q-4 6 -9 0z`, '#d98a2f') : S(`M${n(60 + z.R() * 200)} ${n(18 + z.R() * 14)}q3 -4 6 0q3 -4 6 0`, '#5c6670', 1.5), 'f'));
// janela com o mundo lá fora
const janela = (z, x, y, w, h, o = {}) => {
  const K = luz(z), v = `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${grad(K.g, 0, 0, w, h)}${K.n ? P(`M${n(w * 0.7)} 7a7 7 0 1 0 7 10a6 6 0 0 1 -7 -10z`, '#fff3cf') : z.t !== 'chuva' ? C(w * 0.76, h * (z.h === 't' ? 0.62 : 0.26), 6, '#ffe89a') : ''}${o.nu ? '' : banho(G(w * 0.42, h, z.ct.a().replace(/<path[^>]*(dasharray|stroke-width="(0|1"))[^>]*>/g, ''), o.k || 0.62), tintas(z), [K.b])}${z.t === 'chuva' ? S(`M${n(w * 0.2)} 4l-2 7M${n(w * 0.5)} 14l-2 7M${n(w * 0.8)} 6l-2 7M${n(w * 0.34)} ${n(h * 0.6)}l-2 7M${n(w * 0.7)} ${n(h * 0.7)}l-2 7`, '#eef6fa', 1.2) : ''}</svg>`;
  const m = o.m || '#fbf6ea'; return Q(x - 3, y - 3, w + 6, h + 6, m, 2) + v + S(`M${x + w / 2} ${y}v${h}` + (h > 34 ? `M${x} ${n(y + h / 2)}h${w}` : ''), m, 2.4) + Q(x - 6, y + h + 2, w + 12, 4, AV.shade(m, 0.9), 1) + (o.cort ? P(`M${x - 8} ${y - 6}h${n(w * 0.3)}Q${n(x + w * 0.2)} ${n(y + h * 0.6)} ${x - 6} ${y + h + 4}zM${x + w + 8} ${y - 6}h${n(-w * 0.3)}Q${n(x + w * 0.8)} ${n(y + h * 0.6)} ${x + w + 6} ${y + h + 4}z`, o.cort) : '');
};
// dentro de casa: parede da casa da pessoa (sempre a mesma na vida), rodapé e piso
const PAREDE = ['#e6d5b4', '#b9d2cc', '#d8c6d6', '#e8c9ae', '#c6d2ae', '#b9c8de', '#eddb9f', '#d9b0a0'];
const dentro = (z, o = {}) => {
  const c = o.c || PAREDE[(z.vida + (z.casa || 0)) % 8], y = o.y || 100, d = AV.shade(c, 0.94), pp = o.pp == null ? z.vida % 3 : o.pp;
  let s = Q(0, 0, W, H, c) + (pp === 1 ? S('M14 0V120M42 0V120M70 0V120M98 0V120M126 0V120M154 0V120M182 0V120M210 0V120M238 0V120M266 0V120M294 0V120M322 0V120', d, 12, ' stroke-linecap="butt"') : pp === 2 ? S(Array.from({ length: 27 }, (_, i) => `M${20 + (i % 9) * 38 + (Math.floor(i / 9) % 2) * 19} ${14 + Math.floor(i / 9) * 30}h.01`).join(''), d, 7) : '');
  s += Q(0, y, W, H - y, o.piso || '#b98a5a') + Q(0, y - 4, W, 4, AV.shade(c, 1.12));
  return z.noite ? tinge(s, ['#3a2f52', o.breu || 0.2]) + E(170, 60, 190, 80, '#ffd98a', ' opacity=".14"') : s;
};
const bant = (x0, y0, x1, y1, b, cs = ['#ff6f61', '#ffd23f', '#5bc0eb', '#7fd08a', '#c59bf0'], tri) => { // cordão de bandeirinhas
  const m = Math.floor(Math.abs(x1 - x0) / 17), L = cs.map(() => ''); for (let i = 0; i <= m; i++) { const t = i / m, x = x0 + (x1 - x0) * t, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * b + t * t * y1; L[i % cs.length] += tri ? `M${n(x - 5)} ${n(y)}h10l-5 11z` : `M${n(x - 5)} ${n(y)}h10v12l-5 -4l-5 4z`; }
  return S(`M${x0} ${y0}Q${(x0 + x1) / 2} ${b} ${x1} ${y1}`, '#8a6a4e', 1.2) + cs.map((c, i) => P(L[i], c)).join('');
};
const XS = Array.from({ length: 68 }, (_, i) => i * 5 + 2);
const confete = (z, m = 25) => ['#ff5a4e', '#ffc83d', '#3fbf6f', '#4d7cfe', '#f2709c'].map(c => S(Array.from({ length: Math.ceil(m / 5) }, () => `M${um(z.R, XS)} ${Math.round(z.R() * 100)}l${z.R() < 0.5 ? 1 : -1} 2`).join(''), c, 3)).join('');
const balao = (x, y, c, k = 1) => vivo(G(x, y, S('M0 15q-4 14 2 34', '#8a8f9c', 1) + E(0, 0, 11, 14, c) + P('M-3 13h6l-3 4z', c) + S('M-5 -6q1 -3 4 -4', '#ffffff', 2, ' opacity=".6"'), k), 'b');
const coracao = (x, y, k = 1, c = '#ff5a6e') => P(`M${n(x)} ${n(y + 7 * k)}C${n(x - 13 * k)} ${n(y - 2 * k)} ${n(x - 6 * k)} ${n(y - 11 * k)} ${n(x)} ${n(y - 4 * k)}C${n(x + 6 * k)} ${n(y - 11 * k)} ${n(x + 13 * k)} ${n(y - 2 * k)} ${n(x)} ${n(y + 7 * k)}z`, c);
const mesa = (y, c = '#a9704a', toalha) => Q(0, y, W, H - y, toalha || c) + Q(0, y, W, 4, toalha ? '#ffffff' : AV.shade(c, 1.2), 0, ' opacity=".55"');
const quadro = (x, y, w, h, s = '', c = '#8a5a34') => Q(x - 3, y - 3, w + 6, h + 6, c, 1.5) + Q(x, y, w, h, '#fbf6ea') + s;
const planta = (x, y, k = 1, c = '#c9694a') => G(x, y, S('M0 -13Q-13 -20 -13 -34M0 -13Q-3 -28 1 -42M0 -13Q12 -22 14 -33M0 -13Q-6 -20 -16 -23M0 -13Q8 -18 17 -20', '#4f9a5c', 4) + P('M-10 -14h20l-3 14h-14z', c), k);
const bolo = (x, y, m, k = 1) => G(x, y, E(0, 0, 34, 5, '#ffffff') + Q(-27, -19, 54, 19, '#f7b5c4', 3) + P('M-27 -19H27V-12Q22 -5 18 -12Q13 -5 9 -12Q4 -5 0 -12Q-4 -5 -9 -12Q-13 -5 -18 -12Q-22 -5 -27 -12z', '#fffaf0') + (m > 9 ? [...String(m)].map((d, i, L) => T(d, (i - (L.length - 1) / 2) * 12, -20, 20, ['#ff5a4e', '#4d7cfe', '#3fbf6f'][i])).join('') + vivo(P([...String(m)].map((d, i, L) => `M${(i - (L.length - 1) / 2) * 12} -44q4 5 0 8q-4 -3 0 -8z`).join(''), '#ffb627'), 'p2') : S(Array.from({ length: Math.max(1, m) }, (_, i) => `M${n((i - (m - 1) / 2) * Math.min(9, 46 / m))} -20v-8`).join(''), '#5bc0eb', 2.6) + vivo(P(Array.from({ length: Math.max(1, m) }, (_, i) => `M${n((i - (m - 1) / 2) * Math.min(9, 46 / m))} -38q3.5 4 0 7q-3.5 -3 0 -7z`).join(''), '#ffb627'), 'p2')), k);
const buque = (x, y, k = 1, sd = 0) => G(x, y, P('M-7 0L0 20L7 0z', '#4f9a5c') + ['#ff8fa8', '#ffffff', '#ffd166', '#c59bf0'].map((c, i) => S(['M-7 -3h.01M3 -9h.01', 'M0 -2h.01M-4 -8h.01', 'M7 -4h.01', 'M-1 -12h.01'][(i + sd) % 4], c, 8)).join(''), k);
const caixa = (x, y, w, h, t = '') => Q(x, y, w, h, '#cfa06a', 1.5) + Q(x, y, w, h * 0.2, '#b98a55', 1.5) + Q(x + w / 2 - 3, y, 6, h, '#e8d3a8') + (t ? T(t, x + w / 2, y + h * 0.72, Math.min(9, w / t.length * 1.5), '#6b4426') : '');
const mala = (x, y, k = 1, c = '#ff8a3d') => G(x, y, S('M-7 -30v-9h14v9', '#4a4f5c', 2.6) + Q(-16, -31, 32, 31, c, 5) + S('M-8 -30V-1M8 -30V-1', AV.shade(c, 0.8), 2) + S('M-10 1h.01M10 1h.01', '#2b2535', 5), k);
const casinha = (x, y, k, c = '#ffe3a8', t = '#c9694a', o = {}) => G(x, y, P('M-34 0V-32H34V0z', c) + P('M-41 -30L0 -58L41 -30z', t) + Q(-8, -23, 17, 23, o.porta || '#7a5136', 1.5) + C(5.5, -11, 1.4, '#ffe29a') + Q(-28, -24, 14, 13, z2(o.luz), 1) + Q(15, -24, 14, 13, z2(o.luz), 1) + S('M-21 -24v13M-28 -17.5h14M22 -24v13M15 -17.5h14', '#ffffff', 1.4), k);
const z2 = l => (l ? '#ffd87a' : '#bfe3ee');
const arvore = (x, y, k = 1, z) => { const V = z ? tintas(z) : { V: '#4f9566', v: '#94c78b' }, K = z ? luz(z).b : 0, s = S('M0 0V-30M0 -18l9 -9', '#8a6a4e', 5) + C(0, -46, 20, V.V) + C(-13, -34, 13, V.V) + C(14, -35, 13, V.V) + C(-6, -51, 11, V.v); return G(x, y, K ? tinge(s, K) : s, k); };
const lousa = (x, y, w, h, s = '') => Q(x - 4, y - 4, w + 8, h + 8, '#a9784d', 2) + Q(x, y, w, h, '#2f6b55') + s + Q(x + w / 2 - 14, y + h + 1, 28, 3, '#f4f1ea', 1);
const plateia = (z, y, c = '#1d1830', m = 12, maos) => { let s = '', a = ''; for (let i = 0; i < m; i++) { const x = 8 + i * (330 / (m - 1)) + z.R() * 6 - 3, d = z.R() * 7; s += `M${n(x - 9)} ${n(y + d)}a9 9 0 1 1 18 0a9 9 0 1 1 -18 0M${n(x - 17)} 122Q${n(x - 16)} ${n(y + d + 10)} ${n(x)} ${n(y + d + 9)}Q${n(x + 16)} ${n(y + d + 10)} ${n(x + 17)} 122z`; if (maos && z.R() < 0.55) a += `M${n(x + 11)} ${n(y + d + 16)}L${n(x + 15)} ${n(y + d - 17)}`; } return (a ? vivo(S(a, c, 5), 'f') : '') + P(s, c); };
const holofote = (x, a, b, c = '#fff3c0', o = 0.22) => P(`M${x} -4L${a} 122H${b}z`, c, ` opacity="${o}"`);
const mic = (x, y, k = 1, g = 0) => G(x, y, gira(S('M0 0V20', '#3a3f4a', 5) + C(0, -3, 6.5, '#8b93a3') + S('M-5 -4h10M0 -9v11', '#5d6673', 1), g), k);
const vapor = (x, y) => vivo(S(`M${x} ${y}q-3 -4 0 -8t0 -8M${x + 6} ${y - 1}q-3 -4 0 -8t0 -7`, '#ffffff', 2, ' opacity=".7"'), 'f');
const canudo = (x, y, g = -20, k = 1) => G(x, y, gira(Q(-13, -4, 26, 8, '#fff6df', 3) + S('M0 -4V4', '#ff5a4e', 3.4), g), k);
const presente = (x, y, w, h, c = '#4d7cfe', f = '#ffd23f') => Q(x, y, w, h, c, 2) + S(`M${x + w / 2} ${y}v${h}M${x} ${n(y + h * 0.4)}h${w}`, f, 3) + S(`M${x + w / 2} ${y}q-9 -10 -10 -2q1 3 10 2q9 -10 10 -2q-1 3 -10 2`, f, 2.4);

AR.kit = { W, H, P, S, C, E, Q, G, T, gira, vivo, magro, curto, passo, grad, gente, longe, bicho, fig, gatinho, cachorrinho, pombo, luz, tintas, nuvem, ceu, fora, chuva, folhas, janela, dentro, bant, confete, balao, coracao, mesa, quadro, planta, bolo, buque, caixa, mala, casinha, arvore, lousa, plateia, holofote, mic, vapor, canudo, presente, n, hash, sorte, um, mix, tinge, banho, PELE, BR };

// ======================================================================
// O MOMENTO: quem está na vida, a hora, a estação e a cidade (os mesmos da janela do topo)
// ======================================================================
const seg = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
AR.momento = (G, ev, c, o0 = {}) => {
  const eu = p => (p && p.id === 'me' ? G.me : p), o = Object.assign({}, o0, o0.colo ? { colo: o0.colo.map(eu) } : null);
  const me = G.me, a = me.age, d = seg(() => VI.cena(G, VI.lugar(G)), { h: 'd', e: 'v', t: '', c: G.city, p: G.country, l: 'pais' });
  const vida = hash(String(G.vi && G.vi.s) + (me.first || '')), sem = hash(vida + '|' + ev + '|' + a), perto = p => seg(() => B.sys.home.perto(G, p), true);
  const viva = (G.npcs || []).filter(p => p && p.alive && p.rel !== 'pet' && !p.away), rel = (...r) => viva.filter(p => r.includes(p.rel) && perto(p)).sort((x, y) => (y.bond || 0) - (x.bond || 0));
  const z = { G, me, a, ev, c: c || {}, sem, R: sorte(sem), vida, h: d.h, e: d.e, t: d.t, x: d.x, lugar: d.l, ct: VC.de(d.c, d.p), cidade: d.c, p: d.p, br: d.p === 'BR', o };
  z.noite = z.h === 'n'; z.f = me.g === 'f';
  z.mae = rel('mae')[0]; z.pai = rel('pai')[0]; z.pais = viva.filter(p => ['mae', 'pai'].includes(p.rel) && perto(p)); z.avos = rel('avo'); if (!z.pais.length && z.avos.length) z.pais = z.avos.slice(0, 2); if (!z.pais.length) z.pais = rel('padrasto', 'tio').slice(0, 1);
  z.par = viva.find(p => ['conjuge', 'noivo', 'namorado'].includes(p.rel)); z.filhos = viva.filter(p => (p.rel === 'filho' || p.rel === 'enteado') && perto(p)).sort((x, y) => x.age - y.age); z.irmaos = rel('irmao'); z.netos = rel('neto'); z.amigos = rel('melhoramigo', 'amigo');
  z.pets = (G.npcs || []).filter(p => p && p.alive && p.rel === 'pet' && p.species !== 'ET marciano'); z.gato = z.pets.find(p => p.species === 'Gato'); z.cao = z.pets.find(p => p.species === 'Cachorro');
  // quem o popup trouxe: na ordem em que o evento montou
  z.quem = c && typeof c === 'object' ? Object.values(c).flat().filter(p => p && typeof p === 'object' && p.first && p.av && p.rel !== 'pet' && p.id !== 'me' && p.alive !== false) : [];
  z.q = z.quem[0];
  z.fam = a < 18 ? z.pais.concat(z.irmaos.slice(0, 2), z.avos) : [z.par].concat(z.filhos.slice(0, 3), z.pais, z.irmaos.slice(0, 1), z.netos.slice(0, 2)); z.fam = z.fam.filter((p, i, L) => p && L.indexOf(p) === i);
  z.turma = i => z.amigos.filter(p => Math.abs(p.age - a) < 5)[i] || fig(vida + 'tu' + i, Math.max(3, a), (i + vida) % 2 ? 'f' : 'm');
  z.fig = (k, age, g, x) => fig(vida + k, age, g, x);
  // par, crush, quem o evento só chama de “alguém”: o gênero é o que o evento sorteou, e o rosto fica guardado para quando a pessoa entrar na vida (cenas_liga.js)
  z.J = G.job ? seg(() => B.jobDef(G.job.id), {}) || {} : 0; z.aut = G.job && seg(() => B.sys.emprego.aut(G), 0); z.chefe = (G.npcs || []).find(p => p.rel === 'chefe' && p.alive);
  z.alguem = ida => z.novo || (z.novo = fig(sem + 'novo', ida || a, [c && c.g, c && c.cg].find(g => g === 'm' || g === 'f') || (me.orient === 'g' ? me.g : me.orient === 'b' ? (sem & 1 ? 'f' : 'm') : z.f ? 'm' : 'f')));
  // a pessoa no ano: sem coroa, sem óculos de famoso quando a cena é de casa
  z.eu = function (x, y, k, ob = {}) { return gente(Object.assign({}, me, ob.age != null ? { age: ob.age } : null), x, y, k, Object.assign({ pisca: 1, m: this.o.m }, ob)); };
  return z;
};
// o quadro pronto; se faltar peça, devolve vazio e o popup fica com o emoji de sempre
AR.desenha = (nome, z0, m) => { // m = cara do resultado; cada desenho parte da mesma semente, para a cena não mudar entre a pergunta e a resposta
  const f = AR.quadros && AR.quadros[nome], z = Object.assign({}, z0, { R: sorte(z0.sem), o: m == null ? z0.o : Object.assign({}, z0.o, { m }) }); if (!f) return ''; let r, v = 0; try { r = f(z); } catch (e) { console.error('cena', nome, e); return ''; } if (!r) return '';
  return `<svg class="ar_s" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${B.esc('Desenho: ' + r[1])}" fill="none" stroke-linecap="round" stroke-linejoin="round">${curto(magro(r[0] + (z.ar ? chuva(z) : '')), 2).replace(/<g class="ar_([bf]|p2)">/g, x => (v++ ? '<g>' : x))}</svg>`; // além do piscar, só uma coisa se mexe
};
})();
