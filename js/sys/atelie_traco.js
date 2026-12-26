/* BoboLife — ateliê (1 de 4): o traço. Guarda o desenho em texto, desenha em SVG, mede o que dá para medir e pinta sozinho quando pedem.
   Funções sem estado e sem DOM. Ordem de carga: atelie_traco.js → atelie_txt.js → atelie_tela.js → atelie.js.

   A folha mede 256 × 320. Um desenho em texto: 'g' (giz) ou 't' (tinta) + cor do fundo + traços.
   Traço = 1 letra (cor + 16 × grossura) + 3 letras (onde começa) + 2 letras por ponto (passos de -30 a 30; passo comprido: '-' + 3 letras) + '_' no fim.
   Texto vazio depois das duas primeiras letras é folha em branco, e folha em branco também é obra. */
'use strict';
(function () {
const B = window.B;
const Z = B.sys.atelie = {};
const W = Z.W = 256, H = Z.H = 320, LIM = 1500;
const A64 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_', FIM = '_', LON = '-', VAL = {};
for (let i = 0; i < 64; i++) VAL[A64[i]] = i;
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), n1 = v => Math.round(v * 10) / 10;

// a cor 0 é a do papel: serve de borracha e muda junto com o fundo. nm: nome no texto · fem: "a cor de areia"
Z.COR = ['#fffdf6', '#2b2733', '#d8402f', '#f4bf2a', '#2f6fc9', '#3d9a50', '#ee7f2d', '#7a4fa8', '#ef87a8', '#875432', '#8fcbe8', '#ffffff', '#e7c79a', '#8f949e', '#1f5a46', '#8c2340'];
Z.NCOR = ['', 'preto', 'vermelho', 'amarelo', 'azul', 'verde', 'laranja', 'roxo', 'rosa', 'marrom', 'azul-claro', 'branco', 'bege', 'cinza', 'verde-escuro', 'vinho'];
Z.PAPEL = { g: '#fffdf6', t: '#f4eee0' };
Z.LARG = { g: [3.4, 6.5, 12, 26], t: [3, 8, 18, 36] };
const fundoDe = d => { const b = VAL[d[1]] || 0; return b ? Z.COR[b] : Z.PAPEL[d[0]] || Z.PAPEL.t; };
Z.fundoDe = fundoDe;

// ======================================================================
// TEXTO
// ======================================================================
const perto = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy; let t = q ? ((px - ax) * dx + (py - ay) * dy) / q : 0; t = lim(t, 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
// tira os pontos que não fazem falta (Douglas-Peucker, sem recursão)
const enxuga = (p, tol) => {
  const n = p.length / 2; if (n < 3) return p.slice(); const fica = new Uint8Array(n), pilha = [[0, n - 1]]; fica[0] = fica[n - 1] = 1;
  while (pilha.length) { const [a, b] = pilha.pop(); let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = perto(p[i * 2], p[i * 2 + 1], p[a * 2], p[a * 2 + 1], p[b * 2], p[b * 2 + 1]); if (d > m) { m = d; k = i; } } if (m > tol) { fica[k] = 1; pilha.push([a, k], [k, b]); } }
  const r = []; for (let i = 0; i < n; i++) if (fica[i]) r.push(p[i * 2], p[i * 2 + 1]); return r;
};
Z.enxuga = enxuga;
const escreveT = (s, tol) => {
  const p = enxuga(s.p, tol); let x = lim(Math.round(p[0]), 0, 255), y = lim(Math.round(p[1]), 0, 319), o = A64[(s.c & 15) + 16 * (s.w & 3)], v = x + y * 256; o += A64[v >> 12 & 63] + A64[v >> 6 & 63] + A64[v & 63];
  for (let i = 2; i < p.length; i += 2) {
    const X = lim(Math.round(p[i]), 0, 255), Y = lim(Math.round(p[i + 1]), 0, 319); const mx = Math.max(Math.abs(X - x), Math.abs(Y - y)); if (!mx) continue;
    if (mx > 60 && mx < 256) { const z = (X - x + 256) * 512 + (Y - y + 256); o += LON + A64[z >> 12 & 63] + A64[z >> 6 & 63] + A64[z & 63]; x = X; y = Y; continue; }
    for (let k = Math.ceil(mx / 30); k > 0; k--) { const dx = Math.round((X - x) / k), dy = Math.round((Y - y) / k); o += A64[dx + 30] + A64[dy + 30]; x += dx; y += dy; }
  }
  return o + FIM;
};
// t = [{ c, w, p: [x, y, x, y...] }]. O que passar do tamanho perde detalhe aos poucos, nunca um traço inteiro
Z.escreve = (k, bg, t, max = LIM) => { let o = '', tol = 0.55; for (; ; tol *= 1.3) { o = k + A64[bg & 15] + t.map(s => escreveT(s, tol)).join(''); if (o.length <= max || tol > 7) return o; } };
Z.le = d => {
  const r = { k: d && d[0] === 'g' ? 'g' : 't', bg: d ? VAL[d[1]] & 15 : 0, t: [] }; let i = 2; d = String(d || '');
  while (i + 4 <= d.length) {
    const q = VAL[d[i]], v = (VAL[d[i + 1]] << 12) + (VAL[d[i + 2]] << 6) + VAL[d[i + 3]]; if (!(q >= 0 && v >= 0)) break; let x = v & 255, y = v >> 8; const p = [x, y]; i += 4;
    while (i < d.length && d[i] !== FIM) { if (d[i] === LON) { const z = (VAL[d[i + 1]] << 12) + (VAL[d[i + 2]] << 6) + VAL[d[i + 3]]; x += (z >> 9) - 256; y += (z & 511) - 256; i += 4; } else { x += VAL[d[i]] - 30; y += VAL[d[i + 1]] - 30; i += 2; } if (!(x === x && y === y)) break; p.push(x, y); }
    i++; r.t.push({ c: q & 15, w: q >> 4, p });
  }
  return r;
};
Z.vazio = d => !d || d.length < 6;

// ======================================================================
// DESENHO: o mesmo caminho serve para a tela (Path2D) e para o SVG
// ======================================================================
// linha que faz a curva em cada ponto; quina de verdade (ângulo fechado entre dois trechos compridos) continua quina
const caminho = Z.caminho = (p, k = 1) => {
  const n = p.length / 2, f = k === 1 ? n1 : v => n1(v * k); if (n < 2) return `M${f(p[0])} ${f(p[1])}h.1`;
  let s = `M${f(p[0])} ${f(p[1])}`;
  for (let i = 1; i < n - 1; i++) {
    const x = p[i * 2], y = p[i * 2 + 1], ax = p[i * 2 - 2] - x, ay = p[i * 2 - 1] - y, bx = p[i * 2 + 2] - x, by = p[i * 2 + 3] - y, l1 = Math.hypot(ax, ay) || 1, l2 = Math.hypot(bx, by) || 1, co = -(ax * bx + ay * by) / l1 / l2;
    const r = Math.min(l1 / 2, l2 / 2, co < 0.62 ? 3.2 : 20), u = r / l1, v = r / l2; s += `L${f(x + ax * u)} ${f(y + ay * u)}Q${f(x)} ${f(y)} ${f(x + bx * v)} ${f(y + by * v)}`;
  }
  return s + `L${f(p[n * 2 - 2])} ${f(p[n * 2 - 1])}`;
};
// camadas de um traço: [cor, grossura, dx, dy, opacidade, tracejado]
const camadas = Z.camadas = (k, cor, w, borr, fundo) => {
  const g = Z.LARG[k][w]; if (borr) return [[fundo, g, 0, 0, 1]];
  if (k === 'g') return [[cor, g, 0, 0, 0.93], [fundo, g * 0.15, g * 0.2, -g * 0.24, 0.42, [0.2, 4.3, 0.9, 6.7, 0.1, 2.9]], [fundo, g * 0.13, -g * 0.27, g * 0.16, 0.38, [0.8, 7.9, 0.1, 3.7]]];
  return g < 5 ? [[cor, g, 0, 0, 1]] : [[cor, g, 0, 0, 1], ['#000000', g * 0.16, g * 0.26, g * 0.3, 0.1], ['#ffffff', g * 0.13, -g * 0.2, -g * 0.27, g > 12 ? 0.15 : 0.22]];
};
// o miolo do SVG, em 256 × 320. leve: miniatura (menos pontos, sem relevo) · anima: em quantos segundos o desenho se refaz, traço por traço
Z.miolo = (d, leve, anima) => {
  const D = Z.le(d), fu = fundoDe(d), L = D.t, tam = anima ? L.map(q => { let l = 14; for (let i = 2; i < q.p.length; i += 2) l += Math.hypot(q.p[i] - q.p[i - 2], q.p[i + 1] - q.p[i - 1]); return Math.sqrt(l); }) : null, tot = tam ? tam.reduce((a, b) => a + b, 0) || 1 : 1; let ja = 0, s = `<rect width="${W}" height="${H}" fill="${fu}"/>`;
  if (anima) { L.forEach((q, i) => { const t = tam[i] / tot * anima, a = 0.35 + ja, p = caminho(q.p); ja += t; camadas(D.k, Z.COR[q.c], q.w, !q.c, fu).forEach((c, j) => { s += `<path d="${p}" stroke="${c[0]}" stroke-width="${n1(c[1])}"${c[2] || c[3] ? ` transform="translate(${n1(c[2])} ${n1(c[3])})"` : ''}${j ? `${c[5] ? ` stroke-dasharray="${c[5].join(' ')}"` : ''} class="dz-ap" style="--o:${c[4]};animation-delay:${(a + t).toFixed(2)}s"` : ` pathLength="1" class="dz-ri" style="--o:${c[4]};animation-delay:${a.toFixed(2)}s;animation-duration:${Math.max(0.05, t).toFixed(2)}s"`}/>`; }); }); return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g>`; }
  for (const q of L) { const cs = camadas(D.k, Z.COR[q.c], q.w, !q.c, fu), p = caminho(leve ? enxuga(q.p, leve) : q.p); for (const c of leve ? cs.slice(0, 1) : cs) s += `<path d="${p}" stroke="${c[0]}" stroke-width="${n1(c[1])}"${c[2] || c[3] ? ` transform="translate(${n1(c[2])} ${n1(c[3])})"` : ''}${c[4] < 1 ? ` opacity="${c[4]}"` : ''}${c[5] ? ` stroke-dasharray="${c[5].join(' ')}"` : ''}/>`; }
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
};
// folha solta em SVG, para telas e para dentro de outra cena. vira: de cabeça para baixo
Z.svg = (d, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${o.x != null ? ` x="${o.x}" y="${o.y}"` : ''}${o.w ? ` width="${o.w}" height="${o.h || o.w * 1.25}"` : ''}${o.alt ? ` role="img" aria-label="${B.esc(o.alt)}"` : ' aria-hidden="true"'}>${o.vira ? `<g transform="rotate(180 ${W / 2} ${H / 2})">` : ''}${Z.miolo(d, o.leve, o.anima)}${o.vira ? '</g>' : ''}</svg>`;

// ======================================================================
// MEDIDAS: tudo o que a crítica sabe do quadro sai daqui
// ======================================================================
const GX = 64, GY = 80; // casas de 4 × 4
Z.mede = d => {
  const D = Z.le(d), M = new Uint8Array(GX * GY).fill(255), LA = Z.LARG[D.k], m = { n: 0, comp: 0, pt: 0, fe: 0, re: 0, bo: 0, lo: 0, mt: 0, so: 0, ca: 0 }; let tot = 0;
  D.t.forEach((q, qi) => {
    const p = q.p, n = p.length / 2, r = LA[q.w] / 2, rc = Math.max(0.55, r / 4); let L = 0, x0 = 999, x1 = -1, y0 = 999, y1 = -1;
    const carimba = (x, y) => { const cx = x / 4, cy = y / 4; for (let i = Math.max(0, Math.floor(cy - rc)); i <= Math.min(GY - 1, Math.floor(cy + rc)); i++) for (let j = Math.max(0, Math.floor(cx - rc)); j <= Math.min(GX - 1, Math.floor(cx + rc)); j++) { const dx = j + 0.5 - cx, dy = i + 0.5 - cy; if (dx * dx + dy * dy <= rc * rc + 0.25) { const k = i * GX + j; tot++; if (M[k] !== 255 && M[k] !== q.c && q.c) m.so++; M[k] = q.c ? q.c : 255; } } };
    for (let i = 0; i < n; i++) { const x = p[i * 2], y = p[i * 2 + 1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (!i) { carimba(x, y); continue; } const a = p[i * 2 - 2], b = p[i * 2 - 1], l = Math.hypot(x - a, y - b), k = Math.max(1, Math.ceil(l / 3)); L += l; for (let j = 1; j <= k; j++) carimba(a + (x - a) * j / k, b + (y - b) * j / k); }
    if (!q.c) { m.bo++; return; }
    m.n++; m.comp += L; if (L > m.lo) { m.lo = L; m.loi = qi; m.loc = q.c; }
    const ch = Math.hypot(p[0] - p[n * 2 - 2], p[1] - p[n * 2 - 1]), dg = Math.hypot(x1 - x0, y1 - y0);
    if (dg < 5) m.pt++; else if (L > 26 && ch < Math.max(9, L * 0.12)) m.fe++; else if (dg > 34 && ch > L * 0.985) m.re++;
    if (q.w >= 2) m.ca++;
  });
  const cs = {}; let ch = 0, sx = 0, sy = 0, un = 0, ig = 0, cima = 0, esq = 0; const q4 = [0, 0, 0, 0];
  for (let i = 0; i < GY; i++) for (let j = 0; j < GX; j++) { const v = M[i * GX + j]; if (v === 255) continue; cs[v] = (cs[v] || 0) + 1; ch++; sx += j; sy += i; if (i < GY / 2) cima++; if (j < GX / 2) esq++; q4[(i < GY / 2 ? 0 : 2) + (j < GX / 2 ? 0 : 1)]++; }
  // simetria: quanto do lado esquerdo tem par no direito, com uma casa de folga
  for (let i = 0; i < GY; i++) for (let j = 0; j < GX; j++) { const v = M[i * GX + j]; if (v === 255) continue; un++; const e = GX - 1 - j; let k = 0; for (let a = -1; a <= 1 && !k; a++) for (let b = -1; b <= 1; b++) { const z = M[(i + a) * GX + e + b]; if (i + a >= 0 && i + a < GY && e + b >= 0 && e + b < GX && z === v) { k = 1; break; } } ig += k; }
  const area = GX * GY; m.cs = Object.keys(cs).map(c => [+c, cs[c] / area]).filter(c => c[1] > 0.0012).sort((a, b) => b[1] - a[1]); m.nc = m.cs.length; m.vz = 1 - ch / area; m.sim = un ? ig / un : 0;
  m.cx = ch ? (sx / ch + 0.5) / GX : 0.5; m.cy = ch ? (sy / ch + 0.5) / GY : 0.5; m.cima = ch ? cima / ch : 0.5; m.esq = ch ? esq / ch : 0.5; const mq = Math.max(...q4); m.canto = ch && mq / ch > 0.8 && m.vz > 0.6 ? q4.indexOf(mq) : -1; m.bg = D.bg; m.k = D.k; m.so = tot ? m.so / tot : 0; m.branco = !m.n && !m.bo;
  return m;
};

// ======================================================================
// A TINTA DECIDE: um quadro inteiro a partir de uma semente
// ======================================================================
const rng = s => { let h = (s >>> 0) || 1; h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = (h ^ (h >>> 14)) >>> 0; return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = s => { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; };
Z.rng = rng; Z.hash = hash;
const mao = (R, k, trem) => { // a mão: recolhe os traços e treme um pouco
  const t = [], tr = () => (R() - 0.5) * trem, o = { t, R, um: a => a[Math.floor(R() * a.length)], en: (a, b) => a + R() * (b - a) };
  o.li = (c, w, ...p) => { t.push({ c, w, p: p.map(v => v + tr()) }); return o; };
  o.fn = (c, w, f, a, b, n) => { const p = []; for (let i = 0; i <= n; i++) { const q = f(a + (b - a) * i / n); p.push(q[0] + tr() * 0.6, q[1] + tr() * 0.6); } t.push({ c, w, p }); return o; };
  o.ro = (c, w, x, y, a, b = a, n = 12, i0 = 0) => o.fn(c, w, q => [x + Math.cos(q) * a, y + Math.sin(q) * b], i0, i0 + Math.PI * 2 + 0.12, n);
  // enche entre duas alturas com um vaivém só: em cima f(x), embaixo g(x)
  o.enc = (c, w, x0, x1, f, g, passo) => { const p = [], s = passo || Z.LARG[k][w] * 0.8; let c2 = 0; for (let x = x0; x <= x1 + 0.1; x += s, c2 ^= 1) { const a = f(x), b = g(x); if (b - a < 1) continue; p.push(x, c2 ? b : a, x, c2 ? a : b); } if (p.length > 3) t.push({ c, w, p: p.map((v, i) => v + (i & 1 ? tr() : tr() * 0.5)) }); return o; };
  // e deitado, para céu, mar e chão
  o.dei = (c, w, x0, x1, y0, y1, passo) => { const p = [], s = passo || Z.LARG[k][w] * 0.8; let c2 = 0; for (let y = y0; y <= y1 + 0.1; y += s, c2 ^= 1) p.push(c2 ? x1 : x0, y, c2 ? x0 : x1, y + s * 0.2); if (p.length > 3) t.push({ c, w, p: p.map(v => v + tr()) }); return o; };
  o.bo = (c, w, x, y, r) => { const g = Z.LARG[k][w]; if (r <= g / 2) { t.push({ c, w, p: [x, y] }); return o; } const p = [], n = Math.max(1, (r - g / 2) / (g * 0.72)), v = Math.ceil(n * 9); for (let i = 0; i <= v; i++) { const q = i / 9 * Math.PI * 2, ra = (r - g / 2) * i / v; p.push(x + Math.cos(q) * ra, y + Math.sin(q) * ra); } for (let i = 1; i <= 9; i++) { const q = (v + i) / 9 * Math.PI * 2; p.push(x + Math.cos(q) * (r - g / 2), y + Math.sin(q) * (r - g / 2)); } t.push({ c, w, p: p.map(z => z + tr() * 0.5) }); return o; };
  o.pi = (c, w, x, y) => { t.push({ c, w, p: [x + tr(), y + tr()] }); return o; };
  return o;
};
const CEU = [[10, 11, 3], [8, 6, 3], [4, 10, 11], [7, 8, 6], [6, 3, 11], [13, 10, 11], [1, 7, 4]];
const TINTA = {
  mar: (m) => { const c = m.um(CEU), y = m.en(130, 185), no = c[0] === 1 || c[0] === 7, sx = m.en(60, 196), a = m.um([4, 14, 4]), b = a === 14 ? 5 : 10; m.dei(c[0], 3, 6, 250, 14, y * 0.42).dei(c[1], 3, 6, 250, y * 0.42 + 18, y - 26).bo(no ? 11 : c[0] === 6 ? 2 : c[2] === c[1] ? 3 : 3, 2, sx, y - m.en(22, 70), m.en(15, 24)).dei(a, 3, 4, 252, y + 16, 310); for (let i = 0; i < 9; i++) { const q = y + 18 + i * m.en(13, 16), l = m.en(16, 44), x = sx + (m.R() - 0.5) * (30 + i * 12); m.li(i % 3 ? b : 3, i > 5 ? 1 : 0, x - l, q, x, q - 2, x + l, q); } const bx = m.en(50, 200), k = m.en(0.8, 1.5), by = y + m.en(24, 60); m.li(9, 2, bx - 26 * k, by, bx - 14 * k, by + 9 * k, bx + 14 * k, by + 9 * k, bx + 27 * k, by).li(1, 0, bx, by - 4, bx, by - 62 * k).enc(m.um([11, 2, 6]), 1, bx + 4, bx + 26 * k, x => by - 58 * k + (x - bx) * 1.9, () => by - 8); },
  serra: (m) => { const c = m.um(CEU), cs = m.um([[13, 7, 14], [10, 4, 14], [8, 7, 15], [12, 6, 9], [5, 14, 1]]); m.dei(c[1], 3, 6, 250, 14, 150).bo(m.um([3, 11, 2]), 2, m.en(50, 206), m.en(44, 84), m.en(14, 26)); cs.forEach((k, i) => { const b = 128 + i * 56, a = m.en(26, 44), f = m.en(0.016, 0.034), h = m.en(0, 6); m.enc(k, 3, 6, 252, x => b - Math.abs(Math.sin(x * f + h)) * a - Math.sin(x * f * 2.7 + h) * 7, () => Math.min(312, b + 66), 27); }); for (let i = 0, n = m.en(3, 9) | 0; i < n; i++) { const x = m.en(14, 242), y = m.en(262, 306), k = m.en(0.7, 1.4); m.li(9, 1, x, y, x, y - 14 * k).li(i % 4 ? 14 : 5, 2, x - 7 * k, y - 16 * k, x, y - 34 * k, x + 7 * k, y - 16 * k); } },
  vaso: (m) => { const fu = m.um([15, 14, 4, 12, 7]), v = m.um([10, 6, 11, 2, 13].filter(x => x !== fu)), y = m.en(222, 246), fl = m.um([[2, 6, 3], [8, 11, 7], [3, 11, 6], [11, 10, 3], [2, 8, 11]]), n = 5 + (m.R() * 4 | 0); m.bg = fu; m.dei(m.um([9, 12, 1].filter(x => x !== fu)), 3, 4, 252, y + 12, 312); const P = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * m.en(2, 2.6), l = m.en(78, 138), x = 128 + Math.cos(a) * l * 0.95, q = y - 58 + Math.sin(a) * l; P.push([x, q]); m.li(i % 2 && fu !== 14 ? 14 : 5, 1, 128 + (x - 128) * 0.12, y - 40, 128 + (x - 128) * 0.55, q + (y - 40 - q) * 0.42, x, q); } for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, x = 128 + s * m.en(12, 40), q = y - m.en(66, 96); m.li(5, 2, x, q, x + s * 16, q - 9); } P.forEach(([x, q], i) => { const c = fl[i % 3], r = m.en(9, 14); for (let k = 0; k < 5; k++) m.pi(c === fu ? 11 : c, 2, x + Math.cos(k * 1.257 + i) * r, q + Math.sin(k * 1.257 + i) * r); m.pi(c === 3 ? 9 : 3, 1, x, q); }); m.enc(v, 2, 104, 154, x => y - 46 + Math.abs(x - 128) * 0.1, x => y + 26 - Math.pow(Math.abs(x - 128) / 26, 3) * 26).li(1, 0, 102, y - 48, 128, y - 45, 154, y - 48); },
  gato: (m) => { const fu = m.um([6, 10, 8, 5, 3, 15]), c = m.um([1, 13, 9, 11, 6].filter(x => x !== fu)), o = c === 3 || c === 11 ? 5 : 3, x = m.en(108, 148), k = m.en(0.92, 1.12); m.bg = fu; m.dei(m.um([15, 14, 4, 12].filter(q => q !== fu)), 3, 4, 252, 278, 314); m.fn(c, 2, t => [x + 52 * k + Math.sin(t * 1.4) * 22, 262 - t * 26], 0, 4.4, 12); m.enc(c, 3, x - 40 * k, x + 42 * k, q => 176 - Math.sqrt(Math.max(0, 1 - Math.pow((q - x) / (50 * k), 2))) * 40, () => 268).bo(c, 2, x, 118, 40 * k); m.li(c, 2, x - 30 * k, 104, x - 33 * k, 70, x - 12 * k, 86).li(c, 2, x + 30 * k, 104, x + 33 * k, 70, x + 12 * k, 86); const cl = c === 1 || c === 9 ? 11 : 1; m.bo(o, 1, x - 15, 114, 8).bo(o, 1, x + 15, 114, 8).li(1, 0, x - 15, 109, x - 15, 119).li(1, 0, x + 15, 109, x + 15, 119).li(8, 1, x - 2, 128, x + 2, 128).li(cl, 0, x, 131, x - 7, 137, x - 12, 134).li(cl, 0, x, 131, x + 7, 137, x + 12, 134); for (const s of [-1, 1]) for (const q of [-4, 3, 10]) m.li(cl, 0, x + s * 20, 128 + q * 0.4, x + s * 54, 124 + q); },
  cidade: (m) => { const no = m.R() < 0.65; m.bg = no ? 1 : m.um([10, 6, 8]); if (no) { m.dei(7, 3, 6, 250, 120, 190); for (let i = 0; i < 16; i++) m.pi(11, 0, m.en(8, 248), m.en(8, 104)); } m.bo(no ? 11 : 3, 2, m.en(40, 216), m.en(38, 70), 18); let x = 2; const cs = no ? [4, 13, 15, 14, 7] : [13, 15, 4, 9, 14]; let i = 0; while (x < 250) { const l = m.en(30, 52), a = m.en(96, 214), c = cs[i++ % 5], X = x; m.enc(c, 3, x + 14, Math.min(252, x + l - 6), () => a + 18, () => 312, 24); const jc = 3; for (let q = a + 18; q < 270; q += 20) { const p = []; for (let z = X + 8; z < Math.min(250, X + l - 6); z += 12) if (m.R() < 0.62) p.push(z); for (const z of p) m.pi(jc, 0, z, q); } x += l; } m.li(12, 1, 0, 306, 128, 304, 256, 306); for (let k = 0; k < 4; k++) m.pi(k % 2 ? 2 : 3, 1, m.en(12, 244), 298); },
  retrato: (m) => { const fu = m.um([4, 14, 6, 15, 10, 3]), pe = m.um([12, 9, 12, 9, 8]), ca = m.um([1, 9, 2, 13, 6].filter(x => x !== pe && x !== fu)), ro = m.um([2, 5, 7, 11, 3].filter(x => x !== fu)), x = m.en(118, 138); m.bg = fu; m.enc(ro, 3, x - 74, x + 76, q => 250 + Math.pow(Math.abs(q - x) / 74, 2) * 34, () => 314).li(pe, 3, x, 224, x, 256); m.enc(pe, 3, x - 32, x + 34, q => 150 - Math.sqrt(Math.max(0, 1 - Math.pow((q - x) / 48, 2))) * 58, q => 150 + Math.sqrt(Math.max(0, 1 - Math.pow((q - x) / 50, 2))) * 66, 22); m.fn(ca, 3, t => [x + Math.cos(t) * 50, 136 + Math.sin(t) * 62], Math.PI * 1.02, Math.PI * 1.98, 9); if (m.R() < 0.5) m.li(ca, 3, x - 52, 130, x - 58, 200).li(ca, 3, x + 52, 130, x + 57, 196); const d = m.en(-5, 5); m.li(11, 2, x - 21, 146, x - 13, 146).li(11, 2, x + 13, 146 + d, x + 21, 146 + d).pi(1, 1, x - 16, 146).pi(1, 1, x + 18, 146 + d).li(ca, 1, x - 28, 131, x - 9, 128 + d / 2).li(ca, 1, x + 9, 129, x + 28, 131 + d).li(1, 0, x + 1, 148, x - 7, 174, x + 3, 176).li(2, 1, x - 13, 192, x, 195 + d, x + 14, 190); if (m.R() < 0.4) m.ro(1, 0, x - 17, 146, 15).ro(1, 0, x + 17, 146 + d, 15).li(1, 0, x - 2, 145, x + 2, 145); },
  faixas: (m) => { const p = m.um([[2, 15, 6], [4, 1, 10], [3, 6, 2], [14, 5, 3], [15, 1, 2], [8, 6, 12], [7, 4, 8]]); m.bg = p[1]; let y = 26; p.concat(m.R() < 0.4 ? [11] : []).forEach((c, i, L) => { const h = i === L.length - 1 ? 296 - y : m.en(50, 104); if (h < 24) return; if (c !== p[1]) m.dei(c, 3, 32, 226, y + 12, y + h - 10, 21); y += h + 4; }); },
  rodas: (m) => { m.bg = m.um([0, 12, 11, 0]); const cs = [2, 4, 3, 1, 5, 6, 7, 15]; const X = m.en(84, 172), Y = m.en(96, 176); [58, 42, 26, 12].forEach((r, i) => m.bo(cs[(i * 3 + (X | 0)) % 8], 2, X, Y, r)); for (let i = 0; i < 6; i++) m.ro(cs[(i + 2) % 8], i % 2 ? 1 : 2, m.en(26, 230), m.en(26, 294), m.en(9, 26)); for (let i = 0; i < 5; i++) { const a = m.en(0, 3), x = m.en(40, 216), y = m.en(60, 270), l = m.en(40, 110); m.li(1, i % 2 ? 1 : 0, x - Math.cos(a) * l, y - Math.sin(a) * l, x + Math.cos(a) * l, y + Math.sin(a) * l); } for (let i = 0; i < 8; i++) m.pi(cs[i], 1 + (i % 2), m.en(14, 242), m.en(14, 306)); },
  casa: (m) => { const c = m.um(CEU.slice(0, 6)), y = m.en(196, 218), x = m.en(78, 126), pa = m.um([11, 8, 3, 10, 12].filter(q => q !== c[0] && q !== c[1])); m.dei(c[0], 3, 6, 250, 14, y * 0.5).dei(c[1], 3, 6, 250, y * 0.5 + 18, y - 10).dei(m.um([5, 14, 12]), 3, 4, 252, y + 12, 314); m.enc(pa, 2, x, x + 82, () => y - 48, () => y + 26).li(m.um([2, 15, 9]), 2, x - 16, y - 48, x + 41, y - 98, x + 98, y - 48, x - 8, y - 50).li(2, 2, x + 14, y - 62, x + 66, y - 62).li(2, 2, x + 32, y - 78, x + 50, y - 78); m.li(9, 2, x + 24, y + 22, x + 24, y - 8).bo(4, 2, x + 60, y - 14, 10).li(11, 0, x + 60, y - 24, x + 60, y - 4).li(11, 0, x + 50, y - 14, x + 70, y - 14); const a = x > 100 ? m.en(20, 40) : m.en(214, 236); m.li(9, 2, a, y + 24, a, y - 40); for (let i = 0; i < 7; i++) m.pi(i % 3 ? 14 : 5, 3, a + m.en(-24, 24), y - 62 + m.en(-30, 20)); m.li(12, 2, x + 24, y + 34, x + 10, y + 60, x + 44, y + 92); for (let i = 0; i < 7; i++) m.pi(m.um([2, 3, 8, 11]), 1, m.en(10, 246), y + m.en(46, 92)); },
  mesa: (m) => { const fu = m.um([14, 15, 4, 13, 7]), y = m.en(196, 214), x = m.en(84, 110), cx = m.um([11, 10, 2, 3].filter(q => q !== fu)); m.bg = fu; m.dei(m.um([9, 12, 6].filter(q => q !== fu)), 3, 4, 252, y + 12, 312); m.enc(cx, 2, x - 34, x + 34, () => y - 50, q => y + 26 - Math.pow(Math.abs(q - x) / 35, 4) * 22).fn(cx, 1, t => [x + 38 + Math.sin(t) * 20, y - 38 + t * 14], 0, 3.1, 8).li(9, 1, x - 28, y - 50, x + 28, y - 50); for (let i = 0; i < 3; i++) m.fn(13 === fu ? 11 : 13, 0, t => [x - 18 + i * 18 + Math.sin(t * 2) * 6, y - 64 - t * 14], 0, 3.6, 9); const fr = [[2, 5], [6, 14], [3, 9], [5, 9]]; for (let i = 0; i < 3; i++) { const f = fr[(i + (x | 0)) % 4], X = 164 + i * 27, q = y + 14 + (i % 2) * 20; m.bo(f[0], 2, X, q, 19).li(f[1], 1, X, q - 18, X + 4, q - 28); } },
  arvore: (m) => { const c = m.um([[10, 5, 14], [6, 2, 15], [8, 11, 8], [12, 6, 2], [1, 13, 11]]), x = m.en(112, 144), y = m.en(262, 280); m.bg = c[0]; m.dei(c[2], 3, 4, 252, y + 14, 314).li(9, 3, x, y, x + m.en(-6, 6), 206, x, 160); for (const s of [-1, 1, -1, 1, 1]) { const a = m.en(150, 214), l = m.en(40, 74); m.li(9, 2, x, a, x + s * l * 0.5, a - l * 0.62, x + s * l, a - l * 0.9); } for (let i = 0; i < 44; i++) { const a = m.R() * 6.28, r = Math.sqrt(m.R()) * 88; m.pi(i % 4 ? c[1] : c[2], i % 3 ? 2 : 3, x + Math.cos(a) * r, 112 + Math.sin(a) * r * 0.82); } for (let i = 0; i < 8; i++) m.pi(c[1], 1, m.en(20, 236), y + m.en(6, 32)); },
  peixes: (m) => { m.bg = m.um([4, 14, 10]); for (let i = 0; i < 5; i++) { const y = 30 + i * 62; m.fn(m.bg === 10 ? 11 : m.bg === 4 ? 10 : 5, 0, t => [t, y + Math.sin(t / 22 + i) * 6], 8, 248, 20); } const n = 3 + (m.R() * 4 | 0); for (let i = 0; i < n; i++) { const y = 40 + i * (250 / n) + m.en(0, 14), x = m.en(74, 182), s = m.R() < 0.5 || i === 1 ? 1 : -1, k = m.en(0.7, 1.3), c = m.um([6, 3, 2, 8, 11, 6]); m.enc(c, 2, x - 34 * k, x + 34 * k, q => y - Math.sqrt(Math.max(0, 1 - Math.pow((q - x) / (42 * k), 2))) * 19 * k, q => y + Math.sqrt(Math.max(0, 1 - Math.pow((q - x) / (42 * k), 2))) * 19 * k, 12).li(c, 2, x - s * 36 * k, y, x - s * 58 * k, y - 15 * k, x - s * 55 * k, y + 15 * k, x - s * 38 * k, y).pi(1, 1, x + s * 24 * k, y - 4).li(1, 0, x + s * 10 * k, y - 11 * k, x + s * 7 * k, y, x + s * 10 * k, y + 10 * k); for (let b = 0; b < 2; b++) m.ro(11, 0, x + s * (54 + b * 9) * k, y - 10 - b * 13, 3.6, 3.6, 7); } },
  capivara: (m) => { const y = m.en(206, 226), c = m.um(CEU.slice(0, 5)), x = m.en(116, 134); m.dei(c[0], 3, 6, 250, 14, 76).dei(c[1], 3, 6, 250, 96, y - 34).dei(5, 3, 4, 252, y + 4, 252).dei(m.um([4, 10]), 3, 4, 252, 276, 312); m.enc(9, 3, x - 60, x + 40, q => y - 56 - Math.sqrt(Math.max(0, 1 - Math.pow((q - x + 10) / 70, 2))) * 32, () => y - 2).enc(9, 3, x + 44, x + 84, q => y - 112 + (q - x - 44) * 0.42, q => y - 48 - (q - x - 44) * 0.22, 20); for (const q of [-56, -34, 18, 38]) m.li(9, 2, x + q, y - 4, x + q, y + 24); m.li(9, 2, x + 36, y - 116, x + 34, y - 126).pi(1, 1, x + 60, y - 92).li(1, 1, x + 94, y - 78, x + 96, y - 72).li(1, 0, x + 74, y - 62, x + 94, y - 60); m.bo(6, 2, x + 50, y - 134, 11).li(5, 1, x + 50, y - 146, x + 55, y - 151); if (m.R() < 0.6) m.bo(3, 1, x - 26, y - 106, 8).li(6, 0, x - 18, y - 107, x - 12, y - 105); }
};
Z.TINTAS = Object.keys(TINTA);
// criança com cinco gizes. fam: [{ a: idade, g }], o primeiro é quem desenha · pet: tem bicho em casa
const gente = (m, x, y, h, c, g) => { const r = h * 0.17, p = y - h + r; m.ro(1, 1, x, p, r, r * 1.05, 11).pi(1, 0, x - r * 0.36, p - r * 0.1).pi(1, 0, x + r * 0.38, p - r * 0.14).fn(2, 0, t => [x + Math.cos(t) * r * 0.5, p + r * 0.16 + Math.sin(t) * r * 0.38], 0.3, 2.9, 5); if (g === 'f') m.li(3, 1, x - r, p - r * 0.4, x - r * 1.2, p + r * 1.3).li(3, 1, x + r, p - r * 0.4, x + r * 1.25, p + r * 1.2).li(c, 1, x, p + r, x - h * 0.19, y - h * 0.26, x + h * 0.19, y - h * 0.26, x, p + r); else m.li(1, 0, x - r * 0.7, p - r * 0.8, x - r * 0.4, p - r * 1.35, x, p - r, x + r * 0.4, p - r * 1.4, x + r * 0.7, p - r * 0.7).enc(c, 1, x - h * 0.1, x + h * 0.11, () => p + r + 2, () => y - h * 0.28, 6); m.li(1, 1, x - h * 0.27, y - h * 0.5, x, y - h * 0.55, x + h * 0.28, y - h * 0.52).li(1, 1, x - h * 0.07, y - h * 0.26, x - h * 0.1, y, x - h * 0.17, y).li(1, 1, x + h * 0.07, y - h * 0.26, x + h * 0.09, y, x + h * 0.17, y); };
const solK = m => { const x = m.um([26, 226]), y = 28; m.bo(3, 1, x, y, 17); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; m.li(3, 1, x + Math.cos(a) * 25, y + Math.sin(a) * 25, x + Math.cos(a) * 38, y + Math.sin(a) * 38); } };
const chaoK = (m, y) => { const p = []; for (let x = 4; x <= 252; x += 9) p.push(x, y, x + 4, y - m.en(7, 13)); m.li(5, 1, ...p); };
const GIZ = {
  familia: (m, o) => { solK(m); chaoK(m, 292); const F = (o.fam && o.fam.length ? o.fam : [{ a: 5, g: 'm' }, { a: 30, g: 'f' }]).slice(0, 6), n = F.length + (o.pet ? 1 : 0), cs = [2, 4, 5, 2, 4, 3]; F.forEach((p, i) => gente(m, 256 * (i + 0.6) / (n + 0.2), 278 + m.en(-4, 6), Math.min(150, (p.a > 14 ? 142 : 74 + p.a * 3) * (n > 4 ? 0.82 : 1)), cs[i], p.g)); if (o.pet) { const x = 256 * (n - 0.42) / (n + 0.2); m.li(1, 1, x - 22, 262, x + 14, 262, x + 14, 246, x + 26, 248, x + 24, 260).li(1, 1, x - 16, 263, x - 17, 280).li(1, 1, x + 10, 263, x + 10, 280).li(1, 1, x - 22, 260, x - 30, 246).pi(1, 1, x + 19, 252); } if (m.R() < 0.5) m.fn(4, 1, t => [m.en(0, 1) + 100 + t * 14 + Math.sin(t * 2) * 3, 44 + Math.abs(Math.sin(t * 1.6)) * -14], 0, 5, 12); },
  casa: (m) => { solK(m); chaoK(m, 288); const x = m.en(56, 92); m.li(1, 1, x, 274, x, 166, x + 104, 164, x + 106, 276, x, 274).li(2, 1, x - 16, 168, x + 52, 104, x + 122, 166, x - 14, 168).li(2, 1, x + 78, 122, x + 78, 92, x + 94, 92, x + 94, 140); m.fn(1, 1, t => [x + 88 + Math.sin(t) * (8 + t * 2), 84 - t * 11], 0, 5.4, 18).li(4, 1, x + 40, 274, x + 40, 224, x + 64, 224, x + 64, 275).pi(3, 1, x + 58, 250); for (const q of [12, 74]) m.li(4, 1, x + q, 186, x + q + 20, 186, x + q + 20, 206, x + q, 206, x + q, 186).li(4, 0, x + q + 10, 186, x + q + 10, 206); const f = x > 74 ? 26 : 226; m.li(5, 1, f, 284, f, 238).bo(2, 1, f, 228, 6); for (let i = 0; i < 5; i++) m.ro(2, 0, f + Math.cos(i * 1.26) * 11, 228 + Math.sin(i * 1.26) * 11, 5, 5, 7); if (m.R() < 0.7) gente(m, x > 74 ? 30 : 210, 200, 0.1 + 58, 4, 'f'); },
  bicho: (m) => { solK(m); chaoK(m, 294); const c = m.um([2, 4, 1, 3]), y = 200, gi = m.R() < 0.4, x = 104; m.enc(c, 1, x - 58, x + 58, q => y - Math.sqrt(Math.max(0, 1 - Math.pow((q - x) / 64, 2))) * 40, q => y + Math.sqrt(Math.max(0, 1 - Math.pow((q - x) / 64, 2))) * 38, 6.5); for (const q of [-42, -20, 18, 40]) m.li(1, 1, x + q, y + 32, x + q + m.en(-3, 3), 284); const hx = x + (gi ? 84 : 78), hy = gi ? 84 : 158; if (gi) m.li(c, 2, x + 50, y - 16, hx - 4, hy + 14); m.ro(1, 1, hx, hy, 27, 23, 13).pi(1, 1, hx + 8, hy - 5).pi(1, 1, hx - 9, hy - 6).fn(2, 0, t => [hx + Math.cos(t) * 13, hy + 4 + Math.sin(t) * 9], 0.2, 2.9, 6).li(1, 1, hx - 18, hy - 18, hx - 22, hy - 38, hx - 6, hy - 23).li(1, 1, hx + 8, hy - 23, hx + 18, hy - 40, hx + 20, hy - 16); m.fn(1, 1, t => [x - 62 - t * 8, y - 6 - Math.sin(t * 1.5) * 16], 0, 4, 12); for (let i = 0; i < 5; i++) m.pi(gi ? 1 : 3, 2, x + m.en(-44, 40), y + m.en(-22, 22)); },
  crescer: (m) => { const t = m.R(); if (t < 0.5) { for (let i = 0; i < 9; i++) { const x = m.en(12, 244), y = m.en(12, 300); m.li(3, 0, x - 5, y, x + 5, y).li(3, 0, x, y - 6, x, y + 6); } m.li(1, 1, 98, 220, 98, 116, 128, 58, 158, 116, 158, 220, 98, 220).li(2, 1, 98, 176, 66, 228, 98, 220).li(2, 1, 158, 176, 192, 230, 158, 220).ro(4, 1, 128, 132, 19).pi(1, 0, 122, 129).pi(1, 0, 134, 129).fn(2, 0, q => [128 + Math.cos(q) * 8, 134 + Math.sin(q) * 6], 0.3, 2.9, 5); m.enc(3, 1, 106, 152, () => 226, x => 262 + Math.sin(x) * 22, 6).enc(2, 1, 114, 146, () => 228, x => 250 + Math.cos(x) * 12, 7).ro(5, 1, 212, 52, 26, 24, 13).li(4, 1, 194, 50, 232, 56); } else { solK(m); chaoK(m, 292); gente(m, 92, 280, 158, m.um([2, 4]), m.um(['m', 'f'])); m.li(3, 1, 62, 122, 92, 92, 122, 122); m.ro(1, 1, 186, 262, 18, 18, 11).li(1, 0, 172, 256, 200, 268).li(1, 0, 180, 246, 192, 279); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; m.li(3, 1, 196 + Math.cos(a) * 30, 116 + Math.sin(a) * 30, 196 + Math.cos(a + 0.63) * 12, 116 + Math.sin(a + 0.63) * 12, 196 + Math.cos(a + 1.257) * 30, 116 + Math.sin(a + 1.257) * 30); } } }
};
Z.TEMAS = Object.keys(GIZ);
// k: 'g' ou 't' · tipo: cena (senão a semente escolhe). Devolve { d, s: segundos, u: arrependimentos, tipo }
Z.pinta = (k, sem, tipo, o = {}) => {
  const R = rng(sem), G = k === 'g' ? GIZ : TINTA, ks = Object.keys(G), tp = G[tipo] ? tipo : ks[Math.floor(R() * ks.length)], m = mao(R, k, k === 'g' ? 3.6 : 2.6); R(); m.bg = 0; G[tp](m, o);
  return { d: Z.escreve(k, m.bg, m.t), s: Math.round(40 + R() * R() * 520), u: Math.floor(R() * R() * 12), tipo: tp };
};
// o falsificador: o mesmo quadro, com a mão firme. Alisa a linha, fecha o que ficou aberto e acerta a grossura
Z.melhora = d => {
  const D = Z.le(d), t = D.t.map(q => {
    let p = q.p.slice(); const n = p.length / 2; if (n < 3) return { c: q.c, w: q.w, p };
    const dn = [p[0], p[1]]; for (let i = 1; i < n; i++) { const a = p[i * 2 - 2], b = p[i * 2 - 1], x = p[i * 2], y = p[i * 2 + 1], l = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 7)); for (let j = 1; j <= l; j++) dn.push(a + (x - a) * j / l, b + (y - b) * j / l); }
    p = dn; const N = p.length / 2, L0 = Math.hypot(p[0] - p[N * 2 - 2], p[1] - p[N * 2 - 1]), fecha = L0 < 16 && N > 6;
    for (let v = 0; v < 7; v++) { const r = p.slice(); for (let i = fecha ? 0 : 1; i < N - (fecha ? 0 : 1); i++) { const a = (i - 1 + N) % N, b = (i + 1) % N; r[i * 2] = p[a * 2] * 0.25 + p[i * 2] * 0.5 + p[b * 2] * 0.25; r[i * 2 + 1] = p[a * 2 + 1] * 0.25 + p[i * 2 + 1] * 0.5 + p[b * 2 + 1] * 0.25; } p = r; }
    if (fecha) p.push(p[0], p[1]); return { c: q.c, w: q.w, p };
  });
  const lz = []; for (const q of t) if (q.c && q.w >= 2 && q.p.length > 6 && lz.length < 5) lz.push({ c: q.c === 11 ? 12 : 11, w: 0, p: q.p.slice(0, Math.max(6, (q.p.length / 6 | 0) * 2)).map((v, i) => v - (i & 1 ? 5 : 4)) });
  return Z.escreve(D.k, D.bg, t.concat(lz), 2200);
};
})();
