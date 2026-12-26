/* BoboLife — a casa por dentro, a montagem (3 de 5): junta cômodo, peças, objetos da história, bichos, bagunça e luz numa cena só.
   D.cena(d) devolve { svg, hits, fora }. hits = áreas de toque em unidades da cena (360 × 300); fora = o que não coube e foi para a caixa.
   d = { t tipo, par, parA, piso, pisoC, vista, hr hora (0 dia, 1 fim de tarde, 2 noite, 3 chuva), sd semente, tv, mad cor da madeira,
         pz { sofa, cama, tapete, cortina, luz, planta: [id, idade, estrago] }, quadro [ids], enfeite [ids], ob [{ id, k, o }], gel, pets, marcas, chin, bag, tm cores do time } */
'use strict';
(function () {
const B = window.B, D = B.sys.comodoDes, f0 = D.f, E = D.E, W = D.W, H = D.H;
const { n, rng, hash, mix, esc, cla, r, c, el, p, st, pol, g, op, tx, lg, rg, pat, clip, sombra } = f0;
const MADS = D.MADS = ['#a8713f', '#7a4a2a', '#c99a62', '#e9e2d4', '#5b3b2e', '#8f959e'];

// ---------- móveis fixos ----------
const prat = (x, y, w, m) => r(x, y, w, 2.6, m) + r(x, y, w, 0.9, cla(m, 0.4)) + r(x, y + 2.6, w, 2.4, '#23122e', 0, op(0.2));
const livros = (R, x, y, w, h) => { let s = '', q = x; const cs = ['#c9574f', '#2f6f86', '#e0b04e', '#5f8f6a', '#7a5a9a', '#d98a5a', '#3a4658', '#e9dcc3', '#a8304f']; while (q < x + w - 2.4) { const bw = 1.8 + R() * 2.2, bh = Math.min(h, h * (0.66 + R() * 0.34)); if (q + bw > x + w) break; const k = cs[Math.floor(R() * cs.length)]; s += r(q, y - bh, bw, bh, k) + r(q, y - bh + 1.6, bw, 0.7, cla(k, 0.5)); q += bw + 0.3; if (R() < 0.08) { s += g(q + 1.4, y, 1, r(-1.2, -h * 0.8, 2.4, h * 0.8, cs[Math.floor(R() * cs.length)]), 12); q += 6; } } return s; };
const tv = (x, y, w, h, tipo, liga, R) => { // canto inferior central
  const img = liga ? lg(x - w / 2, y - h, x + w / 2, y, [[0, '#8fd8f5'], [0.5, '#c9b3ff'], [1, '#ff9ec4']]) : lg(x - w / 2, y - h, x + w / 2, y, [[0, '#3f4a5c'], [0.5, '#232a38'], [1, '#161b26']]);
  if (tipo === 0) return r(x - w / 2, y - h, w, h, '#6b4a33', 3) + r(x - w / 2 + 2.4, y - h + 2.4, w * 0.68, h - 5, '#1b1f2a', 4) + r(x - w / 2 + 3.4, y - h + 3.4, w * 0.68 - 2, h - 7, img, 5) + c(x + w * 0.34, y - h * 0.72, 1.7, '#d9c7a0') + c(x + w * 0.34, y - h * 0.48, 1.7, '#d9c7a0') + st(`M${n(x + w * 0.28)} ${n(y - h * 0.26)}h${n(w * 0.13)}M${n(x + w * 0.28)} ${n(y - h * 0.18)}h${n(w * 0.13)}`, '#3f2a1c', 0.8) + st(`M${x - 2} ${n(y - h)}L${x - 9} ${n(y - h - 11)}M${x + 1} ${n(y - h)}L${x + 9} ${n(y - h - 12)}`, '#b9c0cc', 0.9) + r(x + 7.4, y - h - 13.6, 3.4, 3, '#d5dbe2');
  return r(x - 5, y - 1.4, 10, 1.4, '#16181d', 0.5) + r(x - 1, y - 4, 2, 3, '#16181d') + r(x - w / 2, y - h, w, h - 2.6, '#16181d', 1) + r(x - w / 2 + 1, y - h + 1, w - 2, h - 5, img, 0.6) + (liga ? '' : p(`M${n(x)} ${n(y - h + 1)}H${n(x + w * 0.24)}L${n(x - w * 0.1)} ${n(y - 4)}H${n(x - w * 0.34)}Z`, '#fff', op(0.09)));
};
// põe os objetos nas prateleiras; o que sobra de espaço vira livro
const enche = (lst, vaos, R, ctx, livre = 0.62) => {
  let s = ''; const fora = [];
  const cur = vaos.map(v => v.x0 + 2);
  lst.forEach(it => {
    const def = it.def, k = it.k1 || 1, w = def.w * k, h = def.h * k; let q = -1;
    for (let i = 0; i < vaos.length; i++) if (h <= vaos[i].h + 0.5 && cur[i] + w <= vaos[i].x1 + 0.6) { q = i; break; }
    if (q < 0) { fora.push(it); return; }
    it._v = q; it._w = w; cur[q] += w + 1.6;
  });
  vaos.forEach((v, i) => {
    const l = lst.filter(o => o._v === i && !fora.includes(o)), uso = l.reduce((a, o) => a + o._w, 0), sobra = v.x1 - v.x0 - uso; let x = v.x0;
    const bk = v.liv !== 0 && sobra > 9, lb = bk ? Math.min(sobra * livre, 30) : 0, gap = (sobra - lb) / (l.length + 1 + (bk ? 1 : 0)), dir = R() < 0.5;
    if (bk && dir) { s += livros(R, x + gap * 0.5, v.y, lb, Math.min(v.h - 3, 17)); x += lb + gap * 0.5; }
    l.forEach(o => { x += gap; const cx = x + o._w / 2; s += el(cx, v.y + 0.2, o._w * 0.44, 1.1, '#23122e', op(0.22)) + g(cx, v.y, o.k1 || 1, o.def.f(o.o || {}, R) + (o.o && o.o.qb ? cola(o.def.w, -o.def.h * 0.5) : '')); ctx.hit(o.id, cx - o._w / 2, v.y - o.def.h * (o.k1 || 1), o._w, o.def.h * (o.k1 || 1)); x += o._w; });
    if (bk && !dir) s += livros(R, x + gap, v.y, lb, Math.min(v.h - 3, 17));
  });
  return { s, fora };
};
// pendura quadros numa região: linhas centradas, com folga, levemente tortos
const galeria = (lst, x0, y0, x1, y1, R, ctx, max = 9) => {
  let s = ''; const fora = lst.slice(max), L1 = lst.slice(0, max), WW = x1 - x0, HH = y1 - y0, gp = 5;
  let k = 1, linhas = null;
  for (k = 1.12; k > 0.62; k -= 0.06) {
    const ord = L1.slice().sort((a, b) => b.def.h - a.def.h), ls = []; let ok = true;
    ord.forEach(it => { const w = it.def.w * k; let q = ls.find(l => l.w + gp + w <= WW); if (!q) { q = { w: -gp, h: 0, l: [] }; ls.push(q); } q.w += gp + w; q.h = Math.max(q.h, it.def.h * k); q.l.push(it); });
    const tot = ls.reduce((a, l) => a + l.h + gp, -gp); if (tot > HH || ls.some(l => l.w > WW + 0.1)) ok = false;
    if (ok) { linhas = ls; break; }
  }
  if (!linhas) { k = 0.64; if (L1.length > 1) { const u = L1.pop(); const z = galeria(L1, x0, y0, x1, y1, R, ctx, max); z.fora = [u].concat(z.fora, fora); return z; } linhas = L1.length ? [{ w: L1[0].def.w * k, h: L1[0].def.h * k, l: L1 }] : []; }
  if (linhas.length === 3) linhas = [linhas[1], linhas[0], linhas[2]];
  const tot = linhas.reduce((a, l) => a + l.h + gp, -gp); let y = y0 + (HH - tot) * (linhas.length === 1 ? 0.62 : 0.55);
  linhas.forEach((l, i) => {
    const o2 = l.l.slice(); for (let q = o2.length - 1; q > 0; q--) { const j = Math.floor(R() * (q + 1)); [o2[q], o2[j]] = [o2[j], o2[q]]; }
    let x = x0 + (WW - l.w) / 2 + (R() - 0.5) * Math.min(12, WW - l.w);
    o2.forEach(it => { const w = it.def.w * k, h = it.def.h * k, cy = y + l.h / 2 + (R() - 0.5) * Math.min(5, l.h - h + 2), torto = it.torto || (R() < 0.3 ? (R() - 0.5) * 5 : (R() - 0.5) * 1.2); s += g(x + w / 2, cy, k, it.def.f(it.o || {}, R) + (it.o && it.o.qb ? cola(it.def.w, 0) : ''), torto); ctx.hit(it.id, x, cy - h / 2, w, h); x += w + gp; });
    y += l.h + gp;
  });
  return { s, fora };
};
const cola = (w, y) => st(`M${n(-w * 0.3)} ${n(y - 5)}l3 4l-2 3l4 4`, '#fffaf0', 1.1) + g(-w * 0.12, y, 1, r(-4.6, -1.5, 9.2, 3, '#f3d28a', 0.6, op(0.92)) + r(-1.4, -1.5, 2.8, 3, '#e0b968', 0, op(0.7)), -34);
const estante = (x, w, h, fy, m, o, lst, R, ctx) => { // estante de sala com nicho para a TV
  const y0 = fy - h, d = esc(m, 0.42); let s = '';
  s += r(x + 3, fy - 2, w, 4, '#23122e', 2, op(0.25)) + r(x, y0, w, h, m, 1) + r(x + 2.4, y0 + 2.4, w - 4.8, h - 22, d);
  const nt = 38, base = 18, topo = h - nt - base - 2, np = topo > 50 ? 2 : 1, ph = (topo - 2) / np, vaos = [];
  s += r(x + 2.4, y0 + 2.4, w - 4.8, 5, '#23122e', 0, op(0.25));
  for (let i = 0; i < np; i++) { const y = y0 + 2 + ph * (i + 1); vaos.push({ x0: x + 3, x1: x + w - 3, y, h: ph - 3.4 }); }
  vaos.push({ x0: x + 1, x1: x + w - 1, y: y0, h: o.livreTopo || 26, liv: 0 });
  const yn = y0 + 2 + topo; // fundo do nicho
  s += tv(x + w / 2, yn + nt - 0.4, Math.min(w - 9, 50), 32, o.tv, o.liga, R);
  ctx.hit('tv', x + 4, yn + 4, w - 8, 32);
  s += r(x, yn + nt, w, base, m) + r(x, yn + nt, w, 1.2, cla(m, 0.4)); const pt = w > 50 ? 3 : 2; for (let i = 0; i < pt; i++) s += r(x + 2 + i * (w - 4) / pt + 0.6, yn + nt + 3, (w - 4) / pt - 1.2, base - 6, cla(m, 0.1), 0.6) + c(x + 2 + (i + 0.5) * (w - 4) / pt, yn + nt + base / 2, 1, '#e9d6a0');
  const q = enche(lst, vaos, R, ctx); vaos.slice(0, np).forEach(v => { s += prat(x + 2, v.y, w - 4, m); }); s += q.s;
  s += r(x, y0, 2.4, h, cla(m, 0.12)) + r(x + w - 2.4, y0, 2.4, h, cla(m, 0.3)) + r(x, y0, w, 2, cla(m, 0.35));
  return { s, fora: q.fora };
};
const suspensa = (lst, xs, m, R, ctx) => { // prateleiras soltas: xs = [[x, y, w, h]]
  const v = xs.map(a => ({ x0: a[0] + 1, x1: a[0] + a[2] - 1, y: a[1], h: a[3], liv: a[4] })); const q = enche(lst, v, R, ctx, 0.5);
  return { s: xs.map(a => prat(a[0], a[1], a[2], m) + st(`M${a[0] + 5} ${a[1] + 3}v4l-3 -3M${a[0] + a[2] - 5} ${a[1] + 3}v4l3 -3`, esc(m, 0.3), 1)).join('') + q.s, fora: q.fora };
};
const geladeira = (x, y, w, h, o, R, ctx) => { // base em (x centro, y)
  const k = o.cor || '#eef1f4', X = x - w / 2, Y = y - h; let s = r(X + 1.6, y - 2, w, 3.4, '#23122e', 1, op(0.25)) + r(X, Y, w, h, k, 2.4) + r(X, Y, w, h, lg(X, 0, X + w, 0, [[0, '#23122e', 0.2], [0.25, '#fff', 0.22], [0.8, '#fff', 0], [1, '#23122e', 0.12]]), 2.4) + r(X, Y + h * 0.3, w, 1.2, '#23122e', 0, op(0.28)) + r(X + w - 4.4, Y + h * 0.12, 1.6, h * 0.13, '#8a93a1', 0.8) + r(X + w - 4.4, Y + h * 0.36, 1.6, h * 0.2, '#8a93a1', 0.8);
  ctx.hit('gel', X, Y, w, h);
  const it = (o.gel || []).slice(0, 6), P = [[-0.16, 0.44, -5], [0.14, 0.61, 6], [-0.17, 0.74, 4], [0.1, 0.19, -4], [0.16, 0.4, 3], [-0.24, 0.13, 0]];
  it.forEach((a, i) => { const [px, py, ro] = P[i], cx = x + px * w, cy = Y + py * h; if (a.k === 'des') { s += (a.dz ? g(cx, cy, 1, B.sys.atelie.svg(a.dz, { x: -5.4, y: -6.7, w: 10.8, leve: 3 }), ro) : g(cx, cy, 0.86, D.crianca(a.v, rng(a.s || 9)), ro)) + c(cx, cy - 4.8, 1.3, ['#ff5a4e', '#ffc83d', '#4d7cfe'][i % 3]); } else if (a.k === 'ima') { s += g(cx, cy + 3, 0.5, (D.LUG[a.v] || D.LUG.torre)()); } else if (a.k === 'bol') s += g(cx, cy, 1, r(-3.6, -4.6, 7.2, 9, '#fffdf4') + st('M-2.4 -2.6h4.8M-2.4 -0.8h3M-2.4 1h4.4', '#8a93a1', 0.6) + r(-3.6, -4.6, 7.2, 1.4, '#d0312d'), ro) + c(cx, cy - 4, 1, '#3fbf6f'); if (a.id) ctx.hit(a.id, cx - 8, cy - 7, 16, 14); });
  if (o.apx) s += p(`M${x} ${Y + h * 0.56}q-9 -6 -5 -10q3 -2.6 5 1q2 -3.6 5 -1q4 4 -5 10Z`, '#ff4f93') + c(x - 4, Y + h * 0.18, 1, '#26232f') + c(x + 4, Y + h * 0.18, 1, '#26232f') + st(`M${x - 3} ${Y + h * 0.23}q3 2.4 6 0`, '#26232f', 0.8);
  s += g(x - 3, Y, 0.72, D.ping());
  return s;
};
D.ping = () => el(0, -6, 4, 6, '#1d1a26') + el(0.6, -5, 2.6, 4.4, '#fff') + c(0, -12.6, 3.2, '#1d1a26') + p('M2.4 -13.4L6 -12.4L2.4 -11.6Z', '#ff9d2e') + c(1, -13.4, 0.6, '#fff') + p('M-2.6 0h2.4M0.8 0h2.4', 'none', ' stroke="#ff9d2e" stroke-width="1.4"') + r(-3, -10, 6, 1.4, '#d0312d', 0.6);
const porta = (x0, x1, y0, fy, m, d, R, ctx) => { // vão para a cozinha
  let s = ''; const w = x1 - x0, a = clip(r(x0, y0, w, fy - y0 + 1, '#000')), az = d.sd % 3, tl = ['#f3f0e6', '#dcebe6', '#f4e6d0'][az];
  let q = r(x0, y0, w, fy - y0, tl) + st(Array.from({ length: 12 }, (_, i) => `M${x0} ${y0 + 8 + i * 11}H${x1}`).join('') + Array.from({ length: 5 }, (_, i) => `M${x0 + 4 + i * 10} ${y0}V${fy}`).join(''), esc(tl, 0.13), 0.6) + p(`M${x0} ${fy - 9}H${x1}V${fy + 1}H${x0}Z`, '#cdbfa8') + r(x0, y0, w, 26, lg(0, y0, 0, y0 + 26, [[0, '#23122e', 0.35], [1, '#23122e', 0]]));
  q += r(x0 + w - 8, fy - 46, 12, 40, '#c99a62') + r(x0 + w - 9, fy - 48, 13, 2.6, '#f4f1ea') + r(x0 + w - 7, fy - 74, 9, 12, '#c99a62');
  q += geladeira(x0 + w * 0.42, fy - 5, 28, 80, d, R, ctx);
  s += `<g${a}>${q}</g>` + r(x0, y0, w, fy - y0, lg(x0, 0, x1, 0, [[0, '#23122e', 0.26], [0.4, '#23122e', 0], [1, '#23122e', 0.05]]));
  const bt = d.bat || '#f7f1e4'; // batente
  s += r(x0 - 7, y0 - 7, w + 14, 7, bt) + r(x0 - 7, y0, 7, fy - y0 + 1, bt) + r(x1, y0, 8, fy - y0 + 1, bt) + r(x0 - 7, y0 - 7, w + 15, 1, '#fff', 0, op(0.6)) + r(x0 - 1, y0, 1, fy - y0, '#23122e', 0, op(0.24)) + r(x1, y0, 1, fy - y0, '#fff', 0, op(0.5)) + r(x1 + 7, y0 - 7, 1, fy - y0 + 7, '#23122e', 0, op(0.16));
  (d.marcas || []).forEach((k, i) => (k.h || []).forEach(cm => { const y = fy - cm * 0.69; if (y > y0 + 2) s += st(`M${x1 + 1} ${n(y)}h${i % 2 ? 4 : 5.6}`, k.c, 1.1); }));
  if ((d.marcas || []).length) ctx.hit('marcas', x1 - 3, fy - 110, 16, 100);
  return s;
};
const criado = (x, y, w, h, m) => r(x - w / 2 + 1.4, y - 2, w, 3.4, '#23122e', 1, op(0.24)) + r(x - w / 2, y - h, w, h, m, 1) + r(x - w / 2 - 1, y - h - 1, w + 2, 2.6, cla(m, 0.3), 0.6) + r(x - w / 2 + 2, y - h + 4, w - 4, h * 0.34, esc(m, 0.16), 0.6) + c(x, y - h + 4 + h * 0.17, 1, '#e9d6a0') + r(x - w / 2 + 2, y - h + 6 + h * 0.34, w - 4, h * 0.34, esc(m, 0.16), 0.6) + c(x, y - h + 6 + h * 0.51, 1, '#e9d6a0');
const mesinha = (x, y, w, m, R, d) => { // mesa de centro com a vida em cima
  let s = el(x, y + 1, w * 0.5, 5, '#23122e', op(0.24)); const t = y - 17;
  s += st(`M${x - w * 0.34} ${t}L${x - w * 0.38} ${y}M${x + w * 0.34} ${t}L${x + w * 0.38} ${y}M${x - w * 0.16} ${t + 2}V${y - 3}M${x + w * 0.16} ${t + 2}V${y - 3}`, esc(m, 0.2), 2.6) + el(x, t + 1.8, w * 0.5, 7, esc(m, 0.3)) + el(x, t, w * 0.5, 7, m) + el(x + w * 0.1, t - 1.2, w * 0.34, 4, cla(m, 0.3), op(0.5));
  const its = [() => r(-3, -6, 5.6, 6, '#fff', 1) + st('M2.6 -5q3 .4 0 3', '#fff', 1) + el(-0.2, -6, 2.8, 0.9, '#6b4226') + st('M-1.6 -8.4q1 -1.6 0 -3M1 -8.4q1 -1.6 0 -3', '#fff', 0.7, op(0.6)), () => g(0, 0, 1, r(-6, -1.8, 12, 2, '#26232f', 1) + c(-3, -1.2, 0.5, '#ff5a4e') + c(0, -1.2, 0.5, '#fff'), -8), () => p('M-7 -1L6 -2.4L8 0L-6 1.6Z', '#e2725b') + p('M-6 -2.6L5 -3.6L7 -1.4L-5 0Z', '#fff2df') + p('M-6 -2.6L5 -3.6L5.6 -2.6L-5.6 -1.6Z', '#4d7cfe'), () => el(0, -1, 7, 2.6, '#d9a25f') + [[-3, -2.6, '#ffc83d'], [2, -2.8, '#ff5a4e'], [0, -4.4, '#ff8a3d']].map(q => c(q[0], q[1], 2.2, q[2])).join(''), () => p('M-2.4 0L-3 -7H3L2.4 0Z', '#cfe9f5', op(0.7)) + p('M-2.2 0L-2.6 -4H2.6L2.2 0Z', '#e8b04a'), () => el(0, -1, 5, 1.8, '#fff') + p('M-3 -1.6Q0 -5 3 -1.6Z', '#e9c98a')];
  const q = Math.min(4, 2 + (d.bag || 0)), us = []; for (let i = 0; i < q; i++) { let k; do { k = Math.floor(R() * its.length); } while (us.includes(k)); us.push(k); s += g(x - w * 0.32 + (i + 0.5) * w * 0.64 / q, t + (i % 2 ? 2.4 : -1.4), 0.95, its[k]()); }
  return s;
};
const bagunca = (R, q, L) => { // meia, papel, lápis: a casa de quem mora nela
  const T = [(x, y) => g(x, y, 1, p('M-5 0Q-6 -3 -2 -3L4 -5L6 -2L0 1Q-4 2 -5 0Z', '#fff') + p('M4 -5L6 -2L4.6 -1.4L2.6 -4.4Z', '#4d7cfe')), (x, y) => g(x, y, 1, p('M-4 0L-2 -4L2 -3.4L4 -1L1 1Z', '#f7f3ea') + st('M-1 -3L1 0M2 -3L-1 0.4', '#cfc6b8', 0.6)), (x, y) => g(x, y, 1, st('M-6 0L5 -2', '#ffb627', 1.8) + st('M5 -2L7 -2.4', '#26232f', 1)), (x, y) => g(x, y, 1, p('M-7 1.4L-5.6 -2L6 -2.8L6.8 0.4Z', '#3a3643') + p('M-7 1.4L6.8 0.4V1.6L-7 2.6Z', '#1d1a24') + c(4.4, -1.4, 0.8, '#ff5a4e') + st('M-4 -0.2L2 -0.8', '#a9a4b5', 1, ' stroke-dasharray="0.8 1.4"')), (x, y) => g(x, y, 1, p('M-6 1L-4 -3L6 -2.4L5 1.6Z', '#8fb4d9') + p('M-6 1L-4 -3L0 -2.8L-1 1.2Z', '#fff', op(0.35)))];
  let s = ''; for (let i = 0; i < q; i++) s += T[Math.floor(R() * T.length)](40 + R() * 280, L.fy + 34 + R() * 58); return s;
};
const altSofa = id => ({ x3: 84, x1: 63, x2: 66, v3: 64, b3: 68, m2: 48, m3: 52, p3: 58 }[id] || 58);

// ======================================================================
// A CENA
// ======================================================================
D.cena = d => {
  D.inicio(); const R = rng(d.sd || 7), hits = [], fora = [];
  const ctx = { hit: (id, x, y, w, h) => { if (id != null) hits.push({ id, x: n(x), y: n(y), w: n(w), h: n(h) }); } };
  const t = d.t, L = D.LAY[{ salao: 'g', quiti: 'p', cela: 'p', bebe: 'p', crianca: 'p', teen: 'p', quartinho: 'p', asilo: 'p', sem: 'p' }[t] || 'm'], fy = L.fy, m = d.mad || MADS[0], pz = d.pz || {}, hr = d.hr || 0, noite = hr === 2;
  if (t === 'cabine') return cabine(d, R, hits, ctx, fora);
  const Z = q => (d.ob || []).filter(o => D.OB[o.k] && D.OB[o.k].z === q).map(o => ({ id: o.id, k: o.k, o: o.o, def: D.OB[o.k], torto: o.torto })), par = Z('p'), est = Z('e'), chao = Z('c');
  (d.quadro || []).forEach((q, i) => { if (D.QUA[q]) par.splice(Math.min(i * 3, par.length), 0, { id: 'q' + i, def: D.QUA[q], o: { eu: d.eu } }); });
  (d.enfeite || []).forEach((q, i) => { const e = D.ENF[q]; if (!e) return; const it = { id: 'e' + i, def: e, o: {} }; if (e.z === 'p') par.push(it); else if (e.z === 'e') est.splice(Math.min(1 + i * 2, est.length), 0, it); else chao.splice(Math.min(1, chao.length), 0, it); });
  const pc = k => pz[k] || ['d0', 0, ''], luz = D.LUZ[pc('luz')[0]] || D.LUZ.d0; let lu = null; // onde a luz acende
  let s = D.caixa(d, L, R);
  const jan = (x, y, w, h, o = {}) => { const e = Object.assign({ v: d.vista || 'cid', hr, R, mad: d.jan }, o); let q = D.janela(x, y, w, h, e); const co = D.COR[pc('cortina')[0]]; if (co && !o.sem) { q += co(x, y, w, h, R, pc('cortina')[1]); if (String(pc('cortina')[2]).includes('g')) q += st(`M${x + w - 2} ${y + h - 6}l-2 16M${x + w + 3} ${y + h - 10}l-1 20M${x + w + 7} ${y + h - 4}l1 16`, '#23122e', 0.9, op(0.35)); ctx.hit('cortina', x - 14, y - 8, 20, h + 22); ctx.hit('cortina', x + w - 6, y - 8, 20, h + 22); } ctx.hit('janela', x + 6, y, w - 12, h); return q; };
  const luzP = (xt, yt, xc, yc, xm, ym, k = 1) => { // teto, chão, mesa; devolve [atrás, na frente]
    const q = pc('luz'), hitL = (x, y) => ctx.hit('luz', x - 15, y - 16, 30, 34);
    if (luz.t === 't') { lu = [xt + luz.q[0] * k, yt + luz.q[1] * k]; hitL(lu[0], lu[1]); return g(xt, yt, k, luz.f()); }
    if (luz.t === 'c') { const e = q[0] === 'm1' ? -1 : 1; lu = [xc + luz.q[0] * k * e, yc + luz.q[1] * k]; hitL(lu[0], lu[1]); return sombra(xc, yc, 12, 3) + g(xc, yc, [k * e, k], luz.f()); }
    if (luz.t === 'p') { lu = [xt, yt + 44]; hitL(lu[0], lu[1]); return g(lu[0], lu[1], k, luz.f()); }
    lu = [xm + luz.q[0] * k, ym - 25 + luz.q[1] * k]; hitL(lu[0], lu[1]); return criado(xm, ym, 21, 25, m) + g(xm, ym - 25.6, k, luz.f());
  };
  const tap = o => { ctx.hit('tapete', o.cx - o.hw * 0.7, o.y1 - 24, o.hw * 1.4, 20); return D.tapete(pc('tapete')[0], L, Object.assign({ a: pc('tapete')[1], dm: pc('tapete')[2], time: d.tm }, o)); };
  const plt = (x, y, k) => { const q = pc('planta'); if (q[0] === 'v1' && !String(q[2]).includes('m')) { x = Math.min(x, W - L.bx - 16); y = L.cy + 104; k = 0.8; } const f = q[2] && String(q[2]).includes('m') ? D.PLA.morta : (D.PLA[q[0]] || D.PLA.d0), alt = q[0] === 'v1' && f !== D.PLA.morta; ctx.hit('planta', x - 18 * k, y - (alt ? 96 : 60) * k, 36 * k, (alt ? 90 : 60) * k); return (alt ? '' : sombra(x - 4, y, 17 * k, 3.6 * k)) + g(x, y, k, f(q[1])); };
  const sofa = (x, y, k) => { const q = pc('sofa'), f = D.SOF[q[0]] || D.SOF.d0; ctx.hit('sofa', x - 58 * k, y - 46 * k, 116 * k, 44 * k); return sombra(x - 5, y, 64 * k, 6, 0.26) + g(x, y, k, f(q[1]) + D.estrago(q[2], q[1], d.sd || 1)); };
  const nochao = (lst, slots) => { // objetos de chão nos lugares livres, do fundo para a frente
    const out = []; let sl = slots.slice(); lst.forEach(it => { const w = it.def.w, i = sl.findIndex(z => w <= z.w && it.def.h <= (z.h || 99)); if (i < 0) { fora.push(it.id); return; } const z = sl.splice(i, 1)[0]; out.push([z.y, () => { ctx.hit(it.id, z.x - w * z.k / 2, z.y - it.def.h * z.k, w * z.k, it.def.h * z.k); return g(z.x, z.y, z.f ? [-z.k, z.k] : z.k, it.def.f(it.o || {}, R)); }]); }); return out;
  };
  const camada = l => l.filter(Boolean).sort((a, b) => a[0] - b[0]).map(a => a[1]()).join('');
  const bichos = (pts) => (d.pets || []).slice(0, pts.length).map((b, i) => { const q = pts[i], f = D.BI[b.s]; if (!f) return null; return [q.y, () => { ctx.hit('pet' + (b.i ?? i), q.x - 15 * q.k, q.y - 27 * q.k, 30 * q.k, 28 * q.k); return g(q.x, q.y, [q.f ? -q.k : q.k, q.k], f({ c: b.c, pose: q.p })); }]; });
  const chin = (x, y, dx, max = 5) => (d.chin || []).slice(0, max).map((q, i) => D.chinelo(x + (i % 3) * dx, y + Math.floor(i / 3) * 11 + (i % 2) * 2, q.c, q.q || 1, q.t)).join('') + ((d.chin || []).length ? (ctx.hit('chinelos', x - 8, y - 10, dx * Math.min(3, d.chin.length) + 6, 26), '') : '');
  let sol = null; // [x0, x1, y0] da janela para o facho

  if (t === 'sala') {
    const sa = altSofa(pc('sofa')[0]), topo = L.cy + 12;
    s += jan(264, 54, 64, 78, { cols: 2, lin: d.vista === 'mar' ? 1 : 2 }); sol = [264, 328, 54, 132];
    s += porta(21, 59, 68, fy, m, d, R, ctx) + parede1(40, 44, 67.6, 144, hr);
    const eh = 116, q = estante(74, 58, eh, fy + 2, m, { tv: d.tv ?? 1, liga: noite, livreTopo: luz.t === 't' ? 20 : 30 }, est, R, ctx); s += q.s; q.fora.forEach(o => fora.push(o.id));
    const G1 = galeria(par, 139, topo + (luz.t === 'p' ? 55 : 0), 250, 206 - sa - 6, R, ctx, 9); s += G1.s; G1.fora.forEach(o => fora.push(o.id));
    if (d.giz) { s += rabisco(284, 186, d.giz); ctx.hit('rabisco', 262, 164, 44, 34); }
    s += luzP(luz.t === 'p' ? 194 : 103, luz.t === 'p' ? topo - 14 : L.cy + 3, 259, 206, 262, 208);
    s += tap({ cx: 192, y0: 222, y1: 284, hw: 92 });
    s += sofa(195, 208, 0.96);
    s += chin(30, 216, 13);
    const F = nochao(chao, [{ x: 268, y: 224, k: 0.95, w: 48 }, { x: 34, y: 284, k: 1.12, w: 34 }, { x: 98, y: 234, k: 0.92, w: 60 }, { x: 278, y: 284, k: 1.12, w: 60, h: 50 }, { x: 80, y: 290, k: 1.05, w: 50, h: 50 }]);
    s += camada(F.concat([[252, () => mesinha(196, 256, 60, m, R, d)], [262, () => plt(335, 268, 1.24)]], bichos([{ x: 172, y: 191, k: 0.86, p: 'dorme' }, { x: 132, y: 280, k: 1.12, p: null, f: 0 }, { x: 246, y: 268, k: 1, p: null, f: 1 }])));
  } else if (t === 'salao') {
    s += jan(280, 44, 62, 138, { cols: 2, lin: 4 }); sol = [280, 342, 44, 182];
    s += [6, 264].map(x => r(x - 5, L.cy + 4, 12, fy - L.cy - 4, cla(d.pilar || '#efe6d2', 0.2)) + r(x - 5, L.cy + 4, 3, fy - L.cy - 4, '#23122e', 0, op(0.14)) + r(x - 8, L.cy + 4, 18, 7, OURO2) + r(x - 8, fy - 8, 18, 8, cla(d.pilar || '#efe6d2', 0.3))).join('');
    const q = estante(20, 60, 128, fy + 2, d.mad || '#5b3b2e', { tv: 2, liga: noite, livreTopo: 26 }, est, R, ctx); s += q.s; q.fora.forEach(o => fora.push(o.id));
    s += lareira(124, fy + 2, noite || hr === 1, R); ctx.hit('lareira', 98, fy - 48, 52, 48);
    const maior = par.findIndex(o => ['retrato', 'faixa', 'casal', 'arte'].includes(o.k)), sob = maior >= 0 ? par.splice(maior, 1) : par.splice(0, 1);
    const G0 = galeria(sob, 98, 30, 150, 142, R, ctx, 1); s += G0.s;
    const sa = altSofa(pc('sofa')[0]) * 0.9, sa2 = L.cy + (luz.t === 't' ? 58 : 14), G1 = galeria(par, 158, sa2, 254, 216 - sa - 8, R, ctx, luz.t === 't' ? 6 : 9); s += G1.s; G1.fora.forEach(o => fora.push(o.id));
    s += luzP(206, L.cy + 3, 262, 216, 266, 218, 1.1);
    s += tap({ cx: 196, y0: 230, y1: 290, hw: 122 });
    s += sofa(208, 218, 0.9);
    s += chin(162, 228, 12, 3);
    const F = nochao(chao, [{ x: 40, y: 262, k: 1.12, w: 50 }, { x: 296, y: 234, k: 0.95, w: 60 }, { x: 92, y: 288, k: 1.1, w: 60, h: 60 }, { x: 286, y: 292, k: 1.14, w: 50, h: 50 }]);
    s += camada(F.concat([[258, () => mesinha(200, 264, 66, m, R, d)], [270, () => plt(334, 272, 1.36)]], bichos([{ x: 188, y: 201, k: 0.82, p: 'dorme' }, { x: 134, y: 284, k: 1.12, f: 0 }, { x: 256, y: 276, k: 1, f: 1 }])));
  } else if (t === 'quiti') {
    s += jan(258, 64, 56, 64, { cols: 2, lin: 1 }); sol = [258, 314, 64, 128];
    s += cozinha(34, fy, m, d, R, ctx);
    const q = suspensa(est, [[128, 126, 58, 24], [196, 112, 46, 24], [70, 104, 40, 22, 0]], m, R, ctx); s += q.s; q.fora.forEach(o => fora.push(o.id));
    const G1 = galeria(par, luz.t === 't' ? 132 : 126, L.cy + 10, 246, 86, R, ctx, 4); s += G1.s; G1.fora.forEach(o => fora.push(o.id));
    s += luzP(luz.t === 'p' ? 218 : 98, luz.t === 'p' ? 14 : L.cy + 3, 252, 206, 254, 208, 0.92);
    s += tap({ cx: 188, y0: 224, y1: 280, hw: 78 });
    s += sofa(186, 208, 0.92) + g(186, 208, 0.92, p('M20 -30Q34 -38 50 -31L53 -14Q40 -8 24 -13Z', cla('#8fb4d9', 0.1)) + p('M20 -30Q34 -38 50 -31L51 -25Q36 -30 22 -23Z', '#fff', op(0.5)));
    s += chin(48, 222, 12, 3);
    const F = nochao(chao, [{ x: 292, y: 226, k: 0.92, w: 34 }, { x: 66, y: 280, k: 1.1, w: 60, h: 72 }, { x: 284, y: 286, k: 1.08, w: 60, h: 56 }]);
    s += camada(F.concat([[250, () => mesinha(192, 254, 50, m, R, d)], [256, () => plt(324, 262, 1.1)]], bichos([{ x: 160, y: 191, k: 0.84, p: 'dorme' }, { x: 128, y: 276, k: 1.08 }])));
  } else if (t === 'bebe' || t === 'crianca' || t === 'teen' || t === 'quartinho') {
    const bb = t === 'bebe', kid = t === 'crianca';
    s += jan(256, 62, 60, 66, { cols: 2, lin: 2 }); sol = [256, 316, 62, 128];
    if (kid || bb) s += girafa(43, fy, d.alt || [], ctx);
    if (bb) {
      s += g(120, L.cy + 5, 1, st('M0 0V26M-24 30Q0 20 24 30', '#8a8f99', 1) + [[-24, 30], [-8, 27], [8, 27], [24, 30]].map(([x, y], i) => st(`M${x} ${y}v10`, '#8a8f99', 0.7) + g(x, y + 14, 0.9, [() => p('M0 -5l1.5 3.2l3.5 .3l-2.6 2.3l.8 3.5L0 2.4L-3.2 4.3l.8 -3.5L-5 -1.5l3.5 -.3Z', '#ffc83d'), () => el(0, 0, 6, 3, '#fff') + c(-2, -2, 2.6, '#fff') + c(2, -2, 3, '#fff'), () => p('M2 -5A5 5 0 1 0 5 2A4 4 0 1 1 2 -5Z', '#ffe08a'), () => p('M0 4Q-7 -1 -3 -4Q-1 -5 0 -2.6Q1 -5 3 -4Q7 -1 0 4Z', '#ff8aa0')][i]())).join(''));
      s += sombra(116, fy + 7, 46, 5) + g(118, fy + 7, 1.24, D.OB.berco.f({}));
    } else s += camaL(122, fy + 8, 1.04, d, pc, ctx, t === 'teen' || (d.bag || 0) > 1);
    const q = suspensa(est, kid ? [[70, 124, 62, 24, 0]] : bb ? [[66, 118, 46, 24, 0]] : [[66, 124, 56, 26, 0], [186, 104, 56, 26]], m, R, ctx); const s1 = q.s, resto = q.fora;
    const pend = luz.t === 't', G1 = galeria(par, kid || bb ? 140 : 62, L.cy + (pend && (kid || bb) ? 50 : 12), kid || bb ? 242 : pend ? 160 : 178, kid || bb ? 134 : 92, R, ctx, kid || bb ? 5 : 6); s += G1.s + s1; G1.fora.forEach(o => fora.push(o.id));
    if (t === 'teen' || t === 'quartinho') { s += escriv(214, fy + 5, m, d, R, noite, ctx, luz.t === 'm' ? luz : null); resto.forEach(o => fora.push(o.id)); if (luz.t === 'm') { lu = [234 + luz.q[0], fy - 41 + luz.q[1]]; ctx.hit('luz', lu[0] - 14, lu[1] - 14, 28, 32); } else s += luzP(luz.t === 'p' ? 212 : 192, luz.t === 'p' ? 20 : L.cy + 3, 250, fy + 4, 0, 0, 0.94); }
    else { const y = fy + 5, v = enche(resto, [{ x0: 194, x1: 248, y: y - 5, h: 21, liv: 0 }, { x0: 194, x1: 222, y: y - 32, h: 26, liv: 0 }], R, ctx); s += r(195, y - 2, 56, 4, '#23122e', 2, op(0.22)) + r(192, y - 32, 58, 32, m, 1) + r(194.4, y - 28, 53, 23, esc(m, 0.4)) + r(191, y - 33, 60, 2.6, cla(m, 0.35), 0.6) + v.s + caixinhas(196, y - 5, R, v.s ? 0 : 1); v.fora.forEach(o => fora.push(o.id)); if (luz.t === 'm') { lu = [238 + luz.q[0], y - 33 + luz.q[1]]; s += g(238, y - 33, 1, luz.f()); ctx.hit('luz', lu[0] - 14, lu[1] - 14, 28, 32); } else s += luzP(luz.t === 'p' ? 212 : 184, luz.t === 'p' ? 20 : L.cy + 3, 250, fy + 4, 0, 0, 0.94); }
    s += tap({ cx: 186, y0: 224, y1: 282, hw: 80 });
    s += chin(62, 224, 13, 1);
    const F = nochao(chao, [{ x: 286, y: 226, k: 0.95, w: 50 }, { x: 70, y: 280, k: 1.1, w: 60, h: 72 }, { x: 276, y: 284, k: 1.1, w: 60, h: 56 }, { x: 186, y: 266, k: 1, w: 46, h: 24 }]);
    s += camada(F.concat([[256, () => plt(324, 260, 1.04)]], bichos([{ x: 146, y: 180, k: 0.86, p: 'dorme' }, { x: 132, y: 276, k: 1.1 }])));
  } else if (t === 'asilo') {
    s += jan(252, 60, 64, 70, { cols: 2, lin: 1 }); sol = [252, 316, 60, 130];
    s += camaL(114, fy + 8, 1.02, Object.assign({}, d, { gr: 1, mad: '#d9c7a4' }), pc, ctx, false);
    const q = suspensa(est, [[62, 122, 66, 26, 0]], '#d9c7a4', R, ctx); s += q.s; q.fora.forEach(o => fora.push(o.id));
    const G1 = galeria(par, 60, L.cy + 10, luz.t === 't' ? 146 : 180, 90, R, ctx, 5); s += G1.s; G1.fora.forEach(o => fora.push(o.id));
    s += g(214, 74, 1, r(-19, -14, 38, 24, '#16181d', 1.6) + r(-17, -12, 34, 20, lg(0, -12, 0, 8, [[0, '#8fd8f5'], [1, '#ffc9d9']]), 0.8) + tx(0, 1, 'NOVELA', 5.4, '#26232f') + st('M0 -14V-30', '#5a5f66', 2)); ctx.hit('tv', 195, 60, 38, 24);
    s += g(154, 118, 1, r(-11, -14, 22, 28, '#23122e', 1, op(0.16)) + r(-12, -16, 22, 28, '#fffdf4', 1) + r(-12, -16, 22, 8, '#d0312d', 1) + tx(-1, -10, 'BINGO', 5, '#fff') + tx(-1, 1, 'QUINTA', 4.6, '#26232f') + tx(-1, 7.4, 'valendo pudim', 2.6, '#8a5a34')) + luzP(170, L.cy + 3, 246, 206, 198, 209, 0.95);
    s += g(205, 183, 0.8, p('M-3 0L-3.6 -9H3.6L3 0Z', '#cfe9f5', op(0.8)) + p('M-2.6 -1Q0 -6 2.6 -1Q0 -3 -2.6 -1Z', '#fff') + p('M-2.6 -2Q0 -7 2.6 -2', 'none', ' stroke="#ff9eb0" stroke-width="1"'));
    s += tap({ cx: 182, y0: 226, y1: 278, hw: 70 });
    s += poltrona(270, 226, pc('sofa'), d, ctx);
    s += chin(150, 226, 12, 1);
    const F = nochao(chao, [{ x: 66, y: 278, k: 1.1, w: 60 }, { x: 212, y: 280, k: 1.05, w: 50, h: 60 }]);
    s += camada(F.concat([[254, () => plt(326, 264, 1.06)]], bichos([{ x: 140, y: 181, k: 0.86, p: 'dorme' }, { x: 150, y: 276, k: 1.05 }])));
  } else if (t === 'cela') {
    s += jan(206, 46, 38, 30, { cols: 1, lin: 1, sem: 1, grade: 1, v: 'muro', mad: '#8a9089' }); sol = [206, 244, 46, 76];
    // riscos: um por ano de casa
    let q = ''; for (let i = 0; i < Math.min(60, d.riscos || 0); i++) { const gx = 256 + (Math.floor(i / 5) % 4) * 17, gy = 92 + Math.floor(i / 20) * 15, k = i % 5; q += k < 4 ? `M${gx + k * 3} ${gy}v9` : `M${gx - 2} ${gy + 7}l13 -5`; } if (q) { s += st(q, '#4a524d', 1); ctx.hit('riscos', 250, 84, 74, 50); }
    const G1 = galeria(par.slice(0, 5), 128, 86, 246, 160, R, ctx, 5); s += G1.s; par.slice(5).forEach(o => fora.push(o.id)); G1.fora.forEach(o => fora.push(o.id));
    const m2 = '#6f7a78'; // beliche
    s += sombra(80, fy + 9, 50, 5) + [34, 122].map(x => r(x - 2, 78, 5, fy - 70, m2, 1) + r(x - 2, 78, 1.4, fy - 70, '#fff', 0, op(0.25))).join('') + r(32, 116, 92, 5, m2) + r(33, 106, 90, 11, '#d9d3c4', 3) + r(32, fy - 20, 92, 5, m2) + r(33, fy - 31, 90, 12, '#e4dfd2', 3) + p(`M64 ${fy - 33}Q90 ${fy - 38} 122 ${fy - 32}V${fy - 14}Q100 ${fy - 10} 66 ${fy - 14}Z`, '#8a6f5a') + st(`M66 ${fy - 26}H121M66 ${fy - 21}H121`, '#a98a70', 1.4) + el(48, fy - 33, 11, 4, '#fbf7ee') + p('M60 104Q92 98 122 104V112H60Z', '#7f8f9a') + st(`M126 ${fy + 2}V84M134 ${fy + 2}V84M126 100H134M126 118H134M126 136H134M126 154H134M126 172H134`, m2, 2);
    ctx.hit('cama', 34, fy - 38, 88, 36);
    s += r(246, 166, 24, 5, '#e6ebe8', 2) + p('M248 171H268L264 182H252Z', '#cdd5d1') + st('M258 166V158H252', '#a5afab', 2) + r(286, 176, 26, 6, '#e6ebe8', 2) + p(`M288 182H310L306 ${fy + 6}H292Z`, '#cdd5d1') + r(288, 156, 22, 20, '#e6ebe8', 2); // pia e o resto
    const v = suspensa(est, [[140, 176, 48, 22, 0]], '#8a9089', R, ctx); s += v.s; v.fora.forEach(o => fora.push(o.id));
    s += g(180, L.cy + 3, 1, D.LUZ.bulbo.f()); lu = [180, L.cy + 29];
    const F = nochao(chao, [{ x: 176, y: 262, k: 1.1, w: 60 }, { x: 250, y: 268, k: 1.1, w: 60 }]);
    s += D.chinelo(140, 226, (d.chin && d.chin[0] && d.chin[0].c) || '#ff8a3d', 1) + camada(F.concat(bichos([{ x: 206, y: 262, k: 0.9 }])));
    s += [6, 28].map(x => r(x - 3, 0, 7, H, '#4a524f') + r(x - 3, 0, 2, H, '#8a9591')).join('') + [332, 354].map(x => r(x - 3, 0, 7, H, '#4a524f') + r(x - 3, 0, 2, H, '#8a9591')).join('') + r(0, 40, 32, 7, '#5a635f') + r(328, 40, 32, 7, '#5a635f') + r(0, 236, 32, 7, '#5a635f') + r(328, 236, 32, 7, '#5a635f');
  } else { // sem: favor, sofá dos outros, colchão no canto
    s += jan(254, 66, 54, 58, { cols: 2, lin: 2, sem: 1 }); sol = [254, 308, 66, 124];
    const G1 = galeria(par, 110, L.cy + 24, 236, 138, R, ctx, 4); s += G1.s; G1.fora.forEach(o => fora.push(o.id));
    s += g(180, L.cy + 3, 1, D.LUZ.bulbo.f()); lu = [180, L.cy + 29];
    s += p('M44 -3Z', '#000') + sombra(116, 222, 74, 6) + r(46, 204, 142, 16, '#e9e3d3', 5) + r(46, 214, 142, 6, '#23122e', 3, op(0.14)) + st('M56 209H180', '#c9bfa8', 0.9, ' stroke-dasharray="0.1 9"') + el(70, 201, 17, 6, '#fff') + p('M96 201Q132 194 184 202V216Q140 210 98 218Z', '#7f93a8') + st('M100 206Q140 200 182 207', '#9fb2c6', 1.4); ctx.hit('cama', 46, 194, 142, 28);
    s += g(228, 212, 1.05, D.OB.caixa.f({ t: 'COISAS' })) + g(232, 190, 0.86, D.OB.caixa.f({ t: 'MAIS' })) + g(206, 222, 0.9, D.OB.mala.f({}));
    const v = enche(est, [{ x0: 46, x1: 106, y: fy + 1, h: 24, liv: 0 }], R, ctx); s += v.s; v.fora.forEach(o => fora.push(o.id));
    s += chin(150, 236, 12, 2); s += tap({ cx: 180, y0: 238, y1: 280, hw: 60 });
    const F = nochao(chao, [{ x: 292, y: 232, k: 1, w: 60 }, { x: 70, y: 280, k: 1.1, w: 60 }]); s += camada(F.concat(bichos([{ x: 150, y: 206, k: 0.9, p: 'dorme' }, { x: 240, y: 272, k: 1.05 }])));
  }
  if (d.fant && hr === 2 && t !== 'cela' && t !== 'cabine') ctx.hit('fantasma', (d.fant === 2 ? 252 : 150) - 16, 128, 32, 52);
  if (d.bag) s += bagunca(R, d.bag, L);
  s += luzes(d, L, sol, lu, luz, noite, hr, t);
  return { svg: fecha(s), hits, fora };
};
const OURO2 = '#d9b45a';
const fecha = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="720" height="600">${D.defs()}${s}</svg>`;
const luzes = (d, L, sol, lu, luz, noite, hr, t) => {
  let s = ''; const cor = luz.k || '#ffd98a';
  if (sol && !noite && hr !== 3) { const [x0, x1, y0, y1] = sol, k = hr === 1 ? '#ffae5c' : '#fff0bf', dx = hr === 1 ? 128 : 84, yf0 = L.fy + 20, yf1 = L.fy + 62; s += pol([[x0 + 4, y0 + 6], [x1 - 4, y0 + 6], [x1 - dx + 22, yf0], [x1 - dx - 26, yf1], [x0 - dx - 40, yf1], [x0 - dx + 14, yf0]], lg(x1, y0, x0 - dx, yf1, [[0, k, 0.3], [0.7, k, 0.12], [1, k, 0]])) + pol([[x0 - dx + 14, yf0], [x1 - dx + 22, yf0], [x1 - dx - 26, yf1], [x0 - dx - 40, yf1]], k, op(hr === 1 ? 0.24 : 0.2)); }
  if (hr === 1) s += r(0, 0, W, H, '#ff8a4a', 0, op(0.09));
  if (hr === 3) s += r(0, 0, W, H, '#4a5a78', 0, op(0.16));
  if (noite) {
    const [x, y] = lu || [180, 60];
    s += r(0, 0, W, H, rg(x, y + 26, 250, [[0, '#0e1238', 0.02], [0.28, '#0e1238', 0.24], [0.62, '#0e1238', 0.56], [1, '#0b0e2e', 0.76]]));
    s += r(0, 0, W, H, rg(x, y, 150, [[0, cor, 0.5], [0.24, cor, 0.24], [0.7, cor, 0.06], [1, cor, 0]])) + c(x, y, 11, cor, op(0.34)) + c(x, y, 5, '#fff8e0', op(0.6));
    if (t === 'sala') s += r(60, 130, 90, 110, rg(103, 164, 56, [[0, '#a9c8ff', 0.42], [0.5, '#a9c8ff', 0.12], [1, '#a9c8ff', 0]]));
    if (t === 'salao') s += r(70, 130, 110, 130, rg(124, 196, 66, [[0, '#ff9d3a', 0.55], [0.5, '#ff7a2e', 0.18], [1, '#ff7a2e', 0]]));
    const P = D.PAR[d.par]; if (P && P.br) { const R = rng(5); let q = ''; for (let i = 0; i < 26; i++) { const x1 = L.bx + 8 + R() * (W - L.bx * 2 - 16), y1 = L.cy + 10 + R() * 110, z = 1.4 + R() * 1.4; q += `M${n(x1)} ${n(y1 - z * 1.8)}l${n(z * 0.5)} ${n(z * 1.3)}l${n(z * 1.3)} ${n(z * 0.5)}l${n(-z * 1.3)} ${n(z * 0.5)}l${n(-z * 0.5)} ${n(z * 1.3)}l${n(-z * 0.5)} ${n(-z * 1.3)}l${n(-z * 1.3)} ${n(-z * 0.5)}l${n(z * 1.3)} ${n(-z * 0.5)}Z`; } s += p(q, '#d9ff9a', op(0.8)); }
    if (d.fant) s += g(d.fant === 2 ? 252 : 150, 172, 1.1, p('M-13 6V-20Q-13 -38 0 -38T13 -20V6L8.6 1L4.4 6L0 1L-4.4 6L-8.6 1Z', '#eaf4ff', op(0.72)) + c(-4.6, -22, 2.4, '#26304f') + c(4.6, -22, 2.4, '#26304f') + el(0, -14, 2, 3, '#26304f') + c(-8, -16, 1.8, '#ffb3c9', op(0.7)) + c(8, -16, 1.8, '#ffb3c9', op(0.7)));
  }
  s += r(0, 0, W, H, rg(186, 140, 262, [[0, '#23122e', 0], [0.68, '#23122e', 0], [1, '#23122e', 0.3]]));
  return s;
};
const lareira = (x, y, aceso, R) => { let s = r(x - 27, y - 52, 54, 52, '#d9d0bf', 1) + r(x - 31, y - 58, 62, 7, '#efe8da', 1) + r(x - 31, y - 52, 62, 2, '#23122e', 0, op(0.2)) + p(`M${x - 17} ${y}V${y - 28}Q${x} ${y - 42} ${x + 17} ${y - 28}V${y}Z`, '#2b2028') + st(`M${x - 22} ${y - 6}V${y - 46}M${x + 22} ${y - 6}V${y - 46}`, '#c2b8a4', 2); s += st(`M${x - 11} ${y - 3}L${x + 9} ${y - 7}M${x + 11} ${y - 3}L${x - 9} ${y - 7}`, '#7a4f2c', 3.4); if (aceso) s += p(`M${x} ${y - 29}Q${x + 11} ${y - 17} ${x + 7} ${y - 7}Q${x} ${y - 3} ${x - 7} ${y - 7}Q${x - 11} ${y - 16} ${x - 4} ${y - 20}Q${x - 3} ${y - 16} ${x} ${y - 29}Z`, '#ff7a2e') + p(`M${x + 1} ${y - 20}Q${x + 6} ${y - 13} ${x + 3} ${y - 7}Q${x} ${y - 5} ${x - 3} ${y - 7}Q${x - 5} ${y - 13} ${x + 1} ${y - 20}Z`, '#ffd25c'); return s + g(x - 20, y - 58, 0.9, D.LUZ.v1.f()).slice(0, 0) + g(x + 19, y - 58, 0.8, D.OB.vela.f({})) + g(x - 19, y - 58, 0.8, D.OB.vela.f({})); };
const cozinha = (x, fy, m, d, R, ctx) => { // a quitinete e sua cozinha de meio metro
  let s = r(x, 96, 80, 66, pat(8, 8, r(0, 0, 8, 8, '#eef3f1') + st('M0 0H8M0 0V8', '#cfdad6', 0.7)));
  s += geladeira(x + 13, fy + 3, 26, 76, d, R, ctx);
  s += r(x + 27, fy - 38, 54, 40, cla(m, 0.12), 1) + r(x + 25, fy - 41, 58, 4, '#d9dde0', 1) + r(x + 25, fy - 37, 58, 1.4, '#23122e', 0, op(0.2)) + r(x + 29, fy - 34, 24, 34, '#f4f1ea', 1) + r(x + 32, fy - 24, 18, 18, '#2b2f36', 1.4) + r(x + 33.6, fy - 22, 14, 7, '#4a5160', 1) + [33, 38, 43, 48].map(q => c(x + q, fy - 30, 1.2, '#26232f')).join('') + r(x + 56, fy - 33, 11, 32, esc(m, 0.1), 0.6) + r(x + 68.6, fy - 33, 11, 32, esc(m, 0.1), 0.6) + c(x + 65.4, fy - 18, 0.9, '#e9d6a0') + c(x + 70.4, fy - 18, 0.9, '#e9d6a0');
  s += g(x + 36, fy - 41, 0.8, D.OB.panela.f({})) + g(x + 48, fy - 41, 0.8, D.OB.bule.f({})) + st(`M${x + 72} ${fy - 41}v-9q0 -3 -5 -3v3`, '#9aa3b0', 1.8) + g(x + 77, fy - 41, 0.8, p('M-3 0V-6Q0 -8 3 -6V0Z', '#ffe45c') + r(-1, -9, 2, 2.4, '#ff5a4e'));
  return s;
};
const escriv = (x, y, m, d, R, noite, ctx, lz) => { // escrivaninha com computador, x centro
  let s = r(x - 32, y - 2, 66, 4, '#23122e', 2, op(0.2)) + r(x - 33, y - 42, 66, 3.4, cla(m, 0.2), 0.6) + r(x - 33, y - 38.6, 66, 2, '#23122e', 0, op(0.2)) + r(x - 32, y - 38, 3.4, 38, m) + r(x + 12, y - 38, 20, 38, m, 0.6) + r(x + 14, y - 35, 16, 9, cla(m, 0.12), 0.6) + r(x + 14, y - 24.6, 16, 9, cla(m, 0.12), 0.6) + r(x + 14, y - 14, 16, 11, cla(m, 0.12), 0.6) + [-30.5, -20, -8.6].map(q => c(x + 22, y + q, 1, '#e9d6a0')).join('');
  s += r(x - 25, y - 65, 32, 20, '#16181d', 1.4) + r(x - 23.6, y - 63.6, 29.2, 16.6, noite ? lg(x - 24, 0, x + 6, 0, [[0, '#5be0e6'], [1, '#c5a8ff']]) : lg(0, y - 64, 0, y - 47, [[0, '#4a5a78'], [1, '#26303f']]), 0.6) + r(x - 11, y - 45, 4, 3, '#16181d') + r(x - 15, y - 43, 12, 1.4, '#16181d') + st(`M${x - 21} ${y - 60}h9M${x - 21} ${y - 57.6}h14M${x - 21} ${y - 55.2}h6`, '#fff', 0.9, op(0.55)) + r(x - 22, y - 43.4, 24, 1.8, '#c9ced6', 0.6); ctx.hit('pc', x - 25, y - 66, 32, 24);
  if (lz) s += g(x + 20, y - 42, 1, lz.f()); else s += livros(R, x + 12, y - 42, 18, 14);
  s += r(x - 20, y - 24, 20, 3.4, '#3a4658', 1.4) + st(`M${x - 10} ${y - 21}V${y - 6}M${x - 18} ${y}L${x - 10} ${y - 7}L${x - 2} ${y}`, '#26232f', 2) + r(x - 19, y - 41, 18, 15, '#4a5a78', 3.4) + c(x - 18, y, 1.6, '#26232f') + c(x - 2, y, 1.6, '#26232f');
  return s;
};
const caixinhas = (x, y, R, mais) => [['#ff8a6b', 0], ['#7fb3a6', 17.6], ['#ffc83d', 35]].slice(0, mais ? 3 : 0).map(([k, q]) => r(x + q, y - 15, 15.4, 15, k, 1) + r(x + q + 4.6, y - 10, 6.2, 2.6, '#23122e', 1.2, op(0.3)) + r(x + q, y - 15, 15.4, 2, '#fff', 0, op(0.3))).join('');
// relógio que marca a hora da cena e o interruptor com a marca de dedo de sempre
const parede1 = (x, y, xi, yi, hr) => { const [a, b] = [[300, 60], [165, 240], [285, 180], [90, 0]][hr] || [300, 60], P = (q, l) => `L${n(x + Math.sin(q * Math.PI / 180) * l)} ${n(y - Math.cos(q * Math.PI / 180) * l)}`; return c(x + 1, y + 2, 9, '#23122e', op(0.2)) + c(x, y, 9, '#3a3643') + c(x, y, 7.6, '#fdf8ea') + st(`M${x} ${y - 7}v1.4M${x} ${y + 7}v-1.4M${x - 7} ${y}h1.4M${x + 7} ${y}h-1.4`, '#8a8f99', 0.8) + st(`M${x} ${y}${P(a, 3.8)}M${x} ${y}${P(b, 5.6)}`, '#26232f', 1.1) + c(x, y, 0.9, '#d0312d') + (xi ? r(xi, yi, 4.6, 7.4, '#fbf7ee', 0.8) + r(xi + 1.4, yi + 2, 1.8, 3.4, '#d5cfc0', 0.4) : ''); };
const rabisco = (x, y, z) => { const R = rng(z.s || 3), P = ['#ff5a4e', '#4d7cfe', '#3fbf6f', '#ff9d2e', '#8e5cf0'], pal = (a, q, k) => c(a, -q * 13, q * 3.6, 'none', ` stroke="${k}" stroke-width="1.2"`) + st(`M${a} ${n(-q * 9.4)}V${n(-q * 4)}M${n(a - q * 4)} ${n(-q * 8)}L${n(a + q * 4)} ${n(-q * 7)}M${a} ${n(-q * 4)}L${n(a - q * 3)} 0M${a} ${n(-q * 4)}L${n(a + q * 3)} 0`, k, 1.3) + c(a - q, -q * 13.4, 0.5, k) + c(a + q, -q * 13.4, 0.5, k); return g(x, y, 1, pal(-13, 1.1, P[Math.floor(R() * 5)]) + pal(-3, 0.95, P[Math.floor(R() * 5)]) + pal(5, 0.6, P[Math.floor(R() * 5)]) + st('M10 0V-4H19V0M12 -4Q14 -9 17 -4M19 -3L22 -6', P[Math.floor(R() * 5)], 1.3) + st('M-20 2Q-8 -1 4 2T22 1', '#3fbf6f', 1.4) + (z.m ? r(-23, -21, 47, 27, 'none', 1, ' stroke="#e0a92e" stroke-width="2.4"') + r(-23, -21, 47, 27, 'none', 1, ' stroke="#ffe08a" stroke-width=".7"') : '')); };
const girafa = (x, fy, alt, ctx) => { // régua de altura: a girafa mede, a família risca
  let s = p(`M${x - 7} ${fy - 6}V${fy - 34}Q${x - 7} ${fy - 44} ${x - 3} ${fy - 48}V${fy - 100}Q${x - 6} ${fy - 112} ${x + 2} ${fy - 113}Q${x + 12} ${fy - 112} ${x + 12} ${fy - 105}Q${x + 8} ${fy - 101} ${x + 4} ${fy - 101}V${fy - 48}Q${x + 9} ${fy - 44} ${x + 9} ${fy - 30}V${fy - 6}H${x + 5}V${fy - 22}H${x - 3}V${fy - 6}Z`, '#ffcf5a') + [[0, -92], [1.4, -80], [0, -68], [1.6, -56], [-2, -38], [5, -36], [1, -30], [-4, -28]].map(q => el(x + q[0], fy + q[1], 1.9, 2.4, '#c98a3a')).join('') + c(x + 5, fy - 108, 1, '#26232f') + st(`M${x} ${fy - 112}v-6M${x + 4} ${fy - 112}v-6`, '#c98a3a', 1.2) + c(x, fy - 119, 1.3, '#c98a3a') + c(x + 4, fy - 119, 1.3, '#c98a3a') + st(`M${x + 7} ${fy - 103}h3`, '#8a5a2a', 0.8) + st(Array.from({ length: 12 }, (_, i) => `M${x - 11} ${fy - 14 - i * 8.6}h${i % 5 ? 3 : 5}`).join(''), '#8a7a6a', 0.7);
  alt.forEach(cm => { const y = fy - cm * 0.69; s += st(`M${x - 12} ${n(y)}h17`, '#e0243c', 1.1); }); if (alt.length) ctx.hit('regua', x - 13, fy - 118, 26, 112); return s;
};
const camaL = (x, y, k, d, pc, ctx, bag) => { const q = pc('cama'); ctx.hit('cama', x - 60 * k, y - 40 * k, 122 * k, 40 * k); return sombra(x - 4, y, 68 * k, 5.6, 0.26) + g(x, y, k, D.cama(q[0], { a: q[1], mad: d.mad, time: d.tm, baguncada: bag, grade: d.gr }) + (String(q[2]).includes('g') ? st('M44 -26l2 14M48 -28l1 15M52 -26l2 12', '#fff2df', 1) : '')); };
const poltrona = (x, y, q, d, ctx) => { // a poltrona é o sofá que coube
  const id = q[0], a = D.SOF[id] || D.SOF.d0; ctx.hit('sofa', x - 30, y - 56, 60, 54); const s = sombra(x - 3, y, 34, 5, 0.26); if (/^(v3|p3|x1|x2|x3|b3)$/.test(id)) return s + g(x, y, [0.56, 0.94], a(q[1])); const f = a(q[1]); return s + g(x + 32, y, 1, f, 0, clip('<rect x="-66" y="-100" width="34.4" height="104"/>')) + g(x - 32, y, 1, f, 0, clip('<rect x="31.6" y="-100" width="34" height="104"/>')); };
const cabine = (d, R, hits, ctx, fora) => { // estação, Lua, Marte: gravidade opcional
  const hr = d.hr || 0, mt = d.vista === 'marte', lua = d.vista === 'lua'; let s = '';
  s += r(0, 0, W, H, lg(0, 0, 0, H, [[0, '#dfe5ee'], [0.5, '#f4f6fa'], [1, '#b9c3d2']]));
  s += pol([[0, 0], [64, 44], [64, 236], [0, 300]], '#c3ccda') + pol([[360, 0], [296, 44], [296, 236], [360, 300]], '#cfd7e3') + pol([[0, 0], [360, 0], [296, 44], [64, 44]], '#d5dce7') + pol([[0, 300], [360, 300], [296, 236], [64, 236]], '#a9b5c6');
  s += st('M0 90L64 98M0 190L64 180M360 90L296 98M360 190L296 180M120 0L136 44M240 0L224 44M120 300L136 236M240 300L224 236', '#97a4b8', 1) + r(64, 44, 232, 192, 'none', 6, ' stroke="#97a4b8" stroke-width="2"');
  // escotilha
  const cx = 214, cy = 116, q = 54; s += c(cx, cy, q + 11, '#8a97ab') + c(cx, cy, q + 8, '#eef2f7') + Array.from({ length: 12 }, (_, i) => c(cx + Math.cos(i * Math.PI / 6) * (q + 5), cy + Math.sin(i * Math.PI / 6) * (q + 5), 1.7, '#97a4b8')).join('') + `<g${clip(c(cx, cy, q, '#000'))}>` + r(cx - q, cy - q, q * 2, q * 2, mt ? lg(0, cy - q, 0, cy + q, [[0, '#8a3f2a'], [0.6, '#e09a66'], [1, '#f2c08a']]) : '#0b0f2b') + (mt ? p(`M${cx - q} ${cy + 18}Q${cx - 20} ${cy - 6} ${cx + 4} ${cy + 14}T${cx + q} ${cy + 6}V${cy + q}H${cx - q}Z`, '#b5552f') + p(`M${cx - q} ${cy + 30}Q${cx} ${cy + 18} ${cx + q} ${cy + 32}V${cy + q}H${cx - q}Z`, '#8f3f22') + c(cx + 24, cy - 26, 5, '#fff3d6') + el(cx - 18, cy + 38, 9, 3, '#7a3319') : Array.from({ length: 40 }, () => c(cx - q + R() * q * 2, cy - q + R() * q * 2, 0.5 + R() * 0.8, '#fff')).join('') + (lua ? p(`M${cx - q} ${cy + 26}Q${cx} ${cy + 10} ${cx + q} ${cy + 24}V${cy + q}H${cx - q}Z`, '#c9ccd4') + el(cx - 20, cy + 36, 10, 3, '#a9adb8') + el(cx + 18, cy + 42, 13, 4, '#a9adb8') + g(cx + 16, cy - 16, 0.42, terra()) : g(cx + 8, cy + 48, 1.25, terra()))) + p(`M${cx - 40} ${cy + 20}Q${cx - 44} ${cy - 30} ${cx - 6} ${cy - 46}Q${cx - 30} ${cy - 20} ${cx - 28} ${cy + 26}Z`, '#fff', op(0.12)) + '</g>'; ctx.hit('janela', cx - q, cy - q, q * 2, q * 2);
  // saco de dormir na parede e painel
  s += r(82, 70, 44, 118, '#7a86a8', 16) + r(82, 70, 44, 118, lg(82, 0, 126, 0, [[0, '#23122e', 0.25], [0.6, '#fff', 0.12], [1, '#23122e', 0.1]]), 16) + r(88, 78, 32, 22, '#f4f1ea', 9) + st('M104 104V182', '#c9d2e6', 1.4) + st('M82 120H126M82 156H126', '#4a5578', 3) + st('M88 64V72M120 64V72', '#4a5578', 2); ctx.hit('cama', 82, 70, 44, 118);
  s += r(140, 194, 140, 34, '#8391a8', 4) + r(144, 198, 40, 26, '#17203f', 2) + st('M148 214l5 -5l4 7l6 -10l5 6l8 -3', '#5be0a0', 1.2) + Array.from({ length: 21 }, (_, i) => c(194 + (i % 7) * 8, 203 + Math.floor(i / 7) * 8, 2, ['#ff5a4e', '#ffc83d', '#5be0a0', '#eef2f7', '#4d9cfe'][Math.floor(R() * 5)])).join('') + r(252, 199, 22, 22, '#eef2f7', 2) + tx(263, 212, 'NÃO', 5.4, '#d0312d') + tx(263, 218, 'APERTE', 4, '#d0312d'); ctx.hit('painel', 140, 194, 140, 34);
  // corrimões, notebook preso por um braço, recados colados e varal de meia
  s += [[72, 52, 60], [226, 236, 56], [66, 206, 0]].map(([x, y, w]) => (w ? r(x, y - 2, w, 4, '#ff8a3d', 2) + r(x + 3, y - 4, 4, 8, '#c9d2e0', 1) + r(x + w - 7, y - 4, 4, 8, '#c9d2e0', 1) : '')).join('') + st('M296 128Q318 130 322 146', '#8a97ab', 3) + g(322, 152, 1, p('M-15 -10L13 -13L15 7L-13 10Z', '#26303f') + p('M-13 -8L11.4 -10.8L13 5.4L-11.4 8Z', '#5be0e6') + st('M-9 -4l9 -1M-9 -1l14 -1.4M-8 2l7 -.6', '#fff', 1, op(0.7)) + p('M-13 10L15 7L21 13L-9 17Z', '#c9d2e0'), 4) + st('M8 120Q30 132 62 128', '#f4f1ea', 1) + [[18, 124, '#ff5a4e'], [32, 128, '#ffc83d'], [46, 129, '#4d7cfe']].map(([x, y, k]) => p(`M${x} ${y}l5 .6l-1 9l5 3q-1 4 -5 3l-7 -4Z`, k)).join('') + [[160, 60, '#ffe08a', -6], [176, 57, '#ffb3c9', 5], [278, 60, '#b9f0c9', 8]].map(([x, y, k, a]) => g(x, y, 1, r(-5, -5, 10, 10, k) + st('M-3 -2h6M-3 0h4M-3 2h5', '#5a6478', 0.6), a)).join('');
  // o que veio na mala flutua
  const lst = (d.ob || []).filter(o => D.OB[o.k] && D.OB[o.k].z !== 'c').slice(0, 5), P = [[148, 74, 14], [152, 156, -20], [282, 180, 10], [70, 214, -14], [292, 74, -12]];
  (d.ob || []).forEach(o => { if (!lst.includes(o)) fora.push(o.id); });
  const pl = D.PLA[(d.pz && d.pz.planta && d.pz.planta[0]) || 'd0'] || D.PLA.d0;
  s += st('M44 262Q70 236 60 214', '#5be0a0', 0) + g(38, 214, 0.86, pl(2), -16) + g(330, 246, 1.2, r(-9, -6, 18, 12, '#c9d2e0', 3) + tx(0, 2.4, 'FEIJÃO', 4, '#5a6478'), 18) + [[104, 224], [112, 216], [122, 226], [300, 146], [307, 138]].map(([x, y], i) => c(x, y, 2.6 - (i % 3) * 0.7, '#8a5a34')).join('') + D.chinelo(96, 256, (d.chin && d.chin[0] && d.chin[0].c) || '#ff8a3d', 1.2) + g(196, 256, 1.15, st('M-3 3V-6H3V3Z', '#eef2f7', 0) + r(-4, -6, 7, 8, '#fff', 1.4) + st('M3 -4q4 0 0 5', '#fff', 1.4) + c(0, -11, 2.6, '#6b4226') + c(4, -14, 1.3, '#6b4226'), 28);
  lst.forEach((o, i) => { const f = D.OB[o.k], [x, y, a] = P[i], k = f.z === 'p' ? 0.92 : 1.25, yb = f.z === 'p' ? y : y + f.h * k / 2; s += g(x, yb, k, f.f(o.o || {}, R), a); ctx.hit(o.id, x - f.w * k / 2, y - f.h * k / 2, f.w * k, f.h * k); });
  (d.pets || []).slice(0, 1).forEach(b => { if (D.BI[b.s]) { s += g(258, 268, 1.1, D.BI[b.s]({ c: b.c }), -24); ctx.hit('pet' + (b.i ?? 0), 240, 236, 40, 36); } });
  if (hr === 2) s += r(0, 0, W, H, rg(cx, cy, 240, [[0, '#0e1238', 0.05], [0.4, '#0e1238', 0.4], [1, '#0b0e2e', 0.74]])) + c(120, 60, 26, '#ffd98a', op(0.18));
  s += r(0, 0, W, H, rg(186, 140, 250, [[0, '#23122e', 0], [0.66, '#23122e', 0], [1, '#23122e', 0.3]]));
  return { svg: fecha(s), hits, fora };
};
const terra = () => c(0, 0, 40, '#3f8fd9') + p('M-22 -26Q-8 -36 2 -26Q0 -14 -10 -14Q-10 -2 -18 0Q-28 -8 -22 -26ZM8 -10Q22 -16 30 -4Q28 12 18 22Q8 14 12 4Q4 -2 8 -10ZM-26 12Q-16 8 -10 18Q-12 28 -18 28Q-26 22 -26 12Z', '#5cae5a') + st('M-30 -10Q-10 -4 6 -10T34 -14M-20 20Q0 12 24 20', '#fff', 3.4, op(0.7)) + c(0, 0, 40, rg(-14, -14, 60, [[0, '#fff', 0.25], [0.5, '#fff', 0], [1, '#0b0f2b', 0.6]]));
D.miniatura = (slot, id, o = {}) => { // figurinha da peça para o catálogo: 96 × 72
  D.inicio(); const R = rng(4); let s = '', fu = o.fu || '#f3ead9';
  const piso = (h = 16) => r(0, 72 - h, 96, h, '#c79a68') + r(0, 72 - h - 2, 96, 2, '#fff');
  if (slot === 'parede') { const P = D.PAR[id] || D.PAR.d1; s = r(0, 0, 96, 72, P.f ? P.f() : P.b) + (P.mb ? r(0, 34, 96, 38, P.mb()) + r(0, 32, 96, 3, cla(P.b, 0.5)) : '') + (P.tuc ? g(50, 34, 1.1, '') : '') + r(0, 66, 96, 6, P.rd || cla(P.b, 0.6)) + r(0, 0, 96, 72, lg(0, 0, 96, 0, [[0, '#23122e', 0.16], [1, '#fff', 0.1]])); }
  else if (slot === 'sofa') { const a = altSofa(id); s = r(0, 0, 96, 72, fu) + piso() + sombra(48, 64, 42, 4) + g(48, 64, Math.min(0.72, 58 / a * (id === 'p3' ? 0.6 : 1)), D.SOF[id](0)); }
  else if (slot === 'cama') s = r(0, 0, 96, 72, fu) + piso() + sombra(48, 62, 44, 4) + g(48, 62, 0.7, D.cama(id, { time: o.tm }));
  else if (slot === 'tapete') s = r(0, 0, 96, 72, '#c79a68') + g(-48, -205, 0.98, '') + `<g transform="translate(-96 -208) scale(.8 .96)">${D.tapete(id, D.LAY.m, { cx: 180, y0: 228, y1: 284, hw: 50, time: o.tm })}</g>`;
  else if (slot === 'cortina') s = r(0, 0, 96, 72, fu) + `<g transform="translate(24 9) scale(.62)">${D.janela(10, 6, 58, 66, { v: 'jard', hr: 0, R, cols: 2, lin: 1 })}${D.COR[id](10, 6, 58, 66, R, 0)}</g>`;
  else if (slot === 'luz') { const l = D.LUZ[id]; s = r(0, 0, 96, 72, '#4a3f5c') + c(48, 34, 34, l.k, op(0.2)) + (l.t === 't' ? g(48, 2, 1.1, l.f()) : l.t === 'c' ? g(id === 'm1' ? 60 : 48, 68, id === 'p2' ? 1 : id === 'b3' ? 0.76 : 0.6, l.f()) : l.t === 'p' ? g(48, 36, 1.1, l.f()) : g(48, 66, 1.4, l.f())); }
  else if (slot === 'planta') s = r(0, 0, 96, 72, fu) + piso(12) + (id === 'v1' ? g(48, 92, 0.72, D.PLA[id](6)) : sombra(48, 66, 14, 3) + g(48, 66, id === 'm1' ? 0.62 : id === 'p1' || id === 'x2' ? 0.62 : id === 'k1' ? 1.2 : 0.92, D.PLA[id](5)));
  else if (slot === 'quadro') { const q = D.QUA[id]; s = r(0, 0, 96, 72, fu) + g(48, 35, Math.min(1.7, 58 / q.h, 84 / q.w), q.f({ eu: o.eu })); }
  else if (slot === 'enfeite') { const q = D.ENF[id]; s = r(0, 0, 96, 72, fu) + (q.z === 'p' ? g(48, 36, 1.7, q.f()) : piso(14) + sombra(48, 62, q.w * 0.9, 3) + g(48, 62, Math.min(3, 50 / q.h, 76 / q.w), q.f({}, R))); }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 72" width="192" height="144">${D.defs()}${s}</svg>`;
};
D.solto = (k, o, lado = 72) => { // um objeto da história sozinho, para listas
  const f = D.OB[k]; if (!f) return ''; D.inicio(); const q = Math.min(3.2, (lado - 10) / Math.max(f.w, f.h)), s = f.f(o || {}, rng(9));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" width="${lado * 2}" height="${lado * 2}">${D.defs()}${r(0, 0, lado, lado, '#f1e6d2')}${g(lado / 2, f.z === 'p' ? lado / 2 : lado / 2 + f.h * q / 2, q, s)}</svg>`;
};
D.uri = s => 'data:image/svg+xml,' + s.replace(/'/g, '&#39;').replace(/%/g, '%25').replace(/&/g, '%26').replace(/#/g, '%23').replace(/"/g, "'").replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\n/g, ' ');
})();
