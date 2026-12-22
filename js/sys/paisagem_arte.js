/* BoboLife — A janela: o desenho da cena (prefixo vi_). Só desenho, sem estado e sem DOM: recebe um descritor e devolve SVG.
   Descritor: { y ano, c cidade, p país, l lugar, v semente da vida, h hora, e estação, t tempo, x data especial,
                g [{p pessoa, a idade, eu, pl}], b [bichos], cad pessoa que faz falta, fu [ids do futuro], ob {detalhes da casa} } */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const VA = B.sys.paisagemArte = {};
const VC = B.sys.paisagemCidades;
const { P, S, C, Q, n, cop, palm, arv, arau, pinh, cipr, mand, vela, casa, jl, cx, morro, cone } = VC.kit;

// ---------- cor ----------
const ch = v => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
const mix = (a, b, k) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), r = x >> 16, g = (x >> 8) & 255, z = x & 255; return '#' + (16777216 + (ch(r + ((y >> 16) - r) * k) << 16) + (ch(g + (((y >> 8) & 255) - g) * k) << 8) + ch(z + ((y & 255) - z) * k)).toString(16).slice(1); };
const esc = (c, k) => mix(c, '#000000', k), cla = (c, k) => mix(c, '#ffffff', k);
const tinge = (s, t) => { if (!t || !t[1]) return s; const M = {}; return s.replace(/#[0-9a-f]{6}/g, c => M[c] || (M[c] = mix(c, t[0], t[1]))); };
// troca as fichas de cor e dá o banho de luz numa passada só; $w (vidro) e $j (janelinha acesa) escapam da luz
const banho = (s, T, ts) => { const M = {}, L = (ts || []).filter(t => t && t[1]); return s.replace(/\$[a-zA-Z]|#[0-9a-f]{6}/g, k => { let c = M[k]; if (c) return c; c = k; if (k[0] === '$') { c = T[k[1]] || '#ff00ff'; if (k === '$w' || k === '$j') return (M[k] = c); } for (const t of L) c = mix(c, t[0], t[1]); return (M[k] = c); }); };
VA.mix = mix;

// ---------- sorteio com semente ----------
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const sorte = seed => { let a = (seed ^ 0x6d2b79f5) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const um = (R, a) => a[Math.floor(R() * a.length)];
VA.hash = hash; VA.sorte = sorte; VA.um = um;
const f = (cond, s) => (cond ? s : '');
const G = (x, y, s, k = 1, e = '') => `<g transform="translate(${n(x)} ${n(y)})${k === 1 ? '' : ` scale(${k})`}"${e}>${s}</g>`;

// ======================================================================
// GENTE: a mesma pessoa do avatar, em uns dez traços
// ======================================================================
const SHIRTS = ['#ff5a4e', '#2bb3a3', '#4d7cfe', '#ffb627', '#8e5cf0', '#3fbf6f', '#f2709c', '#26303f', '#ff8a3d', '#5bc0eb'];
const CALCA = ['#33405e', '#4a4038', '#5b6f80', '#2f3542', '#6b5a7a', '#7a6a4e'];
const FITC = { jail: '#ff8a3d', coat: '#ffffff', guard: '#4c6b52', fire: '#c23a2e', waiter: '#ffffff', chef: '#ffffff', astro: '#eef2f6', royal: '#5a3c9c', school: '#ffffff', suit: '#2f3a55', knit: '#a8705c' };
// resumo barato de quem aparece: cabelo, pele e roupa vêm do mesmo lugar que o avatar grande
VA.cara = (p, idade, o = {}) => {
  const q = idade === p.age ? p : Object.assign({}, p, { age: idade });
  const K = B.av && B.av.look ? B.av.look(q, o.agora ? {} : { plain: true }) : null;
  const eu = p.id === 'me', sd = hash((eu ? 'me' : p.id) + (p.first || ''));
  const av = (K && K.av) || p.av || {};
  if (!K) return { a: idade, f: p.g === 'f', pele: '#e3a878', cab: '#3b2314', c: 'cl', l: 1, cor: SHIRTS[sd % 10], baixo: CALCA[sd % 6], sd };
  const cut = B.av.CUT[K.corte] || {};
  let cor = FITC[K.fit] || (K.fit === 'x' && B.av.COR && B.av.COR[(K.x && K.x.k) || 0]) || SHIRTS[sd % 10];
  if (!/^#[0-9a-f]{6}$/.test(cor)) cor = SHIRTS[sd % 10];
  let cab = K.cor; if (!/^#[0-9a-f]{6}$/i.test(cab)) cab = '#3b2314';
  if (o.astro) return { a: idade, f: p.g === 'f', pele: B.SKINS[av.skin] || B.SKINS[2], cab: String(K.cor || '#3b2314').toLowerCase(), c: K.corte, l: 0, tx: K.tx, cor: '#eef2f6', fit: 'astro', baixo: '#dfe5ec', head: 'astro', careca: 2, sd };
  return { a: idade, f: p.g === 'f', pele: B.SKINS[av.skin] || B.SKINS[2], cab: cab.toLowerCase(), c: K.corte, l: cut.l || 0, tx: K.tx, cor, fit: K.fit, baixo: K.fit === 'jail' ? '#ff8a3d' : K.fit === 'suit' ? '#2f3a55' : K.fit === 'astro' ? '#dfe5ec' : CALCA[(sd >>> 4) % 6], oc: K.glasses, bd: K.bd, careca: K.bald || 0, head: K.head, saia: p.g === 'f' && (sd >>> 7) % 5 < 2 && !['suit', 'jail', 'guard', 'fire', 'astro'].includes(K.fit), sd };
};
// o que a pessoa leva na mão naquele ano (desenhado a partir da mão direita)
const MAO = {
  violao: () => `<g transform="rotate(-34)">${P('M-9 -4q4 -3 7 0q4 -2.600 7 .6q2 3.400 -1.500 5.600q-3.400 1.400 -5.500 -.8q-3 2 -6 .4q-3.600 -3 -1 -5.800z', '#c98a4b')}${C(-1.500, -0.6, 1.4, '#5a3a26')}${S('M3 -1.600L14 -5', '#6b4a34', 1.6, ' stroke-linecap="round"')}</g>`,
  bola: (T, L) => G(3, L - 3.4, C(0, 0, 3.4, '#ffffff') + P('M0 -1.700l1.600 1.200l-.6 1.900h-2l-.6 -1.900z', '#2b2f3f')),
  livro: () => P('M-1 -3l6 -1.500v7.500l-6 1.500z', '#e8604f') + S('M5 -4.500l1.200 .5v7.300', '#ffffff', 1),
  celular: () => Q(-1.2, -5, 3.4, 6, '#2b2f3f', 0.8) + Q(-0.6, -4.3, 2.2, 4.4, '#8fdcf2'),
  cafe: () => Q(-1, -3.4, 4, 4, '#ffffff', 0.8) + S('M3 -2.400q1.800 0 0 1.700', '#ffffff', 0.9) + S('M0 -5q-1 -1.500 0 -3M2 -5q-1 -1.500 0 -3', '#ffffff', 0.8, ' stroke-linecap="round"'),
  mala: () => Q(-3.4, 0.6, 7.4, 5.6, '#7a4a30', 1) + S('M-1 .6v-1.400h2.600v1.400', '#5a3420', 0.9),
  sacola: () => P('M-2.600 1h5.600l.8 6.500h-7.200z', '#ffb627') + S('M-1.200 1q1.400 -3 2.800 0', '#d98a1e', 0.8),
  flor: () => S('M0 1L2.500 -8', '#4f9a5c', 1.1) + C(2.8, -9, 2.2, '#f2709c') + C(2.8, -9, 0.9, '#ffd23f'),
  micro: () => S('M0 1l2 -6', '#3a4148', 1.5, ' stroke-linecap="round"') + C(2.4, -6.4, 1.7, '#8b98a5'),
  regador: () => P('M-1 -1h5.600v5.200h-5.600z', '#5bc0eb') + S('M4.600 3l4 -3.600M-1 0q-2.600 1.500 0 3.600', '#5bc0eb', 1.1),
  pipa: () => S('M0 0Q10 -22 22 -40', '#ffffff', 0.5) + P('M22 -46l5 6l-5 7l-5 -7z', '#ff6f61') + P('M22 -46l5 6h-10z', '#ffd23f') + S('M22 -33q3 3 0 6t1 6', '#ff6f61', 1),
  tablet: () => Q(-2, -4.6, 6, 7.4, '#2b2f3f', 0.8) + Q(-1.3, -3.9, 4.6, 6, '#c9f0e0')
};
VA.MAO = MAO;
const reta = (a, pts) => { for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (a - x0) / (x1 - x0); } return pts[pts.length - 1][1]; };
// k: cara · pose: '' | 'oi' | 'senta' | 'voa' | 'dorme'
VA.pessoa = (k, pose = '', ex = {}) => {
  const a = k.a, pele = k.pele, esPele = esc(pele, 0.16);
  const r = reta(a, [[0, 4.6], [3, 5.3], [6, 5.7], [12, 6.1], [17, 6.4], [120, 6.4]]);
  if (a < 2) { // bebê: sentado, de macacão
    const y = -9;
    return P(`M-5 0Q-6 -7 0 -7Q6 -7 5 0z`, k.cor) + S('M-4.500 -4.500L-6.600 -2.600M4.500 -4.500L6.600 -2.600', pele, 2, ' stroke-linecap="round"') + C(0, y - 1.6, r, pele) + S(`M-1.400 ${y - 6}q1.200 -2.200 2.600 -.6`, k.cab, 1.4, ' stroke-linecap="round"') + S(`M-1.900 ${y - 1.4}h.01M1.900 ${y - 1.4}h.01`, '#2a2130', 1.3, ' stroke-linecap="round"') + S(`M-1.200 ${y + .4}q1.200 1 2.400 0`, '#a2493f', 0.8, ' stroke-linecap="round"');
  }
  const vel = a >= 72 ? 1 : 0;
  let L = reta(a, [[2, 2.6], [4, 3.6], [7, 5.6], [10, 7.6], [14, 10.4], [18, 12.2], [60, 12.2], [80, 10.6]]) - (k.f && a > 15 ? 0.9 : 0);
  const T = reta(a, [[2, 5], [4, 5.8], [7, 6.8], [10, 8], [14, 9.4], [18, 10.6], [60, 10.6], [80, 9.6]]);
  const w = reta(a, [[2, 3.4], [7, 4], [12, 4.4], [18, 5.4], [120, 5.4]]) - (k.f && a > 13 ? 0.5 : 0);
  let s = '', legs;
  if (pose === 'senta') { L = Math.min(L, 5); legs = S(`M-2 ${n(-L)}H3.500V0M2 ${n(-L)}H6.500V0`, k.baixo, 3, ' stroke-linejoin="round"'); }
  else legs = S(`M${n(-w * 0.42)} -.8V${n(-L - 1)}M${n(w * 0.42)} -.8V${n(-L - 1)}`, k.saia || ex.short ? pele : k.baixo, n(w * 0.62)) + S(`M${n(-w * 0.42 - 1.5)} -.8h2.600M${n(w * 0.42 - 1)} -.8h2.600`, '#3a3440', 1.8, ' stroke-linecap="round"');
  if (ex.short && !k.saia && pose !== 'senta') legs += S(`M${n(-w * 0.42)} ${n(-L * 0.55)}V${n(-L - 1)}M${n(w * 0.42)} ${n(-L * 0.55)}V${n(-L - 1)}`, k.baixo, n(w * 0.72));
  const om = -L - T, hy = om - r * 0.86, cb = k.cab, ce = esc(cb, 0.22);
  // cabelo de trás
  const some = k.head === 'astro';
  if (!some && k.careca < 1) {
    if (k.c === 'bk' || k.c === 'pf') s += C(0, hy - r * 0.28, r * 1.42, cb);
    else if (k.c === 'cv') s += P(`M${n(-r * 1.2)} ${n(hy + r * 0.9)}Q${n(-r * 1.7)} ${n(hy - r * 1.2)} 0 ${n(hy - r * 1.4)}Q${n(r * 1.7)} ${n(hy - r * 1.2)} ${n(r * 1.2)} ${n(hy + r * 0.9)}z`, cb);
    else if (['cq', 'sb', 'kx'].includes(k.c)) s += C(0, hy - r * 1.3, r * 0.48, cb);
    else if (k.c === 'mc') s += C(-r * 1.25, hy, r * 0.46, cb) + C(r * 1.25, hy, r * 0.46, cb);
    else if (k.c === 'rc') s += P(`M${n(r * 0.5)} ${n(hy - r)}Q${n(r * 1.9)} ${n(hy - r * 0.9)} ${n(r * 1.35)} ${n(hy + r * 1.3)}Q${n(r * 0.9)} ${n(hy + r * 0.2)} ${n(r * 0.5)} ${n(hy - r * 0.4)}z`, cb);
    if (k.l >= 2 && !['bk', 'pf', 'cv', 'cq', 'mc', 'rc', 'cd', 'cx'].includes(k.c)) { const d = k.l >= 3 ? 1.75 : 1.05; s += P(`M${n(-r * 1.08)} ${n(hy)}V${n(hy + r * d)}Q0 ${n(hy + r * (d + 0.3))} ${n(r * 1.08)} ${n(hy + r * d)}V${n(hy)}z`, ce); }
  }
  s += legs;
  // corpo e braços
  const oi = pose === 'oi' || ex.oi, y1 = n(om + 2.6), mx = n(w + 1.7), my = n(-L - 0.6);
  const be = `M${n(-w + 0.6)} ${y1}L${-mx} ${my}`, bd = oi ? `M${n(w - 0.6)} ${y1}L${n(w + 3.4)} ${n(om - 3.4)}` : `M${n(w - 0.6)} ${y1}L${mx} ${my}`;
  s += (oi && !ex.fixo ? S(be, pele, 2.5, ' stroke-linecap="round"') + `<g class="vi_br">${S(bd, pele, 2.5, ' stroke-linecap="round"')}</g>` : S(be + bd, pele, 2.5, ' stroke-linecap="round"'));
  s += k.saia ? P(`M${n(-w)} ${n(om + 3)}Q${n(-w)} ${n(om)} ${n(-w + 3)} ${n(om)}H${n(w - 3)}Q${n(w)} ${n(om)} ${n(w)} ${n(om + 3)}L${n(w + 1.6)} ${n(-L * 0.42)}H${n(-w - 1.6)}z`, k.cor) : P(`M${n(-w)} ${n(-L)}V${n(om + 3)}Q${n(-w)} ${n(om)} ${n(-w + 3)} ${n(om)}H${n(w - 3)}Q${n(w)} ${n(om)} ${n(w)} ${n(om + 3)}V${n(-L)}z`, k.cor);
  s += S(`M${n(-w + 0.6)} ${y1}L${n(-w - 0.5)} ${n(om + T * 0.5)}` + (oi ? `M${n(w - 0.6)} ${y1}L${n(w + 1.4)} ${n(om + 0.4)}` : `M${n(w - 0.6)} ${y1}L${n(w + 0.5)} ${n(om + T * 0.5)}`), ex.frio || k.fit === 'suit' ? k.cor : esc(k.cor, 0.1), 2.8, ' stroke-linecap="round"');
  if (k.fit === 'suit' || k.fit === 'royal') s += P(`M-1.900 ${n(om)}h3.800L0 ${n(om + 5.4)}z`, '#ffffff') + S(`M0 ${n(om + .6)}v4`, k.fit === 'royal' ? '#ffd23f' : '#d4454a', 1.1);
  else if (k.fit === 'school') s += S(`M-1.900 ${n(om + .4)}L0 ${n(om + 2.4)}L1.900 ${n(om + .4)}`, '#3f6fd0', 1.3);
  else if (k.fit === 'jail') s += Q(-2.4, om + 3.4, 4.8, 2.4, '#ffffff');
  if (ex.barriga) s += P(`M${n(-w + 0.4)} ${n(om + T * 0.45)}Q${n(-w - 1.4)} ${n(-L + 1.6)} 0 ${n(-L + 1.4)}Q${n(w + 1.4)} ${n(-L + 1.6)} ${n(w - 0.4)} ${n(om + T * 0.45)}z`, cla(k.cor, 0.16));
  if (ex.mao && !oi && MAO[ex.mao]) s += G(mx, my, MAO[ex.mao](T, L));
  if (ex.cach) s += S(`M${n(-w * 0.7)} ${n(om + 0.4)}H${n(w * 0.7)}M${n(w * 0.4)} ${n(om + .4)}v5`, ex.cach, 2.4, ' stroke-linecap="round"');
  // cabeça
  s += P(`M${n(-r * 1.12)} ${n(hy + 0.4)}a1.300 1.500 0 1 0 2.400 0zM${n(r * 1.12)} ${n(hy + 0.4)}a1.300 1.500 0 1 1 -2.400 0z`, esPele) + C(0, hy, r, pele);
  // cabelo da frente
  if (!some) {
    const X = v => n(v * r), Y = v => n(hy + v * r);
    if (k.careca >= 2) s += S(`M${X(-0.98)} ${Y(-0.1)}q${n(-r * 0.12)} ${n(r * 0.4)} ${n(r * 0.12)} ${n(r * 0.6)}M${X(0.98)} ${Y(-0.1)}q${n(r * 0.12)} ${n(r * 0.4)} ${n(-r * 0.12)} ${n(r * 0.6)}`, cb, 1.6, ' stroke-linecap="round"');
    else if (['cr'].includes(k.c)) s += '';
    else {
      const alto = ['tp', 'mo', 'cc', 'bg', 'cv', 'pv', 'bc'].includes(k.c) ? 1.34 : k.c === 'rz' || k.c === 'mq' ? 1.03 : 1.14, lar = k.l >= 2 ? 1.12 : 1.04;
      const fr = k.careca === 1 ? -0.72 : ['fj', 'cf', 'lf', 'fe', 'xf', 'xc'].includes(k.c) ? -0.22 : -0.44, lado = ['cl', 'sc', 'll', 'tl', 'cx', 'px', 'ol'].includes(k.c);
      s += P(`M${X(-lar)} ${Y(k.l >= 2 ? 0.35 : 0.02)}C${X(-lar * 1.08)} ${Y(-alto * 1.02)} ${X(-0.55)} ${Y(-alto)} 0 ${Y(-alto)}C${X(0.55)} ${Y(-alto)} ${X(lar * 1.08)} ${Y(-alto * 1.02)} ${X(lar)} ${Y(k.l >= 2 ? 0.35 : 0.02)}` + (lado ? `Q${X(0.86)} ${Y(-0.3)} ${X(-0.3)} ${Y(-0.74)}Q${X(-0.8)} ${Y(-0.4)} ${X(-lar)} ${Y(k.l >= 2 ? 0.35 : 0.02)}z` : `Q${X(0.84)} ${Y(fr)} ${X(0.4)} ${Y(fr)}H${X(-0.4)}Q${X(-0.84)} ${Y(fr)} ${X(-lar)} ${Y(k.l >= 2 ? 0.35 : 0.02)}z`), k.c === 'rz' ? mix(cb, pele, 0.45) : cb);
      if (k.c === 'mo') s += P(`M${X(-0.2)} ${Y(-0.7)}L${X(-0.24)} ${Y(-1.6)}L${X(0.24)} ${Y(-1.6)}L${X(0.2)} ${Y(-0.7)}z`, cb);
    }
  }
  const ey = n(hy + r * 0.16);
  s += (pose === 'dorme' ? S(`M-3 ${ey}h1.800M1.200 ${ey}h1.800`, '#2a2130', 0.9, ' stroke-linecap="round"') : S(`M-2.300 ${ey}h.01M2.300 ${ey}h.01`, '#2a2130', 1.6, ' stroke-linecap="round"')) + S(`M-1.500 ${n(hy + r * 0.52)}q1.500 1.300 3 0`, '#a2493f', 0.9, ' stroke-linecap="round"');
  if (k.bd && a > 17) s += P(`M${n(-r * 0.86)} ${n(hy + r * 0.24)}Q${n(-r * 0.7)} ${n(hy + r * 1.16)} 0 ${n(hy + r * 1.12)}Q${n(r * 0.7)} ${n(hy + r * 1.16)} ${n(r * 0.86)} ${n(hy + r * 0.24)}Q${n(r * 0.4)} ${n(hy + r * 0.34)} 0 ${n(hy + r * 0.32)}Q${n(-r * 0.4)} ${n(hy + r * 0.34)} ${n(-r * 0.86)} ${n(hy + r * 0.24)}zM-1.700 ${n(hy + r * 0.56)}q1.700 1.200 3.400 0z`, cb, ' fill-rule="evenodd"');
  if (k.oc) s += k.oc === 'esc' ? P(`M-4.200 ${n(ey - 1.2)}h3.600v1.600q-1.800 1.600 -3.600 0zM.600 ${n(ey - 1.2)}h3.600v1.600q-1.800 1.600 -3.600 0z`, '#1e1b2e') : S(`M-4 ${ey}a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0 -3.400 0M.600 ${ey}a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0 -3.400 0`, '#4a3b3a', 0.7);
  if (some) s += `<circle cx="0" cy="${n(hy)}" r="${n(r * 1.36)}" fill="#cfe9f5" opacity=".45"/>` + S(`M${n(-r * 1.36)} ${n(hy)}a${n(r * 1.36)} ${n(r * 1.36)} 0 1 1 ${n(r * 2.72)} 0a${n(r * 1.36)} ${n(r * 1.36)} 0 1 1 ${n(-r * 2.72)} 0`, '#eef2f6', 1.5);
  else if (ex.chapeu === 'noel') s += P(`M${n(-r)} ${n(hy - r * 0.55)}Q${n(-r * 0.4)} ${n(hy - r * 2.1)} ${n(r * 1.5)} ${n(hy - r * 0.9)}L${n(r)} ${n(hy - r * 0.5)}z`, '#d4362b') + S(`M${n(-r * 1.05)} ${n(hy - r * 0.55)}H${n(r * 1.05)}`, '#ffffff', 2.2, ' stroke-linecap="round"') + C(r * 1.55, hy - r * 0.8, 1.6, '#ffffff');
  else if (ex.chapeu === 'palha') s += P(`M${n(-r * 1.7)} ${n(hy - r * 0.52)}Q0 ${n(hy - r * 1.1)} ${n(r * 1.7)} ${n(hy - r * 0.52)}Q0 ${n(hy - r * 0.3)} ${n(-r * 1.7)} ${n(hy - r * 0.52)}z`, '#d9a94f') + P(`M${n(-r * 0.8)} ${n(hy - r * 0.74)}Q0 ${n(hy - r * 2)} ${n(r * 0.8)} ${n(hy - r * 0.74)}z`, '#e8bf6c');
  else if (ex.chapeu === 'festa') s += P(`M${n(-r * 0.6)} ${n(hy - r * 0.8)}L0 ${n(hy - r * 2.1)}L${n(r * 0.6)} ${n(hy - r * 0.8)}z`, '#8e5cf0') + C(0, hy - r * 2.1, 1.1, '#ffc83d');
  else if (ex.chapeu === 'gorro') s += P(`M${n(-r * 1.06)} ${n(hy - r * 0.4)}Q0 ${n(hy - r * 2.1)} ${n(r * 1.06)} ${n(hy - r * 0.4)}z`, k.cor) + S(`M${n(-r * 1.06)} ${n(hy - r * 0.42)}H${n(r * 1.06)}`, '#ffffff', 1.7, ' stroke-linecap="round"');
  else if (k.head === 'crown') s += P(`M${n(-r * 0.7)} ${n(hy - r * 0.86)}l-.6 -4l2.400 1.900l1.900 -3l1.900 3l2.400 -1.900l-.6 4z`, '#ffc83d');
  if (vel && a >= 78 && !oi && pose !== 'senta') s += S(`M${n(mx + 0.6)} 0V${n(my - 1)}q0 -2 -2 -1.600`, '#8a5a34', 1.2, ' stroke-linecap="round"');
  VA._alt = -hy + r * 1.3;
  return s;
};

// ---------- bichos ----------
const PELO = ['#c98a4b', '#8a5a34', '#4a3b3a', '#e3cfa6', '#d99a5a', '#9b9287'];
const GATO = ['#4a3b3a', '#e0964a', '#9b9287', '#f0ece4', '#6b5a4a'];
const EMO = { Papagaio: '🦜', Tartaruga: '🐢', Coelho: '🐇', Hamster: '🐹', Peixe: '🐠', Cobra: '🐍', Iguana: '🦎', Porco: '🐖', Carneiro: '🐏', 'Pavão': '🦚', Pombo: '🐦' };
VA.bicho = b => {
  const sd = hash(b.id || b.first || 'x'), C2 = B.sys.sitioCena;
  const cod = { Cachorro: 'cao', Gato: 'gat', Galinha: 'gal', Cavalo: 'cav', Bode: 'bod', Pato: 'pat' }[b.species];
  if (cod && C2 && C2.bicho) { try { return C2.bicho(cod, 0, 0, cod === 'cav' ? 1.1 : 1, cod === 'gat' ? GATO[sd % 5] : cod === 'gal' ? '#f0ece4' : PELO[sd % 6]).replace(/ class="[^"]*"/g, ''); } catch (e) { } }
  return `<text font-size="12" text-anchor="middle" y="-1">${EMO[b.species] || b.icon || '🐾'}</text>`;
};
const gato = c => S('M-3 0v-3M2.600 0v-3', c, 1.6, ' stroke-linecap="round"') + P('M-4.400 -1.400Q-5 -8 0 -8.600Q4.600 -7 4.200 -1.400z', c) + C(2.2, -10, 3, c) + P('M-.3 -11.600l.3 -3l2.200 1.700zM2.900 -13l2 -1.600l.2 3z', c) + S('M1.200 -10.200h.01M3.400 -10.200h.01', '#ffe36b', 1.1, ' stroke-linecap="round"') + S('M-4 -1.600q-4 .4 -3.600 -5', c, 1.5, ' stroke-linecap="round"');

// ======================================================================
// PEÇAS DA CASA
// ======================================================================
// janela com vidro: $w acende à noite
const jan = (x, y, w, h, o = {}) => Q(x - 1, y - 1, w + 2, h + 2, o.m || '#ffffff', 0.8) + Q(x, y, w, h, '$w') + S(`M${n(x + w / 2)} ${y}v${h}M${x} ${n(y + h * 0.45)}h${w}`, o.m || '#ffffff', 0.9) + f(o.v, P(`M${x - 4.4} ${y - 1}h3.400v${h + 2}h-3.400zM${x + w + 1} ${y - 1}h3.400v${h + 2}h-3.400z`, o.v || '#5f8f7a')) + f(o.fl, Q(x - 1, y + h + 1, w + 2, 2.6, '#a86a48') + S(`M${x + 1} ${y + h}h${w - 2}`, '#e8604f', 2.4, ' stroke-dasharray="1.600 1.800" stroke-linecap="round"'));
const porta = (x, w, h, c) => Q(x, -h, w, h, c, 0.8) + C(x + w - 2, -h * 0.46, 0.8, '#ffe29a');
const vaso = (x, y, c = '#c9694a', v = '#4f9a5c') => G(x, y, P('M-3.400 -4.600h6.800l-1 4.600h-4.800z', c) + S('M0 -4.600q-4 -2 -5 -6M0 -4.600q0 -4 .4 -8M0 -4.600q4 -2 5 -5.600M0 -4.600q-2 -3.400 -2.600 -7.400', v, 1.7, ' stroke-linecap="round"'));
const varal = (x, w, y, R, fr) => {
  const CO = ['#ffffff', '#ff8a7a', '#7fb7e0', '#ffd166', '#9ad0a8', '#c6a8e6']; let s = S(`M${x} 0V${-y - 1}M${x + w} 0V${-y - 1}`, '#8a6a4e', 1.3) + S(`M${x} ${-y}Q${n(x + w / 2)} ${-y + 2.4} ${x + w} ${-y}`, '#d9d9d9', 0.7), r = '';
  const m = Math.floor(w / 7.4); for (let i = 0; i < m; i++) { const px = x + 3 + i * 7.2, c = fr ? '#ffffff' : um(R, CO), t = fr ? 3 : Math.floor(R() * 3); r += t === 0 ? P(`M${n(px)} ${-y + 1.4}h5v7h-5z`, c) : t === 1 ? P(`M${n(px)} ${-y + 1.4}l-1.200 2l1.400 .8v4.600h4.600v-4.600l1.400 -.8l-1.200 -2z`, c) : t === 2 ? P(`M${n(px)} ${-y + 1.4}h4.600l.4 7.600h-1.800l-.8 -5l-.8 5h-1.800z`, c) : P(`M${n(px)} ${-y + 1.4}h5.400l-1 3.600h-3.400z`, c); }
  return s + `<g class="vi_b">${r}</g>`;
};
const carro = (x, c, ev) => G(x, 0, P('M-15 -3v-5q0 -2 3 -2.400l3.400 -5.400q.8 -1.400 3 -1.400h9q2 0 3.200 1.400l4.200 5.200q4.600 .4 4.600 3v4.600z', c) + P('M-7 -10.600l2.200 -4h4.400v4zM.8 -10.600v-4h4.200l3 4z', '$w') + P('M-11.500 -3a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0M4.500 -3a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0', '#2b2f3f') + P('M-9.200 -3a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0 -2.400 0M6.800 -3a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0 -2.400 0', '#d5dce0') + f(ev, Q(-1, -19, 3, 2, '#5bc0eb', 0.8)));
const muro = (x0, x1, c, pt) => P(`M${x0} 0v-8h${pt - 7 - x0}v8zM${pt + 7} 0v-8h${x1 - pt - 7}v8z`, c) + S(`M${x0} -8.500H${pt - 7}M${pt + 7} -8.500H${x1}`, cla(c, 0.35), 1.4) + `<g class="vi_p">${S(`M${pt - 6} 0v-9M${pt - 3} 0v-9M${pt} 0v-9M${pt + 3} 0v-9M${pt + 6} 0v-9M${pt - 6} -8.400h12`, '#5b6f80', 1)}</g>`;
const cerca = (x0, x1, c = '#ffffff') => { let s = ''; for (let x = x0; x <= x1; x += 5) s += `M${x} 0v-6.400`; return S(s, c, 1.8) + S(`M${x0 - 1} -4.600H${x1 + 1}M${x0 - 1} -2H${x1 + 1}`, c, 1); };
const telhas = (x0, x1, y, h) => { let s = ''; for (let i = 1; i < 3; i++) s += `M${n(x0 + i * 4.2)} ${n(y - h * i / 3)}H${n(x1 - i * 4.2)}`; return S(s, '#000000', 0.8, ' opacity=".14"'); };
const placaSol = (x, y, w) => P(`M${x} ${y}l3 -6h${w}l3 6z`, '#2f4d7a') + S(`M${n(x + 1.5)} ${y - 3}h${w + 3}M${n(x + w / 2 + 3)} ${y}v-6`, '#8fb7e0', 0.6);

// uma casa: corpo, telhado do jeito do país, porta e janelas
const ESTILO = { BR: 'br', PT: 'med', ES: 'med', IT: 'med', MX: 'cor', AO: 'cor', AR: 'cor', US: 'mad', CA: 'mad', AU: 'mad', JP: 'ori', KR: 'ori', GB: 'tij', DE: 'tij', FR: 'tij', BO: 'bo' };
const PAREDE = { br: ['#f7d774', '#f4a988', '#9fd0c4', '#f6ead2', '#a9c8e8', '#e8b8cc'], med: ['#fff6e6', '#f6e2bd', '#fbe9b8', '#f7d9c4'], cor: ['#f29a8b', '#f6c65f', '#8ec9d8', '#a5d39a', '#e8a0c0'], mad: ['#f4f1ea', '#b9d0dc', '#dfe3c4', '#e9c9b4', '#c9d9c4'], ori: ['#f3e9d8', '#e9e0cf', '#dfe3e0'], tij: ['#b8705a', '#c98a6e', '#e9dcc4', '#a8604c'], bo: ['#f7d3e2', '#d9cdf2', '#fbe9b8', '#cfe8e2'] };
const TELHA = { br: '#c96a48', med: '#cf7450', cor: '#b85a44', mad: '#6d7c86', ori: '#566570', tij: '#5f5a66', bo: '#7a5ab0' };
const corpoCasa = (x0, w, h, par, est, and) => {
  let s = Q(x0, -h, w, h, par);
  if (est === 'mad') { let l = ''; for (let y = 5; y < h; y += 4.5) l += `M${x0} ${-y}h${w}`; s += S(l, '#000000', 0.5, ' opacity=".12"'); }
  if (est === 'tij') { let l = ''; for (let y = 4; y < h; y += 4) l += `M${x0} ${-y}h${w}`; s += S(l, '#ffffff', 0.6, ' stroke-dasharray="4 1.200" opacity=".22"'); }
  if (est === 'br' || est === 'cor') s += Q(x0, -5, w, 5, esc(par, 0.16));
  if (and) s += S(`M${x0} ${n(-h / 2)}h${w}`, cla(par, 0.5), 1.4);
  return s;
};
const telhado = (x0, w, h, est, c) => {
  const x1 = x0 + w;
  if (est === 'cor') return Q(x0 - 1, -h - 3.6, w + 2, 4, cla(c, 0.25)) + S(`M${x0 + 3} ${-h - 3.6}v-3M${x1 - 3} ${-h - 3.6}v-3`, '#8a6a4e', 0.9);
  if (est === 'ori') return P(`M${x0 - 7} ${-h + 1}Q${x0 + 2} ${-h - 2} ${x0 + 7} ${-h - 11}H${x1 - 7}Q${x1 - 2} ${-h - 2} ${x1 + 7} ${-h + 1}z`, c) + S(`M${x0 + 6} ${-h - 11}H${x1 - 6}`, cla(c, 0.25), 2);
  if (est === 'tij' || est === 'mad' || est === 'bo') return P(`M${x0 - 4} ${-h}L${x0 + w / 2} ${n(-h - w * (est === 'mad' ? 0.36 : 0.46))}L${x1 + 4} ${-h}z`, c) + S(`M${x0 - 4} ${-h}L${x0 + w / 2} ${n(-h - w * (est === 'mad' ? 0.36 : 0.46))}L${x1 + 4} ${-h}`, cla(c, 0.3), 1.5);
  return P(`M${x0 - 5} ${-h}L${x0 + 8} ${-h - 12}H${x1 - 8}L${x1 + 5} ${-h}z`, c) + telhas(x0 - 5, x1 + 5, -h, 12);
};

// ======================================================================
// LUGARES — cada um devolve { tipo, s, x0, x1 (onde a gente fica), cx, cs (a cidade), hot }
// Coordenadas: a cena tem 360 x 92; o chão da casa fica em y = 76 e a gente pisa em y = 87.
// ======================================================================
const GY = 76, PY = 87.5;
const L = VA.L = {};
const hot = (k, x, y, w, h) => ({ k, x, y, w, h });
const est = d => ESTILO[d.p] || 'br';
const parede = (d, V) => { const a = PAREDE[est(d)]; return d.ob && d.ob.pin != null ? a[(Math.floor(V() * a.length) + d.ob.pin) % a.length] : um(V, a); };

// a casa dos pais e a casa comum
const casaBase = (d, V, R, o = {}) => {
  const e = est(d), par = parede(d, V), tel = TELHA[e], w = o.w || 66, h = o.h || 27, x = o.x || 60, x0 = -w / 2;
  const venez = e === 'med' ? '#5f8f7a' : e === 'mad' ? '#4f6f8a' : e === 'bo' ? '#c94f7c' : null;
  const fm = e === 'br' && !o.and ? [0, 0, 1, 1, 2][Math.floor(V() * 5)] : 0; // quatro águas, duas águas com varandinha, ou laje
  let s = corpoCasa(x0, w, h, par, e, o.and) + (fm === 1 ? P(`M${x0 - 5} ${-h + 1}L${x0 + w * 0.36} ${-h - 17}L${x0 + w * 0.74} ${-h + 1}z`, tel) + P(`M${x0 + w * 0.36} ${-h - 17}H${-x0 - 6}L${-x0 + 5} ${-h + 1}H${x0 + w * 0.74}z`, esc(tel, 0.12)) + S(`M${x0 - 5} ${-h + 1}L${x0 + w * 0.36} ${-h - 17}L${x0 + w * 0.74} ${-h + 1}`, cla(tel, 0.35), 1.5) + C(x0 + w * 0.36, -h - 6, 2.4, '#ffffff') : fm === 2 ? Q(x0 - 2, -h - 4, w + 4, 5, cla(par, 0.45)) + Q(x0 + 6, -h - 17, 24, 13, cla(par, 0.2)) + Q(x0 + 4, -h - 19, 28, 3, cla(par, 0.5)) + jan(x0 + 13, -h - 14, 9, 7) + S(`M${x0 + 33} ${-h - 4}v-6M${x0 + 41} ${-h - 4}v-6M${x0 + 49} ${-h - 4}v-6M${-x0} ${-h - 4}v-6M${x0 + 32} ${-h - 10}H${-x0 + 1}`, '#ffffff', 1) : telhado(x0, w, h, e, tel));
  const cp = um(V, ['#8a5a34', '#4f6f8a', '#a8443c', '#4f8f7a', '#6b4a7a']);
  const jy = o.and ? -h + 5 : -h + 8;
  if (o.and) s += jan(x0 + 7, jy, 10, 9, { v: venez }) + jan(-x0 - 17, jy, 10, 9, { v: venez }) + Q(x0 + 4, -h / 2 - 3.4, 16, 3.4, '#ffffff') + S(`M${x0 + 5} ${n(-h / 2 - 3)}v-3.600M${x0 + 9} ${n(-h / 2 - 3)}v-3.600M${x0 + 13} ${n(-h / 2 - 3)}v-3.600M${x0 + 19} ${n(-h / 2 - 3)}v-3.600M${x0 + 4} ${n(-h / 2 - 6.6)}h16`, '#ffffff', 1);
  const px = o.and ? 2 : -4;
  s += porta(px, 9.5, 16, cp);
  if (o.and) s += Q(x0 + 4, -14, 24, 14, '#dfe3e4') + S(`M${x0 + 4} -10.500h24M${x0 + 4} -7h24M${x0 + 4} -3.500h24`, '#b9c4cb', 0.8) + jan(-x0 - 17, -14, 10, 8, { v: venez });
  else s += jan(x0 + 8, -h + 8, 13, 10, { v: venez, fl: e === 'med' || e === 'tij' || (d.ob && d.ob.jar) }) + jan(-x0 - 20, -h + 8, 13, 10, { v: venez, fl: e === 'med' || (d.ob && d.ob.jar) });
  if (fm === 1) s += P(`M${px - 6} -18h22l3 4h-28z`, tel) + S(`M${px - 6.500} -14v14M${px + 16.500} -14v14`, '#ffffff', 1.6);
  const topo = -h - (e === 'cor' || fm === 2 ? 4 : fm === 1 ? 15 : 12);
  if (e === 'br' || e === 'cor') s += Q(-x0 - 22, topo - 7, 12, 8, '#4d8fd0', 1.5) + Q(-x0 - 23, topo - 8.4, 14, 2.4, '#3f77b0', 1) + S(`M${x0 + 16} ${topo}v-11M${x0 + 11} ${topo - 9}h10M${x0 + 12.5} ${topo - 6}h7`, '#5b6f80', 0.9);
  if (e === 'tij' || e === 'mad') { const ch = P(`M${-x0 - 18} ${-h - 6}v-18h7v14z`, '#a8604c'); s = ch + s; }
  return { s, x, w, h, topo, cp, x0, px, e, par, fm };
};
const extraCasa = (d, k) => { // o que a vida deixou na casa
  let s = ''; const o = d.ob || {};
  if (d.y >= 2046 || o.sol) s += k.e === 'cor' ? placaSol(k.x0 + 24, k.topo, 16) : k.fm ? placaSol(-k.x0 - 26, k.fm === 2 ? -k.h - 4 : k.topo + 9, 15) : k.e === 'br' || k.e === 'med' ? placaSol(k.x0 + 20, k.topo + 9.6, 16) : '';
  return s;
};

L.pais = (d, V, R) => {
  const k = casaBase(d, V, R), al = V() < 0.5; let s = k.s + extraCasa(d, k), H = [];
  const bot = al ? varal(k.x0 + k.w + 6, 30, 17, R, d.fr) : arvQ(d, k.x0 + k.w + 18, 9);
  let f0 = '';
  if (k.e === 'br' || k.e === 'cor') f0 = G(k.x, GY + 3, muro(-46, 44, esc(k.par, 0.1), k.px + 5));
  else if (k.e === 'mad') f0 = G(k.x, GY + 3, cerca(-44, -8)) + G(k.x + 34, GY + 2, S('M0 0v-8', '#8a6a4e', 1.6) + Q(-4, -12, 8, 5, '#d4453c', 2));
  H.push(hot('janela', k.x + k.x0 + 4, GY - k.h + 4, 24, 20), al ? hot('varal', k.x + k.x0 + k.w + 6, GY - 22, 32, 24) : hot('arvore', k.x + k.x0 + k.w + 6, GY - 32, 26, 32));
  return { tipo: 'fora', s: G(k.x, GY, vz(d, bot, al ? 'varal' : 'arvore') + s + vz(d, olho(d, k.x0 + 14.5, -k.h + 18), 'janela')) + f0, x0: 138, x1: 322, cx: 246, cs: 1.02, hot: H, k };
};
// quem está na janela: some atrás do parapeito até alguém tocar
const olho = (d, x, y) => { if (d.mudo) return ''; const c = d.nb || { a: 60, f: true, pele: '#e3a878', cab: '#e6e6ec', c: 'cq', l: 1, cor: '#8e5cf0', baixo: '#33405e', careca: 0 }; const alt = c.a < 14 ? 20 : 32; return `<svg x="${n(x - 7)}" y="${n(y - 11)}" width="14" height="11" viewBox="-9 -18 18 14.100" overflow="hidden"><g class="vi_s">${G(0, alt - 2.4, VA.pessoa(Object.assign({}, c, { bd: '' }), '', { oi: 1, fixo: 1 }))}</g></svg>`; };
const vz = (d, s, k) => (d.mudo ? s : `<g class="vi_t" data-k="${k}">${s}</g>`);
// árvore do lugar, na estação certa
const arvQ = (d, x, r, y = 0) => {
  const k = d.ct.k, c = d.pal;
  if (d.neve) return G(x, y, S(`M0 0v${-r * 1.4}M0 ${n(-r * 0.9)}l${n(-r * 0.6)} ${n(-r * 0.9)}M0 ${n(-r * 1.1)}l${n(r * 0.6)} ${n(-r * 0.9)}M0 ${n(-r * 1.3)}V${n(-r * 2.3)}`, '#8a6a4e', 1.7, ' stroke-linecap="round"') + S(`M${n(-r * 0.7)} ${n(-r * 1.9)}h4M${n(r * 0.4)} ${n(-r * 2.1)}h4M-1.500 ${n(-r * 2.4)}h3`, '#ffffff', 1.8, ' stroke-linecap="round"'));
  if (d.ct.t === 'mar' && k === 'q') return G(x, y, cop(-2, r * 3.1, 1, c.V));
  if (d.ct.t === 'sertao') return G(x, y, d.e === 'v' ? arv(0, r, '#7cb35c', '#9ccf70') : S(`M0 0q1 ${n(-r)} -1 ${n(-r * 1.6)}M0 ${n(-r)}l${n(r * 0.8)} ${n(-r)}M-1 ${n(-r * 1.3)}l${n(-r * 0.8)} ${n(-r * 0.8)}`, '#9a7a5a', 1.8, ' stroke-linecap="round"') + mand(r * 1.3, r * 1.5));
  if (d.ct.t === 'cerrado' && d.e === 'i') { const i = Math.floor(d.v % 3), a = [['#ffcf3d', '#ffe27a'], ['#e677ad', '#f7a8cc'], ['#f4eef2', '#ffffff']][i]; return G(x, y, arv(0, r, a[0], a[1])); }
  if (d.e === 'p' && (d.p === 'JP' || d.p === 'KR')) return G(x, y, arv(0, r, '#f7a8c4', '#fcd0e0'));
  return G(x, y, arv(0, r, c.V, c.v));
};

L.casa = (d, V, R) => {
  const k = casaBase(d, V, R, { w: 70, h: 28 }), o = d.ob || {}; let s = k.s + extraCasa(d, k); const H = [hot('janela', k.x + k.x0 + 4, GY - k.h + 4, 24, 20)];
  let f0 = '', bot = '';
  const xq = k.x0 + k.w + 8;
  if (o.pis) { f0 += G(k.x + xq + 16, GY + 3, P('M-20 0l5 -6h30l5 6z', '#5bc0eb') + S('M-20 0l5 -6h30l5 6z', '#ffffff', 1.4) + S('M-8 -3h8M4 -2h7', '#d9f4fc', 1)); H.push(hot('piscina', k.x + xq - 6, GY - 14, 44, 20)); }
  else if (o.car) { bot = G(xq + 16, 2, carro(0, o.car, d.y >= 2045)); H.push(hot('carro', k.x + xq, GY - 18, 34, 22)); }
  else { bot = arvQ(d, xq + 14, 9.5); H.push(hot('arvore', k.x + xq + 2, GY - 34, 26, 34)); }
  if (o.jar) f0 += G(k.x, GY + 2, S('M-34 -1.500h22M12 -1.500h20', '#e8604f', 2.6, ' stroke-dasharray=".1 4" stroke-linecap="round"') + S('M-32 -2.500h22M14 -2.500h20', '#ffd166', 2.2, ' stroke-dasharray=".1 4" stroke-linecap="round"') + S('M-35 .4h24M11 .4h22', d.pal.V, 2.2));
  else if (k.e === 'mad' || k.e === 'tij') f0 += G(k.x, GY + 3, cerca(-40, -9)) ;
  return { tipo: 'fora', s: G(k.x, GY, vz(d, bot, o.car && !o.pis ? 'carro' : 'arvore') + s + vz(d, olho(d, k.x0 + 14.5, -k.h + 18), 'janela')) + vz(d, f0, 'piscina'), x0: 146, x1: 324, cx: 250, cs: 1.02, hot: H, k };
};
L.sobrado = (d, V, R) => {
  const k = casaBase(d, V, R, { w: 58, h: 41, and: 1, x: 58 }), o = d.ob || {}; let s = k.s + extraCasa(d, k), H = [hot('janela', k.x + k.x0 + 2, GY - k.h + 1, 24, 22)], xq = k.x0 + k.w;
  const bot = o.car ? G(xq + 20, 2, carro(0, o.car, d.y >= 2045)) : arvQ(d, xq + 16, 10); H.push(hot(o.car ? 'carro' : 'arvore', k.x + xq + 4, GY - (o.car ? 18 : 34), 32, o.car ? 22 : 34));
  return { tipo: 'fora', s: G(k.x, GY, vz(d, bot, o.car ? 'carro' : 'arvore') + s + vz(d, olho(d, k.x0 + 12, -k.h + 14), 'janela')), x0: 142, x1: 324, cx: 250, cs: 1.02, hot: H, k };
};
// casa do filho (ou de quem acolheu): a mesma casa, com uma cadeira de balanço na varanda
L.filho = (d, V, R) => {
  const r = L.casa(d, V, R); r.s += G(118, GY + 6, vz(d, `<g class="vi_c">${S('M-7 0q7 3 14 0M-5 -.6l1 -8h8l1 8M-4 -8l-2.600 -10h7', '#8a5a34', 1.6, ' stroke-linecap="round" stroke-linejoin="round"')}${P('M-4 -8.600h8v-2h-8z', '#e8604f')}</g>`, 'balanco')); r.hot = r.hot.slice(0, 1).concat(hot('balanco', 104, GY - 16, 28, 26)); r.x0 = 158; return r;
};
L.vila = (d, V, R) => { // vila militar: todas iguais
  const c = '#e9e3c9', um1 = x => G(x, GY, Q(-16, -17, 32, 17, c) + P('M-19 -17l5 -8h28l5 8z', '#6f8a5c') + porta(-3, 7, 12, '#4f6b48') + jan(-13, -13, 7, 6) + jan(7, -13, 7, 6));
  return { tipo: 'fora', s: um1(14) + um1(56) + um1(98) + G(30, GY + 4, S('M0 0v-46', '#e6ebee', 1.4) + vz(d, `<g class="vi_b">${P('M.6 -46q9 -3 17 1v9q-8 -4 -17 -1z', '#3f9a5c')}</g>`, 'bandeira')) + S(`M-8 ${GY + 3}h126`, '#ffffff', 2, ' stroke-dasharray="5 4"'), x0: 142, x1: 322, cx: 252, cs: 1, hot: [hot('bandeira', 22, GY - 46, 32, 30), hot('janela', 82, GY - 28, 34, 28)] };
};
L.sitio = (d, V, R) => {
  const par = um(V, ['#fff3dd', '#f6e2bd', '#dcebe4']), B2 = B.sys.sitioCena, bx = (k, x, y, q, c, fl) => (B2 ? B2.bicho(k, x, y, q, c, fl).replace(/ class="[^"]*"/g, '') : '');
  const casaS = Q(-34, -20, 62, 20, par) + P('M-42 -19L-28 -34H22L36 -19z', '#b8623f') + telhas(-42, 36, -19, 15) + S('M-38 0v-19M-26 0v-19M20 0v-19M32 0v-19', '#7a4a30', 1.8) + S('M-38 -5h12M20 -5h12', '#7a4a30', 1.2) + porta(-6, 9, 14, '#4f8f7a') + jan(-21, -15, 10, 8, { m: '#4f8f7a' }) + jan(8, -15, 10, 8, { m: '#4f8f7a' }) + P('M10 -30v-9h5v11z', '#a8604c') + G(12, -42, `<g class="vi_f">${P('M0 0q-4 -3 0 -7q5 -3 2 -8q7 4 4 9q-3 4 -6 6z', '#ffffff', ' opacity=".7"')}</g>`);
  const pom = [[118, 10], [136, 8]].map(q => G(q[0], GY - 2, arv(0, q[1], '#5a9a4e', '#7cb860') + P('M-4 -15a1.400 1.400 0 1 0 .1 0M2 -12a1.400 1.400 0 1 0 .1 0M4 -18a1.400 1.400 0 1 0 .1 0', '#ff8a3d'))).join('');
  return { tipo: 'fora', campo: 1, s: vz(d, pom, 'pomar') + G(58, GY, casaS) + G(20, GY + 6, S('M-28 0v-7M-14 0v-7M0 0v-7M-30 -5h32M-30 -2.500h32', '#a9784d', 1.5)) + vz(d, bx('gal', 104, GY + 9, 1, '#ffffff') + bx('gal', 117, GY + 11, .8, '#c98a4b', 1), 'galinha') + G(300, GY - 1, bx('vac', 0, 0, .74, '#ffffff', 1)), x0: 150, x1: 280, cx: 250, cs: 0.62, hot: [hot('galinha', 92, GY - 8, 36, 22), hot('pomar', 106, GY - 34, 42, 26), hot('vaca', 282, GY - 22, 36, 24)], chao: 'terra' };
};
L.praia = (d, V, R) => {
  const c = um(V, ['#ffffff', '#bfe3ee', '#ffe3a4']);
  const s = S('M-26 0v-9M-8 0v-9M10 0v-9M28 0v-9', '#8a6a4e', 2) + Q(-32, -11, 66, 3, '#c99a6a') + Q(-26, -28, 50, 17, c) + P('M-32 -27L0 -44L30 -27z', '#d9a45f') + S('M-32 -27L0 -44L30 -27', '#b8803f', 1.6) + porta(-4, 9, 13, '#4d8fd0').replace(/y="-13"/, 'y="-24"').replace(/cy="-6"/, 'cy="-17"') + jan(-21, -24, 11, 8, { v: '#4d8fd0' }) + jan(11, -24, 9, 8);
  const rede = G(112, GY + 4, S('M-20 0v-24M20 0v-24', '#a98a68', 2) + `<g class="vi_c">${P('M-19 -20Q0 -2 19 -20Q0 -10 -19 -20z', '#ff8a7a')}${S('M-19 -20Q0 -2 19 -20', '#ffffff', 1)}</g>`);
  return { tipo: 'fora', areia: 1, s: G(12, GY - 2, cop(0, 40, -1, d.pal.V)) + G(56, GY, s) + vz(d, rede, 'rede') + vz(d, G(300, GY + 5, S('M0 0v-26', '#ffffff', 1.4) + P('M-17 -22Q0 -38 17 -22z', '#ff6f61') + P('M-6 -23Q0 -36 6 -23z', '#ffffff') + P('M8 0l3 -4h13l-2 4z', '#5bc0eb')), 'guarda'), x0: 150, x1: 278, cx: 226, cs: 0.72, hot: [hot('rede', 90, GY - 22, 44, 28), hot('guarda', 282, GY - 30, 38, 38)] };
};
L.mansao = (d, V, R) => {
  const c = um(V, ['#fbf6ea', '#f3e6d2', '#eef2f4']);
  const s = Q(-52, -30, 104, 30, c) + Q(-20, -38, 40, 38, cla(c, 0.4)) + P('M-23 -38L0 -50L23 -38z', cla(c, 0.6)) + S('M-23 -38L0 -50L23 -38z', '#d9c9a4', 1.2) + S('M-14 0v-37M-5 0v-37M5 0v-37M14 0v-37', '#ffffff', 3) + Q(-54, -33, 34, 3.4, '#d9c9a4') + Q(20, -33, 34, 3.4, '#d9c9a4') + porta(-3.500, 7, 15, '#7a4a30') + [-47, -34, 25, 38].map(x => jan(x, -26, 7, 9) + jan(x, -11, 7, 9)).join('');
  const fon = G(126, GY + 4, P('M-14 0q0 -6 4 -6h20q4 0 4 6z', '#d5dce0') + Q(-1.500, -16, 3, 11, '#c3cdd2') + P('M-7 -16h14l-3 3.400h-8z', '#d5dce0') + `<g class="vi_g">${S('M0 -17q-8 -9 -9 9M0 -17q8 -9 9 9M0 -17q-3 -8 -5 1M0 -17q3 -8 5 1', '#9fdcf2', 1.4)}</g>`);
  return { tipo: 'fora', grama: 1, s: G(4, GY, cop(0, 38, -1, d.pal.V)) + G(62, GY, s) + vz(d, fon, 'fonte') + G(312, GY + 1, cipr(0, 24, d.pal.V) + cipr(9, 19, d.pal.V)) + G(62, GY + 3, S('M-58 -1h44M14 -1h44', d.pal.V, 4, ' stroke-linecap="round"')), x0: 154, x1: 306, cx: 254, cs: 0.9, hot: [hot('fonte', 108, GY - 18, 36, 26), hot('mansao', 40, GY - 42, 44, 40)] };
};
L.castelo = (d, V, R) => {
  const c = '#c9c1b4', e = '#b0a698', ame = (x, w, y) => { let s = ''; for (let i = 0; i < w - 2; i += 6) s += `M${x + i} ${y}h3.600v-4h-3.600z`; return P(s, c); };
  const t = (x, h, w, cor) => Q(x, -h, w, h, e) + P(`M${x - 2} ${-h}h${w + 4}L${x + w / 2} ${-h - 15}z`, cor) + Q(x + w / 2 - 1.5, -h + 6, 3, 6, '$w', 1.5);
  return { tipo: 'fora', grama: 1, s: G(64, GY, t(-20, 46, 13, '#8a5ac0') + t(10, 41, 12, '#8a5ac0') + Q(-40, -26, 80, 26, c) + ame(-40, 80, -26) + t(-50, 36, 15, '#c94f7c') + t(35, 36, 15, '#c94f7c') + P('M-9 0v-12a9 9 0 0 1 18 0v12z', '#6b4a34') + S('M-4.500 0v-18M0 0v-20M4.500 0v-18M-9 -6h18M-9 -12h18', '#4a3426', 0.9) + jan(-28, -18, 6, 7, { m: e }) + jan(20, -18, 6, 7, { m: e }) + vz(d, S('M-13.500 -61v-11', '#8a6a4e', 1) + `<g class="vi_b">${P('M-13 -72q8 -2 13 1v7q-6 -2 -13 0z', '#ffc83d')}</g>`, 'bandeira')) + G(64, GY + 3, P('M-60 -1q60 -5 120 0v3h-120z', '#7fc4de')) + vz(d, G(140, GY + 4, P('M-7 0v-5q0 -9 6 -9t6 5v4l2 5z', '#8b98a5') + C(-1, -17, 4, '#aab6bd') + S('M-4 -17h6', '#2b2f3f', 1.2) + S('M9 0v-26', '#8a6a4e', 1.4) + P('M6 -26h6l-3 -6z', '#c3cdd2')), 'armadura'), x0: 164, x1: 324, cx: 258, cs: 0.86, hot: [hot('bandeira', 36, 0, 32, 26), hot('armadura', 126, GY - 28, 30, 36)] };
};
L.ilha = (d, V, R) => ({ tipo: 'fora', areia: 1, soMar: 1, s: G(18, GY, cop(0, 46, 1, d.pal.V)) + G(34, GY, cop(0, 34, -1, d.pal.V)) + G(76, GY, S('M-20 0v-8M20 0v-8', '#8a6a4e', 2) + Q(-24, -10, 48, 3, '#c99a6a') + Q(-19, -23, 38, 13, '#f3dcae') + P('M-27 -21Q-8 -28 0 -42Q8 -28 27 -21z', '#d9a45f') + S('M-20 -24q14 -5 20 -14q6 9 20 14', '#b8803f', 1) + Q(-4, -20, 8, 10, '#8a5a34') + jan(-15, -19, 7, 6) + jan(8, -19, 7, 6)) + vz(d, G(132, GY + 7, P('M-5 0q-2 -5 5 -5q7 0 5 5z', '#e8604f') + S('M-5 -2q-4 0 -4 -4M5 -2q4 0 4 -4M-3 -4v-2M3 -4v-2', '#e8604f', 1.3, ' stroke-linecap="round"')), 'caranguejo') + vz(d, G(306, GY - 4, vela(0, 26) + S('M-10 1h34', '#ffffff', 1, ' opacity=".7"')), 'veleiro'), x0: 156, x1: 284, cx: 236, cs: 0.5, hot: [hot('caranguejo', 118, GY - 8, 30, 24), hot('veleiro', 296, GY - 34, 36, 36)] });
L.quartel = (d, V, R) => {
  const c = d.f === 'mb' ? '#e6ebee' : d.f === 'fab' ? '#cfdbe6' : '#d9d9b4', r = d.f === 'mb' ? '#3f5f8a' : d.f === 'fab' ? '#4d7fb0' : '#5f7a4a';
  const bc = x => G(x, GY, Q(-22, -18, 44, 18, c) + P('M-25 -18L0 -28L25 -18z', r) + jan(-17, -13, 7, 6) + jan(-5, -13, 7, 6) + jan(8, -13, 7, 6));
  const obj = d.f === 'mb' ? G(300, GY - 9, P('M-34 0h70l-7 9h-56z', '#8b98a5') + P('M-14 0v-7h9v-6h12v6h12v7z', '#aab6bd') + S('M2 -13v-9M-28 -1v-4M24 -1l8 -4', '#6d7c86', 1.4)) : d.f === 'fab' ? `<g transform="translate(300 22) rotate(-10)">${P('M-20 0h32q9 -1 12 -4q-5 -3 -12 -3h-24l-7 -7h-4l3 9z', '#8fa3b0')}${P('M-3 -2l-11 10h6l14 -10z', '#6d7c8c')}</g>` : G(304, GY + 1, P('M-20 -4h40l-4 6h-32z', '#4f6b48') + P('M-16 -5v-6h30l5 6z', '#6f8a5c') + P('M-7 -11v-6h15l2 6z', '#5f7a4a') + S('M-7 -14h-20', '#4f6b48', 2) + S('M-15 -1h.01M-7 -1h.01M1 -1h.01M9 -1h.01M15 -1h.01', '#2b2f3f', 4, ' stroke-linecap="round"'));
  return { tipo: 'fora', patio: 1, s: bc(12) + bc(64) + G(112, GY + 3, vz(d, Q(-7, -25, 14, 25, c) + P('M-10 -25L0 -33L10 -25z', r) + Q(-4, -20, 8, 20, '#3a4148') + G(0, 1, VA.pessoa({ a: 22, f: false, pele: '#a46a3f', cab: r, c: 'mq', l: 1, cor: r, baixo: r, careca: 0 }), 0.72), 'sentinela')) + G(86, GY + 2, S('M0 0v-50', '#e6ebee', 1.4) + vz(d, `<g class="vi_b">${P('M.6 -50q10 -3 19 1v10q-9 -4 -19 -1z', '#3f9a5c')}${P('M10 -48l5 3.600l-5 3.400l-5 -3.400z', '#ffd23f')}</g>`, 'bandeira')) + vz(d, obj, 'tanque'), x0: 146, x1: 276, cx: 226, cs: 0.96, hot: [hot('sentinela', 98, GY - 30, 28, 36), hot('bandeira', 82, GY - 50, 32, 24), hot('tanque', 276, d.f === 'fab' ? 6 : GY - 26, 52, 34)] };
};
L.palacio = (d, V, R) => {
  const c = '#f7eee0', g = '#e0b34a';
  const s = Q(-58, -28, 116, 28, c) + Q(-22, -36, 44, 36, '#fffaf0') + Q(-60, -31, 120, 3.6, g) + P('M-24 -36h48l-6 -8h-36z', '#6f8a96') + P('M-9 -44a9 10 0 0 1 18 0z', '#6f8a96') + S('M0 -54v-9', '#8a6a4e', 1) + [-52, -41, -30, 24, 35, 46].map(x => jan(x, -25, 6, 9) + jan(x, -11, 6, 8)).join('') + Q(-12, -22, 24, 3, '#ffffff') + S('M-11 -22v-4M-7 -22v-4M-3 -22v-4M1 -22v-4M5 -22v-4M9 -22v-4M-12 -26h24', '#ffffff', 1) + porta(-5, 10, 15, '#8a5a34') + jan(-4, -33, 8, 7);
  const gua = x => G(x, GY + 7, vz(d, S('M-2 -.8v-10M2 -.8v-10', '#2b2f3f', 2.8) + Q(-4.500, -20, 9, 10.5, '#d4362b', 2) + S('M-4 -13h8', '#ffffff', 1.2) + C(0, -23, 3.6, '#e3a878') + Q(-4.200, -35, 8.4, 11, '#2b2f3f', 4) + S('M-1.500 -23h.01M1.500 -23h.01', '#2a2130', 1.1, ' stroke-linecap="round"') + `<g class="vi_n"></g>`, 'guarda_real'));
  return { tipo: 'fora', grama: 1, s: G(68, GY, s + vz(d, `<g class="vi_b">${P('M.6 -63q8 -2 14 1v7q-7 -3 -14 0z', '#c94f7c')}</g>`, 'bandeira')) + G(68, GY + 6, S('M-66 -1h132', '#3a4148', 1) + S(Array.from({ length: 14 }, (_, i) => `M${-64 + i * 9.8} 0v-9`).join(''), '#3a4148', 0.9) + S('M-66 -7h132', g, 1.2)) + gua(140), x0: 162, x1: 322, cx: 258, cs: 0.84, hot: [hot('guarda_real', 126, GY - 28, 28, 38), hot('bandeira', 60, GY - 66, 32, 24)] };
};
L.escola = (d, V, R) => {
  const c = um(V, ['#ffe3a4', '#bfe3ee', '#f7c9bd', '#d6ecc8']), fx1 = um(V, ['#4d8fd0', '#e8604f', '#4f8f7a']);
  const fr = d.c === 'Montreal' ? 'FR' : d.p, nome = d.fac ? { t: VA.NOMEFAC[fr] || 'FACULDADE', w: 46 } : { t: VA.NOMEESC[fr] || 'ESCOLA', w: 34 };
  const s = Q(-54, -28, 108, 28, d.fac ? '#f1e6d2' : c) + Q(-54, -9, 108, 9, d.fac ? '#d9c9a4' : fx1) + Q(-57, -31, 114, 4, '#ffffff') + [-49, -36, 24, 37].map(x => jan(x, -24, 9, 9)).join('') + Q(-18, -38, 36, 38, d.fac ? '#fbf4e4' : cla(c, 0.45)) + P('M-21 -38L0 -48L21 -38z', d.fac ? '#a8604c' : fx1) + f(d.fac, S('M-13 0v-22M13 0v-22', '#ffffff', 3)) + P('M-7 0v-15h14v15z', '#7a5236') + S('M0 0v-15', '#5a3a26', 0.8) + Q(-nome.w / 2, -29, nome.w, 8, '#ffffff', 1) + `<text x="0" y="-22.900" font-size="6.200" font-weight="800" text-anchor="middle" fill="#33405e" font-family="Arial,sans-serif">${nome.t}</text>` + C(0, -39.6, 3.2, '#ffffff') + S('M0 -39.600v-2M0 -39.600h1.500', '#33405e', 0.7);
  const f0 = d.fac ? G(142, GY + 5, vz(d, S('M-4 -3.500a3.500 3.500 0 1 0 .1 0M8 -3.500a3.500 3.500 0 1 0 .1 0', '#33405e', 1.2) + S('M-4 -3.500l4 -7l8 7M0 -10.500h6l2 7M-1.500 -11h3', '#e8604f', 1.2), 'bike')) : G(140, GY + 5, vz(d, S('M0 0v-13', '#8a6a4e', 1.6) + `<g class="vi_c">${P('M-13 -8.500l26 -7v2l-26 7z', '#ffb627')}</g>`, 'gangorra'));
  return { tipo: 'fora', patio: 1, s: G(66, GY, vz(d, s, 'sino')) + f0, x0: 162, x1: 324, cx: 258, cs: 0.9, hot: [hot('sino', 46, GY - 50, 42, 48), hot(d.fac ? 'bike' : 'gangorra', 124, GY - 14, 34, 24)] };
};
L.republica = (d, V, R) => {
  const c = um(V, ['#f6c65f', '#9fd0c4', '#f29a8b', '#c6b6e6']);
  const s = Q(-30, -42, 60, 42, c) + Q(-32, -45, 64, 4, '#ffffff') + jan(-23, -37, 12, 10) + jan(10, -37, 12, 10) + Q(-26, -23, 52, 3, '#ffffff') + S('M-25 -23v-5M-19 -23v-5M-13 -23v-5M-7 -23v-5M-1 -23v-5M5 -23v-5M11 -23v-5M17 -23v-5M25 -23v-5M-26 -28h52', '#7d95a3', 1) + porta(-22, 10, 16, '#4f6f8a') + jan(4, -15, 16, 9) + P('M-20 -29h6v6h-6zM8 -29h7v8h-7zM-4 -29h5v5h-5z', '#ff8a7a') + P('M-9 -29h4v7h-4zM17 -29h5v5h-5z', '#7fb7e0') + S('M-14 -45v-8M-18 -51h8', '#5b6f80', 0.9);
  const sofa = G(112, GY + 6, Q(-15, -10, 30, 8, '#b8705a', 2) + Q(-15, -16, 30, 9, '#c98a6e', 2.5) + Q(-18, -12, 5, 11, '#a8604c', 2) + Q(13, -12, 5, 11, '#a8604c', 2));
  return { tipo: 'fora', s: G(54, GY, vz(d, s, 'republica')) + vz(d, sofa, 'sofa'), x0: 148, x1: 324, cx: 250, cs: 1.02, hot: [hot('republica', 26, GY - 46, 56, 44), hot('sofa', 94, GY - 12, 38, 24)] };
};

// ---------- do alto: varanda de apartamento ----------
const varanda = (d, V, R, o = {}) => {
  const par = um(V, ['#f1dcc0', '#dfe6e4', '#f3cfc0', '#d9dfe9', '#f4e6b8']), cor = um(V, ['#ff8a7a', '#7fb7e0', '#9ad0a8', '#ffd166', '#c6a8e6']);
  const ch = 80; let H = [];
  let s = P('M-70 -40h140v132h-140z', par) + Q(0, 14, 56, 66, '#ffffff', 1) + Q(3, 17, 50, 63, '$w') + S('M28 17v63', '#ffffff', 2.4) + P('M3 17h15q-1 30 -9 62h-6z', cor, ' opacity=".85"') + S('M7 17q0 34 -2 60M12 17q0 26 -5 58', '#ffffff', 0.8, ' opacity=".45"') + Q(63, -6, 7, 98, esc(par, 0.1));
  const tp = o.vidro ? 1 : [0, 0, 1, 2][Math.floor(V() * 4)], vid = tp === 1, x0 = 70, tv = Math.floor(V() * 3), tr = ['niver', 'natal', 'junina', 'copa', 'carnaval', 'bruxa', 'cas', 'form'].includes(d.x) && !o.pis ? 3 : o.pis ? 0 : tv; // guarda-corpo (grade, vidro ou mureta) e o canto da direita (planta, rede ou mesinha)
  const gr = vid ? `<rect x="${x0}" y="58" width="360" height="22" fill="#d9f0f6" opacity=".45"/>` + S(`M${x0} 57.500H430`, '#e6ebee', 2.4) + S('M126 58v22M190 58v22M254 58v22M318 58v22', '#e6ebee', 1) : tp === 2 ? P(`M${x0} 59h360v22h-360z`, cla(par, 0.25)) + S(`M${x0} 58H430`, '#ffffff', 3.4) + S('M112 65v12M116 65v12M120 65v12M176 65v12M180 65v12M184 65v12M240 65v12M244 65v12M248 65v12M304 65v12M308 65v12M312 65v12', esc(par, 0.22), 1.8) : S(Array.from({ length: 46 }, (_, i) => `M${x0 + 4 + i * 8} 58v23`).join(''), '#5b6f80', 1.1) + S(`M${x0} 57.500H430`, '#4a5b6a', 2.8);
  s += gr + P(`M-70 ${ch}h500v30h-500z`, o.piso || um(V, ['#d9b48a', '#cfc6b8', '#c98a6a', '#b9c4c4'])) + S(`M-70 ${ch + 0.5}h500`, '#000000', 1.2, ' opacity=".12"') + S('M100 81l-6 14M150 81l-3 14M200 81v14M250 81l3 14M300 81l6 14', '#000000', 0.6, ' opacity=".12"');
  const pl = d.ob && d.ob.var;
  s += vz(d, `<g class="vi_v">${vaso(88, 57, '#c9694a', '#4f9a5c')}</g>` + G(103, 56.5, `<g class="vi_c">${gato(GATO[d.v % 5])}</g>`), 'gato');
  H.push(hot('gato', 78, 34, 36, 26));
  if (o.pis) { s += vz(d, G(306, ch + 7, P('M-46 0l8 -9h70l10 9z', '#4fb6e3') + S('M-46 0l8 -9h70l10 9z', '#ffffff', 1.6) + S('M-24 -4h14M4 -3h16', '#d9f4fc', 1.2)), 'piscina'); H.push(hot('piscina', 262, ch - 8, 84, 22)); }
  else if (tr === 1) { s += vz(d, G(322, ch + 5, S('M-26 -30h.01M27 -33h.01', '#8a6a4e', 3, ' stroke-linecap="round"') + `<g class="vi_c">${P('M-26 -30Q0 -1 27 -33Q2 -14 -26 -30z', um(V, ['#ff8a7a', '#5bc0eb', '#9ad0a8']))}${S('M-26 -30Q0 -1 27 -33', '#ffffff', 1.2)}${S('M-14 -18v3M-6 -14v3M3 -13v3M12 -17v3', '#ffffff', 0.9)}</g>`) + G(352, ch + 6, vaso(0, 0, '#c9694a')), 'rede'); H.push(hot('rede', 300, ch - 28, 46, 34)); }
  else if (tr === 3) { }
  else if (tr === 2) { s += vz(d, G(332, ch + 7, S('M-9 0v-9M9 0v-9', '#5b6066', 1.6) + Q(-12, -11, 24, 2.4, '#ffffff', 1) + S('M-20 0v-7h6v7M-20 -7v-9M20 0v-7h-6v7M20 -7v-9', um(V, ['#e8604f', '#2bb3a3', '#ffb627']), 1.8, ' stroke-linejoin="round"') + `<g class="vi_v">${P('M-3 -11h6l-.8 -5h-4.400z', '#5bc0eb')}${S('M-1 -16l-2 -5M0 -16v-6M1 -16l2.500 -5', '#4f9a5c', 1.1)}${S('M-3 -21h.01M0 -22.500h.01M3.500 -21h.01', '#f2709c', 2.6, ' stroke-linecap="round"')}</g>`), 'mesinha'); H.push(hot('mesinha', 310, ch - 18, 44, 30)); }
  else { s += vz(d, G(330, ch + 6, P('M-6 0l-1.600 -10h15l-1.600 10z', um(V, ['#4d8fd0', '#c9694a', '#6d7c86'])) + S('M0 -10q-9 -6 -10 -16M0 -10q-2 -12 -4 -22M1 -10q4 -10 5 -21M2 -10q9 -5 11 -13M0 -10q0 -8 1 -15', '#4f9a5c', 2.4, ' stroke-linecap="round"')) + f(pl, G(352, ch + 4, vaso(0, 0, '#ffd166')) + S('M150 -2q4 10 0 14M156 -2q-3 8 2 18M163 -2q3 8 -1 12M330 -2q4 12 -1 18M338 -2q-3 9 2 14', '#4f9a5c', 2, ' stroke-linecap="round"')), 'planta'); H.push(hot('planta', 314, ch - 28, 36, 36)); }
  if (d.fr) s += G(0, 0, S('M120 24H214', '#d9d9d9', 0.7));
  return { tipo: 'alto', s, x0: 128, x1: o.pis ? 256 : 306, cx: 218, cs: o.cs || 1.16, cy: o.cy || 58, hot: H, py: 89 };
};
L.apto = (d, V, R) => varanda(d, V, R);
L.paisap = (d, V, R) => varanda(d, V, R);
L.cobertura = (d, V, R) => varanda(d, V, R, { vidro: 1, pis: 1, cs: 1.04, cy: 59, piso: '#e3d3b8' });

// ---------- de dentro: parede com um buraco por onde se vê a cidade ----------
const dentro = (d, o) => {
  const [x, y, w, h] = o.j, r = o.r || 1;
  let s = P(`M-90 -40h540v140h-540zM${x} ${y}v${h}h${w}v${-h}z`, o.par, ' fill-rule="evenodd"') + (o.papel || '');
  s += P(`M-90 ${o.ch || 78}h540v30h-540z`, o.piso) + S(`M-90 ${o.ch || 78}h540`, o.rod || '#ffffff', 1.8);
  if (o.mold !== null) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${o.mold || '#ffffff'}" stroke-width="3"/>` + f(!o.semCruz, S(`M${n(x + w / 2)} ${y}v${h}`, o.mold || '#ffffff', 1.8)) + f(o.peit !== null, Q(x - 4, y + h, w + 8, 3, cla(o.mold || '#ffffff', 0.2)));
  if (d.noite) s = s.replace('__L__', '');
  return s;
};
L.kit = (d, V, R) => {
  const par = um(V, ['#f1dcc0', '#cfe0dc', '#f3cfc0', '#d5d3ea', '#dbe6c4']), cb = um(V, ['#4d7cfe', '#ff8a3d', '#8e5cf0', '#2bb3a3']);
  let s = dentro(d, { j: [136, 10, 116, 46], par, piso: '#c99a6e', mold: '#ffffff' });
  s += P('M130 7h132', '#8a6a4e') + S('M128 7h132', '#8a6a4e', 1.8) + P('M130 7h16q0 26 -9 47h-7zM258 7h-16q0 26 9 47h7z', cb, ' opacity=".85"');
  const gel = G(24, 84, Q(-14, -46, 28, 46, '#eef2f4', 3) + S('M-14 -29h28', '#c3cdd2', 1.2) + S('M9 -41v7M9 -24v9', '#9aa6b2', 1.8) + Q(-9, -42, 5, 5, '#ff8a7a') + Q(-2, -39, 5, 4, '#ffd166') + Q(-8, -24, 6, 6, '#7fb7e0'));
  const fog = G(62, 84, Q(-18, -24, 36, 24, '#dfe3e4', 1) + Q(-19, -26, 38, 3, '#8b98a5') + Q(-12, -18, 24, 13, '#5b6f80', 1) + `<g class="vi_v">${Q(-9, -33, 13, 7, '#d4453c', 1)}${S('M4 -31h7', '#3a4148', 1.6)}</g>` + `<g class="vi_f">${S('M-5 -36q-2 -3 0 -5M0 -36q-2 -3 0 -5', '#ffffff', 1.3, ' opacity=".8"')}</g>`);
  const cama = G(306, 86, Q(-34, -10, 72, 8, '#a9784d', 1) + Q(-34, -17, 70, 9, cb, 3) + Q(18, -21, 18, 8, '#ffffff', 3) + Q(34, -30, 4, 30, '#8a5a34', 1) + S('M-32 -2v3M34 -2v3', '#8a5a34', 2));
  s += vz(d, gel, 'geladeira') + vz(d, fog, 'fogao') + cama + vz(d, `<g class="vi_v">${vaso(160, 56, '#ffd166', '#4f9a5c')}</g>`, 'vaso') + f(d.ob && d.ob.dec, Q(94, 18, 16, 20, '#ffffff', 1) + Q(96, 20, 12, 16, '#ffb547') + C(102, 26, 3, '#e8604f'));
  return { tipo: 'dentro', s, x0: 104, x1: 252, cx: 194, cs: 0.8, cy: 55, hot: [hot('geladeira', 6, 36, 36, 48), hot('fogao', 44, 48, 38, 36), hot('vaso', 148, 38, 26, 22)], py: 89 };
};
L.quarto = (d, V, R) => { // quarto alugado na casa de alguém: papel de parede florido e colcha de crochê
  const flo = S(Array.from({ length: 5 }, (_, j) => Array.from({ length: 22 }, (_, i) => `M${-60 + i * 22 + (j % 2) * 11} ${-2 + j * 18}h.01`).join('')).join(''), '#e9a8a0', 3.4, ' stroke-linecap="round"');
  const j = [150, 12, 96, 44];
  let s = P(`M-90 -40h540v140h-540zM${j[0]} ${j[1]}v${j[3]}h${j[2]}v${-j[3]}z`, '#f7ead0', ' fill-rule="evenodd"') + `<g opacity=".7">${flo.replace(/M(\d+) (\d+)h\.01/g, (m, x, y) => (+x > 144 && +x < 252 && +y > 6 && +y < 62 ? '' : m))}</g>`;
  s += P('M-90 78h540v30h-540z', '#a9784d') + `<rect x="150" y="12" width="96" height="44" fill="none" stroke="#8a5a34" stroke-width="3.600"/>` + S('M198 12v44M150 34h96', '#8a5a34', 2) + P('M146 10h22q-2 20 -14 26h-8zM250 10h-22q2 20 14 26h8z', '#ffffff', ' opacity=".9"') + Q(144, 56, 108, 3.4, '#a9784d');
  s += vz(d, G(74, 86, Q(-46, -12, 84, 10, '#8a5a34', 1) + Q(-44, -19, 80, 10, '#f29aa8', 3) + S('M-40 -14h72', '#ffffff', 3, ' stroke-dasharray="3 3"') + Q(-42, -24, 20, 8, '#ffffff', 3) + Q(-48, -34, 4, 34, '#6b4a34', 1)), 'colcha') + vz(d, G(120, 40, Q(-9, -12, 18, 22, '#8a5a34', 1) + Q(-7, -10, 14, 18, '#f3dcae') + C(0, -4, 3.4, '#e3a878') + P('M-5 8q5 -9 10 0z', '#5b6f80')), 'retrato') + vz(d, G(300, 86, Q(-16, -22, 32, 22, '#8a5a34', 1) + S('M-14 -14h28M-14 -7h28', '#6b4a34', 1) + Q(-9, -36, 18, 14, '#3a4148', 2) + Q(-7, -34, 11, 10, '#9fc3d4', 1) + S('M0 -36l-5 -7M0 -36l5 -7', '#5b6f80', 0.9)), 'tv');
  return { tipo: 'dentro', s, x0: 134, x1: 270, cx: 198, cs: 0.72, cy: 55, hot: [hot('retrato', 106, 24, 28, 28), hot('tv', 280, 40, 40, 46), hot('colcha', 28, 60, 80, 26)], py: 90 };
};
L.favor = (d, V, R) => { // sofá emprestado
  let s = dentro(d, { j: [178, 10, 86, 40], par: um(V, ['#dcd9ea', '#e9dcc4', '#d3e2da']), piso: '#b98d62', mold: '#ffffff' });
  s += vz(d, G(76, 87, Q(-44, -16, 88, 13, '#6f8fb0', 3) + Q(-44, -32, 88, 18, '#83a2c0', 5) + Q(-50, -23, 11, 21, '#5f7f9f', 4) + Q(39, -23, 11, 21, '#5f7f9f', 4) + P('M-34 -19h52v8q-26 5 -52 0z', '#ffd166') + S('M-30 -15h44', '#ffffff', 1.4, ' stroke-dasharray="4 3"') + Q(20, -26, 17, 9, '#ffffff', 3)), 'sofa') + vz(d, G(140, 87, Q(-9, -13, 18, 13, '#c9694a', 2) + S('M-5 -13v-3h10v3', '#a8543f', 1.6) + S('M0 -12v11', '#a8543f', 1)), 'mala') + G(310, 87, Q(-22, -12, 44, 12, '#8a5a34', 1) + Q(-17, -36, 34, 23, '#2b2f3f', 2) + Q(-15, -34, 30, 19, '#7fb7cf', 1)) + G(120, 26, Q(-10, -8, 20, 15, '#ffffff', 1) + Q(-8, -6, 16, 11, '#9ad0a8') + P('M-8 5l5 -6l4 4l3 -3l4 5z', '#5f9d6a'));
  return { tipo: 'dentro', s, x0: 158, x1: 284, cx: 220, cs: 0.62, cy: 49, hot: [hot('sofa', 30, 52, 88, 36), hot('mala', 128, 66, 26, 22)], py: 89 };
};
L.maternidade = (d, V, R) => {
  let s = dentro(d, { j: [18, 12, 66, 40], par: '#d3ebe8', piso: '#e6eef0', mold: '#ffffff', rod: '#b9dcd8' });
  s += Q(-90, 58, 540, 3, '#b9dcd8') + `<rect x="104" y="8" width="226" height="50" rx="2" fill="#bfe0ea" opacity=".75"/>` + S('M104 8h226v50h-226z', '#ffffff', 3) + S('M180 8v50M256 8v50', '#ffffff', 1.6) + S('M116 50l24 -36M126 52l26 -40', '#ffffff', 2, ' opacity=".45"') + f(1, Q(187, 3.5, 62, 10, '#ffffff', 2) + `<text x="218" y="11" font-size="6.400" font-weight="800" text-anchor="middle" fill="#3f8f9a" font-family="Arial,sans-serif">${(VA.NOMEMAT || {})[d.p] || 'MATERNIDADE'}</text>`);
  const bb = (x, c, pele, meu, k) => vz(d, G(x, 88, S('M-12 0v-10M12 0v-10', '#9fb7bf', 1.4) + Q(-15, -20, 30, 11, '#ffffff', 3) + P('M-12 -20q12 -5 24 0v2h-24z', c) + `<g class="vi_c">${C(-6, -22, 4.6, pele)}${P('M-10.600 -23a4.700 4.700 0 0 1 9.200 0q-4.600 -2 -9.200 0z', c)}${meu ? S('M-7.600 -21.400h.01M-4.400 -21.400h.01', '#2a2130', 1.2, ' stroke-linecap="round"') + S('M-7.200 -19.600q1.200 1 2.400 0', '#a2493f', 0.8, ' stroke-linecap="round"') : S('M-8.400 -21.400h1.600M-5.200 -21.400h1.600', '#2a2130', 0.8, ' stroke-linecap="round"')}</g>` + Q(3, -17, 9, 5, meu ? '#ffd166' : '#e6eef0', 1) + f(meu, P('M7.500 -17.600l.7 1.500l1.600 .2l-1.200 1.100l.3 1.600l-1.400 -.8l-1.400 .8l.3 -1.600l-1.200 -1.100l1.600 -.2z', '#e8604f'))), k);
  const eu = d.g.find(q => q.eu), pe = eu ? eu.k.pele : '#e3a878', PL = ['#ffe0c4', '#c98a5a', '#7c4a2a', '#e3a878', '#f6c9a1'];
  s += bb(128, '#9fd0e8', PL[d.v % 5], 0, 'berco') + bb(176, '#ffc83d', pe, 1, 'voce') + bb(224, '#f7b5c4', PL[(d.v + 2) % 5], 0, 'berco2');
  return { tipo: 'dentro', s, x0: 262, x1: 326, cx: 51, cs: 0.5, cy: 51, hot: [hot('voce', 158, 62, 36, 28), hot('berco', 110, 62, 36, 28), hot('berco2', 206, 62, 36, 28)], py: 89, semEu: 1 };
};
L.cela = (d, V, R) => {
  const j = [150, 12, 60, 28];
  let s = P(`M-90 -40h540v140h-540zM${j[0]} ${j[1]}v${j[3]}h${j[2]}v${-j[3]}z`, '#a9adb0', ' fill-rule="evenodd"') + S('M-60 14h196M224 14h200M-60 34h196M224 34h200M-60 54h480M-20 -6v20M60 -6v20M20 14v20M100 14v20M260 14v20M340 14v20M300 -6v20M-20 34v20M60 34v20M300 34v20M20 54v24M100 54v24M180 54v24M260 54v24M340 54v24', '#96999d', 1.2) + P('M-90 78h540v30h-540z', '#7f8285');
  s += `<rect x="150" y="12" width="60" height="28" fill="none" stroke="#6b6e72" stroke-width="4"/>` + S('M162 12v28M174 12v28M186 12v28M198 12v28', '#4a4d52', 2.6);
  s += vz(d, G(66, 88, S('M-40 0v-56M36 0v-56', '#5b6066', 3) + Q(-40, -20, 76, 6, '#8a5a34', 1) + Q(-38, -25, 72, 6, '#8fa39a', 2) + Q(-40, -48, 76, 5, '#8a5a34', 1) + Q(-38, -53, 72, 6, '#8fa39a', 2) + Q(-36, -29, 16, 6, '#ffffff', 2)), 'beliche');
  const t = Math.min(5, 1 + (d.y + d.v) % 5); s += vz(d, G(238, 30, S(Array.from({ length: t }, (_, i) => `M${i * 12} 0v11M${i * 12 + 2.4} 0v11M${i * 12 + 4.8} 0v11M${i * 12 + 7.2} 0v11M${i * 12 - 1.5} 9l10.600 -7`).join(''), '#f0f0ea', 1, ' stroke-linecap="round"')), 'riscos') + vz(d, G(312, 88, `<g class="vi_x">${P('M-7 0q-1 -6 5 -6q6 0 7 6z', '#6b5f66')}${C(5, -3.4, 2.4, '#6b5f66')}${C(4, -6, 1.5, '#d99aa8')}${S('M-7 -1q-6 1 -7 -4', '#d99aa8', 1, ' stroke-linecap="round"')}${S('M6 -3.800h.01', '#1e1b2e', 1, ' stroke-linecap="round"')}</g>`), 'rato');
  return { tipo: 'dentro', s, x0: 134, x1: 230, cx: 180, cs: 0.42, cy: 39, hot: [hot('rato', 296, 70, 34, 22), hot('riscos', 230, 24, 66, 24), hot('beliche', 24, 34, 80, 54)], py: 90 };
};
// ---------- longe de tudo ----------
L.nave = (d, V, R) => {
  const terra = d.fase !== 'volta', st = S(Array.from({ length: 34 }, () => `M${n(96 + R() * 168)} ${n(R() * 70)}h.01`).join(''), '#ffffff', 1.1, ' stroke-linecap="round" opacity=".9"');
  let s = Q(90, -10, 190, 90, '#10142e') + st + (terra ? C(232, 26, 13, '#4d9ade') + P('M224 20q6 -5 9 0q5 1 2 6q-7 4 -11 0zM233 32q7 -3 9 -1q-3 6 -7 6z', '#6fbf73') + S('M221 24q10 -6 22 -1', '#ffffff', 1.6, ' stroke-linecap="round" opacity=".8"') + C(258, 12, 2.6, '#d5d9e0') + C(130, 46, 4, '#d9734a') : C(228, 28, 14, '#d9734a') + P('M219 24q8 4 18 0M218 32q9 4 20 1', 'none', ' stroke="#b85a38" stroke-width="1.600"') + C(130, 40, 4.6, '#5bb0ee'));
  s += P('M-90 -40h540v140h-540zM180 -8a54 40 0 1 0 .1 0z', '#d9dfe6', ' fill-rule="evenodd"') + `<ellipse cx="180" cy="32" rx="55.500" ry="41.500" fill="none" stroke="#9aa6b2" stroke-width="5"/>` + S('M132 12h.01M228 12h.01M132 52h.01M228 52h.01M180 74h.01', '#5b6f80', 3.4, ' stroke-linecap="round"') + P('M-90 80h540v20h-540z', '#aab6c0') + S('M-90 80h540', '#ffffff', 1.4);
  s += vz(d, G(60, 74, Q(-36, -44, 60, 36, '#5b6f80', 3) + Q(-32, -40, 34, 20, '#173a4a', 1) + S('M-29 -28l6 -6l6 4l7 -7l6 5', '#6ef0c0', 1.4) + S('M8 -37h.01M14 -37h.01M8 -31h.01M14 -31h.01M8 -25h.01M14 -25h.01', '#ffd166', 3.4, ' stroke-linecap="round"') + S('M-30 -14h24', '#ff8a7a', 2.6, ' stroke-dasharray="4 2"')), 'painel') + vz(d, G(300, 50, Q(-16, -26, 34, 30, '#eef2f6', 3) + Q(-12, -22, 26, 14, '#9ad0a8', 2) + S('M-9 -9q1 -8 -2 -11M-2 -9q0 -8 2 -11M6 -9q0 -6 4 -9', '#4f9a5c', 1.8, ' stroke-linecap="round"') + Q(-12, -7, 26, 7, '#c9694a', 1)), 'horta') + vz(d, G(262, 70, `<g class="vi_o">${P('M-3 0a3 3 0 1 1 6 0q0 5 -3 6q-3 -1 -3 -6z', '#ff8a3d')}</g>`), 'garrafa');
  return { tipo: 'nave', s, x0: 118, x1: 236, hot: [hot('painel', 22, 28, 64, 42), hot('horta', 282, 22, 38, 34), hot('garrafa', 248, 56, 28, 26)], py: 78, voa: 1 };
};
L.marte = (d, V, R) => {
  let s = P('M-90 60Q-30 38 20 50Q60 34 120 48Q180 30 240 46Q300 34 360 48Q410 42 450 54V80H-90z', '#c9785a') + P('M-90 66Q0 54 100 64Q220 56 330 63Q400 60 450 66V110H-90z', '#b8623f') + S('M20 84q10 -4 22 0M250 88q12 -4 26 0M330 78q8 -3 16 0M150 82q8 -3 18 0', '#9a4a30', 1.6, ' stroke-linecap="round"') + C(300, 12, 2, '#ffffff') + S('M300 6v3M300 15v3M294 12h3M303 12h3', '#bfe0ff', 0.7) + C(212, 16, 3.4, '#d9c2ae') + C(246, 8, 2, '#d9c2ae');
  const dom = (x, r, c) => G(x, GY + 1, P(`M${-r} 0a${r} ${r} 0 0 1 ${2 * r} 0z`, '#d9f0f6', ' opacity=".82"') + S(`M${-r} 0a${r} ${r} 0 0 1 ${2 * r} 0zM0 0v${-r}M${n(-r * 0.7)} ${n(-r * 0.7)}Q0 ${n(-r * 0.4)} ${n(r * 0.7)} ${n(-r * 0.7)}`, '#ffffff', 1.3) + c);
  s += dom(48, 36, G(0, 0, Q(-18, -13, 22, 13, '#eef2f6', 2) + Q(-14, -10, 7, 5, '$w', 1) + porta(-4, 6, 9, '#ff8a3d') + arv(16, 6, '#5fae5a', '#8fd07a'))) + Q(80, GY - 8, 14, 9, '#eef2f6', 1) + dom(108, 17, S('M-10 -1q2 -7 -2 -9M-4 -1q1 -8 2 -10M3 -1q0 -7 3 -9M9 -1q0 -6 -1 -8', '#4f9a5c', 2, ' stroke-linecap="round"'));
  s += vz(d, G(300, GY + 8, `<g class="vi_x">${Q(-15, -12, 30, 6, '#eef2f6', 1)}${S('M-10 -4a3.400 3.400 0 1 0 .1 0M0 -4a3.400 3.400 0 1 0 .1 0M10 -4a3.400 3.400 0 1 0 .1 0', '#3a4148', 2.4)}${S('M8 -12v-10M8 -22h5', '#8b98a5', 1.4)}${Q(11, -25, 7, 5, '#5b6f80', 1)}${Q(-13, -16, 15, 3, '#2f4d7a')}</g>`), 'jipe') + vz(d, G(140, GY - 1, S('M0 0v-24', '#d5dce0', 1.2) + `<g class="vi_b">${P('M.6 -24h15v9h-15z', '#5bc0eb')}${C(8, -19.500, 2.4, '#ffffff')}</g>`), 'bandeira');
  return { tipo: 'marte', s, x0: 160, x1: 280, hot: [hot('jipe', 280, GY - 18, 40, 30), hot('bandeira', 132, GY - 26, 30, 26), hot('domo', 20, GY - 32, 56, 34)], py: 88 };
};
// ======================================================================
// O PINCEL: a faixa parada é um canvas só (nada de cem elementos na página). Lê o mesmo SVG que os desenhos devolvem.
// O SVG de verdade só entra na página quando alguém toca numa coisa, para ela se mexer.
// ======================================================================
const TRILHA = new Map();
const trilha = d => { let p = TRILHA.get(d); if (!p) { if (TRILHA.size > 700) TRILHA.clear(); p = new Path2D(d); TRILHA.set(d, p); } return p; };
const ETQ = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>([^<]*)/g, ATR = /([a-zA-Z0-9-]+)="([^"]*)"/g, TRF = /(translate|scale|rotate)\(([^)]*)\)/g;
// devolve um passo(ms): desenha até gastar o tempo e responde true quando acaba. Assim o desenho cabe entre dois quadros
VA.pincel = (x, svg, X, Y, W, H, vb) => {
  const [vx, vy, vw, vh] = vb || [0, 0, 360, 92], k = Math.min(W / vw, H / vh);
  let m, fora = 0, grad = null, ini = 1, pos = 0, M = [k, 0, 0, k, X + (W - vw * k) / 2 - vx * k, Y + H - vh * k - vy * k], al = 1, sujo = 1, cf = '', cs = '', lw = -1, lc = '', lj = '', ga = -1; const pilha = [];
  const mexe = (t, v) => { const [a, b, c, d, e, f0] = M; if (t === 'translate') M = [a, b, c, d, e + a * v[0] + c * (v[1] || 0), f0 + b * v[0] + d * (v[1] || 0)]; else if (t === 'scale') { const sy = v.length > 1 ? v[1] : v[0]; M = [a * v[0], b * v[0], c * sy, d * sy, e, f0]; } else { if (v.length > 2) { mexe('translate', [v[1], v[2]]); mexe('rotate', [v[0]]); mexe('translate', [-v[1], -v[2]]); return; } const r = v[0] * Math.PI / 180, co = Math.cos(r), si = Math.sin(r); M = [a * co + c * si, b * co + d * si, c * co - a * si, d * co - b * si, e, f0]; } sujo = 1; };
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
  return ms => {
    const lim = ms ? performance.now() + ms : 0; let q, conta = 0; ETQ.lastIndex = pos;
    while ((m = ETQ.exec(svg))) {
      const t = m[2]; pos = ETQ.lastIndex; if (t === 'svg') { if (ini) { ini = 0; continue; } fora += m[1] ? -1 : 1; if (fora < 0) break; continue; } if (fora) continue;
      if (m[1]) { if (t === 'g') { const u = pilha.pop(); M = u[0]; al = u[1]; sujo = 1; } continue; }
      const a = {}; ATR.lastIndex = 0; while ((q = ATR.exec(m[3]))) a[q[1]] = q[2];
      if (t === 'g') { pilha.push([M, al]); if (a.transform) { TRF.lastIndex = 0; while ((q = TRF.exec(a.transform))) mexe(q[1], q[2].split(/[ ,]+/).map(Number)); } if (a.class === 'vi_s') mexe('translate', [0, 17]); if (a.opacity) al *= +a.opacity; continue; }
      if (t === 'linearGradient') { grad = []; continue; } if (t === 'stop') { if (grad) grad.push([+a.offset, a['stop-color']]); continue; }
      if (t !== 'path' && t !== 'circle' && t !== 'rect' && t !== 'ellipse' && t !== 'text') continue;
      if (sujo) { x.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]); sujo = 0; }
      const op = a.opacity ? al * a.opacity : al; if (op !== ga) x.globalAlpha = ga = op;
      let cheio = a.fill || '#000000'; if (cheio[0] === 'u') { const y0 = +a.y, g = x.createLinearGradient(0, y0, 0, y0 + +a.height); (grad || []).forEach(s => g.addColorStop(s[0], s[1])); x.fillStyle = g; cf = ''; } else if (cheio !== 'none' && cheio !== cf) x.fillStyle = cf = cheio;
      if (t === 'text') { x.font = `${a['font-weight'] || 400} ${a['font-size']}px Arial,sans-serif`; x.textAlign = a['text-anchor'] === 'middle' ? 'center' : 'left'; x.fillText(m[5], +a.x || 0, +a.y || 0); continue; }
      let p = null; if (t === 'path') p = trilha(a.d); else if (t !== 'rect' || a.rx || a.stroke) { x.beginPath(); if (t === 'circle') x.arc(+a.cx, +a.cy, +a.r, 0, 6.2832); else if (t === 'ellipse') x.ellipse(+a.cx, +a.cy, +a.rx, +a.ry, 0, 0, 6.2832); else { const rx = Math.min(+a.rx || 0, a.width / 2, a.height / 2); if (rx && x.roundRect) x.roundRect(+a.x, +a.y, +a.width, +a.height, rx); else x.rect(+a.x, +a.y, +a.width, +a.height); } }
      if (cheio !== 'none') { if (p) x.fill(p, a['fill-rule'] || 'nonzero'); else if (t === 'rect' && !a.rx && !a.stroke) x.fillRect(+a.x, +a.y, +a.width, +a.height); else x.fill(); }
      if (a.stroke) { if (a.stroke !== cs) x.strokeStyle = cs = a.stroke; const w = +a['stroke-width'] || 1, c = a['stroke-linecap'] || 'butt', j = a['stroke-linejoin'] || 'miter', da = a['stroke-dasharray']; if (w !== lw) x.lineWidth = lw = w; if (c !== lc) x.lineCap = lc = c; if (j !== lj) x.lineJoin = lj = j; if (da) x.setLineDash(da.split(' ').map(Number)); if (p) x.stroke(p); else x.stroke(); if (da) x.setLineDash([]); }
      if (lim && (++conta & 3) === 0 && performance.now() > lim) return false;
    }
    x.restore(); return true;
  };
};
VA.risca = (x, svg, X, Y, W, H, vb) => { VA.pincel(x, svg, X, Y, W, H, vb)(0); };

// nomes de placa que mudam com a língua
VA.NOMEESC = { US: 'SCHOOL', CA: 'SCHOOL', GB: 'SCHOOL', AU: 'SCHOOL', AR: 'ESCUELA', ES: 'COLEGIO', MX: 'ESCUELA', IT: 'SCUOLA', FR: 'ÉCOLE', DE: 'SCHULE', JP: '学校', KR: '학교' };
VA.NOMEMAT = { US: 'MATERNITY', CA: 'MATERNITY', GB: 'MATERNITY', AU: 'MATERNITY', AR: 'MATERNIDAD', ES: 'MATERNIDAD', MX: 'MATERNIDAD', IT: 'MATERNITÀ', FR: 'MATERNITÉ', DE: 'KREISSSAAL', JP: '産科', KR: '산부인과' };
VA.NOMEFAC = { US: 'COLLEGE', CA: 'COLLEGE', GB: 'UNIVERSITY', AU: 'UNIVERSITY', AR: 'UNIVERSIDAD', ES: 'UNIVERSIDAD', MX: 'UNIVERSIDAD', IT: 'UNIVERSITÀ', FR: 'UNIVERSITÉ', DE: 'UNIVERSITÄT', JP: '大学', KR: '대학교' };

VA.int = { G, S, P, C, Q, n, f, um, sorte, hash, mix, esc, cla, tinge, banho, vz, hot, arvQ, vaso, gato, GY, PY, L };
})();
