/* BoboLife — gerador de avatares SVG que envelhecem, mudam de humor e refletem a vida
   Partes: paleta · motor de cabelo (forma × textura) · cortes · roupa · chapéus e acessórios · B.avatar(p, o).

   Rosto = genes (p.av: skin, hair, style, eye, glasses, beard, freckles + tx textura, cs semente do corte)
         + escolhas (p.av.x, só de quem mexeu no visual: ver js/sys/espelho.js).
   x = { c corte, h tintura, b barba, s sobrancelha, o óculos, l boca, y olhos maquiados, e brinco, p [piercings], t chapéu, tk cor do chapéu,
         n colar, nk cor do colar, r roupa, k cor da roupa, q2 estampa, q textura mudada no salão, lz luzes, T [tatuagens [desenho, lugar, texto, opacidade, idade em que fez, id da pessoa]],
         w peruca, i implante, m moda, v já passou pelo espelho.js, z visual congelado (lápide) }
   o = { dead, plain, x: troca de visual só neste desenho, ctx: roupa e contexto prontos (retrato antigo) } */
'use strict';
(function () {
const B = window.B;
const AV = B.av = {};
const SHIRTS = ['#ff5a4e', '#2bb3a3', '#4d7cfe', '#ffb627', '#8e5cf0', '#3fbf6f', '#f2709c', '#26303f', '#ff8a3d', '#5bc0eb'];
const SUITS = ['#26303f', '#2c3e5c', '#3b3346', '#33404f'];
const TIES = ['#e8325a', '#4d7cfe', '#ffb627', '#2bb3a3', '#8e5cf0'];
const KNITS = ['#a3765a', '#7d8b6a', '#8a6fa8', '#b5525c', '#5f7f99'];
const FUN_HAIR = ['#ff4fa3', '#3d8bff', '#8e5cf0', '#1fc29a', '#ff7a1a', '#e8325a'];
const INK = '#2b2230', GOLD = '#ffc83d', WHITE = '#f4f7fb', SCHOOL = '#2f6fd6';
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
// sorteio determinístico 0..1 por pessoa (semente) e "canal" k — funciona com saves antigos, sem campos novos
const rng = (seed, k) => { let h = (seed ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  r = Math.round(B.clamp(r * f, 0, 255)); g = Math.round(B.clamp(g * f, 0, 255)); b = Math.round(B.clamp(b * f, 0, 255));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};
const mix = (a, b, t) => { const p = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, x = p(a), y = p(b), m = i => Math.round(x[i] + (y[i] - x[i]) * t); return '#' + ((1 << 24) + (m(0) << 16) + (m(1) << 8) + m(2)).toString(16).slice(1); };
const lum = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
const grayHair = (hex, age) => (age < 50 ? hex : mix(hex, '#d6d6da', B.clamp((age - 50) / 30, 0, 0.92)));
const fx = v => { const r = Math.round(v * 10) / 10; return r === 0 ? 0 : r; };
// pessoa sem p.av: genes estáveis derivados do id (antes era aleatório a cada desenho)
const avFrom = p => { const h = hash(p.id + (p.first || '')), r = k => rng(h, k); return { skin: Math.floor(r(1) * B.SKINS.length), hair: Math.floor(r(2) * 6), style: Math.floor(r(3) * 6), eye: Math.floor(r(4) * B.EYES.length), glasses: r(5) < 0.12, beard: r(6) < 0.4, freckles: r(7) < 0.12 }; };

// ---------- genes novos: textura (0 liso, 1 ondulado, 2 cacheado, 3 crespo) e semente do corte ----------
// qualquer pele pode ter qualquer cabelo; muda só a frequência
const TXW = [[34, 32, 24, 10], [32, 32, 25, 11], [26, 30, 28, 16], [18, 26, 32, 24], [12, 20, 32, 36], [8, 14, 30, 48], [6, 10, 28, 56]];
const HAIRW = [[24, 26, 20, 13, 10, 7], [26, 28, 20, 12, 9, 5], [34, 32, 18, 8, 5, 3], [40, 34, 15, 6, 3, 2], [46, 36, 11, 4, 2, 1], [52, 36, 8, 2, 1, 1], [56, 36, 5, 1, 1, 1]];
const roll = w => { let t = w.reduce((a, b) => a + b, 0) * Math.random(); for (let i = 0; i < w.length; i++) { t -= w[i]; if (t < 0) return i; } return 0; };
const gen0 = B.avGen;
B.avGen = (o = {}) => {
  const a = gen0(o), sk = B.clamp(a.skin | 0, 0, 6);
  if (o.hair == null && a.hair !== 6) a.hair = roll(HAIRW[sk]);
  a.tx = o.tx ?? roll(TXW[sk]);
  a.cs = o.cs ?? Math.floor(Math.random() * 100);
  return a;
};
const mix0 = B.mixAv;
B.mixAv = (a, b) => {
  const r = mix0(a, b), t = p => (p ? AV.tx(p) : null), x = t(a), y = t(b);
  if (x != null || y != null) { const u = x ?? y, v = y ?? x; r.tx = u === v ? u : Math.random() < 0.7 ? (Math.random() < 0.5 ? u : v) : Math.round((u + v) / 2); }
  return r;
};
// textura de quem nasceu antes dos genes novos: sai do estilo antigo, para ninguém trocar de cabelo
const seedOf = (av, p) => hash(`${av.skin}.${av.hair}.${av.style}.${av.eye}.${av.glasses ? 1 : 0}${av.beard ? 1 : 0}${av.freckles ? 1 : 0}|${String((p && p.first) || '').split(' ')[0]}|${(p && p.g) || 'm'}`);
AV.tx = (av, st) => { if (av.tx != null) return B.clamp(av.tx | 0, 0, 3); const s = st ?? ((((av.style | 0) % 6) + 6) % 6); return s === 6 ? 3 : s === 3 ? 2 : 0; };

// ======================================================================
// MOTOR DE CABELO
// Coordenadas em "cabeças": u de -1 a 1 na largura do rosto, v de -1 (topo) a 1 (queixo).
// Toda forma é um contorno; a textura decide o desenho da borda (lisa, ondas, cachos, molinhas).
// ======================================================================
const catmull = P => { let s = ''; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; s += `C${fx(b[0] + (c[0] - a[0]) / 6)} ${fx(b[1] + (c[1] - a[1]) / 6)} ${fx(c[0] - (d[0] - b[0]) / 6)} ${fx(c[1] - (d[1] - b[1]) / 6)} ${fx(c[0])} ${fx(c[1])}`; } return s; };
const flat = P => { const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 1; k <= 6; k++) { const t = k / 6, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } return o; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const spaced = (P, step) => { const F = flat(P); let L = 0; for (let i = 1; i < F.length; i++) L += dist(F[i - 1], F[i]); const n = Math.max(1, Math.round(L / step)), d = L / n, o = [F[0]]; let acc = 0, nx = d; for (let i = 1; i < F.length; i++) { const l = dist(F[i - 1], F[i]); while (l && nx <= acc + l + 1e-6 && o.length < n) { const t = (nx - acc) / l; o.push([F[i - 1][0] + (F[i][0] - F[i - 1][0]) * t, F[i - 1][1] + (F[i][1] - F[i - 1][1]) * t]); nx += d; } acc += l; } o.push(F[F.length - 1]); return o; };
// passo e raio de cada textura na borda de fora e na linha do rosto
const STEP = [0, 7.4, 6.6, 3.9], RAD = [0, 0.78, 0.55, 0.56], STEPI = [0, 0, 5.4, 3.4], RADI = [0, 0, 0.62, 0.72];
// ondulado: a borda serpenteia de leve, sem gomos
const onda = (P, amp = 1.2) => { const S = spaced(P, 4.6), n = S.length - 1; return S.map((p, i) => { if (!i || i === n) return p; const a = S[i - 1], b = S[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, k = i % 2 ? amp : -amp * 0.35; return [p[0] + dy / l * k, p[1] - dx / l * k]; }); };
const edge = (P, tx, inner) => {
  if (tx === 1 && !inner) return catmull(onda(P));
  const st = (inner ? STEPI : STEP)[tx]; if (!st) return catmull(P);
  const S = spaced(P, st), k = (inner ? RADI : RAD)[tx]; let s = '';
  for (let i = 1; i < S.length; i++) { const r = fx(Math.max(0.6, dist(S[i - 1], S[i]) * k)); s += `A${r} ${r} 0 0 1 ${fx(S[i][0])} ${fx(S[i][1])}`; }
  return s;
};
// contexto de um cabelo: converte uv → tela e guarda cores
const hctx = o => {
  const { hr, ry, cy } = o, X = u => 50 + u * hr, Y = v => cy + v * ry, M = P => P.map(p => [X(p[0]), Y(p[1])]);
  const h = Object.assign({ X, Y, M }, o);
  h.mir = P => P.map(p => [-p[0], p[1]]).reverse();
  h.vol = [1, 1.03, 1.1, 1.13][h.tx];
  // arco de fora, da esquerda (−a) à direita (+b), por cima da cabeça; com chapéu, o topo amassa
  h.arc = (side, top, a = 96, b = a, n = 9) => { const o = []; for (let i = 0; i < n; i++) { const g = (-a + (a + b) * i / (n - 1)) * Math.PI / 180, c = Math.max(0, Math.cos(g)); let r = side + (top - side) * Math.pow(c, 0.8); if (h.hat && Math.cos(g) > 0.05) r = Math.min(r, 1.03 + (1 - Math.min(1, Math.cos(g) * 2.4)) * (r - 1.03)); o.push([r * Math.sin(g), -r * Math.cos(g)]); } return o; };
  // forma fechada: contorno de fora (esq → dir) + linha do rosto (dir → esq)
  h.shape = (O, I, c, x = '', t = h.tx) => { const a = M(O), b = M(I); return `<path d="M${fx(a[0][0])} ${fx(a[0][1])}${edge(a, t)}L${fx(b[0][0])} ${fx(b[0][1])}${edge(b, t, 1)}Z" fill="${c}"${x}/>`; };
  h.blob = (u, v, ru, rv, c, t = h.tx, x = '') => { const P = []; for (let i = 0; i <= 10; i++) { const g = i * Math.PI / 5 - Math.PI / 2; P.push([X(u) + Math.cos(g) * ru * hr, Y(v) + Math.sin(g) * rv * hr]); } if (!STEP[t]) return `<ellipse cx="${fx(X(u))}" cy="${fx(Y(v))}" rx="${fx(ru * hr)}" ry="${fx(rv * hr)}" fill="${c}"${x}/>`; if (t === 1 && ru < 0.3) return h.blob(u, v, ru, rv, c, 0, x); if (t === 1) { const Q = onda(P, 1); return `<path d="M${fx(Q[0][0])} ${fx(Q[0][1])}${catmull(Q)}Z" fill="${c}"${x}/>`; } const S = spaced(P, STEP[t]); let s = `M${fx(S[0][0])} ${fx(S[0][1])}`; for (let i = 1; i < S.length; i++) { const r = fx(dist(S[i - 1], S[i]) * RAD[t]); s += `A${r} ${r} 0 0 1 ${fx(S[i][0])} ${fx(S[i][1])}`; } return `<path d="${s}Z" fill="${c}"${x}/>`; };
  h.line = (Ps, w = 1, c = h.D, op = 0.55) => `<path d="${Ps.map(P => { const a = M(P); return `M${fx(a[0][0])} ${fx(a[0][1])}${h.tx === 1 ? wave(a) : catmull(a)}`; }).join('')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}"/>`;
  // cachinhos soltos dentro do volume
  h.curls = (P, r = h.tx === 3 ? 1.1 : 1.9, op = 0.6) => `<path d="${P.map((p, i) => { const x = X(p[0]), y = Y(p[1]), s = i % 2; return `M${fx(x - r)} ${fx(y)}a${r} ${r} 0 1 ${s} ${fx(r)} ${s ? -r : r}`; }).join('')}" stroke="${h.D}" stroke-width="${h.tx === 3 ? 0.9 : 1.1}" fill="none" stroke-linecap="round" opacity="${op}"/>`;
  return h;
};
const wave = a => { const S = spaced(a, 6); let s = ''; for (let i = 1; i < S.length; i++) { const p = S[i - 1], q = S[i], k = i % 2 ? 1.1 : -1.1, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; s += `Q${fx((p[0] + q[0]) / 2 - dy / l * k)} ${fx((p[1] + q[1]) / 2 + dx / l * k)} ${fx(q[0])} ${fx(q[1])}`; } return s; };

// linhas do rosto (da direita para a esquerda)
const LN = {
  nat: [[0.99, 0.1], [0.92, -0.18], [0.76, -0.47], [0.4, -0.61], [0, -0.65], [-0.4, -0.61], [-0.76, -0.47], [-0.92, -0.18], [-0.99, 0.1]],
  alta: [[0.99, 0.08], [0.93, -0.22], [0.8, -0.54], [0.42, -0.71], [0, -0.75], [-0.42, -0.71], [-0.8, -0.54], [-0.93, -0.22], [-0.99, 0.08]],
  franja: [[0.99, 0.12], [0.94, -0.12], [0.86, -0.34], [0.45, -0.37], [0, -0.38], [-0.45, -0.37], [-0.86, -0.34], [-0.94, -0.12], [-0.99, 0.12]],
  lado: [[0.99, 0.1], [0.93, -0.2], [0.78, -0.38], [0.35, -0.46], [-0.1, -0.6], [-0.46, -0.82], [-0.62, -0.62], [-0.88, -0.28], [-0.99, 0.1]],
  cortina: [[0.99, 0.2], [0.93, -0.12], [0.72, -0.4], [0.3, -0.66], [0, -0.88], [-0.3, -0.66], [-0.72, -0.4], [-0.93, -0.12], [-0.99, 0.2]],
  entrada: [[0.99, 0.08], [0.95, -0.25], [0.78, -0.72], [0.52, -0.86], [0.26, -0.72], [0, -0.66], [-0.26, -0.72], [-0.52, -0.86], [-0.78, -0.72], [-0.95, -0.25], [-0.99, 0.08]]
};
const TOP = [[-0.62, -0.78], [-0.28, -0.93], [0.1, -0.9], [0.46, -0.85], [0.74, -0.62], [-0.84, -0.46], [-0.05, -0.8], [0.88, -0.36]];
// fios de um lado e do outro da risca (só liso e ondulado); cacheado e crespo ganham molinhas
const fios = (h, part, o = {}) => {
  if (h.tx >= 2) return h.curls((o.c || TOP).slice(0, h.tx === 3 ? 8 : 7));
  const p = part, L = [];
  L.push([[p + 0.06, -0.93], [0.42 + p / 2, -0.88], [0.78, -0.58], [0.95, -0.2]], [[p + 0.1, -0.8], [0.4 + p / 2, -0.7], [0.72, -0.5]]);
  L.push([[p - 0.06, -0.93], [-0.42 + p / 2, -0.88], [-0.78, -0.58], [-0.95, -0.2]]);
  return h.line(L, 0.9) + h.line([[[p + 0.2, -1.0], [p + 0.45, -0.96], [p + 0.66, -0.84]]], 1.6, h.L, 0.5);
};
// mecha longa na frente do ombro (lado +1 ou −1)
const mecha = (s, w, end, tip) => { const o = [[1.03, -0.3], [1.1 * w, 0.2], [1.16 * w, 0.7], [1.2 * w, 1.15], [1.14 * w, end - 0.18], [0.98 * w, end]], i = [[0.84 * w, end - 0.1], [0.8 * w, 1.3], [0.86, 0.85], [0.95, 0.4], [0.99, 0]]; return s > 0 ? [o, i] : [o.map(p => [-p[0], p[1]]).reverse(), i.map(p => [-p[0], p[1]]).reverse()]; };
// contorno em ferradura: topo + duas mechas; devolve [fora, dentro]
const ferradura = (h, o) => {
  const w = o.w || 1, top = h.arc(1.06 * w, o.top || 1.14 * h.vol, 86, 86, 7), e = o.end;
  const ld = s => [[1.1 * w * s, 0.35], [(1.12 + (e > 1.2 ? 0.08 : 0)) * w * s, 0.35 + (e - 0.35) * 0.45], [(o.tip || 1.04) * w * s, e - 0.08]];
  const O = ld(-1).reverse().concat(top, ld(1));
  const inn = o.line || LN.cortina, gap = o.gap || 0.84;
  const R = [[(gap + 0.02) * (e > 1.2 ? w : 1), e], [gap + 0.02, 0.35 + (e - 0.35) * 0.5], [0.95, 0.35]], Lf = R.map(p => [-p[0], p[1]]).reverse();
  return [O, R.concat(inn, Lf)];
};
const nuca = (h, e, w = 1, t = h.tx) => h.shape([[-1.0 * w, e], [-1.1 * w, e * 0.55], [-1.03 * w, -0.2], [0, -0.6], [1.03 * w, -0.2], [1.1 * w, e * 0.55], [1.0 * w, e]], [[0.5, e + 0.05], [0, e + 0.06], [-0.5, e + 0.05]], h.D, '', t);
// trança: gomos que diminuem de cima para baixo
const tranca = (h, P, r0, r1, c = h.C, tie = '#ff4f8b') => {
  const S = spaced(h.M(P), (r0 + r1) * 0.62 * h.hr), n = S.length - 1; let s = '';
  for (let i = 0; i <= n; i++) { const r = (r0 + (r1 - r0) * i / n) * h.hr, a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI - 90, sk = i % 2 ? 24 : -24; s += `<ellipse cx="${fx(S[i][0])}" cy="${fx(S[i][1])}" rx="${fx(r)}" ry="${fx(r * 0.74)}" transform="rotate(${fx(g + sk)} ${fx(S[i][0])} ${fx(S[i][1])})"/>`; }
  const e = S[n];
  return `<g fill="${c}" stroke="${h.D}" stroke-width=".7">${s}</g>` + (tie ? `<circle cx="${fx(e[0])}" cy="${fx(e[1] + r1 * h.hr * 0.5)}" r="${fx(Math.max(1.3, r1 * h.hr * 0.62))}" fill="${tie}"/>` : '');
};
const laco = (h, u, v, r = 0.12, c = '#ff4f8b') => { const x = h.X(u), y = h.Y(v), k = r * h.hr; return `<path d="M${fx(x)} ${fx(y)}l${fx(-k)} ${fx(-k * 0.8)}v${fx(k * 1.6)}zl${fx(k)} ${fx(-k * 0.8)}v${fx(k * 1.6)}z" fill="${c}"/><circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(k * 0.35)}" fill="${shade(c, 0.8)}"/>`; };
const RASP = (h, op, a = 88) => h.shape(h.arc(1.0, 1.03, a), LN.nat.slice(a < 80 ? 1 : 0, a < 80 ? -1 : undefined), h.C, ` opacity="${op}"`, 0);
// cabelo preso para trás: calota justa com os fios indo para o ponto (u, v)
const preso = (h, u, v, ln = LN.alta) => h.shape(h.arc(1.03, 1.07, 97), ln, h.C, '', h.tx === 3 ? 3 : 0) + (h.tx >= 2 ? h.line([[[0.7, -0.6], [0.55 + u * 0.3, -0.85]], [[-0.7, -0.6], [-0.55 + u * 0.3, -0.85]], [[0.25, -0.72], [0.18 + u * 0.4, -0.92]], [[-0.25, -0.72], [-0.18 + u * 0.4, -0.92]]].map(P => P), 0.9)
  : h.line([[[0.74, -0.52], [0.6 + u * 0.3, -0.85]], [[-0.74, -0.52], [-0.6 + u * 0.3, -0.85]], [[0.3, -0.7], [0.2 + u * 0.4, -0.95]], [[-0.3, -0.7], [-0.2 + u * 0.4, -0.95]]], 0.9));

// ======================================================================
// CORTES: id → { n nome, l comprimento 0–3, t faz sentido em quais texturas, bk atrás, fr frente, or orelha à mostra }
// l é o cabelo que a pessoa precisa ter. solto: 1 = penteado (não corta nada)
// ======================================================================
const CUT = AV.CUT = {};
const cut = (id, n, l, d) => { CUT[id] = Object.assign({ id, n, l, or: 1 }, d); };
cut('cr', 'Careca lisa', 0, { fr: h => `<path d="M${fx(h.X(-0.45))} ${fx(h.Y(-0.8))}q5 -3 11 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4" fill="none"/>` });
cut('rz', 'Raspado na zero', 0, { fr: h => RASP(h, h.claro ? 0.6 : 0.45) });
cut('mq', 'Máquina dois', 1, { fr: h => h.shape(h.arc(1.02, 1.07, 93), LN.nat, h.C, '', h.tx === 3 ? 3 : 0) });
cut('dg', 'Degradê', 1, {
  fr: h => RASP(h, 0.32) + h.shape(h.arc(1.01, 1.05, 72), LN.nat.slice(1, -1), h.C, ' opacity=".55"', 0)
    + h.shape(h.arc(1.05, 1.14 * h.vol, 50, 50, 7), [[0.72, -0.53], [0.4, -0.6], [0, -0.63], [-0.4, -0.6], [-0.72, -0.53]], h.C) + (h.tx < 2 ? h.line([[[-0.5, -0.72], [-0.1, -0.92], [0.4, -0.9]], [[-0.2, -0.7], [0.15, -0.8], [0.5, -0.74]]], 0.9) : h.curls([[-0.45, -0.85], [-0.12, -0.95], [0.22, -0.9], [0.5, -0.78], [0.02, -0.75], [-0.3, -0.7]]))
});
cut('cl', 'Clássico de lado', 1, { fr: h => h.shape(h.arc(1.04, 1.13 * h.vol, 96), LN.lado, h.C) + (h.tx < 2 ? h.line([[[-0.44, -0.86], [-0.52, -1.02]], [[-0.36, -0.9], [0.1, -0.78], [0.6, -0.62], [0.9, -0.3]], [[-0.3, -1.0], [0.2, -0.95], [0.66, -0.78]]], 0.9) : h.curls(TOP)) });
cut('sc', 'Jogado de lado', 1, { fr: h => h.shape(h.arc(1.05, 1.16 * h.vol, 98), [[0.99, 0.12], [0.94, -0.16], [0.86, -0.36], [0.5, -0.36], [0.05, -0.5], [-0.42, -0.86], [-0.6, -0.6], [-0.88, -0.26], [-0.99, 0.12]], h.C) + (h.tx < 2 ? h.line([[[-0.4, -0.9], [0.05, -0.68], [0.5, -0.5], [0.85, -0.42]], [[-0.34, -1.0], [0.2, -0.85], [0.66, -0.66], [0.95, -0.28]]], 0.9) + h.line([[[-0.1, -1.04], [0.2, -1.02], [0.45, -0.92]]], 1.6, h.L, 0.5) : h.curls(TOP)) });
cut('tp', 'Topete', 1, {
  fr: h => h.shape(h.arc(1.02, 1.06, 95), LN.nat, h.C, '', 0) + (h.hat ? '' : h.shape([[-0.66, -0.66], [-0.72, -1.02], [-0.42, -1.3], [0.05, -1.4], [0.5, -1.34], [0.8, -1.08], [0.7, -0.7]], [[0.5, -0.6], [0, -0.68], [-0.45, -0.6]], h.C) + (h.tx < 2 ? h.line([[[-0.45, -0.74], [-0.42, -1.06], [0, -1.22], [0.45, -1.16]], [[-0.15, -0.76], [-0.05, -0.98], [0.3, -1.04], [0.58, -0.95]]], 1) + h.line([[[-0.3, -1.24], [0.05, -1.3], [0.35, -1.27]]], 1.5, h.L, 0.5) : h.curls([[-0.4, -0.95], [-0.05, -1.15], [0.35, -1.12], [0.1, -0.88], [0.55, -0.9]])))
});
cut('bg', 'Bagunçado', 1, {
  fr: h => { if (h.tx >= 2 || h.hat) return CUT.cc.fr(h); const O = h.arc(1.1, 1.2, 97, 97, 15).map((p, i) => (i % 2 ? [p[0] * 1.09 + 0.05, p[1] * 1.1] : [p[0] * 0.96, p[1] * 0.96])), I = [[0.99, 0.1], [0.9, -0.2], [0.82, -0.42], [0.62, -0.34], [0.5, -0.52], [0.24, -0.36], [0.08, -0.54], [-0.2, -0.38], [-0.38, -0.56], [-0.62, -0.38], [-0.8, -0.48], [-0.92, -0.18], [-0.99, 0.1]]; const a = h.M(O), b = h.M(I), l = P => P.map(p => `L${fx(p[0])} ${fx(p[1])}`).join(''); return `<path d="M${fx(a[0][0])} ${fx(a[0][1])}${l(a.slice(1))}${l(b)}Z" fill="${h.C}" stroke="${h.C}" stroke-width="1.6" stroke-linejoin="round"/>` + h.line([[[-0.2, -0.95], [-0.3, -0.7]], [[0.12, -1.0], [0.16, -0.72]], [[0.46, -0.9], [0.52, -0.66]], [[-0.55, -0.84], [-0.62, -0.6]]], 1); }
});
cut('fj', 'Cuia com franja', 1, { fr: h => h.shape(h.arc(1.08, 1.13 * h.vol, 100), LN.franja, h.C) + (h.tx < 2 ? h.line([[[-0.5, -0.44], [-0.42, -0.8]], [[0, -0.46], [0, -0.86]], [[0.5, -0.44], [0.42, -0.8]]], 0.9) + h.line([[[-0.5, -0.94], [0, -1.02], [0.5, -0.94]]], 1.6, h.L, 0.45) : h.curls(TOP.concat([[-0.4, -0.6], [0.3, -0.58]]))) });
cut('cc', 'Cacheado no topo', 1, {
  fr: h => { const t = Math.max(2, h.tx); return h.shape(h.arc(1.02, 1.05, 95), LN.nat, h.C, ' opacity=".82"', 0) + h.shape(h.arc(1.1, h.hat ? 1.05 : 1.27, 64, 64, 9), [[0.8, -0.44], [0.4, -0.5], [0, -0.54], [-0.4, -0.5], [-0.8, -0.44]], h.C, '', t) + Object.assign({}, h, { tx: 2 }).curls([[-0.62, -0.72], [-0.32, -0.98], [0.04, -1.04], [0.4, -0.94], [0.66, -0.7], [-0.12, -0.74], [0.22, -0.7]]); }
});
cut('mo', 'Moicano', 1, {
  fr: h => RASP(h, 0.3) + (h.hat ? '' : h.tx >= 2 ? h.shape([[-0.24, -0.6], [-0.36, -1.05], [-0.26, -1.4], [0, -1.5], [0.26, -1.4], [0.36, -1.05], [0.24, -0.6]], [[0, -0.55]], h.C) : (() => { const P = h.M([[-0.2, -0.56], [-0.3, -1.0], [-0.42, -1.24], [-0.2, -1.2], [-0.18, -1.48], [0, -1.32], [0.1, -1.6], [0.2, -1.3], [0.36, -1.4], [0.32, -1.02], [0.2, -0.56]]); return `<path d="M${P.map(p => fx(p[0]) + ' ' + fx(p[1])).join('L')}Z" fill="${h.C}" stroke="${h.C}" stroke-width="1.4" stroke-linejoin="round"/>`; })())
});
cut('cp', 'Compridinho', 2, { or: 0, bk: h => nuca(h, 0.92, 0.94), fr: h => { const [O, I] = ferradura(h, { end: 0.66, tip: 1.06, gap: 0.9 }); return h.shape(O, I, h.C) + fios(h, 0); } });
cut('ml', 'Mullet', 2, { bk: h => nuca(h, 1.4, 1.06), fr: h => CUT.cl.fr(h) });
cut('bc', 'Crespo curtinho', 1, { fr: h => { const t = Math.max(2, h.tx); return h.shape(h.arc(1.06, h.hat ? 1.04 : 1.18, 95), LN.nat, h.C, '', t === 2 ? 2 : 3) + h.curls(TOP); } });
cut('bk', 'Black power', 2, {
  bk: h => { const O = []; for (let i = 0; i <= 14; i++) { const g = (-142 + i * 284 / 14) * Math.PI / 180, c = Math.cos(g); let r = 1.5; const y = -r * c * 0.98 - 0.26; O.push(h.hat && c > 0.15 ? [Math.sin(g) * (1.06 + (1 - c) * 0.5), Math.max(y, -0.95)] : [Math.sin(g) * r, y]); } return h.shape(O, [[0.4, 0.6], [0, 0.62], [-0.4, 0.6]], h.C, '', Math.max(2, h.tx)); },
  fr: h => h.shape(h.arc(1.04, 1.08, 92), LN.nat, h.C, '', 3) + h.curls([[-0.9, -0.95], [-0.45, -1.3], [0.08, -1.42], [0.6, -1.22], [0.98, -0.8], [-1.24, -0.4], [1.26, -0.3], [-0.2, -1.05], [0.35, -0.98], [-0.62, -0.85], [0.72, -0.72], [-1.12, 0.12], [1.12, 0.16]].filter(p => !h.hat || Math.abs(p[0]) > 1.05))
});
cut('px', 'Joãozinho', 1, { fr: h => h.shape(h.arc(1.05, 1.14 * h.vol, 99), [[0.97, 0.2], [0.95, -0.08], [0.86, -0.3], [0.5, -0.34], [0.05, -0.48], [-0.4, -0.78], [-0.66, -0.5], [-0.9, -0.16], [-0.97, 0.2]], h.C) + (h.tx < 2 ? h.line([[[-0.34, -0.86], [0.1, -0.62], [0.55, -0.44]], [[-0.26, -0.98], [0.3, -0.8], [0.8, -0.46]]], 0.9) + h.line([[[-0.1, -1.03], [0.2, -1.01], [0.45, -0.92]]], 1.6, h.L, 0.5) : h.curls(TOP)) });
cut('ch', 'Chanel', 2, { or: 0, bk: h => nuca(h, 0.96, 0.98), fr: h => { const [O, I] = ferradura(h, { end: 0.94, tip: 0.98, gap: 0.82, w: 1.04, line: LN.cortina }); return h.shape(O, I, h.C) + fios(h, 0); } });
cut('cf', 'Chanel com franja', 2, { or: 0, bk: h => nuca(h, 0.96, 0.98), fr: h => { const [O, I] = ferradura(h, { end: 0.94, tip: 0.98, gap: 0.82, w: 1.04, line: LN.franja }); return h.shape(O, I, h.C) + (h.tx < 2 ? h.line([[[-0.5, -0.46], [-0.4, -0.8]], [[0, -0.48], [0, -0.86]], [[0.5, -0.46], [0.4, -0.8]], [[1.02, 0], [1.04, 0.6]], [[-1.02, 0], [-1.04, 0.6]]], 0.9) + h.line([[[-0.5, -0.94], [0, -1.02], [0.5, -0.94]]], 1.6, h.L, 0.45) : h.curls(TOP)); } });
cut('om', 'No ombro, atrás da orelha', 2, { bk: h => nuca(h, 1.5, 1.1), fr: h => h.shape(h.arc(1.05, 1.13 * h.vol, 97), h.fr2 || LN.cortina, h.C) + fios(h, 0) });
cut('lf', 'Longo com franja reta', 3, { bk: h => nuca(h, 1.56, 1.1), fr: h => h.shape(h.arc(1.07, 1.13 * h.vol, 99), LN.franja, h.C) + (h.tx < 2 ? h.line([[[-0.5, -0.45], [-0.42, -0.8]], [[0, -0.47], [0, -0.86]], [[0.5, -0.45], [0.42, -0.8]]], 0.9) + h.line([[[-0.5, -0.94], [0, -1.02], [0.5, -0.94]]], 1.6, h.L, 0.45) : h.curls(TOP)) });
cut('lg', 'Longo solto', 3, { or: 0, bk: h => nuca(h, 1.5, 1.04), fr: h => { const [O, I] = ferradura(h, { end: 1.86, tip: 1.02, gap: 0.8, w: h.tx >= 2 ? 1.12 : 1.02 }); return h.shape(O, I, h.C) + fios(h, 0, { c: TOP.concat([]) }) + (h.tx < 2 ? h.line([[[1.03, 0.3], [1.02, 0.9], [0.98, 1.6]], [[-1.03, 0.3], [-1.02, 0.9], [-0.98, 1.6]]], 0.9) : h.curls([[1.08, 0.2], [1.1, 0.75], [1.06, 1.3], [-1.08, 0.3], [-1.1, 0.85], [-1.06, 1.4]])); } });
cut('ll', 'Longo jogado de lado', 3, { or: 0, bk: h => nuca(h, 1.45, 1.02), fr: h => { const a = h.arc(1.06, 1.16 * h.vol, 100, 84, 8), w = h.tx >= 2 ? 1.1 : 1; const O = a.concat([[1.14 * w, 0.4], [1.24 * w, 1.0], [1.16 * w, 1.6], [0.86, 2.0]]); const I = [[0.62, 1.7], [0.74, 1.2], [0.86, 0.7], [0.97, 0.3]].concat(LN.lado.slice(1, -1), [[-1.0, 0.16]]); return h.shape(O, I, h.C) + (h.tx < 2 ? h.line([[[-0.4, -0.9], [0.2, -0.76], [0.74, -0.44], [1.0, 0.2], [1.02, 1.0], [0.86, 1.7]], [[-0.3, -1.0], [0.4, -0.88], [0.94, -0.4], [1.1, 0.4]]], 0.9) + h.line([[[-0.1, -1.05], [0.25, -1.02], [0.5, -0.92]]], 1.6, h.L, 0.5) : h.curls(TOP.concat([[1.05, 0.3], [1.08, 0.9], [0.92, 1.45]]))); } });
cut('cv', 'Cachos volumosos', 2, { or: 0, bk: h => { const t = Math.max(1, h.tx); return h.shape([[-0.95, 1.12], [-1.42, 0.7], [-1.5, 0.05]].concat(h.arc(1.44, h.hat ? 1.06 : 1.36, 76, 76, 7), [[1.5, 0.05], [1.42, 0.7], [0.95, 1.12]]), [[0.4, 1.1], [0, 1.1], [-0.4, 1.1]], h.D, '', t); }, fr: h => { const t = Math.max(1, h.tx); return h.shape([[-1.02, 0.5], [-1.26, 0.1], [-1.24, -0.4]].concat(h.arc(1.24, h.hat ? 1.06 : 1.3, 64, 64, 7), [[1.24, -0.4], [1.26, 0.1], [1.02, 0.5]]), [[0.9, 0.3], [0.93, -0.1], [0.74, -0.42], [0.36, -0.56], [-0.06, -0.7], [-0.44, -0.52], [-0.78, -0.4], [-0.93, -0.08], [-0.9, 0.3]], h.C, '', t) + Object.assign({}, h, { tx: t }).curls([[-0.7, -0.78], [-0.3, -1.06], [0.14, -1.1], [0.58, -0.92], [0.98, -0.5], [-1.04, -0.44], [1.06, 0.0], [-1.08, 0.06], [-0.1, -0.86], [0.34, -0.76]]); } });
cut('pv', 'Permanente', 1, { or: 0, fr: h => h.shape([[-0.98, 0.22], [-1.14, -0.05]].concat(h.arc(1.16, h.hat ? 1.05 : 1.24, 78, 78, 7), [[1.14, -0.05], [0.98, 0.22]]), [[0.92, 0.1], [0.86, -0.28], [0.44, -0.46], [0, -0.5], [-0.44, -0.46], [-0.86, -0.28], [-0.92, 0.1]], h.C, '', 2) + Object.assign({}, h, { tx: 2 }).curls([[-0.76, -0.62], [-0.44, -0.92], [-0.02, -1.0], [0.4, -0.94], [0.74, -0.64], [-0.22, -0.7], [0.2, -0.7], [-1.0, -0.2], [1.0, -0.2]]) });
// ---- presos ----
cut('rc', 'Rabo de cavalo', 3, { solto: 1, bk: h => h.shape([[0.55, -0.98], [1.0, -1.12], [1.42, -0.7], [1.5, 0.05], [1.4, 0.8], [1.12, 1.25]], [[1.02, 0.7], [1.06, 0.1], [0.9, -0.5]], h.D) , fr: h => preso(h, 0.4) + (h.hat ? '' : `<circle cx="${fx(h.X(0.8))}" cy="${fx(h.Y(-0.88))}" r="2.6" fill="#ff4f8b"/>`) });
cut('cq', 'Coque alto', 2, { solto: 1, fr: h => (h.hat ? '' : h.blob(0, -1.32, 0.38, 0.35, h.C) + (h.tx < 2 ? h.line([[[-0.2, -1.4], [0.05, -1.5], [0.25, -1.36]], [[-0.24, -1.24], [0, -1.32], [0.2, -1.2]]], 0.9) : h.curls([[-0.12, -1.4], [0.14, -1.3], [-0.02, -1.2]]))) + preso(h, 0) });
cut('cd', 'Coque de lado', 2, { solto: 1, fr: h => (h.hat ? '' : h.blob(0.86, -0.96, 0.32, 0.31, h.C)) + h.shape(h.arc(1.03, 1.08, 97), LN.lado.map(p => [p[0], p[1] * 0.98]), h.C) + (h.tx < 2 ? h.line([[[-0.4, -0.88], [0.1, -0.78], [0.6, -0.76]], [[-0.3, -0.98], [0.2, -0.94], [0.62, -0.9]]], 0.9) : h.curls(TOP.slice(0, 5))) });
cut('cx', 'Coque baixo', 2, { solto: 1, bk: h => h.blob(0.98, 0.86, 0.36, 0.33, h.D), fr: h => h.shape(h.arc(1.03, 1.08, 97), LN.lado, h.C, '', h.tx === 3 ? 3 : 0) + h.line([[[-0.4, -0.9], [0.2, -0.72], [0.8, -0.36]], [[-0.55, -0.84], [-0.84, -0.46]], [[-0.2, -1], [0.4, -0.9], [0.9, -0.4]]], 0.9) });
cut('sb', 'Meio preso', 3, { solto: 1, bk: h => nuca(h, 1.52, 1.1), fr: h => (h.hat ? '' : h.blob(0, -1.27, 0.33, 0.31, h.C)) + preso(h, 0, 0, LN.nat) });
cut('mc', 'Maria-chiquinha', 2, {
  solto: 1,
  bk: h => (h.tx >= 2 ? [-1, 1].map(s => h.blob(1.2 * s, -0.2, 0.42, 0.42, h.C)).join('') : [-1, 1].map(s => h.shape(s > 0 ? [[1.0, -0.42], [1.34, -0.44], [1.56, -0.02], [1.5, 0.5], [1.26, 0.84]] : [[-1.26, 0.84], [-1.5, 0.5], [-1.56, -0.02], [-1.34, -0.44], [-1.0, -0.42]], s > 0 ? [[1.1, 0.4], [1.0, 0]] : [[-1.0, 0], [-1.1, 0.4]], h.C)).join('')),
  fr: h => h.shape(h.arc(1.03, 1.08, 97), h.tx === 3 ? LN.alta : LN.nat, h.C, '', h.tx === 3 ? 3 : 0) + h.line([[[0, -1.06], [0, -0.66]]], 1, h.D, 0.7) + h.line([[[0.2, -0.9], [0.62, -0.66]], [[-0.2, -0.9], [-0.62, -0.66]]], 0.9) + [-1, 1].map(s => laco(h, 1.04 * s, -0.24, 0.13)).join('')
});
cut('pf', 'Puff', 2, { solto: 1, fr: h => (h.hat ? '' : h.blob(0, -1.42, 0.74, 0.6, h.C, Math.max(2, h.tx)) + h.curls([[-0.4, -1.5], [0, -1.66], [0.4, -1.48], [-0.14, -1.3], [0.24, -1.28]])) + preso(h, 0) + (h.hat ? '' : h.line([[[-0.5, -0.9], [0, -1.06], [0.5, -0.9]]], 3.2, '#ff4f8b', 1)) });
cut('tl', 'Trança de lado', 3, { solto: 1, fr: h => h.shape(h.arc(1.04, 1.1, 97), LN.lado, h.C, '', h.tx === 3 ? 3 : 0) + h.line([[[-0.4, -0.9], [0.2, -0.74], [0.8, -0.38]], [[-0.25, -1], [0.4, -0.9], [0.92, -0.4]]], 0.9) + tranca(h, [[1.0, 0.36], [1.02, 0.85], [0.9, 1.35], [0.72, 1.85]], 0.2, 0.13) });
cut('td', 'Duas tranças', 3, { solto: 1, fr: h => h.shape(h.arc(1.04, 1.09, 97), LN.cortina, h.C, '', h.tx === 3 ? 3 : 0) + h.line([[[0, -1.06], [0, -0.9]]], 1, h.D, 0.7) + h.line([[[0.1, -0.9], [0.55, -0.66], [0.88, -0.2]], [[-0.1, -0.9], [-0.55, -0.66], [-0.88, -0.2]]], 0.9) + tranca(h, [[1.02, 0.3], [1.06, 0.85], [1.0, 1.4], [0.94, 1.8]], 0.17, 0.12) + tranca(h, [[-1.02, 0.3], [-1.06, 0.85], [-1.0, 1.4], [-0.94, 1.8]], 0.17, 0.12) });
// ---- tranças, nagô, dreads ----
const FIOS = (h, L, w, c = h.C, k = h.D) => { const d = L.map(P => { const a = h.M(P); return `M${fx(a[0][0])} ${fx(a[0][1])}${catmull(a)}`; }).join(''); return `<path d="${d}" stroke="${k}" stroke-width="${fx(w + 1)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; };
cut('bx', 'Box braids', 3, {
  or: 0, bk: h => nuca(h, 1.5, 1.08, 0),
  fr: h => { const L = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const k = i * 0.13; L.push([[(0.2 + k * 1.4) * s, -1.0 + k * 0.4], [(0.86 + k * 0.5) * s, -0.5 + k * 0.1], [(0.92 + k * 0.9) * s, 0.4], [(0.84 + k * 1.05) * s, 1.1], [(0.78 + k * 1.1) * s, 1.8 - k * 0.5]]); } const a = h.M(L.map(P => P[4])); return h.shape(h.arc(1.05, 1.1, 94), LN.cortina, h.C, '', 0) + FIOS(h, L, 2.5) + h.line([[[0, -1.08], [0, -0.92]]], 1, h.D, 0.8) + (h.conta === false ? '' : `<g fill="${GOLD}">${a.filter((_, i) => i % 2 === 0).map(p => `<rect x="${fx(p[0] - 1.6)}" y="${fx(p[1] - 3)}" width="3.2" height="2.6" rx="1"/>`).join('')}</g>`); }
});
cut('ng', 'Nagô', 2, {
  bk: h => FIOS(h, [-0.72, -0.4, 0.4, 0.72].map(u => [[u * 1.2, 0.5], [u * 1.32, 1.0], [u * 1.2, 1.42]]), 2.6, h.C),
  fr: h => h.shape(h.arc(1.0, 1.03, 88), LN.nat, h.C, ' opacity=".62"', 0) + FIOS(h, [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78].map(u => [[u * 0.98, -0.63 + Math.abs(u) * 0.22 + (Math.abs(u) > 0.7 ? 0.06 : 0)], [u * 0.95, -0.82 + Math.abs(u) * 0.14], [u * 0.72, -1.02 + Math.abs(u) * 0.16]]), 2.4)
});
cut('dr', 'Dreads', 2, {
  or: 0, bk: h => FIOS(h, [-0.96, -0.66, -0.34, 0, 0.34, 0.66, 0.96].map(u => [[u, 0.1], [u * 1.1, 0.8], [u * 1.08, 1.34]]), 4, h.D, shade(h.D, 0.8)),
  fr: h => h.shape(h.arc(1.05, h.hat ? 1.04 : 1.14, 92), LN.alta, h.C, '', h.hat ? 0 : 2) + FIOS(h, [[-0.12, -1.0, -0.62, -0.72, -0.94, 0, -1.02, 0.78], [-0.4, -0.94, -0.9, -0.5, -1.12, 0.1, -1.18, 0.62], [0.12, -1.0, 0.62, -0.72, 0.94, 0, 1.02, 0.78], [0.4, -0.94, 0.9, -0.5, 1.12, 0.1, 1.18, 0.62]].map(a => [[a[0], a[1]], [a[2], a[3]], [a[4], a[5]], [a[6], a[7]]]), 4)
});
cut('tw', 'Twists', 1, { fr: h => h.shape(h.arc(1.02, 1.05, 93), LN.nat, h.C, '', 0) + (h.hat ? '' : FIOS(h, [-74, -52, -30, -8, 14, 36, 58, 78].map((g, i) => { const a = g * Math.PI / 180, k = i % 2 ? 1.34 : 1.26; return [[Math.sin(a) * 0.92, -Math.cos(a) * 0.92], [Math.sin(a) * k + 0.05, -Math.cos(a) * k]]; }).concat([[[-0.5, -0.66], [-0.56, -0.46]], [[-0.18, -0.74], [-0.2, -0.52]], [[0.16, -0.74], [0.18, -0.52]], [[0.5, -0.66], [0.56, -0.46]]]), 3.4)) });
cut('fe', 'Franja no olho', 2, { or: 0, bk: h => nuca(h, 0.98, 0.98), fr: h => { const [O] = ferradura(h, { end: 0.98, tip: 1.0, w: 1.02 }); return h.shape(O, [[0.84, 0.98], [0.9, 0.55], [0.82, 0.22], [0.5, 0.06], [0.1, -0.2], [-0.34, -0.62], [-0.46, -0.84], [-0.66, -0.5], [-0.92, -0.04], [-0.92, 0.5], [-0.84, 0.98]], h.C) + (h.tx < 2 ? h.line([[[-0.38, -0.92], [0.12, -0.5], [0.66, -0.06]], [[-0.3, -1], [0.4, -0.6], [0.88, -0.1]], [[-0.5, -0.92], [-0.86, -0.4]]], 1) : h.curls(TOP.concat([[0.3, -0.4], [0.6, -0.2]]))); } });
// ---- de criança (quem penteia é a família) ----
cut('kx', 'Chafariz', 1, { solto: 1, kid: 1, fr: h => FIOS(h, [[0, -1.0, -0.04, -1.36, -0.42, -1.5], [0, -1.0, 0, -1.44, 0.02, -1.66], [0, -1.0, 0.04, -1.36, 0.42, -1.5], [0, -1.0, -0.02, -1.42, -0.2, -1.62], [0, -1.0, 0.02, -1.42, 0.22, -1.62]].map(a => [[a[0], a[1]], [a[2], a[3]], [a[4], a[5]]]), 2.4, h.C, h.C) + h.shape(h.arc(1.02, 1.06, 95), LN.nat, h.C, '', h.tx === 3 ? 3 : 0) + laco(h, 0, -1.08, 0.14) });
cut('kg', 'Lambido com gel', 1, { kid: 1, fr: h => h.shape(h.arc(1.01, 1.04, 95), [[0.99, 0.08], [0.95, -0.2], [0.78, -0.46], [0.4, -0.56], [0, -0.96], [-0.4, -0.56], [-0.78, -0.46], [-0.95, -0.2], [-0.99, 0.08]], h.C, '', 0) + h.line([[[0.06, -0.92], [0.5, -0.74], [0.9, -0.34]], [[-0.06, -0.92], [-0.5, -0.74], [-0.9, -0.34]], [[0.1, -0.98], [0.6, -0.82]], [[-0.1, -0.98], [-0.6, -0.82]]], 0.9) + h.line([[[0.22, -0.92], [0.5, -0.86]], [[-0.24, -0.92], [-0.52, -0.84]]], 2, '#ffffff', 0.55) });
// ---- os que deram errado (duram até o ano seguinte) ----
cut('xf', 'Franja das duas da manhã', 1, { ruim: 1, bk: (h, b) => (b >= 2 ? nuca(h, 1.5, 1.08) : ''), fr: (h, b) => h.shape(h.arc(b >= 2 ? 1.07 : 1.04, 1.12, 98), [[0.99, 0.12], [0.93, -0.14], [0.82, -0.5], [0.66, -0.68], [0.44, -0.58], [0.2, -0.66], [0.06, -0.44], [-0.2, -0.5], [-0.36, -0.28], [-0.66, -0.32], [-0.86, -0.18], [-0.95, 0], [-0.99, 0.12]], h.C, '', h.tx >= 2 ? h.tx : 0) + h.line([[[-0.6, -0.4], [-0.5, -0.8]], [[-0.1, -0.56], [-0.06, -0.88]], [[0.34, -0.7], [0.3, -0.94]]], 0.9) });
cut('xb', 'Com um buraco', 1, { ruim: 1, fr: h => h.shape(h.arc(1.04, 1.12, 96), LN.nat, h.C) + `<ellipse cx="${fx(h.X(0.46))}" cy="${fx(h.Y(-0.8))}" rx="${fx(h.hr * 0.24)}" ry="${fx(h.hr * 0.17)}" fill="${h.skin}" transform="rotate(28 ${fx(h.X(0.46))} ${fx(h.Y(-0.8))})"/>` + (h.tx < 2 ? h.line([[[-0.5, -0.7], [-0.3, -0.95]], [[-0.1, -0.74], [0, -0.98]]], 0.9) : h.curls(TOP.slice(0, 3))) });
cut('xd', 'Escadinha', 2, { ruim: 1, or: 0, bk: h => nuca(h, 0.7, 0.92), fr: h => { const st = s => [[1.05, -0.1], [1.05, 0.12], [1.16, 0.12], [1.16, 0.38], [1.02, 0.38], [1.02, 0.62], [1.12, 0.62], [1.12, 0.84], [0.86, 0.84], [0.86, 0.5], [0.94, 0.1]].map(p => [p[0] * s, p[1]]); const a = h.M(h.arc(1.05, 1.12, 82, 82, 7)), R = h.M(st(1)), L = h.M(st(-1)).reverse(), I = h.M(LN.franja.slice(1, -1)), l = P => P.map(p => `L${fx(p[0])} ${fx(p[1])}`).join(''); return `<path d="M${fx(a[0][0])} ${fx(a[0][1])}${catmull(a)}${l(R)}${l(I)}${l(L)}Z" fill="${h.C}"/>` + h.line([[[-0.5, -0.45], [-0.42, -0.8]], [[0, -0.47], [0, -0.86]], [[0.5, -0.45], [0.42, -0.8]]], 0.9); } });
cut('xc', 'Capacete', 1, { ruim: 1, or: 0, fr: h => h.shape([[-1.06, 0.42], [-1.28, 0.1], [-1.34, -0.4]].concat(h.arc(1.3, h.hat ? 1.05 : 1.34, 60, 60, 5), [[1.34, -0.4], [1.28, 0.1], [1.06, 0.42]]), [[0.92, 0.36], [0.9, -0.1], [0.84, -0.4], [0, -0.44], [-0.84, -0.4], [-0.9, -0.1], [-0.92, 0.36]], h.C, '', 0) + h.line([[[-0.9, -0.76], [-0.5, -1.08], [0, -1.18]]], 3, '#ffffff', 0.4) + h.line([[[0.4, -0.5], [0.6, -0.9]], [[-0.4, -0.5], [-0.6, -0.9]]], 0.9) });
cut('xp', 'Poodle', 1, { ruim: 1, fr: h => h.shape(h.arc(1.0, 1.03, 90), LN.nat, h.C, ' opacity=".5"', 0) + (h.hat ? '' : h.blob(0, -1.18, 0.46, 0.42, h.C, 2)) + h.blob(-0.98, -0.42, 0.34, 0.34, h.C, 2) + h.blob(0.98, -0.42, 0.34, 0.34, h.C, 2) + h.curls([[0, -1.2], [-0.2, -1.05], [0.98, -0.4], [-0.98, -0.4]], 1.8) });
cut('xe', 'Corte dos ETs', 1, { ruim: 1, fr: h => RASP(h, 0.35) + (h.hat ? '' : FIOS(h, [[[-0.3, -0.9], [-0.46, -1.3], [-0.7, -1.5]], [[0.3, -0.9], [0.46, -1.3], [0.7, -1.5]]], 2.6, h.C, h.C) + `<g fill="${h.C}"><circle cx="${fx(h.X(-0.7))}" cy="${fx(h.Y(-1.5))}" r="3.4"/><circle cx="${fx(h.X(0.7))}" cy="${fx(h.Y(-1.5))}" r="3.4"/></g>` + `<path d="M${fx(h.X(0))} ${fx(h.Y(-0.82))}m-4 0a4 4 0 1 1 4 4a2.4 2.4 0 1 1 -1 -4.6" stroke="${h.C}" stroke-width="1.6" fill="none"/>`) });
cut('ol', 'No ombro, risca de lado', 2, { bk: h => nuca(h, 1.5, 1.1), fr: h => h.shape(h.arc(1.05, 1.14 * h.vol, 97), LN.lado, h.C) + (h.tx < 2 ? h.line([[[-0.4, -0.9], [0.1, -0.76], [0.6, -0.58], [0.92, -0.26]], [[-0.3, -1.0], [0.3, -0.92], [0.8, -0.56]], [[-0.55, -0.84], [-0.84, -0.42]]], 0.9) + h.line([[[-0.05, -1.03], [0.25, -1.0], [0.48, -0.9]]], 1.6, h.L, 0.5) : h.curls(TOP)) });

// corte de quem nunca escolheu. Genes antigos: o mesmo desenho de sempre. Genes novos (cs): varia com idade, textura e gênero
const OLD_F = ['om', 'cd', 'ol', 'cv', 'sb', 'px', 'bk', 'lf', 'mc'], OLD_M = ['cl', 'sc', 'mq', 'cc', 'tp', 'cp', 'bk', 'fj', 'mo'];
const W = s => s.split(' ').map(x => { const [k, n] = x.split(':'); return [k, +n]; });
const LISTA = {
  mk: [W('fj:26 mq:22 cl:20 sc:12 bg:14 cp:6'), W('fj:18 sc:18 bg:20 mq:18 cl:16 cp:10'), W('cc:46 mq:16 dg:14 cv:12 cp:12'), W('bc:44 mq:18 dg:16 bk:14 ng:8')],
  fk: [W('mc:24 lf:22 om:14 rc:14 cf:12 td:8 ol:6'), W('mc:22 om:18 ol:14 rc:16 lf:12 cf:8 tl:10'), W('mc:26 cv:34 rc:12 cq:12 sb:8 om:8'), W('mc:26 pf:20 bk:18 td:14 ng:12 bx:10')],
  m: [W('cl:16 tp:15 mq:16 dg:16 bg:12 sc:9 cp:7 rz:6 ml:3'), W('sc:16 tp:14 bg:15 dg:14 cl:13 cp:12 mq:12 ml:4'), W('cc:40 dg:22 mq:12 cp:10 cv:8 rz:8'), W('bc:28 dg:26 rz:12 bk:12 dr:9 ng:7 tw:6')],
  f: [W('lg:20 om:14 ol:13 lf:10 ch:13 ll:12 rc:7 px:5 cq:3 cf:3'), W('ll:18 lg:20 ol:16 om:14 ch:11 sb:6 rc:6 px:5 cx:4'), W('cv:44 lg:20 om:8 ll:9 cq:7 sb:5 px:7'), W('bk:26 bx:18 bc:13 pf:10 ng:9 cv:10 cq:6 dr:4 tw:4')],
  mv: [W('cl:34 mq:30 rz:10 sc:12 fj:4 cp:4 bg:6'), W('cl:30 mq:26 sc:18 rz:10 cp:8 bg:8'), W('mq:34 cc:30 cl:20 rz:16'), W('bc:46 mq:24 rz:22 bk:8')],
  fv: [W('ch:26 px:22 cx:20 pv:14 om:10 cf:8'), W('pv:26 ch:22 px:20 cx:18 ol:14'), W('pv:34 cv:30 px:16 cx:20'), W('bc:34 bk:18 cx:16 pv:14 ng:8 tw:10')]
};
const escolhe = (L, n) => { const T = L.reduce((s, x) => s + x[1], 0); let t = (n % 100 + 0.5) / 100 * T; for (const [k, w] of L) { t -= w; if (t < 0) return k; } return L[0][0]; };
// { c: corte, tx } de fábrica nesta idade
AV.base = (p, av, age, R) => {
  const f = p.g === 'f';
  if (av.cs != null) {
    const tx = AV.tx(av), k = age < 13 ? 'k' : age >= 62 ? 'v' : '';
    if (av.ct && CUT[av.ct] && age >= 13) return { c: av.ct, tx };
    return { c: escolhe(LISTA[(f ? 'f' : 'm') + k][tx], (av.cs * 7 + (k === 'k' ? 13 : k === 'v' ? 41 : 0)) % 100), tx };
  }
  let st = (((av.style | 0) % 6) + 6) % 6;
  const rs = R(2), pA = av.skin >= 4 ? 0.3 : av.skin >= 3 ? 0.12 : 0.04;
  if (rs < pA) st = 6; else if (rs < pA + 0.13) st = 7; else if (f && age < 16 && rs < pA + 0.27) st = 8;
  if (!f && !(p.id === 'me') && age >= 15 && age <= 35 && R(9) < 0.03) st = 8;
  return { c: (f ? OLD_F : OLD_M)[st], tx: AV.tx(av, st) };
};
// entradas (estágio 1) e coroa (estágio 2), para quem não raspa nem usa peruca
const CALVO = [null,
  h => h.shape(h.arc(1.02, 1.08, 95), LN.entrada, h.C, '', h.tx === 3 ? 3 : 0) + (h.tx < 2 ? h.line([[[0.1, -0.8], [0.2, -0.98]], [[-0.1, -0.8], [-0.16, -0.98]]], 0.9) : ''),
  h => [-1, 1].map(s => h.shape(s > 0 ? [[0.8, -0.56], [1.0, -0.42], [1.06, -0.1], [1.0, 0.22]] : [[-1.0, 0.22], [-1.06, -0.1], [-1.0, -0.42], [-0.8, -0.56]], s > 0 ? [[0.93, 0.18], [0.9, -0.16]] : [[-0.9, -0.16], [-0.93, 0.18]], h.C)).join('') + `<path d="M${fx(h.X(-0.42))} ${fx(h.Y(-0.8))}q5 -3 11 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".42" fill="none"/>`
];

// tinturas: natural é não ter nada. lz = luzes (mechas claras sobre a cor natural), pt = pontas coloridas
AV.DYE = { pr: ['Preto', '#17110f'], ca: ['Castanho', '#4a2c1a'], cm: ['Mel', '#8a5427'], lo: ['Loiro', '#d9a441'], pl: ['Platinado', '#efe3bd'], ru: ['Ruivo', '#b2381f'], ac: ['Acaju', '#6e1f24'], vm: ['Vermelho', '#e8325a'], rs: ['Rosa', '#ff4fa3'], rx: ['Roxo', '#8e5cf0'], az: ['Azul', '#3d8bff'], tq: ['Turquesa', '#1fc2a8'], vd: ['Verde', '#3fae4a'], lj: ['Laranja', '#ff7a1a'], gr: ['Prata', '#b9bcc9'], nu: ['Nuvem', '#9fd4f5'] };

// ======================================================================
// ROUPA
// ======================================================================
AV.COR = ['#ff5a4e', '#ff8a3d', '#ffb627', '#3fbf6f', '#2bb3a3', '#5bc0eb', '#4d7cfe', '#8e5cf0', '#f2709c', '#f4f1ea', '#a3765a', '#26303f'];
const estampas = {
  cap: (x, y) => `<g fill="#8a5a34"><path d="M${x - 10} ${y + 5}q-1.4 -9.4 6 -10q4 -.4 6.6 .8l.6 -2.4q1.6 -.8 2 1.6q5.4 -.2 6 2.8q.5 4 -1.8 4.4h-3.4q-.4 2.6 -1.6 3.6v3.2h-2.4v-2.2h-6.4v2.2h-2.4v-2.4q-2.6 -.2 -3.2 -1.6z"/></g><circle cx="${x + 5.6}" cy="${y - 2.6}" r=".85" fill="${INK}"/><path d="M${x + 10} ${y - 1.6}v1.4" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`,
  aba: (x, y) => `<ellipse cx="${x}" cy="${y + 3}" rx="5" ry="6.4" fill="#ffc83d"/><path d="M${x - 4} ${y}l8 6M${x + 4} ${y}l-8 6M${x - 4.6} ${y + 4}l6 4.6M${x + 4.6} ${y + 4}l-6 4.6" stroke="#d99a1e" stroke-width=".8"/><path d="M${x} ${y - 3}l-5 -4l3.4 .4l-1 -3.6l2.6 2.6l2.6 -2.6l-1 3.6l3.4 -.4z" fill="#2f9e52"/>`,
  cor: (x, y) => `<path d="M${x} ${y + 8}l-7.4 -7.4a4.3 4.3 0 0 1 7.4 -4.6a4.3 4.3 0 0 1 7.4 4.6z" fill="#e8325a"/>`,
  rai: (x, y) => `<path d="M${x + 2} ${y - 7}l-7 9h4l-2 7l8 -10h-4.4z" fill="#ffd23f" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>`,
  est: (x, y) => `<path d="M${x} ${y - 6.4}l2 4.4l4.8 .4l-3.6 3.2l1.2 4.8l-4.4 -2.6l-4.4 2.6l1.2 -4.8l-3.6 -3.2l4.8 -.4z" fill="#ffd23f"/>`,
  bob: (x, y, c) => `<text x="${x}" y="${y + 4}" font-size="9" font-weight="700" font-family="Fredoka,Nunito,sans-serif" text-anchor="middle" fill="${c}">BOBO</text>`,
  car: (x, y) => `<g fill="#c98a3f"><circle cx="${x}" cy="${y + 1}" r="6"/><path d="M${x - 6} ${y - 5}l4.6 1.4l-4 5z M${x + 6} ${y - 5}l-4.6 1.4l4 5z" fill="#9a6428"/></g><ellipse cx="${x}" cy="${y + 3.4}" rx="3.2" ry="2.4" fill="#f2dcb4"/><circle cx="${x}" cy="${y + 2.4}" r="1" fill="${INK}"/><circle cx="${x - 2.4}" cy="${y - 0.4}" r=".8" fill="${INK}"/><circle cx="${x + 2.4}" cy="${y - 0.4}" r=".8" fill="${INK}"/>`
};
AV.QTD = { li: 'Lisa', ls: 'Listrada', xd: 'Xadrez', po: 'De bolinha', fl: 'Florida', on: 'Oncinha', td: 'Tie-dye', cap: 'Capivara', aba: 'Abacaxi', cor: 'Coração', rai: 'Raio', est: 'Estrela', bob: 'BOBO', car: 'Caramelo' };
const estampa = (q, b, c, wide) => { // b = { hw, y0, nk, bw }
  if (wide) { const hw = y => (y < b.nk + 20 ? 0 : (wide[0] + (y - b.nk - 20) * wide[1]) * b.s - 0.8); b = Object.assign({}, b, { hw, y0: v => { let y = b.nk + 20; while (y < 104 && hw(y) < Math.abs(v)) y += 0.5; return Math.max(y, b.nk + (Math.abs(v) < 13 * b.s ? wide[2] : 20)); } }); }
  const claro = lum(c) > 0.72, a = claro ? shade(c, 0.78) : shade(c, 1.45), w = claro ? '#ff5a4e' : WHITE, y0 = b.nk + (wide ? wide[2] : 16);
  if (estampas[q]) return b.nk > 76 ? '' : estampas[q](50, b.nk + 23, claro ? INK : WHITE);
  if (q === 'ls') { let s = ''; for (let y = y0; y < 103; y += 6) s += `M${fx(50 - b.hw(y))} ${y}Q50 ${y + 3.4} ${fx(50 + b.hw(y))} ${y}`; return `<path d="${s}" stroke="${w}" stroke-width="2.4" fill="none"/>`; }
  if (q === 'xd') { let s = ''; for (let y = y0; y < 104; y += 9) s += `M${fx(50 - b.hw(y))} ${y}H${fx(50 + b.hw(y))}`; for (const x of [-27, -18, -9, 0, 9, 18, 27]) s += `M${50 + x} ${fx(b.y0(x) + 1)}V104`; return `<path d="${s}" stroke="${shade(c, 0.62)}" stroke-width="2.6" opacity=".55" fill="none"/><path d="${s}" stroke="${w}" stroke-width=".8" opacity=".8" fill="none" stroke-dasharray="6 3"/>`; }
  const pts = []; [[0, y0 + 2, 1], [-11, y0 + 1, 0], [11, y0 + 1, 0], [-21, y0 + 5, 1], [21, y0 + 5, 1], [-6, y0 + 10, 1], [7, y0 + 10, 0], [-16, y0 + 13, 0], [17, y0 + 13, 1], [-28, y0 + 13, 0], [28, y0 + 13, 0], [-1, y0 + 17, 0], [-25, y0 + 19, 1], [26, y0 + 19, 0], [-10, y0 + 19, 1], [11, y0 + 18, 1]].forEach(p => { if (p[1] < 103 && Math.abs(p[0]) < b.hw(p[1]) - 2.4) pts.push([50 + p[0], fx(p[1]), p[2]]); });
  if (q === 'po') return `<g fill="${w}">${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.7"/>`).join('')}</g>`;
  if (q === 'fl') return pts.map(p => { const k = p[2] ? '#fff' : '#ffd23f'; return `<g fill="${k}">${[0, 1, 2, 3, 4].map(i => `<circle cx="${fx(p[0] + Math.cos(i * 1.257) * 1.7)}" cy="${fx(p[1] + Math.sin(i * 1.257) * 1.7)}" r="1.25"/>`).join('')}</g><circle cx="${p[0]}" cy="${p[1]}" r="1" fill="${p[2] ? '#ff8a3d' : '#c2334a'}"/>`; }).join('');
  if (q === 'on') { const e = lum(c) < 0.25 ? '#e0a53c' : '#4a2a16'; return pts.map((p, i) => `<g transform="translate(${p[0]} ${p[1]}) rotate(${i * 67 % 360})"><circle r="1.5" fill="#b9772f"/><path d="M-2.2 .6a2.3 2.3 0 0 1 2.8 -2.8M2.2 -.4a2.3 2.3 0 0 1 -2.6 2.6" fill="none" stroke="${e}" stroke-width="1.4" stroke-linecap="round"/></g>`).join(''); }
  if (q === 'td') { const y = b.nk + 25; return [['#ffd23f', 12], ['#ff5a9e', 8.6], ['#5bc0eb', 5], ['#fff', 1.8]].map(r => `<circle cx="50" cy="${y}" r="${r[1]}" fill="none" stroke="${r[0]}" stroke-width="2.4" stroke-dasharray="7 1.6" opacity=".9"/>`).join(''); }
  return a ? '' : '';
};
AV.PECA = { tee: 'Camiseta', gv: 'Gola V', reg: 'Regata', alc: 'Blusa de alcinha', omb: 'Ombro a ombro', bab: 'Blusa de babado', pol: 'Polo', soc: 'Camisa social', tri: 'Tricô', alt: 'Gola alta', mol: 'Moletom', jns: 'Jaqueta jeans', cou: 'Jaqueta de couro', blz: 'Blazer', mac: 'Jardineira', tim: 'Camisa de time', pij: 'Pijama' };
const SEMQ = { mol: 1, jns: 1, cou: 1, blz: 1, tim: 1 }; // a estampa vai na camiseta de baixo ou não cabe
AV.semEstampa = r => !!SEMQ[r];
// corpo: devolve { path da peça, detalhes }, com tudo em função do pescoço (nk) e da largura (bw)
const corpo = (nk, bw) => {
  const s = bw / 40, X = v => fx(50 + v * s), t0 = 50 - bw, t1 = 50 + bw, ys = nk + 10.5;
  const hw = y => { let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2, yy = (1 - t) * (1 - t) * 104 + 2 * t * (1 - t) * (nk + 15) + t * t * ys; if (yy > y) lo = t; else hi = t; } return (1 - lo * lo) * bw + lo * lo * 23 * s; };
  const y0 = x => { let y = ys; while (y < 104 && hw(y) < Math.abs(x)) y += 0.5; return y; };
  const L = `M${t0} 104 Q${t0} ${nk + 15} ${X(-23)} ${ys}`, R = `${X(23)} ${ys}Q${t1} ${nk + 15} ${t1} 104Z`;
  return { s, X, hw, y0, nk, bw, ys, L, R,
    gola: (w, d) => `${L}Q${X(-14)} ${nk + 9} ${50 - w} ${nk + 4.6}Q50 ${nk + 4.6 + d} ${50 + w} ${nk + 4.6}Q${X(14)} ${nk + 9} ${R}`,
    vau: (w, d) => `${L}Q${X(-14)} ${nk + 9} ${50 - w} ${nk + 4.6}L50 ${nk + 4.6 + d}L${50 + w} ${nk + 4.6}Q${X(14)} ${nk + 9} ${R}`,
    manga: c => `<path d="M${X(-28)} 104Q${X(-28.5)} 95 ${X(-26)} ${nk + 23}M${X(28)} 104Q${X(28.5)} 95 ${X(26)} ${nk + 23}" stroke="${c}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` };
};
const PECA = {
  tee: (b, c, q) => `<path d="${b.gola(9, 8)}" fill="${c}"/>` + q + b.manga(shade(c, 0.84)) + `<path d="M41 ${b.nk + 4.8}Q50 ${b.nk + 12.8} 59 ${b.nk + 4.8}" stroke="${shade(c, 0.76)}" stroke-width="2" fill="none"/>`,
  gv: (b, c, q) => `<path d="${b.vau(8.5, 14)}" fill="${c}"/>` + q + b.manga(shade(c, 0.84)) + `<path d="M41.5 ${b.nk + 4.8}L50 ${b.nk + 18.6}L58.5 ${b.nk + 4.8}" stroke="${shade(c, 0.76)}" stroke-width="2" fill="none" stroke-linejoin="round"/>`,
  reg: (b, c, q) => `<path d="M${b.X(-31)} 104 Q${b.X(-30)} 94 ${b.X(-23)} ${b.nk + 20}Q${b.X(-19)} ${b.nk + 15} ${b.X(-19)} ${b.nk + 9.6}L${b.X(-12.5)} ${b.nk + 8}Q${b.X(-12)} ${b.nk + 20} 50 ${b.nk + 20}Q${b.X(12)} ${b.nk + 20} ${b.X(12.5)} ${b.nk + 8}L${b.X(19)} ${b.nk + 9.6}Q${b.X(19)} ${b.nk + 15} ${b.X(23)} ${b.nk + 20}Q${b.X(30)} 94 ${b.X(31)} 104Z" fill="${c}"/>` + q + `<path d="M${b.X(-12.5)} ${b.nk + 8}Q${b.X(-12)} ${b.nk + 20} 50 ${b.nk + 20}Q${b.X(12)} ${b.nk + 20} ${b.X(12.5)} ${b.nk + 8}" stroke="${shade(c, 0.76)}" stroke-width="1.6" fill="none"/>`,
  alc: (b, c, q) => `<path d="M${b.X(-27)} 104 Q${b.X(-27)} 96 ${b.X(-22)} ${b.nk + 21}Q${b.X(-12)} ${b.nk + 17} 50 ${b.nk + 23}Q${b.X(12)} ${b.nk + 17} ${b.X(22)} ${b.nk + 21}Q${b.X(27)} 96 ${b.X(27)} 104Z" fill="${c}"/>` + q + `<path d="M${b.X(-18)} ${b.nk + 20}L${b.X(-14)} ${b.nk + 8.6}M${b.X(18)} ${b.nk + 20}L${b.X(14)} ${b.nk + 8.6}" stroke="${c}" stroke-width="2"/><path d="M${b.X(-22)} ${b.nk + 21}Q${b.X(-12)} ${b.nk + 17} 50 ${b.nk + 23}Q${b.X(12)} ${b.nk + 17} ${b.X(22)} ${b.nk + 21}" stroke="${shade(c, 0.76)}" stroke-width="1.3" fill="none"/>`,
  omb: (b, c, q) => `<path d="M${50 - b.bw} 104 Q${b.X(-39)} 96 ${b.X(-36)} ${b.nk + 20}Q50 ${b.nk + 29} ${b.X(36)} ${b.nk + 20}Q${b.X(39)} 96 ${50 + b.bw} 104Z" fill="${c}"/>` + q + `<path d="M${b.X(-36)} ${b.nk + 20}Q50 ${b.nk + 29} ${b.X(36)} ${b.nk + 20}L${b.X(37)} ${b.nk + 26}Q50 ${b.nk + 36} ${b.X(-37)} ${b.nk + 26}Z" fill="${shade(c, 0.86)}"/>`,
  bab: (b, c, q) => `<path d="${b.gola(11, 12)}" fill="${c}"/>` + q + b.manga(shade(c, 0.84)) + `<path d="M${50 - 13} ${b.nk + 6}${[0, 1, 2, 3, 4, 5].map(i => `q${i < 3 ? 1.2 : 3.2} ${i < 3 ? 5.4 : -0.6} 4.4 ${[3.4, 2.4, 0.8, -0.8, -2.4, -3.4][i]}`).join('')}" fill="${shade(c, lum(c) > 0.7 ? 0.9 : 1.25)}" stroke="${shade(c, 0.78)}" stroke-width=".8"/>`,
  pol: (b, c, q) => `<path d="${b.vau(8, 9)}" fill="${c}"/>` + q + b.manga(shade(c, 0.84)) + `<path d="M50 ${b.nk + 12}v10" stroke="${shade(c, 0.74)}" stroke-width="1.5"/><g fill="${WHITE}"><circle cx="50" cy="${b.nk + 15.5}" r=".9"/><circle cx="50" cy="${b.nk + 19.5}" r=".9"/></g><path d="M41 ${b.nk + 2.6}L50 ${b.nk + 12.6}L44.6 ${b.nk + 15.4}L38.4 ${b.nk + 6}ZM59 ${b.nk + 2.6}L50 ${b.nk + 12.6}L55.4 ${b.nk + 15.4}L61.6 ${b.nk + 6}Z" fill="${shade(c, lum(c) > 0.75 ? 0.9 : 1.22)}"/>`,
  soc: (b, c, q) => `<path d="${b.vau(8, 9)}" fill="${c}"/>` + q + b.manga(shade(c, 0.86)) + `<path d="M50 ${b.nk + 12}V104" stroke="${shade(c, 0.8)}" stroke-width="1.3"/><g fill="${lum(c) > 0.7 ? '#8a93a3' : WHITE}"><circle cx="50" cy="${b.nk + 17}" r="1"/><circle cx="50" cy="${b.nk + 23.5}" r="1"/><circle cx="50" cy="${b.nk + 30}" r="1"/></g><path d="M41.4 ${b.nk + 1.8}L50 ${b.nk + 12.6}L42.6 ${b.nk + 17}L37.8 ${b.nk + 5.4}ZM58.6 ${b.nk + 1.8}L50 ${b.nk + 12.6}L57.4 ${b.nk + 17}L62.2 ${b.nk + 5.4}Z" fill="${shade(c, lum(c) > 0.75 ? 0.92 : 1.15)}" stroke="${shade(c, 0.78)}" stroke-width=".7"/>`,
  tri: (b, c, q) => `<path d="${b.gola(9, 7)}" fill="${c}"/>` + (q || [15, 24].map((d, k) => { let s = '', n = 0; const y = b.nk + d + 2, w = b.hw(y) - 1; for (let x = -w; x < w - 1; x += 6) s += `${s ? 'L' : 'M'}${fx(50 + x)} ${y + (n++ % 2 ? 3 : 0)}`; return `<path d="${s}" stroke="${k ? shade(c, 0.72) : lum(c) > 0.7 ? '#c2334a' : WHITE}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>`; }).join('')) + b.manga(shade(c, 0.82)) + `<path d="M40.6 ${b.nk + 5}Q50 ${b.nk + 12.6} 59.4 ${b.nk + 5}" stroke="${shade(c, 0.78)}" stroke-width="3.6" fill="none"/><path d="M40.6 ${b.nk + 5}Q50 ${b.nk + 12.6} 59.4 ${b.nk + 5}" stroke="${shade(c, 0.62)}" stroke-width="3.2" stroke-dasharray=".8 2" fill="none"/>`,
  alt: (b, c, q) => `<path d="${b.gola(8, 3)}" fill="${c}"/>` + q + b.manga(shade(c, 0.84)) + `<path d="M41.6 ${b.nk - 1}Q50 ${b.nk + 4} 58.4 ${b.nk - 1}L59.4 ${b.nk + 6}Q50 ${b.nk + 11.4} 40.6 ${b.nk + 6}Z" fill="${shade(c, lum(c) < 0.25 ? 1.35 : 0.88)}"/><path d="M42 ${b.nk + 2.4}Q50 ${b.nk + 7} 58 ${b.nk + 2.4}" stroke="${shade(c, 0.7)}" stroke-width=".9" fill="none"/>`,
  mol: (b, c) => `<path d="${b.gola(10, 9)}" fill="${c}"/>` + b.manga(shade(c, 0.82)) + `<path d="M36.6 ${b.nk + 6}Q38 ${b.nk + 1} 42 ${b.nk + 1}Q44 ${b.nk + 11} 50 ${b.nk + 13.4}Q56 ${b.nk + 11} 58 ${b.nk + 1}Q62 ${b.nk + 1} 63.4 ${b.nk + 6}Q60 ${b.nk + 17} 50 ${b.nk + 18}Q40 ${b.nk + 17} 36.6 ${b.nk + 6}Z" fill="${shade(c, 0.86)}"/><path d="M46 ${b.nk + 16}v9M54 ${b.nk + 16}v7" stroke="${lum(c) > 0.7 ? '#8a93a3' : WHITE}" stroke-width="1.4" stroke-linecap="round"/>`,
  jns: (b, c, q, k) => `<path d="${b.gola(9, 8)}" fill="#4a74a8"/><path d="M41 ${b.nk + 5}Q50 ${b.nk + 13} 59 ${b.nk + 5}L56 104H44Z" fill="${k}"/>` + b.manga('#355a88') + `<path d="M41 ${b.nk + 4}L44 104M59 ${b.nk + 4}L56 104" stroke="#d9a441" stroke-width=".9" stroke-dasharray="2 1.4" fill="none"/><path d="M41.6 ${b.nk + 1.8}L45.4 ${b.nk + 14}L36.6 ${b.nk + 14.6}L36.8 ${b.nk + 5.6}ZM58.4 ${b.nk + 1.8}L54.6 ${b.nk + 14}L63.4 ${b.nk + 14.6}L63.2 ${b.nk + 5.6}Z" fill="#5f8abf" stroke="#355a88" stroke-width=".8"/><path d="M${b.X(-22)} ${b.nk + 21}h9v2.6l-4.5 2l-4.5 -2zM${b.X(22)} ${b.nk + 21}h-9v2.6l4.5 2l4.5 -2z" fill="#5f8abf" stroke="#355a88" stroke-width=".8"/>`,
  cou: (b, c, q, k) => { const j = lum(c) < 0.3 || c === '#26303f' ? '#23202b' : shade(c, 0.62); return `<path d="${b.gola(9, 8)}" fill="${j}"/><path d="M41 ${b.nk + 5}Q50 ${b.nk + 13} 59 ${b.nk + 5}L52 104H45Z" fill="${k}"/>` + b.manga(shade(j, 1.8)) + `<path d="M59 ${b.nk + 5}L52 104" stroke="#c9ced8" stroke-width="1.4" stroke-dasharray="1.4 1"/><path d="M41.6 ${b.nk + 1.8}L46 ${b.nk + 19}L35 ${b.nk + 17}L36.4 ${b.nk + 5.6}ZM58.4 ${b.nk + 1.8}L55.6 ${b.nk + 19}L65.6 ${b.nk + 17}L63.6 ${b.nk + 5.6}Z" fill="${shade(j, 1.35)}" stroke="${shade(j, 2)}" stroke-width=".7"/><g fill="#c9ced8"><circle cx="37.6" cy="${b.nk + 15}" r=".9"/><circle cx="63" cy="${b.nk + 15}" r=".9"/></g>`; },
  blz: (b, c, q, k) => `<path d="${b.gola(9, 8)}" fill="${c}"/><path d="M42 ${b.nk + 3.6}Q50 ${b.nk + 12} 58 ${b.nk + 3.6}L50 ${b.nk + 29}Z" fill="${k}"/>` + b.manga(shade(c, 0.78)) + `<path d="M42 ${b.nk + 2.6}L50 ${b.nk + 29}L38.6 ${b.nk + 19}L41 ${b.nk + 16}L36.6 ${b.nk + 12.4}L38.4 ${b.nk + 5.4}ZM58 ${b.nk + 2.6}L50 ${b.nk + 29}L61.4 ${b.nk + 19}L59 ${b.nk + 16}L63.4 ${b.nk + 12.4}L61.6 ${b.nk + 5.4}Z" fill="${shade(c, lum(c) < 0.25 ? 1.5 : 0.86)}"/><path d="M50 ${b.nk + 29}V104" stroke="${shade(c, 0.7)}" stroke-width="1.2"/>`,
  mac: (b, c, q, k) => `<path d="${b.gola(9, 8)}" fill="${k}"/><path d="M${fx(50 - b.hw(b.nk + 19))} ${b.nk + 19}Q50 ${b.nk + 22.4} ${fx(50 + b.hw(b.nk + 19))} ${b.nk + 19}M${fx(50 - b.hw(b.nk + 27))} ${b.nk + 27}Q50 ${b.nk + 30.4} ${fx(50 + b.hw(b.nk + 27))} ${b.nk + 27}" stroke="${shade(k, 0.8)}" stroke-width="2" fill="none"/>` + b.manga(shade(k, 0.8)) + `<path d="M${b.X(-16)} 104V${b.nk + 20}H${b.X(16)}V104Z" fill="${c}"/><path d="M${b.X(-14)} ${b.nk + 22}L${b.X(-17)} ${b.nk + 9}M${b.X(14)} ${b.nk + 22}L${b.X(17)} ${b.nk + 9}" stroke="${c}" stroke-width="4"/><g fill="${GOLD}"><circle cx="${b.X(-13.6)}" cy="${b.nk + 22.4}" r="1.5"/><circle cx="${b.X(13.6)}" cy="${b.nk + 22.4}" r="1.5"/></g><path d="M${b.X(-6)} ${b.nk + 27}h${fx(12 * b.s)}v6h-${fx(12 * b.s)}z" fill="none" stroke="${shade(c, 0.7)}" stroke-width="1"/>`,
  tim: (b, c) => { const d = lum(c) > 0.7 ? '#26303f' : WHITE; return `<path d="${b.vau(8.5, 10)}" fill="${c}"/>` + [-20, -10, 10, 20].map(x => `<path d="M${b.X(x)} ${fx(b.y0(x * b.s) + 0.6)}V104" stroke="${d}" stroke-width="3.6" opacity=".9"/>`).join('') + b.manga(shade(c, 0.8)) + `<path d="M41.5 ${b.nk + 4.8}L50 ${b.nk + 14.6}L58.5 ${b.nk + 4.8}" stroke="${d}" stroke-width="2.2" fill="none"/><text x="50" y="${b.nk + 28}" font-size="11" font-weight="700" font-family="Fredoka,Nunito,sans-serif" text-anchor="middle" fill="${d}">10</text>`; },
  pij: (b, c, q) => `<path d="${b.vau(9, 12)}" fill="${c}"/>` + (q || [-26, -18, -10, 10, 18, 26].map(x => `<path d="M${b.X(x)} ${fx(b.y0(x * b.s) + 0.6)}V104" stroke="${lum(c) > 0.7 ? '#9fb7e8' : '#ffffff'}" stroke-width="1.2" opacity=".75"/>`).join('')) + b.manga(shade(c, 0.82)) + `<path d="M41 ${b.nk + 3}L50 ${b.nk + 16}L59 ${b.nk + 3}M50 ${b.nk + 16}V104" stroke="${lum(c) > 0.7 ? '#7f97cc' : WHITE}" stroke-width="1.8" fill="none"/><g fill="${WHITE}" stroke="${shade(c, 0.6)}" stroke-width=".5"><circle cx="50" cy="${b.nk + 21}" r="1.3"/><circle cx="50" cy="${b.nk + 28}" r="1.3"/></g>`
};

// ======================================================================
// TATUAGENS: desenhos centrados em (0,0), com uns 12 de largura. i = tinta, c = cor de destaque
// ======================================================================
const TT = AV.TT = {
  rosa: ['Rosa', (i, c) => `<path d="M0 -5a3.4 3.4 0 1 1 -.1 6.8a2.6 2.6 0 0 1 1.6 -5a1.6 1.6 0 1 1 -1 3" stroke="${i}" stroke-width="1" fill="${c}"/><path d="M0 2v5M0 4.4q3 -.6 3.6 -2.6q-3 -.4 -3.6 2.6" stroke="${i}" stroke-width="1" fill="#3f8f5a"/>`],
  cora: ['Coração', (i, c) => `<path d="M0 5l-5 -5a2.9 2.9 0 0 1 5 -3.1a2.9 2.9 0 0 1 5 3.1z" fill="${c}" stroke="${i}" stroke-width="1"/>`],
  estr: ['Estrela', i => `<path d="M0 -5l1.5 3.4l3.7 .3l-2.8 2.4l.9 3.6l-3.3 -2l-3.3 2l.9 -3.6l-2.8 -2.4l3.7 -.3z" fill="${i}"/>`],
  infi: ['Infinito', i => `<path d="M0 0c2 -3 6 -3 6 0s-4 3 -6 0s-6 -3 -6 0s4 3 6 0z" fill="none" stroke="${i}" stroke-width="1.3"/>`],
  anco: ['Âncora', i => `<g fill="none" stroke="${i}" stroke-width="1.3" stroke-linecap="round"><circle cx="0" cy="-4.6" r="1.3"/><path d="M0 -3.2V5M-2.6 -1.4h5.2M-5 1.6q.6 3.6 5 3.6q4.4 0 5 -3.6"/></g>`],
  borb: ['Borboleta', (i, c) => `<path d="M0 0c-1 -5 -6 -5.4 -6 -2.4c0 2 3 3 6 2.4c-3 .4 -5 2 -4 4c1.4 1.8 3.8 -1 4 -4c.2 3 2.6 5.8 4 4c1 -2 -1 -3.6 -4 -4c3 .6 6 -.4 6 -2.4c0 -3 -5 -2.6 -6 2.4z" fill="${c}" fill-opacity=".75" stroke="${i}" stroke-width=".9"/><path d="M0 -2.4v6M0 -2.4l-1.4 -2.4M0 -2.4l1.4 -2.4" stroke="${i}" stroke-width=".9" fill="none"/>`],
  cave: ['Caveira', i => `<path d="M-4.4 -.6a4.4 4.4 0 0 1 8.8 0q0 2 -1.6 2.8v2.4h-5.6v-2.4q-1.6 -.8 -1.6 -2.8z" fill="#f4f1ea" stroke="${i}" stroke-width="1"/><g fill="${i}"><circle cx="-1.8" cy="-.4" r="1.2"/><circle cx="1.8" cy="-.4" r="1.2"/><path d="M0 1l-.7 1.2h1.4z"/></g><path d="M-1 3v1.4M1 3v1.4" stroke="${i}" stroke-width=".7"/>`],
  raio: ['Raio', (i, c) => `<path d="M1.4 -6l-5 7h3l-1.4 5l5.6 -7.4h-3.2z" fill="#ffd23f" stroke="${i}" stroke-width=".9" stroke-linejoin="round"/>`],
  dome: ['Dominó', i => `<rect x="-3.4" y="-6" width="6.8" height="12" rx="1.4" fill="#f4f1ea" stroke="${i}" stroke-width="1"/><path d="M-3.4 0h6.8" stroke="${i}" stroke-width=".8"/><g fill="${i}">${[-4.6, -3, -1.4, 1.4, 3, 4.6].map(y => `<circle cx="-1.6" cy="${y}" r=".65"/><circle cx="1.6" cy="${y}" r=".65"/>`).join('')}</g>`],
  ramo: ['Raminho', i => `<path d="M-3 6Q0 0 3 -6M-1.8 3.4l-3 -1.4M-.8 1.2l3.6 1M0 -.8l-3.2 -1.6M1 -2.8l3.2 .6M1.8 -4.4l-2.2 -1.4" stroke="${i}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`],
  pass: ['Passarinho', i => `<path d="M-6 -2q3 -2.6 6 1q3 -3.6 6 -1q-3 0 -4.6 3l1.6 3l-3 -1.4l-3 1.4l1.6 -3q-1.6 -3 -4.6 -3z" fill="${i}"/>`],
  lua: ['Lua', i => `<path d="M2.6 -5a5.4 5.4 0 1 0 1.6 8.4a4.4 4.4 0 0 1 -1.6 -8.4z" fill="${i}"/><circle cx="4.4" cy="-1.6" r=".8" fill="${i}"/>`],
  drag: ['Dragão', (i, c) => `<path d="M-5 4q-1.6 -4 2 -4.4q4 -.2 3 -3q-.8 -1.6 -3 -.6M-.4 -3.6q4.6 -1.4 5.4 2.4q.4 3.4 -3.4 4.4q-2.4 .6 -2 2.6" stroke="${i}" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M-3.4 -4.6l-2.6 .4l1.4 1.8zM2 -3.4l1.6 -2.4l.8 2.8z" fill="${c}"/>`],
  trib: ['Tribal', i => `<path d="M-6 0Q-2 -5 6 -4Q0 -3 -1.6 0Q0 3 6 4Q-2 5 -6 0ZM.6 0Q3 -1.6 6 0Q3 1.6 .6 0Z" fill="${i}"/>`],
  capi: ['Capivara', i => `<g fill="none" stroke="${i}" stroke-width="1.1" stroke-linejoin="round"><path d="M-5.6 4.4q-1 -6 3.4 -6.4q0 -2.4 2 -1.8l.8 -1.2l1.2 1.2q3.8 .2 4.6 2.8q.8 2.6 -.6 3.6q-2 .8 -3.8 .2l-.4 1.8"/></g><circle cx="2" cy="-1.4" r=".7" fill="${i}"/>`],
  coqu: ['Coqueiro', i => `<path d="M-.6 6.4Q1.6 1.6 .4 -2.6" stroke="${i}" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M.4 -2.8Q-3 -6.4 -6.4 -2.4M.4 -2.8Q-4.4 -3.6 -5.4 1.2M.4 -2.8Q3.6 -6.6 6.6 -2.6M.4 -2.8Q5 -3.6 5.8 1M.4 -2.8Q.2 -6 2.4 -7" stroke="#2f8f5a" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M-4.6 6.6h8.6" stroke="${i}" stroke-width="1.2" stroke-linecap="round"/><circle cx="-.9" cy="-1.8" r="1" fill="#8a5a2c"/><circle cx="1.6" cy="-1.6" r="1" fill="#8a5a2c"/>`],
  cact: ['Cacto', i => `<path d="M0 5.6V-4.4M0 1.8q-3.6 .2 -3.6 -3.4M0 3q3.6 0 3.6 -3.6" stroke="#3f8f5a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-3 6h6" stroke="${i}" stroke-width="1.4" stroke-linecap="round"/><circle cx="0" cy="-6" r="1.2" fill="#e8325a"/>`],
  onca: ['Onça', i => `<path d="M-5 -4l2 1q3 -1.4 6 0l2 -1l.2 3.6q0 4.8 -5.2 6.2q-5.2 -1.4 -5.2 -6.2z" fill="#e0a53c" stroke="${i}" stroke-width="1" stroke-linejoin="round"/><g fill="${i}"><circle cx="-2" cy="-.2" r=".8"/><circle cx="2" cy="-.2" r=".8"/><path d="M-1.2 2.2h2.4l-1.2 1.4z"/><circle cx="-3.6" cy="1.8" r=".5"/><circle cx="3.6" cy="1.8" r=".5"/><circle cx="0" cy="-2" r=".5"/></g>`],
  peix: ['Peixe', i => `<path d="M-6 0q4 -5 9 0l3 -2.6v5.2l-3 -2.6q-5 5 -9 0z" fill="#ff8a3d" stroke="${i}" stroke-width="1" stroke-linejoin="round"/><circle cx="-3.4" cy="-.6" r=".7" fill="${i}"/>`],
  jaca: ['Jacaré', i => `<path d="M-6 1q0 -2 3 -2l1 -1.4l1 1.4h5.4l2 -1.6v3q-1 2.6 -4 2.6h-4.4q-4 0 -4 -2z" fill="#4c9a57" stroke="${i}" stroke-width=".9" stroke-linejoin="round"/><path d="M-6 1.2h4" stroke="${i}" stroke-width=".8"/><circle cx="-2" cy="-1.2" r=".5" fill="${i}"/>`],
  mand: ['Frase em mandarim', i => `<g stroke="${i}" stroke-width="1.05" fill="none" stroke-linecap="round"><path d="M-3 -6.6h6M0 -7.6v5.4M-2.6 -4.6h5.2M-3 -2.2h6"/><path d="M-3 .2h6M-2 -.8v3.4M2 -.8v3.4M-3 2.6h6M0 2.6v4.2M0 4.2l-2.8 2.6M0 4.2l2.8 2.6"/></g>`],
  nome: ['Nome', (i, c, t) => `<path d="M0 6.4l-6.6 -6.4a3.9 3.9 0 0 1 6.6 -4.2a3.9 3.9 0 0 1 6.6 4.2z" fill="${c}" stroke="${i}" stroke-width=".9"/><path d="M-8.6 -1.8q8.6 -2.4 17.2 0v3.8q-8.6 -2.4 -17.2 0z" fill="#f4f1ea" stroke="${i}" stroke-width=".7"/><text x="0" y="1.3" font-size="${t && t.length > 6 ? 2.9 : 3.9}" font-weight="700" font-family="${MAO}" text-anchor="middle" fill="${INK}">${B.esc ? B.esc(String(t || '').replace(/^~/, '').slice(0, 11)) : ''}</text>${String(t || '')[0] === '~' ? `<path d="M-8 1.4L8 -1M-7.4 -1.2L7.6 1.2" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>` : ''}`],
  fras: ['Frase', (i, c, t) => { const w = String(t || 'carpe diem').split(' '), m = Math.ceil(w.length / 2), L = w.length > 2 ? [w.slice(0, m).join(' '), w.slice(m).join(' ')] : [w.join(' ')], z = Math.min(4.4, 26 / Math.max(...L.map(x => x.length))); return L.map((x, k) => `<text x="0" y="${fx(k * 4.6 + (L.length > 1 ? -0.6 : 1.4))}" font-size="${fx(z)}" font-weight="700" font-family="${MAO}" text-anchor="middle" fill="${i}">${B.esc ? B.esc(x) : ''}</text>`).join(''); }]
};
const MAO = "'Segoe Print','Bradley Hand','Chalkboard SE','Ink Free','Marker Felt','Comic Sans MS',cursive";
AV.LUGAR = { ro: 'Rosto', pe: 'Pescoço', co: 'Colo', om: 'Ombro', br: 'Antebraço', cs: 'Costas', ca: 'Canela' };
const tinta = skin => mix(skin, '#141a33', lum(skin) < 0.35 ? 0.88 : 0.76);
const tat = (d, x, y, k, skin, rot = 0) => { const D = TT[d[0]]; if (!D) return ''; const apaga = d[3] ? ` opacity="${d[3]}"` : ''; return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${rot}) scale(${k})"${apaga}>${D[1](tinta(skin), '#d9435a', d[2])}</g>`; };
// tatuagem sozinha, em cima de um pedaço de pele (galeria do estúdio)
AV.tatuagem = (d, skin, o = {}) => `<svg viewBox="0 0 40 40" class="av" aria-hidden="true"><rect width="40" height="40" fill="${skin}"/><path d="M0 34Q20 29 40 34V40H0Z" fill="${shade(skin, 0.92)}"/>${tat(d, 20, d[0] === 'fras' ? 18.5 : 19, d[0] === 'fras' ? 1.5 : d[0] === 'nome' ? 1.9 : 2.3, skin, o.torta ? 13 : 0)}</svg>`;

// ---------- profissão → item de cabeça / roupa (só o jogador) ----------
const HEAD_ID = { bombeiro_militar: 'fire', piloto: 'pilot', comissario_bordo: 'pilot', engenheiro_civil: 'hardw', tecnico_seguranca: 'hard', operador_maquinas: 'hard', telemarketing: 'headset', suporte_ti: 'headset', engenheiro_software: 'headset', cientista_dados: 'headset', dev_games: 'headset', locutor: 'headset', dublador: 'headset', lavrador: 'straw', cortador_cana: 'straw', pescador: 'straw', estilista: 'beret', garcom: '', astronauta: '' };
const BONE = { motorista_app: '#26303f', motoboy: '#ff5a4e', caminhoneiro: '#3fbf6f', motorista_onibus: '#4d7cfe', manobrista: '#26303f', entregador_bike: '#ff5a4e', carteiro: '#ffc83d', atendente_mcbobos: '#e8325a', ambulante_praia: '#ff8a3d', frentista: '#2bb3a3', instalador_internet: '#4d7cfe', mecanico: '#4d7cfe', mecanico_aeronaves: '#26303f', borracheiro: '#26303f', gari: '#ff8a3d', agronomo: '#3fbf6f' };
const HEAD_CAT = { 'Construção': 'hard', 'Gastronomia': 'chef', 'Segurança': 'cap', 'Forças Armadas': 'cap', 'Artes': 'beret' };
const SUIT_CAT = { 'Jurídico': 1, 'Finanças': 1, 'Negócios': 1, 'Direito': 1 };
const SUIT_ID = { diplomata: 1, auditor_fiscal: 1, administrador: 1, analista_rh: 1 };
const BOSS = /CEO|CFO|CTO|Diretor|Gerente|Sóci|Presidente|Embaixador|Ministr|Desembargador|Reitor|Controller|Superintendente|Head |VP |Empresári|Executiv/;
const NPC_SUIT = /advogad|juiz|juíza|ceo|cfo|cto|diretor|gerente|sóci[oa]|promotor|desembargador|ministr|embaixador|empresári|executiv|contador|banqueir|delegad|economista|controller|procurador|auditor|corretor|reitor|diplomata|superintendente/i;
const NPC_COAT = /médic|enfermei|enfermagem|dentista|cirurgi|pediatra|psiquiatra|dermatologista|farmacêutic|veterinári|clínico|ortodontista/i;

// ---------- itens de cabeça (no máximo um) ----------
AV.CHAPEU = { bon: 'Boné', bot: 'Boné pra trás', buc: 'Bucket', gor: 'Gorro', pal: 'Chapéu de palha', vaq: 'Chapéu de vaqueiro', boi: 'Boina', len: 'Lenço amarrado', ban: 'Bandana', fai: 'Faixa', tia: 'Tiara', lac: 'Laço', flo: 'Flor no cabelo', cor: 'Coroa de flores', vis: 'Viseira', cet: 'Touca de cetim' };
const AMASSA = { hard: 1, hardw: 1, fire: 1, cap: 1, pilot: 1, bone: 1, straw: 1, beret: 1, chef: 1, grad: 1, crown: 1, bon: 1, bot: 1, buc: 1, gor: 1, pal: 1, vaq: 1, boi: 1, len: 1, cet: 1, m_bb: 1 };
const hat = (h, cy, hr, jid, tk) => {
  const T = cy - hr, L = 50 - hr, Rt = 50 + hr;
  const dome = (fill, base, inset = 1) => `<path d="M${L + inset} ${T + base} Q${L + inset} ${T - 10} 50 ${T - 10} Q${Rt - inset} ${T - 10} ${Rt - inset} ${T + base}Z" fill="${fill}"/>`;
  const c0 = AV.COR[tk ?? 0] || AV.COR[0], d0 = shade(c0, 0.78);
  const bone = (c, d, y = 0) => `<path d="M${L} ${T + 9 + y} Q${L} ${T - 9 + y} 50 ${T - 9 + y} Q${Rt} ${T - 9 + y} ${Rt} ${T + 9 + y}Z" fill="${c}"/><path d="M${L + 2} ${T + 9 + y} Q50 ${T + 4 + y} ${Rt + 8} ${T + 9 + y} Q50 ${T + 15 + y} ${L + 2} ${T + 9 + y}Z" fill="${d}"/><path d="M50 ${T - 8.6 + y}V${T + 5 + y}M40 ${T - 7 + y}Q37.6 ${T - 1 + y} 37.6 ${T + 5.6 + y}M60 ${T - 7 + y}Q62.4 ${T - 1 + y} 62.4 ${T + 5.6 + y}" stroke="${d}" stroke-width=".9" fill="none" opacity=".7"/><circle cx="50" cy="${T - 8 + y}" r="1.6" fill="${d}"/>`;
  const flor = (x, y, c, k = 1) => `<g fill="${c}">${[0, 1, 2, 3, 4].map(i => `<circle cx="${fx(x + Math.cos(i * 1.257 - 1.57) * 2.5 * k)}" cy="${fx(y + Math.sin(i * 1.257 - 1.57) * 2.5 * k)}" r="${fx(1.9 * k)}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${fx(1.5 * k)}" fill="${c === '#ffffff' || c === '#f2709c' ? GOLD : '#fff3c4'}"/>`;
  switch (h) {
    case 'hard': case 'hardw': { // capacete de obra (branco = engenheiro)
      const c = h === 'hard' ? '#ffc83d' : WHITE, d = h === 'hard' ? '#e0a400' : '#c9d3dd';
      return dome(c, 9) + `<path d="M50 ${T - 9} v13" stroke="${d}" stroke-width="3"/><rect x="${L - 4}" y="${T + 6}" width="${2 * hr + 8}" height="5" rx="2.5" fill="${d}"/>`;
    }
    case 'fire': // capacete de bombeiro
      return `<ellipse cx="50" cy="${T + 8}" rx="${hr + 8}" ry="4" fill="#9e2a1f"/>` + dome('#d93a2b', 8) + `<path d="M46.5 ${T - 5} h7 v4 q-3.5 4.5 -7 0z" fill="${GOLD}"/>`;
    case 'cap': case 'pilot': { // quepe (polícia/exército/piloto)
      const c = h === 'pilot' ? '#1f2f4f' : (jid === 'exercito' || /^ml_ex_/.test(jid || '')) ? '#3b5232' : /^ml_mb_/.test(jid || '') ? '#f4f4f4' : /^ml_fab_/.test(jid || '') ? '#2c4a7a' : '#22344a', b = h === 'pilot' ? GOLD : '#111';
      return `<path d="M${L - 1} ${T + 8} Q${L} ${T - 9} 50 ${T - 9} Q${Rt} ${T - 9} ${Rt + 1} ${T + 8}Z" fill="${c}"/><rect x="${L - 1}" y="${T + 5}" width="${2 * hr + 2}" height="4" rx="2" fill="${b}"/><path d="M${L + 3} ${T + 8} q${hr - 3} 7 ${2 * hr - 6} 0z" fill="#111"/><circle cx="50" cy="${T + 1}" r="2.6" fill="${GOLD}"/>`;
    }
    case 'bone': { const c = BONE[jid] || '#4d7cfe'; return bone(c, shade(c, 0.78)); }
    case 'bon': return bone(c0, d0);
    case 'm_bb': return bone('#4d7cfe', shade('#4d7cfe', 0.78)) + bone('#ff5a4e', shade('#ff5a4e', 0.78), -10.5);
    case 'bot': // boné virado para trás
      return `<path d="M${L} ${T + 8} Q${L} ${T - 9} 50 ${T - 9} Q${Rt} ${T - 9} ${Rt} ${T + 8}Q50 ${T + 4} ${L} ${T + 8}Z" fill="${c0}"/><path d="M42 ${T + 5.2}a8 7 0 0 1 16 0" fill="none" stroke="${d0}" stroke-width="1.6"/><path d="M${L + 0.4} ${T + 7.4}Q50 ${T + 3.4} ${Rt - 0.4} ${T + 7.4}" stroke="${d0}" stroke-width="2.6" fill="none"/><path d="M50 ${T - 8.6}V${T - 2}" stroke="${d0}" stroke-width=".9"/><circle cx="50" cy="${T - 8}" r="1.6" fill="${d0}"/>`;
    case 'buc': return `<path d="M${L + 3} ${T + 4}L${L + 6} ${T - 8}Q50 ${T - 13} ${Rt - 6} ${T - 8}L${Rt - 3} ${T + 4}Z" fill="${c0}"/><path d="M${L + 3} ${T + 3}Q50 ${T - 1} ${Rt - 3} ${T + 3}L${Rt + 6} ${T + 12}Q50 ${T + 6} ${L - 6} ${T + 12}Z" fill="${d0}"/><path d="M${L - 1} ${T + 8.4}Q50 ${T + 3} ${Rt + 1} ${T + 8.4}" stroke="${c0}" stroke-width=".9" fill="none" stroke-dasharray="2 1.5"/>`;
    case 'gor': return `<path d="M${L - 0.5} ${T + 7} Q${L} ${T - 11} 50 ${T - 11} Q${Rt} ${T - 11} ${Rt + 0.5} ${T + 7}Z" fill="${c0}"/><path d="M${[-16, -8, 0, 8, 16].map(x => `${50 + x} ${fx(T - 9 + Math.abs(x) * 0.28)}V${T + 3}`).join('M')}" stroke="${d0}" stroke-width="1.3"/><rect x="${L - 2.4}" y="${T + 2.4}" width="${2 * hr + 4.8}" height="7.6" rx="3.6" fill="${d0}"/><circle cx="50" cy="${T - 13}" r="5" fill="${lum(c0) > 0.7 ? d0 : WHITE}"/>`;
    case 'straw': case 'pal': // chapéu de palha
      return `<ellipse cx="50" cy="${T + 7}" rx="${hr + 9}" ry="4.5" fill="#d9b45a"/>` + dome('#e8c872', 7, 4) + `<rect x="${L + 4}" y="${T + 2}" width="${2 * hr - 8}" height="3.5" fill="${h === 'pal' && tk != null ? c0 : '#b5462f'}"/>`;
    case 'vaq': // chapéu de vaqueiro
      return `<path d="M${L - 11} ${T + 1}Q${L - 5} ${T + 11} 50 ${T + 10}Q${Rt + 5} ${T + 11} ${Rt + 11} ${T + 1}Q${Rt + 2} ${T + 6} 50 ${T + 5}Q${L - 2} ${T + 6} ${L - 11} ${T + 1}Z" fill="#7a4a26"/><path d="M${L + 5} ${T + 6}Q${L + 5} ${T - 12} 43 ${T - 12}Q50 ${T - 8} 57 ${T - 12}Q${Rt - 5} ${T - 12} ${Rt - 5} ${T + 6}Q50 ${T + 9} ${L + 5} ${T + 6}Z" fill="#96602f"/><path d="M${L + 5} ${T + 3}Q50 ${T + 7} ${Rt - 5} ${T + 3}" stroke="${tk != null ? c0 : '#5a3318'}" stroke-width="2.8" fill="none"/>`;
    case 'beret': case 'boi': { const c = h === 'boi' && tk != null ? c0 : '#c2334a'; return `<ellipse cx="52" cy="${T}" rx="${hr + 2}" ry="7" fill="${c}" transform="rotate(-10 52 ${T})"/><path d="M53 ${T - 7} l1 -3" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`; }
    case 'chef':
      return `<path d="M${L + 4} ${T + 6} h${2 * hr - 8} v-6 h-${2 * hr - 8}z" fill="#fff" stroke="#ddd"/><circle cx="40" cy="${T - 6}" r="9" fill="#fff"/><circle cx="50" cy="${T - 10}" r="10" fill="#fff"/><circle cx="60" cy="${T - 6}" r="9" fill="#fff"/>`;
    case 'headset': // atendimento / TI / locução
      return `<path d="M${L - 2} ${cy} Q${L - 2} ${T - 8} 50 ${T - 8} Q${Rt + 2} ${T - 8} ${Rt + 2} ${cy}" stroke="${INK}" stroke-width="2.6" fill="none"/><rect x="${L - 5}" y="${cy - 5}" width="7" height="12" rx="3.5" fill="${INK}"/><rect x="${Rt - 2}" y="${cy - 5}" width="7" height="12" rx="3.5" fill="${INK}"/><path d="M${L - 1} ${cy + 5} Q${L + 1} ${cy + 15} 40 ${cy + 15}" stroke="${INK}" stroke-width="1.8" fill="none"/><circle cx="39.5" cy="${cy + 15}" r="2.2" fill="${INK}"/>`;
    case 'phones': // fone grandão de músico
      return `<path d="M${L - 2} ${cy} Q${L - 2} ${T - 8} 50 ${T - 8} Q${Rt + 2} ${T - 8} ${Rt + 2} ${cy}" stroke="#26303f" stroke-width="4" fill="none"/><g fill="#ff5a4e"><ellipse cx="${L - 1}" cy="${cy + 2}" rx="5" ry="8"/><ellipse cx="${Rt + 1}" cy="${cy + 2}" rx="5" ry="8"/></g><g fill="#26303f"><ellipse cx="${L - 1}" cy="${cy + 2}" rx="2" ry="4.5"/><ellipse cx="${Rt + 1}" cy="${cy + 2}" rx="2" ry="4.5"/></g>`;
    case 'grad': // capelo de formatura
      return `<path d="M${L + 3} ${T - 1} v8 q${hr - 3} 4 ${2 * hr - 6} 0 v-8z" fill="#1e1b2e"/><path d="M50 ${T - 11} L${Rt + 5} ${T - 4} L50 ${T + 3} L${L - 5} ${T - 4}Z" fill="#26303f"/><path d="M50 ${T - 4} L${Rt} ${T} v9" stroke="${GOLD}" stroke-width="1.6" fill="none"/><circle cx="${Rt}" cy="${T + 10}" r="1.8" fill="${GOLD}"/>`;
    case 'crown': // coroa real
      return `<path d="M35 ${T + 2} L33 ${T - 12} L42 ${T - 5} L50 ${T - 16} L58 ${T - 5} L67 ${T - 12} L65 ${T + 2}Z" fill="#ffd23f" stroke="#c99a00" stroke-width="1.4" stroke-linejoin="round"/><circle cx="50" cy="${T - 16}" r="2.2" fill="#e8325a"/><circle cx="33" cy="${T - 12}" r="1.6" fill="#4d7cfe"/><circle cx="67" cy="${T - 12}" r="1.6" fill="#4d7cfe"/><circle cx="50" cy="${T - 2}" r="2" fill="#e8325a"/>`;
    case 'astro': // capacete de astronauta (bolha por cima de tudo)
      return `<circle cx="50" cy="${cy + 2}" r="${hr + 11}" fill="#cfeaff" fill-opacity=".22" stroke="#e6ebf2" stroke-width="4"/><path d="M${L - 2} ${cy - 8} q4 -14 18 -19" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round"/>`;
    case 'len': // lenço cobrindo a cabeça, com o nó em cima
      return `<path d="M${L - 1} ${T + 12}Q${L - 3} ${T - 9} 50 ${T - 9}Q${Rt + 3} ${T - 9} ${Rt + 1} ${T + 12}Q${Rt - 8} ${T + 3} 50 ${T + 3}Q${L + 8} ${T + 3} ${L - 1} ${T + 12}Z" fill="${c0}"/><path d="M${L + 2} ${T + 4}Q${L + 10} ${T - 5} 46 ${T - 3}M${Rt - 2} ${T + 4}Q${Rt - 10} ${T - 5} 54 ${T - 3}" stroke="${d0}" stroke-width="1.2" fill="none"/><path d="M50 ${T - 5}q-10 -9 -12 -2q3 5 12 2q9 3 12 -2q-2 -7 -12 2z" fill="${shade(c0, lum(c0) > 0.7 ? 0.9 : 1.2)}" stroke="${d0}" stroke-width=".8"/><circle cx="50" cy="${T - 5}" r="2.6" fill="${d0}"/>`;
    case 'ban': return `<path d="M${L} ${T + 9}Q${L} ${T - 5} 50 ${T - 5}Q${Rt} ${T - 5} ${Rt} ${T + 9}Q50 ${T + 3} ${L} ${T + 9}Z" fill="${c0}"/><g fill="${lum(c0) > 0.7 ? INK : '#fff'}" opacity=".9"><circle cx="40" cy="${T + 1}" r="1"/><circle cx="50" cy="${T - 1}" r="1"/><circle cx="60" cy="${T + 1}" r="1"/><circle cx="34" cy="${T + 4.6}" r=".9"/><circle cx="66" cy="${T + 4.6}" r=".9"/></g><path d="M${Rt - 1} ${T + 8}l7 -2l-2 5z M${Rt - 1} ${T + 8}l6 5l-5 1z" fill="${d0}"/>`;
    case 'fai': return `<path d="M${L + 0.4} ${T + 13}Q${L + 3} ${T + 2} 50 ${T + 2}Q${Rt - 3} ${T + 2} ${Rt - 0.4} ${T + 13}" stroke="${c0}" stroke-width="5" fill="none"/><path d="M${L + 0.4} ${T + 13}Q${L + 3} ${T + 2} 50 ${T + 2}Q${Rt - 3} ${T + 2} ${Rt - 0.4} ${T + 13}" stroke="${lum(c0) > 0.7 ? d0 : '#fff'}" stroke-width="1" fill="none" opacity=".8"/>`;
    case 'tia': return `<path d="M${L - 0.6} ${cy - 4}Q${L} ${T - 4.6} 50 ${T - 4.6}Q${Rt} ${T - 4.6} ${Rt + 0.6} ${cy - 4}" stroke="${c0}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${L + 4} ${T + 5}Q${L + 9} ${T - 2} 44 ${T - 3.6}" stroke="#fff" stroke-width="1" fill="none" opacity=".6" stroke-linecap="round"/>`;
    case 'lac': return `<g transform="translate(${Rt - 9} ${T - 1}) rotate(18)"><path d="M0 0l-10 -7q-2 7 0 14zM0 0l10 -7q2 7 0 14z" fill="${c0}" stroke="${d0}" stroke-width="1" stroke-linejoin="round"/><path d="M0 0l-6 -3M0 0l6 -3" stroke="${d0}" stroke-width=".9"/><circle r="2.8" fill="${d0}"/></g>`;
    case 'flo': return flor(Rt - 4, T + 9, c0, 1.6);
    case 'cor': return `<path d="M${L + 1} ${T + 11}Q${L + 4} ${T - 1} 50 ${T - 1}Q${Rt - 4} ${T - 1} ${Rt - 1} ${T + 11}" stroke="#3f9f58" stroke-width="2.6" fill="none"/>` + [[L + 2.4, T + 8, '#ffffff'], [L + 8, T + 2.2, '#f2709c'], [42, T - 0.4, '#ffb627'], [50, T - 1.4, '#ffffff'], [58, T - 0.4, '#f2709c'], [Rt - 8, T + 2.2, '#ffb627'], [Rt - 2.4, T + 8, '#ffffff']].map(p => flor(fx(p[0]), p[1], p[2], 0.95)).join('');
    case 'vis': return `<path d="M${L} ${T + 10}Q${L + 1} ${T + 3} 50 ${T + 2.4}Q${Rt - 1} ${T + 3} ${Rt} ${T + 10}Q50 ${T + 6} ${L} ${T + 10}Z" fill="${c0}"/><path d="M${L + 2} ${T + 9}Q50 ${T + 4.6} ${Rt - 2} ${T + 9}Q${Rt + 1} ${T + 15} 50 ${T + 14.6}Q${L - 1} ${T + 15} ${L + 2} ${T + 9}Z" fill="${d0}"/>`;
    case 'cet': return `<path d="M${L - 3} ${T + 12}Q${L - 8} ${T - 15} 50 ${T - 15}Q${Rt + 8} ${T - 15} ${Rt + 3} ${T + 12}Q50 ${T + 2} ${L - 3} ${T + 12}Z" fill="${c0}"/><path d="M${L - 2} ${T + 10}Q50 ${T + 1} ${Rt + 2} ${T + 10}" stroke="${d0}" stroke-width="3" fill="none" stroke-dasharray="2.4 1.4"/><path d="M36 ${T - 7}q5 -5 13 -4.6" stroke="#fff" stroke-width="2.4" fill="none" opacity=".45" stroke-linecap="round"/>`;
    case 'm_pl': return `<path d="M43 ${T - 9}h14l-2 10h-10z" fill="#c96a3c"/><path d="M42 ${T - 11}h16v3.4h-16z" fill="#dd7d4b"/><path d="M50 ${T - 10}q-9 -1 -9 -8q8 0 9 8q0 -11 5 -13q3 7 -5 13q3 -6 9 -6q0 6 -9 6z" fill="#3fae4a" stroke="#2f8a3a" stroke-width=".7"/><path d="M${L + 5} ${T + 3}Q50 ${T - 3} ${Rt - 5} ${T + 3}" stroke="#7a4a26" stroke-width="1.6" fill="none"/>`;
    case 'm_an': return `<path d="M${L + 3} ${T + 5}Q50 ${T - 5} ${Rt - 3} ${T + 5}" stroke="${INK}" stroke-width="2" fill="none"/>` + [[40, -1], [60, 1]].map(([x, s]) => `<path d="M${x} ${T - 1}l${3 * s} -2l${-5 * s} -1.6l${6 * s} -2l${-5 * s} -1.6l${6 * s} -2" stroke="#8a93a3" stroke-width="1.2" fill="none" stroke-linejoin="round"/><circle cx="${x + 6 * s}" cy="${T - 13}" r="4.4" fill="${s < 0 ? '#ff4fa3' : '#ffc83d'}"/>`).join('');
    case 'm_pz': return `<g transform="rotate(-24 60 ${T + 2})"><path d="M36 ${T - 6}Q54 ${T - 19} 80 ${T - 6}L78 ${T + 1}Q56 ${T - 7} 38 ${T + 1}Z" fill="#8e5cf0"/><path d="M38 ${T + 1}l3 6l3 -8l3 8l3 -9l3 9l3 -9l3 9l3 -9l3 8.6l3 -8l3 7.4l3 -7l3 6l1 -6" fill="none" stroke="#6b3fd0" stroke-width="2.4" stroke-linejoin="round"/><path d="M44 ${T - 8}Q56 ${T - 14} 70 ${T - 9.6}" stroke="#fff" stroke-width="1.8" opacity=".5" fill="none" stroke-linecap="round"/></g>`;
  }
  return '';
};

// ---------- óculos, barba, sobrancelha, boca ----------
AV.OCULOS = { red: 'Redondo', qua: 'Quadrado', gat: 'Gatinho', gro: 'Armação grossa', fin: 'Metal fino', cor: 'Colorido', lei: 'De leitura', esc: 'Escuros', avi: 'Aviador', cra: 'De coração' };
const oculos = (id, ey, hr) => {
  const L = 50 - hr + 2, Rr = 50 + hr - 2, haste = (c, w = 1.4) => `<path d="M34.6 ${ey - 1}L${L} ${ey - 2.4}M65.4 ${ey - 1}L${Rr} ${ey - 2.4}" stroke="${c}" stroke-width="${w}"/>`, vd = 'rgba(255,255,255,.2)';
  switch (id) {
    case 'red': return `<g stroke="${INK}" stroke-width="1.8" fill="${vd}"><circle cx="41" cy="${ey}" r="6.5"/><circle cx="59" cy="${ey}" r="6.5"/><path d="M47.5 ${ey} h5" /></g>`;
    case 'qua': return haste(INK) + `<g stroke="${INK}" stroke-width="1.8" fill="${vd}"><rect x="34.2" y="${ey - 5}" width="13.4" height="10.4" rx="2.4"/><rect x="52.4" y="${ey - 5}" width="13.4" height="10.4" rx="2.4"/><path d="M47.6 ${ey - 1}h4.8"/></g>`;
    case 'gat': return haste('#8a2f55') + `<g stroke="#8a2f55" stroke-width="1.9" fill="${vd}" stroke-linejoin="round"><path d="M33 ${ey - 5.4}Q40 ${ey - 5.6} 47.4 ${ey - 3.4}Q47.6 ${ey + 5.4} 41 ${ey + 5.4}Q35.4 ${ey + 5.2} 33 ${ey - 5.4}ZM67 ${ey - 5.4}Q60 ${ey - 5.6} 52.6 ${ey - 3.4}Q52.4 ${ey + 5.4} 59 ${ey + 5.4}Q64.6 ${ey + 5.2} 67 ${ey - 5.4}Z"/><path d="M47.4 ${ey - 1.6}h5.2"/></g>`;
    case 'gro': return haste('#17131f', 2.4) + `<g stroke="#17131f" stroke-width="3" fill="${vd}"><rect x="34.4" y="${ey - 5.2}" width="13" height="10.6" rx="3.4"/><rect x="52.6" y="${ey - 5.2}" width="13" height="10.6" rx="3.4"/><path d="M47.4 ${ey - 1.4}h5.2"/></g>`;
    case 'fin': return haste('#9a8248', 1) + `<g stroke="#b3974f" stroke-width="1.1" fill="${vd}"><ellipse cx="41" cy="${ey + 0.4}" rx="6.8" ry="5.6"/><ellipse cx="59" cy="${ey + 0.4}" rx="6.8" ry="5.6"/><path d="M47.6 ${ey - 0.6}q2.4 -1.4 4.8 0" fill="none"/></g>`;
    case 'cor': return haste('#e8325a', 1.8) + `<g stroke="#e8325a" stroke-width="2.3" fill="${vd}"><circle cx="41" cy="${ey}" r="6.7"/><circle cx="59" cy="${ey}" r="6.7"/><path d="M47.6 ${ey - 0.6}h4.8"/></g>`;
    case 'lei': return `<path d="M36 ${ey + 3.4}L${L} ${ey - 1.6}M64 ${ey + 3.4}L${Rr} ${ey - 1.6}" stroke="#7a5a3a" stroke-width="1.2"/><g stroke="#7a5a3a" stroke-width="1.5" fill="${vd}"><path d="M36 ${ey + 3.4}h11.4q0 5.8 -5.7 5.8t-5.7 -5.8zM52.6 ${ey + 3.4}h11.4q0 5.8 -5.7 5.8t-5.7 -5.8z"/><path d="M47.4 ${ey + 4}h5.2"/></g>`;
    case 'avi': return haste('#c9a94f', 1.1) + `<g fill="#5a4a2c" fill-opacity=".86" stroke="#d9b95a" stroke-width="1.2"><path d="M34 ${ey - 4}h13.4q.6 9.6 -6 9.8q-6.8 -.2 -7.4 -9.8zM66 ${ey - 4}h-13.4q-.6 9.6 6 9.8q6.8 -.2 7.4 -9.8z"/><path d="M46 ${ey - 5.4}h8M47.4 ${ey - 2.4}h5.2" fill="none"/></g><path d="M37 ${ey - 1.6}l3.4 -1.4M55.6 ${ey - 1.6}l3.4 -1.4" stroke="#fff" stroke-width="1.1" opacity=".6"/>`;
    case 'cra': return haste('#d92f63', 1.6) + `<g fill="#ff5a8a" fill-opacity=".82" stroke="#d92f63" stroke-width="1.4"><path d="M41 ${ey + 6.6}l-6.4 -6.4a3.8 3.8 0 0 1 6.4 -4a3.8 3.8 0 0 1 6.4 4zM59 ${ey + 6.6}l-6.4 -6.4a3.8 3.8 0 0 1 6.4 -4a3.8 3.8 0 0 1 6.4 4z"/></g><path d="M37 ${ey - 1.6}l2 -1M55 ${ey - 1.6}l2 -1" stroke="#fff" stroke-width="1.2" opacity=".7"/>`;
    case 'm_ol': return `<path d="M34.6 ${ey - 1}L${L} ${ey - 2.4}M47.6 ${ey - 1.4}Q54 ${ey - 4} ${Rr} ${ey - 2.4}" stroke="#1fc2a8" stroke-width="1.8" fill="none"/><circle cx="41" cy="${ey}" r="7.8" stroke="#1fc2a8" stroke-width="2.8" fill="rgba(255,255,255,.28)"/><path d="M36.6 ${ey - 2.6}l3 -2" stroke="#fff" stroke-width="1.5" opacity=".9" stroke-linecap="round"/>`;
    default: return `<path d="M34 ${ey - 1.5} L${L} ${ey - 3} M66 ${ey - 1.5} L${Rr} ${ey - 3}" stroke="#1e1b2e" stroke-width="1.6"/><g fill="#1e1b2e"><rect x="34" y="${ey - 4.5}" width="14" height="9" rx="4"/><rect x="52" y="${ey - 4.5}" width="14" height="9" rx="4"/></g><path d="M48 ${ey - 1.5} h4" stroke="#1e1b2e" stroke-width="1.8"/><path d="M36.5 ${ey - 2} l3 -1.4 M54.5 ${ey - 2} l3 -1.4" stroke="#fff" stroke-width="1.2" opacity=".6"/>`;
  }
};
AV.BARBA = { no: 'Sem barba', pf: 'Por fazer', ch: 'Barba cheia', le: 'De lenhador', cv: 'Cavanhaque', bi: 'Bigode', bg: 'Bigodão', gd: 'Bigode guidão', mo: 'Mosquinha', co: 'Costeletas', fi: 'Fininha' };
const barba = (id, c, hr, cy, nk) => {
  const my = cy + 13, face = `M${50 - hr + 0.6} ${cy + 2} Q${50 - hr + 2.4} ${nk + 6} 50 ${nk + 4} Q${50 + hr - 2.4} ${nk + 6} ${50 + hr - 0.6} ${cy + 2} Q${50 + hr - 5} ${cy + 9} 61 ${cy + 10} Q56 ${cy + 8} 50 ${cy + 9.4} Q44 ${cy + 8} 39 ${cy + 10} Q${50 - hr + 5} ${cy + 9} ${50 - hr + 0.6} ${cy + 2}Z`;
  const boca = `M42.6 ${my - 0.6}Q50 ${my - 3.4} 57.4 ${my - 0.6}Q55 ${my + 6.4} 50 ${my + 6.4}Q45 ${my + 6.4} 42.6 ${my - 0.6}Z`;
  const big = `M41.5 ${my - 1.5} q4 -5 8.5 -2.5 q4.5 -2.5 8.5 2.5 q-4 -1.2 -8.5 -.6 q-4.5 -.6 -8.5 .6z`;
  switch (id) {
    case 'pf': return `<path d="${face}${boca}" fill-rule="evenodd" fill="${c}" opacity=".26"/>`;
    case 'ch': return `<path d="${face}${boca}" fill-rule="evenodd" fill="${c}"/>`;
    case 'le': return `<path d="M${50 - hr + 0.6} ${cy + 2} Q${50 - hr - 0.4} ${nk + 8} ${50 - 9} ${nk + 13} Q50 ${nk + 19} ${50 + 9} ${nk + 13} Q${50 + hr + 0.4} ${nk + 8} ${50 + hr - 0.6} ${cy + 2} Q${50 + hr - 5} ${cy + 9} 61 ${cy + 10} Q56 ${cy + 8} 50 ${cy + 9.4} Q44 ${cy + 8} 39 ${cy + 10} Q${50 - hr + 5} ${cy + 9} ${50 - hr + 0.6} ${cy + 2}Z${boca}" fill-rule="evenodd" fill="${c}"/><path d="M42 ${nk + 4}q1 5 3 7M50 ${nk + 5}v8M58 ${nk + 4}q-1 5 -3 7" stroke="${shade(c, 0.78)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>`;
    case 'cv': return `<path d="M43 ${my - 2} q3.5 -3 7 -1.3 q3.5 -1.7 7 1.3 q-3.5 -.6 -7 -.2 q-3.5 -.4 -7 .2z M45 ${cy + 18} q5 2.4 10 0 l-1.2 5.5 q-3.8 3 -7.6 0z" fill="${c}"/>`;
    case 'bi': return `<path d="${big}" fill="${c}"/>`;
    case 'bg': return `<path d="M39.4 ${my + 1.2} q1.6 -7.4 10.6 -5.4 q9 -2 10.6 5.4 q-4.6 -2.2 -10.6 -1.8 q-6 -.4 -10.6 1.8z" fill="${c}"/>`;
    case 'gd': return `<path d="M50 ${my - 3.6}q5 -1.4 8 1.6q2 1.6 4.2 -1.4q.4 4.6 -4 4.2q-3.4 -.4 -8.2 -2.2q-4.8 1.8 -8.2 2.2q-4.4 .4 -4 -4.2q2.2 3 4.2 1.4q3 -3 8 -1.6z" fill="${c}"/>`;
    case 'mo': return `<path d="M47.8 ${cy + 18.6}q2.2 -1 4.4 0l-.8 4.4q-1.4 1.2 -2.8 0z" fill="${c}"/>`;
    case 'co': return `<path d="M${50 - hr + 0.6} ${cy - 2}q3.4 0 4.2 2l1.4 10q-3.4 1.4 -4.6 -1zM${50 + hr - 0.6} ${cy - 2}q-3.4 0 -4.2 2l-1.4 10q3.4 1.4 4.6 -1z" fill="${c}"/>`;
    case 'fi': return `<path d="M${50 - hr + 1.6} ${cy + 1}Q${50 - hr + 3} ${nk + 4} 50 ${nk + 2.4}Q${50 + hr - 3} ${nk + 4} ${50 + hr - 1.6} ${cy + 1}" stroke="${c}" stroke-width="2.4" fill="none"/><path d="${big}" fill="${c}" opacity=".9"/>`;
  }
  return '';
};
AV.SOBR = { nat: 'Natural', fin: 'Fininha', gro: 'Grossa', arq: 'Arqueada', ris: 'Com risquinho', jun: 'Emendada' };
AV.LABIO = { no: 'Sem batom', nud: 'Nude', ros: 'Rosa', ver: 'Vermelho', vin: 'Vinho', rox: 'Roxo', pre: 'Preto' };
const LAB = { nud: '#b5655a', ros: '#e0567f', ver: '#c8213f', vin: '#7a1838', rox: '#7b3fc4', pre: '#231a28' };
AV.OLHO = { no: 'Sem maquiagem', gat: 'Delineado gatinho', smk: 'Esfumado', azu: 'Sombra azul', roz: 'Sombra rosa', gli: 'Glitter' };
AV.BRINCO = { no: 'Sem brinco', pon: 'Ponto de luz', arg: 'Argolinha', arG: 'Argolão', per: 'Pérola', pen: 'Pingente', um: 'Um só' };
AV.PIERC = { nar: 'Nariz', sep: 'Septo', sob: 'Sobrancelha', lab: 'Lábio', alg: 'Alargador' };
AV.COLAR = { cor: 'Corrente', per: 'Pérolas', gar: 'Gargantilha', mic: 'Miçangas', bor: 'Borboleta', gra: 'Gravata', cac: 'Cachecol' };
const colar = (id, nk, c) => {
  switch (id) {
    case 'cor': return `<path d="M41 ${nk + 5}Q42 ${nk + 17} 50 ${nk + 18.6}Q58 ${nk + 17} 59 ${nk + 5}" stroke="${GOLD}" stroke-width="1.6" fill="none"/><path d="M41 ${nk + 5}Q42 ${nk + 17} 50 ${nk + 18.6}Q58 ${nk + 17} 59 ${nk + 5}" stroke="#c99a1e" stroke-width="1.6" stroke-dasharray=".8 1.6" fill="none"/>`;
    case 'per': return [-8.6, -7.4, -5.2, -2.6, 0, 2.6, 5.2, 7.4, 8.6].map((x, i) => `<circle cx="${50 + x}" cy="${fx(nk + 12.6 - x * x * 0.094)}" r="1.6" fill="#fbf7ee" stroke="#cfc6b4" stroke-width=".5"/>`).join('');
    case 'gar': return `<path d="M43.2 ${nk + 2.6}Q50 ${nk + 7.4} 56.8 ${nk + 2.6}" stroke="#1e1b2e" stroke-width="2.6" fill="none"/><circle cx="50" cy="${nk + 6.8}" r="1.5" fill="${GOLD}"/>`;
    case 'mic': return [-8.8, -8, -6.4, -4.4, -2.2, 0, 2.2, 4.4, 6.4, 8, 8.8].map((x, i) => `<circle cx="${50 + x}" cy="${fx(nk + 15.6 - x * x * 0.128)}" r="1.35" fill="${['#ff5a4e', '#ffc83d', '#2bb3a3', '#4d7cfe', '#f2709c'][i % 5]}"/>`).join('');
    case 'bor': return `<path d="M50 ${nk + 8}l-8.4 -4.4v9.4zl8.4 -4.4v9.4z" fill="${c}" stroke="${shade(c, 0.72)}" stroke-width=".8" stroke-linejoin="round"/><rect x="48" y="${nk + 6}" width="4" height="4.6" rx="1.2" fill="${shade(c, 0.78)}"/>`;
    case 'gra': return `<path d="M47.6 ${nk + 6}h4.8l-1 4h-2.8z" fill="${shade(c, 0.8)}"/><path d="M48.6 ${nk + 10}h2.8l2.4 14l-3.8 4.4l-3.8 -4.4z" fill="${c}"/><path d="M48 ${nk + 15}l4.6 3M47.4 ${nk + 20}l5.6 3.4" stroke="${lum(c) > 0.7 ? INK : '#fff'}" stroke-width="1" opacity=".6"/>`;
    case 'cac': return `<path d="M37.6 ${nk + 3}Q50 ${nk + 9} 62.4 ${nk + 3}Q65 ${nk + 8} 62 ${nk + 12}Q50 ${nk + 19} 38 ${nk + 12}Q35 ${nk + 8} 37.6 ${nk + 3}Z" fill="${c}"/><path d="M55 ${nk + 13}l7 -2l5 20l-7.6 1.6z" fill="${shade(c, 0.88)}"/><path d="M40 ${nk + 5}Q50 ${nk + 11} 61 ${nk + 5.4}M59.4 ${nk + 19}l6 -1.6M60.6 ${nk + 25}l6 -1.6" stroke="${lum(c) > 0.7 ? '#ff5a4e' : '#fff'}" stroke-width="1.5" fill="none" opacity=".75"/>`;
    case 'm_pq': return `<path d="M39 ${nk + 5}Q42 ${nk + 19} 50 ${nk + 21}Q58 ${nk + 19} 61 ${nk + 5}" stroke="#8a5a34" stroke-width="1" fill="none"/>` + [[-9, 11], [-5.4, 17.4], [0, 20.4], [5.4, 17.4], [9, 11]].map(p => `<circle cx="${50 + p[0]}" cy="${nk + p[1]}" r="3.7" fill="#f2cf7e" stroke="#c99a45" stroke-width=".8"/><path d="M${50 + p[0] - 1.6} ${nk + p[1] - 1.4}q1.4 -1.2 2.8 -.4" stroke="#fff4cf" stroke-width="1" fill="none" stroke-linecap="round"/>`).join('');
    case 'm_cf': { let s = ''; for (let i = 0; i <= 16; i++) { const g = Math.PI * (1.06 - i / 16 * 1.12), r = i % 2 ? 25 : 21; s += `${i ? 'L' : 'M'}${fx(50 + Math.cos(g) * r * 1.12)} ${fx(nk + 1 + Math.sin(g) * r * 0.52)}`; } return `<path d="${s}L58 ${nk + 1}Q50 ${nk + 6} 42 ${nk + 1}Z" fill="#fbf8f0" stroke="#cfc7b6" stroke-width=".9" stroke-linejoin="round"/><path d="${[0.16, 0.32, 0.5, 0.68, 0.84].map(k => { const g = Math.PI * k; return `M${fx(50 + Math.cos(g) * 9)} ${fx(nk + 3 + Math.sin(g) * 3)}L${fx(50 + Math.cos(g) * 23)} ${fx(nk + 1 + Math.sin(g) * 11)}`; }).join('')}" stroke="#ddd5c4" stroke-width=".9"/><path d="M42 ${nk + 14}q3 -2 5 .4t5 -.2" stroke="#8a5a34" stroke-width="1.4" fill="none" opacity=".35"/>`; }
  }
  return '';
};

// ======================================================================
// MODA DO ANO: o desenho de cada uma (quem, quando e por quê fica em js/sys/espelho.js)
// ======================================================================
AV.MODA = { bb: { t: 'm_bb' }, pl: { t: 'm_pl' }, an: { t: 'm_an' }, pz: { t: 'm_pz' }, ol: { o: 'm_ol' }, pq: { n: 'm_pq' }, cf: { n: 'm_cf' }, nu: { h: 'nu' }, bv: {}, sv: {}, mn: {}, cu: {} };
AV.FUN = { '#ff4fa3': 'rs', '#3d8bff': 'az', '#8e5cf0': 'rx', '#1fc29a': 'tq', '#ff7a1a': 'lj', '#e8325a': 'vm' };
AV.onda = null; // (p, R) => id da moda que esta pessoa está usando agora (definido pelo espelho.js)

// ======================================================================
// LEITURA DO VISUAL: junta genes, escolhas, idade e contexto de vida
// ======================================================================
AV.look = (p, o = {}) => {
  const av = p.av || avFrom(p), x = o.x || av.x || {}, age = p.age ?? 30, isMe = p.id === 'me';
  const meG = isMe && B.G && B.G.me && !o.ctx ? B.G : null;   // corpo do jogador (doenças, traços)
  const G0 = meG && !o.plain ? meG : null;                    // contexto de vida do jogador (emprego, prisão, fama...)
  const cx = o.ctx || (!isMe && x.z && (p.alive === false || o.dead || p.id !== 'me') && x.z) || null; // visual congelado (lápide, cemitério, retrato antigo)
  const seed = x.sd || seedOf(av, p), R = k => rng(seed, k);
  const f = p.g === 'f', baby = age < 3, kid = age < 12;
  const traits = (isMe && Array.isArray(p.traits) && p.traits) || [];
  const dis = id => !!(meG && Array.isArray(meG.dis) && meG.dis.some(d => d.id === id)) || !!(cx && cx.d && cx.d.includes(id[0]));
  const P = v => (B.price ? B.price(v) : v);
  const jail = !!(G0 && G0.prison && !/Socioeducativo/.test(G0.prison.name || '')) || (cx && cx.f === 'jail'), job = G0 && G0.job, jd = job && B.jobDef ? B.jobDef(job.id) : null;
  const jid = jd ? jd.id : (cx && cx.j) || '', jcat = jd ? jd.cat || '' : '';
  const jt = String(jd && jd.ladder ? (jd.ladder[Math.min(job.lvl || 0, jd.ladder.length - 1)] || [''])[0] : (job && job.custom) || '');
  const space = !!(G0 && G0.space && G0.space.inSpace);
  const royal = G0 ? (G0.royal ? ['monarch', 'heir', 'emerito'].includes(G0.royal.st) : G0.mode === 'royal') : !!p.royal;
  let nw = 0;
  if (G0 && B.netWorth) { try { nw = B.netWorth(G0); } catch (e) { nw = G0.money || 0; } }
  // item de cabeça: prisão > espaço > escolha da pessoa > profissão > música/formatura > coroa > óculos escuros
  let head = '', uni = 0;
  if (G0 && !jail) {
    if (space && !baby) head = 'astro';
    else if (jd && !baby && !x.r) { head = HEAD_ID[jid] ?? (BONE[jid] ? 'bone' : HEAD_CAT[jcat] || ''); uni = head ? 1 : 0; }
    if (!head && !baby) {
      if (G0.career && G0.career.music) head = 'phones';
      else if (Array.isArray(G0.moments) && G0.moments.some(m => m.age === age && m.icon === '🎓' && /^(Formou-se|Se formou|Concluiu)/.test(m.t))) head = 'grad';
    }
    if (!head && royal) head = 'crown';
    if (!head && (G0.fame || 0) >= 60 && age >= 6) head = 'shades';
  } else if (cx) head = cx.h || ''; else if (p.royal) head = 'crown';
  // roupa
  let fit = 'tee';
  if (G0) {
    const stg = G0.edu && G0.edu.stage;
    if (jail) fit = 'jail';
    else if (space || jid === 'astronauta') fit = 'astro';
    else if (jcat === 'Saúde' && jid !== 'personal_trainer') fit = 'coat';
    else if (jid === 'bombeiro_militar') fit = 'fire';
    else if (jcat === 'Segurança' || jcat === 'Forças Armadas') fit = 'guard';
    else if (jid === 'garcom') fit = 'waiter';
    else if (jcat === 'Gastronomia') fit = 'chef';
    else if (royal && age >= 3) fit = 'royal';
    else if (age >= 6 && age <= 17 && (stg === 'fund' || stg === 'medio')) fit = 'school';
    else if (age >= 18 && (SUIT_CAT[jcat] || SUIT_ID[jid] || (jcat === 'Aviação' && jid !== 'mecanico_aeronaves') || BOSS.test(jt) || nw >= P(3e6))) fit = 'suit';
    else if (age >= 16 && nw >= P(4e5)) fit = 'polo';
    else if (age >= 16 && nw < -P(15000)) fit = 'patch';
  } else if (cx) fit = cx.f || 'tee';
  else {
    const pj = typeof p.job === 'string' ? p.job : '';
    if (p.royal && age >= 3) fit = 'royal';
    else if (age >= 20 && NPC_COAT.test(pj)) fit = 'coat';
    else if (age >= 20 && (NPC_SUIT.test(pj) || (p.money || 0) >= P(2e6))) fit = 'suit';
    else if (age >= 6 && age <= 17 && R(14) < 0.45) fit = 'school';
    else if (age >= 16 && (p.money || 0) >= P(3e5)) fit = 'polo';
  }
  if (fit === 'tee' && age >= 65) fit = 'knit';
  const uniforme = ['coat', 'fire', 'guard', 'waiter', 'chef', 'school', 'royal'].includes(fit) || (fit === 'suit' && !!jd);
  if (x.r && !baby && fit !== 'jail' && fit !== 'astro' && PECA[x.r]) fit = 'x';
  // moda do ano: por cima do que a pessoa usa
  let moda = '';
  if (!baby && !jail && fit !== 'astro') moda = cx ? cx.m || '' : isMe || x.m ? x.m || '' : AV.onda && !o.plain ? AV.onda(p, R) || '' : '';
  const M = AV.MODA[moda] || {};
  // escolhas de cabeça
  let glasses = '';
  const usa = ((av.glasses && age >= 6) || dis('miopia')) && !(meG && meG.sd && (meG.sd.oc === 'lente' || meG.sd.oc === 'laser'));
  if (!baby && !space) {
    if (x.t && !jail) { head = x.t === 'no' ? '' : x.t; uni = 0; }
    if (M.t) { head = M.t; uni = 0; }
    if (head === 'shades') { head = ''; glasses = 'esc'; }
  }
  if (x.o && age >= 3) glasses = x.o === 'no' ? '' : x.o; else if (!glasses && usa) glasses = 'red';
  if (M.o) glasses = M.o;
  // calvície: com a doença; parte dos homens a partir dos 40 (entradas → coroa). Implante resolve, peruca esconde, raspar assume
  let bald = dis('calvicie') || p.calvo ? 2 : cx && cx.b ? cx.b : 0;
  if (!f && !bald && !baby && !cx && R(8) < 0.4) { const on = 40 + Math.floor(R(9) * 12); bald = age >= on + 12 ? 2 : age >= on ? 1 : 0; }
  if (x.i) bald = 0;
  // cabelo: corte e textura
  const b0 = AV.base(p, av, age, R);
  let c = x.c && CUT[x.c] ? x.c : b0.c, tx = x.q != null ? x.q : b0.tx;
  const semX = !x.v; // personagem de antes do espelho: o traço ainda muda o visual sozinho
  if (!x.c && semX && isMe && !f && age >= 13 && age <= 40 && traits.includes('encrenqueiro')) c = 'mo';
  const nat = B.HAIR_COLORS[av.hair] || B.HAIR_COLORS[0];
  let cor = grayHair(nat, age), dye = x.h || '';
  if (M.h) dye = M.h;
  if (dye && AV.DYE[dye]) cor = AV.DYE[dye][1];
  else if (semX && isMe && age >= 13 && age <= 29 && (traits.includes('artista') || traits.includes('aventureiro'))) cor = FUN_HAIR[Math.floor(R(10) * FUN_HAIR.length)];
  let bd = '';
  if (!f && age >= 16 && x.b) bd = x.b === 'no' ? '' : x.b;
  else if (!f && age >= 18 && av.beard && R(1) < 0.88) { const r = R(11); bd = r < 0.3 ? 'ch' : r < 0.55 ? 'cv' : r < 0.8 ? 'bi' : 'pf'; }
  return { p, av, x, age, isMe, G0, seed, R, f, baby, kid, dis, jail, jid, jcat, head, uni, fit, uniforme, moda, glasses, usa, bald, corte: c, tx, nat, cor, dye, bd, cx, royal };
};

// ======================================================================
// DESENHO
// ======================================================================
B.avatar = (p, o = {}) => {
  if (!p) return '';
  if (p.rel === 'pet') return `<div class="av-emoji"${o.dead || p.alive === false ? ' style="filter:grayscale(1)"' : ''}>${p.icon || '🐾'}</div>`;
  const K = AV.look(p, o), { av, x, age, R, f, baby, kid, dis, jid, jcat, head, fit, moda, bald, cx } = K;
  const mood = o.dead || p.alive === false ? -1 : K.isMe ? p.hap : (p.bond ?? 60);
  const skin = B.SKINS[av.skin] || B.SKINS[2], skinD = shade(skin, 0.86);
  const hair = K.cor, hairD = shade(hair, lum(hair) < 0.12 ? 0.55 : 0.78);
  const shirt = (cx && cx.k) || SHIRTS[hash((B.G && B.G.me && p.av && p.av === B.G.me.av ? 'me' : p.id) + (p.first || '')) % SHIRTS.length];
  const body = { jail: '#ff8a3d', coat: WHITE, guard: '#2f4a3a', fire: '#b8352a', waiter: WHITE, chef: WHITE, astro: '#eef2f6', royal: '#4a2f80', school: SCHOOL, suit: jcat === 'Aviação' || (cx && cx.v) ? '#1f2f4f' : SUITS[Math.floor(R(15) * SUITS.length)], knit: KNITS[Math.floor(R(16) * KNITS.length)], x: AV.COR[x.k ?? 0] || AV.COR[0] }[fit] || shirt;
  // geometria
  const hr = baby ? 27 : kid ? 25 : 23, cy = baby ? 50 : kid ? 47 : 45, ry = hr + (baby ? 0 : 2);
  const nk = cy + hr, bw = baby ? 30 : kid ? 34 : 40, ey = cy + 1, my = cy + 13;
  const amassa = !baby && !!AMASSA[head];
  const h = hctx({ hr, ry, cy, nk, tx: K.tx, C: hair, D: hairD, L: shade(hair, lum(hair) < 0.12 ? 2.6 : 1.3), hat: amassa, kid, f, skin, claro: lum(skin) - lum(hair) > 0.25 });
  const cut0 = CUT[K.corte] || CUT.cl, base = AV.base(p, av, age, R).c;
  const peruca = !!x.w, some = head === 'cet';
  const careca = bald && !peruca && !['cr', 'rz'].includes(cut0.id) ? bald : 0;
  const comp = cut0.ruim && CUT[base] ? CUT[base].l : cut0.l; // comprimento de quem levou o corte errado
  let s = '';
  // 1. cabelo de trás
  if (!baby && !some) {
    if (cut0.bk && careca < 1) s += cut0.bk(h, comp);
    else if (careca && cut0.l >= 2 && (av.cs != null || x.c)) s += nuca(h, 1.3, 1.02, Math.min(h.tx, 2));
  }
  // 2. tronco de pele, pescoço e roupa
  const b = corpo(nk, bw), dome = (fill, i = 0) => `<path d="M${50 - bw + i} 104 Q${50 - bw + i} ${nk + 15} ${b.X(-23) + i * 0.7} ${b.ys + i * 0.5}Q${b.X(-14) + i * 0.4} ${nk + 9 + i * 0.3} 41 ${nk + 4.6}Q50 ${nk + 12} 59 ${nk + 4.6}Q${b.X(14) - i * 0.4} ${nk + 9 + i * 0.3} ${b.X(23) - i * 0.7} ${b.ys + i * 0.5}Q${50 + bw - i} ${nk + 15} ${50 + bw - i} 104Z" fill="${fill}"/>`;
  s += `<path d="M${50 - bw + 0.6} 105Q${50 - bw + 0.6} ${nk + 15.6} ${b.X(-23)} ${b.ys + 0.6}Q${b.X(-13)} ${nk + 9} 43 ${nk + 3}V${nk - 5}H57V${nk + 3}Q${b.X(13)} ${nk + 9} ${b.X(23)} ${b.ys + 0.6}Q${50 + bw - 0.6} ${nk + 15.6} ${50 + bw - 0.6} 105Z" fill="${skin}"/><path d="M43 ${nk - 5}h14v7.4q-7 6.4 -14 0z" fill="${skinD}"/>`;
  const T = Array.isArray(x.T) && age >= 13 ? x.T : [], decote = fit === 'x' && ['reg', 'alc', 'omb', 'gv'].includes(x.r), ombro = fit === 'x' && ['reg', 'alc', 'omb'].includes(x.r);
  if (T.length) {
    const u = {};
    for (const t of T) { const n = u[t[1]] = (u[t[1]] || 0) + 1; if (n > 2) continue; if (t[1] === 'co' && decote) s += tat(t, n > 1 ? 59.6 : 50, nk + (n > 1 ? 11 : 14.6), n > 1 ? 0.7 : 0.95, skin); else if (t[1] === 'om' && ombro) s += tat(t, n > 1 ? b.X(29) : b.X(-28.6), nk + 22, 0.98, skin, n > 1 ? 14 : -14); }
  }
  const collar = c => baby ? '' : `<path d="M41 ${nk + 4.8}Q50 ${nk + 12.8} 59 ${nk + 4.8}" stroke="${c}" stroke-width="2" fill="none"/>`;
  const mg = c => baby ? '' : b.manga(c);
  switch (fit) {
    case 'x': { const r = x.r, c = body, q = x.q2 || 'li', sob = SEMQ[r] ? 0 : 1, wide = { reg: [23, 0.5, 21], alc: [22, 0.32, 23], omb: [35, 0.3, 29] }[r]; const k2 = r === 'mac' ? '#f4f1ea' : r === 'blz' ? (lum(c) > 0.72 ? '#5bc0eb' : WHITE) : r === 'cou' ? '#f4f1ea' : '#f4f1ea'; s += PECA[r](b, c, sob && q !== 'li' ? estampa(q, b, c, wide) : '', k2); break; }
    case 'suit':
      s += dome(body) + mg(shade(body, 0.72)) + `<path d="M42.6 ${nk + 3} L50 ${nk + 21} L57.4 ${nk + 3}Z" fill="${WHITE}"/><path d="M41 ${nk + 4}L38.6 ${nk + 12.4}L42 ${nk + 14.4}L40.4 ${nk + 16.6}L49 ${nk + 27}L43 ${nk + 3}ZM59 ${nk + 4}L61.4 ${nk + 12.4}L58 ${nk + 14.4}L59.6 ${nk + 16.6}L51 ${nk + 27}L57 ${nk + 3}Z" fill="${shade(body, 1.35)}"/>` +
        (f ? `<circle cx="50" cy="${nk + 8}" r="1.6" fill="${GOLD}"/>` : `<path d="M48.5 ${nk + 5} h3 l-.6 2.6 h-1.8z M49 ${nk + 7.6} h2 l1.6 10 l-2.6 3 l-2.6 -3z" fill="${TIES[Math.floor(R(17) * TIES.length)]}"/>`);
      break;
    case 'coat':
      s += dome(body) + mg('#c9d3dd') + `<path d="M43 ${nk + 3} L50 ${nk + 16} L57 ${nk + 3}Z" fill="#7fc8d8"/><path d="M43 ${nk + 3} L47.4 ${nk + 26} M57 ${nk + 3} L52.6 ${nk + 26}" stroke="#c9d3dd" stroke-width="1.6" fill="none"/><path d="M40 ${nk + 6} q-4 12 4 16 M60 ${nk + 6} q4 12 -4 16" stroke="#5b6b7a" stroke-width="2" fill="none"/><circle cx="56" cy="${nk + 23}" r="3" fill="#5b6b7a"/>`;
      break;
    case 'school':
      s += dome(body) + dome(WHITE, 8) + collar(SCHOOL) + `<circle cx="${fx(50 + bw * 0.42)}" cy="${nk + 19}" r="2.6" fill="${SCHOOL}"/>`;
      break;
    case 'polo': s += PECA.pol(b, body, ''); break;
    case 'knit': // cardigã de vovô/vovó
      s += dome(body) + mg(shade(body, 0.78)) + `<path d="M42.6 ${nk + 3} L50 ${nk + 15} L57.4 ${nk + 3}Z" fill="${WHITE}"/><path d="M42 ${nk + 3.6}L50 ${nk + 16}V104M58 ${nk + 3.6}L50 ${nk + 16}" stroke="${shade(body, 0.72)}" stroke-width="2" fill="none" stroke-linejoin="round"/><g fill="${shade(body, 0.5)}"><circle cx="53" cy="${nk + 19}" r="1.3"/><circle cx="53" cy="${nk + 25}" r="1.3"/><circle cx="53" cy="${nk + 31}" r="1.3"/></g>`;
      break;
    case 'patch': // endividado: camiseta remendada
      s += PECA.tee(b, body, '') + `<rect x="${fx(50 + bw - 22)}" y="${nk + 19}" width="8" height="7" rx="1" fill="${shade(body, 0.72)}"/><path d="M${fx(50 + bw - 21)} ${nk + 20} l6 5 M${fx(50 + bw - 15)} ${nk + 20} l-6 5" stroke="#fff" stroke-width=".8"/>`;
      break;
    case 'guard':
      s += dome(body) + mg(shade(body, 0.72)) + `<path d="M41 ${nk + 2.6}L50 ${nk + 12.6}L44 ${nk + 15.6}L38 ${nk + 6}ZM59 ${nk + 2.6}L50 ${nk + 12.6}L56 ${nk + 15.6}L62 ${nk + 6}Z" fill="${shade(body, 1.25)}"/><path d="M35 ${nk + 18} l3 -2 l3 2 v3 q-3 3 -6 0z" fill="${GOLD}"/><path d="M${b.X(-31)} ${nk + 13.4}l8 -3M${b.X(31)} ${nk + 13.4}l-8 -3" stroke="${GOLD}" stroke-width="1.6"/>`;
      break;
    case 'fire':
      s += dome(body) + mg(shade(body, 0.75)) + collar(shade(body, 0.75)) + `<path d="M${fx(50 - b.hw(nk + 25) + 2)} ${nk + 25}H${fx(50 + b.hw(nk + 25) - 2)}" stroke="#ffd23f" stroke-width="3.5"/>`;
      break;
    case 'waiter':
      s += dome(body) + mg('#c9d3dd') + `<path d="M50 ${nk + 12}V104" stroke="#c9d3dd" stroke-width="1.2"/>` + colar('bor', nk, '#1e1b2e');
      break;
    case 'chef':
      s += dome(body) + mg('#c9d3dd') + `<path d="M43 ${nk + 4} q7 5 14 0" stroke="#c9d3dd" stroke-width="2.4" fill="none"/><g fill="#c9d3dd"><circle cx="45" cy="${nk + 15}" r="1.4"/><circle cx="55" cy="${nk + 15}" r="1.4"/><circle cx="45" cy="${nk + 22}" r="1.4"/><circle cx="55" cy="${nk + 22}" r="1.4"/></g>`;
      break;
    case 'astro':
      s += dome(body) + mg('#c3ccd6') + `<path d="M37 ${nk + 6} q13 8 26 0" stroke="#9aa6b2" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="62" y="${nk + 18}" width="8" height="5" rx="1" fill="#4d7cfe"/>`;
      break;
    case 'royal': // faixa real
      s += dome(body) + mg(shade(body, 0.75)) + collar(GOLD) + `<path d="M37 ${nk + 10} L${50 + bw - 8} 99" stroke="#ffd23f" stroke-width="4.5"/>`;
      break;
    case 'jail':
      s += dome(body) + mg(shade(body, 0.8)) + collar(shade(body, 0.75)) + `<text x="50" y="${nk + 26}" font-size="9" font-family="monospace" font-weight="700" text-anchor="middle" fill="#1e1b2e">${(String(p.first || 'X').length * 7919) % 9000 + 1000}</text>`;
      break;
    default:
      s += baby ? dome(body) + `<path d="M41 ${nk + 4.8}Q50 ${nk + 12.8} 59 ${nk + 4.8}" stroke="${shade(body, 0.76)}" stroke-width="2" fill="none"/>` : PECA.tee(b, body, '');
  }
  for (const t of T) if (t[1] === 'pe' && !(fit === 'x' && ['alt'].includes(x.r))) { s += tat(t, 53.4, nk + 2.6, 0.68, skin); break; }
  const nc = moda === 'pq' || moda === 'cf' ? 'm_' + moda : !baby && fit !== 'jail' && fit !== 'astro' && x.n && x.n !== 'no' ? x.n : '';
  if (nc) s += colar(nc, nk, AV.COR[x.nk ?? 0] || AV.COR[0]);
  // 3. orelhas e cabeça
  s += `<ellipse cx="${50 - hr + 1}" cy="${cy + 3}" rx="4.5" ry="6" fill="${skinD}"/><ellipse cx="${50 + hr - 1}" cy="${cy + 3}" rx="4.5" ry="6" fill="${skinD}"/>`;
  s += `<ellipse cx="50" cy="${cy}" rx="${hr}" ry="${ry}" fill="${skin}"/>`;
  // rugas
  if (age >= 55) {
    const w = age >= 75 ? 0.55 : 0.35;
    s += `<g stroke="${skinD}" stroke-width="1.3" fill="none" opacity="${w + 0.3}" stroke-linecap="round"><path d="M42 ${cy - 12.4} q8 -2 16 0"/><path d="M${50 - 15} ${cy + 9} q-2 4 0 7"/><path d="M${50 + 15} ${cy + 9} q2 4 0 7"/>${age >= 70 ? `<path d="M44 ${cy - 15.6} q6 -2 12 0"/>` : ''}</g>`;
  }
  // sardas
  if (av.freckles || (av.skin <= 1 && R(13) < 0.15)) s += `<g fill="${shade(skin, 0.75)}"><circle cx="38" cy="${cy + 6}" r="0.9"/><circle cx="41" cy="${cy + 8}" r="0.9"/><circle cx="36" cy="${cy + 9}" r="0.9"/><circle cx="62" cy="${cy + 6}" r="0.9"/><circle cx="59" cy="${cy + 8}" r="0.9"/><circle cx="64" cy="${cy + 9}" r="0.9"/></g>`;
  // espinhas (adolescência ou acne)
  if ((age >= 13 && age <= 17 && R(6) < 0.5) || (age >= 11 && dis('acne'))) s += `<g fill="#e8706a"><circle cx="57" cy="${cy - 9.4}" r="1.1"/><circle cx="36.5" cy="${cy + 12}" r="1"/><circle cx="61.5" cy="${cy + 14}" r=".9"/></g>`;
  // bochechas (felizes ou crianças)
  if (mood > 55 || age < 10) s += `<ellipse cx="37" cy="${cy + 8}" rx="4.5" ry="3" fill="#ff7b7b" opacity=".35"/><ellipse cx="63" cy="${cy + 8}" rx="4.5" ry="3" fill="#ff7b7b" opacity=".35"/>`;
  for (const t of T) if (t[1] === 'ro') { s += tat(t, 64.4, cy + 7.8, 0.52, skin); break; }
  // maquiagem dos olhos (vai por baixo dos olhos)
  const olho = !baby && x.y && x.y !== 'no' ? x.y : '';
  if (olho && mood >= 0) {
    const cS = { smk: '#4a3f52', azu: '#3d8bff', roz: '#ff6fa8', gli: '#ffd23f' }[olho];
    if (cS) s += `<g fill="${cS}" opacity="${olho === 'smk' ? 0.6 : 0.62}"><path d="M35.6 ${ey + 1}Q36.6 ${ey - 6} 41 ${ey - 6}Q45.6 ${ey - 6} 46 ${ey}Q41 ${ey - 3} 35.6 ${ey + 1}ZM64.4 ${ey + 1}Q63.4 ${ey - 6} 59 ${ey - 6}Q54.4 ${ey - 6} 54 ${ey}Q59 ${ey - 3} 64.4 ${ey + 1}Z"/></g>` + (olho === 'gli' ? `<g fill="#ffe680"><circle cx="35" cy="${ey + 4}" r=".9"/><circle cx="37.4" cy="${ey + 6.2}" r=".7"/><circle cx="33.6" cy="${ey + 1}" r=".7"/><circle cx="65" cy="${ey + 4}" r=".9"/><circle cx="62.6" cy="${ey + 6.2}" r=".7"/><circle cx="66.4" cy="${ey + 1}" r=".7"/></g>` : '');
  }
  // olhos
  const eye = B.EYES[av.eye] || B.EYES[0];
  if (mood < 0) {
    s += `<g stroke="${INK}" stroke-width="2.2" stroke-linecap="round"><path d="M38 ${ey - 3} l6 6 M44 ${ey - 3} l-6 6"/><path d="M56 ${ey - 3} l6 6 M62 ${ey - 3} l-6 6"/></g>`;
  } else if (mood > 85) {
    s += `<g stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M37 ${ey + 1} q4 -5 8 0"/><path d="M55 ${ey + 1} q4 -5 8 0"/></g>`;
  } else {
    const er = baby ? 3.6 : 3.2;
    s += `<ellipse cx="41" cy="${ey}" rx="${er}" ry="${er + 0.6}" fill="#fff"/><ellipse cx="59" cy="${ey}" rx="${er}" ry="${er + 0.6}" fill="#fff"/>`;
    s += `<circle cx="41.4" cy="${ey + 0.4}" r="${er - 0.9}" fill="${eye}"/><circle cx="59.4" cy="${ey + 0.4}" r="${er - 0.9}" fill="${eye}"/>`;
    s += `<circle cx="42.3" cy="${ey - 0.7}" r="0.9" fill="#fff"/><circle cx="60.3" cy="${ey - 0.7}" r="0.9" fill="#fff"/>`;
    if (f && !kid && !olho) s += `<g stroke="${INK}" stroke-width="1.3" stroke-linecap="round"><path d="M37.6 ${ey - 2.6} l-1.6 -1.4"/><path d="M62.4 ${ey - 2.6} l1.6 -1.4"/></g>`;
  }
  if (olho && mood >= 0) s += `<path d="M44.6 ${ey - 2.6}Q41 ${ey - 5} 37.4 ${ey - 2}L34 ${ey - 4.4}M55.4 ${ey - 2.6}Q59 ${ey - 5} 62.6 ${ey - 2}L66 ${ey - 4.4}" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // sobrancelhas
  if (!baby) {
    const sb = x.s || 'nat', cB = moda === 'sv' ? '#8fd61f' : shade(x.sd ? grayHair(K.nat, age) : hair, 0.9), sad = mood >= 0 && mood < 30;
    const w = moda === 'sv' ? 3 : { fin: 1.2, gro: 3.4 }[sb] || (f ? 1.6 : 2.4), arc = sb === 'arq' ? -4.6 : -3;
    const L1 = `M36 ${ey - (sad ? 6 : 7)} q4 ${arc} 9 ${sb === 'arq' ? 0.8 : 0}`, L2 = `M55 ${ey - (sad ? 6 : 7) + (sb === 'arq' ? 0.8 : 0)} q${sb === 'arq' ? 5 : 4} ${arc} 9 ${sb === 'arq' ? -0.8 : 0}`;
    s += `<g stroke="${cB}" stroke-width="${w}" stroke-linecap="round" fill="none"><path d="${L1}"${sad ? ` transform="rotate(-10 40 ${ey - 6})"` : ''}/><path d="${L2}"${sad ? ` transform="rotate(10 60 ${ey - 6})"` : ''}/>${sb === 'jun' ? `<path d="M45 ${ey - 7}q5 1.2 10 0" stroke-width="${fx(w * 0.8)}"/>` : ''}</g>`;
    if (sb === 'ris') s += `<path d="M60.8 ${ey - 11}l1.6 5" stroke="${skin}" stroke-width="1.5"/>`;
  }
  // nariz
  s += `<path d="M50 ${cy + 3} q-2 5 1 6" stroke="${skinD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  // barba e bigode (a barba fica grisalha antes do cabelo; quem pinta o cabelo pinta a barba junto se a cor é natural)
  if (K.bd) s += barba(K.bd, ['pr', 'ca', 'cm', 'lo', 'ru', 'ac'].includes(K.dye) ? K.cor : grayHair(K.nat, age + 5), hr, cy, nk);
  if (moda === 'bv') s += `<path d="M50 ${my - 3.4}q-3 -2.6 -6 0q-2.4 2 -5.4 -.6M50 ${my - 3.4}q3 -2.6 6 0q2.4 2 5.4 -.6" stroke="#2d57d9" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  // boca (batom opcional; aparelho em parte dos 10–15 quando sorri)
  const lb = x.l && age >= 12 ? LAB[x.l] : f && age >= 16 && R(5) < 0.4 ? '#c8324f' : '', lip = lb || '#7a2030';
  const braces = age >= 10 && age <= 15 && R(7) < 0.4 && mood >= 55;
  if (mood < 0) s += `<path d="M44 ${my} h12" stroke="${lb || INK}" stroke-width="2" stroke-linecap="round"/>`;
  else if (mood >= 80) s += `<path d="M42 ${my - 2} q8 10 16 0z" fill="#7a2030"${lb ? ` stroke="${lip}" stroke-width="1.7" stroke-linejoin="round"` : ''}/><path d="M44 ${my - 1.5} q6 3 12 0" fill="#fff"/>`;
  else if (braces) s += `<path d="M43 ${my - 1.5} q7 7 14 0z" fill="#7a2030"${lb ? ` stroke="${lip}" stroke-width="1.4"` : ''}/><path d="M44.5 ${my - 1} q5.5 2.2 11 0" fill="#fff"/>`;
  else if (mood >= 55) s += `<path d="M43 ${my - 1} q7 6 14 0" stroke="${lip}" stroke-width="${lb ? 2.8 : 2.2}" fill="none" stroke-linecap="round"/>`;
  else if (mood >= 30) s += `<path d="M44 ${my} q6 1.5 12 0" stroke="${lip}" stroke-width="${lb ? 2.8 : 2.2}" fill="none" stroke-linecap="round"/>`;
  else s += `<path d="M43 ${my + 2} q7 -6 14 0" stroke="${lip}" stroke-width="${lb ? 2.8 : 2.2}" fill="none" stroke-linecap="round"/>${mood < 15 ? `<path d="M37 ${ey + 4} q-1 4 1 6" stroke="#5bc0eb" stroke-width="2" fill="none"/>` : ''}`;
  if (braces) s += `<path d="M44.8 ${my - 0.6} q5.2 2 10.4 0" stroke="#8e9aa6" stroke-width="1.5" stroke-dasharray="1.2 1.4" fill="none"/>`;
  if (baby && mood >= 0) s += `<circle cx="50" cy="${my + 1}" r="4.2" fill="#f2709c"/><circle cx="50" cy="${my + 1}" r="1.8" fill="#ffd1e0"/>`;
  // 4. cabelo da frente
  if (baby) {
    if (age >= 2) s += h.shape(h.arc(1.0, 1.04, 74), LN.alta.slice(1, -1), hair, ' opacity=".85"', K.tx === 3 ? 3 : 0);
    s += K.tx >= 2 ? h.curls([[-0.1, -0.95], [0.12, -0.92], [0, -1.02]], 2.2, 1).replace(`stroke="${hairD}"`, `stroke="${hair}"`).replace(/stroke-width="[\d.]+"/, 'stroke-width="2"') : `<path d="M47 ${cy - hr + 2} q3 -7 6 -2 q-3 -1 -3 3" fill="${hair}"/>`;
  } else if (!some) {
    if (careca) { s += CALVO[careca](h); if (cut0.id === 'at' && careca === 2 && !amassa) s += h.line([[[-0.96, -0.36], [-0.4, -0.92], [0.4, -0.94], [0.9, -0.44]], [[-0.94, -0.28], [-0.3, -0.84], [0.42, -0.86], [0.9, -0.36]], [[-0.9, -0.2], [-0.2, -0.76], [0.4, -0.78], [0.88, -0.3]]], 1.3, hair, 1); }
    else s += cut0.fr(h, comp) + (x.lz && !cut0.ruim && cut0.l ? h.line([[[-0.12, -0.96], [-0.5, -0.82], [-0.84, -0.46]], [[0.14, -0.96], [0.52, -0.82], [0.86, -0.46]], [[0.06, -0.8], [0.44, -0.62]], [[-0.3, -0.98], [-0.66, -0.8]]], 2, '#e9cf86', 0.85) : '');
    if (peruca && bald) s += `<path d="M${fx(h.X(-0.6))} ${fx(h.Y(-0.98))}Q50 ${fx(h.Y(-1.16))} ${fx(h.X(0.5))} ${fx(h.Y(-1.0))}" stroke="#fff" stroke-width="2.6" opacity=".45" fill="none" stroke-linecap="round"/>`;
  }
  if (moda === 'nu' && !baby) s += `<g fill="#ffffff">${[[-0.72, -0.86, 5], [-0.46, -1.02, 6.4], [-0.2, -0.92, 5], [0.34, -1.08, 5.2], [0.58, -0.92, 6.2], [0.82, -0.72, 4.6]].map(a => `<circle cx="${fx(h.X(a[0]))}" cy="${fx(h.Y(a[1]))}" r="${a[2]}"/>`).join('')}</g>`;
  // 5. brincos e piercings
  const x1 = 50 - hr + 1.5, x2 = 50 + hr - 1.5, er4 = R(4);
  let br = x.e && age >= 1 ? x.e : (f ? er4 < 0.55 : age >= 15 && er4 > 0.92) ? (f && age >= 13 && R(12) < 0.45 ? 'arg' : f ? 'pon' : 'um') : 'no';
  if (moda === 'mn') br = 'm_mn';
  const PC = Array.isArray(x.p) && age >= 13 ? x.p : [];
  if (br === 'arg') s += `<g fill="none" stroke="${GOLD}" stroke-width="1.3"><circle cx="${x1}" cy="${cy + 11.5}" r="2.6"/><circle cx="${x2}" cy="${cy + 11.5}" r="2.6"/></g>`;
  else if (br === 'arG') s += `<g fill="none" stroke="${GOLD}" stroke-width="1.6"><circle cx="${x1 - 0.6}" cy="${cy + 15}" r="6"/><circle cx="${x2 + 0.6}" cy="${cy + 15}" r="6"/></g>`;
  else if (br === 'per') s += `<g fill="#fbf7ee" stroke="#cfc6b4" stroke-width=".7"><circle cx="${x1}" cy="${cy + 10.4}" r="2.5"/><circle cx="${x2}" cy="${cy + 10.4}" r="2.5"/></g>`;
  else if (br === 'pen') s += [x1, x2].map(q => `<path d="M${q} ${cy + 8.6}v4" stroke="${GOLD}" stroke-width="1"/><path d="M${q} ${cy + 12}q3.4 4.6 0 7q-3.4 -2.4 0 -7z" fill="#1fc2a8" stroke="${GOLD}" stroke-width=".8"/>`).join('');
  else if (br === 'pon' || br === 'um') s += `<circle cx="${x1}" cy="${cy + 9.5}" r="1.7" fill="${GOLD}"/>` + (br === 'pon' ? `<circle cx="${x2}" cy="${cy + 9.5}" r="1.7" fill="${GOLD}"/>` : '');
  else if (br === 'm_mn') s += [[x1 - 0.6, 1, '#ff5a4e'], [x2 + 0.6, -1, '#2bb3a3']].map(([q, k, c]) => `<g transform="translate(${q} ${cy + 8.6}) scale(${k * 1.15} 1.15)"><path d="M-2.4 0h5v7q0 1.6 -1.4 2.4l-3.4 2q-2.6 .8 -3 -1q-.2 -1.2 1.4 -1.9q1.4 -.7 1.4 -2z" fill="${c}" stroke="${shade(c, 0.76)}" stroke-width=".8" stroke-linejoin="round"/><path d="M-2.4 1.8h5" stroke="#fff" stroke-width="1.6"/></g>`).join('');
  if (PC.includes('alg')) s += `<g fill="#17131f" stroke="#c9ced8" stroke-width="1"><circle cx="${x1 - 0.4}" cy="${cy + 8.6}" r="2.4"/><circle cx="${x2 + 0.4}" cy="${cy + 8.6}" r="2.4"/></g>`;
  if (PC.includes('nar')) s += `<circle cx="53.2" cy="${cy + 8}" r="1" fill="#f2f4f8" stroke="#8a93a3" stroke-width=".5"/>`;
  if (PC.includes('sep')) s += `<path d="M48.8 ${cy + 9}a1.8 1.9 0 1 0 3 0" stroke="#aeb6c4" stroke-width="1.1" fill="none"/>`;
  if (PC.includes('sob')) s += `<g fill="#f2f4f8" stroke="#8a93a3" stroke-width=".5"><circle cx="62.4" cy="${ey - 10}" r="1"/><circle cx="62.8" cy="${ey - 6.6}" r="1"/></g>`;
  if (PC.includes('lab')) s += `<circle cx="54.6" cy="${my + 5.4}" r="1" fill="#f2f4f8" stroke="#8a93a3" stroke-width=".5"/>`;
  if (moda === 'cu' && !baby) s += `<g transform="rotate(-14 50 ${cy + 6})"><rect x="42.6" y="${cy + 3.6}" width="14.8" height="5" rx="2.5" fill="#1fc2a8"/><rect x="47.4" y="${cy + 3.6}" width="5.2" height="5" fill="#c8f5ec"/><g fill="#fff"><circle cx="44.8" cy="${cy + 6}" r=".5"/><circle cx="55.2" cy="${cy + 6}" r=".5"/></g></g>`;
  // 6. óculos e item de cabeça
  if (K.glasses) s += oculos(K.glasses, ey, hr);
  if (head) s += hat(head, cy, hr, jid, x.tk);
  const gray = mood < 0 ? ' style="filter:grayscale(1) brightness(1.05)"' : '';
  return `<svg viewBox="0 0 100 100" class="av"${gray} aria-hidden="true">${s}</svg>`;
};
cut('at', 'Atravessado', 1, { fr: h => CUT.cl.fr(h) });
Object.assign(AV, { shade, mix, lum, hash, rng, grayHair, INK });
})();
