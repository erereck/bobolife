/* BoboLife — Vida de caramelo: desenhos em SVG (o cachorro, a rua e a estátua). Motor em caramelo.js. */
'use strict';
(function () {
const B = window.B, VB = B && B.sys && B.sys.caramelo;
if (!VB) return;

// tons: p pelo · s sombra · l claro (peito, focinho)
const TOM = [
  { p: '#dc9d50', s: '#b97a34', l: '#f6d7a6' },
  { p: '#cf873a', s: '#a96a28', l: '#efc48a' },
  { p: '#e6b36c', s: '#c48f49', l: '#fbe6c4' },
  { p: '#b9793f', s: '#93592a', l: '#e2b483' }
];
const BRONZE = { p: '#a9783f', s: '#7c5427', l: '#c79a5c' };
const VERDE = { p: '#8d8a5a', s: '#6a6a45', l: '#b3ad78' };
const LENCO = ['#e8443a', '#14a39a', '#4d7cfe', '#8a4fc7', '#2f9e54'];
const NOZ = '#3b2a20';
VB.TONS = TOM.length;

// cor intermediária (focinho que embranquece)
const mix = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16)), A = h(a), Z = h(b); return '#' + A.map((v, i) => Math.round(v + (Z[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// o que o desenho precisa saber: { lk, v velhice 0..1, f filhote 0..1, g gordura -1..1, pose, bronze, cone, dorme }
const cores = o => {
  if (o.bronze) return Object.assign({ w: BRONZE.l, n: '#4d3417', e: '#4d3417' }, BRONZE);
  const t = TOM[(o.lk && o.lk.t | 0) % TOM.length], v = B.clamp(o.v || 0, 0, 1);
  return { p: t.p, s: t.s, l: mix(t.l, '#ffffff', v * 0.75), w: mix(t.p, '#f4efe8', v * 0.85), n: NOZ, e: NOZ };
};
const orelha = (tipo, C, lado) => {
  const g = lado ? 'transform="matrix(-1 0 0 1 120 0)"' : '';
  if (tipo === 1) return `<path ${g} d="M43 19 Q24 16 21 38 Q21 48 29 46 Q38 42 45 30Z" fill="${C.s}"/>`; // caída
  if (tipo === 2) return `<g ${g}><path d="M39 29 L33 11 Q35 5 41 8 L54 17Z" fill="${C.p}"/><path d="M33 11 Q25 13 25 23 Q32 25 41 17Z" fill="${C.s}"/></g>`; // dobrada
  return `<g ${g}><path d="M38 30 L32 5 Q33 1 37 3 L55 17Z" fill="${C.p}"/><path d="M41 24 L36.5 9 L49 18Z" fill="${C.s}" opacity=".55"/></g>`; // em pé
};
const cabeca = (o, C) => {
  const L = o.lk || {}, v = o.v || 0, e = L.e | 0; // orelhas: 0 as duas em pé · 1 as duas caídas · 2 dobradas · 3 uma de cada
  const eE = e === 3 ? 0 : e, eD = e === 3 ? 1 : e;
  let s = orelha(eE, C, 0) + orelha(eD, C, 1);
  s += `<ellipse cx="60" cy="36" rx="24" ry="20.5" fill="${C.p}"/><ellipse cx="60" cy="45" rx="19.5" ry="13.5" fill="${C.p}"/>`;
  if ((L.m | 0) === 1 && !o.bronze) s += `<path d="M62 16.5 Q84 17 84 36 Q82 45 72 43 Q63 38 62 16.5Z" fill="${C.s}" opacity=".75"/>`; // mancha no olho
  if ((L.m | 0) === 2) s += `<path d="M57.5 16 Q60 14 62.5 16 L64 36 L56 36Z" fill="${C.l}"/>`; // risca na testa
  if (v > 0.35 && !o.bronze) s += `<ellipse cx="60" cy="44" rx="${17 + v * 2}" ry="${12 + v}" fill="${C.w}" opacity="${(v * 0.9).toFixed(2)}"/>`;
  s += `<ellipse cx="60" cy="47.5" rx="12.5" ry="9.5" fill="${C.l}"/>`;
  s += `<path d="M53.5 41.5 Q60 37.5 66.5 41.5 Q65.5 47.6 60 48.2 Q54.5 47.6 53.5 41.5Z" fill="${C.n}"/><ellipse cx="57.6" cy="42" rx="1.8" ry="1" fill="#fff" opacity=".45"/>`;
  s += `<path d="M60 48 v2.6 M60 50.6 q-3.6 4 -7.6 1.2 M60 50.6 q3.6 4 7.6 1.2" stroke="${C.n}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
  if (o.lingua) s += `<path d="M56.8 52.6 q3.2 1.6 6.4 0 v5 q-3.2 4.6 -6.4 0z" fill="#ef7f86"/>`;
  if (o.dorme) s += `<path d="M44.5 35 q4.5 3.6 9 0 M66.5 35 q4.5 3.6 9 0" stroke="${C.e}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  else {
    const r = 3.3 + (o.f || 0) * 0.9;
    s += `<g fill="${C.e}"><circle cx="49.5" cy="35" r="${r}"/><circle cx="70.5" cy="35" r="${r}"/></g>`;
    if (!o.bronze) s += `<g fill="#fff"><circle cx="50.8" cy="33.7" r="1.1"/><circle cx="71.8" cy="33.7" r="1.1"/></g>`;
    if (v > 0.45) s += `<path d="M44.8 33.4 q4.6 -3.6 9.4 -.4 M65.8 33 q4.8 -3.2 9.4 .4" stroke="${C.p}" stroke-width="3.4" fill="none"/>`; // pálpebra pesada
    s += `<path d="M45.5 ${28 - (o.f ? 1 : 0)} q3.6 -2.6 7 -.8 M67.5 ${27.2 - (o.f ? 1 : 0)} q3.6 -1.8 7 .8" stroke="${v > 0.4 ? C.w : C.s}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }
  if (L.cic) s += `<path d="M71 22.5 l7.5 7 M73.2 27.4 l3.6 -3.4" stroke="${o.bronze ? C.s : '#8d4a35'}" stroke-width="1.7" stroke-linecap="round"/>`; // risco do galo
  if (o.chinelo) s += `<g transform="rotate(-9 60 54) translate(60 54) scale(1.18) translate(-60 -53)"><path d="M36 52 Q36 48.6 42 49 Q58 51 74 49 Q84 48.4 84 53 Q84 57.6 74 57 Q58 55.6 44 57 Q36 57.4 36 52Z" fill="${C.l}" stroke="${C.n}" stroke-width="1"/><path d="M44 50 Q50 41 57 50.4 M44 50 Q49 45 50.6 50.4" stroke="${C.n}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`;
  if (o.bronze) return s;
  if (o.cone) return s + `<path d="M36 62 L14 16 Q60 -6 106 16 L84 62 Q60 72 36 62Z" fill="#dff1fb" fill-opacity=".45" stroke="#a8cfe2" stroke-width="2"/>`;
  if (L.h === 'bone') s += `<path d="M37 22 Q40 7 60 7 Q80 7 83 22 Q60 15 37 22Z" fill="#e8443a"/><path d="M58 17 Q82 16 95 24 Q82 27 60 21Z" fill="#b8332b"/><circle cx="60" cy="8" r="2" fill="#b8332b"/>`;
  else if (L.h === 'capa') s += `<path d="M34 23 Q36 3 60 3 Q84 3 86 23 Q60 16 34 23Z" fill="#d9362c"/><path d="M29 24 Q60 13 91 24 Q92 28 88 28 Q60 19 32 28 Q28 28 29 24Z" fill="#a8261f"/><path d="M54 7 h12 v10 q-6 5 -12 0z" fill="#ffd23f"/>`;
  else if (L.h === 'ocul' && !o.dorme) s += `<path d="M36 32 H84" stroke="#1e1b2e" stroke-width="2.4"/><path d="M41 31 h16 v5 q-2 6 -8 6 q-7 0 -8 -7z M63 31 h16 v4 q-1 7 -8 7 q-6 0 -8 -6z" fill="#1e1b2e"/>`;
  else if (L.h === 'chap') s += `<path d="M42 14 v8 q18 6 36 0 v-8z" fill="#1e1b2e"/><path d="M60 1 L92 11 L60 21 L28 11Z" fill="#2c2942"/><path d="M60 11 L86 15 v11" stroke="#ffc83d" stroke-width="1.8" fill="none"/>`;
  return s;
};
const pescoco = (o, C) => { // coleira e o que vai pendurado
  const L = o.lk || {}; let s = '';
  if (o.bronze) return L.col != null ? `<path d="M43 57 Q60 67 77 57" stroke="${C.s}" stroke-width="4" fill="none" stroke-linecap="round"/>` : '';
  if (L.col != null) s += `<path d="M42.5 57 Q60 68 77.5 57" stroke="${LENCO[L.col % LENCO.length]}" stroke-width="5" fill="none" stroke-linecap="round"/>${L.n ? '' : '<circle cx="60" cy="66" r="3.6" fill="#ffd23f" stroke="#c99a00" stroke-width="1"/>'}`;
  if (L.n === 'lenco') s += `<path d="M41 56 Q60 67 79 56 L64 80 Q60 84 56 80Z" fill="${LENCO[(L.lc | 0) % LENCO.length]}"/><g stroke="#fff" stroke-width="1.2" opacity=".55" fill="none"><path d="M50 62 L62 78 M58 64 L66 74 M70 61 L58 78 M62 64 L54 73"/></g>`;
  else if (L.n === 'crac') s += `<path d="M49 60 L58 76 M71 60 L62 76" stroke="#4d7cfe" stroke-width="2"/><rect x="51" y="75" width="18" height="21" rx="2.5" fill="#fff" stroke="#c9cfdb" stroke-width="1"/><rect x="51" y="75" width="18" height="5" rx="2.5" fill="#4d7cfe"/><circle cx="60" cy="85" r="3" fill="${C.p}"/><path d="M54.5 91.5 h11" stroke="#9aa3b5" stroke-width="1.6"/>`;
  else if (L.n === 'med') s += `<path d="M54 63 L60 76 L66 63" stroke="#e8443a" stroke-width="3.4" fill="none"/><circle cx="60" cy="80" r="6.6" fill="#ffd23f" stroke="#c99a00" stroke-width="1.4"/><path d="M60 76.4 l1.1 2.3 2.5 .3 -1.8 1.8 .4 2.5 -2.2 -1.2 -2.2 1.2 .4 -2.5 -1.8 -1.8 2.5 -.3z" fill="#c99a00"/>`;
  else if (L.n === 'cach') s += `<path d="M39 55 Q60 71 81 55 L80 64 Q60 78 40 64Z" fill="#2f9e54"/><path d="M66 66 l3 24 h10 l-3 -28z" fill="#2f9e54"/><path d="M67.4 74 h10 M68.4 82 h10" stroke="#fff" stroke-width="3"/>`;
  return s;
};
const sentado = (o, C) => {
  const g = B.clamp(o.g || 0, -1, 1), k = 1 + g * 0.13, f = o.f || 0, L = o.lk || {};
  const meia = (L.m | 0) === 3 ? C.l : C.p;
  const corpo = `<path d="M84 101 q24 0 21 -24 q-2 -9 -9 -7" stroke="${C.p}" stroke-width="8.5" fill="none" stroke-linecap="round"${o.rabo ? ' class="vb-rabo"' : ''}/>`
    + `<g transform="translate(60 0) scale(${k.toFixed(3)} 1) translate(-60 0)"><path d="M60 50 C82 50 92 82 89 103 Q87 111 78 111 L42 111 Q33 111 31 103 C28 82 38 50 60 50Z" fill="${C.p}"/>`
    + `<path d="M36 82 Q26 104 38 110 M84 82 Q94 104 82 110" stroke="${C.s}" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>`
    + `<path d="M60 58 C73 58 75 82 69 93 Q60 99 51 93 C45 82 47 58 60 58Z" fill="${C.l}"/>${g < -0.45 ? `<path d="M38 76 q4 2 7 1 M37 83 q4 2 8 1 M82 76 q-4 2 -7 1 M83 83 q-4 2 -8 1" stroke="${C.s}" stroke-width="1.7" fill="none" stroke-linecap="round"/>` : ''}</g>`
    + `<path d="M46 82 h11.5 v24 q0 5 -5.8 5 q-5.7 0 -5.7 -5z M62.5 82 h11.5 v24 q0 5 -5.7 5 q-5.8 0 -5.8 -5z" fill="${C.p}"/><path d="M57.5 86 v20 M62.5 86 v20" stroke="${C.s}" stroke-width="1.4" opacity=".55"/>`
    + `<g fill="${meia}"><ellipse cx="51.5" cy="108.5" rx="7.4" ry="4.6"/><ellipse cx="68.5" cy="108.5" rx="7.4" ry="4.6"/></g><g fill="${C.p}"><ellipse cx="35.5" cy="109" rx="9" ry="4.6"/><ellipse cx="84.5" cy="109" rx="9" ry="4.6"/></g>`
    + `<path d="M49.5 107.6 v2.6 M53.5 107.6 v2.6 M66.5 107.6 v2.6 M70.5 107.6 v2.6" stroke="${C.s}" stroke-width="1.2" opacity=".7" stroke-linecap="round"/>`;
  const cab = pescoco(o, C) + cabeca(o, C);
  if (f > 0) return `<g transform="translate(60 111) scale(${(1 - 0.2 * f).toFixed(3)} ${(1 - 0.34 * f).toFixed(3)}) translate(-60 -111)">${corpo}</g><g transform="translate(60 ${(34 + 33 * f).toFixed(1)}) scale(${(1 - 0.02 * f).toFixed(3)}) translate(-60 -34)">${cab}</g>`;
  return corpo + `<g>${cab}</g>`;
};
// enrolado, dormindo (viewBox 0 0 160 96)
const deitado = (o, C) => {
  const L = o.lk || {}, v = o.v || 0;
  let s = `<ellipse cx="90" cy="88" rx="62" ry="6" fill="#000" opacity=".08"/>`
    + `<path d="M30 74 C32 42 70 28 104 34 C140 40 150 66 142 80 Q138 89 122 89 L46 89 Q30 88 30 74Z" fill="${C.p}"/>`
    + `<path d="M100 88 C96 66 118 54 134 62" stroke="${C.s}" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"/>`
    + `<path d="M139 78 Q118 98 78 86" stroke="${C.p}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M137 82 Q116 96 80 87" stroke="${C.s}" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/>`
    + `<ellipse cx="70" cy="86" rx="13" ry="5.4" fill="${(L.m | 0) === 3 ? C.l : C.p}"/>`;
  if (!o.bronze && L.col != null) s += `<path d="M58 52 Q66 66 60 82" stroke="${LENCO[L.col % LENCO.length]}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="42" cy="66" rx="24" ry="19" fill="${C.p}"/>`;
  if (v > 0.35 && !o.bronze) s += `<ellipse cx="33" cy="73" rx="17" ry="12" fill="${C.w}" opacity="${(v * 0.9).toFixed(2)}"/>`;
  s += `<ellipse cx="26" cy="76" rx="13" ry="9" fill="${C.l}"/><path d="M12.6 72 Q17 68 22 71 Q21.6 77 16.6 77.6 Q12.6 76.6 12.6 72Z" fill="${C.n}"/>`
    + `<path d="M17 79 q5 4 11 2" stroke="${C.n}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M30 63 q5 4 10 0" stroke="${C.e}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`
    + (((L.e | 0) === 0 || (L.e | 0) === 3) ? `<path d="M46 52 L52 32 Q56 30 58 34 L64 58Z" fill="${C.s}"/>` : `<path d="M44 52 Q58 40 68 54 Q72 72 62 74 Q52 66 44 52Z" fill="${C.s}"/>`);
  if (L.cic) s += `<path d="M30 55 l7 5 M32 60 l4 -5" stroke="${o.bronze ? C.s : '#8d4a35'}" stroke-width="1.6" stroke-linecap="round"/>`;
  return s;
};
// retrato e cena usam a mesma função; devolve só o miolo (viewBox 0 0 120 120, ou 160 96 deitado)
VB.dogG = o => { const C = cores(o); return o.pose === 'nap' ? deitado(o, C) : sentado(o, C); };
VB.dogSvg = (o, cls) => `<svg class="${cls || 'vb-dog'}" viewBox="${o.pose === 'nap' ? '0 0 160 96' : '0 -4 120 120'}" role="img" aria-label="${o.bronze ? 'Estátua de bronze do caramelo' : 'O caramelo'}">${VB.dogG(o)}</svg>`;

// ======================================================================
// CENÁRIO (viewBox 0 0 360 150; chão em y = 122)
// ======================================================================
const CEU = [['#8fd3f4', '#d8f1fb'], ['#f3d2a2', '#fbeed6'], ['#b9cfe0', '#e6eef4'], ['#a5dff0', '#e9f8ea']];
const arvore = (x, y, k, est) => { const c = [['#3f9b57', '#57b56e'], ['#d9822b', '#eba24a'], ['#6d8f6a', '#83a57f'], ['#f2b705', '#ffd23f']][est]; return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="-34" width="8" height="34" rx="3" fill="#8a5a36"/><circle cx="0" cy="-50" r="22" fill="${c[0]}"/><circle cx="-14" cy="-40" r="14" fill="${c[1]}"/><circle cx="13" cy="-42" r="15" fill="${c[1]}"/></g>`; };
const casinha = (x, w, h, c, t, p) => `<rect x="${x}" y="${122 - h}" width="${w}" height="${h}" fill="${c}"/><path d="M${x - 4} ${122 - h} L${x + w / 2} ${122 - h - 18} L${x + w + 4} ${122 - h}Z" fill="${t}"/><rect x="${x + w * 0.14}" y="${122 - h + 14}" width="${w * 0.26}" height="17" rx="2" fill="#fff8e6"/><path d="M${x + w * 0.27} ${122 - h + 14} v17" stroke="${t}" stroke-width="1.5"/><rect x="${x + w * 0.58}" y="${122 - 33}" width="${w * 0.26}" height="33" rx="2" fill="${p}"/>`;
const poste = x => `<path d="M${x} 122 V26" stroke="#7b7487" stroke-width="5" stroke-linecap="round"/><path d="M${x - 14} 34 h28" stroke="#7b7487" stroke-width="3" stroke-linecap="round"/><path d="M${x + 12} 34 Q${x + 90} 54 ${x + 190} 30 M${x - 12} 34 Q${x - 80} 52 ${x - 170} 32" stroke="#5c566b" stroke-width="1.3" fill="none"/>`;
const chao = (a, b) => `<rect y="122" width="360" height="28" fill="${a}"/><rect y="122" width="360" height="5" fill="${b}"/>`;
const LUG = {
  rua: e => casinha(8, 70, 58, '#ffb3a0', '#c9523f', '#7a4b3a') + `<rect x="88" y="52" width="104" height="70" fill="#fff1cf"/><path d="M84 52 h112 l-6 18 h-100z" fill="#e8443a"/><path d="M102 52 l-3 18 M120 52 l-2 18 M140 52 v18 M160 52 l2 18 M178 52 l3 18" stroke="#fff" stroke-width="7"/><rect x="96" y="80" width="54" height="28" rx="3" fill="#cfeaf2"/><g fill="#c98a45"><ellipse cx="108" cy="102" rx="8" ry="4"/><ellipse cx="124" cy="102" rx="8" ry="4"/><ellipse cx="139" cy="102" rx="7" ry="4"/></g><rect x="158" y="78" width="26" height="44" rx="2" fill="#a9633a"/>` + casinha(204, 62, 50, '#a8dcc8', '#3c8f78', '#2c6a59') + `<rect x="276" y="76" width="90" height="46" fill="#e5dcc9"/><rect x="272" y="71" width="94" height="8" rx="2" fill="#c9bda3"/>` + poste(200) + chao('#b7b2c2', '#d8d4e3') + '<path d="M0 141 H360" stroke="#fff" stroke-width="3" stroke-dasharray="22 16" opacity=".7"/>',
  familia: e => `<rect y="66" width="360" height="56" fill="#efe3cc"/><rect y="62" width="360" height="8" fill="#d3c2a0"/>` + `<rect x="14" y="34" width="112" height="88" fill="#ffd9a8"/><path d="M4 36 L70 6 L136 36Z" fill="#c9523f"/><rect x="28" y="52" width="32" height="26" rx="3" fill="#cfeaf2"/><path d="M44 52 v26 M28 65 h32" stroke="#fff" stroke-width="3"/><rect x="80" y="64" width="32" height="58" rx="2" fill="#8a5a36"/><circle cx="105" cy="94" r="2.4" fill="#ffd23f"/>` + `<path d="M176 60 H310" stroke="#9a94a8" stroke-width="1.6"/><path d="M190 60 h20 v26 h-20z" fill="#4d7cfe"/><path d="M222 60 h14 v18 h-14z" fill="#ffc83d"/><path d="M248 60 h26 v30 h-26z" fill="#ff8f86"/><path d="M286 60 h12 v14 h-12z" fill="#fff"/>` + arvore(332, 122, 0.95, e) + chao('#7fbf6a', '#95d07f'),
  posto: e => `<rect x="236" y="62" width="112" height="60" fill="#fff1cf"/><rect x="236" y="62" width="112" height="12" fill="#e8443a"/><rect x="246" y="84" width="44" height="26" rx="2" fill="#cfeaf2"/><rect x="302" y="80" width="30" height="42" rx="2" fill="#5b8aa8"/>` + `<rect x="18" y="28" width="196" height="16" rx="3" fill="#ffc83d"/><rect x="18" y="38" width="196" height="6" fill="#e8443a"/><path d="M42 44 V122 M190 44 V122" stroke="#d8d4e3" stroke-width="8"/>` + [70, 112, 154].map((x, i) => `<rect x="${x - 11}" y="78" width="24" height="44" rx="3" fill="${i === 2 ? '#14a39a' : '#e8443a'}"/><rect x="${x - 7}" y="83" width="16" height="11" rx="1.5" fill="#dff1fb"/><text x="${x + 1}" y="110" font-size="12" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">${i + 1}</text><path d="M${x + 13} 88 q9 2 7 16 q-1 8 -7 8" stroke="#3a3548" stroke-width="2.4" fill="none"/>`).join('') + chao('#a9a5b6', '#c9c5d6'),
  facul: e => `<rect x="34" y="40" width="292" height="82" fill="#e9e2f3"/><rect x="34" y="34" width="292" height="10" fill="#8a7bb0"/>` + [56, 96, 226, 266, 306].map(x => `<rect x="${x - 10}" y="54" width="22" height="18" rx="2" fill="#bcd9ee"/><rect x="${x - 10}" y="82" width="22" height="18" rx="2" fill="#bcd9ee"/>`).join('') + `<path d="M132 44 L180 14 L212 44Z" fill="#8a7bb0"/><path d="M144 44 V122 M164 44 V122 M184 44 V122 M200 44 V122" stroke="#fff" stroke-width="8"/><rect x="150" y="80" width="46" height="42" fill="#6a5a90"/>` + arvore(24, 122, 0.9, e) + arvore(342, 122, 0.8, e) + chao('#7fbf6a', '#95d07f'),
  estadio: e => `<path d="M0 60 Q180 18 360 60 V104 H0Z" fill="#b7b2c2"/>` + [70, 82, 94].map((y, j) => `<g fill="${['#e8443a', '#ffc83d', '#4d7cfe'][j]}">${Array.from({ length: 24 }, (_, i) => `<circle cx="${8 + i * 15 + j * 5}" cy="${y}" r="3.6"${(i * 7 + j * 3) % 5 === 0 ? ' fill="#fff"' : ''}/>`).join('')}</g>`).join('') + `<path d="M22 60 V12 M338 60 V12" stroke="#7b7487" stroke-width="4"/><g fill="#fff8d6"><rect x="10" y="6" width="24" height="11" rx="2"/><rect x="326" y="6" width="24" height="11" rx="2"/></g><rect y="104" width="360" height="46" fill="#4fae5c"/><path d="M0 122 h60 v28 h-60z M120 122 h60 v28 h-60z M240 122 h60 v28 h-60z" fill="#5cbd69"/><path d="M0 122 H360" stroke="#fff" stroke-width="2.4"/><path d="M262 122 V80 H336 V122" stroke="#fff" stroke-width="4" fill="none"/><path d="M270 84 v38 M282 84 v38 M294 84 v38 M306 84 v38 M318 84 v38 M264 94 h70 M264 106 h70" stroke="#fff" stroke-width=".8" opacity=".8"/>`,
  bombeiro: e => `<rect x="10" y="30" width="232" height="92" fill="#f4d7c8"/><rect x="10" y="24" width="232" height="10" fill="#a8261f"/><rect x="24" y="52" width="150" height="70" fill="#5a4a4a"/><rect x="34" y="70" width="128" height="40" rx="5" fill="#e0352b"/><path d="M126 70 h30 q6 0 6 7 v17 h-36z" fill="#cfeaf2"/><rect x="42" y="62" width="76" height="6" rx="2" fill="#d8d4e3"/><path d="M50 62 v6 M62 62 v6 M74 62 v6 M86 62 v6 M98 62 v6 M110 62 v6" stroke="#9a94a8" stroke-width="2"/><rect x="134" y="63" width="16" height="7" rx="3" fill="#4d7cfe"/><g fill="#2c2942"><circle cx="58" cy="111" r="10"/><circle cx="140" cy="111" r="10"/></g><g fill="#d8d4e3"><circle cx="58" cy="111" r="4"/><circle cx="140" cy="111" r="4"/></g><rect x="190" y="62" width="34" height="60" rx="3" fill="#a8261f"/><path d="M280 122 V24" stroke="#d8d4e3" stroke-width="5"/><path d="M282 28 q18 -7 34 0 t30 0 v22 q-16 7 -32 0 t-32 0z" fill="#2f9e54"/><path d="M296 38 l17 -8 17 8 -17 8z" fill="#ffd23f"/>` + chao('#b7b2c2', '#d8d4e3'),
  praia: e => `<rect y="74" width="360" height="50" fill="#2aa6b8"/><path d="M0 84 q20 -6 40 0 t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" stroke="#bff0f2" stroke-width="2.4" fill="none"/><path d="M0 100 q20 -7 40 0 t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" stroke="#e8fbfb" stroke-width="3" fill="none"/><path d="M0 116 q30 -12 60 -2 t60 0 60 0 60 0 60 0 60 0 V150 H0Z" fill="#f4dca4"/><path d="M0 118 q30 -12 60 -2 t60 0 60 0 60 0 60 0 60 0" stroke="#fff" stroke-width="3" fill="none"/><rect x="14" y="72" width="82" height="50" fill="#d99a5b"/><path d="M4 74 L55 48 L106 74Z" fill="#b57a3c"/><path d="M14 70 l8 8 M30 62 l10 14 M50 54 l12 22 M74 62 l10 12" stroke="#8a5a2a" stroke-width="1.6"/><rect x="24" y="82" width="62" height="18" fill="#5b3b22"/><path d="M310 124 Q304 90 312 58" stroke="#8a5a36" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M312 58 q-26 -14 -38 6 M312 58 q-14 -26 -34 -18 M312 58 q8 -26 30 -20 M312 58 q28 -12 38 8 M312 58 q20 4 22 26" stroke="#3f9b57" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M236 122 V74" stroke="#fff" stroke-width="4"/><path d="M202 82 Q236 48 270 82Z" fill="#e8443a"/><path d="M224 80 Q230 62 236 62 Q242 62 248 80Z" fill="#fff"/>`,
  caminhao: e => `<path d="M0 92 L48 58 L96 88 L150 48 L214 90 L270 62 L360 96 V124 H0Z" fill="${['#8fbf8a', '#c9a873', '#9fb3a6', '#9ccf8e'][e]}"/><rect y="110" width="360" height="40" fill="#5a566b"/><rect y="108" width="360" height="5" fill="#c9bda3"/><path d="M0 134 H360" stroke="#ffd23f" stroke-width="3" stroke-dasharray="26 18"/><rect x="12" y="44" width="132" height="66" rx="4" fill="#f4efe6"/><path d="M12 62 h132 M12 80 h132" stroke="#e8443a" stroke-width="5"/><path d="M148 56 h32 q8 0 11 8 l9 24 v24 h-52z" fill="#14a39a"/><path d="M156 62 h22 q4 0 6 5 l6 17 h-34z" fill="#dff1fb"/><rect x="190" y="98" width="12" height="7" rx="2" fill="#ffd23f"/><g fill="#1e1b2e"><circle cx="40" cy="114" r="12"/><circle cx="68" cy="114" r="12"/><circle cx="172" cy="114" r="12"/></g><g fill="#c9c5d6"><circle cx="40" cy="114" r="5"/><circle cx="68" cy="114" r="5"/><circle cx="172" cy="114" r="5"/></g><path d="M326 110 V60" stroke="#9a94a8" stroke-width="4"/><rect x="304" y="42" width="46" height="24" rx="4" fill="#2f9e54"/><path d="M312 54 h28 l-6 -5 M340 54 l-6 5" stroke="#fff" stroke-width="2.6" fill="none"/>`,
  praca: e => arvore(40, 122, 1.1, e) + arvore(318, 122, 1.2, e) + arvore(268, 122, 0.8, e) + `<path d="M150 122 Q180 90 210 122" fill="none"/><rect x="74" y="98" width="52" height="6" rx="2" fill="#a9633a"/><path d="M80 104 v18 M120 104 v18" stroke="#7b7487" stroke-width="4"/>` + chao('#d8c7a6', '#eadcc0')
};
const gatoG = (x, y, k, g) => `<g transform="translate(${x} ${y}) scale(${k})" class="vb-gato"><path d="M16 0 q12 -2 10 -16" stroke="#6b6478" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-12 2 Q-14 -20 0 -22 Q16 -20 16 2Z" fill="#6b6478"/><path d="M-13 -22 L-13 -36 L-5 -30 L3 -30 L11 -36 L11 -22 Q9 -12 -1 -12 Q-11 -12 -13 -22Z" fill="#6b6478"/><g fill="#ffd23f"><ellipse cx="-6" cy="-23" rx="2.6" ry="${g ? 0.8 : 3}"/><ellipse cx="4" cy="-23" rx="2.6" ry="${g ? 0.8 : 3}"/></g><path d="M-2.4 -18.4 h2.8 l-1.4 1.6z" fill="#ff9aa2"/></g>`;
const pombo = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-6" rx="8" ry="5" fill="#8f97ad"/><circle cx="6.5" cy="-12" r="3.6" fill="#7b83a0"/><path d="M10 -12 l3.6 1 -3.6 1z" fill="#f2b705"/><path d="M-7 -6 l-7 2 6 2z" fill="#7b83a0"/><path d="M-1 -1.6 v2.6 M2.4 -1.6 v2.6" stroke="#ff8f6b" stroke-width="1.4"/></g>`;
// clima por estação
const CLIMA = [
  () => `<circle cx="318" cy="26" r="15" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="3" stroke-linecap="round"><path d="M318 4 v-5 M340 26 h6 M334 42 l4 4 M302 42 l-4 4 M302 10 l-4 -4 M334 10 l4 -4"/></g>`,
  () => `<g fill="#d9822b">${[[60, 30], [128, 52], [214, 24], [262, 60], [330, 40], [176, 70]].map(([x, y], i) => `<path d="M${x} ${y} q6 -5 9 1 q-4 6 -9 -1z" fill="${i % 2 ? '#c9523f' : '#e0962f'}"/>`).join('')}</g>`,
  () => `<path d="M0 16 Q90 36 180 16 T360 16" stroke="#8a7bb0" stroke-width="1.4" fill="none"/>${Array.from({ length: 11 }, (_, i) => { const x = 14 + i * 33, y = 16 + Math.sin((x / 180) * Math.PI * 2 - 0) * 8 + 2; return `<path d="M${x - 7} ${y} h14 v13 l-7 -5 -7 5z" fill="${['#e8443a', '#ffc83d', '#4d7cfe', '#2f9e54'][i % 4]}"/>`; }).join('')}`,
  () => `<g fill="#fff" opacity=".85"><ellipse cx="86" cy="24" rx="26" ry="8"/><ellipse cx="102" cy="18" rx="18" ry="8"/><ellipse cx="290" cy="30" rx="24" ry="7"/></g>`
];
// o = { p caminho, est 0..3, dog: o do cachorro, gato: 0..3, pombo, noite, x posição, estatua: pose }
VB.cenaSvg = o => {
  const id = 'vbg' + (o.k || ''), est = o.est | 0, ceu = o.tarde ? ['#f59d6b', '#fde2b8'] : CEU[est];
  const X = { rua: 236, familia: 196, posto: 200, facul: 236, estadio: 176, bombeiro: 236, praia: 150, caminhao: 252, praca: 180 }[o.p] || 180;
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ceu[0]}"/><stop offset="1" stop-color="${ceu[1]}"/></linearGradient></defs><rect width="360" height="150" fill="url(#${id})"/>`;
  if (o.tarde) s += `<circle cx="292" cy="56" r="26" fill="#ffd98a"/>`; else s += CLIMA[est]();
  s += LUG[o.p](o.tarde ? 1 : est);
  if (o.estatua != null) {
    s += `<g><path d="M150 122 h60 l-5 -26 h-50z" fill="#b7b2c2"/><rect x="146" y="118" width="68" height="8" rx="2" fill="#9a94a8"/><rect x="160" y="102" width="40" height="11" rx="1.5" fill="#d9b65c"/></g><g transform="translate(${o.dog.pose === 'nap' ? 128 : 137} ${o.dog.pose === 'nap' ? 37 : 14}) scale(${o.dog.pose === 'nap' ? 0.66 : 0.74})">${VB.dogG(o.dog)}</g>`;
    s += pombo(222, 122) + pombo(132, 124);
    return `<svg class="vb-cena-s" viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Estátua do caramelo na praça">${s}</svg>`;
  }
  if (o.gato) s += o.gato >= 3 ? gatoG(X + 74, 134, 0.72, 0) : o.p === 'rua' ? gatoG(318, 72, 0.7, o.gato >= 2) : o.p === 'familia' ? gatoG(262, 64, 0.66, o.gato >= 2) : gatoG(X + 96 > 340 ? 60 : X + 96, 124, 0.62, o.gato >= 2);
  if (o.pombo) s += pombo(X - 70 < 20 ? 40 : X - 70, 136);
  const nap = o.dog.pose === 'nap', k = nap ? 0.72 : 0.74;
  s += `<ellipse cx="${X}" cy="137" rx="${nap ? 46 : 34}" ry="4.5" fill="#000" opacity=".14"/><g class="vb-toque" transform="translate(${X - (nap ? 84 : 60) * k} ${nap ? 72 : 55}) scale(${k})">${VB.dogG(o.dog)}</g>`;
  return `<svg class="vb-cena-s" viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
};
// carimbo de patinha
VB.patinha = (c = '#c0392b') => `<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="${c}"><path d="M30 28 Q41 28 45 40 Q47 50 38 50 Q34 50 30 48 Q26 50 22 50 Q13 50 15 40 Q19 28 30 28Z"/><ellipse cx="13" cy="26" rx="5.2" ry="7.4" transform="rotate(-24 13 26)"/><ellipse cx="24" cy="15" rx="5.4" ry="8" transform="rotate(-6 24 15)"/><ellipse cx="37" cy="15" rx="5.4" ry="8" transform="rotate(6 37 15)"/><ellipse cx="47.5" cy="26" rx="5.2" ry="7.4" transform="rotate(24 47.5 26)"/></g></svg>`;
})();
