/* BoboLife — Cartões-postais: o desenho (prefixo pc_). Só desenho, sem estado e sem DOM: recebe um cartão pronto e devolve SVG 600 x 400.
   Os rostos são os do jogo (js/sys/filme_cena.js); cada destino tem a sua cena, e o que deu errado na viagem aparece nela.
   x = { i destino, t título, g frase impressa, q [você, quem foi...] (p pessoa com a idade da época, ou pet), mk marca do imprevisto,
         y ano, sd semente, hj ano de hoje (o papel envelhece), al 'posto' | 'sala' | 'rodo' (a viagem que virou outra coisa) }
   CARREGAR DEPOIS de cartaz.js e filme_cena.js. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const CZ = B.cartaz, AT = B.sys.filme && B.sys.filme.arte;
if (!CZ || !AT) return;
const PA = B.sys.postalArte = {};
const n1 = v => Math.round(v * 10) / 10;
const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${f}"${ex}/>`;
const C = (x, y, r, f, ex = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}"${ex}/>`;
const E = (x, y, a, b, f, ex = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}"${ex}/>`;
const P = (d, f, ex = '') => `<path d="${d}" fill="${f}"${ex}/>`;
const L = (d, s, w = 2, ex = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"${/linecap/.test(ex) ? '' : ' stroke-linecap="round"'} stroke-linejoin="round"${ex}/>`;
const G = (s, x, y, k = 1, rot = 0, ex = '') => `<g transform="translate(${n1(x)} ${n1(y)})${rot ? ` rotate(${n1(rot)})` : ''}${k === 1 ? '' : ` scale(${Array.isArray(k) ? k.join(' ') : k})`}"${ex}>${s}</g>`;
const op = v => ` opacity="${v}"`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const mix = AT.mix, esc = (c, k) => mix(c, '#000000', k), cla = (c, k) => mix(c, '#ffffff', k);
const ob = (k, x, y, t, o) => CZ.obj(k, x, y, t, o);
const FT = { sans: "'Nunito','Avenir Next','Segoe UI',Roboto,sans-serif", cond: "'Avenir Next Condensed','Roboto Condensed','Arial Narrow',sans-serif-condensed,sans-serif", serif: "Georgia,'Noto Serif','Times New Roman',serif", mao: "'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',casual,cursive", maq: "'American Typewriter','Courier New',monospace" };
// texto miúdo com largura segura: w corta o tamanho, nunca a palavra
const LC = c => /[ijl.,:;!'’|·]/.test(c) ? 0.27 : /[ftrI \-()"“”]/.test(c) ? 0.34 : /[mw]/.test(c) ? 0.84 : /[MW]/.test(c) ? 0.92 : /[A-ZÀ-Ý&%]/.test(c) ? 0.67 : /[0-9$?]/.test(c) ? 0.57 : /[csxzvyk]/.test(c) ? 0.5 : 0.56;
const larg = PA.larg = (t, z, f, ls = 0) => { let s = 0; for (const c of String(t)) s += f === 'maq' ? 0.6 : LC(c); return s * z * ({ cond: 0.84, mao: 1.08 }[f] || 1) + ls * (String(t).length - 1); };
const T = PA.T = (t, x, y, z, o = {}) => { const f = o.f || 'sans', ls = o.ls || 0, w = larg(t, z, f, ls), k = o.w && w > o.w ? o.w / w : 1; return `<text x="${n1(x)}" y="${n1(y)}" font-family="${FT[f]}" font-size="${n1(z * k)}" font-weight="${o.b || 700}"${o.i ? ' font-style="italic"' : ''} fill="${o.c || '#fff'}" text-anchor="${o.a || 'middle'}"${ls ? ` letter-spacing="${n1(ls * k)}"` : ''} textLength="${n1(w * k)}" lengthAdjust="spacingAndGlyphs"${o.ex || ''}>${B.esc(t)}</text>`; };
let uid = 0;
const novo = () => 'pca' + (++uid);
const grad = (cs, x, y, w, h, hz) => { const i = novo(); return `<defs><linearGradient id="${i}" x1="0" y1="0" x2="${hz ? 1 : 0}" y2="${hz ? 0 : 1}">${cs.map((c, k) => `<stop offset="${n1(k / (cs.length - 1) * 100)}%" stop-color="${c}"/>`).join('')}</linearGradient></defs>` + R(x, y, w, h, `url(#${i})`); };
const ceu = (...cs) => grad(cs, 0, 0, 600, 400);
const recorta = (d, s) => { const i = novo(); return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${s}</g>`; };

// ======================================================================
// PEÇAS DE PAISAGEM
// ======================================================================
const raios = (x, y, c, o = 0.18, n = 14) => { let d = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, b = a + Math.PI / n; d += `M${x} ${y}L${n1(x + 720 * Math.cos(a))} ${n1(y + 720 * Math.sin(a))}L${n1(x + 720 * Math.cos(b))} ${n1(y + 720 * Math.sin(b))}z`; } return P(d, c, op(o)); };
const sol = (x, y, r, c = '#fff1b8') => C(x, y, r * 1.9, c, op(0.18)) + C(x, y, r * 1.4, c, op(0.28)) + C(x, y, r, c);
const nuvem = (x, y, k = 1, c = '#ffffff', o = 0.92) => G(P('M-46 12Q-60 12 -58 0Q-56 -11 -42 -10Q-38 -28 -18 -25Q-4 -42 16 -30Q32 -34 36 -16Q56 -18 57 0Q58 12 44 12Z', c), x, y, k, 0, op(o));
const estrelas = (r, n, y, c = '#ffffff') => rep(n, () => C(r() * 600, r() * y, 0.7 + r() * 1.7, c, op(n1(0.4 + r() * 0.6))));
// contorno macio passando pelos pontos, fechado embaixo
const colina = (p, c, b = 400, ex) => { let d = `M${p[0][0]} ${b}L${p[0][0]} ${p[0][1]}`; for (let i = 1; i < p.length; i++) { const a = p[i - 1], q = p[i]; d += `Q${a[0]} ${a[1]} ${n1((a[0] + q[0]) / 2)} ${n1((a[1] + q[1]) / 2)}`; } const u = p[p.length - 1]; return P(d + `L${u[0]} ${u[1]}L${u[0]} ${b}z`, c, ex); };
const serra = (p, c, nv, b = 400) => P(`M${p[0][0]} ${b}` + p.map(q => `L${q[0]} ${q[1]}`).join('') + `L${p[p.length - 1][0]} ${b}z`, c) + (nv ? p.filter((q, i) => i && i < p.length - 1 && q[1] < p[i - 1][1] && q[1] < p[i + 1][1] && q[1] < nv).map(q => { const i = p.indexOf(q), a = p[i - 1], z = p[i + 1], h = Math.min(46, (400 - q[1]) * 0.18), xa = q[0] - (q[0] - a[0]) * h / (a[1] - q[1]), xz = q[0] + (z[0] - q[0]) * h / (z[1] - q[1]); return P(`M${q[0]} ${q[1]}L${n1(xa)} ${n1(q[1] + h)}L${n1((xa * 2 + q[0]) / 3)} ${n1(q[1] + h * 0.72)}L${n1(q[0] - 3)} ${n1(q[1] + h * 1.1)}L${n1((xz * 2 + q[0]) / 3)} ${n1(q[1] + h * 0.7)}L${n1(xz)} ${n1(q[1] + h)}z`, '#ffffff'); }).join('') : '');
const chao = (y, c, c2) => R(0, y, 600, 400 - y, c) + (c2 ? R(0, y, 600, 5, c2) : '');
const brilho = (r, y1, y2, c = '#ffffff', o = 0.55, n = 16) => L(rep(n, () => { const t = r(), y = y1 + t * (y2 - y1), w = 10 + t * 34; return `M${n1(r() * 600)} ${n1(y)}h${n1(w)}`; }), c, 2.4, op(o));
const onda = (y, c, a = 7, l = 40) => P(`M0 400V${y}` + rep(Math.ceil(600 / l) + 1, i => `q${l / 4} ${-a} ${l / 2} 0t${l / 2} 0`) + 'V400z', c);
const coq = (x, y, h, d = 1, k = 1, c = '#2f8a57') => { const tx = d * h * 0.2, F = [[-172, 1], [-140, 1.02], [-104, 0.86], [-66, 0.92], [-30, 1.04], [4, 0.94], [28, 0.7]]; return G(P(`M-6 0Q${n1(tx * 0.1 - 4)} ${n1(-h * 0.5)} ${n1(tx - 4)} ${-h}L${n1(tx + 4)} ${-h}Q${n1(tx * 0.1 + 7)} ${n1(-h * 0.5)} 8 0z`, '#a97a4c') + L(rep(5, i => { const t = (i + 1) / 6.5, q = tx * t * t; return `M${n1(q - 5)} ${n1(-h * t)}q5 3 10 0`; }), '#7f5836', 1.6) + G(F.map((f, i) => `<g transform="rotate(${f[0]}) scale(${n1(f[1] * k * 100) / 100})">${P('M0 0Q26 -24 66 6Q34 -8 0 5z', i % 2 ? esc(c, 0.14) : c)}</g>`).join('') + C(-4, 5, 5, '#6b4527') + C(5, 6, 5, '#7d5230'), n1(tx), -h), x, y); };
const arv = (x, y, k = 1, c = '#4c9a56') => G(P('M-6 0Q-2 -28 -5 -50H6Q3 -28 7 0z', '#7a4f2c') + C(0, -78, 32, c) + C(-24, -60, 22, esc(c, 0.08)) + C(24, -62, 23, esc(c, 0.13)) + C(-7, -88, 15, cla(c, 0.14)), x, y, k);
const pinh = (x, y, h, c = '#2f6b52', nv) => G(R(-4, -14, 8, 14, '#6b4a30') + [0, 1, 2].map(i => P(`M${-30 + i * 6} ${-10 - i * 24}L0 ${-54 - i * 24}L${30 - i * 6} ${-10 - i * 24}z`, i % 2 ? cla(c, 0.08) : c) + (nv ? P(`M${-12 + i * 2} ${-36 - i * 24}L0 ${-54 - i * 24}L${12 - i * 2} ${-36 - i * 24}l-6 -3l-6 5l-6 -4z`, '#ffffff') : '')).join(''), x, y, h / 102);
const arau = (x, y, h, c = '#2f6b52') => G(P('M-4 0L-3 -92H3L4 0z', '#7a5b45') + [0, 1, 2].map(i => P(`M${-44 + i * 8} ${-100 + i * 18}Q0 ${-66 + i * 18} ${44 - i * 8} ${-100 + i * 18}Q0 ${-82 + i * 18} ${-44 + i * 8} ${-100 + i * 18}z`, i % 2 ? esc(c, 0.1) : c)).join(''), x, y, h / 110);
const casa = (x, y, w, h, c, t, o = {}) => R(x, y - h, w, h, c) + (o.reto ? R(x - 3, y - h - 6, w + 6, 8, t) : P(`M${n1(x - 7)} ${n1(y - h)}L${n1(x + w / 2)} ${n1(y - h - w * (o.k || 0.42))}L${n1(x + w + 7)} ${n1(y - h)}z`, t)) + R(x + w * 0.38, y - h * 0.44, w * 0.24, h * 0.44, o.p || '#7a4a2a', 2) + (h > 34 ? R(x + w * 0.1, y - h * 0.66, w * 0.18, h * 0.24, o.j || '#d8f0f6', 1.5) + R(x + w * 0.72, y - h * 0.66, w * 0.18, h * 0.24, o.j || '#d8f0f6', 1.5) : '');
const predios = (r, y, c, jan, alt = 120, x0 = 0, x1 = 600) => { let s = '', x = x0; while (x < x1) { const w = 26 + r() * 30, h = alt * (0.4 + r() * 0.6); s += R(x, y - h, w + 1, h + 4, r() < 0.5 ? c : esc(c, 0.08)); if (jan) s += L(rep(Math.floor((h - 10) / 13), j => rep(Math.floor((w - 8) / 9), i => (r() < 0.62 ? `M${n1(x + 6 + i * 9)} ${n1(y - h + 10 + j * 13)}v4` : ''))) || 'M0 0', jan, 3.4, ' stroke-linecap="butt"'); x += w; } return s; };
const gsol = (x, y, k, a, b = '#ffffff', rot = -8) => G(R(-2.5, -78, 5, 80, '#e9e2d2') + P('M-56 -66Q-46 -112 0 -114Q46 -112 56 -66z', a) + P('M-24 -66Q-22 -104 0 -114Q22 -104 24 -66z', b) + C(0, -116, 4, a), x, y, k, rot);
const bandeirinhas = (x0, y0, x1, y1, sag, n = 13, cs = ['#e0453a', '#f2c23a', '#3fa35a', '#3f8fd6', '#e07fb0']) => { const X = t => x0 + (x1 - x0) * t, Y = t => y0 + (y1 - y0) * t + sag * 4 * t * (1 - t); return L(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`, '#fff6e0', 1.6) + rep(n, i => { const t = (i + 0.5) / n; return P(`M${n1(X(t) - 8)} ${n1(Y(t))}h16v20l-8 -6l-8 6z`, cs[i % cs.length]); }); };
const placa = (t, x, y, w, c = '#2b7a4b', o = {}) => { const ls = [].concat(t), z = o.z || 18, h = ls.length * (z + 4) + 12; return G((o.pau ? R(-4, h / 2 - 4, 8, o.pau, '#8a5a30') : '') + R(-w / 2, -h / 2, w, h, c, 5, ` stroke="${o.bd || '#ffffff'}" stroke-width="3"`) + ls.map((l, i) => T(l, 0, -h / 2 + 6 + (i + 0.82) * (z + 4), z, { c: o.c || '#ffffff', b: 800, w: w - 14, f: o.f || 'cond' })).join(''), x, y, 1, o.rot || 0); };
const madeira = (y, c = '#a8713f') => R(0, y, 600, 400 - y, c) + L(rep(6, i => `M0 ${y + 16 + i * 22}H600`), esc(c, 0.16), 2);

// ======================================================================
// BICHOS QUE OS CARTAZES NÃO TÊM (caixa mais ou menos -50..50, com os pés em y = 0 ou o centro em 0)
// ======================================================================
const olho = (x, y, r = 3.4) => C(x, y, r, '#1a1420') + C(x + r * 0.35, y - r * 0.35, r * 0.34, '#ffffff');
const BI = {
  gaivota: c => P('M-60 -6Q-34 -34 -6 -4Q18 -40 58 -22Q28 -16 10 10Q-4 18 -16 10Q-32 -10 -60 -6z', '#fbfbf7') + P('M58 -22Q38 -26 26 -14Q40 -14 58 -22zM-60 -6Q-44 -16 -34 -10Q-46 -8 -60 -6z', '#4a5260') + C(-18, 4, 10, '#fbfbf7') + P('M-27 3l-14 5l14 4z', '#f2a52f') + olho(-20, 2, 2.2),
  lhama: (c = '#f3e6cc') => P('M-34 130Q-40 60 -24 34Q-34 -8 -20 -26Q0 -40 20 -26Q34 -8 24 34Q40 60 34 130z', c) + P('M-18 -34Q-26 -62 -14 -66Q-6 -58 -8 -34zM18 -34Q26 -62 14 -66Q6 -58 8 -34z', c) + P('M-15 -38Q-20 -56 -14 -60Q-9 -52 -11 -38zM15 -38Q20 -56 14 -60Q9 -52 11 -38z', '#e2a9a0') + E(0, -4, 19, 15, cla(c, 0.55)) + E(0, -9, 6, 4, '#4a3340') + L('M0 -5v6q-5 5 -10 2M0 1q5 5 10 2', '#4a3340', 2) + olho(-13, -20, 4) + olho(13, -20, 4) + L('M-19 -27l10 -2M19 -27l-10 -2', '#4a3340', 2.4),
  tufo: c => [-14, -7, 0, 7, 14].map((q, i) => E(q, -40 - (i % 2) * 5, 8, 10, c)).join(''),
  peixe: (c = '#f2a03a', d) => P('M-40 0Q-16 -26 22 -8L44 -20Q38 0 44 20L22 8Q-16 26 -40 0z', c) + P('M-14 -14Q-8 0 -14 14Q-4 12 0 0Q-4 -12 -14 -14z', d || cla(c, 0.5)) + C(-26, -4, 5, '#ffffff') + C(-27, -4, 2.6, '#1a1420') + L('M-38 6q5 3 9 0', '#1a1420', 1.8),
  golfinho: (c = '#6f97b8') => P('M-62 22Q-50 -26 6 -30Q12 -46 26 -48Q22 -34 28 -26Q56 -14 64 12Q74 14 76 24Q62 18 54 22Q46 8 22 2Q-14 -6 -34 14Q-48 16 -62 22z', c) + P('M-46 14Q-22 -6 22 2Q0 6 -34 14z', cla(c, 0.6)) + olho(-36, -2, 2.6) + L('M-56 18q9 -1 14 -6', esc(c, 0.4), 1.8),
  girafa: () => P('M-26 200L-14 -30Q-20 -58 4 -66Q34 -70 60 -44Q66 -34 54 -28Q30 -26 18 -30L34 200z', '#f0c05a') + rep(7, i => P(`M${-12 + (i % 2) * 14} ${-14 + i * 26}l14 -5l8 13l-9 11l-15 -5z`, '#b5702f')) + L('M4 -64v-20M16 -66v-20', '#b5702f', 5) + C(4, -86, 5, '#7a4726') + C(16, -88, 5, '#7a4726') + P('M-8 -56Q-34 -66 -38 -54Q-24 -44 -8 -46z', '#e0ad48') + olho(26, -52, 4.4) + E(52, -38, 10, 8, '#d99a7a') + L('M46 -33q8 5 14 -2', '#7a4726', 2),
  camelo: (c = '#c9925a') => P('M-86 0L-80 -62Q-84 -92 -50 -94Q-30 -138 -2 -96Q14 -132 40 -92Q62 -86 74 -112Q74 -150 96 -160Q124 -162 132 -146Q134 -136 116 -134L104 -132Q108 -84 74 -60L78 0H62L56 -46Q-10 -34 -56 -46L-66 0z', c) + L('M-70 0L-62 -48M66 0L62 -48', esc(c, 0.2), 9) + olho(108, -148, 3.4) + P('M92 -158l-4 -12l12 7z', c) + L('M118 -140q8 3 12 -4', esc(c, 0.5), 2.4),
  canguru: (c = '#b97a48') => P('M-20 0Q-30 -8 -12 -14Q-34 -50 -14 -86Q-18 -118 4 -124L0 -152Q12 -156 16 -128Q26 -150 34 -146L28 -122Q48 -112 46 -100Q32 -92 24 -92Q30 -60 26 -26Q44 -10 40 0z', c) + P('M-20 -30Q-66 -24 -78 2Q-40 6 -10 -8z', esc(c, 0.1)) + E(10, -46, 14, 26, cla(c, 0.45)) + L('M-4 -28Q10 -18 24 -30', esc(c, 0.3), 2.4) + olho(24, -112, 3.2) + C(45, -102, 3.4, '#2b1d1a'),
  alce: (c = '#7a5234') => P('M-24 -60Q-84 -56 -92 -112Q-78 -100 -72 -112Q-66 -92 -56 -108Q-50 -84 -38 -96Q-34 -78 -20 -78zM24 -60Q84 -56 92 -112Q78 -100 72 -112Q66 -92 56 -108Q50 -84 38 -96Q34 -78 20 -78z', '#d8b98a') + P('M-70 90Q-60 20 -30 6L-26 -56Q-24 -76 0 -76Q24 -76 26 -56L30 6Q60 20 70 90z', c) + P('M-24 -58Q-46 -66 -50 -52Q-40 -42 -24 -46zM24 -58Q46 -66 50 -52Q40 -42 24 -46z', esc(c, 0.12)) + E(0, 2, 25, 21, esc(c, 0.18)) + E(-9, 0, 4, 5.4, '#2b1d1a') + E(9, 0, 4, 5.4, '#2b1d1a') + L('M-10 14q10 6 20 0', '#2b1d1a', 2.2) + olho(-14, -38, 4) + olho(14, -38, 4) + P('M-8 22Q0 48 8 22z', esc(c, 0.3)),
  leao: () => rep(14, i => E(48 * Math.cos(i * 0.449), 48 * Math.sin(i * 0.449), 19, 19, i % 2 ? '#a8571f' : '#bf6a28')) + C(0, 0, 42, '#f0b858') + C(-30, -32, 11, '#f0b858') + C(30, -32, 11, '#f0b858') + E(0, 16, 20, 15, '#fbe3b0') + P('M-8 4h16l-8 9z', '#5a2c1c') + L('M0 13v6q-7 7 -13 1M0 19q7 7 13 1', '#5a2c1c', 2.4) + olho(-15, -8, 4.6) + olho(15, -8, 4.6),
  quati: () => P('M34 24Q78 14 70 -40Q62 -52 56 -38Q60 2 24 6z', '#8a5a34') + L('M66 -34l-12 4M69 -18l-13 2M65 -2l-13 -2M56 12l-10 -8', '#3b2418', 7, ' stroke-linecap="butt"') + E(4, 14, 34, 24, '#a06a3c') + E(-26, -4, 19, 17, '#a06a3c') + P('M-36 -10L-66 4Q-60 12 -34 8z', '#7a4c2c') + C(-65, 4, 4.4, '#1a1420') + C(-18, -20, 6, '#7a4c2c') + olho(-32, -7, 3) + L('M-24 -14l-14 4', '#f3e6cc', 3),
  flamingo: () => L('M-4 0V-44M8 0V-44', '#e2607e', 3.4) + E(4, -56, 24, 15, '#f58ba4') + P('M24 -62Q44 -66 40 -50Q30 -46 18 -50z', '#e2607e') + L('M-14 -58Q-34 -76 -18 -92Q-8 -106 -22 -112', '#f58ba4', 8) + P('M-22 -118Q-40 -114 -38 -100L-28 -104z', '#f7e3d0') + P('M-38 -100l4 -8l6 4z', '#1a1420') + olho(-22, -111, 2),
  frango: () => P('M-96 30L-80 8L-62 22L-48 4L-30 20L-8 4L12 20L34 4L52 22L70 6L86 22L98 12L92 44Q0 66 -92 44z', '#cfd6dc') + P('M-96 30L-80 8L-62 22L-48 4L-30 20L-8 4L12 20L34 4L52 22L70 6L86 22L98 12L96 22L70 16L52 30L34 14L12 30L-8 14L-30 30L-48 14L-62 30L-80 18z', '#ffffff') + P('M-62 34Q-72 -20 -22 -34Q24 -46 50 -14Q66 12 56 36Q0 50 -62 34z', '#c8702a') + P('M-46 -6Q-20 -34 24 -24Q-10 -20 -34 6z', '#e39a4a') + P('M40 0Q74 -30 92 -20Q88 4 58 24Q40 22 40 0z', '#b86224') + L('M86 -18L106 -34', '#fbf3e2', 8) + C(104, -38, 6, '#fbf3e2') + C(110, -30, 6, '#fbf3e2') + P('M-30 26Q-40 -6 -8 -8Q18 -4 12 28z', '#b86224') + C(-10, -26, 2, '#8a4517') + C(14, -14, 2, '#8a4517') + C(-38, 10, 2, '#8a4517') + L('M-24 -50q-8 -10 0 -20t0 -20M6 -52q-8 -10 0 -20t0 -20', '#ffffff', 4, op(0.7)),
  tuiuiu: () => L('M-4 0V-54M6 0V-54', '#2b2b33', 3.6) + P('M-30 -62Q-26 -92 8 -92Q38 -88 44 -58Q10 -44 -30 -62z', '#ffffff') + L('M-18 -84Q-30 -112 -16 -126', '#d6392f', 9) + L('M-20 -96Q-30 -112 -16 -128', '#1b1a24', 8) + C(-14, -132, 9, '#1b1a24') + P('M-20 -136L-62 -120L-20 -126z', '#1b1a24'),
  vaca: () => ''
};
PA.BI = BI;
const bi = (k, x, y, t = 1, rot = 0, c) => G(BI[k](c), x, y, t, rot);

// ======================================================================
// GENTE: você e quem foi. Desenhado na caixa do ator (rosto em 50,46; o corpo desce)
// ======================================================================
const COR = ['#e8623f', '#2f8f9c', '#d99a1f', '#6a5acd', '#3f9a5a', '#c2417c', '#3f6fc0', '#a9542f'];
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const fulano = PA.fulano = (s, age, g, skin, o = {}) => ({ p: Object.assign({ id: 'pcf' + s, first: 'F' + s, g: g || (hash(s) % 2 ? 'f' : 'm'), age, av: { skin: skin == null ? hash(s + 'k') % 7 : skin, hair: hash(s + 'c') % 6, style: hash(s + 'e') % 6, eye: hash(s + 'o') % 4, glasses: 0, beard: hash(s + 'b') % 3 === 0, freckles: 0, cs: hash(s) % 100 } }, o), fora: 1 });
const AC = {
  palha: (c = '#c0392b') => E(50, 27, 40, 8, '#d9a94f') + P('M29 27Q29 3 50 3Q71 3 71 27z', '#e8bf6c') + P('M29 20h42v7h-42z', c),
  escuros: () => P('M29 40h19v6q-2 9 -10 9t-9 -9zM52 40h19v6q-1 9 -9 9t-10 -9z', '#1b1a24') + L('M47 42h6M29 42l-4 -2M71 42l4 -2', '#1b1a24', 2.6) + L('M33 44l5 -2M56 44l5 -2', '#ffffff', 1.8, op(0.6)),
  gorro: (c = '#d6392f') => P('M24 35Q24 8 50 8Q76 8 76 35z', c) + R(22, 30, 56, 10, '#ffffff', 5) + C(50, 7, 7, '#ffffff'),
  cachecol: (c = '#3f8fd6') => P('M30 72Q50 84 70 72L73 82Q50 96 27 82z', c) + P('M60 84L72 82L76 116L62 118z', esc(c, 0.14)) + L('M64 116v6M69 116v6M74 115v6', c, 2),
  camera: () => L('M30 78Q36 104 50 106Q64 104 70 78', '#2a2d36', 2.6) + R(35, 103, 30, 20, '#2a2d36', 3) + R(44, 99, 12, 6, '#2a2d36', 1.5) + C(50, 113, 7.4, '#8f99a8') + C(50, 113, 4, '#1a2436') + C(60, 107, 1.8, '#f2c23a'),
  capa: () => P('M50 4Q86 6 82 58L104 192H-4L18 58Q14 6 50 4zM27 54a23 35 0 1 0 46 0a23 35 0 1 0 -46 0z', '#e9f6fb', op(0.42) + ' fill-rule="evenodd"') + L('M50 4Q86 6 82 58L104 192M50 4Q14 6 18 58L-4 192M50 84V190', '#ffffff', 2.6, op(0.85)) + L('M27 60Q50 90 73 60', '#ffffff', 2.4, op(0.85)),
  flores: () => rep(11, i => { const t = Math.PI * (0.08 + 0.84 * i / 10); return C(50 - Math.cos(t) * 25, 76 + Math.sin(t) * 26, 5.4, ['#e0453a', '#f7d774', '#ffffff', '#e07fb0'][i % 4]); }),
  capivara: () => L('M24 34Q30 12 50 12Q70 12 76 34', '#5a3a20', 4) + E(30, 16, 8, 9, '#9a6a3c') + E(70, 16, 8, 9, '#9a6a3c') + E(30, 17, 4, 5, '#5a3a20') + E(70, 17, 4, 5, '#5a3a20'),
  zinco: () => P('M44 50Q50 40 56 50Q54 56 50 56Q46 56 44 50z', '#ffffff') + L('M31 57q6 3 9 0M60 57q4 3 9 0', '#ffffff', 5),
  sombreiro: () => E(50, 27, 62, 12, '#c9803a') + L('M-8 27a58 9 0 0 0 116 0', '#e0453a', 4) + P('M32 26Q34 -8 50 -8Q66 -8 68 26z', '#d9934a') + L('M33 18h34', '#3fa35a', 5),
  turbante: () => P('M25 36Q22 4 50 4Q78 4 75 36Q50 24 25 36z', '#f4efe2') + L('M28 30Q50 6 72 14M30 18Q54 24 74 30', '#d9cfb4', 2.4),
  touca: (c = '#f2872f') => P('M25 38Q24 14 50 14Q76 14 75 38Q50 30 25 38z', c) + L('M38 18Q34 24 34 34M62 18Q66 24 66 34', '#ffffff', 2.4, op(0.7)),
  cracha: () => L('M38 76L50 116L62 76', '#3f8fd6', 2.6) + R(36, 112, 28, 34, '#ffffff', 3) + R(36, 112, 28, 9, '#3f8fd6', 2) + C(50, 129, 5.4, '#c3cbd6') + R(42, 137, 16, 3, '#c3cbd6'),
  boiapato: () => E(50, 128, 50, 20, '#f7c93a') + E(50, 124, 33, 9, '#d9a51f') + C(6, 100, 15, '#f7c93a') + P('M-8 102l-13 5l13 5z', '#f29a2f') + C(1, 97, 2.6, '#1a1420'),
  gesso: pele => L('M84 104Q92 128 72 128L34 124', '#f4f6f8', 21) + L('M84 104Q92 128 72 128L34 124', '#dfe5ea', 21, ' stroke-dasharray="2 9" opacity=".8"') + C(25, 123, 7, pele || '#e3a878') + L('M28 78L20 118M66 80L82 126', '#f2efe4', 5, op(0.95)) + T('fé', 58, 131, 13, { c: '#d6392f', f: 'mao' }),
  olheira: () => P('M34 45Q41 55 48 45Q41 50 34 45zM52 45Q59 55 66 45Q59 50 52 45z', '#5a4a7a', op(0.55)) + L('M72 20h7l-7 8h7M82 8h5l-5 6h5', '#ffffff', 2.4, op(0.9)),
  picada: () => [[38, 34], [62, 56], [33, 54], [58, 33], [70, 48], [45, 60]].map(q => C(q[0], q[1], 2.7, '#e0453a')).join(''),
  guarda: (c = '#e0453a') => L('M88 70V-4', '#3a3f4a', 3.4) + P('M12 -2Q18 -42 76 -44Q134 -42 140 -2Q130 -10 119 -2Q108 -10 98 -2Q87 -10 76 -2Q65 -10 54 -2Q43 -10 33 -2Q22 -10 12 -2z', c) + P('M54 -2Q56 -34 76 -44Q96 -34 98 -2Q87 -10 76 -2Q65 -10 54 -2z', cla(c, 0.18)),
  boina: (c = '#22303f') => P('M22 30Q14 10 44 5Q82 0 80 24Q78 32 60 29Q40 26 22 30z', c) + L('M54 5l3 -7', c, 3.4),
  listra: () => rep(8, i => R(24, 90 + i * 12, 52, 5.5, '#22303f')),
  kimono: (c = '#f7d774') => P('M38 72L50 98L62 72L68 74L52 112L82 190H18L46 108L32 74z', '#ffffff', op(0.35)) + L('M36 72L60 118M64 72L42 112', '#ffffff', 6) + R(20, 124, 60, 24, c, 3) + R(20, 133, 60, 5, esc(c, 0.25)) + [[30, 104], [72, 108], [26, 164], [74, 170], [50, 178]].map(q => rep(5, k => { const a = k * 1.257; return C(q[0] + 4 * Math.cos(a), q[1] + 4 * Math.sin(a), 2.8, '#ffffff', op(0.9)); }) + C(q[0], q[1], 2, c)).join(''),
  vara: () => L('M90 58Q136 -26 214 -12L216 52', '#5a3a20', 3) + G(BI.peixe('#8fb0c0'), 216, 62, 0.24, -90)
};
// roupa de praia: regata lisa, listrada, camisa florida aberta ou de bolinha, por cima da pele
const praia = (e, pele, c, ate) => { const h = hash(e.p.id + e.p.first), k = e.p.age < 12, q = h % 4, id = novo(), d = q === 2 ? 'M36 70L46 190H6L10 108Q12 78 36 70zM64 70L54 190H94L90 108Q88 78 64 70z' : 'M34 71Q50 96 66 71L73 74Q71 96 86 106L90 190H10L14 106Q29 96 27 74z'; const s = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + P(d, c) + `<g clip-path="url(#${id})">` + (q === 1 ? rep(9, i => R(0, 84 + i * 13, 100, 6, '#ffffff', 0, op(0.85))) : q === 2 ? rep(16, i => C(10 + (i * 31) % 84, 82 + (i * 17) % 104, 5, ['#fff6df', '#f7d774', '#3fa35a'][i % 3]) + C(10 + (i * 31) % 84, 82 + (i * 17) % 104, 1.8, '#e0453a')) : q === 3 ? rep(20, i => C(12 + (i % 5) * 19 + (Math.floor(i / 5) % 2) * 9, 96 + Math.floor(i / 5) * 18, 3.4, '#ffffff', op(0.9))) : '') + '</g>'; const z = k ? `<g transform="translate(7.500 4) scale(.85 1)">${s}</g>` : s; return ate ? recorta(`M-20 60h140V${ate}h-140z`, z) : z; };
PA.AC = AC;
const PELES = () => B.SKINS || ['#ffe0c4', '#f6c9a1', '#e3a878', '#c98a5a', '#a46a3f', '#7c4a2a', '#5a3420'];
const peleDe = p => PELES()[(p.av && p.av.skin) || 0] || '#e3a878';
const PINTA = { la: [['#c97b3c', 0], ['#a55f28', 0.22], ['#e0a164', -0.3]], regata: [['#e9e5da', 0]], capuz: [['#33404f', 0], ['#2a3542', 0.2], ['#3d4c5e', -0.12]], vestido: [['#2f9c8f', 0], ['#1f7a6f', 0.2], ['#4b6cb0', 0], ['#35508a', 0.2]], caipira: [['#c8563c', 0]], aventura: [['#b7925a', 0]], pescador: [['#f0c02e', 0]] };
// um ator com o figurino da cena, a cara certa e o que o imprevisto fez com ele
const VESTE = (e, i, x, o) => {
  const fn = v => (typeof v === 'function' ? v(e, i, x) : Array.isArray(v) ? v[i % v.length] : v);
  let c = fn(o.c) || 'basico', ac = [].concat(fn(o.ac) || []); if (c === 'listra' || c === 'kimono') { ac.unshift(c + (c === 'kimono' ? ':' + ['#f7d774', '#e0453a', '#8fd0d8'][i % 3] : '')); if (c === 'listra' && !e.cor) e = Object.assign(e, { cor: '#ffffff' }); c = 'basico'; }
  const mk = String(x.mk || '').split(':'), eu = e.eu;
  if (mk[0] === 'roupa' && (eu || mk[2] === 'todos') && !e.fora) { c = mk[1]; ac = []; }
  if (x.tom === 'trabalho' && eu && mk[0] !== 'roupa') { c = 'terno'; ac = ac.filter(a => /capa/.test(a)).concat('cracha'); }
  if (mk[0] === 'chuva' && !e.fora) ac = ac.filter(a => a === 'cracha').concat('capa');
  if (mk[0] === 'picada' && !e.fora) ac = ac.concat('picada');
  if (mk[0] === 'sono' && !e.fora) ac = ac.filter(a => !/escuros/.test(a)).concat('olheira');
  if (mk[0] === 'gesso' && eu) ac = ac.filter(a => !/camera|cracha/.test(a)).concat('gesso');
  return { c, ac };
};
// adolescente não sorri em foto de viagem; bebê escolhe
const humor = (e, i, x) => { const a = e.p.age, h = hash(e.p.id + x.sd); if (a >= 12 && a <= 16 && !(e.eu && h % 3)) return 'neutro'; if (a < 3) return h % 3 ? 'feliz' : 'chora'; return ['riso', 'feliz', 'feliz'][(h + i) % 3]; };
const pinta = (s, c, cor) => { const z = PINTA[c]; if (!z) return s; for (const [de, k] of z) s = s.split(de).join(k > 0 ? esc(cor, k) : k < 0 ? cla(cor, -k) : cor); return s; };
const corDe = (e, i = 0, x) => e.cor || COR[e.fora || !x ? hash(e.p.id + e.p.first) % 8 : (hash(((x.q[0] || e).p || {}).first) + (x.sd || 0) + i * 3) % 8];
const torra = (s, pele) => { const m = mix(pele, '#e02a1c', 0.62); return s.split(pele).join(m).split(esc(pele, 0.16)).join(esc(m, 0.16)); };
const ator = (e, i, x, o, px, py, t, m, b, ex = {}) => {
  const v = VESTE(e, i, x, o), pr = v.c === 'praia', cor0 = corDe(e, i, x), cor = pr ? peleDe(e.p) : cor0, mk = String(x.mk || '').split(':'), pele = peleDe(e.p);
  if (mk[0] === 'gesso' && e.eu) b = null;
  if (mk[0] === 'carga' && e.eu) b = 'segura';
  let mao = (pr && !(ex.ate < 90) ? praia(e, pele, cor0, ex.ate) : '') + v.ac.map(a => { const [k, z] = String(a).split(':'); return AC[k] ? AC[k](k === 'gesso' ? pele : z) : ''; }).join('');
  if (mk[0] === 'bicho' && e.eu) mao += mk[1] === 'quati' ? G(BI.quati(), 50, 4, 0.72) : mk[1] === 'gaivota' ? G(BI.gaivota(), 50, 6, 0.9) : ob(mk[1], 50, mk[1] === 'galinha' || mk[1] === 'pombo' ? -4 : 0, 56);
  let s = AT.ator({ p: e.p, cor }, 50, 46, 50, Object.assign({ c: pr ? 'basico' : v.c, m, b: v.ac.includes('gesso') ? null : b, mao }, ex));
  s = pinta(s, v.c, cor);
  if (mk[0] === 'carga' && e.eu) s = s.replace(/<\/g>$/, '') + ob(mk[1], 50, 122, +mk[2] || 84) + '</g>';
  if ((mk[0] === 'queimado' && !e.fora && (e.eu || mk[1] === 'todos')) || (o.frioso && false)) s = torra(s, pele) + E(39, 47, 9, 7, pele, op(0.42)) + E(61, 47, 9, 7, pele, op(0.42)) + AC.zinco();
  return `<g transform="translate(${n1(px)} ${n1(py)})${ex.rotG ? ` rotate(${ex.rotG})` : ''} scale(${(t / 50).toFixed(3)}) translate(-50 -46)">${s}</g>`;
};
// põe a turma em cena. o: { x, y centro do rosto, t tamanho, gap, c figurino, ac acessórios, b braços, m caras, pe corpo inteiro, max, so quantos, pets:false }
const palco = (x, o) => {
  const q = x.q.slice(0, o.max || 5), pets = q.filter(e => e.pet), g = q.filter(e => !e.pet), bb = g.filter(e => e.p.age < 3 && !e.eu), v = g.filter(e => e.p.age >= 3 || e.eu);
  const outros = v.filter(e => !e.eu), eu = v.find(e => e.eu), ord = outros.slice(); if (eu) ord.splice(Math.ceil(outros.length / 2), 0, eu);
  const n = ord.length, t = o.t * (n > 4 ? 0.74 : n > 3 ? 0.84 : n > 2 ? 0.93 : 1), gap = (o.gap || 1.5) * t, W = gap * (n - 1), z = [];
  ord.forEach((e, i) => {
    const a = e.p.age, kid = a < 12, tt = t * (kid ? 0.9 : 1), dy = o.pe ? (a < 7 ? 0.95 : kid ? 0.6 : a > 74 ? 0.08 : 0) * t : (a < 7 ? 0.72 : kid ? 0.42 : a > 74 ? 0.1 : 0) * t;
    const px = o.x + i * gap - W / 2, py = o.y + dy + (n > 2 && i % 2 && !kid ? -t * 0.1 : 0), k = v.indexOf(e);
    const m = (o.m && (typeof o.m === 'function' ? o.m(e, k) : Array.isArray(o.m) ? o.m[k % o.m.length] : o.m)) || humor(e, k, x), b = o.b === null ? null : Array.isArray(o.b) ? o.b[k % o.b.length] : typeof o.b === 'function' ? o.b(e, k) : o.b;
    const mk = String(x.mk || '').split(':');
    let cara = m; if (mk[0] === 'sono') cara = e.eu || k % 2 ? 'neutro' : 'triste'; if (mk[0] === 'emburra' && k === 1) cara = 'bravo'; if (mk[0] === 'emburra' && k === 0 && n < 2) cara = 'bravo'; if (/queimado|gesso|picada/.test(mk[0]) && e.eu) cara = 'triste'; if (mk[0] === 'medo') cara = 'medo';
    const ex = {}; if (o.pe) ex.pe = 1; if (kid && o.pe) { ex.cal = COR[(hash(e.p.id) + 3) % 8]; }
    if (o.ate) ex.ate = o.ate;
    z.push([e.eu ? 1.5 : kid ? 2 : 1, ator(e, k, x, o, px, py, tt, cara, mk[0] === 'emburra' && cara === 'bravo' ? 'cruza' : b, ex), px, py]);
  });
  z.sort((a, b) => a[0] - b[0]);
  let s = z.map(q => q[1]).join('');
  if (bb.length && eu) { const e = z.find(q => q[0] === 1.5) || z[0]; bb.slice(0, 2).forEach((b, i) => { s += AT.trouxa(b, e[2] + (i ? -t * 0.7 : t * 0.36), e[3] + t * 1.32, t * 0.66, { m: humor(b, i, x), rot: i ? 14 : -14, cor: ['#f4ead2', '#bfe0dc'][i] }); }); }
  if (o.pets !== false) pets.slice(0, 2).forEach((e, i) => { const lado = i ? -1 : 1, px = Math.max(60, Math.min(540, o.x + lado * (W / 2 + t * 1.15))), py = o.py || Math.min(352, o.y + t * (o.pe ? 2.1 : 1.3)); s += AT.bicho(e, px, py, t * 1.15, {}); });
  return s;
};
// rostos numa fila de janelas (ônibus, bonde, trem): quem falta é gente que você nunca viu
const janelas = (x, L, t, o = {}) => { const q = x.q.filter(e => !e.pet).slice(0, L.length), r = L.map((_, i) => i), meio = [Math.floor(L.length / 2)]; for (let d = 1; meio.length < L.length; d++) { for (const v of [meio[0] - d, meio[0] + d]) if (v >= 0 && v < L.length) meio.push(v); } return r.map(i => { const k = meio.indexOf(i), e = q[k] || fulano('j' + i + (o.s || ''), [61, 34, 47, 72, 25][i % 5]), [a, b, w, h] = L[i]; return recorta(`M${a} ${b}h${w}v${h}h${-w}z`, R(a, b, w, h, o.v || '#bfe3ee') + ator(e, k, q[k] ? x : { sd: x.sd, mk: '' }, o, a + w / 2, b + h * (e.p.age < 12 ? 0.62 : 0.52), t * (e.p.age < 12 ? 0.9 : 1), q[k] ? (o.m || (humor(e, k, x))) : ['serio', 'neutro', 'triste', 'neutro', 'riso'][i % 5], q[k] && e.eu ? o.b : null)); }).join(''); };

// ======================================================================
// O QUE DEU ERRADO (as marcas): tapume, neblina, dedo na lente, gente na frente, guia, chuva
// ======================================================================
const MK = {
  neblina: { meio: () => R(0, 0, 600, 400, '#eef1f2', 0, op(0.95)) + rep(9, i => E(40 + i * 72, 90 + (i * 53) % 260, 130, 26, i % 2 ? '#ffffff' : '#dfe5e8', op(0.75))), fim: () => placa(['VISTA', 'PANORÂMICA'], 508, 318, 124, '#7a5230', { pau: 60, z: 17, rot: 4 }) },
  reforma: { meio: (x, a) => { const [X, Y, W, H] = a || [150, 90, 300, 190]; return G(R(0, 0, W, H, '#3f8f6a', 2, op(0.93)) + L(rep(Math.floor(W / 26), i => `M${13 + i * 26} 0V${H}`) + rep(Math.floor(H / 26), i => `M0 ${13 + i * 26}H${W}`), '#7fc4a2', 1.4, op(0.6)) + L(`M0 0V${H + 14}M${W} 0V${H + 14}M0 0H${W}M0 ${H / 2}H${W}M0 ${H / 2}L${W / 2} 0L${W} ${H / 2}`, '#8f99a8', 5), X, Y); }, fim: () => placa(['EM REFORMA', 'volte no ano que vem'], 478, 344, 176, '#f2c23a', { c: '#22202b', bd: '#22202b', z: 19, rot: 3, pau: 40 }) },
  dedo: { fim: x => { const pl = peleDe((x.q[0] || {}).p || {}), c = mix(pl, '#d8564a', 0.18); return G(P('M-150 -70Q-20 -110 60 -58Q104 -26 84 22Q60 66 -20 62Q-100 60 -160 40z', c) + P('M-150 -70Q-20 -110 60 -58Q20 -66 -40 -50Q-110 -34 -160 -20z', cla(c, 0.22), op(0.6)) + P('M44 -50Q92 -30 78 12Q62 38 34 34Q18 -4 44 -50z', cla(c, 0.34)) + L('M-34 -40Q-26 -6 -38 34M-52 -40Q-44 -6 -56 34', esc(c, 0.16), 3), 560, 66, 1.45, 158); } },
  torto: {},
  penetra: { frente: x => ator({ p: fulano('pen' + x.sd % 5, 58 + x.sd % 9, 'm').p, cor: '#e9e5da', fora: 1 }, 0, { sd: 1, mk: '' }, { c: 'regata', ac: ['escuros'] }, 84, 306, 104, 'riso', 'uma') },
  multidao: { frente: x => rep(9, i => { const e = fulano('mu' + i, 20 + (i * 17) % 50), px = 20 + i * 72, c = COR[(i * 3) % 8]; return G(L('M26 -4Q34 -40 28 -62', c, 15) + P('M-44 80Q-46 26 0 24Q46 26 44 80z', c) + C(0, 0, 27, ['#3b2314', '#17110f', '#8a5427', '#4a2c1a'][i % 4]) + C(-26, 5, 5, peleDe(e.p)) + C(26, 5, 5, peleDe(e.p)) + C(28, -66, 9, peleDe(e.p)) + R(13, -92, 32, 46, '#22202b', 5) + R(17, -87, 24, 36, '#8fdcf2', 2), px, 352 + (i % 3) * 9, 0.94); }) },
  guia: { frente: x => ator({ p: fulano('guia', 44, x.sd % 2 ? 'f' : 'm').p, fora: 1, cor: '#3fa35a' }, 0, { sd: 1, mk: '' }, { c: 'aventura', ac: [] }, 92, 262, 78, 'feliz', 'apontaE') + G(L('M0 60V-40', '#8a5a30', 5) + P('M0 -40h62l-14 17l14 17h-62z', '#e0453a') + T('SIGA-ME', 25, -18, 14, { f: 'cond', b: 800 }), 146, 268) },
  chuva: { fim: x => { let s = CZ.semente('ch' + x.sd), d = ''; for (let i = 0; i < 90; i++) d += `M${n1(s() * 620)} ${n1(s() * 400)}l-6 18`; return R(0, 0, 600, 400, '#3a5068', 0, op(0.2)) + L(d, '#eaf4fa', 2, op(0.62)); } },
  nome: { frente: x => { const t = String((x.mk || '').split(':')[1] || 'SR. JOSIAS').toUpperCase(); return ator({ p: fulano('mot', 52, 'm').p, fora: 1 }, 0, { sd: 1, mk: '' }, { c: 'garcom' }, 88, 268, 76, 'neutro', 'segura') + G(R(-66, -26, 132, 54, '#ffffff', 3, ' stroke="#22202b" stroke-width="2.4"') + T(t, 0, 10, 27, { c: '#22202b', f: 'mao', w: 118 }), 88, 366, 1, -3); } },
  escuro: { fim: () => R(0, 0, 600, 400, '#0c1230', 0, op(0.5)) + placa('FALTOU LUZ', 500, 60, 136, '#22202b', { z: 20, rot: 5 }) }
};
PA.MK = MK;

// letreiro grande, com a frase da secretaria de turismo embaixo
const ESTILO = {
  sol: { est: 'gordo', cor: '#fff6df', borda: '#1f3b57', ob: 3.4, fundo: '#d6392f', prof: 7, dx: 0.5 },
  mar: { est: 'gordo', cor: '#ffffff', borda: '#0f6d86', ob: 3.4, fundo: '#0a4a60', prof: 6, dx: 0.4 },
  noite: { est: 'gordo', cor: '#ffd76a', borda: '#3a1f5a', ob: 3.4, fundo: '#1a0f33', prof: 6, dx: 0.4 },
  terra: { est: 'bloco', cor: '#fff3d6', borda: '#7a3a1c', ob: 3.4, fundo: '#4a2412', prof: 6, dx: 0.5 },
  frio: { est: 'bloco', cor: '#ffffff', borda: '#2c4a78', ob: 3.2, fundo: '#1d3358', prof: 6, dx: 0.4 },
  verde: { est: 'gordo', cor: '#fdf6d8', borda: '#1d5a3c', ob: 3.4, fundo: '#0f3a26', prof: 6, dx: 0.4 },
  chique: { est: 'nobre', cor: '#fff8ea', borda: '#6b2440', ob: 2.4, fundo: '#4a1630', prof: 4, dx: 0.4 },
  seco: { est: 'alto', cor: '#22202b', borda: '#fff6df', ob: 3, fundo: '#d99a1f', prof: 5, dx: 0.4 }
};
const letreiro = (t, tg, o) => {
  const z = ESTILO[o.st || 'sol'], w = o.w || 500, h = o.h || 66, X = o.x == null ? 300 : o.x, y = o.y || 30, k = o.arco || 0;
  const ag = /^\S*[ÁÀÂÃÉÊÍÓÔÕÚÜ]/.test(t.toUpperCase()) || (/[ÁÀÂÃÉÊÍÓÔÕÚÜ]/.test(t.toUpperCase()) && (o.ln || 1) === 1), h2 = ag ? h * 0.9 : h;
  const a = CZ.titulo(t, Object.assign({ x: X - w / 2, y: y + (ag ? 7 : 0), w, h: h2, va: 't', linhas: o.ln || 1, hmax: h2, f: k ? (px, py) => [px, py + k * Math.pow((px - X) / (w / 2), 2)] : null, ang: o.ang }, z, o.e || {}));
  const zt = o.zt || 19, ls = 1.1, wt = Math.min(o.wt || 520, larg(tg.toUpperCase(), zt, 'cond', ls) + 26), yt = a.y2 + (o.dy == null ? 15 : o.dy) + (k > 0 ? k * 0.35 : 0);
  return a.s + (tg ? G(R(-wt / 2, 0, wt, zt + 10, o.fx || z.borda, 4) + T(tg.toUpperCase(), 0, zt + 2.6, zt, { f: 'cond', c: o.cx || '#fff6df', b: 800, ls, w: wt - 18 }), o.xt == null ? X : o.xt, yt, 1, o.ang || 0) : '');
};
PA.letreiro = letreiro;

// ======================================================================
// OS LUGARES. Cada cena: x => ({ f fundo, a [x, y, w, h] do que entra em reforma, m meio, g gente, n frente, t letreiro })
// ======================================================================
const D = PA.D = {};
const sorteio = x => CZ.semente('pc' + x.i + x.sd);

// ---------- perto de casa ----------
D.frango = x => { const r = sorteio(x), cs = ['#e0453a', '#f2c23a', '#3f8fd6', '#3fa35a', '#e07fb0', '#f2872f']; return {
  f: ceu('#4fc0dc', '#c9eef0', '#fff3cf') + sol(500, 74, 28) + nuvem(110, 118, 0.8) + R(0, 178, 600, 60, '#2f9fbd') + brilho(r, 186, 226) + rep(9, i => C(30 + i * 66 + r() * 20, 214 + r() * 12, 5, ['#e3a878', '#7c4a2a', '#f6c9a1'][i % 3])) + colina([[0, 236], [150, 226], [330, 238], [480, 226], [600, 234]], '#f0d596'),
  a: [20, 150, 560, 100],
  m: rep(11, i => gsol(20 + i * 57, 262 + (i % 3) * 9, 0.62, cs[i % 6], '#fff6e0', i % 2 ? 7 : -7)) + G(R(-44, -52, 88, 56, '#e9f2f6', 6) + R(-48, -62, 96, 16, '#d6392f', 5) + L('M-30 -62q30 -26 60 0', '#d6392f', 5), 508, 330),
  g: palco(x, { x: 250, y: 214, t: 84, gap: 1.42, c: 'praia', ac: (e, i) => (i % 3 === 0 ? 'escuros' : i % 3 === 1 ? 'palha' : 0), b: [null, 'uma', null, 'alto'] }),
  n: P('M-10 400V352Q150 332 300 346T610 340V400z', '#e0453a') + rep(12, i => P(`M${i * 54 - 10} 400l14 -58h22l-10 58z`, '#fff6e0', op(0.85))) + bi('frango', 262, 338, 1.12) + ob('chinelo', 446, 366, 52, { rot: 40 }) + ob('sacola', 94, 344, 74),
  t: letreiro('BATE E VOLTA', x.g, { st: 'sol', y: 26, h: 62, w: 470 }) }; };

D.tia = x => { const tia = x.tia || fulano('tia', 63, 'f', 2); return {
  f: R(0, 0, 600, 400, '#f4d79a') + rep(8, i => R(i * 80, 60, 40, 340, '#f0cd87')) + R(196, 118, 96, 210, '#2f7f8f', 3) + R(204, 128, 36, 90, '#3f97a8') + R(246, 128, 36, 90, '#3f97a8') + R(414, 130, 120, 96, '#7a4a2a', 3) + R(422, 138, 104, 80, '#8fd0e0') + arv(476, 224, 0.62) + L('M474 138V218M422 178H526', '#7a4a2a', 5) + R(0, 292, 600, 108, '#b5562f') + L('M0 292H600M0 322H600M0 356H600M60 292L30 400M170 292L150 400M300 292V400M430 292L450 400M540 292L570 400', '#9a4524', 2),
  a: [190, 112, 350, 190],
  m: rep(16, i => P(`M${i * 40 - 10} 0h44v20q-22 26 -44 0z`, i % 2 ? '#c25a3c' : '#a8482e')) + L('M14 158Q86 330 180 164', '#e9e2d2', 5) + P('M22 178Q90 346 172 184Q150 300 96 300Q40 296 22 178z', '#d6392f') + L('M34 216Q92 332 160 222M28 196Q92 312 168 200', '#f7d774', 5) + G(R(-14, -8, 28, 34, '#b5562f', 3) + P('M0 -6Q-34 -20 -30 -56Q-8 -44 0 -10Q4 -52 26 -60Q32 -24 0 -6z', '#4f9a56'), 572, 268, 1.2),
  g: ator(tia, 0, { sd: 1, mk: '' }, { c: 'bobs' }, 116, 196, 82, 'riso', 'abraca') + palco(x, { x: 370, y: 212, t: 82, gap: 1.36, c: 'basico', b: null, max: 4 }),
  n: R(-10, 342, 620, 70, '#fdf6e6') + rep(16, i => R(i * 40, 342, 20, 60, '#e0453a', 0, op(0.75))) + R(0, 342, 600, 5, '#ffffff') + ob('bolo', 214, 322, 78) + ob('cafe', 300, 332, 52) + ob('pao', 396, 340, 66) + ob('pudim', 502, 326, 70) + ob('cafe', 128, 338, 46),
  t: letreiro('CASA DA TIA', x.g, { st: 'terra', y: 28, h: 58, w: 430 }) }; };

D.excursao = x => { const W = rep => rep; return {
  f: ceu('#f7a65a', '#ffe0a0') + raios(300, 200, '#ffffff', 0.16) + colina([[0, 250], [120, 214], [260, 246], [420, 206], [600, 240]], '#c98a4a') + colina([[0, 280], [160, 256], [340, 282], [600, 262]], '#a96f3a'),
  a: [30, 150, 540, 120],
  m: chao(322, '#4a4f5c', '#e9edf0') + L('M0 364H600', '#f7d774', 6, ' stroke-dasharray="40 30"'),
  g: R(24, 142, 556, 184, '#fdf6e6', 22) + R(24, 250, 556, 76, '#d6392f') + P('M24 250H580V272Q300 300 24 262z', '#f2c23a') + rep(5, i => R(38 + i * 98, 160, 88, 84, '#22303f', 8)) + janelas(x, [0, 1, 2, 3, 4].map(i => [42 + i * 98, 164, 80, 76]), 48, { c: 'basico', b: 'acena' }) + R(532, 160, 42, 128, '#22303f', 6) + R(537, 165, 32, 118, '#8fc4dc', 4) + C(140, 330, 31, '#1b1a24') + C(140, 330, 14, '#c3cbd6') + C(452, 330, 31, '#1b1a24') + C(452, 330, 14, '#c3cbd6') + T('VALDIR TUR', 286, 314, 32, { f: 'cond', b: 800, ls: 3, c: '#fff6df' }) + R(576, 276, 12, 18, '#ffe9a0', 4),
  n: ob('mala', 96, 132, 44) + ob('mala', 150, 134, 36, { rot: 8 }) + ob('ventilador', 214, 124, 52) + ob('galinha', 400, 128, 44) + ob('sofa', 316, 126, 62),
  t: letreiro('EXCURSÃO', x.g, { st: 'sol', y: 22, h: 46, w: 360, dy: 7 }) }; };

D.cachoeira = x => { const r = sorteio(x); return {
  f: ceu('#bfe6d8', '#5fae86') + colina([[0, 90], [90, 60], [190, 96], [230, 400]], '#2f7a52') + colina([[360, 400], [400, 84], [500, 58], [600, 92]], '#2f7a52') + P('M150 400L176 96Q210 70 232 92L250 400zM350 400L366 92Q396 66 432 96L470 400z', '#6f6a62') + P('M170 150l40 -14l14 50l-46 10zM386 170l40 -8l12 50l-44 6zM186 250l46 -6l6 60h-50z', '#827c72') + rep(6, i => arv([20, 92, 150, 452, 520, 588][i], [180, 150, 128, 130, 158, 178][i], 0.8, i % 2 ? '#3f8f5a' : '#2f7a4a')),
  a: [180, 100, 240, 170],
  m: P('M206 92Q300 76 392 92L420 330H180z', '#e9f8fb') + L(rep(16, i => `M${214 + i * 11} 98Q${208 + i * 12} 200 ${196 + i * 14} 326`), '#bfe3ee', 4) + E(300, 330, 300, 60, '#4fb3b8') + E(300, 318, 190, 30, '#dff6f8', op(0.9)) + rep(12, i => C(150 + i * 28, 308 + r() * 14, 8 + r() * 12, '#ffffff', op(0.85))),
  g: palco(x, { x: 300, y: 224, t: 82, gap: 1.42, c: 'praia', b: ['alto', 'rosto', 'abre', 'alto'], m: ['grito', 'riso', 'grito', 'riso'] }) + rep(16, i => L(`M${196 + i * 14} ${120 + r() * 30}v${n1(26 + r() * 40)}`, '#ffffff', 3.4, op(0.6))),
  n: P('M0 400V326Q120 306 300 322T600 314V400z', '#3fa0a8', op(0.92)) + brilho(r, 330, 384, '#ffffff', 0.6, 22) + P('M430 400Q440 340 500 334Q560 330 600 350V400z', '#6f6a62') + ob('cachorro', 520, 304, 84) + placa(['ENTRADA R$ 20', 'cachorro não paga'], 78, 304, 130, '#8a5a30', { z: 15, pau: 80, rot: -3 }),
  t: letreiro('CACHOEIRA', x.g, { st: 'verde', y: 28, h: 58, w: 400 }) }; };

D.pescaria = x => { const r = sorteio(x); return {
  f: ceu('#f0a060', '#ffd9a0', '#fff0c8') + sol(470, 146, 34, '#fff3c4') + colina([[0, 176], [130, 150], [280, 172], [440, 146], [600, 168]], '#5f7f6a') + colina([[0, 196], [200, 180], [420, 196], [600, 182]], '#3f6354'),
  a: [330, 100, 250, 100],
  m: '',
  g: palco(x, { x: 270, y: 160, t: 66, gap: 1.6, c: 'pescador', ac: e => (e.eu ? 'vara' : 0), b: (e, k) => (e.eu ? 'uma' : [null, 'alto'][k % 2]), max: 4 }),
  n: P('M96 232H470Q456 290 410 294H150Q112 290 96 232z', '#a8582c') + P('M96 232H470L466 246H100z', '#d98a4a') + R(0, 270, 600, 130, '#1f6f86', 0, op(0.9)) + L('M0 270q25 -8 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0', '#bfeaf0', 4) + G(BI.peixe('#4f8f7a', '#7fc4a2'), 300, 338, [3.1, 1.75]) + L('M184 372q-20 -6 -22 -16', '#143f4a', 4) + rep(9, i => C(120 + r() * 60, 290 + r() * 90, 2 + r() * 4, '#d9f4f8', op(0.6))),
  t: letreiro('PESCARIA', x.g, { st: 'mar', y: 24, h: 56, w: 370 }) }; };

D.camping = x => { const r = sorteio(x); return {
  f: ceu('#10183a', '#2f3f6e', '#5a5a86') + estrelas(r, 80, 230) + C(510, 76, 26, '#f6f0d6') + C(500, 70, 22, '#1a2348', op(0.35)) + colina([[0, 236], [140, 200], [300, 232], [460, 196], [600, 226]], '#182a3a') + rep(13, i => pinh(i * 50 + r() * 12, 262 + (i % 2) * 8, 86 + r() * 50, i % 2 ? '#173a36' : '#12302f')),
  a: [60, 140, 220, 150],
  m: chao(258, '#23402f') + [[64, 226], [548, 232], [588, 210], [20, 214]].map(q => C(q[0], q[1], 4, '#f7f0a0') + C(q[0] + 14, q[1], 4, '#f7f0a0') + C(q[0], q[1], 1.6, '#1a1420') + C(q[0] + 14, q[1], 1.6, '#1a1420')).join('') + G(P('M-104 60L-30 -52Q10 -30 34 -46L112 60z', '#e8702a') + P('M-30 -52Q-6 0 -20 60H-104z', '#c4551c') + P('M-4 60Q10 6 26 -34L58 60z', '#3a1f16') + L('M34 -46L70 -76M-30 -52L-34 -78', '#d9d2c0', 4) + L('M-104 60l-24 12M112 60l22 12', '#d9d2c0', 2), 130, 266, 1, 7),
  g: palco(x, { x: 380, y: 214, t: 76, gap: 1.42, c: 'capuz', b: ['segura', 'rosto', null], m: (e, k) => (k % 2 ? 'medo' : 0) }),
  n: P('M0 400V350Q200 334 380 348T600 340V400z', '#1b3326') + G(E(0, 14, 74, 16, '#ff9a3a', op(0.28)) + L('M-34 12L34 -4M34 12L-34 -4', '#5a3a20', 11) + P('M-26 4Q-40 -34 -8 -66Q-6 -42 6 -40Q8 -62 20 -72Q42 -34 24 4z', '#f7a531') + P('M-12 4Q-20 -18 0 -38Q18 -18 12 4z', '#fff0a8'), 236, 346, 1.05) + ob('violao', 516, 340, 92, { rot: 12 }),
  t: letreiro('CAMPING', x.g, { st: 'noite', y: 26, h: 60, w: 340, x: 240 }) }; };

D.laje = x => { const r = sorteio(x), cs = ['#c9744a', '#d98f5a', '#b5623c', '#e0a45a', '#a95a3a']; return {
  f: ceu('#3fa9dc', '#bfe9f4') + sol(80, 66, 26) + nuvem(430, 118, 0.9) + rep(26, i => { const px = (i % 13) * 50 - 10 + (i > 12 ? 22 : 0), h = 44 + r() * 44, py = i > 12 ? 300 : 250; return R(px, py - h, 48, h, cs[i % 5]) + R(px + 9, py - h + 12, 12, 13, '#3a2c2a') + R(px + 28, py - h + 12, 12, 13, '#3a2c2a') + (i % 3 === 0 ? P(`M${n1(px + 8)} ${n1(py - h)}v-16q14 -8 30 0v16z`, '#2f7fd0') : i % 3 === 1 ? L(`M${n1(px + 24)} ${n1(py - h)}v-18m-9 4h18m-14 5h10`, '#4a4f5c', 2) : ''); }),
  a: [120, 110, 380, 170],
  m: R(0, 282, 600, 118, '#b9bfc6') + R(0, 282, 600, 9, '#dfe4e8') + G(R(-46, -92, 92, 96, '#2f7fd0', 8) + E(0, -92, 50, 13, '#4f9ae8') + E(0, -96, 40, 9, '#2f6fb8') + T('1000 L', 0, -34, 20, { f: 'cond', c: '#d9ecff' }), 530, 288) + L('M14 172Q190 206 466 176', '#fff6e0', 2.4) + P('M58 180h52l10 16l-9 6l-6 -6v42h-42v-42l-6 6l-9 -6z', '#f2c23a') + P('M150 188h44l6 62h-20l-8 -40l-8 40h-20z', '#3f5f9a') + P('M236 192h40v14q-20 26 -40 0z', '#e07fb0') + P('M404 184h52v44h-52z', '#ffffff') + L('M404 194h52M404 206h52M404 218h52', '#e0453a', 3),
  g: palco(x, { x: 292, y: 226, t: 80, gap: 1.34, c: 'praia', ac: (e, i) => (e.p.age < 10 ? 'boiapato' : ['escuros', 'palha', 0][i % 3]), b: (e, k) => (e.p.age < 10 ? 'alto' : [null, 'uma'][k % 2]) }),
  n: E(292, 372, 250, 38, '#2f7fd0') + E(292, 340, 254, 32, '#4f9ae8') + E(292, 338, 232, 24, '#8fdcf2') + brilho(r, 326, 350, '#ffffff', 0.8, 0) + L('M100 334q18 -6 36 0M430 342q18 -6 36 0M210 350q16 -5 32 0M330 330q16 -5 32 0', '#ffffff', 3) + P('M42 372Q292 440 542 372L546 356Q292 420 38 356z', '#f7d774') + ob('coxinha', 64, 352, 40) + ob('ventilador', 556, 340, 86),
  t: letreiro('COSTA DA LAJE', x.g, { st: 'sol', y: 26, h: 56, w: 460 }) }; };

D.romaria = x => { const r = sorteio(x), cs = ['#e0453a', '#f2c23a', '#3fa35a', '#3f8fd6', '#e07fb0', '#ffffff', '#f2872f']; return {
  f: ceu('#6fb8e0', '#ffe9c4') + raios(152, 130, '#fff6d0', 0.32) + nuvem(80, 150, 0.8) + nuvem(530, 140, 0.8) + colina([[0, 236], [70, 214], [150, 206], [230, 216], [330, 262], [460, 282], [600, 276]], '#7fae5c'),
  a: [62, 104, 180, 130],
  m: P('M84 400L138 208H166L230 400z', '#e3d6bd') + L(rep(16, i => `M${n1(136 - i * 3.3)} ${214 + i * 12}H${n1(168 + i * 3.9)}`), '#b9a988', 3) + G(R(-46, -46, 92, 66, '#fff8ea') + P('M-52 -44L0 -84L52 -44z', '#c9694a') + R(-66, -78, 26, 98, '#fff8ea') + R(40, -78, 26, 98, '#fff8ea') + P('M-70 -76L-53 -108L-36 -76zM36 -76L53 -108L70 -76z', '#c9694a') + L('M0 -84v-20M-8 -96h16', '#7a4a2a', 4) + R(-11, -14, 22, 34, '#7a4a2a', 10) + C(0, -36, 9, '#8fc4dc') + R(-59, -58, 12, 20, '#8fb7cc', 6) + R(47, -58, 12, 20, '#8fb7cc', 6), 152, 200, 1.12),
  g: palco(x, { x: 384, y: 230, t: 80, gap: 1.42, c: 'basico', ac: (e, i) => (i % 2 ? 0 : 'palha'), b: [null, 'alto', null] }),
  n: L('M0 306Q300 344 600 306M0 356Q300 392 600 356', '#8a6a4a', 5) + rep(62, i => { const t = i / 61, k = i % 2, px = t * 600, py = (k ? 306 : 356) + (k ? 38 : 36) * 2 * t * (1 - t); return P(`M${n1(px)} ${n1(py)}q${n1(-6 + r() * 12)} 22 ${n1(-4 + r() * 8)} ${n1(36 + r() * 12)}l7 -3q2 -20 3 -34z`, cs[i % 7]); }),
  t: letreiro('ROMARIA', x.g, { st: 'terra', y: 28, h: 54, w: 330, x: 400, wt: 350 }) }; };

D.termas = x => { const r = sorteio(x), cp = ['#f2872f', '#3f8fd6', '#e07fb0', '#3fa35a']; return {
  f: ceu('#8fd0c8', '#e9f5df') + colina([[0, 170], [140, 130], [300, 164], [460, 126], [600, 160]], '#6fae7a') + rep(7, i => coq(30 + i * 92, 214, 78 + (i % 3) * 16, i % 2 ? 1 : -1, 0.62)) + R(0, 206, 600, 30, '#f0dcae'),
  a: [90, 110, 420, 120],
  m: E(300, 330, 330, 118, '#fdf6e6') + E(300, 326, 308, 104, '#4fb9c4') + E(300, 318, 290, 88, '#6fd0d6') + rep(7, i => { const e = fulano('tm' + i, 30 + i * 9), px = [62, 138, 470, 540, 210, 392, 300][i], py = [292, 262, 258, 294, 246, 244, 240][i]; return ator(Object.assign(e, { p: e.p }), 0, { sd: 1, mk: '' }, { c: 'praia', ac: ['touca:' + cp[i % 4]] }, px, py, 32, ['riso', 'neutro', 'feliz'][i % 3], null, { ate: 72 }) + E(px, py + 17, 20, 5, '#6fd0d6') + L(`M${px - 21} ${py + 16}q21 8 42 0`, '#ffffff', 2); }),
  g: palco(x, { x: 300, y: 292, t: 74, gap: 1.62, c: 'praia', ac: (e, i) => 'touca:' + cp[i % 4], b: null, m: ['riso', 'feliz', 'riso'] }) + P('M12 400V338Q80 326 150 334T300 332T450 334T588 336V400z', '#58c4cc', op(0.94)) + L('M40 340q30 -8 60 0t60 -4t60 2t60 -3t60 3t60 -2t60 2t60 0', '#ffffff', 3.4, op(0.85)),
  n: rep(6, i => L(`M${70 + i * 92} 370q16 -7 32 0t32 0`, '#ffffff', 3.4, op(0.8))) + rep(10, i => L(`M${40 + i * 60} ${236 + (i % 3) * 20}q-12 -16 0 -32t0 -32`, '#ffffff', 7, op(0.4))) + ob('abacaxi', 500, 350, 46, { rot: 18 }) + C(92, 352, 23, '#f2c23a') + C(92, 352, 11, '#6fd0d6'),
  t: letreiro('ÁGUAS QUENTES', x.g, { st: 'mar', y: 26, h: 56, w: 480 }) }; };

D.colonia = x => { const r = sorteio(x), cs = ['#f2c23a', '#e0453a', '#3fa35a', '#e07fb0', '#f2872f']; return {
  f: ceu('#48b4e6', '#d6f2f6') + sol(530, 66, 24) + nuvem(80, 140, 0.8) + colina([[0, 246], [200, 222], [420, 244], [600, 220]], '#7fc06a') + casa(20, 250, 96, 52, '#fdf0cf', '#c9694a') + casa(486, 250, 96, 52, '#fdf0cf', '#c9694a'),
  a: [140, 90, 330, 180],
  m: P('M600 96Q470 100 420 170Q366 250 250 262Q120 272 -10 400H600z', '#e0453a') + P('M600 126Q480 130 440 190Q384 276 262 292Q140 304 60 400H600z', '#3fb0dc') + L('M600 146Q494 150 456 204Q398 294 270 314Q170 326 110 400M600 172Q510 178 476 226Q420 312 290 338Q200 352 164 400', '#d9f4fb', 5) + rep(4, i => R(520 - i * 86, 236 + i * 40, 9, 180, '#c9cfd6')),
  g: '', n: (() => { const q = x.q.filter(e => !e.pet).slice(0, 4), n = q.length; return q.map((e, i) => { const px = n === 1 ? 300 : 500 - i * (400 / Math.max(1, n - 1)) * 0.92 - 10, py = 176 + Math.pow((500 - px) / 400, 0.8) * 128, t = 66; return ator(e, i, x, { c: 'praia' }, px, py, t, /queimado|gesso/.test(x.mk || '') && e.eu ? 'chora' : e.p.age > 11 && e.p.age < 17 ? 'neutro' : ['grito', 'riso', 'grito', 'riso'][i], 'alto', { rotG: -14, ate: 118 }) + G(E(0, 0, 62, 24, cs[i]) + E(0, -7, 38, 9, esc(cs[i], 0.25)) + L('M-50 4q8 10 16 12M34 16q10 -4 16 -12', '#ffffff', 5), px + 22, py + 84, 1, -16) + rep(4, j => C(px - 58 + j * 7, py + 78 + r() * 30, 4 + r() * 6, '#ffffff', op(0.85))); }).reverse().join(''); })(),
  t: letreiro('COLÔNIA DE FÉRIAS', x.g, { st: 'sol', y: 28, h: 54, w: 470, x: 272, wt: 440 }) }; };

D.fronteira = x => { const r = sorteio(x), cs = ['#d6392f', '#3f6fc0', '#3fa35a', '#c2417c', '#f2872f', '#6a5acd']; return {
  f: ceu('#e8b45a', '#fbe6b0') + P('M-10 250Q300 120 610 250V274Q300 146 -10 274z', '#8f99a8') + L(rep(13, i => `M${20 + i * 47} ${n1(254 - 62 * Math.sin(Math.PI * (20 + i * 47) / 600))}V290`), '#8f99a8', 6) + R(0, 276, 600, 124, '#b98a4a') + rep(6, i => G(R(-40, -58, 80, 62, '#fdf0cf') + P('M-48 -58h96l-10 -18h-76z', cs[i]) + rep(4, j => R(-48 + j * 24, -58, 12, 12, '#ffffff', 5)) + T(['ELETRÔNICO', 'PERFUME', 'MEIA 3 POR 1', 'COBERTOR', 'PENDRAIVE', 'BALANÇA'][i], 0, -34, 13, { c: '#22202b', f: 'cond', w: 72 }), 50 + i * 100, 288)),
  a: [120, 160, 360, 120],
  m: '',
  g: palco(x, { x: 300, y: 212, t: 78, gap: 1.9, c: 'basico', b: 'segura', max: 3, m: ['feliz', 'riso', 'serio'] }),
  n: rep(3, j => rep(7 - j, i => { const c = cs[(i + j * 2) % 6], px = 54 + i * 82 + j * 40 + r() * 8, py = 392 - j * 34; return G(R(-42, -38, 84, 40, c, 9) + L('M-42 -26H42M-42 -12H42M-26 -38V2M0 -38V2M26 -38V2', '#ffffff', 2.4, op(0.55)) + L('M-16 -38q16 -16 32 0', '#22202b', 3), px, py, 1, -4 + r() * 8); })) + ob('tv', 506, 268, 74) + ob('ventilador', 88, 256, 78),
  t: letreiro('COMPRAS NA FRONTEIRA', x.g, { st: 'sol', y: 26, h: 48, w: 530 }) }; };

D.shopping = x => { const r = sorteio(x); return {
  f: grad(['#fbeedd', '#f3d9e4'], 0, 0, 600, 400) + R(0, 96, 600, 12, '#ffffff') + R(0, 236, 600, 12, '#ffffff') + [['CALÇA & CIA', '#3f6fc0'], ['BOBOS MODAS', '#c2417c'], ['PASTEL', '#f2872f'], ['ÓTICA VÊ', '#3fa35a']].map((q, i) => R(8 + i * 152, 126, 132, 108, cla(q[1], 0.72), 4) + R(8 + i * 152, 126, 132, 26, q[1], 4) + T(q[0], 74 + i * 152, 146, 17, { f: 'cond', w: 120 }) + R(20 + i * 152, 166, 46, 66, '#ffffff', 2, op(0.7)) + R(80 + i * 152, 166, 46, 66, '#ffffff', 2, op(0.7))).join('') + L('M0 90H600M0 230H600', '#c9a3b4', 4) + chao(330, '#e9cfd8', '#ffffff'),
  a: [150, 110, 300, 130],
  m: P('M600 146L600 244L200 400H-90z', '#4a4f5c') + L(rep(14, i => `M${600 - i * 44} ${n1(186 + i * 20)}h-34v20`), '#8f99a8', 5) + L('M600 126L-60 402', '#22202b', 12) + L('M600 122L-60 398', '#c3cbd6', 4),
  g: (() => { const q = x.q.filter(e => !e.pet).slice(0, 4), n = q.length, z = []; q.forEach((e, i) => { const px = 440 - i * (n > 3 ? 112 : 130) - (n < 3 ? 90 : 0), py = 170 + (440 - px) * 0.41 - 14; z.push(ator(e, i, x, { c: 'basico' }, px, py + (e.p.age < 12 ? 34 : 0), 66, e.p.age > 11 && e.p.age < 17 ? 'neutro' : i % 2 ? 'medo' : 'riso', i % 2 ? 'estendeD' : 'alto', { pe: 1 })); }); return z.reverse().join(''); })(),
  n: P('M600 244L220 400H600z', '#6d7480') + P('M600 244L220 400H252L600 260z', '#c3cbd6') + ob('sacola', 540, 332, 88) + ob('sacola', 470, 356, 56),
  t: letreiro('SHOPPING DA CAPITAL', x.g, { st: 'chique', y: 24, h: 38, w: 480, fx: '#6b2440', dy: 10 }) }; };

D.zoo = x => ({
  f: ceu('#8fd0e8', '#e9f6dc') + colina([[0, 200], [160, 170], [330, 198], [600, 164]], '#7fb86a') + arv(60, 236, 1.2) + arv(560, 236, 1.3, '#3f8a4e') + E(330, 260, 250, 60, '#c9a86a'),
  a: [200, 110, 260, 160],
  m: bi('girafa', 486, 166, 0.86) + G(E(0, 20, 78, 40, '#d99a3f') + E(-60, 40, 17, 9, '#c4832c') + E(48, 44, 20, 9, '#c4832c') + L('M72 8Q112 -10 104 -44', '#d99a3f', 9) + E(102, -50, 11, 12, '#8a4a1c') + E(-20, -16, 44, 40, '#a8571f') + E(-20, -20, 34, 32, '#bf6a28') + C(-46, -48, 9, '#d99a3f') + C(8, -48, 9, '#d99a3f'), 262, 196, 0.9),
  g: L(rep(16, i => `M${10 + i * 40} 236V330`), '#8f99a8', 5) + L('M0 244H600M0 318H600', '#8f99a8', 6) + palco(x, { x: 300, y: 268, t: 80, gap: 1.5, c: 'basico', b: ['aponta', 'uma', null] }),
  n: placa(['LEÃO', '(de costas)'], 76, 330, 116, '#2b7a4b', { z: 19, pau: 60 }) + rep(9, i => C(540 + (i % 3) * 12, 330 - Math.floor(i / 3) * 10, 7, i % 2 ? '#ffffff' : '#fff3cf')) + P('M524 336h48l-7 54h-34z', '#e0453a') + L('M534 338l4 50M548 338v50M562 338l-4 50', '#ffffff', 5),
  t: letreiro('ZOOLÓGICO', x.g, { st: 'verde', y: 26, h: 56, w: 400 }) });

// ---------- a viagem que virou outra coisa ----------
D.posto = x => { const r = sorteio(x); return {
  f: ceu('#e98a5a', '#ffd9a0', '#fff0cf') + sol(70, 150, 30) + colina([[0, 220], [200, 196], [420, 218], [600, 190]], '#b9804a') + R(300, 152, 290, 118, '#fdf3dc') + R(286, 132, 320, 26, '#d6392f') + T('AUTO POSTO E LANCHONETE', 446, 152, 18, { f: 'cond', w: 290 }) + R(318, 178, 74, 60, '#ffe9b0') + ob('coxinha', 342, 206, 38) + ob('coxinha', 372, 210, 32) + R(410, 178, 60, 92, '#7a4a2a') + R(490, 178, 84, 60, '#bfe3ee') + T('BANHO R$ 8', 532, 214, 15, { f: 'cond', c: '#22303f', w: 76 }),
  a: [300, 130, 290, 140],
  m: chao(268, '#6a6f7a', '#dfe4e8') + G(R(-104, -92, 208, 96, '#fdf6e6', 12) + R(-104, -34, 208, 38, '#3f8fd6') + rep(5, i => R(-94 + i * 38, -80, 32, 34, '#22303f', 4)) + C(-60, 6, 17, '#1b1a24') + C(60, 6, 17, '#1b1a24') + P('M104 -60L140 -92L146 -84L106 -34z', '#fdf6e6') + rep(5, i => C(122 + i * 8 - (i % 2) * 14, -104 - i * 15, 13 + i * 4, '#5a5f6a', op(n1(0.75 - i * 0.12)))), 142, 262),
  g: palco(x, { x: 330, y: 240, t: 82, gap: 1.42, c: 'basico', b: ['cruza', 'cintura', 'queixo', null], m: (e, k) => ['neutro', 'triste', 'riso', 'bravo'][(k + x.sd) % 4] }),
  n: ob('mala', 96, 346, 86) + ob('cachorro', 536, 334, 84) + ob('mala', 34, 362, 60, { rot: -8 }),
  t: letreiro('KM 214', x.g, { st: 'sol', y: 26, h: 60, w: 260 }) }; };
D.sala = x => { const r = sorteio(x), W = D[x.i] && x.i !== 'sala' ? D[x.i](Object.assign({}, x, { al: 0, q: [], mk: '' })) : null; return {
  f: R(0, 0, 600, 400, '#cfc8b8') + rep(9, i => R(i * 70, 0, 2, 280, '#bdb5a3')) + R(0, 0, 600, 26, '#e9e4d8') + rep(5, i => R(40 + i * 118, 6, 70, 12, '#fffbe6')) + chao(276, '#8a5a6a', '#7a4a5a') + rep(26, i => C(12 + (i % 13) * 48, 294 + Math.floor(i / 13) * 34, 8, '#a86a7a')),
  a: [160, 96, 290, 150],
  m: R(172, 128, 256, 128, '#3a3f4a', 3) + recorta('M180 136h240v112h-240z', R(180, 136, 240, 112, '#8fd0e8') + (W ? G(W.f + W.m, 174, 126, 0.42) : '')) + P('M300 0L180 136H420z', '#ffffff', op(0.14)) + T('Fig. 1: o que tem lá fora', 300, 243, 13, { c: '#ffffff', f: 'sans' }) + G(R(-26, -40, 52, 76, '#dfe5ea', 5) + R(-18, -88, 36, 50, '#a9dcf0', 9) + R(-10, -22, 8, 6, '#3f8fd6') + R(4, -22, 8, 6, '#d6392f'), 532, 250),
  g: palco(x, { x: 300, y: 256, t: 80, gap: 1.6, c: 'terno', ac: 'cracha', b: ['queixo', 'cruza'], m: ['neutro', 'serio'] }),
  n: P('M-10 400V350H610V400z', '#7a5230') + R(0, 350, 600, 6, '#9a6a42') + ob('cafe', 126, 340, 54) + ob('cafe', 180, 346, 46) + ob('celular', 468, 340, 54, { rot: 66 }) + ob('livro', 402, 346, 60) + G(P('M-26 14h52l-8 -20h-36z', '#22202b') + T(String(x.nm || 'VOCÊ').toUpperCase(), 0, 9, 12, { f: 'cond', w: 42 }), 300, 344, 1.3),
  t: letreiro('SALA 4', x.g, { st: 'frio', y: 34, h: 52, w: 230 }) }; };
D.rodo = x => { const r = sorteio(x); return {
  f: R(0, 0, 600, 400, '#b9c4c9') + R(0, 0, 600, 84, '#8f99a2') + rep(7, i => R(i * 96 - 12, 84, 12, 200, '#98a3ab')) + R(120, 112, 360, 90, '#1b1f2a', 4) + [['20H00', 'DESTINO', 'ATRASADO'], ['20H30', 'OUTRO DESTINO', 'ATRASADO'], ['21H00', 'QUALQUER UM', 'JÁ FOI']].map((q, i) => T(q[0], 138, 131 + i * 27, 17, { f: 'maq', a: 'start', c: '#f7b733' }) + T(q[1], 226, 131 + i * 27, 17, { f: 'maq', a: 'start', c: '#f7b733', w: 126 }) + T(q[2], 464, 131 + i * 27, 17, { f: 'maq', a: 'end', c: i === 2 ? '#ff6a5a' : '#f7b733' })).join(''),
  a: [120, 104, 360, 96],
  m: chao(276, '#7a828a', '#d9dfe3') + rep(8, i => R(10 + i * 76, 246, 66, 14, '#e07a2a', 5) + R(14 + i * 76, 214, 58, 30, '#e07a2a', 7)),
  g: palco(x, { x: 300, y: 228, t: 80, gap: 1.46, c: 'basico', b: ['queixo', 'cruza', 'segura', null], m: ['triste', 'neutro', 'triste', 'neutro'] }),
  n: ob('mala', 90, 346, 92) + ob('mala', 508, 344, 96) + ob('coxinha', 300, 362, 56) + ob('pombo', 420, 360, 48) + ob('pombo', 184, 366, 42),
  t: letreiro('RODOVIÁRIA', x.g, { st: 'frio', y: 20, h: 44, w: 400, dy: 5 }) }; };

// ---------- Brasil ----------
D.nordeste = x => { const r = sorteio(x); return {
  f: ceu('#2fa8d8', '#a9e4ee', '#fff0c9') + sol(92, 86, 28) + nuvem(470, 130, 0.8) + R(0, 206, 600, 200, '#1fa3b4') + R(0, 206, 600, 22, '#1787a0') + brilho(r, 214, 300) + P('M600 116Q540 112 508 134Q470 140 452 176Q430 186 424 212H600z', '#d9703a') + P('M600 146Q556 146 530 160Q500 168 486 212H600z', '#c2572a') + P('M600 112Q540 108 508 130L512 138Q548 118 600 122z', '#5fa55a') + L('M470 172l20 34M520 142l14 60M556 132l6 70', '#a8441f', 2.4),
  a: [420, 104, 180, 110],
  m: coq(576, 330, 210, -1, 1.05) + coq(30, 330, 170, 1, 0.95),
  g: P('M296 312L300 92Q430 190 422 282Q360 270 296 292z', '#ffffff') + P('M298 170Q354 190 392 214Q408 240 414 264Q350 238 297 238z', '#e0453a') + P('M299 130Q330 150 354 170Q328 164 298 160z', '#f2c23a') + L('M296 316L300 88', '#7a4f2c', 7) + palco(x, { x: 236, y: 232, t: 70, gap: 1.5, c: 'praia', ac: (e, i) => (i % 2 ? 'escuros' : 'palha'), b: [null, 'alto', null] }),
  n: P('M74 306H500Q488 334 456 338H122Q84 334 74 306z', '#b5713a') + L('M80 312H494M98 324H480', '#8a4f24', 3) + onda(330, '#2fb8c4', 6, 60) + onda(352, '#6fd6d6', 5, 48) + P('M0 400V374Q150 362 300 376T600 370V400z', '#f3dca2') + ob('chinelo', 90, 384, 34, { rot: 60 }),
  t: letreiro('NORDESTE', x.g, { st: 'mar', y: 26, h: 60, w: 400 }) }; };

D.serra = x => { const r = sorteio(x), enx = (a, b, w, h, c) => R(a, b - h, w, h, '#fff6e6') + P(`M${a - 12} ${b - h}L${a + w / 2} ${b - h - w * 0.62}L${a + w + 12} ${b - h}z`, c) + L(`M${a} ${b - h}H${a + w}V${b}H${a}zM${a + w / 2} ${b - h}V${b}M${a} ${b - h / 2}H${a + w}M${a} ${b - h / 2}L${a + w / 2} ${b - h}L${a + w} ${b - h / 2}`, '#7a4030', 4.4) + R(a + w * 0.36, b - h - w * 0.26, w * 0.28, w * 0.2, '#ffd98a', 2) + P(`M${a - 14} ${b - h + 3}L${a + w / 2} ${b - h - w * 0.62 - 3}L${a + w + 14} ${b - h + 3}l-8 3L${a + w / 2} ${b - h - w * 0.5}L${a - 6} ${b - h + 6}z`, '#ffffff', op(0.85)); return {
  f: ceu('#8fb4d0', '#dfeaf0') + colina([[0, 196], [130, 160], [280, 190], [440, 150], [600, 182]], '#7f9fa8') + colina([[0, 226], [200, 200], [400, 226], [600, 204]], '#5f8a72') + arau(292, 256, 118) + arau(344, 250, 88, '#3f7a5c'),
  a: [30, 120, 240, 150],
  m: enx(36, 290, 118, 84, '#b5502f') + enx(446, 290, 124, 92, '#8a3a4a') + R(0, 286, 600, 120, '#8fae7a'),
  g: palco(x, { x: 300, y: 224, t: 84, gap: 1.44, c: 'la', ac: (e, i) => (i % 2 ? 'cachecol:' + COR[(i + 4) % 8] : 'gorro:' + COR[(i + 5) % 8]), b: ['segura', null, 'cruza'] }),
  n: rep(20, i => { const px = i * 32 - 4, py = 372 + (i % 3) * 8; return C(px, py, 22, i % 2 ? '#3f7a4a' : '#4f8a56') + rep(7, j => C(px - 10 + (j % 3) * 10, py - 14 + Math.floor(j / 3) * 9, 6.4, ['#7f8fe0', '#a98fe0', '#e59ac4'][(i + j) % 3])); }) + G(E(0, 22, 58, 12, '#7a4a2a') + P('M-44 -20H44Q42 20 0 22Q-42 20 -44 -20z', '#d6392f') + E(0, -20, 44, 11, '#ffd76a') + L('M-20 -22l-22 -40M22 -22l24 -38', '#c3cbd6', 3.4) + R(-50, -72, 13, 12, '#d9a25a', 2, ' transform="rotate(-20 -44 -66)"') + R(40, -70, 13, 12, '#d9a25a', 2) + L('M-8 -36q-8 -10 0 -20M10 -36q-8 -10 0 -20', '#ffffff', 4, op(0.8)), 300, 346, 0.95),
  t: letreiro('SERRA GAÚCHA', x.g, { st: 'frio', y: 26, h: 56, w: 450 }) }; };

D.noronha = x => { const r = sorteio(x); return {
  f: ceu('#1f9ad0', '#8fdcec', '#e9f9f0') + sol(490, 140, 24) + P('M120 236Q130 150 168 128Q196 116 206 160Q212 128 236 122Q268 128 284 236z', '#5f7f4a') + P('M120 236Q130 150 168 128Q150 170 158 236z', '#7f9f5a') + P('M206 160Q212 128 236 122Q222 170 228 236H200z', '#7f9f5a') + P('M388 236Q440 198 520 196Q570 200 600 214V236z', '#4f7a4a') + R(0, 232, 600, 170, '#12a0b0') + R(0, 232, 600, 14, '#0f8398') + brilho(r, 244, 330, '#ffffff', 0.6, 20),
  a: [110, 112, 190, 126],
  m: G(BI.golfinho(), 92, 214, 0.86, -24) + G(BI.golfinho('#5f87a8'), 480, 230, [-0.98, 0.98], 26) + C(150, 254, 5, '#ffffff') + C(60, 262, 7, '#ffffff') + C(424, 276, 6, '#ffffff') + C(530, 280, 8, '#ffffff'),
  g: palco(x, { x: 292, y: 240, t: 78, gap: 1.62, c: 'praia', ac: (e, i) => (i % 2 ? 'flores' : 0), b: ['alto', 'alto', 'uma'], m: ['riso', 'feliz', 'grito'] }),
  n: P('M0 400V316q30 -14 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0V400z', '#2fc0c4', op(0.93)) + P('M0 400V350q25 -10 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V400z', '#7fe0da', op(0.7)) + G(BI.peixe('#f2c23a'), 90, 372, 0.62) + G(BI.peixe('#f2872f'), 500, 366, [-0.56, 0.56]) + G(E(0, 0, 40, 26, '#4f8a56') + L('M-20 -14L-8 10M4 -22V20M22 -14L14 14', '#2f6a42', 4) + E(-48, -4, 14, 11, '#8fbf7a') + E(-20, 26, 16, 8, '#8fbf7a', '') + E(24, 24, 14, 8, '#8fbf7a') + olho(-54, -7, 2.6), 300, 374, 0.7),
  t: letreiro('FERNANDO DE NORONHA', x.g, { st: 'mar', y: 24, h: 50, w: 530 }) }; };

D.bonito = x => { const r = sorteio(x), cs = ['#f2a03a', '#f2c23a', '#d9e4ea', '#e0603a']; return {
  f: ceu('#7fe0dc', '#2fb0b8', '#127a8a') + rep(7, i => P(`M${40 + i * 92} -10L${-40 + i * 100} 400H${30 + i * 100}L${76 + i * 92} -10z`, '#ffffff', op(0.09))) + colina([[0, 350], [140, 336], [320, 356], [470, 332], [600, 348]], '#c9b98a') + P('M0 400V200Q50 210 60 270Q90 300 84 400zM600 400V180Q556 200 548 260Q510 300 520 400z', '#3f6f6a') + rep(12, i => L(`M${20 + i * 52} 392q${i % 2 ? 14 : -14} -26 0 -52t${i % 2 ? 4 : -4} ${-34 - (i % 3) * 14}`, i % 2 ? '#3fa35a' : '#5fbf6a', 7)),
  a: [150, 130, 300, 170],
  m: rep(8, i => G(BI.peixe(cs[i % 4]), 70 + (i * 137) % 480, 142 + (i * 53) % 90, [(i % 2 ? -1 : 1) * 0.42, 0.42])),
  g: palco(x, { x: 300, y: 218, t: 84, gap: 1.6, c: 'mergulho', b: ['acena', 'abre', 'uma'] }) + rep(14, i => C(170 + r() * 270, 130 + r() * 60, 3 + r() * 6, '#ffffff', op(0.5))),
  n: rep(4, i => G(BI.peixe(cs[(i + 1) % 4]), [104, 210, 392, 502][i], [330, 364, 362, 326][i], [(i < 2 ? -1 : 1) * 1.02, 1.02], i < 2 ? -14 : 14)) + ob('celular', 150, 304, 34, { rot: -20 }) + ob('celular', 446, 304, 34, { rot: 20 }),
  t: letreiro('BONITO', x.g, { st: 'mar', y: 26, h: 62, w: 330 }) }; };

D.chapada = x => { const r = sorteio(x); return {
  f: ceu('#e8653a', '#f9b05a', '#ffe9b0') + raios(300, 214, '#fff3c0', 0.24) + sol(300, 200, 40, '#fff3c0') + P('M0 214H70L96 168H214L240 224L0 260zM600 204H520L496 150H392L364 226L600 260z', '#a8503a') + P('M0 224H70L82 204H226L240 224V260H0zM600 214H520L508 186H378L364 226V260H600z', '#c2683f') + colina([[0, 254], [150, 236], [300, 262], [450, 234], [600, 252]], '#5f7f4a') + colina([[0, 290], [200, 264], [400, 290], [600, 262]], '#3f6a44'),
  a: [360, 140, 230, 110],
  m: P('M108 172Q112 220 104 262H122Q126 220 120 172z', '#e9f8fb') + E(113, 262, 20, 6, '#ffffff', op(0.8)),
  g: palco(x, { x: 300, y: 202, t: 58, gap: 1.8, c: 'aventura', b: ['alto', 'cintura', 'alto', 'rosto'], pe: 1, m: (e, k) => (k === 1 ? 'triste' : 0) }),
  n: P('M96 400L150 360L212 346Q300 338 392 346L460 364L510 400z', '#7a4030') + P('M150 360L212 346Q300 338 392 346L460 364L440 372L330 362L250 372z', '#a8604a') + ob('cacto', 52, 340, 84),
  t: letreiro('CHAPADA', x.g, { st: 'terra', y: 26, h: 60, w: 350 }) }; };

D.lencois = x => { const r = sorteio(x); return {
  f: ceu('#2f8fd8', '#a9d9f4') + nuvem(110, 140, 0.7) + nuvem(500, 128, 0.9) + colina([[0, 214], [110, 178], [250, 212], [400, 170], [600, 206]], '#f0e6cf') + P('M250 212Q330 180 400 170Q500 190 600 206V240H250z', '#d9caa8'),
  a: [150, 130, 330, 120],
  m: P('M0 400V252Q90 200 190 244Q300 292 420 236Q520 196 600 238V400z', '#fbf4e2') + P('M190 244Q300 292 420 236Q380 292 280 296Q210 290 190 244z', '#ddd0b2') + E(120, 300, 116, 26, '#1f9fc4') + E(120, 296, 108, 21, '#4fc4dc') + E(500, 296, 110, 24, '#1f9fc4') + E(500, 292, 102, 19, '#4fc4dc') + brilho(r, 288, 304, '#ffffff', 0.7, 8),
  g: palco(x, { x: 300, y: 236, t: 82, gap: 1.46, c: 'praia', ac: (e, i) => (i % 3 === 1 ? 'escuros' : 0), b: ['abre', 'uma', 'rosto'] }) + L(rep(18, i => `M${n1(r() * 560)} ${n1(170 + r() * 150)}h${n1(20 + r() * 50)}`), '#e3d3a8', 2.4, op(0.8)),
  n: P('M0 400V356Q160 328 320 352Q470 372 600 340V400z', '#f0e3c2') + P('M0 400V382Q200 356 380 378Q500 390 600 372V400z', '#e0cfa4') + ob('chinelo', 486, 366, 44, { rot: 70 }) + G(P('M-20 0q20 -30 40 0z', '#d9c493'), 470, 372),
  t: letreiro('LENÇÓIS', x.g, { st: 'mar', y: 26, h: 60, w: 330 }) }; };

D.pantanal = x => { const r = sorteio(x); return {
  f: ceu('#e0603a', '#f7a65a', '#ffe0a0') + sol(420, 178, 46, '#fff0c0') + R(0, 214, 600, 190, '#c96a3f') + R(0, 206, 600, 12, '#4a3a2c') + rep(8, i => arv([14, 80, 150, 226, 330, 470, 540, 594][i], 214, 0.5 + (i % 3) * 0.12, '#4a4a2c')) + brilho(r, 222, 290, '#ffe9b0', 0.7, 20),
  a: [320, 120, 200, 100],
  m: bi('tuiuiu', 84, 292, 0.92) + bi('tuiuiu', 540, 300, 0.72) + rep(5, i => ob('capivara', 176 + i * 62, 246 + (i % 2) * 4, 44 + (i % 2) * 8)),
  g: palco(x, { x: 300, y: 242, t: 78, gap: 1.5, c: 'aventura', ac: 'camera', b: [null, 'aponta', null] }),
  n: P('M0 400V346Q150 336 300 348T600 340V400z', '#8a4a34', op(0.92)) + G(P('M-150 30Q-130 -6 -60 -8Q-46 -34 -20 -10Q70 -16 170 22Q180 30 160 34Q0 50 -150 30z', '#5f8a4a') + rep(9, i => P(`M${-10 + i * 18} ${-9 + i * 3}l8 -10l9 13z`, '#43683a')) + C(-34, -18, 8, '#f7f3c0') + C(-34, -18, 3.4, '#1a1420') + L('M-144 24Q-90 20 -48 22', '#2f4a28', 3) + P(rep(9, i => `M${-140 + i * 11} 23l4 9l5 -9z`), '#ffffff') + C(-136, 10, 3, '#2f4a28'), 170, 352, 0.96) + E(500, 372, 40, 11, '#5f9a4a') + C(508, 366, 9, '#f2b8d0') + E(430, 386, 30, 8, '#5f9a4a'),
  t: letreiro('PANTANAL', x.g, { st: 'terra', y: 26, h: 60, w: 400 }) }; };

D.amazonia = x => { const r = sorteio(x), folha = (px, py, k, rot, c) => G(P('M0 0Q-46 -50 -30 -110Q-20 -140 0 -160Q20 -140 30 -110Q46 -50 0 0z', c) + L('M0 0V-150M0 -40l-24 -20M0 -40l24 -20M0 -80l-24 -20M0 -80l24 -20', esc(c, 0.2), 3), px, py, k, rot); return {
  f: ceu('#a9d98a', '#3f8a5a') + rep(16, i => C(i * 40, 130 + (i % 3) * 20, 46, i % 2 ? '#2f7a4a' : '#256a3f')) + rep(9, i => R(24 + i * 70, 130, 13, 120, '#5a3f2a')) + rep(16, i => C(i * 40 + 14, 190 + (i % 2) * 16, 34, i % 2 ? '#1f5f3a' : '#2a7045')) + R(0, 238, 600, 170, '#7a5a3a') + R(0, 238, 600, 40, '#8a6a44') + brilho(r, 246, 320, '#c9a878', 0.7, 18),
  a: [120, 100, 360, 130],
  m: AT.bicho({ pet: 'Arara', p: { first: 'Arara' }, cor: '#d6392f' }, 96, 176, 74).replace(/#3fa24a/g, '#d6392f').replace(/#4bb85a/g, '#e8503f') + ob('preguica', 500, 152, 86),
  g: palco(x, { x: 300, y: 236, t: 76, gap: 1.6, c: 'basico', ac: (e, i) => (i % 2 ? 'palha' : 0), b: [null, 'rosto', 'alto'] }),
  n: P('M90 322H510Q486 366 420 368H180Q114 366 90 322z', '#7a4a2a') + P('M90 322H510L502 336H98z', '#a86a3c') + P('M0 400V358Q150 350 300 362T600 354V400z', '#6b4c30') + G(BI.golfinho('#f0a0b8'), 508, 344, 0.86, -12) + [[80, 370, 66], [214, 386, 50], [366, 384, 44]].map(q => E(q[0], q[1], q[2], q[2] * 0.26, '#3f8a4a') + E(q[0], q[1] - 3, q[2] - 5, q[2] * 0.2, '#6fb85a') + L(`M${q[0] - q[2]} ${q[1]}V${q[1] - 6}M${q[0] + q[2]} ${q[1]}V${q[1] - 6}`, '#3f8a4a', 4)).join('') + ob('sapo', 80, 344, 44) + folha(-6, 330, 1, 38, '#1f6a3f') + folha(608, 300, 1, -40, '#1f6a3f') + folha(10, 400, 0.9, 62, '#2f8a4f'),
  t: letreiro('AMAZÔNIA', x.g, { st: 'verde', y: 24, h: 60, w: 400 }) }; };

D.salvador = x => { const r = sorteio(x), cs = ['#f2c23a', '#e07fb0', '#3fb0a0', '#e8623f', '#5f8fd6', '#f7e3b0', '#a9d08a']; return {
  f: ceu('#3f9fdc', '#c9ecf4') + nuvem(110, 118, 0.7) + sol(530, 80, 24) + rep(7, i => { const w = 92, px = i * 88 - 10, py = 300 - i * 11, h = 128 + (i % 3) * 14, c = cs[i]; return R(px, py - h, w, h + 40, c) + R(px - 3, py - h - 9, w + 6, 11, '#ffffff') + rep(3, j => R(px + 9 + j * 28, py - h + 16, 18, 34, '#ffffff', 9) + R(px + 12 + j * 28, py - h + 20, 12, 28, '#3f6fa0', 6)) + R(px + 6, py - h + 58, w - 14, 5, '#ffffff') + rep(3, j => R(px + 10 + j * 28, py - h + 74, 18, 50, j === 1 ? '#7a4a2a' : '#ffffff', 2) + (j === 1 ? '' : R(px + 13 + j * 28, py - h + 78, 12, 40, '#3f6fa0'))); }),
  a: [120, 120, 340, 170],
  m: P('M0 316L600 236V400H0z', '#b9a48a') + L(rep(8, i => `M0 ${330 + i * 14}L600 ${250 + i * 18}`), '#9a866c', 1.8) + bandeirinhas(-10, 150, 610, 120, 26, 19),
  g: palco(x, { x: 300, y: 236, t: 84, gap: 1.46, c: 'basico', ac: (e, i) => (i % 2 ? 'palha:#2f8f9c' : 0), b: ['alto', 'uma', 'alto'], m: ['riso', 'feliz', 'riso'] }),
  n: [[96, 352, '#e0453a'], [506, 346, '#f2c23a']].map(([a, b, c]) => G(P('M-44 -44H44L34 44H-34z', c) + E(0, -44, 44, 13, '#fbf3e2') + L('M-42 -30L-20 40L0 -32L20 40L42 -30', '#ffffff', 3.4) + L('M-38 6h76', '#22202b', 4) + E(0, 44, 34, 9, esc(c, 0.25)), a, b, 0.94)).join('') + rep(24, i => L(`M${n1(10 + i * 25)} 392q${n1(-5 + r() * 10)} -10 0 -${n1(14 + r() * 14)}`, cs[i % 7], 4)),
  t: letreiro('SALVADOR', x.g, { st: 'sol', y: 26, h: 58, w: 400 }) }; };

D.ouro = x => { const r = sorteio(x), cs = ['#2f6fb8', '#b5502f', '#3f8a5a', '#c9973a', '#7a3a5a', '#2f6fb8', '#b5502f']; return {
  f: ceu('#9cc8e0', '#f7ecd0') + colina([[0, 180], [160, 120], [330, 160], [600, 90]], '#8faa7a') + G(R(-30, -40, 60, 60, '#fdf6e6') + P('M-36 -40L0 -66L36 -40z', '#b5642f') + R(-44, -64, 18, 84, '#fdf6e6') + R(26, -64, 18, 84, '#fdf6e6') + P('M-46 -64q11 -20 22 0zM24 -64q11 -20 22 0z', '#8a6a4a') + L('M0 -66v-16M-6 -76h12', '#8a6a4a', 3) + R(-8, -10, 16, 30, cs[0], 8), 486, 128),
  a: [430, 60, 116, 100],
  m: rep(7, i => { const px = i * 94 - 20, py = 368 - i * 40, h = 106; return R(px, py - h, 96, 200, '#fdf8ec') + P(`M${px - 6} ${py - h + 2}l14 -26h84l14 26z`, '#b5642f') + rep(2, j => R(px + 12 + j * 44, py - h + 16, 26, 38, cs[i], 13) + R(px + 17 + j * 44, py - h + 22, 16, 32, '#dff0f6', 8) + L(`M${px + 25 + j * 44} ${py - h + 22}v32`, cs[i], 2)) + R(px + 32, py - h + 62, 30, 60, cs[i], 3); }),
  g: P('M-10 420L610 196V420z', '#a99c8a') + rep(60, i => { const t = r(), px = r() * 600, base = 404 - px * 0.36, py = base + t * (400 - base) + 6; return E(px, py, 9, 4, i % 2 ? '#978a78' : '#bbaf9c', ` transform="rotate(-20 ${n1(px)} ${n1(py)})"`); }) + (() => { const q = x.q.filter(e => !e.pet).slice(0, 4), n = q.length; return q.map((e, i) => { const px = 268 + (i - (n - 1) / 2) * 112, py = 420 - px * 0.36 - 128 + (e.p.age < 7 ? 52 : e.p.age < 12 ? 26 : 0); return ator(e, i, x, { c: 'basico', ac: i % 2 ? 'camera' : 0 }, px, py, 56, ['grito', 'triste', 'riso', 'medo'][i], ['abre', 'cintura', 'alto', 'rosto'][i], { pe: 1, rotG: 13 }); }).join(''); })(),
  n: ob('cachorro', 540, 316, 62, { rot: -18 }) + ob('pao', 176, 374, 44, { rot: -20 }) + placa(['PADARIA', '↑ 1,2 km'], 74, 344, 104, '#7a3a5a', { z: 16, pau: 60, rot: -6 }).replace(/↑/g, 'só'),
  t: letreiro('CIDADE HISTÓRICA', x.g, { st: 'terra', y: 20, h: 46, w: 320, x: 196, wt: 344 }) }; };

D.rio = x => { const r = sorteio(x); return {
  f: ceu('#f2905a', '#ffc98a', '#ffeec4') + sol(112, 170, 32, '#fff3cf') + P('M330 236Q340 150 392 104Q424 82 456 116Q498 160 512 236z', '#5a5a6e') + P('M330 236Q340 150 392 104Q408 92 424 94Q380 150 384 236z', '#74748a') + P('M196 236Q214 186 262 176Q312 176 340 236z', '#6a7a6a') + P('M500 236Q540 190 600 184V236z', '#6a7a6a') + P('M0 236Q20 196 74 190Q140 196 160 236z', '#7f8a74') + R(0, 232, 600, 170, '#2f8fa8') + brilho(r, 240, 330, '#ffe9c4', 0.7, 22) + rep(6, i => P(`M${30 + i * 96} ${252 + (i % 3) * 14}l0 -20l15 20zM${22 + i * 96} ${254 + (i % 3) * 14}h26l-6 6h-14z`, '#ffffff')),
  a: [330, 92, 186, 144],
  m: L('M-10 116L424 102L620 -20', '#3a3a4a', 3) + P('M0 400V348Q160 326 330 350T600 334V400z', '#f0d9a4'),
  g: L('M236 122L300 176L364 122', '#3a3a4a', 5) + R(226, 116, 148, 10, '#3a3a4a', 5) + R(78, 172, 444, 196, '#fdf6e6', 26) + R(78, 304, 444, 64, '#e0453a', 20) + R(78, 304, 444, 16, '#f2c23a') + recorta('M98 190h404v112h-404z', R(98, 190, 404, 112, '#a9dcea') + palco(x, { x: 300, y: 246, t: 76, gap: 1.36, c: 'basico', ac: (e, i) => (i % 2 ? 'escuros' : 0), b: ['acena', null, null], m: (e, k) => (k === 1 ? 'medo' : 0), pets: false })) + L('M232 190V302M368 190V302', '#fdf6e6', 7) + T('CAPACIDADE: MAIS UM', 300, 350, 22, { f: 'cond', ls: 1.6 }),
  n: x.q.filter(e => e.pet).slice(0, 1).map(e => AT.bicho(e, 480, 268, 72)).join(''),
  t: letreiro('RIO DE JANEIRO', x.g, { st: 'sol', y: 24, h: 52, w: 460 }) }; };

D.sampa = x => { const r = sorteio(x); return {
  f: ceu('#6f7f92', '#b9c4cc') + predios(r, 330, '#5a6474', '#ffe08a', 210) + predios(r, 340, '#444d5c', '#ffd76a', 130),
  a: [140, 120, 320, 180],
  m: rep(5, i => nuvem(40 + i * 134, 128 + (i % 2) * 14, 1.1, '#8f9aa8', 0.9)) + chao(326, '#3a3f4a', '#f2c23a') + rep(9, i => R(16 + i * 70, 340, 40, 60, '#ffffff', 0, op(0.85))),
  g: palco(x, { x: 276, y: 256, t: 76, gap: 2, c: 'gola', ac: (e, i) => (e.p.age < 12 ? 0 : 'guarda:' + ['#e0453a', '#f2c23a', '#3f8fd6', '#3fa35a'][i % 4]), b: (e, k) => (e.p.age < 12 ? 'cruza' : 'uma'), m: (e, k) => (k % 2 ? 'neutro' : 0), max: 4 }),
  n: (() => { let d = ''; for (let i = 0; i < 60; i++) d += `M${n1(r() * 620)} ${n1(110 + r() * 290)}l-5 15`; return L(d, '#e9f2f8', 1.8, op(0.6)); })() + G(P('M-60 -18Q-62 -26 -52 -26H52Q62 -26 60 -18V18Q62 26 52 26H-52Q-62 26 -60 18z', '#e0a04a') + L('M-52 -20v40M52 -20v40M-44 -20H44M-44 20H44', '#b5742a', 3, ' stroke-dasharray="4 5"') + C(-20, -4, 5, '#c98630') + C(14, 6, 6, '#c98630') + L('M-14 -36q-8 -10 0 -20M12 -36q-8 -10 0 -20', '#ffffff', 4, op(0.7)), 104, 348, 1.2, -8) + ob('pombo', 512, 352, 66),
  t: letreiro('SÃO PAULO', x.g, { st: 'frio', y: 24, h: 60, w: 400 }) }; };

D.foz = x => { const r = sorteio(x); return {
  f: ceu('#6fc4e8', '#e0f4f8') + colina([[0, 150], [150, 134], [320, 150], [480, 130], [600, 144]], '#3f8a4a') + P('M0 158Q160 146 300 160T600 150V330H0z', '#5a4a3a') + rep(15, i => { const px = i * 42 - 6, w = 26 + (i % 3) * 9, h = 130 + (i % 4) * 14; return P(`M${px} ${158 + (i % 2) * 5}h${w}l6 ${h}h${-w - 12}z`, i % 2 ? '#ffffff' : '#e3f4fa') + L(`M${px + 8} 168v${h - 20}M${px + 18} 172v${h - 30}`, '#b9e0ec', 3); }) + rep(10, i => arv(20 + i * 64, 160, 0.34, '#2f7a42')),
  a: [80, 130, 440, 160],
  m: ['#e0453a', '#f2872f', '#f7d24a', '#4fb85a', '#3f8fd6', '#7a5ac0'].map((c, i) => L(`M${60 + i * 9} 330A${240 - i * 9} ${200 - i * 9} 0 0 1 ${540 - i * 9} 330`, c, 9, op(0.55))).join('') + rep(12, i => E(i * 56, 304, 62, 26, '#ffffff', op(0.85))),
  g: palco(x, { x: 300, y: 224, t: 82, gap: 1.52, c: 'basico', ac: 'capa', b: ['alto', null, 'uma'], m: ['riso', 'grito', 'riso'] }),
  n: L('M0 334H600M0 376H600', '#8f99a8', 7) + L(rep(13, i => `M${10 + i * 48} 330V400`), '#8f99a8', 5) + G(BI.quati(), 486, 318, 1.06) + ob('coxinha', 414, 322, 40, { rot: -24 }) + G(BI.quati(), 104, 320, [-0.86, 0.86]) + placa(['NÃO ALIMENTE', 'O QUATI'], 296, 356, 150, '#f2c23a', { z: 15, c: '#22202b', bd: '#22202b' }),
  t: letreiro('CATARATAS', x.g, { st: 'verde', y: 24, h: 60, w: 420 }) }; };

D.sjoao = x => { const r = sorteio(x); return {
  f: ceu('#1a1650', '#4a2a6e', '#a84a5a') + estrelas(r, 60, 190) + colina([[0, 270], [160, 244], [330, 268], [600, 240]], '#2f2448') + casa(30, 282, 90, 50, '#f2c23a', '#c9573a', { j: '#fff0a8' }) + casa(484, 282, 90, 50, '#e07fb0', '#3f8fa8', { j: '#fff0a8' }),
  a: [180, 120, 240, 150],
  m: bandeirinhas(-10, 118, 610, 104, 34, 17) + bandeirinhas(-10, 170, 610, 176, 22, 19) + chao(280, '#8a5a3a', '#a8714a'),
  g: G(E(0, 34, 90, 18, '#ffb04a', op(0.4)) + L('M-50 30L50 -6M50 30L-50 -6M-56 12H56', '#5a3420', 15) + P('M-40 6Q-60 -60 -14 -112Q-10 -70 10 -72Q12 -104 32 -122Q66 -60 38 6z', '#f7862f') + P('M-22 6Q-36 -36 0 -76Q34 -36 22 6z', '#ffd76a') + rep(9, i => C(-40 + r() * 84, -120 - r() * 50, 2.4, '#ffd76a')), 122, 316, 0.98) + palco(x, { x: 350, y: 232, t: 80, gap: 1.42, c: 'caipira', b: ['alto', 'uma', 'alto'], max: 4 }),
  n: P('M0 400V366Q300 350 600 366V400z', '#6a3f28') + ob('violao', 46, 352, 84, { rot: -10 }) + G(rep(6, i => E(-6 + (i % 2) * 12, -30 + i * 9, 9, 7, '#f7d24a')) + P('M-16 30Q-34 -6 -10 -34Q-12 6 0 32zM16 30Q34 -6 10 -34Q12 6 0 32z', '#7fb85a') + L('M0 32v22', '#c9a86a', 5), 520, 344, 1.25, 12) + G(P('M-22 -16H22L16 20H-16z', '#c9854a') + E(0, -16, 22, 6, '#e8b87a') + L('M-6 -24q-6 -8 0 -16M8 -24q-6 -8 0 -16', '#ffffff', 3, op(0.7)), 218, 366),
  t: letreiro('SÃO JOÃO', x.g, { st: 'noite', y: 22, h: 56, w: 360 }) }; };

D.fazenda = x => { const r = sorteio(x); return {
  f: ceu('#8fd0ec', '#f4f7d8') + sol(80, 96, 26) + nuvem(330, 136, 0.7) + colina([[0, 230], [150, 196], [320, 226], [600, 186]], '#8fc46a') + colina([[0, 260], [220, 232], [420, 262], [600, 236]], '#6fae54') + G(R(-60, -70, 120, 74, '#c93a2f') + P('M-72 -66L-40 -112H40L72 -66z', '#8a2a24') + R(-24, -44, 48, 48, '#fdf0d8') + L('M-24 -44L24 4M24 -44L-24 4M-24 -44H24V4H-24z', '#8a2a24', 4) + R(-12, -96, 24, 20, '#fdf0d8'), 480, 244),
  a: [410, 126, 150, 126],
  m: L(rep(11, i => `M${10 + i * 60} 262V330`), '#fdf6e6', 8) + L('M0 280H600M0 306H600', '#fdf6e6', 7) + R(0, 324, 600, 80, '#7fb85a'),
  g: palco(x, { x: 236, y: 226, t: 80, gap: 1.4, c: 'cowboy', b: [null, 'uma', null], max: 4 }),
  n: ob('vaca', 474, 288, 210) + P('M452 330q-34 18 -78 -10q-10 -12 2 -16q30 20 74 6z', '#e8748a') + ob('galinha', 60, 350, 72) + ob('galinha', 120, 364, 50, { vira: 1 }) + rep(20, i => L(`M${i * 31} 400q${i % 2 ? 6 : -6} -12 0 -${20 + (i % 4) * 5}`, '#4f9a42', 4)),
  t: letreiro('HOTEL FAZENDA', x.g, { st: 'verde', y: 26, h: 54, w: 460 }) }; };

D.cruzeiro = x => { const r = sorteio(x); return {
  f: ceu('#3f9fdc', '#c9ecf6') + nuvem(90, 146, 0.8) + nuvem(520, 150, 0.7) + R(0, 280, 600, 120, '#1f6fa0') + brilho(r, 290, 392, '#ffffff', 0.5, 20),
  a: [90, 150, 420, 120],
  m: R(256, 112, 40, 52, '#d6392f') + R(318, 112, 40, 52, '#d6392f') + R(256, 122, 40, 10, '#ffffff') + R(318, 122, 40, 10, '#ffffff') + C(272, 108, 14, '#dfe5ea', op(0.8)) + C(258, 96, 20, '#dfe5ea', op(0.6)) + R(150, 156, 300, 30, '#ffffff', 4) + rep(11, i => R(162 + i * 26, 163, 16, 13, '#3f8fc4', 2)),
  g: R(80, 184, 440, 40, '#eef2f5') + palco(x, { x: 300, y: 194, t: 74, gap: 1.5, c: 'rica', ac: (e, i) => (i % 2 ? 'escuros' : 0), b: ['acena', 'alto', 'uma'] }),
  n: P('M44 252H556L520 366Q300 386 80 366z', '#ffffff') + P('M56 292H544L520 366Q300 386 80 366z', '#22375c') + L('M44 252H556', '#c3cbd6', 9) + L(rep(18, i => `M${58 + i * 28} 252V236`) + 'M50 234H550', '#c3cbd6', 4) + rep(12, i => C(98 + i * 37, 276, 8, '#3f8fc4')) + T('MARESIA DO BOBO', 300, 336, 30, { f: 'serif', i: 1, w: 330 }) + onda(360, '#2f8fc0', 9, 60) + onda(378, '#7fc8e0', 6, 46),
  t: letreiro('CRUZEIRO', x.g, { st: 'mar', y: 24, h: 56, w: 400 }) }; };

// ---------- mundo: América ----------
D.baires = x => { const r = sorteio(x), cs = ['#f2c23a', '#3f8fd6', '#e0453a', '#3fa35a', '#f2872f', '#6a5acd']; return {
  f: ceu('#7fb4d8', '#e6eef0') + rep(6, i => { const w = 104, px = i * 104 - 12, h = 150 + (i % 3) * 22, c = cs[i]; return R(px, 300 - h, w, h, c) + L(rep(12, j => `M${px + 8 * j + 6} ${302 - h}V300`), esc(c, 0.13), 2) + R(px - 2, 294 - h, w + 4, 9, esc(c, 0.25)) + rep(2, j => R(px + 14 + j * 46, 322 - h, 28, 42, cs[(i + 2) % 6], 2) + R(px + 19 + j * 46, 327 - h, 18, 32, '#22303f')) + R(px + 34, 246, 34, 54, cs[(i + 3) % 6], 2); }),
  a: [100, 130, 400, 160],
  m: chao(298, '#8f8a86', '#c9c3bd') + rep(40, i => E((i % 10) * 64 + (i % 20 > 9 ? 30 : 0), 316 + Math.floor(i / 10) * 24, 22, 8, '#a39d98')) + G(R(-3, -120, 6, 124, '#22303f') + P('M-14 -148h28l-5 30h-18z', '#ffe9a0') + R(-16, -152, 32, 5, '#22303f') + C(0, -132, 26, '#ffe9a0', op(0.3)), 62, 330) + G(R(-3, -120, 6, 124, '#22303f') + P('M-14 -148h28l-5 30h-18z', '#ffe9a0') + R(-16, -152, 32, 5, '#22303f') + C(0, -132, 26, '#ffe9a0', op(0.3)), 542, 330),
  g: palco(x, { x: 300, y: 214, t: 74, gap: 1.42, c: (e, i) => (e.p.g === 'f' ? 'vestido' : 'gala'), b: ['estende', 'alto', 'abre', 'rosto'], pe: 1 }),
  n: G(R(-30, -8, 60, 8, '#7a4a2a', 3) + L('M-22 0V42M22 0V42', '#7a4a2a', 5) + P('M-24 -30Q0 -14 24 -30Q20 -8 0 -8T-24 -30z', '#c9854a') + P('M-16 -34q8 -10 16 0q8 -10 16 0', 'none'), 106, 352) + rep(3, i => G(P('M-18 8Q-22 -12 0 -14Q22 -12 18 8Q0 -4 -18 8z', '#d9964a') + L('M-8 -10l-2 8M4 -12v8', '#a8642a', 2.4), 86 + i * 20, 328 - (i % 2) * 8, 0.9, i * 20 - 20)) + G(R(-34, -44, 68, 46, '#7a2c22', 4) + rep(7, i => R(-20 + i * 6, -44, 3.4, 46, '#f0dcc0')) + R(-46, -46, 16, 50, '#22202b', 3) + R(30, -46, 16, 50, '#22202b', 3), 494, 368, 1, -6),
  t: letreiro('BUENOS AIRES', x.g, { st: 'chique', y: 26, h: 52, w: 460 }) }; };

D.atacama = x => { const r = sorteio(x); return {
  f: ceu('#1a2350', '#6a4a8a', '#e88a6a', '#ffd9a0') + estrelas(r, 70, 170) + serra([[0, 250], [80, 214], [170, 240], [270, 176], [380, 240], [480, 200], [600, 244]], '#7a4a5a', 230) + colina([[0, 262], [180, 244], [380, 266], [600, 246]], '#c9785a'),
  a: [180, 160, 200, 90],
  m: R(0, 262, 600, 140, '#e8a878') + L('M0 300L90 282L160 312L260 286L350 316L450 284L540 310L600 290M90 282L70 262M160 312L140 400M260 286L280 262M350 316L330 400M450 284L470 262M540 310L560 400', '#c9805a', 2.6),
  g: palco(x, { x: 236, y: 222, t: 80, gap: 1.44, c: 'aventura', ac: (e, i) => (i % 2 ? 'gorro:' + COR[(i + 3) % 8] : 'cachecol:#e0453a'), b: [null, 'uma', null], max: 4 }),
  n: bi('lhama', 486, 376, 1.62) + ob('cacto', 44, 356, 90),
  t: letreiro('ATACAMA', x.g, { st: 'noite', y: 26, h: 60, w: 380 }) }; };

D.neve = x => { const r = sorteio(x), fl = (n, k) => rep(n, () => C(r() * 600, r() * 400, k * (1 + r() * 2.2), '#ffffff', op(0.9))); return {
  f: ceu('#4f9fd8', '#c9e6f6') + serra([[0, 230], [70, 160], [130, 200], [230, 118], [330, 204], [430, 134], [510, 190], [600, 150]], '#7f97b8', 232) + rep(9, i => pinh(18 + i * 72, 268 + (i % 2) * 8, 70 + (i % 3) * 14, '#2f6b52', 1)),
  a: [150, 116, 340, 130],
  m: P('M0 400V276Q180 244 330 278T600 258V400z', '#ffffff') + L('M470 116L600 196M470 116L300 60', '#3a3f4a', 2) + G(L('M0 -20V10', '#3a3f4a', 3) + R(-22, 8, 44, 6, '#e0453a') + L('M-22 8V-6H22V8', '#3a3f4a', 3), 528, 172) + fl(16, 1),
  g: palco(x, { x: 236, y: 232, t: 82, gap: 1.42, c: 'la', ac: (e, i) => ['gorro:' + COR[(i + 2) % 8], 'cachecol:' + COR[(i + 5) % 8]], b: ['alto', 'rosto', 'alto'], m: ['riso', 'medo', 'riso'], max: 4 }),
  n: G(C(0, 0, 44, '#f4f9fd') + C(0, -58, 30, '#ffffff') + C(-10, -64, 3.6, '#22202b') + C(10, -64, 3.6, '#22202b') + P('M0 -58l26 5l-26 5z', '#f2872f') + L('M-10 -46q10 8 20 0', '#22202b', 2.4) + L('M-40 -10l-30 -24M40 -10l28 -30', '#7a4a2a', 4.4) + P('M-26 -78h52v-7h-10v-24h-32v24h-10z', '#22202b') + R(-16, -92, 32, 6, '#e0453a') + rep(3, i => C(0, -16 + i * 14, 3, '#22202b')), 500, 350, 1.02) + P('M0 400V376Q160 352 330 374T600 366V400z', '#e6f1f8') + L('M78 392L190 352M96 398L208 358', '#e0453a', 7) + fl(26, 1.7),
  t: letreiro('ANDES', x.g, { st: 'frio', y: 26, h: 64, w: 280 }) }; };

D.peru = x => { const r = sorteio(x); return {
  f: ceu('#8fc4d8', '#f0f0d8') + nuvem(90, 150, 0.9) + P('M330 240Q350 130 398 96Q430 82 452 124Q480 180 500 240z', '#5f8a4f') + P('M330 240Q350 130 398 96Q380 160 392 240z', '#79a562') + colina([[0, 236], [110, 170], [240, 222], [360, 240], [600, 200]], '#6f9a58') + nuvem(470, 168, 0.8, '#ffffff', 0.8),
  a: [330, 96, 170, 140],
  m: rep(6, i => P(`M0 ${246 + i * 24}Q300 ${226 + i * 26} 600 ${246 + i * 24}V${262 + i * 24}Q300 ${242 + i * 26} 0 ${262 + i * 24}z`, '#b0a48a') + P(`M0 ${254 + i * 24}Q300 ${234 + i * 26} 600 ${254 + i * 24}V${274 + i * 26}H0z`, i % 2 ? '#8fb86a' : '#7fa85c')) + rep(3, i => R(36 + i * 48, 222 + i * 6, 40, 30, '#a3967c') + P(`M${36 + i * 48} ${222 + i * 6}l20 -20l20 20z`, '#c9b98a') + R(50 + i * 48, 234 + i * 6, 11, 18, '#4a4030')),
  g: palco(x, { x: 260, y: 224, t: 80, gap: 1.44, c: 'aventura', ac: (e, i) => 'gorro:' + ['#d6392f', '#6a5acd', '#f2872f', '#2f8f9c'][i % 4], b: ['uma', 'rosto', 'uma'], m: ['riso', 'neutro', 'feliz'], max: 4 }),
  n: bi('lhama', 508, 388, 1.9),
  t: letreiro('PERU', x.g, { st: 'terra', y: 24, h: 62, w: 260, x: 210 }) }; };

D.caribe = x => { const r = sorteio(x); return {
  f: ceu('#3fc0e0', '#d9f6f2') + sol(520, 100, 28) + R(0, 196, 600, 60, '#1fb0bc') + R(0, 196, 600, 12, '#159aa8') + brilho(r, 206, 250) + colina([[0, 254], [200, 246], [420, 256], [600, 246]], '#fdf0cf'),
  a: [360, 120, 220, 130],
  m: coq(70, 290, 170, 1, 1) + G(P('M-90 -60Q0 -140 90 -60Q0 -80 -90 -60z', '#c9973a') + P('M-90 -60Q0 -76 90 -60L84 -50Q0 -66 -84 -50z', '#a87a2a') + L('M-70 -56V46M70 -56V46', '#7a4f2c', 7) + R(-78, 0, 156, 50, '#a8623a', 4) + R(-84, -6, 168, 11, '#d99a5a', 4) + rep(4, i => R(-52 + i * 28, -32, 9, 26, ['#3fa35a', '#e0453a', '#3f8fd6', '#f2c23a'][i], 3)) + T('TUDO INCLUSO', 0, 32, 20, { f: 'cond', w: 138 }), 486, 246),
  g: palco(x, { x: 262, y: 236, t: 82, gap: 1.42, c: 'praia', ac: (e, i) => [i % 2 ? 'escuros' : 'palha', i % 2 ? 'flores' : 0].filter(Boolean), b: ['alto', null, 'uma'], max: 4 }),
  n: R(0, 356, 600, 50, '#8a5a34') + R(0, 356, 600, 7, '#b57a4a') + rep(6, i => G(P('M-17 -34H17L11 6H-11z', ['#ff8a5a', '#f7d24a', '#7fd6c4', '#ff7a9a'][i % 4], op(0.95)) + R(-12, 4, 24, 5, '#ffffff') + L('M8 -34L20 -58', '#ffffff', 3.4) + C(-15, -34, 9, '#f7b733') + C(-15, -34, 5, '#ffe9a0') + P('M6 -44q14 -18 26 -6q-10 14 -26 6z', '#e0453a'), 56 + i * 96, 362, 1.04)),
  t: letreiro('CARIBE', x.g, { st: 'mar', y: 26, h: 64, w: 320 }) }; };

D.mexico = x => { const r = sorteio(x), cs = ['#e84a8a', '#f7a531', '#3fb8a0', '#6a5acd', '#f7d24a']; return {
  f: ceu('#f27a4a', '#ffc46a') + raios(300, 260, '#ffe9a0', 0.24) + G(rep(5, i => R(-110 + i * 22, -20 - i * 22, 220 - i * 44, 23, i % 2 ? '#c98a4a' : '#d99a58')) + P('M-16 2L-10 -110H10L16 2z', '#e8b878') + L(rep(9, i => `M${-15 + i * 0.6} ${-4 - i * 12}H${15 - i * 0.6}`), '#b57a3a', 2.4) + R(-18, -132, 36, 24, '#c98a4a') + R(-6, -124, 12, 16, '#5a3420'), 466, 262),
  a: [356, 122, 220, 140],
  m: chao(262, '#d9843f') + rep(12, i => { const px = 24 + i * 50, py = 142 + 26 * Math.sin(Math.PI * px / 600); return P(`M${px - 19} ${n1(py)}h38v24l-6 6l-6 -6l-7 6l-7 -6l-6 6l-6 -6z`, cs[i % 5]) + C(px, n1(py + 12), 5, '#ffc98a') + C(px - 10, n1(py + 10), 3, '#ffc98a') + C(px + 10, n1(py + 10), 3, '#ffc98a'); }) + ob('cacto', 60, 268, 108),
  g: palco(x, { x: 292, y: 252, t: 80, gap: 1.7, c: 'basico', ac: (e, i) => 'sombreiro:' + cs[i % 5], b: ['alto', 'rosto', null], m: ['grito', 'riso', 'feliz'], max: 4 }),
  n: R(0, 360, 600, 44, '#3f8fa8') + R(0, 360, 600, 6, '#5fb0c4') + rep(5, i => G(P('M-34 6Q-36 -30 0 -32Q36 -30 34 6z', '#f2c23a') + rep(5, j => C(-20 + j * 10, -28 + (j % 2) * 4, 6, ['#e0453a', '#5fa55a', '#7a4a2a'][j % 3])) + P('M-34 6Q-32 -20 0 -22Q32 -20 34 6z', '#f7d774'), 70 + i * 116, 366)) + G(P('M0 0Q26 -10 30 -40Q34 -60 24 -66Q20 -40 -8 -28Q-22 -8 0 0z', '#e0322a') + P('M24 -66q-2 -12 10 -16l4 5q-8 4 -7 12z', '#3f8a4a'), 534, 344, 0.86),
  t: letreiro('MÉXICO', x.g, { st: 'sol', y: 26, h: 62, w: 320 }) }; };

D.ny = x => { const r = sorteio(x); return {
  f: ceu('#2a2456', '#8a4a8a', '#f7906a') + predios(r, 330, '#3a3560', '#ffd76a', 230) + predios(r, 336, '#241f45', '#ffe9a0', 150),
  a: [150, 120, 300, 200],
  m: rep(4, i => { const q = [[10, 152, 92, 58, '#e0453a', 'PEÇA!'], [500, 146, 92, 62, '#f7d24a', 'NOVO'], [16, 222, 80, 48, '#3fb8c4', 'LIQUIDA'], [508, 220, 78, 50, '#e84a8a', 'OLHA AQUI']][i]; return R(q[0], q[1], q[2], q[3], q[4], 4, ' stroke="#ffffff" stroke-width="3"') + T(q[5], q[0] + q[2] / 2, q[1] + q[3] / 2 + 8, 24, { f: 'cond', b: 800, w: q[2] - 14, c: i === 1 ? '#22202b' : '#ffffff' }); }) + chao(326, '#3a3a48', '#6a6a7a') + rep(7, i => P(`M${20 + i * 90} 400l12 -60h44l-6 60z`, '#e9e9f0', op(0.85))),
  g: palco(x, { x: 300, y: 224, t: 82, gap: 1.44, c: 'jaqueta', b: ['alto', 'uma', 'abre'], m: ['grito', 'riso', 'feliz'] }),
  n: G(P('M-120 24V-6Q-118 -16 -100 -18L-66 -22L-44 -50Q-38 -56 -26 -56H40Q52 -56 58 -48L76 -22L108 -14Q120 -10 120 4V24z', '#f7c22f') + P('M-54 -22L-36 -46H0V-22zM8 -22V-46H40L56 -22z', '#22303f') + R(-120, 2, 240, 8, '#22202b') + rep(20, i => R(-120 + i * 12, i % 2 ? 2 : 6, 12, 4, '#ffffff')) + R(-16, -70, 40, 14, '#fff6df', 3) + T('LOTADO', 4, -59, 11, { c: '#22202b', f: 'cond', w: 36 }) + C(-72, 26, 17, '#1b1a24') + C(-72, 26, 7, '#c3cbd6') + C(72, 26, 17, '#1b1a24') + C(72, 26, 7, '#c3cbd6'), 132, 352, 0.95) + G(P('M-34 0Q-44 -4 -40 -12Q0 -26 40 -12Q44 -4 34 0z', '#d99a4a') + P('M-40 -12Q0 6 40 -12Q30 -24 0 -24T-40 -12z', '#c0482f') + L('M-34 -14q8 -8 14 0t14 0t14 0t14 0t10 -2', '#f7d24a', 4), 486, 380, 1.3, -8),
  t: letreiro('NOVA YORK', x.g, { st: 'noite', y: 24, h: 60, w: 420 }) }; };

D.orlando = x => { const r = sorteio(x), n = x.q.filter(e => !e.pet).length; return {
  f: ceu('#3f9fe0', '#c9ecf8') + nuvem(80, 160, 0.9) + nuvem(530, 134, 0.8) + G(rep(3, i => R(-60 + i * 44, -60 - (i === 1 ? 26 : 0), 32, 90 + (i === 1 ? 26 : 0), ['#e7b4d0', '#f4d0e2', '#e7b4d0'][i]) + P(`M${-66 + i * 44} ${-58 - (i === 1 ? 26 : 0)}l22 -44l22 44z`, ['#5f6fc4', '#7a5ac0', '#5f6fc4'][i]) + L(`M${-44 + i * 44} ${-102 - (i === 1 ? 26 : 0)}v-12`, '#5a4a7a', 2) + P(`M${-44 + i * 44} ${-114 - (i === 1 ? 26 : 0)}l14 5l-14 5z`, '#f2c23a')), 110, 262, 1.05),
  a: [30, 120, 160, 150],
  m: L('M-20 330Q160 120 330 190T640 60', '#c9cfd8', 6) + L('M-20 346Q160 136 330 206T640 76', '#e0453a', 9) + chao(330, '#7fc06a'),
  g: G(palco(x, { x: 300, y: 190, t: 82, gap: 1.38, c: 'basico', b: ['alto', 'rosto', 'alto', 'abre'], m: (e, k) => ['grito', 'medo', 'riso', 'grito', 'medo'][(k + x.sd) % 5] }), 0, 0) + rep(10, i => L(`M${n1(40 + r() * 520)} ${n1(150 + r() * 130)}h${n1(40 + r() * 50)}`, '#ffffff', 3, op(0.7))),
  n: P(`M${300 - 90 - n * 42} 284H${300 + 90 + n * 42}Q${320 + 90 + n * 42} 340 ${270 + 90 + n * 42} 364H${330 - 90 - n * 42}Q${280 - 90 - n * 42} 340 ${300 - 90 - n * 42} 284z`, '#6a3fc0') + P(`M${300 - 90 - n * 42} 284H${300 + 90 + n * 42}L${304 + 90 + n * 42} 304H${296 - 90 - n * 42}z`, '#f7c22f') + T('SEM REEMBOLSO', 300, 344, 26, { f: 'cond', b: 800, ls: 1.4, w: 300 }) + R(0, 366, 600, 40, '#c9cfd8') + R(0, 366, 600, 9, '#e0453a'),
  t: letreiro('OS PARQUES', x.g, { st: 'sol', y: 24, h: 58, w: 440 }) }; };

D.vegas = x => { const r = sorteio(x), cs = ['#ff5a7a', '#f7d24a', '#4fd6e8', '#a96af0']; return {
  f: ceu('#160f38', '#4a1a5a', '#a8325a') + estrelas(r, 40, 140) + predios(r, 320, '#2a1a4a', '#ffd76a', 170),
  a: [40, 130, 520, 150],
  m: C(500, 196, 66, 'none', ' stroke="#4fd6e8" stroke-width="5"') + L(rep(8, i => { const a = i * Math.PI / 4; return `M500 196L${n1(500 + 66 * Math.cos(a))} ${n1(196 + 66 * Math.sin(a))}`; }), '#a96af0', 2.6) + rep(8, i => { const a = i * Math.PI / 4; return C(500 + 66 * Math.cos(a), 196 + 66 * Math.sin(a), 8, cs[i % 4]); }) + L('M500 196L462 320M500 196L538 320', '#4fd6e8', 5) + G(P('M-70 -44L0 -60L70 -44V20L0 36L-70 20z', '#e0322a') + P('M-60 -36L0 -50L60 -36V12L0 26L-60 12z', '#fff3cf') + T('PERCA', 0, -16, 21, { f: 'cond', b: 800, c: '#22202b' }) + T('AQUI', 0, 8, 25, { f: 'cond', b: 800, c: '#e0322a' }) + rep(12, i => C(-66 + i * 12, -48 - (i < 6 ? i : 11 - i) * 2.6, 3, '#ffe9a0')) + R(-5, 30, 10, 90, '#7a7f8a'), 98, 216, 1.05) + chao(320, '#2a1838', '#ff5a7a'),
  g: palco(x, { x: 300, y: 222, t: 82, gap: 1.46, c: (e, i) => (e.p.age < 18 ? 'basico' : i % 2 ? 'gala' : 'rica'), b: ['alto', 'cintura', 'alto'], m: ['riso', 'neutro', 'riso'] }),
  n: R(0, 354, 600, 50, '#1f7a4a') + R(0, 354, 600, 8, '#b5742a') + [[86, 372, -12, 'A', '#e0322a', '♥'], [116, 370, 8, 'K', '#22202b', '♠'], [506, 372, 10, '7', '#e0322a', '♦']].map(q => G(R(-19, -28, 38, 54, '#ffffff', 4) + T(q[3], -8, -10, 17, { c: q[4] }) + T(q[5], 2, 16, 26, { c: q[4] }), q[0], q[1], 1.05, q[2])).join('') + rep(3, i => rep(3 + (i % 2) * 2, j => E(420 + i * 30, 384 - j * 7, 15, 6, cs[(i + j) % 4], ' stroke="#ffffff" stroke-width="1.6"'))) + G(R(-14, -14, 28, 28, '#ffffff', 5) + C(-6, -6, 3, '#22202b') + C(6, 6, 3, '#22202b') + C(0, 0, 3, '#22202b'), 176, 374, 1, 18),
  t: letreiro('LAS VEGAS', x.g, { st: 'noite', y: 24, h: 60, w: 400 }) }; };

D.canada = x => { const r = sorteio(x), fo = (px, py, k, rot, c) => G(P('M0 -20L5 -10L12 -13L10 -3L20 -4L14 5L5 8L2 18H-2L-5 8L-14 5L-20 -4L-10 -3L-12 -13L-5 -10z', c), px, py, k, rot); return {
  f: ceu('#8fc0dc', '#f4eedd') + serra([[0, 214], [90, 140], [170, 190], [280, 120], [390, 200], [500, 134], [600, 196]], '#7a8fa8', 208) + rep(15, i => pinh(10 + i * 43, 246, 60 + (i % 3) * 16, ['#c9502a', '#2f6b52', '#e08a2a'][i % 3])),
  a: [170, 118, 230, 120],
  m: R(0, 240, 600, 60, '#5f9ab8') + brilho(r, 246, 290, '#ffffff', 0.6) + R(0, 292, 600, 110, '#9a6a3f') + L('M0 292H600M0 326H600M0 362H600', '#7a4f2c', 3),
  g: bi('alce', 480, 322, 1.55) + palco(x, { x: 226, y: 226, t: 82, gap: 1.42, c: 'caipira', ac: (e, i) => 'gorro:' + ['#d6392f', '#2f6fb8', '#3f8a5a'][i % 3], b: [null, 'acena', null], max: 4 }),
  n: rep(16, i => fo(r() * 600, 130 + r() * 260, 0.5 + r() * 0.5, r() * 360, ['#d6392f', '#e8782a', '#f2b23a'][i % 3])) + G(E(0, 12, 50, 10, '#ffffff') + rep(4, i => E(0, 6 - i * 8, 36 - i, 8, '#e8b46a') + E(0, 4 - i * 8, 35 - i, 6, '#f2cc8a')) + P('M-26 -24Q0 -36 26 -24Q30 -6 22 -8Q18 6 12 -8Q0 -4 -8 -10Q-14 10 -20 -8Q-32 -8 -26 -24z', '#8a4a1c') + R(-8, -36, 16, 9, '#fff0b0', 2), 84, 358),
  t: letreiro('CANADÁ', x.g, { st: 'terra', y: 24, h: 62, w: 340 }) }; };

// ---------- mundo: Europa ----------
D.lisboa = x => { const r = sorteio(x), cs = ['#f4e2b0', '#e8a0a0', '#9cc8d8', '#f2c878', '#c9dca8', '#e8b48a']; return {
  f: ceu('#5fb0dc', '#fbe9c8') + nuvem(500, 134, 0.7) + rep(7, i => { const w = 96, px = i * 90 - 16, h = 120 + (i % 3) * 18, py = 300; return R(px, py - h, w, h, cs[i % 6]) + P(`M${px - 4} ${py - h}l10 -18h${w - 12}l10 18z`, '#c9613a') + rep(6, j => R(px + 10 + (j % 3) * 28, py - h + 14 + Math.floor(j / 3) * 48, 18, 30, '#ffffff', 2) + R(px + 13 + (j % 3) * 28, py - h + 17 + Math.floor(j / 3) * 48, 12, 27, '#4f7a94')) + L(`M${px + 8} ${py - h + 46}h${w - 18}`, '#3a3f4a', 2.4); }) + L('M20 168Q90 190 170 164M400 160Q490 186 590 156', '#ffffff', 1.6) + rep(4, i => R(40 + i * 28, 174 + (i % 2) * 5, 18, 22, ['#e0453a', '#ffffff', '#3f8fd6', '#f2c23a'][i])) + rep(4, i => R(430 + i * 32, 170 + (i % 2) * 5, 20, 24, ['#ffffff', '#3fa35a', '#e07fb0', '#ffffff'][i])),
  a: [120, 110, 360, 180],
  m: P('M-10 332L610 300V400H-10z', '#8a8680') + L('M-10 372L610 344M-10 390L610 364', '#c3bdb4', 3),
  g: G(R(-190, -112, 380, 24, '#fdf3dc', 10) + L('M-40 -112L10 -158L60 -112', '#3a3f4a', 4) + R(-180, -92, 360, 150, '#f2b81f', 12) + R(-180, 6, 360, 52, '#fdf3dc', 8) + R(-180, 2, 360, 7, '#8a4a1c') + rep(4, i => R(-168 + i * 86, -80, 78, 72, '#22303f', 7)) + janelas(x, [0, 1, 2, 3].map(i => [-164 + i * 86, -76, 70, 66]), 44, { c: 'basico', b: 'acena' }) + C(0, 32, 12, '#ffe9a0') + T('28 E MEIO', -96, 40, 20, { f: 'cond', c: '#8a4a1c', w: 110 }) + T('LOTADO', 96, 40, 20, { f: 'cond', c: '#c0322a', w: 110 }) + C(-100, 62, 17, '#2a2a34') + C(100, 62, 17, '#2a2a34') + C(-100, 62, 6, '#9aa3ad') + C(100, 62, 6, '#9aa3ad'), 300, 288, 1, -3),
  n: rep(3, i => G(P('M-16 2L-12 14H12L16 2z', '#e8c078') + E(0, 2, 16, 6, '#f7d774') + C(-4, 1, 3, '#8a4a1c') + C(5, 3, 2.4, '#8a4a1c'), 74 + i * 36, 372, 1.15)) + ob('pombo', 520, 356, 50),
  t: letreiro('LISBOA', x.g, { st: 'mar', y: 24, h: 60, w: 320 }) }; };

D.paris = x => { const r = sorteio(x), eu = x.q.find(e => e.eu && !e.pet) || x.q[0], ou = x.q.filter(e => e !== eu); return {
  f: ceu('#f29ab0', '#fbd0b8', '#fff0d6') + sol(480, 150, 30) + nuvem(90, 150, 0.8, '#ffffff', 0.8) + colina([[0, 286], [200, 274], [420, 288], [600, 276]], '#a9b88a') + rep(9, i => arv(20 + i * 70, 296, 0.44, '#7f9f6a')),
  a: [180, 150, 90, 140],
  m: G(P('M-34 0Q-12 -40 -7 -96L-3 -132H3L7 -96Q12 -40 34 0H20Q0 -26 -20 0z', '#7a5a6a') + R(-16, -44, 32, 5, '#5a4050') + R(-10, -84, 20, 4, '#5a4050') + L('M-22 -14L14 -44M22 -14L-14 -44M-10 -48L8 -84M10 -48L-8 -84', '#5a4050', 2), 214, 292, 1.05) + chao(292, '#8fb070'),
  g: !eu ? '' : ator(eu, 0, x, { c: 'listra', ac: 'boina' }, 336, 214, 86, 'riso', null, {}) + G(P('M-26 86Q-86 82 -98 6', 'none', ` stroke="${corDe(eu, 0, x)}" stroke-width="25" stroke-linecap="round"`) + C(-99, -6, 14, peleDe(eu.p)) + L('M-106 -16l-3 -14M-99 -18l0 -15M-92 -16l4 -13', peleDe(eu.p), 6), 320, 196) + (ou.length ? palco(Object.assign({}, x, { q: ou }), { x: 484, y: 226, t: 72, gap: 1.14, c: 'basico', ac: (e, i) => (i ? 0 : 'camera'), b: 'aponta', m: ['neutro', 'riso', 'triste'], max: 3 }) : ''),
  n: G(R(-9, -92, 18, 96, '#d99a4a', 9, ' transform="rotate(18)"') + L('M4 -74l12 4M-2 -52l12 4M-8 -30l12 4', '#a8642a', 3), 92, 384, 1.1) + G(P('M-34 10Q-40 -20 -10 -24Q0 -34 10 -24Q40 -20 34 10Q24 -4 10 -2Q0 -10 -10 -2Q-24 -4 -34 10z', '#e0a04a') + L('M-14 -22l-2 18M14 -22l2 18M-26 -12l6 8M26 -12l-6 8', '#a8642a', 3), 172, 372) + ob('pombo', 44, 366, 48),
  t: letreiro('PARIS', x.g, { st: 'chique', y: 24, h: 66, w: 300 }) }; };

D.roma = x => { const r = sorteio(x); return {
  f: ceu('#f2a86a', '#ffe0ac') + raios(300, 220, '#fff3cf', 0.24) + rep(5, i => pinhR(34 + i * 134, 268, 0.9)),
  a: [110, 128, 380, 160],
  m: P('M110 286V170Q112 150 140 148H340L370 176H440L470 210H490V286z', '#d9a86a') + rep(3, j => rep(8 - j, i => P(`M${128 + i * 44} ${284 - j * 44}v-20q12 -18 24 0v20z`, '#8a5a34'))) + L('M110 242H486M112 198H452', '#b5824a', 5) + chao(286, '#c9a878', '#e3c99a'),
  g: palco(x, { x: 300, y: 224, t: 82, gap: 1.46, c: (e, i) => (i === 1 ? 'gladiador' : 'basico'), b: ['rosto', 'alto', 'uma'], m: ['riso', 'bravo', 'feliz'] }),
  n: R(0, 354, 600, 50, '#fdf6e6') + rep(16, i => R(i * 40, 354, 20, 50, '#3fa35a', 0, op(0.7))) + G(P('M-60 -14Q-54 22 0 22T60 -14z', '#ffffff') + rep(9, i => L(`M${-44 + i * 10} -14q${i % 2 ? 14 : -10} -26 ${i % 2 ? -6 : 12} -${20 + (i % 3) * 5}q-14 4 -8 22`, '#f2d27a', 5)) + C(-12, -34, 10, '#a8482e') + C(12, -30, 10, '#a8482e') + C(0, -46, 10, '#a8482e') + P('M-20 -40q20 -22 40 0q-6 12 -20 8t-20 -8z', '#d6392f'), 100, 372, 1.1) + G(P('M-14 -30H14L0 30z', '#d99a4a') + L('M-10 -24L4 14M10 -24L-4 14', '#a8642a', 2) + C(-10, -36, 13, '#f7b0c4') + C(10, -36, 13, '#c9e8a0') + C(0, -52, 13, '#fff0b8'), 506, 366, 1.05, 10),
  t: letreiro('ROMA', x.g, { st: 'terra', y: 24, h: 66, w: 260 }) }; };
const pinhR = (px, py, k) => G(P('M-4 0Q0 -40 -3 -70H3Q2 -40 5 0z', '#7a4f2c') + E(0, -82, 46, 20, '#4f7a4a') + E(-8, -90, 32, 14, '#5f8f58'), px, py, k);

D.veneza = x => { const r = sorteio(x), cs = ['#d9705a', '#f2c878', '#e8a08a', '#c9d0b0', '#e0905a', '#f4dcb0', '#c96a6a']; return {
  f: ceu('#6fb0d8', '#fbe0c0') + rep(7, i => { const w = 92, px = i * 90 - 20, h = 128 + (i % 3) * 20, py = 274; return R(px, py - h, w, h, cs[i]) + rep(6, j => P(`M${px + 12 + (j % 3) * 27} ${py - h + 46 + Math.floor(j / 3) * 52}v-22q8 -14 16 0v22z`, '#ffffff') + P(`M${px + 14.5 + (j % 3) * 27} ${py - h + 45 + Math.floor(j / 3) * 52}v-19q5.500 -10 11 0v19z`, '#3a5a6a')) + (i % 2 ? P(`M${px + 34} ${py}v-26q12 -16 24 0v26z`, '#5a3420') : ''); }),
  a: [100, 130, 400, 140],
  m: R(0, 270, 600, 130, '#3f9a98') + R(0, 270, 600, 8, '#2f7a7c') + brilho(r, 282, 390, '#d9f2ee', 0.6, 30) + rep(3, i => R([36, 60, 562][i], [190, 214, 196][i], 10, 110, '#ffffff', 3) + rep(5, j => P(`M${[36, 60, 562][i]} ${[196, 220, 202][i] + j * 20}l10 -8v9l-10 8z`, '#d6392f'))),
  g: ator(x.gd || fulano('gondola', 48, 'm', 3), 0, { sd: 1, mk: '' }, { c: 'listra', ac: 'palha' }, 494, 208, 56, 'neutro', 'segura', { pe: 1 }) + palco(x, { x: 266, y: 240, t: 80, gap: 1.36, c: 'basico', b: ['abraca', null, 'uma'], m: ['feliz', 'riso', 'neutro'], max: 4 }),
  n: L('M528 210L560 392', '#8a5a34', 6) + P('M36 268Q50 330 130 338H470Q556 334 586 262Q596 350 500 366H140Q30 356 36 268z', '#22202b') + L('M62 324Q80 346 140 352H500Q560 346 574 312', '#c9973a', 3) + P('M36 268q-14 -6 -8 -18h16l2 8h-8l2 10z', '#c3cbd6') + onda(362, '#3f9a98', 5, 60) + onda(380, '#5fb8b2', 4, 48),
  t: letreiro('VENEZA', x.g, { st: 'chique', y: 24, h: 62, w: 350 }) }; };

D.grecia = x => { const r = sorteio(x), cb = (px, py, w, h) => R(px, py, w, h, '#ffffff') + R(px + w * 0.7, py, w * 0.3, h, '#dce8f2') + P(`M${px + w * 0.28} ${py + h}v-${n1(h * 0.42)}q${n1(w * 0.11)} -12 ${n1(w * 0.22)} 0v${n1(h * 0.42)}z`, '#2f6fc0') + R(px + w * 0.12, py + 10, 10, 13, '#2f6fc0', 1), cu = (px, py, k) => G(R(-24, -4, 48, 30, '#ffffff') + P('M-26 -4Q-24 -40 0 -42Q24 -40 26 -4z', '#2f6fc0') + P('M-26 -4Q-24 -40 0 -42Q-10 -30 -10 -4z', '#4f8fdc') + L('M0 -42v-12M-5 -49h10', '#ffffff', 2.6), px, py, k); return {
  f: ceu('#2f8fdc', '#a9dcf4') + sol(80, 80, 26) + R(0, 206, 600, 200, '#1f6fb8') + brilho(r, 214, 270, '#ffffff', 0.5, 14) + colina([[0, 206], [90, 186], [180, 206]], '#7f9fb8', 208),
  a: [330, 110, 260, 190],
  m: P('M250 400Q290 300 380 252T600 150V400z', '#c9a888') + cb(360, 236, 80, 70) + cb(430, 200, 84, 90) + cb(508, 164, 96, 110) + cu(474, 178, 0.9) + cu(556, 146, 1.05) + cb(330, 286, 70, 66) + L(rep(7, i => `M${330 - i * 12} ${352 + i * 8}h60`), '#ffffff', 5),
  g: palco(x, { x: 210, y: 230, t: 82, gap: 1.4, c: 'basico', ac: (e, i) => (i % 2 ? 'escuros' : 'palha:#2f6fc0'), b: ['rosto', 'uma', 'cintura'], m: (e, k) => (k === 1 ? 'triste' : 0), max: 4 }),
  n: rep(9, i => C(20 + (i % 5) * 22, 376 - (i % 3) * 12, 15, ['#e84a9a', '#f07ab8', '#3f8a4a'][i % 3])) + ob('gato', 540, 332, 74) + P('M0 400V390H600V400z', '#ffffff'),
  t: letreiro('GRÉCIA', x.g, { st: 'mar', y: 24, h: 62, w: 320, x: 262 }) }; };

D.londres = x => { const r = sorteio(x), q = x.q.filter(e => !e.pet).slice(0, 5), n = q.length; return {
  f: ceu('#8f9aa8', '#cdd4d8') + predios(r, 330, '#7a8592', '#ffe9a0', 130) + nuvem(80, 146, 1.1, '#b9c2ca', 0.9) + nuvem(520, 150, 1.1, '#b9c2ca', 0.9),
  a: [20, 140, 170, 190],
  m: chao(326, '#6a717c', '#a9b0b8') + G(R(-84, -128, 168, 146, '#d6281f', 10) + R(-84, -64, 168, 9, '#fff3dc') + rep(4, i => R(-76 + i * 39, -118, 34, 44, '#c9e0ec', 4) + R(-76 + i * 39, -48, 34, 40, '#c9e0ec', 4)) + T('CENTRO, TALVEZ', 0, 7, 13, { f: 'cond', w: 150 }) + C(-48, 22, 17, '#1b1a24') + C(48, 22, 17, '#1b1a24') + C(-48, 22, 6, '#9aa3ad') + C(48, 22, 6, '#9aa3ad'), 88, 312),
  g: R(212, 138, 212, 262, '#b81f18', 6) + R(204, 128, 228, 20, '#d6281f', 8) + R(226, 152, 184, 18, '#fff6e0', 3) + T('CABE MAIS UM', 318, 167, 16, { f: 'cond', c: '#22202b', w: 170 }) + recorta('M226 178h184v222h-184z', R(226, 178, 184, 222, '#e9f2f4') + (() => { const S = q.map((e, i) => { const c = n < 3 ? 1 : 2, l = Math.floor(i / c), k = i % c, t = n === 1 ? 84 : n === 2 ? 68 : 62; return [l, ator(e, i, x, { c: 'la', ac: i % 2 ? 'cachecol:#3f6fc0' : 0 }, n === 1 ? 318 : n === 2 ? 276 + i * 82 : 276 + k * 84 + (l === 1 && n === 3 ? 42 : 0) + (l === 2 ? 42 : 0), n < 3 ? 252 : 224 + l * 62, t, ['medo', 'riso', 'triste', 'neutro', 'grito'][(i + x.sd) % 5], n === 1 ? 'rosto' : null)]; }); return S.map(z => z[1]).join(''); })()) + L('M318 178V400M226 236H410M226 300H410M226 358H410', '#b81f18', 5, op(0.85)) + R(212, 138, 14, 262, '#d6281f') + R(410, 138, 14, 262, '#d6281f'),
  n: ob('chuva', 516, 306, 150, { rot: 10 }) + (() => { let d = ''; for (let i = 0; i < 60; i++) d += `M${n1(r() * 620)} ${n1(120 + r() * 280)}l-4 13`; return L(d, '#eef4f8', 1.7, op(0.6)); })() + x.q.filter(e => e.pet).slice(0, 1).map(e => AT.bicho(e, 470, 350, 80)).join(''),
  t: letreiro('LONDRES', x.g, { st: 'frio', y: 24, h: 58, w: 360 }) }; };

D.suica = x => { const r = sorteio(x); return {
  f: ceu('#4fa3dc', '#d3ecf6') + serra([[0, 220], [80, 150], [150, 190], [250, 112], [340, 196], [440, 128], [520, 180], [600, 140]], '#8aa3c4', 230) + colina([[0, 240], [160, 210], [340, 244], [600, 206]], '#7fc06a') + colina([[0, 282], [240, 256], [420, 280], [600, 250]], '#5fa854') + rep(6, i => pinh([30, 62, 380, 410, 440, 580][i], [262, 268, 262, 268, 262, 250][i], 56, '#2f6b52')),
  a: [180, 112, 330, 100],
  m: casa(96, 268, 84, 40, '#a8623a', '#7a3a24', { j: '#ffe9a0' }) + R(90, 246, 96, 7, '#e0453a') + G(rep(4, i => R(-96 + i * 50, -18, 46, 24, '#d6281f', 4) + R(-90 + i * 50, -13, 34, 10, '#ffffff', 2)) + P('M104 6V-18H128Q146 -6 146 6z', '#d6281f'), 300, 262),
  g: palco(x, { x: 214, y: 232, t: 82, gap: 1.42, c: 'la', ac: (e, i) => (i % 2 ? 'cachecol:#d6281f' : 0), b: [null, 'uma', null], max: 4 }),
  n: ob('vaca', 482, 306, 200) + G(P('M-22 -20Q-22 -34 0 -34T22 -20L28 14H-28z', '#c9973a') + E(0, 14, 28, 6, '#a87a2a') + C(0, 20, 6, '#7a5a1c'), 482, 388, 0.8) + G(P('M-40 16L30 -20L44 16z', '#f7d24a') + P('M-40 16H44V34H-40z', '#e8b83a') + C(6, 8, 5, '#d9a52a') + C(-16, 24, 5, '#c9952a') + C(26, 25, 6, '#c9952a'), 68, 362) + rep(12, i => C(20 + i * 52, 390 - (i % 3) * 6, 5, i % 2 ? '#ffffff' : '#f7d24a')),
  t: letreiro('SUÍÇA', x.g, { st: 'frio', y: 24, h: 64, w: 270 }) }; };

// ---------- mundo: África, Ásia, Oceania e o resto ----------
D.egito = x => { const r = sorteio(x); return {
  f: ceu('#f0b04a', '#ffe4a4') + sol(494, 116, 36, '#fff6d6') + P('M150 268L300 116L450 268z', '#dba85a') + P('M300 116L450 268H336z', '#b9853f') + P('M20 268L112 178L204 268z', '#d39c4e') + P('M112 178L204 268H134z', '#b07c38') + P('M440 268L510 200L580 268z', '#d39c4e') + P('M510 200L580 268H528z', '#b07c38') + L('M262 156H340M232 186H372M202 216H400M172 244H428', '#c4914a', 2),
  a: [150, 116, 300, 152],
  m: colina([[0, 272], [180, 258], [380, 276], [600, 260]], '#ecc684'),
  g: bi('camelo', x.q.length > 2 ? 432 : 478, 372, [x.q.length > 2 ? 1.12 : -1.12, 1.12]) + palco(x, { x: x.q.length > 2 ? 200 : 210, y: 232, t: 82, gap: 1.42, c: 'basico', ac: (e, i) => 'turbante:' + ['#ffffff', '#e0453a', '#3f8fd6', '#f2f0e0'][i % 4], b: ['rosto', null, 'uma'], m: ['riso', 'neutro', 'feliz'], max: 4 }),
  n: P('M0 400V376Q180 352 340 382T600 372V400z', '#dcb06a') + placa(['SUBIR: GRÁTIS', 'DESCER: R$ 200'], 96, 344, 150, '#7a5230', { z: 16, pau: 50, rot: -4 }),
  t: letreiro('EGITO', x.g, { st: 'terra', y: 24, h: 64, w: 280 }) }; };

D.safari = x => { const r = sorteio(x); return {
  f: ceu('#e0603a', '#f7a04a', '#ffe3a0') + sol(420, 176, 50, '#fff3c8') + colina([[0, 246], [200, 236], [420, 248], [600, 236]], '#8a5a34') + G(P('M-5 0Q0 -40 -8 -76H8Q4 -40 8 0z', '#4a3020') + E(0, -84, 70, 15, '#4a5a2c') + E(-30, -94, 44, 12, '#566a34') + L('M-4 -50L-34 -78M4 -46L36 -76', '#4a3020', 5), 108, 262, 1.15) + rep(4, i => G(E(0, -10, 17, 8, '#4a3020') + L('M-10 -6v10M-4 -6v10M6 -6v10M12 -6v10M14 -14l8 -12l4 4', '#4a3020', 3), 264 + i * 44, 250, 0.7)),
  a: [60, 140, 150, 120],
  m: colina([[0, 284], [220, 266], [420, 284], [600, 268]], '#c98a44'),
  g: palco(x, { x: 236, y: 214, t: 76, gap: 1.36, c: 'aventura', ac: 'camera', b: ['rosto', 'aponta', null], m: ['medo', 'riso', 'feliz'], max: 4 }),
  n: P('M60 268H430L470 312H492Q506 314 506 330V366H52V286Q52 268 60 268z', '#6f7f4a') + P('M60 268H430L444 284H56z', '#8a9a5c') + L('M430 268L452 220', '#3a3f34', 5) + R(76, 306, 150, 40, '#5f6f3e', 5) + R(240, 306, 150, 40, '#5f6f3e', 5) + C(130, 368, 32, '#22202b') + C(130, 368, 14, '#a9a28a') + C(410, 368, 32, '#22202b') + C(410, 368, 14, '#a9a28a') + C(498, 330, 9, '#ffe9a0') + bi('girafa', 530, 252, 1.18) + rep(24, i => L(`M${i * 26} 400q4 -14 ${i % 2 ? 8 : -6} -${22 + (i % 4) * 6}`, '#a86f2c', 4)),
  t: letreiro('SAFÁRI', x.g, { st: 'terra', y: 24, h: 62, w: 320, x: 250 }) }; };

D.marrocos = x => { const r = sorteio(x), tap = (px, py, w, h, c, c2) => R(px, py, w, h, c, 2) + R(px + 6, py + 6, w - 12, h - 12, 'none', 1, ` stroke="${c2}" stroke-width="3"`) + rep(Math.floor(h / 34), i => P(`M${px + w / 2} ${py + 12 + i * 34}l${n1(w * 0.28)} 14l-${n1(w * 0.28)} 14l-${n1(w * 0.28)} -14z`, c2) + P(`M${px + w / 2} ${py + 19 + i * 34}l${n1(w * 0.14)} 7l-${n1(w * 0.14)} 7l-${n1(w * 0.14)} -7z`, c)) + L(rep(Math.floor(w / 7), i => `M${px + 4 + i * 7} ${py + h}v8`), c2, 2); return {
  f: R(0, 0, 600, 400, '#d9835a') + P('M0 0H600V120H0z', '#c96f48') + P('M206 400V200Q206 124 300 112Q394 124 394 200V400z', '#7a3a2a') + P('M218 400V204Q218 136 300 124Q382 136 382 204V400z', '#2f7fa8') + rep(5, i => C(238 + i * 31, 166 + Math.abs(i - 2) * 8, 3, '#ffe9a0')),
  a: [200, 112, 200, 170],
  m: tap(18, 132, 78, 190, '#b5303a', '#f2c23a') + tap(110, 142, 74, 160, '#2f5f8a', '#f2dcb0') + tap(414, 142, 74, 164, '#c9702a', '#3a2a5a') + tap(502, 130, 80, 196, '#3f7a5a', '#f7d774') + rep(3, i => G(L('M0 -40V-14', '#3a2a20', 2) + P('M-13 -14H13L17 8L0 24L-17 8z', ['#f7a531', '#e0453a', '#3fb8c4'][i]) + R(-9, -19, 18, 6, '#7a5230', 2) + C(0, 4, 24, '#ffe9a0', op(0.22)), [236, 300, 364][i], [158, 172, 158][i], 0.9)) + chao(340, '#a85f3f'),
  g: palco(x, { x: 300, y: 242, t: 82, gap: 1.44, c: 'basico', ac: (e, i) => (i % 2 ? 'turbante:#3f6fc0' : 0), b: ['queixo', 'segura', null], m: ['neutro', 'riso', 'feliz'] }),
  n: rep(4, i => G(R(-52, -15, 104, 30, ['#b5303a', '#2f5f8a', '#3f7a5a', '#c9702a'][i], 15) + C(52, 0, 15, ['#d9606a', '#5f8fba', '#6faa8a', '#e89a5a'][i]) + C(52, 0, 9, ['#b5303a', '#2f5f8a', '#3f7a5a', '#c9702a'][i]) + C(52, 0, 4, '#f7e3b0') + L('M-30 -14v28M10 -14v28', '#f7e3b0', 3), [90, 510, 96, 500][i], [382, 384, 350, 352][i])) + G(P('M-24 20Q-34 -14 -8 -22H8Q34 -14 24 20z', '#c3cbd6') + P('M22 4Q40 -4 44 -22L50 -20Q46 8 24 16z', '#c3cbd6') + L('M-24 12Q-46 4 -24 -12', '#9aa3ad', 5) + P('M-8 -22q8 -14 16 0z', '#9aa3ad') + C(0, -33, 3.4, '#9aa3ad'), 300, 372, 0.95),
  t: letreiro('MARROCOS', x.g, { st: 'sol', y: 24, h: 58, w: 420 }) }; };

D.japao = x => { const r = sorteio(x), pt = (px, py, k) => rep(5, i => G(E(0, -7, 5, 7, '#f7a8c4'), px, py, k, i * 72)) + C(px, py, 2.6 * k, '#e0527a'); return {
  f: ceu('#f7c4cf', '#fdeee0') + C(300, 178, 74, '#e0322a', op(0.92)) + P('M150 262L268 156Q300 140 332 156L450 262z', '#6f7fae') + P('M268 156Q300 140 332 156L352 174L334 184L318 172L300 188L282 172L266 184L248 174z', '#ffffff') + colina([[0, 266], [160, 250], [400, 268], [600, 252]], '#8fae7a'),
  a: [150, 140, 300, 122],
  m: R(0, 268, 600, 60, '#8fc4d0') + brilho(r, 274, 320, '#ffffff', 0.7) + G(R(-60, -128, 13, 132, '#d6392f') + R(47, -128, 13, 132, '#d6392f') + P('M-86 -146Q0 -126 86 -146L82 -128Q0 -112 -82 -128z', '#b8281f') + R(-68, -106, 136, 11, '#d6392f'), 494, 330, 0.95) + P('M-10 118Q80 120 150 84Q90 140 -10 140z', '#6a4a3a') + rep(22, i => C(8 + (i * 29) % 160, 100 + (i * 17) % 60, 13, i % 2 ? '#f7a8c4' : '#fbc4d6')) + P('M0 400V322Q300 300 600 322V400z', '#a9c48a'),
  g: palco(x, { x: 288, y: 232, t: 82, gap: 1.44, c: (e, i) => 'kimono', b: ['uma', 'abraca', 'uma'], m: ['feliz', 'riso', 'feliz'], max: 4 }),
  n: rep(16, i => pt(r() * 600, 130 + r() * 260, 0.5 + r() * 0.5)) + G(R(-34, -22, 68, 60, '#ffffff', 12) + E(0, -24, 40, 13, '#e3e9ee') + E(0, -26, 28, 8, '#8fc4dc') + R(-34, -84, 68, 52, '#ffffff', 9) + R(40, -44, 20, 30, '#dfe5ea', 5) + rep(6, i => C(45 + (i % 2) * 9, -38 + Math.floor(i / 2) * 9, 3, ['#e0453a', '#3f8fd6', '#3fa35a'][i % 3])) + C(-10, -62, 3.4, '#22202b') + C(10, -62, 3.4, '#22202b') + L('M-7 -52q7 6 14 0', '#22202b', 2.4), 68, 358, 0.9) + G(P('M-54 -30h108v22q-54 24 -108 0z', '#ffffff', ' stroke="#22202b" stroke-width="2.4"') + T('Bem-vindo!', 0, -10, 17, { c: '#22202b', w: 92 }) + P('M-30 -2l-10 18l24 -12z', '#ffffff'), 112, 270, 0.92),
  t: letreiro('JAPÃO', x.g, { st: 'terra', y: 24, h: 62, w: 300 }) }; };

D.maldivas = x => { const r = sorteio(x); return {
  f: ceu('#2fb4dc', '#c9f2f0') + sol(496, 96, 28) + nuvem(110, 142, 0.7) + R(0, 214, 600, 190, '#2fd0cc') + R(0, 214, 600, 14, '#1fa8b4') + brilho(r, 224, 390, '#ffffff', 0.7, 34),
  a: [20, 130, 200, 110],
  m: P('M270 400L330 236H350L420 400z', '#c98f5a') + L(rep(9, i => `M${n1(328 - i * 6.6)} ${242 + i * 18}H${n1(352 + i * 7.6)}`), '#a06a3c', 2.6) + rep(4, i => { const k = 1 - i * 0.2, px = [90, 214, 408, 500][i], py = [286, 254, 252, 276][i]; return G(L('M-34 0V26M0 0V30M34 0V26', '#8a5a34', 6) + R(-44, -34, 88, 36, '#b5743f', 3) + P('M-60 -32Q0 -104 60 -32z', '#c9973a') + P('M-60 -32Q0 -104 0 -76Q-20 -50 -30 -32z', '#dcb05a') + R(-12, -24, 24, 26, '#6a3f24', 2), px, py, [1.1, 0.66, 0.6, 0.95][i]); }),
  g: palco(x, { x: 300, y: 224, t: 82, gap: 1.42, c: 'praia', ac: (e, i) => [i % 2 ? 'escuros' : 0, 'flores'].filter(Boolean), b: [null, 'uma', null], m: ['riso', 'feliz', 'neutro'] }),
  n: P('M0 400V360Q300 336 600 360V400z', '#c98f5a') + L('M0 378Q300 354 600 378M150 350V400M450 350V400M300 346V400', '#a06a3c', 3) + G(R(-46, -30, 92, 62, '#ffffff', 4, ' stroke="#d9c8a8" stroke-width="2"') + T('FATURA', 0, -14, 15, { c: '#22303f', f: 'cond' }) + rep(12, i => R(-36 + (i % 6) * 12.4, -6 + Math.floor(i / 6) * 16, 10, 11, i ? '#f0dcd0' : '#3fa35a', 2)), 506, 354, 1.02, 7) + ob('abacaxi', 82, 348, 70),
  t: letreiro('MALDIVAS', x.g, { st: 'mar', y: 24, h: 60, w: 390 }) }; };

D.australia = x => { const r = sorteio(x); return {
  f: ceu('#f29a4a', '#ffdca0') + sol(430, 146, 32) + P('M170 250Q180 196 230 188Q330 172 440 188Q486 196 494 250z', '#c0502c') + L('M240 194l-8 54M300 184l-4 62M370 184l6 62M430 190l12 56', '#9a3a1c', 4) + chao(248, '#dd8a4a'),
  a: [170, 176, 326, 74],
  m: rep(9, i => G(P('M-16 0Q-10 -18 0 -20T16 0z', '#8a9a4a'), 30 + i * 70, 270 + (i % 3) * 14)) + placa('CUIDADO: TUDO', 100, 168, 150, '#f2c23a', { z: 19, pau: 190, c: '#22202b', bd: '#22202b' }),
  g: bi('canguru', 486, 372, 1.72) + palco(x, { x: 236, y: 232, t: 82, gap: 1.42, c: 'aventura', b: [null, 'rosto', 'alto'], m: ['feliz', 'medo', 'riso'], max: 4 }),
  n: P('M0 400V378Q200 362 380 380T600 372V400z', '#b5602c') + G(rep(4, i => L(`M${-10 + i * 6} 0Q${-34 + i * 4} ${-14 - i * 3} ${-42 + i * 5} ${8 - i * 2}M${10 - i * 6} 0Q${34 - i * 4} ${-14 - i * 3} ${42 - i * 5} ${8 - i * 2}`, '#2a2028', 3.4)) + E(0, 6, 15, 18, '#2a2028') + C(0, -12, 9, '#2a2028') + P('M-5 2h10l-4 6l4 6h-10l4 -6z', '#e0322a') + C(-3, -14, 1.8, '#ffffff') + C(3, -14, 1.8, '#ffffff'), 72, 368, 0.95),
  t: letreiro('AUSTRÁLIA', x.g, { st: 'sol', y: 24, h: 58, w: 400 }) }; };

D.islandia = x => { const r = sorteio(x); return {
  f: ceu('#0b1636', '#16385a', '#2f6a7a') + estrelas(r, 60, 180) + rep(3, i => P(`M${-20 + i * 30} ${150 + i * 26}Q${140 + i * 20} ${60 + i * 26} ${300 + i * 10} ${140 + i * 16}T620 ${80 + i * 30}V${150 + i * 30}Q${460} ${220 + i * 16} ${300} ${210 + i * 14}T-20 ${230 + i * 20}z`, ['#4fe0a0', '#5fc4e0', '#a97af0'][i], op(0.32))) + serra([[0, 262], [90, 210], [170, 250], [300, 190], [410, 252], [510, 206], [600, 250]], '#1f3350', 252),
  a: [90, 186, 420, 80],
  m: P('M0 400V262Q200 244 380 262T600 256V400z', '#2a3a48') + G(P('M-14 60Q-8 -40 -30 -76Q-10 -70 0 -100Q10 -70 30 -76Q8 -40 14 60z', '#e3f4fa', op(0.92)) + C(-26, -78, 14, '#ffffff', op(0.8)) + C(24, -84, 16, '#ffffff', op(0.8)) + C(0, -102, 15, '#ffffff', op(0.8)), 492, 282) + E(300, 336, 330, 70, '#6fd0d8') + E(300, 330, 310, 58, '#9ae4e8'),
  g: palco(x, { x: 270, y: 262, t: 80, gap: 1.5, c: 'praia', ac: (e, i) => 'gorro:' + COR[(i + 2) % 8], b: [null, 'uma', null], m: ['riso', 'medo', 'feliz'], max: 4 }) + P('M12 400V332Q80 320 150 328T300 326T450 328T588 330V400z', '#7fd8de', op(0.95)) + L('M40 334q30 -8 60 0t60 -4t60 2t60 -3t60 3t60 -2t60 2t60 0', '#ffffff', 3.2, op(0.8)),
  n: rep(8, i => L(`M${50 + i * 72} ${330 + (i % 3) * 14}q-14 -18 0 -36t0 -36`, '#ffffff', 9, op(0.32))),
  t: letreiro('ISLÂNDIA', x.g, { st: 'noite', y: 24, h: 60, w: 390 }) }; };

D.antartida = x => { const r = sorteio(x), pg = (px, py, t, o) => ob('pinguim', px, py, t, o); return {
  f: ceu('#7fb8dc', '#e6f3f8') + P('M0 236L60 170L120 196L190 140L250 200L300 236zM360 236L420 150L480 190L540 130L600 180V236z', '#e9f4fa') + P('M190 140L250 200L300 236H210zM540 130L600 180V236H556zM420 150L480 190L500 236H436z', '#c3dcea') + R(0, 232, 600, 40, '#3f8fb8') + brilho(r, 238, 262, '#ffffff', 0.6),
  a: [30, 130, 540, 104],
  m: P('M0 400V268Q200 252 380 266T600 262V400z', '#ffffff') + P('M0 400V300Q220 282 400 298T600 292V400z', '#eef6fb') + pg(58, 284, 72) + pg(122, 274, 58) + pg(482, 278, 62) + pg(546, 288, 76),
  g: palco(x, { x: 300, y: 234, t: 80, gap: 1.44, c: 'capuz', ac: (e, i) => 'cachecol:' + COR[(i + 3) % 8], b: [null, 'rosto', null], m: ['feliz', 'medo', 'neutro'], max: 4 }),
  n: pg(92, 352, 108) + pg(508, 352, 112, { vira: 1 }) + pg(300, 384, 50) + G(P('M-10 -6L0 0L-10 6zM10 -6L0 0L10 6z', '#e0322a') + C(0, 0, 3, '#a81f18'), 508, 346, 1.2) + rep(20, () => C(r() * 600, r() * 400, 1.4 + r() * 2.4, '#ffffff', op(0.9))),
  t: letreiro('ANTÁRTIDA', x.g, { st: 'frio', y: 24, h: 60, w: 420 }) }; };

D.luanda = x => { const r = sorteio(x); return {
  f: ceu('#f2805a', '#ffc484', '#fff0c8') + sol(300, 184, 44, '#fff6d6') + predios(r, 240, '#8a5a6a', '#ffe9a0', 90, 0, 210) + predios(r, 240, '#8a5a6a', '#ffe9a0', 80, 410, 600) + R(0, 236, 600, 60, '#c9705a') + brilho(r, 242, 290, '#ffe9c0', 0.8) + colina([[0, 292], [200, 284], [420, 296], [600, 286]], '#f0cf98'),
  a: [410, 150, 180, 90],
  m: coq(40, 316, 160, 1, 0.95) + coq(568, 316, 176, -1, 0.95) + P('M430 312Q470 330 540 306L530 326Q480 342 440 328z', '#3f6fa8') + P('M434 316Q474 332 536 312', 'none', ' stroke="#f2c23a" stroke-width="4"'),
  g: palco(x, { x: 292, y: 230, t: 84, gap: 1.46, c: 'basico', ac: (e, i) => (i % 2 ? 'palha' : 0), b: ['alto', 'uma', 'abre'], m: ['riso', 'feliz', 'riso'] }),
  n: rep(26, i => { const c = ['#e0322a', '#f7c22f', '#22202b', '#2f8a5a', '#f2872f'][i % 5]; return P(`M${i * 24 - 6} 400l12 -32l12 32z`, c) + P(`M${i * 24 - 2} 400l8 -20l8 20z`, '#fff3d6'); }) + G(E(0, 0, 44, 16, '#a8482e') + E(0, -4, 36, 11, '#f2dcb0') + rep(5, i => C(-22 + i * 11, -7 + (i % 2) * 4, 7, ['#c9702a', '#3f8a4a', '#e0a04a'][i % 3])), 96, 350, 1.1),
  t: letreiro('LUANDA', x.g, { st: 'sol', y: 24, h: 62, w: 350 }) }; };

D.bobonia = x => { const r = sorteio(x); return {
  f: ceu('#5fb8dc', '#fbeec4') + raios(300, 200, '#ffffff', 0.18) + colina([[0, 230], [160, 190], [330, 226], [600, 180]], '#8fc46a') + casa(190, 268, 66, 44, '#c9e0a0', '#e0703a') + casa(290, 266, 70, 46, '#f4c0d0', '#6a5acd') + casa(430, 268, 70, 46, '#f7d774', '#3f8fa8') + casa(514, 272, 76, 52, '#a9d0e8', '#c94a5a'),
  a: [30, 110, 150, 170],
  m: chao(270, '#c9b088', '#e6d3ac') + G(R(-56, 24, 112, 26, '#a89c88', 3) + R(-46, 6, 92, 20, '#bdb19c', 3) + P('M-30 8Q-36 -34 0 -38Q36 -34 30 8z', '#8a9a8a') + C(0, -58, 26, '#9aaa9a') + P('M-30 -72h60v-8h-14v-20h-32v20h-14z', '#7a8a7a') + L('M28 -20L52 -58', '#8a9a8a', 11) + G(ob('coxinha', 0, 0, 38), 56, -74) + L('M-10 -52q10 8 20 0', '#5a6a5a', 3) + C(-9, -62, 3, '#5a6a5a') + C(9, -62, 3, '#5a6a5a') + ob('pombo', 0, -100, 28), 92, 246, 1.02) + bandeirinhas(-10, 150, 610, 150, 22, 21, ['#6a5acd', '#f2c23a', '#e0453a']),
  g: palco(x, { x: 356, y: 240, t: 80, gap: 1.42, c: 'basico', ac: (e, i) => ['camera', 'palha', 0][i % 3], b: ['uma', null, 'aponta'], max: 4 }),
  n: placa(['BEM-VINDO', 'ou até logo'], 88, 352, 132, '#6a5acd', { z: 18, pau: 40, rot: -4 }) + ob('sacola', 508, 350, 84),
  t: letreiro('BOBÔNIA', x.g, { st: 'noite', y: 22, h: 58, w: 360 }) }; };

D.espaco = x => { const r = sorteio(x); return {
  f: ceu('#05061a', '#12143c', '#2a1f5a') + estrelas(r, 130, 400) + C(300, 520, 300, '#2f7fc4') + P('M120 282Q180 250 230 262Q250 290 210 306Q190 340 150 330Q110 318 120 282zM330 250Q400 240 440 270Q470 300 430 320Q380 330 360 300Q330 290 330 250z', '#4fae6a') + L('M20 414A300 300 0 0 1 580 414', '#a9e0f7', 5, op(0.7)) + C(504, 146, 28, '#d9d3c4') + C(496, 140, 6, '#bdb5a3') + C(514, 154, 8, '#bdb5a3') + C(510, 134, 4, '#bdb5a3'),
  a: [60, 210, 480, 120],
  m: ob('foguete', 78, 196, 104, { rot: 24 }),
  g: palco(x, { x: 300, y: 214, t: 78, gap: 1.68, c: 'astro', b: ['acena', 'alto', 'abre'], m: ['riso', 'medo', 'grito'], ate: 170 }),
  n: ob('coxinha', 132, 316, 46, { rot: 30 }) + ob('chinelo', 478, 300, 40, { rot: -40 }) + ob('celular', 530, 236, 36, { rot: 24 }) + C(200, 346, 7, '#8fd0f0') + C(214, 356, 4, '#8fd0f0') + ob('cafe', 412, 352, 38, { rot: -28 }) + C(438, 326, 6, '#7a4a2a') + C(450, 318, 4, '#7a4a2a'),
  t: letreiro('O ESPAÇO', x.g, { st: 'noite', y: 28, h: 56, w: 380 }) }; };

// ======================================================================
// O VERSO: letra de mão, selo, carimbo e endereço
// ======================================================================
const quebra = PA.quebra = (t, z, w, f) => { const ls = []; let a = ''; for (const p of String(t).split(/\s+/)) { const b = a ? a + ' ' + p : p; if (larg(b, z, f) > w && a) { ls.push(a); a = p; } else a = b; } if (a) ls.push(a); return ls; };
// desenho do selo de cada lugar: [objeto ou bicho, cor do fundo]
const SELO = PA.SELO = { frango: ['bi:frango', '#4fb3c8'], tia: ['cafe', '#e8a05a'], excursao: ['onibus', '#f2c26a'], cachoeira: ['cachorro', '#5fae86'], pescaria: ['bi:peixe', '#f0a060'], camping: ['lua', '#3f5a8a'], laje: ['ventilador', '#4fa9dc'], romaria: ['igreja', '#7fb8d8'], termas: ['abacaxi', '#5fc4c0'], colonia: ['bola', '#4fb4dc'], fronteira: ['mala', '#e8b45a'], shopping: ['sacola', '#e59ac0'], zoo: ['bi:girafa', '#8fc47a'], nordeste: ['prancha', '#3fb0d0'], serra: ['panela', '#8fb0d0'], noronha: ['bi:golfinho', '#4fc4d0'], bonito: ['bi:peixe', '#3fb0b8'], chapada: ['cacto', '#f09a5a'], lencois: ['chinelo', '#7fc0e8'], pantanal: ['capivara', '#e8884a'], amazonia: ['preguica', '#5fa86a'], salvador: ['violao', '#f2b84a'], ouro: ['igreja', '#a9c0d8'], rio: ['prancha', '#f2a05a'], sampa: ['pombo', '#8f9fb0'], foz: ['bi:quati', '#7fc4b0'], sjoao: ['violao', '#5a4a9a'], fazenda: ['vaca', '#9fd08a'], cruzeiro: ['navio', '#5fa8d8'], baires: ['rosa', '#b06a8a'], atacama: ['bi:lhama', '#a87aa8'], neve: ['geladeira', '#8fc0e4'], peru: ['bi:lhama', '#9fc48a'], caribe: ['abacaxi', '#4fc8d0'], mexico: ['cacto', '#f2905a'], ny: ['carro', '#6a5a9a'], orlando: ['balao', '#6fb8e8'], vegas: ['coroa', '#8a4a9a'], canada: ['bi:alce', '#d88a6a'], lisboa: ['bi:peixe', '#6fb8d8'], paris: ['pao', '#f2a9ba'], roma: ['bi:gaivota', '#e8b07a'], veneza: ['alianca', '#8fc4c0'], grecia: ['gato', '#5fa8e0'], londres: ['chuva', '#a9b4c0'], suica: ['vaca', '#8fc4e0'], egito: ['bi:camelo', '#f2cc7a'], safari: ['bi:girafa', '#f2a05a'], marrocos: ['cafe', '#d98a6a'], japao: ['robo', '#f7c0d0'], maldivas: ['dinheiro', '#5fd0d0'], australia: ['bi:canguru', '#f2b06a'], islandia: ['foguete', '#3f6a8a'], antartida: ['pinguim', '#a9d4ea'], luanda: ['bola', '#f2a06a'], bobonia: ['coxinha', '#8a7ad0'], espaco: ['lua', '#2a2f6a'], posto: ['onibus', '#e8a07a'], sala: ['cafe', '#b0a890'], rodo: ['mala', '#a9b4ba'] };
const serrilha = (x, y, w, h, p) => { let d = `M${x} ${y}`; const a = Math.round(w / p), b = Math.round(h / p), s = p / 2; for (let i = 0; i < a; i++) d += `h${s / 2}a${s / 2} ${s / 2} 0 0 0 ${s} 0h${s / 2}`; for (let i = 0; i < b; i++) d += `v${s / 2}a${s / 2} ${s / 2} 0 0 0 0 ${s}v${s / 2}`; for (let i = 0; i < a; i++) d += `h${-s / 2}a${s / 2} ${s / 2} 0 0 0 ${-s} 0h${-s / 2}`; for (let i = 0; i < b; i++) d += `v${-s / 2}a${s / 2} ${s / 2} 0 0 0 0 ${-s}v${-s / 2}`; return d + 'z'; };
const PEQ = { girafa: [0, 34, 0.42], lhama: [0, 32, 0.62], camelo: [0, 34, 0.5], canguru: [-4, 34, 0.5], alce: [0, 40, 0.5], quati: [0, 6, 0.52], peixe: [0, 0, 0.62], golfinho: [0, 4, 0.6], frango: [0, 6, 0.6], gaivota: [0, 6, 0.8] };
const selo = PA.selo = (id, x, y, k = 1, rot = 0, nome = 'BOBRASIL') => { const [o, c] = SELO[id] || SELO.posto; let d = '';
  try { d = o.startsWith('bi:') ? (() => { const q = PEQ[o.slice(3)] || [0, 0, 0.6]; return G(BI[o.slice(3)](), q[0], q[1], q[2]); })() : ob(o, 0, 0, 62); } catch (e) { d = ob('coxinha', 0, 0, 62); }
  if (!d) d = ob('abacaxi', 0, 0, 62);
  return G(P(serrilha(-44, -54, 88, 108, 11), '#fffdf6', ' stroke="#d9cdb0" stroke-width="1"') + R(-36, -46, 72, 92, c) + recorta('M-36 -46h72v92h-72z', C(0, 2, 34, '#ffffff', op(0.22)) + d) + R(-36, 30, 72, 16, '#ffffff', 0, op(0.88)) + T(nome, 0, 42, 11.5, { f: 'cond', c: '#3a3040', b: 800, ls: 1, w: 66 }), x, y, k, rot); };
const carimbo = (cid, ano, x, y, rot = -12, cor = '#2f3a5a') => { const i = novo(); return G(C(0, 0, 38, 'none', ` stroke="${cor}" stroke-width="2.6"`) + C(0, 0, 25, 'none', ` stroke="${cor}" stroke-width="1.6"`) + `<defs><path id="${i}" d="M-29.5 0A29.500 29.500 0 1 1 29.500 0A29.500 29.500 0 1 1 -29.500 0"/></defs><text font-family="${FT.cond}" font-size="${Math.min(10.5, 150 / Math.max(8, cid.length + 2))}" font-weight="800" fill="${cor}" letter-spacing="1"><textPath href="#${i}" startOffset="25%" text-anchor="middle">${B.esc(cid.toUpperCase())}</textPath></text>` + T(String(ano), 0, 6, 16, { f: 'cond', c: cor, b: 800 }) + L('M40 -18q12 -7 24 0t24 0t24 0M42 -6q12 -7 24 0t24 0t24 0M42 6q12 -7 24 0t24 0t24 0M40 18q12 -7 24 0t24 0t24 0', cor, 2.2), x, y, 1, rot, op(0.72)); };
// x: { i, y, hj, txt, as (assinatura), para: [linhas], tinta, kid, vel, tarde, volta, enviado }
PA.verso = (x, o = {}) => {
  uid = 500; const W = 300, tin = x.tinta || ['#243a7a', '#22202b', '#7a2440', '#1f5a4a'][Math.abs(x.sd || 0) % 4], cid = x.cid || '', LL = String(x.txt || '').split('\n');
  let z = x.kid ? 27 : 25, ls, alt; for (;; z -= 0.5) { ls = LL.reduce((a, t) => a.concat(quebra(t, z, W * 0.96, 'mao')), []); alt = ls.length * z * 1.2; if (alt < (x.as ? 268 : 296) || z < 13) break; }
  const pas = Math.min(z * 1.36, (x.as ? 276 : 300) / Math.max(1, ls.length)), y0 = 56 + Math.max(0, (270 - pas * ls.length) * 0.32), r = CZ.semente('v' + x.sd + x.i);
  const txt = ls.map((t, i) => T(t, 28 + (x.kid ? r() * 5 : r() * 2), y0 + i * pas + z * 0.4, z, { f: 'mao', a: 'start', c: tin, b: x.kid ? 700 : 400, w: W, rot: x.kid ? -1.5 + r() * 3 : x.vel ? -0.8 + r() * 1.6 : 0 })).join('');
  const ass = x.as ? T(x.as, 316, Math.min(366, y0 + ls.length * pas + z * 0.9), Math.max(20, z * 1.12), { f: 'mao', a: 'end', c: tin, b: 700, w: 220 }) : '';
  const PR = (x.para || ['a geladeira', 'lá de casa', 'ímã da banana']).slice(0, 3);
  const s = R(0, 0, 600, 400, '#fbf5e4', 12) + rep(26, () => C(r() * 600, r() * 400, 0.6 + r() * 1.4, '#c9b48a', op(0.35))) + L('M346 40V362', '#b9a884', 2) + T('CARTÃO-POSTAL', 410, 38, 12.5, { f: 'cond', c: '#9a8660', ls: 2.4, w: 110 })
    + txt + ass + L('M372 212H572M372 256H572M372 300H572', '#b9a884', 1.8) + PR.map((t, i) => T(t, 378, 204 + i * 44, i ? 21 : 24, { f: 'mao', a: 'start', c: tin, b: i ? 400 : 700, w: 192 })).join('')
    + selo(x.al || x.i, 522, 92, 1, 3, x.pais || 'BOBRASIL') + (cid ? carimbo(cid, x.y, 408, 104) : '') + T(x.leg || '', 572, 372, 11, { f: 'cond', c: '#9a8660', a: 'end', b: 600, w: 206, ls: 0.4 })
    + (x.tarde ? G(R(-98, -25, 196, 50, 'none', 6, ' stroke="#c0322a" stroke-width="4"') + T(x.tarde === 1 ? 'EXTRAVIADO' : x.tarde, 0, 9, 26, { f: 'cond', c: '#c0322a', b: 800, ls: 2, w: 176 }), 470, 334, 1, -9, op(0.82)) : '')
    + (x.mancha ? C(110, 318, 34, 'none', ' stroke="#a8763a" stroke-width="6" opacity=".22"') + C(114, 322, 31, 'none', ' stroke="#a8763a" stroke-width="2" opacity=".2"') : '');
  const t = velho(s, x);
  return o.cru ? t : `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 600 400"${o.w ? ` width="${o.w}" height="${Math.round(o.w * 2 / 3)}"` : ''}>${t}</svg>`;
};
// frente e verso juntos, um embaixo do outro, para mandar para alguém
PA.dupla = (f, v) => { const g = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, ''); return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 680 960" width="1080" height="1525"><rect width="680" height="960" fill="#2f4858"/>${rep(16, i => `<path d="M${-60 + i * 50} 0l-60 960" stroke="#ffffff" stroke-width="16" opacity=".035"/>`)}<g transform="translate(340 246) rotate(-1.6) translate(-300 -200)"><rect x="6" y="10" width="600" height="400" rx="12" fill="#000000" opacity=".28"/>${g(f)}</g><g transform="translate(340 682) rotate(1.4) translate(-300 -200)"><rect x="6" y="10" width="600" height="400" rx="12" fill="#000000" opacity=".28"/>${g(v)}</g><text x="340" y="934" text-anchor="middle" font-family="${FT.cond}" font-size="20" font-weight="700" fill="#dfe8ec" letter-spacing="3">BOBOLIFE</text></svg>`; };

// ======================================================================
// O MAPA: terra clara; cada lugar visitado pinta um pedaço em volta
// ======================================================================
const TERRA = ['-168 66 -156 71 -128 70 -110 68 -95 72 -82 68 -94 60 -92 57 -82 55 -80 51 -78 58 -77 62 -70 61 -64 59 -56 52 -66 49 -61 46 -70 43 -74 40 -76 35 -81 31 -80 25 -83 29 -90 30 -97 27 -97 21 -94 18 -90 21 -87 21 -88 16 -83 15 -83 10 -79 9 -81 8 -87 13 -95 16 -105 20 -110 27 -114 31 -117 33 -122 37 -124 43 -124 48 -131 54 -140 60 -150 60 -160 56 -164 60', '-55 60 -44 60 -40 65 -22 70 -18 80 -35 83 -60 82 -70 77 -54 70', '-79 9 -72 12 -62 10 -52 5 -50 0 -44 -2 -35 -6 -35 -9 -39 -14 -39 -19 -42 -23 -48 -26 -49 -29 -54 -34 -58 -35 -57 -38 -62 -39 -65 -43 -66 -48 -69 -53 -74 -52 -75 -46 -73 -39 -71 -30 -70 -19 -76 -14 -81 -6 -80 0 -77 4', '-9 37 -9 43 -2 43 -1 46 -4 48 2 51 8 54 9 57 12 54 20 55 24 59 30 60 22 61 25 65 22 66 17 62 18 60 13 55 11 59 6 58 5 62 14 68 25 71 40 67 44 68 55 69 68 69 73 73 85 74 104 78 113 74 130 71 150 71 170 69 180 66 172 61 163 60 163 56 157 51 156 58 143 59 136 54 141 50 135 43 129 41 129 35 126 36 122 39 118 38 122 31 117 23 108 21 109 13 105 9 101 13 103 2 99 8 98 16 92 22 87 21 80 15 78 8 73 17 72 21 67 25 57 26 51 28 56 25 59 22 52 16 43 13 39 21 35 28 36 36 27 37 26 40 23 37 19 42 13 45 18 40 16 38 12 42 8 44 3 42 0 39 -5 36', '-6 36 10 37 11 33 20 31 32 31 35 27 43 12 51 12 46 3 40 -4 40 -14 35 -20 33 -26 27 -34 18 -34 15 -27 12 -17 13 -8 9 -1 9 4 4 6 -8 4 -13 9 -17 15 -16 21 -10 29', '114 -22 122 -18 130 -12 136 -12 139 -17 142 -11 146 -19 153 -26 150 -37 143 -39 136 -34 131 -31 122 -34 115 -34', '-5 50 1 51 0 53 -3 56 -2 58 -6 58 -5 54 -4 52', '-24 65 -18 67 -14 65 -19 63', '130 32 136 34 141 36 142 43 145 44 140 45 139 39 133 35', '44 -25 47 -25 50 -16 49 -12 44 -17', '95 5 104 -3 114 -8 106 -7', '109 1 117 6 118 1 114 -4', '131 -1 141 -3 150 -10 141 -8', '167 -46 172 -42 178 -38 174 -41', '-26 24 -21 27 -17 23 -22 20', '-170 -78 -120 -73 -70 -70 -58 -64 -60 -75 0 -70 60 -67 120 -66 170 -72 175 -84 -175 -84'];
const BRASIL = '-60 5 -52 4 -50 0 -44 -2.5 -38.5 -3.7 -35 -5.5 -35 -9 -37 -11 -39 -14 -39 -18 -40.5 -21.5 -42 -23 -46 -24.5 -48.5 -26 -49 -29 -52 -32.5 -53.5 -33.7 -57.6 -30.2 -54 -27.3 -54.5 -25.5 -55 -24 -58 -22 -58 -18 -60 -15 -60.5 -13.7 -65 -12 -65.3 -10 -69 -11 -73.5 -9 -73 -7 -70 -4.3 -69.5 0 -67 1.2 -64 1.5 -64 4';
// lugares [lon, lat] no mapa; os de perto ficam onde o jogo mora, espalhados
const LL = PA.LL = { frango: [-45.6, -23.7], tia: [-49.6, -20.4], excursao: [-50.8, -23.6], cachoeira: [-46.6, -20.6], pescaria: [-52.6, -20.2], camping: [-44.2, -21.8], laje: [-47.8, -22.8], romaria: [-45.1, -19], termas: [-48.6, -17.8], colonia: [-47.4, -24.6], fronteira: [-54.4, -24.6], shopping: [-48.9, -21.6], zoo: [-43.6, -20.2], nordeste: [-36.2, -6.6], serra: [-50.9, -29.4], noronha: [-32.4, -3.9], bonito: [-56.5, -21.1], chapada: [-41.5, -12.6], lencois: [-43.1, -2.6], pantanal: [-56.8, -17.6], amazonia: [-60, -3.1], salvador: [-38.6, -12.9], ouro: [-43.5, -20.4], rio: [-43.2, -22.8], sampa: [-46.6, -23.5], foz: [-54.2, -25.6], sjoao: [-36, -8.2], fazenda: [-51.4, -18.6], cruzeiro: [-37.6, -22.6], baires: [-58.4, -34.6], atacama: [-68.2, -23], neve: [-71, -41], peru: [-72, -13], caribe: [-72, 18], mexico: [-99, 20], ny: [-74, 41], orlando: [-81.500, 28.5], vegas: [-115, 36], canada: [-106, 56], lisboa: [-9, 38.7], paris: [2.3, 48.8], roma: [12.5, 42], veneza: [12.3, 46.5], grecia: [23.7, 38], londres: [-0.1, 53], suica: [8, 47], egito: [31, 28], safari: [36, -2], marrocos: [-7, 32], japao: [138, 37], maldivas: [73, 2], australia: [134, -25], islandia: [-19, 65], antartida: [-60, -70], luanda: [13.5, -9], bobonia: [-22, 23.5] };
const suave = (t, fx, fy) => { const n = t.split(' ').map(Number), p = []; for (let i = 0; i < n.length; i += 2) p.push([fx(n[i]), fy(n[i + 1])]); const m = (a, b) => [n1((a[0] + b[0]) / 2), n1((a[1] + b[1]) / 2)], u = p.length; let d = `M${m(p[u - 1], p[0]).join(' ')}`; p.forEach((q, i) => { d += `Q${n1(q[0])} ${n1(q[1])} ${m(q, p[(i + 1) % u]).join(' ')}`; }); return d + 'z'; };
// L: [{ i, n (vezes) }]; qual: 'br' ou 'mundo'
PA.mapa = (qual, L0, o = {}) => {
  uid = 900; const br = qual === 'br', W = 600, H = br ? 560 : 356, fx = br ? v => (v + 76) * 13 + 20 : v => (v + 178) * 1.62 + 8, fy = br ? v => (7 - v) * 13.1 + 8 : v => (84 - v) * 2.06 + 6;
  const d = br ? suave(BRASIL, fx, fy) : TERRA.map(t => suave(t, fx, fy)).join(''), i = novo(), cs = ['#e8744a', '#f2b63a', '#4fa86a', '#3f9fc4', '#c96aa0', '#8a7ad0'];
  const V = L0.filter(v => LL[v.i] && (br ? v.br : true)), pt = v => [fx(LL[v.i][0]), fy(LL[v.i][1])], casaP = o.casa || (br ? [-47.2, -22] : [-47, -20]);
  const RA = br ? 56 : 30, feito = V.map((v, k) => { const [a, b] = pt(v); return C(a, b, RA + Math.min(4, v.n - 1) * (br ? 7 : 4), cs[k % 6]); }).join('');
  const rota = br ? '' : V.map(v => { const [a, b] = pt(v), c = fx(casaP[0]), e = fy(casaP[1]); return Math.abs(a - c) + Math.abs(b - e) < 26 ? '' : `M${n1(c)} ${n1(e)}Q${n1((a + c) / 2)} ${n1(Math.min(b, e) - 26 - Math.abs(a - c) * 0.12)} ${n1(a)} ${n1(b)}`; }).join('');
  const pin = V.map((v, k) => { const [a, b] = pt(v); return G(P(br ? 'M0 0L-9 -17A11.500 11.500 0 1 1 9 -17z' : 'M0 0L-6.500 -12A8.300 8.300 0 1 1 6.500 -12z', '#c0322a', ' stroke="#ffffff" stroke-width="1.6"') + (v.n > 1 ? T(String(v.n), 0, br ? -18 : -13, br ? 14 : 11, { b: 800 }) : C(0, br ? -23 : -16.5, br ? 4 : 3, '#ffffff')), a, b); }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${B.esc(o.alt || 'Mapa')}">` + R(0, 0, W, H, '#cfe6ea', 14) + rep(br ? 9 : 5, k => `<path d="M0 ${30 + k * 68}q25 -8 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="#ffffff" stroke-width="2" opacity=".5"/>`) + P(d, '#9fbfc4', ' transform="translate(0 5)" opacity=".6"') + P(d, '#fdf6e3', ' stroke="#b9a884" stroke-width="1.6"') + `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})" opacity=".82">${feito}</g>` + P(d, 'none', ' stroke="#8a7650" stroke-width="1.6"') + (rota ? L(rota, '#5a4a6a', 1.8, ' stroke-dasharray="5 5" opacity=".75"') : '')
    + (o.espaco && !br ? ob('foguete', 566, 44, 44, { rot: 20 }) + T('×' + o.espaco, 566, 82, 14, { c: '#3a3040', b: 800 }) : '') + (V.length ? '' : T(br ? 'por enquanto, tudo em branco' : 'o mundo está esperando', W / 2, H * (br ? 0.5 : 0.965), br ? 22 : 17, { f: 'mao', c: '#7a6844' }))
    + ob('casa', fx(casaP[0]), fy(casaP[1]) - 4, br ? 26 : 14) + pin + '</svg>';
};

// ======================================================================
// O CARTÃO: frente
// ======================================================================
const velho = (s, x) => { const n = Math.max(0, (x.hj || x.y) - x.y); if (n < 12) return s; const k = Math.min(0.62, (n - 6) * 0.011); return AT.rampa(s, ['#3a2418', '#8a6238', '#dcb880', '#fbf1d8'], k); };
PA.cena = x => {
  const f = D[x.al] || D[x.i] || D.posto; let z;
  try { z = f(x); } catch (e) { console.error('postal cena', x.i, e); z = D.posto(Object.assign({}, x, { mk: '' })); }
  const mk = MK[String(x.mk || '').split(':')[0]] || {}, por = k => (mk[k] ? mk[k](x, z.a) : '');
  let s = z.f + (z.m || '') + por('meio') + (z.g || '') + (z.n || '') + por('frente') + por('fim');
  if (String(x.mk || '') === 'torto') s = `<g transform="translate(300 200) rotate(-11) scale(1.2) translate(-300 -196)">${s}</g>`;
  return s + z.t;
};
const PAPEL = '#fdfaf2';
PA.frente = (x, o = {}) => {
  uid = 0; const i = novo();
  const s = R(0, 0, 600, 400, PAPEL, 12) + `<clipPath id="${i}"><rect x="13" y="13" width="574" height="374" rx="5"/></clipPath><g clip-path="url(#${i})">${PA.cena(x)}</g>` + (x.y != null && (x.hj || x.y) - x.y >= 25 ? L('M600 330L556 400M0 46L40 0', '#e9dcc0', 3, op(0.8)) + P('M600 352L572 400H600z', '#f3ead4') : '');
  const t = velho(s, x);
  return o.cru ? t : `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 600 400"${o.w ? ` width="${o.w}" height="${Math.round(o.w * 2 / 3)}"` : ''}>${t}</svg>`;
};
PA.raw = { R, C, E, P, L, G, T, ob, ceu, grad, sol, colina, serra, placa, letreiro, palco, recorta, larg, rep, op, esc, cla, mix, bi, fulano, FT };
})();
