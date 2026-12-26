/* BoboLife — Ser a casa (kz_), 2 de 3: a fachada. Um desenho só, em função do ano: A.fachada(D, ano, o) em 360x300. Não guarda estado.
   CARREGAR DEPOIS de filme_cena.js e sercasa_txt.js, ANTES de sercasa.js.
   D = { f: [{ y0, y1, cor, placa }] as famílias, p, q, s (0 a 10), n coisas escondidas, arv { y plantio, m manga, c corte, b broto }, pux ano, and ano das andorinhas, gato, cao [de, até], pn porta nova }
   As medidas não têm número na tela. De pé: rachadura, telha, prumo. Querida: flor, cortina, banco, luzinha. Segredos: hera, luz no sótão, brilho no respiro do porão.
   o = { h hora d m t n c, gente [pessoas], luz luzes acesas, apaga, olho 'f' janelas fechadas | 'p' piscada, mini sem o que se mexe, z final } */
'use strict';
(function () {
const B = window.B, KZ = B && B.sys && B.sys.sercasa, AT = B && B.sys && B.sys.filme && B.sys.filme.arte;
if (!KZ || !AT || !AT.ator) return;
const A = KZ.A = {}, { R, E, P, L, T, G, gr, mix, sol, lua, nuvem, estrelas } = AT, C = AT.C.C, n1 = v => Math.round(v * 10) / 10, lim = (v, a, b) => Math.max(a, Math.min(b, v)), rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const ac = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
let uid = 0;

// ==== O CÉU E O QUE CRESCE ATRÁS
const CEU = { d: ['#6fbfe4', '#e2f3f0'], m: ['#8fbfe6', '#ffe6c6'], t: ['#e8894e', '#ffe0a6'], n: ['#0f1840', '#40518a'], c: ['#5a6879', '#a9b4bd'] };
const ceu = (h, mini) => { const z = CEU[h] || CEU.d; let s = gr(z[0], z[1], '', 0, -64, 360, 304); if (h === 'n') { let i = 0; s += G(estrelas(() => ac(++i), 50, 210), 'translate(0 -60)') + lua(300, 40, 15); } else if (h === 't') s += sol(296, 96, 20, '#fff0b4'); else if (h === 'm') s += sol(58, 84, 16) + nuvem(250, 48, 0.8); else if (h === 'c') s += nuvem(60, 30, 1.6, '#76838f', 0.9) + nuvem(200, 18, 2, '#6b7885', 0.9) + nuvem(320, 40, 1.5, '#7b8894', 0.9); else s += sol(300, 44, 15) + (mini ? '' : `<g class="kz-nuv">${nuvem(80, 40, 0.8) + nuvem(214, 28, 0.6)}</g>`); return s; };
const PRED = [[18, 26, 34, 1946], [300, 28, 38, 1950], [54, 20, 46, 1956], [262, 22, 60, 1963], [84, 20, 64, 1967], [130, 20, 56, 1973], [2, 26, 92, 1976], [326, 30, 100, 1979], [224, 20, 90, 1983], [104, 24, 112, 1988], [280, 24, 126, 1992], [46, 24, 136, 1996], [156, 22, 122, 2000], [200, 22, 146, 2005], [312, 26, 164, 2010], [14, 28, 172, 2014], [122, 22, 164, 2018], [244, 24, 180, 2022]];
const fundo = (y, h) => {
  const nt = h === 'n', cz = lim((y - 1960) / 60, 0, 1), m1 = mix('#8fb98a', '#9fb0b8', cz); let s = P('M0 196Q60 150 130 186T260 172T360 190V240H0Z', m1) + P('M0 212Q90 184 190 208T360 200V240H0Z', mix(m1, '#5f8f5a', 0.45 * (1 - cz) + 0.1));
  for (const [x, w, a, n] of PRED) if (y >= n) { const k = lim((y - n + 1) / 3, 0.2, 1), al = a * k, c = mix(['#c9b9a6', '#b7bfc6', '#c4a694', '#a9b7c4'][n % 4], n > 1999 ? '#8fb0c6' : '#d8cdbb', 0.4); s += R(x, 214 - al, w, al + 24, c) + rep(Math.floor(w / 7), i => L(`M${x + 5 + i * 7} ${n1(214 - al + 7)}V212`, nt && ac(n + i) < 0.7 ? '#ffe08a' : mix(c, '#3a4a5c', 0.42), 3.2, ` stroke-dasharray="4 6"${nt ? ' class="kz-l"' : ''}`)) + (k < 1 ? L(`M${x + w - 4} ${n1(214 - al)}v-24h-22`, '#d9a02a', 1.8) : ''); }
  return s;
};

// ==== OS VIZINHOS
const casinha = (x, w, a, c, tel, por) => R(x, 238 - a, w, a, c) + P(`M${x - 5} ${240 - a}L${x + w / 2} ${220 - a}L${x + w + 5} ${240 - a}Z`, tel) + R(x + 7, 252 - a, 13, 15, '#f8ecc0') + R(x + w - 20, 210, 13, 28, por);
const jan = (x, y, nx, ny, dx, dy, c, w = 9, a = 11) => rep(nx * ny, i => R(x + (i % nx) * dx, y + Math.floor(i / nx) * dy, w, a, c, 1));
const vizE = (y, nt) => {
  const g = nt ? '#ffe08a' : '#bfe0ea'; if (y < 1938) return L('M-4 226H44M-4 232H44M4 220V240M22 220V240M40 220V240', '#9a7448', 2.4) + (y < 1935 ? G(R(-13, -9, 25, 12, '#f7f1e4', 5) + E(-4, -4, 5, 3.4, '#5a3a28') + E(6, -6, 4, 2.6, '#5a3a28') + R(11, -13, 9, 8, '#f7f1e4', 3) + L('M-9 3v7M-4 3v7M5 3v7M9 3v7', '#d9cdb6', 2.4), 'translate(20 224)') : '');
  if (y < 1975) return casinha(-12, 56, 48, '#d8b98a', '#9c4a30', '#6a4a30');
  if (y < 2009) return R(-14, 150, 58, 88, '#c9a7a0') + R(-14, 146, 60, 6, '#a5837c') + R(-14, 194, 60, 4, '#a5837c') + jan(-4, 160, 2, 2, 24, 46, g, 14, 17) + R(20, 200, 18, 38, '#6b5a66');
  return R(-14, -64, 62, 302, '#aeb9c2') + rep(12, i => R(-14, -52 + i * 24, 62, 3, '#8c99a4') + R(-6, -68 + i * 24, 20, 13, g, 1) + R(20, -68 + i * 24, 20, 13, ac(i + 3) < 0.5 || !nt ? g : '#5a6a80', 1));
};
const vizD = (y, nt) => {
  const g = nt ? '#ffe08a' : '#cfe6ec'; if (y < 1951) return L('M306 228H364M306 234H364M314 222V240M334 222V240M354 222V240', '#9a7448', 2.4) + (y < 1946 ? G(C(0, -15, 13, '#5f9a56') + C(9, -9, 9, '#548c4c') + R(-2, -7, 4, 14, '#7a4f2c'), 'translate(340 232)') : '');
  if (y < 1984) return casinha(312, 58, 50, '#b9cdb0', '#a4553a', '#4a5a6a') + P('M308 204h40l5 10h-50z', '#d9483a') + P('M316 204h8l-1 10h-9zM332 204h8l4 10h-9z', '#fbf3e4');
  if (y < 2018) return R(308, 132, 60, 106, '#d8cba8') + R(306, 128, 62, 6, '#b0a27e') + jan(316, 142, 2, 2, 24, 28, g, 14, 16) + R(312, 200, 56, 38, '#5a4a52') + P('M306 196h60v10h-60z', '#e0a92e') + T('PÃO', 338, 204.6, 9, { c: '#5a2a1a', b: 800 }) + R(318, 210, 18, 28, '#f6dfa0');
  return R(306, -64, 60, 302, '#7fb3c9') + rep(15, i => R(306, -48 + i * 20, 60, 1.6, '#5a8ea6')) + rep(4, i => R(320 + i * 13, -64, 1.6, 302, '#5a8ea6')) + (nt ? rep(12, i => R(308 + Math.floor(ac(i) * 4) * 13, -46 + i * 20, 11, 17, '#ffe9a8', 0, ' opacity=".85"')) : P('M306 120L366 40V80L306 160Z', '#ffffff', ' opacity=".22"'));
};

// ==== A ÁRVORE
const arvore = (V, y, h) => {
  if (!V || y < V.y) return ''; const X0 = 66, Y0 = 240, cort = V.c && y >= V.c, id = V.y;
  if (cort) return R(X0 - 9, Y0 - 13, 18, 14, '#7a5233', 2) + E(X0, Y0 - 13, 9, 3.2, '#d9b483') + E(X0, Y0 - 13, 5, 1.7, 'none', ' stroke="#a97c4c" stroke-width="1"') + (y >= 2020 ? L(`M${X0 + 5} ${Y0 - 13}q4 -8 2 -17`, '#6a8a3f', 1.8) + [[8, -22, 30], [1, -28, 200], [12, -30, -20], [6, -36, -80]].slice(0, V.b ? 4 : 3).map(a => G(E(4.5, 0, 5, 2.4, '#5fae4f'), `translate(${X0 + a[0]} ${Y0 + a[1]}) rotate(${a[2]})`)).join('') : '');
  const k = lim(0.1 + 1.28 * (1 - Math.exp(-(y - id) / 24)), 0.1, 1.32), v = '#4c9a56', d = mix(v, '#0f3a2a', 0.18), e = mix(v, '#fff6a0', 0.18), frut = V.m && k > 0.7 && h !== 'n' ? [[-30, -58], [-12, -46], [16, -50], [33, -62], [4, -66], [-20, -76]].map(q => E(q[0], q[1], 3.2, 4.2, '#f0a030') + E(q[0] - 1, q[1] - 1, 1.2, 1.6, '#f7cf6a')).join('') : '';
  if (k < 0.3) return L(`M${X0} ${Y0}q2 ${-26 * k * 2} 0 ${-50 * k * 1.7}`, '#7a5a34', 2) + rep(Math.ceil(k * 16), i => G(E(6, 0, 6, 2.6, i % 2 ? v : e), `translate(${X0} ${n1(Y0 - 10 - i * 50 * k / 3)}) rotate(${i % 2 ? 200 : -25})`));
  return G(P('M-8 0Q-4 -22 -8 -44L-26 -60L-22 -64L-3 -50L-1 -70H5L6 -50L24 -64L27 -59L10 -42Q5 -20 11 0Z', '#7a5233') + `<g class="kz-copa">${C(-28, -66, 23, d) + C(29, -68, 24, d) + C(0, -90, 32, v) + C(-19, -84, 20, v) + C(21, -86, 21, v) + C(-8, -100, 17, e) + C(12, -74, 15, mix(v, '#fff6a0', 0.08)) + frut}</g>`, `translate(${X0} ${Y0}) scale(${n1(k * 100) / 100})`) + (V.bal && k > 0.75 && y < 1965 || V.bal && y > 2006 ? L(`M${X0 + 26} ${n1(Y0 - 60 * k)}V${Y0 - 13}M${X0 + 38} ${n1(Y0 - 62 * k)}V${Y0 - 13}`, '#d9c39a', 1.2) + R(X0 + 23, Y0 - 14, 18, 3.4, '#a8683a', 1) : '');
};

// ==== A RUA
const CARRO = { a: ['#3c4152', 'M-30 0V-10Q-28 -16 -18 -16L-14 -30H12L16 -16Q30 -16 30 -8V0Z', 'M-10 -27H-1V-17H-13ZM2 -27H10L13 -17H2Z', 7.5], b: ['#8fc0b4', 'M-28 0V-8Q-26 -15 -18 -16Q-12 -31 2 -31Q16 -30 20 -16Q28 -14 29 -6V0Z', 'M-12 -17Q-8 -27 0 -27V-17ZM3 -27Q12 -26 15 -17H3Z', 6.8], c: ['#d9b48a', 'M-32 0V-13H-16L-9 -28H14L20 -14H32V0Z', 'M-11 -15L-6 -25H1V-15ZM4 -25H12L16 -15H4Z', 6.6], d: ['#c23f3a', 'M-30 0V-10Q-28 -15 -19 -16L-8 -29H14Q22 -28 24 -15Q30 -13 30 -6V0Z', 'M-14 -16L-6 -26H2V-16ZM5 -26H13Q18 -25 19 -16H5Z', 6.8], e: ['#f1f3f5', 'M-31 0V-14Q-29 -19 -20 -20L-11 -33H16Q24 -32 26 -18Q31 -16 31 -8V0Z', 'M-15 -20L-8 -30H2V-20ZM5 -30H15Q20 -29 21 -20H5Z', 7.6] };
const carro = (y, x, b) => { if (y < 1942) return G(E(0, 1, 30, 3, '#000', ' opacity=".18"') + R(-24, -26, 40, 13, '#a8683a', 1) + L('M-24 -20H16M16 -16L38 -10', '#7a4a28', 2) + [-14, 8].map(q => C(q, -9, 9, 'none', ' stroke="#5a3a24" stroke-width="2.6"') + L(`M${q - 8} -9h16M${q} -17v16`, '#5a3a24', 1.4)).join(''), `translate(${x} ${b})`); const [c, f, v, r] = CARRO[y < 1960 ? 'a' : y < 1980 ? 'b' : y < 1997 ? 'c' : y < 2015 ? 'd' : 'e']; return G(E(0, 4, 34, 3.4, '#000', ' opacity=".2"') + P(f, c) + P(v, '#cfe4ee') + R(-31, -8, 5, 3.4, '#fff2b0', 1) + [-17, 17].map(q => C(q, 0, r, '#23232c') + C(q, 0, r * 0.45, '#b9c0c9')).join(''), `translate(${x} ${b})`); };
const rua = y => {
  if (y < 1949) return R(0, 238, 360, 62, '#cfa873') + R(0, 238, 360, 9, '#9dbd68') + rep(9, i => E(20 + i * 42, 262 + (i % 3) * 13, 9 + ac(i) * 9, 2, '#b98f5a')) + rep(12, i => L(`M${8 + i * 31} 249l-3 -6M${8 + i * 31} 249l1 -7M${8 + i * 31} 249l4 -5`, '#7da04e', 1.6)) + L('M0 268Q180 260 360 270M0 288Q180 280 360 290', '#b98f5a', 3, ' opacity=".6"');
  const cal = R(0, 238, 360, 31, '#d6d0c2') + (y < 1972 ? '' : `<path d="${rep(13, i => `M${i * 30} 256q7.5 -9 15 0t15 0`)}" fill="none" stroke="#8a8580" stroke-width="2.4"/>`);
  return cal + (y < 1972 ? R(0, 269, 360, 31, '#9a948c') + rep(3, j => `<path d="${rep(19, i => `M${i * 20 - (j % 2) * 10} ${279 + j * 10}q10 -9 20 0`)}" fill="none" stroke="#7d776f" stroke-width="1.4"/>`) : R(0, 269, 360, 31, '#50535f') + R(0, 268, 360, 3, '#b9b4a8') + L('M6 297H360', '#f0e6b0', 2.4, ' stroke-dasharray="22 16"') + (y >= 2012 ? R(0, 272, 360, 9, '#b0463c', 0, ' opacity=".8"') : ''));
};
const poste = (y, nt) => {
  if (y < 1939) return ''; const c = y < 1972 ? '#7a5a3c' : '#a5a49e', X = 298, nf = y < 1955 ? 1 : y < 1975 ? 2 : y < 1994 ? 4 : y < 2008 ? 6 : 9; let f = ''; for (let i = 0; i < nf; i++) { const a = 84 + i * 3.4; f += `M${X} ${n1(a)}Q${150 - i * 5} ${n1(a + 5 + i * 2.2)} -4 ${n1(a - 8 + ac(i) * 7)}M${X} ${n1(a)}Q340 ${n1(a + 5)} 364 ${n1(a - 2 + ac(i + 9) * 5)}`; }
  return L(f + `M${X} 90Q272 128 250 156`, '#2b2a35', 0.9, ' opacity=".75"') + R(X - 3, 78, 6, 174, c) + R(X - 15, 84, 30, 4, c) + (nf > 5 ? C(X + 3, 100, 6, 'none', ' stroke="#2b2a35" stroke-width="1.6"') + R(X - 9, 96, 9, 13, '#5a5f6a', 1) : '') + L(`M${X} 118q-3 -10 -20 -9`, c, 3) + E(X - 22, 110, 7, 3.2, nt ? '#fff2b8' : '#d9dde2');
};

// ==== A CASA
const flor = (x, y, i) => C(x, y, 2.6, ['#e8485a', '#f7c948', '#f79ac0', '#ffffff', '#b06ad0'][i % 5]) + C(x, y, 0.9, '#8a5a1a');
const placa = (t, y, z = 8.4) => { const w = t.length * z * 0.68 + 12; return R(180 - w / 2, y, w, 13, '#fbf3df', 2, ' stroke="#5a3a24" stroke-width="1.4"') + T(t, 180, y + 9.8, z, { c: '#5a2a1a', b: 800 }); };
const TRINCA = ['M112 176l7 6l-3 7l8 8', 'M248 172l-8 9l4 6l-9 9l2 8', 'M160 238l-5 -12l5 -7l-4 -9', 'M118 238l3 -10l-4 -6l6 -9', 'M200 178l5 -9l-2 -6', 'M240 238l-6 -9l5 -9l-5 -6'], REB = [[115, 214, 15, 13], [226, 164, 18, 12], [196, 224, 16, 11], [120, 166, 13, 10]], TEL = [[132, 146], [226, 142], [160, 126], [206, 130], [118, 156], [240, 154]];
A.fam = (D, y) => { let k = 0; D.f.forEach((f, i) => { if (y >= f.y0) k = i; }); return k; };
const casa = (D, y, o) => {
  const k = A.fam(D, y), F = D.f[k], vazia = y > F.y1 || o.z === 'vazia', h = o.h, nt = h === 'n', p = D.p, q = vazia ? 0 : D.q, seg = D.s, id = 'kz' + (++uid);
  const gasta = lim((y - F.y0) / 17, 0, 1) * (q > 6 ? 0.2 : 0.4) + lim(6 - p, 0, 6) * 0.05, par = mix(F.cor[0], '#a3957f', gasta), mol = mix(F.cor[1], '#8a8070', gasta * 0.6), por = D.pn && y >= D.pn ? '#4f9a8f' : mix(F.cor[2], '#6a5a4a', gasta * 0.5), som = mix(par, '#3a2a30', 0.18), sag = lim(7 - p, 0, 7) * 1.5, tc = mix(y < 1950 ? '#c8643c' : y < 1985 ? '#b5573a' : '#a04a38', '#6a5a50', lim(gasta, 0, 0.5)), te = mix(tc, '#2a1018', 0.22);
  const acesa = o.apaga ? 0 : o.luz || ((nt || h === 'c') && !vazia), vid = acesa ? '#ffe49a' : nt ? '#2b3560' : '#a9cfdc', fech = vazia || o.olho === 'f'; let s = '';
  if (y < 1968) s += R(220, 112, 13, 30, '#a9583e') + R(218, 109, 17, 5, '#8a4430') + (o.mini || vazia ? '' : `<g class="kz-fum">${C(228, 100, 5, '#ffffff', ' opacity=".55"') + C(233, 90, 7, '#ffffff', ' opacity=".4"') + C(230, 78, 9, '#ffffff', ' opacity=".25"')}</g>`);
  // paredes e o que o tempo faz nelas
  s += R(112, 158, 136, 80, par) + P('M112 160L180 110L248 160Z', par) + R(112, 230, 136, 8, som) + `<clipPath id="${id}"><path d="M112 238V160L180 110L248 160V238Z"/></clipPath>`;
  let m = R(112, 158, 136, 6, som, 0, ' opacity=".45"'); REB.slice(0, lim(6 - p, 0, 4)).forEach(([x, a, w, z]) => { m += P(`M${x} ${a}q${w / 2} -5 ${w} 1l2 ${z - 3}q-${w / 2} 6 -${w + 2} 1z`, '#b4694a') + L(`M${x + 2} ${a + z / 2}h${w - 2}M${x + w / 2} ${a + 1}v${z / 2 - 1}`, '#d9a184', 1); });
  m += TRINCA.slice(0, lim(8 - p, 0, 6)).map(t => L(t, mix(par, '#2a1a1a', 0.55), 1.3)).join('');
  // a hera cresce com os segredos
  const hr = lim(seg - 1, 0, 9) * 8.6; if (hr > 0) { const f = (x0, d, a) => rep(Math.round(a / 4.4), i => { const t = i * 4.4, x = x0 + d * (2 + ac(i + x0) * 8 * (1 - t / 170)); return C(x, 238 - t, 3 + ac(i * 3 + x0) * 2.6, ['#4f8a4c', '#3f7544', '#66a052'][i % 3]); }); m += f(112, 1, hr) + f(248, -1, hr * 0.7); }
  s += `<g clip-path="url(#${id})">${m}</g>`;
  // sótão: com muito segredo, a luz acende sozinha
  const so = !o.apaga && !vazia && seg > 4; s += C(180, 140, 11, mol) + C(180, 140, 8.4, so || acesa && nt ? '#ffd772' : nt ? '#2b3560' : '#7f9fae') + (seg > 7 && !o.mini ? `<g class="kz-olho">${C(177, 140, 1.5, '#2a1a24') + C(183, 140, 1.5, '#2a1a24')}</g>` : '') + (seg > 7 ? '' : L('M180 132V148M172 140H188', mol, 1.6));
  // respiro do porão: um brilho por coisa escondida
  s += R(214, 228, 24, 7.4, '#2a2028', 1.4) + rep(Math.min(6, D.n || 0), i => `<g${o.mini ? '' : ` class="kz-bri" style="animation-delay:${i * 0.4}s"`}>${C(217.4 + i * 3.8, 231.7, 1.5, '#ffd34a')}</g>`) + L('M220 228v7.4M226 228v7.4M232 228v7.4', mol, 1);
  // janelas, que são os olhos
  [[124, 0], [206, 1]].forEach(([x, i]) => {
    const f = fech || (o.olho === 'p' && i === 1), cort = ['#e8a0a8', '#fbf3df', '#a9c98a', '#f2c26a', '#9fb8e0'][k]; s += R(x - 2, 180, 34, 34, mol, 1.5) + R(x, 182, 30, 30, vid) + (acesa || !nt ? '' : '') + (q > 1 && !f ? P(`M${x} 182h11q-1 14 -9 22h-2zM${x + 30} 182h-11q1 14 9 22h2z`, cort, ' opacity=".92"') : '') + (f ? '' : L(`M${x + 15} 182v30M${x} 196h30`, mol, 2)) + (!acesa && !nt && !f ? P(`M${x + 3} 194l8 -10h5l-12 15z`, '#fff', ' opacity=".4"') : '');
    s += f ? R(x, 182, 15, 30, por) + R(x + 15.6, 182, 14.4, 30, por) + rep(6, j => L(`M${x + 2} ${186 + j * 4.6}h11M${x + 17.6} ${186 + j * 4.6}h10.4`, mix(por, '#ffffff', 0.28), 1.1)) : y < 1984 || y > 2002 ? R(x - 12, 180, 10, 34, por, 1) + R(x + 32, 180, 10, 34, por, 1) + L(rep(6, j => `M${x - 10.4} ${185 + j * 5}h6.8M${x + 33.6} ${185 + j * 5}h6.8`), mix(por, '#ffffff', 0.28), 1) : '';
    if (y >= 1984 && y < 2003) s += L(rep(6, j => `M${x + 1 + j * 5.6} 180v34`) + `M${x - 1} 190h32M${x - 1} 204h32`, '#3c4250', 1.4);
    if (q > 2) s += R(x - 1, 212, 32, 6, '#8a5230', 1) + rep(q > 5 ? 7 : 4, j => C(x + 3 + j * (q > 5 ? 4.2 : 8), 211, 3, '#4f9a50')) + rep(q > 5 ? 7 : 4, j => flor(x + 3 + j * (q > 5 ? 4.2 : 8), 209 - (j % 2) * 2.4, j + k));
  });
  // porta
  s += R(164, 184, 32, 54, mol, 1.5) + (o.porta ? R(167, 187, 26, 51, '#3a2430') + (acesa || !nt ? R(167, 187, 26, 51, '#ffdf96', 0, ' opacity=".7"') : '') + P('M167 187L158 191V243L167 238Z', por) : R(167, 187, 26, 51, por) + R(170, 191, 20, 17, mix(por, '#ffffff', 0.16), 1) + R(170, 212, 20, 20, mix(por, '#000000', 0.14), 1) + C(189, 212, 1.7, '#f2c23a')) + P('M158 238h44l4 5h-52z', '#c9bca4') + P('M154 243h52l4 5h-60z', '#b3a68e');
  if (y >= 1950) s += R(200, 188, 11, 8, '#2f5a9a', 1) + T('61', 205.5, 194.6, 6.4, { c: '#fff' }); if (y >= 1939) s += R(178.6, 176, 3, 4, '#4a4450') + C(180, 181.4, 2.6, acesa || (nt && !o.apaga && !vazia) ? '#fff3b4' : '#cfd5dc'); if (q > 3) s += R(168, 238, 24, 2.6, '#b0463c', 1);
  // telhado: vai cedendo no meio
  const ab = `M96 166Q138 ${n1(138 + sag)} 180 102Q222 ${n1(138 + sag)} 264 166L258 172Q220 ${n1(147 + sag)} 180 112Q140 ${n1(147 + sag)} 102 172Z`; s += P(ab, tc) + L(`M99 169Q139 ${n1(142.6 + sag)} 180 107Q221 ${n1(142.6 + sag)} 261 169`, te, 1.3) + rep(9, i => { const t = i / 9 + 0.05, x = 96 + 84 * t, yy = 166 - 64 * t + sag * 0.9 * Math.sin(Math.PI * t); return L(`M${n1(x)} ${n1(yy)}l3 5.6M${n1(360 - x)} ${n1(yy)}l-3 5.6`, te, 1.2); });
  s += TEL.slice(0, lim(7 - p, 0, 6)).map(([x, a]) => P(`M${x - 5} ${a + sag * 0.7}l6 -5l5 5l-6 5z`, '#3a2028')).join('');
  if (D.and && y >= D.and) s += rep(lim(Math.round((y - D.and) / 9) + 1, 1, 8), i => { const a = i % 2 ? 1 : -1, t = 0.1 + Math.floor(i / 2) * 0.13, x = 180 + a * (78 - 84 * t), b = 172 - 60 * t + sag * 0.7; return E(x, b, 4.2, 3.2, '#8a6242') + C(x, b - 0.4, 1.4, '#2a1a18'); }) + (o.mini || nt || h === 'c' ? '' : `<g class="kz-and">${rep(lim(Math.round((y - D.and) / 14) + 2, 2, 7), i => L(`M${120 + i * 19} ${66 + (i * 17) % 28}q4 -5 7 0q3 -5 7 0`, '#2b2a45', 1.7))}</g>`);
  if (y >= 1962 && y < 2012) s += L('M222 140V92M210 96H234M213 102H231M216 108H228', '#5a6070', 1.7); if (y >= 1995 && y < 2020) s += G(L('M0 0V-9', '#7a808c', 2) + E(0, -13, 8, 6.4, '#e6e9ec') + L('M0 -13l6 -6', '#7a808c', 1.3), 'translate(136 140) rotate(-18)'); if (y >= 2021) s += P('M206 121L246 150L240 156L201 128Z', '#26406a') + L('M213 126l-6 7M222 133l-6 7M231 139l-6 7M204 125L243 153', '#7fa0d0', 1);
  if (y >= 2005) s += R(200, 218, 12, 8, '#eef0f1', 1) + L('M202 221h8M202 223.4h8', '#a9b0b8', 1);
  if (F.placa && !vazia && !o.z) s += placa(F.placa, 163, F.placa.length > 9 ? 6.6 : 8.4); if (o.nome) s += placa(o.nome, 162);
  // puxadinho: tijolo à mostra, laje esperando
  if (D.pux && y >= D.pux) { const rb = y >= 1996, c = rb ? mix(par, '#b9b2a6', 0.5) : '#c06a48'; s = R(246, 180, 44, 58, c) + (rb ? '' : rep(9, i => L(`M247 ${186 + i * 6}H289`, '#dba488', 1) + L(`M${252 + (i % 2) * 5} ${180 + i * 6}v6M${264 + (i % 2) * 5} ${180 + i * 6}v6M${276 + (i % 2) * 5} ${180 + i * 6}v6`, '#dba488', 0.9))) + R(258, 194, 20, 17, vid) + L('M268 194v17', '#6a4a3a', 1.6) + R(243, 175, 50, 6, '#aaa49a') + L('M250 175v-11M258 175v-9M284 175v-12M289 175v-9', '#7a5a4a', 1.4) + R(262, 156, 19, 19, '#3f86c4', 3) + E(271.5, 156, 10, 3, '#5fa3dc') + s; }
  if (D.gato && y >= D.gato) s += G(P('M-7 0Q-9 -11 -2 -12Q-3 -20 3 -20L4 -23L7 -20Q11 -18 9 -12Q12 -4 9 0Z', '#3a3340') + L('M-6 -1q-9 1 -8 -7', '#3a3340', 2.4) + C(5, -16, 0.9, '#f2d24a') + C(8, -16, 0.9, '#f2d24a'), 'translate(150 128)');
  if (q > 8) s += L('M100 171Q180 190 260 171', '#5a4a40', 1) + rep(9, i => { const t = (i + 0.5) / 9; return `<g${o.mini ? '' : ` class="kz-bri" style="animation-delay:${(i % 3) * 0.5}s"`}>${C(100 + 160 * t, 173 + 38 * t * (1 - t), 2.3, ['#ffd34a', '#ff8a6a', '#8ad0f0'][i % 3])}</g>`; });
  const pr = lim(5 - p, 0, 5) * 0.5; return pr ? `<g transform="rotate(${-pr} 112 238)">${s}</g>` : s;
};
const frente = (D, y, q, vazia) => {
  const dir = D.pux && y >= D.pux ? 294 : 274; let s = '';
  if (vazia) s += rep(26, i => { const x = 92 + i * 7.4; return x > 156 && x < 204 ? '' : L(`M${n1(x)} 241l${i % 2 ? -3 : 3} -${9 + Math.floor(ac(i) * 13)}`, i % 3 ? '#7f9f4a' : '#a5b45a', 2); }) + L('M142 246V214', '#7a5a3c', 3) + R(120, 200, 44, 17, '#fbf7ea', 1, ' stroke="#c0392b" stroke-width="1.6"') + T('VENDE-SE', 142, 211.4, 8, { c: '#c0392b', b: 800 });
  else if (q > 4) s += [[96, 158], [204, dir - 4]].map(([a, b]) => rep(Math.floor((b - a) / 9), i => C(a + 4 + i * 9, 238, 5, i % 2 ? '#4f9a50' : '#5dab57') + flor(a + 4 + i * 9, 233.4 - (i % 3), i))).join('');
  if (y < 1966) s += [[86, 156], [204, 274]].map(([a, b]) => L(`M${a} 232H${b}M${a} 239H${b}`, '#e9dcc0', 1.8) + rep(Math.floor((b - a) / 8) + 1, i => P(`M${a + i * 8 - 1.8} 244V229l1.8 -3l1.8 3V244Z`, '#f3e8d0'))).join('');
  else { const c = y < 1984 ? '#d9cdb4' : '#cfc6b8'; s += [[84, 154], [206, dir]].map(([a, b]) => R(a, 232, b - a, 13, c) + R(a - 1, 230, b - a + 2, 3.4, mix(c, '#ffffff', 0.4)) + (y >= 1984 && y < 2016 ? L(rep(Math.floor((b - a) / 6) + 1, i => `M${a + i * 6} 230V214`) + `M${a} 215H${b}`, '#3c4250', 1.5) : '')).join(''); }
  if (q > 7) s += G(R(-14, -9, 28, 3, '#a8683a', 1) + R(-14, -16, 28, 3, '#a8683a', 1) + L('M-11 -6v7M11 -6v7M-11 -16v8M11 -16v8', '#5a3a24', 2), 'translate(226 247)');
  return s;
};
const LUZ = '#ffe9a0', luzes = (D, y, o) => { if (o.h !== 'n' && o.h !== 'c') return ''; const vz = y > D.f[A.fam(D, y)].y1; let s = ''; if (!o.apaga && !vz) s += [124, 206].map(x => o.olho === 'f' ? '' : R(x, 182, 30, 30, '#ffe49a', 0, ' opacity=".55"')).join('') + C(180, 182, 4, '#fff8d8') + P('M168 238H192L214 292H146Z', LUZ, ' opacity=".13"') + (D.s > 4 ? C(180, 140, 16, LUZ, ' opacity=".3"') : ''); if (y >= 1939 && !o.apaga) s += P('M270 112H282L312 292H240Z', LUZ, ' opacity=".14"') + E(276, 110, 7, 3.2, '#fff6cc'); return s; };
const chuva = () => `<g class="kz-chu"><path d="${rep(2, j => rep(38, i => `M${n1(ac(i) * 380)} ${n1(-64 + ac(i + 50) * 364 - j * 364)}l-4 15`))}" stroke="#dcebf5" stroke-width="1.4" stroke-linecap="round" opacity=".5"/></g>`;

// ==== GENTE NA CALÇADA
const alt = a => (a < 3 ? 10 : a < 7 ? 12.5 : a < 11 ? 14 : a < 15 ? 16 : 18);
A.gente = (l, o = {}) => {
  const n = l.length; if (!n) return ''; const pos = n === 1 ? [226] : n === 2 ? [132, 230] : n === 3 ? [104, 142, 232] : l.map((_, i) => 44 + i * (276 / (n - 1)));
  return l.map((p, i) => { const t = alt(p.age), x = pos[i], b = n > 3 ? 272 + (i % 2) * 9 : 267; return p.L && p.age < 3 ? AT.trouxa({ p }, x, b - 32, 17, { m: 'feliz' }) : E(x, b, t * 0.9, 2.6, '#000', ' opacity=".2"') + AT.ator({ p }, x, b - t * 2.94, t, { pe: true, m: p.m || o.m || 'feliz', b: p.b || 'solto' }); }).join('');
};
const cao = x => G(E(0, 1, 13, 2.4, '#000', ' opacity=".18"') + P('M-9 0Q-11 -13 -2 -14Q-1 -23 7 -22Q15 -21 14 -14Q9 -10 8 0Z', '#c98a4a') + L('M-8 -3q-8 -2 -7 -9', '#c98a4a', 3) + P('M1 -22q-6 1 -4 9q4 0 5 -7z', '#8a5a2c') + C(9, -17, 1.2, '#1a1420') + E(14, -14, 1.8, 1.4, '#1a1420'), `translate(${x} 265)`);

A.fachada = (D, y, o = {}) => {
  const h = o.h || 'd', nt = h === 'n', vz = y > D.f[A.fam(D, y)].y1, z = o.z;
  let s = ceu(h, o.mini); const campo = z === 'viagem';
  if (campo) s += P('M0 176Q80 96 170 160T360 130V260H0Z', '#7fae86') + P('M0 206Q110 156 220 200T360 184V260H0Z', '#6fa368') + rep(5, i => G(C(0, -9, 8, '#4c8a50') + R(-1.4, -4, 2.8, 9, '#7a4f2c'), `translate(${20 + i * 82} ${184 + (i % 2) * 14})`)) + R(0, 236, 360, 64, '#8fbf62') + P('M168 238H194Q200 270 260 300H150Q176 270 168 238Z', '#d9b880'); else s += fundo(y, h) + (z === 'teimosa' ? '' : vizE(y, nt) + vizD(y, nt));
  if (z === 'teimosa') s += R(0, -64, 360, 302, '#c5ccd4') + rep(10, j => rep(9, i => { const x = 8 + i * 40, a = -56 + j * 30; return x > 60 && x < 292 && a > 60 ? '' : R(x, a, 24, 17, nt && ac(i * 7 + j) < 0.6 ? '#ffe49a' : nt ? '#4a5a78' : '#8fb4cc', 1) + R(x - 2, a + 17, 28, 4, '#a4aeb9'); })) + P('M68 238V84H296V238Z', '#97a2ae') + P('M74 238V90H290V238Z', nt ? '#26305a' : '#dfeaf0');
  if (!campo) s += rua(y);
  s += `<g class="kz-eu">${casa(D, y, o)}</g>` + frente(D, y, D.q, vz) + (z === 'teimosa' ? '' : arvore(D.arv, y, h)); if (!campo && z !== 'teimosa') s += poste(y, nt); if (!campo && !(o.gente && o.gente.length > 3)) s += carro(y, 322, 289);
  if (z === 'viagem') s += G(E(0, 5, 60, 4, '#000', ' opacity=".2"') + R(-52, -44, 74, 40, '#e9dcc0', 2) + rep(4, i => L(`M-50 ${-37 + i * 9}H20`, '#b98f5a', 3)) + P('M24 -4V-36H42L52 -20V-4Z', '#d9483a') + P('M29 -31H40L47 -20H29Z', '#cfe4ee') + [-36, 4, 38].map(x => C(x, 0, 8, '#23232c') + C(x, 0, 3.4, '#b9c0c9')).join(''), 'translate(76 288) scale(.8)');
  if (D.cao && y >= D.cao[0] && y < D.cao[1] && !vz) s += cao(o.gente && o.gente.length > 1 ? 182 : 156);
  if (nt) s += R(0, -64, 360, 364, '#0e1540', 0, ` opacity="${o.apaga ? 0.62 : 0.36}"`); else if (h === 't') s += R(0, -64, 360, 364, '#ff8a3a', 0, ' opacity=".1"'); else if (h === 'c') s += R(0, -64, 360, 364, '#2a3a50', 0, ' opacity=".2"'); if (o.apaga && !nt) s += R(0, -64, 360, 364, '#1a1838', 0, ' opacity=".45"');
  s += luzes(D, y, o) + (h === 'c' ? chuva() : ''); if (o.gente) s += A.gente(o.gente, o);
  return s;
};

// ==== OS FINAIS QUE NÃO SÃO MAIS A FACHADA
A.final = (D, z, l, K) => {
  const y = 2026;
  if (z === 'demolida') { const q = l.map(p => Object.assign({ m: 'feliz' }, p)); return ceu('n') + fundo(y, 'n') + vizE(y, 1) + vizD(y, 1) + R(0, 236, 360, 64, '#8a6a50') + rep(16, i => R(20 + ac(i) * 310, 244 + ac(i + 20) * 46, 7 + ac(i + 5) * 8, 4, i % 3 ? '#b5684a' : '#d9cdb4', 1)) + arvore(D.arv, y, 'n') + R(0, -64, 360, 364, '#0e1540', 0, ' opacity=".42"') + `<g class="kz-cont">${L('M112 240V160M248 160V240M98 164L180 104L262 164M124 182h30v30h-30zM206 182h30v30h-30zM166 240V186h28v54', '#ffe9b0', 3.4, ' stroke-dasharray="8 6"')}</g>` + L('M20 120Q180 176 340 116', '#3a3040', 1.2) + rep(13, i => { const t = i / 12, x = 20 + 320 * t, b = 120 - 4 * t + 112 * t * (1 - t); return C(x, b + 3, 9, LUZ, ' opacity=".2"') + C(x, b + 3, 2.8, '#fff0b4'); }) + E(180, 262, 150, 40, LUZ, ' opacity=".16"') + A.gente(q); }
  if (z === 'batente') { const r = D.bt ? [[30, 1971], [41, 1973], [52, 1975], [62, 1977], [71, 1980], [80, 2026], [90, 2028]] : [[52, 2026], [62, 2027], [71, 2028], [80, 2029]], c = K && K.p; return R(0, 0, 360, 300, '#cfe0dc') + rep(14, i => R(i * 27, 0, 13, 236, '#c3d7d2')) + R(0, 232, 360, 68, '#b98a5a') + rep(4, i => L(`M0 ${244 + i * 15}H360`, '#a3774a', 1.4)) + R(24, 60, 76, 90, '#fff', 3) + gr('#8fc4e4', '#fbe3b4', '', 30, 66, 64, 78) + R(38, 92, 14, 52, '#7f94a8') + R(56, 80, 16, 64, '#93a6b8') + R(76, 102, 14, 42, '#7f94a8') + R(150, 28, 84, 206, '#efe3cb') + R(164, 42, 56, 192, '#cfe0dc') + rep(4, i => R(164 + 7 + i * 27 - 14, 42, i % 2 ? 0 : 13, 190, '#c3d7d2')) + L('M150 28V234M234 28V234M150 28H234M164 42V234M220 42V234M164 42H220', '#c9b48e', 1.8) + r.map(([a, n], i) => L(`M221 ${n1(234 - a * 1.7)}h${i % 2 ? 9 : 12}`, '#5a4a3a', 1.8) + T(String(n), 247, n1(237 - a * 1.7), 8, { c: '#5a4a3a', f: 'mao', a: 'start' })).join('') + E(206, 256, 20, 3, '#000', ' opacity=".16"') + (c ? AT.ator({ p: c }, 206, 158, 32, { pe: true, m: 'riso', b: 'solto' }) + L('M196 252l-3 5M216 252l3 5', '#e3a878', 3) : '') + G(P('M-20 -30H20L15 0H-15Z', '#b5562f') + P('M0 -28Q-34 -44 -28 -78Q-4 -62 0 -30Q4 -74 26 -84Q32 -52 2 -28Z', '#3f8a4e'), 'translate(318 246)'); }
  if (z === 'viagem') D = Object.assign({}, D, { arv: { y: 2022 } }); const nm = { pousada: 'POUSADA', biblioteca: 'BIBLIOTECA' }[z]; const D2 = Object.assign({}, D, { p: Math.max(D.p, z === 'pousada' || z === 'biblioteca' || z === 'tombada' ? 9 : 5), q: Math.max(D.q, z === 'comprada' || z === 'pousada' || z === 'biblioteca' ? 9 : 5), f: D.f.map((f, i) => (i === 4 ? Object.assign({}, f, { y0: 2020 }) : f)) });
  let s = A.fachada(D2, y, { h: { pousada: 'n', teimosa: 'n', comprada: 't', viagem: 'm', tombada: 'd', biblioteca: 'd' }[z] || 'd', z, nome: nm, luz: z !== 'tombada', porta: z === 'comprada' || z === 'biblioteca', gente: z === 'teimosa' || z === 'viagem' ? l.slice(0, 2) : l });
  if (z === 'tombada') s += R(214, 166, 26, 11, '#b98a3a', 1, ' stroke="#7a5a1a" stroke-width="1"') + L('M218 169.6h18M218 173h13', '#7a5a1a', 1.2); if (z === 'comprada') s += [[262, 272, 26, 20], [272, 256, 20, 16], [292, 276, 22, 16]].map(([x, a, w, b]) => R(x, a, w, b, '#c99a62', 1) + R(x + w / 2 - 2, a, 4, b, '#e3c08e')).join(''); return s;
};
A.svg = (s, vb = '0 0 360 300', c = '') => `<svg class="${c}" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${s}</svg>`;
})();
